// Teacher-side lesson metrics from an existing lesson transcript (owner 2026-12-10: „контроль качества учителей”).
// Pure functions, no database, no network. Input: the joined transcript of one lesson
// ([{ speaker: 'teacher'|'student', startMs, endMs, text, lang? }]), optionally the lesson's analysis (learner errors,
// speech profile), the texts of the worksheets opened in the lesson and the teacher's own GEC candidates.
// Method, thresholds and limits: docs/TEACHER_QUALITY.md. Every number here is an estimate from speech recognition.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { teacherRecasts, looksEstonian } = require('../lesson-transcriber/analysis.js');
// the transcriber's read-aloud test (profile.py v2 rev. 1 in JavaScript): the same rules, not a copy (§3a.1)
const { readMatcher } = require('../lesson-transcriber/readAloud.js');

export const TURN_GAP_MS = 1500;      // lines of one speaker closer than this are one turn
export const ECHO_MS = 3000;          // a learner line repeating a teacher line this close is the teacher's voice in the learner's microphone
export const WAIT_GOOD_MS = 3000;     // wait time after a question (Rowe 1986: ≥ 3 s)
export const REACT_MS = 15000;        // a teacher reaction to a learner error within this time
export const MONOLOGUE_MS = 60000;    // a teacher turn this long is a monologue
export const MIN_LESSON_MS = 10 * 60000;
export const MIN_LINES = 20;
export const MIN_OWN_MS = 60000;      // corrective moves per 10 min of own speech: only with ≥ 1 min of it
export const SCHOOL_MIN_LESSONS = 4;  // a teacher is compared with the school only with this many lessons (methodist 2026-12-10)
export const LESSON_NORM_MIN = 50;    // own words are compared per 50 min of lesson (§3b: „a lesson (45–60 min)”)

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

// ── prompts (§3a.4, Lyster & Ranta 1997): the teacher makes the learner find the right form himself ──
// elicitation („Kuidas öelda …?”, „Peab …?”), clarification request, metalinguistic clue („Mis kääne?”), repetition of
// the error with a question. A recast gives the form; a prompt does not.
const PROMPT = new RegExp('(?<!\\p{L})(' + [
  'kuidas (?:on )?õigesti', 'kuidas öelda', 'kuidas (?:see|seda) (?:on|öelda|öeldakse)', 'kuidas palun', 'mis vorm', 'mis lõpp', 'mis kääne',
  'mis ajavorm', 'mis ajas', 'mitmus', 'ainsus', 'mõtle', 'proovi (?:veel|uuesti)', 'veel kord', 'uuesti', 'kontrolli', 'kas (?:see )?on õige',
  'kindel', 'mida sa mõtled', 'peab\\s+\\S*\\s*\\?',
  'как правильно', 'как сказать', 'как будет', 'какой падеж', 'какое окончание', 'какая форма', 'какое время', 'подумай', 'попробуй',
  'ещё раз', 'еще раз', 'проверь', 'точно', 'уверен', 'уверена', 'что не так', 'где ошибка', 'в каком падеже',
].join('|') + ')', 'iu');
export function isPrompt(teacherText, learnerText = '') {
  const t = String(teacherText || '').trim();
  if (!t.endsWith('?')) return false;
  if (PROMPT.test(t)) return true;
  // the learner's words again as a question („Ma lähen kooli?”): repetition of the error
  const n = wordsOf(t).length;
  return n >= 2 && n <= 12 && overlap(t, learnerText) >= 0.6 && overlap(learnerText, t) >= 0.6;
}

// ── the learner's level (§3b) ──
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
// teacherOther 🟢 ≤ / 🔴 >; questionsInLang 🟢 ≥; ownShare 🟢 ≥ / 🔴 <; ownWords 🟢 ≥ (per 45–60 min)
export const LEVEL_TARGETS = {
  A1: { teacherOther: [60, 80], questionsInLang: 30, ownShare: [25, 15], ownWords: 150 },
  A2: { teacherOther: [45, 70], questionsInLang: 50, ownShare: [35, 20], ownWords: 250 },
  B1: { teacherOther: [30, 55], questionsInLang: 70, ownShare: [45, 30], ownWords: 400 },
  B2: { teacherOther: [15, 35], questionsInLang: 85, ownShare: [50, 35], ownWords: 600 },
  C1: { teacherOther: [10, 25], questionsInLang: 90, ownShare: [55, 40], ownWords: 800 },
};
export const DEFAULT_LEVEL = 'B1'; // unknown level: the owner's „≥ 70 % Estonian” row, marked „уровень не указан”

