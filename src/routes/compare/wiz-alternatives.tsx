import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { JsonLd } from "@/components/site/JsonLd";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ChevronRight, ExternalLink, Scale } from "@/components/site/icons";
import { Band } from "@/components/site/ledger/Band";
import { FaqRows } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { OtherLeads } from "@/components/site/compare/HeadToHead";
import { Backdrop } from "@/components/site/system";
import { DISCLOSURE, HUB_PATH, PAGE_PATH } from "@/lib/capability-copy";
import { pts, type MatrixData } from "@/lib/capability-ratings";
import type { AlternativeScore } from "@/lib/compare-score";
import type { SourcedFaq } from "@/data/wiz-alternatives";
import type { VendorQuotes } from "@/data/compare";
import { compareJsonLd } from "@/lib/compare-schema";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/compare/wiz-alternatives")({
  loader: async () => {
    // Loaded per route: only the computed scores and this page's copy leave the loader.
    const [page, score, matrix] = await Promise.all([
      import("@/data/wiz-alternatives"),
      import("@/lib/compare-score"),
      import("@/data/capability-ratings/threat-detection.json"),
    ]);
    const d = matrix.default as unknown as MatrixData;
    const scores = score.alternativesTo(d, "wiz");
    const wiz = score.headToHead(d, "wiz");
    const faqs: SourcedFaq[] = [...score.alternativesFaqs(scores, wiz), page.OWNERSHIP_FAQ];
    return {
      meta: page.WIZ_ALTERNATIVES_META,
      scores,
      wiz,
      wizLeads: score.baseLeads(scores),
      // Listed in score order, so the order is the data's and not ours.
      alternatives: scores.items.map((s) => {
        const copy = page.ALTERNATIVES.find((a) => a.key === s.key);
        if (!copy) throw new Error(`wiz-alternatives.ts has no entry for rated vendor "${s.key}"`);
        return { ...copy, score: s };
      }),
      wizQuotes: page.WIZ_QUOTES,
      honestLimit: page.HONEST_LIMIT,
      faqs,
    };
  },
  head: ({ loaderData }) => (loaderData ? seo(loaderData.meta) : {}),
  component: Page,
});

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="ledger-link">
      {children}
      <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px]" aria-hidden />
    </a>
  );
}

function Quotes({ groups }: { groups: VendorQuotes[] }) {
  return (
    <>
      {groups.map((g) => (
        <figure key={g.url} className="mt-4 first:mt-0">
          {g.quotes.map((q) => (
            <blockquote key={q} className="mt-3 border-l-2 border-line pl-4 text-base text-ink">
              &ldquo;{q}&rdquo;
            </blockquote>
          ))}
          <figcaption className="mt-2 text-sm text-caption">
            Source: <External href={g.url}>{g.source}</External>, read {g.accessed}.
          </figcaption>
        </figure>
      ))}
    </>
  );
}

/** The alternative against Wiz, area by area, from the published ratings. */
function AgainstWiz({ score: s }: { score: AlternativeScore }) {
  const rows = [
    ["Ahead of Wiz", s.ahead],
    ["Level with Wiz", s.level],
    ["Wiz ahead", s.behind],
  ] as const;
  return (
    <dl className="mt-4 space-y-3 text-sm">
      {rows
        .filter(([, areas]) => areas.length > 0)
        .map(([label, areas]) => (
          <div key={label}>
            <dt className="font-semibold text-ink">{label}</dt>
            <dd className="mt-0.5 text-body">{areas.join("; ")}</dd>
          </div>
        ))}
    </dl>
  );
}

