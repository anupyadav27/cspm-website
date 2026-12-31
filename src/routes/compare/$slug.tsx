import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { JsonLd } from "@/components/site/JsonLd";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ChevronRight, ExternalLink, Quote, Scale } from "@/components/site/icons";
import { Band } from "@/components/site/ledger/Band";
import { FaqRows } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { StatementCapture } from "@/components/site/ledger/StatementCapture";
import { compareJsonLd } from "@/lib/compare-schema";
import { seo } from "@/lib/seo";
import { type HeadToHead } from "@/lib/compare-score";
import type { MatrixData } from "@/lib/capability-ratings";
import { OtherLeads, ScoreBlock } from "@/components/site/compare/HeadToHead";
import {
  COMPETITORS,
  VERIFIED_ON,
  countWord,
  questionsFor,
  type Competitor,
} from "@/data/compare";
import { Backdrop } from "@/components/site/system";

export const Route = createFileRoute("/compare/$slug")({
  loader: async ({ params }) => {
    // Loaded per route (phase 9A): keeps this data out of the client entry chunk.
    const data = await import("@/data/compare");
    const competitor = data.getCompetitor(params.slug);
    if (!competitor) throw notFound();
    // Rated pages: only the computed block leaves the loader, never the whole matrix.
    let score: HeadToHead | null = null;
    let scoreFaq: { q: string; a: string } | null = null;
    if (competitor.ratedAs) {
      const [{ headToHead, threatDetectionFaq }, matrix] = await Promise.all([
        import("@/lib/compare-score"),
        import("@/data/capability-ratings/threat-detection.json"),
      ]);
      score = headToHead(matrix.default as unknown as MatrixData, competitor.ratedAs);
      scoreFaq = threatDetectionFaq(score);
    }
    // The head reads the question count from here so it does not import the data module.
    return {
      competitor,
      score,
      scoreFaq,
      questionCountWord: data.countWord(data.questionsFor(competitor).length),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Not found | Onam Security" }, { name: "robots", content: "noindex" }],
      };
    }
    return seo(metaOf(loaderData.competitor, loaderData.questionCountWord));
  },
  component: Page,
});

/** Title, description and path: the head and the WebPage JSON-LD read the same values. */
const metaOf = (c: Competitor, n: string) => ({
  title: c.metaTitle ?? `Onam vs ${c.shortName}: ${n} questions to ask both | Onam Security`,
  description:
    c.metaDescription ??
    `Onam vs ${c.shortName}: ${c.shortName} in its own published words, and seven questions to ask both cloud security platforms, answered for Onam.`,
  path: `/compare/${c.slug}`,
});

