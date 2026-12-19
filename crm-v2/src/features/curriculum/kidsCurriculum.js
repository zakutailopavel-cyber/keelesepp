// The Sunday children's groups (owner 2026-10-28: „полный учебный план, что на каком уроке делать”): three courses
// of 12 lessons — Eelkool 5–6 a, Kooliks valmis 6–7 a, Eesti keel 2.–3. klassile 8–9 a. Records go to
// curriculumLessons/{id} (Õppevara: Eesti keel → level → course); the sheets come from
// worksheet-generator/admin/course/kids/sheets.js. The lesson description is the teacher's plan minute by minute
// (Russian, like the other courses' plans); for the 5–6, 6–7 groups and the club it is built from the same steps as
// the plan printed on the sheets (kids/plans.js).
import { PROGRAM_56 } from '../worksheet-generator/admin/course/kids/program56.js';
import { PROGRAM_67 } from '../worksheet-generator/admin/course/kids/program67.js';
import { PROGRAM_89 } from '../worksheet-generator/admin/course/kids/program89.js';
import { SCHOOL_89 } from '../worksheet-generator/admin/course/kids/school89.js';
import { CLUB_11 } from '../worksheet-generator/admin/course/kids/club11.js';
import { clubParts, extraLine, planLines, youngParts } from '../worksheet-generator/admin/course/kids/plans.js';
import { phrase, teacherRun } from '../worksheet-generator/admin/course/kids/teacherSheet.js';

export const KIDS_VERSION = '2026-12-20.1';
const pad = (n) => String(n).padStart(3, '0');
const wordsOf = (lesson) => lesson.words.map((w) => (Array.isArray(w) ? w[0] : w));
// a lesson with its own detailed run (kids/teacherSheet.js) has the same steps here as on its teacher sheet
const runLines = (steps) => steps.map((s, i) => `${i + 1}. ${s.name} (${s.min} мин)${s.where ? ` [${s.where}]` : ''}: ${s.do}${s.say?.length ? ` Говорим: ${s.say.map(phrase).join('; ')}.` : ''}`);
const partLines = (lesson, parts, key) => (lesson.run ? runLines(teacherRun(lesson, parts)[key]) : planLines(parts[key]));
// the 5–6 and 6–7 groups: the same steps and minutes as the plans printed on the sheets (kids/plans.js)
function youngPlan(program, lesson, n) {
  const parts = youngParts(program, lesson, n - 1);
  const { shape, snack } = parts;
  return [
    `Курс: ${program.title} — воскресенье, один урок = одна тема: 2 части по 45 минут с перекусом между ними, группа до 5 детей. Тот же план — на листе учителя («Õpetaja leht» рядом с листом урока; на листах детей плана нет).`,
    `Урок ${n} из 12: ${lesson.title} (${lesson.ru}).`,
    `Цель урока: ${lesson.can}`,
    `Слова: ${wordsOf(lesson).join(', ')}.`,
    `Фразы: ${lesson.phrases.join(' · ')}`,
    `Материалы: лист 1 «1. osa» и лист 2 «2. osa» — по одному на ребёнка, лист 3 «Kodus vanemaga» — домой; цветные карандаши, мягкий мяч${lesson.board ? ', кубик и фишки' : ''}${shape.pics ? ', карточки-картинки слов урока' : ''}; реквизит для игр — см. описание игр.`,
    // stickers for the preschool groups, not for the club (owner 2026-11-22: „наклейки нужны для подготовишки”)
    'Карточка Kriksu: у каждого ребёнка карточка с лапками (файл «Kriksu-kleebised.pdf»), одна лапка — один урок. В конце урока — наклейка на лапку этого урока; во время урока хвалим «Tubli!» за каждое слово по-эстонски.',
    '',
    '1-я ЧАСТЬ (45 мин):',
    ...partLines(lesson, parts, 'part1'),
    '',
    `ПЕРЕКУС (10–15 мин): за столом говорим по-эстонски — ${lesson.run?.snack?.length ? lesson.run.snack.map(phrase).join('; ') : snack}.`,
    '',
    '2-я ЧАСТЬ (45 мин):',
    ...partLines(lesson, parts, 'part2'),
    '',
    `Домой (родителям): ${lesson.home}`,
    ...(lesson.celebration ? ['', 'Это праздничный урок: пригласить родителей, подготовить грамоты (на листе 3 «TUNNISTUS»).'] : []),
  ].join('\n');
}

