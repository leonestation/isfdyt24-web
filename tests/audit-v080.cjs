// Auditoría v0.8.0 — ISFDyT N.º 24 (live). No corrige nada, solo registra.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/v080';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://isfdyt24.vercel.app';
const ROUTES = ['/', '/carreras/', '/carreras/analisis-de-sistemas/', '/carreras/biologia/', '/carreras/educacion-inicial/', '/carreras/educacion-primaria/', '/carreras/fisica/', '/carreras/idioma-ingles/', '/carreras/matematica/', '/carreras/quimica/', '/biblioteca/', '/calendario/', '/contacto/', '/estudiantes/', '/ingresantes/', '/instituto/', '/novedades/', '/novedades/ampliacion-edilicia-2022/', '/novedades/biblioteca-beatriz-ardito-carlos-hodl/', '/novedades/nuevas-aulas-biblioteca-2024/', '/novedades/semana-de-la-memoria-2026/', '/novedades/uniendo-voces-radioteatro-unq/', '/ruta-inexistente-xyz/'];
const log = [];
const L = (sev, msg) => { log.push(`[${sev}] ${msg}`); console.log(`[${sev}] ${msg}`); };

(async () => {
  const px = new URL(process.env.HTTPS_PROXY || process.env.https_proxy || '');
  const browser = await chromium.launch({ proxy: { server: `${px.protocol}//${px.host}`, username: decodeURIComponent(px.username), password: decodeURIComponent(px.password) } });
  const results = {}; // route -> {consoleErrors, warnings, failedReqs, pageErrors, status, overflow, transferKB, loadMs, domMs}
  for (const vp of [{ name: 'desk', w: 1440, h: 900 }, { name: 'mob', w: 390, h: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.name === 'mob', hasTouch: vp.name === 'mob' });
    for (const route of ROUTES) {
      const page = await ctx.newPage();
      const errs = [], warns = [], failed = [], perrs = [];
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (m.type() === 'warning') warns.push(m.text()); });
      page.on('pageerror', e => perrs.push(String(e.message).slice(0, 300)));
      page.on('requestfailed', r => failed.push(`${r.url()} :: ${r.failure()?.errorText || ''}`));
      page.on('response', r => { if (r.status() >= 400) failed.push(`${r.url()} :: HTTP ${r.status()}`); });
      const t0 = Date.now();
      let resp;
      try { resp = await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 90000 }); } catch (e) { L('P1', `${vp.name} ${route}: goto falló/timeout: ${e.message.slice(0,200)}`); await page.close(); continue; }
      const loadMs = Date.now() - t0;
      await page.waitForTimeout(2500);
      // scroll full page to trigger lazy/reveal
      await page.evaluate(async () => { await new Promise(res => { let y = 0; const iv = setInterval(() => { y += 600; window.scrollTo(0, y); if (y >= document.body.scrollHeight) { clearInterval(iv); res(); } }, 120); }); });
      await page.waitForTimeout(1200);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
      const m = await page.evaluate(() => {
        const res = performance.getEntriesByType('resource');
        const total = res.reduce((a, r) => a + (r.transferSize || 0), 0);
        const nav = performance.getEntriesByType('navigation')[0];
        return {
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          overflowY: document.documentElement.scrollHeight,
          docH: document.body.scrollHeight,
          title: document.title,
          h1: [...document.querySelectorAll('h1')].map(e => e.textContent.trim()),
          imgs: [...document.querySelectorAll('img')].map(i => ({ src: i.currentSrc || i.src, nw: i.naturalWidth, w: i.getBoundingClientRect().width, alt: i.alt || '' })).filter(i => i.nw === 0),
          brokenImgs: [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src),
          transferKB: Math.round(total / 1024),
          domMs: nav ? Math.round(nav.domContentLoadedEventEnd) : -1,
          resources: res.map(r => ({ name: r.name.replace('https://isfdyt24.vercel.app', ''), kb: Math.round((r.transferSize || 0) / 1024), dur: Math.round(r.duration) })).filter(r => r.kb > 100).sort((a, b) => b.kb - a.kb),
          horizScrollers: [...document.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && !['HTML', 'BODY'].includes(e.tagName)).slice(0, 12).map(e => `${e.tagName}.${(e.className.baseVal !== undefined ? '' : String(e.className).split(' ')[0])} sw=${e.scrollWidth} cw=${e.clientWidth}`),
          emptyImgs: [...document.querySelectorAll('img')].filter(i => !i.alt).length,
          linksHash: [...document.querySelectorAll('a[href="#"]')].length,
        };
      });
      const key = `${vp.name} ${route}`;
      results[key] = { status: resp ? resp.status() : -1, loadMs, ...m, errs, warns, failed, perrs };
      if (resp && resp.status() >= 400) L('P1', `${key}: HTTP ${resp.status()}`);
      errs.forEach(e => L('P0', `${key}: console error: ${e.slice(0, 300)}`));
      perrs.forEach(e => L('P0', `${key}: pageerror: ${e}`));
      failed.forEach(f => L('P0', `${key}: recurso fallido: ${f}`));
      warns.forEach(w => L('P2', `${key}: console warning: ${w.slice(0, 250)}`));
      if (m.overflowX > 1) L('P1', `${key}: overflow horizontal ${m.overflowX}px — elementos: ${JSON.stringify(m.horizScrollers)}`);
      if (m.brokenImgs.length) L('P0', `${key}: imágenes rotas: ${JSON.stringify(m.brokenImgs)}`);
      console.log(`OK ${key} status=${resp && resp.status()} load=${loadMs}ms transfer=${m.transferKB}KB overflowX=${m.overflowX} errs=${errs.length} failed=${failed.length} warns=${warns.length}`);
      // screenshot top + full
      const slug = route.replace(/\//g, '_').replace(/^_+|_+$/g, '') || 'home';
      await page.screenshot({ path: `${OUT}/${vp.name}-${slug}-top.png` });
      await page.screenshot({ path: `${OUT}/${vp.name}-${slug}-full.png`, fullPage: true });
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
  fs.writeFileSync(`${OUT}/log.txt`, log.join('\n'));
  await browser.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
