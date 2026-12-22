// „Õpilase pilt” logic — fictional learner only (public repo): no real names, invented numbers.
import { describe, expect, it } from 'vitest';
import { errorKey } from '../lesson-recording/errorReview.js';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { CRITERIA as LESSON_CRITERIA, bandFor } from '../lesson-recording/lessonVerdict.js';
import { MANY_ERRORS, nextFocus, pctTo5, per100To5, stepsTo5, studentPicture } from './studentPicture.js';

const NOW = new Date('2026-12-09T12:00:00Z');
const B1 = { from: 'A2', to: 'B1', title: 'A2→B1' };
const ORDER = { said: 'Õhtuti ma teen kodutööd', corrected: 'Õhtuti teen ma kodutööd', kind: 'sõnajärg' };
const CASE = { said: 'Ma elan Tallinn', corrected: 'Ma elan Tallinnas', kind: 'vorm' };
const MISSING = { said: 'Ta väga tore', corrected: 'Ta on väga tore', kind: 'sõna puudu' };

// the fixture's last 5 lessons get errors (+ audio on all but the oldest of them)
function withErrors() {
  const recs = speechGrowthRecordings();
  const main = recs.filter((r) => r.id.startsWith('kr'));
  main.slice(-5).forEach((r, i) => {
    r.transcript = [{ speaker: 'student', text: 'Õhtuti ma teen kodutööd ja ma elan Tallinn ning ta väga tore on', startMs: 0, endMs: 4000 }];
    r.analysis = { ...r.analysis, errors: [
      { ...ORDER, startMs: 1000 + i, source: i === 4 ? 'teacher' : 'gec' },
      { ...CASE, startMs: 2000 + i },
      ...(i % 2 ? [{ ...MISSING, startMs: 3000 + i }] : []),
    ] };
    r.segments = i === 0 ? [] : [{ path: `lessons/${r.id}/student-0.webm`, track: 'student', startMs: 0 }];
  });
  return recs;
}

const journal = (days, status = 'Toimunud') => days.map((d) => ({ date: `2026-${d}`, status }));
const sheet = (due, status, completedAt = '') => ({ dueDate: due, status, completedAt, score: status === 'done' ? { correct: 8, total: 10 } : null });

describe('scale 1–5', () => {
  it('maps percentages on the Kokkuvõte bands (75 / 60)', () => {
    expect([95, 90, 80, 75, 70, 60, 50, 40, 10].map(pctTo5)).toEqual([5, 5, 4, 4, 3, 3, 2, 2, 1]);
    expect(pctTo5(null)).toBeNull();
  });
  it('maps errors per 100 words on the „Tunni hinnang” bands', () => {
    expect([2, 3, 5, 9, 12, 20].map(per100To5)).toEqual([5, 5, 4, 3, 2, 1]);
  });
  it('maps steps below the target: reached = 5, at least 1', () => {
    expect([0, 1, 2, 3, 4, 7].map(stepsTo5)).toEqual([5, 4, 3, 2, 1, 1]);
  });
});

