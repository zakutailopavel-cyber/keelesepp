// Item statistics from the learners' answers (methodist audit 2026-11-29, idea „З”; owner: „делаем, что предложил
// методист”): per lesson, sheet, task and item the share of right answers, the number of answers and the frequent wrong
// answers. An item nearly everyone solves (≥ 95 %) or nearly no one solves (≤ 20 %) and a key that rejects a frequent
// answer are the cheap, real check of a course that gates cannot give. Pure: the read-only runner is
// tools/course-audit/item-stats.mjs; nothing here reads or writes the database.
//
// Each assignment is checked again with the sheet's own `score` (registry.js scoreDocument) against the sheet it was
// given (assignment.worksheetDoc): the stored errorLog keeps only the first 20 mistakes and no right answers.
// Privacy: a report holds only counts and course text. A learner's own answer is shown only when at least
// `minStudents` different learners gave it, cut to `maxAnswer` characters; no names, ids or private sheets.
import { BLOCKS, numberTasks, scoreDocument } from './registry.js';
import { answerKeyOf } from './answerKey.js';
import { expectedAnswer, givenAnswer } from './errorText.js';
import { itemFor } from './mistakes.js';
import { isMetaKey } from './metaKeys.js';

export const ITEM_STATS_DEFAULTS = {
  minAnswers: 5, // an item is judged easy / hard only from this many answers
  easy: 0.95,
  hard: 0.2,
  keyCount: 3, // a wrong answer given this many times…
  keyShare: 0.25, // …and by this share of the answers is a key-error candidate
  minStudents: 2, // a wrong answer is shown only when this many different learners gave it
  maxAnswer: 60,
  maxWrong: 3,
};

export const FLAG_LABEL = {
  easy: 'решают почти все',
  hard: 'почти никто не решает',
  key: 'ключ отклоняет частый ответ',
};

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const short = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
export const normAnswer = (s) => String(s ?? '').toLocaleLowerCase('et').replace(/\s+/g, ' ').trim();

// every scored item of one assignment that the learner answered: [{ blockId, type, num, title, key, ok, given, right, prompt }]
// (a block that is not answered at all, „Ei hinnata” or done in the lesson is left out, as in the learner's score)
export function assignmentItems(doc, answers = {}) {
  if (!doc?.blocks?.length) return [];
  const { perBlock, skipped } = scoreDocument(doc, answers || {});
  const left = new Set(skipped.map((s) => s.id));
  const nums = numberTasks(doc.blocks);
  const keyById = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t]));
  const out = [];
  for (const block of doc.blocks) {
    const items = perBlock[block.id];
    if (!items?.length || left.has(block.id)) continue;
    const def = BLOCKS[block.type];
    const keyItems = keyById[block.id]?.items || [];
    for (const it of items) {
      const full = `${block.id}:${it.key}`;
      if (isMetaKey(full)) continue;
      const raw = answers[full];
      const answered = Array.isArray(raw) ? raw.length > 0 : filled(raw);
      const right = def?.expectedText?.(block.data || {}, it.key) || expectedAnswer(block, it.key) || '';
      // the key item by position is the right one only when its answer is this item's answer: a categorize key lists
      // the words by group, its score alphabetically
      const found = itemFor(block, it.key, keyItems);
      const item = found && (!right || normAnswer(right).split(/\s*[/|]\s*/).includes(normAnswer(found.answer).split(/\s*[/|]\s*/)[0])) ? found : null;
      out.push({
        blockId: block.id,
        type: block.type,
        num: nums[block.id] || null,
        title: block.data?.title || def?.label || block.type,
        key: String(it.key),
        ok: Boolean(it.ok),
        answered,
        given: answered ? givenAnswer(block, it.key, Array.isArray(raw) ? raw.join(',') : raw) : '',
        right: right || item?.answer || '',
        prompt: item?.prompt || '',
      });
    }
  }
  return out;
}

