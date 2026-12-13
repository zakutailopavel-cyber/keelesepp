import { describe, expect, it } from 'vitest';
import { matchCourseLesson, noteDraft, planCheck, recordingSuggestion, wordsInTranscript } from './lessonPlanMatch.js';

// fictional course lessons and a fictional lesson text (no real learner)
const HOME = { id: 'a2b1-012', title: 'Kodu ja ümbrus', number: 12, words: ['korter', 'köök', 'elutuba', 'magamistuba', 'naaber', 'trepikoda', 'rõdu', 'üürima'].map((et) => ({ et })) };
const CITY = { id: 'a2b1-013', title: 'Linn ja tee', number: 13, words: ['ristmik', 'foor', 'sild', 'peatus', 'otse minema', 'pöörama', 'kaugel', 'väljak'].map((et) => ({ et })) };
const SHOP = { id: 'a2b1-011', title: 'Teenused', number: 11, words: ['juuksur', 'pank', 'postkontor', 'kingsepp', 'aeg', 'broneerima', 'hind', 'arve'].map((et) => ({ et })) };
const line = (speaker, text) => ({ speaker, text });
const filler = Array.from({ length: 12 }, () => line('teacher', 'Väga hea, räägi palun veel natuke ja ütle terve lause.'));
const homeLesson = [
  line('teacher', 'Räägi oma korterist. Mitu tuba seal on?'),
  line('student', 'Minu korteris on köök, elutuba ja üks magamistuba.'),
  line('teacher', 'Kas sul on rõdu ka? Ja kes on su naabrid?'),
  line('student', 'Jah, rõdu on väike. Naaber elab samas trepikojas.'),
  line('teacher', 'Это значит снимать квартиру: üürima.'),
  ...filler,
];
const cityLesson = [
  line('teacher', 'Kuidas sa lähed bussipeatusesse?'),
  line('student', 'Ma lähen otse ja ristmikul pööran vasakule. Foori juures on sild.'),
  line('teacher', 'Kas väljak on kaugel?'),
  line('student', 'Ei ole kaugel, väljak on peatuse kõrval.'),
  ...filler,
];

describe('wordsInTranscript', () => {
  it('finds inflected key words and who said them', () => {
    const found = wordsInTranscript(homeLesson, HOME.words);
    expect(found.total).toBe(8);
    expect(found.heard).toEqual(['korter', 'köök', 'elutuba', 'magamistuba', 'naaber', 'trepikoda', 'rõdu']);
    expect(found.byStudent).toEqual(['korter', 'köök', 'elutuba', 'magamistuba', 'naaber', 'trepikoda', 'rõdu']);
    // „üürima” was only in a Russian explanation: not counted
    expect(found.missing).toEqual(['üürima']);
  });
  it('needs every word of a phrase and whole short words', () => {
    expect(wordsInTranscript([line('student', 'Ma lähen otse.')], [{ et: 'otse minema' }]).heard).toEqual([]);
    expect(wordsInTranscript([line('student', 'Ma lähen otse, pean minema.')], [{ et: 'otse minema' }]).heard).toEqual(['otse minema']);
    expect(wordsInTranscript([line('student', 'See on tee.')], [{ et: 'tee' }, { et: 'tee' }]).total).toBe(1);
    expect(wordsInTranscript([line('student', 'Ma teen tööd.')], [{ et: 'tee' }]).heard).toEqual([]);
  });
});

describe('matchCourseLesson + recordingSuggestion', () => {
  const candidates = [SHOP, HOME, CITY];
  it('finds the course lesson the recording is about', () => {
    const match = matchCourseLesson({ transcript: cityLesson, candidates });
    expect(match.best.id).toBe('a2b1-013');
    expect(match.confidence).toBe('high');
    expect(recordingSuggestion(match, 'a2b1-012')).toEqual(expect.objectContaining({ id: 'a2b1-013', line: 'Salvestuse järgi: 13. Linn ja tee?' }));
    // the offered lesson is the same one: nothing to suggest
    expect(recordingSuggestion(match, 'a2b1-013')).toBeNull();
  });
  it('says nothing from a short text, a free talk or lessons without words', () => {
    expect(matchCourseLesson({ transcript: cityLesson.slice(0, 2), candidates })).toBeNull();
    const talk = matchCourseLesson({ transcript: filler.concat(filler), candidates });
    expect(talk.confidence).toBe('low');
    expect(recordingSuggestion(talk, 'a2b1-012')).toBeNull();
    expect(matchCourseLesson({ transcript: cityLesson, candidates: [{ id: 'x', words: [{ et: 'sild' }] }] })).toBeNull();
  });
});

describe('planCheck („Kas tund läks plaani järgi?”)', () => {
  it('is green when the lesson\'s words were said and the learner used them', () => {
    const check = planCheck({ transcript: homeLesson, lesson: { ...HOME, grammar: ['kohakäänded (kus? kuhu? kust?)'] } });
    expect(check.light).toBe('green');
    expect(check.sentence).toBe('Tund „12. Kodu ja ümbrus” läks plaani järgi: 7 / 8 võtmesõna kõlas, õpilane kasutas ise 7. Plaani grammatika: kohakäänded (kus? kuhu? kust?).');
    expect(check.other).toBeNull();
  });
  it('is yellow when the words were heard but the learner did not use them', () => {
    const teacherOnly = homeLesson.map((l) => ({ ...l, speaker: 'teacher' }));
    const check = planCheck({ transcript: teacherOnly, lesson: HOME });
    expect(check.light).toBe('yellow');
    expect(check.word).toBe('Õpilane kasutas vähe');
  });
  it('is red and points to the other lesson when the recording is about something else', () => {
    const match = matchCourseLesson({ transcript: cityLesson, candidates: [SHOP, HOME, CITY] });
    const check = planCheck({ transcript: cityLesson, lesson: HOME, match });
    expect(check.light).toBe('red');
    expect(check.sentence).toBe('Tunni „12. Kodu ja ümbrus” võtmesõnu oli kuulda vähe (0 / 8). Salvestuse järgi: 13. Linn ja tee?');
    expect(check.other.id).toBe('a2b1-013');
  });
  it('is grey without a course lesson on the mark or without its words', () => {
    expect(planCheck({ transcript: homeLesson, lesson: null }).light).toBe('gray');
    expect(planCheck({ transcript: homeLesson, lesson: { id: 'x', title: 'X', words: [] } }).word).toBe('Andmeid pole');
  });
});

describe('noteDraft', () => {
  it('writes „Tegime … Kodus harjuta …” from the course lesson, the learner\'s words and the chips', () => {
    const found = wordsInTranscript(homeLesson, HOME.words);
    expect(noteDraft({ lesson: HOME, found, difficulties: ['cases', 'verb'] }))
      .toBe('Tegime: Kodu ja ümbrus — sõnad: korter, köök, elutuba, magamistuba. Kodus harjuta: käänded ja verbivormid; korda tunni sõnu.');
    expect(noteDraft({ lesson: HOME })).toBe('Tegime: Kodu ja ümbrus. Kodus harjuta: korda tunni sõnu ja loe need valjusti.');
    expect(noteDraft({ difficulties: ['order'] })).toBe('Tegime: vestlus ja kordamine. Kodus harjuta: sõnajärg.');
    expect(noteDraft({})).toBe('');
  });
});
