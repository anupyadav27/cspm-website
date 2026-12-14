/**
 * Site navigation: the one source for the header menus and the footer columns (phase 2 SPEC sections 2 and 3).
 *
 * Labels and descriptions are today's (Navbar and Footer at 886dc72, and src/data/product-suite.ts) wherever the
 * item existed; new structure lines come from the SPEC and are placeholders for mkt-writer.
 *
 * Onam Agentic SOC links live in AGENTIC_SOC_URLS and nowhere else. Phase 4 (14 Dec 2026) moved them to
 * /agentic-soc/* and removed the architecture link (the page 301s to /agentic-soc).
 */
import { AI_PRODUCT } from "@/data/ai-product";
import { SECURITY_GROUPS } from "@/data/product-suite";

export type NavItem = {
  title: string;
  href: string;
  desc?: string;
  search?: Record<string, string>;
};
export type NavGroup = { heading: string; items: NavItem[] };

/** The one place for the Agentic SOC URLs (moved to /agentic-soc/* in phase 4). */
export const AGENTIC_SOC_URLS = {
  overview: "/agentic-soc",
  approvals: "/agentic-soc/approvals",
  availability: "/agentic-soc/availability",
  agents: "/docs/operations/agents",
  safety: "/docs/operations/security",
  docs: "/docs/operations/overview",
  governanceDocs: "/docs/operations/governance",
  availabilityDocs: "/docs/operations/availability",
} as const;

export const LOGIN_URL = "https://app.onamsecurity.com/ui/dashboard";

/* ---------- Header: Products (two columns, both always visible) ---------- */

export const PRODUCTS_MENU = {
  security: {
    name: "Onam Security",
    href: "/platform",
    /** SPEC 2.1 line (placeholder for mkt-writer). */
    line: "Find, rank and fix by prompt",
    groups: SECURITY_GROUPS.map((g) => ({
      heading: g.heading,
      items: g.items.map((i) => ({ title: i.title, href: i.href, desc: i.desc })),
    })) as NavGroup[],
    allLabel: "All modules",
    docs: { title: "Documentation", href: "/docs/security/overview" },
  },
  agenticSoc: {
    name: AI_PRODUCT,
    href: AGENTIC_SOC_URLS.overview,
    /** Today's stage line for the product (src/data/product-suite.ts). */
    line: "Your AI security analyst",
    status: "Live",
    items: [
      { title: "Your AI security analyst", href: AGENTIC_SOC_URLS.overview },
      { title: "Approvals & governance", href: AGENTIC_SOC_URLS.approvals },
      { title: "What's available today", href: AGENTIC_SOC_URLS.availability },
      { title: "Documentation", href: AGENTIC_SOC_URLS.docs },
    ] as NavItem[],
    demo: {
      title: `Book a demo of ${AI_PRODUCT}`,
      href: "/request-demo",
      search: { product: "agentic-soc" },
    },
  },
};

/* ---------- Header: Solutions ---------- */

const securityItem = (href: string) => {
  for (const g of SECURITY_GROUPS) for (const i of g.items) if (i.href === href) return i;
  return undefined;
};

export const SOLUTIONS_BY_NEED: NavItem[] = [
  {
    title: "Compliance and audit evidence",
    href: "/platform/compliance",
    desc: securityItem("/platform/compliance")?.desc,
  },
  {
    title: "Cloud posture and attack paths",
    href: "/platform/attack-path",
    desc: securityItem("/platform/attack-path")?.desc,
  },
  { title: "AI security", href: "/platform/ai-spm", desc: securityItem("/platform/ai-spm")?.desc },
  {
    title: "SaaS security",
    href: "/platform/saas-security",
    desc: securityItem("/platform/saas-security")?.desc,
  },
  {
    title: "Code security",
    href: "/platform/code-security",
    desc: securityItem("/platform/code-security")?.desc,
  },
];

