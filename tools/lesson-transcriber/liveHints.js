'use strict';
// „Abiline v2” (owner OK on mockup A 2026-12-21, printimiseks/abiline-makett-v2): the teacher no longer reads a running
// list of possibly-wrong lines; the card shows ONE hint at a time — a real, repeated error with a ready question that
// lets the learner correct it himself. The first live day (21.12.2026, 3 lessons) showed why: of 149 flagged lines
// only 23 % were errors worth saying — the rest was Russian speech in Latin letters, reading aloud from the sheet,
// 2-word fragments of one sentence, misheard words and a few wrong GEC fixes (printimiseks/abiline-analuus/raport.md).
//
// This module is pure (no I/O): the worker (liveTranscript.js) uses `lineFilter` / `glueWindow` / `danglingEnd` while
// a line is made, and `buildHints` turns ALL lines of the lesson into the hint queue each time the lines file is
// written (deterministic: a Mac restart rebuilds the same queue from the lines).
//
//   line.filter: '' (checked speech) | 'foreign' (not Estonian) | 'reading' (read aloud from the lesson's sheets) |
//                'fragment' (fewer than MIN_WORDS real words and nothing to glue it to)
//   hints[]: { id, lineSeq, startMs, sentence, from, to, said, fix, context, kind, label, prompt, count, seqs[], atMs }
//            `from`/`to` are word indexes in `sentence.split(' ')`; `context` = a word shown before the fix („ei taha”)
//   summary: { total, selfCorrected, reading, lagMs, waiting }

const MIN_WORDS = 3;               // a line with fewer real words is a fragment („Sest.”, „Palju korda.”)
const GLUE_GAP_MS = 1500;          // two short files closer than this are one utterance for the GEC
const GLUE_MAX_WORDS = 30;
const SELF_FIX_MS = 15000;         // the learner says it right within this time → not a hint, a „+” for him
const HINT_GAP_MS = 150 * 1000;    // at most one new hint per 2.5 min of lesson time (target 4–8 useful hints / hour)
const READING_WINDOW_MS = 45 * 1000;

const plain = (w) => String(w || '').toLocaleLowerCase('et').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const wordsOf = (text) => String(text || '').split(' ').filter(Boolean);
const letterWords = (text) => wordsOf(text).map(plain).filter((w) => /\p{L}/u.test(w));

// Russian (and a little Ukrainian) said by a learner and written by an Estonian recogniser in Latin letters:
// „Nii zda, što kohan”, „nõrg tak”, „no trätid naa podarki, no või vot”. Only words that are not Estonian words
// (not „no”, „ta”, „on”, „ja”, „kas”, „mis”, „nii”).
const RU_LATIN = new Set(['što', 'shto', 'chto', 'tšto', 'što-to', 'eto', 'etot', 'eta', 'vot', 'tak', 'takoj', 'takaja', 'prosto', 'kak',
  'kakoj', 'kakaja', 'kakie', 'skazat', 'skazati', 'zda', 'zdes', 'potom', 'ponjal', 'ponjala', 'ponimaju', 'znaju', 'znaesh', 'net', 'njet',
  'da', 'nado', 'nužno', 'nuzhno', 'možno', 'mozhno', 'tože', 'tozhe', 'kogda', 'gde', 'počemu', 'pochemu', 'potomu', 'tolko', 'tolka', 'očen',
  'ochen', 'sejčas', 'seichas', 'seitšas', 'voobšše', 'voobshche', 'blin', 'davaj', 'davai', 'horošo', 'khorosho', 'harašo', 'kotoryj',
  'kotorye', 'čtoby', 'chtoby', 'jesli', 'esli', 'uže', 'uzhe', 'budet', 'byl', 'bylo', 'byla', 'mne', 'menja', 'tebja', 'nas', 'vas', 'oni',
  'ona', 'ono', 'my', 'vy', 'ty', 'ja-to', 'ili', 'ili-ili', 'nu-da', 'nichego', 'ničego', 'ničevo', 'sto', 'štoby', 'govorju', 'govorit',
  'skazal', 'skazala', 'dumaju', 'hotel', 'hotela', 'hoču', 'hochu', 'podarki', 'podarok', 'domskava', 'pravda', 'konešno', 'konechno',
  'kanešna', 'slovo', 'slova', 'eščo', 'eshche', 'ješšo', 'jeshche', 'sejtšas', 'vsjo', 'vse', 'vsio', 'mojno', 'možet', 'mozhet', 'byt',
  'bõt', 'tšego', 'chego', 'ničo', 'značit', 'znachit', 'naprimer', 'skolko', 'skoljko', 'kuda', 'otkuda', 'sdelat', 'delat', 'rabota',
  'rabotat', 'tipa', 'kstati', 'ladno', 'okej-da', 'vrode', 'pomoemu', 'pa-moemu', 'kažetsja', 'kazhetsja', 'zabyl', 'zabyla', 'ne', 'tut',
  'tam', 'kto', 'to', 'vsem', 'sšem', 'tšem', 'chem', 'bõli', 'bõl', 'bõla', 'bõlo', 'takõ', 'takoje', 'takie', 'mõ', 'võ', 'tõ', 'je', 'iz',
  'dlja', 'pro', 'bez', 'nado-to', 'sam', 'sama', 'svoj', 'svoi', 'mnogo', 'malo', 'nemnogo', 'skoro', 'davno', 'snova', 'opjat']);
