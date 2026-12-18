#!/usr/bin/env node
'use strict';
// Intent bank, nightly top-up (owner OK 2026-12-18, docs/INTENT_BANK.md „Markersõnad”, docs/VOCAB_WHEEL.md §9):
// the learner's lines with a marker („как будет…”, „как сказать…”, „забыл…”, „kuidas öelda…”) in the finished
// Estonian lessons become intent records { id, intent_ru, et_teacher, et_model, … } in a LOCAL JSON file — the same
// file the vocabulary wheel reads (INTENT_BANK). Production is only READ (lessonRecordings, students.level); nothing is
// written to Firestore. Old records (the hand-made ones and the teacher's decisions) are never changed: new lessons only
// ADD records; a record already there (same lesson, ±10 s) is skipped, so a second run adds nothing.
//
//   dry run (default):  node intent-bank-extract.js --bank ~/KeeleSeppTranscriber/intent-bank.json [--days 14]
//   write:              … --write                (a backup <bank>.bak-<stamp> first; the last 14 backups are kept)
//   check vs the bank:  … --eval --days 30 [--until 2026-12-17] --no-model   (precision / recall of the marker search)
//   --implicit: also the implicit ones (a Russian answer to an Estonian question; precision 21 %, off by default).
//   --no-model: et_model stays null (no local gemma4 call). Ollama: OLLAMA_URL (default http://127.0.0.1:11434),
//   INTENT_MODEL (default gemma4:26b-a4b). A model that does not answer → et_model null, the record is kept.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DAY_MS = 24 * 60 * 60 * 1000;
const ANSWER_MS = 20000;      // the teacher's Estonian answer: within 20 s after the learner's line
const MERGE_MS = 12000;       // candidates of one place (≤ 12 s) are one intent
const MATCH_S = 10;           // „the same record”: same lesson, |t − t'| ≤ 10 s
const IMPLICIT_Q_MS = 15000;  // implicit: a Russian answer ≤ 15 s after the teacher's Estonian question
const MAX_MODEL_CALLS = 120;  // per run (a night's new lessons give far fewer)
const MODEL_BUDGET_MS = 20 * 60 * 1000;   // the wheel waits for this script: after 20 min the rest keep et_model null
const KEEP_BACKUPS = 14;

