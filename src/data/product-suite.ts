import { Bot, type LucideIcon } from "@/components/site/icons";
import { PRODUCTS, type ProductSummary } from "@/data/products";
import { OPS_STATUS, type OpsStatus } from "@/data/operations";
import { AI_PRODUCT } from "@/data/ai-product";

/**
 * What a buyer navigates: Onam Security, and Onam AI — its AI security analyst.
 * One source for the Products menu, the homepage product section and the footer, so the
 * menu and the page cannot list different modules.
 *
 * Owner decision 17 Nov 2026: Estate, FinOps and DRM are retired; "Onam AIOps" is now
 * "Onam AI" and serves Onam Security only. Onam AI statuses come from OPS_AGENTS /
 * OPS_FEATURES (src/data/operations.ts) — never upgrade one here.
 */

export type SuiteKey = ProductSummary["key"] | "aiops";

export type SuiteModule = {
  title: string;
  href: string;
  desc: string;
  /** Onam AI only: shown as a status chip so roadmap items never read as shipped. */
  status?: OpsStatus;
};

export type SuiteGroup = { heading: string; items: SuiteModule[] };

export type SuiteProduct = {
  key: SuiteKey;
  name: string;
  /** Tab label in the menu. */
  short: string;
  /** Lifecycle stage, shown above the name. */
  stage: string;
  href: string;
  icon: LucideIcon;
  color: string;
  question: string;
  blurb: string;
  /** Reviewed product illustration — see IMAGE-REVIEW-CHECKLIST.md. */
  image: string;
  imageAlt: string;
  /** Provenance shown on the picture: "Real console, …" for a capture, "Drawing, sample data" for a drawing. */
  imageLabel: string;
  /** Callouts pinned to the picture (layout option 2): x and y in percent of the image, placed on margins and gaps
   *  so a marker hides no data; wording traced from the picture or its alt text, never a count. */
  imageCallouts?: { x: number; y: number; label: string }[];
  docs: string;
  badge?: string;
  groups: SuiteGroup[];
  /** The AI analyst that works on this product, and its honest status. */
  agent?: { name: string; href: string; status: OpsStatus };
};

const p = (k: ProductSummary["key"]) => PRODUCTS.find((x) => x.key === k)!;

export const SECURITY_GROUPS: SuiteGroup[] = [
  {
    heading: "Posture & Identity",
    items: [
      { title: "CNAPP", href: "/platform/cnapp", desc: "One posture score from real findings" },
      { title: "CSPM", href: "/platform/cspm", desc: "Misconfigurations across all clouds" },
      { title: "CIEM", href: "/platform/ciem", desc: "Effective permissions & escalation paths" },
      { title: "IAM Security", href: "/platform/iam", desc: "MFA, keys and policy hygiene" },
      {
        title: "Asset Inventory",
        href: "/platform/inventory",
        desc: "The cloud services you run, one list",
      },
    ],
  },
  {
    heading: "Threat & Attack",
    items: [
      {
        title: "Attack Path",
        href: "/platform/attack-path",
        desc: "Routes to crown jewels, choke points",
      },
      {
        title: "Threats: Detection",
        href: "/platform/cdr",
        desc: "L1/L2/L3 behavioral threat detection",
      },
      {
        title: "Threat Detection",
        href: "/platform/threat-detection",
        desc: "MITRE ATT&CK–mapped attack chains",
      },
      {
        title: "Risk Quantification",
        href: "/platform/risk",
        desc: "FAIR-style loss estimate per finding",
      },
      {
        title: "Network Security",
        href: "/platform/network-security",
        desc: "Layered topology analysis",
      },
      {
        title: "API Security",
        href: "/platform/api-security",
        desc: "Shadow APIs, auth gaps, WAF coverage",
      },
    ],
  },
  {
    heading: "Data Security (DSPM)",
    items: [
      {
        title: "DSPM overview",
        href: "/platform/data-security",
        desc: "Sensitive data, who reaches it, where it flows",
      },
      {
        title: "Database Security",
        href: "/platform/database-security",
        desc: "Managed DBs + CIS engine benchmarks",
      },
      {
        title: "Encryption & Keys",
        href: "/platform/encryption",
        desc: "KMS keys, rotation, and key-policy reach",
      },
    ],
  },
  {
    heading: "Workloads & Code",
    items: [
      {
        title: "CWPP: Workloads",
        href: "/platform/cwpp",
        desc: "VMs, containers, serverless, hosts",
      },
      {
        title: "Agentless Scanning",
        href: "/platform/agentless",
        desc: "Snapshot scanning inside your account",
      },
      {
        title: "Container Security",
        href: "/platform/container-security",
        desc: "EKS, ECS, and image scanning",
      },
      {
        title: "Vulnerability Mgmt",
        href: "/platform/vulnerability",
        desc: "CVEs in context, not just CVSS",
      },
      { title: "Code Security", href: "/platform/code-security", desc: "SAST, DAST, SCA, IaC" },
      { title: "AI Code Fix by prompt", href: "/platform/ai-code-fix", desc: "A fix prompt for your own AI" },
    ],
  },
  {
    heading: "AI Security (AI-SPM)",
    items: [
      {
        title: "AI-SPM overview",
        href: "/platform/ai-spm",
        desc: "Your AI on AWS, Azure, Google Cloud and Kubernetes",
      },
      {
        title: "AI Inventory & AI-BOM",
        href: "/platform/ai-spm/inventory",
        desc: "Managed AI and the AI software you ship",
      },
      {
        title: "AI in SaaS",
        href: "/platform/ai-spm/ai-in-saas",
        desc: "Google Workspace AI apps (being verified)",
      },
      {
        title: "Self-hosted AI",
        href: "/platform/ai-spm/self-hosted",
        desc: "Model servers on Kubernetes, open or not",
      },
      {
        title: "AI Identities & Data",
        href: "/platform/ai-spm/agents",
        desc: "What your AI can reach: identity and data",
      },
    ],
  },
  {
    heading: "SaaS & Governance",
    items: [
      {
        title: "SaaS Security (SSPM)",
        href: "/platform/saas-security",
        desc: "M365, Workspace, GitHub, Snowflake",
      },
      {
        title: "AI Assistant",
        href: "/platform/ai-assistant",
        desc: "Ask your posture in plain language",
      },
      {
        title: "Remediation",
        href: "/platform/remediation",
        desc: "Fix guidance and an AI fix prompt",
      },
      {
        title: "Compliance",
        href: "/platform/compliance",
        desc: "Audit evidence per control",
      },
      {
        title: "Technology Engine",
        href: "/platform/technology",
        desc: "CIS benchmarks, runtime discovery",
      },
    ],
  },
];