// letter groups an Estonian word never has (Russian written in Latin: „zh”, „shch”, „tsch”, a final „j” after a vowel
// is fine in Estonian names only)
const RU_SHAPE = /(zh|shch|tsch|šš[aeiou]?$|^[bcdfghjklmnpqrstvwxz]{4}|[bcdfghjklmnpqrstvwxz]õ$|^[bmpv]õl[aiou]?$)/;
// stock words of speech that are not the learner's sentence
const FILLERS = new Set(['no', 'noh', 'nu', 'nii', 'okei', 'ok', 'jah', 'jaa', 'aitäh', 'tänan', 'mhm', 'mhmh', 'ahaa', 'aha', 'ahah', 'aa',
  'ah', 'oi', 'vot', 'mm', 'mmm', 'hmm', 'eee', 'ee', 'ja', 'et', 'nagu', 'selge', 'hästi', 'palun', 'tere', 'oota']);

function russianWords(text) {
  return letterWords(text).filter((w) => !FILLERS.has(w) && !/^m+h+m*h*$/.test(w) && (RU_LATIN.has(w) || RU_SHAPE.test(w))).length;
}

// Russian / other language in Latin letters, or mostly words the Estonian lexicon does not know (misheard noise)
function isForeign(text, known = null) {
  if (/[а-яёїієґ]/i.test(text)) return true;
  const list = letterWords(text);
  if (!list.length) return false;
  const ru = russianWords(text);
  if (ru >= 2 || (ru === 1 && list.length <= 4) || ru / list.length >= 0.25) return true;
  if (typeof known === 'function' && list.length >= 3) {
    const content = list.filter((w) => w.length > 2 && !FILLERS.has(w));
    const unknown = content.filter((w) => !known(w)).length;
    if (content.length >= 3 && unknown / content.length > 0.6) return true;
  }
  return false;
}

// the real words of a line (no fillers, no one-letter pieces)
const realWords = (text) => letterWords(text).filter((w) => w.length > 1 && !FILLERS.has(w));

/** What a line is: '' (speech to check), 'foreign', 'reading' (isRead: readAloud.js readMatcher on the lesson's sheets), 'fragment'. */
function lineFilter(text, { isRead = null, known = null } = {}) {
  if (!String(text || '').trim()) return 'fragment';
  if (isForeign(text, known)) return 'foreign';
  if (typeof isRead === 'function') {
    try { if (isRead(text)) return 'reading'; } catch { /* no sheet text: not reading */ }
  }
  return realWords(text).length < MIN_WORDS ? 'fragment' : '';
}

/**
 * Glue the previous short file to this one when they are one utterance (the browser cuts on a 0.6-s pause, learners
 * pause inside a sentence): → { text, offset } (offset = how many words of `text` belong to the previous line) or null.
 * The previous line's closing full stop is taken out and this line's capital lowered, so the GEC sees one sentence.
 */
