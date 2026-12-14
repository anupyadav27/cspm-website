import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import {
  AgentMark,
  ApprovalMark,
  ArrowRight,
  ClockMark,
  FixMark,
  type FieldMark,
} from "@/components/site/icons";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { Band } from "@/components/site/ledger/Band";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { StatusBadge } from "@/components/site/ops/OpsUi";
import type { OpsStatus } from "@/data/operations";
import { AI_PRODUCT } from "@/data/ai-product";
import { seo } from "@/lib/seo";

/**
 * /agentic-soc/availability (new, Release 2 phase 4): what works today and the honest limits, in business
 * language and without counts. Each row names its Product Truth key (onam-live/marketing/facts):
 *   live, approval of the exact change, auto-run off, containment and EDR planned, blocking through your
 *   own tools: product.yaml ai_product_fix_step and limits.yaml ops_no_change_execution;
 *   agents and evidence: ops_agents_available_today; AWS first: ops_aws_first; undo: soc_undo_applied_fix;
 *   routing: soc_routing_to_owner; tickets: soc_jira_servicenow_tickets; masking:
 *   onam_ai_masks_sensitive_values; record: product.yaml agentic_soc_audit_chain.
 */

const PATH = "/agentic-soc/availability";

/** `status` shows a badge; `tag` is a plain label for a setting that is neither live nor planned. */
type Row = { name: string; detail: string; status?: OpsStatus; tag?: string };

const LIVE: Row[] = [
  {
    name: "Investigation with evidence",
    detail:
      "Agents for assets, security, compliance and data answer over the findings Onam Security already holds. Every answer cites its evidence.",
    status: "early",
  },
  {
    name: "Routing to the owner",
    detail: "Each finding goes to the person or team that owns it.",
    status: "early",
  },
  {
    name: "Jira and ServiceNow tickets",
    detail: "It raises a ticket in the tool your team already works in.",
    status: "early",
  },
  {
    name: "Fixes carried out after approval",
    detail: "It carries out a fix only after a person approves that exact change.",
    status: "early",
  },
  {
    name: "Undo",
    detail: "It can undo a fix it has applied.",
    status: "early",
  },
  {
    name: "Sensitive values masked",
    detail:
      "Personal data, card numbers, ID numbers, keys and passwords are masked in every answer before it is shown or stored.",
    status: "early",
  },
  {
    name: "A record of every step",
    detail:
      "Every turn, decision and approval is recorded append-only, with a hash-chain check that nothing was edited.",
    status: "early",
  },
];

const LIMITS: Row[] = [
  {
    name: "Emergency containment",
    detail: "Planned. Blocking goes through your own tools today.",
    status: "roadmap",
  },
  {
    name: "Runtime response through EDR",
    detail: "Planned. Not offered today.",
    status: "roadmap",
  },
  {
    name: "Auto-run of safe fixes",
    detail: "Off by default. Every fix waits for a person to approve that exact change.",
    tag: "Off by default",
  },
  {
    name: "Clouds",
    detail: "The agents work on AWS first.",
    tag: "AWS first",
  },
  {
    name: "Data it works from",
    detail:
      "It works over the findings Onam Security already holds, so it needs Onam Security connected to your cloud.",
    tag: "Scope",
  },
];

const FAQS = [
  {
    q: "Is Onam Agentic SOC live?",
    a: "Yes. It investigates, routes each finding to its owner, raises Jira or ServiceNow tickets and carries out a fix only after a person approves that exact change. It can undo a fix it has applied.",
  },
  {
    q: "What is not available yet?",
    a: "Emergency containment and runtime response through EDR are planned. Blocking goes through your own tools today. Auto-run of safe fixes is off by default.",
  },
  {
    q: "Which clouds does it work on?",
    a: "The agents work on AWS first, over the findings Onam Security already holds.",
  },
];

export const Route = createFileRoute("/agentic-soc/availability")({
  head: () =>
    seo({
      title: "Onam Agentic SOC availability: what works today",
      description:
        "What Onam Agentic SOC does today and its honest limits: live routing, tickets, approved fixes and undo; containment and EDR response planned.",
      path: PATH,
      image: "/og/agentic-soc.png",
    }),
  component: AvailabilityPage,
});

