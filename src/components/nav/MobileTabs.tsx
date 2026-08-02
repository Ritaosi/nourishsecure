"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, SearchIcon, PlusIcon, BowlIcon, TrophyIcon } from "@/components/icons";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/find", label: "Find", Icon: SearchIcon },
  { href: "/donate", label: "Donate", Icon: PlusIcon },
  { href: "/learn", label: "Learn", Icon: BowlIcon },
  { href: "/rewards", label: "Rewards", Icon: TrophyIcon },
];

export function MobileTabs() {
  const pathname = usePathname();

  return (
    <nav className="sticky bottom-0 z-30 flex border-t border-line bg-[#0b160f] md:hidden">
      {TABS.map(({ href, label, Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center gap-1 py-[9px] pb-[11px] text-[10px] ${
              active ? "text-accent" : "text-muted"
            }`}
          >
            <Icon className="h-[1.3em] w-[1.3em]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
