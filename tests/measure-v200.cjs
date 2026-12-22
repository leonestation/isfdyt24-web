// Medición de rendimiento v2.0.0 — home, móvil 390 + desktop 1440,
// local y Slow 4G (CDP Network.emulateNetworkConditions).
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const SLOW4G = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };

async function measure(label, viewport, throttle) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  if (throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', throttle);
  }
  const reqs = [];
  const t0 = Date.now();
  page.on('request', (r) => { reqs.push({ url: r.url(), method: r.method(), t: Date.now() - t0, type: r.resourceType() }); });
  page.on('response', async (res) => {
    const m = reqs.find((x) => x.url === res.url() && x.size === undefined);
    if (m) {
      try { const b = await res.body(); m.size = b.length; } catch { m.size = -1; }
      m.status = res.status();
    }
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  // LCP / FCP / timings
  const perf = await page.evaluate(() => new Promise((resolve) => {
    const out = {};
    const nav = performance.getEntriesByType('navigation')[0];
    out.dcl = Math.round(nav.domContentLoadedEventEnd);
    out.load = Math.round(nav.loadEventEnd);
    out.transfer = nav.transferSize;
    const paints = performance.getEntriesByType('paint');
    paints.forEach((p) => { out[p.name === 'first-paint' ? 'fp' : 'fcp'] = Math.round(p.startTime); });
    const lcp = performance.getEntriesByType('largest-contentful-paint');
    if (lcp.length) out.lcp = Math.round(lcp[lcp.length - 1].startTime);
    // esperar un poco más por LCP tardío (video)
    setTimeout(() => {
      const l2 = performance.getEntriesByType('largest-contentful-paint');
      if (l2.length) out.lcpLate = Math.round(l2[l2.length - 1].startTime);
      out.lcpEl = l2.length ? (l2[l2.length - 1].element?.tagName || '?') + ' ' + (l2[l2.length - 1].element?.className || '') : null;
      resolve(out);
    }, 4000);
  }));
  // esperar a que se estabilice la descarga del video (hasta 12 s)
  await page.waitForTimeout(8000);
  const total = reqs.reduce((a, r) => a + Math.max(0, r.size || 0), 0);
  const fcpAt = perf.fcp ?? 0;
  const beforeFCP = reqs.filter((r) => r.t <= fcpAt + 50).map((r) => ({ url: r.url.replace(BASE, ''), kb: Math.round((r.size || 0) / 1024), type: r.type }));
  const byUrl = reqs.map((r) => ({ url: r.url.replace(BASE, '').slice(0, 80), kb: Math.round((r.size || 0) / 1024), type: r.type, t: r.t, status: r.status })).sort((a, b) => b.kb - a.kb);
  await browser.close();
  return { label, perf, totalKB: Math.round(total / 1024), nReq: reqs.length, beforeFCP, byUrl };
}

(async () => {
  const out = [];
  out.push(await measure('mobile-390-local', { width: 390, height: 844 }, null));
  out.push(await measure('desktop-1440-local', { width: 1440, height: 900 }, null));
  out.push(await measure('mobile-390-slow4g', { width: 390, height: 844 }, SLOW4G));
  out.push(await measure('desktop-1440-slow4g', { width: 1440, height: 900 }, SLOW4G));
  fs.writeFileSync('sistema/05-pruebas/medicion-v200.json', JSON.stringify(out, null, 2));
  for (const o of out) {
    console.log(`\n=== ${o.label} === perf=${JSON.stringify(o.perf)} total=${o.totalKB}KB reqs=${o.nReq}`);
    console.log('Antes de FCP:', JSON.stringify(o.beforeFCP));
    console.log('Top assets:'); o.byUrl.slice(0, 12).forEach((r) => console.log(`  ${r.kb}KB t+${r.t}ms [${r.type}] ${r.url}`));
  }
})().catch((e) => { console.error(e); process.exit(1); });
