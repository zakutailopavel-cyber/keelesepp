// The task-type catalogue of the B1 course final shape (docs/COURSE_FINAL_SHAPE_B1.md §3) as data, and how a course
// block gets its catalogue id, Harno format and cognitive level (§9 item 1). Pure and node-importable (no JSX): the
// gates (finalShape.js), the course builders (admin/course/blocks.js) and the summary tool share it.
//
// A block may carry `tag: { task, harno, level, fluency, main, corner }` (B.tag / tag() in admin/course/blocks.js). Without
// `tag.task` the default of its block type applies (DEFAULT_TASK); without `tag.level` the catalogue's level.

// skill groups
export const SKILLS = { R: 'Lugemine', L: 'Kuulamine', W: 'Kirjutamine', S: 'Rääkimine', G: 'Keel (grammatika ja sõnavara)' };

// id → { name, skill, level (1 recognise · 2 controlled · 3 guided production · 4 free production / negotiate),
// exam: Harno task ids it prepares (§2.2), min/max per module (over the module's teaching lessons; null = no bound) }
const t = (name, level, exam, min, max) => ({ name, level, exam, min, max });
export const TASK_CATALOGUE = Object.freeze({
  // 3.1 Reading
  R01: t('Olukorrad ja kuulutused', 2, ['R1'], 0, 1),
  R02: t('Artikkel + valikvastused', 2, ['R2'], 0, 1),
  R03: t('Valikvastustega lünktekst', 2, ['R3a'], 0, 1),
  R04: t('Sõnapangaga lünktekst', 2, ['R3b'], 0, 1),
  R05: t('Fraasipank tekstis', 3, ['R4'], 0, 1),
  R06: t('Õige, vale või ei selgu', 2, ['L4'], 0, 1),
  R07: t('Sildid ja teated', 1, ['R1'], 0, 1),
  R08: t('Sõiduplaan, hinnakiri, tabel', 2, ['R1', 'L3b'], 0, 1),
  R09: t('Pealkiri lõigule', 2, ['R2'], 0, 1),
  R10: t('Lõigud õiges järjekorras', 3, ['R4', 'W2'], 0, 1),
  R11: t('Profiilid ja valik', 3, ['R1', 'S1b'], 0, 1),
  R12: t('Sõnumilõim', 2, ['W1b'], 0, 1),
  R13: t('Ennusta ja kontrolli', 2, ['R2'], 0, 1),
  // B2 reading
  R14: t('Väited lõikudele', 2, ['R2a'], 0, 1),
  R15: t('Lühivastused tekstist (1–3 sõna)', 2, ['R2b'], 0, 1),
  R16: t('Lausepank lünkadesse (üks üleliigne)', 3, ['R4'], 0, 1),
  // C1 reading (docs/COURSE_FINAL_SHAPE_C1.md §3; `exam` = Harno C1 ids; up to 2 a module: a teaching task and an exam corner)
  R17: t('Väited neljale lõigule (12 väidet, ≈ 600 sõna)', 2, ['R1'], 0, 2),
  R18: t('Lause lünka kolmest valikust (≈ 550 sõna)', 3, ['R2'], 0, 2),
  R19: t('Teabetekst: lühivastused (1–4 sõna)', 2, ['R3'], 0, 2),
  // 3.2 Listening
  L01: t('Lühikesed klipid + pilt/sõna', 1, ['L1'], 0, 1),
  L02: t('Raadiolugu + valikvastused', 2, ['L2'], 0, 1),
  L03: t('Lühivastus 1–2 sõnaga', 2, ['L3a'], 0, 1),
  L04: t('Lünklaused kuulamise järgi', 2, ['L3b'], 0, 1),
  L05: t('Intervjuu: õige või vale', 2, ['L4'], 0, 1),
  L06: t('Teadaanne → tegevus', 2, ['L1', 'L3a'], 0, 1),
  L07: t('Telefonisõnum → märge', 3, ['L3a', 'S2', 'W1b'], 0, 1),
  L08: t('Dikteerimine / taastamine', 2, ['L3a'], 0, 2),
  L09: t('Kuula ja järjesta', 2, ['L2'], 0, 1),
  L10: t('Numbrid, ajad, hinnad', 1, ['L1', 'L3b'], 0, 1),
  // C1 listening: news with short answers (twice), a long debate with inference (once), a lecture written up as 10 ideas (once)
  L11: t('Uudised: lühivastused (1–3 sõna)', 2, ['L1'], 0, 2),
  L12: t('Vestlus või väitlus: järeldused (kuuleb üks kord)', 3, ['L2'], 0, 2),
  L13: t('Loengu konspekt: olulisemad mõtted (kuuleb üks kord)', 3, ['L3'], 0, 2),
  // 3.3 Writing
  W01: t('Küsimustik (10 vastust, osa „Miks?”)', 3, ['W1a'], 0, 1),
  W02: t('Teade / sõnum (≈ 50 sõna, 4 punkti)', 3, ['W1b'], 0, 1),
  W03: t('Kutse või kaart', 3, ['W1b'], 0, 1),
  W04: t('Isiklik kiri (≈ 100 sõna)', 4, ['W2b'], 0, 1),
  W05: t('Jutt etteantud pealkirjaga', 4, ['W2a'], 0, 1),
  W06: t('Lugu piltide järgi', 3, ['W2a'], 0, 1),
  W07: t('Blankett / vorm', 2, ['W1a'], 0, 1),
  W08: t('Vastus kirjale või kuulutusele', 3, ['W2b', 'W1b'], 0, 1),
  W09: t('Lausete ühendamine', 2, ['W2', 'R4'], 0, 1),
  W10: t('Toimeta oma teksti', 3, ['W2'], 0, 1),
  W11: t('Plaan enne kirjutamist', 3, ['W2'], 0, 1),
  W12: t('Teisele adressaadile ümber', 3, ['W1b'], 0, 1),
  // B2 writing (docs/COURSE_FINAL_SHAPE_B2.md §3; `exam` = Harno B2 ids)
  W13: t('Poolametlik kiri (≈ 140 sõna)', 4, ['W1'], 0, 1),
  W14: t('Arutlus: poolt ja vastu (≈ 180 sõna)', 4, ['W2b'], 0, 1),
  W15: t('Kokkuvõte andmetest + kommentaar (≈ 180 sõna)', 4, ['W2a'], 0, 1),
  // C1 writing (docs/COURSE_FINAL_SHAPE_C1.md §3): two data sources without an opinion; the two genres of the opinion text
  W16: t('Üldistav kokkuvõte kahest joonisest (≈ 180 sõna, arvamuseta)', 4, ['W1'], 0, 2),
  W17: t('Arvamuslugu (220–260 sõna, kaks punkti)', 4, ['W2a'], 0, 2),
  W18: t('Arvamus asutusele (220–260 sõna, kaks punkti)', 4, ['W2b'], 0, 2),
  // 3.4 Speaking
  S01: t('Tutvustav vestlus', 3, ['S0'], 0, 1),
  S02: t('Teemaküsimused', 3, ['S1a'], 1, 2),
  S03: t('Kokkulepe ideekaardiga', 4, ['S1b'], 1, 2),
  S04: t('Telefonikõne asutusse', 4, ['S2'], 1, 2),
  S05: t('Infolünk', 3, ['S2'], 0, 1),
  S06: t('Pildi kirjeldus ja võrdlus', 3, ['S1a'], 0, 1),
  S07: t('Jutusta, mis juhtus', 3, ['S1a', 'W2a'], 0, 1),
  S08: t('4-3-2 kordus', 3, [], 0, 1),
  S09: t('Küsitle ja anna ülevaade', 3, ['S1a', 'W1a'], 0, 1),
  S10: t('Kaebus või probleem teenindajaga', 4, ['S2'], 0, 1),
  S11: t('Arvamus ja põhjendus', 3, ['S1a', 'S1b'], 0, 1),
  S12: t('Järjesta ja vali', 4, ['S1b'], 0, 1),
  S13: t('Seleta sõbrale', 3, ['S2'], 0, 1),
  // „Mida sa teeksid?” — a dilemma or problem situation answered with tingiv kõneviis (from module 13, finalShape V16)
  S14: t('Mida sa teeksid?', 4, ['S1a', 'S1b'], 0, 1),
  // the learner records it at home, one in every teaching lesson's Kasuta (finalShape V16); the pair tasks stay in the lesson
  S15: t('Kodune monoloog (salvestus)', 3, ['S1a'], 0, 4),
  // B2 speaking: the 1-minute talk at a meeting from a topic card, and the pair's joint position with argument cards A/B
  S16: t('Sõnavõtt koosolekul (1 min, teemakaart)', 4, ['S1'], 0, 2),
  S17: t('Arutelu argumendikaartidega (ühine seisukoht)', 4, ['S2'], 0, 2),
  // C1 speaking: the 2-minute talk from a card of two topics (3 min to prepare, 1–2 questions from the partner) and the
  // ≈ 7-minute discussion with a topic card, where the turn is taken, kept and given up (no joint position is needed)
  S18: t('Kaheminutiline ettekanne (teemakaart, küsimused)', 4, ['S1'], 0, 2),
  S19: t('Diskussioon teemakaardiga (kõnevoor)', 4, ['S2'], 0, 2),
  // 3.5 Language
  G01: t('Märka', 1, [], 2, 4),
  G02: t('Leia reegel', 2, ['R3'], 1, 2),
  G03: t('Vormid tekstis', 2, ['R3'], 0, 2),
  G04: t('Sorteeri', 2, ['R3', 'R4'], 0, 2),
  G05: t('Teisenda', 2, [], 0, 2),
  G06: t('Paranda viga', 2, ['W2'], 0, 2),
  G07: t('Sõnajärg', 2, [], 0, 1),
  G08: t('Rektsioon ja ühendid', 2, ['R3', 'R4'], 0, 2),
  G09: t('Sõnamoodustus', 2, ['R3'], 0, 1),
  G10: t('Tõlgi mõte', 2, [], 0, 1),
  G11: t('Ristsõna / sõnamäng', 1, [], 0, 1),
  // G12 „Mäletad?” is in every lesson and is not counted as a task
  G12: t('Mäletad?', 2, [], null, null),
  G13: t('Vali õige vorm', 1, ['R3a'], 0, 2),
  // C1: the same content in another register or a denser form (nominalisation, lauselühend, hedging)
  G14: t('Ümbersõnastus: register ja tihedus', 3, ['W1', 'W2a', 'W2b', 'R2'], 0, 2),
});
export const skillOf = (id) => String(id || '').charAt(0);
export const isCatalogueId = (id) => Object.prototype.hasOwnProperty.call(TASK_CATALOGUE, id);

