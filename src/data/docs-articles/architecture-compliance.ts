import type { DocArticle } from "./types";

export const articles: DocArticle[] = [
  {
    slug: "compliance/frameworks",
    title: "Compliance Framework Coverage",
    breadcrumb: "Compliance / Frameworks",
    description:
      "Onam maps security findings to the compliance frameworks you care about, including CIS, NIST 800-53, ISO 27001, SOC 2, PCI DSS and HIPAA.",
    body: `
The Onam platform maps security findings to the compliance frameworks you care about, including CIS benchmarks, NIST 800-53, NIST 800-171, PCI DSS, HIPAA, ISO 27001:2022, SOC 2, GDPR, FedRAMP and RBI. One finding can count against controls in many frameworks at once. This page covers how the mapping works, how controls and frameworks are scored, which frameworks are included, and how to export a report.

:::screen /screens/compliance/compliance-heatmap-grid.webp
url: app.onamsecurity.com/ui/compliance
alt: The compliance heatmap in the Onam console: a score per framework and per connected account from the latest scan, with cloud, code and Kubernetes accounts side by side.
size: 1440x714
hidpi: yes
caption: Real console, Onam's internal test workspace, captured 26 Nov 2026. Account and tenant IDs redacted.
1 @ 14,7: A score per framework and account from the latest scan. Select a cell to see its controls.
2 @ 77,32: Kubernetes accounts are scored against CIS EKS and other container benchmarks next to cloud accounts.
3 @ 22,45: Each row is one framework; a dash means it does not apply to that account.
:::

Instead of running a separate compliance scan for each framework, the platform evaluates **every applicable rule once** and projects the results into the framework views you need. A failing check on "S3 public access blocked" is reflected in every framework that maps a control to it — **one fix, several compliance gains**.

---

## How compliance mapping works

A single platform rule can evidence controls in many frameworks at the same time. When a resource passes or fails a rule, that result updates every framework mapped to it, on every compliance run. There is no separate "PCI scan" or "HIPAA scan" to schedule.


**The mapping model:**

1. **Rules** — each rule is a YAML definition with a clear assertion (e.g. "S3 buckets must block public access"), versioned in the catalog.
2. **Controls** — every framework has its own control catalog (CIS sections, NIST control families, PCI requirements). The platform maintains a many-to-many rule-to-control mapping.
3. **Frameworks** — a framework is a set of controls. Selecting a framework filters results to the rules mapped to its controls.

Findings come from posture checks, threat detection, vulnerabilities and technology checks.

---

## Scoring methodology

Framework scores are deterministic — no machine learning, no fuzzy logic. You can follow the math, and so can your auditor.

![Framework scoring — evaluate rules per resource, roll up per control, produce score and threshold status](/diagrams/compl-scoring-flow.svg)

| Step | What is computed |
| --- | --- |
| 1. Evaluate | Every rule mapped to the framework runs against every in-scope resource |
| 2. Assess each control | Pass and fail counts across the rules mapped to the control give its status |
| 3. Framework score | Control results roll up into a 0–100% score for the framework |
| 4. Trend | Each score is kept, so you can show the trend for any framework |

Each control lands in one of five statuses:

| Status | Meaning |
| --- | --- |
| **Pass** | Every evaluated resource passed the mapped rules |
| **Fail** | Every evaluated resource failed |
| **Partial** | Some resources passed and some failed |
| **Manual review** | The control is a process or documentation control that needs a person to review it |
| **Not applicable** | No resources were evaluated against the control |

![Compliance platform view — framework scores, control coverage, and posture trend](/diagrams/p-compliance.svg)

> **Exceptions are auditable.** An exception or compensating control is recorded with a justification, an approver and a target date, stays visible in compliance views, and is flagged as its expiry nears.

---

## Frameworks

The platform tracks frameworks in two ways. **Frameworks with automated checks** have at least one working Onam check linked, so findings appear against their controls without you doing anything (not every control is automated). **Attestation-only frameworks** are ones where you record status, owners and evidence in Onam, and no scan result is claimed. The groups include:

| Group | Frameworks |
| --- | --- |
| **CIS — clouds** | CIS AWS (including versions 4.0.1, 5.0.0 and 6.0.0, plus compute, database, storage, EKS and end-user compute benchmarks) · CIS Azure (including compute, database, storage and AKS) · CIS GCP (including GKE, GKE Autopilot and Container-Optimized OS) · CIS OCI (including OKE) · CIS Alibaba Cloud (including ACK) · CIS IBM Cloud · CIS Kubernetes |
| **CIS — technologies** | Operating systems (Ubuntu, Debian, RHEL, CentOS, SUSE, VMware ESXi) · databases (PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, Oracle Database, IBM Db2, MongoDB, Cassandra, Snowflake) · web and app servers (NGINX, Apache HTTP Server, Apache Tomcat, IIS, WebSphere) · network devices (Cisco ASA, Cisco Firewall, Cisco IOS XE, IOS XR, NX-OS, Palo Alto, FortiGate, Check Point) · containers and platforms (Docker, OpenShift) · SaaS (Microsoft 365, SharePoint, Dynamics 365, Google Workspace, GitLab) |
| **US federal** | NIST 800-53 · NIST 800-171 · FedRAMP Moderate · FedRAMP High · CISA CE |
| **Standards and regulations** | ISO 27001:2022 · SOC 2 · PCI DSS · HIPAA · GDPR |
| **Regional** | RBI (banks) · RBI (NBFCs) · Canada PBMM |
| **AI** | OWASP Top 10 for LLM Applications 2025 · NIST AI RMF · ISO/IEC 42001 · selected EU AI Act controls · MITRE ATLAS (threat model) · OWASP Agentic 2026 (not scored yet). Only some AI controls are mapped to automated checks today; the rest you attest |

To request a framework, email hello@onamsecurity.com with the framework name and version.

---

## Reports and evidence

Evidence is collected per control from the scan that produced the result — the resources evaluated, their results, and when the evidence was collected.

| Format | Best for |
| --- | --- |
| **PDF** | Hand-off to an auditor — executive summary and per-framework reports |
| **CSV** | Spreadsheet review and GRC import |
| **Excel** | Per-framework workbooks |
| **JSON** | Programmatic use |

Every framework drills down from framework to control to resource, and compliance can be viewed per cloud account.

\`\`\`
GET /api/v1/compliance/framework/{framework_id}/report
GET /api/v1/compliance/report/{report_id}/export?format=pdf
\`\`\`

---

## Custom rules

Rules you build in the Rule Builder can carry their own framework mappings, so organisation-specific checks feed the same framework scores as built-in rules.

---

## Frequently asked questions

**Can I export a framework report for my auditor?**
Yes — PDF and CSV, plus Excel and JSON. Reports include an executive summary, control-by-control results and per-resource detail.

**What happens to my compliance score between scans?**
Scores reflect the most recent compliance run. Start a scan on demand any time to refresh; see [Agentless scanning](/platform/agentless).

**What if a control doesn't apply to my environment?**
If no resources are evaluated against it, the control is marked not applicable. If it applies but you accept the risk, record an exception with a justification, an approver and a target date.

**Can I track more than one version of a framework?**
Where the catalog includes several versions — CIS AWS, for example — each version is its own framework, so you can track them side by side.

---

## Next steps

- [Agentless scanning](/platform/agentless): how findings are produced before they become compliance evidence
- [The Onam Security platform](/platform): compliance in the context of the platform
- [Trust center](/trust): data handling and isolation guarantees auditors ask about
- [Book a demo](/request-demo) — generate a framework report against a live demo account
`,
  },
];
