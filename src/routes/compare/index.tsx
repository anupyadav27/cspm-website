import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ArrowRight, Scale } from "@/components/site/icons";
import { seo } from "@/lib/seo";
import { COMPETITORS, QUESTIONS, VERIFIED_ON } from "@/data/compare";
import { Backdrop } from "@/components/site/system";
import { AI_PRODUCT } from "@/data/ai-product";

export const Route = createFileRoute("/compare/")({
  head: () =>
    seo({
      title: "Compare cloud security platforms | Onam",
      description:
        "Compare cloud security platforms: Wiz, Orca, Prisma Cloud and Defender, plus Snyk, Cyera and CIEM tools, each in its own published words, with seven questions.",
      path: "/compare",
    }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#0B5C63" pattern="grid" icon={Scale} />
        <div className="relative mx-auto max-w-[1000px] px-5 pt-20 pb-12 md:pt-24 md:pb-16">
        <div className="inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[2px] text-brand">
          <Scale className="h-3.5 w-3.5" />
          Seven questions. Ask them of us too.
        </div>
        <h1 className="mt-4 text-[40px] font-semibold leading-[1.06] tracking-[-1px] text-ink sm:text-[46px]">
          Comparing cloud security platforms
        </h1>
        <p className="mt-4 max-w-[720px] text-[17px] leading-relaxed text-body">
          Every vendor on your shortlist claims attack paths, agentless scanning and multi-cloud
          coverage. The words are identical; the products are not. These are the seven questions
          that actually separate them — and we answer them for ourselves, in public, including the
          places where the answer does not flatter us.
        </p>
        <p className="mt-4 max-w-[720px] rounded-xl border border-line bg-white px-4 py-3 text-[15px] leading-relaxed text-body">
          <strong className="text-ink">These comparisons cover Onam Security.</strong> A
          comparison for{" "}
          <Link to="/onam-ai" className="text-brand underline">{AI_PRODUCT}</Link>, our AI security
          analyst and agentic SOC, is not published yet. Its page says plainly what it does and does not do, or ask
          us on a{" "}
          <Link to="/request-demo" className="text-brand underline">demo</Link>.
        </p>
      </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-14">
        <div className="rounded-sm border border-line bg-surface p-7">
          <h2 className="text-[19px] font-bold text-ink">
            What you will not find on these pages
          </h2>
          <p className="mt-3 max-w-[760px] text-[15px] leading-relaxed text-body">
            Claims about what anyone else&rsquo;s product can or cannot do. Cloud security platforms
            ship weekly, and a page asserting a competitor&rsquo;s gap is out of date within a
            quarter — at which point it is simply wrong, and everyone who checks will know. So we
            quote each vendor in its own published words, ask the questions and answer only for
            Onam. Take the same seven to every vendor on your list, including us.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-14">
        <h2 className="text-[27px] font-bold tracking-[-0.5px] text-ink">
          The seven questions
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {QUESTIONS.map((item, i) => (
            <li
              key={item.q}
              className="flex gap-3.5 rounded-xl border border-line bg-white p-5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-[13px] font-bold text-brand">
                {i + 1}
              </span>
              <span className="text-[15px] font-semibold leading-snug text-ink">
                {item.q}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-16">
        <h2 className="text-[27px] font-bold tracking-[-0.5px] text-ink">Head to head</h2>
        <p className="mt-2 text-[15px] text-caption">
          Each page quotes the other vendor in its own words, answers the seven for Onam, then says
          where we are not the right choice.
        </p>
        <p className="mt-2 text-[15px] text-caption">
          Shortlisting rather than comparing two? Read{" "}
          <Link
            to="/resources/blog/$slug"
            params={{ slug: "wiz-alternatives" }}
            className="text-brand underline"
          >
            Wiz alternatives in 2026
          </Link>{" "}
          and{" "}
          <Link
            to="/resources/blog/$slug"
            params={{ slug: "best-cspm-tools" }}
            className="text-brand underline"
          >
            the best CSPM tools in 2026
          </Link>
          , each vendor in its own words.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {COMPETITORS.filter((c) => !c.domain).map((c) => (
            <Link
              key={c.slug}
              to="/compare/$slug"
              params={{ slug: c.slug }}
              className="group flex flex-col rounded-sm border border-line bg-white p-7 transition-shadow"
            >
              <h3 className="text-[21px] font-bold tracking-[-0.3px] text-ink">
                Onam vs {c.shortName}
              </h3>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-body">{c.intro}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand">
                Read the comparison
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1000px] px-5 pb-16">
        <h2 className="text-[27px] font-bold tracking-[-0.5px] text-ink">
          Code, data and identity
        </h2>
        <p className="mt-2 max-w-[740px] text-[15px] text-caption">
          Specialists, compared on their own ground. Each page quotes the other vendor in its own
          published words, with the source and the date, answers questions specific to that domain
          for Onam, and says where we are not the right choice.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {COMPETITORS.filter((c) => c.domain).map((c) => (
            <Link
              key={c.slug}
              to="/compare/$slug"
              params={{ slug: c.slug }}
              className="group flex flex-col rounded-sm border border-line bg-white p-7 transition-shadow"
            >
              <span className="text-[12px] font-bold uppercase tracking-[1.5px] text-brand">
                {c.domain}
              </span>
              <h3 className="mt-2 text-[21px] font-bold tracking-[-0.3px] text-ink">
                Onam vs {c.shortName}
              </h3>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-brand">
                Read the comparison
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1000px] px-5 py-14">
          <h2 className="text-[26px] font-bold tracking-[-0.5px] text-ink">
            The only claim you can check today
          </h2>
          <p className="mt-3 max-w-[740px] text-[15.5px] leading-relaxed text-body">
            We have no public reference customers. Rather than ask you to believe a comparison
            table, run a scan against a single account and tell us whether the attack paths are
            real. If they are noise, say so — that is worth more to us than a signature.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BrandButton to="/start-free" search={{ from: "/compare" }} size="lg">
              Scan one account free
              <ArrowRight className="h-4 w-4" />
            </BrandButton>
            <BrandButton to="/whitepapers" variant="secondary" size="lg">
              How the method works
            </BrandButton>
          </div>
          <p className="mt-8 text-[12.5px] italic text-caption">Last reviewed {VERIFIED_ON}.</p>
        </div>
      </section>
    </SiteLayout>
  );
}
