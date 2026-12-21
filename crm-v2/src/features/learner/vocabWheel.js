// Vocabulary wheel („Sõnavararatas”, owner OK 2026-12-18, docs/VOCAB_WHEEL.md): pure view model of the document
// `learnerVocabWheel/{studentId}` (tools/lesson-transcriber/vocab_wheel.py). Sectors = Harno exam topics, rings = word
// levels. Nothing here reads or writes the database.

import { stateWeight } from './vocabWheelCare.js';

export const SECTORS = [
  { key: 'ISIK', name: 'Mina ja isikuandmed', harno: 'isikuandmed' },
  { key: 'SUHE', name: 'Pere ja suhted', harno: 'suhted teiste inimestega' },
  { key: 'KODU', name: 'Maja ja kodu', harno: 'maja ja kodu' },
  { key: 'YMB', name: 'Ümbrus ja kohad', harno: 'ümbruskond + kohad' },
  { key: 'PAEV', name: 'Igapäevaelu', harno: 'igapäevaelu' },
  { key: 'VABA', name: 'Vaba aeg ja kultuur', harno: 'vaba aeg ja meelelahutus' },
  { key: 'REIS', name: 'Reisimine', harno: 'reisimine' },
  { key: 'TERV', name: 'Tervis ja keha', harno: 'tervis ja kehahooldus' },
  { key: 'HARI', name: 'Haridus ja keel', harno: 'haridus + keel' },
  { key: 'OST', name: 'Ostud ja raha', harno: 'sisseostude tegemine' },
  { key: 'TEEN', name: 'Teenused', harno: 'teenused' },
  { key: 'TOIT', name: 'Söök ja jook', harno: 'söök ja jook' },
  { key: 'ILM', name: 'Ilm ja loodus', harno: 'ilm' },
  { key: 'TOO', name: 'Töö ja ühiskond', harno: 'töö ja avalik elu (B1–C1)' },
];
export const RINGS = ['A2', 'B1', 'B2', 'C1'];
export const RECENT_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
// time windows (owner 2026-12-18: see the vocabulary grow): the last 4 weeks, the 4 weeks before, all the time
export const WINDOWS = [
  { key: 'last4', label: 'Viimased 4 nädalat' },
  { key: 'prev4', label: 'Eelmised 4 nädalat' },
  { key: 'all', label: 'Kogu aeg' },
];
const shiftDay = (day, days) => new Date(Date.parse(day) + days * DAY_MS).toISOString().slice(0, 10);

// [from, to] of a window (both inclusive, YYYY-MM-DD); all = ['', today]
export function windowRange(key, today) {
  if (key === 'last4') return [shiftDay(today, -27), today];
  if (key === 'prev4') return [shiftDay(today, -55), shiftDay(today, -28)];
  return ['', today];
}

// an ACTIVE word: said on his own in at least 2 different lessons (up to the window's end); the date it became active.
// `d` holds one date per lesson (document version 3), so two lessons on one day count as two.
export const activeSince = (dates = []) => { const d = [...dates].filter(Boolean).sort(); return d.length >= 2 ? d[1] : ''; };

// a word as seen in a window: lessons and last date inside it, active by its lessons up to the window's end
function inWindow(w, [from, to]) {
  if (!Array.isArray(w.d)) return from ? null : { ...w, active: (w.n || 0) >= 2 };   // version 1 document: no dates
  const upTo = w.d.filter((d) => d <= to);
  const inside = upTo.filter((d) => d >= from);
  if (!inside.length) return null;
  return { ...w, n: inside.length, last: inside[inside.length - 1], active: upTo.length >= 2, activeSince: activeSince(upTo) };
}

const daysBetween = (from, to) => {
  const a = Date.parse(String(from || '').slice(0, 10)); const b = Date.parse(String(to || '').slice(0, 10));
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY_MS) : Infinity;
};

// growth needs a warm-up: in the first WARMUP_DAYS of the stored series every word he already knew turns „new” on its
// 2nd lesson, so growth is counted only after it (Astra review 2026-12-18, docs/VOCAB_WHEEL.md)
export const WARMUP_DAYS = 28;
const mondayOf = (day) => { const t = new Date(`${day}T00:00:00Z`); return shiftDay(day, -((t.getUTCDay() + 6) % 7)); };
// an intent from the bank is a guess (speech recognition + a model) until a teacher confirms it: unconfirmed ones only
// ask the teacher to check („Kontrolli”) and weigh 0 in the next-sector choice, confirmed ones 3 (Astra 2026-12-18)
export const intentWeight = (it) => (it?.confirmed ? 3 : 0);