// Harno B1 task ids (§2.2) and their exam part; a family groups the variants for coverage counts (§6.4)
export const HARNO_FORMATS = Object.freeze({
  W1a: 'W', W1b: 'W', W2a: 'W', W2b: 'W',
  L1: 'L', L2: 'L', L3a: 'L', L3b: 'L', L4: 'L',
  R1: 'R', R2: 'R', R3a: 'R', R3b: 'R', R4: 'R',
  S0: 'S', S1a: 'S', S1b: 'S', S2: 'S',
});
// Harno B2 task ids (docs/COURSE_FINAL_SHAPE_B2.md §2): the same letters, the B2 exam's own tasks
export const HARNO_FORMATS_B2 = Object.freeze({
  W1: 'W', W2a: 'W', W2b: 'W',
  L1: 'L', L2: 'L', L3: 'L', L4: 'L',
  R1: 'R', R2a: 'R', R2b: 'R', R3: 'R', R4: 'R',
  S0: 'S', S1: 'S', S2: 'S',
});
// a tag may name a format of either exam; which exam a course prepares for is its profile (examProfiles.js)
// Harno A2 task ids (docs/COURSE_FINAL_SHAPE_A2.md §2): writing T1 business-card text, T2 message or description;
// listening T1 clips → pictures, T2 true/false, T3 short answers, T4 matching; reading T1 phrases, T2 short texts, T3
// signs and notices, T4 a 150-word text, T5 a letter cloze; speaking intro, T1 picture + questions, T2 idea card
export const HARNO_FORMATS_A2 = Object.freeze({
  W1: 'W', W2a: 'W', W2b: 'W',
  L1: 'L', L2: 'L', L3: 'L', L4: 'L',
  R1: 'R', R2: 'R', R3: 'R', R4: 'R', R5: 'R',
  S0: 'S', S1: 'S', S2: 'S',
});
// Harno C1 task ids (docs/COURSE_FINAL_SHAPE_C1.md §2): writing T1 summary of two data sources, T2 opinion text in one of
// two genres; listening T1 news, T2 debate, T3 lecture notes; reading T1 statements ↔ 4 paragraphs, T2 sentence gaps, T3
// short answers; speaking intro, T1 talk, T2 discussion
export const HARNO_FORMATS_C1 = Object.freeze({
  W1: 'W', W2a: 'W', W2b: 'W',
  L1: 'L', L2: 'L', L3: 'L',
  R1: 'R', R2: 'R', R3: 'R',
  S0: 'S', S1: 'S', S2: 'S',
});
// The English state exam's task ids (docs/COURSE_FINAL_SHAPE_EN_B2.md §3.1, the 2026 paper): writing EW1 a letter, EW2r a
// report on data, EW2e an essay; listening EL1 once-only completion (≤ 2 words), EL2 news ↔ headlines, EL3 interview MC,
// EL4 answers ↔ questions, EL5 talk completion (≤ 3 words); reading ER1 MC cloze (4 options), ER2 article MC, ER3 multiple
// matching, ER4 open cloze, ER5a gapped text, ER5b words ↔ definitions, ER6 word formation; speaking ES1 pictures, ES2
// monologue from a topic card. The part is the second letter (E W / L / R / S).
export const HARNO_FORMATS_EN = Object.freeze({
  EW1: 'W', EW2r: 'W', EW2e: 'W',
  EL1: 'L', EL2: 'L', EL3: 'L', EL4: 'L', EL5: 'L',
  ER1: 'R', ER2: 'R', ER3: 'R', ER4: 'R', ER5a: 'R', ER5b: 'R', ER6: 'R',
  ES1: 'S', ES2: 'S',
});
export const isHarnoFormat = (id) => [HARNO_FORMATS, HARNO_FORMATS_B2, HARNO_FORMATS_A2, HARNO_FORMATS_C1, HARNO_FORMATS_EN].some((map) => Object.prototype.hasOwnProperty.call(map, id));
// the exam part (W / L / R / S) of a format id of any exam
export const examPartOf = (id) => HARNO_FORMATS_EN[id] || String(id || '').charAt(0);
// W1a / W1b → W1, L3a / L3b → L3, R3a / R3b → R3; S1a, S1b, S2 stay apart (§6.4 counts them apart)
export const harnoFamily = (id) => (/^(W1|W2|L3|R3)[ab]$/.test(id) ? id.slice(0, -1) : id);
// B2: W2a / W2b → W2, R2a / R2b → R2
export const harnoFamilyB2 = (id) => (/^(W2|R2)[ab]$/.test(id) ? id.slice(0, -1) : id);
// A2: W2a / W2b → W2
export const harnoFamilyA2 = (id) => (/^W2[ab]$/.test(id) ? 'W2' : id);
// C1: W2a (arvamuslugu) / W2b (arvamus) → W2
export const harnoFamilyC1 = (id) => (/^W2[ab]$/.test(id) ? 'W2' : id);
// English state exam: EW2r (report) / EW2e (essay) → EW2; ER5a and ER5b stay apart (§5.1 counts them apart)
export const harnoFamilyEN = (id) => (/^EW2[re]$/.test(id) ? 'EW2' : id);

