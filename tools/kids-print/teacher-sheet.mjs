#!/usr/bin/env node
// The teacher's sheet of a Sunday kids lesson as a printable A4 page (owner 2026-11-29: the plan is not on the pupils'
// sheets — a separate teacher sheet with the run of the lesson, what to say in Estonian with the Russian translation and
// where it is: leht / lk / ülesanne). Same data as meta.teacherPage (crm-v2/.../kids/teacherSheet.js).
//
//   node tools/kids-print/teacher-sheet.mjs k11-006 k56-003 [--out <dir>] [--date 20.12.2026]
//
// Writes <id>-opetaja.html, <id>-opetaja.pdf (A4) and <id>-opetaja-pN.png (macOS PDFKit, tools/v7-review/pdf2png.swift).
// Local only: no database, no network.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const KIDS = path.join(REPO, 'crm-v2/src/features/worksheet-generator/admin/course/kids');
const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv.splice(i, 2)[1] : fallback; };
const out = path.resolve(opt('out', path.join(REPO, '.kids-print')));
const date = opt('date', '');
const ids = argv.filter((a) => !a.startsWith('--'));
if (!ids.length) { console.error('usage: node tools/kids-print/teacher-sheet.mjs <k56-003|k11-006 …> [--out dir] [--date d]'); process.exit(2); }

const { PROGRAM_56 } = await import(path.join(KIDS, 'program56.js'));
const { PROGRAM_67 } = await import(path.join(KIDS, 'program67.js'));
const { CLUB_11 } = await import(path.join(KIDS, 'club11.js'));
const { clubParts, youngParts } = await import(path.join(KIDS, 'plans.js'));
const { teacherRun, PART } = await import(path.join(KIDS, 'teacherSheet.js'));
const programs = { k56: [PROGRAM_56, youngParts], k67: [PROGRAM_67, youngParts], k11: [CLUB_11, clubParts] };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = (s) => esc(s).replace(/«([^»]+)»/g, '«<b>$1</b>»');
const sayList = (say) => (say || []).map(([et, ru]) => (ru ? `<li><b lang="et">${esc(et)}</b><span>${esc(ru)}</span></li>` : `<li class="note">${esc(et)}</li>`)).join('');

