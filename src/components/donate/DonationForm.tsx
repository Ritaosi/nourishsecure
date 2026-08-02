"use client";

import { useState } from "react";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { LeafIcon } from "@/components/icons";
import { createDonationAction } from "@/app/(app)/donate/actions";

const CHECKLIST = [
  { key: "temp", label: "Stored at a safe temperature" },
  { key: "date", label: "Within best-before date" },
  { key: "sealed", label: "Sealed or covered" },
];

export function DonationForm() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const allChecked = CHECKLIST.every((c) => checked[c.key]);

  return (
    <form action={createDonationAction} className="flex flex-col gap-6 lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Field label="Food type" htmlFor="food_type">
          <Input id="food_type" name="food_type" required placeholder="e.g. Bakery items, produce, prepared meals" />
        </Field>
        <div className="flex flex-wrap gap-4">
          <div className="min-w-[160px] flex-1">
            <Field label="Quantity" htmlFor="quantity_label">
              <Input id="quantity_label" name="quantity_label" required placeholder="e.g. 12 servings or 20 lbs" />
            </Field>
          </div>
          <div className="min-w-[160px] flex-1">
            <Field label="Weight (lbs, for impact tracking)" htmlFor="quantity_lbs">
              <Input id="quantity_lbs" name="quantity_lbs" type="number" min={0} step="0.1" placeholder="e.g. 15" />
            </Field>
          </div>
        </div>
        <div className="min-w-[160px] flex-1">
          <Field label="Category" htmlFor="category">
            <Select id="category" name="category" defaultValue="other">
              <option value="produce">Produce</option>
              <option value="bakery">Bakery</option>
              <option value="dairy">Dairy</option>
              <option value="prepared">Prepared meals</option>
              <option value="pantry">Pantry / shelf-stable</option>
              <option value="other">Other</option>
            </Select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="min-w-[160px] flex-1">
            <Field label="Best before" htmlFor="best_before">
              <Input id="best_before" name="best_before" type="datetime-local" />
            </Field>
          </div>
          <div className="min-w-[160px] flex-1">
            <Field label="Pickup window start" htmlFor="pickup_window_start">
              <Input id="pickup_window_start" name="pickup_window_start" type="datetime-local" />
            </Field>
          </div>
          <div className="min-w-[160px] flex-1">
            <Field label="Pickup window end" htmlFor="pickup_window_end">
              <Input id="pickup_window_end" name="pickup_window_end" type="datetime-local" />
            </Field>
          </div>
        </div>
        <Field label="Photo URL (optional)" htmlFor="photo_url">
          <Input id="photo_url" name="photo_url" type="url" placeholder="https://…" />
        </Field>
        <Field label="Notes for recipients" htmlFor="notes">
          <Textarea id="notes" name="notes" placeholder="Anything a volunteer should know before pickup" />
        </Field>
      </div>

      <div className="flex w-full flex-col gap-4 lg:w-[300px] lg:shrink-0">
        <Field label="Pickup location" htmlFor="pickup_address">
          <Input id="pickup_address" name="pickup_address" required placeholder="123 Baker St, Jackson, MS" />
        </Field>
        <p className="-mt-2 text-xs text-muted">We&apos;ll place this on the map automatically from the address.</p>

        <div className="rounded-brand border border-accent-line bg-accent-soft p-4">
          <div className="mb-2.5 text-[13px] font-bold text-[#cbeed3]">Food safety checklist</div>
          {CHECKLIST.map((c) => (
            <label key={c.key} className="mb-1.5 flex cursor-pointer items-center gap-2.5 text-[13px] text-[#d5e2d9]">
              <input
                type="checkbox"
                name="safety"
                value={c.key}
                checked={Boolean(checked[c.key])}
                onChange={(e) => setChecked((s) => ({ ...s, [c.key]: e.target.checked }))}
                className="h-4 w-4 accent-accent"
              />
              {c.label}
            </label>
          ))}
        </div>

        <Button type="submit" block disabled={!allChecked}>
          <LeafIcon className="h-[1em] w-[1em]" /> Post donation · +50 pts
        </Button>
        {!allChecked && <p className="text-center text-xs text-muted">Complete the safety checklist to post.</p>}
        <p className="text-center text-xs text-muted">Claimable by verified students &amp; orgs</p>
      </div>
    </form>
  );
}
