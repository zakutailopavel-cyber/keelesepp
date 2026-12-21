// „Õpilane räägib · otse” (owner 2026-12-20): the learner's live text in the teacher's room. Pure helpers for the card
// (LiveSpeechCard.jsx). The school Mac writes the lines into Storage `lessonRecordings/{recordingId}/live-lines.json`:
//   { seq, startMs, endMs, text, unsure[], errors[{ from, to, fix, kind, unsure? }], status: checking|done|skipped, lagMs,
//     audio: 'live-000012-63500.webm' (the learner's short file, kept up to 5 years without a name, retention.js), audioOffsetMs }
// `from` / `to`: word indexes in `text.split(' ')`; from == to = a missing word before word `from`.

// the Mac keeps 200–300 newest lines in the file (older ones in live-lines-archive.json); the card's „Kõik read” shows them
export const MAX_LINES = 300;

// the learner's short file of a line (written by the Mac; anything else is not played)
const AUDIO_NAME = /^live-\d{1,6}-\d{1,9}\.(webm|m4a|ogg)$/;
export const liveAudioPath = (recordingId, line) => (recordingId && AUDIO_NAME.test(String(line?.audio || '')) ? `lessonRecordings/${recordingId}/${line.audio}` : '');

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

// mm:ss from the recording's start (the same clock as the 5-minute files and „Hetk”)
export function lessonClock(ms) {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The Mac's documents → lines to show (oldest first, newest at the bottom, the last MAX_LINES) and late-skipped count. */
export function liveLines(docs = []) {
  const all = (Array.isArray(docs) ? docs : []).filter((d) => d && Number.isFinite(Number(d.seq)));
  const skipped = all.filter((d) => d.status === 'skipped').length;
  const lines = all.filter((d) => d.status !== 'skipped' && clean(d.text))
    .sort((a, b) => Number(a.seq) - Number(b.seq))
    .slice(-MAX_LINES)
    .map((d) => ({
      key: String(d.id || d.seq), seq: Number(d.seq), startMs: Number(d.startMs) || 0, text: clean(d.text),
      checking: d.status === 'checking', lagMs: Number(d.lagMs) || 0,
      audio: AUDIO_NAME.test(String(d.audio || '')) ? d.audio : '', audioOffsetMs: Math.max(0, Number(d.audioOffsetMs) || 0),
      errors: (Array.isArray(d.errors) ? d.errors : []).filter((e) => Number.isInteger(e?.from) && Number.isInteger(e?.to) && e.to >= e.from),
      filter: ['foreign', 'reading', 'fragment'].includes(d.filter) ? d.filter : '',
      // Kakskeelne tuvastus (2026-12-21): a Russian line comes in Cyrillic with lang 'ru' (never checked, never a hint)
      lang: d.lang === 'ru' ? 'ru' : '',
    }));
  return { lines, skipped };
}

/**
 * One line as pieces to draw: { text } plain words, { text, error } the learner's words of an error (red underline),
 * { insert, error } a missing word (shown only as the green fix). Errors are applied left to right, overlaps dropped.
 */
export function lineTokens(line) {
  const words = clean(line?.text).split(' ').filter(Boolean);
  const errors = [...(line?.errors || [])].sort((a, b) => a.from - b.from || a.to - b.to);
  const out = [];
  let at = 0;
  const plain = (to) => { if (to > at) out.push({ text: words.slice(at, to).join(' ') }); at = Math.max(at, to); };
  errors.forEach((error, index) => {
    if (error.from < at || error.from > words.length) return;
    plain(error.from);
    const to = Math.min(error.to, words.length);
    const item = { ...error, index, said: words.slice(error.from, to).join(' ') };
    if (to === error.from) out.push({ insert: error.fix, error: item });
    else { out.push({ text: item.said, error: item }); at = to; }
  });
  plain(words.length);
  return out;
}

// the sentence of the line that holds word `index` (for „Lisa kodutöösse”)
export function sentenceAt(text, index) {
  let first = 0;
  for (const sentence of clean(text).split(/(?<=[.!?…])\s+/)) {
    const n = sentence.split(' ').filter(Boolean).length;
    if (index < first + n) return sentence;
    first += n;
  }
  return clean(text);
}

// the corrected sentence: the error's words replaced by its fix
export function correctedSentence(text, error) {
  const words = clean(text).split(' ');
  const fixed = [...words.slice(0, error.from), ...(error.fix ? [error.fix] : []), ...words.slice(error.to)].join(' ');
  return sentenceAt(fixed, error.from);
}

/**
 * „✓ Vigade hulka” → „Vea ring” (practice/engine/errorLoop.js): the learner's sentence of the error, the right one and
 * the changed words in each ({ said, corrected, span: { said: [a, b], corrected: [a, b] } }), or null.
 */
export function loopFromLine(line, error) {
  const words = clean(line?.text).split(' ').filter(Boolean);
  if (!error || !Number.isInteger(error.from) || !Number.isInteger(error.to) || error.from > words.length) return null;
  const said = sentenceAt(line.text, error.from);
  // the first word of that sentence in the line
  let first = 0;
  for (const sentence of clean(line.text).split(/(?<=[.!?…])\s+/)) {
    const n = sentence.split(' ').filter(Boolean).length;
    if (error.from < first + n || error.from === words.length) break;
    first += n;
  }
  if (error.from === words.length) first = words.length - said.split(' ').filter(Boolean).length;
  const fixWords = clean(error.fix).split(' ').filter(Boolean).length;
  const from = error.from - first;
  const to = Math.min(error.to, words.length) - first;
  return { said, corrected: correctedSentence(line.text, error), span: { said: [from, to], corrected: [from, from + fixWords] } };
}

// „✓ Vigade hulka”: the „Hetk” label (≤ 80 characters, lessonMoments) of a confirmed error
export function errorMomentLabel(error) {
  const said = clean(error?.said) || '…';
  const fix = clean(error?.fix) || '(ära ütle)';
  const label = `Viga: ${said} → ${fix}`;
  return label.length <= 80 ? label : `${label.slice(0, 79)}…`;
}

// „Lisa kodutöösse”: one homework task from the learner's own sentence (the answer is not given away)
export const homeworkTask = (sentence) => `Paranda oma lause tunnist: „${clean(sentence).slice(0, 200)}”`;

/**
 * The card's status dot: 'listening' (recording, the Mac's live loop is on), 'offline' (no fresh Mac heartbeat),
 * 'off' (the Mac runs without the live loop), 'consent' (no recording consent), 'waiting' (not recording yet).
 */
export function liveStatus({ recording = false, consent = null, transcriber = {} } = {}) {
  if (consent === false) return 'consent';
  if (transcriber.known && !transcriber.online) return 'offline';
  if (!recording) return 'waiting';
  if (transcriber.known && !transcriber.live) return 'off';
  return 'listening';
}

export const STATUS_LABEL = Object.freeze({
  listening: 'kuulab',
  offline: 'Mac pole kättesaadav',
  off: 'otse tekst on Macis välja lülitatud',
  consent: 'ei salvesta',
  waiting: 'ootab salvestust',
});

// ── Abiline v2 (owner OK on mockup A 2026-12-21, printimiseks/abiline-makett-v2) ──
// The Mac (tools/lesson-transcriber/liveHints.js) writes next to the lines a hint queue: only errors that are sure,
// repeated (or a pattern the correction model gets right), not self-corrected, not read from the sheet, not Russian —
// at most one new one per 2.5 min. The card shows one at a time with a ready question for the teacher.

const HINT_KINDS = ['eitus', 'palju', 'olema', 'sonajarg', 'infinitiiv', 'vorm', 'puudu', 'liigne'];
/** The file's hints[] → clean hints (anything malformed dropped; an older file without hints → []). */
export function liveHintsOf(file = {}) {
  return (Array.isArray(file?.hints) ? file.hints : [])
    .filter((h) => h && typeof h.id === 'string' && clean(h.sentence) && Number.isInteger(h.from) && Number.isInteger(h.to) && h.to >= h.from && HINT_KINDS.includes(h.kind))
    .map((h) => ({
      id: h.id, lineSeq: Number(h.lineSeq), startMs: Number(h.startMs) || 0, atMs: Number(h.atMs) || 0, sentence: clean(h.sentence),
      from: h.from, to: h.to, said: clean(h.said), fix: clean(h.fix), context: clean(h.context), kind: h.kind,
      label: clean(h.label) || 'Viga', prompt: clean(h.prompt), count: Math.max(1, Number(h.count) || 1),
    }))
    .sort((a, b) => a.atMs - b.atMs);
}

/** The file's summary → { total, selfCorrected, reading, lagMs, waiting } (older files: counted from the lines). */
export function liveSummary(file = {}, docs = []) {
  const s = file?.summary || {};
  const total = Number.isFinite(Number(s.total)) ? Number(s.total) : (Array.isArray(docs) ? docs.filter((d) => d && d.status !== 'skipped' && clean(d.text)).length : 0);
  return { total, selfCorrected: Math.max(0, Number(s.selfCorrected) || 0), reading: Boolean(s.reading), lagMs: Math.max(0, Number(s.lagMs) || 0), waiting: Math.max(0, Number(s.waiting) || 0) };
}

// a hint the teacher did not act on for this long (lesson time) gives way to newer ones
export const HINT_STALE_MS = 5 * 60 * 1000;
/**
 * The hints still to show (handled ones out; ones older than HINT_STALE_MS out when a newer one is waiting), oldest
 * first: the card shows the first, „1 / N”.
 */
export function hintQueue(hints = [], handled = {}, nowMs = 0) {
  const open = hints.filter((h) => !handled[h.id]);
  const fresh = open.filter((h) => nowMs - h.atMs < HINT_STALE_MS);
  return fresh.length ? fresh : open.slice(-1);
}

/** A hint's sentence as pieces: { text } plain, { said } the struck words, { gap } a missing word's place. */
export function hintTokens(hint) {
  const words = clean(hint?.sentence).split(' ').filter(Boolean);
  const from = Math.min(hint?.from ?? 0, words.length); const to = Math.min(Math.max(hint?.to ?? from, from), words.length);
  const out = [];
  if (from) out.push({ text: words.slice(0, from).join(' ') });
  if (to > from) {
    // the struck word keeps its punctuation outside the strike („korda,” → ~~korda~~,)
    const said = words.slice(from, to).join(' ');
    const m = /^(.*?)([.,!?;:…]*)$/.exec(said);
    out.push({ said: m[1] || said });
    if (m[2]) out.push({ text: m[2], glue: true });
  } else out.push({ gap: true });
  if (to < words.length) out.push({ text: words.slice(to).join(' ') });
  return out;
}

// „1 min tagasi” / „praegu” (lesson time: the hint's line against the newest line)
export function agoLabel(startMs, nowMs) {
  const min = Math.floor(Math.max(0, (Number(nowMs) || 0) - (Number(startMs) || 0)) / 60000);
  return min < 1 ? 'praegu' : `${min} min tagasi`;
}

// the Mac is behind when its newest line came this late or files wait
export const LAG_MS = 12000;
export const isLagging = (summary = {}) => (Number(summary.lagMs) || 0) > LAG_MS || (Number(summary.waiting) || 0) >= 3;

// the grey chip of a line in „Kõik read”
export const FILTER_LABEL = Object.freeze({ foreign: 'teine keel', fragment: 'pooleli', reading: 'loeb lehelt' });
// the chip of a filtered line: a Russian line says „RU”, the rest their filter
export const filterLabel = (line) => (line?.lang === 'ru' ? 'RU' : FILTER_LABEL[line?.filter] || '');

// a hint as a live line + error for the existing actions (useLiveErrorActions: „Hetk”, homework)
export function hintAsError(hint) {
  return {
    line: { key: `hint:${hint.id}`, seq: hint.lineSeq, startMs: hint.startMs, text: hint.sentence },
    error: { index: 0, from: hint.from, to: hint.to, said: hint.said || '…', fix: hint.fix, kind: hint.kind },
  };
}
