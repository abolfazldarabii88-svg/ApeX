# APEX Frontend — Design Rules

## Goal
Premium automotive lifestyle e-commerce frontend for the APEX backend (Supabase + PostgreSQL). Directly consumes `create-order`, `validate-coupon`, `admin-analytics`, and Supabase REST/RLS for catalog, cart, wishlist, orders, and profile.

## Surfaces
- Modern premium automotive identity. Jetblack field `#05070a`, deep cerulean `#1b4bd8`, primary cerulean `#2f6bff`, blue highlight `#7aa2ff`, and a single neonpink heat accent `#ff2e88`. Surfaces are `#0a0f16` and `#0f1720`.
- No preset purple, no generic orange, no neon glow as decoration. Neonpink appears only as a signal or energy edge.
- Catalog cards: subtle raised surface with `shadow-raised`, never a solid border.
- Translucent toolbar with `backdrop-filter: blur(20px)`; content scrolls underneath.

## Color & Typography
- System font stack first (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`). Optical sizing on.
- Headings: tight leading `1.05`, negative tracking `-0.02em` as size grows. Body: leading `1.5`, tracking near `0`.
- One-color icons only. Label samples and proposals; never invent claims.

## Spacing & Layout
- Responsive mobile-first. Single dominant typographic idea per section.
- Navigation near 16px at native spacing. Footer excluded from section count.
- Product gallery: one primary image per product, storage path resolved via `supabase.storage.from('product-images').getPublicUrl(path)`.

## Interaction
- Feedback on pointer-down, never only on release. `transform: scale(0.97)` on `:active`.
- Springs by default: critically damped (`damping 1.0`, `response 0.35s`) for UI motion; slight bounce only for momentum-driven gestures.
- All motion starts from live presentation value; interruptible and redirectable.
- `prefers-reduced-motion` → cross-fade, not slide/spring.
- Ambient loops are slow and low-contrast; hero rings rotate over 90s+, scan line over 8s. They must never compete with the product or copy.

## Color tokens
- `--accent-apex`: cerulean `#2f6bff`, hover `#5b8bff`.
- `--accent-blue-deep`: `#1b4bd8`; `--accent-blue-soft`: `#7aa2ff`.
- `--accent-neon`: `#ff2e88`; `--accent-neon-soft`: `#ff5c9e`.
- Use neonpink sparingly: one line, one marker, or one hover state. Never as a full background.

## Rows (Research findings → build decisions)

| Finding | Who does it | How I know | For us |
| --- | --- | --- | --- |
| Public opening states offer in <3s | Linear, Apple, Nike | documented, seen | One subject dominates opening; no eyebrows, no card trios |
| Translucent chrome over scroll | Apple Control Center | documented, seen | Toolbar + sheets use backdrop-filter |
| Critically damped UI springs | Apple WWDC 2018 | documented | Default all entrances/drawers to bounce 0 |
| Accessible keyboard + focus | WAI-ARIA APG | documented | Enter/Space activate, Escape closes, focus trapped in modals |

## Skip
- Card trios, invented marks, routine arrows, 01/02 numbering, uppercase mono labels, badge glow.
- Lorem ipsum; every variant uses product-shaped copy from the seed data.

## Couldn't check
- None yet; backend API contract is in `apex-backend/docs/API.md`.

## Current state
- Jetblack/cerulean/neonpink palette applied to tokens and home hero; canvas artwork embedded in the atelier section.
- Product actions include tactile press feedback; admin KPIs animate in view.
- Figma-ready spec and design philosophy live in `design/`.

Next step: import the canvas into Figma, refine the vehicle subject, then apply the final hero asset to product/editorial pages.