// one word's weight: more lessons count more (up to 3), a word not said for RECENT_DAYS before the window's end counts 0.6
export const wordWeight = (w) => (0.5 + 0.5 * Math.min(w.n || 0, 3) / 3) * (w.days <= RECENT_DAYS ? 1 : 0.6);

/**
 * doc → { sectors: [{ key, name, harno, words, old, recent, passive, unsure, intents, cells: {A2…C1, OUT}, sat: {…},
 * score, last, state }], next, general, noTopicIntents, coverage, lessons, from, to } or null without words.
 * state: 'none' (no word), 'thin' (< 5 words or none in RECENT_DAYS), 'ok'. next = the sector most in need: lowest
 * score, a confirmed intent counts −3; an unconfirmed one („kontrolli”) does not move the choice.
 */
export function vocabWheelView(doc, now = new Date(), windowKey = 'all', { states = null } = {}) {
  // `states` (vocabWheelCare.intentStates): the teacher's answers — set-aside intents disappear, closed ones weigh 0
  const weightOf = (it) => (states ? stateWeight(states[it.id]) : intentWeight(it));
  if (!doc || !Array.isArray(doc.words)) return null;
  const today = (doc.today || now.toISOString()).slice(0, 10);
  const range = windowRange(windowKey, today);
  const inRange = (day) => String(day || '') >= range[0] && String(day || '') <= range[1];
  const warmEnd = doc.from ? shiftDay(String(doc.from).slice(0, 10), WARMUP_DAYS) : '';
  const growFrom = range[0] > warmEnd ? range[0] : warmEnd;   // growth counts from here (the window start or the warm-up end)
  const inGrowth = (day) => Boolean(day) && day >= growFrom && day <= range[1];
  const by = Object.fromEntries(SECTORS.map((s) => [s.key, { ...s, words: [], passive: [], unsure: [], intents: [],
    cells: { A2: [], B1: [], B2: [], C1: [], OUT: [] } }]));
  for (const raw of doc.words) {
    const b = by[raw.s];
    const seen = b ? inWindow(raw, range) : null;
    if (!seen) continue;
    const w = { ...seen, days: daysBetween(seen.last, range[1]) };   // recency from the window's END, not from today
    b.words.push(w);
    (b.cells[w.l] || b.cells.OUT).push(w);
  }
  for (const p of doc.passive || []) if (by[p.s]) by[p.s].passive.push(p);
  for (const u of doc.unsure || []) if (by[u.s]) by[u.s].unsure.push(u);
  const intents = (doc.intents || []).filter((it) => inRange(it.date) && states?.[it.id]?.state !== 'dismissed');
  for (const it of intents) if (by[it.s]) by[it.s].intents.push(it);
  const sectors = SECTORS.map((s) => {
    const b = by[s.key];
    b.words.sort((x, y) => y.n - x.n || String(y.last).localeCompare(String(x.last)) || x.w.localeCompare(y.w));
    b.recent = b.words.filter((w) => w.days <= RECENT_DAYS);
    b.active = b.words.filter((w) => w.active);
    // growth: words that became active inside the window (their 2nd lesson falls in it) after the warm-up
    b.grown = b.words.filter((w) => inGrowth(w.activeSince));
    b.old = b.words.filter((w) => w.days > RECENT_DAYS);
    b.sat = Object.fromEntries(Object.entries(b.cells).map(([lv, ws]) => [lv,
      Math.min(1, ws.reduce((a, w) => a + wordWeight(w), 0) / (lv === 'A2' ? 10 : 5))]));
    b.score = b.words.reduce((a, w) => a + wordWeight(w), 0);
    b.last = b.words.map((w) => w.last).filter(Boolean).sort().pop() || '';
    b.state = !b.words.length ? 'none' : b.words.length < 5 || !b.recent.length ? 'thin' : 'ok';
    return b;
  });
  const need = (b) => b.score - b.intents.reduce((a, it) => a + weightOf(it), 0);
  const next = [...sectors].sort((a, c) => need(a) - need(c))[0];
  // what the counted span holds: lessons (document v4 `lessonDates`, one date per lesson) and calendar days
  const growDays = growFrom && growFrom <= range[1] ? daysBetween(growFrom, range[1]) + 1 : 0;
  const growLessons = Array.isArray(doc.lessonDates) && growDays ? doc.lessonDates.filter((d) => inGrowth(String(d).slice(0, 10))).length : null;
  const growth = sectors.filter((b) => b.grown.length).map((b) => ({ key: b.key, name: b.name, count: b.grown.length }))
    .sort((a, c) => c.count - a.count);
  // weekly bars from the same words as the growth line: one bar per calendar week of the counted span (zeros too)
  const weeks = [];
  if (growFrom && growFrom <= range[1]) {
    const per = {};
    for (const b of sectors) for (const w of b.grown) { const m = mondayOf(w.activeSince); per[m] = (per[m] || 0) + 1; }
    for (let m = mondayOf(growFrom); m <= range[1]; m = shiftDay(m, 7)) weeks.push({ week: m, start: m < growFrom ? growFrom : m, newActive: per[m] || 0 });
  }
  return {
    sectors, next, window: windowKey, range, growth, grownTotal: growth.reduce((a, g) => a + g.count, 0), weeks,
    growFrom, growthOpen: Boolean(growFrom) && growFrom <= range[1], growDays, growLessons,
    activeTopic: sectors.reduce((a, b) => a + b.active.length, 0),
    general: doc.general || 0, noTopicIntents: intents.filter((i) => !by[i.s]).length,
    coverage: doc.coverage || {}, lessons: doc.lessons || 0, from: doc.from || '', to: doc.to || '', updatedAt: doc.updatedAt || '',
  };
}

