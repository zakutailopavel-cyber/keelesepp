import { chromium } from './node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
// screenshots of every sheet of the given V7 lessons: screen 1000 px, phone 390 px, A4 (zz_pdf5)
const [port, out, ...lessons] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const id of lessons) for (const set of ['discover', 'practice', 'transfer']) {
  for (const [w, tag, extra] of [[1000, 'screen', '&role=teacher'], [390, 'phone', '']]) {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: w < 500 ? 2 : 1.25 });
    await p.goto(`http://localhost:${port}/sheet-lab.html?set=course:${id}:${set}${extra}`, { waitUntil: 'load' });
    await p.waitForSelector('.ws-page', { timeout: 30000 }); await p.waitForTimeout(2000);
    await p.evaluate(() => { const first = document.querySelector('.ws-page'); for (let e = first.parentElement; e && e !== document.documentElement; e = e.parentElement) { e.style.overflow = 'visible'; e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.position = 'static'; e.style.transform = 'none'; e.style.inset = 'auto'; } });
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${id}-${set}-${tag}.png`, fullPage: true });
    await p.close();
  }
  execFileSync('node', [new URL('zz_pdf5l.mjs', import.meta.url).pathname, out, `course:${id}:${set}`, port], { stdio: 'inherit' });
}
await b.close();
