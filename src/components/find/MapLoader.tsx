"use client";

import dynamic from "next/dynamic";
import type { LatLng } from "@/lib/geo";
import type { LocationWithDistance } from "@/lib/locations";

const LocationMap = dynamic(() => import("./LocationMap").then((m) => m.LocationMap), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center rounded-2xl border border-border bg-surface-2 text-sm text-muted">
      Loading map…
    </div>
  ),
});

export function MapLoader({ center, locations }: { center: LatLng | null; locations: LocationWithDistance[] }) {
  return <LocationMap center={center} locations={locations} />;
}
