// Probe v1.1.0 — reproduce: (A) selección del texto de la barra de anuncio,
// (B) botones .button--light en hover/active/focus. Mide contraste real
// (color computado vs fondo efectivo) y saca capturas.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';
const OUT = '/tmp/v110';
fs.mkdirSync(OUT, { recursive: true });

const lum = (r, g, b) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const l1 = lum(...a), l2 = lum(...b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
const parseRgb = (s) => { const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // ---------- (A) SELECCIÓN ----------
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const sel = await page.evaluate(() => {
    const span = document.querySelector('.announcement span');
    const range = document.createRange();
    range.selectNodeContents(span);
    const s = window.getSelection();
    s.removeAllRanges(); s.addRange(range);
    const cs = getComputedStyle(span, '::selection');
    const normal = getComputedStyle(span);
    const rect = span.getBoundingClientRect();
    return {
      text: span.textContent,
      selectionBg: cs.backgroundColor, selectionColor: cs.color,
      normalColor: normal.color,
      rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
    };
  });
  console.log('SELECCIÓN anuncio:', JSON.stringify(sel, null, 1));
  const ann = await page.$('.announcement');
  await ann.screenshot({ path: OUT + '/selection-anuncio.png' });
  // Selección en fondo claro (párrafo de sección) para comparar
  await page.evaluate(() => {
    const p = document.querySelector('.section-heading p') || document.querySelector('.prose p');
    if (!p) return;
    const range = document.createRange(); range.selectNodeContents(p);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(range);
  });
  const sh = await page.$('.section-heading');
  if (sh) await sh.screenshot({ path: OUT + '/selection-claro.png' });

  // ---------- (B) BOTONES ----------
  const cases = [
    { url: '/', sel: '.hero-actions .button--light', name: 'hero Ver carreras (fondo oscuro)' },
    { url: '/novedades/', sel: '.news-quick', name: 'novedades Vista rápida (fondo claro)' },
    { url: '/calendario/', sel: '.calendar-nav', name: 'calendario Anterior/Siguiente (fondo claro)' },
    { url: '/carreras/', sel: '[data-compare-clear]', name: 'comparador Limpiar (fondo claro)' },
    { url: '/carreras/analisis-de-sistemas/', sel: '.plan-download .button--light, a.button--light', name: 'ficha botón light (fondo claro)' },
  ];
  for (const c of cases) {
    await page.goto(BASE + c.url, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const el = await page.$(c.sel);
    if (!el) { console.log(`BOTÓN ${c.name}: NO ENCONTRADO (${c.sel})`); continue; }
    await el.scrollIntoViewIfNeeded();
    for (const state of ['normal', 'hover', 'active', 'focus']) {
      if (state === 'hover') await el.hover();
      if (state === 'active') await page.mouse.move(0, 0).then(() => el.hover()).then(() => page.mouse.down());
      if (state === 'focus') await el.focus();
      const m = await page.evaluate((node) => {
        const cs = getComputedStyle(node);
        // fondo efectivo: primer ancestro con background-color no transparente
        let n = node, bg = null;
        while (n && n !== document.documentElement) {
          const b = getComputedStyle(n).backgroundColor;
          const mm = b.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (mm && +mm[4] !== 0) { bg = b; break; }
          n = n.parentElement;
        }
        return { color: cs.color, bg: bg || 'rgb(255, 255, 255)', bgImage: getComputedStyle(node).backgroundImage.slice(0, 60) };
      }, el);
      if (state === 'active') await page.mouse.up();
      const fg = parseRgb(m.color), bgc = parseRgb(m.bg);
      const r = fg && bgc ? ratio(fg.slice(0, 3), bgc.slice(0, 3)) : null;
      console.log(`BOTÓN ${c.name} [${state}]: color=${m.color} fondo=${m.bg} contraste=${r ? r.toFixed(2) + ':1' : '?'} ${r && r < 4.5 ? '<< FALLA AA' : ''}`);
    }
  }
  await browser.close();
  console.log('PROBE-OK');
})().catch((e) => { console.error('PROBE-FAIL', e); process.exit(1); });
