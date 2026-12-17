// Vocabulary wheel („Sõnavararatas”, owner OK 2026-12-18, docs/VOCAB_WHEEL.md): pure view model of the document
// `learnerVocabWheel/{studentId}` (tools/lesson-transcriber/vocab_wheel.py). Sectors = Harno exam topics, rings = word
// levels. Nothing here reads or writes the database.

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

const daysBetween = (from, to) => {
  const a = Date.parse(String(from || '').slice(0, 10)); const b = Date.parse(String(to || '').slice(0, 10));
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY_MS) : Infinity;
};

// one word's weight: more lessons count more (up to 3), a word not said for RECENT_DAYS counts 0.6
export const wordWeight = (w) => (0.5 + 0.5 * Math.min(w.n || 0, 3) / 3) * (w.days <= RECENT_DAYS ? 1 : 0.6);

/**
 * doc → { sectors: [{ key, name, harno, words, old, recent, passive, unsure, intents, cells: {A2…C1, OUT}, sat: {…},
 * score, last, state }], next, general, noTopicIntents, coverage, lessons, from, to } or null without words.
 * state: 'none' (no word), 'thin' (< 5 words or none in RECENT_DAYS), 'ok'. next = the sector most in need: lowest
 * score, an unmet intent counts as −3.
 */
export function vocabWheelView(doc, now = new Date()) {
  if (!doc || !Array.isArray(doc.words)) return null;
  const today = (doc.today || now.toISOString()).slice(0, 10);
  const by = Object.fromEntries(SECTORS.map((s) => [s.key, { ...s, words: [], passive: [], unsure: [], intents: [],
    cells: { A2: [], B1: [], B2: [], C1: [], OUT: [] } }]));
  for (const raw of doc.words) {
    const b = by[raw.s];
    if (!b) continue;
    const w = { ...raw, days: daysBetween(raw.last, today) };
    b.words.push(w);
    (b.cells[w.l] || b.cells.OUT).push(w);
  }
  for (const p of doc.passive || []) if (by[p.s]) by[p.s].passive.push(p);
  for (const u of doc.unsure || []) if (by[u.s]) by[u.s].unsure.push(u);
  for (const it of doc.intents || []) if (by[it.s]) by[it.s].intents.push(it);
  const sectors = SECTORS.map((s) => {
    const b = by[s.key];
    b.words.sort((x, y) => y.n - x.n || String(y.last).localeCompare(String(x.last)) || x.w.localeCompare(y.w));
    b.recent = b.words.filter((w) => w.days <= RECENT_DAYS);
    b.old = b.words.filter((w) => w.days > RECENT_DAYS);
    b.sat = Object.fromEntries(Object.entries(b.cells).map(([lv, ws]) => [lv,
      Math.min(1, ws.reduce((a, w) => a + wordWeight(w), 0) / (lv === 'A2' ? 10 : 5))]));
    b.score = b.words.reduce((a, w) => a + wordWeight(w), 0);
    b.last = b.words.map((w) => w.last).filter(Boolean).sort().pop() || '';
    b.state = !b.words.length ? 'none' : b.words.length < 5 || !b.recent.length ? 'thin' : 'ok';
    return b;
  });
  const next = [...sectors].sort((a, c) => (a.score - 3 * a.intents.length) - (c.score - 3 * c.intents.length))[0];
  return {
    sectors, next, general: doc.general || 0, noTopicIntents: (doc.intents || []).filter((i) => !by[i.s]).length,
    coverage: doc.coverage || {}, lessons: doc.lessons || 0, from: doc.from || '', to: doc.to || '', updatedAt: doc.updatedAt || '',
  };
}

// one line for „Enne tundi”: the sector to bring into the next lesson
export function nextSectorLine(view) {
  if (!view?.next) return '';
  const n = view.next;
  const said = n.words.length ? `${n.words.length} sõna kõnes${n.last ? `, viimati ${n.last.slice(8, 10)}.${n.last.slice(5, 7)}` : ''}` : 'pole sellest rääkinud';
  return `Õhuke teema: ${n.name} — ${said}${n.intents.length ? `, ${n.intents.length}× ei leidnud sõna` : ''}.`;
}
