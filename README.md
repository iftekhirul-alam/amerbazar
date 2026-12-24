# AmerBazar (আমার বাজার) — Frontend

AmerBazar is a community buy-and-sell marketplace for pre-owned goods in Bangladesh. Neighbors can browse verified listings for electronics, furniture, fashion, bikes, and everyday essentials; buyers can pay securely through Stripe Checkout; approved sellers can manage their listings and sales; and admins moderate the whole marketplace.

This repository is the **Next.js App Router frontend** that renders the public website, authentication pages, checkout flow, buyer/seller/admin dashboards, buyer–seller messaging, notifications, and the floating Gemini AI shopping assistant.

### Live Website

| Service | URL | Repository |
| --- | --- | --- |
| **AmerBazar website (this repo)** | **https://amerbazar.vercel.app** | [`iftekhirul-alam/amerbazar`](https://github.com/iftekhirul-alam/amerbazar) |
| **AmerBazar backend API** | **https://amerbazar-server.vercel.app** | [`iftekhirul-alam/amerbazar-server`](https://github.com/iftekhirul-alam/amerbazar-server) |
| Backend REST API reference | [`amerbazar-server/docs/API.md`](https://github.com/iftekhirul-alam/amerbazar-server/blob/main/docs/API.md) | — |

> **Not a monorepo.** `amerbazar` (frontend) and `amerbazar-server` (backend) maintain completely separate Git histories, `package.json` manifests, environment configurations, and Vercel deployments.

---

## How the Website Works

1. **Visitors** land on the home page, browse all listings at `/listings` with search, category, condition, price, location, featured, and sort filters, open a listing at `/listings/[slug]`, and explore categories.
2. **Accounts** are created at `/sign-up` as either a **Buyer** (`role: "user"`) or a **Seller applicant** (`role: "seller"`, starting as `sellerStatus: "pending"`). Email/password sign-in and optional Google sign-in are powered by Better Auth.
3. **Sellers** submit a seller application (or register as a seller) and wait for admin approval. Once approved, they publish listings, which stay `pending` until an admin approves them. Approved listings appear publicly as `active`.
4. **Buyers** save items to a live MongoDB-backed wishlist, place an order at `/checkout?listing=<slug>`, and pay on Stripe's hosted Checkout page. `/checkout/success` verifies the returned Stripe session server-side before showing the paid order and PDF receipt.
5. **Orders** move from paid → shipped (seller) → delivered (buyer); buyers can then leave reviews for the seller and listing. Admins can refund paid payments through Stripe.
6. **Communication** happens through a buyer–seller inbox (`/dashboard/messages`), an in-app notification center with an unread bell badge, and optional transactional email (handled by the backend).
7. **Everyone** can use the bottom-right **AmerBazar AI Assistant** to search approved listings by budget, location, and condition, understand product conditions, and ask marketplace FAQs.

---

## User Roles

| Role | Who they are | What they can do |
| --- | --- | --- |
| **Buyer (`user`)** | Any signed-up member | Browse and search listings, manage wishlist, place orders, pay with Stripe, download PDF receipts, track orders, confirm delivery, review sellers/listings, message sellers, view notifications |
| **Seller (`seller`)** | Approved seller (`sellerStatus: "approved"`) | Everything a buyer can do, plus create/edit/delete listings, manage pending/sold listings, view sales and purchases, mark paid orders as shipped, review buyers |
| **Admin (`admin`)** | Marketplace staff | Everything above, plus manage users (ban/unban, roles), approve/reject seller applications, moderate and feature listings, manage categories, view all orders and payments, issue Stripe refunds, view platform analytics |

New sellers start as **Pending Approval** and cannot publish active listings until an admin approves their seller application. Role and seller status are always re-checked from MongoDB on the server by the backend, so bans and approvals take effect immediately.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, React 19.3)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4 + shadcn/ui primitives (`@base-ui/react`), Lucide icons, Sonner toasts, Motion animations
- **Auth Client:** Better Auth client + SSR cookie forwarding (`getServerSession`, `requireUser`, `requireRole`, `requireApprovedSeller`)
- **Payments:** Stripe Hosted Checkout redirect + server-side session verification + PDF receipt download
- **AI Assistant:** Floating Gemini chat widget routed strictly through `amerbazar-server` (`POST /api/assistant/chat`)
- **Brand palette:** Primary `#065F46` (emerald), Secondary `#D1FAE5`, Accent `#D97706` (amber), Background `#F9FAFB`, Surface `#FFFFFF`, Heading `#111827`, Body `#4B5563`

### Typography System

Semantic typography classes live in `app/globals.css` inside `@layer components`:

