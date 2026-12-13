// „Kokkuvõte vanemale” — the speech part (owner 2026-12-09: „да”; mockup docs/review/vanema-kokkuvote-2026-12/ on PR 1639):
// the learner's estimated speaking level month by month (speechLevel.js v2, the same formula as „Kõne tase” on the card),
// three plain lines (sentence length, errors per 100 words, different words per 100) and up to three sentences „Mis
// muutus” in the parent's language (et / ru). Pure functions: no Firestore, no React, template text, no AI.
//
// Rules (mockup part 2e):
// - a month point = the level at the end of that month (120 days, newer lessons weigh more) and the month's own lessons
//   with enough speech (v2 profile, ≥ 150 learner words); a month with fewer than 2 such lessons, or whose level is still
//   „esialgne”, is left out (no invented points);
// - too little data overall (the level is „esialgne”: < 5 lessons or < 1500 words) → no curve, no level, no sentences,
//   only „the estimate comes when there are more lessons”;
// - only finished months up to the report month go to the family; a change is called a change only above the noise
//   (THRESHOLD), otherwise „püsib”;
// - never lessons left, prices or invoices — they are not in the input at all.
// The snapshot (`parentSpeechSnapshot`) is plain numbers only, small enough to store with the report and to send to the
// e-mail function; the chart is drawn from it (`speechChartSvg`) as one 340 px image, all numbers also in its alt text.
import { speechLevel, usableLessons } from '../lesson-recording/speechLevel.js';
import { TARGET_SCORE, STEP_STARTS } from '../lesson-recording/speechLevelView.js';

export const SNAPSHOT_VERSION = 1;
export const MAX_MONTHS = 6;
export const MIN_MONTH_LESSONS = 2;
// smaller changes are the usual lesson-to-lesson wobble: „püsib”
export const THRESHOLD = { len: 0.5, err: 1, voc: 2 };
export const SPEECH_LANGUAGES = ['et', 'ru'];

const MONTH = {
  et: { short: ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'],
    in: ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'],
    from: ['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'] },
  ru: { short: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    in: ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'],
    from: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'] },
};

export const SPEECH_TEXT = {
  et: {
    heading: 'Kuidas kõne areneb', changes: 'Mis muutus', chartTitle: 'Hinnanguline kõnetase', target: 'siht',
    len: 'Lause pikkus', err: 'Vead 100 sõna kohta', errHint: 'vähem = parem', voc: 'Erinevaid sõnu 100 sõna kohta', words: 'sõna',
    exam: 'Hinnang tundide salvestuste põhjal, mitte eksam.',
    examMore: 'Üks kuu võib olla veidi parem või halvem — vaata joont tervikuna.',
    thin: 'Kõne arengu hinnang tuleb, kui tunde on rohkem.',
    thinWhy: (n) => `Kõverat näitame alates 5 salvestatud tunnist ja 1500 õpilase sõnast. Praegu: ${n} ${n === 1 ? 'tund' : 'tundi'}.`,
    lead: (from, a, b, target) => `${from[0].toUpperCase()}${from.slice(1)}: ${a === b ? a : `${a} → ${b}`}.${target ? ` Kursuse siht on ${target} (katkendjoon).` : ''}`,
  },
  ru: {
    heading: 'Как растёт речь', changes: 'Что изменилось', chartTitle: 'Примерный уровень речи', target: 'цель',
    len: 'Длина предложения', err: 'Ошибок на 100 слов', errHint: 'меньше = лучше', voc: 'Разных слов на 100 слов', words: 'слов',
    exam: 'Оценка по записям уроков, не экзамен.',
    examMore: 'Один месяц может быть чуть лучше или хуже — смотрите на линию в целом.',
    thin: 'Оценка развития речи появится, когда уроков будет больше.',
    thinWhy: (n) => `График показываем с 5 записанных уроков и 1500 слов ученика. Сейчас: ${n} ${n === 1 ? 'урок' : n >= 2 && n <= 4 ? 'урока' : 'уроков'}.`,
    lead: (from, a, b, target) => `С ${from}: ${a === b ? a : `${a} → ${b}`}.${target ? ` Цель курса — ${target} (пунктир).` : ''}`,
  },
};

export const speechLanguage = (language) => (SPEECH_LANGUAGES.includes(language) ? language : 'ru');
const monthIndex = (key) => Number(String(key).slice(5, 7)) - 1;
const monthEnd = (key) => Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)), 1) - 1;
const keyOf = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };
const nextKey = (key) => { const y = Number(key.slice(0, 4)); const m = Number(key.slice(5, 7)); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };
const round1 = (v) => Math.round(v * 10) / 10;
const num = (v) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

