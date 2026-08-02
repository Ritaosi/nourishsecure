import { createClient } from "@/lib/supabase/server";
import { haversineMiles, type LatLng } from "@/lib/geo";
import type { Database, LocationCategory } from "@/lib/database.types";

export type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
export type LocationWithDistance = LocationRow & { distanceMi: number | null };

// With a nationwide dataset, "no radius chosen" must not mean "return every
// row in the country sorted by distance." Default to the nearest N instead;
// an explicit radius (from the UI chips) narrows further from there.
const DEFAULT_NEAREST_COUNT = 40;
const MAX_RESULTS = 300;

export async function getNearbyLocations(
  center: LatLng | null,
  opts: { category?: LocationCategory | "all"; radiusMi?: number | null } = {}
): Promise<LocationWithDistance[]> {
  const supabase = await createClient();
  let query = supabase.from("locations").select("*").limit(2000);
  if (opts.category && opts.category !== "all") {
    query = query.eq("category", opts.category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows = data ?? [];

  const withDistance: LocationWithDistance[] = center
    ? rows.map((r) => ({ ...r, distanceMi: haversineMiles(center, { lat: r.lat, lng: r.lng }) }))
    : rows.map((r) => ({ ...r, distanceMi: null }));

  const sorted = withDistance.sort((a, b) => (a.distanceMi ?? Infinity) - (b.distanceMi ?? Infinity));

  if (!center) return sorted.slice(0, MAX_RESULTS);

  if (opts.radiusMi) {
    return sorted.filter((r) => (r.distanceMi ?? Infinity) <= opts.radiusMi!).slice(0, MAX_RESULTS);
  }

  return sorted.slice(0, DEFAULT_NEAREST_COUNT);
}
