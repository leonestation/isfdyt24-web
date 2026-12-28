// Verificación SEO técnico: títulos/descripciones únicos y buscables,
// canonical, Open Graph/Twitter, JSON-LD válido por tipo de página
// (institución, WebSite, BreadcrumbList, Course, ItemList, FAQPage,
// NewsArticle), un solo H1, alt en imágenes, robots.txt y sitemap.
// Uso: node tests/verify-seo.cjs [BASE]
const BASE = (process.argv[2] || 'http://127.0.0.1:4321').replace(/\/$/, '');
const SITE = 'https://isfdyt24.vercel.app';
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  ok ? pass++ : fail++;
};

const ROUTES = [
  '/', '/carreras/', '/ingresantes/', '/instituto/', '/biblioteca/',
  '/calendario/', '/contacto/', '/estudiantes/', '/novedades/',
  '/carreras/educacion-inicial/', '/carreras/educacion-primaria/',
  '/carreras/matematica/', '/carreras/biologia/', '/carreras/fisica/',
  '/carreras/quimica/', '/carreras/idioma-ingles/',
  '/carreras/analisis-de-sistemas/', '/carreras/ciencia-de-datos-e-ia/',
  '/novedades/nueva-tecnicatura-ciencia-de-datos-ia-2027/',
];

const meta = (html, attr, name) => {
  const m = html.match(new RegExp(`<meta[^>]*${attr}="${name}"[^>]*content="([^"]*)"`));
  return m ? m[1] : null;
};

(async () => {
  const titles = new Map(), descs = new Map();
  for (const route of ROUTES) {
    const res = await fetch(BASE + route);
    const html = await res.text();
    check(`${route} 200`, res.status === 200, String(res.status));

    const title = (html.match(/<title>(.*?)<\/title>/s) || [])[1] || '';
    const desc = meta(html, 'name', 'description') || '';
    check(`${route} title buscable`, title.length >= 30 && title.length <= 95 && /ISFDyT|Bernal/.test(title), `${title.length}c`);
    check(`${route} description`, desc.length >= 90 && desc.length <= 210, `${desc.length}c`);
    titles.set(title, (titles.get(title) || 0) + 1);
    descs.set(desc, (descs.get(desc) || 0) + 1);

    const canon = (html.match(/rel="canonical" href="([^"]*)"/) || [])[1];
    check(`${route} canonical`, canon === SITE + route, canon || 'ausente');
    check(`${route} lang es-AR`, html.includes('<html lang="es-AR">'));
    check(`${route} un solo H1`, (html.match(/<h1[\s>]/g) || []).length === 1);

    const ogImage = meta(html, 'property', 'og:image');
    check(`${route} OG completo`, Boolean(
      meta(html, 'property', 'og:title') && meta(html, 'property', 'og:description') &&
      ogImage && meta(html, 'property', 'og:image:width') && meta(html, 'property', 'og:image:alt') &&
      meta(html, 'name', 'twitter:card') === 'summary_large_image' && meta(html, 'name', 'twitter:image'),
    ), ogImage || 'sin og:image');

    const imgs = html.match(/<img[^>]*>/g) || [];
    check(`${route} alt en imágenes`, imgs.every((i) => /alt="[^"]+"/.test(i)), `${imgs.length} img`);

    let types = [], ldOk = true;
    for (const block of html.matchAll(/application\/ld\+json">(.*?)<\/script>/gs)) {
      try {
        const g = JSON.parse(block[1]);
        for (const node of g['@graph'] || [g]) types.push(...[].concat(node['@type']));
      } catch { ldOk = false; }
    }
    check(`${route} JSON-LD válido`, ldOk && types.includes('EducationalOrganization') && types.includes('WebSite'), types.join(','));
    if (route !== '/') check(`${route} BreadcrumbList`, types.includes('BreadcrumbList'));
    if (/^\/carreras\/[^/]+\/$/.test(route)) check(`${route} Course`, types.includes('Course'));
    if (route === '/carreras/') check(`${route} ItemList`, types.includes('ItemList'));
    if (route === '/ingresantes/') check(`${route} FAQPage`, types.includes('FAQPage'));
    if (route.startsWith('/novedades/') && route !== '/novedades/') check(`${route} NewsArticle`, types.includes('NewsArticle'));
  }
  check('títulos únicos', [...titles.values()].every((n) => n === 1));
  check('descripciones únicas', [...descs.values()].every((n) => n === 1));

  const og = await fetch(BASE + '/assets/hero/og-isfdyt24.jpg');
  check('og:image 200', og.status === 200, String(og.status));

  const robots = await (await fetch(BASE + '/robots.txt')).text();
  check('robots.txt apunta al sitemap', robots.includes(`Sitemap: ${SITE}/sitemap.xml`));

  const sitemapRes = await fetch(BASE + '/sitemap.xml');
  const sitemap = await sitemapRes.text();
  const urls = sitemap.match(/<url>/g) || [];
  check('sitemap 200 con 24 URLs', sitemapRes.status === 200 && urls.length === 24, `${urls.length} urls`);
  check('sitemap lastmod y priority', (sitemap.match(/<lastmod>/g) || []).length === 24 && (sitemap.match(/<priority>/g) || []).length === 24);

  console.log(`\nSEO: ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
