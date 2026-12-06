import { chromium } from '/Users/pavel/keelesepp-release/e2e/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
await p.goto('file://' + process.cwd() + '/' + (process.argv[2] || 'batch-1.html'));
const els = await p.$$('.s');
for (const e of els) {
  const id = await e.getAttribute('data-id');
  await e.screenshot({ path: `out/${id}.png` });
  const bad = await e.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const out = [];
    el.querySelectorAll('*').forEach((c) => {
      if (c.closest('.foot')) return;
      const q = c.getBoundingClientRect();
      if (q.bottom > r.bottom - 50 || q.right > r.right - 20) out.push(c.tagName + ':' + (c.textContent || '').slice(0, 20));
    });
    return out.slice(0, 3);
  });
  console.log(id, JSON.stringify(bad));
}
await b.close();
