"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon, TargetIcon } from "@/components/icons";

export function QuickLocationSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/find?q=${encodeURIComponent(query.trim())}`);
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
        router.push(`/find?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
      },
      () => {
        setLocating(false);
        setError("Couldn't get your location — try entering an address instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="mt-4">
      <form onSubmit={submit} className="flex flex-wrap gap-2.5">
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
      {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}
    </div>
  );
}
