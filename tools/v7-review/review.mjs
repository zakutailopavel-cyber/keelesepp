#!/usr/bin/env node
// V7 sheet review pictures + automatic layout checks (docs/V7_LESSON_PLAYBOOK.md, step 8).
//
//   node tools/v7-review/review.mjs b1v7-001 b1v7-005 [--port 5391] [--out <dir>] [--phases discover,practice,transfer]
//
// Without --out each run gets its own folder .v7-review/<time>-<first lesson>-<pid>, so parallel agents never write into
// one folder; with --out give a folder named after your module (e.g. …/b1v7-m07-rev1), never a shared „rev1”.
//
// For every lesson × sheet it makes, in the sheet lab (crm-v2/sheet-lab.html, local only, no database):
//   <id>-<phase>-screen-N.png   the teacher's screen, 1000 px wide, cut into ≤ 2400 px slices (for Astra / didakt)
//   <id>-<phase>-phone-N.png    the learner's phone, 390 px wide, cut into slices
//   <id>-<phase>-a4.pdf          the real print (print media, A4) — what the browser's „Prindi” gives
//   <id>-<phase>-a4-pN.png       every printed page as a picture (macOS PDFKit via pdf2png.swift)
// and report.json + report.md with what the robot found:
//   hscroll     the phone page scrolls sideways
//   smallText   learner text under 12 px on the phone
//   overlap     two short labels on top of each other (map labels, badges, tags)
//   printUi     buttons, players, inputs-as-controls visible in print
//   emptyPage   a printed page with almost nothing on it (< 15 % of the rows have print)
//   aloneSelfCheck  the self-check („Kontrolli end”, criteria / selfcheck) stands alone on the last printed page
//   leak        the learner's phone or the print shows a voice message's text or an opened „Uudis”
//   clipped     a box on the phone hides part of its content sideways (a chart's last bar, a wide table)
//   replay      a „Kuulad üks kord” voice message that the learner can play again on the phone
//   console     console errors and page errors
// The robot does not judge pedagogy: a clean report is the entry ticket to the human / Astra review, not the review.
// If no --port is given it starts the lab itself (npx vite in crm-v2) and stops it at the end.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv.splice(i, 2)[1] : fallback; };
let port = opt('port', '');
const outArg = opt('out', '');
const phases = opt('phases', 'discover,practice,transfer').split(',');
const lessons = argv.filter((a) => !a.startsWith('--'));
const out = path.resolve(outArg || path.join(REPO, '.v7-review', `${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}-${lessons[0] || 'x'}-${process.pid}`));
if (!lessons.length) { console.error('usage: node tools/v7-review/review.mjs <lessonId…> [--port N] [--out dir] [--phases a,b]'); process.exit(2); }

// Playwright: the e2e package's copy (cd e2e && npm ci), or PLAYWRIGHT=<path to playwright/index.mjs>
const pwPath = process.env.PLAYWRIGHT || path.join(REPO, 'e2e/node_modules/playwright/index.mjs');
if (!existsSync(pwPath)) { console.error(`Playwright not found at ${pwPath} — run: cd e2e && npm ci && npx playwright install chromium`); process.exit(2); }
const { chromium } = await import(pwPath);

mkdirSync(out, { recursive: true });
const SLICE = 2400;
const log = (...a) => console.error('[v7-review]', ...a);

// ---- the lab ----
let lab = null;
async function up(url) { try { const r = await fetch(url); return r.ok; } catch { return false; } }
if (!port) {
  port = String(5300 + Math.floor(Math.random() * 400));
  log(`starting the sheet lab on :${port}`);
  lab = spawn('npx', ['vite', '--port', port, '--strictPort'], { cwd: path.join(REPO, 'crm-v2'), stdio: 'ignore', detached: true });
  const t0 = Date.now();
  while (!(await up(`http://localhost:${port}/sheet-lab.html`))) {
    if (Date.now() - t0 > 90000) { log('lab did not start in 90 s'); process.kill(-lab.pid); process.exit(1); }
    await new Promise((r) => setTimeout(r, 1000));
  }
}
const labUrl = (id, phase, extra = '') => `http://localhost:${port}/sheet-lab.html?set=course:${id}:${phase}${extra}`;

