// A3 probe (phase 2 SPEC 8.3): distinct rendered font sizes of visible text, per page, at 375, 768 and 1440.
// Counts elements that own a non-empty text node, are visible and are not inside aria-hidden recreations
// (role="img" console mockups, whose 8 to 11 px text is a picture, review 04 L5).
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const [sampleFile, out] = process.argv.slice(2);
const paths = fs.readFileSync(sampleFile, 'utf8').trim().split('\n').map(l => l.split(' ')[1]);
const b = await chromium.launch(); const res = [];
for (const w of [375, 768, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('onam.analytics-consent.v1', 'denied'); } catch {} });
  const page = await ctx.newPage();
  for (const p of paths) {
    try {
      await page.goto(process.env.BASE + p, { waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(800);
      const r = await page.evaluate(() => {
        const sizes = {}; const all = { incl: {} };
        for (const el of document.body.querySelectorAll('*')) {
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          if (!el.checkVisibility({ opacityProperty: false, visibilityProperty: true })) continue;
          const fs = getComputedStyle(el).fontSize;
          all.incl[fs] = (all.incl[fs] || 0) + 1;
          if (el.closest('[aria-hidden="true"], [role="img"], svg')) continue;
          sizes[fs] = (sizes[fs] || 0) + 1;
        }
        return { sizes, withMockups: all.incl };
      });
      res.push({ path: p, width: w, count: Object.keys(r.sizes).length, sizes: r.sizes, countWithMockups: Object.keys(r.withMockups).length });
    } catch (e) { res.push({ path: p, width: w, error: String(e).slice(0, 120) }); }
  }
  await ctx.close();
}
await b.close();
fs.writeFileSync(out, JSON.stringify(res, null, 1));
const over = res.filter(r => r.count > 8);
console.log(`runs ${res.length}; pages over 8 sizes: ${over.length}`);
for (const r of over) console.log(r.width, r.path, r.count, Object.keys(r.sizes).sort((a, b) => parseFloat(a) - parseFloat(b)).join(' '));
