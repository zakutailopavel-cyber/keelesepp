// Screenshots of /kabinet-lab.html (crm-v2 dev server, fictional data): node shot.mjs [baseUrl] [playwrightDir]
// 3 states × 390 / 1200 px × light / dark; the phone ones are the first screen (the practice bar is fixed at the bottom).
import { createRequire } from 'node:module';
const require = createRequire(process.argv[3] ? `${process.argv[3]}/package.json` : new URL('../../../e2e/package.json', import.meta.url));
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:5397';
const out = new URL('.', import.meta.url).pathname;
const browser = await chromium.launch();
for (const state of ['self', 'teacher', 'done']) for (const width of [390, 1200]) for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: 'reduce' });
  await page.goto(`${base}/kabinet-lab.html?case=${state}&theme=${theme}`);
  await page.waitForSelector('.kb-node:not(.is-skeleton)');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}${state}-${width}-${theme}.png`, fullPage: width !== 390 });
  if (width === 390 && theme === 'light') {
    // the rest of the page under the first screen
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}${state}-390-light-bottom.png` });
  }
  await page.close();
}
await browser.close();
console.log('ok');