function Page() {
  const { meta, scores, wiz, wizLeads, alternatives, wizQuotes, honestLimit, faqs } =
    Route.useLoaderData();
  const bars = [...scores.items, scores.base].sort((a, b) => b.points - a.points);

  const jsonLd = compareJsonLd({
    ...meta,
    crumb: "Wiz alternatives",
    list: {
      name: "Wiz alternatives",
      items: alternatives.map((a) => ({
        name: a.heading,
        path: a.compareSlug ? `/compare/${a.compareSlug}` : undefined,
      })),
    },
    faqs,
  });

  // Band sequence: 1 hero, 3 scores, 2 the alternatives, 4 where Wiz leads, 2 Wiz in its own words,
  // 1 where we are not the right choice, 6 FAQ, 2 read next, 7 offer.
  return (
    <SiteLayout floatAvoidText>
      <JsonLd data={jsonLd} />
      <section data-band={1} aria-labelledby="alt-h1" className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#1B6FA3" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[75rem] px-4 pt-8 pb-12 md:px-8 md:pt-16 md:pb-16">
          <div className="max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-caption">
              <Link to="/compare" className="inline-flex min-h-6 items-center hover:text-brand">
                Compare
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <span className="text-ink">Wiz alternatives</span>
            </nav>
            <h1
              id="alt-h1"
              className="mt-5 font-display text-h1-sm font-medium leading-[1.08] tracking-tight text-ink md:text-4xl xl:text-6xl"
            >
              Wiz alternatives
            </h1>
            <p className="mt-4 text-base text-body md:text-lg">
              Onam, Cortex Cloud, Orca, CrowdStrike Falcon Cloud Security and Microsoft Defender for
              Cloud: each in its own published words, when it fits, and its published score for
              cloud threat detection next to Wiz&rsquo;s.
            </p>
            <p className="mt-4 border-l-2 border-brand pl-4 text-base font-semibold text-ink">
              {DISCLOSURE}
            </p>
            <p className="mt-4 text-base text-body">
              What we say about another vendor is a quotation from its own public pages or one of
              our published ratings with its source, each with the date we read it. &ldquo;When it
              fits&rdquo; is our view.
            </p>
          </div>
        </div>
      </section>

      <Band
        type={3}
        id="scores"
        ground="paper2"
        label="Scores"
        title="Threat detection scores"
        lead="The ratings cover cloud threat detection and response only, not any whole platform."
      >
        <ol className="border-t border-line">
          {bars.map((v) => (
            <li
              key={v.key}
              className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 border-b border-line py-4 md:grid-cols-[18rem_1fr_9rem] md:items-center"
            >
              <span className="text-base font-semibold text-ink">
                {v.name}
                <span className="block text-xs font-normal text-caption">{v.dates}</span>
              </span>
              <span
                className="order-3 col-span-2 block h-2 bg-white md:order-none md:col-span-1"
                aria-hidden
              >
                <span
                  className={cn("block h-2", v.key === "onam" ? "bg-brand" : "bg-line-strong")}
                  style={{ width: `${v.percent}%` }}
                />
              </span>
              <span className="text-right tabular-nums">
                <span
                  className={cn(
                    "font-display text-2xl leading-none",
                    v.key === "onam" ? "text-brand" : "text-ink",
                  )}
                >
                  {v.percent}%
                </span>
                <span className="block text-xs text-caption">
                  {pts(v.points)} of {scores.total} points
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-caption">
          Full scores 1 point, partial 0.5. A capability we could not find in a vendor&rsquo;s
          public sources scores zero; that means we could not find it, not that the product lacks
          it. Scores calculated on {scores.scoredOn}.{" "}
          <Link to={PAGE_PATH} className="ledger-link">
            See every rating with its source
          </Link>
          .
        </p>
      </Band>

      <Band
        type={2}
        id="alternatives"
        label="Alternatives"
        title="The alternatives, and when each fits"
        lead="Listed by threat detection score, highest first."
      >
        <div className="border-t border-line">
          {alternatives.map((a) => (
            <article
              key={a.key}
              aria-labelledby={`alt-${a.key}`}
              className="grid gap-x-12 gap-y-6 border-b border-line py-8 lg:grid-cols-[minmax(0,1fr)_20rem]"
            >
              <div>
                <h3 id={`alt-${a.key}`} className="text-xl font-semibold text-ink">
                  {a.heading}
                </h3>
                <p className="mt-3 text-base text-body">
                  <strong className="font-semibold text-ink">When it fits, in our view:</strong>{" "}
                  {a.fit}
                </p>
                <h4 className="type-eyebrow mt-6 text-brand">In its own words</h4>
                {a.own && (
                  <figure>
                    <blockquote className="mt-3 border-l-2 border-line pl-4 text-base text-ink">
                      &ldquo;{a.own.text}&rdquo;
                    </blockquote>
                    <figcaption className="mt-2 text-sm text-caption">
                      Source:{" "}
                      <Link to={a.own.to} className="ledger-link">
                        {a.own.label}
                      </Link>
                      .
                    </figcaption>
                  </figure>
                )}
                {a.quotes && <Quotes groups={a.quotes} />}
                {a.compareSlug && (
                  <p className="mt-5 text-base">
                    <Link
                      to="/compare/$slug"
                      params={{ slug: a.compareSlug }}
                      className="ledger-link"
                    >
                      {a.compareLabel}
                    </Link>
                  </p>
                )}
              </div>
              <div className="self-start border-t-2 border-line-strong pt-4">
                <p className="text-sm text-caption">Threat detection score</p>
                <p
                  className={cn(
                    "mt-1 font-display text-4xl leading-none tabular-nums",
                    a.key === "onam" ? "text-brand" : "text-ink",
                  )}
                >
                  {a.score.percent}%
                </p>
                <p className="mt-2 text-sm text-caption">
                  Wiz: {scores.base.percent}%. Rated: {a.score.product}.
                </p>
                <AgainstWiz score={a.score} />
              </div>
            </article>
          ))}
        </div>
      </Band>

      <OtherLeads score={wiz} summary={wizLeads} />

      <Band
        type={2}
        id="wiz"
        title="Wiz, in its own words"
        lead="Quoted verbatim from its public pages. If a page has changed, tell us and we will update the quote."
      >
        <Quotes groups={wizQuotes} />
        <p className="mt-6 text-base text-body">
          For the questions to ask Wiz and Onam side by side, with our answers, read{" "}
          <Link to="/compare/$slug" params={{ slug: "onam-vs-wiz" }} className="ledger-link">
            Onam vs Wiz
          </Link>
          .
        </p>
      </Band>

      <StatementCapture
        title="Where we are not the right choice"
        lead="Weigh this one before you put us on the list."
        after={
          <div className="border-l-2 border-medium bg-medium-tint p-6">
            <p className="text-base text-high">{honestLimit}</p>
          </div>
        }
      />

      <Band type={6} id="faq" label="FAQ" title="Wiz alternatives: common questions">
        <FaqRows
          allOpen
          faqs={faqs.map((f) => ({
            q: f.q,
            a: (
              <>
                <p>{f.a}</p>
                {f.sources?.map((s) => (
                  <p key={s.url} className="text-sm text-caption">
                    Source: <External href={s.url}>{s.label}</External>, read {s.readOn}.
                  </p>
                ))}
              </>
            ),
          }))}
        />
      </Band>

      <Band type={2} title="Read next">
        <ul className="border-t border-line text-base">
          <li className="border-b border-line py-3">
            <Link to={PAGE_PATH} className="ledger-link">
              Cloud threat detection and response: every rating with its source
            </Link>
          </li>
          <li className="border-b border-line py-3">
            <Link to={HUB_PATH} className="ledger-link">
              Capability ratings and how they are made
            </Link>
          </li>
          <li className="border-b border-line py-3">
            <Link
              to="/resources/blog/$slug"
              params={{ slug: "wiz-alternatives" }}
              className="ledger-link"
            >
              Buyer&rsquo;s guide to Wiz competitors
            </Link>
            , with more vendors and public pricing
          </li>
        </ul>
        <p className="mt-8 text-xs italic text-caption">
          Vendor pages read {wizQuotes[0].accessed}. Product names are the trademarks of their
          owners. Onam Security is not affiliated with or endorsed by any vendor named here. If
          anything here is wrong or out of date, tell us at{" "}
          <a className="ledger-link" href="mailto:hello@onamsecurity.com">
            hello@onamsecurity.com
          </a>{" "}
          and we will correct it.
        </p>
      </Band>

      <OfferBand
        title="Check it on your own account"
        line="Run the free audit scan against one cloud account and see whether what Onam finds there is real."
        tertiary={{ label: "Run a free audit scan", to: "/audit-scan" }}
      />
    </SiteLayout>
  );
}
