# AmerBazar (Frontend Starter)

Cleaned Next.js App Router frontend starter for **AmerBazar** — Community Buy & Sell Marketplace for Pre-Owned Goods, paired with **`amerbazar-server`**.

This repository keeps the reusable project setup (Tailwind CSS v4, ShadCN/`@base-ui/react` UI primitives, light/dark theme, Motion reveal helpers, Recharts dashboard chart components, Better Auth client + SSR guards, ImgBB upload input, and shared layout shell) with old domain pages and components removed so new AmerBazar features can be added step by step.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
