document.documentElement.classList.add('js');
const header = document.querySelector('[data-header]');
const toggle = document.querySelector('[data-menu-toggle]');
const panel = document.querySelector('[data-mobile-panel]');

// Píldora flotante al hacer scroll + CTA fijo en móvil (html.is-scrolled).
// Scroll fluido (28/12/2026): un solo listener con rAF; nada de trabajo
// por evento de scroll crudo. La barra de progreso va por transform
// (compositor), no por width (layout+paint en cada frame).
const progressBar = document.querySelector('[data-scroll-progress]');
let scrollTicking = false;
const updateOnScroll = () => {
  scrollTicking = false;
  const y = window.scrollY;
  header?.classList.toggle('is-scrolled', y > 12);
  header?.classList.toggle('is-pill', y > 140);
  document.documentElement.classList.toggle('is-scrolled', y > 400);
  if (progressBar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  }
};
updateOnScroll();
window.addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateOnScroll); }
}, { passive: true });

if (toggle && panel) {
  // v1.1.0 (P0-01): el panel debe llegar al borde inferior del viewport
  // en cualquier scroll: su top varía (con la barra de anuncio visible
  // empieza ~107 px, con scroll ~70 px), así que el max-height fijo del
  // CSS (100dvh - 7.7rem) lo dejaba 43 px corto. Se calcula en JS al
  // abrir y en cada resize mientras está abierto.
  const fitPanel = () => {
    if (panel.dataset.open !== 'true') return;
    const top = panel.getBoundingClientRect().top;
    panel.style.maxHeight = `${Math.max(320, window.innerHeight - top - 8)}px`;
  };
  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    panel.dataset.open = 'false';
    panel.style.maxHeight = '';
    document.documentElement.classList.remove('menu-open');
    document.body.style.overflow = '';
    const sr = toggle.querySelector('.sr-only');
    if (sr) sr.textContent = 'Abrir menú';
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    panel.dataset.open = String(open);
    document.documentElement.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const sr = toggle.querySelector('.sr-only');
    if (sr) sr.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    if (open) { fitPanel(); panel.querySelector('a')?.focus(); }
  });
  window.addEventListener('resize', fitPanel);
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.dataset.open === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 800) closeMenu(); });
}

// Buscador en vivo + filtros por área, combinados.
// Sin JS se ven todas las carreras; con JS se filtran al escribir.
document.querySelectorAll('[data-finder]').forEach((finder) => {
  const list = finder.parentElement.querySelector('[data-career-list]') || document.querySelector('[data-career-list]');
  if (!list) return;
  const input = finder.querySelector('[data-career-search]');
  const chips = finder.querySelectorAll('[data-filter]');
  const count = finder.querySelector('[data-finder-count]');
  const empty = finder.parentElement.querySelector('[data-finder-empty]') || document.querySelector('[data-finder-empty]');
  let activeFilter = 'all';
  const apply = () => {
    const q = (input?.value || '').trim().toLowerCase();
    let visible = 0;
    list.querySelectorAll('[data-area]').forEach((card) => {
      const okArea = activeFilter === 'all' || card.dataset.area === activeFilter;
      const okText = !q || (card.dataset.name || card.textContent.toLowerCase()).includes(q);
      const show = okArea && okText;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (count) count.textContent = visible === 1 ? '1 carrera' : `${visible} carreras`;
    if (empty) empty.hidden = visible !== 0;
    // Entrada escalonada al filtrar/buscar (fade/stagger, no aparición brusca).
    let i = 0;
    list.querySelectorAll('[data-area]').forEach((card) => {
      card.classList.remove('card-enter');
      if (card.hidden) return;
      void card.offsetWidth;
      card.style.setProperty('--enter-delay', `${i * 45}ms`);
      card.classList.add('card-enter');
      i += 1;
    });
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    activeFilter = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    apply();
  }));
  input?.addEventListener('input', apply);
  // v0.9.0 (D-14): entrada escalonada al cargar la página (mismo stagger
  // del filtro): la grilla nace con vida, no aparece de golpe.
  apply();
});

