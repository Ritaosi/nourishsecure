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
3. Run [`supabase/seed.sql`](./supabase/seed.sql) to add sample food-resource
   locations (used by `/find`).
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
