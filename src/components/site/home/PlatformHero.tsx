import { ArrowRight, Play, Shield, ShieldHalf } from "@/components/site/icons";
import { BrandButton } from "@/components/site/BrandButton";
import { Backdrop } from "@/components/site/system";
import { CLOUDS } from "@/lib/product-facts";
import { cn } from "@/lib/utils";
import { AI_PRODUCT } from "@/data/ai-product";
import { FREE_UNITS } from "@/data/pricing";
import { HeroDemoCard } from "@/components/site/home/HeroDemoCard";

/**
 * Homepage top: the hero and the Onam Security spotlight (the priced attack path, used
 * as the /platform hero). Kept out of routes/index.tsx so the page file stays a list of
 * sections.
 */

/* ============================ HERO ============================
 * Two products (owner, 11 Dec 2026): Onam Security (finds and ranks; fixes by prompt) and Onam Agentic SOC (the AI SOC
 * that fixes, with your approval; live, owner ruling 12 Dec 2026). The hero visual is the demo card (HeroDemoCard).
 * Colours are the Field Ledger night tokens in styles.css, contrast-checked there.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-night">
      <Backdrop tone="night" color="#084A50" pattern="grid" />

      {/* Release 2 phase 3: the round-2 hero, re-tokened (BRAND-IDENTITY-DIRECTION.md section 8). H1 is one
          sentence (the single-sentence draft in section 8, for mkt-editor and aud-claims). Below 640 the buttons
          come straight after the H1 so the CTA block ends above the consent strip (phase 2 SPEC 5.2). The demo card
          and caption end at least 24 px above the fold at 1440 x 900 (round-2 fix list item 3). */}
      <div className="relative mx-auto flex max-w-[1248px] flex-col items-center px-4 pt-6 sm:px-6 pb-24 text-center sm:pt-8 md:pb-32">
        <p className="text-sm font-medium text-on-night-muted">{HERO_EYEBROW}</p>
        <h1 className="mt-3 max-w-[60rem] font-display font-semibold text-on-night text-h1-sm leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[56px] lg:leading-[1.05]">
          Security agents work each finding to a verified fix,{" "}
          <span className="text-brand-on-dark">with your approval.</span>
        </h1>

        <p className="order-3 mt-4 max-w-[52rem] text-base leading-relaxed text-on-night-muted text-pretty sm:order-none sm:text-lg">
          Onam Security finds and ranks risk across your cloud, SaaS and code. {AI_PRODUCT} routes each finding to its
          owner, raises the ticket and carries out the fix once you approve it.
        </p>

        <div className="order-2 mt-6 flex flex-wrap items-center justify-center gap-3 sm:order-none">
          <BrandButton to="/start-free" search={{ from: "/" }} size="lg">
            Start free <ArrowRight className="w-4 h-4" />
          </BrandButton>
          <BrandButton to="/request-demo" search={{ from: "/" }} size="lg" variant="onDark">
            Book a demo
          </BrandButton>
        </div>
        <p className="order-4 mt-3 text-sm text-on-night-muted sm:order-none">
          Free for up to {FREE_UNITS} units, with read-only scanning. No card.{" "}
          <a href="/pricing" className="font-semibold text-on-night underline underline-offset-4 hover:decoration-2">
            See pricing
          </a>
        </p>

        <div className="order-5 mt-8 w-full sm:order-none">
          <HeroDemoCard />
        </div>
      </div>
    </section>
  );
}

/** The category line over the H1 (keeps "agentic SOC" next to the H1 for search, plan 03 section 4). */
const HERO_EYEBROW = "Cloud, SaaS and code security, with an agentic SOC";

/* ============================ SECURITY SPOTLIGHT ============================
 * Security is still the biggest product, so it gets the first deep section — and the
 * priced attack path that used to be the hero visual. Copy is the former hero's,
 * re-scoped to Onam Security.
 */
/** `asHero`: the top of /platform — the heading becomes the page's h1 and the primary
 *  button asks for a demo instead of linking to the page the reader is already on. */
export function SecuritySpotlight({ asHero = false }: { asHero?: boolean } = {}) {
  const Heading = asHero ? "h1" : "h2";
  return (
    <section className="relative overflow-hidden bg-night">
      <Backdrop tone="night" color="#084A50" pattern="graph" />
      <div className={`relative max-w-7xl mx-auto px-6 ${asHero ? "pb-20 pt-8 sm:pt-20" : "py-20"} grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-12 items-center`}>
        {/* As the /platform hero (phase 2 SPEC 5.2): below 640 the buttons come right after the H1 so they end
            above the consent strip. Layout only. */}
        <div className="min-w-0 flex flex-col items-start">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-semibold tracking-wider bg-white/[0.06] border border-white/10">
            <ShieldHalf className="w-3.5 h-3.5 text-brand-on-dark" />
            <span className="text-on-night-muted uppercase">Onam Security</span>
          </div>
          <Heading className={`mt-6 font-display font-semibold text-white ${asHero ? "text-h1-sm leading-[1.08]" : "text-4xl leading-[1.05]"} md:text-5xl tracking-tight text-balance`}>
            Find the misconfigurations and identity risks that{" "}
            <span className="text-brand-on-dark">lead to your data.</span>
          </Heading>
          <p className="order-3 mt-6 text-base sm:order-none sm:text-lg text-on-night-muted leading-relaxed max-w-xl">
            Onam Security links misconfigurations, identity risks and attack paths across{" "}
            {CLOUDS} clouds, then puts an estimated cost on the route an attacker would take. It
            covers CSPM, CIEM, DSPM, workloads, SaaS, code security, attack paths and detection, from
            one inventory of your accounts.
          </p>
          <div className="order-2 mt-6 sm:order-none sm:mt-8 flex flex-wrap items-center gap-3">
            <BrandButton
              to={asHero ? "/start-free" : "/platform"}
              search={asHero ? { from: "/" } : undefined}
              size="lg"
            >
              {asHero ? "Start free" : "Explore Onam Security"} <ArrowRight className="w-4 h-4" />
            </BrandButton>
            <a
              href="/resources/scenarios"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-base font-semibold text-white border border-white/20 hover:bg-white/[0.06] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <Play className="w-4 h-4" /> See how it works
            </a>
          </div>
        </div>
        <HeroMock />
      </div>
    </section>
  );
}

