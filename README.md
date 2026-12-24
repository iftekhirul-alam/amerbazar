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
# NEXT_PUBLIC_API_URL=http://localhost:8000 and API_PROXY_TARGET= are ready for local use
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with `amerbazar-server` running on [http://localhost:8000](http://localhost:8000).

## Environment Variables

Copy `.env.example` to `.env.local` (both `.env` and `.env.local` are git-ignored). **Never place secret keys (`STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `MONGODB_URI`, `RESEND_API_KEY`) in this repository.**

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | Browser-facing API origin. Locally `http://localhost:8000`; on Vercel set it to the frontend origin (`https://<your-frontend>.vercel.app`) so `/api/*` goes through the same-origin rewrite and session cookies stay first-party. Inlined at build time. |
| `API_PROXY_TARGET` | Production | *(empty locally)* | Backend URL for the `next.config.ts` `/api/:path*` rewrite and for SSR Server Components (`SERVER_API_URL`). On Vercel set it to `https://<your-backend>.vercel.app`. Read at build time, so redeploy after changing it. |

Stripe Checkout is hosted by Stripe and created by `amerbazar-server`, so the frontend does not need a Stripe publishable key or Stripe.js.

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
2. Deploy **`amerbazar-server`** first (see its README — it includes a Vercel Function entrypoint at `src/index.ts`). Note its deployed URL (`https://<your-backend>.vercel.app`).
3. In **Vercel**, choose **Add New → Project**, import the `amerbazar` repository as its own project (`Framework Preset: Next.js`, `Root Directory: ./`, Node.js `24.x` via `engines`).
4. Add Environment Variables in **Project → Settings → Environment Variables** (Production; repeat for Preview if needed) from `.env.vercel.example`:
   - `NEXT_PUBLIC_API_URL` = `https://<your-frontend>.vercel.app`
   - `API_PROXY_TARGET` = `https://<your-backend>.vercel.app`
   Both values are read at build time. Redeploy after changing them.
5. In the backend's Vercel project, make sure `BETTER_AUTH_URL`, `CLIENT_ORIGINS`, and `CLIENT_URL` equal `https://<your-frontend>.vercel.app`, and that `NEXT_PUBLIC_API_URL` matches the frontend origin you actually open in the browser.
6. Deploy the frontend. Because the browser uses `/api/*` on the frontend origin and Next.js rewrites to `API_PROXY_TARGET`, Better Auth cookies stay first-party on `*.vercel.app`; direct cross-origin browser calls to the backend domain are intentionally avoided.
7. Smoke-test on the deployed domain: `/`, `/listings`, `/listings/<slug>`, `/sign-up`, `/sign-in` (session persists after refresh), a buyer–seller message, `/checkout` → Stripe hosted page → `/checkout/success`, and the AI assistant widget.

### Deploy checklist notes

- **MongoDB Atlas:** allow Vercel egress (`0.0.0.0/0` unless using Static IPs).
- **Stripe webhook:** endpoint is on the backend domain (`https://<your-backend>.vercel.app/api/payments/stripe/webhook`), not the frontend.
- **Preview deployments:** each preview has a different origin. For auth on previews, use Preview-scope variables pointing at a fixed staging origin, or verify auth on Production.
- **Custom domains:** if you change domains later, update `NEXT_PUBLIC_API_URL`, `API_PROXY_TARGET`, backend `BETTER_AUTH_URL` / `CLIENT_ORIGINS` / `CLIENT_URL`, Google OAuth redirect URI, and the Stripe webhook URL.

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
- Production readiness was reviewed against Vercel (`next build` + Express preset on the backend); after the first live deploy, smoke-test the flow in step 7 above because preview/production domains differ and auth cookies are bound to the frontend origin.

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
