// The weekly teacher-quality report as Markdown and as one static HTML page (Russian, for the owner).
// Input: the model built by buildWeek() (weekly.mjs). The report holds teachers' and learners' names and quotes, so it
// is written only outside the repository (~/.keelesepp-helpers/office/shared/teacher-quality/).
import { CHECKS, clock, pickExamples, strengthsAndGrowth } from './metrics.mjs';

const RATE = { good: '🟢', mid: '🟡', low: '🔴' };
const fmt = (v, unit = '') => (v == null ? '—' : `${v}${unit}`);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`; };

// which quotes illustrate a remark (growth) or a strength
const GROWTH_EXAMPLES = { studentShare: 'monologue', teacherOther: 'otherLanguage', avgTurn: 'monologue', monologues: 'monologue', openShare: 'closedQuestion',
  rushed: 'rushed', interruptions: 'interruption', reacted: 'missedError', plan: null };
const STRENGTH_EXAMPLES = { openShare: 'openQuestion', reacted: 'recast' };

export function lessonRef(l) {
  return `${day(l.startedAt)} ${l.studentName || l.studentId || ''}`.trim();
}

function quote(e) {
  const at = `${e.lesson} · ${clock(e.atMs)}`;
  if (e.student && e.teacher) return `${at} — ученик: «${e.student}» → учитель: «${e.teacher}»`;
  if (e.student && e.corrected) return `${at} — ученик: «${e.student}» (верно: «${e.corrected}»), реакции учителя нет`;
  if (e.teacher && e.corrected) return `${at} — учитель: «${e.teacher}» → «${e.corrected}» (кандидат, проверить на слух)`;
  if (e.next) return `${at} — учитель: «${e.teacher}» … через ${e.seconds} с снова учитель: «${e.next}»`;
  if (e.seconds) return `${at} — ${e.seconds} с без остановки: «${e.teacher}»`;
  return `${at} — «${e.teacher}»`;
}

function teacherBlock(t, school) {
  const { strengths, growth } = strengthsAndGrowth(t.agg, school);
  const lines = [`### ${t.name} — уроков ${t.agg.lessons} (с текстом ${t.agg.analysed}), ${t.agg.minutes} мин`, ''];
  lines.push('**Сильные стороны (по данным):**', '');
  if (!strengths.length) lines.push('- по целевым значениям — нет зелёных показателей на этой неделе', '');
  strengths.slice(0, 4).forEach((s) => {
    lines.push(`- ${s.label}: ${fmt(s.value, s.unit)} (цель ${s.target}; школа ${fmt(s.school, s.unit)})`);
    const key = STRENGTH_EXAMPLES[s.key];
    if (key) pickExamples(t.lessons, key, 3).forEach((e) => lines.push(`  - ${quote(e)}`));
  });
  lines.push('', '**Зоны роста (по данным):**', '');
  if (!growth.length) lines.push('- все измеренные показатели в зелёной зоне');
  growth.slice(0, 4).forEach((g) => {
    lines.push(`- ${RATE[g.rate]} ${g.label}: ${fmt(g.value, g.unit)} (цель ${g.target}; школа ${fmt(g.school, g.unit)})`);
    const key = GROWTH_EXAMPLES[g.key];
    if (key) pickExamples(t.lessons, key, 5).forEach((e) => lines.push(`  - ${quote(e)}`));
    if (g.key === 'plan') t.lessons.filter((l) => l.metrics.plan?.missed?.length).slice(0, 3)
      .forEach((l) => lines.push(`  - ${l.ref}: со листа не прозвучали: ${l.metrics.plan.missed.join(', ')}`));
  });
  const te = pickExamples(t.lessons, 'teacherError', 5);
  if (te.length) {
    lines.push('', `<details><summary>Места для прослушки: возможные ошибки в эстонской речи учителя (${t.agg.extra.teacherErrors}) — не замечание</summary>`, '',
      'Модель GEC по расшифровке; при ручной проверке первого прогона почти все оказались ошибкой распознавания или спорной правкой модели. Без прослушки записи в разбор не брать.', '');
    te.forEach((e) => lines.push(`- ${quote(e)}`));
    lines.push('', '</details>');
  }
  const ranked = t.lessons.filter((l) => l.metrics.enough && !l.groupDuplicate && l.score != null).sort((a, b) => b.score - a.score);
  const best = ranked.slice(0, 2); const worst = ranked.length > 3 ? ranked.slice(-2).reverse() : [];
  const brief = (l) => `${l.ref} (${l.title || 'урок'}, ${l.metrics.minutes} мин): балл ${l.score}; ученик ${fmt(l.metrics.talk.studentShare, ' %')}, не-эст. речь учителя ${fmt(l.metrics.language.teacherOtherShare, ' %')}, открытые вопросы ${fmt(l.metrics.questions.openShare, ' %')}, перебиваний ${l.metrics.interruptions.count}`;
  if (best.length) { lines.push('', '**Лучшие уроки недели:**', ''); best.forEach((l) => lines.push(`- ${brief(l)}`)); }
  if (worst.length) { lines.push('', '**Слабее всего:**', ''); worst.forEach((l) => lines.push(`- ${brief(l)}`)); }
  lines.push('', '<details><summary>Все уроки</summary>', '', '| Урок | Мин | Балл | ' + CHECKS.map((c) => c.label).join(' | ') + ' |', '|' + '---|'.repeat(CHECKS.length + 3));
  t.lessons.forEach((l) => {
    const cells = l.rated.map((r) => (r.value == null ? '—' : `${RATE[r.rate] || ''} ${r.value}`));
    const note = !l.metrics.enough ? ' (мало текста)' : l.groupDuplicate ? ' (группа, дубль)' : '';
    lines.push(`| ${l.ref}${note} | ${l.metrics.minutes} | ${fmt(l.score)} | ${cells.join(' | ')} |`);
  });
  lines.push('', '</details>', '');
  return lines;
}

