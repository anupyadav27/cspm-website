import { OfferBand } from "@/components/site/ledger/OfferBand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Cloud, Cloudy, Server, Container, Landmark, HeartPulse, Building2, Globe } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/seo";
import { CloudLogo, cloudLogoKey } from "@/components/site/CloudLogo";
import { Backdrop } from "@/components/site/system";
import { AI_PRODUCT } from "@/data/ai-product";

type CardDef = { name: string; href: string; blurb: string; color: string; abbr: string };

const clouds: CardDef[] = [
  { name: "Amazon Web Services", href: "/solutions/aws", blurb: "Posture, identity and attack paths across every AWS account and region — plus the per-account architecture view.", color: "#8A5A00", abbr: "AWS" },
  { name: "Microsoft Azure", href: "/solutions/azure", blurb: "Every subscription, tenant, and Entra ID policy — mapped.", color: "#155A86", abbr: "AZ" },
  { name: "Google Cloud", href: "/solutions/gcp", blurb: "Org-wide traversal from IAM to BigQuery to GKE.", color: "#17703A", abbr: "GCP" },
  { name: "Oracle Cloud (OCI)", href: "/solutions/oci", blurb: "Compartment-tree depth for regulated enterprise workloads.", color: "#B42318", abbr: "OCI" },
  { name: "Alibaba Cloud", href: "/solutions/alicloud", blurb: "RAM, OSS, RDS, and VPC coverage across China and international.", color: "#8A5A00", abbr: "ALI" },
  { name: "IBM Cloud", href: "/solutions/ibm", blurb: "Enterprise workloads on IBM Cloud FS Framework and NIST 800-53.", color: "#155A86", abbr: "IBM" },
  { name: "Kubernetes", href: "/solutions/kubernetes", blurb: "EKS, AKS, GKE, and self-managed clusters — agentless.", color: "#17703A", abbr: "K8s" },
];

const industries: CardDef[] = [
  { name: "Financial services", href: "/solutions/financial", blurb: "PCI-DSS, SOX, SOC 2, ISO 27001 evidence, plus recovery plans you can check.", color: "#155A86", abbr: "FSI" },
  { name: "Healthcare", href: "/solutions/healthcare", blurb: "HIPAA controls mapped, with evidence per control, and one inventory of what you run.", color: "#B42318", abbr: "HC" },
  { name: "Government", href: "/solutions/government", blurb: "FedRAMP, NIST 800-53 and 800-171 evidence, with cost and recovery on the same platform.", color: "#17703A", abbr: "GOV" },
];

const cloudIcons: Record<string, typeof Cloud> = {
  AWS: Cloud, AZ: Cloudy, GCP: Cloud, OCI: Server, ALI: Cloud, IBM: Server, K8s: Container,
};
const industryIcons: Record<string, typeof Landmark> = { FSI: Landmark, HC: HeartPulse, GOV: Building2 };

function Card({ item, Icon }: { item: CardDef; Icon: typeof Cloud }) {
  return (
    <Link
      to={item.href}
      className="group bg-white border border-line rounded-sm p-6 transition-all flex flex-col"
    >
      {cloudLogoKey(item.name) ? (
        <div className="flex h-11 items-center">
          <CloudLogo name={item.name} height={34} maxWidth={150} showName={false} />
        </div>
      ) : (
      <div className="flex items-center gap-3">
        <div
          className="w-11 h-11 rounded-sm grid place-items-center"
          style={{
            backgroundColor: `color-mix(in srgb, ${item.color} 12%, #FFFFFF)`,
            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${item.color} 22%, transparent)`,
          }}
        >
          <Icon className="w-5 h-5" style={{ color: item.color }} />
        </div>
        <div className="text-xs font-semibold uppercase tracking-widest text-caption">{item.abbr}</div>
      </div>
      )}
      <h3 className="mt-5 font-display font-semibold text-ink text-lg">{item.name}</h3>
      <p className="mt-2 text-sm text-body leading-relaxed flex-1">{item.blurb}</p>
      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
        Learn more <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
      </div>
    </Link>
  );
}

export const Route = createFileRoute("/solutions/")({
  head: () =>
    seo({
      title: "Solutions | Onam",
      description:
        `Onam on every cloud and for every industry: Onam Security and ${AI_PRODUCT} on AWS, Azure, GCP, OCI, Alibaba Cloud, IBM Cloud and Kubernetes.`,
      path: "/solutions",
    }),
  component: SolutionsIndex,
});

function SolutionsIndex() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#155A86" pattern="grid" icon={Globe} />
        <div className="relative max-w-5xl mx-auto px-6 pt-12 pb-12 md:pt-24 md:pb-20 text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-caption">Solutions</div>
          <h1 className="mt-5 font-display font-medium text-ink text-h1-sm md:text-4xl xl:text-6xl tracking-tight leading-[1.08]">
            Onam on every cloud, for every industry.
          </h1>
          <p className="mt-6 text-lg text-body max-w-2xl mx-auto leading-relaxed">
            Onam Security (cloud, SaaS and code security) with {AI_PRODUCT}, your AI security analyst, connected once
            with read-only access. Each page shows what Onam does on that cloud or for that industry, and where
            coverage stops today.
          </p>
        </div>
      </section>

      <section className="bg-surface border-b border-line py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
              By cloud
            </div>
            <h2 className="mt-4 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
              Deep coverage for every cloud you run
            </h2>
          </div>
          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {clouds.map((c) => <Card key={c.href} item={c} Icon={cloudIcons[c.abbr] ?? Cloud} />)}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
              By industry
            </div>
            <h2 className="mt-4 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
              Built for the frameworks your industry lives by
            </h2>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {industries.map((c) => <Card key={c.href} item={c} Icon={industryIcons[c.abbr] ?? Landmark} />)}
          </div>
        </div>
      </section>

      {/* Final band (SPEC 9.2): the Solutions index ends with the offer. */}
      <OfferBand
        title="Start on your own cloud"
        line="Connect one cloud with read-only access on the free plan, or see Onam with the team."
      />
    </SiteLayout>
  );
}
