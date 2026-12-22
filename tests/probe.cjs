const { chromium } = require('playwright');
(async () => {
  const mode = process.argv[2];
  let opts = {};
  if (mode === 'proxy') {
    const px = new URL(process.env.HTTPS_PROXY);
    opts = { proxy: { server: `${px.protocol}//${px.host}`, username: decodeURIComponent(px.username), password: decodeURIComponent(px.password) } };
    console.log('proxy server', opts.proxy.server, 'user', opts.proxy.username);
  }
  const browser = await chromium.launch(opts);
  const page = await browser.newPage();
  for (const url of ['https://example.com/', 'https://isfdyt24.vercel.app/']) {
    try { const r = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }); console.log(mode, url, '->', r && r.status()); }
    catch (e) { console.log(mode, url, 'FAIL', e.message.split('\n')[0]); }
  }
  await browser.close();
})();
