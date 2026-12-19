// The children's courses as course modules (owner 2026-10-28: „учебные планы для групп, с раскрасками, полным
// учебным планом, что на каком уроке делать”). Owner 2026-11-28: one Sunday = ONE lesson of ONE topic in two parts of
// 45 minutes with a snack between them, the topic taken wider; no half-empty pages. Every lesson of program56 /
// program67 becomes three sheets for the constructor and the Live Classroom:
//   discover „1. osa · 45 min” — the teacher's plan next to the chant, (the Kriksu comic,) the words — 5–6: picture
//     cards with the word under the picture, 6–7: a word list —, the reading card and phrases (6–7 from lesson 3),
//     picture cards; no paper task for the child in part 1 except a drawing;
//   practice „2. osa · 45 min” — the plan, (board game,) picture matching, counting and a letter hunt, colouring by
//     numbers, tracing; the plan puts the second game between the two paper blocks (≤ 10 minutes each);
//   transfer „3 Kodus vanemaga” — the parents' note, colouring, tracing (and a word order task for the readers
//     from lesson 8).
// Methodist's review 2026-11-28: a word has a picture only when the picture shows exactly that word; 5–6 trace big
// letters only; 6–7 lessons 1–2 are oral, reading cards use only letters already taught.
// What a lesson has and the plan's steps and minutes come from plans.js (the CRM plan text uses the same steps).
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
import { clubParts, pictured, youngParts } from './plans.js';
import { teacherSheet } from './teacherSheet.js';
import { illSrc } from './illustrations.js';

const pad = (n) => String(n).padStart(3, '0');
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
// 'ill:<id>' = a real illustration (illustrations.js, owner 2026-12-20), otherwise a line icon of kidsPictures.js
const art = (pic) => ({ src: String(pic).startsWith('ill:') ? illSrc(pic.slice(4)) : `/kids-art/${pic}.svg` });
const panelsOf = (panels) => panels.map(([pic, ...rest]) => [pic.startsWith('ill:') ? art(pic).src : pic, ...rest].join(' | ')).join('\n');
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
const picmatch = (id, lesson, reads) => block(id, 'picmatch', 'cream', 'g_vocab', {
  title: 'Ühenda sõna ja pilt.', instruction: reads ? 'Õpetaja või vanem loeb sõna. Kirjuta sõna kõrvale pildi täht.' : 'Õpetaja ütleb sõna — näita õiget pilti. Õpetaja või vanem kirjutab tähe.', columns: pictured(lesson).length === 5 ? '5' : '4', aspect: '1:1',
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
  title: 'Näita pildil ja ütle.', instruction: 'Õpetaja ütleb sõna — näita seda pildil ja enda peal ning ütle: „See on …”. Õpetaja kirjutab sõna numbri juurde.', img: art('child'), aspect: '1:1',
  bank: 'pea, käsi, jalg, kõht', showBank: 'yes', columns: '2',
  pins: [{ x: 50, y: 22, answer: 'pea' }, { x: 22, y: 57, answer: 'käsi' }, { x: 41, y: 84, answer: 'jalg' }, { x: 50, y: 52, answer: 'kõht' }],
});

// a letter hunt made from the letter alone (the second task of a lesson): 4 rows of 5 letters, the letter 7 times
function huntGrid(target, seed) {
  const upper = target.toUpperCase();
  const pool = [...'AEIOUKLMNPRSTV'].filter((ch) => ch !== upper);
  const hits = new Set([0, 3, 6, 9, 12, 15, 18].map((i) => (i + seed) % 20));
  return [0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4].map((col) => {
    const i = row * 5 + col;
    if (hits.has(i)) return i % 2 ? upper.toLowerCase() : upper;
    const ch = pool[(i * 3 + seed * 5) % pool.length];
    return i % 4 === 1 ? ch.toLowerCase() : ch;
  }).join(' ')).join('\n');
}
// a drawing box (a framed empty area of a fixed height): „Joonista ja räägi” — the page stays full and the child
// gets a task of his own in the lesson's topic
const drawBox = (id, [title, instruction], mm, width = 'full') => ({ ...block(id, 'text', 'white', 'g_use', { heading: title, text: instruction }, width), minHeightMm: mm, look: { frame: 'dashed' } });

