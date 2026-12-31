// Servidor local para probar la capa comercial: dist/ estático +
// funciones api/ reales con almacenamiento en memoria.
// Uso: PANEL_STORAGE=memory PANEL_SESSION_SECRET=test \
//      PANEL_SETUP_TOKEN=test-setup node tests/serve-comercial.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import contentHandler from '../api/content.js';
import contactHandler from '../api/contact.js';
import trackHandler from '../api/track.js';
import panelHandler from '../api/panel.js';

const root = path.resolve('dist');
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.xml': 'application/xml' };
const api = { '/api/content': contentHandler, '/api/contact': contactHandler, '/api/track': trackHandler, '/api/panel': panelHandler };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (api[url.pathname]) return api[url.pathname](req, res);
  let file = path.join(root, decodeURIComponent(url.pathname));
  if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.statusCode = 404; return res.end('not found');
  }
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(4399, '127.0.0.1', () => console.log('serve-comercial en http://127.0.0.1:4399'));
