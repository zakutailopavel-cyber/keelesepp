// „Опубликованное = методика” (owner 2026-11-29: the published courses must always match the new methodology): every
// course sheet in code compared with the sheet PUBLISHED in Õppevara (curriculumLessons/{lesson}/worksheets/{phase}
// .publishedWorksheetDoc), and who changed it. Pure; tools/course-audit/published-drift.mjs reads the records (read-only)
// and runs the v6 gates on both sides. Docs: docs/METHODOLOGY_V6.md §5.
import { sheetBody } from './health.js';

// the owner's account (the one tools/kaanded-publish uses); an empty author is a script or an old import
export const OWNER_UIDS = Object.freeze(['2ai5mVQCmjSGjsy7t53JrqKgZdX2']);
export const PHASE_IDS = Object.freeze(['discover', 'practice', 'transfer']);

export const DRIFT_CLASS = Object.freeze({
  same: 'совпадает',
  codeNewer: 'код новее, не опубликован',
  manual: 'ручная правка учителя',
  missing: 'нет в Õppevara',
  extra: 'в Õppevara, но нет в коде',
});
// a lesson takes the class of its most urgent sheet
const LESSON_PRIORITY = ['manual', 'codeNewer', 'missing', 'same'];

const publishedOf = (record) => record?.publishedWorksheetDoc || (record?.worksheetDocStatus === 'published' ? record?.worksheetDoc : null);

// one sheet: the code document (or null) and the Õppevara record (or null) → { cls, reason } or null (nothing on either side)
export function classifySheet(codeDoc, record, { owners = OWNER_UIDS } = {}) {
  const own = new Set(['', ...owners]);
  const published = publishedOf(record);
  if (!published) {
    if (!codeDoc) return null;
    return { cls: 'missing', reason: record ? 'только черновик' : '' };
  }
  if (!codeDoc) return { cls: 'extra', reason: '' };
  const version = Number(record.worksheetDocVersion) || 0;
  const publishedVersion = Number(record.publishedWorksheetDocVersion) || 0;
  if (record.worksheetDocStatus && record.worksheetDocStatus !== 'published' && version > publishedVersion) {
    const draftBy = record.worksheetDoc?.updatedBy ?? record.updatedBy ?? '';
    return { cls: 'manual', reason: `черновик v${version} > опубликован v${publishedVersion}${own.has(draftBy) ? ' (владелец)' : ''}` };
  }
  if (sheetBody(published) === sheetBody(codeDoc)) return { cls: 'same', reason: '' };
  const author = published.updatedBy ?? record.updatedBy ?? '';
  if (!own.has(author)) return { cls: 'manual', reason: `опубликовал не владелец (${String(author).slice(0, 6)}…)` };
  // only the header (title, badge, goals…) or the tasks themselves
  const blocksOf = (d) => sheetBody({ blocks: d.blocks });
  return { cls: 'codeNewer', reason: blocksOf(published) === blocksOf(codeDoc) ? 'только шапка' : 'задания' };
}

// a lesson id → the course whose code has a lesson of that series: „a2-077” belongs to a2 when a2 has „a2-001”
// (same text before the digits), an id without digits only by itself
export function seriesOf(id) { const s = String(id).replace(/\d+$/, ''); return s === String(id) ? null : s; }
export function courseIndex(courses) {
  const exact = new Map();
  const series = new Map();
  courses.forEach((c) => c.modules.forEach((m) => Object.keys(m.lessons).forEach((id) => {
    exact.set(id, c.key);
    const s = seriesOf(id);
    if (s && !series.has(s)) series.set(s, c.key);
  })));
  return (id) => exact.get(id) || series.get(seriesOf(id)) || null;
}

// courses: [{ key, label?, modules: [{ id, lessons: { [lessonId]: { [phase]: codeDoc } } }] }]
// records: Map `${lessonId}/${phase}` → Õppevara record (only the phases discover / practice / transfer)
// v6: { [course]: { code: Set(passing lessonId), codeIds: Set(measured), published: Set(passing), publishedIds: Set(measured) } }
// (optional; a course without v6 shows „—”)
export function driftReport({ courses, records, owners = OWNER_UIDS, v6 = {} }) {
  const courseOf = courseIndex(courses);
  const inCode = new Set();
  const out = courses.map((c) => {
    const lessons = [];
    c.modules.forEach((m) => Object.entries(m.lessons).forEach(([lessonId, phases]) => {
      const sheets = [];
      PHASE_IDS.filter((phase) => phases[phase]).forEach((phase) => {
        const key = `${lessonId}/${phase}`;
        inCode.add(key);
        sheets.push({ phase, ...classifySheet(phases[phase], records.get(key) || null, { owners }) });
      });
      if (!sheets.length) return;
      const cls = LESSON_PRIORITY.find((k) => sheets.some((s) => s.cls === k));
      lessons.push({ lessonId, moduleId: m.id, cls, sheets });
    }));
    return { key: c.key, label: c.label || c.key, lessons, extra: [], v6: v6[c.key] || null };
  });
  const byKey = new Map(out.map((c) => [c.key, c]));
  // published sheets of a course series that the code does not have (a lesson, or a phase of a code lesson, no module writes)
  const extra = new Map();
  [...records.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([key, record]) => {
    if (inCode.has(key) || !publishedOf(record)) return;
    const [lessonId, phase] = key.split('/');
    const course = courseOf(lessonId);
    if (!course) return;
    const list = extra.get(course) || [];
    const row = list.find((x) => x.lessonId === lessonId);
    if (row) row.phases.push(phase); else list.push({ lessonId, phases: [phase] });
    extra.set(course, list);
  });
  extra.forEach((list, course) => { byKey.get(course).extra = list; });
  out.forEach((c) => {
    const count = (cls) => c.lessons.filter((l) => l.cls === cls).length;
    c.counts = { lessons: c.lessons.length, same: count('same'), codeNewer: count('codeNewer'), manual: count('manual'), missing: count('missing'), extra: c.extra.length };
  });
  return { courses: out };
}

