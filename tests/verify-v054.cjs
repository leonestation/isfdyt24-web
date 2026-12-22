// Verificación v0.5.4 con clics reales: navegación home->ficha (P0),
// filtro, pestañas, calendario, mapa, menú, citas, countdown, overflow 390.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/v054';
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.argv[2] || 'http://127.0.0.1:4321';
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); ok ? pass++ : fail++; };

(async () => {
  const browser = await chromium.launch();
  // ---------- DESKTOP 1440 ----------
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', (e) => console.log('PAGE-ERR:', e.message));
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  check('footer con versión', (await page.textContent('footer')).includes('v0.5.4'));
  check('video hero con controles', await page.getAttribute('[data-hero-video]', 'controls') !== null);
  check('countdown estado separado', (await page.textContent('[data-countdown-status]') || '').includes('Inscripción'));
  check('stat 1968 estático sin countup', (await page.$('[data-countup="1968"]')) === null);
  const q0 = await page.textContent('[data-quote="0"] blockquote p');
  await page.click('[data-quotes-next]');
  await page.waitForTimeout(700);
  const q1 = await page.textContent('[data-quote="1"] blockquote p');
  check('citas: siguiente cambia', q0 !== q1, `${(q0 || '').slice(0, 30)} -> ${(q1 || '').slice(0, 30)}`);
  await page.click('[data-quotes-pause]');
  check('citas: pausa aria-pressed=true', (await page.getAttribute('[data-quotes-pause]', 'aria-pressed')) === 'true');
  // Menú: abrir y cerrar con segundo clic
  await page.click('.nav-group >> nth=1 >> [data-nav-trigger]');
  await page.waitForTimeout(300);
  const open1 = await page.getAttribute('.nav-group >> nth=1 >> [data-nav-trigger]', 'aria-expanded');
  const vis1 = await page.isVisible('.nav-group >> nth=1 >> .nav-group-panel');
  await page.click('.nav-group >> nth=1 >> [data-nav-trigger]');
  await page.waitForTimeout(300);
  const open2 = await page.getAttribute('.nav-group >> nth=1 >> [data-nav-trigger]', 'aria-expanded');
  const vis2 = await page.isVisible('.nav-group >> nth=1 >> .nav-group-panel');
  check('menú: abre con clic', open1 === 'true' && vis1, `aria=${open1} visible=${vis1}`);
  check('menú: cierra con segundo clic', open2 === 'false' && !vis2, `aria=${open2} visible=${vis2}`);
  // P0: navegar por clic a la ficha de Sistemas y probar pestañas
  await page.click('.career-card >> nth=7 >> a');
  await page.waitForTimeout(1200);
  check('navegación home->ficha (URL)', page.url().includes('/carreras/analisis-de-sistemas/'), page.url());
  const p0 = await page.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('P0: al llegar por navegación solo año 1 visible', JSON.stringify(p0) === '[false,true,true]', JSON.stringify(p0));
  await page.click('[data-tab="2"]');
  await page.waitForTimeout(400);
  const p1 = await page.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('P0: clic Segundo año cambia panel', JSON.stringify(p1) === '[true,false,true]', JSON.stringify(p1));
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400);
  const p2 = await page.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('P0: flecha derecha -> Tercer año', JSON.stringify(p2) === '[true,true,false]', JSON.stringify(p2));
  // Ficha Inicial: carga horaria redactada
  await page.goto(BASE + '/carreras/educacion-inicial/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const fact = await page.textContent('.fact-grid');
  check('ficha Inicial: carga horaria redactada', (fact || '').includes('no publica cargas por unidad') && !(fact || '').includes('No publicada en el diseño'));
  // Carreras: filtro y buscador
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-filter="tecnica"]');
  await page.waitForTimeout(300);
  const visCards = await page.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).length);
  const countTxt = await page.textContent('[data-finder-count]');
  check('filtro técnica = 1 tarjeta', visCards === 1 && (countTxt || '').includes('1 carrera'), `${visCards} visibles, "${countTxt}"`);
  await page.click('[data-filter="all"]');
  await page.fill('[data-career-search]', 'sistemas');
  await page.waitForTimeout(300);
  const visSearch = await page.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).length);
  check('buscador sistemas = 1 tarjeta', visSearch === 1, `${visSearch} visibles`);
  // Calendario: diciembre sin mes completo
  await page.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-calendar-next]'); // diciembre
  await page.waitForTimeout(400);
  const decEvents = await page.$$eval('.cal-day--event', (els) => els.map((e) => e.textContent.trim()));
  check('calendario diciembre: solo 30 y 31 marcados', JSON.stringify(decEvents) === '["30","31"]', JSON.stringify(decEvents));
  const calH = await page.$$eval('.cal-day', (els) => els.length ? Math.max(...els.map((e) => e.getBoundingClientRect().height)) : 0);
  check('calendario: celdas compactas (<130px)', calH < 130, `${Math.round(calH)}px`);
  // Contacto: pin del mapa
  await page.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-map-pin]');
  await page.waitForTimeout(400);
  const popVisible = await page.isVisible('[data-map-popup]');
  const popTxt = await page.textContent('[data-map-popup]');
  check('mapa: pin abre globo con dirección', popVisible && (popTxt || '').includes('Crámer 471'), (popTxt || '').slice(0, 60));
  // Instituto: logo a tamaño real
  await page.goto(BASE + '/instituto/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const logoBox = await page.$eval('.logo-frame img', (el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  check('logo instituto a 99px', logoBox.w === 99 && logoBox.h === 99, `${logoBox.w}x${logoBox.h}`);
  const regTxt = await page.textContent('.info-grid');
  const genericCount = ((regTxt || '').match(/Acompaña la cursada/g) || []).length;
  check('regentes sin texto genérico repetido', genericCount === 0, `${genericCount} repeticiones`);
  check('autoridades: fuente con enlace visible', (await page.$eval('.section-heading a', (el) => getComputedStyle(el).textDecorationLine)) === 'underline');
  await page.close();

  // ---------- MÓVIL 390 ----------
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.on('pageerror', (e) => console.log('MOBILE PAGE-ERR:', e.message));
  const shots = [['/', 'home'], ['/carreras/', 'carreras'], ['/carreras/analisis-de-sistemas/', 'ficha-sistemas'], ['/calendario/', 'calendario'], ['/contacto/', 'contacto'], ['/instituto/', 'instituto'], ['/ingresantes/', 'ingresantes']];
  for (const [path, name] of shots) {
    await m.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await m.waitForTimeout(1200);
    const overflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`móvil 390 ${name}: sin desborde horizontal`, overflow <= 1, `overflow=${overflow}px`);
    await m.screenshot({ path: `${OUT}/m-${name}.png`, fullPage: true });
  }
  // móvil: filtro + pestañas por toque
  await m.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await m.waitForTimeout(800);
  await m.tap('[data-filter="tecnica"]');
  await m.waitForTimeout(300);
  const mVis = await m.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).length);
  check('móvil 390: filtro técnica = 1', mVis === 1, `${mVis} visibles`);
  await m.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await m.waitForTimeout(800);
  await m.tap('.career-card >> nth=7 >> a');
  await m.waitForTimeout(1200);
  await m.tap('[data-tab="2"]');
  await m.waitForTimeout(400);
  const mPanels = await m.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('móvil 390: pestañas por toque tras navegación', JSON.stringify(mPanels) === '[true,false,true]', JSON.stringify(mPanels));
  await m.screenshot({ path: `${OUT}/m-ficha-tab2.png`, fullPage: false });
  await m.close();
  await browser.close();
  console.log(`\nTOTAL: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