function youngLesson(program, lesson, index) {
  const id = lessonIdOf(program, index).replace(/-/g, '_');
  const plan = youngParts(program, lesson, index);
  const { reader, reads, pics, hunt, gapsIn, second: hasSecond, letter, wordCards, cardsIn, drawIn, sceneIn, introIn, rows, orderHome } = plan.shape;
  const fingers = lesson.comic ? 'Mitu on? Näita sõrmedega ja ütle eesti keeles.' : undefined;
  // the lesson's task and a second one of the other kind (owner 2026-11-28: one topic, wider)
  const task = hunt ? letterhunt(`${id}_p_task`, lesson.task.target, lesson.task.grid) : counting(`${id}_p_task`, lesson.task?.items || [['⭐', 3]], fingers);
  const second = !hasSecond ? null : hunt ? counting(`${id}_p_task2`, lesson.count2 || [['⭐', 4], ['❤️', 2]], fingers) : letterhunt(`${id}_p_task2`, letter, huntGrid(letter, index));
  const draw = lesson.draw || ['Joonista ja räägi.', `Joonista üks pilt tunni teemal „${lesson.title}”. Näita sõbrale ja ütle, mis pildil on: „${lesson.phrases[0]}”`];
  const gapsBlock = gapsIn ? B.gaps(`${id}_p_gaps`, lesson.gapsTitle || 'Kirjuta puuduv täht.', lesson.gapsHow || 'Ütle sõna valjusti ja kirjuta puuduv täht.', lesson.gaps, lesson.gapsBank || '', 'half', 'g_notice') : null;
  // owner 2026-11-29: the teacher's plan is not on the pupils' sheets — it is the lesson's teacher sheet (teacherSheet.js)
  const phrases = B.text(`${id}_d_say`, 'Räägime nii', lesson.phrases.join('\n\n'));
  const readcard = reads && lesson.read?.length ? block(`${id}_d_read`, 'readcard', 'cream', 'g_read', { title: 'Loe valjusti.', instruction: 'Loe rida haaval. Näita sõrmega, mida loed.', lines: lesson.read.join('\n') }) : null;
  const discover = [
    // the chant and the lesson's phrases side by side on top (the readers: the phrases stand next to the reading card)
    half(B.text(`${id}_d_chant`, lesson.chantTitle || 'Laul ja luuletus', lesson.chant.join('\n\n'))),
    ...(readcard ? [] : [half(phrases)]),
    // the mascot Kriksu for the little ones too (owner 2026-11-21): the teacher reads, the child answers in the last bubble
    ...(lesson.comic ? [block(`${id}_d_comic`, 'comic', 'white', 'g_read', { title: lesson.comic[0], instruction: lesson.comic[1], panels: panelsOf(lesson.comic[2]) })] : []),
    // 5–6 do not read (review 2026-11-28): the lesson's words are pictures with the word under them, not a word list
    wordCards
      ? cards(`${id}_d_words`, 'Tunni sõnad', 'Õpetaja näitab pilti ja küsib: „Mis see on?” või „Kes see on?” Näita pilti ja ütle sõna, siis terve lause: „See on …”', pictured(lesson).map(([word, pic]) => [word, [], art(pic)]), lesson.cardColumns || (lesson.comic ? 6 : 4), 'g_vocab')
      // the fairy-tale lesson has the heroes' pictures instead of the list
      : lesson.story && cardsIn ? null : B.vocab(`${id}_d_words`, 'Tunni sõnad', lesson.wordList || words(lesson), lesson.wordColumns || '3'),
    // the letters of a sound lesson, big: the teacher says the sound, the child shows the letter (5–6: no reading)
    ...(lesson.letters ? [block(`${id}_d_letters`, 'readcard', 'cream', 'g_notice', { title: 'Kuula ja näita tähte.', instruction: 'Õpetaja ütleb hääliku. Näita sõrmega õiget tähte ja ütle häälik.', lines: lesson.letters })] : []),
    ...(lesson.draw1 ? [drawBox(`${id}_d_draw1`, lesson.draw1, lesson.draw1Mm || 70)] : []),
    ...(introIn === 'discover' ? [counting(`${id}_d_count`, lesson.intro, lesson.comic ? 'Mitu on? Loeme koos ja näitame sõrmedega.' : undefined)] : []),
    ...(lesson.story ? [B.text(`${id}_d_story`, 'Kuula ja vaata: muinasjutt', lesson.story)] : []),
    // the heroes' pictures stand under the fairy tale: the children show who is pulling
    ...(lesson.story && cardsIn ? [cards(`${id}_d_cards`, 'Muinasjutu pildid', 'Kuula muinasjuttu ja näita õiget pilti. Pärast lõika pildid välja ja pane need ritta: kes tuleb esimesena?', pictured(lesson).slice(0, 4).map(([word, pic]) => [word, [], art(pic)]), 4, 'g_read')] : []),
    // readers: the reading card next to the lesson's phrases
    ...(readcard ? [half(readcard), half(phrases)] : []),
    ...(gapsIn === 'discover' ? [full(gapsBlock)] : []),
    ...(drawIn === 'discover' ? [drawBox(`${id}_d_draw`, draw, lesson.drawMm || 90)] : []),
    ...(cardsIn && !lesson.story ? [cards(`${id}_d_cards`, 'Pildikaardid', 'Õpetaja näitab pilti ja küsib: „Mis see on?” või „Kes see on?” Ütle sõna ja terve lause: „See on …”', pictured(lesson).slice(0, reader ? 4 : 8).map(([word, pic]) => [word, [], art(pic)]), 4, 'g_vocab')] : []),
  ].filter(Boolean);
  const coloringBlock = coloring(`${id}_p_color`, lesson.color);
  const tracingBlock = tracing(`${id}_p_trace`, rows, lesson.traceTitle);
  const drawing2 = [...(drawIn === 'practice' ? [drawBox(`${id}_p_draw`, draw, lesson.drawMm || 105)] : []), ...(sceneIn ? [bodyLabels(`${id}_d_body`)] : [])];
  // the two small tasks side by side
  const tasks = [...(gapsIn === 'practice' ? [gapsBlock] : []), task, ...(second ? [second] : [])];
  const taskRow = tasks.length === 1 ? [full(tasks[0])] : tasks.map(half);
  // `screen` (owner 2026-12-20: speak more, print less, not the same sheet every week): part 2 is the board game, the
  // big scene picture for the screen and the big picture cards to cut once for the group — no paper tasks (k56-004)
  const practice = lesson.screen ? [
    ...(lesson.board ? [block(`${id}_p_board`, 'boardgame', 'white', 'g_vocab', { title: lesson.board[0], instruction: 'Mängime koos: viska täringut, liigu edasi. Õpetaja loeb ruudu ette — sina ütled või teed.', squares: lesson.board[1].join('\n'), rules: '', ...(lesson.screen.mascot ? { mascot: art(lesson.screen.mascot).src } : {}) })] : []),
    sceneImage(`${id}_p_scene`, lesson.screen.scene),
    // the cards as big pictures (4 in a row) under a heading: cut once for the floor games
    { ...B.text(`${id}_p_cardshead`, lesson.screen.cards[0], lesson.screen.cards[1]), pageBreakBefore: true },
    ...pictured(lesson).map(([word, pic], i) => ({ ...sceneImage(`${id}_p_card${i + 1}`, [pic, word.toUpperCase()]), width: 'half', span: 3 })),
  ] : [
    ...(lesson.board ? [block(`${id}_p_board`, 'boardgame', 'white', 'g_vocab', { title: lesson.board[0], instruction: 'Mängime koos: viska täringut, liigu edasi. Õpetaja loeb ruudu ette — sina ütled või teed.', squares: lesson.board[1].join('\n'), rules: '' })] : []),
    ...(introIn === 'practice' ? [counting(`${id}_d_count`, lesson.intro, 'Mitu on? Loeme koos ja näitame sõrmedega.')] : []),
    // the picture matching repeats part 1's words after the snack
    ...(pics ? [picmatch(`${id}_d_pics`, lesson, reads)] : []),
    // with a board game the page is full: the tasks go under the tracing on page 2
    // a lesson may add its drawing (`draw`) under the tracing — the page fills up (k56-003)
    ...(lesson.board ? (pics || introIn === 'practice' ? [coloringBlock, tracingBlock, ...taskRow] : [...taskRow, coloringBlock, tracingBlock, ...(lesson.draw ? drawing2 : [])]) : pics ? [...taskRow, coloringBlock, tracingBlock, ...drawing2] : [tracingBlock, ...taskRow, coloringBlock, ...drawing2]),
    // „if there is time, or at home” — a drawing of the topic at the end of part 2 (`practiceDraw`, k56-004); no minutes
    ...(lesson.practiceDraw ? [drawBox(`${id}_p_draw2`, lesson.practiceDraw, lesson.practiceDrawMm || 100)] : []),
  ];
  const last = lesson.trace[lesson.trace.length - 1];
  const order = orderHome && lesson.phrases?.length ? B.wordorder(`${id}_t_order`, 'Pane sõnad järjekorda.', 'Loe sõnad ja pane lause kokku.', lesson.phrases.filter((p) => p.split(' ').length >= 3).slice(0, lesson.orderCount || 3).map((p) => p.replace(/[„”]/g, '')), 'full', 'g_use') : null;
  const homeTrace = tracing(`${id}_t_trace`, [[last[0], Math.min(6, last[1] + 2)]], 'Kirjuta kodus järele.');
  // `homeOral` (owner 2026-12-20: speak more, print less): the home page is the parents' note and one drawing to talk about
  const transfer = lesson.homeOral ? [parentsNote(`${id}_t_parents`, lesson), drawBox(`${id}_t_draw`, lesson.homeDraw, lesson.homeDrawMm || 150)] : [
    parentsNote(`${id}_t_parents`, lesson),
    coloring(`${id}_t_color`, [lesson.color2 || lesson.color[0], []], { free: true, ...(lesson.color2How ? { instruction: lesson.color2How } : lesson.comic ? { instruction: 'Värvi pilt ilusaks ja ütle eesti keeles, kes või mis see on.' } : {}) }),
    // the party lesson: the certificate instead of the home writing (one full page)
    ...(lesson.celebration ? [] : order ? [half(homeTrace), half(order)] : [homeTrace]),
    // a home task of the topic for the parent and the child (a page with room: count things at home, draw the family)
    ...(lesson.homeCount ? [counting(`${id}_t_count`, lesson.homeCount[1], lesson.homeCount[0])] : []),
    ...(lesson.homeDraw ? [drawBox(`${id}_t_draw`, lesson.homeDraw, lesson.homeDrawMm || 80)] : []),
    ...(lesson.celebration ? [certificate(`${id}_t_cert`, program)] : []),
  ];
  return { discover, practice, transfer, teacherSheet: teacherSheet(lesson, plan, { sheets: { part1: 'leht 1 „1. osa · 45 min”', part2: 'leht 2 „2. osa · 45 min”' } }) };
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
// in club11.js. Owner 2026-11-28 („слишком много листов, не понимают какой смотреть”): sheet 1 is part 1, sheet 2
// part 2, sheet 3 the cards the teacher prints and cuts before the meeting; each part opens with the plan in minutes
export const CLUB_PHASES = {
  discover: { label: '1. osa · 45 min', slot: 1, subtitle: 'Tunni 1. osa: sõnad, fraasid, paaristöö ja dialoog.' },
  practice: { label: '2. osa · 45 min', slot: 2, subtitle: 'Tunni 2. osa: söögipaus, „Leia keegi”, mäng, rollid ja minut rääkimist.' },
  transfer: { label: '3. Kaardid · prindi enne tundi', slot: 3, subtitle: 'Õpetajale: prindi ja lõika enne tundi — kaardid tunni 1. ja 2. osaks.' },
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


const half = (b) => ({ ...b, width: 'half', span: 6 });
// a big illustration for the screen: [picture, caption]
function sceneImage(id, [pic, caption]) {
  const square = !/^ill:(pere-|talv|kelgutama|uisutama)/.test(pic);
  return { id, type: 'image', width: 'full', span: 12, tone: 'white', goal: '', data: { img: { ...art(pic), width: square ? 1024 : 1536, height: 1024, focus: { x: 50, y: 50 } }, aspect: square ? '1:1' : '3:2', caption, alt: caption, bubble: '' } };
}
const answersOf = (sentences) => sentences.flatMap((x) => [...x.matchAll(/\[([^\]|]+)/g)].map((m) => m[1]));
// the order of the cards on sheet 3 (a lesson may set its own `cardOrder`)
const CARD_ORDER = ['questions', 'hard', 'extra', 'more', 'words', 'pair', 'roles'];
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
  const plan = clubParts(program, lesson, index);
  // the cards to cut (sheet 3, for the teacher): nothing for the children to fill in. The small cards first, then
  // the picture cards with the pair cards, the role cards last — the pages fill up (owner 2026-11-28: no half-empty pages)
  const questions = cards(`${id}_d_questions`, 'Küsimuste kaardid', 'Võta kaart, loe küsimus ette ja küsi sõbralt. Sõber vastab terve lausega ja küsib järgmise.', lesson.questions.map((q, i) => [`Küsimus ${i + 1}`, [q]]), 2, 'g_read');
  const wordCards = cards(`${id}_d_words`, 'Sõnakaardid', 'Lõika välja. Õpetaja näitab pilti ja katab sõna käega — laps ütleb sõna ja lause.', lesson.words.filter(([, , pic]) => pic).map(([word, ru, pic]) => [word, [ru], picOf(pic)]), 4, 'g_vocab');
  const more = lesson.words.some(([, , pic]) => !pic) ? [cards(`${id}_d_more`, 'Veel sõnu', 'Lõika välja. Laps loeb sõna ja ütleb sellega lause.', lesson.words.filter(([, , pic]) => !pic).map(([word, ru]) => [word, [ru]]), 4, 'g_vocab')] : [];
  // teacher 2026-11-16: the picture words were too easy — 8 harder words of the topic as „explain it” cards
  const hard = cards(`${id}_d_hard`, 'Raskemad sõnad', 'Lõika välja. Võta kaart ja seleta sõna eesti keeles, aga ära ütle sõna ennast. Kes arvab ära, saab kaardi.', lesson.words2.map(([word, ru]) => [word, [ru]]), 4, 'g_vocab');
  // teacher 2026-11-16: the pair work worked best — an information-gap pair task on top of the role play
  const pairCards = B.rolecards(`${id}_d_pair`, `Paaristöö: ${pairTitle}`, `${pairSituation} Lõika kaardid pooleks. Ära näita oma kaarti paarilisele!`, pairA, pairB, pairPhrasesA, pairPhrasesB);
  const roleCards = B.rolecards(`${id}_d_roles`, `Rollikaardid: ${roleTitle}`, `${situation} Lõika kaardid pooleks: üks võtab rolli A, teine rolli B.`, roleA, roleB, phrasesA, phrasesB);
  const extra = cards(`${id}_d_extra`, extraTitle, extraInstruction, extraCards.map(([name, facts]) => [name, facts]), extraColumns(extraCards));
  const byKey = { questions: [questions], words: [wordCards], more, hard: [hard], pair: [pairCards], roles: [roleCards], extra: [extra] };
  const transfer = (lesson.cardOrder || CARD_ORDER).flatMap((key) => byKey[key]);
  // owner 2026-11-29: the teacher's plan is not on the pupils' sheets (teacherSheet.js). The sheet opens with the words:
  // the lesson's words and the harder words („Raskemad sõnad”, explained in Estonian in step 1) side by side
  const discover = [
    // `pictureStory` [title, instruction, [[picture, caption]]]: the lesson opens with a story told in pictures on the
    // screen (k11-006, owner 2026-12-20: „уроки не шаблонные”)
    ...(lesson.pictureStory ? [
      B.text(`${id}_p_pstory`, lesson.pictureStory[0], lesson.pictureStory[1]),
      ...lesson.pictureStory[2].map(([pic, caption], i) => ({ ...sceneImage(`${id}_p_pstory${i + 1}`, [pic, `${i + 1}. ${caption}`]), width: 'half', span: 4 })),
    ] : []),
    half(B.vocab(`${id}_p_words`, 'Tunni sõnad · слова урока', lesson.words.map(([word, ru]) => `${word} — ${ru.replace(/\s*,\s*/g, ' / ')}`).join('\n'), '1')),
    half(B.vocab(`${id}_p_words2`, 'Raskemad sõnad · seleta eesti keeles', lesson.words2.map(([word, ru]) => `${word} — ${ru.replace(/\s*,\s*/g, ' / ')}`).join('\n'), '1')),
    // the phrases and the sentence frames (sest / aga / siis) in one frame
    B.notice(`${id}_p_focus`, `Räägime nii: ${lesson.focus}`, [...lesson.phrases.map(([q, a]) => `**${q}** — ${a}`), ...(lesson.past ? [`**Minevik (eile, vaheajal):** ${lesson.past}`] : []), `**Lauseehitaja:** ${lesson.frames.join(' · ')}`], 'full', 'g_notice'),
    B.table(`${id}_p_pair`, `Paaristöö: ${pairTitle}`, lesson.pairSheet || 'Võta lehelt 3 kaart A või B. Ära näita kaarti! Küsi paariliselt ja kirjuta vastused. Siis vahetage: nüüd küsib tema.', 'Minu küsimus, Paarilise vastus', ['1. | ', '2. | ', '3. | ', '4. | '], 'g_use'),
    B.dialogue(`${id}_p_dialogue`, 'Loe dialoogi paarilisega ja kirjuta puuduvad sõnad.', 'Loe kõigepealt koos õpetajaga. Siis loe rollides: A ja B. Lõpuks räägi sama oma andmetega.', 'A', 'B', lesson.dialogue, 'g_use'),
    // page 2 under the dialogue: the comic, or — in the lessons without a comic — two short written tasks whose
    // sentences are read aloud (owner 2026-11-28: no empty half pages)
    // a lesson may have both: the comic and then the two written tasks (`storyAndTasks`, k11-006 — the page fills up)
    ...(lesson.story
      ? [block(`${id}_p_story`, 'comic', 'white', 'g_use', { title: lesson.story[0], instruction: lesson.story[1], panels: panelsOf(lesson.story[2]) })]
      : []),
    ...(lesson.story && !lesson.storyAndTasks
      ? []
      : [
        B.gaps(`${id}_p_gaps`, 'Kirjuta lünka sobiv sõna.', 'Vali sõna kastist. Loe lause valjusti.', lesson.gaps, lesson.bank || answersOf(lesson.gaps), 'full', 'g_notice'),
        B.wordorder(`${id}_p_order`, 'Pane sõnad järjekorda.', 'Kirjuta lause õiges järjekorras ja loe see valjusti.', lesson.order, 'full', 'g_notice'),
      ]),
  ];
  const note = parentsNote(`${id}_t_parents`, { ...lesson, words: lesson.words.map(([w]) => w), phrases: lesson.phrases.slice(0, 2).map(([q, a]) => `${q} — ${a}`) });
  const practice = [
    B.phrasebank(`${id}_t_snack`, [['Söögipaus (10–15 min): laua taga', CLUB_SNACK.slice(0, 3)], ['Küsi ja paku', [...CLUB_SNACK.slice(3), ...lesson.snack]]]),
    B.table(`${id}_t_find`, lesson.findTitle || 'Leia keegi, kes …', lesson.findSheet || `Käi klassis ringi ja küsi: „${/kellel/.test(lesson.findTitle || '') ? 'Kas sul on …' : 'Kas sa …'}?” Kui sõber ütleb „Jah!”, kirjuta tema nimi. Küsi igalt sõbralt ainult üks küsimus.`, `${/kellel/.test(lesson.findTitle || '') ? 'Kellel …?' : 'Kes …?'}, Nimi`, lesson.find.map((f) => `… ${f} | `), 'g_use'),
    ...(lesson.board
      ? [block(`${id}_t_board`, 'boardgame', 'white', 'g_use', { title: lesson.board[0], instruction: 'Mängige 2–4 kaupa: viska täringut, liigu edasi ja täida ruudu ülesanne eesti keeles — terve lausega. Kui ei oska, jää paigale. Kes jõuab esimesena FINIŠisse, võidab.', squares: lesson.board[1].join('\n'), rules: '' })]
      : []),
    // the plan and the talk in one task (owner 2026-11-28: the sheet stays on two full pages)
    B.planning(`${id}_t_plan2`, 'Valmista ette oma minut ja räägi.', `Lõpeta iga lause paari sõnaga — need on sinu märksõnad. ${/^Räägi /.test(lesson.talk) ? `Siis r${lesson.talk.slice(1)}` : `Siis räägi: ${lesson.talk}`} Räägi tervete lausetega, vaata plaani, aga ära loe seda ette.`, lesson.plan, lesson.planLines || 1),
    // the crossword goes home (owner 2026-11-21) — in the lessons without a board game, where page 2 has room: next to
    // the parents' note, „Ma oskan” under them over the whole width
    ...(lesson.board || lesson.celebration
      ? [half(B.selfcheck(`${id}_t_self`, lesson.self, 'Tubli töö!', 'Ma oskan')), half(note)]
      // with a home letter (`homeLetter`: [title, instruction, opening, closing, [min, max words]], k11-006) „Ma oskan”
      // closes the class work first, and the home part follows: the crossword with the parents' note, then the letter
      : lesson.homeLetter
        ? [
          full(B.selfcheck(`${id}_t_self`, lesson.self, 'Tubli töö!', 'Ma oskan')),
          half(B.crossword(`${id}_t_cross`, 'Kodus: ristsõna tunni sõnadega.', 'Loe vene sõna ja kirjuta see eesti keeles ruutudesse.', lesson.cross, 'full', 'g_vocab')),
          half(note), B.letter(`${id}_t_letter`, ...lesson.homeLetter),
        ]
        : [
          half(B.crossword(`${id}_t_cross`, 'Kodus: ristsõna tunni sõnadega.', 'Loe vene sõna ja kirjuta see eesti keeles ruutudesse.', lesson.cross, 'full', 'g_vocab')),
          half(note), full(B.selfcheck(`${id}_t_self`, lesson.self, 'Tubli töö!', 'Ma oskan')),
        ]),
    ...(lesson.celebration ? [certificate(`${id}_t_cert`, program)] : []),
  ];
  return { discover, practice, transfer, teacherSheet: teacherSheet(lesson, plan, { sheets: { part1: 'leht 1 „1. osa · 45 min”', part2: 'leht 2 „2. osa · 45 min”' } }) };
}

function moduleOf(program, build, phases = KIDS_PHASES, goals = KIDS_GOALS) {
  return {
    MODULE: { id: `${program.id}-module-01`, course: 'kids', title: program.title, level: program.level, supplement: true, phases },
    LESSONS: Object.fromEntries(program.lessons.map((lesson, index) => [lessonIdOf(program, index), {
      title: lesson.title, canDo: lesson.can, level: program.level, goals,
      // a lesson's own sheet subtitles (`subtitles`: { discover, practice, transfer }; k56-004 has no writing in part 2)
      ...(lesson.subtitles ? { phases: Object.fromEntries(Object.entries(phases).map(([key, phase]) => [key, { ...phase, subtitle: lesson.subtitles[key] || phase.subtitle }])) } : {}),
      // the 8–9 sheets are full lessons (owner 2026-11-06); the younger groups' sheets stay short
      ...(build === schoolLesson || build === clubLesson ? {} : { shortSheet: true }),
      ...build(program, lesson, index),
    }])),
  };
}

export const KIDS_PROGRAMS = [PROGRAM_56, PROGRAM_67, PROGRAM_89, CLUB_11];
export const KIDS_MODULES = [moduleOf(PROGRAM_56, youngLesson), moduleOf(PROGRAM_67, youngLesson), moduleOf(PROGRAM_89, schoolLesson, SCHOOL_PHASES, SCHOOL_GOALS), moduleOf(CLUB_11, clubLesson, CLUB_PHASES, CLUB_GOALS)];
