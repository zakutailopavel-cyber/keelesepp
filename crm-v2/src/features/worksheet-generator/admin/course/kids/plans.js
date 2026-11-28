// The teacher's plan of a Sunday lesson, once for both places (review of PR 1391: the plan in the CRM and the plan
// printed on the sheets differed): sheets.js prints the short form on top of „1. osa” and „2. osa”, and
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
  return lesson.words.filter((w) => Array.isArray(w) && w[1] && COLORING_PICTURES[w[1]] && !seen.has(w[1]) && seen.add(w[1])).slice(0, 8);
};

// what a lesson of the 5–6 and 6–7 groups has on its sheets (sheets.js builds the blocks from this, the plan its steps)
export function youngShape(program, lesson, index) {
  const reader = program.id === 'k67';
  const pics = pictured(lesson).length >= 3;
  const hunt = lesson.task?.type === 'letterhunt';
  const gaps = Boolean(reader && lesson.gaps?.length);
  // readers without pictures to match read and fill in the missing word in part 1
  const gapsIn = gaps ? (pics ? 'practice' : 'discover') : '';
  // the lesson's task and a second one of the other kind (one topic, wider): a letter hunt next to the counting,
  // counting next to the letter hunt; not when the page is full (a board game, the readers' gaps)
  const second = !(lesson.board || lesson.single || gapsIn === 'practice');
  const letter = lesson.letter || (String(lesson.trace[0][0]).match(/\p{L}/u) || ['A'])[0].toUpperCase();
  return {
    n: index + 1, reader, pics, hunt, gaps, gapsIn, second, letter,
    // picture cards in part 1 (the new words with their pictures) when there is no comic and no story
    cardsIn: pics && !lesson.comic && !lesson.story,
    // lessons without pictures to match draw: in part 2, or in part 1 when the numbered picture („Minu keha”) is in part 2
    drawIn: lesson.scene ? 'discover' : pics ? '' : 'practice',
    sceneIn: lesson.scene ? 'practice' : '',
    // the number counting of the comic lessons: in part 1, or in part 2 when part 1 is full
    introIn: lesson.intro ? (lesson.introIn || 'discover') : '',
    // part 2 writes at most three rows; the last row is the home row
    rows: lesson.trace.slice(0, 3),
  };
}

const traceText = (rows) => rows.map(([text]) => text.replace(/\s+/g, ' ')).join(', ');

