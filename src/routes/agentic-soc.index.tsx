import { HeroIllustration } from "@/components/site/HeroIllustration";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AgentMark,
  ArrowRight,
  Check,
  Eye,
  FileSearch,
  Lock,
  Users,
} from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SuiteStrip } from "@/components/site/home/ProductSuite";
import { BrandButton } from "@/components/site/BrandButton";
import { Backdrop } from "@/components/site/system";
import {
  ApprovalMock,
  IllustrativeFrame,
  OpsSection,
  StatusBadge,
  WorkspaceMock,
} from "@/components/site/ops/OpsUi";
import { OPS_AGENTS, OPS_USE_CASES } from "@/data/operations";
import { seo, faqJsonLd, SITE_URL } from "@/lib/seo";
import { AI_PRODUCT, AI_PRODUCT_TAGLINE } from "@/data/ai-product";
import { OfferBand } from "@/components/site/ledger/OfferBand";

/**
 * Onam Agentic SOC hub, moved from /onam-ai on 14 Dec 2026 (Release 2 phase 4). /onam-ai,
 * /onam-ai/architecture, /platform/ai-operations and its architecture page 301 here
 * (src/data/retired-pages.ts). No architecture page or section (owner copy rule, 13 Dec 2026).
 *
 * Every claim traces to Product Truth (onam-live/marketing/facts):
 *  - live; fix carried out only after approval of that exact change; auto-run off by default;
 *    containment and EDR response planned: product.yaml ai_product_fix_step, limits.yaml ops_no_change_execution
 *  - undo: limits.yaml soc_undo_applied_fix; routing: soc_routing_to_owner; tickets: soc_jira_servicenow_tickets
 *  - agents for assets, security, compliance and data; answers cite evidence: ops_agents_available_today
 *    (no count, owner decision 14 Dec 2026); AWS first: ops_aws_first
 *  - masking: onam_ai_masks_sensitive_values; audit record: product.yaml agentic_soc_audit_chain
 *  - no training on customer data: product.yaml no_training_on_customer_data
 * "Formerly Onam AI" appears here (hub intro and the naming FAQ) as one of the four allowed places
 * (site-review/03-SEO-AEO.md section 7).
 */

const PATH = "/agentic-soc";

const FAQS = [
  {
    q: "What is Onam Agentic SOC?",
    a: "Onam Agentic SOC is the AI SOC that fixes, with your approval. It works through your Onam Security findings: it investigates, routes each finding to the person or team that owns it, raises a Jira or ServiceNow ticket, and carries out the fix only after a person approves that exact change. It can undo a fix it has applied.",
  },
  {
    q: "Is Onam Agentic SOC the same as Onam AI?",
    a: "Yes. It is the same product, formerly Onam AI, renamed Onam Agentic SOC in December 2026. It now carries out approved fixes as well as answering questions.",
  },
  {
    q: "Can I use Onam Agentic SOC today?",
    a: "Yes, it is live. Agents for assets, security, compliance and data work over the findings Onam Security already holds, on AWS first. Emergency containment and runtime response through EDR are planned.",
  },
  {
    q: "Can Onam Agentic SOC change my cloud without approval?",
    a: "No. It carries out a fix only after a person approves that exact change, and it runs only that change. Auto-run of safe fixes is off by default. It can undo a fix it has applied.",
  },
  {
    q: "Will it show secrets or sensitive data in an answer?",
    a: "No. It masks sensitive values (personal data, card numbers, ID numbers, keys and passwords) in every answer before it is shown or stored, and every answer cites its evidence.",
  },
  {
    q: "Is my data used to train models?",
    a: "No. Customer data is never used to train or fine-tune a model.",
  },
  {
    q: "How is it different from the AI Assistant in Onam Security?",
    a: "The AI Assistant answers questions about your findings inside the Onam Security console. Onam Agentic SOC goes further: it routes findings to their owners, raises tickets and carries out approved fixes, and every turn, decision and approval is recorded.",
  },
  {
    q: "How is Onam Agentic SOC priced?",
    a: "Book a demo and we will quote for your environment.",
  },
];

const SOFTWARE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: AI_PRODUCT,
  alternateName: ["Onam AI", "Onam AIOps"],
  applicationCategory: "SecurityApplication",
  applicationSubCategory: "Agentic SOC (AI security operations)",
  operatingSystem: "Cloud (SaaS)",
  url: `${SITE_URL}${PATH}`,
  description: `${AI_PRODUCT}: ${AI_PRODUCT_TAGLINE} It routes each finding to its owner, raises Jira or ServiceNow tickets and carries out a fix only after a person approves that exact change.`,
  featureList: [
    "Carries out a fix only after a person approves that exact change",
    "Undo of an applied fix",
    "Routing of each finding to the person or team that owns it",
    "Jira and ServiceNow tickets",
    "Answers that cite their evidence, with sensitive values masked",
    "Append-only record of every turn, decision and approval",
  ],
  publisher: { "@type": "Organization", name: "Onam", url: SITE_URL },
};

