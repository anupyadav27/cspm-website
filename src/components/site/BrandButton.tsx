import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = {
  to?: string;
  href?: string;
  children: ReactNode;
  /** Query string for `to` — e.g. { product: "security" } on a demo link. */
  search?: Record<string, string>;
  /** `onDark`: outline button for dark bands. */
  variant?: "primary" | "secondary" | "ghost" | "onDark";
  size?: "md" | "lg";
  className?: string;
};

export function BrandButton({ to, href, search, children, variant = "primary", size = "md", className }: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-sm transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand/40";
  const sizes = { md: "px-4 py-2.5 text-sm", lg: "px-5 py-3 text-[15px]" };
  const variants = {
    primary:
      "bg-brand text-white  hover:bg-brand-hover",
    secondary:
      "bg-white text-ink border border-line hover:bg-paper-2 hover:border-line-strong",
    ghost: "text-body hover:text-brand",
    onDark:
      "text-white border border-white/25 hover:bg-white/[0.06] focus:ring-offset-ink",
  };
  const cls = cn(base, sizes[size], variants[variant], className);
  if (href) return <a href={href} className={cls}>{children}</a>;
  return (
    <Link to={to ?? "/"} search={search as never} className={cls}>
      {children}
    </Link>
  );
}
