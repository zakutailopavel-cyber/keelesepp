'use strict';
// „Kas tund aitas?” (owner 22.12.2026, mockup printimiseks/kas-tund-aitas, docs/TEACHER_LESSON_REVIEW.md): one block in the
// teacher's lesson review that answers, from the recording only, whether the lesson helped the learner:
//   1. goal      — the marked course lesson's key words the learner said herself, and the structure she actually
//                  practised (the most used one of STRUCTURES), its errors early vs correct uses later;
//   2. uptake    — after the teacher's recast, did the learner say the corrected form herself (right away / later);
//   3. trend     — this lesson vs her last MAX_PREVIOUS analysed lessons (speaking minutes, longest answer, long answers,
//                  distinct lemmas, errors per 100 words, subordinate share — analysis.profile + the transcript);
//   4. retention — the previous lesson's words and corrected forms in today's speech, an error topic in 3 lessons in a row;
//   5. verdict   — one honest Estonian line: „Pigem jah” / „Osaliselt” / „Pigem ei” / „Andmeid vähe”.
// Cheap rules only: no model, no network. Pure functions; the reads are in lessonHelpSources.js.
const { learnerSentences, errorTopics } = require('./analysis');
const { judgeNoise } = require('./gecNoise');
const { readMatcher } = require('./readAloud');

const HELP_VERSION = 1;
// the error topics in Estonian (analysis.js TOPICS are Russian, for the summary); teacherReview.js ruleNext uses them too
const TOPIC_ET = { order: 'sõnajärg', cases: 'käänded', verb: 'tegusõna vorm', form: 'sõnavorm', missing: 'puuduv sõna', extra: 'liigne sõna', vocab: 'sõnavalik' };
const MINUTE = 60 * 1000;
const CYRILLIC = /[а-яё]/i;
const MAX_PREVIOUS = 4;
// less learner speech than this and the lesson says little (its error rate is not trusted, the verdict is „Andmeid vähe”)
const LITTLE_SPEECH_MS = 3 * MINUTE;
const UPTAKE_MS = 15 * 1000;        // the learner's repeat after the teacher's recast line
const RECAST_LINE_MS = 25 * 1000;   // the teacher's recast line after the learner's sentence
const LATER_MS = 2 * MINUTE;        // „hiljem ise” = the same form right at least this long after the recast
const STRUCTURE_MIN = 5;            // sentences with a structure before it is „the lesson's real goal”
const MAX_UPTAKE = 6;
const NUMBER_WORD = ['', 'ühes', 'kahes', 'kolmes', 'neljas', 'viies'];

