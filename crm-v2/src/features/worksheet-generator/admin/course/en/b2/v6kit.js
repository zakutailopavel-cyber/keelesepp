// The English B2 methodology-v6 kit (docs/METHODOLOGY_V6.md §0, docs/EN_V6_PLAN.md §3): the helpers a retrofitted or new
// English B2 lesson (course enb2) is built from — the English twin of c1/v6kit.js. Every label the learner reads is
// English (EN_V6_PLAN §3: the sheet is English, the teacher's notes and key are Russian). Pure data helpers — no React,
// no registry. First used by en/b2/module01.js (the v6 pilot, 2026-12-09).
//
//   oldKit(OLD, why)   → { O(lessonId, blockId), retire(lessonId, lesson) }: the old lesson stays in OLD with every id;
//                        the v6 lesson takes the blocks it reuses (O) and retire() hides the rest in their old phase
//   coldTalk / coldWrite  the module's cold task in its first lesson (2 min of speech + 6 sentences), parallel in 5N
//   revision / draft   v6 G16: the 5-min „Revised version” and the 10-min draft of the home text in class
//   exitTalk / exitLine  v6 G14: 30–60 s of speech or one line of the product
//   selfCheck          v6 G24: three criteria 0–1–2 + one own sentence
//   mainTask           v6 G17 / G24: the main task with its type, support card and stretch line
//   withReview         v6 G18: three old words named on the vocabulary block
//   writingRubric      v5 G10: an analytic writing rubric (4 × 0–3) for the lessons; the exam scales stay in 5N
import { B, hide, tag, teach } from '../../blocks.js';
import { exitCheck, homeTask } from '../../stationBlocks.js';

export const PHASE_KEYS = ['discover', 'practice', 'transfer'];

export function oldKit(OLD, why) {
  const O = (lessonId, id) => {
    const found = PHASE_KEYS.flatMap((p) => OLD[lessonId][p] || []).find((b) => b.id === id);
    if (!found) throw new Error(`${lessonId}: no old block ${id}`);
    return found;
  };
  const retire = (lessonId, lesson) => {
    const old = OLD[lessonId];
    const used = new Set(PHASE_KEYS.flatMap((p) => (lesson[p] || []).map((b) => b.id)));
    const out = { ...old, ...lesson };
    PHASE_KEYS.forEach((p) => { out[p] = [...(lesson[p] || []), ...(old[p] || []).filter((b) => !used.has(b.id)).map((b) => hide(b, why))]; });
    return out;
  };
  return { O, retire };
}

export const withData = (b, data) => ({ ...b, data: { ...b.data, ...data } });
export const withInstruction = (b, instruction) => withData(b, { instruction });
export const withTitle = (b, title) => withData(b, { title });
// a talk done in the lesson with the teacher or a classmate as the partner (engine/inLesson.js), not a home recording
export const inLesson = (b) => ({ ...b, inLesson: true });
// the teacher's purpose line (data.purpose), not printed in the instruction (G22: EN B2 instruction ≤ 25 words)
export const purpose = (b, text) => withData(b, { purpose: String(text || '').trim() });
// G18: the vocab block brings back three old words (single words: the gate finds them in the lesson's texts)
export const withReview = (b, review) => withData(b, { title: `${b.data.title} Review: ${review.join(', ')}.`, review });
// G17 / G24: the main task with its type, support card („Abikaart”) and stretch line („Lisaväljakutse”)
export const mainTask = (b, taskType, support, stretch, tags = {}) => tag(withData(b, { taskType, support, stretch }), { main: true, level: 4, ...tags });
// a reading's or listening's questions as lines „question [key|variant]” (replaces the old ones)
export const questions = (b, rows) => withData(b, { questions: rows.join('\n') });
export const homeLines = (b, lines) => withData(b, { lines });
export const harjuta = (moduleNo) => `Harjuta → module ${moduleNo}.`;
// the teacher reads every recording aloud (no TTS, EN_V6_PLAN §3): EL1 once, every other recording twice
export const plays = (b, n = 2, lock = false) => withData(b, { plays: n, ...(lock ? { lockPlays: true } : {}) });
// G25: the product goes to a classmate, who answers
export const peerReply = (b, text) => withData(b, { peerReply: text, realAddressee: 'a classmate' });
// G25: „My English network” — what I heard / read in English this month
export const mediaLog = (b) => withData(b, { mediaLog: true });
// a home task (the voice message, the finished text) — names Harjuta for G18
export const atHome = (b) => homeTask(b);

// the module's cold task (METHODOLOGY_V6 §2 g, EN_V6_PLAN §3): 2 min of speech and 6 sentences without help in the module's
// first lesson; lesson 5N repeats both on a new topic (the parallel) and the teacher compares
export const coldTalk = (id, title, instruction, prompts, note, tags = {}) => teach(purpose(tag(inLesson(B.speaking(id, title, instruction, prompts, [120, 150])), { task: 'S18', fluency: true, ...tags }), 'Your teacher notes where your B2 path starts; at the end of the module you compare.'), note);
export const coldWrite = (id, title, instruction, note) => teach(purpose(tag(B.writing(id, title, instruction, [6, 6]), { task: 'W05', level: 3 }), 'Your writing starting point; you write a parallel at the end of the module.'), note);

