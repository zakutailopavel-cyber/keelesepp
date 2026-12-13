// KeeleSepp English B2 (docs/COURSE_FINAL_SHAPE_EN_B2.md), module 2 „Learning and work” (en-b2-006…010), stage English B1+.
// Main topic area of the English state exam: haridus ja töö (education and work), secondary: Eesti ja maailm — school
// systems, studying and working abroad, applications, the jobs of the future, work experience. Grammar axis: the future
// continuous, future perfect and be about to (006), gerund or infinitive with a change of meaning — stop, remember, try
// (007), the complex object — want / expect / let someone (to) do (008), the module's forms together in mediation (009).
// Written new under methodology v6 (docs/EN_V6_PLAN.md §3, §6; docs/METHODOLOGY_V6.md §0; 2026-12-10), the pilot of modules
// 2–10: a lesson is ≤ 14 blocks, ≤ 90 min of work (≈ 60 in class + Harjuta / home) with ONE input; 006 opens with the
// module's cold task (2 min of speech + 6 sentences), 010 has its parallel. From this module every teaching lesson has an
// exam corner of 8–12 min, never the format of the lesson before: 006 EL1 (heard once), 007 ER4 (open cloze), 008 ER6
// (word formation), 009 EL3 (interview, multiple choice). Writing loop: the EW1 application is drafted in class in 007 →
// „Revised version” in 008; the careers-blog draft of 008 → „Revised version” in 009. Listening texts are read by the
// teacher (no TTS; data.plays: EL1 once, every other recording twice). People in the texts are invented; facts are
// adapted to the level (owner 2026-11-25). The teacher's key (Russian): module02Key.js.
//   006 AVAS R→S  Many roads into work: cold task, the topic page, the future continuous / perfect, a programme interview.
//   007 KUUL L→W  Applying for a place: a radio interview, stop / remember / try, an application letter (EW1, message).
//   008 LUGE R→S  Will a robot take my job?: the module's article, the complex object, a topic-card talk (ES2).
//   009 KUUL L→S  Explaining it simply: an interview on work weeks (EL3), a school notice explained to a cousin (mediation).
//   010 EKS       Module check: EL1 + ER4 + EW1 + ES2 on one sheet, with the cold task's parallel.
import { B, tag, teach, withShapes } from '../../blocks.js';
import { RUBRIC_SCALES } from '../../../../../worksheet-studio/engine/blocks/harnoScales.js';
import { EXPLAIN as KEY } from './module02Key.js';
import {
  withData, inLesson, purpose, withReview, mainTask, harjuta, plays, peerReply, mediaLog,
  atHome, coldTalk, coldWrite, revision, draft, exitTalk, exitLine, selfCheck, planNote, writingRubric,
} from './v6kit.js';

export const MODULE = { id: 'en-b2-module-02', course: 'enb2', title: 'Learning and work', level: 'English B1+', language: 'en', design: 'v2', template: 'v4' };

const HARJUTA = harjuta(2);
const SIT = 'Read who needs what in each line and write the form from the rule box. In the last line, write about yourself.';
// a Harjuta task „situation + structure” (v6 G26): one situation line (who, where, what is needed) + the module's form,
// then „Your turn” — the learner's own line
const situations = (id, rows, note, task = 'G05', instruction = SIT) => teach(purpose(tag(B.gaps(id, 'Situation and structure.', instruction, rows, '', 'full', 'g_notice'), { task, level: 2 }),
  'You practise the lesson\'s form in situations you really meet.'), note);

const P006 = {
  goal: 'ученик отвечает на вопросы собеседования о своих планах ≥ 2 минут и правильно использует will be + -ing, will have + V3 и be about to.',
  plan: [
    'Avasta (≈ 25 мин): холодная задача — 2 мин речи + 6 предложений без помощи (10 мин); страница темы „Many roads into working life” — единственный текст урока (10 мин: чтение + 2 вопроса „Think about it” устно); слова (3 мин).',
    'Harjuta (≈ 25 мин): rule box (3 мин); ситуации + конструкция (7 мин); угол экзамена EL1 — подкаст, учитель читает ОДИН раз (10 мин).',
    'Kasuta (≈ 24 мин в классе): заметки к ответам (4 мин); собеседование по ролевым карточкам со скрытой информацией (12 мин); exit 30–60 с (4 мин); самопроверка (2 мин). Дома: ответы на три самых трудных вопроса + Harjuta.',
  ],
  short: 'холодная задача, страница темы (вопросы 1–2), rule box, ситуации 1–6, собеседование, exit.',
  extra: 'вопрос 4 страницы темы как мини-дебат (university or apprenticeship?).',
  errors: ['This time next year I will study → will be studying', 'By June I will finish → will have finished', 'I am about to going → about to go'],
};
const P007 = {
  goal: 'ученик пишет заявление ≈ 120 слов на летнюю программу (EW1) и различает stop / remember / try + -ing и + to.',
  plan: [
    'Avasta (≈ 22 мин): слова + 3 старых слова (3 мин); радиоинтервью „What makes an application stand out?” — учитель читает 2 раза, 10 пропусков (14 мин); „Did you know?” (2 мин).',
    'Harjuta (≈ 22 мин): rule box (4 мин); ситуации + конструкция (7 мин); угол экзамена ER4 — открытый клоуз, одно слово (9 мин).',
    'Kasuta (≈ 25 мин в классе): заявление (EW1) в классе — это черновик (18 мин); exit: одна строка после замечания (3 мин); самопроверка (2 мин). Дома: 2 минуты „gap year or straight to further study?” + Harjuta.',
  ],
  short: 'слова, интервью (пропуски 1–6), rule box, ситуации, заявление, exit.',
  extra: 'шкала письма: сосед ставит баллы по одному критерию.',
  errors: ['I stopped to send the same letter (= перестал) → stopped sending', 'Remember signing your letter (= не забудь) → Remember to sign', 'I look forward to hear → to hearing'],
};
const P008 = {
  goal: 'ученик говорит ≥ 1 мин 45 с по карточке о работе будущего (ES2) и использует complex object (want / expect / let someone (to) do).',
  plan: [
    'Avasta (≈ 25 мин): Revised version заявления (5 мин); слова + 3 старых слова (3 мин); статья модуля „Will a robot take my job?” (ER2-текст) и 8 вопросов (17 мин).',
    'Harjuta (≈ 27 мин): rule box (3 мин); ситуации + конструкция (7 мин); угол экзамена ER6 — словообразование (7 мин); черновик поста для блога (10 мин).',
    'Kasuta (≈ 18 мин в классе): карточка ES2 в паре: 2 мин подготовки, ≥ 1:45 речи, вопросы партнёра, смена (12 мин); exit (4 мин); самопроверка. Дома: пост 120–150 слов + строка „My English network” + Harjuta.',
  ],
  short: 'Revised version, статья (вопросы 1–6), rule box, ситуации, карточка, exit.',
  extra: 'вопрос 8 статьи как мини-дебат; ещё раз ER6 на время (5 мин).',
  errors: ['They want that I study medicine → want me to study', 'My boss let me to leave → let me leave', 'She made us to work → made us work'],
};
const P009 = {
  goal: 'ученик простыми словами объясняет младшему школьнику официальное объявление о неделе практики (медиация) и использует формы модуля.',
  plan: [
    'Avasta (≈ 25 мин): Revised version поста (5 мин); слова + 3 старых слова (3 мин); угол экзамена EL3 — интервью, учитель читает 2 раза, 8 вопросов (12 мин); объявление школы (5 мин).',
    'Harjuta (≈ 20 мин): rule box (3 мин); ситуации + конструкция (7 мин); „Make it simple” — 5 фраз объявления для 12-летнего (10 мин).',
    'Kasuta (≈ 20 мин в классе): медиация 2 мин — партнёр играет двоюродного брата и задаёт два вопроса, смена (12 мин); exit (4 мин); самопроверка. Дома: короткий гид для брата 100–115 слов, однокурсник отвечает + Harjuta.',
  ],
  short: 'Revised version, EL3, объявление, rule box, ситуации, медиация, exit.',
  extra: 'stretch-вопрос „What if I hate the job?” всем.',
  errors: ['Pupils are required to… (дословно, формально) → You have to…', 'They expect you arrive → expect you to arrive', 'Remember bringing the form (= не забудь) → Remember to bring'],
};

