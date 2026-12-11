'use strict';
// The teacher's voice profile for „kontaktitund” (diarize.js): one speaker embedding made from the `teacher` track of his
// web lessons (lessonRecordings with the same teacherUid), cached on the Mac in ~/KeeleSeppTranscriber/voices/.
// Only read from Firebase; nothing is written there. The cache holds numbers only (no audio, no text).
const fs = require('node:fs');
const path = require('node:path');

const PROFILE_VERSION = 1;
const DAY = 24 * 60 * 60 * 1000;

// a web lesson's teacher-track files to learn the voice from: finished two-track lessons with audio still there, newest
// first, from the middle of the lesson (the first minutes are often silence or setting up)
function pickProfileSources(recordings, { exclude = [], maxRecordings = 3, perRecording = 2 } = {}) {
  const skip = new Set(exclude);
  return (recordings || [])
    .filter((r) => r && !skip.has(r.id) && r.status === 'done' && !r.audioDeletedAt && r.mode !== 'classroom')
    .map((r) => ({ r, teacher: (r.segments || []).filter((s) => s?.track === 'teacher' && s.path).sort((a, b) => (a.startMs || 0) - (b.startMs || 0)) }))
    .filter((x) => x.teacher.length)
    .sort((a, b) => String(b.r.startedAt || '').localeCompare(String(a.r.startedAt || '')))
    .slice(0, maxRecordings)
    .flatMap(({ r, teacher }) => {
      const mid = Math.floor(teacher.length / 2);
      const order = [mid, mid + 1, mid - 1, 0].filter((i, k, all) => i >= 0 && i < teacher.length && all.indexOf(i) === k);
      return order.slice(0, perRecording).map((i) => ({ recordingId: r.id, path: teacher[i].path }));
    });
}

// a cached profile is used while it is made with the same embedding model and is younger than `days`
function profileFresh(cached, { model, now = Date.now(), days = 30 } = {}) {
  if (!cached || cached.version !== PROFILE_VERSION || !Array.isArray(cached.embedding) || !cached.embedding.length) return false;
  if (model && cached.model !== model) return false;
  const at = Date.parse(cached.createdAt || '');
  return Boolean(at) && now - at < days * DAY;
}

const cacheFile = (dir, teacherUid) => path.join(dir, `${String(teacherUid).replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 80)}.json`);
function readCache(dir, teacherUid) {
  try { return JSON.parse(fs.readFileSync(cacheFile(dir, teacherUid), 'utf8')); } catch { return null; }
}
function writeCache(dir, teacherUid, profile) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(cacheFile(dir, teacherUid), JSON.stringify(profile));
}

/**
 * The teacher's profile: from the cache, else built from his web lessons. Returns null when he has none (then
 * diarize.js falls back to talk time and marks the lesson speakerConfidence 'low').
 * All outside work is passed in, so the logic is tested without Firebase or audio:
 * @param {object} p
 * @param {string} p.teacherUid
 * @param {() => Promise<object[]>} p.listRecordings  the teacher's lessonRecordings (id, status, mode, segments, …)
 * @param {(storagePath: string) => Promise<number[]|null>} p.voiceOf  the teacher's voice in one file (the cluster that
 *   talks most, so the student's voice leaking into his microphone does not count)
 * @param {(vectors: number[][]) => number[]|null} p.mean
 */
async function teacherProfile({ teacherUid, listRecordings, voiceOf, mean, cacheDir, model, exclude = [], now = Date.now(), log = () => {} }) {
  if (!teacherUid) return null;
  const cached = readCache(cacheDir, teacherUid);
  if (profileFresh(cached, { model, now })) return cached;
  const sources = pickProfileSources(await listRecordings(), { exclude });
  const vectors = [];
  const used = new Set();
  for (const src of sources) {
    try {
      const v = await voiceOf(src.path);
      if (v?.length) { vectors.push(v); used.add(src.recordingId); }
    } catch (err) { log('voice profile piece skipped', src.path, err.message); }
  }
  // fewer than two pieces is too little to trust; a stale cache is still better than nothing
  if (vectors.length < 2) return cached?.embedding?.length && (!model || cached.model === model) ? cached : null;
  const profile = { version: PROFILE_VERSION, model, createdAt: new Date(now).toISOString(), pieces: vectors.length, recordings: [...used], embedding: mean(vectors) };
  writeCache(cacheDir, teacherUid, profile);
  log('voice profile made', `${vectors.length} pieces`, `${used.size} lesson(s)`);
  return profile;
}

module.exports = { PROFILE_VERSION, pickProfileSources, profileFresh, teacherProfile, cacheFile, readCache, writeCache };
