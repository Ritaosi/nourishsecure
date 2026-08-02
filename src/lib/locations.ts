import { createClient } from "@/lib/supabase/server";
import { haversineMiles, type LatLng } from "@/lib/geo";
import type { Database, LocationCategory } from "@/lib/database.types";

export type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
export type LocationWithDistance = LocationRow & { distanceMi: number | null };

export async function getNearbyLocations(
  center: LatLng | null,
  opts: { category?: LocationCategory | "all"; radiusMi?: number | null } = {}
): Promise<LocationWithDistance[]> {
  const supabase = await createClient();
  let query = supabase.from("locations").select("*");
  if (opts.category && opts.category !== "all") {
    query = query.eq("category", opts.category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows = data ?? [];

  const withDistance: LocationWithDistance[] = center
    ? rows.map((r) => ({ ...r, distanceMi: haversineMiles(center, { lat: r.lat, lng: r.lng }) }))
    : rows.map((r) => ({ ...r, distanceMi: null }));

  const filtered =
    center && opts.radiusMi
      ? withDistance.filter((r) => (r.distanceMi ?? Infinity) <= opts.radiusMi!)
      : withDistance;

  return filtered.sort((a, b) => (a.distanceMi ?? Infinity) - (b.distanceMi ?? Infinity));
}