// the words-weighted mean of one measure over the month's lessons (null when none has it)
function mean(lessons, pick) {
  let w = 0;
  let s = 0;
  for (const l of lessons) { const v = num(pick(l.profile)); if (v !== null) { w += l.words; s += l.words * v; } }
  return w ? round1(s / w) : null;
}

/**
 * The family's speech snapshot up to (and including) the report month `month` ('YYYY-MM'), from the learner's raw
 * recordings. `target`: courseTarget(student) or null. → { v, month, thin: true, lessons } or
 * { v, month, thin: false, now, target, months: [{ m, label, score, lessons, len, err, voc }] } (plain numbers only).
 */
export function parentSpeechSnapshot(recordings = [], { month, target = null } = {}) {
  const list = Array.isArray(recordings) ? recordings : [];
  const end = monthEnd(month);
  const overall = speechLevel(list, { at: new Date(end) });
  const thin = { v: SNAPSHOT_VERSION, month, thin: true, lessons: overall.lessons || 0 };
  if (!overall.lessons || overall.preliminary) return thin;
  const { used } = usableLessons(list, new Date(end));
  if (!used.length) return thin;
  const months = [];
  for (let key = keyOf(Math.min(...used.map((l) => l.at))); key <= month; key = nextKey(key)) {
    const own = used.filter((l) => keyOf(l.at) === key);
    if (own.length < MIN_MONTH_LESSONS) continue;
    const lv = speechLevel(list, { at: new Date(monthEnd(key)) });
    if (!lv.lessons || lv.preliminary) continue;
    months.push({ m: key, label: lv.step, score: lv.score, lessons: own.length,
      len: mean(own, (p) => p.sentenceLength?.avg), err: mean(own, (p) => p.errorsPer100),
      voc: mean(own, (p) => (num(p.vocabulary?.ratio) === null ? null : p.vocabulary.ratio * 100)) });
  }
  if (!months.length) return thin;
  return { v: SNAPSHOT_VERSION, month, thin: false, now: months.at(-1).label, target: target?.to && target.to in TARGET_SCORE ? target.to : null, months: months.slice(-MAX_MONTHS) };
}

/** is this a usable stored snapshot (the cabinet reads it from Firestore, so never trust its shape) */
export function validSnapshot(s) {
  return Boolean(s && typeof s === 'object' && (s.thin === true || (Array.isArray(s.months) && s.months.length && s.months.every((p) => /^\d{4}-\d{2}$/.test(String(p?.m)) && Number.isFinite(Number(p?.score))))));
}

const fmt = (v, language, d = 0) => String(d ? round1(v) : Math.round(v)).replace('.', ',');
// „6 → 8”; with one decimal when the whole numbers would be equal
function pair(a, b, language) {
  const whole = Math.round(a) !== Math.round(b);
  return [fmt(a, language, whole ? 0 : 1), fmt(b, language, whole ? 0 : 1)];
}

/** the three lines' first and last value of the months shown: { len: [a, b], … } (null when not measured) */
export function lineEnds(snapshot) {
  const out = {};
  for (const k of ['len', 'err', 'voc']) {
    const pts = (snapshot?.months || []).filter((p) => num(p[k]) !== null);
    out[k] = pts.length ? [pts[0][k], pts.at(-1)[k]] : null;
  }
  return out;
}

