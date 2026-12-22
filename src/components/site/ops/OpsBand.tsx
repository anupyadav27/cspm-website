import { Link } from "@tanstack/react-router";
import { ArrowRight, FileSearch, ListChecks, Lock } from "@/components/site/icons";
import { StatusBadge } from "./OpsUi";
import { AI_PRODUCT } from "@/data/ai-product";

/**
 * Promotional band for the AI product (AI_PRODUCT), used on the Onam Security hub (/platform).
 * Live per the owner ruling of 12 Dec 2026; it carries out a fix only after a person approves that
 * exact change (see src/data/operations.ts).
 */
export function OpsBand() {
  return (
    <section className="border-b border-line bg-night py-16 md:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-on-dark">
              {AI_PRODUCT}
            </span>
            <StatusBadge status="early" />
          </div>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-white md:text-4xl">
            The AI SOC that fixes, with your approval.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-on-night-muted">
            Ask {AI_PRODUCT} about your assets, findings, attack paths and data security. Agents for
            assets, security, compliance and data work today. Answers cite the evidence for every
            number and mask recognised sensitive values. It identifies the owner of each finding and raises a Jira or ServiceNow ticket for it, and carries out the fix after a person approves that exact change,
            with every step on the record.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/agentic-soc"
              className="inline-flex items-center gap-2 rounded-sm bg-action px-5 py-3 text-base font-semibold text-white transition hover:bg-action-hover"
            >
              Meet {AI_PRODUCT} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/agentic-soc/approvals"
              className="inline-flex items-center gap-2 rounded-sm border border-line-strong px-5 py-3 text-base font-semibold text-white transition hover:border-line-strong"
            >
              How approvals work
            </Link>
          </div>
        </div>
        <ul className="grid gap-3">
          {(
            [
              [
                ListChecks,
                "A plan you can see before it runs",
                "You see which agent does what, in which order.",
              ],
              [
                FileSearch,
                "Evidence on every answer",
                "Each answer links to the query, rows and scan behind it.",
              ],
              [
                Lock,
                "Fixes after a person approves the exact change",
                "The exact change is shown first; only that change runs.",
              ],
            ] as const
          ).map(([Icon, t, b]) => (
            <li key={t} className="flex gap-3 rounded-sm border border-night-line bg-night p-4">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-on-dark" />
              <div>
                <div className="font-semibold text-white">{t}</div>
                <div className="mt-0.5 text-sm text-on-night-muted">{b}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
