// Screenshots for PR „Live: Reegel + smooth pen” (sheet-lab, invented data, no sign-in):
//   node shot.mjs [newBase] [mainBase]   — newBase: this branch's crm-v2 dev server, mainBase: main's (for „praegu”)
import { createRequire } from 'node:module';
const require = createRequire(process.env.PW_FROM || '/Users/pavel/keelesepp-release/e2e/package.json');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:5288';
const mainBase = process.argv[3] || 'http://localhost:5289';
const out = new URL('.', import.meta.url).pathname;
const browser = await chromium.launch();
const open = async (url, width, height = 800) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: 'light' });
  page.on('pageerror', (error) => console.log('page error', error.message));
  await page.goto(url);
  await page.waitForSelector('.sb-dock');
  if (!url.includes('board=1')) await page.waitForSelector('.ws-page [data-block]', { state: 'attached', timeout: 20000 });
  await page.waitForTimeout(1200);
  return page;
};
// a trembling hand: the path through `corners` in small, slightly shaky steps
const shaky = (corners, step = 6, tremble = 2.2) => {
  const out = [];
  let k = 0;
  for (let i = 0; i < corners.length - 1; i += 1) {
    const [x1, y1] = corners[i]; const [x2, y2] = corners[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let j = 1; j <= n; j += 1) { k += 1; out.push([x1 + ((x2 - x1) * j) / n + Math.sin(k * 1.9) * tremble, y1 + ((y2 - y1) * j) / n + Math.cos(k * 2.7) * tremble]); }
  }
  return out;
};
const ring = (cx, cy, rx, ry, n = 48) => Array.from({ length: n + 3 }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI - 1.2), cy + ry * Math.sin((i / n) * 2 * Math.PI - 1.2)]);
async function draw(page, points, { hold = false, pause = 8 } = {}) {
  await page.mouse.move(points[0][0], points[0][1]);
  await page.mouse.down();
  for (const [x, y] of points.slice(1)) { await page.mouse.move(x, y); await page.waitForTimeout(pause); }
  if (hold) await page.waitForTimeout(750);
  await page.mouse.up();
  await page.waitForTimeout(250);
}
// press the second task of the sheet (in the first board of the page): the rule goes next to it
async function pressTask(page, index = 1) {
  const box = await page.evaluate((i) => { const r = document.querySelector('.lab-room').querySelectorAll('.ws-page [data-block]')[i].getBoundingClientRect(); return { x: r.x, y: r.y }; }, index);
  await page.mouse.click(box.x + 300, box.y + 30);
}
const tool = (page, name) => page.getByRole('button', { name, exact: true }).first().click();

// 1. „praegu” (main) and „pärast”: the teacher's dock
for (const [url, file] of [[`${mainBase}/sheet-lab.html?set=sample&room=1&role=teacher`, '01-praegu-tooriistad-1200.png'], [`${base}/sheet-lab.html?set=sample&room=1&role=teacher`, '02-parast-tooriistad-1200.png']]) {
  const page = await open(url, 1200);
  await page.locator('.sb-dock').screenshot({ path: `${out}${file}` });
  await page.close();
}

// 2. „📘 Reegel”: one search (verbs + rules + Minu reeglid), at 1200 and 820
for (const width of [1200, 820]) {
  const page = await open(`${base}/sheet-lab.html?set=sample&room=1&role=teacher`, width, width === 820 ? 1100 : 800);
  await pressTask(page);
  await page.getByRole('button', { name: 'Grammatikareegel' }).click();
  await page.waitForSelector('.gr-panel input');
  await page.screenshot({ path: `${out}03-reegel-paneel-tuhi-${width}.png` });
  await page.getByLabel('Otsi reeglit').fill('külastama');
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}04-reegel-otsing-kulastama-${width}.png` });
  await page.getByLabel('Otsi reeglit').fill('-nud');
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}05-reegel-otsing-nud-${width}.png` });
  await page.close();
}

