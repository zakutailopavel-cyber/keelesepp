import { V7_WORDS_PER_LINE, withHandwritingLines } from './courseSheet.js';
import { B } from './blocks.js';

// b1v7 module 5 request (2026-12-19): W2a 90–110 words got 13 lines from B.examWriting (a line for 9 words); a V7 sheet
// gets a line for about 6 handwritten words (PLAYBOOK step 9: 16–20 lines), other courses keep their sheets
describe('handwriting lines of V7 writing tasks', () => {
  const w2a = B.examWriting('w', 'Kirjuta jutt.', 'Kirjuta 90–110 sõna.', 'jutt', { words: [90, 110] });
  it('a V7 course: 110 words → 19 lines; a module that set more lines keeps them', () => {
    expect(w2a.data.lines).toBe(13);
    expect(withHandwritingLines([w2a], 'b1v7')[0].data.lines).toBe(Math.ceil(110 / V7_WORDS_PER_LINE));
    expect(withHandwritingLines([w2a], 'b2v7')[0].data.lines).toBe(19);
    const more = { ...w2a, data: { ...w2a.data, lines: 22 } };
    expect(withHandwritingLines([more], 'b1v7')[0]).toBe(more);
  });
  it('other courses and other blocks are unchanged', () => {
    expect(withHandwritingLines([w2a], 'b1')[0]).toBe(w2a);
    const text = { id: 't', type: 'text', data: { maxWords: 100 } };
    expect(withHandwritingLines([text], 'b1v7')[0]).toBe(text);
  });
});
