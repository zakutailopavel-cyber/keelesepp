// Made-up demo data for tests and the lab (essay-lab.html) — the mockup's four essays. No real learner.
const scores = (sisu, oigekiri, sonavara, ulesehitus) => ({ sisu, oigekiri, sonavara, ulesehitus });
export const DEMO_STUDENT = { id: 'demo-ek9', name: 'Õpilane A', subject: 'Emakeel', level: '9. klass', teacherUid: 't1' };
export const DEMO_LESSONS = [
  { id: 'l1', date: '2026-09-09', topic: 'Miks inimesed rändavad?', status: 'Toimunud' },
  { id: 'l2', date: '2026-10-21', topic: 'Proovikirjand', status: 'Toimunud' },
  { id: 'l3', date: '2026-11-15', topic: 'Minu lemmikkoht', status: 'Toimunud' },
  { id: 'l4', date: '2026-12-16', topic: 'Kas internet aitab mul õppida?', status: 'Toimunud' },
];
export const DEMO_RESULTS = [
  { id: 'e1', studentId: 'demo-ek9', lessonId: 'l1', date: '2026-09-09', title: 'Miks inimesed rändavad?', words: 168, errors: 27, scores: scores(5, 1, 2, 2), total: 10, grade: '9', note: '', released: true },
  { id: 'e2', studentId: 'demo-ek9', lessonId: 'l2', date: '2026-10-21', title: 'Proovikirjand', words: 190, errors: 24, scores: scores(5, 1, 2, 2), total: 10, grade: '9', note: '', released: true },
  { id: 'e3', studentId: 'demo-ek9', lessonId: 'l3', date: '2026-11-15', title: 'Minu lemmikkoht', words: 205, errors: 14, scores: scores(10, 1, 3, 2), total: 16, grade: '9', note: '', released: true },
  { id: 'e4', studentId: 'demo-ek9', lessonId: 'l4', date: '2026-12-16', title: 'Kas internet aitab mul õppida?', words: 214, errors: 11, scores: scores(10, 3, 3, 2), total: 18, grade: '9',
    note: 'Vigu on poole vähem kui septembris. Järgmine samm: mõtted lahti kirjutada näidetega ja kirjutada ajaga 90 minutiga.', released: false,
    goals: [{ state: 'mastered', text: 'Kirjutab vähemalt 200 sõna' }, { state: 'practise', text: 'Iga mõte: väide → selgitus → näide' },
      { state: 'practise', text: 'Eri lausetüübid (kuigi, sest, seega)' }, { state: 'again', text: 'Kirjavahemärgid põimlauses' }] },
];
export const DEMO_OBSERVATIONS = [
  { id: 'o1', skill: 'kirjutamine', ruleTitle: 'Kirjutab vähemalt 200 sõna', status: 'mastered', goal: false, checks: [] },
  { id: 'o2', skill: 'kirjutamine', ruleTitle: 'Iga mõte: väide → selgitus → näide', status: 'open', goal: true, help: 'hint', checks: [] },
  { id: 'o3', skill: 'grammatika', ruleTitle: 'Eri lausetüübid (kuigi, sest, seega)', status: 'open', goal: true, checks: [{ result: 'self' }] },
  { id: 'o4', skill: 'grammatika', ruleTitle: 'Kirjavahemärgid põimlauses', status: 'open', goal: true, help: 'wrong', checks: [] },
];
