import { describe, expect, it } from 'vitest';
import { checkItem } from './engine/items.js';
import { ownSentenceItems, ownSentencePairs } from './engine/ownSentences.js';
import { coveredPool, currentModule, grammarOverview, loadCoursePool, loadGrammarPractice, loadStudentPractice, practiceCourseFor, sentencesAvailable } from './studentPractice.js';

const card = { id: 'w1', word: 'Ma lähen koju.', translation: 'Sinu lause: Ma lähen kodus.', dueAt: '2026-11-01T10:00:00Z' };
const stats = [{ practice: [{ said: 'Ma lähen kodus.', corrected: 'Ma lähen koju.' }, { said: 'Ta tuli eile kool.', corrected: 'Ta tuli eile kooli.' }, { said: 'sama', corrected: 'Sama' }] }];

describe('own sentences from both mistake sources', () => {
  it('merges „Sinu lause” cards and lesson pairs, one sentence once, cards first; a pair without a change is left out', () => {
    const pairs = ownSentencePairs({ words: [card, { id: 'x', word: 'koer', translation: 'собака' }], stats, now: Date.parse('2026-11-09T10:00:00Z') });
    expect(pairs.map((pair) => [pair.corrected, pair.source])).toEqual([['Ma lähen koju.', 'words'], ['Ta tuli eile kooli.', 'lesson']]);
    expect(pairs[0].wordId).toBe('w1');
  });

  it('becomes „Paranda viga” items: his sentence shown, the right one built from its words', () => {
    const [item] = ownSentenceItems(ownSentencePairs({ words: [card] }), { seed: 1 });
    expect(item).toMatchObject({ type: 'transform', fix: true, own: true, from: 'Ma lähen kodus.', input: 'tiles', wordId: 'w1' });
    expect(item.shown).toHaveLength(3);
    expect(item.shown.join(' ')).not.toBe('Ma lähen koju');
    expect(checkItem(item, { tiles: ['Ma', 'lähen', 'koju'] }).verdict).toBe('correct');
    expect(checkItem(item, { tiles: ['lähen', 'Ma', 'koju'] }).verdict).toBe('wrong');
    expect(ownSentenceItems(ownSentencePairs({ words: [card] }), { seed: 1 })).toEqual([item]);
  });

  it('at most three, a long sentence is typed', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ said: `Lause ${i} vale`, corrected: `Lause ${i} õige` }));
    expect(ownSentenceItems(many)).toHaveLength(3);
    const long = 'Üks kaks kolm neli viis kuus seitse kaheksa üheksa kümme üksteist';
    expect(ownSentenceItems([{ said: 'x y', corrected: long }])[0].input).toBe('type');
  });
});

