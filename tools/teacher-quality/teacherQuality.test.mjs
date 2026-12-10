// Tests on FICTIONAL lessons only (names and lines are made up: Mari Tamm, Jaan Kask, Õpetaja Kati Kuusk).
// Run: node --test tools/teacher-quality
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregate, changedWords, isExplicitCorrection, isOpenQuestion, lessonMetrics, markEchoes, pickExamples, rateLesson, sheetKeywords,
  strengthsAndGrowth, turnsOf,
} from './metrics.mjs';
import { clearFormError, teacherSentences } from './teacherGec.mjs';
import { buildWeek, insideGit, lessonsFrom, markGroupDuplicates } from './weekly.mjs';
import { renderHtml, renderMarkdown } from './report.mjs';

const T = (s, e, text, lang) => ({ speaker: 'teacher', startMs: s * 1000, endMs: e * 1000, text, ...(lang ? { lang } : {}) });
const S = (s, e, text, lang) => ({ speaker: 'student', startMs: s * 1000, endMs: e * 1000, text, ...(lang ? { lang } : {}) });

// a fictional 12-minute lesson: questions, a rushed question, an interruption, a recast, Russian explanations
function lesson() {
  return [
    T(0, 4, 'Tere! Kuidas läheb?', 'et'),
    S(6, 9, 'Tere. Mul läheb hästi.', 'et'),
    T(10, 14, 'Mida sa eile tegid?', 'et'),
    S(18, 24, 'Eile ma läksin raamatukogu.', 'et'),
    T(25, 27, 'Raamatukokku.', 'et'),
    S(28, 33, 'Jah, eile ma läksin raamatukokku ja lugesin.', 'et'),
    T(34, 37, 'Kas sulle meeldis?', 'et'),
    T(38, 50, 'Так, смотри, после глагола движения у нас всегда вопрос куда, поэтому краткий иллатив.', 'ru'),
    S(60, 70, 'Mulle meeldis väga, sest seal oli vaikne ja ilus.', 'et'),
    T(64, 68, 'Ja mis raamatut sa lugesid seal?', 'et'),
    S(80, 90, 'Ma lugesin raamatut Eesti ajaloost ja kirjanikust.', 'et'),
    T(92, 160, 'Хорошо. Теперь давай посмотрим на задание номер два, там нужно прочитать текст про путешествие и ответить на вопросы, а потом мы обсудим, что ты понял и какие слова были новыми для тебя, потому что это важно для следующего урока.', 'ru'),
    S(165, 200, 'Reis Tartusse oli pikk. Me sõitsime rongiga ja vaatasime aknast metsa.', 'et'),
    T(205, 212, 'Не так, говорим не sõitsime rongiga, а sõitsime rongiga Tartusse.', 'ru'),
    S(215, 240, 'Me sõitsime rongiga Tartusse ja jalutasime vanalinnas.', 'et'),
    T(245, 250, 'Väga hea! Miks te Tartusse sõitsite?', 'et'),
    S(255, 300, 'Sest mu sõber elab Tartus ja ta kutsus meid külla.', 'et'),
    T(305, 720, 'Hästi, aitäh.', 'et'),
  ];
}
const errors = [
  { startMs: 18000, said: 'Eile ma läksin raamatukogu.', corrected: 'Eile ma läksin raamatukokku.', kind: 'vorm', source: 'teacher' },
  { startMs: 60000, said: 'Mulle meeldis väga.', corrected: 'Mulle meeldis see väga.', kind: 'sõna puudu' },
  { startMs: 165000, said: 'Me sõitsime rongiga.', corrected: 'Me sõitsime rongiga Tartusse.', kind: 'sõna puudu' },
];
const sheet = ['Reis Tartusse rongiga: me sõitsime rongiga Tartusse ja jalutasime vanalinnas.', 'Raamatukogu, raamatukokku, lugesin raamatut ajaloost.'];

test('echo: the teacher heard in the learner microphone is left out', () => {
  const out = markEchoes([T(0, 3, 'Ma lähen homme kooli.'), S(1, 3, 'Ma lähen homme kooli.'), S(10, 12, 'Ma lähen homme poodi.')]);
  assert.equal(out[1].echo, true);
  assert.equal(out[2].echo, undefined);
});

test('turns: lines of one speaker close together are one turn', () => {
  const turns = turnsOf([T(0, 2, 'Tere.'), T(2.5, 4, 'Kuidas läheb?'), S(5, 6, 'Hästi.')]);
  assert.equal(turns.length, 2);
  assert.equal(turns[0].text, 'Tere. Kuidas läheb?');
});