// records: [{ lessonId, phase, level, title?, student, doc, answers }] (student: any stable value, used only to count different
// learners) → { items: [stat], lessons: [lessonStat], skipped }
export function aggregateItemStats(records = [], options = {}) {
  const o = { ...ITEM_STATS_DEFAULTS, ...options };
  const stats = new Map();
  const lessons = new Map();
  let skipped = 0;
  for (const r of records) {
    if (!r?.lessonId || !r.doc?.blocks?.length) { skipped += 1; continue; }
    const rows = assignmentItems(r.doc, r.answers).filter((row) => row.answered);
    const lk = `${r.lessonId}|${r.phase || ''}`;
    const lesson = lessons.get(lk) || { lessonId: r.lessonId, phase: r.phase || '', level: r.level || '', title: r.title || '', assignments: 0, students: new Set(), answers: 0, ok: 0 };
    lesson.assignments += 1;
    if (r.student) lesson.students.add(r.student);
    lessons.set(lk, lesson);
    for (const row of rows) {
      const k = `${lk}|${row.blockId}|${row.key}`;
      const s = stats.get(k) || { lessonId: r.lessonId, phase: r.phase || '', level: r.level || '', blockId: row.blockId, type: row.type, num: row.num, title: row.title, key: row.key, prompt: row.prompt, right: row.right, n: 0, ok: 0, wrong: new Map() };
      s.n += 1;
      lesson.answers += 1;
      if (row.ok) { s.ok += 1; lesson.ok += 1; } else {
        const wk = normAnswer(row.given);
        const w = s.wrong.get(wk) || { text: row.given, count: 0, students: new Set() };
        w.count += 1;
        w.students.add(r.student || `#${w.count}`);
        s.wrong.set(wk, w);
      }
      stats.set(k, s);
    }
  }
  const items = [...stats.values()].map((s) => finishItem(s, o));
  const lessonList = [...lessons.values()].map((l) => {
    const own = items.filter((it) => it.lessonId === l.lessonId && it.phase === l.phase);
    // the lesson's title only when several learners got it: a title naming one learner stays out
    return { lessonId: l.lessonId, phase: l.phase, level: l.level, title: l.students.size >= o.minStudents ? short(l.title, 60) : '', assignments: l.assignments, students: l.students.size, items: own.length, answers: l.answers, share: l.answers ? l.ok / l.answers : null, flagged: own.filter((it) => it.flags.length).length };
  });
  return { items, lessons: lessonList, skipped };
}

function finishItem(s, o) {
  const share = s.n ? s.ok / s.n : null;
  const wrong = [...s.wrong.values()].sort((a, b) => b.count - a.count);
  const flags = [];
  if (s.n >= o.minAnswers && share >= o.easy) flags.push('easy');
  if (s.n >= o.minAnswers && share <= o.hard) flags.push('hard');
  const top = wrong[0];
  if (top && normAnswer(top.text) && top.count >= o.keyCount && top.count / s.n >= o.keyShare && top.students.size >= o.minStudents) flags.push('key');
  // shown only when several learners gave it: a single learner's sentence stays private
  const shown = wrong.filter((w) => normAnswer(w.text) && w.students.size >= o.minStudents).slice(0, o.maxWrong)
    .map((w) => ({ text: short(w.text, o.maxAnswer), count: w.count }));
  return { lessonId: s.lessonId, phase: s.phase, level: s.level, blockId: s.blockId, type: s.type, num: s.num, title: s.title, key: s.key, prompt: short(s.prompt, 80), right: short(s.right, 60), n: s.n, ok: s.ok, share, blank: wrong.filter((w) => !normAnswer(w.text)).reduce((m, w) => m + w.count, 0), wrong: shown, flags };
}

const pct = (v) => (v === null || v === undefined ? '—' : `${Math.round(v * 100)} %`);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const PHASE = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta' };
const itemName = (it) => `${it.num ? `${it.num}. ` : ''}${it.title} · ${it.type} · ${it.key}`;

