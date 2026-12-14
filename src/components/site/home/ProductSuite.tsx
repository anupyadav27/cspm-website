import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import {
  SUITE,
  getSuite,
  AIOPS_COLOR,
  type SuiteKey,
  type SuiteProduct,
} from "@/data/product-suite";
import { OPS_USE_CASES } from "@/data/operations";
import { StatusBadge } from "@/components/site/ops/OpsUi";
import { AI_PRODUCT } from "@/data/ai-product";

/**
 * The AI product's visible name comes from AI_PRODUCT (owner, 11 Dec 2026: the AI security analyst
 * and agentic SOC are ONE product). Every component in this file renders through this view and
 * shows one name on every page that uses it. (The suite data no longer carries the older name in
 * visible text, so the earlier text-rename helper was removed on 12 Dec 2026.)
 */
/** Tab labels at phone width, where the full names truncate. */
const TAB_SHORT: Record<string, string> = { security: "Security", aiops: "Agentic SOC" };

const SUITE_VIEW: SuiteProduct[] = SUITE.map((p) => ({
  ...p,
  name: p.key === "aiops" ? AI_PRODUCT : p.name,
  short: p.key === "aiops" ? AI_PRODUCT : p.short,
  imageAlt: p.imageAlt,
  blurb:
    p.key === "aiops"
      ? "The AI SOC that fixes, with your approval. Ask about findings, attack paths and data security; every answer cites its evidence and masks recognised sensitive values. It identifies the owner of each finding and raises a Jira or ServiceNow ticket for it, and carries out a fix only after a person approves that exact change."
      : p.key === "security"
        ? "Cloud, SaaS and code security: posture, identity, data, workloads, attack paths and compliance, with findings that join up across them."
        : p.blurb,
  agent: p.agent ? { ...p.agent, name: AI_PRODUCT } : p.agent,
}));
const suite = (k: SuiteKey) => SUITE_VIEW.find((x) => x.key === k)!;


/**
 * Homepage sections built on src/data/product-suite.ts, plus SuiteStrip, which the
 * Onam Security and Onam AI pages use to point at each other.
 *
 * Pictures: a real, redacted console capture for Security (public/screens/cnapp), a flat
 * console-style drawing for Onam AI (public/images/products/onam-ai.svg). Each carries its
 * provenance label from product-suite.ts (imageLabel); never infer it from the file type.
 */

/** Real captures in public/screens/ ship a @2x WebP beside the 1x file. */
function hidpiSrcSet(src: string): string | undefined {
  return src.startsWith("/screens/") && src.endsWith(".webp")
    ? `${src} 1x, ${src.replace(/\.webp$/, "@2x.webp")} 2x`
    : undefined;
}

function IconTile({ p, size = "md" }: { p: SuiteProduct; size?: "sm" | "md" }) {
  const Icon = p.icon;
  return (
    <span
      className={cn(
        "shrink-0 rounded-xl grid place-items-center",
        size === "sm" ? "w-8 h-8" : "w-10 h-10",
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${p.color} 12%, #FFFFFF)`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${p.color} 22%, transparent)`,
      }}
    >
      <Icon className={size === "sm" ? "w-4 h-4" : "w-5 h-5"} style={{ color: p.color }} />
    </span>
  );
}

/* ============================ PRODUCT SUITE_VIEW (tabs) ============================
 * One panel each for Onam Security and Onam AI. Tabs keep both names in view while
 * one is open. All panels render (hidden ones with `hidden`) so every product's copy
 * is in the HTML for search engines and for no-JS readers.
 */
