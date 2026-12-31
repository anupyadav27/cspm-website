/**
 * Generates public/sitemap.xml and public/llms.txt from the route files plus
 * docs/blog/platform/solutions data.
 * Runs at build time (see the "build" script in package.json): tsx scripts/generate-sitemap.ts
 */
import { readdirSync, writeFileSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { SITE_URL } from "../src/lib/seo";
import { AI_PRODUCT } from "../src/data/ai-product";
import { allDocSlugs, DOC_SECTIONS, getDocArticle } from "../src/data/docs";
import { BLOG_POSTS } from "../src/data/blog-posts";
import { LEARN_ARTICLES } from "../src/data/learn-articles";
import { COMPETITORS } from "../src/data/compare";
import { WIZ_ALTERNATIVES_META } from "../src/data/wiz-alternatives";
import capabilityData from "../src/data/capability-ratings/threat-detection.json";
import type { MatrixData } from "../src/lib/capability-ratings";
import { llmsBlock, llmsFullSection } from "../src/lib/capability-copy";
import { AUTHORS } from "../src/data/authors";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, readdirSync as readDir } from "node:fs";
import { platformPages } from "../src/data/platform-pages";
import {
  awsData,
  azureData,
  gcpData,
  ociData,
  alicloudData,
  ibmData,
  kubernetesData,
} from "../src/data/solutions-clouds";
import { financialData, healthcareData, governmentData } from "../src/data/solutions-industries";

const here = dirname(fileURLToPath(import.meta.url));
const routesDir = join(here, "../src/routes");
const repoRoot = join(here, "..");
const TODAY = new Date().toISOString().slice(0, 10);

/**
 * <lastmod> from git history, not from a constant.
 *
 * WHY. Until 2026-09-15 only blog posts carried a lastmod (their publish date) and every
 * other URL carried none, so Google fell back to its own guess — and the 2026-09-14
 * Search Console sweep found nine indexed pages not recrawled since early August although
 * they had changed on 08-19 and 09-01. A sitemap that cannot say "this page changed" is
 * a sitemap that cannot ask for a recrawl.
 *
 * The date is the newest commit touching the lines that make up the page: the route file,
 * plus the block of the data module that page reads (a slug block in learn-articles.ts,
 * the export the route imports from solutions-*.ts). Uncommitted lines blame as "now", so
 * a page edited in the working tree is dated today; an untracked file is today too.
 * Whole-file dates are deliberately NOT used for shared data modules — editing one learn
 * article must not re-date all thirteen, because a lastmod that lies is ignored.
 */