// the lessons of a methodV6Report without a v6 problem of their own (module-level problems are not a lesson's)
export function v6PassingLessons(report) {
  return (report?.lessons || []).filter((l) => !l.problems.length).map((l) => l.id);
}

const pct = (n, total) => (total ? `${n}/${total} (${Math.round((100 * n) / total)} %)` : '—');
export function formatDriftMarkdown(report, { date = '', commit = '', read = 0, notes = [] } = {}) {
  const lines = [`# Опубликованное vs код и методика v6 — ${date}`, '',
    `Только чтение production (curriculumLessons/*/worksheets/{discover,practice,transfer}), код ${commit || '?'}; прочитано листов: ${read}.`,
    'Сравнение без updatedAt/updatedBy/version/status. Класс урока — по самому срочному листу: ручная правка > код новее > нет в Õppevara > совпадает.', '',
    '| Курс | уроков | совпадает | код новее | ручные правки | нет в Õppevara | в Õppevara, нет в коде | v6: опубликованные | v6: в коде |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
  const sum = { lessons: 0, same: 0, codeNewer: 0, manual: 0, missing: 0, extra: 0 };
  report.courses.forEach((c) => {
    Object.keys(sum).forEach((k) => { sum[k] += c.counts[k]; });
    const v = c.v6;
    lines.push(`| ${c.label} | ${c.counts.lessons} | ${c.counts.same} | ${c.counts.codeNewer} | ${c.counts.manual} | ${c.counts.missing} | ${c.counts.extra} | ${v ? pct(v.published.size, v.publishedIds.size) : '—'} | ${v ? pct(v.code.size, v.codeIds.size) : '—'} |`);
  });
  lines.push(`| **всего** | ${sum.lessons} | ${sum.same} | ${sum.codeNewer} | ${sum.manual} | ${sum.missing} | ${sum.extra} | | |`, '');
  lines.push('v6 — ворота G14–G25 (methodV6.js) в report-режиме: урок проходит, если у него нет ни одного v6-замечания. Для a2/b1/b2 это цель, для c1/en/enb2 — только список для просмотра; у остальных курсов v6 нет («—»).');
  notes.forEach((n) => lines.push(`- ${n}`));
  lines.push('');
  const SECTIONS = [['manual', 'Ручные правки учителя (не перезаписывать публикацией из кода без проверки)'], ['codeNewer', 'Код новее, не опубликован'], ['missing', 'Нет в Õppevara']];
  report.courses.forEach((c) => {
    const failing = c.v6 ? c.lessons.filter((l) => c.v6.publishedIds.has(l.lessonId) && !c.v6.published.has(l.lessonId)).map((l) => l.lessonId) : [];
    if (!c.lessons.some((l) => l.cls !== 'same') && !c.extra.length && !failing.length) return;
    lines.push(`## ${c.label}`, '');
    SECTIONS.forEach(([cls, title]) => {
      const list = c.lessons.filter((l) => l.cls === cls);
      if (!list.length) return;
      lines.push(`**${title}** — ${list.length}`, '');
      list.forEach((l) => {
        const own = l.sheets.filter((s) => s.cls === cls);
        lines.push(`- ${l.lessonId}: ${own.map((s) => `${s.phase}${s.reason ? ` (${s.reason})` : ''}`).join(', ')}`);
      });
      lines.push('');
    });
    if (c.extra.length) {
      lines.push(`**В Õppevara, но нет в коде** — ${c.extra.length}`, '');
      c.extra.forEach((x) => lines.push(`- ${x.lessonId}: ${x.phases.join(', ')}`));
      lines.push('');
    }
    if (failing.length) lines.push(`**Опубликованные, не проходят v6** — ${failing.length}: ${failing.join(', ')}`, '');
  });
  return lines.join('\n');
}
