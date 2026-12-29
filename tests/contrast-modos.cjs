// Matriz de contraste AA — modos Mañana(dia)/Tarde/Noche, desktop 1440 y
// móvil 390, con interacción real (hover, click mantenido :active, foco,
// selección real de texto, click en calendario/chips/tabs/comparador).
// Fondo efectivo compuesto por capas; en degradados, la peor parada.
// Uso: node tests/contrast-modos.cjs [BASE]  → imprime JSON + resumen.
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';

// [etiqueta, ruta, selector, mínimo, acción, soloDesktop]
const SPECS = [
  ['anuncio', '/', '.announcement, .topbar, [class*=announce]', 4.5],
  ['header marca', '/', '.brand-copy strong', 4.5],
  ['nav enlace', '/', '.main-nav a, .site-nav a, nav a', 4.5, 'hover', true],
  ['selector modo inactivo', '/', '.mode-switch--desktop [data-mode-set="tarde"]', 4.5, null, true],
  ['selector modo activo', '/', '.mode-switch--desktop [data-mode-set][aria-checked="true"]', 4.5, null, true],
  ['hero h1', '/', '.hero h1', 3],
  ['hero lead', '/', '.hero-lead', 4.5],
  ['eyebrow', '/', '.hero .eyebrow', 4.5],
  ['botón primario', '/', '.hero .button--primary, .hero .button', 4.5],
  ['botón primario hover', '/', '.hero .button--primary, .hero .button', 4.5, 'hover'],
  ['botón primario :active (click)', '/', '.hero .button--primary, .hero .button', 4.5, 'active'],
  ['botón outline', '/', '.hero .button--outline', 4.5],
  ['botón outline hover', '/', '.hero .button--outline', 4.5, 'hover'],
  ['countdown etiqueta', '/', '.countdown-label', 4.5],
  ['countdown dígito', '/', '.countdown-digits strong', 4.5],
  ['buscador input', '/', '.finder-search input', 4.5],
  ['chip filtro', '/', '.filter-chip:not([aria-pressed="true"])', 4.5],
  ['chip filtro hover', '/', '.filter-chip:not([aria-pressed="true"])', 4.5, 'hover'],
  ['chip filtro seleccionado', '/', '.filter-chip[aria-pressed="true"]', 4.5],
  ['tarjeta área', '/', '.career-area', 4.5],
  ['tarjeta nombre', '/', '.career-name', 4.5],
  ['tarjeta descripción', '/', '.career-card-desc', 4.5],
  ['tarjeta enlace', '/', '.career-card .text-link', 4.5, 'hover'],
  ['stats número', '/', '.stat strong, .stats-strip strong', 3],
  ['stats etiqueta', '/', '.stat span, .stats-strip .stat-label', 4.5],
  ['tile mosaico', '/', '.mosaic-tile:not(.mosaic-tile--primary) .mosaic-tile-label', 4.5],
  ['tile primario', '/', '.mosaic-tile--primary .mosaic-tile-label', 4.5],
  ['tile primario hover', '/', '.mosaic-tile--primary .mosaic-tile-label', 4.5, 'hover'],
  ['cita Houssay', '/', '.quote-band blockquote, blockquote', 3],
  ['calendario tarjeta fecha', '/', '.calendar-list strong', 4.5],
  ['calendario tarjeta texto', '/', '.calendar-list span', 4.5],
  ['novedad fecha', '/', '.news-thumb', 4.5],
  ['novedad título', '/', '.news-card h2', 4.5],
  ['CTA inscripción título', '/', '.enrollment-cta h2', 3],
  ['CTA inscripción texto', '/', '.enrollment-cta p', 4.5],
  ['CTA inscripción botón', '/', '.enrollment-cta .button', 4.5],
  ['CTA inscripción botón hover', '/', '.enrollment-cta .button', 4.5, 'hover'],
  ['CTA inscripción botón :active', '/', '.enrollment-cta .button', 4.5, 'active'],
  ['footer enlace', '/', '.site-footer a', 4.5],
  ['footer enlace hover', '/', '.site-footer .footer-grid a', 4.5, 'hover'],
  ['footer inferior', '/', '.footer-bottom', 4.5],
  ['ficha h1', '/carreras/ciencia-de-datos-e-ia/', 'h1', 3],
  ['ficha fact dt', '/carreras/ciencia-de-datos-e-ia/', '.fact dt, .career-facts dt, dt', 4.5],
  ['ficha fact dd', '/carreras/ciencia-de-datos-e-ia/', '.fact dd, .career-facts dd, dd', 4.5],
  ['tab plan', '/carreras/ciencia-de-datos-e-ia/', '[role="tab"]:not([aria-selected="true"])', 4.5],
  ['tab plan seleccionado', '/carreras/ciencia-de-datos-e-ia/', '[role="tab"][aria-selected="true"]', 4.5],
  ['plan materia', '/carreras/ciencia-de-datos-e-ia/', '.plan-list li, .plan-year li', 4.5],
  ['plan horas', '/carreras/ciencia-de-datos-e-ia/', '.plan-list li strong, .plan-year li strong', 4.5],
  ['aviso importante', '/ingresantes/', '.notice, .alert, [class*=notice]', 4.5],
  ['checklist ítem', '/ingresantes/', '.checklist-item', 4.5],
  ['faq summary', '/ingresantes/', '.faq summary', 4.5],
  ['faq summary hover', '/ingresantes/', '.faq summary', 4.5, 'hover'],
  ['calendario mes', '/calendario/', '.calendar-month', 3],
  ['calendario weekday', '/calendario/', '.calendar-weekday, .cal-weekday, .calendar-grid [class*=week]', 4.5],
  ['calendario día', '/calendario/', '.cal-day:not(.cal-day--selected):not([disabled])', 4.5],
  ['tabla hito encabezado', '/calendario/', '.milestone-table thead th, table thead th', 4.5],
  ['tabla hito celda', '/calendario/', '.milestone-table tbody td, table tbody td', 4.5],
  ['contacto tarjeta enlace', '/contacto/', '.info-card a', 4.5],
  ['breadcrumb', '/carreras/', '.breadcrumb, [class*=breadcrumb]', 4.5],
];