export const AIOPS_COLOR = "#084A50";

export const SUITE: SuiteProduct[] = [
  {
    ...pick("security"),
    short: "Security",
    stage: "Cloud · SaaS · Code",
    // Round 3 (copy rule): the CNAPP capture showed finding and area counts; this capture shows scores only.
    image: "/screens/compliance/compliance-heatmap-grid.webp",
    imageAlt:
      "The compliance heatmap in the Onam console: a score per framework and per connected account from the latest scan, with cloud, code and Kubernetes accounts side by side.",
    imageLabel:
      "Real console, Onam's internal test workspace, captured 26 Nov 2026. Account and tenant IDs redacted.",
    imageCallouts: [
      { x: 2, y: 28, label: "A score per framework" },
      { x: 95.5, y: 17, label: "Cloud, code and Kubernetes accounts side by side" },
      { x: 95.5, y: 28, label: "Select a cell to see its controls" },
    ],
    docs: "/docs/security/overview",
    groups: SECURITY_GROUPS,
    agent: {
      name: AI_PRODUCT,
      href: "/agentic-soc",
      status: "early",
    },
  },
  {
    // Key stays "aiops" so demo-form leads and ?product= links keep their value; the
    // name a visitor sees is AI_PRODUCT (src/data/ai-product.ts).
    key: "aiops",
    name: AI_PRODUCT,
    short: AI_PRODUCT,
    stage: "Your AI security analyst",
    href: "/agentic-soc",
    icon: Bot,
    color: AIOPS_COLOR,
    badge: OPS_STATUS.early.label,
    question: "Can I ask my security data a question and get an answer I can check?",
    blurb:
      "Your AI security analyst and agentic SOC for Onam Security. Ask about findings, attack paths and data security; every answer cites its evidence and masks recognised sensitive values. It carries out a fix only after a person approves that exact change.",
    image: "/images/products/onam-ai.svg",
    imageAlt:
      `Drawing of ${AI_PRODUCT}'s proposed fixes: each fix, the evidence behind it, and whether a person approved it.`,
    imageLabel: "Illustration, sample data",
    imageCallouts: [
      { x: 5, y: 24.8, label: "Each proposed fix" },
      { x: 61.5, y: 24.8, label: "The evidence behind it" },
      { x: 92.5, y: 32.4, label: "Waits for a person to approve" },
    ],
    docs: "/docs/operations/overview",
    groups: [
      {
        heading: "Ask",
        items: [
          {
            title: "Assets & blast radius",
            href: "/agentic-soc#agents",
            desc: "What you run, how it connects, which assets are crown jewels",
            status: "early",
          },
          {
            title: "Findings & exposure",
            href: "/agentic-soc#agents",
            desc: "What is exposed, how it is reached, how bad it is",
            status: "early",
          },
          {
            title: "Attack paths",
            href: "/agentic-soc#use-cases",
            desc: "A route to a crown-jewel asset, in plain language",
            status: "early",
          },
          {
            title: "Data security",
            href: "/agentic-soc#agents",
            desc: "What data is where, and who can reach it",
            status: "early",
          },
          {
            title: "Compliance evidence",
            href: "/agentic-soc#agents",
            desc: "Which controls hold, and where the evidence is",
            status: "early",
          },
        ],
      },
      {
        heading: "How people stay in control",
        items: [
          {
            title: "Workspace",
            href: "/agentic-soc#workspace",
            desc: "Ask in plain language; see the plan before it runs",
            status: "early",
          },
          {
            title: "Suggested fixes & approvals",
            href: "/agentic-soc/approvals",
            desc: "Every proposed change waits for a person",
            status: "early",
          },
          {
            title: "Audit trail and approval",
            href: "/agentic-soc#evidence",
            desc: "Every step recorded; every fix waits for a person",
            status: "early",
          },
        ],
      },
    ],
  },
];

function pick(k: ProductSummary["key"]) {
  const x = p(k);
  return {
    key: x.key,
    name: x.name,
    href: x.href,
    icon: x.icon,
    color: x.color,
    question: x.question,
    blurb: x.blurb,
  };
}

export const getSuite = (k: SuiteKey) => SUITE.find((s) => s.key === k)!;
