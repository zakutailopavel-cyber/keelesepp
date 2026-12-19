// The teacher's plan of a Sunday lesson, once for both places (review of PR 1391: the plan in the CRM and the plan
// printed on the sheets differed): teacherSheet.js makes the lesson's teacher sheet from it (owner 2026-11-29: not on
// the pupils' sheets) unless the lesson has its own detailed `run`, and
// curriculum/kidsCurriculum.js writes the long form into the lesson's description. One Sunday = one lesson of one
// topic: part 1 (45 min), a snack, part 2 (45 min) (owner 2026-11-28).
// A step: { name, min, how — the short hint on the sheet, detail — the full text for the CRM, flex — takes what is
// left of the 45 minutes }. The steps follow the sheet from top to bottom.
import { COLORING_PICTURES } from '../../../../worksheet-studio/engine/blocks/kidsPictures.js';

export const PART_MINUTES = 45;
export const nameOf = (text) => (String(text || '').match(/«([^»]+)»/) || [])[1] || '';
// the name a game or a break starts with
const headOf = (text) => (String(text || '').match(/^«([^»]+)»/) || [])[1] || '';
const dot = (text) => String(text || '').replace(/\.$/, '');
// «Name»: how to play → how to play (the name is already the step's name)
const bare = (text) => String(text || '').replace(/^«[^»]+»:\s*/, '');

// the flexible step takes the rest, so a part always adds up to 45
export function timed(steps, total = PART_MINUTES) {
  const fixed = steps.reduce((sum, step) => sum + (step.flex ? 0 : step.min), 0);
  return steps.map((step) => ({ ...step, min: step.flex ? Math.max(step.min, total - fixed) : step.min }));
}

// the words that have a picture (each picture once): picture matching and picture cards
export const pictured = (lesson) => {
  const seen = new Set();
  return lesson.words.filter((w) => Array.isArray(w) && w[1] && (COLORING_PICTURES[w[1]] || String(w[1]).startsWith('ill:')) && !seen.has(w[1]) && seen.add(w[1])).slice(0, 8);
};

// the classroom commands of the 6–7 group, three new ones a lesson (course goal: the child follows at least 20
// commands); lesson 1 teaches the first seven as its own topic
export const COMMANDS_67 = [
  ['Istu!', 'Tõuse püsti!', 'Kuula!', 'Vaata!', 'Kirjuta!', 'Ava vihik!', 'Pane raamat kinni!'],
  ['Tule siia!', 'Võta pliiats!', 'Näita!'],
  ['Ütle!', 'Korda!', 'Loe!'],
  ['Joonista!', 'Värvi!', 'Lõika!'],
  ['Pane käsi püsti!', 'Oota!', 'Vasta!'],
  ['Tule tahvli juurde!', 'Mine oma kohale!', 'Ole tasa!'],
  ['Loenda!', 'Otsi!', 'Aita sõpra!'],
];
// the snack phrase grows with the course (methodist's review 2026-11-28)
const SNACKS = [
  [1, '«Palun!», «Aitäh!», «Head isu!»'],
  [3, '«Head isu!», «Aitäh!» и новая фраза — «Veel, palun!»'],
  [5, '«Head isu!», «Veel, palun!» и новая фраза — «Anna mulle …, palun!»'],
  [7, '«Anna mulle …, palun!» и новая фраза — «Mulle maitseb …» / «Ei maitse.»'],
  [9, '«Mulle maitseb …» и новая фраза — «Ma tahan vett / õuna.»'],
];
export const snackOf = (n) => SNACKS.filter(([from]) => n >= from).pop()[1];

