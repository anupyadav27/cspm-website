/**
 * LedgerTable: band type 2's ruled table (phase 2 SPEC 7.2).
 *
 * - `<table>` with a `<caption>` (visible, or `captionHidden`), `<th scope="col">` headers and the first cell of each
 *   row as `<th scope="row">` (`rowHeader`, default true). A blank corner cell holds screen-reader text (no empty
 *   header cell, L3).
 * - Header mono 12 caps, caption colour, white ground, 1 px bottom rule; body 16/26; rows ruled; no zebra.
 * - `reflow="auto"`: 3 columns or fewer become ruled blocks at 375; 4 or more scroll inside ScrollRegion.
 * - `RuledList` is the same band's two-column definition list (`<dl>`), for "what you get" style content.
 */
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ScrollRegion } from "./ScrollRegion";

export function LedgerTable({
  caption,
  captionHidden,
  columns,
  rows,
  rowHeader = true,
  reflow = "auto",
  className,
}: {
  caption: string;
  captionHidden?: boolean;
  columns: ReactNode[];
  rows: ReactNode[][];
  rowHeader?: boolean;
  reflow?: "auto" | "scroll";
  className?: string;
}) {
  const blocks = reflow === "auto" && columns.length <= 3;
  const colLabel = (c: ReactNode, i: number) =>
    c === "" || c == null ? <span className="sr-only">{i === 0 ? "Item" : `Column ${i + 1}`}</span> : c;

  const table = (
    <table
      className={cn("w-full border-collapse text-left text-base", blocks && "hidden md:table")}
    >
      <caption
        className={cn(
          "pb-3 text-left font-sans tabular-nums text-xs text-caption",
          captionHidden && "sr-only",
        )}
      >
        {caption}
      </caption>
      <thead className="bg-white">
        <tr className="border-b border-line">
          {columns.map((c, i) => (
            <th key={i} scope="col" className="type-eyebrow px-4 py-3 text-caption">
              {colLabel(c, i)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-line align-top">
            {r.map((cell, j) =>
              j === 0 && rowHeader ? (
                <th key={j} scope="row" className="px-4 py-4 font-semibold text-ink">
                  {cell}
                </th>
              ) : (
                <td key={j} className="px-4 py-4 text-body">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className={className}>
      {blocks ? (
        <>
          {table}
          <div className="md:hidden">
            {!captionHidden && (
              <p className="pb-3 font-sans tabular-nums text-xs text-caption">{caption}</p>
            )}
            <ul className="border-t border-line">
              {rows.map((r, i) => (
                <li key={i} className="border-b border-line py-4">
                  <p className="font-semibold text-ink">{r[0]}</p>
                  {r.slice(1).map((cell, j) => (
                    <div key={j} className="mt-2">
                      <p className="type-eyebrow text-caption">{columns[j + 1]}</p>
                      <div className="text-body">{cell}</div>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <ScrollRegion label={caption} className="border border-line bg-white">
          {table}
        </ScrollRegion>
      )}
    </div>
  );
}

export function RuledList({
  items,
  onNight,
  className,
}: {
  items: { term: ReactNode; detail?: ReactNode; href?: string }[];
  onNight?: boolean;
  className?: string;
}) {
  return (
    <dl className={cn("border-t", onNight ? "border-night-line" : "border-line", className)}>
      {items.map((it, i) => (
        <div
          key={i}
          className={cn(
            "grid gap-1 border-b py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-6",
            onNight ? "border-night-line" : "border-line",
          )}
        >
          <dt className={cn("font-semibold", onNight ? "text-white" : "text-ink")}>{it.term}</dt>
          {it.detail && <dd className={onNight ? "text-on-night-muted" : "text-body"}>{it.detail}</dd>}
        </div>
      ))}
    </dl>
  );
}
