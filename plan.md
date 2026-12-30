# LuxeLane — Week 2 Project Plan

**Track:** Flow 1 — E-commerce Website (`LuxeLane`)  
**Stack:** React (Vite) + Tailwind CSS + shadcn/ui | Express + Zod + Prisma (SQLite) | bcrypt + JWT (`httpOnly` cookies) | Vitest + Supertest  
**Timeline:** 15 weeks (3 hours/week)

---

## 1. Pages & UI Types

| Page | Route | UI Type | Auth Required | Scope |
| :--- | :--- | :--- | :--- | :--- |
| Home | `/` | Landing | Public | MVP |
| Product List | `/products` | Listing | Public | MVP |
| Product Detail | `/products/:id` | Detail | Public | MVP |
| Cart | `/cart` | Listing / Summary | Logged-in (`USER`) | MVP |
| Checkout (3-step) | `/checkout` | Form (multi-step) | Logged-in (`USER`) | MVP |
| Order Confirmation | `/orders/:id` | Detail | Logged-in (`USER`) | MVP |
| Order History | `/orders` | Listing | Logged-in (`USER`) | MVP |
| Login / Register | `/login` | Form | Public | MVP |
| Manage Products | `/admin/products` | Dashboard / Form | `ADMIN` only | MVP (Wk 8–10) |
| Not Found | `*` | Error / Fallback | Public | MVP |

---

## 2. Wireframes (Low-Fidelity)

### Product List (`/products`)
```text
+------------------------------------------------------------------+
| LuxeLane   [Home] [Products] [Orders]       [Cart (2)] [Login]   |
+------------------------------------------------------------------+
| [ Search products...       ]  [Category v]  [Sort v]             |
+------------------------------------------------------------------+
| +-------------+  +-------------+  +-------------+  +-----------+ |
| |   [Image]   |  |   [Image]   |  |   [Image]   |  |  [Image]  | |
| | Name        |  | Name        |  | Name        |  | Name      | |
| | [Category]  |  | [Category]  |  | [Category]  |  | [Category]| |
| | $Price      |  | $Price      |  | $Price      |  | $Price    | |
| | [Quick View]|  | [Quick View]|  | [Quick View]|  | [Quick...]| |
| | [Add Cart]  |  | [Add Cart]  |  | [Add Cart]  |  | [Add Cart]| |
| +-------------+  +-------------+  +-------------+  +-----------+ |
|                     [ < Prev ]  Page 1 of 3  [ Next > ]          |
+------------------------------------------------------------------+
```

### Product Detail (`/products/:id`)
```text
+------------------------------------------------------------------+
| Navbar                                                           |
+------------------------------------------------------------------+
| <- Back to Products                                              |
| +---------------------------+  +-------------------------------+ |
| |                           |  | [Category Badge]              | |
| |      Product Image        |  | Product Name                  | |
| |                           |  | $Price          In stock: 12  | |
| |                           |  | Full product description...   | |
| |                           |  | Qty: [ - ] 1 [ + ]            | |
| |                           |  | [     Add to Cart      ]      | |
| +---------------------------+  +-------------------------------+ |
+------------------------------------------------------------------+
```

### 3-Step Checkout (`/checkout`)
```text
+------------------------------------------------------------------+
|  (1) Address  --->  (2) Payment (mock)  --->  (3) Review         |
+------------------------------------------------------------------+
| Left: Active Step Form           | Right: Order Summary Card     |
| - Step 1: Name, Street, City,    | - Item x Qty       $XX.XX     |
|           Zip, Phone             | - Subtotal         $XX.XX     |
| - Step 2: Mock card inputs       | - Tax (5%)         $X.XX      |
|           (never real card data) | ----------------------------- |
| - Step 3: Read-only recap +      | - Total            $XX.XX     |
|           [ Place Order ]        |                               |
+----------------------------------+-------------------------------+
```

---

## 3. Database Schema — Mermaid ERD (5 MVP Tables)

`Wishlist` and `Review` are intentionally excluded from the MVP schema and kept as **Stretch** features.

