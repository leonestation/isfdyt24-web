const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.evaluate(() => document.querySelector('.careers-section').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(3000);
  const info = await page.evaluate(() => {
    const s = document.querySelector('.careers-section');
    const r = s.getBoundingClientRect();
    const cs = getComputedStyle(s);
    return { top: Math.round(r.top), h: Math.round(r.height), opacity: cs.opacity, htmlClass: document.documentElement.className, cards: document.querySelectorAll('.career-card').length, firstCardVisible: !!document.querySelector('.career-card')?.getBoundingClientRect().height };
  });
  console.log(JSON.stringify(info));
  await page.screenshot({ path: '/tmp/v110/d-home-carreras2.png' });
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
