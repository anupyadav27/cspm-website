import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const [path, w, ...sizes] = process.argv.slice(2);
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +w, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.setItem('onam.analytics-consent.v1', 'denied'); } catch {} });
const page = await ctx.newPage(); await page.goto(process.env.BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(800);
const r = await page.evaluate((sizes) => { const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    if (el.closest('[aria-hidden="true"], [role="img"], svg')) continue;
    const fs = getComputedStyle(el).fontSize; if (!sizes.includes(fs)) continue;
    out.push(fs + ' <' + el.tagName.toLowerCase() + ' class="' + (el.getAttribute('class') || '').slice(0, 110) + '"> ' + el.textContent.trim().slice(0, 40));
  } return out.slice(0, 12); }, sizes);
console.log(path, w, '\n' + r.join('\n')); await b.close();