export function ProductSuite() {
  const [active, setActive] = useState<SuiteKey>("security");

  return (
    <section id="products" data-band="s2" className="py-24 bg-white border-b border-line scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="text-sm font-semibold text-brand-hover">
            What you get
          </div>
          <h2 className="mt-3 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight leading-[1.08] text-balance">
            Onam Security finds the risk. {AI_PRODUCT} helps you work through it.
          </h2>
          <p className="mt-4 text-lg text-body leading-relaxed">
            Cloud, SaaS and code security in one platform, and an AI security analyst that
            answers from your own findings.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Onam products"
          className="mt-10 grid grid-cols-2 gap-2 p-1.5 rounded-sm bg-paper-2 border border-line"
        >
          {SUITE_VIEW.map((p) => {
            const on = p.key === active;
            return (
              <button
                key={p.key}
                role="tab"
                id={`tab-${p.key}`}
                aria-selected={on}
                aria-controls={`panel-${p.key}`}
                // Both tabs are in the Tab order (qa-ui round 4: every control reachable by Tab); arrows still move.
                tabIndex={0}
                onClick={() => setActive(p.key)}
                onKeyDown={(e) => {
                  // WAI-ARIA tabs: arrows move between tabs, Home/End jump to the ends.
                  const i = SUITE_VIEW.findIndex((x) => x.key === p.key);
                  const next =
                    e.key === "ArrowRight" ? (i + 1) % SUITE_VIEW.length
                    : e.key === "ArrowLeft" ? (i - 1 + SUITE_VIEW.length) % SUITE_VIEW.length
                    : e.key === "Home" ? 0
                    : e.key === "End" ? SUITE_VIEW.length - 1
                    : -1;
                  if (next < 0) return;
                  e.preventDefault();
                  setActive(SUITE_VIEW[next].key);
                  document.getElementById(`tab-${SUITE_VIEW[next].key}`)?.focus();
                }}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  on ? "bg-white " : "hover:bg-white/60",
                )}
              >
                <IconTile p={p} size="sm" />
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-wider font-semibold text-caption">
                    {p.stage}
                  </span>
                  <span
                    className={cn(
                      "block text-sm font-semibold truncate",
                      on ? "text-ink" : "text-ink",
                    )}
                  >
                    {/* Phone: a short label so the tab does not truncate (round 3). */}
                    <span className="sm:hidden">{TAB_SHORT[p.key] ?? p.name}</span>
                    <span className="hidden sm:inline">{p.name}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {SUITE_VIEW.map((p) => (
          <SuitePanel key={p.key} p={p} hidden={p.key !== active} />
        ))}
      </div>
    </section>
  );
}

/**
 * Two layouts for the suite panel, under owner review (14 Dec 2026: "the panel is large but the pictures are small"):
 *   1 (default) image-led: a compact header, then the picture across the full card width, then the capabilities.
 *   2 split: text about 40%, the picture about 60% flush to the card edge at its own shape, with callouts pinned to
 *     it; the capabilities run below. Split from 1280 px; stacked (text, then the full-width picture) below that.
 * ?suite=2 shows layout 2 (review only). Both keep the whole picture (no crop or zoom) and its provenance line.
 */
type SuiteLayout = 1 | 2;
function useSuiteLayout(): SuiteLayout {
  const [layout, setLayout] = useState<SuiteLayout>(1);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("suite") === "2") setLayout(2);
  }, []);
  return layout;
}

const imgSize = (src: string) =>
  src.endsWith(".svg") ? { width: 640, height: 420 } : { width: 1440, height: 714 };

function SuitePanel({ p, hidden }: { p: SuiteProduct; hidden: boolean }) {
  const layout = useSuiteLayout();
  // Security has five engine groups; the panel shows each group's first entries and
  // the product page carries the full list.
  const groups = p.groups.map((g) => ({
    ...g,
    items: p.key === "security" ? g.items.slice(0, 3) : g.items,
  }));
  return (
    <div
      role="tabpanel"
      id={`panel-${p.key}`}
      aria-labelledby={`tab-${p.key}`}
      hidden={hidden}
      data-suite-layout={layout}
      className="mt-6 rounded-sm border border-line bg-surface overflow-hidden"
    >
      {layout === 1 ? (
        <>
          <div className="grid gap-6 p-6 sm:p-10 sm:pb-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
            <PanelIntro p={p} />
            <div className="min-w-0 lg:justify-self-end">
              <PanelActions p={p} className="lg:justify-end" />
            </div>
          </div>
          <div className="border-y border-line bg-white px-3 pt-3 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">
            <PanelPicture p={p} />
          </div>
          <div className="p-6 sm:p-10">
            <PanelGroups p={p} groups={groups} wide />
            <PanelAgent p={p} />
          </div>
        </>
      ) : (
        <>
          <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="min-w-0 p-6 sm:p-10">
              <PanelIntro p={p} />
              <PanelAgent p={p} />
              <PanelActions p={p} className="mt-8" />
            </div>
            <div className="min-w-0 self-start border-t border-line bg-white xl:border-t-0 xl:border-l">
              <PanelPicture p={p} callouts flush />
            </div>
          </div>
          <div className="border-t border-line p-6 sm:p-10">
            <PanelGroups p={p} groups={groups} wide />
          </div>
        </>
      )}
    </div>
  );
}

