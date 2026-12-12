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
    <section className="border-b border-[#E5E9F0] bg-[#0B1220] py-16 md:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold uppercase tracking-widest text-[#93B4F8]">
              {AI_PRODUCT}
            </span>
            <StatusBadge status="early" />
          </div>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white md:text-[40px]">
            The AI SOC that fixes, with your approval.
          </h2>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-[#CBD5E1]">
            Ask {AI_PRODUCT} about your assets, findings, attack paths and data security. Four agents
            work today: Asset, Security, Compliance and Data. Answers cite the evidence for every
            number and mask sensitive values. It routes each finding to its owner, raises Jira or
            ServiceNow tickets, and carries out the fix after a person approves that exact change,
            with every step on the record.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/onam-ai"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#2563EB] px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Meet {AI_PRODUCT} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/onam-ai/architecture"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#334155] px-5 py-3 text-[15px] font-semibold text-white transition hover:border-[#5A6A80]"
            >
              How it is designed
            </Link>
          </div>
        </div>
        <ul className="grid gap-3">
          {(
            [
              [
                ListChecks,
                "A plan you can see before it runs",
                "The orchestrator shows which agent does what, in which order.",
              ],
              [
                FileSearch,
                "Evidence on every claim",
                "Each number links to the query, rows and scan that produced it.",
              ],
              [
                Lock,
                "Fixes after a person approves the exact change",
                "Diff first, undo plan shown, bound to the exact change.",
              ],
            ] as const
          ).map(([Icon, t, b]) => (
            <li key={t} className="flex gap-3 rounded-2xl border border-[#1E293B] bg-[#111A2E] p-4">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#6AA2FF]" />
              <div>
                <div className="font-semibold text-white">{t}</div>
                <div className="mt-0.5 text-[14px] text-[#94A3B8]">{b}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
