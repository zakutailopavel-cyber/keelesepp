// Building blocks of the course „Õpetaja pedagoogika” (course key `ped`, owner 2026-12-20, docs/PEDAGOOGIKA_KURSUS.md):
// a university-level (MA) course in Estonian for a teacher of Estonian as a second language. Every lesson has three sheets:
//   discover „1 Teooria”   — the lecture in sections (text blocks), the key terms ET (EN), a scheme, the literature list
//   practice „2 Harjutused” — 8–10 scored tasks with a key (understanding, analysis of real lesson fragments and learner
//                            language, choosing a method, diagnosing an error)
//   transfer „3 Praktika”  — a task for one or two weeks of one's own teaching, a reflection by criteria, a rubric and
//                            the self-check
// Only existing engine blocks (blocks.js B) are used; nothing of the engine, CSS or rules changes for this course.
import { B } from '../blocks.js';

// the four sub-goals every lesson of the course trains (the evidence per goal in the learner's profile)
export const PED_GOALS = {
  g_teooria: 'Mõistab ja selgitab teooria põhimõisteid ning nende allikaid.',
  g_analyys: 'Analüüsib tunnikatkeid ja õppijate keelekasutust teooria abil.',
  g_otsus: 'Valib ja põhjendab sobiva metoodilise lahenduse.',
  g_praktika: 'Rakendab õpitut oma tundides ja reflekteerib tulemuse üle.',
};

export const PED_PHASES = {
  discover: { label: '1 Teooria', slot: 1, subtitle: 'Loe loeng läbi, märgi põhimõisted ja seosed oma tööga.' },
  practice: { label: '2 Harjutused', slot: 2, subtitle: 'Kontrolli teooria mõistmist ja analüüsi päris tunniolukordi.' },
  transfer: { label: '3 Praktika', slot: 3, subtitle: 'Rakenda õpitut oma tundides ja analüüsi tulemust.' },
};

// a section of the lecture: paragraphs (an empty line between them on the sheet)
export const lecture = (id, heading, paragraphs) => B.text(id, heading, paragraphs.join('\n\n'));
// the lesson's aim and learning outcomes at the top of the lecture
export const outcomes = (id, lines) => box(id, 'Tunni eesmärk ja õpiväljundid', lines, '');
// key terms: [eesti termin, English term, explanation] → „**termin** (*term*) — selgitus”; the grammar-scheme lookup of
// the notice block is switched off (schemeOff): a pedagogy term is no grammar rule
export const terms = (id, rows, title = 'Põhimõisted') => {
  const b = B.notice(id, title, rows.map(([et, en, text]) => `**${et}**${en ? ` (*${en}*)` : ''} — ${text}`), 'full', 'g_teooria');
  return { ...b, data: { ...b.data, schemeOff: true } };
};
// a box of lines (one line = one row on the sheet; a tip block would run them into one paragraph), not a task
function box(id, title, lines, goal) {
  const b = B.notice(id, title, lines, 'full', goal);
  return { ...b, data: { ...b.data, schemeOff: true } };
}
// a summary box inside the lecture
export const keyBox = (id, title, lines) => box(id, title, lines, 'g_teooria');
// a table of text to read and compare (no gaps): rows ['a | b | c', …]
export const readTable = (id, title, headers, rows) => B.table(id, title, 'Loe tabelit ja võrdle.', headers, rows, 'g_teooria');
// the literature list: every source real and checkable (docs/PEDAGOOGIKA_KURSUS.md §5)
export const literature = (id, lines) => box(id, 'Kirjandus', lines, '');

// scored tasks with the course's goals
export const choice = (id, title, instruction, questions, goal = 'g_teooria') => B.choice(id, title, instruction, questions, 'full', goal);
export const truefalse = (id, title, instruction, statements, goal = 'g_teooria') => B.truefalse(id, title, instruction, statements, 'full', goal);
export const match = (id, title, instruction, pairs, goal = 'g_teooria') => B.match(id, title, instruction, pairs, 'full', goal);
export const sort = (id, title, instruction, groups, goal = 'g_analyys') => B.categorize(id, title, instruction, groups, 'full', goal);
export const gaps = (id, title, instruction, sentences, bank, goal = 'g_teooria') => B.gaps(id, title, instruction, sentences, bank, 'full', goal);
export const cloze = (id, title, instruction, passageTitle, passage, goal = 'g_analyys') => B.cloze(id, title, instruction, passageTitle, passage, goal);
export const scheme = (id, kind, data, goal = 'g_teooria') => B.diagram(id, kind, data, 'full', goal);

// the practice part of the course: a protocol to fill in during the weeks of practice, a reflection, the criteria
export const protocol = (id, title, instruction, prompts, lines = 4) => ({ ...B.planning(id, title, instruction, prompts, lines), goal: 'g_praktika' });
export const reflection = (id, title, instruction, [minSent, maxSent], keywords = [], minKeywords = 0) => B.writing(id, title, instruction, [minSent, maxSent], keywords, minKeywords, 'g_praktika');
export const criteria = (id, title, items) => B.rubric(id, title, 'Märgi, mis sinu töös on olemas. Puuduv punkt näitab, mida täiendada.', items);
export const task = (id, title, lines) => box(id, title, lines, 'g_praktika');
export const selfCheck = (id, items) => B.selfcheck(id, items, 'Tubli töö!', 'Kas ma oskan?');
