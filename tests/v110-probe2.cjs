// Probe: estados reales de 3 botones problemáticos (run 4).
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const dump = async (el, tag) => {
    const m = await page.evaluate((node) => {
      const cs = getComputedStyle(node);
      return { color: cs.color, bg: cs.backgroundColor, transition: cs.transitionProperty + ' ' + cs.transitionDuration };
    }, el);
    console.log(tag, JSON.stringify(m), 'active=', await page.evaluate(() => document.activeElement?.tagName + '.' + document.activeElement?.className));
  };
  // 1) hero Ver carreras
  await page.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  let el = await page.$('.hero-actions .button--light');
  await dump(el, 'hero normal  ');
  await el.hover(); await page.waitForTimeout(450); await dump(el, 'hero hover   ');
  await page.mouse.down(); await page.waitForTimeout(450); await dump(el, 'hero active  ');
  await page.mouse.move(10, 10); await page.mouse.up(); await page.waitForTimeout(200);
  // 2) novedades Vista rápida (hover) — abrir modal no, solo hover
  await page.goto('http://127.0.0.1:4321/novedades/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  el = await page.$('.news-card-actions .button--light, .news-actions .button--light, button.button--light');
  if (el) { await el.scrollIntoViewIfNeeded(); await dump(el, 'noved hover-0'); await el.hover(); await page.waitForTimeout(450); await dump(el, 'noved hover-1'); }
  else console.log('novedades: sin botón .button--light');
  // 3) comparador Limpiar
  await page.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  // seleccionar una carrera para que aparezca Limpiar
  const chip = await page.$('.filter-chip[data-area="tecnica"], [data-compare]');
  const cmp = await page.$('[data-comparator-clear], .comparator-clear, .compare-clear');
  console.log('comparador clear selector found:', !!cmp);
  const info = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter(b => /limpiar/i.test(b.textContent || ''));
    return btns.map(b => ({ cls: b.className, text: b.textContent.trim(), section: b.closest('section')?.className || '' }));
  });
  console.log('botones Limpiar:', JSON.stringify(info));
  if (info.length) {
    el = await page.$('button:has-text("Limpiar")');
    if (el) { await el.scrollIntoViewIfNeeded(); await dump(el, 'limpiar normal'); }
  }
  await browser.close();
})().catch(e => { console.error('PROBE ERROR', e.message); process.exit(1); });
