// Compliance check: headless loads before any consent choice; counts requests to google*, youtube*, ytimg*,
// gstatic*, googleapis*. Then on one video page presses Play and records the player URL.
import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const B = process.env.BASE; const pages = process.argv.slice(2);
const RX = /(^|\.)(google[a-z-]*|youtube[a-z-]*|ytimg|gstatic|googleapis)\.[a-z.]+$/i;
const b = await chromium.launch(); const lines = []; let total = 0;
for (const [w, h] of [[375, 812], [1440, 900]]) {
  for (const p of pages) {
    const c = await b.newContext({ viewport: { width: w, height: h } }); const pg = await c.newPage(); const hits = [];
    pg.on('request', r => { try { const host = new URL(r.url()).hostname; if (RX.test(host)) hits.push(r.url()); } catch {} });
    await pg.goto(B + p, { waitUntil: 'load' }); await pg.waitForTimeout(1500);
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } });
    await pg.waitForTimeout(1200);
    const strip = await pg.evaluate(() => { const s = document.querySelector('[data-consent-banner]'); return s ? { h: Math.round(s.getBoundingClientRect().height), text: s.innerText.replace(/\s+/g, ' ').trim() } : null; });
    total += hits.length; lines.push(`${w} ${p} requests=${hits.length}${hits.length ? ' ' + hits.slice(0, 3).join(' ') : ''} strip=${strip ? strip.h + 'px' : 'none'}`);
    if (w === 375 && p === pages[0]) lines.push(`strip text: ${strip && strip.text}`);
    await c.close();
  }
}
lines.push(`TOTAL third-party requests before consent: ${total}`);
// Play click on the first page that has a facade.
for (const p of pages) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await c.newPage();
  await pg.goto(B + p, { waitUntil: 'load' }); await pg.waitForTimeout(800);
  const btn = pg.getByRole('button', { name: /^Play video/ }).first();
  if (!(await btn.count())) { await c.close(); continue; }
  const notice = await btn.evaluate(e => document.getElementById(e.getAttribute('aria-describedby'))?.textContent.trim());
  const name = await btn.evaluate(e => e.textContent.replace(/\s+/g, ' ').trim());
  await btn.scrollIntoViewIfNeeded(); await btn.click(); await pg.waitForTimeout(800);
  const src = await pg.locator('iframe').first().getAttribute('src');
  lines.push(`play on ${p}: button "${name}", notice "${notice}", iframe ${src}, autoplay=${/autoplay=1/.test(src)}`);
  await c.close(); break;
}
// Reopened state after Accept: shows the current choice.
{ const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await c.newPage();
  await pg.goto(B + '/', { waitUntil: 'load' }); await pg.waitForTimeout(800);
  await pg.getByRole('button', { name: 'Accept' }).click(); await pg.waitForTimeout(300);
  const stored = await pg.evaluate(() => localStorage.getItem('onam.analytics-consent.v1'));
  await pg.locator('footer').getByRole('button', { name: /Cookie settings/ }).click(); await pg.waitForTimeout(300);
  const t = await pg.evaluate(() => document.querySelector('[data-consent-banner]')?.innerText.replace(/\s+/g, ' ').trim());
  lines.push(`stored after Accept: ${stored}`); lines.push(`reopened strip: ${t}`); await c.close(); }
await b.close(); console.log(lines.join('\n'));
