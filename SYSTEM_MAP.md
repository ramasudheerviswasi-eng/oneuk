# OneUK System & Architecture Map (`SYSTEM_MAP.md`)

> Quick-reference orientation map for frontend and backend developers. Pairs with [`DATA_COLLECTION.md`](./DATA_COLLECTION.md).

---

## 1. Routes & Portals (`src/app/`)

### Customer Experience
| Route | Entry File | Role |
|---|---|---|
| `/` | `src/app/page.tsx` | Guest-friendly nearby product & price comparison discovery feed. |
| `/checkout` | `src/app/checkout/page.tsx` | Multi-store basket checkout (Pickup or Doorstep Delivery) via `placeMultiStoreOrder`. |
| `/order/[id]` | `src/app/order/[id]/page.tsx` | Live order status tracker with 4-digit pickup code & QR pass. |
| `/terms` | `src/app/terms/page.tsx` | UK marketplace Terms & Conditions. |
| `/privacy` | `src/app/privacy/page.tsx` | UK GDPR Privacy Policy. |

### Store Merchant Portal
| Route | Entry File | Role |
|---|---|---|
| `/store` | `src/app/store/page.tsx` | Single-page living Store Dashboard (`StoreDashboard.tsx`) with inventory, orders, and profile views. |
| `/store/login` | `src/app/store/login/page.tsx` | Store owner email/password login. |
| `/store/register` | `src/app/store/register/page.tsx` | Merchant onboarding with UK postcode geocoding (`registerStoreOwner`). |
| `/store/inventory` | `src/app/store/inventory/page.tsx` | Dedicated SKU price & stock availability manager (`InventoryManager.tsx`). |
| `/store/orders` | `src/app/store/orders/page.tsx` | Order fulfillment pipeline (`OrdersPipeline.tsx`). |
| `/store/verify` | `src/app/store/verify/page.tsx` | Camera QR scanner (`CameraQrScanner.tsx`) and 4-digit pickup code verification. |
| `/store/profile` | `src/app/store/profile/page.tsx` | Store address, phone, and logo management. |

### Platform Admin Portal
| Route | Entry File | Role |
|---|---|---|
| `/admin` | `src/app/admin/page.tsx` | JIT-loaded Admin Dashboard (`AdminDashboard.tsx`) gated by `isAuthorizedAdminEmail`. |
| `/admin/login` | `src/app/admin/login/page.tsx` | Admin login gated by email whitelist (`ADMIN_EMAILS` + `DESIGNATED_ADMIN_EMAILS`). |

---

## 2. Core Libraries & State (`src/lib/`, `src/context/`)

| Module | Purpose |
|---|---|
| `src/lib/supabase/client.ts` | Browser Supabase client. |
| `src/lib/supabase/server.ts` | Server Component & Server Action Supabase client (cookie-aware). |
| `src/lib/supabase/middleware.ts` | Session refresh helper invoked by `src/middleware.ts`. |
| `src/lib/admin.ts` | `DESIGNATED_ADMIN_EMAILS` & `isAuthorizedAdminEmail` (checks hardcoded list + `process.env.ADMIN_EMAILS`). |
| `src/lib/geo.ts` | UK postcode validation/formatting & 3-tier `api.postcodes.io` geocoder. |
| `src/lib/imageCompression.ts` | Client-side image resizing/compression before upload. |
| `src/lib/icons.tsx` | Category icon mapping for master products. |
| `src/context/CartContext.tsx` | Multi-store shopping basket state and totals. |
| `src/context/LocationContext.tsx` | Active GPS/postcode location & search radius (`localStorage`-persisted). |
| `src/types/database.types.ts` | Generated TypeScript schema for Supabase tables & functions. |

---

## 3. Server Actions

| File | Key Actions |
|---|---|
| `src/app/checkout/actions.ts` | `placeMultiStoreOrder`, `getMarketplaceSettings` |
| `src/app/store/actions.ts` | `registerStoreOwner`, `loginStoreOwner`, `logoutStoreOwner`, `getCurrentStore`, inventory/order/profile mutations |
| `src/app/admin/actions.ts` | `loginAdmin`, `logoutAdmin`, `getAdminJitSummary`, store approval, master catalog CRUD, delivery settings |

---

## 4. Database Schema & RPCs (`supabase/migrations/`)

### Core Tables
- `profiles` — User roles (`customer`, `store_owner`, `admin`), full name, phone.
- `stores` — Merchant details, UK postcode, `lat`/`lng`, `logo_url`, `status` (`pending` / `approved` / `suspended`), `owner_id`.
- `master_products` — Canonical SKU catalog (name, brand, category, pack size, image URL).
- `store_inventory` — Per-store SKU price & `is_available` toggle.
- `checkouts` — Parent customer order (`pickup_code`, `order_type`, delivery fields, `delivery_fee`, `grand_total`).
- `store_orders` — Per-store split order (`status`: `pending` → `accepted` → `ready` → `out_for_delivery` → `completed` / `rejected` / `cancelled`).
- `order_items` — Line items per `store_order`.
- `marketplace_settings` — Global `id = 'global'` row controlling `delivery_enabled`, `delivery_fee`, `free_delivery_threshold`, and `max_delivery_radius_miles`.

### Key PostgreSQL RPCs & Helpers
- `get_nearby_stores` / `search_nearby_products_v2` — Spatial store & product search within radius.
- `place_multistore_checkout` — Atomic ACID multi-store checkout creation (supports guest & authenticated users).
- `get_customer_checkout_pass` / `search_customer_orders` / `cancel_customer_checkout` — Customer order lookup, tracking, and cancellation.
- `register_store_owner_account` / `provision_admin_account` — Store onboarding and admin account provisioning.
- `is_admin`, `is_store_owner_for_store`, `is_store_owner_for_checkout`, `is_customer_for_checkout` — Non-recursive RLS helper functions.
