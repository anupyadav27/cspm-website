/**
 * Onam Agentic SOC (formerly Onam AI): the AI SOC that fixes, with your approval. One source of truth for the
 * product pages (/agentic-soc, /agentic-soc/approvals, /agentic-soc/availability) and the docs section
 * (/docs/operations/*, URLs kept stable).
 *
 * Owner decision 17 Nov 2026: "Onam AIOps" is renamed "Onam AI" and serves Onam Security
 * only. Estate, FinOps and DRM are retired, so the FinOps, DR and Architecture agents and every
 * cost and recovery claim are gone. The Asset agent stays (AIOps PR #18): it answers asset
 * questions from Onam Security's own inventory. What Onam AI does: answers
 * questions about findings, attack paths and data security, with sensitive values masked
 * in its answers; suggests fixes; never changes a customer's cloud without approval.
 *
 * SOURCES (read-only, 2026-10-05): "agentic ai platform" repo — README, docs/03 (agents,
 *   levels, permissions, orchestrator), 04 (UX), 05 (block architecture), 08 (security),
 *   09 (governance), 10 (approval model), 11 (MVP), 12 (roadmap), 15 (use cases); agents/*.yaml.
 *
 * Owner ruling 12 Dec 2026 (facts: product.yaml ai_product_fix_step; limits.yaml
 * ops_agents_available_today, ops_no_change_execution, soc_undo_applied_fix,
 * soc_routing_to_owner, soc_jira_servicenow_tickets): Onam Agentic SOC is LIVE. Agents for
 * assets, security, compliance and data (no count on the site, owner decision 14 Dec 2026); it carries out a fix after a person approves that exact
 * change; undo, routing to the owner and Jira/ServiceNow tickets are live. Containment and
 * runtime response through EDR are planned. Auto-run of safe fixes is off by default.
 *
 * STATUS KEYS (the keys are internal; only the labels render):
 *   - "available"   = in Onam Security today, for every customer. Only the AI Assistant.
 *   - "early"       = live in Onam Agentic SOC (label "Live"). The key name is historical.
 *   - "development" = built or specified, not offered yet.
 *   - "roadmap"     = planned, not offered (label "Planned"). Includes containment and EDR.
 *   No counts of skills/tools/tests appear: none is cleared.
 */

export type OpsStatus = "available" | "early" | "development" | "roadmap";

export const OPS_STATUS: Record<
  OpsStatus,
  { label: string; meaning: string; fg: string; bg: string; border: string }
> = {
  available: {
    label: "Available",
    meaning: "In Onam Security today, for every customer.",
    fg: "#17703A",
    bg: "#E7F2EA",
    border: "#7FD09B",
  },
  early: {
    label: "Live",
    meaning:
      "Live in Onam Agentic SOC. It investigates, identifies the owner and raises a Jira or ServiceNow ticket, and carries out a fix only after a person approves that exact change.",
    fg: "#084A50",
    bg: "#E3EFEE",
    border: "#7CC7C4",
  },
  development: {
    label: "In development",
    meaning: "Built or specified; its data feed or enablement is not in place yet.",
    fg: "#8A5A00",
    bg: "#F7EEDB",
    border: "#E2B85C",
  },
  roadmap: {
    label: "Planned",
    meaning: "Designed, not offered yet. No date is promised.",
    fg: "#45494C",
    bg: "#EEEBE4",
    border: "#D9D5CC",
  },
};

/* The product name lives in one place: AI_PRODUCT in ./ai-product (OPS_PRODUCT was removed 12 Dec 2026). */

export type OpsAgent = {
  id: string;
  slug: string;
  name: string;
  level: "L1" | "L2" | "L3";
  levelName: string;
  authority: string;
  color: string;
  status: OpsStatus;
  statusNote: string;
  question: string;
  purpose: string;
  does: string[];
  skills: string[];
  tools: string[];
  never: string[];
  limits: string;
};

