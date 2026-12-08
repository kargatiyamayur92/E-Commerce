# AuraGlass Commerce — Liquid Glass E-Commerce UI

A responsive **React + Vite + TypeScript + Tailwind CSS** Liquid Glass e-commerce frontend wired directly to your Express + Prisma backend (`app.ts`, `routes/`, `controllers/`, `middleware/`).

## Quick Start

```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and connects to `VITE_API_BASE_URL` (default `http://localhost:3000`).

## Environment Variables (`.env`)

- `VITE_API_BASE_URL=http://localhost:3000` — Base URL used by `src/api/axiosInstance.ts`.
- `VITE_ADMIN_ENCRYPTION_KEY=...` — Secret key used by `src/utils/adminPath.ts` (HMAC-SHA256 via `crypto-js`) to generate the encrypted Admin Panel URL path (`/portal-<encryptedHash>`). Rotating this key rotates the admin route automatically.
- `VITE_ADMIN_PATH_SEED=admin-control-panel` — Seed combined with the key.

## Backend Local Development Tip

Because your backend authenticates via the `ACCESS_TOKEN` httpOnly cookie (`withCredentials: true` in Axios), make sure `cors` is enabled in your Express `app.ts`:

```ts
import cors from 'cors';
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
```

*(For local HTTP `localhost`, you may also want `secure: process.env.NODE_ENV === 'production'` in `cookie_option` inside `auth.controller.ts` so browsers store the cookie on `http://localhost`.)*

## Included Highlights

- **Liquid Glass UI & Three.js**: Subtle floating glass-orb Three.js canvas (`src/components/three/LiquidGlassCanvas.tsx`) with clean, distraction-free HomePage layout and Google Fonts (`Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono`).
- **Attractive Sidebar Forms**: Slide-over Liquid Glass sidebar drawer (`src/components/common/SidebarFormDrawer.tsx`) for product filters, quick address creation, and concierge support, plus persistent desktop catalog filter sidebar.
- **Redux Toolkit**: Slices for `auth`, `products`, `cart`, `wishlist`, `orders`, and `ui`.
- **Separate Axios API Layer**: Modular `src/api/*.api.ts` files matching every route & payload field in your backend.
- **User Section**: Home, Shop, Product Details + Reviews, Cart, Checkout, Fake Payment Modal (UPI/Card/Net Banking/COD), Wishlist, My Orders + **Order PDF File Section** (`jsPDF` invoice download & inline preview), and Profile with **User Image Section** (`src/components/user/UserImageSection.tsx`).
- **Encrypted Admin Section**: Dashboard, Products (`multipart/form-data` with `productimage`), Categories, Orders, Coupons (`DD-MM-YYYY`), Users, and Inventory.
- **404 Page & React Hot Toast**: Dedicated `NotFoundPage` and styled `<Toaster />` notifications.

---
Developed by Mayur Karagatiya
