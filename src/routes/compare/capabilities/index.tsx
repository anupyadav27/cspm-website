import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ChevronRight, Scale } from "@/components/site/icons";
import { Band } from "@/components/site/ledger/Band";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { Backdrop } from "@/components/site/system";
import { SITE_URL, seo } from "@/lib/seo";
import type { MatrixData } from "@/lib/capability-ratings";
import { longDate } from "@/lib/capability-ratings";
import {
  DATA_PATH,
  DISCLOSURE,
  FIX_LEAD,
  HUB_PATH,
  PAGE_PATH,
  SOURCES_SENTENCE,
  areasSentence,
  competitorsRanked,
  datesSentence,
  onamScore,
} from "@/lib/capability-copy";

const TITLE = "Cloud security capability ratings, with sources | Onam";
const DESCRIPTION =
  "Onam finds cloud threats and fixes them, with your approval. Onam and leading platforms rated by capability, each competitor rating with its source.";

/** Matrices planned next (plan section 8.6). Names only: no dates, no counts. */
const COMING_NEXT = [
  "AI security posture",
  "Code security",
  "Cloud and technology coverage",
  "SaaS security coverage",
  "Compliance features",
];

export const Route = createFileRoute("/compare/capabilities/")({
  loader: async () => {
    const mod = await import("@/data/capability-ratings/threat-detection.json");
    return { data: mod.default as unknown as MatrixData };
  },
  head: () => seo({ title: TITLE, description: DESCRIPTION, path: HUB_PATH }),
  component: Page,
});

function Page() {
  const { data } = Route.useLoaderData();
  const o = onamScore(data);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Compare", item: `${SITE_URL}/compare` },
      { "@type": "ListItem", position: 3, name: "Capability ratings" },
    ],
  };
  const webPage = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${HUB_PATH}`,
    dateModified: data.scored_on,
    hasPart: [{ "@type": "WebPage", name: "Cloud threat detection and response ratings", url: `${SITE_URL}${PAGE_PATH}` }],
  };

  return (
    <SiteLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([webPage, breadcrumb]) }} />

      <section data-band={1} aria-labelledby="caps-h1" className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#1B6FA3" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[75rem] px-4 pt-8 pb-12 md:px-8 md:pt-16 md:pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-caption">
            <Link to="/compare" className="inline-flex min-h-6 items-center hover:text-brand">
              Compare
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-ink">Capability ratings</span>
          </nav>
          <div className="max-w-3xl">
            <h1
              id="caps-h1"
              className="mt-5 font-display text-h1-sm font-medium leading-[1.08] tracking-tight text-ink md:text-4xl xl:text-5xl"
            >
              Cloud security capabilities, rated row by row
            </h1>
            <p className="mt-5 text-lg font-semibold text-ink md:text-xl">{FIX_LEAD}</p>
            <p className="mt-4 text-base text-body md:text-lg">
              Onam and the leading cloud security platforms, rated one capability at a time. Each competitor rating
              links the public page it came from and the date we read it, and the full data is free to download.
            </p>
            <p className="mt-4 border-l-2 border-brand pl-4 text-base font-semibold text-ink">{DISCLOSURE}</p>
            <p className="mt-4 text-base text-body">{SOURCES_SENTENCE}</p>
          </div>
        </div>
      </section>

      <Band type={2} label="Published" title="Ratings published so far">
        <article className="grid gap-6 border-y border-line py-8 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-12">
          <div>
            <h3 className="text-xl font-semibold text-ink">
              <Link to="/compare/capabilities/threat-detection" className="hover:text-brand hover:underline">
                Cloud threat detection and response
              </Link>
            </h3>
            <p className="mt-2 max-w-[68ch] text-base text-body">
              Onam, {competitorsRanked(data).map((v) => v.name).join(", ")}. {areasSentence(data)}
            </p>
            <p className="mt-2 text-sm text-caption">{datesSentence(data)}</p>
            <p className="mt-4 text-sm">
              <a className="ledger-link" href={`${DATA_PATH}.json`} download>JSON</a>
              {" · "}
              <a className="ledger-link" href={`${DATA_PATH}.csv`} download>CSV</a>
              {" · "}
              <span className="text-caption">{data.licence.name}</span>
            </p>
          </div>
          <div className="md:text-right">
            <p className="font-display text-5xl leading-none text-brand tabular-nums">{o.percent}%</p>
            <p className="mt-2 text-sm text-caption">Onam overall, scores calculated {longDate(data.scored_on)}</p>
          </div>
        </article>
      </Band>

      <Band type={3} ground="paper2" label="Method" title="How every matrix is rated">
        <div className="max-w-[68ch] space-y-4 text-base text-body">
          {data.method.map((m) => (
            <p key={m}>{m}</p>
          ))}
          <p>
            Competitor ratings are re-read every quarter and whenever a vendor sends a correction.{" "}
            <a className="ledger-link" href="mailto:hello@onamsecurity.com?subject=Capability%20rating%20correction">
              Send us a source
            </a>{" "}
            if we missed something.
          </p>
          <p className="text-sm text-caption">
            Product names are the trademarks of their owners. Onam Security is not affiliated with or endorsed by any
            vendor named here.
          </p>
        </div>
      </Band>

      <Band type={2} label="Next" title="Coming next">
        <ul className="border-t border-line">
          {COMING_NEXT.map((n) => (
            <li key={n} className="border-b border-line py-3 text-base text-ink">
              {n}
            </li>
          ))}
        </ul>
      </Band>

      <OfferBand
        title="Check the ratings on your own account"
        line="Run the free audit scan against one cloud account and see what Onam finds there."
        tertiary={{ label: "Run a free audit scan", to: "/audit-scan" }}
      />
    </SiteLayout>
  );
}