// what a lesson of the 5–6 and 6–7 groups has on its sheets (sheets.js builds the blocks from this, the plan its steps)
export function youngShape(program, lesson, index) {
  const reader = program.id === 'k67';
  // lessons 1–2 of the 6–7 group are oral: no reading card, no gaps, no word order before the letters (review 2026-11-28)
  const reads = reader && !lesson.oral;
  const pics = pictured(lesson).length >= 3;
  const hunt = lesson.task?.type === 'letterhunt';
  const gaps = Boolean(reads && lesson.gaps?.length);
  // readers without pictures to match read and fill in the missing letter in part 1
  const gapsIn = gaps ? (pics ? 'practice' : 'discover') : '';
  // the lesson's task and a second one of the other kind (one topic, wider): a letter hunt next to the counting,
  // counting next to the letter hunt; not when the page is full (a board game, the readers' gaps)
  const second = Boolean(lesson.second) || !(lesson.board || lesson.single || gapsIn === 'practice');
  const letter = lesson.letter || (String(lesson.trace[0][0]).match(/\p{L}/u) || ['A'])[0].toUpperCase();
  return {
    n: index + 1, reader, reads, pics, hunt, gaps, gapsIn, second, letter,
    // 5–6 do not read: the lesson's words are picture cards instead of a word list (when the words have pictures)
    wordCards: !reader && pics,
    // 6–7: picture cards in part 1 next to the word list; in the fairy-tale lesson they are the heroes' pictures
    cardsIn: reader && pics,
    // lessons without pictures to match draw: in part 2, or in part 1 when the numbered picture („Minu keha”) is in part 2
    drawIn: lesson.scene ? 'discover' : pics ? '' : 'practice',
    sceneIn: lesson.scene ? 'practice' : '',
    // the number counting of the comic lessons: in part 1, or in part 2 when part 1 is full
    introIn: lesson.intro ? (lesson.introIn || 'discover') : '',
    // part 2 writes at most three rows; the last row is the home row
    rows: lesson.trace.slice(0, 3),
    // the readers put words in order at home only when they know the letters (from lesson 8)
    orderHome: reads && index >= 7,
  };
}

const traceText = (rows) => rows.map(([text]) => text.replace(/\s+/g, ' ')).join(', ');
// the longest time at the table in a row, and the longest colouring (review 2026-11-28: 5–7-year-olds)
export const PAPER_MAX = 10;
export const COLOUR_MAX = 8;

