/**
 * Band: one horizontal section of a Field Ledger page (phase 2 SPEC section 1).
 *
 * - `type` (1 to 7) is written to `data-band` for the website standard checker: no two adjacent bands share a type,
 *   and the last band before the footer is type 7.
 * - Grid: 1200 px content, 16 / 32 px side padding at 375 / 768; 48 / 64 / 96 px band padding; a 1 px `line` rule
 *   between bands; no shadow, no card.
 * - The rail (`number`, `label`, mono 12 caps) sits in a 180 px left column from 1280 px and above the heading below.
 * - Renders `<section aria-labelledby>` pointing at the band's heading when it has one.
 */
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import { BandHeading } from "./BandHeading";

export type BandType = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Ground = "paper" | "white" | "night" | "paper2";

export const GROUND: Record<Ground, string> = {
  paper: "bg-paper text-body",
  white: "bg-white text-body",
  night: "bg-night text-on-night",
  paper2: "bg-paper-2 text-body",
};

export function BandRail({ number, label, onNight }: { number?: string; label?: string; onNight?: boolean }) {
  if (!number && !label) return null;
  return (
    <p
      className={cn(
        "mb-2 font-mono text-xs uppercase tracking-[0.04em] xl:mb-0 xl:pt-2",
        onNight ? "text-on-night-muted" : "text-caption",
      )}
    >
      {number && <span className="mr-3 xl:mr-0 xl:block">{number}</span>}
      {label}
    </p>
  );
}

export function Band({
  type,
  id,
  ground = "paper",
  number,
  label,
  title,
  lead,
  headingAs = "h2",
  ariaLabel,
  className,
  innerClassName,
  children,
}: {
  type: BandType;
  id?: string;
  ground?: Ground;
  /** Two-digit section number for the rail, e.g. "02". */
  number?: string;
  /** Rail label, mono caps, e.g. "How it works". Replaces the old eyebrow over the H2. */
  label?: string;
  title?: ReactNode;
  lead?: ReactNode;
  headingAs?: "h1" | "h2";
  /** Name for a band without a visible heading. */
  ariaLabel?: string;
  className?: string;
  innerClassName?: string;
  children?: ReactNode;
}) {
  const headingId = useId();
  const onNight = ground === "night";
  const hasRail = !!(number || label);
  return (
    <section
      id={id}
      data-band={type}
      aria-labelledby={title ? headingId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      className={cn("border-t border-line py-12 md:py-16 lg:py-24", GROUND[ground], className)}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-[75rem] px-4 md:px-8 xl:px-0",
          hasRail && "xl:grid xl:grid-cols-[180px_minmax(0,1fr)] xl:gap-6",
          innerClassName,
        )}
      >
        {hasRail && <BandRail number={number} label={label} onNight={onNight} />}
        <div className="min-w-0">
          {title && <BandHeading id={headingId} as={headingAs} title={title} lead={lead} onNight={onNight} />}
          {children && <div className={title ? "mt-8 md:mt-10 lg:mt-12" : undefined}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
