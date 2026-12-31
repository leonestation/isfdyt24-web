// Panel de administración: auth, contenido, consultas, estadísticas.
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(action, payload = {}) {
  const r = await fetch('/api/panel', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.message || 'Algo salió mal. Probá de nuevo.');
  return data;
}

const panelStatus = $('[data-panel-status]');
const say = (msg, ok = true) => { panelStatus.textContent = msg; panelStatus.dataset.state = ok ? 'ok' : 'error'; };

let content = null;
let me = null;

// ---------- Auth ----------
const authView = $('[data-auth-view]');
const panelView = $('[data-panel-view]');
let needsSetup = false;

async function init() {
  try {
    const status = await api('bootstrap-status');
    needsSetup = status.needsSetup;
    if (needsSetup) {
      $('[data-auth-title]').textContent = 'Crear el primer administrador';
      $('[data-auth-lead]').textContent = 'Ingresá el código de instalación y elegí tu usuario y contraseña. Esto se hace una sola vez.';
      $('[data-setup-field]').hidden = false;
      $('[data-auth-submit]').textContent = 'Crear administrador e ingresar';
    }
    const { user } = await api('me');
    enter(user);
  } catch { /* sin sesión: queda el login */ }
}

$('[data-auth-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const status = $('[data-auth-status]');
  try {
    const { user } = await api(needsSetup ? 'bootstrap' : 'login', data);
    enter(user);
  } catch (err) {
    status.textContent = err.message;
    status.dataset.state = 'error';
  }
});

$('[data-admin-logout]').addEventListener('click', async () => {
  await api('logout').catch(() => {});
  window.location.reload();
});

async function enter(user) {
  me = user;
  await loadContent();
  authView.hidden = true;
  panelView.hidden = false;
  $('[data-admin-session]').hidden = false;
  $('[data-admin-user]').textContent = `${user.username} (${user.role === 'admin' ? 'administrador' : 'editor'})`;
  loadStats();
  loadInquiries();
  if (user.role === 'admin') loadUsers();
}

// ---------- Tabs ----------
document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    document.querySelectorAll('[data-tab-panel]').forEach((p) => { p.hidden = p.dataset.tabPanel !== btn.dataset.tab; });
  });
});

// ---------- Contenido ----------
async function loadContent() {
  const data = await api('content');
  content = data.content;
  renderNews();
  renderMilestones();
  const form = $('[data-announcement-form]');
  form.elements.active.checked = Boolean(content.announcement?.active);
  form.elements.text.value = content.announcement?.text || '';
  form.elements.href.value = content.announcement?.href || '';
  form.elements.linkLabel.value = content.announcement?.linkLabel || '';
}

async function saveContent(message) {
  const data = await api('save-content', { content });
  content = data.content;
  renderNews();
  renderMilestones();
  say(message);
}

function renderNews() {
  $('[data-news-list]').innerHTML = content.news.map((item, i) => `
    <article class="admin-item">
      <div><h3>${esc(item.title)}</h3><p>${esc(item.dateLabel)} · ${esc(item.source)}</p><p>${esc(item.excerpt)}</p></div>
      <div class="admin-item-actions">
        <button type="button" class="admin-btn admin-btn--ghost admin-btn--small" data-news-edit="${i}">Editar</button>
        <button type="button" class="admin-btn admin-btn--danger admin-btn--small" data-news-delete="${i}">Borrar</button>
      </div>
    </article>`).join('') || '<p class="admin-muted">Todavía no hay novedades.</p>';
}

function renderMilestones() {
  $('[data-milestone-list]').innerHTML = content.milestones.map((m, i) => `
    <article class="admin-item">
      <div><h3>${esc(m.title)}</h3><p>${esc(m.label)} · ${esc(m.kind)}</p><p>${esc(m.note)}</p></div>
      <div class="admin-item-actions">
        <button type="button" class="admin-btn admin-btn--ghost admin-btn--small" data-milestone-edit="${i}">Editar</button>
        <button type="button" class="admin-btn admin-btn--danger admin-btn--small" data-milestone-delete="${i}">Borrar</button>
      </div>
    </article>`).join('') || '<p class="admin-muted">Todavía no hay fechas.</p>';
}

