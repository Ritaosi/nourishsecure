"use client";

import { useState } from "react";
import { BowlIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { suggestRecipes, type Recipe } from "@/lib/recipes";

export function PantryToPlate({ onResults }: { onResults: (recipes: Recipe[] | null) => void }) {
  const [items, setItems] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    const val = draft.trim().toLowerCase();
    if (!val || items.includes(val)) return;
    setItems((s) => [...s, val]);
    setDraft("");
  }

  function removeItem(item: string) {
    setItems((s) => s.filter((i) => i !== item));
  }

  function suggest() {
    onResults(suggestRecipes(items));
  }

  function reset() {
    setItems([]);
    onResults(null);
  }

  return (
    <div className="rounded-brand border border-accent-line bg-gradient-to-b from-accent-soft to-transparent p-5">
      <div className="mb-2.5 flex items-center gap-2.5">
        <BowlIcon className="h-[1.1em] w-[1.1em] text-accent" />
        <span className="font-semibold text-[#cbeed3]">Pantry to plate</span>
      </div>
      <p className="mb-3 text-[13.5px] leading-[1.5] text-text">
        Got a bag from a pantry? Add what&apos;s in it and we&apos;ll rank recipes by best match.
      </p>
      <form onSubmit={addItem} className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="e.g. rice, beans, onion"
          className="bg-bg"
        />
        <Button type="submit" size="sm">
          Add
        </Button>
      </form>
      {items.length > 0 && (
        <div className="my-3 flex flex-wrap gap-2">
          {items.map((i) => (
            <button
              key={i}
              onClick={() => removeItem(i)}
              className="inline-flex h-7 items-center gap-1.5 rounded-2xl border border-accent-line bg-accent-soft px-3.5 text-xs text-[#c9edd2]"
            >
              {i} ×
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <Button onClick={suggest} block disabled={items.length === 0}>
          Suggest recipes
        </Button>
        {items.length > 0 && (
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
