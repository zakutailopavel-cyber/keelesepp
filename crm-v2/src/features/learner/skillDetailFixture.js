// Fictional data for „Osaoskuse koond” (skillDetail.js): the Keeleprofiil learner of keeleprofiilFixture.fixtureB1 plus
// what the panel lists — lessons with a transcript, the school Mac's errors, good sentences and audio parts, a written
// text with its body. The repository is public: every sentence here is made up, no real learner, id or recording.
import { fixtureB1 } from './keeleprofiilFixture.js';

const DAY = 864e5;
const iso = (now, daysAgo) => new Date(now - daysAgo * DAY).toISOString();

// [said, corrected, kind] — a few plain repairs (shown as „õige”), one rewrite (shown as „ütles” only)
const ERRORS = [
  ['Ma lähen poes pärast tööd.', 'Ma lähen poodi pärast tööd.', 'vorm'],
  ['Eile ma käisin kinos sõbraga.', 'Eile käisin ma kinos sõbraga.', 'sõnajärg'],
  ['Ma tulin Tartust bussist.', 'Ma tulin Tartust bussiga.', 'vorm'],
  ['Mul on palju sõbrad.', 'Mul on palju sõpru.', 'vorm'],
  ['Ta elab Tallinnas kaks aastat.', 'Ta on elanud Tallinnas kaks aastat.', 'vorm'],
  ['Homme me läheme koolis.', 'Homme me läheme kooli.', 'vorm'],
  ['Täna ma ei tööta mitte.', 'Täna ma ei tööta.', 'liigne sõna'],
  ['See oli väga huvitav film ja ilus.', 'See oli väga huvitav ja ilus film.', 'sõnajärg'],
  ['Ma ostsin leiba poest ja piima.', 'Ma ostsin poest leiba ja piima.', 'sõnajärg'],
  ['Ma panin raamatu lauas.', 'Ma panin raamatu lauale.', 'vorm'],
];
const GOOD = [
  { text: 'Kui ma olin väike, elasime me maal vanaema juures.', words: 9 },
  { text: 'Ma arvan, et ühistransport peaks olema tasuta.', words: 7 },
  { text: 'Eelmisel nädalal käisime perega Pärnus rannas.', words: 6 },
];

// one analysed lesson: the transcript (teacher / student turns), the Mac's errors placed at the student lines, audio
function lesson(id, now, daysAgo, errors, score = 3.8, { audio = true } = {}) {
  const transcript = [];
  const errs = [];
  let t = 10000;
  errors.forEach(([said, corrected, kind], i) => {
    transcript.push({ speaker: 'teacher', text: `Räägi palun, mida sa ${i % 2 ? 'eile' : 'nädalavahetusel'} tegid?`, startMs: t, endMs: t + 3000 });
    t += 4000;
    transcript.push({ speaker: 'student', text: said, startMs: t, endMs: t + 4000 });
    errs.push({ said, corrected, kind, startMs: t + 500, source: 'gec' });
    t += 5000;
  });
  transcript.push({ speaker: 'student', text: GOOD[0].text, startMs: t, endMs: t + 5000 });
  const words = 420;
  const at = (v) => v[0] + (v[1] - v[0]) * (score - 2);
  return {
    id, invitationId: `inv-${id}`, studentId: 'lab-1', startedAt: iso(now, daysAgo), title: 'Eesti keel', status: 'done', language: 'et', transcript,
    segments: audio ? [{ path: `fictional/${id}.webm`, track: 'student', startMs: 0, endMs: t + 6000 }] : [],
    analysis: { errors: errs, speech: { langWords: words },
      profile: { version: 2, words, statements: { words: 340 }, sentenceLength: { avg: at([5, 7]) }, subordinate: { share: at([5, 18]) }, caseKinds: at([5, 8]),
        tenseKinds: at([1, 3]), errorsPer100: at([10, 6]), vocabulary: { aboveA1: at([20, 35]) },
        examples: GOOD.map((g, i) => ({ ...g, startMs: t + i })) } },
  };
}

/** „Jaan Kask”: the Keeleprofiil learner with 6 analysed lessons — cases fall, word order stays */
export function skillDetailFixture(now) {
  const base = fixtureB1(now);
  const pick = (idx) => idx.map((i) => ERRORS[i]);
  const lessons = [
    lesson('k1', now, 50, pick([0, 2, 5, 9, 1, 3])),
    lesson('k2', now, 42, pick([0, 5, 9, 1, 7, 3])),
    lesson('k3', now, 33, pick([2, 9, 1, 8, 4])),
    lesson('k4', now, 24, pick([1, 7, 3, 6])),
    lesson('k5', now, 15, pick([8, 1, 6])),
    lesson('k6', now, 6, pick([1, 7, 4]), 3.8, { audio: false }),
  ];
  const text = 'Minu nimi on Jaan ja ma elan Tartus. '.repeat(6) + 'Eelmisel suvel käisin ma perega Saaremaal, kus me elasime väikeses majas mere ääres. '.repeat(4);
  const assignments = base.assignments.map((a) => {
    if (!a.writingProfile) return a;
    const key = a.writingProfile.texts[0].key;
    return { ...a, title: 'Kiri sõbrale', answers: { [key]: text },
      writingProfile: { ...a.writingProfile, texts: a.writingProfile.texts.map((t) => ({ ...t, m: { ...t.m, errKinds: { dir: 2, v2: 1, obj: 1 } } })) } };
  });
  const errorSheet = { id: 'e1', status: 'done', completedAt: iso(now, 20), title: 'Kodutöö tunnist', origin: { kind: 'lesson-errors' }, score: { correct: 7, total: 10 },
    worksheetDoc: { id: 'ws_e1', meta: { title: 'Kodutöö tunnist', goals: { g_topic: 'Kohakäänded: kus? kuhu? kust?' } }, blocks: [] }, answers: {} };
  const practice = { ...base.practice, grammar: { ...base.practice.grammar, points: { ...base.practice.grammar.points,
    locatives: { right: 18, asked: 24 }, 'word-order': { right: 9, asked: 20 } } } };
  return { ...base, assignments: [...assignments, errorSheet], recordings: [...base.recordings, ...lessons], practice };
}
