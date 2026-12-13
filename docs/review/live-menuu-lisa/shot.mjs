import { chromium } from 'playwright';
// Playwright pictures of the teacher's longer block menu (sheet lab, vite dev): node shot.mjs <dir> [port]
// 0-sejchas-menuu-1200.png is the menu before this change (docs/review/live-tooruum/B-menuu-1200.png, PR 1718).
const out = process.argv[2];
const port = process.argv[3] || '5197';
const lab = (role) => `http://localhost:${port}/sheet-lab.html?set=sample&live=1&liveRole=${role}&answers=${encodeURIComponent('{}')}`;
const browser = await chromium.launch();
const firstTask = async (page) => {
  const blocks = await page.$$('.ws-page [data-block][data-type]');
  for (const b of blocks) { const t = await b.getAttribute('data-type'); if (['gaps', 'choice', 'truefalse', 'wordorder', 'matching'].includes(t)) return b; }
  return blocks[1] || blocks[0];
};
for (const [w, h, name] of [[1200, 800, '1200'], [820, 1180, '820']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: name === '820' });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(lab('teacher'));
  await page.waitForSelector('.ws-page [data-block]', { timeout: 30000 });
  await page.waitForTimeout(1500);
  const target = await firstTask(page);
  const box = await target.boundingBox();
  const x = Math.min(box.x + 60, w - 40), y = Math.max(box.y + 30, 120);
  await page.mouse.click(x, y, { button: 'right' });
  await page.waitForSelector('.lbm');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/1-menuu-${name}.png` });
  await page.click('.lbm button:has-text("Veel")');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/2-veel-${name}.png` });
  await page.keyboard.press('Escape');
  if (name === '1200') {
    await page.mouse.click(x, y, { button: 'right' });
    await page.click('.lbm button:has-text("Lisa märkus")');
    await page.fill('.lbm textarea', 'Vaata, mis aeg on lauses: eile või täna?');
    await page.screenshot({ path: `${out}/3-markus-1200.png` });
    await page.click('.lbm button:has-text("Salvesta")');
    await page.waitForTimeout(400);
    await page.mouse.click(x, y, { button: 'right' });
    await page.click('.lbm button:has-text("Lukusta")');
    await page.waitForTimeout(400);
    await page.mouse.click(x, y, { button: 'right' });
    await page.click('.lbm button:has-text("Veel")');
    await page.click('.lbm button:has-text("Märgi kordamiseks")');
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/4-opetaja-margid-1200.png` });
    // selected text (a task's instruction) → the text menu
    const at = await page.evaluate(() => {
      const card = [...document.querySelectorAll('.sb-underlay .ws-page [data-block]')].find((el) => /Kasuta sobivat/.test(el.textContent));
      const walker = document.createTreeWalker(card, 4);
      let node = walker.nextNode();
      while (node && !node.data.includes('Kasuta sobivat')) node = walker.nextNode();
      const range = document.createRange();
      const from = node.data.indexOf('Kasuta sobivat');
      range.setStart(node, from); range.setEnd(node, from + 'Kasuta sobivat sõna'.length);
      getSelection().removeAllRanges(); getSelection().addRange(range);
      const r = range.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.click(at.x, at.y, { button: 'right' });
    await page.waitForSelector('.lbm', { timeout: 3000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/5-tekst-1200.png` });
    await page.keyboard.press('Escape');
  }
  await page.close();
}
// the learner's side: focus (others dimmed), a locked task, the teacher's note
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await page.goto(lab('student'));
await page.waitForSelector('.ws-page [data-block]', { timeout: 30000 });
await page.waitForTimeout(1500);
const ids = await page.$$eval('.ws-page [data-block][data-type]', (els) => els.map((el) => ({ id: el.dataset.block, type: el.dataset.type })));
const pick = (types) => ids.find((b) => types.includes(b.type))?.id;
const [focus, locked] = [pick(['gaps', 'choice', 'truefalse']), pick(['pictures', 'manymatch', 'matching', 'clock'])];
await page.evaluate(({ focus }) => globalThis.__labLive.patch({ liveFocus: { blockId: focus, spot: true, at: new Date().toISOString() }, liveNotes: { [focus]: { text: 'Vaata, mis aeg on lauses: eile või täna?' } } }), { focus, locked });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/6-opilane-fookus-markus-1200.png` });
await page.evaluate(({ locked }) => globalThis.__labLive.patch({ liveFocus: { blockId: locked, at: new Date().toISOString() }, liveNotes: {}, liveLocked: [locked] }), { focus, locked });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/7-opilane-lukus-1200.png` });
await browser.close();
