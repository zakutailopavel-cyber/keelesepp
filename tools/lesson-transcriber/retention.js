'use strict';
// What stays in `lessonRecordings/{id}/` and for how long (owner 2026-12-20, docs/LESSON_RECORDING.md „Säilitamine”):
// - the full lesson audio (the 5-minute parts, the teacher's files, everything else) is deleted AUDIO_KEEP_DAYS (60)
//   after the lesson, as before;
// - the SHORT learner clips stay up to CLIP_KEEP_DAYS (default 1825 = 5 years) to improve recognition of Estonian
//   learners' speech: the live text's files `live-{seq}-{startMs}.webm`, their text `live-lines.json` (audio + ASR
//   text + the teacher's confirmed error) and the handover clip `student-clip.m4a`. Their names carry no person —
//   only the folder's recording id — and they are uploaded with a content type only (no custom metadata);
// - recording is on by the service contract (owner 2026-12-20: `recordingConsent` unset = yes); a learner whose card
//   says `recordingConsent === false` (or a recording without a learner) keeps nothing: at 60 days the whole folder
//   goes, and clips already kept are deleted on the next run after the card is set to false.
// Pure planning here; index.js lists and deletes the files.

const { LIVE_FILE, LINES_FILE } = require('./liveTranscript');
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
  return LIVE_FILE.test(base) || base === LINES_FILE || base === CLIP_PATH;
}

const endOf = (recording) => Date.parse(recording?.endedAt || recording?.startedAt || '');

/**
 * What the cleanup does with one done/failed recording now.
 * consent: the learner card's `recordingConsent` (only an explicit false is a refusal; unset = the contract's yes).
 * → 'none' | 'audio' (delete everything but the kept clips, set audioDeletedAt)
 *   | 'all' (delete the whole folder, set audioDeletedAt and clipsDeletedAt)
 *   | 'clips' (the audio is already gone: delete the folder's rest, set clipsDeletedAt)
 */
function retentionStep(recording, { now = Date.now(), consent, clipDays = CLIP_KEEP_DAYS_DEFAULT, audioDays = AUDIO_KEEP_DAYS } = {}) {
  const end = endOf(recording);
  if (!end || recording?.clipsDeletedAt) return 'none';
  const age = now - end;
  const keepClips = consent !== false && Boolean(recording?.studentId) && age <= clipDays * DAY;
  if (!recording?.audioDeletedAt) {
    if (age <= audioDays * DAY) return 'none';
    return keepClips ? 'audio' : 'all';
  }
  // audio already deleted. A folder deleted whole before clips were kept (all recordings before 2026-12-20) has
  // nothing left; `clipsKept` marks those whose clips were kept.
  if (!recording.clipsKept) return 'none';
  return keepClips ? 'none' : 'clips';
}

module.exports = { AUDIO_KEEP_DAYS, CLIP_KEEP_DAYS_DEFAULT, clipKeepDays, isKeptClip, retentionStep };
