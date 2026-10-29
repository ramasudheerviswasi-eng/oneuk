# OneUK — Data Collection Specification

Comprehensive inventory of all data collected across Customer, Store, and Admin personas, detailing screen input sources, persistence targets, and downstream usage.

---

## 1. Customer (Shopper)

Customers utilize a guest-friendly model with zero mandatory account sign-ups. Information is collected across location discovery, local profile caching, and final checkout.

| Persona Stage | Data Field | Input Source | Persistence Target | Purpose & Downstream Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Discovery** | Device GPS (`lat`, `lng`) | Browser Geolocation API | Browser `localStorage` (`oneuk_user_location`) | Computes real-time Haversine distance to nearby stores and filters catalog. |
| **Discovery** | UK Postcode | Postcode Search Input | Browser `localStorage` (`oneuk_user_location`) | Manual fallback if GPS is denied; geocoded via `postcodes.io`. |
| **Discovery** | Search Radius | Radius slider / selector | Browser `localStorage` (`oneuk_radius`) | Filters product and store queries (default: 3 miles). |
| **Profile** | Full Name | Customer Profile Modal | Browser `localStorage` (`oneuk_customer_profile`) | Pre-fills checkout form to eliminate typing on return visits. |
| **Profile** | Mobile Number | Customer Profile Modal | Browser `localStorage` (`oneuk_customer_profile`) | Pre-fills contact phone at checkout. |
| **Profile** | Street Address | Customer Profile Modal | Browser `localStorage` (`oneuk_customer_profile`) | Pre-fills delivery address at checkout. |
| **Profile** | UK Postcode | Customer Profile Modal | Browser `localStorage` (`oneuk_customer_profile`) | Pre-fills delivery postcode at checkout. |
| **Checkout** | `customer_name` | Checkout form input | Database `checkouts.customer_name` | Displayed on Store Merchant Orders pipeline and order receipt. |
| **Checkout** | `customer_phone` | Checkout form input | Database `checkouts.customer_phone` | Order lookup, customer verification at store till, and delivery contact. |
| **Checkout** | `pickup_time` | Dropdown selector | Database `checkouts.pickup_time` | Informs store staff when order will be collected or delivered. |
| **Checkout** | `order_type` | Delivery / Pickup toggle | Database `checkouts.order_type` | Routes order as either in-store collection (`pickup`) or doorstep delivery (`delivery`). |
| **Checkout** | `delivery_address` | Address input / textarea | Database `checkouts.delivery_address` | Destination street address for driver dispatch (required if delivery). |
| **Checkout** | `delivery_postcode`| Postcode input | Database `checkouts.delivery_postcode` | Destination UK postcode validated for delivery radius enforcement. |
| **Checkout** | `pickup_code` | Auto-generated (4 digits) | Database `checkouts.pickup_code` | 4-digit security code quoted at store till or scanned via QR code. |
| **Checkout** | `grand_total` | Basket calculator | Database `checkouts.grand_total` | Total amount payable (items subtotal + delivery fee). |
| **Checkout** | `delivery_fee` | Dynamic calculator | Database `checkouts.delivery_fee` | Charged fee (waived if order meets free delivery threshold). |
| **Checkout** | `user_id` | Supabase Auth session | Database `checkouts.user_id` | Optional reference to `auth.users` (remains `NULL` for guest checkout). |

---

## 2. Store Owner / Merchant

Collected during merchant partner onboarding and ongoing catalog/order management.

