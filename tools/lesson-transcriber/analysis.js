'use strict';
// Didactic analysis of a finished lesson, made on the school Mac with local models (Ollama), nothing leaves the Mac:
//   errors  — every Estonian sentence of the learner is corrected by TartuNLP's Estonian GEC model
//             (tartuNLP/Llammas-base-p1-llama-errors-p2-GEC); a sentence that changed is a likely error
//   summary — a general local model (gemma3) reads the whole lesson and writes for the teacher: what the learner
//             liked, what was hard, what to do next
// Both are guesses of a model and only the teacher (and admins) see them (Firestore rules: a finished recording is
// not readable by the student). Pure helpers here; the Ollama calls are in index.js.

// 2: the summary is written in Russian (gemma3's Estonian had many errors; the teachers read Russian)
// 3: one analysis per lesson — the parts of one invitation on one day (a reload starts a new recording) together
// 4: only real Estonian phrases are checked (owner 2026-10-10: half of the „errors” were recognition noise in English
//    or Portuguese, lists of one word's forms were „corrected” into wrong forms, the summary gave the teacher's words
//    to the learner): lines with unsure words, foreign fragments and form lists are left out; `speech` counts the
//    learner's words and Estonian words the same way, `checked` how many sentences were checked
// 5: the summary retells in its own words (no copied lines) and „meeldis” holds only what went well
// 6: cleaner errors (owner 2026-10-11, Monika's lesson): invented subtitle lines and English noise are left out of
//    old transcripts too; a learner's sentence that repeats the teacher's line (echo, reading after the teacher) or
//    that the learner corrects himself within a few seconds is not judged; a „correction” that rewrites more than
//    half of the sentence is the model's guess and is dropped; every error gets a kind (sõnajärg, vorm, sõna puudu,
//    liigne sõna, sõnavara)
// 7: the teacher's recasts are errors too, and the most reliable ones (the teacher repeats the learner's sentence or
//    word correctly within a few seconds: „Ma lähen raamatukogu.” — „Raamatukokku.”); the summary gets the error
//    topics counted from the errors (word order, cases after a verb, verb forms…) and „raske” starts with them, so
//    the advice is about this learner's real errors, not general words (owner 2026-10-11)
const ANALYSIS_VERSION = 7;
// 2026-12-18 (ASR audit): 60 cut a long B1 lesson after ~40 minutes (5 of 105 lessons); 200 covers a 90-minute lesson.
// The GEC model is local (one call ≈ 1–2 s at night), the second look reads the errors, not the sentences.
const MAX_SENTENCES = 200;
const MAX_TRANSCRIPT_CHARS = 60000;

const CYRILLIC = /[а-яё]/i;
const words = (s) => String(s || '').split(/\s+/).filter(Boolean);
const clock = (ms) => { const s = Math.floor((ms || 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// words that are not Estonian: recognition noise of the transcriber in a mixed lesson comes out as English or
// Portuguese fragments tagged as Estonian („The bovli out of the book”, „Minera é sra do pojo”)
const FOREIGN_WORDS = new Set(['the', 'you', 'i', "i'm", 'im', 'it', "it's", 'is', 'are', 'and', 'to', 'of', 'out', 'way', 'get', 'got', 'be', 'able', 'want', "don't", 'dont', 'know', 'yeah', 'guys', 'my', 'what', 'this', 'that', 'with', 'for', 'right', 'down', 'from', 'were', 'was', 'will', "i'll", 'still', 'dear', 'okay', 'ok', 'oh', 'so', 'yes', 'here', 'there', 'they', 'we', 'he', 'she', 'not', 'but', 'have', 'has', 'can', 'do', 'é', 'de', 'que', 'em', 'um', 'uma', 'por', 'para', 'com', 'sra', 'eu']);
const NOT_ESTONIAN_LETTERS = /[éèêëçãâàáíóúñwxyqc]|'/i;
const letterWords = (s) => String(s || '').toLocaleLowerCase('et').split(/\s+/).map((w) => w.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, '')).filter(Boolean);
function looksEstonian(text) {
  const list = letterWords(text);
  if (!list.length || NOT_ESTONIAN_LETTERS.test(text)) return false;
  const foreign = list.filter((w) => FOREIGN_WORDS.has(w)).length;
  return foreign === 0 || foreign / list.length < 0.34;
}
// a list of one word's forms read from a table („käsi, käe, kätt”, „Jõgi jõe jõge”): not a sentence to correct
function isFormList(text) {
  const pieces = String(text).split(',').map((x) => x.trim()).filter(Boolean);
  if (pieces.length >= 2 && pieces.every((x) => words(x).length <= 1)) return true;
  const list = letterWords(text);
  return list.length >= 2 && list.length <= 4 && list.every((w) => w.slice(0, 2) === list[0].slice(0, 2));
}

// the learner's sentences in the lesson language (older lines have no `lang`: those without Cyrillic count),
// at least two words, at most MAX_SENTENCES; `unsure` when the line had words the transcriber was unsure of
// with the EKI level vocabularies (`forms`): misheard Estonian has several words that do not exist („Ja tolge need
// pisud”); a learner's real error usually has one („Olulik näitaja”), so at most one unknown word is allowed
// 2026-12-18 (ASR audit): two or more unknown words is also how a weak learner (A1/A2) speaks, so dropping those
// sentences hid exactly the weakest learners' errors. Now: ≤ 1 unknown word → 'ok'; more, but at most half of the
// words → 'unsure' (judged, the error goes to „kontrolli salvestisest”, not counted, not in homework/Harjuta);
// more than half unknown → 'no' (mostly words that do not exist: the recogniser's guess, not judged).
function vocabularyCheck(text, forms) {
  if (!forms) return 'ok';
  const list = letterWords(text).filter((w) => w.length > 1);
  if (!list.length) return 'no';
  const unknown = list.filter((w) => !wordLevel(w, forms)).length;
  if (unknown / list.length > 0.5) return 'no';
  return unknown <= 1 ? 'ok' : 'unsure';
}
const knownEnough = (text, forms) => vocabularyCheck(text, forms) === 'ok';

// word overlap of two sentences (0…1, of the shorter one), for echoes and self-corrections
const bag = (s) => plain(s).split(' ').filter(Boolean);
// the same word, maybe in another form (raamatukogu ~ raamatukokku, pood ~ poe, sõbrad ~ sõpru); short words exactly
function sameWord(w, x) {
  if (w === x) return true;
  if (w.length <= 2 || x.length <= 2) return false;
  return w.slice(0, 3) === x.slice(0, 3) || (Math.min(w.length, x.length) <= 4 && w.slice(0, 2) === x.slice(0, 2));
}
// `b` repairs `a`: a word of `a` comes back in another form, or the same words come in another order
// („Ma lähen poodi. Ma lähen kooli.” are two sentences, „Esimene ma valin pood. Esimeseks ma valin poe.” a repair)
function repairs(a, b) {
  const A = bag(a); const B = bag(b);
  if (A.some((w) => !B.includes(w) && B.some((x) => x !== w && sameWord(w, x)))) return true;
  return A.length === B.length && [...A].sort().join(' ') === [...B].sort().join(' ');
}
// how many words of `a` are in `b` (in some form)
const matched = (a, b) => { const B = bag(b); return bag(a).filter((w) => B.some((x) => sameWord(w, x))).length; };
const UNSURE_SHARE = 1 / 3; // more unsure words than this share (and more than one) → the sentence is misheard, not judged
const ECHO_MS = 20000; // the learner repeats the teacher's line within this time
const SELF_FIX_MS = 30000; // the learner says the sentence again, corrected, within this time (the teacher may help between)

// isRead (readAloud.js readMatcher, 2026-12-10): a sentence read aloud from the lesson's worksheets is not judged
function learnerSentences(transcript = [], lang = 'et', forms = null, { isRead = null } = {}) {
  const all = rawLearnerSentences(transcript, lang, forms, isRead);
  const teacher = transcript.filter((l) => l.speaker === 'teacher');
  return all.filter((s, i) => {
    // an echo: the teacher said (almost) the same just before — repeating or reading after the teacher
    const n = bag(s.text).length;
    if (n >= 3 && teacher.some((t) => t.startMs <= s.startMs && s.startMs - t.startMs <= ECHO_MS && plain(t.text).length && matched(s.text, t.text) / n >= 0.8 && bag(t.text).length >= n - 1)) return false;
    // a self-correction: the learner's next sentence soon after is the same sentence said differently
    const next = all[i + 1];
    const m = next ? bag(next.text).length : 0;
    if (next && n >= 2 && m >= 2 && next.startMs - s.startMs <= SELF_FIX_MS && plain(next.text) !== plain(s.text) && matched(s.text, next.text) / Math.max(n, m) >= 0.6 && repairs(s.text, next.text)) return false;
    return true;
  }).slice(0, MAX_SENTENCES);
}

// isRead is applied here, before the cap: sheet sentences read aloud must not use up the places of the learner's own
function rawLearnerSentences(transcript = [], lang = 'et', forms = null, isRead = null) {
  const out = [];
  for (const line of transcript) {
    if (line.speaker !== 'student') continue;
    if (line.lang ? line.lang !== lang : CYRILLIC.test(line.text)) continue;
    // 2026-12-10 (analyzer check): a line with words the transcriber was unsure of is no longer skipped whole — about
    // half of a learner's lines have one, and exactly there the learner's real errors were. Per sentence: too many unsure
    // words (more than a third, and more than one) → misheard, not judged; a few → judged, and its error is marked
    // `unsure` (the CRM shows „kontrolli salvestisest” and keeps it out of homework, Harjuta and the after-lesson list)
    const unsureAt = new Set(Array.isArray(line.unsure) ? line.unsure : []);
    let first = 0; // index of the sentence's first word in `line.text.split(' ')` (lib.js parseWhisperJson)
    for (const sentence of String(line.text).split(/(?<=[.!?…])\s+/)) {
      const n = sentence.split(' ').length;
      const unsure = [...unsureAt].filter((i) => i >= first && i < first + n).length;
      first += n;
      const text = sentence.trim();
      if (words(text).length < 2 || CYRILLIC.test(text) || !/\p{L}/u.test(text)) continue;
      if (unsure > 1 && unsure / words(text).length > UNSURE_SHARE) continue;
      const vocab = lang === 'et' ? vocabularyCheck(text, forms) : 'ok';
      if (lang === 'et' && (!looksEstonian(text) || isFormList(text) || vocab === 'no')) continue;
      if (isRead && isRead(text)) continue;
      // the Estonian part of a mixed phrase (lib.js estonianRuns, 2026-12-18) is a second model's reading: always „kontrolli”
      // a teacher-corrected line (transcriptCorrections, accuracy.js applyCorrections) is ground truth: never „kontrolli”
      // a chunk the language detector leaned to Russian on but kept in Estonian (`langUnsure`, 2026-12-21): „kontrolli”
      out.push({ startMs: line.startMs, text, unsure: line.corrected === true ? false : (unsure > 0 || line.mixed === true || line.langUnsure === true || vocab === 'unsure') });
      if (out.length >= MAX_SENTENCES * 2) return out;
    }
  }
  return out;
}

// a correction counts only when words changed, not just punctuation or capitals
const plain = (s) => words(String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()-]+/g, ' ')).join(' ');
function isCorrection(said, corrected) {
  const a = plain(said);
  const b = plain(corrected);
  return Boolean(a && b) && a !== b;
}