// G16: the 5-min „Revised version” that opens lessons 2–4 of a module
export const revision = (id, of, what, task = 'W10') => {
  const b = B.writing(id, 'Revised version (5 minutes).', `Rewrite the three sentences your teacher marked in your ${what}. Add one line: what changed?`, [3, 4]);
  return teach(tag({ ...b, goal: 'g_use', data: { ...b.data, revisionOf: of } }, { task, level: 3 }),
    '„Revised version”, 5 минут (v6 G16): ученик переписывает три предложения, которые вы отметили в черновике или домашнем тексте прошлого урока (только отметить, не исправлять самому), и одной строкой говорит, что изменилось. Проверить сразу. Повторяющаяся ошибка — в список „My mistakes” в Harjuta. Если домашний текст не сделан, ученик правит три предложения черновика из класса.');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on ONE rubric criterion)
export const draft = (id, title, instruction, criterion, keywords, range = [6, 8], goal = 'g_use') => teach(tag(B.writing(id, `Draft in class: ${title} (10 minutes).`, instruction, range, keywords, 2, goal), { task: 'W05', level: 3 }),
  `Черновик в классе, 10 минут (v6 G16): это первый абзац домашнего текста. Обратная связь только по одному критерию — ${criterion}. Отметьте три предложения (не исправляйте): в начале следующего урока ученик их перепишет („Revised version”). В паре: сосед читает черновик и по этой строке шкалы называет одну сильную сторону и одну правку.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do, done in class
export const exitTalk = (id, instruction, prompts, note, task = 'S11') => teach(purpose(tag(exitCheck(inLesson(B.speaking(id, 'Exit: 30–60 seconds.', instruction, prompts, [30, 60]))), { task, fluency: true }), 'You show in a few seconds what you learnt today.'),
  `Exit check (v6 G14), 3–4 минуты: одно исполнение умения урока, не вопросы на формы. Слушать, не перебивать. ${note} В конце одна сильная сторона и одна правка.`);
// G14: the exit in writing — one line of the product, rewritten after feedback
export const exitLine = (id, instruction, note, task = 'W10') => teach(purpose(tag(exitCheck(B.writing(id, 'Exit: one line.', instruction, [1, 2])), { task, level: 3 }), 'One better line of your text shows what you learnt today.'),
  `Exit check (v6 G14), 3 минуты: одна строка продукта, переписанная после замечания (ваше или соседа). ${note}`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
export const selfCheck = (id, criteria, stamp, titleMore = 'Can I do it?') => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return withData(b, { title: 'Check yourself.', instruction: 'Rate each line: 0 — not yet, 1 — partly, 2 — yes. Below, copy one sentence of yours that proves it.', criteria, evidence: true, keepPlace: true });
};
// the teacher's 90-minute plan, in the teacher note of the lesson's first block
export const planNote = (p) => [
  `План учителя (≈ 60 мин в классе + ≈ 30 мин Harjuta / дом). Цель: ${p.goal}`,
  ...p.plan,
  `Короткий путь (45 мин): ${p.short}`,
  `Если останется время: ${p.extra}`,
  `Типичные ошибки: ${p.errors.join(' · ')}`,
].join('\n');

// v5 G10: the analytic writing rubric of a teaching lesson (four criteria, 0–3 each, with descriptors); the state exam's
// own scales (EW1 3 × 0–3, EW2 4 × 0–4, speaking 4 × 0–5) are used in the module check 5N only
export const EN_WRITING = [
  ['Task and reader', '3 — every point covered and developed, right tone for the reader, length within the limits; 2 — one point thin or the tone slips; 1 — points missing or wrong tone; 0 — off task'],
  ['Organisation', '3 — clear beginning, paragraphs and ending, varied linking words; 2 — clear but the same linkers again and again; 1 — a list of ideas; 0 — hard to follow'],
  ['Vocabulary', '3 — precise and varied, the lesson\'s words used naturally; 2 — enough, some repetition or a wrong word; 1 — limited and repetitive; 0 — words do not carry the message'],
  ['Grammar', '3 — the lesson\'s tenses and structures nearly always right; 2 — errors, but they do not block understanding; 1 — errors sometimes block understanding; 0 — errors block understanding'],
];
export const writingRubric = (id, title, sample) => teach(purpose({
  id, type: 'examrubric', width: 'full', span: 12, tone: 'white', goal: 'g_use',
  data: { title, instruction: 'Four criteria, 0–3 points each (12). Check your text before you hand it in.', scale: 'custom', criteria: EN_WRITING.map(([name, hint]) => ({ name, max: 3, hint })) },
}, 'Before you hand in, you see what the reader gives points for.'), sample);