function glueWindow(prev, cur, { gapMs = GLUE_GAP_MS, maxWords = GLUE_MAX_WORDS } = {}) {
  if (!prev || !cur || !prev.text || !cur.text) return null;
  if (prev.filter === 'foreign' || prev.filter === 'reading') return null;
  if (Number(cur.seq) !== Number(prev.seq) + 1) return null;
  const gap = Number(cur.startMs) - Number(prev.endMs || prev.startMs);
  if (!Number.isFinite(gap) || gap > gapMs) return null;
  const a = wordsOf(prev.text); const b = wordsOf(cur.text);
  if (a.length + b.length > maxWords) return null;
  // a question or an exclamation ends a sentence for sure; a full stop is whisper's habit at the end of every file
  if (/[?!]$/.test(a[a.length - 1])) return null;
  const head = [...a];
  head[head.length - 1] = head[head.length - 1].replace(/[.…]+$/, '');
  if (!head[head.length - 1]) head.pop();
  const tail = [...b];
  // whisper's leading „. ” on a file
  while (tail.length && /^[.…,]+$/.test(tail[0])) tail.shift();
  // whisper starts every file with a capital (the error spans compare words without capitals, so a name stays a name)
  if (tail[0] && /^\p{Lu}\p{Ll}/u.test(tail[0])) tail[0] = tail[0].charAt(0).toLocaleLowerCase('et') + tail[0].slice(1);
  if (!head.length || !tail.length) return null;
  return { text: [...head, ...tail].join(' '), offset: head.length, prevWords: a.length };
}

// an error at the very end of a short file whose sentence went on in the next file: „Meil ei ole vaba aega või.” →
// „liigne sõna või” is not an error, the learner just had not finished
function danglingEnd(error, nWords) {
  if (!error) return false;
  const last = nWords - 1;
  if (error.from === error.to) return error.from >= last; // a word missing at the end
  return error.to >= nWords && error.from >= last && !String(error.fix || '').trim();
}

// ── hint kinds: what the error is, how to name it on the chip, and the teacher's question (no model: templates) ──
const NUMERALS = new Set(['üks', 'kaks', 'kolm', 'neli', 'viis', 'kuus', 'seitse', 'kaheksa', 'üheksa', 'kümme', 'sada', 'tuhat']);
const OLEMA = new Set(['on', 'olen', 'oled', 'oleme', 'olete', 'oli', 'olin', 'olid', 'olime', 'olla', 'olema']);
const PRONOUNS = new Set(['ma', 'mina', 'sa', 'sina', 'ta', 'tema', 'me', 'meie', 'te', 'teie', 'nad', 'nemad']);
const MODALS = new Set(['tahan', 'tahad', 'tahab', 'tahame', 'tahate', 'tahavad', 'tahtsin', 'tahtis', 'tahaksin', 'pean', 'pead', 'peab',
  'peame', 'peate', 'peavad', 'pidin', 'pidi', 'võin', 'võid', 'võib', 'võime', 'võivad', 'saan', 'saad', 'saab', 'saame', 'saavad', 'oskan',
  'oskad', 'oskab', 'oskavad', 'meeldib', 'meeldis', 'armastan', 'proovin', 'proovib', 'otsustasin', 'unustasin', 'aitab', 'aitas',
  'plaanin', 'plaanid', 'plaanib', 'plaanime', 'plaanite', 'plaanivad', 'kavatsen', 'kavatseb', 'soovin', 'soovib', 'soovivad', 'tuleb', 'tasub']);
const MA_VERBS = new Set(['hakkan', 'hakkad', 'hakkab', 'hakkame', 'hakkavad', 'hakkasin', 'lähen', 'läheb', 'läksin', 'läks', 'lähme',
  'tulen', 'tuleb', 'tulin', 'tuli', 'jään', 'jääb', 'jäin', 'õpin', 'õpib', 'pean']);
const PERSONAL_END = /(n|d|b|me|te|vad|sin|sid|si|s|is|ime|ite)$/;
const stemOf = (w) => plain(w).slice(0, 4);
const sameStem = (a, b) => { const x = plain(a); const y = plain(b); return x.length > 2 && y.length > 2 && (x.slice(0, 3) === y.slice(0, 3)); };