describe('studentPicture', () => {
  const lessons = journal(['11-12', '11-15', '11-19', '11-22', '11-26', '12-01', '12-03']).concat(journal(['12-05'], 'Puudus mõjuva põhjusega'));
  const assignments = [sheet('2026-11-20', 'done', '2026-11-19T10:00:00Z'), sheet('2026-11-27', 'done', '2026-11-26T10:00:00Z'), sheet('2026-12-04', 'assigned')];
  const practice = { learnDays: ['2026-11-12', '2026-11-14', '2026-11-20', '2026-11-28', '2026-12-02', '2026-12-06'] };
  const pic = studentPicture({ recordings: withErrors(), lessons, assignments, practice, target: B1, now: NOW });

  it('gives the level now, the target, the pace and one sentence from „Kõne tase”', () => {
    expect(pic.level).toMatchObject({ now: 'A2+ … B1', target: 'B1', source: 'speech', confidence: 'kindel' });
    expect(pic.level.pace).toMatch(/praeguse tempoga|siht/);
    expect(pic.level.sentence).toMatch(/^Taset tõstsid/);
  });

  it('gives the 5 criteria in the mockup order, each with a 1–5 score and its basis', () => {
    expect(pic.criteria.map((c) => c.label)).toEqual(['Rääkimine', 'Grammatika', 'Sõnavara', 'Kodutööd ja Harjuta', 'Kohalkäimine']);
    for (const c of pic.criteria) {
      expect(c.score1to5).toBeGreaterThanOrEqual(1);
      expect(c.score1to5).toBeLessThanOrEqual(5);
      expect(c.basis).toBeTruthy();
    }
    const by = Object.fromEntries(pic.criteria.map((c) => [c.key, c]));
    expect(by.speaking.basis).toMatch(/Kõne tase .* → siht B1/);
    expect(by.speaking.trend).toBe('up');
    expect(by.grammar.basis).toMatch(/viga 100 sõna kohta · \d+ viga 5 viimases analüüsitud tunnis/);
    expect(by.attendance).toMatchObject({ score1to5: 4, basis: expect.stringMatching(/^88 % · 7 \/ 8 tundi toimus/) });
    expect(by.homework.basis).toMatch(/kodutööd 2 \/ 3 tehtud · Harjuta 6 \/ 30 päeva/);
    expect(pic.confidence).not.toBe('esialgne');
  });

  it('lists the 3 error topics of the last lessons with counts, lessons and playable examples', () => {
    expect(pic.nextFocus.map((t) => [t.key, t.count, t.lessons])).toEqual([['cases', 5, 5], ['order', 5, 5], ['missing', 2, 2]]);
    const order = pic.nextFocus.find((t) => t.key === 'order');
    expect(order.topic).toBe('Sõnajärg: tegusõna on teisel kohal');
    // the teacher's own correction first; one sentence once
    expect(order.examples).toHaveLength(1);
    expect(order.examples[0]).toMatchObject({ said: ORDER.said, correct: ORDER.corrected, recordingId: 'kr24', startMs: 1004, audio: true });
  });

  it('leaves out errors the teacher marked „Pole viga”', () => {
    const recs = withErrors();
    for (const r of recs.filter((x) => x.analysis.errors.length)) {
      const e = r.analysis.errors.find((x) => x.kind === 'sõnajärg');
      r.errorReview = { [errorKey(e)]: { said: e.said, corrected: e.corrected, at: '2026-12-08T10:00:00Z' } };
    }
    const p = studentPicture({ recordings: recs, target: B1, now: NOW });
    expect(p.nextFocus.map((t) => t.key)).toEqual(['cases', 'missing']);
  });
});

describe('edge cases', () => {
  it('0 lessons: no scores, „esialgne”, the card level only, nothing to focus on', () => {
    const p = studentPicture({ student: { level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }, now: NOW });
    expect(p.criteria.every((c) => c.score1to5 === null && c.basis)).toBe(true);
    expect(p.confidence).toBe('esialgne');
    expect(p.level).toMatchObject({ now: 'A2', target: 'B1', source: 'card', pace: null });
    expect(p.nextFocus).toEqual([]);
    expect(p.basis).toMatchObject({ recordedLessons: 0, analysedLessons: 0, speechLessons: 0 });
  });

  it('only unsure errors: no topics and no grammar errors counted, but the lesson is analysed', () => {
    const rec = { id: 'u1', invitationId: 'u1', status: 'done', language: 'et', startedAt: '2026-12-08T15:00:00Z',
      transcript: [{ speaker: 'student', text: 'Ma elan Tallinn ja ostan leib', startMs: 0 }],
      analysis: { errors: [{ ...CASE, unsure: true, startMs: 500 }, { ...ORDER, guard: 'gec', unsure: true, startMs: 900 }] } };
    const p = studentPicture({ recordings: [rec], now: NOW });
    expect(p.nextFocus).toEqual([]);
    const grammar = p.criteria.find((c) => c.key === 'grammar');
    expect(grammar).toMatchObject({ score1to5: 5, confidence: 'esialgne' });
    expect(grammar.basis).toMatch(/0 viga 1 analüüsitud tunnis · 6 sõna · 2 ebakindlat ei loe/);
    expect(p.confidence).toBe('esialgne');
  });

  it('an unsure error the teacher confirmed („Viga”) counts', () => {
    const e = { ...CASE, unsure: true, startMs: 500 };
    const rec = { id: 'u2', invitationId: 'u2', status: 'done', language: 'et', startedAt: '2026-12-08T15:00:00Z',
      transcript: [{ speaker: 'student', text: 'Ma elan Tallinn', startMs: 0 }], analysis: { errors: [e] },
      errorReview: { [`c${errorKey(e)}`]: { confirmedAt: '2026-12-08T16:00:00Z' } } };
    expect(nextFocus([{ ...rec, analysis: { errors: [e] } }])).toEqual([]); // without the mark it does not count
    expect(studentPicture({ recordings: [rec], now: NOW }).nextFocus.map((t) => t.key)).toEqual(['cases']);
  });

  it('audio deleted after 60 days: the example stays with its place, but `audio` is false', () => {
    const rec = { id: 'old1', invitationId: 'old1', status: 'done', language: 'et', startedAt: '2026-09-01T15:00:00Z', audioDeletedAt: '2026-10-31T00:00:00Z',
      segments: [{ path: 'lessons/old1/student-0.webm', track: 'student', startMs: 0 }],
      transcript: [{ speaker: 'student', text: 'Ma elan Tallinn', startMs: 0 }], analysis: { errors: [{ ...CASE, startMs: 1500 }] } };
    const [topic] = studentPicture({ recordings: [rec], now: NOW }).nextFocus;
    expect(topic.examples[0]).toMatchObject({ recordingId: 'old1', startMs: 1500, audio: false });
  });

  it('no course target: the speech level is shown but Rääkimine and Sõnavara get no 1–5', () => {
    const p = studentPicture({ recordings: speechGrowthRecordings(), now: NOW });
    const by = Object.fromEntries(p.criteria.map((c) => [c.key, c]));
    expect(by.speaking.score1to5).toBeNull();
    expect(by.speaking.basis).toMatch(/siht on teadmata/);
    expect(by.vocabulary.score1to5).toBeNull();
    expect(p.level.now).toBe('A2+ … B1');
  });

  it('no account: Harjuta is not counted and says so', () => {
    const p = studentPicture({ assignments: [sheet('2026-11-20', 'done', '2026-11-19T10:00:00Z'), sheet('2026-11-27', 'assigned')], practice: { learnDays: ['2026-12-01'] }, hasAccount: false, now: NOW });
    const hw = p.criteria.find((c) => c.key === 'homework');
    expect(hw).toMatchObject({ score1to5: 2 });
    expect(hw.basis).toMatch(/Harjuta konto puudub/);
  });
});

