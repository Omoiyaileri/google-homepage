import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "accent" | "outline" | "outline-light" | "ghost" | "ghost-light" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-200 select-none whitespace-nowrap disabled:opacity-55 aria-disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2";

const variants: Record<ButtonVariant, string> = {
  // White on Green Deep: 8.08:1
  primary: "bg-green-deep text-white hover:bg-willow focus-visible:outline-green-core",
  // Inked Willow on Green Wash: 8.97:1 — the main call to action on dark fields
  accent: "bg-green-wash text-willow hover:bg-white focus-visible:outline-green-wash",
  outline: "border-2 border-ink-900 text-ink-900 hover:bg-ink-900 hover:text-white focus-visible:outline-green-core",
  "outline-light": "border-2 border-white/70 text-white hover:border-white hover:bg-white hover:text-willow focus-visible:outline-green-wash",
  ghost: "text-green-deep hover:bg-green-wash/40 focus-visible:outline-green-core",
  "ghost-light": "text-white hover:bg-white/10 focus-visible:outline-green-wash",
  danger: "border-2 border-void text-void hover:bg-void hover:text-white focus-visible:outline-void",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 text-sm",
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-13 px-7 text-base",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type CommonProps = { variant?: ButtonVariant; size?: ButtonSize; className?: string; children: ReactNode; loading?: boolean };

export function Button({
  variant,
  size,
  className = "",
  loading,
  children,
  disabled,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass(variant, size, className)} {...rest}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className = "", children, ...rest }: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
