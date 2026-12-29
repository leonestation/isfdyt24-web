// Regresión flash de modo (28/12/2026): la CSP de producción bloqueaba el
// script inline que resuelve el modo (script-src 'self' sin hash), así que
// al F5 se pintaba Mañana y después saltaba a Noche/Tarde. En local sin CSP
// no se reproducía. Este test sirve dist/ CON los headers de vercel.json y
// exige: hash CSP == script inline, cero errores CSP, cero frames Mañana
// al recargar y navegar en Noche y Tarde, desktop y móvil, frío y caliente.
// Uso: npm run build && node tests/flash-csp.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', 'dist');
const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf8'));
const CSP = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value;
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf', '.ico': 'image/x-icon' };
const MANANA_BG = 'rgb(245, 240, 228)';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); ok ? pass++ : fail++; };

// 1) El hash en la CSP tiene que ser el del script inline servido.
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const hash = 'sha256-' + crypto.createHash('sha256').update(inline).digest('base64');
check('hash CSP == script inline de modo', CSP.includes(`'${hash}'`), hash);

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (err, data) => {
    if (err) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Content-Security-Policy': CSP, 'Cache-Control': 'public, max-age=0, must-revalidate' });
    res.end(data);
  });
});

(async () => {
  await new Promise((r) => server.listen(4399, r));
  const browser = await chromium.launch();
  for (const mode of ['noche', 'tarde']) {
    for (const [vn, vp] of [['desktop', { width: 1440, height: 900 }], ['movil', { width: 390, height: 780 }]]) {
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.addInitScript((m) => {
        try { localStorage.setItem('isfdyt24-mode', m); } catch (e) {}
        window.__frames = [];
        const sample = () => {
          const b = document.body ? getComputedStyle(document.body).backgroundColor : 'nobody';
          window.__frames.push([document.documentElement.dataset.mode || '-', b]);
          if (window.__frames.length < 400) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }, mode);
      const page = await ctx.newPage();
      const cspErrors = [];
      page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) cspErrors.push(m.text().slice(0, 160)); });
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      const runs = [];
      await page.goto('http://127.0.0.1:4399/', { waitUntil: 'load' }); // frío
      await page.waitForTimeout(500);
      runs.push(['carga fría', await page.evaluate(() => window.__frames)]);
      await page.reload({ waitUntil: 'load' }); // F5 caliente
      await page.waitForTimeout(500);
      runs.push(['F5', await page.evaluate(() => window.__frames)]);
      await page.goto('http://127.0.0.1:4399/carreras/', { waitUntil: 'load' }); // navegación
      await page.waitForTimeout(500);
      runs.push(['navegación', await page.evaluate(() => window.__frames)]);
      for (const [label, frames] of runs) {
        const bad = frames.filter(([m, bg]) => bg === MANANA_BG || m === '-');
        check(`${mode}/${vn} ${label}: sin frames Mañana`, bad.length === 0, `${frames.length} frames, ${bad.length} malos`);
      }
      check(`${mode}/${vn}: sin errores CSP`, cspErrors.length === 0, cspErrors[0] || '');
      check(`${mode}/${vn}: modo final ${mode}`, (await page.evaluate(() => document.documentElement.dataset.mode)) === mode);
      await ctx.close();
    }
  }
  await browser.close();
  server.close();
  console.log(`\n${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
