// A FICTIONAL learner's recorded lessons with `analysis.profile` for „Kõne areng” (lab page + tests). Invented
// numbers only (public repo), profile v2: 24 lessons with enough speech from 8 Sept to 8 Dec 2026 + 2 with too little speech.
import { fictionalProfile } from '../tunniLab/speechProfileFixture.js';

// a fixed wobble so the lines look like real lessons, the same on every run
const WOBBLE = [0.3, -0.2, 0.1, -0.4, 0.5, -0.1, 0.2, -0.3, 0.4, 0, -0.2, 0.3, -0.5, 0.2, 0.1, -0.1, 0.4, -0.3, 0.2, 0, -0.2, 0.3, -0.1, 0.1];

export function speechGrowthRecordings({ count = 24, thin = true } = {}) {
  const start = Date.parse('2026-09-08T15:00:00Z');
  const span = Date.parse('2026-12-08T15:00:00Z') - start;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const t = count > 1 ? i / (count - 1) : 1;
    const w = WOBBLE[i % WOBBLE.length];
    const words = Math.round(300 + 140 * t + 60 * w);
    const v2Per100 = 2.9 - 1.6 * t + 0.6 * w;
    const per100 = Math.round((7.9 - 2.8 * t + 1.2 * w) * 10) / 10;
    const profile = fictionalProfile({ avg: Math.round((4.3 + 2 * t + w) * 10) / 10, share: Math.round(7 + 12 * t + 6 * w), caseKinds: Math.round(5.7 + 4.3 * t + 2 * w), v2: Math.max(0, Math.round((v2Per100 * words) / 100)), words, per100 });
    profile.tenseKinds = Math.max(1, Math.min(5, Math.round(1.7 + 0.8 * t + 1.5 * w)));
    profile.vocabulary = { ...profile.vocabulary, lemmas: Math.round(words * (0.3 + 0.06 * t + 0.03 * w)), aboveA1: Math.round((19 + 12 * t + 4 * w) * 10) / 10 };
    profile.version = 2; // the „Kõne tase” formula counts only v2 profiles (speechLevel.js)
    profile.errorCount = Math.round((per100 * words) / 100);
    out.push({ id: `kr${String(i + 1).padStart(2, '0')}`, invitationId: `kr${i + 1}`, status: 'done', language: 'et', title: `Tund ${i + 1}`,
      startedAt: new Date(start + span * t).toISOString(), transcript: [{ speaker: 'student', text: 'Ma elan Tallinnas.', startMs: 0 }],
      analysis: { errors: [], profile } });
  }
  if (thin) {
    for (const [id, day] of [['kt1', '2026-10-06'], ['kt2', '2026-11-10']]) {
      out.push({ id, invitationId: id, status: 'done', language: 'et', title: 'Lühike tund', startedAt: `${day}T15:00:00Z`, transcript: [],
        analysis: { errors: [], profile: { ...fictionalProfile({ words: 28 }), version: 2 } } });
    }
  }
  return out;
}

// fictional lessons whose every measure sits at the same level-scale score `score` (speechLevel.ANCHORS, A2 → B1), so the
// level is exactly `score` with no spread: for the step start boundary (2,668 is still A2+, 2,672 already B1−)
export function speechBoundaryRecordings(score = 2.668, { count = 6, at = Date.parse('2026-12-08T12:00:00Z') } = {}) {
  const v = (a, b) => a + (score - 2) * (b - a);
  const base = fictionalProfile({ words: 400, avg: v(5, 7), share: v(5, 18), caseKinds: v(5, 8), per100: v(10, 6) });
  const profile = { ...base, version: 2, sentenceLength: { ...base.sentenceLength, avg: v(5, 7) }, subordinate: { ...base.subordinate, share: v(5, 18) },
    caseKinds: v(5, 8), tenseKinds: v(1, 3), errorsPer100: v(10, 6), vocabulary: { ...base.vocabulary, aboveA1: v(20, 35) } };
  return Array.from({ length: count }, (_, i) => {
    const id = `piir-${i + 1}`;
    return { id, invitationId: id, status: 'done', language: 'et', title: 'Tund', startedAt: new Date(at - (i * 5 + 1) * 864e5).toISOString(),
      transcript: [{ speaker: 'student', text: 'Ma elan Tallinnas.', startMs: 0 }], analysis: { errors: [], profile } };
  });
}
