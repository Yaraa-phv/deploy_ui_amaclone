# AmaClone UI

Next.js 13 frontend for the AmaClone project, fully integrated with the AmaClone Spring Boot API.

---

## Tech Stack

- **Next.js 13** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** components
- **Zustand** (auth, cart, wishlist state)
- **Sonner** (toast notifications)

---

## Quick Start

### 1 — Make sure the API is running

The backend must be running at `http://localhost:8081` before starting the UI.
See the AmaClone-API README for setup instructions.

### 2 — Install dependencies

```bash
npm install
```

### 3 — Configure environment

Create `.env.local` in the project root (already included):

```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api
```

Change this URL when deploying to production.

### 4 — Run the dev server

```bash
npm run dev
```

Open `http://localhost:3000`

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home — categories + featured products from API |
| `/products` | All products with search, filter, sort |
| `/products/[id]` | Product detail + reviews + add to cart/wishlist |
| `/login` | Sign in with email + password |
| `/register` | Create account — choose Customer or Seller role |
| `/cart` | Shopping cart (requires login) |
| `/wishlist` | Saved items (requires login) |
| `/checkout` | Place order (requires login) |
| `/dashboard` | Customer account — orders, profile, addresses |
| `/seller/dashboard` | Seller hub — list/manage products, manage all orders |

---

## Authentication

After login/register the JWT token is stored in `localStorage` and `auth-store` (Zustand persist).
All API calls automatically include `Authorization: Bearer <token>` via `lib/api.ts`.

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | john.doe@example.com | password123 |
| Seller | jane.smith@example.com | password123 |

Quick-fill buttons are available on the login page.

---

## Role-Based UI

**Customer** sees:
- Cart, wishlist, checkout, order history, profile

**Seller** sees everything above PLUS:
- **Seller Hub** button in the navbar
- `/seller/dashboard` — list new products, edit/delete own listings, view and update status of all orders

---

## State Management

| Store | File | What it manages |
|-------|------|-----------------|
| `useAuthStore` | `lib/store/auth-store.ts` | JWT token, user object, role flags |
| `useCartStore` | `lib/store/cart-store.ts` | Cart items — synced to API when logged in |
| `useWishlistStore` | `lib/store/wishlist-store.ts` | Wishlist items — synced to API when logged in |

Cart and wishlist operations automatically call the API when a user is logged in.

---

## API Client

All API calls go through `lib/api.ts`. To change the backend URL, update `.env.local`:

```env
# Local development
NEXT_PUBLIC_API_URL=http://localhost:8081/api

# Production (Railway)
NEXT_PUBLIC_API_URL=https://your-service.railway.app/api
```

---

## Deploying to Vercel

1. Push this project to a GitHub repo
2. Import on `vercel.com`
3. Add environment variable: `NEXT_PUBLIC_API_URL=https://your-railway-api.railway.app/api`
4. Deploy
