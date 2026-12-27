# CloudCart Backend API

Production-minded REST API backend for **CloudCart**, built with Node.js (ES Modules), Express.js, PostgreSQL (`pg`), JWT authentication, Zod validation, and Vitest + Supertest.

## Setup Instructions

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL` and `JWT_SECRET` in `.env`.

3. **Run database migrations & seed data**:
   ```bash
   npm run migrate
   npm run seed
   ```

4. **Start the server**:
   ```bash
   npm run dev   # development with nodemon
   npm start     # production
   ```

5. **Run automated tests**:
   ```bash
   npm test
   ```

## Completed Features

- **Layered Architecture**: `routes` → `controllers` → `services` → `repositories` → `PostgreSQL`
- **Database Schema**: Normalized 8-table PostgreSQL schema (`users`, `categories`, `products`, `carts`, `cart_items`, `orders`, `order_items`, `payments`) with constraints, indexes, and versioned SQL migrations.
- **Authentication & RBAC**: Registration, login, `bcryptjs` password hashing, JWT access tokens, `/me` profile get/update, logout token revocation, and `customer`/`admin` role authorization.
- **Categories & Products**: Pagination, search, category/price/stock filtering, sorting, and admin-only CRUD.
- **Cart**: Per-customer cart, stock/availability checks, and server-side total calculation.
- **Orders & Simulated Payments**: Transactional order creation with `FOR UPDATE` row locking, atomic stock deduction, cart clearing, order cancellation with stock restoration, and simulated payment records (`SIM-...`).
- **Admin APIs**: Dashboard metrics (revenue, orders, customers, active products, recent orders, top-selling products), user list, product list, and order status management.
- **Security & Reliability**: Helmet, CORS, auth rate limiting, Zod validation, centralized error handling, parameterized SQL, `/health` check, and graceful shutdown.

## Known Limitations

- **Token Revocation**: Uses an in-memory `Set` per instance; multi-instance deployments should back this with Redis.
- **Simulated Payments**: Payments are simulated (`simulated_card`, `simulated_upi`, `simulated_cod`) and do not integrate with a live payment gateway.
- **Local PostgreSQL**: Automated tests mock the `pg` pool so they run without a local PostgreSQL instance; integration tests against a live PostgreSQL container should be run in CI/CD.
