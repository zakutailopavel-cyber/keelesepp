// B2 course (B1 → B2 roadmap), module 8 „Reisimine ja kultuur” (b1b2-036…040), stage B2-.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) on the v3 station engine with the
// v4 task formats (docs/COURSE_DESIGN_STATIONS.md §7), built like modules 1–7 (b2/module01.js … module07.js): one real
// communicative outcome a lesson, ONE input, ≤ 4 / 4 / 5 blocks a sheet and ≤ 14 a lesson, a 75-min core in 4 stations.
// Methodology v6 retrofit (2026-12-01, docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) on the pattern of
// b2/module01.js … module07.js: the purpose line is the teacher's (data.purpose), instructions ≤ 25 words; 036 station 1
// = the cold task 036_d_cold, 037–039 station 1 = „Parandatud versioon” (03X_d_revise, the warm-up talks 037/038/039_d_talk
// hidden — 038's game is the teacher's oral opener); words + 3 review words (036 kokkulepe/võrdlema/ettepanek, 037
// õigus/tõend/hüvitama, 038 uurija/väitma/võrdlema, 039 praam/sõiduplaan/otsus); Harjuta = the rule box (one L1 line,
// bold only the forms the form task produces) + ONE form task in a text (036_p_plan, 037_p_complaint, 038_p_post,
// 039_p_review) + the pronunciation corner (036 pause, 037 välted, 038 õ ä ö ü, 039 stress) + the 10-min draft
// (03X_p_draft); the second form task and the register table went to the Harjuta engine (hide). Kasuta = the main task
// (036 project, 037 roleplay, 038 debate, 039 phone with the Visit Estonia link on the card) with „Abikaart” and
// „Lisaväljakutse”, the 30-s exit 03X_t_say, the self-check 0–1–2 + own sentence, the home text (finish the draft,
// „Harjuta → moodul 8”), the rubric; the planning blocks are hidden. G25: 038_t_essay peerReply, 039_t_forum mediaLog.
// Audit 2026-11-29 language fixes: „Millele … vihjab”, kütusekulu jaguneb, „reeglina” → üldjuhul / enamasti, „minu
// kogemuses” → minu kogemuse järgi, „sõnul olevat” → teenindaja väitel, „tavaliselt” → nagu ikka, Merikese arvates.
// No mp3 and no recording text changed.
// Travel and culture from the learner's own angle: his own weekend trip and budget, a cancelled flight and a late
// suitcase, customs and culture shock between him and his Estonian neighbours, a place he recommends to a guest.
//   Avasta  (4): station 1 one statement to answer at once (036: the module's cold task, 2 minutes to think + 1 minute
//                of speech), station 2 the lesson's words, one explanatory scheme and the ONE input — reading about
//                430–460 words with 3 inference questions (036 the weekend budget, 038 customs and culture shock) or
//                listening ~3.5 min with 2 voices and 10 items (037 passenger rights, 039 where to take a guest).
//   Harjuta (4): station 3 the rule (the B1 form as a one-line review, then the B2 step), two form tasks of 9–10 items
//                without a word bank (one of them a coherent text: a message to the travel group, a complaint, a
//                newcomer's blog post, a forum review) and one register task (friend → guesthouse, call → complaint,
//                angry post → calm reply, message → portal review).
//   Kasuta  (5): station 4 the plan, the product (a deal with a travel companion, the airline desk, a debate with keyword
//                cards, advice to a guest — each with hidden information), the home writing of ~140 or ~180 words with
//                the 1-min voice message, the analytic Harno B2 rubric (a borderline sample in the teacher's note) and the
//                exit „Ma oskan …” with three success criteria.
//   036 project „Nädalavahetus 200 euroga — kuhu sõidame?”      freetime   reading „Kuhu kaob nädalavahetuse raha?”   relative clause on a whole thought
//   037 infogap „Lend tühistati, kohver hilines …”             money      radio „Kui reis läheb untsu”, 2 voices     impersonal timeline of a complaint
//   038 game    „Kingad jalast ja vaikus bussis …”             neighbours reading „Kas eestlane on tõesti kinnine?”  careful generalisation (kipuvad, näivad olevat)
//   039 case    „Külaline tuleb suvel — kuhu sa ta viid?”      culture    radio „Kuhu viia külaline?”, 2 voices      time relations in a story
//   040 exam    Module control: one sheet, 45 min, READING + SPEAKING (module 5 L + W, 6 R + S, 7 L + W): an opinion
//                article (8 + 8 items), the parallel speaking task and the module product „Minu soovitus külalisele”.
// Module requirements (v5 §2): cold task 036_d_cold (2 minutes to think, 1 minute, no phrases; module 7 measured
// writing) ↔ parallel new task 040_t_cold (same conditions, new statement); a speech without phrases in every other
// station 1 (037–039); hidden-information cards 036_t_deal, 037_t_desk, 038_t_debate, 039_t_advice, 040_t_guest
// („Varjatud info:”); debate cards with 2–3 keywords an argument (038_t_debate); link task 039_t_product (a real museum or
// event on Visit Estonia or its own page); one scheme a teaching lesson (036 mind, 037 flow, 038 compare, 039 formula);
// texts are adapted learning texts without exact statistics („KeeleSepp õppetekst”, owner 2026-11-25); no story cast, no
// dictation, no „Kas teadsid?”. Module 7 (032) already had olevat + -nud, module 5 the generalisation „sageli / minu
// kogemuses” in its register tasks, module 2–3 the past tenses: each comes back here as the one-line review, the B2 step
// is new.
// Kept: lesson ids, titles, the four lesson topics and formats. Removed blocks stay in the file as hide(block, why)
// (blocks.js) — the v4 lessons of 2026-11-18 are kept below as V4 and every block not on a v5 sheet is taken from there
// with retire(): off every sheet, ids and learners' answers kept; their closed drills still feed the Harjuta practice
// engine (practice/engine/extract.js) with their old explanations (OLD_WHY, the v4 EXPLAIN map).
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, extension, homeTask, station } from '../stationBlocks.js';

// a talk with the teacher as the partner, done in the lesson (engine/inLesson.js), not a home recording
const inLesson = (block) => ({ ...block, inLesson: true });
// the lesson's grammar as the small subtitle under the title on every sheet
const grammar = (text) => ({
  discover: { label: '1 Avasta', slot: 1, subtitle: text },
  practice: { label: '2 Harjuta', slot: 2, subtitle: text },
  transfer: { label: '3 Kasuta', slot: 3, subtitle: text },
});
// the home task card at the end of every v4 lesson (hidden in v5: the home task is the writing on the sheet)
const homework = (id, items) => B.phrasebank(id, [['Kodutöö', items]]);
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 8. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// the home voice message of v5 (§3): one line at the end of the home writing (a learner who cannot record says it in class)
const VOICE_HOME = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';

// why a block left the sheet (v5 §4)
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_DRILL = 'closed drill / exit gaps → Harjuta (v5 §4: drills off the lesson sheet)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home task is the writing on the sheet with its 1-min voice message (v5 §3)';
const CUT_HOOK = 'v5: station 1 is one statement the learner answers at once (5 min); the hook text and the talk merged';
const CUT_TALK = 'v5: a 2.5–3.5-min talk with phrases in station 1 (audit 2026-11-25: B2 talks 1 min); the cold task 036_d_cold takes its place';
const CUT_STATS = 'exact statistics or prices (owner 2026-11-25: adapted texts, no exact numbers) and a second input';
const CUT_TIP = '„Kas teadsid?” (v5 §4: cut unless the task uses it)';
const CUT_SHORT = 'a short voice message below B2 as the input (audit 2026-11-25): replaced by the lesson\'s one input';
const CUT_OLDTASK = 'v4 task replaced by the v5 task of the same station (new id, other block type)';
const CUT_CONTROL = 'control is one sheet ≤ 10 blocks, reading + speaking (v5 §5)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 037–039 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds one form task, the pronunciation corner and the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';
const CUT_V6_PARA = 'v6 G20 + audit 2026-11-29: a table is not scored as 8 closed items and its statements followed the paragraph order (A…G); the same statements in a mixed order are the gaps block 040_d_parab';
const CUT_V6_MC = 'audit 2026-11-29: distractors were answerable without the text („Eestlased ei puhka kunagi”, „Kihnu ei ole Eesti kaardil”) and the key stood first; 040_d_mcb has text-based distractors and a mixed key position (new id: scored items changed)';
const CUT_V6_RUBRIC = 'v6 G20 + audit 2026-11-29: four parts × 0–3 without level descriptors; six descriptor rows × 0–2 = 12 are 040_t_rubricb (new id, so a scored sheet keeps its old rows)';
const CUT_V6_GUEST = 'audit 2026-11-29: speaking 2 marked Harno S2 was a role play with the examiner; Harno S2 is a discussion with keyword cards — 040_t_debate (module topic, new cards; the guest advice stays in lesson 039)';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 1–7, 17 and 18)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (käänded, sõnajärg sidendi järel, kuigi-lause, tingiv kõneviis, olev ja saav kääne) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
// short: the one-line descriptors (the same four criteria), where the full ones would leave the self-check alone on a page
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample, short = false) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno B2): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Sama juhendiga kontrollid oma teksti enne saatmist.', criteria: B2_WRITING.map(([name, hint], i) => ({ name, max: 3, hint: short ? B2_WRITING_SHORT[i] : hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// a home text is written at home: fewer lines on the sheet, so the sheet ends on a full page
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// a kept block with a changed field (instruction, title, questions …)
const patch = (b, data) => ({ ...b, data: { ...b.data, ...data } });
// an exam part header carries the goal of its part: b2/lessonGoals.test.js asks every non-text block of a B2 sheet for one
// of the lesson's goals, and the header has none of its own (B.examPart: goal '')
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

// ---- v6 helpers (the same mechanisms as b2/module01.js … module07.js and b2/module11.js … b2/module16.js) -----------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 037–039 (replaces the warm-up statement, not an extra block)
const revision = (id, of, instruction) => {
  const b = B.writing(id, 'Parandatud versioon.', instruction, [3, 4]);
  return teach(tag({ ...b, data: { ...b.data, revisionOf: of } }, { task: 'W10' }),
    '„Parandatud versioon” (5 minutit, v6): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodutekstis märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe: kas viga on parandatud? Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui õppija kodutööd ei teinud, parandab ta tunni mustandi kolm lauset. Seejärel üks küsimus tunni teemal (vt õpetaja lehe avaküsimust).');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on one rubric criterion)