// GEC fixes that are wrong more often than right in our lessons (21.12.2026 review): „koos vanematega → koos
// vanemate”, „valmistun → valmistan”, a numeral's own case („neli noort → nelja”), a name or a number
function knownWrongFix(words, error) {
  const said = words.slice(error.from, error.to).map(plain);
  const fix = wordsOf(error.fix).map(plain);
  const before = plain(words[error.from - 1]);
  if (before === 'koos' || (words.map(plain).includes('koos') && said.some((w) => /ga$/.test(w)) && !fix.some((w) => /ga$/.test(w)))) return true;
  if (said.some((w) => w.startsWith('valmistu')) && fix.some((w) => w.startsWith('valmista'))) return true;
  if (said.some((w) => NUMERALS.has(w)) || fix.some((w) => NUMERALS.has(w))) return true;
  if (said.some((w) => /\d/.test(w)) || fix.some((w) => /\d/.test(w))) return true;
  // a capitalised word inside the sentence (a name): the GEC „corrects” names it does not know
  if (words.slice(error.from, error.to).some((w, i) => error.from + i > 0 && /^\p{Lu}/u.test(w))) return true;
  return false;
}

const sentenceWithGap = (words, from, to, gap = '…') => [...words.slice(0, from), gap, ...words.slice(to)].join(' ').replace(/\s+([.,!?])/g, '$1');
const quote = (s) => `„${String(s).replace(/^[„"]|[”"]$/g, '').trim()}”`;
const capital = (s) => (s ? s.charAt(0).toLocaleUpperCase('et') + s.slice(1) : s);

/**
 * The hint kind of one error in its sentence words → { kind, label, prompt, strong, key, context } or null (not a
 * hint: a rewrite, a vocabulary swap, a known wrong fix). `strong` = a pattern the GEC gets right nearly always, shown
 * after one occurrence; the rest needs the same error twice.
 */
function hintKind(words, error) {
  const n = words.length;
  if (!error || error.unsure) return null;
  if (error.from < 0 || error.to > n || error.to < error.from) return null;
  const said = words.slice(error.from, error.to);
  const saidP = said.map(plain).filter(Boolean);
  const fixW = wordsOf(error.fix);
  const fixP = fixW.map(plain).filter(Boolean);
  if (saidP.length > 3 || fixP.length > 3) return null; // a rewrite, not a hint
  if (knownWrongFix(words, error)) return null;
  const before = plain(words[error.from - 1]);
  const sentence = words.join(' ');
  const fixKey = `${saidP.join(' ')}→${fixP.join(' ')}`;

  // negation: „Nad ei tahavad töötada” → „ei taha”
  if (before === 'ei' && saidP.length === 1 && fixP.length === 1 && sameStem(saidP[0], fixP[0]) && PERSONAL_END.test(saidP[0]) && saidP[0] !== fixP[0]) {
    const positive = words.filter((_, i) => i !== error.from - 1).join(' ');
    return { kind: 'eitus', label: 'Eitus', strong: true, key: 'eitus', context: 'ei', prompt: `${quote(capital(positive.replace(/[.!?…]*$/, '')))}. Aga eitavalt?` };
  }
  // palju / vähe / mitu + partitive plural: „palju korda” → „palju kordi”
  if (['palju', 'vähe', 'paljud'].includes(before) && saidP.length === 1 && fixP.length === 1 && sameStem(saidP[0], fixP[0])) {
    return { kind: 'palju', label: 'Osastav · arv', strong: true, key: `palju:${stemOf(saidP[0])}`, context: before, prompt: `${quote(sentenceWithGap(words, error.from, error.to))} — ${before} + mitmuse osastav. Kuidas ütled?` };
  }
  // the verb „olema” left out: „Ja see väga raske” → „see on väga raske”
  if (!saidP.length && fixP.length === 1 && OLEMA.has(fixP[0])) {
    return { kind: 'olema', label: 'Verb „on”', strong: true, key: 'olema', context: '', prompt: `${quote(sentenceWithGap(words, error.from, error.to))} — mis sõna puudub?` };
  }
  // verb second: „Pärast tundi ma lähen koju” → „lähen ma”
  // (the learner's hesitation may sit inside: „ma lei, leian” → „leian ma”)
  if (/sõnajärg/.test(error.kind || '') && saidP.length >= 2 && fixP.length === 2 && PRONOUNS.has(fixP[1]) && !PRONOUNS.has(fixP[0])
    && saidP[0] === fixP[1] && saidP.slice(1).some((w) => w === fixP[0]) && saidP.slice(1).every((w) => fixP[0].startsWith(w) || w === fixP[0])) {
    const head = words.slice(0, error.from).join(' ');
    return { kind: 'sonajarg', label: 'Sõnajärg', strong: true, key: 'sonajarg', context: '', prompt: `${quote(`${capital(head) || '…'} …`)} — kus on tegusõna? Ütle uuesti.` };
  }
  // the infinitive after a verb: „tahan õppima” → „õppida”, „hakkan õppida” → „õppima”
  if ((MODALS.has(before) || MA_VERBS.has(before)) && saidP.length === 1 && fixP.length === 1 && sameStem(saidP[0], fixP[0])
    && /(ma|da|ta|la|ra|na|a)$/.test(fixP[0]) && /(ma|mas|mast|da|ta|n|b|d|vad|me|te|sin|s|i)$/.test(saidP[0])) {
    const want = /ma$/.test(fixP[0]) ? 'ma-vorm' : 'da-vorm';
    return { kind: 'infinitiiv', label: want === 'ma-vorm' ? 'Ma-tegevusnimi' : 'Da-tegevusnimi', strong: true, key: `infinitiiv:${want}`, context: before,
      prompt: `${quote(`${capital(before)} …`)} — ${want === 'ma-vorm' ? 'mida tegema' : 'mida teha'}? Ütle uuesti.` };
  }
  // the same word in another form (case, number, person, tense): shown when repeated
  if (saidP.length === 1 && fixP.length === 1 && sameStem(saidP[0], fixP[0])) {
    return { kind: 'vorm', label: 'Vorm', strong: false, key: `vorm:${fixKey}`, context: '', prompt: `${quote(sentenceWithGap(words, error.from, error.to, said.join(' ').replace(/[.,!?]$/, '')))} — kas see vorm on õige? Ütle uuesti.` };
  }
  // a missing (non-olema) word or an extra word: only when repeated
  if (!saidP.length && fixP.length === 1) {
    return { kind: 'puudu', label: 'Sõna puudu', strong: false, key: `puudu:${fixKey}`, context: '', prompt: `${quote(sentenceWithGap(words, error.from, error.to))} — mis sõna puudub?` };
  }
  if (saidP.length === 1 && !fixP.length && !FILLERS.has(saidP[0])) {
    return { kind: 'liigne', label: 'Liigne sõna', strong: false, key: `liigne:${fixKey}`, context: '', prompt: `${quote(sentence)} — üks sõna on üleliigne. Milline?` };
  }
  return null; // a vocabulary swap or several words: too often misheard to put in front of the teacher
}

