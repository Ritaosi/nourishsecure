import { createClient } from "@/lib/supabase/server";
import { DonationForm } from "@/components/donate/DonationForm";
import { CheckIcon, AlertIcon } from "@/components/icons";

export const metadata = { title: "Donate surplus food" };

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { success, error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myDonations } = user
    ? await supabase
        .from("donations")
        .select("*")
        .eq("donor_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5)
    : { data: null };

  return (
    <section className="px-5 py-7 sm:px-7 lg:px-8">
      <h2 className="text-[clamp(20px,2.3vw,25px)]">Donate surplus food</h2>
      <p className="mt-1.5 max-w-[60ch] text-[15px] leading-[1.62] text-text">
        List extra food for nearby students and organizations to claim.
      </p>

      {success && (
        <p className="mt-5 flex items-center gap-2 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 text-[13px] text-[#cfe7d6]">
          <CheckIcon className="h-[1.1em] w-[1.1em]" /> Donation posted — thank you! You earned 50 points.
        </p>
      )}
      {error && (
        <p className="mt-5 flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          <AlertIcon className="h-[1.1em] w-[1.1em]" /> {error}
        </p>
      )}

      <div className="mt-7">
        <DonationForm />
      </div>

      {myDonations && myDonations.length > 0 && (
        <div className="mt-10">
          <h3 className="mb-3 text-lg">Your recent donations</h3>
          <div className="flex flex-col gap-2.5">
            {myDonations.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-brand border border-border bg-surface px-4 py-3 text-sm"
              >
                <div>
                  <span className="text-ink">{d.food_type}</span>
                  <span className="ml-2 text-muted">{d.quantity_label}</span>
                </div>
                <span className="rounded-2xl border border-border px-3 py-1 text-xs text-text capitalize">
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