// students/<id>.level → 'A1'…'C1' or null („Eelkool” = A1, „emakeel” = C1)
export function parseLevel(level) {
  const s = String(level || '');
  const m = s.toUpperCase().match(/\b(A1|A2|B1|B2|C1|C2)\b/);
  if (m) return m[1] === 'C2' ? 'C1' : m[1];
  if (/eelkool/i.test(s)) return 'A1';
  if (/emakeel/i.test(s)) return 'C1';
  return null;
}
// students/<id>.grade („5. klass”, „9.klass”, „Täiskasvanu”) → the school grade or null
export function gradeOf(grade) {
  const m = String(grade || '').match(/(\d{1,2})\s*\.?\s*(?:klass|кл)/i) || String(grade || '').trim().match(/^(\d{1,2})$/);
  const n = m ? Number(m[1]) : null;
  return n && n >= 1 && n <= 12 ? n : null;
}
// the lesson's level row: the lowest level of its learners; a child (grade ≤ 6, about ≤ 12 years) or the 9th-grade
// exam group uses the row one level lower. students: [{ level, grade }]
export function lessonLevel(students = []) {
  const known = students.map((s) => parseLevel(s?.level)).filter(Boolean);
  if (!known.length) return { row: DEFAULT_LEVEL, level: null, lowered: false, known: false };
  const level = LEVELS[Math.min(...known.map((l) => LEVELS.indexOf(l)))];
  const grades = students.map((s) => gradeOf(s?.grade)).filter((g) => g != null);
  const why = grades.some((g) => g <= 6) ? 'ребёнок' : grades.includes(9) ? '9 кл.' : '';
  const row = why ? LEVELS[Math.max(0, LEVELS.indexOf(level) - 1)] : level;
  return { row, level, lowered: Boolean(why) && row !== level, why, known: true };
}

