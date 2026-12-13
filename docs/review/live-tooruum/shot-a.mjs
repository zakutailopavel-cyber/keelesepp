import { chromium } from 'playwright';
// Playwright pictures of mockup A „puhas ekraan” (sheet lab, vite dev): node shot-a.mjs <dir> [port]
// „сейчас” (before) = B-sejchas-1200.png / B-sejchas-820.png in this folder.
const out = process.argv[2];
const port = process.argv[3] || '5231';
const lab = (role) => `http://localhost:${port}/sheet-lab.html?set=sample&live=1&liveRole=${role}&answers=${encodeURIComponent('{}')}`;
const browser = await chromium.launch();
for (const [w, h, name] of [[1200, 800, '1200'], [820, 1180, '820']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: name === '820' });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.addInitScript(() => { try { localStorage.setItem('keelesepp.liveTeacherPanel', JSON.stringify({ open: true, tab: 'plan' })); } catch { /* */ } });
  await page.goto(lab('teacher'));
  await page.waitForSelector('.ws-page [data-block]', { timeout: 30000 });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/A-plaan-${name}.png` });
  await page.click('.lr-tpanel__tabs button:has-text("Sõnad")');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/A-sonad-${name}.png` });
  if (name === '1200') {
    await page.click('.lr-tpanel__tabs button:has-text("Reeglid")');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/A-reeglid-1200.png` });
    await page.click('.lr-tpanel__tabs button:has-text("Kodutöö")');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/A-kodutoo-1200.png` });
  }
  await page.click('.lr-tpanel__fold');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/A-kokku-${name}.png` });
  await page.close();
}
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(lab('student'));
await page.waitForSelector('.ws-page [data-block]', { timeout: 30000 });
await page.waitForTimeout(1800);
await page.screenshot({ path: `${out}/A-opilane-1200.png` });
await browser.close();
