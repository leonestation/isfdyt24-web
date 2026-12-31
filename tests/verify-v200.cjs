// Verificación v1.4.1 — checklist v1.3.0 + rendimiento/fotos reales/sin autorreferencias (sistema/03-diseno/diseno-v140.md).
// Checks nuevos v1.4.0: sin autorreferencias en HTML servido, fotos reales del hero, rotación visible 6 s, peso/LCP; resto heredado v1.3.0 (timeline, epígrafe
// editorial con contraste AA (A-02), mapa estático visible sin red a OSM
// (A-03), 9.ª carrera Ciencia de Datos e IA con plan pendiente (A-04),
// charlas informativas 14–18/12 fechadas (A-05), biblioteca-real.webp
// (A-07), novedad nueva primera (A-08). Resto: regresión completa v1.2.0
// (video, degradados, contraste, 0 errores de consola, 0 overflow en 390,
// rutas/PDFs/videos 200).
// Clics/toques reales en desktop 1440×900 y móvil 390×844, contra el
// preview local (BASE) o la URL que se pase como argumento.
// P2-06/P2-07 se registran como CONOCIDOS (no fallos). P2-10 requiere
// verificación manual con sesión (fuera del alcance: se deja constancia
// con la evidencia curl). Uso: node tests/verify-v141.cjs [BASE]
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
// v1.3.0 — contraste WCAG medido (no a ojo): se lee el color computado
// del texto y las paradas del degradado computado y se calcula el ratio.
const parseRgb = (str) => {
  const m = String(str || '').match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map(Number);
  return parts.slice(0, 3);
};
const relLum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrastRatio = (a, b) => {
  const l1 = relLum(a), l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const gradientStops = (bgImage) => [...String(bgImage || '').matchAll(/rgba?\([^)]+\)/g)].map((m) => parseRgb(m[0])).filter(Boolean);
const minContrast = (textColor, bgImage) => {
  const fg = parseRgb(textColor);
  const stops = gradientStops(bgImage);
  if (!fg || !stops.length) return null;
  return Math.min(...stops.map((st) => contrastRatio(fg, st)));
};

const noteKnown = (name, extra = '') => {
  console.log(`KNOWN ${name}${extra ? ' — ' + extra : ''}`);
  results.push({ name, ok: true, known: true, extra });
  known++;
};

// Conteos derivados de la única fuente de datos (src/data/careers.ts):
// la suite NUNCA hardcodea cuántas carreras hay ni cuántas son técnicas.
// Agregar/quitar una carrera cambia las expectativas sola.
const careersSrc = fs.readFileSync(__dirname + '/../src/data/careers.ts', 'utf8');
const CAREER_SLUGS = [...careersSrc.matchAll(/^\s*slug: '([^']+)'/gm)].map((m) => m[1]);
const CAREER_COUNT = CAREER_SLUGS.length;
// Ojo: el regex ancla al inicio de línea y exige coma final — la interfaz
// `areaSlug: 'docente' | ...` NO es un dato y no debe contarse.
const countField = (field, value) => (careersSrc.match(new RegExp(`^\\s*${field}: '${value}',`, 'gm')) || []).length;
const TECNICA_COUNT = countField('areaSlug', 'tecnica');
// Primera novedad (la más reciente) derivada de src/data/news.ts: los
// checks P2-05 nunca hardcodean la fecha; agregar una novedad cambia la
// expectativa sola (v1.3.0: la nueva tecnicatura, 27/11/2026).
const newsSrc = fs.readFileSync(__dirname + '/../src/data/news.ts', 'utf8');
const NEWS_FIRST = (() => {
  const m = newsSrc.match(/slug: '([^']+)',\s*\n\s*date: '(\d{4})-(\d{2})-(\d{2})',\s*\n\s*dateLabel: '([^']+)',\s*\n\s*dateShort: '([^']+)'/);
  return m ? { slug: m[1], iso: `${m[2]}-${m[3]}-${m[4]}`, day: String(Number(m[4])), dateLabel: m[5], dateShort: m[6] } : null;
})();

// Carreras con imagen (una carrera sin foto renderiza placeholder, no <img>).
const IMAGE_COUNT = (careersSrc.match(/^\s*image: '/gm) || []).length;
const AREA_LABELS = { docente: 'Formación docente', exactas: 'Ciencias exactas', naturales: 'Ciencias naturales', lenguas: 'Lenguas', tecnica: 'Formación técnica' };
const AREA_EXPECTED = Object.entries(AREA_LABELS)
  .map(([slug, label]) => ({ label, n: countField('areaSlug', slug) }))
  .filter((a) => a.n > 0);

const ROUTES_200 = [
  '/', '/carreras/', ...CAREER_SLUGS.map((s) => `/carreras/${s}/`),
  '/ingresantes/', '/estudiantes/', '/biblioteca/', '/instituto/', '/calendario/',
  '/contacto/', '/novedades/', '/novedades/biblioteca-beatriz-ardito-carlos-hodl/',
  '/novedades/semana-de-la-memoria-2026/', '/novedades/uniendo-voces-radioteatro-unq/',
  '/novedades/nuevas-aulas-biblioteca-2024/', '/novedades/ampliacion-edilicia-2022/', '/novedades/nueva-tecnicatura-ciencia-de-datos-ia-2027/',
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
  '/assets/planes/plan-ciencia-de-datos-e-ia-res-2730-22.pdf',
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
    downloadedHd: res.filter((u) => u.includes('hero-inst-hd-')),
    downloaded4k: res.filter((u) => u.includes('hero-inst-4k-')),
    downloadedSd: res.filter((u) => u.includes('hero-inst-sd-')),
  };
});
const transferBytes = (page) => page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const res = performance.getEntriesByType('resource');
  return (nav?.transferSize || 0) + res.reduce((a, r) => a + (r.transferSize || 0), 0);
});

