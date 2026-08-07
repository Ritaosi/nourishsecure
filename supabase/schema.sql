-- NourishSecure database schema
-- Run this in the Supabase SQL editor (or `supabase db push`) on a fresh project.
-- Safe to re-run: uses `create table if not exists` / `create or replace`.

-- ============================================================
-- Extensions
-- ============================================================
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ============================================================
-- profiles: one row per auth.users row
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'individual' check (role in ('individual', 'organization')),
  avatar_url text,
  points integer not null default 0,
  tier text not null default 'sprout' check (tier in ('sprout', 'grower', 'harvester', 'champion')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are viewable by authenticated users" on public.profiles;
create policy "profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "users can update own profile" on public.profiles;
create policy "users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- locations: pantries, markets, kitchens, gardens
-- ============================================================
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('pantry', 'market', 'kitchen', 'garden')),
  address text not null,
  hours text,
  lat double precision not null,
  lng double precision not null,
  image_url text,
  tags text[] not null default '{}',
  phone text,
  website text,
  created_at timestamptz not null default now()
);

alter table public.locations enable row level security;

drop policy if exists "locations are public" on public.locations;
create policy "locations are public"
  on public.locations for select
  to anon, authenticated
  using (true);

-- ============================================================
-- donations
-- ============================================================
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.profiles (id) on delete cascade,
  food_type text not null,
  category text not null default 'other' check (category in ('produce', 'bakery', 'dairy', 'prepared', 'pantry', 'other')),
  quantity_label text not null,
  quantity_lbs numeric not null default 0 check (quantity_lbs >= 0),
  best_before timestamptz,
  pickup_window_start timestamptz,
  pickup_window_end timestamptz,
  pickup_address text not null,
  pickup_lat double precision,
  pickup_lng double precision,
  notes text,
  photo_url text,
  safety_checked boolean not null default false,
  status text not null default 'available' check (status in ('available', 'claimed', 'completed', 'expired')),
  claimed_by uuid references public.profiles (id),
  points_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.donations enable row level security;

drop policy if exists "donations are publicly viewable" on public.donations;
create policy "donations are publicly viewable"
  on public.donations for select
  to anon, authenticated
  using (true);

drop policy if exists "authenticated users can create donations" on public.donations;
create policy "authenticated users can create donations"
  on public.donations for insert
  to authenticated
  with check (auth.uid() = donor_id);

drop policy if exists "donor or claimant can update a donation" on public.donations;
create policy "donor or claimant can update a donation"
  on public.donations for update
  to authenticated
  using (auth.uid() = donor_id or auth.uid() = claimed_by);

-- ============================================================
-- points_transactions: append-only ledger
-- ============================================================
create table if not exists public.points_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null,
  reason text not null check (reason in ('donation', 'volunteer_shift', 'referral', 'lesson', 'redemption')),
  related_donation_id uuid references public.donations (id),
  created_at timestamptz not null default now()
);

alter table public.points_transactions enable row level security;

drop policy if exists "users can view own points history" on public.points_transactions;
create policy "users can view own points history"
  on public.points_transactions for select
  to authenticated
  using (auth.uid() = user_id);

-- Award points automatically when a safety-checked donation is posted.
-- Keeps point-granting server-controlled instead of client-writable.
--
-- Split across BEFORE/AFTER INSERT: points_transactions.related_donation_id
-- has a foreign key to donations(id), and at BEFORE INSERT time the
-- donation row doesn't exist in the table yet (only new.id is populated,
-- from the column default) — inserting the ledger row that early trips the
-- FK constraint. So: set points_awarded on the row itself before insert,
-- then write the ledger entry and update the profile after the row exists.
create or replace function public.set_donation_points_awarded()
returns trigger
language plpgsql
as $$
begin
  if new.safety_checked then
    new.points_awarded := 50;
  end if;
  return new;
end;
$$;

drop trigger if exists before_donation_insert on public.donations;
create trigger before_donation_insert
  before insert on public.donations
  for each row execute function public.set_donation_points_awarded();

