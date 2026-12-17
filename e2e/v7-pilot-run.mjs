// V7 pilot run: 5 lessons × 3 sheets, two learners (separate contexts) + teacher view; sheet-lab only, no backend.
import { chromium } from './node_modules/playwright/index.mjs';
const PORT = process.argv[2] || '5261';
const b = await chromium.launch();
const T0 = Date.now(); const log = (...a) => console.error(Math.round((Date.now() - T0) / 1000) + 's', ...a);
const out = []; const errors = [];
const LESSONS = ['b1v7-001', 'b1v7-002', 'b1v7-003', 'b1v7-004', 'b1v7-005'];
const SETS = ['discover', 'practice', 'transfer'];
const LEARNERS = { L1: { pick: 0, text: 'Ma valin selle, sest see on odavam ja lähemal. Kuigi seal on lärm, sobib see mulle.' }, L2: { pick: -1, text: 'Ma valin teise, seepärast et seal on vaikne. Kuigi see maksab rohkem, on mul aega õppida.' } };
async function open(ctx, id, set, width, extra = '') {
  const p = await ctx.newPage(); await p.setViewportSize({ width, height: 1000 });
  p.on('pageerror', (e) => errors.push(`${id}/${set}@${width}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${id}/${set}@${width}: ${m.text().slice(0, 160)}`); });
  await p.goto(`http://localhost:${PORT}/sheet-lab.html?set=course:${id}:${set}${extra}`, { waitUntil: 'load' });
  await p.waitForSelector('.ws-page', { timeout: 30000 }); await p.waitForTimeout(1500);
  return p;
}
const ctxs = { L1: await b.newContext(), L2: await b.newContext(), T: await b.newContext() };
for (const id of LESSONS) {
  for (const set of SETS) {
    const row = { id, set };
    // teacher: card B and the news are there
    const t = await open(ctxs.T, id, set, 1280, '&view=teacher');
    const tText = await t.evaluate(() => document.body.innerText);
    row.teacherCardB = /Kaart B|KAART B|kaart B/.test(tText);
    await t.close();
    for (const [who, L] of Object.entries(LEARNERS)) {
      const p = await open(ctxs[who], id, set, 390);
      row[`${who}_sw`] = await p.evaluate(() => document.documentElement.scrollWidth);
      const lText = await p.evaluate(() => document.body.innerText);
      row[`${who}_cardBText`] = /\bKAART B\b|Kaart B1|Kaart B2/.test(lText);
      // fill: first textarea + decision option + calc cells
      const opts = await p.$$('.v7-decision button, .v7-decision [role="radio"], .v7-decision input[type="radio"]');
      if (opts.length) { const i = L.pick < 0 ? opts.length - 1 : 0; await opts[i].click({ timeout: 3000 }).catch(() => {}); }
      const ta = await p.$('textarea'); if (ta) await ta.fill(L.text, { timeout: 3000 }).catch(() => {});
      const calc = await p.$$('.v7-calc-in'); for (const c of calc.slice(0, 2)) await c.fill('100', { timeout: 3000 }).catch(() => {});
      row[`${who}_filled`] = `opt${opts.length}/ta${ta ? 1 : 0}/calc${calc.length}`;
      await p.waitForTimeout(800);
      await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.ws-page'); await p.waitForTimeout(1500);
      row[`${who}_kept`] = ta ? await p.evaluate((txt) => [...document.querySelectorAll('textarea')].some((e) => e.value === txt), L.text) : 'n/a';
      await p.close();
    }
    out.push(row); log(id, set);
  }
}
// does lesson N+1 show lesson N's choice? (carry)
{
  const p = await open(ctxs.L1, 'b1v7-003', 'discover', 1280);
  const txt = await p.evaluate(() => document.body.innerText);
  out.push({ carryCheck: /sest see on odavam ja lähemal/.test(txt) ? 'carried' : 'not carried (Meenuta from memory)' });
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
console.log('ERRORS', errors.length, errors.slice(0, 6).join('\n'));
await b.close();