const newsEditor = $('[data-news-editor]');
function openNewsEditor(index) {
  const item = index >= 0 ? content.news[index] : null;
  $('[data-news-editor-title]').textContent = item ? 'Editar novedad' : 'Nueva novedad';
  newsEditor.elements.index.value = index;
  newsEditor.elements.title.value = item?.title || '';
  newsEditor.elements.date.value = item?.date || new Date().toISOString().slice(0, 10);
  newsEditor.elements.excerpt.value = item?.excerpt || '';
  newsEditor.elements.body.value = (item?.body || []).join('\n\n');
  newsEditor.elements.source.value = item?.source || '';
  newsEditor.elements.sourceUrl.value = item?.sourceUrl || '';
  newsEditor.hidden = false;
  newsEditor.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('[data-news-new]').addEventListener('click', () => openNewsEditor(-1));
$('[data-news-cancel]').addEventListener('click', () => { newsEditor.hidden = true; });
document.addEventListener('click', async (e) => {
  const edit = e.target.closest('[data-news-edit]');
  const del = e.target.closest('[data-news-delete]');
  const mEdit = e.target.closest('[data-milestone-edit]');
  const mDel = e.target.closest('[data-milestone-delete]');
  try {
    if (edit) openNewsEditor(Number(edit.dataset.newsEdit));
    if (del && confirm('¿Borrar esta novedad de la web?')) {
      content.news.splice(Number(del.dataset.newsDelete), 1);
      await saveContent('Novedad borrada. Ya no se ve en la web.');
    }
    if (mEdit) openMilestoneEditor(Number(mEdit.dataset.milestoneEdit));
    if (mDel && confirm('¿Borrar esta fecha del calendario?')) {
      content.milestones.splice(Number(mDel.dataset.milestoneDelete), 1);
      await saveContent('Fecha borrada. Ya no se ve en el calendario.');
    }
  } catch (err) { say(err.message, false); }
});
newsEditor.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = newsEditor.elements;
  const index = Number(f.index.value);
  const previous = index >= 0 ? content.news[index] : null;
  const item = {
    ...(previous || {}),
    title: f.title.value, date: f.date.value, excerpt: f.excerpt.value,
    body: f.body.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    source: f.source.value, sourceUrl: f.sourceUrl.value,
  };
  if (index >= 0) content.news[index] = item; else content.news.unshift(item);
  try {
    await saveContent('Novedad publicada. Ya se ve en la web.');
    newsEditor.hidden = true;
  } catch (err) { say(err.message, false); }
});

const milestoneEditor = $('[data-milestone-editor]');
function openMilestoneEditor(index) {
  const m = index >= 0 ? content.milestones[index] : null;
  $('[data-milestone-editor-title]').textContent = m ? 'Editar fecha' : 'Nueva fecha';
  milestoneEditor.elements.index.value = index;
  milestoneEditor.elements.title.value = m?.title || '';
  milestoneEditor.elements.start.value = m?.start || '';
  milestoneEditor.elements.end.value = m?.end || '';
  milestoneEditor.elements.kind.value = m?.kind || 'inscripcion';
  milestoneEditor.elements.label.value = m?.label || '';
  milestoneEditor.elements.note.value = m?.note || '';
  milestoneEditor.elements.monthWide.checked = Boolean(m?.monthWide);
  milestoneEditor.hidden = false;
  milestoneEditor.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('[data-milestone-new]').addEventListener('click', () => openMilestoneEditor(-1));
$('[data-milestone-cancel]').addEventListener('click', () => { milestoneEditor.hidden = true; });
milestoneEditor.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = milestoneEditor.elements;
  const index = Number(f.index.value);
  const previous = index >= 0 ? content.milestones[index] : null;
  const item = {
    ...(previous || {}),
    title: f.title.value, start: f.start.value, end: f.end.value,
    kind: f.kind.value, label: f.label.value, note: f.note.value,
    monthWide: f.monthWide.checked,
  };
  if (index >= 0) content.milestones[index] = item; else content.milestones.push(item);
  try {
    await saveContent('Fecha publicada. Ya se ve en el calendario.');
    milestoneEditor.hidden = true;
  } catch (err) { say(err.message, false); }
});

$('[data-announcement-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  content.announcement = {
    active: f.active.checked, text: f.text.value,
    href: f.href.value, linkLabel: f.linkLabel.value,
  };
  try { await saveContent('Aviso actualizado en la web.'); } catch (err) { say(err.message, false); }
});