function schoolPlan(program, lesson, n) {
  const sheet = SCHOOL_89[n - 1];
  const [title, , questions] = sheet.reading;
  return [
    `Курс: ${program.title} — воскресенье, ${program.minutes} минут, группа до 5 детей.`,
    `Урок ${n} из 12: ${lesson.title} (${lesson.ru}).`,
    `Цель урока: ${lesson.can}`,
    `Грамматика: ${lesson.grammar}.`,
    `Слова: ${lesson.words.join(', ')}.`,
    `Материалы: лист 1 «Loeme» (слова, текст, вопросы, «Keelekast»), лист 2 «Harjutame keelt» (${sheet.practice.length} упражнений), лист 3 «Kirjutame ja räägime» (образец, план, письмо, выступление, записка родителям).`,
    '',
    `Ход урока (${program.minutes} мин):`,
    `1. Разминка (5 мин): вопросы «Enne lugemist» на листе 1 — ${sheet.warm.join(' ')}`,
    '2. Слова (10 мин): «Tunni sõnad» — читаем слова и формы, перевод только как подсказка; «Ühenda sõna ja pilt».',
    `3. Чтение (15 мин): текст «${title}» — сначала учитель читает вслух, потом дети по цепочке; ${questions.length} вопросов к тексту, «Õige või vale?» и «Vali õige vastus».`,
    `4. Грамматика (10 мин): рамка «Keelekast» (${lesson.grammar}) — дети находят примеры в тексте; последнее задание листа 1 делаем вместе, затем первые 2–3 упражнения листа 2.`,
    `5. Письмо (10 мин): лист 3 — читаем образец «${sheet.model[0]}», заполняем план, начинаем текст по «Lauseabi». ${lesson.write[0]}`,
    '6. Мини-выступление и итог (10 мин): каждый говорит около минуты (вопросы на листе 3), остальные задают один вопрос; отмечаем «Kontrolli end». Дома: оставшиеся упражнения листа 2 и текст до конца.',
    '',
    `Домой (родителям): ${lesson.home}`,
    ...(lesson.celebration ? ['', 'Это праздничный урок: пригласить родителей, грамоты на листе 3 «TUNNISTUS».'] : []),
  ].join('\n');
}


