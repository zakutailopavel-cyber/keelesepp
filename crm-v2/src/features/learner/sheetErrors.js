// „Profiil” → Kirjutamine / Grammatika (owner OK 2026-12-16, PR 2 of 3): the learner's mistakes on worksheets and
// his free written answers. Before this, Kirjutamine counted only texts of ≥ 80 words and the sheets' auto-check
// errors (`errorLog`, on most done sheets) showed nowhere per skill. Pure; reads only what the profile already loaded.
//
// errors: every errorLog entry of a done sheet read through the sheet studio (describeAutoErrors: what the learner
// wrote / picked and the right answer), grouped by the grammar rule of the change (ruleForFix — the same catalogue the
// teacher's review and „Minu vead” use), else by the task's title; an entry that only says „Paranda vead.” (a sheet
// instruction) and no rule is left out, like „Tüüpvead” does (studentSummary.isInstruction).
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { BLOCKS } from '../worksheet-studio/engine/registry.js';
import { describeAutoErrors } from '../worksheet-studio/engine/errorText.js';

// block types whose answer is the learner's own free text (a letter, an essay, a written exam task)
export const FREE_WRITING = ['writing', 'examwriting', 'guidedletter'];
export const MIN_FREE_WORDS = 3;
export const SHEET_TOPICS = 5;
export const SHEET_EXAMPLES = 2;

const day = (v) => String(v || '').slice(0, 10);
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const words = (s) => clean(s).split(' ').filter(Boolean).length;
const isInstruction = (task) => clean(task).replace(/[^\p{L}]/gu, '').length < 3 || /[.!?]$/.test(clean(task)) || /→|->/.test(task);
const sheetTitle = (a) => a?.title || a?.worksheetDoc?.meta?.title || 'Tööleht';
const firstLine = (text) => clean(String(text || '').split('\n')[0]);
// the Estonian profile reads Estonian sheets only: an English course sheet (meta.language 'en', or the assignment's
// subject another language) has its own mistakes, not Estonian grammar
export const isEstonianSheet = (a) => {
  const subject = String(a?.subject || a?.worksheetDoc?.meta?.subject || '');
  return (a?.worksheetDoc?.meta?.language || 'et') === 'et' && (!subject || /eesti/i.test(subject));
};

/**
 * every mistake on the learner's done sheets, newest first:
 * { id, sheetId, sheet, date, task, said, correct, typed, key, topic, rule }
 * typed = the learner wrote the answer (not picked an option); key/topic/rule = the group (rule:<id> or task:<title>)
 */
export function sheetErrorItems(assignments = []) {
  const out = [];
  for (const a of Array.isArray(assignments) ? assignments : []) {
    if (a?.status !== 'done' || !Array.isArray(a.errorLog) || !a.errorLog.length || !a.worksheetDoc?.blocks?.length || !isEstonianSheet(a)) continue;
    let described = [];
    try { described = describeAutoErrors(a.worksheetDoc, a.errorLog); } catch { continue; }
    const blocks = new Map(a.worksheetDoc.blocks.map((b) => [b.id, b]));
    a.errorLog.forEach((entry, i) => {
      const d = described[i];
      const said = clean(d?.answer);
      const correct = clean(d?.expected);
      if (!said || said === '(vastamata)' || !correct) return;
      const block = blocks.get(String(entry?.key || '').split(':')[0]);
      const typed = !(block && typeof BLOCKS[block.type]?.answerText === 'function');
      const task = clean(d.task).replace(/^Ülesanne \d+\s*·\s*/, '');
      out.push({ id: `${a.id}:${entry.key}`, sheetId: a.id, block: `${a.id}:${block?.id || ''}`, sheet: sheetTitle(a), date: day(a.completedAt || a.updatedAt), task, said, correct, typed,
        found: ruleForFix(said, correct), lessonId: '', audio: false, startMs: null });
    });
  }
  // one task practises one grammar point: an answer whose change the rule finder cannot read (aitama → aidata, a stem
  // change) gets the task's rule — only when every readable answer of that task got the same one (a mixed task keeps
  // its own title rather than a guessed rule)
  const byBlock = new Map();
  for (const e of out) if (e.found) { const m = byBlock.get(e.block) || new Map(); m.set(e.found.id, e.found); byBlock.set(e.block, m); }
  return out.map(({ found, block, ...e }) => {
    const only = byBlock.get(block);
    const rule = found || (only?.size === 1 ? [...only.values()][0] : null);
    if (!rule && isInstruction(e.task)) return null;
    return { ...e, key: rule ? `rule:${rule.id}` : `task:${e.task.toLocaleLowerCase('et')}`, topic: rule ? rule.title : e.task, rule: rule ? firstLine(rule.text) : '' };
  }).filter(Boolean).sort((x, y) => y.date.localeCompare(x.date));
}

/** the groups of sheet mistakes, biggest first: { key, topic, rule, count, where, examples, all, trend: null, source: 'sheet' } */
export function sheetTopics(items = [], { limit = SHEET_TOPICS } = {}) {
  const groups = new Map();
  // grouped by the topic's name: a task titled „Lihtminevik” joins the rule „Lihtminevik”
  for (const e of items) {
    const id = e.topic.toLocaleLowerCase('et');
    const g = groups.get(id) || { key: e.key, topic: e.topic, rule: e.rule, all: [], sheets: new Set() };
    if (!g.rule && e.rule) Object.assign(g, { key: e.key, rule: e.rule });
    g.all.push(e); g.sheets.add(e.sheetId);
    groups.set(id, g);
  }
  return [...groups.values()].map((g) => {
    const seen = new Set();
    const examples = g.all.filter((e) => { const k = e.said.toLocaleLowerCase('et'); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, SHEET_EXAMPLES);
    return { key: g.key, topic: g.topic, rule: g.rule, count: g.all.length, where: `${g.sheets.size} lehel`, examples, all: g.all, trend: null, source: 'sheet' };
  }).sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic, 'et')).slice(0, limit);
}

/** the learner's free written answers on sheets (any length from MIN_FREE_WORDS), newest first */
export function freeTexts(assignments = []) {
  const out = [];
  for (const a of Array.isArray(assignments) ? assignments : []) {
    const blocks = (a?.worksheetDoc?.blocks || []).filter((b) => FREE_WRITING.includes(b?.type));
    if (!blocks.length || !a.answers || !isEstonianSheet(a)) continue;
    for (const b of blocks) {
      const text = Object.entries(a.answers).filter(([k, v]) => (k === b.id || k.startsWith(`${b.id}:`)) && typeof v === 'string').map(([, v]) => v.trim()).filter(Boolean).join('\n');
      if (words(text) < MIN_FREE_WORDS) continue;
      out.push({ id: `${a.id}:${b.id}`, sheetId: a.id, sheet: sheetTitle(a), task: clean(b.data?.title || ''), date: day(a.completedAt || a.updatedAt || a.assignedAt),
        text, words: words(text), done: a.status === 'done', feedback: clean(a.teacherFeedback || '') });
    }
  }
  return out.sort((x, y) => y.date.localeCompare(x.date));
}