// the block types that are not tasks for the variety rules (§8: text, tip, vocab, phrase bank, review, rubric, self-check,
// notice; notice counts as G01 only for V3) — plus pictures, charts and the exam part header
export const NON_TASK_TYPES = new Set(['text', 'tip', 'vocab', 'phrasebank', 'rubric', 'examrubric', 'selfcheck', 'notice', 'image', 'wordstrip', 'chart', 'exampart', 'heading']);

// default catalogue id of a block without a tag (§3 notes: one block type can host several catalogue types; a tag wins)
const DEFAULT_BY_TYPE = {
  reading: 'R02', cloze: 'R03', insertion: 'R05', truefalse: 'R06', manymatch: 'R07', adsmatch: 'R01', profiles: 'R11', dialogue: 'R12',
  listening: 'L04', dictation: 'L08',
  writing: 'W05', planning: 'W11', transformation: 'G05',
  speaking: 'S02', rolecards: 'S05', picrows: 'S06',
  notice: 'G01', table: 'G02', diagram: 'G02', formtext: 'G03', gaps: 'G03', categorize: 'G04', errorfix: 'G06', wordorder: 'G07',
  match: 'G08', wordforms: 'G09', translation: 'G10', crossword: 'G11', wordsearch: 'G11', picmatch: 'G11', scenelabel: 'G11', pictures: 'G11',
  choice: 'G13', clock: 'G13',
};
const WRITING_GENRE_TASK = { kusimustik: 'W01', teade: 'W02', kutse: 'W03', kiri: 'W04', jutt: 'W05', vastus: 'W08', poolametlik: 'W13', letter: 'W13', essay: 'W14', report: 'W15' };
export function defaultTaskId(block) {
  const d = block?.data || {};
  switch (block?.type) {
    case 'tip': return d.review ? 'G12' : null;
    case 'guidedletter': return (Number(d.maxWords) || 0) <= 70 ? 'W02' : 'W04';
    case 'examwriting': return WRITING_GENRE_TASK[d.genre] || 'W02';
    case 'examlisten': return d.mode === 'truefalse' ? 'L05' : d.mode === 'match' ? 'L09' : 'L02';
    case 'speakcard': return d.mode === 'phone' ? 'S04' : 'S03';
    default: return DEFAULT_BY_TYPE[block?.type] || null;
  }
}
// the catalogue id of a block: its tag, else the default of its type (null for non-tasks)
export const taskIdOf = (block) => block?.tag?.task || defaultTaskId(block);
// the cognitive level 1–4: the tag, else the catalogue's level
export const taskLevelOf = (block) => Number(block?.tag?.level) || TASK_CATALOGUE[taskIdOf(block)]?.level || null;
export const harnoOf = (block) => block?.tag?.harno || null;
// a review block („Mäletad?”, B.review — always a tip; `review` on a vocab block is the v6 list of old words, methodV6.js G18)
export const isReview = (block) => block?.type === 'tip' && Boolean(block?.data?.review);
// a task for the variety rules (§8): a known block that is not text, tip, vocab, … and not a review
export const isFinalShapeTask = (block) => Boolean(block) && !NON_TASK_TYPES.has(block.type) && !isReview(block) && Boolean(taskIdOf(block));