export function renderMarkdown(week) {
  const { school, teachers } = week;
  const head = ['Показатель', 'Цель', ...teachers.map((t) => t.name), 'Школа'];
  const out = [
    `# Качество уроков: ${day(week.from)}–${day(week.to)}`, '',
    `Записей за период: ${week.recordings} · уроков (части склеены): ${week.lessonCount} · с текстом для анализа: ${school.analysed} · учителей: ${teachers.length}.`,
    `Не вошли: без расшифровки ${week.skipped.notDone}, мало текста (< 10 мин или < 20 строк) ${week.skipped.short}. Строк-эхо (голос учителя в микрофоне ученика) убрано: ${school.extra.echoLines}.`,
    week.waiting ? `Ждут расшифровки на Mac: ${week.waiting} записей (войдут в следующий отчёт).` : '',
    week.noData?.length ? `Нет записанных уроков за период (данных нет — это не оценка): ${week.noData.map((p) => `${p.name}${p.live ? ` (Live-уроков ${p.live}, без записи)` : ''}`).join(', ')}.` : '',
    week.gec ? `Ошибки речи учителя: проверено моделью ${week.gec.model} (${week.gec.checked} предложений).` : 'Ошибки речи учителя: модель GEC не запускалась.',
    '', 'Все цифры — оценка по автоматической расшифровке, не оценка учителя. Только онлайн-уроки Live с согласием ученика на запись; уроки в классе не записываются. Методика и ограничения: docs/TEACHER_QUALITY.md.', '',
    '## Школа: средние за неделю', '',
    `| ${head.join(' | ')} |`, `|${'---|'.repeat(head.length)}`,
    ...CHECKS.map((c) => `| ${c.label} | ${c.target} | ${teachers.map((t) => `${RATE[t.agg.rates[c.key]] || ''} ${fmt(t.agg.values[c.key], c.unit)}`).join(' | ')} | ${fmt(school.values[c.key], c.unit)} |`),
    `| Live-уроков за период / записанных уроков | — | ${teachers.map((t) => `${fmt(t.live)} / ${t.agg.lessons}`).join(' | ')} | — |`,
    `| Доля урока, где кто-то говорит (распознано) | — | ${teachers.map((t) => fmt(t.agg.extra.speechShare, ' %')).join(' | ')} | ${fmt(school.extra.speechShare, ' %')} |`,
    `| Вопросы учителя на языке урока | — | ${teachers.map((t) => fmt(t.agg.extra.questionsInLang, ' %')).join(' | ')} | ${fmt(school.extra.questionsInLang, ' %')} |`,
    `| Вопросов учителя на 10 мин | — | ${teachers.map((t) => fmt(t.agg.extra.questionsPerTen)).join(' | ')} | ${fmt(school.extra.questionsPerTen)} |`,
    `| Медианная пауза до ответа ученика | ≥ 3 с | ${teachers.map((t) => fmt(t.agg.extra.medianWaitMs == null ? null : Math.round(t.agg.extra.medianWaitMs / 100) / 10, ' с')).join(' | ')} | ${fmt(school.extra.medianWaitMs == null ? null : Math.round(school.extra.medianWaitMs / 100) / 10, ' с')} |`,
    `| Recast / явных исправлений (всего) | — | ${teachers.map((t) => `${t.agg.extra.recasts} / ${t.agg.extra.explicit}`).join(' | ')} | ${school.extra.recasts} / ${school.extra.explicit} |`,
    `| Ученик говорит не по-эстонски | — | ${teachers.map((t) => fmt(t.agg.extra.studentOther, ' %')).join(' | ')} | ${fmt(school.extra.studentOther, ' %')} |`,
    `| Слов листа употребил ученик (в среднем) | — | ${teachers.map((t) => fmt(t.agg.extra.learnerUsed)).join(' | ')} | ${fmt(school.extra.learnerUsed)} |`,
    `| Уроков с открытым листом | — | ${teachers.map((t) => `${t.agg.extra.withSheet}/${t.agg.analysed}`).join(' | ')} | ${school.extra.withSheet}/${school.analysed} |`,
    `| Падежей / времён в речи ученика (профиль) | — | ${teachers.map((t) => `${fmt(t.agg.extra.caseKinds)} / ${fmt(t.agg.extra.tenseKinds)}`).join(' | ')} | ${fmt(school.extra.caseKinds)} / ${fmt(school.extra.tenseKinds)} |`,
    '', '## По учителям', '',
  ];
  teachers.forEach((t) => out.push(...teacherBlock(t, school)));
  return out.join('\n');
}

