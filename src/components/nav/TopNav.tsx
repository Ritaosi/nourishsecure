"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LeafIcon, MoreIcon } from "@/components/icons";
import { signOutAction } from "@/app/(auth)/actions";

const LINKS = [
  { href: "/find", label: "Find food" },
  { href: "/learn", label: "Nutrition" },
  { href: "/impact", label: "Impact" },
  { href: "/rewards", label: "Rewards" },
];

export function TopNav({ session }: { session: { points: number; email: string } | null }) {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-3.5 border-b border-line px-5 py-4 sm:gap-4">
      <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold text-ink">
        <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-accent-soft text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
          <LeafIcon />
        </span>
        NourishSecure
      </Link>

      <nav className="ml-3 hidden flex-1 gap-1 md:flex">
        {LINKS.map((l) => {
          const active = pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={
                active
                  ? "rounded-[10px] bg-accent-soft px-3.5 py-2 text-[13.5px] text-[#dcefe1] shadow-[inset_0_0_0_1px_var(--accent-line)]"
                  : "rounded-[10px] px-3.5 py-2 text-[13.5px] text-text hover:text-ink"
              }
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden flex-1 md:block" />

      <div className="hidden items-center gap-3 md:flex">
        {session ? (
          <>
            <Link
              href="/rewards"
              className="rounded-2xl border border-accent-line bg-accent-soft px-3 py-1.5 text-[13px] font-semibold text-[#cfe7d6]"
            >
              {session.points.toLocaleString()} pts
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="h-[38px] rounded-xl border border-border px-[15px] text-[13px] text-ink hover:border-white/24"
              >
                Sign out
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/sign-in"
            className="h-[38px] rounded-xl border border-border px-[15px] text-[13px] leading-[38px] text-ink hover:border-white/24"
          >
            Sign in
          </Link>
        )}
        <Link
          href="/donate"
          className="inline-flex h-[38px] items-center rounded-xl bg-accent px-[15px] text-[13px] font-semibold text-accent-ink hover:bg-[#b9e2c3]"
        >
          Donate surplus
        </Link>
      </div>

      <span className="ml-auto text-[#cdd8d0] md:hidden">
        <MoreIcon className="h-[22px] w-[22px]" />
      </span>
    </div>
  );
}