// ---- in-page checks (run inside the browser) ----
const UNCLIP = () => {
  const first = document.querySelector('.ws-page');
  for (let e = first?.parentElement; e && e !== document.documentElement; e = e.parentElement) {
    Object.assign(e.style, { overflow: 'visible', maxHeight: 'none', height: 'auto', position: 'static', transform: 'none', inset: 'auto' });
  }
};
const PAGE_CHECKS = ({ phone, print, learner }) => {
  const visible = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05 && r.width > 1 && r.height > 1; };
  const sheet = document.querySelector('.ws-page')?.parentElement || document.body;
  const blockOf = (el) => el.closest('[data-block]')?.getAttribute('data-block') || '';
  const textOf = (el) => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
  const found = { hscroll: null, smallText: [], overlap: [], printUi: [], leak: [], clipped: [], replay: [], aloneSelfCheck: null };
  if (phone) {
    const sw = document.documentElement.scrollWidth; const iw = window.innerWidth;
    if (sw > iw + 2) {
      const wide = [...sheet.querySelectorAll('*')].filter((el) => visible(el) && el.getBoundingClientRect().right > iw + 2).slice(0, 5).map((el) => ({ block: blockOf(el), tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 60), right: Math.round(el.getBoundingClientRect().right) }));
      found.hscroll = { scrollWidth: sw, innerWidth: iw, wide };
    }
  }
  if (phone) {
    // a box that cuts its content sideways: the page does not scroll, but a chart's last bar or a table column is hidden
    found.clipped = [...sheet.querySelectorAll('*')].filter((el) => {
      if (!visible(el) || el.closest('svg')) return false;
      const ox = getComputedStyle(el).overflowX;
      return ['auto', 'scroll', 'hidden', 'clip'].includes(ox) && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 40;
    }).slice(0, 10).map((el) => ({ block: blockOf(el), cls: String(el.className?.baseVal ?? el.className ?? '').slice(0, 60), hidden: el.scrollWidth - el.clientWidth }));
    // „Kuulad üks kord”: the learner's player must count the plays (v7 chat `plays`)
    found.replay = [...sheet.querySelectorAll('.v7-chat')].filter((c) => /üks kord/i.test(c.querySelector('.v7-listen-for')?.textContent || '')
      && [...c.querySelectorAll('.v7-voice')].some((v) => !v.querySelector('.v7-voice-left')))
      .map((c) => ({ block: blockOf(c), text: textOf(c.querySelector('.v7-listen-for')).slice(0, 60) }))
      // an exam listening whose task says „Kuula üks kord” must have the limited player, not a free one
      .concat([...sheet.querySelectorAll('.ws-examlisten')].filter((x) => /(kuula|kuulad|kuulate)[^.]*üks kord/i.test(textOf(x.closest('.ws-card') || x))
        && x.querySelector('audio') && !x.querySelector('.ws-audio.is-limited'))
        .map((x) => ({ block: blockOf(x), text: 'examlisten: free player' })));
  }
  // leaf text elements
  const leaves = [...sheet.querySelectorAll('*')].filter((el) => {
    if (!visible(el)) return false;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    return own;
  });
  if (phone) {
    for (const el of [...leaves, ...sheet.querySelectorAll('svg text')].filter(visible)) {
      // SVG text: the size on screen = font size × the drawing's scale (a 0–100 viewBox shrinks it)
      const ctm = el instanceof SVGElement && el.getScreenCTM ? el.getScreenCTM() : null;
      const size = Math.round(parseFloat(getComputedStyle(el).fontSize) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1) * 10) / 10;
      if (size < 12 && textOf(el).length > 1) found.smallText.push({ block: blockOf(el), px: size, text: textOf(el).slice(0, 60) });
    }
    found.smallText = found.smallText.slice(0, 25);
  }
  // overlapping short labels inside one block (SVG text too)
  const labels = [...leaves, ...sheet.querySelectorAll('svg text')].filter((el) => visible(el) && textOf(el).length > 0 && textOf(el).length < 60);
  const byBlock = new Map();
  for (const el of labels) { const k = blockOf(el); if (!byBlock.has(k)) byBlock.set(k, []); byBlock.get(k).push(el); }
  for (const [block, list] of byBlock) {
    // line boxes, not bounding boxes: a phrase that wraps onto two lines is not „on top of” its neighbour
    const boxes = list.slice(0, 400).flatMap((el) => [...el.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map((r) => ({ el, r })));
    const seen = new Set();
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i]; const b = boxes[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w <= 2 || h <= 2) continue;
      const small = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
      const key = `${textOf(a.el)}|${textOf(b.el)}`;
      if ((w * h) / small > 0.3 && !seen.has(key)) { seen.add(key); found.overlap.push({ block, a: textOf(a.el).slice(0, 40), b: textOf(b.el).slice(0, 40) }); }
    }
  }
  found.overlap = found.overlap.slice(0, 25);
  // what the learner must not see yet: a voice message's text before listening, an opened „Uudis”
  if (learner || print) {
    found.leak = [...sheet.querySelectorAll('.v7-script, .v7-twist.is-open')].filter(visible)
      .map((el) => ({ block: blockOf(el), text: textOf(el).slice(0, 60) })).slice(0, 10);
  }
  if (print) {
    // choice boxes (role radio / checkbox) print on purpose as empty boxes to tick; anything else that clicks is screen-only
    const ui = [...sheet.querySelectorAll('button, audio, video, input[type="range"], [role="button"]')]
      .filter((el) => visible(el) && !['radio', 'checkbox', 'switch'].includes(el.getAttribute('role')) && !el.hasAttribute('aria-checked') && !el.hasAttribute('aria-pressed'));
    found.printUi = ui.slice(0, 25).map((el) => ({ block: blockOf(el), tag: el.tagName.toLowerCase(), text: textOf(el).slice(0, 40) }));
    // the self-check alone on the last page (b1v7 018 „Harjuta” before 2026-12-19): a page printed for one small table
    const printed = [...document.querySelectorAll('.ws-page')].filter((pg) => !pg.closest('.ws-measure'));
    const lastCards = printed.length > 1 ? [...printed[printed.length - 1].querySelectorAll('.ws-flow .ws-card')] : [];
    if (lastCards.length && lastCards.every((c) => ['criteria', 'selfcheck'].includes(c.dataset.type))) {
      found.aloneSelfCheck = { page: printed.length, block: blockOf(lastCards[0]) };
    }
  }
  return found;
};

