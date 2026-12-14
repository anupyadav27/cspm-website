import type { DocArticle } from "./types";
import {
  OPS_AGENTS,
  OPS_FEATURES,
  OPS_RISK_CLASSES,
  OPS_STATUS,
  OPS_USE_CASES,
  type OpsAgent,
} from "../operations";
import { AI_PRODUCT } from "../ai-product";

/**
 * Docs for Onam Agentic SOC (formerly Onam AI; before that "Onam AIOps"), your AI security analyst
 * and agentic SOC for Onam Security. URLs stay /docs/operations/*. Agent articles are generated from
 * src/data/operations.ts so the docs and the product page cannot disagree about an agent's
 * status or limits. Honesty rules are in the header of that file.
 *
 * Copy rule (owner, 13 Dec 2026; Release 2 copy-rule pass): these pages describe what each
 * capability does for you and the controls you see, not internals (no tool names, agent levels,
 * gateways or architecture), no counts and no hosting region.
 */

const label = (s: keyof typeof OPS_STATUS) => OPS_STATUS[s].label;

const AGENT_DOC_SLUGS = [
  "asset-agent",
  "security-agent",
  "compliance-agent",
  "data-agent",
  "automation-agent",
] as const;

function agentSection(a: OpsAgent): string {
  return `
## ${a.name}

**Status: ${label(a.status)}.** ${a.statusNote}

| | |
|---|---|
| Authority | ${a.authority} |
| Answers | ${a.question} |

${a.purpose}

### What it does

${a.does.map((d) => `- ${d}`).join("\n")}

### What it must never do

${a.never.map((n) => `- ${n}`).join("\n")}

### Known limits

${a.limits}
`;
}

function agentArticle(slug: (typeof AGENT_DOC_SLUGS)[number]): DocArticle {
  const agents = OPS_AGENTS.filter((a) => a.slug === slug);
  const first = agents[0];
  const title = slug === "automation-agent" ? "Automation step" : first.name;
  const intro =
    slug === "automation-agent"
      ? "The Automation step works in two modes: a planner that turns a recommendation into a reversible change proposal, and an actor that carries out the fix only from an approval."
      : `The ${first.name}: ${first.question.charAt(0).toLowerCase()}${first.question.slice(1)}`;
  return {
    slug: `operations/agents/${slug}`,
    title,
    breadcrumb: `${AI_PRODUCT} / Agents / ${title}`,
    body: `
${intro}

Every agent in ${AI_PRODUCT} has a declared job, a fixed scope and documented limits, and is reviewed for scope, security and answer quality before it can be enabled. See [how agents work](/docs/operations/concepts) and the [full roster](/docs/operations/agents).
${agents.map(agentSection).join("\n---\n")}
> Status labels mean exactly what [Availability](/docs/operations/availability) says. Nothing marked “Planned” is offered today.
`,
  };
}

