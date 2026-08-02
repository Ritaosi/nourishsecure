import { createClient } from "@/lib/supabase/server";
import { TrendChart } from "@/components/impact/TrendChart";
import { CategoryBars } from "@/components/impact/CategoryBars";
import { TrophyIcon, DownIcon } from "@/components/icons";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Community impact" };

const CATEGORY_LABEL: Record<string, string> = {
  produce: "Produce",
  bakery: "Bakery",
  dairy: "Dairy",
  prepared: "Prepared",
  pantry: "Pantry",
  other: "Other",
};

function weekLabel(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

async function getImpactData() {
  const supabase = await createClient();
  const [{ data: stats }, { data: byCategory }, { data: weekly }, { data: leaderboard }] = await Promise.all([
    supabase.from("impact_stats").select("*").single(),
    supabase.from("impact_by_category").select("*"),
    supabase.from("impact_weekly").select("*").order("week_start", { ascending: true }).limit(12),
    supabase.from("donor_leaderboard").select("*").order("points", { ascending: false }).limit(5),
  ]);

  return {
    stats: stats ?? { pounds_rescued: 0, meals_redirected: 0, co2e_avoided_kg: 0, active_donors: 0, donation_count: 0 },
    byCategory: byCategory ?? [],
    weekly: weekly ?? [],
    leaderboard: (leaderboard ?? []).filter((r) => r.points > 0 || r.pounds_donated > 0),
  };
}

export default async function ImpactPage() {
  const { stats, byCategory, weekly, leaderboard } = await getImpactData();

  const kpis = [
    { label: "Meals redirected", value: stats.meals_redirected },
    { label: "Pounds rescued", value: stats.pounds_rescued },
    { label: "Active donors", value: stats.active_donors },
    { label: "CO2e avoided (kg)", value: stats.co2e_avoided_kg },
  ];

  const trendData = weekly.map((w) => ({ label: weekLabel(w.week_start), value: Math.round(w.pounds) }));
  const barData = byCategory
    .map((c) => ({ label: CATEGORY_LABEL[c.category] ?? c.category, value: Math.round(c.pounds) }))
    .sort((a, b) => b.value - a.value);

  return (
    <section className="px-5 py-7 sm:px-7 lg:px-8">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[clamp(20px,2.3vw,25px)]">Community impact</h2>
        <a
          href="/api/impact/export"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3.5 text-[13px] text-ink hover:border-white/24"
        >
          <DownIcon className="h-[1em] w-[1em]" /> Export CSV
        </a>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-[18px]">
            <div className="font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink [font-variant-numeric:proportional-nums]">
              {k.value.toLocaleString()}
            </div>
            <div className="mt-1.5 text-[10.5px] tracking-[0.08em] text-muted uppercase">{k.label}</div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        <Card className="min-w-0 flex-1 p-5">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-[15px]">Food rescued over time</h4>
            <span className="text-[11px] text-muted">weekly · lbs</span>
          </div>
          {trendData.length > 0 ? (
            <TrendChart data={trendData} unit="lbs" />
          ) : (
            <p className="py-10 text-center text-sm text-muted">No donations logged yet — post one from the Donate page.</p>
          )}
        </Card>
        <Card className="w-full p-5 lg:w-[300px] lg:shrink-0">
          <h4 className="mb-1 text-[15px]">By category</h4>
          {barData.length > 0 ? (
            <CategoryBars data={barData} unit="lbs" />
          ) : (
            <p className="py-10 text-center text-sm text-muted">No category data yet.</p>
          )}
        </Card>
      </div>

      <div className="mt-5">
        <Card className="p-5">
          <h4 className="mb-3 flex items-center gap-2 text-[15px]">
            <TrophyIcon className="h-[1.1em] w-[1.1em] text-accent" /> Top donors
          </h4>
          {leaderboard.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No donors on the board yet — be the first.</p>
          ) : (
            <div>
              {leaderboard.map((r, i) => (
                <div key={r.id} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
                  <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] bg-accent-soft text-xs font-bold text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[#d9e3dc]">{r.full_name}</span>
                  <span className="font-display font-semibold text-accent [font-variant-numeric:tabular-nums]">
                    {Math.round(r.pounds_donated).toLocaleString()} lbs
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
