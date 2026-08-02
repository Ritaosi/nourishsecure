import Link from "next/link";
import { LeafIcon } from "@/components/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg bg-[radial-gradient(1100px_520px_at_82%_-6%,rgba(120,180,140,0.16),transparent_62%)] px-5 py-12">
      <div className="w-full max-w-[400px]">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5 font-display text-lg font-bold text-ink">
          <span className="grid h-[30px] w-[30px] place-items-center rounded-[9px] bg-accent-soft text-accent shadow-[inset_0_0_0_1px_var(--accent-line)]">
            <LeafIcon />
          </span>
          NourishSecure
        </Link>
        {children}
      </div>
    </div>
  );
}
