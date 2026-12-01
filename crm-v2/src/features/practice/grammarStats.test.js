import { describe, expect, it } from 'vitest';
import { cleanGrammar, historyFor, mistakeItems, newerGrammar, openItems, recordResults, RECENT_MAX, strengthOf, testPool, topicPath, topicsOf, WRONG_MAX } from './grammarStats.js';
import { buildLesson } from './engine/lesson.js';
import { createSession, submitAnswer, advance } from './engine/session.js';

const item = (id, grammar, extra = {}) => ({
  id, course: 'b1', level: 'B1', lessonId: id.split('/')[0], moduleId: 'm1', moduleIndex: 0, phase: 'practice',
  type: 'form', before: `Lause ${id}`, after: '.', answers: [`vorm${id.replace(/\W/g, '')}`], options: [`vorm${id.replace(/\W/g, '')}`, 'vale'], grammar, explain: { et: '' }, ...extra,
});
const many = (lesson, point, n, extra) => Array.from({ length: n }, (_, i) => item(`${lesson}/b/${point}${i}`, [point], extra));

describe('recordResults', () => {
  it('counts per point, keeps the last 20, stores wrong sentences and seen ids', () => {
    const a = item('a2b1-001/b/0', ['partitive']);
    const b = item('a2b1-001/b/1', ['partitive', 'word-order']);
    let g = recordResults(null, [{ item: a, verdict: 'correct' }, { item: b, verdict: 'wrong' }], { date: '2026-12-01' });
    expect(g.points.partitive).toMatchObject({ right: 1, asked: 2, lastAt: '2026-12-01', recent: [true, false] });
    expect(g.points['word-order']).toMatchObject({ right: 0, asked: 1 });
    expect(g.wrong).toEqual([{ id: b.id, at: '2026-12-01' }]);
    expect(g.seen.map((e) => e.id)).toEqual([a.id, b.id]);
    // a right answer later takes the sentence out of „Minu vead”
    g = recordResults(g, [{ item: b, verdict: 'correct' }], { date: '2026-12-02' });
    expect(g.wrong).toEqual([]);
    const long = Array.from({ length: 30 }, () => ({ item: a, verdict: 'correct' }));
    expect(recordResults(g, long, { date: '2026-12-02' }).points.partitive.recent).toHaveLength(RECENT_MAX);
  });

  it('ignores own sentences and pictures; almost is not right but no mistake sentence', () => {
    const own = { id: 'own-1', type: 'transform', grammar: ['forms'] };
    const a = item('a2b1-001/b/0', ['partitive']);
    const g = recordResults({}, [{ item: own, verdict: 'wrong' }, { item: a, verdict: 'almost' }], { date: '2026-12-01' });
    expect(g.points.forms).toBeUndefined();
    expect(g.points.partitive.right).toBe(0);
    expect(g.wrong).toEqual([]);
  });

  it('a Kontrolltöö ≥ 80 % learns the topic, under 80 % does not', () => {
    const items = many('a2b1-002', 'partitive', 10);
    const pass = items.map((it, i) => ({ item: it, verdict: i < 8 ? 'correct' : 'wrong' }));
    const g = recordResults(null, pass, { date: '2026-12-01', kind: 'test', focus: 'partitive' });
    expect(g.points.partitive).toMatchObject({ ok: '2026-12-01', test: 80 });
    const fail = items.map((it, i) => ({ item: it, verdict: i < 7 ? 'correct' : 'wrong' }));
    expect(recordResults(null, fail, { date: '2026-12-01', kind: 'test', focus: 'partitive' }).points.partitive.ok).toBeUndefined();
  });

  it('keeps at most 30 wrong sentences and drops seen ids older than 7 days', () => {
    const wrong = Array.from({ length: 40 }, (_, i) => ({ item: item(`a2b1-003/b/${i}`, ['partitive']), verdict: 'wrong' }));
    let g = recordResults(null, wrong, { date: '2026-11-20' });
    expect(g.wrong).toHaveLength(WRONG_MAX);
    g = recordResults(g, [{ item: item('a2b1-004/b/0', ['partitive']), verdict: 'correct' }], { date: '2026-12-01' });
    expect(g.seen.map((e) => e.id)).toEqual(['a2b1-004/b/0']);
  });

  it('the newer copy wins and junk is cleaned', () => {
    expect(newerGrammar({ at: '2026-11-30', points: {} }, { at: '2026-12-01', wrong: [{ id: 'x', at: '2026-12-01' }] }).wrong).toHaveLength(1);
    expect(cleanGrammar({ points: { a: 5 }, wrong: [{ id: 'x' }], seen: 'no' })).toEqual({ at: '', points: {}, wrong: [], seen: [], types: [] });
  });
});

describe('strengthOf', () => {
  const today = '2026-12-01';
  it('red under 60 %, green only after the Kontrolltöö and recent practice, yellow otherwise', () => {
    expect(strengthOf(null, today).tone).toBe('new');
    expect(strengthOf({ recent: [true, false, false], lastAt: today }, today)).toMatchObject({ tone: 'red', label: 'vajab kordamist', bars: 1 });
    expect(strengthOf({ recent: Array(10).fill(true), lastAt: today, ok: today }, today)).toMatchObject({ tone: 'green', label: 'tugev', bars: 4 });
    expect(strengthOf({ recent: Array(10).fill(true), lastAt: '2026-11-01', ok: '2026-11-01' }, today)).toMatchObject({ tone: 'yellow', label: 'nõrgeneb' });
    // falling: the last five answers far below the rest
    const falling = [...Array(12).fill(true), false, false, false, true, false];
    expect(strengthOf({ recent: falling, lastAt: today, ok: today }, today).label).toBe('nõrgeneb');
    expect(strengthOf({ recent: Array(10).fill(true), lastAt: today }, today).label).toBe('peaaegu · tee kontrolltöö');
  });
});

