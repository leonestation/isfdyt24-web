// GET /api/content — contenido publicado desde el panel (público).
// La web estática lo consume al cargar; si falla, queda la semilla.
import { readContent, json } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'method_not_allowed' });
  try {
    const content = await readContent();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=60, stale-while-revalidate=300');
    return json(res, 200, content, { 'Cache-Control': 'public, max-age=0, must-revalidate, s-maxage=60, stale-while-revalidate=300' });
  } catch {
    return json(res, 503, { error: 'content_unavailable' });
  }
}
