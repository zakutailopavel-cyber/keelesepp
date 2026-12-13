// „Tunni hinnang” (owner 2026-12-08: „анализ урока … понятный вывод”): one recorded lesson judged on four big criteria
// from what is already counted (lessonTrend.js row), with one sentence and one next step for the teacher. The lesson
// is also compared with the learner's own earlier lessons (better / worse than usual). Nothing new is measured or
// written; staff only, like the lesson analysis it opens.

// each criterion: how its value maps to a band (great → alarm); `down` = lower is better
export const CRITERIA = [
  { key: 'share', label: 'Õpilase osa kõnest', unit: '%', better: 'up', steps: [50, 40, 30, 20] },
  { key: 'utterance', label: 'Lausungi pikkus', unit: ' sõna', better: 'up', steps: [8, 6, 4, 2.5] },
  { key: 'per100', label: 'Vigu 100 sõna kohta', unit: '', better: 'down', steps: [3, 6, 10, 15] },
  { key: 'questions', label: 'Õpilase küsimusi', unit: '', better: 'up', steps: [4, 2, 1, 0.5] },
];
const BAND = [
  { key: 'great', label: 'Väga hea' }, { key: 'good', label: 'Hea' }, { key: 'ok', label: 'Rahuldav' },
  { key: 'weak', label: 'Nõrk' }, { key: 'alarm', label: 'Vajab tähelepanu' },
];
export function bandFor(criterion, value) {
  if (value === null || value === undefined) return null;
  const at = criterion.steps.findIndex((step) => (criterion.better === 'down' ? value <= step : value >= step));
  return BAND[at === -1 ? BAND.length - 1 : at];
}

// the next lesson's one change when this criterion is the weakest
export const LESSON_NEXT = {
  share: 'Õpetaja räägib vähem: avatud küsimused („Miks?”, „Kuidas?”), oota vastust, lase õpilasel jutustada.',
  utterance: 'Küsi küsimusi, millele ei saa vastata ühe sõnaga; palu vastust pikendada („Räägi veel…”, „Sest…”).',
  per100: 'Tunni algus 5–10 min selle tunni vigade kordamist; kodus tööleht vigadest (nupp allpool).',
  questions: 'Anna õpilasele roll, kus tema küsib (intervjuu, rollimäng, „küsi minult 3 küsimust”).',
};

const round1 = (n) => Math.round(n * 10) / 10;
const num = (n) => String(n).replace('.', ',');
const valueOf = (row, key) => (key === 'questions' ? row.questions ?? null : row[key] ?? null);

/**
 * row: this lesson's lessonTrend() row (+ `questions`, the learner's questions in the lesson);
 * earlier: the learner's earlier rows (oldest first). → { criteria, weakest, strongest, next, tone, verdict, compared }
 */
export function lessonVerdict(row, earlier = []) {
  if (!row || !row.words) {
    return { criteria: [], weakest: null, strongest: null, next: '', tone: 'none', verdict: 'Õpilane rääkis tunnis liiga vähe, et tundi hinnata.', compared: 0 };
  }
  const last = earlier.slice(-5);
  const criteria = CRITERIA.map((c) => {
    const value = valueOf(row, c.key);
    const band = bandFor(c, value);
    const past = last.map((r) => valueOf(r, c.key)).filter((v) => v !== null && v !== undefined);
    const usual = past.length >= 2 ? round1(past.reduce((n, v) => n + v, 0) / past.length) : null;
    // a change counts when it is at least a tenth of the usual value (and not 0 → 0)
    let change = null;
    if (usual !== null && value !== null && Math.abs(value - usual) >= Math.max(0.5, Math.abs(usual) * 0.1)) {
      change = (value > usual) === (c.better === 'up') ? 'better' : 'worse';
    }
    return { ...c, value, band, usual, change };
  });
  const rank = (c) => BAND.findIndex((b) => b.key === c.band?.key);
  const known = criteria.filter((c) => c.band);
  const sorted = [...known].sort((a, b) => rank(b) - rank(a));
  const weakest = sorted.length && rank(sorted[0]) >= 3 ? sorted[0] : sorted.find((c) => c.change === 'worse' && rank(c) >= 2) || null;
  const strongest = [...known].sort((a, b) => rank(a) - rank(b)).find((c) => rank(c) <= 1 && c !== weakest) || null;
  const tone = !known.length ? 'none' : known.some((c) => rank(c) === 4) ? 'alarm' : weakest ? 'watch' : 'good';
  const better = criteria.filter((c) => c.change === 'better').map((c) => c.label.toLowerCase());
  const worse = criteria.filter((c) => c.change === 'worse').map((c) => c.label.toLowerCase());

  const show = (c) => `${num(c.value)}${c.unit}`;
  const parts = [];
  const share = criteria[0]; const utter = criteria[1]; const errors = criteria[2];
  parts.push(`Õpilane rääkis ${show(share)} tunni kõnest, keskmine lausung ${show(utter)}${errors.value !== null ? `, ${num(errors.value)} viga 100 sõna kohta` : ''}.`);
  if (better.length) parts.push(`Tavalisest parem: ${better.join(', ')}.`);
  if (worse.length) parts.push(`Tavalisest halvem: ${worse.join(', ')}.`);
  if (weakest) parts.push(`Peamine mure: ${weakest.label.toLowerCase()} (${weakest.band.label.toLowerCase()}).`);
  else if (strongest) parts.push(`Tugev külg: ${strongest.label.toLowerCase()}.`);
  return {
    criteria, weakest, strongest, tone, verdict: parts.join(' '), compared: last.length,
    next: weakest ? LESSON_NEXT[weakest.key] : 'Tund oli tasakaalus: järgmises tunnis tõsta raskust (pikem tekst, keerulisem teema).',
  };
}

// „Tunni analüüs” (owner OK 2026-12-09, docs/review/tunnianaluus-mockup-2026-12.html): the same verdict in plain words,
// without numbers — what went well (the strongest criteria) and the main worry. Built only from lessonVerdict()'s own
// bands, so the sentence and the tiles never disagree.
export const PLAIN_GOOD = {
  share: 'rääkis rohkem kui pool tunnist', utterance: 'rääkis pikkade lausetega', per100: 'tegi vähe vigu', questions: 'küsis ise küsimusi',
};
export const PLAIN_WEAK = {
  share: 'rääkis tunnis vähe', utterance: 'vastas lühidalt', per100: 'tegi palju vigu', questions: 'ei küsinud ise küsimusi',
};
export function plainVerdict(verdict, name = 'Õpilane') {
  const who = String(name || '').trim() || 'Õpilane';
  if (!verdict?.criteria?.length) return `${who} rääkis tunnis liiga vähe, et tundi hinnata.`;
  const good = verdict.criteria
    .filter((c) => c.band && (c.band.key === 'great' || c.band.key === 'good') && c !== verdict.weakest)
    // the share only reads „more than half” when it really is
    .filter((c) => c.key !== 'share' || c.value > 50)
    .sort((a, b) => (a.band.key === 'great' ? 0 : 1) - (b.band.key === 'great' ? 0 : 1))
    .slice(0, 2)
    .map((c) => PLAIN_GOOD[c.key]);
  const weak = verdict.weakest ? PLAIN_WEAK[verdict.weakest.key] : '';
  if (good.length && weak) return `${who} ${good.join(' ja ')}, aga ${weak}.`;
  if (good.length) return `${who} ${good.join(' ja ')}.`;
  if (weak) return `${who} ${weak}.`;
  return `${who} töötas tunnis ühtlaselt.`;
}
