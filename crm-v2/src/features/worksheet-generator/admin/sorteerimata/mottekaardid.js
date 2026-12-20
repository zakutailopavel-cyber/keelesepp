// „Mõttekaardid” (owner 2026-12-20): a library of ready mind maps for speaking, all levels — 30 topics
// (mottekaardidTopics.js: children A1–A2 10, adults A2–B1 on the Harno speaking topics 12, B2 8). The teacher opens one
// in Õppevara → „Sorteerimata”, shows it in class and prints it. One topic = one material with two sheets, both on the
// ordinary „Skeem” block (kind 'mind'):
//   discover „1 Kaart”     — the full map: topic in the centre, 10 branches with ready phrases, and „Räägi kaardi järgi”
//                            with the sentence frame
//   practice „2 Täida ise” — the same map: most branches with one gap (the word of the full map), every third branch a
//                            dotted line for an own idea (not scored), and 2–3 questions to talk about
// docs/SORTEERIMATA.md (the register), docs/MOTTEKAARDID.md (this collection).
import { B } from '../course/blocks.js';
import { ADULTS, B2, KIDS } from './mottekaardidTopics.js';

// the full map prints the branch without the gap brackets (first variant of „[a|b]”)
export const fullBranch = (raw) => raw.replace(/\[([^\]|]*)(\|[^\]]*)?\]/g, '$1');
// The empty branch is a dotted line, not a gap: an own idea has no key to score it by, and „[]” already means „a gap
// with a hidden key” in the learner's copy (worksheet-studio/engine/learnerSheet.js). On paper the learner writes on the
// dots; on screen he says it aloud.
export const OPEN_BRANCH = '…'.repeat(40);
export const gapBranch = (raw, i) => (i % 3 === 2 ? OPEN_BRANCH : raw);

const SECONDS = { A1: [30, 60], A2: [60, 120], B1: [60, 180], B2: [120, 240] };
const CAN_DO = {
  A1: (t) => `Ma räägin teemal „${t}” lühikeste lausetega.`,
  A2: (t) => `Ma räägin teemal „${t}” lihtsate lausetega ja kasutan kaardi fraase.`,
  B1: (t) => `Ma räägin teemal „${t}”, toon näiteid oma elust ja põhjendan eelistusi.`,
  B2: (t) => `Ma arutlen teemal „${t}”, avaldan arvamust ja põhjendan seda.`,
};
const slug = (text) => text.toLowerCase().replace(/[õö]/g, 'o').replace(/ä/g, 'a').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// the teacher's plan in the CRM (Russian, like the other teacher notes)
const plan = (t, group) => [
  `Mõttekaart (${t.level}): ${t.topic}. ${group}.`,
  '',
  'Как работать (15–20 мин):',
  '1. Лист «Kaart»: покажите карту на экране, ученик читает фразы вслух, выбирает 3–4 ветки и говорит по рамке под картой.',
  '2. Лист «Täida ise»: ученик вписывает пропущенные слова по памяти, на пунктир — свои идеи; потом отвечает на 2–3 вопроса.',
  'Оба листа помещаются на одну страницу A4: можно распечатать или дать как домашнее задание.',
].join('\n');

function material(t, n, group, kids) {
  const k = `srt-mk${n}`;
  const young = kids || t.level === 'A1';
  const nodes = (fn) => t.branches.map(fn).join('\n');
  const title = `Mõttekaart · ${t.level} · ${t.topic}${kids ? ' (lastele)' : ''}`;
  const goal = CAN_DO[t.level](t.topic);
  return {
    id: `srt-mottekaart-${t.level.toLowerCase()}-${slug(t.topic)}${kids ? '-lapsed' : ''}`,
    title,
    topic: t.topic,
    level: t.level,
    added: '2026-12-20',
    description: plan(t, group),
    goal,
    minutes: 20,
    lessonTypeLabel: 'Mõttekaart',
    goals: { g_use: goal },
    sheets: {
      discover: {
        label: '1 Kaart',
        subtitle: 'Vaata kaarti ja räägi.',
        blocks: [
          B.diagram(`${k}-d-map`, 'mind', {
            title: 'Loe kaarti.',
            instruction: young ? 'Vaata kaarti. Loe fraasid ette.' : 'Vaata kaarti ja loe fraasid ette. Mis on sinu jaoks tähtis?',
            center: t.center,
            nodes: nodes(fullBranch),
          }, 'full', 'g_use'),
          B.speaking(`${k}-d-talk`, 'Räägi kaardi järgi.', young ? 'Vali kaardilt kolm asja ja räägi.' : 'Vali kaardilt 3–4 haru ja räägi. Ütle ka, miks.', [
            'Loe kaardilt kõik fraasid ette.',
            young ? 'Vali kolm haru ja ütle lause.' : 'Vali kolm haru ja tee igaühest lause. Lisa, miks see sulle meeldib või ei meeldi.',
            'Mida sa veel kaardile lisaksid?',
          ], SECONDS[t.level], t.frame),
        ],
      },
      practice: {
        label: '2 Täida ise',
        subtitle: 'Täida kaart ja vasta küsimustele.',
        blocks: [
          B.diagram(`${k}-p-map`, 'mind', {
            title: 'Täida kaart.',
            instruction: young ? 'Kirjuta puuduv sõna. Kus on punktiir, lisa oma mõte.' : 'Kirjuta puuduv sõna. Kus on punktiir, lisa oma mõte ja ütle see lausega.',
            center: t.center,
            nodes: nodes(gapBranch),
          }, 'full', 'g_use'),
          B.speaking(`${k}-p-talk`, 'Räägime.', young ? 'Vasta küsimustele. Kasuta kaarti.' : 'Vasta küsimustele. Kasuta kaardi fraase ja oma mõtteid.', t.questions, SECONDS[t.level], t.frame),
        ],
      },
    },
  };
}

const GROUPS = [
  { name: 'Mõttekaardid lastele (A1–A2)', topics: KIDS, kids: true },
  { name: 'Mõttekaardid täiskasvanutele (A2–B1)', topics: ADULTS, kids: false },
  { name: 'Mõttekaardid B2', topics: B2, kids: false },
];
let n = 0;
export const MOTTEKAARDID = GROUPS.flatMap((g) => g.topics.map((t) => { n += 1; return material(t, n, g.name, g.kids); }));