// Lesson archetypes (§4): code → { name, input skills, output skills } (EKS / PROOV = assessment, no lead)
export const ARCHETYPES = Object.freeze({
  LUGU: { name: 'Loo tund', input: ['R', 'L'], output: ['W', 'S'] },
  PROB: { name: 'Probleemi tund', input: ['L', 'R'], output: ['S'] },
  KUUL: { name: 'Kuulamise tund', input: ['L'], output: ['S', 'W'] },
  LUGE: { name: 'Lugemise tund', input: ['R'], output: ['S', 'W'] },
  RÄÄK: { name: 'Rääkimise tund', input: ['L', 'R'], output: ['S'] },
  KIRJ: { name: 'Kirjutamise töötuba', input: ['R', 'L'], output: ['W'] },
  AVAS: { name: 'Avastamise tund (TTT)', input: ['R', 'L'], output: ['S', 'W'] },
  PROJ: { name: 'Projektitund', input: ['R', 'L'], output: ['W', 'S'] },
  EKS: { name: 'Mooduli eksam', input: [], output: [] },
  PROOV: { name: 'Proovieksam', input: [], output: [] },
});
export const TEACHING_ARCHETYPES = ['LUGU', 'PROB', 'KUUL', 'LUGE', 'RÄÄK', 'KIRJ', 'AVAS', 'PROJ'];
// §6.2 marks a RÄÄK / KIRJ with the „other” input with *: allowed, so the lead table only checks the output skill strictly
export const LEAD_PAIRS = ['L→S', 'L→W', 'R→S', 'R→W'];

