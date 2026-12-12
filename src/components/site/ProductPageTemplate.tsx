import { type LucideIcon, AlertTriangle, ArrowRight, ChevronRight } from "@/components/site/icons";
import { ComicFaq } from "@/components/site/ComicFaq";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ProductDemo, type ClipKey } from "@/components/site/DemoVideos";
import { HeroIllustration, type HeroImage } from "@/components/site/HeroIllustration";
import { VideoSection } from "@/components/site/VideoEmbed";
import type { VideoKey } from "@/data/videos";
import { CLOUDS, CSPM_POSTURE_RULES, FRAMEWORKS, SERVICES, fmt } from "@/lib/product-facts";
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
  demoProduct?: "security" | "aiops";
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
  { v: fmt(CSPM_POSTURE_RULES), l: "posture rule definitions" },
  { v: String(CLOUDS), l: "cloud providers" },
  { v: String(SERVICES), l: "cloud services" },
  { v: String(FRAMEWORKS), l: "compliance frameworks" },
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
  return (
    <section className="relative overflow-hidden border-b border-line bg-white">
      
      <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-16 md:pt-28 md:pb-20">
        {ctx.isEngine && (
          <nav aria-label="Breadcrumb" className="-mt-12 mb-10 flex">
            <ol className="flex items-center gap-1.5 text-sm text-caption">
              <li>
                <Link to="/platform" className="font-medium hover:text-brand transition">
                  Onam Security
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="w-3.5 h-3.5 text-subtle" />
              </li>
              <li aria-current="page" className="font-semibold text-ink">
                {data.label}
              </li>
            </ol>
          </nav>
        )}
        <div className="max-w-3xl">
        <p className="text-[15px] font-semibold text-brand-hover">{data.question}</p>
        <h1 className="mt-3 font-display font-bold text-ink text-4xl md:text-5xl tracking-tight leading-[1.1]">
          {data.headline}
        </h1>
        <p className="mt-6 text-lg text-body leading-relaxed">{data.sub}</p>
        </div>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <BrandButton to="/start-free" search={{ from: pathnameForCta() }} size="lg">Start free <ArrowRight className="w-4 h-4" /></BrandButton>
          <BrandButton to="/request-demo" search={ctx.demoSearch} size="lg" variant="secondary">Book a demo</BrandButton>
          <BrandButton to={ctx.docsHref} size="lg" variant="secondary">Read the docs</BrandButton>
        </div>

        <dl className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-y-6 border-t border-line pt-6">
          {(data.stats ?? defaultStats).map((s) => (
            <div key={s.l} className="pr-6">
              <dt className="order-2 text-sm text-caption mt-1">{s.l}</dt>
              <dd className="text-2xl font-display font-bold text-ink">{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {data.heroImage && (
        <div className="relative px-6 pb-16">
          <HeroIllustration image={data.heroImage} />
        </div>
      )}
    </section>
  );
}

function StickyNav({ data, hideDemo }: { data: ProductPageData; hideDemo: boolean }) {
  const visible = anchors.filter((a) => !(hideDemo && a.id === "live-demo"));
  return (
    <div className="sticky top-16 z-30 bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-6 h-12 flex items-center justify-center gap-1 overflow-x-auto">
        {visible.map((a) => (
          <a key={a.id} href={`#${a.id}`}
             className="px-3 py-1.5 text-xs md:text-sm font-medium text-caption hover:text-brand transition whitespace-nowrap">
            {a.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function WhyItMatters({ data }: { data: ProductPageData }) {
  const [first, ...rest] = data.painPoint.split(/(?<=[.!?])\s+/);
  const risk = data.risk;
  return (
    <section id="why-it-matters" className="bg-surface border-b border-line py-24">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-5 gap-10">
        <div className={risk ? "lg:col-span-3" : "lg:col-span-5 max-w-3xl"}>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            Why this matters
          </div>
          <h2 className="mt-2 font-display font-bold text-ink text-2xl md:text-3xl leading-tight tracking-tight">
            {first}
          </h2>
          <p className="mt-5 text-body leading-relaxed text-base">{rest.join(" ")}</p>
        </div>
        {risk && <div className="lg:col-span-2">
          <div className="h-full bg-white border border-line rounded-sm p-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl grid place-items-center shrink-0 bg-critical-tint">
                <AlertTriangle className="w-5 h-5 text-critical" />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink text-lg">{risk.title}</h3>
                <p className="mt-2 text-sm text-body leading-relaxed">{risk.body}</p>
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-line flex items-center gap-2 text-xs text-body">
              <span className="inline-flex w-2 h-2 rounded-full bg-critical" />
              <span className="font-medium">{risk.tagline}</span>
            </div>
          </div>
        </div>}
      </div>
    </section>
  );
}

function HowItWorks({ data }: { data: ProductPageData }) {
  return (
    <section id="how-it-works" className="py-24 border-b border-line bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
          How it works
        </div>
        <h2 className="mt-2 font-display font-bold text-ink text-3xl md:text-4xl tracking-tight">
          How {data.label} works
        </h2>
      </div>
      <div className="mt-10 max-w-4xl mx-auto px-6">
        <ol className="divide-y divide-line border-y border-line">
          {data.mechanism.map((step, i) => (
            <li key={i} className="py-5 flex gap-5 items-start">
              <div className="w-6 shrink-0 pt-1.5 font-mono text-sm text-caption">
                {String(i + 1).padStart(2, "0")}
              </div>
              <p className="text-ink leading-relaxed pt-1.5">{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function WhatYouGet({ data }: { data: ProductPageData }) {
  return (
    <section id="what-you-get" className="bg-surface border-b border-line py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            What you get
          </div>
          <h2 className="mt-2 font-display font-bold text-ink text-3xl md:text-4xl tracking-tight">
            What you see in the console
          </h2>
        </div>

        {data.chips && data.chips.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 justify-center">
            {data.chips.map((c) => (
              <span key={c} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-ink bg-white border border-line">
                {c}
              </span>
            ))}
          </div>
        )}

        <dl className="mt-12 max-w-5xl mx-auto bg-white border border-line rounded-sm divide-y divide-line">
          {data.whatYouGet.map((b) => {
            const { title, desc } = splitBullet(b);
            return (
              <div key={b} className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-1 md:gap-8 px-6 py-5">
                <dt className="font-display font-bold text-ink leading-snug">{title}</dt>
                <dd className="text-sm text-body leading-relaxed">{desc}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

function CtaAndRelated({ data }: { data: ProductPageData }) {
  const ctx = useEngineContext(data);
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-[1.4fr_1fr] gap-8">
        <div className="bg-white border border-line rounded-sm p-10 md:p-12">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            Next step
          </div>
          <h2 className="mt-2 font-display font-bold text-ink text-3xl md:text-4xl tracking-tight">
            See {data.label} {data.ctaWhere ?? "on your own cloud"}
          </h2>
          <p className="mt-4 text-body max-w-lg">
            {data.ctaLine ?? "Book a 30-minute demo. We walk through it on sample data, or on one of your accounts if you want to connect it."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BrandButton to="/request-demo" search={ctx.demoSearch} size="lg">Book a live demo →</BrandButton>
            <BrandButton to="/pricing" size="lg" variant="secondary">See pricing</BrandButton>
          </div>
        </div>

        <div className="bg-white border border-line rounded-sm p-6 flex flex-col">
          <div className="text-[12px] uppercase tracking-widest text-caption font-bold">Related capabilities</div>
          <div className="mt-5 divide-y divide-line flex-1">
            {data.related.map((r) => (
              <Link key={r.href} to={r.href} className="group flex items-center justify-between py-3.5 gap-4 first:pt-0">
                <span className="text-sm font-medium text-ink group-hover:text-brand transition">
                  {r.label}
                </span>
                <ArrowRight className="w-4 h-4 text-on-night-muted group-hover:text-brand group-hover:translate-x-0.5 transition" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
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
  return (
    <SiteLayout>
      <Hero data={data} />
      <StickyNav data={data} hideDemo={hideDemo} />
      <WhyItMatters data={data} />
      {video && <VideoSection video={video} title={`${data.label} in two minutes`} />}
      {short && <VideoSection video={short.video} eyebrow="One-minute short" title={short.title} />}
      {flow && <WholePicture spec={flow} />}
      {sections ? <HowItWorksStepper label={data.label} sections={sections} /> : <HowItWorks data={data} />}
      {sections ? <WhatYouGetGrid label={data.label} sections={sections} screen={screen} /> : <WhatYouGet data={data} />}
      {!hideDemo && (
        <ProductDemo
          id="live-demo"
          compact
          tone="white"
          clips={data.demoClips ?? ["dashboard", "scan"]}
          eyebrow="Recreation with sample data"
          title={`How ${data.label} looks in Onam.`}
          gradientWords="looks in Onam."
          subtitle="A recreation of the Onam console with sample data — the screens and finding types your team works with."
        />
      )}
      {extra}
      <ComicFaq faqs={data.faqs} />
      <CtaAndRelated data={data} />
    </SiteLayout>
  );
}

/** The current path, for the free-plan CTA's source tracking (read at click time on the client). */
function pathnameForCta(): string {
  return typeof window === "undefined" ? "" : window.location.pathname;
}
