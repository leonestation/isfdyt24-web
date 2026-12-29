const http = require('http'); const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise((r) => server.listen(4402, r));
  const browser = await chromium.launch();
  const out = path.join(__dirname, '..', '..', 'capturas-modos');
  for (const [name, mode] of [['manana', 'dia'], ['tarde', 'tarde'], ['noche', 'noche']]) {
    for (const [vn, vp] of [['desktop', { width: 1440, height: 1000 }], ['movil', { width: 390, height: 844 }]]) {
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.addInitScript((m) => { try { localStorage.setItem('isfdyt24-mode', m); } catch (e) {} }, mode);
      const page = await ctx.newPage();
      await page.goto('http://127.0.0.1:4402/', { waitUntil: 'load' });
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(out, `home-${name}-${vn}.png`) });
      await ctx.close();
    }
  }
  await browser.close(); server.close(); console.log('ok');
})();
