import { type LucideIcon, AlertTriangle, ArrowRight, ChevronRight } from "@/components/site/icons";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { scrollRegion } from "@/components/site/ledger/ScrollRegion";
import { OfferBand, BTN_PRIMARY, BTN_SECONDARY } from "@/components/site/ledger/OfferBand";
import { Band, type BandType } from "@/components/site/ledger/Band";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { RuledList } from "@/components/site/ledger/LedgerTable";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductDemo, type ClipKey } from "@/components/site/DemoVideos";
import { HeroIllustration, type HeroImage } from "@/components/site/HeroIllustration";
import { VideoSection } from "@/components/site/VideoEmbed";
import type { VideoKey } from "@/data/videos";
import { WhatYouGetGrid } from "@/components/site/product/ProductSections";
import { HowItWorksStepper } from "@/components/site/product/HowItWorksStepper";
import { WholePicture } from "@/components/site/product/DataFlow";
import { productExtras } from "@/data/product-sections";

export type FaqItem = { q: string; a: string };
export type RelatedLink = { label: string; href: string };

export type ProductPageData = {
  icon: LucideIcon;
  iconColor: string;
  label: string;
  question: string;
  headline: string;
  sub: string;
  /** <meta name="description">, max 155 chars, keyword first. Falls back to `sub`. */
  metaDescription?: string;
  painPoint: string;
  mechanism: string[];
  whatYouGet: string[];
  faqs: FaqItem[];
  related: RelatedLink[];
  chips?: string[];
  /** Which product-demo clips to show in the "See it live" section. */
  demoClips?: ClipKey[];
  /** Hide the "See it live" section when no console clip shows this capability. */
  hideDemo?: boolean;
  /** Reviewed header illustration shown under the hero stats. */
  heroImage?: HeroImage;
  /** Hero stat tiles; defaults to the platform-wide four. */
  stats?: { v: string; l: string }[];
  /** Side card in "Why it matters"; defaults to the detection framing. */
  risk?: { title: string; body: string; tagline: string };
  /** Closing CTA heading suffix and line; default to the connect-your-cloud framing. */
  ctaWhere?: string;
  ctaLine?: string;
  /** The product's own docs; engine pages (/platform/*) default to Onam Security's. */
  docsHref?: string;
  /** Preselects the product on /request-demo; engine pages default to "security". */
  demoProduct?: "security" | "agentic-soc";
};

/** Onam Security's docs home — the same link the Products menu uses for Security. */
const SECURITY_DOCS = "/docs/security/overview";

/** Engine pages live under /platform/*; they belong to Onam Security. */
function useEngineContext(data: ProductPageData) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isEngine = pathname.startsWith("/platform/");
  const product = data.demoProduct ?? (isEngine ? "security" : undefined);
  return {
    isEngine,
    docsHref: data.docsHref ?? (isEngine ? SECURITY_DOCS : "/docs"),
    demoSearch: product ? { product } : undefined,
  };
}

const defaultStats = [
  { v: "Every cloud", l: "AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes" },
  { v: "Read-only", l: "cloud roles: nothing to install for posture scanning" },
  { v: "Every finding", l: "comes with fix guidance and an AI fix prompt" },
  { v: "Per control", l: "audit evidence for the frameworks your auditors ask for" },
];

const anchors = [
  { id: "why-it-matters", label: "Why it matters" },
  { id: "how-it-works", label: "How it works" },
  { id: "what-you-get", label: "What you get" },
  { id: "live-demo", label: "How it looks" },
  { id: "faq", label: "FAQ" },
];

function splitBullet(b: string): { title: string; desc: string } {
  const idx = Math.min(
    ...[" — ", ": "].map((s) => {
      const i = b.indexOf(s);
      return i === -1 ? Number.POSITIVE_INFINITY : i;
    }),
  );
  if (!Number.isFinite(idx)) return { title: b, desc: "" };
  const sep = b.slice(idx, idx + (b.slice(idx).startsWith(" — ") ? 3 : 2));
  return { title: b.slice(0, idx).trim(), desc: b.slice(idx + sep.length).trim() };
}

