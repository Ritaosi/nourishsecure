"use client";

import { useMemo, useRef, useState } from "react";

interface Point {
  label: string;
  value: number;
}

const W = 560;
const H = 200;
const PAD_L = 44;
const PAD_R = 12;
const PAD_T = 16;
const PAD_B = 28;

export function TrendChart({ data, unit = "lbs" }: { data: Point[]; unit?: string }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const { linePoints, areaPoints, xFor, yFor, ticks } = useMemo(() => {
    const max = Math.max(1, ...data.map((d) => d.value));
    const niceMax = Math.ceil(max / 4) * 4 || 4;
    const innerW = W - PAD_L - PAD_R;
    const innerH = H - PAD_T - PAD_B;

    const xFor = (i: number) => PAD_L + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const yFor = (v: number) => PAD_T + innerH - (v / niceMax) * innerH;

    const line = data.map((d, i) => `${xFor(i)},${yFor(d.value)}`).join(" ");
    const area = `${PAD_L},${PAD_T + innerH} ${line} ${xFor(data.length - 1)},${PAD_T + innerH}`;
    const ticks = [0, niceMax / 2, niceMax];

    return { linePoints: line, areaPoints: area, xFor, yFor, ticks };
  }, [data]);

  function handleMove(e: React.MouseEvent<SVGRectElement>) {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = W / rect.width;
    const mouseX = (e.clientX - rect.left) * scaleX;
    let nearest = 0;
    let best = Infinity;
    data.forEach((_, i) => {
      const d = Math.abs(xFor(i) - mouseX);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    setHoverIdx(nearest);
  }

  const last = data.length - 1;

  return (
    <div className="relative w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-[170px] w-full"
        role="img"
        aria-label={`Weekly ${unit} rescued trend, ${data.length} weeks, ending at ${data[last]?.value ?? 0} ${unit}`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD_L}
              x2={W - PAD_R}
              y1={yFor(t)}
              y2={yFor(t)}
              stroke="rgba(255,255,255,.08)"
              strokeWidth={1}
            />
            <text x={PAD_L - 8} y={yFor(t) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">
              {t.toLocaleString()}
            </text>
          </g>
        ))}

        <polygon points={areaPoints} fill="var(--accent)" opacity={0.1} />
        <polyline points={linePoints} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {data.map((d, i) => {
          if (i !== last && i !== hoverIdx) return null;
          return (
            <circle
              key={i}
              cx={xFor(i)}
              cy={yFor(d.value)}
              r={4}
              fill="var(--accent)"
              stroke="var(--surface)"
              strokeWidth={2}
            />
          );
        })}

        {data[last] && (
          <text x={xFor(last)} y={yFor(data[last].value) - 10} textAnchor="end" fontSize="11" fontWeight={600} fill="var(--ink)">
            {data[last].value.toLocaleString()} {unit}
          </text>
        )}

        {hoverIdx != null && (
          <line
            x1={xFor(hoverIdx)}
            x2={xFor(hoverIdx)}
            y1={PAD_T}
            y2={H - PAD_B}
            stroke="rgba(255,255,255,.18)"
            strokeWidth={1}
          />
        )}

        <rect
          x={PAD_L}
          y={PAD_T}
          width={W - PAD_L - PAD_R}
          height={H - PAD_T - PAD_B}
          fill="transparent"
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverIdx(null)}
        />
      </svg>

      {hoverIdx != null && data[hoverIdx] && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-[11px] whitespace-nowrap text-ink shadow-lg"
          style={{ left: `${(xFor(hoverIdx) / W) * 100}%` }}
        >
          <div className="text-muted">{data[hoverIdx].label}</div>
          <div className="font-semibold">
            {data[hoverIdx].value.toLocaleString()} {unit}
          </div>
        </div>
      )}
    </div>
  );
}
