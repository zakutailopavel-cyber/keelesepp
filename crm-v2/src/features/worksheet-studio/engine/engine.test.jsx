import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { BLOCKS, createBlock, numberTasks, scoreDocument } from './registry.js';
import { convertLegacyWorksheet } from './legacy.js';
import { clockAccept } from './blocks/tasks.jsx';
import Sheet from './Sheet.jsx';
import { sampleDocument as seedDocument } from './sample.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const doc = (blocks) => ({ ...seedDocument(), blocks });
const answer = (b, map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [`${b.id}:${k}`, v]));

describe('block registry', () => {
  it('every block type can be created and rendered in edit, interactive and print modes', () => {
    expect(Object.keys(BLOCKS)).toHaveLength(75);
    for (const type of Object.keys(BLOCKS)) {
      const b = createBlock(type);
      for (const mode of ['edit', 'interactive', 'print']) {
        const { unmount, container } = render(<Sheet doc={doc([b])} mode={mode} />);
        expect(container.querySelector(`[data-block="${b.id}"]`), `${type}/${mode}`).not.toBeNull();
        unmount();
      }
    }
  });

  it('renders error-correction prompts as readable text, not struck-through answers', () => {
    const block = createBlock('errorfix');
    const { container } = render(<Sheet doc={doc([block])} mode="print" />);
    expect(container.querySelector('.ws-fix__prompt')).toHaveTextContent('Ma lähen koolis.');
    expect(container.querySelector('.ws-fix s')).toBeNull();
  });

  it('scores the new automatically checked language tasks', () => {
    for (const type of ['wordforms', 'errorfix', 'dictation', 'crossword']) {
      const block = createBlock(type);
      const values = type === 'wordforms' ? { 0: 'koera', 1: 'õpin' }
        : type === 'errorfix' ? { 0: 'Ma lähen kooli.', 1: 'Ta õpib eesti keelt.' }
          : type === 'dictation' ? { 0: 'Hommikul lähen ma tööle.', 1: 'Õhtul loen raamatut.' }
            : { 0: 'kool', 1: 'õpetaja' };
      expect(scoreDocument(doc([block]), answer(block, values)).perBlock[block.id].every((item) => item.ok), type).toBe(true);
    }
  });

  it('numbers only task blocks, in order', () => {
    const blocks = [createBlock('text'), createBlock('gaps'), createBlock('image'), createBlock('choice')];
    const n = numberTasks(blocks);
    expect([n[blocks[0].id], n[blocks[1].id], n[blocks[2].id], n[blocks[3].id]]).toEqual([null, 1, null, 2]);
  });

  it('print mode never shows learner answers', () => {
    const b = createBlock('gaps');
    const { container } = render(<Sheet doc={doc([b])} mode="print" answers={answer(b, { '0.0': 'hommikul' })} />);
    expect([...container.querySelectorAll('.ws-page input')].every((i) => i.value === '')).toBe(true);
  });
});