// Comparador de carreras (máx. 3, lado a lado) — v0.8.0: reescrito sobre
// localStorage (clave isfdyt24-compare) y el JSON embebido de careers.ts.
// La lógica anterior leía las tarjetas del DOM de la misma página y no
// sobrevivía a la navegación (cada navegación es carga completa). Sin
// localStorage disponible, degrada a estado en memoria de la página.
// Sin JS, la barra/tabla y los botones de añadir quedan ocultos (el JS
// los revela): el comparador es mejora progresiva, no contenido esencial.
const compareBar = document.querySelector('[data-compare-bar]');
const compareTable = document.querySelector('[data-compare-table]');
const compareDataEl = document.querySelector('[data-compare-data]');
if (compareBar && compareTable && compareDataEl) {
  let compareData = [];
  try { compareData = JSON.parse(compareDataEl.textContent || '[]'); } catch { compareData = []; }
  const bySlug = (slug) => compareData.find((c) => c.slug === slug);
  const KEY = 'isfdyt24-compare';
  let memorySel = [];
  const loadSel = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return [...memorySel];
      return JSON.parse(raw || '[]').filter((s) => bySlug(s));
    } catch { return [...memorySel]; }
  };
  const saveSel = (sel) => {
    memorySel = [...sel];
    try { localStorage.setItem(KEY, JSON.stringify(sel)); } catch { /* sin almacenamiento */ }
  };
  let selected = loadSel();
  const notice = compareBar.querySelector('[data-compare-notice]');
  const showNotice = (msg) => {
    if (!notice) return;
    notice.textContent = msg;
    notice.hidden = false;
    clearTimeout(showNotice._t);
    showNotice._t = setTimeout(() => { notice.hidden = true; }, 4000);
  };
  const fmtHours = (c) => (c.hoursLabel ? c.hoursLabel : (c.totalHours ? `${Number(c.totalHours).toLocaleString('es-AR')} hs` : 'No publicada en el diseño'));
  const render = () => {
    const countEl = compareBar.querySelector('[data-compare-count]');
    if (countEl) countEl.textContent = selected.length === 1 ? '1 seleccionada' : `${selected.length} seleccionadas`;
    const hintEl = compareBar.querySelector('[data-compare-hint]');
    if (hintEl) hintEl.hidden = selected.length !== 1;
    compareBar.hidden = selected.length === 0;
    if (selected.length < 2) { compareTable.hidden = true; compareTable.innerHTML = ''; }
    else {
      const rows = [
        ['Carrera', (c) => `<a href="/carreras/${c.slug}/">${c.name}</a>`],
        ['Área', (c) => c.area],
        ['Duración', (c) => `${c.durationYears} años`],
        ['Carga horaria', (c) => fmtHours(c)],
        ['Turnos', (c) => (c.turns || []).join(' · ')],
        ['Título que otorga', (c) => c.title],
        ['Resolución', (c) => c.resolution],
      ];
      compareTable.innerHTML = `<table class="compare-table"><thead><tr><th scope="col">Comparar</th>${selected.map((s) => `<th scope="col">${bySlug(s)?.name || s}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, fn]) => `<tr><th scope="row">${label}</th>${selected.map((s) => `<td>${fn(bySlug(s))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      compareTable.hidden = false;
    }
    // Sincronizar checkboxes del índice y botones de añadir de las fichas.
    document.querySelectorAll('[data-compare]').forEach((box) => {
      box.checked = selected.includes(box.dataset.compare);
    });
    document.querySelectorAll('[data-compare-add]').forEach((btn) => {
      const on = selected.includes(btn.dataset.compareAdd);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'Quitar de la comparación' : 'Añadir esta carrera a la comparación';
    });
  };
  const add = (slug) => {
    if (selected.includes(slug)) return;
    if (selected.length >= 3) { showNotice('Podés comparar hasta 3 carreras.'); return; }
    selected = [...selected, slug];
    saveSel(selected);
    render();
  };
  const remove = (slug) => {
    selected = selected.filter((s) => s !== slug);
    saveSel(selected);
    render();
  };
  document.querySelectorAll('[data-compare]').forEach((box) => box.addEventListener('change', () => {
    if (box.checked) {
      if (selected.length >= 3) { box.checked = false; showNotice('Podés comparar hasta 3 carreras.'); return; }
      add(box.dataset.compare);
    } else remove(box.dataset.compare);
  }));
  document.querySelectorAll('[data-compare-add]').forEach((btn) => btn.addEventListener('click', () => {
    const slug = btn.dataset.compareAdd;
    if (selected.includes(slug)) remove(slug); else add(slug);
  }));
  compareBar.querySelector('[data-compare-show]')?.addEventListener('click', () => {
    render();
    compareTable.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  compareBar.querySelector('[data-compare-clear]')?.addEventListener('click', () => {
    selected = [];
    saveSel(selected);
    render();
  });
  // Revelar el botón de añadir (oculto sin JS) y pintar el estado guardado.
  document.querySelectorAll('[data-compare-add]').forEach((btn) => { btn.hidden = false; });
  render();
}

// Pestañas genéricas (plan por año y pasos de inscripción): sin JS se
// muestran todos los paneles; con JS solo el activo.
document.querySelectorAll('[data-tabs]').forEach((wrap) => {
  const tabs = [...wrap.querySelectorAll('[data-tab]')];
  const panels = [...wrap.querySelectorAll('[data-panel]')];
  // Sin JS se ven todos los años/pasos; con JS solo el activo.
  panels.forEach((p, i) => { p.hidden = i !== 0; });
  const activate = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') activate(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') activate(tabs[(i - 1 + tabs.length) % tabs.length], true);
      if (e.key === 'Home') activate(tabs[0], true);
      if (e.key === 'End') activate(tabs[tabs.length - 1], true);
    });
  });
});

