export function Tag({ children, filled = false }: { children: React.ReactNode; filled?: boolean }) {
  return (
    <span
      className={
        filled
          ? "inline-flex h-7 items-center rounded-2xl border border-accent-line bg-accent-soft px-3.5 text-xs text-[#c9edd2]"
          : "inline-flex h-7 items-center rounded-2xl border border-border px-3.5 text-xs text-[#b4c6ba]"
      }
    >
      {children}
    </span>
  );
}

export function Chip({
  children,
  active = false,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={
        active
          ? "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-transparent bg-accent px-4 text-sm font-semibold text-accent-ink"
          : "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-border bg-transparent px-4 text-sm text-text hover:border-white/24"
      }
    >
      {children}
    </button>
  );
}