// owner 2026-12-11: real data gave model garbage as „õige” and one sentence in several topics (invented sentences here)
describe('„Järgmises tunnis” examples are trustworthy', () => {
  const lesson = (id, day, errors, extra = {}) => ({ id, invitationId: id, status: 'done', language: 'et', startedAt: `2026-12-${day}T15:00:00Z`,
    segments: [{ path: `lessons/${id}/student-0.webm`, track: 'student', startMs: 0 }],
    transcript: [{ speaker: 'student', text: 'Ma elan Tallinn ja käin koolis', startMs: 0 }], analysis: { errors }, ...extra });
  const GARBAGE_SWAP = { said: 'Seal on see suur maja, kus lapsed.', corrected: 'Seal on selge suur maja, kus lapsed.', kind: 'vorm' };
  const GARBAGE_REWRITE = { said: 'Minnes, karssad minnes selle.', corrected: 'Mine seda vagni.', kind: 'vorm' };
  const BIG = { said: 'Eile ma läks pood ja ostis leib', corrected: 'Eile läksin ma poodi ja ostsin leiba', kind: 'vorm' };

  it('a correction that is another sentence is not shown as „õige”: only „ütles” + the place to listen', () => {
    const focus = nextFocus([lesson('g1', '08', [{ ...GARBAGE_SWAP, startMs: 1200 }, { ...GARBAGE_REWRITE, startMs: 2400 }])]);
    // still counted (the count is the Mac's; only the example is guarded); a pronoun's form („see → selge”, „selle → seda”)
    // is a case topic since 22.12.2026 (errorReview.js pairTopic)
    expect(focus.find((t) => t.key === 'cases').count).toBe(2);
    const examples = focus.flatMap((t) => t.examples);
    expect(examples).toHaveLength(2); // each sentence once, though the rewrite is in two topics
    for (const x of examples) expect(x).toMatchObject({ correct: null, recordingId: 'g1', audio: true });
    expect(examples.map((x) => x.startMs).sort()).toEqual([1200, 2400]);
  });

  it('a big rewrite (more than 2 words) is not shown as „õige” either', () => {
    const examples = nextFocus([lesson('g2', '08', [{ ...BIG, startMs: 500 }])]).flatMap((t) => t.examples);
    expect(examples).toEqual([expect.objectContaining({ said: BIG.said, correct: null, startMs: 500 })]);
  });

  it('a small plain repair wins over said-only examples in the same topic', () => {
    const [topic] = nextFocus([lesson('g3', '08', [{ ...GARBAGE_SWAP, startMs: 100 }, { ...CASE, startMs: 900 }])]);
    expect(topic.examples).toEqual([expect.objectContaining({ said: CASE.said, correct: CASE.corrected, startMs: 900 })]);
  });

  it('an error with two topics shows its sentence in the more precise one only', () => {
    const both = { ...CASE, kind: 'vorm, sõnajärg' };
    const focus = nextFocus([lesson('g4', '08', [{ ...both, startMs: 100 }, { ...ORDER, startMs: 300 }]), lesson('g5', '07', [{ ...both, startMs: 700 }])]);
    const by = Object.fromEntries(focus.map((t) => [t.key, t]));
    expect(by.cases.count).toBe(2);
    expect(by.order.count).toBe(3);
    expect(by.cases.examples.map((x) => x.said)).toEqual([CASE.said]);
    expect(by.order.examples.map((x) => x.said)).toEqual([ORDER.said]);
    const all = focus.flatMap((t) => t.examples.map((x) => x.said));
    expect(new Set(all).size).toBe(all.length);
  });

  it('the same sentence said in several lessons is shown once (the newest)', () => {
    const [topic] = nextFocus([lesson('g6', '01', [{ ...CASE, startMs: 10 }]), lesson('g7', '08', [{ ...CASE, said: 'ma elan Tallinn!', startMs: 20 }])]);
    expect(topic.examples).toHaveLength(1);
    expect(topic.examples[0]).toMatchObject({ recordingId: 'g7', startMs: 20 });
  });
});

