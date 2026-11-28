// The children's courses as course modules (owner 2026-10-28: „учебные планы для групп, с раскрасками, полным
// учебным планом, что на каком уроке делать”): every lesson of program56 / program67 / program89 becomes three
// sheets for the constructor and the Live Classroom:
//   discover „Tunnis: uued sõnad” — the chant, the words with pictures (and reading / a story for 6–7);
//   practice „Tunnis: harjutame” — colouring by numbers, tracing, counting / letter hunt;
//   transfer „Kodus koos vanemaga” — the parents' note, colouring, tracing.
// The 8–9 group has full school-style sheets instead (1 Loeme, 2 Harjutame keelt, 3 Kirjutame ja räägime; owner
// 2026-11-06): content in school89.js, built by schoolLesson below.
// Pictures: public/kids-art/<id>.svg (scripts/kids-art.mjs) from engine/blocks/kidsPictures.js.
import { B } from '../blocks.js';
import { COLORING_PICTURES } from '../../../../worksheet-studio/engine/blocks/kidsPictures.js';
import { PROGRAM_56 } from './program56.js';
import { PROGRAM_67 } from './program67.js';
import { PROGRAM_89 } from './program89.js';
import { SCHOOL_89 } from './school89.js';
import { CLUB_11, CLUB_SNACK } from './club11.js';

const pad = (n) => String(n).padStart(3, '0');
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const art = (pic) => ({ src: `/kids-art/${pic}.svg` });
export const lessonIdOf = (program, index) => `${program.id}-${pad(index + 1)}`;

// the three sheets of a children's lesson (their own names instead of Avasta / Harjuta / Kasuta)
// owner 2026-11-28: one Sunday = ONE lesson of one topic in two parts of 45 minutes with a snack between („считаем
// это как один урок, одна тема за раз, но более широко”) — sheet 1 is part 1, sheet 2 part 2, each with the teacher's plan
export const KIDS_PHASES = {
  discover: { label: '1. osa · 45 min', slot: 1, subtitle: 'Tunni 1. osa: laulame, kuulame ja õpime uusi sõnu.' },
  practice: { label: '2. osa · 45 min', slot: 2, subtitle: 'Tunni 2. osa: mängime, värvime ja kirjutame.' },
  transfer: { label: '3 Kodus vanemaga', slot: 3, subtitle: 'Kordame kodus koos emme või issiga.' },
};

// the 8–9 group reads and writes: its sheets are named like school work
export const SCHOOL_PHASES = {
  discover: { label: '1 Loeme', slot: 1, subtitle: 'Loeme teksti ja vastame küsimustele.' },
  practice: { label: '2 Harjutame keelt', slot: 2, subtitle: 'Märkame reeglit ja harjutame.' },
  transfer: { label: '3 Kirjutame ja räägime', slot: 3, subtitle: 'Kirjutame oma teksti ja räägime sellest — ka kodus.' },
};

const KIDS_GOALS = {
  g_vocab: 'Laps teab ja ütleb tunni sõnu.',
  g_read: 'Laps saab aru, mida kuuleb ja loeb.',
  g_notice: 'Laps tunneb tähti ja häälikuid ning kirjutab järele.',
  g_use: 'Laps kasutab õpitut mängus ja kodus.',
};

const words = (lesson) => lesson.words.map((w) => (Array.isArray(w) ? w[0] : w));
// the words that have a picture (each picture once): picture matching
const pictured = (lesson) => {
  const seen = new Set();
  return lesson.words.filter((w) => Array.isArray(w) && w[1] && COLORING_PICTURES[w[1]] && !seen.has(w[1]) && seen.add(w[1])).slice(0, 8);
};

