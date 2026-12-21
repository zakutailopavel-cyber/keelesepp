// „Harjuta õpilase enda lausetest” (owner 2026-12-09, mockup harjuta-own 01): the learner's own lesson sentences come
// back like word cards — the day after the lesson, then 3 days later, then 7 days later; then the sentence is learned.
// A wrong answer starts again: the sentence comes back the next day. Pure.
//
// Stored on his own account next to „Täna”: `users/{uid}.practice.own` (presence.saveOwn; rules validPresence lists
// the key): { <key>: { step, next?: 'YYYY-MM-DD', done?: true, at: 'YYYY-MM-DD' } } — `key` = petLessonStats
// practice item key (the same id as „Pole viga”, errorReview.js errorKey). Written whole (mergeFields), so old keys go.
// „Vea ring” (errorLoop.js, 2026-12-21): a confirmed lesson error uses the same map with its own gaps (item.ownGaps =
// [7, 21]: +1 → +7 → +21 days) and up to three cards per key — the key moves once per practice (any wrong graded card =
// wrong); its „Ütle valjusti” card never grades, it only leaves `voice` = the Storage path of the newest recording.

export const OWN_GAPS = [3, 7]; // days to the next time after a right answer at step 0, 1; a right answer at step 2 = learned
export const OWN_KEEP = 120; // at most this many sentences are remembered (the newest answers stay)
// the learner's „Ütle valjusti” recording of a „Vea ring” set (homework/{studentId}/vearing_<key>_<ms>.<ext>)
export const VOICE_PATH = /^homework\/[A-Za-z0-9_-]{1,128}\/vearing_[a-z0-9]{1,40}_\d{1,15}\.(webm|m4a|ogg)$/;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86400000;

export function addDays(date, days) {
  if (!ISO.test(String(date || ''))) return '';
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function cleanOwn(stored) {
  const out = {};
  Object.entries(stored && typeof stored === 'object' ? stored : {}).forEach(([key, entry]) => {
    if (!/^[a-z0-9]{1,40}$/.test(key) || !entry || typeof entry !== 'object') return;
    const step = Math.max(0, Math.min(OWN_GAPS.length + 1, Math.floor(Number(entry.step) || 0)));
    out[key] = {
      step,
      ...(entry.done === true ? { done: true } : ISO.test(entry.next || '') ? { next: entry.next } : {}),
      at: ISO.test(entry.at || '') ? entry.at : '',
      ...(VOICE_PATH.test(String(entry.voice || '')) ? { voice: entry.voice } : {}),
    };
  });
  return out;
}

// whether a sentence is due today: never answered → yes; learned → no; else its day has come
export function ownDue(entry, today) {
  if (!entry || typeof entry !== 'object') return true;
  if (entry.done) return false;
  return !entry.next || !ISO.test(String(today || '')) || entry.next <= today;
}

// days to the next time after a right answer now (0 = learned, it does not come back)
export function nextGap(entry, gaps = OWN_GAPS) {
  const step = Math.max(0, Math.floor(Number(entry?.step) || 0));
  return step < gaps.length ? gaps[step] : 0;
}

/**
 * The stored map after one finished practice: `results` = PracticeLesson's first answers [{ item, verdict }]; only
 * items with `ownKey` count. 'almost' (only õ/ä/ö/ü wrong) counts as right. → the new map, or null when nothing changed.
 */
export function recordOwn(stored, results = [], { date } = {}) {
  if (!ISO.test(String(date || ''))) return null;
  const own = cleanOwn(stored);
  let changed = false;
  // one move per key: a set of cards („Vea ring”) is wrong when any graded card is wrong; the voice card only leaves its file
  const byKey = new Map();
  results.forEach(({ item, verdict, voice } = {}) => {
    const key = item?.ownKey;
    if (!key || !/^[a-z0-9]{1,40}$/.test(key)) return;
    const got = byKey.get(key) || { graded: false, wrong: false, voice: '', gaps: null };
    if (item.type === 'say') { if (VOICE_PATH.test(String(voice || ''))) got.voice = voice; } else { got.graded = true; if (verdict === 'wrong') got.wrong = true; }
    if (Array.isArray(item.ownGaps) && item.ownGaps.length) got.gaps = item.ownGaps;
    byKey.set(key, got);
  });
  byKey.forEach((got, key) => {
    const kept = got.voice || own[key]?.voice;
    const voice = kept ? { voice: kept } : {};
    if (!got.graded) { if (got.voice && own[key]) { own[key] = { ...own[key], ...voice }; changed = true; } return; }
    changed = true;
    if (got.wrong) { own[key] = { step: 0, next: addDays(date, 1), at: date, ...voice }; return; }
    const gap = nextGap(own[key], got.gaps || OWN_GAPS);
    const step = (own[key]?.step || 0) + 1;
    own[key] = gap ? { step, next: addDays(date, gap), at: date, ...voice } : { step, done: true, at: date, ...voice };
  });
  if (!changed) return null;
  const keys = Object.keys(own);
  if (keys.length <= OWN_KEEP) return own;
  const kept = keys.sort((a, b) => String(own[b].at).localeCompare(String(own[a].at))).slice(0, OWN_KEEP);
  return Object.fromEntries(kept.map((key) => [key, own[key]]));
}
