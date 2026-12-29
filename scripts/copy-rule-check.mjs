/**
 * Copy rule build check (owner decision 7, 14 Dec 2026): fail the build when rendered copy
 * states a count of what the product covers ("N rules", "N frameworks", "N clouds" ...) or
 * one of the cleared numbers from marketing/facts/product.yaml.
 *
 * Runs after `vite build`. Every route in public/sitemap.xml is rendered through the built
 * server handler in-process (no port, no network), and what a reader or crawler sees is
 * checked: <title>, meta description and og/twitter text, H1-H6, JSON-LD (FAQ included),
 * image alt and body text. The static HTML pages in public/ (calculators, whitepapers) and
 * the generated llms.txt / llms-full.txt are checked too.
 *
 * Allowlist, kept small and explained:
 *   - matcher level (copy-rule-patterns.mjs): standard names, versions, prices, dates;
 *   - element level: anything inside an element carrying data-copy-rule="sample" (sample
 *     figures inside a console recreation that is captioned as one);
 *   - route level: ROUTE_ALLOW below (legal text such as the /trust sub-processor list);
 *   - PENDING_OWNERS: routes another Release 2 phase is rewriting in parallel. Remove each
 *     entry when that phase merges; the check then covers the route like any other.
 *
 * usage: node scripts/copy-rule-check.mjs [--report out.json] [--all]
 *   --all     also check the PENDING_OWNERS routes (report only)
 * exit 0 clean, 1 counts found, 2 the check itself could not run.
 */
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { findCounts, factNumbers } from "./copy-rule-patterns.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const args = process.argv.slice(2);
const reportPath = args.includes("--report") ? args[args.indexOf("--report") + 1] : null;
const checkAll = args.includes("--all");

/** Routes owned by another Release 2 phase until it merges (see the file comment). */
const PENDING_OWNERS = [];

/** Route-level exceptions: a field on a route that is legal text, not marketing copy. */
const ROUTE_ALLOW = [
  // Sub-processor list: a legal disclosure, owner decision 4 (14 Dec 2026). It names
  // providers and regions, not product coverage; nothing in it is a count today.
  { route: /^\/trust$/, text: /sub-?processor/i },
  // Privacy notice and terms are legal text ("We collect three categories of data").
  { route: /^\/company\/(privacy|terms)$/, text: /./ },
  // Capability comparison pages: owner exception 28 Dec: dated scores on comparison pages only
  // (approved with the plan on 29 Dec 2026). Narrowed after the claims audit (29 Dec): only the
  // dated score's denominator is allowed ("across N rated threat detection and response
  // capabilities", "N scored capabilities"). Any other count on these routes still fails, and
  // the llms files and every other route stay covered.
  { route: /^\/compare\/capabilities(\/|$)/, text: /\b\d+ (?:scored|rated threat detection and response) capabilities\b/ },
];

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const attr = (tag, name) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i").exec(tag);
  return m ? decode(m[1]) : null;
};
const textOf = (html) =>
  decode(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

/** Remove every element marked data-copy-rule="sample", nesting-aware. */
export function stripSamples(html) {
  let out = html;
  for (;;) {
    const open = /<([a-zA-Z][\w-]*)\b[^>]*\bdata-copy-rule="sample"[^>]*>/.exec(out);
    if (!open) return out;
    const tag = open[1];
    const re = new RegExp(`<${tag}\\b[^>]*>|</${tag}\\s*>`, "gi");
    re.lastIndex = open.index + open[0].length;
    let depth = 1,
      end = out.length,
      m;
    while (depth > 0 && (m = re.exec(out))) {
      depth += m[0][1] === "/" ? -1 : 1;
      if (depth === 0) end = m.index + m[0].length;
    }
    out = out.slice(0, open.index) + " " + out.slice(end);
  }
}

/** The fields a reader or crawler sees, each as plain text. */
export function fieldsOf(rawHtml) {
  const html = stripSamples(rawHtml);
  const [head, ...rest] = html.split(/<\/head>/i);
  const fields = [];
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head);
  if (t) fields.push(["title", decode(t[1])]);
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const k = attr(m[0], "name") || attr(m[0], "property");
    const v = attr(m[0], "content");
    if (
      k &&
      v &&
      /description|title|og:|twitter:|keywords/i.test(k) &&
      !/image|url|card|site|type|locale/i.test(k)
    )
      fields.push([`meta ${k}`, v]);
  }
  for (const m of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    let strings = [];
    try {
      const walk = (v) => {
        if (typeof v === "string") {
          if (!/^https?:\/\//.test(v)) strings.push(v);
        } else if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object")
          for (const [k, x] of Object.entries(v))
            if (!/^(@|url|image|logo|sameAs|datePublished|dateModified|price)/.test(k)) walk(x);
      };
      walk(JSON.parse(m[1]));
    } catch {
      strings = [m[1]];
    }
    fields.push(["json-ld", strings.join(" | ")]);
  }
  const body = rest.join(" ");
  for (const m of body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi))
    fields.push([`h${m[1]}`, textOf(m[2])]);
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    const a = attr(m[0], "alt");
    if (a) fields.push(["img alt", a]);
  }
  for (const m of body.matchAll(/\baria-label="([^"]*)"/gi))
    fields.push(["aria-label", decode(m[1])]);
  const visible = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<template\b[\s\S]*?<\/template>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    // Form option lists ("More than 200") are answers a visitor picks, not claims.
    .replace(/<select\b[\s\S]*?<\/select>/gi, " ");
  fields.push(["body", textOf(visible)]);
  return fields;
}

