// A FICTIONAL vocabulary wheel (docs/VOCAB_WHEEL.md) for the lab page: invented words, counts and dates, no learner.
const SAID = {
  PAEV: 'päev hommik õhtu nädal tund kell tavaliselt alati puhkama magama minut aasta',
  HARI: 'kool õpetaja sõna keel kodutöö ülesanne lause eksam kursus õppima kirjutama',
  REIS: 'buss rong auto pilet reis takso lennuk kohver piir',
  TOO: 'töö töötama firma kolleeg palk tööandja amet',
  KODU: 'kodu korter maja tuba köök remont aed',
  SUHE: 'pere ema laps naaber sõber vend',
  YMB: 'linn tänav pank park raamatukogu',
  OST: 'pood raha hind ostma',
  TEEN: 'telefon vorm dokument registreerima',
  TERV: 'arst pea haige',
  VABA: 'raamat sport kontsert',
  ILM: 'ilm mets',
  TOIT: 'toit',
  ISIK: '',
};
const B1 = new Set(['kursus', 'kohver', 'palk', 'tööandja', 'remont', 'registreerima', 'eksam']);
const B2 = new Set(['tööandja']);

export function vocabWheelFixture() {
  const words = [];
  Object.entries(SAID).forEach(([s, list], si) => list.split(' ').filter(Boolean).forEach((w, i) => {
    const n = 1 + ((si + i * 3) % 5);
    const day = 1 + ((si * 7 + i * 5) % 58);
    const last = new Date(Date.UTC(2026, 9, 20) + day * 86400000).toISOString().slice(0, 10);
    words.push({ w, s, l: B2.has(w) ? 'B2' : B1.has(w) ? 'B1' : 'A2', n, last });
  }));
  return {
    today: '2026-12-18', lessons: 12, from: '2026-10-20', to: '2026-12-16', general: 240, updatedAt: '2026-12-18T03:00:00Z',
    words,
    passive: [{ w: 'leib', s: 'TOIT', src: 'leht' }, { w: 'piim', s: 'TOIT', src: 'harjuta' }, { w: 'nimi', s: 'ISIK', src: 'leht' }, { w: 'aadress', s: 'ISIK', src: 'harjuta' }],
    intents: [
      { s: 'TOIT', ru: 'вкусно, как дома', et: 'Maitsev nagu kodus.', date: '2026-12-02', conf: 'high', cefr: 'A2' },
      { s: 'ISIK', ru: 'место жительства', et: 'Elukoht.', date: '2026-11-20', conf: 'medium', cefr: 'A2' },
      { s: 'TEEN', ru: 'очередь к врачу', et: 'Järjekord.', date: '2026-12-10', conf: 'low', cefr: 'B1' },
      { s: null, ru: 'разрешение', et: 'Luba.', date: '2026-12-11', conf: 'high', cefr: 'B1' },
    ],
    unsure: [{ w: 'juust', s: 'TOIT' }],
    coverage: { lemmas: 420, lemmasLeveled: 396, lemmasSectored: 124, unsureOnly: 40 },
  };
}
