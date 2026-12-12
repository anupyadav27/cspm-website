#!/usr/bin/env node
// Generate src/components/site/icons.tsx from the Onam field marks in scripts/field-marks/marks.mjs.
//
//   node scripts/generate-field-marks.mjs                 write icons.tsx (and run the checks)
//   node scripts/generate-field-marks.mjs --check         run the checks only, write nothing
//   node scripts/generate-field-marks.mjs --svg <dir>     also write one SVG source per drawing
//   node scripts/generate-field-marks.mjs --sheet <file>  also write the contact sheet (HTML; 16, 20, 24, 48 px, paper and night)
//   node scripts/generate-field-marks.mjs --mapping <file> also write the old-name to mark table (Markdown)
//
// Checks (exit 1 on any failure): unique names; every alias points at a drawing; no alias shadows a drawing name;
// every straight segment of a field mark, extended mark or glyph runs at 0, 45 or 90 degrees; arcs are true circles;
// every point sits inside the 24 x 24 canvas; no banned metaphor in any drawing's key, name, layer id or meaning.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL, FIELD_MARKS, EXTENDED_MARKS, GLYPHS, SOCIAL, ALIASES } from "./field-marks/marks.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/components/site/icons.tsx");
const args = process.argv.slice(2);
const opt = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
const CHECK_ONLY = args.includes("--check");

const SVG_ATTRS = { fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "square", "stroke-linejoin": "miter", "stroke-miterlimit": "4" };
const BANNED = /shield|padlock|\block\b|robot|\bbot\b|brain|\bchip\b|\bcpu\b|sparkle|\bstar\b|rocket|\bbolt\b|lightning|\bzap\b|\bwand\b|globe/i;

// ---------------------------------------------------------------- checks
function segments(d) {
  // Absolute M, L, H, V, A, Z only (that is all the source uses). Returns straight segments and arcs.
  const toks = d.match(/[MLHVAZ]|-?\d*\.?\d+/g);
  const segs = [], arcs = [], pts = [];
  let i = 0, cmd = null, x = 0, y = 0, sx = 0, sy = 0;
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/[MLHVAZ]/.test(toks[i])) cmd = toks[i++];
    if (cmd === "M") { x = num(); y = num(); sx = x; sy = y; pts.push([x, y]); cmd = "L"; continue; }
    if (cmd === "L") { const nx = num(), ny = num(); segs.push([x, y, nx, ny]); x = nx; y = ny; }
    else if (cmd === "H") { const nx = num(); segs.push([x, y, nx, y]); x = nx; }
    else if (cmd === "V") { const ny = num(); segs.push([x, y, x, ny]); y = ny; }
    else if (cmd === "A") { const rx = num(), ry = num(); num(); num(); num(); const nx = num(), ny = num(); arcs.push({ rx, ry, from: [x, y], to: [nx, ny] }); x = nx; y = ny; }
    else if (cmd === "Z") { if (x !== sx || y !== sy) segs.push([x, y, sx, sy]); x = sx; y = sy; cmd = null; continue; }
    else throw new Error(`unparsed token ${toks[i]} in ${d}`);
    pts.push([x, y]);
  }
  return { segs, arcs, pts };
}

function check() {
  const errs = [];
  const names = new Set();
  for (const m of ALL) {
    if (names.has(m.name)) errs.push(`duplicate name ${m.name}`);
    names.add(m.name);
    const words = [m.key, m.name, m.meaning ?? "", ...m.els.map((e) => e.id)].join(" ").replace(/No face\./, "");
    if (BANNED.test(words)) errs.push(`${m.name}: banned metaphor word in "${words.match(BANNED)[0]}"`);
    const strict = !SOCIAL.includes(m);
    for (const e of m.els) {
      const where = `${m.name}/${e.id}`;
      if (e.tag === "path") {
        const { segs, arcs, pts } = segments(e.d);
        for (const [x1, y1, x2, y2] of segs) {
          const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
          const ok = dx < 1e-6 || dy < 1e-6 || Math.abs(dx - dy) < 0.02;
          if (strict && !ok) errs.push(`${where}: segment ${x1},${y1} -> ${x2},${y2} is not 0, 45 or 90 degrees`);
        }
        for (const a of arcs) if (Math.abs(a.rx - a.ry) > 1e-6) errs.push(`${where}: arc is not a true circle`);
        for (const [px, py] of pts) if (px < 0 || px > 24 || py < 0 || py > 24) errs.push(`${where}: point ${px},${py} outside canvas`);
      } else if (e.tag === "rect") {
        if (e.x < 0 || e.y < 0 || e.x + e.width > 24 || e.y + e.height > 24) errs.push(`${where}: rect outside canvas`);
      } else if (e.tag === "circle") {
        if (e.cx - e.r < 0 || e.cx + e.r > 24 || e.cy - e.r < 0 || e.cy + e.r > 24) errs.push(`${where}: circle outside canvas`);
      }
    }
  }
  const aliasNames = new Set();
  for (const [old, target] of ALIASES) {
    if (!names.has(target)) errs.push(`alias ${old} -> ${target}: no such drawing`);
    if (names.has(old)) errs.push(`alias ${old} shadows a drawing name`);
    if (aliasNames.has(old)) errs.push(`duplicate alias ${old}`);
    aliasNames.add(old);
    if (BANNED.test(target)) errs.push(`alias ${old} -> ${target}: banned target`);
  }
  if (FIELD_MARKS.length !== 24) errs.push(`expected 24 field marks, found ${FIELD_MARKS.length}`);
  return errs;
}

