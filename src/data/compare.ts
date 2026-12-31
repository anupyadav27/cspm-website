/**
 * Comparison pages — /compare/onam-vs-*
 *
 * THE RULE THIS FILE EXISTS TO ENFORCE
 * ------------------------------------
 * Nothing here asserts a fact about a competitor's product. Not one line.
 *
 * Marketing guardrail 2 requires every competitor claim to trace to that
 * competitor's own public page, with a URL and an access date. That is a real
 * bar, and it decays: a true statement about Wiz in August is a false statement
 * about Wiz in October, and a page full of unsourced gap-claims is both a legal
 * exposure and, worse, the thing that destroys the honesty this company is
 * actually selling.
 *
 * So we sidestep it entirely, the same way the live blog post
 * (/resources/blog/wiz-vs-orca-poc-questions) does: pose the seven
 * questions a buyer should ask, answer them **only for Onam**, and describe the
 * other platform only in its own published words (inTheirWords). A question is
 * not a claim. There is no "strengths" list in our words any more: a
 * description of a competitor in our words is a claim about them. An answer
 * about ourselves traces to facts/product.yaml, which is already cleared.
 *
 * If you add a line here that says what a competitor does, cannot do, or
 * charges — STOP. That needs their URL, an access date, and a human to clear
 * it. Guardrails 2 and 4.
 *
 * The one exception is `inTheirWords`: verbatim quotations from the
 * competitor's own public page, each with the address and the date we read
 * it — the house style of the wiz-alternatives post. A quotation is their
 * claim, attributed to them, not ours. Never paraphrase into a quote, never
 * quote a page you did not open, and re-date the entry when you re-read it.
 *
 * A second exception, `ratedAs` (competitor pages plan, 30 Dec 2026): a page may
 * show our published capability ratings for that vendor. The block is computed from
 * src/data/capability-ratings/ (src/lib/compare-score.ts), every competitor rating
 * keeps its public source and read date, and no score is typed here. The quotes and
 * the naming statements of such a page come from src/data/vendor-quotes.json.
 *
 * Domain pages (code, data, identity) carry their own `questions`, because
 * the seven platform questions do not separate a SAST tool or a DSPM tool.
 *
 * The shared QUESTIONS were cleared claim by claim against Product Truth on
 * 30 and 31 December 2026 (competitor pages claims map, T1). Do not widen an answer
 * without a new clearance. Coverage counts stay out of the copy (owner rule, 13 Dec 2026).
 */
import { naming, vendors } from "./vendor-quotes.json";
import { RESPONSE_SENTENCE } from "@/lib/capability-copy";
import { longDate } from "@/lib/capability-ratings";

export type Competitor = {
  slug: string;
  name: string;
  /** Shown in the H1: "Onam vs {name}" */
  shortName: string;
  /** Search-facing framing, no factual claim about them. */
  intro: string;
  /** Source of an attributed statement inside `intro`, linked right after it. */
  introSource?: { label: string; url: string };
  /** The one honest limit, guardrail 6. Different per page, all true. */
  honestLimit: string;
  /**
   * Domain comparisons only (code, data, identity). Absent on the cloud
   * platform pages, which use the shared QUESTIONS.
   */
  domain?: string;
  /** Overrides the shared seven questions for a domain comparison. */
  questions?: { q: string; onam: string }[];
  /** Verbatim quotations from the competitor's own pages. See header. */
  inTheirWords?: VendorQuotes[];
  /** How sentences refer to them when shortName reads badly there ("the dedicated CIEM tools"). */
  referAs?: string;
  /** True when the page covers several vendors, for verb agreement. */
  plural?: boolean;
  /** Domain pages: the Onam platform page for that domain, linked from the CTA. */
  platformHref?: string;
  /** <title> for a domain page. */
  metaTitle?: string;
  /** <meta name="description">, max 155 chars. Domain pages set their own. */
  metaDescription?: string;
  /**
   * Optional short box pointing to a related buyer's guide (e.g. a vendor-vs-vendor post) or comparison
   * page. The anchor is the link text, kept to the exact search phrase. Describes our page, never the vendors.
   */
  seeAlso?: { title: string; before: string; anchor: string; after: string } & (
    { blogSlug: string; to?: never } | { to: "/compare/wiz-alternatives"; blogSlug?: never }
  );
  /** Vendor key in the published capability ratings. Adds the score block and "where they lead". */
  ratedAs?: string;
  /** The company behind the product, when it is not the product name. */
  publisher?: string;
  /** Page FAQ. An answer about the vendor quotes the vendor and lists its sources. */
  faqs?: { q: string; a: string; sources?: { label: string; url: string; readOn: string }[] }[];
};

