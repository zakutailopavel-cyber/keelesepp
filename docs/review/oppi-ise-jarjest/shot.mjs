// Screenshots of /course-lab.html „Õpi ise” cases (crm-v2 dev server, fictional data): node shot.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../e2e/package.json', import.meta.url));
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:5392';
const out = new URL('.', import.meta.url).pathname;
const browser = await chromium.launch();
for (const c of ['self-new', 'self-low', 'self-given']) for (const width of [390, 1200]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(`${base}/course-lab.html?case=${c}`);
  await page.waitForSelector('.course-next');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${c}-${width}.png`, fullPage: true });
  await page.close();
}
await browser.close();
console.log('ok');
