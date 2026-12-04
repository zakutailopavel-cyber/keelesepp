import { render } from '@testing-library/react';
import { createBlock } from './registry.js';
import Sheet from './Sheet.jsx';
import { sampleDocument } from './sample.js';
import { blockPoints, pointsSummary, pointsTotal } from './points.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const doc = (blocks) => ({ ...sampleDocument(), blocks });

describe('kontrolltöö points', () => {
  const tf = { ...createBlock('truefalse'), points: 10 };
  const write = { ...createBlock('writing'), points: 20 };
  const plain = createBlock('gaps');

  it('adds up the tasks that carry points', () => {
    expect(blockPoints({ points: '7.3' })).toBe(7.5);
    expect(blockPoints({ points: -1 })).toBe(0);
    expect(pointsTotal(doc([tf, write, plain]))).toBe(30);
    expect(pointsSummary(doc([plain]), {})).toBeNull();
  });

  it('a scored task earns its share; an open one waits for the teacher', () => {
    const n = tf.data.statements.length;
    const answers = Object.fromEntries(tf.data.statements.map((s, i) => [`${tf.id}:${i}`, i === 0 ? s.answer : 'x']));
    const sum = pointsSummary(doc([tf, write]), answers);
    expect(sum.perBlock[tf.id]).toEqual({ max: 10, got: Math.round((10 / n) * 2) / 2 });
    expect(sum.perBlock[write.id]).toEqual({ max: 20, got: null });
    expect(sum.open).toBe(20);
    expect(sum.max).toBe(30);
  });

  it('the sheet shows „__ / N p” on tasks and the total in the title; review fills them', () => {
    const print = render(<Sheet doc={doc([tf, write, plain])} mode="print" />).container.querySelector('.ws-root > .ws-page');
    expect([...print.querySelectorAll('.ws-points')].map((x) => x.textContent)).toEqual(['___ / 10 p', '___ / 20 p']);
    expect(print.querySelector('.ws-when-points').textContent).toBe('Kokku ____ / 30 p');
    const answers = Object.fromEntries(tf.data.statements.map((s, i) => [`${tf.id}:${i}`, s.answer]));
    const review = render(<Sheet doc={doc([tf, write])} mode="review" answers={answers} />).container.querySelector('.ws-root > .ws-page');
    expect(review.querySelector('.ws-points').textContent).toBe('10 / 10 p');
    expect(review.querySelector('.ws-when-points').textContent).toBe('Kokku 10 + ? / 30 p');
  });
});
