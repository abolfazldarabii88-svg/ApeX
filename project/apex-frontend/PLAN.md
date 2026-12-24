# APEX Frontend — Page and Connection Plan

## Customer flows

1. Discovery: Home → Catalog → Product detail → Add to cart / Wishlist.
2. Cart: Cart → update/remove → Checkout.
3. Checkout: sign in if needed → shipping/coupon → `create-order` Edge Function → confirmation → Orders.
4. Account: Auth sign in/sign up/reset → Orders / Wishlist / Cart.
5. Service: About, Contact, Wishlist, Orders.

## Routes

| Route | Type | Data / behavior |
| --- | --- | --- |
| `/` | Client + Supabase | Hero, featured products, categories, atelier image, limited editions, materials, trust, footer |
| `/products` | Server + Supabase | Active products, category/brand/q/limited filters, ProductCard grid |
| `/products/[slug]` | Server + Supabase | Product, variants, images, variant/quantity/add-to-cart/wishlist via ProductActions |
| `/cart` | Client + Supabase | Loads user cart, remove items, totals, checkout link; sign-in prompt for guests |
| `/checkout` | Client + Supabase | Guard for session, shipping form, coupon, `create-order`, confirmation, clear cart |
| `/auth` | Client + Supabase Auth | Sign in, sign up, password reset; signed-in state and sign out |
| `/orders` | Client + Supabase | User orders and order items; empty/sign-in states |
| `/wishlist` | Client + Supabase | User wishlist products and remove action |
| `/about` | Static | Atelier story and rules |
| `/contact` | Client + Supabase | Contact form into `contact_messages` |
| `/admin/analytics` | Client + Edge Function | Admin analytics KPIs and low stock |

## Shared state

- `useSession`: current Supabase user and loading state; used by auth, cart, checkout, and nav-facing surfaces.
- `useCart`: loads cart items, adds/updates, removes, totals, and clears after checkout. Guests cannot add.
- Supabase Auth session is the source of truth; RLS remains the server-side guard.
- Checkout always sends the signed-in user id/email from the server Edge Function; the client never sends identity fields.

## Page details

### Home
- One dominant hero with animated cerulean/neon ambient rings and reduced-motion fallback.
- Featured products from `products` where `is_featured` and `status = active`.
- Atelier section uses the generated `velocity-01.png` artwork.
- Footer links should point to real routes: Catalog, Orders, About, Contact, Wishlist, Cart.

### Catalog
- Server-side filters: `category`, `brand`, `q`, `limited`.
- Search form preserves active filters where practical.
- Empty state and result count.
- ProductCard links to detail; no fabricated images.

### Product detail
- Fetches active product, active variants, ordered images.
- Uses `ProductActions` for variant selection, quantity, add to cart, and wishlist.
- Removes duplicate static variant controls.
- Resolves `product_images.storage_path` through the public `product-images` bucket.
- Shows specifications and price/compare-at price.

### Cart
- Guests see a sign-in prompt instead of an empty cart.
- Signed-in users see items, quantity/price totals, remove action, and checkout.
- Cart totals use product base price unless a future variant-aware price source is added.

### Checkout
- Requires a session; otherwise links to Auth with checkout return intent.
- Validates shipping fields and non-empty cart before invoking `create-order`.
- Sends items and optional coupon only; identity is resolved server-side.
- On success clears the cart and shows the order confirmation.
- On failure keeps the cart and shows the error.

### Auth
- Sign in, sign up, and password reset.
- After session changes, show signed-in account state with email, Cart/Orders/Wishlist links, and sign out.
- Sign-up without confirmation shows the next-step message; sign-in with a session proceeds.

### Orders / Wishlist
- Both query only the signed-in user's rows; RLS is the final guard.
- Empty states link to Catalog or Auth.
- Remove wishlist item updates local state immediately.

### About / Contact
- About is static editorial.
- Contact inserts a `contact_messages` row with `status = 'new'`; success and error states.

### Admin analytics
- Invokes `admin-analytics` with the Edge Function defaults.
- KPI cards animate in view; low-stock list shows available vs reorder level.

## Build acceptance

- `npm run lint` passes.
- `npm run build` passes with all routes.
- No dead primary CTAs: Catalog, Cart, Checkout, Orders, Wishlist, Auth, Contact all resolve.
- Guests cannot reach a meaningful cart/checkout without sign-in.
- Checkout clears the cart only after a successful order.
- Backend checks remain green (`npm test`).