/**
 * „Mis muutus”: at most 3 sentences in the parent's language. Sentence length and vocabulary vs the previous month
 * shown, errors vs the first month shown. A change below THRESHOLD is „püsib” (=). Improvements first, then „püsib”,
 * then a soft „worse”. → [{ key, dir: 'up' | 'same' | 'down', text }]
 */
export function speechChanges(snapshot, language = 'ru') {
  const lang = speechLanguage(language);
  const pts = snapshot?.months || [];
  if (snapshot?.thin || pts.length < 2) return [];
  const M = MONTH[lang];
  const last = pts.at(-1);
  const prev = pts.at(-2);
  const first = pts[0];
  const out = [];
  const compare = (key, a, b, better) => {
    if (num(a?.[key]) === null || num(b?.[key]) === null) return null;
    const d = b[key] - a[key];
    if (Math.abs(d) < THRESHOLD[key]) return 'same';
    return (better === 'up' ? d > 0 : d < 0) ? 'up' : 'down';
  };
  const lenDir = compare('len', prev, last, 'up');
  if (lenDir) {
    const [a, b] = pair(prev.len, last.len, lang);
    const inPrev = M.in[monthIndex(prev.m)];
    out.push({ key: 'len', dir: lenDir, text: lang === 'et'
      ? { up: `Räägib pikemate lausetega kui ${inPrev}: keskmiselt ${a} → ${b} sõna.`, same: `Lause pikkus püsib: keskmiselt umbes ${fmt(last.len, lang)} sõna.`, down: `Laused on veidi lühemad kui ${inPrev} (${a} → ${b} sõna) — harjutame pikemalt rääkimist.` }[lenDir]
      : { up: `Говорит более длинными предложениями, чем в ${inPrev}: в среднем ${a} → ${b} слов.`, same: `Длина предложений держится: в среднем около ${fmt(last.len, lang)} слов.`, down: `Предложения чуть короче, чем в ${inPrev} (${a} → ${b} слов) — тренируем говорить развёрнуто.` }[lenDir] });
  }
  const errDir = compare('err', first, last, 'down');
  if (errDir) {
    const [a, b] = pair(first.err, last.err, lang);
    const inFirst = M.in[monthIndex(first.m)];
    const inLast = M.in[monthIndex(last.m)];
    out.push({ key: 'err', dir: errDir, text: lang === 'et'
      ? { up: `Vigu on vähem: ${inFirst} ${a}, ${inLast} ${b} saja sõna kohta.`, same: `Vigade hulk püsib: umbes ${fmt(last.err, lang)} saja sõna kohta.`, down: `Vigu on veidi rohkem kui ${inFirst} (${a} → ${b} saja sõna kohta) — kordame.` }[errDir]
      : { up: `Ошибок меньше: в ${inFirst} ${a}, в ${inLast} ${b} на 100 слов.`, same: `Количество ошибок держится: около ${fmt(last.err, lang)} на 100 слов.`, down: `Ошибок чуть больше, чем в ${inFirst} (${a} → ${b} на 100 слов) — повторяем.` }[errDir] });
  }
  const vocDir = compare('voc', prev, last, 'up');
  if (vocDir) {
    const [a, b] = pair(prev.voc, last.voc, lang);
    const inPrev = M.in[monthIndex(prev.m)];
    out.push({ key: 'voc', dir: vocDir, text: lang === 'et'
      ? { up: `Sõnavara on laiem: erinevaid sõnu ${a} → ${b} saja sõna kohta.`, same: `Sõnavara püsib: erinevaid sõnu umbes sama palju kui ${inPrev}.`, down: `Erinevaid sõnu on veidi vähem kui ${inPrev} — loeme ja kordame sõnu.` }[vocDir]
      : { up: `Словарный запас шире: разных слов ${a} → ${b} на 100.`, same: `Словарный запас держится: разных слов примерно столько же, сколько в ${inPrev}.`, down: `Разных слов чуть меньше, чем в ${inPrev} — читаем и повторяем слова.` }[vocDir] });
  }
  const order = { up: 0, same: 1, down: 2 };
  return out.sort((x, y) => order[x.dir] - order[y.dir]).slice(0, 3);
}

