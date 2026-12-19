#!/usr/bin/env node
// Print files of the kids speaking programme, January 2027 (docs/KIDS_SPEAKING_PROGRAM.md § 11). Data:
// crm-v2/src/features/worksheet-generator/admin/course/kids/speaking/jan2027.js (ks58-001…003, ks811-001…003).
//
//   node tools/kids-print/speaking-jan.mjs [--out <dir>] [--print <dir>] [--only ks58-002]
//
// For every lesson (date + group) it writes into --out: <id>-laps.html/.pdf/.png (1 A4 page per child),
// <id>-opetaja.html/.pdf/-pN.png (teacher sheet, 2 A4 pages + shared kit pages), <id>-ekraan.html/.pdf/-pN.png
// (16:9 pages to project). With --print <dir> it also copies the PDFs as
//   <iso>-<Eelkool|Puhapaev-8-11>-PRINDI-igale-lapsele.pdf · …-OPETAJA.pdf · …-EKRAANIL.pdf  and  KOIK-6-tundi.pdf
// Local only: no database, no network. Playwright from e2e/node_modules (or PLAYWRIGHT=<path to index.mjs>).
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const PUBLIC = path.join(REPO, 'crm-v2/public');
const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : fallback; };
const out = path.resolve(opt('out', path.join(REPO, '.kids-print/speaking-jan')));
const printDir = opt('print', '');
const only = opt('only', '');

const data = await import(pathToFileURL(path.join(REPO, 'crm-v2/src/features/worksheet-generator/admin/course/kids/speaking/jan2027.js')).href);
const { SPEAKING_PROGRAMS, PICTURE_BRIEFS, GROUPS, SLOT, WAVE_AT, clockPlan } = data;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const src = (img) => pathToFileURL(path.join(PUBLIC, img.src)).href;
const KRIKSU = { src: '/kids-art/kriksu-wave.svg' };

// ───────────── shared CSS ─────────────
const BASE = `
* { box-sizing: border-box; }
body { margin: 0; font-family: "Helvetica Neue", Arial, sans-serif; color: #1E1E1E; background: #ECEFF4; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
@media print { body { background: #fff; } .page { margin: 0 !important; box-shadow: none !important; } }
.page { background: #fff; margin: 0 auto 8mm; position: relative; overflow: hidden; break-after: page; box-shadow: 0 1px 6px rgba(0,0,0,.12); }
.ph { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: #F3F7FF; border: 0.5mm dashed #5B93EE; border-radius: 4mm; color: #1E1E1E; }
.ph .tag { font-size: 7.5pt; font-weight: 700; letter-spacing: 1pt; text-transform: uppercase; color: #5B93EE; }
.ph .line { font-size: 8.5pt; line-height: 1.3; margin-top: 1mm; max-width: 92%; }
.ph .pid { font-size: 7pt; color: #5B93EE; margin-top: 1mm; }
.ph .cam { width: 10mm; height: 7mm; border: 0.5mm solid #5B93EE; border-radius: 1.5mm; position: relative; margin-bottom: 1.5mm; }
.ph .cam:after { content: ""; position: absolute; left: 50%; top: 50%; width: 3mm; height: 3mm; margin: -1.5mm; border: 0.5mm solid #5B93EE; border-radius: 50%; }
.bubble { position: absolute; background: #fff; border: 0.7mm solid #1E1E1E; border-radius: 6mm; padding: 2mm 5mm; font-weight: 700; white-space: nowrap; z-index: 2; }
.bubble:after { content: ""; position: absolute; bottom: -3mm; left: 8mm; width: 4.5mm; height: 4.5mm; background: #fff; border-right: 0.7mm solid #1E1E1E; border-bottom: 0.7mm solid #1E1E1E; transform: rotate(45deg); }
.bubble.r:after { left: auto; right: 8mm; }
.bubble small { display: block; font-size: 7pt; font-weight: 400; color: #666; margin-bottom: 0.5mm; }
`;

function placeholder(id, { style = '', short = false } = {}) {
  const b = PICTURE_BRIEFS[id];
  if (!b) throw new Error(`no brief ${id}`);
  return `<div class="ph" style="${style}"><div class="cam"></div><div class="tag">Pilt tuleb</div><div class="line">${esc(short ? b.line.split(':')[0] : b.line)}</div><div class="pid">${esc(id)} · ${esc(b.format)}</div></div>`;
}
const pic = (it, style = '') => (it.ph ? placeholder(it.ph, { style, short: true }) : `<img src="${src(it.img)}" alt="${esc(it.say || '')}" style="${style}">`);

