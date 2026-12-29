/**
 * Capability matrix pieces for /compare/capabilities: score strip, area table and the full row
 * table. Everything renders from the published data; no number is written here.
 *
 * Visual rules (VISUAL-QUALITY-BAR.md, C11): ruled tables, plain bars, no cards, no gauges, no
 * gradients. A rating is never colour alone: each cell has a word and a small drawn mark.
 * Phones (390 px): the area table and the row table become ruled lists, no sideways scroll.
 */
import { Link } from "@tanstack/react-router";
import {
  NOT_FOUND,
  NOT_RESEARCHED,
  ONAM_DEFINED,
  type MatrixData,
  type MatrixRow,
  type Rating,
  type VendorCell,
  listJoin,
  pts,
  competitorsOf,
  shortDate,
  vendorNameIn,
} from "@/lib/capability-ratings";
import { cn } from "@/lib/utils";

/* ------------------------------------- marks ------------------------------------- */

/** Full: filled square. Partial: half square. None: open square. Not found: short rule. */
export function RatingMark({ rating, className }: { rating: Rating | "not_found"; className?: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden className={cn("inline-block h-2.5 w-2.5 shrink-0", className)}>
      {rating === "full" && <rect x="0.5" y="0.5" width="9" height="9" fill="currentColor" stroke="currentColor" />}
      {rating === "partial" && (
        <>
          <rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" />
          <rect x="0.5" y="0.5" width="4.5" height="9" fill="currentColor" />
        </>
      )}
      {rating === "none" && <rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" />}
      {rating === "not_found" && <path d="M1 5H9" stroke="currentColor" strokeWidth="1.5" />}
    </svg>
  );
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "source";
  }
};

function VendorCellView({
  cell,
  vendor,
  capability,
  compact,
}: {
  cell: VendorCell;
  vendor: string;
  capability: string;
  compact?: boolean;
}) {
  if (cell.shown === NOT_FOUND) {
    return (
      <span className="inline-flex items-start gap-1.5 text-sm text-caption">
        <RatingMark rating="not_found" className="mt-1.5 text-subtle" />
        <span>
          {NOT_FOUND}
          <span className="block text-xs">read {shortDate(cell.read_on)}</span>
        </span>
      </span>
    );
  }
  const urls = cell.source_urls?.length ? cell.source_urls : cell.source_url ? [cell.source_url] : [];
  return (
    <span className={cn("inline-flex items-start gap-1.5 text-sm", compact && "flex-wrap")}>
      <RatingMark rating={cell.rating!} className="mt-1.5 text-ink" />
      <span>
        <span className="font-semibold text-ink">{cell.shown}</span>
        <span className="block text-xs text-caption">
          {urls.map((u, i) => (
            <span key={u}>
              <a
                href={u}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="ledger-link inline-flex min-h-6 items-center"
                title={`${vendor}: public source on ${hostOf(u)}, read ${shortDate(cell.read_on)}`}
              >
                {urls.length > 1 ? `source (${i + 1})` : "source"}
                <span className="sr-only">
                  {" "}for {capability}, {vendor}, opens {hostOf(u)}
                </span>
              </a>
              {" · "}
            </span>
          ))}
          {shortDate(cell.read_on)}
        </span>
      </span>
    </span>
  );
}

function OnamCellView({ row }: { row: MatrixRow }) {
  return (
    <span className="inline-flex items-start gap-1.5 text-sm">
      <RatingMark rating={row.onam.rating} className="mt-1.5 text-brand" />
      <span>
        <span className="font-semibold text-ink">{row.onam.shown}</span>
        <span className="mt-0.5 block text-xs leading-snug text-body">{row.onam.public_note}</span>
      </span>
    </span>
  );
}

/* ----------------------------------- score strip ----------------------------------- */

