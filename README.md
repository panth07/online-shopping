# KADENCE — Full-Stack Storefront, WhatsApp Ordering, Admin Console & SQLite DB

Complete 5-phase e-commerce application combining a Warm Editorial Light React + TypeScript storefront, WhatsApp order inquiry workflow, Admin Console, and persistent relational SQLite database (`node:sqlite` + Express).

## Architecture

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 (`src/`)
- **Backend & Database:** Express 5 + Node built-in `node:sqlite` (`server/index.mjs`, `server/db.mjs`, stored in `server/data/kadence.db`)
- **Uploaded Product Images:** Stored as real image files on disk in `server/uploads/` (served at `/uploads/...`) and indexed in the `product_images` SQLite table.
- **Database Tables:** `categories`, `products`, `product_images`, `store_settings`, `customer_inquiries`, `order_inquiry_items`

## Admin Console (`/admin` or `#/admin`)

- **Email:** `admin@kadencegear.com` (`VITE_ADMIN_EMAIL`)
- **Password:** `kadence2026` (`VITE_ADMIN_PASSWORD`)

## Scripts

```bash
npm install
npm run dev      # Launches Express SQLite API (:4000) + Vite client (:5173)
npm run server   # Runs SQLite Express API standalone (:4000)
npm run typecheck
npm run build
```
