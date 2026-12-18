// „Pimehindamine” (owner OK 2026-12-18 on mockup 4; Astra 2026-12-18): two teachers rate the same 10 answers on the
// pilot's scale, blind — a code instead of the learner, the teacher and the date. Ratings are fixed before they are
// revealed; then the admin sees where the raters differ and how the lesson teacher's own mark matches EACH rater.
// Pure: services/firebase/ratingSets.js reads and writes (ratingSets, ratingKeys — admin; ratings — each rater).

export const MARKS = ['self', 'hint', 'wrong', 'na'];
export const MARK_LABEL = { self: 'Sai ise', hint: 'Abiga', wrong: 'Ei saanud veel', na: 'Ei saa hinnata' };
export const MAX_ITEMS = 10;
// a clip is kept in Firestore as a data URL (no Storage rules needed); ≤ ~30 s of compressed audio
export const MAX_CLIP_CHARS = 900000;

/** codes V-01 … in a shuffled order so the code says nothing about the learner or the date */
export function shuffledCodes(n, random = Math.random) {
  const codes = Array.from({ length: Math.min(n, MAX_ITEMS) }, (_, i) => `V-${String(i + 1).padStart(2, '0')}`);
  for (let i = codes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [codes[i], codes[j]] = [codes[j], codes[i]];
  }
  return codes;
}

/**
 * the set the raters see and the admin's key: `picked` = [{ goal, situation, studentId, observationId, teacherMark }]
 * → { set: { title, raterUids, items: [{ code, goal, situation }], status }, key: { items: { code: {...} } } }
 */
export function buildRatingSet({ title = 'Komplekt', raterUids = [], picked = [], random = Math.random, now = Date.now() } = {}) {
  const list = picked.slice(0, MAX_ITEMS);
  const codes = shuffledCodes(list.length, random);
  const items = list.map((p, i) => ({ code: codes[i], goal: String(p.goal || '').slice(0, 200), situation: String(p.situation || '').slice(0, 300) }))
    .sort((a, b) => a.code.localeCompare(b.code));
  const key = Object.fromEntries(list.map((p, i) => [codes[i], {
    studentId: String(p.studentId || ''), observationId: String(p.observationId || ''), teacherMark: MARKS.includes(p.teacherMark) ? p.teacherMark : '',
  }]));
  const at = new Date(now).toISOString();
  return {
    set: { title: String(title).slice(0, 120), raterUids: [...new Set(raterUids.filter(Boolean))].slice(0, 2), items, status: 'open', createdAt: at },
    key: { items: key, createdAt: at },
  };
}

/** agreement of two mark maps over the codes both rated (Ei saa hinnata left out): { n, same, pct, kappa, unrated } */
export function agreement(a = {}, b = {}, codes = []) {
  const real = (m) => m === 'self' || m === 'hint' || m === 'wrong';
  const both = codes.filter((c) => real(a[c]) && real(b[c]));
  const n = both.length;
  const same = both.filter((c) => a[c] === b[c]).length;
  let kappa = null;
  if (n) {
    const po = same / n;
    const pe = ['self', 'hint', 'wrong'].reduce((sum, k) => sum + (both.filter((c) => a[c] === k).length / n) * (both.filter((c) => b[c] === k).length / n), 0);
    kappa = pe < 1 ? Math.round(((po - pe) / (1 - pe)) * 100) / 100 : null;
  }
  return { n, same, pct: n ? Math.round((same / n) * 100) : null, kappa, unrated: codes.length - n };
}

/** the codes where the two raters differ (both rated something) */
export const disagreements = (a = {}, b = {}, codes = []) => codes.filter((c) => a[c] && b[c] && a[c] !== b[c]);

/** the words of the deletion question (owner 2026-12-18: clips go after the pilot, ratings stay) */
export const clipsQuestion = (n) => `Kustutan ${n} ${n === 1 ? 'klipi' : 'klippi'} jäädavalt. Hinnangud ja kokkuvõte jäävad alles.`;
