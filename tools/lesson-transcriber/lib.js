'use strict';
// Pure helpers of the lesson transcriber (tested with node:test).

// Lines whisper tends to invent on silence or music; dropped before they reach the teacher.
const JUNK = [
  /^\s*[[(].*[\])]\s*$/, // [MUSIC], (inaudible)
  /subtitles? (by|made)/i, /субтитр/i, /корректор\s+\p{Lu}\./iu, /redaktor subtiitrite/i, /tõlkis/i,
  /^\s*(thank you|thanks for watching)\.?\s*$/i, /продолжение следует/i,
  /^[^\p{L}\p{N}]*$/u, // only punctuation („.”, „…”)
];

// Whisper sometimes loops („ja, ja, ja, …”, „to be able to be able …”): a word or a group of up to 6 words repeated
// three or more times in a row is kept once.
function collapseRepeats(text) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const norm = (w) => w.toLocaleLowerCase().replace(/[.,!?;:…"„“”]+/g, '');
  const out = [];
  let i = 0;
  while (i < words.length) {
    let skipped = false;
    for (let n = 6; n >= 1 && !skipped; n -= 1) {
      if (i + n * 3 > words.length) continue;
      const unit = words.slice(i, i + n).map(norm).join(' ');
      if (!unit) continue;
      let times = 1;
      while (i + n * (times + 1) <= words.length && words.slice(i + n * times, i + n * (times + 1)).map(norm).join(' ') === unit) times += 1;
      if (times >= 3) { out.push(...words.slice(i, i + n)); i += n * times; skipped = true; }
    }
    if (!skipped) { out.push(words[i]); i += 1; }
  }
  return out.join(' ');
}

// whisper invents short English sentences on unclear speech („I'm going to talk to you”, „I just love it”) and the
// line is tagged with the lesson language; in an Estonian line a sentence of only English words is noise (owner
// 2026-10-11, Monika's lesson)
const ENGLISH = new Set(['i', "i'm", 'im', 'you', 'your', 'we', "we'll", 'it', "it's", 'is', 'are', 'a', 'an', 'the', 'to', 'of', 'and', 'but',
  'yeah', 'yes', 'oh', 'well', 'just', 'love', 'going', 'talk', 'moment', 'so', 'okay', 'ok', 'what', 'this', 'that', 'do', "don't",
  'know', 'thank', 'thanks', 'please', 'let', "let's", 'go', 'all', 'right', 'good', 'very', 'much', 'me', 'my', 'here', 'there', 'now']);
function isEnglishNoise(text, lang = 'et') {
  if (lang !== 'et') return false;
  const list = String(text || '').toLowerCase().split(/\s+/).map((w) => w.replace(/^[^a-z']+|[^a-z']+$/g, '')).filter(Boolean);
  if (!list.length || /[õäöüšž]/i.test(text) || list.some((w) => !/^[a-z']+$/.test(w))) return false;
  return list.filter((w) => ENGLISH.has(w)).length / list.length >= 0.5;
}

function cleanText(text) {
  const t = collapseRepeats(String(text || '').replace(/\s+/g, ' ').trim());
  if (!t || JUNK.some((re) => re.test(t))) return '';
  return t;
}

// ── languages per phrase ────────────────────────────────────────
// A lesson mixes languages (Estonian practice, Russian explanations): each phrase is transcribed in its own language.
// whisper-vad-speech-segments output („Speech segment 3: start = 1322.00, end = 1373.00”, centiseconds) → ms
function parseVadSegments(output) {
  return [...String(output || '').matchAll(/start\s*=\s*([\d.]+),\s*end\s*=\s*([\d.]+)/g)]
    .map((m) => ({ startMs: Math.round(Number(m[1]) * 10), endMs: Math.round(Number(m[2]) * 10) }))
    .filter((s) => s.endMs > s.startMs);
}
// speech close together becomes one chunk (one phrase or a few), at most `maxMs` long
function groupChunks(segments, { maxGapMs = 1200, maxMs = 25000, padMs = 200, totalMs = Infinity } = {}) {
  const chunks = [];
  for (const s of segments) {
    const last = chunks[chunks.length - 1];
    if (last && s.startMs - last.endMs <= maxGapMs && s.endMs - last.startMs <= maxMs) last.endMs = s.endMs;
    else chunks.push({ ...s });
  }
  return chunks.map((c) => ({ startMs: Math.max(0, c.startMs - padMs), endMs: Math.min(totalMs, c.endMs + padMs) }));
}
// „auto-detected language: ru (p = 0.97)” → { lang, p }
function parseDetectedLanguage(output) {
  const m = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([\d.]+)\)/i.exec(String(output || ''));
  return m ? { lang: m[1].toLowerCase(), p: Number(m[2]) } : null;
}
// A lesson speaks its own language (Estonian, or English in an English lesson) and Russian for explanations. Short
// answers of a learner are often guessed as English (or Finnish, Polish…) and whisper then invents an English sentence
// („My eyes” for „Majas”), so only these two are allowed; an unsure or other guess is the lesson's language.
// `ruMin`: how sure the guess must be to take Russian — the learner's track asks more (0.8), so his Estonian goes to
// TalTech's verbatim Estonian model unless it is clearly Russian.
function chooseLanguage(detected, lessonLang = 'et', { ruMin = 0.5 } = {}) {
  if (!detected) return lessonLang;
  if (detected.lang === 'ru') return detected.p >= ruMin ? 'ru' : lessonLang;
  return detected.lang === lessonLang && detected.p >= 0.5 ? detected.lang : lessonLang;
}

// A word whisper was unsure of (its least sure token below this) is marked, so a guess is not taken for what was said.
const UNSURE_P = 0.4;
// whisper's full JSON (-ojf): the words of one piece with the least probability of their tokens; special tokens
// („[_TT_307]”, „[_BEG_]”) are not words
function tokenWords(tokens = []) {
  const words = [];
  for (const t of tokens) {
    const text = String(t?.text || '');
    if (/^\[_.*\]$/.test(text.trim())) continue;
    const p = Number.isFinite(t?.p) ? t.p : 1;
    if (!words.length || /^\s/.test(text)) words.push({ text: text.trim(), p });
    else { const last = words[words.length - 1]; last.text += text; last.p = Math.min(last.p, p); }
  }
  return words.filter((w) => w.text);
}

// whisper-cli -oj / -ojf output → lines with absolute time in the lesson; with token probabilities a line gets `unsure`:
// indexes of its unsure words (in `text.split(' ')`), only when cleaning left the words as they were
function parseWhisperJson(json, { speaker, offsetMs = 0 }) {
  const items = Array.isArray(json?.transcription) ? json.transcription : [];
  return items.map((it) => {
    const text = cleanText(it?.text);
    const line = { speaker, startMs: offsetMs + Number(it?.offsets?.from || 0), endMs: offsetMs + Number(it?.offsets?.to || 0), text };
    if (Array.isArray(it?.tokens) && text) {
      const words = tokenWords(it.tokens).filter((w) => /[\p{L}\p{N}]/u.test(w.text));
      const said = text.split(' ');
      if (words.length === said.length) {
        const unsure = words.map((w, i) => (w.p < UNSURE_P ? i : -1)).filter((i) => i >= 0);
        if (unsure.length) line.unsure = unsure;
      }
    }
    return line;
  }).filter((l) => l.text);
}

// both speakers in time order; consecutive lines of one speaker in one language close together become one line
// (the language of every line is kept for the CRM: badges, the language filter, the learner's share in Estonian)
function mergeDialogue(lines, { joinGapMs = 1500 } = {}) {
  const sorted = [...lines].sort((a, b) => a.startMs - b.startMs || (a.speaker === 'teacher' ? -1 : 1));
  const out = [];
  for (const l of sorted) {
    const last = out[out.length - 1];
    if (last && last.speaker === l.speaker && (last.lang || '') === (l.lang || '') && l.startMs - last.endMs <= joinGapMs) {
      const shift = last.text.split(' ').length;
      if (l.unsure?.length) last.unsure = [...(last.unsure || []), ...l.unsure.map((i) => i + shift)];
      last.text = `${last.text} ${l.text}`;
      last.endMs = Math.max(last.endMs, l.endMs);
    } else out.push({ ...l, ...(l.unsure ? { unsure: [...l.unsure] } : {}) });
  }
  // repeated identical lines are a whisper loop, keep one
  return out.filter((l, i) => !(i > 0 && out[i - 1].speaker === l.speaker && out[i - 1].text === l.text))
    .map(({ speaker, startMs, endMs, text, lang, unsure }) => ({
      speaker, startMs: Math.round(startMs), endMs: Math.round(endMs), text,
      ...(lang ? { lang } : {}), ...(unsure?.length ? { unsure } : {}),
    }));
}

const DAY = 24 * 60 * 60 * 1000;
function isAudioExpired(recording, now = Date.now(), days = 60) {
  const end = Date.parse(recording?.endedAt || recording?.startedAt || '');
  return Boolean(end) && !recording?.audioDeletedAt && now - end > days * DAY;
}

// Recording starts by itself with the call, so a page reload or a closed tab leaves a recording in "recording" and a
// new one begins. A live recording adds a segment every 5 min (updatedAt), so 15 min without one means it was left:
// hand it over for transcription then (was 3 h, owner 2026-10-09: the text of an interrupted lesson came hours late).
function isAbandoned(recording, now = Date.now(), minutes = 15) {
  const t = Date.parse(recording?.updatedAt || recording?.startedAt || '');
  return recording?.status === 'recording' && Boolean(t) && now - t > minutes * 60 * 1000;
}

// A lesson left in „transcribing” by a transcriber that died (this Mac restarted since it claimed it, or the claim is
// older than `hours`) goes back to the queue.
function isStaleTranscribing(recording, { host = '', startedAt = '', now = Date.now(), hours = 3 } = {}) {
  if (recording?.status !== 'transcribing') return false;
  const claimed = Date.parse(recording.transcribeStartedAt || '');
  if (!claimed) return true;
  if (host && recording.transcriber === host && startedAt && claimed < Date.parse(startedAt)) return true;
  return now - claimed > hours * 60 * 60 * 1000;
}

// Estonian lessons use TalTech's Estonian verbatim Whisper (far fewer errors on Estonian); other languages the
// general model. Falls back to the general model if the Estonian file is missing.
function pickModel(lang, { et, general }, exists = () => true) {
  return lang === 'et' && et && exists(et) ? et : general;
}

// Heartbeat doc `transcriberStatus/{workerId(host)}`: the CRM shows in the lesson room whether the Mac is working.
function workerId(host) {
  return String(host || 'mac').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mac';
}
// `recordingIds` (all parts of the lesson) and `detail` („vead 12/40”) only while analysing: the CRM shows the progress
// hours / windowOpen / progress (owner 2026-11-24: „я должен через сайт видеть прогресс”): the site shows the night
// window, whether it is open now and how far the lesson being transcribed is (parts done / all)
function heartbeat({ host, state = 'idle', recordingId = '', recordingIds = null, detail = '', startedAt, hours = '', windowOpen = null, progress = null, now = new Date() }) {
  return {
    host: String(host || '').slice(0, 100), state, recordingId, startedAt, lastSeenAt: now.toISOString(),
    hours: String(hours || '').slice(0, 20),
    ...(typeof windowOpen === 'boolean' ? { windowOpen } : {}),
    ...(progress && Number(progress.total) > 0 ? { progress: { done: Math.max(0, Math.min(Number(progress.done) || 0, Number(progress.total))), total: Number(progress.total) } } : {}),
    ...(Array.isArray(recordingIds) && recordingIds.length ? { recordingIds: recordingIds.slice(0, 20).map(String) } : {}),
    ...(detail ? { detail: String(detail).slice(0, 80) } : {}),
  };
}

// Night-only work (owner 2026-11-05: „уроки транскрибировались только ночью с 2 до 7”): TRANSCRIBE_HOURS="02-07" is a
// window in the Mac's local time (from inclusive, to exclusive; "22-06" wraps over midnight). Empty / invalid = always.
function parseHoursWindow(value) {
  const m = String(value || '').trim().match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
  if (!m) return null;
  const from = Number(m[1]); const to = Number(m[2]);
  if (from > 23 || to > 24 || from === to) return null;
  return { from, to };
}
function inHoursWindow(date, window) {
  if (!window) return true;
  const h = date.getHours();
  return window.from < window.to ? h >= window.from && h < window.to : h >= window.from || h < window.to;
}

// A 5-minute file that ffmpeg cannot open (a cut-off or empty webm: „invalid as first byte of an EBML number”,
// „Invalid data found”, „moov atom not found”) — production 2026-10-19 and 2026-12-08: one such file failed the whole lesson
// (45 and 23 files). Such a file is skipped; any other error (network, whisper) still fails the run as before.
function isBrokenAudio(err) {
  const text = String(err?.stderr || '') + String(err?.message || err || '');
  // only the file's own content: a local problem (no permission, missing file, full disk) is not „broken audio”
  if (/Permission denied|No such file|No space left/i.test(text)) return false;
  return /ffmpeg/i.test(text) && /EBML|Invalid data found|moov atom not found/i.test(text);
}

module.exports = {
  isBrokenAudio,
  parseHoursWindow, inHoursWindow,
  isEnglishNoise, tokenWords, UNSURE_P, collapseRepeats, parseVadSegments, groupChunks, parseDetectedLanguage, chooseLanguage, isStaleTranscribing, pickModel, cleanText, parseWhisperJson, mergeDialogue, isAudioExpired, isAbandoned, workerId, heartbeat };