// ───────────── child page (1 × A4) ─────────────
const CHILD_CSS = `${BASE}
@page { size: A4; margin: 0; }
.young h2 { font-size: 18pt; }
.child { width: 210mm; height: 297mm; padding: 10mm 12mm 8mm; display: flex; flex-direction: column; gap: 3.6mm; }
.band { display: flex; align-items: center; gap: 4mm; border-bottom: 1.1mm solid #1E1E1E; padding-bottom: 2.2mm; flex: none; }
.band img { width: 18mm; height: 18mm; }
.band h1 { margin: 0; font-size: 29pt; letter-spacing: -0.4pt; line-height: 1; }
.band .sub { font-size: 9.5pt; color: #555; margin-top: 1.2mm; }
.band .name { margin-left: auto; font-size: 13pt; white-space: nowrap; align-self: flex-end; padding-bottom: 1mm; }
.band .name span { display: inline-block; width: 40mm; border-bottom: 0.4mm solid #1E1E1E; }
.task { flex: none; }
.task.grow { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 0; }
h2 { margin: 0 0 2mm; font-size: 16pt; line-height: 1.15; }
h2 .n { background: #5B93EE; color: #fff; border-radius: 50%; width: 8.5mm; height: 8.5mm; display: inline-flex; align-items: center; justify-content: center; font-size: 12pt; vertical-align: 1mm; margin-right: 2.5mm; }
h2 .how { font-weight: 400; font-size: 10pt; color: #555; margin-left: 1.5mm; }
.hero { position: relative; border-radius: 6mm; background: #fff; border: 0.6mm solid #1E1E1E; flex: 1 1 auto; min-height: 60mm; overflow: hidden; }
.hero img { position: absolute; left: 10mm; bottom: 4mm; height: 86%; }
.scene { position: relative; flex: none; }
.scene .ph { position: absolute; inset: 0; }
.scene .ph .line { font-size: 9.5pt; max-width: 75%; }
.places { position: absolute; left: 6mm; right: 6mm; bottom: 4mm; display: flex; justify-content: space-between; }
.places span { width: 8mm; height: 8mm; border-radius: 50%; background: #fff; border: 0.6mm solid #1E1E1E; font-weight: 700; font-size: 11pt; display: flex; align-items: center; justify-content: center; }
.frames { display: grid; gap: 3mm; } .frames > * { min-width: 0; }
.frame { border: 0.6mm solid #1E1E1E; border-radius: 4mm; padding: 2mm; display: flex; flex-direction: column; align-items: stretch; position: relative; }
.frame > .dot { position: absolute; top: 2mm; left: 2mm; z-index: 1; background: #fff; }
.frame .pic { height: 30mm; display: flex; align-items: center; justify-content: center; }
.frame .pic img { max-height: 100%; max-width: 100%; }
.frame .say { font-weight: 700; margin-top: 1.5mm; display: flex; align-items: center; justify-content: center; gap: 2mm; line-height: 1.08; text-align: center; flex: 1; }
.frame .dot { flex: none; width: 9mm; height: 9mm; border: 0.7mm solid #1E1E1E; border-radius: 50%; }
.frames.small .pic { height: 21mm; }
.faces { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }
.face { display: flex; flex-direction: column; align-items: center; gap: 2mm; }
.face .circle { width: 44mm; height: 44mm; border-radius: 50%; border: 0.7mm dashed #1E1E1E; background: #fff; }
.face .say { font-weight: 700; display: flex; align-items: center; gap: 2.5mm; line-height: 1.05; }
.face .say small { display: block; font-size: 17pt; font-weight: 400; }
.face .say span.w { font-size: 20pt; }
.face .dot { width: 9mm; height: 9mm; border: 0.7mm solid #1E1E1E; border-radius: 50%; }
.chips { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; }
.chips div { background: #E4EEFF; border: 0.4mm solid #1E1E1E; border-radius: 3.5mm; padding: 2mm 4mm; font-size: 18pt; display: flex; align-items: center; gap: 3mm; }
.chips div:before { content: ""; flex: none; width: 9mm; height: 9mm; border: 0.6mm solid #1E1E1E; border-radius: 50%; background: #fff; }
.drawbox { flex: 1; border: 0.7mm dashed #1E1E1E; border-radius: 5mm; position: relative; min-height: 70mm; }
.drawbox .bubble { top: 5mm; left: 6mm; font-size: 20pt; }
.drawbox img { position: absolute; right: 4mm; bottom: 3mm; width: 26mm; }
.home { flex: none; border: 0.6mm solid #1E1E1E; border-radius: 4mm; overflow: hidden; }
.home .hd { background: #E4EEFF; border-bottom: 0.5mm solid #1E1E1E; padding: 1.4mm 4mm; font-size: 11pt; font-weight: 700; display: flex; justify-content: space-between; }
.home .hd small { font-weight: 400; color: #444; font-size: 9pt; }
.home .bd { padding: 2mm 4mm 2.5mm; font-size: 9.3pt; line-height: 1.38; }
.home .ph3 { display: grid; grid-template-columns: 1fr; gap: 0.3mm; margin: 1mm 0; }
.home .ph3 b { font-size: 10.3pt; }
.home .note { margin-top: 1.2mm; font-weight: 700; display: flex; align-items: center; gap: 2mm; }
.home .mk { flex: none; width: 5mm; height: 5mm; border-radius: 50%; background: #5B93EE; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 8pt; }
.foot { font-size: 7pt; color: #999; display: flex; justify-content: space-between; flex: none; margin-top: -1.5mm; }
.row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.box { border: 0.6mm solid #1E1E1E; border-radius: 4mm; padding: 2.5mm 4mm; }
.find { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 4mm; }
.find .it { border: 0.5mm solid #1E1E1E; border-radius: 3mm; padding: 1.3mm 3mm 1.6mm; display: grid; grid-template-columns: 8mm 1fr; column-gap: 2.5mm; align-items: center; }
.find .num { width: 7.5mm; height: 7.5mm; border-radius: 50%; background: #fff; border: 0.6mm solid #1E1E1E; color: #1E1E1E; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 11pt; grid-row: span 2; }
.find .tx { font-size: 14pt; }
.find .nm { display: flex; align-items: flex-end; gap: 2mm; font-size: 8pt; color: #888; margin-top: 1.2mm; }
.find .nm i { flex: 1; border-bottom: 0.4mm solid #1E1E1E; height: 4mm; }
.find .yn { flex: none; border: 0.4mm solid #1E1E1E; border-radius: 3mm; padding: 0 2mm; font-size: 10pt; color: #1E1E1E; }
.dlg.sm { font-size: 11pt; line-height: 1.12; } .dlg.sm div { margin: 0.7mm 0; } .dlg.sm span.b { padding: 0.4mm 2mm; }
.dlg .br { display: block; margin: 1.6mm 0 0.4mm; } .dlg .br span { background: #1E1E1E; color: #fff; border-radius: 2mm; padding: 0.2mm 2mm; font-size: 9.5pt; font-weight: 700; }
.dlg { font-size: 14pt; line-height: 1.2; }
.dlg div { display: flex; gap: 2mm; align-items: center; margin: 1.3mm 0; }
.dlg b { flex: none; width: 6mm; }
.dlg span.b { background: #E4EEFF; border: 0.3mm solid #1E1E1E; border-radius: 3mm; padding: 0.8mm 2.5mm; }
.plan .r { display: grid; grid-template-columns: 10mm 1fr; column-gap: 3mm; align-items: center; margin: 1mm 0; }
.plan .ic { width: 10mm; height: 10mm; position: relative; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #E4EEFF; font-weight: 700; font-size: 12pt; }
.plan .ic img { width: 10mm; height: 10mm; }
.plan .ic.x:after { content: ""; position: absolute; left: -0.5mm; right: -0.5mm; top: 50%; border-top: 0.8mm solid #1E1E1E; transform: rotate(-35deg); }
.plan .tx { font-size: 14pt; }
.plan .ln { grid-column: 2; border-bottom: 0.4mm solid #1E1E1E; height: 4.2mm; }
.iv { width: 100%; border-collapse: collapse; font-size: 14pt; }
.iv td { border: 0.5mm solid #1E1E1E; padding: 2.4mm 3mm; height: 13mm; }
.iv td.q { width: 58%; font-weight: 700; }
.iv td.a { color: #aaa; font-size: 8pt; vertical-align: bottom; }
.wb { background: #E4EEFF; border-radius: 2.5mm; padding: 1.8mm 2.5mm; margin-top: 2.5mm; font-size: 13pt; line-height: 1.4; } .wb b { display: block; font-size: 9pt; color: #1E1E1E; text-transform: uppercase; letter-spacing: .5pt; }
.dp { display: grid; grid-template-columns: 1.15fr 1fr; gap: 4mm; flex: 1; min-height: 0; }
.dp .drawbox { min-height: 0; }
.bag { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5mm; }
.bag .it { border: 0.5mm solid #1E1E1E; border-radius: 3mm; padding: 1.5mm 2mm 2mm; display: flex; flex-direction: column; align-items: center; gap: 1mm; }
.bag img { width: 18mm; height: 18mm; }
.bag .w { font-size: 15pt; font-weight: 700; }
.bag .ck { font-size: 13pt; display: flex; flex-direction: column; gap: 1mm; align-self: stretch; padding-left: 2mm; }
.bag .ck span:before { content: ""; display: inline-block; width: 6mm; height: 6mm; border: 0.5mm solid #1E1E1E; border-radius: 1mm; vertical-align: -1.4mm; margin-right: 1.5mm; }
.bag .free { border-style: dashed; justify-content: space-between; }
.bag .free i { align-self: stretch; border-bottom: 0.4mm solid #1E1E1E; height: 8mm; }
.subj { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
.subj div { border: 0.4mm solid #1E1E1E; border-radius: 8mm; padding: 1.3mm 2mm; text-align: center; font-size: 14pt; }
.fav { font-size: 14pt; margin-top: 2.5mm; display: flex; align-items: center; flex-wrap: wrap; gap: 2mm; }
.fav i { display: inline-block; width: 38mm; border-bottom: 0.4mm solid #1E1E1E; height: 5mm; }
.fav .o { border: 0.4mm solid #1E1E1E; border-radius: 3mm; padding: 0.6mm 2.5mm; background: #E4EEFF; font-size: 12pt; }
.gp { width: 100%; border-collapse: collapse; font-size: 12pt; } .gp th, .gp td { border: 0.5mm solid #1E1E1E; padding: 1.2mm 2.5mm; height: 8.5mm; text-align: left; } .gp th { background: #E4EEFF; font-size: 11pt; width: 30mm; } .gp tr:first-child th { height: 7mm; }
.asks { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; }
.asks div { border: 0.5mm solid #1E1E1E; border-radius: 3mm; padding: 1.2mm 3mm; font-size: 12.5pt; font-weight: 700; }
.asks div small { display: block; font-weight: 400; font-style: italic; font-size: 12.5pt; color: #1E1E1E; margin-top: 0.3mm; }
`;

