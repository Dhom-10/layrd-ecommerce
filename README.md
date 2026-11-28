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

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `jordan@example.com` | `password123` |
| Admin | `admin@layrd.ca` | `admin123` |
| Wholesale | `cafe.aroma@coffee.com` | `wholesale123` |

Promo codes: `LAYRD10`, `WELCOME`.

## Important: no backend yet

Accounts, carts, orders and admin changes are saved in the browser (`localStorage`) so the whole
site can be demoed. Before going live, connect a real backend/database, real authentication
(passwords are stored in plain text in the demo) and a payment provider (checkout is a mock).