function loadFacts() {
  const p = join(repo, "src/lib/product-facts.ts");
  return existsSync(p) ? factNumbers(readFileSync(p, "utf8")) : [];
}

function routeAllowed(route, field, context) {
  return ROUTE_ALLOW.some((a) => a.route.test(route) && a.text.test(context));
}

export function checkFields(route, fields, facts) {
  const hits = [];
  const seen = new Set();
  for (const [field, text] of fields) {
    for (const h of findCounts(text, { facts })) {
      if (routeAllowed(route, field, h.context)) continue;
      const key = `${field}|${h.match.toLowerCase()}|${h.context}`;
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({ route, field, match: h.match, kind: h.kind, context: h.context });
    }
  }
  return hits;
}

/** --source mode: run the matcher over raw source files (for makers, before a build). */
function sourceMode(files) {
  const facts = loadFacts();
  let n = 0;
  for (const f of files) {
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (/^\s*(\/\/|\/\*|\* |\*\/|\*$)/.test(line) && !/^\s*\*\*/.test(line)) return;
      for (const h of findCounts(line, { facts })) {
        n++;
        console.log(`${f}:${i + 1}  "${h.match}"  … ${h.context}`);
      }
      const c = line.match(
        /\$?\{(?:\w+\()?(ENGINES|SERVICES|CLOUDS|FRAMEWORKS|SAAS_PLATFORMS|CSPM_POSTURE_RULES\w*|RULE_CATALOG\w*|CIEM_RULES|SAST_\w+|DEPENDENCY_ECOSYSTEMS|SERVICES_BY_CLOUD)\b(?!\.)/,
      );
      if (c) {
        n++;
        console.log(`${f}:${i + 1}  \${${c[1]}}  (facts constant in copy)`);
      }
    });
  }
  console.log(`copy-rule-check --source: ${n} hit(s) in ${files.length} file(s)`);
  process.exit(n ? 1 : 0);
}

/** A free TCP port on the loopback interface. */
function freePort() {
  return new Promise((ok, fail) => {
    const srv = createServer();
    srv.once("error", fail);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => ok(port));
    });
  });
}

/**
 * Returns render(route) -> Response for whichever output the build produced.
 * The default build (cloudflare-module) exports a fetch handler that is called in-process.
 * The deployable build (NITRO_PRESET=node-server) is a server that listens on import, so it is
 * started as a child process on a free loopback port and each route is fetched over HTTP.
 */
