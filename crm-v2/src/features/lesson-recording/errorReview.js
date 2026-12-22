// „Pole viga” (owner 2026-11-04): the teacher marks an error the model flagged as not an error. The marks are kept on
// the lesson's first recording (`errorReview.{key}` = { said, corrected, kind, reason, byUid, byName, at, undoneAt?,
// undoneByUid?, undoneByName? }) — outside `analysis`, so a new analysis by the school Mac does not wipe them; an undo
// only adds `undoneAt`, the mark itself stays for the audit. A copy goes to `analyzerFeedback` so the Mac learns from
// it (tools/lesson-transcriber/analysis.js `dismissedPairs`).
// Everything in the CRM that counts or uses the errors reads the analysis through `withErrorReview`: the error list,
// „Pärast tundi” (homework, cards, the parent note), „Tee tööleht vigadest”, the trend, „Rääkimine” and the personal
// worksheet. Dismissed errors are left out there and the topic counts (`focus`) are counted again without them —
// and without the unsure ones („kontrolli salvestisest”, countableErrors.js), which stay in the list for the teacher.
import { countableErrors, isUnsureError } from './countableErrors.js';
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { isSmallRepair } from './correctionNoise.js';

// a short stable id of one flagged error in its lesson (its time, what was said, the correction)
export function errorKey(error = {}) {
  const text = `${Math.round(Number(error.startMs) || 0)}|${error.said || ''}|${error.corrected || ''}`;
  let h1 = 5381; let h2 = 52711;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 33) >>> 0;
    h2 = Math.imul(h2 ^ c, 31) >>> 0;
  }
  return `e${h1.toString(36)}${h2.toString(36)}`;
}

export const isActiveDismissal = (entry) => Boolean(entry && typeof entry === 'object' && entry.at && !entry.undoneAt);

// „Viga” (owner 2026-12-11): the teacher listened to an unsure error („kontrolli salvestisest”) and confirms it is the
// learner's error. Kept in the same `errorReview` map (the rules already allow it) under `c<key>` as
// { confirmedAt, byUid, byName } — without `at`, `said` or `corrected`, so nothing reads it as a „Pole viga” mark
// (isActiveDismissal here, warmup.js, speechGrowth.js, the school Mac's activeDismissal/petPractice).
// A confirmed error loses its unsure marks and counts like any other; „Pole viga” still wins over it.
export const confirmKey = (key) => `c${key}`;
export const isActiveConfirmation = (entry) => Boolean(entry && typeof entry === 'object' && entry.confirmedAt && !entry.undoneAt && !entry.at);
export function confirmationEntry({ user, at = new Date().toISOString() }) {
  return { confirmedAt: at, byUid: user?.uid || '', byName: String(user?.displayName || user?.email || '').replace(/\s+/g, ' ').trim().slice(0, 160) };
}
const confirmed = (error, entry) => {
  const { guard: _guard, ...rest } = error;
  return { ...rest, unsure: false, confirmed: entry };
};

// ── the error topics, counted the same way as the school Mac (analysis.js errorTopicKeys) ──
// the topic keys of the school Mac (analysis.js TOPICS), in plain Estonian for the teacher and the sheet
export const TOPIC_LABEL = {
  order: 'Sõnajärg: tegusõna on teisel kohal',
  cases: 'Kohakäänded: kus? kuhu? kust?',
  form: 'Sõnavormid: kääne ja arv',
  verb: 'Tegusõna vormid',
  missing: 'Puuduvad sõnad',
  extra: 'Liigsed sõnad',
  vocab: 'Sõnavalik',
};
const plain = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()-]+/g, ' ').split(/\s+/).filter(Boolean);
function sameWord(w, x) {
  if (w === x) return true;
  if (w.length <= 2 || x.length <= 2) return false;
  return w.slice(0, 3) === x.slice(0, 3) || (Math.min(w.length, x.length) <= 4 && w.slice(0, 2) === x.slice(0, 2));
}
// The topic of one changed word by what changed — the same rule as the school Mac's pairTopic (tools/lesson-transcriber/
// analysis.js, 22.12.2026; keep both alike): a pronoun's form → cases; a verb's person / tense / infinitive → verb; a
// place / „with” case → cases; any other ending → form. Before, only the new word's last letters were read, so
// „segavad neil → neid” and „kodutööd → kodutöid” became verb forms.
const PRONOUN_FORMS = new Set(['ma', 'mina', 'mind', 'minu', 'mul', 'mulle', 'minul', 'minult', 'minuga', 'minust', 'minule', 'sa', 'sina', 'sind', 'sinu', 'sul', 'sulle', 'sinul', 'sinuga', 'sinust',
  'ta', 'tema', 'teda', 'tal', 'talle', 'temal', 'temalt', 'temaga', 'temast', 'me', 'meie', 'meid', 'meil', 'meile', 'meiega', 'meist', 'te', 'teie', 'teid', 'teil', 'teile', 'teiega', 'teist',
  'nad', 'nemad', 'neid', 'nende', 'neil', 'neile', 'nendega', 'nendest', 'nendele', 'nendel', 'nendes', 'see', 'seda', 'selle', 'sellel', 'sellele', 'sellelt', 'selles', 'sellest', 'sellesse', 'sellega', 'selleks',
  'need', 'mis', 'mida', 'mille', 'millel', 'millele', 'milles', 'millest', 'millega', 'kes', 'keda', 'kelle', 'kellel', 'kellele', 'kellega', 'kellest']);