describe('the student practice lesson', () => {
  it('takes the course he is working towards; English or no level → none', () => {
    expect(practiceCourseFor({ level: 'A2', subject: 'Eesti keel' })).toBe('b1');
    expect(practiceCourseFor({ level: 'A1' })).toBe('a2');
    expect(practiceCourseFor({ level: 'B1', targetLevel: 'B2' })).toBe('b2');
    expect(practiceCourseFor({ level: 'C1', targetLevel: 'C1' })).toBe('c1');
    expect(practiceCourseFor({ level: 'B1', subject: 'Inglise keel' })).toBe('');
    expect(practiceCourseFor({ level: '' })).toBe('');
    expect(practiceCourseFor(null)).toBe('');
  });

  it('the current module is the newest held lesson the course has, else the first module', () => {
    const items = [{ lessonId: 'b1-01', moduleId: 'm1', moduleIndex: 0 }, { lessonId: 'b1-07', moduleId: 'm2', moduleIndex: 1 }];
    expect(currentModule(items, [{ topicLessonId: 'b1-01', date: '2026-10-01' }, { topicLessonId: 'b1-07', date: '2026-11-01' }, { topicLessonId: 'zz', date: '2026-11-05' }])).toBe('m2');
    expect(currentModule(items, [{ topicLessonId: 'b1-07', date: '2026-11-01', status: 'Puudus_eta' }])).toBe('m1');
  });

  it('only what he has had in class (owner 2026-12-01): lessons up to the furthest held one, never ahead', () => {
    const items = ['b1-01', 'b1-02', 'b1-03', 'b1-04'].map((lessonId) => ({ lessonId, moduleId: 'm1' }))
      .concat({ lessonId: 'lisa-1', moduleId: 'x', supplement: true }, { lessonId: 'lisa-2', moduleId: 'x', supplement: true });
    const ids = (lessons) => [...new Set(coveredPool(items, lessons).map((item) => item.lessonId))];
    expect(ids([{ topicLessonId: 'b1-03', date: '2026-11-01' }])).toEqual(['b1-01', 'b1-02', 'b1-03']);
    expect(ids([{ topicLessonId: 'b1-02' }, { topicLessonId: 'lisa-2' }, { topicLessonId: 'b1-04', status: 'Puudus_eta' }])).toEqual(['b1-01', 'b1-02', 'lisa-2']);
    expect(ids([])).toEqual([]);
    expect(ids([{ topicLessonId: 'zz' }])).toEqual([]);
  });

  it('nothing from the course before a held lesson names one: only his own sentences', async () => {
    const MODULES = [{ MODULE: { id: 'mod-1' }, LESSONS: { 'b1-01': { title: 'Pere', discover: [{ id: 'w', type: 'wordorder', data: { title: 'Pane lause kokku', sentences: Array.from({ length: 12 }, (_, i) => `Minu ${i} vend elab Tallinnas`).join('\n') } }] } } }];
    const result = await loadStudentPractice({ student: { level: 'A2' }, words: [card], lessons: [], loaders: { b1: async () => ({ MODULES }) }, seed: 's' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].own).toBe(true);
  });

  it('says whether the step has something to do without loading the course', () => {
    expect(sentencesAvailable({ student: { level: 'A2' }, words: [card] })).toEqual({ available: true, own: 1 });
    expect(sentencesAvailable({ student: { level: 'B1', subject: 'Inglise keel' } })).toEqual({ available: false, own: 0 });
  });

  it('own sentences first, then a course lesson of his module; a course that fails to load leaves the own ones', async () => {
    const MODULES = [{
      MODULE: { id: 'mod-1', title: 'Pere' },
      LESSONS: { 'b1-01': { title: 'Pere', discover: [{ id: 'w', type: 'wordorder', data: { title: 'Pane lause kokku', sentences: Array.from({ length: 12 }, (_, i) => `Minu ${['ema', 'isa', 'vend', 'õde', 'tädi', 'onu', 'vanaema', 'vanaisa', 'poeg', 'tütar', 'naine', 'mees'][i]} elab Tallinnas`).join('\n') } }] } },
    }];
    const result = await loadStudentPractice({ student: { level: 'A2' }, words: [card], lessons: [{ topicLessonId: 'b1-01', date: '2026-11-01' }], loaders: { b1: async () => ({ MODULES }) }, seed: 's' });
    expect(result.own).toBe(1);
    expect(result.items[0].own).toBe(true);
    expect(result.items.length).toBeGreaterThan(1);
    expect(result.course).toBe('b1');
    const failed = await loadStudentPractice({ student: { level: 'A2' }, words: [card], loaders: { b1: async () => { throw new Error('offline'); } } });
    expect(failed.items).toHaveLength(1);
  });
});

describe('picture items in the student lesson', () => {
  const MODULES = [{
    MODULE: { id: 'a2-m6', title: 'Toit' },
    LESSONS: { 'a2-026': { title: 'Poes', practice: [{ id: 'w', type: 'wordorder', data: { title: 'Pane lause kokku', sentences: Array.from({ length: 12 }, (_, i) => `Ma ostan ${['leiba', 'piima', 'kala', 'liha', 'suppi', 'salatit', 'kohvi', 'teed', 'mahla', 'juustu', 'vett', 'õunu'][i]} poest`).join('\n') } }] } },
  }];
  const loadMeanings = async () => ({ 'a2-026': [{ et: 'leib', ru: 'хлеб' }, { et: 'piim', ru: 'молоко' }] });
  const visual = { id: 'a2-026-harjuta-1', phase: 'practice', format: 'scene', alt: 'Poes' };
  const loadScenes = async () => ({ visualsFor: (lessonId) => (lessonId === 'a2-026' ? [visual] : []), visualSrc: () => '/textbook-art/a2/a2-026/a2-026-harjuta-1.webp' });

  it('an A2 module with word pictures gets picture items (meaning from the lesson words) and its sentences the scene', async () => {
    const result = await loadStudentPractice({ student: { level: 'A1' }, lessons: [{ topicLessonId: 'a2-026', date: '2026-11-01' }], loaders: { a2: async () => ({ MODULES }) }, seed: 's', loadMeanings, loadScenes });
    expect(result.course).toBe('a2');
    expect(result.pictures).toBe(3);
    const pics = result.items.filter((item) => item.type === 'picture' || item.type === 'hear');
    expect(pics.every((item) => item.picture.src.startsWith('/textbook-art/words/a2/'))).toBe(true);
    expect(result.items.length).toBe(10);
    const sentence = result.items.find((item) => item.type === 'build');
    expect(sentence.scene).toEqual({ src: '/textbook-art/a2/a2-026/a2-026-harjuta-1.webp', alt: 'Poes' });
  });

  it('no course lesson: his own words with a picture still make picture items, and the answer moves his card', async () => {
    const words = [{ id: 'w9', word: 'palavik', translation: 'температура' }, { id: 'w8', word: 'retsept', translation: 'рецепт' }];
    const result = await loadStudentPractice({ student: { level: 'A2' }, words, loaders: {}, loadMeanings, loadScenes });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({ type: 'picture', word: 'palavik', meaning: 'температура', wordId: 'w9' });
    const none = await loadStudentPractice({ student: { level: 'A2' }, words: [words[1]], loaders: {}, loadMeanings, loadScenes });
    expect(none.items).toEqual([]);
  });
});

