import { chromium } from 'playwright';
// Screenshots of the „Jaam 3 · Märka” rule box on B2 Harjuta sheets (sheet lab, vite dev):
//   node shot.mjs <dir> <prefix> [port]   → <prefix>-b1b2-033.png …
const [out, prefix, port = '5297'] = process.argv.slice(2);
const lessons = ['b1b2-033', 'b1b2-032', 'b1b2-039'];
const browser = await chromium.launch();
for (const id of lessons) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(`http://localhost:${port}/sheet-lab.html?set=course:${id}:practice`);
  await page.waitForSelector('.ws-notice', { state: 'attached', timeout: 60000 });
  await page.waitForTimeout(1500);
  const box = page.locator('.ws-notice:visible').first();
  await box.scrollIntoViewIfNeeded();
  await box.screenshot({ path: `${out}/${prefix}-${id}.png` });
  await page.close();
}
await browser.close();