const coloring = (id, [picture, colors], { free = false, title, instruction } = {}) => block(id, 'coloring', 'white', 'g_vocab', {
  title: title || (free ? 'Värvi pilt.' : 'Värvi numbrite järgi.'),
  instruction: instruction || (free ? 'Värvi pilt ilusaks ja ütle eesti keeles, mis see on.' : 'Vaata numbrit ja värvi selle värviga. Ütle värvi nimi eesti keeles.'),
  picture, mode: free ? 'free' : 'key', colors: free ? '' : (colors || []).join('\n'),
});
const tracing = (id, rows, title = 'Kirjuta järele.') => block(id, 'tracing', 'white', 'g_notice', {
  title, instruction: 'Vaata esimest. Kirjuta punktiirjoonel järele ja siis ise rea lõpuni.', rows: rows.map(([text, repeat]) => ({ text, repeat })),
});
const counting = (id, items, instruction) => block(id, 'counting', 'cream', 'g_vocab', {
  title: instruction ? 'Loenda ja näita.' : 'Loenda ja kirjuta.', instruction: instruction || 'Mitu on? Kirjuta number või ütle eesti keeles.', items: items.map(([icon, count]) => ({ icon, count })),
});
const letterhunt = (id, target, grid) => block(id, 'letterhunt', 'sky', 'g_notice', {
  title: `Leia täht ${target}.`, instruction: `Tee ring ümber iga tähe ${target} ja ${target.toLowerCase()}.`, target, caseSensitive: 'no', grid,
}, 'full');
// the Kriksu lessons (non-readers, owner 2026-11-22 review): the child points, the teacher or parent writes the letter
const picmatch = (id, lesson) => block(id, 'picmatch', 'cream', 'g_vocab', {
  title: 'Ühenda sõna ja pilt.', instruction: lesson.comic ? 'Õpetaja ütleb sõna — näita õiget pilti. Õpetaja või vanem kirjutab tähe.' : 'Õpetaja või vanem loeb sõna. Kirjuta sõna kõrvale pildi täht.', columns: '4', aspect: '1:1',
  items: pictured(lesson).map(([word, pic]) => ({ img: art(pic), word })),
});
const certificate = (id, program) => B.text(id, 'TUNNISTUS', [
  '**________________________** (nimi)',
  `lõpetas KeeleSepa kursuse „${program.title}”.`,
  'Sa oskad nüüd eesti keeles tervitada, rääkida endast ja palju uusi sõnu. Tubli!',
  'Õpetaja: ________________    Kuupäev: ____________',
].join('\n\n'));
const parentsNote = (id, lesson, extra = '') => B.text(id, 'Vanemale · Родителям', [
  `**Сегодня на уроке:** ${lesson.ru}. ${lesson.home}`,
  ...(extra ? [extra] : []),
  `**Sõnad · слова:** ${words(lesson).join(', ')}.`,
  ...(lesson.phrases?.length ? [`**Laused · фразы:** ${lesson.phrases.join(' · ')}`] : []),
].join('\n\n'));

// a body picture with numbered places (lesson „Minu keha”)
const bodyLabels = (id) => block(id, 'scenelabel', 'sky', 'g_vocab', {
  title: 'Kirjuta pildile sõnad.', instruction: 'Vali sõna kastist ja kirjuta numbri juurde.', img: art('child'), aspect: '1:1',
  bank: 'pea, käsi, jalg, kõht', showBank: 'yes', columns: '2',
  pins: [{ x: 50, y: 22, answer: 'pea' }, { x: 22, y: 57, answer: 'käsi' }, { x: 41, y: 84, answer: 'jalg' }, { x: 50, y: 52, answer: 'kõht' }],
});

// the teacher's plan on top of a lesson sheet (Russian, like the lesson plan in the CRM): steps with minutes, the
// flexible step takes what is left of the 45 minutes, so the plan always adds up
const nameOf = (text) => (String(text || '').match(/«([^»]+)»/) || [])[1] || '';
export function teacherPlan(id, steps, { part = 1, before = '', after = '', total = 45 } = {}) {
  const fixed = steps.reduce((sum, step) => sum + (step.flex ? 0 : step.min), 0);
  const lines = steps.map((step, i) => `**${i + 1}. ${step.name}** — ${step.flex ? Math.max(step.min, total - fixed) : step.min} мин${step.how ? `: ${step.how}` : ''}`);
  return B.notice(id, `Õpetajale · ${part}-я часть урока (${total} мин)`, [...(before ? [before] : []), ...lines, ...(after ? [after] : [])], 'full', 'g_use');
}