// did the learner say it right himself within SELF_FIX_MS? (the fix, with a word around it, in one of the next lines)
function selfCorrected(words, error, later = []) {
  const fix = wordsOf(error.fix).map(plain).filter(Boolean);
  const around = [plain(words[error.from - 1]), plain(words[error.to])].filter((w) => w && !FILLERS.has(w));
  for (const line of later) {
    const w = letterWords(line.text);
    if (!fix.length) {
      // an extra word: the same sentence said again without it
      const without = words.filter((_, i) => i < error.from || i >= error.to).map(plain).filter(Boolean);
      if (without.length >= 2 && w.join(' ').includes(without.slice(-3).join(' ')) && !w.includes(plain(words[error.from]))) return true;
      continue;
    }
    for (let i = 0; i + fix.length <= w.length; i += 1) {
      if (fix.every((f, k) => w[i + k] === f)) {
        // short repair lines („Palju kordi.”, „kohustusi.”) count alone; longer lines need a neighbour word next to it
        if (w.length <= 4 || around.includes(w[i - 1]) || around.includes(w[i + fix.length])) return true;
      }
    }
  }
  return false;
}

// the sentence of a line that holds word `index` → { text, first } (first = index of its first word in the line)
function sentenceAround(text, index) {
  let first = 0;
  for (const s of String(text || '').split(/(?<=[.!?…])\s+/)) {
    const n = wordsOf(s).length;
    if (index < first + n || (index === first + n && n)) return { text: s.trim(), first };
    first += n;
  }
  return { text: String(text || ''), first: 0 };
}

const hintId = (key) => `h-${String(key).toLocaleLowerCase('et').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60)}`;

