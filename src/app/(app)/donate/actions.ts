"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { geocodeAddress } from "@/lib/geo";
import type { Category } from "@/lib/database.types";

const VALID_CATEGORIES: Category[] = ["produce", "bakery", "dairy", "prepared", "pantry", "other"];

export async function createDonationAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in?next=/donate");
  }

  const foodType = String(formData.get("food_type") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "other");
  const category = VALID_CATEGORIES.includes(categoryRaw as Category) ? (categoryRaw as Category) : "other";
  const quantityLabel = String(formData.get("quantity_label") ?? "").trim();
  const quantityLbs = parseFloat(String(formData.get("quantity_lbs") ?? "0")) || 0;
  const bestBefore = String(formData.get("best_before") ?? "") || null;
  const pickupStart = String(formData.get("pickup_window_start") ?? "") || null;
  const pickupEnd = String(formData.get("pickup_window_end") ?? "") || null;
  const pickupAddress = String(formData.get("pickup_address") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const photoUrl = String(formData.get("photo_url") ?? "").trim() || null;
  const safetyChecked = formData.getAll("safety").length >= 3;

  if (!foodType || !quantityLabel || !pickupAddress) {
    redirect("/donate?error=" + encodeURIComponent("Food type, quantity, and pickup address are required."));
  }

  const point = await geocodeAddress(pickupAddress).catch(() => null);

  const { error } = await supabase.from("donations").insert({
    donor_id: user.id,
    food_type: foodType,
    category,
    quantity_label: quantityLabel,
    quantity_lbs: quantityLbs,
    best_before: bestBefore,
    pickup_window_start: pickupStart,
    pickup_window_end: pickupEnd,
    pickup_address: pickupAddress,
    pickup_lat: point?.lat ?? null,
    pickup_lng: point?.lng ?? null,
    notes,
    photo_url: photoUrl,
    safety_checked: safetyChecked,
  });

  if (error) {
    redirect("/donate?error=" + encodeURIComponent(error.message));
  }

  redirect("/donate?success=1");
}
