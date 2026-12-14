import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MarketplaceStrip } from "@/components/site/MarketplaceStrip";
import {
  ArrowRight,
  Building2,
  Check,
  Cloud,
  FileCode2,
  HelpCircle,
  Minus,
  Plus,
  X,
  Users2,
  ShieldCheck,
  KeyRound,
  Coins,
  Layers,
  Server,
  ClipboardCheck,
  LifeBuoy,
  Handshake,
  History,
  ScrollText,
  Landmark,
  Calculator as CalculatorIcon,
} from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { cn } from "@/lib/utils";
import { seo, faqJsonLd } from "@/lib/seo";
import { ENGINES, FRAMEWORKS } from "@/lib/product-facts";
import { getSuite } from "@/data/product-suite";
import { OPS_STATUS } from "@/data/operations";
import { IconTile, StatusChip } from "@/components/site/system";
import {
  CLOUD_PLANS,
  CLOUD_RESOURCES,
  DEV_LEVELS,
  UNIT_LEVELS,
  DEV_PRICE,
  FREE_RESOURCES,
  MIN_UNITS,
  FREE_UNITS,
  SAAS_PLATFORMS,
  volumePrice,
  num,
  usd,
  type CloudPlanKey,
  SIZES,
  sizeFor,
} from "@/data/pricing";
import { AI_PRODUCT, AI_PRODUCT_TAGLINE } from "@/data/ai-product";
import { ScrollRegion } from "@/components/site/ledger/ScrollRegion";
import { OfferBand } from "@/components/site/ledger/OfferBand";

const COMPLETE = CLOUD_PLANS[0];
const POSTURE = CLOUD_PLANS[1];

export const Route = createFileRoute("/pricing")({
  head: () =>
    seo({
      title: "Pricing | Onam",
      description: `Cloud security from ${usd(COMPLETE.unitPrice)} per unit a month with CIEM and DSPM included, SaaS security included in the plan, code security per developer.`,
      path: "/pricing",
      image: "/og/pricing.png",
    }),
  component: PricingPage,
});

/* ------------------------------------------------------------------ helpers */

function Stepper({
  value,
  onChange,
  label,
  step = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  step?: number;
}) {
  const set = (n: number) => onChange(Math.max(0, Math.min(1_000_000, Math.round(n))));
  return (
    <div className="inline-flex items-stretch rounded-lg border border-line bg-white overflow-hidden">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        onClick={() => set(value - step)}
        className="px-2.5 text-body hover:bg-paper-2"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        aria-label={label}
        value={value}
        onChange={(e) => set(Number(e.target.value) || 0)}
        className="w-20 text-right px-2 py-1.5 text-sm tabular-nums text-ink border-x border-line focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={`More ${label}`}
        onClick={() => set(value + step)}
        className="px-2.5 text-body hover:bg-paper-2"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- calculator */

type CloudRow = { id: number; type: string; count: number };
let nextId = 1;
const newId = () => nextId++;

const selectCls =
  "w-full min-w-0 rounded-lg border border-line bg-white px-2.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/40";

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="p-2 rounded-md text-on-night-muted hover:text-critical hover:bg-critical-tint"
    >
      <X className="w-4 h-4" />
    </button>
  );
}

function AddButton({
  onClick,
  children,
  disabled,
}: {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover disabled:text-on-night-muted disabled:cursor-not-allowed"
    >
      <Plus className="w-4 h-4" /> {children}
    </button>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  meta,
  hint,
}: {
  icon: typeof Cloud;
  title: string;
  meta: string;
  hint: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-brand" />
        <h3 className="font-display font-semibold text-ink">{title}</h3>
      </div>
      <span className="text-xs text-caption tabular-nums">{meta}</span>
      <p className="basis-full text-xs text-caption">{hint}</p>
    </div>
  );
}

