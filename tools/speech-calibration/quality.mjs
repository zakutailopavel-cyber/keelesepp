// „Kõne tase” quality on production, READ-ONLY (docs/LESSON_RECORDING.md „Kalibreerimine v3”): the label-free numbers of
// crm-v2/src/features/lesson-recording/speechQuality.js for today's formula — test-retest, growth, separation of the
// A2 / B1 / B2 course learners. Prints numbers only: no names, no ids, no sentences (the repository is public).
//
//   NODE_PATH=$HOME/KeeleSeppTranscriber/app/node_modules \
//   GOOGLE_APPLICATION_CREDENTIALS=$HOME/KeeleSeppTranscriber/service-account.json node tools/speech-calibration/quality.mjs
//
// Reads (select only the fields used): lessonRecordings (first parts with analysis.profile), lessons (held, with
// topicLessonId), curriculumLessons (level). Run it before and after any change of speechLevel.js or profile.py, with
// code from a fresh origin/main; a change that makes reliability, growth or concordance worse is not taken.
// The owner check runs when the anonymous fixture speechCalibrationFixture.js (PR 1672) is in the tree.
import { createRequire } from 'node:module';
import { speechQuality } from '../../crm-v2/src/features/lesson-recording/speechQuality.js';

const require = createRequire(import.meta.url);
const admin = require('firebase-admin');

// the course of a held lesson: curriculum level A2 = the A2 course (1), B1 = A2→B1 (2), B2 = B1→B2 (3); main line only
export const COURSE = { A2: 1, B1: 2, B2: 3 };
export const isSpine = (id, raw) => /-\d+$/.test(String(id || '')) && raw?.supplement !== true && raw?.roadmapSupplement !== true;

// the learner's course: the most frequent course of his 3 newest held main-line lessons (a tie → the newest one's)
export function learnerCourse(held) {
  const recent = [...held].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((l) => l.course);
  if (!recent.length) return null;
  const count = (c) => recent.filter((x) => x === c).length;
  return [...new Set(recent)].sort((a, b) => count(b) - count(a) || (a === recent[0] ? -1 : 1))[0];
}

async function main() {
  admin.initializeApp({ credential: admin.credential.applicationDefault() });
  const db = admin.firestore();
  const [recs, lessons, curriculum] = await Promise.all([
    db.collection('lessonRecordings').select('studentId', 'startedAt', 'language', 'analysis.parts', 'analysis.error', 'analysis.profile').get(),
    db.collection('lessons').select('studentId', 'date', 'status', 'topicLessonId').get(),
    db.collection('curriculumLessons').select('level', 'supplement', 'roadmapSupplement').get(),
  ]);
  const cur = new Map(curriculum.docs.map((d) => [d.id, d.data()]));
  const held = {};
  for (const d of lessons.docs) {
    const l = d.data();
    const c = cur.get(l.topicLessonId);
    if (l.status !== 'Toimunud' || !c || !COURSE[c.level] || !isSpine(l.topicLessonId, c)) continue;
    (held[l.studentId] ||= []).push({ date: String(l.date || ''), course: COURSE[c.level] });
  }
  let owners = {};
  try {
    const fx = await import('../../crm-v2/src/features/lesson-recording/speechCalibrationFixture.js');
    owners = { list: fx.CALIBRATION_LEARNERS, at: fx.CALIBRATION_AT };
  } catch { owners = {}; }
  const byStudent = {};
  for (const d of recs.docs) {
    const r = d.data();
    if (r.analysis?.parts?.[0] !== d.id || r.analysis?.error || (r.language || 'et') !== 'et' || !r.analysis?.profile) continue;
    const day = String(r.startedAt || '').slice(0, 10);
    const lessonCourse = (held[r.studentId] || []).find((l) => l.date === day)?.course ?? null;
    (byStudent[r.studentId] ||= []).push({ startedAt: r.startedAt, analysis: { profile: r.analysis.profile }, course: lessonCourse });
  }
  // the owner's levels: a fixture learner is the student whose lessons have the same start minute and word count
  const ownerOf = (recordings) => (owners.list || []).find((f) => f.lessons.filter(([t, w]) => recordings.some((r) =>
    String(r.startedAt).slice(0, 16) === t && r.analysis.profile.words === w)).length >= Math.ceil(f.lessons.length / 2))?.owner;
  const learners = Object.entries(byStudent).map(([id, recordings]) => ({ recordings, course: learnerCourse(held[id] || []), owner: ownerOf(recordings) }));
  const q = speechQuality(learners, { at: owners.at ? new Date(owners.at) : new Date() });
  console.log(JSON.stringify(q, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