// ---------- Estadísticas ----------
async function loadStats() {
  try {
    const { days } = await api('stats');
    const total = (fn) => days.reduce((acc, d) => acc + fn(d), 0);
    const views = total((d) => Object.values(d.pages).reduce((a, b) => a + b, 0));
    const ev = (name) => total((d) => Object.entries(d.events)
      .filter(([k]) => k === name || k.startsWith(`${name}:`)).reduce((a, [, v]) => a + v, 0));
    $('[data-stats-cards]').innerHTML = [
      [views, 'Visitas (30 días)'],
      [ev('career_view'), 'Vistas de carreras'],
      [ev('pdf_download'), 'Planes PDF descargados'],
      [ev('inscription_click'), 'Clics en inscripción'],
      [ev('contact_click'), 'Clics de contacto'],
      [ev('form_submit'), 'Consultas enviadas'],
    ].map(([n, label]) => `<div class="admin-stat"><strong>${n}</strong><span>${label}</span></div>`).join('');
    const perDay = days.map((d) => Object.values(d.pages).reduce((a, b) => a + b, 0));
    const max = Math.max(1, ...perDay);
    $('[data-stats-chart]').innerHTML = days.map((d, i) =>
      `<i style="height:${Math.max(3, Math.round((perDay[i] / max) * 100))}%" title="${d.day}: ${perDay[i]} visitas"></i>`).join('');
    const rank = (obj, limit = 10) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, limit)
      .map(([k, v]) => `<li><b>${v}</b> · ${esc(k)}</li>`).join('') || '<li class="admin-muted">Sin datos todavía.</li>';
    const pages = {}; const events = {};
    days.forEach((d) => {
      Object.entries(d.pages).forEach(([k, v]) => { pages[k] = (pages[k] || 0) + v; });
      Object.entries(d.events).forEach(([k, v]) => { if (k !== 'pageview') events[k] = (events[k] || 0) + v; });
    });
    $('[data-stats-pages]').innerHTML = rank(pages);
    const eventNames = { career_view: 'Vista de carrera', pdf_download: 'Descarga de plan PDF', inscription_click: 'Clic en inscripción', contact_click: 'Clic de contacto', form_submit: 'Consulta enviada' };
    const prettyEvents = {};
    Object.entries(events).forEach(([k, v]) => {
      const [name, ...rest] = k.split(':');
      const label = eventNames[name] ? (rest.length ? `${eventNames[name]}: ${rest.join(':')}` : eventNames[name]) : k;
      prettyEvents[label] = (prettyEvents[label] || 0) + v;
    });
    $('[data-stats-events]').innerHTML = rank(prettyEvents);
  } catch { /* resumen sin datos */ }
}

// ---------- Consultas ----------
async function loadInquiries() {
  try {
    const { inquiries } = await api('inquiries');
    const unread = inquiries.filter((i) => !i.read).length;
    const badge = $('[data-unread-badge]');
    badge.hidden = unread === 0;
    badge.textContent = unread;
    $('[data-inquiries]').innerHTML = inquiries.map((i) => `
      <article class="admin-item ${i.read ? '' : 'admin-inquiry--unread'}">
        <div>
          <h3>${esc(i.topic)} · ${esc(i.reference)}</h3>
          <p><b>${esc(i.name)}</b> · <a href="mailto:${esc(i.email)}">${esc(i.email)}</a>${i.phone ? ` · ${esc(i.phone)}` : ''}</p>
          <p>${esc(new Date(i.receivedAt).toLocaleString('es-AR'))}${i.read ? '' : ' · <b>Sin leer</b>'}</p>
          <p>${esc(i.message)}</p>
        </div>
        <div class="admin-item-actions">
          ${i.read ? '' : `<button type="button" class="admin-btn admin-btn--ghost admin-btn--small" data-inquiry-read="${esc(i.id)}">Marcar leída</button>`}
          <button type="button" class="admin-btn admin-btn--danger admin-btn--small" data-inquiry-delete="${esc(i.id)}">Borrar</button>
        </div>
      </article>`).join('') || '<p class="admin-muted">Todavía no llegaron consultas.</p>';
  } catch { /* sin consultas */ }
}
document.addEventListener('click', async (e) => {
  const read = e.target.closest('[data-inquiry-read]');
  const del = e.target.closest('[data-inquiry-delete]');
  try {
    if (read) { await api('inquiry-read', { id: read.dataset.inquiryRead }); loadInquiries(); }
    if (del && confirm('¿Borrar esta consulta?')) { await api('inquiry-delete', { id: del.dataset.inquiryDelete }); loadInquiries(); say('Consulta borrada.'); }
  } catch (err) { say(err.message, false); }
});

// ---------- Usuarios ----------
async function loadUsers() {
  try {
    const { users } = await api('users');
    $('[data-users]').innerHTML = users.map((u) => `
      <article class="admin-item">
        <div><h3>${esc(u.username)}</h3><p>${u.role === 'admin' ? 'Administrador' : 'Editor'} · desde ${esc(new Date(u.createdAt).toLocaleDateString('es-AR'))}</p></div>
        ${u.username === me.username ? '' : `<div class="admin-item-actions"><button type="button" class="admin-btn admin-btn--danger admin-btn--small" data-user-delete="${esc(u.username)}">Borrar</button></div>`}
      </article>`).join('');
  } catch { $('[data-users]').innerHTML = '<p class="admin-muted">Solo un administrador gestiona usuarios.</p>'; }
}
document.addEventListener('click', async (e) => {
  const del = e.target.closest('[data-user-delete]');
  if (!del || !confirm(`¿Borrar el usuario ${del.dataset.userDelete}?`)) return;
  try { await api('user-delete', { username: del.dataset.userDelete }); loadUsers(); say('Usuario borrado.'); }
  catch (err) { say(err.message, false); }
});
$('[data-user-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  try {
    await api('user-create', data);
    e.target.reset();
    loadUsers();
    say('Usuario creado. Pasale la contraseña inicial por un canal seguro y que la cambie al ingresar.');
  } catch (err) { say(err.message, false); }
});
$('[data-password-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  try {
    await api('change-password', data);
    e.target.reset();
    say('Contraseña cambiada.');
  } catch (err) { say(err.message, false); }
});

init();