function Hero({ data }: { data: ProductPageData }) {
  const ctx = useEngineContext(data);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      {ctx.isEngine && (
        <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-[75rem] px-4 pt-4 md:px-8 xl:px-0">
          <ol className="flex items-center gap-1.5 text-sm text-caption">
            <li>
              <Link to="/platform" className="inline-flex min-h-6 items-center font-medium hover:text-brand">
                Onam Security
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-3.5 w-3.5 text-subtle" />
            </li>
            <li aria-current="page" className="font-semibold text-ink">
              {data.label}
            </li>
          </ol>
        </nav>
      )}
      {/* Band 1, hero (SPEC 1.3): two buttons, the docs as a text link; the CTA block ends above the consent strip
          at 375 x 667. The question moves from an eyebrow to the rail label, same words. */}
      <StatementCapture
        hero
        ground="white"
        label={data.question}
        title={data.headline}
        lead={data.sub}
        actions={
          <>
            <div className="flex flex-wrap gap-3">
              <Link to="/start-free" search={{ from: pathname } as never} className={cn(BTN_PRIMARY, "gap-2")}>
                Start free <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to="/request-demo" search={ctx.demoSearch as never} className={BTN_SECONDARY}>
                Book a demo
              </Link>
            </div>
            <Link to={ctx.docsHref as never} className="ledger-link inline-flex min-h-8 items-center text-base font-semibold">
              Read the docs
            </Link>
          </>
        }
        capture={data.heroImage ? <HeroIllustration image={data.heroImage} /> : undefined}
        figures={(data.stats ?? defaultStats).map((st) => ({ value: st.v, label: st.l }))}
      />
    </>
  );
}

