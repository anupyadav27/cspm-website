/**
 * Score block and "where they lead" bands for a rated competitor page (/compare/onam-vs-*).
 * Everything renders from headToHead() (src/lib/compare-score.ts); no number is written here.
 * Ruled tables and plain bars, as on /compare/capabilities; a lead is a word, never colour alone.
 */
import { Link } from "@tanstack/react-router";
import { ExternalLink } from "@/components/site/icons";
import { Band } from "@/components/site/ledger/Band";
import { RatingMark } from "@/components/site/capabilities/Matrix";
import { DISCLOSURE, PAGE_PATH } from "@/lib/capability-copy";
import { pts } from "@/lib/capability-ratings";
import { areasInWords, type HeadToHead } from "@/lib/compare-score";
import { cn } from "@/lib/utils";

export function ScoreBlock({ score: s }: { score: HeadToHead }) {
  const bars = [
    { key: "onam", name: "Onam", dates: `rated ${s.onam.rated}`, ...s.onam },
    { key: "other", name: s.vendor, dates: `read ${s.other.read}`, ...s.other },
  ].sort((a, b) => b.points - a.points);
  return (
    <Band
      type={3}
      id="scores"
      ground="paper2"
      label="Scores"
      title={
        <>
          Threat detection: Onam {s.onam.percent}%, {s.vendor} {s.other.percent}%
        </>
      }
      lead={
        <>
          {DISCLOSURE} The ratings cover cloud threat detection and response only, not either whole
          platform. {areasInWords(s)}
        </>
      }
    >
      <ol className="border-t border-line">
        {bars.map((v) => (
          <li
            key={v.key}
            className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-line py-4 md:grid-cols-[16rem_1fr_9rem] md:items-center"
          >
            <span className="text-base font-semibold text-ink">
              {v.name}
              <span className="block text-xs font-normal text-caption">{v.dates}</span>
            </span>
            <span
              className="order-3 col-span-2 block h-2 bg-white md:order-none md:col-span-1"
              aria-hidden
            >
              <span
                className={cn("block h-2", v.key === "onam" ? "bg-brand" : "bg-line-strong")}
                style={{ width: `${v.percent}%` }}
              />
            </span>
            <span className="text-right tabular-nums">
              <span
                className={cn(
                  "font-display text-2xl leading-none",
                  v.key === "onam" ? "text-brand" : "text-ink",
                )}
              >
                {v.percent}%
              </span>
              <span className="block text-xs text-caption">
                {pts(v.points)} of {s.total} points
              </span>
            </span>
          </li>
        ))}
      </ol>

      <table className="mt-8 w-full border-collapse text-left">
        <caption className="sr-only">Points per threat detection area, Onam and {s.vendor}</caption>
        <thead>
          <tr className="border-y border-line-strong text-sm text-caption">
            <th scope="col" className="py-3 pr-3 font-semibold">
              Area
            </th>
            <th scope="col" className="py-3 pr-3 text-right font-semibold">
              Onam
            </th>
            <th scope="col" className="py-3 pr-3 text-right font-semibold">
              {s.vendor}
            </th>
            <th scope="col" className="hidden py-3 pr-3 text-right font-semibold sm:table-cell">
              Out of
            </th>
            <th scope="col" className="py-3 font-semibold sm:pl-6">
              Ahead
            </th>
          </tr>
        </thead>
        <tbody>
          {s.areas.map((a) => (
            <tr
              key={a.id}
              className={cn(
                "border-b border-line align-baseline",
                a.other > a.onam && "bg-medium-tint",
              )}
            >
              <th scope="row" className="py-3 pr-3 text-base font-normal text-ink">
                {a.name}
              </th>
              <td className="py-3 pr-3 text-right tabular-nums text-ink">{pts(a.onam)}</td>
              <td className="py-3 pr-3 text-right tabular-nums text-ink">{pts(a.other)}</td>
              <td className="hidden py-3 pr-3 text-right tabular-nums text-caption sm:table-cell">
                {a.total}
              </td>
              <td className="py-3 text-sm text-body sm:pl-6">
                {a.onam > a.other ? "Onam" : a.other > a.onam ? s.vendor : "Level"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-4 text-sm text-caption">
        Full scores 1 point, partial 0.5. A capability we could not find in {s.vendor}&rsquo;s
        public sources scores zero; that means we could not find it, not that the product lacks it.
        We found a public source for {s.other.rowsWithSource} of the {s.total} rows. Scores
        calculated on {s.scoredOn}.{" "}
        <Link to={PAGE_PATH} className="ledger-link">
          See every rating with its source
        </Link>
        .
      </p>
    </Band>
  );
}

export function OtherLeads({
  score: s,
  summary,
}: {
  score: HeadToHead;
  /** Sentence shown before the standard lead, built from the same data. */
  summary?: string;
}) {
  return (
    <Band
      type={4}
      id="where-they-lead"
      label="Where they lead"
      title={<>Where {s.vendor} leads</>}
      lead={
        <>
          {summary && <>{summary} </>}
          Every threat detection capability on which {s.vendor} is rated higher than Onam, with the
          public page we read and what Onam does today.
        </>
      }
    >
      <ul className="border-t border-line">
        {s.rowsOtherAhead.map((r) => (
          <li
            key={r.id}
            className="grid gap-x-8 gap-y-3 border-b border-line py-5 md:grid-cols-[1.2fr_1fr_1.4fr]"
          >
            <div>
              <h3 className="text-base font-semibold text-ink">{r.capability}</h3>
              <p className="mt-1 text-sm text-caption">{r.area}</p>
            </div>
            <div className="text-sm">
              <p className="flex items-center gap-1.5 text-ink">
                <RatingMark rating={r.rating} />
                <span>
                  {s.vendor}: <strong className="font-semibold">{r.shown}</strong>
                </span>
              </p>
              <p className="mt-1 text-caption">
                {r.sources.map((u, i) => (
                  <span key={u}>
                    <a
                      href={u}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="ledger-link inline-flex min-h-6 items-center"
                    >
                      {r.sources.length > 1 ? `Source (${i + 1})` : "Source"}
                      <span className="sr-only">
                        {" "}
                        for {r.capability}, {s.vendor}
                      </span>
                      <ExternalLink className="ml-1 h-3 w-3" aria-hidden />
                    </a>
                    {", "}
                  </span>
                ))}
                read {r.readOn}
              </p>
            </div>
            <div className="text-sm">
              <p className="flex items-center gap-1.5 text-ink">
                <RatingMark rating={r.onamRating} className="text-brand" />
                <span>
                  Onam: <strong className="font-semibold">{r.onamShown}</strong>
                </span>
              </p>
              <p className="mt-1 text-body">{r.onamNote}</p>
            </div>
          </li>
        ))}
      </ul>
    </Band>
  );
}
