import type { DocArticle } from "./types";

/**
 * AI Security (AI-SPM) documentation section (/docs/ai-security/*), visual format.
 *
 * Design: research_notes/Product update Nov 2026/ai_security_design_direction.md (estate map,
 * Question pages, real annotated screens, ledger, next questions).
 * Console truth: ai_security_console_validation.md (captured 26 Nov 2026; M1–M29 applied):
 *  - Tab order is the console's: Overview, Inventory, Applications, Findings, Threats, Incidents,
 *    Compliance, Coverage, Settings. Overview is "not available yet"; Incidents is not described.
 *  - Prompt text: off by default; an admin can turn on prompt-text detection (owner, 27 Nov 2026).
 *  - Compliance uses the console's words: partly automated / you attest / threat model / not scored yet.
 *  - The Coverage tab's catalogue counts may be shown (owner, 27 Nov 2026), as an example workspace.
 *  - No shadow AI, no AI on attack paths, no OCI/Alibaba/IBM/OpenAI as covered, no AI rule counts.
 * Facts: marketing/facts/product.yaml capabilities.ai_spm_live_items, ai_compliance_frameworks;
 * limits.yaml ai_security_aws_only. Screens: public/screens/ai-security/ (redacted, Onam's internal
 * test workspace). The illustrative estate lives in src/data/explainers/ai-estate.ts.
 */

const CAPTURED = "Real console, Onam's internal test workspace, captured 26 Nov 2026. Account and tenant IDs redacted.";

