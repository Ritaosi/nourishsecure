import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { progressToNextTier, TIER_LABELS, TIER_EMOJI } from "@/lib/points";
import { REWARD_CATALOG } from "@/lib/rewards";
import { redeemAction } from "@/app/(app)/rewards/actions";
import type { RewardKey } from "@/lib/database.types";
import { CartIcon, HeartIcon, BusIcon, LeafIcon, TrophyIcon, CheckIcon, AlertIcon } from "@/components/icons";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

export const metadata = { title: "Rewards & points" };

const REWARD_ICON = { cart: CartIcon, heart: HeartIcon, bus: BusIcon, leaf: LeafIcon } as const;

const EARN_WAYS = [
  { label: "Post a donation", points: "+50", live: true },
  { label: "Volunteer a shift", points: "+80", live: false },
  { label: "Refer a friend", points: "+40", live: false },
  { label: "Finish a lesson", points: "+20", live: false },
];

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redeemed?: string }>;
}) {
  const { error, redeemed } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: { points: number; tier: string; full_name: string | null } | null = null;
  let donationCount = 0;
  if (user) {
    const [{ data: p }, { count }] = await Promise.all([
      supabase.from("profiles").select("points, tier, full_name").eq("id", user.id).single(),
      supabase.from("donations").select("*", { count: "exact", head: true }).eq("donor_id", user.id),
    ]);
    profile = p;
    donationCount = count ?? 0;
  }

  const { data: leaderboard } = await supabase
    .from("donor_leaderboard")
    .select("*")
    .order("points", { ascending: false })
    .limit(8);

  const points = profile?.points ?? 0;
  const { next, pctToNext, pointsToNext } = progressToNextTier(points);
  const currentTierKey = (profile?.tier ?? "sprout") as keyof typeof TIER_LABELS;

  const badges = [
    { key: "sprout", label: "Signed up", on: Boolean(profile) },
    { key: "first_donation", label: "First donation", on: donationCount > 0 },
    { key: "grower", label: "Reached Grower", on: points >= 800 },
    { key: "harvester", label: "Reached Harvester", on: points >= 2000 },
  ];

  return (
    <section className="px-5 py-7 sm:px-7 lg:px-8">
      {redeemed && (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 text-[13px] text-[#cfe7d6]">
          <CheckIcon className="h-[1.1em] w-[1.1em]" /> Redeemed: {redeemed}. We&apos;ll follow up by email.
        </p>
      )}
      {error && (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          <AlertIcon className="h-[1.1em] w-[1.1em]" /> {error}
        </p>
      )}

      <div className="mb-5 flex flex-col gap-4 lg:flex-row">
        <div className="flex-1 rounded-brand border border-accent-line bg-gradient-to-b from-accent-soft to-transparent p-6">
          {!user ? (
            <div>
              <h3 className="mb-1 text-[19px]">Sign in to track your points</h3>
              <p className="mb-4 text-sm text-text">Donate food or redeem rewards once you have an account.</p>
              <Link href="/sign-in?next=/rewards" className="text-sm font-semibold text-accent">
                Sign in →
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs tracking-[0.06em] text-muted uppercase">Your points</div>
                  <div className="font-display text-[40px] leading-none font-bold text-ink">{points.toLocaleString()}</div>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-[26px] shadow-[inset_0_0_0_1px_var(--accent-line)]">
                    {TIER_EMOJI[currentTierKey]}
                  </div>
                  <div className="text-[13px] font-semibold text-[#cbeed3]">{TIER_LABELS[currentTierKey]}</div>
                </div>
              </div>
              <div className="mt-4.5">
                <div className="mb-1 flex justify-between text-[12.5px] text-text">
                  <span>{points.toLocaleString()} pts</span>
                  <span className="text-muted">{next ? `${TIER_LABELS[next]} at ${pointsToNext + points} pts` : "Top tier reached"}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pctToNext}%` }} />
                </div>
              </div>
            </>
          )}
        </div>

        <Card className="w-full p-5 lg:w-[290px] lg:shrink-0">
          <h4 className="mb-1.5 text-[15px]">Ways to earn</h4>
          {EARN_WAYS.map((w) => (
            <div key={w.label} className="flex items-center justify-between border-t border-line py-2.5 first:border-t-0">
              <span className="text-[13.5px] text-[#d5e2d9]">
                {w.label}
                {!w.live && <span className="ml-1.5 text-[11px] text-muted">(coming soon)</span>}
              </span>
              <span className="font-display font-bold text-accent">{w.points}</span>
            </div>
          ))}
        </Card>
      </div>

      <h2 className="mb-4 text-[20px]">Redeem points</h2>
      <div className="mb-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(REWARD_CATALOG).map(([rawKey, reward]) => {
            const key = rawKey as RewardKey;
            const Icon = REWARD_ICON[reward.icon as keyof typeof REWARD_ICON];
            const canAfford = reward.points ? points >= reward.points : points > 0;
            return (
              <Card key={key} className="overflow-hidden">
                <div className="grid h-24 place-items-center border-b border-line bg-accent-soft text-[28px] text-accent">
                  <Icon className="h-[1.4em] w-[1.4em]" />
                </div>
                <form action={redeemAction} className="p-3.5">
                  <input type="hidden" name="reward_key" value={key} />
                  <div className="mb-2.5 text-sm font-semibold text-[#e7ede8]">{reward.label}</div>
                  {reward.points ? (
                    <div className="mb-2.5 inline-flex h-7 items-center rounded-2xl border border-accent-line bg-accent-soft px-3.5 text-xs text-[#c9edd2]">
                      {reward.points} pts
                    </div>
                  ) : (
                    <Input
                      name="custom_points"
                      type="number"
                      min={50}
                      step={10}
                      placeholder="Points to gift"
                      className="mb-2.5 h-9 text-xs"
                    />
                  )}
                  <Button type="submit" size="sm" block disabled={!user || !canAfford}>
                    {!user ? "Sign in to redeem" : canAfford ? "Redeem" : "Not enough points"}
                  </Button>
                </form>
              </Card>
            );
          })}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        <Card className="min-w-0 flex-1 p-5">
          <h4 className="mb-3 flex items-center gap-2 text-[15px]">
            <TrophyIcon className="h-[1.1em] w-[1.1em] text-accent" /> Leaderboard
          </h4>
          {(leaderboard ?? []).filter((r) => r.points > 0).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No points on the board yet — donate to be first.</p>
          ) : (
            (leaderboard ?? [])
              .filter((r) => r.points > 0)
              .map((r, i) => (
                <div
                  key={r.id}
                  className={`flex items-center gap-3 border-t border-line py-2.5 first:border-t-0 ${
                    user && r.id === user.id ? "-mx-2 rounded-xl bg-accent-soft px-2" : ""
                  }`}
                >
                  <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] bg-accent-soft text-xs font-bold text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[#d9e3dc]">
                    {user && r.id === user.id ? "You" : r.full_name}
                  </span>
                  <span className="font-display font-semibold text-accent">{r.points.toLocaleString()}</span>
                </div>
              ))
          )}
        </Card>
        <Card className="w-full p-5 lg:w-[260px] lg:shrink-0">
          <h4 className="mb-3.5 text-[15px]">Badges earned</h4>
          <div className="flex flex-wrap gap-3">
            {badges.map((b) => (
              <div
                key={b.key}
                title={b.label}
                className={`grid h-12 w-12 place-items-center rounded-full border text-xl ${
                  b.on ? "border-accent-line bg-accent-soft" : "border-border bg-surface-2 text-[#5f7167]"
                }`}
              >
                {b.on ? "🌱" : "•"}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
