# APEX API contract

Base URL: `https://<project-ref>.supabase.co`

All browser requests use `apikey: SUPABASE_ANON_KEY` and, when signed in, `Authorization: Bearer <access_token>`.

## Catalog

`GET /rest/v1/products?status=eq.active&select=*,brands(*),categories(*),product_images(*),product_variants(*)&order=created_at.desc&limit=24&offset=0`

For advanced search, call the typed `search_products` RPC with query, category, brand, price range, featured/limited flags, limit, and offset. Product images reference a Storage path; resolve public URLs with `supabase.storage.from('product-images').getPublicUrl(path)`.

## Customer resources

- `GET/PATCH /rest/v1/profiles?id=eq.<auth.uid()>`
- `GET/POST/PATCH/DELETE /rest/v1/addresses?user_id=eq.<auth.uid()>`
- `GET/POST/PATCH/DELETE /rest/v1/carts` and `cart_items`
- `GET/POST/DELETE /rest/v1/wishlists` and `wishlist_items`
- `GET/POST/DELETE /rest/v1/product_comparisons`
- `GET /rest/v1/orders?user_id=eq.<auth.uid()>&order=created_at.desc`
- `GET /rest/v1/order_items?order_id=eq.<order_id>`
- `GET/POST/PATCH /rest/v1/reviews`

## Trusted operations

### Validate coupon

```http
POST /functions/v1/validate-coupon
Content-Type: application/json

{"code":"APEXWELCOME","subtotal":1250}
```

Returns `{ "id": "...", "code": "APEXWELCOME", "discount": 125 }` or an error response.

### Create order

```http
POST /functions/v1/create-order
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "shipping_address": {"recipient_name":"...","line1":"...","city":"...","postal_code":"...","country_code":"US"},
  "items": [{"product_id":"...","variant_id":"...","quantity":1}],
  "coupon_code":"APEXWELCOME"
}
```

The service validates the session, uses the stored product/variant prices, locks inventory, reserves stock, creates immutable order-item snapshots, and returns the order. Payment authorization should be performed by a separate server-side provider adapter before marking the order paid.

Checkout reservations expire after 15 minutes. A trusted scheduler must periodically call `expire_pending_orders` as `service_role`; do not call this RPC from a browser. Duplicate product/variant lines are combined before stock validation. Products with active variants require a variant ID.

### Admin analytics

`GET /functions/v1/admin-analytics?from=2026-01-01T00:00:00Z&to=2026-01-31T23:59:59Z`

Returns revenue from recorded successful payments, order counts, new customer count, and low-stock rows. The function verifies the JWT and administrator role in the database and rejects ranges longer than five years.

## Payment finalization

Payment provider webhook code must run on a trusted server, verify the provider signature, and then call `finalize_paid_order` with `p_order_id`, `p_provider`, `p_provider_payment_id`, `p_amount`, `p_currency`, and optional `p_raw_response`. This operation is service-role-only, checks transaction ID ownership and exact amount/currency, decrements on-hand stock once, converts coupon reservations to redemptions, records the payment, and marks the order confirmed. Replaying the same transaction for the same paid order is idempotent; using a different transaction ID to pay it is rejected. No payment provider secret or webhook endpoint is included in this repository.

## Order cancellation

Authenticated customers may call `cancel_order` for their own unpaid pending order. Paid/confirmed orders must use a separately implemented refund workflow and cannot be cancelled through this RPC.

## Reviews and public submissions

Customers can submit reviews only for products in their own delivered orders. New reviews must be unpublished; moderation is administrator-only. Newsletter and contact-message inserts cannot set administrative state or attach another user's identity.
