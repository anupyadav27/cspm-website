import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { ArrowRight, Info, ShoppingCart, Sparkles, Landmark, Gamepad2, Server, Briefcase } from "@/components/site/icons";
import { seo } from "@/lib/seo";
import { Backdrop } from "@/components/site/system";

export const Route = createFileRoute("/case-studies")({
  head: () =>
    seo({
      title: "Illustrative cloud security scenarios | Onam Security",
      description:
        "Five illustrative attack-path scenarios by industry archetype. Worked examples of the method, not customers and not customer results.",
      path: "/case-studies",
    }),
  component: Page,
});

type Scenario = {
  title: string;
  sector: string;
  path: string;
  question: string;
  slug: string;
  Icon: typeof Landmark;
  color: string;
  bg: string;
};

const scenarios: Scenario[] = [
  {
    title: "Scenario: financial services on AWS and Azure",
    sector: "AWS + Azure · trading apps, PII, payment data · PCI-DSS & SOX",
    path: "Public LB → app role → RDS (PII)",
    question: "Audit season means assembling evidence from many tools, and the board asks the one question the stack cannot answer: how exposed are we, in dollars?",
    slug: "financial-services",
    Icon: Landmark,
    color: "#084A50",
    bg: "#E3EFEE",
  },
  {
    title: "Scenario: multi-cloud e-commerce at peak season",
    sector: "Multi-cloud · checkout, customer data, seasonal scale",
    path: "Exposed service → over-privileged role → customer data store",
    question: "Peak season doubles the footprint in a week. Which of the new findings actually reach checkout data?",
    slug: "ecommerce",
    Icon: ShoppingCart,
    color: "#084A50",
    bg: "#E3EFEE",
  },
  {
    title: "Scenario: live services on Kubernetes",
    sector: "Kubernetes-heavy · player data, live services",
    path: "Cluster workload → service account → player data",
    question: "Hundreds of namespaces and constant deploys. Which RBAC grant is the one that matters this week?",
    slug: "gaming",
    Icon: Gamepad2,
    color: "#084A50",
    bg: "#E3EFEE",
  },
  {
    title: "Scenario: a SaaS-heavy consumer brand",
    sector: "SaaS-heavy · marketing stack, consumer PII",
    path: "SaaS grant → shared identity → consumer data",
    question: "Most of the estate is SaaS the security team never provisioned. Where does consumer data actually sit?",
    slug: "beauty-cpg",
    Icon: Sparkles,
    color: "#084A50",
    bg: "#E3EFEE",
  },
  {
    title: "Scenario: a multi-tenant SAP service provider",
    sector: "Multi-tenant · regulated workloads, customer estates",
    path: "Management plane → tenant boundary → customer workload",
    question: "Every tenant is someone else's audit. How do you prove isolation holds across all of them at once?",
    slug: "sap-msp",
    Icon: Server,
    color: "#17703A",
    bg: "#E7F2EA",
  },
];

function Page() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#084A50" pattern="graph" icon={Briefcase} />
        <div className="relative mx-auto max-w-[1100px] px-5 pt-20 pb-10 md:pt-24 md:pb-14">
        <div className="inline-flex items-center gap-2 rounded-sm border border-line bg-medium-tint px-3 py-1.5 text-xs font-bold uppercase tracking-[2px] text-medium">
          <Info className="h-3.5 w-3.5" />
          Illustrative scenarios, not customer results
        </div>
        <h1 className="mt-4 text-[40px] font-semibold leading-[1.06] tracking-[-1px] text-ink sm:text-[46px]">
          Five illustrative security scenarios, not customer stories
        </h1>
        <p className="mt-4 max-w-[720px] text-[17px] leading-relaxed text-body">
          What an attack path looks like in five different estates: the chain, the choke point, and
          the question the security team is actually being asked. Each one is a worked example
          against an industry archetype, not a real organisation. These scenarios cover{" "}
          <a href="/platform" className="font-semibold text-brand underline">Onam Security</a>; the
          rest of the platform is on the <a href="/" className="font-semibold text-brand underline">home page</a>.
        </p>

        <div className="mt-7 rounded-sm border border-line bg-medium-tint p-6">
          <h2 className="text-[16px] font-bold text-high">
            Read this before you quote anything on this page
          </h2>
          <p className="mt-2.5 max-w-[760px] text-[14.5px] leading-relaxed text-high">
            <strong>Onam has no public reference customers.</strong> Every scenario below is an
            illustration built against an industry archetype. It is not a real or named customer,
            and not an outcome we have delivered. The paths and figures show how the method works, not
            what it achieved for someone. When we have a named customer and real results, we will
            publish those instead and say so plainly.
          </p>
        </div>
      </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-6 px-5 pb-16 md:grid-cols-2">
        {scenarios.map((s) => (
          <div
            key={s.slug}
            className="flex flex-col rounded-sm border border-line bg-white p-7 transition-shadow"
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{ background: s.bg }}
              >
                <s.Icon className="h-5 w-5" style={{ color: s.color }} />
              </div>
              <span className="rounded-md border border-line bg-medium-tint px-2 py-0.5 text-xs font-bold uppercase tracking-[1.2px] text-medium">
                Illustrative scenario
              </span>
            </div>

            <h2 className="mt-5 text-[21px] font-bold leading-snug tracking-[-0.3px] text-ink">
              {s.title}
            </h2>
            <p className="mt-1.5 text-[13px] text-caption">{s.sector}</p>

            <div className="mt-4 rounded-xl bg-surface px-4 py-3">
              <div className="text-xs font-bold uppercase tracking-[1.5px] text-caption">
                The path
              </div>
              <div className="mt-1 text-[14px] font-semibold text-ink">{s.path}</div>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-body">{s.question}</p>

            <div className="mt-6">
              <BrandButton href={`/resources/scenarios#${s.slug}`} size="lg">
                View the scenario
                <ArrowRight className="h-4 w-4" />
              </BrandButton>
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1100px] px-5 py-14">
          <h2 className="text-[26px] font-bold tracking-[-0.5px] text-ink">
            We would rather have your estate than an archetype
          </h2>
          <p className="mt-3 max-w-[760px] text-[15.5px] leading-relaxed text-body">
            These scenarios exist because we have not earned real ones yet. If you run cloud
            infrastructure and want to know whether the paths we surface are real, run a read-only
            scan against a single account and tell us what you find, including if the answer is
            that it is noise. That is more useful to us than a signature.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BrandButton to="/start-free" search={{ from: "/case-studies" }} size="lg">
              Scan one account free
              <ArrowRight className="h-4 w-4" />
            </BrandButton>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