function HeroMock() {
  // The attack path, priced — and drawn as a path.
  //
  // First version of this was three stacked boxes in near-identical slate. It
  // read as a LIST, and the one thing that matters here is that these hops are
  // CONNECTED and ESCALATING. Two changes fix that:
  //
  //   * a rail with numbered nodes, so the eye follows one thread top to bottom
  //   * colour that means something — blue at the entry point, amber at the
  //     pivot where privilege is gained, red at the crown jewel. The ramp is the
  //     story: a benign-looking instance becomes a data breach in two hops.
  //
  // Colour is doing semantic work here, never decoration, and it is never the
  // only signal: each node is also numbered, and the crown jewel carries a
  // border and a label. That matters for the ~8% of men with a colour-vision
  // deficiency, who are heavily represented in this audience.
  //
  // Every value checked against the surfaces it sits on: node markers 5.31 /
  // 10.18 / 6.10:1, hop text 15.46:1, notes 7.03:1, labels 4.54:1.
  //
  // min-w-0: a grid item will not shrink below min-content, and without it this
  // widens the single mobile column and clips the headline beside it.
  const hops = [
    {
      n: 1,
      kind: "EC2 instance",
      id: "i-0abc1234def",
      note: "IMDSv1 enabled, so credentials are readable from the instance",
      tag: "T1552.005",
      dot: "#7CC7C4",
      role: "Entry point",
    },
    {
      n: 2,
      kind: "IAM role",
      id: "OpsAdminRole",
      note: "iam:PassRole:* lets it escalate to any role in the account",
      tag: "T1078.004",
      dot: "#E2B85C",
      role: "Privilege gained",
    },
    {
      n: 3,
      kind: "S3 bucket",
      id: "acme-prod-data",
      note: "847,000 PII records, readable once the role is assumed",
      tag: "T1530",
      dot: "#F4978E",
      role: "Crown jewel",
      crown: true,
    },
  ];
  return (
    <div className="relative animate-fade-in min-w-0">
      <div className="rounded-sm border border-white/10 bg-night-2 p-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-4 h-4 shrink-0 text-brand-on-dark" />
            <span className="text-sm font-semibold text-white truncate">
              Attack path to customer data
            </span>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-critical/15 text-critical-on-dark">
            Critical
          </span>
        </div>

        {/* The rail. The absolutely-positioned line sits behind the numbered
            markers so the hops read as one continuous route rather than three
            cards that happen to be adjacent. */}
        <div className="relative mt-5 pl-9">
          <div className="space-y-3">
            {hops.map((h, i) => (
              <div key={h.n} className="relative">
                {/* Connector drawn PER GAP, not as one rail down the whole
                    column. A single absolute rail has no way to know where the
                    last marker is, so it ran past node 3 and left a dangling
                    tail below the crown jewel — a line implying a fourth hop
                    that does not exist. Each segment instead starts under its
                    own marker and ends exactly at the next one: 39px is the
                    marker's bottom edge (top-3 + 27px), -24px is the 12px gap
                    plus the 12px inset of the following marker. */}
                {i < hops.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute w-px"
                    style={{
                      left: "-23px",
                      top: "39px",
                      bottom: "-24px",
                      background: h.dot,
                    }}
                  />
                )}
                <span
                  className="absolute -left-9 top-3 grid place-items-center w-[27px] h-[27px] rounded-full text-xs font-semibold text-ink ring-4 ring-night-line"
                  style={{ background: h.dot }}
                >
                  {h.n}
                </span>
                <div
                  className={cn(
                    "rounded-xl border px-3.5 py-3",
                    h.crown
                      ? "border-critical/45 bg-critical/[0.07]"
                      : "border-white/10 bg-night-2",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase tracking-wider text-on-night-muted">
                          {h.kind}
                        </span>
                        <span className="text-xs font-semibold" style={{ color: h.dot }}>
                          {h.role}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white truncate">{h.id}</div>
                    </div>
                    <span className="shrink-0 text-xs font-mono text-on-night-muted">{h.tag}</span>
                  </div>
                  <div className="mt-1 text-xs text-on-night-muted">{h.note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* The payoff: the cut, and the number. */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-on-night-muted">
              Estimated exposure
            </div>
            <div className="font-display font-semibold text-3xl text-white tracking-tight">
              $2.1M–$6.4M
            </div>
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-lg border border-pass/30 bg-pass-on-dark/10 px-2.5 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-pass-on-dark" />
              <span className="text-xs font-semibold text-pass-on-dark">
                Disable IMDSv1: cuts all 3 paths
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Required by the marketing guardrails: demo-tenant numbers are
          illustrations and are never presented as customer outcomes. */}
      <p className="mt-3 text-xs text-on-night-muted text-center">
        Illustrative, from a demo tenant. FAIR-based range, not a customer result.
      </p>
    </div>
  );
}