/** Level semantics — docs/03 §4. */
export const OPS_LEVELS: {
  level: string;
  name: string;
  reads: string;
  writes: string;
  approval: string;
}[] = [
  {
    level: "L1",
    name: "Investigator",
    reads: "Any Onam Security data it is granted",
    writes: "Its own investigation notes",
    approval: "None: it cannot change anything",
  },
  {
    level: "L2",
    name: "Proposer",
    reads: "Any Onam Security data it is granted",
    writes: "Change proposals only",
    approval: "Every proposal needs a human decision before anything is applied",
  },
  {
    level: "L3",
    name: "Actor",
    reads: "Any Onam Security data it is granted",
    writes: "The customer cloud, scoped to one approved change",
    approval: "Mandatory, per action. Starts only from an approval record",
  },
  {
    level: "L4",
    name: "Coordinator",
    reads: "No security data at all",
    writes: "Nothing",
    approval: "Routes work; never answers or acts itself",
  },
];

export const OPS_AGENTS: OpsAgent[] = [
  {
    id: "asset_agent",
    slug: "asset-agent",
    name: "Asset Agent",
    level: "L1",
    levelName: "Investigator",
    authority: "Read and recommend",
    color: "#084A50",
    status: "early",
    statusNote: "Live. Reads the Onam Security inventory.",
    question: "What do we have, how is it connected, and what is a crown jewel?",
    purpose:
      "Answers asset questions from Onam Security's own inventory: what exists, how it is connected, what depends on what (the blast radius of a change), which assets are crown jewels, and who owns them, never by re-scanning.",
    does: [
      "Finds and summarises assets by cloud, account, region, type, environment and criticality",
      "Maps relationships and dependencies between resources, for the blast radius of a finding or a fix",
      "Identifies crown-jewel assets and classifies assets",
      "Attributes ownership from tags and records, stating the source and confidence, or saying the owner is unattributed",
    ],
    skills: [
      "discover_assets",
      "inventory_summary",
      "map_relationships",
      "resolve_ownership",
      "classify_asset",
      "analyze_dependencies",
    ],
    tools: ["inventory.query", "inventory.graph_traverse", "inventory.resolve_identity", "cloud.resource.read"],
    never: [
      "Re-scan your cloud to answer a question",
      "Change anything",
      "Guess an identity mapping it cannot resolve",
    ],
    limits:
      "Answers reflect the last completed scan; a resource created after it is not visible until the next one.",
  },
  {
    id: "security_agent",
    slug: "security-agent",
    name: "Security Agent",
    level: "L1",
    levelName: "Investigator",
    authority: "Read and recommend",
    color: "#084A50",
    status: "early",
    statusNote: "Live. Reads findings, exposure and attack paths from Onam Security.",
    question: "What is exposed, how can it be reached, and how bad is it?",
    purpose:
      "Determines what is exposed, how it can be reached, how bad that is and what should be done, always over Onam Security findings and inventory.",
    does: [
      "Queries and triages findings across the Onam Security engines",
      "Explains exposure, identity and network risk for a set of assets",
      "Ranks risk and suggests a fix, which it hands to the Automation Planner",
      "Explains an attack path to a crown-jewel asset in plain language",
    ],
    skills: [
      "query_findings",
      "find_public_exposure",
      "analyze_attack_path",
      "analyze_security_group",
      "analyze_iam_permission",
      "analyze_vulnerabilities",
      "assess_posture",
      "calculate_risk",
      "recommend_remediation",
    ],
    tools: [
      "inventory.query",
      "inventory.graph_traverse",
      "engine.risk",
      "engine.policy",
      "cloud.findings.read",
      "cloud.config.read",
      "cloud.identity.read",
      "cloud.audit.read",
    ],
    never: ["Apply a fix itself (the Automation step does that, after approval)", "Probe your network itself", "Report a finding it cannot cite"],
    limits:
      "Exposure is as the engines computed it at the last scan; a rule changed since then is not reflected.",
  },
  {
    id: "compliance_agent",
    slug: "compliance-agent",
    name: "Compliance Agent",
    level: "L1",
    levelName: "Investigator",
    authority: "Read and recommend",
    color: "#084A50",
    status: "early",
    statusNote: "Live. Reads Onam Security's compliance results.",
    question: "Which controls hold, which do not, and where is the evidence?",
    purpose:
      "States which controls hold and which do not, and produces evidence an auditor can follow: dated, retained and re-derivable.",
    does: [
      "Assesses posture against a framework and maps controls to policies",
      "Validates one control across your cloud accounts",
      "Collects dated evidence and assembles an audit package",
    ],
    skills: [
      "assess_compliance_posture",
      "map_control_to_policy",
      "collect_evidence",
      "validate_control",
      "prepare_audit_package",
    ],
    tools: [
      "inventory.query",
      "engine.compliance",
      "engine.policy",
      "evidence.store",
      "cloud.config.read",
      "cloud.audit.read",
    ],
    never: [
      "Mark a control as passing without evidence",
      "Report a framework it does not cover as compliant",
    ],
    limits:
      "Control status is as the compliance engine evaluated it at its last run; a framework not in the rule library is reported as not covered.",
  },
  {
    id: "data_agent",
    slug: "data-agent",
    name: "Data Agent",
    level: "L1",
    levelName: "Investigator",
    authority: "Read and recommend",
    color: "#0B5C63",
    status: "early",
    statusNote: "Live. Reads data classification and exposure from Onam Security.",
    question: "What data is where, how sensitive is it, and who can reach it?",
    purpose:
      "Says what data exists where, how sensitive it is, who can reach it and where it flows: classifications, counts and locations, never the values.",
    does: [
      "Finds sensitive data stores and their classification",
      "Analyses who and what can reach a data store",
      "Traces where regulated data flows",
    ],
    skills: [
      "discover_sensitive_data",
      "classify_data",
      "analyze_data_exposure",
      "trace_data_flow",
      "assess_data_risk",
    ],
    tools: [
      "inventory.query",
      "inventory.graph_traverse",
      "engine.datasec",
      "engine.risk",
      "cloud.identity.read",
    ],
    never: ["Read the content of your data", "Report an unscanned store as clean"],
    limits: "Sees classifications and counts from the data security scans only, never content.",
  },
  {
    id: "automation_planner",
    slug: "automation-agent",
    name: "Automation step: planner",
    level: "L2",
    levelName: "Proposer",
    authority: "Propose",
    color: "#084A50",
    status: "early",
    statusNote: "Live. Drafts the exact change and how to undo it, for a person to approve.",
    question: "How exactly should this be changed, and how do we undo it?",
    purpose:
      "Turns an accepted recommendation into a precise, reversible change proposal: the exact change, its rollback, its blast radius and a dry run, writing nothing outside the proposal.",
    does: [
      "Builds the exact change artifact and its rollback artifact",
      "Assesses blast radius from recorded dependencies and recent activity",
      "Simulates the change with no side effect",
      "Raises the proposal to the approval queue",
    ],
    skills: [
      "generate_remediation_plan",
      "build_change_artifact",
      "build_rollback_artifact",
      "assess_blast_radius",
      "simulate_change",
    ],
    tools: [
      "inventory.query",
      "inventory.graph_traverse",
      "engine.policy",
      "cloud.config.read",
      "cloud.audit.read",
      "cloud.change.plan",
    ],
    never: ["Apply a change", "Approve anything: agents cannot hold approval authority"],
    limits:
      "Blast radius comes from recorded dependencies and recent activity and may miss traffic the platform does not observe.",
  },
  {
    id: "automation_actor",
    slug: "automation-agent",
    name: "Automation step: actor",
    level: "L3",
    levelName: "Actor",
    authority: "Execute an approved change",
    color: "#084A50",
    status: "early",
    statusNote: "Live. Carries out a fix only after a person approves that exact change; auto-run of safe fixes is off by default.",
    question: "Apply exactly what was approved, check it worked, undo it if not.",
    purpose:
      "Carries out only the change a person approved. Every change carries its undo plan, shown before you approve.",
    does: [
      "Re-reads the target and aborts if it changed since approval",
      "Applies the approved change, nothing wider",
      "Every change carries its undo plan, shown before you approve",
      "Stores the before state, the commands and the after state as evidence",
    ],
    skills: ["execute_change", "validate_change", "rollback_change", "produce_execution_evidence"],
    tools: [
      "cloud.*.write (scoped, one hour)",
      "cloud.change.plan",
      "evidence.store",
    ],
    never: [
      "Start from chat: only from an approval record",
      "Widen a change beyond the approved artifact",
      "Continue past a failed validation",
    ],
    limits:
      "Runs only the change you approved. Every change carries its undo plan, shown before you approve. Auto-run of safe fixes is off by default. Emergency containment and runtime response through EDR are planned.",
  },
];

