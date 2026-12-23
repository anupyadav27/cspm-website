// One public host for the marketing site. On app.onamsecurity.com the ingress sends the console's paths
// (/ui, /api/, /api/v1/*, /gateway, /cspm, /ops) to the console services, so only marketing paths
// reach this server. Those move to www, keeping path and query. The prefix list below is a safety net:
// if an ingress change ever routes a console path here, it is served, not bounced to www.
// Plan: marketing/onam-assets/seo/growth/HOST-REDIRECT-PLAN.md, step 1 (owner approved 23 Dec 2026).
export const CANONICAL_ORIGIN = "https://www.onamsecurity.com";
const REDIRECT_HOSTS = new Set(["app.onamsecurity.com"]);
const CONSOLE_PREFIXES = ["/ui", "/api/", "/gateway", "/cspm", "/ops"];

export function isConsolePath(pathname: string): boolean {
  return CONSOLE_PREFIXES.some((p) =>
    p.endsWith("/") ? pathname.startsWith(p) : pathname === p || pathname.startsWith(p + "/"),
  );
}

/**
 * A redirect to www for a request on a redirect host, or undefined. `location` is a retired-page
 * target (path + query) when one applies, so app.<retired path> reaches its www target in one hop.
 */
export function hostRedirect(
  request: Request,
  url: URL,
  location: string | undefined,
): Response | undefined {
  const host = (request.headers.get("host") ?? "").toLowerCase().replace(/:\d+$/, "");
  if (!REDIRECT_HOSTS.has(host) || isConsolePath(url.pathname)) return undefined;
  // 301 for GET/HEAD (what search engines read); 308 keeps the method and body for anything else.
  const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
  return new Response(null, {
    status,
    headers: { Location: CANONICAL_ORIGIN + (location ?? url.pathname + url.search) },
  });
}