function PanelIntro({ p }: { p: SuiteProduct }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-xs uppercase tracking-widest font-semibold"
          style={{ color: p.color }}
        >
          {p.name}
        </span>
        {p.badge && <StatusBadge status="early" />}
      </div>
      <h3 className="mt-3 font-display font-semibold text-ink text-2xl tracking-tight leading-tight text-balance">
        {p.question}
      </h3>
      <p className="mt-4 max-w-[60ch] text-body leading-relaxed">{p.blurb}</p>
    </div>
  );
}

function PanelActions({ p, className }: { p: SuiteProduct; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Link
        to={p.href}
        className="inline-flex items-center gap-2 rounded-sm bg-brand px-5 py-3 text-base font-semibold text-white transition hover:bg-brand-hover"
      >
        Explore {p.name} <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        to={p.docs}
        className="inline-flex items-center gap-2 rounded-sm border border-line bg-white px-5 py-3 text-base font-semibold text-ink transition hover:border-line-strong"
      >
        <BookOpen className="h-4 w-4" /> Documentation
      </Link>
    </div>
  );
}

function PanelAgent({ p }: { p: SuiteProduct }) {
  if (!p.agent) return null;
  return (
    <Link
      to={p.agent.href}
      className="mt-7 flex w-fit flex-wrap items-center gap-2 rounded-sm border border-line bg-white px-4 py-3 text-sm hover:border-line-strong transition"
    >
      <span className="font-semibold" style={{ color: AIOPS_COLOR }}>
        Ask it with
      </span>
      <span className="text-ink font-semibold">{p.agent.name}</span>
      <StatusBadge status={p.agent.status} />
    </Link>
  );
}

