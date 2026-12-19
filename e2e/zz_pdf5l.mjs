import { chromium } from './node_modules/playwright/index.mjs';
import fs from 'node:fs';
// Renders one sheet that the lab shows as a single long page and splits it into A4 pages at block boundaries.
const [out, set, port = '5392'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 2.5 });
await p.goto(`http://localhost:${port}/sheet-lab.html?set=${set}`, { waitUntil: 'load' });
await p.waitForSelector('.ws-page', { timeout: 20000 }); await p.waitForTimeout(2000);
await p.evaluate(() => { const first = document.querySelector('.ws-page'); for (let e = first.parentElement; e && e !== document.documentElement; e = e.parentElement) { e.style.overflow = 'visible'; e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.position = 'static'; e.style.transform = 'none'; e.style.inset = 'auto'; } });
// print layout: the grading tables (ids ending _r1/_r2) go right under the part header
await p.evaluate(() => { const blocks = [...document.querySelectorAll('.ws-page [data-block]')].filter((el) => !el.parentElement.closest('[data-block]')); const head = blocks[0]; const tail = blocks.filter((el) => /_r\d$/.test(el.getAttribute('data-block'))); let after = head; for (const el of tail) { after.after(el); after = el; } });
await p.waitForTimeout(800);
const geo = await p.evaluate(() => {
  const page = document.querySelector('.ws-page'); const r = page.getBoundingClientRect();
  const blocks = [...page.querySelectorAll('[data-block]')].filter((el) => !el.parentElement.closest('[data-block]')).map((el) => { const q = el.getBoundingClientRect(); return { top: q.top - r.top, bottom: q.bottom - r.top }; });
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height, blocks };
});
const pageH = geo.w * 297 / 210;
// cut points: start of the first block that does not fit; the header goes with the first page
const cuts = [0]; let start = 0;
for (const bl of geo.blocks) { if (bl.bottom - start > pageH * 1.15 && bl.top > start) { cuts.push(bl.top - 8); start = bl.top - 8; } }
cuts.push(geo.h);
const imgs = [];
for (let i = 0; i < cuts.length - 1; i += 1) {
  const f = `${out}/${set.replace(':', '-')}-a4-${i + 1}.png`;
  await p.screenshot({ path: f, clip: { x: geo.x, y: geo.y + cuts[i], width: geo.w, height: Math.min(cuts[i + 1] - cuts[i], pageH * 1.15) }, fullPage: true });
  imgs.push(f);
}
const q = await b.newPage();
await q.setContent(`<style>@page{size:A4;margin:8mm}body{margin:0}div{height:281mm;page-break-after:always;display:flex;align-items:flex-start;justify-content:center}img{max-width:194mm;max-height:281mm;object-fit:contain}</style>${imgs.map((f) => `<div><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"></div>`).join('')}`);
await q.pdf({ path: `${out}/${set.replace(':', '-')}.pdf`, format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, preferCSSPageSize: true });
console.log('pages', imgs.length, 'blocks', geo.blocks.length);
await b.close();
