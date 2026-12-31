/**
 * Educational "what is X" articles targeting informational head queries.
 *
 * SEO shape, deliberate and consistent across every entry:
 *  - `question` becomes the H1 and matches the query verbatim ("What is CSPM?")
 *  - `answer` is a 40–60 word standalone definition, placed first on the page.
 *    This is the featured-snippet and AI-citation target — it must make sense
 *    quoted with no surrounding context and must not mention Onam.
 *  - `body` expands with the sub-questions that appear in People Also Ask.
 *  - `faqs` emit FAQPage JSON-LD.
 * Vendor-neutral by design: pages that read as product pages do not get cited.
 */

export type LearnFaq = { q: string; a: string };

import type { AuthorSlug } from "./authors";

/**
 * The product an explainer belongs to; groups /learn. Omitted means Security.
 * Since 17 Nov 2026 Onam sells Onam Security only (Estate, FinOps and DRM retired), so
 * explainers were Security's; phase 4 (14 Dec 2026) added the Agentic SOC group (/learn/agentic-soc).
 */
export type LearnProduct = "security" | "agentic-soc";

export const LEARN_PRODUCT_LABEL: Record<LearnProduct, string> = {
  security: "Security",
  "agentic-soc": "Agentic SOC",
};

export type LearnArticle = {
  slug: string;
  /** Product group on /learn. Defaults to "security". */
  product?: LearnProduct;
  /** Named author — see src/data/authors.ts. */
  author: AuthorSlug;
  /** H1 — phrased exactly as the target query. */
  question: string;
  /** <title> — may differ from the H1 to fit modifiers. */
  title: string;
  /** Meta description. */
  excerpt: string;
  /** Acronym expansion shown under the H1. */
  term: string;
  /** The 40–60 word snippet-target definition. */
  answer: string;
  readTime: string;
  body: string;
  faqs: LearnFaq[];
  related: { label: string; href: string }[];
  /** Optional embedded video (key in data/videos.ts), shown after the answer. */
  video?: import("@/data/videos").VideoKey;
};

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    slug: "agentic-soc",
    product: "agentic-soc",
    author: "anup-yadav",
    question: "What is an agentic SOC?",
    title: "What is an Agentic SOC? AI SOC vs SOAR vs Human SOC",
    excerpt:
      "What an agentic SOC is, how AI agents investigate, route and fix findings with human approval, and how an AI SOC compares with SOAR and a human SOC.",
    term: "Agentic SOC",
    answer:
      "An agentic SOC is a security operations centre in which AI agents do the investigative and administrative work: they read alerts and findings, gather evidence, decide who owns the issue, open tickets and propose or carry out fixes. People set the policy and approve consequential changes. It is also called an AI SOC.",
    readTime: "7 min",
    body: `
## Why agentic SOCs exist

Most security teams do not lack findings. They lack the hours it takes to turn a finding into a fix: work out whether it matters, find the system and the person who owns it, write the ticket, agree the change and check it worked. Each step is a hand-off, and each hand-off is a queue.

Traditional automation helped with the steps that never change. It struggles with the steps that need judgement, such as reading a finding in context or working out who owns a resource that nobody tagged. That is the gap AI agents fill.

## How an agentic SOC works

An agentic SOC runs the same loop a good analyst runs, with agents doing the legwork:

1. **Investigate.** An agent reads the alert or finding, pulls in related assets, identities, exposure and history, and explains what is at risk, citing the evidence it used.
2. **Route.** It works out who owns the affected resource and sends the issue to that person or team, usually as a ticket in the tool they already use, such as Jira or ServiceNow.
3. **Propose.** It drafts the exact change that would fix the issue, so a reviewer can see what will happen before it happens.
4. **Approve.** A person approves, edits or rejects the change. Good platforms bind the approval to that exact change, so approving one fix cannot authorise another.
5. **Act and record.** The approved change is carried out, checked, and recorded with who approved it and when. If it needs reversing, it can be undone.

The agents are specialised: one understands assets and ownership, another exposure and attack paths, another compliance evidence, another sensitive data. A coordinator splits a question between them and joins the answers.

## AI SOC vs SOAR vs a human SOC

| | Human SOC | SOAR | Agentic (AI) SOC |
| --- | --- | --- | --- |
| Who does the investigation | Analysts, by hand | Analysts; playbooks gather data | AI agents, with the evidence shown |
| How work is defined | Runbooks and experience | Fixed playbooks written in advance | Goals and policies; agents plan the steps |
| Handles the unexpected | Well, but slowly | Poorly: a case outside the playbook goes back to an analyst | Reasonably: agents adapt the plan, and escalate when unsure |
| Who approves a change | The analyst or change board | Approval steps written into the playbook | A named person, per change, unless a policy allows auto-run |
| Scales with volume | Only by hiring | For repeatable cases | For investigation, routing and drafting fixes |
| Main risk | Fatigue and backlog | Brittle playbooks | An agent acting on a wrong conclusion, which approval and evidence reduce |

SOAR and an agentic SOC are not rivals so much as layers. SOAR executes steps someone has written down. An agentic SOC decides which steps a given finding needs, then hands the consequential ones to a person.

## Where people stay in the loop

The useful question is not “is it autonomous?” but “what can it do without asking?”. A sensible default:

- **Reading, investigating and answering** need no approval: they change nothing.
- **Routing and ticketing** need no approval: they inform people.
- **Changing your environment** needs a person to approve that exact change, with the change shown first and a way to undo it.

Some teams later allow a narrow class of low-risk fixes to run automatically. That should be a setting you switch on, not a default you discover.

## Will an agentic SOC replace analysts?

No. It removes the research and the paperwork, so analysts spend their time on decisions, edge cases and the threats that need a human. The team gets more done; the accountability stays with people.

## What to ask an agentic SOC vendor

- Does every answer show the evidence behind it, and can you check it?
- Does a fix run only after a person approves that exact change? Is auto-run off by default?
- Can an applied fix be undone?
- Does it route each finding to the owner and raise tickets in the tools you use?
- Is there a tamper-evident record of every step, decision and approval?
- Is your data used to train models?
- What data leaves your environment, which model processes it, and can it stay in your region?
- What works today, and what is still planned? Ask to see it on your own data.

## Agentic SOC with Onam

[Onam Agentic SOC](/agentic-soc) works through the findings Onam Security already holds. It routes each finding to its owner, raises Jira or ServiceNow tickets, and carries out a fix only after a person approves that exact change; it can undo a fix it has applied. Auto-run of safe fixes is off by default. One limit today: ticket delivery from threat alerts is not yet proven live. See [how approvals work](/agentic-soc/approvals) and [what works today](/agentic-soc/availability).
`,
    faqs: [
      {
        q: "Is an AI SOC the same as an agentic SOC?",
        a: "Mostly, yes. Buyers use the two terms interchangeably. “Agentic” stresses that AI agents plan and carry out multi-step work, such as investigating, routing and proposing a fix, rather than only answering questions or summarising alerts.",
      },
      {
        q: "What is the difference between an AI SOC and SOAR?",
        a: "SOAR runs playbooks that someone wrote in advance, so it handles repeatable cases well and sends anything outside the playbook back to an analyst. An AI SOC uses agents that decide which steps a finding needs, gather the evidence, and hand consequential changes to a person for approval.",
      },
      {
        q: "Does an agentic SOC replace SOAR, or sit on top of it?",
        a: "It usually sits on top. SOAR is good at running fixed, repeatable steps once someone has decided what to do. An agentic SOC does the deciding: it investigates the finding, works out the owner and drafts the fix, and it can hand repeatable steps to the SOAR playbooks you already run. Teams with mature playbooks keep them; the agents cover the cases no playbook was written for.",
      },
      {
        q: "Will an agentic SOC replace SOC analysts?",
        a: "No. It takes on investigation, routing and drafting fixes, so analysts spend their time on decisions and edge cases. People keep the accountability, including approving changes.",
      },
      {
        q: "Can an AI agent safely change my cloud?",
        a: "It can when it proposes and a person decides: the exact change is shown first, a named person approves it, every step is recorded and the change can be undone. Automatic fixes should be a setting you switch on, not the default.",
      },
      {
        q: "What data does an agentic SOC send to the cloud, and can it stay in region?",
        a: "It depends on the vendor, so ask before you connect anything. Find out which data the agents read, whether it leaves your environment, which model processes it and where that model runs, whether sensitive values are masked in answers, and whether your data is used for training.",
      },
      {
        q: "What should I ask an agentic SOC vendor?",
        a: "Whether answers show their evidence, whether fixes run only after approval of the exact change, whether fixes can be undone, whether it routes to owners and raises tickets in your tools, whether there is a tamper-evident record, whether your data trains models, and what is live today versus planned.",
      },
    ],
    related: [
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
      { label: "What is a cloud asset inventory?", href: "/learn/cloud-asset-inventory" },
      { label: "Onam Agentic SOC", href: "/agentic-soc" },
      { label: "How approvals work", href: "/agentic-soc/approvals" },
    ],
  },
  {
    slug: "cspm",
    author: "anup-yadav",
    question: "What is CSPM (Cloud Security Posture Management)?",
    title: "What is CSPM? Cloud Security Posture Management Explained",
    excerpt:
      "CSPM (cloud security posture management) checks cloud infrastructure for misconfigurations and compliance drift: how it works, what it misses, vs CNAPP.",
    term: "Cloud Security Posture Management",
    answer:
      "Cloud Security Posture Management (CSPM) is the continuous, automated inspection of cloud infrastructure configuration for misconfigurations, policy violations and compliance drift. It reads cloud provider APIs to check resources such as storage buckets, databases, security groups and IAM roles against a rule set, then reports what is misconfigured and how to fix it.",
    readTime: "7 min",
    body: `
## Why CSPM exists

Cloud breaches are rarely sophisticated. The overwhelming majority start with something mundane: a storage bucket left public, a database reachable from the internet, a security group opened to 0.0.0.0/0 during a debugging session, an IAM role that accumulated permissions nobody removed.

None of this is caused by careless engineers. It is caused by scale and speed. A single team can create hundreds of cloud resources in a week, each with dozens of configuration options and defaults that were designed to work rather than to be secure. Manual review cannot keep pace, and annual audits find problems roughly 360 days too late.

CSPM automates that review and runs it continuously.

## How CSPM works

Every CSPM tool follows the same four steps:

1. **Connect**: a read-only credential is granted in the cloud account: an IAM role on AWS, a service principal on Azure, a service account on GCP. No agent is installed.
2. **Discover.** The tool enumerates every resource across every region and account through the provider's APIs, building a [cloud asset inventory](/learn/cloud-asset-inventory).
3. **Evaluate.** Each resource is checked against a rule catalogue. Rules are deterministic and binary: a bucket either blocks public access or it does not.
4. **Report and remediate.** Failures become findings, ranked by severity, mapped to the compliance frameworks they violate, and paired with remediation steps.

The critical word is *continuous*. A scan that runs quarterly is an audit. CSPM re-evaluates as infrastructure changes, so a misconfiguration introduced on Tuesday surfaces on Tuesday.

## What CSPM catches

| Category | Typical findings |
| --- | --- |
| Storage exposure | Public buckets, unencrypted volumes, snapshots shared outside the account |
| Network exposure | Security groups open to the internet, management ports reachable, missing WAF |
| Identity | Root account in use, MFA not enforced, over-permissive policies, stale access keys |
| Encryption | Provider-managed keys where customer-managed is required, no key rotation, expired certificates |
| Logging | Audit logging disabled, flow logs off, retention below policy |
| Resilience | No backups, deletion protection off, single-AZ production databases |

## What CSPM does not catch

This is where most evaluations go wrong. CSPM reads *configuration*. It does not see:

- **What is running inside a workload.** An EC2 instance can be perfectly configured and still run an unpatched OpenSSL. That is [CWPP](/learn/cwpp).
- **What the data is.** CSPM sees an encrypted bucket. It does not see that the bucket holds 800,000 customer records. That is [DSPM](/learn/dspm).
- **Effective permissions.** CSPM reads a policy document; it does not resolve what a principal can do after role chaining, SCPs and permission boundaries. That is [CIEM](/learn/ciem).
- **Behaviour.** A valid credential used at 3am from a new country is not a misconfiguration. That is cloud detection and response.
- **Chains.** CSPM produces a list. It does not tell you that finding #47 plus finding #212 equals a path from the internet to your database. That is [attack path analysis](/learn/cloud-attack-path).

A CSPM tool that reports 4,000 findings with no chaining hands you a spreadsheet. It does not tell you what to do first.

## CSPM vs CNAPP vs CWPP vs CIEM

CSPM was the first category to exist, which is why the terms are often used loosely. The categories nest inside one another:

- **CSPM:** configuration posture.
- **[CWPP](/learn/cwpp):** the workloads themselves.
- **[CIEM](/learn/ciem):** identity and effective permissions.
- **[KSPM](/learn/kspm):** the configuration inside Kubernetes clusters.
- **[DSPM](/learn/dspm):** the data and its exposure.
- **[CNAPP](/learn/cnapp):** the umbrella that runs all of the above on a shared data model.

Buying these as four products from four vendors reproduces the problem they were meant to solve: four consoles, four severity scales, and no correlation between them.

## What to look for in a CSPM tool

- **Rule depth per cloud.** The length of the cloud list matters less. A long list often means full depth on a few clouds and a token integration on the rest. Ask how deep the checks go on each provider you run.
- **Agentless.** If it needs an agent for posture, coverage will stall at whatever percentage the platform team tolerates.
- **Remediation as well as detection.** A finding without a specific fix for that specific resource is a ticket nobody actions.
- **Framework mapping.** One finding should update every framework it affects at once.
- **Correlation with identity and data context.** Severity alone is a poor proxy for risk.

## Next steps

- [How Onam implements CSPM](/platform/cspm): posture checks across AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes
- [What is CNAPP?](/learn/cnapp): the umbrella category
- [What is a cloud attack path?](/learn/cloud-attack-path): why a list of findings is not a priority order
`,
    faqs: [
      {
        q: "What does CSPM stand for?",
        a: "CSPM stands for Cloud Security Posture Management. It is the continuous automated inspection of cloud infrastructure configuration for misconfigurations, policy violations and compliance drift.",
      },
      {
        q: "What is the difference between CSPM and CNAPP?",
        a: "CSPM covers configuration posture only. CNAPP is the umbrella category that combines CSPM with workload protection (CWPP), identity analysis (CIEM), data security (DSPM) and runtime detection on a single data model. CSPM is a component of CNAPP, not an alternative to it.",
      },
      {
        q: "Does CSPM require agents?",
        a: "No. CSPM reads configuration through cloud provider APIs using read-only credentials, so no software is installed on any workload. Some vendors add optional agents for runtime telemetry, but posture assessment itself is agentless.",
      },
      {
        q: "Is CSPM the same as a compliance tool?",
        a: "They overlap but are not the same. CSPM detects misconfigurations regardless of whether a framework mentions them; a compliance tool reports pass rates against specific control catalogues. Most CSPM tools map findings to frameworks like CIS, NIST and PCI-DSS, which is how one scan produces evidence for many frameworks at once.",
      },
      {
        q: "How often should CSPM scans run?",
        a: "Continuously. The value of CSPM over a periodic audit is that a misconfiguration introduced today is detected today. Most platforms run discovery continuously and re-evaluate rules on every change, rather than on a nightly or weekly batch.",
      },
    ],
    related: [
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "Onam CSPM", href: "/platform/cspm" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "The best CSPM tools in 2026, an honest shortlist", href: "/resources/blog/best-cspm-tools" },
      { label: "5 AWS misconfigurations that commonly show up on a first scan", href: "/resources/blog/aws-misconfigurations-first-scan" },
    ],
  },

  {
    slug: "cnapp",
    author: "anup-yadav",
    question: "What is CNAPP (Cloud-Native Application Protection Platform)?",
    title: "What is CNAPP? Cloud-Native Application Protection Explained",
    excerpt:
      "CNAPP unifies CSPM, CWPP, CIEM and DSPM on one data model instead of four consoles. What the category means and how to spot a bundle of acquisitions.",
    term: "Cloud-Native Application Protection Platform",
    answer:
      "A Cloud-Native Application Protection Platform (CNAPP) is a single platform that combines cloud posture management, workload protection, identity entitlement analysis, data security and runtime threat detection on a shared data model. Risks that span those domains are correlated instead of being reported separately.",
    readTime: "7 min",
    body: `
## Why the CNAPP category exists

By around 2021 a typical cloud security stack had four or five tools: a posture scanner, a workload scanner, an identity analyser, a data classifier, and something watching logs. Each was competent. Together they were close to useless for answering the question that matters most: *what should we fix first?*

The reason is that risk in cloud environments is almost never contained within one tool's domain. A real incident looks like this:

> A container image has a known CVE (workload tool). The container runs with a service account that can assume a role (identity tool). That role can read a storage bucket (posture tool). The bucket holds customer PII (data tool). The container is reachable from the internet (network tool).

Five tools each hold one fact. Each fact on its own is a medium-severity finding that sits in a queue for months. Together they are a critical breach path. No individual tool can see it, and no human reliably assembles it by hand across five consoles.

CNAPP is the response: put every signal on one data model so the chain is computable.

## What a CNAPP includes

| Component | What it answers |
| --- | --- |
| [CSPM](/learn/cspm) | Is the infrastructure configured correctly? |
| [CWPP](/learn/cwpp) | Are the running workloads hardened and patched? |
| [CIEM](/learn/ciem) | Who can do what, and do they still need it? |
| [KSPM](/learn/kspm) | Are the Kubernetes clusters configured safely? |
| [DSPM](/learn/dspm) | Where is the sensitive data and who can reach it? |
| [Attack path analysis](/learn/cloud-attack-path) | Which combinations reach something valuable? |
| Runtime detection (CDR) | Is something happening right now? |
| Code security (SAST/DAST/SCA/IaC) | Are we shipping the problem in the first place? |

Increasingly [SSPM](/learn/sspm) belongs here too, since the identity that compromises a SaaS tenant is usually the same identity that federates into the cloud account.

## How to tell a unified CNAPP from a bundle

Many products marketed as CNAPP are several acquisitions behind one login page. This is more than pedantry about labels. It decides whether you get correlation or only a single invoice. Tests that separate the two:

1. **One severity scale?** If the posture module says "high" and the vulnerability module says "7.5" and nothing reconciles them, the data models are separate.
2. **Does a finding in module A change the ranking in module B?** In a real CNAPP, a bucket holding PII raises the priority of the IAM finding that grants access to it. In a bundle, they never speak.
3. **Is there one asset inventory?** If each module discovers resources independently, you will find the same instance counted differently in two places. One [cloud asset inventory](/learn/cloud-asset-inventory) that every module reads from is the test.
4. **Can it show a path instead of a list?** Chaining across domains is only possible on a shared graph.
5. **One onboarding?** If enabling the data module requires a second set of credentials and a second scan, it is a separate product.

## The posture score problem

Most CNAPPs produce a single score. Treat it carefully. A score is useful for trend ("are we improving?") and useless for action ("what do I do Monday?"). A good implementation lets the score break down all the way: score to pillar to finding to resource to remediation. A score that cannot be decomposed is a vanity metric.

## Does CNAPP replace everything else?

No. CNAPP does not replace a SIEM, an EDR on employee laptops, or your identity provider. It replaces the cluster of cloud-specific point tools that were each solving one slice of cloud risk, and it does so specifically because those slices are not independent.

## Next steps

- [How Onam implements CNAPP](/platform/cnapp): separately scored pillars on a single graph
- [What is CSPM?](/learn/cspm)
- [What is a cloud attack path?](/learn/cloud-attack-path)
`,
    faqs: [
      {
        q: "What does CNAPP stand for?",
        a: "CNAPP stands for Cloud-Native Application Protection Platform. The term was introduced by Gartner to describe platforms that unify cloud posture, workload, identity and data security rather than selling them as separate tools.",
      },
      {
        q: "What is the difference between CNAPP and CSPM?",
        a: "CSPM is one component of CNAPP. CSPM checks infrastructure configuration; CNAPP additionally covers workloads, identity entitlements, data exposure and runtime threats, and correlates all of them on a single data model so cross-domain attack paths become visible.",
      },
      {
        q: "Do I need CNAPP if I already have CSPM?",
        a: "If your CSPM produces long finding lists that nobody can prioritise, that is the specific problem CNAPP addresses. CSPM tells you what is misconfigured; CNAPP tells you which misconfigurations combine with identity, data and workload facts to create a real path to something valuable.",
      },
      {
        q: "Is CNAPP agentless?",
        a: "The posture, identity and data components are agentless everywhere. Workload coverage varies by vendor. Some require an agent; others use snapshot-based agentless scanning that analyses a point-in-time copy of the volume without running anything on the workload.",
      },
    ],
    related: [
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "Onam CNAPP", href: "/platform/cnapp" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "Wiz alternatives in 2026", href: "/resources/blog/wiz-alternatives" },
    ],
  },

  {
    slug: "cwpp",
    author: "anup-yadav",
    question: "What is CWPP (Cloud Workload Protection Platform)?",
    title: "What is a Cloud Workload Protection Platform (CWPP)?",
    excerpt:
      "What is CWPP? A cloud workload protection platform secures VMs, containers and serverless from the inside. CSPM vs CWPP compared in one table, plus CNAPP.",
    term: "Cloud Workload Protection Platform",
    answer:
      "A Cloud Workload Protection Platform (CWPP) is security tooling that protects the compute workloads running in the cloud: virtual machines, containers, Kubernetes nodes and serverless functions. It finds vulnerabilities, hardening gaps and exposed secrets inside each workload and, where supported, detects malicious runtime behaviour. CSPM checks the cloud configuration around a workload; CWPP checks the workload itself.",
    readTime: "9 min",
    body: `
## CWPP at a glance

| Question | Answer |
| --- | --- |
| What does CWPP stand for? | Cloud Workload Protection Platform |
| What does it protect? | Virtual machines, containers, Kubernetes nodes, serverless functions and managed hosts |
| What does it check? | Vulnerable packages, OS hardening, container and serverless settings, secrets on disk, runtime behaviour |
| How is it deployed? | An agent on each workload, agentless snapshot scanning, or a mix of both |
| How is it different from CSPM? | CSPM checks cloud configuration around the workload; CWPP checks inside it |
| Where does it fit? | One component of a [CNAPP](/learn/cnapp), next to [CSPM](/learn/cspm), [CIEM](/learn/ciem) and [KSPM](/learn/kspm) |

## The gap CWPP fills

[CSPM](/learn/cspm) looks at a virtual machine and sees a resource: its security group, its IAM role, whether its volume is encrypted. All of that can be correct while the machine itself is indefensible. It may be running a three-year-old kernel, an unpatched OpenSSL, an SSH key baked into the base image, and a service listening on a port nobody documented.

Configuration is the door. The workload is the room. CWPP is the category that opens the room.

## What counts as a workload

CWPP is deliberately broad, because "compute" stopped meaning "server" a long time ago:

- **Virtual machines**: EC2, Azure VMs, Compute Engine, OCI Compute
- **Containers**: images in registries and containers running in EKS, AKS, GKE, OKE, ACK or self-managed Kubernetes
- **Kubernetes nodes**: the hosts underneath the pods, with their own OS, kubelet and packages
- **Serverless**: Lambda, Azure Functions, Cloud Functions, including runtime versions and execution roles
- **Managed hosts**: anything the provider runs on your behalf where you still own the configuration inside

A tool that covers containers but not serverless is not a CWPP; it is container security.

## What CWPP checks

| Area | Examples |
| --- | --- |
| Vulnerabilities | Installed packages matched against CVE feeds, with exploitability context such as EPSS or known-exploited status |
| OS hardening | CIS benchmarks for Ubuntu, RHEL, SUSE, Debian, CentOS |
| Container posture | Privileged containers, hostPath mounts, running as root, stale images |
| Serverless posture | End-of-support runtimes, over-permissive execution roles, secrets in environment variables |
| Secrets on disk | Credentials, private keys and tokens sitting in the filesystem |
| Runtime behaviour | Process, file and network activity, where the product supports it |

## How CWPP works

1. **Discover** every workload through the cloud provider APIs, so nothing depends on someone remembering to register it.
2. **Assess** what is inside, either by agent, by scanning a snapshot of the disk, or by scanning images in the registry and pipeline.
3. **Harden** against OS and container benchmarks.
4. **Prioritise** with context: a critical CVE on an internet-facing VM with an admin role matters more than the same CVE on an isolated batch host.
5. **Protect at runtime** where needed. This means detecting suspicious processes and connections, and in agent-based products sometimes blocking them.
6. **Shift left** by scanning images before deploy, so fewer vulnerable workloads reach production.

## CSPM vs CWPP

| | CSPM | CWPP |
| --- | --- | --- |
| Protects | Cloud infrastructure configuration | The workloads running on it |
| Question it answers | Is the cloud configured safely? | Is this workload vulnerable, hardened, or under attack? |
| Data source | Cloud provider APIs | Workload disks, images, and runtime telemetry |
| Typical findings | Public bucket, open security group, logging off, unencrypted database | Unpatched OpenSSL, root container, SSH key on disk, end-of-support Lambda runtime |
| When it acts | Mostly before an attack, by fixing exposure | Before and during, by fixing vulnerabilities and detecting runtime activity |
| Deployment | Read-only API access, no software on workloads | Agent, snapshot scanning, or both |

**Do you need both?** Yes, for most cloud estates. CSPM without CWPP misses the vulnerable software inside a well-configured VM; CWPP without CSPM misses the public storage bucket no workload touches. The useful question is whether their findings are correlated. An exploitable CVE (CWPP) on a VM that is internet-facing (CSPM) with an over-privileged role ([CIEM](/learn/ciem)) is one priority, not three unrelated tickets. That correlation is what a [CNAPP](/learn/cnapp) is for.

## CWPP vs CNAPP

CWPP is a component; CNAPP is the platform that contains it. A CNAPP combines CSPM, CWPP, CIEM, KSPM and usually data security and attack path analysis on one data model, so findings from each can be read together. Buying CWPP as a separate product is still common where a team already has strong posture tooling, but the findings then live in a second console. See [What is CNAPP?](/learn/cnapp).

## CWPP vs EDR

EDR (endpoint detection and response) was built for long-lived endpoints and servers, with an agent watching processes on each machine. CWPP was built for cloud workloads, many of which are short-lived containers or serverless functions where an endpoint agent does not fit, and it adds cloud context, such as which role the workload runs as and whether it is exposed. On long-lived cloud VMs the two overlap, and many organisations run both.

## CWPP vs KSPM and container security

- **[KSPM](/learn/kspm)** checks how Kubernetes clusters are configured: RBAC, pod security, network policy and admission control.
- **Container security** is the container-specific slice: images, registries, Kubernetes configuration and admission policy.
- **CWPP** is the umbrella for what runs inside every compute form factor, including the VMs and serverless functions that are not containers at all.

## Agent vs agentless

This is the decision that most often determines whether a CWPP rollout succeeds.

**Agent-based** installs software on every workload. It gives continuous runtime telemetry (process execution, syscalls, live network connections) that snapshot scanning cannot replicate. The cost is real: a package to distribute, a version to maintain, a rollout plan, an exception list for machines that break, and a recurring negotiation with the platform team. Coverage commonly stalls short of every workload, and the uncovered remainder is often the legacy estate that most needs scanning.

**Agentless** takes a point-in-time snapshot of the workload's volume and analyses it out-of-band. Coverage does not depend on rolling software out to each machine, and the scan puts no load on the workload itself. The trade-off is that it is point-in-time: it will not show you a process that spawned and exited between scans, and it cannot block anything.

Many programmes use snapshot scanning as the coverage baseline, add detection from cloud-native audit and flow logs, and reserve agents for the workloads that genuinely need live process telemetry or prevention. More on the trade-off in [What is agentless cloud security?](/learn/agentless-cloud-security)

## CWPP best practices

1. **Inventory first.** You cannot protect a workload you have not discovered; drive coverage from the cloud API rather than a list of hosts.
2. **Prioritise by exploitability and exposure,** not by CVSS score alone.
3. **Scan images in the pipeline and the registry,** so fixes happen in the build instead of on running containers.
4. **Retire end-of-support runtimes**: old OS images and Lambda runtimes stop receiving security fixes.
5. **Keep secrets off disk and out of environment variables;** use the provider's secrets manager.
6. **Correlate with posture and identity findings** so one exploitable workload is ranked by what it can reach.

## How Onam approaches workload protection

Onam evaluates workloads as part of the same platform as its cloud posture, identity and data security checks, across AWS, Azure, GCP, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. Its posture checks cover the container and Kubernetes domain and compute workloads. One honest limit: a rule catalogue describes configuration and package risk; it is not by itself a runtime prevention agent.

- [How Onam approaches CWPP](/platform/cwpp)
- [What is KSPM?](/learn/kspm)
- [What is CNAPP?](/learn/cnapp)
`,
    faqs: [
      {
        q: "What is CWPP?",
        a: "CWPP (Cloud Workload Protection Platform) is security tooling that protects compute workloads in the cloud, such as virtual machines, containers, Kubernetes nodes and serverless functions. It works by finding vulnerabilities, hardening gaps and secrets inside them and, where supported, detecting malicious runtime behaviour.",
      },
      {
        q: "What does CWPP stand for?",
        a: "CWPP stands for Cloud Workload Protection Platform: security for the compute workloads themselves, as distinct from the cloud infrastructure configuration around them. (Outside security, CWPP also means a Community Wildfire Protection Plan.)",
      },
      {
        q: "What is the difference between CSPM and CWPP?",
        a: "CSPM inspects cloud configuration (security groups, IAM policies, storage access, encryption settings) through the provider's APIs. CWPP inspects what is installed and running inside the workload: packages, vulnerabilities, OS hardening, secrets on disk and runtime activity. A workload can pass every CSPM check and still be trivially exploitable.",
      },
      {
        q: "Do I need both CSPM and CWPP?",
        a: "For most cloud estates, yes. They see different risks: CSPM finds exposure in the cloud configuration, CWPP finds weaknesses inside workloads. The value multiplies when their findings are correlated, which is why both are usually bought together as part of a CNAPP.",
      },
      {
        q: "Is CWPP part of CNAPP?",
        a: "Yes. A cloud-native application protection platform (CNAPP) combines CWPP with CSPM, CIEM, KSPM and usually data security and attack path analysis, so workload, configuration and identity findings sit on one data model.",
      },
      {
        q: "What is the difference between CWPP and EDR?",
        a: "EDR was designed for long-lived endpoints and servers, using an agent on each machine. CWPP is designed for cloud workloads, including short-lived containers and serverless functions, and adds cloud context such as the workload's identity and exposure. On cloud VMs they overlap.",
      },
      {
        q: "Does CWPP require an agent?",
        a: "Not necessarily. Agentless CWPP scans point-in-time snapshots of workload volumes out-of-band, with no software on the workload. Agents add continuous runtime telemetry and can block activity, but every workload needs the agent installed and maintained.",
      },
      {
        q: "Is container security the same as CWPP?",
        a: "No. Container security covers images, registries, Kubernetes configuration and admission policy. CWPP is the umbrella across every compute form factor, including the virtual machines and serverless functions that are not containers at all.",
      },
    ],
    related: [
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is agentless cloud security?", href: "/learn/agentless-cloud-security" },
      { label: "Onam CWPP", href: "/platform/cwpp" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "Beyond GuardDuty: behavioral threat detection", href: "/resources/blog/cdr-behavioral-threat-detection" },
      { label: "EPSS over CVSS: prioritising the CVEs attackers exploit", href: "/resources/blog/epss-over-cvss" },
    ],
  },

  {
    slug: "ciem",
    author: "poonam-yadav",
    question: "What is CIEM (Cloud Infrastructure Entitlement Management)?",
    title: "What is CIEM? Cloud Entitlement Management and CSPM vs CIEM",
    excerpt:
      "What is CIEM? It finds what cloud identities can really do after role chains and SCPs, versus what they use. CSPM vs CIEM compared, and why you need both.",
    term: "Cloud Infrastructure Entitlement Management",
    answer:
      "CIEM (Cloud Infrastructure Entitlement Management) determines the effective permissions of every identity in a cloud environment (human users, service accounts and machine identities) after policies, role chains, service control policies and permission boundaries are resolved. It then compares those permissions against what each identity used, to remove excess access and enforce least privilege.",
    readTime: "8 min",
    body: `
## CIEM at a glance

| Question | Answer |
| --- | --- |
| What does CIEM stand for? | Cloud Infrastructure Entitlement Management (pronounced "kim") |
| What does it analyse? | Effective permissions of users, roles, service accounts and machine identities |
| What does it find? | Unused admin access, privilege escalation paths, risky cross-account trust, stale credentials |
| What does it read? | IAM policies and trust relationships, plus cloud audit logs for actual usage |
| How is it different from CSPM? | CSPM checks how resources are configured; CIEM checks who can act on them |
| Where does it fit? | One component of a [CNAPP](/learn/cnapp), next to [CSPM](/learn/cspm), [CWPP](/learn/cwpp) and [KSPM](/learn/kspm) |

## Why reading policies is not enough

Ask most teams who can delete the production database and you will get a confident answer that is wrong. Not because anyone is careless, but because cloud permissions do not resolve the way people read them.

A single effective permission can be the product of an identity policy, a resource policy, a permissions boundary, a service control policy, a session policy, and two or three role assumptions in between. Any one of those can grant or deny. Reading the attached policy on a role tells you very little about what that role can reach.

CIEM computes the answer instead of reading it.

## The two questions CIEM answers

**1. What can this identity actually do?**

Full resolution across the identity graph, including transitive access. If role A can assume role B, and role B can read the production bucket, then role A can read the production bucket. This is where cross-account trust chains and federation hops matter, and where most privilege escalation happens.

**2. What has it used?**

Effective permissions are compared against real usage from cloud audit logs, typically over a 90-day window. The gap between granted and used is the excess.

In most estates that gap is large, because permissions are added when something breaks and rarely removed when it stops. Every unused permission is attack surface with no operational benefit. It is a door that exists only because someone attached a broad policy on a Friday and nothing ever removed it.

## What CIEM finds

- Identities with administrative access that has never been used
- Roles that can be assumed by overly broad principals, including wildcards
- Cross-account trust relationships nobody remembers creating
- Service accounts with human-grade permissions
- Stale credentials and access keys that outlived the person or workload
- Privilege escalation paths: permission sets that let an identity grant itself more, such as \`iam:PassRole\` to an admin role
- Federation hops where an identity provider account unlocks cloud access
- Kubernetes ServiceAccounts bound to cluster-admin, or able to read Secrets and exec into pods. This is the cluster side of the same problem, covered in [What is KSPM?](/learn/kspm)

## CSPM vs CIEM

| | CSPM | CIEM |
| --- | --- | --- |
| Focus | Resource configuration | Identities and their permissions |
| Question it answers | Is this resource configured safely? | Who can do what, and do they still need it? |
| Data it reads | Resource settings from cloud provider APIs | IAM policies, trust relationships, SCPs, boundaries, plus audit logs for usage |
| Typical findings | Public bucket, open security group, encryption off, logging disabled | Unused admin rights, escalation paths, risky cross-account trust, stale keys |
| How it judges a policy | Checks the policy document against rules, e.g. "no wildcard actions" | Resolves the effective result of every policy together, then compares it with real usage |
| Typical fix | Change a setting, usually in infrastructure as code | Remove or narrow permissions; right-size roles to what was used |

**Why you need both.** Most cloud breaches need two things: something reachable and something it can do once reached. CSPM finds the first: the exposed resource. CIEM finds the second: the permissions that turn one foothold into wider access. A public VM (CSPM) whose instance role can assume an admin role in another account (CIEM) is one attack path; seen in two separate tools, it is two medium findings that nobody connects. That is why both usually run inside a [CNAPP](/learn/cnapp) with [attack path analysis](/learn/cloud-attack-path) on top.

## CIEM vs IAM

IAM is the cloud provider's system for defining identities and policies. It is the mechanism. CIEM is the analysis layer on top: it does not create permissions, it works out what the permissions you already created mean in aggregate, and which of them are unnecessary.

Native IAM tooling shows you what a policy says. CIEM shows you what it does.

## CIEM vs PAM and IGA

- **PAM** (privileged access management) controls and brokers access to privileged accounts, with vaulting and session recording. It is a control.
- **IGA** (identity governance and administration) manages the joiner-mover-leaver lifecycle and access certifications, mostly for human users and business applications.
- **CIEM** analyses the entitlements already granted inside cloud platforms, including machine identities that PAM and IGA rarely see. It finds the excess and the escalation paths.

## CIEM best practices

1. **Start with unused administrative access.** It is the largest risk reduction for the least disruption.
2. **Resolve trust policies as well as permission policies.** Who can assume a role matters as much as what the role can do.
3. **Treat machine identities as first-class.** Service accounts and workload roles usually outnumber people and are reviewed far less.
4. **Right-size from observed usage** over a long enough window to include monthly and quarterly jobs.
5. **Rotate or remove long-lived keys** in favour of short-lived, federated credentials.
6. **Review continuously,** because permissions drift every time something breaks and someone grants more.

## Where CIEM fits

CIEM is one of the highest-value inputs to [attack path analysis](/learn/cloud-attack-path), because identity is how attackers move. A vulnerability ([CWPP](/learn/cwpp)) gets an attacker onto one machine; entitlements determine whether that is a contained incident or a full compromise. That is why identity findings and posture findings need to sit on the same graph rather than in separate tools.

## How Onam approaches entitlements

Onam evaluates identity alongside configuration in the same platform, across AWS, Azure, GCP, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. Its posture checks include identity and entitlement checks for each cloud. One honest limit: usage-based right-sizing depends on the audit logs you keep. Permissions used outside the retained window look unused.

- [How Onam implements CIEM](/platform/ciem): effective permissions, escalation paths and access reviews
- [What is a cloud attack path?](/learn/cloud-attack-path)
- [What is CNAPP?](/learn/cnapp)
`,
    faqs: [
      {
        q: "What is CIEM?",
        a: "CIEM (Cloud Infrastructure Entitlement Management) works out what every cloud identity (users, roles, service accounts) can do once all policies, role chains and guardrails are resolved. It compares that with what the identity used and flags the excess so it can be removed.",
      },
      {
        q: "What does CIEM stand for?",
        a: "CIEM stands for Cloud Infrastructure Entitlement Management. It is pronounced 'kim'. CIEM resolves and analyses the effective permissions of every identity in a cloud environment.",
      },
      {
        q: "What is the difference between CSPM and CIEM?",
        a: "CSPM checks how cloud resources are configured: public buckets, open security groups, encryption and logging. CIEM checks who can act on those resources, meaning the effective permissions of every identity compared with what each one uses. CSPM finds the exposed door; CIEM finds how far someone can go once through it.",
      },
      {
        q: "Do I need both CSPM and CIEM?",
        a: "Yes, for most cloud estates. Misconfigurations and excessive permissions combine into attack paths, and neither tool sees the other half. Running both on one data model, usually as part of a CNAPP, lets a finding be judged by what it leads to.",
      },
      {
        q: "What is the difference between CIEM and IAM?",
        a: "IAM is the cloud provider's mechanism for defining identities and attaching policies. CIEM is an analysis layer that computes what those policies permit once role chains, service control policies and permission boundaries are resolved, and compares that against what was used.",
      },
      {
        q: "What is the difference between CIEM and PAM?",
        a: "PAM (Privileged Access Management) controls and brokers access to privileged accounts, typically with vaulting and session recording. CIEM analyses entitlements already granted in cloud environments to find excess and escalation paths. PAM is a control; CIEM is an assessment.",
      },
      {
        q: "How does CIEM know which permissions are unused?",
        a: "By reading cloud audit logs (CloudTrail, Azure Activity Log, GCP Cloud Audit Logs) over a rolling window, usually 90 days, and comparing the actions taken against the full set the identity is entitled to take.",
      },
    ],
    related: [
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "Onam CIEM", href: "/platform/ciem" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "CIEM vs IAM Security: what's actually the difference?", href: "/resources/blog/ciem-vs-iam-security" },
      { label: "Why cloud IAM permissions go unused, and why it matters", href: "/resources/blog/why-cloud-iam-permissions-are-never-used" },
    ],
  },

  {
    slug: "dspm",
    author: "poonam-yadav",
    question: "What is DSPM (Data Security Posture Management)?",
    title: "What is DSPM? Meaning, How DSPM Security Works, vs CSPM",
    excerpt:
      "What is DSPM? Data security posture management finds sensitive cloud data, classifies it and maps who can reach it. DSPM vs CSPM vs DLP, examples, FAQs.",
    term: "Data Security Posture Management",
    answer:
      "DSPM (Data Security Posture Management) is the continuous discovery and classification of sensitive data across cloud storage, databases and warehouses, combined with an assessment of who and what can reach it. It answers questions a configuration check cannot: where sensitive data lives, how sensitive it is, and whether any identity or network path exposes it.",
    readTime: "11 min",
    body: `
## DSPM at a glance

| Question | Answer |
| --- | --- |
| What does DSPM stand for? | Data Security Posture Management (sometimes mistyped "DPSM") |
| What does it look at? | The data itself: object storage, managed databases, warehouses, data lakes, file shares, backups and snapshots |
| What does it produce? | An inventory of data stores, a sensitivity label for each, and the identities and network paths that can reach them |
| What does it classify? | PII, PHI, cardholder data, credentials and secrets, intellectual property |
| What does it not do? | Block data leaving in real time. That is DLP |
| Where does it fit? | Alongside [CSPM](/learn/cspm), [CIEM](/learn/ciem) and [CWPP](/learn/cwpp), usually inside a [CNAPP](/learn/cnapp) |

## DSPM meaning: the problem it solves

Most organisations cannot answer a simple question: where is our customer data?

Not because nobody cares, but because data spreads faster than anyone documents it. One production database becomes three read replicas, several analytics warehouses, buckets of CSV exports, a data lake, a warehouse stage and a cache someone stood up for a demo. Every copy carries the same risk as the original, and no map exists until an auditor, a regulator or an incident asks for one.

Copies nobody tracks are often called **shadow data**: snapshots kept after a migration, test environments loaded with production records, exports left in a bucket after a one-off analysis. DSPM security starts by finding them.

## How DSPM works

1. **Discover** every data store across accounts, subscriptions and projects, including the ones not in any inventory. A [cloud asset inventory](/learn/cloud-asset-inventory) is the starting point.
2. **Classify** what each store holds, by content sampling, by metadata, or both.
3. **Map access** by joining each store to the identity graph: which users, roles, service accounts and third parties can read or write it, directly or through role assumption.
4. **Assess exposure** by adding network reachability and encryption context. Is the store public? Is the key usable by everyone in the account, Is a copy sitting in a less-protected region?
5. **Prioritise and remediate** by sensitivity multiplied by exposure, not by the severity of the configuration rule alone.
6. **Monitor continuously**, because new datasets and new permissions appear every day.

For the order to roll this out in, see the [DSPM implementation checklist](/resources/blog/dspm-implementation-checklist); for the habits that keep it working afterwards, see [DSPM best practices](/resources/blog/dspm-best-practices).

## Metadata vs content classification

DSPM tools split into two approaches, and the difference matters for procurement and privacy review.

**Content-based** classification reads samples of the data and pattern-matches on it: national ID formats, card numbers that pass a Luhn check, email addresses. It is the more precise method and the more invasive one: it needs read access to real records, and the scanning may run outside your environment.

**Metadata-based** classification infers sensitivity from resource names, tags, schemas and column names, storage class and configuration. A table with columns \`ssn\` and \`date_of_birth\`, or a bucket named \`customer-pii-exports\`, is a confident label without reading a row. It is less precise on ambiguous stores, but it never touches the underlying data. That is often the deciding factor in regulated environments.

Ask any DSPM vendor which one it uses, where the scanning runs, and whether sampled data leaves your account.

## DSPM vs CSPM

| | DSPM | CSPM |
| --- | --- | --- |
| Starting point | The data | The cloud resource |
| Question it answers | What is in this store, and who can reach it? | Is this resource configured correctly? |
| Typical finding | A bucket holding customer PII is readable by a role used by a public web server | A bucket has public access enabled |
| Prioritises by | Data sensitivity and exposure | Rule severity and benchmark |
| Usual baseline | Data classification policy, GDPR, HIPAA, PCI DSS | CIS Foundations Benchmarks, NIST, SOC 2 |

The two are complementary. CSPM tells you a bucket is public; DSPM tells you whether that bucket holds marketing images or customer records. Same misconfiguration, very different priority. See [What is CSPM?](/learn/cspm) for the infrastructure side.

## DSPM vs DLP

- **DLP (data loss prevention)** watches data **in motion** (email, uploads, endpoints, web traffic) and blocks it leaving through channels it should not.
- **DSPM** assesses data **at rest**: where it is stored, how sensitive it is, and who can reach it.

DLP is a control at the boundary; DSPM is an assessment of the estate. DSPM findings make DLP policy sharper, because you know which data deserves the strictest rules.

## DSPM vs data governance and DSPM vs CIEM

**Data governance** decides who *should* own and use data, through catalogues, stewardship and retention policy. DSPM checks what is true in the cloud: whether the copies, permissions and exposure match that intent.

**[CIEM](/learn/ciem)** maps effective permissions for every identity. DSPM uses that map from the data's side: not "what can this role do?" but "who can read this table?". The two answers should come from the same identity graph, or they will disagree.

## DSPM use cases

- **Find shadow data**: forgotten snapshots, test copies of production, abandoned exports.
- **Prove compliance scope**: GDPR Article 30 records of processing, HIPAA safeguards for PHI, PCI DSS Requirement 3 for stored account data. You cannot scope an audit for data you have not found.
- **Prioritise cloud findings**: raise the priority of any misconfiguration on a store that holds sensitive data.
- **Reduce access**: remove read access to sensitive stores from identities that never use it.
- **Govern AI and analytics data**: know which training sets, vector stores and notebooks hold personal data before they are shared.
- **Respond to incidents**: when a credential leaks, answer "what sensitive data could it read?" before the investigation stalls.

## DSPM examples: three findings and their fixes

**1. A database snapshot shared with another account.** A snapshot taken before a migration was shared with a vendor account and never unshared. CSPM may flag the sharing; DSPM adds that the snapshot holds a customer table. Fix: revoke the share, delete the snapshot if it is no longer needed, and add a policy that blocks cross-account snapshot sharing.

**2. An analytics export bucket readable by a web tier role.** The bucket is private, encrypted and passes every configuration rule. But the role attached to an internet-facing service has \`s3:GetObject\` on \`*\`, so it can read the exports. Fix: scope the role to the buckets it uses, and add a bucket policy that allows only the analytics role.

\`\`\`json
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::customer-exports/*",
  "Condition": {
    "StringNotEquals": { "aws:PrincipalArn": "arn:aws:iam::111122223333:role/analytics-reader" }
  }
}
\`\`\`

**3. "Encrypted at rest" with a key everyone can use.** Compliance shows full encryption coverage. But the key is a provider-managed default that any principal in the account can use, so encryption adds nothing against a stolen credential. Fix: use a customer-managed key for sensitive stores and restrict \`kms:Decrypt\` to the roles that need the data. See [What is cloud secrets management?](/learn/secrets-management) for key handling.

## Why "encrypted at rest" is a weak answer

Encryption at rest protects against one threat: someone obtaining the physical storage medium. It does nothing about the likelier case: a legitimate credential reading the data through the API exactly as designed. DSPM asks the better questions: what is in this store, who can decrypt it, and is any path to it reachable from outside? That last question is [attack path analysis](/learn/cloud-attack-path), with the data store as the target.

## DSPM best practices

1. **Start with discovery.** Classification comes second. You cannot classify stores you have not found; include backups, snapshots and every account.
2. **Agree the sensitivity labels first.** Four or five labels that map to your regulations beat thirty nobody applies.
3. **Decide how classification may touch data.** Settle content versus metadata scanning with privacy and legal before rollout.
4. **Join data to identity.** A sensitivity label without an access map tells you what to worry about. It does not tell you what to fix.
5. **Prioritise by sensitivity times exposure.** A public store of public data is low; a private store of PII readable by an internet-facing role is high.
6. **Delete before you protect.** The cheapest secure copy of data is the one that no longer exists.
7. **Re-scan continuously.** New datasets and new grants appear with every deploy and every analyst query.

## DSPM tools: what to ask

DSPM is sold as a standalone product and as part of a CNAPP. When you compare options, ask: which stores and clouds it covers (including warehouses and SaaS data platforms); whether it classifies by content, metadata or both, and where scanning runs; whether it shows effective access through role assumption as well as direct grants; and whether data findings appear next to the cloud and identity findings that create the exposure.

## How Onam approaches data security posture

Onam evaluates data stores in the same platform as its cloud posture and identity checks, across AWS, Azure, GCP, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. Its posture checks cover data protection, storage and databases, and secrets and key management; Snowflake is among the SaaS apps it covers, with a CIS rule pack. One honest limit: configuration rules tell you how a store is protected, not how many sensitive records sit inside it.

- [Onam Data Security (DSPM)](/platform/data-security)
- [Onam Database Security](/platform/database-security)
`,
    faqs: [
      {
        q: "What is DSPM?",
        a: "DSPM (Data Security Posture Management) continuously discovers and classifies sensitive data across cloud storage, databases and warehouses, and determines which identities and network paths can reach it, so teams can fix the exposures that matter most.",
      },
      {
        q: "What does DSPM mean in security?",
        a: "In security, DSPM means Data Security Posture Management, a data-centric approach that starts from where sensitive data lives rather than from how infrastructure is configured. It is sometimes mistyped as DPSM.",
      },
      {
        q: "What is the difference between DSPM and CSPM?",
        a: "CSPM checks whether cloud resources are configured securely. DSPM checks what sensitive data those resources hold and who can reach it. CSPM can tell you a bucket is public; DSPM tells you whether that bucket holds customer records. Most programmes need both.",
      },
      {
        q: "What is the difference between DSPM and DLP?",
        a: "DLP monitors data in motion and blocks it leaving through unauthorised channels. DSPM assesses data at rest: where it is, how sensitive it is, and which identities and network paths can reach it. DLP is a boundary control; DSPM is an assessment of the estate.",
      },
      {
        q: "Does DSPM read my actual data?",
        a: "It depends on the approach. Content-based classification samples records and is more precise but needs access to the data. Metadata-based classification infers sensitivity from names, tags, schemas and configuration without reading content, which many regulated organisations prefer.",
      },
      {
        q: "Why is DSPM needed if data is already encrypted?",
        a: "Encryption at rest protects against theft of the storage medium, not against a legitimate credential reading the data through the API. If every principal in the account can use the key, encryption adds little. DSPM answers who can decrypt and read the data.",
      },
      {
        q: "What is shadow data?",
        a: "Copies of sensitive data that nobody is tracking. Examples are snapshots left after a migration, test environments loaded with production records, exports left in storage after a one-off analysis. Finding shadow data is one of the main reasons teams adopt DSPM.",
      },
      {
        q: "Is DSPM part of CNAPP?",
        a: "Increasingly, yes. DSPM is sold standalone and as a component of a cloud-native application protection platform, where data sensitivity can be used to prioritise cloud, identity and workload findings.",
      },
    ],
    related: [
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is attack path analysis?", href: "/learn/cloud-attack-path" },
      { label: "Onam Data Security (DSPM)", href: "/platform/data-security" },
      { label: "DSPM implementation checklist", href: "/resources/blog/dspm-implementation-checklist" },
      { label: "Data lineage security: the unencrypted hops", href: "/resources/blog/data-lineage-security-unencrypted-hops" },
    ],
  },

  {
    slug: "sspm",
    author: "poonam-yadav",
    question: "What is SSPM (SaaS Security Posture Management)?",
    title: "What is SSPM? SaaS Security Posture Management Explained",
    excerpt:
      "SSPM secures the SaaS platforms you run on (Microsoft 365, Google Workspace, GitHub, Snowflake) that cloud CSPM never scans. What it covers and why.",
    term: "SaaS Security Posture Management",
    answer:
      "SaaS Security Posture Management (SSPM) continuously assesses the configuration and identity posture of SaaS applications such as Microsoft 365, Google Workspace, GitHub and Snowflake. It detects misconfigured sharing settings, unprotected admin accounts, excessive permissions and disabled audit logging.",
    readTime: "6 min",
    body: `
## The SaaS security blind spot

A cloud security platform will tell you an S3 bucket is public. It will say nothing about:

- A Microsoft 365 global administrator without MFA
- A SharePoint site shared with "anyone with the link"
- A Google Workspace guest account belonging to a contractor who left in 2023
- A Snowflake service account holding ACCOUNTADMIN
- A GitHub organisation with branch protection disabled on the default branch
- Microsoft 365 Unified Audit Log switched off at the tenant level

These are not edge cases. They are among the most commonly exploited footholds in real intrusions, and traditional CSPM scans none of them, because none of them are cloud infrastructure.

## Why SaaS is the softer target

**Identity concentration.** Compromising a Microsoft 365 or Okta administrator usually yields more lateral movement than compromising a virtual machine. SaaS admin accounts sit above the infrastructure, often federate into it, and are frequently protected by nothing more than a password and goodwill.

**Data exfiltration surface.** External sharing settings in SharePoint, OneDrive and Google Drive are one-click paths out of the organisation. No bucket policy check will ever see them.

**Audit gaps.** When audit logging is disabled or retention is set too low, incident response becomes guesswork. These settings are invisible to infrastructure tooling and are rarely reviewed after initial setup.

**Sprawl without procurement.** SaaS is adopted by teams, often without IT. The platform holding your most sensitive customer data may have been signed up for with a corporate card.

## What SSPM checks

| Area | Examples |
| --- | --- |
| Privileged identity | Admins without MFA, standing privilege, missing conditional access |
| External sharing | Anyone-with-link files, external guests, links without expiry |
| Audit configuration | Logging disabled, retention below policy, missing alerting |
| Dormant access | Stale guests, orphaned accounts, unused service principals |
| DevOps posture | Branch protection, token scopes, org membership, third-party OAuth apps |
| Data platform posture | Warehouse roles, network policies, grant sprawl |

## How SSPM connects

Through each platform's official API using read-only, scoped application permissions: Microsoft Graph, Google Admin SDK, GitHub and GitLab app tokens, Snowflake key-pair authentication. There is no agent and no browser extension. A well-built connector requests directory, audit and configuration scopes only, and never message or document contents.

## SSPM vs CSPM vs CIEM

- **[CSPM](/learn/cspm)**: cloud infrastructure configuration
- **SSPM**: SaaS application configuration and identity
- **[CIEM](/learn/ciem)**: effective permissions inside cloud providers

They meet at the identity provider. A SaaS compromise becomes a cloud compromise at the federation hop, which is exactly why keeping SSPM findings in a separate console from cloud findings defeats the purpose.

## Next steps

- [How Onam implements SSPM](/platform/saas-security): posture checks for Microsoft 365, Google Workspace, GitHub, Snowflake, Okta and the other SaaS apps you run
- [What is CIEM?](/learn/ciem)
- [What is CNAPP?](/learn/cnapp)
`,
    faqs: [
      {
        q: "What does SSPM stand for?",
        a: "SSPM stands for SaaS Security Posture Management: continuous assessment of the configuration and identity posture of SaaS applications such as Microsoft 365, Google Workspace, GitHub, Okta and Snowflake.",
      },
      {
        q: "What is the difference between SSPM and CSPM?",
        a: "CSPM scans cloud infrastructure: compute, storage, networking and IAM inside AWS, Azure or GCP. SSPM scans the SaaS applications running on top of that infrastructure. A CSPM tool will never see a SharePoint sharing setting or a Microsoft 365 admin without MFA.",
      },
      {
        q: "What permissions does an SSPM tool need?",
        a: "Read-only application permissions scoped to directory, audit and configuration data, for example Microsoft Graph Directory.Read.All and AuditLog.Read.All. A properly built connector never requests write scopes and never reads message or document contents.",
      },
      {
        q: "Is SSPM the same as CASB?",
        a: "No. A CASB sits in the traffic path to broker and control access to cloud services, often via proxy. SSPM connects to the SaaS platform's API to assess how it is configured. CASB is an inline control; SSPM is a posture assessment.",
      },
    ],
    related: [
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "Onam SSPM", href: "/platform/saas-security" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
    ],
  },

  {
    slug: "cloud-attack-path",
    video: "chokePoint",
    author: "anup-yadav",
    question: "What is attack path analysis?",
    title: "What is Attack Path Analysis? Attack Path Mapping in Cloud",
    excerpt:
      "What is attack path analysis? How attack path mapping and attack path management find chained cloud risks and choke points. Examples, on-path attack, FAQs.",
    term: "Attack path analysis",
    answer:
      "Attack path analysis is the process of finding the chains of weaknesses an attacker could link together to move from an entry point, such as the public internet, to a high-value asset, such as a database of customer records. It joins configuration, identity, network, vulnerability and data findings into a graph and ranks the routes by what they reach.",
    readTime: "11 min",
    body: `
## Attack path analysis at a glance

| Question | Answer |
| --- | --- |
| What is an attack path? | One route from an entry point to a valuable target, made of several linked weaknesses |
| What does analysis produce? | The routes that reach critical assets, ranked, plus the choke points many routes share |
| What data does it need? | Cloud configuration, identities and permissions, network reachability, vulnerabilities, data sensitivity |
| How is it modelled? | As a graph. Resources and identities are nodes, permissions and network routes are edges |
| What does it not do? | Prove that an attacker has used a path. That is detection and response |
| Related terms | Attack path mapping, attack path management, attack graph, choke point |

## Why a list of findings is not enough

A typical cloud environment produces thousands of findings. Ranked by severity, the top of the list fills with criticals on resources nobody can reach, while the finding that matters sits far down marked "medium".

Severity is a property of a finding in isolation. Risk is a property of a finding *in context*. The two diverge constantly:

- A critical CVE on an isolated development instance with no data and no network path is close to harmless.
- A medium-severity IMDSv1 setting on an internet-facing instance whose role can read the customer database is the whole breach.

The second is what an attacker uses. Seeing it requires knowing four things at once: exposure, identity, permissions and data. These usually live in four different tools.

## Attack path example: four findings that form a route to data

> **Entry:** an EC2 instance is reachable from the internet on port 443.
> **Hop 1:** the instance allows IMDSv1, so a server-side request forgery bug returns its role credentials.
> **Hop 2:** that role can assume a second, more privileged role.
> **Hop 3:** the second role has \`s3:GetObject\` on a production bucket.
> **Target:** the bucket holds customer records classified as personal data.

Individually: one medium, one low, two informational findings. Together: a complete route to customer data. Breaking any single hop breaks the path. Enforcing IMDSv2 is a one-line change:

\`\`\`hcl
metadata_options {
  http_tokens = "required"  # IMDSv2 only
}
\`\`\`

A second common shape is identity-only: a CI/CD role with \`iam:PassRole\` and \`lambda:CreateFunction\` can create a function that runs as an administrator role. That is privilege escalation without touching a single vulnerable package. That is why identity is the backbone of most cloud paths; see [What is CIEM?](/learn/ciem).

## How attack path analysis works

1. **Build a graph**: resources, identities, network routes and data stores as nodes; permissions, trust relationships and reachability as edges.
2. **Mark entry points**: anything reachable from the internet, from a partner account, or from a lower-trust boundary.
3. **Mark targets**: your most valuable assets, ideally defined by data classification ([DSPM](/learn/dspm)) rather than by hand.
4. **Traverse**: find every route from entry to target, respecting real permission semantics, including transitive role assumption and resource policies.
5. **Rank**: by target value, path length, exploitability of each hop, and how many paths share a node.
6. **Map to MITRE ATT&CK**: label each hop with a technique so detection engineers can check coverage and run tabletop exercises.

## Attack path analysis vs attack path mapping vs attack path management

- **Attack path mapping** is the visual part: drawing the routes from entry to target so people can see them. Often done in a red-team or consulting engagement.
- **Attack path analysis** is the computation behind it: finding every route in the graph and ranking them by what they reach and how exploitable each hop is.
- **Attack path management** is the continuous programme: discover, analyse, prioritise, fix the hops that close the most paths, then re-validate that the path is gone. The cycle repeats as the environment changes.

Analysis done once is a snapshot. Cloud environments change with every deploy, so useful attack path work is continuous.

## Attack path analysis vs attack surface management

| | Attack path analysis | Attack surface management (ASM) |
| --- | --- | --- |
| Question | What can an attacker reach after getting in? | What can an attacker see and touch from outside? |
| Scope | Inside the environment: identities, permissions, internal networks, data | The external perimeter: domains, IPs, exposed services, certificates |
| Output | Ranked routes to critical assets, and choke points | An inventory of exposed assets and their weaknesses |
| Relationship | Uses ASM's exposed assets as entry points | Stops at the edge |

They work together: ASM finds the doors, attack path analysis shows where each door leads. Both feed continuous threat exposure management (CTEM) programmes.

## Attack path vs attack graph vs attack tree

- An **attack graph** models every possible route across an environment at once.
- An **attack path** is one route through that graph, from entry to target.
- An **attack tree** breaks a single attacker goal into sub-goals and steps. It is a planning tool rather than a map of your environment.

## Choke points: where to fix first

Once paths are computed, most environments show heavy convergence: many distinct paths routing through a handful of nodes, such as an over-permissive role attached to many services or a single peered network.

A [choke point](/learn/choke-point) is a node that appears in a disproportionate number of paths. Fixing one can remove more risk than closing many individual findings, which turns an unbounded backlog into a short, ordered list of fixes that each close many paths. Pair it with [cloud risk quantification](/learn/cloud-risk-quantification) when you need to explain the priority in business terms.

## Attack path analysis in cloud vs on-premises

On-premises, attack path analysis grew up around Active Directory. Tools such as BloodHound map how a low-privileged account can reach Domain Admin through group memberships, sessions and ACLs. In the cloud the edges are different: IAM policies, role trust, resource policies, security groups, Kubernetes RBAC and workload identities. The method is the same; the graph has to be built from cloud APIs. Kubernetes adds its own layer (see [What is KSPM?](/learn/kspm)), and running workloads add vulnerabilities (see [What is CWPP?](/learn/cwpp)).

## Attack path vs on-path attack

The terms look alike and are unrelated. An **on-path attack** (the newer name for a man-in-the-middle attack) is a single technique: an attacker positions themselves between two communicating parties to intercept or alter traffic. An **attack path** is a chain of weaknesses that leads from an entry point to a valuable asset. One is eavesdropping on a conversation; the other is route-finding across an environment. TLS everywhere and certificate validation defend against on-path attacks; breaking hops and choke points defends against attack paths.

## Attack path analysis best practices

1. **Define high-value targets by data.** Classification tells you which targets matter, so nobody has to guess.
2. **Model identity in full.** Include role assumption, resource policies and workload identities. Most cloud paths are identity paths.
3. **Fix choke points first.** One shared role or one network route can sit on many paths.
4. **Break the cheapest hop.** You do not need to fix every link. One broken link closes the path.
5. **Re-validate after each fix.** Confirm the path is gone. A finding marked resolved is not proof.
6. **Run it continuously.** A quarterly path review describes an environment that no longer exists.
7. **Map hops to MITRE ATT&CK** so detection covers the paths you cannot close yet.

## How Onam approaches attack path analysis

Onam keeps the signals attack path analysis joins in one platform across AWS, Azure, GCP, OCI, Alibaba Cloud, IBM Cloud and Kubernetes: posture checks, plus identity, network and data protection checks, on one graph. One honest limit: a path computed from configuration shows that a route is possible; it is not evidence that anyone has used it.

- [Onam Attack Path](/platform/attack-path)
- [What is CNAPP?](/learn/cnapp)
`,
    faqs: [
      {
        q: "What is attack path analysis?",
        a: "Attack path analysis finds the chains of weaknesses an attacker could link together to move from an entry point, such as the internet, to a high-value asset, such as a customer database. It joins configuration, identity, network, vulnerability and data findings into a graph and ranks the routes by what they reach.",
      },
      {
        q: "What is attack path mapping?",
        a: "Attack path mapping is the visual side of attack path work: drawing the routes an attacker could take from an entry point to critical assets, so security and engineering teams can see how individual weaknesses connect.",
      },
      {
        q: "What is attack path management?",
        a: "Attack path management is the continuous practice of discovering, analysing, prioritising and removing attack paths as the environment changes, then re-validating that each fixed path is gone.",
      },
      {
        q: "What is the difference between attack path analysis and attack surface management?",
        a: "Attack surface management inventories what is exposed from outside: domains, IPs and services. Attack path analysis shows what an attacker can reach after getting in, through identities, permissions and internal networks. ASM finds the doors; attack path analysis shows where they lead.",
      },
      {
        q: "What is a cloud attack path?",
        a: "A chain of individually low- or medium-severity cloud findings (for example an exposed instance, an over-permissive role and a readable bucket) that together create a route from the internet to sensitive data. Each link is minor; the chain is critical.",
      },
      {
        q: "What is a choke point in attack path analysis?",
        a: "A node that appears in a disproportionate number of attack paths, commonly an over-permissive role or a peered network. Fixing one choke point can remove many paths at once, which makes it the highest-leverage fix available.",
      },
      {
        q: "How is attack path analysis different from vulnerability scanning?",
        a: "Vulnerability scanning finds weaknesses in individual components and ranks them by CVSS. Attack path analysis determines whether those weaknesses connect to each other and to something valuable. A critical CVE with no path to anything ranks below a medium finding that completes a chain to your customer database.",
      },
      {
        q: "What is an on-path attack, and is it the same as an attack path?",
        a: "No. An on-path attack, formerly called man-in-the-middle, is a single technique where an attacker intercepts traffic between two parties. An attack path is a chain of configuration and identity weaknesses leading from an entry point to a high-value asset.",
      },
    ],
    related: [
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is DSPM?", href: "/learn/dspm" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is a choke point?", href: "/learn/choke-point" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "Onam Attack Path", href: "/platform/attack-path" },
      { label: "Attack paths vs. misconfigurations: chained findings", href: "/resources/blog/attack-path-4000-to-3" },
      { label: "MITRE ATT&CK for Cloud, mapped to your posture score", href: "/resources/blog/mitre-attack-cloud-mapping" },
      { label: "What is an agentic SOC?", href: "/learn/agentic-soc" },
    ],
  },

  {
    slug: "agentless-cloud-security",
    author: "anup-yadav",
    question: "What is agentless cloud security?",
    title: "What is Agentless Cloud Security? Agentless vs Agent-Based",
    excerpt:
      "Agentless cloud security assesses infrastructure and workloads without installing software on them. How snapshot scanning works and what it cannot see.",
    term: "Agentless cloud security",
    answer:
      "Agentless cloud security assesses cloud infrastructure and workloads without installing any software on them. Configuration is read through cloud provider APIs with read-only credentials, and workload contents are inspected by analysing point-in-time volume snapshots out-of-band, so nothing runs on the systems being scanned.",
    readTime: "6 min",
    body: `
## Why agentless became the default

Agent rollouts are where security programmes stall. Every agent needs a package, a supported-platform matrix, a rollout plan, an exception list for the machines it breaks, a version upgrade treadmill, and a renewed argument with the platform team every quarter.

Six months in, a typical programme sits at partial coverage. The uncovered remainder is disproportionately the legacy estate that most needs scanning. Worse, nobody can say with confidence which systems are uncovered, so the security posture report describes a subset of reality while reading like the whole.

Agentless inverts this. Coverage does not wait for a rollout, because nothing is installed on the workloads themselves.

## How agentless workload scanning works

Configuration assessment is straightforward: read the provider's APIs. Workload inspection is the interesting part:

1. The platform enumerates the volumes attached to each workload. Reading configuration needs only read-only access; creating and analysing snapshots needs more, which is why the scanning resources usually run in the customer's own account.
2. A **snapshot** is created using the cloud provider's native snapshot primitive.
3. A short-lived scan worker mounts and analyses the snapshot **inside the customer's own account**, orchestrated by native services such as AWS Step Functions, Azure Logic Apps or GCP Workflows.
4. Structured results (package inventory, configuration signals, findings) are relayed out. Raw disk contents never leave the environment.
5. The snapshot is deleted, and a reconciler sweeps orphaned artefacts so a failed scan cannot leave storage accruing cost.

A well-built scanner throttles concurrent snapshots per cloud so scanning does not compete with production for quota or IOPS.

## What agentless sees

- Complete package and OS inventory from the real installed software, not a manifest
- Vulnerabilities matched against what is present on disk
- Host configuration: users, keys, services, hardening state
- Secrets and credentials sitting on disk
- Malware and known-bad artefacts at rest

## What agentless cannot see

Honest limitations matter here, because vendors routinely gloss over them:

- **Live process execution.** Snapshot scanning is point-in-time. A process that spawns and exits between scans is invisible.
- **In-memory-only activity.** Fileless techniques that never touch disk leave no snapshot artefact.
- **Real-time blocking.** Agentless observes; it does not intercept a syscall and stop it.

Much of the first gap is covered without agents by reading cloud-native audit and flow logs such as CloudTrail, VPC Flow Logs and Azure Activity Log. That yields behavioural detection on the control plane and network without touching the workload. What genuinely requires an agent is host-level runtime prevention.

## Choosing between agentless and agent-based scanning

| | Agentless | Agent-based |
| --- | --- | --- |
| Coverage | Complete on day one | Whatever gets deployed |
| Deployment | None | Package, rollout, maintenance |
| Performance impact | None | CPU, memory, occasional instability |
| Runtime process telemetry | No | Yes |
| Real-time blocking | No | Yes |
| Point-in-time vs continuous | Point-in-time | Continuous |

Most mature programmes use agentless as the universal baseline, add log-based detection for behaviour, and deploy agents only on the narrow set of workloads that genuinely need runtime prevention. Starting with agents and hoping for coverage is the pattern that fails.

## Next steps

- [How Onam implements agentless scanning](/platform/agentless)
- [What is CWPP?](/learn/cwpp)
- [What is CSPM?](/learn/cspm)
`,
    faqs: [
      {
        q: "What is agentless cloud security?",
        a: "Security assessment that requires no software installed on the systems being scanned. Configuration is read through cloud provider APIs, and workload contents are inspected by analysing point-in-time volume snapshots out-of-band.",
      },
      {
        q: "Is agentless security less effective than agent-based?",
        a: "For coverage, configuration assessment and vulnerability detection, agentless is generally more effective because it reaches every supported workload without a per-machine rollout. Agents retain a genuine advantage for continuous runtime process telemetry and real-time blocking, which snapshot scanning cannot provide.",
      },
      {
        q: "Does agentless scanning send my data to the vendor?",
        a: "It should not. In a well-designed implementation, snapshot analysis runs inside your own cloud account and only structured findings (package lists, configuration signals, finding records) are transmitted. Raw disk images and file contents never leave your environment. This is worth verifying explicitly during evaluation.",
      },
      {
        q: "Does snapshot scanning increase cloud costs?",
        a: "Marginally and briefly. Snapshots are incremental and point-in-time, and should be deleted as soon as analysis completes. A reconciler that sweeps orphaned snapshots matters, because a failed scan that leaves snapshots behind will quietly accrue storage cost.",
      },
    ],
    related: [
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "Onam Agentless Scanning", href: "/platform/agentless" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "Wiz alternatives in 2026", href: "/resources/blog/wiz-alternatives" },
    ],
  },
  {
    slug: "cloud-risk-quantification",
    author: "anup-yadav",
    question: "What is cloud risk quantification?",
    title: "What is Cloud Risk Quantification? FAIR Explained",
    excerpt:
      "Cloud risk quantification expresses security exposure as a probable dollar loss, not a severity score. How the FAIR model works and what inputs it needs.",
    term: "Cloud risk quantification",
    answer:
      "Cloud risk quantification is the practice of expressing security risk as a financial figure, a probable dollar loss, rather than a severity label or a proprietary score. It commonly uses the FAIR model (Factor Analysis of Information Risk), which combines how often a loss event is likely to occur with how much that event would cost.",
    readTime: "6 min",
    body: `
## Why a severity score is not enough

Most cloud security tools rank risk with a label (critical, high, medium) or a proprietary number between 0 and 100. Both help with triage inside one tool. Both fall apart when someone senior asks the question a business cares about most: *how much?*

A severity score cannot be added to a risk register that speaks in currency, cannot be compared against the cost of the control that would fix it, and cannot be taken to a board or an insurer. Risk quantification exists to answer "how much" in the same units the rest of the business already uses: money.

## The FAIR model in one line

FAIR (Factor Analysis of Information Risk, published by The Open Group as the O-RT and O-RA standards) is an open standard for quantifying risk in financial terms. At its core it is a single relationship:

> **Risk = Loss Event Frequency × Loss Magnitude**

Loss Event Frequency is how often a damaging event is expected in a year. Loss Magnitude is what one such event would cost. Multiply them and you get an **Annualized Loss Expectancy (ALE)**: a dollar figure per year of exposure. The strength of FAIR is that each factor breaks down into smaller inputs you can estimate and inspect, rather than a black-box score.

## The FAIR inputs, named and defensible

A quantified figure is only as credible as the numbers behind it. A defensible model uses inputs that can be pointed at rather than invented:

- **Per-record cost**: an external benchmark such as the IBM *Cost of a Data Breach* report, which publishes average cost per breached record by industry.
- **Data sensitivity**: a multiplier reflecting how regulated or confidential the exposed data is (restricted data carries far more loss than public data).
- **Regulatory exposure**: a multiplier for the strictest applicable regime (for example GDPR), where fines and notification costs are material.
- **Blast radius**: how much a given weakness can reach, which is where a security graph and attack-path analysis feed the model: a finding on a path to a large sensitive store is worth more than the same finding in isolation.

Because every magnitude figure traces back to a published cost times transparent multipliers, an auditor or a skeptical executive can follow the arithmetic.

## Why a dollar figure is more useful than a risk score

A dollar figure travels where a score cannot. It slots directly into an enterprise risk register, frames a board conversation, and informs cyber-insurance decisions. It also changes prioritisation: once every exposure carries a price, the work queue re-sorts around *dollars of risk removed per fix*, which is rarely the same order as raw severity.

## What quantified risk does and does not promise

Quantification produces a defensible estimate. It is not a prophecy. Its value is in relative prioritisation and in giving leadership a currency-denominated view. It does not predict the exact cost of a future breach. Any specific figure shown in a demo or a model is illustrative until it is computed against real, named inputs for a real environment. Stated honestly, that is a strength: an estimate whose inputs are visible can be challenged and refined, which is exactly how a credible risk number should behave.

## Next steps

- [How Onam applies FAIR-style risk estimates](/platform/risk)
- [What is a cloud attack path?](/learn/cloud-attack-path): how blast radius is computed
- [What is a choke point?](/learn/choke-point)
`,
    faqs: [
      {
        q: "What is the FAIR model?",
        a: "FAIR (Factor Analysis of Information Risk) is an open standard for quantifying information risk in financial terms. It expresses risk as Loss Event Frequency multiplied by Loss Magnitude, producing an annualized dollar figure, and decomposes each factor into estimable, inspectable inputs.",
      },
      {
        q: "How is cloud risk measured in dollars?",
        a: "By estimating how often a loss event would occur and how much it would cost, then multiplying the two. Magnitude typically draws on external per-record breach costs, adjusted by data sensitivity, regulatory exposure and how much the weakness can reach.",
      },
      {
        q: "Is quantified cloud risk accurate?",
        a: "It is a defensible estimate, not a prediction of an exact future loss. Its value is in prioritising consistently and in giving leadership a currency figure they can act on. Because the inputs are named and external, the estimate can be challenged and refined over time.",
      },
    ],
    related: [
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
      { label: "What is a choke point?", href: "/learn/choke-point" },
      { label: "Onam Risk Quantification", href: "/platform/risk" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "The FAIR model for cloud security", href: "/resources/blog/fair-model-cloud-risk" },
      { label: "What is an agentic SOC?", href: "/learn/agentic-soc" },
    ],
  },
  {
    slug: "choke-point",
    video: "chokePoint",
    author: "anup-yadav",
    question: "What is a choke point in cloud security?",
    title: "Attack Path Choke Points: What They Are, Why Fix Them First",
    excerpt:
      "Choke points are the few resources that many attack paths pass through. Fix them first: one change cuts dozens of routes at once. How to find and rank them.",
    term: "Attack path choke point",
    answer:
      "A choke point is a single resource, often an over-privileged identity or a shared network node, that appears on a large number of distinct attack paths. Because so many routes pass through it, remediating one choke point removes more risk than fixing many isolated findings, which makes it the highest-leverage fix in a cloud environment.",
    readTime: "5 min",
    body: `
## How attack paths converge on a few choke points

Compute every route an attacker could take from an entry point to a valuable asset and a pattern almost always appears: hundreds of distinct paths do not spread evenly across the environment. They converge. A handful of nodes show up again and again, because so much of the cloud depends on them. That over-permissive role attached to many services. That one peered network. That shared secret.

Those high-convergence nodes are choke points, and they are the most useful output of attack-path analysis, because they turn an unbounded list of findings into a short, ordered list of fixes.

## What makes something a choke point

A choke point is not defined by its own severity. A role that looks unremarkable in a findings list can be the single most important thing to fix if a large share of attack paths route through it. Two properties matter:

- **Convergence**: how many distinct paths pass through the node.
- **Position**: whether it sits between many entry points and many high-value targets, rather than at a dead end.

A critical finding on a resource that reaches nothing is not a choke point. A medium finding that every path depends on is.

## Why fix choke points in an attack path first?

Because one fix removes many routes at once. Fixing findings one at a time treats symptoms. Fixing a choke point cuts the routes themselves. Remediating a single over-privileged role can invalidate dozens of paths at once. That removes more risk in one change than in a hundred isolated closures. This is the difference between working *down* a backlog and working *through* it: the same remediation budget, spent where it severs the most exposure.

## How choke points are ranked

Once paths are computed, each node is scored by how many paths it appears on, weighted by the value of the targets those paths reach and by how exploitable the surrounding hops are. The top few nodes (often the "Top 5") are surfaced first, so a team knows exactly where Monday's effort should go.

## Fixing them, and confirming the fix

Choke-point remediation follows the same discipline as any high-severity work, typically on windows such as Critical within 7 days, High within 30, and Medium within 90. The difference is leverage: because the fix removes many paths at once, its verification is visible. On the next scan, the paths that depended on it are gone, and the finding auto-resolves when the resource passes.

## Next steps

- [What is a cloud attack path?](/learn/cloud-attack-path)
- [How Onam surfaces choke points](/platform/attack-path)
- [What is cloud risk quantification?](/learn/cloud-risk-quantification)
`,
    faqs: [
      {
        q: "What is a choke point in an attack path?",
        a: "A single resource that appears on many distinct attack paths at once. Because so many routes depend on it, fixing that one node severs more paths, and removes more risk, than closing many isolated findings.",
      },
      {
        q: "How do you find choke points?",
        a: "Compute every attack path from entry points to valuable assets, then score each node by how many paths pass through it, weighted by the value of the targets those paths reach. The nodes with the highest convergence are the choke points.",
      },
      {
        q: "Why fix a choke point instead of the critical findings?",
        a: "Severity describes a finding in isolation; a choke point describes leverage. A modest-severity node that every path routes through can remove far more real risk when fixed than a critical finding on a resource an attacker cannot reach.",
      },
    ],
    related: [
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
      { label: "What is cloud risk quantification?", href: "/learn/cloud-risk-quantification" },
      { label: "Onam Attack Path Analysis", href: "/platform/attack-path" },
      { label: "Onam on AWS, Azure, Google Cloud, OCI and more", href: "/solutions" },
      { label: "How Onam compares to Wiz, Orca and Prisma Cloud", href: "/compare" },
      { label: "AI SAST remediation: what an AI code fix should and should not do", href: "/resources/blog/ai-sast-remediation-fix-branch" },
      { label: "What is an agentic SOC?", href: "/learn/agentic-soc" },
    ],
  },
  {
    slug: "kspm",
    author: "poonam-yadav",
    question: "What is KSPM (Kubernetes Security Posture Management)?",
    title: "What is KSPM? Kubernetes Security Posture Management Guide",
    excerpt:
      "What is KSPM? Kubernetes security posture management checks clusters for risky RBAC, pod settings and missing network policy. KSPM vs CSPM, CIS, checklist.",
    term: "Kubernetes Security Posture Management",
    answer:
      "KSPM (Kubernetes Security Posture Management) is the continuous assessment of Kubernetes clusters for misconfigurations and risky permissions. It reads cluster state through the Kubernetes API and checks RBAC, pod security settings, network policies, secrets and control-plane configuration against baselines such as the CIS Kubernetes Benchmark, then reports what is wrong and how to fix it.",
    readTime: "11 min",
    body: `
## KSPM at a glance

| Question | Answer |
| --- | --- |
| What does KSPM stand for? | Kubernetes Security Posture Management |
| What does it check? | RBAC, pod security context, network policy, secrets handling, admission control, control-plane and node configuration |
| How does it see the cluster? | Through the Kubernetes API with a read-only credential, plus node configuration where a benchmark asks for it |
| What does it measure against? | CIS Kubernetes Benchmark, CIS EKS / AKS / GKE benchmarks, NSA/CISA Kubernetes Hardening Guidance, Pod Security Standards |
| What does it not do? | Detect a live attack inside a running pod. That is runtime protection ([CWPP](/learn/cwpp)) |
| Where does it fit? | One component of a [CNAPP](/learn/cnapp), next to [CSPM](/learn/cspm), [CWPP](/learn/cwpp) and [CIEM](/learn/ciem) |

## Why Kubernetes needs its own posture management

A cloud posture tool reads the cloud provider's API. It can tell you an EKS cluster exists, which VPC it sits in, and whether its endpoint is public. It cannot tell you that a ServiceAccount inside that cluster is bound to cluster-admin, that a pod runs as UID 0 with the host filesystem mounted, or that no NetworkPolicy exists so every pod can reach every other pod.

Those objects live **inside** the cluster, behind the Kubernetes API. That is a different control plane with its own authentication, its own object model and its own failure modes. The cloud provider does not see them, so cloud posture management does not either.

That gap is where KSPM sits. It is not CSPM applied to Kubernetes; it is a separate evaluation against a separate API.

## How KSPM works

1. **Connect.** A read-only identity in the cluster, typically a ServiceAccount whose role allows \`get\`, \`list\` and \`watch\` on the objects being assessed.
2. **Inventory.** Enumerate namespaces, workloads (Deployments, DaemonSets, StatefulSets, Jobs, Pods), RBAC objects, Services and Ingresses, NetworkPolicies and admission webhooks.
3. **Evaluate.** Test every object against a baseline: CIS, Pod Security Standards or your own policy.
4. **Prioritise.** Rank findings by context: is the workload exposed, what can its ServiceAccount reach, does it run privileged?
5. **Remediate.** Fix the manifest or Helm chart at source. If you fix the live object, the next deploy reverts it.
6. **Prevent and repeat.** Add admission policy so the same violation cannot be deployed again, and re-evaluate continuously, because clusters change with every deploy.

## KSPM checklist: what KSPM checks

| Area | Typical findings |
| --- | --- |
| RBAC | ClusterRoleBindings granting cluster-admin, wildcard verbs or resources, subjects with \`escalate\`, \`bind\` or \`impersonate\`, broad \`get secrets\` or \`create pods/exec\` |
| Workload security context | Privileged containers, hostPID, hostIPC and hostNetwork, running as root, writable root filesystem, added Linux capabilities, missing seccomp profile |
| Network | No default-deny NetworkPolicy, Services exposed via LoadBalancer or NodePort without restriction, dashboards reachable from outside |
| Secrets | Secrets in environment variables, Secrets not encrypted at rest in etcd, ServiceAccount tokens auto-mounted where unused |
| Admission and supply chain | No admission control, Pod Security Admission not enforced, images from untrusted registries, \`:latest\` tags, unsigned images |
| Control plane and nodes | Anonymous auth enabled, kubelet read-only port open, audit logging off, outdated Kubernetes version |
| Resource hygiene | No CPU or memory limits, workloads in the \`default\` namespace, missing liveness and readiness probes |

## KSPM vs CSPM

| | KSPM | CSPM |
| --- | --- | --- |
| API it reads | Kubernetes API server | Cloud provider API |
| Sees a cluster as | Hundreds of objects: pods, roles, bindings, policies | One resource: an EKS, AKS or GKE cluster |
| Typical findings | cluster-admin bindings, privileged pods, no NetworkPolicy | Public cluster endpoint, control-plane logging off, over-broad node IAM role, no envelope encryption for Secrets |
| Usual baseline | CIS Kubernetes Benchmark, Pod Security Standards | CIS AWS / Azure / GCP Foundations Benchmarks |
| Who usually fixes it | Platform and application teams, in manifests and Helm charts | Cloud and infrastructure teams, in Terraform or the console |

Managed Kubernetes settings straddle both. The CIS EKS, AKS and GKE benchmarks exist for exactly that reason: they cover the cloud-side cluster settings and the in-cluster policies together, and drop the control-plane checks the provider now owns. You need both views. A cluster can be perfectly configured at the cloud layer and unsafe inside. See [What is CSPM?](/learn/cspm) for the cloud side.

## KSPM vs CWPP vs container image scanning

These three get used interchangeably and are not the same thing.

- **Container image scanning** looks at the image: which packages it contains and which have known CVEs. It answers *is this artefact vulnerable?*
- **KSPM** looks at the cluster: how workloads are configured, who can do what, what can talk to what. It answers *is this cluster configured safely?*
- **[CWPP](/learn/cwpp)** looks at the running workload: vulnerabilities inside it, process behaviour, runtime detection. It answers *is this workload exploitable, and is something happening right now?*

A vulnerable image (scanning) running as root (KSPM) that starts a reverse shell (CWPP) is one incident described by three tools. Treating any one of them as the whole picture is the common mistake.

## CIS Kubernetes Benchmark, NSA/CISA hardening and Pod Security Standards

**CIS Kubernetes Benchmark.** Published by the Center for Internet Security, it is the baseline auditors recognise. Its recommendations are grouped into control-plane components, etcd, control-plane configuration, worker nodes, and policies (RBAC, Pod Security, network policy, Secrets). For managed services, use the CIS EKS, AKS or GKE benchmark instead. The provider runs the control plane, so those versions keep the checks you can still act on.

**NSA/CISA Kubernetes Hardening Guidance.** Published jointly by the US National Security Agency and the Cybersecurity and Infrastructure Security Agency. Its themes map cleanly onto KSPM: scan containers and pods for vulnerabilities and misconfiguration, run them with least privilege, separate networks with network policy, use strong authentication and authorisation, enable audit logging, and review configuration regularly.

**Pod Security Standards.** Kubernetes' own policy levels (Privileged, Baseline and Restricted), enforced by the built-in Pod Security Admission controller through namespace labels. Most clusters should aim for Baseline everywhere and Restricted for application namespaces.

**NIST SP 800-190** (Application Container Security Guide) is a common addition for regulated environments once the CIS baseline is clean.

## Admission control: from finding problems to preventing them

KSPM reports what is already running. Admission control decides what is allowed to run. A mature programme uses both: KSPM finds the existing violations, and admission policy stops new ones from being deployed.

- **Pod Security Admission**: built in, enforces the Pod Security Standards per namespace, with \`enforce\`, \`audit\` and \`warn\` modes.
- **ValidatingAdmissionPolicy**: built-in policies written in CEL, without running a webhook.
- **Policy engines**: Kyverno and OPA Gatekeeper, for policies the built-ins cannot express, such as allowed registries or required labels.

Roll new policies out in \`audit\` or \`warn\` first, fix what they report, then switch to \`enforce\`. A good KSPM check is simply: *does this cluster have admission control at all, and is it enforcing or only auditing?*

## Why RBAC is the part that matters most

Image CVEs get the attention because there is a number attached to them. But the finding that most often converts a container compromise into a cluster compromise is an over-permissive ServiceAccount.

The chain is short and well-worn: a pod is compromised through the application, its ServiceAccount token is auto-mounted at a known path, that token is bound to a role with broad verbs, and the attacker now speaks to the API server with those permissions. Nothing in that sequence requires a CVE.

This is why KSPM findings should be read as a graph rather than a list. *Which subjects can reach which resources, and what does that let them do next?* is a more useful question than *how many High findings do we have?* Kubernetes RBAC is an entitlement problem. It is the same question [CIEM](/learn/ciem) answers for cloud IAM.

## KSPM examples: three findings and their fixes

**1. The default ServiceAccount is bound to cluster-admin.** Every pod in the namespace that does not name a ServiceAccount inherits full control of the cluster. Fix: bind a namespaced Role with only the verbs the workload uses, and stop mounting the token where it is not needed.

\`\`\`yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: default
  namespace: payments
automountServiceAccountToken: false
\`\`\`

**2. A pod runs privileged with the host filesystem mounted.** A container escape becomes a node compromise. Fix: drop privilege in the security context and enforce the Restricted Pod Security Standard on the namespace.

\`\`\`yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
  seccompProfile:
    type: RuntimeDefault
\`\`\`

**3. A namespace has no NetworkPolicy.** Every pod can reach every other pod in the cluster. Fix: apply a default-deny policy, then allow only the flows the application needs.

\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: payments
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
\`\`\`

## Where KSPM fits with cloud posture

A Kubernetes cluster is not an island. It runs on cloud infrastructure, its nodes have instance roles, and its workloads assume cloud identities through mechanisms like IRSA, EKS Pod Identity or GKE Workload Identity.

The interesting failures cross that boundary in both directions: a pod that assumes a node role which can read a production bucket; a cloud IAM policy that grants access to the cluster's control plane. Evaluating cluster posture and cloud posture separately produces two correct reports that both miss the path between them. That is the argument for running KSPM inside a [CNAPP](/learn/cnapp) rather than as a separate tool, and for [attack path analysis](/learn/cloud-attack-path) across both layers.

## KSPM best practices

1. **Connect read-only.** Posture assessment needs \`get\`, \`list\` and \`watch\`, not write access.
2. **Baseline against CIS first.** It is well understood, it is what auditors ask about, and it produces a finite list. Use the managed-service variant for EKS, AKS and GKE.
3. **Fix RBAC before image CVEs.** It is less satisfying and it removes more real risk.
4. **Add a default-deny NetworkPolicy.** Many clusters have none, and it is the single change that most reduces lateral movement.
5. **Fix at source.** Change the manifest, Helm chart or Kustomize overlay; patching the live object is undone by the next deploy.
6. **Turn findings into admission policy.** Every class of finding you fix twice should become a rule that blocks it.
7. **Re-evaluate continuously.** Clusters change with every deploy; a quarterly audit describes a cluster that no longer exists.

## KSPM tools

Open-source tools cover parts of the job well: **kube-bench** runs the CIS Kubernetes Benchmark checks on nodes, **Kubescape** (a CNCF project) scans clusters and manifests against CIS and NSA/CISA controls, and **Polaris** checks workload configuration best practices. **Kyverno** and **OPA Gatekeeper** handle the admission side.

Commercial KSPM is usually delivered as part of a CNAPP. When you compare options, ask: does it cover your managed and self-managed distributions, does it show RBAC as reachable paths rather than a list, does it connect a pod's identity to the cloud permissions it can assume, and does it re-evaluate continuously?

## How Onam approaches Kubernetes posture

Onam treats Kubernetes as one of the environments its posture engine covers, alongside AWS, Azure, GCP, OCI, Alibaba Cloud and IBM Cloud, with posture checks written for clusters. They use the same finding format as the cloud rules, so a cluster finding and the cloud finding it connects to are read in one place. One honest limit: posture rules evaluate configuration. They do not, on their own, detect an attack in progress inside a pod.

- [Onam Container & Kubernetes Security](/platform/container-security)
- [Onam on Kubernetes](/solutions/kubernetes)
`,
    faqs: [
      {
        q: "What is KSPM?",
        a: "KSPM (Kubernetes Security Posture Management) continuously checks Kubernetes clusters for misconfigurations and risky permissions (RBAC bindings, pod security settings, network policies, secrets handling and control-plane configuration) against baselines such as the CIS Kubernetes Benchmark, and reports what to fix.",
      },
      {
        q: "What is the difference between KSPM and CSPM?",
        a: "CSPM reads the cloud provider's API and sees a Kubernetes cluster as one resource: its endpoint, logging and node roles. KSPM reads the Kubernetes API and sees the objects inside it: RBAC bindings, pod security context, network policy, admission control. A cluster can be perfectly configured at the cloud layer and unsafe inside, so you need both.",
      },
      {
        q: "What is the difference between KSPM and CWPP?",
        a: "KSPM checks how the cluster and its workloads are configured. CWPP protects the workloads themselves: vulnerabilities inside them and, where supported, runtime behaviour such as unexpected processes. KSPM answers 'is this cluster configured safely?'; CWPP answers 'is this workload exploitable, or under attack?'",
      },
      {
        q: "Is KSPM part of CNAPP?",
        a: "Yes. KSPM is usually delivered as one component of a cloud-native application protection platform (CNAPP), alongside CSPM, CWPP and CIEM, so cluster findings can be correlated with the cloud configuration and identities around them.",
      },
      {
        q: "Does KSPM require an agent in the cluster?",
        a: "Assessing Kubernetes objects does not. They are readable through the Kubernetes API with a read-only credential. Node-level checks in the CIS benchmark, such as kubelet file permissions, need access to the node itself. Runtime detection is a different capability and typically needs something running in the cluster.",
      },
      {
        q: "What is the CIS Kubernetes Benchmark?",
        a: "A set of secure-configuration recommendations for Kubernetes published by the Center for Internet Security, covering control-plane components, etcd, worker nodes and policies such as RBAC, Pod Security and network policy. Separate CIS benchmarks exist for EKS, AKS and GKE, where the provider manages the control plane.",
      },
      {
        q: "What baseline should KSPM measure against?",
        a: "Start with the CIS Kubernetes Benchmark, or the CIS EKS, AKS or GKE variant for managed clusters. Pod Security Standards, the NSA/CISA Kubernetes Hardening Guidance and NIST SP 800-190 are common additions once the CIS baseline is clean.",
      },
      {
        q: "Which KSPM finding should be fixed first?",
        a: "Usually an RBAC one. Over-permissive ServiceAccounts and ClusterRoleBindings are what turn a single compromised pod into cluster-wide access, and unlike image CVEs they cannot be resolved by a rebuild.",
      },
    ],
    related: [
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
      { label: "Onam Container & Kubernetes Security", href: "/platform/container-security" },
      { label: "Onam on Kubernetes", href: "/solutions/kubernetes" },
      { label: "Kubernetes RBAC pitfalls that grant cluster-admin by accident", href: "/resources/blog/kubernetes-rbac-pitfalls" },
    ],
  },
  {
    slug: "code-security",
    author: "poonam-yadav",
    question: "What is code security?",
    title: "What is Code Security? SAST vs SCA vs IaC Scanning",
    excerpt:
      "What is code security? How SAST, SCA, DAST, IaC scanning and secret detection fit together, what security as code means, and how to gate a pipeline.",
    term: "Code Security",
    answer:
      "Code security is the practice of finding and fixing security defects in everything that builds a system before it is deployed. That covers application source code, open-source dependencies, infrastructure-as-code templates, container images and pipeline configuration. It combines static analysis (SAST), dependency analysis (SCA), IaC scanning and secret detection, run automatically on every change.",
    readTime: "11 min",
    body: `
## Code security at a glance

| Question | Answer |
| --- | --- |
| What does it cover? | Your source code, third-party dependencies, IaC templates, container images, CI/CD configuration |
| Main techniques | SAST, SCA, IaC scanning, secret detection, plus DAST against the running app |
| When does it run? | IDE and pre-commit, pull request, build, and before deploy |
| What does it not do? | Prove a finding is exploitable in production. That needs runtime and cloud context |
| Related practice | Security as code: writing security policy itself as versioned, testable code |
| Where does it fit? | The "code" layer of a [CNAPP](/learn/cnapp), feeding [CSPM](/learn/cspm), [KSPM](/learn/kspm) and [CWPP](/learn/cwpp) |

## What code security covers

Most of what runs in production was not written by your team. A typical service is your code, a large tree of open-source packages, a base image, Terraform or CloudFormation that creates the cloud resources, Helm charts or manifests that deploy it, and a pipeline that holds the credentials to do all of that. Each layer can carry a defect, and each needs a different technique to find it.

## SAST vs SCA vs IaC scanning

| | SAST | SCA | IaC scanning |
| --- | --- | --- | --- |
| Scans | Your own source code | Third-party and open-source dependencies | Terraform, CloudFormation, Bicep, Helm, Kubernetes manifests |
| Finds | Injection, unsafe deserialisation, path traversal, weak crypto | Packages with known CVEs, licence problems, outdated versions | Public storage, open security groups, missing encryption, privileged pods |
| Runs code? | No | No | No |
| Main weakness | False positives where it cannot prove a path is unreachable | Reports a vulnerable package whether or not the vulnerable function is called | Only sees what is in the template, not changes made in the console |
| Typical open-source tools | Semgrep, CodeQL | OWASP Dependency-Check, Trivy, Grype | Checkov, Trivy (formerly tfsec), KICS |

**DAST (dynamic application security testing)** is the fourth technique. It exercises the running application from outside, so it finds what is genuinely reachable, including configuration and deployment problems no static tool sees, but only on paths it manages to reach.

**Secret detection** cuts across all of them: credentials in source, in commit history, in image layers, in pipeline variables and in committed state files. Tools such as Gitleaks and TruffleHog run as pre-commit hooks and in CI. See [What is cloud secrets management?](/learn/secrets-management).

An **SBOM** (software bill of materials, in SPDX or CycloneDX format) is the inventory SCA produces. Keep one per build, so "which running services contain this package?" is a query rather than a project.

## What is IaC scanning?

IaC scanning evaluates infrastructure-as-code against security policy before anything is created. It is the earliest point to catch a cloud misconfiguration: the template that *will* create a public bucket, rather than the public bucket.

Scan in two places. The **template** in the pull request catches the mistake when it is cheap to fix. The **plan** (\`terraform plan\` output) catches what the template resolves to once variables and modules are filled in. A module default can open a port that the template never mentions.

## What is security as code?

**Security as code** means writing security policies, controls and tests as versioned code that runs automatically, instead of as documents and manual reviews. Examples: an OPA or Kyverno policy that rejects privileged pods; a Checkov custom rule that blocks unencrypted databases; a pipeline step that fails on a leaked credential.

The difference from code security is direction. **Code security** scans code for defects. **Security as code** turns security rules themselves into code that is reviewed in pull requests, tested, and enforced by the pipeline. Mature teams do both: the scanners are the checks, and security as code is how the policy those checks enforce is written down and versioned.

## Why console fixes come back after the next deploy

A posture tool reports a storage bucket with public access. An engineer opens the cloud console, unchecks the box and marks the finding resolved. The next \`terraform apply\` recreates the bucket exactly as the template describes it. It is public again, because the template was never changed.

The finding returns, gets re-triaged, gets fixed in the console again. Everyone is working; nothing is improving.

**The fix has to land where the resource is defined.** That means knowing which template, repository and line produced a given running resource. That connects the code side to the runtime side rather than running two programmes that never meet.

## Code security examples: three findings and their fixes

**1. IaC: a bucket created without a public-access block.** The scanner flags the template in the pull request. Make the fix in the template rather than the console:

\`\`\`hcl
resource "aws_s3_bucket_public_access_block" "exports" {
  bucket                  = aws_s3_bucket.exports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
\`\`\`

**2. SAST: SQL built from user input.** The analyser traces a request parameter into a query string. Fix: use a parameterised query.

\`\`\`python
# Before: cursor.execute(f"SELECT * FROM orders WHERE id = {order_id}")
cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
\`\`\`

**3. Secret detection: a cloud access key in a config file.** Deleting the line is not enough; the key is in commit history. Fix: revoke and rotate the key first, then remove it from history, then move the value to a secrets manager and block the pattern with a pre-commit hook.

## Reachability: which code security findings matter

A dependency scan on a mature service can return hundreds of findings. Fixing them in CVSS order sounds reasonable and wastes most of the effort, because severity describes the vulnerability, not your exposure to it. Three questions change the order:

1. **Is the vulnerable function called?** A critical CVE in a code path the application never executes is not a critical risk to that application.
2. **Is the workload reachable?** The same container behind an internal service and behind an internet-facing load balancer carries very different risk.
3. **What can it reach next?** A vulnerable workload with a read-only role is contained. The same workload with a role that can assume other roles is an entry point. See [attack path analysis](/learn/cloud-attack-path) and [CIEM](/learn/ciem).

None of those can be answered from the code alone, which is why code findings become useful when they are joined to runtime and cloud context.

## Where code security belongs in the pipeline

| Stage | What runs | What it should block |
| --- | --- | --- |
| IDE / pre-commit | Secret detection, fast SAST | Any credential, always |
| Pull request | SAST on the diff, SCA on changed dependencies, IaC policy | New Critical or High findings on changed code |
| Build | Image scan, SBOM generation | Base images with known critical CVEs |
| Pre-deploy | IaC policy against the plan | Plans that would violate posture policy |
| Runtime | Posture, reachability, drift | Nothing. It reports, because blocking here breaks production |

The rule that keeps this survivable: **gate on the delta, not the backlog.** A pipeline that fails on every pre-existing finding gets switched off. One that fails only on newly introduced findings holds the line while the backlog is worked separately.

## Code security best practices

1. **Detect secrets before code leaves the laptop**, not after it reaches the default branch.
2. **Prioritise SCA by reachability** as well as CVSS.
3. **Scan IaC against the plan**, so misconfigurations are prevented rather than reported.
4. **Fix at source.** Every runtime finding should trace back to the template and repository that produced it.
5. **Write policy as code.** Version it, review it and test it like any other code.
6. **Protect the pipeline itself.** Branch protection, least-privilege CI tokens and short-lived cloud credentials through OIDC. The pipeline holds the keys to production.
7. **Keep one inventory across code and cloud**, so a new CVE can be traced to running workloads in one query.

## How Onam approaches code security

Onam's cleared figures in this area cover the platforms code lives on and the cloud it deploys to. GitHub, GitLab and Bitbucket Cloud are among the SaaS apps it covers, with a CIS rule pack for GitLab; its cloud posture checks also cover secrets and key management, and application and API settings. One honest limit: GitHub and Bitbucket Cloud have posture checks but no CIS rule pack yet.

- [Onam Code Security](/platform/code-security)
- [Onam SaaS Security (GitHub, GitLab)](/platform/saas-security)
`,
    faqs: [
      {
        q: "What is code security?",
        a: "Code security is finding and fixing security defects in everything that builds a system (source code, open-source dependencies, infrastructure-as-code, container images and pipeline configuration) before deployment, using SAST, SCA, IaC scanning and secret detection on every change.",
      },
      {
        q: "What is the difference between SAST, SCA and IaC scanning?",
        a: "SAST analyses your own source code for insecure patterns such as injection. SCA inventories third-party dependencies and matches them against known vulnerabilities. IaC scanning checks infrastructure templates such as Terraform and Kubernetes manifests for misconfigurations before they are deployed. Each finds a different class of problem.",
      },
      {
        q: "What is the difference between SAST and DAST?",
        a: "SAST reads source code without running it and can see paths that tests never execute. DAST tests the running application from outside and finds what is genuinely reachable, including deployment problems, but only on the paths it manages to exercise. They complement each other.",
      },
      {
        q: "What is security as code?",
        a: "Security as code is writing security policies, controls and tests as versioned code that runs automatically in the pipeline. Examples are an admission policy that rejects privileged pods, or a rule that blocks unencrypted databases. It replaces documents and manual review.",
      },
      {
        q: "What is IaC scanning?",
        a: "IaC scanning evaluates infrastructure-as-code (Terraform, CloudFormation, Bicep, Helm charts and Kubernetes manifests) against security policy before resources are created, so misconfigurations such as public storage or open security groups are caught in the pull request.",
      },
      {
        q: "Why do cloud misconfigurations come back after being fixed?",
        a: "Because they were fixed in the console while the infrastructure-as-code template that created them was left unchanged. The next apply recreates the original configuration. A fix only holds when it lands where the resource is defined.",
      },
      {
        q: "Should a build fail on every security finding?",
        a: "No. Gate on newly introduced findings and work the existing backlog separately. A pipeline that fails on every pre-existing issue tends to be switched off or bypassed, which is worse than no gate.",
      },
      {
        q: "What is reachability analysis in dependency scanning?",
        a: "Determining whether the vulnerable function in a dependency is invoked by your application, and whether the workload is exposed. It turns a long dependency report into a short list you can act on.",
      },
    ],
    related: [
      { label: "What is cloud secrets management?", href: "/learn/secrets-management" },
      { label: "What is KSPM?", href: "/learn/kspm" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is CNAPP?", href: "/learn/cnapp" },
      { label: "SBOM vs SCA: what is the difference?", href: "/learn/sbom-vs-sca" },
      { label: "What is SAST?", href: "/learn/sast" },
      { label: "Onam Code Security", href: "/platform/code-security" },
      { label: "IaC security scanning: fix at source", href: "/resources/blog/iac-security-scanning-fix-at-source" },
    ],
  },
  {
    slug: "sbom-vs-sca",
    author: "anup-yadav",
    question: "SBOM vs SCA: what is the difference?",
    title: "SBOM vs SCA: Differences, Formats and How They Work Together",
    excerpt:
      "SBOM vs SCA: SCA is the analysis that finds and checks your open-source components; an SBOM is the inventory it produces. Formats, NTIA fields and how to use both.",
    term: "Software Bill of Materials vs Software Composition Analysis",
    answer:
      "SCA (software composition analysis) is the process that finds the open-source and third-party components in an application and checks them for known vulnerabilities and licence problems. An SBOM (software bill of materials) is the document that lists those components and their versions in a standard format such as CycloneDX or SPDX. SCA is the analysis; the SBOM is the inventory.",
    readTime: "8 min",
    body: `
## SBOM vs SCA at a glance

| | SBOM | SCA |
| --- | --- | --- |
| What it is | A document: an inventory of components | A process: analysis of those components |
| Main question | What is in this software? | Which of these components put us at risk? |
| Output | A CycloneDX or SPDX file, usually JSON | Findings: vulnerable packages, licence issues, upgrade advice |
| Who asks for it | Customers, procurement, regulators, auditors | Developers and security teams |
| Changes when | The software changes | The software changes **or** a new vulnerability is published |
| Can exist without the other? | Yes, but it is just a list | Yes, but without an SBOM the result is hard to share or prove |

The short version: **SCA produces an SBOM, and an SBOM is what you re-check with SCA.** They are two sides of the same job, not competing tools.

## What is an SBOM?

A software bill of materials is a machine-readable list of every component in a piece of software: each open-source library, its exact version, where it came from and how it relates to the others. It is the software equivalent of an ingredients list.

The US NTIA defined the minimum elements an SBOM should carry in 2021:

| NTIA minimum element | Example |
| --- | --- |
| Supplier name | The organisation that publishes the component |
| Component name | \`lodash\` |
| Version | \`4.17.21\` |
| Other unique identifiers | A package URL (purl) such as \`pkg:npm/lodash@4.17.21\` |
| Dependency relationship | Which component includes which |
| Author of the SBOM data | Who or what generated the SBOM |
| Timestamp | When it was generated |

An SBOM on its own says nothing about risk. A list that includes a vulnerable version is still a correct SBOM.

## What is SCA?

Software composition analysis reads your manifests and lockfiles (for example \`package-lock.json\`, \`requirements.txt\`, \`pom.xml\` or \`go.mod\`), works out which components and versions you ship, and matches them against vulnerability databases such as OSV and the NVD. Most SCA tools also classify licences and flag those that break your policy, such as strong copyleft in a product you distribute.

Good SCA ranks what it finds. A long list sorted only by CVSS sends the team after theoretical criticals while an actively exploited medium waits. Useful signals on top of CVSS are:

- **EPSS**, the probability that a vulnerability will be exploited in the next 30 days.
- **CISA KEV**, the US list of vulnerabilities known to be exploited.
- **Fix availability**: whether an upgraded version exists.
- **Reachability**: whether your code actually calls the vulnerable function.

## How SBOM and SCA work together

1. **Generate** the SBOM in the build, from the same lockfiles the SCA scan reads, so the two never disagree.
2. **Scan** it with SCA and fix or accept what matters before release.
3. **Publish** the SBOM to customers who ask for it, with VEX statements that say which listed vulnerabilities do not affect you and why.
4. **Re-scan** stored SBOMs when new advisories are published. The software did not change, but its risk did. This is where an SBOM earns its keep: you can answer "are we affected?" for each stored release without rebuilding it.
5. **Compare** SBOMs between releases to see what was added, removed or upgraded.

## CycloneDX vs SPDX

| | CycloneDX | SPDX |
| --- | --- | --- |
| Maintained by | OWASP | The Linux Foundation; published as ISO/IEC 5962:2021 |
| Origins | Application security and supply chain risk | Open-source licence compliance |
| Strengths | Vulnerabilities and VEX in the same document, services, hardware and AI models | Detailed licence and file-level information |
| Common file types | JSON, XML | JSON, tag-value, RDF, YAML |

Both satisfy the NTIA minimum elements. Pick the one your customers and tools already read; converters exist in both directions.

## Why SBOMs are now required

US Executive Order 14028 (May 2021) made providing an SBOM part of the secure-software expectations for suppliers to the US federal government, and the EU Cyber Resilience Act requires manufacturers of products with digital elements to draw up an SBOM as part of their technical documentation. Large buyers increasingly ask for one in security questionnaires as well.

## Common mistakes

- **Treating the SBOM as the security control.** It is an inventory. Without SCA on top, nobody is told when a listed component becomes dangerous.
- **Generating it from the manifest only.** Without a lockfile, transitive dependencies are missing and versions are guesses.
- **Generating it once.** An SBOM describes one build. Each release needs its own.
- **Sending raw CVE lists to customers.** Add VEX so they can see which findings you have assessed as not affecting the product.

## How Onam approaches SCA and SBOMs

Onam Code Security parses manifests and lockfiles itself across Python, npm, Java, Go, Rust, Ruby, .NET and PHP, matches each component against OSV and the NVD, and ranks each matched vulnerability with EPSS and CISA KEV as well as CVSS. The same component list is written out as a CycloneDX 1.5 SBOM with package URLs. You can also upload a CycloneDX or SPDX JSON SBOM from another tool, compare two SBOMs, record VEX statements, and run licence-policy and NTIA minimum-elements checks. One honest limit: Onam does not check call-graph reachability, so a package is reported whenever it is present at an affected version.

- [Onam dependency analysis (SCA) and SBOM](/platform/code-security/sca-sbom)
- [Dependencies and SBOM documentation](/docs/code-security/sca-sbom)
- [What is code security?](/learn/code-security)
`,
    faqs: [
      {
        q: "What is the difference between an SBOM and SCA?",
        a: "SCA (software composition analysis) is the process of finding the third-party components in an application and checking them for known vulnerabilities and licence problems. An SBOM is the document that lists those components and versions in a standard format. SCA is the analysis; the SBOM is the inventory it produces and later re-checks.",
      },
      {
        q: "Does SCA generate an SBOM?",
        a: "Most SCA tools can, because they already build the component list an SBOM needs. Generate it from the lockfile in the build so the SBOM and the scan results describe exactly the same release.",
      },
      {
        q: "Is an SBOM enough for supply chain security?",
        a: "No. An SBOM is an inventory and says nothing about risk on its own. It becomes useful when it is scanned for vulnerabilities, re-checked when new advisories appear, and shared with VEX statements that explain which findings do not apply.",
      },
      {
        q: "Should I use CycloneDX or SPDX?",
        a: "Use the format your customers and tools already read. CycloneDX, maintained by OWASP, is strong on vulnerabilities and VEX. SPDX, from the Linux Foundation and published as ISO/IEC 5962:2021, is strong on licence detail. Both meet the NTIA minimum elements.",
      },
      {
        q: "What are the NTIA minimum elements of an SBOM?",
        a: "Supplier name, component name, version, other unique identifiers such as a package URL, the dependency relationship, the author of the SBOM data, and a timestamp.",
      },
      {
        q: "What is VEX?",
        a: "VEX (Vulnerability Exploitability eXchange) is a statement that says whether a product is affected by a specific vulnerability in one of its components: not affected, affected, fixed or under investigation, with a reason. It stops customers chasing CVEs you have already assessed.",
      },
    ],
    related: [
      { label: "What is SAST?", href: "/learn/sast" },
      { label: "What is code security?", href: "/learn/code-security" },
      { label: "What is CWPP?", href: "/learn/cwpp" },
      { label: "Onam dependency analysis (SCA) and SBOM", href: "/platform/code-security/sca-sbom" },
      { label: "How to find MCP servers and SDKs in your SBOM", href: "/resources/blog/find-mcp-sdks-in-your-sbom" },
    ],
  },
  {
    slug: "sast",
    author: "anup-yadav",
    question: "What is SAST (Static Application Security Testing)?",
    title: "What is SAST? Static Application Security Testing Explained",
    excerpt:
      "What is SAST? Static application security testing reads source code without running it to find injection, XSS and other flaws. How it works, SAST vs DAST vs SCA, and false positives.",
    term: "Static Application Security Testing",
    answer:
      "Static application security testing (SAST) analyses an application's source code, bytecode or binaries without running it, to find security flaws such as SQL injection, cross-site scripting, path traversal and hard-coded secrets. Because it reads the code directly, it can run early in development, often on every pull request, before the application is ever deployed.",
    readTime: "9 min",
    body: `
## SAST at a glance

| Question | Answer |
| --- | --- |
| What does it scan? | Your own source code (some tools also bytecode or binaries) |
| Does it run the app? | No. It reads the code |
| What does it find? | Injection, XSS, path traversal, unsafe deserialisation, weak cryptography, hard-coded secrets |
| When does it run? | In the IDE, on pull requests and in the build |
| Main weakness | False positives, and no view of runtime configuration |
| Complements | [SCA](/learn/sbom-vs-sca) for dependencies and DAST for the running app |

## How SAST works

A SAST engine parses each file into a syntax tree and runs rules over it. Rules come in roughly three kinds, and the difference matters for how much you can trust a result:

| Rule kind | What it checks | Example | How much it proves |
| --- | --- | --- | --- |
| Text pattern | A risky string or call appears | A call to \`eval\` or a string that looks like a password | Little: it needs a person to look |
| Code structure | A risky construct in the syntax tree | A cookie created without the \`Secure\` flag | More: the construct is really there |
| Data flow (taint) | Untrusted input reaches a dangerous call without being cleaned | A request parameter flows into a SQL query | Most: it shows the path |

Data-flow analysis tracks **sources** (where untrusted input enters, such as request parameters), **sinks** (dangerous calls such as a database query or a shell command) and **sanitisers** (functions that make the input safe). A finding is raised when input can travel from a source to a sink without passing a sanitiser. Better engines follow that path from one function into another and across files.

## What SAST finds

Most SAST findings map to a CWE and to an OWASP Top 10 category:

- **Injection** (SQL, command, LDAP, template): CWE-89, CWE-78
- **Cross-site scripting**: CWE-79
- **Path traversal**: CWE-22
- **Unsafe deserialisation**: CWE-502
- **Weak or misused cryptography**: CWE-327
- **Hard-coded credentials and secrets**: CWE-798
- **Server-side request forgery**: CWE-918

## SAST vs DAST vs SCA

| | SAST | DAST | SCA |
| --- | --- | --- | --- |
| Tests | Your own source code | The running application, from outside | Third-party dependencies |
| Needs the app running? | No | Yes | No |
| Sees | Every code path, including ones tests never reach | Only what it can reach and exercise | Which components and versions you ship |
| Finds | Flaws in code you wrote | Exploitable behaviour and deployment problems | Known CVEs and licence issues |
| Typical noise | False positives | False negatives on unexplored paths | Long lists without exploit context |

They answer different questions, so mature teams run all three. See [SBOM vs SCA](/learn/sbom-vs-sca) for the dependency side.

## Why SAST produces false positives

A pattern rule cannot tell a safe use from an unsafe one, so it flags both. When every match is reported as high severity, developers learn to ignore the report, and the one real injection path gets closed with the noise. Three practices help:

1. **Separate proven issues from things to review.** A data-flow finding with a source-to-sink path is a different thing from a pattern hit, and should be labelled differently.
2. **Gate only on new findings.** Fail the pull request for issues it introduces; work the existing backlog separately.
3. **Tune per repository.** Suppress a rule with a recorded reason instead of switching the scanner off.

## SAST and programming languages

Language support is where SAST tools differ most. A tool can "support" a language with a handful of text patterns or with full data-flow analysis, and the results are not comparable. When you evaluate a tool for Java, Kotlin, Scala, C#, PHP or any other language, ask:

- Does it have **data-flow** rules for this language, or only patterns?
- Does it understand the **frameworks** you use (for example Spring, Django, Express or Laravel), so it knows where input enters?
- Does it follow data **across files**?

## How to add SAST to a pipeline

1. Run it on every pull request, scanning the changed code, and comment findings inline.
2. Block merges only on new high-confidence issues.
3. Run a full scan of the default branch on a schedule to catch rules added since.
4. Scan for secrets in the same pass; a leaked key is often the fastest way in.
5. Track mean time to fix, not the size of the backlog.

## How Onam approaches SAST

Onam Code Security runs Onam's own static analysis engine over C, C++, C#, Go, Java, JavaScript, TypeScript, Kotlin, PHP, Python, Ruby, Scala and Swift. Data-flow rules follow untrusted input across functions and files within a repository, and results are split into security issues the engine can show and hotspots a person should confirm, each with its CWE and OWASP category. Secret detection runs in the same pass. One honest limit: C and C++ get code-structure and pattern rules only, without data-flow analysis, and Rust is not analysed yet.

- [Onam static analysis (SAST)](/platform/code-security/sast)
- [SAST documentation](/docs/code-security/sast)
- [What is code security?](/learn/code-security)
`,
    faqs: [
      {
        q: "What is SAST?",
        a: "SAST (static application security testing) analyses source code, bytecode or binaries without running the application, to find security flaws such as SQL injection, cross-site scripting, path traversal and hard-coded secrets early in development.",
      },
      {
        q: "What is the difference between SAST and DAST?",
        a: "SAST reads the source code without running it and can see paths tests never reach, but it produces false positives. DAST attacks the running application from outside and finds what is really exploitable, but only on the paths it manages to exercise. They complement each other.",
      },
      {
        q: "What is the difference between SAST and SCA?",
        a: "SAST looks for flaws in the code your team wrote. SCA (software composition analysis) looks at the open-source and third-party components you depend on and matches them against known vulnerabilities and licence rules.",
      },
      {
        q: "Why does SAST have so many false positives?",
        a: "Pattern rules cannot tell a safe use of a risky call from an unsafe one, so they flag both. Tools that separate data-flow findings (with a source-to-sink path) from pattern matches, and pipelines that gate only on new issues, keep the noise manageable.",
      },
      {
        q: "When should SAST run?",
        a: "On every pull request for the changed code, with a scheduled full scan of the main branch. Running it in the IDE as well catches issues before they are committed.",
      },
      {
        q: "What is taint analysis in SAST?",
        a: "Taint analysis tracks untrusted input from where it enters the application (a source) to a dangerous operation (a sink), and raises a finding when the input arrives without passing through a sanitiser. It is the most reliable kind of SAST rule.",
      },
    ],
    related: [
      { label: "SBOM vs SCA: what is the difference?", href: "/learn/sbom-vs-sca" },
      { label: "What is code security?", href: "/learn/code-security" },
      { label: "What is cloud secrets management?", href: "/learn/secrets-management" },
      { label: "Onam static analysis (SAST)", href: "/platform/code-security/sast" },
      { label: "IaC security scanning: fix at source", href: "/resources/blog/iac-security-scanning-fix-at-source" },
    ],
  },
  {
    slug: "secrets-management",
    author: "poonam-yadav",
    question: "What is cloud secrets management?",
    title: "What is Secrets Management? Keys and Rotation Explained",
    excerpt:
      "Cloud secrets management: how credentials, keys and tokens are stored, accessed, rotated and audited, why hardcoded secrets persist, and where KMS fits.",
    term: "Cloud Secrets Management",
    answer:
      "Cloud secrets management is the practice of storing, distributing, rotating and auditing credentials such as API keys, database passwords, tokens and certificates, so that no application holds a long-lived secret in code or configuration. Secrets live in a dedicated store, are fetched at runtime, and every access is logged.",
    readTime: "7 min",
    body: `
## Secrets distribution is the hard part

Nearly every team has a secrets store. Very few have a secrets *problem* that the store alone solves, because the hard part was never where to keep a secret. It was how an application gets one at the moment it needs it, without a human pasting it somewhere first.

That gap is where secrets end up in places they should not be: an environment variable in a task definition, a Kubernetes Secret mounted as plaintext, a CI variable, a Terraform state file, a Slack message from 2023, a commit from a Friday afternoon.

Each of those is a copy. A secret with copies cannot be rotated, because nobody knows how many there are.

## How cloud secrets leak

| Failure | Why it happens | What it enables |
| --- | --- | --- |
| Hardcoded credentials | Fastest path to a working build | Anyone with repository read access has production access |
| Long-lived static keys | Rotation breaks things, so nobody rotates | A key leaked in 2022 still works today |
| Secrets in environment variables | Every runtime supports it | Readable by any process, and printed by most crash handlers |
| Over-broad key policies | Least privilege is fiddly to get right | One compromised service decrypts everything |
| No audit trail | Access logging is off by default in places | A leak is undetectable and its blast radius unknowable |
| Secrets in state and logs | A side effect, never a decision | Copies accumulate where nobody looks |

## Secrets management and key management are not the same thing

They get conflated because the same vendors sell both.

**Key management (KMS)** deals with cryptographic keys: generating them, controlling who may encrypt or decrypt with them, and ideally never letting the key material leave the boundary. The question is *who may perform this cryptographic operation?*

**Secrets management** deals with credential values: storing them, handing them to workloads, rotating them and recording who fetched what. The question is *which identity may read this value right now?*

They meet at encryption at rest, since a secrets store encrypts its contents with a key from KMS. But a well-run KMS does not stop a database password appearing in a container image.

## Why secret rotation is hard

Rotation is where most programmes stall, and the reason is mechanical rather than cultural: rotating a secret means every consumer must pick up the new value without an outage, and most consumers read their secret exactly once at startup.

The approaches that work in practice all remove the long-lived secret rather than rotating it faster:

- **Workload identity.** The workload authenticates as itself (an instance role, IRSA, Workload Identity, a federated OIDC token) and receives short-lived credentials. There is no static secret to leak.
- **Dynamic secrets.** The store creates a credential on request with a short lease and revokes it after.
- **Dual-secret rotation.** Two valid credentials at a time, so the new one is deployed before the old one is revoked.

Everything else is scheduling pain around a design that assumed secrets are permanent.

## What good looks like

1. **No secret in source, ever**: enforced by a pre-commit hook and a repository scan, not by review.
2. **One store per environment**, with access granted to identities rather than people.
3. **Short-lived by default.** Workload identity where the platform supports it; leases where it does not.
4. **Every access audited**, with alerts on access from an unexpected identity or region.
5. **Scoped keys.** One key per data domain, so one compromise does not decrypt the estate.
6. **Detection in the pipeline and at rest**: scanning repositories, images, IaC, CI configuration and cloud resource metadata, because that is where copies accumulate.

The last point is the one most often missed: a secrets programme that only inspects the secrets store is auditing the one place secrets are handled correctly.
`,
    faqs: [
      {
        q: "What is the difference between secrets management and key management?",
        a: "Key management (KMS) controls cryptographic keys and who may encrypt or decrypt with them. Secrets management stores and distributes credential values (passwords, API keys, tokens) to the workloads that need them. A secrets store usually uses KMS to encrypt itself, but they answer different questions.",
      },
      {
        q: "Why are hardcoded secrets still so common?",
        a: "Because they work immediately and the alternative requires the workload to have an identity before it has a credential. The fix is rarely a policy; it is making the correct path as fast as the wrong one, then scanning to catch what slips through.",
      },
      {
        q: "How often should cloud secrets be rotated?",
        a: "Frequency matters less than lifetime. A secret rotated every 90 days is still valid for 90 days if it leaks on day one. Short-lived credentials issued to a workload identity remove the question rather than answering it.",
      },
      {
        q: "Where do leaked cloud secrets usually come from?",
        a: "Copies rather than the store itself: source control, container image layers, CI variables, Terraform state, environment variables and log output. Any secrets programme that only inspects the vault is inspecting the one place things are done correctly.",
      },
    ],
    related: [
      { label: "What is CIEM?", href: "/learn/ciem" },
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "Onam Encryption & Key Security", href: "/platform/encryption" },
      { label: "Onam CIEM", href: "/platform/ciem" },
      { label: "Onam Code Security", href: "/platform/code-security" },
    ],
  },
  {
    slug: "cloud-asset-inventory",
    author: "poonam-yadav",
    question: "What is a cloud asset inventory?",
    title: "Cloud Asset Inventory: AWS, Azure, GCP and Multi-Cloud Guide",
    excerpt:
      "Cloud asset inventory explained: what to record, how to build one for AWS, Azure and GCP, native tools compared, and when you need a multi-cloud inventory.",
    term: "Cloud Asset Inventory",
    answer:
      "A cloud asset inventory is a continuously updated record of every resource running across an organisation's cloud accounts, such as compute, storage, databases, networks and identities, with where each one lives, who owns it and how it connects to other resources. It is built by discovery through the cloud providers' APIs, not by manual entry.",
    readTime: "9 min",
    body: `
## Why a cloud asset inventory matters

Every other cloud discipline starts with the same question: *what do we run?* Security cannot protect a database nobody knows exists. Finance cannot allocate the cost of a cluster with no owner. A recovery plan cannot bring back a dependency it never listed.

In a data centre the answer changed slowly. Servers arrived on a loading dock. In the cloud, a resource is one API call away, and so is its disappearance. Inventories that were accurate on Monday are wrong by Friday unless something keeps them current.

That is why the major control frameworks put inventory first. Asset inventory is the opening control in the **CIS Critical Security Controls**, and *Asset Management* is the first category of the *Identify* function in the **NIST Cybersecurity Framework**.

## What should a cloud asset inventory include?

| Field | Why it matters |
| --- | --- |
| Provider, account, region | Where the resource lives and who is billed for it |
| Type and service | What it is: a VM, a bucket, a managed database, a role |
| State and last seen | Whether it still exists, and how current the record is |
| Tags and owner | Who is responsible for it |
| Relationships | What it depends on and what depends on it |
| Configuration | The settings security and recovery decisions are made from |

## AWS cloud asset inventory

AWS has native services for this, and they answer different questions.

- **AWS Config** records the configuration of AWS resources in an account, how they relate to one another and how they were configured in the past. You choose which resource types it records. An **aggregator** collects Config data from multiple accounts and Regions, or from an AWS Organizations organization, into one account and Region, but only from accounts that have AWS Config enabled.
- **AWS Resource Explorer** is a search service: you find resources by name, tag or ID. It searches across Regions once you choose an aggregator Region, and across accounts through AWS Organizations. AWS says searching carries no additional charge.

For **AWS cloud asset inventory management** across many accounts, the usual pattern is Config with an organization-wide aggregator for history and relationships, and Resource Explorer for quick lookups.

## Azure cloud asset inventory

**Azure Resource Graph** lets you query resources at scale across subscriptions, management groups or a whole tenant, using a query language based on Kusto (KQL). It shows the last 14 days of configuration changes. Microsoft describes it as a free service whose queries are throttled per user, and it powers the Azure portal's search and *All resources* views.

Two points from Microsoft's own documentation are worth knowing: Resource Graph data is not strongly consistent (it is indexed with a short delay), and a query returns only what the caller has at least read access to, without saying the result might be partial.

## Google Cloud Asset Inventory

**Google Cloud Asset Inventory** is Google's metadata inventory. It lists assets in a project, folder or organization, keeps create, update and delete history for up to 35 days, and can export to BigQuery or Cloud Storage. You can subscribe to a feed to be told when assets change.

Google states that it is not designed for real-time querying of assets, and that the relationship content type requires Security Command Center Premium or Enterprise.

## Native tools compared

Each provider documents its own tool. This table only restates what those vendor docs say.

| | AWS Config | AWS Resource Explorer | Azure Resource Graph | Google Cloud Asset Inventory |
| --- | --- | --- | --- | --- |
| What it is | Configuration recorder with relationships and history | Resource search by name, tag, ID | KQL query service over Azure resources | Metadata inventory with search and export |
| Widest scope | AWS Organizations organization, via an aggregator | AWS Organizations, via multi-account search | Tenant | Organization |
| Change history | Past configurations while Config was recording | Not its purpose | Last 14 days | Up to 35 days |
| Freshness | Records on create, change and delete | Eventually consistent | Indexed with a short delay | Eventually consistent; not for real-time queries |
| Resources covered | AWS | AWS | Azure | Google Cloud |

## Multi-cloud asset inventory

Every native tool above describes its own provider's resources. If you run on more than one cloud, you have three or four inventories with different schemas, scopes and history windows, and no single place that answers "how many public databases do we have?".

A **multi-cloud asset inventory** reads each provider's APIs and normalises the results into one model: one identity per resource, the same fields for every cloud, and one set of relationships. The work is mostly in the normalising. A VM, a subnet and a role mean slightly different things on each provider, and an inventory that does not reconcile them counts the same idea three ways.

## How to build a cloud asset inventory

1. **Connect**: a read-only credential in each cloud account, subscription or project: an IAM role on AWS, a service principal on Azure, a service account on Google Cloud.
2. **Enumerate**: call the provider's APIs across every region and service to list what exists. Missing a region is the most common blind spot.
3. **Normalise**: give every resource a stable identity, type, account, region, state and tags, so the same resource is not counted twice under different names.
4. **Relate**: record the relationships between resources: what runs inside what, what attaches to what, what can reach what.
5. **Repeat**: re-run on a schedule or on change events, and record when each resource was **last seen** so deleted resources drop out instead of lingering.
6. **Check the runs**: keep a history of each discovery run. A failed or partial run leaves an inventory that looks complete and is not.

## Organization cloud asset inventory: scoping it right

An **organization cloud asset inventory** has to start at the top of the hierarchy, not at the accounts someone remembered. On AWS that is the AWS Organizations organization, on Azure the tenant or root management group, on Google Cloud the organization node. Starting there means a new account, subscription or project is inside the inventory from the day it is created, instead of the day someone adds it.

## Cloud asset inventory vs cloud resource inventory

The terms overlap and are often used interchangeably. A **cloud resource inventory** usually means the objects a provider bills or manages: instances, buckets, databases, subnets, roles. A **cloud asset inventory** is often used more broadly, adding the things those resources hold or grant, such as data stores, identities and their permissions, and secrets. **Cloud infrastructure inventory** usually means the compute, network and storage layer only. Whichever name you use, write down which of these the inventory covers, because a security review and a cost review need different scopes.

## Cloud asset inventory APIs

Each provider exposes its inventory through an API, which is what any tool, script or multi-cloud product calls underneath:

| Provider | Inventory API | Good for |
| --- | --- | --- |
| AWS | AWS Config API (with aggregators) and the Resource Explorer API | Configuration history and relationships; fast search by name, tag or ID |
| Azure | Azure Resource Graph REST API | KQL queries across subscriptions and management groups |
| Google Cloud | Cloud Asset API (Cloud Asset Inventory) | Listing, searching, exporting and change feeds for an organization |

For a quick one-cloud answer, the native API is enough. Once you have more than one provider, the work moves from calling APIs to reconciling their different schemas, which is the job of a multi-cloud inventory.

## What to look for in a multi-cloud asset inventory tool

- **Coverage per cloud, not a logo wall.** Ask how many resource types are discovered on each provider you run, including any beyond AWS, Azure and Google Cloud.
- **One model.** The same fields and identity for a resource on every cloud, so one query answers one question.
- **Relationships.** A graph of what connects to what, not only a list.
- **Freshness you can see.** A last-seen time on every resource and a record of every discovery run, including failed ones.
- **Scoping from the top.** Connection at organization, tenant or root level, so new accounts appear without anyone adding them.
- **Least-privilege access.** Read-only credentials for discovery, with the exact permissions published.

## Cloud asset inventory vs CMDB

A configuration management database (CMDB) is the system of record for IT services and their configuration items, usually maintained through change processes and reconciliation. A cloud asset inventory is the **discovered** truth of what the provider says exists right now.

They complement each other. The common failure is treating a CMDB populated by hand or by periodic import as if it were current. In the cloud, the CMDB is most useful when it is fed from discovery, not reconciled against it once a quarter.

## Why relationships matter as much as the list

A flat list answers "how many databases do we have?". It does not answer "what breaks if this subnet goes away?", "which roles can read this bucket?" or "which application pays for this volume?". Those questions are about **edges** between resources, which is why mature inventories store resources as a graph.

## Common gaps

- **Shadow resources** created outside the provisioning pipeline, which never appear in infrastructure-as-code state.
- **Orphaned resources**: unattached volumes, old snapshots, idle load balancers that outlive the workload they served.
- **Unowned resources** with no tag or account mapping, which nobody will patch, pay for or recover.
- **Stale records** that stay in the inventory after the resource is deleted, because nothing checks when it was last seen.

## How Onam Security does this

[Asset inventory in Onam Security](/platform/inventory) lists every resource discovery has found across AWS, Azure, Google Cloud, Oracle Cloud, Alibaba Cloud, IBM Cloud and Kubernetes, and models the relationships between them as a graph. Discovery connects through read-only cloud roles and does not change your resources. Every security engine, from posture to attack paths, reads from that one inventory.

## Next steps

- [Asset inventory in Onam Security](/platform/inventory): the multi-cloud asset list every engine reads from
- [What is CSPM?](/learn/cspm): what security does with the inventory
- [What is a cloud attack path?](/learn/cloud-attack-path): how the relationships between resources become routes to your data
`,
    faqs: [
      {
        q: "What is Google Cloud Asset Inventory?",
        a: "It is Google Cloud's metadata inventory service. It lists assets in a project, folder or organization, keeps create, update and delete history for up to 35 days, exports to BigQuery or Cloud Storage, and can notify you of changes through feeds. It covers Google Cloud resources.",
      },
      {
        q: "What is the AWS equivalent of Cloud Asset Inventory?",
        a: "There is no single equivalent. AWS Config records resource configurations, relationships and history, and an aggregator brings several accounts and Regions together. AWS Resource Explorer searches resources by name, tag or ID across Regions and accounts. Many teams use both.",
      },
      {
        q: "What is the Azure equivalent of Cloud Asset Inventory?",
        a: "Azure Resource Graph. It queries resources across subscriptions, management groups or a tenant using a Kusto-based query language, and shows the last 14 days of configuration changes.",
      },
      {
        q: "What is a multi-cloud asset inventory?",
        a: "One inventory that reads every cloud provider's APIs and puts the results into a single model, so resources from AWS, Azure, Google Cloud and others share the same fields and relationships. The native tools each cover their own provider.",
      },
      {
        q: "How do you build a cloud asset inventory?",
        a: "Connect a read-only credential to each account, enumerate resources in every region, normalise them into one schema, record relationships, re-run on a schedule or on change events, and keep a history of each run so a failed run does not pass for a complete inventory.",
      },
      {
        q: "What is a cloud resource inventory?",
        a: "A list of the resources a cloud provider runs for you, such as instances, buckets, databases, networks and roles, with where each one lives and who owns it. It is often used interchangeably with cloud asset inventory, which some teams use more broadly to include data, identities and their permissions.",
      },
      {
        q: "Is there an API for cloud asset inventory?",
        a: "Yes, one per provider: the AWS Config and Resource Explorer APIs on AWS, the Azure Resource Graph REST API on Azure, and the Cloud Asset API on Google Cloud. A multi-cloud inventory calls each of them and reconciles the results into one model.",
      },
      {
        q: "What is the difference between a cloud asset inventory and a CMDB?",
        a: "A CMDB is a system of record for IT services and configuration items, typically maintained through change processes. A cloud asset inventory is discovered from provider APIs and reflects what exists right now. The strongest setups feed the CMDB from discovery rather than reconciling the two by hand.",
      },
      {
        q: "How often should a cloud asset inventory be updated?",
        a: "Continuously, or as close to it as the provider APIs allow. Cloud resources are created and deleted in minutes, so an inventory refreshed monthly is mostly a historical document. Recording when each resource was last seen is what lets deleted resources drop out.",
      },
      {
        q: "Does a cloud asset inventory need agents?",
        a: "No. Cloud resources are described by the provider's control-plane APIs, so a read-only credential is enough to enumerate them. Agents are only needed to see inside a workload (installed packages, running processes), which is a different question from what exists.",
      },
    ],
    related: [
      { label: "Asset inventory in Onam Security", href: "/platform/inventory" },
      { label: "What is CSPM?", href: "/learn/cspm" },
      { label: "What is a cloud attack path?", href: "/learn/cloud-attack-path" },
    ],
  },  {
    slug: "rto-vs-rpo",
    author: "poonam-yadav",
    question: "What is the difference between RTO and RPO?",
    title: "RTO vs RPO: Recovery Time and Recovery Point Objectives",
    excerpt:
      "RTO is how long a system can be down; RPO is how much data you can afford to lose. How each is set, measured, and what drives it in the cloud.",
    term: "RTO and RPO",
    answer:
      "Recovery Time Objective (RTO) is the longest a system can be unavailable after a disruption before the impact becomes unacceptable. Recovery Point Objective (RPO) is the most data, measured in time, that can be lost: how far back the restored copy may be. RTO is about downtime; RPO is about data loss.",
    readTime: "6 min",
    body: `
## RTO and RPO in one example

An order database fails at 14:00. The last usable copy is from 13:45, and the service is back at 15:30.

- The **recovery point** was 13:45, so fifteen minutes of orders were lost. If the RPO was 30 minutes, it was met.
- The **recovery time** was 90 minutes. If the RTO was one hour, it was missed.

The two objectives are independent. A system can lose no data and still be down for a day, or come back in minutes with an hour of data missing.

## How are RTO and RPO set?

They are **business decisions** more than technical ones. A business impact analysis asks, for each application, what an hour of downtime costs and what losing an hour of data costs in revenue, regulatory exposure, customer harm and reputation. The answers set the targets.

Targets usually come in tiers: a handful of critical applications with tight objectives, more with moderate ones, and the rest recoverable within a day or longer. Tiering matters because tighter objectives cost more to meet.

## What drives RPO?

RPO is set by **how often a copy is made** and **how far behind it runs**:

- **Periodic backups and snapshots**: the worst-case data loss is roughly the interval between them, plus the time to complete one.
- **Asynchronous replication**: data loss is the replication lag at the moment of failure, which varies with load.
- **Synchronous replication**: writes are acknowledged only once both copies have them, so data loss can approach zero, at the cost of latency and distance limits.

## What drives RTO?

RTO is set by **everything that has to happen before users are served again**:

1. Detecting the failure and deciding to recover.
2. Provisioning or activating infrastructure in the recovery location.
3. Restoring or promoting data.
4. Starting services **in dependency order**: the database before the application, the application before the load balancer.
5. Redirecting traffic, including DNS changes and their time to live.
6. Verifying that the application works.

Steps that can run in parallel reduce the total; the longest chain of steps that must run one after another (the critical path) sets it.

## Required, predicted and actual RTO and RPO

A useful discipline is to keep three numbers apart for each application:

| Number | Where it comes from |
| --- | --- |
| **Required** | The target the business set |
| **Predicted** | What the current design and protection should achieve |
| **Actual** | What a test or real recovery measured |

Plans fail when these are blurred: when the required number is quoted as if it had been measured, or a prediction is never checked against a test.

## RTO and RPO vs MTD

**Maximum tolerable downtime (MTD)**, also called maximum tolerable period of disruption, is the point beyond which the business suffers unacceptable or irreversible harm. RTO must sit inside it, with enough margin to verify the recovery and resume normal operation.

## Next steps

- [What is cloud disaster recovery?](/learn/cloud-disaster-recovery): the strategies that deliver different RTOs and RPOs
- [What is DSPM?](/learn/dspm): finding the data stores whose loss would hurt most
- [What is a cloud asset inventory?](/learn/cloud-asset-inventory): knowing what has to recover
`,
    faqs: [
      {
        q: "What does RTO stand for?",
        a: "RTO stands for Recovery Time Objective: the maximum acceptable time between a disruption and the restoration of a service. It is a target set by the business, usually through a business impact analysis.",
      },
      {
        q: "What does RPO stand for?",
        a: "RPO stands for Recovery Point Objective: the maximum acceptable amount of data loss, expressed as time. An RPO of 15 minutes means the recovered data may be at most 15 minutes older than the moment of failure.",
      },
      {
        q: "Which is more important, RTO or RPO?",
        a: "Neither in general. It depends on the application. A payments ledger may tolerate some downtime but no data loss, so its RPO is tight. A public website may tolerate losing recent content but not long outages, so its RTO is tight. Each application needs both set deliberately.",
      },
      {
        q: "Can RPO be zero?",
        a: "Close to it, with synchronous replication, where a write is only confirmed once every copy has it. That adds latency and limits how far apart the copies can be, so true zero RPO is usually reserved for the most critical data. It also does not protect against corruption or deletion, which replicate too.",
      },
      {
        q: "How do you know an RTO can actually be met?",
        a: "By testing. A design and a plan give a predicted recovery time; only a drill or a real recovery measures the actual one. Recording the prediction before each test, and comparing it with the measured result afterwards, is what shows whether the plan is realistic.",
      },
    ],
    related: [
      { label: "What is cloud disaster recovery?", href: "/learn/cloud-disaster-recovery" },
      { label: "What is a cloud asset inventory?", href: "/learn/cloud-asset-inventory" },
      { label: "What is DSPM?", href: "/learn/dspm" },
      { label: "What is CSPM?", href: "/learn/cspm" },
    ],
  },  {
    slug: "cloud-disaster-recovery",
    author: "poonam-yadav",
    question: "What is cloud disaster recovery?",
    title: "What is Cloud Disaster Recovery? Strategies, RTO/RPO, Testing",
    excerpt:
      "Cloud disaster recovery restores applications and data after a major failure: backup and restore, pilot light, warm standby, multi-site, how to choose.",
    term: "Cloud Disaster Recovery",
    answer:
      "Cloud disaster recovery is the set of strategies, configurations and procedures that restore applications and data after a major disruption (a regional outage, data corruption, deletion or a cyberattack) using cloud infrastructure as the recovery site. Strategies range from restoring backups to running fully active copies in more than one region.",
    readTime: "8 min",
    body: `
## Disaster recovery vs high availability

High availability keeps a service running through **small, expected failures**: an instance dies, a disk fails, an availability zone goes dark. It is designed into the architecture and usually works automatically.

Disaster recovery handles **large or unusual failures** that high availability does not cover: a whole region unavailable, data deleted or encrypted by an attacker, a bad change replicated everywhere at once. Replication alone is not disaster recovery. A corrupted table replicates as faithfully as a good one. That is why point-in-time copies, isolated from the primary, remain part of every serious plan.

## What are the cloud disaster recovery strategies?

Four strategies are commonly described, including in cloud providers' own disaster recovery guidance. They trade cost against recovery time and data loss:

| Strategy | What runs in the recovery region | Typical RTO / RPO | Relative cost |
| --- | --- | --- | --- |
| **Backup and restore** | Nothing but copies of data and infrastructure definitions | Hours | Lowest |
| **Pilot light** | Data replicated continuously; core services provisioned but switched off or scaled to zero | Tens of minutes | Low |
| **Warm standby** | A complete, scaled-down copy of the environment, running | Minutes | Medium |
| **Multi-site active/active** | A full copy serving live traffic in more than one region | Near zero | Highest |

The figures are orders of magnitude and carry no promise. Real recovery time depends on the application, its data volume and the procedure, which is why it has to be tested.

### Backup and restore

Data is backed up, ideally to another region and account, and infrastructure is defined as code so it can be recreated. After a disaster, the environment is rebuilt and data restored. Cheapest to run; slowest to recover.

### Pilot light

The data layer is replicated continuously to the recovery region, and the rest of the environment exists in a minimal state. Recovery means switching on and scaling up the application tier around data that is already there.

### Warm standby

A functional, smaller copy of the whole environment runs all the time. Recovery means scaling it to production size and redirecting traffic. Because it is always running, it can also be tested more easily.

### Multi-site active/active

Two or more regions serve production traffic simultaneously. Losing one means the others absorb its load. It gives the fastest recovery but requires the application to handle data consistency across regions, which is a design decision, not a configuration switch.

## How to choose a strategy

Start from the business targets rather than the technology. A [business impact analysis](/learn/rto-vs-rpo) gives each application a required RTO and RPO; the strategy is the cheapest one that meets them. Most organisations use several at once: active/active for a few critical services, backup and restore for most internal systems.

## What makes a disaster recovery plan work?

1. **A complete inventory** of what each application depends on: the database, the queue, the secrets, the DNS records, the identity provider.
2. **A recovery order** that follows those dependencies.
3. **Protection that matches the targets**: backup frequency and replication that can deliver the RPO.
4. **Isolation**: copies in a separate account or with immutability, so an attacker or a mistake cannot delete the primary and the backup together.
5. **Testing**: regular drills that measure real recovery time and data loss against the targets.
6. **Drift control**: a check that the environment still matches the plan, because a new database added without a replica quietly breaks it.

## Regulation

Disaster recovery is increasingly a regulatory expectation as well as good practice. Financial-sector rules such as the EU's Digital Operational Resilience Act (DORA) expect tested ICT business continuity and recovery arrangements, and healthcare rules such as the HIPAA Security Rule require a contingency plan including data backup and disaster recovery procedures.

## Next steps

- [What is the difference between RTO and RPO?](/learn/rto-vs-rpo): the two targets every strategy is measured against
- [What is DSPM?](/learn/dspm): finding the data stores whose loss would hurt most
- [What is a cloud asset inventory?](/learn/cloud-asset-inventory): the starting point of every recovery plan
`,
    faqs: [
      {
        q: "What is the difference between backup and disaster recovery?",
        a: "A backup is a copy of data. Disaster recovery is the whole capability to bring an application back: the copies, the infrastructure to run on, the order in which components start, the procedure, and the testing that proves it works. Backups are one input to disaster recovery, not a substitute for it.",
      },
      {
        q: "Is multi-region replication enough for disaster recovery?",
        a: "Not on its own. Replication protects against losing a location, but it also copies deletions, corruption and ransomware encryption to the other region. Point-in-time backups kept isolated from the primary are still needed, along with a tested procedure for failing over.",
      },
      {
        q: "How often should disaster recovery be tested?",
        a: "At least as often as regulation or internal policy requires, and after significant changes to the application. Many organisations test critical applications several times a year and the rest annually. What matters is that each test measures actual recovery time and data loss against the targets.",
      },
      {
        q: "What is pilot light in disaster recovery?",
        a: "A strategy where the data layer is continuously replicated to the recovery region while the rest of the environment is kept minimal or switched off. In a disaster, the application tier is started and scaled up around data that is already in place.",
      },
      {
        q: "What is drift in disaster recovery?",
        a: "Drift is any change to the environment since the recovery plan was approved that the plan does not reflect, such as a new resource without protection, a dependency that moved, a changed recovery site. Undetected drift is how a plan that was correct when signed becomes wrong without anyone editing it.",
      },
    ],
    related: [
      { label: "What is the difference between RTO and RPO?", href: "/learn/rto-vs-rpo" },
      { label: "What is a cloud asset inventory?", href: "/learn/cloud-asset-inventory" },
      { label: "What is DSPM?", href: "/learn/dspm" },
      { label: "What is CSPM?", href: "/learn/cspm" },
    ],
  },
];

export const learnProduct = (a: LearnArticle): LearnProduct => a.product ?? "security";

export function getLearnArticle(slug: string): LearnArticle | undefined {
  return LEARN_ARTICLES.find((a) => a.slug === slug);
}