export function youngParts(program, lesson, index) {
  const shape = youngShape(program, lesson, index);
  const { n, reader, reads, pics, hunt, gapsIn, second, letter, wordCards, cardsIn, drawIn, sceneIn, introIn, rows } = shape;
  const prev = n > 1 ? program.lessons[n - 2] : null;
  const game = headOf(lesson.game);
  const noPicture = lesson.words.filter(([w, pic]) => !pic && !['tere', 'head aega', 'mina'].includes(w)).map(([w]) => w);
  const snack = snackOf(n);
  const count = { name: 'Loenda', min: 5, how: 'считаем хором и показываем пальцами', detail: 'лист «Loenda»: считаем хором и показываем пальцами, называем число по-эстонски.' };
  const draw = { name: 'Joonista ja räägi', min: 5, how: 'каждый показывает рисунок и говорит фразу', detail: 'каждый рисует в рамке, потом показывает рисунок группе и говорит о нём фразу урока.' };
  const commands = reader && n > 1 && COMMANDS_67[n - 1] ? COMMANDS_67[n - 1] : null;
  const known = COMMANDS_67.slice(0, Math.max(0, n - 1)).flat();
  const part1 = timed([
    { name: 'Круг и стишок', min: n === 1 ? 10 : 7, how: `${n === 1 ? 'знакомство, ' : ''}«Tere! Mina olen …», стишок «Laul ja luuletus» с движениями`, detail: `круг, каждый говорит «Tere! Mina olen …»${n === 1 ? ' — знакомимся, учим имена друг друга' : ''}${reader ? '; календарь: «Mis päev täna on? Mis ilm on?» — дети отвечают полным предложением' : ''}. Стишок урока с движениями: «${lesson.chant.join(' / ')}».` },
    ...(prev ? [{ name: 'Повторение', min: 5, how: 'слова прошлого урока', detail: `${reader ? 'учитель' : 'учитель (игрушка-собачка или картинка Kriksu)'} спрашивает слова и фразы прошлого урока «${prev.title}»: ${prev.ask || prev.phrases.slice(0, 2).map((x) => `«${x}»`).join(' ')}. Каждый ребёнок отвечает хотя бы раз; хвалим «Tubli!».` }] : []),
    ...(commands ? [{ name: 'Команды класса', min: 4, how: `новые: ${commands.join(' ')}`, detail: `учитель говорит команду — дети выполняют; потом командует ребёнок. Новые команды урока: ${commands.join(' ')} Повторяем прежние: ${known.join(' ')}` }] : []),
    ...(lesson.comic ? [{ name: 'Kriksu', min: 7, how: 'комикс: учитель читает, дети отвечают', detail: `комикс «${dot(lesson.comic[0])}». Учитель показывает картинки и читает за Kriksu и друзей (можно игрушкой-собачкой); в последней картинке каждый ребёнок сам отвечает Kriksu вслух, все хором повторяют. В пустом облачке ребёнок рисует то, что сказано в задании (не успели — дома).` }] : []),
    wordCards
      ? { name: 'Новые слова', min: 12, how: lesson.comic ? 'по картинкам «Tunni sõnad»' : `по картинкам «Tunni sõnad», хором и по одному; ${lesson.ask || '«Mis see on?» — «See on …»'}`, detail: `картинки «Tunni sõnad» на листе (и настоящие предметы): учитель показывает и называет каждое слово 3 раза; дети повторяют хором и по одному, показывая картинку пальцем. Вопрос — ${lesson.ask || '«Mis see on?» — «See on …»'}. Второй круг — быстрее, картинки вразбивку.${noPicture.length ? ` Слова без картинки (${noPicture.join(', ')}) — показываем жестом, предметом или на детях группы.` : ''}` }
      : { name: 'Новые слова', min: reader && !lesson.oral ? 7 : 10, how: `картинки и предметы, хором и по одному; ${lesson.ask || '«Mis see on?» — «See on …»'}`, detail: `«Tunni sõnad»: показать картинки или предметы, назвать каждое слово 3 раза; дети повторяют хором и по одному. Вопрос — ${lesson.ask || '«Mis see on?» — «See on …»'}.${noPicture.length ? ` Слова без картинки (${noPicture.join(', ')}) — показываем жестом, предметом или на детях группы.` : ''}` },
    ...(introIn === 'discover' ? [count] : []),
    ...(lesson.story ? [{ name: 'Muinasjutt', min: cardsIn ? 7 : 5, how: 'учитель читает, дети показывают картинку героя', detail: `«Kuula ja vaata»: учитель читает сказку два раза — медленно и с жестами; дети показывают героя на картинках${cardsIn ? ' «Muinasjutu pildid» под текстом' : ''} и хором повторяют повторяющиеся фразы («Tõmbab ja tõmbab!»).` }] : []),
    ...(reads && lesson.read?.length ? [{ name: 'Loe valjusti', min: 5, how: `${lesson.newLetters ? `новые буквы ${lesson.newLetters.join(', ')}; ` : ''}по слогам, пальцем по строке`, detail: `карточка «Loe valjusti» — ${lesson.read.join(' · ')}.${lesson.newLetters ? ` Новые буквы урока — ${lesson.newLetters.join(', ')}: показать карточку буквы, назвать звук, найти букву в словах урока.` : ''} Читаем по слогам хором и по одному, показывая пальцем; слово без дефиса читаем одним хлопком.` }] : []),
    ...(lesson.comic ? [] : [{ name: 'Räägime nii', min: 4, how: 'фразы урока хором и по одному', detail: `фразы урока хором и по одному, потом каждый — о себе: ${lesson.phrases.join(' · ')}` }]),
    ...(gapsIn === 'discover' ? [{ name: 'Kirjuta puuduv täht', min: 4, how: 'называем слово и пишем букву', detail: `«${dot(lesson.gapsTitle || 'Kirjuta puuduv täht.')}»: вместе называем слово, находим, чего не хватает, и пишем.` }] : []),
    ...(cardsIn && !lesson.story ? [{ name: 'Pildikaardid', min: 5, how: 'учитель показывает картинку — дети называют слово и говорят фразу', detail: 'учитель показывает картинку и спрашивает «Mis see on?» / «Kes see on?»; ребёнок называет слово и говорит полную фразу «See on …». Второй круг — быстрее, картинки вразбивку.' }] : []),
    // `drawInGame`: the drawing is the first part of the game (k56-004 «Семейный альбом»), not a step of its own
    ...(drawIn === 'discover' || (lesson.draw1 && !lesson.drawInGame) ? [draw] : []),
    { name: `Игра${game ? ` «${game}»` : ''}`, min: 6, flex: true, detail: bare(lesson.game) },
    // the little ones close part 1 together and go to wash their hands
    // (the oral lessons of the 6–7 group too: they have no reading card)
    ...(reader && (!lesson.oral || lesson.draw1) ? [] : [{ name: 'Итог 1-й части', min: reader ? 4 : 5, how: lesson.comic ? '«Peseme käed!» — и к столу' : 'каждый называет слово; «Peseme käed!» — и к столу', detail: `каждый называет одно новое слово, хвалим «Tubli!». Идём мыть руки: «Peseme käed!». Фраза перекуса сегодня: ${snack}.` }]),
  ]);
  // part 2 (review 2026-11-28): no more than 10 minutes at the table in a row — movement, paper, the second game on
  // the carpet, paper, the round-up. The paper steps follow the blocks of sheet 2 from top to bottom (sheets.js).
  const paper = (step) => ({ ...step, paper: true });
  const picmatch = paper({ name: 'Ühenda sõna ja pilt', min: 4, how: reads ? 'учитель читает слово — дети находят картинку' : 'учитель называет слово — дети показывают картинку', detail: `повторяем слова 1-й части: ${reads ? 'учитель читает слово, дети находят картинку и пишут её букву' : 'учитель называет слово, ребёнок показывает картинку; букву пишет учитель'}.` });
  const tracing = paper({ name: 'Kirjuta järele', min: 4, how: 'две строки; третья — если останется время или дома', detail: `прописи: ${traceText(rows)} — сначала пальцем в воздухе, потом по пунктиру. На уроке — первые две строки, третья — если останется время или дома.` });
  const taskName = (letterTask, target) => (letterTask ? `Leia täht ${target}` : 'Loenda');
  const taskDetail = (letterTask, target) => (letterTask ? `«Leia täht ${target}» — обвести все буквы ${target} и ${target.toLowerCase()}, каждый раз называя звук` : '«Loenda» — посчитать картинки, назвать число по-эстонски и записать цифру (малыши показывают пальцами)');
  const small = [
    ...(gapsIn === 'practice' ? [['Kirjuta puuduv täht', `«${dot(lesson.gapsTitle || 'Kirjuta puuduv täht.')}» — называем слово и пишем, чего не хватает`]] : []),
    [taskName(hunt, lesson.task?.target), taskDetail(hunt, lesson.task?.target)],
    ...(second ? [[taskName(!hunt, letter), taskDetail(!hunt, letter)]] : []),
  ];
  // the small tasks stand side by side on the sheet: one step
  const tasks = paper({ name: small.map(([name]) => name).join(' · '), min: small.length > 1 ? 6 : 4, how: small.length > 1 ? 'два коротких задания рядом' : '', detail: `${small.map(([, detail]) => detail).join('; ')}.` });
  const colour = paper({ name: 'Värvi numbrite järgi', min: 6, colour: true, how: 'называем цвета по-эстонски; не успели — докрасим дома', detail: `раскраска по номерам: смотрим на цифру, называем цвет по-эстонски и красим. Не дольше ${COLOUR_MAX} минут: кто не успел — докрасит дома.` });
  const introCount = paper({ ...count, min: 4 });
  const scene = paper({ name: 'Näita pildil', min: 4, how: 'показываем на себе и на картинке', detail: 'картинка с номерами: учитель называет слово, дети показывают часть тела на себе и на картинке и говорят «See on …»; слово к номеру пишет учитель.' });
  const game2 = { name: `Игра «${headOf(lesson.game2) || 'вторая'}»`, min: 8, flex: true, how: 'на ковре, без бумаги', detail: `та же тема шире, на ковре и без бумаги. ${bare(lesson.game2)}` };
  const [paperA, paperB] = lesson.board
    ? (pics || introIn === 'practice'
      ? [[...(pics ? [picmatch] : []), ...(introIn === 'practice' ? [introCount] : []), colour], [paper({ name: `Kirjuta järele · ${tasks.name}`, min: 8, how: 'две строки прописей и короткое задание', detail: `${tracing.detail} Затем ${tasks.detail}` })]]
      // a lesson's own drawing (`draw`, k56-003) goes under the tracing (the page fills up)
      : [[tasks, colour], [tracing, ...(lesson.draw && drawIn === 'practice' ? [paper({ ...draw, min: 4 })] : [])]])
    : pics ? [[picmatch, tasks], [colour, tracing]]
      : [[tracing, tasks], [colour, ...(drawIn === 'practice' ? [paper({ ...draw, min: 4 })] : []), ...(sceneIn ? [scene] : [])]];
  const part2 = timed([
    { name: 'Подвижная минутка', min: 5, how: headOf(lesson.move) ? `«${headOf(lesson.move)}»` : '', detail: bare(lesson.move) },
    ...(lesson.board ? [{ name: 'Lauamäng', min: 8, how: 'все вместе за одним полем, кубик и фишки', detail: `«${dot(lesson.board[0])}» — все вместе за одним полем; кубик и фишки. Учитель читает клетку, ребёнок говорит или делает (прыгнуть, помахать, показать); после ответа все хором повторяют фразу. Клетки с Kriksu — сюрприз. Хвалим каждого.` }] : []),
    ...paperA,
    game2,
    ...paperB,
    { name: 'Итог', min: 5, how: 'каждый говорит 2 слова темы, наклейка Kriksu; лист 3 — домой', detail: 'каждый ребёнок называет 2 новых слова и говорит «Head aega!»; наклейка в карточку Kriksu; раздать лист 3 «Kodus vanemaga» и коротко объяснить родителям.' },
  ]);
  return { shape, part1, part2, snack };
}

