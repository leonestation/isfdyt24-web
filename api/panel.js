// POST /api/panel — panel de administración (auth real).
// Acciones: bootstrap (primer admin, una sola vez), login, logout, me,
// save-content, inquiries, inquiry-read, inquiry-delete, stats,
// users, user-create, user-delete, change-password.
import {
  readJson, writeJson, listJson, deletePath, readContent,
  hashPassword, verifyPassword, createSession, readSession, sessionCookie,
  readBody, json, clean, slugify, rateLimited, clientIp,
} from './_lib.js';

const readUsers = async () => (await readJson('panel-users.json', null)) || [];
const writeUsers = (users) => writeJson('panel-users.json', users);
const publicUser = (u) => ({ username: u.username, role: u.role, createdAt: u.createdAt });

function validateContent(input) {
  if (!input || typeof input !== 'object') return null;
  const announcement = {
    text: clean(input.announcement?.text, 200),
    href: clean(input.announcement?.href, 300) || '/ingresantes/',
    linkLabel: clean(input.announcement?.linkLabel, 60) || 'Ver más',
    active: Boolean(input.announcement?.active),
  };
  if (!Array.isArray(input.news) || input.news.length > 200) return null;
  const seenSlugs = new Set();
  const news = [];
  for (const item of input.news) {
    const title = clean(item.title, 200);
    const date = clean(item.date, 10);
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    let slug = slugify(item.slug || title);
    while (seenSlugs.has(slug)) slug = `${slug}-2`;
    seenSlugs.add(slug);
    const d = new Date(`${date}T12:00:00Z`);
    const dateLabel = d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const dateShort = d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    news.push({
      slug, date, dateLabel, dateShort, title,
      excerpt: clean(item.excerpt, 400),
      body: (Array.isArray(item.body) ? item.body : [item.body]).map((p) => clean(p, 4000)).filter(Boolean).slice(0, 20),
      source: clean(item.source, 120) || 'Instituto',
      sourceUrl: clean(item.sourceUrl, 500),
      ...(item.staticPage ? { staticPage: true } : {}),
    });
  }
  news.sort((a, b) => b.date.localeCompare(a.date));
  if (!Array.isArray(input.milestones) || input.milestones.length > 200) return null;
  const milestones = [];
  for (const m of input.milestones) {
    const title = clean(m.title, 200);
    if (!title) return null;
    const start = /^\d{4}-\d{2}-\d{2}$/.test(clean(m.start, 10)) ? clean(m.start, 10) : '';
    const end = /^\d{4}-\d{2}-\d{2}$/.test(clean(m.end, 10)) ? clean(m.end, 10) : '';
    const fmt = (iso) => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '';
    milestones.push({
      id: slugify(m.id || title),
      title, start, end,
      label: clean(m.label, 80) || (start ? (end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start)) : 'A confirmar'),
      kind: ['inscripcion', 'mesas', 'receso', 'informativa', 'reapertura', 'pendiente'].includes(m.kind) ? m.kind : 'pendiente',
      note: clean(m.note, 1000),
      ...(m.monthWide ? { monthWide: true } : {}),
    });
  }
  return { announcement, news, milestones };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
  const body = await readBody(req);
  if (!body || !body.action) return json(res, 400, { error: 'invalid_body' });
  const { action } = body;

  try {
    if (action === 'bootstrap-status') {
      const users = await readUsers();
      return json(res, 200, { needsSetup: users.length === 0 });
    }

    if (action === 'bootstrap') {
      if (rateLimited(`bootstrap:${clientIp(req)}`, 5, 10 * 60_000)) return json(res, 429, { error: 'rate_limited' });
      const users = await readUsers();
      if (users.length) return json(res, 409, { error: 'already_configured' });
      if (!process.env.PANEL_SETUP_TOKEN || clean(body.setupToken, 200) !== process.env.PANEL_SETUP_TOKEN) {
        return json(res, 403, { error: 'invalid_setup_token', message: 'Código de instalación incorrecto.' });
      }
      const username = clean(body.username, 40).toLowerCase();
      const password = String(body.password || '');
      if (!/^[a-z0-9._-]{3,40}$/.test(username)) return json(res, 422, { error: 'validation', message: 'Usuario: 3 a 40 caracteres, letras minúsculas, números, punto, guión o guión bajo.' });
      if (password.length < 10) return json(res, 422, { error: 'validation', message: 'La contraseña debe tener al menos 10 caracteres.' });
      const user = { username, role: 'admin', ...hashPassword(password), createdAt: new Date().toISOString() };
      await writeUsers([user]);
      return json(res, 201, { ok: true, user: publicUser(user) },
        { 'Set-Cookie': sessionCookie(createSession(user), 8 * 60 * 60) });
    }

    if (action === 'login') {
      if (rateLimited(`login:${clientIp(req)}`, 10, 10 * 60_000)) {
        return json(res, 429, { error: 'rate_limited', message: 'Demasiados intentos. Esperá unos minutos.' });
      }
      const username = clean(body.username, 40).toLowerCase();
      const users = await readUsers();
      const user = users.find((u) => u.username === username);
      if (!user || !verifyPassword(String(body.password || ''), user.salt, user.hash)) {
        return json(res, 401, { error: 'invalid_credentials', message: 'Usuario o contraseña incorrectos.' });
      }
      return json(res, 200, { ok: true, user: publicUser(user) },
        { 'Set-Cookie': sessionCookie(createSession(user), 8 * 60 * 60) });
    }

    if (action === 'logout') {
      return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
    }

    const session = readSession(req);
    if (!session) return json(res, 401, { error: 'unauthorized' });
    const users = await readUsers();
    const me = users.find((u) => u.username === session.username);
    if (!me) return json(res, 401, { error: 'unauthorized' });

    if (action === 'me') return json(res, 200, { user: publicUser(me) });
    if (action === 'content') return json(res, 200, { content: await readContent() });

    if (action === 'save-content') {
      const content = validateContent(body.content);
      if (!content) return json(res, 422, { error: 'validation', message: 'Contenido inválido: revisá títulos y fechas.' });
      content.updatedAt = new Date().toISOString();
      content.updatedBy = me.username;
      await writeJson('content.json', content);
      return json(res, 200, { ok: true, content });
    }

    if (action === 'inquiries') {
      const items = (await listJson('inquiries/')).map((i) => i.value)
        .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
      return json(res, 200, { inquiries: items });
    }
    if (action === 'inquiry-read' || action === 'inquiry-delete') {
      const id = clean(body.id, 80);
      if (!/^[\w-]+$/.test(id)) return json(res, 400, { error: 'invalid_id' });
      if (action === 'inquiry-delete') { await deletePath(`inquiries/${id}.json`); return json(res, 200, { ok: true }); }
      const inquiry = await readJson(`inquiries/${id}.json`, null);
      if (!inquiry) return json(res, 404, { error: 'not_found' });
      inquiry.read = true;
      await writeJson(`inquiries/${id}.json`, inquiry);
      return json(res, 200, { ok: true });
    }

    if (action === 'stats') {
      const days = [];
      for (let i = 29; i >= 0; i -= 1) {
        const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        days.push((await readJson(`stats/${day}.json`, null)) || { day, pages: {}, events: {} });
      }
      return json(res, 200, { days });
    }

    if (action === 'change-password') {
      if (!verifyPassword(String(body.currentPassword || ''), me.salt, me.hash)) {
        return json(res, 401, { error: 'invalid_credentials', message: 'La contraseña actual no coincide.' });
      }
      const password = String(body.newPassword || '');
      if (password.length < 10) return json(res, 422, { error: 'validation', message: 'La nueva contraseña debe tener al menos 10 caracteres.' });
      Object.assign(me, hashPassword(password));
      await writeUsers(users);
      return json(res, 200, { ok: true });
    }

    if (action === 'users') {
      if (me.role !== 'admin') return json(res, 403, { error: 'forbidden' });
      return json(res, 200, { users: users.map(publicUser) });
    }
    if (action === 'user-create') {
      if (me.role !== 'admin') return json(res, 403, { error: 'forbidden' });
      const username = clean(body.username, 40).toLowerCase();
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'editor';
      if (!/^[a-z0-9._-]{3,40}$/.test(username)) return json(res, 422, { error: 'validation', message: 'Usuario inválido.' });
      if (password.length < 10) return json(res, 422, { error: 'validation', message: 'Contraseña de al menos 10 caracteres.' });
      if (users.some((u) => u.username === username)) return json(res, 409, { error: 'exists', message: 'Ese usuario ya existe.' });
      const user = { username, role, ...hashPassword(password), createdAt: new Date().toISOString() };
      users.push(user);
      await writeUsers(users);
      return json(res, 201, { ok: true, user: publicUser(user) });
    }
    if (action === 'user-delete') {
      if (me.role !== 'admin') return json(res, 403, { error: 'forbidden' });
      const username = clean(body.username, 40).toLowerCase();
      if (username === me.username) return json(res, 422, { error: 'validation', message: 'No podés borrar tu propio usuario.' });
      const next = users.filter((u) => u.username !== username);
      if (!next.some((u) => u.role === 'admin')) return json(res, 422, { error: 'validation', message: 'Debe quedar al menos un administrador.' });
      await writeUsers(next);
      return json(res, 200, { ok: true });
    }

    return json(res, 400, { error: 'unknown_action' });
  } catch (err) {
    if (err.message === 'storage_unavailable') return json(res, 503, { error: 'storage_unavailable' });
    return json(res, 500, { error: 'internal' });
  }
}
