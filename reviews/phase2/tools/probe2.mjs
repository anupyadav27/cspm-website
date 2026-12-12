// Phase 2 a11y probe (B1, B2, B3, C-2, C-3, C-5, axe). Derived from the site-review 04 probe
// (same viewports, same fresh-visitor contexts, same 0.8-viewport scroll steps, same axe tags),
// with extra fields for the phase 2 acceptance criteria.
// usage: PWDIR=<site with node_modules> AXE=<axe.min.js> BASE=http://127.0.0.1:3070 node probe2.mjs sample.txt outDir
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(process.env.PWDIR + '/node_modules/');
const { chromium } = require('playwright');
const AXE = fs.readFileSync(process.env.AXE, 'utf8');
const base = process.env.BASE || 'http://127.0.0.1:3070';
const [sampleFile, outDir] = process.argv.slice(2);
const sample = fs.readFileSync(sampleFile, 'utf8').trim().split('\n').map(l => l.split(' '));
const VPS = [{ name: 'd1440', width: 1440, height: 900 }, { name: 'm375', width: 375, height: 812 }, ...(process.env.SHORT ? [{ name: 's375', width: 375, height: 667, foldOnly: true }] : [])];
fs.mkdirSync(outDir + '/shots', { recursive: true });
const browser = await chromium.launch();
const results = [];
const jobs = [];
for (const [sec, p] of sample) for (const vp of VPS) jobs.push([sec, p, vp]);

// Baseline set plus the SPEC 6.2 targets (iframe, video[controls], [role=link], [tabindex]>=0).
const INTERACTIVE = 'a[href], button, input:not([type=hidden]), select, textarea, [role=button], summary, [role=tab], iframe, video[controls], [role=link], [tabindex]:not([tabindex="-1"])';

