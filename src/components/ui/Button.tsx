import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost";
type Size = "md" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-[#b9e2c3]",
  ghost: "bg-transparent border border-border text-ink hover:border-white/24",
};

const sizeClasses: Record<Size, string> = {
  md: "h-[46px] px-[22px] text-sm rounded-2xl",
  sm: "h-[38px] px-[15px] text-[13px] rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", block, className = "", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={[
        "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[transform,background,border-color] active:translate-y-px cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        block ? "flex w-full" : "",
        className,
      ].join(" ")}
      {...props}
    />
  );
});
