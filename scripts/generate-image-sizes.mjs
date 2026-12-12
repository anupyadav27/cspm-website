// Writes src/data/image-sizes.json: intrinsic width and height of every image referenced from markdown in src/data
// (`![alt](/path)`), so Prose can set width and height and the browser reserves the space before the image loads
// (no layout shift; phase 2 round 2, QA-UI finding 6). SVG: viewBox or width/height; PNG: IHDR. Run it after adding
// an image: `node scripts/generate-image-sizes.mjs`. An image missing from the map renders as before, without size.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dataDir = path.join(root, "src/data");
const out = path.join(dataDir, "image-sizes.json");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : /\.(ts|tsx|md)$/.test(d.name) ? [path.join(dir, d.name)] : [],
  );
}

function svgSize(text) {
  const tag = text.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (vb) return [Math.round(+vb[1]), Math.round(+vb[2])];
  const w = tag.match(/\bwidth\s*=\s*["']([\d.]+)/i);
  const h = tag.match(/\bheight\s*=\s*["']([\d.]+)/i);
  return w && h ? [Math.round(+w[1]), Math.round(+h[1])] : null;
}

function pngSize(buf) {
  return buf.toString("ascii", 12, 16) === "IHDR" ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : null;
}

const refs = new Set();
for (const f of walk(dataDir)) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)/g)) refs.add(m[1]);
}

const sizes = {};
for (const src of [...refs].sort()) {
  const file = path.join(root, "public", src);
  if (!fs.existsSync(file)) continue;
  const size = src.endsWith(".svg")
    ? svgSize(fs.readFileSync(file, "utf8"))
    : src.endsWith(".png")
      ? pngSize(fs.readFileSync(file))
      : null;
  if (size && size[0] > 0 && size[1] > 0) sizes[src] = size;
}

fs.writeFileSync(out, JSON.stringify(sizes, null, 1) + "\n");
console.log(`image sizes: ${Object.keys(sizes).length} of ${refs.size} referenced images -> src/data/image-sizes.json`);