```mermaid
erDiagram
    User ||--o{ CartItem : "has"
    Product ||--o{ CartItem : "in"
    User ||--o{ Order : "places"
    Order ||--|{ OrderItem : "contains"
    Product ||--o{ OrderItem : "referenced by"

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        string role "USER | ADMIN (default USER)"
        datetime createdAt
    }

    Product {
        int id PK
        string name
        string slug UK
        string description
        float price
        int stock
        string category
        string imageUrl
        datetime createdAt
    }

    CartItem {
        int id PK
        int userId FK "unique with productId"
        int productId FK "unique with userId"
        int quantity
    }

    Order {
        int id PK
        int userId FK
        float total
        string status "PLACED | SHIPPED | CANCELLED"
        string address
        datetime createdAt
    }

    OrderItem {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        float priceAtPurchase
    }
```

---

## 4. API Endpoint Table

All request bodies and query parameters are validated on the server with **Zod** (returning `400` with field errors on validation failure).

### Health
| Method | Path | Auth | Body / Query | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | — | `200` `{ ok: true, db: "connected" }` (from Wk 6) |

### Auth
| Method | Path | Auth | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201` `{ user }` (no `passwordHash`) / `400` / `409` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` `{ user }` + sets `httpOnly` JWT cookie / `401` |
| `POST` | `/api/auth/logout` | Public | — | `200` clears JWT cookie |
| `GET` | `/api/auth/me` | Required | — | `200` `{ user }` / `401` |

### Products
| Method | Path | Auth | Body / Query | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | `?q=&category=&sort=&page=&limit=` (`sort`: `price_asc`, `price_desc`, `newest`) | `200` `{ items, total, page, pages }` |
| `GET` | `/api/products/:id` | Public | — | `200` product / `404` |
| `POST` | `/api/products` | `ADMIN` | `{ name, slug, description, price, stock, category, imageUrl }` | `201` created product / `400` / `401` / `403` |
| `PATCH` | `/api/products/:id` | `ADMIN` | Partial product fields | `200` updated product / `400` / `401` / `403` / `404` |
| `DELETE` | `/api/products/:id` | `ADMIN` | — | `204` No Content / `401` / `403` / `404` |

### Cart (`requireAuth`)
| Method | Path | Auth | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | User | — | `200` user's cart items including `product` |
| `POST` | `/api/cart` | User | `{ productId, quantity }` (capped at available stock) | `201`/`200` cart item / `400` / `409` |
| `PATCH` | `/api/cart/:productId` | User | `{ quantity }` (`>= 1`, `<= stock`) | `200` updated item / `400` / `404` / `409` |
| `DELETE` | `/api/cart/:productId` | User | — | `204` No Content / `404` |

