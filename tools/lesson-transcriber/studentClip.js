'use strict';
// „▶ Kuula viimast katset (20 s)” on the handover card (docs/HANDOVER_CARD.md „Heli asendajale”, owner 2026-12-18):
// the learner's LAST ~20 s of speech in a lesson, the learner's voice only, cut once on this Mac after the lesson is
// transcribed and stored next to the lesson's audio (`lessonRecordings/{id}/student-clip.m4a`); it goes at 60 days
// unless it holds an error / teacher mark (retention.js keptFiles), never re-cut after `clipsDeletedAt`. Pure planning here; index.js downloads, cuts (ffmpeg) and uploads.

const CLIP_PATH = 'student-clip.m4a';
const CLIP_MAX_MS = 20000;
// shorter than this is not worth a button (a „jah” or a name)
const CLIP_MIN_MS = 3000;
const PAD_MS = 150;
const MIN_WORDS = 3;

const words = (text) => String(text || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** the learner's own lines that can be played: the learner's speaker, the lesson language, a few words */
function learnerLines(transcript = [], lessonLang = 'et') {
  return (Array.isArray(transcript) ? transcript : []).filter((l) => l && l.speaker === 'student'
    && Number.isFinite(l.startMs) && Number.isFinite(l.endMs) && l.endMs > l.startMs
    && (!l.lang || l.lang === lessonLang) && !l.english && words(l.text) >= MIN_WORDS);
}

/** where the words of a line really are (word times, flat [start, end, …] ms from the line's start), else the line */
function spoken(line) {
  const w = Array.isArray(line.wordMs) ? line.wordMs.filter(Number.isFinite) : [];
  if (w.length >= 2) {
    const from = line.startMs + Math.min(...w);
    const to = line.startMs + Math.max(...w);
    if (to > from) return { from, to };
  }
  return { from: line.startMs, to: line.endMs };
}

/** the file of `track` that holds `ms` of the lesson, with its start */
function fileAt(segments, ms, track) {
  return segments.find((s) => s.track === track && ms >= (s.startMs || 0) && ms < (s.startMs || 0) + (s.durationMs || 0)) || null;
}

/**
 * The pieces to cut: going back from the lesson's end, the learner's lines (padded a little) until ~20 s, in lesson
 * order. Each piece is inside one audio file of the learner's track (`student`; a classroom lesson: `room`, where the
 * voices were separated — only lines marked `student` are used). null when there is not enough of the learner.
 * → { pieces: [{ path, fromSec, toSec, startMs, endMs }], ms, fromMs, toMs }
 */
function planStudentClip(recording = {}, { maxMs = CLIP_MAX_MS, minMs = CLIP_MIN_MS, pad = PAD_MS } = {}) {
  if (!recording || recording.audioDeletedAt) return null;
  const segments = (Array.isArray(recording.segments) ? recording.segments : []).filter((s) => s?.path && s.durationMs > 0);
  const track = segments.some((s) => s.track === 'student') ? 'student' : segments.some((s) => s.track === 'room') ? 'room' : '';
  if (!track) return null;
  // a classroom lesson whose voices were not told apart surely (no teacher profile): no clip, it may hold the teacher
  if (track === 'room' && ['low', 'none'].includes(recording.speakerConfidence)) return null;
  const lines = learnerLines(recording.transcript, recording.language || 'et').sort((a, b) => b.startMs - a.startMs);
  const picked = [];
  let total = 0;
  for (const line of lines) {
    if (total >= maxMs) break;
    const { from, to } = spoken(line);
    const file = fileAt(segments, from, track);
    if (!file) continue;
    const fileEnd = (file.startMs || 0) + file.durationMs;
    const start = Math.max(file.startMs || 0, from - pad);
    // a long line: its beginning, as much as is left of the 20 s
    const end = Math.min(fileEnd, to + pad, start + (maxMs - total));
    if (end - start < 500) continue;
    picked.push({ path: file.path, fromSec: (start - (file.startMs || 0)) / 1000, toSec: (end - (file.startMs || 0)) / 1000, startMs: Math.round(start), endMs: Math.round(end) });
    total += end - start;
  }
  if (total < minMs) return null;
  const pieces = picked.sort((a, b) => a.startMs - b.startMs);
  return { pieces, ms: Math.round(total), fromMs: pieces[0].startMs, toMs: pieces.at(-1).endMs };
}

/** ffmpeg arguments: the cut pieces (16 kHz mono WAV) joined into one small AAC file */
function concatArgs(pieceFiles, out) {
  const inputs = pieceFiles.flatMap((f) => ['-i', f]);
  const labels = pieceFiles.map((_, i) => `[${i}:a]`).join('');
  return ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `${labels}concat=n=${pieceFiles.length}:v=0:a=1[a]`,
    '-map', '[a]', '-ac', '1', '-ar', '16000', '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', out];
}

/** a finished recording that still needs its clip (or a retry): transcribed, audio not deleted, not tried */
function needsClip(recording = {}, now = Date.now(), days = 60) {
  const t = Date.parse(recording.endedAt || recording.startedAt || '');
  return recording.status === 'done' && !recording.audioDeletedAt && !recording.clipsDeletedAt && !recording.studentClip
    && Boolean(t) && now - t < days * 24 * 60 * 60 * 1000;
}

module.exports = { CLIP_PATH, CLIP_MAX_MS, CLIP_MIN_MS, planStudentClip, concatArgs, needsClip, learnerLines };
