// Fictional learners for the „Keeleprofiil” tab (tests and the test card preview). The repository is public: no real
// names, ids or answers. Each learner is raw data in the stored shapes (worksheetAssignments with worksheetDoc + answers
// + writingProfile, lessonRecordings with analysis.profile, studentWords, users.practice), so the tab's whole path runs.
import { BLOCKS } from '../worksheet-studio/engine/registry.js';
import { ANCHORS, WRITING_PROFILE_VERSION } from './writingLevel.js';

const DAY = 864e5;
const iso = (now, daysAgo) => new Date(now - daysAgo * DAY).toISOString();

// a reading block of `total` questions; the first `ok` answered right
function readingBlock(id, total) {
  const questions = Array.from({ length: total }, (_, i) => `Küsimus ${i + 1}? [vastus${i + 1}]`).join('\n');
  return { id, type: 'reading', goal: 'g_read', data: { passage: 'Mari elab Tartus ja töötab koolis.', questions } };
}
function listeningBlock(id, total) {
  return { id, type: 'listening', goal: 'g_listen', data: { sentences: Array.from({ length: total }, (_, i) => `Lause number ${i + 1} on [sõna${i + 1}].`).join('\n') } };
}

/** one handed-in sheet with reading and/or listening: { day, level, read: [ok, total], listen: [ok, total] } */
export function receptiveSheet(id, now, { daysAgo, level, read = null, listen = null }) {
  const blocks = [];
  const answers = {};
  if (read) {
    const b = readingBlock(`${id}r`, read[1]);
    blocks.push(b);
    for (let i = 0; i < read[1]; i++) answers[`${b.id}:${i}`] = i < read[0] ? `vastus${i + 1}` : 'vale';
  }
  if (listen) {
    const b = listeningBlock(`${id}l`, listen[1]);
    blocks.push(b);
    BLOCKS.listening.answers(b.data).forEach((k, i) => { answers[`${b.id}:${k.key ?? k}`] = i < listen[0] ? `sõna${i + 1}` : 'vale'; });
  }
  return { id, status: 'done', completedAt: iso(now, daysAgo), level, worksheetDoc: { id: `ws_${id}`, meta: { level }, blocks }, answers };
}

// a text whose measures sit `shift` of the way from the A2 median (0) to the C1 median (3): 1 = B1 median (3,5)
function measuresAt(shift) {
  const at = (v) => { const i = Math.min(2, Math.floor(shift)); const f = shift - i; return v[i] + (v[i + 1] - v[i]) * f; };
  return Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, at(v)]));
}
export function writingSheet(id, now, { daysAgo, shift, words = 220, timed = false }) {
  return { id, status: 'done', completedAt: iso(now, daysAgo), worksheetDoc: { id: `ws_${id}`, meta: { level: 'B1' }, blocks: [] }, answers: {},
    writingProfile: { version: WRITING_PROFILE_VERSION, timed, texts: [{ key: `${id}:text`, type: timed ? 'examwriting' : 'writing', words, timed, m: measuresAt(shift) }] } };
}

// a v2 lesson profile with every measure at `score` on the speech scale (2 = A2 starts, 3 = B1, 4 = B2)
const SPEECH = { len: [5, 7, 9.5], sub: [5, 18, 30], cas: [5, 8, 10], ten: [1, 3, 4], err: [10, 6, 3], voc: [20, 35, 50] };
function speechProfile(score, words) {
  const at = (v) => { const i = Math.min(1, Math.max(0, Math.floor(score) - 2)); const f = score - 2 - i; return v[i] + (v[i + 1] - v[i]) * f; };
  const m = Object.fromEntries(Object.entries(SPEECH).map(([k, v]) => [k, at(v)]));
  return { version: 2, words, statements: { words: Math.round(words * 0.8) }, sentenceLength: { avg: m.len }, subordinate: { share: m.sub }, caseKinds: m.cas,
    tenseKinds: m.ten, errorsPer100: m.err, vocabulary: { aboveA1: m.voc } };
}
export const recording = (id, now, { daysAgo, score, words = 450 }) => ({ id, startedAt: iso(now, daysAgo), analysis: { profile: speechProfile(score, words) } });

/** „räägib B2, kirjutab B1” — the mockup's second learner, as raw data */
export function fixtureB1(now) {
  const sheets = [
    receptiveSheet('s1', now, { daysAgo: 70, level: 'B1', read: [8, 10], listen: [5, 8] }),
    receptiveSheet('s2', now, { daysAgo: 50, level: 'B1+', read: [9, 10] }),
    receptiveSheet('s3', now, { daysAgo: 25, level: 'B1+', read: [10, 12], listen: [6, 9] }),
    receptiveSheet('s4', now, { daysAgo: 10, level: 'B1+', read: [11, 12] }),
  ];
  const texts = [
    writingSheet('w1', now, { daysAgo: 80, shift: 1.0 }), writingSheet('w2', now, { daysAgo: 45, shift: 1.1, timed: true }),
    writingSheet('w3', now, { daysAgo: 20, shift: 1.2 }), writingSheet('w4', now, { daysAgo: 5, shift: 1.25 }),
  ];
  const recordings = Array.from({ length: 8 }, (_, i) => recording(`r${i}`, now, { daysAgo: 4 + i * 9, score: 3.95 + (8 - i) * 0.01 }));
  const words = Array.from({ length: 40 }, (_, i) => ({ id: `w${i}`, box: i % 5, reviews: i % 3 }));
  const practice = { learnDays: Array.from({ length: 12 }, (_, i) => iso(now, i * 2).slice(0, 10)),
    grammar: { at: iso(now, 1).slice(0, 10), points: { osastav: { right: 30, asked: 36, ok: iso(now, 9).slice(0, 10) }, tingiv: { right: 12, asked: 20 } } } };
  return { assignments: [...sheets, ...texts], recordings, words, practice };
}

/** a new learner: one sheet, no texts, two short lessons → „andmeid vähe” everywhere */
export function fixtureFew(now) {
  return {
    assignments: [receptiveSheet('n1', now, { daysAgo: 6, level: 'A2', read: [5, 6] })],
    recordings: [recording('n1', now, { daysAgo: 3, score: 2.4, words: 200 })],
    words: [], practice: null,
  };
}
