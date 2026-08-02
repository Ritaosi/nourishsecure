import { geocodeAddress, type LatLng } from "@/lib/geo";
import { getNearbyLocations } from "@/lib/locations";
import type { LocationCategory } from "@/lib/database.types";
import { FindControls } from "@/components/find/FindControls";
import { LocationCard } from "@/components/find/LocationCard";
import { MapLoader } from "@/components/find/MapLoader";

export const metadata = { title: "Find food near you" };

type SearchParams = { q?: string; lat?: string; lng?: string; category?: string; radius?: string };

export default async function FindPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const category = (params.category as LocationCategory | undefined) ?? "all";
  const radius = params.radius ? parseFloat(params.radius) : null;

  let center: LatLng | null = null;
  let geocodeFailed = false;

  const lat = params.lat ? parseFloat(params.lat) : NaN;
  const lng = params.lng ? parseFloat(params.lng) : NaN;

  if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
    center = { lat, lng };
  } else if (params.q) {
    center = await geocodeAddress(params.q);
    if (!center) geocodeFailed = true;
  }

  const locations = await getNearbyLocations(center, { category, radiusMi: radius });
  const nearestMi = locations[0]?.distanceMi ?? null;
  const tooFar = Boolean(center) && !radius && nearestMi != null && nearestMi > 75;

  return (
    <section className="px-5 py-7 sm:px-7 lg:px-8">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[clamp(20px,2.3vw,25px)]">Find food near you</h2>
        <span className="text-[11px] tracking-[0.08em] text-muted uppercase">
          {locations.length} {locations.length === 1 ? "place" : "places"}
          {center && !radius ? " · nearest shown" : center ? " · nearest first" : ""}
        </span>
      </div>

      <FindControls
        initialQuery={params.q ?? ""}
        activeCategory={category}
        activeRadius={radius}
        hasCenter={Boolean(center)}
      />

      {geocodeFailed && (
        <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          We couldn&apos;t find that location. Try a fuller address, city + state, or ZIP code.
        </p>
      )}
      {!center && !geocodeFailed && (
        <p className="mt-4 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 text-[13px] text-[#cfe7d6]">
          Search a location or use your current location to sort these by distance.
        </p>
      )}
      {tooFar && (
        <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          The nearest listing we have is about {Math.round(nearestMi!)} miles away — we don&apos;t have
          coverage close to that search yet. Showing the closest available instead.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-3.5">
          {locations.length === 0 && (
            <div className="rounded-brand border border-border bg-surface p-8 text-center text-sm text-muted">
              No locations match these filters yet. Try a wider radius or a different category.
            </div>
          )}
          {locations.map((loc, i) => (
            <LocationCard key={loc.id} location={loc} rank={i + 1} />
          ))}
        </div>
        <div className="h-[420px] w-full shrink-0 lg:sticky lg:top-[74px] lg:h-[calc(100vh-110px)] lg:w-[44%]">
          <MapLoader center={center} locations={locations} />
        </div>
      </div>
    </section>
  );
}
