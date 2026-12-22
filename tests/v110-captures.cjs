// Capturas visuales v1.1.0: home + carreras desktop y móvil.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desk.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await desk.waitForTimeout(3500);
  await desk.screenshot({ path: '/tmp/v110/d-home-hero.png' });
  await desk.evaluate(() => document.querySelector('.careers-section').scrollIntoView());
  await desk.waitForTimeout(1200);
  await desk.screenshot({ path: '/tmp/v110/d-home-carreras.png' });
  await desk.goto('http://127.0.0.1:4321/carreras/', { waitUntil: 'domcontentloaded' });
  await desk.waitForTimeout(1500);
  await desk.screenshot({ path: '/tmp/v110/d-carreras.png' });
  await desk.close();
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mob.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
  await mob.waitForTimeout(3500);
  await mob.screenshot({ path: '/tmp/v110/m-home-hero.png' });
  await mob.evaluate(() => document.querySelector('.hero-photo').scrollIntoView());
  await mob.waitForTimeout(1500);
  await mob.screenshot({ path: '/tmp/v110/m-home-video.png' });
  await mob.close();
  await browser.close();
  console.log('capturas listas');
})().catch(e => { console.error(e.message); process.exit(1); });
