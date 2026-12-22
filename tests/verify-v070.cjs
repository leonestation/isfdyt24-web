// Verificación v0.7.0 con clics reales: navegación home->ficha (P0),
// filtro, pestañas, calendario, mapa, menú, citas, countdown, overflow 390.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/v070';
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
  check('footer con versión', (await page.textContent('footer')).includes('v0.7.0'));
  check('video hero SIN controles (automático)', await page.getAttribute('[data-hero-video]', 'controls') === null);
  const heroSrcs = await page.getAttribute('[data-hero-video]', 'data-hero-sources');
  check('video hero: 3 tomas 4K en rotación', (heroSrcs || '').split('|').length === 3 && heroSrcs.includes('hero-4k-3.mp4'), heroSrcs || '');
  await page.evaluate(() => { const v = document.querySelector('[data-hero-video]'); v.dispatchEvent(new Event('ended')); });
  await page.waitForTimeout(1000);
  const src2 = await page.$eval('[data-hero-video]', (v) => v.currentSrc || v.src);
  check('video hero: al terminar pasa a la toma 2', src2.includes('hero-4k-2.mp4'), src2);
  const heroH = await page.$eval('.hero--light', (el) => el.getBoundingClientRect().height);
  check('hero a pantalla completa (>=90vh)', heroH >= 810, `${Math.round(heroH)}px`);
  const bentoCols = await page.$eval('.careers-section .career-cards', (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  check('carreras home: bento de 4 columnas', bentoCols === 4, `${bentoCols} columnas`);
  const bentoSpan = await page.$eval('.careers-section .career-card >> nth=0', (el) => getComputedStyle(el).gridColumnStart);
  const bentoW = await page.$$eval('.careers-section .career-card', (els) => els.slice(0, 3).map((e) => Math.round(e.getBoundingClientRect().width)));
  check('bento: primera tarjeta ancha (span 2)', bentoSpan.includes('span 2') && bentoW[0] > bentoW[2] * 1.5, `${bentoSpan} anchos=${JSON.stringify(bentoW)}`);
  check('bento: baldosa de orientación presente', (await page.$('.career-cta-tile')) !== null);
  check('countdown estado separado', (await page.textContent('[data-countdown-status]') || '').includes('Inscripción'));
  check('stat 1968 estático sin countup', (await page.$('[data-countup="1968"]')) === null);
  check('citas: SIN controles (ni prev/pausa/next ni puntos)', (await page.$$('[data-quotes-prev], [data-quotes-next], [data-quotes-pause], [data-quotes-dot]')).length === 0);
  const q0 = await page.textContent('[data-quote="0"] blockquote p');
  await page.waitForTimeout(9500);
  const q1vis = await page.$eval('[data-quote="1"]', (el) => !el.hidden);
  const q1 = await page.textContent('[data-quote="1"] blockquote p');
  check('citas: rotan SOLAS cada 8 s', q1vis && q0 !== q1, `${(q0 || '').slice(0, 30)} -> ${(q1 || '').slice(0, 30)}`);
  // v0.6.x — hero generativo + reveal por palabras + flip del contador
  const canvas = await page.$('[data-hero-canvas]');
  check('hero: canvas generativo presente', canvas !== null);
  const canvasDrawn = await page.evaluate(() => { const c = document.querySelector('[data-hero-canvas]'); return c ? c.toDataURL().length > 1000 : false; });
  check('hero: canvas dibujado (no vacío)', canvasDrawn);
  const wCount = await page.$$eval('.hero h1 .w-reveal', (els) => els.length);
  const hRevealed = await page.$eval('.hero h1', (el) => el.classList.contains('is-revealed'));
  check('hero: H1 con reveal por palabras', wCount >= 8 && hRevealed, `${wCount} palabras, revealed=${hRevealed}`);
  await page.waitForTimeout(1300);
  const flip = await page.$eval('[data-countdown-secs]', (el) => el.classList.contains('is-flip'));
  check('countdown: flip al cambiar el dígito', flip);
  // v0.6.x — menú píldora flotante
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(400);
  const pill = await page.$eval('[data-header]', (el) => el.classList.contains('is-pill'));
  check('header: píldora flotante al scrollear', pill);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const pillOff = await page.$eval('[data-header]', (el) => !el.classList.contains('is-pill'));
  check('header: píldora se quita arriba', pillOff);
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
  // v0.7.0 — PDFs oficiales: 9 archivos 200 + botón de descarga en ficha y lista
  const pdfs = ['plan-inicial-res-4154-07.pdf', 'plan-primaria-res-4157-07.pdf', 'plan-matematica-res-5882-25.pdf', 'plan-ingles-res-1860-17.pdf', 'plan-ingles-res-1860-17-anexo-caja-curricular.pdf', 'plan-biologia-res-3605-22.pdf', 'plan-fisica-res-3607-22.pdf', 'plan-quimica-res-3610-22.pdf', 'plan-sistemas-res-6790-19.pdf'];
  let pdfOk = 0;
  for (const f of pdfs) { const r = await page.request.get(BASE + '/assets/planes/' + f); if (r.status() === 200) pdfOk += 1; }
  check('PDFs oficiales: 9/9 en 200', pdfOk === 9, `${pdfOk}/9`);
  const dlHref = await page.getAttribute('.plan-download a.button', 'href');
  check('ficha: botón Descargar plan oficial (PDF)', (dlHref || '').includes('/assets/planes/plan-inicial-res-4154-07.pdf'), dlHref || '');
  // Carreras: filtro y buscador
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-filter="tecnica"]');
  await page.waitForTimeout(300);
  const pdfLinks = await page.$$eval('.career-card-pdf', (els) => els.map((e) => e.getAttribute('href')));
  check('carreras: 8 tarjetas con link al PDF oficial', pdfLinks.length === 8 && pdfLinks.every((h) => (h || '').startsWith('/assets/planes/plan-')), JSON.stringify(pdfLinks));
  const visCards = await page.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).length);
  const countTxt = await page.textContent('[data-finder-count]');
  check('filtro técnica = 1 tarjeta', visCards === 1 && (countTxt || '').includes('1 carrera'), `${visCards} visibles, "${countTxt}"`);
  await page.click('[data-filter="all"]');
  await page.fill('[data-career-search]', 'sistemas');
  await page.waitForTimeout(300);
  const visSearch = await page.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).length);
  check('buscador sistemas = 1 tarjeta', visSearch === 1, `${visSearch} visibles`);
  // v0.6.x — tilt en tarjetas + stagger al filtrar
  await page.fill('[data-career-search]', '');
  await page.click('[data-filter="all"]');
  await page.waitForTimeout(300);
  await page.hover('.career-card >> nth=0');
  await page.waitForTimeout(300);
  const tilt = await page.$eval('.career-card >> nth=0', (el) => el.style.transform);
  check('tarjetas: tilt al hover', tilt.includes('rotate'), tilt);
  await page.click('[data-filter="tecnica"]');
  await page.waitForTimeout(500);
  const stagger = await page.$$eval('[data-area]', (els) => els.filter((e) => !e.hidden).every((e) => e.classList.contains('card-enter')));
  check('filtro: entrada escalonada (card-enter)', stagger);
  // Calendario: diciembre sin mes completo (navegar hasta Diciembre 2026,
  // sin asumir el mes actual: la suite corre en cualquier fecha).
  await page.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  let calLabel = await page.textContent('[data-calendar-month]');
  let calGuard = 0;
  while (!(calLabel || '').includes('Diciembre 2026') && calGuard < 6) {
    if ((calLabel || '').includes('Noviembre')) await page.click('[data-calendar-next]');
    else await page.click('[data-calendar-prev]');
    await page.waitForTimeout(300);
    calLabel = await page.textContent('[data-calendar-month]');
    calGuard += 1;
  }
  const decEvents = await page.$$eval('.cal-day--event', (els) => els.map((e) => e.textContent.trim()));
  check('calendario diciembre: solo 30 y 31 marcados', JSON.stringify(decEvents) === '["30","31"]', JSON.stringify(decEvents));
  const calH = await page.$$eval('.cal-day', (els) => els.length ? Math.max(...els.map((e) => e.getBoundingClientRect().height)) : 0);
  check('calendario: celdas compactas (<130px)', calH < 130, `${Math.round(calH)}px`);
  // v0.6.x — timeline, dots de citas, novedades misma altura, CTA shine
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await page.evaluate(() => document.querySelector('[data-timeline]').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(2600);
  const tlVis = await page.$$eval('.timeline-item', (els) => els.filter((e) => e.classList.contains('is-visible')).length);
  const fillH = await page.$eval('[data-timeline-fill]', (el) => parseFloat(el.style.height) || 0);
  check('timeline: hitos visibles uno por uno', tlVis >= 1, `${tlVis}/3 visibles`);
  check('timeline: línea de progreso > 0%', fillH > 0, `fill=${fillH}%`);
  const newsH = await page.$$eval('.news-card', (els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  check('novedades: misma altura', newsH.length === 2 && Math.abs(newsH[0] - newsH[1]) <= 2, JSON.stringify(newsH));
  const shine = await page.$eval('.enrollment-cta .button', (el) => el.classList.contains('button--shine'));
  check('CTA final: botón con brillo', shine);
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
  // v0.6.x — biblioteca: parallax + slide-over
  await page.goto(BASE + '/biblioteca/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  const bibMedia = await page.$('.bib-media');
  check('biblioteca: banda de foto presente', bibMedia !== null);
  const bibOverlap = await page.evaluate(() => {
    const media = document.querySelector('.bib-media');
    const content = document.querySelector('.bib-content');
    if (!media || !content) return false;
    return content.getBoundingClientRect().top < media.getBoundingClientRect().bottom;
  });
  check('biblioteca: sección se desliza sobre la foto', bibOverlap);
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(400);
  const pxT = await page.$eval('.bib-media img', (el) => el.style.transform);
  check('biblioteca: parallax en la foto', pxT.includes('translateY'), pxT || '(sin transform)');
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
  // v0.6.x — móvil: CTA fijo al scrollear + títulos sin cortar
  await m.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await m.waitForTimeout(1000);
  await m.evaluate(() => window.scrollTo(0, 700));
  await m.waitForTimeout(400);
  const mCta = await m.isVisible('.mobile-cta-fixed');
  check('móvil 390: CTA fijo visible al scrollear', mCta);
  const cutTitles = await m.evaluate(() => [...document.querySelectorAll('h1,h2')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim().slice(0, 40)));
  check('móvil 390: títulos sin cortar', cutTitles.length === 0, JSON.stringify(cutTitles));

  // v0.6.1 — anti-FOUC: navegación real con Slow 4G, 0 frames sin estilos.
  // Causa raíz v0.6.0: Google Fonts bloqueaba la primera pintura y no había
  // CSS crítico inline. Ahora fuentes autoalojadas + critical CSS en <head>.
  const PAPER = 'rgb(247, 248, 250)';
  const watchUnstyled = async (pg, ms = 5000) => {
    const samples = [];
    const t0 = Date.now();
    const iv = setInterval(async () => {
      try { const bg = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor); samples.push({ t: Date.now() - t0, bg }); } catch {}
    }, 60);
    await pg.waitForTimeout(ms);
    clearInterval(iv);
    return samples.filter((x) => x.bg !== PAPER).length;
  };
  const fctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const fp = await fctx.newPage();
  const fcdp = await fctx.newCDPSession(fp);
  await fcdp.send('Network.enable');
  await fcdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 });
  const fnav = fp.goto(BASE + '/', { waitUntil: 'commit' });
  const uHome = await watchUnstyled(fp);
  await fnav.catch(() => {});
  check('anti-FOUC móvil Slow 4G: home 0 frames sin estilos', uHome === 0, `${uHome} frames`);
  const noExt = await fp.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('fonts.googleapis') || e.name.includes('fonts.gstatic')).length);
  check('anti-FOUC: 0 peticiones externas de fuentes', noExt === 0, `${noExt} externas`);
  const hasCritical = await fp.evaluate(() => [...document.querySelectorAll('style')].some((s) => s.textContent.includes('CSS CRÍTICO')));
  check('anti-FOUC: CSS crítico inline presente', hasCritical);
  await fp.click('main a[href="/carreras/"]');
  const uCar = await watchUnstyled(fp, 3000);
  check('anti-FOUC móvil Slow 4G: carreras 0 frames sin estilos', uCar === 0, `${uCar} frames`);
  const fnav2 = fp.goto(BASE + '/carreras/analisis-de-sistemas/', { waitUntil: 'commit' });
  const uFicha = await watchUnstyled(fp, 3000);
  await fnav2.catch(() => {});
  check('anti-FOUC móvil Slow 4G: ficha 0 frames sin estilos', uFicha === 0, `${uFicha} frames`);
  await fctx.close();
  await m.close();
  await browser.close();
  console.log(`\nTOTAL: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
