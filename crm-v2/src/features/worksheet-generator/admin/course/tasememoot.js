// „Tasememõõt” — the level measurement of a course (owner 2026-11-29): about 20 minutes, the same format three times in a
// course (algus / keskel / lõpp) with different topics of the course's level, so the teacher compares growth and not a
// remembered text. Each measurement: a letter to a situation with four points (A2 70–90 words, B1–C1 about 120 words) +
// one minute of speaking to a card (a question and three support points). The teacher marks four criteria 0–5:
// kiri · sisu, kiri · keel, kõne · sisu, kõne · keel (20 points). A fourth sheet „Õpetajale” holds what every score 0–5
// means at this level and three marked writing samples (2, 3 and 5 points) — the „näidis” the measurement screens link to.
// No dictation (B1–C1 have none, owner 2026-11-04). Topics come from the level, not from a course's storyline.
//
// A course file (a2/tasememoot.js, b1/…, b2/…, c1/…) calls measureModule(spec) and exports MODULE, LESSONS and MEASURE;
// spec.genre: 'kiri' (a personal letter, A2 / B1) or 'ametlik' (B2 / C1: a formal or open letter — not one of the
// Harno genres, so the task card shows the neutral „Kirjutamine”). MEASURE is the same content as plain data for the measurement screens (tasememootIndex.js collects the four).
import { B } from './blocks.js';

export const MEASURE_PARTS = ['algus', 'keskel', 'lopp'];
export const PART_NAMES = { algus: 'Algus', keskel: 'Keskel', lopp: 'Lõpp' };
export const MEASURE_CRITERIA = [
  { key: 'kiriSisu', name: 'Kiri · sisu', short: 'kõik punktid on kirjas ja arendatud, pikkus ja kirja vorm sobivad' },
  { key: 'kiriKeel', name: 'Kiri · keel', short: 'sõnavara, grammatika, lauseehitus ja sidusus taseme järgi' },
  { key: 'koneSisu', name: 'Kõne · sisu', short: 'vastus küsimusele, kõik kolm tugipunkti, põhjendus, u 1 minut' },
  { key: 'koneKeel', name: 'Kõne · keel', short: 'sujuvus, sõnavara, grammatika ja hääldus taseme järgi' },
];
export const MEASURE_MAX = 5;
export const MEASURE_MINUTES = 20;
// meta.exam of the four sheets: a fixed format, not a lesson — the lesson-shape norms (block count, task variety, how a
// sheet ends) and the module's sequence rules do not apply (quality.js); the constructor's errors and the ids still do
export const MEASURE_EXAM = 'TM';

const SCORE_MEANING = '5 = kursuse taseme oskus on täielikult käes; 3 = tase on käes, kuid vigade või lünkadega (kursuse alampiir); 2 = jääb alla kursuse taseme; 0 = ülesannet ei ole tehtud.';
const rowsOf = (d, a, b) => [5, 4, 3, 2, 1, 0].map((n) => `**${n}** | ${d[a][n]} | ${d[b][n]}`);

function measureSheet(spec, part, v) {
  const p = `tm_${part}`;
  const [minW, maxW] = spec.words;
  const rubric = B.rubricSpeaking(`${p}_r`, `Hindamine (õpetaja): 4 × 0–${MEASURE_MAX} = 20 punkti.`);
  return [
    B.tip(`${p}_plan`, `Käik · ${MEASURE_MINUTES} min`, [
      '1 min — õpetaja selgitab ülesandeid; sõnaraamatut ega telefoni ei kasuta.',
      `15 min — 1. ülesanne: kiri (${minW}–${maxW} sõna).`,
      '1 min — loe kõnekaarti ja mõtle (märkmed lubatud, terveid lauseid mitte).',
      '1 min — 2. ülesanne: räägi õpetajale; õpetaja ei sega ega aita esimese minuti jooksul.',
      `2 min — õpetaja märgib punktid; võrdle hiljem sama skaalaga algust, keskpaika ja lõppu. ${SCORE_MEANING}`,
    ], 'full'),
    { ...B.examWriting(`${p}_w`, `1. Kirjuta kiri. (15 min, ${minW}–${maxW} sõna)`, 'Loe olukorda ja kirjuta kiri. Kirjuta kõigist neljast punktist.', spec.genre || 'kiri', {
      situation: v.writing.situation, points: v.writing.points, words: spec.words, opening: v.writing.opening, closing: v.writing.closing || '',
    }), width: 'full', span: 12 },
    B.speaking(`${p}_s`, '2. Räägi 1 minut.', `**${v.speaking.question}** Mõtle 1 minut. Siis räägi umbes 1 minut ja räägi kõigist kolmest punktist.`, v.speaking.prompts, [50, 75], v.speaking.help || ''),
    { ...rubric, data: { ...rubric.data, scale: 'custom', instruction: `Iga kriteerium 0–${MEASURE_MAX} punkti (vt „Õpetajale: hindamisjuhend ja näidised”). ${SCORE_MEANING}`,
      criteria: MEASURE_CRITERIA.map((c) => ({ name: c.name, max: MEASURE_MAX, hint: `${c.short}; 3 = ${spec.descriptors[c.key][3]}` })) } },
  ];
}