// §6.3: the module in which each B1 format is first taught; §6.4: how often it must be practised before 090
export const FORMAT_INTRO = Object.freeze({ W1b: 4, S2: 4, W2a: 5, L1: 5, R1: 6, S1a: 6, L3a: 7, W1a: 7, R2: 8, L2: 8, R3a: 9, S1b: 9, R4: 10, L4: 10, W2b: 10, R3b: 11, L3b: 11 });
const p = (exam, corner, total, gap) => ({ exam, corner, total, gap });
export const FORMAT_PRACTICE = Object.freeze({
  R1: p(6, 4, 10, 3), R2: p(6, 4, 10, 3), R3: p(6, 4, 10, 3), R4: p(6, 4, 10, 3),
  L1: p(6, 4, 10, 3), L2: p(6, 4, 10, 3), L3: p(6, 4, 10, 3), L4: p(6, 4, 10, 3),
  W1: p(6, 3, 9, 3), W2: p(6, 4, 10, 3),
  S1a: p(6, 5, 11, 2), S1b: p(6, 5, 11, 2), S2: p(6, 5, 11, 2),
});
export const VARIANT_MIN = 3; // W1a, W1b, W2a, W2b, L3a, L3b, R3a, R3b ≥ 3 each
export const VARIANTS = ['W1a', 'W1b', 'W2a', 'W2b', 'L3a', 'L3b', 'R3a', 'R3b'];

