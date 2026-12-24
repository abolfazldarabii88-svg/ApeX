# APEX — Premium Motoring Atelier

A portfolio-grade automotive concept storefront built with Next.js, TypeScript, Tailwind CSS and Framer Motion. The public experience is intentionally demo-only: no real sales, payment processing, customer accounts or shipping operations are enabled.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Admin control room

Open http://localhost:3000/admin.

- Username: `apex-curator`
- Password: `U1aX5v%p00uEQ5dqd1jz#k`

The admin panel supports demo product entries, homepage copy, site settings and locally calculated catalog statistics. Changes are stored in the current browser's `localStorage`; they are not synchronized to a server or other devices.

## Demo features

- Swipe/drag vehicle stack on the homepage
- Paint selector with animated hue transitions
- Vehicle detail pages with concept specifications
- Dark liquid-glass navigation and live search
- Admin panel with product/content/settings controls
- Local demo contact form
- Responsive layout and motion effects

All vehicle names, specifications, images and prices are fictional concept content prepared for this design portfolio.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

The production build requires the platform-specific Next.js SWC binary to be available. If it is not present locally, install dependencies with network access before running `npm run build`.

## Optional Supabase integration

The project can run in demo mode without Supabase environment variables. If you later decide to connect a real backend, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` and re-enable the related store features deliberately. Never put service-role keys in browser environment variables.
