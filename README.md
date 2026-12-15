# Exclusive - E-Commerce Store

A fullstack e-commerce app built with Next.js 15. Features real authentication, a PostgreSQL database, and working Stripe payments.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe)

## Features

### Frontend
- Home page with hero, flash sales, categories, best sellers, and new arrivals
- Product catalog with image-based category filter, sort, and search
- Product detail pages with customer reviews and related items
- Shopping cart and wishlist
- My Orders page with order history
- Fully responsive (mobile, tablet, desktop)

### Backend
- Products served from a PostgreSQL database (Neon)
- Authentication via Clerk (email + Google OAuth, email verification, password reset)
- Protected routes: `/cart`, `/checkout`, `/orders`, `/wishlist`
- Stripe Checkout for real card payments
- Orders move from PENDING → PAID when the customer returns from Stripe, with the Stripe webhook as a backup
- Delivery address and phone number collected at checkout and saved with the order
- Star ratings and reviews from verified buyers only (one per product, editable)
- User records auto-sync to the database on sign-in

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | [Neon](https://neon.tech/) (PostgreSQL) |
| ORM | [Prisma 7](https://www.prisma.io/) |
| Auth | [Clerk](https://clerk.com/) |
| Payments | [Stripe Checkout](https://stripe.com/) |
| Hosting | [Vercel](https://vercel.com/) |

## Try the Payment Flow

The app runs in Stripe **test mode** — use this card at checkout:

```
Card:    4242 4242 4242 4242
Expiry:  any future date (e.g. 12/28)
CVC:     any 3 digits
ZIP:     any
```

After payment, your order appears on the **My Orders** page and is marked **PAID** via webhook.

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm
- Accounts: [Neon](https://neon.tech), [Clerk](https://clerk.com), [Stripe](https://stripe.com)

### Setup

```bash
git clone <repository-url>
cd online-store
pnpm install
```

Create a `.env` file:

```env
DATABASE_URL="your-neon-connection-string"

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/signup
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: an active Stripe promotion code given to newsletter sign-ups
SIGNUP_PROMO_CODE=WELCOME10

# Comma-separated emails allowed into /admin (must be verified in Clerk)
ADMIN_EMAILS=you@example.com
```

Run migrations and seed the database:

```bash
npx prisma migrate dev
npx tsx prisma/seed.ts
```

Start the dev server:

```bash
pnpm dev
```

For Stripe webhooks locally, run in a separate terminal:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── checkout/route.ts          # Create Stripe session
│   │   ├── products/route.ts          # GET all products
│   │   ├── user/sync/route.ts         # Sync Clerk user to DB
│   │   └── webhooks/stripe/route.ts   # Handle Stripe events
│   ├── cart/, checkout/, orders/, wishlist/  # Pages
│   ├── login/[[...rest]]/, signup/[[...rest]]/  # Clerk auth pages
│   ├── products/, products/[id]/      # Catalog
│   ├── layout.tsx                     # Root layout with ClerkProvider
│   └── middleware.ts                  # Route protection
├── components/                        # Navbar, Footer, ProductCard, etc.
├── context/CartContext.tsx            # Cart + wishlist state
├── lib/
│   ├── prisma.ts                      # Prisma client
│   ├── products.ts                    # Product DB queries
│   ├── stripe.ts                      # Stripe client
│   └── user.ts                        # User sync helpers
prisma/
├── schema.prisma                      # User, Product, Review, Order, OrderItem
└── seed.ts                            # Adds missing products (safe to re-run)
```

## Database Schema

```
User        → clerkId, email, name, orders[]
Product     → name, price, image, category, rating, etc.
Order       → userId, total, delivery address, status (PENDING | PAID | SHIPPED | DELIVERED | CANCELLED)
OrderItem   → orderId, productId, quantity, price
Review      → productId, userId, rating (1-5), comment
```

## Newsletter and Welcome Code

The home page and footer have an email sign-up. Emails are saved in the `Subscriber` table.
If `SIGNUP_PROMO_CODE` names an active Stripe promotion code, the forms promise that discount
(the wording is read from Stripe, so it always matches) and show the code after sign-up.
Customers enter it on the Stripe checkout page. Without it, the forms make no discount promise.

## Admin

Sign in with an email listed in `ADMIN_EMAILS` and open `/admin` to:
- add and edit products, mark them out of stock, or archive them (archived products are hidden but kept for past orders)
- see every order with its delivery address, and update its status (e.g. SHIPPED)
- delete abusive reviews (the product's rating updates automatically)

Anyone else gets a "not found" page.

## Products and Categories

- Category order and artwork live in `src/data/categories.ts`. Categories with no products are hidden automatically.
- To add a product, put its image in `public/images/products/`, add an entry to `prisma/seed.ts`, then run `npx tsx prisma/seed.ts`. Existing products are left untouched.
- Images in `public/images/products/` are demo images from [DummyJSON](https://dummyjson.com). Replace them with your own product photos before selling for real.

## Deployment

Deployed on Vercel. Make sure to:
1. Add all `.env` variables in Vercel Project Settings, and run `npx prisma migrate deploy` against the production database
2. Create a production Stripe webhook endpoint pointing to `https://<your-app>.vercel.app/api/webhooks/stripe`
3. Set the resulting `STRIPE_WEBHOOK_SECRET` on Vercel

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build (runs `prisma generate`) |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `npx prisma studio` | Open database GUI |
| `npx prisma migrate dev` | Apply schema changes |

## Author

**Chiamaka Prosper Nkwazema**
