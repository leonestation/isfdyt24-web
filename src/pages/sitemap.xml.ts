import type { APIRoute } from 'astro';
import { careers } from '../data/careers';
import { news } from '../data/news';

// Sitemap generado desde los datos, no a mano: agregar/quitar una carrera
// o una novedad actualiza el sitemap solo en el build. Antes era un
// public/sitemap.xml estático que quedaba viejo (no incluía carreras nuevas).
const SITE = 'https://isfdyt24.vercel.app';

const STATIC_ROUTES = [
  '/',
 '/biblioteca/', '/carreras/', '/calendario/', '/contacto/',
  '/estudiantes/', '/ingresantes/', '/instituto/', '/novedades/',
];

export const GET: APIRoute = () => {
  const urls = [
    ...STATIC_ROUTES,
    ...careers.map((c) => `/carreras/${c.slug}/`),
    ...news.map((n) => `/novedades/${n.slug}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