export function ScoreStrip({ data }: { data: MatrixData }) {
  const ordered = data.summary.ranking.map((k) => data.vendors.find((v) => v.key === k)!);
  return (
    <div>
      <ol className="border-t border-line">
        {ordered.map((v) => {
          const onam = v.key === "onam";
          return (
            <li
              key={v.key}
              className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-line py-4 md:grid-cols-[16rem_1fr_9rem] md:items-center"
            >
              <span className={cn("text-base", onam ? "font-semibold text-ink" : "text-ink")}>
                {v.name}
                <span className="block text-xs font-normal text-caption">
                  {onam ? "rated" : "read"} {v.read_on_first === v.read_on_last ? shortDate(v.read_on_last) : `${shortDate(v.read_on_first)} to ${shortDate(v.read_on_last)}`}
                </span>
              </span>
              <span className="order-3 col-span-2 block h-2 bg-paper-2 md:order-none md:col-span-1" aria-hidden>
                <span
                  className={cn("block h-2", onam ? "bg-brand" : "bg-line-strong")}
                  style={{ width: `${v.percent}%` }}
                />
              </span>
              <span className="text-right tabular-nums">
                <span className={cn("font-display text-2xl leading-none", onam ? "text-brand" : "text-ink")}>{v.percent}%</span>
                <span className="block text-xs text-caption">
                  {pts(v.points)} of {v.rows} points
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-caption">
        Rows with a public source: {data.vendors.filter((v) => v.key !== "onam").map((v) => `${v.name} ${v.rows_with_public_source} of ${v.rows}`).join(", ")}.
        A vendor that documents less in public scores lower here.
      </p>
    </div>
  );
}

/* ------------------------------------ area table ------------------------------------ */

const RESULT_WORD = { lead: "Onam leads", tie: "Tied", behind: "Others lead" } as const;

export function AreaTable({ data }: { data: MatrixData }) {
  const areas = data.areas.filter((a) => a.rows > 0);
  return (
    <>
      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">Points per area, out of the area's scored capabilities</caption>
        <thead>
          <tr className="border-y border-line-strong text-sm text-caption">
            <th scope="col" className="py-3 pr-4 font-semibold">Area</th>
            <th scope="col" className="py-3 pr-4 text-right font-semibold">Scored rows</th>
            <th scope="col" className="py-3 pr-4 text-right font-semibold">Onam</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Best other</th>
            <th scope="col" className="py-3 font-semibold">Result</th>
          </tr>
        </thead>
        <tbody>
          {areas.map((a) => (
            <tr key={a.id} className={cn("border-b border-line align-top", a.result === "behind" && "bg-medium-tint")}>
              <th scope="row" className="py-3 pr-4 text-base font-normal text-ink">{a.name}</th>
              <td className="py-3 pr-4 text-right tabular-nums text-body">{a.rows}</td>
              <td className="py-3 pr-4 text-right font-semibold tabular-nums text-ink">{pts(a.points.onam)}</td>
              <td className="py-3 pr-4 text-body">
                <span className="tabular-nums">{pts(a.best_other.points)}</span>{" "}
                <span className="text-sm text-caption">{listJoin(a.best_other.vendors.map((k) => vendorNameIn(data, k)))}</span>
              </td>
              <td className={cn("py-3 text-base", a.result === "lead" ? "font-semibold text-ink" : "text-body")}>
                {RESULT_WORD[a.result]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="border-t border-line md:hidden">
        {areas.map((a) => (
          <li key={a.id} className={cn("border-b border-line px-1 py-3", a.result === "behind" && "bg-medium-tint")}>
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-base text-ink">{a.name}</span>
              <span className={cn("shrink-0 text-sm", a.result === "lead" ? "font-semibold text-ink" : "text-body")}>
                {RESULT_WORD[a.result]}
              </span>
            </p>
            <p className="mt-1 text-sm text-caption">
              Onam <span className="font-semibold tabular-nums text-ink">{pts(a.points.onam)}</span> of {a.rows}; best other{" "}
              <span className="tabular-nums">{pts(a.best_other.points)}</span> ({listJoin(a.best_other.vendors.map((k) => vendorNameIn(data, k)))})
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ------------------------------------ row table ------------------------------------ */

function RowLabels({ row }: { row: MatrixRow }) {
  return (
    <>
      {row.onam_defined && <span className="mt-1 block text-xs font-normal text-brand">{ONAM_DEFINED}</span>}
      {!row.scored && <span className="mt-1 block text-xs font-normal italic text-caption">{NOT_RESEARCHED}</span>}
    </>
  );
}

export function RowTable({ data }: { data: MatrixData }) {
  const COMPETITORS = competitorsOf(data);
  return (
    <>
      {/* Desktop and tablet landscape */}
      <table className="hidden w-full table-fixed border-collapse text-left lg:table">
        <caption className="sr-only">Every capability, rated for each vendor, with sources and read dates</caption>
        <colgroup>
          <col className="w-[19%]" />
          <col className="w-[21%]" />
          {COMPETITORS.map((c) => (
            <col key={c.key} className="w-[12%]" />
          ))}
        </colgroup>
        <thead className="sticky top-[65px] z-10 bg-white">
          <tr className="border-y border-line-strong text-sm text-caption">
            <th scope="col" className="py-3 pr-3 font-semibold">Capability</th>
            <th scope="col" className="py-3 pr-3 font-semibold text-brand">Onam</th>
            {COMPETITORS.map((c) => (
              <th key={c.key} scope="col" className="py-3 pr-3 font-semibold">{c.name}</th>
            ))}
          </tr>
        </thead>
        {data.areas.map((a) => (
          <tbody key={a.id}>
            <tr className="border-b border-line">
              <th scope="colgroup" colSpan={2 + COMPETITORS.length} className="pt-8 pb-2 text-left">
                <span className="type-eyebrow text-brand">{a.name}</span>
              </th>
            </tr>
            {data.rows
              .filter((r) => r.area === a.id)
              .map((r) => (
                <tr key={r.id} id={`row-${r.id}`} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-3 text-sm font-semibold text-ink">
                    {r.capability}
                    <RowLabels row={r} />
                  </th>
                  <td className="py-3 pr-3">
                    <OnamCellView row={r} />
                  </td>
                  {r.scored ? (
                    COMPETITORS.map((c) => (
                      <td key={c.key} className="py-3 pr-3">
                        <VendorCellView cell={r.vendors[c.key]} vendor={c.name} capability={r.capability} />
                      </td>
                    ))
                  ) : (
                    <td colSpan={COMPETITORS.length} className="py-3 pr-3 text-sm text-caption">
                      Not yet researched for any competitor. Not scored.
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        ))}
      </table>

      {/* Phones and tablets portrait: one collapsible list per area, first open */}
      <div className="border-t border-line lg:hidden">
        {data.areas.map((a, i) => (
          <details key={a.id} open={i === 0} className="group border-b border-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-semibold text-ink">
              {a.name}
              <span aria-hidden className="text-caption group-open:rotate-45 transition-transform">+</span>
            </summary>
            <ul>
              {data.rows
                .filter((r) => r.area === a.id)
                .map((r) => (
                  <li key={r.id} className="border-t border-line py-4">
                    <p className="text-base font-semibold text-ink">
                      {r.capability}
                      <RowLabels row={r} />
                    </p>
                    <dl className="mt-3 grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2.5">
                      <dt className="text-sm font-semibold text-brand">Onam</dt>
                      <dd>
                        <OnamCellView row={r} />
                      </dd>
                      {r.scored ? (
                        COMPETITORS.map((c) => (
                          <div key={c.key} className="contents">
                            <dt className="text-sm text-caption">{c.name}</dt>
                            <dd>
                              <VendorCellView cell={r.vendors[c.key]} vendor={c.name} capability={r.capability} compact />
                            </dd>
                          </div>
                        ))
                      ) : (
                        <>
                          <dt className="text-sm text-caption">Competitors</dt>
                          <dd className="text-sm text-caption">Not yet researched. Not scored.</dd>
                        </>
                      )}
                    </dl>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </div>
    </>
  );
}

export function MarkLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-caption">
      <span className="inline-flex items-center gap-1.5"><RatingMark rating="full" className="text-ink" /> Full (1 point)</span>
      <span className="inline-flex items-center gap-1.5"><RatingMark rating="partial" className="text-ink" /> Partial (0.5)</span>
      <span className="inline-flex items-center gap-1.5"><RatingMark rating="none" className="text-ink" /> None (Onam only)</span>
      <span className="inline-flex items-center gap-1.5"><RatingMark rating="not_found" className="text-subtle" /> {NOT_FOUND} (0)</span>
    </p>
  );
}

export function CapabilityLinks() {
  return (
    <ul className="border-t border-line">
      {[
        { to: "/platform/cdr", label: "How Onam detects cloud threats" },
        { to: "/agentic-soc", label: "Onam Agentic SOC" },
        { to: "/audit-scan", label: "Free audit scan of one cloud account" },
      ].map((l) => (
        <li key={l.to} className="border-b border-line">
          <Link to={l.to} className="flex min-h-12 items-center py-3 text-base font-semibold text-ink hover:text-brand hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
