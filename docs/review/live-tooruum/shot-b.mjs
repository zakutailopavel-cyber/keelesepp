import { chromium } from 'playwright';
// Playwright pictures of the teacher's block menu (sheet lab, vite dev on :5191): node shot-b.mjs <dir>
const out = process.argv[2];
const base = 'http://localhost:5191/sheet-lab.html?set=sample&live=1&liveRole=teacher&answers=' + encodeURIComponent('{}');
const browser = await chromium.launch();
for (const [w, h, name] of [[1200, 800, '1200'], [820, 1180, '820']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: name === '820' });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(base);
  await page.waitForSelector('.ws-page [data-block]', { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/B-sejchas-${name}.png` });
  const blocks = await page.$$('.sb-underlay .ws-page [data-block][data-type]');
  let target = null;
  for (const b of blocks) { const t = await b.getAttribute('data-type'); if (['gaps','choice','truefalse','wordorder','matching'].includes(t)) { target = b; break; } }
  target = target || blocks[1] || blocks[0];
  const box = await target.boundingBox();
  const x = Math.min(box.x + 60, w - 40), y = Math.max(box.y + 30, 120);
  await page.mouse.click(x, y, { button: 'right' });
  await page.waitForSelector('.lbm', { timeout: 5000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/B-menuu-${name}.png` });
  if (name === '1200') {
    await page.click('.lbm button:has-text("Määra kodutööks")');
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/B-kodutoo-tahtaeg-1200.png` });
    await page.keyboard.press('Escape');
    await page.mouse.click(x, y, { button: 'right' });
    await page.waitForSelector('.lbm');
    await page.click('.lbm button:has-text("Näita suurelt")');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/B-suurelt-1200.png` });
  }
  await page.close();
}
await browser.close();
