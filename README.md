# Golf Charity Subscription Platform

PRD-first implementation for the Digital Heroes sample assignment.

## Current Build

- Innovative non-traditional UI direction focused on impact-first storytelling
- Pages: `home`, `signup`, `charities`, `dashboard`, `admin`
- Auth pages: `login`, `register`
- Role-gated routes via `src/proxy.ts`
- Core business logic:
  - `src/lib/score.ts` latest-5 Stableford rolling logic
  - `src/lib/draw.ts` random + algorithmic draw generation
  - `src/lib/prize.ts` 40/35/25 pool split + 5-match rollover
- Data layer:
  - `src/lib/platform-data.ts` service functions for dashboards and score updates
  - Supabase server client scaffolding in `src/lib/supabase-server.ts`
- Stripe scaffolding:
  - `POST /api/stripe/checkout`
  - `POST /api/stripe/webhook`
- Operations endpoints:
  - `POST /api/scores`
  - `POST /api/draw/simulate`
  - `POST /api/draw/publish`
  - `POST /api/prize`
  - `GET /api/dashboard`
  - `GET /api/admin/overview`
- Auth endpoints:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
- Admin charity CRUD endpoints:
  - `GET /api/admin/charities`
  - `POST /api/admin/charities`
  - `PATCH /api/admin/charities/[id]`
  - `DELETE /api/admin/charities/[id]`
- Winner verification and payout endpoints:
  - `GET /api/winner-proofs`
  - `POST /api/winner-proofs`
  - `GET /api/admin/winner-proofs`
  - `PATCH /api/admin/winner-proofs/[id]/review`
  - `GET /api/admin/payouts`
  - `PATCH /api/admin/payouts/[id]/pay`
- Supabase schema, SQL rolling-score function, and RLS policy scaffolding in `supabase/schema.sql`

## Local Run

```bash
npm install
npm run dev
```

Set environment variables from `.env.example` before enabling live Supabase and Stripe integration.

## Next Modules

1. Replace fallback demo session mode fully with Supabase SSR token validation in proxy.
2. Persist subscriptions/draws/winners with full CRUD admin flows.
3. Replace proof URL input with direct Supabase Storage uploads.
4. Add email notifications and scheduled monthly draw jobs.
5. Add integration tests for payments, draw publishing, and payouts.
