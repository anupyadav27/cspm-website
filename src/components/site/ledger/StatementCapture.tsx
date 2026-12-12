/**
 * StatementCapture: band type 1, statement plus capture (phase 2 SPEC 1.3). Also every template's hero (`hero`).
 *
 * - Text 5 columns, capture 7 at 1024 and above; stacked below. Without a capture the text spans 8 columns.
 * - Hero: `as="h1"`, at most two buttons (one primary). The hero is compact at 375 (48 px top padding under the
 *   64 px header) so its CTA block ends above the consent strip (SPEC 1.3 and 5.2: at most 560 px from the top at
 *   375 x 667).
 * - Optional figures row: up to 4 values from product-facts in a ruled `<dl>` (value 28, label 14; 2 by 2 at 375).
 * - Captions under a capture: mono 12, "Real console, ..." or "Recreation, sample data".
 */
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import { BandRail, GROUND, type Ground } from "./Band";
import { BandHeading } from "./BandHeading";

export type Figure = { value: ReactNode; label: ReactNode };

export function FiguresRow({ figures, onNight }: { figures: Figure[]; onNight?: boolean }) {
  if (!figures.length) return null;
  return (
    <dl
      className={cn(
        "mt-10 grid grid-cols-2 border-t md:grid-cols-4",
        onNight ? "border-night-line" : "border-line",
      )}
    >
      {figures.slice(0, 4).map((f, i) => (
        <div key={i} className={cn("border-b py-4 pr-4", onNight ? "border-night-line" : "border-line")}>
          <dt className={cn("text-sm", onNight ? "text-on-night-muted" : "text-caption")}>{f.label}</dt>
          <dd className={cn("mt-1 font-display text-2xl font-medium tabular-nums", onNight ? "text-white" : "text-ink")}>
            {f.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StatementCapture({
  hero,
  id,
  ground = "paper",
  number,
  label,
  title,
  lead,
  actions,
  after,
  capture,
  caption,
  figures,
  className,
}: {
  hero?: boolean;
  id?: string;
  ground?: Ground;
  number?: string;
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons, then an optional text link. */
  actions?: ReactNode;
  /** Anything under the actions in the text column (trust line, chips). */
  after?: ReactNode;
  capture?: ReactNode;
  caption?: ReactNode;
  figures?: Figure[];
  className?: string;
}) {
  const headingId = useId();
  const onNight = ground === "night";
  const hasRail = !!(number || label);
  return (
    <section
      id={id}
      data-band={1}
      aria-labelledby={headingId}
      className={cn(
        hero ? "pb-12 pt-8 md:pb-16 md:pt-16 lg:pb-24 lg:pt-20" : "border-t border-line py-12 md:py-16 lg:py-24",
        GROUND[ground],
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-[75rem] px-4 md:px-8 xl:px-0",
          hasRail && "xl:grid xl:grid-cols-[180px_minmax(0,1fr)] xl:gap-6",
        )}
      >
        {hasRail && <BandRail number={number} label={label} onNight={onNight} />}
        <div className="min-w-0">
          <div className={cn(capture ? "lg:grid lg:grid-cols-12 lg:items-start lg:gap-6" : "")}>
            {/* Hero below 768: H1, then the buttons, then the lead (layout only, the words do not change), so the
                CTA block ends above the consent strip on a 375 x 667 first visit (SPEC 1.3, 5.2). */}
            <div className={cn("flex flex-col", capture ? "lg:col-span-5" : "max-w-3xl")}>
              <BandHeading
                id={headingId}
                as={hero ? "h1" : "h2"}
                title={title}
                lead={hero ? undefined : lead}
                onNight={onNight}
              />
              {hero && lead && (
                <div
                  className={cn(
                    "order-3 mt-6 max-w-[64ch] text-base md:order-none md:mt-4 md:text-lg",
                    onNight ? "text-on-night-muted" : "text-body",
                  )}
                >
                  {lead}
                </div>
              )}
              {actions && (
                <div className="order-2 mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center md:order-none md:mt-8">
                  {actions}
                </div>
              )}
              {after && <div className="order-4 mt-6 md:order-none">{after}</div>}
            </div>
            {capture && (
              <figure className="mt-10 min-w-0 lg:col-span-7 lg:mt-0">
                {capture}
                {caption && (
                  <figcaption
                    className={cn("mt-2 font-mono text-xs", onNight ? "text-on-night-muted" : "text-caption")}
                  >
                    {caption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
          {figures && <FiguresRow figures={figures} onNight={onNight} />}
        </div>
      </div>
    </section>
  );
}
