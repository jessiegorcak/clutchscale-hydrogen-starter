# ClutchScale — Shopify Hydrogen Storefront Starter (Oxygen)

Production headless commerce starter built on **Shopify Hydrogen** (React Router, Storefront API, cart, search, customer accounts, sitemaps) deployed to **Shopify Oxygen**, with a **mock.shop demo store** so it runs with zero credentials — pre-wired for **Master Brain V2** Client Builds health checks and Medic monitoring.

## What's Included
- **Hydrogen 2026.10 storefront**: home, collections, product pages, predictive search, cart drawer, customer accounts, SEO sitemaps & robots
- **Demo store config**: with no Storefront token (or `MOCK_SHOP=1`) the storefront renders Shopify's tokenless **mock.shop** catalog, so previews and CI always work
- **Leads / Contact Form** (`/contact`) for order support, wholesale/B2B and collaboration inquiries, with validation and a spam honeypot
- **Leads API**: `POST /api/leads` (public capture) and `GET /api/leads` (admin only)
- **Optional lead forwarding**: set `LEADS_WEBHOOK_URL` to deliver every lead to Master Brain, HighLevel or Zapier (Oxygen workers are stateless)
- **Admin Dashboard** (`/admin`) with KPI cards, status filters, pipeline status updates and delete; protected by `ADMIN_PASSWORD` (locked in production until set)
- **Master Brain Ops Endpoints**: `GET /api/health` (reports mock vs live storefront) and `GET /api/stats`
- **ClutchScale branding**: announcement bar CTA, footer credit and ClutchScale favicon/mark
- **GitHub Actions CI** (`.github/workflows/ci.yml`) running `lint`, `typecheck` (incl. Storefront GraphQL validation), `build` and a smoke test

## Quick Start
```bash
npm install
cp .env.example .env     # defaults to the mock.shop demo store
npm run dev
```
Open the dev URL, browse the demo catalog, submit `/contact`, then review leads at `/admin`.

## Connecting a real Shopify store
1. Create a Hydrogen sales channel / storefront in Shopify admin.
2. `npm run link` then `npm run env:pull` to fetch `PUBLIC_STORE_DOMAIN`, `PRIVATE_STOREFRONT_API_TOKEN` and customer-account variables.
3. Remove `MOCK_SHOP=1` from `.env`.

## Deploying to Oxygen
```bash
npm run link
npm run deploy
```
Or connect the GitHub repository to the Hydrogen sales channel for automatic deploys on push. Add `ADMIN_PASSWORD`, `LEADS_WEBHOOK_URL` and `MASTER_BRAIN_STATS_TOKEN` as Oxygen environment variables.

## Routes
| Route | Description |
| --- | --- |
| `/`, `/collections`, `/products/:handle`, `/search`, `/cart` | Storefront |
| `/contact` | Leads / wholesale inquiry form |
| `/admin`, `/admin/login` | Leads pipeline (admin) |
| `/api/health` | Health check (`storefront: mock \| ready \| error`) |
| `/api/stats` | Lead telemetry for Master Brain |
| `/api/leads` | `POST` capture, `GET` list (admin) |