export const articles: DocArticle[] = [
  {
    slug: "ai-security/overview",
    title: "AI Security (AI-SPM) overview",
    breadcrumb: "AI Security / Overview",
    description:
      "AI Security finds the AI services and self-hosted model servers in the clouds and clusters you've connected, read-only, and, on Azure, AI Foundry agents (needs an extra read permission).",
    body: `
:::hero night
pill: AI Security · AI-SPM
title: Find the AI you run, see what's exposed and what it can reach.
lead: AI Security finds the AI services and self-hosted model servers in the clouds and clusters you've already connected, **read-only and with no agent**, and, on Azure, AI Foundry agents (needs an extra read permission). Configuration checks are listed per service under Coverage.
chips: AWS · Azure · Google Cloud · Kubernetes
cta: Request a demo | /request-demo?product=security
secondary: See the 2-minute story | #what-happens-to-the-model-server-someone-forgot
visual: lensmap ai-estate
:::

## What happens to the model server someone forgot?

Onam finds it in the next posture scan, recognises it as AI, and checks whether it is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it.

:::story A Friday test (illustrative)
end: Read: exposure checks | /docs/ai-security/guardrails-and-exposure
### Friday, 5:40 pm
frame: forgotten
Someone starts a model server on a spare GPU node to test something. It's still running.
### Loophole moves in
frame: loophole
**Loophole's doing:** anyone who finds the server can talk to it. There is no login in front.
### The next scan
frame: stamp
Onam recognises it as Ollama and checks whether it is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it.
### Monday
frame: closed
Close it the usual way. And the AI nobody listed is now in your inventory.
:::

## Where do I see this in Onam?

AI Security has its own area in the console. **Inventory** lists every AI resource the last scan found, in four views.

:::screen /screens/ai-security/ais-inventory-services-models.webp
url: app.onamsecurity.com/ui/ai-security?tab=inventory
alt: The AI Security Inventory tab, Services and models view: a table of AI notebooks, endpoints, models and guardrails on AWS and Azure, with account, region, kind, service and model columns.
size: 1440x1004
hidpi: yes
caption: ${CAPTURED}
1 @ 57,26.4: Four views of your AI: **services and models**, **agents**, **libraries (AI-BOM)** from your container images' SBOMs, and **AI in SaaS** (being verified).
2 @ 76,40.2: Each row is typed: notebook, endpoint, model or guardrail, with its service and model.
3 @ 3,74.9: AI on every connected cloud in one list, with the account and region each runs in.
:::

The main tabs, in the order the console shows them:

| Tab | What it answers |
| --- | --- |
| **Overview** | Not available yet (planned). Today, Inventory and Findings show your AI and its findings |
| **Inventory** | What AI do we run, and where? Services and models, agents, libraries (AI-BOM) and AI in SaaS (being verified) |
| **Findings** | What should we fix first? Grouped by category, with views for fix first, new this week and internet exposed |
| **Compliance** | Where do we stand on AI frameworks? By framework or by resource |
| **Coverage** | What can Onam see? Per AI product: connected or not, how Onam reads it, and checks active or waiting |
| **Settings** | Prompt-text detection (not available yet; off by default), AI detectors and the tool limit per AI agent |

AI findings can be exported from the AI Security Findings tab (CSV, PDF).

## What does it check, and what doesn't it?

It checks how your AI is set up and what it can reach. It does not test your models or change anything.

:::ledger
+ Finds managed AI services on AWS, Azure and Google Cloud
+ Finds self-hosted AI on your Kubernetes clusters, and checks each workload for exposure through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it
+ Configuration rules for self-hosted model servers, notebooks and vector databases are switched on
+ Lists the AI components in your container images from their SBOMs: the **AI bill of materials**
+ **AI in SaaS** (being verified): AI apps found in connected Google Workspace tenants
+ Shows which S3 buckets an Amazon Bedrock knowledge base reads from
- Send prompts to your models, red-team them, or measure what a guardrail blocks
- Detect prompt text: **prompt-text detection** is not available yet; its setting is off by default
- Check guardrails (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor): not available yet
- Raise findings for AI agents with admin or wide write access: not available yet
- Draw AI findings on attack paths (not switched on yet)
- Cover AI services on Oracle Cloud, Alibaba Cloud or IBM Cloud, or connect to the OpenAI platform
- Make you compliant: a framework mapping is evidence, not full coverage
:::

:::next Where do you want to go next?
### How does Onam find AI we didn't list? | /docs/ai-security/discovery-and-bom
Cloud roles, a read-only ServiceAccount, and the SBOMs of your container images.
### Is any of our self-hosted AI exposed? | /docs/ai-security/guardrails-and-exposure
Exposure through a LoadBalancer, NodePort or Ingress with no login. Guardrail checks are not available yet.
### What data can our AI read, and what identity does it run as? | /docs/ai-security/data-and-agents
SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts link to the identity they run as; Bedrock knowledge bases to the S3 buckets they read from.
### Which AI frameworks does the Compliance tab list? | /docs/ai-security/compliance
Few AI controls are mapped to automated checks today; the rest you attest.
### Does it cover our clouds? | /docs/ai-security/coverage
Pick a cloud and see exactly what is checked.
### Request a demo | /request-demo?product=security | cta
See AI Security on your own clouds, with someone who builds it.
:::

## Questions customers ask

:::faq
### We already use Bedrock Guardrails. What does Onam add?
Bedrock Guardrails filters content on the models you attach it to. Guardrail checks (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor) are not available yet. Today Onam covers what guardrails do not: each self-hosted AI workload is checked for exposure through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it; SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts are linked to the identity they run as; and Onam records which S3 buckets a Bedrock knowledge base reads from. Onam does not replace the guardrail or test its policy.
### Does Onam read our prompts or model data?
**Prompt-text detection** is not available yet; its setting is off by default. Data Security classifies data only in the stores you choose to scan.
### Do I need to deploy anything for AI Security?
No extra component. It runs in the posture scan of the cloud accounts and Kubernetes clusters you have already connected, when your plan includes AI Security. If a cluster is not connected yet, follow [Connect Kubernetes clusters](/docs/onboarding/kubernetes).
### Which clouds are covered?
AWS, Azure and Google Cloud for managed AI services, plus self-hosted AI on any connected Kubernetes cluster. Oracle Cloud, Alibaba Cloud and IBM Cloud AI services are not covered. See [Coverage by cloud](/docs/ai-security/coverage).
### We already have a CNAPP with AI-SPM. Why look at Onam?
Ask it three questions: does it find a model server someone runs on your own Kubernetes cluster; does it list the AI libraries and MCP SDKs in your container images; and does it show which S3 buckets your Bedrock knowledge bases read from? Onam does all three, read-only, in the posture scan you already run. Guardrail checks, and findings for AI agents with admin or wide write access, are not available yet. Where it stops is written on every page.
### Our clusters are private. Can Onam still see self-hosted AI?
Only if Onam can reach the cluster's API server, for example a public endpoint restricted to Onam's egress IPs. Onam deploys no agent or scanner in the cluster. See [Connect Kubernetes clusters](/docs/onboarding/kubernetes).
### Will Onam find staff using AI tools on their laptops?
No. Onam sees AI in the cloud accounts, clusters, code and SaaS platforms you connect. AI apps found in a connected Google Workspace tenant appear under **AI in SaaS** (being verified); a tool running only on a laptop does not.
### Where is our data hosted?
In the region you choose, such as the US, Europe or India, to meet your compliance requirements.
### Does this make us compliant with the EU AI Act?
No tool does that on its own. The Compliance tab lists the AI frameworks, including selected EU AI Act controls; few AI controls are mapped to automated checks today, and the rest you attest. Most of the Act is about how you build, document and govern AI, which you evidence yourself. See [AI compliance mappings](/docs/ai-security/compliance).
:::
`,
  },
  {
    slug: "ai-security/discovery-and-bom",
    title: "Discovery and AI bill of materials",
    breadcrumb: "AI Security / Discovery and AI bill of materials",
    description:
      "How Onam finds AI: managed AI services through read-only cloud roles, self-hosted AI on Kubernetes through a workload classifier, and AI components from the SBOMs of your container images.",
    body: `
:::hero light
eyebrow: How does Onam find AI we didn't list?
title: From four places you've already connected: your clouds, your clusters, your container images and your SaaS.
lead: Managed AI services come from read-only cloud roles, self-hosted AI from a workload classifier, AI components from the SBOMs Onam builds for your container images, and, being verified, AI apps from connected Google Workspace tenants.
chips: Cloud roles · Read-only ServiceAccount · Container-image SBOMs · Connected SaaS
:::

## How does Onam recognise a self-hosted model server?

From the workload itself. A classifier reads the images and custom resources in each connected cluster and labels the common building blocks of self-hosted AI. Pick one:

:::switchboard What the classifier sees, and what it calls it
### ollama/ollama | info
**Model server.** Added to the AI inventory and checked for exposure without authentication.
### qdrant/qdrant | info
**Vector database.** Your embeddings, which can hold copies of your data.
### jupyter/scipy-notebook | info
**Notebook.** A notebook that is open to anyone can run code.
:::

Clusters are read through the read-only ServiceAccount you create in [Connect Kubernetes clusters](/docs/onboarding/kubernetes). Onam deploys no agent or scanner in the cluster and changes no object. The cluster's API server must be reachable from Onam, for example a public endpoint restricted to Onam's egress IPs.

## Which managed AI services are discovered?

The posture scan records each AI resource and its settings through the same read-only cloud roles that feed CSPM.

| Cloud | What is discovered |
| --- | --- |
| AWS | Amazon SageMaker, and Amazon Bedrock knowledge bases (inventory only) |
| Azure | Azure AI services accounts (including Azure OpenAI) and Azure Machine Learning workspaces |
| Google Cloud | Vertex AI endpoints, datasets and Workbench instances |

:::screen /screens/ai-security/ais-inventory-libraries.webp
url: app.onamsecurity.com/ui/ai-security?tab=inventory
alt: The Inventory tab's Libraries (AI-BOM) view: a table of AI libraries such as mistralai, anthropic and google-genai found in container images, with kind, guardrail and exposure columns.
size: 1440x938
hidpi: yes
caption: Real console, Onam's internal test workspace, captured 27 Nov 2026. Tenant IDs redacted.
1 @ 52.8,13.2: **Libraries (AI-BOM)** sits beside services and models, agents and AI in SaaS (being verified).
2 @ 61,33.2: Each row is an AI library found in your software: model SDKs such as mistralai, anthropic and google-genai.
3 @ 10.4,33.2: The source is the container image whose SBOM it came from.
:::

## Does it find AI apps in our SaaS?

Being verified. **Inventory › AI in SaaS** lists AI apps found in connected Google Workspace tenants, such as Microsoft Copilot or Claude. They sit in the same AI inventory as your cloud and self-hosted AI.

## What is the AI bill of materials?

It is the list of AI software inside your applications, read from the SBOMs Onam builds for your container images. It answers "which AI software do we ship?" and lives under **Inventory › Libraries (AI-BOM)**.

- **AI libraries:** the frameworks and SDKs your services import.
- **MCP SDKs:** the Model Context Protocol libraries that let an application expose tools to an AI agent or call them.

Read more about SBOMs in [Dependencies and SBOM](/docs/code-security/sca-sbom).

:::ledger
+ Managed AI resources and their settings on AWS, Azure and Google Cloud
+ Self-hosted model servers, notebooks and vector databases on connected clusters, such as Ollama, Jupyter and Qdrant
+ AI libraries and MCP SDKs from the SBOMs of your container images
+ AI apps in connected Google Workspace tenants (**AI in SaaS**, being verified)
- Vertex AI Agent Engine, Agent Builder and Conversational Agents, Colab Enterprise execution jobs, Document AI and Dialogflow, or Amazon Bedrock AgentCore (not discovered yet)
- Azure Machine Learning compute, Azure AI Search, Google Model Armor templates or Amazon Bedrock guardrails (not in the AI inventory yet)
- AI services on Oracle Cloud, Alibaba Cloud or IBM Cloud
- The OpenAI platform itself: use of the OpenAI API appears only as a library in the AI BOM, from your container images
- AI on a laptop or anywhere outside the accounts and clusters you connected
:::

:::next Keep going
### Is any of our self-hosted AI exposed? | /docs/ai-security/guardrails-and-exposure
What the next scan checks on what discovery found.
### Does it cover our clouds? | /docs/ai-security/coverage
Pick a cloud and see exactly what is discovered.
:::

## Questions customers ask

:::faq
### A team runs Ollama on a GPU node in our cluster. Will Onam find it?
Yes, if the cluster is connected. The classifier recognises Ollama from the workload itself, adds it to the AI inventory and checks whether it is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it.
### Do I have to install an agent in the cluster?
No. Discovery uses the read-only ServiceAccount from [Connect Kubernetes clusters](/docs/onboarding/kubernetes). Onam deploys no agent or scanner in the cluster and changes no object.
### Where does the AI bill of materials come from?
From the SBOMs Onam builds for your container images. It is a view of those SBOMs filtered to AI libraries and MCP SDKs, so it is as complete as the images you have connected.
### Can I export the inventory?
Yes. Inventory, Findings and the other AI tabs export to PDF and Excel or CSV, like the rest of the console.
:::
`,
  },
  {
    slug: "ai-security/guardrails-and-exposure",
    title: "Exposure checks",
    breadcrumb: "AI Security / Exposure checks",
    description:
      "Which self-hosted AI workloads on Kubernetes are exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of them. Guardrail checks are not available yet.",
    body: `
:::hero light
eyebrow: Is any of our self-hosted AI exposed with no login in front?
title: Onam checks self-hosted AI for exposure.
lead: Each self-hosted AI workload is checked for exposure through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it. Guardrail checks are not available yet.
chips: Self-hosted on Kubernetes · LoadBalancer · NodePort · Ingress
:::

## What exactly does Onam see?

Whether a self-hosted AI workload is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it. Guardrail checks (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor) are not available yet.

## Why is an open model server a big deal?

Because a server started for a test can be left running with no login in front of it. Behind a public load balancer or ingress, that is an open model API, an open notebook that can run code, or an open copy of your embeddings.

The scan recognises the workload as AI (see [Discovery](/docs/ai-security/discovery-and-bom)), joins it with the network exposure found in the same scan, and checks whether it is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it.

## Where do AI findings show up?

On the **Findings** tab of AI Security, grouped by category, with the configuration findings for your cloud AI services.

:::screen /screens/ai-security/ais-findings.webp
url: app.onamsecurity.com/ui/ai-security?tab=findings
alt: The AI Security Findings tab: status tabs, four counters, and findings grouped by category with assets and regions.
size: 1440x1004
hidpi: yes
caption: ${CAPTURED}
1 @ 51.5,57.9: Each finding names the asset, its AI service and its region.
2 @ 30,44.4: Views for **fix first**, **new this week** and **internet exposed**.
:::

:::ledger
+ Each self-hosted AI workload checked for exposure through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it
+ Configuration rules for self-hosted model servers, notebooks and vector databases are switched on
+ Configuration findings on cloud AI services, such as public network access and key-based sign-in
- Check guardrails (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor): not available yet
- Test prompts against a guardrail or judge its policy
- Send prompts to your models, red-team them or scan model weights
- Change anything: attaching a guardrail or closing an exposed service is your change
:::

:::next Keep going
### What data can our AI read, and what identity does it run as? | /docs/ai-security/data-and-agents
SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts, and the identity they run as.
### Which AI frameworks does the Compliance tab list? | /docs/ai-security/compliance
Few AI controls are mapped to automated checks today; the rest you attest.
:::

## Questions customers ask

:::faq
### We already use Bedrock Guardrails. What does Onam add?
Guardrail checks (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor) are not available yet. Guardrails filter content; they do not tell you whether a self-hosted model server is exposed through a LoadBalancer, NodePort or internet-facing Ingress with no login in front of it. Onam checks that.
### Does Onam test whether our guardrail actually blocks prompt injection?
No. That needs prompts sent to the model, and Onam does not call your models. Use the provider's own evaluation tools or a dedicated AI red-teaming tool for that.
### Will Onam stop an exposed model server?
No. Onam reports; the fix is yours to make.
:::
`,
  },
  {
    slug: "ai-security/data-and-agents",
    title: "AI and your data, and the identity AI runs as",
    breadcrumb: "AI Security / AI and your data, the identity AI runs as",
    description:
      "Which S3 buckets your Amazon Bedrock knowledge bases read from, and the identity SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts run as.",
    body: `
:::hero light
eyebrow: What data can our AI read, and what identity does it run as?
title: A model is only as risky as what it can reach.
lead: Onam links SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts to the identity they run as, and each Amazon Bedrock knowledge base to the S3 buckets it reads from.
chips: CIEM · Amazon S3
:::

## How do I see what one AI service can reach?

Pick a SageMaker notebook, Bedrock knowledge base or Azure AI services account, and look both ways: the role it runs as on one side and, for a Bedrock knowledge base, the S3 buckets it reads from on the other.

:::rings
:::

## How does Onam know which data a knowledge base reads?

For each Amazon Bedrock knowledge base, Onam records which S3 buckets it reads from, as a link taken from the knowledge base's configuration.

The link records **that** a knowledge base uses a bucket, from its configuration. It does not read the data.

:::screen /screens/ai-security/ais-inventory-saas.webp
url: app.onamsecurity.com/ui/ai-security?tab=inventory
alt: The AI Security Inventory tab: the AI in SaaS view listing Microsoft Copilot and Claude as AI apps in Google Workspace, and the Sensitive data used by AI panel showing an AI knowledge base that retrieves from a data store.
size: 1440x944
hidpi: yes
caption: Real console, Onam's internal test workspace, captured 27 Nov 2026. Account, tenant and resource IDs redacted.
1 @ 41,91.7: Each link names the AI asset, how it uses the store, and the store. Here, an AI knowledge base **retrieves from** a data store.
2 @ 78.2,72.8: Links come from each service's configuration. Data contents are not read.
3 @ 93.5,91.7: The store's data classes come from DSPM. This one is not classified yet.
4 @ 53.5,28: **AI in SaaS** (being verified) lists AI apps found in connected Google Workspace tenants, here Microsoft Copilot and Claude.
:::

## What identity does each AI service run as?

Because an AI service acts through a role, an over-powered role turns a prompt-injection problem into an account takeover. Onam links SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts to the identity they run as. Identity risk is shown where the IAM engine has recorded that identity's access. Findings for AI agents with admin or wide write access are not available yet.

An agent with more tools than the limit set in **Settings** gets a finding. Right-sizing follows the normal [right-sizing workflow](/docs/ciem/right-sizing).

:::ledger
+ Which S3 buckets each Amazon Bedrock knowledge base reads from
+ The identity SageMaker notebooks, Bedrock knowledge bases and Azure AI services accounts run as
+ Identity risk, where the IAM engine has recorded that identity's access
- Raise findings for AI agents with admin or wide write access: not available yet
- Draw multi-hop paths: AI is not on attack paths yet
- Join SAST findings to AI applications: they stay in Code security
- See data reached in ways the scan cannot see, such as credentials embedded in code
- Edit IAM: removing access from an AI agent is your change
:::

:::next Keep going
### Which AI frameworks does the Compliance tab list? | /docs/ai-security/compliance
Few AI controls are mapped to automated checks today; the rest you attest.
### Does it cover our clouds? | /docs/ai-security/coverage
Pick a cloud and see exactly what is checked.
:::

## Questions customers ask

:::faq
### Can Onam tell us which models were trained on customer data?
Not directly. Onam shows which S3 buckets an Amazon Bedrock knowledge base reads from. It does not inspect the model itself.
### Does Onam read the data our AI uses?
No. AI Security links a Bedrock knowledge base to a store from the knowledge base's configuration. Classification of the store itself is DSPM's job, on the stores you choose. See [DSPM classification](/docs/dspm/classification).
:::
`,
  },
  {
    slug: "ai-security/compliance",
    title: "AI compliance mappings",
    breadcrumb: "AI Security / AI compliance mappings",
    description:
      "The AI frameworks on the Compliance tab, such as OWASP Top 10 for LLM Applications 2025, NIST AI RMF, ISO/IEC 42001 and selected EU AI Act controls, and what a mapping does and does not prove.",
    body: `
:::hero light
eyebrow: Which AI frameworks do our findings map to, and what does "mapped" mean?
title: A mapping is evidence for some controls, not a verdict on the framework.
lead: The Compliance tab lists the AI frameworks; few AI controls are mapped to automated checks today, and the rest you attest.
chips: OWASP LLM · NIST AI RMF · ISO/IEC 42001 · selected EU AI Act controls
:::

## What do "partly automated" and "you attest" mean?

**Automated:** a rule checks the whole control. **Partly automated:** at least one Onam rule checks part of the control, so failing resources show against it. **You attest:** no rule checks it, so you record the evidence.

The pass rate counts automated controls only. Controls you attest count once you attest them. Pick a framework:

:::switchboard AI frameworks in Onam
### OWASP Top 10 for LLM 2025 | info
Few controls are mapped to automated checks today; the rest you attest.
### NIST AI RMF | info
Few controls are mapped to automated checks today. Most of the framework is about governance and risk processes, which you attest.
### ISO/IEC 42001 | info
Few controls are mapped to automated checks today. It is a management-system standard: most controls are your policies and records, which you attest. Onam does not certify you.
### Selected EU AI Act controls | info
Few controls are mapped to automated checks today. Most obligations (risk management, documentation, human oversight) are evidenced by your own processes.
### MITRE ATLAS | info
**Used for the threat model.** ATLAS catalogues how AI systems are attacked. Onam uses it as a threat model, not as a pass/fail framework, so it has no pass rate.
### OWASP Agentic 2026 | no
**Not scored yet.** You can attest its controls; no Onam rule is linked to it yet.
:::

## Where do I see it?

On AI Security's **Compliance** tab, by framework or by resource, and in Onam's [compliance reports](/docs/compliance/frameworks).

:::screen /screens/ai-security/ais-compliance.webp
url: app.onamsecurity.com/ui/ai-security?tab=compliance
alt: The AI Security Compliance tab: AI framework cards with their pass rate and control counts, and the OWASP LLM control table with type, checked-by and result columns.
size: 1440x1313
hidpi: yes
caption: ${CAPTURED}
1 @ 13.9,35.0: The AI frameworks; each card shows a pass rate and its controls. The counts in this capture predate later mapping changes.
2 @ 45,36.4: MITRE ATLAS is used for the threat model; OWASP Agentic is not scored yet.
3 @ 45.1,55.5: Each control says whether a rule checks it or you provide the evidence.
4 @ 90.3,55.5: A partly automated control fails when a linked rule finds a failing resource.
:::

:::ledger
+ Shows each control's type and what checks it, by framework or by resource
+ Lets you attest the controls no rule checks
+ Feeds the same evidence into Onam's compliance reports and exports
- Check every control in any framework automatically
- Certify you against ISO/IEC 42001 or declare EU AI Act conformity: an auditor or notified body does that
- Score OWASP Agentic yet
:::

:::next Keep going
### Does it cover our clouds? | /docs/ai-security/coverage
Pick a cloud and see exactly what is checked.
### Back to the overview | /docs/ai-security/overview
The AI estate map and the 2-minute story.
:::

## Questions customers ask

:::faq
### Does a clean AI compliance view mean we meet the EU AI Act?
No. It means the controls a configuration check can speak to show no failing findings. Most obligations in the Act, such as risk management, data governance, technical documentation and human oversight, are evidenced by your own processes.
### Our auditor asked for ISO/IEC 42001 evidence. What can we hand over?
The Compliance view for ISO/IEC 42001 with the linked findings and their status, your attestations, and the AI inventory as a record of which AI systems you run. Pair it with your own management-system documents.
### Why does a framework show 0%?
The pass rate counts fully automated controls and the controls you have attested. Few AI controls are mapped to automated checks today, so the AI frameworks show 0% until you attest. Where a control is mapped to a check, read its result: it shows pass or fail from its linked rules.
:::
`,
  },
  {
    slug: "ai-security/coverage",
    title: "AI Security coverage by cloud",
    breadcrumb: "AI Security / Coverage by cloud",
    description:
      "Which AI services AI Security discovers and checks on AWS, Azure, Google Cloud and Kubernetes, which clouds are not covered, and what the Coverage tab shows per AI product.",
    body: `
:::hero light
eyebrow: Does it cover our clouds?
title: AWS, Azure, Google Cloud and Kubernetes today. Pick yours to see exactly what.
lead: Managed AI services on three clouds, plus self-hosted AI on any connected cluster. Oracle Cloud, Alibaba Cloud and IBM Cloud AI services are not covered today.
chips: AWS · Azure · Google Cloud · Kubernetes
:::

## What is covered on my cloud?

:::switchboard Pick a cloud
### AWS | yes
**Amazon SageMaker:** inventory and configuration checks. **Amazon Bedrock knowledge bases:** inventory only. Guardrail checks (Bedrock Guardrails enforcement and agent guardrailConfiguration, weakened Azure content filters, Google Model Armor) are not available yet.
### Azure | yes
**Azure AI services accounts (including Azure OpenAI) and Azure Machine Learning workspaces:** inventory and configuration checks.
### Google Cloud | yes
**Vertex AI endpoints, datasets and Workbench instances:** inventory and configuration checks.
### Kubernetes | partial
**Self-hosted AI on any connected cluster, on any cloud or on-premises:** model servers, notebooks and vector databases, such as Ollama, Jupyter and Qdrant. Inventory and exposure without authentication. Configuration rules for self-hosted model servers, notebooks and vector databases are switched on.
### Oracle Cloud | no
Managed AI services on Oracle Cloud are not checked. Self-hosted AI on an OKE cluster is covered as Kubernetes once the cluster is connected.
### Alibaba Cloud | no
Managed AI services on Alibaba Cloud are not checked. Self-hosted AI on a connected cluster is covered as Kubernetes.
### IBM Cloud | no
IBM watsonx and other IBM Cloud AI services are not checked.
### OpenAI platform | no
Not connected. Use of OpenAI libraries in your container images appears in the AI bill of materials.
:::

The AI bill of materials comes from the SBOMs of your container images and does not depend on the cloud. Connect clouds and clusters in [Connect a cloud](/docs/onboarding/aws).

## How do I see what Onam covers in my estate?

Open AI Security's **Coverage** tab. It lists each AI product, whether Onam is connected to it, how much of it Onam can read, and how many checks are active or still waiting.

:::screen /screens/ai-security/ais-coverage.webp
url: app.onamsecurity.com/ui/ai-security?tab=coverage
alt: The AI Security Coverage tab: a catalogue of 175 AI products split into cloud, self-run, SaaS and code, counters for products covered, checks active, checks waiting and products blocked, and a table of AWS Bedrock and SageMaker products with connection, read method and check counts.
size: 1440x1004
hidpi: yes
caption: ${CAPTURED} The counts are that workspace's.
1 @ 45,26.4: The catalogue of AI products, split by where they run: cloud, self-run, SaaS and code.
2 @ 61.1,32.6: **Checks waiting** are written but still being verified. They don't count until they pass.
3 @ 48.6,59.0: Whether Onam is connected to each AI product.
4 @ 73.6,59.0: How much of each product Onam can read: full, partial or none.
:::

A product can show **Connected** with no active checks: Onam can see it but does not check it yet. That is why a cloud can appear in the catalogue and still be "not covered" above. **Blocked** means the vendor offers no read-only access.

:::ledger
+ Managed AI services on AWS, Azure and Google Cloud
+ Self-hosted AI on any connected Kubernetes cluster: inventory, exposure and configuration rules
+ The AI bill of materials, whatever the cloud
+ A live Coverage tab that shows, per AI product, what Onam can see
- Oracle Cloud, Alibaba Cloud or IBM Cloud AI services
- The OpenAI platform
- Vertex AI Agent Engine, Agent Builder and Conversational Agents, Colab Enterprise execution jobs, Document AI and Dialogflow, or Amazon Bedrock AgentCore (not discovered yet)
- Azure Machine Learning compute, Azure AI Search, Google Model Armor templates or Amazon Bedrock guardrails (not in the AI inventory yet)
:::

:::next Keep going
### Back to the overview | /docs/ai-security/overview
The AI estate map and the 2-minute story.
### Request a demo | /request-demo?product=security | cta
See AI Security on your own clouds, with someone who builds it.
:::

## Questions customers ask

:::faq
### We use Azure OpenAI. Is that covered?
Yes. Azure OpenAI runs in Azure AI services accounts, which are discovered and checked. Content filter checks are not available yet.
### We use Gemini through Vertex AI. What do you see?
Vertex AI endpoints, datasets and Workbench instances, and their configuration. Google Model Armor checks are not available yet.
### We run models on OKE in Oracle Cloud. Is that covered?
The managed AI services on Oracle Cloud are not. Self-hosted AI on an OKE cluster is covered as Kubernetes once the cluster is connected: inventory, exposure and configuration rules.
### Is the OpenAI API covered?
Not as a connected platform. Use of OpenAI libraries in your container images appears in the AI bill of materials.
:::
`,
  },
];
