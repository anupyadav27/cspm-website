/**
 * SourcedNumber: band type 5, one number with its source (phase 2 SPEC 1.3). The value is imported from
 * src/lib/product-facts.ts by the caller, never typed; the source line names where it comes from.
 * Number 40/46 below 1024 and 56/60 above; sentence 18/28; source mono 12.
 */
import { type ReactNode } from "react";
import { Band, type Ground } from "./Band";

export function SourcedNumber({
  id,
  ground = "paper",
  number,
  label,
  title,
  value,
  sentence,
  source,
  children,
}: {
  id?: string;
  ground?: Ground;
  number?: string;
  label?: string;
  /** Band heading (an H2); the number is not a heading. */
  title: ReactNode;
  value: ReactNode;
  sentence: ReactNode;
  source?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Band type={5} id={id} ground={ground} number={number} label={label} title={title}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="font-display text-4xl font-medium tabular-nums text-ink lg:text-6xl">{value}</p>
          {source && <p className="mt-3 font-sans tabular-nums text-xs text-caption">{source}</p>}
        </div>
        <div className="text-lg text-body">{sentence}</div>
      </div>
      {children}
    </Band>
  );
}