// the speaking club 10–12. Owner 2026-11-21 („давай разбавим”): every meeting differs — a 3-minute movement break in
// each part (8 games in rotation), „Leia keegi” in 4 formats in turn, part 1 starts with the game on even meetings,
// the talk grows (modules 1–2: in pairs, 3–4: in threes, 5: to the group).
export const CLUB_BREAKS = [
  '«Kõik, kellel …»: стулья в кругу, одного не хватает; «Kõik, kellel on õde / kass / sinine pluus, vahetavad kohti!»',
  '«Õpetaja ütleb»: «Õpetaja ütleb: hüppa! puuduta nina! istu!» — без слов «Õpetaja ütleb» не выполнять.',
  '«Külm – kuum»: один выходит, группа прячет карточку слова; ищет, а группа подсказывает «külm / soe / kuum!»; нашёл — называет слово.',
  '«Kujud» (замри): под музыку двигаются, музыка стоп — учитель называет слово урока, все замирают и изображают его.',
  '«Jah – ei»: справа «JAH», слева «EI»; учитель говорит предложение о детях («Mul on pikad juuksed.»), каждый перебегает на свою сторону.',
  '«Sõnapall»: мяч по кругу, поймавший называет слово урока; повторил уже сказанное — садится; последние двое — чемпионы.',
  '«Järjekord»: молча встать в ряд по дню рождения / по росту / по алфавиту имён, потом проверить вслух по-эстонски.',
  '«Peegel»: пары лицом друг к другу, один показывает действие и говорит «Ma …», партнёр повторяет движение и «Sa …».',
];
export const CLUB_FIND = [
  ['подписи', 'дети ходят по классу и спрашивают «Kas sa …?»; кто ответил «Jah», ставит подпись в строке. Цель — 5 разных подписей (учителя тоже можно спросить).'],
  ['бинго', 'дети ходят и спрашивают; кто первым собрал 4 имени, кричит «Bingo!» и читает свои 4 ответа вслух полными предложениями.'],
  ['репортёр', 'у каждого «микрофон» (маркер): спрашивает 4 разных детей, по одной строке таблицы; в конце каждый сообщает группе новость «Uudised! Mark …».'],
  ['наперегонки', 'две команды; учитель называет строку таблицы, команды за 1 минуту находят в другой команде того, кто «Jah», и говорят полным предложением. Очко команде.'],
];

