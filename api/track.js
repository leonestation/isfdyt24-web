// POST /api/track — analíticas propias sin cookies.
// Solo contadores diarios agregados por página/evento; no se guarda
// IP, ni identificador, ni user-agent. Eventos: pageview, career_view,
// pdf_download, inscription_click, contact_click, form_submit.
import { readJson, writeJson, readBody, json, clean, rateLimited, clientIp } from './_lib.js';

const EVENTS = new Set(['pageview', 'career_view', 'pdf_download', 'inscription_click', 'contact_click', 'form_submit']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
  if (rateLimited(`track:${clientIp(req)}`, 120, 60_000)) return json(res, 429, { error: 'rate_limited' });
  const body = await readBody(req);
  if (!body || !EVENTS.has(body.event)) return json(res, 400, { error: 'invalid_event' });
  const path = clean(body.path, 120) || '/';
  const label = clean(body.label, 120);
  const day = new Date().toISOString().slice(0, 10);
  try {
    const stats = (await readJson(`stats/${day}.json`, null)) || { day, pages: {}, events: {} };
    if (body.event === 'pageview') stats.pages[path] = (stats.pages[path] || 0) + 1;
    const key = label ? `${body.event}:${label}` : body.event;
    stats.events[key] = (stats.events[key] || 0) + 1;
    await writeJson(`stats/${day}.json`, stats);
    return json(res, 204, {});
  } catch {
    return json(res, 503, { error: 'stats_unavailable' });
  }
}
