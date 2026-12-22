// Field Ledger design tokens (website rebuild phase 0, EXEC-TASK-25c7248585).
// Run: npx tsx scripts/test-design-tokens.ts
//
// Checks the contract in BRAND-IDENTITY-DIRECTION.md (direction A, "Field Ledger") and the
// identity counts in 00-SITE-REBUILD-PLAN.md section F:
//   1. the palette, status set, radius, shadow and type scale are declared in src/styles.css;
//   2. every text/background token pair meets WCAG 2.x AA (4.5:1), non-text tokens 3:1;
//   3. no Tailwind default hex value in src/ outside the vendored components/ui;
//   4. no rounded-2xl / rounded-3xl, gradients, glows, backdrop blur or legacy glass classes;
//   5. the font budget (plan C-8): at most 3 self-hosted WOFF2 files and 120 KB, no Google Fonts.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const css = fs.readFileSync(path.join(root, "src/styles.css"), "utf8");

let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail = "") => {
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `: ${detail}` : ""}`);
};

// ---- 1. Declared tokens -------------------------------------------------------------------
const token = (name: string) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9A-Fa-f]{6})\\s*;`));
  return m ? m[1].toUpperCase() : undefined;
};
const want: Record<string, string> = {
  // Colour set 6, "Deep Petrol + Burnt Orange" (owner review preview, 22 Dec 2026).
  brand: "#0B5C63", "brand-hover": "#084A50", "brand-on-dark": "#7CC7C4", "brand-tint": "#E3EFEE",
  action: "#B5470F", "action-hover": "#9A3C0D",
  ink: "#12191A", body: "#3E4A4C", caption: "#5A6769", subtle: "#748385",
  line: "#D3DFE0", "line-strong": "#6F7E80",
  paper: "#FFFFFF", "paper-2": "#EFF5F5", night: "#0A2B30", "night-2": "#12383E",
  "on-night": "#EEF3F3", "on-night-muted": "#A9C0C2",
  critical: "#B42318", high: "#B93815", medium: "#8A5A00", low: "#4A5A6A", pass: "#17703A",
};
for (const [k, v] of Object.entries(want)) check(`token --color-${k}`, token(k) === v, `got ${token(k)}, want ${v}`);
for (const s of ["critical", "high", "medium", "low", "pass"]) {
  check(`status ${s} has a tint`, !!token(`${s}-tint`));
  check(`status ${s} has a dark-band variant`, !!token(`${s}-on-dark`));
}
check("radius follows the control role", /--radius:\s*var\(--r-ctl\)\s*;/.test(css));
for (const r of ["r-ctl", "r-input", "r-card", "r-frame", "r-pill"]) check(`radius role --${r} declared for both presets`, (css.match(new RegExp(`--${r}:\\s*[0-9]+px`, "g")) ?? []).length >= 2);
check("one overlay shadow token", /--shadow-overlay:\s*0 8px 24px rgba\(22,\s*25,\s*26,\s*\.12\)\s*;/.test(css));
const scale = [12, 14, 16, 18, 22, 28, 40, 56];
// The scale is read from the @theme block; the owner review presets (?type=2|3) restate sizes outside it.
const themeBlock = css.slice(css.indexOf("@theme {"), css.indexOf("}", css.indexOf("--drop-shadow-2xl")));
const sizes = [...themeBlock.matchAll(/--text-[a-z0-9]+:\s*([0-9.]+)px\s*;/g)].map((m) => Number(m[1]));
check("type scale uses only the 8 Field Ledger sizes", sizes.length > 0 && sizes.every((s) => scale.includes(s)), sizes.join(","));
check("all 8 steps declared", scale.every((s) => sizes.includes(s)));
check("display face is Newsreader", /--font-display:\s*"Newsreader"/.test(css));
check("text face is Schibsted Grotesk", /--font-sans:\s*"Schibsted Grotesk"/.test(css));
check("mono face is IBM Plex Mono", /--font-mono:\s*"IBM Plex Mono"/.test(css));
for (const legacy of ["product-estate", "product-security", "product-finops", "product-drm", "product-aiops", "brand-500", "navy-900", "onam-blue"])
  check(`legacy token --color-${legacy} removed`, !css.includes(`--color-${legacy}:`));
for (const u of ["glass", "glass-hover", "glass-strong", "gradient-border", "brand-glow", "dot-grid", "card-lift", "gradient-text"])
  check(`legacy utility ${u} removed`, !new RegExp(`@utility ${u}\\s*\\{`).test(css));

