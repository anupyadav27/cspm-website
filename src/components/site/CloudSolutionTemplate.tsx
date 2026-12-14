import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, type LucideIcon } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductDemo } from "@/components/site/DemoVideos";
import { StatusChip } from "@/components/site/system";
import { getSuite, type SuiteKey } from "@/data/product-suite";
import { AI_PRODUCT } from "@/data/ai-product";
import { CloudLogo } from "@/components/site/CloudLogo";
import { CompassMark } from "@/components/site/Logo";
import { CoverageMap, FrameworkWall } from "@/components/site/solutions/CoverageAndCompliance";
import { Band, type BandType } from "@/components/site/ledger/Band";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { StepsRule } from "@/components/site/ledger/StepsRule";
import { RuledList } from "@/components/site/ledger/LedgerTable";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand, BTN_PRIMARY, BTN_SECONDARY } from "@/components/site/ledger/OfferBand";

export type CloudFeature = { icon: LucideIcon; iconColor: string; title: string; body: string };
export type CloudStep = { title: string; body: string };
export type CloudStat = { value: string; label: string };
export type CloudFaq = { q: string; a: string };
export type CloudRelated = { label: string; href: string; blurb: string };

export type CloudSolutionData = {
  breadcrumb: string;
  headline: string;
  sub: string;
  /** <meta name="description">, max 155 chars, keyword first. Falls back to `sub`. */
  metaDescription?: string;
  docsHref: string;
  stats: CloudStat[];
  servicesHeading?: string;
  services: string[];
  servicesPlusNote?: string;
  frameworks: string[];
  setupSteps: CloudStep[];
  featuresHeading: string;
  features: CloudFeature[];
  faqs: CloudFaq[];
  /**
   * Internal links out to the platform and glossary clusters. These exist for
   * topical clustering as much as for readers — GSC showed the cloud pages
   * ranking at position 23–30 with almost no internal links pointing between
   * them and the concept pages that share their intent.
   */
  related?: CloudRelated[];
  cloudName: string;
  /** Overrides for the "Across the platform" cards. Defaults come from cloudPlatformNotes. */
  platform?: Partial<PlatformNotes>;
};

/** A section component that renders its own <section>, tagged with its band type for the standard checker. */
export function Tagged({ type, children }: { type: BandType; children: ReactNode }) {
  return <div data-band={type}>{children}</div>;
}

/**
 * Band 1, hero (SPEC 1.3). Left-aligned; the breadcrumb label moves to the rail; the stats move into the figures row;
 * the cloud and Onam lockup sits under the buttons so nothing tall is above the H1 (CTA block above the consent strip
 * at 375 x 667). The watermark backdrop goes (no abstract art).
 */
function Hero({ data }: { data: CloudSolutionData }) {
  return (
    <StatementCapture
      hero
      ground="white"
      label={data.breadcrumb}
      title={data.headline}
      lead={data.sub}
      actions={
        <div className="flex flex-wrap gap-3">
          <Link to="/request-demo" className={`${BTN_PRIMARY} gap-2`}>
            Book a live demo <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a href={data.docsHref} className={BTN_SECONDARY}>
            How to connect {data.cloudName}
          </a>
        </div>
      }
      after={
        <span className="inline-flex items-center gap-3 rounded-sm border border-line bg-white px-4 py-2">
          <CloudLogo name={data.cloudName} height={24} maxWidth={140} nameClassName="text-base font-semibold text-ink" />
          <span aria-hidden className="h-5 w-px bg-line" />
          <span className="inline-flex items-center gap-1.5 font-display text-base font-semibold text-brand">
            <CompassMark size={18} /> Onam
          </span>
        </span>
      }
      figures={data.stats.map((st) => ({ value: st.value, label: st.label }))}
    />
  );
}

function Services({ data }: { data: CloudSolutionData }) {
  return (
    <Tagged type={2}>
      <CoverageMap
        heading={data.servicesHeading ?? `Services we monitor on ${data.cloudName}`}
        cloudName={data.cloudName}
        services={data.services}
        plusNote={data.servicesPlusNote}
      />
    </Tagged>
  );
}

function Frameworks({ data }: { data: CloudSolutionData }) {
  return (
    <Tagged type={5}>
      <FrameworkWall
        heading="Evidence for the frameworks your auditors ask about"
        lead={`Onam maps every ${data.cloudName} finding to the controls it affects and scores each framework from the latest scan.`}
        frameworks={data.frameworks.map((name) => ({ name }))}
      />
    </Tagged>
  );
}

/** Band 4: setup steps on a single rule (the numbered circle cards go). */
function SetupSteps({ data }: { data: CloudSolutionData }) {
  return (
    <Band
      type={4}
      label="Onboarding"
      title={`Connect ${data.cloudName} in 3 steps`}
      lead="From consent to your first findings, with no agents to install for posture scanning."
    >
      <StepsRule steps={data.setupSteps.map((st) => ({ title: st.title, body: st.body }))} />
    </Band>
  );
}

/** Band 2: differentiators as a ruled list (the 3-card icon grid goes). */
function Features({ data }: { data: CloudSolutionData }) {
  return (
    <Band type={2} ground="white" label="Differentiators" title={data.featuresHeading}>
      <RuledList items={data.features.map((f) => ({ term: f.title, detail: f.body }))} />
    </Band>
  );
}

/**
 * Related reading as a ruled list (band type 2). Kept as its own band so its heading, intro and each link's blurb
 * stay on the page (SEO no-regression); only the em-dash in the heading goes (SPEC 10).
 */
