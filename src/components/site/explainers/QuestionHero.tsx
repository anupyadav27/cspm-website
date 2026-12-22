import type { ReactNode } from "react";
import { Backdrop } from "@/components/site/system";
import { ArrowRight, ArrowDown } from "@/components/site/icons";

/**
 * :::hero night            (or `light` for deep pages)
 * pill: AI SECURITY · AI-SPM
 * eyebrow: How does Onam find AI we didn't list?      (light variant: the customer's question)
 * title: AI Security: find every AI you run, see what's exposed and what it can reach.
 * lead: One or two sentences, ≤ 30 words.
 * chips: AWS · Azure · Google Cloud · Kubernetes
 * cta: Run a free audit scan | /audit-scan
 * secondary: See the 2-minute story | #story
 * visual: lensmap ai-estate        (optional: any explainer the page's Prose can render)
 * :::
 *
 * Renders the page's only <h1>; docs.$.tsx skips its own H1 when a body starts with :::hero.
 */
export function QuestionHero({
  variant,
  pill,
  eyebrow,
  title,
  lead,
  chips,
  cta,
  secondary,
  visual,
}: {
  variant: "night" | "light";
  pill?: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  chips?: string[];
  cta?: { label: string; href: string } | null;
  secondary?: { label: string; href: string } | null;
  visual?: ReactNode;
}) {
  const night = variant === "night";
  return (
    <header
      className={`relative isolate overflow-hidden -mx-4 sm:mx-0 sm:rounded-sm ${
        night ? "bg-night text-white" : "bg-surface text-ink border border-line"
      } px-5 py-7 sm:px-8 md:py-8`}
    >
      <Backdrop tone={night ? "night" : "light"} pattern="graph" />
      <div className={`relative grid gap-8 ${visual ? "xl:grid-cols-[0.82fr_1.18fr] xl:items-center" : ""}`}>
        {/* Phase 2 (SPEC 5.2, 8.3): below 640 the CTA row follows the H1 so it ends above the consent strip; sizes on
            the type scale. Layout only. */}
        <div className="flex max-w-[60ch] flex-col items-start">
          {pill && (
            <span
              className={`inline-flex items-center rounded-sm px-3 py-1 font-mono text-xs font-normal uppercase tracking-[0.12em] ${
                night ? "bg-white/10 text-brand-on-dark ring-1 ring-white/15" : "bg-brand-tint text-brand-hover"
              }`}
            >
              {pill}
            </span>
          )}
          {eyebrow && (
            <p className={`mt-4 text-sm font-semibold ${night ? "text-brand-on-dark" : "text-brand-hover"}`}>{eyebrow}</p>
          )}
          <h1
            className={`mt-3 font-display font-semibold tracking-tight text-h1-sm leading-[1.08] md:text-4xl ${
              night ? "text-white" : "text-ink"
            }`}
          >
            {title}
          </h1>
          {lead && (
            <p
              className={`order-3 mt-4 text-base sm:order-none md:text-lg ${
                night ? "text-on-night-muted [&_code]:bg-white/10 [&_code]:text-white [&_strong]:text-white" : "text-body"
              }`}
            >
              {lead}
            </p>
          )}
          {chips && chips.length > 0 && (
            <ul className="order-4 mt-5 flex flex-wrap gap-2 sm:order-none" aria-label="Covers">
              {chips.map((c) => (
                <li
                  key={c}
                  className={`rounded-sm px-3 py-1 text-sm font-semibold ${
                    night ? "bg-night-2 text-on-night ring-1 ring-white/10" : "bg-white text-body ring-1 ring-line"
                  }`}
                >
                  {c}
                </li>
              ))}
            </ul>
          )}
          {(cta || secondary) && (
            <div className="order-2 mt-6 flex flex-wrap items-center gap-3 sm:order-none">
              {cta && (
                <a
                  href={cta.href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-action px-5 text-base font-semibold text-white transition hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {cta.label} <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              )}
              {secondary && (
                <a
                  href={secondary.href}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-sm px-4 text-base font-semibold transition ${
                    night ? "text-white ring-1 ring-white/25 hover:bg-white/10" : "text-ink ring-1 ring-line-strong hover:bg-white"
                  }`}
                >
                  {secondary.label} <ArrowDown className="h-4 w-4" aria-hidden />
                </a>
              )}
            </div>
          )}
        </div>
        {visual && <div className="min-w-0">{visual}</div>}
      </div>
    </header>
  );
}