function PriceCalculator() {
  const [plan, setPlan] = useState<CloudPlanKey>("complete");
  const [cloud, setCloud] = useState<CloudRow[]>(() => [{ id: newId(), type: "vm", count: 0 }]);
  const [devs, setDevs] = useState(0);

  const active = CLOUD_PLANS.find((p) => p.key === plan)!;
  const res = (key: string) => CLOUD_RESOURCES.find((r) => r.key === key)!;
  const used = new Set(cloud.map((r) => r.type));
  const unused = CLOUD_RESOURCES.filter((r) => !used.has(r.key));

  const est = useMemo(() => {
    const cloudUnits = cloud.reduce((s, r) => s + r.count * res(r.type).factor, 0);
    // SaaS security is included in the plan (owner, 11 Dec 2026): it adds no units.
    const units = cloudUnits;
    const billed = units > 0 ? Math.max(units, MIN_UNITS) : 0;
    const unitPrice = volumePrice(billed, active.unitPrice, UNIT_LEVELS);
    const code = volumePrice(devs, DEV_PRICE, DEV_LEVELS);
    return {
      cloudUnits,
      units,
      billed,
      size: sizeFor(units),
      minApplied: units > 0 && units < MIN_UNITS,
      listUnits: unitPrice.list,
      listCode: code.list,
      unitDisc: unitPrice,
      codeDisc: code,
      list: Math.round((unitPrice.list + code.list) * 100) / 100,
      discount: Math.round((unitPrice.discount + code.discount) * 100) / 100,
      monthly: unitPrice.total + code.total,
      empty: units === 0 && devs === 0,
    };
  }, [cloud, devs, active.unitPrice]);

  const setRow = (id: number, patch: Partial<CloudRow>) =>
    setCloud((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
      <div className="rounded-lg border border-line bg-white divide-y divide-line">
        {/* Plan */}
        <fieldset className="p-5 sm:p-6">
          <legend className="sr-only">Cloud plan</legend>
          <div className="font-display font-semibold text-ink">1. Choose a cloud plan</div>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {CLOUD_PLANS.map((p) => (
              <label
                key={p.key}
                className={cn(
                  "cursor-pointer rounded-lg border p-4 transition",
                  plan === p.key
                    ? "border-brand bg-brand-tint"
                    : "border-line hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.key}
                  checked={plan === p.key}
                  onChange={() => setPlan(p.key)}
                  className="sr-only"
                />
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display font-semibold text-ink">{p.name}</span>
                  <span className="text-sm tabular-nums text-ink">
                    <b>{usd(p.unitPrice)}</b> <span className="text-caption">/ unit / month</span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-body leading-relaxed">{p.summary}</p>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Cloud rows */}
        <div className="p-5 sm:p-6">
          <SectionTitle
            icon={Cloud}
            title="2. Add your cloud resources"
            meta={`${num(est.cloudUnits)} units`}
            hint="Pick a resource type and enter the average count over a month, across all your accounts on AWS, Azure, Google Cloud, Oracle, Alibaba, IBM and Kubernetes."
          />
          <ul className="mt-4 space-y-2">
            {cloud.map((row) => {
              const r = res(row.type);
              return (
                <li key={row.id} className="rounded-lg border border-line p-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
                    <select
                      aria-label="Resource type"
                      value={row.type}
                      onChange={(e) => setRow(row.id, { type: e.target.value })}
                      className={selectCls}
                    >
                      {CLOUD_RESOURCES.map((o) => (
                        <option
                          key={o.key}
                          value={o.key}
                          disabled={o.key !== row.type && used.has(o.key)}
                        >
                          {o.label} ({o.ratio})
                        </option>
                      ))}
                    </select>
                    <Stepper
                      value={row.count}
                      onChange={(n) => setRow(row.id, { count: n })}
                      label={r.label}
                      step={r.factor < 0.1 ? 10 : 1}
                    />
                    <RemoveButton
                      onClick={() => setCloud((rows) => rows.filter((x) => x.id !== row.id))}
                      label={`Remove ${r.label}`}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between gap-3 text-xs text-caption">
                    <span className="truncate" title={r.examples}>
                      {r.examples}
                    </span>
                    <span className="shrink-0 tabular-nums">{num(row.count * r.factor)} units</span>
                  </div>
                </li>
              );
            })}
          </ul>
          <AddButton
            disabled={unused.length === 0}
            onClick={() =>
              setCloud((rows) => [...rows, { id: newId(), type: unused[0].key, count: 0 }])
            }
          >
            Add a resource type
          </AddButton>
          <p className="mt-3 text-xs text-body leading-relaxed">
            <b className="text-ink">Free, never counted:</b> {FREE_RESOURCES}. They are still
            scanned and reported.
          </p>
        </div>

        {/* SaaS: included in the plan (owner, 11 Dec 2026; facts company.list_price.saas_security) */}
        <div className="p-5 sm:p-6">
          <SectionTitle
            icon={Layers}
            title="3. SaaS security"
            meta="Included in the plan"
            hint="SaaS tenants are not counted as units and add nothing to this estimate."
          />
          <p className="mt-3 text-xs text-body leading-relaxed">
            <b className="text-ink">Platforms include:</b>{" "}
            {SAAS_PLATFORMS.map((p) => p.label).join(", ")}.
          </p>
        </div>

        {/* Code */}
        <div className="p-5 sm:p-6">
          <SectionTitle
            icon={FileCode2}
            title="4. Code security (optional)"
            meta={`${devs} developers`}
            hint="Active developers: anyone who committed to a scanned private repository in the last 90 days. GitHub and GitLab."
          />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Stepper value={devs} onChange={setDevs} label="developers" />
            <input
              type="range"
              min={0}
              max={500}
              step={5}
              value={Math.min(devs, 500)}
              onChange={(e) => setDevs(Number(e.target.value))}
              aria-label="Active developers"
              className="flex-1 min-w-[160px] accent-brand"
            />
          </div>
          <p className="mt-3 text-xs text-body">
            SAST, dependency checks with SBOM, secrets and infrastructure-as-code checks. App
            testing (DAST) is priced on request.
          </p>
        </div>

        {/* Running total */}
        <div className="sticky bottom-0 rounded-b-lg bg-brand-tint px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
          <span className="text-ink">
            <b className="tabular-nums">{num(est.units)}</b> units
            {est.units > 0 && <span className="text-caption"> · {est.size.label}</span>}
            {devs > 0 && <span className="text-caption"> · {devs} developers</span>}
          </span>
          <span className="text-ink">
            <b className="tabular-nums">{usd(est.monthly)}</b>{" "}
            <span className="text-caption">a month after discount</span>
          </span>
        </div>
      </div>

      {/* Summary */}
      <aside
        aria-live="polite"
        className="lg:sticky lg:top-24 rounded-lg bg-night text-white p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-on-night-muted">
            <CalculatorIcon className="w-3.5 h-3.5" /> Your estimate
          </div>
          {est.units > 0 && (
            <span
              className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold text-white"
              title={est.size.note}
            >
              {est.size.label}
            </span>
          )}
        </div>
        <div className="mt-4">
          <div className="text-xs text-on-night-muted">Total units</div>
          <div className="font-display font-semibold text-3xl tabular-nums">{num(est.units)}</div>
          <div className="text-xs text-on-night-muted tabular-nums">
            Cloud {num(est.cloudUnits)} · SaaS security included
            {devs > 0 && ` · ${devs} developers`}
          </div>
        </div>
        {est.empty && (
          <p className="mt-3 text-xs text-on-night-muted">
            Add your resources on the left to see a price.
          </p>
        )}

        <dl className="mt-5 pt-4 border-t border-white/10 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-on-night-muted">
              {active.name}: {num(est.billed)} units × {usd(active.unitPrice)}
            </dt>
            <dd className="tabular-nums">{usd(est.listUnits)}</dd>
          </div>
          {est.minApplied && (
            <p className="text-xs text-on-night-muted">Smallest bill is {MIN_UNITS} units.</p>
          )}
          {devs > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-on-night-muted">
                Code: {devs} developers × {usd(DEV_PRICE)}
              </dt>
              <dd className="tabular-nums">{usd(est.listCode)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 pt-2 border-t border-white/10">
            <dt className="text-on-night-muted">List price</dt>
            <dd className="tabular-nums">{usd(est.list)}</dd>
          </div>
          {[
            { k: "units", d: est.unitDisc },
            { k: "developers", d: est.codeDisc },
          ]
            .filter((x) => x.d.discount > 0)
            .map((x) => (
              <div key={x.k} className="flex justify-between gap-4">
                <dt className="text-pass-on-dark">
                  Volume discount, {x.d.level.label} ({Math.round(x.d.level.off * 1000) / 10}%
                  {x.d.capped ? ", capped" : ""})
                </dt>
                <dd className="tabular-nums whitespace-nowrap text-pass-on-dark">
                  −{usd(x.d.discount, true)}
                </dd>
              </div>
            ))}
          {est.discount === 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-on-night-muted">Volume discount</dt>
              <dd className="tabular-nums text-on-night-muted">{usd(0)}</dd>
            </div>
          )}
          {(est.unitDisc.capped || est.codeDisc.capped) && (
            <p className="text-xs text-on-night-muted">
              Capped: you never pay more than the price at the next volume level.
            </p>
          )}
        </dl>

        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-white">Total per month</span>
            <span className="font-display font-semibold text-4xl tabular-nums">{usd(est.monthly)}</span>
          </div>
          <div className="text-right text-sm text-on-night-muted tabular-nums">
            {usd(est.monthly * 12)} a year
          </div>
          {est.discount === 0 && est.units > 0 && (
            <p className="mt-2 text-xs text-on-night-muted">
              Volume discount starts at 500 units or 50 developers.
            </p>
          )}
        </div>

        {est.size.label === "Enterprise" && (
          <p className="mt-4 text-xs text-medium-on-dark">
            At this size an Enterprise contract usually costs less. Ask us.
          </p>
        )}

        {est.units > 0 && est.units <= FREE_UNITS && plan === "posture" && (
          <p className="mt-4 rounded-md bg-white/10 px-3 py-2 text-xs text-white">
            This estate fits the free plan (up to {FREE_UNITS} units) if you don't need Kubernetes, data-content or
            vulnerability scanning.
          </p>
        )}
        {est.units > 0 && est.units <= FREE_UNITS && plan === "complete" && (
          <p className="mt-4 rounded-md bg-white/10 px-3 py-2 text-xs text-white">
            Up to {FREE_UNITS} units: the free plan covers posture, identity, data and AI security checks through your cloud's APIs at no charge.
          </p>
        )}
        <div className="mt-6 grid gap-2">
          {est.units > 0 && est.units <= FREE_UNITS && (
            <BrandButton to="/start-free" search={{ from: "/pricing#calculator" }} className="w-full">
              Start free <ArrowRight className="w-4 h-4" />
            </BrandButton>
          )}
          <BrandButton to="/company/contact" className="w-full">
            Get a quote for this estimate <ArrowRight className="w-4 h-4" />
          </BrandButton>
          <BrandButton to="/audit-scan" variant="onDark" className="w-full">
            Start with a free audit scan
          </BrandButton>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-on-night-muted">
          List prices in US dollars, before tax. Your quote confirms the final price. Size is worked
          out from your units: {SIZES.map((s) => `${s.label} ${s.note.toLowerCase()}`).join("; ")}.
        </p>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------- page data */

const cloudCommon = [
  `${ENGINES} engines across seven clouds: posture (CSPM, KSPM), identity (CIEM), data (DSPM)`,
  `All ${FRAMEWORKS} compliance frameworks`,
  "CIEM and identity attack paths",
  "Threat detection mapped to MITRE ATT&CK",
  "Network, API, database and encryption posture",
  "AI assistant and a fix for every finding",
  "1-year finding history, email and Slack alerts",
  "Reports and exports in CSV, JSON and PDF",
];

const included = [
  {
    icon: Cloud,
    title: "Cloud security",
    price: `${usd(COMPLETE.unitPrice)}`,
    unit: "per unit a month",
    sub: `Posture plan ${usd(POSTURE.unitPrice)} per unit, without vulnerability scanning`,
    items: [
      ...cloudCommon,
      "Complete plan: agentless vulnerability and malware scanning with EPSS scoring",
    ],
  },
  {
    icon: Layers,
    title: "SaaS security",
    price: "Included",
    unit: "in the plan",
    sub: "Not counted as units; no separate SaaS price",
    items: [
      "Microsoft 365 with SharePoint, Dynamics 365, Google Workspace",
      "Okta, GitHub and GitLab organisation settings, Snowflake",
      "SaaS posture checks (SSPM) on each platform's settings",
      "Findings in the same console and reports as your clouds",
    ],
  },
  {
    icon: FileCode2,
    title: "Code security",
    price: usd(DEV_PRICE),
    unit: "per active developer a month",
    sub: "Lower rate above 50 and 200 developers",
    items: [
      "Static analysis (SAST)",
      "Dependency checks with SBOM (SCA)",
      "Secrets detection",
      "Infrastructure-as-code checks",
      "GitHub and GitLab repositories",
    ],
  },
];

const enterprise = [
  {
    icon: Building2,
    t: "Multi-tenant organisations",
    d: "For groups and for security providers running Onam for clients",
  },
  {
    icon: ClipboardCheck,
    t: "Custom compliance frameworks",
    d: "Build your own controls beside the standard frameworks",
  },
  { icon: KeyRound, t: "SSO / SAML 2.0", d: "Sign in through your identity provider" },
  { icon: Users2, t: "RBAC with custom roles", d: "Scope people to accounts, teams and products" },
  {
    icon: History,
    t: "Custom data retention",
    d: "Keep finding history as long as your policy needs",
  },
  {
    icon: Landmark,
    t: "Your region",
    d: "Hosting in the US, Europe, India or another region you choose",
  },
  { icon: Server, t: "On-premises deployment", d: "On request" },
  {
    icon: ShieldCheck,
    t: "Dedicated security engineer",
    d: "On request, plus a quarterly posture review",
  },
  { icon: LifeBuoy, t: "Priority support", d: "Service levels agreed in your contract" },
  {
    icon: ScrollText,
    t: "Custom contract and invoicing",
    d: "Terms and invoicing that fit your procurement",
  },
  {
    icon: Handshake,
    t: "Partner and marketplace buying",
    d: "Through a partner or a Microsoft Marketplace private offer",
  },
  { icon: Coins, t: "Volume pricing", d: "Contract rates above 10,000 units or 500 developers" },
];

type Cell = string | boolean;
const comparison: { label: string; cells: [Cell, Cell, Cell, Cell] }[] = [
  {
    label: "Price",
    cells: [
      "Free, once",
      `${usd(POSTURE.unitPrice)} / unit / month`,
      `${usd(COMPLETE.unitPrice)} / unit / month`,
      "Contract",
    ],
  },
  { label: "Cloud accounts", cells: ["1", "Unlimited", "Unlimited", "Unlimited, multi-tenant"] },
  { label: "Posture (CSPM, KSPM) and compliance", cells: [true, true, true, true] },
  { label: "Identity and permissions (CIEM)", cells: [false, true, true, true] },
  { label: "Sensitive data (DSPM)", cells: [false, true, true, true] },
  { label: "AI security assessment", cells: [false, true, true, true] },
  { label: "Agentless vulnerability and malware scanning", cells: [false, false, true, true] },
  { label: "Workload and container protection (CWPP)", cells: [false, false, true, true] },
  { label: "Connect your AI assistants, and the API", cells: [false, true, true, true] },
  {
    label: "SaaS security",
    cells: [false, "Included in the plan", "Included in the plan", "Included in the plan"],
  },
  {
    label: "Code security",
    cells: [
      "Sold separately",
      "Sold separately, per developer",
      "Sold separately, per developer",
      "Included in contract",
    ],
  },
  { label: "Continuous monitoring", cells: ["Scanned once", true, true, true] },
  { label: "Finding history", cells: ["The report you keep", "1 year", "1 year", "Custom"] },
  { label: "SSO / SAML 2.0 and custom roles", cells: [false, false, false, true] },
  {
    label: "Support",
    cells: ["Readout with our team", "Email", "Email", "Priority, agreed service levels"],
  },
];

const faqs = [
  {
    q: "What is a unit?",
    a: `A unit is how Onam counts what it protects. A virtual machine, a Kubernetes node or a cluster is 1 unit. Two databases are 1 unit, ten buckets are 1 unit and fifty functions are 1 unit. Identities, networks, security groups, disks, keys and logs count nothing. A unit costs ${usd(COMPLETE.unitPrice)} a month on the Complete plan and ${usd(POSTURE.unitPrice)} on the Posture plan.`,
  },
  {
    q: "We already have a vulnerability scanner. Do we have to pay for ours?",
    a: `No. Choose the Posture plan at ${usd(POSTURE.unitPrice)} per unit a month. You keep posture, compliance, identity (CIEM) and data (DSPM) checks; Onam does not run vulnerability or malware scans on your machines. You can move to Complete at any time.`,
  },
  {
    q: "How do you count resources that come and go?",
    a: "By the average over the month, not the peak. Autoscaling groups, short-lived containers and functions count at their average. Before you start you give us your numbers; after go-live we check them against Onam's daily scans.",
  },
  {
    q: "How do volume discounts work?",
    a: "Once your total reaches a level, every unit is cheaper: 8.3% off from 500 units, 16.7% from 1,000, 25% from 5,000 and 33% from 10,000. Code security is 8.3% off from 50 developers and 16.7% from 200. Just below a level, the price is capped at what the next level costs, so adding resources never lowers your bill.",
  },
  {
    q: "Is there a minimum?",
    a: `The smallest cloud bill is ${MIN_UNITS} units a month (${usd(MIN_UNITS * COMPLETE.unitPrice)} on Complete). Before that, a free one-time audit scan of one cloud account lets you see the findings first.`,
  },
  {
    q: "Is there a free plan?",
    a: `Yes. The free plan covers up to ${FREE_UNITS} units, counted the same way as the paid plans. It covers cloud security through your cloud's APIs: posture and compliance (CSPM), identity and permissions (CIEM), data security from what the APIs report (DSPM), and AI security (AI-SPM). Kubernetes posture, reading data to classify it, and vulnerability and malware scanning need a scanner or access inside your environment, so they are on paid plans. There is no card. Register at /start-free and our team emails your login details.`,
  },
  {
    q: "What does the free audit scan include?",
    a: "We connect to one cloud account through read-only posture scanning, run the checks once and walk you through the results in a 45-minute readout. Each finding is ranked by risk and comes with its fix and the compliance frameworks it affects. You keep the report. There is no charge and no commitment.",
  },
  {
    q: "Can we buy through our existing security or cloud partner?",
    a: "Often, yes. Onam works with security service providers and cloud partners who resell or run Onam for their clients, and Onam Security is available as a private offer on Microsoft Marketplace. Partners can send a request at onamsecurity.com/partners.",
  },
  {
    q: "Do you offer a nonprofit or academic discount?",
    a: "Yes. Contact sales. Verified nonprofits and academic institutions receive a discount.",
  },
  {
    q: "Is SaaS security priced separately?",
    a: "No. SaaS security is included in the plan: your SaaS tenants are not counted as units. Code security is sold separately, per active developer, alone or with a cloud plan.",
  },
  {
    q: `How do we get ${AI_PRODUCT}?`,
    a: `${AI_PRODUCT}, your AI security analyst and agentic SOC, is live. Onam connects its agents to your Onam Security data. It investigates findings, identifies the owner and raises a Jira or ServiceNow ticket for it, and carries out a fix only after your team approves that exact change; blocking goes through your own tools. There is no published price; book a demo and we will quote.`,
  },
];

/* ------------------------------------------------------------------- page */

function CellView({ v }: { v: Cell }) {
  if (v === true) return <Check className="w-4 h-4 text-brand" aria-label="Included" />;
  if (v === false) return <X className="w-4 h-4 text-on-night-muted" aria-label="Not included" />;
  return <span>{v}</span>;
}

function PricingPage() {
  const [open, setOpen] = useState<number | null>(0);
  const aiops = getSuite("aiops");

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="border-b border-line bg-white">
        {/* Phase 2 (SPEC 5.2): below 640 the free-plan box and its Start free button come before the lead, so the
            button ends above the consent strip on a 375 x 667 first visit. Layout only. */}
        <div className="max-w-7xl mx-auto flex flex-col px-4 sm:px-6 pt-8 pb-12 sm:pt-16 md:pt-24 md:pb-16">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-caption">
            Pricing
          </div>
          <h1 className="mt-4 max-w-3xl font-display font-semibold text-ink text-h1-sm sm:text-5xl tracking-tight leading-[1.08]">
            Prices you can work out before you call us
          </h1>
          <p className="order-3 mt-5 max-w-2xl text-base sm:order-none sm:text-lg text-body leading-relaxed">
            Onam Security is priced per unit for cloud, with SaaS security included in the plan, and per developer for code.
            Identity (CIEM) and data (DSPM) checks are in every cloud unit, with no add-ons. Enter
            your numbers below for a monthly estimate.
          </p>
          <div className="order-2 mt-6 sm:order-none sm:mt-8 flex flex-col gap-4 rounded-sm border border-brand/30 bg-brand-tint p-5 sm:flex-row sm:items-center sm:justify-between">
            {/* Below 640 the button follows the plan title (display: contents lets the three reorder). Layout only. */}
            <div className="contents sm:block">
              <div className="font-display font-semibold text-ink">
                Free plan: up to {FREE_UNITS} units of cloud security, free
              </div>
              <p className="order-3 -mt-2 text-sm text-body leading-relaxed sm:order-none sm:mt-1">
                Cloud security through your cloud's APIs: posture (CSPM), identity (CIEM), data (DSPM) and AI (AI-SPM) checks. No agent, no card. Kubernetes,
                data-content and vulnerability scanning are on paid plans.
              </p>
            </div>
            <BrandButton to="/start-free" search={{ from: "/pricing" }} className="order-2 shrink-0 self-start sm:order-none sm:self-auto">
              Start free <ArrowRight className="w-4 h-4" />
            </BrandButton>
          </div>
          <dl className="order-4 sm:order-none mt-6 grid sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-line">
            {[
              {
                k: "Cloud, Complete",
                v: usd(COMPLETE.unitPrice),
                u: "per unit a month",
                d: "Posture, CIEM, DSPM and vulnerability scanning",
              },
              {
                k: "Cloud, Posture",
                v: usd(POSTURE.unitPrice),
                u: "per unit a month",
                d: "For teams that already run a scanner",
              },
              {
                k: "SaaS",
                v: "Included",
                u: "in the plan",
                d: "SaaS tenants are not counted as units",
              },
              {
                k: "Code",
                v: usd(DEV_PRICE),
                u: "per developer a month",
                d: "SAST, SCA with SBOM, secrets, IaC",
              },
            ].map((x) => (
              <div key={x.k} className="p-5">
                <dt className="text-xs font-semibold text-caption">{x.k}</dt>
                <dd className="mt-2">
                  <span className="font-display font-semibold text-3xl text-ink tabular-nums">
                    {x.v}
                  </span>{" "}
                  <span className="text-sm text-caption">{x.u}</span>
                  <div className="mt-1.5 text-xs text-body">{x.d}</div>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <BrandButton href="#calculator" size="lg">
              Work out your price <ArrowRight className="w-4 h-4" />
            </BrandButton>
            <BrandButton to="/start-free" search={{ from: "/pricing" }} variant="secondary" size="lg">
              Start free (up to {FREE_UNITS} units)
            </BrandButton>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section
        id="calculator"
        className="bg-surface border-b border-line py-16 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-display font-semibold text-ink text-2xl md:text-3xl tracking-tight">
            Price calculator
          </h2>
          <p className="mt-2 max-w-2xl text-body">
            Choose a plan, add each type of resource you run, then any developers. SaaS security is included in the plan.
            Your size and price update as you go.
          </p>
          <div className="mt-8">
            <PriceCalculator />
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-display font-semibold text-ink text-2xl md:text-3xl tracking-tight">
            What each price includes
          </h2>
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {included.map((c) => (
              <div key={c.title} className="rounded-lg border border-line p-6 flex flex-col">
                <div className="flex items-center gap-2.5 text-ink">
                  <c.icon className="w-5 h-5 text-brand" />
                  <h3 className="font-display font-semibold text-lg">{c.title}</h3>
                </div>
                <div className="mt-4">
                  <span className="font-display font-semibold text-3xl text-ink tabular-nums">
                    {c.price}
                  </span>{" "}
                  <span className="text-sm text-caption">{c.unit}</span>
                </div>
                <p className="mt-1.5 text-xs text-body">{c.sub}</p>
                <ul className="mt-5 pt-5 border-t border-line space-y-2.5">
                  {c.items.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-ink">
                      <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise */}
      <section id="enterprise" className="bg-night text-white py-16 md:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-10">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-on-night-muted">
              Enterprise
            </div>
            <h2 className="mt-3 font-display font-semibold text-white text-3xl md:text-4xl tracking-tight">
              One contract for large and regulated estates
            </h2>
            <p className="mt-4 text-on-night-muted leading-relaxed">
              For organisations above 10,000 units or 500 developers, regulated industries, and
              security providers who run Onam for their own clients. Everything in Complete,
              including SaaS security, plus code security in one contract, with the controls and terms your procurement
              team expects.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BrandButton to="/company/contact" size="lg">
                Talk to sales <ArrowRight className="w-4 h-4" />
              </BrandButton>
              <BrandButton
                to="/request-demo"
                search={{ product: "security" }}
                variant="onDark"
                size="lg"
              >
                Book a demo
              </BrandButton>
            </div>
          </div>
          <ul className="grid sm:grid-cols-2 gap-px bg-white/10 rounded-lg overflow-hidden">
            {enterprise.map((e) => (
              <li key={e.t} className="bg-night p-5 flex gap-3">
                <e.icon className="w-5 h-5 text-brand-on-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-white">{e.t}</div>
                  <div className="mt-0.5 text-xs text-on-night-muted leading-relaxed">{e.d}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Compare */}
      <section className="bg-surface border-b border-line py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-display font-semibold text-ink text-2xl md:text-3xl tracking-tight">
            Compare plans
          </h2>
          <p className="mt-2 text-body">
            Cloud security plans, with SaaS security included. Code security is sold separately, alone
            or with any plan.
          </p>
          <ScrollRegion
            label="Plan comparison"
            className="mt-8 rounded-lg border border-line bg-white"
          >
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="bg-surface border-b border-line text-left">
                  <td className="px-5 py-4" />
                  {["Audit scan", "Posture", "Complete", "Enterprise"].map((h) => (
                    <th
                      key={h}
                      className={cn(
                        "px-5 py-4 font-display font-semibold",
                        h === "Complete" ? "text-brand" : "text-ink",
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-medium text-ink">{row.label}</td>
                    {row.cells.map((c, i) => (
                      <td key={i} className="px-5 py-3 text-body">
                        <CellView v={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
        </div>
      </section>

      <section id="aiops" className="bg-white pb-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-lg border border-line p-6 sm:p-8 grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div className="flex items-start gap-4">
              <IconTile icon={aiops.icon} color={aiops.color} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display font-semibold text-ink text-2xl tracking-tight">
                    {AI_PRODUCT}
                  </h2>
                  <StatusChip status="early" />
                </div>
                <p className="mt-2 text-sm text-body leading-relaxed max-w-2xl">
                  {AI_PRODUCT_TAGLINE} It works on your Onam Security findings: it identifies the
                  owner and raises a Jira or ServiceNow ticket for it, and carries out a fix only
                  after a person approves that exact change. Book a demo and we will quote.
                </p>
                <Link
                  to="/agentic-soc"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                >
                  What {AI_PRODUCT} does <ArrowRight className="w-3.5 h-3.5" aria-hidden />
                </Link>
              </div>
            </div>
            <BrandButton to="/request-demo" search={{ product: "agentic-soc" }} variant="secondary">
              Book a demo
            </BrandButton>
          </div>
        </div>
      </section>

      <MarketplaceStrip tone="surface" />

      {/* FAQ */}
      <section className="bg-white py-16 md:py-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }}
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            <HelpCircle className="w-3.5 h-3.5" /> Pricing questions
          </div>
          <h2 className="mt-3 font-display font-semibold text-ink text-3xl tracking-tight">
            Things people ask before buying
          </h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full text-left py-5 flex items-center justify-between gap-4"
                  >
                    <span className="font-display font-semibold text-ink">{f.q}</span>
                    <span
                      className={cn(
                        "shrink-0 text-caption transition-transform",
                        isOpen && "rotate-45 text-brand",
                      )}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                  {isOpen && <div className="pb-5 text-body leading-relaxed">{f.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub, index and utility pages. */}
      <OfferBand title="See Onam on your own cloud" />
    </SiteLayout>
  );
}
