// Regresión franja superior (28/12/2026, Leo: subtítulo encimado con el
// divisor y BERNAL·QUILMES). Causa: .brand-copy encogía bajo su contenido
// y el subtítulo nowrap desbordaba. Exige, en 25 anchos: cero encimados
// entre logo/título/subtítulo/divisor-dirección/nav/selector, cero
// desborde horizontal del documento y bloque de dirección visible ≥1440.
// Uso: npm run build && node tests/franja-layout.cjs [BASE]
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';
const WIDTHS = [1920,1680,1600,1520,1500,1440,1439,1400,1366,1280,1200,1180,1151,1150,1120,1080,1024,1023,950,900,768,680,500,390,360];
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name, extra); };
(async () => {
  const browser = await chromium.launch();
  for (const w of WIDTHS) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    const r = await page.evaluate(() => {
      const box = (s) => { const el = document.querySelector(s); if (!el) return null;
        const b = el.getBoundingClientRect();
        return { l: b.left, r: b.right, disp: getComputedStyle(el).display }; };
      return { logo: box('.brand-logo'), copy: box('.brand-copy'), small: box('.brand-copy small'),
        place: box('.brand-place'), nav: box('.desktop-nav'), mode: box('.mode-switch--desktop'),
        toggle: box('.menu-toggle'), docSW: document.documentElement.scrollWidth, iw: innerWidth,
        placeText: document.querySelector('.brand-place')?.textContent.replace(/\s+/g, ' ').trim() };
    });
    const vis = (b) => b && b.disp !== 'none' && b.r > b.l;
    check(`${w} sin desborde horizontal`, r.docSW <= r.iw, `${r.docSW}>${r.iw}`);
    check(`${w} logo/título sin encimar`, r.logo.r <= r.copy.l + 0.5);
    if (vis(r.place)) check(`${w} subtítulo/divisor sin encimar`, r.small.r <= r.place.l + 0.5, `${r.small.r}>${r.place.l}`);
    if (vis(r.nav)) check(`${w} marca/nav sin encimar`, (vis(r.place) ? r.place.r : r.copy.r) <= r.nav.l + 0.5);
    if (vis(r.nav) && vis(r.mode)) check(`${w} nav/selector sin encimar`, r.nav.r <= r.mode.l + 0.5);
    if (w >= 1440) check(`${w} dirección visible`, vis(r.place) && r.placeText.includes('Pasaje Crámer 471') && r.placeText.includes('Bernal · Partido de Quilmes'), r.placeText);
    await page.close();
  }
  await browser.close();
  console.log(`franja-layout: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
