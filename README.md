# AmerBazar (আমার বাজার) — Frontend

Independent Next.js App Router frontend for **AmerBazar**, a community buy-and-sell marketplace for pre-owned goods, connected to the independent **`amerbazar-server`** REST API.

> **Not a monorepo.** `amerbazar` (frontend) and `amerbazar-server` (backend) maintain completely separate Git histories, `package.json` manifests, environment configurations, and deployments.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4 (brand palette: Primary `#065F46`, Secondary `#D1FAE5`, Accent `#D97706`, Background `#F9FAFB`, Surface `#FFFFFF`, Heading `#111827`, Body `#4B5563`)
- **UI Primitives:** shadcn/ui (`@base-ui/react`), Lucide icons, Sonner toasts
- **Auth Client:** Better Auth client + SSR cookie forwarding (`getServerSession`, `requireUser`, `requireRole`, `requireApprovedSeller`)
- **Payments:** Stripe Hosted Checkout redirect + server-side session verification + PDF receipt download
- **AI Assistant:** Floating Gemini chat widget routed strictly through `amerbazar-server` (`POST /api/assistant/chat`)

## Implemented Features & Routes (42 App Router routes)

- **Public pages:** `/`, `/listings`, `/listings/[slug]`, `/categories`, `/about`, `/contact`, `/privacy`, `/terms`, `/design-system`, `/unauthorized`, custom 404
- **Auth pages:** `/sign-in`, `/sign-up`, `/become-a-seller`, `/profile`, `/account`
- **Checkout & Stripe:** `/checkout`, `/checkout/success` (verifies session server-side + PDF receipt download), `/checkout/fail`, `/checkout/cancel`
- **Buyer Dashboard:** `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/orders/[id]`, `/dashboard/user/payments` (with PDF receipts), `/dashboard/user/reviews`, `/dashboard/user/wishlist`
- **Seller Dashboard:** `/dashboard/seller`, `/dashboard/seller/listings`, `/dashboard/seller/sales`, `/dashboard/seller/purchases`
- **Admin Dashboard:** `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/sellers`, `/dashboard/admin/listings` (moderation & featured toggle), `/dashboard/admin/categories`, `/dashboard/admin/orders`, `/dashboard/admin/transactions` (refund workflow & PDF receipts), `/dashboard/admin/reviews`
- **Shared Dashboards:** `/dashboard/messages` (buyer–seller inbox), `/dashboard/notifications` (inbox + navbar bell with unread badge)
- **Global AI Widget:** Bottom-right Gemini Shopping Assistant with budget/location/condition search, FAQs, and clickable approved listing cards

## Local Setup

```bash
npm install
cp .env.example .env.local
# Adjust NEXT_PUBLIC_API_URL / NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with `amerbazar-server` running on [http://localhost:8000](http://localhost:8000).

## Environment Variables

Copy `.env.example` to `.env.local` (both `.env` and `.env.local` are git-ignored). **Never place secret keys (`STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `MONGODB_URI`, `RESEND_API_KEY`) in this repository.**

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | Browser-facing API origin. In production with Vercel proxy rewrites, set to the frontend origin (e.g. `https://your-frontend.vercel.app`) so session cookies stay first-party. |
| `API_PROXY_TARGET` | Production proxy | *(empty locally)* | Server-side rewrite destination in `next.config.ts` (`/api/:path*` → backend URL). Also used directly by SSR Server Components (`SERVER_API_URL`). |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | — | Stripe publishable key (`pk_test_...` / `pk_live_...`). Checkout uses server-created hosted sessions. |

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server on port `3000` |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Run compiled production server |
| `npm run lint` | Run ESLint (Next.js + React Compiler rules) |
| `npm run typecheck` | Run `tsc --noEmit` |

## Deployment Instructions (Vercel)

1. Push the **`amerbazar`** repository independently to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Next.js`, `Root Directory: ./`).
3. Configure Environment Variables in **Vercel → Settings → Environment Variables**:
   - `NEXT_PUBLIC_API_URL` = `https://<your-frontend-domain>.vercel.app`
   - `API_PROXY_TARGET` = `https://<your-backend-domain>` (e.g., Render URL `https://amerbazar-server.onrender.com`)
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = `pk_live_...` (or `pk_test_...` for staging)
4. Deploy and ensure the backend's `CLIENT_ORIGINS`, `CLIENT_URL`, and `BETTER_AUTH_URL` match your deployed frontend origin (see `amerbazar-server/README.md`).
5. Smoke-test `/`, `/listings`, `/sign-in` (verify session persists across refresh), `/checkout`, and the AI assistant widget against the live backend.

## Test Credentials (Placeholders — Configure Before Grading/Demo)

Create these accounts in your MongoDB database (no hardcoded passwords are stored in the repository):

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Admin | `admin@example.com` *(placeholder)* | `<set-secure-password>` | Register normally, then promote `role: "admin"` directly in MongoDB `users` collection. |
| Approved Seller | `seller@example.com` *(placeholder)* | `<set-secure-password>` | Register with Seller option or submit `/become-a-seller`, then approve as Admin. |
| Buyer | `buyer@example.com` *(placeholder)* | `<set-secure-password>` | Standard `/sign-up` account (`role: "user"`). |

## Known Limitations / Pending Work

- Image upload UI currently accepts verified `https://` image URLs; a server-side ImgBB upload proxy endpoint is not yet implemented.
- Buyer Reviews (`/dashboard/user/reviews`) and Admin Reviews (`/dashboard/admin/reviews`) await dedicated `GET /api/reviews/me` and `GET /api/reviews` backend endpoints; submitting reviews from delivered orders works end-to-end.
- Messaging and notification bells use visibility-aware REST polling (10s / 60s) rather than WebSockets.
- Live deployed URLs (`amerbazar.vercel.app`) returned `404` during the latest audit — production frontend↔backend communication must be re-verified after deployment.

## Git Commit Summary (Major Milestones)

- `a8b2744` — Initial Next.js frontend repository
- `49f0c3c` — AmerBazar emerald & amber brand palette
- `6fdd859` — Design system & showcase page
- `f7090de` — Responsive navbar and footer
- `c237ccf` — Public marketplace pages, auth previews, and status pages
- `301250e` — Live Better Auth integration, persistent sessions, RBAC guards
- `4005471` — Live marketplace, seller listings, admin moderation, and wishlist APIs
- `0ebd823` — Buyer, Seller, and Admin dashboards with live APIs
- `c757698` — Stripe Hosted Checkout, session verification, payment history, and admin refunds
- `c749a5d` — Floating Gemini AI shopping assistant widget
- `0bd7d7b` — Notifications bell/inbox, PDF receipt downloads, featured filter, and buyer–seller messaging