export const SOLUTIONS_CLOUDS: NavItem[] = [
  { title: "AWS", href: "/solutions/aws", desc: "Amazon Web Services" },
  { title: "Azure", href: "/solutions/azure", desc: "Microsoft Azure" },
  { title: "Google Cloud", href: "/solutions/gcp", desc: "GCP posture & threats" },
  { title: "Oracle Cloud (OCI)", href: "/solutions/oci", desc: "OCI security" },
  { title: "Alibaba Cloud", href: "/solutions/alicloud", desc: "AliCloud coverage" },
  { title: "IBM Cloud", href: "/solutions/ibm", desc: "Enterprise workloads" },
  { title: "Kubernetes / EKS", href: "/solutions/kubernetes", desc: "Cluster hardening" },
];

export const SOLUTIONS_INDUSTRIES: NavItem[] = [
  { title: "Financial Services", href: "/solutions/financial", desc: "PCI DSS and RBI mappings" },
  { title: "Healthcare", href: "/solutions/healthcare", desc: "HIPAA-first controls" },
  { title: "Government", href: "/solutions/government", desc: "FedRAMP control mapping" },
];

export const SOLUTIONS_MENU: NavGroup[] = [
  { heading: "By need", items: SOLUTIONS_BY_NEED },
  { heading: "By cloud", items: SOLUTIONS_CLOUDS },
  { heading: "By industry", items: SOLUTIONS_INDUSTRIES },
  {
    heading: "For partners and MSSPs",
    items: [
      { title: "Partners", href: "/partners", desc: "MSPs, MSSPs, integrators and resellers" },
      { title: "All solutions", href: "/solutions" },
    ],
  },
];

/* ---------- Header: Resources and Company ---------- */

export const RESOURCES_MENU: NavGroup[] = [
  {
    heading: "Read",
    items: [
      { title: "Learn: glossary", href: "/learn", desc: "Cloud security terms, explained" },
      { title: "Blog", href: "/resources/blog", desc: "Engineering and product writing" },
      {
        title: "Scenarios",
        href: "/resources/scenarios",
        desc: "Illustrative situations, step by step",
      },
      { title: "Whitepapers", href: "/whitepapers", desc: "Architecture, methodology and trust" },
    ],
  },
  {
    heading: "Build",
    items: [
      {
        title: "Documentation",
        href: "/docs",
        desc: `Onam Security and ${AI_PRODUCT}, from first connection`,
      },
      {
        title: "Connect a cloud",
        href: "/docs/onboarding/aws",
        desc: "Onboarding guides for every cloud",
      },
      { title: "Release notes", href: "/docs/release-notes", desc: "What changed, and when" },
    ],
  },
  {
    heading: "Evaluate",
    items: [
      { title: "Compare", href: "/compare", desc: "Onam Security side by side with others" },
      {
        title: "Tools & calculators",
        href: "/tools",
        desc: "Exposure and consolidation calculators",
      },
    ],
  },
];

export const COMPANY_MENU: NavItem[] = [
  { title: "Why Onam", href: "/why-onam" },
  { title: "About", href: "/company/about", desc: "Who we are and why Onam exists" },
  { title: "Trust Center", href: "/trust", desc: "Security, data handling and what Onam stores" },
  { title: "Partners", href: "/partners", desc: "MSPs, MSSPs, integrators and resellers" },
  { title: "Careers", href: "/company/careers", desc: "Build the platform with us" },
  { title: "Contact", href: "/company/contact", desc: "Talk to the team" },
];

export type MenuKey = "products" | "solutions" | "resources" | "company";

/* ---------- Footer ---------- */

export type FooterCol = {
  title: string;
  status?: string;
  groups: { heading?: string; links: NavItem[] }[];
};