create or replace function public.award_donation_points()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.safety_checked then
    insert into public.points_transactions (user_id, amount, reason, related_donation_id)
    values (new.donor_id, new.points_awarded, 'donation', new.id);

    update public.profiles
    set points = points + new.points_awarded
    where id = new.donor_id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_donation_created on public.donations;
drop trigger if exists after_donation_insert on public.donations;
create trigger after_donation_insert
  after insert on public.donations
  for each row execute function public.award_donation_points();

-- Keep tier in sync with points whenever a profile's points change.
create or replace function public.sync_tier()
returns trigger
language plpgsql
as $$
begin
  new.tier := case
    when new.points >= 3000 then 'champion'
    when new.points >= 2000 then 'harvester'
    when new.points >= 800 then 'grower'
    else 'sprout'
  end;
  return new;
end;
$$;

drop trigger if exists on_profile_points_change on public.profiles;
create trigger on_profile_points_change
  before update of points on public.profiles
  for each row execute function public.sync_tier();

-- ============================================================
-- redemptions
-- ============================================================
create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reward_key text not null check (reward_key in ('grocery_voucher', 'produce_box', 'transit_pass', 'gift_family')),
  reward_label text not null,
  points_spent integer not null check (points_spent > 0),
  status text not null default 'pending' check (status in ('pending', 'fulfilled')),
  created_at timestamptz not null default now()
);

alter table public.redemptions enable row level security;

drop policy if exists "users can view own redemptions" on public.redemptions;
create policy "users can view own redemptions"
  on public.redemptions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "users can create own redemptions" on public.redemptions;
create policy "users can create own redemptions"
  on public.redemptions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Deduct points atomically and guard against overspending.
create or replace function public.handle_redemption()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  balance integer;
begin
  select points into balance from public.profiles where id = new.user_id for update;

  if balance is null or balance < new.points_spent then
    raise exception 'Insufficient points balance';
  end if;

  update public.profiles set points = points - new.points_spent where id = new.user_id;

  insert into public.points_transactions (user_id, amount, reason)
  values (new.user_id, -new.points_spent, 'redemption');

  return new;
end;
$$;

drop trigger if exists on_redemption_created on public.redemptions;
create trigger on_redemption_created
  before insert on public.redemptions
  for each row execute function public.handle_redemption();

-- ============================================================
-- impact_stats: aggregate view for the Impact dashboard
-- ============================================================
-- A donation counts toward impact as soon as it's posted (safety-checked
-- surplus that's on its way to a partner org or claimant) — only 'expired'
-- donations are excluded. There's no in-app "claim" flow yet, so gating on
-- claimed/completed status would leave the dashboard empty after real use.
create or replace view public.impact_stats as
select
  coalesce(sum(d.quantity_lbs), 0) as pounds_rescued,
  coalesce(round(sum(d.quantity_lbs) * 1.2), 0) as meals_redirected,
  coalesce(round(sum(d.quantity_lbs) * 0.44), 0) as co2e_avoided_kg,
  count(distinct d.donor_id) as active_donors,
  count(d.id) as donation_count
from public.donations d
where d.status <> 'expired';

create or replace view public.impact_by_category as
select category, coalesce(sum(quantity_lbs), 0) as pounds
from public.donations
where status <> 'expired'
group by category;

create or replace view public.impact_weekly as
select
  date_trunc('week', created_at)::date as week_start,
  coalesce(sum(quantity_lbs), 0) as pounds
from public.donations
where status <> 'expired'
group by 1
order by 1;

create or replace view public.donor_leaderboard as
select
  p.id,
  coalesce(p.full_name, 'Anonymous donor') as full_name,
  p.points,
  p.tier,
  coalesce(sum(d.quantity_lbs), 0) as pounds_donated
from public.profiles p
left join public.donations d on d.donor_id = p.id and d.status <> 'expired'
group by p.id, p.full_name, p.points, p.tier
order by p.points desc;
