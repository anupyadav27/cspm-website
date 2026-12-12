import { ComicFaq } from "@/components/site/ComicFaq";
import { ArrowRight, Building2, CheckCircle2, HeartPulse, Landmark, ShieldCheck, type LucideIcon } from "@/components/site/icons";
import { Backdrop } from "@/components/site/system";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ProductDemo } from "@/components/site/DemoVideos";
import { cn } from "@/lib/utils";
import { AI_PRODUCT } from "@/data/ai-product";
import { FrameworkWall } from "@/components/site/solutions/CoverageAndCompliance";
import { AcrossThePlatform, industryPlatformNotes, type PlatformNotes } from "@/components/site/CloudSolutionTemplate";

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

/** Banner watermark and tint per industry. */
const INDUSTRY_BANNER: Record<string, { icon: LucideIcon; color: string }> = {
  "Financial Services": { icon: Landmark, color: "#0B5C63" },
  Healthcare: { icon: HeartPulse, color: "#0B5C63" },
  Government: { icon: Building2, color: "#0B5C63" },
};

function Hero({ data }: { data: IndustrySolutionData }) {
  const banner = INDUSTRY_BANNER[data.industryName] ?? { icon: Building2, color: "#0B5C63" };
  return (
    <section className="relative overflow-hidden border-b border-line bg-white">
      <Backdrop tone="light" color={banner.color} pattern="rings" icon={banner.icon} />
      <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-24 text-center">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-caption">{data.breadcrumb}</div>
        <h1 className="mt-5 font-display font-semibold text-ink text-4xl md:text-5xl lg:text-[56px] tracking-tight leading-[1.05]">
          {data.headline}
        </h1>
        <p className="mt-6 text-lg text-body max-w-3xl mx-auto leading-relaxed">{data.sub}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <BrandButton to="/request-demo" size="lg">Book a live demo <ArrowRight className="w-4 h-4" /></BrandButton>
          <BrandButton href="#platform" size="lg" variant="secondary">See the whole platform</BrandButton>
        </div>
      </div>
    </section>
  );
}

function StatStrip({ stats }: { stats: IndustryStat[] }) {
  return (
    <section className="bg-white border-b border-line">
      <div className={cn("max-w-7xl mx-auto px-6 py-10 grid divide-x divide-line", stats.length === 3 ? "grid-cols-1 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4")}>
        {stats.map((s, i) => (
          <div key={i} className="px-6 first:pl-0 last:pr-0 text-center md:text-left">
            <div className="text-2xl md:text-3xl font-display font-semibold text-ink">{s.value}</div>
            <div className="mt-1 text-xs uppercase tracking-widest text-caption font-semibold">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function UseCases({ data }: { data: IndustrySolutionData }) {
  return (
    <section className="bg-surface border-b border-line py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            Use cases
          </div>
          <h2 className="mt-4 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
            What {data.industryName.toLowerCase()} teams solve with Onam Security
          </h2>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.useCases.map((u) => {
            const Icon = u.icon;
            return (
              <div key={u.title} className="bg-white border border-line rounded-sm p-6">
                <div
                  className="w-12 h-12 rounded-xl grid place-items-center"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${u.iconColor} 12%, #FFFFFF)`,
                    boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${u.iconColor} 22%, transparent)`,
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: u.iconColor }} />
                </div>
                <h3 className="mt-5 font-display font-bold text-ink text-lg">{u.title}</h3>
                <p className="mt-2 text-sm text-body leading-relaxed">{u.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Regulations({ data }: { data: IndustrySolutionData }) {
  return (
    <FrameworkWall
      heading="Regulations & frameworks Onam Security maps to"
      lead="Each finding is mapped to the controls it affects, and each framework is scored from the latest scan."
      frameworks={data.regulations.map((r) => ({ name: r.name, note: r.note }))}
    />
  );
}

function WhyChoose({ data }: { data: IndustrySolutionData }) {
  return (
    <section className="bg-surface border-b border-line py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            Why Onam
          </div>
          <h2 className="mt-4 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
            Why Onam fits {data.industryName.toLowerCase()}
          </h2>
        </div>
        <div className="mt-12 grid md:grid-cols-2 gap-4">
          {data.whyChoose.map((f) => (
            <div key={f.title} className="bg-white border border-line rounded-sm p-6 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-lg bg-brand-tint grid place-items-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-brand" />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink">{f.title}</h3>
                <p className="mt-1.5 text-sm text-body leading-relaxed">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA({ data }: { data: IndustrySolutionData }) {
  return (
    <section className="bg-white py-20">
      <div className="max-w-5xl mx-auto px-6">
        <div className="rounded-sm border border-line bg-white p-10 md:p-14 text-center">
          <div className="inline-flex w-12 h-12 rounded-xl bg-brand text-white items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="mt-5 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
            See Onam on your {data.industryName.toLowerCase()} cloud
          </h2>
          <p className="mt-4 text-body max-w-xl mx-auto">
            Security evidence mapped to your frameworks, one inventory of what you run, cost you can attribute, and a
            recovery plan you can check, all in one platform.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <BrandButton to="/request-demo" size="lg">Book a demo →</BrandButton>
            <BrandButton to="/pricing" size="lg" variant="secondary">See pricing</BrandButton>
          </div>
        </div>
      </div>
    </section>
  );
}

export function IndustrySolutionTemplate({ data }: { data: IndustrySolutionData }) {
  return (
    <SiteLayout>
      <Hero data={data} />
      <StatStrip stats={data.stats} />
      <AcrossThePlatform
        title={`One platform for ${data.industryName.toLowerCase()} teams`}
        lead={`Security evidence is covered in detail below. ${AI_PRODUCT}, your AI security analyst, works from the same findings.`}
        notes={{ ...industryPlatformNotes(data.industryName), ...data.platform }}
      />
      <UseCases data={data} />
      <Regulations data={data} />
      <WhyChoose data={data} />
      <ProductDemo
        compact
        tone="white"
        clips={["compliance", "risk", "datasec"]}
        eyebrow="Recreation with sample data"
        title="Evidence, in the Onam Security console."
        gradientWords="Onam Security console."
        subtitle="An animated walkthrough of Onam console views with demo-account data: compliance scores, FAIR-style risk estimates and data classification."
      />
      <ComicFaq faqs={data.faqs} />
      <CTA data={data} />
    </SiteLayout>
  );
}