async function renderer(entry) {
  const nitroJson = join(repo, ".output/nitro.json");
  const preset = existsSync(nitroJson) ? JSON.parse(readFileSync(nitroJson, "utf8")).preset : "";
  if (!/^node/.test(preset ?? "")) {
    const mod = await import(pathToFileURL(entry).href);
    const handler = mod.default ?? mod;
    if (typeof handler.fetch !== "function")
      throw new Error(`build output (preset "${preset}") has no fetch handler`);
    const render = (route) =>
      handler.fetch(
        new Request(`https://www.onamsecurity.com${route}`),
        {},
        { waitUntil() {}, passThroughOnException() {} },
      );
    render.close = async () => {};
    return render;
  }
  const port = await freePort();
  const child = spawn(process.execPath, [entry], {
    env: {
      ...process.env,
      PORT: String(port),
      NITRO_PORT: String(port),
      HOST: "127.0.0.1",
      NITRO_HOST: "127.0.0.1",
    },
    stdio: ["ignore", "ignore", "pipe"],
  });
  process.on("exit", () => child.kill());
  let stderr = "";
  child.stderr.on("data", (d) => {
    stderr += d;
  });
  const base = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 30000;
  for (;;) {
    if (child.exitCode !== null)
      throw new Error(`node-server exited (${child.exitCode}): ${stderr.slice(0, 500)}`);
    try {
      await fetch(`${base}/`, { redirect: "manual" });
      break;
    } catch {}
    if (Date.now() > deadline) {
      child.kill();
      throw new Error("node-server did not start within 30s");
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  const render = (route) => fetch(`${base}${route}`, { redirect: "manual" });
  render.stderr = () => stderr;
  render.close = async () => {
    child.kill();
  };
  return render;
}

async function main() {
  if (args[0] === "--source") return sourceMode(args.slice(1));
  const entry = join(repo, ".output/server/index.mjs");
  const sitemap = join(repo, "public/sitemap.xml");
  if (!existsSync(entry) || !existsSync(sitemap)) {
    console.error(
      "copy-rule-check: no build output (.output/server/index.mjs) or sitemap; run after vite build",
    );
    process.exit(2);
  }
  const facts = loadFacts();
  const render = await renderer(entry);
  const routes = [...readFileSync(sitemap, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1].trim()).pathname,
  );
  const hits = [];
  const skipped = [];
  let rendered = 0;
  let expected = 0;
  let firstFailureBody = "";
  const failures = [];
  const origLog = console.log,
    origErr = console.error;
  for (const route of routes) {
    const pending = PENDING_OWNERS.find((p) => p.re.test(route));
    if (pending && !checkAll) {
      skipped.push(`${route} (${pending.owner})`);
      continue;
    }
    if (/\.(html|pdf|txt|xml)$/.test(route)) continue; // static files, checked below
    expected++;
    console.log = console.error = () => {};
    let res;
    try {
      res = await render(route);
    } finally {
      console.log = origLog;
      console.error = origErr;
    }
    if (res.status !== 200) {
      failures.push(`${route} -> HTTP ${res.status}`);
      if (!firstFailureBody) firstFailureBody = (await res.text().catch(() => "")).slice(0, 300);
      continue;
    }
    rendered++;
    hits.push(
      ...checkFields(route, fieldsOf(await res.text()), facts).map((h) => ({
        ...h,
        pending: pending?.owner,
      })),
    );
  }
  // Static HTML in public/ (calculators, whitepapers) and the AI-crawler files.
  const statics = [];
  for (const dir of ["tools", "whitepapers"]) {
    const d = join(repo, "public", dir);
    if (existsSync(d))
      for (const f of readdirSync(d)) if (f.endsWith(".html")) statics.push(`/${dir}/${f}`);
  }
  for (const route of statics)
    hits.push(
      ...checkFields(route, fieldsOf(readFileSync(join(repo, "public", route), "utf8")), facts),
    );
  for (const f of ["llms.txt", "llms-full.txt"]) {
    const p = join(repo, "public", f);
    if (!existsSync(p)) continue;
    // llms-full.txt carries every docs and blog page; skip the sections a pending phase owns.
    let txt = readFileSync(p, "utf8");
    // Pages in llms-full.txt are separated by "---" lines and carry a "URL:" line.
    if (!checkAll)
      txt = txt
        .split(/\n---\n/)
        .filter((chunk) => {
          const url = /URL:\s*https?:\/\/[^/\s]+(\/\S*)/.exec(chunk);
          return !(url && PENDING_OWNERS.some((p) => p.re.test(url[1])));
        })
        .join("\n---\n");
    hits.push(
      ...checkFields(
        `/${f}`,
        txt.split("\n").map((l) => ["line", l]),
        facts,
      ),
    );
  }

  await render.close();
  const routesHit = new Set(hits.filter((h) => !h.pending).map((h) => h.route));
  if (reportPath)
    writeFileSync(
      reportPath,
      JSON.stringify({ rendered, statics: statics.length, skipped, failures, hits }, null, 1),
    );
  const blocking = hits.filter((h) => !h.pending);
  for (const h of blocking.slice(0, 200))
    console.log(`  ${h.route}  [${h.field}]  "${h.match}"  … ${h.context}`);
  if (blocking.length > 200) console.log(`  … and ${blocking.length - 200} more (use --report)`);
  if (failures.length)
    console.log(
      `copy-rule-check: ${failures.length} route(s) did not render 200: ${failures.slice(0, 5).join(", ")}`,
    );
  console.log(
    `copy-rule-check: ${rendered} routes rendered, ${statics.length} static pages, llms files; ` +
      `${skipped.length} routes owned by a parallel phase skipped; ` +
      `${blocking.length} count statement(s) on ${routesHit.size} route(s)` +
      (checkAll ? ` (+${hits.length - blocking.length} on pending routes)` : ""),
  );
  // A route that does not render is a route the check did not read. Before 29 Dec 2026 this
  // only printed a line, so a run where the child server answered HTTP 500 to everything
  // reported "0 routes rendered ... PASS". Now an incomplete render is a failure to run.
  if (rendered < expected || failures.length) {
    console.error(
      `FAIL copy rule check could not read every route: ${rendered} of ${expected} rendered. ` +
        `First failure body: ${JSON.stringify(firstFailureBody)}` +
        (render.stderr ? ` Server stderr: ${JSON.stringify(render.stderr().slice(0, 500))}` : ""),
    );
    process.exit(2);
  }
  if (blocking.length) {
    console.error(
      'FAIL copy rule: the site must not state counts (owner rule 13 Dec 2026). Rewrite as capability or value, or mark mockup sample data with data-copy-rule="sample".',
    );
    process.exit(1);
  }
  console.log("PASS copy rule check");
  process.exit(0);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((e) => {
    console.error("copy-rule-check: could not run:", e);
    process.exit(2);
  });
}