// The GEC model's answer as an error: null when nothing changed or when the „correction” rewrote more than half of
// the words (then it guessed a different sentence: „Esimene ma saan pood” → „Esimene, kust ma saan poe”), else the
// kind of change
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}
function errorKind(said, corrected) {
  const a = bag(said); const b = bag(corrected);
  const kinds = [];
  const gone = a.filter((w) => !b.includes(w)); const added = b.filter((w) => !a.includes(w));
  const formOf = gone.filter((w) => added.some((x) => sameWord(w, x)));
  const otherGone = gone.filter((w) => !formOf.includes(w));
  const otherAdded = added.filter((x) => !formOf.some((w) => sameWord(w, x)));
  // the order of the words both sentences have (in some form) changed
  const keyOf = (list) => list.map((w) => w.slice(0, 3));
  const common = a.filter((w) => b.some((x) => sameWord(w, x)));
  const inB = b.filter((x) => a.some((w) => sameWord(w, x)));
  if (common.length > 1 && lcs(keyOf(common), keyOf(inB)) < Math.min(common.length, inB.length)) kinds.push('sõnajärg');
  if (formOf.length) kinds.push('vorm');
  if (otherGone.length && otherAdded.length) kinds.push('sõnavara');
  else if (otherAdded.length) kinds.push('sõna puudu');
  else if (otherGone.length) kinds.push('liigne sõna');
  return kinds.join(', ') || 'vorm';
}
function judgeCorrection(said, corrected) {
  if (!isCorrection(said, corrected)) return null;
  const n = bag(said).length;
  if (n >= 3 && matched(said, corrected) / n < 0.5) return null;
  return { kind: errorKind(said, corrected) };
}

