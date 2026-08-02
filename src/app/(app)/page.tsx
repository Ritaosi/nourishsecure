import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { ArrowIcon, RerouteIcon, BowlIcon, ChartIcon } from "@/components/icons";
import { QuickLocationSearch } from "@/components/find/QuickLocationSearch";

async function getStats() {
  const supabase = await createClient();
  const [{ data: stats }, { count: locationCount }] = await Promise.all([
    supabase.from("impact_stats").select("*").single(),
    supabase.from("locations").select("*", { count: "exact", head: true }),
  ]);
  return {
    mealsRedirected: stats?.meals_redirected ?? 0,
    poundsRescued: stats?.pounds_rescued ?? 0,
    activeDonors: stats?.active_donors ?? 0,
    locationCount: locationCount ?? 0,
  };
}

export default async function HomePage() {
  const stats = await getStats();

  const statline = [
    { label: "Meals redirected", value: stats.mealsRedirected.toLocaleString() },
    { label: "Pounds of food rescued", value: stats.poundsRescued.toLocaleString() },
    { label: "Verified food locations", value: stats.locationCount.toLocaleString() },
    { label: "Active donors", value: stats.activeDonors.toLocaleString() },
  ];

  const features = [
    {
      Icon: RerouteIcon,
      title: "Surplus, rerouted",
      body: "Donors log extra food in seconds; students and community orgs claim it before it ever goes to waste.",
    },
    {
      Icon: BowlIcon,
      title: "Nutrition you can cook",
      body: "Low-cost meal ideas built around what's in season and what you just picked up.",
    },
    {
      Icon: ChartIcon,
      title: "Impact you can audit",
      body: "Every pickup rolls into a public dashboard of meals, pounds and donors — nothing hidden.",
    },
  ];

  return (
    <>
      <section className="flex flex-col gap-9 px-5 pt-10 pb-4 sm:px-7 lg:flex-row lg:px-8 lg:pt-14">
        <div className="flex flex-1 flex-col justify-center lg:flex-[1.05]">
          <span className="inline-flex w-fit items-center rounded-[20px] border border-border px-[15px] py-[7px] text-[11px] font-medium tracking-[0.14em] text-[#c8d4cc] uppercase">
            Food security network
          </span>
          <h1 className="my-5 max-w-[13ch] font-display text-[clamp(32px,5vw,58px)] leading-[1.03] text-ink">
            Good food already exists. We just move it to the right table.
          </h1>
          <p className="max-w-[54ch] text-[15px] leading-[1.62] text-text sm:text-[17px]">
            NourishSecure links surplus from kitchens, farms and grocers to students and community
            organizations — then maps the pantries, markets and gardens closest to you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/find"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-2xl bg-accent px-[22px] text-sm font-semibold text-accent-ink hover:bg-[#b9e2c3]"
            >
              Find food near me <ArrowIcon className="h-[1.1em] w-[1.1em]" />
            </Link>
            <Link
              href="/impact"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-2xl border border-border px-[22px] text-sm font-semibold text-ink hover:border-white/24"
            >
              See community impact
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-8 border-t border-line pt-6">
            {statline.map((s) => (
              <div key={s.label}>
                <div className="text-[10.5px] tracking-[0.09em] text-muted uppercase">{s.label}</div>
                <div className="mt-1.5 font-display text-[clamp(24px,3.5vw,32px)] font-semibold text-ink">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-1">
          <div className="relative aspect-[6/7] w-full overflow-hidden rounded-[22px] border border-white/6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]">
            <Image
              src="https://picsum.photos/seed/nourishsecure-hero/900/1050"
              alt="Volunteers sorting donated produce and bread into crates"
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-5 my-10 rounded-[22px] border border-border bg-gradient-to-b from-white/[0.02] to-transparent p-6 sm:mx-7 sm:p-8 lg:mx-8">
        <h2 className="text-[clamp(20px,2.3vw,25px)]">Healthy food near you</h2>
        <p className="mt-1.5 max-w-[60ch] text-[15px] leading-[1.62] text-text">
          Enter a neighborhood, city, or ZIP and we&apos;ll sort pantries, markets and kitchens by
          distance — or let your browser share your location for the most accurate results.
        </p>
        <QuickLocationSearch />
      </section>

      <section className="grid grid-cols-1 gap-5 px-5 pt-2 pb-14 sm:px-7 md:grid-cols-3 lg:px-8">
        {features.map((f) => (
          <div key={f.title} className="rounded-[18px] border border-border bg-surface p-6">
            <div className="grid h-[46px] w-[46px] place-items-center rounded-[13px] bg-accent-soft text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
              <f.Icon className="h-[1.3em] w-[1.3em]" />
            </div>
            <h3 className="mt-4.5 mb-2 text-xl">{f.title}</h3>
            <p className="m-0 text-sm leading-[1.6] text-text">{f.body}</p>
          </div>
        ))}
      </section>
    </>
  );
}