export const Route = createFileRoute("/agentic-soc/")({
  head: () =>
    seo({
      title: "Onam Agentic SOC: AI security analyst, human-approved fixes",
      description:
        "Onam Agentic SOC, the AI SOC that fixes with your approval: it routes findings to owners, raises Jira or ServiceNow tickets and carries out approved fixes.",
      path: PATH,
      image: "/og/agentic-soc.png",
    }),
  component: AgenticSocPage,
});

const NAV = [
  { id: "value", label: "What it does for your team" },
  { id: "how", label: "From finding to fix" },
  { id: "workspace", label: "The workspace" },
  { id: "agents", label: "Specialist agents" },
  { id: "use-cases", label: "What you can do with it" },
  { id: "approvals", label: "You stay in control" },
  { id: "faq", label: "Questions" },
];

function AgenticSocPage() {
  return (
    <SiteLayout>
      <Hero />
      <ValueSection />
      <HowSection />
      <WorkspaceSection />
      <AgentsSection />
      <UseCasesSection />
      <ControlSection />
      <FaqSection />
      <SuiteStrip current="aiops" />
      <FinalCta />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_JSONLD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
    </SiteLayout>
  );
}

/** AI product teal, lightened to read as text on the night band. */
// --soc-accent comes from the site background (styles.css, [data-band="soc-hero"]); the fallback is the plain night band's colour.
const ON_NIGHT = "var(--soc-accent, color-mix(in srgb, #084A50 50%, #FFFFFF))";

