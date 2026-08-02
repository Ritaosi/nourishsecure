"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ClockIcon, LeafIcon } from "@/components/icons";
import { Chip, Tag } from "@/components/ui/Tag";
import { Card } from "@/components/ui/Card";
import { PantryToPlate } from "@/components/learn/PantryToPlate";
import type { Recipe } from "@/lib/recipes";

export function LearnClient({ recipes }: { recipes: Recipe[] }) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<Recipe[] | null>(null);

  const allTags = useMemo(() => Array.from(new Set(recipes.flatMap((r) => r.tags))).sort(), [recipes]);

  const shown = useMemo(() => {
    const base = suggested ?? recipes;
    if (!activeTag) return base;
    return base.filter((r) => r.tags.includes(activeTag));
  }, [recipes, suggested, activeTag]);

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap gap-2">
          <Chip active={!activeTag} onClick={() => setActiveTag(null)}>
            All
          </Chip>
          {allTags.map((t) => (
            <Chip key={t} active={activeTag === t} onClick={() => setActiveTag(activeTag === t ? null : t)}>
              {t}
            </Chip>
          ))}
        </div>

        {suggested && (
          <p className="mb-4 flex items-center gap-2 text-[13px] text-accent">
            <LeafIcon className="h-[1em] w-[1em]" /> Showing matches from your pantry items.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {shown.map((r) => (
            <Card key={r.slug} className="overflow-hidden">
              <div className="relative h-[130px] w-full border-b border-line">
                <Image src={r.image} alt="" fill sizes="(min-width: 640px) 320px, 90vw" className="object-cover" />
              </div>
              <div className="p-3.5">
                <h4 className="mb-2 text-[15px]">{r.title}</h4>
                <div className="mb-2.5 flex gap-3 text-[12.5px] text-muted">
                  <span className="flex items-center gap-1">
                    <ClockIcon className="h-[1em] w-[1em]" /> {r.minutes} min
                  </span>
                  <span>{r.costLabel}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.tags.map((t) => (
                    <Tag key={t} filled={t === activeTag}>
                      {t}
                    </Tag>
                  ))}
                </div>
              </div>
            </Card>
          ))}
          {shown.length === 0 && (
            <div className="col-span-full rounded-brand border border-border bg-surface p-8 text-center text-sm text-muted">
              No recipes match that filter yet.
            </div>
          )}
        </div>
      </div>

      <div className="flex w-full flex-col gap-4 lg:w-[290px] lg:shrink-0">
        <PantryToPlate onResults={setSuggested} />
        <Card className="p-[18px]">
          <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#cbeed3]">
            <LeafIcon className="h-[1em] w-[1em]" /> This week&apos;s tip
          </div>
          <p className="m-0 text-[13px] leading-[1.55] text-text">
            Wilting greens? Blanch and freeze them flat — they drop straight into soups and stir-fries for weeks.
          </p>
        </Card>
      </div>
    </div>
  );
}