// ---- 2. Contrast (WCAG 2.x relative luminance) ---------------------------------------------
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const t = (k: string) => token(k) ?? (k === "white" ? "#FFFFFF" : "#000000");
const lightGrounds = ["paper", "white", "paper-2"];
const lightText = ["ink", "body", "caption", "brand", "brand-hover", "critical", "high", "medium", "low", "pass"];
for (const g of lightGrounds) for (const x of lightText) {
  const r = ratio(t(x), t(g)); check(`contrast ${x} on ${g}`, r >= 4.5, r.toFixed(2));
}
for (const s of ["critical", "high", "medium", "low", "pass"]) {
  const r = ratio(t(s), t(`${s}-tint`)); check(`contrast ${s} on ${s}-tint`, r >= 4.5, r.toFixed(2));
}
for (const x of ["ink", "body", "brand", "caption"]) { const r = ratio(t(x), t("brand-tint")); check(`contrast ${x} on brand-tint`, r >= 4.5, r.toFixed(2)); }
for (const g of ["brand", "brand-hover", "action", "action-hover", "critical"]) { const r = ratio("#FFFFFF", t(g)); check(`contrast white on ${g}`, r >= 4.5, r.toFixed(2)); }
const darkText = ["on-night", "on-night-muted", "brand-on-dark", "critical-on-dark", "high-on-dark", "medium-on-dark", "low-on-dark", "pass-on-dark"];
for (const g of ["night", "night-2"]) for (const x of darkText) {
  const r = ratio(t(x), t(g)); check(`contrast ${x} on ${g}`, r >= 4.5, r.toFixed(2));
}
for (const g of ["paper", "white"]) for (const x of ["subtle", "line-strong"]) {
  const r = ratio(t(x), t(g)); check(`non-text ${x} on ${g} (3:1)`, r >= 3, r.toFixed(2));
}

// ---- 3 and 4. Source counts (plan section F) -------------------------------------------------
const twHex = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(root, "scripts/data/tailwind-v3-default-hex.json"), "utf8")).hex));
const files: string[] = [];
(function walk(d: string) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (p !== path.join(root, "src/components/ui")) walk(p); }
    else if (/\.(tsx?|css)$/.test(e.name)) files.push(p);
  }
})(path.join(root, "src"));
const hits = (re: RegExp) => {
  const out: string[] = [];
  for (const f of files) fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(re)) out.push(`${path.relative(root, f)}:${i + 1} ${m[0]}`);
  });
  return out;
};
const report = (name: string, list: string[]) => check(name, list.length === 0, list.length ? `${list.length} found, first: ${list.slice(0, 3).join(" | ")}` : "0");
report("no Tailwind default hex outside components/ui", hits(/#[0-9A-Fa-f]{6}(?![0-9A-Fa-f])/g).filter((h) => twHex.has(h.split(" ").pop()!.toUpperCase())));
report("no rounded-2xl / rounded-3xl", hits(/\brounded-(?:[trblsexy]{1,2}-)?(?:2xl|3xl)\b/g));
report("no gradients", hits(/gradient-to-|bg-gradient|linear-gradient|radial-gradient|conic-gradient/g));
report("no glows or blur", hits(/\bblur-(?:sm|md|lg|xl|2xl|3xl)\b|\bblur-\[|filter:\s*blur/g));
report("no backdrop blur", hits(/backdrop-blur/g));
report("no legacy glass classes", hits(/(?<![\w-])(?:glass|glass-strong|glass-hover|brand-glow|gradient-border|dot-grid|card-lift)(?![\w-])/g).filter((h) => !h.includes("styles.css")));
report("no per-product rainbow tokens", hits(/product-(?:estate|security|finops|drm|aiops)\b/g).filter((h) => /(text|bg|border|color)-product-/.test(h) || h.includes("--color-product")));

// ---- 5. Font budget (plan C-8) ---------------------------------------------------------------
const fontDir = path.join(root, "public/fonts");
const woff2 = fs.existsSync(fontDir) ? fs.readdirSync(fontDir).filter((f) => f.endsWith(".woff2")) : [];
const bytes = woff2.reduce((s, f) => s + fs.statSync(path.join(fontDir, f)).size, 0);
// The owner review switch (?type=1|2|3, 22 Dec 2026) ships the faces of all three presets; a page view loads one preset,
// so the budget (at most 3 files and 120 KB on first view) is checked per preset.
const presets: Record<string, string[]> = {
  "type 1": ["newsreader-display-latin.woff2", "schibsted-grotesk-latin.woff2", "ibm-plex-mono-400-latin1.woff2"],
  "type 2": ["instrument-sans-latin.woff2", "ibm-plex-mono-400-latin1.woff2"],
  "type 3": ["geist-latin.woff2", "ibm-plex-mono-400-latin1.woff2"],
};
check("every font file belongs to a preset", woff2.length > 0 && woff2.every((f) => Object.values(presets).some((p) => p.includes(f))), woff2.join(","));
for (const [k, files] of Object.entries(presets)) {
  const b = files.reduce((s, f) => s + (fs.existsSync(path.join(fontDir, f)) ? fs.statSync(path.join(fontDir, f)).size : 1e9), 0);
  check(`${k}: at most 3 font files and 120 KB`, files.length <= 3 && b <= 120 * 1024, `${files.length} files, ${(b / 1024).toFixed(1)} KB`);
}
void bytes;
for (const m of css.matchAll(/url\("?\/fonts\/([^")]+)"?\)/g)) check(`@font-face file exists: ${m[1]}`, woff2.includes(m[1]));
for (const f of woff2) check(`licence shipped next to ${f}`, fs.readdirSync(fontDir).some((x) => /OFL\.txt$/.test(x)));
const rootRoute = fs.readFileSync(path.join(root, "src/routes/__root.tsx"), "utf8");
check("no Google Fonts request", !/fonts\.(googleapis|gstatic)\.com/.test(rootRoute));
check("text face preloaded", /preload[\s\S]{0,200}schibsted-grotesk-latin\.woff2|schibsted-grotesk-latin\.woff2[\s\S]{0,200}preload/.test(rootRoute));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