function guideSheet(spec) {
  const d = spec.descriptors;
  const s = spec.variants[spec.sampleVariant];
  return [
    B.text('tm_g_intro', `Tasememõõt ${spec.levelName}: kuidas hinnata`, [
      `Igal kursusel on kolm samasugust mõõtu: **algus**, **keskel** ja **lõpp** — sama formaat ja raskus, eri teema. Iga mõõt kestab u ${MEASURE_MINUTES} minutit: kiri (${spec.words[0]}–${spec.words[1]} sõna) ja 1 minut kõnet kaardi järgi. Õpetaja märgib neli kriteeriumi 0–${MEASURE_MAX}: kokku 20 punkti.`,
      `${SCORE_MEANING} Hinda seda, mida õpilane tegi, mitte seda, mida ta võiks teha. Kahe palli vahel kõheldes vali madalam ja kirjuta märkusesse, mis puudu jäi. Allpool on iga palli tähendus sellel tasemel ja kolm hinnatud kirja (${PART_NAMES[spec.sampleVariant].toLowerCase()}: „${s.topic}”).`,
    ].join('\n\n')),
    B.table('tm_g_kiri', 'Kiri: mida tähendab iga pall', '', 'Pall, Kiri · sisu, Kiri · keel', rowsOf(d, 'kiriSisu', 'kiriKeel')),
    B.table('tm_g_kone', 'Kõne: mida tähendab iga pall', '', 'Pall, Kõne · sisu, Kõne · keel', rowsOf(d, 'koneSisu', 'koneKeel')),
    ...spec.samples.map((x) => B.text(`tm_g_n${x.score}`, `Näidis · ${x.score} punkti (kiri · sisu ${x.sisu}, kiri · keel ${x.keel})`, [
      `*${x.text.join('\n')}*`,
      `**Miks sisu ${x.sisu}:** ${x.whySisu}`,
      `**Miks keel ${x.keel}:** ${x.whyKeel}`,
    ].join('\n\n'))),
  ];
}

export function measureModule(spec) {
  const MODULE = { id: spec.moduleId, course: spec.course, title: 'Tasememõõt', level: spec.level, supplement: true };
  const goals = {
    g_use: `Õpilane kirjutab ${spec.levelName}-taseme kirja kõigi nelja punkti järgi ja räägib ühe minuti kaardi küsimusel.`,
    g_notice: 'Õpilane kasutab kirjutades ja rääkides taseme sõnavara, grammatikat ja sidesõnu nii, et vead ei sega mõistmist.',
  };
  const LESSONS = {};
  MEASURE_PARTS.forEach((part, i) => {
    const v = spec.variants[part];
    LESSONS[`${spec.lessonPrefix}-tm-${part}`] = {
      title: `Tasememõõt ${spec.levelName} · ${i + 1} ${PART_NAMES[part]} · ${MEASURE_MINUTES} min`,
      canDo: `Ma kirjutan kirja teemal „${v.topic}” ja räägin ühe minuti teemal „${v.speaking.question.replace(/[.?!]$/, '')}”.`,
      level: spec.level, assessment: true, shortSheet: true, exam: MEASURE_EXAM,
      phases: { discover: { label: `Tasememõõt · ${PART_NAMES[part]} (${MEASURE_MINUTES} min)`, slot: 1, subtitle: `Kiri ja 1 minut kõnet. Õpetaja hindab: kiri · sisu, kiri · keel, kõne · sisu, kõne · keel (0–${MEASURE_MAX}).` } },
      goals,
      discover: measureSheet(spec, part, v),
    };
  });
  LESSONS[`${spec.lessonPrefix}-tm-juhend`] = {
    title: `Tasememõõt ${spec.levelName} · Õpetajale: hindamisjuhend ja näidised`,
    canDo: `Õpetaja hindab tasememõõdu neli kriteeriumi ${spec.levelName}-taseme kirjelduste ja näidiste järgi.`,
    level: spec.level, shortSheet: true, exam: MEASURE_EXAM,
    // the teacher's marking guide, not a lesson and not a measurement itself: nothing for the pet's games (petGamesCourse.test.js)
    noGames: true,
    phases: { discover: { label: 'Õpetajale · hindamisjuhend', slot: 1, subtitle: `Mida tähendab 0–${MEASURE_MAX} igas kriteeriumis ja kolm hinnatud kirja (2, 3 ja 5 punkti).` } },
    goals,
    discover: guideSheet(spec),
  };
  const MEASURE = {
    course: spec.course, level: spec.level, levelName: spec.levelName, moduleId: spec.moduleId, minutes: MEASURE_MINUTES, words: spec.words,
    criteria: MEASURE_CRITERIA.map((c) => ({ key: c.key, name: c.name, max: MEASURE_MAX, levels: spec.descriptors[c.key].slice() })),
    variants: MEASURE_PARTS.map((part) => ({ part, name: PART_NAMES[part], lessonId: `${spec.lessonPrefix}-tm-${part}`, phase: 'discover', ...spec.variants[part] })),
    guide: { lessonId: `${spec.lessonPrefix}-tm-juhend`, phase: 'discover' },
    samples: spec.samples.map((x) => ({ ...x, part: spec.sampleVariant, words: x.text.join(' ').split(/\s+/).filter(Boolean).length })),
  };
  return { MODULE, LESSONS, MEASURE };
}
