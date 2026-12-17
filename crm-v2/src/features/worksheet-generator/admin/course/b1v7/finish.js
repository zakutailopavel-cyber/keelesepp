// Sheet-level rules that hold in every V7 lesson (independent review by screenshots, 2026-12-17). Applied once after
// LESSONS is built, so a lesson author cannot forget them. Lesson 001 was reviewed and published before these rules
// and keeps its layout until it is reviewed again.
const SKIP = new Set(['b1v7-001']);
const ANSWERS = 'iseseisvaks õppimiseks ja kontrolliks';
const NEWS_ROW = { name: 'Uus info', d0: 'Ma ei arvestanud uudisega.', d1: 'Märkasin uudist, aga plaan jäi samaks.', d2: 'Muutsin või kinnitasin otsust uudise järgi ja põhjendasin seda arvuga.' };

export function finishV7(LESSONS) {
  for (const [id, lesson] of Object.entries(LESSONS)) {
    const all = ['discover', 'practice', 'transfer'].flatMap((p) => lesson[p] || []);
    // on paper there is no „Abi 1/3” button: help prints its steps under the task
    all.forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
    if (SKIP.has(id)) continue;
    const n = id.slice(-3);
    // the answers of the home sheet go last, under a line the learner reads only after the lesson
    const transfer = lesson.transfer || [];
    const answers = transfer.filter((b) => String(b.data?.title || '').includes(ANSWERS));
    if (answers.length) {
      lesson.transfer = [...transfer.filter((b) => !answers.includes(b)), ...answers.map((b) => ({ ...b, data: { ...b.data, title: 'Vastused — loe alles pärast tundi (iseseisvaks õppimiseks ja kontrolliks).' } }))];
    }
    // the self-check never names the news before it comes
    all.filter((b) => b.type === 'criteria').forEach((b) => {
      b.data = { ...b.data, rows: (b.data.rows || []).map((r) => (r.name === 'Uus info' ? { ...r, ...NEWS_ROW } : r)) };
    });
    // the carry strip is the last thing written before the self-check
    const practice = lesson.practice || [];
    const carry = practice.find((b) => b.id === `${n}_p_carry`);
    const crit = practice.findIndex((b) => b.type === 'criteria');
    if (carry && crit > -1) {
      const rest = practice.filter((b) => b !== carry);
      rest.splice(rest.findIndex((b) => b.type === 'criteria'), 0, carry);
      lesson.practice = rest;
    }
    // writing fields: at least two lines each
    all.forEach((b) => { if (b.type === 'planning' && Number(b.data.lines || 1) < 2) b.data = { ...b.data, lines: 2 }; });
    // „Meenuta”: answer from memory, then a separate field for what the comparison changed
    const recall = (lesson.discover || []).find((b) => b.type === 'planning' && /peast/.test(b.data.instruction || ''));
    if (recall && !String(recall.data.prompts).includes('Pärast võrdlust')) {
      const prompts = Array.isArray(recall.data.prompts) ? [...recall.data.prompts, 'Pärast võrdlust: mida parandasin või lisasin?'] : `${recall.data.prompts}\nPärast võrdlust: mida parandasin või lisasin?`;
      recall.data = { ...recall.data, prompts };
    }
    // „Kuula ja leia” gets a place for what was heard
    all.forEach((b) => { if (b.type === 'chat' && b.data.listenFor && !b.data.replyPrompt) b.data = { ...b.data, noteField: true }; });
  }
  return LESSONS;
}
