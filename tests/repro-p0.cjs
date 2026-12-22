// Repro P0: navegar home -> ficha Sistemas (ClientRouter) y probar pestañas.
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'https://isfdyt24.vercel.app';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE-ERR:', m.text()); });
  page.on('pageerror', (e) => console.log('PAGE-ERR:', e.message));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Navegar por clic como un usuario (ClientRouter intercepta el <a>)
  await page.click('a[href="/carreras/analisis-de-sistemas/"] >> nth=0');
  await page.waitForTimeout(1200);
  console.log('URL tras clic:', page.url());
  const tabs = await page.$$eval('[data-tab]', (els) => els.map((e) => ({ t: e.dataset.tab, sel: e.getAttribute('aria-selected') })));
  console.log('TABS:', JSON.stringify(tabs));
  const panelsBefore = await page.$$eval('[data-panel]', (els) => els.map((e) => ({ p: e.dataset.panel, hidden: e.hidden })));
  console.log('PANELES antes:', JSON.stringify(panelsBefore));
  await page.click('[data-tab="2"]');
  await page.waitForTimeout(500);
  const panelsAfter = await page.$$eval('[data-panel]', (els) => els.map((e) => ({ p: e.dataset.panel, hidden: e.hidden })));
  console.log('PANELES tras clic Segundo año:', JSON.stringify(panelsAfter));
  const sel2 = await page.getAttribute('[data-tab="2"]', 'aria-selected');
  console.log('aria-selected tab2:', sel2);
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