function Hero() {
  return (
    <section data-band="soc-hero" className="relative overflow-hidden bg-night">
      <Backdrop tone="night" color="#084A50" pattern="grid" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          {/* Below 640 px the buttons follow the H1 so Book a demo is in the first screen. CSS order only. */}
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold uppercase tracking-widest"
                style={{ color: ON_NIGHT }}
              >
                <AgentMark className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {AI_PRODUCT}
              </span>
              <StatusBadge status="early" />
            </div>
            <h1 className="mt-6 font-display text-h1-sm sm:text-4xl font-semibold leading-[1.05] tracking-tight text-white text-balance md:text-5xl lg:text-6xl">
              The AI SOC that fixes, <span style={{ color: ON_NIGHT }}>with your approval.</span>
            </h1>
            <p className="order-3 mt-6 max-w-2xl text-base sm:order-none sm:text-lg leading-relaxed text-on-night-muted text-pretty">
              {AI_PRODUCT} (formerly Onam AI) is your AI security analyst. It works through your
              Onam Security findings, sends each one to the person or team that owns it with a Jira
              or ServiceNow ticket, and carries out the fix once a person approves that exact
              change. It can undo a fix it has applied. Your team decides; the work gets done.
            </p>
            <div className="order-2 mt-6 flex flex-wrap gap-3 sm:order-none sm:mt-8">
              <BrandButton to="/request-demo" search={{ product: "agentic-soc" }} size="lg">
                Book a demo <ArrowRight className="h-4 w-4" />
              </BrandButton>
              <BrandButton to="/agentic-soc/approvals" size="lg" variant="onDark">
                How approvals work
              </BrandButton>
            </div>
          </div>
          <div className="min-w-0 [&_figure]:mt-0 [&_figure]:max-w-none [&_img]:border-white/10 [&_img]:shadow-[0_32px_80px_rgba(0,0,0,.55)] [&_figcaption]:text-left [&_figcaption]:text-on-night-muted">
            <HeroIllustration
              image={{
                src: "/images/products/onam-ai.svg",
                width: 600,
                height: 290,
                alt: `Drawing of ${AI_PRODUCT}'s proposed fixes: each fix, the evidence behind it, and whether a person approved it.`,
                caption:
                  "Drawing with sample data, not the product console. No change reaches your cloud without approval.",
              }}
            />
          </div>
        </div>
        <ul className="mt-12 grid gap-3 text-sm text-white/90 sm:grid-cols-3 [&>*]:min-w-0">
          {[
            [Lock, "Fixes only the exact change you approve"],
            [Users, "Each finding routed to its owner, with a ticket"],
            [FileSearch, "Every answer cites its evidence"],
          ].map(([Icon, text]) => {
            const I = Icon as typeof Check;
            return (
              <li
                key={text as string}
                className="flex items-center gap-2.5 rounded-sm border border-white/10 bg-white/[0.05] px-3.5 py-3"
              >
                <I className="h-4 w-4 shrink-0" style={{ color: ON_NIGHT }} />
                <span>{text as string}</span>
              </li>
            );
          })}
        </ul>
        <nav
          aria-label="On this page"
          className="mt-6 rounded-sm border border-white/10 bg-white/[0.04] p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-on-night-muted">
            On this page
          </p>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className="-my-3 inline-flex min-h-11 items-center text-brand-on-dark hover:text-white hover:underline"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

/** Outcomes, as a ruled definition list (no icon cards: CD review C8, C11). */
const VALUE: [title: string, body: string][] = [
  [
    "From finding to fixed, without the hand-offs",
    "The investigation, the owner, the ticket and the exact change arrive together. Your engineers review and approve instead of researching and chasing.",
  ],
  [
    "The right owner, first time",
    "Each finding goes to the person or team that owns the resource, with a Jira or ServiceNow ticket that carries the finding and the fix.",
  ],
  [
    "Change you control",
    "Nothing changes in your cloud until a person approves that exact change. Auto-run of safe fixes is off by default, and it can undo a fix it has applied.",
  ],
  [
    "Evidence your auditors can follow",
    "Every answer cites its evidence, and every turn, decision and approval is kept in an append-only record, with a hash-chain check that nothing was edited.",
  ],
];

function ValueSection() {
  return (
    <OpsSection
      id="value"
      eyebrow="What it does for your team"
      title="Less time between a finding and a fix"
      intro={
        <p>
          Most security teams are not short of findings. They are short of the hours it takes to
          work out what matters, who owns it and what exactly to change. {AI_PRODUCT} does that work
          and hands your team a decision, not a research task.
        </p>
      }
      tint
    >
      <dl className="border-t border-ink">
        {VALUE.map(([t, b]) => (
          <div
            key={t}
            className="grid gap-2 border-b border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10"
          >
            <dt className="font-display text-2xl font-medium leading-snug tracking-tight text-ink">
              {t}
            </dt>
            <dd className="text-base leading-relaxed text-body md:pt-1">{b}</dd>
          </div>
        ))}
      </dl>
    </OpsSection>
  );
}

const STEPS: [title: string, body: string][] = [
  [
    "Investigate",
    "It reads your Onam Security findings, assets and attack paths and explains what is exposed and why it matters.",
  ],
  [
    "Route and ticket",
    "It sends the finding to the person or team that owns it and raises a Jira or ServiceNow ticket.",
  ],
  [
    "Propose the exact change",
    "It drafts the precise fix, so the approver sees what will change before anything happens.",
  ],
  ["You approve", "A named person approves that exact change. Nothing runs without that approval."],
  [
    "Carry out and record",
    "It carries out only the approved change, and records every step. It can undo a fix it has applied.",
  ],
];

function HowSection() {
  return (
    <OpsSection
      id="how"
      eyebrow="From finding to fix"
      title="How it works: one approval, a full record"
      intro={
        <p>
          The same path every time, so your team always knows where a finding stands and who
          decided.
        </p>
      }
    >
      <ol className="border-t border-line">
        {STEPS.map(([t, b], i) => (
          <li
            key={t}
            className="grid gap-2 border-b border-line py-5 sm:grid-cols-[64px_220px_1fr] sm:gap-6"
          >
            <span className="font-mono text-sm text-caption">{String(i + 1).padStart(2, "0")}</span>
            <span className="font-display text-lg font-semibold text-ink">{t}</span>
            <span className="text-base leading-relaxed text-body">{b}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-caption">
        Auto-run of safe fixes is off by default. Emergency containment and runtime response through
        EDR are planned; see{" "}
        <Link to="/agentic-soc/availability" className="ledger-link font-semibold">
          what works today
        </Link>
        .
      </p>
    </OpsSection>
  );
}

function WorkspaceSection() {
  return (
    <OpsSection
      id="workspace"
      eyebrow="The workspace"
      title="Ask in plain language, get an answer you can check"
      intro={
        <p>
          Ask about your assets, findings, attack paths and data security. Each reply names the
          agent that produced it and cites its evidence, and sensitive values are masked before an
          answer is shown.
        </p>
      }
      tint
    >
      <IllustrativeFrame
        title={`${AI_PRODUCT} · Chat`}
        caption="Navigation on the left, each agent's reply in its own attributed card, and a panel for evidence, tasks and proposed fixes."
      >
        <WorkspaceMock />
      </IllustrativeFrame>
    </OpsSection>
  );
}

function AgentsSection() {
  const agents = OPS_AGENTS.filter((a) => a.level === "L1");
  return (
    <OpsSection
      id="agents"
      eyebrow="Specialist agents"
      title="Agents for assets, security, compliance and data"
      intro={
        <p>
          The Asset, Security, Compliance and Data agents each have one job and work over the
          findings Onam Security already holds, on AWS first. They investigate and recommend; a fix
          runs only after a person approves it.
        </p>
      }
    >
      <ol className="border-t border-ink">
        {agents.map((a, i) => (
          <li
            key={a.id}
            className="grid gap-x-8 gap-y-2 border-b border-line py-6 md:grid-cols-[48px_minmax(0,4fr)_minmax(0,6fr)]"
          >
            <span className="font-mono text-sm text-caption">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">{a.name}</h3>
              <p className="mt-1 text-base italic text-body">“{a.question}”</p>
            </div>
            <p className="text-base leading-relaxed text-body">{a.does[0]}.</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-body">
        The full definitions are in the{" "}
        <Link
          to="/docs/$"
          params={{ _splat: "operations/agents" }}
          className="ledger-link font-semibold"
        >
          agent reference
        </Link>
        .
      </p>
    </OpsSection>
  );
}

function UseCasesSection() {
  return (
    <OpsSection
      id="use-cases"
      eyebrow="What you can do with it"
      title="Questions your team asks every week"
      intro={<p>What you ask, what you get back, and whether a person must approve anything.</p>}
      tint
    >
      <div className="border-t border-ink">
        <div className="hidden grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] gap-8 border-b border-line py-3 font-mono text-xs uppercase tracking-[0.04em] text-caption md:grid">
          <span>You ask</span>
          <span>You get</span>
          <span>Approval</span>
        </div>
        <ul>
          {OPS_USE_CASES.map((u) => (
            <li
              key={u.title}
              className="grid gap-x-8 gap-y-2 border-b border-line py-5 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)]"
            >
              <div>
                <h3 className="text-base font-semibold text-ink">{u.title}</h3>
                <p className="mt-1 text-sm italic text-body">“{u.ask}”</p>
              </div>
              <p className="text-sm leading-relaxed text-body">
                <span className="mr-2 font-mono text-xs uppercase text-caption md:hidden">
                  You get
                </span>
                {u.outcome}
              </p>
              <p className="text-sm text-ink">
                <span className="mr-2 font-mono text-xs uppercase text-caption md:hidden">
                  Approval
                </span>
                {u.approval}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </OpsSection>
  );
}

function ControlSection() {
  return (
    <OpsSection
      id="approvals"
      eyebrow="You stay in control"
      title="Every fix waits for a person"
      intro={
        <p>
          {AI_PRODUCT} carries out a fix only after a named person approves that exact change. The
          approver sees the change first; nothing wider runs.
        </p>
      }
    >
      <div
        id="evidence"
        className="grid items-start gap-8 scroll-mt-24 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0"
      >
        <IllustrativeFrame
          title="Approval centre"
          caption="The approval card leads with the exact change, so the approver sees what will change before anything else."
        >
          <ApprovalMock />
        </IllustrativeFrame>
        <div>
          <ul className="space-y-3 text-base text-ink">
            {[
              "Only the exact change a person approved is carried out.",
              "Auto-run of safe fixes is off by default.",
              "An applied fix can be undone.",
              "Every answer cites its evidence.",
              "Sensitive values are masked before an answer is shown or stored.",
              "Every turn, decision and approval is kept in an append-only record.",
              "Customer data is never used to train or fine-tune a model.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-pass" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <BrandButton to="/agentic-soc/approvals" variant="secondary" className="min-h-11">
              Approvals and governance <ArrowRight className="h-4 w-4" />
            </BrandButton>
            <BrandButton to="/agentic-soc/availability" variant="secondary" className="min-h-11">
              <Eye className="h-4 w-4" /> What works today
            </BrandButton>
          </div>
        </div>
      </div>
    </OpsSection>
  );
}

function FaqSection() {
  return (
    <OpsSection id="faq" eyebrow="Questions" title="Common questions" tint>
      <div className="max-w-3xl divide-y divide-line rounded-sm border border-line bg-white">
        {FAQS.map((f) => (
          <details key={f.q} className="group p-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-ink marker:hidden">
              <span className="flex w-full items-center justify-between gap-4">
                {f.q}
                <span className="text-caption transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-body">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-sm text-body">
        New to the category?{" "}
        <Link
          to="/learn/$slug"
          params={{ slug: "agentic-soc" }}
          className="ledger-link font-semibold"
        >
          What is an agentic SOC?
        </Link>
      </p>
    </OpsSection>
  );
}

function FinalCta() {
  return (
    <OfferBand
      lead="demo"
      product="agentic-soc"
      title={<>See the AI SOC that fixes, with your approval.</>}
      line={
        <>
          {AI_PRODUCT} starts on AWS with your Onam Security data. It routes findings, raises
          tickets and carries out a fix only after you approve that exact change.
        </>
      }
      tertiary={{ label: "Read the documentation", to: "/docs/operations/overview" }}
    />
  );
}