// ── the learner's speech: own Estonian / read aloud (or repeated after the teacher) / another language (§3a.1–2) ──
// readSources: the texts of the sheets opened in the lesson and in the 14 days before (lessonSources.js, as the
// transcriber). A line's time is shared between its sentences by words.
export function learnerSpeechSplit(lines = [], { lang = 'et', readSources = [] } = {}) {
  const fromSheet = readMatcher(readSources);
  const out = { ownMs: 0, ownWords: 0, readMs: 0, readWords: 0, otherMs: 0, otherWords: 0, ownLines: [], ownTexts: [] };
  let prev = '';
  for (const l of lines) {
    if (l.speaker === 'teacher') { if (String(l.text || '').trim()) prev = String(l.text).trim(); continue; }
    if (l.speaker !== 'student') continue;
    const all = wordsOf(l.text).length;
    if (!all) continue;
    const ms = dur(l);
    if (lineLang(l, lang) !== lang) { out.otherMs += ms; out.otherWords += all; continue; }
    const repeated = prev ? readMatcher([prev]) : () => false;
    let own = 0;
    for (const s of sentencesIn(l.text)) {
      const n = wordsOf(s).length;
      if (!n) continue;
      if (fromSheet(s) || repeated(s)) { out.readWords += n; out.readMs += ms * (n / all); } else { own += n; out.ownTexts.push(s); }
    }
    out.ownWords += own; out.ownMs += ms * (own / all);
    if (own) out.ownLines.push(l);
  }
  return out;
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
  const level = opts.level || lessonLevel([]);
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

  // the learner's own Estonian speech, reading aloud, other language (§3a.1–2)
  const split = learnerSpeechSplit(lines, { lang, readSources: opts.readSources || opts.sheetTexts || [] });

  // corrective moves (§3a.4): recasts (from the analysis, else found here), explicit corrections, prompts — each
  // after a learner line in the lesson language; then uptake: the learner repeats or repairs within 15 s
  const recasts = opts.recasts || (opts.errors ? opts.errors.filter((e) => e.source === 'teacher') : teacherRecasts(transcript, lang));
  recasts.forEach((r) => add('recast', { atMs: r.startMs, student: short(r.said, 120), teacher: short(r.corrected, 120) }));
  const learnerBefore = (t) => S.filter((s) => s.startMs < t.startMs && t.startMs - Math.max(s.startMs, s.endMs) <= REACT_MS && lineLang(s, lang) === lang);
  const explicit = []; const prompts = [];
  T.forEach((t) => {
    const before = learnerBefore(t);
    if (!before.length) return;
    const last = before[before.length - 1];
    const q = sentencesIn(t.text).filter((x) => x.endsWith('?'));
    if (q.some((x) => isPrompt(x, last.text))) {
      prompts.push(t);
      add('prompt', { atMs: t.startMs, student: short(last.text, 120), teacher: short(t.text, 160) });
    } else if (isExplicitCorrection(t.text)) {
      explicit.push(t);
      add('explicit', { atMs: t.startMs, student: short(last.text, 120), teacher: short(t.text, 160) });
    }
  });
  // the moment of a recast: the teacher line that says the corrected words, else just after the learner's line
  const recastAt = (r) => {
    const t = T.find((x) => x.startMs > (r.startMs || 0) && x.startMs - (r.startMs || 0) <= 2 * REACT_MS && overlap(x.text, r.corrected) >= 0.5);
    return t || { startMs: (r.startMs || 0) + 1000, endMs: (r.startMs || 0) + 1000 };
  };
  const realLearner = (l) => lineLang(l, lang) === lang && wordsOf(l.text).some((w) => !BACKCHANNEL.has(w));
  const uptakeAfter = (move, fixed = [], corrected = '') => S.some((l) => l.startMs >= move.startMs && l.startMs - (move.endMs || move.startMs) <= REACT_MS
    && realLearner(l) && (!fixed.length && !corrected ? true : fixed.some((w) => wordsOf(l.text).includes(w)) || overlap(corrected, l.text) >= 0.5));
  let uptake = 0;
  recasts.forEach((r) => { if (uptakeAfter(recastAt(r), changedWords(r.said, r.corrected), r.corrected)) uptake += 1; });
  [...explicit, ...prompts].forEach((t) => { if (uptakeAfter(t)) uptake += 1; });
  const moves = recasts.length + explicit.length + prompts.length;
  // learner errors: only the countable ones (not `unsure`, not dismissed, with a correction), as the CRM shows them
  const learnerErrors = (opts.errors || []).filter((e) => e.source !== 'teacher' && !e.unsure && !e.dismissed && e.said && e.corrected);

  // plan: the opened worksheets' keywords said in the lesson, and those the learner said himself
  const keys = sheetKeywords(opts.sheetTexts || []);
  let plan = null;
  if (keys.length >= 5) {
    const inLang = (l) => lineLang(l, lang) === lang;
    const said = new Set(lines.filter(inLang).flatMap((l) => wordsOf(l.text).filter((w) => w.length >= 5).map(stem)));
    // „learner used”: his own speech only, not the sheet read aloud (§3a.1)
    const learnerSaid = new Set(split.ownTexts.flatMap((x) => wordsOf(x).filter((w) => w.length >= 5).map(stem)));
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
    level,
    lines: lines.length,
    echoLines: transcript.length - lines.length,
    enough: lengthMs >= MIN_LESSON_MS && lines.length >= MIN_LINES && T.length > 0,
    talk: { teacherMin: Math.round(tMs / 6000) / 10, studentMin: Math.round(sMs / 6000) / 10, studentShare: pct(sMs, sMs + tMs), speechShare: pct(Math.min(lengthMs, tMs + sMs), lengthMs),
      studentWordShare: pct(sWords, sWords + tWords) },
    // the scored learner speech: own Estonian (not read aloud, not repeated after the teacher) / all speech time
    learner: { ownShare: pct(split.ownMs, sMs + tMs), ownWords: split.ownWords, ownMin: Math.round(split.ownMs / 6000) / 10,
      ownWordsPerLesson: lengthMs >= MIN_LESSON_MS ? Math.round(split.ownWords * (LESSON_NORM_MIN * 60000) / lengthMs) : null,
      readMin: Math.round(split.readMs / 6000) / 10, readWords: split.readWords, otherMin: Math.round(split.otherMs / 6000) / 10, otherWords: split.otherWords },
    language: { teacherOtherShare: pct(tOther, tWords), studentOtherShare: pct(sOther, sWords) },
    turns: { teacherTurns: tTurns.length, avgTeacherWords: tTurnWords.length ? Math.round(tTurnWords.reduce((a, b) => a + b, 0) / tTurnWords.length) : null,
      monologues: monologues.length },
    questions: { total: questions, open, openShare: pct(open, questions), inLangShare: pct(questionsInLang, questions),
      perTenMin: lengthMs ? Math.round((questions / (lengthMs / 600000)) * 10) / 10 : null },
    wait: { answered: waits.length, medianMs: median(waits), rushed, unanswered, rushedShare: pct(rushed, waits.length + rushed + unanswered) },
    interruptions: { count: interruptions, perTenMin: lengthMs ? Math.round((interruptions / (lengthMs / 600000)) * 10) / 10 : null },
    corrections: { recasts: recasts.length, explicit: explicit.length, prompts: prompts.length, moves, learnerErrors: learnerErrors.length,
      perTenOwnMin: split.ownMs >= MIN_OWN_MS ? Math.round((moves / (split.ownMs / 600000)) * 10) / 10 : null,
      promptShare: moves ? pct(prompts.length, moves) : null, uptake, uptakeShare: moves ? pct(uptake, moves) : null },
    teacherErrors: (opts.teacherErrors || []).length,
    plan,
    grammar: p ? { words: p.words ?? null, caseKinds: p.caseKinds ?? null, tenseKinds: p.tenseKinds ?? null, subordinateShare: p.subordinate?.share ?? null,
      avgSentence: p.sentenceLength?.avg ?? null } : null,
    examples,
  };
}