/** The agents plus the Automation step that drafts and carries out an approved fix. */
export const OPS_AGENT_ROLES = ["Asset", "Security", "Compliance", "Data", "Automation"] as const;

export type OpsFeature = { name: string; status: OpsStatus; detail: string };

export const OPS_FEATURES: OpsFeature[] = [
  {
    name: "AI Assistant in Onam Security",
    status: "available",
    detail:
      "Ask questions about your posture in plain language; it queries your findings and cites them. Read-only. Part of Onam Security.",
  },
  {
    name: "Workspace",
    status: "early",
    detail:
      "Ask Onam Agentic SOC in plain language, each reply attributed to the agent that produced it, with a context panel for evidence, tasks and proposed fixes.",
  },
  {
    name: "Visible plans",
    status: "early",
    detail:
      "A multi-step question becomes a plan you can see (which agent, which skill, in which order) before and while it runs.",
  },
  {
    name: "Agents for assets, security, compliance and data",
    status: "early",
    detail: "Assets, crown jewels, findings, exposure, attack paths, controls and sensitive data, answered over the Onam Security inventory and findings, on AWS first.",
  },
  {
    name: "Sensitive values masked",
    status: "early",
    detail:
      "Answers name the resource and the finding; it masks recognised sensitive values (personal data, card numbers, ID numbers, keys and passwords) before an answer is shown.",
  },
  {
    name: "Every answer cites its evidence",
    status: "early",
    detail: "Each number cites the skill, tool, query, rows and scan time that produced it.",
  },
  {
    name: "Approval centre",
    status: "early",
    detail:
      "One queue for every proposed change, diff first, with the undo plan and blast radius shown before the decision.",
  },
  {
    name: "Activity and audit trail",
    status: "early",
    detail:
      "Every turn, tool call, decision and approval recorded append-only, with a hash-chain check that nothing was edited.",
  },
  {
    name: "Reports",
    status: "early",
    detail: "A conversation or task exported with its evidence preserved.",
  },
  {
    name: "Automatic fixes off by default",
    status: "early",
    detail:
      "Every fix waits for a person, and auto-run of safe fixes is off by default.",
  },
  {
    name: "Fix carried out after your approval",
    status: "early",
    detail:
      "The Automation step runs only the exact change a person approved. Every change carries its undo plan, shown before you approve. Auto-run of safe fixes is off by default.",
  },
  {
    name: "Undo plan for every change",
    status: "early",
    detail: "Every change carries its undo plan, shown before you approve.",
  },
  {
    name: "Routing to the owner",
    status: "early",
    detail: "Each finding goes to the person or team that owns the resource.",
  },
  {
    name: "Jira and ServiceNow tickets",
    status: "early",
    detail: "Raises a Jira or ServiceNow ticket that carries the finding, its evidence and the fix.",
  },
  {
    name: "Pre-built workflows",
    status: "development",
    detail:
      "Multi-step procedures such as audit preparation and exposure remediation, with approval steps built in.",
  },
  {
    name: "Emergency containment and runtime response through EDR",
    status: "roadmap",
    detail: "Planned. Blocking today goes through your own tools.",
  },
  {
    name: "Azure, Google Cloud and Kubernetes actions",
    status: "roadmap",
    detail: "AWS first; the design keeps provider specifics inside tools so agents do not change.",
  },
  {
    name: "Event triggers and a workflow builder",
    status: "roadmap",
    detail:
      "Start investigations from events; compose workflows that cannot publish an execute step without an approval step.",
  },
  {
    name: "Customer-authored agents",
    status: "roadmap",
    detail: "Planned: build and use your own agents. Not available yet.",
  },
];