function youngLesson(program, lesson, index) {
  const id = lessonIdOf(program, index).replace(/-/g, '_');
  const reader = program.id === 'k67';
  const fingers = lesson.comic ? 'Mitu on? Näita sõrmedega ja ütle eesti keeles.' : undefined;
  const task = lesson.task?.type === 'letterhunt' ? letterhunt(`${id}_p_task`, lesson.task.target, lesson.task.grid) : counting(`${id}_p_task`, lesson.task?.items || [['⭐', 3]], fingers);
  const n = index + 1;
  const plan1 = teacherPlan(`${id}_d_plan`, [
    { name: 'Круг и стишок', min: 7, how: '«Tere! Mina olen …», стишок «Laul ja luuletus» с движениями' },
    ...(n > 1 ? [{ name: 'Повторение', min: 5, how: 'слова прошлого урока' }] : []),
    ...(lesson.comic ? [{ name: 'Kriksu', min: 7, how: 'комикс — учитель читает, каждый ребёнок отвечает в последней картинке' }] : []),
    { name: 'Новые слова', min: 10, how: `картинки, хором и по одному; ${lesson.ask || '«Mis see on?» — «See on …»'}` },
    ...(lesson.intro ? [{ name: 'Loenda', min: 5 }] : []),
    { name: `Игра${nameOf(lesson.game) ? ` «${nameOf(lesson.game)}»` : ''}`, min: 8, flex: true },
    // the second game takes the topic wider (owner 2026-11-28: one topic per Sunday, but broader)
    ...(lesson.game2 ? [{ name: `Игра «${nameOf(lesson.game2) || 'вторая'}»`, min: 8 }] : []),
  ]);
  const plan2 = teacherPlan(`${id}_p_plan`, [
    { name: 'Подвижная минутка', min: 5, how: nameOf(lesson.move) ? `«${nameOf(lesson.move)}»` : '' },
    ...(lesson.board ? [{ name: 'Lauamäng', min: 10, flex: true, how: 'все вместе за одним полем, кубик и фишки' }] : []),
    ...(pictured(lesson).length >= 3 ? [{ name: 'Ühenda sõna ja pilt', min: 5, how: 'повторяем слова урока 1' }] : []),
    { name: 'Värvi numbrite järgi', min: 8, how: 'называем цвета по-эстонски', ...(lesson.board ? {} : { flex: true }) },
    { name: 'Kirjuta järele', min: 7 },
    ...(reader && lesson.gaps?.length ? [{ name: 'Kirjuta puuduv täht', min: 5 }] : []),
    { name: lesson.task?.type === 'letterhunt' ? `Leia täht ${lesson.task.target}` : 'Loenda', min: 5 },
    { name: 'Итог', min: 5, how: 'каждый говорит 2 слова темы, наклейка Kriksu; лист 3 — домой' },
  ], { part: 2, before: '**Перед 2-й частью — söögipaus** (10–15 мин): «Head isu!», «Aitäh!»' });
  const discover = [
    // the plan and the chant side by side: lesson 1 of the little ones fits on one page (owner 2026-11-28)
    { ...plan1, width: 'half', span: 6 },
    { ...B.text(`${id}_d_chant`, 'Laul ja luuletus', lesson.chant.join('\n\n')), width: 'half', span: 6 },
    // the mascot Kriksu for the little ones too (owner 2026-11-21): the teacher reads, the child answers in the last bubble
    ...(lesson.comic ? [block(`${id}_d_comic`, 'comic', 'white', 'g_read', { title: lesson.comic[0], instruction: lesson.comic[1], panels: lesson.comic[2].map((panel) => panel.join(' | ')).join('\n') })] : []),
    B.vocab(`${id}_d_words`, 'Tunni sõnad', words(lesson), '3'),
    ...(lesson.intro ? [counting(`${id}_d_count`, lesson.intro, lesson.comic ? 'Mitu on? Loeme koos ja näitame sõrmedega.' : undefined)] : []),
    ...(lesson.scene ? [bodyLabels(`${id}_d_body`)] : []),
    ...(lesson.story ? [B.text(`${id}_d_story`, 'Kuula ja vaata: muinasjutt', lesson.story)] : []),
    ...(reader && lesson.read?.length ? [block(`${id}_d_read`, 'readcard', 'cream', 'g_read', { title: 'Loe valjusti.', instruction: 'Loe rida haaval. Näita sõrmega, mida loed.', lines: lesson.read.join('\n') })] : []),
  ];
  const practice = [
    plan2,
    ...(lesson.board ? [block(`${id}_p_board`, 'boardgame', 'white', 'g_vocab', { title: lesson.board[0], instruction: 'Mängime koos: viska täringut, liigu edasi. Õpetaja loeb ruudu ette — sina ütled või teed.', squares: lesson.board[1].join('\n'), rules: '' })] : []),
    // the picture matching repeats lesson 1's words after the snack
    ...(pictured(lesson).length >= 3 ? [picmatch(`${id}_d_pics`, lesson)] : []),
    coloring(`${id}_p_color`, lesson.color),
    tracing(`${id}_p_trace`, lesson.trace),
    task,
    ...(reader && lesson.gaps?.length ? [B.gaps(`${id}_p_gaps`, 'Kirjuta puuduv täht või sõna.', 'Loe sõna valjusti ja kirjuta, mis on puudu.', lesson.gaps, '', 'full', 'g_notice')] : []),
  ];
  const last = lesson.trace[lesson.trace.length - 1];
  const transfer = [
    parentsNote(`${id}_t_parents`, lesson),
    coloring(`${id}_t_color`, [lesson.color2 || lesson.color[0], []], { free: true, ...(lesson.comic ? { instruction: 'Värvi pilt ilusaks ja ütle eesti keeles, kes või mis see on.' } : {}) }),
    tracing(`${id}_t_trace`, [[last[0], Math.min(6, last[1] + 2)]], 'Kirjuta kodus järele.'),
    ...(reader && lesson.phrases?.length ? [B.wordorder(`${id}_t_order`, 'Pane sõnad järjekorda.', 'Loe sõnad ja pane lause kokku.', lesson.phrases.filter((p) => p.split(' ').length >= 3).slice(0, 3).map((p) => p.replace(/[„”]/g, '')), 'full', 'g_use')] : []),
    ...(lesson.celebration ? [certificate(`${id}_t_cert`, program)] : []),
  ];
  return { discover, practice, transfer };
}

