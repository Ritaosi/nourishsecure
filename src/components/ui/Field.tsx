import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";

const inputBase =
  "h-12 w-full rounded-brand border border-border bg-surface-2 px-4 text-sm text-[#dfe7e0] placeholder:text-[#93a397] outline-none focus:border-accent-line";

export function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-[12.5px] font-semibold text-[#aebbb1]">{children}</label>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`min-h-[96px] w-full rounded-brand border border-border bg-surface-2 p-4 text-sm text-[#dfe7e0] placeholder:text-[#93a397] outline-none focus:border-accent-line ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label>
        <span id={htmlFor ? `${htmlFor}-label` : undefined}>{label}</span>
      </Label>
      {children}
    </div>
  );
}
