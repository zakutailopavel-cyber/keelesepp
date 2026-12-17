import { chromium } from '/Users/pavel/keelesepp-release/e2e/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
// review pictures of V7 sheets: screen 1000 px (teacher), phone 390 px (learner), A4 = the real print PDF (view=print)
const [port, out, ...lessons] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const unclip = (p) => p.evaluate(() => { const first = document.querySelector('.ws-page'); for (let e = first.parentElement; e && e !== document.documentElement; e = e.parentElement) { e.style.overflow = 'visible'; e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.position = 'static'; e.style.transform = 'none'; e.style.inset = 'auto'; } });
for (const id of lessons) for (const set of ['discover', 'practice', 'transfer']) {
  for (const [w, tag, extra] of [[1000, 'screen', '&role=teacher'], [390, 'phone', '']]) {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: w < 500 ? 2 : 1.25 });
    await p.goto(`http://localhost:${port}/sheet-lab.html?set=course:${id}:${set}${extra}`, { waitUntil: 'load' });
    await p.waitForSelector('.ws-page', { timeout: 30000 }); await p.waitForTimeout(2000);
    await unclip(p); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${id}-${set}-${tag}.png`, fullPage: true });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1000, height: 1200 } });
  await p.goto(`http://localhost:${port}/sheet-lab.html?set=course:${id}:${set}&view=print`, { waitUntil: 'load' });
  await p.waitForSelector('.ws-page', { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(1500);
  // the lab's page background runs past the sheet: print only the sheet's own pages
  const pages = await p.evaluate(() => document.querySelectorAll('.ws-page').length);
  await p.pdf({ path: `${out}/${id}-${set}-a4.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true, pageRanges: `1-${pages}` });
  await p.close();
}
await b.close();
console.log('ok');
