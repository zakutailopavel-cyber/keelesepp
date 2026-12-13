import { chromium } from '/Users/pavel/keelesepp-release/e2e/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
await p.goto('file://' + process.cwd() + '/' + (process.argv[2] || 'schemes.html'));
for (const e of await p.$$('.s')) {
  const id = await e.getAttribute('data-id');
  await e.screenshot({ path: `out/${id}.png` });
  const of = await e.evaluate((el) => el.scrollHeight > el.clientHeight);
  console.log(id, 'overflow', of);
}
await b.close();
