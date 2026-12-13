// KeeleSepp English B2 (docs/COURSE_FINAL_SHAPE_EN_B2.md), module 3 „Living with nature” (en-b2-011…015), stage English B1+.
// Main topic area of the English state exam: inimene ja keskkond (people and the environment), secondary: teadus ja
// tehnoloogia — climate, Estonian nature (bogs, forests), energy, sustainable consumption, a greener school. Grammar axis:
// conditionals 0–III review (011), mixed conditionals (012), unless / provided / as long as (013), wish / if only and
// would rather (014). Written new under methodology v6 (docs/EN_V6_PLAN.md §3, §6; docs/METHODOLOGY_V6.md §0;
// 2026-12-10): a lesson is ≤ 14 blocks, ≤ 90 min of work (≈ 60 in class + Harjuta / home) with ONE input; 011 opens with
// the module's cold task (2 min of speech + 6 sentences), 015 has its parallel. Exam corners of 8–12 min, never the format
// of the lesson before: 011 EL5 (a talk, up to three words), 012 ER5b (words in bold ↔ meanings), 013 ER1 (multiple-choice
// cloze), 014 ES1 (two photos). Writing loop: the EW2 report on two charts is drafted in class in 011 → „Revised version”
// in 012; the eco-blog draft of 013 → „Revised version” in 014. Listening texts are read by the teacher (no TTS;
// data.plays: every recording twice here). People in the texts are invented; facts and numbers are adapted to the level
// (owner 2026-11-25); the chart data are invented for the task. The teacher's key (Russian): module03Key.js.
//   011 AVAS R→W  A greener way to live?: cold task, the topic page, conditionals 0–III, a report on two charts (EW2).
//   012 PROB R→S  The forest we argue about: the module's article, mixed conditionals, words in context (ER5b), a debate.
//   013 KUUL L→S  Buy less, live better?: a radio interview, unless / provided / as long as, ER1, a ranking task.
//   014 PROJ R→S  A greener school: a green audit, wish / if only / would rather, two photos (ES1), the school eco-plan.
//   015 EKS       Module check: EL5 + ER5b + EW2 (short report) + ES1 on one sheet, with the cold task's parallel.
import { B, tag, teach, withShapes } from '../../blocks.js';
import { RUBRIC_SCALES } from '../../../../../worksheet-studio/engine/blocks/harnoScales.js';
import { EXPLAIN as KEY } from './module03Key.js';
import {
  withData, inLesson, purpose, withReview, mainTask, harjuta, plays, peerReply, mediaLog,
  atHome, coldTalk, coldWrite, revision, draft, exitTalk, exitLine, selfCheck, planNote, writingRubric,
} from './v6kit.js';

export const MODULE = { id: 'en-b2-module-03', course: 'enb2', title: 'Living with nature', level: 'English B1+', language: 'en', design: 'v2', template: 'v4' };

const HARJUTA = harjuta(3);
// two short blocks side by side on the printed page (the exit and the self-check)
const half = (b) => ({ ...b, width: 'half', span: 6 });
const SIT = 'Each line is a real situation. Write the verb from the brackets in the form from the rule box. Finish with a line about you.';
// a Harjuta task „situation + structure” (v6 G26): one situation line (who, where, what is needed) + the module's form,
// then „Your turn” — the learner's own line
const situations = (id, rows, note, task = 'G05', instruction = SIT) => teach(purpose(tag(B.gaps(id, 'Situation and structure.', instruction, rows, '', 'full', 'g_notice'), { task, level: 2 }),
  'You practise the lesson\'s form in situations you really meet.'), note);

const P011 = {
  goal: 'ученик пишет отчёт ≈ 200 слов по двум круговым диаграммам (EW2 report, заголовок Subject / From / To / Date), сравнивает две возрастные группы и использует условные предложения 0–III.',
  plan: [
    'Avasta (≈ 25 мин): холодная задача — 2 мин речи + 6 предложений без помощи (10 мин); слова + 3 старых слова (3 мин); страница темы „Living with nature” — единственный текст урока (10 мин: чтение + 2 вопроса устно).',
    'Harjuta (≈ 22 мин): rule box 0–III (3 мин); ситуации + конструкция (7 мин); угол экзамена EL5 — доклад о болоте, учитель читает 2 раза, ≤ 3 слов (10 мин). Домашнее задание — на этом листе.',
    'Kasuta (≈ 28 мин в классе): две диаграммы — что видно (3 мин); отчёт EW2 в классе = черновик: заголовок, вступление и первое различие (20 мин); exit: одна строка (3 мин); самопроверка (2 мин). Дома: дописать отчёт до ≈ 200 слов + 2 минуты речи + Harjuta.',
  ],
  short: 'холодная задача, страница темы (вопросы 1–2), rule box, ситуации 1–6, диаграммы, черновик отчёта, exit.',
  extra: 'вопрос 3 страницы темы как мини-дебат (a year without new clothes?).',
  errors: ['If I would have time, I would … → If I had time, I would …', 'If we will recycle, … → If we recycle, we will …', 'If I had left earlier, I would caught … → would have caught'],
};
const P012 = {
  goal: 'ученик участвует в дебатах о вырубке леса (≥ 4 реплики с причинами, ответ на аргумент другой стороны) и использует mixed conditionals (прошлое → сейчас, сейчас → прошлое).',
  plan: [
    'Avasta (≈ 25 мин): Revised version отчёта (5 мин); слова + 3 старых слова (3 мин); статья модуля „The forest we argue about” (ER2-текст) и 8 вопросов (17 мин).',
    'Harjuta (≈ 21 мин): rule box mixed conditionals (4 мин); ситуации + конструкция (7 мин); угол экзамена ER5b — слова в рамке ↔ значения (10 мин).',
    'Kasuta (≈ 26 мин в классе): вступительная речь партнёру своей стороны (6 мин); дебаты по ролевым карточкам со скрытым фактом (14 мин); exit 30–60 с (4 мин); самопроверка (2 мин). Дома: письмо в местную газету 12–14 предложений + Harjuta.',
  ],
  short: 'Revised version, статья (вопросы 1–6), rule box, ситуации, ER5b, дебаты, exit.',
  extra: 'вопрос 8 статьи всем; второй раунд дебатов со сменой сторон.',
  errors: ['If my grandad didn\'t plant the trees, I wouldn\'t have … (прошлое) → hadn\'t planted', 'If I had been braver, I would speak yesterday → were braver … would have spoken', 'If we had protected …, birds would have been common today → would be common today'],
};
const P013 = {
  goal: 'ученик договаривается с партнёром о трёх лучших способах сократить отходы семьи (ranking) и ставит условия с unless / provided / as long as.',
  plan: [
    'Avasta (≈ 18 мин): слова + 3 старых слова (3 мин); радиоинтервью „A year of nothing new” — учитель читает 2 раза, 10 пропусков (15 мин).',
    'Harjuta (≈ 30 мин): rule box (3 мин); ситуации + конструкция (7 мин); угол экзамена ER1 — клоуз с 4 вариантами (10 мин); черновик поста для эко-блога (10 мин).',
    'Kasuta (≈ 20 мин в классе): ranking в паре — 8 идей, договориться о трёх, у каждой условие (12 мин); exit (4 мин); самопроверка (2 мин). Дома: пост 120–150 слов + строка „My English network” + Harjuta.',
  ],
  short: 'слова, интервью (пропуски 1–6), rule box, ситуации, ranking, exit.',
  extra: 'ER1 на время (6 мин) ещё раз; stretch-вопрос ranking всем.',
  errors: ['unless you don\'t bring … → unless you bring … (unless уже = if not)', 'as long as it will be cheap → as long as it is cheap', 'provided if you bring → provided (that) you bring'],
};
const P014 = {
  goal: 'ученик в группе представляет школьный эко-план (4 действия: что, кто, сколько стоит, как измерить) и использует wish / if only / would rather.',
  plan: [
    'Avasta (≈ 20 мин): Revised version поста (5 мин); слова + 3 старых слова (3 мин); „Green audit” — единственный текст урока (12 мин: чтение + 3 вопроса устно: что хуже всего, что дешевле всего исправить, чего хотят ученики).',
    'Harjuta (≈ 20 мин): rule box (3 мин); ситуации + конструкция (7 мин); угол экзамена ES1 — две фотографии, ≥ 1:45 (10 мин).',
    'Kasuta (≈ 27 мин в классе): план проекта в группе (7 мин); презентация плана „школьному совету” (класс), 2 минуты на группу, два вопроса совета, голосование (14 мин); exit (4 мин); самопроверка (2 мин). Дома: письмо-предложение директору, однокурсник отвечает + Harjuta.',
  ],
  short: 'Revised version, текст аудита, rule box, ситуации, план, презентация, exit.',
  extra: 'ES1 ещё раз со сменой партнёра; голосование с одним „if only” от каждой группы.',
  errors: ['I wish we have a garden → I wish we had a garden', 'I wish I brought my cup (сожаление о прошлом) → I wish I had brought', 'I\'d rather to walk → I\'d rather walk; I\'d rather you don\'t print → you didn\'t print'],
};