(async () => {
  const browser = await chromium.launch();
  // El modo Automático depende de la hora real: la suite general fija
  // Día manual para no depender de cuándo corre (local o CI). El bloque
  // de modos desactiva el forzado y simula la hora con page.clock.
  let forceDia = true;
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const ctx = await newContext(options);
    if (forceDia) await ctx.addInitScript(() => { try { localStorage.setItem('isfdyt24-mode', 'dia'); } catch (e) {} });
    return ctx;
  };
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
  check('pie sin número de versión', !(await page.textContent('footer')).match(/v\d+\.\d+\.\d+/));

  // P0-02 desktop: 4K, rotación 1→2, solo toma 1 descargada.
  const vDesk = await videoInfo(page);
  check('P0-02 desktop: currentSrc = hero-inst-hd-1.mp4', (vDesk?.currentSrc || '').includes('hero-inst-hd-1.mp4'), vDesk?.currentSrc);
  check('P0-02 desktop: videoWidth 1280 (720p, no 4K)', vDesk?.videoWidth === 1280, `videoWidth=${vDesk?.videoWidth}`);
  check('P0-02 desktop: solo la toma 1 descargada', vDesk?.downloadedHd.length === 1 && vDesk.downloadedHd[0].includes('hero-inst-hd-1'), JSON.stringify(vDesk?.downloadedHd));
  check('P0-02 desktop: 0 descargas hero-inst-4k-* (4K eliminado)', vDesk?.downloaded4k.length === 0, JSON.stringify(vDesk?.downloaded4k));
  check('video hero SIN controles', vDesk?.hasControls === false);
  await page.evaluate(() => { document.querySelector('[data-hero-video]').dispatchEvent(new Event('ended')); });
  await page.waitForTimeout(1200);
  const vDesk2 = await videoInfo(page);
  check('P0-02 desktop: al terminar pasa a la toma 2', (vDesk2?.currentSrc || '').includes('hero-inst-hd-2.mp4'), vDesk2?.currentSrc);

  // D-02/D-05 desktop: hero de altura natural, "24" dentro del hero,
  // video reproduciendo con progreso y toma 1 de 3.
  const heroDesk = await page.evaluate(() => {
    const h = document.querySelector('.hero').getBoundingClientRect();
    const v = document.querySelector('[data-hero-video]').getBoundingClientRect();
    const g = document.querySelector('.hero-heritage').getBoundingClientRect();
    const vid = document.querySelector('[data-hero-video]');
    return { heroTop: Math.round(h.top), heroBottom: Math.round(h.bottom), heroH: Math.round(h.height),
      videoTop: Math.round(v.top), videoH: Math.round(v.height),
      giant: { l: Math.round(g.left), r: Math.round(g.right), t: Math.round(g.top), b: Math.round(g.bottom) },
      hero: { l: Math.round(h.left), r: Math.round(h.right), t: Math.round(h.top), b: Math.round(h.bottom) },
      vh: window.innerHeight, iw: window.innerWidth, currentTime: vid.currentTime, paused: vid.paused,
      take: document.querySelector('[data-hero-take]')?.textContent || null,
      progress: document.querySelector('[data-hero-progress]') ? 'presente' : null,
      caption: document.querySelector('.hero-photo figcaption')?.textContent || '' };
  });
  check('v2.0.0 desktop: tarjeta Desde 1968 dentro del hero', heroDesk.giant.l >= heroDesk.hero.l && heroDesk.giant.r <= heroDesk.hero.r && heroDesk.giant.t >= heroDesk.hero.t && heroDesk.giant.b <= heroDesk.hero.b, JSON.stringify(heroDesk.giant) + ' hero ' + JSON.stringify(heroDesk.hero));
  let playing = false;
  try {
    await page.waitForFunction(() => { const v = document.querySelector('[data-hero-video]'); return v && v.currentTime > 0 && !v.paused; }, { timeout: 8000 });
    playing = true;
  } catch { playing = false; }
  check('D-05 desktop: video reproduciendo (currentTime > 0)', playing, `t=${heroDesk.currentTime.toFixed(2)} paused=${heroDesk.paused}`);
  check('v1.4.0 desktop: sin etiqueta técnica de toma ni barra de progreso', heroDesk.take === null && heroDesk.progress === null, `take=${heroDesk.take} progress=${heroDesk.progress}`);
  check('v1.4.0 desktop: pie del video sin autorreferencias', !/generad|upscale|4K|máster|Toma \d/i.test(heroDesk.caption), heroDesk.caption);
  // v1.3.0 (V-02): <source> EN EL HTML (no solo JS): el navegador elige por
  // media query y descarga desde el parseo. Atributos de arranque inmediato.
  const heroSources = await page.evaluate(() => {
    const v = document.querySelector('[data-hero-video]');
    return {
      sources: [...v.querySelectorAll('source')].map((s) => ({ src: s.getAttribute('src'), media: s.getAttribute('media') || '', type: s.getAttribute('type') })),
      attrs: { autoplay: v.hasAttribute('autoplay'), muted: v.muted, playsinline: v.hasAttribute('playsinline'), preload: v.getAttribute('preload'), controls: v.hasAttribute('controls') },
    };
  });
  check('v1.2 video: <source> HD con media (min-width: 1024px) en el HTML', heroSources.sources.some((x) => x.src.includes('hero-inst-hd-1.mp4') && x.media.includes('min-width: 1024px') && x.type === 'video/mp4'), JSON.stringify(heroSources.sources));
  check('v1.2 video: <source> SD sin media como respaldo en el HTML', heroSources.sources.some((x) => x.src.includes('hero-inst-sd-1.mp4') && x.media === ''), JSON.stringify(heroSources.sources));
  check('v1.2 video: autoplay + muted + playsinline + preload auto, sin controls', heroSources.attrs.autoplay && heroSources.attrs.muted && heroSources.attrs.playsinline && heroSources.attrs.preload === 'auto' && !heroSources.attrs.controls, JSON.stringify(heroSources.attrs));
  // v1.3.0: currentTime AVANZA (no solo > 0): dos muestras con 2 s de distancia.
  const ct1 = await page.evaluate(() => document.querySelector('[data-hero-video]').currentTime);
  await page.waitForTimeout(2000);
  const ct2 = await page.evaluate(() => { const v = document.querySelector('[data-hero-video]'); return { t: v.currentTime, paused: v.paused }; });
  check('v1.2 desktop: currentTime avanza (t+2s > t)', ct2.t > ct1 + 0.5 && !ct2.paused, `t1=${ct1.toFixed(2)} t2=${ct2.t.toFixed(2)} paused=${ct2.paused}`);
  // v1.3.0 (V-03): primer frame en Slow 4G. En v1.1.0 el 4K no daba el
  // primer frame en 20 s; el HD de 3,7 MB tiene que darlo en < 25 s.
  const slowFirstFrame = async (label, vp, isMobile) => {
    const ctx = await browser.newContext({ viewport: vp, ...(isMobile ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1', isMobile: true, hasTouch: true } : {}) });
    const sp = await ctx.newPage();
    const cdp = await ctx.newCDPSession(sp);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 50 * 1024, uploadThroughput: 20 * 1024 });
    const t0 = Date.now();
    await sp.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    let at = null;
    try {
      await sp.waitForFunction(() => { const v = document.querySelector('[data-hero-video]'); return v && v.currentTime > 0; }, { timeout: 25000 });
      at = Date.now() - t0;
    } catch { at = null; }
    await ctx.close();
    return { label, at };
  };
  const ffDesk = await slowFirstFrame('desktop-HD', { width: 1440, height: 900 }, false);
  check('v1.2 Slow 4G desktop: primer frame HD en < 25 s (4K: ninguno en 20 s)', ffDesk.at !== null && ffDesk.at < 25000, `primer frame a los ${ffDesk.at === null ? 'NUNCA' : (ffDesk.at / 1000).toFixed(1) + ' s'}`);
  const ffMob = await slowFirstFrame('mobile-SD', { width: 390, height: 844 }, true);
  check('v1.2 Slow 4G móvil: primer frame SD en < 25 s (antes 13,3 s)', ffMob.at !== null && ffMob.at < 25000, `primer frame a los ${ffMob.at === null ? 'NUNCA' : (ffMob.at / 1000).toFixed(1) + ' s'}`);
  check('v1.4.0 desktop: pie del video institucional, sin datos técnicos', heroDesk.caption.includes('Pasaje Crámer 471') && !/generad|1080p|4K|Toma/i.test(heroDesk.caption), heroDesk.caption.slice(0, 160));
  check('D-05 desktop: video visible en el primer viewport', heroDesk.videoTop < heroDesk.vh && heroDesk.videoH >= 300, `top=${heroDesk.videoTop} h=${heroDesk.videoH}`);
  check('v1.2 desktop: video con >=250 px visibles al cargar (antes 137)', heroDesk.vh - heroDesk.videoTop >= 250, `visibles=${heroDesk.vh - heroDesk.videoTop}px top=${heroDesk.videoTop}`);

  // D-01: grilla uniforme — 9 tarjetas, alturas parejas, sin hueco gigante.
  const grid = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.careers-section .career-card:not(.career-cta-tile)')];
    const hs = cards.map((c) => Math.round(c.getBoundingClientRect().height));
    const cols = cards.map((c) => Math.round(c.getBoundingClientRect().left));
    const sec = document.querySelector('.careers-section').getBoundingClientRect();
    const cal = document.querySelector('.stats-strip').getBoundingClientRect();
    return { n: cards.length, minH: Math.min(...hs), maxH: Math.max(...hs), hs, distinctLefts: [...new Set(cols)].length, gapToCalendar: Math.round(cal.top - sec.bottom) };
  });
  check(`D-01: ${CAREER_COUNT + 1} tarjetas (${CAREER_COUNT} + orientación)`, grid.n === CAREER_COUNT, `${grid.n} con foto`);
  check('D-01: alturas parejas (máx/mín < 1.6)', grid.maxH / grid.minH < 1.6, `min=${grid.minH} max=${grid.maxH}`);
  check('v2.0.0: 3 columnas editoriales uniformes', grid.distinctLefts === 3, `${grid.distinctLefts}`);
  check('v2.0.0: carreras seguidas por banda de estadísticas', grid.gapToCalendar < 150, `gap=${grid.gapToCalendar}px`);

  // P1-01: sin solape año/título en los 3 hitos.
  const tl = await page.evaluate(() => [...document.querySelectorAll('.timeline-item')].map((it) => {
    const y = it.querySelector('strong').getBoundingClientRect();
    const t = it.querySelector('h3').getBoundingClientRect();
    return { yearRight: Math.round(y.right), titleLeft: Math.round(t.left) };
  }));
  check('P1-01: sin solape año/título en los 3 hitos', tl.every((r) => r.yearRight < r.titleLeft), JSON.stringify(tl));

  // v2.0.0: logo original sin estirar; cabecera 56, pie 64.
  const logos = await page.evaluate(() => ({
    header: document.querySelector('.brand-logo').getBoundingClientRect().width,
    headerNatural: document.querySelector('.brand-logo').naturalWidth,
    footer: document.querySelector('.footer-brand img').getBoundingClientRect().width,
  }));
  check('v2.0.0: logo original natural 99, cabecera 56 / pie 64 sin estirar', logos.headerNatural === 99 && logos.header === 56 && logos.footer === 64, JSON.stringify(logos));
  // D-03: heroes internos compactos.
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const ph = await page.evaluate(() => {
    const el = document.querySelector('.page-hero');
    const h1 = document.querySelector('.page-hero h1');
    const lead = document.querySelector('.page-hero p');
    return { h: Math.round(el.getBoundingClientRect().height), leadW: Math.round(lead.getBoundingClientRect().width), h1: h1.textContent.trim() };
  });
  check('D-03: hero interno compacto (< 460 px de alto, base PC 17px)', ph.h < 460, `${ph.h}px`);
  check('D-03: lead a lo ancho (> 500 px)', ph.leadW > 500, `${ph.leadW}px`);
  // D-10: pie sin metadato del logo.
  const footerText = await page.textContent('footer');
  check('D-10: pie sin "logo-chico.png" visible', !footerText.includes('logo-chico.png'), footerText.slice(0, 80));
  // D-04: scroll a #comparador sin que la píldora tape el título.
  await page.goto(BASE + '/carreras/analisis-de-sistemas/#comparador', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.querySelector('#comparador').scrollIntoView());
  await page.waitForTimeout(900);
  const anchorPos = await page.evaluate(() => {
    const head = document.querySelector('[data-header]').getBoundingClientRect();
    const sec = document.querySelector('#comparador').getBoundingClientRect();
    const h2 = document.querySelector('#comparador h2').getBoundingClientRect();
    return { headerBottom: Math.round(head.bottom), secTop: Math.round(sec.top), h2Top: Math.round(h2.top) };
  });
  check('D-04: #comparador queda bajo la cabecera (no tapado)', anchorPos.h2Top > anchorPos.headerBottom + 10, JSON.stringify(anchorPos));

  // P2-04: CTA final compacto con 3 pasos; baldosa con 5 áreas (home).
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const cta = await page.evaluate(() => {
    const sec = document.querySelector('.enrollment-cta');
    const steps = [...document.querySelectorAll('.enrollment-steps li')].map((li) => li.textContent.trim());
    const areas = [...document.querySelectorAll('.career-areas li')].map((li) => li.textContent.trim());
    return { h: Math.round(sec.getBoundingClientRect().height), steps, areas };
  });
  check('P2-04: CTA final con los 3 pasos', cta.steps.length === 3 && cta.steps[0].includes('Elegí tu carrera') && cta.steps[2].includes('Acercate a la sede'), JSON.stringify(cta.steps));
  check('P2-04: CTA final compacto (sin ~600 px de vacío)', cta.h < 560, `${cta.h}px (antes ~778 px: padding 8rem + min-height 58vh)`);
  check('P2-04: baldosa con áreas y conteos derivados de los datos', cta.areas.length === AREA_EXPECTED.length && AREA_EXPECTED.every((a) => cta.areas.includes(`${a.label} · ${a.n}`)), JSON.stringify(cta.areas));

  // ---------- v2.0.0 — EDITORIAL: crema/navy/dorado + AA medido ----------
  const editorial = await page.evaluate(() => {
    const cs = (sel, prop) => { const el = document.querySelector(sel); return el ? getComputedStyle(el)[prop] : ''; };
    const rect = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; };
    return {
      bodyBg: cs('body','backgroundColor'), heroBg: cs('.hero','backgroundImage'),
      h1: document.querySelector('.hero h1')?.textContent.replace(/\s+/g,' ').trim() || '',
      h1Font: cs('.hero h1','fontFamily'), h1Color: cs('.hero h1','color'), h1Size: parseFloat(cs('.hero h1','fontSize')),
      em: document.querySelector('.hero h1 em')?.textContent.trim() || '', emColor: cs('.hero h1 em','color'), emStyle: cs('.hero h1 em','fontStyle'),
      leadColor: cs('.hero-lead','color'), facts: document.querySelectorAll('.hero-fact').length,
      heritage: document.querySelector('.hero-heritage')?.textContent.replace(/\s+/g,' ').trim() || '',
      caption: document.querySelector('.hero-photo figcaption')?.textContent || '',
      cardBg: cs('.careers-section .career-card','backgroundColor'), cardBorder: cs('.careers-section .career-card','borderTopColor'),
      areaColor: cs('.careers-section .career-area','color'), nameFont: cs('.careers-section .career-name','fontFamily'),
      statsBg: cs('.stats-strip','backgroundImage'), statColor: cs('.stat strong','color'), statFont: cs('.stat strong','fontFamily'),
      quick: document.querySelectorAll('.quick-info article').length, footerBg: cs('.site-footer','backgroundImage'),
      canvas: !!document.querySelector('[data-hero-canvas], .hero-aurora, .careers-section--dark'),
      heroRect: rect('.hero'), careersRect: rect('.careers-section'), statsRect: rect('.stats-strip'),
    };
  });
  check('editorial día: fondo crema apenas oscuro, hero claro con cielo diurno', editorial.bodyBg === 'rgb(245, 240, 228)' && editorial.heroBg.includes('rgb(249, 244, 232)'), JSON.stringify({body:editorial.bodyBg,hero:editorial.heroBg}));
  check('v2.0.0 editorial: H1 serif navy grande «Formá tu futuro en Bernal»', editorial.h1.includes('Formá tu') && editorial.h1.includes('futuro') && editorial.h1.includes('en Bernal') && /Baskerville|Georgia|serif/i.test(editorial.h1Font) && editorial.h1Color === 'rgb(4, 29, 56)' && editorial.h1Size >= 48, JSON.stringify(editorial));
  check('v2.0.0 editorial: «futuro» dorado itálica con contraste AA', editorial.em === 'futuro' && editorial.emStyle === 'italic' && contrastRatio(parseRgb(editorial.emColor), parseRgb(editorial.bodyBg)) >= 4.5, `${editorial.emColor} ratio=${contrastRatio(parseRgb(editorial.emColor), parseRgb(editorial.bodyBg)).toFixed(2)}`);
  check('v2.0.0 editorial: lead AA sobre crema', contrastRatio(parseRgb(editorial.leadColor), parseRgb(editorial.bodyBg)) >= 4.5, `${editorial.leadColor} ratio=${contrastRatio(parseRgb(editorial.leadColor), parseRgb(editorial.bodyBg)).toFixed(2)}`);
  check('v2.0.0 editorial: 3 datos con iconos + tarjeta Desde 1968', editorial.facts === 3 && editorial.heritage.includes('Desde 1968') && editorial.heritage.includes('Más de 55 años'), JSON.stringify({facts:editorial.facts,heritage:editorial.heritage}));
  check('editorial día: tarjetas crema claro, área dorada AA, nombre serif', editorial.cardBg === 'rgb(253, 250, 242)' && contrastRatio(parseRgb(editorial.areaColor), parseRgb(editorial.cardBg)) >= 4.5 && /Baskerville|Georgia|serif/i.test(editorial.nameFont), JSON.stringify({card:editorial.cardBg,area:editorial.areaColor,ratio:contrastRatio(parseRgb(editorial.areaColor), parseRgb(editorial.cardBg)).toFixed(2),font:editorial.nameFont}));
  check('editorial: stats navy con números dorados serif AA', editorial.statsBg.includes('rgb(4, 29, 56)') && /Baskerville|Georgia|serif/i.test(editorial.statFont) && contrastRatio(parseRgb(editorial.statColor), [4, 29, 56]) >= 4.5, JSON.stringify({bg:editorial.statsBg,color:editorial.statColor,ratio:contrastRatio(parseRgb(editorial.statColor), [4, 29, 56]).toFixed(2)}));
  check('editorial: 3 columnas rápidas y pie navy', editorial.quick === 3 && editorial.footerBg.includes('rgb(4, 29, 56)'), JSON.stringify({quick:editorial.quick,footer:editorial.footerBg}));
  check('v2.0.0 editorial: sin canvas/aurora/carreras oscuras de versiones previas', editorial.canvas === false, String(editorial.canvas));

  // P2-05: día una sola vez por tarjeta (home).
  const newsHome = await page.evaluate(() => [...document.querySelectorAll('.news-card')].map((c) => c.querySelector('.news-thumb').textContent.replace(/\s+/g, ' ').trim()));
  check(`P2-05 home: "${NEWS_FIRST.day}" + "${NEWS_FIRST.dateShort}" (día una sola vez)`, newsHome[0] === NEWS_FIRST.day + NEWS_FIRST.dateShort, JSON.stringify(newsHome));

  // P2-12: skeleton + width/height en imgs de carrera.
  const skel = await page.evaluate(() => {
    const el = document.querySelector('.career-card-photo');
    const cs = getComputedStyle(el);
    const imgs = [...document.querySelectorAll('.career-card-photo img')].map((i) => ({ w: i.getAttribute('width'), h: i.getAttribute('height') }));
    return { bg: cs.backgroundImage, bgColor: cs.backgroundColor, imgs };
  });
  check('P2-12: skeleton neutro en .career-card-photo (no blanco, no celeste)', skel.bg.includes('gradient') || skel.bgColor === 'rgb(237, 227, 207)' || skel.bgColor === 'rgb(246, 241, 232)', `${skel.bg.slice(0, 40)} ${skel.bgColor}`);
  check('v1.4.0 P2-12: imgs de carrera con width/height 1280×720', skel.imgs.every((i) => i.w === '1280' && i.h === '720'), JSON.stringify(skel.imgs.slice(0, 2)));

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
  // D-12: resumen por año + fuente completa sin advertencias.
  const planSum = await page.evaluate(() => ({
    blocks: [...document.querySelectorAll('.plan-summary > div')].map((d) => d.textContent.replace(/\s+/g, ' ').trim()),
    source: document.querySelector('.plan-download')?.parentElement?.textContent || '',
  }));
  check('D-12: resumen del plan por año (3 años en Sistemas)', planSum.blocks.length === 3 && planSum.blocks[0].includes('Primer año') && planSum.blocks[0].includes('materias'), JSON.stringify(planSum.blocks));
  check('D-12: resumen con horas por año', planSum.blocks.join(' ').includes('hs en total'), JSON.stringify(planSum.blocks));
  const srcLine = await page.evaluate(() => [...document.querySelectorAll('.container > p.muted')].map((p) => p.textContent).join(' '));
  check('D-12: fuente = PDF oficial completo, sin "parcial"', srcLine.includes('PDF original completo') && !srcLine.toLowerCase().includes('parcial'), srcLine.slice(0, 160));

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

  // Filtros (regresión): técnica → N (derivado de los datos, no hardcodeado).
  await page.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('[data-filter="tecnica"]');
  await page.waitForTimeout(400);
  const filt = await page.evaluate(() => ({
    count: document.querySelector('[data-finder-count]')?.textContent,
    visible: [...document.querySelectorAll('[data-career-list] [data-area]')].filter((c) => !c.hidden).length,
  }));
  const tecnicaLabel = TECNICA_COUNT === 1 ? '1 carrera' : `${TECNICA_COUNT} carreras`;
  check(`regresión: filtro técnica → ${tecnicaLabel}`, filt.count === tecnicaLabel && filt.visible === TECNICA_COUNT, JSON.stringify(filt));

  // ---------- RUTAS / PDFS (request) ----------
  const req = await pwRequest.newContext();
  let okRoutes = 0;
  for (const r of ROUTES_200) {
    const res = await req.get(BASE + r);
    if (res.status() === 200) okRoutes++;
    else console.log(`  ruta ${r} → ${res.status()}`);
  }
  check(`regresión: todas las rutas 200 (${ROUTES_200.length} rutas)`, okRoutes === ROUTES_200.length, `${okRoutes}/${ROUTES_200.length}`);
  const res404 = await req.get(BASE + '/ruta-que-no-existe-xyz/');
  check('P2-01: ruta inexistente responde 404', res404.status() === 404, `${res404.status()}`);
  let okPdfs = 0;
  for (const p of PDFS) {
    const res = await req.get(BASE + p);
    if (res.status() === 200) okPdfs++;
    else console.log(`  pdf ${p} → ${res.status()}`);
  }
  check('regresión: 11/11 PDFs 200 (10 planes + planilla)', okPdfs === PDFS.length, `${okPdfs}/${PDFS.length}`);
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
  // D-07: un solo mensaje claro + typo del checklist.
  const cd = await page.evaluate(() => ({
    status: document.querySelector('[data-countdown-status]')?.textContent,
    label: document.querySelector('[data-countdown-label]')?.textContent,
    checklist: [...document.querySelectorAll('.checklist-item span')].map((el) => el.textContent),
  }));
  // D-07: estado según fecha oficial (apertura 24/11/2026, receso
  // 30/12/2026–11/02/2027, reapertura 12/02/2027): nunca fecha vencida.
  const nowD07 = new Date();
  const expD07 = nowD07 < new Date('2026-11-24T09:00:00-03:00')
    ? ['Inscripción 2027: todavía no abrió', 'La inscripción abre en']
    : nowD07 < new Date('2026-12-30T00:00:00-03:00')
      ? ['Inscripción abierta · hasta el 30/12/2026', 'Faltan para el receso']
      : nowD07 < new Date('2027-02-12T09:00:00-03:00')
        ? ['Receso · sin atención hasta el 11/02/2027', 'Faltan para la reapertura']
        : ['Inscripción 2027 en curso', 'Inscripción abierta'];
  check(`D-07: estado único "${expD07[0]}"`, cd.status === expD07[0], cd.status);
  check(`D-07: etiqueta "${expD07[1]}"`, cd.label === expD07[1], cd.label);
  check('D-07: checklist sin ").Descargar" pegado', cd.checklist.every((t) => !t.includes(').Descargar')) && cd.checklist.some((t) => t.includes('). Descargar')), JSON.stringify(cd.checklist[3]));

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
  check(`P2-05 novedades: miniatura "${NEWS_FIRST.day}" + "${NEWS_FIRST.dateShort}"`, nov.thumbs[0] === NEWS_FIRST.day + NEWS_FIRST.dateShort, JSON.stringify(nov.thumbs.slice(0, 2)));
  check('P2-05 novedades: sin <time> duplicado en la tarjeta', nov.timesInCards === 0, `${nov.timesInCards}`);
  await page.goto(BASE + `/novedades/${NEWS_FIRST.slug}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const fichaTime = await page.$eval(`time[datetime="${NEWS_FIRST.iso}"]`, (t) => t.textContent).catch(() => null);
  check('P2-05 ficha: <time datetime> presente', fichaTime === NEWS_FIRST.dateLabel, fichaTime);
  await page.goto(BASE + '/novedades/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.click('[data-news-open] >> nth=0');
  await page.waitForTimeout(500);
  const modalDate = await page.$eval('[data-news-date]', (el) => el.textContent).catch(() => null);
  check('P2-05 modal: fecha visible en vista rápida', modalDate === NEWS_FIRST.dateLabel, modalDate);
  await page.keyboard.press('Escape');

  // Calendario (regresión) + P2-02 se verifica en móvil.
  await page.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const cal = await page.evaluate(() => {
    const days = [...document.querySelectorAll('[data-calendar-grid] .cal-day')];
    const today = document.querySelector('[data-calendar-grid] .cal-day--today');
    const banner = document.querySelector('[data-calendar-month-banner]');
    return {
      month: document.querySelector('[data-calendar-month]')?.textContent,
      days: days.length,
      dayH: days.length ? Math.round(days[7].getBoundingClientRect().height) : 0,
      todayBadge: today?.querySelector('.cal-today-badge')?.textContent || null,
      bannerVisible: banner ? !banner.hidden : false,
      bannerText: banner?.textContent || '',
    };
  });
  check('regresión: calendario mensual renderiza', cal.days > 27 && (cal.month || '').length > 3, `${cal.month} ${cal.days} días`);
  check('D-06: celdas compactas (≤ 60 px de alto)', cal.dayH > 0 && cal.dayH <= 60, `${cal.dayH}px`);
  check('D-06: hoy lleva etiqueta "Hoy"', cal.todayBadge === 'Hoy', `${cal.todayBadge} (mes: ${cal.month})`);
  check('D-06: banner de mes completo en diciembre', cal.bannerVisible && cal.bannerText.includes('durante todo diciembre'), cal.bannerText.slice(0, 120));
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
  check('P2-10: Google Maps pin responde (200, o 403 anti-bot)', gm === 200 || gm === 403, `${gm} (403 = bloqueo anti-bot de Google al fetch sin sesión, no un enlace roto)`);
  console.log('NOTE P2-10: la verificación manual con sesión (abrir el grupo y el pin) queda pendiente para el agente principal.');

  // Sin marquesina / sin ClientRouter (regresión, grep sobre dist).
  const distHtml = fs.readdirSync('dist', { recursive: true }).filter((f) => String(f).endsWith('.html'));
  let marquee = 0, router = 0;
  for (const f of distHtml) {
    const s = fs.readFileSync(`dist/${f}`, 'utf8');
    if (/<marquee/i.test(s)) marquee++;
    if (/ClientRouter/i.test(s)) router++;
  }
  check(`regresión: sin marquesina en ${distHtml.length} páginas`, marquee === 0, `${marquee}`);
  check(`regresión: sin ClientRouter en ${distHtml.length} páginas`, router === 0, `${router}`);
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

  // ---------- CONTACTO / MAPA (D-08, D-09) ----------
  const pmap = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(pmap, 'contacto');
  // Retrasar el iframe 3 s: el mapa estático debe estar visible desde el inicio.
  await pmap.route('**/export/embed.html*', async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  await pmap.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await pmap.waitForTimeout(1500);
  const mapStatic = await pmap.evaluate(() => {
    const el = document.querySelector('[data-map-static]');
    const img = el?.querySelector('img');
    return el ? { visible: el.getBoundingClientRect().height > 0, imgOk: img?.complete && img.naturalWidth > 0, text: el.textContent.trim().slice(0, 80) } : null;
  });
  check('D-08: mapa estático visible a 1,5 s (con iframe retrasado)', mapStatic?.visible === true && mapStatic.imgOk === true, JSON.stringify(mapStatic));
  check('D-08: placeholder con dirección y enlace a OSM', (mapStatic?.text || '').includes('Crámer 471') && (mapStatic?.text || '').includes('OpenStreetMap'), mapStatic?.text);
  await pmap.waitForTimeout(4500);
  // v1.3.0 (A-03): el placeholder se retira SOLO si el iframe cargó de
  // verdad. En la VM OSM no responde: el fetch de sonda falla, el iframe
  // se elimina y el estático queda. En producción OSM responde: el iframe
  // carga y el estático se retira. El check acepta ambos estados
  // coherentes, no el estado roto (estático borrado con iframe fallido).
  const mapFinal = await pmap.evaluate(() => {
    const st = document.querySelector('[data-map-static]');
    const fr = document.querySelector('.map-frame iframe');
    return { staticGone: st === null, iframeSrc: fr ? (fr.getAttribute('src') || '') : null };
  });
  // v1.4.0: con carga diferida del mapa, un tercer estado es válido: el
  // estático visible y el iframe todavía sin src (la sonda a OSM aún no
  // se disparó porque el mapa no se acercó a la vista). Lo roto sigue
  // siendo estático borrado con iframe fallido.
  check('D-08/v1.3 A-03: placeholder se retira solo si el iframe cargó; si OSM falla, queda el estático', (mapFinal.staticGone && (mapFinal.iframeSrc || '').includes('openstreetmap')) || (!mapFinal.staticGone && (mapFinal.iframeSrc === null || mapFinal.iframeSrc === '')), JSON.stringify(mapFinal));
  await pmap.click('[data-map-pin]');
  await pmap.waitForTimeout(400);
  const popupVis = await pmap.evaluate(() => !document.querySelector('[data-map-popup]').hidden);
  check('regresión: pin del mapa abre el popup', popupVis);
  const iframeLoading = await pmap.evaluate(() => document.querySelector('.map-frame iframe')?.getAttribute('loading') ?? 'sin-iframe');
  check('D-08: iframe del mapa SIN lazy (eager)', iframeLoading === null || iframeLoading === 'sin-iframe', `loading=${iframeLoading}`);
  // D-09: tarjetas de contacto con alturas parejas.
  const cardHs = await pmap.evaluate(() => [...document.querySelectorAll('.info-grid .info-card')].map((c) => Math.round(c.getBoundingClientRect().height)));
  check('D-09: tarjetas de contacto parejas (máx-mín < 80 px)', Math.max(...cardHs) - Math.min(...cardHs) < 80, JSON.stringify(cardHs));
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
  check('P0-02 móvil: currentSrc = hero-inst-sd-1.mp4', (vMob?.currentSrc || '').includes('hero-inst-sd-1.mp4'), vMob?.currentSrc);
  const vMobH = await mob.evaluate(() => { const v = document.querySelector('[data-hero-video]'); return { w: v.videoWidth, h: v.videoHeight }; });
  check('P0-02 móvil: toma SD 854×480 (no 4K)', vMobH.w === 854 && vMobH.h === 480, `${vMobH.w}×${vMobH.h}`);
  check('P0-02 móvil: 0 descargas hero-inst-hd-* (móvil usa SD)', vMob?.downloadedHd.length === 0, JSON.stringify(vMob?.downloadedHd));
  check('P0-02 móvil: 0 descargas hero-inst-4k-* (4K eliminado)', vMob?.downloaded4k.length === 0, JSON.stringify(vMob?.downloaded4k));
  check('P0-02 móvil: toma SD descargada', vMob?.downloadedSd.length === 1, JSON.stringify(vMob?.downloadedSd));
  // P1-08: peso carga fresca móvil.
  const bytesMob = await transferBytes(mob);
  check('v2.0.0 P1-08: carga fresca móvil ≤ 1,24 MB (no peor que v1.4.1)', bytesMob <= 1.24 * 1024 * 1024, `${(bytesMob / 1048576).toFixed(2)} MB`);
  // P1-07 + P2-09 móvil.
  const heroMob = await mob.evaluate(() => {
    const h = document.querySelector('.hero').getBoundingClientRect();
    const v = document.querySelector('[data-hero-video]').getBoundingClientRect();
    const g = document.querySelector('.hero-heritage').getBoundingClientRect();
    const label = document.querySelector('.countdown-label');
    return { heroH: Math.round(h.height), videoTop: Math.round(v.top), videoH: Math.round(v.height),
      giant: { l: Math.round(g.left), r: Math.round(g.right), t: Math.round(g.top), b: Math.round(g.bottom) },
      hero: { l: Math.round(h.left), r: Math.round(h.right), t: Math.round(h.top), b: Math.round(h.bottom) },
      vh: window.innerHeight, iw: window.innerWidth,
      labelVisible: label ? getComputedStyle(label).display !== 'none' : false };
  });
  check('v2.0.0 móvil: tarjeta Desde 1968 dentro del hero', heroMob.giant.l >= heroMob.hero.l && heroMob.giant.r <= heroMob.hero.r && heroMob.giant.t >= heroMob.hero.t && heroMob.giant.b <= heroMob.hero.b, JSON.stringify(heroMob.giant));
  check('v2.0.0 móvil: video editorial de 390 px', heroMob.videoH === 390, `h=${heroMob.videoH}`);
  // v1.3.0 (V-04): en móvil el video YA entra en el primer viewport al
  // cargar (antes top 1295 px, bajo el pliegue): reproduce sin scrollear.
  check('v1.2 móvil: video dentro del primer viewport al cargar', heroMob.videoTop < heroMob.vh, `top=${heroMob.videoTop} vh=${heroMob.vh}`);
  check('v1.2 móvil: video con >=100 px visibles al cargar (antes 0)', heroMob.vh - heroMob.videoTop >= 100, `visibles=${heroMob.vh - heroMob.videoTop}px top=${heroMob.videoTop}`);
  const mobPlaying = await mob.evaluate(() => { const v = document.querySelector('[data-hero-video]'); const r = v.getBoundingClientRect(); return { t: v.currentTime, paused: v.paused, inView: r.top >= 0 && r.top < window.innerHeight }; });
  check('v1.2 móvil: video reproduce al cargar, sin scroll', mobPlaying.t > 0 && !mobPlaying.paused && mobPlaying.inView, JSON.stringify(mobPlaying));
  check('D-07 móvil: etiqueta de la cuenta regresiva visible (no oculta)', heroMob.labelVisible);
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
    const headerBottom = Math.round(document.querySelector('[data-header]').getBoundingClientRect().bottom);
    return { open: panel.dataset.open, aria: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight, links, distinctTops: new Set(tops).size === tops.length, bodyOverflow, headerBottom };
  });
  check('P0-01: menú abre (aria-expanded true)', menu.open === 'true' && menu.aria === 'true');
  check('P0-01: un enlace por línea (tops distintos)', menu.distinctTops, JSON.stringify(menu.links.map((l) => l.top)));
  check('P0-01: área táctil ≥ 44 px por enlace', menu.links.every((l) => l.h >= 44), JSON.stringify(menu.links.map((l) => l.h)));
  check('P0-01: panel cubre el viewport (empieza bajo la cabecera)', Math.abs(menu.top - menu.headerBottom) <= 1 && menu.bottom >= menu.vh - 10, `top=${menu.top} headerBottom=${menu.headerBottom} bottom=${menu.bottom} vh=${menu.vh}`);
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
    const el = document.querySelector('.career-card-photo');
    const cs = getComputedStyle(el);
    return { neutral: cs.backgroundColor === 'rgb(237, 227, 207)' || cs.backgroundColor === 'rgb(246, 241, 232)' || cs.backgroundImage.includes('gradient') };
  });
  check('P2-12 móvil: skeleton neutro visible sin scroll', clsBefore.neutral);
  await mob.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => { y += 400; window.scrollTo(0, y); if (y < document.body.scrollHeight) setTimeout(step, 120); else resolve(); };
      step();
    });
  });
  await mob.waitForTimeout(1500);
  const imgsLoaded = await mob.evaluate(() => [...document.querySelectorAll('.career-card-photo img')].filter((i) => i.complete && i.naturalWidth > 0).length);
  check(`P2-12 móvil: las ${IMAGE_COUNT} imágenes cargan tras scroll`, imgsLoaded === IMAGE_COUNT, `${imgsLoaded}/${IMAGE_COUNT}`);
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

  // D-13: contraste AA medido por script (color computado vs fondo real).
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
    const bgOf = (el) => {
      // Fondo real: color sólido o paradas del degradado (hero/bandas
      // usan background-image; backgroundColor computado = transparente).
      let n = el;
      while (n) {
        const cs = getComputedStyle(n);
        const stops = [...String(cs.backgroundImage || '').matchAll(/rgba?\([^)]+\)/g)].map((m) => m[0]).filter((s) => { const a = s.match(/rgba\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/); return !a || +a[1] >= 0.5; });
        if (stops.length) return stops;
        const bg = cs.backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return [bg];
        n = n.parentElement;
      }
      return ['rgb(245, 240, 228)'];
    };
    const out = {};
    const pairs = [
      ['lead', '.hero-lead'], ['desc', '.career-card-desc'], ['muted', '.news-card .muted'],
      ['caption', '.hero-photo figcaption'], ['footer', '.footer-bottom span'],
      ['hint', '.finder-count'], ['cite', '.quotes-item cite span'], ['meta', '.career-card-meta'],
    ];
    for (const [name, sel] of pairs) {
      const el = document.querySelector(sel);
      if (!el) { out[name] = null; continue; }
      out[name] = Number(Math.min(...bgOf(el).map((bg) => ratio(getComputedStyle(el).color, bg))).toFixed(2));
    }
    return out;
  });
  const badContrast = Object.entries(contrast).filter(([, v]) => v === null || v < 4.5);
  check('D-13: contraste AA ≥ 4,5:1 en 8 pares texto/fondo medidos', badContrast.length === 0, JSON.stringify(contrast));

  // Sin JS: contenido visible, póster, sin controles de comparación.
  const nojs = await browser.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  await nojs.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await nojs.waitForTimeout(1200);
  // La descarga del mp4 arranca al parsear (<source> en el HTML), pero la
  // entrada de performance puede tardar bajo carga: esperar a verla (5 s)
  // en vez de una foto fija a 1,2 s (run 2: mp4=0 con currentSrc ya puesto).
  try {
    await nojs.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('.mp4')), { timeout: 5000 });
  } catch { /* el check de abajo reporta mp4=0 */ }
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
  check('sin JS: póster presente y el video descarga desde el HTML (<source>)', nojsChecks.poster.includes('instituto-entrada-real-poster.jpg') && nojsChecks.mp4 >= 1 && !!nojsChecks.videoSrc, `poster=${nojsChecks.poster} mp4=${nojsChecks.mp4} src=${nojsChecks.videoSrc}`);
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
  check('P1-08 Slow 4G: título + CTAs + póster visibles a los 3 s', slow3s.h1Visible && slow3s.ctaVisible && slow3s.poster.includes('instituto-entrada-real-poster.jpg'), JSON.stringify(slow3s));
  check('regresión: FOUC 0 en Slow 4G (fondo papel desde el inicio)', slow3s.bodyBg === 'rgb(245, 240, 228)', slow3s.bodyBg);
  let loaded = false;
  for (let i = 0; i < 30; i++) {
    loaded = await slow.evaluate(() => document.readyState === 'complete');
    if (loaded) break;
    await slow.waitForTimeout(1000);
  }
  check('P1-08 Slow 4G: evento load disparado', loaded, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await slow.close();


  // ---------- v2.0.0 — SIN RESTOS FUTURISTAS / GLASS / TILT ----------
  const v1p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(v1p, 'v200-clean');
  await v1p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await v1p.waitForTimeout(2500);
  const clean200 = await v1p.evaluate(async () => {
    const href = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).find((h) => h.includes('_assets'));
    const css = href ? await (await fetch(href)).text() : '';
    const card = document.querySelector('.career-card');
    return {
      aurora: !!document.querySelector('.hero-aurora'), canvas: !!document.querySelector('[data-hero-canvas]'),
      darkCareers: !!document.querySelector('.careers-section--dark'), giant: !!document.querySelector('.hero-giant'),
      cardBg: card ? getComputedStyle(card).backgroundColor : '', backdrop: card ? getComputedStyle(card).backdropFilter : '',
      dead: ['hero--future','hero-aurora','careers-section--dark','hero-giant','aurora-blob'].filter((c) => css.includes(c)),
    };
  });
  check('v2.0.0 limpieza: sin aurora/canvas/carreras oscuras/numeral gigante', !clean200.aurora && !clean200.canvas && !clean200.darkCareers && !clean200.giant, JSON.stringify(clean200));
  check('limpieza: tarjeta crema sin glass/backdrop', clean200.cardBg === 'rgb(253, 250, 242)' && (clean200.backdrop === 'none' || clean200.backdrop === ''), JSON.stringify(clean200));
  check('v2.0.0 limpieza: CSS muerto futurista fuera del bundle', clean200.dead.length === 0, JSON.stringify(clean200.dead));
  await v1p.locator('.career-card').first().scrollIntoViewIfNeeded();
  await v1p.waitForTimeout(300);
  const cardBox200 = await v1p.locator('.career-card').first().boundingBox();
  if (cardBox200) {
    await v1p.mouse.move(cardBox200.x + cardBox200.width / 2, cardBox200.y + cardBox200.height / 2, { steps: 5 });
    await v1p.waitForTimeout(300);
    const tilt200 = await v1p.evaluate(() => document.querySelector('.career-card').style.transform);
    check('v2.0.0 limpieza: sin tilt 3D inline al hover', !/rotateX\(|rotateY\(/.test(tilt200), tilt200 || '(sin transform inline)');
  }
  await v1p.close();

  // ---------- v1.1.0 — IMAGEN/VIDEO, TIPOGRAFÍA, BOTONES, SELECCIÓN ----------
  // `page` (desktop) se cerró en la línea 474: esta sección usa página propia.
  const p110 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p110, 'v110');
  await p110.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(2500);
  // Escala rem única × base PC 17px (Leo 28/12: texto más grande en PC).
  const SCALE = [12, 14, 16, 20, 24, 32, 48, 64].map((v) => v * 17 / 16);
  const nearStep = (px) => SCALE.some((s) => Math.abs(px - s) <= 1);
  const betweenSteps = (px) => px >= SCALE[0] && px <= SCALE[SCALE.length - 1] && SCALE.some((s, i) => i + 1 < SCALE.length && px > SCALE[i] && px < SCALE[i + 1]);
  const lum2 = (rgb) => {
    const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio2 = (fg, bg) => {
    const p = (s) => s.replace(/[rgba()]/g, '').split(',').slice(0, 3).map(Number);
    const l1 = lum2(p(fg)), l2 = lum2(p(bg));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  // (1) Imagen principal nueva + videos: fuentes, póster, etiqueta, 200.
  const heroMedia = await p110.evaluate(async () => {
    const v = document.querySelector('[data-hero-video]');
    const img = v?.querySelector('img');
    const poster = new Image();
    poster.src = v?.getAttribute('poster') || '';
    await poster.decode().catch(() => {});
    const fb = new Image();
    fb.src = img?.getAttribute('src') || '';
    await fb.decode().catch(() => {});
    const head = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); return r.status; } catch { return 0; } };
    return {
      poster: v?.getAttribute('poster') || '',
      posterW: poster.naturalWidth, posterH: poster.naturalHeight,
      sources: (v?.dataset.heroSources || '').split('|'),
      sourcesSd: (v?.dataset.heroSourcesSd || '').split('|'),
      caption: document.querySelector('.hero-photo figcaption')?.textContent || '',
      fallbackAlt: img?.getAttribute('alt') || '',
      imgSrc: img?.getAttribute('src') || '', imgW: fb.naturalWidth, imgH: fb.naturalHeight,
      stHd1: await head('/assets/hero/hero-inst-hd-1.mp4'),
      stHd2: await head('/assets/hero/hero-inst-hd-2.mp4'),
      stHd3: await head('/assets/hero/hero-inst-hd-3.mp4'),
      stSd1: await head('/assets/hero/hero-inst-sd-1.mp4'),
      stSd2: await head('/assets/hero/hero-inst-sd-2.mp4'),
      stSd3: await head('/assets/hero/hero-inst-sd-3.mp4'),
      stOld1: await head('/assets/hero/hero-inst-4k-1.mp4'),
      stOldBib: await head('/assets/hero/hero-biblioteca.mp4'),
    };
  });
  check('v1.4.0 imagen principal: póster entrada real 1280×720', heroMedia.poster.includes('instituto-entrada-real-poster.jpg') && heroMedia.posterW === 1280 && heroMedia.posterH === 720, `${heroMedia.poster} ${heroMedia.posterW}×${heroMedia.posterH}`);
  // v1.1.0 (run 4): el respaldo era el webp de 1 MB y el navegador lo
  // descargaba aunque el video reprodujera: en Slow 4G demoraba el load
  // más de 30 s. Ahora es el póster jpg, que ya se descarga como póster
  // (misma URL = caché, 0 bytes extra). La imagen principal en alta
  // resolución sigue siendo la foto real de la entrada (2048×1152).
  check('v1.4.0 imagen principal: respaldo <img> póster jpg 1280×720', heroMedia.imgSrc.includes('instituto-entrada-real-poster.jpg') && heroMedia.imgW === 1280 && heroMedia.imgH === 720, `${heroMedia.imgSrc} ${heroMedia.imgW}×${heroMedia.imgH}`);
  check('v1.2 video: 3 tomas HD hero-inst-hd-1/2/3 (1080p, no 4K)', heroMedia.sources.length === 3 && heroMedia.sources.every((s) => s.includes('hero-inst-hd-')), JSON.stringify(heroMedia.sources));
  check('v1.2 video: 3 tomas SD hero-inst-sd-1/2/3 (rotan también en móvil)', heroMedia.sourcesSd.length === 3 && heroMedia.sourcesSd.every((s) => s.includes('hero-inst-sd-')), JSON.stringify(heroMedia.sourcesSd));
  check('v1.2 video: 6 tomas 200 (3 HD + 3 SD)', [heroMedia.stHd1, heroMedia.stHd2, heroMedia.stHd3, heroMedia.stSd1, heroMedia.stSd2, heroMedia.stSd3].every((s) => s === 200), JSON.stringify([heroMedia.stHd1, heroMedia.stHd2, heroMedia.stHd3, heroMedia.stSd1, heroMedia.stSd2, heroMedia.stSd3]));
  check('v1.2 video: viejos hero-inst-4k-1 y hero-4k-1 eliminados (404)', heroMedia.stOld1 === 404 && heroMedia.stOldBib === 404, `old4k=${heroMedia.stOld1} oldBib=${heroMedia.stOldBib}`);
  // v1.4.0: codificación verificada en disco (H.264 High, moov al frente,
  // HD <= 1 MB y SD <= 0,6 MB por toma, 6 s por toma; 0 archivos 4K en public/).
  const heroDir = __dirname + '/../public/assets/hero/';
  const vidFiles = fs.readdirSync(heroDir).filter((f) => f.endsWith('.mp4'));
  const vidStats = vidFiles.map((f) => {
    const buf = fs.readFileSync(heroDir + f);
    const moovAt = buf.indexOf(Buffer.from('moov'));
    const mdatAt = buf.indexOf(Buffer.from('mdat'));
    return { f, mb: +(buf.length / 1048576).toFixed(2), moovFront: moovAt > 0 && mdatAt > moovAt };
  });
  check('v1.2 video: 6 mp4 en disco (3 HD + 3 SD), 0 archivos 4K', vidFiles.length === 6 && vidFiles.every((f) => !f.includes('4k')), JSON.stringify(vidFiles));
  check('v1.4.1 video: HD <= 0,7 MB por toma (antes 0,70/0,81/0,58 MB)', vidStats.filter((v) => v.f.includes('-hd-')).every((v) => v.mb <= 0.7), JSON.stringify(vidStats.filter((v) => v.f.includes('-hd-'))));
  check('v1.4.1 video: SD <= 0,45 MB por toma (antes 0,42/0,51/0,40 MB)', vidStats.filter((v) => v.f.includes('-sd-')).every((v) => v.mb <= 0.45), JSON.stringify(vidStats.filter((v) => v.f.includes('-sd-'))));
  check('v1.2 video: moov al frente (faststart) en las 6 tomas', vidStats.every((v) => v.moovFront), JSON.stringify(vidStats.map((v) => `${v.f}:${v.moovFront}`)));
  check('v1.4.0 video: pie institucional sin mención a generación ni resolución', heroMedia.caption.includes('Pasaje Crámer 471') && !/generad|1080p|4K|Toma/i.test(heroMedia.caption), heroMedia.caption);
  check('v1.1 video: respaldo <img> con alt del instituto', heroMedia.fallbackAlt.includes('ISFDyT'), heroMedia.fallbackAlt);

  // (2) Tipografía: (a) fuente — ningún font-size fuera de la escala en
  // CSS ni estilos inline, salvo la raíz 16px (17px en PC ≥1024); (b) render — tamaños computados en pasos o interpolación
  // entre pasos adyacentes de un clamp, nunca arbitrarios.
  const typeSrc = (() => {
    const files = ['src/styles/tokens.css', 'src/styles/site.css', 'src/styles/base.css', 'src/styles/critical.css',
      'src/pages/biblioteca.astro', 'src/pages/instituto.astro', 'src/pages/404.astro', 'src/pages/index.astro'];
    const bad = [];
    for (const f of files) {
      const src = fs.readFileSync(__dirname + '/../' + f, 'utf8');
      const decls = [...src.matchAll(/font-size:\s*([^;}]+)/g)].map((m) => m[1].trim());
      for (const d of decls) {
        if (d === '16px' || d === '17px' || d.includes('var(--fs-') ) continue; // raíz 16 / raíz PC 17
        if (/clamp\(/.test(d) && /var\(--fs-/.test(d)) continue;
        if (/clamp\(/.test(d)) { bad.push(`${f}: ${d}`); continue; }
        if (/^[\d.]+rem$/.test(d) || /^[\d.]+px$/.test(d)) bad.push(`${f}: ${d}`);
      }
    }
    return bad;
  })();
  check('v1.1 tipografía: 0 font-size fuera de la escala en las fuentes', typeSrc.length === 0, typeSrc.slice(0, 5).join(' | '));
  const typeRender = await p110.evaluate(() => {
    const out = {};
    const sels = {
      'hero h1': '.hero h1', 'hero lead': '.hero .hero-lead',
      'botón': '.hero-actions .button', 'eyebrow': '.hero .eyebrow',
      'stat': '.stat strong', 'countdown dígito': '.countdown-digits strong',
      'figcaption video': '.hero-photo figcaption', 'chip filtro': '.filter-chip',
      'anuncio': '.announcement span', 'h2 sección': '.section-heading h2',
      'h2 noticia': '.news-card h2', 'nombre carrera': '.career-name',
    };
    for (const [name, sel] of Object.entries(sels)) {
      const el = document.querySelector(sel);
      if (!el) { out[name] = null; continue; }
      out[name] = parseFloat(getComputedStyle(el).fontSize);
    }
    return out;
  });
  // h3 info (/contacto/), faq (/ingresantes/) y pager (ficha) no están en la home.
  const typeExtra = [['h3 info', '/contacto/', '.info-card h3'], ['faq', '/ingresantes/', '.faq summary'], ['pager', '/carreras/analisis-de-sistemas/', '.pager a']];
  for (const [name, url, sel] of typeExtra) {
    await p110.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await p110.waitForTimeout(400);
    typeRender[name] = await p110.evaluate((s) => {
      const el = document.querySelector(s);
      return el ? parseFloat(getComputedStyle(el).fontSize) : null;
    }, sel);
  }
  for (const [name, px] of Object.entries(typeRender)) {
    check(`v1.1 tipografía render: ${name} = ${px}px en escala o interpolación`, px !== null && (nearStep(px) || betweenSteps(px)), `${px}px`);
  }

  // (3) Botones con estado: contraste AA (≥4,5:1) en normal/hover/active/
  // focus, con composición alfa real del fondo efectivo.
  const measureBtn = async (pg, url, sel, label) => {
    await pg.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await pg.waitForTimeout(600);
    for (const state of ['normal', 'hover', 'active', 'focus']) {
      const el = await pg.$(sel);
      if (!el) { check(`v1.1 botón ${label} [${state}]: existe`, false, sel); continue; }
      await el.scrollIntoViewIfNeeded();
      await pg.waitForTimeout(200);
      try {
        if (state === 'hover') await el.hover();
        if (state === 'active') { await el.hover(); await pg.mouse.down(); }
        if (state === 'focus') await el.focus();
        // El fondo tiene transición .25s y el color cambia al instante:
        // medir sin esperar da blanco sobre blanco aunque el estado final
        // sea correcto. Se espera a que la transición termine de verdad:
        // poll del alfa del fondo hasta opaco (o 3 s, si el hover no toca
        // el fondo). Con CPU cargada 400 ms fijos no alcanzan.
        await pg.waitForFunction((node) => {
          const m = getComputedStyle(node).backgroundColor.match(/rgba?\(([^)]+)\)/);
          if (!m) return true;
          const a = m[1].split(',').map(Number)[3];
          return a === undefined || a >= 0.95;
        }, el, { timeout: 3000 }).catch(() => {});
        await pg.waitForTimeout(100);
        const m = await pg.evaluate((node) => {
          const cs = getComputedStyle(node);
          // Fondo efectivo: componer rgba de abajo hacia arriba hasta opaco.
          // Si un ancestro usa gradiente (backgroundImage, sin color), se
          // toma el rgb más oscuro del gradiente (p. ej. el navy del hero).
          let r = 255, g = 255, b = 255; // base: blanco
          const layers = [];
          let n = node;
          while (n && n !== document.documentElement) {
            const c = getComputedStyle(n);
            layers.push({ bg: c.backgroundColor, img: c.backgroundImage });
            n = n.parentElement;
          }
          layers.push({ bg: getComputedStyle(document.body).backgroundColor, img: 'none' });
          const lumOf = (rr, gg, bb) => 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
          for (let i = layers.length - 1; i >= 0; i--) {
            const mm = layers[i].bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            const a = mm ? (mm[4] === undefined ? 1 : +mm[4]) : 0;
            // Sin break: se compone de afuera hacia adentro y gana la capa
            // más interna (antes el break cortaba en el body y devolvía
            // siempre el papel #f7f8fa, aunque el botón tuviera fondo oscuro).
            if (a > 0 && mm) {
              r = +mm[1] * a + r * (1 - a); g = +mm[2] * a + g * (1 - a); b = +mm[3] * a + b * (1 - a);
            } else if (layers[i].img && layers[i].img !== 'none') {
              const rgbs = [...layers[i].img.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g)].filter((x) => x[4] === undefined || +x[4] >= 0.5).map((x) => [+x[1], +x[2], +x[3]]);
              if (rgbs.length) {
                const darkest = rgbs.reduce((d, c) => (lumOf(...c) < lumOf(...d) ? c : d));
                r = darkest[0]; g = darkest[1]; b = darkest[2];
              }
            }
          }
          return { color: cs.color, bg: `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})` };
        }, el);
        if (state === 'active') { // soltar fuera: si no, el up dispara el click y navega
          const box = await el.boundingBox();
          if (box) await pg.mouse.move(box.x - 20, box.y - 20);
          await pg.mouse.up();
        }
        const rr = ratio2(m.color, m.bg);
        check(`v1.1 botón ${label} [${state}] contraste AA`, rr >= 4.5, `${rr.toFixed(2)}:1 color=${m.color} fondo=${m.bg}`);
      } catch (e) {
        check(`v1.1 botón ${label} [${state}] medible`, false, String(e).slice(0, 80));
      }
    }
  };
  await measureBtn(p110, '/', '.hero-actions .button--primary', 'hero «Ver carreras» navy');
  await measureBtn(p110, '/', '.hero-actions .button--outline', 'hero «Inscripción 2027» borde');
  await measureBtn(p110, '/novedades/', '.news-quick', 'novedades «Vista rápida» (fondo claro)');
  await measureBtn(p110, '/calendario/', '.calendar-nav', 'calendario «Anterior» (fondo claro)');
  // Comparador: seleccionar una carrera para que «Limpiar» esté visible.
  await p110.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(600);
  await p110.locator('.compare-toggle').first().click().catch(() => {});
  await p110.waitForTimeout(400);
  await measureBtn(p110, '/carreras/', '[data-compare-clear]', 'comparador «Limpiar» (fondo oscuro)');
  // Chip presionado + pestaña seleccionada + día seleccionado.
  await p110.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(600);
  await p110.locator('.filter-chip').first().click();
  await p110.waitForTimeout(300);
  const chipPressed = await p110.evaluate(() => {
    const el = document.querySelector('.filter-chip[aria-pressed="true"]');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  if (chipPressed) {
    const rr = ratio2(chipPressed.color, chipPressed.bg);
    check('v1.1 botón chip presionado contraste AA', rr >= 4.5, `${rr.toFixed(2)}:1 ${chipPressed.color} / ${chipPressed.bg}`);
  } else check('v1.1 botón chip presionado existe', false, 'sin chip aria-pressed=true');
  await p110.goto(BASE + '/carreras/analisis-de-sistemas/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(600);
  await p110.locator('.plan-tablist [role=tab]').nth(1).click();
  await p110.waitForTimeout(300);
  const tabSel = await p110.evaluate(() => {
    const el = document.querySelector('.plan-tablist [role=tab][aria-selected="true"]');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  if (tabSel) {
    const rr = ratio2(tabSel.color, tabSel.bg);
    check('v1.1 botón pestaña seleccionada contraste AA', rr >= 4.5, `${rr.toFixed(2)}:1 ${tabSel.color} / ${tabSel.bg}`);
  } else check('v1.1 botón pestaña seleccionada existe', false, 'sin tab aria-selected=true');
  await p110.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(600);
  await p110.locator('.cal-day--event').first().click().catch(() => {});
  await p110.waitForTimeout(300);
  const daySel = await p110.evaluate(() => {
    const el = document.querySelector('.cal-day--selected');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { color: cs.color, bg: cs.backgroundColor };
  });
  if (daySel) {
    const rr = ratio2(daySel.color, daySel.bg);
    check('v1.1 botón día seleccionado contraste AA', rr >= 4.5, `${rr.toFixed(2)}:1 ${daySel.color} / ${daySel.bg}`);
  } else check('v1.1 botón día seleccionado existe', false, 'sin .cal-day--selected');

  // (4) Selección de texto (caso exacto de Leo): barra de anuncio.
  await p110.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p110.waitForTimeout(800);
  const selCheck = await p110.evaluate(() => {
    const span = document.querySelector('.announcement span');
    const range = document.createRange();
    range.selectNodeContents(span);
    const s = window.getSelection();
    s.removeAllRanges(); s.addRange(range);
    const cs = getComputedStyle(span, '::selection');
    const normal = getComputedStyle(span);
    return { selBg: cs.backgroundColor, selColor: cs.color, normalColor: normal.color };
  });
  const selRatio = ratio2(selCheck.selColor, selCheck.selBg);
  check('v1.1 selección: ::selection contraste AA', selRatio >= 4.5, `${selRatio.toFixed(2)}:1 ${selCheck.selColor} / ${selCheck.selBg}`);
  const selBgLum = lum2(selCheck.selBg.replace(/[rgba()]/g, '').split(',').slice(0, 3).map(Number));
  check('v2.0.0 selección: fondo dorado suave (texto navy legible aunque se ignore el color)', selBgLum > 0.2, `luminancia=${selBgLum.toFixed(3)}`);
  const selRatioNormal = ratio2(selCheck.normalColor, selCheck.selBg);
  check('v1.1 selección: texto normal del anuncio legible sobre el fondo de selección', selRatioNormal >= 4.5, `${selRatioNormal.toFixed(2)}:1 ${selCheck.normalColor} / ${selCheck.selBg}`);
  await p110.locator('.announcement').screenshot({ path: '/tmp/v200/selection-anuncio-v200.png' });
  // Selección en fondo claro (párrafo de sección).
  await p110.evaluate(() => {
    const p = document.querySelector('.section-heading p');
    if (!p) return;
    const range = document.createRange(); range.selectNodeContents(p);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(range);
  });
  const selClaro = await p110.evaluate(() => {
    const p = document.querySelector('.section-heading p');
    const cs = getComputedStyle(p, '::selection');
    return { selBg: cs.backgroundColor, selColor: cs.color };
  });
  check('v1.1 selección en fondo claro: contraste AA', ratio2(selClaro.selColor, selClaro.selBg) >= 4.5, `${ratio2(selClaro.selColor, selClaro.selBg).toFixed(2)}:1`);


  // Rotación SD en móvil: al terminar la toma 1 pasa a la 2.
  const m110 = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(m110, 'v110-mob');
  await m110.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await m110.waitForTimeout(2500);
  await m110.evaluate(() => { document.querySelector('[data-hero-video]').dispatchEvent(new Event('ended')); });
  await m110.waitForTimeout(1200);
  const vMob2 = await m110.evaluate(() => document.querySelector('[data-hero-video]')?.currentSrc || '');
  check('v1.2 móvil: al terminar pasa a la toma SD 2', vMob2.includes('hero-inst-sd-2.mp4'), vMob2);
  await m110.close();
  await p110.close();
  // ---------- v1.3.0 — CHECKS NUEVOS (auditoría v130) ----------
  const p130 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p130, 'v140');
  // A-01: timeline /instituto/ sin solape en desktop.
  await p130.goto(BASE + '/instituto/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(3000);
  const tl130 = await p130.evaluate(() => {
    const items = [...document.querySelectorAll('.timeline-item')];
    const bad = items.filter((it) => {
      const h3 = it.querySelector('h3');
      const st = it.querySelector('strong');
      if (!h3 || !st) return true;
      const hr = h3.getBoundingClientRect(), sr = st.getBoundingClientRect();
      return h3.clientWidth < 50 || hr.left < sr.right - 1 || it.scrollWidth > it.clientWidth + 1;
    });
    return { n: items.length, bad: bad.length, docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, cols: getComputedStyle(items[0]).gridTemplateColumns };
  });
  check('v1.3 A-01: timeline /instituto/ 5 hitos con h3 legible (ancho > 50, sin solape con el año)', tl130.n === 5 && tl130.bad === 0, JSON.stringify(tl130));
  check('v1.3 A-01: 0 overflow horizontal en /instituto/ desktop', tl130.docOverflow === 0, `+${tl130.docOverflow}px`);
  // A-02: epígrafe editorial con contraste AA medido (no a ojo).
  await p130.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(3000);
  const cap130 = await p130.evaluate(() => {
    const f = document.querySelector('.editorial-dark .photo-frame figcaption');
    const sec = document.querySelector('.editorial-dark');
    const fig = document.querySelector('.editorial-dark .photo-frame');
    return f ? { color: getComputedStyle(f).color, figBg: getComputedStyle(fig).backgroundColor, secBg: getComputedStyle(sec).backgroundColor } : null;
  });
  const capRatio = cap130 ? minContrast(cap130.color, `linear-gradient(${cap130.figBg}, ${cap130.figBg})`) : null;
  check('v2.0.0 A-02: epígrafe editorial AA (>=4,5:1) sobre marco blanco', capRatio !== null && capRatio >= 4.5, `ratio=${capRatio === null ? '?' : capRatio.toFixed(2)}:1 ${JSON.stringify(cap130)}`);
  // A-04: 9.ª carrera en home, índice, ficha y sitemap (conteos derivados de careers.ts).
  const home130 = await p130.evaluate(() => ({
    cards: document.querySelectorAll('.careers-section .career-card').length,
    leadTecnicaturas: document.querySelector('.hero-lead')?.textContent || '',
    tecnicaCards: [...document.querySelectorAll('.careers-section .career-card')].filter((c) => (c.textContent || '').includes('Ciencia de Datos')).length,
  }));
  check(`v1.3 A-04: home con ${CAREER_COUNT} tarjetas de carrera (+ orientación)`, home130.cards === CAREER_COUNT + 1, `${home130.cards} tarjetas`);
  check('v2.0.0 A-04: hero editorial sin texto inventado de carreras', home130.leadTecnicaturas.includes('Formación pública, gratuita y de excelencia desde 1968'), home130.leadTecnicaturas.slice(0, 120));
  check('v1.3 A-04: tarjeta Ciencia de Datos e IA presente en home', home130.tecnicaCards === 1, `${home130.tecnicaCards}`);
  await p130.goto(BASE + '/carreras/ciencia-de-datos-e-ia/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(1500);
  const ficha130 = await p130.evaluate(async () => {
    const head = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); return r.status; } catch { return 0; } };
    return {
      h1: document.querySelector('h1')?.textContent || '',
      eyebrow: document.querySelector('.eyebrow')?.textContent || '',
      body: document.body.textContent,
      imgOk: (() => { const im = document.querySelector('.career-photo img, .type-panel'); return im ? (im.complete && im.naturalWidth > 0) : false; })(),
      imgSt: await head('/assets/carreras/ciencia-datos-gen.webp'),
      hasPlanPdfLink: !!document.querySelector('.plan-download a[download]'),
      hasOfficialLink: !!document.querySelector('.plan-download a[href*="isfdyt24-bue.infd.edu.ar"]'),
      hasPlanTabs: !!document.querySelector('.plan-tabs'),
    };
  });
  check('v1.3 A-04: ficha nueva H1 + «Nueva en 2027» en el eyebrow', ficha130.h1.includes('Ciencia de Datos') && ficha130.eyebrow.includes('Nueva en 2027'), `${ficha130.h1} | ${ficha130.eyebrow}`);
  // 28/12/2026: Leo aportó el diseño oficial (RESOC-2022-2730, rectif.
  // RESOC-2025-6189): la ficha ya muestra plan completo, horas y PDF.
  check('A-04: ficha Ciencia de Datos con plan oficial RESOC-2022-2730 y 1.408 hs, sin «en preparación»', ficha130.body.includes('RESOC-2022-2730') && ficha130.body.includes('1.408 hs') && !ficha130.body.includes('Plan oficial en preparación'), '');
  check('A-04: ficha Ciencia de Datos con descarga del PDF oficial del plan', ficha130.hasPlanPdfLink, `hasPlanPdfLink=${ficha130.hasPlanPdfLink}`);
  check('A-04: ficha Ciencia de Datos con pestañas de plan por año', ficha130.hasPlanTabs, '');
  check('v1.3 A-04: imagen ciencia-datos-gen.webp 200 y cargada', ficha130.imgSt === 200 && ficha130.imgOk, `st=${ficha130.imgSt} ok=${ficha130.imgOk}`);
  // A-04: filtro técnica → 2 carreras; comparador con la nueva (horas «A confirmar»).
  await p130.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(1500);
  await p130.click('[data-filter="tecnica"]');
  await p130.waitForTimeout(600);
  const filt130 = await p130.evaluate(() => ({
    count: document.querySelector('[data-finder-count]')?.textContent || '',
    visible: [...document.querySelectorAll('.career-card')].filter((c) => !c.hidden && getComputedStyle(c).display !== 'none').length,
  }));
  check('v1.3 A-04: filtro técnica → 2 carreras', filt130.count.includes('2 carreras') && filt130.visible === 2, JSON.stringify(filt130));
  await p130.evaluate(() => { localStorage.setItem('isfdyt24-compare', JSON.stringify(['ciencia-de-datos-e-ia', 'analisis-de-sistemas'])); });
  await p130.reload({ waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(1500);
  await p130.click('[data-compare-show]');
  await p130.waitForTimeout(600);
  const cmp130 = await p130.evaluate(() => document.querySelector('[data-compare-table]')?.textContent || '');
  check('A-04: comparador con Ciencia de Datos muestra 1.408 hs', cmp130.includes('Ciencia de Datos') && cmp130.includes('1.408'), cmp130.slice(0, 200));
  // A-05: charlas 14–18/12 marcadas en la grilla; banner sin «las confirma Secretaría».
  await p130.goto(BASE + '/calendario/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(2000);
  const cal130 = await p130.evaluate(() => {
    const days = [...document.querySelectorAll('.cal-day[data-day]')].filter((d) => d.classList.contains('cal-day--event')).map((d) => d.dataset.day);
    const banner = document.querySelector('[data-calendar-month-banner]')?.textContent || '';
    return { days, banner };
  });
  check('v1.3 A-05: días 14, 15, 16, 17 y 18/12 marcados con charlas', ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'].every((d) => cal130.days.includes(d)), JSON.stringify(cal130.days));
  check('v1.3 A-05: banner de diciembre sin «las confirma Secretaría»', !cal130.banner.includes('confirma Secretaría'), cal130.banner);
  await p130.click('.cal-day[data-day="2026-12-16"]');
  await p130.waitForTimeout(600);
  const day16 = await p130.evaluate(() => document.querySelector('[data-calendar-events]')?.textContent || '');
  check('v1.3 A-05: clic 16/12 muestra Naturales 10:00 + Ciencia de Datos 19:00', day16.includes('Ciencia de Datos') && day16.includes('19:00') && day16.includes('Naturales'), day16.slice(0, 200));
  // A-03: mapa estático visible sin red a OSM (la VM no tiene red externa).
  await p130.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(9000);
  const map130 = await p130.evaluate(() => {
    const img = document.querySelector('[data-map-static] img');
    const iframe = document.querySelector('[data-map-frame] iframe');
    return { staticOk: !!img && img.complete && img.naturalWidth > 0, staticVisible: !!img && getComputedStyle(img).display !== 'none', iframeSrc: iframe ? (iframe.getAttribute('src') || '') : null };
  });
  check('v1.3 A-03: sin red a OSM el mapa estático queda visible y cargado', map130.staticOk && map130.staticVisible, JSON.stringify(map130));
  check('v1.3 A-03: sin red a OSM el iframe no queda con src roto (ausente o sin src)', map130.iframeSrc === null || map130.iframeSrc === '', JSON.stringify(map130));
  // A-07: biblioteca-real.webp 200, JPG viejo 404.
  await p130.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(2000);
  const webp130 = await p130.evaluate(async () => {
    const head = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); return r.status; } catch { return 0; } };
    const img = document.querySelector('.mosaic-photo img');
    return { webp: await head('/assets/hero/biblioteca-real.webp'), jpg: await head('/assets/hero/biblioteca-real.jpg'), mosaicSrc: img?.getAttribute('src') || '' };
  });
  check('v1.3 A-07: mosaico usa biblioteca-real.webp 200; JPG viejo 404', webp130.webp === 200 && webp130.jpg === 404 && webp130.mosaicSrc.includes('biblioteca-real.webp'), JSON.stringify(webp130));
  // A-08: novedad nueva primera en home y en /novedades/; sitemap con las 2 URLs nuevas.
  await p130.goto(BASE + '/novedades/', { waitUntil: 'domcontentloaded' });
  await p130.waitForTimeout(1500);
  const news130 = await p130.evaluate(() => document.querySelector('.news-list, main')?.textContent || '');
  check('v1.3 A-08: /novedades/ muestra la nueva tecnicatura', news130.includes('Ciencia de Datos e Inteligencia Artificial'), news130.slice(0, 120));
  const sm130 = await p130.evaluate(async () => { const r = await fetch('/sitemap.xml'); return await r.text(); });
  check('v1.3 A-04: sitemap incluye la ficha y la novedad nuevas', sm130.includes('/carreras/ciencia-de-datos-e-ia/') && sm130.includes('/novedades/nueva-tecnicatura-ciencia-de-datos-ia-2027/'), `${(sm130.match(/<loc>/g) || []).length} URLs`);
  await p130.close();
  // Móvil 390: timeline /instituto/ apilado sin solape; mapa estático visible.
  const m130 = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  watch(m130, 'v140-mob');
  await m130.goto(BASE + '/instituto/', { waitUntil: 'domcontentloaded' });
  await m130.waitForTimeout(2500);
  const tlMob = await m130.evaluate(() => {
    const items = [...document.querySelectorAll('.timeline-item')];
    return { n: items.length, bad: items.filter((it) => (it.querySelector('h3')?.clientWidth || 0) < 50).length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check('v1.3 móvil: timeline /instituto/ 5 hitos legibles, 0 overflow en 390', tlMob.n === 5 && tlMob.bad === 0 && tlMob.overflow === 0, JSON.stringify(tlMob));
  await m130.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await m130.waitForTimeout(9000);
  const mapMob = await m130.evaluate(() => {
    const img = document.querySelector('[data-map-static] img');
    return !!img && img.complete && img.naturalWidth > 0;
  });
  check('v1.3 móvil: mapa estático visible en 390 sin red a OSM', mapMob, '');
  await m130.close();
  // ---------- v1.4.0 — CHECKS NUEVOS (auditoría v140) ----------
  // Sin autorreferencias en el HTML servido (páginas principales).
  const p140 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p140, 'v140-noref');
  await p140.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const forbidden = /generad|upscale|\b4K\b|máster|Toma \d|v\d+\.\d+\.\d+|\bversión\b|testing|en prueba|representar al instituto|imagen ilustrativa/i;
  const noRef = await p140.evaluate(async () => {
    const out = {};
    for (const u of ['/', '/carreras/', '/carreras/analisis-de-sistemas/', '/instituto/', '/contacto/', '/biblioteca/', '/ingresantes/', '/novedades/']) {
      const r = await fetch(u);
      out[u] = await r.text();
    }
    return out;
  });
  for (const [u, html] of Object.entries(noRef)) {
    const m = html.match(/generad|upscale|\b4K\b|máster|Toma \d|v\d+\.\d+\.\d+|\bversión\b|testing|en prueba|representar al instituto|imagen ilustrativa/i);
    check(`v1.4.0 sin autorreferencias en ${u}`, !m, m ? `término: ${m[0]}` : 'limpio');
  }
  // Fotos reales del hero: 200; huérfanos eliminados: 404.
  const realPhotos = await p140.evaluate(async () => {
    const head = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); return r.status; } catch { return 0; } };
    return {
      entrada: await head('/assets/hero/instituto-entrada-real.webp'),
      edificio: await head('/assets/hero/instituto-edificio-real.webp'),
      poster: await head('/assets/hero/instituto-entrada-real-poster.jpg'),
      oldExt: await head('/assets/hero/instituto-exterior.webp'),
      oldAula: await head('/assets/hero/instituto-aula.webp'),
      oldBib: await head('/assets/hero/instituto-biblioteca.webp'),
      oldPoster: await head('/assets/hero/instituto-exterior-poster.jpg'),
      oldJson: await head('/assets/hero/media-generation-instituto-exterior-1796247353.json'),
    };
  });
  check('v1.4.0 fotos reales del hero 200 (entrada, edificio, póster)', realPhotos.entrada === 200 && realPhotos.edificio === 200 && realPhotos.poster === 200, JSON.stringify(realPhotos));
  check('v1.4.0 huérfanos del hero 404 (exterior, aula, biblioteca, póster viejo, JSON)', [realPhotos.oldExt, realPhotos.oldAula, realPhotos.oldBib, realPhotos.oldPoster, realPhotos.oldJson].every((x) => x === 404), JSON.stringify(realPhotos));
  // Rotación visible: el frame cambia DENTRO de la toma 1 (movimiento
  // marcado) y la toma 2 llega sola antes de 9 s.
  await p140.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p140.waitForTimeout(1200);
  const frameHash = () => p140.evaluate(() => {
    const v = document.querySelector('[data-hero-video]');
    const c = document.createElement('canvas'); c.width = 32; c.height = 18;
    const x = c.getContext('2d'); x.drawImage(v, 0, 0, 32, 18);
    const d = x.getImageData(0, 0, 32, 18).data;
    let h = 0; for (let i = 0; i < d.length; i += 4) h = (h + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7) % 1000003;
    return { h, src: v.currentSrc, t: +v.currentTime.toFixed(2) };
  });
  const f1 = await frameHash();
  await p140.waitForTimeout(2500);
  const f2 = await frameHash();
  check('v1.4.0 movimiento visible dentro de la toma 1 (frame cambia en 2,5 s)', f1.src === f2.src && Math.abs(f2.h - f1.h) > 2000, `h1=${f1.h} h2=${f2.h} t=${f1.t}->${f2.t}`);
  await p140.waitForFunction(() => (document.querySelector('[data-hero-video]')?.currentSrc || '').includes('hero-inst-hd-2.mp4'), { timeout: 9000 }).catch(() => {});
  const f3 = await p140.evaluate(() => document.querySelector('[data-hero-video]')?.currentSrc || '');
  check('v1.4.0 rotación: toma 2 llega sola (≤ 9 s, sin clic)', f3.includes('hero-inst-hd-2.mp4'), f3);
  // Mapa OSM: sin scroll no hay petición a OSM en la carga de /contacto/.
  await p140.goto(BASE + '/contacto/', { waitUntil: 'domcontentloaded' });
  await p140.waitForTimeout(3000);
  const osmEarly = await p140.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('openstreetmap')).length);
  check('v1.4.0 mapa OSM: 0 peticiones a OSM sin acercarse al mapa', osmEarly === 0, `reqs=${osmEarly}`);
  await p140.close();
  // ---------- v1.4.1 — CHECKS NUEVOS ----------
  const d141 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(d141, 'v141');
  await d141.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await d141.waitForTimeout(1500);
  // B-01 stats parejos (captura de Leo): los 4 números con el mismo tamaño
  // computado y las 4 etiquetas iguales, desktop y móvil. Causa raíz: la
  // regla `.stat span` (etiqueta, 12 px) también alcanzaba al <span
  // data-countup> dentro del <strong>; fix: `.stat>span` + herencia.
  const statsCheck = async (page, label) => {
    const st = await page.evaluate(() => [...document.querySelectorAll('.stat')].map((s) => {
      const n = s.querySelector('strong'); const l = s.querySelector(':scope > span');
      const cn = getComputedStyle(n); const cl = getComputedStyle(l);
      return { num: n.textContent.trim(), numSize: cn.fontSize, label: l.textContent.trim(), labelSize: cl.fontSize };
    }));
    const sizes = new Set(st.map((x) => x.numSize)); const lSizes = new Set(st.map((x) => x.labelSize));
    check(`v1.4.1 stats parejos ${label} (4 números mismo tamaño, 4 etiquetas mismo tamaño)`, sizes.size === 1 && lSizes.size === 1, JSON.stringify(st.map((x) => [x.num, x.numSize, x.labelSize])));
  };
  await statsCheck(d141, 'desktop');
  const m141 = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(m141, 'v141-mob');
  await m141.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await m141.waitForTimeout(2500);
  await statsCheck(m141, 'móvil');
  // B-02 hover del tile primario (captura de Leo): al pasar el cursor, el
  // fondo debe quedar azul oscuro (brand-800) con texto claro, nunca blanco
  // con texto celeste. Causa raíz: `.mosaic-tile:hover{background:white}`
  // alcanzaba también al tile primario oscuro. Fix: regla específica.
  const hoverContrast = async (page, tileSel, textSels, label) => {
    const tile = page.locator(tileSel).first();
    await tile.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await tile.hover({ force: true });
    await page.waitForTimeout(500);
    const r = await page.evaluate(([tSel, sels]) => {
      const t = document.querySelector(tSel);
      const bg = getComputedStyle(t).backgroundColor;
      const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); return m ? m[1].split(',').map(Number).slice(0, 3) : null; };
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const bgRgb = parse(bg);
      const hasOwnText = [...t.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const own = hasOwnText ? +ratio(parse(getComputedStyle(t).color), bgRgb).toFixed(2) : null;
      return { bg, matches: t.matches(':hover'), ratios: [own, ...sels.map((s) => { const el = t.querySelector(s); return el ? +ratio(parse(getComputedStyle(el).color), bgRgb).toFixed(2) : null; })] };
    }, [tileSel, textSels]);
    const min = Math.min(...r.ratios.filter((x) => x !== null));
    check(`v1.4.1 hover ${label}: texto legible en hover (contraste ≥ 4,5:1)`, r.matches && min >= 4.5, `bg=${r.bg} ratios=${JSON.stringify(r.ratios)}`);
    return r;
  };
  await hoverContrast(d141, '.mosaic-tile--primary', ['.mosaic-tile-label', '.mosaic-tile-sub', '.mosaic-tile-arrow'], 'tile primario desktop');
  await hoverContrast(m141, '.mosaic-tile--primary', ['.mosaic-tile-label', '.mosaic-tile-sub', '.mosaic-tile-arrow'], 'tile primario móvil');
  // B-03 auditoría de hovers: ningún hover puede dejar texto ilegible.
  await hoverContrast(d141, '.mosaic-tile:not(.mosaic-tile--primary)', ['.mosaic-tile-label', '.mosaic-tile-sub'], 'tile común desktop');
  await hoverContrast(d141, '.career-cta-tile', ['.career-name', '.career-area', '.text-link'], 'career-cta-tile');
  await d141.goto(BASE + '/ingresantes/', { waitUntil: 'domcontentloaded' });
  await d141.waitForTimeout(1500);
  await hoverContrast(d141, '.career-row', ['.career-name', '.career-area'], 'career-row');
  await d141.goto(BASE + '/carreras/', { waitUntil: 'domcontentloaded' });
  await d141.waitForTimeout(1500);
  await hoverContrast(d141, '.career-card', ['.career-name', '.career-area'], 'career-card');
  await d141.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await d141.waitForTimeout(1200);
  await hoverContrast(d141, '.hero .button', [], 'botón hero');
  await hoverContrast(d141, '.hero .button--outline', [], 'botón hero borde');
  // B-04 LCP: el LCP es contenido del hero (VIDEO, H1 o P) y ≤ 5000 ms
  // en local (sin scroll). getEntriesByType('largest-contentful-paint')
  // no devuelve nada sin un PerformanceObserver registrado: se instala
  // con buffered:true antes de la carga, en páginas frescas (como
  // tests/lcp-v140.cjs).
  // Por qué no se exige VIDEO: en móvil el video queda casi todo bajo el
  // pliegue (top 689 px, solo ~131 px visibles; tamaño LCP ~51.000 px,
  // casi igual que el lead del hero), así que el elemento ganador
  // depende del momento en que pinta el primer frame; con la CPU cargada
  // el frame tarda y el LCP queda en el H1/P. La reproducción del video
  // se verifica aparte (movimiento de frame, rotación a toma 2,
  // currentTime). El umbral es laxo a propósito: el LCP medido varía
  // 520–4288 ms según la carga de CPU de la VM (otro proyecto corre
  // vitest en paralelo, load ~8–10; en idle es 300–550 ms).
  const lcpCheck = async (vp, label) => {
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript(() => {
      window.__lcp = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element ? e.element.tagName : '?' }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const pg = await ctx.newPage();
    await pg.goto(BASE + '/', { waitUntil: 'load' });
    await pg.waitForTimeout(3000);
    // El LCP es la ÚLTIMA entrada: el primer pintado grande puede ser el
    // H1 y el video lo supera después (su primer frame tarda más).
    const l = await pg.evaluate(() => { const a = window.__lcp; return a.length ? a[a.length - 1] : null; });
    check(`v1.4.1 LCP ${label} ≤ 5000 ms, elemento del hero (VIDEO/H1/P)`, !!l && l.t <= 5000 && ['VIDEO', 'H1', 'P'].includes(l.el), JSON.stringify(l));
    await ctx.close();
  };
  await lcpCheck({ width: 1440, height: 900 }, 'desktop');
  await lcpCheck({ width: 390, height: 844 }, 'móvil');
  // B-05 cache-buster de videos actualizado (?v=141) y archivos viejos fuera.
  const heroSrcs = await d141.evaluate(() => document.querySelector('[data-hero-video]')?.dataset.heroSources || '');
  check('v2.0.0 videos con ?v=200 (sin restos ?v=141)', heroSrcs.includes('?v=200') && !heroSrcs.includes('?v=141'), heroSrcs.slice(0, 120));
  // B-06 webp nuevos 200 / archivos viejos 404; CSS muerto eliminado.
  const webp = await d141.evaluate(async () => {
    const head = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); return r.status; } catch { return 0; } };
    return { mapaWebp: await head('/assets/brand/mapa-cramer-471.webp'), mapaPng: await head('/assets/brand/mapa-cramer-471.png'), bibWebp: await head('/assets/hero/biblioteca-real-2.webp'), bibJpg: await head('/assets/hero/biblioteca-real-2.jpg') };
  });
  check('v1.4.1 webp nuevos 200 (mapa, biblioteca-2)', webp.mapaWebp === 200 && webp.bibWebp === 200, JSON.stringify(webp));
  check('v1.4.1 archivos viejos 404 (mapa png, biblioteca-2 jpg)', webp.mapaPng === 404 && webp.bibJpg === 404, JSON.stringify(webp));
  const cssDead = await d141.evaluate(async () => {
    const href = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).find((h) => h.includes('_assets'));
    if (!href) return 'sin-css';
    const css = await (await fetch(href)).text();
    return ['hero--future', 'hero-aurora', 'careers-section--dark', 'hero-giant', 'aurora-blob'].filter((c) => css.includes(c));
  });
  check('v2.0.0 CSS muerto futurista eliminado del bundle', Array.isArray(cssDead) && cssDead.length === 0, JSON.stringify(cssDead));
  await m141.close();
  await d141.close();
  // B-07 conexión lenta: con effectiveType 3g la toma 2 NO se precarga en
  // los primeros 5 s (se carga al terminar la toma 1). Simula la Network
  // Information API antes de que corra site.js.
  const slowCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await slowCtx.addInitScript(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: false, effectiveType: '3g' } }); });
  const slowPage = await slowCtx.newPage();
  watch(slowPage, 'v141-slow');
  await slowPage.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await slowPage.waitForTimeout(5000);
  const slowReqs = await slowPage.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('hero-inst-')).map((r) => r.name.split('/').pop()));
  check('v1.4.1 conexión 3g: toma 2 no se precarga en los primeros 5 s', slowReqs.every((u) => !u.includes('-2.mp4')), JSON.stringify(slowReqs));
  await slowCtx.close();


  // ---------- MODOS VISUALES Automático/Día/Tarde/Noche (28/12/2026) ----------
  // Automático por defecto según hora local (mañana 06–13, tarde
  // 13–20, noche 20–06), manual fijo, persistencia y contraste AA con
  // interacción real en los tres modos (matriz en contraste-modos.md).
  {
    forceDia = false;
    const ctxM = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', timezoneId: 'America/Argentina/Buenos_Aires' });
    const pm = await ctxM.newPage(); watch(pm, 'modos');
    await pm.clock.install({ time: new Date('2026-12-28T10:00:00-03:00') });
    await pm.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await pm.waitForTimeout(800);
    const init = await pm.evaluate(() => ({
      mode: document.documentElement.dataset.mode,
      pref: document.documentElement.dataset.modePref,
      buttons: document.querySelectorAll('.mode-switch--desktop [data-mode-set]').length,
      checked: document.querySelector('.mode-switch--desktop [aria-checked="true"]')?.dataset.modeSet,
      applied: document.querySelector('.mode-switch--desktop [data-applied="true"]')?.dataset.modeSet,
      diaLabel: document.querySelector('.mode-switch--desktop [data-mode-set="dia"]')?.getAttribute('aria-label'),
    }));
    check('modos: primera visita 10:00 = automático/mañana, selector con 4 opciones', init.mode === 'dia' && init.pref === 'auto' && init.buttons === 4 && init.checked === 'auto' && init.applied === 'dia' && init.diaLabel === 'Modo mañana', JSON.stringify(init));
    await pm.click('.mode-switch--desktop [data-mode-set="noche"]'); await pm.waitForTimeout(600);
    const noche = await pm.evaluate(() => ({
      mode: document.documentElement.dataset.mode,
      saved: localStorage.getItem('isfdyt24-mode'),
      checked: document.querySelector('.mode-switch--desktop [aria-checked="true"]')?.dataset.modeSet,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    check('modos: clic Noche aplica, guarda y marca activo', noche.mode === 'noche' && noche.saved === 'noche' && noche.checked === 'noche', JSON.stringify(noche));
    await pm.reload({ waitUntil: 'domcontentloaded' }); await pm.waitForTimeout(600);
    const persisted = await pm.evaluate(() => document.documentElement.dataset.mode);
    check('modos: la elección persiste al recargar (sin parpadeo)', persisted === 'noche', persisted);
    // Contraste medido por modo: botón primario, selección y tile primario en hover
    const measureMode = async (mode) => {
      await pm.click(`.mode-switch--desktop [data-mode-set="${mode}"]`); await pm.waitForTimeout(600);
      await pm.locator('.mosaic-tile--primary').first().hover(); await pm.waitForTimeout(350);
      return pm.evaluate(() => {
        const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); return m ? m[1].split(',').map(Number).slice(0, 3) : null; };
        const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
        const btn = document.querySelector('.hero-actions .button');
        const bcs = getComputedStyle(btn);
        const tile = document.querySelector('.mosaic-tile--primary .mosaic-tile-label');
        const tileBg = getComputedStyle(document.querySelector('.mosaic-tile--primary')).backgroundColor;
        const sel = getComputedStyle(document.querySelector('.hero-lead'), '::selection');
        return {
          button: ratio(parse(bcs.color), parse(bcs.backgroundColor)),
          tileHover: ratio(parse(getComputedStyle(tile).color), parse(tileBg)),
          selection: ratio(parse(sel.color), parse(sel.backgroundColor)),
        };
      });
    };
    for (const mode of ['dia', 'tarde', 'noche']) {
      const m = await measureMode(mode);
      check(`modos contraste AA ${mode}: botón/selección/tile-hover ≥ 4.5`, m.button >= 4.5 && m.selection >= 4.5 && m.tileHover >= 4.5,
        `botón ${m.button.toFixed(2)} · selección ${m.selection.toFixed(2)} · tile ${m.tileHover.toFixed(2)}`);
    }
    await ctxM.close();

    // Franjas y límites exactos con hora simulada (sin parpadeo: el
    // modo ya está aplicado al llegar el DOM).
    const atTime = async (hhmm, viewport = { width: 1440, height: 900 }, colorScheme = 'light') => {
      const ctx = await browser.newContext({ viewport, colorScheme, timezoneId: 'America/Argentina/Buenos_Aires' });
      const page = await ctx.newPage(); watch(page, 'modos-auto');
      await page.clock.install({ time: new Date(`2026-12-28T${hhmm}:00-03:00`) });
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      const state = await page.evaluate(() => ({
        mode: document.documentElement.dataset.mode,
        checked: document.querySelector('.mode-switch--desktop [aria-checked="true"]')?.dataset.modeSet,
        applied: document.querySelector('.mode-switch--desktop [data-applied="true"]')?.dataset.modeSet,
      }));
      return { ctx, page, state };
    };
    for (const [hhmm, expected] of [['05:59', 'noche'], ['06:00', 'dia'], ['12:59', 'dia'], ['13:00', 'tarde'], ['19:59', 'tarde'], ['20:00', 'noche'], ['00:30', 'noche']]) {
      const { ctx, state } = await atTime(hhmm);
      check(`modos automático ${hhmm} = ${expected}`, state.mode === expected && state.checked === 'auto' && state.applied === expected, JSON.stringify(state));
      await ctx.close();
    }
    // El automático manda sobre el sistema oscuro; móvil 390 de noche.
    {
      const { ctx, page, state } = await atTime('10:00', { width: 390, height: 844 }, 'dark');
      check('modos: sistema oscuro a las 10:00 sigue en mañana (automático)', state.mode === 'dia', JSON.stringify(state));
      await ctx.close();
      const night = await atTime('23:00', { width: 390, height: 844 });
      const mobile = await night.page.evaluate(() => {
        const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); return m ? m[1].split(',').map(Number).slice(0, 3) : null; };
        const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const btn = getComputedStyle(document.querySelector('.hero-actions .button'));
        const l1 = lum(parse(btn.color)), l2 = lum(parse(btn.backgroundColor));
        return {
          buttons: document.querySelectorAll('.mode-switch--mobile [data-mode-set]').length,
          checked: document.querySelector('.mode-switch--mobile [aria-checked="true"]')?.dataset.modeSet,
          applied: document.querySelector('.mode-switch--mobile [data-applied="true"]')?.dataset.modeSet,
          button: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05),
        };
      });
      check('modos móvil 390 23:00: automático/noche, 4 opciones, contraste botón AA',
        night.state.mode === 'noche' && mobile.buttons === 4 && mobile.checked === 'auto' && mobile.applied === 'noche' && mobile.button >= 4.5,
        JSON.stringify({ ...night.state, ...mobile }));
      await night.ctx.close();
    }
    // Cruce de límite con la página abierta, manual fijo y vuelta a automático.
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'America/Argentina/Buenos_Aires' });
      const page = await ctx.newPage(); watch(page, 'modos-cruce');
      await page.clock.install({ time: new Date('2026-12-28T12:59:30-03:00') });
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(400);
      const mode = () => page.evaluate(() => document.documentElement.dataset.mode);
      check('modos cruce: 12:59:30 en mañana', (await mode()) === 'dia');
      await page.clock.fastForward(61000);
      check('modos cruce: al pasar las 13:00 cambia solo a tarde', (await mode()) === 'tarde');
      await page.click('.mode-switch--desktop [data-mode-set="dia"]'); await page.waitForTimeout(300);
      await page.clock.fastForward(7 * 3600 * 1000); // 20:00 pasadas
      const manual = await page.evaluate(() => ({
        mode: document.documentElement.dataset.mode,
        saved: localStorage.getItem('isfdyt24-mode'),
        checked: document.querySelector('.mode-switch--desktop [aria-checked="true"]')?.dataset.modeSet,
        applied: document.querySelector('.mode-switch--desktop [data-applied="true"]')?.dataset.modeSet || null,
      }));
      check('modos: manual Mañana queda fijo aunque pase la hora', manual.mode === 'dia' && manual.saved === 'dia' && manual.checked === 'dia' && manual.applied === null, JSON.stringify(manual));
      await page.click('.mode-switch--desktop [data-mode-set="auto"]'); await page.waitForTimeout(300);
      const back = await page.evaluate(() => ({
        mode: document.documentElement.dataset.mode,
        saved: localStorage.getItem('isfdyt24-mode'),
        checked: document.querySelector('.mode-switch--desktop [aria-checked="true"]')?.dataset.modeSet,
        applied: document.querySelector('.mode-switch--desktop [data-applied="true"]')?.dataset.modeSet,
      }));
      check('modos: volver a Automático retoma el modo por hora (noche)', back.mode === 'noche' && back.saved === 'auto' && back.checked === 'auto' && back.applied === 'noche', JSON.stringify(back));
      await page.clock.fastForward(10 * 3600 * 1000); // mañana siguiente ~06:00
      check('modos cruce: al pasar las 06:00 vuelve solo a mañana', (await mode()) === 'dia');
      await ctx.close();
    }
  }

  // ---------- ERRORES DE CONSOLA ----------
  const realErrors = errors.filter((e) => !e.includes('openstreetmap') && !e.includes('ERR_INTERNET') && !e.includes('Failed to load resource'));
  check('regresión: 0 errores JS propios / pageerror en las rutas probadas', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
  if (errors.length) console.log('  consola observada:', JSON.stringify(errors.slice(0, 5)));

  await browser.close();
  console.log(`\n==== v2.0.0: ${pass} PASS, ${fail} FAIL, ${known} KNOWN ====`);
  fs.mkdirSync('sistema/05-pruebas', { recursive: true });
  fs.writeFileSync('sistema/05-pruebas/resultados-v200.json', JSON.stringify({ base: BASE, pass, fail, known, results, errors }, null, 2));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('SUITE ERROR:', e); process.exit(2); });