export type OpsUseCase = {
  title: string;
  ask: string;
  agents: string;
  outcome: string;
  approval: string;
  status: OpsStatus;
};

/** From docs/15, re-stated for customers; status reflects what a customer can run today. */
export const OPS_USE_CASES: OpsUseCase[] = [
  {
    title: "Find internet-exposed critical assets",
    ask: "Show me critical production assets reachable from the internet.",
    agents: "Asset → Security",
    outcome:
      "A table of assets with exposure type and severity, with evidence on every row.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Triage a new critical finding",
    ask: "Is this finding real, and what does it actually reach?",
    agents: "Security → Asset",
    outcome:
      "The finding in context: the resource, what depends on it (its blast radius), the attack paths it sits on and a proposed fix.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Identify excessive IAM permissions",
    ask: "Which identities have far more access than they use?",
    agents: "Security",
    outcome:
      "Identities ranked by unused privilege, each with the policy and finding that shows it.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Review a newly connected cloud account",
    ask: "We just connected this account. What should I worry about first?",
    agents: "Asset → Security",
    outcome: "An inventory summary, the crown jewels and the highest-risk findings for the new account, ready to export as a report.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Prepare compliance evidence for an audit",
    ask: "Prove control 8.2 held all quarter.",
    agents: "Compliance → Data → Security",
    outcome: "Control status with dated evidence assembled into an audit package.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Find sensitive data exposed publicly",
    ask: "Which public buckets hold regulated data?",
    agents: "Data → Security",
    outcome: "Data stores by classification and exposure, without ever reading the data itself.",
    approval: "None: read only",
    status: "early",
  },
  {
    title: "Create a remediation plan",
    ask: "Plan the fix for SSH open to the internet on these instances.",
    agents: "Security → Automation planner",
    outcome:
      "An exact change, its rollback, its blast radius and a dry run, waiting in the approval queue.",
    approval: "A human decides",
    status: "early",
  },
  {
    title: "Execute an approved security remediation",
    ask: "Apply the approved change to the production security group.",
    agents: "Automation actor",
    outcome:
      "Only the approved change runs. Every change carries its undo plan, shown before you approve.",
    approval: "Required: a person approves that exact change",
    status: "early",
  },
];