// Menú por públicos: solo por clic (y teclado). El :hover de CSS no
// controla la apertura: con hover el panel quedaba abierto mientras el
// cursor estaba encima y el segundo clic no podía cerrarlo ni actualizar
// aria-expanded. La visibilidad la manda la clase .is-open.
document.querySelectorAll('[data-nav-trigger]').forEach((trigger) => {
  const group = trigger.closest('.nav-group');
  if (!group) return;
  const closeAll = () => {
    document.querySelectorAll('[data-nav-trigger]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
    document.querySelectorAll('.nav-group.is-open').forEach((g) => g.classList.remove('is-open'));
  };
  trigger.addEventListener('click', () => {
    const wasOpen = group.classList.contains('is-open');
    closeAll();
    if (!wasOpen) {
      group.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    } else {
      // Al cerrar con clic, sacar el foco del botón: si no, :focus-within
      // mantiene el panel visible aunque ya esté cerrado.
      trigger.blur();
    }
  });
  group.addEventListener('focusout', (e) => {
    if (!group.contains(e.relatedTarget)) {
      trigger.setAttribute('aria-expanded', 'false');
      group.classList.remove('is-open');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-group')) {
    document.querySelectorAll('[data-nav-trigger]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
    document.querySelectorAll('.nav-group.is-open').forEach((g) => g.classList.remove('is-open'));
  }
});

// Calendario académico interactivo (nov 2026 – mar 2027). Sin JS queda
// visible la tabla de hitos con inicio y fin.
const cal = document.querySelector('[data-calendar]');
if (cal) {
  try {
  let data = {};
  try { data = JSON.parse(cal.querySelector('[data-calendar-data]')?.textContent || '{}'); } catch { data = {}; }
  const months = data.months || [];
  let milestones = data.milestones || [];
  const grid = cal.querySelector('[data-calendar-grid]');
  const monthEl = cal.querySelector('[data-calendar-month]');
  const eventsEl = cal.querySelector('[data-calendar-events]');
  const hintEl = cal.querySelector('[data-calendar-hint]');
  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const pad = (n) => String(n).padStart(2, '0');
  const eventsOn = (date) => milestones.filter((m) => m.start && !m.monthWide && parse(m.start) <= date && date <= parse(m.end || m.start));
  let idx = 0;
  const now = new Date();
  const curIdx = months.findIndex((m) => m.year === now.getFullYear() && m.month === now.getMonth());
  if (curIdx >= 0) idx = curIdx;
  const bannerEl = cal.querySelector('[data-calendar-month-banner]');
  const render = () => {
    if (!months[idx]) return;
    const { year, month, label } = months[idx];
    monthEl.textContent = label;
    // v0.9.0 (D-06): hitos de mes completo como banner, no como días
    // pintados: «durante todo diciembre», sin inventar un día exacto.
    if (bannerEl) {
      const wide = milestones.filter((m) => m.monthWide && m.start && m.end &&
        parse(m.start) <= new Date(year, month + 1, 0) && parse(m.end) >= new Date(year, month, 1));
      if (wide.length) {
        const parts = wide.map((m) => m.title.split(' · ')[0]);
        const list = parts.map((p, i) => (i === 0 ? p : p.charAt(0).toLowerCase() + p.slice(1))).join(' y ');
        // v1.3.0: el sufijo de «las fechas las confirma Secretaría» solo
        // se agrega si algún hito de mes completo es de charlas
        // informativas; con las charlas ya fechadas (14–18/12) no aplica.
        const suffix = wide.some((m) => m.kind === 'informativa') ? ' Las fechas por carrera las confirma Secretaría.' : '';
        bannerEl.textContent = `Este mes: ${list} durante todo ${label.toLowerCase()}.${suffix}`;
        bannerEl.hidden = false;
      } else bannerEl.hidden = true;
    }
    const startOffset = (new Date(year, month, 1).getDay() + 6) % 7; // lunes primero
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    let html = dayNames.map((d) => `<div class="cal-weekday" role="columnheader">${d}</div>`).join('');
    for (let i = 0; i < startOffset; i++) html += '<div class="cal-day cal-day--empty" aria-hidden="true"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const evs = eventsOn(date);
      const isToday = date.toDateString() === today.toDateString();
      const cls = `cal-day${evs.length ? ' cal-day--event' : ''}${isToday ? ' cal-day--today' : ''}`;
      const aria = `${d} de ${label}${isToday ? ' (hoy)' : ''}${evs.length ? ': ' + evs.map((e) => e.title).join('; ') : ''}`;
      html += `<button type="button" class="${cls}" role="gridcell" data-day="${year}-${pad(month + 1)}-${pad(d)}" ${evs.length ? '' : 'disabled'} aria-label="${aria}">${d}${isToday ? '<span class="cal-today-badge">Hoy</span>' : ''}${evs.length ? '<span class="cal-dot" aria-hidden="true"></span>' : ''}</button>`;
    }
    grid.innerHTML = html;
    eventsEl.innerHTML = '';
    if (hintEl) hintEl.hidden = false;
  };
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day]');
    if (!btn) return;
    const [y, m, d] = btn.dataset.day.split('-').map(Number);
    const evs = eventsOn(new Date(y, m - 1, d));
    grid.querySelectorAll('.cal-day').forEach((b) => b.classList.toggle('cal-day--selected', b === btn));
    eventsEl.innerHTML = `<h3>${d}/${m}/${y}</h3>` + evs.map((ev) => `<article class="cal-event"><strong>${ev.title}</strong><span>${ev.label}</span><p>${ev.note}</p></article>`).join('');
    if (hintEl) hintEl.hidden = true;
  });
  document.addEventListener('panel-content', (e) => {
    if (Array.isArray(e.detail?.milestones)) { milestones = e.detail.milestones; render(); }
  });
  cal.querySelector('[data-calendar-prev]')?.addEventListener('click', () => { if (idx > 0) { idx -= 1; render(); } });
  cal.querySelector('[data-calendar-next]')?.addEventListener('click', () => { if (idx < months.length - 1) { idx += 1; render(); } });
  render();
  } catch { /* calendario interactivo no disponible; la tabla de hitos sigue visible */ }
}

