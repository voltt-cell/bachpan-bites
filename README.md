# Bachpan Bites 🍬

A full nostalgic-snacks e-commerce site — Khatori Khatta, Magic Pops, Coffy Bite, Parle-G, all the 90s legends — built end-to-end.

**Inspired by:** [bachpankapyaar.shop](https://bachpankapyaar.shop)

## Stack

| Layer       | Tech |
|-------------|------|
| Framework   | Next.js 14 (App Router) + TypeScript |
| Styling     | Tailwind CSS + shadcn/ui-style primitives (Radix) |
| State       | Zustand (cart, persisted to localStorage) |
| Forms / Validation | react-hook-form + Zod |
| API Server  | [Hono](https://hono.dev) mounted at `/api/[[...route]]` |
| ORM         | Drizzle |
| Database    | SQLite (`better-sqlite3`) — easy to swap for Postgres |
| Auth        | JOSE-signed JWT in httpOnly cookie (admin only) |
| Payments    | Razorpay (UPI / cards / netbanking / wallets) |

## Features

### Customer-facing
- **Home** with hero, bestsellers, categories grid, story
- **Shop** with category filters, live discount badges
- **Product detail** with gallery, perks, related products
- **Cart drawer** that re-prices live as you change qty / apply coupons
- **Guest checkout** — no account required. Address + Razorpay in one flow.
- **Order success** page with itemized receipt

### Admin (`/admin`)
- Email + password login (cookie session)
- **Dashboard** — revenue, total orders, pending count, top-selling products
- **Orders** — list, filter by status, view details, update payment & fulfillment status
- **Products** — full CRUD (drawer UI), emoji thumbnails, featured/active flags
- **Categories** — create, list, delete
- **Coupons** — percent / flat / free-shipping types, min cart value, max discount cap, usage limit
- **Discount campaigns (seasonal sales)** — percent or flat off, all-products or specific-product targeting, datetime windows

### Pricing engine
Pure-function pricing in `src/lib/pricing.ts`:
- Stacks active seasonal discounts per line (capped at unit price)
- Validates coupons (active window, usage limits, min cart, max discount cap)
- Free shipping over ₹999 automatically
- Money everywhere stored as **paise (integer)** — no float bugs

## Getting started

```bash
# 1. Install
pnpm install

# 2. Build the SQLite schema and seed data
pnpm db:migrate
pnpm db:seed

# 3. Run
pnpm dev   # dev mode at http://localhost:3000
# or
pnpm build && pnpm start  # production
```

### Default credentials
After seeding:
- **Admin:** `admin@bachpanbites.in` / `admin12345`
- **Coupons:** `BACHPAN10` (10% off, min ₹299), `FREESHIP` (free ship min ₹499), `FLAT50` (₹50 off min ₹499)
- **Active seasonal sale:** 15% off everything (14 days)

You can override admin creds in `.env.local`:
```
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
```

### Razorpay setup
The site works in **dev mode** without keys — orders are auto-marked paid for testing. To enable real Razorpay checkout:

1. Get test keys from [Razorpay dashboard](https://dashboard.razorpay.com)
2. Add to `.env.local`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxx
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxx
   ```
3. Restart the server. The Razorpay Checkout SDK will load on `/checkout` and HMAC-SHA256 signature verification kicks in on the server.

## Project layout

```
src/
├─ app/
│  ├─ (site)/           Public storefront (header/footer/cart drawer layout)
│  │  ├─ page.tsx        Home
│  │  ├─ shop/           Shop with filters
│  │  ├─ product/[slug]/ Product detail
│  │  ├─ categories/
│  │  ├─ about/
│  │  └─ checkout/       Guest checkout + Razorpay + success
│  ├─ admin/            Admin panel (own layout)
│  │  ├─ login/
│  │  ├─ orders/, products/, categories/, coupons/, discounts/
│  ├─ api/[[...route]]/ Mounts the Hono app
│  ├─ layout.tsx        Slim root layout (fonts + toaster)
│  └─ globals.css
├─ server/
│  ├─ api.ts            Hono app: all routes + handlers
│  └─ queries.ts        DB query helpers used by server components
├─ db/
│  ├─ schema.ts         Drizzle schema
│  ├─ client.ts         DB singleton
│  ├─ bootstrap.ts      Idempotent CREATE TABLE
│  ├─ migrate.ts        CLI: `pnpm db:migrate`
│  └─ seed.ts           CLI: `pnpm db:seed`
├─ lib/
│  ├─ pricing.ts        Pure pricing engine (cart totals + coupons)
│  ├─ auth.ts           Admin JWT helpers
│  ├─ money.ts          paise <-> rupees + INR formatter
│  └─ utils.ts          cn, slugify, generateOrderNumber
├─ store/
│  └─ cart.ts           Zustand cart (persisted)
└─ components/
   ├─ ui/                shadcn-style primitives (Button, Card, Dialog, …)
   ├─ shop/              ProductCard, AddToCart
   ├─ site/              Header, Footer, CartDrawer
   └─ admin/             AdminShell (sidebar + auth gate)
```

## API summary

All endpoints are mounted under `/api`.

| Method | Route                         | Auth | Purpose |
|--------|-------------------------------|------|---------|
| GET    | `/api/products`               | —    | List products (filter: `?category=`, `?featured=true`, `?q=`) |
| GET    | `/api/products/:slug`         | —    | Product detail |
| GET    | `/api/categories`             | —    | List categories |
| POST   | `/api/cart/price`             | —    | Get live cart total (with seasonal + coupon) |
| POST   | `/api/orders`                 | —    | Create order + Razorpay order |
| POST   | `/api/orders/verify`          | —    | Verify Razorpay signature, mark paid |
| GET    | `/api/orders/:orderNumber`    | —    | Public lookup for success page |
| POST   | `/api/admin/login`            | —    | Sign in |
| POST   | `/api/admin/logout`           | —    | Sign out |
| GET    | `/api/admin/me`               | —    | Current admin or null |
| GET    | `/api/admin/stats`            | admin | Dashboard data |
| *      | `/api/admin/{products,categories,coupons,discounts,orders}` | admin | Full CRUD |

## Switching to Postgres

Change `drizzle.config.ts` dialect, swap `better-sqlite3` for `pg`, point `DATABASE_URL` at your Postgres URL, regenerate types with `pnpm db:generate`. The schema in `src/db/schema.ts` translates 1:1.

## Notes

- Product images use emoji as a visual fallback. Wire up Cloudinary / S3 / `next/image` with a remote pattern when you have real photos. The `images` field on `products` is a comma-separated CSV ready for that.
- Stock is decremented automatically on payment verification.
- Coupon `usedCount` is incremented on payment verification.
- Admin auth uses an httpOnly cookie; in production set `AUTH_SECRET` to a strong value.
- Free shipping kicks in automatically over ₹999. Threshold is in `src/lib/pricing.ts`.