export type VendorQuotes = {
  vendor: string;
  /** Exact text as published on `url`, without quotation marks. */
  quotes: string[];
  url: string;
  /** Human label for the source, e.g. "snyk.io/product/snyk-code". */
  source: string;
  /** Date we opened the page, e.g. "5 October 2026". */
  accessed: string;
  /** Optional plain statement of a fact the vendor itself published (e.g. a retirement). */
  note?: string;
};

/** One vendor's quotes from vendor-quotes.json, grouped by the page they were read on. */
export function publishedQuotes(key: string, label: string): VendorQuotes[] {
  const v = vendors.find((x) => x.key === key);
  if (!v) throw new Error(`vendor-quotes.json has no vendor "${key}"`);
  const byUrl = new Map<string, VendorQuotes>();
  for (const q of v.quotes) {
    const entry = byUrl.get(q.url) ?? {
      vendor: label,
      quotes: [],
      url: q.url,
      source: q.source,
      accessed: longDate(q.read_on),
    };
    entry.quotes.push(q.text);
    byUrl.set(q.url, entry);
  }
  return [...byUrl.values()];
}

/** Palo Alto Networks' own statements on the Prisma Cloud and Cortex Cloud names. */
const paloAlto = (urlPart: string) => {
  const s = naming.palo_alto.statements.find((x) => x.url.endsWith(urlPart));
  if (!s) throw new Error(`vendor-quotes.json has no Palo Alto Networks statement for ${urlPart}`);
  return { text: s.text, label: s.source, url: s.url, readOn: longDate(s.read_on) };
};
const NEXT_VERSION = paloAlto("/announcing-innovations-cortex-cloud/");
const UPGRADE_GUIDE = paloAlto("/upgrade-from-prisma-cloud-to-cortex-cloud");
const UPGRADE_HELPER = paloAlto("/about-the-upgrade-helper");
const PRISMA_PAGE = paloAlto("/prisma/cloud");

/** Product Truth: runtime_sensor (not live) and limits cdr_no_automated_containment. */
export const RUNTIME_LIMIT = `The honest gap: our own runtime sensor is not live. ${RESPONSE_SENTENCE} If inline runtime blocking or automated containment is your first filter, that filter does not select Onam today.`;