/** the lead sentence: „С сентября: A2 → A2+. Цель курса — B1 (пунктир).” */
export function speechLead(snapshot, language = 'ru') {
  const lang = speechLanguage(language);
  if (snapshot?.thin || !snapshot?.months?.length) return SPEECH_TEXT[lang].thin;
  const first = snapshot.months[0];
  return SPEECH_TEXT[lang].lead(MONTH[lang].from[monthIndex(first.m)], first.label, snapshot.now, snapshot.target);
}

/** every number of the chart as plain text: the image's alt text and the e-mail's text part */
export function speechAltText(snapshot, language = 'ru') {
  const lang = speechLanguage(language);
  const T = SPEECH_TEXT[lang];
  if (snapshot?.thin || !snapshot?.months?.length) return T.thin;
  const M = MONTH[lang];
  const levels = snapshot.months.map((p) => `${M.short[monthIndex(p.m)]} ${p.label}`).join(', ');
  const ends = lineEnds(snapshot);
  const line = (k, label) => (ends[k] ? `${label}: ${pair(ends[k][0], ends[k][1], lang).join(' → ')}` : '');
  return [`${T.chartTitle}: ${levels}${snapshot.target ? ` (${T.target} ${snapshot.target})` : ''}`, line('len', T.len), line('err', T.err), line('voc', T.voc), T.exam].filter(Boolean).join('. ').replace(/\.\./g, '.');
}

// ── the chart: one SVG, 340 px wide, the same in the admin's preview, the family's cabinet and the e-mail (PNG) ──
export const CHART_WIDTH = 340;
const BLUE = '#2563eb';
const INK = '#0f172a';
const MUTED = '#64748b';
const GRID = '#e2e8f0';
const FONT = 'Inter, -apple-system, Segoe UI, Roboto, Arial, sans-serif';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function scale(snapshot) {
  const scores = snapshot.months.map((p) => p.score);
  const goal = snapshot.target ? TARGET_SCORE[snapshot.target] : null;
  const min = Math.min(...scores);
  const max = Math.max(...scores); // the target above the scale is drawn over the top (as in the mockup), not stretched into it
  const lo = [...STEP_STARTS].reverse().find(([s]) => s <= min - 0.05)?.[0] ?? 1.5;
  const hi = STEP_STARTS.find(([s]) => s >= max + 0.05)?.[0] ?? 4.3;
  return { lo, hi, goal, ticks: STEP_STARTS.filter(([s]) => s >= lo && s <= hi) };
}

