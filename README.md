# OneUK

> **Hyperlocal Grocery Price Discovery, Click-and-Collect & Local Delivery Marketplace**
>
> **Architecture & Data Specs:**
> - **System Map:** Consult [`SYSTEM_MAP.md`](./SYSTEM_MAP.md) for all routes, portals, components, utilities, and Supabase tables/RPCs.
> - **Data Collection Spec:** Consult [`DATA_COLLECTION.md`](./DATA_COLLECTION.md) for every field across Customer, Store, and Admin personas.

OneUK connects UK shoppers with nearby independent grocery stores. Customers browse local prices by GPS or UK postcode without a mandatory login wall, build a multi-store basket, and place click-and-collect or doorstep delivery orders tracked in real time via a 4-digit pickup code / QR pass.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS v4
- **Backend & Database:** Supabase (PostgreSQL, Auth, Row Level Security, Atomic SQL RPCs)
- **Geocoding:** `api.postcodes.io` (UK postcode & outcode resolution, zero API key required)
- **QR & Media:** `qrcode.react`, `html5-qrcode`, client-side canvas image compression
- **Monitoring (Optional):** `@sentry/nextjs` (no-op unless `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` is configured)
- **Deployment:** Vercel

---

## Three Portals

1. **Customer Marketplace (`/`, `/checkout`, `/order/[id]`)**
   - Guest-friendly discovery by GPS or UK postcode (Haversine radius filtering).
   - Multi-store price comparison, basket drawer, pickup or doorstep delivery checkout, and live order status tracker with QR code.
2. **Store Merchant Portal (`/store`, `/store/login`, `/store/register`, `/store/inventory`, `/store/orders`, `/store/verify`, `/store/profile`)**
   - Single-page living dashboard (`/store`) plus dedicated routes for inventory pricing/stock toggles, order fulfillment pipeline, QR/code verification, and store profile.
3. **Platform Admin Portal (`/admin`, `/admin/login`)**
   - Whitelist-gated operator dashboard for approving/suspending stores, managing the Master Product catalog, monitoring orders, and configuring platform delivery rules.

---

## Repository Structure

```text
oneuk/
├── .github/workflows/ci.yml   # GitHub Actions build verification
├── public/                    # Brand assets, PWA icons, product images, service worker
├── src/
│   ├── app/
│   │   ├── admin/             # Admin portal, actions, and JIT dashboard tabs
│   │   ├── checkout/          # Multi-store checkout page & atomic Server Action
│   │   ├── order/[id]/        # Live order tracker & pickup QR pass
│   │   ├── store/             # Store merchant portal, actions, inventory, orders, verify
│   │   ├── privacy/ & terms/  # Legal pages
│   │   ├── layout.tsx         # Root layout, fonts, PWA install prompt
│   │   └── page.tsx           # Customer discovery storefront
│   ├── components/
│   │   ├── brand/             # OneUK logo mark
│   │   ├── common/            # Shared modals & contextual info sheets
│   │   ├── customer/          # Header, product feed, cart drawer, location/orders modals
│   │   └── providers/         # Context providers wrapper
│   ├── context/               # CartContext & LocationContext
│   ├── lib/                   # Supabase SSR/client/middleware, admin whitelist, UK geo, utils
│   ├── types/                 # Supabase database TypeScript definitions
│   └── middleware.ts          # Next.js auth session refresh middleware
├── supabase/
│   └── migrations/            # Sequential SQL schema, RLS policies & RPC migrations
├── DATA_COLLECTION.md         # Field-level storage & persona data inventory
├── SYSTEM_MAP.md              # Routes, modules, tables & RPCs reference
└── .env.example               # Required environment variable template
```

---

## Local Development Setup

### Prerequisites
- Node.js 22.x (or 20.x+) and `npm`
- A Supabase project with migrations applied from `supabase/migrations/`

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```bash
cp .env.example .env.local
```

Required variables in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ADMIN_EMAILS=admin@yourdomain.com
```

### 3. Apply Database Migrations (Supabase CLI)
```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

- `npm run dev` — Start local Next.js development server
- `npm run build` — Production build & TypeScript check
- `npm run start` — Serve production build locally
- `npm run lint` — Run ESLint

---

## Deployment Notes (Vercel + Supabase)

1. Import the repository into Vercel and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `ADMIN_EMAILS` in Project Settings → Environment Variables.
2. In the Supabase Dashboard under **Authentication → URL Configuration**, set **Site URL** and **Redirect URLs** to match your deployed Vercel domain.
