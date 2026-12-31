// Capa compartida de la API (funciones serverless Vercel).
// Persistencia: Vercel Blob privado. Sin token y con
// PANEL_STORAGE=memory (solo pruebas locales) usa memoria del proceso;
// en producción sin token falla cerrado, nunca guarda en memoria.
import { put, get, list, del } from '@vercel/blob';
import crypto from 'node:crypto';
import seedContent from '../src/data/seed-content.json' with { type: 'json' };

export const seed = seedContent;

const memory = new Map();
const useMemory = () => process.env.PANEL_STORAGE === 'memory';
const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function readJson(pathname, fallback = null) {
  if (useMemory()) return memory.has(pathname) ? structuredClone(memory.get(pathname)) : fallback;
  if (!hasBlob()) throw new Error('storage_unavailable');
  const result = await get(pathname, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return fallback;
  const text = await new Response(result.stream).text();
  try { return JSON.parse(text); } catch { return fallback; }
}

export async function writeJson(pathname, value) {
  if (useMemory()) { memory.set(pathname, structuredClone(value)); return; }
  if (!hasBlob()) throw new Error('storage_unavailable');
  await put(pathname, JSON.stringify(value), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 0,
  });
}

export async function listJson(prefix) {
  if (useMemory()) {
    return [...memory.entries()]
      .filter(([k]) => k.startsWith(prefix))
      .map(([pathname, value]) => ({ pathname, value: structuredClone(value) }));
  }
  if (!hasBlob()) throw new Error('storage_unavailable');
  const { blobs } = await list({ prefix });
  const out = [];
  for (const blob of blobs) {
    const value = await readJson(blob.pathname, null);
    if (value) out.push({ pathname: blob.pathname, value });
  }
  return out;
}

export async function deletePath(pathname) {
  if (useMemory()) { memory.delete(pathname); return; }
  if (!hasBlob()) throw new Error('storage_unavailable');
  await del(pathname);
}

/** Contenido publicado: lo del panel o, si nunca se guardó, la semilla. */
export async function readContent() {
  const stored = await readJson('content.json', null);
  if (stored && Array.isArray(stored.news) && Array.isArray(stored.milestones)) return stored;
  return structuredClone(seed);
}

// ---------- Auth: usuarios individuales, scrypt + sesión HMAC ----------

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHex) {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

const sessionSecret = () => process.env.PANEL_SESSION_SECRET || '';

export function createSession(user) {
  const payload = Buffer.from(JSON.stringify({
    u: user.username, r: user.role, exp: Date.now() + 8 * 60 * 60 * 1000,
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function readSession(req) {
  if (!sessionSecret()) return null;
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)panel_session=([^;]+)/);
  if (!match) return null;
  const [payload, sig] = match[1].split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!data.u || data.exp < Date.now()) return null;
    return { username: data.u, role: data.r };
  } catch { return null; }
}

export function sessionCookie(value, maxAgeSeconds) {
  const secure = process.env.PANEL_STORAGE === 'memory' ? '' : '; Secure';
  return `panel_session=${value}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

// ---------- Utilidades HTTP / validación ----------

export function json(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text) return {};
  try { return JSON.parse(text); } catch { return null; }
}

export const clean = (v, max) => String(v ?? '').trim().slice(0, max);
export const slugify = (v) => clean(v, 120).toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'nota';

// Rate limit en memoria por instancia (suficiente como freno básico;
// documentado como límite en el diseño).
const buckets = new Map();
export function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  buckets.set(key, arr);
  return arr.length > limit;
}

export const clientIp = (req) =>
  String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
