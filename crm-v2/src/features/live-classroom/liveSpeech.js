// „Õpilane räägib · otse” (owner 2026-12-20): the learner's live text in the teacher's room. Pure helpers for the card
// (LiveSpeechCard.jsx). The school Mac writes the lines into Storage `lessonRecordings/{recordingId}/live-lines.json`:
//   { seq, startMs, endMs, text, unsure[], errors[{ from, to, fix, kind, unsure? }], status: checking|done|skipped, lagMs,
//     audio: 'live-000012-63500.webm' (the learner's short file, kept up to 5 years without a name, retention.js), audioOffsetMs }
// `from` / `to`: word indexes in `text.split(' ')`; from == to = a missing word before word `from`.

export const MAX_LINES = 60;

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
