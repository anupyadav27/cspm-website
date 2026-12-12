import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, GitBranch, TrendingUp, Star, ArrowRight, ChevronRight, Workflow } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { SCENARIOS, type Scenario } from "@/data/scenarios";
import { seo, SITE_URL } from "@/lib/seo";
import { Backdrop } from "@/components/site/system";
import { ScrollRegion } from "@/components/site/ledger/ScrollRegion";
import { OfferBand } from "@/components/site/ledger/OfferBand";

export const Route = createFileRoute("/resources/scenarios")({
  head: () =>
    seo({
      title: "Industry Scenarios: The Attack Path, Priced, By Sector | Onam Security",
      description:
        "Illustrative cloud attack-path scenarios for five sectors: the route to a high-value asset, the choke point that cuts it, and the exposure priced in dollars.",
      path: "/resources/scenarios",
    }),
  component: ScenariosPage,
});

/** Left-to-right path with the choke point highlighted. Scrolls on narrow screens. */
function AttackPath({ s }: { s: Scenario }) {
  return (
    <div className="rounded-sm border border-line bg-surface p-5">
      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-caption">
        The attack path Onam surfaces
      </div>
      <ScrollRegion label={`Attack path: ${s.title}`} className="mt-4">
        <div className="flex items-center gap-2 min-w-max pb-1">
          {s.path.map((n, i) => (
            <div key={n.label} className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <div
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap border-2"
                  style={
                    n.chokePoint
                      ? { background: "#F7EEDB", borderColor: "#8A5A00", color: "#B42318" }
                      : { background: "#FFFFFF", borderColor: "#D9D5CC", color: "#16191A" }
                  }
                >
                  {n.label}
                </div>
                {n.chokePoint && (
                  <span className="mt-1.5 px-2 py-0.5 rounded-sm bg-medium text-white text-xs font-semibold uppercase tracking-wider">
                    Choke point
                  </span>
                )}
              </div>
              {i < s.path.length - 1 && <ArrowRight className="w-4 h-4 text-brand shrink-0" />}
            </div>
          ))}
        </div>
      </ScrollRegion>
    </div>
  );
}

function Quadrant({
  icon: Icon,
  label,
  color,
  body,
  highlight,
}: {
  icon: typeof AlertTriangle;
  label: string;
  color: string;
  body: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-sm border border-line bg-brand-tint p-5"
          : "rounded-sm border border-line bg-white p-5"
      }
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" style={{ color }} />
        <span className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color }}>
          {label}
        </span>
      </div>
      <p className={`mt-2.5 text-sm leading-relaxed ${highlight ? "text-ink font-medium" : "text-body"}`}>
        {body}
      </p>
    </div>
  );
}

function ScenariosPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#084A50" pattern="graph" icon={Workflow} />
        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-20">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-caption mb-6"
          >
            <Link to="/resources" className="hover:text-brand">Resources</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-ink">Industry scenarios</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm text-xs font-semibold uppercase tracking-widest bg-medium-tint text-medium border border-line">
            Illustrative scenarios
          </div>
          <h1 className="mt-6 font-display font-semibold text-ink text-4xl md:text-5xl tracking-tight leading-[1.06]">
            The attack path, priced by sector.
          </h1>
          <p className="mt-5 text-lg text-body leading-relaxed">
            Five industry archetypes showing the same story in each: the route to a high-value asset, the
            single choke point that cuts it, and the board-ready dollar figure.
          </p>
          <p className="mt-5 text-sm text-caption leading-relaxed border-l-2 border-line pl-4">
            These are <strong className="text-ink font-semibold">illustrative archetypes, not customers</strong>.
            The paths and figures show how the platform reasons about sector-specific risk. They are
            not reported outcomes from named engagements.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-6 space-y-12">
          {SCENARIOS.map((s) => (
            <article
              key={s.slug}
              id={s.slug}
              className="rounded-sm border border-line bg-white p-6 md:p-8 scroll-mt-24"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display font-semibold text-ink text-2xl md:text-3xl tracking-tight">
                    {s.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-caption">{s.context}</p>
                </div>
                <span
                  className="px-2.5 py-1 rounded-sm text-xs font-semibold uppercase tracking-wider border shrink-0"
                  style={{ color: `color-mix(in srgb, ${s.accent}, #16191A 35%)`, borderColor: `${s.accent}44`, background: `${s.accent}0F` }}
                >
                  Illustrative
                </span>
              </div>

              <div className="mt-6">
                <AttackPath s={s} />
              </div>

              <div className="mt-5 grid md:grid-cols-2 gap-4">
                <Quadrant icon={AlertTriangle} label="The challenge" color="#B42318" body={s.challenge} />
                <Quadrant icon={GitBranch} label="What Onam brings" color="#084A50" body={s.brings} />
                <Quadrant icon={TrendingUp} label="The advantage" color="#17703A" body={s.advantage} />
                <Quadrant icon={Star} label="The differentiator" color="#8A5A00" body={s.differentiator} highlight />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="py-20 bg-surface border-t border-line">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white border border-line rounded-sm p-10 md:p-14 text-center">
            <h2 className="font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
              Get the estimate for <span className="">your own estate.</span>
            </h2>
            <p className="mt-4 text-body max-w-xl mx-auto leading-relaxed">
              These are archetypes. Connect one account and Onam surfaces your own attack paths, choke
              points and a risk estimate for each finding.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <BrandButton to="/request-demo" size="lg">See your own case →</BrandButton>
            </div>
          </div>
          <div className="mt-10 grid sm:grid-cols-3 gap-4">
            {[
              { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
              { label: "What is a choke point?", href: "/learn/choke-point" },
              { label: "Risk quantification (FAIR)", href: "/learn/cloud-risk-quantification" },
            ].map((l) => (
              <Link key={l.href} to={l.href} className="group">
                <div className="h-full bg-white border border-line rounded-sm p-5 transition">
                  <div className="font-display font-semibold text-base text-ink group-hover:text-brand">
                    {l.label}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub, index and utility pages. */}
      <OfferBand title="See Onam on your own cloud" />
    </SiteLayout>
  );
}
