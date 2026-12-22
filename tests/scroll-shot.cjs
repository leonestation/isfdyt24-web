const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await p.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500); // pasa el timeout de seguridad de 2 s
  await p.evaluate(async () => { await new Promise((r) => { let y = 0; const t = setInterval(() => { y += 600; window.scrollTo(0, y); if (y >= document.body.scrollHeight) { clearInterval(t); r(); } }, 120); }); });
  await p.waitForTimeout(1200);
  const hidden = await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => !e.classList.contains('is-visible')).length);
  console.log('secciones con data-reveal sin revelar tras scroll+timeout:', hidden);
  await p.screenshot({ path: '/tmp/v054/m-home-revealed.png', fullPage: true });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