describe('grammar topics in the student lesson (owner 2026-12-01)', () => {
  const words12 = (stem) => Array.from({ length: 12 }, (_, i) => `${stem} ${['ema', 'isa', 'vend', 'õde', 'tädi', 'onu', 'vanaema', 'vanaisa', 'poeg', 'tütar', 'naine', 'mees'][i]} täna`).join('\n');
  const MODULES = [{
    MODULE: { id: 'mod-1', title: 'Kodu' },
    LESSONS: {
      'b1-01': { title: 'Kus?', discover: [{ id: 'w1', type: 'wordorder', data: { title: 'Kus? kuhu? kust?', sentences: words12('Toas on') } }] },
      'b1-02': { title: 'Eile', discover: [{ id: 'w2', type: 'wordorder', data: { title: 'Lihtminevik', sentences: words12('Eile tuli') } }] },
    },
  }, { MODULE: { id: 'mod-2', title: 'Edasi' }, LESSONS: {} }];
  const loaders = { b1: async () => ({ MODULES }) };
  const lessons = [{ topicLessonId: 'b1-02', date: '2026-11-20' }];
  const student = { level: 'A2' };

  it('the daily lesson is the topic he learns now; a locked topic never comes in', async () => {
    const result = await loadStudentPractice({ student, lessons, loaders, seed: 's', grammar: null, today: '2026-12-01' });
    expect(result.focus).toBe('locatives');
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((item) => item.lessonId === 'b1-01')).toBe(true);
    const learned = { at: '2026-12-01', points: { locatives: { recent: [true], ok: '2026-11-30', lastAt: '2026-11-30' } } };
    const next = await loadStudentPractice({ student, lessons, loaders, seed: 's', grammar: learned, today: '2026-12-01' });
    expect(next.focus).toBe('word-order');
  });

  it('the overview: topics in order, modules reached, „Minu vead” count', async () => {
    const { pool, modules, covered } = await loadCoursePool({ student, lessons, loaders });
    const wrongId = pool.find((item) => item.lessonId === 'b1-01').id;
    const overview = grammarOverview({ pool, grammar: { wrong: [{ id: wrongId, at: '2026-12-01' }] }, today: '2026-12-01', modules, covered });
    expect(overview.path.map((topic) => [topic.id, topic.state])).toEqual([['locatives', 'current'], ['word-order', 'locked'], ['past-simple', 'locked']]);
    expect(overview).toMatchObject({ mistakes: 1, modules: 2, covered: 1 });
  });

  it('topic practice = 8 of its sentences, Kontrolltöö = 10 without the ones seen lately, a locked topic gives nothing', async () => {
    const topic = await loadGrammarPractice({ student, lessons, loaders, today: '2026-12-01', mode: 'topic', topicId: 'locatives', seed: 'a' });
    expect(topic.items).toHaveLength(8);
    expect(topic.items.every((item) => item.grammar.includes('locatives'))).toBe(true);
    const seen = topic.items.slice(0, 6).map((item) => ({ id: item.id, at: '2026-11-30' }));
    const test = await loadGrammarPractice({ student, lessons, loaders, grammar: { seen }, today: '2026-12-01', mode: 'test', topicId: 'locatives', seed: 'b' });
    expect(test.items).toHaveLength(6);
    expect(test.items.some((item) => seen.some((s) => s.id === item.id))).toBe(false);
    expect((await loadGrammarPractice({ student, lessons, loaders, today: '2026-12-01', mode: 'test', topicId: 'past-simple' })).items).toEqual([]);
    const mistakes = await loadGrammarPractice({ student, lessons, loaders, grammar: { wrong: [{ id: topic.items[0].id, at: '2026-12-01' }] }, today: '2026-12-01', mode: 'mistakes' });
    expect(mistakes.items.map((item) => item.id)).toEqual([topic.items[0].id]);
  });
});
