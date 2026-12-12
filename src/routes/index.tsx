import { createFileRoute } from "@tanstack/react-router";
import { MarketplaceStrip } from "@/components/site/MarketplaceStrip";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo, SITE_URL } from "@/lib/seo";
import { CLOUDS } from "@/lib/product-facts";
import { CLOUD_PLANS, FREE_UNITS, usd } from "@/data/pricing";
import { AI_PRODUCT } from "@/data/ai-product";
import { Hero } from "@/components/site/home/PlatformHero";
import { PlatformLayers } from "@/components/site/home/PlatformLayers";
import { OnamAiSpotlight, OneFoundation, ProductSuite } from "@/components/site/home/ProductSuite";
import { TrustBar } from "@/components/site/security/SecurityHome";
import { RuledFaq } from "@/components/site/ledger/RuledFaq";
import { OfferBand } from "@/components/site/ledger/OfferBand";

/**
 * The homepage. Onam is Onam Security (cloud, SaaS and code security) with one AI product,
 * the AI security analyst and agentic SOC (name in src/data/ai-product.ts). Old product
 * addresses 301, see src/data/retired-pages.ts.
 *
 * Order: what Onam is (hero + layers, which name the clouds) -> Security and the AI product
 * (tabs) -> the AI product highlighted -> what they share -> FAQ -> CTA. The security
 * spotlight (attack path) lives on /platform only.
 */
export const Route = createFileRoute("/")({
  head: () =>
    seo({
      title: "Onam Security: cloud, SaaS and code security with an AI security analyst",
      description:
        `Onam Security: CSPM, CIEM, DSPM, workload, SaaS and code security on one security graph, with ${AI_PRODUCT}, the AI SOC that fixes with your approval.`,
      path: "/",
      image: "/og/home.png",
    }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <PlatformLayers />
      <ProductSuite />
      <OnamAiSpotlight />
      <OneFoundation />
      <MarketplaceStrip />
      <TrustBar />
      <RuledFaq faqs={PLATFORM_FAQ} />
      <PlatformCTA />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSONLD) }}
      />
    </SiteLayout>
  );
}

// Facts: marketing facts/product.yaml (ai_spm_live_items, ai_product_fix_step, plan wording);
// limits.yaml soc_routing_to_owner, soc_jira_servicenow_tickets, soc_undo_applied_fix (live, owner
// 12 Dec 2026). False-positive flagging has no cleared fact (soc_false_positive_flagging): not claimed.
const PLATFORM_FAQ = [
  {
    q: "What is Onam?",
    a: `Onam is Onam Security: code security, cloud security, SaaS security and AI security (AI-SPM) on one inventory and one security graph, so findings from different engines join up. On top of it, ${AI_PRODUCT}, the AI SOC that fixes with your approval, works through the findings with you and carries out the fix once you approve it.`,
  },
  {
    q: `What does ${AI_PRODUCT} do with all those alerts?`,
    a: "It works the queue: it ranks alerts by real risk (exposure, attack paths, sensitive data), identifies the owner of each finding, and cuts the list to what needs a person. For the real threats it raises a Jira or ServiceNow ticket that carries the fix steps and an AI fix prompt. It carries out a fix itself only after a person approves that exact change, and an applied fix can be undone.",
  },
  {
    q: `How do my developers fix what ${AI_PRODUCT} hands over?`,
    a: "Each ticket carries the fix steps, ready-to-run commands where the rule has them, and an AI fix prompt. A developer's own coding assistant in VS Code can pick up the ticket and draft the fix in your code. Your team reviews and merges as usual, and the next scan re-checks the resource and confirms the fix.",
  },
  {
    q: "What does AI-SPM cover?",
    a: "The AI in your estate: an AI inventory and an AI bill of materials built from the SBOMs of your container images, which S3 buckets your Amazon Bedrock knowledge bases read from, and, being verified, AI apps found in connected Google Workspace tenants. Self-hosted AI on Kubernetes is found and checked for exposure. Onam checks whether the provider guardrails are in place on your AI services and raises findings for AI agents with admin or wide write access.",
  },
  {
    q: "Which clouds, code hosts and SaaS apps does Onam connect to?",
    a: `Posture scanning covers ${CLOUDS} clouds: AWS, Microsoft Azure, Google Cloud, Oracle Cloud, Alibaba Cloud, IBM Cloud and Kubernetes. Code comes from GitHub, GitLab and Bitbucket, and SaaS security covers platforms such as Microsoft 365, Google Workspace, GitHub and Snowflake. Some features are narrower today, and the documentation says where.`,
  },
  {
    q: "How is Onam priced?",
    a: `Prices are published: cloud security at ${usd(CLOUD_PLANS[0].unitPrice)} per unit a month on the Complete plan, with CIEM and DSPM included, and SaaS security included in the plan. Code security is priced per developer. The free plan covers up to ${FREE_UNITS} units of cloud security through your cloud's APIs, with no card and no time limit.`,
  },
  {
    q: "Does Onam change anything in my cloud accounts?",
    a: `Onam Security does not. Posture scanning and discovery use read-only cloud roles, agentless workload scanning runs inside your own account, and each fix comes as a prompt for your own AI assistant. ${AI_PRODUCT} carries out a fix itself only after you approve that exact change; blocking goes through your own tools.`,
  },
];

const HOME_JSONLD = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Onam Security",
    applicationCategory: "SecurityApplication",
    applicationSubCategory: "Cloud, SaaS and code security (CNAPP)",
    operatingSystem: "Cloud (SaaS)",
    url: SITE_URL,
    description:
      `Onam Security: cloud security (CSPM, CIEM, DSPM, AI security, vulnerability and workload protection), SaaS security and code security on one security graph, with ${AI_PRODUCT}, the AI security analyst and agentic SOC that fixes with your approval.`,
    featureList: [
      "Cloud security: CSPM, CIEM, DSPM, CWPP, vulnerability management, AI security, attack paths, threat detection and compliance",
      "SaaS security (SSPM): Microsoft 365, Google Workspace, GitHub, Snowflake and more",
      "Code security: SAST, secrets, IaC, SCA with SBOM, and DAST",
      `${AI_PRODUCT}: an AI security analyst and agentic SOC that answers questions about findings, attack paths and data security, masks recognised sensitive values, identifies the owner of each finding and raises a Jira or ServiceNow ticket for it and carries out a fix after a person approves that exact change`,
    ],
    publisher: { "@type": "Organization", name: "Onam", url: SITE_URL },
  },
];

/**
 * Closing offer band (phase 2 SPEC 9). Owner decision 1: two offers only. The free-scan intent goes to Start free
 * (the band's primary); the separate audit-scan link is gone from the home page.
 */
function PlatformCTA() {
  return (
    <OfferBand
      label="Where to start"
      title="Start with a free scan of one cloud account."
      line="The free plan scans through read-only cloud roles. It installs no agent or scanner and needs no card. If you would rather see it with our team first, book a demo."
    />
  );
}
