// SEO no-regression crawl (phase 2). Crawls every sitemap URL and records what search engines and readers see.
// usage: BASE=http://127.0.0.1:3070 PWDIR=<dir with node_modules> node seo-crawl.mjs out.json [sitemap.xml]
// The sitemap defaults to `git show HEAD:public/sitemap.xml` in the current directory's repo.
import fs from 'fs';
import { execSync } from 'child_process';
import { createRequire } from 'module';
const require = createRequire((process.env.PWDIR || '/Users/ay/Desktop/onam-service-platform/onam-live/website-redesign') + '/node_modules/');
const { chromium } = require('playwright');

const base = process.env.BASE || 'http://127.0.0.1:3070';
const [out, sitemapFile] = process.argv.slice(2);
const xml = sitemapFile ? fs.readFileSync(sitemapFile, 'utf8') : execSync('git show HEAD:public/sitemap.xml', { encoding: 'utf8' });
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => { const u = new URL(m[1].trim()); return u.pathname + u.search; });
const uniq = [...new Set(paths)];

const sortKeys = v => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v;

const t0 = Date.now();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const results = {};
let i = 0;
async function worker() {
  while (i < uniq.length) {
    const p = uniq[i++];
    const page = await ctx.newPage();
    const r = { path: p };
    try {
      const resp = await page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
      r.status = resp?.status();
      try { await page.waitForLoadState('networkidle', { timeout: 8000 }); } catch { r.networkidleTimeout = true; }
      Object.assign(r, await page.evaluate((origin) => {
        const meta = (sel) => document.querySelector(sel)?.getAttribute('content') ?? null;
        const txt = (el) => el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : null;
        const internal = (root) => {
          if (!root) return [];
          const set = new Set();
          for (const a of root.querySelectorAll('a[href]')) {
            try { const u = new URL(a.getAttribute('href'), location.href); if (u.origin === origin) set.add(u.pathname + u.search + u.hash); } catch {}
          }
          return [...set].sort();
        };
        const headers = [...document.querySelectorAll('header')].filter(e => !e.closest('main') && !e.closest('footer') && !e.parentElement.closest('header'));
        const headerSet = new Set(); headers.forEach(h => internal(h).forEach(u => headerSet.add(u)));
        const footers = [...document.querySelectorAll('footer')];
        const footerSet = new Set(); footers.forEach(f => internal(f).forEach(u => footerSet.add(u)));
        const jsonld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent);
        const main = document.querySelector('main');
        return {
          title: document.title,
          description: meta('meta[name="description"]'),
          robots: meta('meta[name="robots"]'),
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
          ogTitle: meta('meta[property="og:title"]'),
          ogDescription: meta('meta[property="og:description"]'),
          ogUrl: meta('meta[property="og:url"]'),
          h1: [...document.querySelectorAll('h1')].map(h => txt(h)),
          jsonldRaw: jsonld,
          mainText: txt(main),
          headerText: headers.map(txt).filter(Boolean).join(' | '),
          footerText: footers.map(txt).join(' | '),
          headerLinks: [...headerSet].sort(),
          footerLinks: [...footerSet].sort(),
          mainInternalLinks: main ? [...main.querySelectorAll('a[href]')].filter(a => { try { return new URL(a.getAttribute('href'), location.href).origin === origin; } catch { return false; } }).length : 0,
        };
      }, new URL(base).origin));
      r.jsonld = r.jsonldRaw.map(s => { try { return JSON.stringify(sortKeys(JSON.parse(s))); } catch { return 'UNPARSEABLE:' + s.slice(0, 200); } });
      delete r.jsonldRaw;
    } catch (e) { r.error = String(e.message).slice(0, 300); }
    results[p] = r;
    process.stderr.write(`${r.status ?? 'ERR'} ${p}\n`);
    await page.close();
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
await browser.close();
const sorted = Object.fromEntries(Object.keys(results).sort().map(k => [k, results[k]]));
fs.writeFileSync(out, JSON.stringify({ base, crawledAt: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), count: uniq.length, pages: sorted }, null, 1));
process.stderr.write(`done ${uniq.length} urls in ${Math.round((Date.now() - t0) / 1000)} s\n`);