function Page() {
  const { competitor: c, score, scoreFaq } = Route.useLoaderData();
  const others = COMPETITORS.filter((o) => o.slug !== c.slug);
  const questions = questionsFor(c);
  const n = countWord(questions.length);
  const quoted = c.inTheirWords ?? [];
  const who = c.referAs ?? c.shortName;
  const Who = who.charAt(0).toUpperCase() + who.slice(1);
  const owner = c.publisher ?? c.name;
  const ownerPossessive = `${owner}${owner.endsWith("s") ? "\u2019" : "\u2019s"}`;
  const pageFaqs = [...(c.faqs ?? []), ...(scoreFaq ? [scoreFaq] : [])] as NonNullable<typeof c.faqs>;

  // FAQPage only where the page answers the shared questions, which were cleared against Product Truth
  // on 31 Dec 2026. The domain pages (code, data, identity) wait for the same review.
  const jsonLd = compareJsonLd({
    ...metaOf(c, n),
    crumb: `Onam vs ${c.shortName}`,
    faqs: c.questions
      ? undefined
      : [...questions.map((item) => ({ q: item.q, a: item.onam })), ...pageFaqs],
  });

  // Band sequence (SPEC 1.4): 1 hero, 2 in their own words, 6 the questions (all open, numbered), on rated pages 3 scores and 4 where they lead, 1 statement "where we are not the right choice", on pages with their own FAQ 6 FAQ,
  // 2 other comparisons, 7 offer.
  return (
    <SiteLayout floatAvoidText>
      <JsonLd data={jsonLd} />
      <section data-band={1} aria-labelledby="compare-h1" className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#1B6FA3" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[75rem] px-4 pt-8 pb-12 md:px-8 md:pt-16 md:pb-16">
          <div className="max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-caption">
              <Link to="/compare" className="inline-flex min-h-6 items-center hover:text-brand">
                Compare
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <span className="text-ink">Onam vs {c.shortName}</span>
            </nav>

            <div className="type-eyebrow mt-5 inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1.5 text-brand">
              <Scale className="h-3.5 w-3.5" aria-hidden />
              {c.domain ? `${c.domain} · ask both` : "Run these questions against both"}
            </div>

            <h1 id="compare-h1" className="mt-4 font-display text-h1-sm font-medium leading-[1.08] tracking-tight text-ink md:text-4xl xl:text-6xl">
              Onam vs {c.shortName}
            </h1>
            <p className="mt-4 text-base text-body md:text-lg">
              {c.intro}
              {c.introSource && (
                <>
                  {" "}
                  <a href={c.introSource.url} target="_blank" rel="noopener noreferrer nofollow" className="ledger-link">
                    {c.introSource.label}
                    <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px]" aria-hidden />
                  </a>
                  .
                </>
              )}
            </p>

            <div className="mt-6 border-y border-line border-l-2 border-l-brand bg-white p-6">
              <p className="text-base text-body">
                <strong className="font-semibold text-ink">How to read this page.</strong>{" "}
                {quoted.length > 0 ? (
                  <>
                    {score ? (
                      <>
                        Everything said about {who} here is either a quotation from{" "}
                        {ownerPossessive} own public pages or one of our published ratings
                        with its public source, each with the date we read it.
                      </>
                    ) : (
                      <>
                        Everything said about {who} here is a quotation from their own public pages, with
                        the address and the date we read it.
                      </>
                    )}{" "}
                    We do not say what anyone else&rsquo;s product
                    cannot do: products change monthly, and second-hand assertions age into lies. Then{" "}
                    {n} questions, answered for <strong className="font-semibold text-ink">Onam only</strong>,
                    and plainly where we are not the right choice. Ask {who} the same {n}.
                  </>
                ) : (
                  <>
                    We do not make claims about {c.shortName}&rsquo;s product here. Products change
                    monthly and a page full of second-hand assertions about someone else ages into a
                    lie. What follows is {n} questions worth asking any cloud security platform,
                    answered for <strong className="font-semibold text-ink">Onam only</strong>, and
                    plainly where we are not the right choice. Ask {c.shortName} the same {n}.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {quoted.length > 0 && (
        <Band
          type={2}
          title={<>{Who}, in their own words</>}
          lead={
            <>
              Quoted verbatim from their public pages. If a page has changed, the quote is out of
              date, not invented; tell us and we will update it.
            </>
          }
        >
          <div className="border-t border-line">
            {quoted.map((v) => (
              <figure key={v.url} className="border-b border-line py-6">
                <figcaption className="type-eyebrow flex items-center gap-2 text-brand">
                  <Quote className="h-4 w-4 text-brand" aria-hidden />
                  {v.vendor}
                </figcaption>
                {v.quotes.map((q) => (
                  <blockquote key={q} className="mt-3 border-l-2 border-line pl-4 text-base text-ink">
                    &ldquo;{q}&rdquo;
                  </blockquote>
                ))}
                {v.note && <p className="mt-3 text-base text-body">{v.note}</p>}
                <p className="mt-4 text-sm text-caption">
                  Source:{" "}
                  <a href={v.url} target="_blank" rel="noopener noreferrer nofollow" className="ledger-link">
                    {v.source}
                    <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px]" aria-hidden />
                  </a>
                  , accessed {v.accessed}.
                </p>
              </figure>
            ))}
          </div>
          {c.seeAlso && (
            <aside aria-labelledby="compare-see-also" className="mt-8 border-l-2 border-brand bg-surface p-6">
              <h3 id="compare-see-also" className="text-base font-semibold text-ink">
                {c.seeAlso.title}
              </h3>
              <p className="mt-2 text-base text-body">
                {c.seeAlso.before}
                {c.seeAlso.to ? (
                  <Link to={c.seeAlso.to} className="ledger-link">
                    {c.seeAlso.anchor}
                  </Link>
                ) : (
                  <Link to="/resources/blog/$slug" params={{ slug: c.seeAlso.blogSlug }} className="ledger-link">
                    {c.seeAlso.anchor}
                  </Link>
                )}
                {c.seeAlso.after}
              </p>
            </aside>
          )}
        </Band>
      )}

      <Band
        type={6}
        id="questions"
        label="Questions"
        title={<>The {n} questions</>}
        lead={<>Our answers. Put the same list in front of {who}.</>}
      >
        <FaqRows faqs={questions.map((item) => ({ q: item.q, a: item.onam }))} numbered allOpen />
      </Band>

      {score && <ScoreBlock score={score} />}
      {score && score.rowsOtherAhead.length > 0 && <OtherLeads score={score} />}

      <StatementCapture
        title="Where we are not the right choice"
        lead="A comparison page that hides its own limits is marketing, not evaluation. Weigh this one."
        after={
          <div className="border-l-2 border-medium bg-medium-tint p-6">
            <h3 className="text-base font-semibold text-high">The honest gap</h3>
            <p className="mt-2 text-base text-high">{c.honestLimit}</p>
          </div>
        }
      />

      {pageFaqs.length > 0 && (
        <Band type={6} id="faq" label="FAQ" title={<>{Who} and Onam: common questions</>}>
          <FaqRows
            allOpen
            faqs={pageFaqs.map((f) => ({
              q: f.q,
              a: (
                <>
                  <p>{f.a}</p>
                  {f.sources?.map((s) => (
                    <p key={s.url} className="text-sm text-caption">
                      Source:{" "}
                      <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="ledger-link">
                        {s.label}
                        <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px]" aria-hidden />
                      </a>
                      , read {s.readOn}.
                    </p>
                  ))}
                </>
              ),
            }))}
          />
        </Band>
      )}

      <Band type={2} title="Other comparisons">
        <ul className="border-t border-line">
          {others.map((o) => (
            <li key={o.slug} className="border-b border-line">
              <Link
                to="/compare/$slug"
                params={{ slug: o.slug }}
                className="flex min-h-12 items-center py-3 text-base font-semibold text-ink hover:text-brand hover:underline"
              >
                Onam vs {o.shortName}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-caption">
          Building a shortlist instead? See{" "}
          <Link to="/compare/wiz-alternatives" className="ledger-link">
            Wiz alternatives
          </Link>
          , the{" "}
          <Link to="/resources/blog/$slug" params={{ slug: "wiz-alternatives" }} className="ledger-link">
            buyer&rsquo;s guide to Wiz competitors
          </Link>{" "}
          and{" "}
          <Link to="/resources/blog/$slug" params={{ slug: "best-cspm-tools" }} className="ledger-link">
            the best CSPM tools in 2026
          </Link>
          , every vendor in its own published words.
        </p>

        <p className="mt-10 border-t border-line pt-5 text-xs italic text-caption">
          Last reviewed {quoted.length > 0 ? quoted[0].accessed : VERIFIED_ON}. Onam&rsquo;s figures
          come from our published fact set
          {score ? " and its scores from our published capability ratings" : ""}.{" "}
          {quoted.length > 0
            ? `Quotations are from ${c.plural ? "each vendor\u2019s" : ownerPossessive} own pages on the dates shown.`
            : `Nothing on this page is a claim about ${c.shortName}'s current capabilities.`}{" "}
          If anything here is wrong or out of date, including anything about {who}, tell us at{" "}
          <a className="ledger-link" href="mailto:hello@onamsecurity.com">
            hello@onamsecurity.com
          </a>{" "}
          and we will correct it.
        </p>
      </Band>

      <OfferBand
        title="Do not take our word for any of it"
        line={`Run a scan against one account and tell us whether the attack paths we surface are real. If they are noise, we want to hear that; it is more useful to us than a signature. That is the same offer we make to everyone${score ? "." : ", and it is the only claim on this page you can check yourself today."}`}
        tertiary={
          c.platformHref
            ? { label: "How Onam does it", to: c.platformHref }
            : { label: "The full buyer\u2019s guide", to: "/resources/blog/wiz-vs-orca-poc-questions" }
        }
      />
    </SiteLayout>
  );
}
