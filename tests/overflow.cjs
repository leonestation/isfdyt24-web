const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  for (const path of ['/contacto/', '/instituto/']) {
    await p.goto('http://127.0.0.1:4321' + path, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1000);
    const bad = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const out = [];
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > vw + 1 || r.right > vw + 1) {
          out.push(`${el.tagName}.${String(el.className).split(' ')[0]} w=${Math.round(r.width)} right=${Math.round(r.right)} :: ${(el.textContent || '').trim().slice(0, 60)}`);
        }
      });
      return out.slice(0, 12);
    });
    console.log(path, 'overflow elements:'); bad.forEach((x) => console.log('  ', x));
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