// the talk closes part 2 together with „Ma oskan”; the plan of the talk is filled in first
function clubTalk(lesson, project) {
  const self = `В конце — «Ma oskan» на листе 2: каждый отмечает, что умеет; лист 2 с запиской для родителей${lesson.board || lesson.celebration ? '' : ' и кроссвордом'} — домой.`;
  if (lesson.celebration) return { name: 'Минута для родителей и «Ma oskan»', min: 17, how: 'каждый говорит около минуты, родители спрашивают', detail: `каждый ребёнок говорит около минуты о своей любимой теме клуба, родители задают по вопросу. ${self}` };
  if (project) return { name: 'Презентация проекта и «Ma oskan»', min: 14, how: 'каждый говорит около минуты с проектом в руках', detail: `каждый с готовым продуктом в руках говорит около минуты, двое слушателей задают по одному вопросу. ${self}` };
  const plan = 'лист 2 — «Valmista ette oma minut»: каждый дописывает строки плана (4 минуты, кто не успел — говорит по готовым строкам)';
  if (lesson.module <= 2) return { name: 'Рассказ в парах и «Ma oskan»', min: 13, how: 'план (4 минуты), потом минута партнёру (таймер); «Ma oskan»', detail: `${plan}; затем около минуты рассказывает партнёру (таймер 1 мин), партнёр задаёт 1 вопрос, потом меняются; перед всей группой — только желающие. Тема: ${lesson.talk} ${self}` };
  if (lesson.module <= 4) return { name: 'Рассказ в тройках и «Ma oskan»', min: 13, how: 'план (4 минуты), потом минута двоим слушателям; «Ma oskan»', detail: `${plan}; затем говорит около минуты двоим слушателям, слушатели задают по вопросу и говорят группе одну вещь, которую запомнили. Тема: ${lesson.talk} ${self}` };
  return { name: 'Минута рассказа и «Ma oskan»', min: 13, how: 'план (4 минуты), потом минута перед группой (таймер); «Ma oskan»', detail: `${plan}; затем каждый говорит около минуты перед группой (таймер), остальные задают по вопросу. Тема: ${lesson.talk} ${self}` };
}

