// Sheet-level rules that hold in every V7 lesson (independent review by screenshots, 2026-12-17). Applied once after
// LESSONS is built, so a lesson author cannot forget them. Lesson 001 was reviewed and published before these rules
// and keeps its layout until it is reviewed again.
const SKIP = new Set(['b1v7-001']);
const ANSWERS = 'iseseisvaks õppimiseks ja kontrolliks';
// lessons whose own „Uus info” row named the news or its answer: generic 0/1, a lesson-specific 2
const NEWS_D2 = {
  '003': 'Pakkusin omaniku vastuse põhjal lahenduse ja põhjendasin seda.',
  '004': 'Arvutasin jäägi uuesti ja põhjendasin summadega, miks muutsin plaani või jätsin selle samaks.',
  '005': 'Arvutasin uue töötasu ja põhjendasin oma otsust.',
  '007': 'Vastasin toakaaslasele, põhjendasin oma soovitust ja ütlesin, kellelt nõu küsida.',
  '008': 'Selgitasin, millal ja kellele teatasin ning kuidas see tasu mõjutas.',
  '010': 'Pidasin kinni uuest ajapiirist ja kasutasin küsitluse andmeid juhise järgi.',
  '011': 'Selgitasin, miks esialgne tarneviis ikka sobib või miks valisin teise.',
  '013': 'Võrdlesin firma pakkumist reegliga ja põhjendasin oma nõuet dokumentidega.',
};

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
      lesson.transfer = [...transfer.filter((b) => !answers.includes(b)), ...answers.map((b) => ({ ...b, pageBreakBefore: true, data: { ...b.data, title: 'Vastused — loe alles pärast tundi (iseseisvaks õppimiseks ja kontrolliks).' } }))];
    }
    // the self-check never names the news before it comes
    all.filter((b) => b.type === 'criteria').forEach((b) => {
      if (!NEWS_D2[n]) return;
      const row = { d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: NEWS_D2[n] };
      const fix = (rows) => rows.map((r) => (r.name === 'Uus info' ? { ...r, ...row } : r));
      // the rows live under `criteria` (module helpers) or `rows`
      for (const key of ['criteria', 'rows']) if (Array.isArray(b.data?.[key])) b.data = { ...b.data, [key]: fix(b.data[key]) };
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
