const http = require('http'); const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise((r) => server.listen(4400, r));
  const browser = await chromium.launch();
  fs.mkdirSync(path.join(__dirname, '..', '..', 'capturas-modos'), { recursive: true });
  for (const [name, mode] of [['manana', 'dia'], ['tarde', 'tarde'], ['noche', 'noche']]) {
    for (const [vn, vp] of [['desktop', { width: 1440, height: 900 }], ['movil', { width: 390, height: 780 }]]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      await page.goto('http://127.0.0.1:4400/', { waitUntil: 'load' });
      await page.evaluate((m) => { localStorage.setItem('isfdyt24-mode', m); document.documentElement.dataset.mode = m; }, mode);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', '..', 'capturas-modos', `franja-${name}-${vn}.png`), clip: { x: 0, y: 0, width: vp.width, height: vn === 'desktop' ? 170 : 150 } });
      const info = await page.evaluate(() => {
        const g = (s) => { const el = document.querySelector(s); if (!el) return null; const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return { bg: c.backgroundColor, color: c.color, fs: c.fontSize, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) }; };
        return { header: g('.site-header'), logo: g('.brand-logo'), strong: g('.brand-copy strong'), small: g('.brand-copy small'), place: g('.brand-place'), ann: g('.announcement') };
      });
      console.log(name, vn, JSON.stringify(info));
      await ctx.close();
    }
  }
  await browser.close(); server.close();
})();
