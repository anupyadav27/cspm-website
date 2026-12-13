import { Link } from "@tanstack/react-router";
import { ArrowRight, type LucideIcon } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductDemo } from "@/components/site/DemoVideos";
import { AI_PRODUCT } from "@/data/ai-product";
import { FrameworkWall } from "@/components/site/solutions/CoverageAndCompliance";
import {
  AcrossThePlatform,
  Tagged,
  industryPlatformNotes,
  type PlatformNotes,
} from "@/components/site/CloudSolutionTemplate";
import { Band } from "@/components/site/ledger/Band";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { RuledList } from "@/components/site/ledger/LedgerTable";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand, BTN_PRIMARY, BTN_SECONDARY } from "@/components/site/ledger/OfferBand";

export type IndustryUseCase = { icon: LucideIcon; iconColor: string; title: string; body: string };
export type IndustryFeature = { title: string; body: string };
export type IndustryRegulation = { name: string; note: string };
export type IndustryStat = { value: string; label: string };
export type IndustryFaq = { q: string; a: string };

export type IndustrySolutionData = {
  breadcrumb: string;
  headline: string;
  sub: string;
  /** <meta name="description">, max 155 chars, keyword first. Falls back to `sub`. */
  metaDescription?: string;
  industryName: string;
  stats: IndustryStat[];
  useCases: IndustryUseCase[];
  regulations: IndustryRegulation[];
  whyChoose: IndustryFeature[];
  faqs: IndustryFaq[];
  /** Overrides for the "Across the platform" cards. Defaults come from industryPlatformNotes. */
  platform?: Partial<PlatformNotes>;
};

/**
 * Band 1, hero (SPEC 1.3): left-aligned, the breadcrumb label in the rail, stats in the figures row, no watermark
 * backdrop. The hero's two buttons keep their labels.
 */
function Hero({ data }: { data: IndustrySolutionData }) {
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
          <a href="#platform" className={BTN_SECONDARY}>
            See the whole platform
          </a>
        </div>
      }
      figures={data.stats.map((st) => ({ value: st.value, label: st.label }))}
    />
  );
}

/** Band 2: use cases as a ruled list (the icon card grid goes). */
function UseCases({ data }: { data: IndustrySolutionData }) {
  return (
    <Band
      type={2}
      ground="white"
      label="Use cases"
      title={`What ${data.industryName.toLowerCase()} teams solve with Onam Security`}
    >
      <RuledList items={data.useCases.map((u) => ({ term: u.title, detail: u.body }))} />
    </Band>
  );
}

/** Band 2: regulations (the framework wall, already a ruled set). */
function Regulations({ data }: { data: IndustrySolutionData }) {
  return (
    <Tagged type={2}>
      <FrameworkWall
        heading="Regulations & frameworks Onam Security maps to"
        lead="Each finding is mapped to the controls it affects, and each framework is scored from the latest scan."
        frameworks={data.regulations.map((r) => ({ name: r.name, note: r.note }))}
      />
    </Tagged>
  );
}

/** Band 1, statement only (no cleared capture): why choose, as a ruled list instead of check-icon cards. */
function WhyChoose({ data }: { data: IndustrySolutionData }) {
  return (
    <Band type={1} label="Why Onam" title={`Why Onam fits ${data.industryName.toLowerCase()}`}>
      <RuledList items={data.whyChoose.map((f) => ({ term: f.title, detail: f.body }))} />
    </Band>
  );
}

/** Band 7 (SPEC 9.2): replaces CTA; "See pricing" is the tertiary link. */
function CTA({ data }: { data: IndustrySolutionData }) {
  return (
    <OfferBand
      title={`See Onam on your ${data.industryName.toLowerCase()} cloud`}
      line="Security evidence mapped to your frameworks, one inventory of what you run, cost you can attribute, and a recovery plan you can check, all in one platform."
      tertiary={{ label: "See pricing", to: "/pricing" }}
    />
  );
}

export function IndustrySolutionTemplate({ data }: { data: IndustrySolutionData }) {
  // Band sequence (SPEC 1.4): 1 hero, 2 across the platform, 3 console, 2 use cases, 1 why choose, 2 regulations,
  // 6 FAQ, 7 offer.
  return (
    <SiteLayout>
      <Hero data={data} />
      <AcrossThePlatform
        title={`One platform for ${data.industryName.toLowerCase()} teams`}
        lead={`Security evidence is covered in detail below. ${AI_PRODUCT}, your AI security analyst, works from the same findings.`}
        notes={{ ...industryPlatformNotes(data.industryName), ...data.platform }}
      />
      <Tagged type={3}>
        <ProductDemo
          compact
          tone="white"
          clips={["compliance", "risk", "datasec"]}
          eyebrow="Recreation with sample data"
          title="Evidence, in the Onam Security console."
          gradientWords="Onam Security console."
          subtitle="An animated walkthrough of Onam console views with demo-account data: compliance scores, FAIR-style risk estimates and data classification."
        />
      </Tagged>
      <UseCases data={data} />
      <WhyChoose data={data} />
      <Regulations data={data} />
      <RuledFaq faqs={data.faqs} />
      <CTA data={data} />
    </SiteLayout>
  );
}