describe('topics in course order', () => {
  const pool = [
    ...many('a2b1-001', 'locatives', 6, { rule: { title: 'Kus? kuhu? kust?', lines: ['Kus? — toas', 'Kuhu? — tuppa'] } }),
    ...many('a2b1-002', 'past-simple', 6, { rule: { title: 'Piir ja kompromiss', lines: ['Mul on raske'] } }),
    ...many('a2b1-003', 'partitive', 6),
    ...many('a2b1-003', 'forms', 9),
    ...many('a2b1-004', 'genitive', 3),
  ];
  it('lists points with ≥ 5 sentences in the order they first come, with lessons and only a rule that names the point', () => {
    const topics = topicsOf(pool);
    expect(topics.map((t) => t.id)).toEqual(['locatives', 'past-simple', 'partitive']);
    expect(topics[0]).toMatchObject({ label: 'Kohakäänded (kus? kuhu? kust?)', lessons: [1], count: 6, rule: { title: 'Kus? kuhu? kust?' } });
    expect(topics[1].rule).toBeNull(); // the card before it is about something else: nothing made up
  });

  it('first not learned = current, later ones locked; learned stay ✓; locked sentences stay out', () => {
    const topics = topicsOf(pool);
    let path = topicPath(topics, null, '2026-12-01');
    expect(path.map((t) => t.state)).toEqual(['current', 'locked', 'locked']);
    expect(path[2].after).toBe('Lihtminevik');
    expect(openItems(pool, path).some((it) => it.grammar.includes('past-simple'))).toBe(false);
    path = topicPath(topics, { points: { locatives: { recent: [true], ok: '2026-12-01', lastAt: '2026-12-01' } } }, '2026-12-01');
    expect(path.map((t) => t.state)).toEqual(['done', 'current', 'locked']);
  });
});

describe('no learning by heart', () => {
  const pool = many('a2b1-005', 'partitive', 14);
  it('a sentence seen in the last 7 days is left out of the next lesson', () => {
    const seen = pool.slice(0, 6).map((it) => ({ id: it.id, at: '2026-11-28' }));
    const history = historyFor({ seen }, pool, '2026-12-01');
    expect(history.recent).toHaveLength(6);
    const lesson = buildLesson({ pool, grammarFocus: 'partitive', size: 8, studentHistory: history, seed: 's' });
    expect(lesson.items.some((it) => seen.some((s) => s.id === it.id))).toBe(false);
    expect(historyFor({ seen: [{ id: pool[0].id, at: '2026-11-20' }] }, pool, '2026-12-01').recent).toEqual([]);
  });

  it('the Kontrolltöö takes sentences not seen lately; with too few, earlier ones — never his last training', () => {
    const seenRecently = [...pool.slice(0, 3).map((it) => ({ id: it.id, at: '2026-11-28' })), ...pool.slice(3, 6).map((it) => ({ id: it.id, at: '2026-11-30' }))];
    const fresh = testPool(pool, 'partitive', { seen: seenRecently }, '2026-12-01');
    // 8 not seen lately + 2 of the 28th; the 30th (last training) never
    expect(fresh).toHaveLength(10);
    expect(fresh.slice(0, 8).every((it) => !seenRecently.some((s) => s.id === it.id))).toBe(true);
    expect(fresh.some((it) => pool.slice(3, 6).includes(it))).toBe(false);
    expect(testPool(pool.slice(0, 6), 'partitive', { seen: [{ id: pool[0].id, at: '2026-12-01' }, { id: pool[1].id, at: '2026-12-01' }] }, '2026-12-01')).toEqual([]);
    const small = pool.slice(0, 8);
    const seenSmall = [{ id: small[0].id, at: '2026-12-01' }, { id: small[1].id, at: '2026-11-29' }, { id: small[2].id, at: '2026-11-30' }];
    const picked = testPool(small, 'partitive', { seen: seenSmall }, '2026-12-01').map((it) => it.id);
    expect(picked).not.toContain(small[0].id);
    expect(picked.slice(-2)).toEqual([small[1].id, small[2].id]);
  });

  it('the item types of the last lesson come after other types', () => {
    const mixed = [...many('a2b1-006', 'partitive', 6), ...many('a2b1-007', 'partitive', 4, { type: 'connector' })];
    const first = buildLesson({ pool: mixed, grammarFocus: 'partitive', size: 8, seed: 'x' });
    expect(first.types[0]).toBeDefined();
    const next = buildLesson({ pool: mixed, grammarFocus: 'partitive', size: 8, seed: 'x', lastTypes: ['form'] });
    expect(next.items.filter((it) => it.type === 'connector').length).toBeGreaterThan(0);
  });
});

describe('„Minu vead” and the Kontrolltöö session', () => {
  it('mistake items are the stored wrong ids still in the pool, newest first', () => {
    const pool = many('a2b1-008', 'partitive', 3);
    const stored = { wrong: [{ id: pool[0].id, at: '2026-11-30' }, { id: 'gone/b/1', at: '2026-11-30' }, { id: pool[2].id, at: '2026-12-01' }] };
    expect(mistakeItems(pool, stored).map((it) => it.id)).toEqual([pool[2].id, pool[0].id]);
  });

  it('a session without retry (Kontrolltöö) ends after the first answers', () => {
    const items = many('a2b1-009', 'partitive', 2);
    let s = createSession(items, { retry: false });
    s = submitAnswer(s, { option: 'vale' }).session;
    s = advance(s);
    s = submitAnswer(s, { option: 'vale' }).session;
    expect(advance(s).phase).toBe('done');
  });
});