const LESSONS_V6 = {
  'en-b2-011': {
    title: 'A greener way to live?',
    canDo: 'I can write a report of about 200 words that compares two charts and explains the two biggest differences, using conditional sentences.',
    discover: [
      coldTalk('en_b2_011_d_cold', 'Cold task: two minutes, no help.', 'Is this true: „Ordinary people cannot do much for nature; it is the job of governments and companies”? Think, then talk for 2 minutes.', [
        'Do you agree, partly agree or disagree?',
        'Give one example from your own life and answer someone who thinks the opposite.',
      ], `${planNote(P011)}\nХолодная задача (начальный уровень модуля): не помогать, не давать фраз, не исправлять. Отметить: позиция в первой фразе, сколько причин и примеров, есть ли контраргумент, есть ли условные предложения (If people …, they would …), 2–3 повторяющиеся ошибки. Сохранить заметки: в контрольной 015 ученик делает параллель на новую тему (две фотографии, ES1), и вы сравниваете.`),
      coldWrite('en_b2_011_d_coldw', 'Cold task in writing: 6 sentences.', 'Write the same view in 6 sentences: what you think, one example and one argument against it. No dictionary, no help.',
        'Холодная задача письменно, 6 минут, сразу после речи, та же тема. Не помогать. Собрать листы или сфотографировать: в 015 ученик пишет 6 предложений на новую тему, сравнить — позиция в первой фразе, связки, условные предложения, повторяющиеся ошибки.'),
      tag(withReview(B.vocab('en_b2_011_d_vocab', 'Words for this lesson.', ['climate change', 'an emission', 'to reduce', 'waste', 'to recycle', 'renewable energy', 'a wetland', 'a bog', 'to protect', 'sustainable', 'a carbon footprint', 'a survey', 'a share']), ['compare', 'generation', 'afford']), { topic: ['carbon footprint', 'wetland', 'renewable energy'] }),
      teach(B.topicOpener('en_b2_011_d_open', 'Living with nature: a small country with a lot of nature', [
        'Almost half of Estonia is covered by forest, and about a fifth of the country is wetland: bogs, marshes and wet meadows. For many people here, nature is not something far away. On a summer weekend they pick berries and mushrooms, walk on wooden paths across a bog or swim in one of more than two thousand lakes. In Soomaa National Park the spring floods come so regularly that locals call them the „fifth season”.',
        'But the climate is changing here too. Winters have become shorter and milder, and in many recent years there has been little snow on the coast. If winters keep getting warmer, skiing in the south may become a memory. Scientists also warn that if a bog dries out, it releases the carbon it has stored for thousands of years.',
        'Energy is a big part of the story. For decades most of the country\'s electricity came from oil shale, one of the dirtiest fuels in Europe. Today wind and sun produce a growing share, but the change is not cheap, and not every family can afford a heat pump or an electric car.',
        'And then there is the shopping bag. Clothes, phones and food all have a carbon footprint. If we bought fewer things and kept them longer, we would produce much less waste. Surveys show that young people and their parents often worry about the same problems but act in different ways. In this module you compare the habits of two generations, read about the forest debate, hear how a family cut its waste and plan a greener school.',
      ], 'Estonian Environment Agency; Statistics Estonia; Soomaa National Park (adapted for learners)', [
        'Which place in nature near your home would you most like to protect, and why?',
        'How has the weather where you live changed since you were a child?',
        'What would happen if everyone in your class stopped buying new clothes for a year?',
        'Do you and your parents care about nature in different ways? Give an example.',
      ]), 'Страница темы — единственный вход урока, 10 минут: 5 мин чтение, потом устно вопросы 1 и 2 (в паре или с вами). Вопросы 3–4 — если есть время. Найти в тексте три условных предложения (If winters keep getting warmer, … may; if a bog dries out, it releases; If we bought …, we would …) — они откроют rule box на Harjuta. Старые слова (compare, generation, afford) — в тексте. Цифры адаптированы к уровню.'),
    ],
    practice: [
      teach(B.notice('en_b2_011_p_rule', 'Rule box: four conditionals — facts, real futures, dreams and regrets.', [
        'Zero — always true (if = when): If the temperature goes above zero, snow **melts**. If snow melts fast, the river **floods**.',
        'First — a real future: If it rains on Saturday, we **will go** to the museum. If you come in April, you **will see** the floods.',
        'Second — unreal now or unlikely: If people **kept** their phones longer, shops would sell fewer. If I **were** you, I would cycle.',
        'Second with everyone / nobody: If everybody **recycled** paper, we would cut fewer trees.',
        'Third — a past that did not happen: If I **had left** earlier, I would have caught the bus. We **would have saved** money if we had turned the heating down.',
        'No will or would after if: If it rains (not „will rain”), if I had time (not „would have”).',
      ], 'full'), 'Rule box, 3 минуты: ученик находит на странице темы условные предложения и называет тип. Шкала на доске: факт (0) — реальное будущее (I) — нереальное сейчас (II) — нереальное прошлое (III).'),
      situations('en_b2_011_p_sit', [
        'Your little sister asks why her snowman disappeared. — If the temperature goes above zero, snow [melts] (melt).',
        'Your class plans a bog hike for Saturday. — If it rains, we [will go|\'ll go] (go) to the nature centre instead.',
        'Your friend wants a new phone every year. — If you [kept|used] (keep) your phone longer, you would make less waste.',
        'You dream about your town. — If I [were|was] (be) the mayor, I would build more bike lanes.',
        'You missed the bus to the eco-fair yesterday. — If I [had left|\'d left] (leave) home earlier, I would have caught it.',
        'Your family forgot to turn the heating down during the holiday. — We [would have saved|\'d have saved] (save) money if we had turned it down.',
        'A tourist asks you about Soomaa in spring. — If you come in April, you [will see|\'ll see] (see) the „fifth season”.',
        'Your neighbour throws glass into the normal bin. — If everybody [recycled] (recycle) glass, we would need fewer new bottles.',
        'You explain the spring floods at a museum. — If the snow melts quickly, the river [floods|rises] (flood) the meadows.',
        'Your turn — one thing you would change: If I [were|had|could] …, I would … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут: одна строка = одна ситуация, ученик пишет форму; в скобках базовая форма, не ответ. Строки 1, 9 — нулевой тип; 2, 7 — первый; 3, 4, 8 — второй; 5, 6 — третий. „Your turn”: целое предложение о себе, прочитать вслух — его можно взять в отчёт (что предложить школе). Эти ситуации идут и в Harjuta ученика.'),
      teach(tag(plays(B.listening('en_b2_011_p_el5', 'Exam corner: listening task 5 (a talk, up to three words).', 'You hear part of a talk twice. First read the sentences for 45 seconds. Then complete each sentence with up to three words.', [
        'Welcome to the bog trail. A bog grows very slowly, about one millimetre a year. The peat here is seven metres deep, so this bog is roughly seven thousand years old.',
        'Peat is made of moss that never fully rots, because the bog is wet and has very little oxygen. That is why bogs store so much carbon. If a bog dries out, that carbon goes back into the air.',
        'In the last century many bogs were drained for farming and peat cutting. If people had understood wetlands better, they would have protected more of them.',
        'Please stay on the wooden path: if you step off it, you may sink up to your knees, and a footprint in the moss stays for years. Bogs are also home to rare birds and to small plants that eat insects.',
        'And come back in winter. If there is enough snow, you can cross the bog on snowshoes, and it is completely silent.',
      ], [
        'A bog grows about [one millimetre|1 millimetre|a millimetre] a year.',
        'The bog on the trail is roughly [seven thousand years|7,000 years|7000 years] old.',
        'Peat is made of moss that never [fully rots|rots].',
        'If a bog dries out, its carbon goes back into [the air|the atmosphere].',
        'In the last century many bogs were drained for farming and [peat cutting].',
        'Visitors must stay on the [wooden path|path].',
        'A footprint in the moss can stay for [years].',
        'In winter you can cross the bog on [snowshoes].',
      ]), 2), { task: 'L03', harno: 'EL5' }),
      'Угол экзамена EL5 (доклад, ≤ 3 слов), 10 минут: 45 секунд ученик читает предложения и угадывает тип слова в пропуске (число? существительное?); вы читаете транскрипт два раза, как экскурсовод. Потом проверка и вопрос: какие условные предложения вы услышали (If a bog dries out …; If they had understood …, they would have protected …)?'),
      atHome(withData(writingRubric('en_b2_011_p_home', 'At home: finish your report and check it (12 points).', 'Пограничный образец (7/12): 205 слов, заголовок есть, но цифры только из диаграммы 1, различия названы без причин („Parents sort waste more.”), совета школе нет, два раза „If we will …”. Оценка: задача 1, организация 2, лексика 2, грамматика 2. Что исправить: обе цифры в каждом сравнении (40 % compared with 15 %), причина (probably because …), последний абзац — предложение школе с if. Шкала экзамена EW2 (4 × 0–4) — в контрольной 015.'), {
        instruction: `Finish your report from class (about 200 words). Check it with the four criteria, 0–3 points each. ${HARJUTA}`,
      })),
    ],
    transfer: [
      B.chart('en_b2_011_t_chart1', 'Chart 1. Pupils aged 16–19: what I do most often to live greener (%)', { kind: 'pie', unit: '%', rows: ['Buy second-hand clothes | 31', 'Walk, cycle or take the bus | 27', 'Eat less meat | 18', 'Sort waste | 15', 'Save energy at home | 9'], source: 'School council survey, 300 pupils (invented data for a learning task)' }),
      B.chart('en_b2_011_t_chart2', 'Chart 2. Parents aged 45–60: what I do most often to live greener (%)', { kind: 'pie', unit: '%', rows: ['Sort waste | 40', 'Save energy at home | 34', 'Walk, cycle or take the bus | 12', 'Eat less meat | 8', 'Buy second-hand clothes | 6'], source: 'School council survey, 300 parents (invented data for a learning task)' }),
      teach(mainTask(purpose(B.examWriting('en_b2_011_t_report', 'Your report (about 200 words).', 'In class: write the report for the school council. Compare the two charts and explain the two biggest differences.', 'report', {
        situation: 'Your school council asked 300 pupils and 300 parents what they do most often to live greener. The council wants a short report for the school website that compares the two generations. Use the header Subject / From / To / Date.',
        points: ['say what the two charts show', 'compare the two age groups', 'explain the two biggest differences and suggest reasons', 'suggest one thing the school could do'],
        words: [180, 220],
        opening: 'Subject: Green habits of pupils and parents · From: … · To: The school council · Date: …',
      }), 'A real kind of text: the state exam\'s writing task 2 in 2026 was a report on two pie charts.'),
      'report', ['Chart 1 shows that … , whereas Chart 2 …', 'The biggest difference is in … : … % compared with only … %.', 'If the school offered … , more parents would …'],
      'Add one sentence with a third conditional: what would have happened if the survey had been done ten years ago?', { task: 'W15', harno: 'EW2r' }),
      'Главная задача (report, EW2), 20 минут в классе: 2 мин — найти два самых больших различия (second-hand 31 % / 6 %; сортировка 15 % / 40 % или энергия 9 % / 34 %), 18 мин письмо: заголовок, вступление (цель отчёта), первое различие с цифрами. Это черновик: отметьте три предложения (не исправлять) — в начале 012 ученик их перепишет („Revised version”). Дома — дописать до ≈ 200 слов. Abikaart — слабому, stretch — сильному. Следить: заголовок Subject / From / To / Date, нейтральный тон, цифры точно, whereas / compared with, одно предложение с if. Шкала экзамена EW2 (4 × 0–4) — в контрольной 015.'),
      half(exitLine('en_b2_011_t_exit', 'Rewrite the sentence of your report that explains the biggest difference, after your partner\'s comment.', 'Есть ли обе цифры и причина (because / probably), а не только „pupils buy more second-hand clothes”?')),
      half(selfCheck('en_b2_011_t_self', ['My report has the header, an introduction and the two biggest differences with numbers.', 'I compared the groups with whereas, while or compared with.', 'I used at least two different conditionals correctly.'], 'Report drafted', 'I can report on charts')),
    ],
  },

  'en-b2-012': {
    title: 'The forest we argue about',
    canDo: 'I can take part in a debate about cutting forests, give reasons, answer the other side and use mixed conditionals.',
    discover: [
      teach(tag(revision('en_b2_012_d_rev', 'en-b2-011', 'report'), { task: 'G06' }), `${planNote(P012)}\n„Revised version”: см. заметку блока. После — вопрос: „When did you last walk in a forest, and what did you see?”`),
      tag(withReview(B.vocab('en_b2_012_d_vocab', 'Words for this lesson.', ['a forest owner', 'to cut down', 'clear-cutting', 'a plantation', 'old-growth forest', 'a species', 'a nest', 'the timber industry', 'to drain', 'shelter', 'the soil', 'a law', 'to debate']), ['savings', 'generation', 'independent']), { topic: ['clear-cutting', 'old-growth forest', 'timber industry'] }),
      teach(tag(B.reading('en_b2_012_d_read', 'Read the article.', 'Guess first: who argues about the forest, and why? Then read and answer in your own words. Source: adapted from news reports.', 'The forest we argue about', [
        'Ask people here what makes their country special, and many of them will say the same thing: the forest. Trees cover about half of the **landscape**, and for many families the forest means berries, mushrooms and quiet weekends. But in the last twenty years it has also become the subject of the most **heated** debate about nature in the country.',
        '',
        'On one side are forest owners and the timber industry. For them, a forest is a field that grows slowly. Wood gives work to thousands of people in the countryside, and for many small owners selling trees is an important source of **income**. „My grandfather planted these spruces in 1975,” says one owner. „If he hadn\'t planted them, I wouldn\'t have any savings for my children\'s studies now.”',
        '',
        'On the other side are scientists, nature groups and many people who live near the forests. They point to the large clear-cut areas that appear every winter, often right next to villages and hiking trails. When all the trees on a piece of land are cut at once, birds lose their nests and the soil dries out. Bird experts report a **decline** in many forest species. „If we had protected more old forest in the 1990s, these birds would still be common today,” says one researcher.',
        '',
        'Part of the problem is history. After the country became independent again, land was given back to families who had owned it before the war. Many new owners had little experience and needed money quickly, so a lot of forest was cut in a short time. Some of them lived in town and had never even seen their land.',
        '',
        'Both sides agree on some facts. The total area of forest has not fallen: by law, land must be **replanted** within a few years. What has fallen is the area of old, mixed forest where **wildlife** finds food and shelter. A young spruce plantation and an **ancient** forest full of moss and fallen trees are both called „forest”, but for a woodpecker they are completely different places.',
        '',
        'Is there a **compromise**? Some owners now leave groups of old trees standing when they cut, so that birds and insects have somewhere to live. Others cut only some of the trees and keep the forest growing all the time. These methods bring less money at first, and not every family can afford them. Some people suggest that the state should pay owners who protect nature, just as it already pays farmers who look after meadows.',
        '',
        'The debate is also about generations. Older owners often see the forest as a harvest; many young people see it as a home for wildlife and a shield against climate change. If we were better at listening to each other, the argument would be calmer. The real question is not whether to use the forest, but how to find a **balance** between today\'s income and the forest our grandchildren will walk in.',
      ], [
        ['Why does the writer call the forest debate „heated”?', 'it is the most emotional argument about nature in the country|people have very strong feelings about it'],
        ['Why do many small owners sell trees?', 'it is an important source of income|they need the money, e.g. for their children\'s studies'],
        ['What happens to birds when a piece of land is clear-cut?', 'they lose their nests|they lose their homes and food'],
        ['Why was a lot of forest cut in the 1990s?', 'new owners had little experience and needed money quickly'],
        ['Which fact do both sides agree on?', 'the total area of forest has not fallen|land must be replanted'],
        ['Why does the writer mention a woodpecker?', 'to show that a plantation and an old forest are very different for wildlife'],
        ['What is the writer\'s attitude to the debate?', 'balanced: both sides have a point, we need a compromise|calm and fair, looking for balance'],
        ['Which side would you join, and why?'],
      ]), { task: 'R13', voice: 'article' }),
      'Чтение — единственный вход урока и текст модуля (ER2-длина), 17 минут: 1 мин прогноз, 9 мин чтение, 7 мин вопросы. Вопросы 1, 6 и 7 — вывод и отношение автора: попросить показать предложение-опору. Старые слова (savings, generation, independent) — в тексте. Найти два mixed conditional (If he hadn\'t planted …, I wouldn\'t have … now; If we had protected …, these birds would still be …) — вход в rule box. Слова в рамке (bold) — для угла ER5b.'),
    ],
    practice: [
      teach(B.notice('en_b2_012_p_rule', 'Rule box: mixed conditionals — one half past, one half now.', [
        'Past → now: had + past participle, then would + verb. If she **had gone**, she would know now.',
        'The result is true today: I **wouldn\'t have** a forest now. The birds **would still be** here.',
        'Now → past: past simple, then would have + past participle. If I **were** braver, I would have asked.',
        'Another one: If he **liked** forests, he would have come.',
        'With not: If I **had checked** the map, I wouldn\'t be lost. Without English, I **wouldn\'t have understood** him.',
        'Time words help. Now: now, today, still. Past: yesterday, last year.',
      ], 'full'), 'Rule box, 4 минуты: ученик находит в статье два mixed conditional и рисует стрелку: прошлое → сейчас или сейчас → прошлое. Сравнить с третьим типом (011): If he had planted …, I would have had … — всё в прошлом.'),
      situations('en_b2_012_p_sit', [
        'Your friend yawns at the bird count. — If you [had gone|\'d gone] (go) to bed earlier, you wouldn\'t be tired.',
        'You lost the map yesterday. — If I [had taken|\'d taken] (take) a photo, I would know the way.',
        'A forest owner talks. — If my grandad hadn\'t planted trees, I [wouldn\'t have|would not have] (not / have) savings now.',
        'A teacher talks about birds. — If we had saved old forests, they [would still be] (still / be) common.',
        'You stayed silent at the meeting. — If I [were|was] (be) braver, I would have spoken.',
        'Your cousin hates the cold. — If he [liked] (like) winter, he would have come skiing.',
        'You are wet after the hike. — If I [had checked|\'d checked] (check) the forecast, I wouldn\'t be wet.',
        'Your park is now a car park. — If people [had protested|\'d protested] (protest), we would still have it.',
        'You think about the guided walk. — Without English, I [wouldn\'t have understood|would not have understood] (not / understand) the guide.',
        'Your turn — a past choice and your life now: If I [had|hadn\'t] … , I would … now. (about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1–4, 7, 8 — прошлое → сейчас (had + V3, would + глагол now); 5, 6, 9 — сейчас → прошлое (past simple, would have + V3). „Your turn”: целое предложение о себе — его можно сказать в дебатах. Эти ситуации идут и в Harjuta ученика.', 'G08', 'Read each situation. Write the verb in brackets in the right form. In the last line, write about yourself.'),
      teach(tag(B.gaps('en_b2_012_d_er5b', 'Exam corner: reading task 5.2 (words in bold).', 'Find the word in bold in the article that has each meaning. Write it exactly as in the article.', [
        'everything you see when you look across an area of land: [landscape]',
        'full of strong feelings and anger: [heated]',
        'money that a person earns or receives: [income]',
        'a fall in number or quality: [decline]',
        'given new young trees after cutting: [replanted]',
        'animals and plants that live in natural conditions: [wildlife]',
        'very, very old: [ancient]',
        'an agreement where each side gives up something: [compromise]',
        'a state where different things have equal weight: [balance]',
      ], '', 'full', 'g_read'), { task: 'R19', harno: 'ER5b' }),
      'Угол экзамена ER5b (слова в рамке ↔ толкования), 10 минут: для каждого толкования найти в статье слово в рамке, прочитать всё предложение и проверить часть речи (heated — прилагательное, decline — существительное, replanted — причастие). На экзамене наоборот: у слов в тексте выбирают букву толкования, и толкований на 3 больше — попросить сильного ученика придумать одно лишнее толкование для соседа.'),
    ],
    transfer: [
      teach(purpose(tag(inLesson(B.speaking('en_b2_012_t_open', 'Get ready: your opening statement (at least 1 minute 45 seconds).', 'Prepare for 2 minutes. Then give your opening statement to a partner. Use one mixed conditional.', [
        'What is your side? What is your best reason?',
        'Which fact from the article helps you?',
        'What will the other side say? How will you answer?',
      ], [105, 150])), { task: 'S02', fluency: true }), 'In a debate, a strong first minute wins half the argument.'),
        'Вступительная речь, 6 минут: стороны распределить по жребию; 2 мин заметки, ≥ 1:45 речи партнёру своей стороны, он называет одну сильную сторону и одну правку. Это мост от форм к дебатам.'),
      teach(mainTask(purpose(inLesson(withData(B.rolecards('en_b2_012_t_debate', 'Debate: „Our county should stop clear-cutting in forests near towns.”', 'A is for the motion, B is against. Each speaker talks for one minute, then answer each other twice. Swap sides for round two.',
        'You speak for a nature group. Reasons: birds lose nests, people need forests for walks, old forest stores carbon. Hidden fact — keep it until the second turn: near your town, 40 % of the old forest has been cut since 2005.',
        'You speak for local forest owners. Reasons: jobs, income for families, the law already says land must be replanted. Hidden fact — keep it until the second turn: the county\'s sawmill employs 120 people from the area.',
        ['If we had protected more old forest, …', 'Unless … , we will lose …', 'With respect, I disagree, because …'], ['If owners hadn\'t sold wood, many families wouldn\'t …', 'The law already says …', 'I see your point, but …']), { hiddenInfo: true })), 'A real debate: the class votes at the end.'),
      'debate', ['In my opinion, … because …', 'If we had …, we would … now.', 'I see your point, but …'],
      'Answer the hardest argument of the other side with a mixed conditional.', { task: 'S11' }),
      'Главная задача (debate), 14 минут: по минуте каждой стороне, потом два обмена ответами; во втором ходе каждая сторона открывает скрытый факт (вырубка 40 % / 120 рабочих мест) — другая сторона отвечает. Смена сторон, класс голосует. Один на один: вы — другая сторона. Abikaart — слабому, stretch — сильному. Слушать: причины, ответ на аргумент („I see your point, but …”), mixed conditionals.'),
      half(exitTalk('en_b2_012_t_exit', 'In 30–60 seconds, give your final view on the motion with one reason and one mixed conditional.', ['My view → one reason → If we had … , … would … now.'], 'Позиция + причина + mixed conditional без ошибки во времени?', 'S11')),
      half(selfCheck('en_b2_012_t_self', ['I gave my view with at least two reasons.', 'I answered an argument of the other side.', 'I used a mixed conditional correctly at least twice.'], 'Debate done', 'I can debate an environmental issue')),
      tag(atHome(B.writing('en_b2_012_t_home', 'At home: a letter to the local newspaper (12–14 sentences).', `Write to the newspaper about today's debate: your side, two reasons, one fact from the article and one mixed conditional. ${HARJUTA}`, [12, 14])), { task: 'W13' }),
    ],
  },

  'en-b2-013': {
    title: 'Buy less, live better?',
    canDo: 'I can agree with a partner on the three best ways for a family to cut its waste and set conditions with unless, provided and as long as.',
    discover: [
      tag(withReview(B.vocab('en_b2_013_d_vocab', 'Words for this lesson.', ['second-hand', 'a charity shop', 'a clothes swap', 'to repair', 'a repair café', 'to throw away', 'to last', 'a habit', 'to borrow', 'durable', 'a bargain', 'to be worth it']), ['volunteer', 'savings', 'generation']), { topic: ['repair café', 'clothes swap', 'charity shop'] }),
      teach(tag(plays(B.listening('en_b2_013_d_radio', 'Radio: a year of nothing new.', 'Listen twice to the interview, read aloud by your teacher. Write one to three words in each gap.', [
        'Host: Today\'s guest is seventeen, and last year her family of five bought almost nothing new for twelve months. Where did the idea come from?',
        'Guest: From my little brother, actually. He watched a film about plastic in the ocean and asked why our cupboards were full of things we never used. So we made a deal: no new things for a year, unless it was food, medicine or something for school.',
        'Host: What about clothes?',
        'Guest: Second-hand only. There are three charity shops in our town, and there\'s a clothes swap at the library every month. You can take as many things as you like, provided you bring something too.',
        'Host: Wasn\'t that hard for a teenager?',
        'Guest: The first month, yes. I really wanted new trainers for my birthday. In the end my aunt found an almost new pair online for a third of the price. Now I honestly don\'t care, as long as the shoes are comfortable.',
        'Host: Did anything break?',
        'Guest: Lots! The toaster, a bike, my headphones. Before, we would simply have bought new ones. This time we took them to a repair café, where volunteers fix things for free. My dad now goes there every month to help, and he has learnt to repair bikes.',
        'Host: Did you save money?',
        'Guest: Our savings grew by about two thousand euros. We spent part of it on a train trip to Latvia instead of flying.',
        'Host: What was the hardest part?',
        'Guest: Presents. People like to give new things. So we asked relatives to give us experiences instead: a concert ticket, a cooking lesson. My grandmother laughed and said her generation had lived like this all the time. But unless you explain it clearly, people think you\'re being rude.',
        'Host: Will you go on?',
        'Guest: Not so strictly. But our habits have changed. We don\'t buy anything unless we\'ve waited a week. If we still want it after seven days, we buy it, provided it\'s well made.',
        'Host: Any advice for listeners?',
        'Guest: Start small. Try one month, not one year. And remember that the greenest product is usually the one you already have.',
      ], [
        'The idea came from the speaker\'s [little brother|brother].',
        'The family could still buy food, medicine and things for [school].',
        'At the library swap you can take things if you [bring something].',
        'For her birthday the speaker wanted new [trainers].',
        'Her aunt\'s pair cost [a third] of the normal price.',
        'Broken things went to a [repair café|repair cafe].',
        'Her dad has learnt to repair [bikes].',
        'The family\'s savings grew by about [two thousand euros|2,000 euros|2000 euros].',
        'Instead of new presents, relatives gave [experiences].',
        'Now the family waits [a week|seven days|one week] before buying something.',
      ]), 2), { task: 'L04', voice: 'interview' }),
      'Слушание — единственный вход урока, 15 минут: 1 мин ученик читает пропуски и предсказывает; вы читаете транскрипт два раза (Host и Guest — разной интонацией). Старые слова (volunteer, savings, generation) — в интервью. После проверки: где гостья говорит unless / provided / as long as — это вход в rule box.'),
      B.know('en_b2_013_d_know', 'Making one pair of jeans can use several thousand litres of water, most of it to grow the cotton. Wearing clothes twice as long cuts their climate impact by almost half.', 'European Environment Agency, textiles and the environment (adapted for learners)', 'Did you know?'),
    ],
    practice: [
      teach(B.notice('en_b2_013_p_rule', 'Rule box: unless, provided, as long as.', [
        '**unless** = if … not: We don\'t buy anything **unless** we have waited a week. (= if we have not waited)',
        '**provided** (that) = only if: You can take three things **provided** you bring one.',
        '**as long as** = only if, on condition that: I don\'t mind old shoes **as long as** they are comfortable.',
        'After unless / provided / as long as, use the present for the future: Unless it **rains**, we\'ll cycle. (not „will rain”)',
        'unless + a positive verb: Unless your gran **knows** about the plan, she will buy presents. (not „unless she doesn\'t know”)',
      ], 'full'), 'Rule box, 3 минуты: ученик вспоминает из интервью три фразы-условия и заменяет unless на if … not. Ловушка: unless + отрицание = двойное отрицание.'),
      situations('en_b2_013_p_sit', [
        'Your mum wants a new sofa tomorrow. — Let\'s not buy it [unless] (if … not) we have waited a week.',
        'Your friend asks to borrow your bike. — Sure, [as long as|provided|provided that] (only if) you bring it back by six.',
        'You explain the library swap to a new classmate. — You can take three things [provided|provided that|as long as] (only if) you bring one.',
        'Your little brother wants to cycle to the repair café. — You can go [as long as|provided|provided that] (only if) you wear a helmet.',
        'A neighbour asks if the café can fix her laptop. — They can\'t test it [unless] (if … not) you bring the charger.',
        'You plan a picnic in the forest. — Unless it [rains] (rain), we\'ll cycle there on Saturday.',
        'Your dad keeps three broken toasters. — They will just take up space [unless] (if … not) somebody repairs them.',
        'You find second-hand trainers online. — I\'ll buy them [as long as|provided|provided that] (only if) they\'re my size.',
        'Your gran keeps buying you new things. — Unless she [knows] (know) about our deal, she\'ll buy more.',
        'Your turn — your condition for a greener habit: I would buy only second-hand clothes [as long as|provided|unless] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут: в скобках значение (if … not / only if), не слово — ученик выбирает союз сам; в строках 6 и 9 — форма глагола после unless (present). Строки 2–4, 8: as long as и provided оба верны. „Your turn”: целое предложение о себе, пойдёт в пост. Эти ситуации идут и в Harjuta ученика.', 'G13', 'Read who is speaking and why. Write unless, provided or as long as, or the verb in the right form. Finish the last line yourself.'),
      teach(tag(B.cloze('en_b2_013_p_er1', 'Exam corner: reading task 1 (choose A, B, C or D).', 'Read the text. For each gap choose the word that fits best.', 'Fix it, don\'t throw it', [
        'The idea of a repair café is simple: people bring broken things, and volunteers try to {*fix|make|do|build} them for free. The first one opened in Amsterdam in 2009, and today there are thousands {*of|from|with|by} them around the world.',
        '',
        'Visitors usually {*take|make|give|have} part in the repair themselves. A volunteer shows them how to open a toaster or {*replace|return|repeat|refuse} a broken zip. Many people say they had never thought they {*could|should|must|ought} do it on their own.',
        '',
        'Repair cafés do not only save money. They also {*reduce|fall|drop|sink} waste: every repaired kettle is a kettle that does not {*end|finish|stop|close} up in the bin.',
        '',
        'Of course, not everything can be saved. Some products are made {*in|on|at|by} such a way that they cannot be opened. That is why many volunteers want a „right to repair” law, which would make companies sell spare parts {*for|during|since|until} at least ten years.',
      ]), { task: 'G02', harno: 'ER1' }),
      'Угол экзамена ER1 (клоуз с 4 вариантами), 10 минут: сначала прочитать весь текст, потом для каждого пропуска спросить — какое слово образует устойчивое сочетание (take part, reduce waste, end up, in such a way)? Пропуски 1, 3, 6, 7 — коллокации; 2, 8, 9 — предлоги; 5 — модальный глагол.'),
      tag(draft('en_b2_013_p_draft', 'your post for the school eco-blog', 'Write the first paragraph (6–8 sentences): one habit your family could change, and under which conditions it would work.', 'task and reader (какая привычка, почему, при каком условии)', ['unless', 'provided', 'as long as']), { task: 'W14' }),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_013_t_rank', 'Ranking: how can a family cut its waste by half?', 'With a partner, agree on the three ideas with the biggest effect. Give each one a condition with unless, provided or as long as.', [
        'Ideas: 1 buy clothes only second-hand · 2 take broken things to a repair café · 3 wait a week before buying anything · 4 cook only what you will eat · 5 share a car with neighbours · 6 give experiences, not things · 7 borrow tools from a library · 8 buy food without packaging.',
        'Which three ideas would cut the most waste? Why?',
        'Which idea is the easiest for a family like yours, and which is the hardest?',
        'Under what condition would each of your three ideas really work?',
      ], [120, 180])), 'A real decision: your pair presents its top three to the class in 30 seconds.'),
      'ranking', ['I\'d put … first, because …', 'It would only work as long as …', 'Unless … , this idea won\'t …'],
      'Persuade the other pair to change one idea in their top three.', { task: 'S12' }),
      'Главная задача (ranking), 12 минут: 1 мин каждый сам выбирает три идеи, 7 мин договориться в паре (не просто перечислить — сравнить, уступить, поставить условие), 30 секунд — тройка классу, 3 мин — сравнить тройки пар. Abikaart — слабому, stretch — сильному. Слушать: сравнение (the biggest effect, easier than), союзы условия с present, согласие и вежливое несогласие.'),
      half(exitTalk('en_b2_013_t_exit', 'In 30–60 seconds, tell the class your pair\'s number one idea and the condition that makes it work.', ['Our number one is … → because … → it works as long as / provided …'], 'Есть причина и условие с правильным временем после unless / as long as?', 'S12')),
      half(selfCheck('en_b2_013_t_self', ['We agreed on three ideas and I explained why.', 'I gave a condition with unless, provided or as long as for each idea.', 'I used the present (not will) after unless, provided and as long as.'], 'Top three agreed', 'I can agree on priorities')),
      tag(atHome(mediaLog(B.writing('en_b2_013_t_post', 'At home: a post for the school eco-blog „One habit we could change” (120–150 words).', `Turn your draft into the whole post. Add one line to „My English network”: something you heard or read in English. ${HARJUTA}`, [15, 18]))), { task: 'W14' }),
      writingRubric('en_b2_013_t_crit', 'How your post is marked (12 points).', 'Пограничный образец (7/12): 135 слов, привычка названа, но условие одно и с ошибкой („unless we don\'t buy”), нет примера из жизни, конец обрывается. Оценка: задача 2, организация 2, лексика 2, грамматика 1. Что исправить: unless + утвердительный глагол, пример (our library swap …), последняя фраза — призыв к читателям.'),
    ],
  },

  'en-b2-014': {
    title: 'A greener school',
    canDo: 'I can present a school eco-plan with my group, say what we wish were different and what we would rather do, and answer questions.',
    discover: [
      teach(revision('en_b2_014_d_rev', 'en-b2-013', 'eco-blog post'), `${planNote(P014)}\n„Revised version”: см. заметку блока. После — вопрос: „What is the greenest thing about our school, and the least green?”`),
      tag(withReview(B.vocab('en_b2_014_d_vocab', 'Words for this lesson.', ['an audit', 'food waste', 'a canteen', 'a portion', 'a bike rack', 'to switch off', 'to print', 'a school garden', 'a budget', 'a target', 'to measure', 'an action plan']), ['reliable', 'apprenticeship', 'automation']), { topic: ['green audit', 'food waste', 'action plan'] }),
      teach(tag(B.reading('en_b2_014_d_audit', 'Read the eco-club\'s audit.', 'Read the results. Then answer the questions in your own words.', 'Green audit: our school in numbers', [
        'In October the eco-club spent two weeks checking how green our school really is. We counted, weighed and asked. Here are the main results.',
        '',
        'Food. The canteen throws away about 40 kg of food every day, mostly bread and salad. Many pupils say the portions are too big for them. „I wish they asked us how hungry we are,” wrote one pupil in our survey.',
        '',
        'Energy. In the evening, lights were on in 14 empty classrooms out of 30. The heating is the same in every room, even in the gym when nobody is there. The building has an automation system that can switch off lights, but nobody has ever set it up.',
        '',
        'Transport. In winter, 55 % of pupils come by car, although most of them live less than 3 km away. There are only 20 bike racks, and none of them has a roof. „I\'d rather cycle, but my bike gets wet and rusty,” one pupil told us.',
        '',
        'Paper. Every class prints about 2,000 pages a month. Most handouts are read once and then thrown away.',
        '',
        'The garden. The school garden behind the gym has been empty for five years, since the teacher who looked after it retired. „If only someone had taken it over!” said the head cook, who would like fresh herbs for the kitchen.',
        '',
        'What next? Our budget for next year is 1,500 euros. That is not much, so we have to choose. The eco-club is looking for reliable volunteers, and a local apprenticeship centre has offered to build new bike racks at cost price.',
        '',
        'Source: the eco-club\'s audit report, October.',
      ], [
        ['Which problem wastes the most every day, in your opinion?', 'food: 40 kg a day|the canteen\'s food waste'],
        ['Why would some pupils rather cycle but still come by car?', 'the bike racks have no roof, bikes get wet and rusty'],
        ['Which problem could the school fix almost for free? Why?', 'the lights: the automation system only needs to be set up|switching off lights'],
        ['What does the head cook\'s „If only …” tell us about the garden?', 'she is sorry nobody took it over; she wants herbs|she regrets it is empty'],
        ['What does the eco-club imply when it says „we have to choose”?', '1,500 euros is not enough to fix everything|the budget is small, so only some actions are possible'],
      ]), { task: 'R08', voice: 'infographic' }),
        'Текст аудита — единственный вход урока, 12 минут: 6 мин чтение, потом устно три вопроса: что хуже всего? что дешевле всего исправить? чего хотят сами ученики (найти wish / I\'d rather / If only)? Старые слова (reliable, apprenticeship, automation) — в тексте. Цифры понадобятся в плане проекта (бюджет 1 500 €).'),
    ],
    practice: [
      teach(B.notice('en_b2_014_p_rule', 'Rule box: wish, if only, would rather.', [
        'Wish about now — it is not true: I wish we **had** a school garden. (we don\'t have one) If only there **were** more trees!',
        'Wish about the past — a regret: I wish I **had brought** my own cup. If only we **had started** in March!',
        'wish + would — you want someone else to change: I wish people **would switch off** the lights.',
        'would rather + verb (no to): I **would rather walk** than go by car.',
        'would rather + person + past simple: I\'d rather you **didn\'t print** everything.',
      ], 'full'), 'Rule box, 3 минуты: ученик находит в тексте аудита „I wish they asked”, „I\'d rather cycle”, „If only someone had taken it over”. Время после wish „на шаг назад”: сейчас → past simple, прошлое → past perfect.'),
      situations('en_b2_014_p_sit', [
        'Your school has no roof over the bike racks. — I wish we [had] (have) a bike shelter.',
        'You bought water in a plastic bottle again. — I wish I [had brought|\'d brought] (bring) my own bottle today.',
        'Lights are on in empty classrooms every evening. — I wish people [would switch off] (switch off) the lights.',
        'The eco-club started in May, too late for the garden. — If only we [had started|\'d started] (start) in March!',
        'Your dad offers to drive you to school. — Thanks, but I [would rather walk|\'d rather walk] (rather / walk) today.',
        'Your teacher prints a 20-page handout. — I\'d rather you [didn\'t print|did not print] (not / print) everything.',
        'Your class lost the recycling competition. — I wish we [had sorted|\'d sorted] (sort) the paper better.',
        'Your friend always takes the lift to the second floor. — I wish you [would take|\'d take] (take) the stairs sometimes.',
        'You walk down your grey street. — If only there [were|was] (be) more trees here.',
        'Your turn — one wish for your school: I wish our school [had|would] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1, 9 — wish / if only о настоящем (past simple, were); 2, 4, 7 — сожаление о прошлом (had + V3); 3, 8 — wish + would (хочу, чтобы другой изменился); 5 — would rather + глагол; 6 — would rather + человек + past simple. „Your turn” пойдёт в план. Эти ситуации идут и в Harjuta ученика.', 'G05', 'Read each situation. Write the form from the rule box. In the last line, write your own wish.'),
      teach(tag(purpose(inLesson(B.speaking('en_b2_014_p_es1', 'Exam corner: speaking task 1 (two photos).', 'Look at the two photos described below. Talk for at least 1 minute 45 seconds, then answer your partner\'s question.', [
        'Photo A: after lunch in a school canteen, a pupil scrapes a full plate of food into a large bin.',
        'Photo B: pupils with gloves pick tomatoes and herbs in a school garden.',
        'Describe the two photos and compare them: what is similar and what is different?',
        'Which place would you rather spend a lunch break in, and why?',
        'Partner\'s question: What do you wish your school did with its food waste?',
      ], [105, 180])), 'The state exam\'s speaking task 1: two photos, a comparison and your opinion.'), { task: 'S06', harno: 'ES1', fluency: true }),
      'Угол экзамена ES1 (две фотографии), 10 минут: 1 мин подготовки, ≥ 1:45 речи — партнёр засекает время, один вопрос партнёра, смена. Фото описаны словами (картинок нет) — можно показать похожие фото на экране. Слушать: сравнение (both, whereas, while), предположения (It looks as if …), I\'d rather …'),
    ],
    transfer: [
      teach(tag(B.planning('en_b2_014_t_plan', 'Plan your school eco-plan.', 'In your group, choose four actions from the audit. Make notes for each one.', ['What we will do and why (one number from the audit)', 'Who does it and when', 'How much it costs (budget 1,500 €)', 'How we measure success (a target)'], 2), { task: 'W11', level: 3 }),
        'План проекта в группе (2–3 человека; один на один — с вами), 7 минут: только заметки, 4 действия, общая сумма ≤ 1 500 €. У каждого действия цифра из аудита и цель (target).'),
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_014_t_pitch', 'Present your eco-plan to the school council (2 minutes).', 'Your group presents four actions: what, who, cost and target. The council asks two questions and votes for one plan.', [
        'What are your four actions, and which problem from the audit does each one solve?',
        'Who will do the work, and how much will it cost?',
        'How will you know after a year that the plan has worked?',
        'Council: Which action would you rather drop if the budget were cut by half?',
      ], [105, 180])), 'A real decision: the class acts as the school council and chooses one plan.'),
      'project', ['Our first action is … , because the audit shows …', 'It will cost … , as long as …', 'If only the school had … — so we suggest …'],
      'Answer the council\'s question with a mixed conditional or a wish.', { task: 'S16' }),
      'Главная задача (project), 14 минут: каждая группа 2 минуты, „совет” (остальные) задаёт два вопроса, в конце голосование. Один на один: ученик представляет план вам, вы — директор и задаёте вопросы о деньгах. Abikaart — слабому, stretch — сильному. Слушать: 4 действия с цифрами, условия (as long as), wish / would rather, ответ на вопрос совета.'),
      half(exitTalk('en_b2_014_t_exit', 'In 30–60 seconds, tell the council which action matters most to you and what you wish were different at school.', ['The action that matters most → why → I wish …'], 'Есть wish с правильным временем (past simple / had + V3)?', 'S16')),
      half(selfCheck('en_b2_014_t_self', ['Our plan has four actions with a cost and a target.', 'I answered a question from the council.', 'I used wish, if only or would rather correctly at least twice.'], 'Plan presented', 'I can present a project')),
      tag(atHome(peerReply(B.writing('en_b2_014_t_letter', 'At home: a proposal to the head teacher (12–14 sentences).', `Write to the head teacher about your group's eco-plan: the problem, the four actions, the cost and one wish. ${HARJUTA}`, [12, 14]),
        'A classmate reads your proposal as the head teacher and answers in 2–3 sentences: yes, no or yes with one condition.')), { task: 'W13' }),
    ],
  },

  'en-b2-015': {
    title: 'Module check: living with nature',
    canDo: 'I can show, in the time of the exam, that I can do one task of each part of the English state exam on people and the environment.',
    assessment: true,
    discover: [
      teach(B.examPart('en_b2_015_d_partL', 'L', { minutes: 10, points: 10, tasks: 1, items: 10, note: 'Listening task 5: you hear the talk twice. 10 items, 1 point each. Target: at least 80 % in every part (the exam\'s B2 line is 75 %), and no part may be 0 points.' }),
        'Контрольная модуля, ≈ 55 минут, один лист: по одной задаче на часть (EL5, ER5b, EW2, ES1) + параллель холодной задачи 011. Не учить и не подсказывать. Баллы: L 10 + R 9 + W 16 + S 20 = 55. Цель ≥ 80 % в каждой части (линия B2 экзамена — 75 %); ни одна часть не 0 (условие Harno). ≈ 20 % пунктов из прошлых модулей: ER5b пункты 8–9 (reliable, apprenticeship — модуль 2), EL5 пункт 10 (future perfect — модуль 2). Речь (ES1) — в конце урока или на следующем уроке один на один.'),
      teach(tag(plays(B.listening('en_b2_015_d_el5', 'Listening, task 5', 'You hear part of a talk twice. Read the sentences for 45 seconds, then complete each with up to three words. Source: adapted from a public talk.', [
        'Good evening, everyone. Tonight I would like to talk about a kind of pollution that most of us never notice: light. Look up at the sky in the centre of a big city, and you might see ten or twenty stars. In a truly dark place you can see more than two thousand with your own eyes. Today about eighty per cent of people in Europe live under a sky that is never really dark.',
        'Why does it matter? First, for wildlife. Many insects fly towards street lamps and die there before the morning. Birds that travel at night lose their way when a city glows below them. Scientists think that artificial light is one of the reasons why the number of insects has fallen so fast.',
        'Second, for people. Our bodies need darkness to sleep well. If your bedroom is lit by a street lamp all night, your sleep is often shorter and lighter.',
        'Third, it wastes money and energy. A lot of light goes up into the sky, where nobody needs it.',
        'The good news is that light pollution is easy to reduce. Unlike plastic, it disappears the moment you switch it off. Some towns have already changed their street lamps. The new lamps point down, not up, and they use a warmer colour that is less harmful to insects. Others turn off part of the lighting after midnight, provided the streets are quiet. When one small town in our region did this, the council had expected complaints. In fact, after a year it had saved almost a third of its lighting costs, and hardly anyone had noticed.',
        'Our islands still have some of the darkest skies in Europe. Last year one village on Hiiumaa was recognised as a dark-sky place, and by next summer it will have welcomed its first star-watching tourists.',
        'So tonight, when you go home, look up. And if you see a light that nobody needs, ask yourself: would anyone miss it if it were off?',
      ], [
        'In a city centre you may see only ten or twenty [stars].',
        'In a really dark place people can see over [two thousand|2,000|2000] stars without a telescope.',
        'About [80 %|80%|80 per cent|four in five] of Europeans never have a truly dark sky.',
        'Many insects near street lamps are [dead|killed] by the morning.',
        'Birds that fly at night can [lose their way|get lost].',
        'People need [darkness] to sleep well.',
        'Light pollution stops [immediately|at once|straight away] when you switch the light off.',
        'The new street lamps use a [warmer colour|warmer color|warm colour] that is better for insects.',
        'When the town switched off lamps after midnight, most people [did not notice|didn\'t notice|never noticed].',
        'By next summer the Hiiumaa village will have welcomed its first [star-watching tourists|tourists].',
      ]), 2, true), { task: 'L04', harno: 'EL5', voice: 'popsci' }),
      'EL5, ≈ 6 мин: 45 секунд на чтение, вы читаете транскрипт два раза, ровно, без пауз между частями. 10 пунктов = 10 баллов. Пункты 3, 4, 7, 9 — не дословные (80 % ← „eighty per cent”; dead ← „die there”; immediately ← „the moment you switch it off”; did not notice ← „hardly anyone had noticed”): засчитывать верный смысл до 3 слов.'),
      B.examPart('en_b2_015_d_partR', 'R', { minutes: 8, points: 9, tasks: 1, items: 9, note: 'Reading task 5.2: words in bold in context ↔ meanings. 9 items, 1 point each.' }),
      tag(B.match('en_b2_015_d_er5b', 'Reading, task 5.2', 'Read each sentence. Match the word in bold with its meaning.', [
        ['The river **flooded** the meadows again in April.', 'covered the land with water'],
        ['The council wants to **reduce** street lighting after midnight.', 'to make smaller in amount'],
        ['Many young shoppers now prefer **second-hand** clothes.', 'owned or used by someone before'],
        ['Old forests give **shelter** to birds and insects.', 'a place that protects from bad weather or danger'],
        ['The bog was **drained** for farming fifty years ago.', 'with the water taken out'],
        ['Volunteers **repair** toasters and bikes for free.', 'to fix something that is broken'],
        ['These boots are **durable**: I have worn them for ten winters.', 'staying in good condition for a long time'],
        ['She is a **reliable** member of the eco-club: she always comes on time.', 'that you can trust'],
        ['He did an **apprenticeship** in a hotel kitchen.', 'training for a job while working and being paid'],
      ]), { task: 'R19', harno: 'ER5b' }),
      B.examPart('en_b2_015_d_partW', 'W', { minutes: 30, points: 16, tasks: 1, note: 'First 6 sentences: the parallel of your cold task, not marked. Then writing task 2: a short report of about 160 words, marked 4 × 0–4.' }),
      coldWrite('en_b2_015_d_coldw', 'Cold task parallel: 6 sentences.', 'Lesson 11 task, new statement: „Young people care more about nature than older people do.” Write 6 sentences: your view, an example, one argument against.',
        'Параллель холодной письменной задачи 011 (новая тема, та же форма): не оценивается баллами. Положить рядом с листом из 011 и сравнить с учеником: позиция в первой фразе, связки, условные предложения (unless, if only, mixed), повторяющиеся ошибки — что изменилось.'),
      tag(B.examWriting('en_b2_015_d_report', 'Writing, task 2', 'Write a short report of about 160 words for the school council. Use the data and write about all the points.', 'report', {
        situation: 'The school council asked all pupils how they get to school. Data (% of pupils): by car — 2016: 41, 2026: 29; by bus — 2016: 27, 2026: 30; on foot or by bike — 2016: 32, 2026: 41. Write a report for the school website with the header Subject / From / To / Date.',
        points: ['say what the data show', 'compare 2016 and 2026', 'explain the two biggest changes and suggest reasons', 'suggest what the school could do next'],
        words: [140, 180],
      }), { task: 'W15', harno: 'EW2r' }),
      B.examPart('en_b2_015_d_partS', 'S', { minutes: 8, points: 20, tasks: 1, note: 'Speaking task 1: two photos, at least 1 minute 45 seconds of your own talk, then the examiner\'s questions. Marked 4 × 0–5. It is also the parallel of your cold task.' }),
      teach(purpose(tag(B.speaking('en_b2_015_d_es1', 'Speaking, task 1: two photos', 'Look at the two photos described below. Talk for at least 1 minute 45 seconds, then answer the examiner\'s questions.', [
        'Photo A: a family sorts rubbish into five coloured bins in their kitchen.',
        'Photo B: in a repair café, a young man fixes a bike while an older woman helps him.',
        'Compare the photos: which is the better way to help nature, and why?',
        'Examiner: Would you rather repair your things or buy new ones, and why?',
        'Examiner: What do you wish people in your town did differently?',
        'Examiner: Should shops have to repair what they sell?',
        'Examiner: Do you think young people care more about nature than older people?',
        'Examiner: Which green habit would be easiest for your family, and why?',
        'Examiner: If your parents had grown up with today\'s knowledge, would they live differently now?',
      ], [105, 150]), { task: 'S06', harno: 'ES1' }), 'The parallel of your cold task in lesson 11: the same kind of view, a new topic.'),
      'ES1 и параллель холодной речи 011: 1 мин подготовки, ≥ 1:45 речи без перебивания, потом 2–3 вопроса экзаменатора. Оценить по шкале ниже (20 баллов) и сравнить с заметками 011: позиция, причины и пример, контраргумент, условные предложения, ошибки.'),
      {
        id: 'en_b2_015_d_scale', type: 'examrubric', width: 'full', span: 12, tone: 'white', goal: '',
        data: {
          title: 'Writing and speaking: marks (16 + 20 points).', instruction: 'Your teacher marks the report (4 × 0–4) and the talk (4 × 0–5) on the exam\'s scales.', scale: 'custom',
          criteria: [
            ...RUBRIC_SCALES.EW2.criteria.map((c) => ({ ...c, name: `Report: ${c.name}` })),
            ...RUBRIC_SCALES.ES.criteria.map((c) => ({ ...c, name: `Talk: ${c.name}` })),
          ],
        },
      },
    ],
  },
};

export const EXPLAIN = KEY;

export const LESSONS = withShapes(LESSONS_V6, {
  'en-b2-011': 'AVAS R→W',
  'en-b2-012': 'PROB R→S',
  'en-b2-013': 'KUUL L→S',
  'en-b2-014': 'PROJ R→S',
  'en-b2-015': 'EKS',
});
