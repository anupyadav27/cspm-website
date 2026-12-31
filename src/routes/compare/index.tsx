import { createFileRoute, Link } from "@tanstack/react-router";
import { JsonLd } from "@/components/site/JsonLd";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ArrowRight, Scale } from "@/components/site/icons";
import { compareJsonLd } from "@/lib/compare-schema";
import { seo } from "@/lib/seo";
import { COMPETITORS, QUESTIONS, VERIFIED_ON } from "@/data/compare";
import { Backdrop } from "@/components/site/system";
import { AI_PRODUCT } from "@/data/ai-product";
import { OfferBand } from "@/components/site/ledger/OfferBand";

const META = {
  title: "Compare cloud security platforms | Onam",
  description:
    "Compare cloud security platforms: Wiz, Orca, Cortex Cloud and Defender, plus Snyk, Cyera and CIEM tools, each in its own words, and Wiz alternatives.",
  path: "/compare",
};

const PLATFORMS = COMPETITORS.filter((c) => !c.domain);
const SPECIALISTS = COMPETITORS.filter((c) => c.domain);

const JSON_LD = compareJsonLd({
  ...META,
  list: {
    name: "Comparison pages",
    items: [
      { name: "Wiz alternatives", path: "/compare/wiz-alternatives" },
      ...[...PLATFORMS, ...SPECIALISTS].map((c) => ({
        name: `Onam vs ${c.shortName}`,
        path: `/compare/${c.slug}`,
      })),
    ],
  },
});

export const Route = createFileRoute("/compare/")({
  head: () => seo(META),
  component: Page,
});

function Page() {
  return (
    <SiteLayout floatAvoidText>
      <JsonLd data={JSON_LD} />
      <section className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#155A86" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[1000px] px-5 pt-20 pb-12 md:pt-24 md:pb-16">
        <div className="inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[2px] text-brand">
          <Scale className="h-3.5 w-3.5" />
          Seven questions. Ask them of us too.
        </div>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-1px] text-ink sm:text-4xl">
          Comparing cloud security platforms
        </h1>
        <p className="mt-4 max-w-[720px] text-lg leading-relaxed text-body">
          Every vendor on your shortlist claims attack paths, agentless scanning and multi-cloud
          coverage. The words are identical; the products are not. These are the seven questions
          that actually separate them — and we answer them for ourselves, in public, including the
          places where the answer does not flatter us.
        </p>
        <p className="mt-4 max-w-[720px] rounded-xl border border-line bg-white px-4 py-3 text-base leading-relaxed text-body">
          <strong className="text-ink">These comparisons cover Onam Security.</strong> A
          comparison for{" "}
          <Link to="/agentic-soc" className="text-brand underline">{AI_PRODUCT}</Link>, our AI security
          analyst and agentic SOC, is not published yet. Its page says plainly what it does and does not do, or ask
          us on a{" "}
          <Link to="/request-demo" className="text-brand underline">demo</Link>.
        </p>
      </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-14">
        <div className="rounded-sm border border-line bg-surface p-7">
          <h2 className="text-lg font-semibold text-ink">
            How we compare vendors
          </h2>
          <p className="mt-3 max-w-[760px] text-base leading-relaxed text-body">
            The head-to-head pages quote each vendor in its own published words, ask the seven
            questions and answer them for Onam. Where we rate other vendors, the score comes from
            our published capability ratings, and every rating links the vendor&rsquo;s own public page or the cloud
            provider&rsquo;s official page and shows the date we read it. A capability we could
            not find in public sources is shown as not found, never as unsupported. Cloud security
            platforms ship weekly, so every rating carries its date and we re-read them. Take the
            same seven questions to every vendor on your list, including us.
          </p>
          <p className="mt-3 text-base">
            <Link to="/compare/capabilities/threat-detection" className="text-brand underline">
              Cloud threat detection and response: capability ratings
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-14">
        <h2 className="text-2xl font-semibold tracking-[-0.5px] text-ink">
          The seven questions
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {QUESTIONS.map((item, i) => (
            <li
              key={item.q}
              className="flex gap-3.5 rounded-xl border border-line bg-white p-5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-sm font-semibold text-brand">
                {i + 1}
              </span>
              <span className="text-base font-semibold leading-snug text-ink">
                {item.q}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-16">
        <h2 className="text-2xl font-semibold tracking-[-0.5px] text-ink">Head to head</h2>
        <p className="mt-2 text-base text-caption">
          Each page quotes the other vendor in its own words, answers the seven for Onam, then says
          where we are not the right choice.
        </p>
        <p className="mt-2 text-base text-caption">
          Shortlisting rather than comparing two? Start with the Wiz alternatives below, then
          read our guides to{" "}
          <Link
            to="/resources/blog/$slug"
            params={{ slug: "wiz-alternatives" }}
            className="text-brand underline"
          >
            Wiz competitors by type
          </Link>{" "}
          and{" "}
          <Link
            to="/resources/blog/$slug"
            params={{ slug: "best-cspm-tools" }}
            className="text-brand underline"
          >
            the best CSPM tools in 2026
          </Link>
          .
        </p>

        <Link
          to="/compare/wiz-alternatives"
          className="group mt-6 flex flex-col rounded-sm border border-line border-l-2 border-l-brand bg-white p-7"
        >
          <h3 className="text-xl font-semibold tracking-[-0.3px] text-ink">Wiz alternatives</h3>
          <p className="mt-3 max-w-[760px] text-base leading-relaxed text-body">
            Onam, Cortex Cloud, Orca, CrowdStrike Falcon Cloud Security and Microsoft Defender for
            Cloud: each in its own published words, when it fits, its threat detection score, and
            where Wiz leads.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
            See the alternatives
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {PLATFORMS.map((c) => (
            <Link
              key={c.slug}
              to="/compare/$slug"
              params={{ slug: c.slug }}
              className="group flex flex-col rounded-sm border border-line bg-white p-7 transition-shadow"
            >
              <h3 className="text-xl font-semibold tracking-[-0.3px] text-ink">
                Onam vs {c.shortName}
              </h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-body">{c.intro}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                Read the comparison
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-16">
        <h2 className="text-2xl font-semibold tracking-[-0.5px] text-ink">
          Code, data and identity
        </h2>
        <p className="mt-2 max-w-[740px] text-base text-caption">
          Specialists, compared on their own ground. Each page quotes the other vendor in its own
          published words, with the source and the date, answers questions specific to that domain
          for Onam, and says where we are not the right choice.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {SPECIALISTS.map((c) => (
            <Link
              key={c.slug}
              to="/compare/$slug"
              params={{ slug: c.slug }}
              className="group flex flex-col rounded-sm border border-line bg-white p-7 transition-shadow"
            >
              <span className="type-eyebrow text-brand">{c.domain}</span>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.3px] text-ink">
                Onam vs {c.shortName}
              </h3>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand">
                Read the comparison
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub and index pages. */}
      <OfferBand
        title="Check it on your own account"
        line={
          <>
            Rather than ask you to believe a comparison table, run a scan against a single account and tell us whether the attack paths are
            real. If they are noise, say so. That is worth more to us than a signature.
            <span className="mt-6 block text-xs italic text-caption">
              Last reviewed {VERIFIED_ON}.
            </span>
          </>
        }
        tertiary={{ label: "How the method works", to: "/whitepapers" }}
      />
    </SiteLayout>
  );
}
