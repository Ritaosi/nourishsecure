"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { REWARD_CATALOG } from "@/lib/rewards";
import type { RewardKey } from "@/lib/database.types";

export async function redeemAction(formData: FormData) {
  const rewardKey = String(formData.get("reward_key") ?? "") as RewardKey;
  const catalogEntry = REWARD_CATALOG[rewardKey];
  if (!catalogEntry) {
    redirect("/rewards?error=" + encodeURIComponent("Unknown reward."));
  }

  const customAmount = parseInt(String(formData.get("custom_points") ?? ""), 10);
  const pointsSpent = catalogEntry.points ?? (Number.isFinite(customAmount) ? customAmount : 0);

  if (!pointsSpent || pointsSpent <= 0) {
    redirect("/rewards?error=" + encodeURIComponent("Enter how many points you'd like to gift."));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in?next=/rewards");
  }

  const { error } = await supabase.from("redemptions").insert({
    user_id: user.id,
    reward_key: rewardKey,
    reward_label: catalogEntry.label,
    points_spent: pointsSpent,
  });

  if (error) {
    const message = error.message.includes("Insufficient points")
      ? "You don't have enough points for that yet."
      : error.message;
    redirect("/rewards?error=" + encodeURIComponent(message));
  }

  redirect("/rewards?redeemed=" + encodeURIComponent(catalogEntry.label));
}
