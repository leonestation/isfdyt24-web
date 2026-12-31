// POST /api/contact — formulario de contacto real.
// Validación + honeypot + trampa de tiempo + rate-limit. La consulta
// queda registrada (Blob privado) y se lee en el panel. Aviso por mail
// opcional: solo si existen RESEND_API_KEY y CONTACT_NOTIFY_TO.
import crypto from 'node:crypto';
import { writeJson, readBody, json, clean, rateLimited, clientIp } from './_lib.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
  if (rateLimited(`contact:${clientIp(req)}`, 5, 10 * 60_000)) {
    return json(res, 429, { error: 'rate_limited', message: 'Demasiadas consultas seguidas. Esperá unos minutos.' });
  }
  const body = await readBody(req);
  if (!body) return json(res, 400, { error: 'invalid_body' });

  // Anti-spam sin captcha: campo trampa invisible + tiempo mínimo.
  if (clean(body.website, 200)) return json(res, 200, { ok: true, reference: 'RECIBIDA' });
  const startedAt = Number(body.startedAt || 0);
  if (!startedAt || Date.now() - startedAt < 2500) {
    return json(res, 400, { error: 'too_fast', message: 'Revisá el formulario y volvé a enviarlo.' });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 40);
  const topic = clean(body.topic, 80) || 'Consulta general';
  const message = clean(body.message, 3000);
  const errors = {};
  if (name.length < 2) errors.name = 'Ingresá tu nombre.';
  if (!EMAIL_RE.test(email)) errors.email = 'Ingresá un correo válido.';
  if (message.length < 10) errors.message = 'Contanos tu consulta (mínimo 10 caracteres).';
  if (Object.keys(errors).length) return json(res, 422, { error: 'validation', errors });

  const id = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const reference = id.slice(-8).toUpperCase();
  const inquiry = {
    id, reference, name, email, phone, topic, message,
    receivedAt: new Date().toISOString(), read: false,
  };
  try {
    await writeJson(`inquiries/${id}.json`, inquiry);
  } catch {
    return json(res, 503, { error: 'storage_unavailable', message: 'No pudimos registrar la consulta. Escribinos por correo.' });
  }

  // Aviso por mail (dormido sin claves; nunca bloquea el registro).
  if (process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_TO) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_NOTIFY_FROM || 'Web del instituto <onboarding@resend.dev>',
          to: [process.env.CONTACT_NOTIFY_TO],
          reply_to: email,
          subject: `Consulta web (${reference}): ${topic}`,
          text: `${name} <${email}>${phone ? ` · ${phone}` : ''}\n\n${message}`,
        }),
      });
    } catch { /* la consulta ya quedó registrada */ }
  }

  return json(res, 201, { ok: true, reference });
}
