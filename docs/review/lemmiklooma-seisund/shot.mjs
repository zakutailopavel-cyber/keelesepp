// Screenshots of /pet-lab.html (crm-v2 dev server): node shot.mjs [baseUrl]; playwright from e2e/node_modules
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../e2e/package.json', import.meta.url));
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:5391';
const out = new URL('.', import.meta.url).pathname;
const browser = await chromium.launch();
const shot = async (path, width, file, full = true) => {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(`${base}${path}`);
  await page.waitForSelector('.pet-scene svg');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${file}`, fullPage: full });
  await page.close();
};
await shot('/pet-lab.html', 1200, 'koik-1200.png');
for (const kind of ['siil', 'rebane', 'kakk', 'draakon']) for (const c of [1, 2, 3, 4, 5, 6, 7, 8, 9]) await shot(`/pet-lab.html?kind=${kind}&c=${c}`, 390, `${kind}-${c}-390.png`);
await shot('/pet-lab.html?kind=siil&c=8&change=up', 1200, 'siil-8-kasvas-1200.png');
await shot('/pet-lab.html?kind=rebane&c=2&change=down', 1200, 'rebane-2-naljane-1200.png');
await shot('/pet-lab.html?kind=draakon&c=9&change=up', 390, 'draakon-9-kasvas-390.png');
await browser.close();
console.log('ok');