// 3. the rule goes next to the task; the student sees the chip (pair: teacher left, student right)
{
  const page = await open(`${base}/sheet-lab.html?set=sample&room=1&pair=1`, 1600, 900);
  const teacher = page.locator('.lab-room').nth(0);
  await pressTask(page);
  await teacher.getByRole('button', { name: 'Grammatikareegel' }).click();
  await page.getByLabel('Otsi reeglit').fill('külastama');
  await page.getByRole('button', { name: /külastama \+ mida\? → osastav/ }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}06-reegel-tahvlil-opetaja-ja-opilane-1600.png` });
  // the task is full: the rule is pinned to its heading (blue marker); the student taps the marker
  const pin = await page.locator('.lab-room').nth(1).locator('.sb-anchor__pin').first().boundingBox();
  await page.mouse.click(pin.x + pin.width / 2, pin.y + pin.height / 2);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}07-opilane-avab-reeglikaardi-1600.png` });
  await page.close();
}
// 3b. „Uus oma reegel” form
{
  const page = await open(`${base}/sheet-lab.html?set=sample&room=1&role=teacher`, 1200);
  await page.getByRole('button', { name: 'Grammatikareegel' }).click();
  await page.getByRole('button', { name: /Uus oma reegel/ }).click();
  await page.getByLabel('Reegli pealkiri').fill('Ma-tegevusnimi');
  await page.getByLabel('Reegli tekst').fill('Pärast tegusõnu minema, hakkama, jääma: ma-tegevusnimi.\nMa lähen ujuma. Ta hakkab lugema.');
  await page.screenshot({ path: `${out}08-uus-oma-reegel-1200.png` });
  await page.close();
}

// 4. smooth pen: the same shaky line on main (praegu) and on this branch (pärast)
const zigzag = shaky([[120, 200], [260, 120], [400, 260], [540, 140], [680, 280], [820, 160], [960, 300]]);
const word = shaky([[150, 420], [180, 360], [210, 430], [240, 370], [270, 440], [330, 380], [300, 470], [380, 430], [420, 380], [460, 450]], 5, 1.8);
for (const [url, file] of [[`${mainBase}/sheet-lab.html?set=sample&room=1&board=1&role=teacher`, '09-praegu-pliiats-1200.png'], [`${base}/sheet-lab.html?set=sample&room=1&board=1&role=teacher`, '10-parast-pliiats-1200.png']]) {
  const page = await open(url, 1200);
  await tool(page, 'Pliiats');
  await draw(page, zigzag);
  await draw(page, word);
  await page.screenshot({ path: `${out}${file}`, clip: { x: 80, y: 80, width: 960, height: 440 } });
  await page.close();
}

// 5. hold the pen → a clean shape (circle, oval, box, line, arrow), and the student's screen while the teacher draws
{
  const page = await open(`${base}/sheet-lab.html?set=sample&room=1&board=1&pair=1`, 1600, 900);
  const left = await page.locator('.lab-room').nth(0).boundingBox();
  const at = (points) => points.map(([x, y]) => [left.x + x, left.y + y]);
  await page.locator('.lab-room').nth(0).getByRole('button', { name: 'Pliiats', exact: true }).click();
  await draw(page, at(shaky([[60, 140], [300, 130]])), {});
  await draw(page, at(ring(150, 260, 70, 66)), { hold: true });
  await draw(page, at(ring(420, 260, 130, 55)), { hold: true });
  await draw(page, at(shaky([[80, 400], [330, 400], [330, 540], [80, 540], [80, 404]], 7, 2)), { hold: true });
  await draw(page, at(shaky([[400, 420], [700, 470]], 7, 2)), { hold: true });
  await draw(page, at(shaky([[380, 600], [620, 600], [590, 580], [620, 600], [590, 620]], 6, 1.5)), { hold: true });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}11-hoia-pliiatsit-kujundid-1600.png` });
  // the teacher draws; the student's board (right) shows the line while it is drawn
  const pts = at(shaky([[120, 660], [260, 620], [400, 700], [540, 620], [680, 690]], 5, 1.5));
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (const [x, y] of pts.slice(1)) { await page.mouse.move(x, y); await page.waitForTimeout(12); }
  await page.waitForTimeout(60);
  await page.screenshot({ path: `${out}12-joonistamine-opilase-ekraanil-1600.png` });
  await page.mouse.up();
  await page.close();
}
// 6. 820 px (tablet): the dock and a held circle
{
  const page = await open(`${base}/sheet-lab.html?set=sample&room=1&board=1&role=teacher`, 820, 1100);
  await tool(page, 'Pliiats');
  await draw(page, ring(400, 400, 120, 110), { hold: true });
  await draw(page, shaky([[150, 650], [650, 650], [620, 625], [650, 650], [620, 675]], 6, 1.5), { hold: true });
  await page.screenshot({ path: `${out}13-tahvel-820.png` });
  await page.close();
}
await browser.close();
console.log('ok');