// the speaking club 10–12 (owner 2026-11-15): one meeting = part 1 (45 min) + snack + part 2 (45 min). The steps and
// minutes are those of the plans printed on the sheets (kids/plans.js): sheet 1 is part 1, sheet 2 part 2, sheet 3
// the cards (owner 2026-11-28).
function clubPlan(program, lesson, n) {
  const parts = clubParts(program, lesson, n - 1);
  const { extra1, extra2, project } = parts;
  return [
    `Курс: ${program.title} — одна встреча = один урок, одна тема: 2 части по 45 минут с перекусом между ними, группа детей 9–12 лет, уровень A1–A2. Тот же план — на листе учителя («Õpetaja leht» рядом с листом урока; на листах детей плана нет); остальное — «если останется время».`,
    `Модуль ${lesson.module} «${lesson.moduleTitle}», встреча ${lesson.inModule} из 4 (всего ${n} из ${program.lessons.length}): ${lesson.title} (${lesson.ru}).`,
    ...(project ? ['Это встреча-проект модуля: повторение всего модуля и общий проект. Подготовить: листы А3, клей, фломастеры, ножницы; части проекта с листа 3 — по копии на ребёнка, разрезать заранее.'] : []),
    `Цель: ${lesson.can}`,
    `Речевой фокус: ${lesson.focus}.`,
    `Слова: ${lesson.words.map(([w, ru]) => `${w} (${ru})`).join(', ')}.`,
    `Слова посложнее: ${lesson.words2.map(([w, ru]) => `${w} (${ru})`).join(', ')}.`,
    'Материалы: лист 3 «Kaardid» (лист с карточками) — распечатать заранее (лучше на плотной бумаге) и разрезать по рамкам (карточки слов, «Raskemad sõnad» и «Paaristöö» A/B — 1-я часть, вопросы — обе части, ролевые и дополнительные — 2-я часть); лист 3 — 3 копии (комплект на каждую пару, игры идут во всех парах сразу); листы 1 и 2 — по одному на ребёнка; мягкий мяч, таймер, ножницы.',
    'Правило клуба: дети говорят больше учителя. Учитель говорит по-эстонски, по-русски — только короткая подсказка. Ошибки не прерываем: в конце урока повторяем 2–3 правильные фразы.',
    '',
    '1-я ЧАСТЬ (45 мин):',
    ...partLines(lesson, parts, 'part1'),
    ...(lesson.run ? [] : [extraLine(extra1)]),
    '',
    `ПЕРЕКУС (10–15 мин): говорим только по-эстонски — фразы в рамке «Söögipaus» в начале листа 2: ${[...lesson.snack].join(' ')} Учитель хвалит тех, кто попросил по-эстонски.`,
    '',
    '2-я ЧАСТЬ (45 мин):',
    ...partLines(lesson, parts, 'part2'),
    ...(lesson.run ? lesson.run.after || [] : [extraLine(extra2)]),
    '',
    'ЕСЛИ ОСТАЛОСЬ ВРЕМЯ — запасные разговорные игры (без письма):',
    '• «Seleta sõna»: ребёнок тянет карточку «Raskemad sõnad» и объясняет слово по-эстонски, не называя его; кто угадал — объясняет следующее.',
    '• «Kuum tool»: один ребёнок на стуле, группа задаёт вопросы с карточек; он отвечает полным предложением и добавляет «sest …».',
    '• «Lauseahel»: первый говорит предложение по теме, следующий повторяет его и добавляет своё через «ja» или «aga».',
    '• «20 küsimust»: ребёнок загадывает слово урока, группа угадывает вопросами «Kas see on …?», ответ только «Jah» / «Ei».',
    '',
    `Домой (родителям): ${lesson.home}`,
    ...(lesson.celebration ? ['', 'Это праздничная встреча: пригласить родителей, подготовить грамоты (на листе 2 «TUNNISTUS»), кофе/чай для родителей во время перекуса — дети угощают по-эстонски.'] : []),
  ].join('\n');
}

export const KIDS_COURSES = [
  { program: PROGRAM_56, plan: youngPlan },
  { program: PROGRAM_67, plan: youngPlan },
  { program: PROGRAM_89, plan: schoolPlan },
  { program: CLUB_11, plan: clubPlan },
];

export function kidsCurriculumRecords() {
  return KIDS_COURSES.flatMap(({ program, plan }) => program.lessons.map((lesson, index) => {
    const number = index + 1;
    const id = `${program.id}-${pad(number)}`;
    const celebration = Boolean(lesson.celebration);
    const project = !celebration && lesson.inModule === 4;
    return {
      id,
      type: 'lesson',
      title: lesson.title,
      description: plan(program, lesson, number),
      descriptionSource: 'lesson-plan-v1',
      subject: 'Eesti keel',
      level: program.level,
      levelStage: program.level,
      topic: lesson.module ? `${String(lesson.module).padStart(2, '0')}. ${lesson.moduleTitle}` : `01. ${program.title}`,
      order: number,
      curriculumId: `kids-${program.id}-v1`,
      curriculumTitle: `KeeleSepp lastele: ${program.title}`,
      roadmapLessonId: id,
      roadmapLessonNumber: number,
      // the speaking club has five modules of four meetings (lesson.module); the Sunday groups one module
      roadmapModuleId: `${program.id}-module-${String(lesson.module || 1).padStart(2, '0')}`,
      roadmapModuleNumber: lesson.module || 1,
      roadmapModuleTitle: lesson.moduleTitle || program.title,
      roadmapModuleGoal: lesson.moduleGoal || program.goal,
      roadmapKind: celebration ? 'check' : project ? 'project' : 'theme',
      roadmapTag: celebration ? 'Pidu' : project ? 'Projekt' : 'Teema',
      lessonTypeLabel: celebration ? 'Pidu' : project ? 'Projekt' : 'Teema',
      goal: lesson.can,
      languageFocus: lesson.grammar || lesson.focus || wordsOf(lesson).slice(0, 6).join(', '),
      contactMinutes: program.minutes,
      roadmapVersion: KIDS_VERSION,
      roadmapManaged: true,
    };
  }));
}
