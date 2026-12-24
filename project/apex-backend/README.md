# APEX Backend

Production-oriented Supabase/PostgreSQL backend for the APEX premium automotive lifestyle commerce platform. This package is frontend-agnostic and is designed to be consumed by a separately developed Figma-derived client.

## What is included

- PostgreSQL schema for profiles, addresses, catalog, variants, inventory, carts, wishlist, comparisons, coupons and redemption reservations, orders, payments, reviews, newsletter, and contact messages.
- Transactional checkout RPC that reads authoritative prices from the database, locks inventory rows, reserves stock, snapshots line-item data, and validates coupons.
- RLS policies with public catalog reads, owner-only customer data, and protected admin operations.
- Storage buckets for `product-images`, `brand-assets`, `category-banners`, and private `user-avatars`.
- Edge Functions: `create-order`, `validate-coupon`, and `admin-analytics`.
- Production-hardening RPCs: full-text/filterable `search_products`, idempotent `finalize_paid_order`, and protected admin order-state updates.
- Integrity hardening: immutable customer roles, verified-purchase reviews, bounded checkout reservations, coupon redemption tracking, payment amount/currency matching, and scheduled expiration for abandoned orders.
- Demo seed data for APEX house products and partner brands.
- TypeScript `Database` types for `@supabase/supabase-js`.

## Setup

1. Install the Supabase CLI and authenticate with the project owner account.
2. Create or select a Supabase project. Copy `.env.example` to `.env.local`; only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` may be used in a browser. The service-role key is server/Edge-Function-only.
3. From this directory, link the project and apply migrations:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase db seed
supabase functions deploy create-order
supabase functions deploy validate-coupon
supabase functions deploy admin-analytics
```

Run `npm test` before deployment to verify required artifacts and type-check the Edge Functions with Deno. After applying migrations, configure a trusted scheduler to call `expire_pending_orders` periodically with the service-role credential; this releases reservations for abandoned checkouts. The SQL function is implemented here, but the scheduler itself is not deployed by this repository.

4. In Supabase Auth settings, configure SMTP, Site URL, and redirect URLs for the separately developed frontend. Email confirmation and secure password-change behavior are enabled in `supabase/config.toml`.
5. Create the first admin only from a trusted SQL session (never from a browser client):

```sql
update public.profiles set role = 'admin' where email = 'admin@example.com';
```

6. Upload demo assets under the seeded paths, for example `catalog/chronosport-gp-r-chronograph/hero.webp` in `product-images`, then keep the resulting storage path in `product_images.storage_path`.

7. Connect a payment provider through a separate server-side adapter. Verify webhook signatures there, then call `finalize_paid_order` with the verified order ID, provider transaction ID, exact amount and currency, and provider response; provider secrets are intentionally not implemented as fake values in this package.

## Authentication

Use the Supabase client in the frontend:

```ts
await supabase.auth.signUp({ email, password, options: { data: { full_name } } });
await supabase.auth.signInWithPassword({ email, password });
await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/reset` });
await supabase.auth.signOut();
```

The `on_auth_user_created` trigger creates a profile, cart, and wishlist. Never accept `role`, `price`, `total`, `payment_status`, or inventory values from a browser client.

## API surface

Supabase REST automatically exposes table resources. RLS is the authorization layer; use the publishable anon key from the frontend. Use the Edge Functions for trusted workflows:

- `POST /functions/v1/validate-coupon` with `{ "code": "APEXWELCOME", "subtotal": 1000 }`.
- `POST /functions/v1/create-order` with `{ "shipping_address": {...}, "items": [{"product_id":"uuid","variant_id":"uuid?","quantity":1}], "coupon_code":"APEXWELCOME" }`. Requires a valid user session. The database returns the authoritative order.
- `GET /functions/v1/admin-analytics?from=ISO_DATE&to=ISO_DATE`. Requires an authenticated profile with `role = 'admin'`.

Common frontend operations are direct Supabase queries: product search/filtering, pagination with `.range(from,to)`, cart CRUD for the authenticated user, wishlist/comparison CRUD, and authenticated order history reads. Admin catalog and order mutations are available only through RLS-authorized sessions.

## Security notes

- RLS is enabled on every application table and on `storage.objects` policies.
- No client insert policy exists for orders, order items, or payments. Checkout is service-role mediated and database-transactional.
- The client never controls price, line totals, order total, stock, coupon amount, or role.
- Payment finalization is idempotent and service-role-only; it validates amount, currency, and transaction identity before decrementing stock.
- User avatars are private and path ownership is enforced through `owner_id`; catalog buckets are public-read but admin-write.
- Payment provider calls and webhook signature verification belong in a server-only integration. Do not put provider secrets in frontend variables.

## Verification status

The files in this repository are implementation artifacts and have not been applied to a live Supabase project in this sandbox. Run `supabase db push` against the intended project and inspect the Supabase migration/function output before treating deployment as complete. Schedule the expiration RPC with a trusted server-side scheduler; payment provider integration, webhook verification, SMTP setup, and actual storage uploads also remain deployment tasks.
