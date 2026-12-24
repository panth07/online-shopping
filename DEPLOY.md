# KADENCE — Domain, Hosting & Production Deployment Guide

KADENCE runs as a unified Node.js service (`server/index.mjs`) that serves the built Vite SPA (`dist/`), REST API (`/api/*`), uploaded product images (`/uploads/*`), and SQLite database (`node:sqlite`).

> **Important:** Because the backend persists SQLite (`kadence.db`) and uploaded product images on disk, deploy to a **Node.js host with persistent storage** (Render, Railway, Fly.io, or Docker/VPS) rather than static-only hosting.

## 1. Required Production Environment Variables

| Variable | Example Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables `0.0.0.0` host binding and static `dist/` serving |
| `SERVE_DIST` | `true` | Serves built frontend from Express |
| `PORT` | `4000` | Automatically provided by Render / Railway / Fly |
| `SITE_URL` | `https://kadencegear.com` | Sets canonical domain in `robots.txt` & `sitemap.xml` |
| `KADENCE_DATA_DIR` | `/data/db` | Persistent mount directory for `kadence.db` |
| `KADENCE_UPLOADS_DIR` | `/data/uploads` | Persistent mount directory for uploaded images |
| `ADMIN_AUTH_SECRET` | *(32+ random chars)* | HMAC signing secret for Admin Console tokens |
| `ADMIN_EMAIL` | `admin@kadencegear.com` | Server-side Admin Console sign-in email |
| `ADMIN_PASSWORD` | *(strong password)* | Server-side Admin Console sign-in password |
| `VITE_WHATSAPP_NUMBER` | `+91 9974057958` | Default business WhatsApp number |
| `VITE_WHATSAPP_BUSINESS_NAME` | `KADENCE Studio` | Default WhatsApp business display name |

## 2. Option A — Deploy on Render (Blueprint Included)

1. Push the repository to GitHub/GitLab.
2. In Render Dashboard, choose **New + -> Blueprint** and select this repository (`render.yaml` is pre-configured).
3. Set `VITE_ADMIN_PASSWORD` when prompted (and `SITE_URL` to your domain).
4. Attach your custom domain under **Settings -> Custom Domains**.

## 3. Option B — Deploy on Railway (Recommended)

1. Connect the GitHub repository to a new Railway service ([railway.json](railway.json) builds via [Dockerfile](Dockerfile) on Node 24 LTS).
2. Add a persistent **Volume** mounted at `/data` (the backend auto-detects `RAILWAY_VOLUME_MOUNT_PATH` and stores SQLite at `/data/db/kadence.db` and uploaded images at `/data/uploads`).
3. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_AUTH_SECRET`, and `SITE_URL` in Railway Variables and generate a public domain under **Settings -> Networking**.

## 4. Option C — Deploy via Docker / VPS

```bash
docker build -t kadence-storefront .
docker run -d \
  -p 4000:4000 \
  -v kadence_data:/data \
  -e KADENCE_DATA_DIR="/data/db" \
  -e KADENCE_UPLOADS_DIR="/data/uploads" \
  -e ADMIN_AUTH_SECRET="replace-with-strong-secret" \
  -e ADMIN_EMAIL="admin@kadencegear.com" \
  -e ADMIN_PASSWORD="replace-with-strong-password" \
  -e SITE_URL="https://kadencegear.com" \
  --name kadence kadence-storefront
```

## 5. Domain DNS & HTTPS Setup

1. In your DNS registrar (Cloudflare, Namecheap, Route 53, GoDaddy):
   - Add a `CNAME` record for `www` pointing to your host's target hostname (e.g. `kadence-storefront.onrender.com`).
   - Add an `ALIAS`/`ANAME` or `A` record for the apex domain (`@` / `kadencegear.com`) as provided by your hosting dashboard.
2. Enable automatic TLS/SSL certificates in your host dashboard (HTTPS is required for `og:url` and clipboard/image workflows).
3. Verify live health & SEO endpoints after propagation:
   - `GET https://<your-domain>/api/health`
   - `GET https://<your-domain>/robots.txt`
   - `GET https://<your-domain>/sitemap.xml`