describe('scoring', () => {
  it('gaps accept any listed variant, case-insensitive', () => {
    const b = { ...createBlock('gaps'), data: { ...createBlock('gaps').data, sentences: 'Ma ärkan [tavaliselt|hommikul] kell 7.' } };
    expect(scoreDocument(doc([b]), answer(b, { '0.0': 'Hommikul' })).perBlock[b.id]).toEqual([{ key: '0.0', ok: true }]);
    expect(scoreDocument(doc([b]), answer(b, { '0.0': 'õhtul' })).perBlock[b.id][0].ok).toBe(false);
  });

  it('choice supports single and multiple correct options', () => {
    const b = { ...createBlock('choice'), data: { title: '', questions: [{ q: 'a', options: '*x\ny' }, { q: 'b', options: '*x\ny\n*z' }] } };
    const r = scoreDocument(doc([b]), answer(b, { 0: 0, 1: [2, 0] })).perBlock[b.id];
    expect(r.map((x) => x.ok)).toEqual([true, true]);
  });

  it('choice shows the first option as picked (its answer is 0)', () => {
    const b = { ...createBlock('choice'), data: { title: '', questions: [{ q: 'a', options: '*x\ny\nz' }] } };
    const { container } = render(<Sheet doc={doc([b])} mode="interactive" answers={answer(b, { 0: 0 })} setAnswer={() => {}} />);
    const options = [...container.querySelectorAll('.ws-page .ws-opt')];
    expect(options.find((el) => el.textContent === 'x').className).toContain('on');
    expect(options.filter((el) => el.className.includes(' on')).length).toBe(1);
  });

  it('choice mixes the options the same way every time unless the teacher keeps the order', () => {
    const questions = Array.from({ length: 8 }, (_, i) => ({ q: `k${i}`, options: '*a\nb\nc' }));
    const b = { ...createBlock('choice'), id: 'mix-test', data: { title: '', questions } };
    const firsts = (block) => [...render(<Sheet doc={doc([block])} mode="print" />).container.querySelectorAll('.ws-page .ws-opts')].map((el) => el.firstElementChild.textContent);
    const mixed = firsts(b);
    expect(mixed.some((t) => t !== 'a')).toBe(true);
    expect(firsts(b)).toEqual(mixed);
    expect(firsts({ ...b, opts: { keepOrder: true } }).every((t) => t === 'a')).toBe(true);
  });

  it('true/false, match, word order, table, categorize and dialogue score deterministically', () => {
    const tf = createBlock('truefalse');
    expect(scoreDocument(doc([tf]), answer(tf, { 0: 'false', 1: 'true' })).perBlock[tf.id].every((x) => x.ok)).toBe(true);

    const m = createBlock('match');
    // default pairs: 3 items, right column rotated by 2 -> [evening(1)? ...]; find correct letters from the rendered order
    const right = [...m.data.pairs.slice(2), ...m.data.pairs.slice(0, 2)];
    const ans = Object.fromEntries(m.data.pairs.map((p, i) => [i, String.fromCharCode(65 + right.indexOf(p))]));
    expect(scoreDocument(doc([m]), answer(m, ans)).perBlock[m.id].every((x) => x.ok)).toBe(true);
    // now: the question's number in front of each lettered answer
    const nums = Object.fromEntries(right.map((p, k) => [`r${k}`, String(m.data.pairs.indexOf(p) + 1)]));
    expect(scoreDocument(doc([m]), answer(m, nums)).perBlock[m.id].every((x) => x.ok)).toBe(true);
    expect(scoreDocument(doc([m]), answer(m, { ...nums, r0: nums.r1 })).perBlock[m.id].some((x) => !x.ok)).toBe(true);

    const wo = createBlock('wordorder');
    expect(scoreDocument(doc([wo]), answer(wo, { 0: 'ma ärkan tavaliselt kell seitse', 1: 'õhtul ma vaatan filmi.' })).perBlock[wo.id].every((x) => x.ok)).toBe(true);

    const t = createBlock('table');
    expect(scoreDocument(doc([t]), answer(t, { '0.1': 'maja', '0.2': 'maja', '1.1': 'kooli', '1.2': 'kooli' })).perBlock[t.id].every((x) => x.ok)).toBe(true);
    // answers inside a cell's text are gaps of their own
    const ti = { ...createBlock('table'), data: { headers: 'a, b', rows: 'pink | siin ei [viibita/peatuta] ja [magata]' } };
    const inline = scoreDocument(doc([ti]), answer(ti, { '0.1.0': 'peatuta', '0.1.1': 'magada' })).perBlock[ti.id];
    expect(inline.map((x) => [x.key, x.ok])).toEqual([['0.1.0', true], ['0.1.1', false]]);

    const c = createBlock('categorize');
    // alphabetical word order: lähen magama(1), söön hommikusööki(0), vaatan filmi(1), ärkan(0)
    expect(scoreDocument(doc([c]), answer(c, { w0: '1', w1: '0', w2: '1', w3: '0' })).perBlock[c.id].every((x) => x.ok)).toBe(true);

    const d = createBlock('dialogue');
    expect(scoreDocument(doc([d]), answer(d, { '0.0': 'ärkad', '1.0': 'tavaliselt' })).perBlock[d.id].every((x) => x.ok)).toBe(true);
  });

  it('clock accepts digits and Estonian words', () => {
    expect(clockAccept('07:00')).toEqual(expect.arrayContaining(['7.00', 'seitse', 'kell on seitse']));
    expect(clockAccept('06:30')).toEqual(expect.arrayContaining(['pool seitse']));
    const b = createBlock('clock');
    const r = scoreDocument(doc([b]), answer(b, { 0: 'Kell on seitse', 1: 'pool üheksa', 2: '12.00' })).perBlock[b.id];
    expect(r.map((x) => x.ok)).toEqual([true, true, true]);
  });

  it('aggregates results per lesson goal', () => {
    const s = seedDocument();
    const clock = s.blocks.find((b) => b.type === 'clock');
    const res = scoreDocument(s, answer(clock, { 0: 'seitse' }));
    expect(res.perGoal.g_time).toEqual({ ok: 1, total: 6 });
  });
});