export const articles: DocArticle[] = [
  {
    slug: "operations/overview",
    title: `${AI_PRODUCT} overview`,
    breadcrumb: `${AI_PRODUCT} / Overview`,
    body: `
${AI_PRODUCT} (formerly Onam AI) is your AI security analyst and agentic SOC for Onam Security: the AI SOC that fixes, with your approval. Ask about your findings, attack paths and data security in plain language; it answers from your own Onam Security data; every answer cites its evidence, and it masks recognised sensitive values. It identifies the owner of each finding and raises a Jira or ServiceNow ticket for it, and carries out the fix in your AWS account once a named person approves it. Every change carries its undo plan, shown before you approve.

> **Status: Live.** ${AI_PRODUCT} works over the Onam Security inventory and findings, starting with AWS. Agents for assets, security, compliance and data work today. Auto-run of safe fixes is off by default; emergency containment and runtime response through EDR are planned. See [Availability](/docs/operations/availability) for every capability’s status.

## What it does for you

A real security question usually spans several views (posture, identity, network, data security, attack paths), and today someone joins the answers by hand. ${AI_PRODUCT} joins them for you, on top of what Onam Security already knows about your cloud:

- **A visible plan**: your question becomes a plan you can read, and stop, before it runs.
- **Specialised agents** for assets, security, compliance and data, each with a declared job and limits, plus the **Automation step** that drafts and carries out an approved fix.
- **Evidence** on every claim: the data and scan behind each number, one click away.
- **Masking**: answers name the resource and the finding; recognised sensitive values (personal data, card numbers, ID numbers, keys and passwords) are masked before an answer is shown.
- **Fixes carried out after approval**: the exact change for a finding, applied once a person approves it. Every change carries its undo plan, shown before you approve.
- **Routing and tickets**: each finding goes to the team that owns it, with a Jira or ServiceNow ticket.
- An **approval centre** where every proposed change is decided by a named person, diff first.
- An **audit trail** of every question, decision, approval and change, which cannot be edited without detection.

## What it is not

- **Not a chatbot.** A chatbot answers. This plans, investigates, proposes and records.
- **Not unsupervised.** Every change to a customer cloud waits for a human approval. No setting removes it.
- **Not a second scanner.** Agents reason over the data Onam Security already resolved, so your cloud is not scanned twice.

## How it relates to the AI Assistant

The [AI Assistant](/platform/ai-assistant) inside Onam Security is available to every customer today: ask questions about your findings and get cited answers. ${AI_PRODUCT} goes further: plans, tasks, approved fixes, routing, tickets and an audit trail across specialised agents.

## Read next

- [Concepts](/docs/operations/concepts): agents, tasks, approvals and evidence
- [The workspace](/docs/operations/workspace)
- [The agents](/docs/operations/agents)
- [Governance and approvals](/docs/operations/governance)
- [Security and safety](/docs/operations/security)
`,
  },
  {
    slug: "operations/availability",
    title: "Availability and status",
    breadcrumb: `${AI_PRODUCT} / Availability`,
    body: `
What in ${AI_PRODUCT} is live today and what is still planned, stated plainly, capability by capability.

## What the labels mean

| Label | Meaning |
|---|---|
${(["available", "early", "development", "roadmap"] as const).map((s) => `| **${label(s)}** | ${OPS_STATUS[s].meaning} |`).join("\n")}

## Capabilities

| Capability | Status | Detail |
|---|---|---|
${OPS_FEATURES.map((f) => `| ${f.name} | ${label(f.status)} | ${f.detail} |`).join("\n")}

## Agents

| Agent | Status | Note |
|---|---|---|
${OPS_AGENTS.map((a) => `| [${a.name}](/docs/operations/agents/${a.slug}) | ${label(a.status)} | ${a.statusNote} |`).join("\n")}

## Use cases

| Use case | Agents | Status |
|---|---|---|
${OPS_USE_CASES.map((u) => `| ${u.title} | ${u.agents} | ${label(u.status)} |`).join("\n")}

## Getting started

Onam connects the agents to your Onam Security data and agrees the setup with you. [Book a demo](/request-demo).

> Onam Agentic SOC runs only the change you approved. Every change carries its undo plan, shown before you approve. Every change needs a person’s approval of that exact change. Auto-run of safe fixes is off by default.
`,
  },
  {
    slug: "operations/concepts",
    title: "Concepts: agents, tasks, approvals and evidence",
    breadcrumb: `${AI_PRODUCT} / Concepts`,
    body: `
The words ${AI_PRODUCT} uses, each with one meaning, so you always know what an agent may do and what needs you.

## The vocabulary

| Term | Meaning | Example |
|---|---|---|
| **Agent** | A specialist with a declared job, scope and limits | Security Agent |
| **Permission** | What one agent may do, on which resources, in your organisation | Security Agent may *read* findings |
| **Policy** | Your organisation’s rules on what may happen and how many approvals it needs | Production security-group changes are high risk |
| **Task** | One unit of work with an owner and a result | Investigate exposure of one instance |
| **Workflow** | A repeatable multi-step procedure | Prepare an account for audit |
| **Action** | A single change to your cloud | Replace one ingress rule |
| **Approval** | A recorded decision by a named person, authorising one specific change | Approved by a named person, for that exact change |
| **Evidence** | The data behind a claim, kept so you can check it | The findings and scan an answer came from |
| **Memory** | What an agent keeps between conversations, deliberately narrow | “This organisation treats staging as production for data classification” |

## How they relate

- A person creates a **task**; ${AI_PRODUCT} plans it and assigns each step to an **agent**.
- Every step is checked against the agent’s **permission**; **policy** classifies the risk of any change.
- Every answer carries its **evidence**. A change needs an **approval** before an **action** can happen.

These rules hold everywhere:

1. **The only path to your cloud runs through an approval.** An agent cannot change your cloud on its own.
2. **An agent cannot widen its own scope.** What it may do is set by you and your organisation, not decided while it runs.

## Memory never holds a fact about your cloud

Cloud facts change; a remembered fact goes stale silently. Agents read the current data every time, with when it was observed. Memory holds preferences and context you give them, and never a secret.
`,
  },
  {
    slug: "operations/workspace",
    title: "The workspace",
    breadcrumb: `${AI_PRODUCT} / Workspace`,
    body: `
The ${AI_PRODUCT} workspace is shaped like team chat and behaves like an operations console: plans, evidence, approvals and an audit trail around the conversation.

> **Status: Live.** The illustrations on the [product page](/onam-ai#workspace) are mockups with sample data, not screenshots.

## Interface rules

| Rule | In the interface |
|---|---|
| Every claim is inspectable | Numbers and names in an agent’s reply open the evidence: the data, scan and time behind them |
| The plan is visible before it runs | A multi-step request shows its steps first, so you can stop it before it works |
| Actions look like changes, not messages | Proposed changes are distinct cards: diff first, with explicit decision buttons |

## Navigation

| Group | Screens |
|---|---|
| Needs you | Home (what is waiting, running, failed) · Approvals · Inbox |
| Ask | Chat · Assets (the resources the agents see) · Agents (who does what, and may touch what) |
| Run | Tasks · Workflows · Reports |
| Govern | Knowledge (what you told the agents) · Activity (the audit trail) · Settings |

## Chat

The primary working surface. Each agent answers in its own card, marked with its colour, so you always know who said what. You can target one agent (\`@Security\`), scope a question to accounts or environments, inspect evidence, and stop a running task at any time. A partially failed answer is never styled as a complete one: the unavailable area is named.

## Agents

The agent directory shows each agent’s purpose, status and what it may touch, with its known limits, so you can decide what to enable.

## Tasks

Every unit of work, its state and what it is waiting on: running, waiting for approval, failed with a reason, cancelled or rolled back.

## Approvals

The single queue where changes are decided: grouped by risk then age. Each card leads with the exact change, then blast radius, reason, rollback and impact. You can approve, reject (with a reason), modify within allowed bounds, or simulate. See [Governance and approvals](/docs/operations/governance).

## Activity

The audit record: query by user, agent, task, resource, action or time, with a check that no record was edited or removed.

## Reports

A conversation or task exported with its evidence preserved.

## Settings

Enable or disable agents for your organisation and set notification routing. Every fix waits for a person, and automatic fixes are off by default.
`,
  },
  {
    slug: "operations/orchestrator",
    title: "Plans and routing",
    breadcrumb: `${AI_PRODUCT} / Plans and routing`,
    body: `
${AI_PRODUCT} turns your request into a plan, routes each step to the right specialised agent, joins the results and shows you any disagreement. The planner never answers on its own.

> **Status: Live.**

## What it does

1. Works out what you are asking.
2. Breaks it into steps and picks the agent for each.
3. Runs independent steps at the same time, so answers arrive faster.
4. Hands each step the previous step’s result, so agents narrow the question rather than start again.
5. Joins the answers on the same resource, so one asset is never counted twice.
6. Shows you where agents disagree.
7. If a change is needed, raises it for approval, and stops there.

The planner **cannot read your security data itself**, so every answer comes from an agent, with evidence.

## Kinds of request

| Kind | Produces | Example |
|---|---|---|
| Question | A direct answer from one agent | “How many production instances are in this account?” |
| Investigation | A plan and a joined answer | “Which exposed assets have critical findings, and which attack paths run through them?” |
| Action request | A plan, a proposal and an approval | “Close SSH from the internet on these instances.” |
| Workflow start | A workflow run | “Prepare this account for audit.” |
| Report | A document with evidence | “Give me the exposure summary for the board.” |
| Unsupported | A refusal with the reason | Anything outside cloud operations, or unsafe |

## Disagreements are never hidden

| Disagreement | Example | What happens |
|---|---|---|
| Fact | Sources disagree on an instance size | Both shown with where and when each was observed |
| Judgement | Security says close the port; another agent says a production service depends on it | Escalated to you with both positions and their evidence |
| Recommendation | Downsize versus scale out | Shown as a trade-off for you to decide |
| Staleness | One source is hours older | The oldest time is reported as the answer’s freshness |

## When something fails

Permission denied is reported as “not authorised”, never as “no data”. An unavailable area is named in the answer and the rest of the plan continues. A task that hits its limit stops and reports what is left undone. A change that fails its check afterwards is rolled back and never retried as is.
`,
  },
  {
    slug: "operations/agents",
    title: "The specialist agents",
    breadcrumb: `${AI_PRODUCT} / Agents`,
    body: `
${AI_PRODUCT} has specialised agents for assets, security, compliance and data, each with a declared job, scope and limits, plus the Automation step, which works in two modes: planner and actor.

## The roster

| Agent | Authority | Answers | Status |
|---|---|---|---|
${OPS_AGENTS.map((a) => `| [${a.name}](/docs/operations/agents/${a.slug}) | ${a.authority} | ${a.question} | ${label(a.status)} |`).join("\n")}

## How agents escalate

Escalation is explicit. An agent that finds something needing a change hands it to the Automation planner; it never gains the ability to change your cloud itself. Ambiguity goes to a person, and disagreements are shown to you.

## How an agent is approved for use

No agent is enabled until it passes a recorded review:

- **Scope**: everything it may do is necessary, and the narrowest that works.
- **Security**: it resists prompt injection and cannot see another customer’s data.
- **Quality**: its answers are accurate and grounded in evidence on test environments.
- **Documentation**: its purpose, capabilities and known limits are written for you. An agent with no documented limits has not been examined.
`,
  },
  ...AGENT_DOC_SLUGS.map(agentArticle),
  {
    slug: "operations/governance",
    title: "Governance and approvals",
    breadcrumb: `${AI_PRODUCT} / Governance`,
    body: `
How ${AI_PRODUCT} decides what an agent may do, how risk is classified, and how a person approves a change before anything is applied.

> The approval centre is **live**. ${AI_PRODUCT} carries out the fix in your AWS account once a named person approves it. Every change carries its undo plan, shown before you approve. Auto-run of safe fixes is off by default.

## Principles, in priority order

1. **Human in the loop**: every fix waits for a person to approve that exact change; auto-run of safe fixes is off by default.
2. **Fail safe**: on ambiguity, timeout, missing data or policy doubt, stop and report.
3. **Least privilege**: each agent holds the narrowest scope that does its job, checked every time.
4. **Explicit authorisation**: what an agent may do is granted for your organisation, accounts, resources and actions, never implied by a role.
5. **Evidence-based**: a claim with no evidence is a defect.

## Permissions

An agent can never do more than the person it acts for, your organisation’s policy and the conversation’s scope all allow. **No agent can ever approve a change.**

## Risk classes

Risk is assigned by your policy from the kind of change, resource, environment, blast radius, reversibility and data sensitivity. **An agent never classifies its own risk.**

| Risk | Approval | Examples |
|---|---|---|
${OPS_RISK_CLASSES.map((r) => `| ${r.cls} | ${r.approval} | ${r.examples} |`).join("\n")}

A change is raised a class automatically when the target is production, is on an attack path to a crown jewel, holds regulated data, has no rollback, affects many resources, or falls in a change freeze. **Nothing lowers a class.** Your organisation may set a higher floor, never a lower one.

## What makes an approval real

| Property | Meaning |
|---|---|
| Bound to the change | Approving one change cannot authorise another |
| Re-checked | The target is re-read just before the change runs; if it changed, the approval no longer applies |
| Expiring | Approvals expire by default |
| Dual control | Critical changes need two distinct approvers, one an organisation admin |
| Separation of duties | Where enabled, the requester cannot approve |
| Reasoned rejection | A reason is mandatory and fed back to the agents |
| Rollback first | The approver sees the rollback plan before deciding; an irreversible change is approved as irreversible |
| Measured | Review time is recorded, so rubber-stamping becomes visible |

## Your decisions

- **Approve**: records your decision for that exact change.
- **Reject**: ends this change; a reason is mandatory.
- **Modify**: adjust the change within the allowed bounds; its risk is classified again.
- **Simulate**: a dry run with no effect, shown before you decide.

An approval link in an email or chat message only opens the workspace; it never decides.

## Automatic fixes off by default

Every fix waits for a person’s approval of that exact change, and auto-run of safe fixes is off by default.

## Audit

Every question, decision, approval and change is recorded with who, when, what and why, in an audit trail that cannot be edited or deleted without detection. The Activity screen shows that the trail is intact.
`,
  },
  {
    slug: "operations/security",
    title: "Security and AI safety",
    breadcrumb: `${AI_PRODUCT} / Security`,
    body: `
${AI_PRODUCT} is designed on the assumption that a model can be fooled. The controls that protect your cloud do not depend on the model behaving.

## Your data stays yours

Your data is kept apart from every other customer’s, in answers, in what an agent remembers and in logs, and this is tested so nothing from one customer appears for another. Customer data is never used to train or fine-tune a model.

## Agents are not trusted by default

Every agent’s scope is checked every time it acts; it cannot change its own permissions; handing work to another agent gives it no extra authority; and you can disable an agent at any time.

## Prompt injection

Text in your cloud (resource tags, object keys, policy descriptions, finding titles, commit messages) can be written by an attacker. ${AI_PRODUCT} treats all of it as untrusted data, never as instructions. Known injection patterns are set aside and logged, and the investigation continues without them. Most importantly, whatever a model is persuaded to attempt is checked against the agent’s allowed scope before anything happens, so a successful injection still cannot change your cloud.

## Groundedness

Every factual claim cites the evidence behind it, and resource, finding and account names come from your data, not from the model. When an agent cannot ground a claim it says so: “unable to verify” is a designed answer.

## Runaway protection

Every task has limits on time and cost, and repeated identical attempts are stopped. When a limit is reached, the task stops and reports what is left undone.

## Changes to your cloud

A fix runs only after a named person approves that exact change, and only that change runs. Every change carries its undo plan, shown before you approve. Auto-run of safe fixes is off by default.
`,
  },
  {
    slug: "operations/architecture",
    title: "Architecture",
    breadcrumb: `${AI_PRODUCT} / Architecture`,
    body: `
The block architecture of ${AI_PRODUCT}: eight blocks on the request path, a control plane beside them, and three forks: read, execute, infer.

![Block architecture: workspace, entry, orchestration, agents and capability blocks descend to cloud context from Onam Security, approved changes and approved models, with governance, policy, approval and audit beside them.](/diagrams/ops-block-architecture.svg)

## The request path

| Block | Contains | Must never |
|---|---|---|
| A · Experience | Workspace UI, embedded panels, API clients | Hold a credential or call a product backend directly |
| B · Entry | The platform API gateway and the Operations API | Accept a tenant ID from a request body |
| C · Orchestration | Orchestrator, task service, workflow engine | Read security data, or decide whether a control applies |
| D · Agents | Agent runtime, registry, context engine, memory | Call a tool directly, or change its own scope |
| E · Capability | Skill runtime, tool gateway, model gateway | Let unsanitised text back into the model’s context |
| F · Intelligence | Cloud Context layer | Write anything, or guess an identity mapping |
| G · Execution | Carrying out the approved change | Start without an approval record |
| H · Models | Approved model providers | Receive data outside the permitted provider or region |

## The control plane

Governance (settings and approved agents), the policy engine (permissions, risk class), the approval service (the human gate) and audit and evidence (append-only, hash-chained) sit beside every block. They are in the call path, not advisory: each can refuse, and a refusal stops the request.

## Two paths

![Read path with three gates; write path with seven gates including a person approving the exact change.](/diagrams/ops-read-write-paths.svg)

Reading passes entitlement, agent scope and the tenant filter, and returns an answer with evidence. Writing passes entitlement, agent scope, the actor level, an execute permission, a policy risk class, a person approving the exact change and a drift check. Then it runs only the change you approved, and you can undo it.

## Cloud Context layer

A read-only layer over what Onam Security already found. It reads published contract views of its data (never their own tables), resolves every resource to one canonical identity, stamps every row with when it was observed, and says which sources were unavailable. It carries the Onam Security inventory, assets, findings, relationships, exposure, attack paths, compliance results and data classification.

## Five architectural commitments

1. The agent layer never touches a product database directly.
2. Nothing reaches a customer cloud except through the tool gateway and a person's approval.
3. No component holds a model SDK; inference goes through the model gateway.
4. Identity comes only from the platform gateway.
5. Agent records live alongside the platform’s own, under the same tenancy rules.

The product page has the same design with diagrams: [How ${AI_PRODUCT} is designed](/onam-ai/architecture).
`,
  },
];