const LESSONS_V6 = {
  'en-b2-006': {
    title: 'Many roads into work',
    canDo: 'I can talk about my plans for the next years in an interview for at least two minutes, using the future continuous, the future perfect and be about to.',
    discover: [
      coldTalk('en_b2_006_d_cold', 'Cold task: two minutes, no help.', 'Is this true: „School prepares young people well for working life”? Think for 2 minutes, then give your view for 2 minutes.', [
        'Do you agree, partly agree or disagree?',
        'Give one example from your own life and answer someone who thinks the opposite.',
      ], `${planNote(P006)}\nХолодная задача (начальный уровень модуля): не помогать, не давать фраз, не исправлять. Отметить: позиция в первой фразе, сколько причин и примеров, есть ли контраргумент, какие времена (говорит ли о будущем: will be doing?), 2–3 повторяющиеся ошибки. Сохранить заметки: в контрольной 010 ученик делает параллель на новую тему (карточка ES2), и вы сравниваете.`),
      coldWrite('en_b2_006_d_coldw', 'Cold task in writing: 6 sentences.', 'Now put your view on paper in 6 sentences: your opinion, an example from life and an argument against it. Work without a dictionary.',
        'Холодная задача письменно, 6 минут, сразу после речи, та же тема. Не помогать. Собрать листы или сфотографировать: в 010 ученик пишет 6 предложений на новую тему, сравнить — позиция в первой фразе, связки, времена, повторяющиеся ошибки.'),
      tag(withReview(B.vocab('en_b2_006_d_vocab', 'Words for this lesson.', ['compulsory education', 'an apprenticeship', 'a vocational school', 'a degree', 'a gap year', 'to apply for', 'an exchange programme', 'a qualification', 'to graduate', 'a career', 'a skill', 'a job interview']), ['compare', 'stereotype', 'savings']), { topic: ['apprenticeship', 'vocational school', 'compulsory education'] }),
      teach(B.topicOpener('en_b2_006_d_open', 'Learning and work: many roads into working life', [
        'What comes after basic school? Young people all over Europe face this question, and the answer depends a lot on where they live. In Estonia, school is compulsory until a pupil finishes basic school or turns seventeen. In Finland, since 2021, young people have to stay in education or training until they are eighteen. In Germany, about half of all school leavers start an apprenticeship: they spend part of the week at a company and part at a vocational school, and they are paid while they learn.',
        'It is not easy to compare school systems, but international tests give us some idea. In the OECD\'s PISA tests, Estonian teenagers have been among the best in Europe in maths, reading and science for many years. Experts often explain this with well-trained teachers, a lot of freedom for schools and one basic school for almost everyone, whatever their family has.',
        'More and more students also learn abroad for a while. Since the European Union started its Erasmus programme in 1987, millions of students and apprentices have spent a term or a work placement in another country. Many of them say that the experience taught them more about themselves than any exam did.',
        'Learning does not stop when school ends. Many people who are starting work today will change jobs several times and will retrain at least once. So what will you be doing in ten years, and what will you have learnt by then? In this module you read and hear about schools, applications, the jobs of the future and interviews.',
      ], 'OECD, PISA 2022 results (2023); Finnish Ministry of Education and Culture, extended compulsory education (2021); BIBB, Germany\'s dual system of vocational training (2024); European Commission, Erasmus+ (2024)', [
        'Which of these roads would suit you best after basic school, and why?',
        'How is school where you live different from school in another country you know well?',
        'What will working life look like when you finish your studies, in your opinion?',
        'A friend cannot decide between a gymnasium and an apprenticeship. What would you advise?',
      ]), 'Страница темы — единственный вход урока, 10 минут: 5 мин чтение, потом устно вопросы 1 и 2 (в паре или с вами). Вопросы 3–4 — если есть время. Найти в тексте две формы будущего (will be doing, will have learnt) — они откроют rule box на Harjuta. Цифры и факты адаптированы к уровню.'),
    ],
    practice: [
      teach(B.notice('en_b2_006_p_rule', 'Rule box: the future in progress, finished by a time, about to happen.', [
        'Future continuous — an activity in progress at a future time: This time next year I **will be studying** in Tartu.',
        'Future continuous in a polite question about plans: **Will you be using** the laptop tonight?',
        'Future perfect — finished before a future time (by, by the time): By June I **will have finished** basic school.',
        'Future perfect with for: By August she **will have worked** there for a year.',
        'be about to — it will happen very soon: Hurry up, the interview **is about to start**.',
        'Negatives: I **won\'t be working** on Saturday. By Friday we **won\'t have decided** yet.',
      ], 'full'), 'Rule box, 3 минуты: ученик находит на странице темы „will be doing” и „will have learnt”. Линия времени на доске: точка в будущем (this time next year) — действие в процессе; „by” — уже закончено.'),
      situations('en_b2_006_p_sit', [
        'A friend asks about your plans for next autumn. — This time next year I [will be studying|\'ll be studying] (study) at a vocational school.',
        'The interviewer asks when you leave school. — By June I [will have finished|\'ll have finished] (finish) basic school.',
        'Your mum needs the laptop tonight. — [Will you be using] (you / use) it after eight?',
        'You are at the door of the interview room. — Wish me luck, I [am about to go|\'m about to go] (go) in.',
        'A teacher asks about the exchange student. — By Christmas she [will have been|\'ll have been] (be) here for three months.',
        'Your coach asks about Saturday. — Sorry, I [won\'t be training|will not be training] (not / train): I have an interview.',
        'An employer asks about your savings. — By the summer I [will have saved|\'ll have saved] (save) enough for the course.',
        'The driver shouts to the pupils at the stop. — Hurry, the bus [is about to leave] (leave)!',
        'Your cousin asks about your future. — In five years we [will both be working|\'ll both be working] (both / work), I hope.',
        'Your turn — your life this time next year: This time next year I [will be|\'ll be] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут: одна строка = одна ситуация, ученик пишет форму; в скобках базовая форма, не ответ. Строки 1, 3, 6, 9 — действие в процессе в будущем; 2, 5, 7 — закончено к моменту (by); 4, 8 — be about to. „Your turn”: целое предложение о себе, прочитать вслух — оно пойдёт в собеседование. Эти ситуации идут и в Harjuta ученика.'),
      teach(tag(plays(B.listening('en_b2_006_p_el1', 'Exam corner: listening task 1 (heard once).', 'You hear a podcast once. First read the sentences for 30 seconds. Then complete each sentence with one or two words.', [
        'Hi, and welcome to First Steps, the podcast about starting work. I\'m in the third month of my apprenticeship in a hotel kitchen in Pärnu. Four days a week I work in the kitchen, and on Fridays I go to a vocational school.',
        'People sometimes have a stereotype about apprentices: they think we only wash dishes. In fact, last week I made the soup for a wedding with eighty guests. My chef says that by the end of the year I will have learnt every station in the kitchen.',
        'The best part is that I\'m paid while I learn, so I\'ve already started some savings for a car. The hardest part is the early start: at six I\'m already peeling vegetables.',
        'Next summer I will be working at a restaurant in Tallinn for two months, as part of the programme. And by the time I\'m twenty, I will have finished my qualification. Right now, though, my shift is about to start, so that\'s all for today.',
      ], [
        'The speaker is an apprentice in a hotel [kitchen].',
        'On Fridays the speaker goes to a [vocational school].',
        'Some people think apprentices only [wash dishes].',
        'Last week the speaker made soup for a [wedding].',
        'By the end of the year the speaker will have learnt every [station].',
        'Because apprentices are paid, the speaker is saving for a [car].',
        'Next summer the speaker will be working in [Tallinn|a restaurant].',
        'The speaker will have finished the qualification by the age of [twenty|20].',
      ]), 1), { task: 'L03', harno: 'EL1', voice: 'interview' }),
      'Угол экзамена EL1, 10 минут: 30 секунд ученик читает предложения, вы читаете транскрипт ОДИН раз, ровно, без пауз и повторов (так на экзамене). Ответ — 1–2 слова. Потом проверка и вопрос: какие формы будущего вы услышали (will have learnt, will be working, is about to start)?'),
    ],
    transfer: [
      teach(tag(B.planning('en_b2_006_p_plan', 'Get ready for the interview.', 'Make short notes for your answers. Use one future form in each note.', ['What I will be doing this time next year', 'What I will have finished by June', 'What I am good at, with one example', 'Two questions for the interviewer'], 2), { task: 'W11', level: 3 }),
        'Подготовка к собеседованию, 4 минуты: только заметки, не полные предложения. Это мост от форм к главной задаче.'),
      teach(mainTask(purpose(inLesson(withData(B.rolecards('en_b2_006_t_interview', 'Interview for a summer work-and-study programme.', 'A is the interviewer, B is the applicant. Ask and answer at least six questions about plans and experience. Then swap roles.',
        'You interview applicants for a four-week summer programme: work at a technology company in Tartu plus English classes. Hidden info — do not say it at first: the programme needs someone who will be working on Saturdays and who will have finished school by mid-June. Find out if B fits, ask about B\'s plans for the next three years, then tell B the two conditions.',
        'You want a place on the programme. Think about your plans: what you will be doing this time next year, what you will have finished by the summer, what you are good at and why you want the place. Ask the interviewer two questions about the programme.',
        ['Where do you see yourself in three years?', 'Will you be working anywhere else this summer?', 'By June, will you have finished …?'], ['This time next year I will be …', 'By the summer I will have …', 'Could you tell me whether …?']), { hiddenInfo: true })), 'A real interview: the interviewer decides who gets the place.'),
      'interview', ['I am applying because …', 'This time next year I will be …', 'By June I will have …'],
      'Answer a question you did not expect: „What will you have learnt by the end of the programme?”', { task: 'S01' }),
      'Главная задача (interview), 12 минут: 2 мин подготовка по карточке, 4 мин собеседование, смена ролей. Скрытая информация у A (суббота, окончание школы к середине июня) — B её не видит, A выясняет вопросами и в конце называет условия. Один на один: вы — интервьюер, потом ученик спрашивает вас. Abikaart — слабому, stretch — сильному. Слушать: will be + -ing о планах, will have + V3 с by, два вопроса кандидата.'),
      exitTalk('en_b2_006_t_exit', 'In 30–60 seconds, tell the interviewer what you will be doing this time next year and what you will have finished by then.', ['Next year I will be … → by then I will have … → why it matters to me.'], 'Есть ли и will be + -ing, и will have + V3 с by?', 'S01'),
      selfCheck('en_b2_006_t_self', ['I answered six interview questions with full answers and reasons.', 'I used will be + -ing and will have + past participle correctly at least three times.', 'I asked the interviewer two questions about the programme.'], 'Interview done', 'I can talk about my plans'),
      tag(atHome(purpose(B.writing('en_b2_006_t_home', 'At home: my best interview answers (12–14 sentences).', `Write your answers to the three hardest questions of today's interview. Use the future continuous and the future perfect. ${HARJUTA}`, [12, 14]), 'Good answers on paper become good answers in the next real interview.')), { task: 'W01' }),
    ],
  },

  'en-b2-007': {
    title: 'Applying for a place',
    canDo: 'I can write an application of about 120 words to a summer programme that covers every point, and I can use stop, remember and try with the right verb form.',
    discover: [
      tag(withReview(B.vocab('en_b2_007_d_vocab', 'Words for this lesson.', ['a position', 'an applicant', 'a deadline', 'to be responsible for', 'a reference', 'experience', 'to be willing to', 'a cover letter', 'a CV', 'to look forward to', 'to be keen on', 'reliable', 'flexible']), ['volunteer', 'independent', 'afford']), { topic: ['applicant', 'cover letter', 'reference'] }),
      teach(tag(plays(B.listening('en_b2_007_d_radio', 'Radio: what makes an application stand out?', 'Your teacher reads the interview twice. Complete each sentence with one to three words.', [
        'Host: Good morning. Summer is still months away, but the deadlines for summer programmes are already close. With me is the coordinator of a youth summer camp, who reads hundreds of applications every spring. What is the most common mistake?',
        'Coordinator: Sending the same letter to everyone. I can see it at once. If an applicant writes about „your company” when we are a camp, I stop reading. So my first piece of advice is: stop copying and start reading the advert carefully.',
        'Host: What do you want to see in the first lines?',
        'Coordinator: Who you are and which position you are applying for. Short and clear. Then tell me why you, and not someone else. Young people often think they have no experience. But if you have looked after your cousins, helped at a school event or worked as a volunteer, that is experience. I remember reading one letter from a boy who had organised football games for younger kids in his yard every summer. We invited him at once.',
        'Host: What about the tone?',
        'Coordinator: Polite, but not stiff. Don\'t write „Hey!”, and don\'t copy old-fashioned phrases you do not understand. Try reading your letter aloud. If it sounds like a robot, change it.',
        'Host: Should an applicant ask anything?',
        'Coordinator: Yes, two good questions show that you are really interested. For example, ask what a typical day will look like, or whether you will be working with the same group all the time. Please don\'t ask only about money.',
        'Host: Any last tips?',
        'Coordinator: Remember to check the deadline and the name of the person. Our form closes at midnight, and every year somebody tries to send their letter at five past twelve. And remember to sign your letter with your full name.',
        'Host: Is a summer job worth it for a teenager?',
        'Coordinator: Absolutely. It makes you more independent, and you earn something, so you can afford a few things yourself. But the real value is the people you meet.',
        'Host: Thank you very much.',
      ], [
        'The coordinator reads [hundreds of applications|hundreds] every spring.',
        'The most common mistake is sending the [same letter] to everyone.',
        'Applicants should read the [advert] carefully.',
        'The first lines should say who you are and which [position] you want.',
        'Looking after cousins or helping at a school event also counts as [experience].',
        'One boy had organised [football games] for younger children.',
        'To check the tone, try reading the letter [aloud].',
        'Two good [questions] show that you are really interested.',
        'The camp\'s form closes at [midnight].',
        'The real value of a summer job is the [people|people you meet].',
      ]), 2), { task: 'L04', voice: 'interview' }),
      'Слушание — единственный вход урока, 14 минут: 1 мин ученик читает пропуски и предсказывает; вы читаете транскрипт два раза (Host и Coordinator — разной интонацией). Старые слова (volunteer, independent, afford) — в интервью. После проверки: где координатор говорит stop reading / remember reading / try reading — это вход в rule box.'),
      B.know('en_b2_007_d_know', 'Europass, the European Union\'s free tool for CVs and cover letters, started in 2005. It works in all official EU languages, so an employer in Spain can read a CV written by a pupil from Tallinn in the same format.', 'European Commission, Europass (2025)', 'Did you know?'),
    ],
    practice: [
      teach(B.notice('en_b2_007_p_rule', 'Rule box: -ing or to? The meaning changes.', [
        'stop + -ing — end an activity: I **stopped sending** the same letter to everyone.',
        'stop + to — stop in order to do something else: On the way I **stopped to buy** a pen.',
        'remember + -ing — a memory of the past: I **remember meeting** her at the open day.',
        'remember + to — do not forget a task: **Remember to sign** your application.',
        'try + -ing — an experiment, to see what happens: **Try reading** your letter aloud.',
        'try + to — make an effort; it may be hard: I **tried to finish** before the deadline.',
        'look forward to + -ing: I **look forward to hearing** from you.',
      ], 'full'), 'Rule box, 4 минуты: ученик вспоминает из интервью „I stop reading”, „I remember reading one letter”, „Try reading your letter aloud”, „remember to sign”: какое значение? -ing смотрит назад или на само действие, to — вперёд, на цель.'),
      situations('en_b2_007_p_sit', [
        'Your friend sends every company the same letter. — You should [stop sending] (stop / send) the same letter to everyone.',
        'On your way to the interview you need a pen. — I [stopped to buy|stopped to get] (stop / buy) one at the kiosk.',
        'The interviewer asks about the open day. — Yes, I [remember meeting] (remember / meet) you there last spring.',
        'Your teacher checks your application before you send it. — [Remember to sign] (remember / sign) it at the bottom!',
        'You cannot open the online form. — [Try using] (try / use) a different browser.',
        'You explain why your letter came late. — I [tried to finish] (try / finish) it on time, but the site crashed.',
        'Your younger brother bites his nails before exams. — You really need to [stop biting] (stop / bite) your nails.',
        'You write the last line of your application. — I look forward to [hearing] (hear) from you.',
        'An employer asks if you have worked with children. — Yes, I [remember looking] (remember / look) after my cousins every summer.',
        'Your turn — a tip for a friend who is applying: [Remember to|Try|Don\'t forget to] … (write a whole sentence)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1, 7 — stop + -ing (перестать), 2 — stop + to (остановиться, чтобы); 3, 9 — remember + -ing (помню, как); 4 — remember + to (не забудь); 5 — try + -ing (попробуй, эксперимент), 6 — try + to (старался); 8 — look forward to + -ing. „Your turn”: совет другу целым предложением, его можно взять в письмо. Эти ситуации идут и в Harjuta ученика.', 'G08', 'Read who is speaking and why. Write the verb in brackets in the right form. Finish the last line with your own tip.'),
      teach(tag(B.gaps('en_b2_007_p_er4', 'Exam corner: reading task 4 (one word a gap).', 'Read the text about a first summer job. Write ONE word in each gap.', [
        'Last summer I worked [as] a guide at the town museum.',
        'I had never [been] responsible for a group of visitors before.',
        'At first I was afraid [of] making mistakes while people were watching.',
        'I tried [to] learn every date by heart, but it did not help.',
        'Then my boss suggested [that] I should tell stories instead.',
        'Visitors enjoyed the stories much more [than] the dates.',
        'By the end of August I [had] given over forty tours.',
        'Next summer I am looking forward [to] working there again.',
      ], '', 'full', 'g_notice'), { task: 'G03', harno: 'ER4' }),
      'Угол экзамена ER4 (открытый клоуз, одно слово), 9 минут: сначала прочитать весь текст, потом для каждого пропуска спросить себя — предлог? вспомогательный глагол? союз? Строки 2 и 7 — времена модуля 1 (been, had), строки 4 и 8 — to из сегодняшнего правила.'),
    ],
    transfer: [
      teach(mainTask(purpose(B.examWriting('en_b2_007_t_letter', 'Your application (about 120 words).', 'In class: write about 120 words to Mr Saar. Write about all four points.', 'letter', {
        situation: 'A youth organisation is looking for young volunteers to help at a two-week summer science camp for children aged 9–12. The camp coordinator, Mr Peeter Saar, asks applicants to write to him.',
        points: ['say who you are and why you are writing', 'explain why the camp interests you', 'describe your experience with children or teamwork', 'ask two questions'],
        words: [110, 140],
      }), 'A real kind of letter: the state exam\'s writing task 1 in 2026 was an application to volunteer.'),
      'message', ['I am writing to apply for …', 'I remember helping … , so I …', 'Could you tell me whether volunteers will be …?'],
      'Add one sentence that shows you have read the advert carefully.', { task: 'W13' }),
      'Главная задача (message, EW1), 18 минут в классе: 2 мин план по четырём пунктам, 16 мин письмо. Это черновик: отметьте три предложения (не исправлять) — в начале 008 ученик их перепишет („Revised version”). Abikaart — слабому, stretch — сильному. Следить: Dear Mr Saar, / Yours sincerely, два вежливых вопроса, stop / remember / try с верной формой хотя бы раз.'),
      writingRubric('en_b2_007_t_crit', 'How your application is marked (12 points).', 'Пограничный образец (7/12): 118 слов, все пункты есть, но начало „Hi!”, опыт — одно слово („I like kids”), вопросы прямые („What is the pay?”). Оценка: задача 2, организация 2, лексика 1, грамматика 2. Что исправить: Dear Mr Saar, / Yours sincerely, пример опыта (I remember looking after …), вежливые вопросы (Could you tell me …?). Шкала экзамена EW1 (3 × 0–3) — в контрольной 010.'),
      exitLine('en_b2_007_t_exit', 'Rewrite the sentence of your letter that says why you want the place, after your partner\'s comment.', 'Причина стала конкретной (опыт, пример), а не „I like children”?'),
      selfCheck('en_b2_007_t_self', ['My letter covers all four points in about 120 words.', 'The tone is polite: a correct opening and closing and two polite questions.', 'I used stop, remember or try with the right form at least twice.'], 'Application sent', 'I can write an application'),
      tag(atHome(B.speaking('en_b2_007_t_home', 'At home: a gap year or straight to further study? (2 minutes)', `Record yourself for 2 minutes. Give your opinion with two reasons and one example. ${HARJUTA}`, [
        'Should young people take a gap year before further study? Why or why not?',
        'What would you like to try in a gap year, and what would you stop doing?',
        'Which is better for a career: experience first or a qualification first?',
      ], [105, 150])), { task: 'S15', fluency: true }),
    ],
  },

  'en-b2-008': {
    title: 'Will a robot take my job?',
    canDo: 'I can talk for at least 1 minute 45 seconds on a topic card about work in the future and say what I want employers and schools to do.',
    discover: [
      teach(tag(revision('en_b2_008_d_rev', 'en-b2-007', 'application'), { task: 'G06' }), `${planNote(P008)}\n„Revised version”: см. заметку блока. После — вопрос: „Which job do you think will not exist in twenty years?”`),
      tag(withReview(B.vocab('en_b2_008_d_vocab', 'Words for this lesson.', ['automation', 'to replace', 'a skill set', 'remote work', 'a workplace', 'an employer', 'an employee', 'to require', 'lifelong learning', 'a shortage', 'to adapt', 'in demand']), ['generation', 'retrain', 'afford']), { topic: ['automation', 'lifelong learning', 'remote work'] }),
      teach(tag(B.reading('en_b2_008_d_read', 'Read the article.', 'Guess first: which jobs will disappear? Then read and answer in your own words. Source: based on WEF, The Future of Jobs Report 2025.', 'Will a robot take my job?', [
        'Every few years a new report warns that machines will soon do our work. Factory robots, self-driving lorries and now artificial intelligence that writes, translates and draws have all been called job killers. Young people hear these warnings at school and at home, and many feel worried before they have even started working. But what do the people who watch the labour market really say?',
        '',
        'First, jobs rarely disappear all at once. Usually a job changes piece by piece. Thirty years ago a bank clerk counted cash and filled in forms by hand. Today machines do most of that, but banks still need people who can explain a loan to a nervous customer. Employers want their staff to do the parts of the work that machines do badly: talking to people, solving unusual problems and making decisions when the rules do not fit.',
        '',
        'Second, new technology creates work as well as destroying it. Nobody could apply for a job as an app developer or a drone pilot when your parents were at school. The World Economic Forum expects roles in technology, green energy and care to grow fastest in the next few years, while jobs such as cashier and data entry clerk will become rarer.',
        '',
        'Third, the most important skill may be the ability to learn. Many people who are starting work now will retrain several times in their lives. Some companies already make their workers take a short course every year, and some let them choose what to learn. A generation ago, a diploma was often enough for a whole career. Today it is more like a ticket that has to be renewed.',
        '',
        'Look at a hospital, for example. Software can now read some X-rays faster than a young doctor, and robots carry medicine along the corridors at night. Yet hospitals everywhere are looking for more nurses, not fewer. Machines can measure a patient\'s temperature, but they cannot calm a frightened child or notice that an old man has stopped eating. The more routine work machines take over, the more valuable these human skills become.',
        '',
        'None of this means that the change will be painless. When a factory closes in a small town, people cannot always afford to move or to go back to school. Governments will need to help workers to adapt, and schools will have to teach young people not only facts but also how to keep learning on their own.',
        '',
        'So should you be afraid of the robots? I would say no, but with one condition. Do not expect your first job to be your last. Choose work that you would still like to be doing when it changes, and keep a little time every week for learning something new. The workers who will be doing well in twenty years are not the ones who know everything today, but the ones who will have learnt the most by then.',
      ], [
        ['Why do many young people feel worried about work, according to the first paragraph?', 'they keep hearing that machines will do our work|they hear warnings about robots and AI'],
        ['How has the job of a bank clerk changed?', 'machines do the counting and forms, people explain loans to customers|machines do the routine work, people talk to customers'],
        ['What do employers want their staff to do?', 'the parts machines do badly: talk to people, solve unusual problems, make decisions|talk to people and solve unusual problems'],
        ['Why does the writer mention app developers and drone pilots?', 'to show that technology also creates new jobs|to show that new jobs appear'],
        ['What does the writer mean by „a ticket that has to be renewed”?', 'one diploma is not enough for a whole career, you must keep learning|you have to keep learning'],
        ['Why can\'t every worker simply move when a factory closes?', 'they cannot always afford it|it costs too much to move or study again'],
        ['What is the writer\'s attitude to the future of work?', 'calm and quite positive, but people must keep learning|not afraid, with one condition: keep learning'],
        ['Would you choose a job that might change a lot? Why?'],
      ]), { task: 'R13', voice: 'article' }),
      'Чтение — единственный вход урока и текст модуля (ER2-длина), 17 минут: 1 мин прогноз (какие профессии исчезнут?), 9 мин чтение, 7 мин вопросы. Вопросы 4, 5 и 7 — вывод и отношение автора: попросить показать предложение-опору. Старые слова (generation, retrain, afford) — в тексте. Найти три complex object (want their staff to do, make their workers take, let them choose) — вход в rule box.'),
    ],
    practice: [
      teach(B.notice('en_b2_008_p_rule', 'Rule box: want someone to do, let someone do.', [
        'want / would like + person + to: Employers **want young people to learn** new skills. I\'d like **my parents to understand** my choice.',
        'expect / ask / tell / allow + person + to: Nobody **expects you to know** everything. The school **allowed us to leave** early.',
        'make / let + person + verb without to: My boss **let me choose** my hours. The new machines **make us work** faster.',
        'Not „I want that he comes”, but: I **want him to come**.',
        'After the verb, use me, you, him, her, us, them: They **want them to stay**, not „want they to stay”.',
      ], 'full'), 'Rule box, 3 минуты: ученик находит в статье „want their staff to do”, „make their workers take”, „let them choose”. Типичная ошибка носителей русского — „want that…”: в ключе L1-строка.'),
      situations('en_b2_008_p_sit', [
        'Your parents ask about your choice of school. — I\'d like [you to trust] (you / trust) me with this decision.',
        'Your manager explains the new rule at the shop. — We want [everyone to wear|all staff to wear] (everyone / wear) a name badge.',
        'A teacher talks about the exam. — Nobody expects [you to know] (you / know) every word.',
        'Your friend asks about your first day at work. — My boss let [me leave|me go] (me / leave) early.',
        'You complain about yesterday\'s shift. — They made [us work] (us / work) until midnight.',
        'An employer describes the internship. — Every week we will ask [you to write] (you / write) a short report.',
        'Your friend asks about the new app at work. — It allows [us to plan] (us / plan) our shifts online.',
        'Your grandad asks why you chose IT. — My parents wanted [me to become] (me / become) a doctor, but I said no.',
        'A careers adviser asks about your brother. — I want [him to retrain|him to try] (him / retrain) as an electrician.',
        'Your turn — your future boss: I would like [my boss to|my future boss to] … (write a whole sentence about yourself)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут. Строки 1–3, 6–9 — verb + person + to; 4, 5 — let / make + person + глагол без to. В скобках — кто и какой глагол, форму ученик строит сам. „Your turn”: целое предложение о себе, оно пойдёт в черновик поста. Эти ситуации идут и в Harjuta ученика.', 'G05', 'Read who is speaking and where. Write the person and the verb in the right form. Finish the last line about yourself.'),
      teach(tag(B.wordforms('en_b2_008_p_er6', 'Exam corner: reading task 6 (word formation).', 'Change the word in capitals so that it fits the gap. Write one word.', [
        ['EMPLOY', 'The factory is the biggest ___ in our town.', 'employer'],
        ['EMPLOY', 'When the shop closed, twenty people faced ___.', 'unemployment'],
        ['APPLY', 'We received over two hundred ___ for one place.', 'applications'],
        ['QUALIFY', 'You need a recognised ___ to work as an electrician.', 'qualification'],
        ['REQUIRE', 'Good English is a basic ___ for this job.', 'requirement'],
        ['AUTOMATIC', 'The ___ of the warehouse took less than a year.', 'automation'],
        ['ABLE', 'The most important skill is the ___ to learn.', 'ability'],
        ['EXPECT', 'The interview took an ___ turn when they asked about my hobbies.', 'unexpected'],
      ], 'full', 'g_vocab'), { task: 'G09', harno: 'ER6' }),
      'Угол экзамена ER6 (словообразование), 7 минут: сначала решить, какая часть речи нужна (существительное? прилагательное? отрицание?), потом форма. Разобрать -er / -ee, -tion / -ment, приставки un-.'),
      draft('en_b2_008_p_draft', 'your careers blog post', 'Write the first paragraph of your post (6–8 sentences): the job, why you want it, and what you want employers to do.', 'task and reader (какая профессия, почему, чего я хочу от работодателя)', ['want', 'would like', 'let']),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_008_t_card', 'Topic card: work in the future (at least 1 minute 45 seconds).', 'Think for 2 minutes, then talk for at least 1 minute 45 seconds. Answer every question on the card, then two questions from your partner.', [
        'Which jobs do you think will be in demand when you finish school? Why?',
        'What do employers want young workers to be able to do?',
        'Should schools make every pupil learn programming? Why or why not?',
        'Would you like your future job to let you work from home? Why?',
      ], [105, 150])), 'The state exam\'s speaking task 2: a topic card and at least 1 minute 45 seconds of your own talk.'),
      'presentation', ['I think … will be in demand, because …', 'Most employers want young people to …', 'Personally, I would like my job to let me …'],
      'Answer your partner\'s question without preparation: „And what will you do if a robot does your job?”', { task: 'S18', fluency: true }),
      'Главная задача (presentation, ES2), 12 минут: 2 мин подготовки (только заметки, не текст), ≥ 1:45 речи — партнёр засекает время, два вопроса партнёра, смена. Abikaart — слабому, stretch — сильному. Слушать: ответ на каждый вопрос карточки, причины, complex object (want … to, let … do). Шкала экзамена ES (4 × 0–5) — в контрольной 010.'),
      exitTalk('en_b2_008_t_exit', 'In 30–60 seconds, tell your partner what you would like your future employer to let you do, and why.', ['I would like my employer to … / to let me … → because … → one example.'], 'Complex object без „that”? Одна причина и пример?', 'S11'),
      selfCheck('en_b2_008_t_self', ['I talked for at least 1 minute 45 seconds and answered every question on the card.', 'I gave reasons and one example for my opinions.', 'I used want / expect someone to and let / make someone do correctly at least three times.'], 'Card done', 'I can talk about work in the future'),
      tag(atHome(mediaLog(B.writing('en_b2_008_t_post', 'At home: a careers blog post „The job I would like to be doing in ten years” (120–150 words).', `Finish your post from the draft. Add one line to „My English network”: what you read or heard in English. ${HARJUTA}`, [15, 18]))), { task: 'W14' }),
      writingRubric('en_b2_008_t_crit', 'How your post is marked (12 points).', 'Пограничный образец (7/12): 130 слов, профессия названа, но нет причин („It is a good job. I like it.”), нет ни одного complex object, конец обрывается. Оценка: задача 2, организация 2, лексика 2, грамматика 1. Что исправить: две причины с because / since, одно предложение „I would like employers to …”, последняя фраза — что ты уже делаешь для этой цели.'),
    ],
  },

  'en-b2-009': {
    title: 'Explaining it simply',
    canDo: 'I can talk a younger pupil through a formal school notice about work experience week in simple English and say what to remember.',
    discover: [
      teach(revision('en_b2_009_d_rev', 'en-b2-008', 'blog post'), `${planNote(P009)}\n„Revised version”: см. заметку блока. После — вопрос: „Who explained school rules to you when you were younger?”`),
      tag(withReview(B.vocab('en_b2_009_d_vocab', 'Words for this lesson.', ['an internship', 'a work placement', 'a supervisor', 'a consent form', 'work experience', 'to sign up', 'to take part in', 'to be in charge of', 'a timetable', 'to make sure', 'to hand in', 'in simple words']), ['apprenticeship', 'stereotype', 'independent']), { topic: ['work placement', 'consent form', 'supervisor'] }),
      teach(B.text('en_b2_009_d_notice', 'Notice: work experience week for Grade 8', 'From 9 to 13 March all Grade 8 pupils will take part in work experience week. Each pupil will be placed with a local employer and will work from 9.00 to 14.00, Monday to Friday. Pupils are required to find their own placement by 20 February and to register it with their class teacher. A consent form must be signed by a parent or guardian and handed in no later than the first morning of the placement. During the week pupils are expected to follow the workplace rules, to dress appropriately and to keep a short daily diary. Supervisors will be asked to complete a short evaluation on Friday. Pupils who have not found a placement by the deadline should contact the school careers adviser. Lunch is not provided by the school.\n\nSource: notice of the school office, February.'),
        'Объявление школы — материал для медиации, не второй вход: 5 минут. Ученик подчёркивает слова, которые 12-летнему будут непонятны (are required to, placement, consent form, no later than, appropriately, evaluation). Они пойдут в „Make it simple”.'),
      teach(tag(B.examListen('en_b2_009_d_el3', 'Exam corner: listening task 3 (heard twice).', 'Listen to an interview about work experience for teenagers. Choose A, B or C. You have 45 seconds to read first.', 'choice', [
        'Host: In many schools, pupils in Grade 8 or 9 now spend a week at a real workplace. Today I\'m talking to a careers adviser who organises these weeks. Why is one week so important?',
        'Adviser: Because it breaks the stereotype that work is something far away, for adults only. A pupil who has spent five days in a bakery or a hospital comes back with a different picture. Some come back and say, „I never want to do that job”, and that is useful too.',
        'Host: How do pupils find a place?',
        'Adviser: Most of them ask relatives or neighbours first. That\'s fine, but I want them to try at least one place where they know nobody. It\'s harder, but it makes them more independent.',
        'Host: What do the employers expect from the pupils?',
        'Adviser: Mostly simple things. They expect them to arrive on time, to put their screens away and to ask when they don\'t understand. Nobody expects a young teenager to know how to do the job.',
        'Host: And what goes wrong?',
        'Adviser: Forms! Every year a few pupils forget to bring the consent form signed by their parents, and they have to go home. So my first rule is: remember to bring the form on Monday morning.',
        'Host: What about older students? Is there anything like an apprenticeship for them?',
        'Adviser: Vocational schools have long placements, often several months. Gymnasium students can do summer internships, but they usually have to find them themselves.',
        'Host: Do pupils keep a diary during the week?',
        'Adviser: Yes, a short one. I ask them to write three lines every evening: what they did, what surprised them, and one question. By Friday they will have written a small story of their week.',
        'Host: Last question: what do pupils say afterwards?',
        'Adviser: The best thing I hear is „I didn\'t know adults would talk to me like that.” They are treated as colleagues for the first time. That\'s the moment they start growing up.',
      ], [
        ['What is the main purpose of the work week, according to the adviser?', 'It shows pupils what real work is like.', 'It helps pupils to earn some money.', 'It prepares pupils for the state exam.'],
        ['Why can a bad experience at work be useful?', 'Pupils find out which job they do not want.', 'Pupils learn to complain politely.', 'Pupils can change their workplace during the week.'],
        ['How do most pupils find a place?', 'Through relatives or neighbours.', 'Through the school website.', 'Through a careers fair.'],
        ['Why does the adviser want pupils to try a place where they know nobody?', 'It makes them more independent.', 'It is easier for the school.', 'Employers prefer strangers.'],
        ['What do employers mostly expect from the pupils?', 'Simple things, such as arriving on time.', 'Real professional skills.', 'Long written reports.'],
        ['What problem happens every year?', 'Some pupils forget the signed consent form.', 'Some pupils go to the wrong address.', 'Some employers forget that pupils are coming.'],
        ['What does the adviser ask pupils to write every evening?', 'Three lines about their day.', 'A letter to the employer.', 'A full page about the job.'],
        ['What is the adviser\'s attitude to the work week?', 'Very positive: it helps pupils grow up.', 'Doubtful: it takes too much school time.', 'Neutral: it depends only on the employer.'],
      ], 'g_read', 2), { task: 'L02', harno: 'EL3', voice: 'interview' }),
      'Угол экзамена EL3 и единственный вход урока, 12 минут: 45 секунд ученик читает вопросы, вы читаете транскрипт два раза (Host и Adviser — разной интонацией). 8 вопросов, 3 варианта. Вопросы 2 и 8 — вывод и отношение говорящего. Старые слова (stereotype, independent, apprenticeship) — в интервью.'),
    ],
    practice: [
      teach(B.notice('en_b2_009_p_rule', 'Rule box: explaining to a younger pupil — short, clear, friendly.', [
        'What they will be doing: You **will be working** with a supervisor from nine to two.',
        'What will be done by a time: By Friday you **will have tried** lots of different jobs.',
        'Reminders: **Remember to bring** the signed form. **Don\'t forget to take** your lunch.',
        'What other people want: They **expect you to arrive** on time. The supervisor **will let you try** the machines.',
        'Very soon: Sign up now, the list **is about to close**!',
        'Formal → simple: „Pupils are required to …” → „You have to …”; „no later than Monday” → „on Monday at the latest”.',
      ], 'full'), 'Rule box, 3 минуты: формы всего модуля в одной роли — объяснить младшему. Последняя строка — главное умение медиации: формальная фраза → простая.'),
      situations('en_b2_009_p_sit', [
        'Your little brother asks what he will do all day. — You [will be helping|\'ll be helping] (help) in the kitchen.',
        'He asks if the week is long. — By Friday you [will have tried|\'ll have tried] (try) five different jobs.',
        'He is leaving the house without the form. — [Remember to take|Remember to bring] (remember / take) the signed form!',
        'He asks what the bakery expects. — They expect [you to arrive|you to be] (you / arrive) at a quarter to nine.',
        'He is worried about the big machines. — The supervisor will let [you try|you use] (you / try) them, don\'t worry.',
        'He keeps reading his chats at work. — You must [stop checking|stop reading] (stop / check) your chats at work.',
        'The sign-up list closes at noon. — Quick, the list [is about to close] (close)!',
        'He asks about the diary. — The school wants [you to write] (you / write) three lines every evening.',
        'He forgot his lunch on Monday. — [Try asking] (try / ask) the cook for a sandwich.',
        'Your turn — one tip for a younger pupil before work week: [Remember to|Don\'t forget to|Try] … (write a whole sentence)',
      ], 'Ситуация + конструкция (v6 G26), 7 минут: повторение всех форм модуля в одной роли. Строки 1–2 — будущее (006), 3, 6, 9 — remember / stop / try (007), 4, 5, 8 — complex object (008), 7 — be about to. „Your turn” пойдёт в медиацию. Эти ситуации идут и в Harjuta ученика.', 'G08', 'You explain the work week to your little brother. Write the form from the rule box. Finish the last line with your own tip.'),
      teach(tag(withData(B.transformation('en_b2_009_p_simple', 'Make it simple.', 'Rewrite each sentence of the notice for a 12-year-old. Start with the words given. More than one answer is possible.', [
        ['Pupils are required to find their own placement by 20 February.', 'You need to', 'You need to find a place to work yourself before 20 February.'],
        ['A consent form must be signed by a parent and handed in on the first morning.', 'Remember to', 'Remember to bring the form with Mum\'s or Dad\'s signature on Monday morning.'],
        ['During the week pupils are expected to follow the workplace rules.', 'They want you to', 'They want you to do what the people at work tell you.'],
        ['Supervisors will be asked to complete a short evaluation on Friday.', 'On Friday your boss', 'On Friday your boss will write a few lines about how you did.'],
        ['Lunch is not provided by the school.', 'Don\'t forget to', 'Don\'t forget to take your own lunch.'],
      ], 'full', 'g_use'), { open: true }), { task: 'G14', level: 3 }), 'Открытое задание (open), 10 минут: в ключе один образец, засчитываем любой верный и простой вариант с данным началом. Правило для ученика: короткое предложение, „you”, без пассива, без слов placement / evaluation.'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(B.speaking('en_b2_009_t_explain', 'Explain the notice to your younger cousin (2 minutes).', 'Your cousin in Grade 8 finds the notice hard. Explain it in simple English. Your partner plays the cousin and asks two questions.', [
        'What is the week about, and when is it?',
        'What does your cousin have to do before it starts?',
        'What will he be doing every day, and what will he have done by Friday?',
        'What do the school and the workplace want him to do?',
        'Do you think a work week at fourteen is a good idea? Why?',
      ], [105, 150])), 'Mediation: you pass on what a text says in words the listener understands.'),
      'mediation', ['Basically, it means that …', 'Before Monday, remember to …', 'Don\'t worry: they will let you …'],
      'Answer your cousin\'s question: „What if I hate the job?”', { task: 'S13', fluency: true }),
      'Главная задача (mediation), 12 минут: 2 мин план (3 главных пункта), 2 мин объяснение, партнёр в роли 13-летнего задаёт два вопроса, смена. Abikaart — слабому, stretch — сильному. Слушать: простые слова вместо формальных (have to вместо are required to), формы модуля, порядок (что, когда, что взять, чего ждут). Один на один: вы — двоюродный брат и задаёте „глупые” вопросы.'),
      exitTalk('en_b2_009_t_exit', 'In 30–60 seconds, give your cousin the three most important things to remember for Monday.', ['First, remember to … → you will be … → they want you to …'], 'Три пункта, простыми словами, хотя бы одна форма модуля?', 'S13'),
      selfCheck('en_b2_009_t_self', ['My cousin understood the notice: what, when, what to bring and what they expect.', 'I used simple words instead of the formal phrases of the notice.', 'I used at least three forms of this module (will be doing, remember to, they want you to).'], 'Explained', 'I can explain a text simply'),
      tag(atHome(peerReply(B.writing('en_b2_009_t_guide', 'At home: a short guide for your cousin (12–14 sentences).', `Write a short, friendly guide to work experience week: what, when, what to bring and what they want him to do. ${HARJUTA}`, [12, 14]),
        'Однокурсник читает гид как „12-летний” и отвечает 2–3 предложениями: что понятно, какое слово осталось трудным, один вопрос автору.')), { task: 'W12' }),
    ],
  },

  'en-b2-010': {
    title: 'Module check: learning and work',
    canDo: 'I can show, in the time of the exam, that I can do one task of each part of the English state exam on learning and work.',
    assessment: true,
    discover: [
      teach(B.examPart('en_b2_010_d_partL', 'L', { minutes: 8, points: 8, tasks: 1, items: 8, note: 'Listening task 1: you hear the podcast ONCE. 8 items, 1 point each. Target: at least 80 % in every part (the exam\'s B2 line is 75 %), and no part may be 0 points.' }),
        'Контрольная модуля, ≈ 55 минут, один лист: по одной задаче на часть (EL1, ER4, EW1, ES2) + параллель холодной задачи 006. Не учить и не подсказывать. Баллы: L 8 + R 9 + W 9 + S 20 = 46. Цель ≥ 80 % в каждой части (линия B2 экзамена — 75 %); ни одна часть не 0 (условие Harno). ≈ 20 % пунктов из модуля 1: ER4 строки 2 и 5 (past perfect), EL1 пункт 5 (turning point). Речь (ES2) — в конце урока или на следующем уроке один на один.'),
      teach(tag(plays(B.listening('en_b2_010_d_el1', 'Listening, task 1', 'You hear a podcast once. You have 30 seconds to read the sentences. Complete each sentence with one or two words.', [
        'Hello and welcome back to Worth It, the podcast about money and young people. Today\'s topic is part-time work during school. I started working at a café near my gymnasium when I was sixteen, mostly on Saturdays and two evenings a week. I served coffee, cleaned tables and, after a while, I was even allowed to open the café in the morning on my own.',
        'At first I loved it. I was earning my own money for the first time, and I didn\'t have to ask my parents every time I wanted to go to the cinema. My manager was kind and let me choose my shifts, which helped a lot before tests.',
        'But after a few months my marks started to fall. I was tired in the mornings and I kept forgetting my homework. My maths teacher asked me to stay after a lesson and told me directly that something had to change. That conversation was a turning point. I didn\'t stop working, but I stopped taking evening shifts during the week. Now I only work on Saturdays, from nine until three, and I\'ve learnt to plan my week on Sunday evenings.',
        'What have I gained? Confidence, mostly. I used to be afraid of talking to strangers, and now I speak to customers all day without thinking about it. I also know how to deal with an angry customer without getting angry myself. And I\'ve saved enough to learn to drive: my first lesson is about to happen next month.',
        'My advice? If you want a job, try it, but be honest with yourself. Ask your manager to give you fewer hours before exams; good employers understand. And remember to keep some free time. By the end of this school year I will have worked at the café for two years, and I wouldn\'t change that. But I wish someone had told me earlier that rest is part of the job too.',
      ], [
        'The speaker started working at the café at the age of [sixteen|16].',
        'In her first weeks at the café she [enjoyed it|liked it|was happy].',
        'With her own money she did not need to ask her [parents].',
        'After a few months her [marks|grades] started to fall.',
        'The talk with her maths teacher was a [turning point].',
        'Now she works on Saturdays for [six hours|6 hours].',
        'Her savings will pay for [driving lessons|a driving course].',
        'She thinks that [rest] is part of the job too.',
      ]), 1, true), { task: 'L03', harno: 'EL1', voice: 'interview' }),
      'EL1, ≈ 2,5 мин: 30 секунд на чтение, вы читаете транскрипт ОДИН раз, ровно, без пауз. 8 пунктов = 8 баллов. Пункты 2, 6, 7 — не дословные (enjoyed it ← „I loved it”; six hours ← „from nine until three”; driving lessons ← „learn to drive”): засчитывать верный смысл в 1–2 словах.'),
      B.examPart('en_b2_010_d_partR', 'R', { minutes: 10, points: 9, tasks: 1, items: 9, note: 'Reading task 4: an open cloze, one word in each gap. 9 items, 1 point each.' }),
      tag(B.gaps('en_b2_010_d_er4', 'Reading, task 4', 'Read the text about a first CV. Write ONE word in each gap.', [
        'When I wrote my first CV, I had no idea [what] to put in it.',
        'I had [been] working at a café for a year, but I thought that did not count.',
        'My sister, [who] works in an office, offered to help me.',
        'She told me to stop worrying and to start [by] listing everything I had done.',
        'I [had] never thought of babysitting as real experience before.',
        'In the end my CV was [only|just] one page long.',
        'Two weeks later a shop invited me [for|to] an interview.',
        'By next month I will [have] worked there for half a year.',
        'Now I am [about] to ask my manager for more hours.',
      ], '', 'full', 'g_notice'), { task: 'G03', harno: 'ER4' }),
      B.examPart('en_b2_010_d_partW', 'W', { minutes: 30, points: 9, tasks: 1, note: 'First 6 sentences: the parallel of your cold task, not marked. Then writing task 1: a letter of about 120 words, marked 3 × 0–3.' }),
      coldWrite('en_b2_010_d_coldw', 'Cold task parallel: 6 sentences.', 'New statement, same task as in lesson 6: „Every teenager should have a part-time job while still at school.” Six sentences: view, example, argument against.',
        'Параллель холодной письменной задачи 006 (новая тема, та же форма): не оценивается баллами. Положить рядом с листом из 006 и сравнить с учеником: позиция в первой фразе, связки, формы модуля (will be doing, want someone to …), повторяющиеся ошибки — что изменилось.'),
      tag(B.examWriting('en_b2_010_d_letter', 'Writing, task 1', 'Write a letter of about 120 words to Ms Mägi. Write about all the points below.', 'letter', {
        situation: 'Your town\'s sports club is looking for young assistant coaches for its summer day camp for children aged 7–10. The camp manager, Ms Helen Mägi, asks applicants to write to her.',
        points: ['say who you are and why you are writing', 'explain why you would like the job', 'describe what you can offer', 'ask two questions'],
        words: [110, 140],
      }), { task: 'W13', harno: 'EW1' }),
      B.examPart('en_b2_010_d_partS', 'S', { minutes: 8, points: 20, tasks: 1, note: 'Speaking task 2: a topic card, at least 1 minute 45 seconds of your own talk, then the examiner\'s questions. Marked 4 × 0–5. It is also the parallel of your cold task.' }),
      teach(purpose(tag(B.speaking('en_b2_010_d_es2', 'Speaking, task 2: a topic card', 'Think for 2 minutes, then talk for at least 1 minute 45 seconds on the card „Work and school”. Then answer the examiner\'s questions.', [
        'Card: Should teenagers work part-time while they are at school? Why or why not?',
        'Card: What can a young person learn at work that school does not teach?',
        'Examiner: What will you be doing in five years, do you think?',
        'Examiner: Is it better to study first and work later, or to do both at the same time?',
        'Examiner: Who should help young people to choose a career: parents, teachers or employers?',
        'Examiner: How will work have changed by the time you are thirty, in your opinion?',
      ], [105, 150]), { task: 'S02', harno: 'ES2' }), 'The parallel of your cold task in lesson 6: the same form, a new topic.'),
      'ES2 и параллель холодной речи 006: 2 мин подготовки, ≥ 1:45 речи без перебивания, потом 3–4 вопроса экзаменатора. Оценить по шкале ниже (20 баллов) и сравнить с заметками 006: позиция, причины и пример, контраргумент, формы будущего, ошибки.'),
      {
        id: 'en_b2_010_d_scale', type: 'examrubric', width: 'full', span: 12, tone: 'white', goal: '',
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
  'en-b2-006': 'LUGE R→S',
  'en-b2-007': 'KUUL L→W',
  'en-b2-008': 'PROB R→S',
  'en-b2-009': 'RÄÄK L→S',
  'en-b2-010': 'EKS',
});
