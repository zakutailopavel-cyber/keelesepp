// Screenshots of /harjuta-rada-lab.html (crm-v2 dev server, fictional data): node shot.mjs [baseUrl] [playwrightDir]
// 4 states (0/3, 1/3, all done, no pet) × 390 / 1320 px × light / dark, whole page.
import { createRequire } from 'node:module';
const require = createRequire(process.argv[3] ? `${process.argv[3]}/package.json` : new URL('../../../e2e/package.json', import.meta.url));
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:5411';
const out = new URL('.', import.meta.url).pathname;
const NAME = { 0: '0of3', 1: '1of3', done: 'done', nopet: 'nopet' };
const browser = await chromium.launch();
for (const state of ['0', '1', 'done', 'nopet']) for (const width of [390, 1320]) for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: 'reduce' });
  await page.goto(`${base}/harjuta-rada-lab.html?case=${state}&theme=${theme}`);
  await page.waitForSelector('.rada__path, .rada .form-hint');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 0) console.log(`horizontal scroll ${overflow}px: ${state} ${width} ${theme}`);
  await page.screenshot({ path: `${out}${NAME[state]}-${width}-${theme}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log('ok');
