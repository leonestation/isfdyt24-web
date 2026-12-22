// LCP/FCP con PerformanceObserver instalado antes de la carga.
const { chromium } = require('playwright');
const SLOW4G = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
(async () => {
  for (const [name, vp, th] of [
    ['mobile-390-local', { width: 390, height: 844 }, null],
    ['desktop-1440-local', { width: 1440, height: 900 }, null],
    ['mobile-390-slow4g', { width: 390, height: 844 }, SLOW4G],
    ['desktop-1440-slow4g', { width: 1440, height: 900 }, SLOW4G],
  ]) {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript(() => {
      window.__perf = { lcp: [], fcp: 0, fp: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp.push({ t: Math.round(e.startTime), el: e.element ? e.element.tagName + '.' + (e.element.className || '').toString().split(' ')[0] : '?' }); }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.name === 'first-contentful-paint') window.__perf.fcp = Math.round(e.startTime); if (e.name === 'first-paint') window.__perf.fp = Math.round(e.startTime); } }).observe({ type: 'paint', buffered: true });
    });
    const page = await ctx.newPage();
    if (th) { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', th); }
    await page.goto('http://127.0.0.1:4321/', { waitUntil: 'load' });
    await page.waitForTimeout(6000);
    const p = await page.evaluate(() => window.__perf);
    console.log(`${name}: FP=${p.fp} FCP=${p.fcp} LCP=${JSON.stringify(p.lcp)}`);
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