/** Hero capture: the status at a glance, as a ruled ledger with field marks (CD review C5). No counts. */
const SUMMARY: { mark: FieldMark; label: string; items: string }[] = [
  {
    mark: AgentMark,
    label: "Live",
    items: "Investigation with evidence, routing to the owner, Jira and ServiceNow tickets",
  },
  {
    mark: FixMark,
    label: "Live, with your approval",
    items: "Fixes carried out after a person approves that exact change; undo of an applied fix",
  },
  { mark: ApprovalMark, label: "Off by default", items: "Auto-run of safe fixes" },
  {
    mark: ClockMark,
    label: "Planned",
    items: "Emergency containment and runtime response through EDR",
  },
];

function StatusLedger() {
  return (
    <div className="border-t-2 border-ink bg-white">
      <p className="border-b border-line px-5 py-3 font-mono text-xs uppercase tracking-[0.04em] text-caption">
        {AI_PRODUCT} · status at a glance
      </p>
      <dl>
        {SUMMARY.map(({ mark: Mark, label, items }) => (
          <div
            key={label}
            className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 border-b border-line px-5 py-4"
          >
            <Mark className="mt-0.5 h-5 w-5 text-brand" aria-hidden />
            <div>
              <dt className="text-sm font-semibold text-ink">{label}</dt>
              <dd className="mt-0.5 text-sm text-body">{items}</dd>
            </div>
          </div>
        ))}
      </dl>
      <p className="px-5 py-3 text-xs text-caption">
        AWS first, over the findings Onam Security already holds.
      </p>
    </div>
  );
}

function RowList({ rows }: { rows: Row[] }) {
  return (
    <ul className="border-t border-line">
      {rows.map((r) => (
        <li
          key={r.name}
          className="grid gap-2 border-b border-line py-4 sm:grid-cols-[1fr_auto] sm:gap-6"
        >
          <div>
            <h3 className="text-base font-semibold text-ink">{r.name}</h3>
            <p className="mt-1 text-base text-body">{r.detail}</p>
          </div>
          <div className="sm:pt-0.5">
            {r.status ? (
              <StatusBadge status={r.status} />
            ) : (
              <span className="inline-flex whitespace-nowrap rounded-sm border border-line-strong px-2 py-0.5 text-[12px] font-semibold uppercase tracking-wider text-ink">
                {r.tag}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function AvailabilityPage() {
  return (
    <SiteLayout>
      <StatementCapture
        hero
        label="Availability"
        title={`What ${AI_PRODUCT} does today, and its limits`}
        lead={
          <p>
            {AI_PRODUCT} is live. This page says plainly what you can use now and what is not
            offered yet, so you never have to guess.
          </p>
        }
        capture={<StatusLedger />}
        actions={
          <>
            <BrandButton to="/request-demo" search={{ product: "agentic-soc" }} size="lg">
              Book a demo <ArrowRight className="h-4 w-4" />
            </BrandButton>
            <BrandButton to="/agentic-soc" size="lg" variant="secondary">
              About {AI_PRODUCT}
            </BrandButton>
          </>
        }
      />

      <Band type={2} id="today" label="Status" title="Live today, and the honest limits">
        <div className="grid gap-10 lg:grid-cols-2 [&>*]:min-w-0">
          <div>
            <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.04em] text-caption">
              Live today
            </h3>
            <RowList rows={LIVE} />
          </div>
          <div>
            <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.04em] text-caption">
              Limits and what is planned
            </h3>
            <RowList rows={LIMITS} />
            <p className="mt-6 text-sm text-body">
              “Planned” means designed and not offered yet; no date is promised. Looking for answers
              inside the Onam Security console? See the{" "}
              <Link to="/platform/ai-assistant" className="ledger-link font-semibold">
                AI Assistant
              </Link>
              .
            </p>
          </div>
        </div>
      </Band>

      <RuledFaq title="Questions about availability" faqs={FAQS} />

      <OfferBand
        lead="demo"
        product="agentic-soc"
        title="See what it does on your findings"
        line={<>A demo on a demo account, or on your own cloud with your OK.</>}
        tertiary={{ label: "How approvals work", to: "/agentic-soc/approvals" }}
      />
    </SiteLayout>
  );
}