describe('legacy worksheetData adapter', () => {
  it('converts every v1 block type into renderable v2 blocks', () => {
    const v1 = {
      meta: { title: 'Vana leht', level: 'B1', topic: 'Pere' },
      blocks: [
        { type: 'text', content: 'Tere' },
        { type: 'fill', text: 'Ma [elan] Tallinnas.' },
        { type: 'choice', questions: [{ q: 'Kes?', opts: ['ema', 'isa'], correct: 1 }] },
        { type: 'reading', passage: 'Lugu', questions: [{ q: 'Mis?', opts: ['a', 'b'], correct: 0 }] },
        { type: 'true_false', statements: [{ text: 'Jah', correct: true }] },
        { type: 'multi_select', questions: [{ q: 'Vali', opts: ['a', 'b', 'c'], correct: [0, 2] }] },
        { type: 'match', pairs: [{ l: 'ema', r: 'mother' }] },
        { type: 'connect', pairs: [{ l: 'isa', r: 'father' }] },
        { type: 'dialogue', lines: [{ speaker: 'Mari', text: 'Tere!' }, { speaker: 'Jaan', text: 'Tere [Mari]!' }] },
        { type: 'writing', task: 'Kirjuta perest.', lines: 5 },
        { type: 'order', sentence: 'Ma elan Tallinnas' },
        { type: 'table', headers: ['a', 'b'], rows: 2, cellData: { '0,0': 'x' } },
        { type: 'dictation', audioUrl: 'https://x/a.mp3', sentences: [{ text: 'Tere hommikust' }] },
        { type: 'voice_recording', prompt: 'Räägi' },
        { type: 'mystery' },
      ],
    };
    const d = convertLegacyWorksheet(v1);
    expect(d.meta).toMatchObject({ title: 'Vana leht', level: 'B1', module: 'Pere' });
    expect(d.blocks.every((b) => BLOCKS[b.type])).toBe(true);
    expect(d.blocks.find((b) => b.type === 'choice').data.questions[0].options).toBe('ema\n*isa');
    expect(d.blocks.find((b) => b.type === 'dialogue').data).toMatchObject({ speakerA: 'Mari', speakerB: 'Jaan' });
    const { container } = render(<Sheet doc={d} mode="print" />);
    expect(container.querySelectorAll('.ws-page .ws-card').length).toBe(d.blocks.length);
  });
});

describe('categorize interaction', () => {
  it('puts a word into a group and takes it back on click', async () => {
    const { render, fireEvent, screen } = await import('@testing-library/react');
    const { BLOCKS } = await import('./registry.js');
    const answers = {};
    const ctx = { interactive: true, focus: {}, get: (k) => answers[k], set: (k, v) => { answers[k] = v; }, state: () => '', setFocus: (id, v) => { ctx.focus[id] = v; } };
    const View = BLOCKS.categorize.View;
    const data = { groups: [{ name: 'Välimus', words: 'pikk' }, { name: 'Iseloom', words: 'rahulik' }] };
    const { rerender } = render(<View data={data} ctx={ctx} id="c" />);
    fireEvent.click(screen.getByText('pikk'));
    rerender(<View data={data} ctx={{ ...ctx }} id="c" />);
    fireEvent.click(screen.getByText('Iseloom'));
    expect(answers.w0).toBe('1');
    rerender(<View data={data} ctx={{ ...ctx }} id="c" />);
    const placed = screen.getAllByText('pikk').find((el) => el.classList.contains('ws-cat-item'));
    fireEvent.click(placed);
    expect(answers.w0).toBe('');
  });
});