| Stage | Data Field | Input Source | Persistence Target | Purpose & Downstream Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Registration** | Store / Shop Name | Registration form | Database `stores.name` | Public marketplace trading name displayed to customers. |
| **Registration** | Owner / Manager Name | Registration form | Database `profiles.full_name` | Internal partner name associated with merchant profile. |
| **Registration** | Business Email | Registration form | Supabase `auth.users.email` | Merchant authentication identity and login credentials. |
| **Registration** | Contact Phone | Registration form | Database `stores.phone` | Store contact telephone displayed to shoppers and support. |
| **Registration** | Account Password | Registration form | Supabase `auth.users.encrypted_password` | Bcrypt-hashed password for merchant portal access. |
| **Registration** | Street Address | Registration form | Database `stores.address_line1` | Physical shop address for customer navigation and pickup routing. |
| **Registration** | UK Postcode | Registration form | Database `stores.postcode` | Used to calculate GPS coordinates and delivery service circles. |
| **System-Derived**| `lat`, `lng` | Geocoding service | Database `stores.lat`, `stores.lng` | Exact coordinates derived via `postcodes.io` for spatial SQL math. |
| **System-Derived**| City | Geocoding service | Database `stores.city` | Administrative region / town name. |
| **System-Derived**| `owner_id` | Account creation | Database `stores.owner_id` | Foreign key linking store branch to authenticated `auth.users.id`. |
| **Store Profile** | Logo URL | Image upload / URL | Database `stores.logo_url` | Visual merchant badge displayed on product cards and cart. |
| **Store Profile** | Store Status | Platform admin / default | Database `stores.status` | State flag: `'approved'`, `'pending'`, or `'suspended'`. |
| **Inventory** | Item Price | Store inventory manager | Database `store_inventory.price` | Store-specific price for a Master Product SKU. |
| **Inventory** | Availability Flag | In-stock toggle switch | Database `store_inventory.is_available` | Real-time toggle controlling product visibility in local search. |
| **Fulfillment** | Order Status | Orders pipeline screen | Database `store_orders.status` | Workflow stages: `pending` → `accepted` → `ready` → `out_for_delivery` → `completed`. |
| **Fulfillment** | Rejection Reason | Decline modal | Database `store_orders.rejection_reason` | Explanatory note displayed to customer if store rejects an item. |

---

## 3. Administrator (Marketplace Operator)

Restricted operator access requiring identity whitelist authorization.

| Operational Domain | Data Field | Input Source | Persistence Target | Purpose & Downstream Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication** | Admin Email | Admin login form | Checked against whitelist & `auth.users.email` | Enforces whitelist validation (`DESIGNATED_ADMIN_EMAILS` / `ADMIN_EMAILS`). |
| **Authentication** | Admin Password | Admin login form | Supabase `auth.users.encrypted_password` | Verifies administrative credentials. |
| **Role Guard** | Profile Role | Auto-provisioning RPC | Database `profiles.role = 'admin'` | Grants access to administrative server actions and RLS policies. |
| **Delivery Rules** | Doorstep Delivery Toggle | Settings tab form | Database `marketplace_settings.delivery_enabled` | Global kill-switch enabling or disabling home delivery platform-wide. |
| **Delivery Rules** | Standard Delivery Fee | Settings tab form | Database `marketplace_settings.delivery_fee` | Default delivery charge (£) applied to customer checkouts. |
| **Delivery Rules** | Free Delivery Threshold | Settings tab form | Database `marketplace_settings.free_delivery_threshold` | Minimum basket total (£) required to waive delivery fee. |
| **Delivery Rules** | Max Service Radius | Settings tab form | Database `marketplace_settings.max_delivery_radius_miles` | Distance cutoff (miles) beyond which home delivery is blocked. |
| **Master Catalog** | Product SKU Details | Add Product form | Database `master_products` | Canonical SKU name, brand, category, pack size, and category icon. |
| **Master Catalog** | Product Image URL | Image upload / CDN | Database `master_products.image_url` | Standardized product image displayed across all merchant listings. |
| **Store Management**| Approval State | Stores table action | Database `stores.status` | Approves new store registrations or suspends delinquent partners. |

---

## 4. Storage Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                       BROWSER STORAGE                       │
│  • oneuk_user_location   : GPS coords / Manual Postcode     │
│  • oneuk_radius          : Search radius in miles           │
│  • oneuk_customer_profile: Name, Phone, Address, Postcode   │
│  • oneuk_recent_orders   : Recent pickup codes & order IDs  │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE DATABASE                      │
│                                                             │
│  auth.users:                                                │
│  ├── Store owners & Admins (Email, Encrypted Password)      │
│                                                             │
│  public.profiles:                                           │
│  ├── id, full_name, phone, role ('customer'|'store_owner'|  │
│  │   'admin')                                               │
│                                                             │
│  public.stores:                                             │
│  ├── name, address_line1, city, postcode, lat, lng, phone,  │
│  │   status, logo_url, owner_id                             │
│                                                             │
│  public.checkouts:                                          │
│  ├── pickup_code, customer_name, customer_phone,            │
│  │   pickup_time, order_type, delivery_address,             │
│  │   delivery_postcode, delivery_fee, grand_total, user_id  │
│                                                             │
│  public.store_orders & order_items:                         │
│  ├── checkout_id, store_id, status, subtotal,               │
│  │   rejection_reason, items breakdown                      │
│                                                             │
│  public.marketplace_settings:                               │
│  └── delivery_enabled, delivery_fee,                         │
│      free_delivery_threshold, max_delivery_radius_miles     │
└─────────────────────────────────────────────────────────────┘
```
