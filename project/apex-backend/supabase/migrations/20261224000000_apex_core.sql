-- APEX core schema. Apply with `supabase db push` or `supabase migration up`.
create extension if not exists pgcrypto;
create extension if not exists citext;

create type public.user_role as enum ('customer','admin');
create type public.product_status as enum ('draft','active','archived');
create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled','refunded');
create type public.payment_status as enum ('pending','authorized','paid','failed','refunded','partially_refunded');
create type public.discount_type as enum ('percentage','fixed');

create or replace function public.set_updated_at() returns trigger language plpgsql security invoker as $$
begin new.updated_at = timezone('utc', now()); return new; end; $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext unique not null,
  full_name text,
  phone text,
  avatar_path text,
  role public.user_role not null default 'customer',
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_name_length check (full_name is null or char_length(full_name) between 2 and 120)
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Default', recipient_name text not null, line1 text not null, line2 text,
  city text not null, state text, postal_code text not null, country_code text not null default 'US', phone text,
  is_default boolean not null default false, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint addresses_country check (country_code ~ '^[A-Z]{2}$')
);
create unique index addresses_one_default_per_user on public.addresses(user_id) where is_default;

create table public.categories (
  id uuid primary key default gen_random_uuid(), parent_id uuid references public.categories(id) on delete set null,
  name text not null, slug text not null unique, description text, banner_path text, sort_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create table public.brands (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, description text, logo_path text, website_url text,
  is_active boolean not null default true, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create table public.products (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.categories(id) on delete set null, brand_id uuid references public.brands(id) on delete set null,
  name text not null, slug text not null unique, sku text not null unique, description text, short_description text, status public.product_status not null default 'draft',
  base_price numeric(12,2) not null, compare_at_price numeric(12,2), currency char(3) not null default 'USD', specifications jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false, is_limited_edition boolean not null default false, limited_edition_number text, seo_title text, seo_description text,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint products_price_positive check (base_price >= 0), constraint products_compare_price check (compare_at_price is null or compare_at_price >= base_price)
);
create table public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, storage_path text not null, alt_text text,
  sort_order int not null default 0, is_primary boolean not null default false, created_at timestamptz not null default timezone('utc', now())
);
create unique index product_one_primary_image on public.product_images(product_id) where is_primary;
create table public.product_variants (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, name text not null,
  sku text not null unique, price numeric(12,2), option_values jsonb not null default '{}'::jsonb, is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint variants_price_positive check (price is null or price >= 0)
);
create table public.inventory (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, variant_id uuid unique references public.product_variants(id) on delete cascade,
  quantity_on_hand int not null default 0, quantity_reserved int not null default 0, reorder_level int not null default 0, updated_at timestamptz not null default timezone('utc', now()),
  constraint inventory_nonnegative check (quantity_on_hand >= 0 and quantity_reserved >= 0 and quantity_reserved <= quantity_on_hand)
);
create unique index inventory_product_without_variant on public.inventory(product_id) where variant_id is null;

create table public.carts (
  id uuid primary key default gen_random_uuid(), user_id uuid unique references public.profiles(id) on delete cascade, session_id uuid unique,
  currency char(3) not null default 'USD', created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint carts_owner check (user_id is not null or session_id is not null)
);
create table public.cart_items (
  id uuid primary key default gen_random_uuid(), cart_id uuid not null references public.carts(id) on delete cascade, product_id uuid not null references public.products(id) on delete restrict,
  variant_id uuid references public.product_variants(id) on delete restrict, quantity int not null, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint cart_items_quantity check (quantity between 1 and 999)
);
create unique index cart_items_product_variant on public.cart_items(cart_id, product_id, coalesce(variant_id, '00000000-0000-0000-0000-000000000000'::uuid));

create table public.wishlists (
  id uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles(id) on delete cascade, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(), wishlist_id uuid not null references public.wishlists(id) on delete cascade, product_id uuid not null references public.products(id) on delete cascade, created_at timestamptz not null default timezone('utc', now()), unique(wishlist_id, product_id)
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(), code citext unique not null, description text, discount_type public.discount_type not null, discount_value numeric(12,2) not null,
  minimum_order_amount numeric(12,2) not null default 0, maximum_discount_amount numeric(12,2), usage_limit int, usage_count int not null default 0, starts_at timestamptz not null default timezone('utc', now()), expires_at timestamptz,
  is_active boolean not null default true, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint coupons_value check ((discount_type = 'percentage' and discount_value > 0 and discount_value <= 100) or (discount_type = 'fixed' and discount_value > 0)), constraint coupons_dates check (expires_at is null or expires_at > starts_at)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(), order_number text not null unique default ('APX-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))), user_id uuid references public.profiles(id) on delete set null,
  status public.order_status not null default 'pending', payment_status public.payment_status not null default 'pending', currency char(3) not null default 'USD',
  subtotal numeric(12,2) not null, discount_total numeric(12,2) not null default 0, shipping_total numeric(12,2) not null default 0, tax_total numeric(12,2) not null default 0, total numeric(12,2) not null,
  coupon_id uuid references public.coupons(id) on delete set null, coupon_code text, shipping_address jsonb not null, billing_address jsonb, customer_email citext not null,
  notes text, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint orders_totals_nonnegative check (subtotal >= 0 and discount_total >= 0 and shipping_total >= 0 and tax_total >= 0 and total >= 0)
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, product_id uuid references public.products(id) on delete set null, variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null, sku text not null, unit_price numeric(12,2) not null, quantity int not null, line_total numeric(12,2) generated always as (unit_price * quantity) stored,
  created_at timestamptz not null default timezone('utc', now()), constraint order_items_positive check (unit_price >= 0 and quantity between 1 and 999)
);
create table public.payments (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, provider text not null, provider_payment_id text unique,
  amount numeric(12,2) not null, currency char(3) not null default 'USD', status public.payment_status not null default 'pending', raw_response jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()), constraint payments_amount check (amount >= 0)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, order_id uuid references public.orders(id) on delete set null,
  rating int not null, title text, body text, is_published boolean not null default false, created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  unique(product_id, user_id), constraint reviews_rating check (rating between 1 and 5)
);
create table public.product_comparisons (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, product_id uuid not null references public.products(id) on delete cascade, created_at timestamptz not null default timezone('utc', now()), unique(user_id, product_id)
);
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(), email citext unique not null, user_id uuid references public.profiles(id) on delete set null, is_confirmed boolean not null default false, subscribed_at timestamptz not null default timezone('utc', now()), unsubscribed_at timestamptz
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(), user_id uuid references public.profiles(id) on delete set null, name text not null, email citext not null, subject text not null, message text not null, status text not null default 'new', created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()), constraint contact_status check (status in ('new','in_progress','resolved','spam'))
);

