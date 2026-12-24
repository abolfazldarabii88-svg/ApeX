-- Production hardening: server-authoritative search, payment finalization, and order state transitions.
create or replace function public.search_products(
  p_query text default null,
  p_category_slug text default null,
  p_brand_slug text default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_featured boolean default null,
  p_limited_edition boolean default null,
  p_limit integer default 24,
  p_offset integer default 0
) returns table (
  id uuid, name text, slug text, sku text, short_description text, base_price numeric, compare_at_price numeric,
  currency char(3), is_featured boolean, is_limited_edition boolean, category_name text, brand_name text, search_rank real
) language sql stable security invoker set search_path = public as $$
  select p.id, p.name, p.slug, p.sku, p.short_description, p.base_price, p.compare_at_price, p.currency,
         p.is_featured, p.is_limited_edition, c.name, b.name,
         case when nullif(trim(p_query), '') is null then 0::real else ts_rank(
           to_tsvector('english', coalesce(p.name,'') || ' ' || coalesce(p.short_description,'') || ' ' || coalesce(p.description,'')),
           websearch_to_tsquery('english', p_query)
         ) end
  from public.products p
  left join public.categories c on c.id = p.category_id
  left join public.brands b on b.id = p.brand_id
  where p.status = 'active'
    and (nullif(trim(p_query), '') is null or to_tsvector('english', coalesce(p.name,'') || ' ' || coalesce(p.short_description,'') || ' ' || coalesce(p.description,'')) @@ websearch_to_tsquery('english', p_query))
    and (p_category_slug is null or c.slug = p_category_slug)
    and (p_brand_slug is null or b.slug = p_brand_slug)
    and (p_min_price is null or p.base_price >= greatest(p_min_price, 0))
    and (p_max_price is null or p.base_price <= greatest(p_max_price, 0))
    and (p_featured is null or p.is_featured = p_featured)
    and (p_limited_edition is null or p.is_limited_edition = p_limited_edition)
  order by search_rank desc, p.is_featured desc, p.created_at desc
  limit least(greatest(coalesce(p_limit,24),1),100) offset greatest(coalesce(p_offset,0),0);
$$;
grant execute on function public.search_products(text,text,text,numeric,numeric,boolean,boolean,integer,integer) to anon, authenticated;

-- Called only after the payment provider has verified a successful payment webhook.
create or replace function public.finalize_paid_order(
  p_order_id uuid, p_provider text, p_provider_payment_id text, p_raw_response jsonb default '{}'::jsonb
) returns public.orders language plpgsql security definer set search_path = public as $$
declare r public.orders; line record; inv public.inventory;
begin
  if auth.role() <> 'service_role' and not public.is_admin() then raise exception 'Payment finalization requires a trusted server'; end if;
  select * into r from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if r.payment_status = 'paid' then return r; end if;
  if r.status in ('cancelled','refunded') then raise exception 'Order cannot be paid in current status'; end if;
  for line in select oi.product_id, oi.variant_id, oi.quantity from public.order_items oi where oi.order_id=p_order_id loop
    if line.variant_id is not null then
      select * into inv from public.inventory where variant_id=line.variant_id for update;
    else
      select * into inv from public.inventory where product_id=line.product_id and variant_id is null for update;
    end if;
    if not found or inv.quantity_reserved < line.quantity or inv.quantity_on_hand < line.quantity then raise exception 'Reserved stock is no longer available'; end if;
    update public.inventory set quantity_on_hand=quantity_on_hand-line.quantity, quantity_reserved=quantity_reserved-line.quantity, updated_at=now() where id=inv.id;
  end loop;
  insert into public.payments(order_id,provider,provider_payment_id,amount,currency,status,raw_response) values(p_order_id,p_provider,p_provider_payment_id,r.total,r.currency,'paid',p_raw_response)
    on conflict (provider_payment_id) do update set status='paid',raw_response=excluded.raw_response,updated_at=now();
  update public.orders set payment_status='paid',status='confirmed',updated_at=now() where id=p_order_id returning * into r;
  if r.coupon_id is not null then update public.coupons set usage_count=usage_count+1,updated_at=now() where id=r.coupon_id; end if;
  return r;
end; $$;
revoke all on function public.finalize_paid_order(uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.finalize_paid_order(uuid,text,text,jsonb) to service_role;

create or replace function public.admin_update_order_status(p_order_id uuid, p_status public.order_status) returns public.orders language plpgsql security definer set search_path = public as $$
declare r public.orders;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  update public.orders set status=p_status, updated_at=now() where id=p_order_id returning * into r;
  if not found then raise exception 'Order not found'; end if;
  return r;
end; $$;
revoke all on function public.admin_update_order_status(uuid,public.order_status) from public, anon, authenticated;
grant execute on function public.admin_update_order_status(uuid,public.order_status) to authenticated;
