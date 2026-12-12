#!/usr/bin/env node
/**
 * Bundle size gate (site rebuild B4, phase 9A).
 *
 * The client entry chunk loads on every page, so it has a hard budget: at most 200 KB
 * gzipped, measured the way the site review measured it (gzip level 9). The entry is read
 * from the TanStack Start manifest in the server build (the root route's module script),
 * never guessed from file names.
 *
 * Also fails when the entry contains docs, blog or learn article data: that data loads per
 * route (see the async loaders in src/routes), and a static import would pull it back in.
 *
 * usage: node scripts/check-bundle-size.mjs [outputDir]   (default .output)
 * exit 0 = within budget, 1 = over budget or data found, 2 = build output not readable.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BUDGET_GZIP_BYTES = 200 * 1000; // 200 KB, decimal, as in the plan (B4)
const outDir = path.resolve(process.argv[2] ?? ".output");
const publicDir = path.join(outDir, "public");

function fail(code, msg) {
  console.error(`check-bundle-size: ${msg}`);
  process.exit(code);
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (/\.(m?js)$/.test(e.name)) out.push(p);
  }
  return out;
}

if (!fs.existsSync(publicDir)) fail(2, `no build output at ${publicDir}; run the build first`);

// 1. Find the client entry from the start manifest: the root route's module script.
const serverDir = path.join(outDir, "server");
let entrySrc = null;
let rootPreloads = [];
for (const f of fs.existsSync(serverDir) ? walk(serverDir) : []) {
  const src = fs.readFileSync(f, "utf8");
  if (!src.includes("tsrStartManifest") || !src.includes("__root__")) continue;
  const root = src.slice(src.indexOf("__root__"));
  const m = /scripts:\s*\[\s*\{\s*attrs:\s*\{[^}]*?src:\s*"([^"]+\.js)"/.exec(root);
  if (!m) continue;
  entrySrc = m[1];
  const pre = /preloads:\s*\[([^\]]*)\]/.exec(root);
  if (pre) rootPreloads = [...pre[1].matchAll(/"([^"]+\.js)"/g)].map((x) => x[1]);
  break;
}
if (!entrySrc) fail(2, `could not find the client entry in the start manifest under ${serverDir}`);

const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
const read = (src) => {
  const p = path.join(publicDir, src.replace(/^\//, ""));
  if (!fs.existsSync(p)) fail(2, `entry asset ${src} is listed in the manifest but missing from ${publicDir}`);
  return fs.readFileSync(p);
};

const entry = read(entrySrc);
const entryGz = gz(entry);
const kb = (n) => `${(n / 1000).toFixed(1)} KB`;

// What every page loads before any route chunk: the entry plus the root route's preloads.
let everyPageRaw = 0;
let everyPageGz = 0;
for (const src of new Set([entrySrc, ...rootPreloads])) {
  const b = read(src);
  everyPageRaw += b.length;
  everyPageGz += gz(b);
}

console.log(`entry            ${entrySrc}`);
console.log(`entry raw        ${entry.length} bytes (${kb(entry.length)})`);
console.log(`entry gzip -9    ${entryGz} bytes (${kb(entryGz)}), budget ${BUDGET_GZIP_BYTES} bytes (${kb(BUDGET_GZIP_BYTES)})`);
console.log(`every page (entry + ${rootPreloads.length} root preloads)  raw ${everyPageRaw} bytes, gzip -9 ${everyPageGz} bytes`);

// 2. Article data must not be in the entry. Fingerprints are plain prose lines sampled from
// the data sources; minifying leaves string content as written, so any match means the
// module was bundled into the entry.
const text = entry.toString("utf8");
const srcData = path.resolve("src/data");
const groups = [
  ["blog posts", ["blog-posts.ts"]],
  ["learn articles", ["learn-articles.ts"]],
  ["docs articles", fs.existsSync(path.join(srcData, "docs-articles"))
    ? fs.readdirSync(path.join(srcData, "docs-articles")).filter((f) => f.endsWith(".ts")).map((f) => `docs-articles/${f}`)
    : []],
];
const PROSE = /^[A-Za-z0-9 ,.;:()%/-]+$/;
const found = [];
for (const [name, files] of groups) {
  const lines = files
    .map((f) => path.join(srcData, f))
    .filter((p) => fs.existsSync(p))
    .flatMap((p) => fs.readFileSync(p, "utf8").split("\n").map((l) => l.trim()))
    .filter((l) => l.length >= 60 && l.length <= 200 && PROSE.test(l) && / \w+ \w+ \w+ /.test(l));
  if (!lines.length) continue;
  const step = Math.max(1, Math.floor(lines.length / 40));
  const sample = lines.filter((_, i) => i % step === 0);
  const hits = sample.filter((l) => text.includes(l)).length;
  if (hits) found.push(`${name} (${hits} of ${sample.length} sampled lines)`);
}

let ok = true;
if (entryGz > BUDGET_GZIP_BYTES) {
  console.error(`FAIL entry is ${entryGz - BUDGET_GZIP_BYTES} bytes over the ${kb(BUDGET_GZIP_BYTES)} gzip budget`);
  ok = false;
}
if (found.length) {
  console.error(`FAIL entry contains article data: ${found.join(", ")} (load it in the route loader with a dynamic import)`);
  ok = false;
}
console.log(ok ? "PASS bundle size gate" : "bundle size gate failed");
process.exit(ok ? 0 : 1);
