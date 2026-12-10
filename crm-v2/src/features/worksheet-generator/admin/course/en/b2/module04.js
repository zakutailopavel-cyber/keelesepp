// KeeleSepp English B2 (docs/COURSE_FINAL_SHAPE_EN_B2.md), module 4 „Science around us” (en-b2-016…020), stage English B2-.
// Main topic area of the English state exam: teadus ja tehnoloogia (science and technology), secondary: inimene ja ühiskond —
// everyday technology, discoveries, medicine, Estonian science (the gene bank, digital prescriptions, Öpik's comet cloud).
// Grammar axis: the passive in all tenses (016), it is said / is believed to (+ to have done) (017), have / get something
// done (018), the passive with modals, present and past (019). Written new under methodology v6 (docs/EN_V6_PLAN.md §3, §6;
// docs/METHODOLOGY_V6.md §0; 2026-12-11): a lesson is ≤ 14 blocks, ≤ 90 min of work (≈ 60 in class + Harjuta / home) with
// ONE input; 016 opens with the module's cold task (2 min of speech + 6 sentences), 020 has its parallel. Exam formats taught
// here: EL4 (interview answers ↔ questions) and ER5a (gapped text). Exam corners of 8–12 min, never the format of the lesson
// before: 016 EL4, 017 ER5a, 018 ER6 (word formation), 019 ES2 (a topic card). Writing loop: the „Science explained” article
// is drafted in class in 016 → „Revised version” in 017; the letter to a research lab (EW1) is drafted in 018 → „Revised
// version” in 019. Listening texts are read by the teacher (no TTS; data.plays: every recording twice here). People in the
// texts are invented except the historical scientists (Fleming, Öpik, Oort); facts and numbers are adapted to the level
// (owner 2026-11-25); the survey data are invented for the task. The teacher's key (Russian): module04Key.js.
// EL4 uses the matching form of `examlisten` (answers ↔ questions) without the exam's two extra questions: the engine's
// „speakers” form with extras prints Estonian labels (an `arendaja` task, see the PR).
//   016 RÄÄK L→S  Science you use every day: cold task, the topic page, the passive in all tenses, EL4, a popsci talk.
//   017 LUGE R→S  Two discoveries: two texts (jigsaw), it is said / is believed to, ER5a, the jigsaw exchange.
//   018 KUUL L→W  Meet a scientist: a radio interview, have / get something done, ER6, an interview, a letter to a lab (EW1).
//   019 PROB R→S  What does our class think about science?: a survey report, modal passives, ES2, a class survey.
//   020 EKS       Module check: EL4 + ER5a + EW1 + ES2 on one sheet, with the cold task's parallel.
import { B, tag, teach, withShapes } from '../../blocks.js';
import { RUBRIC_SCALES } from '../../../../../worksheet-studio/engine/blocks/harnoScales.js';
import { EXPLAIN as KEY } from './module04Key.js';
import {
  withData, inLesson, purpose, withReview, mainTask, harjuta, plays, peerReply, mediaLog,
  atHome, coldTalk, coldWrite, revision, draft, exitTalk, selfCheck, planNote, writingRubric,
} from './v6kit.js';

export const MODULE = { id: 'en-b2-module-04', course: 'enb2', title: 'Science around us', level: 'English B2-', language: 'en', design: 'v2', template: 'v4' };

const HARJUTA = harjuta(4);
// two short blocks side by side on the printed page (the exit and the self-check)
const half = (b) => ({ ...b, width: 'half', span: 6 });
const SIT = 'Read who is speaking and why. Build the passive from the verb in brackets. End with one line about yourself.';
// a Harjuta task „situation + structure” (v6 G26): one situation line (who, where, what is needed) + the module's form,
// then „Your turn” — the learner's own line
const situations = (id, rows, note, task = 'G05', instruction = SIT) => teach(purpose(tag(B.gaps(id, 'Situation and structure.', instruction, rows, '', 'full', 'g_notice'), { task, level: 2 }),
  'You practise the lesson\'s form in situations you really meet.'), note);
// EL4 (state exam listening task 4): the interviewer's questions are not heard; the learner matches each answer with its
// question. The matching form of examlisten: left = „Answer n”, right = the question
const answersToQuestions = (id, title, instruction, answers, questions, n = 2) => plays(B.examListen(id, title, instruction, 'match',
  answers, questions.map((q, i) => [`Answer ${i + 1}`, q]), 'g_read', n), n, true);

const P016 = {
  goal: 'ученик за 2 минуты понятно объясняет одиннадцатилетним одно изобретение или открытие (popsci) и использует пассив в разных временах.',
  plan: [
    'Avasta (≈ 25 мин): холодная задача — 2 мин речи + 6 предложений без помощи (10 мин); слова + 3 старых слова (3 мин); страница темы „Science around us” (10 мин: чтение + вопросы 1–2 устно).',
    'Harjuta (≈ 20 мин): rule box пассив во всех временах (3 мин); ситуации + конструкция (7 мин); черновик статьи „Science explained” для школьного журнала (10 мин).',
    'Kasuta (≈ 30 мин в классе): угол экзамена EL4 — интервью с ведущей научного шоу, ответы ↔ вопросы, учитель читает 2 раза (10 мин); главная задача — 2-минутное объяснение изобретения „для пятиклассников” (12 мин); exit (4 мин); самопроверка (2 мин). Дома: статья 15–18 предложений + Harjuta.',
  ],
  short: 'холодная задача, страница темы (вопросы 1–2), rule box, ситуации 1–6, EL4, объяснение, exit.',
  extra: 'вопрос 4 страницы темы (gene bank) как мини-дебат; второй раунд объяснения с новым партнёром на 1 минуту.',
  errors: ['The app was wrote → was written (V3)', 'The robots have tested in many cities → have been tested (пассив, роботов тестировали)', 'A new lab is building → is being built (пассив в continuous)'],
};
const P017 = {
  goal: 'ученик рассказывает партнёру историю открытия из своего текста (jigsaw), отвечает на вопросы и использует it is said / is believed to (have done).',
  plan: [
    'Avasta (≈ 27 мин): Revised version статьи (5 мин); слова + 3 старых слова (3 мин); два текста — A о пенициллине, B об облаке комет Öpik; каждый читает свой, отвечает на 4 вопроса своего текста (19 мин).',
    'Harjuta (≈ 20 мин): rule box it is said / is believed to (3 мин); ситуации + конструкция (7 мин); угол экзамена ER5a — текст с пропущенными предложениями, 2 лишних (10 мин).',
    'Kasuta (≈ 22 мин в классе): jigsaw — рассказ партнёру без текста, партнёр заполняет сетку, 2 вопроса, сравнение открытий (14 мин); exit (4 мин); самопроверка (2 мин). Дома: научная новость по-английски + строка „My English network” + Harjuta.',
  ],
  short: 'Revised version, свой текст (вопросы 1–2 своего текста), rule box, ситуации, jigsaw, exit.',
  extra: 'ER5a на время (6 мин) ещё раз; третий вопрос jigsaw (которое открытие требовало больше смелости) всем классом.',
  errors: ['Penicillin is believed to save millions → is believed to have saved (прошлое)', 'It is said him to be → He is said to be / It is said that he is', 'Öpik is thought that he wrote → Öpik is thought to have written'],
};
const P018 = {
  goal: 'ученик берёт интервью у учёного (≥ 6 вопросов и 2 уточняющих), пишет в классе первую половину письма в лабораторию (EW1) и использует have / get something done.',
  plan: [
    'Avasta (≈ 18 мин): слова + 3 старых слова (3 мин); радиоинтервью с исследовательницей генного центра — учитель читает 2 раза, 10 пропусков (15 мин).',
    'Harjuta (≈ 25 мин): rule box have / get something done (3 мин); ситуации + конструкция (7 мин); угол экзамена ER6 — словообразование (8 мин); черновик письма в лабораторию (10 мин).',
    'Kasuta (≈ 22 мин в классе): интервью по ролевым карточкам со скрытым фактом, смена ролей (14 мин); exit (4 мин); самопроверка (2 мин). Дома: письмо ≈ 120 слов (EW1) + Harjuta.',
  ],
  short: 'слова, интервью (пропуски 1–6), rule box, ситуации, черновик письма, интервью в паре, exit.',
  extra: 'ER6 на время ещё раз; второе интервью с другим учёным (робот / вакцина / климат).',
  errors: ['I tested my eyes (сам себе?) → I had my eyes tested', 'I had tested my eyes → I had my eyes tested (порядок: have + предмет + V3)', 'I want to repair my bike at the shop → I want to have / get my bike repaired'],
};
const P019 = {
  goal: 'ученик в группе проводит опрос класса (4 вопроса с модальным пассивом), считает ответы и за минуту докладывает результаты.',
  plan: [
    'Avasta (≈ 25 мин): Revised version письма (5 мин); слова + 3 старых слова (3 мин); статья „Who do teenagers trust about science?” — единственный текст урока, 8 вопросов (17 мин).',
    'Harjuta (≈ 20 мин): rule box модальный пассив (3 мин); ситуации + конструкция (7 мин); угол экзамена ES2 — карточка-монолог ≥ 1:45 (10 мин).',
    'Kasuta (≈ 23 мин в классе): опрос — 4 вопроса в группе, опросить 5 одноклассников, отчёт за минуту (15 мин); exit (4 мин); самопроверка (2 мин). Дома: пост с результатами, одноклассник отвечает + Harjuta.',
  ],
  short: 'Revised version, статья (вопросы 1–6), rule box, ситуации, опрос, exit.',
  extra: 'ES2 ещё раз со сменой партнёра; общая таблица результатов всех групп на доске.',
  errors: ['Animal testing should banned → should be banned', 'It could have prevented → could have been prevented (пассив в прошлом)', 'Should be phones allowed? → Should phones be allowed? (порядок слов в вопросе)'],
};

