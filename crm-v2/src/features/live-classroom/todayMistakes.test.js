import { todayMistakes } from './todayMistakes.js';

const sampleDocument = () => ({ meta: {}, blocks: [
  { id: 't', type: 'text', data: { text: 'Loe.' } },
  { id: 'g', type: 'gaps', data: { title: 'Lüngad', sentences: 'Ma ärkan [hommikul].\nMa söön [lõunat].' } },
] });

describe('todayMistakes („Õpilase vead täna”)', () => {
  it("lists the tasks with wrong answers and the teacher's „Viga” marks with the correction", () => {
    const sheet = { id: 'a1', title: 'Tööleht: Minevik', worksheetDoc: sampleDocument(), answers: { 'g:0.0': 'öösel', 'g:1.0': 'lõunat' },
      annotations: [{ id: 'm1', color: 'error', selectedText: 'ma olen läinud', parandus: 'ma läksin', selgitus: 'lihtminevik' }, { id: 'm2', color: 'note', selectedText: 'hea' }] };
    const result = todayMistakes([sheet]);
    expect(result.marks).toEqual([expect.objectContaining({ sheet: 'Minevik', said: 'ma olen läinud', corrected: 'ma läksin', why: 'lihtminevik' })]);
    expect(result.tasks).toEqual([expect.objectContaining({ sheet: 'Minevik', wrong: 1 })]);
    expect(result.count).toBe(2);
  });
  it('nothing wrong yet — nothing listed', () => {
    expect(todayMistakes([{ id: 'a', worksheetDoc: sampleDocument(), answers: {} }, { id: 'b' }]).count).toBe(0);
  });
});
