'use strict';
// Which learner lines become clips for the ASR gold set / training set (docs/LESSON_RECORDING.md „Kõnetuvastuse
// kohandamine”). Pure functions only: cut.js reads Firestore / Storage and calls these.
//
// Basis (owner 2026-12-22): the client contract covers using lesson recordings to improve our own service, so every
// Estonian learner recording still in Storage may be used — except a learner whose card says
// `asrTrainingOptOut === true` (opt-out, default: included) or `recordingConsent === false` (not recorded at all;
// its short files are deleted hourly anyway).
const crypto = require('node:crypto');

const OPT_OUT_FIELD = 'asrTrainingOptOut';
const MIN_MS = 1500;   // shorter lines are mostly „jah” / „ei” / one word: little to learn, hard to judge
const MAX_MS = 20000;  // whisper's window is 30 s; long lines are usually two utterances glued together
const MIN_WORDS = 2;
const PAD_MS = 250;    // sound kept before / after the line's times (the VAD cuts close)

// a learner card may be used for recognition work
function cardAllowed(card) {
  if (!card || typeof card !== 'object') return false;      // a card that is gone: nothing (orphans are not kept either)
  if (card[OPT_OUT_FIELD] === true) return false;
  if (card.recordingConsent === false) return false;
  return true;
}

// Training uses adults only (review 2026-12-22: minors — school pupils, the kids' club — are left out of training by
// default). Positive evidence needed: birthYear ≥ 19 years back, the card's `grade` „Täiskasvanu”, or
// `parentAsStudent`. A school grade („9. klass”, „Eelkool”), a parent link or nothing known → not an adult.
function isAdult(card, now = new Date()) {
  if (!card || typeof card !== 'object') return false;
  const by = Number(card.birthYear);
  if (Number.isInteger(by) && by > 1900) return now.getFullYear() - by >= 19;
  if (card.parentAsStudent === true) return true;
  return /täiskasvanu|adult|взросл/i.test(String(card.grade || ''));
}

/**
 * Learner split (review 2026-12-22: the eval learners are never in training — split by learner, not by clip).
 *   learners [{ id (pseudonym), adult, level }], previous { id: 'eval' | 'train' } (kept: a learner never moves)
 * Not adults → eval (they may not be trained on anyway). Adults → train, except `evalAdults` of them (one per level
 * while possible, by pseudonym order) so the eval set also has adult voices.
 */
function splitLearners(learners, { previous = {}, evalAdults = 2 } = {}) {
  const out = { ...previous };
  for (const l of learners) if (!out[l.id] && !l.adult) out[l.id] = 'eval';
  const adults = learners.filter((l) => l.adult && !out[l.id]).sort((a, b) => a.id.localeCompare(b.id));
  let have = Object.entries(out).filter(([id, r]) => r === 'eval' && learners.find((l) => l.id === id)?.adult).length;
  const usedLevels = new Set();
  for (const pass of [0, 1]) {
    for (const l of adults) {
      if (have >= evalAdults || out[l.id]) continue;
      if (pass === 0 && usedLevels.has(l.level)) continue;
      out[l.id] = 'eval'; usedLevels.add(l.level); have += 1;
    }
  }
  for (const l of adults) if (!out[l.id]) out[l.id] = 'train';
  return out;
}

// the lesson analysis' learner errors that fall on a line (said → corrected), for the error-preservation metric.
// Only a one-part lesson: a joined lesson's error times are on the joined clock (as in retention.js).
function lineErrors(analysis, line, slackMs = 500) {
  if (!analysis || !Array.isArray(analysis.errors)) return [];
  if (Array.isArray(analysis.parts) && analysis.parts.length > 1) return [];
  return analysis.errors.filter((e) => e && e.source !== 'teacher' && typeof e.said === 'string' && typeof e.corrected === 'string'
    && Number(e.startMs) >= line.startMs - slackMs && Number(e.startMs) <= line.endMs + slackMs)
    .map((e) => ({ said: e.said, corrected: e.corrected, ...(e.unsure ? { unsure: true } : {}) }));
}

// a recording that can give learner clips: Estonian, transcribed, web lesson (own student track), audio still there
function recordingUsable(rec) {
  if (!rec || rec.status !== 'done' || rec.audioDeletedAt) return false;
  if ((rec.language || 'et') !== 'et') return false;
  if (rec.mode === 'classroom') return false;               // one `room` track, voices mixed: not clean learner audio
  return (rec.segments || []).some((s) => s && s.track === 'student' && s.path);
}

// the invitation (= lesson) of a recording id `<invitationId>_<ms>`: parts of one lesson share it
function lessonOf(recordingId) {
  const m = String(recordingId || '').match(/^(.*)_\d+$/);
  return m ? m[1] : String(recordingId || '');
}

// short stable pseudonym (local manifests only; never names)
function pseudo(prefix, id) {
  return `${prefix}-${crypto.createHash('sha256').update(String(id || '')).digest('hex').slice(0, 8)}`;
}

const wordsOf = (text) => String(text || '').trim().split(/\s+/).filter(Boolean);