// „+12 uut korduvat teemasõna: Töö ja ühiskond +5 …” — topic words first said in a 2nd lesson inside the window ('' for
// „kogu aeg”). Not „learned words”: he may have known them before (docs/VOCAB_WHEEL.md).
const DMY = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}` : '');
export function growthLine(view, max = 3) {
  if (!view || view.window === 'all') return '';
  if (!view.growthOpen) return `Kasvu veel ei näita: vaatluse esimesed ${WARMUP_DAYS} päeva (kuni ${DMY(view.growFrom)}) lähevad soojenduseks.`;
  const from = view.growFrom > view.range[0] ? ` (alates ${DMY(view.growFrom)})` : '';
  if (!view.grownTotal) return `Uusi korduvaid teemasõnu selles vahemikus pole${from}.`;
  const parts = view.growth.slice(0, max).map((g) => `${g.name} +${g.count}`);
  return `+${view.grownTotal} uut korduvat teemasõna${from}: ${parts.join(', ')}${view.growth.length > max ? ' …' : '.'}`;
}

// „5 tundi, 22 päeva” — what a window's growth was counted over (after the warm-up); lessons only from v4 documents
export function spanText(view) {
  if (!view?.growthOpen) return 'soojendus';
  const n = view.growLessons;
  return `${n === null || n === undefined ? '' : `${n} ${n === 1 ? 'tund' : 'tundi'}, `}${view.growDays} ${view.growDays === 1 ? 'päev' : 'päeva'}`;
}

/** „Arvestatud: viimased 4 näd. 5 tundi, 22 päeva · eelmised 4 näd. 3 tundi, 28 päeva.” — both windows of the comparison */
export function spansLine(last4, prev4) {
  if (!last4 || !prev4) return '';
  return `Arvestatud: viimased 4 näd. ${spanText(last4)} · eelmised 4 näd. ${spanText(prev4)}.`;
}

// one line for „Enne tundi”: the sector to bring into the next lesson
export function nextSectorLine(view) {
  if (!view?.next) return '';
  const n = view.next;
  const said = n.words.length ? `${n.words.length} sõna kõnes${n.last ? `, viimati ${n.last.slice(8, 10)}.${n.last.slice(5, 7)}` : ''}` : 'pole sellest rääkinud';
  // the line ends with the question when there is one („sõna?”), else with a full stop — never „?.”
  return `Õhuke teema: ${n.name} — ${said}${n.intents.length ? `; ${n.intents.length}× kontrolli: ei leidnud sõna?` : '.'}`;
}
