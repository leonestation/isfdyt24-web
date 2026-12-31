import type { APIRoute } from 'astro';
import { careers } from '../data/careers';
import { news } from '../data/news';

// Sitemap generado desde los datos, no a mano: agregar/quitar una carrera
// o una novedad actualiza el sitemap solo en el build. Antes era un
// public/sitemap.xml estático que quedaba viejo (no incluía carreras nuevas).
// lastmod: fecha del build para páginas vivas, fecha de la nota en novedades.
import { instituteConfig } from '../config/institute';
const SITE = instituteConfig.siteUrl;

const STATIC_ROUTES: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/carreras/', priority: '0.9', changefreq: 'weekly' },
  { path: '/ingresantes/', priority: '0.9', changefreq: 'weekly' },
  { path: '/instituto/', priority: '0.7', changefreq: 'monthly' },
  { path: '/calendario/', priority: '0.7', changefreq: 'weekly' },
  { path: '/contacto/', priority: '0.7', changefreq: 'monthly' },
  { path: '/biblioteca/', priority: '0.6', changefreq: 'monthly' },
  { path: '/estudiantes/', priority: '0.6', changefreq: 'weekly' },
  { path: '/novedades/', priority: '0.6', changefreq: 'weekly' },
];

export const GET: APIRoute = () => {
  const buildDate = new Date().toISOString().slice(0, 10);
  const entries = [
    ...STATIC_ROUTES.map((r) => ({ loc: `${SITE}${r.path}`, lastmod: buildDate, priority: r.priority, changefreq: r.changefreq })),
    ...careers.map((c) => ({
      loc: `${SITE}/carreras/${c.slug}/`,
      lastmod: buildDate,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    ...news.map((n) => ({
      loc: `${SITE}/novedades/${n.slug}/`,
      lastmod: n.date,
      priority: '0.5',
      changefreq: 'yearly',
    })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (e) =>
        `  <url><loc>${e.loc}</loc><lastmod>${e.lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`,
    )
    .join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
