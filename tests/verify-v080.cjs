// Verificación v0.8.0 — checklist §5 del diseño (sistema/03-diseno).
// Clics/toques reales en desktop 1440×900 y móvil 390×844, contra el
// preview local (BASE) o la URL que se pase como argumento.
// P2-06/P2-07 se registran como CONOCIDOS (no fallos). P2-10 requiere
// verificación manual con sesión (fuera del alcance: se deja constancia
// con la evidencia curl). Uso: node tests/verify-v080.cjs [BASE]
const { chromium, request: pwRequest } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';
let pass = 0, fail = 0, known = 0;
const results = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  results.push({ name, ok, extra });
  ok ? pass++ : fail++;
};
const noteKnown = (name, extra = '') => {
  console.log(`KNOWN ${name}${extra ? ' — ' + extra : ''}`);
  results.push({ name, ok: true, known: true, extra });
  known++;
};

const ROUTES_200 = [
  '/', '/carreras/', '/carreras/educacion-inicial/', '/carreras/educacion-primaria/',
  '/carreras/matematica/', '/carreras/biologia/', '/carreras/fisica/', '/carreras/quimica/',
  '/carreras/idioma-ingles/', '/carreras/analisis-de-sistemas/', '/ingresantes/',
  '/estudiantes/', '/biblioteca/', '/instituto/', '/calendario/', '/contacto/',
  '/novedades/', '/novedades/biblioteca-beatriz-ardito-carlos-hodl/',
  '/novedades/semana-de-la-memoria-2026/', '/novedades/uniendo-voces-radioteatro-unq/',
  '/novedades/nuevas-aulas-biblioteca-2024/', '/novedades/ampliacion-edilicia-2022/',
];
const PDFS = [
  '/assets/planes/planilla-inscripcion-2027.pdf',
  '/assets/planes/plan-biologia-res-3605-22.pdf',
  '/assets/planes/plan-fisica-res-3607-22.pdf',
  '/assets/planes/plan-ingles-res-1860-17-anexo-caja-curricular.pdf',
  '/assets/planes/plan-ingles-res-1860-17.pdf',
  '/assets/planes/plan-inicial-res-4154-07.pdf',
  '/assets/planes/plan-matematica-res-5882-25.pdf',
  '/assets/planes/plan-primaria-res-4157-07.pdf',
  '/assets/planes/plan-quimica-res-3610-22.pdf',
  '/assets/planes/plan-sistemas-res-6790-19.pdf',
];

