import Image from "next/image";
import { PinIcon, ClockIcon } from "@/components/icons";
import { Tag } from "@/components/ui/Tag";
import { formatMiles } from "@/lib/geo";
import type { LocationWithDistance } from "@/lib/locations";

const CATEGORY_LABEL: Record<string, string> = {
  pantry: "Food pantry",
  market: "Fresh market",
  kitchen: "Community kitchen",
  garden: "Community garden",
};

export function LocationCard({ location, rank }: { location: LocationWithDistance; rank: number }) {
  const mapsHref = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;

  return (
    <div className="flex gap-4 rounded-brand border border-border bg-surface p-[18px]">
      {location.image_url && (
        <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl border border-white/8">
          <Image src={location.image_url} alt="" fill sizes="88px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-[17px]">
            <span className="mr-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1 text-[11px] font-bold text-accent">
              {rank}
            </span>
            {location.name}
          </h4>
          {location.distanceMi != null && (
            <div className="whitespace-nowrap text-right font-display text-[19px] font-semibold text-accent">
              {formatMiles(location.distanceMi)}
            </div>
          )}
        </div>
        <div className="mt-1 text-[13px] text-muted">{CATEGORY_LABEL[location.category] ?? location.category}</div>
        <div className="mt-2 flex flex-col gap-1 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">
            <PinIcon className="h-[1em] w-[1em] text-[#6f8478]" /> {location.address}
          </span>
          {location.hours && (
            <span className="flex items-center gap-1.5">
              <ClockIcon className="h-[1em] w-[1em] text-[#6f8478]" /> {location.hours}
            </span>
          )}
        </div>
        {location.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {location.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[38px] items-center gap-2 rounded-xl bg-accent px-[15px] text-[13px] font-semibold text-accent-ink hover:bg-[#b9e2c3]"
          >
            <PinIcon className="h-[1em] w-[1em]" /> Directions
          </a>
          {location.phone && (
            <a
              href={`tel:${location.phone}`}
              className="inline-flex h-[38px] items-center rounded-xl border border-border px-[15px] text-[13px] text-ink hover:border-white/24"
            >
              Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