const VERB_LEMMA_FORMS = new Set(['olema', 'olla', 'olen', 'oled', 'on', 'oleme', 'olete', 'ole', 'olin', 'oli', 'olid', 'olime', 'oleks', 'minema', 'minna', 'lähen', 'lähed', 'läheb', 'läheme', 'lähete', 'lähevad', 'läksin', 'läks',
  'tegema', 'teha', 'teen', 'teed', 'teeb', 'teeme', 'teete', 'teevad', 'tegin', 'tegi', 'tehtud', 'nägema', 'näha', 'näen', 'näeb', 'nägin', 'tulema', 'tulla', 'tulen', 'tuleb', 'tulevad', 'tulin', 'tuli',
  'sööma', 'süüa', 'söön', 'sööb', 'jooma', 'juua', 'joon', 'joob', 'pidama', 'pidada', 'pean', 'peab', 'peavad']);
const VERB_ONLY_END = /(vad|ma|mas|mast|maks|mata|nud|tud|takse|ksin|ksid|ksime|sime|site|des|tes)$/;
const LOCATIVE = /(sse|kku|st|lt|le|ga|s|l)$/;
function suffixes(w, x) {
  let p = 0;
  while (p < w.length && p < x.length && w[p] === x[p]) p += 1;
  return [w.slice(p), x.slice(p)];
}
export function pairTopic(w, x, prev = '') {
  if (PRONOUN_FORMS.has(w) || PRONOUN_FORMS.has(x)) return 'cases';
  if (VERB_LEMMA_FORMS.has(w) && VERB_LEMMA_FORMS.has(x)) return 'verb';
  if (prev === 'ei') return 'verb';
  if (VERB_ONLY_END.test(w) || VERB_ONLY_END.test(x)) return 'verb';
  if (/b$/.test(w) || /b$/.test(x)) return 'verb';
  if (w.length > 4 && x.length > 4 && /(da|ta|ma)$/.test(w) && /(da|ta|ma)$/.test(x)) return 'verb';
  const [a, b] = suffixes(w, x);
  if (b === 't' && !a) return 'form';
  if ((x.length > 4 && LOCATIVE.test(x)) || (w.length > 4 && LOCATIVE.test(w) && a)) return 'cases';
  return 'form';
}
// The catalogue rule of one sure correction (P1, owner 2026-12-16): ruleForFix reads what changed („ostma → osta”
// after „tahan” → „tahan + da-vorm”). The topic keys above stay the coarse buckets every count uses; the rule is the
// precise name the teacher sees and the homework practises. An unsure line (misheard) gets no rule.
// Speech is noisy (ASR + model rewrites; prod check 2026-12-16: about half of the raw rule guesses on lesson errors
// were wrong), so a rule is named only when (1) the correction is a small sure repair (isSmallRepair — the same test
// that lets „õige” show) and (2) the rule belongs to the error's own coarse topic (a case rule for a case error, a
// verb rule for a verb error, a word-order rule for a word-order error). Otherwise no rule: better none than a wrong one.
const NOUN = ['kohakaanded', 'kohakaanded-sees', 'kohakaanded-peal', 'kohanimed', 'ilmautlev-kaasautlev', 'lyhike-sisseutlev', 'omastav',
  'osastav-kogused', 'mitmuse-omastav', 'mitmuse-osastav', 'nimetav-mitmus', 'sihitis', 'rektsioon', 'uhildumine', 'neliteist-kaanet', 'arvsonad', 'astmevaheldus'];
const VERB = ['poorded', 'olema-olevik-eitus', 'lihtminevik', 'lihtminevik-si', 'lihtminevik-i', 'eitus-minevikus', 'tingiv-koneviis', 'taisminevik',
  'enneminevik', 'tahan-hakkan', 'ma-da-tegevusnimi', 'ma-tegevusnime-vormid', 'modaalverbid', 'kaskiv-koneviis', 'tulevik', 'umbisikuline',
  'isikuline-umbisikuline', 'meeldima', 'des-vorm', 'olev-saav', 'ajavormid-tekstis'];