function blameDate(file: string, start?: number, end?: number): string | undefined {
  const abs = join(repoRoot, file);
  if (!existsSync(abs)) return undefined;
  const args = ["blame", "--line-porcelain"];
  if (start !== undefined && end !== undefined) args.push("-L", `${start},${end}`);
  args.push("--", file);
  let out: string;
  try {
    out = execFileSync("git", args, {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return TODAY; // untracked (new) file
  }
  let max = 0;
  for (const m of out.matchAll(/^author-time (\d+)$/gm)) max = Math.max(max, Number(m[1]));
  return max ? new Date(max * 1000).toISOString().slice(0, 10) : undefined;
}

/** 1-based [start, end] from the first line matching `marker` to the line before the next `sibling`. */
function blockRange(file: string, marker: RegExp, sibling: RegExp): [number, number] | undefined {
  const abs = join(repoRoot, file);
  if (!existsSync(abs)) return undefined;
  const lines = readFileSync(abs, "utf8").split("\n");
  const start = lines.findIndex((l) => marker.test(l));
  if (start < 0) return undefined;
  let end = lines.length - 1;
  for (let i = start + 1; i < lines.length; i++) {
    if (sibling.test(lines[i])) {
      end = i - 1;
      break;
    }
  }
  return [start + 1, end + 1];
}

const escapeRe = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Date of one slug's block inside a data file (learn, docs, compare, blog). */
function slugBlockDate(file: string, slug: string): string | undefined {
  const r = blockRange(file, new RegExp(`^\\s*slug: "${escapeRe(slug)}",?$`), /^\s*slug: "/);
  return r ? blameDate(file, r[0], r[1]) : undefined;
}

const newest = (...dates: (string | undefined)[]) =>
  dates
    .filter((d): d is string => !!d)
    .sort()
    .at(-1);

/**
 * A static route's date: the route file, plus whatever it imports from src/data — but only
 * the block it actually uses. A named export smaller than 60% of its file is taken as that
 * page's own data; otherwise the page's slug block is tried; otherwise the module is ignored.
 */
function staticRouteDate(routeRel: string, path: string): string | undefined {
  const routeFile = `src/routes/${routeRel}`;
  const dates = [blameDate(routeFile)];
  const src = readFileSync(join(repoRoot, routeFile), "utf8");
  const seg = path.split("/").filter(Boolean).at(-1) ?? "";
  for (const m of src.matchAll(/import \{([^}]+)\} from "@\/data\/([^"]+)"/g)) {
    const mod = `src/data/${m[2]}.ts`;
    if (!existsSync(join(repoRoot, mod))) continue;
    const total = readFileSync(join(repoRoot, mod), "utf8").split("\n").length;
    for (const rawName of m[1].split(",")) {
      const name = rawName.trim().split(/\s+as\s+/)[0];
      if (!name) continue;
      const r = blockRange(mod, new RegExp(`^export const ${escapeRe(name)}\\b`), /^export /);
      if (r && r[1] - r[0] + 1 < total * 0.6) {
        dates.push(blameDate(mod, r[0], r[1]));
      } else if (seg) {
        dates.push(slugBlockDate(mod, seg));
      }
    }
  }
  return newest(...dates);
}

/** Which docs-articles file holds a doc slug, so its block can be dated. */
function docSlugDate(slug: string): string | undefined {
  const dir = join(repoRoot, "src/data/docs-articles");
  const candidates = existsSync(dir)
    ? readDir(dir)
        .filter((f) => f.endsWith(".ts"))
        .map((f) => `src/data/docs-articles/${f}`)
    : [];
  candidates.push("src/data/docs.ts");
  for (const f of candidates) {
    const d = slugBlockDate(f, slug);
    if (d) return d;
  }
  return undefined;
}

function collectRouteFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(".tsx"))
    .map((e) => relative(routesDir, join(e.parentPath, e.name)));
}

/**
 * "docs.index.tsx" -> "/docs", "platform/cspm.tsx" -> "/platform/cspm", dynamic ($) routes -> null.
 *
 * Files with an escaped dot ("[.]", e.g. compare/onam-vs-wiz[.]html.tsx) are also skipped:
 * they exist only to 301 a retired address to its replacement, and a redirect belongs in
 * the sitemap no more than a 404 does — the target is already listed. Left in, the
 * ".".replaceAll below also mangles them into "onam-vs-wiz[/]html".
 */
/**
 * Route files that only 301 to another page. Same reasoning as the "[.]" files above:
 * a redirect does not belong in the sitemap, and its target is already listed.
 */
const REDIRECT_ONLY_ROUTES = new Set([
  "platform/secops.tsx",
  "company/security.tsx",
  "security.tsx",
  "compare/onam-vs-prisma-cloud.tsx",
]);

/** A route file with a redirect and no component is redirect-only (e.g. the retired
 *  Estate, FinOps, DRM and AIOps addresses, src/data/retired-pages.ts). */
function isRedirectOnly(rel: string): boolean {
  const src = readFileSync(join(routesDir, rel), "utf8");
  return /throw redirect\(/.test(src) && !/component:/.test(src);
}

/** A route that sets robots "noindex" (e.g. /start-free/thanks) must not be in the sitemap:
 *  Search Console flags "Submitted URL marked noindex" (alert seen 14 Dec 2026). */
function isNoindex(rel: string): boolean {
  const src = readFileSync(join(routesDir, rel), "utf8");
  return /name:\s*"robots",\s*content:\s*"[^"]*noindex/.test(src);
}

