const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const shots = [
    ['desk-home-top', 1440, 900, '/', 0],
    ['desk-home-careers', 1440, 900, '/', 2400],
    ['desk-home-footer', 1440, 900, '/', 99999],
    ['desk-carreras', 1440, 900, '/carreras/', 0],
    ['desk-contacto', 1440, 900, '/contacto/', 99999],
    ['desk-instituto', 1440, 900, '/instituto/', 0],
    ['mob-home-top', 390, 844, '/', 0],
    ['mob-home-careers', 390, 844, '/', 2600],
    ['mob-contacto', 390, 844, '/contacto/', 99999],
  ];
  for (const [name, w, h, url, y] of shots) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto('http://127.0.0.1:4321' + url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3500);
    if (y === 99999) await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    else if (y) await p.evaluate((yy) => window.scrollTo(0, yy), y);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/v140/${name}.png` });
    await p.close();
  }
  await b.close();
  console.log('capturas listas');
})().catch((e) => { console.error(e); process.exit(1); });