// a minimal Markdown → HTML for this report only (headings, lists, tables, bold, details)
export function renderHtml(md, title = 'Качество уроков') {
  const body = [];
  const lines = md.split('\n');
  let list = 0; let table = null;
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/&lt;(\/?)(details|summary)&gt;/g, '<$1$2>');
  const closeList = () => { while (list > 0) { body.push('</ul>'); list -= 1; } };
  const closeTable = () => { if (table) { body.push(`<div class="tw"><table>${table.join('')}</table></div>`); table = null; } };
  for (const raw of lines) {
    if (/^\|/.test(raw)) {
      closeList();
      if (/^\|(-+\|)+$/.test(raw.replace(/\s/g, ''))) continue;
      const cells = raw.split('|').slice(1, -1).map((c) => c.trim());
      const tag = table ? 'td' : 'th';
      table ||= [];
      table.push(`<tr>${cells.map((c) => `<${tag}>${inline(c)}</${tag}>`).join('')}</tr>`);
      continue;
    }
    closeTable();
    const m = raw.match(/^(\s*)- (.*)$/);
    if (m) {
      const depth = m[1].length / 2 + 1;
      while (list < depth) { body.push('<ul>'); list += 1; }
      while (list > depth) { body.push('</ul>'); list -= 1; }
      body.push(`<li>${inline(m[2])}</li>`);
      continue;
    }
    closeList();
    const h = raw.match(/^(#{1,3}) (.*)$/);
    if (h) body.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
    else if (raw.trim()) body.push(/^<\/?(details|summary)/.test(raw.trim()) ? raw.trim() : `<p>${inline(raw)}</p>`);
  }
  closeList(); closeTable();
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>:root{--bg:#fff;--fg:#111;--mut:#555;--line:#d6dbe4;--acc:#1f5fbf}@media (prefers-color-scheme:dark){:root{--bg:#0f1318;--fg:#e8ecf2;--mut:#a3adbb;--line:#2b3440;--acc:#7fb0ff}}
body{background:var(--bg);color:var(--fg);font:15px/1.5 -apple-system,system-ui,sans-serif;max-width:1100px;margin:0 auto;padding:16px}
h1{font-size:24px}h2{margin-top:32px;border-bottom:2px solid var(--acc);padding-bottom:4px}h3{margin-top:28px;color:var(--acc)}
.tw{overflow-x:auto}table{border-collapse:collapse;font-size:13px;margin:8px 0}th,td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}th{background:color-mix(in srgb,var(--acc) 10%,transparent)}
li{margin:2px 0}ul ul{color:var(--mut);font-size:14px}summary{cursor:pointer;color:var(--acc)}</style></head><body>${body.join('\n')}</body></html>`;
}
