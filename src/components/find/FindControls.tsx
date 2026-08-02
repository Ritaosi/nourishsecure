"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { SearchIcon, TargetIcon, ClockIcon } from "@/components/icons";
import { Chip } from "@/components/ui/Tag";
import type { LocationCategory } from "@/lib/database.types";

const CATEGORIES: { key: LocationCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pantry", label: "Pantries" },
  { key: "market", label: "Markets" },
  { key: "kitchen", label: "Kitchens" },
  { key: "garden", label: "Gardens" },
];

const RADII = [3, 5, 10, 25];

export function FindControls({
  initialQuery,
  activeCategory,
  activeRadius,
  hasCenter,
}: {
  initialQuery: string;
  activeCategory: LocationCategory | "all";
  activeRadius: number | null;
  hasCenter: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function pushParams(next: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    startTransition(() => router.push(`/find?${params.toString()}`));
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    pushParams({ q: query.trim(), lat: null, lng: null });
  }

  function useMyLocation() {
    setError(null);
    if (!("geolocation" in navigator)) {
      setError("Your browser doesn't support geolocation.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setQuery("");
        pushParams({ lat: String(pos.coords.latitude), lng: String(pos.coords.longitude), q: null });
      },
      () => {
        setLocating(false);
        setError("Couldn't get your location — try entering an address instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={submitSearch} className="flex flex-wrap gap-2.5">
        <div className="flex h-12 min-w-[220px] flex-1 items-center gap-2.5 rounded-2xl border border-border bg-surface-2 px-4">
          <SearchIcon className="h-[1.15em] w-[1.15em] text-[#7f9488]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Richland, MS or 39218"
            className="w-full bg-transparent text-sm text-[#dfe7e0] placeholder:text-[#93a397] outline-none"
          />
        </div>
        <button
          type="submit"
          className="h-12 rounded-2xl bg-accent px-[22px] text-sm font-semibold text-accent-ink hover:bg-[#b9e2c3]"
        >
          Search
        </button>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="inline-flex h-12 items-center gap-2 rounded-2xl border border-border px-[15px] text-sm text-ink hover:border-white/24 disabled:opacity-60"
        >
          <TargetIcon className="h-[1.1em] w-[1.1em]" />
          {locating ? "Locating…" : "Use my location"}
        </button>
      </form>
      {error && <p className="text-[13px] text-danger">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Chip key={c.key} active={activeCategory === c.key} onClick={() => pushParams({ category: c.key === "all" ? null : c.key })}>
            {c.label}
          </Chip>
        ))}
        {hasCenter && (
          <>
            <span className="mx-1 self-center text-line">|</span>
            {RADII.map((r) => (
              <Chip key={r} active={activeRadius === r} onClick={() => pushParams({ radius: activeRadius === r ? null : String(r) })}>
                <ClockIcon className="h-[1em] w-[1em]" /> Within {r} mi
              </Chip>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