// The 8–9 group's three full sheets (owner 2026-11-06): content in school89.js, one entry per lesson of PROGRAM_89.
const SCHOOL_GOALS = {
  g_vocab: 'Laps teab ja kasutab tunni sõnu.',
  g_read: 'Laps loeb teksti ja vastab küsimustele.',
  g_notice: 'Laps märkab tunni keelereeglit ja kasutab seda harjutustes.',
  g_use: 'Laps kirjutab ja räägib oma teemal.',
};
const full = (b) => ({ ...b, width: 'full', span: 12 });
const wordsearch = (id, title, instruction, words, goal = 'g_vocab') => block(id, 'wordsearch', 'green', goal, { title, instruction, words: words.join(', '), size: 10 });
const picsOf = (id, [title, items]) => block(id, 'picmatch', 'cream', 'g_vocab', {
  title, instruction: 'Loe sõna. Kirjuta sõna kõrvale pildi täht.', columns: '4', aspect: '1:1', items: items.map(([word, pic]) => ({ img: art(pic), word })),
});
// one exercise of school89.js: ex(key, type, title, instruction, items, { bank, goal })
function exercise(id, e, lesson) {
  const { type, title, instruction, items } = e;
  const goal = (fallback) => e.goal || fallback;
  switch (type) {
    case 'gaps': return B.gaps(id, title, instruction, items, e.bank || '', 'full', goal('g_notice'));
    case 'choice': return B.choice(id, title, instruction, items, 'full', goal('g_notice'));
    case 'match': return B.match(id, title, instruction, items, 'full', goal('g_vocab'));
    case 'wordforms': return B.wordforms(id, title, instruction, items, 'full', goal('g_notice'));
    case 'transformation': return B.transformation(id, title, instruction, items, 'full', goal('g_notice'));
    case 'errorfix': return B.errorfix(id, title, instruction, items, 'full', goal('g_notice'));
    case 'categorize': return B.categorize(id, title, instruction, items, 'full', goal('g_vocab'));
    case 'wordorder': return B.wordorder(id, title, instruction, items, 'full', goal('g_notice'));
    case 'crossword': return B.crossword(id, title, instruction, items, 'full', goal('g_vocab'));
    case 'truefalse': return B.truefalse(id, title, instruction, items, 'full', goal('g_read'));
    case 'wordsearch': return wordsearch(id, title, instruction, items, goal('g_vocab'));
    case 'coloring': return coloring(id, lesson.color, { title, instruction });
    default: throw new Error(`${id}: tundmatu harjutus ${type}`);
  }
}

function schoolLesson(program, lesson, index) {
  const id = lessonIdOf(program, index).replace(/-/g, '_');
  const s = SCHOOL_89[index];
  if (!s) throw new Error(`${lessonIdOf(program, index)}: school89.js sisu puudub`);
  const [passageTitle, passage, questions] = s.reading;
  const [writeInstruction, keywords] = lesson.write;
  const discover = [
    B.tip(`${id}_d_warm`, 'Enne lugemist', s.warm, 'full'),
    B.vocab(`${id}_d_words`, 'Tunni sõnad · слова урока', s.vocab.join('\n'), '2'),
    picsOf(`${id}_d_pics`, s.pictures),
    B.reading(`${id}_d_read`, 'Loe teksti.', 'Loe tekst läbi. Vasta küsimustele lühidalt: üks või paar sõna.', passageTitle, passage, questions),
    B.truefalse(`${id}_d_tf`, 'Õige või vale?', 'Loe lauset. Märgi, kas see on teksti järgi õige või vale.', s.truefalse, 'full'),
    B.choice(`${id}_d_choice`, 'Vali õige vastus.', 'Vali iga küsimuse juurde vastus, mis sobib teksti järgi.', s.choice),
    B.notice(`${id}_d_rule`, `Keelekast: ${lesson.grammar}`, [...s.rule, `Подсказка: ${s.ru}`], 'full'),
    full(exercise(`${id}_d_use`, s.use, lesson)),
  ];
  const practice = [
    B.notice(`${id}_p_rule`, `Pea meeles: ${lesson.grammar}`, s.rule.slice(0, 3), 'full'),
    B.review(`${id}_p_review`, s.review),
    ...s.practice.map((e) => full(exercise(`${id}_p_${e.key}`, e, lesson))),
  ];
  const [modelTitle, modelText] = s.model;
  const transfer = [
    B.text(`${id}_t_model`, `Näidis: ${modelTitle}`, modelText),
    B.tip(`${id}_t_starters`, 'Lauseabi: alusta nii', s.starters, 'full'),
    B.planning(`${id}_t_plan`, 'Mõtle enne kirjutamist.', 'Vasta igale küsimusele paari sõnaga. Need on sinu teksti märksõnad.', s.plan, 1),
    B.writing(`${id}_t_write`, 'Kirjuta oma tekst.', writeInstruction, [5, 7], keywords, Math.min(2, keywords.length)),
    B.speaking(`${id}_t_talk`, 'Räägi umbes üks minut.', lesson.talk, s.talk, [45, 75], s.talkTip || 'Kasuta tunni sõnu ja oma teksti. Räägi tervete lausetega.'),
    parentsNote(`${id}_t_parents`, lesson, 'Дома: закончить упражнения листа 2, которые не успели на уроке, и дописать текст (5–7 предложений). Ребёнок рассказывает вам свой текст по-эстонски около минуты.'),
    ...(lesson.celebration ? [certificate(`${id}_t_cert`, program)] : []),
    B.selfcheck(`${id}_t_self`, s.self, 'Tubli töö!', 'Ma oskan'),
  ];
  return { discover, practice, transfer };
}