// ── the teacher's recasts ──
const RECAST_MS = 20000;
const sentencesIn = (text) => String(text || '').split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);
function replaceWord(text, from, to) {
  const re = new RegExp(`(^|[^\\p{L}])${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'iu');
  return re.test(text) ? text.replace(re, (m, pre) => `${pre}${to}`) : '';
}
// `x` is the base of the longer word `w` (neljapäev ~ neljapäevane, Tallinna ~ Tallinnasse): the same start, two letters more
const baseOf = (x, w) => w.length - x.length >= 2 && w.startsWith(x);
function teacherRecasts(transcript = [], lang = 'et', forms = null) {
  const learner = rawLearnerSentences(transcript, lang, null);
  const teacher = transcript.filter((l) => l.speaker === 'teacher' && (l.lang ? l.lang === lang : !CYRILLIC.test(l.text)));
  const out = [];
  for (const s of learner) {
    const n = bag(s.text).length;
    if (n < 2) continue;
    let corrected = '';
    for (const line of teacher.filter((l) => l.startMs > s.startMs && l.startMs - s.startMs <= RECAST_MS)) {
      for (const t of sentencesIn(line.text)) {
        const m = bag(t).length;
        // a question is not a recast; misheard teacher speech („Eesmärkide tell”) has words that do not exist
        if (!m || plain(t) === plain(s.text) || CYRILLIC.test(t) || /\?/.test(t) || !knownEnough(t, forms)) continue;
        // the whole sentence again, corrected
        if (m >= 2 && m <= n + 4 && matched(s.text, t) / n >= 0.5 && matched(t, s.text) / m >= 0.5 && judgeCorrection(s.text, t)) { corrected = t; break; }
        // only the corrected word, one word alone („Raamatukokku.”, „Järgmiseks.”)
        if (m === 1) {
          // the teacher naming the base of the learner's longer word („Pühapäevane turg” — „Pühapäev.”) explains,
          // it does not correct (22.12.2026): such a word is not a recast
          const pair = bag(s.text).flatMap((w) => bag(t).filter((x) => x !== w && sameWord(w, x) && x.length >= 3 && !baseOf(x, w)).map((x) => [w, x]))[0];
          const fixed = pair ? replaceWord(s.text, pair[0], pair[1]) : '';
          if (fixed && plain(fixed) !== plain(s.text)) { corrected = fixed; break; }
        }
      }
      if (corrected) break;
    }
    if (corrected) out.push({ startMs: s.startMs, said: s.text, corrected, kind: errorKind(s.text, corrected), source: 'teacher', ...(s.unsure ? { unsure: true } : {}) });
  }
  return out;
}

// A teacher's „recast” holds only when the words the teacher changed survive the GEC model (brain check 18.12.2026):
// misheard teacher speech or a teacher explaining a word („Ta lihtsalt pärast lugemine raamatuid” for the learner's
// correct „… loeb raamatuid”, „kättesaadavad” → „kätesse”) made a correct sentence the learner's error. gecOut = the GEC
// model's answer for e.corrected; '' (no model) keeps the recast.
function recastHolds(e, gecOut) {
  if (!gecOut || !isCorrection(e.corrected, gecOut)) return true;
  const said = bag(e.said); const fixed = bag(gecOut);
  const changed = bag(e.corrected).filter((w) => !said.includes(w));
  return changed.every((w) => fixed.includes(w));
}

// ── error topics for the teacher (counted, with examples) ──
const TOPICS = {
  order: 'Порядок слов: глагол на втором месте (Õhtuti teen ma…, Kuna…, ei tulnud ma)',
  cases: 'Падеж после глагола и места: kuhu? kus? kust? kellega? (lähen raamatukokku, ostan poest)',
  verb: 'Формы глагола: время, лицо, ma-/da-инфинитив',
  form: 'Формы слов: падеж и число (palju sõpru, valin poe)',
  missing: 'Пропущенные слова (on, et, see, oma)',
  extra: 'Лишние слова',
  vocab: 'Выбор слова',
};
// The topic of one changed word, by what changed (22.12.2026: the old test looked only at the new word's last letters,
// so „segavad neil → neid” and „kodutööd → kodutöid” became verb forms because they end in -d). The same rule is in
// crm-v2/src/features/lesson-recording/errorReview.js (pairTopic) — keep both alike.
//   a pronoun's form (neil → neid, mind → minult)            → cases
//   a verb's person / tense / infinitive (tahab → tahavad,
//   tegema → teha, puhkata → puhata, meeldib → meeldivad)    → verb
//   a place / with case (reisis → reisile, kool → kooli is form) → cases
//   any other ending (kodutööd → kodutöid, sünnipäev → -päeva) → form
const PRONOUN_FORMS = new Set(['ma', 'mina', 'mind', 'minu', 'mul', 'mulle', 'minul', 'minult', 'minuga', 'minust', 'minule', 'sa', 'sina', 'sind', 'sinu', 'sul', 'sulle', 'sinul', 'sinuga', 'sinust',
  'ta', 'tema', 'teda', 'tal', 'talle', 'temal', 'temalt', 'temaga', 'temast', 'me', 'meie', 'meid', 'meil', 'meile', 'meiega', 'meist', 'te', 'teie', 'teid', 'teil', 'teile', 'teiega', 'teist',
  'nad', 'nemad', 'neid', 'nende', 'neil', 'neile', 'nendega', 'nendest', 'nendele', 'nendel', 'nendes', 'see', 'seda', 'selle', 'sellel', 'sellele', 'sellelt', 'selles', 'sellest', 'sellesse', 'sellega', 'selleks',
  'need', 'mis', 'mida', 'mille', 'millel', 'millele', 'milles', 'millest', 'millega', 'kes', 'keda', 'kelle', 'kellel', 'kellele', 'kellega', 'kellest']);
const VERB_LEMMA_FORMS = new Set(['olema', 'olla', 'olen', 'oled', 'on', 'oleme', 'olete', 'ole', 'olin', 'oli', 'olid', 'olime', 'oleks', 'minema', 'minna', 'lähen', 'lähed', 'läheb', 'läheme', 'lähete', 'lähevad', 'läksin', 'läks',
  'tegema', 'teha', 'teen', 'teed', 'teeb', 'teeme', 'teete', 'teevad', 'tegin', 'tegi', 'tehtud', 'nägema', 'näha', 'näen', 'näeb', 'nägin', 'tulema', 'tulla', 'tulen', 'tuleb', 'tulevad', 'tulin', 'tuli',
  'sööma', 'süüa', 'söön', 'sööb', 'jooma', 'juua', 'joon', 'joob', 'pidama', 'pidada', 'pean', 'peab', 'peavad']);
// verb endings that a noun does not have (a noun ends in -d / -s / -n too, so those decide nothing alone)
const VERB_ONLY_END = /(vad|ma|mas|mast|maks|mata|nud|tud|takse|ksin|ksid|ksime|sime|site|des|tes)$/;
const INFINITIVE = /(da|ta|a)$/;
const LOCATIVE = /(sse|kku|st|lt|le|ga|s|l)$/;
function suffixes(w, x) {
  let p = 0; while (p < w.length && p < x.length && w[p] === x[p]) p += 1;
  return [w.slice(p), x.slice(p)];
}
// prev: the word before the learner's word („ei jõu” → „ei jõua” is a verb form)
function pairTopic(w, x, prev = '') {
  if (PRONOUN_FORMS.has(w) || PRONOUN_FORMS.has(x)) return 'cases';
  if (VERB_LEMMA_FORMS.has(w) && VERB_LEMMA_FORMS.has(x)) return 'verb';
  if (prev === 'ei') return 'verb';
  if (VERB_ONLY_END.test(w) || VERB_ONLY_END.test(x)) return 'verb';
  // person endings of one verb: tahab → tahan, meeldib → meeldivad (-b is not a noun ending)
  if (/b$/.test(w) || /b$/.test(x)) return 'verb';
  // two infinitives (puhkata → puhata, sõitma → sõita)
  if (w.length > 4 && x.length > 4 && /(da|ta|ma)$/.test(w) && /(da|ta|ma)$/.test(x)) return 'verb';
  const [a, b] = suffixes(w, x);
  // a partitive -t (vabadus → vabadust) is a form; a place / „with” case in either word is a case
  if (b === 't' && !a) return 'form';
  if ((x.length > 4 && LOCATIVE.test(x)) || (w.length > 4 && LOCATIVE.test(w) && a)) return 'cases';
  return 'form';
}
function errorTopicKeys(e) {
  const keys = new Set();
  const kind = String(e.kind || '');
  if (kind.includes('sõnajärg')) keys.add('order');
  if (kind.includes('sõna puudu')) keys.add('missing');
  if (kind.includes('liigne sõna')) keys.add('extra');
  if (kind.includes('sõnavara')) keys.add('vocab');
  if (kind.includes('vorm')) {
    const a = bag(e.said); const b = bag(e.corrected);
    const pairs = a.filter((w) => !b.includes(w)).flatMap((w) => b.filter((x) => !a.includes(x) && sameWord(w, x)).map((x) => [w, x]));
    for (const [w, x] of pairs) keys.add(pairTopic(w, x, a[a.indexOf(w) - 1] || ''));
    if (!pairs.length) keys.add('form');
  }
  return [...keys];
}
// the topics count only sure errors: an unsure one („kontrolli salvestisest”) stays in the list but not in the counts
// (as the CRM counts them, countableErrors.js); 22.12.2026: the Mac counted them, so „raske” said „13 раз” for 3 sure ones
const sureError = (e) => e && e.unsure !== true && !(Array.isArray(e.unsure) && e.unsure.length);
function errorTopics(errors = [], limit = 4) {
  const map = new Map();
  for (const e of errors.filter(sureError)) for (const key of errorTopicKeys(e)) {
    const item = map.get(key) || { key, topic: TOPICS[key], count: 0, teacher: 0, examples: [] };
    item.count += 1;
    if (e.source === 'teacher') item.teacher += 1;
    if (item.examples.length < 2 || (e.source === 'teacher' && !item.examples.some((x) => x.source === 'teacher'))) {
      item.examples = [...item.examples, { said: e.said, corrected: e.corrected, source: e.source || 'gec' }].sort((x, y) => (y.source === 'teacher') - (x.source === 'teacher')).slice(0, 2);
    }
    map.set(key, item);
  }
  return [...map.values()].sort((a, b) => b.teacher - a.teacher || b.count - a.count).slice(0, limit);
}
const focusLine = (t) => `${t.topic} — ${t.count} раз: ${t.examples.map((x) => `«${x.said}» → «${x.corrected}»`).join('; ')}`.slice(0, 300);
// the words by which a model's own „raske” line is about a counted topic (it is told the topics, so it often says the
// same again: 22.12.2026 „Формы глагола … 13 раз” and then „Трудности с глагольными формами …”)
const TOPIC_WORDS = {
  order: /порядок слов|порядк[еа] слов|глагол\S* на втором|инверси/i,
  cases: /падеж|kuhu|kust|местн/i,
  verb: /глагол|инфинитив|спряжени|ma-|da-/i,
  form: /падеж|числ[оа]|форм\S* (сло|сущ|прил)|окончани/i,
  missing: /пропущ|пропуск/i,
  extra: /лишн/i,
  vocab: /выбор\S* слов|лексик|словар/i,
};
// the summary's „raske” starts with the counted topics (at most 3), the model's own points follow unless they repeat a
// topic already there
function withFocus(summary, topics = []) {
  const shown = topics.filter((t) => t.count >= 2).slice(0, 3);
  const lines = shown.map(focusLine);
  if (!lines.length) return summary;
  const base = summary || { kokkuvote: '', meeldis: [], raske: [], jargmiseks: [] };
  const repeats = (line) => shown.some((t) => TOPIC_WORDS[t.key] && TOPIC_WORDS[t.key].test(line));
  return { ...base, raske: [...lines, ...(base.raske || []).filter((line) => !repeats(line))].slice(0, 5) };
}

// ── teachers' „Pole viga” (owner 2026-11-04) ──
// A teacher marks a flagged error as not an error on the student card; the CRM stores a copy in `analyzerFeedback`
// (said, corrected, recordingId…). The same correction (said → corrected, compared without capitals and punctuation)
// dismissed in at least FEEDBACK_MIN different lessons is the model's habit, not the learner's error: it is skipped.
const FEEDBACK_MIN = 2;
const feedbackPair = (said, corrected) => `${plain(said)}→${plain(corrected)}`;
function dismissedPairs(items = [], min = FEEDBACK_MIN) {
  const lessons = new Map();
  for (const x of items) {
    if (!x?.said || !x?.corrected) continue;
    const key = feedbackPair(x.said, x.corrected);
    if (!lessons.has(key)) lessons.set(key, new Set());
    lessons.get(key).add(x.recordingId || `${lessons.get(key).size}`);
  }
  return new Set([...lessons].filter(([, ids]) => ids.size >= min).map(([key]) => key));
}
const isDismissed = (pairs, said, corrected) => Boolean(pairs?.size) && pairs.has(feedbackPair(said, corrected));

const GEC_PROMPT = (sentence) => `### Instruction:\nReply with a corrected version of the input sentence in Estonian with all grammatical and spelling errors fixed. If there are no errors, reply with a copy of the original sentence.\n\n### Input:\n${sentence}\n\n### Response:\n`;

function summaryPrompt(transcript = [], topics = []) {
  let text = transcript.map((l) => `[${clock(l.startMs)}] ${l.speaker === 'student' ? 'Õpilane' : l.speaker === 'room' ? 'Klass' : 'Õpetaja'}: ${l.text}`).join('\n');
  if (text.length > MAX_TRANSCRIPT_CHARS) text = `${text.slice(0, MAX_TRANSCRIPT_CHARS)}\n[…]`;
  return `Ты опытный методист, преподаватель эстонского языка как второго. Ниже расшифровка урока эстонского языка (автоматическое распознавание речи, возможны ошибки распознавания). «Õpilane» — ученик, «Õpetaja» — учитель.${transcript.some((l) => l.speaker === 'room') ? ' «Klass» — речь в классе, где голоса не разделены: не приписывай её ученику.' : ''} Родной язык ученика обычно русский.

Напиши учителю короткий разбор урока на русском языке в виде JSON, только JSON, без другого текста:
{"kokkuvote": "2-3 предложения о том, что было на уроке", "meeldis": ["что ученику понравилось или где он был активен — с доказательством из текста"], "raske": ["что было трудно: где ученик запинался, переходил на русский, отвечал односложно"], "jargmiseks": ["2-3 конкретных совета на следующий урок"]}
Пиши своими словами, коротко (одно предложение на пункт), не копируй реплики целиком. В «meeldis» — только то, что у ученика получилось или где он был активен (не трудности). В «raske» — конкретные языковые трудности (какие формы, слова, темы). В «jargmiseks» — что делать на следующем уроке, без цитат. Опирайся только на реплики с пометкой «Õpilane»; слова учителя («Õpetaja») никогда не приписывай ученику. Списки форм одного слова («käsi, käe, kätt») — это чтение таблицы, а не ошибки речи. Обрывки на английском или другом языке — скорее всего ошибки распознавания, не делай по ним выводов. В каждом пункте не больше двух отметок времени вида 12:34. Не придумывай того, чего нет в тексте. Технические проблемы со связью не анализируй. Если доказательств нет, оставь список пустым.

${topics.length ? `Проверенные факты об ошибках ученика (посчитаны по уроку, на них опирай «raske» и «jargmiseks»; советы — конкретно по этим темам, с примером исправления):
${topics.map((t) => `- ${focusLine(t)}`).join('\n')}

` : ''}Расшифровка:
${text}`;
}

// The model's JSON answer → an object (null when there is none). gemma3 with format:'json' gives bare JSON; gemma4 and
// qwen3 answer nothing with format:'json' in Ollama 0.40 (2026-12-10), so they are asked without it and wrap the JSON
// in a ```json fence, sometimes with words around it and, for the gap sentences, a note and a second „corrected”
// block after it (2026-12-11): the fences are dropped and the first whole {...} object is taken.
function firstObject(t) {
  for (let start = t.indexOf('{'); start >= 0; start = t.indexOf('{', start + 1)) {
    let depth = 0; let inString = false; let escaped = false;
    for (let i = start; i < t.length; i += 1) {
      const c = t[i];
      if (inString) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === '"') inString = false; continue; }
      if (c === '"') inString = true;
      else if (c === '{') depth += 1;
      else if (c === '}' && --depth === 0) { try { return JSON.parse(t.slice(start, i + 1)); } catch { break; } }
    }
  }
  return null;
}
function jsonOf(raw) {
  if (raw && typeof raw === 'object') return raw;
  const t = String(raw ?? '').replace(/```(?:json)?/gi, '').trim();
  try { return JSON.parse(t); } catch { /* cut out below */ }
  const object = firstObject(t);
  if (object) return object;
  // a bare list of sentences with words around it
  const a = t.indexOf('['); const b = t.lastIndexOf(']');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch { /* not JSON */ } }
  return null;
}
// models that think and ignore format:'json' (see jsonOf): asked without format and with thinking off
const FENCED_JSON_MODEL = /^(gemma4|qwen3)/i;
// the /api/generate body for a JSON answer from this model; gemma3 keeps format:'json' exactly as before
function jsonRequest(model, body = {}) {
  return FENCED_JSON_MODEL.test(String(model || '')) ? { model, ...body, think: false } : { model, ...body, format: 'json' };
}

// the model's JSON → a small, safe shape (strings only, short, a few items)
function parseSummary(raw) {
  const data = jsonOf(raw);
  if (!data || typeof data !== 'object') return null;
  const str = (v, max = 600) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const list = (v) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, 5) : []);
  // gemma4 now and then misspells a key („jargmaks”, „järgmiseks” for „jargmiseks”, 2026-12-11): a key is found by its
  // start, without diacritics, when the exact one is missing
  const plain = (k) => String(k).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const field = (name, start) => (name in data ? data[name] : data[Object.keys(data).find((k) => plain(k).startsWith(start))]);
  const summary = { kokkuvote: str(field('kokkuvote', 'kokku')), meeldis: list(field('meeldis', 'meeld')), raske: list(field('raske', 'rask')), jargmiseks: list(field('jargmiseks', 'jarg')) };
  return summary.kokkuvote || summary.meeldis.length || summary.raske.length || summary.jargmiseks.length ? summary : null;
}
// a summary the teacher can use: the overview and advice for the next lesson are there („meeldis” may be empty by design)
const summaryComplete = (s) => Boolean(s && s.kokkuvote && s.jargmiseks.length);
// ask(attempt) → the model's raw answer. gemma4 now and then stops early or skips „jargmiseks” (1 of 4 lessons,
// 2026-12-10): an unparsable or incomplete answer is asked once more. A failing first call throws as before; a
// failing second one keeps the first answer.
async function askSummary(ask) {
  const first = parseSummary(await ask(0));
  if (summaryComplete(first)) return first;
  const second = parseSummary(await Promise.resolve().then(() => ask(1)).catch(() => ''));
  if (summaryComplete(second)) return second;
  return first || second;
}

// The parts of one lesson: recordings of the same invitation started on the same (local) day, in time order. Their
// lines are joined with each part's times moved by its start (the CRM joins them the same way: lessonTimeline.js).
const localDay = (iso) => { const d = new Date(iso || ''); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function lessonParts(rec, all = []) {
  const day = localDay(rec.startedAt);
  return all.filter((r) => r.id === rec.id || (rec.invitationId && r.invitationId === rec.invitationId && localDay(r.startedAt) === day))
    .sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
}
function joinedTranscript(parts = []) {
  const t0 = Date.parse(parts[0]?.startedAt || '') || 0;
  return parts.flatMap((part) => {
    const shift = Math.max(0, (Date.parse(part.startedAt || '') || t0) - t0);
    return (part.transcript || []).map((l) => ({ ...l, startMs: (l.startMs || 0) + shift, endMs: (l.endMs || 0) + shift }));
  }).filter((l) => cleanText(l.text) && !isEnglishNoise(l.text, l.lang || 'et'));
}
// a lesson is analysed once all its parts are finished (done or failed)
const partsFinished = (parts) => parts.every((p) => p.status === 'done' || p.status === 'failed');

// ── level filter for what the models write (didactics/levels.js + the EKI level vocabularies, docs/DIDACTIC_ENGINE.md)
// The CRM's ES modules are loaded once (dynamic import); in the installed copy they sit in ./didactics, in the
// repository in crm-v2/src/features/worksheet-studio/didactics.
const fs = require('node:fs');
const { cleanText, isEnglishNoise, speakingTime } = require('./lib');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const DIDACTICS_DIRS = [process.env.DIDACTICS_DIR, path.join(__dirname, 'didactics'), path.join(__dirname, '../../crm-v2/src/features/worksheet-studio/didactics')].filter(Boolean);
let didactics = null;
async function loadDidactics() {
  if (didactics) return didactics;
  const dir = DIDACTICS_DIRS.find((d) => fs.existsSync(path.join(d, 'levels.js')));
  if (!dir) return null;
  const levels = await import(pathToFileURL(path.join(dir, 'levels.js')).href);
  // one file per level (levelForms.A1.json … levelForms.C1.json)
  const forms = {};
  for (const level of FORM_LEVELS) {
    try { forms[level] = new Set(String(JSON.parse(fs.readFileSync(path.join(dir, `levelForms.${level}.json`), 'utf8')).forms || '').split('\n')); } catch { /* level missing */ }
  }
  // EKI's grammar profile (grammarProfile.json): per level the topics with their „oskab” statement
  let grammarProfile = null;
  try { grammarProfile = JSON.parse(fs.readFileSync(path.join(dir, 'grammarProfile.json'), 'utf8')).levels || null; } catch { grammarProfile = null; }
  didactics = { ...levels, forms: Object.keys(forms).length ? forms : null, grammarProfile };
  return didactics;
}
const FORM_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const ALLOWED_FORMS = { A1: ['A1'], A2: ['A1', 'A2'], 'A2+': ['A1', 'A2'], 'B1-': ['A1', 'A2', 'B1'], B1: ['A1', 'A2', 'B1'], B2: ['A1', 'A2', 'B1', 'B2'], C1: FORM_LEVELS };
function wordLevel(word, forms) {
  const w = String(word || '').toLocaleLowerCase('et');
  if (!forms || !w) return null;
  const direct = FORM_LEVELS.find((l) => forms[l]?.has(w));
  if (direct) return direct;
  // a -mine noun in any form counts as its verb („raiskamisest” → raiskama), as in the CRM (levelVocabulary.js)
  const mine = /^(.{2,})mi(ne|se|st|sel|sele|selt|ses|sesse|sest|seks|seni|sena|seta|sega|sed|ste|si|sid|sile|sil|silt|sis|sisse|sist|siks)$/.exec(w);
  if (mine) { const verb = FORM_LEVELS.find((l) => forms[l]?.has(`${mine[1]}ma`)); if (verb) return verb; }
  for (let i = 3; i <= w.length - 3; i += 1) {
    const a = FORM_LEVELS.findIndex((l) => forms[l]?.has(w.slice(0, i)));
    const b = FORM_LEVELS.findIndex((l) => forms[l]?.has(w.slice(i)));
    if (a >= 0 && b >= 0) return FORM_LEVELS[Math.max(a, b)];
  }
  return null;
}
// the words of a text above the level (names, numbers and short words skipped); [] when the level is not checked
function hardWords(text, key, forms) {
  const allowed = ALLOWED_FORMS[key];
  if (!allowed || !forms) return [];
  return [...new Set(String(text).split(/(?<=[.!?…])\s+/).flatMap((sentence) => sentence.split(/\s+/).map((raw, i) => ({ w: raw.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''), i })))
    .filter(({ w, i }) => w.length > 2 && !/\d/.test(w) && !(i > 0 && /^\p{Lu}/u.test(w)) && !w.includes('-'))
    .filter(({ w }) => { const lv = wordLevel(w, forms); return !lv || !allowed.includes(lv); })
    .map(({ w }) => w.toLocaleLowerCase('et')))];
}
const wordsOf = (text) => String(text || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// ── „Paku laused” (constructor): gemma3 writes gap sentences, TartuNLP's GEC checks each one ──
function sentencesPrompt({ topic = '', level = 'A2', grammar = '', count = 8, norm = null, grammarList = [] } = {}) {
  const limits = norm ? ` Iga lause on lühike: keskmiselt umbes ${norm.sentence.avg} sõna, mitte üle ${norm.sentence.max} sõna. Kasuta ainult tasemele ${norm.label} sobivat lihtsat ja sagedast sõnavara.` : '';
  const known = grammarList.length ? ` Õpilane oskab juba: ${grammarList.slice(-8).join('; ')}.` : '';
  return `Sa koostad eesti keele töölehte tasemele ${level || 'A2'}${topic ? ` teemal "${topic}"` : ''}.
Kirjuta ${count} lihtsat, loomulikku ja mõttekat eestikeelset lauset, mis sobivad sellele tasemele. Igas lauses on täpselt üks sõna või vorm nurksulgudes: see on lünk, mille õpilane täidab, nt "Minu [ema] on õpetaja."${grammar ? ` Lünk harjutab: ${grammar} (lünka pane just see vorm).` : ''}${limits}${known}
Laused peavad olema grammatiliselt õiged ja tähenduselt loogilised (ei mingeid absurdseid lauseid). Ära korda sama lauset.
Vasta ainult JSON-ina: {"laused": ["...", "..."]}`;
}
// the model's JSON → sentences with exactly one [gap], cleaned, unique, at most `count`
function parseSentences(raw, count = 12) {
  const data = jsonOf(raw);
  const list = Array.isArray(data?.laused) ? data.laused : Array.isArray(data) ? data : [];
  const seen = new Set();
  return list.map((x) => String(x || '').replace(/\s+/g, ' ').trim())
    .filter((x) => x.length <= 200 && (x.match(/\[[^\]]+\]/g) || []).length === 1)
    .filter((x) => { const k = x.toLocaleLowerCase('et'); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, count);
}
const withoutGap = (sentence) => String(sentence).replace(/\[([^\]]+)\]/, '$1');

// ── the learner's pet (student-readable `petLessonStats/{lessonId}`) ──
// Only simple, checked numbers and the learner's own sentences with their corrections: never the model's summary
// (that is for the teacher). Numbers come from the transcript, so the pet cannot be „farmed”.
// „Harjuta õpilase enda lausetest” (owner 2026-12-09, PR 1 of 3): `practice` holds at most 6 sentences, chosen like the
// CRM's „Koosta kodutöö vigadest” (crm-v2/src/features/lesson-recording/errorHomework.js ownRows): 3–22 words, a fix of
// at most a third of the line, not unsure, not a teacher's recast, not marked „Pole viga”, one sentence once, the
// lesson's main topic first. Each item: { said, corrected, key, kind, topic, rule, startMs, span }. The document also
// gets `teacherUid` and `visibleFrom` (the next morning 8:00 Tallinn time: the learner practises the day after).
// Old documents have only { said, corrected } items; readers must keep working with them.
const PET_PRACTICE = 6;
const PET_MIN_WORDS = 3;
const PET_MAX_WORDS = 22;
const PET_VISIBLE_HOUR = 8;
// the Mac's topic keys → the „Miks?” rule card of Harjuta (crm-v2/src/features/practice/engine/ruleCards.js RULE_CARDS);
// no card that fits (verb forms, missing/extra words, word choice) → no rule, the learner sees only the right sentence
const TOPIC_RULE = { order: 'word-order', cases: 'locatives', form: 'forms' };

// the same short id as the CRM's errorKey (crm-v2/src/features/lesson-recording/errorReview.js), so a „Pole viga” mark
// and the teacher's switch (PR 3) point to the same sentence; the test checks both give the same id
function errorKey(error = {}) {
  const text = `${Math.round(Number(error.startMs) || 0)}|${error.said || ''}|${error.corrected || ''}`;
  let h1 = 5381; let h2 = 52711;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 33) >>> 0;
    h2 = Math.imul(h2 ^ c, 31) >>> 0;
  }
  return `e${h1.toString(36)}${h2.toString(36)}`;
}
const activeDismissal = (entry) => Boolean(entry && typeof entry === 'object' && entry.at && !entry.undoneAt);

// word-level edit distance (two neighbouring words swapped = 1), as errorHomework.js wordDistance
function wordDistance(a = [], b = []) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
// why a sentence is not a practice item ('' = it is one); the same reasons as errorHomework.js rowProblem
function practiceProblem(error = {}) {
  if (!error?.said || !error?.corrected) return 'empty';
  if (error.source === 'teacher') return 'teacher';
  if (error.unsure === true || (Array.isArray(error.unsure) && error.unsure.length)) return 'unsure';
  const a = bag(error.said); const b = bag(error.corrected);
  if (a.length < PET_MIN_WORDS || b.length < PET_MIN_WORDS) return 'short';
  if (a.length > PET_MAX_WORDS) return 'long';
  const d = wordDistance(a, b);
  if (d === 0) return 'same';
  if (d > Math.max(2, Math.round(Math.max(a.length, b.length) * 0.34))) return 'rewrite';
  return '';
}
// the changed words: [from, to) word indexes in the sentence as written (split on spaces), for the frame around the
// error in `said` and the gap in `corrected`; found from the common start and end of both sentences
function changedSpan(said, corrected) {
  const a = words(said); const b = words(corrected);
  const same = (x, y) => plain(x) === plain(y);
  let start = 0;
  while (start < a.length && start < b.length && same(a[start], b[start])) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && same(a[a.length - 1 - end], b[b.length - 1 - end])) end += 1;
  return { said: [start, a.length - end], corrected: [start, b.length - end] };
}
// the learner's practice sentences of one lesson: at most `max`, the main topic first, then in lesson order
function petPractice(errors = [], { review = {}, topicKey = '', max = PET_PRACTICE } = {}) {
  const marks = review && typeof review === 'object' ? review : {};
  const gone = new Set(Object.values(marks).filter((m) => activeDismissal(m) && m.said && m.corrected).map((m) => `${plain(m.said)}→${plain(m.corrected)}`));
  const seen = new Set();
  const kept = [];
  for (const e of errors) {
    if (practiceProblem(e)) continue;
    const key = errorKey(e);
    const said = plain(e.said); const right = plain(e.corrected);
    if (activeDismissal(marks[key]) || gone.has(`${said}→${right}`) || seen.has(said) || seen.has(right)) continue;
    seen.add(said); seen.add(right);
    kept.push({ e, key, topics: errorTopicKeys(e) });
  }
  const onTopic = (x) => (topicKey && x.topics.includes(topicKey) ? 0 : 1);
  return kept
    .map((x, i) => ({ ...x, i }))
    .sort((x, y) => onTopic(x) - onTopic(y) || x.i - y.i)
    .slice(0, max)
    .sort((x, y) => (Number(x.e.startMs) || 0) - (Number(y.e.startMs) || 0) || x.i - y.i)
    .map(({ e, key, topics }) => {
      const topic = topicKey && topics.includes(topicKey) ? topicKey : topics[0] || '';
      return {
        said: e.said, corrected: e.corrected, key, kind: String(e.kind || ''), topic, rule: TOPIC_RULE[topic] || '',
        startMs: Math.round(Number(e.startMs) || 0), span: changedSpan(e.said, e.corrected),
      };
    });
}
// the next morning at 8:00 in Tallinn after the lesson's start, as an ISO time ('' when the start is unknown)
function tallinnOffsetMs(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(ms)).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - ms;
}
function visibleFrom(startedAt, hour = PET_VISIBLE_HOUR) {
  const start = Date.parse(startedAt || '');
  if (!Number.isFinite(start)) return '';
  const local = new Date(start + tallinnOffsetMs(start));
  const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1, hour);
  // the wall-clock time back to UTC (the offset of that morning, in case summer time changed overnight)
  return new Date(wall - tallinnOffsetMs(wall - tallinnOffsetMs(wall))).toISOString();
}
// the learner's words and the words in the lesson language (foreign noise tagged as the lesson language left out)
function learnerSpeech(transcript = [], lang = 'et') {
  const said = transcript.filter((l) => l.speaker === 'student');
  const count = (lines) => lines.reduce((n, l) => n + words(l.text).length, 0);
  const inLang = said.filter((l) => (l.lang ? l.lang === lang : !CYRILLIC.test(l.text)) && (lang !== 'et' || looksEstonian(l.text)));
  // a mixed phrase's Estonian part (2026-12-18) is a second reading of a Russian line's audio: in the Estonian words,
  // not again in all words
  const all = count(said.filter((l) => !l.mixed));
  // „Kakskeelne tuvastus” (2026-12-21): the learner's speaking time per language (ms) and the share in the lesson's
  // language — staff-only (analysis.speech), the transcript view shows it
  const time = speakingTime(transcript, lang);
  const timed = Object.values(time.ms).some((v) => v > 0);
  return { words: all, langWords: Math.min(all, count(inLang)), ...(timed ? { langMs: time.ms, langTimeShare: time.share } : {}) };
}

function petLessonStats({ parts = [], transcript = [], errors = [], lang = 'et' }) {
  const first = parts[0] || {};
  if (!first.studentUid || !first.studentId) return null;
  const { words: all, langWords } = learnerSpeech(transcript, lang);
  // parents see „Pikim lause”: only sentences the transcriber was sure of (a misheard one would inflate it)
  const longest = learnerSentences(transcript, lang).filter((s) => !s.unsure).reduce((max, s) => Math.max(max, words(s.text).length), 0);
  const ends = parts.map((p) => Date.parse(p.endedAt || p.updatedAt || p.startedAt || '') || 0);
  const minutes = Math.max(0, Math.round((Math.max(...ends) - (Date.parse(first.startedAt || '') || 0)) / 60000));
  // the main topic is counted without the sentences the teacher marked „Pole viga”
  const review = first.errorReview && typeof first.errorReview === 'object' ? first.errorReview : {};
  const topicKey = errorTopics(errors.filter((e) => !activeDismissal(review[errorKey(e)])), 1)[0]?.key || '';
  const from = visibleFrom(first.startedAt);
  return {
    studentId: first.studentId, studentUid: first.studentUid, date: first.startedAt || '', minutes,
    studentWords: all, estonianWords: langWords, share: all ? Math.round((langWords / all) * 100) : 0, longest,
    practice: petPractice(errors, { review, topicKey }),
    ...(first.teacherUid ? { teacherUid: first.teacherUid } : {}), ...(from ? { visibleFrom: from } : {}),
    lang,
  };
}

// ── „Paku tekst” (constructor, reading block): a short text with questions under the level's norms ──
function readingPrompt({ topic = '', level = 'A2', norm = null, words = 0, grammar = '' } = {}) {
  const [lo, hi] = norm?.reading?.words || [80, 200];
  const target = Math.max(lo, Math.min(hi, Number(words) || Math.round((lo + hi) / 2)));
  const qn = norm?.reading?.questions?.[0] || 4;
  return `Kirjuta eesti keele õppijale tasemel ${norm?.label || level} lugemistekst${topic ? ` teemal "${topic}"` : ''}.
Tekstis on umbes ${target} sõna. Laused on keskmiselt umbes ${norm?.sentence?.avg || 9} sõna, mitte üle ${norm?.sentence?.max || 14} sõna. Kasuta tasemele sobivat sagedast sõnavara; tekst on loomulik, sidus ja huvitav, mitte sõnade loend.${grammar ? ` Tekstis on mitu näidet vormist: ${grammar}.` : ''}
Lisa ${qn + 1} küsimust teksti kohta, igaühele lühike õige vastus (1–4 sõna) tekstist.${norm?.reading?.inference ? ' Vähemalt üks küsimus algab sõnaga "Miks" või "Kuidas".' : ''}
Vasta ainult JSON-ina: {"pealkiri": "...", "tekst": "...", "kysimused": [{"kysimus": "...", "vastus": "..."}]}`;
}
function parseReading(raw) {
  const data = jsonOf(raw);
  const passage = String(data?.tekst || '').replace(/[ \t]+/g, ' ').trim();
  if (wordsOf(passage) < 20) return null;
  const questions = (Array.isArray(data?.kysimused) ? data.kysimused : [])
    .map((q) => ({ q: String(q?.kysimus || '').replace(/\s+/g, ' ').trim().slice(0, 200), a: String(q?.vastus || '').replace(/[[\]|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) }))
    .filter((q) => q.q && q.a).slice(0, 10);
  return { title: String(data?.pealkiri || '').replace(/\s+/g, ' ').trim().slice(0, 80), passage: passage.slice(0, 6000), questions };
}
function simplifyPrompt(text, hard, level) {
  return `Lihtsusta see eestikeelne tekst tasemele ${level}: asenda need sõnad lihtsamate ja sagedasematega või selgita neid lihtsalt: ${hard.slice(0, 20).join(', ')}. Hoia sisu, pikkus ja lausete arv samad. Vasta ainult JSON-ina: {"tekst": "..."}

Tekst:
${text}`;
}

// ── EKI text evaluation (etLex „Õppeteksti hindamine”): EKI answers only Estonian addresses, so the Mac asks it ──
const ETLEX_EVALUATION = 'https://etlex.eki.ee/etLex/api/v1.0/projects/etLex/evaluation';
const ETLEX_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
async function ekiEvaluate(text) {
  const res = await fetch(ETLEX_EVALUATION, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: String(text).replace(/\s+/g, ' ').trim().slice(0, 8000) }), signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`EKI ${res.status}`);
  return res.json();
}
// the same summary as functions/language-core.js summarizeEvaluation, plus the forms used per level (for a learner's text)
function summarizeEvaluation(data, level = 'A2') {
  const cap = ETLEX_LEVELS.indexOf(String(level || '').toUpperCase().slice(0, 2));
  const limit = cap >= 0 ? cap : 1;
  const words = (data?.evaluatedText || []).filter((t) => t.pos !== 'Z');
  const forms = (data?.evaluatedGrammarText || []).filter((t) => ETLEX_LEVELS.includes(t.level));
  const count = (list) => Object.fromEntries(ETLEX_LEVELS.map((l) => [l, list.filter((t) => t.level === l).length]));
  const unique = (list, pick, test) => { const seen = new Set(); return list.filter(test).map(pick).filter((x) => { const k = `${x.text}|${x.level}`; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 40); };
  const above = (list, pick) => unique(list, pick, (t) => ETLEX_LEVELS.indexOf(t.level) > limit);
  // the highest-level grammatical forms the text uses (what the learner can already produce)
  const top = [...forms].sort((a, b) => ETLEX_LEVELS.indexOf(b.level) - ETLEX_LEVELS.indexOf(a.level));
  return {
    words: words.length, wordLevels: count(words), unknownWords: words.filter((t) => !ETLEX_LEVELS.includes(t.level)).length, formLevels: count(forms),
    aboveWords: above(words, (t) => ({ text: t.text, lemma: t.lemma, level: t.level })),
    aboveForms: above(forms, (t) => ({ text: t.text, lemma: t.lemma, level: t.level, form: t.formXinfo || t.form || '' })),
    topForms: unique(top, (t) => ({ text: t.text, level: t.level, form: t.formXinfo || t.form || '' }), () => true).slice(0, 8),
    lix: data?.textStat?.LixIndex ?? null,
  };
}
const sentencesOf = (text) => String(text || '').replace(/\s+/g, ' ').split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter((x) => wordsOf(x) >= 2);

// a finished recording with a transcript still waiting for (this version of) the analysis
const PASSING = /Ollama 5\d\d|timeout|aborted|fetch failed|DEADLINE/i;
function needsAnalysis(rec = {}) {
  if (!(rec.status === 'done' && Array.isArray(rec.transcript) && rec.transcript.length > 0)) return false;
  const a = rec.analysis;
  // an older analysis kept after a failed re-run of this version (failedAnalysisUpdate): the same three-attempt rule
  const retry = a?.retry && a.retry.version === ANALYSIS_VERSION ? a.retry : null;
  if (retry) return PASSING.test(String(retry.error || '')) && (Number(retry.attempts) || 1) < 3;
  if (!(a && a.version >= ANALYSIS_VERSION)) return true;
  // a passing failure of this version is tried again (three attempts in all)
  return Boolean(a.error) && a.version === ANALYSIS_VERSION && PASSING.test(a.error) && (Number(a.attempts) || 1) < 3;
}

// an analysis with something in it (errors, a summary or a speech profile) — not a failure note, not a later part's pointer
const hasResult = (a) => Boolean(a && !a.error && (Array.isArray(a.errors) || a.summary || a.profile));

/**
 * The Firestore update after a failed analysis (SYSTEM_MAP fix 9, 2026-12-10). A recording that already has an older
 * analysis keeps it whole: the failure goes to `analysis.retry` (version, error, attempts, at) and the CRM goes on showing
 * the old errors, summary and profile. Without an earlier result the failure note replaces `analysis`, as before. The
 * next successful run writes `analysis` whole, so `retry` goes away with it.
 */
function failedAnalysisUpdate(previous, error, at = new Date().toISOString()) {
  const message = String(error?.message || error || '').slice(0, 300);
  if (hasResult(previous)) {
    const before = previous.retry && previous.retry.version === ANALYSIS_VERSION ? Number(previous.retry.attempts) || 0 : 0;
    return { 'analysis.retry': { version: ANALYSIS_VERSION, error: message, attempts: before + 1, at } };
  }
  const attempts = (previous?.version === ANALYSIS_VERSION ? Number(previous.attempts) || 0 : 0) + 1;
  return { analysis: { version: ANALYSIS_VERSION, error: message, attempts, analyzedAt: at } };
}

// the EKI grammar of a profile key: topics new on the level (targets) and those before (known)
const GRAMMAR_LEVEL = { A1: 'A1', A2: 'A2', 'A2+': 'A2', 'B1-': 'B1', B1: 'B1', B2: 'B2', C1: 'C1' };
function ekiGrammar(profile, key) {
  const order = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const level = GRAMMAR_LEVEL[key] || 'A2';
  const topics = (l) => (profile?.[l] || []).map((t) => t.topic);
  return { level, targets: topics(level), known: order.slice(0, order.indexOf(level)).flatMap(topics) };
}


// ---- second look (owner 2026-12-03): a general model re-reads the GEC corrections of the learner's speech ----
// The GEC model corrects every sentence the speech recogniser produced, so recogniser garbage („Tulla meelde, kust ma”
// → „Tuleb nii kuus”) became the learner's „errors” in the brain and in Harjuta. A stronger general model (gemma4)
// marks each one: real (kept), doubtful (kept with unsure: true — the CRM leaves unsure errors out of homework and the
// after-lesson list) or noise (taken out, kept in review.dropped for checking). The teacher's recasts are not sent: they
// are the most reliable errors. Its own corrections are not used: in tests its Estonian was weaker than the GEC model's.
// 22.12.2026 (precision check): the model also says when the learner's sentence was already right („correct”: free word
// order where both orders are fine, a plural total object in the nominative, „ega” without „ei”, the speaker's choice of
// mood or tense, the learner's own repair) — such an error is taken out like noise; a correction that changes the
// meaning or adds words the learner did not say is „doubtful”.
function reviewPrompt(items = []) {
  // an error from a sentence with unsure words (2026-12-10) is marked, so the model weighs a possible mishearing
  // a form close to a worksheet word (gecGuard.js, 2026-12-10) is the learner's try at the lesson word, not garbage
  const list = items.map((e, i) => `${i + 1}. сказал(а): «${e.said}» → исправлено: «${e.corrected}»${e.unsure ? ' (распознавание неуверенное)' : ''}${e.lessonWord ? ` (слово из листа урока: «${e.lessonWord.sheet}»)` : ''}`).join('\n');
  return `Ты опытный преподаватель эстонского языка. Ниже автоматические исправления речи ученика на уроке. Фразы получены распознаванием речи, поэтому часть «ошибок» — ошибки распознавания (бессмыслица, обрывки, повторы, русские слова) или неудачные исправления.
Для КАЖДОЙ строки верни вердикт:
- "real" — настоящая ошибка ученика, исправление верное;
- "correct" — фраза ученика и так правильная, исправлять нечего: полный объект во множественном числе в именительном падеже (Saime uued raamatud); ega без ei (Ega ta tea); выбор наклонения или времени говорящим; ученик сам себя исправил; перестановка слов, где верны оба варианта (Ma olen rahul sellega). Но глагол на втором месте после обстоятельства в начале предложения — правило: «Minu arvates see film on…» → «Minu arvates on see film…», «Esiteks lastel oleks…» → «Esiteks oleks lastel…» — это "real";
- "doubtful" — ошибка, возможно, есть, но исправление сомнительное, меняет смысл или добавляет слова, которых ученик не говорил;
- "noise" — мусор распознавания, обрывок, повтор, заикание или исправлять нечего.
Ответь ТОЛЬКО JSON без пояснений вокруг, в "why" не используй кавычки: {"items":[{"n":1,"verdict":"real","why":"коротко по-русски"}]}

${list}`;
}
// the second look asks about at most this many errors at once: a long list came back unusable (two of three lessons on
// 2026-12-22 got no verdict at all for 91 and 36 errors)
const REVIEW_BATCH = 15;
function reviewBatches(items = [], size = REVIEW_BATCH) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
const VERDICTS = ['real', 'correct', 'doubtful', 'noise'];
// the model's answer → Map(n → { verdict, why }); a broken JSON (a quote inside „why”, a cut end) is read item by item
function parseReview(text = '', count = 0) {
  const data = jsonOf(String(text ?? ''));
  const out = new Map();
  const take = (n, verdict, why) => {
    const v = String(verdict || '').toLowerCase();
    if (Number.isInteger(n) && n >= 1 && n <= count && VERDICTS.includes(v) && !out.has(n)) out.set(n, { verdict: v, why: String(why || '').slice(0, 200) });
  };
  for (const item of (data && Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : [])) take(Number(item && item.n), item && item.verdict, item && item.why);
  if (out.size < count) {
    const re = /"n"\s*:\s*"?(\d+)"?\s*,\s*"verdict"\s*:\s*"(\w+)"(?:\s*,\s*"why"\s*:\s*"((?:[^"\\]|\\.)*))?/g;
    for (const m of String(text ?? '').matchAll(re)) take(Number(m[1]), m[2], m[3]);
  }
  return out;
}
// errors: the lesson's errors; reviewed: the ones that were sent (same objects), verdicts: parseReview's map.
// A sentence without a verdict stays as it was (a model that answered badly changes nothing).
// 22.12.2026 (precision check, 3 lessons labelled): the model calls a long, halting but real sentence „noise” too („Kui mul,
// mul on aega, ma, …, mulle meeldib tegema sport”; 7 of 22 „noise” verdicts were real errors, all of them
// sentences of 7+ words). So „noise” / „correct” takes out only a short line (≤ REVIEW_DROP_WORDS words); a longer one is
// kept for the teacher as „kontrolli” (unsure: not counted, not in homework, Harjuta or the pet).
const REVIEW_DROP_WORDS = 6;
function applyReview(errors = [], reviewed = [], verdicts = new Map()) {
  const byItem = new Map(reviewed.map((e, i) => [e, verdicts.get(i + 1)]));
  const kept = []; const dropped = []; let doubtful = 0;
  for (const e of errors) {
    const v = byItem.get(e);
    if (!v || v.verdict === 'real') { kept.push(e); continue; }
    const out = v.verdict === 'noise' || v.verdict === 'correct';
    const why = v.verdict === 'correct' ? `õige: ${v.why}`.slice(0, 200) : v.why;
    // a try at a worksheet word (lessonWord) is never thrown away as garbage: kept for the teacher to check
    if (out && !e.lessonWord && bag(e.said).length <= REVIEW_DROP_WORDS) { dropped.push({ said: e.said, corrected: e.corrected, why }); continue; }
    doubtful += 1;
    kept.push({ ...e, unsure: true, review: why });
  }
  return { errors: kept, dropped, doubtful };
}

module.exports = { reviewPrompt, reviewBatches, REVIEW_BATCH, REVIEW_DROP_WORDS, vocabularyCheck, knownEnough, MAX_SENTENCES, parseReview, applyReview,
  FEEDBACK_MIN, feedbackPair, dismissedPairs, isDismissed,
  looksEstonian, isFormList, learnerSpeech, ekiEvaluate, summarizeEvaluation, sentencesOf, ekiGrammar, loadDidactics, wordLevel, hardWords, wordsOf, readingPrompt, parseReading, simplifyPrompt, petLessonStats, petPractice, practiceProblem, changedSpan, visibleFrom, errorKey, TOPIC_RULE, sentencesPrompt, parseSentences, withoutGap, lessonParts, joinedTranscript, partsFinished, ANALYSIS_VERSION, learnerSentences, recastHolds, isCorrection, judgeCorrection, errorKind, teacherRecasts, errorTopics, errorTopicKeys, pairTopic, withFocus, baseOf, GEC_PROMPT, summaryPrompt, parseSummary, summaryComplete, askSummary, jsonOf, jsonRequest, needsAnalysis, failedAnalysisUpdate };