export const FOOTER_COLUMNS: FooterCol[] = [
  {
    title: "Onam Security",
    groups: [
      {
        links: [
          { title: "Cloud security", href: "/platform" },
          { title: "Pricing", href: "/pricing" },
          { title: "CNAPP", href: "/platform/cnapp" },
          { title: "CSPM", href: "/platform/cspm" },
          { title: "CIEM", href: "/platform/ciem" },
          { title: "DSPM: Data Security", href: "/platform/data-security" },
          { title: "AI Security (AI-SPM)", href: "/platform/ai-spm" },
          { title: "CWPP: Workloads", href: "/platform/cwpp" },
          { title: "Vulnerability Mgmt", href: "/platform/vulnerability" },
          { title: "Attack Path", href: "/platform/attack-path" },
          { title: "Compliance", href: "/platform/compliance" },
          { title: "SaaS & code security", href: "/platform/saas-security" },
          { title: "Code Security", href: "/platform/code-security" },
          { title: "SAST", href: "/platform/code-security/sast" },
          { title: "SCA & SBOM", href: "/platform/code-security/sca-sbom" },
          { title: "DAST", href: "/platform/code-security/dast" },
          { title: "AI Code Fix", href: "/platform/ai-code-fix" },
          { title: "All security engines", href: "/platform" },
        ],
      },
    ],
  },
  {
    title: AI_PRODUCT,
    status: "Live",
    groups: [
      {
        links: [
          { title: "Your AI security analyst", href: AGENTIC_SOC_URLS.overview },
          { title: "Agents", href: AGENTIC_SOC_URLS.agents },
          { title: "Approvals & governance", href: AGENTIC_SOC_URLS.approvals },
          { title: "Security & AI safety", href: AGENTIC_SOC_URLS.safety },
          { title: "What's available today", href: AGENTIC_SOC_URLS.availability },
          { title: "Governance docs", href: AGENTIC_SOC_URLS.governanceDocs },
          { title: "Availability docs", href: AGENTIC_SOC_URLS.availabilityDocs },
              { title: "Book a demo", href: "/request-demo", search: { product: "agentic-soc" } },
        ],
      },
    ],
  },
  {
    title: "Solutions",
    groups: [
      { links: SOLUTIONS_BY_NEED.map(({ title, href }) => ({ title, href })) },
      {
        heading: "By cloud",
        links: [
          { title: "AWS", href: "/solutions/aws" },
          { title: "Azure", href: "/solutions/azure" },
          { title: "Google Cloud", href: "/solutions/gcp" },
          { title: "Oracle Cloud", href: "/solutions/oci" },
          { title: "Alibaba Cloud", href: "/solutions/alicloud" },
          { title: "IBM Cloud", href: "/solutions/ibm" },
          { title: "Kubernetes", href: "/solutions/kubernetes" },
        ],
      },
      {
        heading: "By industry",
        links: [
          { title: "Financial services", href: "/solutions/financial" },
          { title: "Healthcare", href: "/solutions/healthcare" },
          { title: "Government", href: "/solutions/government" },
          { title: "All solutions", href: "/solutions" },
        ],
      },
    ],
  },
  {
    title: "Resources",
    groups: [
      {
        links: [
          { title: "Learn: glossary", href: "/learn" },
          { title: "Blog", href: "/resources/blog" },
          { title: "Documentation", href: "/docs" },
          { title: "Release notes", href: "/docs/release-notes" },
          { title: "Compare", href: "/compare" },
          { title: "Scenarios", href: "/resources/scenarios" },
          { title: "Tools & calculators", href: "/tools" },
          { title: "Whitepapers", href: "/whitepapers" },
          { title: "All resources", href: "/resources" },
        ],
      },
    ],
  },
  {
    title: "Company",
    groups: [
      {
        links: [
          { title: "Why Onam", href: "/why-onam" },
          { title: "About", href: "/company/about" },
          { title: "Trust Center", href: "/trust" },
          { title: "Partners", href: "/partners" },
          { title: "Careers", href: "/company/careers" },
          { title: "Contact", href: "/company/contact" },
        ],
      },
    ],
  },
];

export const FOOTER_LEGAL: NavItem[] = [
  { title: "Privacy", href: "/company/privacy" },
  { title: "Terms", href: "/company/terms" },
];

/** SPEC 3 offer-pair line (placeholder for mkt-writer). */
export const FOOTER_OFFER_LINE = "Start on the free plan, or see Onam with our team.";