const videoInfo = (page) => page.evaluate(() => {
  const v = document.querySelector('[data-hero-video]');
  if (!v) return null;
  const res = performance.getEntriesByType('resource').map((r) => r.name);
  return {
    currentSrc: v.currentSrc || v.src || '',
    videoWidth: v.videoWidth,
    hasControls: v.hasAttribute('controls'),
    poster: v.getAttribute('poster') || '',
    downloaded4k: res.filter((u) => u.includes('hero-4k-')),
    downloadedSd: res.filter((u) => u.includes('hero-biblioteca.mp4')),
  };
});
const transferBytes = (page) => page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const res = performance.getEntriesByType('resource');
  return (nav?.transferSize || 0) + res.reduce((a, r) => a + (r.transferSize || 0), 0);
});

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const watch = (page, label) => {
    page.on('pageerror', (e) => errors.push(`${label} pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      const text = m.text();
      // P2-07: el propio documento 404 loguea su 404 (esperado, fuera del gate).
      if (label === '404' && text.includes('404')) return;
      errors.push(`${label} console-error: ${text}`);
    });
  };

  // ---------- DESKTOP 1440 ----------
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'desktop-home');
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  check('pie con v0.8.0 (02/12/2026)', (await page.textContent('footer')).includes('v0.8.0 (02/12/2026)'));

  // P0-02 desktop: 4K, rotación 1→2, solo toma 1 descargada.
  const vDesk = await videoInfo(page);
  check('P0-02 desktop: currentSrc = hero-4k-1.mp4', (vDesk?.currentSrc || '').includes('hero-4k-1.mp4'), vDesk?.currentSrc);
  check('P0-02 desktop: videoWidth 3840', vDesk?.videoWidth === 3840, `videoWidth=${vDesk?.videoWidth}`);
  check('P0-02 desktop: solo la toma 1 descargada', vDesk?.downloaded4k.length === 1 && vDesk.downloaded4k[0].includes('hero-4k-1'), JSON.stringify(vDesk?.downloaded4k));
  check('video hero SIN controles', vDesk?.hasControls === false);
  await page.evaluate(() => { document.querySelector('[data-hero-video]').dispatchEvent(new Event('ended')); });
  await page.waitForTimeout(1200);
  const vDesk2 = await videoInfo(page);
  check('P0-02 desktop: al terminar pasa a la toma 2', (vDesk2?.currentSrc || '').includes('hero-4k-2.mp4'), vDesk2?.currentSrc);

  // P1-07 + P2-09 desktop.
  const heroDesk = await page.evaluate(() => {
    const h = document.querySelector('.hero--light').getBoundingClientRect();
    const v = document.querySelector('[data-hero-video]').getBoundingClientRect();
    const g = document.querySelector('.hero-giant').getBoundingClientRect();
    return { heroBottom: Math.round(h.bottom), videoTop: Math.round(v.top), videoBottom: Math.round(v.bottom), giantRight: Math.round(g.right), vh: window.innerHeight, iw: window.innerWidth };
  });
  check('P1-07 desktop: anuncio+header+hero = 1 viewport', heroDesk.heroBottom <= heroDesk.vh, `heroBottom=${heroDesk.heroBottom} vh=${heroDesk.vh}`);
  check('P1-07 desktop: video íntegro sin scroll', heroDesk.videoTop < heroDesk.vh && heroDesk.videoBottom <= heroDesk.vh, `video ${heroDesk.videoTop}–${heroDesk.videoBottom}`);
  check('P2-09 desktop: "24" íntegro dentro del viewport', heroDesk.giantRight <= heroDesk.iw, `right=${heroDesk.giantRight}`);

  // P1-01: sin solape año/título en los 3 hitos.
  const tl = await page.evaluate(() => [...document.querySelectorAll('.timeline-item')].map((it) => {
    const y = it.querySelector('strong').getBoundingClientRect();
    const t = it.querySelector('h3').getBoundingClientRect();
    return { yearRight: Math.round(y.right), titleLeft: Math.round(t.left) };
  }));
  check('P1-01: sin solape año/título en los 3 hitos', tl.every((r) => r.yearRight < r.titleLeft), JSON.stringify(tl));

  // P1-02: logo hero 99 exactos; header 48, pie 56.
  const logos = await page.evaluate(() => ({
    hero: document.querySelector('.hero-aside img').getBoundingClientRect().width,
    heroNatural: document.querySelector('.hero-aside img').naturalWidth,
    header: document.querySelector('.brand-logo').getBoundingClientRect().width,
    footer: document.querySelector('.footer-brand img').getBoundingClientRect().width,
  }));
  check('P1-02: logo hero = 99 px exactos (natural 99)', logos.hero === 99 && logos.heroNatural === 99, `displayed=${logos.hero} natural=${logos.heroNatural}`);
  check('P1-02: header 48 / pie 56', logos.header === 48 && logos.footer === 56, `header=${logos.header} footer=${logos.footer}`);

  // P2-04: CTA final compacto con 3 pasos; baldosa con 5 áreas.
  const cta = await page.evaluate(() => {
    const sec = document.querySelector('.enrollment-cta');
    const steps = [...document.querySelectorAll('.enrollment-steps li')].map((li) => li.textContent.trim());
    const areas = [...document.querySelectorAll('.career-areas li')].map((li) => li.textContent.trim());
    return { h: Math.round(sec.getBoundingClientRect().height), steps, areas };
  });
  check('P2-04: CTA final con los 3 pasos', cta.steps.length === 3 && cta.steps[0].includes('Elegí tu carrera') && cta.steps[2].includes('Acercate a la sede'), JSON.stringify(cta.steps));
  check('P2-04: CTA final compacto (sin ~600 px de vacío)', cta.h < 560, `${cta.h}px (antes ~778 px: padding 8rem + min-height 58vh)`);
  check('P2-04: baldosa con 5 áreas y conteos', cta.areas.length === 5 && cta.areas.join(' ').includes('Naturales · 3'), JSON.stringify(cta.areas));

  // P2-05: día una sola vez por tarjeta (home).
  const newsHome = await page.evaluate(() => [...document.querySelectorAll('.news-card')].map((c) => c.querySelector('.news-thumb').textContent.replace(/\s+/g, ' ').trim()));
  check('P2-05 home: "21" + "agosto de 2026" (día una sola vez)', newsHome[0] === '21agosto de 2026', JSON.stringify(newsHome));

  // P2-12: skeleton + width/height en imgs de carrera.
  const skel = await page.evaluate(() => {
    const el = document.querySelector('.career-card-photo');
    const bg = getComputedStyle(el).backgroundImage;
    const imgs = [...document.querySelectorAll('.career-card-photo img')].map((i) => ({ w: i.getAttribute('width'), h: i.getAttribute('height') }));
    return { bg, imgs };
  });
  check('P2-12: skeleton en .career-card-photo (no blanco)', skel.bg.includes('gradient'), skel.bg.slice(0, 60));
  check('P2-12: imgs de carrera con width/height 2048×1152', skel.imgs.every((i) => i.w === '2048' && i.h === '1152'), JSON.stringify(skel.imgs.slice(0, 2)));

  // P1-03 comparador en índice: 3 máx., aviso al 4.º, tabla correcta.
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.check('[data-compare="educacion-inicial"]');
  await page.check('[data-compare="matematica"]');
  await page.check('[data-compare="analisis-de-sistemas"]');
  await page.waitForTimeout(400);
  const cmp1 = await page.evaluate(() => ({
    count: document.querySelector('[data-compare-count]')?.textContent,
    barHidden: document.querySelector('[data-compare-bar]').hidden,
    cols: [...document.querySelectorAll('.compare-table thead th')].map((th) => th.textContent.trim()),
    rows: [...document.querySelectorAll('.compare-table tbody tr')].map((tr) => tr.querySelector('th').textContent.trim()),
    sistemas: [...document.querySelectorAll('.compare-table tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())),
  }));
  check('P1-03 índice: barra "3 seleccionadas"', cmp1.count === '3 seleccionadas' && !cmp1.barHidden, cmp1.count);
  check('P1-03 índice: tabla con 3 columnas', cmp1.cols.length === 4, JSON.stringify(cmp1.cols));
  const sisCol = cmp1.cols.indexOf('Análisis de Sistemas') - 1;
  const sisVals = sisCol >= 0 ? cmp1.sistemas.map((r) => r[sisCol]) : [];
  check('P1-03 índice: Sistemas 1.856 hs, Res. 6790/19, vespertino', sisVals.join('|').includes('1.856 hs') && sisVals.join('|').includes('Res. 6790/19') && sisVals.join('|').includes('Vespertino'), JSON.stringify(sisVals));
  check('P1-03 índice: filas Carrera/Área/Duración/Horas/Turnos/Título/Resolución', JSON.stringify(cmp1.rows) === JSON.stringify(['Carrera', 'Área', 'Duración', 'Carga horaria', 'Turnos', 'Título que otorga', 'Resolución']), JSON.stringify(cmp1.rows));
  // 4.º intento: aviso y no se agrega.
  await page.click('[data-compare="biologia"]');
  await page.waitForTimeout(400);
  const cmp4 = await page.evaluate(() => {
    const n = document.querySelector('[data-compare-notice]');
    return {
      noticeText: n?.textContent || '',
      noticeHidden: n?.hidden ?? true,
      count: document.querySelector('[data-compare-count]')?.textContent,
      bioChecked: document.querySelector('[data-compare="biologia"]').checked,
    };
  });
  check('P1-03 índice: 4.º intento muestra aviso y no agrega', !cmp4.noticeHidden && cmp4.noticeText.includes('hasta 3') && cmp4.count === '3 seleccionadas' && cmp4.bioChecked === false, `${cmp4.noticeText} count=${cmp4.count} checked=${cmp4.bioChecked}`);
  // Persiste entre páginas: navegar a la ficha de Sistemas.
  await page.goto(BASE + '/carreras/analisis-de-sistemas/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const cmpFicha = await page.evaluate(() => ({
    count: document.querySelector('[data-compare-count]')?.textContent,
    cols: [...document.querySelectorAll('.compare-table thead th')].map((th) => th.textContent.trim()),
    addLabel: document.querySelector('[data-compare-add]')?.textContent,
    addPressed: document.querySelector('[data-compare-add]')?.getAttribute('aria-pressed'),
  }));
  check('P1-03 ficha: persiste "3 seleccionadas" tras navegar', cmpFicha.count === '3 seleccionadas', cmpFicha.count);
  check('P1-03 ficha: tabla con 3 columnas lado a lado', cmpFicha.cols.length === 4, JSON.stringify(cmpFicha.cols));
  check('P1-03 ficha: botón dice "Quitar de la comparación"', cmpFicha.addLabel === 'Quitar de la comparación' && cmpFicha.addPressed === 'true', cmpFicha.addLabel);
  // Quitar desde la ficha + limpiar.
  await page.click('[data-compare-add]');
  await page.waitForTimeout(300);
  const cmpFicha2 = await page.evaluate(() => document.querySelector('[data-compare-count]')?.textContent);
  check('P1-03 ficha: quitar funciona (2 seleccionadas)', cmpFicha2 === '2 seleccionadas', cmpFicha2);
  await page.click('[data-compare-clear]');
  await page.waitForTimeout(300);
  const cmpFicha3 = await page.evaluate(() => document.querySelector('[data-compare-bar]').hidden);
  check('P1-03 ficha: Limpiar oculta la barra', cmpFicha3 === true);

  // P2-03: .plan-download visible al cargar, sin scroll.
  const pd = await page.evaluate(() => {
    const el = document.querySelector('.plan-download');
    const cs = getComputedStyle(el);
    return { opacity: cs.opacity, rect: el.getBoundingClientRect().top };
  });
  check('P2-03: .plan-download opacity 1 al cargar sin scroll', pd.opacity === '1', `opacity=${pd.opacity}`);

  // Pestañas por clic y teclado tras navegar (regresión).
  await page.click('[data-tab="2"]');
  await page.waitForTimeout(300);
  const tabs = await page.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('regresión: pestañas por clic (año 2)', JSON.stringify(tabs) === '[true,false,true]', JSON.stringify(tabs));
  await page.click('[data-tab="2"]');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  const tabs2 = await page.$$eval('[data-panel]', (els) => els.map((e) => e.hidden));
  check('regresión: pestañas por teclado ArrowRight (año 3)', JSON.stringify(tabs2) === '[true,true,false]', JSON.stringify(tabs2));

  // Filtros (regresión): técnica → 1.
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-filter="tecnica"]');
  await page.waitForTimeout(400);
  const filt = await page.evaluate(() => ({
    count: document.querySelector('[data-finder-count]')?.textContent,
    visible: [...document.querySelectorAll('[data-career-list] [data-area]')].filter((c) => !c.hidden).length,
  }));
  check('regresión: filtro técnica → 1 carrera', filt.count === '1 carrera' && filt.visible === 1, JSON.stringify(filt));

  // ---------- RUTAS / PDFS (request) ----------
  const req = await pwRequest.newContext();
  let okRoutes = 0;
  for (const r of ROUTES_200) {
    const res = await req.get(BASE + r);
    if (res.status() === 200) okRoutes++;
    else console.log(`  ruta ${r} → ${res.status()}`);
  }
  check('regresión: 23/23 rutas 200 (22 + 404 aparte)', okRoutes === ROUTES_200.length, `${okRoutes}/${ROUTES_200.length}`);
  const res404 = await req.get(BASE + '/ruta-que-no-existe-xyz/');
  check('P2-01: ruta inexistente responde 404', res404.status() === 404, `${res404.status()}`);
  let okPdfs = 0;
  for (const p of PDFS) {
    const res = await req.get(BASE + p);
    if (res.status() === 200) okPdfs++;
    else console.log(`  pdf ${p} → ${res.status()}`);
  }
  check('regresión: 10/10 PDFs 200 (9 planes + planilla)', okPdfs === PDFS.length, `${okPdfs}/${PDFS.length}`);
  const planilla = await req.get(BASE + '/assets/planes/planilla-inscripcion-2027.pdf');
  const planillaBuf = await planilla.body();
  check('P1-04: planilla 200 y es el PDF (556.280 B)', planilla.status() === 200 && planillaBuf.length === 556280 && planillaBuf.slice(0, 4).toString() === '%PDF', `${planillaBuf.length} B`);
  await req.dispose();

  // P1-04: 2+ enlaces de descarga en /ingresantes/.
  await page.goto(BASE + '/ingresantes/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const planLinks = await page.$$eval('a[href="/assets/planes/planilla-inscripcion-2027.pdf"]', (els) => els.map((a) => a.textContent.trim()));
  check('P1-04: 2+ enlaces de descarga de la planilla en /ingresantes/', planLinks.length >= 2, JSON.stringify(planLinks));
  // Pestañas de pasos (regresión).
  await page.click('[data-tab="step-02"]');
  await page.waitForTimeout(300);
  const stepBtn = await page.$eval('a[href="/assets/planes/planilla-inscripcion-2027.pdf"].button', (a) => a.textContent.trim()).catch(() => null);
  check('P1-04: botón de descarga en el paso 2', (stepBtn || '').includes('Descargar planilla'), stepBtn);

  // P1-05: enlace constancias → /sitio/6221-2/.
  await page.goto(BASE + '/estudiantes/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const constLink = await page.$eval('a[href*="6221-2"]', (a) => a.href).catch(() => null);
  check('P1-05: enlace constancias → /sitio/6221-2/', constLink === 'https://isfdyt24-bue.infd.edu.ar/sitio/6221-2/', constLink);
  const ext6221 = await fetch('https://isfdyt24-bue.infd.edu.ar/sitio/6221-2/', { method: 'GET', redirect: 'follow' }).then((r) => r.status).catch(() => 0);
  check('P1-05: destino /sitio/6221-2/ responde 200', ext6221 === 200, `${ext6221}`);

  // P1-06: 0 enlaces a bibliotecarios.ar; texto alternativo visible.
  await page.goto(BASE + '/biblioteca/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const bib = await page.evaluate(() => ({
    links: [...document.querySelectorAll('a[href*="bibliotecarios.ar"]')].length,
    alt: document.body.textContent.includes('Catálogo en línea no disponible por el momento'),
    mail: !!document.querySelector('a[href="mailto:biblioteca24bernal@gmail.com"]'),
  }));
  check('P1-06: 0 enlaces a bibliotecarios.ar en /biblioteca/', bib.links === 0, `${bib.links}`);
  check('P1-06: texto alternativo + mail visibles', bib.alt && bib.mail);
  const bibDown = await fetch('https://www.isfdyt24.bibliotecarios.ar/', { signal: AbortSignal.timeout(15000) }).then((r) => r.status).catch((e) => `000 (${e.name})`);
  check('P1-06: reintento catálogo sigue sin responder (000)', String(bibDown).startsWith('000'), String(bibDown));

  // P2-05 novedades: día una sola vez; sin <time> en tarjeta; datetime en ficha y modal.
  await page.goto(BASE + '/novedades/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const nov = await page.evaluate(() => ({
    thumbs: [...document.querySelectorAll('.news-thumb')].map((t) => t.textContent.replace(/\s+/g, ' ').trim()),
    timesInCards: document.querySelectorAll('.news-card time').length,
  }));
  check('P2-05 novedades: miniatura "21" + "agosto de 2026"', nov.thumbs[0] === '21agosto de 2026', JSON.stringify(nov.thumbs.slice(0, 2)));
  check('P2-05 novedades: sin <time> duplicado en la tarjeta', nov.timesInCards === 0, `${nov.timesInCards}`);
  await page.goto(BASE + '/novedades/biblioteca-beatriz-ardito-carlos-hodl/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const fichaTime = await page.$eval('time[datetime="2026-08-21"]', (t) => t.textContent).catch(() => null);
  check('P2-05 ficha: <time datetime> presente', fichaTime === '21 de agosto de 2026', fichaTime);
  await page.goto(BASE + '/novedades/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.click('[data-news-open] >> nth=0');
  await page.waitForTimeout(500);
  const modalDate = await page.$eval('[data-news-date]', (el) => el.textContent).catch(() => null);
  check('P2-05 modal: fecha visible en vista rápida', modalDate === '21 de agosto de 2026', modalDate);
  await page.keyboard.press('Escape');

  // Calendario (regresión) + P2-02 se verifica en móvil.
  await page.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const cal = await page.evaluate(() => ({
    month: document.querySelector('[data-calendar-month]')?.textContent,
    days: document.querySelectorAll('[data-calendar-grid] .cal-day').length,
  }));
  check('regresión: calendario mensual renderiza', cal.days > 27 && (cal.month || '').length > 3, `${cal.month} ${cal.days} días`);
  const evDay = await page.$('[data-calendar-grid] .cal-day--event');
  if (evDay) {
    await evDay.click();
    await page.waitForTimeout(400);
    const evShown = await page.evaluate(() => document.querySelector('[data-calendar-events]')?.textContent.length > 5);
    check('regresión: tocar un día con hito muestra el detalle', evShown);
  } else {
    check('regresión: tocar un día con hito muestra el detalle', false, 'sin días con evento en el mes actual');
  }

  // Autoridades 14/14 (regresión).
  await page.goto(BASE + '/instituto/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const authCount = await page.evaluate(() => document.querySelectorAll('article.info-card strong').length);
  const logoInst = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img[src*="logo-oficial"]')].map((i) => Math.round(i.getBoundingClientRect().width));
    return imgs;
  });
  check('regresión: autoridades 14/14', authCount === 14, `${authCount}`);
  check('P1-02: logo en /instituto/ ≤ 99 px', logoInst.every((w) => w <= 99), JSON.stringify(logoInst));

  // Citas sin controles + rotación (regresión).
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const q0 = await page.textContent('[data-quote="0"] blockquote p');
  const qCtrls = await page.$$('[data-quotes-prev], [data-quotes-next], [data-quotes-pause], [data-quotes-dot]');
  check('regresión: citas SIN controles', qCtrls.length === 0, `${qCtrls.length}`);
  await page.waitForTimeout(9500);
  const q1vis = await page.$eval('[data-quote="1"]', (el) => !el.hidden);
  const q1 = await page.textContent('[data-quote="1"] blockquote p');
  check('regresión: citas rotan SOLAS cada 8 s', q1vis && q0 !== q1, `${(q0 || '').slice(0, 25)} → ${(q1 || '').slice(0, 25)}`);

  // P2-10: evidencia curl (la verificación manual con sesión queda pendiente).
  const fb = await fetch('https://www.facebook.com/groups/806336312774736', { redirect: 'manual' }).then((r) => r.status).catch(() => 0);
  const gm = await fetch('https://www.google.com/maps/search/?api=1&query=-34.708381%2C-58.280152', { redirect: 'follow' }).then((r) => r.status).catch(() => 0);
  check('P2-10: Facebook grupo responde (302 login / 200)', fb === 302 || fb === 200, `${fb}`);
  check('P2-10: Google Maps pin responde 200', gm === 200, `${gm}`);
  console.log('NOTE P2-10: la verificación manual con sesión (abrir el grupo y el pin) queda pendiente para el agente principal.');

  // Sin marquesina / sin ClientRouter (regresión, grep sobre dist).
  const distHtml = fs.readdirSync('dist', { recursive: true }).filter((f) => String(f).endsWith('.html'));
  let marquee = 0, router = 0;
  for (const f of distHtml) {
    const s = fs.readFileSync(`dist/${f}`, 'utf8');
    if (/<marquee/i.test(s)) marquee++;
    if (/ClientRouter/i.test(s)) router++;
  }
  check('regresión: sin marquesina en 23 páginas', marquee === 0, `${marquee}`);
  check('regresión: sin ClientRouter en 23 páginas', router === 0, `${router}`);
  await page.close();

  // ---------- 404 ----------
  const p404 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p404, '404');
  const r404 = await p404.goto(BASE + '/ruta-que-no-existe-xyz/', { waitUntil: 'domcontentloaded' });
  await p404.waitForTimeout(800);
  const h1_404 = await p404.$eval('h1', (el) => el.textContent).catch(() => null);
  check('P2-01: la 404 tiene H1 y responde 404', r404.status() === 404 && h1_404 === 'Esta página no existe.', `${r404.status()} h1=${h1_404}`);
  noteKnown('P2-07: la propia 404 loguea su 404 en consola (artefacto esperado, fuera del gate §8.2).');
  await p404.close();

  // ---------- CONTACTO / MAPA ----------
  const pmap = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(pmap, 'contacto');
  // P2-08: retrasar el iframe 3 s para ver el estado de carga.
  await pmap.route('**/export/embed.html*', async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  await pmap.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await pmap.waitForTimeout(1500);
  const mapLoading = await pmap.evaluate(() => {
    const el = document.querySelector('.map-loading');
    return el ? { text: el.textContent.trim(), visible: el.getBoundingClientRect().height > 0 } : null;
  });
  check('P2-08: "Cargando mapa…" visible a 1,5 s', mapLoading?.visible === true && mapLoading.text === 'Cargando mapa…', JSON.stringify(mapLoading));
  await pmap.waitForTimeout(4500);
  const mapGone = await pmap.evaluate(() => document.querySelector('.map-loading') === null);
  check('P2-08: el overlay desaparece tras cargar el mapa', mapGone);
  await pmap.click('[data-map-pin]');
  await pmap.waitForTimeout(400);
  const popupVis = await pmap.evaluate(() => !document.querySelector('[data-map-popup]').hidden);
  check('regresión: pin del mapa abre el popup', popupVis);
  const lazyIframe = await pmap.getAttribute('.map-frame iframe', 'loading');
  check('P2-06: iframe del mapa con loading=lazy', lazyIframe === 'lazy');
  noteKnown('P2-06: warnings WebGL del iframe OSM (tercero) registrados como conocidos, fuera del gate §8.2.');
  await pmap.close();

  // ---------- MÓVIL 390 ----------
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mob.addInitScript(() => {
    window.__lcp = [];
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName });
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
  });
  watch(mob, 'mobile-home');
  await mob.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(2500);
  // P0-02 móvil: SD 720, 0 descargas 4K.
  const vMob = await videoInfo(mob);
  check('P0-02 móvil: currentSrc = hero-biblioteca.mp4', (vMob?.currentSrc || '').includes('hero-biblioteca.mp4'), vMob?.currentSrc);
  const vMobH = await mob.evaluate(() => { const v = document.querySelector('[data-hero-video]'); return { w: v.videoWidth, h: v.videoHeight }; });
  check('P0-02 móvil: toma SD 1280×946 (no 4K)', vMobH.w === 1280 && vMobH.h === 946, `${vMobH.w}×${vMobH.h} (ffprobe: el archivo SD real es 1280×946, no 720p como decía la auditoría)`);
  check('P0-02 móvil: 0 descargas hero-4k-*', vMob?.downloaded4k.length === 0, JSON.stringify(vMob?.downloaded4k));
  check('P0-02 móvil: toma SD descargada', vMob?.downloadedSd.length === 1, JSON.stringify(vMob?.downloadedSd));
  // P1-08: peso carga fresca móvil.
  const bytesMob = await transferBytes(mob);
  check('P1-08: carga fresca móvil ≤ ~4 MB', bytesMob <= 4.5 * 1024 * 1024, `${(bytesMob / 1048576).toFixed(2)} MB`);
  // P1-07 + P2-09 móvil.
  const heroMob = await mob.evaluate(() => {
    const h = document.querySelector('.hero--light').getBoundingClientRect();
    const v = document.querySelector('[data-hero-video]').getBoundingClientRect();
    const g = document.querySelector('.hero-giant').getBoundingClientRect();
    return { heroBottom: Math.round(h.bottom), videoTop: Math.round(v.top), videoBottom: Math.round(v.bottom), videoH: Math.round(v.height), giantRight: Math.round(g.right), vh: window.innerHeight, iw: window.innerWidth };
  });
  check('P1-07 móvil: anuncio+header+hero = 1 viewport', heroMob.heroBottom <= heroMob.vh, `heroBottom=${heroMob.heroBottom} vh=${heroMob.vh}`);
  check('P1-07 móvil: video íntegro sin scroll', heroMob.videoTop < heroMob.vh && heroMob.videoBottom <= heroMob.vh && heroMob.videoH > 50, `video ${heroMob.videoTop}–${heroMob.videoBottom} h=${heroMob.videoH}`);
  check('P2-09 móvil: "24" íntegro dentro del viewport', heroMob.giantRight <= heroMob.iw, `right=${heroMob.giantRight}`);
  // LCP texto.
  const lcpList = await mob.evaluate(() => window.__lcp || []);
  const lcp = lcpList.length ? lcpList[lcpList.length - 1].t : -1;
  check('P1-08: LCP ≤ 2,5 s', lcp >= 0 && lcp <= 2500, `LCP=${lcp} ms ${JSON.stringify(lcpList)}`);

  // P0-01 menú móvil.
  await mob.click('[data-menu-toggle]');
  await mob.waitForTimeout(500);
  const menu = await mob.evaluate(() => {
    const panel = document.querySelector('[data-mobile-panel]');
    const r = panel.getBoundingClientRect();
    const links = [...panel.querySelectorAll('a')].map((a) => {
      const b = a.getBoundingClientRect();
      return { top: Math.round(b.top), h: Math.round(b.height), text: a.textContent.trim().slice(0, 20) };
    });
    const tops = links.map((l) => l.top);
    const bodyOverflow = document.body.style.overflow;
    return { open: panel.dataset.open, aria: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight, links, distinctTops: new Set(tops).size === tops.length, bodyOverflow };
  });
  check('P0-01: menú abre (aria-expanded true)', menu.open === 'true' && menu.aria === 'true');
  check('P0-01: un enlace por línea (tops distintos)', menu.distinctTops, JSON.stringify(menu.links.map((l) => l.top)));
  check('P0-01: área táctil ≥ 44 px por enlace', menu.links.every((l) => l.h >= 44), JSON.stringify(menu.links.map((l) => l.h)));
  check('P0-01: panel cubre el viewport', menu.top <= 115 && menu.bottom >= menu.vh - 2, `top=${menu.top} bottom=${menu.bottom} vh=${menu.vh}`);
  check('P0-01: body con scroll bloqueado al abrir', menu.bodyOverflow === 'hidden', menu.bodyOverflow);
  // Scroll interno: el último enlace es alcanzable.
  const lastLink = await mob.evaluate(() => {
    const links = [...document.querySelectorAll('[data-mobile-panel] a')];
    const last = links[links.length - 1];
    last.scrollIntoView({ block: 'end' });
    const b = last.getBoundingClientRect();
    return { top: Math.round(b.top), bottom: Math.round(b.bottom), vh: window.innerHeight };
  });
  check('P0-01: último enlace alcanzable por scroll interno', lastLink.bottom <= lastLink.vh && lastLink.top >= 0, JSON.stringify(lastLink));
  await mob.keyboard.press('Escape');
  await mob.waitForTimeout(400);
  const menuClosed = await mob.evaluate(() => ({
    open: document.querySelector('[data-mobile-panel]').dataset.open,
    aria: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'),
    bodyOverflow: document.body.style.overflow,
  }));
  check('P0-01: Escape cierra y restaura scroll', menuClosed.open === 'false' && menuClosed.aria === 'false' && menuClosed.bodyOverflow === '', JSON.stringify(menuClosed));
  // Toque en un enlace navega.
  await mob.click('[data-menu-toggle]');
  await mob.waitForTimeout(400);
  await mob.tap('[data-mobile-panel] a[href="/carreras/"]');
  await mob.waitForTimeout(1000);
  check('P0-01: toque en enlace navega a /carreras/', mob.url().includes('/carreras/'), mob.url());

  // P1-03 móvil: tabla scrollea dentro de su contenedor, sin overflow del documento.
  await mob.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(1000);
  await mob.check('[data-compare="educacion-inicial"]');
  await mob.check('[data-compare="matematica"]');
  await mob.waitForTimeout(400);
  const cmpMob = await mob.evaluate(() => ({
    wrapScroll: document.querySelector('[data-compare-table]').scrollWidth,
    wrapClient: document.querySelector('[data-compare-table]').clientWidth,
    docScroll: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  check('P1-03 móvil: tabla scrollea dentro de su contenedor', cmpMob.wrapScroll > cmpMob.wrapClient, `scroll=${cmpMob.wrapScroll} client=${cmpMob.wrapClient}`);
  check('P1-03 móvil: sin overflow del documento', cmpMob.docScroll <= cmpMob.iw, `scrollWidth=${cmpMob.docScroll}`);

  // P2-02 móvil: hitos visibles sin scroll horizontal.
  await mob.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(900);
  const ms = await mob.evaluate(() => {
    const wrap = document.querySelector('.milestone-table-wrap');
    const rows = [...document.querySelectorAll('.milestone-table tbody tr')].slice(0, 3).map((tr) => {
      const tds = [...tr.querySelectorAll('td')].map((td) => ({ label: td.getAttribute('data-label'), text: td.textContent.trim().slice(0, 25), right: Math.round(td.getBoundingClientRect().right) }));
      return tds;
    });
    return { wrapScroll: wrap.scrollWidth, iw: window.innerWidth, rows };
  });
  check('P2-02: Hito/Inicio/Fin/Detalle visibles sin scroll horizontal', ms.wrapScroll <= ms.iw && ms.rows.every((r) => r.length === 3 && r.every((c) => c.right <= ms.iw)), JSON.stringify(ms.rows[0]));
  // Buscador de hitos sigue filtrando.
  await mob.fill('[data-milestone-search]', 'mesas');
  await mob.waitForTimeout(400);
  const msFilt = await mob.evaluate(() => [...document.querySelectorAll('[data-milestone-name]')].filter((r) => !r.hidden).length);
  check('P2-02: buscador de hitos sigue filtrando', msFilt >= 1, `${msFilt} visibles`);

  // P2-11: placeholders completos en 390 (medidos en su página).
  for (const [url, sel, expected] of [
    ['/', '[data-career-search]', 'Buscar carrera… (ej.: sistemas)'],
    ['/calendario/', '[data-milestone-search]', 'Buscar hito… (ej.: mesas, receso)'],
    ['/carreras/', '[data-career-search]', 'Buscar carrera… (ej.: matemática, inglés)'],
  ]) {
    await mob.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await mob.waitForTimeout(600);
    const got = await mob.evaluate((s) => {
      const input = document.querySelector(s);
      return { ph: input?.getAttribute('placeholder'), scrollW: input?.scrollWidth, clientW: input?.clientWidth };
    }, sel);
    check(`P2-11: placeholder completo en ${url}`, got.ph === expected && got.scrollW <= got.clientW + 1, `${got.ph} scrollW=${got.scrollW} clientW=${got.clientW}`);
  }

  // P2-12 móvil: skeleton visible pre-scroll + 8 imágenes tras scroll + CLS.
  await mob.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(1500);
  const clsBefore = await mob.evaluate(() => {
    const bg = getComputedStyle(document.querySelector('.career-card-photo')).backgroundImage;
    return { bg: bg.includes('gradient') };
  });
  check('P2-12 móvil: skeleton visible sin scroll', clsBefore.bg);
  await mob.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => { y += 400; window.scrollTo(0, y); if (y < document.body.scrollHeight) setTimeout(step, 120); else resolve(); };
      step();
    });
  });
  await mob.waitForTimeout(1500);
  const imgsLoaded = await mob.evaluate(() => [...document.querySelectorAll('.career-card-photo img')].filter((i) => i.complete && i.naturalWidth > 0).length);
  check('P2-12 móvil: las 8 imágenes cargan tras scroll', imgsLoaded === 8, `${imgsLoaded}/8`);
  const cls = await mob.evaluate(() => {
    const entries = performance.getEntriesByType('layout-shift').filter((e) => !e.hadRecentInput);
    return entries.reduce((a, e) => a + e.value, 0);
  });
  check('P2-12: CLS ≤ 0,1', cls <= 0.1, `CLS=${cls.toFixed(3)}`);

  // Overflow 390 en todas las rutas.
  let overflowRoutes = [];
  for (const r of ROUTES_200) {
    await mob.goto(BASE + r, { waitUntil: 'domcontentloaded' });
    await mob.waitForTimeout(500);
    const sw = await mob.evaluate(() => document.documentElement.scrollWidth);
    if (sw > 390) overflowRoutes.push(`${r}:${sw}`);
  }
  check('regresión: 0 overflow horizontal en 390 (23 rutas)', overflowRoutes.length === 0, overflowRoutes.join(' '));

  // Contraste AA (muestras).
  await mob.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(800);
  const contrast = await mob.evaluate(() => {
    const lum = (rgb) => {
      const m = rgb.match(/\d+(\.\d+)?/g).map(Number);
      const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]);
    };
    const ratio = (a, b) => {
      const l1 = lum(a), l2 = lum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const cs = getComputedStyle(document.body);
    const lead = getComputedStyle(document.querySelector('.hero-lead'));
    const muted = getComputedStyle(document.querySelector('.muted') || document.body);
    return {
      body: ratio(cs.color, cs.backgroundColor).toFixed(2),
      lead: ratio(lead.color, 'rgb(247, 248, 250)').toFixed(2),
      muted: ratio(muted.color, 'rgb(247, 248, 250)').toFixed(2),
    };
  });
  check('regresión: contraste AA (texto/papel ≥ 4.5)', Number(contrast.body) >= 4.5 && Number(contrast.lead) >= 4.5 && Number(contrast.muted) >= 4.5, JSON.stringify(contrast));

  // Sin JS: contenido visible, póster, sin controles de comparación.
  const nojs = await browser.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  await nojs.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await nojs.waitForTimeout(1200);
  const nojsChecks = await nojs.evaluate(() => {
    const sections = [...document.querySelectorAll('main section')].filter((s) => s.getBoundingClientRect().height > 0).length;
    const video = document.querySelector('[data-hero-video]');
    const res = performance.getEntriesByType('resource').map((r) => r.name);
    return {
      sections,
      poster: video?.getAttribute('poster') || '',
      videoSrc: video?.currentSrc || video?.getAttribute('src') || '',
      mp4: res.filter((u) => u.includes('.mp4')).length,
      compareControls: document.querySelectorAll('.compare-toggle, [data-compare-add]').length,
      compareVisible: [...document.querySelectorAll('.compare-toggle, [data-compare-add]')].filter((el) => el.offsetParent !== null).length,
    };
  });
  check('sin JS: 10/10 secciones visibles en home', nojsChecks.sections >= 10, `${nojsChecks.sections}`);
  check('sin JS: póster visible y 0 descargas de video', nojsChecks.poster.includes('hero-biblioteca-poster') && nojsChecks.mp4 === 0 && !nojsChecks.videoSrc, `poster=${nojsChecks.poster} mp4=${nojsChecks.mp4}`);
  check('sin JS: sin controles de comparación visibles', nojsChecks.compareVisible === 0, `visibles=${nojsChecks.compareVisible} totales=${nojsChecks.compareControls}`);
  await nojs.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await nojs.waitForTimeout(800);
  const nojsIdx = await nojs.evaluate(() => [...document.querySelectorAll('.compare-toggle')].filter((el) => el.offsetParent !== null).length);
  check('sin JS: checkboxes de comparación ocultos en /carreras/', nojsIdx === 0, `visibles=${nojsIdx}`);
  await nojs.goto(BASE + '/carreras/analisis-de-sistemas/', { waitUntil: 'domcontentloaded' });
  await nojs.waitForTimeout(800);
  const nojsFicha = await nojs.evaluate(() => ({
    planDownloadVisible: getComputedStyle(document.querySelector('.plan-download')).opacity === '1',
    allPanels: [...document.querySelectorAll('[data-panel]')].every((p) => !p.hidden),
    verTodas: !!document.querySelector('#comparador a[href="/carreras/"]'),
  }));
  check('sin JS: ficha con plan visible, todos los años y enlace a carreras', nojsFicha.planDownloadVisible && nojsFicha.allPanels && nojsFicha.verTodas, JSON.stringify(nojsFicha));
  await nojs.close();
  await mob.close();

  // ---------- SLOW 4G: home muestra título/CTAs/póster ≤ 3 s y load dispara ----------
  const slow = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const cdp = await slow.context().newCDPSession(slow);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 });
  const t0 = Date.now();
  await slow.goto(BASE + '/', { waitUntil: 'commit' });
  await slow.waitForTimeout(3000);
  const slow3s = await slow.evaluate(() => {
    const h1 = document.querySelector('.hero h1');
    const h1r = h1?.getBoundingClientRect();
    const cta = document.querySelector('.hero-actions .button');
    const v = document.querySelector('[data-hero-video]');
    return {
      h1Visible: h1r && h1r.height > 0,
      ctaVisible: !!cta && cta.getBoundingClientRect().height > 0,
      poster: v?.getAttribute('poster') || '',
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  });
  check('P1-08 Slow 4G: título + CTAs + póster visibles a los 3 s', slow3s.h1Visible && slow3s.ctaVisible && slow3s.poster.includes('poster'), JSON.stringify(slow3s));
  check('regresión: FOUC 0 en Slow 4G (fondo papel desde el inicio)', slow3s.bodyBg === 'rgb(247, 248, 250)', slow3s.bodyBg);
  let loaded = false;
  for (let i = 0; i < 30; i++) {
    loaded = await slow.evaluate(() => document.readyState === 'complete');
    if (loaded) break;
    await slow.waitForTimeout(1000);
  }
  check('P1-08 Slow 4G: evento load disparado', loaded, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await slow.close();

  // ---------- ERRORES DE CONSOLA ----------
  const realErrors = errors.filter((e) => !e.includes('openstreetmap') && !e.includes('ERR_INTERNET') && !e.includes('Failed to load resource'));
  check('regresión: 0 errores JS propios / pageerror en las rutas probadas', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
  if (errors.length) console.log('  consola observada:', JSON.stringify(errors.slice(0, 5)));

  await browser.close();
  console.log(`\n==== v0.8.0: ${pass} PASS, ${fail} FAIL, ${known} KNOWN ====`);
  fs.writeFileSync('sistema/05-pruebas/resultados-v080.json', JSON.stringify({ base: BASE, pass, fail, known, results, errors }, null, 2));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('SUITE ERROR:', e); process.exit(2); });
