// Diagnóstico rotación hero v1.3.0: ¿avanza currentTime? ¿cambia de toma? ¿cambia el frame?
const { chromium } = require('playwright');
(async () => {
  for (const vp of [{ width: 390, height: 844, name: 'mobile-390' }, { width: 1440, height: 900, name: 'desktop-1440' }]) {
    const browser = await chromium.launch();
    const page = await (await browser.newContext({ viewport: vp })).newPage();
    await page.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const rows = [];
    for (let s = 0; s <= 24; s++) {
      const st = await page.evaluate(() => {
        const v = document.querySelector('[data-hero-video]');
        if (!v) return { noVideo: true };
        // hash del frame visible: dibujar el video en un canvas 32x18 y sumar píxeles
        const c = document.createElement('canvas'); c.width = 32; c.height = 18;
        const x = c.getContext('2d'); x.drawImage(v, 0, 0, 32, 18);
        const d = x.getImageData(0, 0, 32, 18).data;
        let h = 0; for (let i = 0; i < d.length; i += 4) h = (h + d[i] * 3 + d[i+1] * 5 + d[i+2] * 7) % 1000003;
        return { paused: v.paused, t: +v.currentTime.toFixed(2), dur: +v.duration.toFixed(1), src: v.currentSrc.split('/').pop(), ready: v.readyState, hash: h, take: document.querySelector('[data-hero-take]')?.textContent };
      });
      rows.push({ s, ...st });
      await page.waitForTimeout(1000);
    }
    console.log(`\n=== ${vp.name} ===`);
    rows.forEach((r) => console.log(`t+${r.s}s paused=${r.paused} ct=${r.t}/${r.dur} src=${r.src} ready=${r.ready} frameHash=${r.hash} take="${r.take}"`));
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