// ── thresholds (docs/TEACHER_QUALITY.md §3, §3a, §3b): each returns 'good' | 'mid' | 'low' | null (no data) ──
const band = (v, good, low, higherIsBetter = true) => {
  if (v == null || Number.isNaN(v)) return null;
  if (higherIsBetter) return v >= good ? 'good' : v < low ? 'low' : 'mid';
  return v <= good ? 'good' : v > low ? 'low' : 'mid';
};
// t = LEVEL_TARGETS[row] of the lesson's learner (§3b); checks without t do not depend on the level
export const CHECKS = [
  { key: 'ownShare', label: 'Своя эстонская речь ученика (доля времени речи)', unit: '%', get: (m) => m.learner?.ownShare ?? null,
    rate: (v, t) => band(v, t.ownShare[0], t.ownShare[1]), target: (t) => `≥ ${t.ownShare[0]} %`, weight: 3, byLevel: true },
  { key: 'teacherOther', label: 'Учитель говорит не на языке урока', unit: '%', get: (m) => m.language.teacherOtherShare,
    rate: (v, t) => band(v, t.teacherOther[0], t.teacherOther[1], false), target: (t) => `≤ ${t.teacherOther[0]} % слов учителя`, weight: 2, byLevel: true },
  { key: 'monologues', label: 'Монологи учителя ≥ 1 мин', unit: '', get: (m) => m.turns.monologues, rate: (v) => band(v, 1, 3, false), target: () => '≤ 1 за урок' },
  { key: 'openShare', label: 'Открытые вопросы', unit: '%', get: (m) => m.questions.openShare, rate: (v) => band(v, 40, 20), target: () => '≥ 40 % вопросов' },
  { key: 'rushed', label: 'Вопрос без паузы (учитель продолжил < 3 с)', unit: '%', get: (m) => m.wait.rushedShare, rate: (v) => band(v, 20, 40, false), target: () => '≤ 20 % вопросов' },
  { key: 'interruptions', label: 'Перебивания на 10 мин', unit: '', get: (m) => m.interruptions.perTenMin, rate: (v) => band(v, 1, 3, false), target: () => '≤ 1 на 10 мин' },
  // rated, not in the lesson score (§3a.5): the words count overlaps with the scored share; the rest are informative
  { key: 'ownWords', label: 'Своих эстонских слов ученика (на 50 мин урока)', unit: '', get: (m) => m.learner?.ownWordsPerLesson ?? null,
    rate: (v, t) => band(v, t.ownWords, Math.round(t.ownWords / 2)), target: (t) => `≥ ${t.ownWords}`, inScore: false, byLevel: true },
  { key: 'questionsInLang', label: 'Вопросы учителя на эстонском', unit: '%', get: (m) => m.questions.inLangShare,
    rate: (v, t) => band(v, t.questionsInLang, t.questionsInLang - 20), target: (t) => `≥ ${t.questionsInLang} %`, inScore: false, byLevel: true },
  { key: 'corrections', label: 'Исправлений на 10 мин своей речи ученика (справочно)', unit: '', get: (m) => m.corrections.perTenOwnMin,
    rate: (v) => band(v, 2, 1), target: () => '≥ 2 в части Harjuta', inScore: false },
  { key: 'promptShare', label: 'Подсказки среди исправлений (справочно)', unit: '%', get: (m) => m.corrections.promptShare,
    rate: (v) => band(v, 30, 15), target: () => '≥ 30 %', inScore: false },
  { key: 'uptake', label: 'Ученик исправился после исправления, uptake (справочно)', unit: '%', get: (m) => m.corrections.uptakeShare,
    rate: (v) => band(v, 50, 25), target: () => '≥ 50 %', inScore: false },
  { key: 'plan', label: 'Слова листа урока прозвучали (справочно)', unit: '%', get: (m) => m.plan?.coverage ?? null, rate: (v) => band(v, 50, 25), target: () => '≥ 50 % ключевых слов', inScore: false },
];
const checkOf = (key) => CHECKS.find((c) => c.key === key);
export const targetsOf = (level) => LEVEL_TARGETS[level?.row] || LEVEL_TARGETS[DEFAULT_LEVEL];
const POINTS = { good: 2, mid: 1, low: 0 };

