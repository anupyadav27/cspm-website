// Keyboard sanity for the phase-2 header, mobile drawer, footer and ruled FAQ.
import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const B = process.env.BASE; const b = await chromium.launch(); const out = [];
const ok = (name, cond, extra = '') => out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' (' + extra + ')' : ''}`);
async function ctx(w, h) { const c = await b.newContext({ viewport: { width: w, height: h } }); await c.addInitScript(() => { try { localStorage.setItem('onam.analytics-consent.v1', JSON.stringify('denied')); } catch {} }); return c; }
{ const c = await ctx(1440, 900); const p = await c.newPage(); await p.goto(B + '/platform', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const triggers = p.locator('nav[aria-label="Primary"] button[aria-expanded]');
  const n = await triggers.count(); const names = await triggers.allTextContents();
  const pricing = await p.locator('nav[aria-label="Primary"] a', { hasText: /^Pricing$/ }).count();
  ok('desktop: 5 menus (4 disclosure triggers plus the plain Pricing link)', n === 4 && pricing === 1, names.map(s => s.trim()).join(' | ') + ' | Pricing link ' + pricing);
  const actions = (await p.locator('header a').allTextContents()).map(s => s.trim()).filter(s => /^(Log in|Book a demo|Start free)$/.test(s));
  ok('desktop: Log in, Book a demo, Start free in header', ['Log in', 'Book a demo', 'Start free'].every(a => actions.includes(a)), actions.join(', '));
  await triggers.first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  ok('desktop: Enter opens the first panel', await triggers.first().getAttribute('aria-expanded') === 'true');
  const id = await triggers.first().getAttribute('aria-controls');
  ok('desktop: panel visible', await p.locator('#' + id).isVisible());
  await p.keyboard.press('Tab'); const inPanel = await p.evaluate(id => document.getElementById(id)?.contains(document.activeElement), id);
  ok('desktop: Tab moves into the open panel', inPanel);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('desktop: Escape closes', await triggers.first().getAttribute('aria-expanded') === 'false');
  ok('desktop: focus back on trigger', await p.evaluate(() => document.activeElement?.getAttribute('aria-expanded') === 'false' && document.activeElement.tagName === 'BUTTON'));
  const soc = await p.locator('nav[aria-label="Primary"]').evaluate(() => 0); // placeholder for panel scan below
  // Agentic SOC "Live" text in any panel
  let live = false; for (let i = 0; i < n; i++) { await triggers.nth(i).click(); await p.waitForTimeout(150); const pid = await triggers.nth(i).getAttribute('aria-controls'); const t = await p.locator('#' + pid).evaluate(e => e.textContent); if (/Agentic SOC\s+Live/.test(t)) live = true; await p.keyboard.press('Escape'); }
  ok('desktop: an Agentic SOC column marked Live', live);
  const foot = await p.locator('footer').innerText();
  ok('footer: offer pair present', /Start free/.test(foot) && /Book a demo/.test(foot));
  ok('footer: Cookie settings control', await p.locator('footer button, footer a').filter({ hasText: /Cookie settings/ }).count() > 0);
  await c.close(); }
{ const c = await ctx(375, 812); const p = await c.newPage(); await p.goto(B + '/platform', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const btn = p.locator('button[aria-controls="mobile-drawer"]'); await btn.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  ok('mobile: drawer opens', await btn.getAttribute('aria-expanded') === 'true');
  ok('mobile: html data-nav-drawer-open set', await p.evaluate(() => document.documentElement.hasAttribute('data-nav-drawer-open')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok('mobile: Escape closes drawer', await btn.getAttribute('aria-expanded') === 'false');
  ok('mobile: focus back on menu button', await p.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'mobile-drawer'));
  await c.close(); }
{ const c = await ctx(1440, 900); const p = await c.newPage(); await p.goto(B + '/', { waitUntil: 'load' }); await p.waitForTimeout(600);
  const qs = p.locator('#faq h3 > button[aria-expanded]'); const n = await qs.count(); ok('faq: questions are h3 > button', n > 0, String(n));
  ok('faq: first question open by default', await qs.first().getAttribute('aria-expanded') === 'true');
  await qs.nth(1).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok('faq: Enter expands a closed question', await qs.nth(1).getAttribute('aria-expanded') === 'true');
  await p.keyboard.press('ArrowDown'); ok('faq: ArrowDown moves to next question', await p.evaluate(() => document.activeElement === document.querySelectorAll('#faq h3 > button')[2]));
  await p.keyboard.press('End'); ok('faq: End moves to last', await p.evaluate(() => { const a = document.querySelectorAll('#faq h3 > button'); return document.activeElement === a[a.length - 1]; }));
  await p.keyboard.press('Home'); ok('faq: Home moves to first', await p.evaluate(() => document.activeElement === document.querySelector('#faq h3 > button')));
  const ld = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].some(s => /FAQPage/.test(s.textContent)));
  ok('faq: FAQPage JSON-LD present', ld);
  const hidden = await p.evaluate(() => [...document.querySelectorAll('#faq [hidden]')].map(e => e.getAttribute('hidden')));
  ok('faq: closed answers use hidden="until-found"', hidden.length > 0 && hidden.every(h => h === 'until-found'), String(hidden.length));
  await c.close(); }
await b.close(); console.log(out.join('\n'));
