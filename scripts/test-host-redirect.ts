/**
 * Host redirect (HOST-REDIRECT-PLAN.md step 1): app.onamsecurity.com marketing paths 301 (GET/HEAD) or
 * 308 (other methods) to https://www.onamsecurity.com with path and query kept; a retired path takes
 * one hop; console prefixes are never redirected; www and probes are unaffected.
 * Composes retiredRedirectLocation + hostRedirect exactly as src/server.ts does.
 */
import { retiredRedirectLocation } from "../src/data/retired-pages";
import { hostRedirect } from "../src/lib/host-redirect";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) {
    failed++;
    console.error(`FAIL ${name} ${detail}`);
  }
}

function run(host: string, method: string, path: string) {
  const request = new Request(`http://${host}${path}`, { method, headers: { host } });
  const url = new URL(request.url);
  const moved = retiredRedirectLocation(url.pathname, url.search);
  const res = hostRedirect(request, url, moved);
  return { status: res?.status, location: res?.headers.get("location") ?? undefined, moved };
}

const W = "https://www.onamsecurity.com";
const APP = "app.onamsecurity.com";
const cases: [string, string, string, number | undefined, string | undefined][] = [
  [APP, "GET", "/pricing?x=1", 301, `${W}/pricing?x=1`],
  [APP, "GET", "/", 301, `${W}/`],
  [APP, "HEAD", "/platform/cspm", 301, `${W}/platform/cspm`],
  [APP, "POST", "/_serverFn/x", 308, `${W}/_serverFn/x`],
  ["app.onamsecurity.com:443", "GET", "/learn/cspm", 301, `${W}/learn/cspm`],
  ["APP.onamsecurity.com", "GET", "/learn/cspm", 301, `${W}/learn/cspm`],
  [APP, "GET", "/resources/blog/onam-vs-wiz-orca-prisma-cloud", 301, `${W}/resources/blog/wiz-vs-orca-poc-questions`],
  [APP, "GET", "/resources/blog/onam-vs-wiz-orca-prisma-cloud/?u=1", 301, `${W}/resources/blog/wiz-vs-orca-poc-questions?u=1`],
  [APP, "GET", "/onam-ai", 301, `${W}/agentic-soc`],
  [APP, "GET", "/ui/auth/login", undefined, undefined],
  [APP, "GET", "/ui", undefined, undefined],
  [APP, "GET", "/api/x", undefined, undefined],
  [APP, "GET", "/api/v1/findings", undefined, undefined],
  [APP, "GET", "/gateway/x", undefined, undefined],
  [APP, "GET", "/cspm/x", undefined, undefined],
  [APP, "GET", "/ops", undefined, undefined],
  [APP, "GET", "/uix", 301, `${W}/uix`],
  [APP, "GET", "/operations", 301, `${W}/operations`],
  ["www.onamsecurity.com", "GET", "/pricing", undefined, undefined],
  ["172.31.10.20", "GET", "/docs/", undefined, undefined],
];

for (const [host, method, path, status, location] of cases) {
  const r = run(host, method, path);
  const name = `${method} ${host}${path}`;
  check(name, r.status === status, `status ${r.status} want ${status}`);
  check(name, r.location === location, `location ${r.location} want ${location}`);
  // One hop: a redirect Location must never itself be a retired path or a redirect host.
  if (r.location) {
    const next = new URL(r.location);
    check(`${name} one hop`, retiredRedirectLocation(next.pathname, next.search) === undefined, r.location);
    check(`${name} lands on www`, next.host === "www.onamsecurity.com", r.location);
  }
}

if (failed) {
  console.error(`host redirect: ${failed} failed`);
  process.exit(1);
}
console.log(`host redirect: ${cases.length} of ${cases.length} cases passed`);
