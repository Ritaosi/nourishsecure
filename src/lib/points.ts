import type { Tier } from "@/lib/database.types";

// Keep in sync with public.sync_tier() in supabase/schema.sql.
export const TIER_THRESHOLDS: Record<Tier, number> = {
  sprout: 0,
  grower: 800,
  harvester: 2000,
  champion: 3000,
};

export const TIER_LABELS: Record<Tier, string> = {
  sprout: "Sprout",
  grower: "Grower",
  harvester: "Harvester",
  champion: "Champion",
};

export const TIER_EMOJI: Record<Tier, string> = {
  sprout: "🌱",
  grower: "🌿",
  harvester: "🌾",
  champion: "🏆",
};

const TIER_ORDER: Tier[] = ["sprout", "grower", "harvester", "champion"];

export function tierForPoints(points: number): Tier {
  let tier: Tier = "sprout";
  for (const t of TIER_ORDER) {
    if (points >= TIER_THRESHOLDS[t]) tier = t;
  }
  return tier;
}

export function nextTier(tier: Tier): Tier | null {
  const idx = TIER_ORDER.indexOf(tier);
  return idx < TIER_ORDER.length - 1 ? TIER_ORDER[idx + 1] : null;
}

export function progressToNextTier(points: number): {
  next: Tier | null;
  pctToNext: number;
  pointsToNext: number;
} {
  const current = tierForPoints(points);
  const next = nextTier(current);
  if (!next) return { next: null, pctToNext: 100, pointsToNext: 0 };

  const floor = TIER_THRESHOLDS[current];
  const ceil = TIER_THRESHOLDS[next];
  const pct = Math.min(100, Math.round(((points - floor) / (ceil - floor)) * 100));
  return { next, pctToNext: pct, pointsToNext: Math.max(0, ceil - points) };
}
