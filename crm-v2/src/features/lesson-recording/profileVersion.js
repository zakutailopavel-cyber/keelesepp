// The speech profile's calculation version (`analysis.profile.version`, tools/lesson-transcriber/profile.py). Owner
// 2026-12-09: profiles of different versions are NOT comparable — version 2 counts a case / tense only when it is really
// used and measures sentence length on own statements, so a v1 lesson with 9 cases and a v2 lesson with 4 can be the
// same speech. Every comparison, trend and line („Tunni analüüs”, „Kõne areng”, „Kõne tase”, the parent's summary) uses
// the profiles of ONE version only; the others are counted and named („N tundi vanema arvutusega, võrdlusest väljas”).
// Pure functions: no Firestore, no React.

/** a profile's version; a profile without one is the first version (1) */
export function profileVersion(profile) {
  const v = Number(profile?.version);
  return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

/** the newest version among these profiles (0 when there is none) */
export function newestVersion(profiles = []) {
  let top = 0;
  for (const p of Array.isArray(profiles) ? profiles : []) if (p) top = Math.max(top, profileVersion(p));
  return top;
}

/** „3 tundi vanema arvutusega, võrdlusest väljas” (or „uuema” when this lesson is the older one); '' for none */
export function versionNote(older = 0, newer = 0) {
  const part = (n, word) => (n > 0 ? `${n} ${n === 1 ? 'tund' : 'tundi'} ${word} arvutusega` : '');
  const parts = [part(older, 'vanema'), part(newer, 'uuema')].filter(Boolean);
  return parts.length ? `${parts.join(', ')}, võrdlusest väljas` : '';
}