// The teacher's correction of a line (transcriptCorrections) when it still fits the stored line; '' = noise.
function correctionFor(corrections, recordingId, lineIdx, line) {
  const c = corrections.get(`${recordingId}_${lineIdx}`);
  if (!c || c.undoneAt || typeof c.original !== 'string' || typeof c.corrected !== 'string') return null;
  if (String(line?.text || '').trim() !== c.original.trim()) return null;
  return c.corrected.replace(/\s+/g, ' ').trim();
}

/**
 * The learner's usable lines of one recording, as clip candidates.
 *   rec: lessonRecordings doc ({ id, segments, transcript }), corrections: Map id → transcriptCorrections doc
 * → [{ lineIdx, startMs, endMs, file (Storage path), fileStartMs, fromMs, toMs, night, unsure, corrected? }]
 */
function candidateLines(rec, { corrections = new Map(), minMs = MIN_MS, maxMs = MAX_MS, padMs = PAD_MS, analysis = null } = {}) {
  const segs = (rec.segments || []).filter((s) => s && s.track === 'student' && s.path)
    .map((s) => ({ ...s, startMs: Number(s.startMs) || 0, durationMs: Number(s.durationMs) || 0 }));
  const out = [];
  (rec.transcript || []).forEach((line, lineIdx) => {
    if (!line || line.speaker !== 'student') return;
    if (line.lang && line.lang !== 'et') return;             // Russian / other language lines
    if (line.mixed || line.english || line.langUnsure) return;
    const startMs = Number(line.startMs); const endMs = Number(line.endMs);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return;
    const dur = endMs - startMs;
    if (dur < minMs || dur > maxMs) return;
    const fixed = correctionFor(corrections, rec.id, lineIdx, line);
    if (fixed === '') return;                                  // the teacher marked it noise
    const text = fixed ?? String(line.text || '').trim();
    if (wordsOf(text).length < MIN_WORDS) return;
    const seg = segs.find((s) => startMs >= s.startMs && endMs <= s.startMs + s.durationMs);
    if (!seg) return;                                          // crosses a file boundary
    const fromMs = Math.max(0, startMs - seg.startMs - padMs);
    const toMs = Math.min(seg.durationMs, endMs - seg.startMs + padMs);
    out.push({
      lineIdx, startMs, endMs, file: seg.path, fileStartMs: seg.startMs, fromMs, toMs,
      night: String(line.text || '').trim(),
      unsure: Array.isArray(line.unsure) ? line.unsure.length : 0,
      asr2: !!line.asr2,
      ...(fixed != null ? { corrected: fixed } : {}),
      errors: lineErrors(analysis, { startMs, endMs }),
    });
  });
  return out;
}

// deterministic shuffle (xorshift on a string seed): the same seed picks the same clips
function seeded(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
}
function shuffle(list, seed) {
  const rnd = seeded(seed); const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/**
 * Pick clips over many lessons: at most `perLesson` lines a lesson, lessons round-robin over learners and levels so
 * one talkative learner does not fill the set, until `targetMs` of audio.
 *   pools: [{ lesson, student, level, lines: [...candidateLines] }]
 */
function pickClips(pools, { targetMs, perLesson = 6, seed = 'gold', prefer = () => 0 } = {}) {
  const queues = shuffle(pools, seed).map((p) => ({
    ...p,
    lines: shuffle(p.lines, `${seed}:${p.lesson}`).sort((a, b) => prefer(b) - prefer(a)).slice(0, perLesson),
  }));
  // round-robin by level, then by learner inside the level
  const byLevel = new Map();
  for (const q of queues) { if (!byLevel.has(q.level)) byLevel.set(q.level, []); byLevel.get(q.level).push(q); }
  const picked = []; let total = 0;
  let progress = true;
  while (total < targetMs && progress) {
    progress = false;
    for (const list of byLevel.values()) {
      const q = list.find((x) => x.lines.length);
      if (!q) continue;
      const line = q.lines.shift();
      list.push(list.splice(list.indexOf(q), 1)[0]);          // this lesson to the back of its level
      picked.push({ ...line, lesson: q.lesson, student: q.student, level: q.level, recordingId: q.recordingId });
      total += line.toMs - line.fromMs;
      progress = true;
      if (total >= targetMs) break;
    }
  }
  return picked;
}

// lines of an excluded set (the gold set) by recording: training must not hear those sentences or their neighbours
const NEAR_LINES = 6;
const NEAR_MS = 45000;
function nearIndex(rows = []) {
  const m = new Map();
  for (const r of rows) {
    if (!m.has(r.recordingId)) m.set(r.recordingId, []);
    m.get(r.recordingId).push({ lineIdx: Number(r.lineIdx), startMs: Number.isFinite(r.startMs) ? r.startMs : null });
  }
  return m;
}
function isNear(index, recordingId, line) {
  return (index.get(recordingId) || []).some((g) => Math.abs(g.lineIdx - line.lineIdx) <= NEAR_LINES
    || (g.startMs != null && Math.abs(g.startMs - line.startMs) <= NEAR_MS));
}

module.exports = {
  isAdult, splitLearners, lineErrors,
  nearIndex, isNear, NEAR_LINES, NEAR_MS,
  OPT_OUT_FIELD, MIN_MS, MAX_MS, PAD_MS,
  cardAllowed, recordingUsable, lessonOf, pseudo, candidateLines, pickClips, shuffle, correctionFor,
};