/** The seven questions. Identical on every page — they are criteria, not claims. */
export const QUESTIONS: { q: string; onam: string }[] = [
  {
    q: "Which clouds get first-class treatment?",
    onam: "Posture checks cover AWS, Azure, Google Cloud, OCI, Alibaba Cloud, IBM Cloud and Kubernetes. Depth is not the same everywhere: unused-access analysis runs on AWS and Azure and needs your cloud audit logs flowing into Onam. Only on AWS is an escalation path raised to critical when the logs show the escalation calls being used. Ask any vendor how deep each cloud goes rather than for a headline number.",
  },
  {
    q: "Is the analysis cross-cloud, or per-cloud silos side by side?",
    onam: "Every Onam Security engine works from one asset inventory and writes to one findings model, so related findings are seen and ranked together. Identity escalation paths are found on AWS, Azure, Google Cloud and Kubernetes, within each cloud; multi-hop chains are followed on AWS and Google Cloud. A chain that crosses from one cloud into another is not followed. Trust analysis covers foreign accounts and SAML or OIDC federation.",
  },
  {
    q: "Is it agentless, and what does onboarding grant?",
    onam: "Mostly, and it depends on the feature. Posture scanning connects through read-only cloud roles; agentless workload scanning runs inside your account. It copies a disk snapshot and scans it there, on AWS, Azure, Google Cloud and IBM Cloud, on paid plans. On AWS, onboarding deploys the scanning resources, with write permissions, into your account. You grant access with a template Onam provides and run it in your own account, so you can read the permissions before you deploy it. Some features need something you deploy, such as the in-cluster connector for private Kubernetes clusters, and the scanner or collector that classifies data contents. The trade-off: our own runtime sensor is not live.",
  },
  {
    q: "How does it prioritise: severity labels or business impact?",
    onam: "By both. Severity is raised by context (exploit likelihood, an exposed attack path, a crown jewel, an active threat actor) and never lowered. Each critical and high finding also gets a FAIR-style low, likely and high loss estimate, for ranking. The loss estimate uses exploit likelihood, exposure, records at risk, data sensitivity and applicable regulations, and is raised for findings on an attack path. It is an estimate per finding, not a price for a whole route and not a prediction. Ask to see the inputs, not just the ranking.",
  },
  {
    q: "Does it connect findings across engines?",
    onam: "Yes. Every Onam Security engine works from one asset inventory and writes to one findings model. Attack paths walk only relationships confirmed by evidence; a path that rests on a wildcard permission or an inferred entry point is labelled inferred. Low-risk facts are kept and combined with later findings, so a role today and an exposed instance next week become one higher-severity finding that cites both. Attack paths light up when a live threat or incident touches them.",
  },
  {
    q: "Is compliance evidence continuous or point-in-time?",
    onam: "Scores are kept as a trend, not a single snapshot. CIS, NIST 800-53, ISO 27001, SOC 2, PCI DSS and HIPAA are among the frameworks with automated checks; others are attestation-only. Each framework has a 0-100% score with a trend, and you can drill down from framework to control to resource to finding. Controls with no automated check are marked for manual review. Exports are PDF, CSV, Excel and JSON.",
  },
  {
    q: "Does coverage span code to runtime?",
    onam: "From code to cloud, yes; at runtime, only in part. Onam Security covers code (static analysis, secrets, infrastructure files, dependencies and DAST), cloud posture, identity, data, attack paths, Kubernetes posture, SaaS posture checks for Microsoft 365, Google Workspace, GitHub, Snowflake and Okta, and cloud threat detection. Code findings link to the cloud workload or image built from them, with the method and confidence shown. Our own runtime sensor is not live; runtime detections from your own Falco can be imported as threats.",
  },
];

