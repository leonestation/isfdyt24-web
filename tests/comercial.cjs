// Suite capa comercial: panel (bootstrap/login/CRUD), formulario,
// analíticas y consumo público. Interacción real desktop + móvil.
// Levanta tests/serve-comercial.mjs con almacenamiento en memoria.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');

const BASE = 'http://127.0.0.1:4399';
let pass = 0; let fail = 0;
const check = (name, ok) => { if (ok) { pass += 1; console.log(`PASS ${name}`); } else { fail += 1; console.log(`FAIL ${name}`); } };

async function main() {
  const server = spawn('node', ['tests/serve-comercial.mjs'], {
    env: { ...process.env, PANEL_STORAGE: 'memory', PANEL_SESSION_SECRET: 'test-secret', PANEL_SETUP_TOKEN: 'test-setup' },
    stdio: 'pipe',
  });
  await new Promise((resolve) => server.stdout.on('data', resolve));
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    // Bootstrap del primer admin
    await page.goto(`${BASE}/admin/`);
    await page.waitForSelector('[data-setup-field]:not([hidden])');
    check('panel pide código de instalación la primera vez', true);
    await page.fill('input[name="setupToken"]', 'test-setup');
    await page.fill('input[name="username"]', 'leo');
    await page.fill('input[name="password"]', 'contrasena-segura-1');
    await page.click('[data-auth-submit]');
    await page.waitForSelector('[data-panel-view]:not([hidden])');
    check('bootstrap crea admin y entra al panel', true);

    // Crear novedad
    await page.click('[data-tab="novedades"]');
    await page.click('[data-news-new]');
    await page.fill('[data-news-editor] input[name="title"]', 'Novedad de prueba del panel');
    await page.fill('[data-news-editor] input[name="date"]', '2026-12-31');
    await page.fill('[data-news-editor] textarea[name="excerpt"]', 'Resumen de prueba.');
    await page.fill('[data-news-editor] textarea[name="body"]', 'Primer párrafo de prueba.\n\nSegundo párrafo.');
    await page.fill('[data-news-editor] input[name="source"]', 'Secretaría');
    await page.click('[data-news-editor] button[type="submit"]');
    await page.waitForFunction(() => document.querySelector('[data-panel-status]').textContent.includes('publicada'));
    check('novedad creada desde el panel', await page.locator('[data-news-list]').innerText().then((t) => t.includes('Novedad de prueba')));

    // Se ve en la web pública + detalle
    await page.goto(`${BASE}/novedades/`);
    await page.waitForFunction(() => document.body.innerText.includes('Novedad de prueba del panel'));
    check('novedad visible en /novedades/', true);
    await page.click('a[href*="/novedades/ver/"]');
    await page.waitForFunction(() => document.body.innerText.includes('Segundo párrafo'));
    check('detalle de novedad del panel se lee completo', true);

    // Nueva fecha + aviso
    await page.goto(`${BASE}/admin/`);
    await page.waitForSelector('[data-panel-view]:not([hidden])');
    await page.click('[data-tab="fechas"]');
    await page.click('[data-milestone-new]');
    await page.fill('[data-milestone-editor] input[name="title"]', 'Mesas de febrero 2027');
    await page.fill('[data-milestone-editor] input[name="start"]', '2027-02-16');
    await page.fill('[data-milestone-editor] input[name="end"]', '2027-02-27');
    await page.selectOption('[data-milestone-editor] select[name="kind"]', 'mesas');
    await page.fill('[data-milestone-editor] textarea[name="note"]', 'Inscripción por S.A.D.I.S.');
    await page.click('[data-milestone-editor] button[type="submit"]');
    await page.waitForFunction(() => document.querySelector('[data-panel-status]').textContent.includes('calendario'));
    await page.goto(`${BASE}/calendario/`);
    await page.waitForFunction(() => document.body.innerText.includes('Mesas de febrero 2027'));
    check('fecha del panel visible en calendario', true);

    await page.goto(`${BASE}/admin/`);
    await page.waitForSelector('[data-panel-view]:not([hidden])');
    await page.click('[data-tab="aviso"]');
    await page.fill('[data-announcement-form] input[name="text"]', 'Aviso de prueba del panel');
    await page.click('[data-announcement-form] button[type="submit"]');
    await page.waitForFunction(() => document.querySelector('[data-panel-status]').textContent.includes('Aviso'));
    await page.goto(`${BASE}/`);
    await page.waitForFunction(() => document.querySelector('[data-announcement-text]')?.textContent.includes('Aviso de prueba'));
    check('aviso del panel visible en la home', true);

    // Formulario de contacto (espera anti-spam de tiempo)
    await page.goto(`${BASE}/contacto/`);
    await page.fill('[data-contact-form] input[name="name"]', 'María Prueba');
    await page.fill('[data-contact-form] input[name="email"]', 'maria@example.com');
    await page.fill('[data-contact-form] textarea[name="message"]', 'Hola, quiero saber por la inscripción 2027.');
    await page.waitForTimeout(2700);
    await page.click('[data-contact-form] button[type="submit"]');
    await page.waitForFunction(() => document.querySelector('[data-form-status]').textContent.includes('referencia'));
    check('formulario registra y confirma con referencia', true);

    // Consulta en el panel + estadísticas
    await page.goto(`${BASE}/admin/`);
    await page.waitForSelector('[data-panel-view]:not([hidden])');
    await page.click('[data-tab="consultas"]');
    await page.waitForFunction(() => document.querySelector('[data-inquiries]').innerText.includes('María Prueba'));
    check('consulta visible en el panel', true);
    await page.click('[data-tab="resumen"]');
    await page.waitForFunction(() => document.querySelector('[data-stats-cards]').innerText.includes('Visitas'));
    const statsText = await page.locator('[data-stats-cards]').innerText();
    check('estadísticas con visitas registradas', /[1-9]\d*\s*\nVisitas/.test(statsText));

    // Login incorrecto rechazado (contexto limpio)
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobile = await ctx2.newPage();
    await mobile.goto(`${BASE}/admin/`);
    await mobile.fill('input[name="username"]', 'leo');
    await mobile.fill('input[name="password"]', 'incorrecta');
    await mobile.click('[data-auth-submit]');
    await mobile.waitForFunction(() => document.querySelector('[data-auth-status]').textContent.includes('incorrectos'));
    check('login incorrecto rechazado (móvil)', true);
    await mobile.fill('input[name="password"]', 'contrasena-segura-1');
    await mobile.click('[data-auth-submit]');
    await mobile.waitForSelector('[data-panel-view]:not([hidden])');
    const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('panel móvil sin overflow horizontal', overflow <= 0);
    await mobile.screenshot({ path: '/tmp/panel-movil.png', fullPage: false });
    await page.goto(`${BASE}/admin/`);
    await page.waitForSelector('[data-panel-view]:not([hidden])');
    await page.screenshot({ path: '/tmp/panel-desktop.png' });
    await page.goto(`${BASE}/contacto/`);
    await page.locator('[data-contact-form]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: '/tmp/formulario-desktop.png' });

    check('sin errores JS de página', errors.length === 0);
    if (errors.length) console.log(errors);
  } finally {
    await browser.close();
    server.kill();
  }
  console.log(`\nComercial: ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