function head(n, title, how) {
  return `<h2>${n ? `<span class="n">${n}</span>` : ''}${esc(title)}${how ? ` <span class="how">${esc(how)}</span>` : ''}</h2>`;
}
function bubble(b, style) {
  return `<div class="bubble${b.right ? ' r' : ''}" style="${style}">${esc(b.text)}</div>`;
}

function section(sec, program) {
  const big = program.young ? 17 : 14;
  switch (sec.type) {
    case 'hero': return `<div class="hero"><img src="${src(sec.img)}" alt="Kriksu">${bubble(sec.bubbles[0], 'top: 9mm; left: 82mm; font-size: 24pt;')}<div class="bubble r" style="top: 34mm; right: 14mm; font-size: 24pt;"><small>${esc(sec.bubbles[1].who)}</small>${esc(sec.bubbles[1].text)}</div></div>`;
    case 'scene': {
      const h = program.young ? 84 : 55;
      return `<div class="scene" style="height:${h}mm">${placeholder(sec.ph)}${bubble(sec.bubbles[0], `top: 5mm; left: 7mm; font-size: ${program.young ? 20 : 15}pt;`)}${bubble(sec.bubbles[1], `top: 5mm; right: 7mm; font-size: ${program.young ? 20 : 15}pt;`)}${sec.numbers ? `<div class="places">${Array.from({ length: sec.numbers }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>` : ''}</div>`;
    }
    case 'frames': {
      const size = sec.small || sec.cols >= 6 ? 15 : big;
      return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="frames${sec.small ? ' small' : ''}" style="grid-template-columns: repeat(${sec.cols}, 1fr)">${sec.items.map((it) => `<div class="frame"><div class="pic">${pic(it)}</div><div class="say" style="font-size:${it.say.length > 16 ? size - 2 : size}pt"><span>${esc(it.say)}</span></div>${sec.dots ? '<span class="dot"></span>' : ''}</div>`).join('')}</div></div>`;
    }
    case 'faces': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="faces">${sec.items.map((t) => `<div class="face"><div class="circle"></div><div class="say"><span class="dot"></span><span class="w"><small>${esc(t.split(' ').slice(0, -1).join(' '))}</small>${esc(t.split(' ').at(-1))}</span></div></div>`).join('')}</div></div>`;
    case 'chips': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="chips">${sec.items.map((t) => `<div>${esc(t)}</div>`).join('')}</div></div>`;
    case 'drawbox': return `<div class="task grow">${head(sec.n, sec.title, sec.how)}<div class="drawbox">${bubble({ text: sec.bubble }, '')}<img src="${src(sec.img)}" alt=""></div></div>`;
    case 'interview': return `<div class="task">${head(sec.n, sec.title, sec.how)}<table class="iv">${sec.rows.map((q) => `<tr><td class="q">${esc(q)}</td><td class="a">vastus</td></tr>`).join('')}</table><div style="font-size:14pt;margin-top:2mm">Minu paariline: <span style="display:inline-block;width:60mm;border-bottom:0.4mm solid #1E1E1E"></span></div></div>`;
    case 'drawplan': return `<div class="task grow">${head(sec.n, sec.title, sec.how)}<div class="dp"><div class="drawbox"></div><div class="box plan">${sec.plan.map((r) => `<div class="r"><div class="ic">${r.img ? `<img src="${src(r.img)}" alt="">` : r.n}</div><div class="tx">${esc(r.text)}</div><div class="ln"></div><div class="ln"></div></div>`).join('')}${(sec.bank || []).map(([k, v]) => `<div class="wb"><b>${esc(k)}</b> ${esc(v)}</div>`).join('')}<div style="font-size:9.5pt;color:#555;margin-top:2.5mm">20 секунд. Слушатель задаёт 1 вопрос: «Kas sulle meeldis?»</div></div></div></div>`;
    case 'find': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="find">${sec.rows.map(([n, t]) => `<div class="it"><div class="num">${n}</div><div class="tx">${sec.answers ? '' : '… '}${esc(t)}</div><div class="nm">nimi <i></i>${sec.answers ? '<span class="yn">jah</span><span class="yn">ei</span>' : ''}</div></div>`).join('')}</div></div>`;
    case 'dialog': {
      const lines = (ls) => ls.map(([who, t, b]) => `<div><b>${who}:</b>${b ? `<span class="b">${esc(t)}</span>` : `<span>${esc(t)}</span>`}</div>`).join('');
      const body = sec.branches ? sec.branches.map((br, i) => `<div class="br"><span>${i + 1} · ${esc(br.label)}</span></div>${lines(br.lines)}`).join('') : lines(sec.lines);
      return `<div class="box">${head(sec.n, sec.title)}<div class="dlg${sec.branches ? ' sm' : ''}">${body}</div></div>`;
    }
    case 'plan': return `<div class="box plan">${head(sec.n, sec.title)}${sec.items.map((r, i) => `<div class="r"><div class="ic${r.cross ? ' x' : ''}">${r.img ? `<img src="${src(r.img)}" alt="">` : '→'}</div><div class="tx">${i === 1 ? '…, ' : ''}${esc(r.text)} …</div><div class="ln"></div></div>`).join('')}${sec.bank ? `<div class="wb" style="margin-top:1.5mm">${esc(sec.bank)}</div>` : ''}</div>`;
    case 'row': return `<div class="row2">${sec.items.map((s) => section(s, program)).join('')}</div>`;
    case 'bag': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="bag">${sec.items.map((it) => `<div class="it"><img src="${src(it.img)}" alt=""><div class="w">${esc(it.a)}</div><div class="ck"><span>on</span><span>ei ole</span></div></div>`).join('')}<div class="it free"><b style="font-size:14pt;margin-top:3mm">Mis veel?</b><i></i><i></i><div class="ck"><span>on</span><span>ei ole</span></div></div></div></div>`;
    case 'favourite': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="subj">${sec.items.map((t, i) => `<div>${sec.numbered ? `<b style="color:#5B93EE;margin-right:2mm">${i + 1}</b>` : ''}${esc(t)}</div>`).join('')}</div><div class="fav">${esc(sec.frame)} ${sec.ends.map((e) => `<span class="o">${esc(e)}</span>`).join(' / ')} .</div></div>`;
    case 'gap': return `<div class="task">${head(sec.n, sec.title, sec.how)}<table class="gp"><tr><th></th><th>1. tund</th><th>2. tund</th><th>3. tund</th></tr>${sec.days.map((d) => `<tr><th>${esc(d)}</th><td></td><td></td><td></td></tr>`).join('')}</table><div style="font-size:12.5pt;margin-top:1.8mm"><b>${esc(sec.ask)}</b> <span style="display:inline-block;width:55mm;border-bottom:0.4mm solid #1E1E1E"></span></div></div>`;
    case 'asks': return `<div class="task">${head(sec.n, sec.title, sec.how)}<div class="asks">${sec.items.map(([q, a]) => `<div>${esc(q)}<small>— ${esc(a)}</small></div>`).join('')}</div></div>`;
    default: throw new Error(`section ${sec.type}`);
  }
}

function childPage(program, lesson) {
  const c = lesson.child;
  const h = c.home;
  return `<section class="page child${program.young ? ' young' : ''}">
  <div class="band"><img src="${src(KRIKSU)}" alt="Kriksu"><div><h1>${esc(lesson.title)}</h1><div class="sub">${esc(program.group)} · ${esc(lesson.date)} · ${esc(c.sub)}</div></div><div class="name">Mina olen <span></span></div></div>
  ${c.sections.map((s) => section(s, program)).join('\n')}
  <div class="home"><div class="hd">Kodus räägi <small>для родителей</small></div><div class="bd">${esc(h.text)}<div class="ph3">${h.phrases.map(([et, ru]) => `<div><b>${esc(et)}</b> — ${esc(ru)}</div>`).join('')}</div>${esc(h.ask)}${h.note ? `<div class="note"><span class="mk">!</span> ${esc(h.note)}</div>` : ''}</div></div>
  <div class="foot"><span>KeeleSepp lastele · räägime!</span><span>${esc(lesson.id)}</span></div>
</section>`;
}

// ───────────── teacher sheet (2 × A4) + kit ─────────────
const TEACHER_CSS = `${BASE}
@page { size: A4; margin: 0; }
.t { width: 210mm; height: 297mm; padding: 7mm 8mm 6mm; display: flex; flex-direction: column; gap: 1.6mm; font-size: 8.1pt; line-height: 1.2; }
.t > * { flex-shrink: 0; }
.t .top { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 0.9mm solid #1E1E1E; padding-bottom: 1.4mm; }
.t .top h1 { margin: 0; font-size: 16pt; line-height: 1.05; }
.t .top h1 span { font-weight: 400; color: #555; font-size: 11.5pt; }
.t .top .badge { color: #1d4fa8; font-weight: 700; font-size: 7.6pt; letter-spacing: 0.5pt; text-transform: uppercase; }
.t .top .meta { text-align: right; font-size: 8.2pt; color: #444; }
.tl { display: flex; border: 0.4mm solid #1E1E1E; border-radius: 2mm; overflow: hidden; font-size: 7.6pt; }
.tl div { padding: 0.8mm 1.4mm; border-right: 0.3mm solid #1E1E1E; line-height: 1.15; white-space: nowrap; overflow: hidden; }
.tl div:last-child { border-right: 0; }
.tl b { display: block; font-size: 8pt; }
.tl .p { background: #E4EEFF; } .tl .s { background: #F1F1F1; }
.tl .now { outline: 0.8mm solid #1E1E1E; outline-offset: -0.8mm; }
.mg { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm; }
.bx { border: 0.35mm solid #1E1E1E; border-radius: 2mm; padding: 1.2mm 2mm; }
.bx h3 { margin: 0 0 0.4mm; font-size: 7.3pt; text-transform: uppercase; letter-spacing: 0.4pt; color: #1d4fa8; }
.bx p { margin: 0 0 0.6mm; }
.lines { display: flex; gap: 2mm; align-items: flex-end; } .lines i { flex: 1; border-bottom: 0.3mm solid #1E1E1E; height: 3.6mm; }
table.run { width: 100%; border-collapse: collapse; table-layout: fixed; }
table.run th { background: #1E1E1E; color: #fff; text-align: left; padding: 0.8mm 1.3mm; font-size: 7.2pt; font-weight: 700; }
table.run td { border-bottom: 0.25mm solid #BBB; padding: 0.7mm 1.3mm; vertical-align: top; }
table.run col.k { width: 19mm; } table.run col.w { width: 84mm; } table.run col.e { width: 13mm; }
table.run td.k { white-space: nowrap; font-weight: 700; }
table.run td.k small { display: block; font-weight: 400; color: #555; }
table.run td.w .nm { font-weight: 700; }
table.run td.w .g { display: inline-block; font-size: 6.7pt; border: 0.25mm solid #5B93EE; color: #1d4fa8; border-radius: 1.2mm; padding: 0 1mm; margin-left: 1mm; white-space: nowrap; }
table.run td.e { color: #1d4fa8; font-weight: 700; font-size: 7.6pt; }
table.run td.s .et { font-weight: 700; } table.run td.s .ru { color: #666; }
table.run td.s div { margin-bottom: 0.3mm; }
tr.part td { background: #E4EEFF; font-weight: 700; font-size: 8.4pt; border-bottom: 0.4mm solid #1E1E1E; }
tr.buf td { background: #FAFAFA; }
tr.snack td { background: #F1F1F1; }
table.run td.s .fit { font-size: 7.1pt; color: #1d4fa8; margin-top: 0.3mm; line-height: 1.18; }
table.run td.w .g.wv { border-color: #1E1E1E; color: #1E1E1E; }
table.run td.w .ask { margin-top: 0.4mm; font-size: 8.4pt; } table.run td.w .ask span { font-weight: 700; }
tr.if td { border-bottom: 0.4mm solid #1E1E1E; font-size: 8pt; }
tr.if b { color: #1d4fa8; }
.ft { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.8mm; margin-top: auto; }
.tfoot { font-size: 6.6pt; color: #999; display: flex; justify-content: space-between; }
.kit { width: 210mm; height: 297mm; padding: 9mm 10mm; display: flex; flex-direction: column; gap: 3mm; }
.kit h1 { margin: 0; font-size: 15pt; } .kit .how { font-size: 9pt; color: #444; }
.cards { display: grid; gap: 0; border-top: 0.4mm dashed #888; border-left: 0.4mm dashed #888; flex: 1; }
.cards div { border-right: 0.4mm dashed #888; border-bottom: 0.4mm dashed #888; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3mm; font-size: 20pt; font-weight: 700; }
.cards img { width: 62%; }
.ab { flex: 1; display: grid; grid-template-rows: 1fr 1fr; }
.ab > div { padding: 5mm 4mm; border-bottom: 0.5mm dashed #888; }
.ab > div:last-child { border-bottom: 0; }
.ab h2 { margin: 0 0 2mm; font-size: 16pt; }
.ab table { width: 100%; border-collapse: collapse; font-size: 15pt; margin: 4mm 0; }
.ab td, .ab th { border: 0.4mm solid #1E1E1E; padding: 2mm 3mm; height: 17mm; text-align: left; }
.ab th { background: #E4EEFF; font-size: 12pt; } .ab h2 { font-size: 20pt !important; }
`;

const groupTag = (g) => (g ? `<span class="g">${esc(GROUPS[g])}</span>` : '');
const sayCell = (say) => (say || []).map(([et, ru]) => `<div><span class="et" lang="et">${esc(et)}</span>${ru ? ` <span class="ru">— ${esc(ru)}</span>` : ''}</div>`).join('');
const whereCell = (s) => [s.screen && `ekraan ${s.screen}`, s.sheet && `leht · ${s.sheet}`].filter(Boolean).join('<br>') || '—';

function teacherPages(program, lesson) {
  const plan = clockPlan(lesson);
  const seg = (kind) => plan.filter((p) => p.kind === kind);
  const span = (kind) => { const s = seg(kind); return `${s[0].from}–${s[s.length - 1].to}`; };
  const fitLine = (s) => (s.fit ? `<div class="fit"><b>Вмещает:</b> ${esc(s.fit.cap)}. <b>Больше:</b> ${esc(s.fit.big)}</div>` : '');
  const waveTag = (s) => (s.wave ? `<span class="g wv">${esc(WAVE_AT)} руки · речь не обязательна</span>` : '');
  const row = (p) => `<tr><td class="k">${p.from}–${p.to}<small>${p.min} min</small></td><td class="w"><span class="nm">${esc(p.step.name)}</span>${p.step.bank ? ` <small style="color:#888">#${p.step.bank}</small>` : ''}${groupTag(p.step.group)}${waveTag(p.step)}<div>${esc(p.step.do)}</div></td><td class="e">${whereCell(p.step)}</td><td class="s">${sayCell(p.step.say)}${fitLine(p.step)}</td></tr>`;
  const ifRow = (x) => `<tr class="if"><td class="k">±</td><td colspan="3"><b>Kui aega jääb:</b> ${esc(x.more)}<br><b>Kui aega ei jätku:</b> ${esc(x.less)}</td></tr>`;
  const askLine = (s) => (s.ask ? `<div class="ask"><b>Просьба каждого:</b> <span lang="et">${esc(s.ask[0])}</span> — ${esc(s.ask[1])}</div>` : '');
  const buf = (kind, label) => { const p = seg(kind)[0]; const s = p.step; return `<tr class="${kind === 'snack' ? 'snack' : 'buf'}"><td class="k">${p.from}–${p.to}<small>${p.min} min</small></td><td class="w"><span class="nm">${label}</span><div>${esc(s.do)}</div>${askLine(s)}</td><td class="e">${s.screen ? `ekraan ${s.screen}` : '—'}</td><td class="s">${sayCell(s.say)}</td></tr>`; };
  const TH = '<colgroup><col class="k"><col class="w"><col class="e"><col class="s"></colgroup><tr><th>Kell · мин</th><th>Что делаем (как стоят дети)</th><th>Экран · лист</th><th>Говорим: ET — RU</th></tr>';
  const head = (side) => `<div class="top"><div><div class="badge">Õpetaja leht · ${esc(program.group)} · ${esc(lesson.id)} · детям не раздавать</div><h1>${esc(lesson.title)} <span>· ${esc(lesson.ru)}</span></h1></div><div class="meta">${esc(lesson.date)} · ${esc(lesson.form)}<br>сторона ${side} из 2</div></div>`;
  const tl = (now) => `<div class="tl">${[['arrival', 'Tulek', ''], ['part1', '1. osa', 'p'], ['snack', 'Söögipaus', 's'], ['part2', '2. osa', 'p'], ['goodbye', 'Head aega', '']].map(([k, label, cls]) => { const s = seg(k); const min = s.reduce((n, x) => n + x.min, 0); return `<div class="${cls}${now.includes(k) ? ' now' : ''}" style="flex:${Math.max(min, 21)}"><b>${label}</b>${span(k)} · ${min} min</div>`; }).join('')}</div>`;
  const goals = program.young
    ? `<p><b>5–6 лет:</b> ${esc(lesson.targets.young.replace(/^5–6 лет — /, ''))}</p><p><b>7–8 лет:</b> ${esc(lesson.targets.old.replace(/^7–8 лет — /, ''))}</p>`
    : `<p>${esc(lesson.can)}</p>`;
  const p = lesson.prepare;
  const page1 = `<section class="page t">${head(1)}${tl(['arrival', 'part1'])}
  <div class="mg">
    <div class="bx"><h3>${program.young ? 'Две цели' : 'Цель: ребёнок скажет'}</h3>${goals}<p><b>Начало:</b> ${esc(lesson.opening)}.</p><p><b>Новые (${lesson.newWords.length}):</b> ${esc(lesson.newWords.join(', '))} · <b>на слух:</b> ${esc(lesson.hearOnly.join(', '))}</p></div>
    <div class="bx"><h3>Перед занятием</h3><p><b>Из коробки:</b> ${esc(p.box)}</p><p><b>Сделать:</b> ${esc(p.make)}</p><p><b>Печать:</b> ${esc(p.print)}</p><p><b>Экран:</b> ${esc(p.screen)}</p><div class="lines"><b style="font-size:7.3pt;color:#1d4fa8">ДЕТИ НЕДЕЛИ</b><i></i><i></i><i></i></div></div>
  </div>
  <table class="run">${TH}
    ${buf('arrival', 'Saabumine · дети приходят')}
    <tr class="part"><td colspan="4">1. osa · ${span('part1')} · 45 min</td></tr>
    ${seg('part1').map(row).join('')}
    ${ifRow(lesson.if1)}
  </table>
  <div class="tfoot" style="margin-top:auto"><span>KeeleSepp lastele · räägime! · ${esc(lesson.id)}</span><span>10:00–12:00 = 5 + 45 + 20 + 45 + 5 = 120 мин · дальше: söögipaus → сторона 2</span></div>
</section>`;
  const page2 = `<section class="page t">${head(2)}${tl(['snack', 'part2', 'goodbye'])}
  <table class="run">${TH}
    ${buf('snack', 'Söögipaus · только по-эстонски')}
    <tr class="part"><td colspan="4">2. osa · ${span('part2')} · 45 min</td></tr>
    ${seg('part2').map(row).join('')}
    ${ifRow(lesson.if2)}
    ${buf('goodbye', 'Head aega · родители забирают')}
  </table>
  <div class="ft">
    <div class="bx"><h3>Если не идёт</h3>${esc(lesson.stuck)}</div>
    <div class="bx"><h3>Домой</h3>${esc(lesson.home)} Уголок «Kodus räägi» — на листе ребёнка.</div>
    <div class="bx"><h3>После занятия · 3 мин</h3>Дети недели: 1 понимает · 2 отвечает с опорой · 3 говорит сам + одна фраза ребёнка дословно.<div class="lines"><i></i></div><div class="lines"><i></i></div></div>
  </div>
  <div class="tfoot"><span>KeeleSepp lastele · räägime! · ${esc(lesson.id)}</span><span>Astra 20.12 · правки внесены</span></div>
</section>`;
  return page1 + page2 + lesson.kit.map((k) => kitPage(program, lesson, k)).join('');
}

function kitPage(program, lesson, k) {
  const body = k.ab
    ? `<div class="ab">${['A', 'B'].map((side) => { const [who, plan] = k.ab[side]; const days = k.ab.days; return `<div><h2>${side} · Sina oled ${esc(who)}</h2><div style="font-size:10pt;margin-bottom:2mm">Ära näita oma kaarti! Paariline küsib: <b>„Mis tunnid sul esmaspäeval on?”</b> — vasta kaardi järgi.</div><table><tr><th></th><th>1. tund</th><th>2. tund</th><th>3. tund</th></tr>${days.map((d, i) => `<tr><th>${esc(d)}</th>${plan[i].map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table><div style="font-size:10pt">Paarilise tunnid kirjuta oma lehele (ülesanne 3). Lõpus: <b>„Mis tunnid on teil mõlemal esmaspäeval?”</b></div></div>`; }).join('')}</div>`
    : `<div class="cards" style="grid-template-columns: repeat(${k.cols}, 1fr)">${k.cards.map((c) => `<div style="position:relative">${c.set ? `<b style="position:absolute;top:2mm;left:3mm;font-size:11pt;color:#1d4fa8">${esc(c.set)}</b>` : ''}<img src="${src(c.img)}" alt=""><span>${esc(c.say)}</span></div>`).join('')}</div>`;
  return `<section class="page kit"><div><div style="font-size:8pt;font-weight:700;color:#1d4fa8;letter-spacing:.5pt;text-transform:uppercase">Komplekt · ${esc(program.group)} · ${esc(lesson.id)} · ${esc(lesson.date)}</div><h1>${esc(k.title)}</h1><div class="how">${esc(k.how)}</div></div>${body}</section>`;
}

// ───────────── screen pages (16:9) ─────────────
const SCREEN_CSS = `${BASE}
@page { size: 297mm 167mm; margin: 0; }
.scr { width: 297mm; height: 167mm; padding: 7mm 10mm 8mm; display: flex; flex-direction: column; gap: 4mm; }
.scr .hd { display: flex; justify-content: space-between; align-items: baseline; font-size: 9pt; color: #777; }
.scr .hd b { color: #1d4fa8; font-size: 10pt; }
.scr h1 { margin: 0; font-size: 34pt; line-height: 1; }
.scr .body { flex: 1; min-height: 0; position: relative; display: flex; }
.sf { flex: 1; display: grid; gap: 5mm; }
.sf .c { border: 0.7mm solid #1E1E1E; border-radius: 5mm; padding: 3mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2mm; min-height: 0; }
.sf .c .im { flex: 1; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.sf .c .im img { max-height: 100%; max-width: 100%; }
.sf .c .im .ph { width: 100%; height: 100%; }
.sf .c .say { font-size: 30pt; line-height: 1.05; font-weight: 700; text-align: center; }
.sf .c .sub { font-size: 16pt; color: #1d4fa8; }
.sf .c .price { display: flex; gap: 2mm; } .sf .c .price i { width: 7mm; height: 7mm; border-radius: 50%; background: #5B93EE; border: 0.5mm solid #1E1E1E; }
.sh { flex: 1; position: relative; border-radius: 6mm; background: #fff; border: 0.6mm solid #1E1E1E; }
.sh img { position: absolute; left: 14mm; bottom: 4mm; height: 92%; }
.ss { flex: 1; position: relative; } .ss .ph { position: absolute; inset: 0; } .ss .ph .line { font-size: 12pt; max-width: 70%; }
.sq { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; align-content: center; }
.sq div { background: #E4EEFF; border: 0.5mm solid #1E1E1E; border-radius: 5mm; padding: 6mm 8mm; font-size: 32pt; font-weight: 700; }
.sq .ans { grid-column: span 2; background: #fff !important; font-weight: 400 !important; font-size: 22pt !important; }
.sp { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6mm; padding-left: 10mm; }
.sp .r { display: flex; align-items: center; gap: 7mm; font-size: 38pt; font-weight: 700; }
.sp .ic { width: 22mm; height: 22mm; border-radius: 50%; background: #E4EEFF; border: 0.6mm solid #1E1E1E; display: flex; align-items: center; justify-content: center; font-size: 20pt; position: relative; flex: none; }
.sp .ic img { width: 17mm; }
.sp .ic.x:after { content: ""; position: absolute; left: 1mm; right: 1mm; top: 50%; border-top: 1mm solid #1E1E1E; transform: rotate(-35deg); }
.sd { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4mm; font-size: 30pt; padding-left: 8mm; }
.sd div { display: flex; gap: 5mm; } .sd b { width: 12mm; color: #1d4fa8; flex: none; }
.sdb { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; } .sdb .sd { font-size: 26pt; padding-left: 0; border: 0.6mm solid #1E1E1E; border-radius: 5mm; padding: 4mm 5mm; justify-content: flex-start; gap: 3mm; }
.sdb .bl { background: #1E1E1E; color: #fff; border-radius: 3mm; padding: 1mm 4mm; font-weight: 700; align-self: flex-start; font-size: 18pt; }
.st { flex: 1; display: flex; align-items: center; justify-content: center; }
.st table { border-collapse: collapse; font-size: 28pt; } .st td, .st th { border: 0.5mm solid #1E1E1E; padding: 2.5mm 10mm; } .st th { background: #E4EEFF; }
.sw { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; align-content: center; }
.sw div { border: 0.5mm solid #1E1E1E; border-radius: 8mm; padding: 7mm 3mm; text-align: center; font-size: 25pt; font-weight: 700; background: #F3F7FF; }
`;

function screenPage(program, lesson, s, idx) {
  const plan = clockPlan(lesson).filter((p) => p.step && (p.step.screen === s.id));
  const when = plan.map((p) => `${p.from} ${p.step.name || ''}`.trim()).join(' · ');
  const n = s.items?.length || 0;
  let body = '';
  if (s.kind === 'hero') body = `<div class="sh"><img src="${src(s.img)}" alt="">${bubble({ text: s.bubbles[0] }, 'top: 16mm; left: 120mm; font-size: 40pt;')}</div>`;
  if (s.kind === 'scene') body = `<div class="ss">${placeholder(s.ph)}${bubble({ text: s.bubbles[0] }, 'top: 6mm; left: 8mm; font-size: 26pt;')}${bubble({ text: s.bubbles[1], right: true }, 'top: 6mm; right: 8mm; font-size: 26pt;')}</div>`;
  if (s.kind === 'frames' || s.kind === 'shop') {
    const cols = n <= 4 ? n : 3;
    body = `<div class="sf" style="grid-template-columns: repeat(${cols}, 1fr); grid-template-rows: repeat(${Math.ceil(n / cols)}, 1fr)">${s.items.map((it) => `<div class="c"><div class="im">${it.ph ? placeholder(it.ph, { short: true }) : `<img src="${src(it.img)}" alt="">`}</div><div class="say">${esc(it.say)}</div>${it.sub ? `<div class="sub">${esc(it.sub)}</div>` : ''}${it.price ? `<div class="price">${'<i></i>'.repeat(it.price)}</div>` : ''}</div>`).join('')}</div>`;
  }
  if (s.kind === 'questions') body = `<div class="sq">${s.items.map((q) => `<div>${esc(q)}</div>`).join('')}${s.answers ? `<div class="ans">${s.answers.map(esc).join('<br>')}</div>` : ''}</div>`;
  if (s.kind === 'plan') body = `<div class="sp">${s.items.map((r) => `<div class="r"><div class="ic${r.cross ? ' x' : ''}">${r.img ? `<img src="${src(r.img)}" alt="">` : (r.n || '→')}</div>${esc(r.text)}</div>`).join('')}</div>`;
  if (s.kind === 'dialog' && s.branches) body = `<div class="sdb">${s.branches.map((br, i) => `<div class="sd"><div class="bl">${i + 1} · ${esc(br.label)}</div>${br.lines.map(([w, t]) => `<div><b>${w}</b>${esc(t)}</div>`).join('')}</div>`).join('')}</div>`;
  else if (s.kind === 'dialog') body = `<div class="sd">${s.lines.map(([w, t]) => `<div><b>${w}</b>${esc(t)}</div>`).join('')}</div>`;
  if (s.kind === 'table') body = `<div class="st"><table><tr>${s.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${s.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (s.kind === 'words') body = `<div class="sw" style="grid-template-columns: repeat(${s.numbered ? 3 : 4}, 1fr)">${s.items.map((w, i) => `<div>${s.numbered ? `<b style="color:#5B93EE;margin-right:4mm">${i + 1}</b>` : ''}${esc(w)}</div>`).join('')}</div>`;
  return `<section class="page scr"><div class="hd"><span><b>Ekraan ${esc(s.id)}</b> · ${esc(program.group)} · ${esc(lesson.date)} · ${esc(lesson.title)}</span><span>KeeleSepp lastele</span></div><h1>${esc(s.title)}</h1><div class="body">${body}</div></section>`;
}

const doc = (title, css, body) => `<!doctype html><html lang="et"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}</style></head><body>${body}</body></html>`;

// ───────────── render ─────────────
const pwPath = process.env.PLAYWRIGHT || [path.join(REPO, 'e2e/node_modules/playwright/index.mjs'), '/Users/pavel/keelesepp-release/e2e/node_modules/playwright/index.mjs'].find(existsSync);
if (!pwPath) { console.error('Playwright not found (PLAYWRIGHT=<path to playwright/index.mjs>)'); process.exit(2); }
const { chromium } = await import(pathToFileURL(pwPath).href);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pageOf = await browser.newPage({ deviceScaleFactor: 1.6 });

async function render(name, html, { landscape = false } = {}) {
  const file = path.join(out, `${name}.html`);
  writeFileSync(file, html);
  await pageOf.setViewportSize(landscape ? { width: 1180, height: 700 } : { width: 860, height: 1200 });
  await pageOf.goto(pathToFileURL(file).href);
  await pageOf.waitForLoadState('networkidle');
  // overflow check: no section may be taller than its page
  const over = await pageOf.$$eval('.page', (els) => els.map((el, i) => (el.scrollHeight > el.clientHeight + 2 ? i + 1 : 0)).filter(Boolean));
  if (over.length) console.warn(`  ! ${name}: content overflows page ${over.join(', ')}`);
  await pageOf.pdf({ path: path.join(out, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  const pages = await pageOf.$$('.page');
  for (let i = 0; i < pages.length; i += 1) await pages[i].screenshot({ path: path.join(out, `${name}${pages.length > 1 ? `-p${i + 1}` : ''}.png`) });
  return pages.length;
}

const all = [];
for (const program of SPEAKING_PROGRAMS) {
  for (const lesson of program.lessons) {
    if (only && lesson.id !== only) continue;
    const child = doc(`${lesson.id} · laps`, CHILD_CSS, childPage(program, lesson));
    const teacher = doc(`${lesson.id} · õpetaja`, TEACHER_CSS, teacherPages(program, lesson));
    const screen = doc(`${lesson.id} · ekraan`, SCREEN_CSS, lesson.screens.map((s, i) => screenPage(program, lesson, s, i)).join(''));
    const n = [await render(`${lesson.id}-laps`, child), await render(`${lesson.id}-opetaja`, teacher), await render(`${lesson.id}-ekraan`, screen, { landscape: true })];
    console.log(`${lesson.id} ${lesson.date} ${lesson.title}: laps ${n[0]} · õpetaja ${n[1]} · ekraan ${n[2]} lk`);
    all.push({ program, lesson });
    if (printDir) {
      mkdirSync(printDir, { recursive: true });
      const base = `${lesson.iso}-${program.short}`;
      copyFileSync(path.join(out, `${lesson.id}-laps.pdf`), path.join(printDir, `${base}-PRINDI-igale-lapsele.pdf`));
      copyFileSync(path.join(out, `${lesson.id}-opetaja.pdf`), path.join(printDir, `${base}-OPETAJA.pdf`));
      copyFileSync(path.join(out, `${lesson.id}-ekraan.pdf`), path.join(printDir, `${base}-EKRAANIL.pdf`));
    }
  }
}

// one file for the owner's phone: by date, A then B; teacher sheet, child page, screen pages (named @page for 16:9)
if (!only) {
  all.sort((a, b) => a.lesson.iso.localeCompare(b.lesson.iso) || (a.program.young ? -1 : 1));
  const css = `${CHILD_CSS.replace('@page { size: A4; margin: 0; }', '')}\n${TEACHER_CSS.replace(/@page[^}]*}/, '')}\n${SCREEN_CSS.replace(/@page[^}]*}/, '')}
@page { size: A4; margin: 0; } @page wide { size: 297mm 167mm; margin: 0; } .scr { page: wide; }
.cover { width: 210mm; height: 297mm; padding: 20mm; display: flex; flex-direction: column; gap: 6mm; }
.cover h1 { font-size: 26pt; margin: 0; } .cover table { border-collapse: collapse; font-size: 10.5pt; } .cover td { border-bottom: 0.3mm solid #ccc; padding: 2mm; vertical-align: top; }`;
  const rows = all.map(({ program, lesson }) => { const p = clockPlan(lesson); return `<tr><td><b>${esc(lesson.date)}</b><br>${esc(program.group)}</td><td><b>${esc(lesson.title)}</b> · ${esc(lesson.form)}<br>Начало: ${esc(lesson.opening)}</td><td>${p[0].from} saabumine · ${p[1].from} 1. osa · ${p.find((x) => x.kind === 'snack').from} söögipaus · ${p.find((x) => x.kind === 'part2').from} 2. osa · ${p.at(-1).from} head aega</td></tr>`; }).join('');
  const cover = `<section class="page cover"><div style="color:#1d4fa8;font-weight:700;letter-spacing:.6pt;text-transform:uppercase;font-size:9pt">KeeleSepp lastele · räägime!</div><h1>Jaanuar 2027 · 6 tundi</h1><div>Каждое воскресенье 10:00–12:00 = 5 + 45 + 20 + 45 + 5 мин. Порядок в файле: лист учителя (2 стр.) → лист ребёнка → экран → комплект.</div><table>${rows}</table><div style="font-size:9pt;color:#555">Pildid: 2 сцены и 2 кадра Kriksu — заглушки «Pilt tuleb» (брифы: docs/review/kids-program/picture-briefs-jan.md). Остальное — готовые картинки kids-art.</div></section>`;
  const body = cover + all.map(({ program, lesson }) => teacherPages(program, lesson).replace(/<section class="page kit">[\s\S]*?<\/section>/g, '') + childPage(program, lesson) + lesson.screens.map((s, i) => screenPage(program, lesson, s, i)).join('') + lesson.kit.map((k) => kitPage(program, lesson, k)).join('')).join('');
  const file = path.join(out, 'KOIK-6-tundi.html');
  writeFileSync(file, doc('KeeleSepp lastele · jaanuar 2027', css, body));
  await pageOf.goto(pathToFileURL(file).href);
  await pageOf.waitForLoadState('networkidle');
  await pageOf.pdf({ path: path.join(out, 'KOIK-6-tundi.pdf'), preferCSSPageSize: true, printBackground: true });
  if (printDir) copyFileSync(path.join(out, 'KOIK-6-tundi.pdf'), path.join(printDir, 'KOIK-6-tundi.pdf'));
  console.log('KOIK-6-tundi.pdf');
}
await browser.close();