/** docs/03 §8.3 — risk classes, assigned by policy, never by the agent. */
export const OPS_RISK_CLASSES: {
  cls: string;
  approval: string;
  examples: string;
  color: string;
}[] = [
  {
    cls: "Low",
    approval: "None for reads and analysis; a change such as adding a tag still waits for approval while auto-run is off (the default)",
    examples: "Any read or analysis; adding a tag; enabling a log",
    color: "#17703A",
  },
  {
    cls: "Medium",
    approval: "One approver",
    examples: "Resizing a non-production instance; encrypting a new bucket",
    color: "#8A5A00",
  },
  {
    cls: "High",
    approval: "One approver plus a dry run",
    examples: "Narrowing a production security group; changing a production IAM policy",
    color: "#B93815",
  },
  {
    cls: "Critical",
    approval: "Two distinct approvers, one an organisation admin; dry run; change window",
    examples: "Deleting a production database; changing an organisation-level policy",
    color: "#B42318",
  },
];

/** docs/01 §3.1 — design commitments, stated as such. */
export const OPS_COMMITMENTS: string[] = [
  "Every fix waits for a person to approve that exact change; auto-run of safe fixes is off by default.",
  "No data derived from another customer, ever: not in a query, a cache, a prompt, a memory or a log line.",
  "No answer it cannot ground in a tool call. “Unable to verify” is a designed answer, not an error.",
  "No agent can widen its own permissions, call an unregistered tool or use a model that is not approved.",
  "No workflow continues past a failed validation step.",
];