describe('Grammatika and many errors', () => {
  it('2,9 errors per 100 words is „Väga hea” in „Tunni hinnang” and 5 here — the same border (≤ 3)', () => {
    const per100 = LESSON_CRITERIA.find((c) => c.key === 'per100');
    expect(bandFor(per100, 2.9).key).toBe('great');
    expect(per100To5(2.9)).toBe(5);
    expect(bandFor(per100, 3.1).key).toBe('good');
    expect(per100To5(3.1)).toBe(4);
  });

  it('60+ errors in the topics next to a 5: the basis explains the count (much speech, per 100 words, double topics)', () => {
    const text = Array.from({ length: 2140 }, () => 'kodu').join(' ');
    const errors = Array.from({ length: 62 }, (_, i) => ({ ...CASE, kind: i < 10 ? 'vorm, sõnajärg' : 'vorm', startMs: 1000 + i * 10 }));
    const unsure = [{ ...ORDER, unsure: true, startMs: 99 }];
    const rec = { id: 'm1', invitationId: 'm1', status: 'done', language: 'et', startedAt: '2026-12-08T15:00:00Z',
      transcript: [{ speaker: 'student', text, startMs: 0 }], analysis: { errors: [...errors, ...unsure] } };
    const p = studentPicture({ recordings: [rec], now: NOW });
    const grammar = p.criteria.find((c) => c.key === 'grammar');
    expect(p.nextFocus.reduce((n, t) => n + t.count, 0)).toBeGreaterThanOrEqual(60);
    expect(grammar.score1to5).toBe(5);
    expect(grammar.basis).toMatch(/^2,9 viga 100 sõna kohta · 62 viga 1 analüüsitud tunnis · 2140 sõna · 1 ebakindlat ei loe/);
    expect(grammar.basis).toMatch(/Vigu on arvult palju, sest kõnet oli palju \(2140 sõna\): hinne loeb vigu 100 sõna kohta/);
    expect(grammar.basis).toMatch(/üks viga olla mitmes teemas/);
  });

  it('few errors or a weak grade: no explanation', () => {
    const rec = { id: 'm2', invitationId: 'm2', status: 'done', language: 'et', startedAt: '2026-12-08T15:00:00Z',
      transcript: [{ speaker: 'student', text: 'Ma elan Tallinn', startMs: 0 }], analysis: { errors: [{ ...CASE, startMs: 5 }] } };
    expect(MANY_ERRORS).toBe(30);
    const grammar = studentPicture({ recordings: [rec], now: NOW }).criteria.find((c) => c.key === 'grammar');
    expect(grammar.basis).not.toMatch(/Vigu on arvult palju/);
  });
});
