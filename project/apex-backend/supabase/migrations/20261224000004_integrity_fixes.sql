-- Close privilege-escalation paths and make checkout/payment transitions consistent.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.role() is distinct from 'service_role'
     and current_user not in ('postgres', 'supabase_admin')
     and not public.is_admin() then
    raise exception 'Only an administrator can change account roles';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
before update of role on public.profiles
for each row execute function public.protect_profile_role();

create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if (new.id, new.email) is distinct from (old.id, old.email)
     and auth.role() is distinct from 'service_role'
     and current_user not in ('postgres', 'supabase_admin')
     and not public.is_admin() then
    raise exception 'Profile identity is managed by authentication';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_identity
before update on public.profiles
for each row execute function public.protect_profile_identity();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(trim(new.raw_user_meta_data->>'full_name'), '')
  );
  insert into public.wishlists(user_id) values (new.id);
  insert into public.carts(user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.protect_review_moderation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.is_published is distinct from old.is_published
     and auth.role() is distinct from 'service_role'
     and not public.is_admin() then
    raise exception 'Only an administrator can moderate reviews';
  end if;
  return new;
end;
$$;
create trigger reviews_protect_moderation
before update on public.reviews
for each row execute function public.protect_review_moderation();

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete restrict,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  status text not null default 'reserved' check (status in ('reserved', 'redeemed', 'released')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.coupon_redemptions(coupon_id, order_id, status)
select o.coupon_id, o.id,
  case when o.payment_status = 'paid' then 'redeemed' else 'reserved' end
from public.orders o
where o.coupon_id is not null and o.status not in ('cancelled', 'refunded')
on conflict (order_id) do nothing;
update public.coupons c
set usage_count = greatest(c.usage_count, redemption_stats.redeemed_count), updated_at = now()
from (
  select coupon_id, count(*)::integer as redeemed_count
  from public.coupon_redemptions where status = 'redeemed' group by coupon_id
) redemption_stats
where c.id = redemption_stats.coupon_id;
update public.products set compare_at_price = null
where compare_at_price is not null and compare_at_price <= base_price;
alter table public.orders add column reservation_expires_at timestamptz;
update public.orders set reservation_expires_at = created_at + interval '15 minutes'
where status = 'pending' and payment_status = 'pending' and reservation_expires_at is null;
create index orders_reservation_expiry_idx on public.orders(reservation_expires_at)
where status = 'pending' and payment_status in ('pending', 'failed');
delete from public.product_images older
using public.product_images newer
where older.product_id = newer.product_id
  and older.storage_path = newer.storage_path
  and older.id < newer.id;
create unique index product_images_storage_path_unique
on public.product_images(product_id, storage_path);
create index coupon_redemptions_capacity_idx on public.coupon_redemptions(coupon_id, status);
alter table public.coupon_redemptions enable row level security;
revoke all on public.coupon_redemptions from anon, authenticated;
create trigger coupon_redemptions_updated before update on public.coupon_redemptions
for each row execute function public.set_updated_at();

create or replace function public.create_order(
  p_user_id uuid,
  p_email citext,
  p_shipping_address jsonb,
  p_items jsonb,
  p_coupon_code text default null
) returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.orders;
  line record;
  raw_item jsonb;
  p public.products;
  v public.product_variants;
  inv public.inventory;
  c public.coupons;
  qty integer;
  unit_price numeric;
  v_subtotal numeric := 0;
  discount numeric := 0;
  new_order_id uuid;
  active_redemptions bigint;
begin
  if auth.role() is distinct from 'service_role'
     and p_user_id is distinct from auth.uid()
     and not public.is_admin() then
    raise exception 'Unauthorized';
  end if;
  if p_user_id is null or p_email is null or length(trim(p_email::text)) = 0 then
    raise exception 'Customer identity is required';
  end if;
  if jsonb_typeof(p_shipping_address) is distinct from 'object'
     or coalesce(length(trim(p_shipping_address->>'recipient_name')), 0) = 0
     or coalesce(length(trim(p_shipping_address->>'line1')), 0) = 0
     or coalesce(length(trim(p_shipping_address->>'city')), 0) = 0
     or coalesce(length(trim(p_shipping_address->>'postal_code')), 0) = 0
      or coalesce(p_shipping_address->>'country_code', '') !~ '^[A-Z]{2}$'
      or coalesce(length(p_shipping_address::text), 0) > 10000 then
    raise exception 'Invalid shipping address';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 100 then
    raise exception 'Invalid order items';
  end if;
  for raw_item in select value from jsonb_array_elements(p_items) as items(value) loop
    if jsonb_typeof(raw_item) is distinct from 'object'
       or coalesce(raw_item->>'product_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or (raw_item ? 'variant_id' and nullif(raw_item->>'variant_id', '') is not null
           and coalesce(raw_item->>'variant_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
       or jsonb_typeof(raw_item->'quantity') is distinct from 'number'
       or coalesce(raw_item->>'quantity', '') !~ '^[0-9]+$' then
      raise exception 'Invalid order item';
    end if;
    qty := (raw_item->>'quantity')::integer;
    if qty < 1 or qty > 999 then raise exception 'Invalid item quantity'; end if;
  end loop;
  if exists (
    select 1 from jsonb_array_elements(p_items) as items(entry)
    group by (entry->>'product_id')::uuid, nullif(entry->>'variant_id', '')::uuid
    having sum((entry->>'quantity')::integer) > 999
  ) then
    raise exception 'Combined item quantity cannot exceed 999';
  end if;

  insert into public.orders(user_id, customer_email, shipping_address, subtotal, total, reservation_expires_at)
  values (p_user_id, p_email, p_shipping_address, 0, 0, now() + interval '15 minutes')
  returning id into new_order_id;

  for line in
    select (entry->>'product_id')::uuid as product_id,
           nullif(entry->>'variant_id', '')::uuid as variant_id,
           sum((entry->>'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as entries(entry)
    group by (entry->>'product_id')::uuid, nullif(entry->>'variant_id', '')::uuid
    order by (entry->>'product_id')::uuid, nullif(entry->>'variant_id', '')::uuid nulls first
  loop
    qty := line.quantity;
    if qty < 1 or qty > 999 then raise exception 'Invalid item quantity'; end if;

    select * into p from public.products where id = line.product_id and status = 'active' for share;
    if not found then raise exception 'Product is unavailable'; end if;
    if p.currency <> 'USD' then raise exception 'Product currency is not supported by this checkout'; end if;
    v := null;
    if line.variant_id is not null then
      select * into v from public.product_variants
      where id = line.variant_id and product_id = p.id and is_active for share;
      if not found then raise exception 'Variant is unavailable'; end if;
      unit_price := coalesce(v.price, p.base_price);
      select * into inv from public.inventory where variant_id = v.id for update;
    else
      if exists (select 1 from public.product_variants where product_id = p.id and is_active) then
        raise exception 'A variant must be selected for %', p.name;
      end if;
      unit_price := p.base_price;
      select * into inv from public.inventory
      where product_id = p.id and variant_id is null for update;
    end if;
    if not found or inv.quantity_on_hand - inv.quantity_reserved < qty then
      raise exception 'Insufficient stock for %', p.name;
    end if;
    update public.inventory
    set quantity_reserved = quantity_reserved + qty, updated_at = now()
    where id = inv.id;
    insert into public.order_items(order_id, product_id, variant_id, product_name, sku, unit_price, quantity)
    values (new_order_id, p.id, line.variant_id, p.name, coalesce(v.sku, p.sku), unit_price, qty);
    v_subtotal := v_subtotal + unit_price * qty;
  end loop;

  if p_coupon_code is not null then
    select * into c from public.coupons where code = trim(upper(p_coupon_code)) for update;
    if not found or not c.is_active or c.starts_at > now()
       or (c.expires_at is not null and c.expires_at <= now())
       or v_subtotal < c.minimum_order_amount then
      raise exception 'Invalid coupon or order does not meet its requirements';
    end if;
    select count(*) into active_redemptions
    from public.coupon_redemptions cr
    join public.orders o on o.id = cr.order_id
    where cr.coupon_id = c.id and cr.status = 'reserved'
      and o.status = 'pending' and o.reservation_expires_at > now();
    if c.usage_limit is not null and c.usage_count + active_redemptions >= c.usage_limit then
      raise exception 'Coupon usage limit has been reached';
    end if;
    discount := case when c.discount_type = 'percentage'
      then v_subtotal * c.discount_value / 100 else c.discount_value end;
    if c.maximum_discount_amount is not null then
      discount := least(discount, c.maximum_discount_amount);
    end if;
    update public.orders
    set coupon_id = c.id, coupon_code = c.code::text
    where id = new_order_id;
  end if;

  update public.orders
  set subtotal = v_subtotal, discount_total = discount,
      total = greatest(0, v_subtotal - discount), updated_at = now()
  where id = new_order_id returning * into r;

  if p_coupon_code is not null then
    insert into public.coupon_redemptions(coupon_id, order_id)
    values (c.id, new_order_id);
  end if;
  return r;
exception when others then
  if new_order_id is not null then delete from public.orders where id = new_order_id; end if;
  raise;
end;
$$;
revoke all on function public.create_order(uuid, citext, jsonb, jsonb, text) from public, anon, authenticated;
grant execute on function public.create_order(uuid, citext, jsonb, jsonb, text) to service_role;

create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.coupons;
  v_discount numeric;
  reserved_count bigint;
begin
  if p_code is null or length(trim(p_code)) not between 3 and 64
     or p_subtotal is null or p_subtotal < 0
     or p_subtotal::text in ('NaN', 'Infinity', '-Infinity') then
    raise exception 'Invalid coupon payload';
  end if;
  select * into c from public.coupons
  where code = trim(upper(p_code)) and is_active and starts_at <= now()
    and (expires_at is null or expires_at > now());
  if not found then raise exception 'Invalid or expired coupon'; end if;
  select count(*) into reserved_count
  from public.coupon_redemptions cr
  join public.orders o on o.id = cr.order_id
  where cr.coupon_id = c.id and cr.status = 'reserved'
    and o.status = 'pending' and o.reservation_expires_at > now();
  if c.usage_limit is not null and c.usage_count + reserved_count >= c.usage_limit then
    raise exception 'Invalid or expired coupon';
  end if;
  if p_subtotal > 1000000000 then raise exception 'Invalid coupon payload'; end if;
  if p_subtotal < c.minimum_order_amount then raise exception 'Order does not meet the coupon minimum'; end if;
  v_discount := case when c.discount_type = 'percentage'
    then p_subtotal * c.discount_value / 100 else c.discount_value end;
  if c.maximum_discount_amount is not null then
    v_discount := least(v_discount, c.maximum_discount_amount);
  end if;
  return jsonb_build_object('id', c.id, 'code', c.code, 'discount', round(least(v_discount, p_subtotal), 2));
end;
$$;
drop policy if exists coupons_public_validate on public.coupons;

create or replace function public.cancel_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.orders;
  line record;
begin
  select * into r from public.orders where id = p_order_id for update;
  if not found or (r.user_id is distinct from auth.uid() and not public.is_admin()) then
    raise exception 'Order not found';
  end if;
  if r.status <> 'pending' or r.payment_status not in ('pending', 'failed') then
    raise exception 'Only unpaid pending orders can be cancelled';
  end if;
  for line in
    select product_id, variant_id, sum(quantity)::integer as quantity from public.order_items
    where order_id = p_order_id group by product_id, variant_id
    order by product_id, variant_id nulls first
  loop
    if line.product_id is null then continue; end if;
    if line.variant_id is not null then
      perform 1 from public.inventory where variant_id = line.variant_id for update;
    else
      perform 1 from public.inventory where product_id = line.product_id and variant_id is null for update;
    end if;
    if line.variant_id is not null then
      update public.inventory set quantity_reserved = quantity_reserved - line.quantity, updated_at = now()
      where variant_id = line.variant_id and quantity_reserved >= line.quantity;
    else
      update public.inventory set quantity_reserved = quantity_reserved - line.quantity, updated_at = now()
      where product_id = line.product_id and variant_id is null and quantity_reserved >= line.quantity;
    end if;
    if not found then raise exception 'Inventory reservation mismatch'; end if;
  end loop;
  update public.coupon_redemptions set status = 'released', updated_at = now()
  where order_id = p_order_id and status = 'reserved';
  update public.orders set status = 'cancelled', updated_at = now()
  where id = p_order_id returning * into r;
  return r;
end;
$$;

drop policy if exists reviews_owner_write on public.reviews;
create policy reviews_owner_write on public.reviews for insert with check (
  user_id = auth.uid() and not is_published and exists (
    select 1 from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.id = reviews.order_id and o.user_id = auth.uid()
      and o.status = 'delivered' and oi.product_id = reviews.product_id
  )
);
drop policy if exists reviews_owner_update on public.reviews;
create policy reviews_owner_update on public.reviews for update
using (user_id = auth.uid() or public.is_admin())
with check (
  public.is_admin() or (
    user_id = auth.uid() and exists (
      select 1 from public.orders o
      join public.order_items oi on oi.order_id = o.id
      where o.id = reviews.order_id and o.user_id = auth.uid()
        and o.status = 'delivered' and oi.product_id = reviews.product_id
    )
  )
);

drop policy if exists newsletter_insert on public.newsletter_subscribers;
create policy newsletter_insert on public.newsletter_subscribers for insert with check (
  is_confirmed = false and unsubscribed_at is null
  and (user_id is null or user_id = auth.uid())
);
drop policy if exists contact_insert on public.contact_messages;
create policy contact_insert on public.contact_messages for insert with check (
  status = 'new' and (user_id is null or user_id = auth.uid())
);

drop function if exists public.finalize_paid_order(uuid, text, text, jsonb);
create function public.finalize_paid_order(
  p_order_id uuid,
  p_provider text,
  p_provider_payment_id text,
  p_amount numeric,
  p_currency text,
  p_raw_response jsonb default '{}'::jsonb
) returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.orders;
  line record;
  inv public.inventory;
  existing_payment public.payments;
  has_existing_payment boolean := false;
  reservation public.coupon_redemptions;
  c public.coupons;
  active_redemptions bigint;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Payment finalization requires a trusted server';
  end if;
  if coalesce(trim(p_provider), '') = '' or coalesce(trim(p_provider_payment_id), '') = ''
     or p_amount is null or p_amount < 0 or p_currency is null or p_currency !~ '^[A-Z]{3}$' then
    raise exception 'Invalid payment details';
  end if;
  select * into r from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  select * into existing_payment from public.payments
  where provider_payment_id = p_provider_payment_id for update;
  has_existing_payment := found;
  if has_existing_payment and (existing_payment.order_id <> p_order_id
      or existing_payment.provider <> p_provider
      or existing_payment.amount <> r.total
      or existing_payment.currency <> r.currency) then
    raise exception 'Payment identifier is already bound to a different payment';
  end if;
  if p_amount <> r.total or p_currency <> r.currency then
    raise exception 'Payment amount or currency does not match the order';
  end if;
  if r.payment_status = 'paid' then
    if not has_existing_payment or existing_payment.order_id <> p_order_id then
      raise exception 'Order was paid by a different payment';
    end if;
    return r;
  end if;
  if r.status in ('cancelled', 'refunded') then raise exception 'Order cannot be paid in current status'; end if;
  if r.reservation_expires_at is not null and r.reservation_expires_at <= now() then
    raise exception 'Order reservation has expired';
  end if;
  for line in
    select product_id, variant_id, quantity from public.order_items
    where order_id = p_order_id order by product_id, variant_id nulls first
  loop
    if line.variant_id is not null then
      select * into inv from public.inventory where variant_id = line.variant_id for update;
    else
      select * into inv from public.inventory
      where product_id = line.product_id and variant_id is null for update;
    end if;
    if not found or inv.quantity_reserved < line.quantity or inv.quantity_on_hand < line.quantity then
      raise exception 'Reserved stock is no longer available';
    end if;
    update public.inventory
    set quantity_on_hand = quantity_on_hand - line.quantity,
        quantity_reserved = quantity_reserved - line.quantity, updated_at = now()
    where id = inv.id;
  end loop;

  if r.coupon_id is not null then
    select * into c from public.coupons where id = r.coupon_id for update;
    select * into reservation from public.coupon_redemptions
    where order_id = p_order_id for update;
    if not found then
      select count(*) into active_redemptions
      from public.coupon_redemptions cr
      join public.orders o on o.id = cr.order_id
      where cr.coupon_id = c.id and cr.status = 'reserved'
        and o.status = 'pending' and o.reservation_expires_at > now();
      if c.usage_limit is not null and c.usage_count + active_redemptions >= c.usage_limit then
        raise exception 'Coupon usage limit has been reached';
      end if;
      insert into public.coupon_redemptions(coupon_id, order_id)
      values (c.id, p_order_id) returning * into reservation;
    end if;
    if reservation.status <> 'reserved' then raise exception 'Coupon reservation is not active'; end if;
    update public.coupon_redemptions set status = 'redeemed', updated_at = now()
    where id = reservation.id;
  end if;

  if has_existing_payment and existing_payment.order_id = p_order_id then
    update public.payments set status = 'paid', raw_response = coalesce(p_raw_response, '{}'::jsonb), updated_at = now()
    where id = existing_payment.id;
  else
    insert into public.payments(order_id, provider, provider_payment_id, amount, currency, status, raw_response)
    values (p_order_id, p_provider, p_provider_payment_id, p_amount, p_currency, 'paid', coalesce(p_raw_response, '{}'::jsonb));
  end if;
  update public.orders set payment_status = 'paid', status = 'confirmed', updated_at = now()
  where id = p_order_id returning * into r;
  if r.coupon_id is not null then
    update public.coupons set usage_count = usage_count + 1, updated_at = now() where id = r.coupon_id;
  end if;
  return r;
end;
$$;
revoke all on function public.finalize_paid_order(uuid, text, text, numeric, text, jsonb) from public, anon, authenticated;
grant execute on function public.finalize_paid_order(uuid, text, text, numeric, text, jsonb) to service_role;

create or replace function public.admin_analytics(p_from timestamptz, p_to timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare result jsonb;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  if p_from is null or p_to is null or p_from >= p_to or p_to - p_from > interval '5 years' then
    raise exception 'Invalid analytics date range';
  end if;
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'revenue', coalesce((
      select sum(pmt.amount) from public.payments pmt
      where pmt.status = 'paid' and pmt.created_at >= p_from and pmt.created_at < p_to
    ), 0),
    'order_count', (select count(*) from public.orders where created_at >= p_from and created_at < p_to),
    'paid_order_count', (select count(distinct order_id) from public.payments where status = 'paid' and created_at >= p_from and created_at < p_to),
    'new_customer_count', (select count(*) from public.profiles where created_at >= p_from and created_at < p_to),
    'low_stock_total', (select count(*) from public.inventory where quantity_on_hand - quantity_reserved <= reorder_level),
    'low_stock', coalesce((
      select jsonb_agg(jsonb_build_object(
        'product_id', i.product_id, 'variant_id', i.variant_id,
        'quantity_on_hand', i.quantity_on_hand, 'quantity_reserved', i.quantity_reserved,
        'reorder_level', i.reorder_level
      ) order by i.quantity_on_hand - i.quantity_reserved)
      from (
        select product_id, variant_id, quantity_on_hand, quantity_reserved, reorder_level
        from public.inventory where quantity_on_hand - quantity_reserved <= reorder_level
        order by quantity_on_hand - quantity_reserved limit 500
      ) i
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;
drop function if exists public.admin_analytics();
revoke all on function public.admin_analytics(timestamptz, timestamptz) from public, anon;
grant execute on function public.admin_analytics(timestamptz, timestamptz) to authenticated, service_role;

drop policy if exists orders_admin_update on public.orders;
drop policy if exists payments_admin on public.payments;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status public.order_status
) returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.orders;
begin
  if auth.role() is distinct from 'service_role' and not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  select * into r from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if p_status = 'refunded' then
    if auth.role() is distinct from 'service_role' then
      raise exception 'Refund must be recorded by the verified payment provider workflow first';
    end if;
    if r.payment_status <> 'refunded' then raise exception 'Payment has not been refunded'; end if;
    update public.orders set status = 'refunded', updated_at = now()
    where id = p_order_id returning * into r;
    return r;
  end if;
  if not (
    (r.status = 'confirmed' and p_status = 'processing') or
    (r.status = 'processing' and p_status = 'shipped') or
    (r.status = 'shipped' and p_status = 'delivered')
  ) then
    raise exception 'Invalid order status transition';
  end if;
  if p_status = 'shipped' and r.payment_status <> 'paid' then
    raise exception 'Only paid orders can be shipped';
  end if;
  update public.orders set status = p_status, updated_at = now()
  where id = p_order_id returning * into r;
  return r;
end;
$$;
revoke all on function public.admin_update_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.admin_update_order_status(uuid, public.order_status) to authenticated, service_role;

create or replace function public.expire_pending_orders(p_limit integer default 100)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  expired record;
  line record;
  released_count integer := 0;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Order expiration requires a trusted scheduler';
  end if;
  if p_limit < 1 or p_limit > 1000 then raise exception 'Invalid batch size'; end if;
  for expired in
    select id from public.orders
    where status = 'pending' and payment_status in ('pending', 'failed')
      and reservation_expires_at <= now()
    order by reservation_expires_at
    limit p_limit
    for update skip locked
  loop
    for line in
      select product_id, variant_id, sum(quantity)::integer as quantity from public.order_items
      where order_id = expired.id group by product_id, variant_id
      order by product_id, variant_id nulls first
    loop
      if line.product_id is null then continue; end if;
      if line.variant_id is not null then
        perform 1 from public.inventory where variant_id = line.variant_id for update;
      else
        perform 1 from public.inventory where product_id = line.product_id and variant_id is null for update;
      end if;
      if line.variant_id is not null then
        update public.inventory set quantity_reserved = quantity_reserved - line.quantity, updated_at = now()
        where variant_id = line.variant_id and quantity_reserved >= line.quantity;
      else
        update public.inventory set quantity_reserved = quantity_reserved - line.quantity, updated_at = now()
        where product_id = line.product_id and variant_id is null and quantity_reserved >= line.quantity;
      end if;
      if not found then raise exception 'Inventory reservation mismatch for order %', expired.id; end if;
    end loop;
    update public.coupon_redemptions set status = 'released', updated_at = now()
    where order_id = expired.id and status = 'reserved';
    update public.orders set status = 'cancelled', updated_at = now() where id = expired.id;
    released_count := released_count + 1;
  end loop;
  return released_count;
end;
$$;
revoke all on function public.expire_pending_orders(integer) from public, anon, authenticated;
grant execute on function public.expire_pending_orders(integer) to service_role;