const draft = (id, title, instruction, criterion, keywords = [], range = [8, 12]) => teach(tag(B.writing(id, `Mustand tunnis: ${title} (10 minutit).`, instruction, range, keywords, keywords.length ? 2 : 0), { task: 'W11', level: 3 }),
  `Mustand tunnis, 10 minutit (v6): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — ${criterion}. Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris: kaaslane loeb ja ütleb hindamisjuhendi selle rea järgi üht head ja üht parandust. Kui aega jääb vähe, piisab kolmest lausest.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do (the main task's skill), done in class
const exitTalk = (id, instruction, questions, note, task = 'S11', fluency = true) => teach(purpose(tag(exitCheck(inLesson(B.speaking(id, 'Väljumine: 30 sekundit.', instruction, questions, [30, 60]))), { task, fluency }), 'Näitad 30 sekundiga õpetajale, mida sa tunnis õppisid.'),
  `Väljumiskontroll (v6 G14), 3 minutit: üks sooritus tunni oskusest, mitte vormiküsimused. Kuula, ära sega vahele. ${note} Lõpus üks tugevus ja üks parandus.`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
const selfCheck = (id, criteria, stamp, titleMore) => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0 — veel mitte, 1 — osaliselt, 2 — jah. Kirjuta alla üks oma lause, mis seda tõendab.', criteria, evidence: true } };
};
// the pronunciation corner („Hääldusnurk”, ≈ 5 min, one focus: välted, vokaalid, rõhk, intonatsioon)
const voiceCorner = (id, title, instruction, lines, focus, note) => {
  const b = B.speaking(id, `Hääldusnurk: ${title}`, instruction, lines, [60, 90], '', 'g_notice');
  return teach(purpose(tag({ ...b, data: { ...b.data, pronunciation: focus } }, { task: 'G01' }), 'Sinu eesti keel kõlab selgemalt ja kuulaja saab sinust kohe aru.'), note);
};
// G25: the module's peer exchange (a classmate reads the product and answers) and media log („Minu eesti keele võrgustik”)
const peerReply = (b) => ({ ...b, data: { ...b.data, peerReply: 'Kursusekaaslane loeb teksti ja vastab: kaks tähte (mis oli hea), üks soov ja üks vastuargument.', realAddressee: 'kursusekaaslane' } });
const mediaLog = (b) => ({ ...b, data: { ...b.data, mediaLog: true } });
// av-know: a learning recording names its source (the transcript and its mp3 stay unchanged)
const withSource = (b, source) => ({ ...b, data: { ...b.data, source } });
// the self-check stays directly under the tasks it rates (courseSheet.js lessonOrder)
const keepPlace = (b) => ({ ...b, data: { ...b.data, keepPlace: true } });
// two blocks side by side on one row (the sheet's page balance)
const half = (b) => ({ ...b, width: 'half', span: 6 });
// a choice question with the key at a given place (B.choice puts it first; audit 2026-11-29: the key's place gave it away)
const keyAt = (b, places) => ({ ...b, data: { ...b.data, questions: b.data.questions.map((q, i) => {
  const opts = q.options.split('\n');
  const [right, ...wrong] = opts;
  const at = places[i] ?? 0;
  return { ...q, options: [...wrong.slice(0, at), right, ...wrong.slice(at)].join('\n') };
}) } });
// the home text with the 1-min voice message (v5 §3, v4Tasks.test.js) and the Harjuta link (v6 G18)
const HOME_REC = 'Salvesta 1-minutiline häälsõnum.';
const HARJUTA = 'Harjuta → moodul 8.';

export const MODULE = { id: 'b1b2-module-08', course: 'b2', title: 'Reisimine ja kultuur', level: 'B2-', design: 'v3-stations', template: 'v4' };

// the v4 lessons of 2026-11-18 (B1+ „task-based”): the source of every block that is not on a v5 sheet
const V4 = {
  'b1b2-036': {
    title: 'Nädalavahetus 200 euroga — kuhu sõidame?',
    phases: grammar('Keel: kus-, kuhu-, mille- ja kelle-lause — koht, kus …; linn, kuhu …; telk, mille …; sõber, kelle juures …'),
    format: 'project',
    topic: 'freetime',
    canDo: 'Ma võrdlen reisivariante (transport, majutus, programm, hind), lepin kaaslasega kompromissi abil kokku nädalavahetuse plaani ja kirjeldan kohti kõrvallausega (koht, kus …; linn, kuhu …; telk, mille …).',
    teacherPage: {
      goal: 'Ученик планирует выходные на 200 € на двоих, сравнивает три варианта, договаривается о компромиссе и описывает места придаточными (kus, kuhu, mille).',
      core: [1, 3, 4], alt: 2,
      short: 'План Б (устал или слабый): крючок и 1 вопрос; станция 2 — только 3 вопроса к тексту (1, 3, 5), остальной текст дома; станция 3 — правило и 4 строки; станция 4 — карточки и договорённость без смены условий, план в 3 строки.',
      hook: '«У тебя свободные выходные и 200 евро на двоих. Куда поедешь: по Эстонии, за границу или останешься дома? Одна фраза — сразу.» Ответьте сами первым («Ma sõidaksin …, sest …»), потом ученик. Первые 5 минут не исправлять.',
      plan: [
        '0–3: крючок — 200 евро и выходные, ученик отвечает сразу',
        '3–15: станция 1 — разговор: моя последняя поездка и как я её планировал',
        '15–30: станция 2 — слова (2 мин), прогноз «Сколько стоит место для палатки в лесу RMK?», текст темы, 6 вопросов людей',
        '30–42: станция 3 — заметить в тексте kus / mille / mida → правило → заметки друга: 7 предложений в одно',
        '42–57: станция 4 — три варианта поездки, разговор с партнёром (у него другой бюджет и желания), общий план',
        '57–69: «Kui aega jääb» — план Б: в пятницу вечером объявили шторм',
        '69–76: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '76–83: домашнее задание: письмо попутчику, запись 1 минуты, слова',
        '83–90: запас',
      ],
      sources: 'Текст станции 2: Visit Estonia (RMK содержит сотни бесплатных мест для костра и палатки); RMK, условия бронирования лесных домиков 2025 (плата за ключ, бронь заранее); praamid.ee, билеты 2026 г. на линии Virtsu–Kuivastu (взрослый 4,30 €, легковая машина 12 €, переправа около получаса; машина без брони — в общую очередь); Tervisekassa (Европейская карта медицинского страхования бесплатна, для взрослого действует 3 года, не заменяет страховку путешественника). Цены в трёх карточках станции 4 — примерные (2026), на листе это сказано; перед настоящей поездкой проверять.',
      groups: 'Станция 1 — в парах. Текст и вопросы — каждый сам, сверка в паре. Станция 4: пары с разными карточками партнёра (у одного «мало денег», у другого «хочу в город»), потом смена. В 1:1 партнёр — вы.',
      errors: [
        '«linn, kus me sõidame» → «linn, kuhu me sõidame» (sõitma kuhu? — kuhu; olema kus? — kus).',
        '«telk, mis ma laenasin» → «telk, mille ma laenasin» (laenama mida? — täissihitis: mille).',
        '«sõber, kes juures ööbime» → «sõber, kelle juures ööbime» (kelle juures — omastav).',
        'Koma kõrvallause ees: «Me ööbime külalistemajas, kus …» — по-русски тоже запятая, но ученики её забывают.',
      ],
      notes: [
        'Формат — мини-проект: в конце урока у ученика есть свой план выходных (куда, на чём, где ночуем, сколько всё стоит, наш компромисс). Ученику без денег на поездку: «поездка в соседний город на день» или «если бы у тебя было 200 евро»; пенсионеру — поездка с внуками; маме в декрете — с ребёнком и коляской; студенту — с другом, дешевле всего.',
        'Цены не превращать в урок математики: важно, чтобы ученик сказал, на что уходят деньги и где можно сэкономить. Числа из текста (4,30 €, 12 €) — реальные билеты 2026 года; если ученик спросит, что сейчас, ответ: «Kontrolli praamid.ee lehelt».',
        'Обратная связь, 2–3 цели: местоимение в придаточном по вопросу (kus? kuhu? mille? kelle juures?); компромисс («Ma olen nõus …, kui …»); запятая перед придаточным.',
      ],
    },
    discover: [
      station(B.text('036_d_hook', 'Sinu nädalavahetus', 'Sul on vaba nädalavahetus ja 200 eurot kahe inimese peale. Kuhu sa sõidad: Eestis ringi, välismaale või jääd hoopis koju? Ütle kohe üks lause ja üks põhjus.'), 1, 15),
      inLesson(teach(tag(purpose(B.speaking('036_d_talk', 'Minu viimane reis.', 'Vasta igale küsimusele ja too näide oma elust.', [
        'Kuhu sa viimati reisisid ja kellega? Kes reisi planeeris?',
        'Mille peale kulub sinu reisil kõige rohkem raha: sõidule, ööbimisele, söögile või piletitele?',
        'Kas sa reisid pigem plaaniga või ilma? Kas oled midagi hiljem kahetsenud?',
      ], [150, 210], ['Me sõitsime …', 'Kõige rohkem maksis …', 'Ma eelistan …, sest …']), 'Sinu enda reis annab tunni projektile esimese näite.'), { task: 'S01', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt oma viimasest reisist. Ära paranda; lõpus ütle üks sõna, mida õpilane vajas ja ei teadnud. Kui õpilane ei reisi: „Kuhu sa sõidaksid, kui saaksid valida? Kus sa lapsena suvel käisid?”')),
      station(tag(B.vocab('036_d_vocab', 'Enne lugemist: sõnad.', ['eelarve — бюджет', 'majutus — проживание', 'ööbima — ночевать', 'broneerima — бронировать', 'praam — паром', 'telkimiskoht — место для палатки', 'sihtkoht — пункт назначения', 'varu — запас', 'kompromiss — компромисс', 'tasuta — бесплатно']), { topic: ['eelarve', 'majutus', 'telkimiskoht'] }), 2, 15),
      B.topicOpener('036_d_open', 'Moodul 8. Reis algab plaanist', [
        'Hea reis ei alga piletist, vaid neljast küsimusest: kuhu sõita, millega, kus ööbida ja kui palju kõik kokku maksab. Eelarvesse kuuluvad sõit, majutus, söök ja piletid, näiteks muuseumi või kontserdi omad. Kogenud reisijad jätavad eelarvest umbes 10 protsenti varuks, sest midagi läheb alati teisiti: buss hilineb, ilm muutub või tuleb osta vihmakeep, mis jäi koju. Kui reisib pere, tasub kõik kulud enne sõitu tabelisse kirja panna ja kokku leppida, kes mille eest maksab.',
        'Eesti on väike maa ja peaaegu iga koht on bussi- või autosõidu kaugusel. Bussipileti saab sageli odavamalt, kui ostad selle mõni nädal ette. Suurematele saartele sõidab praam. Virtsust Kuivastusse, kust algab Saaremaa tee, kestab praamisõit umbes pool tundi; 2026. aasta piletitel maksis täiskasvanu pilet 4,30 ja sõiduauto pilet 12 eurot. Suvel tasub sõit praamid.ee kaudu ette broneerida, sest ilma broneeringuta auto jääb üldisesse järjekorda ja ootamine võib võtta tunde.',
        'Ööbida saab hotellis, külalistemajas, puhkemajas või telgis. Riigimetsa Majandamise Keskus ehk RMK haldab sadu lõkke- ja telkimiskohti, mida saab kasutada tasuta. Metsamaja kasutamise eest tuleb maksta ja see tuleb ette broneerida. Telgiga reisija valib koha, kus lõkke tegemine on lubatud, ja viib prügi endaga kaasa. Odavaim öö on sageli see, mille eest ei maksa keegi, aga selleks on vaja telki, magamiskotti ja natuke õnne ilmaga. Pere puhul arvestab enamik inimesi siiski majutusega, kus on soe tuba ja hommikusöök.',
        'Ka välismaa ei ole kaugel: Riia ja Helsingi on bussi või laevaga mõne tunni kaugusel. Euroopa Liidus saab reisida ka ID-kaardiga. Laeva või bussiga reisides tasub vaadata, kui palju pagasit võib tasuta kaasa võtta. Enne sõitu tasub tellida Tervisekassast Euroopa ravikindlustuskaart, mis on tasuta ja kehtib täiskasvanul kolm aastat. Kaart aitab haiglas või arsti juures, aga reisikindlustust see ei asenda: kui lend jääb ära või kohver kaob, kaart ei aita.',
        'Selles moodulis planeerid oma reisi ja lepid kaaslasega kokku, lahendad reisil tekkinud mure, räägid kommetest, mis sind Eestis või välismaal üllatasid, ja soovitad külalisele kohta, mida tasub Eestis näha.',
      ], 'Visit Estonia, „Telkimine Eestis”; RMK loodus- ja metsamajade broneerimistingimused (2025); praamid.ee, Virtsu–Kuivastu piletid (2026); Tervisekassa, „Euroopa ravikindlustuskaart”', [
        'Kuidas planeeriti reise sinu lapsepõlves seal, kus sa üles kasvasid? Mis on Eestis teisiti?',
        'Kas sa oled ööbinud telgis või metsamajas? Kuidas see läks?',
        'Mis on sinu arvates reisil kõige mõistlikum kokkuhoiu koht ja kus ei tasu kokku hoida?',
      ]),
      tag(purpose(B.table('036_d_read', 'Mida ütleb tekst?', 'Vasta igale küsimusele 1–3 sõnaga, nagu tekst ütleb.', 'Küsimus, Vastus', [
        'Sõbranna: „Kui palju eelarvest tasub jätta varuks?” | [10 protsenti/umbes 10 protsenti/10 %/10%/kümme protsenti]',
        'Naaber: „Kui kaua kestab praamisõit Virtsust Kuivastusse?” | [umbes pool tundi/pool tundi/30 minutit]',
        'Kolleeg: „Mis juhtub suvel, kui sõidan autoga praamile ilma broneeringuta?” | [jääd järjekorda/jääb üldisesse järjekorda/üldisesse järjekorda/ootad järjekorras/järjekorda]',
        'Poeg: „Kas RMK telkimiskoha eest peab maksma?” | [ei/ei pea/ei, see on tasuta/tasuta]',
        'Ema: „Mida pead metsamajaga enne sõitu tegema?” | [ette broneerima/broneerima/broneerida/ette broneerida/maksma]',
        'Vend: „Kas ravikindlustuskaart aitab, kui mu kohver kaob?” | [ei/ei aita/ei, ei aita]',
        'Isa: „Mille peaksin enne välisreisi Tervisekassast tellima?” | [Euroopa ravikindlustuskaardi/ravikindlustuskaardi/ravikindlustuskaart/Euroopa ravikindlustuskaart]',
        'Õde: „Mis dokumendiga saab Euroopa Liidus reisida, kui passi ei ole?” | [ID-kaardiga/ID-kaart/ID-kaardiga saab/isikutunnistusega]',
      ], 'g_read'), 'Sinu sõbrad ja pere küsivad reisi kohta; nüüd vastad faktiga.'), { task: 'R15', harno: 'R2b' }),
    ],
    practice: [
      station(B.notice('036_p_notice', 'Märka: koht, kus …; telk, mille …', [
        'Tekstist: Virtsust Kuivastusse, **kust** algab Saaremaa tee · sadu telkimiskohti, **mida** saab kasutada tasuta · öö, **mille** eest ei maksa keegi · vihmakeep, **mis** jäi koju',
        'Kõrvallause täpsustab nimisõna. Küsi kõrvallause seest: **Kus** on soe tuba? → majutus, **kus** on soe tuba. **Kuhu** buss läheb? → linn, **kuhu** buss läheb. **Kust** tee algab? → sadam, **kust** tee algab.',
        '**Mis** ja **kes** käänduvad nagu nimisõna lauses: telk, **mille** naaber laenas (laenas mille? — täissihitis) · koht, **mida** saab kasutada (osastav) · praam, **millega** sõidame · sõber, **kelle juures** ööbime · inimesed, **kellel** on auto',
        'Kõrvallause ette käib **koma**. Kõrvallause tuleb kohe nimisõna järele: Külalistemaja, **kus** me ööbisime, oli mere ääres.',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.transformation('036_p_notes', 'Sõbra reisimärkmed.', 'Sõber kirjutas reisiplaani lühikeste lausetena. Tee igast kahest lausest üks selge lause pere vestlusesse. Kõrvallause algab antud sõna järel.', [
        ['Me ööbime külalistemajas. Seal on hommikusöök hinnas.', 'külalistemajas, …', 'Me ööbime külalistemajas, kus on hommikusöök hinnas.|Me ööbime külalistemajas, kus hommikusöök on hinnas.'],
        ['Laupäeval sõidame Kuressaarde. Sinna läheb buss kell kaheksa.', 'Kuressaarde, …', 'Laupäeval sõidame Kuressaarde, kuhu läheb buss kell kaheksa.|Laupäeval sõidame Kuressaarde, kuhu buss läheb kell kaheksa.'],
        ['Võtame kaasa telgi. Selle laenas mulle naaber.', 'telgi, …', 'Võtame kaasa telgi, mille laenas mulle naaber.|Võtame kaasa telgi, mille naaber mulle laenas.|Võtame kaasa telgi, mille mulle naaber laenas.'],
        ['Mul on Tartus sõber. Tema juures saame tasuta ööbida.', 'sõber, …', 'Mul on Tartus sõber, kelle juures saame tasuta ööbida.|Mul on Tartus sõber, kelle juures me saame tasuta ööbida.|Mul on sõber Tartus, kelle juures saame tasuta ööbida.'],
        ['Tagasi tuleme praamiga. Selle piletid tuleb ette osta.', 'praamiga, …', 'Tagasi tuleme praamiga, mille piletid tuleb ette osta.|Tagasi tuleme praamiga, mille pileti peab ette ostma.'],
        ['Kaasa tuleb ka minu õde. Temaga on reisil alati lõbus.', 'õde, …', 'Kaasa tuleb ka minu õde, kellega on reisil alati lõbus.'],
        ['Pärnus on rand. Sealt on vanalinna kümme minutit jalgsi.', 'rand, …', 'Pärnus on rand, kust on vanalinna kümme minutit jalgsi.|Pärnus on rand, kust on kümme minutit jalgsi vanalinna.'],
      ], 'full', 'g_notice'), 'Pere loeb ühte selget sõnumit, mitte neliteist lühikest lauset.'), { task: 'G05' }),
      'Pärast iga rida küsi: „Mis küsimus siin on?” (Kus? Kuhu? Kust? Mille? Kellega? Kelle juures?). Nii tuleb sõna õpilaselt, mitte sinult. Rida 3: laenama mida? — täissihitis (mille), mitte „mis”.'),
    ],
    transfer: [
      station(tag(purpose(B.profiles('036_t_cards', 'Kolm varianti, 200 eurot.', 'Loe kaarte ja arvuta, kas variant mahub teie eelarvesse: 200 eurot kahe inimese peale. Hinnad on näidishinnad (2026).', [
        ['Saaremaa bussiga', ['Buss Tallinn–Kuressaare koos praamiga: umbes 25 € inimese kohta ühes suunas.', 'Külalistemaja Kuressaares, hommikusöök hinnas: umbes 70 € öö kahele.', 'Piiskopilinnus ja rand jalgsi kaugusel.', 'Miinus: kaks pikka sõidupäeva.'], []],
        ['Lõuna-Eesti autoga', ['Kütus kahe peale kokku: umbes 50 €.', 'RMK telkimiskoht järve ääres: tasuta, telk on olemas.', 'Matkarajad ja Eesti Rahva Muuseum Tartus.', 'Miinus: öö võib olla külm, lähim pood on kaheksa kilomeetri kaugusel.'], []],
        ['Riia bussiga', ['Buss Tallinn–Riia: 25–35 € inimese kohta ühes suunas.', 'Hostel vanalinnas: umbes 50 € öö kahele.', 'Vanalinn ja turg jalgsi, muuseumid 5–10 €.', 'Miinus: neli ja pool tundi bussis ühe otsa peale.'], []],
      ], '3'), 'Kaardid annavad sinu plaanile päris arvud, mitte ainult soovid.'), { task: 'R11' }), 4, 15, { final: 'negotiate' }),
      tag(purpose(B.table('036_t_budget', 'Kas mahub eelarvesse?', 'Arvuta kaartide järgi kahe inimese kulud: sõit mõlemas suunas ja üks öö.', 'Küsimus, Summa kahele (€)', [
        'Saaremaa bussiga: sõit ja majutus kokku | [170/170 €/170 eurot/umbes 170]',
        'Mitu eurot jääb Saaremaa variandi puhul söögiks ja piletiteks? | [30/30 €/30 eurot]',
        'Lõuna-Eesti autoga: kütus ja öö kokku | [50/50 €/50 eurot]',
        'Riia bussiga: kõige odavamate piletitega kokku | [150/150 €/150 eurot]',
        'Riia bussiga: kõige kallimate piletitega kokku | [190/190 €/190 eurot]',
      ], 'g_read'), 'Arvud näitavad sulle, milline variant jätab raha ka söögiks ja üllatusteks.'), { task: 'R08' }),
      teach(tag(purpose(B.rolecards('036_t_deal', 'Leppige kokku.', 'Räägi oma reisikaaslasega ja leppige kokku üks plaan: kuhu, millega, kus ööbite ja kui palju see maksab.',
        'Olukord: sina ja sinu reisikaaslane (sõber, abikaasa, laps või õde) planeerite nädalavahetust. Raha on kahe peale 200 eurot.\nSinu eesmärk: üks plaan, millega te mõlemad olete nõus, ja vähemalt üks kompromiss.\nPiirang: reisikaaslane tahab midagi muud kui sina.',
        'Reisikaaslase kaart on õpetajal: tema soovid, tema raha ja üks uudis.',
        ['Ma pakun, et sõidame …, kus …', 'Kõige rohkem maksab …, mille …', 'Ma olen nõus …, kui sina …', 'Kompromiss oleks …'], ['Aga mina tahaksin …', 'See on liiga kallis, sest …', 'Kas me ei võiks …?']), 'Tulemus: teie ühine plaan (sihtkoht, sõiduk, ööbimine, summa) ja kompromiss; selle järgi kirjutad kodus kirja.'), { task: 'S03', main: true, level: 4 }),
      'Õpetaja kaart (reisikaaslane; kui õpilasel on pere, võib see olla tema enda pereliige). Ütle ainult seda, mida küsitakse. Varjatud info: sul on tegelikult ainult 80 eurot; sa ei taha telgis magada („selg valutab”); sa tahaksid näha mõnda muuseumi. Uudis keset vestlust: „Laupäeva õhtul on mu õe sünnipäev, pean kell kuus kodus olema!” Õnnestunud, kui õpilane võrdleb vähemalt kahte varianti hinnaga, pakub kompromissi („Ma olen nõus …, kui …”), kasutab vähemalt kolm kõrvallauset (kus, kuhu, mille …) ja te lepite kokku plaani, mis mahub 200 euro sisse. Lõpuks ütleb õpilane plaani 30 sekundiga: sihtkoht, sõiduk, ööbimine, summa ja kompromiss.'),
      extension(teach(tag(purpose(B.rolecards('036_t_more', 'Plaan B: tuleb torm', 'Reede õhtul tuli ilmateade: laupäeval on tugev tuul ja praamid ei pruugi sõita. Lepi viie minutiga kokku uus plaan.',
        'Olukord: teie plaan on valmis, aga reede õhtul lubatakse tormi.\nSinu eesmärk: uus sihtkoht või uus kuupäev, mis maksab sama palju või vähem, ja teade majutusele.\nPiirang: aega on viis minutit, siis sulgeb külalistemaja vastuvõtu.',
        'Õpetaja kaart: reisikaaslane, kes on väga närvis, ja külalistemaja tingimused.',
        ['Kui praam ei sõida, siis …', 'Meil on varuks …', 'Kas broneeringu saab tühistada …?'], ['Mis saab meie rahast?', 'Ma ei taha kodus istuda!', 'Tasuta tühistamine kehtib …']), 'Plaan B näitab, kas sinu plaan peab vastu ka siis, kui midagi muutub.'), { task: 'S05', level: 4 }),
      'Kui aega jääb (12 min). Sina oled kõigepealt närvis reisikaaslane („Kõik on rikutud!”), siis külalistemaja perenaine telefonis. Külalistemaja tingimus: tasuta tühistamine kuni 24 tundi enne saabumist, hiljem 50 % hinnast. Õnnestunud, kui õpilane pakub uue sihtkoha või uue kuupäeva, ütleb, mis saab rahast, ja tühistab või muudab broneeringu viisakalt.'), 12),
      tag(exitCheck(purpose(B.gaps('036_t_exit', 'Kontrolli end: kolm kõrvallauset.', 'Kirjuta lünka sobiv sõna: kus, kuhu, kust, mille, kellega, kelle juures …', [
        'Tartu on linn, [kuhu] ma tahan sel suvel kindlasti sõita.',
        'See on sõber, [kellega] ma käisin eelmisel aastal Riias.',
        'Vali majutus, [mille] hind on alla saja euro.',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas kõrvallause sõna on õiges käändes.')), {}),
      purpose(B.selfcheck('036_t_self', ['Ma räägin oma reisist ja sellest, kuidas ma reisi planeerin.', 'Ma leian tekstist reisi planeerimise faktid: praam, telkimiskoht, metsamaja, ravikindlustuskaart.', 'Ma kirjeldan kohti kõrvallausega: koht, kus …; linn, kuhu …; telk, mille …', 'Ma lepin reisikaaslasega kokku plaani ja pakun kompromissi.'], 'Plaan valmis', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.letter('036_t_letter', 'Kodus: kiri reisikaaslasele.', 'Kirjuta kodus 140–160 sõna: kuhu te sõidate, millega, kus ööbite, kui palju see maksab ja mis on teie kompromiss. Põhjenda vähemalt kolme otsust ja kasuta vähemalt kolme kõrvallauset (kus, kuhu, mille, kellega …).', 'Tere!', 'Kohtumiseni!\n(sinu nimi)', [140, 160]), 'Reisikaaslane loeb kirja ja teab täpselt, mida kaasa võtta ja kui palju raha vaja on.')), { task: 'W03', level: 3 }),
      tag(homeTask(purpose(B.speaking('036_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: minu parim nädalavahetus Eestis või naabermaal — kuhu ja miks.', [
        'Mis koht see on ja mis seal on?',
        'Kellega sa sinna sõidaksid ja kui palju see maksaks?',
      ], [60, 120]), 'Õpetaja kuulab sinu plaani ja ütleb, kas kõrvallaused on õiged.')), { task: 'S15' }),
      homework('036_t_homework', ['1. Kiri reisikaaslasele, 140–160 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-037': {
    title: 'Lend tühistati, kohver hilines — mis sulle kuulub?',
    phases: grammar('Keel: kaudne kõneviis minevikus — lend olevat tühistatud, kohver olevat jäänud · viisakas nõue: Palun hüvitage …, Kas oleks võimalik …?'),
    format: 'infogap',
    topic: 'money',
    canDo: 'Ma räägin lennufirma teenindajaga ja nõuan viisakalt hüvitist, saan kuuldust aru, mis reisil juhtus, loen, mis mulle Euroopa Liidu reeglite järgi kuulub, edastan teenindaja sõnu kaudse kõneviisiga (lend olevat tühistatud) ja kirjutan kaebuse.',
    teacherPage: {
      goal: 'Ученик узнаёт права пассажира (отмена, задержка, багаж), передаёт слова сотрудника формой olevat + -tud / -nud и у стойки авиакомпании добивается положенного.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; станция 3 — правило и 4 пропуска письма; станция 4 — карточки прав и разговор у стойки без второго препятствия. Голосовое (станция 2) — один раз, 3 пропуска.',
      hook: '«На табло у твоего рейса слово „Tühistatud“ (отменён). Что ты делаешь в первые пять минут: идёшь к стойке, звонишь, сам ищешь новый рейс или пишешь другу? Выбери и скажи почему.» Ответьте сами, потом ученик.',
      plan: [
        '0–3: крючок — рейс отменён, ученик выбирает сразу',
        '3–10: станция 1 — разговор: моя самая неудачная поездка',
        '10–25: станция 2 — слова (2 мин), прогноз «Положены ли подруге деньги?», голосовое дважды, 6 пропусков',
        '25–37: станция 3 — заметить «olevat tühistatud» в голосовом → правило → жалоба подруги: 8 пропусков с выбором (R3)',
        '37–52: станция 4 — 4 карточки прав пассажира, разговор у стойки (у учителя скрытая причина и ваучер), план своей жалобы',
        '52–64: «Kui aega jääb» — квартира в Риге не как на фото: звонок хозяину',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: жалоба авиакомпании, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Карточки: Регламент ЕС 261/2004 — europa.eu «Lennureisijate õigused» (компенсация 250 / 400 / 600 € по расстоянию: до 1500 км, 1500–3500 км, дальше; при отмене менее чем за 14 дней и при опоздании на 3 часа и больше; при чрезвычайных обстоятельствах компенсации нет, но еда и гостиница остаются; багаж: повреждение — письменно в течение 7 дней, задержка — 21 дня, ответственность до ≈ 1300 €); TTJA «Lennureisija õigused» (2025, споры — комиссия по потребительским спорам); ERR 13.06.2026 и Европарламент 07.07.2026: реформа сохраняет порог 3 часа и суммы 250–600 €, новые правила — со второй половины 2027 г.; Европейский потребительский центр в Эстонии помогает бесплатно при трансграничных жалобах, сначала нужна письменная жалоба продавцу (europa.eu, ECC-Net). Таллин–Берлин ≈ 1040 км → 250 €. Наталья, её рейс и квартира в Риге — учебные.',
      groups: 'Станция 1 — в парах. Голосовое — каждый сам, сверка в паре. Станция 4 (инфопробел): у одного карточка пассажира, у другого — карточка сотрудника (ваша); потом смена с другой ситуацией (багаж). В 1:1 сотрудник — вы.',
      errors: [
        '«lend olevat tühistanud» → «lend olevat tühistatud» (lendu tühistati — кто-то отменил: -tud; olevat hilinenud — сам: -nud).',
        '«Teenindaja ütles, et lend olevat tühistatud» — можно; но факт, который ты сам видел, — без -vat: «Tablool oli kirjas …».',
        '«Ma tahan raha!» → «Palun hüvitage mulle …» / «Kas oleks võimalik …?» (вежливое требование).',
        '«hüvitis 250 eurot eest» → «hüvitis 250 eurot» / «250 euro suurune hüvitis».',
      ],
      notes: [
        'Формат — информационный пробел: у ученика — его ситуация и права (карточки), у вас — то, чего он не знает: настоящая причина отмены (нехватка экипажа — не чрезвычайное обстоятельство) и предложение ваучера на 100 € вместо 250 € денег. Ученику, который не летает: та же ситуация с автобусом в Ригу или с бронированием жилья (расширение). Пенсионеру — поездка к родственникам; маме — с ребёнком (еда и гостиница особенно важны).',
        'Не обещайте ученику денег: в каждом случае решает компания, потом TTJA или потребительский центр. Учим порядок: сначала письменно компании, хранить чеки, сроки 7 / 21 день.',
        'Обратная связь, 2–3 цели: olevat + -tud / -nud; вежливое требование; точные факты (дата, сумма, номер брони). Поезд и права пассажира поезда были в модуле 4 — здесь самолёт и багаж.',
      ],
    },
    discover: [
      station(B.text('037_d_hook', 'Tablool on sõna „Tühistatud”', 'Lennujaamas on tablool sinu lennu juures sõna „Tühistatud”. Mida teed esimese viie minuti jooksul: lähed lennufirma letti, helistad, otsid uue lennu või kirjutad sõbrale? Vali üks ja ütle kohe, miks.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('037_d_talk', 'Minu reisimure.', 'Vasta ja too näide oma elust.', [
        'Mis on sinu reisil kõige halvemini läinud: hilinemine, kadunud asi, halb majutus või midagi muud?',
        'Kellelt sa abi küsisid ja kas see aitas?',
        'Mida sa teeksid täna teisiti, kui sama asi juhtuks homme?',
        'Mis sa arvad, kas reisijad teavad oma õigusi?',
      ], [150, 210], ['Kord juhtus nii, et …', 'Ma pöördusin …', 'Täna ma …']), 'Sinu enda kogemus näitab, mida sa juba oskad nõuda ja mida veel mitte.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise üks reisimure. Ära paranda. Kui õpilane ei ole lennanud: „Kas sinu buss, rong või broneering on kunagi ära jäänud? Mis siis juhtus?”')),
      station(tag(B.vocab('037_d_vocab', 'Enne kuulamist: sõnad.', ['tühistama — отменять', 'hilinema — опаздывать', 'hüvitis — компенсация', 'pagas — багаж', 'kviitung — чек', 'nõudma — требовать', 'erakorraline — чрезвычайный', 'ümber broneerima — перебронировать', 'kaebus — жалоба', 'teenindaja — сотрудник обслуживания']), { topic: ['hüvitis', 'pagas', 'kaebus', 'teenindaja'] }), 2, 15),
      teach(tag(purpose(B.listening('037_d_voice', 'Sõbranna häälsõnum lennujaamast.', 'Enne kuulamist arva: kas sõbranna saab raha tagasi? Siis kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Tere, siin Natalja! Ma olen ikka veel Tallinna lennujaamas ja ma olen väga väsinud.',
        'Meie lend Berliini tühistati. Teenindaja ütles, et lend olevat tühistatud tormi tõttu. Aga tablool oli põhjuseks kirjas „tehnilistel põhjustel” ja Berliinis paistab täna päike.',
        'Mulle pakuti uut lendu homme hommikul kell seitse. Söögi jaoks anti talong kaheteistkümne euro eest, aga hotelli pidin ise otsima. Hotell maksis üheksakümmend eurot, kviitung on mul alles.',
        'Kõrval istub pere väikese lapsega ja ka neile ei ole keegi midagi seletanud. Ma ei saa aru, miks infot nii vähe antakse.',
        'Ja veel: teenindaja sõnul olevat minu kohver juba lennukisse laaditud ja ma saavat selle kätte alles Berliinis. Mul ei ole isegi hambaharja!',
        'Kolleeg ütles, et mulle kuuluvat hüvitis, aga ma ei tea, kas see on tõsi. Helista mulle, kui saad. Aitäh!',
      ], [
        'Natalja lend pidi täna õhtul Tallinnast otse minema [Berliini].',
        'Lennujaama teenindaja sõnul olevat lend tühistatud [tormi] tõttu.',
        'Lennujaama tablool oli tühistamise põhjuseks hoopis kirjas „[tehnilistel] põhjustel”.',
        'Lennufirma pakutud uus lend väljub järgmisel hommikul kell [seitse|7].',
        'Hotelli pidi Natalja ise otsima ja maksis selle eest [üheksakümmend|90] eurot.',
        'Teenindaja sõnul saab Natalja oma kohvri kätte alles [Berliinis].',
      ], 'g_read'), 'Märkmed näitavad, mis juhtus ja mida Natalja võib nõuda.'), { task: 'L03' }),
      'Kuulamise tsükkel: 1) prognoos: „Kas Natalja saab raha tagasi?”; 2) esimene kuulamine — „Mis on kaks probleemi?” (lend ja kohver); 3) teine kuulamine — lüngad; 4) detail: „Mis on kahtlane?” (torm ja päike); 5) üks lause: „Mida sina temana teeksid?”'),
    ],
    practice: [
      station(B.notice('037_p_notice', 'Märka: lend olevat tühistatud', [
        'Häälsõnumist: lend **olevat tühistatud** tormi tõttu · kohver **olevat** juba lennukisse **laaditud** · mulle **kuuluvat** hüvitis',
        'Tund 32: olevikus **-vat** — ta **saavat** kohvri kätte, mulle **kuuluvat** hüvitis. Nüüd **minevik**: **olevat** + **-nud** (asi juhtus ise): lend **olevat hilinenud** · kohver **olevat jäänud** Riiga.',
        '**olevat** + **-tud** (keegi tegi seda): lend **olevat tühistatud** · kohver **olevat laaditud** · broneering **olevat kinnitatud**. Eitus: **ei olevat** teatatud.',
        'Mida nägid ise, ütle tavaliselt: Tablool **oli** kirjas … Mida keegi väitis ja sina kahtled, ütle -vat-vormiga. Allikas aitab: **teenindaja sõnul**, **lennufirma väitel**.',
        'Viisakas nõue: **Palun hüvitage** mulle … · **Palun teatage**, millal … · **Kas oleks võimalik** …? · **Ootan teie vastust** kahe nädala jooksul.',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.cloze('037_p_letter', 'Natalja kaebus lennufirmale.', 'Natalja kirjutab lennufirmale kaebuse ja palub, et sa selle üle vaataksid. Vali iga lünga neljast vormist see, mis sobib.', 'Kaebus: tühistatud lend Tallinn–Berliin', [
        'Lugupeetud klienditeenindus!',
        '12. märtsil {*tühistati|tühistab|tühistatud|tühistama} minu lend Tallinnast Berliini, mis pidi väljuma kell 18.40. Teie teenindaja sõnul {*olevat|oleks|olema|olles} lend tühistatud tormi tõttu.',
        'Tablool oli aga põhjuseks kirjas „tehnilistel põhjustel” ja Berliini ilmateate järgi {*ei olnud|ei olevat|ei oleks|ei olema} seal tormi.',
        'Mulle {*pakuti|pakkuvat|pakuks|pakkuma} uut lendu järgmisel hommikul. Hotelli pidin otsima ise, kuigi teie töötaja väitel {*ei olevat|ei oleks|ei olema|ei olles} vabu tube.',
        'Palun {*hüvitage|hüvitate|hüvitama|hüvitaks} mulle hotelli kulu 90 eurot; kviitung on lisatud. Lisaks palun maksta Euroopa Liidu määruse järgi 250 euro suurune hüvitis.',
        'Kas {*oleks|olevat|olema|olnud} võimalik hüvitis kanda minu pangakontole? Ootan teie vastust {*kahe nädala jooksul|kaks nädalat jooksul|kahe nädala jooksu|kahele nädalale}.',
        'Lugupidamisega\nNatalja Ivanova',
      ].join('\n\n'), 'g_notice'), 'Õiged vormid teevad kaebusest kirja, millele lennufirma peab vastama.'), { task: 'R03', harno: 'R3' }),
      'Pärast iga lünka küsi: „Kas Natalja teab seda ise või keegi väitis?” Lünk 3 on fakt (ilmateade) — seepärast „ei olnud”, mitte „ei olevat”. Lünk 6: kas tingiv on siin palve (oleks võimalik).'),
      B.know('037_p_know', ['Euroopa Liit uuendab lennureisijate õigusi. 2026. aasta kokkuleppe järgi jääb hüvitis tühistatud või vähemalt kolm tundi hilinenud lennu eest endiseks: 250–600 eurot, sõltuvalt lennu pikkusest. Väike kott, mis mahub istme alla, peab olema piletihinnas. Uued reeglid hakkavad kehtima arvatavasti 2027. aasta teisel poolel.'], 'ERR, „EL-i lennureisijate õiguste reform jätab hilinemishüvitise paika” (13.06.2026); Euroopa Parlament (07.07.2026)', 'Kas teadsid? Uued reeglid alates 2027'),
    ],
    transfer: [
      station(tag(purpose(B.profiles('037_t_rights', 'Mis sulle kuulub?', 'Loe kaarte ja märgi, mis kehtib sinu olukorras.', [
        ['Lend tühistati', ['Lennufirma pakub uut lendu või raha tagasi.', 'Ootamise ajal: söök, vajadusel hotell ja sõit hotelli.', 'Kui teatati vähem kui 14 päeva ette: hüvitis 250, 400 või 600 eurot.', 'Erakorraline asjaolu (torm): hüvitist ei ole, aga söök ja hotell jäävad.'], []],
        ['Lend hilines', ['Kohale vähemalt 3 tundi hiljem: sama hüvitis.', 'Kuni 1500 km: 250 €, 1500–3500 km: 400 €, pikemal lennul: 600 €.'], []],
        ['Kohver hilines või kadus', ['Täida lennujaamas kohe kahjuakt.', 'Hilinenud kohver: kulud kirjalikult 21 päeva jooksul.', 'Kahjustatud kohver: teata 7 päeva jooksul.', 'Hoia alles kõik kviitungid.'], []],
        ['Kui ei vastata', ['Kõigepealt kirjalik kaebus firmale.', 'Siis Tarbijakaitse ja Tehnilise Järelevalve Amet.', 'Mure teises ELi riigis: Euroopa Tarbijakeskus aitab tasuta.'], []],
      ], '2'), 'Kaardid näitavad, mida sa võid nõuda, enne kui lennufirma seda ise ütleb.'), { task: 'R07' }), 4, 15, { final: 'complain' }),
      teach(tag(purpose(B.rolecards('037_t_desk', 'Lennufirma letis.', 'Räägi teenindajaga, saa teada lennu tühistamise tegelik põhjus ja nõua viisakalt kõike, mis sulle kuulub.',
        'Olukord: sinu lend Tallinn–Berliin (umbes 1040 km) tühistati päev enne väljumist. Ööbisid hotellis (90 €). Kohver jõudis kohale kaks päeva hiljem; ostsid hambaharja, laadija ja riideid 45 euro eest.\nSinu eesmärk: tead tühistamise põhjust ja oled kokku leppinud, mida lennufirma maksab.\nPiirang: teenindajal on oma info, mida ta kohe ei ütle.',
        'Teenindaja kaart on õpetajal: tühistamise põhjus ja firma pakkumine.',
        ['Teie kolleegi sõnul olevat lend tühistatud …, aga …', 'Euroopa Liidu reeglite järgi kuulub mulle …', 'Palun hüvitage mulle …', 'Kas oleks võimalik …?'], ['Vabandust, aga …', 'Me võime pakkuda …', 'Selleks on vaja …']), 'Tulemus: sa tead, mida firma maksab, ja sinu kaebuse plaan on valmis.'), { task: 'S09', main: true, level: 4 }),
      'Õpetaja kaart (lennufirma teenindaja). Ütle ainult seda, mida küsitakse. Varjatud info: tegelik põhjus oli meeskonna puudus (see ei ole erakorraline asjaolu); hotelli kulu makstakse kviitungi alusel; kohvri kulud tuleb esitada kirjalikult veebivormil 21 päeva jooksul. Takistused ükshaaval: 1) „Põhjus oli torm, kahjuks hüvitist ei ole.” 2) „Me võime pakkuda 100-eurose kupongi järgmiseks lennuks.” 3) „Kas teil kahjuakt on olemas?” Õnnestunud, kui õpilane kahtleb põhjuses (-vat-vormiga: „Teie kolleegi sõnul olevat …”), nimetab oma õigused (250 €, hotell, kohvri kulud), keeldub viisakalt kupongist või küsib raha, kasutab vähemalt kaks viisakat nõuet ja teab lõpuks, kuidas kirjalik kaebus esitada.'),
      teach(tag(purpose(B.planning('037_t_plan', 'Minu kaebuse plaan.', 'Kirjuta plaan ja kaks esimest lauset. Kirja kirjutad kodus lõpuni.', [
        'Mis juhtus: kuupäev, lend või broneering, põhjus (mida väideti ja mida sa nägid)?',
        'Mida sa nõuad: summa, kulud, kviitungid?',
        'Kaks esimest lauset (Kirjutan seoses …).',
      ], 3), 'Plaaniga on kodus kerge kirjutada kaebust, millele firma vastab.'), { task: 'W02', level: 3 }),
      'Kontrolli kuupäeva, summasid ja seda, kas õpilane eristab fakti (Tablool oli …) ja väidet (Teenindaja sõnul olevat …).'),
      extension(teach(tag(purpose(B.rolecards('037_t_more', 'Rollimäng: korter ei ole nagu pildil', 'Helista broneerimisplatvormi klienditeenindusse ja lepi kokku lahendus: teine korter, hinnaalandus või raha tagasi.',
        'Olukord: broneerisid platvormi kaudu kaheks ööks korteri Riias. Pildil oli rõdu ja uus vannituba; tegelikult rõdu ei ole ja soe vesi ei tööta.\nSinu eesmärk: lahendus veel täna õhtuks.\nPiirang: omanik ei vasta telefonile ja klienditeenindaja kuulis temalt, et kõik on korras.',
        'Klienditeenindaja kaart on õpetajal: omaniku väited ja platvormi pakkumine.',
        ['Kuulutuse järgi pidi siin olema …', 'Tegelikult …', 'Ma tegin fotod, kui saabusin.', 'Palun …, muidu pöördun platvormi poole.'], ['Omaniku sõnul olevat …', 'Ma saan pakkuda …', 'Kas teil on fotod?']), 'Kui majutus ei vasta kirjeldusele, saad lahenduse kohe, mitte nädal hiljem kirjaga.'), { task: 'S05', level: 4 }),
      'Kui aega jääb (12 min). Sina oled platvormi klienditeenindaja. Omaniku väited (edasta neid -vat-vormiga): „Omaniku sõnul olevat rõdu remondis”; „Soe vesi töötavat, tuleb kaua oodata.” Pakkumine pärast kindlat nõuet ja fotode mainimist: 30 % hinnast tagasi või teine korter samas majas. Õnnestunud, kui õpilane võrdleb kuulutust ja tegelikkust, mainib fotosid, kasutab viisakat nõuet ja lepib kokku ühe lahenduse ning tähtaja.'), 12),
      tag(exitCheck(purpose(B.gaps('037_t_exit', 'Kontrolli end: kaks väidet ja üks nõue.', 'Kirjuta sulgudes olev tegusõna õiges vormis.', [
        'Naabri sõnul olevat tema kohver Roomas [kadunud]. (kaduma)',
        'Hotelli väitel olevat meie broneering juba eile [tühistatud]. (tühistama)',
        'Palun [hüvitage] mulle pileti hind kahe nädala jooksul. (hüvitama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas mineviku -vat-vorm ja viisakas nõue on käes.')), {}),
      purpose(B.selfcheck('037_t_self', ['Ma räägin oma reisimurest ja sellest, kuidas see lahenes.', 'Ma saan häälsõnumist aru, mis reisil juhtus, ja leian kaartidelt, mis mulle kuulub.', 'Ma edastan teise väidet mineviku kaudse kõneviisiga (olevat tühistatud, olevat jäänud).', 'Ma nõuan teenindajalt ja kirjas viisakalt hüvitist.'], 'Õigus nõutud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      teach(tag(homeTask(purpose(B.letter('037_t_complaint', 'Kodus: kaebus lennufirmale.', 'Kirjuta kodus 140–160 sõna: mis juhtus (kuupäev, lend), mida teenindaja väitis ja mida sina nägid, mis sulle kuulub ja mida nõuad (summa, tähtaeg). Kasuta vähemalt kahte -vat-vormi ja kahte viisakat nõuet. Kui sa ei lenda, kirjuta bussifirmale või majutuse platvormile.', 'Lugupeetud klienditeenindus!', 'Lugupidamisega\n(sinu nimi)', [140, 160]), 'Lennufirma loeb sinu kaebust ja peab sellele vastama.')), { task: 'W13', main: true }),
      'Kodutöö. Järgmises tunnis loe kaebus kui lennufirma teenindaja ja vasta suuliselt („Vabandame, aga …”). Tagasiside: fakt ja väide eraldi, summad ja kuupäevad, viisakas nõue.'),
      tag(homeTask(purpose(B.speaking('037_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa teed, kui sinu lend või buss jääb ära — kolm sammu.', [
        'Mis on sinu esimene samm ja kellega sa räägid?',
        'Mida sa alles hoiad ja mida nõuad?',
      ], [60, 120]), 'Õpetaja kuulab sinu kolme sammu ja ütleb, kas midagi jäi puudu.')), { task: 'S15' }),
      homework('037_t_homework', ['1. Kaebus lennufirmale, 140–160 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-038': {
    title: 'Kingad jalast ja vaikus bussis — kas eestlane on tõesti kinnine?',
    phases: grammar('Keel: ettevaatlik üldistus — sageli, enamasti, minu kogemuses, sõltub sellest, kas …; peetakse milleks (kinniseks, viisakaks)'),
    format: 'game',
    topic: 'neighbours',
    canDo: 'Ma räägin Eesti ja teiste maade kommetest ettevaatlikult (sageli, enamasti, minu kogemuses, sõltub), saan raadiost aru, kuidas kultuurišokk käib, ja seletan uustulnukale ühe kombe tähendust konkreetse näitega.',
    teacherPage: {
      goal: 'Ученик в игре проверяет представления об обычаях, слушает о культурном шоке, говорит о различиях осторожно (sageli, minu kogemuses, peetakse) и объясняет обычай новичку.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: игра — 3 утверждения без разговора; станция 3 — правило и 4 предложения; станция 4 — две карточки обычаев вместо четырёх. Радио (станция 2) — один раз, 4 утверждения.',
      hook: '«Правда или миф? Три утверждения: 1) в гостях в Эстонии снимают обувь; 2) эстонец никогда не разговаривает в автобусе; 3) приглашение в сауну — знак доверия. Ответь сразу: правда, миф или „зависит“.» Очки: 1 за ответ, ещё 1 за причину. Ответа не давайте — его дадут радио и карточки обычаев.',
      plan: [
        '0–3: крючок — игра «Õige või müüt?», три утверждения, ученик отвечает сразу',
        '3–10: станция 1 — разговор: что меня удивило в Эстонии или за границей',
        '10–25: станция 2 — слова (2 мин), прогноз «Что самое трудное в первый год?», радио дважды, 7 утверждений верно / неверно (L4), «Kas teadsid?» о кривой культурного шока',
        '25–37: станция 3 — заметить «peetakse … kinnisteks», «minu kogemuses» → правило → 7 резких фраз сделать осторожными',
        '37–52: станция 4 — карточки обычаев, игра: объяснить новому коллеге 4 ситуации (очки), итог',
        '52–64: «Kui aega jääb» — мини-дебаты: должен ли новичок приспосабливаться',
        '64–72: проверка на выходе, «Ma oskan …», итог очков',
        '72–80: домашнее задание: письмо другу, который переезжает в Эстонию, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Радио и «Kas teadsid?»: Kalervo Oberg, «Cultural Shock: Adjustment to New Cultural Environments», Practical Anthropology 7 (1960) — четыре фазы (медовый месяц, кризис, привыкание, адаптация); обратный культурный шок при возвращении — Gullahorn & Gullahorn 1963 (W-кривая). Карточки обычаев: Haapsalu linn, «Eesti eluga kohanemise spikker» (2026: уличную обувь снимают дома и в гостях); Visit Estonia, «The stranger sides of Estonian culture»; Rahvakultuuri Keskus — Võromaa suitsusaunakombestik в списке ЮНЕСКО с 2014 г. Тамара, Март и коллега-новичок — учебные; эти обычаи — частые, не правило для всех, это и есть тема урока.',
      groups: 'Игра — все сразу, вы ведёте счёт. Радио — каждый сам, сверка в паре. Станция 4: один — новичок с вашими вопросами, другой объясняет; за каждое объяснение с осторожным обобщением и примером — 2 очка. В 1:1 новичок — вы.',
      errors: [
        '«Minu kogemuses eestlased on abivalmid» → «Minu kogemuses on eestlased abivalmid» (после обстоятельства глагол вторым).',
        '«Eestlasi peetakse kinnised» → «… kinnisteks» (pidama keda milleks — saav, мн. ч. -teks).',
        '«Kõik eestlased …» → «Paljud eestlased … / Eestlased on sageli …» (избегать «все» и «никогда»).',
        '«See sõltub, kas …» → «See sõltub sellest, kas …».',
      ],
      notes: [
        'Формат — игра с очками: крючок, радио (кто больше угадал в прогнозе) и карточки ситуаций. Проигравший рассказывает один обычай своей страны. Не оценивайте культуры как «лучше / хуже»; цель — осторожное обобщение и пример из своей жизни. Ученику без эстонских соседей: коллеги, учителя ребёнка, врач, продавцы.',
        'Тема чувствительная: если ученик говорит «эстонцы нас не любят», не спорьте и не соглашайтесь — попросите конкретный случай и осторожную формулировку («Minu kogemuses …, aga see sõltub …»). Для пенсионера, который давно живёт в Эстонии, — роль «старожила», который объясняет новичку.',
        'Обратная связь, 2–3 цели: глагол вторым после «Minu kogemuses / Võrreldes …»; peetakse + saav; пример после обобщения.',
      ],
    },
    discover: [
      station(B.text('038_d_hook', 'Mäng: õige või müüt?', 'Kolm väidet: 1) Eestis võetakse külas kingad jalast. 2) Eestlane ei räägi bussis kunagi. 3) Saunakutse on usalduse märk. Ütle iga väite kohta kohe: õige, müüt või sõltub. Iga vastus on üks punkt, põhjus veel üks.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('038_d_talk', 'Mis mind üllatas.', 'Vasta ja too näide oma elust.', [
        'Mis sind Eestis või välismaal esimesel aastal kõige rohkem üllatas?',
        'Milline komme riigist, kus sa üles kasvasid, võiks eestlast üllatada?',
        'Kas sa oled kunagi kogemata kedagi solvanud või ise solvunud? Kas sul oli julgust küsida, mis juhtus?',
      ], [150, 210], ['Mind üllatas, et …', 'Meil on kombeks …', 'Hiljem sain aru, et …']), 'Sinu enda kogemus on tunni mängu esimene kaart.'), { task: 'S14', fluency: true }),
      'Üks-ühele: räägi ka ise üks lugu, kus sind üllatas mõni komme. Ära paranda ega vaidle. Kui õpilane elab Eestis kaua: „Mida sa seletaksid inimesele, kes kolis Eestisse eile?”')),
      station(tag(B.vocab('038_d_vocab', 'Enne kuulamist: sõnad.', ['komme — обычай', 'kultuurišokk — культурный шок', 'kohanema — приспосабливаться', 'harjuma — привыкать', 'üldistus — обобщение', 'kinnine — замкнутый', 'viisakas — вежливый', 'solvama — обижать', 'uustulnuk — новичок', 'usaldus — доверие']), { topic: ['komme', 'kohanema', 'üldistus', 'kultuurišokk', 'uustulnuk'] }), 2, 15),
      teach(tag(purpose(B.examListen('038_d_radio', 'Raadio: kuidas kultuurišokk käib.', 'Enne kuulamist arva: mis on uues riigis esimesel aastal kõige raskem? Siis kuula kaks korda ja otsusta, kas väide on õige või vale.', 'truefalse', [
        'Saatejuht: Tere! Täna räägime kultuurišokist. Antropoloog Kalervo Oberg kirjeldas juba tuhande üheksasaja kuuekümnendal aastal, et uues riigis käib inimene läbi mitu etappi: alguses on kõik huvitav, siis tuleb kriis ja lõpuks harjumine. Stuudios on Tamara, kes kolis seitse aastat tagasi Moldovast Tartusse, ja Mart, kes elas viis aastat Hispaanias. Tamara, kuidas sinu esimene aasta läks?',
        'Tamara: Esimestel kuudel meeldis mulle kõik: vanalinn, metsad, see, et kõik toimib. Siis tuli talv. Bussis oli vaikne, kolleegid ei küsinud kunagi mu pere kohta ja ma tundsin end väga üksikuna. Mõtlesin, et eestlased on kinnised ja ma ei meeldi neile.',
        'Saatejuht: Ja nüüd?',
        'Tamara: Nüüd ma arvan, et vaikus bussis ei ole ebaviisakus, vaid austus teise inimese ruumi vastu. Minu kogemuses on eestlased väga abivalmid, kui neilt midagi küsida. Teisel talvel kutsus kolleeg mind oma pere suvilasse sauna. Ma sain aru, et see on usalduse märk.',
        'Saatejuht: Mart, sina olid teisel pool.',
        'Mart: Jah. Hispaanias tulin alati kokkulepitud ajal ja ootasin pool tundi üksi. Kõige huvitavam oli aga tagasitulek: Tallinnas tundusid eestlased mulle esimestel nädalatel külmad. Seda nimetatakse vastupidiseks kultuurišokiks.',
        'Saatejuht: Mida te soovitaksite uustulnukale?',
        'Tamara: Ära tee ühe kogemuse põhjal üldistusi. Küsi. See sõltub väga palju inimesest ja kohast.',
        'Mart: Ja ära arva, et sinu oma komme on ainus õige. Eestlasi peetakse sageli kinnisteks, aga tuttavaks saades on nad väga soojad.',
      ], [
        ['Esimestel kuudel tundus Tamarale Eestis kõik väga raske.', false],
        ['Talvel tundis Tamara end üksikuna, sest kolleegid ei küsinud tema pere kohta.', true],
        ['Tamara arvab nüüd, et vaikus bussis tähendab ebaviisakust.', false],
        ['Kolleegi saunakutse oli Tamara jaoks usalduse märk.', true],
        ['Eestisse tagasi tulles tundusid eestlased Mardile alguses külmad.', true],
      ], 'g_read'), 'Kuuled, et kultuurišokk on tavaline ja läheb üle; see aitab sul oma kogemust mõista.'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamise tsükkel: 1) prognoos; 2) esimene kuulamine — „Mis on kaks kultuurišokki?” (Eestisse tulles ja koju tagasi tulles); 3) teine kuulamine — õige või vale; 4) detail: „Miks oli saunakutse tähtis?”; 5) üks lause: „Mis etapis oled sina?” Mängupunkt igale õigele prognoosile.'),
      B.know('038_d_know', ['Kultuurišokil on uuringute järgi tavaliselt neli etappi: mesinädalad, kriis, harjumine ja kohanemine. Kriis tuleb sageli mõne kuu pärast, kui uudsus on kadunud ja igapäevased mured on alles. Koju naastes võib tulla vastupidine šokk: oma maa tundub äkki võõras.'], 'K. Oberg, Practical Anthropology (1960); J. ja J. Gullahorn (1963)', 'Kas teadsid? Kultuurišoki etapid'),
    ],
    practice: [
      station(B.notice('038_p_notice', 'Märka: sageli, minu kogemuses, peetakse milleks', [
        'Raadiost: Eestlasi **peetakse sageli kinnisteks** · **Minu kogemuses on** eestlased väga abivalmid · **See sõltub** väga palju inimesest ja kohast',
        '**Üldistus** (kõik, alati, mitte kunagi) solvab kergesti. **Pehmenda**: sageli, tihti, enamasti, tavaliselt, mõnikord · **paljud** (mitte kõik) · mulle tundub, et …',
        '**Oma kogemus**: **Minu kogemuses on** … · **Võrreldes** Hispaaniaga **tullakse** Eestis … Lause algab nende sõnadega → **tegusõna on teisel kohal**.',
        '**pidama** keda **milleks** (saav): Eestlasi **peetakse kinnisteks**. Hilinemist **peetakse ebaviisakaks**. Teda **peetakse** heaks naabriks.',
        '**sõltuma**: See **sõltub** inimesest. · See **sõltub sellest, kas** … (tund 31: sõltuma millest)',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.transformation('038_p_soft', 'Ütle ettevaatlikumalt.', 'Uus kolleeg räägib kommetest liiga kindlalt. Ütle iga mõte ettevaatlikumalt, kasutades antud sõnu.', [
        ['Kõik ütlevad, et eestlased on kinnised.', 'peetakse', 'Eestlasi peetakse kinnisteks.|Eestlasi peetakse sageli kinnisteks.'],
        ['Kõik arvavad, et hilinemine on ebaviisakas.', 'peetakse', 'Hilinemist peetakse ebaviisakaks.|Hilinemist peetakse sageli ebaviisakaks.'],
        ['Eestlased tulevad alati täpselt õigel ajal.', 'enamasti', 'Eestlased tulevad enamasti õigel ajal.|Eestlased tulevad enamasti täpselt õigel ajal.|Enamasti tulevad eestlased õigel ajal.|Enamasti tulevad eestlased täpselt õigel ajal.'],
        ['Kõik eestlased käivad saunas.', 'paljud', 'Paljud eestlased käivad saunas.'],
        ['Eestlased on väga abivalmid. (Ütle oma kogemusena.)', 'minu kogemuses', 'Minu kogemuses on eestlased väga abivalmid.'],
        ['Lõunamaal hilinetakse rohkem. (Ütle võrdlusena.)', 'võrreldes Eestiga', 'Võrreldes Eestiga hilinetakse lõunamaal rohkem.|Lõunamaal hilinetakse võrreldes Eestiga rohkem.'],
        ['Saunas ei räägita kunagi tööst.', 'harva', 'Saunas räägitakse tööst harva.|Saunas räägitakse harva tööst.|Tööst räägitakse saunas harva.'],
        ['Kas külas tuleb kingad jalast võtta? Vaata, mida pererahvas teeb.', 'see sõltub sellest, kas', 'See sõltub sellest, kas pererahvas võtab kingad jalast.|See sõltub sellest, kas pererahvas võtab ise kingad jalast.'],
      ], 'full', 'g_notice'), 'Ettevaatlik lause aitab kommetest rääkida nii, et keegi ei solvu.'), { task: 'G02' }),
      'Pärast iga lauset küsi: „Kas see on kõigi kohta tõsi?” ja „Kus on tegusõna?” Ridadel 5 ja 6 algab lause kõrvalisega (Minu kogemuses, Võrreldes Eestiga) → tegusõna teisel kohal. Mängupunkt õige sõnajärje eest.'),
    ],
    transfer: [
      station(tag(purpose(B.profiles('038_t_cards', 'Kommete kaardid.', 'Loe kaarte. Mängus seletad neid uuele kolleegile või naabrile, kes kolis Eestisse eile.', [
        ['Kodus ja külas', ['Õuejalanõud võetakse kodus ja külas tavaliselt jalast, ka siis, kui põrand on puhas.', 'Pererahvas pakub külalisele sageli sussid või paksud sokid.'], []],
        ['Aeg', ['Kokkulepitud ajast peetakse tööl ja külaskäigul enamasti täpselt kinni.', 'Kui jääd hiljaks, helista või kirjuta kohe ja ütle, millal sa jõuad.'], []],
        ['Saun', ['Saunakutset peetakse usalduse märgiks ja sellest keeldumine võib teist inimest kurvastada.', 'Võromaa suitsusauna komme on 2014. aastast UNESCO vaimse kultuuripärandi nimekirjas.'], []],
        ['Vestlus', ['Võõrastega räägitakse bussis ja poes vähem kui paljudes lõunamaades.', 'Vaikust ei peeta ebaviisakaks; tuttavaks saades räägitakse palju avatumalt.'], []],
      ], '2'), 'Kaardid annavad sulle faktid; näite toob sinu enda elu.'), { task: 'R01' }), 4, 15, { final: 'explain' }),
      teach(tag(purpose(B.rolecards('038_t_explain', 'Mäng: seleta uustulnukale.', 'Uustulnuk küsib neli küsimust. Seleta, mis on Eestis tavaline ja miks, too näide oma elust ja võrdle riigiga, mida sa hästi tead. Hea seletus annab kaks punkti.',
        'Olukord: sinu uus kolleeg või naaber kolis Eestisse eile ja ei saa paljust aru.\nSinu eesmärk: ta mõistab nelja kommet ja ei solvu ega solva kedagi.\nTingimus: iga seletus on ettevaatlik (sageli, minu kogemuses, sõltub) ja sellel on näide.',
        'Uustulnuka küsimused on õpetajal.',
        ['Eestis on sageli kombeks …', 'Minu kogemuses on …', 'Seda peetakse …', 'See sõltub sellest, kas …', 'Meil kodus on teisiti: …'], ['Miks nad …?', 'Kas see tähendab, et …?', 'Aga mis siis, kui …?']), 'Tulemus: uustulnuk saab kommetest aru ja sina oskad oma kogemust selgelt seletada.'), { task: 'S13', main: true, level: 4 }),
      'Õpetaja kaart (uustulnuk Diego Hispaaniast; kui õpilasele sobib, on see tema enda uus naaber). Küsimused ükshaaval: 1) „Naaber kutsus mind külla ja kõik võtsid kingad jalast. Kas ma tegin midagi valesti?” 2) „Kolleegid ei räägi lõunasöögi ajal peaaegu üldse. Kas nad on minu peale pahased?” 3) „Mind kutsuti laupäeval sauna. Mida see tähendab ja mida ma pean teadma?” 4) „Ma jäin koosolekule kümme minutit hiljaks ja juht oli vaikne. Mis juhtus?” Punktid: ettevaatlik üldistus (1), näide või võrdlus teise maaga (1). Õnnestunud, kui vähemalt 6 punkti ja vähemalt üks „peetakse …-ks” ning üks „Minu kogemuses on …”.'),
      extension(teach(tag(purpose(B.rolecards('038_t_more', 'Mini-väitlus: kas uustulnuk peab kohanema?', 'Lugege oma kaarti, öelge alguses oma arvamus ja arutage viis minutit. Jõudke lõpuks ühise seisukohani.',
        'Kaart A (poolt). Uustulnuk peaks kohalike kommetega kohanema. Argumendid: nii on lihtsam leida tööd ja sõpru; kombed näitavad austust; lapsed kohanevad niikuinii kiiresti. Lisa oma näide.',
        'Kaart B (vastu). Uustulnuk võib jääda iseendaks. Argumendid: oma kombed on osa inimese identiteedist; Eestis elab inimesi paljudest rahvustest; ka eestlased hindavad ausust ja vabadust. Lisa oma näide.',
        ['Minu kogemuses …', 'See sõltub sellest, kas …', 'Teisalt …'], ['Ma ei ole päris nõus, sest …', 'Millised sinu oskused aitavad …?', 'Kas võiksime leida kompromissi …?']), 'Väitlus näitab, et sama kommet võib näha kahte moodi, ja lõpuks leiate ühise seisukoha.'), { task: 'S17' }),
      'Kui aega jääb (12 min). Võta kaart, mida õpilane ei valinud. Ära hinda kultuure; küsi näiteid: „Kas sina oled midagi oma kombest Eestis maha jätnud? Mida mitte?” Lõpuks leppige kokku üks lause: „Meie arvates …”. Õnnestunud, kui õpilane toob kaks argumenti ja näite, kasutab vähemalt ühe ettevaatliku üldistuse ja reageerib sinu argumendile.'), 12),
      tag(exitCheck(purpose(B.gaps('038_t_exit', 'Kontrolli end: kolm ettevaatlikku lauset.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Eestlasi [peetakse] sageli vaikseks ja tagasihoidlikuks rahvaks, aga see ei ole alati tõsi. (pidama)',
        'Hilinemist peetakse paljudes Eesti kontorites ja koolides [ebaviisakaks]. (ebaviisakas)',
        'Minu kogemuses [on] meie maja naabrid alati väga abivalmid ja sõbralikud. (olema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas ettevaatlik üldistus on käes.')), {}),
      purpose(B.selfcheck('038_t_self', ['Ma räägin, mis mind Eestis või välismaal üllatas.', 'Ma saan raadiost aru, kuidas kultuurišokk käib.', 'Ma räägin kommetest ettevaatlikult: sageli, enamasti, minu kogemuses, peetakse milleks.', 'Ma seletan uustulnukale kombe tähendust ja toon näite.'], 'Kombed seletatud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.letter('038_t_letter', 'Kodus: kiri sõbrale, kes kolib Eestisse.', 'Kirjuta kodus 140–160 sõna: kolm Eesti kommet näitega, üks asi, mis sind üllatas, ja üks komme, mille sõber võib kaasa tuua. Kasuta sõnu sageli, minu kogemuses ja peetakse.', 'Tere!', 'Ootan sind!\n(sinu nimi)', [140, 160]), 'Sinu sõber loeb kirja enne sõitu ja tunneb end esimesel nädalal kindlamalt.')), { task: 'W08', level: 3 }),
      tag(homeTask(purpose(B.speaking('038_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: üks komme sinu perest või kodukohast — mis see on ja mida see tähendab.', [
        'Mis komme see on ja millal seda tehakse?',
        'Kuidas sa seda eestlasele seletaksid?',
      ], [60, 120]), 'Õpetaja kuulab sinu kommet ja ütleb, kas üldistus oli ettevaatlik.')), { task: 'S15' }),
      homework('038_t_homework', ['1. Kiri sõbrale, 140–160 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-039': {
    title: 'Külaline tuleb suvel — kuhu sa ta viid?',
    phases: grammar('Keel: minevik loos — käisin, olen käinud, olin kuulnud · hinnang: väärt, elamus, pettumus'),
    format: 'case',
    topic: 'culture',
    canDo: 'Ma räägin oma muuseumi-, kontserdi- või peokülastusest mineviku aegadega ja põhjendatud hinnanguga, valin külalisele sobiva koha või sündmuse ning soovitan seda suuliselt ja kirjalikult.',
    teacherPage: {
      goal: 'Ученик рассказывает о музее или празднике (прошедшие времена + оценка) и советует гостье, куда пойти летом; продукт модуля — карточка «Minu soovitus külalisele».',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; станция 2 — история без банка предложений (прочитать и сказать, что тронуло рассказчицу); станция 3 — правило и 4 предложения; станция 4 — две карточки вместо четырёх, совет без возражений, карточка продукта в 3 строки.',
      hook: '«Твой друг приезжает в июле на три дня в Эстонию. Одно место или событие, куда ты его обязательно поведёшь, — что это и почему? Одна фраза сразу.» Ответьте сами («Ma viiksin ta …, sest …»), потом ученик.',
      plan: [
        '0–3: крючок — гость на три дня, ученик отвечает сразу',
        '3–10: станция 1 — разговор: мой последний музей, концерт или праздник (прошедшие времена)',
        '10–25: станция 2 — слова (2 мин), прогноз «Что больше всего тронуло рассказчицу?», история «Мой первый певческий праздник» с банком предложений (R4)',
        '25–37: станция 3 — käisin / olen käinud / olin kuulnud в истории → правило → 7 предложений о посещении музея',
        '37–52: станция 4 — голосовое родственницы (6 пропусков), 4 карточки мест и событий, совет по телефону, карточка «Minu soovitus külalisele»',
        '52–64: «Kui aega jääb» — у кассы музея: семейный билет, экскурсия, скидки',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: отзыв на форуме, запись 1 минуты (тренировка S1 к уроку 40), слова',
        '80–90: запас',
      ],
      sources: 'История станции 2: 2025.laulupidu.ee — XXVIII праздник песни и XXI праздник танца «Iseoma», 3–6 июля 2025, большой концерт 6 июля на певческом поле; певцов около 31 000; билеты на большой концерт распроданы (ERR, 2025). Карточки: Viljandi pärimusmuusika festival — 23–26 июля 2026, около 65 концертов (viljandifolk.ee, обзоры 2026); Eesti Rahva Muuseum — новое здание в Тарту открыто 1 октября 2016 г.; Lennusadam — морской музей в ангаре гидросамолётов, подводная лодка «Lembit»; Muuseumiöö — каждый май (2026 — 16 мая), музеи открыты до позднего вечера, вход бесплатно или около 1 € (ERR 2022, Baltic Times 2026). Рассказчица, родственница Надя и её сын — учебные.',
      groups: 'Станция 1 — в парах. История — каждый сам, сверка в паре. Станция 4: один — Надя с вашей карточкой, другой советует; потом смена. Карточку продукта каждый пишет свою. В 1:1 Надя — вы.',
      errors: [
        '«Ma olen käinud seal eelmisel suvel» → «Ma käisin seal eelmisel suvel» (время названо → lihtminevik).',
        '«Kas sa käisid kunagi laulupeol?» → «Kas sa oled kunagi laulupeol käinud?» (опыт без времени → täisminevik).',
        '«Ma kuulsin sellest, enne kui läksin» → «Ma olin sellest kuulnud, enne kui läksin» (раньше другого прошлого → enneminevik).',
        '«See on väärt külastama» → «See on külastamist väärt» / «Seda tasub külastada».',
      ],
      notes: [
        'Формат — реальный случай: гостья с ребёнком, без машины и с небольшим бюджетом. Ученик выбирает и советует, а не перечисляет всё подряд. Ученику, который мало ходит в музеи: «место, которое ты знаешь лучше всего» — свой город, парк, рынок, Нарвский замок. Пенсионеру — свой опыт певческих праздников; маме — места для детей; студенту — фестивали.',
        'Факты карточек — реальные; цены билетов не называем (меняются). Если ученик спросит, ответ: «Vaata muuseumi kodulehelt».',
        'Обратная связь, 2–3 цели: выбор прошедшего времени (названо ли время? был ли опыт? что было раньше?); оценка с причиной («See oli väärt, sest …»); совет с учётом желаний гостя (kus, kuhu — урок 36; осторожно об обычаях — урок 38).',
      ],
    },
    discover: [
      station(B.text('039_d_hook', 'Külaline tuleb!', 'Sinu sõber või sugulane tuleb juulis kolmeks päevaks Eestisse. Üks koht või sündmus, kuhu sa ta kindlasti viid — mis see on ja miks? Vasta kohe ühe lausega.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('039_d_talk', 'Minu viimane kultuurielamus.', 'Meenuta ja vasta; too näide oma elust.', [
        'Millal sa viimati käisid muuseumis, näitusel, teatrietendusel või kontserdil? Mis seal oli?',
        'Mis sulle meeldis ja mis oli pettumus?',
        'Kas sa oled käinud laulupeol, jaanitulel või muuseumiööl? Kui ei, kas tahaksid?',
      ], [150, 210], ['Ma käisin …', 'Mulle jäi meelde …', 'Ma ei ole kunagi …']), 'Sinu enda kogemus annab soovitusele esimese näite.'), { task: 'S07', fluency: true }),
      'Üks-ühele: räägi ka ise oma viimasest kultuurielamusest. Ära paranda; lõpus ütle üks mineviku vorm, mida õpilane hästi kasutas. Kui õpilane ei käi muuseumis: „Mis koht sinu linnas on kõige ilusam? Millal sa seal viimati käisid?”')),
      station(tag(B.vocab('039_d_vocab', 'Enne lugemist: sõnad.', ['elamus — впечатление', 'pettumus — разочарование', 'väärt — стоящий', 'soovitama — советовать', 'hinnang — оценка', 'näitus — выставка', 'etendus — спектакль', 'külastama — посещать', 'külaline — гость', 'rahvarohke — многолюдный']), { topic: ['elamus', 'hinnang', 'soovitama'] }), 2, 15),
      tag(purpose(B.gaps('039_d_story', 'Lugu: minu esimene laulupidu.', 'Enne lugemist arva: mis rääkijat kõige rohkem liigutas? Siis loe lugu ja vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Olin laulupeost palju kuulnud, aga ise ei olnud ma seal käinud. [Kui kolleeg pakkus 2025. aasta juulis piletit, ütlesin kohe jah.]',
        'Peo nimi oli „Iseoma” ja suurkontsert toimus 6. juulil lauluväljakul. [Piletid olid ammu välja müüdud, nii et mul vedas.]',
        'Päev varem olime vaadanud rongkäiku. [Paljud inimesed kandsid rahvariideid ja lillepärgi.]',
        'Peol osales üle kolmekümne tuhande laulja. [Nii suurt koori ei olnud ma varem näinud.]',
        'Kõige rohkem liigutas mind vanaproua, kes laulis kõik laulud kaasa. [Ta rääkis, et oli käinud laulupeol lapsest saati.]',
        'Pärast kontserti olin väsinud, aga õnnelik. [Järgmisele laulupeole lähen kindlasti koos lastega.] Sellest ajast olen käinud ka kahel koorikontserdil.',
      ], ['Kui kolleeg pakkus 2025. aasta juulis piletit, ütlesin kohe jah.', 'Piletid olid ammu välja müüdud, nii et mul vedas.', 'Paljud inimesed kandsid rahvariideid ja lillepärgi.', 'Nii suurt koori ei olnud ma varem näinud.', 'Ta rääkis, et oli käinud laulupeol lapsest saati.', 'Järgmisele laulupeole lähen kindlasti koos lastega.', 'Kahjuks hakkas vihma sadama ja kontsert jäeti pooleli.'], 'full', 'g_read'), 'Lugu näitab, kuidas kogemusest ja hinnangust saab soovitus.'), { task: 'R16', harno: 'R4' }),
    ],
    practice: [
      station(B.notice('039_p_notice', 'Märka: käisin, olen käinud, olin kuulnud', [
        'Loost: Olin laulupeost palju **kuulnud**, aga ise **ei olnud** ma seal **käinud** · suurkontsert **toimus** 6. juulil · Sellest ajast **olen käinud** ka kahel koorikontserdil',
        '**Lihtminevik** (käisin, toimus): üks sündmus, mille aeg on teada — eile, 6. juulil, eelmisel suvel. Lugu liigub selles ajas edasi.',
        '**Täisminevik** (olen käinud): kogemus, mille aeg ei ole tähtis või mis kestab praeguseni: **Kas sa oled** kunagi laulupeol **käinud**? **Sellest ajast olen** …',
        '**Enneminevik** (olin kuulnud): juhtus enne teist minevikusündmust: Enne pidu **olin** ma sellest ainult **lugenud**. Eitus: **ei olnud käinud**.',
        '**Hinnang**: Etendus oli tõeline **elamus** / näitus oli väike **pettumus** · Muuseum on **külastamist väärt** · **Seda tasub** näha · **Soovitan** minna hommikul, sest …',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.gaps('039_p_museum', 'Sõbra käik Eesti Rahva Muuseumi.', 'Sõber kirjutab oma muuseumikäigust. Kirjuta sulgudes olev tegusõna sobivas mineviku vormis.', [
        'Kas sa [oled käinud] kunagi Eesti Rahva Muuseumis? (käima)',
        'Mina [käisin] seal möödunud suvel koos õe ja tema lastega. (käima)',
        'Enne seda [olin lugenud] muuseumi kohta ainult artikleid. (lugema)',
        'Muuseum [avati] uues hoones Tartus 2016. aasta oktoobris. (avama)',
        'Kui me kohale jõudsime, oli giidiga ringkäik juba [alanud]. (algama)',
        'Eelmisel aastal [ei jõudnud] me sinna, sest piletid olid otsas. (jõudma, eitus)',
        'Sellest ajast [olen soovitanud] seda muuseumi kõigile oma külalistele. (soovitama)',
      ], '', 'full', 'g_notice'), 'Õige minevik teeb loo selgeks: lugeja teab, mis juhtus enne ja mis on kogemus praeguseni.'), { task: 'G09' }),
      'Pärast iga lauset küsi: „Kas aeg on teada? Kas see oli enne midagi muud? Kas see on kogemus praeguseni?” Rida 6: eitus lihtminevikus — ei + -nud (ei jõudnud).'),
    ],
    transfer: [
      station(teach(tag(purpose(B.listening('039_t_voice', 'Sugulase häälsõnum.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna: mida Nadja ja tema poeg vajavad.', [
        'Tere, siin Nadja! Suur uudis: tuleme Kaspariga kahekümne neljandast kuni kahekümne kuuenda juulini Eestisse!',
        'Mulle meeldivad väga muusika ja ajalugu. Kaspar on kümme ja tahab kõige rohkem laevu näha.',
        'Ta küsib iga päev, kas Eestis on päris allveelaev. Ta on lugenud, et kuskil Tallinnas olevat muuseum vanas angaaris, aga ma ei tea, kas see on tõsi.',
        'Mina tahaksin kuulda eesti rahvamuusikat ja näha, kuidas inimesed sada aastat tagasi elasid. Ekskursioon võiks olla inglise või vene keeles.',
        'Autot meil ei ole, nii et sõidame igal pool bussiga. Piletiteks on meil kahe peale kokku umbes sada eurot.',
        'Väga rahvarohke koht natuke hirmutab mind, sest Kaspar kaob kergesti ära. Ja kui sajab vihma, tahaksin pojaga olla kuskil toas.',
        'Kuhu sa meid soovitaksid? Helista mulle õhtul, kui saad. Kallistan!',
      ], [
        'Nadjale meeldivad kõige rohkem muusika ja [ajalugu].',
        'Kümneaastane Kaspar tahab Eestis kõige rohkem näha [laevu].',
        'Autot neil ei ole, nii et nad sõidavad igal pool [bussiga].',
        'Piletiteks on neil kahe peale kokku umbes [sada|100] eurot.',
        'Rahvarohke koht hirmutab Nadjat, sest Kaspar [kaob] kergesti ära.',
        'Vihmase ilmaga tahaks Nadja pojaga olla kuskil [toas].',
      ], 'g_read'), 'Häälsõnumist saad teada, mida sinu külaline päriselt vajab; selle järgi valid soovituse.'), { task: 'L04' }),
      'Kuulamise tsükkel: 1) prognoos: „Mida võiks kümneaastane poiss Eestis näha tahta?”; 2) esimene kuulamine — „Mis on Nadja kolm piirangut?” (auto, raha, rahvamass); 3) teine kuulamine — lüngad; 4) üks lause: „Mis on sinu esimene mõte?”'), 4, 15, { final: 'advise' }),
      tag(purpose(B.profiles('039_t_cards', 'Neli võimalust.', 'Loe kaarte ja märgi, mis sobib Nadjale ja Kasparile ning mis mitte.', [
        ['Viljandi folk', ['Pärimusmuusika festival 23.–26. juulil 2026 lossimägedes.', 'Neli päeva, umbes 65 kontserti.', 'Väga rahvarohke; piletid tuleb ette osta.'], []],
        ['Eesti Rahva Muuseum, Tartu', ['Muuseum asutati 1909. aastal, uus hoone avati 2016. aastal Raadi lennuvälja kõrval.', 'Eesti ja soome-ugri rahvaste elu ja kultuur.', 'Sobib vihmase ilmaga ja lastele.'], []],
        ['Lennusadam, Tallinn', ['Meremuuseum vanas vesilennukite angaaris.', 'Allveelaeva Lembit saab seest vaadata.', 'Lastele, kes armastavad laevu.'], []],
        ['Muuseumiöö', ['Igal aastal mais, 2026. aastal 16. mail.', 'Muuseumid on lahti hilisõhtuni.', 'Sissepääs tasuta või sümboolse tasu eest.', 'Allikad: Viljandi pärimusmuusika festival; Eesti Rahva Muuseum; Eesti Meremuuseum; ERR (2022).'], []],
      ], '2', 'g_read'), 'Kaardid annavad sinu soovitusele faktid, et külaline saaks rahulikult otsustada, kuhu minna.'), { task: 'R13' }),
      teach(tag(purpose(B.rolecards('039_t_advice', 'Helista Nadjale.', 'Helista Nadjale, soovita üks või kaks kohta, räägi oma kogemusest ja vasta tema kahtlustele.',
        'Olukord: sinu sugulane Nadja tuleb poja Kaspariga juulis kolmeks päevaks Eestisse ja ootab sinu soovitust.\nSinu eesmärk: Nadja teab, kuhu ja millal minna, kuidas sinna jõuab ja miks see neile sobib.\nPiirang: soovita ainult seda, mis sobib nende soovide ja rahaga.',
        'Nadja kaart on õpetajal: tema kahtlused ja üks uudis.',
        ['Ma soovitan teil minna …, kus …', 'Ma käisin seal …, ja see oli …', 'Kui sajab vihma, siis …', 'Seda tasub näha, sest …'], ['Aga kas see ei ole …?', 'Kas sa oled ise seal käinud?', 'Kuidas me sinna jõuame?']), 'Tulemus: Nadja teab, kuhu ta pojaga läheb, ja tal on plaan B.'), { task: 'S11', main: true, level: 4 }),
      'Õpetaja kaart (Nadja; kui õpilasel on päris külaline tulemas, võib see olla tema). Ütle ainult seda, mida küsitakse. Uudis: „Kaspar jääb laeval merehaigeks — aga muuseumis olevat laev paigal, eks?” Kahtlused ükshaaval: 1) „Folk on vist liiga rahvarohke, Kaspar kaob ära.” 2) „Kas rahvamuuseum ei ole lapsele igav?” 3) „Kas sa oled seal ise käinud? Kuidas oli?” Õnnestunud, kui õpilane jätab Muuseumiöö kõrvale (see on mais), soovitab vähemalt ühe koha põhjusega, räägib oma kogemusest mineviku aegadega (käisin / olen käinud), annab plaani B ja kasutab vähemalt üht hinnangusõna (väärt, elamus).'),
      teach(tag(purpose(B.planning('039_t_product', 'Minu soovitus külalisele.', 'Täida oma kaart: üks koht või sündmus Eestis, mida sina külalisele soovitad. Kui sa ei ole veel kuskil käinud, vali koht oma linnas.', [
        'Mis sihtkoht või sündmus see on ja kus see asub? (koht, kus …)',
        'Millal minna, kuidas sinna jõuab ja mis see umbes maksab?',
        'Miks just see — minu oma kogemus (Ma käisin … / Ma olen …)?',
        'Üks nõuanne kommete kohta ja plaan B vihmase ilma jaoks.',
      ], 3), 'Kaart jääb sulle: sellest räägid vahehindamisel 1 minuti ja selle järgi kirjutad kodus soovituse.'), { task: 'W11', level: 3 }),
      'Kaart on mooduli tulemus (vaja tunnis 040, sõnavõtt 1 minut). Kontrolli, et igal real oleks päris asi: nimi, kuu, sõiduviis, oma kogemus. Väsinud õpilasele: kolm rida.'),
      extension(teach(tag(purpose(B.rolecards('039_t_more', 'Rollimäng: muuseumi kassas', 'Küsi kassast kõike, mida pere külastuseks vajab, ja osta sobivad piletid.',
        'Olukord: oled koos külalise ja tema lapsega muuseumi kassas.\nSinu eesmärk: saada teada perepileti hind, giidiga ringkäigu keel ja aeg ning kas asju saab hoiule jätta.\nPiirang: kassa sulgub kümne minuti pärast.',
        'Kassapidaja kaart on õpetajal: hinnad, ajad ja üks üllatus.',
        ['Kas teil on perepilet?', 'Mis keeles ringkäik on?', 'Kas piletit saab hiljem vahetada?'], ['Perepilet kehtib …', 'Ringkäik algab …', 'Kahjuks …']), 'Kassas saad vastused, mida kodulehelt ei pruugi leida.'), { task: 'S05', level: 4 }),
      'Kui aega jääb (12 min). Sina oled kassapidaja (väljamõeldud hinnad): perepilet (kaks täiskasvanut ja kuni kolm last) 30 €, täiskasvanu 14 €, laps 7 €; giidiga ringkäik eesti ja inglise keeles kell 12 ja 15, vene keeles ainult laupäeval; garderoob on tasuta. Üllatus: täna kell 15 on ringkäik täis. Õnnestunud, kui õpilane küsib vähemalt neli küsimust, arvutab, mis on odavam, ja võtab kokku, mida pere teeb.'), 12),
      tag(exitCheck(purpose(B.gaps('039_t_exit', 'Kontrolli end: kolm minevikku.', 'Kirjuta sulgudes olev tegusõna sobivas mineviku vormis.', [
        'Ma [olen käinud] laulupeol juba kaks korda. (käima)',
        'Eelmisel suvel [käisime] perega Viljandis folgil. (käima)',
        'Kui ma kassasse jõudsin, olid piletid juba otsa [saanud]. (saama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas mineviku vormid on käes.')), {}),
      purpose(B.selfcheck('039_t_self', ['Ma räägin oma muuseumi-, kontserdi- või peokülastusest.', 'Ma saan aru reisiloost ja leian, kuidas kogemusest saab soovitus.', 'Ma valin õige mineviku: käisin, olen käinud, olin kuulnud.', 'Ma soovitan külalisele kohta tema soovide järgi ja põhjendan oma hinnangut.'], 'Soovitus antud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.writing('039_t_review', 'Kodus: soovitus reisifoorumis.', 'Kirjuta kodus 150–180 sõna reisifoorumisse: koht või sündmus, kus sa käisid, mis seal juhtus (minevik), mis oli elamus ja mis pettumus ning kellele ja miks sa seda soovitad. Kasuta kõiki kolme minevikku ja vähemalt kahte hinnangusõna.', [12, 16], ['käisin', 'olen', 'soovitan', 'väärt'], 3, 'g_use'), 'Sinu soovitust loevad inimesed, kes otsustavad, kuhu oma vaba päev minna.')), { task: 'W05', level: 3 }),
      tag(homeTask(purpose(B.speaking('039_t_home', 'Kodus: sõnavõtt (1 minut).', 'Salvesta 1 minut nagu koosolekul: minu soovitus külalisele (kaardi järgi).', [
        'Mis koht see on ja miks just see?',
        'Mis on sinu enda kogemus ja plaan B?',
      ], [60, 120]), 'See on vahehindamise sõnavõtu harjutus; õpetaja annab ühe nõu.')), { task: 'S16' }),
      homework('039_t_homework', ['1. Soovitus reisifoorumis, 150–180 sõna (ülesanne lehel).', '2. Sõnavõtt 1 minut, salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-040': {
    title: 'Vahehindamine 2 — tunnid 21–40',
    phases: {
      discover: { label: '1 Lugemine', slot: 1, subtitle: 'Vahehindamine 2, 1. tund: lugemine (45 min).' },
      practice: { label: '2 Kuulamine', slot: 2, subtitle: 'Vahehindamine 2, 1. tund: keeleosa ja kuulamine (50 min).' },
      transfer: { label: '3 Kirjutamine ja rääkimine', slot: 3, subtitle: 'Vahehindamine 2, 2. tund: kirjutamine ja rääkimine (80 min).' },
    },
    format: 'exam',
    assessment: true,
    canDo: 'Ma lahendan Harno B2 vormis lugemis- ja kuulamisülesandeid reisimise ja kultuuri teemal, kirjutan umbes 140-sõnalise kirja ja 180-sõnalise kokkuvõtte andmetest ning räägin 1 minuti oma soovitusest külalisele; kõrvallaused, kaudne kõneviis, ettevaatlik üldistus ja mineviku vormid on õiged.',
    // Vahehindamine 2 in Harno B2 form (v4 module exam, roadmap: 70 % in all, at least 60 % in writing and speaking): two
    // 90-minute lessons — reading (Avasta, 45 min) and the module's language part + listening (Harjuta, 15 + 35 min);
    // writing (60 min) and speaking with the module product (Kasuta, 15 + 5 min). Harno B2 gives R 70, L 40, W 80, S 20
    // min: every part here is a shorter version with the same task types (R1, R2a, R3, R4; L notices, L3, L4; W1, W2a;
    // S1, S2). Own texts on the module's content (the trip plan 036, the cancelled flight 037, customs 038, the guest's
    // visit 039) with threads to modules 5–7 (the conditional of regret, verb government, the essive of a role); timed by
    // the Harno part headers (timeEstimate.js harnoTimedMinutes, docs/COURSE_DESIGN_STATIONS.md §7.3).
    discover: [
      B.tip('040_d_how', 'Vahehindamine: lugemine (eksami vormis, 45 minutit)', 'Vahehindamine kestab kaks tundi ja kordab tunde 21–40. Esimeses tunnis on lugemine ning kuulamine koos keeleosaga, teises kirjutamine ja rääkimine. Lugemises on neli osa nagu Harno B2 eksamil, ainult lühemad. Tee kõik ilma sõnaraamatuta.', 'full'),
      tag(B.vocab('040_d_vocab', 'Tunnid 36–39: sõnad, mis aitavad', ['eelarve — бюджет', 'majutus — проживание', 'praam — паром', 'hüvitis — компенсация', 'kaebus — жалоба', 'komme — обычай', 'kohanema — приспосабливаться', 'elamus — впечатление', 'väärt — стоящий', 'soovitama — советовать'], '2'), { topic: ['hüvitis', 'komme'] }),
      PART('040_d_rpart', 'R', { minutes: 45, points: 30, tasks: 4, target: 70, note: 'Lugemisosa on Harno B2 vormis, lühemana (eksamil 70 minutit): neli ülesannet, 30 punkti. Vahehindamise eesmärk on vähemalt 21 punkti (70 %).' }),
      B.reading('040_d_read', 'Lugemine 1: arvamusartikkel.', 'Loe kõigepealt arvamusartikkel läbi ja vasta kahele küsimusele; osad 1 ja 2 on sama artikli kohta.', 'Turist omal maal', [
        '(A) Kui küsin sõpradelt, kus nad viimati puhkasid, kuulen kõige sagedamini Türgi, Egiptuse või Hispaania nime. Eestist räägitakse harvem, justkui oleks see koht, kus elatakse ja töötatakse, aga mitte koht, kus puhatakse. Ma mõistan seda: talv on pikk ja päike on meil kallis kaup. Kevadel vaatame töö juures lõunamaa pilte, aga oma saarte, rabade ja väikelinnade pilte vaatame harva. Minu kogemuses jäävad aga kõige kauemaks meelde just need reisid, mis algasid kodu lähedalt. Seepärast tahan seista turisti eest, kes avastab omaenda maad.',
        '(B) Statistika näitab, et ma ei ole üksi. Statistikaameti andmetel majutati 2026. aasta esimesel poolel Eesti majutusettevõtetes umbes 1,66 miljonit turisti, neist ligi 790 000 olid Eesti elanikud. Siseturiste oli aastaga 3 protsenti rohkem. Huvitav on ka see, kuhu inimesed sõidavad. Välisturistidest ööbis peaaegu kolm neljandikku Harjumaal, peamiselt Tallinnas. Eesti elanikud jagunesid palju ühtlasemalt: Harjumaale jäi neist umbes kolmandik, teised sõitsid Pärnumaale, Tartumaale ja mujale.',
        '(C) Kõige sagedamini kuulen vastuväidet, et Eestis puhata on kallis. Nädalavahetus Saaremaal maksvat sama palju kui odav lend lõunamaale. Kui aga kõik kulud kokku arvutada, on pilt teine: sõit lennujaama, pagasi lisatasu, söök lennujaamas ja hotell, mis on alati kaugemal, kui pildil tundus. Kodus Eestis ei maksa keegi kohvri eest lisatasu, ilusa ilmaga võib ööbida ka telgis ja eelarvesse jääb raha varuks. Isegi praamipilet maksab sageli vähem kui kohvri koht odavlennul. Lisaks ei pea kodus kartma, et lend tühistatakse ja puhkus algab lennujaama ootesaalis.',
        '(D) Teine põhjus on mõte, et oma maad tunneme niigi. Kas tõesti? Elasin Tallinnas kakskümmend aastat, enne kui jõudsin esimest korda Kihnu saarele. Olin saarest lugenud ainult kooliõpikust ja arvasin, et tean kõike. Esimene päev saarel oli aga nagu välisreis: teistsugune murre, teistsugused kombed ja inimesed, kes ei kiirustanud kuhugi. Sama tunde sain hiljem Setomaal ja Mulgimaal, kus iga küla tundus olevat omaette maailm. Mõistsin, et olin oma maad tundnud ainult kaardi järgi.',
        '(E) Kolmas põhjus on ilm. Eesti suvi ei luba kunagi midagi kindlat ja see hirmutab paljusid. Heal reisiplaanil on aga alati plaan B. Vihmase ilmaga saab minna muuseumi, ja neid on Eestis palju: suurtest, nagu Eesti Rahva Muuseum Tartus, kuni väikeste külamuuseumideni, kus perenaine räägib ise oma vanaema lugu. Muuseumiööl on paljud muuseumid lahti hilisõhtuni ja sissepääs on sageli tasuta. Ka vihmane päev metsas võib olla ilus, kui sul on hea jope.',
        '(F) Mida siis teha? Esiteks võiks iga pere proovida ühte Eesti reisi igal aastaajal. Teiseks tasub küsida soovitust kohalikelt, mitte ainult internetist: parimad kohad ei ole tihti üheski reitingus. Kolmandaks soovitan ööbida väikestes külalistemajades, kus pererahvas teab rohkem kui ükski reisijuht. Nii jõuab raha ka kohaliku pereni, mitte ainult suure hotelliketini. Neljandaks võtke kaasa lapsed. Kes on lapsena käinud laulupeol või metsamatkal, see tuleb sinna ka täiskasvanuna tagasi ja toob omakorda kaasa oma lapsed.',
        '(G) Ma ei väida, et välismaale ei tasu sõita. Reis võõrasse kultuuri õpetab palju, ka seda, kuidas oma kodu teise pilguga näha. Turist omal maal võidab aga kaks korda: ta puhkab ja õpib samal ajal oma kodu tundma. Kui me räägiksime Eesti reisidest sama uhkelt kui lõunamaa puhkusest, näeksid ka meie lapsed, et ilus maailm algab kodu lähedalt. Võib-olla ongi parim aasta selline, kus sõidad kord kaugele ja kord lähedale.',
        'Allikas: autori arvamus; arvud: Statistikaamet (13.08.2026).',
      ].join('\n\n'), [['Mida tahab autor öelda pealkirjaga „Turist omal maal”?', 'oma maad tasub avastada nagu turist|Eestis tasub reisida|oma maal reisimine on väärt'], ['Kuhu sina viiksid Eestis turisti, kes on siin esimest korda? Miks?']]),
      tag(B.choice('040_d_mc', 'Osa 1: vali õige vastus (6 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Miks räägitakse autori arvates Eestist kui puhkusekohast harvem?', 'Eestit nähakse elamise, mitte puhkamise kohana', 'Eestis ei ole huvitavaid kohti', 'Eestis on reisimine liiga keeruline', 'eestlased ei puhka kunagi'],
        ['Mida näitavad lõigu B arvud Eesti elanikest turistide kohta?', 'neid oli aastaga rohkem kui varem', 'neid oli rohkem kui välisturiste', 'nad kõik ööbisid Tallinnas', 'neid oli aastaga vähem kui varem'],
        ['Milline kulu jääb autori sõnul reisil Eestis tavaliselt ära?', 'pagasi lisatasu', 'majutus', 'söök', 'sõit sihtkohta'],
        ['Miks oli esimene päev Kihnus autori jaoks nagu välisreis?', 'murre ja kombed olid teistsugused', 'saarel räägiti ainult inglise keelt', 'sinna sai ainult lennukiga', 'seal oli väga palju turiste'],
        ['Mida soovitab autor vihmase ilma puhuks?', 'minna muuseumi', 'jääda koju', 'sõita lõunamaale', 'oodata päikest telgis'],
        ['Millise mõttega oleks autor tõenäoliselt nõus?', 'reis Eestis annab puhkuse ja teadmised korraga', 'välismaale ei tasu kunagi sõita', 'Eestis puhata on alati odavam', 'parimad kohad leiab internetist'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }),
      tag(B.table('040_d_para', 'Osa 2: väide ja lõik (8 punkti).', 'Leia iga väite 1–8 jaoks artikli lõik (A–G), kus see mõte on. Ühte lõiku sobib kaks väidet.', 'Väide, Lõik', [
        '1. Autor mõistab, miks paljud puhkavad lõunamaal. | [A]',
        '2. Välisturistid ja kodumaised turistid valivad eri maakondi. | [B]',
        '3. Odav lennupilet ei tähenda veel odavat reisi. | [C]',
        '4. Autor avastas osa oma maast alles täiskasvanuna. | [D]',
        '5. Halb ilm ei pea reisi ära rikkuma. | [E]',
        '6. Kohalikud teavad häid kohti, mida reitingud ei näita. | [F]',
        '7. Lapsepõlve reisid mõjutavad täiskasvanu valikuid. | [F]',
        '8. Ka välisreisil on oma väärtus. | [G]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }),
      tag(B.cloze('040_d_cloze', 'Osa 3: vali lünka sobiv vorm (10 punkti).', 'Reisija kirjutab reisifoorumisse arvustuse. Vali iga lünga neljast valikust see, mis sobib.', 'Arvustus: külalistemaja Saaremaal', [
        'Käisime augustis perega Saaremaal ja ööbisime külalistemajas, {*kus|kuhu|kust|mis} hommikusöök oli hinnas.',
        'Perenaise sõnul {*olevat|olema|olnud|olles} maja ehitatud juba üle saja aasta tagasi. Kui me kohale jõudsime, {*oli|on|oleks|olla} ta meile juba sauna kütnud.',
        'Saunas käimist {*peetakse|peab|pidav|pidama} Saaremaal peaaegu kohustuslikuks. Minu kogemuses {*on|olla|olevat|olles} väikesed külalistemajad hotellidest hubasemad.',
        'Ainus {*pettumus|pettunud|petma|pettumust} oli internet, mis ei töötanud. Kui ma {*oleksin|olen|olevat|olles} seda teadnud, oleksin võtnud kaasa raamatu.',
        'Huvitun {*ajaloost|ajalugu|ajaloole|ajalooks}, seepärast meeldis mulle Kuressaare linnus väga. Töötan ise {*giidina|giidiks|giid|giidile} ja tean, et nii head kohta leiab harva.',
        'Soovitan seda kohta kõigile, {*kes|keda|kellele|kelle} otsivad rahu ja vaikust.',
      ].join('\n\n'), 'g_notice'), { task: 'R03', harno: 'R3' }),
      tag(B.gaps('040_d_bank', 'Osa 4: vali lause (6 punkti).', 'Loe lugu „Kuidas me praamist maha jäime”. Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Eelmisel suvel otsustasime sõpradega sõita väikesele saarele, kuhu me polnud kunagi jõudnud. [Praamipiletid olime ostnud juba kuu aega varem.]',
        'Hommikul jäime aga liiklusummikusse ja jõudsime sadamasse viis minutit pärast väljumist. [Praam oli just kai äärest lahkunud ja meie vaatasime seda kaldalt.]',
        'Esimene mõte oli koju tagasi sõita. [Siis märkas sõber kassa juures teadet, et õhtul on veel üks reis.]',
        'Kassapidaja ütles, et meie piletid kehtivad ka õhtusele reisile. [Selleni oli aga jäänud kuus tundi.]',
        'Otsustasime aega mitte raisata ja läksime lähedal asuvasse külamuuseumi. [Seal rääkis vanaproua meile tund aega oma saare lugusid.]',
        'Saarele jõudsime alles hilisõhtul, väsinud, aga rõõmsad. [Nüüd ütleme, et see oli meie reisi parim viga.]',
      ], ['Praamipiletid olime ostnud juba kuu aega varem.', 'Praam oli just kai äärest lahkunud ja meie vaatasime seda kaldalt.', 'Siis märkas sõber kassa juures teadet, et õhtul on veel üks reis.', 'Selleni oli aga jäänud kuus tundi.', 'Seal rääkis vanaproua meile tund aega oma saare lugusid.', 'Nüüd ütleme, et see oli meie reisi parim viga.', 'Seepärast ostsime kohe uued ja palju kallimad piletid.'], 'full', 'g_read'), { task: 'R16', harno: 'R4' }),
    ],
    // the module's language part (outside Harno's parts, before the first header) and listening in Harno B2 form
    practice: [
      B.tip('040_p_how', 'Vahehindamine: keeleosa ja kuulamine (50 minutit)', 'Kuulamine on nagu Harno B2 eksamil, ainult lühem: teateid kuuled üks kord, intervjuud kaks korda ja kolmandat korda õige-vale väidete jaoks. Enne kuulamist on keeleosa: parandad päris sõnumeid ja ütled mõtte teisiti.', 'full'),
      B.tip('040_p_kpart', 'Keeleosa (15 minutit, 12 punkti)', 'Need on päris sõnumid ja laused tundidest 21–40. Paranda ja ütle teisiti nii, et adressaat saab sinust aru.', 'full'),
      B.errorfix('040_p_fix', 'Keeleosa A: paranda sõnum enne saatmist (6 punkti).', 'Reisikaaslane palub sul tema sõnumid enne saatmist üle vaadata. Igas sõnumis on üks viga: kirjuta sõnum õigesti.', [
        ['See on linn, kus me sõidame igal suvel.', 'See on linn, kuhu me sõidame igal suvel.|See on linn, kuhu me igal suvel sõidame.'],
        ['Teenindaja sõnul olevat lend tühistanud.', 'Teenindaja sõnul olevat lend tühistatud.'],
        ['Eestlasi peetakse sageli kinnised.', 'Eestlasi peetakse sageli kinnisteks.'],
        ['Ma olen käinud seal eelmisel suvel.', 'Ma käisin seal eelmisel suvel.|Käisin seal eelmisel suvel.'],
        ['Minu kogemuses naabrid on väga abivalmid.', 'Minu kogemuses on naabrid väga abivalmid.'],
        ['Ma töötan juba viis aastat müüjaks.', 'Ma töötan juba viis aastat müüjana.|Töötan juba viis aastat müüjana.'],
      ]),
      B.transformation('040_p_trans', 'Keeleosa B: ütle teisiti (6 punkti).', 'Ütle sama mõte uuesti nii, et kasutad sulgudes antud sõna või vormi.', [
        ['Me ööbisime külalistemajas. Seal oli saun.', 'kus', 'Me ööbisime külalistemajas, kus oli saun.|Ööbisime külalistemajas, kus oli saun.'],
        ['Teenindaja väitis: „Kohver jäi Riiga.”', 'olevat', 'Kohver olevat jäänud Riiga.|Teenindaja sõnul olevat kohver jäänud Riiga.|Teenindaja väitel olevat kohver jäänud Riiga.'],
        ['Paljud arvavad, et saunakutse on usalduse märk.', 'peetakse', 'Saunakutset peetakse usalduse märgiks.'],
        ['Ma ei teadnud, et praam väljub nii vara, seepärast jäin hiljaks.', 'kui ma oleksin teadnud', 'Kui ma oleksin teadnud, et praam väljub nii vara, ei oleks ma hiljaks jäänud.|Kui ma oleksin teadnud, et praam väljub nii vara, poleks ma hiljaks jäänud.|Kui ma oleksin teadnud, et praam väljub nii vara, ei oleks ma jäänud hiljaks.'],
        ['Seda muuseumi tasub külastada.', 'väärt', 'See muuseum on külastamist väärt.|Muuseum on külastamist väärt.'],
        ['Palun makske mulle hotelli kulu tagasi.', 'hüvitage', 'Palun hüvitage mulle hotelli kulu.|Palun hüvitage mulle hotelli kulud.'],
      ]),
      PART('040_p_lpart', 'L', { minutes: 35, points: 23, tasks: 3, target: 70, note: 'Kuulamisosa on Harno B2 vormis, lühemana (eksamil 35–40 minutit, siin kolm ülesannet neljast): 23 punkti. Vahehindamise eesmärk on vähemalt 17 punkti (70 %).' }),
      B.listening('040_p_notes', 'Kuulamine 1: lühikesed teated (6 punkti).', 'Neli teadet lennujaamast, sadamast, muuseumist ja festivalilt kõlavad ainult üks kord. Kirjuta lünka 1–2 sõna.', [
        '1. Tähelepanu! Lennu Tallinn–Amsterdam väljumine hilineb umbes kaks tundi. Reisijad saavad infoletist toidutalongi. Palun jälgige tablood.',
        '2. Tugeva tuule tõttu on täna pärastlõunased praamireisid saarele tühistatud. Piletiraha makstakse tagasi. Järgmine praam väljub homme kell üheksa.',
        '3. Muuseumiööl on meie muuseum avatud kella kuuest õhtul kuni üheteistkümneni. Sissepääs on tasuta, aga giidiga ringkäigule tuleb registreeruda.',
        '4. Festivali külastajad! Lossimägede telkimisala on täis. Lähim vaba telkimiskoht on järve ääres, kahe kilomeetri kaugusel. Sinna sõidab tasuta buss iga poole tunni järel.',
      ], [
        'Amsterdami lend hilineb umbes [kaks tundi|kaks|2 tundi].',
        'Infoletist saavad reisijad [toidutalongi|talongi].',
        'Tühistatud praamireiside eest makstakse tagasi [piletiraha|raha].',
        'Järgmine praam väljub homme kell [üheksa|9].',
        'Muuseumi giidiga ringkäigule tuleb [registreeruda].',
        'Uude telkimiskohta sõidab buss iga [poole tunni|pool tundi|30 minuti] järel.',
      ]),
      tag(B.listening('040_p_listen', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Kuula intervjuud kaks korda. Täida lausete lüngad 1–2 sõnaga.', [
        'Saatejuht: Tere! Suvi on läbi ja paljud reisijad otsivad nüüd abi. Stuudios on Euroopa Tarbijakeskuse nõustaja Reet Saar. Reet, millega teie poole kõige sagedamini pöördutakse?',
        'Reet: Kõige rohkem kaebusi on lendude kohta: lend jäi ära või hilines mitu tundi. Teisel kohal on majutus, mis ei vasta kirjeldusele, ja kolmandal autorent.',
        'Saatejuht: Mida peaks reisija kõigepealt tegema?',
        'Reet: Kõigepealt tuleb kirjutada firmale endale. Paljud helistavad ja vaidlevad telefonis, aga kõne ei jää kuhugi alles. Kirjalik kaebus on tõend.',
        'Saatejuht: Mida kirja panna?',
        'Reet: Kuupäev, broneeringu number, mis juhtus ja mida te nõuate. Lisage fotod ja kviitungid. Majutuse puhul soovitan tuba pildistada kohe saabudes, enne kui asjad lahti pakite.',
        'Saatejuht: Ja kui kohver jääb maha?',
        'Reet: Siis täitke lennujaamas kohe kahjuakt. Hilinenud kohvri kuludest tuleb lennufirmale teatada kahekümne ühe päeva jooksul. Paljud jäävad ilma ainult sellepärast, et ootavad liiga kaua.',
        'Saatejuht: Kas lennufirmad maksavad hüvitist kergesti?',
        'Reet: Mitte alati. Sageli väidetakse, et põhjus oli erakorraline, näiteks torm. Siis tasub kontrollida, kas teistel lennufirmadel oli samal ajal probleeme.',
        'Saatejuht: Kas teie abi maksab midagi?',
        'Reet: Ei, meie abi on tarbijale tasuta. Tingimus on see, et firma asub teises Euroopa Liidu riigis ja te olete talle juba kirjutanud.',
        'Saatejuht: Aitäh, Reet!',
      ], [
        'Kõige rohkem kaebusi on [lendude] kohta.',
        'Teisel kohal on majutus, mis ei vasta [kirjeldusele].',
        'Kolmandal kohal on kaebused [autorendi] kohta.',
        'Telefonikõne ei jää alles, aga kirjalik kaebus on [tõend].',
        'Kirjale tuleb lisada fotod ja [kviitungid].',
        'Majutuse tuba soovitab nõustaja pildistada kohe [saabudes|saabumisel|kohale jõudes].',
        'Hilinenud kohvri kuludest tuleb teatada [kahekümne ühe|21] päeva jooksul.',
        'Lennufirmad väidavad sageli, et põhjus oli [erakorraline].',
        'Nõustaja abi on tarbijale [tasuta].',
      ]), { voice: 'interview', task: 'L04', harno: 'L3' }),
      tag(B.truefalse('040_p_tf', 'Kuulamine 3: õige või vale? (8 punkti)', 'Kuula intervjuud kolmandat korda. Otsusta iga väite kohta: õige või vale.', [
        ['Kõige rohkem kaebusi on autorendi kohta.', false],
        ['Nõustaja soovitab kõigepealt firmaga telefonis vaielda.', false],
        ['Kirjas peab olema ka broneeringu number.', true],
        ['Tuba tasub pildistada alles enne lahkumist.', false],
        ['Paljud jäävad hüvitisest ilma, sest ootavad liiga kaua.', true],
        ['Kui lennufirma nimetab tormi, tasub kontrollida teiste lendude olukorda.', true],
        ['Tarbijakeskuse abi eest tuleb maksta väike tasu.', false],
        ['Tarbijakeskus aitab, kui firma asub teises ELi riigis ja talle on juba kirjutatud.', true],
      ], 'full'), { task: 'L05', harno: 'L4' }),
      B.rubric('040_p_self', 'Minu punktid.', 'Loe kokku oma punktid.', ['Lugemine: … / 30 punkti (osa 1 – 6, osa 2 – 8, osa 3 – 10, osa 4 – 6).', 'Kuulamine: … / 23 punkti (teated – 6, intervjuu – 9, õige/vale – 8).', 'Keeleosa: … / 12 punkti (sõnumid – 6, ütle teisiti – 6).', 'Läbitud: kokku vähemalt 70 % ja üheski osas mitte 0 punkti.']),
    ],
    // writing and speaking in Harno B2 form; the speaking talk is the module's product
    transfer: [
      B.text('040_t_situation', 'Vahehindamine: kirjutamine ja rääkimine (eksami vormis)', 'See leht on nagu Harno B2 eksami kirjutamise ja rääkimise osa, ainult lühem. Kirjutad külalistemajale kirja ja teed joonise põhjal kokkuvõtte. Sõnavõtus esitled mooduli tulemust: oma soovitust külalisele, mille plaani paned enne kirja.'),
      // the module's product (docs/COURSE_DESIGN_STATIONS.md §7): the learner's recommendation, built in 036–039
      B.planning('040_t_product', 'Mooduli tulemus: minu soovitus külalisele.', 'Võta tunnis 39 täidetud kaart ja lisa sinna iga mooduli tunni tulemus.', ['Mis sihtkoht või sündmus see on ja kuidas sinna jõuab? (tund 36: koht, kus …; eelarve)', 'Mis võib reisil valesti minna ja mida siis teha? (tund 37: hüvitis, kaebus)', 'Mida peaks külaline kommete kohta teadma? (tund 38: sageli, minu kogemuses)', 'Mis on minu enda kogemus ja hinnang? (tund 39: käisin, olen käinud, väärt)']),
      PART('040_t_wpart', 'W', { minutes: 60, points: 25, tasks: 2, target: 60, note: 'Kirjutamine on Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja kokkuvõtte eest 15 punkti; vahehindamise eesmärk on vähemalt 15 punkti (60 %).' }),
      tag(B.letter('040_t_letter', 'Kirjutamine 1: kiri külalistemajale (umbes 140 sõna).', 'Sinu pere tahab augustis kaheks ööks tulla Saaremaale ühte külalistemajja. Kirjuta perenaisele: kes te olete, millal ja mitu inimest tuleb, mida soovite (hommikusöök, parkimine, lapsevoodi või muu), ning küsi hinda ja tühistamise tingimusi.', 'Lugupeetud perenaine!', 'Lugupidamisega', [125, 144]), { task: 'W13', harno: 'W1' }),
      B.chart('040_t_chart', 'Kus ööbisid majutatud turistid 2026. aasta I poolaastal? (%)', { kind: 'bar', unit: '%', series: ['Eesti elanikud', 'Välisturistid'], rows: ['Harjumaa | 33 | 74', 'Pärnumaa | 14 | 11', 'Tartumaa | 11 | 7', 'Muu Eesti | 42 | 8'], source: 'Statistikaamet, „Esimesel poolaastal majutati 4% rohkem turiste kui aasta varem” (13.08.2026)' }),
      tag(B.writing('040_t_summary', 'Kirjutamine 2: kokkuvõte andmetest (umbes 180 sõna).', 'Kirjuta joonise põhjal kokkuvõte: mis on peamine, kuidas erinevad Eesti elanike ja välisturistide valikud ning sinu kommentaar — mis võiks olla põhjus ja kas väiksemad kohad peaksid välisturiste rohkem kutsuma.', [14, 18], ['joonisel', 'võrreldes', 'seevastu', 'minu arvates'], 3), { task: 'W15', harno: 'W2a' }),
      PART('040_t_spart', 'S', { minutes: 15, points: 25, tasks: 2, target: 60, note: 'Rääkimine on Harno B2 vormis, lühemana (eksamil 20 minutit). Sõnavõtu eest saab 10 ja arutelu eest 15 punkti; vahehindamise eesmärk on vähemalt 15 punkti (60 %).' }),
      tag(B.speaking('040_t_present', 'Rääkimine 1: sõnavõtt seminaril (1 minut).', 'Teemakaart: keelekursuse seminaril soovitab igaüks külalisele ühe koha või sündmuse Eestis. Mõtle 2 minutit oma kaardi järgi, räägi 1 minut, siis vasta paarilise küsimusele.', ['Mis koht, näitus, etendus või sündmus see on ja miks just see?', 'Kuidas sinna jõuab ja mis see maksab?', 'Mis on sinu enda kogemus ja hinnang?', 'Paariline küsib: „Mis siis, kui sajab vihma?”', 'Kas turist peaks kohalikke kombeid ette uurima või õppima neid kohapeal? Miks?', 'Mis teeb reisi sinu jaoks meeldejäävaks?'], [90, 120], ['Tahaksin teile soovitada …', 'Ma käisin seal …', 'Kui ilm on halb, siis …']), { task: 'S16', harno: 'S1' }),
      tag(B.rolecards('040_t_debate', 'Rääkimine 2: arutelu argumendikaartidega.', 'Lugege oma kaarti ja öelge alguses oma arvamus. Arutage siis 4 minutit ja jõudke ühise seisukohani.',
        'Kaart A (poolt). Teema: kas Eesti linnad peaksid saama turistidelt turismimaksu küsida? Argumendid: Riias maksab turist ühe öö eest 1 euro ja edaspidi 2 eurot, Vilniuses ja Kaunases 2 eurot; turistid kasutavad linna teenuseid ja tänavaid; raha võiks minna muuseumidele ja korrashoiule. Lisa oma näide.',
        'Kaart B (vastu). Teema: kas Eesti linnad peaksid saama turistidelt turismimaksu küsida? Argumendid: reis läheb kallimaks ja osa turiste võib minna mujale; suvel on hotellid niigi täis, raske on talvel; seadus seda praegu ei luba ja puhkekorterid ei ole kõik registris. Lisa oma näide.',
        ['Minu arvates …', 'Näiteks Riias …', 'Ma saan aru, aga …'], ['Ma ei ole päris nõus, sest …', 'Teisalt …', 'Kas võiksime leida kompromissi, et …?']), { task: 'S17', harno: 'S2' }),
      B.rubric('040_t_rubric', 'Hindamine (Harno B2 vorm).', 'Märgi, mis on täidetud.', ['Kiri: kes sa oled, kuupäevad ja soovid, küsimused hinna ja tingimuste kohta, sobiv pöördumine ja toon, umbes 140 sõna (10 punkti).', 'Kokkuvõte: peamine suundumus, võrdlus arvudega, üldistus ja oma põhjendatud kommentaar, umbes 180 sõna (15 punkti).', 'Sõnavõtt: koht, kogemus ja plaan B 1 minutiga, vastus küsimusele (10 punkti).', 'Arutelu: põhjendasin näitega, reageerisin paarilisele, jõudsime ühisele seisukohale (15 punkti).']),
      B.selfcheck('040_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, kokkuvõte 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 70 %, kirjutamises ja rääkimises vähemalt 60 %.', 'Ma tean, mida enne järgmist moodulit korrata.'], 'Vahehindamine 2 läbitud'),
    ],
  },
};

// the explanations of the v4 blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  // 036
  '036_d_read': [
    '1. lõik: „jätavad eelarvest umbes 10 protsenti varuks”.',
    '2. lõik: „kestab praamisõit umbes pool tundi”.',
    '2. lõik: „ilma broneeringuta auto jääb üldisesse järjekorda”.',
    '3. lõik: RMK telkimiskohti „saab kasutada tasuta”.',
    '3. lõik: metsamaja „tuleb ette broneerida”.',
    '4. lõik: „kui lend jääb ära või kohver kaob, kaart ei aita”.',
    '4. lõik: „tasub tellida Tervisekassast Euroopa ravikindlustuskaart”.',
    '4. lõik: „Euroopa Liidus saab reisida ka ID-kaardiga”.',
  ],
  '036_p_notes': [
    'Kus on hommikusöök? → külalistemajas, kus …',
    'Kuhu buss läheb? → Kuressaarde, kuhu …',
    'Mida naaber laenas? → täissihitis: telgi, mille …',
    'Kelle juures ööbime? → sõber, kelle juures …',
    'Kelle (mille) piletid? → praamiga, mille piletid …',
    'Kellega on lõbus? → õde, kellega …',
    'Kust on vanalinna kümme minutit? → rand, kust …',
  ],
  '036_t_budget': [
    'Buss 25 € × 2 inimest × 2 suunda = 100 € + öö 70 € = 170 €.',
    '200 € − 170 € = 30 €.',
    'Kütus 50 € + telkimiskoht 0 € = 50 €.',
    'Buss 25 € × 4 = 100 € + hostel 50 € = 150 €.',
    'Buss 35 € × 4 = 140 € + hostel 50 € = 190 €.',
  ],
  '036_t_exit': [
    'sõitma kuhu? → kuhu.',
    'käima kellega? → kellega.',
    'kelle või mille hind? → omastav: mille.',
  ],
  // 037
  '037_d_voice': [
    'Natalja: „Meie lend Berliini tühistati.”',
    'Natalja: „lend olevat tühistatud tormi tõttu”.',
    'Natalja: „tablool oli põhjuseks kirjas „tehnilistel põhjustel””.',
    'Natalja: „uut lendu homme hommikul kell seitse”.',
    'Natalja: „Hotell maksis üheksakümmend eurot.”',
    'Natalja: „ma saavat selle kätte alles Berliinis”.',
  ],
  '037_p_letter': [
    'Fakt minevikus, keegi tegi: tühistati (umbisikuline lihtminevik).',
    'Teenindaja sõnul + kaudne kõneviis: olevat (tühistatud).',
    'Ilmateade on fakt, mida Natalja ise teab: ei olnud, mitte -vat.',
    'Fakt, keegi tegi: pakuti.',
    'Töötaja väide, millesse Natalja ei usu: ei olevat.',
    'Viisakas nõue käskivas kõneviisis: hüvitage.',
    'Viisakas küsimus tingivas: Kas oleks võimalik …?',
    'Aja väljend: kahe nädala jooksul (omastav + jooksul).',
  ],
  '037_t_exit': [
    'Kohver kadus ise: olevat + -nud → kadunud.',
    'Keegi tühistas: olevat + -tud → tühistatud.',
    'Viisakas nõue (teie): hüvitage.',
  ],
  // 038
  '038_d_radio': [
    'Vale: „Esimestel kuudel meeldis mulle kõik.”',
    'Tamara: „kolleegid ei küsinud kunagi mu pere kohta ja ma tundsin end väga üksikuna”.',
    'Vale: „vaikus bussis ei ole ebaviisakus, vaid austus”.',
    'Tamara: „Ma sain aru, et see on usalduse märk.”',
    'Mart: „Tallinnas tundusid eestlased mulle esimestel nädalatel külmad.”',
  ],
  '038_p_soft': [
    'pidama keda milleks → eestlasi (osastav) … kinnisteks (saav, mitmus).',
    'Hilinemist (osastav) peetakse ebaviisakaks (saav).',
    '„alati” → „enamasti”: mitte kõik, vaid enamik.',
    '„kõik” → „paljud”.',
    'Minu kogemuses + tegusõna teisel kohal: on eestlased.',
    'Võrreldes Eestiga + tegusõna teisel kohal: hilinetakse.',
    '„mitte kunagi” → „harva”: pehmem üldistus.',
    'sõltuma millest → sellest, kas …',
  ],
  '038_t_exit': [
    'Umbisikuline: peetakse (keegi peab).',
    'pidama milleks → saav: ebaviisakaks.',
    'Minu kogemuses + tegusõna teisel kohal: on.',
  ],
  // 039
  '039_d_story': [
    'Ei olnud käinud → kolleegi pakkumine: ütles jah.',
    'Suurkontsert → piletid olid välja müüdud.',
    'Rongkäik → inimesed rahvariietes ja pärgadega.',
    'Üle 30 000 laulja → nii suurt koori ei olnud ta näinud.',
    'Vanaproua laulis kaasa → ta oli käinud laulupeol lapsest saati.',
    'Väsinud, aga õnnelik → järgmine kord lastega. Üle jääb lause vihmast: kontsert ei jäänud pooleli.',
  ],
  '039_p_museum': [
    'Kogemus, aeg ei ole tähtis: oled käinud.',
    'Aeg on teada (möödunud suvel): käisin.',
    'Enne teist minevikku (enne seda): olin lugenud.',
    'Aeg on teada, keegi tegi: avati.',
    'Juhtus enne kohalejõudmist: oli alanud.',
    'Eitus lihtminevikus: ei jõudnud.',
    'Kogemus praeguseni (sellest ajast): olen soovitanud.',
  ],
  '039_t_voice': [
    'Nadja: „Mulle meeldivad väga muusika ja ajalugu.”',
    'Nadja: Kaspar „tahab kõige rohkem laevu näha”.',
    'Nadja: „sõidame igal pool bussiga”.',
    'Nadja: „umbes sada eurot”.',
    'Nadja: „Kaspar kaob kergesti ära”.',
    'Nadja: „kui sajab vihma, tahaksin pojaga olla kuskil toas”.',
  ],
  '039_t_exit': [
    'Kogemus, aeg ei ole tähtis: olen käinud.',
    'Aeg on teada (eelmisel suvel): käisime.',
    'Enne teist minevikku: olid … saanud.',
  ],
  // 040
  '040_d_read': [
    '(G) lõik: „Turist omal maal võidab aga kaks korda” — oma maad tasub avastada.',
    'Sinu oma vastus: õpetaja vaatab, kas põhjendad oma valikut.',
  ],
  '040_d_mc': [
    '(A) lõik: Eesti on koht, „kus elatakse ja töötatakse, aga mitte koht, kus puhatakse”.',
    '(B) lõik: „Siseturiste oli aastaga 3 protsenti rohkem.”',
    '(C) lõik: „Kodus Eestis ei maksa keegi kohvri eest lisatasu.”',
    '(D) lõik: „teistsugune murre, teistsugused kombed”.',
    '(E) lõik: „Vihmase ilmaga saab minna muuseumi.”',
    '(G) lõik: „ta puhkab ja õpib samal ajal oma kodu tundma”.',
  ],
  '040_d_para': [
    '(A): „Ma mõistan seda: talv on pikk.”',
    '(B): välisturistid Harjumaal, Eesti elanikud „ühtlasemalt”.',
    '(C): kulud „kokku arvutada, on pilt teine”.',
    '(D): „Elasin Tallinnas kakskümmend aastat, enne kui jõudsin …”',
    '(E): „Heal reisiplaanil on aga alati plaan B.”',
    '(F): „parimad kohad ei ole tihti üheski reitingus”.',
    '(F): „Kes on lapsena käinud …, see tuleb sinna ka täiskasvanuna tagasi.”',
    '(G): „Reis võõrasse kultuuri õpetab palju.”',
  ],
  '040_d_cloze': [
    'Kus oli hommikusöök? → kus.',
    'Perenaise sõnul + kaudne kõneviis: olevat (ehitatud).',
    'Enne kohalejõudmist: oli … kütnud (enneminevik).',
    'pidama milleks, umbisikuline: peetakse … kohustuslikuks.',
    'Minu kogemuses + tavaline tegusõna teisel kohal: on.',
    'Lause alus nimetavas: pettumus.',
    'Kahetsus minevikus: Kui ma oleksin teadnud, oleksin võtnud.',
    'huvituma millest → ajaloost.',
    'Roll: olev kääne — giidina.',
    'Kes otsivad? → kes (nimetav, alus).',
  ],
  '040_d_bank': [
    'Otsus sõita → piletid olid ostetud varem.',
    'Viis minutit hiljem → praam oli just lahkunud.',
    'Esimene mõte → aga siis märkas sõber teadet.',
    'Piletid kehtivad → aga oodata tuli kuus tundi.',
    'Külamuuseum → vanaproua rääkis lugusid.',
    'Hilisõhtul rõõmsad → parim viga. Üle jääb lause uutest piletitest: vanad piletid kehtisid.',
  ],
  '040_p_fix': [
    'sõitma kuhu → kuhu.',
    'Keegi tühistas: olevat + -tud → tühistatud.',
    'pidama milleks → saav: kinnisteks.',
    'Aeg on teada (eelmisel suvel) → lihtminevik: käisin.',
    'Minu kogemuses + tegusõna teisel kohal: on naabrid.',
    'Roll või amet: olev kääne — müüjana.',
  ],
  '040_p_trans': [
    'Seal = selles majas → kus.',
    'Teise väide minevikus: olevat + -nud → olevat jäänud.',
    'pidama mida milleks: saunakutset … märgiks.',
    'Kahetsus: Kui ma oleksin teadnud …, ei oleks ma … jäänud.',
    'väärt + osastav -mist: külastamist väärt.',
    'Viisakas nõue: hüvitage.',
  ],
  '040_p_notes': [
    'Teade 1: „hilineb umbes kaks tundi”.',
    'Teade 1: „saavad infoletist toidutalongi”.',
    'Teade 2: „Piletiraha makstakse tagasi.”',
    'Teade 2: „Järgmine praam väljub homme kell üheksa.”',
    'Teade 3: „giidiga ringkäigule tuleb registreeruda”.',
    'Teade 4: „buss iga poole tunni järel”.',
  ],
  '040_p_listen': [
    'Reet: „Kõige rohkem kaebusi on lendude kohta.”',
    'Reet: „majutus, mis ei vasta kirjeldusele”.',
    'Reet: „ja kolmandal autorent”.',
    'Reet: „Kirjalik kaebus on tõend.”',
    'Reet: „Lisage fotod ja kviitungid.”',
    'Reet: „pildistada kohe saabudes”.',
    'Reet: „kahekümne ühe päeva jooksul”.',
    'Reet: „Sageli väidetakse, et põhjus oli erakorraline.”',
    'Reet: „meie abi on tarbijale tasuta”.',
  ],
  '040_p_tf': [
    'Vale: kõige rohkem kaebusi on lendude kohta.',
    'Vale: „Kõigepealt tuleb kirjutada firmale endale.”',
    'Õige: „Kuupäev, broneeringu number …”',
    'Vale: „kohe saabudes, enne kui asjad lahti pakite”.',
    'Õige: „Paljud jäävad ilma ainult sellepärast, et ootavad liiga kaua.”',
    'Õige: „tasub kontrollida, kas teistel lennufirmadel oli samal ajal probleeme”.',
    'Vale: „meie abi on tarbijale tasuta”.',
    'Õige: „firma asub teises Euroopa Liidu riigis ja te olete talle juba kirjutanud”.',
  ],
};

// a v4 block that left the sheet: hidden with its reason, its old explanation kept (v5 §4)
const V4_BLOCKS = Object.fromEntries(Object.values(V4).flatMap((l) => ['discover', 'practice', 'transfer'].flatMap((p) => l[p] || [])).map((b) => [b.id, b]));
const retire = (id, reason) => {
  const b = V4_BLOCKS[id];
  if (!b) throw new Error(`module08: v4 plokki ${id} ei ole`);
  return hide(OLD_WHY[id] ? why(b, OLD_WHY[id]) : b, reason);
};

export const LESSONS = withShapes({
  'b1b2-036': {
    title: 'Nädalavahetus 200 euroga — kuhu sõidame?',
    phases: grammar('Kordamine: koht, kus …; linn, kuhu …; telk, mille … · B2: kõrvallause terve mõtte kohta (…, mis tähendab, et …; …, mistõttu …) ja kaassõnaga (mille eest, mille järel, mille puhul, kelle jaoks)'),
    format: 'project',
    topic: 'freetime',
    canDo: 'Ma loen umbes 450-sõnalist artiklit nädalavahetuse reisi eelarvest ja järeldan autori hoiaku, lepin reisikaaslasega kokku plaani ja kompromissi ka siis, kui ta ütleb midagi ootamatut, ning kirjutan talle umbes 140-sõnalise kirja.',
    teacherPage: {
      goal: 'Холодная задача устно, статья о бюджете поездки (≈ 450 слов), придаточное ко всей мысли (mis tähendab, et; mistõttu), договорённость с попутчиком; дома письмо 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; статья — абзацы 1–4 и вопросы 1–5; станция 3 — правило и сообщение попутчикам, черновик 5 мин, уголок произношения дома; договорённость без третьего препятствия.',
      hook: '«Väide: kõige parem puhkus on see, mille jaoks ei pea kaugele sõitma.» Ученик 2 минуты думает (можно записать слова), потом говорит 1 минуту. Это холодная задача модуля (устно; модуль 7 мерил письмо): не помогайте, не давайте фраз, не исправляйте. Запишите заметки — в уроке 040 ученик говорит параллельную задачу в тех же условиях.',
      plan: [
        '0–5: станция 1 — холодная задача: 2 минуты подумать, 1 минута речи без помощи; заметки сохраните до 040',
        '5–25: станция 2 — 10 слов + 3 слова повторения: kokkulepe, võrdlema, ettepanek (2 мин), схема и картинка «куда уходят деньги» (3 мин), статья (8 мин), 7 вопросов, из них 3 на вывод (7 мин)',
        '25–50: станция 3 — kus / kuhu / kust одной строкой, B2: придаточное ко всей мысли (mis tähendab, et; mistõttu) и mis/kes с послелогом (4 мин); сообщение попутчикам с 8 пропусками без банка (6 мин); уголок произношения: пауза на запятой (5 мин); черновик письма в классе, 10 мин, отзыв по одному критерию',
        '50–70: станция 4 — договорённость с попутчиком со скрытой информацией: 3 мин заметки + 6–8 мин, карточка поддержки по желанию; выход: 30 секунд — общий план (3 мин); самопроверка (2 мин)',
        '70–75: домашнее задание: закончить письмо (130–150 слов), голосовое 1 мин, Harjuta → moodul 8',
        'Kui aega jääb (75–90): план Б — в пятницу вечером объявили шторм, паромы могут не ходить; новая цель за 5 минут и отмена брони',
      ],
      sources: 'Статья «Kuhu kaob nädalavahetuse raha?» — учебный текст KeeleSepp, без точных цен и статистики. Общие факты: у RMK сотни бесплатных мест для костра и палатки (мусор забрать с собой); летом паром с машиной лучше бронировать заранее (praamid.ee), без брони — общая очередь. Попутчик и его карточка — учебная ситуация.',
      groups: 'Холодная задача — каждый сам. Статья — каждый сам, вопросы на вывод сравнивают в паре. Станция 4: пары «я — попутчик», карточку попутчика даёте вы; в 1:1 попутчик — вы.',
      errors: [
        '«Praam jäi ära, mis tähendab, et me ootasime» — можно, но чаще «…, mistõttu pidime ootama» (mistõttu = и поэтому; после него обычный порядок придаточного).',
        '«Külalistemaja, mis eest me maksime» → «…, mille eest me maksime» (maksma mille eest — родительный + eest).',
        '«Reis, millest järel …» → «Reis, mille järel …» (послелог järel требует родительного: mille).',
        '«Ta ütles, et raha ei jätku mis tähendab …» → запятая перед mis: «…, mis tähendab, et …».',
      ],
      notes: [
        'Холодная задача — исходная точка модуля по речи. Отметьте: позиция в первом предложении, причина с примером, контраргумент, связки, 2–3 повторяющиеся ошибки. В 040 ученик говорит параллельную задачу (040_t_cold), вы сравниваете.',
        'kus / kuhu / mille (B1) — повтор одной строкой. Цель B2 — придаточное, которое относится не к слову, а ко всей мысли (…, mis tähendab, et …; …, mistõttu …), и mis / kes с послелогом (mille eest, mille järel, kelle jaoks). Это язык объяснения плана: что из чего следует.',
        'Ученику без денег на поездку: «поездка в соседний город на день» или «если бы у тебя было 200 евро»; пенсионеру — с внуками; студенту — с другом. Цены не превращать в математику: важно, на что уходят деньги и где компромисс. Обратная связь, 2–3 цели: следствие через mis tähendab / mistõttu; компромисс с условием; спокойная реакция на неожиданное.',
      ],
    },
    discover: [
      station(inLesson(teach(tag(purpose(B.speaking('036_d_cold', 'Külm algus: üks minut ilma abita.', 'Väide: „Kõige parem puhkus on see, mille jaoks ei pea kaugele sõitma.” Mõtle 2 minutit, siis räägi 1 minut: kas oled nõus? Fraase ei anta.', [
        'Kas oled väitega nõus, osaliselt nõus või ei ole nõus?',
        'Mis on sinu peamine põhjus? Too üks näide oma elust.',
        'Mida ütleks keegi, kes arvab teisiti, ja mida sina talle vastaksid?',
      ], [60, 90]), 'Õpetaja paneb kirja, kuidas sa praegu räägid; mooduli kontrollis räägid samadel tingimustel uuest väitest ja võrdlete.'), { task: 'S16', fluency: true, harno: 'S1' }),
      'Mooduli külm ülesanne (algtase), 5 minutit, suuliselt (moodul 7 mõõtis kirjutamist, moodul 8 mõõdab rääkimist). Ära aita, ära anna fraase ega paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu sidendit (seetõttu, samas …) ja 2–3 korduvat viga. Hoia märkmed alles: tunnis b1b2-040 räägib õppija paralleelse ülesande samades tingimustes (kontrolli rääkimise 1. osa) ja te võrdlete. Üks-ühele: sina oled kuulaja; pärast kõnet küsi ainult „Miks?”.')), 1, 5),
      station(withReview(tag(B.vocab('036_d_vocab', 'Tunni sõnad.', ['eelarve — бюджет', 'majutus — проживание', 'ööbima — ночевать', 'broneerima — бронировать', 'praam — паром', 'telkimiskoht — место для палатки', 'varu — запас', 'kulu — расход', 'kompromiss — компромисс', 'loobuma (millest) — отказаться (от чего)']), { topic: ['eelarve', 'majutus', 'telkimiskoht'] }), ['kokkulepe', 'võrdlema', 'ettepanek']), 2, 20),
      purpose(B.diagram('036_d_scheme', 'mind', { title: 'Skeem: kuhu kaob nädalavahetuse raha?', instruction: 'Pärast lugemist lisa igale harule üks mõte tekstist: mis on seal suur kulu ja kus saab kokku hoida? Siis märgi oma reisi kõige suurem kulu.', center: 'Kaks päeva, kaks inimest', nodes: 'Sõit\n- buss, auto või praam\n- pilet varakult\nÖöbimine\n- külalistemaja, telk\n- hommikusöök hinnas?\nVäikesed kulud\n- parkimine, kohv, jäätis\n- varu umbes kümnendik\nKokkulepe\n- mis on mulle tähtis\n- millest loobun' }, 'full', 'g_read'), 'Skeem aitab sul tekstist leida, kus raha kaob ja kus sünnib kompromiss.'),
      why(teach(tag(purpose(B.reading('036_d_text', 'Loe artiklit.', 'Loe artiklit reisi eelarvest (umbes 8 minutit) ja vasta küsimustele. Küsimustes 5–7 järelda vastus ja näita lauset, millele see toetub.', 'Kuhu kaob nädalavahetuse raha?', [
        'Reede õhtul on plaan lihtne: kaks päeva, kaks inimest ja kakssada eurot. Pühapäeva õhtuks on rahakott aga tühi ja keegi ei mäleta täpselt, kuhu raha läks. Reisikonsultandid kuulevad seda lugu igal suvel. Nende sõnul ei lähe raha suurtele kuludele, mida kõik oskavad ette näha, vaid väikestele, millele keegi ei mõelnud.',
        'Suured kulud on sõit, ööbimine ja söök. Neid on lihtne võrrelda. Bussipilet on sageli odavam, kui see osta mõni nädal ette, ja kahe inimese peale võib auto tulla odavam kui buss, sest kütusekulu jaguneb kahe peale, bussipilet mitte. Külalistemaja, mille hinnas on hommikusöök, võib lõpuks olla odavam kui hotell, kus hommikusöögi eest tuleb eraldi maksta. Saarele sõitja peab mõtlema ka praamile. Suvel tasub autoga sõit ette broneerida, sest ilma broneeringuta auto jääb sadamas üldisesse järjekorda, mis tähendab, et ootamine võib kesta mitu tundi.',
        'Väikesed kulud on salakavalamad. Parkimine kesklinnas, kohv bensiinijaamas, vihmakeep, mis jäi koju, ja jäätis lapsele, kellele oli lubatud „ainult üks”. Igaüks neist on väike, kuid kahe päeva peale kokku võivad need moodustada suure osa eelarvest. Seepärast soovitavad kogenud reisijad jätta umbes kümnendiku rahast varuks ja panna kõik kulud enne sõitu ühte tabelisse, mille järgi on hiljem lihtne vaadata, kus plaan ja tegelikkus lahku läksid. Eraldi teema on broneeringu tühistamine. Odavaim tuba on sageli see, mille hinda tagasi ei maksta, kui plaan muutub. Kui reisi aeg ei ole päris kindel, tasub maksta natuke rohkem toa eest, mille saab tasuta tühistada kuni päev enne saabumist, mis tähendab, et haige laps või halb ilmateade ei maksa sulle terve öö hinda.',
        'Odavaim öö on sageli see, mille eest ei maksa keegi. Riigimetsa Majandamise Keskus ehk RMK haldab sadu lõkke- ja telkimiskohti, kus võib tasuta ööbida, kui viid prügi endaga kaasa. Telk ei sobi siiski kõigile. Kes kaks ööd halvasti magab, ei naudi ka kõige ilusamat matkarada, mistõttu mõni pere maksab hea meelega sooja toa eest. Konsultantide sõnul ei ole odav reis see, mis maksab kõige vähem, vaid see, mille järel ei ole kahju ühestki eurost.',
        'Kõige raskem ei ole aga rahaga arvestamine, vaid kokkulepe. Üks tahab rannas lebada, teine muuseumi minna, kolmas üldse mitte autosse istuda. Kui igaüks ajab oma joont, kulub nädalavahetus vaidlemisele. Paremini toimib vana nipp: igaüks nimetab ühe asja, mis on talle tõesti tähtis, ja ühe, millest ta on valmis loobuma. Lastega peres tasub ka lapse soov kirja panna. Nii sünnib kompromiss, mille puhul keegi ei tunne end kaotajana.',
        'Ja lõpuks ilm. Eesti suvi ei luba midagi kindlat, mistõttu heal plaanil on alati plaan B: muuseum, ujula või lihtsalt hubane kohvik, kus oodata, kuni vihm üle läheb. Kes plaanile B enne sõitu mõtleb, ei pea seda vihmas ja halva tujuga välja mõtlema. Võib-olla on see kõige odavam nõuanne üldse — see ei maksa sentigi.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Millele kulub konsultantide sõnul nädalavahetuse raha?', 'väikestele kuludele, millele keegi ei mõelnud'],
        ['Miks võib külalistemaja tulla odavam kui hotell?', 'külalistemaja hinnas on hommikusöök, hotellis tuleb selle eest eraldi maksta'],
        ['Mida tähendab suvel see, kui sõidad autoga praamile ilma broneeringuta?', 'auto jääb üldisesse järjekorda ja ootamine võib kesta mitu tundi'],
        ['Mis tingimusel võib RMK telkimiskohas tasuta ööbida?', 'kui viid prügi endaga kaasa'],
        ['Miks nimetab autor väikesi kulusid suurtest „salakavalamateks”? Järelda.', 'neid ei märka, ükshaaval tunduvad tühised, aga kokku teevad suure osa eelarvest'],
        ['Mida tahab autor öelda lausega, et odav reis on see, „mille järel ei ole kahju ühestki eurost”? Järelda.', 'odavust ei mõõdeta ainult summaga; raha peab kuluma millelegi, mis on seda väärt'],
        ['Milline on autori hoiak kokkuleppe ja plaani B suhtes? Millele ta viimase lausega vihjab?', 'need on tähtsamad kui raha; hea ettevalmistus ei maksa midagi, aga päästab reisi'],
      ]), 'Pärast lugemist tead, kuhu reisiraha kaob, ja oskad reisikaaslasega plaani põhjendada.'), { task: 'R15', voice: 'expert' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Pärast lugemist küsi pildi järgi: kes neist kolmest mõtleb rahale ja milline on nende kompromiss? Seejärel lisab õpilane skeemi igale harule ühe mõtte tekstist. Küsimused 5–7 on järeldusküsimused: nõua lauset, millele vastus toetub. Tekst on õppetekst ilma täpsete hindadeta; kui keegi küsib praamipileti hinda, ütle: „Vaata praamid.ee lehelt.”'), [
        '1. lõik: raha läheb „väikestele, millele keegi ei mõelnud”.',
        '2. lõik: külalistemaja, „mille hinnas on hommikusöök”; hotellis „tuleb eraldi maksta”.',
        '2. lõik: auto „jääb sadamas üldisesse järjekorda, mis tähendab, et ootamine võib kesta mitu tundi”.',
        '4. lõik: „kui viid prügi endaga kaasa”.',
        'Järeldus 3. lõigust: „Igaüks neist on väike, kuid kahe päeva peale kokku võivad need moodustada suure osa eelarvest.”',
        'Järeldus 4. lõigust: odav reis „ei ole see, mis maksab kõige vähem” — loeb, kas raha oli seda väärt.',
        'Järeldus 5. ja 6. lõigust: „Kõige raskem ei ole aga rahaga arvestamine, vaid kokkulepe”; plaan B „ei maksa sentigi”.',
      ]),
      retire('036_d_hook', CUT_HOOK),
      retire('036_d_talk', CUT_TALK),
      retire('036_d_open', CUT_STATS),
      retire('036_d_read', CUT_STATS),
    ],
    practice: [
      station(teach(B.notice('036_p_notice', 'Märka: mis tähendab, et …; mille järel …', [
        'Artiklist: auto jääb üldisesse järjekorda, **mis tähendab, et** ootamine võib kesta tunde · halvasti magab, **mistõttu** mõni pere maksab sooja toa eest · reis, mille järel ei ole kahju · kompromiss, mille puhul keegi ei tunne end kaotajana',
        'Kordamine (B1): kõrvallause täpsustab nimisõna — linn, kuhu sõidame · koht, kus ööbime · sadam, **kust** praam läheb. Ees on koma.',
        'B2: kõrvallause terve mõtte kohta — Praam jäi ära, **mis** tähendab, et … · Bussid olid täis, **mistõttu** võtsime auto. Nii näitad, mis millest järeldub.',
        'B2: mis ja kes kaassõnaga — omastav + kaassõna: majutus, **mille** eest maksime · laps, **kelle** jaoks plaan tehti · tegevus, **millest** ma ei loobu (loobuma millest).',
        'Vene keeles: «…, что значит, что …» = …, mis tähendab, et …; «…, из-за чего …» = …, mistõttu …; «за который» = mille eest — падеж стоит на mis / kes, kaassõna järel.',
      ], 'full'), 'Kordamine ühe minutiga (kus, kuhu, kust). Siis B2 samm: kõrvallause, mis käib terve eelneva mõtte kohta, ja mis/kes koos kaassõnaga. Lase õpilasel leida artiklist kolm sellist lauset (mis tähendab, et …; mistõttu …; mille järel …) ja öelda, mille kohta kõrvallause käib. Rõhutatud on vormid, mida õppija sõnumis ise kirjutab; mille järel ja mille puhul jäävad Harjutasse.'), 3, 25),
      why(purpose(B.formtext('036_p_plan', 'Sõnum reisigrupile: meie plaan.', 'Üks reisikaaslane kirjutab teistele, mis on kokku lepitud. Kirjuta lünka üks sobiv sõna. Sulgudes on vihje. Panka ei ole.', 'Nädalavahetus Saaremaal — lõplik plaan', [
        'Tere, kallid kaasreisijad!',
        '',
        'Lõpuks on plaan valmis. Sõidame laupäeva hommikul autoga Virtsu, [kust] (sadam: sealt läheb praam) praam viib meid Muhusse. Broneerisin praami juba ette, [mis] (terve eelmine mõte) tähendab, et me ei pea sadamas järjekorras ootama.',
        '',
        'Ööbime väikeses külalistemajas, [mille] (külalistemaja; omastav) hinnas on ka hommikusöök. Telgi jätsime koju, sest Tiiu selg valutab, [mistõttu] (tagajärg tervele mõttele) otsustasime sooja toa kasuks.',
        '',
        'Igaüks valis ühe tegevuse, [millest] (loobuma + mis?) ta ei loobu: Tiiu linnuse, Marko ranna ja mina matka. Lapsed, [kelle] (lapsed; omastav) jaoks plaan tegelikult tehti, tahavad lihtsalt ujuda.',
        '',
        'Kokku läheb meil umbes 180 eurot, [mille] (summa; omastav) sisse on arvestatud ka kütus. Ülejäänud raha jätame varuks, [sest] (põhjus) midagi läheb alati teisiti.',
        '',
        'Kohtumiseni!',
      ]), 'Samamoodi kirjutad kodus oma reisikaaslasele: iga otsus koos põhjuse või tagajärjega.'), [
        'Koht, kust praam läheb → kust.',
        'Kõrvallause tervele mõttele → mis tähendab, et …',
        'Hinnas on → omastav: mille hinnas.',
        'Tagajärg → mistõttu.',
        'loobuma millest → millest.',
        'kelle jaoks → omastav + jaoks.',
        'Summa sisse → mille sisse.',
        'Põhjus → sest.',
      ]),
      voiceCorner('036_p_voice', 'paus koma kohal.', 'Kuula õpetajat ja loe järele. Tee koma kohal väike paus; enne mis- või mille-lauset hääl ei lange.', [
        'Praam oli täis, mis tähendab, et pidime kaks tundi ootama.',
        'Tiiu selg valutab, mistõttu jätsime telgi koju.',
        'Ööbime külalistemajas, mille hinnas on ka hommikusöök.',
        'Plaan B on muuseum, mille jaoks ei pea kaugele sõitma.',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — intonatsioon ja paus. Kui kõrvallause käib terve mõtte kohta (…, mis tähendab, et …; …, mistõttu …), teeb eesti keel koma kohal väikese pausi ja hääl ei lange enne koma, sest mõte jätkub; vene keele harjumusega langeb hääl juba esimese osa lõpus ja kuulaja arvab, et lause on läbi. Loe iga rida ette, õppija loeb järele, siis üksi; pausi kohal koputa lauale. Sama rütm aitab jaamas 4 reisikaaslasega plaani põhjendada.'),
      purpose(draft('036_p_draft', 'kiri reisikaaslasele', 'Kirjuta kirja algus, vähemalt 5 lauset: kuhu ja millega sõidate, kus ööbite ja miks just nii.', 'ülesande täitmine (iga otsuse juures on põhjus või tagajärg: mis tähendab, et …; mistõttu …)', [], [6, 20]), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.transformation('036_p_notes', 'Ühenda kaks mõtet.', 'Tee kahest lausest üks. Kasuta antud sõnu. Mõtle: kas kõrvallause käib ühe sõna või terve mõtte kohta? Panka ei ole.', [
        ['Praam oli täis. Me pidime kolm tundi ootama.', 'mistõttu', 'Praam oli täis, mistõttu pidime kolm tundi ootama.|Praam oli täis, mistõttu me pidime kolm tundi ootama.'],
        ['Hotell ei võtnud koeri vastu. See tähendas, et pidime otsima uue koha.', 'mis tähendas, et', 'Hotell ei võtnud koeri vastu, mis tähendas, et pidime otsima uue koha.|Hotell ei võtnud koeri vastu, mis tähendas, et me pidime uue koha otsima.'],
        ['Me maksime külalistemaja eest. Selles oli saun.', 'mille eest', 'Külalistemajas, mille eest me maksime, oli saun.|Külalistemajas, mille eest maksime, oli saun.'],
        ['Matk oli kaksteist kilomeetrit pikk. Pärast seda olid kõik väsinud.', 'mille järel', 'Matk oli kaksteist kilomeetrit pikk, mille järel olid kõik väsinud.|Matk oli kaksteist kilomeetrit pikk, mille järel kõik olid väsinud.'],
        ['Plaan tehti vanaema jaoks. Vanaema ei saa kaua kõndida.', 'kelle jaoks', 'Vanaema, kelle jaoks plaan tehti, ei saa kaua kõndida.'],
        ['Õde unustas magamiskoti koju. Me naersime selle üle terve õhtu.', 'mille üle', 'Õde unustas magamiskoti koju, mille üle me naersime terve õhtu.|Õde unustas magamiskoti koju, mille üle naersime terve õhtu.'],
        ['Meil on kokkulepe. Selle puhul ei tunne keegi end kaotajana.', 'kokkulepe, mille puhul', 'Meil on kokkulepe, mille puhul ei tunne keegi end kaotajana.|Meil on kokkulepe, mille puhul keegi ei tunne end kaotajana.'],
        ['Vihma sadas kaks päeva. Seetõttu veetsime aega muuseumis.', 'mistõttu', 'Vihma sadas kaks päeva, mistõttu veetsime aega muuseumis.|Vihma sadas kaks päeva, mistõttu me veetsime aega muuseumis.'],


      ], 'full', 'g_notice'), 'Ühe lausega näitad, mis millest järeldub; nii saab reisikaaslane plaanist kohe aru.'), [
        'Tagajärg tervele mõttele → mistõttu (koma ees).',
        'Järeldus tervest mõttest → …, mis tähendas, et …',
        'maksma mille eest → omastav + eest: mille eest.',
        'Pärast matka → omastav + järel: mille järel.',
        'tegema kelle jaoks → omastav + jaoks: kelle jaoks.',
        'naerma mille üle → omastav + üle: mille üle (käib terve mõtte kohta).',
        'Kokkuleppe puhul → omastav + puhul: mille puhul.',
        'Vihm → tagajärg: mistõttu.',
      ]), CUT_V6_FORM),
      hide(why(purpose(tag(B.table('036_p_register', 'Sõber või külalistemaja?', 'Vasakul on sõnum sõbrale. Paremas veerus on sama mõte kirjas külalistemaja perenaisele. Kirjuta lünka puuduv sõna.', 'Sõbrale, Külalistemajale', [
        'Kas teil on vaba tuba 12.–13. juulil? Meid on kaks. | Sooviksin [broneerida] toa kahele inimesele 12.–13. juuliks.',
        'Kas hommikusöök on hinnas? | Kas hommikusöök on [hinna] sees?',
        'Meil on koer kaasas, kas see on okei? | Kas koeraga [tohib] teie juures ööbida?',
        'Me jõuame alles õhtul, umbes kümne paiku. | Saabume [hilja], umbes kell kümme õhtul.',
        'Kas auto saab kuskile panna? | Kas teie juures on [parkimise] võimalus?',
        'Kirjuta mulle, palju see kokku maksab. | Palun andke teada, kui palju [maksab] majutus kokku.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama küsimus kõlab kirjas, mida loeb võõras inimene.'), [
        'Kas on vaba tuba → sooviksin broneerida.',
        'Hinnas → hinna sees.',
        'On okei → tohib.',
        'Alles õhtul → hilja.',
        'Auto panna → parkimise võimalus.',
        'Palju maksab → kui palju maksab.',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('036_t_plan', 'Reisiplaan: kokkulepe (3 minutit).', 'Sina ja sinu reisikaaslane (sõber, abikaasa, laps või õde) planeerite nädalavahetust; raha on kahe peale umbes 200 eurot. Kirjuta märksõnad. Edukriteeriumid: 1) pakud välja sihtkoha, sõidu ja ööbimise ning põhjendad iga otsust; 2) nimetad, mis on sulle tähtis ja millest oled valmis loobuma; 3) lepite kokku ühe plaani ja ütlete selle 30 sekundiga kokku.', ['Minu ettepanek: kuhu, millega, kus ööbime:', 'Mis on mulle tähtis ja miks:', 'Millest olen valmis loobuma:', 'Plaan B (ilm, raha, aeg):'], 1), 'Plaan aitab sul pakkuda ja järele anda nii, et kumbki ei tunne end kaotajana.'), 4, 25, { final: 'negotiate' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('036_t_deal', 'Leppige kokku (6–8 minutit).', 'Leppige reisikaaslasega kokku üks plaan: kuhu, millega, kus ööbite ja kui palju see maksab. Reageeri, kui ta ütleb midagi uut.',
        'Olukord: planeerite nädalavahetust; raha on kahe peale umbes 200 eurot.\nSinu eesmärk: üks plaan, millega te mõlemad olete nõus, ja vähemalt üks kompromiss.\nPiirang: reisikaaslane tahab midagi muud kui sina.',
        'Reisikaaslase kaart on õpetajal: tema soovid, tema raha ja üks uudis, mida sa veel ei tea.',
        ['Ma pakun, et …, mis tähendab, et …', 'Ma olen nõus …, kui sina …'], ['Aga mina tahaksin …', 'See on liiga kallis, sest …']), 'Tulemus: teie ühine plaan (sihtkoht, sõit, ööbimine, summa) ja kompromiss; selle järgi kirjutad kodus kirja.'), 'project',
      ['Minu ettepanek on …, mis tähendab, et …', 'Kui võrdleme bussi ja autot, siis …', 'Olen nõus …, kui sina …'],
      'Kui reisikaaslane toob uue asjaolu, paku kaks uut varianti ja põhjenda ühe lausega, kumb on parem.', { task: 'S05' }),
      'Õpetaja kaart: sina oled reisikaaslane. Ütle ainult seda, mida küsitakse. Takistused ükshaaval: 1) „Telgis ma ei maga, mu selg valutab.” 2) „Ma tahaksin näha vähemalt ühte muuseumi.” Varjatud info (ütle pärast teist takistust): „Ah jaa, mul on tegelikult ainult 80 eurot ja laupäeva õhtul kell kuus on mu õe sünnipäev — pean siis kodus olema.” Õpilane peab plaani muutma: lühem sõit, ühe öö asemel päevareis või sünnipäeva järel sõit, raha jagamine. Õnnestunud, kui õpilane põhjendab vähemalt kolme otsust, kasutab vähemalt kaks kõrvallauset tervele mõttele või kaassõnaga (mis tähendab, et …; mistõttu …; mille eest …) ja pakub kompromissi tingimusega („Olen nõus …, kui …”). Enne vestlust märgib õppija 3 minutiga oma ettepaneku, selle, mis on talle tähtis, ja selle, millest ta loobub; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 20, { final: 'negotiate' }),
      exitTalk('036_t_say', 'Võta 30 sekundiga kokku teie ühine plaan: kuhu, millega, kus ööbite ja mis on kompromiss.', ['Kuhu ja millega te sõidate?', 'Kus te ööbite ja miks just seal?', 'Mis on teie kompromiss?'], 'Kas plaan on selge ja kas iga otsuse juures on põhjus või tagajärg (mis tähendab, et …; mistõttu …)?', 'S03'),
      keepPlace(purpose(selfCheck('036_t_self', ['Lugesin artiklit reisi eelarvest ja järeldasin autori hoiaku.', 'Näitasin, mis millest järeldub: …, mis tähendab, et …; mistõttu …; mille eest …', 'Leppisin reisikaaslasega kokku plaani ja kompromissi ning reageerisin ootamatule uudisele.'], 'Plaan valmis', 'Ma oskan reisi kokku leppida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('036_t_mail', 'Kodus: kiri reisikaaslasele (umbes 140 sõna).', `Lõpeta tunni mustand: kiri reisikaaslasele, 130–150 sõna. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Pärast vestlust palus reisikaaslane, et paneksid kokkulepitud plaani kirja: ta tahab teada, mida kaasa võtta ja kui palju raha vaja on.',
        points: ['kuhu, millega ja kus te ööbite ning miks just nii', 'mis on teie kompromiss', 'kui palju kõik umbes maksab ja kui palju jääb varuks', 'plaan B, kui midagi läheb teisiti'],
        words: [130, 150],
      }), 'Reisikaaslane loeb kirja ja teab täpselt, mida kaasa võtta ja kui palju raha vaja on.'), 6)), { task: 'W13', main: true, harno: 'W1' }),
      writingRubric('036_t_rubric', 'Hindamisjuhend: kiri reisikaaslasele (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Me sõidame Saaremaale. Me ööbime külalistemajas, mis eest me maksame 70 eurot. Praam on täis, mis tähendab me peame ootama. Sina tahtsid muuseumi, ma tahtsin randa. Kokku on 150 eurot. Võta kaasa vihmakeep. Kohtumiseni!” Hinnang: ülesanne 2 (plaan ja summa on olemas, kuid kompromissi ei sõnastata ja plaani B ei ole), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 2 („me” ja „on” korduvad; puuduvad varu, broneerima, loobuma), grammatika 1 („mis eest” → mille eest; „mis tähendab me peame” → …, mis tähendab, et peame …; põhjendus puudub). Kui õppija sõnastab kompromissi, lisab plaani B ja parandab kõrvallaused, saab ta 9/12 (75 %).', true),
      retire('036_t_cards', CUT_STATS),
      retire('036_t_budget', CUT_DRILL),
      retire('036_t_more', CUT_EXTRA),
      retire('036_t_exit', CUT_DRILL),
      retire('036_t_letter', CUT_OLDTASK),
      retire('036_t_home', CUT_HOME),
      retire('036_t_homework', CUT_HOME),
    ],
  },

  'b1b2-037': {
    title: 'Lend tühistati, kohver hilines — mis sulle kuulub?',
    phases: grammar('Kordamine: olevat tühistatud, olevat jäänud (tund 32) · B2: umbisikuline ajajoon kaebuses — tühistati / on tühistatud / oli juba tühistatud / ei olnud teatatud; vastuväide faktiga: kuigi väideti, et …, selgus, et …'),
    format: 'infogap',
    topic: 'money',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest reisija õigustest ja järeldan nõustaja hoiaku, räägin lennufirma teenindajaga ja nõuan viisakalt, mis mulle kuulub, ka siis, kui ta pakub midagi muud, ning kirjutan umbes 140-sõnalise kaebuse.',
    teacherPage: {
      goal: 'Радио о правах пассажира (2 голоса, 3,5 мин), безличный залог на линии времени жалобы, разговор у стойки со скрытой информацией; дома жалоба 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и вопросы 1–7; станция 3 — правило и жалоба с пропусками, черновик 5 мин; разговор у стойки без третьего препятствия.',
      hook: 'Сначала «Parandatud versioon» (5 мин): ученик переписывает три отмеченных предложения из письма попутчику (036). Затем утверждение устно: «Väide: kes ostab kõige odavama pileti, ei tohi hiljem kurta.» Ученик сразу говорит, согласен ли, и одну причину. Не исправляйте; отметьте, знает ли ученик, что ему положено, — ответ даст радио.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: три отмеченных предложения из письма попутчику (036) и одна строка, что изменилось; затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: õigus, tõend, hüvitama (2 мин), схема «пять шагов» и картинка (3 мин), радио дважды (8 мин), 10 вопросов, из них 3 на вывод (5 мин)',
        '23–47: станция 3 — olevat одной строкой и «источник или -vat, не оба», B2: безличный залог на линии времени, kuigi väideti (4 мин); уголок произношения: долгие звуки (5 мин); жалоба с 10 пропусками без банка (5 мин); черновик жалобы в классе, 10 мин',
        '47–70: станция 4 — разговор у стойки со скрытой информацией: 3 мин заметки + 6–8 мин, карточка поддержки по желанию; выход: 30 секунд — что случилось и что требую (3 мин); самопроверка (2 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить жалобу (130–150 слов), голосовое 1 мин, Harjuta → moodul 8',
        'Kui aega jääb (75–90): квартира в Риге не как на фото — звонок в службу платформы, договориться о решении до вечера',
      ],
      sources: 'Радио «Kui reis läheb untsu» — учебный текст KeeleSepp (ведущий Margus и консультант Helen вымышлены), упрощённо. Основа: Регламент ЕС 261/2004 (europa.eu «Lennureisijate õigused»): при отмене — новый рейс или деньги, еда и при необходимости гостиница; компенсация от 250 до 600 € в зависимости от расстояния, если сообщили менее чем за 14 дней или опоздание на место ≥ 3 часа; при чрезвычайных обстоятельствах компенсации нет, забота остаётся; нехватка экипажа обычно не чрезвычайное обстоятельство; багаж: акт в аэропорту сразу, расходы за задержку — письменно в течение 21 дня, повреждение — 7 дней. Сначала письменная жалоба компании, потом TTJA / комиссия по потребительским спорам, при фирме из другой страны ЕС — Европейский потребительский центр (бесплатно). Не обещайте ученику денег: решает компания или комиссия.',
      groups: 'Утверждение — каждый сам. Радио — каждый сам, вопросы на вывод сравнивают в паре. Станция 4: один — пассажир, другой — сотрудник с вашей карточкой; потом смена (багаж). В 1:1 сотрудник — вы.',
      errors: [
        '«Lend tühistas» → «Lend tühistati» (отменили — безличное: -ti / -di).',
        '«Lend oli tühistanud» → «Lend oli (juba) tühistatud» (давнопрошедшее безличное: oli + -tud).',
        '«Meile ei teatatud» — верно; «Meile ei olnud teatatud» — к моменту, когда мы пришли, ещё не сообщили (oli + -tud, отрицание ei olnud + -tud).',
        '«Kuigi väideti, et oli torm, aga selgus …» → «Kuigi väideti, et …, selgus, et …» (после kuigi без aga).',
      ],
      notes: [
        'Формат — информационный пробел: у ученика его ситуация и то, что он услышал по радио; у вас — настоящая причина отмены и предложение ваучера. Ученику, который не летает: автобус в Ригу или бронь жилья; пенсионеру — поездка к родственникам; маме — с ребёнком (еда и гостиница особенно важны).',
        'olevat + -tud (модуль 7, 032) — повтор одной строкой. Цель B2 — точная линия времени в жалобе: что сделали (tühistati), что уже было сделано к моменту (oli tühistatud), чего не сделали (ei olnud teatatud), что утверждали (väideti / olevat) и что выяснилось (selgus, et). Права пассажира поезда были в модуле 4 — здесь самолёт и багаж.',
        'Обратная связь, 2–3 цели: безличное в нужном времени; факт против утверждения; вежливое, но твёрдое требование с суммой и сроком. Во время разговора не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('037_d_revise', 'b1b2-036', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kirjas reisikaaslasele märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kiri saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('037_d_talk', 'Väide: kes ostab kõige odavama pileti, ei tohi hiljem kurta.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: üks reis, mis läks teisiti, kui plaanisid (lend, buss, majutus), ja mida sa siis tegid.', [
        'Väide: „Kes ostab kõige odavama pileti, ei tohi hiljem kurta.” Kas oled nõus? Miks?',
        'Mis läks sinu reisil teisiti, kui plaanisid? Mida sa tegid?',
        'Kas sa teadsid, mis sulle kuulub? Kust sa seda teada said?',
      ], [60, 90]), 'Sinu enda lugu näitab, mida sa juba oskad nõuda ja mida veel mitte.'), { task: 'S02', fluency: true }),
      'Üks-ühele: vasta ka ise ühe looga. Ära paranda ega ütle, mis õppijale kuulus — vastuse annab raadio. Pane kirja, mida õppija ise oma õigustest teab; see tuleb jaamas 4 tagasi. Kui õppija ei ole lennanud: „Kas sinu buss, rong või broneering on kunagi ära jäänud?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('037_d_vocab', 'Tunni sõnad.', ['tühistama — отменять', 'hilinema — опаздывать', 'hüvitis — компенсация', 'pagas — багаж', 'kviitung — чек', 'nõudma — требовать', 'erakorraline — чрезвычайный', 'kahjuakt — акт о повреждении', 'kaebus — жалоба', 'tähtaeg — срок']), { topic: ['hüvitis', 'pagas', 'kaebus', 'kahjuakt'] }), ['õigus', 'tõend', 'hüvitama'])), 2, 18),
      purpose(B.diagram('037_d_scheme', 'flow', { title: 'Skeem: lend jäi ära — viis sammu.', instruction: 'Vaata skeemi enne kuulamist. Kuulates kirjuta iga sammu juurde nõustaja nõuanne ja see, mille eest ta hoiatab.', nodes: 'Lennujaamas: küsi põhjust ja kirjuta üles, mida öeldi\nVali: uus lend või raha tagasi; söök ja vajadusel hotell\nKohver: täida kahjuakt kohe, kulud kirjalikult tähtajaks\nKaebus firmale kirjalikult: kuupäevad, summad, kviitungid\nVastust ei tule? Tarbijavaidluste komisjon või Euroopa Tarbijakeskus' }, 'full', 'g_read'), 'Skeem näitab, mis järjekorras oma õigusi nõuda.'),
      why(teach(tag(purpose(B.examListen('037_d_radio', 'Kuulamine: raadiosaade „Kui reis läheb untsu”.', 'Saatejuht räägib tarbijanõustajaga, mis kuulub reisijale, kui lend jääb ära või kohver hilineb. Loe küsimused, kuula kaks korda ja vali õige vastus.', 'choice', [
        'Margus: Tere! Saates „Kui reis läheb untsu” räägime täna sellest, mida teha, kui lennujaama tablool on sinu lennu juures sõna „tühistatud”. Stuudios on tarbijanõustaja Helen. Helen, mis on esimene asi, mida reisija peaks tegema?',
        'Helen: Tere! Esimene asi on rahuneda ja kirja panna, mida teile öeldakse. Kes ütles, mis kell ja mis põhjusel lend tühistati. Hiljem on see väga tähtis, sest suuline lubadus kaob, aga märkmed jäävad.',
        'Margus: Mis reisijale kohe kuulub?',
        'Helen: Lennufirma peab pakkuma valikut: kas uus lend esimesel võimalusel või raha tagasi. Ootamise ajal kuuluvad reisijale söök ja jook ning vajaduse korral ka hotell ja sõit hotelli. See kehtib alati, ka siis, kui põhjus oli torm.',
        'Margus: Aga raha, see kuulus hüvitis?',
        'Helen: Hüvitis on teine asi. Seda makstakse siis, kui lennust teatati vähem kui kaks nädalat ette või kui jõudsite sihtkohta vähemalt kolm tundi hiljem. Summa sõltub lennu pikkusest, lühikesel lennul on see umbes kakssada viiskümmend eurot. Aga kui põhjus oli tõesti erakorraline, näiteks torm või streik lennujaamas, siis hüvitist ei maksta.',
        'Margus: Ja kas reisija saab seda kontrollida?',
        'Helen: Sageli saab. Paljud firmad ütlevad kõigepealt, et põhjus oli ilm. Vaadake, kas teised lennufirmad samal ajal lendasid. Kui teised lennukid tõusid õhku ja ainult teie lend tühistati, siis oli põhjus tõenäoliselt mujal. Näiteks see, et meeskonnas ei olnud piisavalt inimesi, ei ole erakorraline asjaolu. See on firma enda mure.',
        'Margus: Aga kui lendu ei tühistata, vaid see lihtsalt hilineb mitu tundi?',
        'Helen: Siis kehtib sama loogika. Kui jõuate sihtkohta vähemalt kolm tundi hiljem, võib teile kuuluda samasugune hüvitis nagu tühistamise korral. Oluline on see, millal te tegelikult kohale jõudsite, mitte see, millal lennuk õhku tõusis. Seepärast pange kirja ka saabumise kellaaeg.',
        'Margus: Mõnikord pakutakse raha asemel kinkekaarti järgmiseks lennuks.',
        'Helen: Jah, ja paljud võtavad selle kohe vastu, sest on väsinud. Kinkekaart ei ole halb, kui te niikuinii lendate selle firmaga uuesti. Aga teil on õigus küsida raha. Kinkekaardi peate vastu võtma ainult siis, kui ise nõustute.',
        'Margus: Räägime kohvrist. Mida teha, kui kohver ei tulnud kaasa?',
        'Helen: Minge kohe lennujaamas pagasiletti ja täitke kahjuakt. Seda ei tohi jätta homseks. Hilinenud kohvri tõttu tehtud kulud, näiteks hambahari, riided ja laadija, tuleb firmale kirjalikult esitada kolme nädala jooksul. Kui kohver on katki, on tähtaeg ainult nädal. Hoidke kõik kviitungid alles.',
        'Margus: Ja kui firma ei vasta?',
        'Helen: Kaebus peab olema kirjalik, telefonikõne ei jää kuhugi alles. Kui vastust ei tule või see ei rahulda, võib pöörduda tarbijavaidluste komisjoni. Kui firma asub teises Euroopa Liidu riigis, aitab Euroopa Tarbijakeskus tasuta. Ma ütlen alati: viisakas, aga kindel kiri koos kuupäevade ja kviitungitega teeb rohkem kui kümme vihast kõnet.',
        'Margus: Aitäh, Helen!',
      ], [
        ['Miks soovitab Helen kohe kirja panna, mida lennujaamas öeldi?', 'suuline lubadus kaob, märkmed jäävad', 'muidu ei saa uut lendu', 'lennufirma nõuab seda'],
        ['Mida peab lennufirma reisijale pakkuma, kui lend tühistati?', 'uue lennu või raha tagasi', 'ainult uue lennu järgmisel nädalal', 'kinkekaardi järgmiseks lennuks'],
        ['Millal kuuluvad reisijale söök ja vajaduse korral hotell?', 'alati, ka tormi korral', 'ainult siis, kui põhjus oli tehniline', 'ainult pikal lennul'],
        ['Millal hüvitist ei maksta?', 'kui põhjus oli tõesti erakorraline', 'kui reisija jõudis kohale kolm tundi hiljem', 'kui tühistamisest teatati päev ette'],
        ['Mis ei ole Heleni sõnul erakorraline asjaolu?', 'meeskonnas ei olnud piisavalt inimesi', 'torm', 'streik lennujaamas'],
        ['Mida peab reisija tegema, kui kohver ei tulnud kaasa?', 'täitma kohe lennujaamas kahjuakti', 'ootama kolm päeva', 'helistama firmale järgmisel nädalal'],
        ['Mis on tähtaeg, kui kohver on katki?', 'üks nädal', 'kolm nädalat', 'kaks kuud'],
        ['Mida tahab Helen öelda, kui soovitab vaadata, kas teised lennufirmad samal ajal lendasid?', 'nii saab kontrollida, kas „ilm” oli tõeline põhjus', 'teise firmaga on alati odavam', 'reisija peaks kohe teise firma pileti ostma'],
        ['Mida võib järeldada Heleni sõnadest kinkekaardi kohta?', 'see on reisija valik, mitte kohustus', 'kinkekaart on alati parem kui raha', 'kinkekaarti ei tohi kunagi vastu võtta'],
        ['Milline on Heleni hoiak, kui ta ütleb, et kiri teeb rohkem kui „kümme vihast kõnet”?', 'rahulik ja tõenditega kaebus on kõige mõjusam', 'helistamine on keelatud', 'lennufirmad ei loe kunagi kirju'],
      ], 'g_read'), 'Kuuled, mis sulle kuulub ja kuidas seda nõuda; kohe kasutad seda lennufirma letis.'), { voice: 'interview', task: 'L02', harno: 'L3' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist küsi: mis sulle sinu arvates kuulub, kui lend jääb ära? Õpilane loeb küsimused ja joonib alla võtmesõnad. Pärast: õpilane ütleb skeemi iga sammu kohta nõustaja nõuande. Küsimused 8–10 on järeldusküsimused (nõustaja hoiak): nõua põhjendust kuuldust. Saade on õppetekst, inimesed on välja mõeldud; reeglid on lihtsustatud — täpsed reeglid on õpetaja lehel.'), [
        'Helen: „suuline lubadus kaob, aga märkmed jäävad”.',
        'Helen: „kas uus lend esimesel võimalusel või raha tagasi”.',
        'Helen: söök, jook ja vajaduse korral hotell — „See kehtib alati, ka siis, kui põhjus oli torm.”',
        'Helen: „kui põhjus oli tõesti erakorraline … siis hüvitist ei maksta”.',
        'Helen: meeskonna puudus „ei ole erakorraline asjaolu”.',
        'Helen: „Minge kohe lennujaamas pagasiletti ja täitke kahjuakt.”',
        'Helen: „Kui kohver on katki, on tähtaeg ainult nädal.”',
        'Järeldus: kui teised lendasid, „siis oli põhjus tõenäoliselt mujal”.',
        'Järeldus: kinkekaart tuleb vastu võtta „ainult siis, kui ise nõustute”.',
        'Järeldus: „viisakas, aga kindel kiri koos kuupäevade ja kviitungitega”.',
      ]),
      retire('037_d_hook', CUT_HOOK),
      retire('037_d_voice', CUT_SHORT),
    ],
    practice: [
      station(teach(B.notice('037_p_notice', 'Märka: mis tehti ja mis oli juba tehtud?', [
        'Saatest ja kaebustest: lend **tühistati** · teile öeldakse · hüvitist ei maksta · Kui me lennujaama jõudsime, oli lend juba tühistatud, kuid meile **ei olnud** sellest **teatatud**.',
        'Kordamine (B1): keegi väitis, sina ei kinnita — lend olevat tühistatud, kohver olevat jäänud Riiga (tund 32). Allikas või -vat, mitte mõlemad: teenindaja **väitel** oli põhjus torm.',
        'B2: umbisikuline ajajoonel — olevik tühistatakse · lihtminevik **täideti** · täisminevik kviitungid **on lisatud** (tulemus kehtib praegu) · enneminevik oli (juba) tühistatud (enne teist sündmust) · eitus ei tühistatud / ei ole tühistatud / ei olnud tühistatud.',
        'B2: väide ja fakt ühes lauses — **Kuigi** väideti, et põhjus oli torm, **selgus** hiljem, et teised lennukid lendasid nagu ikka. (kuigi-lause järel ei ole „aga”).',
        'Kaebuses: kuupäev ja fakt (umbisikuline) → mida väideti → mis selgus → mida nõuad (palun **hüvitage**) ja mis tähtajaks.',
        'Vene keeles: «рейс отменили» = lend tühistati (без «они»); «к тому времени уже отменили» = oli juba tühistatud; «нам не сообщили» = meile ei olnud teatatud.',
      ], 'full'), 'Kordamine ühe minutiga (olevat tühistatud). Siis B2 samm: kaebuse ajajoon umbisikulises — mis tehti, mis oli juba tehtud, millest ei olnud teatatud. Lase õpilasel joonistada lauale ajajoon ja panna sellele saate kolm sündmust. Rõhutatud on vormid, mida õppija kaebuses ise kirjutab; ülejäänud vormid on Harjutas.'), 3, 24),
      voiceCorner('037_p_voice', 'pikad häälikud.', 'Kuula õpetajat ja loe järele. Hoia pikad ja topelthäälikud pikad: lennu, kohver, kviitung, ootan.', [
        'Lend tühistati ja lennujaamas tuli kaua oodata.',
        'Kohver jõudis kohale alles kaks päeva hiljem.',
        'Kviitungid on lisatud; palun hüvitage mulle kõik kulud.',
        'Ootan teie vastust kahe nädala jooksul.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — välted (pikk ja ülipikk häälik). Vene keele harjumusega jäävad nn, tt, oo ja ää lühikeseks: „lenujaam”, „kahe nädala” ja „otan” kõlavad valesti ning kindel nõue kaotab selguse. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, kas pikk häälik oli pikk. Sama rütm aitab jaamas 4 teenindajaga rääkida.'),
      why(purpose(B.formtext('037_p_complaint', 'Kaebus lennufirmale.', 'Reisija kirjutab lennufirmale kaebuse. Kirjuta lünka üks sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Kaebus: tühistatud lend Tallinn–Berliin, broneering KX4F2L', [
        'Lugupeetud klienditeenindus!',
        '',
        '12. märtsil [tühistati] (tühistama; umbisikuline, minevik) minu lend Tallinnast Berliini, mis pidi väljuma kell 18.40. Kui ma lennujaama jõudsin, oli lend juba tühistatud, kuid mulle ei olnud sellest [teatatud] (teatama; enneminevik, eitus).',
        '',
        'Teie teenindaja [väitel] (allikas; väitma → nimisõna) oli põhjus torm. [Kuigi] (vastuväide) seda väideti, lendasid teised lennufirmad samal ajal nagu ikka. Hiljem [selgus] (selguma; minevik), et meeskonnas ei olnud piisavalt inimesi, mis ei ole erakorraline asjaolu.',
        '',
        'Pidin ööbima hotellis, mille eest maksin 90 eurot. Minu kohver jõudis kohale alles kaks päeva hiljem; kahjuakt [täideti] (täitma; umbisikuline, minevik) lennujaamas kohe.',
        '',
        'Palun [hüvitage] (hüvitama; viisakas nõue, teie) mulle hotelli kulu ja kohvri hilinemise tõttu tehtud kulud, kokku 135 eurot. Lisaks palun maksta lennureisijate õiguste järgi ette nähtud [hüvitis] (raha; nimetav). Kinkekaarti ma vastu ei võta.',
        '',
        'Kviitungid on [lisatud] (lisama; tulemus kehtib). Ootan teie vastust kahe nädala jooksul. Vastuse puudumisel [pöördun] (pöörduma; mina) tarbijavaidluste komisjoni.',
        '',
        'Lugupidamisega\nreisija',
      ]), 'Samamoodi kirjutad kodus oma kaebuse: fakt, väide, tõend ja nõue tähtajaga.'), [
        'Fakt minevikus, tegija pole oluline: tühistati.',
        'Enne kohalejõudmist, eitus: ei olnud teatatud.',
        'Teise väide allikaga: teenindaja väitel (allikas või -vat, mitte mõlemad).',
        'Vastuväide faktiga: Kuigi seda väideti, …',
        'Mis hiljem välja tuli: selgus.',
        'Fakt minevikus: täideti.',
        'Viisakas nõue: hüvitage.',
        'palun maksta … hüvitis: täissihitis da-tegevusnime juures on nimetavas.',
        'Tulemus kehtib: on lisatud.',
        'Tulevane samm: pöördun.',
      ]),
      purpose(draft('037_p_draft', 'kaebus', 'Kirjuta kaebuse algus, vähemalt 5 lauset: mis juhtus ja millal, mida väideti ja mis tegelikult selgus.', 'grammatika (umbisikuline ajajoonel: tühistati, oli tühistatud, ei olnud teatatud; kuigi väideti, et …)', [], [5, 10]), 'Kaebuse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.gaps('037_p_forms', 'Kaebuse ajajoon.', 'Kirjuta lünka sulgudes oleva tegusõna umbisikuline vorm, mis sobib ajajoonele. Panka ei ole.', [
        'Meie lend Berliini [tühistati] 12. märtsil kell 17.30. (tühistama; lihtminevik)',
        'Kui me lennujaama jõudsime, oli lend juba [tühistatud]. (tühistama; enneminevik)',
        'Meile ei olnud sellest e-kirjaga [teatatud]. (teatama; enneminevik, eitus)',
        'Lennujaamas [öeldi], et põhjus oli torm. (ütlema; lihtminevik)',
        'Kuigi [väideti], et ilm oli halb, lendasid teised lennukid tavaliselt. (väitma; lihtminevik)',
        'Hiljem [selgus], et meeskonnas ei olnud piisavalt inimesi. (selguma; lihtminevik)',
        'Mulle [pakuti] raha asemel kinkekaarti. (pakkuma; lihtminevik)',
        'Minu kohvrit ei ole siiani [leitud]. (leidma; täisminevik, eitus)',
        'Kahjuakt [täideti] lennujaamas kohe pärast saabumist. (täitma; lihtminevik)',
        'Hotelli kulu ei ole mulle veel [hüvitatud]. (hüvitama; täisminevik, eitus)',
      ], '', 'full', 'g_notice'), 'Õige vorm näitab lugejale täpselt, mis juhtus enne ja mis pärast.'), [
        'Lihtminevik, tegija pole oluline: tühistati.',
        'Enne kohalejõudmist: oli + -tud → oli tühistatud.',
        'Eitus enneminevikus: ei olnud + -tud → teatatud.',
        'Lihtminevik: öeldi.',
        'Kuigi + lihtminevik: väideti (kuigi-lause järel ei ole „aga”).',
        'Mis hiljem välja tuli: selgus.',
        'Lihtminevik: pakuti.',
        'Tulemus kehtib praegu, eitus: ei ole leitud.',
        'Lihtminevik: täideti.',
        'Tulemus praegu, eitus: ei ole hüvitatud.',
      ]), CUT_V6_FORM),
      hide(why(purpose(tag(B.table('037_p_register', 'Kõne sõbrale või kaebus?', 'Vasakul on see, mida reisija ütles telefonis sõbrale. Paremas veerus on sama mõte kaebuses lennufirmale. Kirjuta lünka puuduv sõna.', 'Sõbrale, Kaebuses', [
        'Nad lihtsalt tühistasid meie lennu! | Minu lend [tühistati] 12. märtsil.',
        'Keegi ei öelnud meile midagi. | Mulle ei olnud tühistamisest [teatatud].',
        'Nad ajasid kõik tormi kaela. | Teie teenindaja [väitel] oli põhjus torm.',
        'Aga teised lennukid ju lendasid! | Samal ajal [lendasid] teised lennufirmad nagu ikka.',
        'Ööbisin hotellis, maksin ise 90 eurot. | Hotelli [kulu] oli 90 eurot; kviitung on lisatud.',
        'Ma tahan oma raha tagasi! | Palun [hüvitage] mulle tehtud kulud.',
        'Mingit kinkekaarti mul vaja ei ole. | Kinkekaardi asemel [soovin] raha.',
        'Kui nad ei vasta, siis ma kaeban. | Vastuse [puudumisel] pöördun tarbijavaidluste komisjoni.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas vihane kõne muutub kirjaks, millele firma peab vastama.'), [
        'Nad tühistasid → umbisikuline: tühistati.',
        'Keegi ei öelnud → ei olnud teatatud.',
        'Ajasid kaela → teie teenindaja väitel.',
        'Ju lendasid → fakt: lendasid.',
        'Maksin ise → hotelli kulu.',
        'Tahan raha → palun hüvitage.',
        'Vaja ei ole → soovin raha.',
        'Kui ei vasta → vastuse puudumisel.',
      ]), CUT_V6_REGISTER),
      retire('037_p_letter', 'cloze with four options (a word bank) → B2 gaps without a bank (v5 G4); 037_p_complaint takes its place'),
      retire('037_p_know', CUT_TIP),
    ],
    transfer: [
      hide(station(purpose(B.planning('037_t_plan', 'Lennufirma letis: plaan (3 minutit).', 'Sinu lend Tallinnast Berliini tühistati päev enne väljumist. Ööbisid hotellis ja kohver jõudis kohale kaks päeva hiljem. Kirjuta märksõnad. Edukriteeriumid: 1) ütled ajajoone täpselt (mis tehti, mis oli juba tehtud, millest ei teatatud); 2) kahtled väites faktiga (kuigi väideti, et …, …); 3) nõuad viisakalt, aga kindlalt summat ja tähtaega ning tead lõpuks järgmist sammu.', ['Mis juhtus ja millal (ajajoon):', 'Mida mulle väideti ja mida ma ise nägin:', 'Mida ma nõuan (summa, kviitungid):', 'Mida teen, kui teenindaja pakub midagi muud:'], 1), 'Plaan aitab sul rääkida rahulikult ja faktidega, mitte vihaselt.'), 4, 25, { final: 'complain' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('037_t_desk', 'Lennufirma letis (6–8 minutit).', 'Saa teenindajalt teada tühistamise tegelik põhjus ja nõua viisakalt, mis sulle kuulub. Reageeri, kui ta pakub midagi ootamatut.',
        'Olukord: sinu lend Tallinn–Berliin tühistati päev enne väljumist. Ööbisid hotellis (90 €). Kohver jõudis kohale kaks päeva hiljem; ostsid hambaharja, laadija ja riideid 45 euro eest.\nSinu eesmärk: tead tühistamise põhjust ja oled kokku leppinud, mida firma maksab.\nPiirang: teenindajal on oma info, mida ta kohe ei ütle.',
        'Teenindaja kaart on õpetajal: tühistamise põhjus, firma pakkumine ja üks asjaolu, mida sa ei tea.',
        ['Kuigi mulle öeldi, et …, …', 'Palun hüvitage mulle …'], ['Kahjuks …', 'Me võime pakkuda …']), 'Tulemus: sa tead, mida firma maksab, ja sinu kaebuse plaan on valmis.'), 'roleplay',
      ['Lend tühistati …; mulle ei olnud sellest teatatud.', 'Kuigi mulle öeldi, et …, lendasid teised lennukid nagu ikka.', 'Mul on õigus …; palun hüvitage mulle …'],
      'Kui teenindaja pakub kinkekaarti, võrdle ühe lausega kinkekaarti ja raha ning ütle, mida valid ja miks.', { task: 'S09' }),
      'Õpetaja kaart: sina oled lennufirma teenindaja. Ütle ainult seda, mida küsitakse. Takistused ükshaaval: 1) „Põhjus oli torm, kahjuks hüvitist ei ole.” 2) „Me võime pakkuda 100-eurose kinkekaardi järgmiseks lennuks.” Varjatud info (ütle pärast teist takistust, kui õpilane kahtleb põhjuses): „Hm … süsteemis on tegelikult kirjas, et puudu oli kaks meeskonnaliiget. Aga kohvri kulude kohta: kas teil on kahjuakt? Ilma selleta ma kulusid vastu võtta ei saa.” Õpilane peab reageerima: viitama faktile (teised lennukid lendasid), ütlema, et kahjuakt täideti kohe, keelduma viisakalt kinkekaardist või küsima raha ning küsima, kuhu ja mis tähtajaks kirjalik kaebus saata. Õnnestunud, kui õpilane ütleb ajajoone vähemalt kolme umbisikulise vormiga (tühistati, oli tühistatud, ei olnud teatatud), kasutab vastuväidet „Kuigi …, …”, nimetab summad ja teab järgmist sammu. Enne vestlust märgib õppija 3 minutiga ajajoone, selle, mida talle väideti, ja oma nõude (summa, kviitungid); abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 23, { final: 'complain' }),
      exitTalk('037_t_say', 'Ütle 30 sekundiga teenindajale, mis juhtus, mida sulle väideti ja mida sa nõuad.', ['Mis juhtus ja millal?', 'Mida väideti ja mis selgus?', 'Mida sa nõuad ja mis tähtajaks?'], 'Kas ajajoon on umbisikulises (tühistati, oli tühistatud, ei olnud teatatud), kas väide ja fakt on lahus (kuigi väideti, et …) ja kas nõue on selge?', 'S09'),
      keepPlace(purpose(selfCheck('037_t_self', ['Sain saatest aru, mis reisijale kuulub, ja järeldasin nõustaja hoiaku.', 'Ütlesin kaebuse ajajoone umbisikulises: tühistati, oli juba tühistatud, ei olnud teatatud; kuigi väideti, et …', 'Nõudsin teenindajalt viisakalt oma õigusi ja reageerisin uuele pakkumisele.'], 'Õigus nõutud', 'Ma oskan oma õigusi nõuda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('037_t_mail', 'Kodus: kaebus (umbes 140 sõna).', `Lõpeta tunni mustand: kaebus, 130–150 sõna. Kui sa ei lenda, kirjuta bussifirmale või majutuse platvormile. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Teenindaja palus saata kaebuse kirjalikult firma klienditeenindusse. Kirjuta oma loo järgi: lend, buss või majutus, mis läks teisiti.',
        points: ['mis juhtus ja millal (kuupäev, broneering, ajajoon)', 'mida väideti ja mis tegelikult selgus', 'mida sa nõuad (summa, kulud, tõendid)', 'tähtaeg ja mida teed, kui vastust ei tule'],
        words: [130, 150],
      }), 'Firma loeb sinu kaebust ja peab sellele vastama.'), 6)), { task: 'W13', main: true, harno: 'W1' }),
      writingRubric('037_t_rubric', 'Hindamisjuhend: kaebus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Minu lend tühistas 12. märtsil. Teie inimene ütles torm, aga see ei ole tõsi. Ma maksin hotell 90 eurot. Ma tahan raha tagasi! Ja kohver tuli hilja. Kui te ei maksa, ma kaeban. Kõike head.” Hinnang: ülesanne 2 (fakt ja nõue on olemas, kuid summa kokku, tõendid ja tähtaeg puuduvad), ülesehitus 2 (järjekord on selge, lõike ja sidendeid peaaegu ei ole), sõnavara 2 („tahan” ja „ütles” korduvad; puuduvad hüvitis, kviitung, kahjuakt; „Kõike head” ei sobi kaebusse), grammatika 1 („lend tühistas” → tühistati; „ütles torm” → ütles, et põhjus oli torm; „maksin hotell” → hotelli eest; „ma kaeban” → pöördun …; enneminevikku ei ole). Kui õppija lisab summad, tõendid ja tähtaja ning parandab umbisikulised vormid, saab ta 9/12 (75 %).', true),
      retire('037_t_rights', CUT_INPUT),
      retire('037_t_more', CUT_EXTRA),
      retire('037_t_exit', CUT_DRILL),
      retire('037_t_complaint', CUT_OLDTASK),
      retire('037_t_home', CUT_HOME),
      retire('037_t_homework', CUT_HOME),
    ],
  },

  'b1b2-038': {
    title: 'Kingad jalast ja vaikus bussis — kas eestlane on tõesti kinnine?',
    phases: grammar('Kordamine: sageli, minu kogemuse järgi + tegusõna teisel kohal, peetakse milleks · B2: ettevaatlik üldistus — kipuvad + da, näivad / tunduvad olevat, pigem … kui …, üldjuhul, teatud määral, ei saa öelda, et kõik …'),
    format: 'game',
    topic: 'neighbours',
    canDo: 'Ma loen umbes 450-sõnalist artiklit kommetest ja kultuurišokist ning järeldan autori hoiaku, arutlen märksõnakaartidega, kas uustulnuk peab kohanema, ja vastan ka siis, kui partner toob uue asjaolu, ning kirjutan umbes 180-sõnalise arutluse.',
    teacherPage: {
      goal: 'Игра «правда или миф?», статья об обычаях (≈ 450 слов), осторожное обобщение (kipuvad, näivad olevat), дискуссия по карточкам; дома рассуждение 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин) и игра — два утверждения; статья — абзацы 1–4 и вопросы 1–5; станция 3 — правило и пост новичка, черновик 5 мин; дискуссия — по одному аргументу с примером.',
      hook: 'Сначала «Parandatud versioon» (5 мин): три отмеченных предложения из жалобы (037). Затем игра устно: «Правда, миф или „зависит“? 1) В гостях в Эстонии снимают обувь. 2) Эстонец никогда не разговаривает в автобусе. 3) Приглашение в сауну — знак доверия.» Очко за ответ, ещё одно за причину. Ответа не давайте — его даст статья.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon» (три предложения из жалобы 037); затем игра «Õige, müüt või sõltub?» устно, вы ведёте счёт',
        '5–25: станция 2 — 10 слов + 3 слова повторения: uurija, väitma, võrdlema (2 мин), схема «одно поведение — два прочтения» и картинка (3 мин), статья (8 мин), 7 вопросов, из них 3 на вывод (7 мин)',
        '25–49: станция 3 — sageli / minu kogemuse järgi / peetakse одной строкой, B2: kipuvad + ma, näivad olevat, pigem … kui, üldjuhul (4 мин); уголок произношения: õ ä ö ü (5 мин); пост новичка с 8 пропусками без банка (5 мин); черновик рассуждения в классе, 10 мин',
        '49–70: станция 4 — дискуссия по карточкам до 4 минут со скрытой информацией (3 мин подготовка), карточка поддержки по желанию; выход: 30 секунд — итоговая позиция (3 мин); самопроверка (2 мин); итог очков',
        '70–75: домашнее задание: закончить рассуждение (170–190 слов) — его читает и комментирует однокурсник; голосовое 1 мин, Harjuta → moodul 8',
        'Kui aega jääb (75–90): ученик объясняет новому коллеге четыре ситуации (обувь, обед в тишине, сауна, опоздание) — по 2 очка за осторожное обобщение с примером',
      ],
      sources: 'Статья «Kas eestlane on tõesti kinnine?» — учебный текст KeeleSepp (люди вымышлены), без статистики. Общие представления: фазы культурного шока (медовый месяц, кризис, привыкание, адаптация) — модель К. Оберга (1960), обратный шок при возвращении; уличную обувь дома и в гостях обычно снимают; приглашение в сауну часто — знак доверия; вырусский обычай дымной сауны — в списке нематериального наследия ЮНЕСКО. Всё это частые обычаи, не правило для всех — это и есть тема урока.',
      groups: 'Игра — все сразу, вы ведёте счёт. Статья — каждый сам, вопросы на вывод сравнивают в паре. Дискуссия: две стороны (карточки A и B); в 1:1 вы берёте сторону, которую ученик не выбрал.',
      errors: [
        '«Eestlased kipuvad olla vaiksed» → «… kipuvad olema vaiksed» (kippuma + ma-tegevusnimi).',
        '«Nad näivad on kinnised» → «Nad näivad olevat kinnised» (näima / tunduma + olevat).',
        '«Eestlased on pigem vaiksed nagu kinnised» → «… pigem vaiksed kui kinnised» (pigem … kui).',
        '«Minu kogemuse järgi eestlased on abivalmid» → «Minu kogemuse järgi on eestlased abivalmid» (глагол вторым).',
      ],
      notes: [
        'Формат — игра с очками: крючок, вопросы к статье (кто больше угадал в прогнозе) и дискуссия. Не оценивайте культуры как «лучше / хуже»; цель — осторожное обобщение и пример из своей жизни. Ученику без эстонских соседей: коллеги, учителя ребёнка, врач, продавцы.',
        'sageli, minu kogemuse järgi, peetakse milleks (B1+) — повтор одной строкой. Цель B2 — оттенки уверенности: kipuvad + ma (склонны), näivad / tunduvad olevat (кажется), pigem … kui (скорее … чем), üldjuhul / teatud määral. Это язык дискуссии, в которой никто не обижен.',
        'Тема чувствительная: если ученик говорит «эстонцы нас не любят», не спорьте и не соглашайтесь — попросите конкретный случай и осторожную формулировку. Обратная связь, 2–3 цели: аргумент + пример; одна осторожная формулировка B2; ответ на новую информацию. Во время дискуссии не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station((purpose(revision('038_d_revise', 'b1b2-037', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kaebuses märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kaebus saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('038_d_talk', 'Mäng: õige, müüt või sõltub?', 'Kolm väidet: 1) Eestis võetakse külas kingad jalast. 2) Eestlane ei räägi bussis kunagi. 3) Saunakutse on usalduse märk. Ütle iga väite kohta kohe: õige, müüt või sõltub — ja miks (punkt vastuse ja punkt põhjuse eest). Siis räägi umbes minut: mis sind Eestis või välismaal üllatas.', [
        'Õige, müüt või sõltub? Miks?',
        'Mis sind Eestis või välismaal esimesel aastal kõige rohkem üllatas? Too näide.',
        'Kas sa said hiljem aru, miks inimesed nii tegid?',
      ], [60, 90]), 'Sinu kogemus on mängu esimene kaart; pärast artiklit näed, kas sinu vastused pidasid paika.'), { task: 'S14', fluency: true }),
      'Mäng: punkt vastuse ja punkt põhjuse eest; ära ütle õiget vastust — selle annab artikkel. Üks-ühele: vasta ka ise ühe looga. Ära paranda ega vaidle; pane kirja, kas õpilane üldistab („kõik eestlased …”) — see tuleb jaamas 3 tagasi. Kui õpilane elab Eestis kaua: „Mida sa seletaksid inimesele, kes kolis Eestisse eile?”')), CUT_V6_HOOK),
      station((withReview(tag(B.vocab('038_d_vocab', 'Tunni sõnad.', ['komme — обычай', 'kultuurišokk — культурный шок', 'kohanema — приспосабливаться', 'harjuma — привыкать', 'üldistus — обобщение', 'kinnine — замкнутый', 'viisakas — вежливый', 'solvuma — обижаться', 'uustulnuk — новичок', 'usaldus — доверие']), { topic: ['komme', 'kohanema', 'üldistus', 'kultuurišokk', 'uustulnuk'] }), ['uurija', 'väitma', 'võrdlema'])), 2, 20),
      purpose(B.diagram('038_d_scheme', 'compare', { title: 'Skeem: üks käitumine, kaks tõlgendust.', instruction: 'Vaata skeemi enne lugemist. Lugedes leia tekstist, kuidas autor iga käitumist teisiti seletab, ja lisa paremale poolele üks oma näide.', left: 'Uustulnuk arvab esimesel talvel', right: 'Mida see sageli tegelikult tähendab', leftItems: 'bussis on vaikne — inimesed on ebasõbralikud\nkolleeg ei küsi mu pere kohta — ma ei huvita teda\nkingad tuleb jalast võtta — mind ei usaldata', rightItems: 'vaikus — teise inimese ruumi austamine\nei küsi — ei taha liiga isiklik olla\nkingad jalast — kodu puhtus, tavaline komme' }, 'full', 'g_read'), 'Skeem aitab sul näha, et sama tegu võib eri kultuuris tähendada eri asja.'),
      why(teach(tag(purpose(B.reading('038_d_text', 'Loe artiklit.', 'Loe artiklit kommetest (umbes 8 minutit) ja vasta. Küsimustes 5–7 pole vastust sõna-sõnalt: järelda ja näita lauset, mis seda toetab.', 'Kas eestlane on tõesti kinnine?', [
        'Kui küsida Eestisse kolinud inimeselt, milline on eestlane, kuuleb sageli sama vastust: vaikne, kinnine, natuke külm. Peaaegu sama sageli lisab ta aga kohe: „Kuid kui sa ta kord tundma õpid, on ta kõige kindlam sõber.” Kumb on siis tõsi? Võib-olla mõlemad — ja võib-olla ei kumbki.',
        'Paljud uustulnukad kirjeldavad oma esimest aastat sarnaselt. Esimestel kuudel tundub kõik huvitav: vanalinn, metsad, see, et asjad toimivad. Siis tuleb talv. Bussis on vaikne, kolleegid ei küsi pere kohta ja keegi ei kutsu külla. Paljud hakkavad mõtlema, et nad ei meeldi kellelegi. Uurijad nimetavad seda kultuurišoki kriisiks. See ei ole haigus ega nõrkus, vaid tavaline etapp, mis enamasti läheb mõne kuu pärast üle. Kriisile järgnevad harjumine ja lõpuks kohanemine.',
        'Kriisi ajal kipume tegema kiireid järeldusi. Vaikus bussis näib olevat ebaviisakus, kuigi paljude eestlaste jaoks on see pigem viisakus kui külmus: nad ei taha teise inimese ruumi tungida. Kolleeg, kes ei küsi pere kohta, ei pruugi olla ükskõikne; ta võib arvata, et see oleks liiga isiklik. Ka kingad, mis külas jalast võetakse, ei ole umbusalduse märk, vaid tavaline komme, mis on seotud kodu puhtuse ja pika pori-aastaajaga. Teine asi, mis uustulnukaid üllatab, on aeg. Kokkulepitud ajast peetakse tööl ja külaskäigul üldjuhul kinni ning kümneminutiline hilinemine ilma sõnumita võib kolleegi pahandada. Teisalt ei oodata külaskäigul pikka lauakõnet ega tuhandet viisakusväljendit: lühike „aitäh, oli tore” on täiesti piisav. See, mis ühes kultuuris tundub kuiv, on teises lihtsalt otsekohene.',
        'Samas oleks vale väita, et kõik eestlased on ühesugused. Linnas ja maal, nooremate ja vanemate seas, Tallinnas ja Võrumaal on kombed teatud määral erinevad. Ka „kinnisuse” mõõt sõltub sellest, kellega võrrelda. Lõunamaalt tulnud inimesele tunduvad eestlased vaiksed, Soomest tulnule aga sageli täiesti tavalised. Ka keel mängib oma osa: kes räägib eesti keelt kas või natuke, sellega räägitakse sageli soojemalt, sest pingutust märgatakse ja hinnatakse. Üldistus ütleb seega rohkem võrdleja kui võrreldava kohta.',
        'Huvitav on ka vastupidine kogemus. Eestlane, kes on aastaid elanud lõunamaal, võib koju tulles tunda, et tema oma rahvas on külm. Seda nimetatakse vastupidiseks kultuurišokiks. Kodu ei ole muutunud — muutunud on tema pilk. Selline kogemus näitab hästi, et „külm” ja „soe” ei ole rahva omadused, vaid võrdluse tulemus.',
        'Mida siis uustulnuk teha saab? Esiteks: ära tee ühe kogemuse põhjal järeldust kogu rahva kohta. Teiseks: küsi. Kui sa ei tea, kas kingad tuleb jalast võtta, vaata, mida teeb pererahvas, või küsi lihtsalt. Eestlane vastab küsimusele enamasti meelsasti ja põhjalikult, isegi kui ta ise vestlust ei alusta. Kolmandaks: võta vastu kutse, kui see tuleb. Saunakutse, mida peetakse usalduse märgiks, võib tulla alles teisel talvel, kuid see on ootamist väärt. Ja neljandaks: ära unusta oma kombeid. Kohanemine ei tähenda iseenda kaotamist.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Mida lisab Eestisse kolinud inimene sageli pärast sõnu „vaikne, kinnine”?', 'et tundma õpitud eestlane on kõige kindlam sõber'],
        ['Mis juhtub paljude uustulnukatega esimesel talvel?', 'bussis on vaikne, kolleegid ei küsi, keegi ei kutsu külla; nad arvavad, et nad ei meeldi kellelegi (kriis)'],
        ['Mida tähendab vaikus bussis paljude eestlaste jaoks?', 'pigem viisakust: nad ei taha teise inimese ruumi tungida'],
        ['Mida soovitab autor uustulnukale teha?', 'mitte teha järeldust ühe kogemuse põhjal, küsida, võtta kutse vastu ja mitte unustada oma kombeid'],
        ['Miks kirjutab autor, et üldistus ütleb „rohkem võrdleja kui võrreldava kohta”? Järelda.', 'see, kas eestlane tundub vaikne, sõltub sellest, kust inimene tuli ja millega ta võrdleb'],
        ['Mida tahab autor näidata vastupidise kultuurišoki näitega? Järelda.', 'et „külm” ja „soe” ei ole rahva omadused, vaid sõltuvad vaatajast ja võrdlusest'],
        ['Milline on autori hoiak kohanemise suhtes? Millele ta viimase lausega vihjab?', 'kohaneda tasub, kuid oma kombeid ei pea kaotama; kohanemine ei ole enda unustamine'],
      ]), 'Pärast lugemist on sul arutelu jaoks näited ja teadmine, et kultuurišokk on tavaline.'), { task: 'R15', voice: 'expert' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi järgi: miks on samad inimesed bussis vaiksed ja köögis jutukad? Pärast: õpilane lisab skeemi paremale poolele ühe oma näite. Mängupunkt igale õigele prognoosile tunni alguse mängust. Küsimused 5–7 on järeldusküsimused: nõua lauset, millele vastus toetub. Tekst on õppetekst.'), [
        '1. lõik: „Kuid kui sa ta kord tundma õpid, on ta kõige kindlam sõber.”',
        '2. lõik: „Bussis on vaikne, kolleegid ei küsi pere kohta ja keegi ei kutsu külla.” — kultuurišoki kriis.',
        '3. lõik: vaikus on „pigem viisakus kui külmus”.',
        '6. lõik: neli nõuannet — ära tee järeldust ühe kogemuse põhjal, küsi, võta kutse vastu, ära unusta oma kombeid.',
        'Järeldus 4. lõigust: „Lõunamaalt tulnud inimesele tunduvad eestlased vaiksed, Soomest tulnule … tavalised.”',
        'Järeldus 5. lõigust: „„külm” ja „soe” ei ole rahva omadused, vaid võrdluse tulemus”.',
        'Järeldus 6. lõigust: „Kohanemine ei tähenda iseenda kaotamist.”',
      ]),
      retire('038_d_hook', CUT_HOOK),
      retire('038_d_radio', 'v5 alternates the input (036 reading, 037 listening, 038 reading); the 105-s radio was below the B2 listening length (audit 2026-11-25)'),
      retire('038_d_know', CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('038_p_notice', 'Märka: kui kindlalt ma seda ütlen?', [
        'Artiklist: kriisi ajal kipume tegema kiireid järeldusi · vaikus **näib olevat** ebaviisakus · see on **pigem** viisakus kui külmus · kombed on **teatud määral** erinevad · eestlane vastab enamasti meelsasti · **oleks vale väita, et kõik** …',
        'Kordamine (B1): pehmenda — sageli, enamasti, paljud (mitte kõik) · Minu kogemuse järgi on … (tegusõna teisel kohal) · eestlasi **peetakse** kinnisteks (pidama milleks).',
        'B2: kalduvus — kippuma + ma-tegevusnimi: Uustulnukad **kipuvad** üldistama. · mulje — näima / tunduma + olevat: Eestlased **tundusid** mulle **olevat** kinnised. (Kas nad on? Ei tea.)',
        'B2: täpsusta — pigem … kui … (pigem vaikne kui külm) · **üldjuhul** (tavaliselt, mitte alati) · teatud määral (osaliselt) · **Ei saa öelda, et kõik** …',
        'Vene keeles: «склонны» = kipuvad + ma (kipuvad olema, mitte „kipuvad olla”); «кажется, что они …» = näivad olevat; «скорее …, чем …» = pigem … kui …; «как правило» — eesti keeles parem üldjuhul või enamasti.',
      ], 'full'), 'Kordamine ühe minutiga (sageli, minu kogemuse järgi, peetakse). Siis B2 samm: kuidas öelda, et midagi on tavaline, aga mitte alati. Lase õpilasel leida artiklist kolm ettevaatlikku lauset ja öelda, kui kindel iga lause on (on → paljud → näivad olevat → kipuvad). Rõhutatud on vormid, mida õppija blogipostituses ise kirjutab; ülejäänu on Harjutas.'), 3, 24),
      voiceCorner('038_p_voice', 'õ, ä, ö, ü.', 'Kuula õpetajat ja loe järele. Hoia täishäälikud selged: võõras, külm, ühesugune, üldistama, kõik.', [
        'Võõras inimene tundub alguses külm, kuid see on pigem viisakus.',
        'Ühe kogemuse põhjal ei saa öelda, et kõik on ühesugused.',
        'Külas võetakse kingad jalast; see on tavaline komme.',
        'Uustulnukad kipuvad esimesel talvel kiiresti üldistama.',
      ], 'vokaalid', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — õ, ä, ö, ü. Vene keele harjumusega kõlab õ nagu ы, ü nagu ю ja ä nagu э: „võõras” muutub „выырас”-ks ja „ühesugune” on raske ära tunda. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, milline täishäälik jäi ebaselgeks. Selged sõnad aitavad jaamas 4 arutelus.'),
      why(tag(purpose(B.formtext('038_p_post', 'Uustulnuka blogi: minu esimene talv.', 'Eestisse kolinud inimene kirjutab blogisse. Kirjuta lünka üks sobiv sõna. Sulgudes on vihje. Panka ei ole.', 'Kas eestlased on tõesti külmad?', [
        'Kui ma eelmisel sügisel Tartusse kolisin, [tundusid] (tunduma; minevik, nemad) eestlased mulle olevat väga kinnised. Bussis oli vaikne ja kolleegid ei küsinud minu pere kohta midagi.',
        '',
        'Nüüd saan aru, et uustulnukad [kipuvad] (kippuma; nemad) esimesel talvel tegema kiireid järeldusi. Vaikus bussis ei ole minu arvates külmus, vaid [pigem] (vastandus) viisakus. Keegi ei taha teise inimese ruumi tungida. Eestlased näivad [olevat] (olema; mulje) väga tähelepanelikud ja abivalmid, kui neilt julgelt midagi küsida.',
        '',
        'Muidugi ei [saa] (saama; eitus) öelda, et kõik eestlased on ühesugused. Linnas ja maal on kombed [teatud] (osaliselt: … määral) määral erinevad.',
        '',
        'Külas võetakse [üldjuhul|enamasti|tavaliselt] (mitte alati, aga sageli) kingad jalast. Minu kogemuse järgi ei pahanda keegi, kui uustulnuk seda enne küsib.',
        '',
        'Teisel talvel kutsus üks kolleeg mind oma maakodu sauna. Alles siis sain aru, et olin teda alguses valesti mõistnud. Saunakutset [peetakse] (pidama milleks; umbisikuline) usalduse märgiks. Soovitan teistele uustulnukatele: ärge tehke ühe kogemuse põhjal järeldust kogu rahva kohta ja küsige julgelt.',
      ]), 'Samamoodi kirjutad kodus arutluse: ettevaatlikult ja näitega.'), { task: 'R03' }), [
        'Mulje minevikus: tundusid (olevat).',
        'Kalduvus: kipuvad + ma.',
        'Vastandus: pigem … (kui).',
        'Mulje: näivad olevat.',
        'Ei saa öelda, et kõik …',
        'Osaliselt: teatud määral.',
        'Sageli, mitte alati: üldjuhul / enamasti / tavaliselt.',
        'pidama milleks, umbisikuline: saunakutset peetakse usalduse märgiks.',
      ]),
      purpose(draft('038_p_draft', 'arutlus kursuse ajaveebis', 'Kirjuta arutluse algus, vähemalt 6 lauset: kas uustulnuk peab kohanema ja sinu esimene argument näitega.', 'sõnavara (ettevaatlik üldistus: kipuvad olema, näivad olevat, pigem … kui …, üldjuhul)', [], [6, 12]), 'Arutluse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.transformation('038_p_soft', 'Ütle ettevaatlikumalt.', 'Uus kolleeg räägib kommetest liiga kindlalt. Ütle iga mõte ettevaatlikumalt antud sõnadega. Panka ei ole.', [
        ['Eestlased on alati vaiksed, kui nad bussis või poes võõrastega kokku puutuvad.', 'kipuvad', 'Eestlased kipuvad olema vaiksed, kui nad bussis või poes võõrastega kokku puutuvad.|Eestlased kipuvad vaiksed olema, kui nad bussis või poes võõrastega kokku puutuvad.'],
        ['Minu uued kolleegid on kinnised ega räägi lõunasöögi ajal peaaegu üldse. (See on sinu mulje.)', 'näivad olevat', 'Minu uued kolleegid näivad olevat kinnised ega räägi lõunasöögi ajal peaaegu üldse.|Uued kolleegid näivad olevat kinnised ega räägi lõunasöögi ajal peaaegu üldse.'],
        ['Vaikus bussis on külmus ja näitab, et inimesed ei taha suhelda.', 'pigem … kui', 'Vaikus bussis on pigem viisakus kui külmus.|Vaikus bussis on pigem austus kui külmus.'],
        ['Eestlane vastab võõra küsimusele alati meelsasti ja põhjalikult.', 'üldjuhul', 'Eestlane vastab võõra küsimusele üldjuhul meelsasti ja põhjalikult.|Üldjuhul vastab eestlane võõra küsimusele meelsasti ja põhjalikult.'],
        ['Kõik eestlased käivad laupäeviti saunas ja kutsuvad sinna ka sõpru.', 'oleks vale väita, et', 'Oleks vale väita, et kõik eestlased käivad laupäeviti saunas ja kutsuvad sinna ka sõpru.'],
        ['Uustulnukad teevad esimesel talvel ühe kogemuse põhjal kiireid järeldusi.', 'kipuvad', 'Uustulnukad kipuvad esimesel talvel ühe kogemuse põhjal kiireid järeldusi tegema.|Uustulnukad kipuvad tegema esimesel talvel ühe kogemuse põhjal kiireid järeldusi.|Esimesel talvel kipuvad uustulnukad ühe kogemuse põhjal kiireid järeldusi tegema.'],
        ['Eestlased olid külmad ja ükskõiksed. (Nii tundus see mulle esimesel talvel.)', 'tundusid olevat', 'Esimesel talvel tundusid eestlased mulle olevat külmad ja ükskõiksed.|Eestlased tundusid mulle esimesel talvel olevat külmad ja ükskõiksed.|Eestlased tundusid olevat külmad ja ükskõiksed.'],
        ['Kõik minu maja naabrid on abivalmid ja aitavad alati, kui midagi küsida. (Sinu kogemus.)', 'minu kogemuse järgi', 'Minu kogemuse järgi on maja naabrid abivalmid ja aitavad, kui midagi küsida.|Minu kogemuse järgi on minu maja naabrid abivalmid ja aitavad alati, kui midagi küsida.|Minu kogemuse järgi on naabrid abivalmid ja aitavad, kui midagi küsida.'],
      ], 'full', 'g_notice'), 'Ettevaatlik lause aitab rääkida kommetest nii, et keegi ei solvu.'), [
        'Alati → kalduvus: kipuvad + ma-tegevusnimi (olema).',
        'Sinu mulje → näivad olevat.',
        'Vastandus → pigem viisakus kui külmus.',
        'Alati → üldjuhul (tavaliselt).',
        'Kõik → oleks vale väita, et …',
        'Kalduvus → kipuvad tegema.',
        'Mulje minevikus → tundusid olevat.',
        'Minu kogemuse järgi + tegusõna teisel kohal: on naabrid.',
      ]), CUT_V6_FORM),
      hide(why(purpose(tag(B.table('038_p_register', 'Vihane postitus või rahulik vastus?', 'Vasakul on vihane postitus foorumis. Paremas veerus on rahulik ja ettevaatlik vastus samal teemal. Kirjuta lünka puuduv sõna.', 'Vihane postitus, Rahulik vastus', [
        'Eestlased on kõik külmad! | Eestlased [näivad] alguses olevat külmad, kuid see muutub.',
        'Bussis ei räägi KEEGI kunagi. | Bussis räägitakse võõrastega [harva].',
        'Mu kolleegid ei huvitu minust üldse. | Kolleegid [kipuvad] isiklikke küsimusi vältima.',
        'Siin ei kutsuta kunagi külla. | Külla [kutsutakse] sageli alles siis, kui ollakse paremini tuttavad.',
        'Kõik vihkavad uustulnukaid. | Oleks [vale] väita, et uustulnukaid ei taheta.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas oma kogemusest rääkida nii, et sind kuulatakse, mitte ei vaielda vastu.'), [
        'Kõik on → mulje: näivad olevat.',
        'Keegi kunagi → harva.',
        'Ei huvitu → kalduvus: kipuvad vältima.',
        'Kunagi → umbisikuline + millal: kutsutakse.',
        'Kõik vihkavad → oleks vale väita, et …',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('038_t_plan', 'Arutelu: argumentide plaan (3 minutit).', 'Teema: kas uustulnuk peab kohalike kommetega kohanema? Vali pool: poolt või vastu. Kirjuta märksõnad. Edukriteeriumid: 1) kaks argumenti, igaühel näide artiklist või oma elust; 2) vähemalt kaks ettevaatlikku üldistust (kipuvad, näivad olevat, pigem … kui, üldjuhul); 3) vastad partneri argumendile ja jõuate lõpus ühise seisukohani või ütled selgelt, milles jäite eri meelt.', ['Minu pool ja esimene lause (30 sekundit):', 'Argument 1 ja näide:', 'Argument 2 ja näide:', 'Mida vastan, kui partner ütleb …:'], 1), 'Plaan aitab sul rääkida argumentidega, mitte ainult tundega.'), 4, 25, { final: 'decide' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('038_t_debate', 'Arutelu märksõnakaartidega (kuni 4 minutit).', 'Öelge kumbki 30 sekundiga oma arvamus, siis arutage kaartide ja näidetega. Reageeri uuele asjaolule. Lõpus leppige kokku või nimetage lahkarvamus.',
        'Kaart A (poolt): märksõnad, ehita neist ise argument ja too näide. 1) töö ja sõbrad — lihtsam; 2) kombed — austus; 3) lapsed — kool, kiirem.',
        'Kaart B (vastu): märksõnad, ehita neist ise argument ja too näide. 1) identiteet — oma keel; 2) mitu rahvust — rikkus; 3) kohanemine — mitte kaotamine.',
        ['Minu arvates …', 'Uustulnukad kipuvad …'], ['Ma ei ole päris nõus, sest …', 'Kas võiksime kokku leppida, et …?']), 'Tulemus: selge seisukoht kahe argumendi ja näitega ning kokkulepe või ausalt nimetatud lahkarvamus.'), 'debate',
      ['Minu kogemuse järgi …, näiteks …', 'Uustulnukad kipuvad …, kuid …', 'Ma ei ole päris nõus, sest …'],
      'Kui partner toob uue asjaolu, muuda oma seisukohta osaliselt ja ütle täpselt, milles.', { task: 'S17', harno: 'S2' }),
      'Õpetaja võtab poole, mida õppija ei valinud. Kuula 30 sekundit vahele segamata, siis arutle. Varjatud info (ütle arutelu keskel): „Mul on oma lugu: mu õepoeg tuli Eestisse kümneaastasena, rääkis koolis ainult eesti keelt ja nüüd, viisteist aastat hiljem, ei oska ta enam oma vanaemaga rääkida.” Õppija peab reageerima: küsima täpsustust, kaaluma uut asjaolu ja muutma oma seisukohta või pakkuma kompromissi (näiteks: kohaneda avalikus elus, hoida keelt ja kombeid kodus). Õnnestunud, kui õppija toob kaks argumenti näitega, kasutab vähemalt kaks ettevaatlikku üldistust (kipuvad, näivad olevat, pigem … kui, üldjuhul), vastab partneri argumendile ja jõuate kokkuleppele või nimetab selgelt, mis jäi lahti. Enne arutelu valib õppija 3 minutiga poole ja märgib kaks argumenti näitega; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 21, { final: 'decide' }),
      exitTalk('038_t_say', 'Ütle 30 sekundiga oma lõplik seisukoht: üks argument näitega ja üks ettevaatlik üldistus.', ['Mis on sinu seisukoht?', 'Mis on sinu parim argument ja näide?', 'Mida sa partnerilt õppisid?'], 'Kas seisukoht on esimeses lauses, kas argumendil on näide ja kas üldistus on ettevaatlik (kipuvad olema, näivad olevat, pigem … kui …)?', 'S17'),
      keepPlace(purpose(selfCheck('038_t_self', ['Lugesin artiklit kommetest ja kultuurišokist ning järeldasin autori hoiaku.', 'Üldistasin ettevaatlikult: kipuvad olema, näivad olevat, pigem … kui …, üldjuhul, teatud määral.', 'Kaitsesin arutelus oma seisukohta ja reageerisin uuele asjaolule.'], 'Arutelu peetud', 'Ma oskan kommetest arutleda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('038_t_essay', 'Kodus: arutlus (umbes 180 sõna).', `Lõpeta tunni mustand: arutlus, 170–190 sõna. Kursusekaaslane vastab sulle. ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Kursuse ajaveebis on teema „Kas uustulnuk peab kohalike kommetega kohanema?”. Kirjuta oma arutlus, mida loevad ka teised kursuslased.',
        points: ['sinu seisukoht ja kui kindel sa oled', 'kaks argumenti, igaühel näide (artiklist või elust)', 'vastaspoole argument ja sinu vastus', 'järeldus: milles tasub kohaneda ja mida hoida'],
        words: [170, 190],
      }), 'Kursuslased loevad sinu arutlust ja kommenteerivad; see on ka B2-eksami arutluse harjutus.')), 6)), { task: 'W14', main: true, level: 4 }),
      writingRubric('038_t_rubric', 'Hindamisjuhend: arutlus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu arvates peab uustulnuk kohanema. Kõik eestlased on vaiksed ja meie peame ka olema vaiksed. Eestlased kipuvad olla kinnised. Kingad tuleb jalast võtta. Aga oma keelt ei pea unustama. Kokkuvõttes on see raske küsimus.” Hinnang: ülesanne 2 (seisukoht ja vastaspool on olemas, kuid argumentidel pole näidet ja järeldus ei ütle, milles kohaneda), ülesehitus 2 (lõike ei ole, sidendeid on vähe), sõnavara 2 („vaiksed” kordub; puuduvad komme, kultuurišokk, identiteet), grammatika 1 („kõik eestlased on” — liiga kindel üldistus; „kipuvad olla” → kipuvad olema; lause „Aga oma keelt …” vastandab ilma põhjenduseta). Kui õppija lisab näited ja pehmendab üldistused (kipuvad olema, näivad olevat, pigem … kui), saab ta 9/12 (75 %).', true),
      retire('038_t_cards', CUT_INPUT),
      retire('038_t_explain', 'v4 product (explain four customs, phrases given) → the debate with keyword cards 038_t_debate; the explanation game is in the teacher plan („Kui aega jääb”)'),
      retire('038_t_more', CUT_OLDTASK),
      retire('038_t_exit', CUT_DRILL),
      retire('038_t_letter', CUT_OLDTASK),
      retire('038_t_home', CUT_HOME),
      retire('038_t_homework', CUT_HOME),
    ],
  },

  'b1b2-039': {
    title: 'Külaline tuleb suvel — kuhu sa ta viid?',
    phases: grammar('Kordamine: käisin / olen käinud / olin kuulnud · B2: ajasuhted loos — selleks ajaks, kui …, oli juba …; alles siis, kui …; niipea kui …; pärast seda, kui …; enne kui …'),
    format: 'case',
    topic: 'culture',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest selle kohta, kuhu Eestis külaline viia, ja järeldan giidi hoiaku, leian päris lehelt sündmuse või muuseumi, soovitan seda külalisele ka siis, kui tema plaan muutub, ning kirjutan reisifoorumisse umbes 180-sõnalise soovituse.',
    teacherPage: {
      goal: 'Радио «Куда повести гостя?» (2 голоса, 3 мин), связи времени в рассказе, реальное событие с сайта (задание-связь), совет гостю; дома отзыв 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и утверждения 1–7; станция 3 — правило и отзыв на форуме, черновик 5 мин; совет без третьего препятствия, поиск на сайте — дома.',
      hook: 'Сначала «Parandatud versioon» (5 мин): три отмеченных предложения из рассуждения (038). Затем утверждение устно: «Väide: külalisele tuleb näidata seda, mida turistid näevad — vanalinna ja kuulsaid kohti.» Ученик сразу говорит, согласен ли, и одну причину. Не исправляйте; отметьте прошедшие времена — это тема станции 3.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon» (три предложения из рассуждения 038); затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: praam, sõiduplaan, otsus (2 мин), формула «хороший совет» как рамка для слушания и картинка (3 мин), радио дважды (8 мин), 10 утверждений верно / неверно, из них 3 на вывод (5 мин)',
        '23–48: станция 3 — käisin / olen käinud / olin käinud одной строкой, B2: selleks ajaks, kui; alles siis, kui; niipea kui; enne kui (4 мин); уголок произношения: ударение на первом слоге (5 мин); отзыв на форуме с 9 пропусками без банка (6 мин); черновик совета в классе, 10 мин',
        '48–70: станция 4 — 5 мин поиск настоящего события или музея (Visit Estonia или сайт места), совет гостю по телефону со скрытой информацией (6–8 мин), карточка поддержки по желанию; выход: 30 секунд — итоговый совет (3 мин); самопроверка (2 мин)',
        '70–75: домашнее задание: закончить совет для форума (170–190 слов) с тремя строками «Minu eesti keele võrgustik», голосовое 1 мин, Harjuta → moodul 8',
        'Kui aega jääb (75–90): у кассы музея — семейный билет, экскурсия на нужном языке, камера хранения (вы — кассир, цены придуманные)',
      ],
      sources: 'Радио «Kuhu viia külaline?» — учебный текст KeeleSepp (ведущий Tõnu и гид Merike вымышлены), без точных чисел и дат. Общие факты: певческий праздник — раз в несколько лет на Певческом поле в Таллине, билеты на большой концерт раскупают заранее; Ночь музеев — каждый май, музеи открыты до позднего вечера; Eesti Rahva Muuseum в Тарту; Lennusadam — морской музей в старом ангаре гидросамолётов с подводной лодкой; фольклорный фестиваль в Вильянди летом многолюден. Ссылки задания-связи: https://www.visitestonia.com/et и собственная страница музея или фестиваля (страницы при подготовке не открывались; это главный сайт Visit Estonia). Цены и даты ученик берёт сам с сайта.',
      groups: 'Утверждение — каждый сам. Радио — каждый сам, вопросы на вывод сравнивают в паре. Станция 4: каждый находит своё событие на сайте; один — гость с вашей карточкой, другой советует; потом смена. В 1:1 гость — вы.',
      errors: [
        '«Selleks ajaks, kui me jõudsime, piletid said otsa» → «…, olid piletid juba otsa saanud» (раньше другого прошлого — давнопрошедшее, и глагол сразу после придаточного).',
        '«Alles siis, kui ma kuulsin koori, ma sain aru» → «Alles siis, kui kuulsin koori, sain ma aru» (после придаточного глагол первым).',
        '«Niipea kui me tuleme, me helistame» → «Niipea kui jõuame, helistame» (порядок: придаточное, потом глагол).',
        '«Pärast kui ma käisin» → «Pärast seda, kui käisin …» / «Pärast käiku …».',
      ],
      notes: [
        'Формат — реальный случай: гость с ребёнком, без машины и с небольшим бюджетом. Ученик выбирает и советует, а не перечисляет всё подряд. Ученику, который мало ходит в музеи: «место, которое ты знаешь лучше всего» — свой город, парк, рынок, Нарвский замок.',
        'Задание-связь: ученик открывает настоящий сайт (Visit Estonia или сайт музея / фестиваля) и берёт оттуда название, дату, цену и как добраться. Не копировать текст сайта — записать своими словами. Если в классе нет интернета, это делается дома до разговора, а в уроке — по памяти.',
        'Прошедшие времена (B1) — повтор одной строкой. Цель B2 — связать события во времени (что было раньше чего): это язык рассказа-отзыва и совета «из опыта». Обратная связь, 2–3 цели: временная связка + давнопрошедшее; совет с учётом желаний гостя; оценка с причиной.',
      ],
    },
    discover: [
      station(half(purpose(revision('039_d_revise', 'b1b2-038', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kommete-arutluses märkis. Ütle ühe reaga, mis paremaks läks.'), 'Sinu arutlus saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('039_d_talk', 'Väide: külalisele tuleb näidata seda, mida kõik turistid näevad.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: kuhu sa viisid oma külalise või kuhu sind viidi ja mis jäi meelde.', [
        'Väide: „Külalisele tuleb näidata seda, mida kõik turistid näevad — vanalinna ja kuulsaid kohti.” Kas oled nõus? Miks?',
        'Kuhu sa viisid oma külalise või kuhu sind viidi? Mis jäi meelde?',
        'Mis oli elamus ja mis pettumus?',
      ], [60, 90]), 'Sinu kogemus annab soovitusele esimese näite.'), { task: 'S07', fluency: true }),
      'Üks-ühele: vasta ka ise ühe looga. Ära paranda; pane kirja, milliseid mineviku vorme õppija kasutab ja kas ta ütleb, mis juhtus enne mida (see tuleb jaamas 3 tagasi). Kui õppija ei ole kedagi võõrustanud: „Kuhu sa viiksid sõbra, kes tuleb sinu linna esimest korda?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('039_d_vocab', 'Tunni sõnad.', ['elamus — впечатление', 'pettumus — разочарование', 'väärt — стоящий', 'soovitama — советовать', 'giid — гид', 'näitus — выставка', 'rahvarohke — многолюдный', 'külastama — посещать', 'külaline — гость', 'eelistus — предпочтение']), { topic: ['elamus', 'soovitama', 'külaline'] }), ['praam', 'sõiduplaan', 'otsus'])), 2, 18),
      purpose(B.diagram('039_d_scheme', 'formula', { title: 'Skeem: hea soovitus külalisele.', instruction: 'Pärast kuulamist kirjuta valemi iga rea juurde, mida giid selle kohta ütles. Siis mõtle oma külalisele: mis on tema soov?', nodes: 'Külalise soov | Mida ta armastab? Kellega ta tuleb? Kui palju on raha ja aega?\nÜks valik, mitte kõik | Üks koht või sündmus, mis sobib just talle\nMinu kogemus | Ma käisin seal …; selleks ajaks, kui jõudsime, oli …\nPlaan B | Kui sajab või on liiga rahvarohke, siis …' }, 'full', 'g_read'), 'Valem aitab sul anda nõu, mis sobib külalisele, mitte ainult sulle.'),
      why(teach(tag(withSource(purpose(B.examListen('039_d_radio', 'Kuulamine: raadiosaade „Kuhu viia külaline?”.', 'Saatejuht räägib giidiga, kuhu Eestis külaline viia. Loe väited läbi, kuula kaks korda ja otsusta: õige või vale.', 'truefalse', [
        'Tõnu: Tere! Suvi on külaliste aeg. Sugulased ja sõbrad tulevad Eestisse ja võõrustaja küsib endalt: kuhu ma nad viin? Stuudios on giid Merike, kes on kakskümmend aastat külalisi Eestis ringi juhtinud. Merike, mis on kõige sagedasem viga?',
        'Merike: Tere! Kõige sagedasem viga on see, et tahetakse näidata kõike. Kolme päevaga Tallinn, Tartu, Saaremaa ja veel raba ka. Selleks ajaks, kui külaline koju sõidab, on ta nii väsinud, et ei mäleta midagi peale bussiakna. Minu nõuanne: küsi enne, mida külaline armastab, ja vali üks või kaks asja.',
        'Tõnu: Mida sina ise soovitad?',
        'Merike: Oleneb külalisest. Kui ta tuleb suvel ja satub laulupeo ajale, on see elamus, mida ei unusta. Aga piletid tuleb osta varakult. Mäletan, kuidas üks pere tuli Saksamaalt ja tahtis lauluväljakule minna. Niipea kui nad lennukilt maha tulid, hakkasid nad pileteid otsima — aga selleks ajaks olid suurkontserdi piletid juba ammu otsa saanud.',
        'Tõnu: Mis siis sai?',
        'Merike: Läksime rongkäiku vaatama, mis on tasuta. Ja alles siis, kui tuhanded inimesed rahvariietes mööda tänavat kõndisid ja laulsid, said nad aru, mis see pidu eestlastele tähendab. Pärast seda, kui olin neile seletanud laulva revolutsiooni lugu, nuttis pereema. Nii et pettumusest sai elamus.',
        'Tõnu: Ja kui sajab vihma?',
        'Merike: Siis muuseum. Eesti Rahva Muuseum Tartus sobib nii täiskasvanutele kui ka lastele. Lastega peredele soovitan Lennusadamat Tallinnas: seal on vana allveelaev, kuhu saab sisse minna. Ma pole veel näinud ühtegi last, kes oleks sealt igavusega lahkunud.',
        'Tõnu: Kas suured festivalid ei ole pigem noortele?',
        'Merike: Viljandi folk on väga rahvarohke ja lärmakas. Väikese lapsega ma sinna ei läheks, sest seal on lihtne üksteist kaotada. Aga kui külaline armastab muusikat ja ei karda rahvamassi, siis miks mitte. Rahulikuma elamuse annab väike külamuuseum, kus perenaine räägib ise oma vanaema lugu. Neid kohti ei leia ühestki reitingust — küsi kohalikelt.',
        'Tõnu: Paljudel külalistel ei ole autot. Kas see on probleem?',
        'Merike: Üldse mitte. Tallinnast Tartusse sõidab rong, mis on mugav, ja Tartus jõuab bussiga kõikjale. Saartega on keerulisem, sest pärast seda, kui praam on sadamasse jõudnud, peab bussi sageli ootama. Enne kui sõidad, vaata sõiduplaan üle. Ja niipea kui plaan on paigas, osta piletid ette, sest suvel on bussid täis.',
        'Tõnu: Ja muuseumiöö?',
        'Merike: Muuseumiöö on mais, nii et suvekülalisele see ei sobi. Kevadel on see aga suurepärane: muuseumid on lahti hilisõhtuni ja enamasti tasuta.',
        'Tõnu: Üks nõuanne lõpetuseks?',
        'Merike: Ära näita külalisele ainult seda, mida turistid näevad. Näita seda, mida sina armastad. Kui sa räägid kohast, kus oled ise õnnelik olnud, on see parem kui ükski reisijuht.',
        'Tõnu: Aitäh, Merike!',
      ], [
        ['Merikese arvates on kõige sagedasem viga see, et külalisele näidatakse liiga vähe.', false],
        ['Merike soovitab enne küsida, mida külaline armastab, ja valida üks või kaks asja.', true],
        ['Saksamaalt tulnud pere ostis laulupeo piletid varakult internetist.', false],
        ['Pere vaatas lõpuks laulupeo rongkäiku, mis on tasuta.', true],
        ['Lennusadamas saab minna vana allveelaeva sisse.', true],
        ['Väikese lapsega soovitab Merike kindlasti minna Viljandi folgile.', false],
        ['Muuseumiöö on hea valik ka suvel tulevale külalisele.', false],
        ['Merike tahab öelda, et kiire ringsõit kõikjale annab külalisele vähe mälestusi.', true],
        ['Saksa pere lugu näitab, et pettumusest võib saada elamus, kui keegi seletab, mida nähakse.', true],
        ['Merikese arvates on reitingutes olevad kohad alati paremad kui need, mida soovitavad kohalikud.', false],
      ], 'g_read'), 'Kuuled, kuidas giid valib külalisele ühe koha ja plaani B; kohe teed sama oma külalisega.'), 'KeeleSepp õppesaade'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamine, 20 minutit koos sõnade, valemi ja pildiga (umbes 3 minutit, kaks korda). Enne kuulamist loeb õpilane väited ja joonib alla võtmesõnad. Pärast kuulamist küsi pildi järgi: kuidas kogemusest saab soovitus? Seejärel täidab õpilane valemi giidi näidetega. Väited 8–10 on järeldusväited (giidi hoiak): nõua põhjendust kuuldust. Saade on õppetekst, inimesed on välja mõeldud.'), [
        'Vale: viga on see, „et tahetakse näidata kõike”.',
        'Õige: „küsi enne, mida külaline armastab, ja vali üks või kaks asja”.',
        'Vale: piletid „olid … juba ammu otsa saanud”, kui pere hakkas otsima.',
        'Õige: „Läksime rongkäiku vaatama, mis on tasuta.”',
        'Õige: „vana allveelaev, kuhu saab sisse minna”.',
        'Vale: „Väikese lapsega ma sinna ei läheks.”',
        'Vale: „Muuseumiöö on mais, nii et suvekülalisele see ei sobi.”',
        'Järeldus, õige: väsinud külaline „ei mäleta midagi peale bussiakna”.',
        'Järeldus, õige: „Nii et pettumusest sai elamus.”',
        'Järeldus, vale: parimaid kohti „ei leia ühestki reitingust — küsi kohalikelt”.',
      ]),
      retire('039_d_hook', CUT_HOOK),
      retire('039_d_story', 'second input: a sentence-bank story (Harno R4) — v5: one input a lesson, 039 is listening; the bank is not used for B2 gaps (G4)'),
    ],
    practice: [
      station(teach(B.notice('039_p_notice', 'Märka: mis juhtus enne mida?', [
        'Saatest: Selleks ajaks, kui külaline koju sõidab, on ta väsinud · **Niipea kui** nad lennukilt maha tulid, hakkasid nad otsima · selleks ajaks olid piletid juba otsa saanud · **Alles siis, kui** tuhanded inimesed kõndisid, said nad aru · Pärast seda, kui olin seletanud, nuttis pereema',
        'Kordamine (B1): lihtminevik käisin (aeg on teada) · täisminevik **olen käinud** (kogemus praeguseni) · enneminevik olin käinud (enne teist minevikku).',
        'B2: selleks ajaks, kui … → teises osas sageli enneminevik: Selleks ajaks, kui jõudsime, oli järjekord juba **tekkinud**. · Ta oli kohast juba varem **kuulnud**. · pärast seda, kui + enneminevik: Pärast seda, kui giid oli loo **rääkinud**, …',
        'B2: niipea kui (kohe pärast) · alles siis, kui (mitte varem) · **enne kui** + olevik või tavaline minevik: Enne kui sinna **lähete**, võtke söök kaasa. · kõrvallause järel tuleb tegusõna kohe: …, said nad aru.',
        'Soovitus kogemusest: Ma käisin seal …; ainus **pettumus** oli …; see on külastamist **väärt**.',
        'Vene keeles: «к тому времени, когда …» = selleks ajaks, kui …; «только когда …» = alles siis, kui …; «как только» = niipea kui; что было раньше — oli + -nud (enneminevik).',
      ], 'full'), 'Kordamine ühe minutiga (käisin, olen käinud, olin käinud). Siis B2 samm: sidesõnad, mis näitavad, mis juhtus enne mida. Lase õpilasel joonistada Saksa pere loo ajajoon ja panna sellele neli sündmust. Rõhutatud on vormid, mida õppija foorumiarvustuses ise kirjutab; ülejäänud vormid on Harjutas.'), 3, 25),
      voiceCorner('039_p_voice', 'rõhk esimesel silbil.', 'Kuula õpetajat ja loe järele. Rõhk jääb esimesele silbile ka pikas sõnas: Lennusadam, külastamist, elamus.', [
        'Lennusadam on külastamist väärt, eriti lastega.',
        'Selleks ajaks, kui jõudsime, oli järjekord juba tekkinud.',
        'Elamus oli suurem, kui olin oodanud.',
        'Alles siis, kui giid oli loo rääkinud, saime aru.',
      ], 'rõhk', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — rõhk. Eesti sõnas on rõhk esimesel silbil ka siis, kui sõna on pikk; vene keele harjumusega liigub rõhk keskele („LennuSAdam”, „külasTAmist”, „eLAmus”) ja kuulaja ei tunne sõna ära. Loe iga rida ette, õppija loeb järele, siis üksi; plaksutage esimesel silbil. Sama rütm aitab jaamas 4 külalisele soovitust anda.'),
      why(purpose(B.formtext('039_p_review', 'Arvustus reisifoorumis.', 'Reisija kirjutab foorumisse arvustuse. Kirjuta lünka üks sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Lennusadam vihmase ilmaga — soovitan!', [
        'Käisime augustis Tallinnas koos õe ja tema kümneaastase pojaga. Plaan oli minna randa, kuid niipea [kui] (sidesõna) hommikul ärkasime, hakkas vihma sadama.',
        '',
        'Õde oli Lennusadamast juba varem [kuulnud] (kuulma; enneminevik), nii et otsustasime minna sinna. Selleks ajaks, kui jõudsime, oli kassa ette juba pikk järjekord [tekkinud] (tekkima; enneminevik), sest vihmaga tulid kõik muuseumi.',
        '',
        'Poiss jooksis otse allveelaeva juurde. Alles [siis] (sidesõna osa), kui olime laeva sees käinud, mõistsin, kui kitsas seal oli. Pärast seda, kui giid oli meile loo [rääkinud] (rääkima; enneminevik), vaatasime kõike hoopis teise pilguga.',
        '',
        'Elamus oli suurem, kui olin oodanud. Ainus [pettumus] (pettuma → nimisõna) oli kohvik, kus oli kallis ja rahvarohke. Enne kui sinna [lähete] (minema; teie, olevik), võtke kaasa võileivad.',
        '',
        'Kokkuvõttes on see muuseum külastamist [väärt] (= tasub külastada), eriti lastega. Ma olen seal nüüd [käinud] (käima; täisminevik) kaks korda ja soovitan seda kõigile, kes otsivad plaani B vihmase päeva jaoks.',
      ]), 'Samamoodi kirjutad kodus oma soovituse: kogemus ajajoonel ja põhjendatud hinnang.'), [
        'Kohe pärast → niipea kui.',
        'Enne teist minevikku: oli kuulnud.',
        'Selleks ajaks, kui … → enneminevik: oli (juba) tekkinud.',
        'Alles siis, kui …',
        'Pärast seda, kui + enneminevik: oli rääkinud.',
        'Hinnang nimisõnaga: pettumus.',
        'Enne kui + olevik: lähete.',
        'külastamist väärt.',
        'Kogemus praeguseni: olen käinud.',
      ]),
      purpose(draft('039_p_draft', 'soovitus reisifoorumis', 'Kirjuta soovituse algus, vähemalt 6 lauset: üks koht ja sinu kogemus seal — mis juhtus enne mida.', 'grammatika (ajasuhted: selleks ajaks, kui …; alles siis, kui …; enneminevik oli + -nud)', [], [6, 12]), 'Soovituse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.gaps('039_p_museum', 'Mis juhtus enne mida?', 'Kirjuta lünka sulgudes oleva tegusõna sobiv mineviku vorm. Mõtle: kas see juhtus enne teist sündmust? Panka ei ole.', [
        'Selleks ajaks, kui me muuseumisse jõudsime, oli ringkäik juba [alanud]. (algama)',
        'Niipea kui uksed avati, [jooksid] lapsed otse allveelaeva juurde. (jooksma)',
        'Alles siis, kui giid oli loo ära rääkinud, [saime] me aru, miks see koht on tähtis. (saama)',
        'Pärast seda, kui olime terve päeva kõndinud, [jäid] lapsed bussis kohe magama. (jääma)',
        'Enne kui me festivalile läksime, [olime] lugenud, et seal on väga rahvarohke. (olema; enneminevik)',
        'Selleks ajaks, kui külaline koju sõitis, oli ta Eestisse [armunud]. (armuma)',
        'Ma [olen käinud] laulupeol juba kolm korda ja lähen kindlasti uuesti. (käima; kogemus praeguseni)',
        'Eelmisel suvel [käisime] perega Viljandis. (käima; aeg on teada)',
        'Pärast seda, kui ma olin [näinud] rongkäiku, ei pidanud ma laulupidu enam igavaks. (nägema)',
        'Me ei teadnud, et muuseum on esmaspäeviti [suletud]. (sulgema; umbisikuline)',
      ], '', 'full', 'g_notice'), 'Õige vorm teeb loo selgeks: lugeja teab, mis juhtus enne ja mis pärast.'), [
        'Enne kohalejõudmist: oli + -nud → alanud.',
        'Kohe pärast: niipea kui … → lihtminevik: jooksid.',
        'Alles siis, kui … → lihtminevik, tegusõna kohe: saime.',
        'Pärast seda, kui olime … → lihtminevik: jäid.',
        'Enne festivali: enneminevik → olime lugenud.',
        'Selleks ajaks, kui … → enneminevik: oli armunud.',
        'Kogemus praeguseni: olen käinud.',
        'Aeg on teada: käisime.',
        'Pärast seda, kui + enneminevik: olin näinud.',
        'Seisund, umbisikuline: on suletud (eesti keeles ajad ei „kooskõlastu”: et-lauses jääb olevik).',
      ]), CUT_V6_FORM),
      hide(why(purpose(tag(B.table('039_p_register', 'Sõnum sõbrale või arvustus?', 'Vasakul on sõnum sõbrale. Paremas veerus on sama mõte arvustuses reisiportaalis. Kirjuta lünka puuduv sõna.', 'Sõbrale, Arvustuses', [
        'Oli super!!! | Külastus oli tõeline [elamus].',
        'Kohvik oli täiesti nõme. | Ainus [pettumus] oli kallis ja rahvarohke kohvik.',
        'Mine kindlasti! | Muuseum on külastamist [väärt].',
        'Kui tulime, olid piletid läinud. | Selleks ajaks, kui jõudsime, olid piletid [otsa] saanud.',
        'Lapsel ei olnud hetkekski igav. | Muuseum [sobib] hästi lastega peredele.',
        'Võta söök kaasa. | [Soovitan] võtta kaasa võileivad.',
        'Vihmaga on seal puupüsti rahvast. | Vihmase ilmaga on muuseum väga [rahvarohke].',
        'Lähen kindla peale tagasi. | Kavatsen sinna kindlasti [tagasi] minna.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas vaimustus muutub arvustuseks, mida võõras inimene usaldab.'), [
        'Super → elamus.',
        'Nõme → pettumus.',
        'Mine kindlasti → külastamist väärt.',
        'Piletid läinud → otsa saanud (enneminevik).',
        'Ei olnud igav → sobib lastega peredele.',
        'Võta kaasa → soovitan võtta.',
        'Puupüsti rahvast → rahvarohke.',
        'Lähen tagasi → kavatsen tagasi minna.',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('039_t_product', 'Minu soovitus külalisele: päris sündmus (5 minutit).', 'Sinu külaline tuleb lapsega kolmeks päevaks; autot ei ole, raha on vähe. Vali päris muuseum või sündmus: Visit Estonia (https://www.visitestonia.com/et) või koha oma koduleht. Kirjuta märksõnad oma sõnadega. Edukriteeriumid: 1) koht on päris (aeg, hind, kuidas jõuab); 2) põhjendad valikut ja räägid oma kogemusest (selleks ajaks, kui …); 3) sul on plaan B.', ['Koht või sündmus ja leht, kust selle leidsin:', 'Millal, kui palju maksab ja kuidas sinna jõuab:', 'Miks see sobib just talle; minu kogemus:', 'Plaan B (vihm, liiga rahvarohke, laps väsib):'], 1), 'Kaart jääb sulle: selle järgi soovitad kohe külalisele.'), 4, 25, { final: 'advise' }), 'v6 G24 + G22: the planning card (52-word instruction) became the main task\'s „Abikaart” and „Lisaväljakutse”; the link task (Visit Estonia or the place\'s own page) is now on the role card of 039_t_advice'),
      station(teach(mainTask(purpose(B.rolecards('039_t_advice', 'Soovitus külalisele telefonis (6–8 minutit).', 'Helista külalisele, soovita üks päris koht või sündmus, räägi oma kogemusest ja vasta kahtlustele. Reageeri uuele asjaolule.',
        'Olukord: sinu sõber või sugulane tuleb kolmeks päevaks Eestisse koos lapsega; autot ei ole, raha on vähe.\nEnne kõnet (5 minutit): leia Visit Estonia lehelt (https://www.visitestonia.com/et) või koha enda lehelt päris muuseum või sündmus — millal, mis hind, kuidas sinna jõuab.\nSinu eesmärk: külaline teab, kuhu ja millal minna, kuidas sinna jõuab ja miks see neile sobib, ning tal on plaan B.\nPiirang: soovita ainult seda, mis sobib tema soovide, raha ja ajaga.',
        'Külalise kaart on õpetajal: tema kahtlused ja üks asjaolu, mida sa veel ei tea.',
        ['Ma soovitan …, sest …', 'Kui ma seal käisin, …'], ['Aga kas see ei ole …?', 'Kuidas me sinna jõuame?']), 'Tulemus: külaline teab, kuhu ta lapsega läheb, ja tal on plaan B.'), 'phone',
      ['Ma soovitan …, sest see sobib lapsega perele.', 'Kui ma seal käisin, …; alles siis, kui …, sain aru, et …', 'Kui sajab või on liiga rahvarohke, siis plaan B on …'],
      'Kui külalise plaan muutub, paku kaks varianti ja põhjenda, kumb sobib lapsele paremini.', { task: 'S11' }),
      'Õpetaja kaart: sina oled külaline. Ütle ainult seda, mida küsitakse. Kahtlused ükshaaval: 1) „Kas see ei ole lapsele igav?” 2) „Kas sa oled seal ise käinud? Kuidas oli?” Varjatud info (ütle pärast teist kahtlust): „Ah jaa, ma unustasin öelda — me jõuame alles neljapäeva õhtul ja pühapäeva hommikul on juba lend. Ja laps jääb bussis kergesti merehaigeks, pikk sõit ei sobi.” Õpilane peab plaani muutma: lähem koht või lühem sõit, õige päev ja kellaaeg, plaan B. Õnnestunud, kui õpilane soovitab ühe koha põhjusega, nimetab päris info oma kaardilt (aeg, hind, kuidas jõuab), räägib oma kogemusest vähemalt ühe ajasidesõnaga (selleks ajaks, kui …; alles siis, kui …; niipea kui …) ja annab plaani B. Enne kõnet otsib õppija 5 minutiga päris koha (Visit Estonia või koha leht; kui internetti ei ole, tehakse see kodus enne tundi); abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 22, { final: 'advise' }),
      exitTalk('039_t_say', 'Ütle 30 sekundiga külalisele oma lõplik soovitus: koht, millal ja kuidas sinna jõuab, ning plaan B.', ['Kuhu ja millal te lähete?', 'Kuidas te sinna jõuate?', 'Mis on plaan B?'], 'Kas soovitus sobib külalisele, kas info on päris (aeg, hind, tee) ja kas kogemuses on üks ajasidesõna (selleks ajaks, kui …; alles siis, kui …)?', 'S11'),
      keepPlace(purpose(selfCheck('039_t_self', ['Sain saatest aru ja järeldasin giidi hoiaku.', 'Ütlesin, mis juhtus enne mida: selleks ajaks, kui …; alles siis, kui …', 'Soovitasin külalisele päris sündmust ja muutsin plaani, kui vaja.'], 'Soovitus antud', 'Ma oskan külalisele kohta soovitada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.examWriting('039_t_forum', 'Kodus: soovitus reisifoorumis (umbes 180 sõna).', `Lõpeta tunni mustand: soovitus, 170–190 sõna. Lõppu kolm rida „Minu eesti keele võrgustik”. ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Reisifoorumis küsib keegi: „Tulen suvel lapsega kolmeks päevaks Eestisse. Kuhu minna, kui autot ei ole?” Vasta oma kogemuse põhjal.',
        points: ['üks koht või sündmus ja miks see sobib lapsega perele', 'sinu oma kogemus seal (mis juhtus enne mida)', 'üks elamus ja üks pettumus või hoiatus', 'kuidas sinna jõuab ja plaan B'],
        words: [170, 190],
      }), 'Sinu soovitust loevad inimesed, kes otsustavad, kuhu oma vaba päev minna; kolm rida „Minu eesti keele võrgustik” näitavad, mida sa ise sel kuul eesti keeles kuulasid, vaatasid või lugesid (saade, reisivideo, muuseumi leht) ja mida sellest õppisid.')), 3)), { task: 'W14', main: true, level: 4 }),
      writingRubric('039_t_rubric', 'Hindamisjuhend: soovitus foorumis (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma soovitan Lennusadam. See on väga hea. Me käisime seal, kui me tulime, piletid said otsa. Siis me ootasime. Lapsele meeldis. Seal on allveelaev. Kohvik oli halb. Minge bussiga. Seal on väga hea.” Hinnang: ülesanne 2 (koht, kogemus ja sõit on olemas, kuid plaani B ei ole ja ei selgu, miks see sobib lapsega perele), ülesehitus 2 (laused on järjekorras, lõike ja sidendeid peaaegu ei ole), sõnavara 2 („hea” kordub; puuduvad elamus, külastamist väärt, rahvarohke), grammatika 1 („soovitan Lennusadam” → Lennusadamat; „kui me tulime, piletid said otsa” → selleks ajaks, kui jõudsime, olid piletid otsa saanud; enneminevikku ei ole). Kui õppija lisab plaani B ja põhjenduse ning parandab ajasuhted, saab ta 9/12 (75 %).', true),
      retire('039_t_voice', CUT_SHORT),
      retire('039_t_cards', CUT_INPUT),
      retire('039_t_more', CUT_EXTRA),
      retire('039_t_exit', CUT_DRILL),
      retire('039_t_review', CUT_OLDTASK),
      retire('039_t_home', CUT_HOME),
      retire('039_t_homework', CUT_HOME),
    ],
  },

  'b1b2-040': {
    title: 'Kontroll 8 — reisimine ja kultuur',
    format: 'exam',
    assessment: true,
    canDo: 'Ma loen eksami vormis umbes 550-sõnalist arvamusartiklit kodumaa reisidest ja lahendan selle ülesanded ning räägin pärast kahte minutit ettevalmistust ühe minuti ja arutlen märksõnakaartidega, kas pere puhkus peaks olema pigem Eestis kui välismaal; Harno lävi on 60 %.',
    // Methodology v5 (2026-11-25): one sheet, 45 minutes, two skills — READING + SPEAKING (module 5 L + W, 6 R + S, 7 L + W).
    // 040 is on the v5 mock-exam list (§5: B2 020/040/060/080/089/090); here it is a module control in the short form like
    // 030, by the coordinator's decision of 2026-11-25 (the full B2 mock stays at 020 and 060). The reading part keeps the
    // v4 article „Turist omal maal” without the statistics paragraph (owner 2026-11-25: adapted texts, no exact numbers),
    // now with 8 questions (3 inference) and the paragraph task. The speaking part opens with the parallel new task of
    // the module's cold task (036_d_cold): the same conditions (2 minutes to think, 1 minute, no phrases), a new statement;
    // then the module product „Minu soovitus külalisele” (the card of 039_t_product) as a talk with the examiner as the
    // guest, who holds hidden information. The old three sheets (28 blocks) stay hidden below.
    // v6 + audit 2026-11-29 (2026-12-01): the warm-up question of 040_d_read went (0 points inside a scored part); part 1
    // is 040_d_mcb (text-based distractors, key at a mixed place), part 2 the gaps block 040_d_parab (statements out of
    // paragraph order); speaking 2 is the Harno S2 discussion with keyword cards 040_t_debateb (the guest talk stays in
    // lesson 039); the rubric 040_t_rubricb has six rows × 0–2 with level words. 040_t_cold = 036_d_cold's instruction,
    // a new statement. Old ids hidden: 040_d_mc, 040_d_para, 040_t_guest, 040_t_rubric.
    discover: [
      B.text('040_d_intro', 'Kontroll 8: lugemine ja rääkimine (45 minutit)', 'Kontrollis on kaks osaoskust. Lugemine (25 minutit): üks arvamusartikkel ja kaks ülesannet ilma sõnaraamatuta, 16 punkti. Rääkimine (umbes 15 minutit): üheminutiline sõnavõtt pärast kahte minutit ettevalmistust ja arutelu märksõnakaartidega, 12 punkti. Kokku 28 punkti. Harno: sooritatud alates 60 % (vähemalt 17 punkti) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20 punkti), meie tunnistus alates 80 % (23 punkti) — see on sisemine lävi.'),
      PART('040_d_rpart', 'R', { minutes: 25, points: 16, tasks: 2, note: 'Artikkel umbes 550 sõna: osa 1 valikvastused (8 punkti), osa 2 väide ja lõik (8 punkti). Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      why(B.reading('040_d_read', 'Lugemine: arvamusartikkel.', 'Loe arvamusartiklit (umbes 10 minutit) ja mõtle soojendusküsimusele. Seejärel tee osad 1 ja 2. Sõnaraamatut ei kasutata.', 'Turist omal maal', [
        '(A) Kui küsin sõpradelt, kus nad viimati puhkasid, kuulen kõige sagedamini Türgi, Egiptuse või Hispaania nime. Eestist räägitakse harvem, justkui oleks see koht, kus elatakse ja töötatakse, aga mitte koht, kus puhatakse. Ma mõistan seda: talv on pikk ja päike on meil kallis kaup. Minu kogemuse järgi jäävad aga kõige kauemaks meelde just need reisid, mis algasid kodu lähedalt. Seepärast tahan seista turisti eest, kes avastab omaenda maad.',
        '(B) Ma ei ole selle mõttega üksi. Külalistemajade pidajad räägivad, et viimastel aastatel on kodumaiseid puhkajaid rohkem kui varem. Huvitav on ka see, kuhu inimesed sõidavad. Välisturistid jäävad enamasti pealinna, eestlased aga jagunevad palju ühtlasemalt: Pärnumaale, Tartumaale, saartele ja väikestesse kohtadesse, mida välismaalane ei pruugi kunagi näha. Mõni pererahvas ütleb, et kodumaine külaline küsib rohkem ja kiirustab vähem, sest ta ei pea kogu maad kolme päevaga ära nägema.',
        '(C) Kõige sagedamini kuulen vastuväidet, et Eestis puhata on kallis. Nädalavahetus Saaremaal maksvat sama palju kui odav lend lõunamaale. Kui aga kõik kulud kokku arvutada, on pilt teine: sõit lennujaama, pagasi lisatasu, söök lennujaamas ja hotell, mis on alati kaugemal, kui pildil tundus. Kodus Eestis ei maksa keegi kohvri eest lisatasu, ilusa ilmaga võib ööbida ka telgis ja eelarvesse jääb raha varuks. Eesti suvi on lühike, mistõttu paljud külalistemajad pakuvad kevadel ja sügisel soodsamaid hindu. Lisaks ei pea kodus kartma, et lend tühistatakse ja puhkus algab lennujaama ootesaalis.',
        '(D) Teine põhjus on mõte, et oma maad tunneme niigi. Kas tõesti? Elasin Tallinnas kakskümmend aastat, enne kui jõudsin esimest korda Kihnu saarele. Olin saarest lugenud ainult kooliõpikust ja arvasin, et tean kõike. Esimene päev saarel oli aga nagu välisreis: teistsugune murre, teistsugused kombed ja inimesed, kes ei kiirustanud kuhugi. Sama tunde sain hiljem Setomaal ja Mulgimaal, kus iga küla tundus olevat omaette maailm. Mõistsin, et olin oma maad tundnud ainult kaardi järgi.',
        '(E) Kolmas põhjus on ilm. Eesti suvi ei luba kunagi midagi kindlat ja see hirmutab paljusid. Heal reisiplaanil on aga alati plaan B. Vihmase ilmaga saab minna muuseumi, ja neid on Eestis palju: suurtest, nagu Eesti Rahva Muuseum Tartus, kuni väikeste külamuuseumideni, kus perenaine räägib ise oma vanaema lugu. Pealegi on muuseum vihmasel päeval sageli pooltühi, nii et giid jõuab rääkida ka seda, mida ta rahvarohkel päeval ei jõuaks. Ka vihmane päev metsas võib olla ilus, kui sul on hea jope.',
        '(F) Mida siis teha? Esiteks võiks iga pere proovida ühte Eesti reisi igal aastaajal. Teiseks tasub küsida soovitust kohalikelt, mitte ainult internetist: parimad kohad ei ole tihti üheski reitingus. Kolmandaks soovitan ööbida väikestes külalistemajades, kus pererahvas teab rohkem kui ükski reisijuht. Nii jõuab raha ka kohaliku pereni, mitte ainult suure hotelliketini. Neljandaks võtke kaasa lapsed. Kes on lapsena käinud laulupeol või metsamatkal, see tuleb sinna ka täiskasvanuna tagasi ja toob omakorda kaasa oma lapsed.',
        '(G) Ma ei väida, et välismaale ei tasu sõita. Reis võõrasse kultuuri õpetab palju, ka seda, kuidas oma kodu teise pilguga näha. Turist omal maal võidab aga kaks korda: ta puhkab ja õpib samal ajal oma kodu tundma. Kui me räägiksime Eesti reisidest sama uhkelt kui lõunamaa puhkusest, näeksid ka meie lapsed, et ilus maailm algab kodu lähedalt. Võib-olla ongi parim aasta selline, kus sõidad kord kaugele ja kord lähedale.',
        'Allikas: KeeleSepp õppetekst (autori arvamus).',
      ].join('\n\n'), []), []),
      hide(why(tag(B.choice('040_d_mc', 'Osa 1: vali õige vastus (8 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Miks räägitakse autori arvates Eestist kui puhkusekohast harvem?', 'Eestit nähakse elamise, mitte puhkamise kohana.', 'Eestis ei ole huvitavaid kohti.', 'Eestis on reisimine liiga keeruline.', 'Eestlased ei puhka kunagi.'],
        ['Mida ütleb lõik B Eesti puhkajate kohta?', 'Nad sõidavad eri paikadesse ühtlasemalt kui välisturistid.', 'Nad jäävad enamasti pealinna.', 'Neid on vähem kui varem.', 'Nad ööbivad ainult suurtes hotellides.'],
        ['Milline kulu jääb autori sõnul reisil Eestis tavaliselt ära?', 'pagasi lisatasu', 'majutus', 'söök', 'sõit sihtkohta'],
        ['Miks oli esimene päev Kihnus autori jaoks nagu välisreis?', 'Murre ja kombed olid teistsugused.', 'Saarel räägiti ainult inglise keelt.', 'Sinna sai ainult lennukiga.', 'Seal oli väga palju turiste.'],
        ['Mida soovitab autor vihmase ilma puhuks?', 'minna muuseumi', 'jääda koju', 'sõita lõunamaale', 'oodata päikest telgis'],
        ['Mida tahab autor öelda lausega „Mõistsin, et olin oma maad tundnud ainult kaardi järgi”?', 'Raamatust saadud teadmine ei asenda oma kogemust.', 'Ta ei osanud kaarti lugeda.', 'Kihnu ei ole Eesti kaardil.', 'Ta reisis alati ilma kaardita.'],
        ['Miks soovitab autor ööbida väikestes külalistemajades? Järelda.', 'Pererahvas teab paiku hästi ja raha jõuab kohaliku pereni.', 'Need on alati kõige odavamad.', 'Suurtes hotellides ei ole vabu tube.', 'Külalistemajades ei pea broneerima.'],
        ['Milline on autori hoiak välismaale reisimise suhtes?', 'Ka välisreis on väärt, kuid kodumaa reis annab rohkem, kui arvatakse.', 'Välismaale ei tasu kunagi sõita.', 'Välisreis on alati odavam kui reis Eestis.', 'Autor ei ole kunagi välismaal käinud.'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }), [
        '(A) lõik: Eesti on koht, „kus elatakse ja töötatakse, aga mitte koht, kus puhatakse”.',
        '(B) lõik: „eestlased aga jagunevad palju ühtlasemalt”.',
        '(C) lõik: „Kodus Eestis ei maksa keegi kohvri eest lisatasu.”',
        '(D) lõik: „teistsugune murre, teistsugused kombed”.',
        '(E) lõik: „Vihmase ilmaga saab minna muuseumi.”',
        'Järeldus (D) lõigust: ta „olin saarest lugenud ainult kooliõpikust”, kuid päris saar oli teine.',
        'Järeldus (F) lõigust: „pererahvas teab rohkem kui ükski reisijuht … raha jõuab ka kohaliku pereni”.',
        'Järeldus (G) lõigust: „Ma ei väida, et välismaale ei tasu sõita … Turist omal maal võidab aga kaks korda.”',
      ]), CUT_V6_MC),
      why(tag(keyAt(B.choice('040_d_mcb', 'Osa 1: vali õige vastus (8 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Miks räägitakse autori arvates Eestist kui puhkusekohast harvem?', 'Eestit nähakse elamise, mitte puhkamise kohana.', 'Reis Eestis on kallim kui lend lõunamaale.', 'Eesti külalistemajades on suvel vähe vabu kohti.', 'Reisibürood pakuvad peamiselt välisreise.'],
        ['Mida ütleb lõik B kodumaiste puhkajate kohta?', 'Nad jagunevad eri paikade vahel ühtlasemalt kui välisturistid.', 'Nad jäävad enamasti pealinna nagu välisturistid.', 'Neid on viimastel aastatel vähem kui varem.', 'Nad tahavad kogu maa kolme päevaga ära näha.'],
        ['Milline kulu jääb autori sõnul reisil Eestis tavaliselt ära?', 'pagasi lisatasu', 'ööbimine külalistemajas', 'söök teel', 'kütus autole'],
        ['Miks oli esimene päev Kihnus autori jaoks nagu välisreis?', 'Murre, kombed ja elutempo olid teistsugused.', 'Ta ei olnud saarest varem midagi kuulnud.', 'Saarele jõudmine võttis terve päeva.', 'Saarel oli rohkem turiste kui Tallinnas.'],
        ['Mida soovitab autor vihmase ilma puhuks?', 'minna muuseumi, mis on siis sageli pooltühi', 'jääda telki ja oodata, kuni päike tuleb', 'sõita vihmaga hoopis lõunamaale', 'teha reis lühemaks ja sõita koju'],
        ['Mida tahab autor öelda lausega „Mõistsin, et olin oma maad tundnud ainult kaardi järgi”?', 'Raamatust saadud teadmine ei asenda oma kogemust.', 'Kihnu asub kaugemal, kui ta kaardilt arvas.', 'Ilma kaardita oleks ta saarel ära eksinud.', 'Kooliõpikus oli Kihnu kohta vale info.'],
        ['Miks soovitab autor ööbida väikestes külalistemajades? Järelda.', 'Pererahvas teab paiku hästi ja raha jääb kohalikule perele.', 'Need on alati odavamad kui hotellid.', 'Hotellid on suvel tavaliselt täis.', 'Seal saab halva ilmaga ööbida ka telgis.'],
        ['Milline on autori hoiak välismaale reisimise suhtes?', 'Välisreisil on oma väärtus, kuid kodumaa reis annab rohkem, kui arvatakse.', 'Välisreis on raha raiskamine.', 'Välisreis sobib ainult lasteta peredele.', 'Välismaale tasub sõita ainult talvel.'],
      ], 'full', 'g_read'), [2, 0, 3, 1, 2, 3, 1, 0]), { task: 'R02', harno: 'R1' }), [
        '(A) lõik: Eesti on koht, „kus elatakse ja töötatakse, aga mitte koht, kus puhatakse”. Hind on lõigus C vastuväide, mida autor ümber lükkab.',
        '(B) lõik: „eestlased aga jagunevad palju ühtlasemalt”; pealinna jäävad välisturistid.',
        '(C) lõik: „Kodus Eestis ei maksa keegi kohvri eest lisatasu.”',
        '(D) lõik: „teistsugune murre, teistsugused kombed ja inimesed, kes ei kiirustanud kuhugi”; saarest oli ta lugenud kooliõpikust.',
        '(E) lõik: „Vihmase ilmaga saab minna muuseumi … muuseum on vihmasel päeval sageli pooltühi.”',
        'Järeldus (D) lõigust: ta oli saarest lugenud ainult kooliõpikust, kuid päris saar oli teine.',
        'Järeldus (F) lõigust: „pererahvas teab rohkem kui ükski reisijuht … raha jõuab ka kohaliku pereni”.',
        'Järeldus (G) lõigust: „Ma ei väida, et välismaale ei tasu sõita … Turist omal maal võidab aga kaks korda.”',
      ]),
      hide(why(tag(B.table('040_d_para', 'Osa 2: väide ja lõik (8 punkti).', 'Leia iga väite 1–8 jaoks artikli lõik (A–G), kus see mõte on. Ühte lõiku sobib kaks väidet.', 'Väide, Lõik', [
        '1. Autor mõistab, miks paljud puhkavad lõunamaal. | [A]',
        '2. Välismaalased ja kodumaised puhkajad valivad eri paiku. | [B]',
        '3. Odav lennupilet ei tähenda veel odavat reisi. | [C]',
        '4. Autor avastas osa oma maast alles täiskasvanuna. | [D]',
        '5. Halb ilm ei pea reisi ära rikkuma. | [E]',
        '6. Kohalikud teavad häid kohti, mida reitingud ei näita. | [F]',
        '7. Lapsepõlve reisid mõjutavad täiskasvanu valikuid. | [F]',
        '8. Ka välisreisil on oma väärtus. | [G]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }), [
        '(A): „Ma mõistan seda: talv on pikk.”',
        '(B): välisturistid „jäävad enamasti pealinna”, eestlased „jagunevad palju ühtlasemalt”.',
        '(C): kulud „kokku arvutada, on pilt teine”.',
        '(D): „Elasin Tallinnas kakskümmend aastat, enne kui jõudsin …”',
        '(E): „Heal reisiplaanil on aga alati plaan B.”',
        '(F): „parimad kohad ei ole tihti üheski reitingus”.',
        '(F): „Kes on lapsena käinud …, see tuleb sinna ka täiskasvanuna tagasi.”',
        '(G): „Reis võõrasse kultuuri õpetab palju.”',
      ]), CUT_V6_PARA),
      why(tag(B.gaps('040_d_parab', 'Osa 2: väide ja lõik (8 punkti).', 'Loe väiteid 1–8. Kirjuta lünka artikli lõigu täht (A–G). Ühte lõiku sobib kaks väidet.', [
        '1. Kohalikud teavad häid kohti, mida reitingud ei näita. — lõik [F]',
        '2. Odav lennupilet ei tähenda veel odavat reisi. — lõik [C]',
        '3. Ka välisreisil on oma väärtus. — lõik [G]',
        '4. Autor mõistab, miks paljud puhkavad lõunamaal. — lõik [A]',
        '5. Halb ilm ei pea reisi ära rikkuma. — lõik [E]',
        '6. Lapsepõlve reisid mõjutavad täiskasvanu valikuid. — lõik [F]',
        '7. Välismaalased ja kodumaised puhkajad valivad eri paiku. — lõik [B]',
        '8. Autor avastas osa oma maast alles täiskasvanuna. — lõik [D]',
      ], '', 'full', 'g_read'), { task: 'R14', harno: 'R2a' }), [
        '(F): „parimad kohad ei ole tihti üheski reitingus”.',
        '(C): kulud „kokku arvutada, on pilt teine”.',
        '(G): „Reis võõrasse kultuuri õpetab palju.”',
        '(A): „Ma mõistan seda: talv on pikk.”',
        '(E): „Heal reisiplaanil on aga alati plaan B.”',
        '(F): „Kes on lapsena käinud …, see tuleb sinna ka täiskasvanuna tagasi.”',
        '(B): välisturistid „jäävad enamasti pealinna”, eestlased „jagunevad palju ühtlasemalt”.',
        '(D): „Elasin Tallinnas kakskümmend aastat, enne kui jõudsin …”',
      ]),
      PART('040_t_spart', 'S', { minutes: 15, points: 12, tasks: 2, note: 'Sõnavõtt (2 minutit ettevalmistust, 1 minut kõnet) ja arutelu märksõnakaartidega (kuni 4 minutit): hindamisjuhendi 6 rida × 0–2 = 12 toorpunkti. Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      teach(tag(patch(B.examiner('040_t_cold', 'reisimine ja kultuur', [
        'Mis on sinu jaoks reisil kõige olulisem: koht, inimesed või hind?',
        'Kas sa reisid pigem plaaniga või ilma? Miks?',
        'Mida teed, kui reisil läheb midagi valesti?',
        'Mis komme sind Eestis või välismaal üllatas? Mida see tähendas?',
        'Kas turist peaks kohalikke kombeid ette uurima? Miks?',
        'Mis koha Eestis sa soovitaksid inimesele, kes ei armasta rahvamassi?',
      ], 'B2', [60, 180]), { instruction: 'Väide: „Kallis reis ei ole alati parem reis.” Mõtle 2 minutit, siis räägi 1 minut: kas oled nõus? Fraase ei anta. Pärast kõnet küsib eksamineerija paar küsimust.' }), { task: 'S16', harno: 'S1' }),
      'Mooduli paralleelne lõpuülesanne: samad tingimused nagu mooduli külmas alguses tunnis b1b2-036 (2 minutit mõtlemiseks, 1 minut kõneks, fraase ei ole), uus väide. Võrdle külma alguse märkmetega: seisukoht esimeses lauses, põhjus ja näide, vastuargument, sidendid, korduvad vead. Ütle õppijale üks konkreetne areng ja üks järgmine samm. Pärast kõnet küsi 2–3 küsimust nimekirjast (kuni 4 minutit) ja esita ühele vastusele vastuargument, millele õpilane viisakalt vastab.'),
      teach(tag(B.rolecards('040_t_debateb', 'Rääkimine 2: arutelu märksõnakaartidega (kuni 4 minutit).', 'Teema: kas pere puhkus peaks olema pigem Eestis kui välismaal? Öelge kumbki 30 sekundiga oma arvamus, siis arutage kaartide ja näidetega ning jõudke ühise seisukohani.',
        'Kaart A (pigem Eestis): märksõnad, ehita neist ise argument ja too näide. 1) kulud — pagas, varu; 2) oma maa — murre, kombed; 3) lapsed — loodus, harjumus.',
        'Kaart B (pigem välismaal): märksõnad, ehita neist ise argument ja too näide. 1) ilm — soe meri, kindel päike; 2) võõras kultuur — uus pilk, kohanemine; 3) aeg — kõik ühes kohas.',
        ['Minu arvates …', 'Minu kogemuse järgi …'], ['Teisalt …', 'Kas võiksime kokku leppida, et …?']), { task: 'S17', harno: 'S2' }),
      'Eksamineerija võtab poole, mida õppija ei valinud. Arutelu keskel too uus asjaolu: „Minu naabrid sõitsid eelmisel suvel nädalaks Saaremaale ja maksid rohkem kui nende sõbrad Kreetal.” Õppija reageerib (tunnistab, siis vastab: mis kulud, mida sai vastu) ja pakub kompromissi (näiteks kord kaugele, kord lähedale). Hinda: põhjendab näitega, reageerib uuele asjaolule, jõuab kokkuleppele. Varasem materjal (≈ 20 % kontrollist): kohanemine ja võõras kultuur (tund 038) kaardil B, reisi eelarve ja varu (tund 036) kaardil A ja artikli lõigus C, ettevaatlik üldistus ja kõrvallaused hindamisjuhendis.'),
      B.rubric('040_t_rubricb', 'Rääkimise punktid ja kontrolli tulemus.', 'Eksamineerija hindab iga rida: 2 — täielikult, 1 — osaliselt, 0 — puudub; kokku 12. Tulemus: lugemine … / 16 + rääkimine … / 12 = … / 28. Harno: sooritatud alates 60 % (17/28) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20/28), tunnistus alates 80 % (23/28) — sisemine lävi.', [
        'Sõnavõtt: seisukoht esimeses lauses, põhjus ja näide (2 — kõik kolm; 1 — näide või põhjus puudub; 0 — seisukohta ei ole)',
        'Sõnavõtt: vastuargument ja vastus sellele (2 — mõlemad; 1 — ainult vastuargument; 0 — puudub)',
        'Arutelu: põhjendab näitega ja reageerib uuele asjaolule (2 — mõlemad; 1 — üks; 0 — kordab oma kaarti)',
        'Arutelu: pakub kompromissi ja jõuab ühise seisukohani (2 — kokkulepe või selgelt nimetatud lahkarvamus; 1 — pakub, kuid ei vii lõpuni; 0 — ei paku)',
        'Sõnavara: täpsed reisi- ja kultuurisõnad ning sidendid (mistõttu, samas, kuigi, pigem … kui) (2 — mitmekesine; 1 — kordub; 0 — ei kanna sisu)',
        'Grammatika ja ladusus: kõrvallaused, umbisikuline, ajasuhted (2 — vead ei sega, tempo ühtlane; 1 — vead segavad kohati; 0 — segavad pidevalt)',
      ]),
      hide(teach(tag(B.rolecards('040_t_guest', 'Rääkimine 2: soovitus külalisele (kuni 4 minutit).', 'Eksamineerija on sinu külaline, kes tuleb suvel kolmeks päevaks Eestisse. Soovita talle üks koht või sündmus (võid kasutada tunni 39 kaarti), räägi oma kogemusest ja anna plaan B. Reageeri, kui külaline ütleb midagi, mida sa ei teadnud.',
        'Olukord: sinu külaline tuleb suvel kolmeks päevaks Eestisse ja küsib nõu.\nSinu eesmärk: külaline teab, kuhu minna, millal, kuidas sinna jõuab ja miks see talle sobib; tal on plaan B.\nPiirang: soovita ainult seda, mis sobib tema soovide ja rahaga.',
        'Külalise kaart on eksamineerijal: tema soovid ja üks asjaolu, mida sa veel ei tea.',
        ['Ma soovitan …, sest …', 'Kui ma seal käisin, …'], ['Aga kas …?', 'Mis siis, kui …?']), { task: 'S11', harno: 'S2' }),
      'Eksamineerija on külaline: armastab muusikat ja ajalugu, raha on vähe, autot ei ole. Küsi kaks küsimust: „Kuidas ma sinna jõuan?” ja „Kas sa oled ise seal käinud?” Varjatud info (ütle teise vastuse järel): „Ah jaa — mu ema tuleb ka kaasa ja ta ei saa kaua kõndida ega trepist üles minna.” Õppija peab soovitust muutma või täpsustama (lühem tee, istekohad, lift, plaan B). Hinda: soovitus on põhjendatud ja sobib külalisele, oma kogemus ajasidesõnaga (selleks ajaks, kui …; alles siis, kui …), reageerib uuele asjaolule, plaan B.'), CUT_V6_GUEST),
      hide(B.rubric('040_t_rubric', 'Rääkimise punktid ja kontrolli tulemus.', 'Eksamineerija hindab rääkimist neljas osas, igaüks 0–3 punkti; seejärel liidetakse kõik punktid kokku.', [
        'Sõnavõtt (seisukoht, põhjus näitega, vastuargument) … / 3 · soovitus (sobib külalisele, oma kogemus, reageerib uuele asjaolule, plaan B) … / 3',
        'Sõnavara (täpne, reisi- ja kultuurisõnad, sidendid) … / 3 · grammatika ja ladusus (kõrvallaused, umbisikuline, ettevaatlik üldistus, ajasuhted; vead ei sega mõistmist) … / 3',
        'Lugemine … / 16 · rääkimine … / 12 · kokku … / 28. Harno: sooritatud alates 60 % (17/28) ja ükski osa ei ole 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20/28), tunnistus alates 80 % (23/28) — sisemine lävi.',
      ]), CUT_V6_RUBRIC),
      retire('040_d_how', CUT_CONTROL),
      retire('040_d_vocab', CUT_CONTROL),
      retire('040_d_cloze', CUT_CONTROL),
      retire('040_d_bank', CUT_CONTROL),
    ],
    practice: [
      retire('040_p_how', CUT_CONTROL),
      retire('040_p_kpart', CUT_CONTROL),
      retire('040_p_fix', CUT_CONTROL),
      retire('040_p_trans', CUT_CONTROL),
      retire('040_p_lpart', CUT_CONTROL),
      retire('040_p_notes', CUT_CONTROL),
      retire('040_p_listen', CUT_CONTROL),
      retire('040_p_tf', CUT_CONTROL),
      retire('040_p_self', CUT_CONTROL),
    ],
    transfer: [
      retire('040_t_situation', CUT_CONTROL),
      retire('040_t_product', 'the module product is the talk 040_t_guest (the card of 039_t_product; v5 §5: one sheet, reading + speaking)'),
      retire('040_t_wpart', CUT_CONTROL),
      retire('040_t_letter', CUT_CONTROL),
      retire('040_t_chart', CUT_STATS),
      retire('040_t_summary', CUT_CONTROL),
      retire('040_t_present', 'speaking 1 is now the parallel new task 040_t_cold (same conditions as the cold task 036_d_cold, no phrases)'),
      retire('040_t_debate', CUT_CONTROL),
      retire('040_t_self', CUT_CONTROL),
    ],
  },
}, {
  'b1b2-036': 'PROJ R→S', 'b1b2-037': 'KIRJ L→W', 'b1b2-038': 'LUGE R→W', 'b1b2-039': 'KUUL L→S', 'b1b2-040': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