// the markdown report: summary, flagged items, every lesson
export function formatItemStatsMarkdown(report, meta = {}) {
  const o = { ...ITEM_STATS_DEFAULTS, ...(meta.options || {}) };
  const { items, lessons } = report;
  const flagged = items.filter((it) => it.flags.length);
  const count = (f) => flagged.filter((it) => it.flags.includes(f)).length;
  const judged = items.filter((it) => it.n >= o.minAnswers).length;
  const lines = [
    `# Статистика вопросов по ответам учеников${meta.date ? ` — ${meta.date}` : ''}`,
    '',
    `Источник: \`worksheetAssignments\` в production, только чтение${meta.commit ? `; код с коммита \`${meta.commit}\`` : ''}. Каждое задание заново проверено ключом того листа, который получил ученик. В отчёте только счётчики и текст курса: имён, id и личных листов нет; ответ ученика показан, только если его дали не меньше ${o.minStudents} разных учеников.`,
    '',
    `- назначений прочитано: ${meta.read ?? '—'}; учтено (лист курса с ответами): ${meta.used ?? '—'}; пропущено (личные, старого формата, без ответов): ${meta.skipped ?? '—'}`,
    `- уроков (лист = урок × фаза): ${lessons.length}; вопросов с ответами: ${items.length}; из них с ≥ ${o.minAnswers} ответами: ${judged}`,
    `- флаги: ≥ ${Math.round(o.easy * 100)} % верно — ${count('easy')}; ≤ ${Math.round(o.hard * 100)} % верно — ${count('hard')}; ключ отклоняет частый ответ (≥ ${o.keyCount} раз и ≥ ${Math.round(o.keyShare * 100)} % ответов, от ≥ ${o.minStudents} учеников) — ${count('key')}`,
    '- проверка ключа сама прощает регистр, знаки препинания, дефис и английские сокращения (schema.js norm), поэтому «частый неверный» — это другое слово или другая форма, а не опечатка в знаках',
    '',
    'Как читать: «почти никто не решает» — проверить ключ и правило, потом подачу; «решают почти все» — задание, возможно, слишком лёгкое для своего места; «ключ отклоняет частый ответ» — посмотреть, не верен ли этот ответ тоже (тогда добавить его в ключ через `|`). Флаг — кандидат на проверку, не приговор: мало учеников — мало уверенности.',
    '',
  ];
  const order = { key: 0, hard: 1, easy: 2 };
  const rank = (it) => Math.min(...it.flags.map((f) => order[f]));
  const table = (list) => {
    lines.push('| урок | лист | задание · пункт | вопрос | ключ | ответов | верно | частые неверные | флаг |', '|---|---|---|---|---|---:|---:|---|---|');
    list.forEach((it) => lines.push(`| ${cell(it.lessonId)} | ${PHASE[it.phase] || cell(it.phase)} | ${cell(itemName(it))} | ${cell(it.prompt)} | ${cell(it.right)} | ${it.n} | ${pct(it.share)} | ${cell(it.wrong.map((w) => `„${w.text}” ×${w.count}`).join('; '))} | ${it.flags.map((f) => FLAG_LABEL[f]).join('; ')} |`));
    lines.push('');
  };
  lines.push('## Вопросы с флагами', '');
  if (flagged.length) table([...flagged].sort((a, b) => rank(a) - rank(b) || a.lessonId.localeCompare(b.lessonId) || b.n - a.n));
  else lines.push('Нет вопросов с флагами.', '');
  lines.push('## Уроки', '', '| урок | название | уровень | лист | назначений | учеников | вопросов | ответов | верно | с флагом |', '|---|---|---|---|---:|---:|---:|---:|---:|---:|');
  [...lessons].sort((a, b) => a.lessonId.localeCompare(b.lessonId) || String(a.phase).localeCompare(String(b.phase)))
    .forEach((l) => lines.push(`| ${cell(l.lessonId)} | ${cell(l.title)} | ${cell(l.level)} | ${PHASE[l.phase] || cell(l.phase)} | ${l.assignments} | ${l.students} | ${l.items} | ${l.answers} | ${pct(l.share)} | ${l.flagged} |`));
  lines.push('');
  return lines.join('\n');
}
