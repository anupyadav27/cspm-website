/**
 * ProductScreen: band type 3, full-bleed product screen with margin notes (phase 2 SPEC 1.3).
 * Capture 10 columns wide; up to 4 numbered notes (rail at 1440, an ordered list under the capture below).
 * Numbered markers inside the capture are the caller's (aria-hidden); the ordered list carries the meaning.
 */
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Band, type Ground } from "./Band";

export function ProductScreen({
  id,
  ground = "paper",
  number,
  label,
  title,
  lead,
  capture,
  caption,
  notes,
  children,
}: {
  id?: string;
  ground?: Ground;
  number?: string;
  label?: string;
  title?: ReactNode;
  lead?: ReactNode;
  capture: ReactNode;
  caption?: ReactNode;
  notes?: ReactNode[];
  children?: ReactNode;
}) {
  const onNight = ground === "night";
  return (
    <Band type={3} id={id} ground={ground} number={number} label={label} title={title} lead={lead}>
      <figure className="min-w-0">
        {capture}
        {caption && (
          <figcaption
            className={cn(
              "mt-2 font-sans tabular-nums text-xs",
              onNight ? "text-on-night-muted" : "text-caption",
            )}
          >
            {caption}
          </figcaption>
        )}
      </figure>
      {notes && notes.length > 0 && (
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {notes.slice(0, 4).map((n, i) => (
            <li key={i} className="flex gap-3">
              <span
                aria-hidden
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm font-sans tabular-nums text-xs",
                  onNight ? "bg-night-2 text-brand-on-dark" : "bg-white text-ink ring-1 ring-line",
                )}
              >
                {i + 1}
              </span>
              <div className={onNight ? "text-on-night" : "text-body"}>{n}</div>
            </li>
          ))}
        </ol>
      )}
      {children}
    </Band>
  );
}
