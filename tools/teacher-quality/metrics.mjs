// Teacher-side lesson metrics from an existing lesson transcript (owner 2026-12-10: „контроль качества учителей”).
// Pure functions, no database, no network. Input: the joined transcript of one lesson
// ([{ speaker: 'teacher'|'student', startMs, endMs, text, lang? }]), optionally the lesson's analysis (learner errors,
// speech profile), the texts of the worksheets opened in the lesson and the teacher's own GEC candidates.
// Method, thresholds and limits: docs/TEACHER_QUALITY.md. Every number here is an estimate from speech recognition.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { teacherRecasts, looksEstonian } = require('../lesson-transcriber/analysis.js');

export const TURN_GAP_MS = 1500;      // lines of one speaker closer than this are one turn
export const ECHO_MS = 3000;          // a learner line repeating a teacher line this close is the teacher's voice in the learner's microphone
export const WAIT_GOOD_MS = 3000;     // wait time after a question (Rowe 1986: ≥ 3 s)
export const REACT_MS = 15000;        // a teacher reaction to a learner error within this time
export const MONOLOGUE_MS = 60000;    // a teacher turn this long is a monologue
export const MIN_LESSON_MS = 10 * 60000;
export const MIN_LINES = 20;

const CYRILLIC = /[а-яё]/i;
const lower = (s) => String(s || '').toLocaleLowerCase('et');
export const wordsOf = (s) => lower(s).split(/\s+/).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')).filter((w) => /\p{L}/u.test(w));
export const clock = (ms) => { const s = Math.max(0, Math.floor((ms || 0) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const sentencesIn = (text) => String(text || '').split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);
const short = (s, n = 180) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const median = (xs) => { if (!xs.length) return null; const a = [...xs].sort((x, y) => x - y); const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const dur = (l) => Math.max(0, (l.endMs || 0) - (l.startMs || 0));

// the language of a line: the transcriber's tag, else Cyrillic → ru, else the lesson language
export function lineLang(line, lessonLang = 'et') {
  if (line.lang) return line.lang;
  return CYRILLIC.test(line.text) ? 'ru' : lessonLang;
}

// share of matching words of a in b (bag of words)
function overlap(a, b) {
  const A = wordsOf(a);
  if (!A.length) return 0;
  const B = new Set(wordsOf(b));
  return A.filter((w) => B.has(w)).length / A.length;
}

// learner lines that are the teacher's own voice heard through the learner's microphone (same words, same moment)
export function markEchoes(transcript = []) {
  const teacher = transcript.filter((l) => l.speaker === 'teacher');
  return transcript.map((l) => {
    if (l.speaker !== 'student' || wordsOf(l.text).length < 3) return l;
    const echo = teacher.some((t) => Math.abs(t.startMs - l.startMs) <= ECHO_MS && overlap(l.text, t.text) >= 0.8);
    return echo ? { ...l, echo: true } : l;
  });
}

// consecutive lines of one speaker with short gaps → one turn
export function turnsOf(transcript = []) {
  const lines = transcript.filter((l) => !l.echo && String(l.text || '').trim()).sort((a, b) => a.startMs - b.startMs);
  const out = [];
  for (const l of lines) {
    const last = out[out.length - 1];
    if (last && last.speaker === l.speaker && l.startMs - last.endMs <= TURN_GAP_MS) {
      last.endMs = Math.max(last.endMs, l.endMs);
      last.lines.push(l);
      last.text = `${last.text} ${l.text}`.trim();
    } else {
      out.push({ speaker: l.speaker, startMs: l.startMs, endMs: l.endMs, text: String(l.text).trim(), lines: [l] });
    }
  }
  return out;
}

// ── questions ──
const LEAD = new Set(['ja', 'aga', 'a', 'no', 'nii', 'ok', 'okei', 'tähendab', 'kuule', 'и', 'а', 'ну', 'так', 'вот', 'хорошо', 'ладно', 'okay', 'да', 'короче',
  'значит', 'смотри', 'слушай', 'алло', 'типа', 'окей', 'ага', 'угу', 'здравствуй', 'здравствуйте', 'привет']);
const BACKCHANNEL = new Set(['jah', 'jaa', 'ja', 'mhm', 'mhmh', 'mm', 'aha', 'ahaa', 'selge', 'hästi', 'okei', 'ok', 'tubli', 'väga', 'hea', 'да', 'ага', 'угу',
  'хорошо', 'давай', 'так', 'понятно', 'ясно', 'отлично', 'молодец', 'ну', 'вот', 'yes', 'okay']);
const OPEN_ET = new Set(['mis', 'mida', 'miks', 'kuidas', 'kus', 'kuhu', 'kust', 'millal', 'kes', 'keda', 'kellega', 'kelle', 'kellel', 'kellele',
  'kellelt', 'milline', 'millist', 'milliseid', 'millised', 'millega', 'millest', 'mille', 'millel', 'millele', 'milles', 'mitu', 'mismoodi', 'mispärast',
  'kuipalju', 'kuivõrd']);
const OPEN_RU = new Set(['что', 'чем', 'чего', 'чему', 'почему', 'зачем', 'как', 'какой', 'какая', 'какое', 'какие', 'каким', 'какую', 'каких', 'где',
  'куда', 'откуда', 'когда', 'кто', 'кого', 'кому', 'сколько', 'чей', 'чья', 'чьё']);
const OPEN_EN = new Set(['what', 'why', 'how', 'where', 'when', 'who', 'whom', 'which', 'whose']);

// open = starts (after a filler) with a wh-word; „Kas…?”, „…ли…?”, a yes/no or an echo question is closed
export function isOpenQuestion(sentence) {
  const ws = wordsOf(sentence);
  const lead = ws.findIndex((w) => !LEAD.has(w));
  if (lead < 0) return false;
  if (ws[lead] === 'kas' || ws.includes('ли')) return false;
  // the wh-word may come after a name or a short lead-in („Tasja, kuidas läks?”, „А ты как думаешь?”)
  const head = ws.slice(lead, lead + 3);
  if (head[0] === 'kui' && ['palju', 'kaua', 'vana', 'tihti', 'kaugel', 'suur'].includes(head[1])) return true;
  return head.some((w) => OPEN_ET.has(w) || OPEN_RU.has(w) || OPEN_EN.has(w));
}

// ── explicit corrections (the teacher says it is wrong / how it is right) ──
const EXPLICIT = new RegExp('(?<!\\p{L})(' + [
  'ei ole õige', 'pole õige', 'vale', 'valesti', 'õige on', 'õigem', 'ütle(?:me)? (?:nii|parem)', 'mitte\\s+\\S+,?\\s+vaid', 'peab olema',
  'not correct', 'wrong', 'неправильно', 'не правильно', 'не так', 'правильно будет', 'правильно говорить', 'надо говорить', 'нужно говорить',
  'нужно сказать', 'надо сказать', 'говорим не', 'ошибка', 'не\\s+\\S+,\\s*а',
].join('|') + ')(?!\\p{L})', 'iu');
export const isExplicitCorrection = (text) => EXPLICIT.test(String(text || ''));

// the words of the correction that the learner did not say (≥ 3 letters)
export function changedWords(said, corrected) {
  const a = new Set(wordsOf(said));
  return [...new Set(wordsOf(corrected).filter((w) => w.length >= 3 && !a.has(w)))];
}

// ── worksheet keywords (plan adherence, uptake) ──
const STOP = new Set(['ning', 'kuid', 'samuti', 'oleme', 'olete', 'olla', 'olnud', 'olema', 'mitte', 'midagi', 'kõike', 'kõik', 'seda', 'selle', 'selles',
  'sellest', 'sellel', 'sellele', 'need', 'nende', 'mina', 'sina', 'tema', 'meie', 'teie', 'nemad', 'minu', 'sinu', 'kirjuta', 'vasta', 'loe', 'vali',
  'täida', 'lünk', 'lüngad', 'küsimus', 'küsimused', 'küsimustele', 'harjutus', 'ülesanne', 'tekst', 'teksti', 'lause', 'laused', 'lauset', 'sõnad',
  'sõna', 'paariline', 'paarilisega', 'paarilise', 'õpetaja', 'näiteks', 'õige', 'õiged', 'vale', 'valed', 'järgmine', 'järgmised', 'kasuta', 'räägi',
  'kuula', 'ühenda', 'paranda', 'arutage', 'arutlege', 'võrdle', 'kuidas', 'miks', 'millal', 'millest', 'milline', 'millised', 'mille', 'mitte', 'siis',
  'veel', 'kuna', 'sest', 'kuni', 'nagu', 'väga', 'palju', 'vähe', 'rohkem', 'umbes', 'ainult', 'juba', 'alati', 'tihti', 'mõnikord', 'täna', 'homme']);
const stem = (w) => w.slice(0, 5);

export function sheetKeywords(texts = [], max = 40) {
  const freq = new Map();
  for (const t of texts) {
    if (CYRILLIC.test(t)) continue;
    for (const w of wordsOf(t)) {
      if (w.length < 5 || STOP.has(w)) continue;
      const k = stem(w);
      const cur = freq.get(k) || { stem: k, word: w, n: 0 };
      cur.n += 1;
      freq.set(k, cur);
    }
  }
  return [...freq.values()].sort((a, b) => b.n - a.n || a.word.localeCompare(b.word)).slice(0, max);
}

// ── one lesson ──
// opts: { lang, errors (analysis.errors), profile (analysis.profile), sheetTexts, teacherErrors, recasts (override) }
export function lessonMetrics(rawTranscript = [], opts = {}) {
  const lang = opts.lang || 'et';
  const transcript = markEchoes([...rawTranscript].sort((a, b) => a.startMs - b.startMs));
  const lines = transcript.filter((l) => !l.echo);
  const T = lines.filter((l) => l.speaker === 'teacher');
  const S = lines.filter((l) => l.speaker === 'student');
  const lengthMs = transcript.reduce((m, l) => Math.max(m, l.endMs || 0), 0);
  const tMs = T.reduce((a, l) => a + dur(l), 0);
  const sMs = S.reduce((a, l) => a + dur(l), 0);
  const tWords = T.reduce((a, l) => a + wordsOf(l.text).length, 0);
  const sWords = S.reduce((a, l) => a + wordsOf(l.text).length, 0);
  const tOther = T.filter((l) => lineLang(l, lang) !== lang).reduce((a, l) => a + wordsOf(l.text).length, 0);
  const sOther = S.filter((l) => lineLang(l, lang) !== lang).reduce((a, l) => a + wordsOf(l.text).length, 0);
  const examples = {};
  const add = (key, ex) => { (examples[key] ||= []).push(ex); };

  // turns, monologues
  const turns = turnsOf(transcript);
  const tTurns = turns.filter((t) => t.speaker === 'teacher');
  const tTurnWords = tTurns.map((t) => wordsOf(t.text).length);
  const monologues = tTurns.filter((t) => t.endMs - t.startMs >= MONOLOGUE_MS);
  monologues.sort((a, b) => (b.endMs - b.startMs) - (a.endMs - a.startMs)).forEach((t) => add('monologue', {
    atMs: t.startMs, seconds: Math.round((t.endMs - t.startMs) / 1000), teacher: short(t.text, 220) }));

  // the teacher's other-language talk: the longest turns in another language
  tTurns.filter((t) => t.lines.every((l) => lineLang(l, lang) !== lang) && wordsOf(t.text).length >= 8)
    .sort((a, b) => wordsOf(b.text).length - wordsOf(a.text).length)
    .forEach((t) => add('otherLanguage', { atMs: t.startMs, words: wordsOf(t.text).length, teacher: short(t.text) }));

  // questions and wait time: a teacher turn that ends with a question, then who speaks next
  let questions = 0; let open = 0; let questionsInLang = 0;
  const waits = []; let rushed = 0; let unanswered = 0;
  turns.forEach((turn) => {
    if (turn.speaker !== 'teacher') return;
    const qs = sentencesIn(turn.text).filter((q) => q.endsWith('?') && wordsOf(q).length >= 1);
    questions += qs.length;
    qs.forEach((q) => {
      if (isOpenQuestion(q)) { open += 1; if (wordsOf(q).length >= 3) add('openQuestion', { atMs: turn.startMs, teacher: short(q) }); }
      else if (wordsOf(q).length >= 3) add('closedQuestion', { atMs: turn.startMs, teacher: short(q) });
      if (!CYRILLIC.test(q)) questionsInLang += 1;
    });
  });
  // wait time: a teacher line that ends with a question, then the next line of anyone
  lines.forEach((line, i) => {
    if (line.speaker !== 'teacher' || !String(line.text).trim().endsWith('?')) return;
    const next = lines.slice(i + 1).find((x) => x.startMs > line.startMs);
    if (!next) return;
    const gap = Math.max(0, next.startMs - line.endMs);
    if (next.speaker === 'student') { waits.push(gap); return; }
    if (gap < WAIT_GOOD_MS) {
      rushed += 1;
      add('rushed', { atMs: line.startMs, seconds: Math.round(gap / 100) / 10, teacher: short(sentencesIn(line.text).slice(-1)[0], 140), next: short(next.text, 140) });
    } else unanswered += 1;
  });

  // a real turn: ≥ 3 different words that are not all backchannels („Mhmh, mhmh, mhmh”, „Хорошо, хорошо, давай, давай”)
  const realTurn = (text) => { const ws = [...new Set(wordsOf(text))]; return ws.length >= 3 && ws.some((w) => !BACKCHANNEL.has(w)); };
  // interruptions: the teacher starts a real turn (≥ 3 words) while the learner's line (≥ 2 s, ≥ 3 words) is running
  let interruptions = 0;
  for (const s of S) {
    if (dur(s) < 2000 || wordsOf(s.text).length < 3) continue;
    const t = T.find((x) => x.startMs > s.startMs + 500 && x.startMs < s.endMs - 700 && realTurn(x.text));
    if (t) {
      interruptions += 1;
      add('interruption', { atMs: t.startMs, student: short(s.text, 140), teacher: short(t.text, 140) });
    }
  }

  // corrections: recasts (from the analysis, else found here), explicit corrections, reaction to the learner's errors
  const recasts = opts.recasts || (opts.errors ? opts.errors.filter((e) => e.source === 'teacher') : teacherRecasts(transcript, lang));
  recasts.forEach((r) => add('recast', { atMs: r.startMs, student: short(r.said, 120), teacher: short(r.corrected, 120) }));
  const explicit = [];
  T.forEach((t) => {
    if (!isExplicitCorrection(t.text)) return;
    const before = S.filter((s) => s.startMs < t.startMs && t.startMs - Math.max(s.startMs, s.endMs) <= REACT_MS && lineLang(s, lang) === lang);
    if (!before.length) return;
    explicit.push(t);
    add('explicit', { atMs: t.startMs, student: short(before[before.length - 1].text, 120), teacher: short(t.text, 160) });
  });
  const learnerErrors = (opts.errors || []).filter((e) => e.source !== 'teacher' && !e.unsure && !e.dismissed);
  let reacted = 0;
  learnerErrors.forEach((e) => {
    // the corrected word(s) said by the teacher soon after, also inside a Russian line („не järgmises, а järgmise”)
    const fixed = changedWords(e.said, e.corrected);
    // the window runs from the end of the learner's line that holds the error
    const own = S.find((x) => Math.abs(x.startMs - (e.startMs || 0)) <= 1000);
    const until = (own ? own.endMs : e.startMs || 0) + REACT_MS;
    const soon = (x) => x.startMs > (e.startMs || 0) && x.startMs <= until;
    const r = recasts.some((x) => Math.abs((x.startMs || 0) - (e.startMs || 0)) <= 2000)
      || explicit.some(soon)
      || (fixed.length > 0 && T.some((x) => soon(x) && fixed.some((w) => wordsOf(x.text).includes(w))));
    if (r) reacted += 1;
    else add('missedError', { atMs: e.startMs, student: short(e.said, 120), corrected: short(e.corrected, 120) });
  });

  // plan: the opened worksheets' keywords said in the lesson, and those the learner said himself
  const keys = sheetKeywords(opts.sheetTexts || []);
  let plan = null;
  if (keys.length >= 5) {
    const inLang = (l) => lineLang(l, lang) === lang;
    const said = new Set(lines.filter(inLang).flatMap((l) => wordsOf(l.text).filter((w) => w.length >= 5).map(stem)));
    const learnerSaid = new Set(S.filter(inLang).flatMap((l) => wordsOf(l.text).filter((w) => w.length >= 5).map(stem)));
    const hit = keys.filter((k) => said.has(k.stem));
    const used = keys.filter((k) => learnerSaid.has(k.stem));
    plan = { keywords: keys.length, covered: hit.length, coverage: pct(hit.length, keys.length), learnerUsed: used.length,
      learnerWords: used.slice(0, 12).map((k) => k.word), missed: keys.filter((k) => !said.has(k.stem)).slice(0, 8).map((k) => k.word) };
  }

  // the teacher's own language errors: only candidates found outside (GEC, one word form), passed in
  (opts.teacherErrors || []).forEach((e) => add('teacherError', { atMs: e.startMs, teacher: short(e.said, 140), corrected: short(e.corrected, 140) }));

  const p = opts.profile || null;
  return {
    minutes: Math.round(lengthMs / 60000),
    lines: lines.length,
    echoLines: transcript.length - lines.length,
    enough: lengthMs >= MIN_LESSON_MS && lines.length >= MIN_LINES && T.length > 0,
    talk: { teacherMin: Math.round(tMs / 6000) / 10, studentMin: Math.round(sMs / 6000) / 10, studentShare: pct(sMs, sMs + tMs), speechShare: pct(Math.min(lengthMs, tMs + sMs), lengthMs),
      studentWordShare: pct(sWords, sWords + tWords) },
    language: { teacherOtherShare: pct(tOther, tWords), studentOtherShare: pct(sOther, sWords) },
    turns: { teacherTurns: tTurns.length, avgTeacherWords: tTurnWords.length ? Math.round(tTurnWords.reduce((a, b) => a + b, 0) / tTurnWords.length) : null,
      monologues: monologues.length },
    questions: { total: questions, open, openShare: pct(open, questions), inLangShare: pct(questionsInLang, questions),
      perTenMin: lengthMs ? Math.round((questions / (lengthMs / 600000)) * 10) / 10 : null },
    wait: { answered: waits.length, medianMs: median(waits), rushed, unanswered, rushedShare: pct(rushed, waits.length + rushed + unanswered) },
    interruptions: { count: interruptions, perTenMin: lengthMs ? Math.round((interruptions / (lengthMs / 600000)) * 10) / 10 : null },
    corrections: { recasts: recasts.length, explicit: explicit.length, learnerErrors: learnerErrors.length, reacted,
      // a recast is itself a reaction to an error: errors = the GEC's learner errors + the recast ones
      reactedShare: pct(reacted + recasts.length, learnerErrors.length + recasts.length) },
    teacherErrors: (opts.teacherErrors || []).length,
    plan,
    grammar: p ? { words: p.words ?? null, caseKinds: p.caseKinds ?? null, tenseKinds: p.tenseKinds ?? null, subordinateShare: p.subordinate?.share ?? null,
      avgSentence: p.sentenceLength?.avg ?? null } : null,
    examples,
  };
}

// ── thresholds (docs/TEACHER_QUALITY.md §3): each returns 'good' | 'mid' | 'low' | null (no data) ──
const band = (v, good, low, higherIsBetter = true) => {
  if (v == null || Number.isNaN(v)) return null;
  if (higherIsBetter) return v >= good ? 'good' : v < low ? 'low' : 'mid';
  return v <= good ? 'good' : v > low ? 'low' : 'mid';
};
export const CHECKS = [
  { key: 'studentShare', label: 'Ученик говорит (доля времени)', unit: '%', get: (m) => m.talk.studentShare, rate: (v) => band(v, 50, 35), target: '≥ 50 % (цель 60 %)', weight: 3 },
  { key: 'teacherOther', label: 'Учитель говорит не на языке урока', unit: '%', get: (m) => m.language.teacherOtherShare, rate: (v) => band(v, 30, 60, false), target: '≤ 30 % слов учителя', weight: 2 },
  { key: 'avgTurn', label: 'Средняя реплика учителя', unit: ' сл.', get: (m) => m.turns.avgTeacherWords, rate: (v) => band(v, 20, 35, false), target: '≤ 20 слов' },
  { key: 'monologues', label: 'Монологи учителя ≥ 1 мин', unit: '', get: (m) => m.turns.monologues, rate: (v) => band(v, 1, 3, false), target: '≤ 1 за урок' },
  { key: 'openShare', label: 'Открытые вопросы', unit: '%', get: (m) => m.questions.openShare, rate: (v) => band(v, 40, 20), target: '≥ 40 % вопросов' },
  { key: 'rushed', label: 'Вопрос без паузы (учитель продолжил < 3 с)', unit: '%', get: (m) => m.wait.rushedShare, rate: (v) => band(v, 20, 40, false), target: '≤ 20 % вопросов' },
  { key: 'interruptions', label: 'Перебивания на 10 мин', unit: '', get: (m) => m.interruptions.perTenMin, rate: (v) => band(v, 1, 3, false), target: '≤ 1 на 10 мин' },
  // informative only (not in the lesson score): many „errors” are recognition noise, and not every error should be corrected
  { key: 'reacted', label: 'Реакция на ошибки ученика (справочно)', unit: '%', get: (m) => m.corrections.reactedShare, rate: (v) => band(v, 25, 10), target: '≥ 25 % найденных ошибок', inScore: false },
  { key: 'plan', label: 'Слова листа урока прозвучали (справочно)', unit: '%', get: (m) => m.plan?.coverage ?? null, rate: (v) => band(v, 50, 25), target: '≥ 50 % ключевых слов', inScore: false },
];

export function rateLesson(m) {
  const rated = CHECKS.map((c) => { const v = c.get(m); return { key: c.key, value: v, rate: c.rate(v) }; });
  const scored = rated.filter((r) => r.rate && CHECKS.find((c) => c.key === r.key).inScore !== false);
  // the learner's talk weighs 3, the lesson language 2, the rest 1 (METHODOLOGY_STANDARD: output and input in the target language first)
  const w = (r) => CHECKS.find((c) => c.key === r.key).weight || 1;
  const total = scored.reduce((a, r) => a + w(r) * 2, 0);
  const score = scored.length ? Math.round((scored.reduce((a, r) => a + w(r) * (r.rate === 'good' ? 2 : r.rate === 'mid' ? 1 : 0), 0) / total) * 100) : null;
  return { rated, score };
}

// ── a teacher's week: averages over his lessons with enough text (each lesson weighs the same) ──
export function aggregate(lessons = []) {
  const ok = lessons.filter((l) => l.metrics.enough);
  const avg = (get) => { const xs = ok.map((l) => get(l.metrics)).filter((v) => v != null && !Number.isNaN(v)); return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null; };
  const sum = (get) => ok.reduce((a, l) => a + (get(l.metrics) || 0), 0);
  const values = Object.fromEntries(CHECKS.map((c) => [c.key, avg(c.get)]));
  return {
    lessons: lessons.length, analysed: ok.length, minutes: sum((m) => m.minutes),
    values,
    rates: Object.fromEntries(CHECKS.map((c) => [c.key, c.rate(values[c.key])])),
    extra: {
      questions: sum((m) => m.questions.total), questionsPerTen: avg((m) => m.questions.perTenMin), questionsInLang: avg((m) => m.questions.inLangShare),
      medianWaitMs: avg((m) => m.wait.medianMs), recasts: sum((m) => m.corrections.recasts), explicit: sum((m) => m.corrections.explicit),
      learnerErrors: sum((m) => m.corrections.learnerErrors), teacherErrors: sum((m) => m.teacherErrors), studentOther: avg((m) => m.language.studentOtherShare),
      learnerUsed: avg((m) => m.plan?.learnerUsed ?? null), withSheet: ok.filter((l) => l.metrics.plan).length,
      speechShare: avg((m) => m.talk.speechShare),
      caseKinds: avg((m) => m.grammar?.caseKinds ?? null), tenseKinds: avg((m) => m.grammar?.tenseKinds ?? null), echoLines: sum((m) => m.echoLines),
    },
  };
}

// strengths and growth areas from the rates (the teacher against the targets and the school)
export function strengthsAndGrowth(agg, school) {
  const strengths = []; const growth = [];
  for (const c of CHECKS) {
    const v = agg.values[c.key]; const r = agg.rates[c.key];
    if (r == null) continue;
    const line = { key: c.key, label: c.label, value: v, unit: c.unit, target: c.target, school: school?.values?.[c.key] ?? null };
    if (r === 'good') strengths.push(line); else growth.push({ ...line, rate: r });
  }
  growth.sort((a, b) => (a.rate === 'low' ? 0 : 1) - (b.rate === 'low' ? 0 : 1));
  return { strengths, growth };
}

// examples of one remark across a teacher's lessons: up to `max`, from different lessons first
export function pickExamples(lessons = [], key, max = 5) {
  const pools = lessons.map((l) => (l.metrics.examples[key] || []).map((e) => ({ ...e, lesson: l.ref })));
  const out = [];
  for (let round = 0; out.length < max && pools.some((p) => p.length > round); round += 1) {
    for (const p of pools) { if (p[round] && out.length < max) out.push(p[round]); }
  }
  return out;
}

export { looksEstonian };
