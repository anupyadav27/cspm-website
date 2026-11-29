/**
 * The illustrative AI estate drawn by `:::lensmap ai-estate` on /docs/ai-security/overview.
 *
 * Every name here is made up. Each *check* carries the
 * fact it rests on (`fact`, a key in marketing/facts/product.yaml or limits.yaml). The test
 * in ai-estate.test.ts fails if a check has no fact or a node uses a "must never appear" claim.
 *
 * Truth guards (research_notes/Product update Nov 2026/ai_security_console_validation.md):
 *  - No data link or identity is drawn on Azure or Google nodes (O1 not confirmed per type).
 *  - Self-hosted AI shows its inventory entry and exposure check; its reach is not drawn.
 *  - Reach is one hop (runs as / reads); AI is not on attack paths, so nothing is chained.
 */

export type Lens = "run" | "exposed" | "reaches";
export type Status = "found" | "ok" | "warn" | "critical";

export type EstateCheck = {
  status: Status;
  /** ≤ 5 words, shown as the badge. */
  label: string;
  /** One line on what it means. */
  meaning: string;
  fact: string;
  /** Show "Maps to: …" on finding rows. */
  mapped?: boolean;
};

export type EstateNode = {
  id: string;
  lane: "cloud" | "k8s" | "software";
  name: string;
  type: string;
  where: string;
  /** Badge under the "What's exposed" lens; absent = nothing to flag. */
  exposed?: EstateCheck;
  runsAs?: { name: string; check?: EstateCheck };
  reads?: { name: string; store: string };
  /** For software nodes: AI ingredients read from its SBOM. */
  ingredients?: string[];
  /** A sentence shown under "What it reaches" when reach is not drawn. */
  reachNote?: string;
  loophole?: boolean;
  deepLink: { question: string; href: string };
};

export const LANES: { id: EstateNode["lane"]; label: string }[] = [
  { id: "cloud", label: "Cloud AI services" },
  { id: "k8s", label: "Self-hosted on Kubernetes" },
  { id: "software", label: "In your software" },
];

export const LENSES: { id: Lens; label: string; hint: string }[] = [
  { id: "run", label: "What you run", hint: "Every AI resource the last scan found, in one inventory." },
  {
    id: "exposed",
    label: "What's exposed",
    hint: "Self-hosted AI exposed through a LoadBalancer, NodePort or Ingress with no login.",
  },
  { id: "reaches", label: "What it reaches", hint: "The identity SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts run as and, for knowledge bases, the S3 buckets they read. One hop each." },
];

export const GUARDRAIL_LINE = "Guardrail checks (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor) are not available yet.";
export const FRAMEWORKS =
  "OWASP Top 10 for LLM 2025 · NIST AI RMF · ISO/IEC 42001 · selected EU AI Act controls";

const SPM = "product.yaml capabilities.ai_spm_live_items";

export const AI_ESTATE: EstateNode[] = [
  {
    id: "support-assistant",
    lane: "cloud",
    name: "support-assistant",
    type: "Bedrock knowledge base",
    where: "AWS",
    runsAs: {
      name: "support-agent-role",
    },
    deepLink: { question: "What identity does our AI run as?", href: "/docs/ai-security/data-and-agents" },
  },
  {
    id: "churn-notebook",
    lane: "cloud",
    name: "churn-notebook",
    type: "SageMaker notebook",
    where: "AWS",
    runsAs: {
      name: "ml-exec-role",
    },
    deepLink: { question: "What identity does our AI run as?", href: "/docs/ai-security/data-and-agents" },
  },
  {
    id: "chat-prod",
    lane: "cloud",
    name: "chat-prod",
    type: "Azure OpenAI deployment",
    where: "Azure",
    deepLink: { question: "Does it cover our clouds?", href: "/docs/ai-security/coverage" },
  },
  {
    id: "pricing-model",
    lane: "cloud",
    name: "pricing-model",
    type: "Vertex AI endpoint",
    where: "Google Cloud",
    deepLink: { question: "Does it cover our clouds?", href: "/docs/ai-security/coverage" },
  },
  {
    id: "llm-gpu",
    lane: "k8s",
    name: "llm-gpu",
    type: "Ollama model server",
    where: "Kubernetes · ns ml",
    exposed: {
      status: "critical",
      label: "Exposed, no login",
      meaning: "A self-hosted model server exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it.",
      fact: `${SPM}[0]`,
    },
    reachNote: "Reach is not drawn for self-hosted AI today.",
    loophole: true,
    deepLink: { question: "Is any of our self-hosted AI exposed?", href: "/docs/ai-security/guardrails-and-exposure" },
  },
  {
    id: "vectors",
    lane: "k8s",
    name: "vectors",
    type: "Qdrant vector database",
    where: "Kubernetes",
    reachNote: "Reach is not drawn for self-hosted AI today.",
    deepLink: { question: "How does Onam find AI we didn't list?", href: "/docs/ai-security/discovery-and-bom" },
  },
  {
    id: "research",
    lane: "k8s",
    name: "research",
    type: "Jupyter notebook",
    where: "Kubernetes",
    reachNote: "Reach is not drawn for self-hosted AI today.",
    deepLink: { question: "How does Onam find AI we didn't list?", href: "/docs/ai-security/discovery-and-bom" },
  },
  {
    id: "support-api",
    lane: "software",
    name: "support-api",
    type: "Container image",
    where: "From its SBOM",
    ingredients: ["AI library", "Model SDK", "MCP SDK"],
    deepLink: { question: "Which AI software do we ship?", href: "/docs/ai-security/discovery-and-bom" },
  },
];

/** Inventory facts every node rests on under "What you run". */
export const INVENTORY_FACT: Record<EstateNode["lane"], string> = {
  cloud: "limits.yaml ai_security_aws_only",
  k8s: `${SPM}[0]`,
  software: `${SPM}[1]`,
};