// ---- shooting ----
async function sliced(page, file) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  const files = [];
  for (let y = 0, n = 1; y < total; y += SLICE, n += 1) {
    const f = `${file}-${n}.png`;
    await page.screenshot({ path: f, clip: { x: 0, y, width, height: Math.min(SLICE, total - y) }, fullPage: true });
    files.push(path.basename(f));
  }
  return files;
}

async function openSheet(browser, url, viewport, scale) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message || e).slice(0, 300)}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('.ws-page', { timeout: 30000 });
  await page.waitForTimeout(2000);
  return { page, errors };
}

const browser = await chromium.launch();
const report = { createdAt: new Date().toISOString(), port: Number(port), out, sheets: [] };
try {
  for (const id of lessons) for (const phase of phases) {
    const base = path.join(out, `${id}-${phase}`);
    const entry = { lesson: id, phase, files: {}, issues: [] };
    log(id, phase);
    try {
      // teacher screen 1000 px
      const s = await openSheet(browser, labUrl(id, phase, '&role=teacher'), { width: 1000, height: 1200 }, 1.25);
      await s.page.evaluate(UNCLIP); await s.page.waitForTimeout(300);
      const screenFound = await s.page.evaluate(PAGE_CHECKS, { phone: false, print: false });
      entry.files.screen = await sliced(s.page, `${base}-screen`);
      await s.page.close();
      // learner phone 390 px
      const p = await openSheet(browser, labUrl(id, phase), { width: 390, height: 844 }, 2);
      await p.page.evaluate(UNCLIP); await p.page.waitForTimeout(300);
      const phoneFound = await p.page.evaluate(PAGE_CHECKS, { phone: true, print: false, learner: true });
      entry.files.phone = await sliced(p.page, `${base}-phone`);
      await p.page.close();
      // real print: print media, A4. A lab page that mounted twice („createRoot() on a container that has already been
      // passed”, b1v7 025 discover 2026-12-19) can print an empty first page: then the sheet is printed once more
      const pdf = `${base}-a4.pdf`;
      let printFound = null;
      let printErrors = [];
      let pages = [];
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        const a = await openSheet(browser, labUrl(id, phase, '&view=print'), { width: 1000, height: 1200 }, 1);
        await a.page.emulateMedia({ media: 'print' });
        await a.page.waitForTimeout(500);
        printFound = await a.page.evaluate(PAGE_CHECKS, { phone: false, print: true });
        await a.page.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
        await a.page.close();
        printErrors = a.errors;
        pages = [];
        try {
          const lines = execFileSync('swift', [path.join(HERE, 'pdf2png.swift'), pdf, `${base}-a4`, '110'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
          pages = lines.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
        } catch (e) { entry.issues.push({ kind: 'tool', note: `pdf2png failed (${String(e.message).slice(0, 80)}) — open the PDF by hand` }); break; }
        if (!(pages[0]?.inkRows < 0.02) || attempt === 2) break;
        log(id, phase, 'A4 page 1 came out empty — printing again');
      }
      entry.files.a4pdf = path.basename(pdf);
      entry.files.a4 = pages.map((pg) => path.basename(pg.png));
      entry.a4Pages = pages.length;
      // every printed page counts, the last one too: a trailing blank page came from the hidden measuring copy
      // (sheet.css print, fixed 2026-12-18) and is a real defect, not the lab
      for (const pg of pages) {
        // a short last page that holds the last task is fine; a middle page under 15 % or a last page under 5 % is waste
        const last = pg.page === pages.length && pages.length > 1;
        if (pg.inkRows < (last ? 0.05 : 0.15)) entry.issues.push({ kind: 'emptyPage', page: pg.page, inkRows: pg.inkRows, note: `A4 page ${pg.page}: only ${Math.round(pg.inkRows * 100)} % of the rows have print` });
      }
      // findings
      const errs = [...new Set([...s.errors, ...p.errors, ...printErrors])];
      if (errs.length) entry.issues.push({ kind: 'console', items: errs.slice(0, 10) });
      if (phoneFound.hscroll) entry.issues.push({ kind: 'hscroll', ...phoneFound.hscroll });
      if (phoneFound.smallText.length) entry.issues.push({ kind: 'smallText', items: phoneFound.smallText });
      const overlaps = [...screenFound.overlap.map((o) => ({ ...o, view: 'screen' })), ...phoneFound.overlap.map((o) => ({ ...o, view: 'phone' })), ...printFound.overlap.map((o) => ({ ...o, view: 'print' }))];
      if (overlaps.length) entry.issues.push({ kind: 'overlap', items: overlaps.slice(0, 25) });
      const leaks = [...phoneFound.leak.map((l) => ({ ...l, view: 'phone' })), ...printFound.leak.map((l) => ({ ...l, view: 'print' }))];
      if (leaks.length) entry.issues.push({ kind: 'leak', items: leaks });
      if (printFound.printUi.length) entry.issues.push({ kind: 'printUi', items: printFound.printUi });
      if (printFound.aloneSelfCheck) entry.issues.push({ kind: 'aloneSelfCheck', ...printFound.aloneSelfCheck });
      if (phoneFound.clipped.length) entry.issues.push({ kind: 'clipped', items: phoneFound.clipped });
      if (phoneFound.replay.length) entry.issues.push({ kind: 'replay', items: phoneFound.replay });
    } catch (e) {
      entry.issues.push({ kind: 'failed', note: String(e.message || e).slice(0, 300) });
    }
    report.sheets.push(entry);
  }
} finally {
  await browser.close();
  if (lab) { try { process.kill(-lab.pid); } catch { /* already gone */ } }
}

// ---- report ----
writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
const line = (i) => {
  if (i.kind === 'emptyPage' || i.kind === 'tool' || i.kind === 'failed') return i.note;
  if (i.kind === 'hscroll') return `phone scrolls sideways: ${i.scrollWidth} > ${i.innerWidth} (${i.wide.map((w) => w.block || w.cls).join(', ')})`;
  if (i.kind === 'smallText') return `${i.items.length} text(s) under 12 px on the phone, e.g. „${i.items[0].text}” ${i.items[0].px}px [${i.items[0].block}]`;
  if (i.kind === 'overlap') return `${i.items.length} overlapping label pair(s), e.g. „${i.items[0].a}” × „${i.items[0].b}” [${i.items[0].block}, ${i.items[0].view}]`;
  if (i.kind === 'printUi') return `${i.items.length} control(s) visible in print, e.g. ${i.items[0].tag} „${i.items[0].text}” [${i.items[0].block}]`;
  if (i.kind === 'leak') return `${i.items.length} thing(s) the learner must not see yet, e.g. „${i.items[0].text}” [${i.items[0].block}, ${i.items[0].view}]`;
  if (i.kind === 'console') return `console: ${i.items[0]}`;
  if (i.kind === 'aloneSelfCheck') return `the self-check stands alone on the last A4 page ${i.page} [${i.block}]`;
  if (i.kind === 'clipped') return `${i.items.length} box(es) cut sideways on the phone, e.g. ${i.items[0].cls} hides ${i.items[0].hidden}px [${i.items[0].block}]`;
  if (i.kind === 'replay') return `${i.items.length} „Kuulad üks kord” message(s) the learner can replay [${i.items[0].block}]`;
  return JSON.stringify(i);
};
const md = [`# V7 review — ${lessons.join(', ')}`, '', `Folder: ${out}`, '', '| Sheet | A4 pages | Findings |', '|---|---:|---|',
  ...report.sheets.map((s) => `| ${s.lesson} ${s.phase} | ${s.a4Pages ?? '?'} | ${s.issues.length ? s.issues.map(line).join('<br>') : '—'} |`),
  '', 'The robot checks layout only. Next: look at every picture yourself, then didakt + Astra (V7_LESSON_PLAYBOOK.md step 8).'].join('\n');
writeFileSync(path.join(out, 'report.md'), md);
console.log(md);
const bad = report.sheets.reduce((n, s) => n + s.issues.filter((i) => i.kind !== 'tool').length, 0);
process.exitCode = bad ? 1 : 0;
