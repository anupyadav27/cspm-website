import { type ReactNode } from "react";

/**
 * :::card In 60 seconds
 * What it does: Finds AI services and checks how they are set up.
 * What it needs from you: The read-only role you already deployed.
 * What you get: An AI inventory and findings in your queue.
 * :::
 *
 * One row per `Label: text` line. Lines without a colon join the previous row.
 */
export function parseCardRows(body: string): { label: string; text: string }[] {
  const rows: { label: string; text: string }[] = [];
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^([^:]{1,40}):\s+(.*)$/.exec(line);
    if (m && !m[1].includes("`") && !m[1].includes("](")) rows.push({ label: m[1].trim(), text: m[2] });
    else if (rows.length) rows[rows.length - 1].text += ` ${line}`;
    else rows.push({ label: "", text: line });
  }
  return rows;
}

const ACCENTS = ["#084A50", "#084A50", "#17703A", "#084A50"];

export function SummaryCard({ title, rows }: { title: string; rows: { label: string; content: ReactNode }[] }) {
  return (
    <section
      aria-label={title}
      className="my-8 overflow-hidden rounded-sm border border-line bg-white"
    >
      <div className="flex items-center gap-2 border-b border-line bg-night px-5 py-3">
        <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-brand-on-dark" />
        <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-white">{title}</span>
      </div>
      <dl className="divide-y divide-line">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-1 px-5 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
            <dt className="flex items-start gap-2 text-[13px] font-bold uppercase tracking-wide text-ink">
              <span
                aria-hidden
                className="mt-[3px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                style={{ background: ACCENTS[i % ACCENTS.length] }}
              >
                {i + 1}
              </span>
              {r.label}
            </dt>
            <dd className="text-[15.5px] leading-[1.65] text-ink">{r.content}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
