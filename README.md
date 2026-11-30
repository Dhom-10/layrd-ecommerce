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
| `/login`, `/signup`, `/account` | Customer accounts, order history, change password |
| `/forgot-password`, `/reset-password` | Password reset by e-mail |
| `/track` | Live order / delivery tracking |
| `/about`, `/event-ordering`, `/privacy`, `/contact` | Info pages |

### Admin (`/admin`)
Staff and wholesale partners both log in at `/wholesale/login`: admins go to the dashboard, partners to the portal.
The customer login (`/login`) always leads back to the shop.

Dashboard, Products (+ full **Edit Product** page with photo upload, per-size prices, allergens, visibility),
Bundles, **Upcoming Releases** (`/admin/releases`, drop calendar), Orders, Customers, Promotions (coupons + events),
Analytics, Settings (tax rate, delivery fee and free-delivery threshold used by checkout).
Everything is saved in Supabase.

### Wholesale (`/wholesale`)
Partner login, dashboard (tier pricing, bulk quotes, recurring order), catalog, order history, account settings
(business profile, notifications, delivery addresses + schedule, payment preference, password).

## Backend: Supabase + Stripe

- **Database & login:** Supabase project `layrd-ecommerce` (tables: `products`, `profiles`, `orders`, `order_items`, `coupons`).
  Row Level Security protects everything: visitors only see active products, customers only see their own orders,
  admins see everything. Prices, stock and promo codes are checked inside the database (`place_order`), so they can't be faked from the browser.
- **Roles:** set in `profiles.role` (`customer`, `wholesale`, `admin`). To make someone an admin, change their role in
  Supabase → Table Editor → profiles.
- **Payments:** Stripe Checkout in **test mode** (card, Apple Pay and Google Pay — turn the wallets on in Stripe → Settings → Payment methods).
  Signed-in customers can save their card for next time. The Stripe webhook confirms orders even if the customer closes the tab.
  Without a Stripe key the site records a "test payment" so the demo still works.
- **Stock:** placing an order holds the stock for 40 minutes. Unpaid orders then expire and the stock and promo code use go back.
  Cancelling an order in the admin also puts the stock back.
- **Expenses:** Admin → Analytics → "Add an Expense". The monthly table shows revenue, expenses and margin.
- **Database changes** are kept in `supabase/migrations/`.

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it | Secret? |
| --- | --- | --- |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key | **Yes** |
| `STRIPE_SECRET_KEY` | Stripe (Test mode) → Developers → API keys → `sk_test_...` | **Yes** |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Developers → Webhooks → endpoint `https://<your-site>/api/stripe/webhook` (events `checkout.session.completed`, `checkout.session.async_payment_succeeded`) → Signing secret `whsec_...` | **Yes** |
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://layrd.vercel.app` (links in e-mails sent by the webhook) | No |
| `DOORDASH_DEVELOPER_ID`, `DOORDASH_KEY_ID`, `DOORDASH_SIGNING_SECRET` | DoorDash Developer Portal → Credentials (Sandbox) | **Yes** (signing secret) |
| `RESEND_API_KEY` (+ optional `EMAIL_FROM`) | resend.com → API Keys — order confirmation e-mails | **Yes** |

The Supabase URL and publishable key are public and already built in. Add the same variables in Vercel → Settings → Environment Variables when you deploy.

**Password reset e-mails** come from Supabase Auth. In Supabase → Authentication → URL Configuration, set the Site URL to
your live site and add `http://localhost:3000/reset-password` and `https://<your-site>/reset-password` to Redirect URLs.

**Delivery (DoorDash Drive):** after a delivery order is paid, the server books a Dasher (`lib/doordash.ts`) and customers
follow it on `/track`. Without DoorDash keys a built-in simulation walks through the same statuses, so the demo always works.
Use the DoorDash Delivery Simulator to move sandbox deliveries along. Note: DoorDash sandbox needs Canada enabled by their support
to accept Canadian addresses.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

Promo codes: `LAYRD10`, `WELCOME` (manage them in `/admin/promotions`).
