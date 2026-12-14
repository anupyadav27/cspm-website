import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ArrowRight, Check } from "@/components/site/icons";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { Band } from "@/components/site/ledger/Band";
import { StepsRule } from "@/components/site/ledger/StepsRule";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { ApprovalMock, IllustrativeFrame } from "@/components/site/ops/OpsUi";
import { AI_PRODUCT } from "@/data/ai-product";
import { seo } from "@/lib/seo";

/**
 * /agentic-soc/approvals (new, Release 2 phase 4): how a person stays in control of every fix.
 * Business language, no architecture. Claims trace to Product Truth (onam-live/marketing/facts):
 * product.yaml ai_product_fix_step (fix only after approval of that exact change; blocking through the
 * customer's own tools; auto-run off by default; containment and EDR planned), limits.yaml
 * soc_undo_applied_fix, soc_routing_to_owner, soc_jira_servicenow_tickets, onam_ai_masks_sensitive_values,
 * ops_agents_available_today (answers cite evidence), product.yaml agentic_soc_audit_chain and
 * no_training_on_customer_data.
 */

const PATH = "/agentic-soc/approvals";

const FAQS = [
  {
    q: "Can an AI agent safely fix cloud misconfigurations?",
    a: "It can when the AI proposes and a person decides. Onam Agentic SOC carries out a fix only after a named person approves that exact change, records every step and can undo a fix it has applied. Auto-run of safe fixes is off by default.",
  },
  {
    q: "Can anything run without an approval?",
    a: "No fix runs without a person approving that exact change. Auto-run of safe fixes is off by default. Investigating, answering, routing a finding to its owner and raising a ticket do not change your cloud.",
  },
  {
    q: "Can an applied fix be undone?",
    a: "Onam Agentic SOC can undo a fix it has applied, and the undo is recorded like every other step.",
  },
  {
    q: "Does Onam Agentic SOC block attackers or isolate machines?",
    a: "Not today. Emergency containment and runtime response through EDR are planned. Blocking goes through your own tools.",
  },
  {
    q: "What record is kept?",
    a: "Every turn, tool call, decision and approval is recorded append-only, with a hash-chain check that nothing was edited, so an auditor can follow who approved what and when.",
  },
];

export const Route = createFileRoute("/agentic-soc/approvals")({
  head: () =>
    seo({
      title: "Agentic SOC approvals: AI fixes a person approves | Onam",
      description:
        "How Onam Agentic SOC keeps people in control: every fix waits for approval of the exact change, auto-run is off by default, and fixes can be undone.",
      path: PATH,
      image: "/og/agentic-soc.png",
    }),
  component: ApprovalsPage,
});

const WHY: [title: string, body: string][] = [
  [
    "Accountability stays with your team",
    "A named person approves each change. The AI does the investigation and the drafting; the decision is yours, and it is on the record.",
  ],
  [
    "Speed without surprises",
    "The approver sees the exact change before it runs, so a quick yes is an informed yes. Nothing wider than that change is carried out.",
  ],
  [
    "The right people see it",
    "Each finding is routed to the person or team that owns the resource, with a Jira or ServiceNow ticket, so approvals land with someone who knows the system.",
  ],
  [
    "Audit-ready by default",
    "Every answer cites its evidence, and every turn, decision and approval is kept in an append-only record, with a hash-chain check that nothing was edited.",
  ],
];

const DEFAULTS = [
  "Every fix waits for a person to approve that exact change.",
  "Auto-run of safe fixes is off by default.",
  "An applied fix can be undone.",
  "Sensitive values (personal data, card numbers, ID numbers, keys and passwords) are masked before an answer is shown or stored.",
  "Customer data is never used to train or fine-tune a model.",
  "Blocking goes through your own tools; emergency containment and EDR response are planned.",
];

function ApprovalsPage() {
  return (
    <SiteLayout>
      <StatementCapture
        hero
        label="Approvals and governance"
        title="Every fix waits for a person to approve the exact change"
        lead={
          <p>
            {AI_PRODUCT} investigates, routes and drafts the fix. Your team approves it. Only then
            does it carry out that change, and it can undo a fix it has applied.
          </p>
        }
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
        capture={
          <IllustrativeFrame
            title="Approval centre"
            caption="The approval card leads with the exact change, so the approver sees what will change before anything else."
          >
            <ApprovalMock />
          </IllustrativeFrame>
        }
      />

      <Band type={2} id="why" label="Why it matters" title="Why approval comes first">
        <ul className="border-t border-line">
          {WHY.map(([t, b]) => (
            <li
              key={t}
              className="grid gap-2 border-b border-line py-5 md:grid-cols-[320px_1fr] md:gap-8"
            >
              <h3 className="font-display text-lg font-semibold text-ink">{t}</h3>
              <p className="text-base text-body">{b}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band
        type={4}
        id="flow"
        ground="white"
        label="From finding to fix"
        title="What happens to a fix"
      >
        <StepsRule
          steps={[
            {
              title: "Investigated",
              body: "The finding is explained with the evidence behind it.",
            },
            { title: "Routed", body: "It goes to the owner, with a Jira or ServiceNow ticket." },
            { title: "Proposed", body: "The exact change is drafted for review." },
            { title: "Approved", body: "A named person approves that exact change." },
            {
              title: "Carried out",
              body: "Only that change runs; every step is recorded, and it can be undone.",
            },
          ]}
        />
      </Band>

      <Band type={2} id="defaults" label="Defaults" title="Safe by default">
        <ul className="grid gap-x-8 border-t border-line md:grid-cols-2">
          {DEFAULTS.map((t) => (
            <li key={t} className="flex gap-3 border-b border-line py-4 text-base text-ink">
              <Check className="mt-1 h-4 w-4 shrink-0 text-pass" />
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-body">
          See{" "}
          <a href="/agentic-soc/availability" className="ledger-link font-semibold">
            what works today and its limits
          </a>
          , or read the{" "}
          <a href="/docs/operations/governance" className="ledger-link font-semibold">
            governance documentation
          </a>
          .
        </p>
      </Band>

      <RuledFaq title="Questions about approvals" faqs={FAQS} />

      <OfferBand
        lead="demo"
        product="agentic-soc"
        title="See an approval from finding to fix"
        line={<>We walk through a real approval on a demo account, or on your own with your OK.</>}
        tertiary={{ label: "What works today", to: "/agentic-soc/availability" }}
      />
    </SiteLayout>
  );
}