async function run([sec, p, vp]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: vp.width < 500, hasTouch: vp.width < 500 });
  const page = await ctx.newPage();
  const r = { section: sec, path: p, vp: vp.name, console: [], pageErrors: [], failed: [], bad: [], requestsBeforeConsent: [], requestsAfterConsent: [] };
  let phase = 'before';
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') r.console.push(m.type() + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => r.pageErrors.push(String(e.message).slice(0, 300)));
  page.on('requestfailed', q => r.failed.push(q.url() + ' ' + (q.failure()?.errorText || '')));
  page.on('response', s => { if (s.status() >= 400) r.bad.push(s.status() + ' ' + s.url()); });
  page.on('request', q => { const u = q.url(); if (!u.startsWith(base) && !u.startsWith('data:')) (phase === 'before' ? r.requestsBeforeConsent : r.requestsAfterConsent).push(u.slice(0, 160)); });
  try {
    const resp = await page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
    try { await page.waitForLoadState('networkidle', { timeout: 10000 }); } catch { r.networkidleTimeout = true; }
    r.status = resp?.status();
    await page.waitForTimeout(1500);
    const slug = (p === '/' ? 'home' : p.slice(1).replace(/\//g, '_')) + '-' + vp.name;
    await page.screenshot({ path: `${outDir}/shots/${slug}-fold.png` });
    r.storageBefore = await page.evaluate(() => ({ ls: Object.keys(localStorage), cookies: document.cookie, dataLayer: Array.isArray(window.dataLayer) ? window.dataLayer.length : null, gtagScript: !!document.querySelector('script[src*="googletagmanager"]') }));
    r.fold = await page.evaluate((INTERACTIVE) => {
      const vw = innerWidth, vh = innerHeight;
      const rect = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const ov = (a, b) => a && b ? Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) : 0;
      const banner = document.querySelector('[aria-label="Cookie consent"], [aria-label="Cookie choice"]');
      const chatBtn = document.querySelector('button[aria-label="Talk to our team"]');
      const br = rect(banner), cr = rect(chatBtn);
      let chatTopAtCenter = null;
      if (chatBtn && cr && cr.w) { const e = document.elementFromPoint(cr.x + cr.w / 2, cr.y + cr.h / 2); chatTopAtCenter = e ? (chatBtn.contains(e) ? 'chat' : (banner && banner.contains(e) ? 'banner' : e.tagName)) : null; }
      const main = document.querySelector('main') || document.body;
      const vis = e => { const b = e.getBoundingClientRect(); return b.width && b.height && b.top < vh && b.bottom > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
      const onTopIgnoringBanner = e => { const b = e.getBoundingClientRect(); const stack = document.elementsFromPoint(b.x + b.width / 2, Math.min(b.y + b.height / 2, vh - 1)); const first = stack.find(x => !(banner && banner.contains(x))); return first && (e === first || e.contains(first)); };
      const controls = [...main.querySelectorAll('a, button')].filter(e => vis(e) && onTopIgnoringBanner(e));
      // A CTA = a styled button-like link or button (filled background or visible border), not an inline text link.
      const isCta = e => { const cs = getComputedStyle(e); const bg = cs.backgroundColor; const filled = bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg); const bordered = parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderBottomWidth) > 0; return /flex|block|inline-block|inline-flex/.test(cs.display) && (filled || bordered) && (e.textContent || '').trim().length > 1 && (e.textContent || '').trim().length <= 40 && e.getBoundingClientRect().height >= 28 && e.getBoundingClientRect().height <= 60; };
      const allCtas = [...main.querySelectorAll('a, button')].filter(e => isCta(e) && e.getBoundingClientRect().height > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
      const controlsUnderBanner = br ? controls.filter(e => ov(rect(e), br) > 0).map(e => (e.textContent || '').trim().slice(0, 40)) : [];
      // A CTA counts as covered when its vertical centre is inside the viewport and it overlaps the strip. Form fields,
      // form submits and toggle/filter buttons (aria-pressed) are reported as controls, not CTAs.
      const inView = e => { const b = e.getBoundingClientRect(); const c = b.top + b.height / 2; return c >= 0 && c < vh; };
      const isFormish = e => !!e.closest('form') || e.hasAttribute('aria-pressed');
      const ctasUnderBanner = br ? allCtas.filter(e => vis(e) && inView(e) && !isFormish(e) && ov(rect(e), br) > 0).map(e => (e.textContent || '').trim().slice(0, 40)) : [];
      const formControlsUnderBanner = br ? allCtas.filter(e => vis(e) && inView(e) && isFormish(e) && ov(rect(e), br) > 0).map(e => (e.textContent || '').trim().slice(0, 40)) : [];
      const hero = allCtas[0];
      const hr = rect(hero);
      const limit = br ? br.y : vh;
      const heroCtaAboveBanner = hr ? (hr.y >= 0 && hr.y + hr.h <= limit) : null;
      // banner covering the launcher or vice versa
      const chatOverBannerControl = (() => { if (!banner || !chatBtn || !cr || !cr.w) return []; return [...banner.querySelectorAll('a, button')].filter(e => ov(rect(e), cr) > 0).map(e => e.textContent.trim().slice(0, 30)); })();
      // skip link: first focusable element
      const first = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].find(e => e.tabIndex >= 0 && !e.closest('[aria-hidden=true]'));
      const skip = first && first.tagName === 'A' && /^#/.test(first.getAttribute('href') || '') && /skip/i.test(first.textContent || '') ? { href: first.getAttribute('href'), targetExists: !!document.querySelector(first.getAttribute('href')) } : null;
      return {
        vw, vh, scrollWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
        banner: br, bannerPctOfViewport: br ? Math.round(100 * br.w * Math.min(br.h, vh) / (vw * vh)) : 0,
        chat: cr, chatRendered: !!chatBtn, chatBannerOverlapPx: ov(br, cr), chatTopAtCenter, chatOverBannerControl,
        controlsUnderBanner, ctasUnderBanner, formControlsUnderBanner, heroCta: hero ? (hero.textContent || '').trim().slice(0, 40) : null, heroCtaRect: hr, heroCtaAboveBanner,
        skip, mainCount: document.querySelectorAll('main').length,
      };
    }, INTERACTIVE);
    if (vp.foldOnly) { await ctx.close(); process.stderr.write(`${vp.name} ${p} fold\n`); return r; }
    if (vp.width < 500) {
      r.taps = await page.evaluate(() => {
        const sel = 'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab], [role=checkbox], summary';
        const els = [...document.querySelectorAll(sel)].filter(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[aria-hidden=true]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); });
        const rects = els.map(e => e.getBoundingClientRect());
        let under24 = [], under44 = 0, inlineExempt = 0;
        els.forEach((e, i) => {
          const b = rects[i];
          const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.parentElement && /^(P|LI|SPAN|TD|DD|BLOCKQUOTE|EM|STRONG)$/.test(e.parentElement.tagName) && (e.parentElement.textContent || '').trim().length > (e.textContent || '').trim().length + 10;
          if (inline) { inlineExempt++; return; }
          if (b.width < 44 || b.height < 44) under44++;
          if (b.width < 24 || b.height < 24) {
            const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
            const clash = rects.some((o, j) => j !== i && !(els[j].contains(e) || e.contains(els[j])) && (Math.max(o.left - cx, 0, cx - o.right) ** 2 + Math.max(o.top - cy, 0, cy - o.bottom) ** 2) < 144);
            under24.push({ text: ((e.getAttribute('aria-label') || e.textContent || '').trim() || e.tagName).slice(0, 40), w: Math.round(b.width), h: Math.round(b.height), spacingOk: !clash, area: e.closest('header,nav,footer,main,aside')?.tagName.toLowerCase() || 'other' });
          }
        });
        return { checked: els.length, inlineExempt, under44, under24Count: under24.length, under24Fail: under24.filter(x => !x.spacingOk).length, examples: under24.filter(x => !x.spacingOk).slice(0, 8) };
      });
    }
    await page.addScriptTag({ content: AXE });
    r.axe = await page.evaluate(async () => {
      const res = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations'] });
      return { violations: res.violations.map(v => ({ id: v.id, impact: v.impact, tags: v.tags.filter(t => /wcag|best/.test(t)), wcag: v.tags.some(t => /^wcag\d/.test(t)), n: v.nodes.length, targets: v.nodes.slice(0, 4).map(n => n.target.join(' ') + ' :: ' + (n.html || '').slice(0, 120)) })) };
    });
    // Accept consent (records what loads after consent), then the launcher scroll sweep.
    // Baseline behaviour was measured after Decline; we do Decline on 1440 and Accept on 375
    // so both paths are exercised. The launcher sweep is the same either way.
    const choice = vp.width < 500 ? 'Accept' : 'Decline';
    r.choice = choice; r.chose = false;
    try { const d = page.locator('[aria-label="Cookie consent"] button, [aria-label="Cookie choice"] button', { hasText: choice }); if (await d.count()) { phase = 'after'; await d.first().click(); r.chose = true; await page.waitForTimeout(1200); } } catch {}
    phase = 'after';
    r.storageAfter = await page.evaluate(() => ({ consent: localStorage.getItem('onam.analytics-consent.v1'), cookies: document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(Boolean), dataLayer: Array.isArray(window.dataLayer) ? window.dataLayer.length : null, gtagScript: !!document.querySelector('script[src*="googletagmanager"]') }));
    r.scrollCollisions = await page.evaluate(async (INTERACTIVE) => {
      const vh = innerHeight; const hits = new Set(); let fadedSteps = 0, steps = 0;
      const btn0 = document.querySelector('button[aria-label="Talk to our team"]');
      if (!btn0) return { rendered: false, steps: 0, fadedSteps: 0, coveredTargets: [], coveredCount: 0 };
      let wrap = btn0; while (wrap && getComputedStyle(wrap).position !== 'fixed') wrap = wrap.parentElement;
      const H = document.documentElement.scrollHeight;
      for (let y = 0; y < H && steps < 40; y += Math.round(vh * 0.8)) {
        scrollTo({ top: y, left: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); steps++; if (Math.abs(scrollY - Math.min(y, H - vh)) > 2) { /* clamped at page end */ }
        const btn = document.querySelector('button[aria-label="Talk to our team"]'); if (!btn) break;
        const cs = getComputedStyle(wrap);
        const faded = cs.opacity === '0' || cs.visibility === 'hidden';
        if (faded) { fadedSteps++; continue; }
        const b = btn.getBoundingClientRect();
        for (const e of document.querySelectorAll(INTERACTIVE)) {
          if (wrap.contains(e) || e.closest('[aria-label="Cookie consent"], [aria-label="Cookie choice"]')) continue;
          const o = e.getBoundingClientRect(); if (!o.width || !o.height) continue;
          if (!(o.left < b.right && o.right > b.left && o.top < b.bottom && o.bottom > b.top)) continue;
          if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const ix = (Math.max(o.left, b.left) + Math.min(o.right, b.right)) / 2, iy = (Math.max(o.top, b.top) + Math.min(o.bottom, b.bottom)) / 2;
          // Is the control painted there, ignoring the launcher itself?
          const stack = document.elementsFromPoint(ix, iy);
          if (!stack.some(x => e === x || e.contains(x))) continue;
          hits.add(((e.getAttribute('aria-label') || e.textContent || '').trim() || e.tagName).slice(0, 40) + ' @' + y);
        }
      }
      scrollTo({ top: 0, behavior: 'instant' });
      return { rendered: true, steps, fadedSteps, coveredTargets: [...hits].slice(0, 10), coveredCount: hits.size };
    }, INTERACTIVE);
  } catch (e) { r.error = String(e.message).slice(0, 300); }
  process.stderr.write(`${vp.name} ${p} ${r.status} ax=${r.axe?.violations?.length}\n`);
  await ctx.close();
  return r;
}

let i = 0;
async function worker() { while (i < jobs.length) { const j = jobs[i++]; results.push(await run(j)); } }
await Promise.all([worker(), worker(), worker()]);
await browser.close();
results.sort((a, b) => (a.path + a.vp).localeCompare(b.path + b.vp));
fs.writeFileSync(outDir + '/probe.json', JSON.stringify(results, null, 1));