// B2 (docs/COURSE_FINAL_SHAPE_B2.md §6): the module each B2 format is first taught in, and how often it is practised
export const FORMAT_INTRO_B2 = Object.freeze({ S1: 2, W1: 2, L1: 3, R2a: 3, S2: 4, L3: 4, R3: 4, W2b: 5, R1: 6, L2: 6, R4: 7, W2a: 7, L4: 8, R2b: 8 });
export const FORMAT_PRACTICE_B2 = Object.freeze({
  R1: p(4, 4, 9, 3), R2: p(4, 4, 9, 3), R3: p(4, 4, 9, 3), R4: p(4, 4, 9, 3),
  L1: p(4, 4, 9, 3), L2: p(4, 4, 9, 3), L3: p(4, 4, 9, 3), L4: p(4, 4, 9, 3),
  W1: p(4, 4, 9, 3), W2: p(4, 4, 9, 3),
  S1: p(4, 5, 10, 2), S2: p(4, 5, 10, 2),
});
export const VARIANTS_B2 = ['W2a', 'W2b', 'R2a', 'R2b'];

// A2 (docs/COURSE_FINAL_SHAPE_A2.md §5): 20 modules, first taught in module …, practised …
// beginners: the exam formats come in with the module 5 exam and the corners of module 6 (corners start there, so an
// earlier intro would break the gap rule at once)
export const FORMAT_INTRO_A2 = Object.freeze({ S1: 5, W1: 5, L1: 5, R3: 5, S2: 6, W2a: 6, L2: 6, R1: 6, R2: 7, L3: 7, R4: 8, W2b: 8, L4: 9, R5: 9 });
export const FORMAT_PRACTICE_A2 = Object.freeze({
  R1: p(4, 4, 9, 3), R2: p(4, 4, 9, 3), R3: p(4, 4, 9, 3), R4: p(4, 4, 9, 3), R5: p(4, 4, 9, 3),
  L1: p(4, 4, 9, 3), L2: p(4, 4, 9, 3), L3: p(4, 4, 9, 3), L4: p(4, 4, 9, 3),
  W1: p(4, 4, 9, 3), W2: p(4, 4, 9, 3),
  S1: p(4, 5, 10, 2), S2: p(4, 5, 10, 2),
});
export const VARIANTS_A2 = ['W2a', 'W2b'];

