# Cloudy Market — Multilingual E-Commerce

A fast, secure, mobile-first e-commerce web app with **three languages** and automatic **RTL/LTR** switching:

| Locale | Language | Direction |
|--------|----------|-----------|
| `ku` (default) | Kurdish (Sorani) | RTL |
| `ar` | Arabic | RTL |
| `en` | English | LTR |

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **Supabase** (Postgres / Auth / Storage)
- **Prisma** (schema + ORM)
- **next-intl** (i18n with locale-prefixed routing: `/ku`, `/ar`, `/en`)
- **Zod** (API validation)

## Features

- 🌍 Auto language switcher that flips `dir`, fonts and all text
- 🔐 Auth: register / login / logout / forgot-password (Supabase), Customer + Admin RBAC
- 👤 Profile: phone, saved addresses, order history
- 📦 Catalog: categories/subcategories, search, filters (category/price/brand/availability), sorting (newest / cheapest / popular)
- 🖼️ Product detail: multi-image gallery, price + discount, color/size variants, stock, reviews, wishlist
- 🛒 Cart + **pay-on-delivery** checkout (name, phone, province, city, address, driver note) with order tracking code
- 🛡️ Admin dashboard: stats (sales / new orders / users / low stock), product & category CRUD, order status flow (pending → confirmed → shipped → delivered → cancelled), users, per-city shipping rates
- 📱 Mobile-first responsive UI
- ✅ Validation + XSS / CSRF / SQLi protections (Supabase RLS, Zod, parameterized queries)

## Getting started

```bash
cp .env.example .env.local   # fill in Supabase + DB values
npm install
npm run build
npm run dev                  # http://localhost:3000 → redirects to /ku
```

The app reads **only** from Supabase. There is no demo data: add categories, products, shipping rates and users from the admin panel (`/{locale}/admin`).

First admin: create a user in Supabase Auth, then set their profile role to `ADMIN` (see the Admin section below).

### Database

```bash
npm run db:push     # push prisma/schema.prisma to Supabase Postgres
```

### Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:push` | Push Prisma schema |

### Admin panel

- Sign in at `/{locale}/admin/login` (requires an account whose `profiles.role` is `ADMIN`).
- Products, categories, orders (status flow), users (create + role) and shipping rates are managed from `/{locale}/admin`.
- Admin writes use the Supabase **service role** key, which must only be set on the server (`SUPABASE_SERVICE_ROLE_KEY`).

## Structure

```
app/[locale]/          # localized routes (ku/ar/en)
  products/            # catalog + detail
  cart/ checkout/      # cart + COD checkout
  account/ orders/     # customer area
  admin/               # dashboard, products CRUD, order status
app/api/orders/        # order placement (Zod-validated)
components/            # UI (layout, product-card, checkout-client, ...)
i18n/                  # routing, navigation, request config
lib/                   # supabase clients, data layer, utils, types
messages/              # ku.json / ar.json / en.json
prisma/schema.prisma   # DB schema
```

## Deploy

Pushed to GitHub → deployable on **Vercel** (Netlify can be connected later via GitHub).