function fileToPath(rel: string): string | null {
  if (rel === "__root.tsx" || rel.includes("$") || rel.includes("[.]")) return null;
  if (REDIRECT_ONLY_ROUTES.has(rel.replaceAll("\\", "/")) || isRedirectOnly(rel)) return null;
  if (isNoindex(rel)) return null;
  let p = rel.slice(0, -".tsx".length).replaceAll("\\", "/").replaceAll(".", "/");
  if (p === "index") return "/";
  if (p.endsWith("/index")) p = p.slice(0, -"/index".length);
  return `/${p}`;
}

/** platform-pages.ts key -> path under /platform: AI-SPM sub-pages live at /platform/ai-spm/<page>. */
function platformPath(slug: string): string {
  return slug.startsWith("ai-spm-") ? `ai-spm/${slug.slice("ai-spm-".length)}` : slug;
}

type Entry = { loc: string; lastmod?: string };

const routeFileFor = new Map<string, string>();
for (const rel of collectRouteFiles(routesDir)) {
  const p = fileToPath(rel);
  if (p !== null) routeFileFor.set(p, rel);
}
const staticPaths = new Set(routeFileFor.keys());

/**
 * Free tools. These are self-contained static pages under public/tools/, not route
 * files, so collectRouteFiles() cannot see them — list them here or they never reach
 * the sitemap. The /tools index itself IS a route (src/routes/tools.tsx) and is picked
 * up automatically.
 *
 * Keep the .html extension. Directory-style paths (/tools/foo/) do NOT work: the router
 * 307s the trailing slash away and then 404s, because nothing serves index.html for the
 * bare path.
 */
const TOOL_PATHS = [
  "/tools/fair-exposure-calculator.html",
  "/tools/roi-consolidation-calculator.html",
];

const entries: Entry[] = [
  ...[...staticPaths]
    .sort()
    .map((p) => ({ loc: p, lastmod: staticRouteDate(routeFileFor.get(p)!, p) })),
  ...TOOL_PATHS.map((loc) => ({ loc, lastmod: blameDate(`public${loc}`) })),
  ...allDocSlugs().map((slug) => ({ loc: `/docs/${slug}`, lastmod: docSlugDate(slug) })),
  ...LEARN_ARTICLES.map((a) => ({
    loc: `/learn/${a.slug}`,
    lastmod: newest(
      slugBlockDate("src/data/learn-articles.ts", a.slug),
      blameDate("src/routes/learn.$slug.tsx"),
    ),
  })),
  // /compare/$slug is a dynamic route, so pathFor() skips it — enumerate explicitly.
  ...COMPETITORS.map((c) => ({
    loc: `/compare/${c.slug}`,
    lastmod: newest(
      slugBlockDate("src/data/compare.ts", c.slug),
      blameDate("src/routes/compare/$slug.tsx"),
    ),
  })),
  // /company/team/$slug — one entity page per named author (untracked until committed → today).
  ...AUTHORS.map((a) => ({
    loc: `/company/team/${a.slug}`,
    lastmod: blameDate("src/data/authors.ts"),
  })),
  ...BLOG_POSTS.map((p) => ({
    loc: `/resources/blog/${p.slug}`,
    // Publish date, or the last edit if the post was revised after publishing.
    lastmod: newest(
      new Date(p.date).toISOString().slice(0, 10),
      slugBlockDate("src/data/blog-posts.ts", p.slug),
    ),
  })),
];