// ---------------------------------------------------------------- emitters
const fmt = (n) => (typeof n === "number" ? String(+n.toFixed(3)) : n);

function svgElement(e, { ids }) {
  const a = [];
  if (ids) a.push(`id="${e.id}"`);
  if (e.tag === "path") a.push(`d="${e.d}"`);
  if (e.tag === "rect") a.push(`x="${fmt(e.x)}"`, `y="${fmt(e.y)}"`, `width="${fmt(e.width)}"`, `height="${fmt(e.height)}"`);
  if (e.tag === "circle") a.push(`cx="${fmt(e.cx)}"`, `cy="${fmt(e.cy)}"`, `r="${fmt(e.r)}"`);
  if (e.fill) a.push(`fill="currentColor"`, `stroke="none"`);
  if (e.dash) a.push(`stroke-dasharray="${e.dash}"`);
  return `<${e.tag} ${a.join(" ")}/>`;
}

function jsxElement(e) {
  const a = [];
  if (e.tag === "path") a.push(`d="${e.d}"`);
  if (e.tag === "rect") a.push(`x={${fmt(e.x)}}`, `y={${fmt(e.y)}}`, `width={${fmt(e.width)}}`, `height={${fmt(e.height)}}`);
  if (e.tag === "circle") a.push(`cx={${fmt(e.cx)}}`, `cy={${fmt(e.cy)}}`, `r={${fmt(e.r)}}`);
  if (e.fill) a.push(`fill="currentColor"`, `stroke="none"`);
  if (e.dash) a.push(`strokeDasharray="${e.dash}"`);
  return `<${e.tag} ${a.join(" ")} />`;
}

function svgSource(m) {
  const attrs = Object.entries(SVG_ATTRS).map(([k, v]) => `${k}="${v}"`).join(" ");
  const title = m.name.replace(/(Mark|Glyph)$/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" ${attrs}>
  <title>${title}</title>
  <desc>Onam field marks, ${m.group ?? (SOCIAL.includes(m) ? "Platform" : "Glyph")}. ${m.meaning ?? "Interface glyph."} 24 px grid, 1.5 px stroke, square caps, mitred joins.</desc>
  <g id="${m.key}">
${m.els.map((e) => "    " + svgElement(e, { ids: true })).join("\n")}
  </g>
</svg>
`;
}

function iconsTsx() {
  const block = (title, list) => `// ---- ${title}\n` + list.map((m) =>
    `${m.meaning ? `/** ${m.meaning} */\n` : ""}export const ${m.name} = make("${m.name}", <>${m.els.map(jsxElement).join("")}</>);`).join("\n");
  const aliases = ALIASES.map(([old, target, why]) =>
    `/** @deprecated R2 alias, removed next release: use ${target} (${why}). */\nexport const ${old} = ${target};`).join("\n");
  return `// Onam field marks. Generated by scripts/generate-field-marks.mjs from scripts/field-marks/marks.mjs.
// Do not edit by hand: change the drawing in marks.mjs and run the script again.
// Drawn for Onam on a 24 px grid: 1.5 px stroke in currentColor, square caps, mitred joins, 0/45/90 degree lines and true
// circles, a solid 3 x 3 subject node. Replaces the Material Symbols set (and the lucide-react social icons).
import { forwardRef, type ComponentType, type ReactNode, type SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string };
export type FieldMark = ComponentType<IconProps>;
/** @deprecated R2 alias, removed next release: use FieldMark. */
export type LucideIcon = FieldMark;

function make(name: string, body: ReactNode) {
  // strokeWidth is accepted for compatibility and ignored: the set has one weight (1.5 at 24 px, scaling with size).
  const Icon = forwardRef<SVGSVGElement, IconProps>(({ size, strokeWidth: _sw, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size ?? 24} height={size ?? 24}
      fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter"
      aria-hidden="true" focusable="false" {...rest}>
      {body}
    </svg>
  ));
  Icon.displayName = name;
  return Icon;
}

${block("the 24 field marks", FIELD_MARKS)}

${block("extended marks", EXTENDED_MARKS)}

${block("interface glyphs", GLYPHS)}

${block("third-party platform marks (footer links)", SOCIAL)}

// ---- old export names, kept for one release so pages keep building (mapping: reviews/phase1/MAPPING.md)
${aliases}
`;
}

