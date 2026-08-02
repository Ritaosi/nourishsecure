import { RECIPES } from "@/lib/recipes";
import { LearnClient } from "@/components/learn/LearnClient";

export const metadata = { title: "Nutrition & meals" };

export default function LearnPage() {
  return (
    <section className="px-5 py-7 sm:px-7 lg:px-8">
      <h2 className="text-[clamp(20px,2.3vw,25px)]">Nutrition you can cook</h2>
      <p className="mt-1.5 mb-6 max-w-[60ch] text-[15px] leading-[1.62] text-text">
        Low-cost meals and short lessons built around what&apos;s in season and what you just picked up.
      </p>
      <LearnClient recipes={RECIPES} />
    </section>
  );
}
