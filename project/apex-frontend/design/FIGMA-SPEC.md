# APEX — Figma-Ready Design Spec

Direction: **Chrome After Dark** — jetblack field, cerulean structure, one neonpink heat signal.
Focus: modern automotive storefront, high-contrast editorial layout, restrained motion.

## Frames

| Frame | Size | Purpose |
| --- | --- | --- |
| `APEX / Home / Desktop` | 1440 × 1024 | Hero, featured products, categories, atelier |
| `APEX / Product / Desktop` | 1440 × 1400 | Gallery, variant selection, add-to-cart, specs |
| `APEX / Checkout / Desktop` | 1440 × 1200 | Address, coupon, summary, payment |
| `APEX / Home / Mobile` | 390 × 844 | Single-column hero, catalog, cart |
| `APEX / Product / Mobile` | 390 × 1200 | Sticky CTA, variant chips, accordion specs |
| `APEX / Admin / Analytics` | 1440 × 1000 | KPIs, low-stock table |

## Grid & spacing

- Desktop: 12 columns, 24px gutter, max width 1280px, page padding 48px.
- Mobile: 4 columns, 16px gutter, page padding 20px.
- Section vertical rhythm: 96px desktop / 64px mobile.
- Nav height: 72px desktop / 64px mobile.
- Card radius: 16px. Pills: 9999px.
- Hero subject: one dominant image/shape; no card trios.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| Jetblack | `#05070a` | Canvas/background |
| Surface | `#0a0f16` | Panels/empty states |
| Surface raised | `#0f1720` | Cards |
| Border | `rgba(255,255,255,0.07)` | Hairlines |
| Text primary | `#f4f7fb` | Headings/body |
| Text secondary | `#a9b4c4` | Supporting copy |
| Text muted | `#6f7b8d` | Metadata |
| Cerulean deep | `#1b4bd8` | Structural fills |
| Cerulean | `#2f6bff` | Primary action/link |
| Cerulean soft | `#7aa2ff` | Secondary highlights |
| Neonpink | `#ff2e88` | One signal/heat accent |
| Neonpink soft | `#ff5c9e` | Hover/soft glow-free accent |

Usage rule: cerulean carries the interface; neonpink appears once per screen at most, as a line, marker, or active state. Never use neonpink as a full background.

## Typography

- Display: Tektur, 700, tight leading `1.0`, tracking `-0.03em`.
- UI/body: Work Sans, 400/500/600, leading `1.5`, tracking `0`.
- Desktop display: 96–140px. Mobile display: 44–64px.
- Eyebrow/labels: 12–14px, uppercase, tracking `0.12em`, muted or cerulean.
- Body max width: 640px. Hero copy max width: 720px.

## Components

### ApexNav
- 72px high, glass surface, blur 20px, bottom hairline.
- Left wordmark `APEX`; center links: Catalog, Watches, Carbon, Racing, Orders, Atelier.
- Right: search, wishlist, cart, account, Checkout CTA (cerulean).
- Mobile: logo + cart + menu; full-width dropdown.

### HeroSubject
- Full-bleed low-angle subject or abstract silhouette; one focal point.
- Cerulean ring system at 20–30% opacity, slowly rotating.
- One neonpink hairline as a scan/speed signal.
- Headline starts with 12px upward fade; CTA reveals after 80ms stagger.
- Ambient ring rotation: 90–130s linear infinite. Scan line: 8s ease-in-out infinite.
- Reduced motion: static rings, cross-fade only.

### ProductCard
- 16px radius, raised surface, no outer border.
- Image area 4:3; metadata below: SKU, name, 2-line description, price, view arrow.
- Hover: card rises 4px, arrow translates 4px, image scales 1.02.
- Transition: 400ms spring, bounce 0.

### VariantChip
- Pill, 40px height, 14px text, 1px border.
- Selected: cerulean border/text, no fill. Hover: cerulean border.
- Quantity stepper: 44px hit areas, minus/plus at 16px icons.

### CheckoutForm
- Two-column layout: form 2fr, summary 1fr.
- Inputs 48px height, 12px radius, 1px border, surface background.
- Primary CTA full width 56px, cerulean fill, white text.
- Summary sticky top 96px on desktop.
- Error state: 1px `#ff2e88` border + 14px message; no alert banner.

## Motion tokens

- Instant: 150ms ease-out.
- Base: 250ms spring, bounce 0.
- Slow: 400ms spring, bounce 0.
- Hero entrance: 700ms spring, bounce 0, 24px travel.
- Product hover: 400ms spring, bounce 0, -4px travel.
- Ambient loops: linear, 90s+; never bounce.
- Reduced motion: 1ms / cross-fade; no parallax, no infinite loops.

## Figma notes

- Use Auto Layout for nav, forms, and card rows.
- Variables: `bg/jetblack`, `surface/raised`, `text/primary`, `text/secondary`, `accent/cerulean`, `accent/neon`.
- Name layers with the component names above; keep hero subject as a separate frame layer for export.
- Export hero at 2x for presentation; keep editable vectors for the subject and rings.
- Do not use drop shadows larger than `0 12px 32px rgba(0,0,0,0.55)`; do not use outer neon glow.