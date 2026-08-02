import type { RewardKey } from "@/lib/database.types";

export const REWARD_CATALOG: Record<RewardKey, { label: string; points: number | null; icon: string }> = {
  grocery_voucher: { label: "Grocery voucher", points: 500, icon: "cart" },
  produce_box: { label: "Produce box", points: 350, icon: "heart" },
  transit_pass: { label: "Transit pass", points: 400, icon: "bus" },
  gift_family: { label: "Gift to a family", points: null, icon: "leaf" },
};
