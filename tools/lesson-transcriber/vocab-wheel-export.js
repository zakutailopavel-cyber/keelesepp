#!/usr/bin/env node
'use strict';
// Owner's check of the vocabulary wheel (docs/VOCAB_WHEEL.md „Check on one learner”): for ONE learner and a period,
// every word he said himself with its sector, level, the lessons and the time in each lesson (▶ minute:second), the
// unsure ones apart, and the intents („wanted to say, could not”) with their lesson and time. The owner compares it with
// what he remembers of the lessons. Reads production only; writes one local Markdown file OUTSIDE the repository
// (it holds the learner's sentences):
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json PROFILE_PYTHON=~/KeeleSeppTranscriber/venv/bin/python \
//     [INTENT_BANK=/path/intents.json] node vocab-wheel-export.js --student <id> --from 2026-11-01 --to 2026-12-18 [--out <dir>]
// Default --out: ~/KeeleSeppTranscriber/vocab-wheel-export/
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lessonsByStudent, learnerInput, loadLessonWords, runPython } = require('./vocab-wheel');

const SECTOR = { ISIK: 'Mina ja isikuandmed', SUHE: 'Pere ja suhted', KODU: 'Maja ja kodu', YMB: 'Ümbrus ja kohad', PAEV: 'Igapäevaelu',
  VABA: 'Vaba aeg ja kultuur', REIS: 'Reisimine', TERV: 'Tervis ja keha', HARI: 'Haridus ja keel', OST: 'Ostud ja raha', TEEN: 'Teenused',
  TOIT: 'Söök ja jook', ILM: 'Ilm ja loodus', TOO: 'Töö ja ühiskond' };
const mmss = (ms) => { const s = Math.max(0, Math.round((Number(ms) || 0) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// the Markdown report (pure, tested): lessons, per sector the words with lessons and times, unsure, intents
function exportMarkdown({ studentId, from, to, lessons, wheel }) {
  const out = [`# Sõnavararatas — kontroll`, '', `Õpilane: \`${studentId}\` · ${from} … ${to} · ${lessons.length} tundi · loodud ${new Date().toISOString().slice(0, 16)}`, '',
    'Aktiivne sõna = öeldud ise vähemalt 2 eri tunnis. ▶ = minut:sekund tunni salvestises. „ebakindel” = tuvastus ei olnud kindel (ei loeta).', '',
    '## Tunnid', '', ...lessons.map((l, i) => `${i + 1}. ${l.date} · \`${l.id}\``), ''];
  const c = wheel.coverage || {};
  out.push(`Kokku ${c.lemmas || 0} eri sõna, aktiivseid ${c.active || 0}; teemaga ${c.lemmasSectored || 0} (aktiivseid ${c.activeSectored || 0}).`, '');
  const bySector = {};
  for (const w of wheel.detail || []) (bySector[w.s || ''] ||= []).push(w);
  for (const key of [...Object.keys(SECTOR), '']) {
    const list = (bySector[key] || []).filter((w) => w.occ.length);
    if (!list.length) continue;
    out.push(`## ${key ? SECTOR[key] : 'Üldsõnad (teemata)'} — ${list.length}`, '');
    list.sort((a, b) => b.occ.length - a.occ.length || a.w.localeCompare(b.w));
    for (const w of list) {
      const sure = w.occ.filter((o) => !o.unsure);
      const places = w.occ.map((o) => `${o.date} ▶ ${mmss(o.ms)}${o.unsure ? ' (ebakindel)' : ''}`).join('; ');
      out.push(`- **${w.w}** · ${w.l}${w.active ? ` · aktiivne alates ${w.active}` : ''} · ${new Set(sure.map((o) => o.lesson)).size} tundi — ${places}`);
      if (key) out.push(`  - „${w.occ[0].text}”`);
    }
    out.push('');
  }
  out.push(`## Kontrolli: tahtis öelda, ei leidnud sõna? (pole kinnitatud) — ${(wheel.intents || []).length}`, '');
  for (const it of wheel.intents || []) {
    out.push(`- ${it.date}${Number.isFinite(it.t) ? ` ▶ ${mmss(it.t * 1000)}` : ''}${it.lesson ? ` \`${it.lesson}\`` : ''} · ${it.s ? SECTOR[it.s] : 'teemata'} · „${it.ru}” → ${it.et || '—'}${it.conf ? ` (${it.conf})` : ''}`);
  }
  return `${out.join('\n')}\n`;
}

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { student: get('--student') || '', from: get('--from') || '', to: get('--to') || new Date().toISOString().slice(0, 10),
    out: get('--out') || path.join(os.homedir(), 'KeeleSeppTranscriber', 'vocab-wheel-export') };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.student || !/^\d{4}-\d{2}-\d{2}$/.test(args.from)) throw new Error('--student <id> --from YYYY-MM-DD [--to YYYY-MM-DD] on vajalikud');
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.applicationDefault() });
  const db = admin.firestore();
  const recs = (await lessonsByStudent(db, args.from, args.to, args.student)).get(args.student) || [];
  if (!recs.length) { console.log('no analysed lessons in the period'); return; }
  const bank = process.env.INTENT_BANK && fs.existsSync(process.env.INTENT_BANK) ? JSON.parse(fs.readFileSync(process.env.INTENT_BANK, 'utf8')) : [];
  const input = await learnerInput(db, args.student, recs, { to: args.to, from: args.from, bank, lessonWords: loadLessonWords(), detail: true });
  const wheel = JSON.parse(await runPython(process.env.PROFILE_PYTHON || 'python3', JSON.stringify(input))).wheel;
  fs.mkdirSync(args.out, { recursive: true });
  const file = path.join(args.out, `${args.student.slice(0, 8)}-${args.from}-${args.to}.md`);
  fs.writeFileSync(file, exportMarkdown({ studentId: args.student, from: args.from, to: args.to, lessons: input.lessons, wheel }));
  console.log(file);
}

if (require.main === module) main().catch((err) => { console.error(err.message || err); process.exit(1); });

module.exports = { exportMarkdown, parseArgs };