export function rateLesson(m) {
  const t = targetsOf(m.level);
  const rated = CHECKS.map((c) => { const v = c.get(m); return { key: c.key, value: v, rate: c.rate(v, t) }; });
  const scored = rated.filter((r) => r.rate && checkOf(r.key).inScore !== false);
  // own Estonian speech weighs 3, the teacher's L1 2, the rest 1 (§3a.5: output and input in the target language first)
  const w = (r) => checkOf(r.key).weight || 1;
  const total = scored.reduce((a, r) => a + w(r) * 2, 0);
  const score = scored.length ? Math.round((scored.reduce((a, r) => a + w(r) * POINTS[r.rate], 0) / total) * 100) : null;
  return { rated, score };
}

// ── a teacher's week: averages over his lessons with enough text (each lesson weighs the same) ──
// rates: each lesson is rated against ITS learner's level, then the points are averaged (🟢 ≥ 1.5, 🔴 < 0.5)
export function aggregate(lessons = []) {
  const ok = lessons.filter((l) => l.metrics.enough);
  const avg = (get) => { const xs = ok.map((l) => get(l.metrics)).filter((v) => v != null && !Number.isNaN(v)); return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null; };
  const sum = (get) => ok.reduce((a, l) => a + (get(l.metrics) || 0), 0);
  const values = Object.fromEntries(CHECKS.map((c) => [c.key, avg(c.get)]));
  const ratedOf = (l) => l.rated || rateLesson(l.metrics).rated;
  const rates = Object.fromEntries(CHECKS.map((c) => {
    const pts = ok.map((l) => ratedOf(l).find((r) => r.key === c.key)?.rate).filter(Boolean).map((r) => POINTS[r]);
    if (!pts.length) return [c.key, null];
    const p = pts.reduce((a, b) => a + b, 0) / pts.length;
    return [c.key, p >= 1.5 ? 'good' : p < 0.5 ? 'low' : 'mid'];
  }));
  // the learners' level rows of the lessons („B1 ×3, A2 ×1”), for the level-dependent targets
  const levels = {};
  ok.forEach((l) => { const k = l.metrics.level?.known ? l.metrics.level.row : '?'; levels[k] = (levels[k] || 0) + 1; });
  return {
    lessons: lessons.length, analysed: ok.length, minutes: sum((m) => m.minutes),
    values, rates, levels,
    extra: {
      questions: sum((m) => m.questions.total), questionsPerTen: avg((m) => m.questions.perTenMin),
      medianWaitMs: avg((m) => m.wait.medianMs), avgTurn: avg((m) => m.turns.avgTeacherWords),
      recasts: sum((m) => m.corrections.recasts), explicit: sum((m) => m.corrections.explicit), prompts: sum((m) => m.corrections.prompts),
      learnerErrors: sum((m) => m.corrections.learnerErrors), teacherErrors: sum((m) => m.teacherErrors), studentOther: avg((m) => m.language.studentOtherShare),
      studentShare: avg((m) => m.talk.studentShare), ownWords: sum((m) => m.learner?.ownWords), readMin: Math.round(sum((m) => m.learner?.readMin) * 10) / 10,
      otherMin: Math.round(sum((m) => m.learner?.otherMin) * 10) / 10, ownMin: Math.round(sum((m) => m.learner?.ownMin) * 10) / 10,
      learnerUsed: avg((m) => m.plan?.learnerUsed ?? null), withSheet: ok.filter((l) => l.metrics.plan).length,
      speechShare: avg((m) => m.talk.speechShare),
      caseKinds: avg((m) => m.grammar?.caseKinds ?? null), tenseKinds: avg((m) => m.grammar?.tenseKinds ?? null), echoLines: sum((m) => m.echoLines),
    },
  };
}