function RelatedReading({ items, cloudName }: { items: CloudRelated[]; cloudName: string }) {
  if (!items.length) return null;
  return (
    <Band
      type={2}
      ground="white"
      label="Related reading"
      title={`${cloudName} security: related reading`}
      lead={`How the engines behind ${cloudName} coverage work, and what the categories actually mean.`}
    >
      <RuledList
        items={items.map((r) => ({
          term: (
            <Link to={r.href} className="ledger-link">
              {r.label}
            </Link>
          ),
          detail: r.blurb,
        }))}
      />
    </Band>
  );
}

/**
 * Band 7 (SPEC 9.2): replaces CTA. "How to connect {cloud}" is its tertiary link; "See pricing" sits in the link row.
 */
function CTA({ data }: { data: CloudSolutionData }) {
  return (
    <OfferBand
      title={`See Onam on your ${data.cloudName} environment`}
      line="Connect once with read-only access. Every Onam product you use works from the same discovery, so your accounts are connected once."
      tertiary={{ label: `How to connect ${data.cloudName}`, to: data.docsHref }}
      related={[{ label: "See pricing", to: "/pricing" }]}
    />
  );
}

/* ───────────────────────── Onam Security and Onam AI ─────────────────────────
 * Onam Security and Onam AI on this cloud or industry (Estate, FinOps and DRM cards
 * removed 17 Nov 2026: retired). Every sentence is taken from src/data/product-suite.ts,
 * src/data/operations.ts and the docs. Do not add a cloud-specific claim the docs do
 * not make.
 */

export type PlatformNotes = { security: string; aiops: string };

export function cloudPlatformNotes(cloudName: string): PlatformNotes {
  const isAws = cloudName === "AWS";
  return {
    security: `Posture, identity, attack paths, workloads and compliance for ${cloudName}. The detail is on the rest of this page.`,
    aiops: isAws
      ? `${AI_PRODUCT}, your AI security analyst and agentic SOC, answers questions about your Onam Security findings, attack paths and data security and masks recognised sensitive values. It identifies the owner of each finding and raises a Jira or ServiceNow ticket for it, and carries out the fix in your AWS account once a named person approves it.`
      : `${AI_PRODUCT}, your AI security analyst and agentic SOC, answers questions about your Onam Security findings and proposes fixes a person approves. It starts with AWS; nothing is executed in ${cloudName}.`,
  };
}

export function industryPlatformNotes(industryName: string): PlatformNotes {
  const who = industryName.toLowerCase();
  return {
    security: `Posture, identity, data security and compliance evidence for ${who} workloads. The detail is on the rest of this page.`,
    aiops:
      `${AI_PRODUCT}, your AI security analyst and agentic SOC, answers questions about your Onam Security data with evidence behind every answer and recognised sensitive values masked. It carries out a fix only after a person approves that exact change.`,
  };
}

const PLATFORM_ORDER: SuiteKey[] = ["security", "aiops"];

/**
 * Band 2: the two products side by side as ruled columns (no icon tiles or cards, SPEC 1.4). Also used by
 * IndustrySolutionTemplate and /solutions/government.
 */
export function AcrossThePlatform({
  title,
  lead,
  notes,
}: {
  title: string;
  lead: string;
  notes: PlatformNotes;
}) {
  return (
    <Band type={2} id="platform" label={`Onam Security and ${AI_PRODUCT}`} title={title} lead={lead}>
      <div className="grid border-t border-line md:grid-cols-2 md:gap-6">
        {PLATFORM_ORDER.map((key) => {
          const p = getSuite(key);
          return (
            <div key={key} className="flex flex-col border-b border-line py-6">
              <p className="font-mono text-xs uppercase tracking-[0.04em] text-caption">{p.stage}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-medium text-ink">
                  <Link to={p.href} className="hover:text-brand">
                    {p.name}
                  </Link>
                </h3>
                {key === "aiops" && <StatusChip status="early" />}
              </div>
              <p className="mt-3 flex-1 text-base text-body">{notes[key]}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                <Link to={p.href} className="inline-flex min-h-8 items-center gap-1 text-brand underline decoration-1 underline-offset-[3px] hover:decoration-2">
                  {key === "security" ? "All security engines" : `About ${p.name}`}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link to={p.docs} className="inline-flex min-h-8 items-center text-body hover:text-brand">
                  Docs
                </Link>
                <Link to="/request-demo" search={{ product: key === "aiops" ? "agentic-soc" : key }} className="inline-flex min-h-8 items-center text-body hover:text-brand">
                  Book a demo
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </Band>
  );
}

export function CloudSolutionTemplate({ data }: { data: CloudSolutionData }) {
  // Band sequence (SPEC 1.4): 1 hero, 2 across the platform, 4 setup, 2 services, type-5 band for the framework list, 3 console,
  // 2 differentiators, 6 FAQ, 7 offer.
  return (
    <SiteLayout>
      <Hero data={data} />
      <AcrossThePlatform
        title={`Onam on ${data.cloudName}`}
        lead={`Connect ${data.cloudName} once. Onam Security is covered in detail below; ${AI_PRODUCT} works from the same findings.`}
        notes={{ ...cloudPlatformNotes(data.cloudName), ...data.platform }}
      />
      <SetupSteps data={data} />
      <Services data={data} />
      <Frameworks data={data} />
      <Tagged type={3}>
        <ProductDemo
          compact
          tone="white"
          clips={["onboard", "assets", "dashboard"]}
          eyebrow="Recreation with sample data"
          title={`${data.cloudName} in the Onam Security console.`}
          gradientWords="Onam Security console."
          subtitle="A recreation of the Onam console with sample data: connect, inventory and posture in one view."
        />
      </Tagged>
      <Features data={data} />
      <RuledFaq faqs={data.faqs} />
      <RelatedReading items={data.related ?? []} cloudName={data.cloudName} />
      <CTA data={data} />
    </SiteLayout>
  );
}