// C1 (docs/COURSE_FINAL_SHAPE_C1.md §5): the learners passed B2, so four formats start in module 2 and every format has
// been met by module 6; ten families and 67 corners allow a little more practice per family than B2
export const FORMAT_INTRO_C1 = Object.freeze({ S1: 2, W1: 2, L1: 2, R3: 2, S2: 3, R1: 3, W2a: 4, L2: 4, R2: 5, W2b: 5, L3: 6 });
export const FORMAT_PRACTICE_C1 = Object.freeze({
  R1: p(5, 5, 11, 3), R2: p(5, 5, 11, 3), R3: p(5, 5, 11, 3),
  L1: p(5, 5, 11, 3), L2: p(5, 5, 11, 3), L3: p(5, 5, 11, 3),
  W1: p(5, 5, 11, 3), W2: p(5, 5, 11, 3),
  S1: p(5, 6, 12, 2), S2: p(5, 6, 12, 2),
});
export const VARIANTS_C1 = ['W2a', 'W2b'];

// English B2 (docs/COURSE_FINAL_SHAPE_EN_B2.md §5.1): the module each state-exam format is first taught in, and how often
// it is practised before the final mock 050 („at least before 050”). The doc gives the totals; the split — at least 2 in
// exam lessons (module checks, mock 030) and 2 as exam corners — and the gaps (3 modules; ER6 every module; speaking 2) are
// our inference [INF], scaled from the Estonian B2 profile to a 10-module course.
export const FORMAT_INTRO_EN = Object.freeze({ EW1: 1, EL3: 1, ER1: 1, ER2: 1, ER6: 1, ES1: 1, EL1: 2, ER4: 2, ES2: 2, EW2r: 3, EL5: 3, ER5b: 3, EL4: 4, ER5a: 4, EW2e: 5, EL2: 5, ER3: 6 });
export const FORMAT_PRACTICE_EN = Object.freeze({
  EW1: p(2, 2, 6, 3), EW2: p(2, 2, 6, 3),
  EL1: p(2, 2, 5, 3), EL2: p(2, 2, 4, 3), EL3: p(2, 2, 4, 3), EL4: p(2, 2, 4, 3), EL5: p(2, 2, 4, 3),
  ER1: p(2, 2, 5, 3), ER2: p(2, 2, 5, 3), ER3: p(2, 2, 4, 3), ER4: p(2, 2, 5, 3), ER5a: p(2, 2, 4, 3), ER5b: p(2, 2, 4, 3), ER6: p(2, 2, 5, 1),
  ES1: p(2, 2, 6, 2), ES2: p(2, 2, 6, 2),
});
// the report and the essay: 3 each before 050 (§5.1)
export const VARIANTS_EN = ['EW2r', 'EW2e'];