const RULE_TOPICS = { cases: NOUN, form: NOUN, verb: VERB, order: ['sonajarg', 'sonajarg-infostruktuur'] };
export function errorRuleId(e = {}) {
  if (!e?.said || !e?.corrected || isUnsureError(e) || !isSmallRepair(e.said, e.corrected)) return '';
  let id = '';
  try { id = ruleForFix(e.said, e.corrected)?.id || ''; } catch { return ''; }
  return id && errorTopicKeys(e).some((key) => RULE_TOPICS[key]?.includes(id)) ? id : '';
}

export function errorTopicKeys(e = {}) {
  const keys = new Set();
  const kind = String(e.kind || '');
  if (kind.includes('sõnajärg')) keys.add('order');
  if (kind.includes('sõna puudu')) keys.add('missing');
  if (kind.includes('liigne sõna')) keys.add('extra');
  if (kind.includes('sõnavara')) keys.add('vocab');
  if (kind.includes('vorm')) {
    const a = plain(e.said); const b = plain(e.corrected);
    const pairs = a.filter((w) => !b.includes(w)).flatMap((w) => b.filter((x) => !a.includes(x) && sameWord(w, x)).map((x) => [w, x]));
    for (const [w, x] of pairs) keys.add(pairTopic(w, x, a[a.indexOf(w) - 1] || ''));
    if (!pairs.length) keys.add('form');
  }
  return [...keys];
}

// The analysis without the dismissed errors. `dismissedErrors` lists them (with their mark) for the undo; `focus`
// keeps the Mac's topic texts and examples but counts only the errors that stay.
export function applyErrorReview(analysis, review = {}) {
  if (!analysis || !Array.isArray(analysis.errors)) return analysis || null;
  const marks = review && typeof review === 'object' ? review : {};
  const kept = [];
  const dismissed = [];
  for (const error of analysis.errors) {
    const key = errorKey(error);
    if (isActiveDismissal(marks[key])) dismissed.push({ ...error, key, review: marks[key] });
    else kept.push(isUnsureError(error) && isActiveConfirmation(marks[confirmKey(key)]) ? confirmed(error, marks[confirmKey(key)]) : error);
  }
  // unsure errors („kontrolli salvestisest”) stay in the list for the teacher but not in the topic counts: the Mac's
  // `focus` counted them, so the counts are made again here without them (countableErrors.js, 2026-12-10)
  const unsure = kept.filter(isUnsureError);
  if (!dismissed.length && !unsure.length) return { ...analysis, errors: kept, dismissedErrors: [] };
  const counted = countableErrors(kept);
  const focus = Array.isArray(analysis.focus) ? analysis.focus.map((topic) => {
    if (!topic?.key) return topic;
    const left = counted.filter((e) => errorTopicKeys(e).includes(topic.key));
    const same = (x) => (d) => d.said === x.said && d.corrected === x.corrected;
    const gone = (x) => dismissed.some(same(x)) || (unsure.some(same(x)) && !counted.some(same(x)));
    return { ...topic, count: left.length, teacher: left.filter((e) => e.source === 'teacher').length, examples: (topic.examples || []).filter((x) => !gone(x)) };
  }).filter((topic) => !topic?.key || topic.count > 0) : analysis.focus;
  return { ...analysis, errors: kept, dismissedErrors: dismissed, ...(focus ? { focus } : {}) };
}

// a lesson (one recording or joined parts) with its analysis read through the marks; the Mac's own analysis stays
// in `analysisRaw` so the error list can show the dismissed ones and undo them
export function withErrorReview(recording) {
  if (!recording?.analysis || !Array.isArray(recording.analysis.errors)) return recording;
  if (recording.analysisRaw) return recording;
  return { ...recording, analysisRaw: recording.analysis, analysis: applyErrorReview(recording.analysis, recording.errorReview) };
}

const short = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
// the mark written on the recording and the copy for the Mac (analyzerFeedback/{recordingId}_{key})
export function dismissalEntry({ error, reason = '', user, at = new Date().toISOString() }) {
  return {
    said: short(error.said, 600), corrected: short(error.corrected, 600), kind: short(error.kind, 60),
    source: error.source === 'teacher' ? 'teacher' : 'gec', startMs: Math.round(Number(error.startMs) || 0),
    reason: short(reason, 200), byUid: user?.uid || '', byName: short(user?.displayName || user?.email || '', 160), at,
  };
}
export function feedbackEntry({ entry, recording }) {
  const { startMs: _startMs, ...rest } = entry;
  return { ...rest, lang: recording?.language === 'en' ? 'en' : 'et', recordingId: String(recording?.id || '') };
}
