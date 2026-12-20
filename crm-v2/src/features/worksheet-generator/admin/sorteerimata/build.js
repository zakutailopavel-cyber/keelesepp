// „Sorteerimata” (owner 2026-12-20): lessons and materials the owner asks for outside the courses — a test for one group,
// a role play, a mind map — go to Õppevara → Eesti keel → level „Sorteerimata”; the owner sorts them later by hand.
// docs/SORTEERIMATA.md: how to add one in five minutes and how it is published (create-only records + sheets).
//
// A material is one file in this folder (registered in index.js) that exports
//   {
//     id: 'srt-<slug>',               // the curriculumLessons/{id} document; never change it once published
//     title: 'Nimi · TASE · teema',   // the level goes into the title (the Õppevara level is „Sorteerimata”)
//     level: 'B1',                    // the learner's level: on the sheet's header and in the record's levelStage
//     added: '2026-12-20',
//     description, goal, minutes, lessonTypeLabel,
//     goals: { g_xxx: 'what the learner can do' },   // the sub-goals the tasks name (block.goal)
//     sheets: {                        // one to three sheets: discover (slot 1) · practice (2) · transfer (3)
//       discover: { label: '1 Kontrolltöö', title, subtitle, blocks: [...], teacherPage? },
//     },
//   }
// The blocks are the ordinary Worksheet Studio blocks (course/blocks.js B and the helpers below), so the sheet can be
// edited in the constructor like any other. Right answers live in the blocks' own answer fields ([vastus], *option,
// rows[].answer); notes for the teacher in data.teacher / data.explain and meta.teacherPage — the learner's copy
// (engine/learnerSheet.js) never carries them. A sheet for the teacher only (theory, a game plan) says so in its label.
import { B } from '../course/blocks.js';

export const SORTEERIMATA_LEVEL = 'Sorteerimata';
export const SORTEERIMATA_PREFIX = 'srt-';
export const SORTEERIMATA_PHASES = { discover: 1, practice: 2, transfer: 3 };

// ---- block helpers (no grammar scheme next to a box: these boxes are the owner's own text, not a catalogue rule)
const noScheme = (b) => ({ ...b, data: { ...b.data, schemeOff: true } });
// a box of lines (one line = one row on the sheet); a title that starts „Õpetajale” gets the teacher's blue edge
export const box = (id, title, lines, width = 'full') => noScheme(B.notice(id, title, lines, width, ''));
// a heading with a paragraph (or none)
export const heading = (id, title, text = '') => B.text(id, title, text);
// a new printed page starts with this block (a new paper page of the source: theory part 2, role cards)
export const newPage = (block) => ({ ...block, pageBreakBefore: true });
// a table to read (no gaps): headers 'a, b, c' (commas), rows ['x | y | z', …]; an empty cell would be an answer field,
// so every cell has text
export const readTable = (id, title, headers, rows, instruction = '') => {
  const empty = rows.find((row) => row.split('|').some((cell) => !cell.trim()));
  if (empty) throw new Error(`${id}: tabeli lahter on tühi (${empty})`);
  return { ...B.table(id, title, instruction, headers, rows, ''), ungraded: true };
};
// the teacher's note in the answer key („Õpetaja võti”), never on the learner's sheet
export const note = (block, text) => ({ ...block, data: { ...block.data, teacher: Array.isArray(text) ? text.join('\n') : text } });
// points of a test task: „__ / N p” on the task, „Kokku __ / total p” in the title (engine/points.js)
export const points = (block, n) => ({ ...block, points: n });
// options shown in the order written (a test copies the paper: the forms in their natural order)
export const keepOrder = (block, cols = 0) => ({ ...block, opts: { ...(block.opts || {}), keepOrder: true, ...(cols ? { cols } : {}) } });
// open sentences to finish: the start in bold, a line to write on, no automatic key (the teacher judges)
export const finish = (id, title, instruction, starts, goal = 'g_use') => ({
  id, type: 'transformation', width: 'full', span: 12, tone: 'blue', goal,
  data: { title, instruction, rows: starts.map((from) => ({ from, prompt: '', answer: '' })) },
});

// ---- the sheet
export function sorteerimataSheet(lesson, phase) {
  const sheet = lesson.sheets?.[phase];
  if (!sheet) throw new Error(`${lesson.id}: lehte ${phase} ei ole.`);
  return {
    schema: 'keelesepp.worksheet/2',
    id: `ws_${lesson.id}_${phase}`,
    meta: {
      title: sheet.title || lesson.title,
      subtitle: sheet.subtitle || '',
      level: lesson.level,
      phase,
      displayLabel: sheet.label,
      goals: lesson.goals || {},
      ...(lesson.goal ? { canDo: lesson.goal } : {}),
      // one-off material: the course's sheet-length and lesson-shape norms do not apply
      shortSheet: true,
      sorteerimata: true,
      ...(sheet.teacherPage ? { teacherPage: sheet.teacherPage } : {}),
      badge: `KeeleSepp · ${lesson.level}`,
      slogan: 'Rohkem kui lihtsalt keel!',
      footer: { tagline: 'Targem suhtlus. Suurem maailm.', url: 'www.epkoolitus.ee' },
    },
    blocks: sheet.blocks,
  };
}

// every sheet as the publish script reads it: { lessonId, phase, slot, label, doc }
export const sorteerimataSheets = (lessons) => lessons.flatMap((lesson) => Object.keys(SORTEERIMATA_PHASES)
  .filter((phase) => lesson.sheets?.[phase])
  .map((phase) => ({ lessonId: lesson.id, phase, slot: SORTEERIMATA_PHASES[phase], label: lesson.sheets[phase].label, doc: sorteerimataSheet(lesson, phase) })));

// the Õppevara records (curriculumLessons/{id}); created once, never overwritten (the owner moves them later)
export const sorteerimataRecords = (lessons) => lessons.map((lesson, i) => ({
  id: lesson.id,
  type: 'lesson',
  title: lesson.title,
  description: lesson.description,
  subject: 'Eesti keel',
  level: SORTEERIMATA_LEVEL,
  levelStage: lesson.level,
  order: i + 1,
  lessonTypeLabel: lesson.lessonTypeLabel || 'Materjal',
  languageFocus: lesson.goal || '',
  goal: lesson.goal || '',
  contactMinutes: lesson.minutes || 45,
  sorteerimataAdded: lesson.added,
  tags: ['sorteerimata'],
}));