function page(id) {
  const [key, num] = id.split('-');
  const [program, partsOf] = programs[key] || [];
  if (!program) throw new Error(`unknown course: ${id}`);
  const index = Number(num) - 1;
  const lesson = program.lessons[index];
  if (!lesson) throw new Error(`no lesson ${id}`);
  const parts = partsOf(program, lesson, index);
  const run = teacherRun(lesson, parts);
  const rows = (steps) => steps.map((s) => `<tr><td class="t">${s.from}–${s.to}<small>${s.min} min</small></td><td><div class="n">${esc(s.name)}</div>${s.where ? `<div class="w">${esc(s.where)}</div>` : ''}<div class="d">${md(s.do)}</div></td><td>${s.say?.length ? `<ul class="say">${sayList(s.say)}</ul>` : ''}</td></tr>`).join('');
  const sheets = key === 'k11' ? ['leht 1 „1. osa · 45 min”', 'leht 2 „2. osa · 45 min”', 'leht 3 „3. Kaardid · prindi enne tundi”'] : ['leht 1 „1. osa · 45 min”', 'leht 2 „2. osa · 45 min”', 'leht 3 „Kodus vanemaga”'];
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Õpetajale · ${esc(id)} ${esc(lesson.title)}</title><style>
@page { size: A4; margin: 9mm 10mm 9mm; }
* { box-sizing: border-box; } body { font: 9.3pt/1.26 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #111; margin: 0; }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #2f54eb; padding-bottom: 5px; margin-bottom: 7px; }
h1 { font-size: 17pt; margin: 0; } .badge { color: #2f54eb; font-weight: 700; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .04em; }
.meta { text-align: right; font-size: 9pt; color: #444; } .goal { margin: 4px 0 6px; } .hook { background: #eef2ff; border-left: 4px solid #2f54eb; padding: 5px 8px; margin: 6px 0; }
.box { border: 1px solid #c9d3f5; border-radius: 6px; padding: 5px 9px; margin: 6px 0; } .box h3 { margin: 0 0 3px; font-size: 10pt; color: #2f54eb; } .box ul { margin: 0; padding-left: 16px; }
h2 { font-size: 12.5pt; margin: 10px 0 4px; color: #fff; background: #2f54eb; padding: 3px 8px; border-radius: 4px; break-after: avoid; }
table { width: 100%; border-collapse: collapse; } td { border-bottom: 1px solid #d8def0; vertical-align: top; padding: 3px 5px; } tr { break-inside: avoid; }
td.t { width: 15mm; font-weight: 700; white-space: nowrap; } td.t small { display: block; font-weight: 400; color: #666; }
td:nth-child(2) { width: 47%; } .n { font-weight: 700; } .w { color: #2f54eb; font-size: 8.8pt; font-weight: 600; } .d { font-size: 9.1pt; }
ul.say { list-style: none; margin: 0; padding: 0; } ul.say li { margin: 0 0 2px; font-size: 8.9pt; } ul.say li b { display: block; } ul.say li span { color: #555; } ul.say li.note { color: #333; font-style: italic; }
.snack { background: #fff7e6; border: 1px solid #f3d9a4; border-radius: 6px; padding: 5px 9px; margin: 8px 0; break-inside: avoid; } .snack ul { margin: 2px 0 0; padding-left: 16px; }
footer { margin-top: 8px; font-size: 8.5pt; color: #666; border-top: 1px solid #ddd; padding-top: 4px; }
</style></head><body>
<header><div><div class="badge">Õpetajale · ${esc(program.level)} · ${esc(id)}</div><h1>${esc(lesson.title)} <span style="font-weight:400;color:#555">· ${esc(lesson.ru)}</span></h1></div>
<div class="meta">${date ? `${esc(date)} · ` : ''}2 × ${PART} min + söögipaus<br>Õpilased seda lehte ei saa</div></header>
<div class="goal"><b>Цель:</b> ${esc(lesson.can)}</div>
${run.hook ? `<div class="hook"><b>Начало (крючок):</b> ${md(run.hook)}</div>` : ''}
<div class="goal"><b>Листы:</b> ${sheets.map(esc).join(' · ')}</div>
${run.prepare.length ? `<div class="box"><h3>Enne tundi · до урока</h3><ul>${run.prepare.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>` : ''}
<h2>1. osa · ${PART} min</h2><table>${rows(run.part1)}</table>
<div class="snack"><b>Söögipaus · перекус 10–15 мин — говорим только по-эстонски</b>${run.snack.length ? `<ul>${run.snack.map(([et, ru]) => `<li>${ru ? `<b>${esc(et)}</b> — ${esc(ru)}` : esc(et)}</li>`).join('')}</ul>` : ` ${esc(run.snackText)}`}</div>
<h2>2. osa · ${PART} min</h2><table>${rows(run.part2)}</table>
${run.after.length ? `<div class="box"><h3>Если останется время · после урока</h3><ul>${run.after.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>` : ''}
<footer>${run.home ? esc(run.home) : `Домой: записка «Vanemale · Родителям» на листе ${key === 'k11' ? 2 : 3} — объяснить родителям в конце урока.`}</footer>
</body></html>`;
}

const pwPath = process.env.PLAYWRIGHT || path.join(REPO, 'e2e/node_modules/playwright/index.mjs');
if (!existsSync(pwPath)) { console.error(`Playwright not found at ${pwPath} (PLAYWRIGHT=<path to playwright/index.mjs>)`); process.exit(2); }
const { chromium } = await import(pwPath);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const id of ids) {
    const html = path.join(out, `${id}-opetaja.html`);
    writeFileSync(html, page(id));
    const tab = await browser.newPage();
    await tab.goto(`file://${html}`);
    const pdf = path.join(out, `${id}-opetaja.pdf`);
    await tab.pdf({ path: pdf, format: 'A4', preferCSSPageSize: true, printBackground: true });
    await tab.close();
    const swift = path.join(REPO, 'tools/v7-review/pdf2png.swift');
    try { execFileSync('swift', [swift, pdf, path.join(out, `${id}-opetaja`)], { stdio: 'ignore' }); } catch { /* no PNG without macOS swift */ }
    console.log(pdf);
  }
} finally { await browser.close(); }
