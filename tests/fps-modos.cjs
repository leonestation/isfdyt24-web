// FPS reales: scroll completo home + ficha y cambio de modo, 3 modos,
// desktop 1440 y móvil 390. rAF deltas + long tasks. Uso:
// node tests/fps-modos.cjs [BASE]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';

const MEASURE_SCROLL = async (page) => page.evaluate(async () => {
  const deltas = [];
  const longTasks = [];
  let po = null;
  try {
    po = new PerformanceObserver((list) => { for (const e of list.getEntries()) longTasks.push(Math.round(e.duration)); });
    po.observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  const maxY = document.documentElement.scrollHeight - innerHeight;
  const duration = 6000;
  await new Promise((resolve) => {
    let last = performance.now();
    const t0 = last;
    const step = (now) => {
      deltas.push(now - last);
      last = now;
      const p = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, Math.round(maxY * p));
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  await new Promise((r) => setTimeout(r, 300));
  if (po) po.disconnect();
  window.scrollTo(0, 0);
  const frames = deltas.slice(2);
  const sorted = [...frames].sort((a, b) => a - b);
  const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
  return {
    fps: +(1000 / avg).toFixed(1),
    frameAvgMs: +avg.toFixed(2),
    p95Ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
    worstMs: +sorted[sorted.length - 1].toFixed(1),
    jank50: frames.filter((d) => d > 50).length,
    jank100: frames.filter((d) => d > 100).length,
    longTasks: longTasks.length,
    longTaskMaxMs: longTasks.length ? Math.max(...longTasks) : 0,
  };
});

const MEASURE_SWITCH = async (page, toMode) => {
  await page.evaluate(() => {
    window.__deltas = [];
    window.__stop = false;
    let last = performance.now();
    const step = (now) => {
      window.__deltas.push(now - last);
      last = now;
      if (!window.__stop) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  const btn = page.locator(`.mode-switch--desktop [data-mode-set="${toMode}"], .mode-switch--mobile [data-mode-set="${toMode}"]`).first();
  await btn.evaluate((el) => el.click());
  await page.waitForTimeout(900);
  return page.evaluate(() => {
    window.__stop = true;
    const frames = window.__deltas.slice(2);
    const sorted = [...frames].sort((a, b) => a - b);
    const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
    return {
      fps: +(1000 / avg).toFixed(1),
      p95Ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
      worstMs: +sorted[sorted.length - 1].toFixed(1),
      jank50: frames.filter((d) => d > 50).length,
    };
  });
};

(async () => {
  const browser = await chromium.launch();
  const out = [];
  for (const mode of ['dia', 'tarde', 'noche']) {
    for (const [view, vp] of [['desktop', { width: 1440, height: 900 }], ['movil', { width: 390, height: 844 }]]) {
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.addInitScript((m) => { try { localStorage.setItem('isfdyt24-mode', m); } catch (e) {} }, mode);
      const page = await ctx.newPage();
      await page.goto(BASE + '/', { waitUntil: 'load' });
      await page.waitForTimeout(1200);
      const home = await MEASURE_SCROLL(page);
      await page.waitForTimeout(600);
      const sw = await MEASURE_SWITCH(page, mode === 'noche' ? 'dia' : 'noche');
      await page.goto(BASE + '/carreras/ciencia-de-datos-e-ia/', { waitUntil: 'load' });
      await page.waitForTimeout(900);
      const ficha = await MEASURE_SCROLL(page);
      out.push({ mode, view, home, switch: sw, ficha });
      console.log(mode, view, 'home', JSON.stringify(home), 'switch', JSON.stringify(sw), 'ficha', JSON.stringify(ficha));
      await ctx.close();
    }
  }
  await browser.close();
  console.log(JSON.stringify(out));
})();