// The speaking club 10–12 (owner 2026-11-15): one meeting = two lessons of 45 minutes with a snack between them. Content
// in club11.js. Sheet 1 is printed and cut (cards), sheet 2 is lesson 1, sheet 3 is lesson 2 (and home).
// owner 2026-11-28 („слишком много листов, не понимают какой смотреть”): sheet 1 is lesson 1, sheet 2 is lesson 2,
// sheet 3 the cards the teacher prints and cuts before the meeting; each lesson sheet opens with the plan in minutes
export const CLUB_PHASES = {
  discover: { label: '1. osa · 45 min', slot: 1, subtitle: 'Tunni 1. osa: sõnad, fraasid, paaristöö, dialoog ja koomiks.' },
  practice: { label: '2. osa · 45 min', slot: 2, subtitle: 'Tunni 2. osa: söögipaus, „Leia keegi”, mäng, rollid ja minut rääkimist.' },
  transfer: { label: '3. Kaardid · prindi enne tundi', slot: 3, subtitle: 'Õpetajale: prindi ja lõika enne tundi — kaardid tundideks 1 ja 2.' },
};
const CLUB_GOALS = {
  g_vocab: 'Laps teab ja ütleb tunni sõnu.',
  g_read: 'Laps saab aru küsimusest ja vastab.',
  g_notice: 'Laps kasutab tunni fraase õiges vormis.',
  g_use: 'Laps räägib: küsib, vastab, peab dialoogi ja räägib minuti.',
};
const picOf = (pic) => (!pic ? null : pic.startsWith('a2:') ? { src: `/textbook-art/words/a2/${pic.slice(3)}.webp` } : art(pic));
const cards = (id, title, instruction, people, columns, goal = 'g_use') => block(id, 'profiles', 'white', goal, {
  title, instruction, columns: String(columns),
  people: people.map(([name, facts, img]) => ({ img: img || null, name, facts: (facts || []).join('\n'), sentences: '' })),
});