test('a backchannel during the learner\'s line is no interruption', () => {
  const m = lessonMetrics([S(0, 6, 'Eile ma käisin poes ja ostsin leiba.', 'et'), T(2, 3, 'Mhmh, mhmh, mhmh.', 'et'), T(3, 4, 'Хорошо, хорошо, давай, давай.', 'ru')], { lang: 'et' });
  assert.equal(m.interruptions.count, 0);
});

test('open questions: wh-words in Estonian and Russian, kas/ли closed', () => {
  assert.equal(isOpenQuestion('Mida sa eile tegid?'), true);
  assert.equal(isOpenQuestion('Ja miks?'), true);
  assert.equal(isOpenQuestion('Kui palju see maksab?'), true);
  assert.equal(isOpenQuestion('Почему ты так думаешь?'), true);
  assert.equal(isOpenQuestion('Kas sulle meeldis?'), false);
  assert.equal(isOpenQuestion('Понял?'), false);
  assert.equal(isOpenQuestion('Да, короче, что мы в прошлый раз делали?'), true);
  assert.equal(isOpenQuestion('Mari, kuidas läks?'), true);
  assert.equal(isOpenQuestion('Kas sa tead, mis see on?'), false);
  assert.equal(isOpenQuestion('Ты понял ли, что делать?'), false);
});

test('explicit corrections: Estonian and Russian phrases, not inside other words', () => {
  assert.equal(isExplicitCorrection('Ei, see on vale.'), true);
  assert.equal(isExplicitCorrection('Не так, а raamatukokku.'), true);
  assert.equal(isExplicitCorrection('Valentina tuleb homme.'), false);
});

test('lesson metrics on the fictional lesson', () => {
  const m = lessonMetrics(lesson(), { lang: 'et', errors, sheetTexts: sheet });
  assert.equal(m.minutes, 12);
  assert.equal(m.enough, false, 'only 18 lines: below the 20-line minimum');
  assert.ok(m.talk.studentShare > 0 && m.talk.studentShare < 100);
  assert.ok(m.language.teacherOtherShare > 30, 'the long Russian explanation counts');
  assert.equal(m.questions.total, 5);
  assert.equal(m.questions.open, 4);
  assert.equal(m.wait.rushed, 1, '„Kas sulle meeldis?” then the teacher again after 1 s');
  assert.equal(m.examples.rushed[0].next.startsWith('Так, смотри'), true);
  assert.equal(m.interruptions.count, 1, 'the teacher started while the learner was talking (64 s)');
  assert.equal(m.turns.monologues, 2, 'the 68-second Russian turn and the long closing line');
  assert.equal(m.corrections.recasts, 1);
  assert.equal(m.corrections.explicit, 1);
  assert.equal(m.corrections.learnerErrors, 2);
  // one GEC error answered by the teacher („Tartusse” inside the Russian line), one not, plus the recast: 2 of 3
  assert.equal(m.corrections.reacted, 1);
  assert.equal(m.corrections.reactedShare, 67);
  assert.equal(m.examples.missedError.length, 1);
  assert.ok(m.plan.coverage >= 50);
  assert.ok(m.plan.learnerUsed >= 3);
});

test('a lesson without a worksheet has no plan number', () => {
  assert.equal(lessonMetrics(lesson(), { lang: 'et' }).plan, null);
});

test('changed words and sheet keywords', () => {
  assert.deepEqual(changedWords('Ma läksin raamatukogu.', 'Ma läksin raamatukokku.'), ['raamatukokku']);
  const k = sheetKeywords(sheet).map((x) => x.word);
  assert.ok(k.includes('tartusse'));
  assert.ok(!k.includes('ning'));
});

test('rates and score: informative checks stay out of the score', () => {
  const m = lessonMetrics(lesson(), { lang: 'et', errors, sheetTexts: sheet });
  const r = rateLesson(m);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.equal(r.rated.find((x) => x.key === 'teacherOther').rate, 'low', 'about two thirds of the teacher words are Russian');
});

