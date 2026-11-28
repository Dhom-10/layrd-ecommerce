# LÄYRD

E-commerce storefront for LÄYRD — espresso shots & cake-in-a-can. Built with Next.js, React and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Pages

### Store
| Route | Page |
| --- | --- |
| `/home` | Main page |
| `/products` | Catalog with filters, sorting and search (`?q=`) |
| `/products/[id]` | Product details |
| `/cart` | Shopping cart (empty state included) |
| `/checkout` | Checkout (delivery or pickup) |
| `/order-confirmation` | Receipt |
| `/login`, `/signup`, `/account` | Customer accounts + order history |
| `/about`, `/event-ordering`, `/privacy`, `/contact` | Info pages |

### Admin (`/admin`)
Dashboard, Products, Bundles, Orders, Customers, Promotions (coupons + events), Analytics, Settings.
Hiding a product or changing stock updates the store; coupons created here work at checkout.

### Wholesale (`/wholesale`)
Partner login, dashboard (tier pricing, bulk quotes, recurring order), catalog, order history, settings.

## Backend: Supabase + Stripe

- **Database & login:** Supabase project `layrd-ecommerce` (tables: `products`, `profiles`, `orders`, `order_items`, `coupons`).
  Row Level Security protects everything: visitors only see active products, customers only see their own orders,
  admins see everything. Prices, stock and promo codes are checked inside the database (`place_order`), so they can't be faked from the browser.
- **Roles:** set in `profiles.role` (`customer`, `wholesale`, `admin`). To make someone an admin, change their role in
  Supabase → Table Editor → profiles.
- **Payments:** Stripe Checkout in **test mode**. Without a Stripe key the site records a "test payment" so the demo still works.

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it | Secret? |
| --- | --- | --- |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key | **Yes** |
| `STRIPE_SECRET_KEY` | Stripe (Test mode) → Developers → API keys → `sk_test_...` | **Yes** |

The Supabase URL and publishable key are public and already built in. Add the same variables in Vercel → Settings → Environment Variables when you deploy.

| `DOORDASH_DEVELOPER_ID`, `DOORDASH_KEY_ID`, `DOORDASH_SIGNING_SECRET` | DoorDash Developer Portal → Credentials (Sandbox) | **Yes** (signing secret) |

**Delivery (DoorDash Drive):** after a delivery order is paid, the server books a Dasher (`lib/doordash.ts`) and customers
follow it on `/track`. Without DoorDash keys a built-in simulation walks through the same statuses, so the demo always works.
Use the DoorDash Delivery Simulator to move sandbox deliveries along. Note: DoorDash sandbox needs Canada enabled by their support
to accept Canadian addresses.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

Promo codes: `LAYRD10`, `WELCOME` (manage them in `/admin/promotions`).
