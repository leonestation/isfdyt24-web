// Repro FOUC v0.6.1 — navegación real con red lenta (Slow 4G) y caché fría.
// Muestrea el estilo computado del body durante 6 s tras cada navegación:
// ¿se ve HTML sin CSS (fondo != paper #f7f8fa) antes de que apliquen estilos?
// Uso: BASE=http://127.0.0.1:4321 node tests/fouc-repro.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/fouc';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:4321';
const PAPER = 'rgb(247, 248, 250)';

async function watch(page, label, ms = 6000) {
  const samples = [];
  const t0 = Date.now();
  const poll = setInterval(async () => {
    try {
      const s = await page.evaluate(() => {
        const cs = getComputedStyle(document.body);
        return { bg: cs.backgroundColor, sheets: document.styleSheets.length, h1: getComputedStyle(document.querySelector('h1') || document.body).fontSize };
      });
      samples.push({ t: Date.now() - t0, ...s });
    } catch { /* contexto destruido durante navegación */ }
  }, 60);
  await page.waitForTimeout(ms);
  clearInterval(poll);
  const unstyled = samples.filter((s) => s.bg !== PAPER);
  const firstStyled = samples.find((s) => s.bg === PAPER);
  console.log(`  ${label}: muestras=${samples.length} sinEstilos=${unstyled.length} primerEstilado=${firstStyled ? firstStyled.t + 'ms' : 'NUNCA'}`);
  if (unstyled.length) console.log(`    primer frame sin estilos t=${unstyled[0].t}ms bg=${unstyled[0].bg} sheets=${unstyled[0].sheets} | último t=${unstyled[unstyled.length - 1].t}ms`);
  return { unstyled: unstyled.length, firstStyled: firstStyled ? firstStyled.t : null };
}

(async () => {
  const browser = await chromium.launch();
  // A: móvil 390px, Slow 4G, caché fría
  console.log('### A: móvil 390px, Slow 4G, caché fría');
  let ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 });
  const nav = page.goto(BASE + '/', { waitUntil: 'commit' });
  const a = await watch(page, 'home');
  await nav.catch(() => {});
  await page.screenshot({ path: `${OUT}/a-home.png` });
  // navegar por clics reales (si la página llegó a pintar)
  try {
    await page.click('main a[href="/carreras/"]', { timeout: 10000 });
    const b = await watch(page, 'carreras por clic');
    await page.click('main a[href="/carreras/analisis-de-sistemas/"]', { timeout: 10000 });
    const c = await watch(page, 'ficha por clic');
    // En la ficha no hay enlace visible a /calendario/ en móvil (solo en el
    // menú, cerrado): se navega directo, igual se mide la primera pintura.
    const navCal = page.goto(BASE + '/calendario/', { waitUntil: 'commit' });
    const d = await watch(page, 'calendario directo');
    await navCal.catch(() => {});
    console.log(`  RESUMEN A: home=${a.unstyled} carreras=${b.unstyled} ficha=${c.unstyled} calendario=${d.unstyled} frames sin estilos`);
  } catch (e) { console.log('  navegación por clic FALLÓ:', e.message.split('\n')[0]); }
  await ctx.close();

  // B: desktop, red normal, tiempos de recursos
  console.log('### B: desktop, red normal — recursos');
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });
  console.log(`  load total: ${Date.now() - t0}ms`);
  const perf = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('_assets') || e.name.includes('fonts') || e.name.includes('gstatic')).map((e) => ({ name: e.name.split('/').pop().slice(0, 70), dur: Math.round(e.duration), size: e.transferSize })));
  console.log('  recursos:', JSON.stringify(perf));
  await ctx.close();
  await browser.close();
  console.log('Listo. Capturas en /tmp/fouc/');
})();