export function youngParts(program, lesson, index) {
  const shape = youngShape(program, lesson, index);
  const { n, reader, pics, hunt, gapsIn, second, letter, cardsIn, drawIn, sceneIn, introIn, rows } = shape;
  const prev = n > 1 ? program.lessons[n - 2] : null;
  const game = headOf(lesson.game);
  const noPicture = lesson.words.filter(([w, pic]) => !pic && !['tere', 'head aega', 'mina'].includes(w)).map(([w]) => w);
  const count = { name: 'Loenda', min: 5, how: 'считаем хором и показываем пальцами', detail: 'лист «Loenda»: считаем хором и показываем пальцами, называем число по-эстонски.' };
  const draw = { name: 'Joonista ja räägi', min: 5, how: 'каждый показывает рисунок и говорит фразу', detail: 'каждый рисует в рамке, потом показывает рисунок группе и говорит о нём фразу урока.' };
  const part1 = timed([
    { name: 'Круг и стишок', min: 7, how: '«Tere! Mina olen …», стишок «Laul ja luuletus» с движениями', detail: `круг, каждый говорит «Tere! Mina olen …»${reader ? '; календарь: «Mis päev täna on? Mis ilm on?» — дети отвечают полным предложением' : ''}. Стишок урока с движениями: «${lesson.chant.join(' / ')}».` },
    ...(prev ? [{ name: 'Повторение', min: 5, how: 'слова прошлого урока', detail: `${reader ? 'учитель' : 'учитель (игрушка-собачка или картинка Kriksu)'} спрашивает слова и фразы прошлого урока «${prev.title}»: ${prev.ask || prev.phrases.slice(0, 2).map((x) => `«${x}»`).join(' ')}. Каждый ребёнок отвечает хотя бы раз; хвалим «Tubli!».` }] : []),
    ...(lesson.comic ? [{ name: 'Kriksu', min: 7, how: 'комикс — учитель читает, каждый ребёнок отвечает в последней картинке', detail: `комикс «${dot(lesson.comic[0])}». Учитель показывает картинки и читает за Kriksu и друзей (можно игрушкой-собачкой); в последней картинке каждый ребёнок сам отвечает Kriksu вслух, все хором повторяют. В пустом облачке ребёнок рисует то, что сказано в задании (не успели — дома).` }] : []),
    { name: 'Новые слова', min: reader ? 7 : 10, how: `картинки, хором и по одному; ${lesson.ask || '«Mis see on?» — «See on …»'}`, detail: `«Tunni sõnad»: показать картинки или предметы, назвать каждое слово 3 раза; дети повторяют хором и по одному. Вопрос — ${lesson.ask || '«Mis see on?» — «See on …»'}.${noPicture.length ? ` Слова без картинки (${noPicture.join(', ')}) — показываем жестом или на детях группы.` : ''}` },
    ...(introIn === 'discover' ? [count] : []),
    ...(lesson.story ? [{ name: 'Muinasjutt', min: 5, how: 'учитель читает, дети показывают героев', detail: '«Kuula ja vaata»: учитель читает сказку два раза — медленно и с жестами; дети показывают героев на карточках и хором повторяют повторяющиеся фразы.' }] : []),
    ...(reader && lesson.read?.length ? [{ name: 'Loe valjusti', min: 5, how: 'по слогам, пальцем по строке', detail: `карточка «Loe valjusti» — ${lesson.read.join(' · ')}. Читаем по слогам хором и по одному, показывая пальцем.` }] : []),
    ...(lesson.comic ? [] : [{ name: 'Räägime nii', min: 4, how: 'фразы урока хором и по одному', detail: `фразы урока хором и по одному, потом каждый — о себе: ${lesson.phrases.join(' · ')}` }]),
    ...(gapsIn === 'discover' ? [{ name: 'Kirjuta puuduv sõna', min: 4, how: 'читаем вслух и пишем', detail: '«Kirjuta puuduv täht või sõna»: читаем предложение вслух, вместе находим слово и пишем его.' }] : []),
    ...(cardsIn ? [{ name: 'Pildikaardid', min: 5, how: 'учитель показывает картинку — дети называют слово и говорят фразу', detail: 'учитель показывает картинку и спрашивает «Mis see on?» / «Kes see on?»; ребёнок называет слово и говорит полную фразу «See on …». Второй круг — быстрее, картинки вразбивку.' }] : []),
    ...(drawIn === 'discover' ? [draw] : []),
    { name: `Игра${game ? ` «${game}»` : ''}`, min: 5, flex: true, detail: bare(lesson.game) },
    // the second game takes the topic wider (owner 2026-11-28: one topic per Sunday, but broader)
    ...(lesson.game2 ? [{ name: `Игра «${headOf(lesson.game2) || 'вторая'}»`, min: lesson.comic ? 8 : 7, detail: `та же тема шире. ${bare(lesson.game2)}` }] : []),
  ]);
  const picmatch = { name: 'Ühenda sõna ja pilt', min: 5, how: 'повторяем слова 1-й части', detail: `повторяем слова 1-й части: ${lesson.comic ? 'учитель называет слово, ребёнок показывает картинку; букву пишет учитель' : 'учитель читает слово, дети находят картинку и пишут её букву'}.` };
  const tracing = { name: 'Kirjuta järele', min: 7, how: '', detail: `прописи: ${traceText(rows)} — сначала пальцем в воздухе, потом по пунктиру и сами до конца строки.` };
  const taskOf = (letterTask, target) => (letterTask
    ? { name: `Leia täht ${target}`, min: second ? 4 : 5, how: '', detail: `обвести все буквы ${target} и ${target.toLowerCase()}, каждый раз называя звук.` }
    : { name: 'Loenda', min: second ? 4 : 5, how: '', detail: 'посчитать картинки, назвать число по-эстонски и записать цифру (малыши показывают пальцами).' });
  const tasks = [
    ...(gapsIn === 'practice' ? [{ name: 'Kirjuta puuduv täht', min: 5, how: '', detail: '«Kirjuta puuduv täht või sõna»: читаем слово вслух и пишем, чего не хватает.' }] : []),
    taskOf(hunt, lesson.task?.target),
    ...(second ? [taskOf(!hunt, letter)] : []),
  ];
  const colour = { name: 'Värvi numbrite järgi', min: 6, how: 'называем цвета по-эстонски', detail: 'раскраска по номерам: смотрим на цифру, называем цвет по-эстонски и красим.', ...(lesson.board ? {} : { flex: true }) };
  const part2 = timed([
    { name: 'Подвижная минутка', min: 5, how: headOf(lesson.move) ? `«${headOf(lesson.move)}»` : '', detail: bare(lesson.move) },
    ...(lesson.board ? [{ name: 'Lauamäng', min: 10, flex: true, how: 'все вместе за одним полем, кубик и фишки', detail: `«${dot(lesson.board[0])}» — все вместе за одним полем; кубик и фишки. Учитель читает клетку, ребёнок говорит или делает (прыгнуть, помахать, показать); после ответа все хором повторяют фразу. Клетки с Kriksu — сюрприз. Хвалим каждого.` }] : []),
    ...(introIn === 'practice' ? [{ ...count, min: 4 }] : []),
    // the same order as the blocks of sheet 2 (sheets.js)
    ...(lesson.board ? [...(pics ? [picmatch] : []), colour, tracing, ...tasks]
      : pics ? [picmatch, ...tasks, colour, tracing]
        : [tracing, ...tasks, colour, ...(drawIn === 'practice' ? [draw] : []), ...(sceneIn ? [{ name: 'Kirjuta pildile sõnad', min: 5, how: 'показываем на себе и на картинке', detail: 'картинка с номерами: дети показывают часть тела на себе, называют её и пишут слово к номеру (малышам пишет учитель).' }] : [])]),
    { name: 'Итог', min: 5, how: 'каждый говорит 2 слова темы, наклейка Kriksu; лист 3 — домой', detail: 'каждый ребёнок называет 2 новых слова и говорит «Head aega!»; наклейка в карточку Kriksu; раздать лист 3 «Kodus vanemaga» и коротко объяснить родителям.' },
  ]);
  return { shape, part1, part2, snack: '«Head isu!», «Aitäh!»' };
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

function clubTalk(lesson, project) {
  if (lesson.celebration) return { name: 'Минута для родителей', min: 15, how: 'каждый говорит около минуты, родители спрашивают', detail: 'каждый ребёнок говорит около минуты о своей любимой теме клуба, родители задают по вопросу.' };
  if (project) return { name: 'Презентация проекта', min: 12, how: 'каждый говорит около минуты с проектом в руках', detail: 'каждый с готовым продуктом в руках говорит около минуты, двое слушателей задают по одному вопросу.' };
  const plan = 'лист 2 — «Valmista ette oma minut»: каждый дописывает 6 строк плана';
  if (lesson.module <= 2) return { name: 'Рассказ в парах', min: 8, how: 'заполнить план, потом минута партнёру (таймер)', detail: `${plan}; затем около минуты рассказывает партнёру (таймер 1 мин), партнёр задаёт 1 вопрос, потом меняются; перед всей группой — только желающие. Тема: ${lesson.talk}` };
  if (lesson.module <= 4) return { name: 'Рассказ в тройках', min: 8, how: 'заполнить план, потом минута двоим слушателям', detail: `${plan}; затем говорит около минуты двоим слушателям, слушатели задают по вопросу и говорят группе одну вещь, которую запомнили. Тема: ${lesson.talk}` };
  return { name: 'Минута рассказа', min: 8, how: 'заполнить план, потом минута перед группой (таймер)', detail: `${plan}; затем каждый говорит около минуты перед группой (таймер), остальные задают по вопросу. Тема: ${lesson.talk}` };
}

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
  const game = { name: `Игра${game1 ? ` «${game1}»` : ''}`, min: 8, flex: true, detail: bare(lesson.game1) };
  const moreWords = lesson.words.some(([, , pic]) => !pic);
  const part1 = timed([
    { name: 'Круг', min: 4, how: `«Tere! Kuidas läheb?»${n > 1 ? ' + 2 вопроса прошлой встречи' : ''}`, detail: `«Tere! Kuidas läheb?» — каждый отвечает и задаёт вопрос соседу.${n > 1 ? ' Плюс 2 вопроса с карточек прошлой встречи.' : ''}` },
    { name: 'Слова', min: lesson.story ? 6 : 7, how: 'список рядом + карточки с листа 3; «Raskemad sõnad» — объяснить без слова', detail: `список «Tunni sõnad» на листе 1 и карточки с картинками${moreWords ? ' и «Veel sõnu»' : ''} с листа 3 — быстро, хором (простые слова дети уже знают). Главное — «Raskemad sõnad»: учитель объясняет слово по-эстонски, дети угадывают, затем каждый говорит предложение с одним сложным словом. Образец: ${lesson.model || lesson.phrases[0][1]}` },
    ...(gameFirst ? [game] : []),
    { name: 'Räägime nii', min: lesson.story ? 5 : 6, how: 'вопрос — ответ по рамке, потом «Lauseehitaja» в парах', detail: 'рамка «Räägime nii» — учитель спрашивает, дети отвечают по образцу; затем «Lauseehitaja» в парах — каждый говорит по предложению с каждым образцом (sest / aga / siis).' },
    { name: 'Разминка-движение', min: 3, how: `«${nameOf(break1)}»`, detail: break1 },
    { name: `Paaristöö «${pairTitle}»`, min: 7, how: 'карточки A/B с листа 3, ответы — в таблицу', detail: lesson.pairHow || 'карточки A/B с листа 3 — не показывать друг другу, спрашивать и записывать ответы в таблицу на листе 1, потом поменяться.' },
    { name: 'Диалог', min: 5, how: 'стр. 2: читаем A/B, потом говорим о себе', detail: 'стр. 2 листа 1: сначала читаем с учителем и вписываем пропущенные слова, затем в ролях A/B, затем пары говорят его о себе.' },
    lesson.story
      ? { name: 'Kriksu', min: 4, how: 'комикс, ответ — в пустом облачке', detail: `комикс «${dot(lesson.story[0])}» — учитель читает за Kriksu, дети за остальных героев; последняя реплика — «Sina»: каждый отвечает Kriksu вслух, потом пишет свой ответ в пустое облачко.` }
      : { name: 'Kirjutame', min: 5, how: 'стр. 2: слово в пропуск и порядок слов; каждое предложение — вслух', detail: 'стр. 2 листа 1: «Kirjuta lünka sobiv sõna» — слово из рамки, и «Pane sõnad järjekorda»; каждое готовое предложение ребёнок читает вслух. Не успели — дома.' },
    ...(gameFirst ? [] : [game]),
  ]);
  const game2 = nameOf(lesson.game2);
  const part2 = timed([
    { name: `${findTitle} — сегодня ${findKind}`, min: 8, how: 'ходим по классу и спрашиваем', detail: `сначала учитель показывает, как из строки сделать вопрос (${/kellel/.test(findTitle) ? 'on koer → «Kas sul on koer?»' : 'käib → «Kas sa käid …?»'}). Затем ${findHow}` },
    lesson.board
      ? { name: 'Lauamäng', min: 12, how: 'группы по 3–4, кубик и фишки', detail: `«${dot(lesson.board[0])}» — группы по 3–4 ребёнка, кубик и фишки (пуговицы, монетки). Бросают кубик, идут вперёд и выполняют задание клетки по-эстонски полным предложением; не смог — стоит на месте. Клетки с Kriksu — сюрприз (вперёд или назад). Учитель ходит между группами и слушает, чтобы говорили полным предложением.` }
      : { name: 'Küsimuste kaardid', min: lesson.celebration ? 3 : project ? 5 : 7, how: 'с листа 3', detail: 'карточки вопросов с листа 3: дети тянут карточку, задают вопрос соседу, тот отвечает полным предложением и тянет следующую.' },
    { name: 'Разминка-движение', min: 3, how: `«${nameOf(break2)}»`, detail: break2 },
    { name: `Rollid${game2 ? ` «${game2}»` : ''}`, min: 10, flex: true, how: `карточки «${roleTitle}» и «${extraTitle}» с листа 3`, detail: `карточки «${roleTitle}» и «${extraTitle}» с листа 3. ${lesson.game2}` },
    clubTalk(lesson, project),
    { name: 'Ma oskan', min: 2, how: 'записка родителям — домой', detail: `«Ma oskan» на листе 2 — каждый отмечает, что умеет; лист 2 с запиской для родителей${lesson.board || lesson.celebration ? '' : ' и кроссвордом'} — домой.` },
  ]);
  return { part1, part2, project, snack: 'фразы в рамке ниже, только по-эстонски' };
}

// the long form for the CRM: numbered steps with minutes
export const planLines = (steps) => steps.map((step, i) => `${i + 1}. ${step.name} (${step.min} мин): ${step.detail || step.how}`);