const plain = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()–—-]+/g, ' ').replace(/\s+/g, ' ').trim();
const tokens = (s) => plain(s).split(' ').filter(Boolean);
const sure = (e) => e && e.unsure !== true && !(Array.isArray(e.unsure) && e.unsure.length);
const accepted = (e) => Boolean(e?.said && e.corrected) && judgeNoise(e.said, e.corrected).verdict === 'drop';
const inTarget = (l, lang) => (l.lang ? l.lang === lang : !CYRILLIC.test(l.text || ''));
const firstName = (label) => String(label || '').trim().split(/\s+/)[0] || 'Õpilane';
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const round1 = (x) => Math.round(x * 10) / 10;
const localDay = (iso) => { const d = new Date(iso || ''); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ── words ──
// a key word's stem: a verb's -ma/-da/-ta off (tutvustama → tutvusta), else the word minus its last two letters (at
// least 4 letters kept); a short word must match whole
function stemOf(word) {
  const w = String(word || '').toLocaleLowerCase('et');
  if (w.length >= 5 && /(ma|da|ta)$/.test(w)) return w.slice(0, -2);
  if (w.length >= 6) return w.slice(0, Math.max(4, w.length - 2));
  return w;
}
// one key word (maybe several words: „aru saama”) in one sentence's tokens: every part in some form
function hasWord(entry, toks) {
  const parts = tokens(entry).filter((w) => w.length >= 2);
  if (!parts.length) return false;
  return parts.every((p) => {
    const stem = stemOf(p);
    return toks.some((t) => t === p || (stem.length >= 3 && stem !== p && t.startsWith(stem)) || (stem === p && p.length >= 5 && t.startsWith(p)));
  });
}
// which of the lesson's key words ([{ et }]) are in the learner's own sentences
function wordsSaid(words = [], sentences = []) {
  const toks = sentences.map((s) => tokens(s.text));
  const list = (Array.isArray(words) ? words : []).map((w) => String(w?.et || w || '').trim()).filter(Boolean);
  return { total: list.length, said: list.filter((w) => toks.some((t) => hasWord(w, t))) };
}

// ── the structure practised ──
const STRUCTURES = [
  { key: 'opinion', label: 'arvamus ja põhjendus', parts: [['sest', /\b(sest|kuna|sellepärast)\b/], ['ma arvan, et', /\b(ma|mina) arvan\b|\bminu arvates\b|\bmulle tundub\b/], ['olen / ei ole nõus', /\bnõus\b/]] },
  { key: 'condition', label: 'tingiv kõneviis', parts: [['-ksin, -ksid', /\p{L}{2,}(ksin|ksid|ksime|ksite)\b/u], ['oleks, tahaks, võiks', /\b(oleks|tahaks|võiks|saaks|peaks|läheks|teeks)\b/]] },
  { key: 'compare', label: 'võrdlus', parts: [['… kui', /\b\p{L}{3,}m\b.*\bkui\b/u], ['kõige', /\bkõige\b/], ['rohkem / vähem', /\b(rohkem|vähem)\b/]] },
  { key: 'reported', label: 'kaudne kõne („ta ütles, et …”)', parts: [['ütles, et', /\b(ütles|ütlesid|ütleb|rääkis|kirjutas|küsis)\b,? (et|kas)\b/]] },
  { key: 'past', label: 'minevik', parts: [['-sin, -sime', /\p{L}{2,}(sin|sime|site)\b/u], ['olen …nud', /\b(olen|oled|on|oleme|olete|olin|oli|olid)\s+\p{L}+nud\b/u]] },
  { key: 'request', label: 'palve ja soovitus', parts: [['palun', /\bpalun\b/], ['kas sa saaksid / võiksid', /\b(saaksid|võiksid|saaksite|võiksite)\b/], ['soovitan', /\bsoovita/]] },
];
const matchesStructure = (s, text) => s.parts.some(([, re]) => re.test(plain(text)));

// The lesson's real goal: the structure the learner used most (≥ STRUCTURE_MIN sentences), its uses per marker, its
// errors (sure, not an accepted variant) and how it went: 'improved' (≥ 3 correct uses after the last error, at least as
// many as errors), 'clean' (no error), 'not-yet'.
function practisedStructure(sentences = [], errors = []) {
  const ranked = STRUCTURES.map((s) => ({ s, hits: sentences.filter((x) => matchesStructure(s, x.text)) }))
    .filter((x) => x.hits.length >= STRUCTURE_MIN).sort((a, b) => b.hits.length - a.hits.length);
  if (!ranked.length) return null;
  const { s, hits } = ranked[0];
  const wrong = errors.filter((e) => sure(e) && !accepted(e) && matchesStructure(s, e.said)).sort((a, b) => a.startMs - b.startMs);
  const wrongText = new Set(wrong.map((e) => plain(e.said)));
  const lastError = wrong.length ? wrong[wrong.length - 1].startMs : null;
  const later = hits.filter((x) => (lastError === null || x.startMs > lastError) && !wrongText.has(plain(x.text)));
  const example = later.filter((x) => x.text.length <= 140).sort((a, b) => b.text.length - a.text.length)[0] || null;
  const trend = !wrong.length ? 'clean' : later.length >= 3 && later.length >= wrong.length ? 'improved' : 'not-yet';
  return {
    key: s.key,
    label: s.label,
    sentences: hits.length,
    uses: s.parts.map(([label, re]) => ({ label, count: hits.filter((x) => re.test(plain(x.text))).length })).filter((u) => u.count > 0),
    errors: wrong.length,
    firstError: wrong[0] ? { text: String(wrong[0].said).slice(0, 140), atMs: wrong[0].startMs } : null,
    lastErrorMs: lastError,
    laterCorrect: lastError === null ? 0 : later.length,
    example: example ? { text: example.text, atMs: example.startMs } : null,
    trend,
  };
}

// ── uptake: did the correction stick ──
// a short piece of a line around `word`: up to 6 words starting one word before it
function excerpt(text, word, size = 6) {
  const ws = String(text || '').trim().split(/\s+/);
  const i = ws.findIndex((w) => plain(w) === word);
  if (i < 0) return ws.slice(0, size).join(' ').replace(/[,;:]$/, '');
  const from = Math.max(0, i - 1);
  return `${ws.slice(from, from + size).join(' ').replace(/[,;:]$/, '')}${from + size < ws.length ? ' …' : ''}`;
}
// the teacher's recasts (analysis.errors source 'teacher'): what changed, the teacher's line with it, the learner's
// repeat in UPTAKE_MS (✓) and her own correct uses LATER_MS or more after it
function uptake(transcript = [], errors = [], lang = 'et') {
  const lines = transcript.filter((l) => l && String(l.text || '').trim() && Number.isFinite(Number(l.startMs)));
  const teacher = lines.filter((l) => l.speaker === 'teacher' && inTarget(l, lang));
  const learner = lines.filter((l) => l.speaker === 'student' && inTarget(l, lang));
  const items = [];
  for (const e of errors.filter((x) => x?.source === 'teacher' && sure(x) && !accepted(x) && Number.isFinite(Number(x.startMs))).sort((a, b) => a.startMs - b.startMs)) {
    const said = tokens(e.said); const fixed = tokens(e.corrected);
    const added = [...new Set(fixed.filter((w) => !said.includes(w)))];
    const gone = said.filter((w) => !fixed.includes(w));
    if (!added.length) continue;
    const line = teacher.find((l) => l.startMs >= e.startMs && l.startMs - e.startMs <= RECAST_LINE_MS && added.every((w) => tokens(l.text).includes(w)));
    const at = line ? line.startMs : Number(e.startMs);
    const end = line ? Math.max(line.endMs || line.startMs, line.startMs) : at;
    const repeat = learner.find((l) => l.startMs > at && l.startMs <= end + UPTAKE_MS && added.some((w) => tokens(l.text).includes(w)) && plain(l.text) !== plain(e.said));
    const laterLines = learner.filter((l) => l.startMs >= end + LATER_MS && added.some((w) => tokens(l.text).includes(w)) && !gone.some((w) => tokens(l.text).includes(w)));
    items.push({
      atMs: Math.max(0, Math.round(at)),
      wrong: (gone.length ? gone : said).slice(0, 4).join(' '),
      teacher: added.slice(0, 4).join(' '),
      learner: repeat ? excerpt(repeat.text, added.find((w) => tokens(repeat.text).includes(w))) : '',
      ok: Boolean(repeat),
      later: laterLines.length,
      laterExamples: laterLines.slice(0, 2).map((l) => excerpt(l.text, added.find((w) => tokens(l.text).includes(w)), 3)),
    });
  }
  return { total: items.length, taken: items.filter((x) => x.ok).length, items: items.slice(0, MAX_UPTAKE) };
}

// ── one lesson's measures (today and each earlier lesson) ──
// numbers = teacherReview.reviewNumbers(...) of that lesson; analysis.profile from profile.py
function lessonMeasures({ numbers = null, analysis = {}, startedAt = '' } = {}) {
  const p = analysis?.profile || null;
  const separated = Boolean(numbers?.separated);
  const speakMs = separated ? numbers.studentTargetMs : null;
  const num = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);
  return {
    day: localDay(startedAt),
    speakMs,
    longestMs: separated ? (numbers.longestTurn?.ms || 0) : null,
    longTurns: separated ? (numbers.longTurns || 0) : null,
    lemmas: num(p?.vocabulary?.lemmas),
    errorsPer100: num(p?.errorsPer100),
    subordinate: num(p?.subordinate?.share),
    reliable: speakMs === null || speakMs >= LITTLE_SPEECH_MS,
  };
}