create index products_search_idx on public.products using gin (to_tsvector('english', coalesce(name,'') || ' ' || coalesce(short_description,'') || ' ' || coalesce(description,'')));
create index products_filter_idx on public.products(status, category_id, brand_id, is_featured, is_limited_edition);
create index order_user_idx on public.orders(user_id, created_at desc);
create index inventory_alert_idx on public.inventory((quantity_on_hand - quantity_reserved), reorder_level);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles (id,email,full_name) values (new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name','')); insert into public.wishlists(user_id) values (new.id); insert into public.carts(user_id) values (new.id); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.validate_coupon(p_code text, p_subtotal numeric) returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.coupons; discount numeric;
begin select * into c from public.coupons where code = trim(upper(p_code)) and is_active and starts_at <= now() and (expires_at is null or expires_at > now()) and (usage_limit is null or usage_count < usage_limit); if not found then raise exception 'Invalid or expired coupon'; end if; if p_subtotal < c.minimum_order_amount then raise exception 'Order does not meet the coupon minimum'; end if; discount := case when c.discount_type='percentage' then p_subtotal * c.discount_value / 100 else c.discount_value end; if c.maximum_discount_amount is not null then discount := least(discount,c.maximum_discount_amount); end if; return jsonb_build_object('id',c.id,'code',c.code,'discount',round(discount,2)); end; $$;

-- Trusted checkout transaction: server-side callers pass a validated item list; prices are always read from DB.
create or replace function public.create_order(p_user_id uuid, p_email citext, p_shipping_address jsonb, p_items jsonb, p_coupon_code text default null) returns public.orders language plpgsql security definer set search_path = public as $$
declare r public.orders; item jsonb; p public.products; v public.product_variants; inv public.inventory; qty int; unit numeric; sub numeric := 0; discount numeric := 0; coupon jsonb; new_order_id uuid;
begin
 if p_user_id is distinct from auth.uid() and not public.is_admin() then raise exception 'Unauthorized'; end if;
 if jsonb_array_length(p_items) = 0 then raise exception 'Cart cannot be empty'; end if;
 insert into public.orders(user_id,customer_email,shipping_address,subtotal,total) values(p_user_id,p_email,p_shipping_address,0,0) returning id into new_order_id;
 for item in select * from jsonb_array_elements(p_items) loop
   select * into p from public.products where id=(item->>'product_id')::uuid and status='active' for share;
   if not found then raise exception 'Product is unavailable'; end if;
   qty := (item->>'quantity')::int; if qty < 1 or qty > 999 then raise exception 'Invalid quantity'; end if;
   if item ? 'variant_id' and nullif(item->>'variant_id','') is not null then select * into v from public.product_variants where id=(item->>'variant_id')::uuid and product_id=p.id and is_active for share; if not found then raise exception 'Variant is unavailable'; end if; unit := coalesce(v.price,p.base_price); select * into inv from public.inventory where variant_id=v.id for update; else unit := p.base_price; select * into inv from public.inventory where product_id=p.id and variant_id is null for update; end if;
   if not found or inv.quantity_on_hand - inv.quantity_reserved < qty then raise exception 'Insufficient stock for %', p.name; end if;
   update public.inventory set quantity_reserved=quantity_reserved+qty, updated_at=now() where id=inv.id;
   insert into public.order_items(order_id,product_id,variant_id,product_name,sku,unit_price,quantity) values(new_order_id,p.id,case when item ? 'variant_id' then (item->>'variant_id')::uuid end,p.name,coalesce(v.sku,p.sku),unit,qty);
   sub := sub + unit*qty;
 end loop;
 if p_coupon_code is not null then coupon := public.validate_coupon(p_coupon_code,sub); discount := (coupon->>'discount')::numeric; update public.orders set coupon_id=(coupon->>'id')::uuid,coupon_code=coupon->>'code' where id=new_order_id; end if;
 update public.orders set subtotal=sub,discount_total=discount,total=greatest(0,sub-discount),updated_at=now() where id=new_order_id returning * into r;
 return r;
exception when others then delete from public.orders where id=new_order_id; raise;
end; $$;

-- updated_at triggers
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger addresses_updated before update on public.addresses for each row execute function public.set_updated_at();
create trigger categories_updated before update on public.categories for each row execute function public.set_updated_at();
create trigger brands_updated before update on public.brands for each row execute function public.set_updated_at();
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();
create trigger variants_updated before update on public.product_variants for each row execute function public.set_updated_at();
create trigger carts_updated before update on public.carts for each row execute function public.set_updated_at();
create trigger cart_items_updated before update on public.cart_items for each row execute function public.set_updated_at();
create trigger wishlists_updated before update on public.wishlists for each row execute function public.set_updated_at();
create trigger coupons_updated before update on public.coupons for each row execute function public.set_updated_at();
create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at();
create trigger payments_updated before update on public.payments for each row execute function public.set_updated_at();
create trigger reviews_updated before update on public.reviews for each row execute function public.set_updated_at();
create trigger contact_updated before update on public.contact_messages for each row execute function public.set_updated_at();

-- RLS: public catalog read, authenticated owner access, admin management.
alter table public.profiles enable row level security; alter table public.addresses enable row level security; alter table public.categories enable row level security; alter table public.brands enable row level security; alter table public.products enable row level security; alter table public.product_images enable row level security; alter table public.product_variants enable row level security; alter table public.inventory enable row level security; alter table public.carts enable row level security; alter table public.cart_items enable row level security; alter table public.wishlists enable row level security; alter table public.wishlist_items enable row level security; alter table public.coupons enable row level security; alter table public.orders enable row level security; alter table public.order_items enable row level security; alter table public.payments enable row level security; alter table public.reviews enable row level security; alter table public.product_comparisons enable row level security; alter table public.newsletter_subscribers enable row level security; alter table public.contact_messages enable row level security;

create policy profiles_select_self on public.profiles for select using (id=auth.uid() or public.is_admin()); create policy profiles_update_self on public.profiles for update using (id=auth.uid()) with check (id=auth.uid()); create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy addresses_owner on public.addresses for all using (user_id=auth.uid() or public.is_admin()) with check (user_id=auth.uid() or public.is_admin());
create policy categories_public_read on public.categories for select using (is_active or public.is_admin()); create policy categories_admin on public.categories for all using(public.is_admin()) with check(public.is_admin());
create policy brands_public_read on public.brands for select using (is_active or public.is_admin()); create policy brands_admin on public.brands for all using(public.is_admin()) with check(public.is_admin());
create policy products_public_read on public.products for select using(status='active' or public.is_admin()); create policy products_admin on public.products for all using(public.is_admin()) with check(public.is_admin());
create policy images_public_read on public.product_images for select using(exists(select 1 from public.products p where p.id=product_id and (p.status='active' or public.is_admin()))); create policy images_admin on public.product_images for all using(public.is_admin()) with check(public.is_admin());
create policy variants_public_read on public.product_variants for select using(is_active or public.is_admin()); create policy variants_admin on public.product_variants for all using(public.is_admin()) with check(public.is_admin());
create policy inventory_admin on public.inventory for all using(public.is_admin()) with check(public.is_admin());
create policy carts_owner on public.carts for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy cart_items_owner on public.cart_items for all using(exists(select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or public.is_admin()))) with check(exists(select 1 from public.carts c where c.id=cart_id and (c.user_id=auth.uid() or public.is_admin())));
create policy wishlists_owner on public.wishlists for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin()); create policy wishlist_items_owner on public.wishlist_items for all using(exists(select 1 from public.wishlists w where w.id=wishlist_id and (w.user_id=auth.uid() or public.is_admin()))) with check(exists(select 1 from public.wishlists w where w.id=wishlist_id and (w.user_id=auth.uid() or public.is_admin())));
create policy coupons_public_validate on public.coupons for select using(is_active and starts_at <= now() and (expires_at is null or expires_at > now())); create policy coupons_admin on public.coupons for all using(public.is_admin()) with check(public.is_admin());
create policy orders_owner_read on public.orders for select using(user_id=auth.uid() or public.is_admin()); create policy orders_admin_update on public.orders for update using(public.is_admin()) with check(public.is_admin());
create policy order_items_owner_read on public.order_items for select using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin()))); create policy payments_owner_read on public.payments for select using(exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin()))); create policy payments_admin on public.payments for all using(public.is_admin()) with check(public.is_admin());
create policy reviews_public_read on public.reviews for select using(is_published or user_id=auth.uid() or public.is_admin()); create policy reviews_owner_write on public.reviews for insert with check(user_id=auth.uid()); create policy reviews_owner_update on public.reviews for update using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy comparisons_owner on public.product_comparisons for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy newsletter_insert on public.newsletter_subscribers for insert with check(true); create policy newsletter_self on public.newsletter_subscribers for select using(user_id=auth.uid() or public.is_admin()); create policy newsletter_admin on public.newsletter_subscribers for all using(public.is_admin()) with check(public.is_admin());
create policy contact_insert on public.contact_messages for insert with check(true); create policy contact_self on public.contact_messages for select using(user_id=auth.uid() or public.is_admin()); create policy contact_admin on public.contact_messages for all using(public.is_admin()) with check(public.is_admin());

-- Prevent client-side price/role/order manipulation: no client insert policies on orders/order_items/payments; checkout uses the trusted RPC/Edge Function.
revoke all on function public.create_order(uuid,citext,jsonb,jsonb,text) from public, anon, authenticated;
grant execute on function public.create_order(uuid,citext,jsonb,jsonb,text) to service_role;
grant execute on function public.validate_coupon(text,numeric) to anon, authenticated;