function StickyNav({ hideDemo }: { hideDemo: boolean }) {
  const visible = anchors.filter((a) => !(hideDemo && a.id === "live-demo"));
  return (
    <nav aria-label="On this page" className="sticky top-16 z-30 border-y border-line bg-white">
      {/* A keyboard-reachable scroller at 375 (SPEC 7.1, QA-UI finding 3). */}
      <div
        {...scrollRegion("Sections on this page")}
        className="mx-auto flex h-12 w-full max-w-[75rem] items-center justify-start gap-1 overflow-x-auto px-4 md:px-8 xl:px-0"
      >
        {visible.map((a) => (
          <a
            key={a.id}
            href={`#${a.id}`}
            className="inline-flex min-h-8 items-center whitespace-nowrap px-3 text-sm font-medium text-caption first:pl-0 hover:text-brand"
          >
            {a.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/**
 * "Why it matters" (SPEC 1.4 asks for band 5 or a statement). No sourced number fits these pages, and a statement
 * (type 1) would sit next to the type 1 hero, so it is a type 2 ruled band: the first sentence as the H2, the rest
 * as the lead, and the risk (when given) as one ruled definition row instead of a card with an icon tile.
 */
function WhyItMatters({ data }: { data: ProductPageData }) {
  const [first, ...rest] = data.painPoint.split(/(?<=[.!?])\s+/);
  const risk = data.risk;
  return (
    <Band type={2} id="why-it-matters" label="Why this matters" title={first} lead={rest.join(" ")}>
      {risk && (
        <div className="grid gap-1 border-y border-l-2 border-line border-l-critical py-4 pl-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-6">
          <h3 className="flex items-start gap-2 text-base font-semibold text-ink">
            <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-critical" aria-hidden />
            {risk.title}
          </h3>
          <div className="text-body">
            <p>{risk.body}</p>
            <p className="mt-3 font-sans tabular-nums text-xs text-caption">{risk.tagline}</p>
          </div>
        </div>
      )}
    </Band>
  );
}

function HowItWorks({ data }: { data: ProductPageData }) {
  return (
    <Band type={4} id="how-it-works" ground="white" label="How it works" title={`How ${data.label} works`}>
      <ol className="divide-y divide-line border-y border-line">
        {data.mechanism.map((step, i) => (
          <li key={i} className="flex items-start gap-5 py-5">
            <div className="w-6 shrink-0 font-sans tabular-nums text-xs text-caption">
              {String(i + 1).padStart(2, "0")}
            </div>
            <p className="text-base text-ink">{step}</p>
          </li>
        ))}
      </ol>
    </Band>
  );
}

function WhatYouGet({ data }: { data: ProductPageData }) {
  return (
    <Band type={2} id="what-you-get" label="What you get" title="What you see in the console">
      {data.chips && data.chips.length > 0 && (
        <ul className="mb-8 flex flex-wrap gap-2">
          {data.chips.map((c) => (
            <li key={c} className="rounded-sm border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink">
              {c}
            </li>
          ))}
        </ul>
      )}
      <RuledList
        items={data.whatYouGet.map((b) => {
          const { title, desc } = splitBullet(b);
          return { term: title, detail: desc || undefined };
        })}
      />
    </Band>
  );
}

/** Closing offer band (SPEC 9.2): replaces CtaAndRelated; "See pricing" is the tertiary link, related capabilities the link row. */
function CtaAndRelated({ data }: { data: ProductPageData }) {
  const ctx = useEngineContext(data);
  const isSoc = data.demoProduct === "agentic-soc";
  return (
    <OfferBand
      title={`See ${data.label} ${data.ctaWhere ?? "on your own cloud"}`}
      line={data.ctaLine ?? "Book a demo. We walk through it on sample data, or on one of your accounts if you want to connect it."}
      lead={isSoc ? "demo" : "start"}
      product={ctx.demoSearch?.product}
      tertiary={{ label: "See pricing", to: "/pricing" }}
      related={data.related.map((r) => ({ label: r.label, to: r.href }))}
      relatedLabel="Related capabilities"
    />
  );
}

/** A section component that renders its own <section>, tagged with its band type for the standard checker. */
function Tagged({ type, children }: { type: BandType; children: ReactNode }) {
  return <div data-band={type}>{children}</div>;
}

export function ProductPageTemplate({
  data,
  extra,
  video,
  short,
}: {
  data: ProductPageData;
  extra?: ReactNode;
  /** Short Q&A video (click-to-play) shown after "Why it matters". */
  video?: VideoKey;
  /** Optional one-minute animated Short, shown after the main video. */
  short?: { video: VideoKey; title: string };
}) {
  const { sections, screen, flow } = productExtras(data);
  // A real console capture in "What you get" replaces the coded recreation.
  const hideDemo = Boolean(data.hideDemo || screen);
  // Band sequence (SPEC 1.4): 1 hero, anchor bar, 2 why, [video], 3 whole picture, 4 how, 2 what you get,
  // 3 console, [extra], 6 FAQ, 7 offer.
  return (
    <SiteLayout>
      <Hero data={data} />
      <StickyNav hideDemo={hideDemo} />
      <WhyItMatters data={data} />
      {video && <VideoSection video={video} title={`${data.label} in two minutes`} />}
      {short && <VideoSection video={short.video} eyebrow="One-minute short" title={short.title} />}
      {flow && (
        <Tagged type={3}>
          <WholePicture spec={flow} />
        </Tagged>
      )}
      {sections ? (
        <Tagged type={4}>
          <HowItWorksStepper label={data.label} sections={sections} />
        </Tagged>
      ) : (
        <HowItWorks data={data} />
      )}
      {sections ? (
        <WhatYouGetGrid label={data.label} sections={sections} screen={screen} />
      ) : (
        <WhatYouGet data={data} />
      )}
      {!hideDemo && (
        <Tagged type={3}>
          <ProductDemo
            id="live-demo"
            compact
            tone="white"
            clips={data.demoClips ?? ["dashboard", "scan"]}
            eyebrow="Recreation with sample data"
            title={`How ${data.label} looks in Onam.`}
            gradientWords="looks in Onam."
            subtitle="A recreation of the Onam console with sample data: the screens and finding types your team works with."
          />
        </Tagged>
      )}
      {extra}
      <RuledFaq faqs={data.faqs} />
      <CtaAndRelated data={data} />
    </SiteLayout>
  );
}