// the rows of „Võrreldes eelmiste tundidega”: today against the median of the earlier lessons; `flat` within the
// tolerance; better = the right direction (fewer errors is better)
const ROWS = [
  { key: 'speakMs', label: 'Kõne eesti keeles, min', tol: 30 * 1000, rel: 0.1, lower: false },
  { key: 'longestMs', label: 'Pikim vastus', tol: 5000, rel: 0.1, lower: false },
  { key: 'longTurns', label: 'Pikki vastusi (≥ 30 s)', tol: 0.5, rel: 0.1, lower: false },
  { key: 'lemmas', label: 'Eri sõnu (algvorme)', tol: 5, rel: 0.1, lower: false },
  { key: 'errorsPer100', label: 'Vigu 100 sõna kohta', tol: 0.5, rel: 0.1, lower: true, reliableOnly: true },
  { key: 'subordinate', label: 'Kõrvallauseid (et, kui, sest)', tol: 5, rel: 0.1, lower: false },
];
function compare(today, previous = [], lang = 'et') {
  if (!previous.length) return null;
  const rows = [];
  for (const r of ROWS) {
    const value = today[r.key];
    const earlier = previous.map((p) => (r.reliableOnly && !p.reliable ? null : p[r.key]));
    const known = earlier.filter((v) => v !== null && v !== undefined);
    if (value === null || value === undefined || !known.length || (r.reliableOnly && !today.reliable)) continue;
    const mid = median(known);
    const diff = value - mid;
    const flat = Math.abs(diff) <= Math.max(r.tol, Math.abs(mid) * r.rel);
    const arrow = flat ? 'flat' : diff > 0 ? 'up' : 'down';
    rows.push({ key: r.key, label: r.key === 'speakMs' && lang === 'en' ? 'Kõne inglise keeles, min' : r.label, values: earlier, today: value, arrow, better: flat ? null : (arrow === 'down') === r.lower, max: Math.max(...known), min: Math.min(...known) });
  }
  return {
    days: previous.map((p) => p.day),
    rows,
    better: rows.filter((r) => r.better === true).length,
    unreliable: previous.filter((p) => !p.reliable && p.speakMs !== null).map((p) => ({ day: p.day, speakMs: p.speakMs })),
  };
}