// Textbook openers (owner 2026-11-15: „курс должен выглядеть как учебник, используем новые блоки”): the top of every
// club sheet is a reserved area (a plain block with a minimum height) and the Õpik free layer draws a page opener on it
// — a panel behind, the two club children (kids-art boy / girl) in circles with speech bubbles, a ribbon, a burst with
// the meeting number. The blocks never move for the free layer, so the items stay inside the reserved area: TOP is
// where the first block starts on page 1 under the sheet header (measured in the sheet lab, mm on the 270 mm page).
const TOP = 102;
const reserve = (id, mm) => ({ ...B.text(id, '', ' '), minHeightMm: mm, plain: true });
const f = (id, kind, patch) => ({ id, kind, page: 0, z: 1, rotate: 0, locked: true, ...patch });
const IMG = (pic) => ({ src: `/kids-art/${pic}.svg` });
function clubOpeners(id, lesson, n) {
  const [q1, a1] = lesson.phrases[0];
  const [q2, a2] = lesson.phrases[1];
  const pictured = lesson.words.filter(([, , pic]) => pic).slice(0, 4);
  const kids = (key, top, q, a, z0) => [
    f(`${key}_boy`, 'image', { x: 14, y: top + 30, w: 46, h: 46, shape: 'circle', border: 'ink', img: IMG('boy'), alt: 'poiss', z: z0 }),
    f(`${key}_girl`, 'image', { x: 210, y: top + 30, w: 46, h: 46, shape: 'circle', border: 'ink', img: IMG('girl'), alt: 'tüdruk', z: z0 }),
    f(`${key}_q`, 'text', { x: 52, y: top + 6, w: 104, h: 30, shape: 'bubble', tail: 'bl', fill: 'white', border: 'ink', text: q, size: 14, bold: true, align: 'center', z: z0 + 1 }),
    f(`${key}_a`, 'text', { x: 112, y: top + 44, w: 104, h: 30, shape: 'bubble', tail: 'br', fill: 'lime', border: 'none', text: a, size: 13, bold: false, align: 'center', z: z0 + 1 }),
  ];
  const discover = [
    f(`${id}_fd_panel`, 'shape', { x: 9, y: TOP, w: 252, h: 82, shape: 'rounded', fill: 'sky', border: 'none', behind: true, opacity: 0.6 }),
    f(`${id}_fd_num`, 'text', { x: 222, y: TOP - 18, w: 42, h: 42, shape: 'burst', fill: 'lime', border: 'none', text: `${n}`, size: 24, font: 'head', align: 'center', z: 5 }),
    ...kids(`${id}_fd`, TOP, q1, a1, 2),
  ];
  const practice = [
    f(`${id}_fp_panel`, 'shape', { x: 9, y: TOP, w: 252, h: 66, shape: 'rounded', fill: 'cream', border: 'none', behind: true }),
    f(`${id}_fp_ribbon`, 'text', { x: 9, y: TOP - 4, w: 78, h: 15, shape: 'ribbon', fill: 'navy', text: 'TUND 1 · 45 min', size: 12, font: 'head', align: 'center', z: 3 }),
    ...pictured.flatMap(([word, , pic], i) => [
      f(`${id}_fp_pic${i}`, 'image', { x: 20 + i * 54, y: TOP + 14, w: 38, h: 38, shape: 'circle', border: 'lime', img: pic.startsWith('a2:') ? { src: `/textbook-art/words/a2/${pic.slice(3)}.webp` } : IMG(pic), alt: word, z: 2 }),
      f(`${id}_fp_word${i}`, 'text', { x: 10 + i * 54, y: TOP + 53, w: 58, h: 10, shape: 'rect', fill: 'none', border: 'none', text: word, size: 12, bold: true, align: 'center', z: 2 }),
    ]),
    f(`${id}_fp_star`, 'text', { x: 222, y: TOP + 14, w: 38, h: 38, shape: 'star', fill: 'lime', border: 'none', text: 'Räägi!', size: 10, font: 'head', align: 'center', z: 2 }),
  ];
  const transfer = [
    f(`${id}_ft_panel`, 'shape', { x: 9, y: TOP, w: 252, h: 82, shape: 'rounded', fill: 'peach', border: 'none', behind: true, opacity: 0.6 }),
    f(`${id}_ft_ribbon`, 'text', { x: 9, y: TOP - 4, w: 78, h: 15, shape: 'ribbon', fill: 'navy', text: 'TUND 2 · 45 min', size: 12, font: 'head', align: 'center', z: 5 }),
    ...kids(`${id}_ft`, TOP + 4, q2, a2, 2),
  ];
  return {
    blocks: { discover: reserve(`${id}_d_open`, 84), practice: reserve(`${id}_p_open`, 68), transfer: reserve(`${id}_t_open`, 86) },
    free: { discover, practice, transfer },
  };
}

const half = (b) => ({ ...b, width: 'half', span: 6 });
// extra cards: short cards in one row (≤ 4) or a 4-column grid; cards with longer lines in 2–3 roomier columns
const extraColumns = (list) => {
  const short = Math.max(...list.flatMap(([, facts]) => facts.map((x) => x.length))) <= 20;
  if (list.length <= 4) return short ? list.length : 2;
  return short && list.length % 4 === 0 ? 4 : 3;
};