### Orders (`requireAuth`)
| Method | Path | Auth | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | User | `{ address }` (reads user's DB cart inside `prisma.$transaction`, checks stock, snapshots `priceAtPurchase`, decrements stock, empties cart) | `201` created order / `400` empty cart / `409` insufficient stock |
| `GET` | `/api/orders` | User | — | `200` logged-in user's orders with `items` & `product` |

---

## 5. Design & Security Decisions

1. **Price changes after ordering:** Store `OrderItem.priceAtPurchase` and compute/store `Order.total` (subtotal + 5% tax) on the server during checkout so past receipts never change when an admin edits `Product.price`. Never trust prices or totals sent from the client.
2. **Preventing negative stock (race conditions):** Wrap checkout in `prisma.$transaction` using conditional stock decrement (`stock >= requestedQty`) — if any item lacks sufficient stock, roll back the entire transaction and return HTTP `409`.
3. **Cart model (MVP):** Logged-in database cart (`CartItem` with unique `[userId, productId]`). Unauthenticated users attempting to add to cart or visit `/cart` are redirected to `/login`. Guest `localStorage` cart merging is out of scope for MVP.
4. **Authentication & authorization:** Hash passwords with `bcrypt`/`bcryptjs`; never return `passwordHash` in any response. Store JWTs in `httpOnly` cookies (`SameSite=Lax`, `credentials: 'include'` on client fetches, strict CORS origin from `.env`). Protect admin product writes with `requireAuth` + `requireAdmin` (`401` if unauthenticated, `403` if not `ADMIN`).
5. **Input validation & hardening:** Validate all bodies and query parameters with Zod. Keep `.env` and `*.db` out of Git, maintain `.env.example`, add `helmet()`, rate limiting on `/api/auth/*`, and global error handling that never leaks stack traces.
6. **Product deletion & order history:** When implementing `DELETE /api/products/:id`, avoid silently cascading deletes into `OrderItem` so historical order records remain intact (return `409` if referenced by past orders, or handle safely via foreign-key constraint).
7. **Mock payment only:** Checkout Step 2 uses a mock card form — never collect, store, or log real payment card data.

---

## 6. MVP vs. Stretch Scope

### MVP (Required for full marks)
- Product list with server-side search, category filter, sort, and pagination
- Product detail page
- Register, login, logout with `bcrypt` and `httpOnly` JWT cookie + `AuthContext`
- Admin-only product management (create, edit, delete with Zod validation & confirmation dialog)
- Database-backed shopping cart (per user) with live totals (subtotal, 5% tax, total)
- 3-step checkout (Address, mock Payment, Review) inside `prisma.$transaction` with atomic stock decrement
- Order confirmation & order history
- Hardening (error handler, `helmet`, strict CORS, rate limiting, dark mode, accessibility, skeletons, toasts)
- Automated tests (Vitest + Supertest with separate `.env.test` DB) and `README.md`

### Stretch (Optional — only after Weeks 1–12 are Completed)
- Wishlist
- Product reviews & ratings
- Multer product image upload
- 3D product viewer
- `/api/stats` admin analytics endpoint
- Free cloud deployment (Vercel + Render + Neon/Supabase Postgres)

---

## 7. Week-by-Week Build Order (LuxeLane)

| Weeks | Focus | Deliverable / Gate |
| :--- | :--- | :--- |
| 1 | Setup, monorepo (`client/` + `server/`), `/api/health`, `project-brief.md` | Both servers run; green API badge |
| 2 | Planning: pages, wireframes, Mermaid ERD, API table, MVP vs Stretch (`plan.md`) | `plan.md` pushed to GitHub |
| 3 | React components (`Navbar`, `Footer`, `Layout`, `ProductCard`), Tailwind, `GET /api/products` (static) | Responsive 6-card grid from Express |
| 4 | shadcn/ui, MCP, `useEffect` fetch with loading/error, client filter, Quick View dialog | Interactive product list |
| 5 | React Router (`/`, `/products`, `/products/:id`, `/cart`, `/login`, `*`), `GET /api/products/:id`, form validation | **Gate 1: FE-Lite Freeze** (`v1-frontend`) |
| 6 | Prisma + SQLite setup, `Product` model, `seed.js` (12+ items), live DB routes & health check | Live DB data in Prisma Studio & UI |
| 7 | Server-side search (`?q=`), filter (`category`), sort, pagination + debounced client UI | Network requests driven by DB queries |
| 8 | Zod validation, `POST`/`PATCH`/`DELETE /api/products`, `/admin/products` UI, `feedback.md` | **Gate 2: Mid-Term** |
| 9 | `User` model, `bcrypt`, `httpOnly` JWT cookie auth routes, `AuthContext`, `ProtectedRoute` | Login survives page refresh |
| 10 | `requireAuth`, `requireAdmin`, protect product writes, add `CartItem`, `Order`, `OrderItem` models | `401`/`403` enforced; relations migrated |
| 11 | **Core Feature I:** Database cart (`GET`/`POST`/`PATCH`/`DELETE /api/cart`), Navbar badge, toasts, Cart UI | Per-user cart persists across reloads |
| 12 | **Core Feature II:** 3-step checkout, `POST /api/orders` (`$transaction`, `409` on low stock), Order History | **Gate 3: MVP Feature Freeze** (`v2-mvp`) |
| 13 | Hardening (`helmet`, rate limit, error handler, 404 JSON), ErrorBoundary, Skeletons, dark mode, Lighthouse, DB indexes | Zero console errors; score noted |
| 14 | Vitest + Supertest integration tests (8+ auth/CRUD/checkout tests), audit, `checklist.md`, `README.md` | **Gate 4: Release Candidate** |
| 15 | Fresh-clone test, 3-minute demo video, 5 slides, live demo & viva prep | Final showcase complete |