// Buscador de hitos del calendario (filtra la tabla Nombre/Inicio/Fin).
const msSearch = document.querySelector('[data-milestone-search]');
if (msSearch) {
  let rows = [...document.querySelectorAll('[data-milestone-name]')];
  document.addEventListener('panel-content', () => { rows = [...document.querySelectorAll('[data-milestone-name]')]; });
  const empty = document.querySelector('[data-milestone-empty]');
  msSearch.addEventListener('input', () => {
    const q = msSearch.value.trim().toLowerCase();
    let visible = 0;
    rows.forEach((r) => {
      const show = !q || r.dataset.milestoneName.includes(q);
      r.hidden = !show;
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible !== 0;
  });
}

// Noticias en modal (vista rápida con fecha visible + compartir por
// WhatsApp). Sin JS, el enlace «Leer la nota» lleva a la página.
const newsDialog = document.querySelector('[data-news-dialog]');
if (newsDialog && typeof newsDialog.showModal === 'function') {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-news-open]');
    if (!btn) return;
    {
      const set = (sel, val) => { const el = newsDialog.querySelector(sel); if (el) el.textContent = val || ''; };
      set('[data-news-title]', btn.dataset.title);
      set('[data-news-date]', btn.dataset.date);
      set('[data-news-excerpt]', btn.dataset.excerpt);
      set('[data-news-body]', btn.dataset.body);
      const link = newsDialog.querySelector('[data-news-link]');
      if (link) link.href = btn.dataset.href || '#';
      const share = newsDialog.querySelector('[data-news-share]');
      if (share) share.href = btn.dataset.share || '#';
      newsDialog.showModal();
    }
  });
  newsDialog.addEventListener('click', (e) => { if (e.target === newsDialog) newsDialog.close(); });
  // Enlace profundo: /novedades/?nota=<slug> abre el modal de esa nota.
  const nota = new URLSearchParams(window.location.search).get('nota');
  if (nota) {
    const btn = document.querySelector(`[data-news-open][data-href="/novedades/${nota}/"]`);
    if (btn) btn.click();
  }
}