export const COMPETITORS: Competitor[] = [
  {
    slug: "onam-vs-wiz",
    name: "Wiz",
    shortName: "Wiz",
    intro:
      "If you are evaluating Wiz and Onam, here is Wiz in its own published words, and the seven questions worth asking each of us.",
    inTheirWords: [
      {
        vendor: "Wiz",
        quotes: [
          "Built for cloud and AI, Wiz AI-APP is the platform to secure your AI applications from code to runtime.",
          "A single list of prioritized issues of toxic combinations of cloud and AI risk that have a high probability of being exploited.",
          "Wiz connects in minutes via API and achieves full coverage across cloud and AI resources",
          "Runtime protection from the Wiz Sensor stops threats and provides deep, real-time threat detection.",
        ],
        url: "https://www.wiz.io/platform",
        source: "wiz.io/platform",
        accessed: "15 September 2026",
      },
    ],
    seeAlso: {
      title: "Looking beyond the two of us?",
      before: "Our page of ",
      anchor: "Wiz alternatives",
      to: "/compare/wiz-alternatives",
      after:
        " sets Onam next to Cortex Cloud, Orca, CrowdStrike and Defender for Cloud: each in its own words, when it fits, and its threat detection score against Wiz.",
    },
    honestLimit: RUNTIME_LIMIT,
  },
  {
    slug: "onam-vs-orca",
    name: "Orca Security",
    shortName: "Orca",
    intro:
      "If Orca is on your shortlist alongside us, here is Orca in its own published words, and the seven questions to run against both.",
    inTheirWords: [
      {
        vendor: "Orca Security",
        quotes: [
          "Orca Security is the complete Cloud Security Platform that detects, prioritizes, and remediates security risks and compliance issues across your cloud estate.",
          "Dynamic scoring and attack path analysis",
          "Agentless scanning across every workload",
          "Runtime observability and protection",
        ],
        url: "https://orca.security/platform/",
        source: "orca.security/platform",
        accessed: "15 September 2026",
      },
    ],
    honestLimit:
      "The honest gap: we are newer, and our integration surface is small — Jira and ServiceNow for tickets; Slack, PagerDuty, email and webhooks for alerts. Judge us on the graph and the paths, not on breadth of integrations.",
  },
  {
    // Was /compare/onam-vs-prisma-cloud, which 301s here (competitor pages plan, 30 Dec 2026).
    slug: "onam-vs-cortex-cloud",
    name: "Cortex Cloud",
    shortName: "Cortex Cloud",
    publisher: "Palo Alto Networks",
    metaTitle: "Onam vs Cortex Cloud (Prisma Cloud): seven questions | Onam",
    metaDescription:
      "Onam vs Cortex Cloud (Prisma Cloud): Palo Alto Networks in its own words, threat detection scores with sources, and seven questions answered for Onam.",
    intro: `Palo Alto Networks describes Cortex Cloud as the next version of Prisma Cloud (its own blog, read ${NEXT_VERSION.readOn}). Here is Cortex Cloud in its own published words, and the seven questions that apply to both.`,
    introSource: { label: "Read the Palo Alto Networks post", url: NEXT_VERSION.url },
    inTheirWords: publishedQuotes("cortex", "Palo Alto Networks: Cortex Cloud"),
    ratedAs: "cortex",
    faqs: [
      {
        q: "Is Cortex Cloud the same as Prisma Cloud?",
        a: `Palo Alto Networks describes Cortex Cloud as the next version of Prisma Cloud. In its own words: \u201c${NEXT_VERSION.text}\u201d The Prisma Cloud product page was still published when we read it on ${PRISMA_PAGE.readOn}.`,
        sources: [NEXT_VERSION, PRISMA_PAGE],
      },
      {
        q: "I use Prisma Cloud today. Which comparison should I read?",
        a: `This one. The seven questions apply whichever product name is on your contract, but the quotes and the ratings on this page were read for Cortex Cloud. Palo Alto Networks publishes an upgrade guide: \u201c${UPGRADE_GUIDE.text}\u201d On the upgrade period it says: \u201c${UPGRADE_HELPER.text}\u201d Ask which product a new quote covers.`,
        sources: [UPGRADE_GUIDE, UPGRADE_HELPER],
      },
    ],
    honestLimit:
      "The honest gap: if you already run Palo Alto Networks products across your company, the consolidation argument runs in their favour, not ours. Onam Security is one platform for cloud security, not a portfolio, and we do not pretend that is the same thing.",
  },
  {
    slug: "onam-vs-defender",
    name: "Microsoft Defender for Cloud",
    shortName: "Defender for Cloud",
    intro:
      "Defender for Cloud is a common consideration for Azure-centred environments. Here it is in Microsoft's own documentation, and the seven questions worth asking of both of us.",
    inTheirWords: [
      {
        vendor: "Microsoft Defender for Cloud",
        quotes: [
          "a Cloud Native Application Protection Platform (CNAPP), which is a unified solution that combines multiple cloud security tools to protect applications across their entire lifecycle",
          "Summarize your security posture based on the security recommendations.",
          "Connect to your multicloud environments by using agentless methods for CSPM insight and CWPP protection",
        ],
        url: "https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-cloud-introduction",
        source: "learn.microsoft.com, Defender for Cloud overview",
        accessed: "14 September 2026",
        note: "The same documentation lists attack path analysis under the paid Defender CSPM plan, and server protection through Microsoft Defender for Endpoint.",
      },
    ],
    honestLimit:
      "The honest gap: if your estate is overwhelmingly Azure and Microsoft, the native option is a genuinely reasonable answer and the burden is on us to justify a second tool. Our case is strongest where the estate spans several clouds.",
  },
  {
    slug: "onam-vs-snyk",
    metaTitle: "Onam vs Snyk for code security: seven questions to ask both | Onam Security",
    name: "Snyk",
    shortName: "Snyk",
    domain: "Code security",
    platformHref: "/platform/code-security",
    metaDescription:
      "Onam vs Snyk for code security: Snyk in its own published words, seven questions answered for Onam, and the one place Snyk is built for and we are not.",
    intro:
      "If Snyk is on your list next to Onam for code security, the useful framing is that the two start from opposite ends: Snyk, by its own description below, from where code is written; Onam from the platform that already watches your cloud. These are the questions that decide which end your team needs first.",
    inTheirWords: [
      {
        vendor: "Snyk",
        quotes: [
          "Snyk’s AI-native and agentic platform helps organizations secure and govern development to unleash productivity, reduce business risk, and accelerate software delivery for the age of AI.",
        ],
        url: "https://snyk.io/platform/",
        source: "snyk.io/platform",
        accessed: "5 October 2026",
      },
      {
        vendor: "Snyk Code",
        quotes: [
          "Find and auto-fix vulnerabilities as you code, with in-line remediation recommendations right in your IDE and pull requests.",
          "Scan, and automatically remediate source code issues with pre-screened fixes in seconds to minutes, build-free in the IDE and pull requests.",
        ],
        url: "https://snyk.io/product/snyk-code/",
        source: "snyk.io/product/snyk-code",
        accessed: "5 October 2026",
      },
    ],
    questions: [
      {
        q: "Where does a finding first reach the developer?",
        onam: "After a scan of the repository, in the Onam console. Onam has no editor plugin, CI plugin or pull-request check today: a scan reports, and a pipeline that wants a gate calls the scan API and decides for itself.",
      },
      {
        q: "Does a dependency finding know whether the code is running and reachable?",
        onam: "No. Onam ranks a dependency finding by CVSS, EPSS exploit probability, CISA KEV membership and whether a fix exists, not by call-graph reachability. Code findings do link to the cloud workload or container image built from the repository, with the match method and confidence shown.",
      },
      {
        q: "How does it decide which code findings are real?",
        onam: "By what each rule can prove. Findings from data-flow and code-structure rules are listed as security issues with their own severity; pattern-rule matches are listed separately as hotspots to review and capped at medium, so they cannot bury a proven flaw.",
      },
      {
        q: "Are IaC templates judged by the same rules as the running cloud?",
        onam: "No. Terraform, Kubernetes YAML, CloudFormation and Dockerfiles in the repository are checked in the same scan as the code, using an IaC rule set of their own, separate from the rules the posture engine applies to deployed resources.",
      },
      {
        q: "Where does secret detection look?",
        onam: "Every file in the current state of the scanned branch, using community and Onam secret patterns for cloud keys, private keys, SaaS tokens and hard-coded credentials. It does not scan git history or test whether a credential is live.",
      },
      {
        q: "What does an automated fix actually do?",
        onam: "AI Code Fix rewrites each source file flagged by static analysis with a large language model and pushes the result to a separate branch. It opens no pull request, merges nothing and deploys nothing, and today it is run with you on request rather than from a console button. The full content of each affected file is sent to the model, which is worth knowing before you use it.",
      },
      {
        q: "What does it cost the team on day one?",
        onam: "A repository address and a scan. Nothing blocks a build, so the first week is reading findings, not negotiating exceptions with every team whose pipeline went red.",
      },
    ],
    honestLimit:
      "The honest gap: Snyk is built to meet developers where they write code, in the editor and the pull request, in its own words above. Onam has a VS Code extension and pull-request checks, but our AI Code Fix pushes a branch rather than opening a pull request. If developer adoption at the keyboard is the main goal, Snyk is built around that. Our case is code, dependency and app testing in the same platform as your cloud posture, with proven findings kept apart from noise.",
  },
  {
    slug: "onam-vs-cyera",
    metaTitle: "Onam vs Cyera for DSPM: six data security questions | Onam Security",
    name: "Cyera",
    shortName: "Cyera",
    domain: "Data security (DSPM)",
    platformHref: "/platform/data-security",
    seeAlso: {
      title: "Cyera vs Prisma Cloud",
      before: "Weighing Cyera against Palo Alto Networks rather than against Onam? Our guide ",
      anchor: "Cyera vs Prisma Cloud",
      blogSlug: "cyera-vs-prisma-cloud-dspm",
      after: " sets the two side by side for DSPM, each quoted from the vendor's own pages.",
    },
    metaDescription:
      "Onam vs Cyera for DSPM: Cyera in its own published words, six data security questions answered for Onam, and the honest gap on content classification.",
    intro:
      "If Cyera is on your DSPM shortlist with Onam, the two make a different first choice: Cyera, in its own words below, classifies the data itself; Onam builds the data question into the same graph as the rest of your cloud risk. These questions show which one fits.",
    inTheirWords: [
      {
        vendor: "Cyera",
        quotes: [
          "One unified platform to discover sensitive and proprietary data, govern human and AI access, and stop AI-driven risk in real time.",
          "Rapid agentless discovery and AI-native classification link sensitive and proprietary data with identities, access paths, and organizational context, enabling precise control of human and AI permissions and prioritization of real risk.",
        ],
        url: "https://www.cyera.com/platform",
        source: "cyera.com/platform",
        accessed: "5 October 2026",
      },
      {
        vendor: "Cyera DSPM",
        quotes: [
          "Uncover sensitive data across structured and unstructured sources, including what’s unique to your business. Cyera uses an AI-native classifier that adapts to your environment and classifies data automatically, with zero tuning.",
          "Take consistent actions on data that you trust over cloud, SaaS, DBaaS, and on-prem data stores.",
        ],
        url: "https://www.cyera.com/platform/dspm",
        source: "cyera.com/platform/dspm",
        accessed: "5 October 2026",
      },
    ],
    questions: [
      {
        q: "How is data classified — by reading contents, or from metadata?",
        onam: "Both. By default, from metadata: resource names, descriptions, tags, database and schema names, and configuration. Where you deploy Onam's DSPM scanner in your own cloud account (AWS: S3 and RDS/Aurora snapshots; Azure: Blob Storage, Files and Azure SQL; Google Cloud: Cloud Storage, BigQuery and Cloud SQL) or the on-prem collector (SMB and NTFS file shares, NetApp and FSx), DSPM also reads samples of files and rows and classifies their contents with country-specific detectors.",
      },
      {
        q: "Which data stores are covered?",
        onam: "Cloud data services across the clouds Onam scans: S3, RDS, Aurora, DynamoDB, Redshift and more on AWS; Blob Storage, Azure SQL, Cosmos DB and Data Lake Storage on Azure; GCS, BigQuery, Firestore and Spanner on GCP; the equivalents on OCI, Alibaba Cloud and IBM Cloud; Kubernetes secrets; plus self-hosted databases and Snowflake once onboarded.",
      },
      {
        q: "Who can actually reach the data — and by which path?",
        onam: "Each store shows the grants that make it public, the other accounts its policy lets in, the principals seen accessing it in the last 30 days, and the attack paths that end at it. A bucket that is encrypted at rest but publicly reachable is still treated as exposed. Per-identity effective permissions are answered in CIEM, on the same graph.",
      },
      {
        q: "Does it follow data after it lands?",
        onam: "Yes, as far as the cloud's resource relationships describe it. Replication, backup, ETL, streaming and export hops are linked into chains from the original source, and every hop that crosses a region or an account is flagged.",
      },
      {
        q: "Is a data finding connected to the rest of your cloud risk?",
        onam: 'It sits on the same graph as posture, identity and attack paths. A sensitive store becomes the crown jewel at the end of an attack path, so the question changes from "is this bucket risky" to "which chain of findings reaches it".',
      },
      {
        q: "What leaves your environment to make this work?",
        onam: "For metadata classification, metadata read through cloud APIs. Content classification runs in the DSPM scanner you deploy in your own cloud account, or the collector on your own network.",
      },
    ],
    honestLimit:
      "The honest gap: Onam's content classification covers selected stores on AWS, Azure and Google Cloud plus on-prem file shares, through a scanner you deploy. Cyera describes AI-native classification of structured and unstructured data across cloud, SaaS, DBaaS and on-premises stores. If content classification across SaaS and every data service is the main requirement, that is Cyera's design and not ours. Our case is data exposure joined to identity, network and attack paths on one graph.",
  },
  {
    slug: "onam-vs-ciem-tools",
    metaTitle: "Onam vs CIEM tools: Sonrai and Entra Permissions Management | Onam Security",
    name: "dedicated CIEM tools",
    shortName: "CIEM tools",
    referAs: "the dedicated CIEM tools",
    plural: true,
    domain: "Identity and entitlements (CIEM)",
    platformHref: "/platform/ciem",
    metaDescription:
      "Onam vs dedicated CIEM tools (Sonrai, the retired Entra Permissions Management): vendors in their own words, seven CIEM questions, one honest gap.",
    intro:
      "Cloud infrastructure entitlement management is sold both as a specialist product and as one engine inside a wider platform. If you are deciding between a dedicated CIEM tool and Onam — or replacing Microsoft Entra Permissions Management, which Microsoft has retired — these are the questions that separate the options.",
    inTheirWords: [
      {
        vendor: "Sonrai Security — Cloud Permissions Firewall",
        quotes: [
          "A one-click solution to least privilege without disrupting DevOps.",
          "The Cloud Permissions Firewall removes dangerous permissions before an attack can use them. Unused privileges, services, and regions are blocked in seconds with automated global policies.",
          "When an agent, human or machine needs new access, an automated just-in-time workflow is routed through your ChatOps tool for seamless approval.",
        ],
        url: "https://sonraisecurity.com/",
        source: "sonraisecurity.com",
        accessed: "5 October 2026",
      },
      {
        vendor: "Microsoft Entra Permissions Management",
        quotes: [
          "Microsoft Entra Permissions Management is a cloud infrastructure entitlement management (CIEM) solution that provides comprehensive visibility into permissions assigned to all identities.",
          "Effective April 1, 2025, Microsoft Entra Permissions Management will no longer be available for purchase, and on November 1, 2025, we'll retire and discontinue support of this product.",
        ],
        url: "https://learn.microsoft.com/en-us/previous-versions/entra/permissions-management/overview",
        source: "learn.microsoft.com, Permissions Management overview (previous versions)",
        accessed: "5 October 2026",
        note: "Microsoft's own documentation now sits under previous versions. If you are on it, you are choosing a replacement either way.",
      },
    ],
    questions: [
      {
        q: "Does it resolve effective permissions, or only list attached policies?",
        onam: "Effective permissions. On AWS, group policies are expanded onto members, conditions are classified, explicit denies are netted out and SCP deny statements are checked; Azure assignments, GCP bindings and Kubernetes RoleBindings resolve into the same table. Trust relationships are analysed alongside.",
      },
      {
        q: "Is unused access measured against real activity?",
        onam: "On AWS, yes: granted actions are compared with CloudTrail activity collected by Onam's threat detection, and the high-risk unused ones are listed. Usage-based analysis for the other clouds is not shipped yet. Findings that need no logs — escalation paths, shadow admins, cross-account trust — work as soon as the account is connected.",
      },
      {
        q: "Are machine identities first-class?",
        onam: "Yes. AWS roles are classified by who can assume them: AWS services, execution roles, CI/CD over OIDC, EKS service accounts, cross-account principals, and Azure managed identities, GCP service accounts and Kubernetes service accounts are resolved like users, with the link from each VM, instance or pod to the identity it runs as.",
      },
      {
        q: "Which privilege-escalation paths have actually been used?",
        onam: "Escalation paths found from policy are cross-checked against cloud detection and response: when the same identity has recently called escalation operations such as AssumeRole, PassRole or CreatePolicyVersion, the AWS finding is raised and marked CDR-confirmed. That shows the identity is exercising escalation operations; it does not prove each hop was walked.",
      },
      {
        q: "Does it look inside databases, or only at cloud IAM?",
        onam: "Partly. Database CIEM connects to databases with credentials you provide and detects identity activity inside them — new superuser and admin role grants, failed-login spikes, bulk reads. It does not yet analyse table-level grants as effective permissions.",
      },
      {
        q: "How does an access review end?",
        onam: "With a recorded decision. Each flagged identity carries a state — pending, needs remediation, reviewed or deferred — with the reviewer, the time and the evidence that triggered it, in an audit trail. Decisions expire and come back for review.",
      },
      {
        q: "Is identity risk connected to data and network exposure?",
        onam: "On the same graph. An over-permissioned role becomes one step in an attack path that ends at a sensitive data store, so it is ranked by what it reaches, not by how many permissions it has.",
      },
    ],
    honestLimit:
      "The honest gap: Onam finds dangerous and, on AWS, unused permissions, but it does not enforce anything. Nothing in Onam blocks a permission by policy or brokers just-in-time access — your team applies the change. If automated enforcement is what you are buying, Sonrai describes exactly that in its own words above, and we do not offer it.",
  },
];

export const getCompetitor = (slug: string) => COMPETITORS.find((c) => c.slug === slug);

/** The questions a page answers: its own for a domain comparison, else the shared seven. */
export const questionsFor = (c: Competitor) => c.questions ?? QUESTIONS;

/** Number words for headings ("The seven questions"). */
export const countWord = (n: number) =>
  ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ??
  String(n);

/**
 * Provenance line shown on the index page. Update the date whenever the shared
 * questions are revisited — a comparison page with no date silently rots.
 */
export const VERIFIED_ON = "31 December 2026";
