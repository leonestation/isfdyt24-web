const http = require('http'); const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const PAGES = [['home', '/'], ['carreras', '/carreras/'], ['ficha', '/carreras/ciencia-de-datos-e-ia/'], ['ingresantes', '/ingresantes/'], ['instituto', '/instituto/'], ['biblioteca', '/biblioteca/'], ['contacto', '/contacto/'], ['calendario', '/calendario/'], ['estudiantes', '/estudiantes/'], ['novedades', '/novedades/']];
(async () => {
  await new Promise((r) => server.listen(4401, r));
  const browser = await chromium.launch();
  const out = path.join(__dirname, '..', '..', 'capturas-modos', 'tarde-audit');
  fs.mkdirSync(out, { recursive: true });
  for (const [vn, vp] of [['desktop', { width: 1440, height: 1000 }], ['movil', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript(() => { try { localStorage.setItem('isfdyt24-mode', 'tarde'); } catch (e) {} });
    const page = await ctx.newPage();
    for (const [name, url] of PAGES) {
      await page.goto('http://127.0.0.1:4401' + url, { waitUntil: 'load' });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(out, `${name}-${vn}.png`) });
      // scroll medio para bandas/tarjetas
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.45));
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(out, `${name}-${vn}-medio.png`) });
    }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log('ok', out);
})();