// ── retention from the previous lesson ──
// the corrected words of a lesson's sure errors (the teacher's first), up to 3 short forms
function correctedForms(errors = []) {
  const out = [];
  const list = errors.filter((e) => sure(e) && !accepted(e) && e.said && e.corrected).sort((a, b) => (b.source === 'teacher') - (a.source === 'teacher'));
  for (const e of list) {
    const said = tokens(e.said);
    const added = tokens(e.corrected).filter((w) => !said.includes(w));
    if (!added.length || added.length > 3) continue;
    const form = added.join(' ');
    if (!out.includes(form)) out.push(form);
    if (out.length >= 3) break;
  }
  return out;
}
function retention({ previous = [], sentences = [], todayFocus = [] }) {
  const prev = previous[0];
  if (!prev) return null;
  const words = prev.words?.length ? wordsSaid(prev.words, sentences) : null;
  const forms = correctedForms(prev.errors || []);
  const toks = sentences.map((s) => tokens(s.text));
  const formsUsed = forms.filter((f) => toks.some((t) => tokens(f).every((w) => t.includes(w))));
  // an error topic in this lesson and the two before it
  let recurring = null;
  const prev2 = previous[1];
  if (prev2) {
    const today = new Map(todayFocus.map((t) => [t.key, t]));
    const a = new Map((prev.focus || []).map((t) => [t.key, t.count]));
    const b = new Map((prev2.focus || []).map((t) => [t.key, t.count]));
    const key = [...today.keys()].find((k) => a.get(k) > 0 && b.get(k) > 0);
    if (key) {
      const ex = (today.get(key).examples || []).filter((x) => x.said && x.corrected && x.said.length <= 70).sort((x, y) => x.said.length - y.said.length)[0] || null;
      recurring = { key, label: TOPIC_ET[key] || key, example: ex ? { said: ex.said, corrected: ex.corrected } : null, counts: [{ day: prev2.day, n: b.get(key) }, { day: prev.day, n: a.get(key) }], today: today.get(key).count };
    }
  }
  return {
    day: prev.day,
    mark: prev.mark || null,
    words: words ? { total: words.total, used: words.said } : null,
    forms,
    formsUsed,
    recurring,
    little: !words && !forms.length,
  };
}

