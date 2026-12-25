# Verdant Roots — Full-Stack MERN Nursery Shop E-Commerce

A production-ready, responsive online nursery store built with **MongoDB, Express.js, React (Vite), Tailwind CSS, and Node.js**.

Customers can browse, search, filter, review, wishlist, and purchase indoor plants, outdoor shrubs, flowering plants, fruit trees, vegetable saplings, seeds, pots, gardening tools, fertilizers, and plant accessories. Admins manage catalog, categories, orders, customers, coupons, reviews, and live revenue analytics.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM v6, Tailwind CSS, Axios, Context API, Lucide React, React Hot Toast
- **Backend:** Node.js (ESM), Express.js, MongoDB, Mongoose, JWT (HTTP-only cookie + Bearer), bcrypt.js, Multer, Cloudinary, Razorpay, express-validator, Helmet, CORS, Rate Limiting
- **Theme:** Forest Green (`#245C3A`), Light Sage Green (`#A8C686`), Cream (`#FAF9F2`), Earth Brown (`#8B6848`)

---

## Project Structure

```text
nursery-shop/
├── backend/
│   ├── config/          # MongoDB, Cloudinary, Razorpay setup
│   ├── controllers/     # Auth, Products, Categories, Cart, Orders, Payments, Admin, etc.
│   ├── middleware/      # Auth/RBAC, Error handler, Multer upload, Validation
│   ├── models/          # 10 Mongoose schemas (User, Product, Category, Cart, Order, Review, Wishlist, Coupon, Address, Newsletter)
│   ├── routes/          # REST API routes
│   ├── uploads/         # Local fallback upload folder when Cloudinary is unset
│   ├── utils/           # Pricing, JWT cookies, Email, ApiError, Database seeder
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # Navbar, Footer, ProductCard, QuickView, OrderStatusStepper, etc.
│   │   ├── context/     # AuthContext, CartContext (guest + DB sync), WishlistContext
│   │   ├── layouts/     # MainLayout, AdminLayout
│   │   ├── pages/       # Home, Shop, ProductDetails, Cart, Checkout, Account, Wishlist, Auth, Admin/*
│   │   ├── services/    # Axios instance + image URL resolver
│   │   ├── utils/       # INR formatting, Razorpay loader, constants
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## 1. Prerequisites

- **Node.js** `>= 18`
- **MongoDB** (local MongoDB Community Server OR MongoDB Atlas free cluster)
- Optional: **Cloudinary** account for cloud image hosting (local `/uploads` fallback works out of the box in development)
- Optional: **Razorpay** account (Test Mode keys work immediately; Cash on Delivery works without keys)

---

## 2. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/verdant-roots-nursery
JWT_SECRET=replace_with_a_strong_random_64_char_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@verdantroots.in

FREE_SHIPPING_THRESHOLD=999
STANDARD_SHIPPING_CHARGE=79
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

> **Never commit `.env` files with real secrets.**

---

## 3. Installation & Running Locally

### Step 1: Install & start backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run seed          # Seeds 10 categories, 56 products, 3 coupons, reviews & dev accounts
npm run dev           # Starts API at http://localhost:5000
```

### Step 2: Install & start frontend (in a new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev           # Starts Vite app at http://localhost:5173
```

---

## 4. Seeded Development Accounts & Coupons

The seeder (`npm run seed`) creates 56 realistic nursery products across 10 categories:
- 10 Indoor Plants
- 10 Outdoor Plants
- 10 Flowering Plants
- 5 Fruit Plants
- 5 Vegetable Plants
- 5 Gardening Tools
- 5 Pots & Planters
- Plus Seeds, Fertilizers & Plant Accessories

**Development-only login credentials** (change or remove before production; override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` env vars):
- **Admin:** `admin@verdantroots.in` / `Admin@1234`
- **Customer:** `customer@verdantroots.in` / `Customer@1234`

**Active Sample Coupons:**
- `GREEN15` — 15% off on orders above ₹999 (max ₹300 off)
- `FIRST100` — Flat ₹100 off on orders above ₹499
- `BLOOM20` — 20% off on orders above ₹1,499 (max ₹500 off)

---

## 5. Razorpay Payment Configuration

1. Log in to the [Razorpay Dashboard](https://dashboard.razorpay.com/) and switch to **Test Mode**.
2. Go to **Account & Settings → API Keys → Generate Key**.
3. Copy **Key ID** and **Key Secret** into `backend/.env` (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) and Key ID into `frontend/.env` (`VITE_RAZORPAY_KEY_ID`).
4. All order totals are calculated strictly on the backend from MongoDB product prices and validated coupons before creating a Razorpay order, and signatures are verified via HMAC-SHA256 before confirming orders and deducting stock.

---

## 6. Key REST API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`
- **Products:** `GET /api/products`, `GET /api/products/suggestions`, `GET /api/products/:id`, `POST /api/products` (admin), `PUT /api/products/:id` (admin), `DELETE /api/products/:id` (admin)
- **Categories:** `GET /api/categories`, `POST /api/categories` (admin), `PUT /api/categories/:id` (admin), `DELETE /api/categories/:id` (admin)
- **Cart:** `GET /api/cart`, `POST /api/cart`, `POST /api/cart/sync`, `PUT /api/cart/:productId`, `DELETE /api/cart/:productId`
- **Wishlist:** `GET /api/wishlist`, `POST /api/wishlist/:productId`
- **Orders:** `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `GET /api/orders` (admin), `PUT /api/orders/:id/status` (admin)
- **Payments:** `POST /api/payments/razorpay/create-order`, `POST /api/payments/razorpay/verify`, `POST /api/payments/razorpay/failed`
- **Users & Addresses:** `GET /api/users/profile`, `PUT /api/users/profile`, `GET /api/users` (admin), `PUT /api/users/:id/status` (admin), `GET/POST/PUT/DELETE /api/addresses`
- **Reviews:** `POST /api/reviews`, `GET /api/reviews/:productId`, `GET /api/reviews/admin/all` (admin), `PUT /api/reviews/:id/toggle-approval` (admin), `DELETE /api/reviews/:id`
- **Coupons:** `POST /api/coupons/validate`, `GET/POST /api/coupons` (admin), `PUT /api/coupons/:id/toggle` (admin), `DELETE /api/coupons/:id` (admin)
- **Newsletter:** `POST /api/newsletter`
- **Admin Analytics:** `GET /api/admin/stats`

---

## 7. Production Deployment

- **Database:** Create a MongoDB Atlas cluster, whitelist your backend host IPs, and set `MONGODB_URI`.
- **Backend (Render / Railway / VPS):** Set root directory to `backend`, build command `npm install`, start command `npm start`. Set `NODE_ENV=production`, strong `JWT_SECRET`, `CLIENT_URL` to your deployed frontend URL, plus Cloudinary and Razorpay live keys.
- **Frontend (Vercel / Netlify):** Set root directory to `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL=https://your-backend-domain/api` and `VITE_RAZORPAY_KEY_ID`. Configure SPA fallback rewrite to `/index.html`.