function sheetHtml() {
  const sizes = [16, 20, 24, 48];
  const grounds = [
    { key: "paper", bg: "#F6F4EF", fg: "#16191A", muted: "#63676A", rule: "#D9D5CC" },
    { key: "night", bg: "#121516", fg: "#F6F4EF", muted: "#A7ADAE", rule: "#2A2F31" },
  ];
  const inline = (m, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${s}" height="${s}" ${Object.entries(SVG_ATTRS).map(([k, v]) => `${k}="${v}"`).join(" ")}>${m.els.map((e) => svgElement(e, { ids: false })).join("")}</svg>`;
  const section = (title, list, g) => `<h2>${title} <span>${list.length}</span></h2><table><thead><tr><th>Name</th>${sizes.map((s) => `<th>${s}</th>`).join("")}<th>Meaning</th></tr></thead><tbody>${
    list.map((m) => `<tr><td class="n">${m.name}</td>${sizes.map((s) => `<td class="i">${inline(m, s)}</td>`).join("")}<td class="m">${m.meaning ?? ""}</td></tr>`).join("")}</tbody></table>`;
  return grounds.map((g) => ({ key: g.key, html: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Onam field marks, contact sheet (${g.key})</title><style>
body{margin:0;padding:32px 40px;background:${g.bg};color:${g.fg};font:13px/1.4 "IBM Plex Mono",ui-monospace,Menlo,monospace}
h1{font:600 22px/1.2 Georgia,serif;margin:0 0 4px}p.sub{color:${g.muted};margin:0 0 20px}
h2{font:600 15px/1.2 Georgia,serif;margin:28px 0 8px;border-bottom:1px solid ${g.rule};padding-bottom:6px}h2 span{color:${g.muted};font:12px monospace}
table{border-collapse:collapse;width:100%}th{text-align:left;color:${g.muted};font-weight:400;padding:4px 10px;border-bottom:1px solid ${g.rule}}
td{padding:6px 10px;border-bottom:1px solid ${g.rule};vertical-align:middle}td.n{width:170px}td.i{width:64px}td.m{color:${g.muted}}svg{display:block}
</style></head><body><h1>Onam field marks</h1><p class="sub">Contact sheet on ${g.key} (${g.bg}), marks in ${g.fg}. Columns at 16, 20, 24 and 48 px. Generated by scripts/generate-field-marks.mjs.</p>
${section("The 24 field marks", FIELD_MARKS, g)}${section("Extended marks", EXTENDED_MARKS, g)}${section("Interface glyphs", GLYPHS, g)}${section("Third-party platform marks (simplified, for review)", SOCIAL, g)}
</body></html>` }));
}

function mappingMd() {
  const byTarget = new Map(ALL.map((m) => [m.name, m]));
  return `# Old icon names to Onam field marks

Generated by \`scripts/generate-field-marks.mjs --mapping\` from \`scripts/field-marks/marks.mjs\`. Every old export of
\`src/components/site/icons.tsx\` (Material Symbols drawn under lucide names), plus the names that came from
\`lucide-react\` (footer social icons, \`TalkToUs.tsx\`), is kept for one release as an alias of the mark below.

| Old name | New component | Mark meaning | Why this mark |
|---|---|---|---|
${ALIASES.map(([o, t, why]) => `| \`${o}\` | \`${t}\` | ${byTarget.get(t).meaning ?? "interface glyph"} | ${why} |`).join("\n")}
`;
}

// ---------------------------------------------------------------- main
const errs = check();
if (errs.length) { console.error(`field marks: ${errs.length} check failure(s)\n` + errs.map((e) => "  - " + e).join("\n")); process.exit(1); }
console.log(`field marks: checks passed (${FIELD_MARKS.length} field marks, ${EXTENDED_MARKS.length} extended, ${GLYPHS.length} glyphs, ${SOCIAL.length} platform marks, ${ALIASES.length} aliases)`);
if (CHECK_ONLY) process.exit(0);

writeFileSync(OUT, iconsTsx());
console.log(`wrote ${OUT}`);
const svgDir = opt("--svg");
if (svgDir) { mkdirSync(svgDir, { recursive: true }); for (const m of ALL) writeFileSync(join(svgDir, `${m.key}.svg`), svgSource(m)); console.log(`wrote ${ALL.length} SVG sources to ${svgDir}`); }
const sheet = opt("--sheet");
if (sheet) { mkdirSync(dirname(sheet), { recursive: true }); for (const s of sheetHtml()) { const f = sheet.replace(/\.html$/, `-${s.key}.html`); writeFileSync(f, s.html); console.log(`wrote ${f}`); } }
const mapping = opt("--mapping");
if (mapping) { writeFileSync(mapping, mappingMd()); console.log(`wrote ${mapping}`); }
