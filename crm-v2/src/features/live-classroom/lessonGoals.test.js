import { lessonGoalRows } from './lessonGoals.js';

// „Tunni eesmärgid” in the teacher's panel (owner OK on the mockup 2026-12-20): goal → progress of the sheet's answers
const doc = {
  schema: 'keelesepp.worksheet/2', id: 'd',
  meta: { title: 'Proov', level: 'B1', goals: { g1: 'Palun ja küsin tingiva kõneviisiga', g2: 'Teeninduse sõnad' } },
  blocks: [{ id: 'b1', type: 'gaps', goal: 'g1', data: { title: 'Täienda.', sentences: 'Ma [saaksin] tulla.\nKas te [saaksite] aidata?' } }],
};

describe('lessonGoalRows', () => {
  it('one row per goal: right / scored for a goal with tasks, „—” for a goal without evidence yet', () => {
    const rows = lessonGoalRows(doc, { 'b1:0': 'saaksin' });
    expect(rows.map((row) => row.label)).toEqual(['Palun ja küsin tingiva kõneviisiga', 'Teeninduse sõnad']);
    expect(rows[1].value).toBe('—');
    expect(rows[0].value).toMatch(/^\d+\/\d+$/);
  });
  it('a sheet without goals gives no rows', () => {
    expect(lessonGoalRows({ ...doc, meta: { ...doc.meta, goals: {} } }, {})).toEqual([]);
  });
});