// ── the verdict ──
function joinClauses(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} ja ${list[list.length - 1]}`;
}
const num = (x) => String(round1(x)).replace('.', ',');
function verdict({ name, lang, today, trend, up, goal, separated }) {
  const langWord = lang === 'en' ? 'inglise keeles' : 'eesti keeles';
  const minutes = today.speakMs === null ? null : String(round1(today.speakMs / MINUTE)).replace('.', ',');
  const rows = new Map((trend?.rows || []).map((r) => [r.key, r]));
  if (!separated || (today.speakMs !== null && today.speakMs < LITTLE_SPEECH_MS) || (!rows.size && !up.total && !goal.structure)) {
    const spoke = minutes !== null ? `${name} rääkis ${langWord} ${minutes} min` : `${name} hääl ei olnud salvestisel eraldi`;
    return { tone: 'little', label: 'Andmeid vähe', text: `${spoke} ja tunnis ${up.total ? `oli ainult ${up.total} parandust` : 'ei olnud ühtki parandust'} — selle tunni kohta ei saa öelda, kas see aitas.` };
  }
  let pos = 0; let neg = 0;
  const clauses = [];
  const n = trend?.days?.length || 0;
  const speak = rows.get('speakMs'); const longest = rows.get('longestMs'); const errs = rows.get('errorsPer100');
  for (const r of [speak, longest, errs]) { if (r?.better === true) pos += 1; if (r?.better === false) neg += 1; }
  const than = `kui ${NUMBER_WORD[n] || `${n}`} eelmises tunnis`;
  if (speak?.better === true || longest?.better === true) clauses.push(`rääkis ${langWord} ${[speak?.better === true ? 'rohkem' : '', longest?.better === true ? 'pikemalt' : ''].filter(Boolean).join(' ja ')} ${than}`);
  else if (speak?.better === false) clauses.push(`rääkis ${langWord} vähem ${than}`);
  if (errs?.better === true) clauses.push(`tegi vähem vigu (${num(errs.today)} viga 100 sõna kohta, varem kuni ${num(errs.max)})`);
  else if (errs?.better === false) clauses.push(`tegi rohkem vigu (${num(errs.today)} viga 100 sõna kohta, varem ${num(errs.min)}–${num(errs.max)})`);
  if (up.total) {
    if (up.taken / up.total >= 0.6) pos += 1;
    else if (up.total >= 3 && up.taken / up.total <= 0.3) neg += 1;
    clauses.push(up.taken ? `ütles ${up.taken === 1 ? 'ühe paranduse' : `${up.taken} parandust`} ${up.total}-st kohe õigesti järele` : `ei öelnud ühtki parandust (${up.total}) kohe järele`);
  }
  const st = goal.structure;
  if (st?.trend === 'improved') { pos += 1; clauses.push(`harjutatud struktuur (${st.label}) paranes tunni jooksul`); }
  if (st?.trend === 'not-yet' && st.errors >= 3) neg += 1;
  const tone = pos >= 2 && pos > neg ? 'yes' : neg > pos ? 'no' : 'partly';
  const label = { yes: 'Pigem jah', no: 'Pigem ei', partly: 'Osaliselt' }[tone];
  let text = clauses.length ? `${name} ${joinClauses(clauses)}.` : `${name} rääkis ${langWord} ${minutes} min; eelmiste tundidega võrreldes suurt muutust ei ole.`;
  if (goal.mismatch) text += goal.words?.said?.length ? ' Märgitud tunni sõnu kõlas tunnis vähe — kontrolli märget.' : ' Märgitud tunni sõnu tunnis ei olnud — kontrolli märget.';
  return { tone, label, text };
}

/**
 * The whole block. today: { transcript, analysis, numbers, lang, startedAt, studentLabel }; context (lessonHelpSources):
 * { mark, words, sources, previous: [{ startedAt, transcript, analysis, numbers, mark, words }] } (newest first).
 * Returns null without a learner's voice of her own (nothing to say).
 */
function lessonHelp({ transcript = [], analysis = {}, numbers, lang = 'et', studentLabel = '', focus = null }, context = {}) {
  if (!numbers) return null;
  const errors = (Array.isArray(analysis.errors) ? analysis.errors : []);
  const isRead = readMatcher(context.sources || []);
  const sentences = learnerSentences(transcript, lang, null, { isRead });
  const name = firstName(studentLabel);
  // 1. goal
  const mark = context.mark || null;
  const words = mark && Array.isArray(context.words) && context.words.length ? wordsSaid(context.words, sentences) : null;
  const structure = practisedStructure(sentences, errors);
  const mismatch = Boolean(words && words.total >= 5 && words.said.length / words.total < 0.2);
  const goal = { mark, words, structure, mismatch };
  // 2. uptake
  const up = uptake(transcript, errors, lang);
  // 3. trend
  const today = lessonMeasures({ numbers, analysis, startedAt: '' });
  const previous = (Array.isArray(context.previous) ? context.previous : []).slice(0, MAX_PREVIOUS);
  const earlier = previous.map((p) => lessonMeasures({ numbers: p.numbers, analysis: p.analysis || {}, startedAt: p.startedAt })).reverse();
  const trend = compare(today, earlier, lang);
  // 4. retention
  const todayFocus = Array.isArray(focus) ? focus : errorTopics(errors.filter((e) => !accepted(e)));
  const kept = retention({
    previous: previous.map((p) => ({ day: localDay(p.startedAt), mark: p.mark || null, words: p.words || [], errors: p.analysis?.errors || [], focus: errorTopics((p.analysis?.errors || []).filter((e) => !accepted(e))) })),
    sentences, todayFocus,
  });
  const unsure = errors.filter((e) => e && !sure(e)).length;
  return {
    v: HELP_VERSION,
    name,
    compared: earlier.length,
    goal,
    uptake: up,
    trend,
    today,
    retention: kept,
    verdict: verdict({ name, lang, today, trend, up, goal, separated: Boolean(numbers.separated) }),
    unsure,
  };
}

module.exports = {
  HELP_VERSION, TOPIC_ET, MAX_PREVIOUS, LITTLE_SPEECH_MS, STRUCTURES, stemOf, hasWord, wordsSaid, practisedStructure, uptake, excerpt,
  lessonMeasures, compare, correctedForms, retention, verdict, lessonHelp, localDay,
};