| Class | Use | Default size |
| --- | --- | --- |
| `type-display` | Hero/display statements | `clamp(2rem, 3.8vw, 3.25rem)`, weight 800 |
| `type-heading` | Page and section headings | `clamp(1.5rem, 2.4vw, 2rem)`, weight 700 |
| `type-subheading` | Card/sub-section headings | `1.125rem` (`18px`), weight 600 |
| `type-body` | Long-form body copy | `1rem` (`16px`), line-height `1.65` |
| `type-overline` | Small uppercase labels | `0.75rem` (`12px`), weight 600, uppercase |

Notes for contributors:

- Classes are prefixed `type-` so they never collide with Tailwind colour utilities such as `text-heading` or `text-body`.
- They are registered in the components layer, so normal Tailwind size/weight utilities (`text-sm`, `text-base`, `sm:text-3xl`, etc.) can override them on individual pages.
- Body copy and small UI labels use the standard Tailwind scale; avoid arbitrary tiny sizes (`text-[10px]`, `text-[11px]`) and use `text-xs` as the smallest label size.

---

## Implemented Features & Routes (42 App Router routes)

- **Public pages:** `/`, `/listings`, `/listings/[slug]`, `/categories`, `/about`, `/contact`, `/privacy`, `/terms`, `/design-system`, `/unauthorized`, custom 404
- **Auth & account pages:** `/sign-in`, `/sign-up`, `/become-a-seller`, `/profile`, `/account`
- **Checkout & Stripe:** `/checkout`, `/checkout/success` (verifies the Stripe session server-side + shows the paid order + PDF receipt download), `/checkout/fail`, `/checkout/cancel`
- **Buyer dashboard:** `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/orders/[id]`, `/dashboard/user/payments` (with PDF receipts), `/dashboard/user/reviews`, `/dashboard/user/wishlist`
- **Seller dashboard:** `/dashboard/seller`, `/dashboard/seller/listings`, `/dashboard/seller/sales`, `/dashboard/seller/purchases`
- **Admin dashboard:** `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/sellers`, `/dashboard/admin/listings` (moderation + featured toggle), `/dashboard/admin/categories`, `/dashboard/admin/orders`, `/dashboard/admin/transactions` (refund workflow + PDF receipts), `/dashboard/admin/reviews`
- **Shared dashboard pages:** `/dashboard/messages` (buyer–seller inbox), `/dashboard/notifications` (inbox + navbar bell with unread badge)
- **Global AI widget:** bottom-right Gemini Shopping Assistant with budget/location/condition search, FAQs, and clickable approved listing cards

---

## How This Repo Talks to the Backend

The frontend never calls the backend cross-origin directly from the browser in production:

- Browser API and Better Auth calls go to the **frontend origin** (`NEXT_PUBLIC_API_URL`, e.g. `https://amerbazar.vercel.app`) under `/api/*`.
- `next.config.ts` rewrites `/api/:path*` to `API_PROXY_TARGET` (`https://amerbazar-server.vercel.app`).
- Because Better Auth session cookies are issued on the frontend domain, they stay **first-party** and are readable by Server Components and browser requests.
- Server Components use `SERVER_API_URL` (`API_PROXY_TARGET`) to call the backend directly, avoiding a loop back through the frontend deployment.

Locally, `NEXT_PUBLIC_API_URL` points directly to `http://localhost:8000` and `API_PROXY_TARGET` is left empty, so the browser talks straight to the local backend.

---

## Local Setup

```bash
npm install
cp .env.example .env.local
# Local defaults: NEXT_PUBLIC_API_URL=http://localhost:8000, API_PROXY_TARGET=
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with `amerbazar-server` running on [http://localhost:8000](http://localhost:8000).

---

## Environment Variables

Copy `.env.example` to `.env.local` (both `.env` and `.env.local` are git-ignored). **Never place secret keys (`STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `MONGODB_URI`, `RESEND_API_KEY`) in this repository.**

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:8000` | Browser-facing API origin. Locally `http://localhost:8000`; on Vercel set it to the frontend origin (`https://amerbazar.vercel.app`) so `/api/*` goes through the same-origin rewrite and session cookies stay first-party. Inlined at build time. |
| `API_PROXY_TARGET` | Production | *(empty locally)* | Backend URL for the `next.config.ts` `/api/:path*` rewrite and for SSR Server Components (`SERVER_API_URL`). On Vercel set it to the backend URL (`https://amerbazar-server.vercel.app`). Read at build time, so redeploy after changing it. |

Stripe Checkout is hosted by Stripe and created by `amerbazar-server`, so the frontend does not need a Stripe publishable key or Stripe.js.