/**
 * All lines of a lesson → { hints, summary }. Hints are released in lesson time: a group qualifies at the line where it
 * is strong or seen the second time (not self-corrected, not unsure, in checked speech), and the next release waits
 * `gapMs` after the previous one, so a teacher gets at most one new hint per 2.5 min. Each hint keeps the example it was
 * released with (the card does not change under the teacher's eyes); `count` and `seqs` keep growing.
 */
function buildHints(lines = [], { gapMs = HINT_GAP_MS, selfFixMs = SELF_FIX_MS, lagMs = 0, waiting = 0 } = {}) {
  const list = (Array.isArray(lines) ? lines : []).filter((l) => l && Number.isFinite(Number(l.seq))).sort((a, b) => a.seq - b.seq);
  const text = list.filter((l) => l.status !== 'skipped' && String(l.text || '').trim());
  const groups = new Map();
  let selfFixed = 0;
  text.forEach((line, idx) => {
    if (line.filter) return;
    const words = wordsOf(line.text);
    const later = [];
    for (let j = idx + 1; j < text.length && j <= idx + 3; j += 1) {
      if (Number(text[j].startMs) - Number(line.startMs) > selfFixMs) break;
      later.push(text[j]);
    }
    for (const error of Array.isArray(line.errors) ? line.errors : []) {
      if (!Number.isInteger(error?.from) || !Number.isInteger(error?.to) || error.dangling) continue;
      const s = sentenceAround(line.text, error.from);
      const sw = wordsOf(s.text);
      const local = { ...error, from: error.from - s.first, to: error.to - s.first };
      if (local.from < 0 || local.to > sw.length) continue;
      if (realWords(s.text).length < MIN_WORDS && !line.glued) continue;
      const kind = hintKind(sw, local);
      if (!kind) continue;
      if (selfCorrected(sw, local, later)) { selfFixed += 1; continue; }
      const g = groups.get(kind.key) || { key: kind.key, occurrences: [] };
      if (g.occurrences.some((o) => o.seq === line.seq)) continue; // one count per line
      g.occurrences.push({ seq: line.seq, startMs: Number(line.startMs) || 0, sentence: s.text, from: local.from, to: local.to, said: sw.slice(local.from, local.to).join(' '), fix: String(error.fix || ''), ...kind });
      groups.set(kind.key, g);
    }
  });
  // when each group qualifies (lesson ms), then release in order with the gap
  const ready = [];
  for (const g of groups.values()) {
    const occ = g.occurrences;
    const at = occ[0].strong ? 0 : 1;
    if (occ.length > at) ready.push({ g, qualifiedMs: occ[at].startMs, example: occ[at] });
  }
  ready.sort((a, b) => a.qualifiedMs - b.qualifiedMs);
  const hints = [];
  let lastRelease = -Infinity;
  const lastMs = text.length ? Number(text[text.length - 1].startMs) || 0 : 0;
  for (const r of ready) {
    const atMs = Math.max(r.qualifiedMs, lastRelease + gapMs);
    if (atMs > lastMs) continue; // its turn has not come yet (released with a later line)
    lastRelease = atMs;
    const e = r.example;
    const upTo = r.g.occurrences.filter((o) => o.startMs <= lastMs);
    hints.push({
      id: hintId(r.g.key), lineSeq: e.seq, startMs: e.startMs, sentence: e.sentence, from: e.from, to: e.to, said: e.said,
      fix: e.fix.replace(/[.,!?;:…]+$/, ''), context: e.context || '', kind: e.kind, label: e.label, prompt: e.prompt,
      count: upTo.length, seqs: upTo.map((o) => o.seq).slice(0, 50), atMs,
    });
  }
  // reading aloud now: most of the text lines of the last 45 s are read from the sheet
  const recent = text.filter((l) => lastMs - Number(l.startMs) <= READING_WINDOW_MS);
  const read = recent.filter((l) => l.filter === 'reading').length;
  const summary = { total: text.length, selfCorrected: selfFixed, reading: read >= 2 && read * 2 > recent.length, lagMs: Math.round(Number(lagMs) || 0), waiting: Math.max(0, Number(waiting) || 0) };
  return { hints, summary };
}

module.exports = {
  MIN_WORDS, GLUE_GAP_MS, SELF_FIX_MS, HINT_GAP_MS, RU_LATIN,
  isForeign, lineFilter, realWords, glueWindow, danglingEnd, hintKind, knownWrongFix, selfCorrected, sentenceAround, buildHints,
};