// The capability pages, and the compare pages that show a score, render their ratings from a JSON
// data file the route-date logic above does not see: a re-run of
// scripts/build-capability-data.ts re-dates them too.
const ratedPages = new Set([
  WIZ_ALTERNATIVES_META.path,
  ...COMPETITORS.filter((c) => c.ratedAs).map((c) => `/compare/${c.slug}`),
]);
for (const e of entries) {
  if (
    e.loc === "/compare/capabilities" ||
    e.loc.startsWith("/compare/capabilities/") ||
    ratedPages.has(e.loc)
  ) {
    e.lastmod = newest(e.lastmod, blameDate("src/data/capability-ratings/threat-detection.json"));
  }
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(({ loc, lastmod }) =>
    [
      "  <url>",
      `    <loc>${SITE_URL}${loc === "/" ? "/" : loc}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      "  </url>",
    ].join("\n"),
  ),
  "</urlset>",
  "",
].join("\n");

writeFileSync(join(here, "../public/sitemap.xml"), xml);
console.log(`sitemap.xml written: ${entries.length} URLs`);

/* ----------------------------- llms.txt ----------------------------- */

/** One-line trim at a word boundary for llms.txt descriptions. */
function oneLine(s: string, max = 180): string {
  const text = s.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

const clouds = [
  ["aws", awsData],
  ["azure", azureData],
  ["gcp", gcpData],
  ["oci", ociData],
  ["alicloud", alicloudData],
  ["ibm", ibmData],
  ["kubernetes", kubernetesData],
] as const;
const industries = [
  ["financial", financialData],
  ["healthcare", healthcareData],
  ["government", governmentData],
] as const;

const llms = `# Onam

> Onam (${SITE_URL}) is Onam Security: cloud security, SaaS security and code security on one
> security graph. It finds and ranks risks and gives a fix prompt for your own AI assistant. ${AI_PRODUCT}
> (formerly Onam AI), its AI security analyst and agentic SOC, is live: the AI SOC that fixes, with your approval.
> It carries out the fix after you approve that exact change.
>
> The company, Onam Security, is based in Noida, India (office: Sector-62,
> Noida, Uttar Pradesh), founded by Anup Yadav. Its product, Onam Security, is priced per unit:
> $20 per unit a month on Complete (includes data security), $14 per unit on Posture, $39 per active
> developer for code security, minimum 25 units; Enterprise contracts on request. A free plan covers
> up to 25 units of cloud security with API-based scanning (CSPM, CIEM, DSPM through APIs, AI-SPM; no Kubernetes,
> data-content or vulnerability scanning): visitors register at /start-free and the team emails their
> login. A free one-time audit scan of one cloud account is also offered.
>
> Onam Security is a unified CNAPP (cloud-native application protection platform):
> CSPM (cloud security posture management), CIEM, DSPM (data security posture management), CWPP
> (cloud workload protection), SSPM (SaaS security posture management), agentless workload scanning,
> attack path analysis, cloud threat detection & response (CDR), API security, database security,
> encryption & key management, code security, and compliance — across AWS, Azure, GCP, OCI, Alibaba
> Cloud, IBM Cloud, Kubernetes, and major SaaS platforms. Posture scanning connects through
> read-only cloud roles; agentless workload scanning runs inside your account.

Full site content (docs + blog, one file): ${SITE_URL}/llms-full.txt

## Products

- [Onam Security](${SITE_URL}/platform): cloud, SaaS and code security: posture, identity, data, workloads, attack paths and compliance, every engine on one security graph. Cloud priced per unit on the Posture or Complete plan, with SaaS security included in the plan; code per developer; or an Enterprise contract; prices at ${SITE_URL}/pricing. A free one-time audit scan of one cloud account is available: ${SITE_URL}/audit-scan
- [${AI_PRODUCT}](${SITE_URL}/agentic-soc) (live; formerly Onam AI, and before that Onam AIOps): the AI SOC that fixes, with your approval. Your AI security analyst and agentic SOC for Onam Security, with agents for assets, security, compliance and data. Ask about findings, attack paths and data security; every answer cites its evidence and masks sensitive values. It routes each finding to its owner and raises a Jira or ServiceNow ticket for it, and carries out the fix after you approve that exact change; it can undo a fix it has applied. Auto-run of safe fixes is off by default. Emergency containment and runtime response through EDR are planned; blocking goes through your own tools. Approvals: ${SITE_URL}/agentic-soc/approvals. What works today: ${SITE_URL}/agentic-soc/availability. What is an agentic SOC: ${SITE_URL}/learn/agentic-soc

Key facts:
- Every major cloud supported as a first-class citizen: AWS, Microsoft Azure, Google Cloud (GCP), Oracle Cloud (OCI), Alibaba Cloud, IBM Cloud, Kubernetes
- One platform covering posture, identity, data, workloads, threats, code and compliance, with a continuously updated library of posture, identity and threat checks
- Discovers the cloud services your teams actually run and checks them on every scan
- The compliance frameworks your auditors ask for, with evidence per control: CIS Benchmarks, NIST 800-53, NIST 800-171, ISO 27001:2022, PCI DSS v4.0.1, HIPAA, SOC 2, GDPR, FedRAMP High/Moderate, Canada PBMM, RBI, and more
- SaaS security for Microsoft 365, SharePoint, Google Workspace, GitHub, GitLab, Bitbucket Cloud, Snowflake, Dynamics 365, Okta and the other SaaS apps your business runs on; SaaS security is included in the plan
- CIS benchmark checks for the technologies you run: Linux distributions, databases, web servers, virtualization and network devices
- Posture scanning connects through read-only cloud roles (IAM role / service principal / service account); for AWS Onam assumes your role and stores no secret, and where a cloud needs a stored credential it is kept in AWS Secrets Manager, encrypted with AWS KMS
- Agentless workload scanning uses point-in-time snapshots orchestrated inside the customer's own account (AWS Step Functions, Azure Logic Apps, GCP Workflows); raw disk data never leaves the customer environment
- All clouds, SaaS platforms, and engines write into one graph: attack paths can cross clouds, and only edges confirmed by evidence are walked
- Unified CNAPP posture score across CSPM, CDR and identity, CWPP, DSPM, network, threat and AppSec
- FAIR-style loss estimate per finding (minimum, likely, maximum) from EPSS, exposure, records, data sensitivity, asset value and regulation, raised for findings on attack paths
- Every posture rule carries written remediation guidance and every finding an AI fix prompt for CLI, Terraform or console steps; code findings get a ready fix prompt for the developer's own AI coding assistant through the Onam MCP server and VS Code
- Code security in the same console: SAST for the languages your teams write in, including Python, JavaScript, TypeScript, Java, C#, Go and PHP (proven issues kept apart from hotspots), secret detection, IaC checks, SCA with CycloneDX 1.5 SBOM and EPSS/KEV risk scoring across the package ecosystems you depend on, and DAST. See ${SITE_URL}/platform/code-security
- The AI Assistant inside Onam Security answers posture questions from live findings, read-only and tenant-scoped, with a link to every finding behind each answer

## Positioning

Onam Security is an alternative to Wiz, Orca Security, Palo Alto Networks (Prisma Cloud / Cortex Cloud),
and Microsoft Defender for Cloud in the CSPM / CNAPP market. Onam's focus: posture checks on every major cloud
(including OCI, Alibaba Cloud, and IBM Cloud) through one engine, a single cross-cloud security graph,
and FAIR-style risk estimates per finding. Unused-access analysis runs on AWS, Azure and Google Cloud (it needs
cloud audit logs); shadow-admin detection runs on AWS, Azure, Google Cloud and Kubernetes.
See: ${SITE_URL}/resources/blog/wiz-vs-orca-poc-questions

## Head-to-head comparisons

These pages quote each competitor only in its own published words, with the source and date,
pose evaluation questions and answer them for Onam ONLY, and state plainly where Onam is not
the right choice.

- [Wiz alternatives](${SITE_URL}${WIZ_ALTERNATIVES_META.path}): Onam, Cortex Cloud, Orca, CrowdStrike Falcon Cloud Security and Microsoft Defender for Cloud, each in its own published words, when it fits, its published threat detection score, and where Wiz leads.
${COMPETITORS.map((c) => `- [Onam vs ${c.shortName}](${SITE_URL}/compare/${c.slug}): ${c.domain ? `${c.domain} — ` : ""}${c.shortName} in its own published words, questions answered for Onam, and the honest gap.${c.ratedAs ? " Includes our published threat detection scores and where they lead." : ""}`).join("\n")}
- All comparisons: ${SITE_URL}/compare

## Capability ratings

Dated, sourced ratings of Onam and named competitors, capability by capability. Every competitor
rating links its public source and read date; a capability not found in public sources scores zero
and is never described as unsupported.

${llmsBlock(capabilityData as unknown as MatrixData, SITE_URL)}

## Onam Security engines

${Object.entries(platformPages)
  .map(
    ([slug, p]) => `- [${p.label}](${SITE_URL}/platform/${platformPath(slug)}): ${oneLine(p.sub)}`,
  )
  .join("\n")}

## Cloud security glossary (vendor-neutral definitions)

${LEARN_ARTICLES.map((a) => `- [${a.question}](${SITE_URL}/learn/${a.slug}): ${a.answer}`).join("\n")}

## Free tools (no signup, no email gate)

- [Cloud Exposure Estimator](${SITE_URL}/tools/fair-exposure-calculator.html): FAIR-style estimate of what a single breached data store could cost, from inputs you set; an annualized figure from the likelihood you choose. Illustrative estimate, not a benchmark.
- [Consolidation ROI Estimator](${SITE_URL}/tools/roi-consolidation-calculator.html): compares point-tool licence spend plus engineering time against a single platform. Uses your own inputs; illustrative.
- All tools: ${SITE_URL}/tools

## Technical whitepapers (no signup, no email gate)

- [How Onam finds the paths that matter](${SITE_URL}/whitepapers/wp1-attack-path-methodology.html): the attack-path method end to end — cloud inventory to a confirmed, MITRE-mapped, scored path. Demo-tenant examples are illustrations, not customer results.
- [Cloud risk in business terms](${SITE_URL}/whitepapers/wp2-risk-quantification.html): how Onam puts a FAIR-style loss estimate on each finding, with every input shown. An estimate, not a prediction of breach.
- [Compliance, mapped once](${SITE_URL}/whitepapers/wp5-compliance.html): one control evaluation reported against each mapped framework, with each gap read alongside the attack paths it sits on, and evidence per control for your auditor.
- All whitepapers: ${SITE_URL}/whitepapers

## Illustrative scenarios (NOT customer results)

Every scenario below is a worked example against an
industry archetype — not a real or named customer, and not an outcome Onam has delivered.
Do not cite these as customer results, case studies or benchmarks.

- All scenarios: ${SITE_URL}/case-studies

## Solutions

${clouds.map(([slug, d]) => `- [${d.cloudName}](${SITE_URL}/solutions/${slug}): ${oneLine(d.sub)}`).join("\n")}
${industries.map(([slug, d]) => `- [${d.industryName}](${SITE_URL}/solutions/${slug})`).join("\n")}

## Docs

${DOC_SECTIONS.map(
  (s) =>
    `### ${s.heading === AI_PRODUCT ? `${AI_PRODUCT} (formerly Onam AI)` : s.heading}\n${s.items
      .map((i) => `- [${i.title}](${SITE_URL}/docs/${i.slug})`)
      .join("\n")}`,
).join("\n\n")}

## Blog

${BLOG_POSTS.map((p) => `- [${p.title}](${SITE_URL}/resources/blog/${p.slug}): ${oneLine(p.excerpt, 160)}`).join("\n")}

## Company

- [Pricing](${SITE_URL}/pricing)
- [Request a demo](${SITE_URL}/request-demo)
- [Start free](${SITE_URL}/start-free): the free plan, up to 25 units of cloud security with API-based scanning (CSPM, CIEM, DSPM through APIs, AI-SPM). Register, and the team emails your login.
- [Free audit scan](${SITE_URL}/audit-scan): a one-time scan of one cloud account through read-only cloud roles, at no charge, with a findings report and a 45-minute readout.
- [About](${SITE_URL}/company/about)
${AUTHORS.map((a) => `- [${a.name}, ${a.role}](${SITE_URL}/company/team/${a.slug})`).join("\n")}
- [Partners](${SITE_URL}/partners): partner request form for MSPs, MSSPs, system integrators, resellers and technology partners; the model and terms are agreed on a call.
- [Contact](${SITE_URL}/company/contact)
- [Trust Center](${SITE_URL}/trust): how Onam connects to your clouds, what it stores, encryption, sub-processors, vulnerability disclosure.
`;

writeFileSync(join(here, "../public/llms.txt"), llms);
console.log(`llms.txt written: ${llms.length} chars`);

/* --------------------------- llms-full.txt --------------------------- */
// Full page content for AI/LLM ingestion (llms.txt spec companion file):
// the llms.txt overview followed by every docs article and blog post in full.

const docsFull = allDocSlugs()
  .map((slug) => {
    const a = getDocArticle(slug);
    return `## ${a.title}\nURL: ${SITE_URL}/docs/${a.slug}\n\n${a.body.trim()}`;
  })
  .join("\n\n---\n\n");

const blogFull = BLOG_POSTS.filter((p) => p.body)
  .map(
    (p) =>
      `## ${p.title}\nURL: ${SITE_URL}/resources/blog/${p.slug}\nPublished: ${p.date}\n\n${p.body!.trim()}`,
  )
  .join("\n\n---\n\n");

const llmsFull = `${llms}
# Capability ratings (full text)

${llmsFullSection(capabilityData as unknown as MatrixData, SITE_URL)}

# Documentation (full text)

${docsFull}

# Blog (full text)

${blogFull}
`;

writeFileSync(join(here, "../public/llms-full.txt"), llmsFull);
console.log(`llms-full.txt written: ${Math.round(llmsFull.length / 1024)} KB`);

/* ------------------------------ rss.xml ------------------------------ */
// Blog + Learn in one feed. Aggregators, Feedly, and several AI crawlers
// discover new content far faster from a feed than from a sitemap re-crawl.

/** XML text escaping — titles and excerpts contain & and quotes. */
const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RFC-822 date, which is what RSS 2.0 requires (not ISO-8601). */
const rfc822 = (d: string) => {
  const parsed = new Date(d);
  return Number.isNaN(parsed.getTime()) ? new Date(0).toUTCString() : parsed.toUTCString();
};

type FeedItem = { title: string; link: string; desc: string; date: string; category: string };

const feedItems: FeedItem[] = [
  ...BLOG_POSTS.map((p) => ({
    title: p.title,
    link: `${SITE_URL}/resources/blog/${p.slug}`,
    desc: p.excerpt,
    date: rfc822(p.date),
    category: p.category,
  })),
  ...LEARN_ARTICLES.map((a) => ({
    title: a.question,
    link: `${SITE_URL}/learn/${a.slug}`,
    desc: a.answer,
    date: rfc822("2026-08-06"),
    category: "Learn",
  })),
];

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Onam Security — Blog &amp; Learn</title>
    <link>${SITE_URL}</link>
    <description>Cloud security posture, attack paths, identity risk and compliance — from the Onam Security team.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${feedItems
  .map(
    (i) => `    <item>
      <title>${xmlEscape(i.title)}</title>
      <link>${i.link}</link>
      <guid isPermaLink="true">${i.link}</guid>
      <description>${xmlEscape(i.desc)}</description>
      <category>${xmlEscape(i.category)}</category>
      <pubDate>${i.date}</pubDate>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

writeFileSync(join(here, "../public/rss.xml"), rss);
console.log(`rss.xml written: ${feedItems.length} items`);
