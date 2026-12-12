import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const out = {};
for (const vp of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
  const ctx = await b.newContext({ viewport: vp }); const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3071/pricing', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  const r = {};
  await page.keyboard.press('Tab');
  r.tab1 = await page.evaluate(() => { const a = document.activeElement; const b = a.getBoundingClientRect(); return { text: a.textContent.trim(), visible: b.width > 10 && b.top >= 0, rect: [b.x, b.y, b.width, b.height].map(Math.round) }; });
  await page.keyboard.press('Tab');
  r.tab2 = await page.evaluate(() => document.activeElement.closest('[aria-label="Cookie choice"]') ? 'in strip: ' + document.activeElement.textContent.trim() : document.activeElement.textContent.trim().slice(0, 30));
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  r.afterSkip = await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id);
  await page.locator('[aria-label="Cookie choice"] button', { hasText: 'Decline' }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  r.afterDecline = await page.evaluate(() => ({ focus: document.activeElement.tagName + '#' + document.activeElement.id, strip: !!document.querySelector('[aria-label="Cookie choice"]'), consentAttr: document.documentElement.hasAttribute('data-consent-open'), pad: getComputedStyle(document.body).paddingBottom, launcher: !!document.querySelector('button[aria-label="Talk to our team"]') }));
  const reg = page.locator('[role="region"][aria-label="Plan comparison"]');
  await reg.focus(); const before = await reg.evaluate(e => e.scrollLeft); for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400);
  r.region = { before, after: await reg.evaluate(e => e.scrollLeft), overflow: await reg.evaluate(e => e.scrollWidth > e.clientWidth), hint: await page.locator('text=Scroll for more').count() };
  out[vp.width] = r; await ctx.close();
}
// reopen + withdraw
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3071/', { waitUntil: 'load' }); await page.waitForTimeout(1200);
await page.locator('[aria-label="Cookie choice"] button', { hasText: 'Accept' }).click(); await page.waitForTimeout(2500);
const cookiesAfterAccept = (await ctx.cookies()).map(c => c.name);
await page.evaluate(() => window.dispatchEvent(new Event('onam:consent-reopen'))); await page.waitForTimeout(300);
const reopenText = await page.locator('[aria-label="Cookie choice"]').innerText().catch(() => null);
await page.locator('[aria-label="Cookie choice"] button', { hasText: 'Decline' }).click(); await page.waitForTimeout(300);
const cookiesAfterWithdraw = (await ctx.cookies()).map(c => c.name);
const disabled = await page.evaluate(() => window['ga-disable-G-9PBXSJ69NH']);
const reqs = []; page.on('request', q => { if (/google/.test(q.url())) reqs.push(q.url().slice(0, 60)); });
await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2000);
out.withdraw = { cookiesAfterAccept, reopenText, cookiesAfterWithdraw, disabled, googleRequestsAfterReload: reqs.length, stored: await page.evaluate(() => localStorage.getItem('onam.analytics-consent.v1')) };
console.log(JSON.stringify(out, null, 1)); await b.close();
