import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ChevronRight, Scale } from "@/components/site/icons";
import { Band } from "@/components/site/ledger/Band";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { Backdrop } from "@/components/site/system";
import { SITE_URL, seo } from "@/lib/seo";
import type { MatrixData } from "@/lib/capability-ratings";
import { longDate } from "@/lib/capability-ratings";
import {
  DATA_PATH,
  DISCLOSURE,
  HUB_PATH,
  PAGE_PATH,
  areaById,
  areaFraming,
  bestLine,
  competitorReadDates,
  faqs,
  leaderSummary,
  rowsWhereOthersAhead,
} from "@/lib/capability-copy";
import { AreaTable, MarkLegend, RowTable, ScoreStrip } from "@/components/site/capabilities/Matrix";

const TITLE = "Cloud threat detection compared: Onam, Wiz, Cortex (2026)";
const DESCRIPTION =
  "Onam finds cloud threats and fixes them, with your approval. Threat detection rated for Onam, Wiz, Cortex, CrowdStrike, Defender and Orca, with sources.";

export const Route = createFileRoute("/compare/capabilities/threat-detection")({
  loader: async () => {
    // Loaded per route: keeps the ratings out of the client entry chunk.
    const mod = await import("@/data/capability-ratings/threat-detection.json");
    return { data: mod.default as unknown as MatrixData };
  },
  head: () => seo({ title: TITLE, description: DESCRIPTION, path: PAGE_PATH }),
  component: Page,
});

function schema(d: MatrixData) {
  const url = `${SITE_URL}${PAGE_PATH}`;
  const { first } = competitorReadDates(d);
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: TITLE,
      description: DESCRIPTION,
      url,
      dateModified: d.scored_on,
      about: { "@type": "Thing", name: "cloud threat detection and response" },
      publisher: { "@type": "Organization", name: "Onam Security", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Compare", item: `${SITE_URL}/compare` },
        { "@type": "ListItem", position: 3, name: "Capability ratings", item: `${SITE_URL}${HUB_PATH}` },
        { "@type": "ListItem", position: 4, name: "Threat detection" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: d.title,
      description:
        "Capability-by-capability ratings of Onam, Wiz, Cortex Cloud, Orca Security, CrowdStrike Falcon Cloud Security and Microsoft Defender for Cloud for cloud threat detection and response. Each competitor rating carries its public source and read date.",
      url,
      creator: { "@type": "Organization", name: "Onam Security", url: SITE_URL },
      dateModified: d.scored_on,
      temporalCoverage: `${first}/${d.scored_on}`,
      license: d.licence.url,
      isAccessibleForFree: true,
      distribution: [
        { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE_URL}${DATA_PATH}.json` },
        { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}${DATA_PATH}.csv` },
      ],
    },
  ];
}

