// „Õpilase vead täna” in the teacher's side panel (Reeglid, owner 2026-12-12): what went wrong on this lesson's sheets —
// tasks with wrong answers (scored as the live sheet scores them) and the teacher's own „Viga” marks with the correction.
import { taskStats } from '../worksheet-studio/engine/liveLesson.js';

const titleOf = (sheet) => String(sheet.title || sheet.worksheetDoc?.meta?.title || 'Tööleht').replace(/^Tööleht:\s*/, '');

export function todayMistakes(sheets = []) {
  const tasks = [];
  const marks = [];
  for (const sheet of sheets) {
    if (!sheet?.worksheetDoc?.blocks?.length) continue;
    const title = titleOf(sheet);
    for (const stat of taskStats(sheet.worksheetDoc, sheet.answers || {})) {
      if (stat.wrong > 0) tasks.push({ key: `${sheet.id}:${stat.id}`, sheet: title, num: stat.num, title: stat.title, wrong: stat.wrong, total: stat.total });
    }
    (sheet.annotations || []).filter((mark) => mark?.color === 'error').forEach((mark, index) => {
      const said = String(mark.selectedText || mark.value || '').trim();
      if (!said) return;
      marks.push({ key: `${sheet.id}:m${mark.id || index}`, sheet: title, said, corrected: String(mark.parandus || '').trim(), why: String(mark.selgitus || '').trim() });
    });
  }
  return { tasks, marks, count: tasks.length + marks.length };
}