test('teacher GEC: only a one-word form change counts; sheet reading and learner quotes are skipped', () => {
  assert.deepEqual(clearFormError('Me kohtume kontserdid.', 'Me kohtume kontserdil.'), { from: 'kontserdid', to: 'kontserdil' });
  assert.equal(clearFormError('Mul on natuke aega.', 'Mul on veidi aega.'), null);
  assert.equal(clearFormError('Ta läheb.', 'Ta läheb kooli.'), null);
  const tr = [S(0, 3, 'Ma läksin raamatukogu eile.', 'et'), T(4, 7, 'Ma läksin raamatukogu eile.', 'et'), T(10, 14, 'Me sõitsime rongiga Tartusse ja jalutasime vanalinnas.', 'et'), T(20, 23, 'Homme me kohtume kontserdid.', 'et'), T(30, 33, 'Это просто пример.', 'ru')];
  const out = teacherSentences(tr, { sheetTexts: sheet });
  assert.deepEqual(out.map((x) => x.text), ['Homme me kohtume kontserdid.']);
});

// ── recordings → week ──
const rec = (id, o) => ({ id, status: 'done', language: 'et', teacherUid: 'teacherA', teacherName: 'Kati Kuusk', studentId: 'stu1', studentName: 'Mari Tamm',
  invitationId: 'inv1', startedAt: '2026-12-07T10:00:00.000Z', title: 'Eesti keel', transcript: lesson(), ...o });

test('parts of one lesson are joined; unfinished ones skipped', () => {
  const recs = [
    rec('r1', { analysis: { parts: ['r1', 'r2'], errors } }),
    rec('r2', { startedAt: '2026-12-07T10:20:00.000Z' }),
    rec('r3', { status: 'uploaded', invitationId: 'inv9', transcript: [] }),
  ];
  const { lessons, skipped } = lessonsFrom(recs);
  assert.equal(lessons.length, 1);
  assert.equal(lessons[0].parts.length, 2);
  assert.equal(skipped.notDone, 1);
  assert.ok(lessons[0].transcript.some((l) => l.startMs >= 20 * 60000), 'the second part is moved by its start');
});

test('a group lesson counts once for the teacher', () => {
  const { lessons } = lessonsFrom([rec('g1', {}), rec('g2', { studentId: 'stu2', studentName: 'Jaan Kask', invitationId: 'inv2', startedAt: '2026-12-07T10:01:00.000Z' })]);
  markGroupDuplicates(lessons);
  assert.equal(lessons.filter((l) => l.groupDuplicate).length, 1);
  assert.equal(lessons.every((l) => l.group), true);
});

test('the week: teachers, school average, examples and the report text', () => {
  const long = [...lesson(), ...Array.from({ length: 10 }, (_, i) => S(320 + i * 30, 330 + i * 30, `Lause number ${i + 1} on minu oma lause.`, 'et'))];
  const recs = [
    rec('a1', { transcript: long, analysis: { parts: ['a1'], errors } }),
    rec('b1', { teacherUid: 'teacherB', teacherName: 'Peeter Saar', studentId: 'stu2', studentName: 'Jaan Kask', invitationId: 'inv2', startedAt: '2026-12-08T10:00:00.000Z', transcript: long }),
  ];
  const week = buildWeek(recs, { from: '2026-12-03T00:00:00Z', to: '2026-12-10T00:00:00Z', live: new Map([['teacherA', 3]]),
    staff: [{ uid: 'teacherA', name: 'Kati Kuusk' }, { uid: 'teacherB', name: 'Peeter Saar' }, { uid: 'teacherC', name: 'Liis Mets' }] });
  assert.equal(week.teachers.length, 2);
  assert.equal(week.school.analysed, 2);
  assert.deepEqual(week.noData.map((p) => p.name), ['Liis Mets']);
  const ex = pickExamples(week.teachers[0].lessons, 'rushed', 5);
  assert.equal(ex.length, 1);
  assert.match(ex[0].lesson, /Mari Tamm|Jaan Kask/);
  const sg = strengthsAndGrowth(week.teachers[0].agg, week.school);
  assert.ok(sg.strengths.length + sg.growth.length > 0);
  const md = renderMarkdown(week);
  assert.match(md, /Kati Kuusk/);
  assert.match(md, /Нет записанных уроков за период.*Liis Mets/);
  assert.match(md, /Сильные стороны/);
  const html = renderHtml(md);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<table>/);
  assert.doesNotMatch(html, /\*\*/);
});

test('aggregate ignores lessons with too little text', () => {
  const short = { metrics: lessonMetrics(lesson().slice(0, 3), { lang: 'et' }) };
  assert.equal(aggregate([short]).analysed, 0);
});

test('the report is never written inside a git checkout, also with a relative path', () => {
  assert.equal(insideGit('tools/teacher-quality/out'), true);
  assert.equal(insideGit('/'), false);
});