// Methodist's review 2026-11-28: a part had 6–8 steps of 3–7 minutes — too many switches. Now five steps a part
// (the 3-minute movement break is one of them) with real minutes: pair work 10, the talk 13 with its plan; the written
// tasks of page 2 are „if there is time” (`extra1` / `extra2`, printed under the plan without minutes) or go home.
export function clubParts(program, lesson, index) {
  const n = index + 1;
  const [roleTitle] = lesson.roles;
  const [extraTitle] = lesson.extra;
  const [pairTitle] = lesson.pair;
  const project = lesson.inModule === 4 && !lesson.celebration;
  const break1 = CLUB_BREAKS[(2 * n - 2) % CLUB_BREAKS.length];
  const break2 = CLUB_BREAKS[(2 * n - 1) % CLUB_BREAKS.length];
  const [findKind, findHow] = CLUB_FIND[(n - 1) % CLUB_FIND.length];
  const findTitle = lesson.findTitle || 'Leia keegi, kes …';
  // on even meetings the game comes right after the words (it uses them), on odd ones it closes part 1
  const gameFirst = n % 2 === 0;
  const game1 = nameOf(lesson.game1);
  const game = { name: `Игра${game1 ? ` «${game1}»` : ''}`, min: 10, flex: true, detail: bare(lesson.game1) };
  const moreWords = lesson.words.some(([, , pic]) => !pic);
  const part1 = timed([
    { name: 'Круг и слова', min: 12, how: `«Tere! Kuidas läheb?»${n > 1 ? ' + 2 вопроса прошлой встречи' : ''}; слова — список рядом и карточки с листа 3, «Raskemad sõnad» — объяснить без слова`, detail: `«Tere! Kuidas läheb?» — каждый отвечает и задаёт вопрос соседу.${n > 1 ? ' Плюс 2 вопроса с карточек прошлой встречи.' : ''} Затем слова: список «Tunni sõnad» на листе 1 и карточки с картинками${moreWords ? ' и «Veel sõnu»' : ''} с листа 3 — быстро, хором (простые слова дети уже знают). Главное — «Raskemad sõnad»: учитель объясняет слово по-эстонски, дети угадывают, затем каждый говорит предложение с одним сложным словом. Слабым — только слова из списка, сложные слова — сильным. Образец: ${lesson.model || lesson.phrases[0][1]}` },
    ...(gameFirst ? [game] : []),
    { name: 'Räägime nii', min: 7, how: `вопрос — ответ по рамке${lesson.past ? ', строка «Minevik» — прошедшее время' : ''}, потом «Lauseehitaja» в парах`, detail: `рамка «Räägime nii» — учитель спрашивает, дети отвечают по образцу;${lesson.past ? ' строка «Minevik»: учитель говорит форму настоящего времени, дети хором — прошедшего (ma käin → ma käisin), она нужна в парной работе;' : ''} затем «Lauseehitaja» в парах — каждый говорит по предложению с каждым образцом (sest / aga / siis).` },
    { name: 'Разминка-движение', min: 3, how: `«${nameOf(break1)}»`, detail: break1 },
    { name: `Paaristöö «${pairTitle}»`, min: 10, how: 'карточки A/B с листа 3, ответы — в таблицу, потом меняются', detail: lesson.pairHow || 'карточки A/B с листа 3 — не показывать друг другу, спрашивать и записывать ответы в таблицу на листе 1, потом поменяться.' },
    ...(gameFirst ? [] : [game]),
  ]);
  const extra1 = [
    'диалог на стр. 2 листа 1 — читаем с учителем и вписываем пропущенные слова, затем в ролях A/B и о себе',
    lesson.story
      ? `комикс Kriksu «${dot(lesson.story[0])}» — учитель читает за Kriksu, дети за остальных; последняя реплика «Sina» — каждый отвечает вслух и пишет ответ в пустое облачко`
      : '«Kirjuta lünka sobiv sõna» и «Pane sõnad järjekorda» — каждое готовое предложение ребёнок читает вслух',
  ];
  const game2 = nameOf(lesson.game2);
  const part2 = timed([
    { name: `${findTitle} — сегодня ${findKind}`, min: 8, how: 'ходим по классу и спрашиваем', detail: `сначала учитель показывает, как из строки сделать вопрос (${/kellel/.test(findTitle) ? 'on koer → «Kas sul on koer?»' : 'käib → «Kas sa käid …?»'}). Затем ${findHow}` },
    lesson.board
      ? { name: 'Lauamäng', min: 10, how: 'группы по 3–4, кубик и фишки', detail: `«${dot(lesson.board[0])}» — группы по 3–4 ребёнка, кубик и фишки (пуговицы, монетки). Бросают кубик, идут вперёд и выполняют задание клетки по-эстонски полным предложением; не смог — стоит на месте. Клетки с Kriksu — сюрприз (вперёд или назад). Учитель ходит между группами и слушает, чтобы говорили полным предложением.` }
      : { name: 'Küsimuste kaardid', min: lesson.celebration ? 4 : project ? 5 : 6, how: 'с листа 3', detail: 'карточки вопросов с листа 3: дети тянут карточку, задают вопрос соседу, тот отвечает полным предложением и тянет следующую.' },
    { name: 'Разминка-движение', min: 3, how: `«${nameOf(break2)}»`, detail: break2 },
    { name: `Rollid${game2 ? ` «${game2}»` : ''}`, min: 10, flex: true, how: `карточки «${roleTitle}» и «${extraTitle}» с листа 3`, detail: `карточки «${roleTitle}» и «${extraTitle}» с листа 3. ${lesson.game2}` },
    clubTalk(lesson, project),
  ]);
  const extra2 = ['запасные игры без письма — «Seleta sõna» (объяснить слово с карточки «Raskemad sõnad», не называя его) или «Kuum tool» (один на стуле отвечает на вопросы группы и добавляет «sest …»)'];
  return { part1, part2, extra1, extra2, project, snack: 'фразы в рамке ниже, только по-эстонски' };
}

// what is done only when there is time left (or goes home): one line under a part's plan
export const extraLine = (items) => `Если останется время (или домой): ${items.join('; ')}.`;
// the long form for the CRM: numbered steps with minutes
export const planLines = (steps) => steps.map((step, i) => `${i + 1}. ${step.name} (${step.min} мин): ${step.detail || step.how}`);