const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(/[\s,.!?…:;«»"()]+/).filter(Boolean);
const cyr = (s) => /[а-я]/i.test(String(s || ''));

// ── markers (docs/INTENT_BANK.md „Markersõnad”) ──
// group 1: a direct question „how to say”; group 2: forgetting or looking for a word. `need: receptive` = „what does
// X mean” (understanding, not „I want to say”).
const NW = '(?![а-яa-zõäöü])';   // a word ends here (\b does not work for Cyrillic in JS)
const SAY = 'сказать|будет|называ|по[- ]?эстон|на\\s+эстон|слово';
const MARKERS = [
  { g: 1, re: new RegExp(`как\\s+(?:же\\s+)?(?:это\\s+)?будет${NW}`) },
  { g: 1, re: new RegExp(`как\\s+(?:это\\s+|бы\\s+|мне\\s+)?(?:сказать|говорится|сказали)${NW}`) },
  { g: 1, re: /как\s+это\s*(?:по[- ]?эстон|на\s+эстон|(?:\.{2,3}|…|,)(?!\s*\?))/ },
  { g: 1, re: new RegExp(`как\\s+(?:правильно|называется)${NW}`) },
  { g: 1, re: /kuidas\s+(?:seda\s+)?(?:öelda|ütelda|on\s+eesti\s+keeles)/ },
  { g: 1, re: /mis\s+(?:see\s+)?(?:on\s+)?eesti\s+keeles/ },
  { g: 2, re: new RegExp(`забыл[аи]?${NW}[^.?!]{0,12}(?:как${NW}|${SAY})|(?:как${NW}|${SAY})[^.?!]{0,12}забыл[аи]?${NW}`) },
  { g: 2, re: new RegExp(`не\\s+(?:знаю|помню),?\\s+как${NW}[^.?!]{0,16}(?:${SAY})`) },
  { g: 2, re: /^(?:\S+\s+){0,2}(?:ma\s+ei\s+mäleta|ma\s+unustasin|ma\s+ei\s+tea,?\s+kuidas)(?:\s+\S+){0,3}$/ },
  // receptive („what does X mean”): kept in the file as `need: receptive, keep: false` — understanding, not „I want to
  // say”, so the wheel does not show it (docs/INTENT_BANK.md „Välistused”)
  { g: 1, re: new RegExp(`(?:что\\s+(?:значит|означает|такое)|как\\s+переводится)${NW}`), need: 'receptive' },
  { g: 1, re: /mis\s+(?:see\s+)?(?:sõna\s+)?tähendab|mis\s+sõna\s+see/, need: 'receptive' },
];
// off-topic, logistics, technique, money, time; the learner reading or repeating is checked by the line's language
const EXCLUDE = /на\s+русском|по[- ]русски|не\s+слышно|плохо\s+слыш|повтори|микрофон|камер|интернет|звук|связь|телефон|зарядк|оплат|деньг|заплат|счет\b|расписан|перенес|во\s+сколько|домашк|домашн\w+\s+задан|zoom|ссылк/;
// a word left over at the start/end of the wanted phrase
// (\b does not work for Cyrillic in JS: until 18.12 these fillers were never stripped — NW ends the word instead)
const FILLER = new RegExp(`^(?:ну|а|и|вот|типа|это|как|там|же|просто|короче|значит|по[- ]эстонски|на\\s+эстонском|ээ+|эм+|мм+|кстати|да|нет|я|мне|как\\s+бы|допустим)${NW}[\\s,.…-]*`);
// a tail that is not the wanted phrase: „… или”, „… можно так сказать”, „… или как сказать”, „… как бы”
const TAIL = new RegExp(`(?:[\\s,.…-]*(?:или(?:\\s+как(?:\\s+(?:это\\s+)?(?:сказать|будет))?)?|можно\\s+так\\s+сказать|как\\s+бы|типа|ну|просто|да))+$`);

function markerOf(text) {
  const t = norm(text);
  if (!t || EXCLUDE.test(t)) return null;
  for (const m of MARKERS) {
    const hit = m.re.exec(t);
    if (hit) return { group: m.g, need: m.need || 'productive', marker: hit[0], at: hit.index, end: hit.index + hit[0].length };
  }
  return null;
}

function stripFillers(s) {
  let t = norm(s).replace(/^[\s,.…?!:;-]+|[\s,.…?!:;-]+$/g, '');
  for (let i = 0; i < 6; i += 1) { const n = t.replace(FILLER, ''); if (n === t) break; t = n; }
  t = t.replace(/[\s,.…?!:;»«"-]+$/g, '').replace(/\s*,?\s*(?:я\s+)?(?:забыл[аи]?|не\s+знаю|не\s+помню)$/, '').trim();
  for (let i = 0; i < 4; i += 1) { const n = t.replace(TAIL, '').replace(/[\s,.…?!:;»«"-]+$/g, '').trim(); if (n === t) break; t = n; }
  return t;
}

// what the learner wanted to say: the words after the marker; when there are none, the words before it (up to 8),
// then the learner's own Russian line just before (≤ 10 s) or after (≤ 8 s)
function intentText(line, hit, before, after) {
  const t = norm(line.text);
  let s = stripFillers(t.slice(hit.end));
  if (words(s).length >= 1 && cyr(s) === cyr(hit.marker)) return s.slice(0, 120);
  if (words(s).length >= 1 && !cyr(hit.marker)) return s.slice(0, 120);
  s = stripFillers(words(t.slice(0, hit.at)).slice(-8).join(' '));
  if (words(s).length >= 1) return s.slice(0, 120);
  for (const l of [before, after]) {
    if (l && cyr(l.text)) { s = stripFillers(l.text); if (words(s).length >= 1) return s.slice(0, 120); }
  }
  return '';
}

const isQuestion = (t) => /\?\s*$/.test(t) || /^(?:kas|mis|miks|kuidas|kus|kuhu|kust|millal|kes|kelle|mitu|mida|milline|kumb)\b/i.test(String(t || '').trim());
const isEt = (l) => l && (l.lang ? l.lang === 'et' : !cyr(l.text));
const isRu = (l) => l && (l.lang ? l.lang === 'ru' : cyr(l.text));

// the teacher's first Estonian line within 20 s after the learner's line (a short answer, not a long explanation)
function teacherAnswer(lines, i) {
  const from = lines[i].startMs;
  for (let j = i + 1; j < lines.length && lines[j].startMs - from <= ANSWER_MS; j += 1) {
    const l = lines[j];
    if (l.speaker === 'teacher' && isEt(l) && words(l.text).length >= 1 && words(l.text).length <= 12) return String(l.text).trim().slice(0, 120);
  }
  return null;
}

// implicit (confidence low): a Russian answer of ≥ 3 words ≤ 15 s after the teacher's Estonian question, in an
// Estonian stretch (≥ 25 % Estonian words in ±30 s), longer than 1 s (shorter pieces are ASR noise)
function implicitAt(lines, i) {
  const l = lines[i];
  if (!isRu(l) || words(l.text).length < 3 || (l.endMs - l.startMs) < 1000 || EXCLUDE.test(norm(l.text))) return false;
  let q = false;
  for (let j = i - 1; j >= 0 && l.startMs - lines[j].startMs <= IMPLICIT_Q_MS; j -= 1) {
    if (lines[j].speaker === 'teacher') { q = isEt(lines[j]) && isQuestion(lines[j].text); break; }
  }
  if (!q) return false;
  let et = 0; let all = 0;
  for (const x of lines) {
    if (Math.abs(x.startMs - l.startMs) > 30000) continue;
    const n = words(x.text).length; all += n; if (isEt(x)) et += n;
  }
  return all > 0 && et / all >= 0.25;
}

const intentId = (rec, t) => `A${crypto.createHash('sha1').update(`${rec}|${t}`).digest('hex').slice(0, 10)}`;
const lowLevel = (level) => /^A[12]/i.test(String(level || ''));

// one lesson → intent candidates (no model). rec: { id, studentId, startedAt, transcript }; opts: { level, implicit }
function extractFromLesson(rec, { level = '', implicit = true } = {}) {
  const lines = (Array.isArray(rec.transcript) ? rec.transcript : []).filter((l) => l && typeof l.text === 'string' && Number.isFinite(l.startMs));
  const date = String(rec.startedAt || '').slice(0, 10);
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i];
    if (l.speaker !== 'student') continue;
    const hit = markerOf(l.text);
    const imp = !hit && implicit && implicitAt(lines, i);
    if (!hit && !imp) continue;
    const prevMine = lines.slice(0, i).reverse().find((x) => x.speaker === 'student' && l.startMs - x.startMs <= 10000);
    const nextMine = lines.slice(i + 1).find((x) => x.speaker === 'student' && x.startMs - l.startMs <= 8000);
    const intent = hit ? intentText(l, hit, prevMine, nextMine) : stripFillers(l.text).slice(0, 120);
    const etTeacher = teacherAnswer(lines, i);
    // what was said just before (≤ 20 s, both speakers): the model reads the meaning from it when the line itself is
    // only „как это сказать?” (kept in the local file, staff-only like the rest of the bank)
    const ctx = lines.slice(Math.max(0, i - 3), i).filter((x) => l.startMs - x.startMs <= 20000)
      .map((x) => `${x.speaker === 'teacher' ? 'T' : 'S'}: ${String(x.text).trim()}`).join(' | ').slice(-300);
    const t = Math.floor(l.startMs / 1000);
    const last = out[out.length - 1];
    if (last && (t - last.t) * 1000 <= MERGE_MS) {   // one place: keep the first, fill what it lacks
      last.raw = `${last.raw} / ${String(l.text).trim()}`.slice(0, 240);
      if (!last.intent_ru && intent) last.intent_ru = intent;
      if (!last.et_teacher && etTeacher) last.et_teacher = etTeacher;
      if (hit && (last.kind === 'implicit' || (last.need === 'receptive' && hit.need === 'productive'))) {
        Object.assign(last, { kind: 'explicit', need: hit.need, keep: hit.need !== 'receptive', marker: hit.marker });
      }
      continue;
    }
    let confidence = 'low';
    if (hit) confidence = hit.group === 1 && etTeacher ? 'high' : 'medium';
    if (confidence === 'high' && lowLevel(level)) confidence = 'medium';
    if (hit && !intent) confidence = 'low';
    out.push({ id: intentId(rec.id, t), keep: !hit || hit.need !== 'receptive', need: hit ? hit.need : 'productive', intent_ru: intent, function: null, construction: null,
      type: null, et_teacher: etTeacher, et_model: null, cefr: null, vs_level: null, confidence, sid: rec.studentId || '', level: level || null,
      date, kind: hit ? 'explicit' : 'implicit', marker: hit ? hit.marker : null, raw: String(l.text).trim().slice(0, 240), ctx, rec: rec.id, t,
      source: 'auto' });
  }
  return out;
}

// is the candidate already in the bank? (same lesson, ±10 s, or the same id)
function inBank(bank, c) {
  return bank.some((b) => b && (b.id === c.id || (b.rec === c.rec && Number.isFinite(b.t) && Math.abs(b.t - c.t) <= MATCH_S)));
}

// only ADD: the old records stay exactly as they are (hand-made, the teacher's decisions), new ones go to the end
function mergeBank(bank, candidates) {
  const out = Array.isArray(bank) ? bank.slice() : [];
  const added = [];
  for (const c of candidates) { if (!inBank(out, c)) { out.push(c); added.push(c); } }
  return { bank: out, added };
}

// the last day the hand review covered: its lessons were already looked at (rejected candidates are not in the file),
// so the nightly run adds only lessons after it
function reviewedUntil(bank) {
  return (Array.isArray(bank) ? bank : []).filter((b) => b && b.source !== 'auto').map((b) => String(b.date || '')).sort().pop() || '';
}

// precision / recall of the marker search against the hand-made records of the same lessons and days
function evaluate(found, manual) {
  const hit = (a, b) => a.rec === b.rec && Math.abs(a.t - b.t) <= MATCH_S;
  const tp = found.filter((f) => manual.some((m) => hit(f, m))).length;
  const covered = manual.filter((m) => found.some((f) => hit(f, m))).length;
  return { found: found.length, manual: manual.length, matchedFound: tp, matchedManual: covered,
    precision: found.length ? tp / found.length : 0, recall: manual.length ? covered / manual.length : 0 };
}

// ── the Estonian phrase: teacher → TartuNLP + GEC → gemma4, with `quality` (intentPhrase.js, docs/INTENT_BANK.md
// „Fraasi allikas ja kvaliteet”). Before 18.12 gemma4 alone wrote et_model with the prompt below (kept for comparison:
// node intent-bank-extract.js … --old-model).
const CODES = require('./intentPhrase').CODES;
function modelPrompt(c) {
  return [
    `Sa oled eesti keele õpetaja. Õpilane (tase ${c.level || 'teadmata'}) tahtis tunnis midagi öelda, aga ei osanud ja ütles vene keeles:`,
    `«${c.intent_ru || c.raw}» (kogu repliik: «${c.raw}»).`,
    c.et_teacher ? `Õpetaja vastas eesti keeles: «${c.et_teacher}».` : 'Õpetaja eestikeelset vastust ei ole.',
    'Kirjuta lause, mille õpilane ise ütleks (MITTE küsimus „kuidas öelda”), õpilase tasemel, mitte üle taseme + 1.',
    'Näide: «сайт сломался» → "Koduleht läks katki."',
    'Vasta AINULT JSON-iga: {"keep": true või false (false, kui see pole päris soov midagi öelda: müra, olme, ettelugemine),',
    '"et_model": "üks lühike loomulik eestikeelne lause",',
    `"construction": "üks kood: ${CODES}",`,
    '"type": "lexis | grammar | both", "cefr": "A1 | A2 | B1 | B2 | C1"}',
  ].join('\n');
}

function applyModel(c, data) {
  if (!data || typeof data !== 'object') return c;
  const str = (v, max) => (typeof v === 'string' && v.trim() ? v.replace(/\s+/g, ' ').trim().slice(0, max) : null);
  const out = { ...c, et_model: str(data.et_model, 160) };
  if (data.keep === false) out.keep = false;
  const code = String(data.construction || '').trim();
  out.construction = CODES.split(', ').includes(code) ? code : null;
  out.type = ['lexis', 'grammar', 'both'].includes(data.type) ? data.type : null;
  out.cefr = /^(?:A1|A2|B1|B2|C1)$/.test(String(data.cefr || '')) ? data.cefr : null;
  return out;
}

// the real clients: local Ollama (gemma4 + llammas-gec) and TartuNLP's public translator (text only, no audio)
function phraseClients({ url, model, translator = true }) {
  const { jsonOf, jsonRequest, GEC_PROMPT } = require('./analysis');
  const { postJson } = require('./httpJson');
  const { tartuClient, ollamaClients } = require('./intentPhrase');
  return { ...ollamaClients({ postJson, url, model, GEC_PROMPT, jsonOf, jsonRequest }), ...(translator ? tartuClient({ postJson }) : {}) };
}

// candidates → enriched; the model or the translator down: the chain goes on with what answers (et_model may stay null)
// Two passes, because Ollama keeps one big model in memory: switching gemma4 ↔ llammas-gec for every record took
// ~2 min a record; first gemma4 for all, then the rest of the chain (GEC, TartuNLP) with the model's answers cached.
async function withModel(candidates, { clients = {}, log = () => {}, enrich = require('./intentPhrase').enrich, strictPrompt = require('./intentPhrase').strictPrompt }) {
  const until = Date.now() + MODEL_BUDGET_MS;
  const n = Math.min(candidates.length, MAX_MODEL_CALLS);
  const answers = [];
  let fails = 0;
  for (let i = 0; i < n; i += 1) {
    if (!clients.generate || fails >= 3 || Date.now() > until) { answers.push(null); continue; }   // the model is down: no answers
    try { answers.push(await clients.generate(strictPrompt(candidates[i]))); } catch (err) { fails += 1; log(`model: ${String(err.message).slice(0, 80)}`); answers.push(null); }
  }
  const out = [];
  for (const [i, c] of candidates.entries()) {
    if (i >= n || Date.now() > until + MODEL_BUDGET_MS) { out.push({ ...c, quality: c.quality || 'check' }); continue; }
    try { out.push(await enrich(c, { ...clients, generate: async () => answers[i] })); } catch (err) { log(`phrase: ${String(err.message).slice(0, 80)}`); out.push({ ...c, quality: 'check' }); }
  }
  return out;
}

// --refresh: the phrase of the bank's own records again. Auto records get a new et_model / et_source / quality;
// hand-made records keep their text (a person wrote it) and only get `quality` from the same checks (GEC, back-translation).
async function refreshBank(bank, clients, { log = () => {} } = {}) {
  const { checkPhrase } = require('./intentPhrase');
  const autos = bank.filter((b) => b && b.source === 'auto');
  const done = await withModel(autos.map((b) => ({ ...b, intent_ru: b.intent_ru_rule || b.intent_ru })), { clients, log });
  const byId = new Map(done.map((e, i) => [autos[i], { ...e, intent_ru_rule: autos[i].intent_ru_rule || autos[i].intent_ru }]));
  const out = [];
  for (const b of bank) {
    if (!b || typeof b !== 'object') { out.push(b); continue; }
    if (byId.has(b)) out.push(byId.get(b));
    else if (b.et_model) {
      const r = await checkPhrase(b.et_model, b.intent_ru || '', b.level, clients).catch(() => null);
      out.push({ ...b, et_source: b.et_source || 'manual', quality: r ? r.quality : 'check', quality_why: r ? r.why : ['none'] });
    } else out.push({ ...b, quality: 'check', quality_why: ['none'] });
  }
  return out;
}

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { bank: get('--bank') || process.env.INTENT_BANK || '', write: argv.includes('--write'), eval: argv.includes('--eval'),
    model: !argv.includes('--no-model'), refresh: argv.includes('--refresh'), translator: !argv.includes('--no-translator'), implicit: argv.includes('--implicit'), days: Number(get('--days')) || 14, until: get('--until') || '' };
}

function backupAndWrite(file, bank, now = new Date()) {
  if (fs.existsSync(file)) {
    const stamp = now.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
    fs.copyFileSync(file, `${file}.bak-${stamp}`);
    const dir = path.dirname(file); const base = `${path.basename(file)}.bak-`;
    const old = fs.readdirSync(dir).filter((f) => f.startsWith(base)).sort();
    for (const f of old.slice(0, Math.max(0, old.length - KEEP_BACKUPS))) fs.unlinkSync(path.join(dir, f));
  }
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(bank, null, 1)}\n`);
  fs.renameSync(tmp, file);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.bank) throw new Error('--bank <file> or INTENT_BANK is needed');
  const bank = fs.existsSync(args.bank) ? JSON.parse(fs.readFileSync(args.bank, 'utf8')) : [];
  if (!Array.isArray(bank)) throw new Error('the bank is not a JSON list');
  const clientsOf = () => phraseClients({ url: process.env.OLLAMA_URL || 'http://127.0.0.1:11434', model: process.env.INTENT_MODEL || 'gemma4:26b-a4b', translator: args.translator });
  if (args.refresh) {   // no production read: only the local file
    const next = await refreshBank(bank, clientsOf(), { log: console.log });
    const q = (l) => `ok ${l.filter((b) => b && b.quality === 'ok').length} · check ${l.filter((b) => b && b.quality === 'check').length}`;
    console.log(`refresh ${next.length} records: ${q(next)} (auto: ${q(next.filter((b) => b && b.source === 'auto'))})`);
    if (args.write) { backupAndWrite(args.bank, next); console.log('written', path.basename(args.bank)); } else console.log('dry run: nothing written (--write to save)');
    return;
  }
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.applicationDefault() });
  const db = admin.firestore();
  const toDate = args.until ? new Date(`${args.until}T23:59:59Z`) : new Date();
  const from = new Date(toDate.getTime() - args.days * DAY_MS).toISOString();
  const to = toDate.toISOString();
  const levels = new Map();
  const found = [];
  let lessons = 0;
  for (const d of (await db.collection('lessonRecordings').where('startedAt', '>=', from).get()).docs) {
    const r = { id: d.id, ...d.data() };
    if (String(r.startedAt) > to || r.status !== 'done' || !Array.isArray(r.transcript) || (r.language || 'et') !== 'et' || !r.studentId) continue;
    if (!levels.has(r.studentId)) levels.set(r.studentId, (await db.collection('students').doc(r.studentId).get()).data()?.level || '');
    lessons += 1;
    found.push(...extractFromLesson(r, { level: levels.get(r.studentId), implicit: args.implicit }));
  }
  console.log(`lessons ${lessons} (${from.slice(0, 10)}…${to.slice(0, 10)}) · candidates ${found.length} (explicit ${found.filter((c) => c.kind === 'explicit').length})`);
  if (args.eval) {
    const fromDay = from.slice(0, 10); const toDay = to.slice(0, 10);
    const recs = new Set(found.map((c) => c.rec));
    const manual = bank.filter((b) => b && b.source !== 'auto' && b.date >= fromDay && b.date <= toDay);
    const fmt = (e) => `found ${e.found} · manual ${e.manual} · matched ${e.matchedFound}/${e.matchedManual} · precision ${(100 * e.precision).toFixed(0)}% · recall ${(100 * e.recall).toFixed(0)}%`;
    const kept = found.filter((c) => c.keep !== false);   // what the wheel would show
    console.log('kept      ', fmt(evaluate(kept, manual)));
    console.log('explicit  ', fmt(evaluate(kept.filter((c) => c.kind === 'explicit'), manual.filter((m) => m.kind === 'explicit'))));
    console.log('implicit  ', fmt(evaluate(kept.filter((c) => c.kind === 'implicit'), manual.filter((m) => m.kind === 'implicit'))));
    console.log('receptive ', fmt(evaluate(found.filter((c) => c.need === 'receptive'), manual.filter((m) => m.need === 'receptive'))));
    console.log('manual in lessons seen', manual.filter((m) => recs.has(m.rec)).length);
    return;
  }
  const until = reviewedUntil(bank);
  const { added } = mergeBank(bank, found.filter((c) => c.date > until));
  if (until) console.log(`hand review covers lessons up to ${until}: older ones are skipped`);
  const enriched = args.model ? (await withModel(added.map((c) => ({ ...c, intent_ru_rule: c.intent_ru })), { clients: clientsOf(), log: console.log })) : added;
  const next = mergeBank(bank, enriched).bank;
  console.log(`new ${enriched.length} (kept ${enriched.filter((c) => c.keep !== false).length}, et_model ${enriched.filter((c) => c.et_model).length}, quality ok ${enriched.filter((c) => c.quality === 'ok').length}) · bank ${bank.length} → ${next.length}`);
  if (args.write && enriched.length) { backupAndWrite(args.bank, next); console.log('written', path.basename(args.bank)); } else if (!args.write) console.log('dry run: nothing written (--write to save)');
}

if (require.main === module) main().catch((err) => { console.error(String(err && err.message || err)); process.exit(1); });

module.exports = { markerOf, intentText, stripFillers, teacherAnswer, implicitAt, extractFromLesson, intentId, inBank, mergeBank, evaluate,
  modelPrompt, applyModel, withModel, refreshBank, phraseClients, parseArgs, reviewedUntil, backupAndWrite, MATCH_S };
