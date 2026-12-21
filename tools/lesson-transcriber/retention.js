'use strict';
// What stays in `lessonRecordings/{id}/` and for how long (owner 2026-12-20/21, docs/LESSON_RECORDING.md „Säilitamine”):
// - the full lesson audio (the 5-minute parts, the teacher's files, everything else) is deleted AUDIO_KEEP_DAYS (60)
//   after the lesson, as before;
// - only the SHORT learner files that are training data stay longer, up to CLIP_KEEP_DAYS (default 1825 = 5 years):
//   a live file `live-{seq}-{startMs}.webm` (or the handover clip `student-clip.m4a`) is kept only when it holds a
//   flagged error (its live-lines.json line has errors, or an analysis error starts inside it) or something the
//   teacher acted on (a „Hetk” / „✓ Vigade hulka” moment, a transcriptCorrections line) — data minimisation, the
//   lesson cannot be rebuilt from them. live-lines.json keeps only the lines of the kept files. All other live files go
//   with the audio at 60 days. Names carry no person (only the folder's recording id); uploads have a content type only;
// - a card with `recordingConsent === false` loses its short files at the next run (the full audio still at 60 days);
//   a recording without a learner or whose card is gone (orphan) gets no long retention.
// Pure planning here; index.js lists, reads and deletes the files.

const { LIVE_FILE, LINES_FILE, ARCHIVE_FILE } = require('./liveTranscript');
const { CLIP_PATH } = require('./studentClip');

const DAY = 24 * 60 * 60 * 1000;
const AUDIO_KEEP_DAYS = 60;
const CLIP_KEEP_DAYS_DEFAULT = 1825;

/** CLIP_KEEP_DAYS from the environment: a whole number of days ≥ 60, otherwise the default (5 years) */
function clipKeepDays(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= AUDIO_KEEP_DAYS ? n : CLIP_KEEP_DAYS_DEFAULT;
}

/** a short learner file that may outlive the lesson's audio (by its name only; the folder is the recording id) */
function isKeptClip(name) {
  const base = String(name || '').split('/').pop();
  return LIVE_FILE.test(base) || base === LINES_FILE || base === ARCHIVE_FILE || base === CLIP_PATH;
}

const endOf = (recording) => Date.parse(recording?.endedAt || recording?.startedAt || '');
// ms padding around a file when matching an error / mark time to it (marks are set at a line's start)
const PAD_MS = 500;
const LAST_FILE_MS = 10000;

/**
 * What the cleanup does with one done/failed recording now.
 * consent: the card's `recordingConsent` — undefined = unset (the contract's yes), false = „Ei salvesta”,
 * null = no card found (orphan).
 * → 'none'
 *   | 'audio'    60 days: delete everything but the short files worth keeping (keptFiles), strip live-lines.json
 *   | 'all'      delete the whole folder (refused / orphan / past CLIP_KEEP_DAYS at the first cleanup)
 *   | 'clips'    the audio is already gone: delete the kept short files too
 *   | 'clipsNow' the card says „Ei salvesta”: delete the short files now, the full audio waits for its 60 days
 */
function retentionStep(recording, { now = Date.now(), consent, clipDays = CLIP_KEEP_DAYS_DEFAULT, audioDays = AUDIO_KEEP_DAYS } = {}) {
  const end = endOf(recording);
  if (!end) return 'none';
  const age = now - end;
  const refused = consent === false;
  const noLongKeep = refused || consent === null || !recording?.studentId || age > clipDays * DAY;
  if (!recording?.audioDeletedAt) {
    if (age > audioDays * DAY) return noLongKeep ? 'all' : 'audio';
    return refused && !recording?.clipsDeletedAt ? 'clipsNow' : 'none';
  }
  // audio already deleted. Folders deleted whole before 2026-12-20 have nothing left; `clipsKept` marks the others.
  if (!recording.clipsKept || recording.clipsDeletedAt) return 'none';
  return noLongKeep ? 'clips' : 'none';
}

/**
 * The short files worth keeping past 60 days (training data only).
 * files: names in the folder; lines: live-lines.json lines; marksMs: times (ms from the recording start) of analysis
 * errors, teacher moments and corrected lines; clip: the recording's `studentClip` ({ path, fromMs, toMs }) if any.
 * → Set of file names (basenames)
 */
function keptFiles({ files = [], lines = [], marksMs = [], clip = null } = {}) {
  const lineOf = new Map((Array.isArray(lines) ? lines : []).filter((l) => l?.audio).map((l) => [l.audio, l]));
  const chunks = files.map((f) => String(f).split('/').pop()).filter((n) => LIVE_FILE.test(n))
    .map((name) => ({ name, startMs: Number(LIVE_FILE.exec(name)[2]) })).sort((a, b) => a.startMs - b.startMs);
  const marks = marksMs.map(Number).filter(Number.isFinite);
  const inside = (from, to) => marks.some((ms) => ms >= from - PAD_MS && ms <= to + PAD_MS);
  const keep = new Set();
  chunks.forEach((c, i) => {
    const line = lineOf.get(c.name);
    const next = chunks[i + 1];
    const endMs = Number.isFinite(line?.endMs) && line.endMs > c.startMs ? line.endMs : next ? next.startMs : c.startMs + LAST_FILE_MS;
    const flagged = Array.isArray(line?.errors) && line.errors.length > 0;
    if (flagged || inside(c.startMs, endMs)) keep.add(c.name);
  });
  const names = new Set(files.map((f) => String(f).split('/').pop()));
  if (names.has(CLIP_PATH) && Number.isFinite(clip?.fromMs) && Number.isFinite(clip?.toMs) && inside(clip.fromMs, clip.toMs)) keep.add(CLIP_PATH);
  return keep;
}

/** live-lines.json after 60 days: only the lines whose file is kept (the lesson cannot be read back from it) */
function strippedLines(lines = [], kept = new Set()) {
  return (Array.isArray(lines) ? lines : []).filter((l) => l?.audio && kept.has(l.audio));
}

/** analysis errors' times, only when they are on this recording's own timeline (a single-part lesson) */
function analysisMarks(recording = {}) {
  const a = recording.analysis || {};
  if (a.partOf || (Array.isArray(a.parts) && a.parts.length > 1)) return [];
  return (Array.isArray(a.errors) ? a.errors : []).map((e) => Number(e?.startMs)).filter(Number.isFinite);
}

module.exports = { AUDIO_KEEP_DAYS, CLIP_KEEP_DAYS_DEFAULT, clipKeepDays, isKeptClip, retentionStep, keptFiles, strippedLines, analysisMarks };
