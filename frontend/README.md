# CloudCart Frontend

Modern, responsive React.js + Vite + Tailwind CSS e-commerce frontend for **CloudCart**, integrated with the CloudCart Node.js / Express / PostgreSQL backend.

## Setup Instructions

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Ensure `VITE_API_BASE_URL=http://localhost:9000/api` matches your running backend.

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## Completed Features

- **Customer Storefront**: Homepage, product listing with search/category/price/stock/sort/pagination, product details, wishlist, shopping cart with server-verified totals, and checkout with simulated payment methods.
- **Authentication & Profile**: JWT login, registration, logout, profile view/update, and automatic 401 token-expiration handling.
- **Order Tracking**: Order history, order details with 5-step tracking stepper, and order cancellation.
- **Admin Dashboard**: Separate admin layout with KPI overview, Recharts revenue chart, product CRUD, order status management, and customer list.

## Known Limitations

- **Wishlist Persistence**: The backend does not expose a wishlist API, so wishlist items are persisted in `localStorage`.
- **Live End-to-End Verification**: Tested against the backend API contract; live browser E2E testing requires a running PostgreSQL instance and backend server.
