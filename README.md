# Walton E-Commerce

A responsive, single-vendor Walton storefront and administration app built to the requirements in [`docs/WALTON_ECOMMERCE_SRS_ERD.docx`](docs/WALTON_ECOMMERCE_SRS_ERD.docx). The store has one catalogue and one super admin team; there are no seller accounts, vendor dashboards, commissions, or multi-vendor flows.

## Technology

- **Frontend:** React 19, Vite 8, React Router, Tailwind CSS 4, Axios
- **Backend:** Node.js 20+, Express 5, REST API, Zod validation, JWT access/refresh tokens in HttpOnly cookies
- **Database:** MongoDB with Mongoose
- **Security:** bcrypt password hashing, role-protected admin endpoints, API rate limits, Helmet, CORS, request validation
- **Commerce:** BDT, Bangladesh addresses, server-calculated checkout totals, stock reservation, COD, order status history

## Run locally on Windows

Install Node.js 20 or newer and MongoDB Community Server, then start the MongoDB Windows service. MongoDB Atlas also works; use its connection URI instead of the local URI below.

### 1. Configure and start the API

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `backend/.env`: set `MONGODB_URI` to a reachable local MongoDB or your real MongoDB Atlas connection URI. For local MongoDB, the example URI is ready to use once the MongoDB service is installed and running. If `backend/.env` already exists, add or update the documented values rather than overwriting it. Set unique random `JWT_SECRET` and `JWT_REFRESH_SECRET` values. To create the first super admin, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters).

```powershell
npm install
npm run seed:demo
npm run dev
```

The seed command adds five Walton product categories, clearly marked sample catalogue items, and the super admin if credentials are configured. It is safe to rerun for these sample records. It does not delete existing products or customer data. The API listens at `http://localhost:5000`; MongoDB must be reachable or the API exits with a connection error. Check `http://localhost:5000/api/v1/health` for API/database status. `npm start` runs the API without the development watcher.

### 2. Start the storefront

Open a second terminal:

```powershell
cd frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`. The repository includes a VS Code workspace setting that opens new Windows terminals as Command Prompt so `npm run dev` does not hit PowerShell's `npm.ps1` execution-policy error. If a PowerShell terminal is already open, open a new terminal or reload the VS Code window.

## Accounts and pages

- Storefront: `/`
- Catalogue: `/products`
- Customer sign-in / registration: `/login` and `/register`
- Admin sign-in: `/admin/login` (uses the configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`)
- Customer account, saved addresses and profile: `/profile`
- Order history and tracking: `/orders`
- Super admin dashboard: `/admin`

New registrations are customers. Admin accounts are never created by public registration; set the admin credentials in `backend/.env` and run `npm run seed:demo`. Admin routes also verify the role in the API. The `/admin/login` page sends authorized admin users to the dashboard.

Customer pages render inside the same storefront shell, so the Walton header and footer remain in place while the customer page body changes. Admin login and the super-admin dashboard use a separate management panel with sidebar navigation and no storefront header or footer.

Authenticated carts are saved in MongoDB. Prices and stock are checked again when an order is placed. Product variants can be maintained in the admin product form as a JSON array containing option SKU, stock, price, and attributes.

## Implemented commerce behavior

- Walton-branded public catalogue for televisions, refrigerators, mobile phones, air conditioners, and home appliances.
- Search, category filters, product details, cart, wishlist, registration/login, profile, and customer order history.
- Admin-protected product/category/order/customer/review/coupon endpoints and dashboard summary.
- Checkout validates products, variants and quantities on the API, uses database prices, checks and reserves stock atomically per product option, applies valid coupons, snapshots purchased product/address details, and records order status history.
- Customer/admin order status transitions are checked by the backend. Eligible cancellations restore stock. Stock movements and important admin actions are recorded for audit.
- Cash on Delivery is enabled. Online payment options remain disabled until a provider, credentials, and verified webhook flow are selected and implemented.
- Banner/store settings screens, password reset and email verification, email/SMS notifications, courier APIs, and a payment gateway remain extension work or configurable integrations.

## Catalogue and brand content

The seeded prices, model labels, descriptions, and images are demonstration data, not confirmed Walton product listings. Replace them with authorized product information and brand assets before publishing. No official logo asset is bundled. Use only brand materials you are authorized to use. Product image URLs can be managed through the admin product endpoint; Cloudinary settings are optional.

## Environment files

Keep `.env` files private; they are git-ignored. `backend/.env.example` documents MongoDB, JWT, super admin, optional image storage, and email settings. `frontend/.env.example` sets the API base URL. Never commit real database credentials, passwords, JWT secrets, or payment credentials.

## API

Versioned routes use `/api/v1`. Main groups include `/auth`, `/products`, `/categories`, `/orders`, `/wishlist`, `/profile`, and protected `/admin` endpoints. API responses use `{ success, message?, data }`; health status is available at `/api/v1/health`.

## Development commands

Run these from the relevant folder:

| Folder | Command | Purpose |
| --- | --- | --- |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Create the production build |
| `backend` | `npm run dev` | Start the API with nodemon |
| `backend` | `npm start` | Start the API directly |
| `backend` | `npm run seed:demo` | Seed demo categories/products and configured super admin |

The project specification is the SRS/ERD document under `docs/`.
