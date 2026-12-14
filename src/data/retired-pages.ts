/**
 * Pages retired on 17 Nov 2026 (owner decision): Onam Estate, Onam FinOps and Onam DRM are
 * no longer products, and "Onam AIOps" is now "Onam AI" — the AI security analyst for
 * Onam Security. Every retired address 301s to the closest live page.
 *
 * One map for every route that redirects (the product routes, the docs and learn splats)
 * and for the sitemap generator, which leaves these addresses out. Add to it; do not
 * delete an entry — an old address that 404s loses whatever links still point at it.
 */

/** Exact old path -> new path. */
export const RETIRED_PAGES: Record<string, string> = {
  // Onam Estate -> the asset inventory inside Onam Security
  "/estate": "/platform/inventory",
  "/estate/inventory": "/platform/inventory",
  "/estate/architecture": "/platform/inventory",
  "/estate/discovery": "/platform/inventory",
  // Onam FinOps -> the Onam Security overview
  "/finops": "/platform",
  "/finops/explore": "/platform",
  "/finops/ownership": "/platform",
  "/finops/plan": "/platform",
  "/finops/savings": "/platform",
  "/finops/reconciliation": "/platform",
  // Onam DRM -> the Onam Security overview
  "/disaster-recovery": "/platform",
  "/disaster-recovery/applications": "/platform",
  "/disaster-recovery/protection": "/platform",
  "/disaster-recovery/recovery-plans": "/platform",
  "/disaster-recovery/objectives": "/platform",
  "/disaster-recovery/drift": "/platform",
  "/platform/drm": "/platform",
  // Onam AIOps -> Onam Agentic SOC (targets repointed in phase 4 so each is one hop)
  "/platform/ai-operations": "/agentic-soc",
  "/platform/ai-operations/architecture": "/agentic-soc",
  // Docs: retired agents -> the agent list
  "/docs/operations/agents/finops-agent": "/docs/operations/agents",
  "/docs/operations/agents/dr-agent": "/docs/operations/agents",
  "/docs/operations/agents/architecture-agent": "/docs/operations/agents",
  // Learn explainers that only sold a retired product
  "/learn/finops": "/learn",
  "/learn/cloud-cost-allocation": "/learn",
  "/learn/agentic-aiops": "/learn/agentic-soc",
  // Blog posts retired and merged on 27 Nov 2026 (blog review): each 301s to the post that absorbed it
  "/resources/blog/onam-vs-wiz-orca-prisma-cloud": "/resources/blog/wiz-vs-orca-poc-questions",
  "/resources/blog/ai-powered-cloud-remediation": "/resources/blog/ai-sast-remediation-fix-branch",
  // phase 4 (Release 2, 14 Dec 2026): Onam AI moves to /agentic-soc; architecture pages are removed and
  // 301 to the product page (owner copy rule, 13 Dec 2026). One hop each.
  "/onam-ai": "/agentic-soc",
  "/onam-ai/architecture": "/agentic-soc",
  "/docs/operations/architecture": "/agentic-soc",
  // end phase 4
  // copy-rule pass (Release 2, 14 Dec 2026, owner decisions 2 and 3): architecture pages removed,
  // each 301s in one hop to the page that now carries the customer-facing content.
  "/docs/architecture/overview": "/platform",
  "/docs/architecture/scanning": "/platform/agentless",
  "/docs/architecture/data-security": "/trust",
  "/whitepapers/wp3-architecture.html": "/platform",
  "/whitepapers/wp3-architecture.pdf": "/platform",
  // The one-PDF library bundled the architecture paper; the separate papers stay.
  "/whitepapers/Onam-Whitepaper-Library.pdf": "/whitepapers",
  "/resources/blog/agentless-cloud-security-architecture": "/learn/agentless-cloud-security",
  // The /blog/<slug> alias, so its trailing-slash form also lands in one hop.
  "/blog/agentless-cloud-security-architecture": "/learn/agentless-cloud-security",
};

/** Whole retired sections: any path under the prefix goes to the target. */
const RETIRED_PREFIXES: [prefix: string, target: string][] = [
  ["/estate/", "/platform/inventory"],
  ["/finops/", "/platform"],
  ["/disaster-recovery/", "/platform"],
  ["/docs/estate/", "/docs/security/overview"],
  ["/docs/finops/", "/docs/security/overview"],
  ["/docs/drm/", "/docs/security/overview"],
];

/** Where a retired path now lives, or undefined when the path is not retired. */
export function retiredTarget(path: string): string | undefined {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (RETIRED_PAGES[p]) return RETIRED_PAGES[p];
  for (const [prefix, target] of RETIRED_PREFIXES) if (p.startsWith(prefix)) return target;
  return undefined;
}

/**
 * The 301 Location for a request to a retired address, or undefined (phase 4, 14 Dec 2026).
 * Runs in src/server.ts before the router, so "/onam-ai/" goes straight to "/agentic-soc" in one hop
 * instead of the router's trailing-slash 307 first. The query string is kept.
 */
export function retiredRedirectLocation(pathname: string, search = ""): string | undefined {
  const target = retiredTarget(pathname);
  if (!target) return undefined;
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (target === clean && pathname === clean) return undefined;
  return target + search;
}