/** → the SVG markup (a string), or '' for a thin snapshot */
export function speechChartSvg(snapshot, language = 'ru') {
  if (!validSnapshot(snapshot) || snapshot.thin) return '';
  const lang = speechLanguage(language);
  const T = SPEECH_TEXT[lang];
  const M = MONTH[lang];
  const W = CHART_WIDTH;
  const left = 40;
  const right = W - 24;
  const pts = snapshot.months;
  const n = pts.length;
  const x = (i) => (n > 1 ? left + 12 + (i / (n - 1)) * (right - left - 24) : (left + right) / 2);
  const { lo, hi, goal, ticks } = scale(snapshot);
  const top = 58;
  const bottom = 178;
  const y = (s) => top + (1 - (s - lo) / (hi - lo)) * (bottom - top);
  const parts = [];
  parts.push(`<text x="16" y="22" font-size="13" font-weight="700" fill="${INK}">${esc(T.chartTitle)}</text>`);
  for (const [s, label] of ticks) {
    parts.push(`<line x1="${left}" x2="${right}" y1="${y(s).toFixed(1)}" y2="${y(s).toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`);
    parts.push(`<text x="${left - 6}" y="${(y(s) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="${MUTED}">${esc(label)}</text>`);
  }
  if (goal !== null) {
    const gy = goal <= hi ? y(goal) : top - 14;
    parts.push(`<line x1="${left}" x2="${right - 44}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>`);
    parts.push(`<text x="${right}" y="${(gy + 4).toFixed(1)}" font-size="11" font-weight="700" text-anchor="end" fill="${INK}">${esc(`${T.target} ${snapshot.target}`)}</text>`);
  }
  if (n > 1) parts.push(`<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.score).toFixed(1)}`).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`);
  pts.forEach((p, i) => {
    parts.push(`<circle cx="${x(i).toFixed(1)}" cy="${y(p.score).toFixed(1)}" r="6" fill="${BLUE}"/>`);
    parts.push(`<text x="${x(i).toFixed(1)}" y="${(bottom + 18).toFixed(1)}" font-size="11" text-anchor="middle" fill="${INK}">${esc(M.short[monthIndex(p.m)])}</text>`);
  });
  const lastI = n - 1;
  parts.push(`<text x="${Math.min(x(lastI), right - 10).toFixed(1)}" y="${(y(pts[lastI].score) - 12).toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" fill="${BLUE}">${esc(pts[lastI].label)}</text>`);
  // the three small lines
  const ends = lineEnds(snapshot);
  const rows = [['len', T.len, T.words], ['err', T.err, ''], ['voc', T.voc, '']].filter(([k]) => ends[k]);
  let rowTop = bottom + 34;
  for (const [k, label, unit] of rows) {
    const vals = pts.map((p) => num(p[k]));
    const have = vals.filter((v) => v !== null);
    const vMin = Math.min(...have);
    const vMax = Math.max(...have);
    const ry = (v) => rowTop + 34 - (vMax > vMin ? (v - vMin) / (vMax - vMin) : 0.5) * 20;
    const [a, b] = pair(ends[k][0], ends[k][1], lang);
    parts.push(`<line x1="16" x2="${W - 16}" y1="${rowTop - 6}" y2="${rowTop - 6}" stroke="${GRID}" stroke-width="1"/>`);
    parts.push(`<text x="16" y="${rowTop + 8}" font-size="11.5" font-weight="700" fill="${INK}">${esc(label)}${k === 'err' ? `<tspan font-weight="400" fill="${MUTED}"> · ${esc(T.errHint)}</tspan>` : ''}</text>`);
    parts.push(`<text x="${W - 16}" y="${rowTop + 8}" font-size="12.5" font-weight="700" text-anchor="end" fill="${INK}">${esc(`${a} → ${b}`)}${unit ? `<tspan font-size="11" font-weight="400" fill="${MUTED}"> ${esc(unit)}</tspan>` : ''}</text>`);
    const line = vals.map((v, i) => (v === null ? null : [x(i), ry(v)])).filter(Boolean);
    if (line.length > 1) parts.push(`<path d="${line.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')}" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
    line.forEach(([px, py], i) => parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${i === line.length - 1 ? 3.5 : 2.5}" fill="${i === line.length - 1 ? BLUE : INK}"/>`));
    rowTop += 50;
  }
  parts.push(`<text x="16" y="${rowTop + 6}" font-size="10.5" fill="${MUTED}">${esc(T.exam)}</text>`);
  const H = rowTop + 16;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}"><rect width="${W}" height="${H}" fill="#ffffff"/>${parts.join('')}</svg>`;
}

/** the chart as an <img> source */
export const speechChartUrl = (snapshot, language) => {
  const svg = speechChartSvg(snapshot, language);
  return svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : '';
};

