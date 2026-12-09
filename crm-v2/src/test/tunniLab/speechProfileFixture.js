// A FICTIONAL learner's `analysis.profile` (the shape of tools/lesson-transcriber/profile.py, version 1) for the tests
// and the „Tunni analüüs” lab page. Invented sentences only — never a real transcript (the repository is public).
export function fictionalProfile({ avg = 6.2, share = 24, caseKinds = 8, v2 = 16, words = 367, per100 = 9.3 } = {}) {
  return {
    version: 1, engine: 'estnltk-1.7.5-vabamorf', lines: 59, sentences: 59, words,
    sentenceLength: { avg, max: 11, long: 9 },
    subordinate: { et: 4, kui: 2, sest: 3, misKes: 2, sentences: 14, share },
    cases: { nimetav: 120, osastav: 24, seesütlev: 16, alalütlev: 13, alaleütlev: 5, kaasaütlev: 4, sisseütlev: 3, omastav: 30 }, caseKinds,
    tenses: { olevik: 34, lihtminevik: 40, täisminevik: 2, enneminevik: 0, tingiv: 0 }, tenseKinds: 3,
    infinitive: { ma: 10, da: 6 }, questions: 1, negations: 9,
    vocabulary: { lemmas: 126, ratio: 0.48, levels: { A1: 322, A2: 19, B1: 15 } },
    errors: [
      { kind: 'v2', label: 'sõnajärg (V2)', count: v2, examples: [{ said: 'Laupäeval me sõitsime Tartu.', evidence: 'Laupäeval me sõitsime', startMs: 134000 }] },
      { kind: 'inf', label: 'ma-/da-vorm', count: 4, examples: [{ said: 'Siis ma pidin koju minna.', evidence: 'pidin … minna', startMs: 1180000 }] },
      { kind: 'num', label: 'arvsõna + osastav', count: 3, examples: [{ said: 'Me ostsime kaks saiad.', evidence: 'kaks saiad', startMs: 600000 }] },
    ],
    errorCount: 34, errorsPer100: per100,
    map: [
      { key: 'olevik', name: 'Olevik', uses: 34, errors: 1, state: 'uses' },
      { key: 'lihtminevik', name: 'Lihtminevik', uses: 40, errors: 1, state: 'uses' },
      { key: 'taisminevik', name: 'Täisminevik', uses: 2, errors: 1, state: 'errors' },
      { key: 'eitus', name: 'Eitus (ei + vorm)', uses: 9, errors: 1, state: 'uses' },
      { key: 'infinitiiv', name: 'ma-/da-vorm', uses: 10, errors: 4, state: 'errors' },
      { key: 'v2', name: 'Sõnajärg: aeg ees → tegusõna teisena', uses: 2, errors: v2, state: 'errors' },
      { key: 'kysimus', name: 'Küsimused', uses: 1, errors: 0, state: 'avoids' },
      { key: 'korvallause', name: 'et-, kui-, sest-laused', uses: 9, errors: 0, state: 'uses' },
      { key: 'siduvlause', name: 'mis-/kes-laused', uses: 2, errors: 0, state: 'uses' },
      { key: 'osastav', name: 'Osastav (sihitis, arv, palju)', uses: 8, errors: 3, state: 'errors' },
      { key: 'suund', name: 'Kuhu? -sse / -le', uses: 8, errors: 0, state: 'uses' },
      { key: 'meeldima', name: 'mulle meeldib', uses: 0, errors: 0, state: 'avoids' },
    ],
    examples: [{ text: 'Pühapäeval ostsin ma emale kingituse, sest tal oli sünnipäev.', startMs: 1025000, words: 10 }],
  };
}