function Page() {
  const { data } = Route.useLoaderData();
  const summary = leaderSummary(data);
  const behind = data.summary.behind_areas.map((id) => areaById(data, id));
  const otherRows = rowsWhereOthersAhead(data).filter((r) => !data.summary.behind_areas.includes(r.area));
  const faqList = faqs(data);

  return (
    <SiteLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(data)) }} />

      <section data-band={1} aria-labelledby="cap-h1" className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#1B6FA3" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[75rem] px-4 pt-8 pb-12 md:px-8 md:pt-16 md:pb-16">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-caption">
            <Link to="/compare" className="inline-flex min-h-6 items-center hover:text-brand">
              Compare
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link to="/compare/capabilities" className="inline-flex min-h-6 items-center hover:text-brand">
              Capability ratings
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-ink">Threat detection</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
            <div className="max-w-3xl">
              <p className="type-eyebrow text-brand">Scores calculated {longDate(data.scored_on)}</p>
              <h1
                id="cap-h1"
                className="mt-3 font-display text-h1-sm font-medium leading-[1.08] tracking-tight text-ink md:text-4xl xl:text-5xl"
              >
                Cloud threat detection and response: who covers what
              </h1>
              <p className="mt-6 text-lg font-semibold text-ink md:text-xl">{summary[0]}</p>
              <div className="mt-4 space-y-4 text-base text-body md:text-lg">
                <p className="text-ink">{summary[1]}</p>
                <p className="border-l-2 border-brand pl-4 text-base font-semibold text-ink">{DISCLOSURE}</p>
                {summary.slice(2).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <aside aria-label="On this page" className="self-end border-l-2 border-brand pl-5 text-sm">
              <p className="font-semibold text-ink">On this page</p>
              <ul className="mt-2 space-y-1.5">
                <li><a className="ledger-link" href="#scores">Overall scores</a></li>
                <li><a className="ledger-link" href="#areas">Area by area</a></li>
                <li><a className="ledger-link" href="#rows">Every capability</a></li>
                <li><a className="ledger-link" href="#others-lead">Where others lead</a></li>
                <li><a className="ledger-link" href="#method">How we rated</a></li>
                <li><a className="ledger-link" href={`${DATA_PATH}.csv`}>Download the data</a></li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <Band type={2} id="scores" label="Overall" title="Overall scores" lead={<>Points out of the same {data.summary.rows} scored capabilities for every vendor.</>}>
        <ScoreStrip data={data} />
      </Band>

      <Band type={3} id="areas" ground="paper2" label="Areas" title="Who leads each area" lead="Points out of the area's scored capabilities. Areas where another vendor leads are shaded.">
        <AreaTable data={data} />
      </Band>

      <Band type={4} id="rows" className="pb-24 md:pb-28" innerClassName="lg:pr-16 xl:pr-16" label="Every capability" title="Every capability, rated" lead="Competitor cells link the public page we read and show the date. Onam cells say what the capability does today.">
        <div className="mb-6">
          <MarkLegend />
        </div>
        <RowTable data={data} />
      </Band>

      <Band
        type={5}
        id="others-lead"
        ground="paper2"
        label="Honest gaps"
        title="Where others lead"
        lead="These are the areas and capabilities where a competitor rates higher than Onam."
      >
        <div className="space-y-10">
          {behind.map((a) => {
            const framing = areaFraming(data, a);
            const rows = rowsWhereOthersAhead(data, a.id);
            return (
              <section key={a.id} aria-labelledby={`lead-${a.id}`} className="border-l-2 border-medium pl-5">
                <h3 id={`lead-${a.id}`} className="text-xl font-semibold text-ink">{a.name}</h3>
                <p className="mt-1 text-sm text-caption">{bestLine(data, a)}</p>
                {framing && <p className="mt-3 max-w-[68ch] text-base text-body">{framing}</p>}
                {rows.length > 0 && (
                  <ul className="mt-4 max-w-[68ch] space-y-3">
                    {rows.map((r) => (
                      <li key={r.id} className="text-base text-body">
                        <strong className="font-semibold text-ink">{r.capability}.</strong> {r.ahead} rate higher. Onam ({r.onam.toLowerCase()}): {r.onamNote}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
          {otherRows.length > 0 && (
            <section aria-labelledby="lead-rows" className="border-l-2 border-line-strong pl-5">
              <h3 id="lead-rows" className="text-xl font-semibold text-ink">Single capabilities in other areas</h3>
              <ul className="mt-4 max-w-[68ch] space-y-3">
                {otherRows.map((r) => (
                  <li key={r.id} className="text-base text-body">
                    <strong className="font-semibold text-ink">{r.capability}.</strong> {r.ahead} rate higher. Onam ({r.onam.toLowerCase()}): {r.onamNote}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Band>

      <Band type={2} id="method" label="Method" title="How we rated">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="max-w-[68ch] space-y-4 text-base text-body">
            <p>
              <strong className="font-semibold text-ink">What is compared.</strong>{" "}
              {data.vendors.map((v) => v.product).join("; ")}.
            </p>
            {data.method.map((m) => (
              <p key={m}>{m}</p>
            ))}
            <p>
              Onam Agentic SOC containment is not counted, because it is not live on the rated date.
            </p>
            <p>
              <strong className="font-semibold text-ink">How public documentation affects the score.</strong> A vendor
              that documents less in public scores lower here. Rows with a public source, out of {data.summary.rows}:{" "}
              {data.vendors
                .filter((v) => v.key !== "onam")
                .map((v) => `${v.name} ${v.rows_with_public_source}`)
                .join(", ")}
              . If a source shows a capability we missed, we will re-rate it.
            </p>
            <p>
              <strong className="font-semibold text-ink">Refresh.</strong> We re-read every quarter and on any vendor
              correction. Every cell carries its own date.
            </p>
            <p className="text-sm text-caption">
              Product names are the trademarks of their owners. Onam Security is not affiliated with or endorsed by any
              vendor named here.
            </p>
          </div>
          <aside aria-labelledby="cap-data" className="self-start border-t-2 border-brand pt-4">
            <h3 id="cap-data" className="text-base font-semibold text-ink">The data</h3>
            <p className="mt-2 text-sm text-body">
              Every rating, source link and date, under the{" "}
              <a className="ledger-link" href={data.licence.url} target="_blank" rel="noopener noreferrer">
                {data.licence.name}
              </a>{" "}
              licence.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
              <li><a className="ledger-link" href={`${DATA_PATH}.json`} download>Download JSON</a></li>
              <li><a className="ledger-link" href={`${DATA_PATH}.csv`} download>Download CSV</a></li>
            </ul>
            <p className="mt-5 text-sm text-body">
              See a rating we got wrong?{" "}
              <a
                className="ledger-link"
                href="mailto:hello@onamsecurity.com?subject=Capability%20rating%20correction%3A%20threat%20detection"
              >
                Tell us
              </a>{" "}
              and send the source.
            </p>
          </aside>
        </div>
      </Band>

      <RuledFaq faqs={faqList} title="Questions about these ratings" />

      <OfferBand
        title="Check the ratings on your own account"
        line="Run the free audit scan against one cloud account and see what Onam finds there. Read-only, and the report is yours."
        tertiary={{ label: "Run a free audit scan", to: "/audit-scan" }}
        related={[
          { label: "Cloud threat detection and response", to: "/platform/cdr" },
          { label: "Onam Agentic SOC", to: "/agentic-soc" },
          { label: "Wiz alternatives in 2026", to: "/resources/blog/wiz-alternatives" },
          { label: "Onam vs Wiz", to: "/compare/onam-vs-wiz" },
        ]}
      />
    </SiteLayout>
  );
}
