// The teacher's exam-rubric points on a handed-in sheet (docs/EXAM_RESULT.md). Light on purpose: the Firestore service
// imports it, so it must not pull in the sheet engine. Staff only — never shown to the learner or a parent.
const isPoint = (value) => value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value));
const blocksOf = (doc) => (Array.isArray(doc?.blocks) ? doc.blocks : []);
export const hasRubric = (doc) => blocksOf(doc).some((block) => block.type === 'examrubric');

const taskLabel = (text) => String(text || '').trim().replace(/[.:]\s*$/, '');

// The writing tasks of a sheet: every `examrubric` block, named after the writing task above it.
// { tasks: [{ blockId, label, criteria, given, points, max, complete }], points, max, complete, scored }
export function rubricSummary(doc, rubricScores = {}, answers = {}) {
  const blocks = blocksOf(doc);
  const tasks = [];
  let lastTask = '';
  blocks.forEach((block) => {
    if (block.type === 'examwriting' || block.type === 'writing') lastTask = taskLabel(block.data?.title);
    if (block.type !== 'examrubric') return;
    const criteria = (block.data?.criteria || []).map((criterion) => ({ name: criterion.name || '', hint: criterion.hint || '', max: Number(criterion.max) || 0 }));
    const saved = Array.isArray(rubricScores?.[block.id]) ? rubricScores[block.id] : null;
    const given = criteria.map((criterion, index) => {
      const value = saved ? saved[index] : answers?.[`${block.id}:${index}`];
      return isPoint(value) ? Math.max(0, Math.min(criterion.max, Number(value))) : null;
    });
    const max = criteria.reduce((sum, criterion) => sum + criterion.max, 0);
    tasks.push({
      blockId: block.id,
      label: lastTask || taskLabel(block.data?.title) || `${tasks.length + 1}. ülesanne`,
      criteria,
      given,
      points: given.reduce((sum, value) => sum + (value || 0), 0),
      max,
      complete: criteria.length > 0 && given.every((value) => value !== null),
    });
    lastTask = '';
  });
  return {
    tasks,
    points: tasks.reduce((sum, task) => sum + task.points, 0),
    max: tasks.reduce((sum, task) => sum + task.max, 0),
    complete: tasks.length > 0 && tasks.every((task) => task.complete),
    scored: tasks.filter((task) => task.complete).length,
  };
}

// what is stored on the assignment: only whole points inside each criterion's range, null = not marked yet
export function cleanRubricScores(doc, rubricScores = {}) {
  const out = {};
  blocksOf(doc).filter((block) => block.type === 'examrubric').forEach((block) => {
    const criteria = block.data?.criteria || [];
    const given = Array.isArray(rubricScores?.[block.id]) ? rubricScores[block.id] : [];
    out[block.id] = criteria.map((criterion, index) => {
      const value = given[index];
      if (!isPoint(value)) return null;
      const number = Number(value);
      return Number.isInteger(number) && number >= 0 && number <= (Number(criterion.max) || 0) ? number : null;
    });
  });
  return out;
}

// the teacher's view of the sheet shows the rubric points she gave (the learner's view never gets them)
export function withRubricAnswers(answers = {}, rubricScores = {}) {
  const merged = { ...answers };
  Object.entries(rubricScores || {}).forEach(([blockId, given]) => {
    (Array.isArray(given) ? given : []).forEach((value, index) => { if (isPoint(value)) merged[`${blockId}:${index}`] = Number(value); });
  });
  return merged;
}

// { points, max, complete } of the rubric, stored beside the scores so a list never needs the sheet
export function rubricTotals(doc, rubricScores = {}) {
  const summary = rubricSummary(doc, rubricScores);
  return { points: summary.points, max: summary.max, complete: summary.complete };
}
