"use client";

import { useState } from "react";

interface Bar {
  label: string;
  value: number;
}

export function CategoryBars({ data, unit = "lbs" }: { data: Bar[]; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="flex items-end gap-3 pt-2.5" style={{ height: 170 }}>
      {data.map((d, i) => {
        const pct = Math.max(2, (d.value / max) * 100);
        const active = hover === i;
        return (
          <div
            key={d.label}
            className="flex flex-1 flex-col items-center gap-2"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <div className="relative flex h-[132px] w-full max-w-6 items-end justify-center">
              {active && (
                <div className="pointer-events-none absolute -top-7 z-10 rounded-lg border border-border bg-bg px-2 py-1 text-[11px] whitespace-nowrap text-ink shadow-lg">
                  {d.value.toLocaleString()} {unit}
                </div>
              )}
              <div
                className="w-full max-w-6 rounded-t-[4px] transition-[opacity]"
                style={{
                  height: `${pct}%`,
                  background: "var(--accent)",
                  opacity: active ? 1 : 0.82,
                }}
              />
            </div>
            <span className="text-center text-[10.5px] text-muted capitalize">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