const MEASURE = (sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const parse = (s) => { const m = String(s || '').match(/rgba?\(([^)]+)\)/); return m ? m[1].split(',').map(Number) : null; };
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const cs = getComputedStyle(el);
  const fg = parse(cs.color).slice(0, 3);
  // Fondo efectivo: subir capas componiendo alfa; degradado = peor parada.
  let layers = [];
  let node = el;
  while (node && node !== document.documentElement) {
    const s = getComputedStyle(node);
    const stops = [...String(s.backgroundImage || '').matchAll(/rgba?\([^)]+\)/g)].map((m) => parse(m[0])).filter(Boolean);
    const bg = parse(s.backgroundColor);
    if (stops.length) layers.push({ stops });
    // El color de fondo va DEBAJO de la imagen (textura/resplandores del
    // body): si es opaco, es la base real; ignorarlo componía sobre blanco.
    if (bg && (bg.length < 4 || bg[3] > 0)) layers.push({ color: bg });
    const top = layers[layers.length - 1];
    if (top && ((top.color && (top.color.length < 4 || top.color[3] >= 0.999)) || (top.stops && top.stops.every((p) => p.length < 4 || p[3] >= 0.999)))) break;
    node = node.parentElement;
  }
  // Componer de abajo hacia arriba; para degradados probar cada parada.
  const compose = (list) => {
    let base = [255, 255, 255];
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; const a = p.length === 4 ? p[3] : 1;
      base = [0, 1, 2].map((k) => Math.round(p[k] * a + base[k] * (1 - a)));
    }
    return base;
  };
  let candidates = [[]];
  for (const layer of layers) {
    const opts = layer.stops ? layer.stops : [layer.color];
    candidates = candidates.flatMap((c) => opts.map((o) => [...c, o]));
    if (candidates.length > 64) candidates = candidates.slice(0, 64);
  }
  const ratios = candidates.map((c) => ratio(fg, compose(c)));
  return { ratio: Math.min(...ratios), color: cs.color };
};

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const mode of ['dia', 'tarde', 'noche']) {
    for (const [view, vp] of [['desktop', { width: 1440, height: 900 }], ['movil', { width: 390, height: 844 }]]) {
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.addInitScript((m) => { try { localStorage.setItem('isfdyt24-mode', m); } catch (e) {} }, mode);
      const page = await ctx.newPage();
      let currentPath = null;
      for (const [label, path, sel, min, action, desktopOnly] of SPECS) {
        if (desktopOnly && view !== 'desktop') continue;
        if (path !== currentPath) { await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(450); currentPath = path; }
        try {
          const loc = page.locator(sel).first();
          if (await loc.count() === 0) { results.push({ mode, view, label, ratio: null, min, missing: true }); continue; }
          await loc.scrollIntoViewIfNeeded().catch(() => {});
          await page.waitForTimeout(120);
          if (action === 'hover') { await loc.hover({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(380); }
          if (action === 'active') {
            const box = await loc.boundingBox();
            if (box) { await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(380); }
          }
          const m = await page.evaluate(MEASURE, sel);
          if (action === 'active') { await page.mouse.move(5, 5); await page.mouse.up().catch(() => {}); }
          if (action === 'hover' || action === 'active') await page.mouse.move(5, 5);
          results.push({ mode, view, label, ratio: m ? +m.ratio.toFixed(2) : null, min, color: m?.color });
        } catch (e) {
          results.push({ mode, view, label, ratio: null, min, error: String(e).slice(0, 120) });
        }
      }
      // Selección real de texto
      await page.goto(BASE + '/', { waitUntil: 'load' }); await page.waitForTimeout(450);
      const sel = await page.evaluate(() => {
        const el = document.querySelector('.hero-lead');
        const range = document.createRange(); range.selectNodeContents(el);
        const s = getSelection(); s.removeAllRanges(); s.addRange(range);
        const cs = getComputedStyle(el, '::selection');
        return { bg: cs.backgroundColor, color: cs.color };
      });
      const parse = (s) => s.match(/rgba?\(([^)]+)\)/)[1].split(',').map(Number).slice(0, 3);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const r = (Math.max(lum(parse(sel.bg)), lum(parse(sel.color))) + 0.05) / (Math.min(lum(parse(sel.bg)), lum(parse(sel.color))) + 0.05);
      results.push({ mode, view, label: '::selection (selección real)', ratio: +r.toFixed(2), min: 4.5 });
      // Calendario: click en día marcado → seleccionado
      await page.goto(BASE + '/calendario/', { waitUntil: 'load' }); await page.waitForTimeout(450);
      const day = page.locator('.cal-day--event').first();
      if (await day.count()) {
        await day.scrollIntoViewIfNeeded().catch(() => {});
        await page.waitForTimeout(300);
        await day.click({ timeout: 3000 }).catch(async () => { await day.evaluate((el) => el.click()); });
        await page.waitForTimeout(400);
        const m = await page.evaluate(MEASURE, '.cal-day--selected, .cal-day[aria-pressed="true"]');
        results.push({ mode, view, label: 'calendario día seleccionado (click)', ratio: m ? +m.ratio.toFixed(2) : null, min: 4.5 });
      }
      // Comparador: marcar una carrera y medir la barra
      await page.goto(BASE + '/carreras/', { waitUntil: 'load' }); await page.waitForTimeout(450);
      const chk = page.locator('.compare-toggle input, input[data-compare]').first();
      if (await chk.count()) {
        await chk.scrollIntoViewIfNeeded().catch(() => {});
        await chk.check({ timeout: 3000 }).catch(() => chk.click().catch(() => {}));
        await page.waitForTimeout(500);
        for (const [label, sel2, act] of [
          ['comparador barra texto', '.compare-bar', null],
          ['comparador botón', '.compare-bar .button:not(.button--light)', null],
          ['comparador botón hover', '.compare-bar .button:not(.button--light)', 'hover'],
          ['comparador botón light', '.compare-bar .button--light', null],
          ['comparador botón light hover', '.compare-bar .button--light', 'hover'],
        ]) {
          const loc = page.locator(sel2).first();
          if (await loc.count() === 0) { results.push({ mode, view, label, ratio: null, min: 4.5, missing: true }); continue; }
          if (act === 'hover') { await loc.hover({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(380); }
          const m = await page.evaluate(MEASURE, sel2);
          results.push({ mode, view, label, ratio: m ? +m.ratio.toFixed(2) : null, min: 4.5 });
          await page.mouse.move(5, 5);
        }
      }
      await ctx.close();
    }
  }
  await browser.close();
  const fails = results.filter((x) => x.ratio === null || x.ratio < x.min);
  console.log(JSON.stringify({ total: results.length, pass: results.length - fails.length, fail: fails.length, fails, results }, null, 1));
  process.exit(fails.length ? 1 : 0);
})();
