// The teacher's sheet of a Sunday lesson (owner 2026-11-29: „план учителя не на листах детей — отдельный лист учителя:
// подробный ход урока, что говорить по-эстонски с переводом, ссылки лист / страница / задание”). The pupils' sheets
// carry no plan any more; the plan travels as meta.teacherPage of every sheet of the lesson (courseSheet.js, staff only,
// „Õpetaja leht” next to the sheet, never printed with the pupils' sheet) and is printed on its own with
// tools/kids-print/teacher-sheet.mjs.
//
// Two sources:
//   lesson.run — the detailed run written for a lesson (preferred):
//     { hook, prepare: [..], part1: [step], snack: [[et, ru]], part2: [step], after: [..] }
//     step = { min, name, where: 'Leht 1 · lk 1 · ülesanne 2', do: 'what happens (Russian)', say: [[et, ru], …] }
//   otherwise the steps of plans.js (youngParts / clubParts) with their full CRM text.
// Every part adds up to 45 minutes (kids.test.js).

export const PART = 45;

const range = (steps) => {
  let t = 0;
  return steps.map((step) => {
    const from = t;
    t += step.min;
    return { ...step, from, to: t };
  });
};
// a phrase with its translation; a line without a translation is an instruction (Russian) and stays as it is
export const phrase = ([et, ru]) => (ru ? `«${et}» (${ru})` : et);
const sayText = (say) => (say?.length ? ` Говорим: ${say.map(phrase).join('; ')}.` : '');
const line = (step) => `${step.from}–${step.to}: ${step.name}${step.where ? ` [${step.where}]` : ''} — ${step.do}${sayText(step.say)}`;

// the steps of plans.js as run steps (no place on the sheet, no phrases: the CRM text only)
const fromPlan = (steps) => steps.map((s) => ({ min: s.min, name: s.name, where: '', do: s.detail || s.how || '', say: [] }));

// the run as data (the printed teacher sheet, the tests): both parts with from–to minutes
export function teacherRun(lesson, parts) {
  const run = lesson.run || null;
  return {
    detailed: Boolean(run),
    hook: run?.hook || '',
    prepare: run?.prepare || [],
    after: run?.after || [],
    // what the teacher says about the home part, when it differs from the parents' note on the sheets
    home: run?.home || '',
    snack: run?.snack || [],
    snackText: parts.snack || '',
    part1: range(run ? run.part1 : fromPlan(parts.part1)),
    part2: range(run ? run.part2 : fromPlan(parts.part2)),
  };
}

// meta.teacherPage (TeacherPagePanel.jsx): strings and lists of strings only (no nested arrays in a stored sheet)
export function teacherSheet(lesson, parts, { sheets = {} } = {}) {
  const run = lesson.run || null;
  const { part1, part2 } = teacherRun(lesson, parts);
  const snackLine = run?.snack?.length
    ? `Söögipaus 10–15 мин (только по-эстонски): ${run.snack.map(phrase).join('; ')}`
    : `Söögipaus 10–15 мин: ${parts.snack || ''}`;
  return {
    goal: lesson.can,
    ...(run?.hook ? { hook: run.hook } : {}),
    plan: [
      `1. osa · ${PART} min${sheets.part1 ? ` — ${sheets.part1}` : ''}`,
      ...part1.map(line),
      snackLine,
      `2. osa · ${PART} min${sheets.part2 ? ` — ${sheets.part2}` : ''}`,
      ...part2.map(line),
    ],
    ...(run?.prepare?.length ? { 'Enne tundi': run.prepare } : {}),
    ...(run?.after?.length ? { 'Pärast tundi': run.after } : {}),
  };
}

// minutes of a part (kids.test.js: 45 each)
export const partMinutes = (steps) => steps.reduce((n, s) => n + s.min, 0);