---

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server on port `3000` |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Run compiled production server |
| `npm run lint` | Run ESLint (Next.js + React Compiler rules) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run format` | Format TypeScript files with Prettier |

---

## Deployment (Vercel)

The frontend is deployed as its own Vercel project (`iftekhirul/amerbazar`, auto-deploying from `main`) and aliased to **https://amerbazar.vercel.app**.

1. Push the **`amerbazar`** repository independently to GitHub.
2. Deploy **`amerbazar-server`** first (see [its README](https://github.com/iftekhirul-alam/amerbazar-server#readme) — it exposes a Vercel Function entrypoint at `src/index.ts`). Its live URL is **https://amerbazar-server.vercel.app**.
3. In **Vercel**, choose **Add New → Project**, import the `amerbazar` repository as its own project (`Framework Preset: Next.js`, `Root Directory: ./`, Node.js `24.x` via `engines`).
4. Add Environment Variables in **Project → Settings → Environment Variables** for **Production** (repeat for Preview if needed), using [`.env.vercel.example`](./.env.vercel.example):
   - `NEXT_PUBLIC_API_URL` = `https://amerbazar.vercel.app`
   - `API_PROXY_TARGET` = `https://amerbazar-server.vercel.app`
   Both values are read at build time, so redeploy after changing them.
5. In the backend's Vercel project, make sure `BETTER_AUTH_URL`, `CLIENT_ORIGINS`, and `CLIENT_URL` equal `https://amerbazar.vercel.app`, and that `NEXT_PUBLIC_API_URL` matches the frontend origin users open in the browser.
6. Deploy the frontend. Because the browser uses `/api/*` on the frontend origin and Next.js rewrites to `API_PROXY_TARGET`, Better Auth cookies stay first-party on `*.vercel.app`; direct cross-origin browser calls to the backend domain are intentionally avoided.
7. Smoke-test on the deployed domain: `/`, `/listings`, `/listings/<slug>`, `/sign-up`, `/sign-in` (session persists after refresh), a buyer–seller message, `/checkout` → Stripe hosted page → `/checkout/success`, and the AI assistant widget.

### Deploy checklist notes

- **MongoDB Atlas:** allow Vercel egress (`0.0.0.0/0` unless using Static IPs).
- **Stripe webhook:** endpoint is on the backend domain (`https://amerbazar-server.vercel.app/api/payments/stripe/webhook`), not the frontend.
- **Google OAuth:** the authorized redirect URI is the frontend origin callback (`https://amerbazar.vercel.app/api/auth/callback/google`).
- **Preview deployments:** each preview has a different origin. For auth on previews, use Preview-scope variables pointing at a fixed staging origin, or verify auth on Production.
- **Custom domains:** if you change domains later, update `NEXT_PUBLIC_API_URL`, `API_PROXY_TARGET`, backend `BETTER_AUTH_URL` / `CLIENT_ORIGINS` / `CLIENT_URL`, Google OAuth redirect URI, and the Stripe webhook URL.

---

## Test Credentials (Placeholders — Configure Before Grading/Demo)

Create these accounts in your MongoDB database (no hardcoded passwords are stored in the repository):

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Admin | `admin@example.com` *(placeholder)* | `<set-secure-password>` | Register normally, then promote `role: "admin"` directly in MongoDB `users` collection. |
| Approved Seller | `seller@example.com` *(placeholder)* | `<set-secure-password>` | Register with the Seller option or submit `/become-a-seller`, then approve as Admin. |
| Buyer | `buyer@example.com` *(placeholder)* | `<set-secure-password>` | Standard `/sign-up` account (`role: "user"`). |

---

## Known Limitations / Pending Work

- Image upload UI accepts verified `https://` image URLs; a server-side ImgBB upload proxy endpoint is not yet implemented.
- Buyer Reviews (`/dashboard/user/reviews`) and Admin Reviews (`/dashboard/admin/reviews`) await dedicated `GET /api/reviews/me` and `GET /api/reviews` backend endpoints; submitting reviews from delivered orders works end-to-end.
- Messaging and notification bells use visibility-aware REST polling (10s / 60s) rather than WebSockets.
- The AI assistant rate limiter is in-memory per backend instance on Vercel.
- Transactional email delivery depends on the backend's `RESEND_API_KEY` configuration (emails are skipped when it is unset).

---

## Git Milestones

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
- `dc8b11d` — Documentation: frontend setup, deployment, credentials, and audit notes
- `cc258f5` — Vercel deployment alignment (`/api/*` rewrite, Vercel env example, Node 24)
- `560652f` — Typography class collision fixes and normalized text scale