// Checklist de inscripción: progreso guardado en localStorage.
const checklist = document.querySelector('[data-checklist]');
if (checklist) {
  const boxes = [...checklist.querySelectorAll('input[type="checkbox"]')];
  const meter = document.querySelector('[data-checklist-progress]');
  const bar = document.querySelector('[data-checklist-bar]');
  const fill = document.querySelector('[data-checklist-fill]');
  const KEY = 'isfdyt24-checklist-2027';
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { saved = []; }
  boxes.forEach((box, i) => { box.checked = saved.includes(i); });
  const update = () => {
    const done = boxes.filter((b) => b.checked).length;
    const pct = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
    if (meter) meter.textContent = `${done} de ${boxes.length} documentos listos (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
    if (bar) { bar.setAttribute('aria-valuenow', String(pct)); }
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map((b, i) => (b.checked ? i : -1)).filter((i) => i >= 0))); } catch { /* sin almacenamiento */ }
  };
  boxes.forEach((box) => box.addEventListener('change', update));
  update();
}

// Contador en vivo: estado y cuenta atrás separados. El estado dice si la
// inscripción está abierta/cerrada; la etiqueta dice a qué apunta la
// cuenta (apertura, receso o reapertura). Antes las dos cosas se
// mezclaban en una sola frase.
document.querySelectorAll('[data-countdown]').forEach((el) => {
  const status = el.querySelector('[data-countdown-status]');
  const label = el.querySelector('[data-countdown-label]');
  const dEl = el.querySelector('[data-countdown-days]');
  const hEl = el.querySelector('[data-countdown-hours]');
  const mEl = el.querySelector('[data-countdown-mins]');
  const sEl = el.querySelector('[data-countdown-secs]');
  const open = new Date(el.dataset.open);
  const reopen = new Date(el.dataset.reopen);
  const pad = (n) => String(n).padStart(2, '0');
  // Flip/fade al cambiar el dígito: solo anima cuando el valor cambia.
  const setDigit = (node, val) => {
    if (!node || node.textContent === val) return;
    node.textContent = val;
    node.classList.remove('is-flip');
    void node.offsetWidth;
    node.classList.add('is-flip');
  };
  const tick = () => {
    const now = new Date();
    let target;
    let text;
    let state;
    if (now < open) { target = open; text = 'La inscripción abre en'; state = 'Inscripción 2027: todavía no abrió'; }
    else if (now < new Date('2026-12-30T00:00:00-03:00')) { target = new Date('2026-12-30T00:00:00-03:00'); text = 'Faltan para el receso'; state = 'Inscripción abierta · hasta el 30/12/2026'; }
    else if (now < reopen) { target = reopen; text = 'Faltan para la reapertura'; state = 'Receso · sin atención hasta el 11/02/2027'; }
    else { if (status) status.textContent = 'Inscripción 2027 en curso'; if (label) label.textContent = 'Inscripción abierta'; if (dEl) dEl.textContent = '0'; if (hEl) hEl.textContent = '00'; if (mEl) mEl.textContent = '00'; if (sEl) sEl.textContent = '00'; return; }
    if (status) status.textContent = state;
    if (label) label.textContent = text;
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    setDigit(dEl, String(days));
    setDigit(hEl, pad(hours));
    setDigit(mEl, pad(mins));
    setDigit(sEl, pad(secs));
  };
  tick();
  setInterval(tick, 1000);
});

// Contadores animados al entrar en pantalla.
const counters = document.querySelectorAll('[data-countup]');
if (counters.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      io.unobserve(el);
      const target = Number(el.dataset.countup);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const dur = 1200;
      const step = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = val.toLocaleString('es-AR') + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  counters.forEach((el) => io.observe(el));
}

// Reveal de secciones. El CSS solo oculta [data-reveal] cuando el JS
// confirma que el observer está activo (clase reveal-on): si el JS
// falla antes, si no hay IntersectionObserver o si el usuario prefiere
// movimiento reducido, todo queda visible. Además, un timeout de
// seguridad revela todo a los 2 s aunque el observer no dispare.
const revealEls = document.querySelectorAll('[data-reveal]');
const revealAll = () => revealEls.forEach((el) => el.classList.add('is-visible'));
if (revealEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  try {
    document.documentElement.classList.add('reveal-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
    setTimeout(revealAll, 2000);
  } catch { revealAll(); }
} else {
  revealAll();
}

// Franja de citas de Houssay: rotación AUTOMÁTICA con fundido cada 8 s,
// SIN controles (ni anterior/pausa/siguiente ni puntos): pasa sola. El
// texto es seleccionable y copiable (no es marquesina). Con
// prefers-reduced-motion no rota: queda la primera cita fija.
const quotes = document.querySelector('[data-quotes]');
if (quotes) {
  const items = [...quotes.querySelectorAll('[data-quote]')];
  const viewport = quotes.querySelector('[data-quotes-item]');
  let idx = 0;
  const show = (n) => {
    idx = (n + items.length) % items.length;
    const swap = () => {
      items.forEach((it, i) => { it.hidden = i !== idx; });
      viewport?.classList.remove('is-fading');
    };
    if (viewport) {
      viewport.classList.add('is-fading');
      setTimeout(swap, 500);
    } else swap();
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (items.length > 1 && !reduceMotion) setInterval(() => { if (!document.hidden) show(idx + 1); }, 8000);
}

// Mapa: el pin del embed de OpenStreetMap es estático y no responde al
// clic. El botón-pin centrado sobre el mapa abre un globo con nombre,
// dirección y enlaces a cómo llegar.
const mapFrame = document.querySelector('[data-map-frame]');
if (mapFrame) {
  const pin = mapFrame.querySelector('[data-map-pin]');
  const popup = mapFrame.querySelector('[data-map-popup]');
  const closeBtn = mapFrame.querySelector('[data-map-popup-close]');
  const setPopup = (open) => {
    if (!popup) return;
    popup.hidden = !open;
    pin?.setAttribute('aria-expanded', String(open));
  };
  pin?.addEventListener('click', () => setPopup(popup?.hidden !== false));
  closeBtn?.addEventListener('click', () => setPopup(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPopup(false); });
  // El placeholder estático ya está en el HTML ([data-map-static]:
  // mapa de OSM + dirección). El iframe interactivo NO trae src en el
  // HTML: se le asigna solo si OSM responde (fetch no-cors con timeout).
  // Antes el `load` retiraba el estático incluso cuando el iframe
  // fallaba por red y el mapa quedaba en blanco.
  const mapIframe = mapFrame.querySelector('iframe');
  const mapStatic = mapFrame.querySelector('[data-map-static]');
  const mapSrc = mapIframe?.dataset.mapSrc;
  if (mapIframe && mapSrc) {
    // v1.4.0: la sonda a OSM solo se dispara cuando el mapa se acerca
    // a la vista (IntersectionObserver, 200 px de margen): en la carga
    // inicial de /contacto/ no hay petición a OSM.
    // Si OSM no responde, el iframe se elimina y el estático queda
    // como respaldo (ya trae el enlace a OSM). Sin JS, el mapa
    // estático queda siempre visible.
    const probeMap = () => {
      const probe = fetch(mapSrc, { mode: 'no-cors', signal: AbortSignal.timeout(4000) });
      probe.then(
        () => {
          mapIframe.addEventListener('load', () => mapStatic?.remove());
          mapIframe.src = mapSrc;
        },
        () => { mapIframe.remove(); },
      );
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { io.disconnect(); probeMap(); } });
      }, { rootMargin: '200px' });
      io.observe(mapFrame);
    } else probeMap();
  }
}

// Video del hero: rotación AUTOMÁTICA de 3 tomas, SIN controles (ni
// pausa ni barra): autoplay muted, al terminar una toma pasa a la
// siguiente con fundido. En pantallas ≥1024 px usa las tomas HD;
// en móvil rotan las 3 tomas SD, más livianas. Con movimiento
// reducido no reproduce: queda el póster. Si el video falla, queda la
// imagen de respaldo.
// v1.4.0: tomas de 6 s (antes 10 s) con movimiento marcado — el cambio
// se nota en pocos segundos — y la toma siguiente se precarga mientras
// suena la actual, para que la rotación no se trabe. v1.4.1: en conexión
// lenta no se precarga (ahorra la descarga de la toma 2 en los primeros
// segundos); se carga al terminar la actual.
document.querySelectorAll('[data-hero-video]').forEach((video) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = navigator.connection || {};
  const slowConn = conn.saveData || ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
  const hd = window.matchMedia('(min-width: 1024px)').matches && !slowConn;
  const sources = hd
    ? (video.dataset.heroSources || '').split('|').filter(Boolean)
    : (video.dataset.heroSourcesSd || '').split('|').filter(Boolean);
  let i = 0;
  let preloadLink = null;
  let preloadedFor = -1;
  const preloadNext = (n) => {
    if (!sources.length || sources.length < 2) return;
    const next = sources[(n + 1) % sources.length];
    if (preloadLink) preloadLink.remove();
    preloadLink = document.createElement('link');
    preloadLink.rel = 'preload';
    preloadLink.as = 'video';
    preloadLink.href = next;
    document.head.appendChild(preloadLink);
  };
  // La toma siguiente se precarga cuando la actual pasa la mitad: con
  // 6 s por toma quedan ~3 s de ventaja para bajarla y la rotación no
  // se traba. En conexión lenta NO se precarga (ahorra ~500 KB en móvil
  // / ~800 KB en desktop en los primeros segundos): la toma siguiente
  // se carga al terminar la actual, con el fundido tapando la espera.
  video.addEventListener('timeupdate', () => {
    if (slowConn) return;
    if (video.duration && video.currentTime > video.duration / 2 && preloadedFor !== i) {
      preloadedFor = i;
      preloadNext(i);
    }
  });
  const load = (n) => {
    if (!sources.length) return;
    video.classList.add('is-switching');
    setTimeout(() => {
      video.src = sources[n % sources.length];
      video.load();
      video.play?.().catch(() => { /* autoplay bloqueado: queda el póster */ });
      video.classList.remove('is-switching');
    }, 600);
  };
  if (reduceMotion) {
    video.removeAttribute('autoplay');
    video.pause();
  } else if (sources.length) {
    // Toma inicial: el <source> del markup ya la trae (media query) y el
    // navegador ya está descargando. El JS solo la cambia si la lista de
    // rotación dice otra cosa (conexión lenta en desktop → SD); si es la
    // misma, NO se reasigna ni se hace load() (reiniciaría la descarga).
    const firstUrl = new URL(sources[0], document.baseURI).href;
    // Solo reasignar si el navegador YA eligió otro archivo: si
    // currentSrc está vacío la selección de <source> sigue en curso y
    // reasignar aborta esa selección.
    if (video.currentSrc && video.currentSrc !== firstUrl) {
      video.src = sources[0];
      video.load();
    }
    if (sources.length > 1) {
      video.addEventListener('ended', () => { i += 1; load(i); });
    } else {
      video.loop = true;
    }
    // Arranque INMEDIATO: play() ahora, sin esperar al load ni al
    // scroll. Si el navegador lo rechaza, un reintento en `canplay`,
    // una sola vez, sin loop.
    const tryPlay = () => {
      const p = video.play?.();
      if (p && typeof p.catch === 'function') p.catch(() => { /* queda el póster hasta canplay */ });
    };
    video.addEventListener('canplay', tryPlay, { once: true });
    tryPlay();
  }
  video.addEventListener('error', (e) => {
    // Solo el error del <video> en sí es fatal. Un <source> que falla es
    // normal con varias fuentes (el navegador pasa a la siguiente).
    if (e.target !== video) return;
    const img = video.querySelector('img');
    if (img) { img.style.display = 'block'; video.replaceWith(img); }
  }, true);
});

// ============ v0.6.0 — método del video: pulido por secciones ============

// Reveal del H1 por palabras (hero): divide los nodos de texto en spans
// con delay escalonado. Sin JS o con movimiento reducido, el título queda
// visible tal cual (el CSS solo oculta bajo html.js).
document.querySelectorAll('[data-word-reveal]').forEach((h) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let n = 0;
  const splitNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement('span');
        s.className = 'w-reveal';
        s.style.transitionDelay = `${n * 55}ms`;
        s.textContent = part;
        frag.appendChild(s);
        n += 1;
      });
      node.replaceWith(frag);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(splitNode);
    }
  };
  [...h.childNodes].forEach(splitNode);
  requestAnimationFrame(() => h.classList.add('is-revealed'));
});

const timeline = document.querySelector('[data-timeline]');
if (timeline) {
  const items = [...timeline.querySelectorAll('.timeline-item')];
  const fill = timeline.querySelector('[data-timeline-fill]');
  const revealAllT = () => items.forEach((it) => it.classList.add('is-visible'));
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('timeline-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.3 });
    items.forEach((it) => io.observe(it));
    setTimeout(revealAllT, 2500);
  } else revealAllT();
  const updateFill = () => {
    if (!fill) return;
    const r = timeline.getBoundingClientRect();
    const total = r.height + window.innerHeight * 0.6;
    const done = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - r.top) / total));
    fill.style.transform = `scaleY(${done.toFixed(3)})`;
  };
  updateFill();
  window.addEventListener('scroll', () => requestAnimationFrame(updateFill), { passive: true });
}

// Parallax leve ([data-parallax="factor"]): foto de biblioteca. Desplazamiento acotado, sin movimiento reducido.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const pxEls = [...document.querySelectorAll('[data-parallax]')].map((el) => ({
    el, factor: Number(el.dataset.parallax) || 0.08,
  }));
  if (pxEls.length) {
    let ticking = false;
    const updatePx = () => {
      ticking = false;
      const vh = window.innerHeight;
      pxEls.forEach(({ el, factor }) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const offset = (r.top + r.height / 2 - vh / 2) * factor;
        el.style.transform = `translateY(${(-offset).toFixed(1)}px)`;
      });
    };
    const onScrollPx = () => { if (!ticking) { ticking = true; requestAnimationFrame(updatePx); } };
    window.addEventListener('scroll', onScrollPx, { passive: true });
    window.addEventListener('resize', onScrollPx);
    updatePx();
  }
}

// Modo visual Automático / Día / Tarde / Noche: el modo inicial lo
// aplica el script inline del <head> (sin parpadeo). Automático (por
// defecto) sigue la hora local del visitante —mañana 06–13, tarde
// 13–20, noche 20–06— y cambia solo al cruzar un límite; un modo manual queda
// fijo hasta volver a Automático. Flechas mueven entre opciones.
{
  const PREFS = ['auto', 'dia', 'tarde', 'noche'];
  const LABEL = { dia: 'Mañana', tarde: 'Tarde', noche: 'Noche' };
  const THEME = { dia: '#f5f0e4', tarde: '#f6e8d2', noche: '#12283f' };
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('[data-mode-set]')];
  const byHour = () => {
    const h = new Date().getHours();
    return h >= 6 && h < 13 ? 'dia' : h >= 13 && h < 20 ? 'tarde' : 'noche';
  };
  let pref = root.dataset.modePref;
  if (!PREFS.includes(pref)) pref = 'auto';
  const sync = () => {
    const applied = root.dataset.mode || 'dia';
    buttons.forEach((b) => {
      const value = b.dataset.modeSet;
      b.setAttribute('aria-checked', String(value === pref));
      // En automático, un punto marca qué modo está aplicado ahora.
      if (pref === 'auto' && value === applied) b.dataset.applied = 'true';
      else delete b.dataset.applied;
      if (value === 'auto') {
        b.title = pref === 'auto' ? `Automático (ahora: ${LABEL[applied]})` : 'Automático';
        b.setAttribute('aria-label', pref === 'auto'
          ? `Modo automático según la hora, ahora ${LABEL[applied].toLowerCase()}`
          : 'Modo automático según la hora');
      }
    });
  };
  const render = () => {
    const mode = pref === 'auto' ? byHour() : pref;
    root.dataset.modePref = pref;
    if (root.dataset.mode !== mode) {
      // Fundido fluido sin repintar la página: View Transition sobre el
      // viewport; sin soporte o con movimiento reducido, instantáneo.
      // Instantáneo a propósito: medido en desktop, el fundido (View
      // Transition o transición global) cuesta frames de 330–500 ms;
      // el cambio directo repinta una sola vez y no tiene microcortes.
      root.dataset.mode = mode;
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[mode]);
    sync();
  };
  const apply = (next) => {
    if (!PREFS.includes(next)) return;
    pref = next;
    try { localStorage.setItem('isfdyt24-mode', pref); } catch (e) { /* sin storage: queda solo en esta página */ }
    render();
  };
  buttons.forEach((b) => {
    b.addEventListener('click', () => apply(b.dataset.modeSet));
    b.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const group = [...b.parentElement.querySelectorAll('[data-mode-set]')];
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const next = group[(group.indexOf(b) + step + group.length) % group.length];
      next.focus();
      apply(next.dataset.modeSet);
    });
  });
  // Cruce de límite horario con la página abierta (y al volver a la pestaña).
  window.setInterval(() => { if (pref === 'auto') render(); }, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && pref === 'auto') render();
  });
  render();
}

// ============================================================
// Capa comercial (31/12/2026): analíticas sin cookies, contenido
// publicado desde el panel y formulario de contacto real.
// Todo mismo origen: la CSP y el cero flash quedan intactos.
// ============================================================
const trackEvent = (event, label = '') => {
  try {
    const payload = JSON.stringify({ event, label, path: window.location.pathname });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
    else fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
  } catch { /* analíticas nunca rompen la página */ }
};
trackEvent('pageview');
const careerMatch = window.location.pathname.match(/^\/carreras\/([^/]+)\/$/);
if (careerMatch) trackEvent('career_view', careerMatch[1]);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.endsWith('.pdf')) trackEvent('pdf_download', href.split('/').pop());
  else if (href === '/ingresantes/') trackEvent('inscription_click');
  else if (href === '/contacto/' || href.startsWith('tel:') || href.startsWith('mailto:')) trackEvent('contact_click', href.startsWith('tel:') ? 'telefono' : href.startsWith('mailto:') ? 'correo' : 'pagina');
});

// Contenido del panel: reemplaza aviso, novedades y fechas de la
// semilla estática. Si la API no responde, la semilla queda visible.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newsCardHtml = (item, full) => {
  const href = item.staticPage ? `/novedades/${item.slug}/` : `/novedades/ver/?slug=${encodeURIComponent(item.slug)}`;
  const share = `https://wa.me/?text=${encodeURIComponent(`${item.title} — ${window.location.origin}${href}`)}`;
  const actions = full
    ? `<div class="news-card-actions"><a class="text-link" href="${href}">Leer la nota <span>→</span></a><button class="button button--light news-quick" type="button" data-news-open data-title="${esc(item.title)}" data-date="${esc(item.dateLabel)}" data-excerpt="${esc(item.excerpt)}" data-body="${esc(item.body?.[0] || '')}" data-href="${href}" data-share="${esc(share)}">Vista rápida</button><a class="news-share" href="${esc(share)}" target="_blank" rel="noopener noreferrer">Compartir por WhatsApp ↗</a></div>`
    : `<a class="text-link" href="${href}">Leer la nota <span>→</span></a>`;
  return `<article class="news-card"><div class="news-thumb"><strong>${esc(item.date.split('-')[2] || '')}</strong><span>${esc(item.dateShort)}</span></div><div class="news-card-body"><div><h2>${esc(item.title)}</h2><p class="muted">${esc(item.excerpt)}</p></div>${actions}</div></article>`;
};
fetch('/api/content')
  .then((r) => (r.ok ? r.json() : null))
  .then((content) => {
    if (!content) return;
    const bar = document.querySelector('[data-announcement]');
    if (bar && content.announcement) {
      if (!content.announcement.active) bar.remove();
      else {
        bar.querySelector('[data-announcement-text]').textContent = content.announcement.text;
        const link = bar.querySelector('[data-announcement-link]');
        link.href = content.announcement.href;
        link.textContent = content.announcement.linkLabel;
      }
    }
    if (Array.isArray(content.news)) {
      document.querySelectorAll('[data-news-list]').forEach((list) => {
        const limit = Number(list.dataset.newsLimit || 0);
        const items = limit ? content.news.slice(0, limit) : content.news;
        list.innerHTML = items.map((item) => newsCardHtml(item, !limit)).join('');
      });
    }
    if (Array.isArray(content.milestones)) {
      const homeList = document.querySelector('[data-home-milestones]');
      if (homeList) {
        homeList.innerHTML = content.milestones.slice(0, 4)
          .map((m) => `<li><strong>${esc(m.label)}</strong><span>${esc(m.title)}</span></li>`).join('');
      }
      const rows = document.querySelector('[data-milestone-rows]');
      if (rows) {
        rows.innerHTML = content.milestones.map((m) => `<tr data-milestone-name="${esc(`${m.title} ${m.note}`.toLowerCase())}"><th scope="row">${esc(m.title)}</th><td data-label="Inicio">${esc(m.label.split(' – ')[0])}</td><td data-label="Fin">${esc(m.label.includes(' – ') ? m.label.split(' – ')[1] : '—')}</td><td data-label="Detalle">${esc(m.note)}</td></tr>`).join('');
      }
      document.dispatchEvent(new CustomEvent('panel-content', { detail: content }));
    }
    // Detalle de novedad publicada desde el panel.
    const detail = document.querySelector('[data-news-detail]');
    if (detail && Array.isArray(content.news)) {
      const slug = new URLSearchParams(window.location.search).get('slug');
      const item = content.news.find((n) => n.slug === slug);
      if (item) {
        document.title = `${item.title} | ${document.title.split('|').pop().trim()}`;
        detail.querySelector('h1').textContent = item.title;
        detail.querySelector('[data-news-detail-date]').textContent = item.dateLabel;
        detail.querySelector('[data-news-detail-title]').textContent = item.title;
        detail.querySelector('[data-news-detail-lead]').textContent = item.excerpt;
        detail.querySelector('[data-news-detail-body]').innerHTML =
          (item.body || []).map((p) => `<p>${esc(p)}</p>`).join('') +
          (item.sourceUrl ? `<p style="margin-top:2rem"><strong>Fuente:</strong> <a class="text-link" href="${esc(item.sourceUrl)}">${esc(item.source)} <span>↗</span></a></p>` : '');
      } else {
        detail.querySelector('h1').textContent = 'Novedad no encontrada';
        detail.querySelector('[data-news-detail-lead]').textContent = 'La nota que buscás ya no está publicada.';
      }
    }
  })
  .catch(() => { /* sin API: queda el contenido estático */ });

// Formulario de contacto real (/contacto/).
const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  const startedAt = Date.now();
  const status = contactForm.querySelector('[data-form-status]');
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm).entries());
    data.startedAt = startedAt;
    const button = contactForm.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = 'Enviando…';
    status.dataset.state = '';
    try {
      const r = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      });
      const result = await r.json().catch(() => ({}));
      if (r.ok) {
        contactForm.reset();
        status.dataset.state = 'ok';
        status.textContent = `Consulta registrada. Tu número de referencia es ${result.reference}. Te respondemos al correo que dejaste.`;
        trackEvent('form_submit', data.topic || '');
      } else {
        status.dataset.state = 'error';
        status.textContent = result.errors
          ? Object.values(result.errors).join(' ')
          : (result.message || 'No pudimos enviar la consulta. Probá de nuevo o escribinos por correo.');
      }
    } catch {
      status.dataset.state = 'error';
      status.textContent = 'Sin conexión con el servidor. Probá de nuevo o escribinos por correo.';
    } finally {
      button.disabled = false;
    }
  });
}