function clubLesson(program, lesson, index) {
  const id = lessonIdOf(program, index).replace(/-/g, '_');
  const [roleTitle, situation, [roleA, phrasesA], [roleB, phrasesB]] = lesson.roles;
  const [extraTitle, extraInstruction, extraCards] = lesson.extra;
  const [pairTitle, pairSituation, [pairA, pairPhrasesA], [pairB, pairPhrasesB]] = lesson.pair;
  const n = index + 1;
  // the cards to cut (sheet 3, for the teacher): no opener, nothing for the children to fill in
  const transfer = [
    cards(`${id}_d_questions`, 'Küsimuste kaardid', 'Võta kaart, loe küsimus ette ja küsi sõbralt. Sõber vastab terve lausega ja küsib järgmise.', lesson.questions.map((q, i) => [`Küsimus ${i + 1}`, [q]]), 2, 'g_read'),
    cards(`${id}_d_words`, 'Sõnakaardid', 'Näita pilti — laps ütleb sõna ja lause. Pööra kaart — kes mäletab?', lesson.words.filter(([, , pic]) => pic).map(([word, ru, pic]) => [word, [ru], picOf(pic)]), 4, 'g_vocab'),
    ...(lesson.words.some(([, , pic]) => !pic) ? [cards(`${id}_d_more`, 'Veel sõnu', 'Lõika välja. Laps loeb sõna ja ütleb sellega lause.', lesson.words.filter(([, , pic]) => !pic).map(([word, ru]) => [word, [ru]]), 4, 'g_vocab')] : []),
    // teacher 2026-11-16: the picture words were too easy — 8 harder words of the topic as „explain it” cards
    cards(`${id}_d_hard`, 'Raskemad sõnad', 'Lõika välja. Võta kaart ja seleta sõna eesti keeles, aga ära ütle sõna ennast. Kes arvab ära, saab kaardi.', lesson.words2.map(([word, ru]) => [word, [ru]]), 4, 'g_vocab'),
    // teacher 2026-11-16: the pair work worked best — an information-gap pair task on top of the role play
    B.rolecards(`${id}_d_pair`, `Paaristöö: ${pairTitle}`, `${pairSituation} Lõika kaardid pooleks. Ära näita oma kaarti paarilisele!`, pairA, pairB, pairPhrasesA, pairPhrasesB),
    B.rolecards(`${id}_d_roles`, `Rollikaardid: ${roleTitle}`, `${situation} Lõika kaardid pooleks: üks võtab rolli A, teine rolli B.`, roleA, roleB, phrasesA, phrasesB),
    cards(`${id}_d_extra`, extraTitle, extraInstruction, extraCards.map(([name, facts]) => [name, facts]), extraColumns(extraCards)),
  ];
  // the plan follows the sheet from top to bottom
  const plan1 = teacherPlan(`${id}_p_plan`, [
    { name: 'Круг', min: 4, how: `«Tere! Kuidas läheb?»${n > 1 ? ' + 2 вопроса прошлой встречи' : ''}` },
    { name: 'Слова', min: 7, how: 'список рядом + карточки с листа 3; «Raskemad sõnad» — объяснить без слова' },
    { name: 'Räägime nii', min: 7, how: 'вопрос — ответ по рамке, потом «Lauseehitaja» в парах' },
    { name: `Paaristöö «${pairTitle}»`, min: 8, how: 'карточки A/B с листа 3, ответы — в таблицу' },
    { name: 'Диалог', min: 6, how: 'стр. 2: читаем A/B, потом говорим о себе' },
    ...(lesson.story ? [{ name: 'Kriksu', min: 5, how: 'комикс, ответ — в пустом облачке' }] : []),
    { name: `Игра${nameOf(lesson.game1) ? ` «${nameOf(lesson.game1)}»` : ''}`, min: 8, flex: true },
  ]);
  const plan2 = teacherPlan(`${id}_t_plan`, [
    { name: lesson.findTitle || 'Leia keegi, kes …', min: 8, how: 'ходим по классу и спрашиваем' },
    lesson.board ? { name: 'Lauamäng', min: 10, how: 'группы по 3–4, кубик и фишки' } : { name: 'Küsimuste kaardid', min: 10, how: 'с листа 3' },
    { name: `Rollid${nameOf(lesson.game2) ? ` «${nameOf(lesson.game2)}»` : ''}`, min: 10, flex: true, how: `карточки «${roleTitle}» и «${extraTitle}» с листа 3` },
    { name: 'Минута рассказа', min: 10, how: 'заполнить план, потом каждый говорит минуту (таймер)' },
    { name: 'Ma oskan', min: 2, how: 'записка родителям — домой' },
  ], { part: 2, before: '**Перед 2-й частью — söögipaus** (10–15 мин): фразы в рамке ниже, только по-эстонски' });
  // no opener on the lesson sheets (owner 2026-11-28: no empty half pages) — the plan opens the sheet
  // the plan and the words side by side: the comic still fits on page 1 under them
  const discover = [
    half(plan1),
    half(B.vocab(`${id}_p_words`, 'Tunni sõnad · слова урока', lesson.words.map(([word, ru]) => `${word} — ${ru.replace(/\s*,\s*/g, ' / ')}`).join('\n'), '1')),
    // the phrases and the sentence frames (sest / aga / siis) in one frame
    B.notice(`${id}_p_focus`, `Räägime nii: ${lesson.focus}`, [...lesson.phrases.map(([q, a]) => `**${q}** — ${a}`), `**Lauseehitaja:** ${lesson.frames.join(' · ')}`], 'full', 'g_notice'),
    B.table(`${id}_p_pair`, `Paaristöö: ${pairTitle}`, (lesson.pairSheet || 'Võta lehelt 3 kaart A või B. Ära näita kaarti! Küsi paariliselt ja kirjuta vastused. Siis vahetage: nüüd küsib tema.').replace(/lehelt 1/g, 'lehelt 3'), 'Minu küsimus, Paarilise vastus', ['1. | ', '2. | ', '3. | ', '4. | '], 'g_use'),
    B.dialogue(`${id}_p_dialogue`, 'Loe dialoogi paarilisega ja kirjuta puuduvad sõnad.', 'Loe kõigepealt koos õpetajaga. Siis loe rollides: A ja B. Lõpuks räägi sama oma andmetega.', 'A', 'B', lesson.dialogue, 'g_use'),
    // page 2: the dialogue and the comic (under the plan the comic does not fit on page 1; owner 2026-11-28: no empty half pages)
    ...(lesson.story ? [block(`${id}_p_story`, 'comic', 'white', 'g_use', { title: lesson.story[0], instruction: lesson.story[1], panels: lesson.story[2].map((panel) => panel.join(' | ')).join('\n') })] : []),
  ];
  const practice = [
    plan2,
    B.phrasebank(`${id}_t_snack`, [['Söögipaus (10–15 min): laua taga', CLUB_SNACK.slice(0, 3)], ['Küsi ja paku', [...CLUB_SNACK.slice(3), ...lesson.snack]]]),
    B.table(`${id}_t_find`, lesson.findTitle || 'Leia keegi, kes …', `Käi klassis ringi ja küsi: „${/kellel/.test(lesson.findTitle || '') ? 'Kas sul on …' : 'Kas sa …'}?” Kui sõber ütleb „Jah!”, kirjuta tema nimi. Küsi igalt sõbralt ainult üks küsimus.`, `${/kellel/.test(lesson.findTitle || '') ? 'Kellel …?' : 'Kes …?'}, Nimi`, lesson.find.map((f) => `… ${f} | `), 'g_use'),
    ...(lesson.board
      ? [block(`${id}_t_board`, 'boardgame', 'white', 'g_use', { title: lesson.board[0], instruction: 'Mängige 2–4 kaupa: viska täringut, liigu edasi ja täida ruudu ülesanne eesti keeles — terve lausega. Kui ei oska, jää paigale. Kes jõuab esimesena FINIŠisse, võidab.', squares: lesson.board[1].join('\n'), rules: '' })]
      : []),
    // the plan and the talk in one task (owner 2026-11-28: the sheet stays on two full pages)
    B.planning(`${id}_t_plan2`, 'Valmista ette oma minut ja räägi.', `Lõpeta iga lause paari sõnaga — need on sinu märksõnad. Siis räägi: ${lesson.talk} Räägi tervete lausetega, vaata plaani, aga ära loe seda ette.`, lesson.plan, 1),
    half(B.selfcheck(`${id}_t_self`, lesson.self, 'Tubli töö!', 'Ma oskan')),
    half(parentsNote(`${id}_t_parents`, { ...lesson, words: lesson.words.map(([w]) => w), phrases: lesson.phrases.slice(0, 2).map(([q, a]) => `${q} — ${a}`) })),
    ...(lesson.celebration ? [certificate(`${id}_t_cert`, program)] : []),
  ];
  const free = { discover: [], practice: [], transfer: [] };
  return { discover, practice, transfer, free };
}

function moduleOf(program, build, phases = KIDS_PHASES, goals = KIDS_GOALS) {
  return {
    MODULE: { id: `${program.id}-module-01`, course: 'kids', title: program.title, level: program.level, supplement: true, phases },
    LESSONS: Object.fromEntries(program.lessons.map((lesson, index) => [lessonIdOf(program, index), {
      title: lesson.title, canDo: lesson.can, level: program.level, goals,
      // the 8–9 sheets are full lessons (owner 2026-11-06); the younger groups' sheets stay short
      ...(build === schoolLesson || build === clubLesson ? {} : { shortSheet: true }),
      ...build(program, lesson, index),
    }])),
  };
}

export const KIDS_PROGRAMS = [PROGRAM_56, PROGRAM_67, PROGRAM_89, CLUB_11];
export const KIDS_MODULES = [moduleOf(PROGRAM_56, youngLesson), moduleOf(PROGRAM_67, youngLesson), moduleOf(PROGRAM_89, schoolLesson, SCHOOL_PHASES, SCHOOL_GOALS), moduleOf(CLUB_11, clubLesson, CLUB_PHASES, CLUB_GOALS)];