const LESSONS_V6 = {
  'en-b2-016': {
    title: 'Science you use every day',
    canDo: 'I can talk to younger pupils for two minutes and explain an invention or a discovery, using the passive in different tenses.',
    discover: [
      coldTalk('en_b2_016_d_cold', 'Cold task: two minutes, no help.', 'Do you agree: „Science is too difficult for ordinary people; it should be left to experts”? Think for a minute, then talk for 2 minutes.', [
        'Do you agree, partly agree or disagree?',
        'Give one example from your own life and answer someone who thinks the opposite.',
      ], `${planNote(P016)}\nХолодная задача (начальный уровень модуля): не помогать, не давать фраз, не исправлять. Отметить: позиция в первой фразе, сколько причин и примеров, есть ли контраргумент, есть ли пассив (is made, was invented …), 2–3 повторяющиеся ошибки. Сохранить заметки: в контрольной 020 ученик делает параллель на новую тему (карточка ES2), и вы сравниваете.`),
      coldWrite('en_b2_016_d_coldw', 'Cold task in writing: 6 sentences.', 'Now write your view in 6 sentences: your opinion, one example and one argument against it. Work alone, without a dictionary.',
        'Холодная задача письменно, 6 минут, сразу после речи, та же тема. Не помогать. Собрать листы или сфотографировать: в 020 ученик пишет 6 предложений на новую тему, сравнить — позиция в первой фразе, связки, пассив, повторяющиеся ошибки.'),
      tag(withReview(B.vocab('en_b2_016_d_vocab', 'Words for this lesson.', ['a discovery', 'an invention', 'research', 'a researcher', 'an experiment', 'to develop', 'to test', 'a laboratory', 'a gene', 'evidence', 'a breakthrough', 'to publish', 'a prescription']), ['replace', 'reliable', 'reduce']), { topic: ['invention', 'breakthrough', 'gene'] }),
      teach(B.topicOpener('en_b2_016_d_open', 'Science around us: a small country with big ideas', [
        'Every time you make a video call, pick up a medicine or track a parcel, you use the results of research. Most of the time we do not notice it. A pill is taken, a message is sent, a parcel is delivered, and nobody asks who made it possible. Yet behind each of these small moments there are years of experiments, failures and a few lucky breakthroughs.',
        'Estonia is a small country, but some of its ideas have travelled far. The software of one famous video-calling app was written by engineers in Tallinn. Small six-wheeled delivery robots, developed by a local company, have been tested on the pavements of many cities around the world. And when you visit a doctor here, your prescription is not printed on paper: it is sent straight to the pharmacy, where it can be seen as soon as you walk in.',
        'Medicine is another field where the country is known for its research. Since the early 2000s, blood samples have been collected from about a fifth of all adults for the national gene bank. Researchers hope that one day a patient\'s genes will be used to choose the right medicine before the first pill is taken. Some scientists believe that this kind of personal medicine could reduce the number of bad reactions to drugs.',
        'But science is not only about machines and medicine. It is also a way of thinking: ask a question, test an idea, look at the evidence and accept that you may be wrong. That is why reliable information matters so much. A study that has never been checked by other experts cannot replace one that has. In this module you explain an invention, read about two great discoveries, interview a scientist and ask your class what it really thinks about science.',
      ], 'Estonian Research Council; Estonian Biobank; e-Estonia (adapted for learners)', [
        'Which invention would you find it hardest to live without for a week, and why?',
        'Do you think robots will deliver most parcels in ten years? Why or why not?',
        'Where you live, how do patients get their prescriptions and test results?',
        'Would you give a blood sample to a gene bank? What would you want to know first?',
      ]), 'Страница темы, 10 минут: 5 мин чтение, потом устно вопросы 1 и 2 (в паре или с вами). Вопросы 3–4 — если есть время. Найти в тексте пять пассивных форм разных времён (is sent, was written, have been tested, will be used, has never been checked) — они откроют rule box на Harjuta. Старые слова (replace, reliable, reduce) — в тексте. Цифры и факты адаптированы к уровню.'),
    ],
    practice: [
      teach(B.notice('en_b2_016_p_rule', 'Rule box: the passive in all tenses — the action matters more than the doer.', [
        'Present simple — facts and processes: Millions of calls **are made** every day. Prescriptions **are sent** to the pharmacy.',
        'Past simple — history: The software **was written** in Tallinn. Penicillin **was discovered** by accident.',
        'Present perfect — a result up to now: The robots **have been tested** in many cities.',
        'Continuous — happening now or then: A new lab **is being built**. The samples **were being checked** when the power went off.',
        'Future and past perfect: The results **will be published** next spring. By 2010 thousands of samples **had been collected**.',
        'Add by + the doer only when it matters: The app was written by four engineers (not „by someone”).',
      ], 'full'), 'Rule box, 3 минуты: ученик находит на странице темы пассивные формы и называет время. Формула на доске: be (в нужном времени) + V3. Сравнить: The robots have tested … (роботы сами тестировали?) — The robots have been tested.'),
      situations('en_b2_016_p_sit', [
        'A tourist asks about video calls. — Millions of calls [are made] (make) here every day.',
        'Your gran asks about her prescription. — It [is sent|\'s sent] (send) straight to the pharmacy.',
        'You see an old laptop at a museum. — The app [was written] (write) on a computer like this.',
        'Your brother asks about penicillin. — It [was discovered] (discover) by accident.',
        'Your neighbour fears the delivery robot. — Relax, these robots [have been tested|\'ve been tested] (test) a lot.',
        'You pass a building site with a friend. — A new lab [is being built] (build) here.',
        'Your teacher explains a failed experiment. — The samples [were being checked] (check) when the power went off.',
        'You hear a researcher on the radio. — The results [will be published] (publish) next spring.',
        'A guide shows you the gene bank. — By 2010, many samples [had been collected] (collect).',
        'Your turn — a thing you use: My … [was made|was bought|is used|was invented] (make / buy / use / invent) in … (about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут: одна строка = одна ситуация, ученик строит форму пассива; в скобках базовая форма, не ответ. Строки 1–2 — present simple; 3–4 — past simple; 5 — present perfect; 6–7 — continuous; 8 — future; 9 — past perfect. „Your turn”: целое предложение о себе, прочитать вслух — его можно взять в объяснение. Эти ситуации идут и в Harjuta ученика.', 'G13'),
      atHome(withData(writingRubric('en_b2_016_p_rubric', 'At home: check your article before you hand it in (12 points).', 'Пограничный образец (7/12): 150 слов, изобретение названо, но объяснение для взрослых (трудные слова без примера), нет вопроса в начале, пассив только в past simple, два раза „was invent”. Оценка: задача 1, организация 2, лексика 2, грамматика 2. Что исправить: вопрос-крючок в начале, одна картинка словами (It works a bit like …), пассив минимум в двух временах (is used today, has been tested), V3 без ошибок.'), {
        instruction: `Finish your article at home (15–18 sentences). Check it with the four criteria, 0–3 points each. ${HARJUTA}`,
      })),
      tag(draft('en_b2_016_p_draft', 'your „Science explained” article', 'Write the first paragraph (6–8 sentences) for the school magazine: what the invention is, and how and when it was developed.', 'task and reader (понятно ли одиннадцатилетнему: одна идея, один пример, без трудных слов)', ['was', 'been', 'is used'], [6, 8], 'g_use'), { task: 'W14' }),
    ],
    transfer: [
      teach(tag(answersToQuestions('en_b2_016_t_el4', 'Exam corner: listening task 4 (answers and questions).', 'You hear a science presenter\'s answers twice, but not the questions. Match each answer with the question that was asked.', [
        'Answer 1. Almost by accident. Our chemistry department was asked to send someone to a children\'s festival. Nobody else went, so I did, and a week later I was invited onto TV.',
        'Answer 2. Keeping it simple without making it wrong. My rule is simple: one idea, one picture, one example.',
        'Answer 3. Of course. Last year our volcano exploded too early, and the studio was covered in foam.',
        'Answer 4. The egg and the bottle. The egg is pulled into the bottle by the air pressure. People still send me videos of it.',
        'Answer 5. Every script is read by a real scientist before we film it. Last month a whole part was rewritten: the study was not reliable.',
        'Answer 6. Because science is not only done in laboratories. A spoon or a balloon can show a big idea at home.',
        'Answer 7. A question at the start and a surprise in the middle. At the end you should be able to explain it to your own grandmother.',
        'Answer 8. A series about the human body. Each episode will be filmed somewhere new, even in an operating theatre.',
      ], [
        'How did you become a science presenter?',
        'What is the hardest part of explaining science to children?',
        'Do things ever go wrong on the show?',
        'Which experiment do your viewers like most?',
        'How do you make sure your facts are right?',
        'Why do you use so many everyday objects?',
        'What should a good explanation always include?',
        'What are you planning for next season?',
      ]), { task: 'L05', harno: 'EL4', voice: 'popsci' }),
      'Угол экзамена EL4 (ответы ↔ вопросы), 10 минут: 1 мин ученик читает вопросы и угадывает, о чём будет каждый ответ (ключевые слова: by accident, hardest, wrong, facts …). Вы читаете ТОЛЬКО ответы, два раза, перед каждым — номер („Answer one”). На экзамене вопросов на 2 больше, чем ответов; здесь 8 ↔ 8 — для сильного ученика закрыть один вопрос рукой. После проверки: какие советы ведущей возьмёте в своё объяснение (one idea, one picture, one example; a question at the start)? Найти пассив в ответах (was asked, is pulled, is read, will be filmed).'),
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_016_t_explain', 'Explain it simply (2 minutes).', 'Explain your invention or discovery to a class of eleven-year-olds: what it is, how it was developed, and why it matters.', [
        'Choose one: the video call · the delivery robot · the digital prescription · penicillin · the vaccine · the bicycle · the fridge · your own idea.',
        'Start with a question: Have you ever wondered how …?',
        'Say how it was invented or developed, and how it is used today.',
        'Give one picture in words: It works a bit like …',
        'Partner: ask one question an eleven-year-old would ask.',
      ], [105, 150])), 'A real audience: younger pupils need a clear idea, one picture and one example.'),
      'presentation', ['Have you ever wondered how … ?', 'It was invented / developed in … by …', 'Today it is used … — it works a bit like …'],
      'Explain one idea that is still being researched today, with the passive in the present continuous.', { task: 'S15' }),
      'Главная задача (presentation, popsci), 12 минут: 1 мин выбор и заметки (только ключевые слова), 2 мин объяснение партнёру „как пятиклассникам”, партнёр задаёт один детский вопрос, смена; потом 2–3 ученика для класса. Один на один: вы — пятиклассник с вопросом „Why?”. Abikaart — слабому, stretch — сильному. Слушать: вопрос в начале, понятная картинка (It works a bit like …), пассив минимум в двух временах.'),
      half(exitTalk('en_b2_016_t_exit', 'In 30–60 seconds, explain your invention again to a new partner: what it is, how it was developed, why it matters.', ['What it is → how it was invented or developed → why it matters'], 'Есть пассив (was invented / is used) без ошибки в V3 и понятный пример?', 'S15')),
      half(selfCheck('en_b2_016_t_self', ['I explained the idea so that an eleven-year-old could follow it.', 'I used the passive in at least two tenses.', 'I gave one example or a picture in words.'], 'Science explained', 'I can explain science simply')),
      tag(atHome(B.writing('en_b2_016_t_home', 'At home: your „Science explained” article (15–18 sentences).', `Finish your article from class: what it is, how it was developed, how it is used today and one surprising fact. ${HARJUTA}`, [15, 18])), { task: 'W14' }),
    ],
  },

  'en-b2-017': {
    title: 'Two discoveries',
    canDo: 'I can talk about a great discovery, retell it to a partner without the text and use it is said and is believed to.',
    discover: [
      teach(tag(revision('en_b2_017_d_rev', 'en-b2-016', '„Science explained” article'), { task: 'G06' }), `${planNote(P017)}\n„Revised version”: см. заметку блока. После — вопрос: „Which discovery do you think saved the most lives in history?”`),
      tag(withReview(B.vocab('en_b2_017_d_vocab', 'Words for this lesson.', ['mould', 'bacteria', 'an infection', 'to cure', 'an antibiotic', 'by accident', 'an observatory', 'a comet', 'a telescope', 'to predict', 'to prove', 'a theory', 'resistant']), ['volunteer', 'species', 'require']), { topic: ['antibiotic', 'observatory', 'comet'] }),
      teach(tag(B.reading('en_b2_017_d_read', 'Jigsaw: read your text.', 'Partner A reads Text A, partner B reads Text B. Answer only the questions on your text. Source: adapted from histories of science.', 'Two discoveries', [
        '**Text A. The mould that changed medicine**',
        '',
        'In September 1928 a Scottish scientist, Alexander Fleming, came back to his London laboratory after a summer holiday. He was not known for being tidy. Before leaving, he had piled up dishes of bacteria on a bench, and one of them had been left open near the window. It is said that he almost threw it away. Then he noticed something strange: around a spot of blue-green mould, the bacteria had disappeared.',
        '',
        'Fleming realised that the mould produced something that killed bacteria, and he called it penicillin. But he could not make enough of it, and for more than ten years his discovery was almost forgotten. Many scientists believed it would never work as a medicine.',
        '',
        'Everything changed during the Second World War. A team in Oxford found a way to produce the drug, and in 1941 it was given to the first patient, a police officer with a terrible infection. He got better for a few days, but then the supply ran out and he died. Soon, however, factories in America were producing penicillin in huge tanks. Thousands of volunteers helped to test it, and by the end of the war it was being used to treat wounded soldiers.',
        '',
        'Penicillin is believed to have saved more than a hundred million lives. Today, however, doctors warn that antibiotics must be used carefully: bacteria that meet them too often can change and become resistant, and some species can no longer be killed by the old drugs.',
        '',
        '**Text B. The cloud nobody could see**',
        '',
        'In 1932 a young astronomer at the observatory in Tartu asked a simple question: where do comets come from? Comets appear in the sky, shine for a few weeks and then disappear for hundreds of years. Ernst Öpik calculated that they could not simply travel around the Sun forever.',
        '',
        'His answer was surprising. Far beyond the last planet, he suggested, there must be a huge cloud of icy bodies. From time to time one of them is pushed towards the Sun by a passing star, and it becomes a comet. Nobody could see this cloud, and nobody could prove that it existed. Many astronomers thought the idea was too strange.',
        '',
        'Eighteen years later, the Dutch astronomer Jan Oort came to a similar conclusion and described the cloud in more detail. For a long time it was known only by his name. Today it is often called the Öpik–Oort cloud, and Öpik\'s paper is said to have been one of the first serious theories about the edge of the Solar System.',
        '',
        'Öpik\'s own life was not easy. In 1944 he left Estonia as a refugee and later worked for decades at an observatory in Northern Ireland. He is thought to have written more than three hundred scientific papers. The cloud is believed to be so far away that no telescope can see it directly. Its existence requires the maths, not the eye.',
      ], [
        ['A: What did Fleming notice around the spot of mould?', 'the bacteria had disappeared|there were no bacteria'],
        ['A: Why was the discovery almost forgotten for ten years?', 'he could not make enough of it|scientists believed it would never work as a medicine'],
        ['A: What does the story of the first patient suggest about the early drug?', 'there was too little of it|the supply was too small'],
        ['A: Why do doctors warn about antibiotics today?', 'bacteria can change and become resistant|the old drugs no longer kill some bacteria'],
        ['B: Why did Öpik think comets come from somewhere far away?', 'they disappear for hundreds of years|they cannot travel around the Sun forever'],
        ['B: According to Öpik, what turns an icy body into a comet?', 'a passing star pushes it towards the Sun'],
        ['B: Why did many astronomers doubt the idea at first?', 'nobody could see the cloud or prove it existed|it seemed too strange'],
        ['B: What does the writer mean by „its existence requires the maths, not the eye”?', 'we know about the cloud from calculations, not because we can see it'],
      ]), { task: 'R13', voice: 'article' }),
      'Чтение — единственный вход урока (два коротких текста, jigsaw), 19 минут: пары A / B (при нечётном числе — третий читает текст B вместе с B; один на один — ученик читает A, вы рассказываете B). 9 мин чтение своего текста, 6 мин ответы на 4 вопроса своего текста, 4 мин — подчеркнуть 2–3 главных факта для рассказа. Вопросы A3, B3 и B4 — вывод: попросить показать предложение-опору. Старые слова (volunteer, species, require) — в текстах. Найти it is said that …, is believed to have saved, is thought to have written — вход в rule box.'),
    ],
    practice: [
      teach(tag(B.notice('en_b2_017_p_rule', 'Rule box: it is said, is believed to — when we are not completely sure.', [
        '**It is said** that Fleming almost threw the dish away. (people say it; we cannot check)',
        'Person / thing + is said / believed / thought + to + verb (now): The cloud **is believed to be** huge. The oak **is said to be** 500 years old.',
        'An earlier action — to have + V3: Penicillin **is believed to have saved** millions. Öpik **is thought to have written** 300 papers.',
        'Other verbs in the same pattern: Bacteria **are known to change** quickly. The robots are expected to arrive in May.',
        'The old view: It **was believed** that the drug would never work.',
      ], 'full'), { task: 'G02', level: 1 }), 'Rule box, 3 минуты: ученик находит в своём тексте фразы с said / believed / thought и называет: сейчас (to be) или раньше (to have + V3). Ловушка: It is said him to be … — так нельзя; либо It is said that he is …, либо He is said to be …'),
      situations('en_b2_017_p_sit', [
        'Your friend asks about the old oak in your park. — It [is said to be|\'s said to be] (say / be) 500 years old.',
        'You explain penicillin to your cousin. — It [is believed to have saved] (believe / save) millions of lives.',
        'A museum guide shows you Öpik\'s desk. — He [is thought to have written] (think / write) over 300 papers.',
        'Your doctor tells you not to stop your antibiotics early. — Bacteria [are known to change] (know / change) quickly.',
        'Your history teacher talks about the 1930s. — It [was believed] (believe) that penicillin would never work.',
        'You read a rumour online about a new phone. — [It is said|It\'s said] (say) that it will be waterproof.',
        'You tell your class about the comet cloud. — The cloud [is believed to be] (believe / be) very far away.',
        'Your grandad tells you about a village inventor. — She [is said to have built] (say / build) the first radio in the village.',
        'You show your friend a meteorite in a museum. — It [is thought to have fallen|is believed to have fallen] (think / fall) here thousands of years ago.',
        'Your turn — a story about your town or family: … [is said to|is believed to|is thought to] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1, 4, 7 — сейчас (to + глагол); 2, 3, 8, 9 — раньше (to have + V3); 5, 6 — It + was / is + V3 (+ that). В скобках — какой глагол-„говорят” и какое действие; форму ученик строит сам. „Your turn”: целое предложение о своём городе или семье — его можно сказать в jigsaw. Эти ситуации идут и в Harjuta ученика.', 'G08', 'Read each situation. Write both verbs in brackets in the right form. In the last line, write about your town or family.'),
      teach(tag(B.insertion('en_b2_017_p_er5a', 'Exam corner: reading task 5.1 (gapped text).', 'Six sentences have been removed from the text. Choose the right sentence for each gap. There are two extra sentences.', 'How a new medicine is tested', [
        'Before a new medicine reaches a pharmacy, it has usually been tested for ten years or more. [[Most new drugs never get that far.]] Out of every hundred ideas, only a few survive all the steps.',
        '',
        'First, the drug is tested in the laboratory, on cells and sometimes on animals. [[Scientists want to know whether it works and whether it is safe at all.]] If the results look promising, the first trial on people can begin.',
        '',
        'In the first phase, the drug is given to a small group of healthy volunteers. [[They are paid for their time and checked by doctors every day.]] The aim is not to cure anyone, but to find a safe dose.',
        '',
        'The next phases are much bigger, and hundreds or even thousands of patients take part. [[Half of them are given the new drug, and the other half receive a pill that looks the same but contains nothing.]] Neither the patients nor their doctors know who has received what. [[This way, nobody\'s hopes can change the results.]]',
        '',
        'Finally, all the data are checked by a national or European agency. [[Only then can the medicine be sold.]] Even after that, doctors keep reporting any side effects they notice.',
      ], [
        'The first antibiotics were made from mould.',
        'Many patients prefer to buy their medicine online.',
      ]), { task: 'R16', harno: 'ER5a' }),
      'Угол экзамена ER5a (текст с пропущенными предложениями, 2 лишних), 10 минут: стратегия — 1) прочитать весь текст без пропусков; 2) для каждого пропуска посмотреть на предложение ДО и ПОСЛЕ: местоимения и слова-ссылки (They, This way, Only then, Half of them) показывают, что стоит рядом; 3) проверить лишние: первое предложение верно по теме, но не связано ни с одним пропуском. На экзамене текст длиннее, 8 пропусков.'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_017_t_jigsaw', 'Jigsaw: tell your partner your discovery.', 'Without looking at your text, tell your partner your discovery in about 2 minutes. Your partner fills in the grid and asks two questions.', [
        'Grid: who? · when and where? · what was found? · by accident or by calculation? · what was believed at first? · what is it believed to have changed?',
        'Listener: ask two questions — What surprised you most? Why was it not accepted at once?',
        'Together: which discovery changed more lives, and which needed more courage? Agree on one answer for each.',
      ], [105, 150])), 'A real information gap: only you know your story, and your partner needs it.'),
      'jigsaw', ['It is said that … / It was believed that …', 'At first … , but later …', 'It is believed to have …'],
      'Compare the two scientists: what did they have in common, and what was completely different?', { task: 'S05', fluency: true }),
      'Главная задача (jigsaw), 14 минут: 2 мин заметки — только 5 ключевых слов, текст закрыть; по 2 минуты рассказ, партнёр заполняет сетку в тетради и задаёт два вопроса; 4 мин — общий ответ на два вопроса „Together”; 2 пары коротко классу. Один на один: ученик рассказывает A, вы — B, ученик заполняет сетку. Abikaart — слабому, stretch — сильному. Слушать: порядок событий, it is said / is believed to have, ответы на вопросы без текста.'),
      half(exitTalk('en_b2_017_t_exit', 'In 30–60 seconds, tell the class which of the two discoveries changed more lives, with one sentence with „is believed to”.', ['Our choice → why → It is believed to have … / It is said that …'], 'Есть is believed to have + V3 (или to be) без ошибки и причина?', 'S05')),
      half(selfCheck('en_b2_017_t_self', ['I told my discovery in the right order without reading.', 'I answered my partner\'s two questions.', 'I used it is said / is believed to correctly at least twice.'], 'Jigsaw done', 'I can retell a discovery')),
      tag(atHome(mediaLog(B.writing('en_b2_017_t_home', 'At home: science news I found in English (13–14 sentences).', `Retell some science news you found in English with it is said or is believed to. Log it in „My English network”. ${HARJUTA}`, [13, 14]))), { task: 'W12' }),
    ],
  },

  'en-b2-018': {
    title: 'Meet a scientist',
    canDo: 'I can take part in an interview with a scientist, ask follow-up questions and use have / get something done.',
    discover: [
      tag(withReview(B.vocab('en_b2_018_d_vocab', 'Words for this lesson.', ['a gene donor', 'a blood sample', 'a side effect', 'a risk', 'to prevent', 'a patient', 'a treatment', 'to analyse', 'a consent form', 'privacy', 'cholesterol', 'a painkiller']), ['survey', 'remember', 'employer']), { topic: ['gene donor', 'side effect', 'privacy'] }),
      teach(purpose(tag(inLesson(B.speaking('en_b2_018_d_before', 'Before you listen: would you give your genes to science?', 'Think for 1 minute. Then talk to your partner for about 2 minutes. Your partner asks one question.', [
        'Would you give a blood sample to a gene bank? Why or why not?',
        'What would you like to know about your own health, and what would you rather not know?',
        'Who should be allowed to see your health data?',
      ], [105, 150])), { task: 'S02', fluency: true }), 'You collect your own ideas before you hear a real researcher.'),
        'Разговор перед слушанием, 5 минут: 1 мин подумать, ~2 мин каждый говорит партнёру, партнёр задаёт один вопрос. Не исправлять — это вход в тему и в слова урока (gene donor, privacy, risk). Вопрос 3 вернётся в интервью (employers).'),
      teach(tag(plays(B.listening('en_b2_018_d_radio', 'Radio: a day at the gene centre.', 'Listen twice to the interview, read aloud by your teacher. Write one to three words in each gap. Source: adapted from a radio interview.', [
        'Host: My guest today works at a university gene centre. Kristel, what does your working day look like?',
        'Guest: Less exciting than people imagine! I spend most of the day at a computer. The blood samples were collected years ago; now we analyse the data. A typical question is: why do some people get a side effect from a medicine and others don\'t?',
        'Host: Did you always want to be a scientist?',
        'Guest: Not at all. At school I wanted to be a vet. Then, in my last year at the gymnasium, our biology class visited a lab, and we had our own DNA taken out of a little saliva. I remember looking at it in the tube, a thin white thread, and thinking: that\'s me. That was it.',
        'Host: Many listeners are gene donors. What happens to their samples?',
        'Guest: They are kept in freezers at minus eighty degrees. Every donor signed a consent form, so the data are only used for research, and names are never shown to researchers. Privacy is taken very seriously.',
        'Host: Can donors get anything back?',
        'Guest: Yes. Some donors have had their results explained by a doctor. For example, if your genes show a higher risk of high cholesterol, you are advised to get your blood tested regularly. One man told me he had his cholesterol checked for the first time at forty because of our letter, and it was dangerously high.',
        'Host: Is there anything people worry about?',
        'Guest: Mostly employers. People ask: could my employer see my genes? The answer is no. By law, they can\'t.',
        'Host: What\'s the hardest part of your job?',
        'Guest: Waiting. An experiment can take a year, and the result might be: nothing. You need a lot of patience.',
        'Host: And the best part?',
        'Guest: The day an idea is proved right. Last year we found that a common gene changes how people react to a painkiller. One day doctors may use it to prevent side effects.',
        'Host: What would you say to a teenager who likes science?',
        'Guest: Get your hands dirty. Join a science club, have your ideas checked by a real scientist and ask lots of questions. And take part in a survey or a study if you can: you\'ll see science from the inside.',
      ], [
        'Kristel spends most of her working day at a [computer].',
        'Her team asks why some people get a [side effect] from a medicine.',
        'At school she first wanted to become a [vet].',
        'In the lab, her class had their DNA taken out of [saliva|a little saliva].',
        'The samples are kept at minus [eighty degrees|80 degrees].',
        'Every donor has signed a [consent form].',
        'One man had his [cholesterol] checked for the first time at forty.',
        'By law, employers cannot see a person\'s [genes].',
        'The hardest part of her job is [waiting].',
        'She advises teenagers to join a [science club].',
      ]), 2), { task: 'L04', voice: 'interview' }),
      'Слушание — единственный вход урока, 15 минут: 1 мин ученик читает пропуски и предсказывает тип слова; вы читаете транскрипт два раза (Host и Guest — разной интонацией). Старые слова (survey, remember, employer) — в интервью. После проверки: где гостья говорит have / get something done (had our DNA taken out, have had their results explained, get your blood tested, had his cholesterol checked, have your ideas checked) — вход в rule box. Это и образец для интервью в Kasuta.'),
    ],
    practice: [
      teach(B.notice('en_b2_018_p_rule', 'Rule box: have / get something done — someone else does it for you.', [
        'have + thing + past participle — a professional does it: I **had my eyes tested** last week.',
        'get + thing + past participle — the same, more informal: You should **get your blood tested**.',
        'The tense is on have / get: We **are having** the lab painted. She **has had** her DNA analysed. I **will get** my bike repaired.',
        'Compare: I repaired my bike (I did it myself). I **had my bike repaired** (someone did it for me).',
        'Also when something bad happens to you: He **had his phone stolen** on the bus.',
      ], 'full'), 'Rule box, 3 минуты: ученик находит в интервью фразы с have / get + V3 и говорит, кто делает действие (не сам говорящий!). L1-контраст — в ключе учителя.'),
      situations('en_b2_018_p_sit', [
        'You can\'t read the board. — I need to [have my eyes tested|get my eyes tested] (have / eyes / test).',
        'Your blood pressure is high. — You should [get your blood pressure checked|have your blood pressure checked] (get / blood pressure / check).',
        'You tell a friend about your project. — I [had my DNA analysed|got my DNA analysed] (have / DNA / analyse) last year.',
        'Your bike broke before the fair. — I [had it repaired|got it repaired] (have / it / repair) at a shop.',
        'The lab corridor smells of paint. — The school [is having the lab painted|is getting the lab painted] (have / lab / paint).',
        'Your mum asks why you were late. — I [was having my teeth checked|was getting my teeth checked] (have / teeth / check).',
        'Someone took your friend\'s phone on the bus. — He [had his phone stolen|got his phone stolen] (have / phone / steal).',
        'A scientist explains her plan. — We [will have the results checked|will get the results checked|\'ll have the results checked] (have / results / check) by another lab.',
        'You plan the science fair poster. — We\'re going to [have it printed|get it printed] (have / it / print) in town.',
        'Your turn — a service you used recently: Last month I [had|got] my … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. В скобках — have или get, предмет и глагол; порядок (have + предмет + V3) и время ученик строит сам. Строки 1–2 — после need to / should; 3, 4, 7 — past simple; 5 — present continuous; 6 — past continuous; 8 — future; 9 — going to. „Your turn”: целое предложение о себе, пригодится в интервью. Эти ситуации идут и в Harjuta ученика.', 'G05', 'Read who is speaking and where. Write have or get, the thing and the verb in the right form. Finish the last line yourself.'),
      teach(tag(B.wordforms('en_b2_018_p_er6', 'Exam corner: reading task 6 (word formation).', 'Write the word in capitals in the form that fits the gap. One word only.', [
        ['DISCOVER', 'The ___ of penicillin was a happy accident.', 'discovery'],
        ['SCIENCE', 'Öpik wrote over 300 ___ papers.', 'scientific'],
        ['RESEARCH', 'Two Oxford ___ shared the prize with Fleming.', 'researchers'],
        ['TREAT', 'The new ___ helped most patients within a week.', 'treatment'],
        ['INVENT', 'The telephone is one of the most famous ___ in history.', 'inventions'],
        ['PREVENT', '___ is cheaper than cure.', 'Prevention'],
        ['ILL', 'Many ___ can now be cured with simple drugs.', 'illnesses'],
        ['RELY', 'The study was not ___ enough to be published.', 'reliable'],
        ['POSSIBLE', 'Without a vaccine, a quick recovery was ___.', 'impossible'],
      ], 'full', 'g_vocab'), { task: 'G09', harno: 'ER6' }),
      'Угол экзамена ER6 (словообразование), 8 минут: сначала решить, какая часть речи нужна (после the — существительное, перед papers — прилагательное, после was — прилагательное), потом нужно ли -s (one of the most famous … → множественное) или отрицание (without a vaccine → impossible). Пункт 8 (reliable) — слово модуля 2.'),
      tag(draft('en_b2_018_p_draft', 'your letter to a research lab', 'Write the first half of your letter (6–8 sentences): who you are, why you are writing, and what your science club is interested in.', 'task and reader (все пункты задания и вежливый полуофициальный тон)', ['would like', 'interested', 'grateful'], [6, 8], 'g_use'), { task: 'W13' }),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(withData(B.rolecards('en_b2_018_t_interview', 'Interview a scientist for the school magazine.', 'A is a journalist, B is a scientist. A asks at least six questions and two follow-up questions. Then swap roles and scientists.',
        'You are a journalist from the school magazine. Ask about: the job, how they started, a typical day, the hardest and the best part, one result, advice for teenagers. Ask two follow-up questions (Why? What happened next? Could you give an example?).',
        'You are a scientist. Choose one: a robot engineer, a vaccine researcher or a climate scientist. Hidden fact — say it only after a follow-up question: last year your team had its work checked by a lab abroad, and it found a mistake.',
        ['What does a typical day look like?', 'How did you get into … ?', 'Could you give me an example?'], ['Most of my day is spent …', 'We have our data / samples checked by …', 'The best part is when …']), { hiddenInfo: true })), 'A real interview: the best answers go into the school magazine.'),
      'interview', ['What does a typical … look like?', 'How did you get into … ?', 'You said … — could you tell me more about that?'],
      'Ask one question that makes the scientist explain a risk or a mistake in their work.', { task: 'S01' }),
      'Главная задача (interview), 14 минут: 1 мин — B выбирает учёного и придумывает 2–3 факта; 5 мин интервью; смена ролей и учёных; 2 мин — журналист называет классу самый интересный ответ. Скрытый факт открывается только после уточняющего вопроса — так видно, задаёт ли журналист follow-up. Один на один: вы — учёный. Abikaart — слабому, stretch — сильному. Слушать: вопросы с правильным порядком слов, уточняющие вопросы, have / get something done в ответах.'),
      half(exitTalk('en_b2_018_t_exit', 'In 30–60 seconds, tell the class the most interesting thing your scientist said, with one sentence with have / get something done.', ['My scientist → the most interesting answer → They had / get … done'], 'Есть have / get + предмет + V3 в правильном порядке и времени?', 'S01')),
      half(selfCheck('en_b2_018_t_self', ['I asked at least six questions and two follow-up questions.', 'I answered with details and one example.', 'I used have / get something done correctly at least twice.'], 'Interview done', 'I can interview an expert')),
      writingRubric('en_b2_018_t_crit', 'How your letter is marked (12 points).', 'Пограничный образец (7/12): 125 слов, все четыре пункта есть, но вопрос один, тон местами слишком разговорный („Hi Mark! We wanna come”), нет конкретики, что хотят увидеть. Оценка: задача 2, организация 2, лексика 1, грамматика 2. Что исправить: обращение Dear Dr Lepp, два настоящих вопроса (Would it be possible to …? Could we have our samples analysed …?), одна деталь о клубе, вежливое окончание. Шкала экзамена EW1 (3 × 0–3) — в контрольной 020.'),
      tag(atHome(B.examWriting('en_b2_018_t_letter', 'At home: your letter to the lab (about 120 words).', `Finish the letter from class. Write about all the points below. ${HARJUTA}`, 'letter', {
        situation: 'Your school science club (12 pupils aged 15–17) would like to visit a university laboratory. The head of the lab, Dr Mark Lepp, has invited schools to write to him.',
        points: ['say who you are and why you are writing', 'explain what your club is interested in', 'say what you would like to see or do in the lab', 'ask two questions'],
        words: [110, 140],
      })), { task: 'W13' }),
    ],
  },

  'en-b2-019': {
    title: 'What does our class think about science?',
    canDo: 'I can discuss science in a class survey with my group, count the answers and talk about the results with modal passives.',
    discover: [
      teach(tag(revision('en_b2_019_d_rev', 'en-b2-018', 'letter to the lab'), { task: 'G06' }), `${planNote(P019)}\n„Revised version”: см. заметку блока. После — вопрос: „Who do you trust more about health: a doctor, a scientist or a famous person online?”`),
      tag(withReview(B.vocab('en_b2_019_d_vocab', 'Words for this lesson.', ['to trust', 'a source', 'an expert', 'a study', 'a claim', 'fake news', 'to check', 'a result', 'an influencer', 'to ban', 'animal testing', 'artificial intelligence', 'a minority']), ['qualification', 'protect', 'automation']), { topic: ['fake news', 'animal testing', 'artificial intelligence'] }),
      teach(tag(B.reading('en_b2_019_d_read', 'Read the survey report.', 'Guess first: who do teenagers trust most about science? Then read and answer in your own words.', 'Who do teenagers trust about science?', [
        'When a new illness spreads or a strange claim appears online, who do young people believe? Last spring a youth research group asked 1,200 pupils aged 14 to 19 in schools around the country. The answers may surprise their parents.',
        '',
        'Doctors and nurses came first: 78 % of pupils said they trusted them „completely” or „mostly”. Scientists at universities came second with 71 %. Teachers were trusted by just over half. At the bottom of the list were influencers: only 9 % said that a famous person on social media could be trusted on health or science.',
        '',
        'So are young people good at spotting fake news? Not always. Almost half admitted that they had shared a post without checking it. „A video looks real, so you think it must have been made by an expert,” one girl wrote. Many did not know that a study should be checked by other scientists before it is published.',
        '',
        'Opinions were divided on several big questions. Should animal testing be banned? 48 % said yes, 31 % said no and the rest were not sure. Most pupils thought that artificial intelligence could be used to find new medicines, but only a minority believed that it should be allowed to make decisions about patients. Many worried about automation in hospitals: „A machine can\'t hold your hand,” one boy wrote.',
        '',
        'Pupils also had clear ideas about school. Two thirds said that more time should be spent on how to check a source, and many wanted real scientists to be invited to lessons. „Science shouldn\'t be taught only from a book,” one pupil wrote. „It must be seen and done.”',
        '',
        'The researchers say the results are encouraging, but not perfect. „Young people trust experts with a real qualification,” the leader of the group said, „but they also need the skills to protect themselves from bad information. Those skills can be learnt, and they should be learnt at school.”',
        '',
        'Source: a youth research group\'s report (invented survey data for a learning task).',
      ], [
        ['Which group did the pupils trust most, and which least?', 'doctors and nurses most, influencers least'],
        ['Why, according to one girl, do people share videos without checking them?', 'a video looks real, so they think an expert made it'],
        ['What does the writer suggest that many pupils did not know about studies?', 'a study should be checked by other scientists before it is published'],
        ['On which question were opinions most clearly divided?', 'animal testing|whether animal testing should be banned'],
        ['Why did one boy worry about automation in hospitals?', 'a machine cannot hold your hand|machines cannot care for people'],
        ['What did the pupils want to change at school?', 'more time on checking sources|real scientists invited to lessons'],
        ['What is the researchers\' attitude to the results?', 'encouraging but not perfect|positive, with a warning about skills'],
        ['Which result surprised you most, and why?'],
      ]), { task: 'R08', voice: 'infographic' }),
      'Чтение — единственный вход урока, 17 минут: 1 мин прогноз (кому верят подростки?), 8 мин чтение, 8 мин вопросы. Вопросы 2, 3, 5 и 7 — вывод и отношение: попросить показать предложение-опору. Старые слова (qualification, protect, automation) — в тексте. Найти модальный пассив (could be trusted, must have been made, should be checked, should be banned, can be learnt) — вход в rule box. Вопросы статьи — образец для собственного опроса в Kasuta.'),
    ],
    practice: [
      teach(B.notice('en_b2_019_p_rule', 'Rule box: the passive with modals — rules, opinions and guesses.', [
        'modal + be + past participle — now or the future: Animal testing **should be banned**. AI **can be used** to find medicines.',
        'Survey questions: **Should** phones **be allowed** in class? **Can** fake news **be stopped**?',
        'must / have to: Every study **must be checked** by other scientists.',
        'A guess about the past — modal + have been + past participle: The video **must have been made** by an expert. The illness **could have been prevented**.',
        'Negative: Science **shouldn\'t be taught** only from a book.',
      ], 'full'), 'Rule box, 3 минуты: ученик находит в статье модальный пассив и сортирует: правило / мнение (should, must be) — догадка о прошлом (must / could have been). Порядок слов в вопросе опроса: Should + подлежащее + be + V3?'),
      situations('en_b2_019_p_sit', [
        'You write the first question of your class survey. — [Should animal testing be banned] (animal testing / ban)?',
        'Your friend says AI is only good for games. — Actually, AI [can be used] (use) to find new medicines.',
        'Your teacher explains how science works. — Every study [must be checked|has to be checked] (check) by other scientists.',
        'You see a perfect-looking video about a new pill. — Careful: it [might have been made|could have been made|may have been made] (make) by an advertiser.',
        'Your grandad was ill for weeks after a trip. — It [could have been prevented|might have been prevented] (prevent) with a simple vaccine.',
        'You give your opinion in the class survey. — Science [shouldn\'t be taught|should not be taught] (not / teach) only from a book.',
        'You ask a classmate a survey question about fake news. — [Can fake news be stopped] (fake news / stop), do you think?',
        'Your school is planning a science week. — I think real scientists [should be invited] (invite) to our lessons.',
        'A doctor tells you about old paper records. — Some mistakes [must have been caused|might have been caused] (cause) by bad handwriting.',
        'Your turn — one change you want at your school: I think … [should be|must be|could be] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1, 7 — вопрос опроса (модальный глагол впереди); 2, 3, 6, 8 — правило / мнение (modal + be + V3); 4, 5, 9 — догадка о прошлом (modal + have been + V3). „Your turn”: целое предложение о своей школе — можно взять в опрос. Эти ситуации идут и в Harjuta ученика.', 'G08', 'Read the situation. Write the modal passive in the right form; some lines are questions. Finish the last line about your school.'),
      teach(tag(purpose(inLesson(B.speaking('en_b2_019_p_es2', 'Exam corner: speaking task 2 (a topic card).', 'Think for 1 minute. Talk for at least 1 minute 45 seconds on the card. Then answer your partner\'s question.', [
        'Card: Science in our lives',
        'How has science changed the way people live in the last fifty years?',
        'Which achievement of science is the most important for you, and why?',
        'Should every young person have to study science until the end of school?',
        'Partner\'s question: Should more money be spent on science or on hospitals?',
      ], [105, 180])), 'The state exam\'s speaking task 2: a topic card, every question answered, at least 1 minute 45 seconds.'), { task: 'S02', harno: 'ES2', fluency: true }),
      'Угол экзамена ES2 (карточка-монолог), 10 минут: 1 мин подготовки (только ключевые слова к каждому вопросу), ≥ 1:45 речи — партнёр засекает время и отмечает, на все ли три вопроса карточки есть ответ; вопрос партнёра; смена. Слушать: ответ на КАЖДЫЙ вопрос карточки (на экзамене это критерий задания), примеры, модальный пассив (should be spent, can be cured).'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_019_t_survey', 'Class survey: what do we think about science?', 'In groups, write four questions with a modal passive. Ask five classmates from other groups, count the answers and report the results in one minute.', [
        'Topics: animal testing · AI in hospitals · phones in class · vaccines · gene tests · robots at work · science lessons.',
        'Write four Yes / No / Not sure questions: Should … be … ? Can … be … ?',
        'Ask five people from other groups and note their answers.',
        'Report: Most of us think that … ; only … ; one person said that … should be …',
      ], [60, 90])), 'A real result: your class finds out what it thinks, and the numbers go into your post.'),
      'survey', ['Should … be … ? — Yes / No / Not sure', 'Four out of five people think that … should be …', 'Only one person believes that … can be …'],
      'Find the question where your class and the pupils in the article disagree most, and suggest a reason.', { task: 'S09' }),
      'Главная задача (survey), 15 минут: 4 мин — группа пишет 4 вопроса (проверить порядок слов: Should phones be allowed …?); 5 мин — каждый опрашивает 5 человек из других групп; 3 мин — подсчёт; по минуте отчёт группы. Один на один: ученик пишет вопросы и опрашивает вас и (дома) двух членов семьи. Abikaart — слабому, stretch — сильному. Слушать: числа в отчёте (most of us, only two, nobody), модальный пассив, сравнение со статьёй.'),
      half(exitTalk('en_b2_019_t_exit', 'In 30–60 seconds, report your group\'s most surprising result and say what should be done about it.', ['Our most surprising result → the numbers → I think … should be …'], 'Есть числа и модальный пассив без ошибки в порядке слов?', 'S09')),
      half(selfCheck('en_b2_019_t_self', ['Our four questions used a modal passive correctly.', 'I reported the results with numbers (most of us, only two, nobody).', 'I said what should be done and gave a reason.'], 'Survey done', 'I can run a survey')),
      tag(atHome(peerReply(B.writing('en_b2_019_t_home', 'At home: a post with your survey results (12–14 sentences).', `Write a post for the class blog: your four questions, the results and what should be done. ${HARJUTA}`, [12, 14]),
        'A classmate from another group reads your post and answers in 2–3 sentences: one result they agree with and one they doubt.')), { task: 'W16' }),
    ],
  },

  'en-b2-020': {
    title: 'Module check: science around us',
    canDo: 'I can show, in the time of the exam, that I can do one task of each part of the English state exam on science and technology.',
    assessment: true,
    discover: [
      teach(B.examPart('en_b2_020_d_partL', 'L', { minutes: 8, points: 7, tasks: 1, items: 7, note: 'Listening task 4: you hear the answers twice, but not the questions. 7 items, 1 point each. Target: at least 80 % in every part (the exam\'s B2 line is 75 %), and no part may be 0 points.' }),
        'Контрольная модуля, ≈ 58 минут, один лист: по одной задаче на часть (EL4, ER5a, EW1, ES2) + параллель холодной задачи 016. Не учить и не подсказывать. Баллы: L 7 + R 8 + W 9 + S 20 = 44. Цель ≥ 80 % в каждой части (линия B2 экзамена — 75 %); ни одна часть не 0 (условие Harno). ≈ 20 % пунктов из прошлых модулей: ER5a пропуски 3 (third conditional — модуль 3) и 7 (be about to — модуль 2), EL4 ответы 5 (mixed conditional — модуль 3) и 7 (future perfect — модуль 2). Речь (ES2) — в конце урока или на следующем уроке один на один.'),
      teach(tag(answersToQuestions('en_b2_020_d_el4', 'Listening, task 4', 'You hear a doctor\'s answers twice, but not the questions. Read the questions for 45 seconds. Then match each answer with its question. Source: adapted from a radio interview.', [
        'Answer 1. I grew up on the island, actually. My mum was the village nurse, and I often did my homework at her desk while patients waited outside. So medicine was always around me. When I finished university, I came back, which surprised everybody, including me.',
        'Answer 2. About two thousand people, and three times more in summer, because of the tourists. The nearest hospital is two hours away by ferry, and in winter the ferry is sometimes cancelled because of the ice. That is why so much is done online here.',
        'Answer 3. Patients with heart problems are given a small monitor that they wear at home. The data are sent to me every morning. If something looks wrong, the patient is called before he even feels ill. Last month a fisherman\'s heart problem was noticed this way, and he was taken to hospital by helicopter just in time.',
        'Answer 4. Some of them were, at first. My oldest patient is ninety-one, and she refused to wear the monitor. She said it must have been invented for young people. Now she checks her own numbers on a tablet and tells me off when I am late.',
        'Answer 5. Never completely. A screen will not tell you that someone lives alone and has stopped eating. So I still drive around the island twice a week. If I had only worked online in my first year, I would know half as much about my patients now.',
        'Answer 6. Data protection, definitely. Health data are the most private information a person has. Every time a doctor opens a record, it is written in a log, so patients can see exactly who has looked at their data.',
        'Answer 7. I hope that by then every village will have been connected to fast internet. And I would like young doctors to be sent to the islands for a few months during their studies. Most of them have never seen how medicine is done far from a big hospital.',
      ], [
        'Why did you choose to work on the island?',
        'How many people do you look after?',
        'How does technology help your patients?',
        'Were older patients afraid of the new technology?',
        'Can online medicine replace a doctor\'s visit?',
        'What worries people most about digital health?',
        'What would you like to see in ten years\' time?',
      ]), { task: 'L05', harno: 'EL4', voice: 'expert' }),
      'EL4, ≈ 7 мин: 45 секунд на чтение вопросов, вы читаете ТОЛЬКО ответы, два раза, перед каждым — номер, ровно, без подсказок интонацией. 7 пунктов = 7 баллов. На экзамене вопросов на 2 больше (движок пока не печатает лишние вопросы в этой форме — можно дописать 2 вопроса на доске: „What do you do in your free time?”, „How much does a monitor cost?”). Ответы 4 и 5 — не по ключевому слову, а по смыслу (afraid ← „refused to wear”; replace ← „Never completely”).'),
      B.examPart('en_b2_020_d_partR', 'R', { minutes: 12, points: 8, tasks: 1, items: 8, note: 'Reading task 5.1: a text with eight sentences removed and two extra sentences. 8 items, 1 point each.' }),
      tag(B.insertion('en_b2_020_d_er5a', 'Reading, task 5.1', 'Eight sentences have been removed from the text. Choose the right sentence for each gap. There are two extra sentences.', 'Small robots, big questions', [
        'The first time people in our neighbourhood saw a delivery robot, they did not know whether to laugh or call the police. [[It was about the size of a suitcase and moved at walking speed.]] Within a few weeks, however, children were waving at it on their way to school.',
        '',
        'The robots were developed by a local company and were first tested on a university campus. [[Every route had been mapped in detail before the first parcel was delivered.]] [[Cameras and sensors help each robot to cross roads and avoid people, dogs and bicycles.]]',
        '',
        'Not everything went smoothly. In the first winter, several robots got stuck in deep snow. [[If the engineers had expected so much snow, they would have used bigger wheels.]] Now the robots are said to cope with almost any weather.',
        '',
        'Customers order through an app and are sent a code. [[The lid of the robot can only be opened with that code.]] Most orders are groceries or meals, and the robot is usually back at its base within an hour.',
        '',
        'Some people are less happy. Shop workers worry that their jobs will be replaced. [[Others complain that the pavements are already too crowded.]] The company answers that every robot is still watched by a person, who can take control if something goes wrong.',
        '',
        'The city has now decided to continue the project for two more years. [[New routes are about to be opened in the old town.]] A local reporter asked one of the robots\' supervisors whether she enjoyed her job. [[She laughed and said it was like looking after twenty very slow, very polite children.]]',
      ], [
        'The robots are expected to fly over the river next year.',
        'Most parcels are still delivered by bicycle couriers.',
      ]), { task: 'R16', harno: 'ER5a' }),
      B.examPart('en_b2_020_d_partW', 'W', { minutes: 30, points: 9, tasks: 1, note: 'Writing task 1: a letter of about 120 words, marked 3 × 0–3. Then 6 sentences: the parallel of your cold task, not marked.' }),
      tag(B.examWriting('en_b2_020_d_letter', 'Writing, task 1', 'Write a letter of about 120 words to Mrs Kuusk. Write about all the points below.', 'letter', {
        situation: 'Your town\'s health centre plans to close its free evening clinic for young people (Tuesdays and Thursdays, 5–8 pm). The manager, Mrs Anne Kuusk, has asked local people to write to her with their opinions.',
        points: ['say who you are and why you are writing', 'explain why the evening clinic matters to young people', 'suggest how the clinic could be kept open', 'ask two questions'],
        words: [110, 140],
      }), { task: 'W13', harno: 'EW1' }),
      coldWrite('en_b2_020_d_coldw', 'Cold task parallel: 6 sentences.', 'The cold task of lesson 16 with a new statement: „Scientists should be free to research anything they want.” Six sentences: view, example, counter-argument.',
        'Параллель холодной письменной задачи 016 (новая тема, та же форма): не оценивается баллами. Положить рядом с листом из 016 и сравнить с учеником: позиция в первой фразе, связки, пассив (should be allowed, is believed to), повторяющиеся ошибки — что изменилось.'),
      B.examPart('en_b2_020_d_partS', 'S', { minutes: 8, points: 20, tasks: 1, note: 'Speaking task 2: a topic card, at least 1 minute 45 seconds of your own talk, then the examiner\'s questions. Marked 4 × 0–5. It is also the parallel of your cold task.' }),
      teach(purpose(tag(B.speaking('en_b2_020_d_es2', 'Speaking, task 2: a topic card', 'Think for 2 minutes, then talk for at least 1 minute 45 seconds on the card „Science and health”. Then answer the examiner\'s questions.', [
        'Card: Should new medicines and technologies be tested more carefully before people use them?',
        'Card: Which invention of the last hundred years has done the most good, and why?',
        'Examiner: Would you have your genes tested? Why or why not?',
        'Examiner: Should robots be used to look after old people?',
        'Examiner: What should be taught in science lessons that is not taught now?',
        'Examiner: If you could have one thing invented, what would it be?',
      ], [105, 150]), { task: 'S02', harno: 'ES2' }), 'The parallel of your cold task in lesson 16: the same kind of view, a new topic.'),
      'ES2 и параллель холодной речи 016: 2 мин подготовки, ≥ 1:45 речи без перебивания, потом 2–3 вопроса экзаменатора. Оценить по шкале ниже (20 баллов) и сравнить с заметками 016: позиция, причины и пример, контраргумент, пассив, ошибки.'),
      {
        id: 'en_b2_020_d_scale', type: 'examrubric', width: 'full', span: 12, tone: 'white', goal: '',
        data: {
          title: 'Writing and speaking: marks (9 + 20 points).', instruction: 'Your teacher marks the letter (3 × 0–3) and the talk (4 × 0–5) on the exam\'s scales.', scale: 'custom',
          criteria: [
            ...RUBRIC_SCALES.EW1.criteria.map((c) => ({ ...c, name: `Letter: ${c.name}` })),
            ...RUBRIC_SCALES.ES.criteria.map((c) => ({ ...c, name: `Talk: ${c.name}` })),
          ],
        },
      },
    ],
  },
};

export const EXPLAIN = KEY;

export const LESSONS = withShapes(LESSONS_V6, {
  'en-b2-016': 'RÄÄK L→S',
  'en-b2-017': 'LUGE R→S',
  'en-b2-018': 'KUUL L→W',
  'en-b2-019': 'PROB R→S',
  'en-b2-020': 'EKS',
});