/** the speech part as plain text for the message (the copy / conversation text and the e-mail's text part) */
export function speechMessage(snapshot, changes, language = 'ru') {
  const lang = speechLanguage(language);
  const T = SPEECH_TEXT[lang];
  if (!validSnapshot(snapshot)) return null;
  if (snapshot.thin) return { heading: T.heading, lines: [T.thin] };
  const list = (Array.isArray(changes) ? changes : speechChanges(snapshot, lang)).filter((c) => String(c?.text || '').trim());
  return { heading: T.heading, lines: [speechLead(snapshot, lang), ...list.map((c) => `• ${String(c.text).trim()}`), T.exam] };
}

// ── the teacher's comment instead of the chart (owner 2026-12-09: no speech chart / curve / level for the family yet) ──
// PARENT_SPEECH_CHART = false: the letter and the family's cabinet carry no chart and no level, only two short texts the
// admin / teacher writes in the preview — „Mis läks paremaks” and „Mida edasi harjutada” — prefilled from „Mis muutus”.
// They travel in the same `changes` field (keys „better” / „next”), so parentSpeech, firestore.rules and the e-mail
// function stay as they are. The chart code above stays: true switches it back on.
export const PARENT_SPEECH_CHART = false;
export const NOTE_MAX = 240;
export const NOTES_TEXT = {
  et: { heading: 'Kõne: õpetaja kommentaar', better: 'Mis läks paremaks', next: 'Mida edasi harjutada', hint: { better: 'Nt: räägib julgemalt ja pikemate lausetega.', next: 'Nt: tegusõna teisel kohal lause alguses.' }, empty: 'Õpetaja kommentaar kõne kohta tuleb koos kuu kokkuvõttega.' },
  ru: { heading: 'Речь: комментарий преподавателя', better: 'Что стало лучше', next: 'Над чем работать дальше', hint: { better: 'Напр.: говорит смелее, более длинными предложениями.', next: 'Напр.: порядок слов — глагол на втором месте.' }, empty: 'Комментарий преподавателя о речи придёт вместе с итогами месяца.' },
};

// whole sentences joined while they fit into NOTE_MAX characters
function fit(texts) {
  let out = '';
  for (const t of texts.map((x) => String(x || '').trim()).filter(Boolean)) {
    const next = out ? `${out} ${t}` : t;
    if (next.length > NOTE_MAX) break;
    out = next;
  }
  return out;
}

/**
 * the two comment texts from stored or drafted `changes`: the keys „better” / „next” when the teacher wrote them,
 * otherwise „Mis muutus” sentences sorted by direction (up / same → better, down → next) → { better, next }
 */
export function teacherNotes(changes = []) {
  const list = (Array.isArray(changes) ? changes : []).filter((c) => c && String(c.text || '').trim());
  const own = (key) => list.find((c) => c.key === key);
  if (own('better') || own('next')) return { better: String(own('better')?.text || '').trim(), next: String(own('next')?.text || '').trim() };
  return { better: fit(list.filter((c) => c.dir !== 'down').map((c) => c.text)), next: fit(list.filter((c) => c.dir === 'down').map((c) => c.text)) };
}

/** the comment as `changes` rows for parentSpeech / the e-mail function (empty texts left out) */
export function notesChanges(notes = {}) {
  return [['better', 'up'], ['next', 'same']]
    .map(([key, dir]) => ({ key, dir, text: String(notes?.[key] || '').trim().slice(0, NOTE_MAX) }))
    .filter((c) => c.text);
}

/** the comment as the letter's speech part { heading, lines }, or null when both texts are empty */
export function notesMessage(notes = {}, language = 'ru') {
  const T = NOTES_TEXT[speechLanguage(language)];
  const rows = notesChanges(notes);
  if (!rows.length) return null;
  return { heading: T.heading, lines: rows.map((c) => `${T[c.key]}: ${c.text}`) };
}