// the school average for comparison: teachers with ≥ SCHOOL_MIN_LESSONS analysed lessons, each teacher weighs the same
// (one teacher's many lessons do not make „the school”); fewer than 2 such teachers → no school average („мало данных”)
export function schoolAverage(teachers = []) {
  const fair = teachers.filter((t) => t.agg.analysed >= SCHOOL_MIN_LESSONS);
  const values = Object.fromEntries(CHECKS.map((c) => {
    const xs = fair.map((t) => t.agg.values[c.key]).filter((v) => v != null);
    return [c.key, fair.length >= 2 && xs.length >= 2 ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null];
  }));
  return { teachers: fair.length, enough: fair.length >= 2, values };
}

// the targets of a teacher's lessons as text: one level → its target; several → „по уровню (B1 ×3, A2 ×1)”
export function targetText(check, agg) {
  if (!check.byLevel) return check.target();
  const rows = Object.keys(agg?.levels || {});
  if (rows.length === 1) return `${check.target(LEVEL_TARGETS[rows[0]] || LEVEL_TARGETS[DEFAULT_LEVEL])} (${rows[0] === '?' ? `уровень не указан, ${DEFAULT_LEVEL}` : rows[0]})`;
  return `по уровню (${rows.map((r) => `${r} ×${agg.levels[r]}`).join(', ')})`;
}

// strengths and growth areas from the rates (the teacher against the targets; the school only with enough data)
export function strengthsAndGrowth(agg, school) {
  const strengths = []; const growth = [];
  const compare = agg.analysed >= SCHOOL_MIN_LESSONS && school?.enough;
  for (const c of CHECKS) {
    const v = agg.values[c.key]; const r = agg.rates[c.key];
    if (r == null) continue;
    const line = { key: c.key, label: c.label, value: v, unit: c.unit, target: targetText(c, agg),
      school: compare ? school.values[c.key] ?? null : null, schoolNote: compare ? '' : 'мало данных' };
    if (r === 'good') strengths.push(line); else growth.push({ ...line, rate: r });
  }
  // scored checks first, then the informative ones; 🔴 before 🟡
  const order = (x) => (checkOf(x.key).inScore === false ? 2 : 0) + (x.rate === 'low' ? 0 : 1);
  growth.sort((a, b) => order(a) - order(b));
  strengths.sort((a, b) => (checkOf(a.key).inScore === false ? 1 : 0) - (checkOf(b.key).inScore === false ? 1 : 0));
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