describe('sentence answers', () => {
  it('a corrected or transformed sentence keeps its commas; variants are separated by |', () => {
    const fix = { ...createBlock('errorfix'), data: { title: 'T', rows: [{ wrong: 'Valime rong, sest see on kiire.', answer: 'Valime rongi, sest see on kiire.' }, { wrong: 'Ma lähen koolis.', answer: 'Ma lähen kooli. | Lähen kooli.; Lähen ma kooli.' }] } };
    const tr = { ...createBlock('transformation'), data: { title: 'T', rows: [{ from: 'Sajab.', prompt: 'Lisa põhjus.', answer: 'Me jääme koju, sest sajab.' }] } };
    const d = doc([fix, tr]);
    const ans = { ...answer(fix, { 0: 'valime rongi, sest see on kiire', 1: 'Lähen ma kooli' }), ...answer(tr, { 0: 'Me jääme koju, sest sajab.' }) };
    const { perBlock } = scoreDocument(d, ans);
    expect(perBlock[fix.id].map((i) => i.ok)).toEqual([true, true]);
    expect(perBlock[tr.id].map((i) => i.ok)).toEqual([true]);
    // a fragment before the comma is not a right answer
    expect(scoreDocument(d, answer(fix, { 0: 'Valime rongi' })).perBlock[fix.id][0].ok).toBe(false);
  });

  it('keeps the audio player on a checked sheet (the student listens again while looking at the marks)', () => {
    const doc = seedDocument();
    const listening = { ...createBlock('listening'), id: 'l1' };
    listening.data = { ...listening.data, audio: { src: '/audio/x/l1.mp3', name: 'l1.mp3', seconds: 60 } };
    doc.blocks = [listening];
    const review = render(<Sheet doc={doc} mode="review" answers={{}} results={{}} />);
    expect(review.container.querySelector('audio[src="/audio/x/l1.mp3"]')).not.toBeNull();
    review.unmount();
    const print = render(<Sheet doc={doc} mode="print" />);
    expect(print.container.querySelector('audio')).toBeNull();
    expect(print.container.textContent).toContain('õpetaja mängib salvestuse');
  });
});


describe('speaking tip', () => {
  it('shows a tip of several lines with separators, not glued together (owner 2026-10-22)', () => {
    const block = { ...createBlock('speaking'), id: 'say1' };
    block.data = { ...block.data, tipTitle: 'Kasuta:', tipText: 'uudise eesmärk on\nseevastu\ntoon muutub' };
    const { container } = render(<Sheet doc={{ schema: 'keelesepp.worksheet/2', meta: { title: 'T' }, blocks: [block] }} mode="print" />);
    expect(container.querySelector('.ws-tip').textContent).toContain('uudise eesmärk on · seevastu · toon muutub');
  });
});

// b1v7 module 6 (2026-12-19): a price list as a table of text only is marked static, so a wide screen column keeps the
// grid (sheetFlow.css); a table with a cell to fill is not
describe('table: static', () => {
  const doc = (rows) => ({ schema: 'keelesepp.worksheet/2', id: 'd', meta: { title: 'T' }, blocks: [{ id: 't', type: 'table', width: 'full', tone: 'blue', data: { title: 'Hinnad', headers: 'Toode, Hind', rows } }] });
  it('only text cells → is-static', () => {
    const { container, unmount } = render(<Sheet doc={doc('Mantel | 80 €\nSall | 12 €')} mode="interactive" answers={{}} />);
    expect(container.querySelector('.ws-page .ws-table.is-static')).not.toBeNull();
    unmount();
    const filled = render(<Sheet doc={doc('Mantel | [80]\nSall | 12 €')} mode="interactive" answers={{}} />);
    expect(filled.container.querySelector('.ws-page .ws-table')).not.toBeNull();
    expect(filled.container.querySelector('.ws-page .ws-table.is-static')).toBeNull();
  });
});
