# NourishSecure

Connects surplus food donors with students and community organizations, maps
healthy food resources near you (with real distance sorting), provides
nutrition education, tracks community impact, and rewards donors with points.

Built with Next.js (App Router, TypeScript), Tailwind CSS, and Supabase
(Postgres + Auth). Maps run on Leaflet + OpenStreetMap (no API key required).

## Screens

| Route | What it does |
|---|---|
| `/` | Landing page — live impact stats, quick location search |
| `/find` | Find food near you — geolocation or address search, real Haversine-distance sorting, interactive map |
| `/donate` | Post surplus food (requires sign-in) — auto-geocodes pickup address, awards points |
| `/learn` | Nutrition & recipes, with a "pantry to plate" ingredient matcher |
| `/impact` | Community impact dashboard — real aggregate queries, CSV export |
| `/rewards` | Points, tiers, redemption catalog, leaderboard |
| `/sign-in`, `/sign-up` | Email/password auth via Supabase |

## 1. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase dashboard, open **SQL Editor** and run the contents of
   [`supabase/schema.sql`](./supabase/schema.sql) — this creates all tables,
   row-level security policies, triggers (auto-profile-on-signup,
   points-on-donation, tier-sync, redemption-balance-check), and dashboard
   views.
3. Add real food-resource locations (used by `/find`) — two options:
   - **Real data (recommended):** apply for a free API key at the
     [USDA Local Food Portal](https://www.usdalocalfoodportal.com/fe/datasharing/),
     then run `USDA_API_KEY=xxxxx node scripts/import-farmers-markets.mjs`.
     This pulls real, current farmers market listings for all 50 states + DC
     from USDA's directory and writes `supabase/seed_farmers_markets.sql` —
     paste and run that file's contents in the SQL Editor. (A pre-generated
     copy from this repo's own run — 1,003 real markets — is already checked
     in, so you can skip straight to pasting it if you don't need fresher data.)
   - **Fictional placeholder data:** run [`supabase/seed.sql`](./supabase/seed.sql)
     instead for a handful of made-up pantries/kitchens/markets/gardens in
     Jackson, MS — useful only for quickly testing the UI, never for a real
     deployment (the app has no data for the pantry/kitchen/garden categories
     otherwise; see "Notes on scope" below).
4. Go to **Project Settings → API** and copy the **Project URL** and
   **anon public key**.
5. (Optional but recommended) In **Authentication → Providers → Email**,
   decide whether to require email confirmation. If you leave it on, the app
   already handles the "check your email" flow (`/auth/confirm`).

## 2. Configure the app locally

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from
step 1.4 above.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: NourishSecure"
gh repo create nourishsecure --source=. --private --push
# or, without the gh CLI:
git remote add origin https://github.com/<your-username>/nourishsecure.git
git branch -M main
git push -u origin main
```

## 4. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo.
2. Vercel auto-detects Next.js — no build settings to change.
3. Add the same two environment variables from your `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) under
   **Settings → Environment Variables**, plus `NEXT_PUBLIC_SITE_URL` set to
   your Vercel deployment URL (e.g. `https://nourishsecure.vercel.app`).
4. Deploy. On future pushes to `main`, Vercel redeploys automatically.
5. Back in Supabase, add your Vercel URL to **Authentication → URL
   Configuration → Redirect URLs** (needed for the email-confirmation link
   to work in production).

## Notes on scope / what's next

- **Recipes** (`/learn`) are static editorial content in `src/lib/recipes.ts`,
  not a database table — deliberate, since they're not user-generated.
- **Donation photos** currently take a pasted image URL rather than a file
  upload. Wiring up Supabase Storage for real uploads is a natural next step.
- **Claiming a donation** (an org marking a posted donation as picked up) has
  a `status`/`claimed_by` column ready in the schema but no UI yet — donations
  count toward the impact dashboard as soon as they're posted.
- Distance search geocodes addresses via OpenStreetMap's free Nominatim API
  (no key needed, rate-limited — fine for this scale; swap for a paid
  geocoder if traffic grows).
- **Location data covers `market` (real, USDA-sourced) only.** There's no
  equivalent open national dataset for food pantries, community kitchens, or
  community gardens (Feeding America doesn't publish a bulk API; community
  gardens have no unified registry) — see the scripts/import-farmers-markets.mjs
  header comment for what was checked. The `/find` page's "nearest N" default
  (see `src/lib/locations.ts`) intentionally caps results rather than dumping
  the whole nationwide table, and shows a warning when the nearest match is
  far away. The honest long-term fix for pantry/kitchen/garden coverage is a
  "submit a location" form so real orgs can add themselves — not implemented
  yet.
