# Bazta

Monorepo for the Bazta storefront: a Next.js storefront and a NestJS + Prisma + Postgres API.

```
apps/
  web/              Next.js 16 (App Router) + Tailwind 4 storefront
  api/              NestJS 12 + Prisma 7 + Postgres: products, categories, orders, Stripe
packages/
  types/            @bazta/types   - shared domain types (Product, Cart, ...)
```

Tooling: pnpm workspaces + Turborepo.

## Getting started

```bash
pnpm install
cp apps/api/.env.example apps/api/.env          # set DATABASE_URL and your Stripe test key
cp apps/web/.env.example apps/web/.env.local
pnpm db:migrate                                 # create the database and run migrations
pnpm dev                                        # web on :3000, API on :4000
```

`DATABASE_URL` points at your local Postgres (default `postgres:postgres@localhost:5432/bazta`).
`STRIPE_SECRET_KEY` lives in `apps/api/.env` now and must be a **test-mode** key (`sk_test_...` or `rk_test_...`), from https://dashboard.stripe.com/test/apikeys. Live keys are rejected.
To pay, use card `4242 4242 4242 4242` with any future expiry date and any CVC.

| Command          | What it does                                      |
| ---------------- | ------------------------------------------------- |
| `pnpm dev`       | Run every app in dev mode                         |
| `pnpm build`     | Production build (cached by Turborepo)            |
| `pnpm typecheck` | Type-check every package                          |
| `pnpm db:migrate`| Create the DB and apply migrations                |
| `pnpm --filter @bazta/api db:studio` | Browse the database (orders, products) in Prisma Studio |

## UI stack

UI is built from npm packages, not hand-rolled widgets:

| Concern              | Package                                                    |
| -------------------- | ---------------------------------------------------------- |
| Components           | [shadcn/ui](https://ui.shadcn.com) on Radix (`components/ui`, add more with `npx shadcn add`) |
| Icons                | lucide-react                                               |
| Toasts               | sonner (added to cart, removed + undo, membership, errors) |
| Search dialog        | cmdk (shadcn Command) + fuse.js fuzzy search               |
| Keyboard shortcuts   | react-hotkeys-hook (`/` and `Ctrl/⌘ K` open search)        |
| Carousels            | embla-carousel (+ autoplay) via shadcn Carousel            |
| Animated totals      | @number-flow/react                                         |
| UI state             | zustand (cart sheet / search open)                         |
| Recent searches      | usehooks-ts `useLocalStorage`                              |
| Dark mode            | next-themes                                                |

Theme tokens live in `apps/web/app/globals.css`. Besides the shadcn tokens there are
`member` / `member-soft` (member prices and savings) and `photo` (the light tile behind product photos).

## How the storefront works

- **Products**: products and categories live in Postgres; the storefront reads them through the API. Prices are stored as final AED amounts.
- **Prices**: every product has a `regularPrice` and a members-only `memberPrice`, both stored in the database. Every product card and product page shows both.
- **Membership**: there is a toggle in the cart (drawer and `/cart` page). Turning it on reprices the whole cart at member prices and shows the savings.
- **Stock**: a product with `stock: 0` shows "Sold out" and cannot be added to the cart. The quantity can't go above the stock either. The server checks this again on every cart change, and the API checks once more when the order is placed, so the UI isn't the only guard.
- **Cart**: stored server-side in an httpOnly cookie as `[{ sku, quantity }]` and repriced from the catalog on every request, so the browser never decides a price.
- **Checkout**: `/checkout` asks for name, phone, address, city and optional delivery notes (no account). Submitting calls `POST /orders` on the API, which reprices the cart from Postgres, checks stock, saves the order as `PENDING_PAYMENT` with the customer details, and opens a Stripe Checkout session. After payment Stripe returns to `/checkout/complete`, the API confirms the session is paid, marks the order `PAID` and takes the items out of stock, and the storefront clears the cart and shows `/checkout/success`.

### API (`apps/api`, port 4000)

| Endpoint                          | Does                                                          |
| --------------------------------- | ------------------------------------------------------------- |
| `GET /products`                   | `Product[]`; filters: `q`, `category`, `sort` (`PRICE`, `CREATED_AT`, `NAME`), `reverse=true` |
| `GET /products/:handle`           | `Product`, or 404                                             |
| `GET /categories`                 | `Category[]`                                                  |
| `POST /orders`                    | `{ customer, items: [{ sku, quantity }], isMember, returnUrl }` → `{ order, checkoutUrl }` |
| `GET /orders/:id`                 | `Order`, or 404                                               |
| `POST /orders/:id/confirm-payment`| Checks Stripe; marks the order `PAID` and updates stock (idempotent) |

Tables: `Category`, `Product`, `Order` (customer details live on the order) and `OrderItem` (a price/title snapshot per line). See `apps/api/prisma/schema.prisma`.
Request and response types are shared through `@bazta/types`.

All storefront data access goes through `apps/web/lib/bazta`, which calls the API at `BAZTA_API_URL`.