function PanelGroups({
  p,
  groups,
  wide,
}: {
  p: SuiteProduct;
  groups: SuiteProduct["groups"];
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid gap-x-8 gap-y-6",
        groups.length > 2 ? "sm:grid-cols-2" : "",
        wide && groups.length > 2 && "lg:grid-cols-3",
        wide && groups.length >= 6 && "xl:grid-cols-6",
        wide && groups.length === 5 && "xl:grid-cols-5",
        wide && groups.length <= 2 && "lg:grid-cols-2",
      )}
    >
      {groups.map((g) => (
        <div key={g.heading} className="min-w-0">
          <div className="text-xs uppercase tracking-widest font-semibold text-caption mb-2">
            {g.heading}
          </div>
          <ul className="grid gap-0.5">
            {g.items.map((m) => (
              <li key={m.title + m.href}>
                {/* 44 px targets (WCAG 2.5.5 bar, qa-ui round 4). */}
                <Link to={m.href} className="group flex min-h-11 items-start gap-2">
                  <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: p.color }} />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink group-hover:text-brand transition">
                      {m.title}
                      {m.status && m.status !== "early" && <StatusBadge status={m.status} />}
                    </span>
                    <span className="block text-sm text-caption leading-snug">{m.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The whole picture at its own shape (no crop or zoom), with its provenance line on a solid strip below it. */
function PanelPicture({
  p,
  callouts,
  flush,
}: {
  p: SuiteProduct;
  callouts?: boolean;
  flush?: boolean;
}) {
  const { width, height } = imgSize(p.image);
  const isCapture = !p.image.endsWith(".svg");
  const pins = callouts ? (p.imageCallouts ?? []) : [];
  return (
    <figure className="m-0">
      <div className={cn("relative", !flush && isCapture && "border border-b-0 border-line")}>
        <img
          src={p.image}
          srcSet={hidpiSrcSet(p.image)}
          alt={p.imageAlt}
          width={width}
          height={height}
          loading="lazy"
          className="block h-auto w-full"
        />
        {/* Numbered markers sit on margins and gaps of the picture, so none hides data; the words are in the key. */}
        {pins.map((c, i) => (
          <span
            key={c.label}
            aria-hidden
            className="pointer-events-none absolute grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-sm bg-brand font-mono text-xs font-semibold text-white ring-2 ring-white"
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
          >
            {i + 1}
          </span>
        ))}
      </div>
      {pins.length > 0 && (
        <ol className="flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3">
          {pins.map((c, i) => (
            <li
              key={c.label}
              className="flex items-center gap-2 rounded-sm border border-line bg-surface px-2 py-1 text-xs font-semibold text-ink"
            >
              <span className="grid h-5 w-5 place-items-center rounded-sm bg-brand font-mono text-white">
                {i + 1}
              </span>
              {c.label}
            </li>
          ))}
        </ol>
      )}
      <figcaption className="border-t border-line bg-white px-4 py-2 text-xs leading-snug text-caption">
        {p.imageLabel}
      </figcaption>
    </figure>
  );
}

/* ============================ ONAM AI SPOTLIGHT ============================
 * Onam AI, the AI security analyst. Statuses come from operations.ts and are shown on
 * every line; saying what is not ready yet is what makes the rest believable.
 */
export function OnamAiSpotlight() {
  const ai = suite("aiops");
  const cases = OPS_USE_CASES.filter((u) => u.status === "early").slice(0, 3);

  return (
    <section
      data-band="dark"
      className="relative overflow-hidden bg-night border-b border-night-line"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-24">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-on-dark">
                {AI_PRODUCT}
              </span>
              <StatusBadge status="early" />
            </div>
            <h2 className="mt-4 font-display font-semibold text-white text-3xl md:text-5xl tracking-tight leading-[1.06] text-balance">
              Your AI security analyst.{" "}
              <span className="text-brand-on-dark">People make the call.</span>
            </h2>
            <p className="mt-5 text-lg text-on-night-muted leading-relaxed max-w-xl">{ai.blurb}</p>

            <ol className="mt-8 space-y-3 list-decimal pl-5 marker:text-brand-on-dark marker:font-semibold text-base text-on-night-muted leading-relaxed max-w-xl">
              {(
                [
                  [
                    "Ask in plain language.",
                    "About findings, attack paths and data security, from your own Onam Security data.",
                  ],
                  ["Numbers come with evidence.", "Each one links to the query and scan behind it."],
                  ["Sensitive values stay masked.", "Personal data, card numbers, ID numbers, keys and passwords are masked before an answer is shown."],
                  [
                    "It acts only after a person approves.",
                    "You see the exact change and how to undo it first, and the approval covers only that change.",
                  ],
                  [
                    "Nothing runs on its own.",
                    "Every fix waits for a person, and automatic fixes are off by default.",
                  ],
                ] as const
              ).map(([t, b]) => (
                <li key={t} className="pl-1">
                  <span className="font-semibold text-white">{t}</span> {b}
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/agentic-soc"
                className="inline-flex items-center gap-2 rounded-sm bg-brand px-5 py-3 text-base font-semibold text-white transition hover:bg-brand-hover"
              >
                Meet {AI_PRODUCT} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/request-demo"
                search={{ product: "agentic-soc" }}
                className="inline-flex items-center gap-2 rounded-sm border border-line-strong px-5 py-3 text-base font-semibold text-white transition hover:border-line-strong"
              >
                Book a demo
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <div className="rounded-sm overflow-hidden border border-white/10 bg-white">
              <img
                src={ai.image}
                alt={ai.imageAlt}
                width={640}
                height={420}
                loading="lazy"
                className="w-full"
              />
            </div>
            {/* A drawing, not a console capture (copy rule, 13 Dec 2026). */}
            <p className="mt-3 text-xs text-on-night-muted">Illustration, sample data</p>
          </div>
        </div>

        <div className="mt-14">
          <div className="text-xs uppercase tracking-widest font-semibold text-on-night-muted">
            What teams ask it today
          </div>
          <div className="mt-4 grid md:grid-cols-3 gap-4">
            {cases.map((u) => (
              <div key={u.title} className="rounded-sm border border-night-line bg-night p-5">
                <div className="text-base font-semibold text-white">{u.title}</div>
                <p className="mt-2 text-sm text-on-night-muted italic">“{u.ask}”</p>
                <p className="mt-3 text-sm text-on-night-muted leading-relaxed">{u.outcome}</p>
                <div className="mt-4 pt-3 border-t border-night-line flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-brand-on-dark font-mono">{u.agents}</span>
                  <span className="text-on-night-muted">{u.approval}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================ ONE FOUNDATION ============================ */
export function OneFoundation() {
  const items = [
    {
      t: "Findings that join up",
      b: "Cloud accounts, SaaS platforms and code are connected once, so an attack path can cross clouds and a finding links to everything it touches.",
    },
    {
      t: "One console, one login",
      b: `Cloud, SaaS and code security and the ${AI_PRODUCT} workspace run in the same console, behind the same login.`,
    },
    {
      t: "Read-only by default",
      b: "Posture and inventory come through read-only cloud roles. Nothing changes your cloud unless a person approves it.",
    },
    {
      t: "Published prices",
      b: "Priced per unit for cloud, with SaaS security included in the plan, and per developer for code. You can start on the free plan.",
    },
  ];
  return (
    <section data-band="light" className="py-24 bg-surface border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="text-sm font-semibold text-brand-hover">
            One platform
          </div>
          <h2 className="mt-3 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight leading-[1.08] text-balance">
            What every part of Onam shares.
          </h2>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((i, n) => (
            <div key={i.t} className="rounded-sm bg-white border border-line p-6">
              <div className="font-mono text-xs text-brand">0{n + 1}</div>
              <div className="mt-3 font-display font-semibold text-lg text-ink">{i.t}</div>
              <p className="mt-2 text-sm text-body leading-relaxed">{i.b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================ SUITE_VIEW STRIP ============================
 * The closing band on the Onam Security and Onam AI pages: both cards, with the
 * current one marked.
 */
export function SuiteStrip({ current }: { current: SuiteKey }) {
  return (
    <section className="py-20 bg-surface border-y border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs uppercase tracking-widest text-caption font-semibold">
            Onam
          </div>
          <h2 className="mt-3 font-display font-semibold text-ink text-3xl tracking-tight">
            {suite(current).name} works with {suite(current === "aiops" ? "security" : "aiops").name}.
          </h2>
          <p className="mt-3 text-body">
            Onam Security finds and ranks risk across cloud, SaaS and code. {AI_PRODUCT}, your AI
            security analyst and agentic SOC, investigates those findings and carries out a fix only
            after you approve that exact change.
          </p>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {SUITE_VIEW.map((p) => {
            const here = p.key === current;
            return (
              <Link
                key={p.key}
                to={p.href}
                className="group"
                aria-current={here ? "page" : undefined}
              >
                <div
                  className={cn(
                    "h-full bg-white border rounded-sm overflow-hidden transition-all",
                    here
                      ? "border-line "
                      : "border-line ",
                  )}
                >
                  <img
                    src={p.image}
                    srcSet={hidpiSrcSet(p.image)}
                    alt={p.imageAlt}
                    width={640}
                    height={420}
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover border-b border-line"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-wider font-semibold text-caption">
                        {p.stage}
                      </span>
                      {here ? (
                        <span className="text-xs uppercase tracking-widest font-semibold text-brand-hover">
                          You are here
                        </span>
                      ) : (
                        p.badge && <StatusBadge status="early" />
                      )}
                    </div>
                    <div className="mt-1.5 font-display font-semibold text-ink group-hover:text-brand transition">
                      {p.name}
                    </div>
                    <p className="mt-2 text-sm text-caption leading-snug">{p.question}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
