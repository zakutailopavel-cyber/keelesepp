// B2 course (B1 → B2 roadmap), module 7 „Haridus ja õppimine” (b1b2-031…035), stage B2-.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) AND methodology v6
// (docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) — the v6 retrofit of 2026-12-01 on the pattern of
// b2/module01.js … module06.js. On the v3 station engine with the v4 task formats: one real communicative outcome a
// lesson, ONE input, ≤ 4 / 4 / 5 blocks a sheet and ≤ 14 a lesson, a 70–75-min core in 4 stations.
// Education from the learner's own angle: a teenager's school choice in the family, how people really learn, a new
// profession as an adult, who pays for the next course.
//   Avasta  (4): station 1 — 031 the module's COLD TASK (a 5-minute opinion in writing; its true parallel is 035_t_cold),
//                032–034 the 5-min „Parandatud versioon” of the previous lesson's draft (data.revisionOf, v6 G16; the
//                warm-up statements 032/033/034_d_talk hidden, the statement is the teacher's opening question); station 2
//                the words (10 + 3 review words, data.review, v6 G18), one scheme and the ONE input — reading with 3
//                inference questions (031 school choice, ≈ 500 words, the module's cast-free article; 033 two adults who
//                changed profession) or listening ~3.5 min with 2 voices and 10 items (032 learning myths, 034 who pays
//                for learning; 034 with data.source „KeeleSepp õppesaade” — not 032: its sentence „pool tundi iga päev …”
//                would then count as a fact repeated from a2b1-037 (av-fact-dup), and the recording text may not change).
//   Harjuta (4): the rule box (one L1 line „Vene keeles …”; bold only the forms the form task produces, v6 G15), ONE form
//                task in a coherent text without a bank (031 motivation letter, 032 newsletter summary, 033 letter to a
//                former colleague — hints no longer give the answer —, 034 study-leave application), the pronunciation
//                corner („Hääldusnurk”: 031 pause before the subordinate clause, 032 stress on the first syllable, 033 õ ä
//                ö ü, 034 long sounds) and the 10-min DRAFT of the home text in class (v6 G16). Order (page fill and final
//                shape V1/V2): 031/034 corner → form task → draft, 032 draft → form task → corner (task first, then
//                focus on form), 033 form task → corner → draft. The second form task and the register table went to
//                the Harjuta practice engine.
//   Kasuta  (5): the main task — four types, one each (v6 G17): 031 phone (advice to a neighbour, hidden news), 032
//                mediation (research → a study plan for a relative, hidden shift work), 033 debate (keyword cards, hidden
//                employer offer), 034 roleplay (a real course on a real page + a talk with the manager, hidden training
//                contract) — each with an „Abikaart” and a „Lisaväljakutse” (data.support / data.stretch, v6 G24); the EXIT
//                30 s of speech (v6 G14); the self-check with 3 criteria rated 0–1–2 and one own sentence; the home text
//                (finish the draft, „Harjuta → moodul 7”, the 1-min voice message); the analytic Harno B2 rubric. The
//                planning blocks 031–034_t_plan are hidden (their criteria live in the support card and the teacher note).
//   031 case    „Gümnaasium või kutsekool — kes otsustab?”           family   reading „Kelle valik on kool …?”   government + see-clause   phone
//   032 facts   „Kas sa oled visuaalne õppija? …”                     learning radio „Õppimise müüdid”, 2 voices  source and distance       mediation
//   033 debate  „Uus amet 45-aastaselt — julge samm või hilja?”       work     reading „Teine algus …”            mixed conditional, ilma et debate
//   034 quest   „Kes maksab sinu õppimise eest?”                      money    radio „Õppimise hind”, 2 voices    participles, -mise        roleplay
//   035 exam    Module control: one sheet, 45 min, LISTENING + writing, 43 points (L 25 = 8 + 9 + 8; W 18 = 6 + 12),
//                „ükski osa ei tohi olla 0 punkti”: eight short notices heard once, an interview twice, the parallel writing
//                task 035_t_cold (the true parallel of 031_d_cold: same instruction, new statement) with its rubric
//                035_t_coldrubric (3 rows × 0–2 = 6, v6 G20) and the module product with the analytic rubric (12).
// Real network (v6 G25): 032_t_advice carries the media log „Minu eesti keele võrgustik”, 033_t_argue the peer exchange
// (a classmate answers); the link task is in 034_t_more (https://www.tootukassa.ee or a school's own site). Texts are
// adapted learning texts without exact statistics („KeeleSepp õppetekst”, owner 2026-11-25); no story cast, no dictation,
// no „Kas teadsid?”. Module 3 (014) already had „oleks pidanud”, module 5 (021) the present-tense -vat, module 6 (027)
// „-mise korral / eest”: each comes back here as the one-line review, the B2 step is new.
// Kept: lesson ids, titles, the four lesson topics and formats, the goal keys g_read / g_notice / g_use
// (b2/lessonGoals.js). Removed blocks stay in the file as hide(block, why) (blocks.js) — the v4 lessons of 2026-11-18 are
// kept below as V4 and every block not on a sheet is taken from there with retire(): off every sheet, ids and learners'
// answers kept; their closed drills still feed the Harjuta practice engine (practice/engine/extract.js) with their old
// explanations (OLD_WHY, the v4 EXPLAIN map). Audio: no mp3 was changed or removed and no recording text changed.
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
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 7. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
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
const CUT_TALK = 'v5: a 2.5–4-min talk with phrases in station 1 (audit 2026-11-25: B2 talks 1 min); the statement in station 1 takes its place';
const CUT_STATS = 'exact statistics (owner 2026-11-25: adapted texts, no exact numbers) and a second input';
const CUT_TIP = '„Kas teadsid?” (v5 §4: cut unless the task uses it)';
const CUT_SHORT = 'a short clip, chat or cards below B2 as the input (audit 2026-11-25: 034 had no real input): replaced by the lesson\'s one input';
const CUT_OLDTASK = 'v4 task replaced by the v5 task of the same station (new id, other block type)';
const CUT_CONTROL = 'control is one sheet ≤ 10 blocks, listening + writing (v5 §5)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 032–034 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds one form task, the pronunciation corner and the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 1–6, 17 and 18)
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
// the play count of a recording (v5 G6): a recording twice, short clips once; locked in the control
const twice = (b) => ({ ...b, data: { ...b.data, plays: 2, lockPlays: true } });
const once = (b) => ({ ...b, data: { ...b.data, plays: 1, lockPlays: true } });
// L1 as on the exam: every short clip is its own recording (tools/listening-audio, `questions[i].script`, one play
// button a clip); the block's transcript stays the whole text the teacher reads (as b2/module16.js)
const perClip = (block) => {
  const clips = String(block.data.transcript).split('\n').map((line) => line.replace(/^[^:]{1,20}:\s*/, '').trim()).filter(Boolean);
  return { ...block, data: { ...block.data, questions: block.data.questions.map((q, i) => ({ ...q, script: clips[i] })) } };
};
// an exam part header carries the goal of its part: b2/lessonGoals.test.js asks every non-text block of a B2 sheet for one
// of the lesson's goals, and the header has none of its own (B.examPart: goal '')
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

// ---- v6 helpers (the same mechanisms as b2/module01.js … module06.js and b2/module11.js … b2/module16.js) -----------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 032–034 (replaces the warm-up statement, not an extra block)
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
// the home text with the 1-min voice message (v5 §3, v4Tasks.test.js) and the Harjuta link (v6 G18)
const HOME_REC = 'Salvesta 1-minutiline häälsõnum.';
const HARJUTA = 'Harjuta → moodul 7.';

export const MODULE = { id: 'b1b2-module-07', course: 'b2', title: 'Haridus ja õppimine', level: 'B2-', design: 'v3-stations', template: 'v4' };

// the v4 lessons of 2026-11-18 (B1+ „task-based”): the source of every block that is not on a v5 sheet
const V4 = {
  'b1b2-031': {
    title: 'Gümnaasium või kutsekool — kes otsustab?',
    phases: grammar('Keel: rektsioon — kandideerima kuhu, huvituma millest, sõltuma millest, valmistuma milleks, mures mille pärast'),
    format: 'case',
    topic: 'family',
    canDo: 'Ma loen ja räägin, kuidas Eesti koolitee käib, ja annan noorele või tema vanemale nõu, kas minna pärast põhikooli gümnaasiumi või kutsekooli; tegus- ja omadussõna järel kasutan õiget käänet (kandideerima kuhu, huvituma millest, mures mille pärast).',
    teacherPage: {
      goal: 'Ученик узнаёт путь в эстонской школе (гимназия, профшкола, учёба до 18 лет) и по телефону советует подруге, куда идти её сыну после 9 класса; управление глаголов.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б (устал или слабый): крючок и 1 вопрос; станция 3 — правило и 4 строки письма Никиты; станция 4 — голосовое и короткий совет без договорённости о следующем шаге. Текст (станция 2) — дома, вопросы к нему в начале следующего урока.',
      hook: '«Вспомни себя в 15 лет. Что ты выбрал после основной школы: учёбу дальше, работу, что-то другое? Кто принял решение — ты, родители или кто-то третий?» Ответьте сами одной фразой («Ma läksin …, sest …»), потом ученик. Первые 5 минут не исправлять.',
      plan: [
        '0–4: крючок — свой выбор в 15 лет, ученик отвечает сразу',
        '4–15: станция 1 — разговор о своей школе и о том, кто решал',
        '15–30: станция 2 — слова (2 мин), прогноз «Сколько выпускников 9 класса идут в гимназию?», текст, 6 вопросов людей',
        '30–42: станция 3 — заметить в тексте → правило → письмо Никиты в профшколу: 7 ошибок',
        '42–57: станция 4 — голосовое подруги Ольги, две карточки, совет по телефону',
        '57–69: «Kui aega jääb» — ролевая игра: день открытых дверей',
        '69–76: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '76–83: домашнее задание: сообщение Ольге, запись 1 минуты, слова',
        '83–90: запас',
      ],
      sources: 'Текст станции 2: eesti.ee / Haridus- ja Teadusministeerium «Õppimiskohustus» (15.10.2025): учиться до 18 лет или до среднего / профессионального образования, приём в гимназии и профшколы до 31 августа; Statistikaamet 19.09.2025: из окончивших основную школу в 2020 г. 71 % пошли в гимназию, 25 % — в профессиональное среднее образование; в гимназию — 82 % девушек и 61 % юношей; HTM «Eestikeelsele haridusele üleminek»: с 2024 г. детсады, 1 и 4 классы, до 2030 г.; Töötukassa, minukarjaar.ee: карьерное консультирование бесплатно для всех. Голосовое Ольги, письмо Никиты и школа на дне открытых дверей — учебные сценарии.',
      groups: 'Станция 1 — в парах. Текст и вопросы — каждый сам, сверка в паре. Станция 4: один — Ольга с вашей карточкой, другой советует; потом смена. В 1:1 Ольга — вы.',
      errors: [
        '«Ta kandideerib ülikoolis» → «Ta kandideerib ülikooli» (kandideerima kuhu — сисеютлев, как astuma kuhu).',
        '«Ta huvitub autod» → «Ta huvitub autodest» (huvituma, sõltuma, unistama, loobuma — millest).',
        '«Ema on mures hinnete eest» → «… hinnete pärast» (беспокоиться о — mures mille pärast).',
        '«Valmistun eksamile» → «Valmistun eksamiks» (valmistuma milleks), но «keskendun eksamile» (keskenduma millele).',
      ],
      notes: [
        'Формат — реальный случай: сын подруги выбирает между гимназией и профшколой, мама и сын хотят разного. Ученику без детей: это его племянник, сосед или «ты сам, если бы тебе было 15 сегодня». Пенсионеру — внук. Студенту — свой недавний выбор.',
        'Переход на эстонский язык обучения — тема чувствительная. Только факты из текста (когда и с каких классов начался). Ученик может рассказать, как это у его семьи или знакомых; не оценивайте, не спорьте о политике, не просите мнения «за или против».',
        'Обратная связь, 2–3 цели: падеж после глагола и прилагательного (вопрос-подсказка «Kuhu? Millest? Milleks? Mille pärast?»); совет с причиной («Minu arvates sõltub see …, sest …»); вежливый тон с подругой. В совете по телефону не перебивать, три замечания в конце.',
      ],
    },
    discover: [
      station(B.text('031_d_hook', 'Sinu valik 15-aastaselt', 'Mõtle ajale, kui olid viisteist. Mis oli sinu valik pärast põhikooli: edasi õppima, tööle või midagi muud? Kes selle otsuse tegi — sina, vanemad või keegi kolmas? Ütle kohe üks lause.'), 1, 15),
      inLesson(teach(tag(purpose(B.speaking('031_d_talk', 'Minu koolitee.', 'Vasta igale küsimusele ja too näide oma elust.', [
        'Kus ja kui kaua sa koolis käisid? Mis sulle seal meeldis?',
        'Kas sinu otsus pärast põhikooli oli õige? Mida teeksid täna teisiti?',
        'Mis on Eesti koolis teisiti kui koolis, kus õppisid sina või sinu lapsed?',
      ], [150, 210], ['Ma õppisin …', 'Otsus sõltus …', 'Ma huvitusin …']), 'Sinu enda koolitee annab tunni juhtumile esimese näite.'), { task: 'S07', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt oma koolist. Ära paranda; lõpus ütle üks sõna, mida õpilane vajas ja ei teadnud. Kui õpilasel on lapsed: „Mis koolis su laps käib ja mida ta pärast 9. klassi teha tahab?”')),
      station(tag(B.vocab('031_d_vocab', 'Enne lugemist: sõnad.', ['põhikool — основная школа (1–9 кл.)', 'gümnaasium — гимназия (10–12 кл.)', 'kutsekool — профессиональное училище', 'keskharidus — среднее образование', 'õppimiskohustus — обязанность учиться', 'kandideerima — поступать (подавать документы)', 'eriala — специальность', 'kõrgkool — высшее учебное заведение', 'huvituma — интересоваться', 'sõltuma — зависеть']), { topic: ['õppimiskohustus', 'keskharidus', 'kutsekool'] }), 2, 15),
      B.topicOpener('031_d_open', 'Moodul 7. Eesti koolitee: mis saab pärast 9. klassi?', [
        'Eesti laps läheb kooli tavaliselt seitsmeaastaselt. Põhikool kestab üheksa aastat ja on kõigile kohustuslik. Varem võis noor pärast põhikooli õppimise lõpetada, kuid 2025. aasta sügisest kehtib õppimiskohustus. See tähendab, et põhikooli lõpetanud noor peab õppimist jätkama, kuni ta saab 18-aastaseks või omandab kesk- või kutsehariduse. Kui noor ei jätka, peab tema elukoha omavalitsus aitama tal sobiva koha leida.',
        'Pärast põhikooli on kaks peamist teed. Gümnaasium kestab kolm aastat ja annab üldkeskhariduse; sealt minnakse tavaliselt edasi ülikooli või kõrgkooli. Kutsekoolis õpitakse ametit, näiteks kokaks, keevitajaks, logistikuks või IT-spetsialistiks, ja samal ajal saab omandada ka keskhariduse. Ka kutsekeskharidusega võib kõrgkooli kandideerida, kuigi seni on seda tehtud harvem. Statistikaameti andmetel jätkas 2020. aastal põhikooli lõpetanutest 71 protsenti õpinguid gümnaasiumis ja 25 protsenti kutsekeskhariduses. Tüdrukud valisid gümnaasiumi palju sagedamini kui poisid. Õppimist ei pea lõpetama ka täiskasvanuna: täiskasvanute gümnaasiumis saab keskhariduse omandada õhtuti või kaugõppes ning paljudes kutsekoolides õpivad koos noortega ka täiskasvanud.',
        'Valik ei ole lihtne, sest see sõltub paljudest asjadest: hinnetest, huvidest, pere arvamusest ja sellest, kui kaugel kool on. Viieteistkümneaastane ei tea sageli veel, millest ta päriselt huvitub. Seepärast korraldavad koolid avatud uste päevi ja Töötukassa karjäärinõustajad aitavad tasuta oma huve ja võimalusi kaardistada nii noortel kui ka täiskasvanutel. Gümnaasiumid ja kutsekoolid võtavad uusi õpilasi vastu kevadel ja suvel, vabu kohti võib olla kuni augusti lõpuni.',
        'Viimastel aastatel on Eesti koolis ka teisi muutusi. 2024. aasta sügisel algas üleminek eestikeelsele õppele: kõigepealt lasteaedades ning esimeses ja neljandas klassis, seejärel aasta-aastalt järgmistes klassides. Paljudes peredes on see toonud uusi küsimusi ja uusi harjumusi. Lapse hindeid, kodutöid ja kooli teateid näeb lapsevanem e-päevikus, näiteks eKoolis või Stuudiumis. Vähemalt kord aastas toimub koolis arenguvestlus, kus laps, vanem ja õpetaja lepivad kokku järgmise aasta eesmärgid.',
        'Selles moodulis räägid õppimisest enda vaatest: annad nõu noorele, kes valib kooli, uurid, kuidas inimene tegelikult õpib, arutled, kas täiskasvanuna tasub uut ametit õppida, ja leiad, kes võiks sinu järgmise kursuse eest maksta.',
      ], 'Haridus- ja Teadusministeerium, eesti.ee „Õppimiskohustus” (15.10.2025); Statistikaamet, „Viie aastaga jõuab Eesti kõrgkoolidesse 40% põhikooli lõpetajatest” (19.09.2025); Haridus- ja Teadusministeerium, „Eestikeelsele haridusele üleminek”; Töötukassa, minukarjaar.ee', [
        'Kuidas oli koolitee üles ehitatud sinu kodumaal või sinu lapsepõlves? Mis on Eestis teisiti?',
        'Mis sa arvad, miks valivad poisid kutsekooli sagedamini kui tüdrukud?',
        'Kas õppimiskohustus 18-aastaseks saamiseni on sinu arvates hea mõte? Miks?',
        'Kas üleminek eestikeelsele õppele puudutab sinu peret või tuttavaid? Kuidas neil on läinud?',
      ]),
      tag(purpose(B.table('031_d_read', 'Mida ütleb tekst?', 'Vasta igale küsimusele 1–3 sõnaga, nagu tekst ütleb.', 'Küsimus, Vastus', [
        'Naaber: „Mitu aastat kestab Eestis põhikool?” | [üheksa aastat/9 aastat/üheksa/9]',
        'Sõbranna: „Mu poeg on 16 ja lõpetab 9. klassi. Kas ta võib siis õppimise lõpetada?” | [ei/ei või/ei, õppimiskohustus/ei, kuni 18-aastaseks saamiseni]',
        'Kolleeg: „Mitu protsenti põhikooli lõpetanutest läks 2020. aastal gümnaasiumi?” | [71 protsenti/71/71 %/71%]',
        'Vanaema: „Kas kutsekoolist saab ka keskhariduse?” | [jah/jah, saab]',
        'Sinu laps: „Kes aitab mul tasuta oma huve kaardistada?” | [karjäärinõustajad/Töötukassa karjäärinõustajad/Töötukassa/karjäärinõustaja]',
        'Õde: „Kus näeb lapsevanem lapse hindeid ja kooli teateid?” | [e-päevikus/eKoolis või Stuudiumis/eKoolis/Stuudiumis]',
      ], 'g_read'), 'Inimesed sinu ümber küsivad Eesti kooli kohta; nüüd vastad faktiga.'), { task: 'R15', harno: 'R2b' }),
    ],
    practice: [
      station(B.notice('031_p_notice', 'Märka: kuhu, millest, milleks?', [
        'Tekstist: valik **sõltub** paljudest **asjadest** · noor ei tea veel, **millest** ta päriselt **huvitub** · kutsekeskharidusega võib **kõrgkooli kandideerida**',
        'Paljud tegusõnad tahavad kindlat käänet. Õpi need koos küsimusega: **kandideerima kuhu** (gümnaasiumi, kutsekooli, ülikooli) · **astuma kuhu** (kooli)',
        '**millest** (-st): **huvituma, sõltuma, unistama, loobuma** · **millele** (-le): **keskenduma** õppimisele · **milleks** (-ks): **valmistuma** eksamiks',
        'Omadussõnad: **mures** mille pärast (hinnete pärast) · **rahul** millega (valikuga) · **valmis** milleks (praktikaks) · **huvitatud** millest (tund 18)',
        'Kontrolli küsimusega: Kuhu ta kandideerib? Millest see sõltub? Milleks ta valmistub? Mille pärast oled mures?',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.errorfix('031_p_letter', 'Nikita kiri kutsekoolile.', 'Naabri poeg Nikita kandideerib kutsekooli ja palub, et vaataksid tema motivatsioonikirja üle. Igas reas on üks viga: kirjuta rida õigesti.', [
        ['Kandideerin teie kool autotehniku erialale.', 'Kandideerin teie kooli autotehniku erialale.|Ma kandideerin teie kooli autotehniku erialale.'],
        ['Juba lapsest saati huvitun autode remont.', 'Juba lapsest saati huvitun autode remondist.|Juba lapsest saati huvitun ma autode remondist.'],
        ['Praegu keskendun põhikooli lõpetamine.', 'Praegu keskendun põhikooli lõpetamisele.|Praegu keskendun ma põhikooli lõpetamisele.'],
        ['Minu valik ei sõltu ainult hinded.', 'Minu valik ei sõltu ainult hinnetest.'],
        ['Ema oli alguses mures minu matemaatika hinnete eest.', 'Ema oli alguses mures minu matemaatika hinnete pärast.'],
        ['Olen valmis praktika ettevõttes ja pikkadeks päevadeks.', 'Olen valmis praktikaks ettevõttes ja pikkadeks päevadeks.|Ma olen valmis praktikaks ettevõttes ja pikkadeks päevadeks.'],
        ['Tulevikus unistan oma töökoda.', 'Tulevikus unistan oma töökojast.|Tulevikus unistan ma oma töökojast.'],
      ], 'full', 'g_notice'), 'Nikita saadab kirja reedel; ilma vigadeta jätab ta vastuvõtukomisjonile parema mulje.'), { task: 'G08' }),
      'Pärast iga rida küsi: „Mis küsimus siin on?” (Kuhu? Millest? Millele? Milleks? Mille pärast?). Nii tuleb reegel õpilaselt, mitte sinult. Real 6 on üks sõna juba õigesti (pikkadeks päevadeks) — see on vihje, mis vormi praktika vajab.'),
    ],
    transfer: [
      station(tag(purpose(B.listening('031_t_voice', 'Sõbranna häälsõnum.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Tere, siin Olga! Mul on sinult nõu vaja, sest me oleme kodus päris segaduses.',
        'Nikita lõpetab kevadel üheksanda klassi. Ta tahab minna kutsekooli autotehnikuks õppima, sest ta huvitub autodest juba lapsest saati.',
        'Mina olen natuke mures. Ma arvan, et gümnaasium annab rohkem võimalusi ja sealt saab pärast ülikooli minna.',
        'Nikita hinded on keskmised. Matemaatika on tal hea, aga eesti keel on raskem.',
        'Ta tahab ka võimalikult kiiresti oma raha teenida. Kutsekoolis on praktika ettevõttes ja tema parim sõber õpib juba seal.',
        'Kutsekool on teises linnas, bussiga tund aega. Gümnaasium on meie kodu lähedal.',
        'Kandideerida tuleb mais. Palun helista mulle, kui saad, ja ütle, mida sina arvad. Aitäh!',
      ], [
        'Nikita tahab kutsekoolis õppida [autotehnikuks], sest see on tema huvi juba lapsest saati.',
        'Olga arvates annab [gümnaasium] noorele rohkem võimalusi, sest sealt saab ülikooli minna.',
        'Nikita hinded on keskmised, aga tema kõige parem aine koolis on [matemaatika].',
        'Kutsekoolis on õpilastel [praktika] ettevõttes ja Nikita parim sõber õpib juba seal.',
        'Kutsekool on teises linnas ja bussiga kulub sinna iga päev [tund aega|üks tund|tund].',
        'Olga sõnul tuleb kutsekooli või gümnaasiumi kandideerida juba [mais].',
      ]), 'Märkmed näitavad, millest Nikita valik sõltub; neid vajad nõu andmiseks.'), { task: 'L03' }), 4, 15, { final: 'advise' }),
      purpose(B.profiles('031_t_cards', 'Kaks teed pärast 9. klassi.', 'Loe kaarte ja märgi, mis sobiks Nikitale ja mis mitte.', [
        ['Gümnaasium', ['Gümnaasium kestab kolm aastat ja annab üldkeskhariduse.', 'Seal õpitakse palju aineid: keeli, matemaatikat, loodus- ja ühiskonnaaineid.', 'Pärast gümnaasiumi minnakse tavaliselt edasi ülikooli või kõrgkooli.', 'Ametit gümnaasium ei anna, see tuleb hiljem eraldi õppida.'], []],
        ['Kutsekool', ['Kutsekoolis saab samal ajal nii ameti kui ka keskhariduse.', 'Praktika toimub ettevõttes, mõnel erialal õpitakse kohe töökohal.', 'Kutsekeskharidusega võib hiljem ka kõrgkooli kandideerida.', 'Pärast lõpetamist saab kohe oma ametis tööle minna.'], []],
      ], '2'), 'Kaardid aitavad sul nõu anda faktidega, mitte ainult tundega.'),
      teach(tag(purpose(B.rolecards('031_t_advice', 'Helista Olgale.', 'Helista Olgale tagasi, kuula tema muret ja leppige kokku, mida pere järgmisena teeb.',
        'Olukord: sinu sõbranna Olga ei tea, kas tema poeg peaks minema gümnaasiumi või kutsekooli.\nSinu eesmärk: Olga teab mõlema tee plusse ja miinuseid ning te lepite kokku ühe järgmise sammu.\nPiirang: otsus on pere oma; sina annad nõu, mitte käsku.',
        'Olga kaart on õpetajal: tema hirmud ja üks uudis.',
        ['Minu arvates sõltub see …', 'Kui ta huvitub …-st, siis …', 'Ära ole … pärast mures.', 'Kas te olete mõelnud …?'], ['Aga ma kardan, et …', 'Kas kutsekoolist saab …?', 'Ma ei ole rahul …']), 'Tulemus: Olga ja Nikita teavad, mida nad sel nädalal teevad.'), { task: 'S11', main: true, level: 4 }),
      'Õpetaja kaart (Olga; kui õpilasel on teismeline laps, võib see olla tema enda pere). Ütle ainult seda, mida küsitakse. Varjatud info: lõpetasid ise gümnaasiumi ja ülikooli, aga töötad müüjana; arvad, et kutsekool on „nõrkadele”; Nikita isa toetab kutsekooli; avatud uste päev on järgmisel laupäeval. Takistused ükshaaval: 1) „Aga kutsekoolist ei saa ju ülikooli!” 2) „Ta on alles viisteist, ta ei tea, mida tahab.” 3) „Bussiga tund aega iga päev — see on liiga raske.” Õnnestunud, kui õpilane nimetab mõlema tee vähemalt ühe plussi, parandab Olga vale arvamuse (kutsekeskharidusega saab kõrgkooli kandideerida), kasutab vähemalt neli rektsiooni (sõltub millest, huvitub millest, mures mille pärast, kandideerima kuhu) ja te lepite kokku ühe sammu.'),
      extension(teach(tag(purpose(B.rolecards('031_t_more', 'Rollimäng: avatud uste päeval', 'Küsi kooli esindajalt kõike, mida pere otsuseks vajab.',
        'Olukord: oled koos Olga ja Nikitaga kutsekooli avatud uste päeval.\nSinu eesmärk: saada teada praktika, õpilaskodu, edasiõppimise ja eesti keele toe kohta.\nPiirang: aega on kümme minutit, siis algab ringkäik.',
        'Kooli esindaja kaart on õpetajal: vastused ja üks üllatus.',
        ['Millest sõltub, kas …?', 'Kas pärast kooli saab kandideerida …?', 'Mida peab õpilane tegema, et …?'], ['Meie õpilased osalevad …', 'See sõltub …', 'Kahjuks …']), 'Avatud uste päeval saad vastused, mida ühelt kodulehelt ei leia.'), { task: 'S05', level: 4 }),
      'Kui aega jääb (12 min). Sina oled kooli esindaja (väljamõeldud kool). Vastused: praktika on teisest aastast ettevõttes; õpilaskodu on, koha peab taotlema augustiks; kutsekeskharidusega saab kandideerida kõrgkooli; eesti keele toeks on lisatunnid. Üllatus: autotehniku erialale on rohkem kandidaate kui kohti, seepärast on vestlus ja matemaatika test. Õnnestunud, kui õpilane küsib vähemalt neli küsimust, kasutab kolm rektsiooni ja võtab lõpus kokku, mida pere peab tegema.'), 12),
      tag(exitCheck(purpose(B.gaps('031_t_exit', 'Kontrolli end: kolm rektsiooni.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Minu õe tütar kandideerib sel kevadel Tartu [gümnaasiumi]. (gümnaasium)',
        'Tema valik sõltub eelkõige oma [huvidest] ja alles siis hinnetest. (huvid)',
        'Vanemad on poja [hinnete] pärast mures, aga poeg ise mitte. (hinded)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas tegusõna järel tuleb õige kääne.')), {}),
      purpose(B.selfcheck('031_t_self', ['Ma räägin oma koolist ja sellest, kes mu koolitee üle otsustas.', 'Ma leian tekstist, kuidas Eesti koolitee käib: põhikool, gümnaasium, kutsekool, õppimiskohustus.', 'Ma kasutan õiget käänet: kandideerima kuhu, sõltuma millest, mures mille pärast.', 'Ma annan noorele või tema vanemale nõu ja lepin kokku järgmise sammu.'], 'Nõu antud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.letter('031_t_msg', 'Kodus: sõnum Olgale.', 'Kirjuta kodus 120–150 sõna: mida sa Nikitale soovitad ja miks, mis on kahe tee plussid ja mis on pere järgmine samm. Kasuta vähemalt nelja rektsiooni (kuhu, millest, milleks, mille pärast).', 'Kallis Olga!', 'Kallistan\n(sinu nimi)', [120, 150]), 'Olga loeb sinu sõnumit koos Nikitaga ja nad teevad otsuse.')), { task: 'W08', level: 3 }),
      tag(homeTask(purpose(B.speaking('031_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa soovitad noorele, kes ei tea, kuhu pärast põhikooli edasi õppima minna.', [
        'Millest peaks valik sõltuma?',
        'Kelle poole tasub enne otsust pöörduda?',
      ], [60, 120]), 'Õpetaja kuulab sinu nõu ja ütleb, kas rektsioonid on õiged.')), { task: 'S15' }),
      homework('031_t_homework', ['1. Sõnum Olgale, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-032': {
    title: 'Kas sa oled visuaalne õppija? Müüdid ja tõde õppimisest',
    phases: grammar('Keel: kaudne kõneviis ja allikas — väidetakse, et …; see olevat …; uuringu järgi, teadlase sõnul'),
    format: 'facts',
    topic: 'learning',
    canDo: 'Ma saan kuuldust aru, mis on õppimise müüt ja mis uuringu tulemus, räägin, kust info pärineb, ja seletan sõbrale, kuidas eksamiks tõhusalt õppida; teiste väiteid edastan kaudse kõneviisiga (olevat, aitavat) ja allikaga (uuringu järgi).',
    teacherPage: {
      goal: 'Ученик на слух проверяет пять «истин» об учёбе, передаёт чужие слова косвенным наклонением (-vat) и с источником и объясняет родственнику, как готовиться к экзамену.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; станция 3 — правило и 4 «слуха»; станция 4 — чат и короткое объяснение без плана на три недели. Радио (станция 2) — дома, с прогнозом в тетради.',
      hook: '«Человек говорит: „Я визуал. Если я не вижу слово, оно не запоминается.“ Это про тебя? Как ты учишь новые слова?» Ответьте сами одной фразой, потом ученик. Ничего не объясняйте — ответ даст радио.',
      plan: [
        '0–3: крючок — «визуал ли ты?», ученик отвечает сразу',
        '3–10: станция 1 — разговор: как я учусь и что мне мешает',
        '10–25: станция 2 — слова (2 мин); прогноз карандашом: 5 утверждений «верно или неверно?»; радио — первое прослушивание: сколько мифов назвала исследовательница; второе: проверить прогноз; вопрос «Что ты завтра сделаешь иначе?»',
        '25–37: станция 3 — заметить в радио «olevat», «väidetakse», «… järgi» → правило → 7 «слухов» передать с дистанцией',
        '37–52: станция 4 — чат Дмитрия и его дочери; объяснить Дмитрию, что работает, и вместе составить план на три недели',
        '52–62: «Kui aega jääb» — игра «Разрушитель мифов»',
        '62–70: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '70–78: домашнее задание: совет Дмитрию, запись 1 минуты, слова',
        '78–90: запас',
      ],
      sources: 'Радио: Pashler, McDaniel, Rohrer & Bjork (2008) «Learning Styles: Concepts and Evidence» — нет доказательств, что обучение «под стиль» улучшает результат; Dunlosky, Rawson, Marsh, Nathan & Willingham (2013) «Improving Students’ Learning With Effective Learning Techniques» — 10 техник: самопроверка и распределённое повторение — высокая польза, перечитывание и подчёркивание — низкая; там же обзор Cepeda и др. (2006): 254 исследования, после распределённого повторения вспоминали 47 %, после сплошного — 37 %. Исследовательница Pille Org, чат Дмитрия и «слухи» станции 3 — учебные.',
      groups: 'Станция 1 — в парах. Прогноз — каждый сам, потом сравнить в паре до второго прослушивания. Станция 4: один — Дмитрий с вашей карточкой, другой объясняет; потом смена. В 1:1 Дмитрий — вы.',
      errors: [
        '«Ta olevab visuaalne õppija» → «Ta olevat …» (кауднe наклонение: основа ma-инфинитива + -vat, без лица).',
        '«Ma kuulsin, et kohv aitavat» → можно, но после «uuringu järgi / teadlase sõnul» глагол обычный: «Uuringu järgi aitab …».',
        'Отрицание: «See ei olevat tõsi» (ei + -vat), не «see ei ole olevat».',
        '«Teadlane sõnul» → «Teadlase sõnul» (sõnul, järgi, andmetel — после генитива).',
      ],
      notes: [
        'Формат — анализ фактов: пять утверждений об учёбе проверяются по исследованиям. Цикл аудирования: прогноз → общее понимание → проверка → детали → одна строка рефлексии.',
        'Студенту — экзамен в вузе; пенсионеру — экзамен на гражданство или по языку; маме — курс в декрете; уставшему после смены — 20 минут в день вместо четырёх часов в воскресенье (это его главный выигрыш). Если ученик спросит про «стили»: предпочтения есть, но подстройка под стиль результат не улучшает.',
        'Обратная связь, 2–3 цели: -vat-форма от ma-инфинитива; источник с генитивом (teadlase sõnul); причина и результат в совете («Kui kordad vahedega, jääb rohkem meelde»). На станции 4 не перебивать.',
      ],
    },
    discover: [
      station(B.text('032_d_hook', 'Kas see käib sinu kohta?', 'Üks inimene ütleb: „Ma olen visuaalne õppija. Kui ma sõna ei näe, ei jää see meelde.” Kas see käib ka sinu kohta? Kuidas sina uusi sõnu õpid? Vasta kohe ühe lausega.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('032_d_talk', 'Kuidas ma õpin.', 'Vasta ja too näide oma elust.', [
        'Millal sa viimati millekski valmistusid: eksamiks, juhilubade teooriaks või uueks tööks? Kuidas sa õppisid?',
        'Mis aitab sul sõnu või fakte kõige paremini meelde jätta?',
        'Mis on õppimises sinu arvates kõige suurem aja raiskamine?',
      ], [180, 240], ['Mina õpin nii, et …', 'Mulle aitab …', 'Minu arvates …']), 'Sinu harjumused on tunni esimene näide: pärast raadiot näed, kas need töötavad.'), { task: 'S01', fluency: true }),
      'Üks-ühele: räägi ka ise, kuidas sina õpid. Ära paranda ega hinda õppimisviise — vastuse annab raadio. Lõpus küsi: „Mida sa teed kõige sagedamini: loed üle, jooned alla või küsid endalt?”')),
      station(tag(B.vocab('032_d_vocab', 'Enne kuulamist: sõnad.', ['uuring — исследование', 'uurija — исследователь', 'müüt — миф', 'väide — утверждение', 'tõend — доказательство', 'meelde jätma — запоминать', 'meenutama — вспоминать', 'kordamine — повторение', 'üle lugema — перечитывать', 'allikas — источник']), { topic: ['müüt', 'meenutama'] }), 2, 15),
      teach(tag(purpose(B.examListen('032_d_radio', 'Raadio: müüdid ja tõde õppimisest.', 'Enne kuulamist arva iga väite kohta: õige või vale? Siis kuula kaks korda ja kontrolli. Allikas: Pashler jt (2008); Dunlosky jt (2013); Cepeda jt (2006).', 'truefalse', [
        'Saatejuht: Tere! Täna räägime õppimisest. Paljud usuvad õppimise kohta asju, mida uuringud ei kinnita. Stuudios on haridusteadlane Pille Org. Pille, alustame kõige tuntumast väitest: iga inimene olevat kas visuaalne või kuuldeõppija.',
        'Pille: Jah, seda väidetakse sageli. Eelistused on inimestel muidugi erinevad: üks vaatab meelsamini pilte, teine kuulab. Aga kui teadlased kontrollisid, kas õppija tulemus paraneb, kui õpetus sobib tema stiiliga, siis tõendeid selle kohta ei leitud. Pashleri ja tema kolleegide ülevaate järgi kahe tuhande kaheksandast aastast ei ole põhjust õppijaid stiilide järgi jagada.',
        'Saatejuht: Aga kuidas siis õppida?',
        'Pille: Ameerika psühholoog John Dunlosky ja tema kolleegid hindasid kahe tuhande kolmeteistkümnendal aastal kümmet õppimisviisi. Kõige vähem kasu oli ülelugemisest ja allajoonimisest. Need tunduvad tõhusad, sest tekst muutub tuttavaks, aga tuttav ei tähenda veel, et sa seda mäletad.',
        'Saatejuht: Ja mis aitas kõige rohkem?',
        'Pille: Kaks asja. Esiteks enda kontrollimine: pane raamat kinni ja proovi meenutada, kirjuta küsimused kaartidele või tee proovitest. Teiseks kordamine vahedega. Üle kahesaja viiekümne uuringu kokkuvõte näitas, et vahedega õppijad mäletasid keskmiselt nelikümmend seitse protsenti, ühe korraga õppijad aga kolmkümmend seitse protsenti.',
        'Saatejuht: Kas öösel enne eksamit õppimine siis ei tööta?',
        'Pille: Järgmisel hommikul võib see natuke aidata, aga nädala pärast on suur osa ununenud. Pealegi vajab mälu und. Parem on õppida pool tundi iga päev kui neli tundi korraga pühapäeval.',
        'Saatejuht: Üks lühike nõuanne kuulajatele?',
        'Pille: Ära loe kolm korda üle. Pane raamat kinni ja küsi endalt: mida ma just õppisin?',
        'Saatejuht: Aitäh, Pille!',
      ], [
        ['Uuringud näitasid, et õppija tulemus paraneb, kui õpetus sobib tema õpistiiliga.', false],
        ['Ülelugemine ja allajoonimine olid kümnest õppimisviisist kõige kasulikumad.', false],
        ['Vahedega õppijad mäletasid uuringutes keskmiselt rohkem kui need, kes õppisid ühe korraga.', true],
        ['Öösel enne eksamit õppimine hoiab teadmisi kõige kauem meeles.', false],
        ['Teadlane soovitab pärast lugemist raamatu kinni panna ja endalt küsida.', true],
      ], 'g_read'), 'Kuuled, millised sinu harjumused aitavad ja millised raiskavad aega.'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamise tsükkel: 1) prognoos pliiatsiga enne kuulamist; 2) esimene kuulamine — „Mitu müüti ta nimetas?”; 3) teine kuulamine — kontrolli prognoosi; 4) detail: „Mis arvud olid 47 ja 37?”; 5) üks lause: „Mida sa homme teisiti teed?”'),
      B.know('032_d_know', ['Kordamine vahedega on üks paremini uuritud õppimise nähtusi. 254 uuringu kokkuvõttes mäletasid vahedega õppijad keskmiselt 47 protsenti õpitust, ühe korraga õppijad 37 protsenti. Uurijate soovitus: mida kauem tahad midagi mäletada, seda pikemad võivad olla vahed — näiteks nädala jaoks umbes üks päev, aasta jaoks üks-kaks kuud.'], 'Cepeda jt (2006), kokkuvõte artiklis Dunlosky jt, „Improving Students’ Learning With Effective Learning Techniques” (2013)', 'Kas teadsid? Kordamine vahedega'),
    ],
    practice: [
      station(B.notice('032_p_notice', 'Märka: kas see on tõde või keegi väidab?', [
        'Raadiost: iga inimene **olevat** kas visuaalne või kuuldeõppija · seda **väidetakse** sageli · **Pashleri ja tema kolleegide ülevaate järgi** ei ole põhjust õppijaid jagada',
        '**Kaudne kõneviis** (-vat): edastad teise inimese väidet ja ei vastuta selle eest: Kohv **aitavat** õppida. Ta **olevat** visuaalne õppija. Eitus: see **ei olevat** tõsi.',
        'Moodustus: ma-tegevusnimi, **-ma** asemel **-vat**: aitama → aita**vat** · olema → ole**vat** · tulema → tule**vat** · jääma → jää**vat** · saama → saa**vat**',
        'Allikas sõnaga: **uuringu järgi** · **teadlase sõnul** · **Statistikaameti andmetel** — siis on tegusõna tavaline: Uuringu järgi **aitab** kordamine.',
        'Vahe on kindluses: Ta **on** visuaalne õppija (sina tead) — Ta **olevat** visuaalne õppija (keegi ütles, sina ei tea). Kui tõendit ei ole, jääb väide müüdiks.',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.transformation('032_p_rumour', 'Kuulujutt või uuring?', 'Sõber saatis sulle kuuldud „tarkusi”. Ütle iga väide edasi: kuulujutu puhul -vat-vormiga (sina selle eest ei vastuta), uuringu puhul allikaga (uuringu järgi, teadlase sõnul).', [
        ['Sõber: „Kohv enne eksamit aitab paremini mõelda.”', 'kuulujutt', 'Kohv enne eksamit aitavat paremini mõelda.|Sõbra sõnul aitavat kohv enne eksamit paremini mõelda.'],
        ['Kolleeg: „Täiskasvanu ei saa enam uut keelt hästi õppida.”', 'kuulujutt', 'Täiskasvanu ei saavat enam uut keelt hästi õppida.|Kolleegi sõnul ei saavat täiskasvanu enam uut keelt hästi õppida.'],
        ['Naaber: „Muusika taustal jätab inimene sõnad paremini meelde.”', 'kuulujutt', 'Muusika taustal jätvat inimene sõnad paremini meelde.|Naabri sõnul jätvat inimene muusika taustal sõnad paremini meelde.'],
        ['Ajakiri: „Inimene kasutab ainult kümme protsenti oma ajust.”', 'kuulujutt', 'Inimene kasutavat ainult kümme protsenti oma ajust.|Ajakirja järgi kasutavat inimene ainult kümme protsenti oma ajust.'],
        ['Vanaema: „Öösel õpitu on hommikul kindlalt peas.”', 'kuulujutt', 'Öösel õpitu olevat hommikul kindlalt peas.|Vanaema sõnul olevat öösel õpitu hommikul kindlalt peas.'],
        ['Uuring: kordamine vahedega aitab rohkem kui ühe korraga õppimine. (Kirjuta allikaga.)', 'uuring', 'Uuringu järgi aitab kordamine vahedega rohkem kui ühe korraga õppimine.|Uuringu järgi aitab vahedega kordamine rohkem kui ühe korraga õppimine.'],
        ['Teadlane raadios: sõnu tasub meenutada, mitte üle lugeda. (Kirjuta allikaga.)', 'uuring', 'Teadlase sõnul tasub sõnu meenutada, mitte üle lugeda.|Teadlase sõnul tasub sõnu meenutada, mitte neid üle lugeda.'],
      ], 'full', 'g_notice'), 'Kui edastad kuulujuttu, näitab vorm kohe, et sina selle eest ei vastuta.'), { task: 'G02' }),
      'Pärast iga lauset küsi: „Kas sina usud seda? Mida raadio ütles?” Õpilane vastab ühe lausega: „Väidetakse, et …, aga uuringu järgi …”. Read 6 ja 7 on allikaga: seal on tegusõna tavaline (aitab, annab).'),
    ],
    transfer: [
      station(tag(purpose(B.dialogue('032_t_chat', 'Dmitri ja tema tütre vestlus.', 'Enne lugemist arva: mida Dmitri õppimises valesti teeb? Siis loe ja kontrolli.', 'Dmitri', 'Alina', [
        ['A', 'Alina, mul on kolme nädala pärast B1-eksam. Ma loen õpikut juba kolmandat korda läbi.'],
        ['B', 'Ja kas jääb meelde?'],
        ['A', 'Lugedes tundub, et tean kõike. Aga kui keegi küsib, on pea tühi.'],
        ['B', 'Kuidas sa sõnu õpid?'],
        ['A', 'Jooni need rohelisega alla. Pühapäeval istun neli tundi järjest, muusika mängib ja kohvi on palju.'],
        ['B', 'Mu sõbranna ütles, et sa oled lihtsalt kuuldeõppija ja peaksid ainult kuulama.'],
        ['A', 'Võib-olla. Ma ei tea enam, mida teha. Tööl on vahetused ja õhtul on aega ainult pool tundi.'],
        ['B', 'Küsi kelleltki, kes on uuringuid lugenud. Mina ei oska aidata.'],
      ], 'g_read'), 'Vestlusest näed, mis Dmitri õppimises ei tööta; see on sinu nõu alus.'), { task: 'R13' }), 4, 15, { final: 'explain' }),
      teach(tag(purpose(B.rolecards('032_t_explain', 'Seleta Dmitrile.', 'Seleta Dmitrile, mis tema õppimises ei tööta ja miks, ning tehke koos tema kolme nädala plaan.',
        'Olukord: Dmitri valmistub kolme nädala pärast B1-eksamiks ja õpib nii, nagu vestlusest näed.\nSinu eesmärk: Dmitri teab, millest loobuda ja mida teha, ning teil on kokku lepitud tema iga päeva plaan.\nPiirang: Dmitri usaldab rohkem uuringuid kui arvamusi, nii et ütle, kust info pärineb.',
        'Dmitri kaart on õpetajal: tema harjumused ja kaks kahtlust.',
        ['Uuringu järgi …', 'Väidetakse küll, et …, aga see on müüt, sest tõendeid ei ole.', 'Pane raamat kinni ja proovi meenutada.', 'Nii jätad sõnad paremini meelde, sest …', 'Tulemust saad mõõta väikese testiga.'], ['Aga sõbranna ütles, et …', 'Kas see tõesti töötab?', 'Mul ei ole aega …']), 'Tulemus: sinu sõbra või pereliikme plaan, mis põhineb uuringutel, mitte kuulujuttudel.'), { task: 'S13', main: true, level: 4 }),
      'Õpetaja kaart (Dmitri; kui õpilasele sobib paremini, on see tema enda või tema lapse eksam). Ütle ainult seda, mida küsitakse. Varjatud info: töötad vahetustes; kodus on lärm; telefonis on sõnakaartide äpp, mida sa pole kasutanud; usud, et oled „kuuldeõppija”. Takistused ükshaaval: 1) „Aga kui ma ülelugemisel tunnen, et kõik on selge?” 2) „Pool tundi päevas on liiga vähe!” 3) „Sõbranna ütles, et ma olevat kuuldeõppija.” Õnnestunud, kui õpilane nimetab vähemalt kaks tõhusat ja kaks vähe kasulikku viisi, ütleb vähemalt korra allika (uuringu järgi, teadlase sõnul), kasutab vähemalt kaks korda -vat-vormi ja te panete kokku iga päeva plaani.'),
      extension(teach(tag(purpose(B.speaking('032_t_more', 'Mäng: müüdimurdja', 'Õpetaja ütleb ühe väite. Sul on 30 sekundit: edasta väide -vat-vormiga ja ütle, mida sina sellest arvad ja miks.', [
        'Väited: kala söömine teeb targaks; vanemas eas ei jää midagi meelde; unes saab keelt õppida; kõige parem on õppida varahommikul.',
        'Alusta: Väidetakse, et … / Ta ütles, et see olevat …; lõpeta: Minu arvates …',
      ], [120, 180], ['Väidetakse, et …', 'See olevat …', 'Aga minu kogemus näitab …']), 'Kiire mäng harjutab -vat-vormi ja oma arvamust ilma ettevalmistuseta.'), { task: 'S19', fluency: true }),
      'Kui aega jääb (10 min). Ütle üks väide korraga, hoia aega (30 s). Punkt: õige -vat-vorm + oma arvamus ühe põhjusega. Pärast nelja väidet vahetage: õpilane ütleb väite, sina vastad. Need väited ei ole kontrollitud — ära ütle „õige / vale”, küsi hoopis: „Kust see info tuleb? Kuidas seda kontrollida?”'), 10),
      tag(exitCheck(purpose(B.gaps('032_t_exit', 'Kontrolli end: kolm kuulujuttu.', 'Kirjuta sulgudes olev tegusõna kaudse kõneviisi vormis (-vat).', [
        'Naaber ütles, et tema poeg [olevat] eksamiks juba täiesti valmis. (olema)',
        'Sõbranna kuulis kuskilt, et tume šokolaad [aitavat] paremini keskenduda. (aitama)',
        'Ajakirjas kirjutati, et unes [saavat] uusi sõnu õppida. (saama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas kaudne kõneviis on käes.')), {}),
      purpose(B.selfcheck('032_t_self', ['Ma räägin, kuidas ma õpin ja mis mind aitab.', 'Ma saan raadiost aru, millised õppimisviisid uuringute järgi töötavad ja millised mitte.', 'Ma edastan teise inimese väite kaudse kõneviisiga (olevat, aitavat) ja nimetan allika.', 'Ma seletan sõbrale, kuidas eksamiks tõhusalt õppida.'], 'Müüdid murtud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.writing('032_t_guide', 'Kodus: nõuanne Dmitrile.', 'Kirjuta kodus 120–150 sõna: Dmitri kolme nädala plaan — mida teha iga päev, et sõnu paremini meelde jätta, millest loobuda ja miks. Nimeta vähemalt kaks allikat (uuringu järgi, teadlase sõnul) ja kasuta vähemalt kord -vat-vormi.', [10, 14], ['järgi', 'sõnul', 'olevat'], 2, 'g_use'), 'Dmitri hoiab sinu plaani telefonis ja õpib kolm nädalat teisiti.')), { task: 'W05', level: 3 }),
      tag(homeTask(purpose(B.speaking('032_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa pärast seda tundi oma õppimises teisiti teed.', [
        'Millest sa loobud ja miks?',
        'Mida sa homme proovid?',
      ], [60, 120]), 'Õpetaja kuulab sinu plaani ja annab ühe nõu.')), { task: 'S15' }),
      homework('032_t_homework', ['1. Nõuanne Dmitrile, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-033': {
    title: 'Uus amet 45-aastaselt — julge samm või hilja?',
    phases: grammar('Keel: tingiv kõneviis kui-lauses — Kui ma õpiksin …, saaksin …; Kui ma oleksin varem alustanud, …'),
    format: 'debate',
    topic: 'work',
    canDo: 'Ma räägin, mida ma õpiksin, kui mul oleks aega ja raha, saan aru ametit vahetanud inimeste kogemusest ja kaitsen väitlusel oma seisukohta täiskasvanu ümberõppe kohta; oletusi ütlen kui-lausega tingivas kõneviisis.',
    teacherPage: {
      goal: 'Ученик слушает людей, сменивших профессию после 40, говорит о гипотезах условным наклонением и ведёт дебаты «Учиться новой профессии в 45?» с голосованием.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: голосование и 1 вопрос; станция 3 — правило и 4 предложения Светланы; дебаты — по 2 аргумента. Подкаст (станция 2) — дома.',
      hook: '«Светлане 46. Двадцать лет она на кассе и хочет выучиться на бухгалтера. Это смелый шаг или уже поздно? Голосуем: смело, поздно или зависит — и одна причина!» Голосуйте оба, вы — с короткой причиной.',
      plan: [
        '0–3: крючок — голосование о Светлане, ученик отвечает сразу',
        '3–10: станция 1 — разговор о своей работе и мечте',
        '10–25: станция 2 — слова (2 мин), прогноз «Что было самым трудным?», подкаст дважды, 7 пропусков',
        '25–37: станция 3 — «Kui ma oleksin …» в подкасте → правило → 7 сомнений Светланы как предположения',
        '37–52: станция 4 — два слушателя в студии (за и против), 6 вопросов с выбором, карточки аргументов, дебаты, голосование',
        '52–64: «Kui aega jääb» — ролевая игра: ученик — карьерный консультант Светланы',
        '64–72: проверка на выходе, «Ma oskan …», 3 ошибки из дебатов',
        '72–80: домашнее задание: рассуждение, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Карточки: Statistikaamet, Tõetamm «Täiskasvanute elukestvas õppes osalemine» (2025: 23,8 % 25–64-летних учились на курсах или в школе за последние 4 недели; 65,7 % учились неформально — на работе, дома, с друзьями — за последние 12 месяцев); Töötukassa, minukarjaar.ee (карьерное консультирование бесплатно для всех желающих); Haridus- ja Teadusministeerium 12.10.2026 (бесплатные курсы примерно для 33 000 человек до конца 2027 г.). Подкаст «Teine algus», Алексей, Керсти, звонки Рейна и Татьяны, Светлана — учебные; учебные программы названы реальные (IT-süsteemide nooremspetsialist в профшколе; медсестра в Tartu Tervishoiu Kõrgkool, 3,5 года).',
      groups: 'Голосование — все сразу. Подкаст — каждый сам, сверка в паре. Дебаты: две команды по 1–2 человека, вы ведёте время и голосуете последним. В 1:1 вы берёте сторону, которую ученик не выбрал.',
      errors: [
        '«Kui mul on aega, ma õpiksin» → «Kui mul oleks aega, õpiksin ma …» (условное в обеих частях; после придаточного глагол сразу).',
        '«Kui ma oleks …» → «Kui ma oleksin …» (у «я» форма -ksin; «oleks» — для он/она или разговорно).',
        '«Kui ma oleksin varem alustasin» → «Kui ma oleksin varem alustanud» (прошедшее условное: oleks + -nud).',
        '«Sa võiksid minna nõustajale» → «Sa võiksid minna nõustaja juurde» (к человеку — kelle juurde).',
      ],
      notes: [
        'Формат — дебаты с голосованием. Голос в конце можно сменить, если назвать аргумент, который убедил. Ученику без работы: пенсионеру — «Mida sa õpiksid nüüd, pensionil?» (университет третьего возраста, курсы); маме в декрете — «Mida sa õpiksid, kui laps läheb lasteaeda?»; студенту — «Kas sa vahetaksid eriala?».',
        'Не обещайте ученику конкретных денег от Töötukassa: условия зависят от целевой группы, это проверяет консультант. Обратная связь, 2–3 цели: условное в kui-предложении; аргумент + пример или факт; порядок слов после придаточного. В дебатах не перебивать, три замечания в конце.',
      ],
    },
    discover: [
      station(B.text('033_d_hook', 'Hääleta kohe!', 'Svetlana on 46. Ta on kakskümmend aastat kassas töötanud ja tahab nüüd raamatupidajaks õppida. Kas see on julge samm või juba hilja? Hääleta: julge, hilja või sõltub. Ütle üks põhjus.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('033_d_talk', 'Minu töö ja minu unistus.', 'Vasta ja too näide oma elust.', [
        'Mis ametit sa teed või oled teinud? Kuidas sa selle juurde jõudsid?',
        'Mis sind tööelus praegu huvitab või väsitab: töökoormus, graafik või midagi muud?',
        'Kes sinu tuttavatest on täiskasvanuna ametit vahetanud? Kuidas tal läks?',
      ], [150, 210], ['Kui ma saaksin valida, …', 'Ma õpiksin …', 'Minu tuttav …']), 'Sinu enda töö või tuttava lugu annab väitluseks esimese näite.'), { task: 'S14', fluency: true }),
      'Üks-ühele: räägi ka ise üks lugu. Ära paranda; lõpus ütle, kas õpilane kasutas tingivat kõneviisi („Ma õpiksin …”). Kui õpilane ei tööta: „Mis ametit sa tahtsid lapsena teha? Mida sa õpiksid nüüd?”')),
      station(tag(B.vocab('033_d_vocab', 'Enne kuulamist: sõnad.', ['amet — профессия', 'ümberõpe — переобучение', 'kursus — курс', 'karjäärinõustaja — карьерный консультант', 'oskus — навык', 'kogemus — опыт', 'julgus — смелость', 'palk — зарплата', 'vahetama — менять', 'kahetsema — сожалеть']), { topic: ['ümberõpe', 'karjäärinõustaja'] }), 2, 15),
      tag(purpose(B.listening('033_d_podcast', 'Taskuhääling „Teine algus”.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Saatejuht: Tere tulemast saatesse „Teine algus”! Täna on minuga kaks inimest, kes vahetasid ametit pärast neljakümnendat eluaastat. Aleksei, sina olid kaua keevitaja.',
        'Aleksei: Jah, kakskümmend aastat tehases Narvas. Siis jäi selg haigeks ja ma sain aru, et pensionini ma seda tööd ei jaksa. Läksin Töötukassa karjäärinõustaja juurde. Ausalt öeldes ei uskunud ma, et sellest kasu on.',
        'Saatejuht: Aga oli?',
        'Aleksei: Oli. Nõustaja küsis, mida ma vabal ajal teen. Ütlesin, et parandan kõigi naabrite arvuteid. Nüüd õpin kutsekoolis IT-süsteemide nooremspetsialistiks. Kui ma oleksin kümme aastat varem alustanud, oleks olnud lihtsam, aga ma ei kahetse.',
        'Saatejuht: Kersti, sina olid lasteaiaõpetaja ja oled nüüd …',
        'Kersti: … õde. Õppisin kolm ja pool aastat tervishoiu kõrgkoolis, viimased kaks aastat töö kõrvalt. See oli raske. Lapsed olid teismelised ja õhtuti istusin raamatute taga.',
        'Saatejuht: Mis oli kõige raskem?',
        'Kersti: Kõige raskem oli julgus. Ma kartsin, et noorte kõrval olen liiga aeglane. Tegelikult aitas mind palju elukogemus: ma oskan haige inimesega rahulikult rääkida.',
        'Saatejuht: Mida te soovitaksite kuulajale, kes mõtleb samamoodi?',
        'Aleksei: Mine nõustaja juurde, see on tasuta. Ja ära mõtle, mida teised arvavad.',
        'Kersti: Arvuta enne läbi, kuidas sa raha ja ajaga hakkama saad. Kui pere ei toeta, on väga raske.',
        'Saatejuht: Aitäh mõlemale!',
      ], [
        'Pärast kahtkümmend aastat tehases loobus Aleksei keevitaja tööst, sest tal jäi [selg] haigeks.',
        'Karjäärinõustaja küsis kõigepealt, mida Aleksei pärast tööd ja [vabal ajal] teeb.',
        'Aleksei on juba aastaid tasuta parandanud kõigi naabrite [arvuteid].',
        'Kersti õppis kõrgkoolis kolm ja pool aastat, viimased kaks aastat [töö kõrvalt].',
        'Kersti sõnul oli täiskasvanuna õppimises kõige raskem asi [julgus].',
        'Uues töös haiglas aitas Kerstit kõige rohkem tema [elukogemus].',
        'Aleksei soovitab nõustaja juurde minna, sest karjäärinõustamine on [tasuta].',
      ], 'g_listen'), 'Kahe inimese päris kogemus annab väitluseks näite.'), { voice: 'interview', task: 'L04', harno: 'L3' }),
    ],
    practice: [
      station(B.notice('033_p_notice', 'Märka: kui …, siis …', [
        'Saatest: **Kui** ma **oleksin** kümme aastat varem **alustanud**, **oleks olnud** lihtsam. · Mida te **soovitaksite** kuulajale?',
        '**Tingiv kõneviis** — mõeldud, mitte päris olukord: tüvi + **-ksi-**: ma **õpiksin**, sa **läheksid**, ta **oleks**, me **saaksime**, nad **teeksid**.',
        '**Kui**-lauses ja pealauses on mõlemas tingiv: **Kui** mul **oleks** aega, **õpiksin** ma õeks. (Mitte: Kui mul on aega, õpiksin …) Kui-lause järel on tegusõna kohe.',
        'Minevikus (oleks + -nud): **Kui** ma **oleksin** varem **alustanud**, **oleksin** juba **lõpetanud**. Nii räägitakse kahetsusest või oletusest.',
        'Nõu: **võiksid**, **peaksid**, **oleks mõistlik** + da: Sa **võiksid** kõigepealt nõustaja juurde minna.',
      ], 'full'), 3, 12),
      teach(purpose(B.transformation('033_p_ifs', 'Mis siis, kui …?', 'Svetlana räägib, miks ta kõhkleb. Tee igast tõsiasjast oletus kui-lausega. Kasuta antud sõnu.', [
        ['Mul pole diplomit, seepärast ei saa ma kontoris töötada.', 'kui mul oleks', 'Kui mul oleks diplom, saaksin ma kontoris töötada.|Kui mul oleks diplom, saaksin kontoris töötada.'],
        ['Ma ei oska Excelit hästi, seepärast kardan arvutitööd.', 'kui ma oskaksin', 'Kui ma oskaksin Excelit hästi, ei kardaks ma arvutitööd.|Kui ma oskaksin Excelit hästi, ei kardaks arvutitööd.'],
        ['Mu lapsed on veel väikesed, seepärast pole mul õhtuti aega.', 'kui … oleksid', 'Kui mu lapsed oleksid suuremad, oleks mul õhtuti aega.|Kui mu lapsed ei oleks väikesed, oleks mul õhtuti aega.'],
        ['Ma ei käinud nõustaja juures ega teadnud oma võimalusi.', 'kui ma oleksin käinud', 'Kui ma oleksin nõustaja juures käinud, oleksin oma võimalusi teadnud.|Kui ma oleksin käinud nõustaja juures, oleksin teadnud oma võimalusi.'],
        ['Tööandja ei maksa kursuse eest, seepärast ma ei alusta.', 'kui tööandja maksaks', 'Kui tööandja maksaks kursuse eest, alustaksin ma.|Kui tööandja maksaks kursuse eest, alustaksin.'],
        ['Mu mees ei toeta mind, seepärast on mul raske otsustada.', 'kui … toetaks', 'Kui mu mees mind toetaks, oleks mul kergem otsustada.|Kui mu mees toetaks mind, oleks mul kergem otsustada.|Kui mu mees mind toetaks, ei oleks mul raske otsustada.'],
        ['Sa ei ole veel tasuta kursuste kohta küsinud. (Soovita Svetlanale.)', 'võiksid', 'Sa võiksid tasuta kursuste kohta küsida.|Sa võiksid küsida tasuta kursuste kohta.'],
      ], 'full', 'g_notice'), 'Svetlana kuuleb oma kahtlusi oletustena ja näeb, mida saab muuta.'),
      'Pärast iga lauset küsi: „Kas see on päris või mõeldud?” ja „Kus on tegusõna pärast kui-lauset?” Rida 4 on minevikus (oleksin käinud, oleksin teadnud) — kui õpilane ütleb „käiksin”, küsi: „Kas see oli eile või on homme?”'),
    ],
    transfer: [
      station(tag(purpose(B.examListen('033_t_calls', 'Kaks kuulajat stuudios.', 'Kuula kahte kuulajat kaks korda ja vali õige vastus.', 'choice', [
        'Saatejuht: Saate lõpus on stuudios kaks kuulajat. Rein, palun!',
        'Rein: Tere! Mina olen Rein, viiskümmend kaks aastat vana. Läksin kaks aastat tagasi kutsekooli elektrikuks õppima. Esimene aasta oli väga raske, sest õppisin õhtuti pärast tööd. Nüüd töötan elektrikuna ja teenin rohkem kui varem. Kui ma poleks õppima läinud, kardaksin praegu töö kaotamist.',
        'Saatejuht: Aitäh, Rein! Tatjana, palun.',
        'Tatjana: Tere! Mina alustasin neljakümne nelja aastaselt õe õpinguid, aga pidin poole aasta pärast lõpetama. Mu ema jäi haigeks ja ühe palgaga me hakkama ei saanud. Ma ei kahetse, et proovisin, aga ütlen ausalt: ilma pere ja raha toeta on see väga raske. Võib-olla proovin veel kord, kui lapsed on suuremad.',
        'Saatejuht: Aitäh mõlemale!',
      ], [
        ['Millal leidis Rein aega, et kutsekoolis elektrikuks õppida?', 'Ta õppis õhtuti pärast oma tööpäeva.', 'Ta õppis päeviti ja jättis töö pooleli.', 'Ta õppis ainult nädalavahetustel veebis.'],
        ['Kuidas tundis Rein end kutsekooli esimesel õppeaastal?', 'Esimene aasta oli tema jaoks väga raske.', 'Esimene aasta oli tema jaoks täiesti kerge.', 'Esimene aasta oli igav ja liiga lihtne.'],
        ['Mis on Reinu töös ja elus pärast õpinguid muutunud?', 'Ta töötab elektrikuna ja teenib rohkem.', 'Ta jäi pärast kooli hoopis töötuks.', 'Ta töötab ikka samal kohal kui varem.'],
        ['Kuidas lõppesid Tatjana õe õpingud, mida ta 44-aastaselt alustas?', 'Ta jättis õpingud poole aasta pärast pooleli.', 'Ta lõpetas õpingud edukalt ja töötab õena.', 'Ta vahetas õpingute ajal teise eriala vastu.'],
        ['Miks pidi Tatjana oma õpingud nii kiiresti katkestama?', 'Ema jäi haigeks ja ühest palgast ei piisanud.', 'Kool oli tema kodust liiga kaugel.', 'Õpingud olid tema jaoks liiga rasked.'],
        ['Mida arvab Tatjana nüüd sellest, et ta õppima läks?', 'Ta ei kahetse, et ta seda proovis.', 'Ta kahetseb väga, et ta seda proovis.', 'Ta ei taha enam kunagi õppida.'],
      ], 'g_listen'), 'Kaks kuulajat annavad väitluse kummalegi poolele päris näite.'), { voice: 'interview', task: 'L02' }), 4, 15, { final: 'decide' }),
      tag(purpose(B.profiles('033_t_cards', 'Kaart A: poolt.', 'Loe poolt-argumente. Kui oled poolt, vali kolm ja tõmba neile joon alla; kui vastu, mõtle, mida neile vastata.', [
        ['Poolt', ['2025. aastal õppis nelja nädala jooksul kursusel või koolis peaaegu iga neljas 25–64-aastane; aasta jooksul õppis tööl, kodus või sõpradega ligi kaks kolmandikku.', 'Töötukassa karjäärinõustamine on tasuta kõigile, kes seda soovivad.', 'Riik pakub 2027. aasta lõpuni tasuta tööalaseid koolitusi umbes 33 000 inimesele.', 'Elukogemus aitab uues töös, näiteks rahulikult inimestega rääkida.', 'Uus valdkond võib anda paindlikuma tööaja ja paremad töötingimused.', 'Uus tööleping võib tuua parema palga ja pikema puhkuse.', 'Allikas: Statistikaamet (2025); Töötukassa; Haridus- ja Teadusministeerium (12.10.2026).'], []],
      ], '1', 'g_read'), 'Kaart annab väitluseks faktid, mitte ainult tunded.'), { task: 'R01' }),
      tag(purpose(B.profiles('033_t_cons', 'Kaart B: vastu.', 'Loe vastuargumente. Kui oled vastu, vali kolm ja tõmba neile joon alla; kui poolt, mõtle, mida neile vastata.', [
        ['Vastu', ['Õppimise ajal võib pere sissetulek mitmeks aastaks väheneda ja kodus tekib pinge.', 'Töö ja pere kõrvalt jääb õppimiseks vähe aega ja und.', 'Noorte kõrval õppides on vaja palju julgust ja kannatust.', 'Töö, pere ja õppimise vahel on raske tasakaalu leida.', 'Pensionini on umbes kakskümmend aastat — kas see tasub ära?', 'Sinu enda või tuttava näide: …'], []],
      ], '1', 'g_read'), 'Kui tead teise poole argumente, oskad neile väitluses kohe vastata.'), { task: 'R05' }),
      teach(tag(purpose(B.rolecards('033_t_debate', 'Väitlus ja hääletus.', 'Kas 45-aastaselt tasub uut ametit õppida? Vali pool, õpetaja kaitseb teist. Kumbki toob kolm argumenti ja küsib ühe küsimuse. Lõpus hääletate.',
        'Olukord: saate „Teine algus” kuulajate väitlus: kas 45-aastaselt tasub uut ametit õppida?\nSinu eesmärk: kaitsta oma poolt kolme argumendi ja näitega, vastata vastuargumendile ja põhjendada lõpus oma häält.\nTingimus: vähemalt üks argument on oletus kui-lausega („Kui inimene õpiks …, saaks ta …”), üks näide tuleb sinu enda või sinu tuttava elust.',
        'Õpetaja kaitseb teist poolt; tal on oma argumendid ja üks küsimus sulle.',
        ['Ühelt poolt …, teiselt poolt …', 'Kui inimene õpiks …, saaks ta …', 'Selle mõju perele on …', 'Statistikaameti andmetel …', 'Ma hääletan poolt / vastu, sest …'], ['Ma ei ole päris nõus, sest …', 'Aga mis siis, kui …?', 'Sinu argument veenis mind, sest …']), 'Tulemus: sinu selge hääl ja lause, mis seda põhjendab.'), { task: 'S17', main: true }),
      'Õpetaja kaart: kaitse poolt, mida õpilane ei valinud. Takistused ükshaaval: 1) „Kes maksab arved, kui pereema õpib?” 2) „Kui ta 50-aastaselt lõpetab, kas keegi võtab ta tööle?” 3) „Kas sinu tuttavate seas on keegi, kellel see õnnestus või ei õnnestunud?” Õnnestunud, kui: kolm argumenti, vähemalt kaks fakti või näidet (saatest, kuulajatelt või kaardilt), vastus sinu küsimusele, vähemalt kaks kui-lauset tingivas kõneviisis ja hääl ühe lausega. Hääleta lõpus ka ise. Ära paranda väitluse ajal; kolm märkust lõpus.'),
      extension(teach(tag(purpose(B.rolecards('033_t_more', 'Rollimäng: sina oled karjäärinõustaja', 'Küsi Svetlanalt tema oskuste ja huvide kohta ning paku talle kaks sammu.',
        'Olukord: Svetlana tuli Töötukassa karjäärinõustamisele ja ei tea, kas õppida raamatupidajaks.\nSinu eesmärk: saada teada tema oskused, huvid ja piirangud ning pakkuda kaks realistlikku sammu.\nPiirang: aega on kümme minutit; otsuse teeb Svetlana ise.',
        'Svetlana kaart on õpetajal: tema oskused ja üks hirm.',
        ['Mida te vabal ajal meelsasti teete?', 'Kui te õpiksite …, siis …', 'Te võiksite …'], ['Ma kardan, et …', 'Kui mul oleks …', 'Aga mis siis, kui …?']), 'Nõustaja rollis kuuled, kuidas head küsimused aitavad inimesel ise otsustada.'), { task: 'S09', level: 4 }),
      'Kui aega jääb (12 min). Sina oled Svetlana. Varjatud info: oled kassas töötades alati päeva aruanded õigesti teinud; oskad hästi suhelda; kardad arvutit; mees töötab Soomes ja on kodus ainult nädalavahetustel. Takistus: „Kui ma hakkama ei saa, olen kõigi ees naeruväärne.” Õnnestunud, kui õpilane küsib vähemalt neli küsimust, kasutab tingivat kõneviisi (te võiksite, kui te …-ksite) ja pakub kaks sammu.'), 12),
      tag(exitCheck(purpose(B.gaps('033_t_exit', 'Kontrolli end: kolm oletust.', 'Kirjuta sulgudes olev tegusõna tingiva kõneviisi vormis.', [
        'Kui mul oleks rohkem aega, [õpiksin] ma õhtuti programmeerimist. (õppima)',
        'Kui mu vend [oleks] noorem, läheks ta kohe ülikooli. (olema)',
        'Sa [võiksid] enne otsust karjäärinõustajaga rääkida. (võima)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas tingiv kõneviis on käes.')), {}),
      purpose(B.selfcheck('033_t_self', ['Ma räägin oma tööst ja sellest, mida ma õpiksin.', 'Ma saan saatest aru, miks ja kuidas inimesed täiskasvanuna ametit vahetavad.', 'Ma ütlen oletuse kui-lausega tingivas kõneviisis (Kui ma …-ksin, …-ksin ma …).', 'Ma kaitsen väitlusel oma seisukohta ja põhjendan oma häält.'], 'Hääl antud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.writing('033_t_essay', 'Kodus: arutlus.', 'Kirjuta kodus 120–150 sõna: kas täiskasvanuna tasub uut ametit õppida? Üks poolt- ja üks vastuargument, igaühele näide, ja sinu järeldus. Kasuta vähemalt kahte kui-lauset.', [10, 14], ['kui', 'näiteks', 'kokkuvõttes'], 2, 'g_use'), 'Tekst on sinu B2-eksami arutluse harjutus; õpetaja annab tagasisidet argumentidele.')), { task: 'W14', level: 3 }),
      tag(homeTask(purpose(B.speaking('033_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa õpiksid, kui saaksid ühe aasta tasuta õppida, ja miks.', [
        'Mida sa õpiksid ja kus?',
        'Mis sinu elus siis muutuks?',
      ], [60, 120]), 'Õpetaja kuulab sinu unistust ja ütleb, kas tingiv kõneviis on õige.')), { task: 'S15' }),
      homework('033_t_homework', ['1. Arutlus, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-034': {
    title: 'Kes maksab sinu õppimise eest?',
    phases: grammar('Keel: -mine ja -ja ametlikus tekstis — õppepuhkuse kasutamine, taotluse esitamine, õppija, taotleja'),
    format: 'quest',
    topic: 'money',
    canDo: 'Ma leian, kes võiks maksta minu järgmise kursuse või õpingute eest (õppepuhkus, koolituskulu maksusoodustus, Töötukassa, tasuta kursused), seletan ametliku lause lihtsalt ja kirjutan tööandjale õppepuhkuse taotluse; saan aru -mine- ja -ja-sõnadest ja kasutan neid.',
    teacherPage: {
      goal: 'Квест: что мне положено при учёбе (учебный отпуск, вычет, Töötukassa, бесплатные курсы), слова на -mine / -ja, мой план «следующий шаг» и письмо работодателю.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; пункт 3 — правило и 4 пропуска письма Марины; пункт 4 — только карточки и план в 3 строки. Чат (пункт 2) — дома, ответы на вопросы — в начале следующего урока.',
      hook: '«Представь: у тебя год и ноль евро. Что бы ты хотел выучить — язык, профессию, компьютер? Кто мог бы за это заплатить: ты, работодатель или государство?» Ответьте сами, потом ученик.',
      plan: [
        '0–3: крючок — год и ноль евро, ученик отвечает сразу',
        '3–10: пункт 1 — разговор: за какие курсы платил я или моя семья',
        '10–25: пункт 2 — слова (2 мин), прогноз «Сколько дней учебного отпуска положено?», чат коллег, 6 вопросов',
        '25–37: пункт 3 — -mine / -ja: заметить в цитатах из чата → правило → заявление Марины: 7 пропусков',
        '37–52: пункт 4 — четыре карточки «кто платит», мой план «следующий шаг», план письма и 2 первых предложения',
        '52–64: «Kui aega jääb» — ролевая игра: разговор с руководителем',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: письмо работодателю, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Чат и карточки: täiskasvanute koolituse seadus § 13 (Riigi Teataja; HTM «Õppepuhkus ja koolituse rahastamine», 11.11.2026): учебный отпуск до 30 календарных дней в год, за 20 дней — средняя зарплата (формальное обучение и курсы для работы), ещё 15 дней на окончание — по минимальной ставке, сообщить работодателю минимум за 14 дней; Maksu- ja Tolliamet «Koolituskulu» (18.05.2026): расходы на обучение вычитаются вместе с подарками и пожертвованиями до 1200 € в год, обучающий должен быть зарегистрирован в EHIS; Töötukassa minukarjaar.ee «Tööta ja õpi»: koolituskaart работающим с устаревшими навыками или под угрозой потери работы, консультирование бесплатно; HTM 12.10.2026: бесплатные рабочие курсы примерно для 33 000 человек, 1786 курсов, до конца 2027 г., haridusportaal.edu.ee; Integratsiooni SA 11.12.2025: бесплатные курсы эстонского A1–B1.2 для постоянных жителей, проживших в Эстонии не менее 5 лет, и вернувшихся; HTM «Tasuta kõrgharidus»: очная учёба по эстоноязычной программе бесплатна. Марина, Тоомас и письмо — учебные.',
      groups: 'Крючок — все сразу. Чат и вопросы — каждый сам, сверка в паре. План — каждый свой; письмо начинают каждый сам. Ролевая игра: один — работник, другой — руководитель с вашей карточкой; в 1:1 руководитель — вы.',
      errors: [
        '«Õppepuhkuse kasutamine tuleb teatada» → «Õppepuhkuse kasutamisest tuleb teatada» (teatama millest).',
        '«õppijad» / «õpijad» → «õppijad» (-ja от основы ma-инфинитива: õppima → õppija).',
        '«Seoses õppimine» → «Seoses õppimisega» (seoses millega).',
        'В письме «Ma tahan puhkust» → «Palun võimaldada mulle õppepuhkust …» / «Kas oleks võimalik …?» (вежливо, тингив).',
      ],
      notes: [
        'Формат — квест: четыре контрольных пункта, в конце — личная карточка «Minu õpitee järgmine samm» (продукт модуля, она нужна на экзамене 035). Ученику без работы: письмо — карьерному консультанту Töötukassa с просьбой о встрече; пенсионеру — бесплатные курсы и библиотека; студенту — бесплатная учёба и вычет за курсы; маме в декрете — онлайн-курсы и курсы эстонского.',
        'Цифры не придумывайте и не обещайте: правила меняются. Если ученик спросит «а мне положено?», ответ: «Kontrolli ametlikult lehelt või küsi nõustajalt» — именно этому учит карточка «Kas teadsid?».',
        'Обратная связь, 2–3 цели: -mine / -ja формы и их падежи (õppimise ajal, seoses õppimisega); вежливая просьба в письме; ясные даты и сумма.',
      ],
    },
    discover: [
      station(B.text('034_d_hook', 'Kontrollpunkt 1: üks aasta ja null eurot', 'Kujuta ette: sul on üks aasta ja null eurot. Mida sa tahaksid õppida — keelt, ametit, arvutit või midagi muud? Kes võiks selle eest maksta: sina, tööandja või riik? Vasta kohe.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('034_d_talk', 'Õppimine ja raha.', 'Vasta ja too näide oma elust.', [
        'Mis on kõige kallim kursus või kool, mille eest sina või su pere on maksnud? Kas see tasus ära?',
        'Kas sinu kodumaal maksab täiskasvanu õppimise eest riik, tööandja või inimene ise? Mis sa arvad, mis on õige?',
      ], [150, 210], ['Ma maksin …', 'Minu eest maksis …', 'See tasus ära, sest …']), 'Sinu kogemus näitab, mida sa juba tead ja mida pead veel teada saama.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt. Ära paranda. Kui õpilane ei tööta: „Kas sinu pere maksis sinu või sinu lapse kooli, kursuse või huviringi eest?”')),
      station(tag(B.vocab('034_d_vocab', 'Enne lugemist: sõnad.', ['õppepuhkus — учебный отпуск', 'koolitus — обучение (курсы)', 'koolituskulu — расходы на обучение', 'tuludeklaratsioon — налоговая декларация', 'maha arvama — вычитать', 'tööandja — работодатель', 'taotlus — заявление', 'taotlema — подавать заявление', 'teatama — сообщать', 'tasuta — бесплатно']), { topic: ['õppepuhkus', 'koolituskulu'] }), 2, 15),
      purpose(B.dialogue('034_d_chat', 'Kontrollpunkt 2: töökaaslaste vestlus.', 'Loe vestlust: kes võiks Marina kursuse eest maksta?', 'Marina', 'Toomas', [
        ['A', 'Toomas, ma tahan märtsis minna raamatupidamise kursusele, aga see maksab 900 eurot. Kas firma maksab?'],
        ['B', 'Küsi juhilt. Kui koolitus on tööga seotud, maksab firma sageli ise. Sul on igal juhul õigus õppepuhkusele.'],
        ['A', 'Õppepuhkusele? Mis asi see on?'],
        ['B', 'Vaata, siin on seaduses kirjas: kuni 30 kalendripäeva aastas. Kui õpid koolis või tööga seotud kursusel, saad 20 päeva eest oma keskmist palka. „Õppepuhkuse kasutamisest teatab töötaja tööandjale vähemalt 14 kalendripäeva ette.”'],
        ['A', 'Ja kui firma kursuse eest ei maksa?'],
        ['B', 'Siis saad kevadel tuludeklaratsioonis osa tulumaksust tagasi. Maksuameti lehel on kirjas: „Koolituskulude, kingituste ja annetuste mahaarvamine on lubatud kokku kuni 1200 euro ulatuses.”'],
        ['A', 'Aga mu vend on töötu. Kas tema peab kõik ise maksma?'],
        ['B', 'Ei pea. Kui ta on töötuna arvel, aitab Töötukassa karjäärinõustaja tal koolituse leida ja koolituse eest võib maksta Töötukassa.'],
      ], 'g_read'), 'Vestlusest saad teada, mis sulle õppides seaduse järgi kuulub.'),
      tag(purpose(B.table('034_d_route', 'Mis on vestluses kirjas?', 'Vasta vestluse järgi 1–3 sõnaga.', 'Küsimus, Vastus', [
        'Mitu päeva õppepuhkust võib töötaja aastas saada? | [30/kuni 30/30 päeva/kuni 30 päeva/kuni 30 kalendripäeva]',
        'Mitme päeva eest makstakse õppepuhkuse ajal keskmist palka? | [20/20 päeva/kahekümne päeva]',
        'Kui mitu päeva ette tuleb tööandjale õppepuhkusest teatada? | [14/14 päeva/vähemalt 14/vähemalt 14 päeva/14 kalendripäeva]',
        'Kus saab koolituskulu eest osa raha tagasi? | [tuludeklaratsioonis/tuludeklaratsiooniga]',
        'Kui palju saab koolituskulusid koos kingituste ja annetustega aastas maha arvata? | [1200 eurot/kuni 1200 eurot/1200]',
        'Kelle poole peaks töötu vend kõigepealt pöörduma? | [karjäärinõustaja poole/Töötukassa karjäärinõustaja poole/Töötukassa poole/karjäärinõustaja/Töötukassa]',
      ], 'g_read'), 'Vastused on sinu kaardi esimesed read: mis sulle õppides kuulub.'), { task: 'R19' }),
    ],
    practice: [
      station(B.notice('034_p_notice', 'Kontrollpunkt 3: -mine ja -ja ametlikus keeles', [
        'Vestlusest: „**Õppepuhkuse kasutamisest** teatab **töötaja** **tööandjale** …” · „Koolituskulude … **mahaarvamine** on lubatud …”',
        '**-mine** — tegevus kui asi: õppi**ma** → õppi**mine**, kasuta**ma** → kasuta**mine**, taotle**ma** → taotle**mine**. Omastav **-mise**: õppimise, kasutamise; osastav **-mist**.',
        '**-ja** — tegija: õppima → õpp**ija**, töötama → tööta**ja**, andma → **andja** (tööandja), taotlema → taotle**ja**, nõustama → nõusta**ja**.',
        'Ametlik tekst eelistab nimisõna, sõbrale ütled tegusõnaga: **Taotluse esitamine toimub veebis.** → **Taotluse saad esitada veebis.**',
        'Käändes nagu nimisõna: **seoses õppimisega** · **kursuse lõpetamise järel** · **teatama** millest: **kasutamisest**',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.gaps('034_p_letter', 'Marina õppepuhkuse taotlus.', 'Marina kirjutab juhile ametliku taotluse. Kirjuta sulgudes olev tegusõna -mine- või -ja-sõnaks õiges vormis.', [
        'Seoses [õppimisega] raamatupidamise kursusel palun mulle õppepuhkust 10.–14. märtsini. (õppima)',
        'Kursuse [lõpetamise] järel saan teha ka meie osakonna raamatupidamise töid. (lõpetama)',
        'Koolitus on otseselt seotud minu tööülesannete [täitmisega]. (täitma)',
        'Lisan kirjale koolitusasutuse teatise ja kursuse [toimumise] ajad. (toimuma)',
        'Palun kinnitage õppepuhkuse [andmine] hiljemalt järgmiseks reedeks. (andma)',
        'Kursusel on kokku kaksteist [õppijat] Harjumaa eri firmadest. (õppima)',
        'Samal kursusel osaleb ka kaks [töötajat] meie laost. (töötama)',
      ], '', 'full', 'g_notice'), 'Ametlik kiri kõlab nii, nagu tööandja ootab; selleks peab vorm olema õige.'), { task: 'G09' }),
      'Pärast iga lauset küsi: „Kuidas sa ütleksid seda sõbrale?” (Seoses õppimisega → Kuna ma õpin …). Nii näeb õpilane, et sama mõtet saab öelda kahel viisil. Read 6 ja 7: pärast arvu ainsuse osastav (kaksteist õppijat, kaks töötajat).'),
    ],
    transfer: [
      station(tag(purpose(B.profiles('034_t_cards', 'Kontrollpunkt 4: kes veel aitab?', 'Loe kaarte ja märgi, milline sobib sulle või sinu pereliikmele.', [
        ['Tasuta tööalased kursused', ['riik maksab 2027. aasta lõpuni umbes 33 000 inimese kursuse eest', 'eelkõige neile, kellel pole erialast haridust või kelle oskused on vananenud', 'info: haridusportaal.edu.ee'], []],
        ['Töötukassa', ['karjäärinõustamine on tasuta kõigile', 'koolituskaart töötajale, kelle oskused on vananenud või kes võib töö kaotada', 'töötuna arvel olijale koolitus Töötukassa kaudu'], []],
        ['Eesti keel', ['Integratsiooni Sihtasutuse kursused A1–B1.2 on tasuta', 'püsielanikule, kes on Eestis elanud vähemalt viis aastat', 'eesti keele majas Tallinnas ja Narvas või veebis'], []],
        ['Ülikool', ['täiskoormusega õpe eestikeelsel õppekaval on tasuta', 'osakoormusega õppes võib kool küsida tasu', 'õppemaksu võib tuludeklaratsioonis maha arvata'], []],
      ], '2'), 'Kaardid näitavad teid, mida sinu tuttavad ehk veel ei tea.'), { task: 'R07' }), 4, 15, { final: 'plan' }),
      B.know('034_t_know', ['Reeglid muutuvad, seepärast kontrolli enne otsust ametlikku lehte. Õppepuhkus on kirjas täiskasvanute koolituse seaduses, koolituskulu mahaarvamine Maksu- ja Tolliameti lehel, tasuta kursused haridusportaalis ja Töötukassa lehel. Koolituskulu saab maha arvata ainult siis, kui koolitaja on Eesti Hariduse Infosüsteemis registreeritud.'], 'täiskasvanute koolituse seadus § 13; Maksu- ja Tolliamet, „Koolituskulu” (18.05.2026); Haridus- ja Teadusministeerium, „Riik pakub tasuta tööalaseid koolitusi ligi 33 000 inimesele” (12.10.2026); Integratsiooni Sihtasutus (11.12.2025); Töötukassa, minukarjaar.ee', 'Kas teadsid? Kontrolli allikast'),
      teach(tag(purpose(B.planning('034_t_plan', 'Minu õpitee järgmine samm.', 'Täida oma kaart. Kasuta tunni vestlust ja kaarte. Kui sa ei tööta, kirjuta, kes sind aitab (Töötukassa, pere, tasuta kursus).', [
        'Mida ma tahan järgmisena õppida ja miks?',
        'Kus ja millal: kool, kursus või veeb; mitu nädalat?',
        'Kes maksab ja mis mulle seadusega kuulub (õppepuhkus, maksutagastus, tasuta koht)?',
        'Minu esimene samm sel nädalal, selle tähtaeg ja kellele ma sellest räägin?',
      ], 3), 'Kaart jääb sulle: sellest räägid mooduli kontrollis ja selle järgi kirjutad kodus kirja.'), { task: 'W11', level: 3 }),
      'Kaart on mooduli tulemus (vaja tunnis 035, sõnavõtt 1 minut). Kontrolli, et igal real oleks päris asi: kursuse nimi või valdkond, kuupäev, maksja. Väsinud õpilasele: kolm rida, mitte rohkem. Seejärel suuliselt kirja plaan ja kaks esimest lauset.'),
      extension(teach(tag(purpose(B.rolecards('034_t_more', 'Rollimäng: räägi juhiga', 'Räägi juhiga ja lepi kokku õppepuhkus ning see, kes maksab kursuse eest.',
        'Olukord: tahad märtsis minna viieks päevaks kursusele, mis on seotud sinu tööga; töökoormus on suur.\nSinu eesmärk: saada õppepuhkus ja vähemalt osa kursuse hinnast tööandjalt.\nPiirang: märts on firmas kiire kuu.',
        'Juhi kaart on õpetajal: tema mured ja üks pakkumine.',
        ['Seaduse järgi on mul õigus …', 'Kas oleks võimalik …?', 'Kursuse lõpetamise järel saaksin …', 'Ma pakun kompromissi: …'], ['Märtsis on meil …', 'Kui sa …, siis firma võiks …', 'Ma pean seda arutama …']), 'Juhiga kokkulepe säästab sind pikast kirjavahetusest.'), { task: 'S03', level: 4 }),
      'Kui aega jääb (12 min). Sina oled juht. Varjatud info: firma eelarves on koolituseks 500 eurot inimese kohta; märtsis on aastaaruanne; sa ei tea, et õppepuhkus on seaduses. Takistused ükshaaval: 1) „Märtsis ei saa keegi puhkusele minna.” (Tööandja võib õppepuhkuse edasi lükata ainult töökorraldusliku hädavajaduse korral.) 2) „Miks peaks firma sinu kursuse eest maksma?” 3) Paku: firma maksab poole, kui jääd firmasse veel aastaks. Õnnestunud, kui õpilane viitab seadusele (30 päeva, 20 päeva palgaga), pakub kompromissi, kasutab vähemalt kaks -mine-sõna (kursuse lõpetamise järel, õppimise ajal) ja lepib kokku kuupäevad ja summa.'), 12),
      tag(exitCheck(purpose(B.gaps('034_t_exit', 'Kontrolli end: kolm ametlikku sõna.', 'Kirjuta sulgudes olev tegusõna -mine- või -ja-sõnaks õiges vormis.', [
        'Õppepuhkuse [taotlemine] võttis veebis aega ainult viis minutit. (taotlema)',
        'Tasuta keelekursustel on igal aastal sadu uusi [õppijaid]. (õppima)',
        'Järgmisel nädalal räägin oma plaanist Töötukassa [nõustajaga]. (nõustama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas -mine- ja -ja-sõnad on käes.')), {}),
      purpose(B.selfcheck('034_t_self', ['Ma räägin, mida ma tahaksin õppida ja kes selle eest maksaks.', 'Ma leian vestlusest ja kaartidelt, mis mulle õppides kuulub: õppepuhkus, maksutagastus, tasuta kursused.', 'Ma saan aru -mine- ja -ja-sõnadest ja ütlen ametliku lause lihtsalt.', 'Ma kirjutan tööandjale õppepuhkuse taotluse.'], 'Rada läbitud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      teach(tag(homeTask(purpose(B.letter('034_t_letter', 'Õppepuhkuse taotlus: tunnis algus, kodus lõpp.', 'Tunnis: plaan suuliselt ja kaks esimest lauset. Kodus: kiri tööandjale lõpuni — mida ja millal õpid, miks see on tööga seotud, kuidas see aitab sind sinu ametikohal, mitu päeva õppepuhkust soovid ja mis ettepaneku teed kursuse hinna kohta. Kui sa ei tööta, kirjuta Töötukassa karjäärinõustajale ja palu kohtumist.', 'Lugupeetud …!', 'Lugupidamisega\n(sinu nimi)', [120, 150]), 'Juht loeb sinu kirja ja otsustab, kas ja kuidas firma sinu õppimist toetab.')), { task: 'W13', main: true, harno: 'W1' }),
      'Kodutöö. Järgmises tunnis loe kiri kui juht ja vasta suuliselt („Märtsis on meil küll kiire, aga …”). Tagasiside: -mine-sõnad (õppimise ajal, kursuse lõpetamise järel), viisakas palve tingivas kõneviisis (Kas oleks võimalik …?), selged kuupäevad ja summa.'),
      tag(homeTask(purpose(B.speaking('034_t_home', 'Kodus: sõnavõtt (1 minut).', 'Salvesta 1 minut nagu koosolekul: sinu õpitee järgmine samm.', [
        'Mida, kus ja millal sa õpid?',
        'Kes maksab ja mis on sinu esimene samm?',
      ], [60, 120]), 'See on mooduli kontrolli sõnavõtu harjutus; õpetaja annab ühe nõu.')), { task: 'S16' }),
      homework('034_t_homework', ['1. Õppepuhkuse taotlus, 120–150 sõna (ülesanne lehel).', '2. Sõnavõtt 1 minut, salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-035': {
    title: 'Kontroll 7 — õppimine ja haridus',
    phases: {
      discover: { label: '1 Lugemine', slot: 1, subtitle: 'Kontroll 7, 1. tund: lugemine (45 min).' },
      practice: { label: '2 Kuulamine', slot: 2, subtitle: 'Kontroll 7, 1. tund: keeleosa ja kuulamine (50 min).' },
      transfer: { label: '3 Kirjutamine ja rääkimine', slot: 3, subtitle: 'Kontroll 7, 2. tund: kirjutamine ja rääkimine (80 min).' },
    },
    format: 'exam',
    assessment: true,
    canDo: 'Ma lahendan Harno B2 vormis lugemis- ja kuulamisülesandeid hariduse ja õppimise teemal, kirjutan umbes 140-sõnalise kirja ja 180-sõnalise kokkuvõtte andmetest ning räägin 1 minuti oma õpitee järgmisest sammust; rektsioon, kaudne ja tingiv kõneviis ning -mine-sõnad on õiged.',
    // Kontroll 7 in Harno B2 form (v4 module exam): two 90-minute lessons — reading (Avasta, 45 min) and the module's
    // language part + listening (Harjuta, 15 + 35 min); writing (60 min) and speaking with the module product (Kasuta,
    // 15 + 5 min). Harno B2 gives R 70, L 40, W 80, S 20 min: every part here is a shorter version with the same task types
    // (R1, R2a, R3, R4; L notices, L3, L4; W1, W2a; S1, S2). Own texts on the module's content: the school choice after
    // grade 9 (031), how people learn (032), a new profession as an adult (033), who pays (034); timed by the Harno part
    // headers (timeEstimate.js harnoTimedMinutes, docs/COURSE_DESIGN_STATIONS.md §7.3).
    discover: [
      B.tip('035_d_how', 'Kontroll: lugemine (eksami vormis, 45 minutit)', 'Kontroll kestab kaks tundi. Esimeses tunnis on lugemine ning kuulamine koos keeleosaga, teises kirjutamine ja rääkimine. Lugemises on neli osa nagu Harno B2 eksamil, ainult lühemad. Tee kõik ilma sõnaraamatuta.', 'full'),
      tag(B.vocab('035_d_vocab', 'Tunnid 31–34: sõnad, mis aitavad', ['gümnaasium — гимназия', 'kutsekool — профессиональное училище', 'kandideerima — поступать', 'uuring — исследование', 'meenutama — вспоминать', 'ümberõpe — переобучение', 'kogemus — опыт', 'kahetsema — сожалеть', 'tasuta — бесплатно', 'taotlus — заявление'], '2'), { topic: ['kutsekool', 'ümberõpe'] }),
      PART('035_d_rpart', 'R', { minutes: 45, points: 30, tasks: 4, note: 'Lugemisosa on Harno B2 vormis, lühemana (eksamil 70 minutit): neli ülesannet, 30 punkti. Kontrolli eesmärk on vähemalt 24 punkti (80 %).' }),
      B.reading('035_d_read', 'Lugemine 1: arvamusartikkel.', 'Loe arvamusartiklit ja vasta kahele küsimusele. Seejärel lahenda osad 1 ja 2.', 'Kutsekool ei ole plaan B', [
        '(A) Igal kevadel kuulen sama lauset: „Kui gümnaasiumi ei saa, läheb kutsekooli.” Nii räägivad vanemad, mõnikord ka õpetajad, ja lõpuks usuvad seda noored ise. Kutsekoolist on paljude silmis saanud varuplaan, koht neile, kellel „ei läinud hästi”. Minu arvates on see üks kõige kahjulikumaid müüte Eesti hariduses, sest see ei aita ei noori ega tööturgu. Kuulen seda lauset isegi täiskasvanutelt, kes on ise kunagi kutsekooli lõpetanud ja oma ametis edukad.',
        '(B) Numbrid näitavad, et valik on tõesti ühekülgne. Statistikaameti andmetel jätkas 2020. aastal põhikooli lõpetanutest 71 protsenti õpinguid gümnaasiumis ja 25 protsenti kutsekeskhariduses. Gümnaasiumi läks 82 protsenti tüdrukutest, kuid ainult 61 protsenti poistest. Kutsekooli läksid poisid rohkem kui kaks korda sagedamini kui tüdrukud. Kas poisid on tõesti nii palju vähem võimekad? Vaevalt. Need arvud ei ütle, et keegi valis valesti. Küll aga panevad nad küsima, kas noored valivad oma huvide järgi või selle järgi, mida peetakse „korralikuks”.',
        '(C) Mõnikord on põhjus lihtsalt teadmatus. Paljud vanemad ei tea, et kutsekoolis saab samal ajal omandada nii ameti kui ka keskhariduse ning et kutsekeskharidusega võib edasi kõrgkooli kandideerida. Nad mäletavad aega, mil kutsekool tähendas tõesti kitsast teed. Tänapäeva kutsekoolis õpitakse aga ka IT-süsteeme, logistikat ja tervishoiu erialasid ning praktika toimub päris ettevõtetes. Mõnel erialal õpitakse suur osa ajast otse töökohal, kus õpilane on juba päris meeskonna liige.',
        '(D) Teine põhjus on hirm. Viieteistkümneaastane ei tea sageli veel, millest ta päriselt huvitub, ja vanem kardab, et vale valik sulgeb uksed. Seepärast tundub gümnaasium turvaline: otsuse võib kolm aastat edasi lükata. Edasilükkamine ei ole aga alati turvaline. Kui noor istub kolm aastat tundides, mis teda ei huvita, võib ta õppimisest hoopis loobuda. Ma tean noori, kes vahetasid kooli alles pärast esimest gümnaasiumiaastat, kui olid juba kaotanud usu endasse. Viieteistkümneaastase elus on üks kaotatud aasta väga pikk aeg. Statistikaameti analüüsi järgi ei olnud viie aastaga keskharidust omandanud 18 protsenti tollastest põhikooli lõpetajatest.',
        '(E) Kolmandaks unustame, et kutsekool ei ole ainult noorte kool. Seal õpib ka palju täiskasvanuid, kes tulevad ametit vahetama või oskusi uuendama, sageli õhtuti või töö kõrvalt. Sageli on just täiskasvanud õpilased kõige motiveeritumad, sest nad teavad täpselt, miks nad õpivad. Mõni neist istub koolipingis juba teist või kolmandat korda ja ei häbene seda sugugi. Nende kõrval õppides näeb noor, et õppimine ei lõpe kunagi ja et viieteistkümneaastaselt tehtud valik ei ole valik kogu eluks.',
        '(F) Mida siis teha? Esiteks võiks iga pere enne otsust käia vähemalt ühe gümnaasiumi ja ühe kutsekooli avatud uste päeval. Teiseks tasub kasutada karjäärinõustajat: Töötukassa nõustamine on tasuta ja aitab noorel oma huve sõnadesse panna. Kolmandaks peaksid täiskasvanud oma sõnu valima. Lause „kui gümnaasiumi ei saa” ütleb lapsele, et üks tee on hea ja teine halb. Neljandaks võiksid koolid rohkem rääkida oma vilistlastest: kus nad täna töötavad ja kuidas nende tee on läinud.',
        '(G) Ma ei väida, et kutsekool sobib kõigile. Mõnele noorele on gümnaasium ja ülikool just õige tee. Iga amet, mida tehakse hästi ja hea meelega, väärib aga austust. Aga valik peaks sõltuma noore huvidest ja võimetest, mitte vanemate hirmust ega naabrite arvamusest. Kui me räägiksime kutseharidusest sama lugupidavalt kui ülikoolist, teeksid noored julgemaid ja paremaid otsuseid. Kutsekool ei ole plaan B. See on lihtsalt teine plaan.',
        'Allikas: autori arvamus; arvud: Statistikaamet (19.09.2025).',
      ].join('\n\n'), [['Mida tahab autor öelda lausega „Kutsekool ei ole plaan B”?', 'kutsekool on võrdne valik|kutsekool ei ole halvem valik|kutsekool on teine plaan, mitte halvem'], ['Millise tee valisid sina või valiks sinu laps? Miks?']]),
      tag(B.choice('035_d_mc', 'Osa 1: vali õige vastus (6 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Milleks peavad paljud artikli alguse järgi kutsekooli?', 'varuplaaniks neile, kellel ei läinud hästi', 'kõige paremaks kooliks', 'kooliks ainult täiskasvanutele', 'kooliks, kus ei ole praktikat'],
        ['Mida näitavad lõigu B arvud autori sõnul?', 'et valik on ühekülgne', 'et noored valisid valesti', 'et kutsekoolides on liiga vähe kohti', 'et tüdrukud ei taha õppida'],
        ['Mida paljud vanemad lõigu C järgi ei tea?', 'et kutsekoolist saab ka keskhariduse', 'et gümnaasium kestab kolm aastat', 'et põhikool on kohustuslik', 'et kutsekoolis õpitakse ainult käsitööd'],
        ['Miks ei ole otsuse edasilükkamine autori arvates alati turvaline?', 'noor võib õppimisest loobuda', 'gümnaasiumis on liiga palju õpilasi', 'kutsekooli ei saa hiljem minna', 'gümnaasium on kallis'],
        ['Millist nõu autor lugejatele EI anna?', 'otsustada naabrite arvamuse järgi', 'käia avatud uste päevadel', 'kasutada karjäärinõustajat', 'valida sõnu hoolikalt'],
        ['Millega oleks autor kõige rohkem nõus?', 'valik peaks sõltuma noore huvidest, mitte hirmust', 'kõik noored peaksid minema kutsekooli', 'gümnaasium on alati parem valik', 'täiskasvanud ei peaks kutsekoolis õppima'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }),
      tag(B.table('035_d_para', 'Osa 2: väide ja lõik (8 punkti).', 'Leia iga väite 1–8 jaoks artikli lõik (A–G), kus see mõte on. Ühte lõiku sobib kaks väidet.', 'Väide, Lõik', [
        '1. Kutsekoolist räägitakse kui varuplaanist. | [A]',
        '2. Poisid ja tüdrukud valivad erinevalt. | [B]',
        '3. Vanemate pilt kutsekoolist on vananenud. | [C]',
        '4. Kõik ei jõua viie aastaga keskhariduseni. | [D]',
        '5. Noored ja täiskasvanud õpivad samas koolis. | [E]',
        '6. Nõustamine aitab noorel oma huve sõnastada. | [F]',
        '7. Autor ei pea kutsekooli kõigile sobivaks. | [G]',
        '8. Gümnaasium tundub turvaline, sest otsuse saab edasi lükata. | [D]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }),
      tag(B.cloze('035_d_cloze', 'Osa 3: vali lünka sobiv vorm (10 punkti).', 'Täiskasvanud õppija kirjutab koolitusjuhile. Vali iga lünga neljast valikust see, mis sobib.', 'Kiri koolitusjuhile', [
        'Lugupeetud koolitusjuht!',
        'Kirjutan teile seoses {*õppimisega|õppima|õppides|õppimine} teie raamatupidamise kursusel. Olen kursusega väga {*rahul|rahulik|rahulolu|rahuldav}, eriti praktiliste ülesannetega.',
        'Paraku muutus minu töögraafik ja ma ei saa enam neljapäeviti {*tundidest|tunnid|tundidele|tundides} osa võtta. Kolleegi sõnul {*olevat|olema|olevad|olles} võimalik minna üle õhturühma.',
        'Kui see {*oleks|olema|olevat|olnud} võimalik, jätkaksin hea meelega teisipäeva õhtuti. Praegu valmistun hoolega {*lõpueksamiks|lõpueksamile|lõpueksamit|lõpueksami}.',
        'Kas õhturühma {*üleminek|üleminekut|üle minema|üleminekuga} maksab midagi lisaks? Õppepuhkuse {*taotlemiseks|taotlema|taotlemine|taotleja} vajan ka teie teatist.',
        'Palun andke teada, millest {*sõltub|sõltuma|sõltuvat|sõltunud} vaba koha saamine. Ootan teie {*vastust|vastuse|vastus|vastusega}.',
        'Lugupidamisega\nõppija Galina Smirnova',
      ].join('\n\n'), 'g_notice'), { task: 'R03', harno: 'R3' }),
      tag(B.gaps('035_d_bank', 'Osa 4: vali lause (6 punkti).', 'Loe Igori lugu „Kuidas ma 50-aastaselt uuesti kooli läksin”. Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Viis aastat tagasi töötasin laos ja arvasin, et õppimine on minu jaoks läbi. [Siis suleti meie ladu ja ma jäin tööta.]',
        'Töötukassas soovitati mul minna karjäärinõustaja juurde. [Seal sain aru, et mu oskustest on rohkem kasu, kui arvasin.]',
        'Nõustaja küsis, mida ma vabal ajal teen. [Ütlesin, et parandan naabrite jalgrattaid ja muruniidukeid.]',
        'Nii jõudsin kutsekooli väikemootorite kursusele. [Esimesel päeval istusin klassis koos kaheksateistkümneaastastega.]',
        'Alguses oli mul piinlik. [Noored aga küsisid minult varsti nõu, sest mul oli kogemust.]',
        'Täna töötan oma töökojas. [Kui ma oleksin hirmu kuulanud, istuksin ikka veel kodus.]',
      ], ['Siis suleti meie ladu ja ma jäin tööta.', 'Seal sain aru, et mu oskustest on rohkem kasu, kui arvasin.', 'Ütlesin, et parandan naabrite jalgrattaid ja muruniidukeid.', 'Esimesel päeval istusin klassis koos kaheksateistkümneaastastega.', 'Noored aga küsisid minult varsti nõu, sest mul oli kogemust.', 'Kui ma oleksin hirmu kuulanud, istuksin ikka veel kodus.', 'Seepärast otsustasin, et kooli ma enam kunagi ei lähe.'], 'full', 'g_read'), { task: 'R16', harno: 'R4' }),
    ],
    // the module's language part (outside Harno's parts, before the first header) and listening in Harno B2 form
    practice: [
      B.tip('035_p_how', 'Kontroll: keeleosa ja kuulamine (50 minutit)', 'Kuulamine on nagu Harno B2 eksamil, ainult lühem: teateid kuuled üks kord, intervjuud kaks korda ja kolmandat korda õige-vale väidete jaoks. Enne kuulamist on keeleosa: parandad päris sõnumeid ja ütled mõtte teisiti.', 'full'),
      B.tip('035_p_kpart', 'Keeleosa (15 minutit, 12 punkti)', 'Need on päris sõnumid ja laused tundidest 31–34. Paranda ja ütle teisiti nii, et adressaat saab sinust aru.', 'full'),
      B.errorfix('035_p_fix', 'Keeleosa A: paranda sõnum enne saatmist (6 punkti).', 'Tuttav saatis sulle oma sõnumid enne ärasaatmist. Igas sõnumis on üks viga: kirjuta sõnum õigesti.', [
        ['Mu tütar kandideerib sel kevadel kutsekoolis.', 'Mu tütar kandideerib sel kevadel kutsekooli.'],
        ['Õpetaja sõnul olema vahedega kordamine kõige tõhusam.', 'Õpetaja sõnul olevat vahedega kordamine kõige tõhusam.|Õpetaja sõnul on vahedega kordamine kõige tõhusam.'],
        ['Kui mul oleks aega, ma õpin õhtuti.', 'Kui mul oleks aega, õpiksin ma õhtuti.|Kui mul oleks aega, õpiksin õhtuti.'],
        ['Õppepuhkuse kasutamine tuleb tööandjale ette teatada.', 'Õppepuhkuse kasutamisest tuleb tööandjale ette teatada.'],
        ['Ma olen väga mures poja hinnete eest.', 'Ma olen väga mures poja hinnete pärast.|Olen väga mures poja hinnete pärast.'],
        ['Valmistun eksamile juba kolm nädalat.', 'Valmistun eksamiks juba kolm nädalat.|Ma valmistun eksamiks juba kolm nädalat.'],
      ]),
      B.transformation('035_p_trans', 'Keeleosa B: ütle teisiti (6 punkti).', 'Väljenda iga lause mõtet antud sõnade abil.', [
        ['Väidetakse, et kohv aitab õppida.', 'aitavat', 'Kohv aitavat õppida.'],
        ['Mul ei ole diplomit, seepärast ei saa ma seda tööd.', 'kui mul oleks', 'Kui mul oleks diplom, saaksin ma selle töö.|Kui mul oleks diplom, saaksin selle töö.'],
        ['Taotluse esitamine toimub veebis.', 'saad esitada', 'Taotluse saad esitada veebis.|Sa saad taotluse esitada veebis.|Taotluse saad veebis esitada.|Sa saad taotluse veebis esitada.'],
        ['Autod pakuvad lapsele väga suurt huvi.', 'huvitub', 'Laps huvitub väga autodest.|Laps huvitub autodest väga.'],
        ['Otsus oleneb hinnetest ja huvidest.', 'sõltub', 'Otsus sõltub hinnetest ja huvidest.'],
        ['Inimesed, kes kursusel õpivad, saavad tunnistuse.', 'õppijad', 'Kursusel õppijad saavad tunnistuse.|Kursuse õppijad saavad tunnistuse.'],
      ]),
      PART('035_p_lpart', 'L', { minutes: 35, points: 23, tasks: 3, note: 'Kuulamisosa on Harno B2 vormis, lühemana (eksamil 35–40 minutit, siin kolm ülesannet neljast): 23 punkti. Kontrolli eesmärk on vähemalt 19 punkti (80 %).' }),
      B.listening('035_p_notes', 'Kuulamine 1: lühikesed teated (6 punkti).', 'Kuulad nelja lühikest teadet, igaüht ainult üks kord. Kirjuta igasse lünka 1–2 sõna.', [
        '1. Tähelepanu! Kutsekooli avatud uste päev on laupäeval kella kümnest kaheni. Noored ja nende vanemad saavad erialasid proovida ja õpetajatega rääkida. Eelregistreerimist ei ole vaja.',
        '2. Raamatukogu pakub eakatele tasuta arvutikursust. Kursus algab märtsis ja toimub kolmapäeviti kell üksteist. Kohti on kaksteist, registreeruda saab telefoni teel.',
        '3. Meeldetuletus maksumaksjale: tuludeklaratsiooni saab esitada alates viieteistkümnendast veebruarist. Koolituskulud on deklaratsioonis juba eeltäidetud, aga kontrollige need üle.',
        '4. Keelekool teatab: registreerimine tasuta eesti keele kursustele algab esmaspäeval kell kümme. Kohad täituvad kiiresti, seepärast valige enne oma keeleoskuse tase ja linn.',
      ], [
        'Kutsekooli avatud uste päev lõpeb kell [kaks|14|14.00].',
        'Avatud uste päevale ei ole vaja [eelregistreerimist|registreeruda].',
        'Raamatukogu arvutikursus toimub [kolmapäeviti|kolmapäeval] kell üksteist.',
        'Raamatukogu kursusele saab registreeruda [telefoni teel|telefonitsi|telefoniga].',
        'Tuludeklaratsioonis on koolituskulud juba [eeltäidetud].',
        'Enne registreerimist tasub valida oma keeleoskuse [tase|taset] ja linn.',
      ]),
      tag(B.listening('035_p_listen', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Kuula intervjuud kaks korda. Täida lausete lüngad 1–2 sõnaga.', [
        'Saatejuht: Tere! Täna räägime täiskasvanute õppimisest. Stuudios on karjäärinõustaja Piret Mets. Piret, kes teie juurde kõige sagedamini tuleb?',
        'Piret: Kõige rohkem tuleb neljakümne- kuni viiekümneaastaseid. Paljud on töötanud ühes kohas kaua ja tunnevad, et nende oskused on vananenud.',
        'Saatejuht: Millega te alustate?',
        'Piret: Ma küsin alati, mis inimesele vabal ajal meeldib. Hobist saab sageli alguse uus amet. Seejärel vaatame koos tööturu andmeid.',
        'Saatejuht: Mis on kõige suurem takistus?',
        'Piret: Hirm. Inimesed kardavad, et nad on liiga vanad. Minu kogemus näitab aga, et täiskasvanu õpib hästi, kui ta teab, milleks ta õpib.',
        'Saatejuht: Kuidas leida aega?',
        'Piret: Tuleb planeerida väikeste osade kaupa. Pool tundi iga päev on parem kui terve pühapäev. Töötajal on ka õigus õppepuhkusele, kuni kolmkümmend päeva aastas.',
        'Saatejuht: Ja raha?',
        'Piret: Paljud kursused on tasuta, teiste eest saab osa raha tuludeklaratsiooniga tagasi. Kõigepealt tasub aga küsida tööandjalt.',
        'Saatejuht: Kas nõustamine maksab midagi?',
        'Piret: Ei. Töötukassa karjäärinõustamine on tasuta kõigile. Aega saab broneerida veebis või telefoni teel.',
        'Saatejuht: Aitäh, Piret!',
      ], [
        'Paljud kliendid on töötanud ühes kohas [kaua|väga kaua].',
        'Paljud tunnevad, et nende oskused on [vananenud].',
        'Nõustaja küsib alati, mis inimesele [vabal ajal] meeldib.',
        'Nõustaja sõnul saab uus amet sageli alguse [hobist].',
        'Kõige suurem takistus on nõustaja sõnul [hirm].',
        'Täiskasvanu õpib hästi, kui ta teab, [milleks] ta õpib.',
        'Pool tundi iga päev on parem kui terve [pühapäev].',
        'Töötaja võib saada õppepuhkust kuni [kolmkümmend|30] päeva aastas.',
        'Nõustamisele saab aega broneerida veebis või [telefoni teel|telefonitsi|telefoniga].',
      ]), { voice: 'interview', task: 'L04', harno: 'L3' }),
      tag(B.truefalse('035_p_tf', 'Kuulamine 3: õige või vale? (8 punkti)', 'Kuula intervjuud kolmandat korda. Otsusta iga väite kohta: õige või vale.', [
        ['Nõustaja klientide seas on kõige rohkem kahekümneaastaseid.', false],
        ['Nõustaja alustab vestlust küsimusega inimese vaba aja kohta.', true],
        ['Tööturu andmeid vaadatakse alles pärast vaba ajast rääkimist.', true],
        ['Nõustaja arvates õpivad täiskasvanud alati halvemini kui noored.', false],
        ['Nõustaja soovitab õppida korraga pikalt, näiteks terve pühapäeva.', false],
        ['Nõustaja sõnul ei saa töötaja õppimiseks töölt vaba aega võtta.', false],
        ['Raha asjus soovitab nõustaja kõigepealt pöörduda tööandja poole.', true],
        ['Karjäärinõustamise eest tuleb maksta väike tasu.', false],
      ], 'full'), { task: 'L05', harno: 'L4' }),
      B.rubric('035_p_self', 'Minu punktid.', 'Loe kokku oma punktid.', ['Lugemine: … / 30 punkti (osa 1 – 6, osa 2 – 8, osa 3 – 10, osa 4 – 6).', 'Kuulamine: … / 23 punkti (teated – 6, intervjuu – 9, õige/vale – 8).', 'Keeleosa: … / 12 punkti (sõnumid – 6, ütle teisiti – 6).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.']),
    ],
    // writing and speaking in Harno B2 form; the speaking talk is the module's product
    transfer: [
      B.text('035_t_situation', 'Kontroll: kirjutamine ja rääkimine (eksami vormis)', 'See leht on nagu Harno B2 eksami kirjutamise ja rääkimise osa, ainult lühem. Kirjutad kutsekoolile kirja ja teed joonise põhjal kokkuvõtte. Sõnavõtus esitled mooduli tulemust: oma õpitee järgmist sammu, mille plaani paned enne kirja.'),
      // the module's product (docs/COURSE_DESIGN_STATIONS.md §7): the learner's own next step, built in 031–034
      B.planning('035_t_product', 'Mooduli tulemus: minu õpitee järgmine samm.', 'Võta tunni 34 kaart ja täienda seda. Kasuta mooduli tundide tulemusi.', ['Mida ma järgmisena õpin ja miks just see? (tund 33: kui ma …-ksin, …)', 'Kuidas ma õpin, et see meelde jääks? (tund 32: uuringu järgi …)', 'Kes maksab ja mis mulle kuulub? (tund 34: õppepuhkus, koolituskulu, tasuta kursus)', 'Mis on minu esimene samm ja millest see sõltub? (tund 31: sõltub millest)']),
      PART('035_t_wpart', 'W', { minutes: 60, points: 25, tasks: 2, note: 'Kirjutamine on Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja kokkuvõtte eest 15 punkti; kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.letter('035_t_letter', 'Kirjutamine 1: kiri kutsekoolile (umbes 140 sõna).', 'Sinu 15-aastane laps (või naabri laps, keda sa aitad) tahab kandideerida kutsekooli, aga teil on küsimusi. Kirjuta kooli vastuvõtukomisjonile: kes sa oled, millisele erialale laps kandideerib, mida tahad teada (praktika, õpilaskodu, edasiõppimine) ja palu kohtumist.', 'Lugupeetud vastuvõtukomisjon!', 'Lugupidamisega', [125, 144]), { task: 'W13', harno: 'W1' }),
      B.chart('035_t_chart', 'Kuhu läksid 2020. aasta põhikooli lõpetajad? (%)', { kind: 'bar', unit: '%', series: ['Kõik', 'Tüdrukud', 'Poisid'], rows: ['Gümnaasium | 71 | 82 | 61', 'Kutsekeskharidus | 25 | 15 | 35'], source: 'Statistikaamet, „Viie aastaga jõuab Eesti kõrgkoolidesse 40% põhikooli lõpetajatest” (19.09.2025)' }),
      tag(B.writing('035_t_summary', 'Kirjutamine 2: kokkuvõte andmetest (umbes 180 sõna).', 'Kirjuta joonise põhjal kokkuvõte: mis on peamine, kuidas erinevad tüdrukute ja poiste valikud ning sinu kommentaar — mis võiks olla põhjus ja kas sellega tuleks midagi teha.', [14, 18], ['joonisel', 'võrreldes', 'seevastu', 'minu arvates'], 3), { task: 'W15', harno: 'W2a' }),
      PART('035_t_spart', 'S', { minutes: 15, points: 25, tasks: 2, note: 'Rääkimine on Harno B2 vormis, lühemana (eksamil 20 minutit). Sõnavõtu eest saab 10 ja arutelu eest 15 punkti; kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.speaking('035_t_present', 'Rääkimine 1: sõnavõtt kursuse koosolekul (1 minut).', 'Teemakaart: kursuse koosolekul räägib igaüks oma õpitee järgmisest sammust. Mõtle 2 minutit oma kaardi järgi, räägi 1 minut, siis vasta paarilise küsimusele.', ['Mida sa järgmisena õpid ja miks?', 'Kus, millal ja kes maksab?', 'Mis võib sind takistada ja mida siis teed?', 'Paariline küsib: „Kas sa ei karda, et aega ei jätku?”', 'Kas täiskasvanu peaks õppima töö kõrvalt või võtma õppimiseks vaba aasta? Mis on kummagi varjukülg?', 'Mis teeb täiskasvanuna õppimise kõige raskemaks?'], [90, 120], ['Tahaksin rääkida oma järgmisest sammust …', 'Kui kõik läheb plaani järgi, …', 'Minu õppimine sõltub …']), { task: 'S16', harno: 'S1' }),
      tag(B.rolecards('035_t_debate', 'Rääkimine 2: arutelu argumendikaartidega.', 'Lugege oma kaarti ja öelge alguses oma arvamus. Arutage siis 4 minutit ja jõudke ühise seisukohani.',
        'Kaart A (poolt). Teema: kas õppimiskohustus 18-aastaseks saamiseni on hea mõte? Argumendid: noor ei jää ilma hariduseta; Statistikaameti andmetel ei olnud viie aastaga keskharidust 18 protsendil põhikooli lõpetajatest; omavalitsus peab aitama sobiva koha leida. Lisa oma näide.',
        'Kaart B (vastu). Teema: kas õppimiskohustus 18-aastaseks saamiseni on hea mõte? Argumendid: kohustus ei tekita huvi; mõni noor tahab kohe tööle minna ja raha teenida; koolid peavad leidma juurde kohti ja õpetajaid. Lisa oma näide.',
        ['Minu arvates …', 'Näiteks minu tuttav …', 'Ma saan aru, aga …'], ['Ma ei ole päris nõus, sest …', 'Teisalt …', 'Kas võiksime kokku leppida, et …?']), { task: 'S17', harno: 'S2' }),
      B.rubric('035_t_rubric', 'Hindamine (Harno B2 vorm).', 'Märgi, mis on täidetud.', ['Kiri: kes sa oled, eriala, küsimused ja palve, sobiv pöördumine ja toon, umbes 140 sõna (10 punkti).', 'Kokkuvõte: peamine suundumus, võrdlus arvudega, üldistus ja oma põhjendatud kommentaar, umbes 180 sõna (15 punkti).', 'Sõnavõtt: järgmine samm, maksja ja takistus 1 minutiga, vastus küsimusele (10 punkti).', 'Arutelu: põhjendasin näitega, reageerisin paarilisele, jõudsime ühisele seisukohale (15 punkti).']),
      B.selfcheck('035_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, kokkuvõte 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.', 'Ma tean, mida enne järgmist moodulit korrata.'], 'Moodul 7 läbitud'),
    ],
  },
};

// the explanations of the v4 blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  // 031
  '031_d_read': [
    '1. lõik: „Põhikool kestab üheksa aastat ja on kõigile kohustuslik.”',
    '1. lõik: põhikooli lõpetanu peab õppima, „kuni ta saab 18-aastaseks või omandab kesk- või kutsehariduse”.',
    '2. lõik: „71 protsenti õpinguid gümnaasiumis”.',
    '2. lõik: kutsekoolis „saab omandada ka keskhariduse”.',
    '3. lõik: „Töötukassa karjäärinõustajad aitavad tasuta oma huve ja võimalusi kaardistada”.',
    '4. lõik: hindeid ja teateid näeb „e-päevikus, näiteks eKoolis või Stuudiumis”.',
  ],
  '031_p_letter': [
    'kandideerima kuhu → sisseütlev: teie kooli.',
    'huvituma millest → seestütlev: autode remondist.',
    'keskenduma millele → alaleütlev: lõpetamisele.',
    'sõltuma millest → seestütlev: hinnetest.',
    'mures mille pärast → omastav + pärast: hinnete pärast (mitte „eest”).',
    'valmis milleks → saav: praktikaks (nagu pikkadeks päevadeks).',
    'unistama millest → seestütlev: töökojast.',
  ],
  '031_t_voice': [
    'Olga: „Ta tahab minna kutsekooli autotehnikuks õppima.”',
    'Olga: „Ma arvan, et gümnaasium annab rohkem võimalusi.”',
    'Olga: „Matemaatika on tal hea.”',
    'Olga: „Kutsekoolis on praktika ettevõttes.”',
    'Olga: kutsekool on „bussiga tund aega”.',
    'Olga: „Kandideerida tuleb mais.”',
  ],
  '031_t_exit': [
    'kandideerima kuhu → sisseütlev: gümnaasiumi.',
    'sõltuma millest → seestütlev, mitmus: huvidest.',
    'mures mille pärast → omastav, mitmus: hinnete pärast.',
  ],
  // 032
  '032_d_radio': [
    'Vale: „tõendeid selle kohta ei leitud”.',
    'Vale: „Kõige vähem kasu oli ülelugemisest ja allajoonimisest.”',
    'Pille: vahedega õppijad mäletasid nelikümmend seitse protsenti, ühe korraga õppijad kolmkümmend seitse.',
    'Vale: „nädala pärast on suur osa ununenud”.',
    'Pille: „Pane raamat kinni ja küsi endalt …”',
  ],
  '032_p_rumour': [
    'aitama → aitavat: väide on sõbra oma, mitte sinu.',
    'Eitus kaudses kõneviisis: ei + -vat → ei saavat.',
    'jätma → jätvat (meelde jätma).',
    'kasutama → kasutavat.',
    'olema → olevat.',
    'Allikaga („uuringu järgi”) on tegusõna tavaline: aitab.',
    'Allikaga („teadlase sõnul”) on tegusõna tavaline: tasub meenutada.',
  ],
  '032_t_exit': [
    'olema → olevat (keegi teine väidab).',
    'aitama → aitavat.',
    'saama → saavat.',
  ],
  // 033
  '033_d_podcast': [
    'Aleksei: „Siis jäi selg haigeks.”',
    'Aleksei: „Nõustaja küsis, mida ma vabal ajal teen.”',
    'Aleksei: „parandan kõigi naabrite arvuteid”.',
    'Kersti: „viimased kaks aastat töö kõrvalt”.',
    'Kersti: „Kõige raskem oli julgus.”',
    'Kersti: „aitas mind palju elukogemus”.',
    'Aleksei: „Mine nõustaja juurde, see on tasuta.”',
  ],
  '033_t_calls': [
    'Rein: „õppisin õhtuti pärast tööd”.',
    'Rein: „Esimene aasta oli väga raske.”',
    'Rein: „Nüüd töötan elektrikuna ja teenin rohkem kui varem.”',
    'Tatjana: „pidin poole aasta pärast lõpetama”.',
    'Tatjana: „Mu ema jäi haigeks ja ühe palgaga me hakkama ei saanud.”',
    'Tatjana: „Ma ei kahetse, et proovisin.”',
  ],
  '033_p_ifs': [
    'Kui + tingiv (oleks), pealauses ka tingiv: saaksin; diplom on olema-lause alus (nimetav).',
    'Kui ma oskaksin …, ei kardaks ma … — eituses ei + -ks.',
    'Kui mu lapsed oleksid …, oleks mul … — mõlemas lauseosas tingiv.',
    'Minevik: oleksin käinud …, oleksin teadnud (oleks + -nud).',
    'Kui tööandja maksaks …, alustaksin.',
    'Kui mu mees toetaks …, oleks mul kergem (või: ei oleks raske).',
    'Nõu tingivas: sa võiksid + da-tegevusnimi (küsida).',
  ],
  '033_t_exit': [
    'Kui-lause tingivas → pealauses tingiv: õpiksin.',
    'Kui-lauses tingiv: oleks.',
    'Pehme nõu: võiksid.',
  ],
  // 034
  '034_d_route': [
    'Toomas: „kuni 30 kalendripäeva aastas”.',
    'Toomas: „saad 20 päeva eest oma keskmist palka”.',
    'Seadus: „vähemalt 14 kalendripäeva ette”.',
    'Toomas: „saad kevadel tuludeklaratsioonis osa tulumaksust tagasi”.',
    'Maksuamet: „kokku kuni 1200 euro ulatuses”.',
    'Toomas: „aitab Töötukassa karjäärinõustaja tal koolituse leida” — pöörduma kelle poole.',
  ],
  '034_p_letter': [
    'seoses millega → -mise + -ga: õppimisega.',
    '-mine omastavas + järel: lõpetamise järel.',
    'seotud millega → kaasaütlev: täitmisega.',
    'kursuse toimumise ajad → omastav: toimumise.',
    'kinnitage mida → -mine nimetavas (käsu järel täissihitis): andmine.',
    'Arvu järel ainsuse osastav: kaksteist õppijat (-ja: õppima → õppija).',
    'Arvu järel ainsuse osastav: kaks töötajat (töötama → töötaja).',
  ],
  '034_t_exit': [
    'taotlema → taotlemine (lause alus, nimetav).',
    'sadu + mitmuse osastav: õppijaid.',
    'nõustama → nõustaja; rääkima kellega → kaasaütlev: nõustajaga.',
  ],
  // 035
  '035_d_read': [
    '(G) lõik: kutsekool „on lihtsalt teine plaan” — mitte halvem valik.',
    'Sinu oma vastus: õpetaja vaatab, kas põhjendad oma valikut.',
  ],
  '035_d_mc': [
    '(A) lõik: kutsekoolist on „saanud varuplaan, koht neile, kellel „ei läinud hästi””.',
    '(B) lõik: „Numbrid näitavad, et valik on tõesti ühekülgne.”',
    '(C) lõik: „kutsekoolis saab samal ajal omandada nii ameti kui ka keskhariduse”.',
    '(D) lõik: „võib ta õppimisest hoopis loobuda”.',
    '(G) lõik: valik ei tohiks sõltuda „naabrite arvamusest”; teisi soovitusi annab lõik F.',
    '(G) lõik: „valik peaks sõltuma noore huvidest ja võimetest, mitte vanemate hirmust”.',
  ],
  '035_d_para': [
    '(A): kutsekoolist on saanud „varuplaan”.',
    '(B): gümnaasiumi läks 82 % tüdrukutest ja 61 % poistest.',
    '(C): vanemad „mäletavad aega, mil kutsekool tähendas tõesti kitsast teed”.',
    '(D): 18 % ei olnud viie aastaga keskharidust omandanud.',
    '(E): „Seal õpib ka palju täiskasvanuid.”',
    '(F): nõustamine „aitab noorel oma huve sõnadesse panna”.',
    '(G): „Ma ei väida, et kutsekool sobib kõigile.”',
    '(D): „otsuse võib kolm aastat edasi lükata”.',
  ],
  '035_d_cloze': [
    'seoses millega → kaasaütlev: õppimisega.',
    'rahul millega: olen rahul (omadussõna).',
    'osa võtma millest → seestütlev: tundidest.',
    'Kolleegi sõnul + kaudne kõneviis: olevat.',
    'Kui-lauses tingiv: oleks (pealauses jätkaksin).',
    'valmistuma milleks → saav: eksamiks.',
    'Lause alus nimetavas: üleminek (maksab).',
    '-mine + saav (milleks?): taotlemiseks.',
    'Kaudne küsimus tavalise tegusõnaga: millest sõltub.',
    'ootama tahab osastavat: vastust.',
  ],
  '035_d_bank': [
    'Õppimine „läbi” → mis juhtus: ladu suleti.',
    'Karjäärinõustaja juurde → mida seal mõistis.',
    'Küsimus vaba aja kohta → vastus: parandan jalgrattaid.',
    'Kursusele jõudmine → esimene päev noorte keskel.',
    'Piinlik → aga noored küsisid nõu.',
    'Täna töökojas → kui ma oleksin hirmu kuulanud … Üle jääb lause „kooli ma enam ei lähe”, mis ei sobi loo mõttega.',
  ],
  '035_p_fix': [
    'kandideerima kuhu → sisseütlev: kutsekooli.',
    'Õpetaja sõnul + kaudne kõneviis olevat (või tavaline on); olema on tegevusnimi.',
    'Kui-lause tingivas → pealauses ka tingiv: õpiksin.',
    'teatama millest → seestütlev: kasutamisest.',
    'mures mille pärast → hinnete pärast.',
    'valmistuma milleks → saav: eksamiks.',
  ],
  '035_p_trans': [
    'Väidetakse, et … → kaudne kõneviis: aitavat.',
    'Kui mul oleks diplom, saaksin … — tingiv mõlemas osas.',
    'Ametlik -mine-lause → tegusõnaga: saad esitada.',
    'huvituma millest → seestütlev: autodest.',
    'sõltuma millest → seestütlev: hinnetest ja huvidest.',
    '-ja-sõna: kes õpivad → õppijad.',
  ],
  '035_p_notes': [
    'Teade 1: „kella kümnest kaheni”.',
    'Teade 1: „Eelregistreerimist ei ole vaja.”',
    'Teade 2: kursus toimub „kolmapäeviti kell üksteist”.',
    'Teade 2: „registreeruda saab telefoni teel”.',
    'Teade 3: „Koolituskulud on deklaratsioonis juba eeltäidetud.”',
    'Teade 4: „valige enne oma keeleoskuse tase ja linn”.',
  ],
  '035_p_listen': [
    'Piret: „Paljud on töötanud ühes kohas kaua.”',
    'Piret: „nende oskused on vananenud”.',
    'Piret: „mis inimesele vabal ajal meeldib”.',
    'Piret: „Hobist saab sageli alguse uus amet.”',
    'Piret: „Hirm.”',
    'Piret: „kui ta teab, milleks ta õpib”.',
    'Piret: „Pool tundi iga päev on parem kui terve pühapäev.”',
    'Piret: „kuni kolmkümmend päeva aastas”.',
    'Piret: „Aega saab broneerida veebis või telefoni teel.”',
  ],
  '035_p_tf': [
    'Vale: kõige rohkem tuleb „neljakümne- kuni viiekümneaastaseid”.',
    'Õige: „Ma küsin alati, mis inimesele vabal ajal meeldib.”',
    'Õige: „Seejärel vaatame koos tööturu andmeid.”',
    'Vale: „täiskasvanu õpib hästi, kui ta teab, milleks ta õpib”.',
    'Vale: „Pool tundi iga päev on parem kui terve pühapäev.”',
    'Vale: „Töötajal on ka õigus õppepuhkusele.”',
    'Õige: „Kõigepealt tasub aga küsida tööandjalt.”',
    'Vale: „karjäärinõustamine on tasuta kõigile”.',
  ],
};

// a v4 block that left the sheet: hidden with its reason, its old explanation kept (v5 §4)
const V4_BLOCKS = Object.fromEntries(Object.values(V4).flatMap((l) => ['discover', 'practice', 'transfer'].flatMap((p) => l[p] || [])).map((b) => [b.id, b]));
const retire = (id, reason) => {
  const b = V4_BLOCKS[id];
  if (!b) throw new Error(`module07: v4 plokki ${id} ei ole`);
  return hide(OLD_WHY[id] ? why(b, OLD_WHY[id]) : b, reason);
};

export const LESSONS = withShapes({
  'b1b2-031': {
    title: 'Gümnaasium või kutsekool — kes otsustab?',
    phases: grammar('Kordamine: kandideerima kuhu, sõltuma millest, mures mille pärast · B2: rektsioon kõrvallausega — sõltub sellest, kas …; huvitub sellest, kuidas …; mures selle pärast, et …; olenevalt millest'),
    format: 'case',
    topic: 'family',
    canDo: 'Ma loen umbes 500-sõnalist artiklit koolivalikust pärast põhikooli ja järeldan autori hoiaku, annan lapsevanemale telefonis nõu ja lepin temaga kokku järgmise sammu ka siis, kui ta ütleb midagi ootamatut, ning kirjutan talle umbes 140-sõnalise kirja.',
    teacherPage: {
      goal: 'Холодная задача письменно, статья о выборе школы после 9 класса (≈ 500 слов), sõltub sellest, kas …, совет соседу со скрытой информацией; дома письмо 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; статья — абзацы 1–4 и вопросы 1–5; станция 3 — правило и мотивационное письмо, черновик 5 мин; совет по телефону без третьего возражения.',
      hook: '«Väide: viieteistkümneaastane on piisavalt vana, et ise oma kool valida.» Ученик за 5 минут пишет 5–7 предложений: согласен ли, причина, пример, что сказал бы несогласный. Это холодная задача модуля (письмо; модуль 6 мерил речь): не помогайте, не давайте фраз и начала, не исправляйте. Сохраните лист — в уроке 035 ученик пишет параллельную задачу в тех же условиях.',
      plan: [
        '0–5: станция 1 — холодная задача: 5 минут, 5–7 предложений без помощи; лист сохраните до 035',
        '5–25: станция 2 — 10 слов + 3 слова повторения: kogemus, loobuma, karjäärinõustaja (2 мин), схема «два пути» и картинка (3 мин), статья ≈ 500 слов (8 мин), 7 вопросов, из них 3 на вывод (7 мин)',
        '25–50: станция 3 — управление одной строкой, B2-шаг: see + падеж + придаточное (sellest, kas …; selle pärast, et …) (4 мин); уголок произношения: пауза перед придаточным (5 мин); мотивационное письмо с 10 пропусками без банка (6 мин); черновик письма соседу в классе (10 мин)',
        '50–70: станция 4 — совет соседу по телефону со скрытой информацией: 3 мин заметки + 6–8 мин, карточка поддержки по желанию; выход: 30 секунд — совет соседу (3 мин); самопроверка (2 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить письмо соседу (130–150 слов), голосовое 1 мин, Harjuta → moodul 7',
        'Kui aega jääb (75–90): день открытых дверей — ученик задаёт представителю школы 4 вопроса (практика, общежитие, дальнейшая учёба, поддержка эстонского) с управлением глаголов',
      ],
      sources: 'Статья «Kelle valik on kool pärast põhikooli?» — учебный текст KeeleSepp, без статистики. Общие факты: основная школа обязательна; õppimiskohustus — после основной школы учиться до совершеннолетия или до среднего / профессионального образования; в профшколе можно получить и профессию, и среднее образование, с ним можно поступать в вуз; карьерное консультирование Töötukassa бесплатно. Соседка и её ребёнок — учебная ситуация.',
      groups: 'Холодная задача — каждый сам. Статья — каждый сам, вопросы на вывод сравнивают в паре. Совет: пары «советчик — сосед», карточку соседа даёте вы; в 1:1 сосед — вы.',
      errors: [
        '«Otsus sõltub, kas …» → «Otsus sõltub sellest, kas …» (sõltuma millest: перед придаточным стоит see в том же падеже).',
        '«Ema on mures, et …» → «Ema on mures selle pärast, et …» (mures mille pärast → selle pärast, et).',
        '«Ta valmistub sellele, et …» → «… selleks, et …» (valmistuma milleks), но «keskendub sellele, et …» (keskenduma millele).',
        '«Kas ta läheb gümnaasiumi, see sõltub …» → «Kas ta läheb gümnaasiumi, sõltub …» (после придаточного глагол сразу, без лишнего see).',
      ],
      notes: [
        'Холодная задача — исходная точка модуля по письму. Отметьте: позиция в первом предложении, причина с примером, контраргумент, связки, 2–3 повторяющиеся ошибки. В 035 ученик пишет параллельную задачу (035_t_cold), вы сравниваете.',
        'Управление глаголов (B1) — повтор одной строкой. Цель B2 — длинная мысль после глагола: see в нужном падеже + придаточное (sõltub sellest, kas …; huvitub sellest, kuidas …). Это язык совета и письма в школу.',
        'Ученику без детей: ребёнок соседа, племянник или «ты сам в 15 лет». Тема перехода на эстонское обучение чувствительна: если всплывёт, только факты, без политики. Обратная связь, 2–3 цели: вопрос о желании самого подростка; see + придаточное; спокойный ответ на неожиданное.',
      ],
    },
    discover: [
      station(teach(tag(purpose(B.writing('031_d_cold', 'Külm algus: arvamus viie minutiga.', 'Väide: „Viieteistkümneaastane on piisavalt vana, et ise oma kool valida.” 5 minutit, 5–7 lauset: kas oled nõus, põhjus, näide ja vastaspoole mõte. Abi ei anta.', [5, 7], [], 0, 'g_use'), 'See on sinu algus: mooduli lõpus kirjutad samadel tingimustel uuest väitest ja näed, kui palju oled viie tunniga edasi jõudnud.'), { task: 'W14', level: 3 }),
      'Mooduli külm ülesanne (algtase), 5 minutit, kirjalikult (moodul 6 mõõtis rääkimist, moodul 7 mõõdab kirjutamist). Ära aita, ära anna fraase ega algust, ära paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu sidendit (seetõttu, samas …) ja 2–3 korduvat viga. Hoia leht alles: tunnis b1b2-035 kirjutab õppija paralleelse ülesande samades tingimustes (kontrolli kirjutamise 1. osa) ja te võrdlete. Üks-ühele: pärast kirjutamist küsi ainult „Miks?”.'), 1, 5),
      station(withReview(tag(B.vocab('031_d_vocab', 'Tunni sõnad.', ['põhikool — основная школа (1–9 кл.)', 'gümnaasium — гимназия (10–12 кл.)', 'kutsekool — профессиональное училище', 'keskharidus — среднее образование', 'õppimiskohustus — обязанность учиться', 'eriala — специальность', 'kandideerima — поступать, подавать документы', 'avatud uste päev — день открытых дверей', 'otsus — решение', 'vastutus — ответственность']), { topic: ['õppimiskohustus', 'keskharidus', 'kutsekool'] }), ['kogemus', 'loobuma', 'karjäärinõustaja']), 2, 20),
      purpose(B.diagram('031_d_scheme', 'compare', { title: 'Skeem: kaks teed pärast 9. klassi.', instruction: 'Vaata skeemi enne lugemist. Lugedes lisa kummalegi poolele üks mõte tekstist: kellele see tee sobib?', left: 'Gümnaasium (3 aastat)', right: 'Kutsekool (kutsekeskharidus)', leftItems: 'üldkeskharidus: palju aineid ja riigieksamid\nedasi tavaliselt ülikooli või kõrgkooli\namet tuleb hiljem eraldi õppida', rightItems: 'amet ja keskharidus korraga\npraktika päris ettevõttes\nhiljem võib ka kõrgkooli kandideerida' }, 'full', 'g_read'), 'Skeem aitab sul tekstist leida, mis kummagi tee juures loeb.'),
      why(teach(tag(purpose(B.reading('031_d_text', 'Loe artiklit.', 'Loe artiklit (umbes 8 minutit) ja vasta. Küsimustes 5–7 järelda ja näita lauset, millele vastus toetub.', 'Kelle valik on kool pärast põhikooli?', [
        'Igal kevadel istuvad tuhanded pered köögilaua taga sama küsimusega: kuhu minna pärast üheksandat klassi? Vanemad räägivad gümnaasiumist ja ülikoolist, noor ise ei tea veel, millest ta päriselt huvitub, ja vanaema arvab, et korralik inimene õpib ikka ametit. Tihti lõpeb vestlus tüliga, sest igaüks räägib oma kogemusest, mitte noore omast.',
        'Eestis on põhikool kohustuslik ja nüüd kehtib ka õppimiskohustus: põhikooli lõpetanud noor peab õppimist jätkama, kuni ta saab täisealiseks või omandab kesk- või kutsehariduse. Valida on peamiselt kahe tee vahel. Gümnaasium kestab kolm aastat ja annab üldkeskhariduse; sealt minnakse tavaliselt edasi ülikooli. Kutsekoolis saab samal ajal nii ameti kui ka keskhariduse, praktika toimub päris ettevõttes ja kutsekeskharidusega võib hiljem samuti kõrgkooli kandideerida. Seda viimast teavad paljud vanemad aga halvasti. Kutsekoolides on ka erialasid, kuhu tullakse õppima alles pärast gümnaasiumi, nii et üks tee ei sulge teist.',
        'Karjäärinõustajad kuulevad igal kevadel samu lauseid. „Kui gümnaasiumi ei saa, läheb kutsekooli.” „Kutsekool on neile, kellel hinded on nõrgad.” Nõustajate sõnul on selline mõtlemine ohtlik, sest see muudab ühe tee varuplaaniks. Noor, kes huvitub autodest, kokandusest või arvutivõrkudest, hakkab oma huvi häbenema ja valib gümnaasiumi ainult selleks, et vanemad oleksid rahul. Mõni neist jätab kooli pooleli juba esimesel aastal, sest tunnid ei puuduta midagi, millest ta hoolib.',
        'Teisalt ei ole ka kiire otsus alati hea. Viieteistkümneaastane võib arvata, et tahab kohe raha teenida, ega mõtle sellele, mis saab kümne aasta pärast. Mõni noor valib kutsekooli ainult sellepärast, et sinna läheb parim sõber, ja mõistab poole aasta pärast, et eriala ei huvita teda üldse. Gümnaasium annab aega mõelda ja jätab uksi lahti. Nii et küsimus ei ole selles, kumb kool on parem, vaid selles, kumb sobib just sellele noorele.',
        'Mida siis pere teha saab? Esiteks tasub käia vähemalt ühe gümnaasiumi ja ühe kutsekooli avatud uste päeval, kus noor saab eriala proovida ja õpilastega rääkida. Seal tasub küsida ka seda, kuidas kool aitab õpilast, kellel tekib raskusi. Teiseks võib broneerida aja karjäärinõustaja juurde: nõustamine on tasuta ja aitab noorel oma huvid sõnadesse panna. Kolmandaks peaksid vanemad oma hirmudest ausalt rääkima, kuid lõpliku otsuse jätma noorele. Õpetajate kogemus näitab, et noor, kes on ise otsustanud, ei loobu raskel hetkel nii kergesti.',
        'Arvestada tasub ka argiseid asju. Kui kool on teises linnas, tuleb otsustada, kas noor sõidab iga päev bussiga või elab õpilaskodus, ja kui palju see perele maksab. Mõni noor, keda kodus peeti laisaks, muutub õpilaskodus iseseisvaks ja hakkab ise oma aega planeerima. Teine tunneb end seal aga üksikuna ja igatseb koju. Seepärast tasub avatud uste päeval küsida ka seda, kuidas õpilaskodus elu käib ja kelle poole saab noor seal mure korral pöörduda. Hea kool ei ole ainult hea tunniplaan, vaid koht, kus noort märgatakse.',
        'Üks nõustaja ütles hiljuti raadios: „Minu töö ei ole öelda, kuhu laps peab minema. Minu töö on aidata tal küsida õigeid küsimusi.” Võib-olla on see parim nõu ka vanematele. Viieteistkümneselt tehtud valik ei ole valik kogu eluks: täiskasvanute gümnaasiumid ja kutsekoolid ootavad õppijaid igas vanuses. Kui otsus osutub valeks, saab kooli vahetada — see ei ole häbi, vaid kogemus. Kuid see on esimene suur otsus, mille noor teeb ise, ja just seetõttu on see oluline.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Miks lõpeb kodune vestlus koolivalikust autori sõnul tihti tüliga?', 'igaüks räägib oma kogemusest, mitte noore omast'],
        ['Mida tähendab õppimiskohustus?', 'põhikooli lõpetanu peab õppima, kuni saab täisealiseks või omandab kesk- või kutsehariduse'],
        ['Mida paljud vanemad kutsekoolist ei tea?', 'et kutsekeskharidusega võib hiljem kõrgkooli kandideerida'],
        ['Milliseid kolme sammu soovitab autor perele?', 'käia avatud uste päevadel, minna karjäärinõustaja juurde, rääkida hirmudest ausalt ja jätta otsus noorele'],
        ['Miks peavad nõustajad lauset „Kui gümnaasiumi ei saa, läheb kutsekooli” ohtlikuks? Järelda.', 'see teeb kutsekoolist varuplaani; noor hakkab oma huvi häbenema'],
        ['Mida vihjab autor, kui kirjutab, et küsimus ei ole selles, kumb kool on parem?', 'mõlemad teed on head; loeb see, mis sobib just sellele noorele'],
        ['Miks on autori arvates oluline, et noor otsustab ise? Milline on autori hoiak?', 'ise otsustanud noor ei loobu kergesti; autor usaldab noort ja tahab, et vanemad toetaksid, mitte ei otsustaks'],
      ]), 'Pärast lugemist tead, kuidas Eesti koolitee käib, ja oskad lapsevanemale öelda, millest valik sõltub.'), { task: 'R09', voice: 'expert' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi järgi: mis võiks olla noore esimene samm ja kes teda aitab? Pärast: õpilane lisab skeemi kummalegi poolele ühe mõtte tekstist. Küsimused 5–7 on järeldusküsimused: nõua lauset, millele vastus toetub. Tekst on õppetekst; kui keegi küsib arvude kohta, ütle, et artikkel räägib valikust, mitte statistikast.'), [
        '1. lõik: „igaüks räägib oma kogemusest, mitte noore omast”.',
        '2. lõik: noor „peab õppimist jätkama, kuni ta saab täisealiseks või omandab kesk- või kutsehariduse”.',
        '2. lõik: „kutsekeskharidusega võib hiljem samuti kõrgkooli kandideerida. Seda viimast teavad paljud vanemad aga halvasti.”',
        '5. lõik: avatud uste päev, karjäärinõustaja, hirmudest ausalt ja „lõpliku otsuse jätma noorele”.',
        'Järeldus 3. lõigust: lause „muudab ühe tee varuplaaniks” ja noor „hakkab oma huvi häbenema”.',
        'Järeldus 4. lõigust: „küsimus ei ole selles, kumb kool on parem, vaid selles, kumb sobib just sellele noorele”.',
        'Järeldus 5. ja 7. lõigust: ise otsustanud noor „ei loobu raskel hetkel nii kergesti”; nõustaja aitab „küsida õigeid küsimusi”.',
      ]),
      retire('031_d_hook', CUT_HOOK),
      retire('031_d_talk', CUT_TALK),
      retire('031_d_open', CUT_STATS),
      retire('031_d_read', CUT_STATS),
    ],
    practice: [
      station(teach(B.notice('031_p_notice', 'Märka: millest see sõltub?', [
        'Artiklist: noor ei tea veel, millest ta päriselt huvitub · ega mõtle sellele, mis saab kümne aasta pärast · küsimus ei ole selles, kumb kool on parem · valib gümnaasiumi ainult selleks, et vanemad oleksid rahul',
        'Kordamine (B1): tegusõna tahab kindlat käänet — kandideerima kuhu (**kooli**) · huvituma, sõltuma, loobuma millest (**hinnetest**) · keskenduma millele (õppimisele) · valmistuma milleks (**vestluseks**) · mures mille pärast · rahul millega.',
        'B2: kui käände järel tuleb terve mõte, seisab ees see samas käändes ja siis kõrvallause — sõltub **sellest, kas** … · huvitub **sellest, kuidas** … · keskendub **sellele, et** … · on mures **selle pärast, et** … · on rahul **sellega, et** … · küsimus on selles, kumb …',
        'B2: kõrvallause järel tuleb tegusõna kohe — Kas ta läheb gümnaasiumi, sõltub tema huvidest. · olenevalt / sõltuvalt millest: olenevalt erialast, sõltuvalt hinnetest.',
        'Vali sidesõna mõtte järgi: **et** — fakt või eesmärk · **kas** — jah või ei · mis, kuidas, kumb — küsimus lause sees.',
        'Vene keeles „зависит от того, будет ли …” on eesti keeles sõltub sellest, kas …: „того” on „see” õiges käändes (sellest, sellele, selle pärast).',
      ], 'full'), 'Kordamine ühe minutiga (kandideerima kuhu, huvituma millest). Siis B2 samm: kui pärast tegusõna tuleb terve mõte, ei kao kääne ära — see läheb sõnale „see”. Lase õpilasel leida artiklist kaks sellist lauset (ega mõtle sellele, mis …; küsimus ei ole selles, kumb …) ja öelda, mis käänet tegusõna nõuab. Rõhutatud on ainult vormid, mida õppija motivatsioonikirjas ise kirjutab.'), 3, 25),
      hide(why(purpose(B.gaps('031_p_forms', 'Rektsioon kõrvallausega.', 'Kirjuta lünka üks sõna: „see” õiges käändes, sidesõna (et, kas, kumb) või muu vorm. Sulgudes on vihje. Panka ei ole.', [
        'Minu otsus sõltub [sellest], kas saan kutsekoolis õpilaskodu koha. (sõltuma millest)',
        'Poeg huvitub juba ammu [sellest], kuidas arvutivõrgud töötavad. (huvituma millest)',
        'Ema on mures [selle] pärast, et kool on teises linnas. (mures mille pärast)',
        'Tütar keskendub praegu [sellele], et põhikooli eksamid hästi läheksid. (keskenduma millele)',
        'Noor valmistub [selleks], et avatud uste päeval eriala proovida. (valmistuma milleks)',
        'Küsimus ei ole selles, [kumb] kool on parem, vaid mis sobib noorele. (kahest üks)',
        'Nõustaja küsis, [kas] ta on kunagi praktikal käinud. (jah või ei)',
        'Isa loobus lõpuks [sellest], et poja eest ise otsustada. (loobuma millest)',
        '[Olenevalt|Sõltuvalt] erialast kestab praktika kaks kuni neli kuud. (oleneb erialast)',
        'Vanemad olid lõpuks rahul [sellega], et noor valis ise. (rahul millega)',
      ], '', 'full', 'g_notice'), 'Õige vorm teeb su nõu täpseks: kuuleb, millest otsus sõltub.'), [
        'sõltuma millest → seestütlev: sellest, kas …',
        'huvituma millest → seestütlev: sellest, kuidas …',
        'mures mille pärast → omastav + pärast: selle pärast, et …',
        'keskenduma millele → alaleütlev: sellele, et …',
        'valmistuma milleks → saav: selleks, et …',
        'Valik kahe vahel → kumb.',
        'Jah-ei küsimus lause sees → kas.',
        'loobuma millest → seestütlev: sellest, et …',
        'oleneb millest → olenevalt (või sõltuvalt) + seestütlev: erialast.',
        'rahul millega → kaasaütlev: sellega, et …',
      ]), CUT_V6_FORM),
      voiceCorner('031_p_voice', 'paus enne kõrvallauset.', 'Kuula õpetajat ja loe järele. Tee enne kas- või et-lauset väike paus; pealause hääl ei lange.', [
        'Minu otsus sõltub sellest, kas saan õpilaskodus koha.',
        'Ema on mures selle pärast, et kool on teises linnas.',
        'Kas ta läheb gümnaasiumi, sõltub tema huvidest.',
        'Ma ei tea veel, millest ma päriselt huvitun.',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — intonatsioon ja paus. Pikas lauses teeb eesti keel enne kõrvallauset (kas, et, millest) väikese pausi ja pealause lõpus hääl ei lange, sest mõte jätkub; vene keele harjumusega langeb hääl juba „sellest” juures ja kuulaja arvab, et lause on läbi. Loe iga rida ette, õppija loeb järele, siis üksi; paus on koma kohal. Sama rütm aitab jaamas 4 naabrile nõu anda.'),
      why(purpose(B.formtext('031_p_motiv', 'Motivatsioonikiri kutsekooli.', 'Noor kirjutab kutsekooli vastuvõtukomisjonile. Kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Kandideerin IT-süsteemide erialale', [
        'Lugupeetud vastuvõtukomisjon!',
        '',
        'Kandideerin teie [kooli] (kool; kuhu?) IT-süsteemide nooremspetsialisti erialale. Juba põhikooli algusest huvitun [sellest] (see; huvituma millest), kuidas arvutid ja võrgud töötavad, ja aitan sageli naabreid nende arvutite seadistamisel.',
        '',
        'Minu valik ei sõltu ainult [hinnetest] (hinded; sõltuma millest). Matemaatikas on mul hea hinne, eesti keeles keskmine, kuid ma tean, [et] (sidesõna; fakt) praktilises töös olen tugev. Avatud uste päeval sain proovida võrgukaablite ühendamist ja olin [sellega] (see; rahul millega) väga rahul.',
        '',
        'Vanemad olid alguses mures [selle] (see; mures mille pärast) pärast, et kool on teises linnas. Rääkisime koos karjäärinõustajaga ja nüüd sõltub kõik [sellest] (see), [kas] (sidesõna; jah või ei) saan õpilaskodus koha.',
        '',
        'Praegu keskendun [sellele] (see; keskenduma millele), et põhikooli eksamid hästi läheksid, ja valmistun [vestluseks] (vestlus; valmistuma milleks) teie koolis. Olen tänulik, kui leiate minu jaoks aega.',
        '',
        'Lugupidamisega\nüheksanda klassi õpilane',
      ]), 'Samamoodi kirjutad kodus naabrile: iga mõte on seotud õige käändega.'), [
        'kandideerima kuhu → sisseütlev: kooli.',
        'huvituma millest + kõrvallause → sellest, kuidas …',
        'sõltuma millest → seestütlev, mitmus: hinnetest.',
        'Fakt kõrvallauses → et.',
        'rahul millega → sellega.',
        'mures mille pärast → selle pärast, et …',
        'sõltuma millest → sellest, …',
        'Jah-ei küsimus → kas.',
        'keskenduma millele → sellele, et …',
        'valmistuma milleks → saav: vestluseks.',
      ]),
      purpose(draft('031_p_draft', 'kiri naabrile', 'Kirjuta kirja algus, vähemalt 5 lauset: mida soovitad, kummagi tee üks pluss ja millest valik sõltub.', 'grammatika (rektsioon kõrvallausega: sõltub sellest, kas …; mures selle pärast, et …; kõrvallause järel tegusõna kohe)', [], [5, 10]), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('031_p_register', 'Köögis või kirjas koolile?', 'Vasakul on lause, mille noor ütleb kodus. Paremas veerus on sama mõte motivatsioonikirjas. Kirjuta lünka puuduv sõna.', 'Kodus, Kirjas koolile', [
        'Mulle meeldivad arvutid, nokitsen nendega kogu aeg. | Juba aastaid [huvitun] sellest, kuidas arvutid töötavad.',
        'Mul on matemaatikas viis, eesti keeles kolm. | Minu [tugevaim/kõige tugevam] aine on matemaatika.',
        'Emme kardab, et ma ei saa üksi teises linnas hakkama. | Vanemad on [mures] selle pärast, et kool on teises linnas.',
        'Käisin seal lahtiste uste päeval, oli äge. | Avatud uste päeval sain eriala [proovida].',
        'Kõik oleneb sellest, kas ühikas on koht. | Minu otsus [sõltub] sellest, kas saan õpilaskodus koha.',
        'Praegu tuubin eksamiteks. | Praegu [valmistun] põhikooli eksamiteks.',
        'Tahan kohe pärast kooli tööle. | Pärast lõpetamist soovin asuda tööle oma [erialal].',
        'Kirjutage, millal ma tulla võin. | Olen tänulik, kui [leiate] minu jaoks aega.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama mõte kõlab kirjas, mida loeb vastuvõtukomisjon.'), [
        'Mulle meeldivad → huvituma millest: huvitun sellest, kuidas …',
        'Viis = parim hinne → ülivõrre: tugevaim (kõige tugevam).',
        'Kardab → mures mille pärast.',
        'Oli äge → konkreetne tegevus: sain eriala proovida.',
        'Oleneb → sõltub sellest, kas …',
        'Tuubin → valmistun milleks: eksamiteks.',
        'Tööle → oma erialal (kus?).',
        'Kirjutage → viisakas tingimus: olen tänulik, kui leiate …',
      ]), CUT_V6_REGISTER),
      retire('031_p_letter', CUT_OLDTASK),
    ],
    transfer: [
      hide(station(purpose(B.planning('031_t_plan', 'Nõu lapsevanemale: plaan (3 minutit).', 'Naaber helistab: tema 15-aastane laps peab kevadel otsustama, kuhu edasi õppida, ja kodus on tüli. Kirjuta märksõnad. Edukriteeriumid: 1) küsid enne nõu andmist, millest noor huvitub ja mida ta ise tahab; 2) nimetad mõlema tee ühe plussi ja parandad ühe vale arvamuse (näiteks „kutsekoolist ei saa ülikooli”); 3) lepite kokku ühe sammu sel nädalal.', ['Mida ma küsin kõigepealt (huvid, hinded, noore soov):', 'Gümnaasiumi pluss ja kutsekooli pluss:', 'Vale arvamus ja minu vastus:', 'Üks samm sel nädalal ja kes selle teeb:'], 1), 'Plaan aitab sul anda nõu, mis rahustab, mitte ei käsi.'), 4, 25, { final: 'advise' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('031_t_advice', 'Nõu telefonis (6–8 minutit).', 'Kuula naabri muret, küsi ja anna nõu. Reageeri, kui naaber ütleb midagi uut. Leppige kokku üks samm.',
        'Olukord: naabri laps lõpetab kevadel põhikooli; vanemad ja laps tahavad erinevat.\nSinu eesmärk: naaber teab mõlema tee plusse ja te lepite kokku ühe sammu.\nPiirang: otsus on pere oma — sina annad nõu, mitte käsku.',
        'Naabri kaart on õpetajal: tema hirmud ja üks uudis, mida sa veel ei tea.',
        ['Minu arvates sõltub see sellest, kas …', 'Kas te olete mõelnud sellele, et …?'], ['Aga ma kardan, et …', 'Kas kutsekoolist saab ka …?']), 'Tulemus: naaber teab, mida pere sel nädalal teeb, ja otsus jääb noorele.'), 'phone',
      ['Ma saan aru, et olete mures selle pärast, et …', 'Minu arvates sõltub see sellest, kas …', 'Kas te olete mõelnud sellele, et …?'],
      'Kui naaber toob uudise, paku kaks võimalust ja küsi, mida noor ise neist arvab; ütle, kes aitab otsustada (karjäärinõustaja).', { task: 'S11' }),
      'Õpetaja kaart: sina oled naaber. Takistused ükshaaval: 1) „Kutsekool on ju neile, kellel hinded on halvad!” 2) „Ta on alles viisteist, ta ei tea, mida tahab.” Varjatud info (ütle pärast teist takistust): „Ah jaa, ta ütles eile, et kui ta peab gümnaasiumi minema, siis ta ei lähe üldse kooli.” Õpilane peab uue asjaoluga arvestama: rahustama, meenutama õppimiskohustust ja soovitama rääkida noorega endaga (või koos nõustajaga), mitte tema eest otsustama. Õnnestunud, kui õpilane küsib vähemalt kaks küsimust noore huvide kohta, nimetab mõlema tee ühe plussi, parandab vale arvamuse (kutsekeskharidusega võib kõrgkooli kandideerida), kasutab vähemalt kolm rektsiooni kõrvallausega (sõltub sellest, kas …; mures selle pärast, et …) ja te lepite kokku ühe sammu. Enne kõnet teeb õppija 3 minutiga märkmed (mida küsin kõigepealt, kummagi tee pluss, vale arvamus ja vastus, üks samm); abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 20, { final: 'advise' }),
      exitTalk('031_t_say', 'Ütle 30 sekundiga naabrile: mida soovitad, millest valik sõltub ja mis on pere järgmine samm.', ['Mida sa soovitad?', 'Millest valik sõltub?', 'Mis on järgmine samm ja kes selle teeb?'], 'Kas nõu on selge, kas rektsioon kõrvallausega on õige (sõltub sellest, kas …) ja kas samm on konkreetne?', 'S11'),
      keepPlace(purpose(selfCheck('031_t_self', ['Lugesin artiklit koolivalikust ja järeldasin autori hoiaku.', 'Kasutasin rektsiooni kõrvallausega: sõltub sellest, kas …; mures selle pärast, et …', 'Andsin naabrile nõu, reageerisin uudisele ja leppisime kokku ühe sammu.'], 'Nõu antud', 'Ma oskan koolivaliku üle nõu anda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('031_t_reply', 'Kodus: kiri naabrile (umbes 140 sõna).', `Lõpeta tunni mustand: kiri, 130–150 sõna. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Pärast telefonikõnet palus naaber, et paneksid oma nõu kirja: ta tahab seda õhtul koos lapsega lugeda.',
        points: ['mõlema tee üks pluss ja üks miinus', 'millest valik sinu arvates sõltub', 'üks vale arvamus ja miks see ei pea paika', 'mida pere võiks sel nädalal teha'],
        words: [130, 150],
      }), 'Naaber loeb kirja koos lapsega; selge nõu aitab neil rahulikult otsustada.'), 6)), { task: 'W13', main: true, harno: 'W1' }),
      writingRubric('031_t_rubric', 'Hindamisjuhend: kiri naabrile (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma arvan, et gümnaasium on parem, sest sealt saab ülikooli. Kutsekool on ka hea. Ta huvitub autod ja see sõltub tema hinded. Ärge olge mures tema eest. Minge avatud uste päevale. Kõik on teie otsus.” Hinnang: ülesanne 2 (soovitus ja samm on olemas, kuid miinused puuduvad ja vale arvamust ei parandata), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 2 („hea” kordub; puuduvad eriala, praktika, keskharidus), grammatika 1 („huvitub autod” → autodest; „sõltub tema hinded” → tema hinnetest; „mures tema eest” → tema pärast; ühtegi kõrvallauset rektsiooniga ei ole). Kui õppija lisab miinused, parandab rektsioonid ja kirjutab lause „see sõltub sellest, kas …”, saab ta 9/12 (75 %).', true),
      retire('031_t_voice', CUT_SHORT),
      retire('031_t_cards', CUT_INPUT),
      retire('031_t_more', CUT_EXTRA),
      retire('031_t_exit', CUT_DRILL),
      retire('031_t_msg', CUT_OLDTASK),
      retire('031_t_home', CUT_HOME),
      retire('031_t_homework', CUT_HOME),
    ],
  },

  'b1b2-032': {
    title: 'Kas sa oled visuaalne õppija? Müüdid ja tõde õppimisest',
    phases: grammar('Kordamine: olevat, aitavat · B2: allikas ja kaugus — olevat näidanud, ei olevat leidnud; väidetakse, leiti; uurija rõhutab, et …; väidetavalt, kellegi väitel'),
    format: 'facts',
    topic: 'learning',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest õppimise müütidest ja järeldan uurija hoiaku, edastan teiste väiteid allika ja kaugusega, räägin pereliikmega, kuidas eksamiks tõhusalt õppida, ja lepin temaga kokku plaani ning kirjutan talle umbes 140-sõnalise nõuande.',
    teacherPage: {
      goal: 'Радио о мифах учёбы (2 голоса, 3,5 мин), источник и дистанция (olevat näidanud, väidetakse), объяснение родственнику со скрытой информацией; дома совет 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и вопросы 1–7; станция 3 — правило и сводка для рассылки, черновик 5 мин; объяснение без скрытой информации.',
      hook: '«Väide: igaüks on kas visuaalne või kuuldeõppija ja peaks õppima oma stiili järgi.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — как он последний раз к чему-то готовился. Не отвечайте и не исправляйте — ответ даст радио. Отметьте, что ученик делает чаще всего: перечитывает, подчёркивает или проверяет себя.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три отмеченных предложения из письма соседу (031) и одной строкой говорит, что изменилось; затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: võrdlema, loobuma, kogemus (2 мин), схема «как запоминается» и картинка (3 мин), радио дважды (8 мин), 10 вопросов, из них 3 на вывод (5 мин)',
        '23–47: станция 3 — -vat одной строкой, B2: прошедшее косвенное, безличное, источник (4 мин); черновик совета в классе сразу после правила (10 мин); сводка для рассылки с 10 пропусками без банка — проверка форм в связном тексте (5 мин); уголок произношения: ударение на первом слоге (5 мин)',
        '47–70: станция 4 — объяснение родственнику со скрытой информацией: 3 мин заметки + 6–8 мин, карточка поддержки по желанию; выход: 30 секунд — миф и результат исследования (3 мин); самопроверка (2 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить совет (130–150 слов) с тремя строками «Minu eesti keele võrgustik», голосовое 1 мин, Harjuta → moodul 7',
        'Kui aega jääb (75–90): игра «Разрушитель мифов» — вы говорите «слух», ученик за 30 секунд передаёт его с дистанцией и говорит, как его проверить',
      ],
      sources: 'Радио «Õppimise müüdid» — учебный текст KeeleSepp (ведущий Andres и исследовательница Pille вымышлены), без точных чисел. Основа — обзоры Pashler, McDaniel, Rohrer & Bjork (2008: нет доказательств пользы обучения «под стиль») и Dunlosky и др. (2013: самопроверка и распределённое повторение полезнее перечитывания и подчёркивания); роль сна в закреплении памяти — общепринятый вывод.',
      groups: 'Утверждение — каждый сам. Радио — каждый сам, вопросы на вывод сравнивают в паре. Объяснение: пары «советчик — родственник», карточку родственника даёте вы; в 1:1 родственник — вы.',
      errors: [
        '«Uuring olevat näitas» → «Uuring olevat näidanud» (прошедшее косвенное: olevat + -nud).',
        '«Tõendeid ei leidnud» без деятеля → «Tõendeid ei leitud» (безличное прошедшее: -ti / -di).',
        '«Uurija rõhutab, et kordamine aitavat» — возможно, но после глагола-источника обычно простая форма: «… et kordamine aitab».',
        '«Uurija sõnul kordamine aitab» → «Uurija sõnul aitab kordamine» (после источника глагол на втором месте).',
        '«Reklaami väitel olevat …», «Kolleegi sõnul ei jäävat …» → «Reklaami väitel on …» или «Test olevat …»: дистанцию показываем один раз — источник ИЛИ -vat (норма письменного языка, правило на листе 032_p_notice).',
      ],
      notes: [
        'Формат — анализ фактов: сначала мнение (утверждение), потом радио, потом объяснение близкому. Студенту — экзамен в вузе; пенсионеру — экзамен по языку; работающему посменно — 20 минут в автобусе вместо четырёх часов в воскресенье.',
        '-vat в настоящем (B1, модуль 5) — повтор одной строкой. Цель B2 — точность источника: кто сказал, когда и насколько это проверено. Шкала: факт с источником → «uurija sõnul» → «olevat» → «väidetavalt …, kuid tõendeid ei ole».',
        'Обратная связь, 2–3 цели: источник при каждом утверждении; форма olevat + -nud; план, который подходит жизни ученика. Во время объяснения не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('032_d_revise', 'b1b2-031', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kirjas naabrile märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kiri saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('032_d_talk', 'Väide: igaüks peaks õppima oma õpistiili järgi.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: kuidas sa viimati millekski valmistusid (eksam, juhiload, uus töö) ja mis aitas.', [
        'Väide: „Igaüks on kas visuaalne või kuuldeõppija ja peaks õppima oma stiili järgi.” Kas oled nõus? Miks?',
        'Kuidas sa viimati millekski valmistusid? Mis aitas ja mis mitte?',
      ], [60, 90]), 'Sinu kogemus on tunni esimene näide: pärast raadiot näed, kas sinu viis töötab.'), { task: 'S01', fluency: true }),
      'Üks-ühele: vasta ka ise. Ära paranda ega anna vastust — vastuse annab raadio. Pane kirja, mida õpilane teeb kõige sagedamini: loeb üle, joonib alla või küsib endalt; see tuleb jaamas 4 tagasi.')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('032_d_vocab', 'Tunni sõnad.', ['uuring — исследование', 'uurija — исследователь', 'müüt — миф', 'tõend — доказательство', 'väitma — утверждать', 'meenutama — вспоминать', 'kordamine — повторение', 'üle lugema — перечитывать', 'unustama — забывать', 'allikas — источник']), { topic: ['müüt', 'meenutama'] }), ['võrdlema', 'loobuma', 'kogemus'])), 2, 18),
      purpose(B.diagram('032_d_scheme', 'flow', { title: 'Skeem: kuidas õpitu meelde jääb?', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, millise sammu kohta uurija näite toob ja millise jätavad paljud vahele.', nodes: 'Õpi lühidalt (20–30 minutit) ja pane raamat kinni\nMeenuta ja kontrolli: mida ma just õppisin, mis jäi puudu?\nPaus ja uni: mälu kinnistab õpitu\nKorda mõne päeva pärast — jälle meenutades, mitte üle lugedes' }, 'full', 'g_read'), 'Skeem näitab, miks lühike kordamine annab rohkem kui pikk lugemine.'),
      why(teach(tag(purpose(B.examListen('032_d_radio', 'Kuulamine: raadiosaade „Õppimise müüdid”.', 'Raadiosaates räägib saatejuht haridusuurijaga õppimise müütidest. Loe enne küsimused läbi. Kuula saadet kaks korda ja vali igale küsimusele õige vastus.', 'choice', [
        'Andres: Tere! Saates „Õppimise müüdid” räägime täna sellest, mida me õppimise kohta usume, aga mida uuringud ei kinnita. Stuudios on haridusuurija Pille. Pille, alustame kõige tuntumast väitest: iga inimene olevat kas visuaalne või kuuldeõppija. Kas see on tõsi?',
        'Pille: Tere! Seda väidetakse tõesti väga sageli, isegi koolides. Eelistused on inimestel muidugi erinevad: üks vaatab meelsamini pilte, teine kuulab. Aga kui uurijad kontrollisid, kas õppija tulemus paraneb, kui õpetus sobib tema stiiliga, siis tõendeid selle kohta ei leitud. Mõne kursuse reklaamis lubatakse, et õpistiili test teeb õppimise kergeks. Mina soovitaksin selle raha säästa.',
        'Andres: Aga miks see müüt nii visa on?',
        'Pille: Sest see kõlab loogiliselt ja annab hea tunde: probleem ei ole minus, vaid vales meetodis.',
        'Andres: Aga kuidas siis õppida? Enamik meist loeb teksti mitu korda üle ja joonib tähtsad kohad ära.',
        'Pille: Just. Ja see on üks huvitavamaid tulemusi. Kui uurijad võrdlesid kümmet levinud õppimisviisi, oli ülelugemisest ja allajoonimisest kõige vähem kasu. Need tunduvad tõhusad, sest tekst muutub tuttavaks. Aga tuttav ei tähenda veel, et sa seda mäletad. Eksamil ei ole teksti sinu ees.',
        'Andres: Mis siis aitab?',
        'Pille: Kaks asja. Esiteks enda kontrollimine: pane raamat kinni ja proovi meenutada, mida sa just õppisid. Kirjuta küsimused kaartidele või tee endale väike test. Telefonis on selleks ka sõnakaarte, mis küsivad sõna uuesti just siis, kui sa hakkad seda unustama. Meenutamine on raskem kui lugemine, ja just see raskus jätab jälje. Teiseks kordamine vahedega. Kes õpib sama asja mitmel päeval väikeste osade kaupa, mäletab nädala pärast tunduvalt rohkem kui see, kes õpib kõik ühe õhtuga.',
        'Andres: Kas öösel enne eksamit õppimine siis ei tööta?',
        'Pille: Järgmisel hommikul võib see natuke aidata, aga nädala pärast on suur osa ununenud. Pealegi vajab mälu und: une ajal kinnistub see, mida päeval õppisid. Nii et pool tundi iga päev on parem kui neli tundi pühapäeval.',
        'Andres: Meile kirjutas kuulaja, kes on viiekümnene ja õpib eesti keelt. Ta arvab, et tema vanuses enam midagi meelde ei jää.',
        'Pille: Seda kuulen tihti, ja see on pigem hirm kui fakt. Täiskasvanu õpib teisiti kui laps, aga mitte halvemini. Tal on rohkem kogemusi, millega uut siduda. Väsimus ja ajapuudus segavad rohkem kui vanus. Kui ta kordab sõnu kümme minutit bussis, saab ta rohkem kui kahe tunniga laupäeval.',
        'Andres: Ja muusika õppimise ajal? Mõni ütleb, et see aitab keskenduda.',
        'Pille: Vaikne muusika ilma sõnadeta ei sega enamikku inimesi. Laulud sõnadega aga segavad lugemist, sest aju püüab sõnu kuulata. Kui tahad muusikat, vali selline, mida sa ei pea kuulama.',
        'Andres: Viimane küsimus: üks nõuanne kuulajatele?',
        'Pille: Ära küsi endalt, kas sa said aru. Küsi, kas sa oskad seda homme ilma raamatuta seletada. Kui ei oska, on see hea uudis: nüüd sa tead, mida korrata.',
        'Andres: Aitäh, Pille!',
      ], [
        ['Mida leidsid uurijad õpistiilide kohta?', 'tõendeid, et stiilile sobiv õpetus parandab tulemust, ei leitud', 'visuaalsed õppijad saavad paremaid tulemusi', 'igaüks peaks tegema õpistiili testi'],
        ['Mida soovitab Pille õpistiili testi kohta?', 'selle raha säästa', 'teha test enne iga kursust', 'küsida testi koolist tasuta'],
        ['Millised õppimisviisid andsid võrdluses kõige vähem kasu?', 'ülelugemine ja allajoonimine', 'enda kontrollimine ja väike test', 'kordamine vahedega'],
        ['Miks tunduvad ülelugemine ja allajoonimine tõhusad?', 'tekst muutub tuttavaks', 'need võtavad vähe aega', 'need on eksamil lubatud'],
        ['Mida soovitab Pille raamatuga teha?', 'panna raamat kinni ja meenutada', 'lugeda raamat kolm korda läbi', 'joonida tähtsad kohad värviga'],
        ['Mis juhtub Pille sõnul une ajal?', 'päeval õpitu kinnistub', 'aju unustab kõik ebaolulise', 'mälu puhkab ega tööta'],
        ['Mis segab Pille sõnul täiskasvanu õppimist rohkem kui vanus?', 'väsimus ja ajapuudus', 'halb mälu', 'liiga palju kogemusi'],
        ['Mida tahab Pille öelda lausega „Meenutamine on raskem kui lugemine, ja just see raskus jätab jälje”?', 'pingutus meenutamisel aitab paremini mäletada', 'õppimine peab alati raske olema', 'lugemine on täiesti kasutu'],
        ['Mida võib järeldada Pille vastusest viiekümnesele kuulajale?', 'vanus ei ole põhjus õppimisest loobuda', 'viiekümneselt tasub õppida ainult nädalavahetusel', 'täiskasvanu peab õppima nagu laps'],
        ['Miks on Pille arvates „hea uudis”, kui sa ei oska homme ilma raamatuta seletada? Milline on tema hoiak?', 'viga näitab, mida korrata — see on kasulik info', 'siis tuleb alustada täiesti algusest', 'ilma raamatuta ei saagi õppida'],
      ], 'g_read'), 'Kuuled, millised sinu harjumused aitavad ja millised raiskavad aega; kohe seletad seda ka teisele.'), { voice: 'interview', task: 'L02', harno: 'L3' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist küsi pildi järgi: miks on üks raamat lahti ja teine kinni? Õpilane loeb küsimused ja joonib alla võtmesõnad. Pärast: õpilane ütleb skeemi iga sammu kohta uurija näite. Küsimused 8–10 on järeldusküsimused (uurija hoiak): nõua põhjendust kuuldust. Saade on õppetekst, inimesed on välja mõeldud; uuringute nimed on õpetaja lehel.'), [
        'Pille: „tõendeid selle kohta ei leitud”.',
        'Pille: „Mina soovitaksin selle raha säästa.”',
        'Pille: „oli ülelugemisest ja allajoonimisest kõige vähem kasu”.',
        'Pille: „Need tunduvad tõhusad, sest tekst muutub tuttavaks.”',
        'Pille: „pane raamat kinni ja proovi meenutada”.',
        'Pille: „une ajal kinnistub see, mida päeval õppisid”.',
        'Pille: „Väsimus ja ajapuudus segavad rohkem kui vanus.”',
        'Järeldus: meenutamise „raskus jätab jälje” — pingutus aitab mäletada.',
        'Järeldus: „see on pigem hirm kui fakt”, täiskasvanu õpib „mitte halvemini”.',
        'Järeldus: „nüüd sa tead, mida korrata” — uurija peab viga kasulikuks infoks.',
      ]),
      retire('032_d_hook', CUT_HOOK),
      retire('032_d_know', CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('032_p_notice', 'Märka: kes seda ütleb ja kui kindel see on?', [
        'Saatest: iga inimene **olevat** kas visuaalne või kuuldeõppija · seda **väidetakse** sageli · tõendeid **ei leitud** · reklaamis lubatakse, et …',
        'Kordamine (B1): kaudne kõneviis olevikus — ma-tegevusnimi, -ma → **-vat**: aitama → aita**vat**, olema → ole**vat**; eitus **ei olevat**. Sina edastad, aga ei vastuta.',
        'B2: mineviku kaudne — **olevat** + **-nud**: Uuring **olevat näidanud**, et … · Teadlased **ei olevat leidnud** tõendeid. · umbisikuline: **väidetakse** (praegu), **ei leitud** (minevikus), **on tõestatud** (tulemus kehtib).',
        'B2: allikas tegusõnaga + et — uurija väidab / **rõhutas** / hoiatab, et … (et-lauses tavaline vorm) · allikas nimisõnaga: uuringu **järgi**, uurija **sõnul**, reklaami väitel + tavaline vorm, tegusõna teisel kohal: Uurija sõnul aitab … · kaugus ühe sõnaga: väidetavalt + tavaline vorm.',
        'Reegel: kaugust näitad ühe korra. Kui allikas on nimetatud (sõnul, järgi, väitel, väidab, et …) või lauses on väidetavalt, on tegusõna tavalises vormis. **-vat** kasutad siis, kui allikat lauses ei ole: Test **olevat** aidanud tuhandeid. („Reklaami väitel olevat …” kuuleb kõnes, aga kirjakeeles on see topelt.)',
        'Kindluse skaala: Kordamine aitab (**fakt** allikaga) → Uurija sõnul aitab … → Kordamine **aitavat** … (keegi ütles, sina ei kinnita) → Väidetavalt aitab …, kuid tõendeid ei ole.',
        'Vene keeles „по словам исследователя” = uurija sõnul, „якобы” = väidetavalt, „говорят, что …” = väidetakse, et …: eesti keeles on allikas sageli üks sõna (sõnul, järgi) ja tegusõna tuleb kohe pärast seda.',
      ], 'full'), 'Kordamine ühe minutiga (aitavat, olevat). Siis B2 samm: kui täpselt sa ütled, kust info tuleb ja kui kindel see on. Lase õpilasel leida saatest üks fakt ja üks väide ning öelda need kindluse skaalal. Rõhutatud on ainult vormid, mida õppija kokkuvõttes ise kirjutab; väidetavalt ja reklaami väitel harjutab ta mustandis ja Harjutas.'), 3, 24),
      hide(why(purpose(B.transformation('032_p_rumour', 'Kuulujutt või uurimistulemus?', 'Ütle iga lause edasi antud sõnadega. Kuulujutu puhul näita kaugust (-vat, väidetavalt), uurimistulemuse puhul nimeta allikas. Panka ei ole.', [
        ['Reklaam: „Õpistiili test on teinud tuhandete inimeste õppimise kergeks.”', 'Õpistiili test olevat …', 'Õpistiili test olevat teinud tuhandete inimeste õppimise kergeks.|Õpistiili test olevat tuhandete inimeste õppimise kergeks teinud.'],
        ['Uurijad kontrollisid seda väidet, aga tõendeid nad ei leidnud.', 'Väidet kontrolliti, kuid …', 'Väidet kontrolliti, kuid tõendeid ei leitud.|Väidet kontrolliti, kuid tõendeid selle kohta ei leitud.'],
        ['Naaber: „Muusika kuulamine õppimise ajal teeb targemaks.”', 'Väidetavalt …', 'Väidetavalt teeb muusika kuulamine õppimise ajal targemaks.|Väidetavalt teeb muusika kuulamine õppimise ajal inimese targemaks.|Väidetavalt teeb muusika kuulamine õppimise ajal meid targemaks.'],
        ['Kolleeg: „Vanemas eas ei jää enam midagi meelde.”', 'Kolleegi sõnul ei …', 'Kolleegi sõnul ei jää vanemas eas enam midagi meelde.|Kolleegi sõnul ei jää vanemas eas midagi enam meelde.'],
        ['Uurija: „Une ajal kinnistub see, mida päeval õpiti.”', 'Uurija rõhutab, et …', 'Uurija rõhutab, et une ajal kinnistub see, mida päeval õpiti.'],
        ['Ajakiri: „Teadlased on tõestanud, et inimene kasutab ainult kümme protsenti ajust.”', 'Teadlased olevat …', 'Teadlased olevat tõestanud, et inimene kasutab ainult kümme protsenti ajust.|Teadlased olevat tõestanud, et inimene kasutab ajust ainult kümme protsenti.'],
        ['Uuring näitas: kes kordab vahedega, mäletab rohkem.', 'Uuringu järgi …', 'Uuringu järgi mäletab rohkem see, kes kordab vahedega.|Uuringu järgi mäletab see, kes kordab vahedega, rohkem.'],
        ['Vanaema: „Öösel õpitu on hommikul kindlalt peas.”', 'Öösel õpitu olevat …', 'Öösel õpitu olevat hommikul kindlalt peas.|Öösel õpitu olevat hommikuks kindlalt peas.'],
        ['Uurijad hoiatasid: ülelugemine annab vale tunde, et kõik on selge.', 'Uurijad hoiatasid, et …', 'Uurijad hoiatasid, et ülelugemine annab vale tunde, et kõik on selge.'],
        ['Sõbranna: „Õpetaja ütles, et eksam lükati edasi.”', 'Eksam olevat …', 'Eksam olevat edasi lükatud.'],
      ], 'full', 'g_notice'), 'Kui edastad väidet, näeb kuulaja kohe, kas see on fakt või kuulujutt.'), [
        'Reklaam = väide, mida sa ei kinnita, ja allikat lauses ei ole → mineviku kaudne: olevat teinud.',
        'Tegija pole oluline → umbisikuline minevik: ei leitud.',
        'Kuulujutt → väidetavalt + tavaline tegusõna teisel kohal: teeb.',
        'Allikas on nimetatud („kolleegi sõnul”) → tavaline vorm, tegusõna teisel kohal: ei jää.',
        'Viitav tegusõna + et → et-lauses tavaline vorm: kinnistub.',
        'Ajakiri väidab, sina ei kinnita, allikat lauses ei ole → olevat tõestanud.',
        'Uurimistulemus → uuringu järgi + tegusõna teisel kohal: mäletab.',
        'Vanaema arvamus, allikat lauses ei ole → olevat (sina ei kinnita).',
        'Viitav tegusõna minevikus: hoiatasid, et …',
        'Kuuldud uudis → mineviku kaudne umbisikulises: olevat edasi lükatud.',
      ]), CUT_V6_FORM),
      purpose(draft('032_p_draft', 'nõuanne pereliikmele', 'Kirjuta nõuande algus, vähemalt 5 lauset: mis tema õppimises ei tööta ja üks uurimistulemus koos allikaga.', 'sõnavara ja grammatika (allikas ja kaugus: uurija sõnul …, olevat näidanud, väidetavalt, ei leitud)', [], [5, 10]), 'Nõuande algus on valmis ja õpetaja märgib kolm lauset.'),
      why(purpose(B.formtext('032_p_summary', 'Kokkuvõte uudiskirja: mida raadio ütles.', 'Kursusekaaslane kirjutab kursuse uudiskirja jaoks saate kokkuvõtte. Kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Mida me õppimise kohta valesti usume?', [
        'Eelmisel nädalal rääkis raadios haridusuurija õppimise müütidest. Tema [sõnul] (allikas nimisõnaga) ei ole õpistiilidel nii suurt tähtsust, kui sageli [väidetakse] (väitma; umbisikuline, praegu). Seda kontrolliti mitmes uuringus, kuid tõendeid [ei leitud] (leidma; umbisikuline, minevik, eitus).',
        '',
        'Paljud kursused lubavad, et õpistiili test teeb õppimise kergeks. Test [olevat] (olema; kaudne) aidanud juba tuhandeid inimesi, kuid uurija soovitab selle raha säästa.',
        '',
        'Uurija [rõhutas] (rõhutama; minevik), et ülelugemine ja allajoonimine annavad vale tunde: tekst tundub tuttav, aga see ei tähenda, et me seda mäletame. Palju rohkem aitavad enda [kontrollimine] (kontrollima; tegevus asjana) ja kordamine vahedega. Uuringute [järgi] (allikas) mäletab see, kes õpib mitmel päeval väikeste osade kaupa, nädala pärast tunduvalt rohkem.',
        '',
        'On [tõestatud] (tõestama; tulemus kehtib), et une ajal kinnistub päeval õpitu. Muusika [aitavat] (aitama; kaudne, sina ei kinnita) keskenduda, kuid uurija sõnul sobib ainult vaikne muusika ilma sõnadeta.',
        '',
        'Kuulaja küsis, kas viiekümneselt enam midagi meelde ei jää. Uurija vastas, et see on pigem hirm kui [fakt] (mitte kuulujutt).',
      ]), 'Samamoodi kirjutad kodus nõuande: iga väite juures on näha, kust see tuleb.'), [
        'Allikas nimisõnaga: tema sõnul.',
        'Umbisikuline olevik: väidetakse.',
        'Umbisikuline minevik, eitus: ei leitud.',
        'Reklaam väidab, sina ei kinnita, allikat lauses ei ole → olevat aidanud.',
        'Viitav tegusõna minevikus: rõhutas, et …',
        'Tegevus asjana: kontrollima → kontrollimine.',
        'Allikas: uuringute järgi.',
        'Tulemus kehtib → on tõestatud.',
        'Väide, mida sa ei kinnita, allikat lauses ei ole → aitavat.',
        'Vastand kuulujutule → fakt.',
      ]),
      voiceCorner('032_p_voice', 'rõhk esimesel silbil.', 'Kuula õpetajat ja loe järele. Rõhk jääb esimesele silbile ka pikas sõnas: väidetavalt, uurija, kordamine.', [
        'Uurija sõnul aitab kordamine vahedega rohkem kui ülelugemine.',
        'Väidetavalt teeb muusika targemaks, kuid tõendeid selle kohta ei ole.',
        'Test olevat aidanud tuhandeid inimesi.',
        'Seda väidetakse sageli, kuid uuringud seda ei kinnita.',
      ], 'rõhk', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — rõhk. Eesti sõnas on rõhk esimesel silbil ka siis, kui sõna on pikk; vene keele harjumusega liigub rõhk keskele („väideTAvalt”, „korDAmine”, „oleVAT”) ja kuulaja ei tunne sõna ära. Loe iga rida ette, õppija loeb järele, siis üksi; plaksutage esimesel silbil. Sama rütm aitab jaamas 4 pereliikmele seletada.'),
      hide(why(purpose(tag(B.table('032_p_register', 'Vestlusgrupis või uudiskirjas?', 'Vasakul on lause sõprade vestlusgrupist. Paremas veerus on sama mõte uudiskirjas, kus allikas ja kindlus on näha. Kirjuta lünka puuduv sõna.', 'Vestlusgrupis, Uudiskirjas', [
        'Kuulsin, et kohv teeb targaks 😄 | Kohv [väidetavalt] parandab mõtlemist, kuid tõendeid selle kohta ei ole.',
        'Teadlased ütlesid, et õpistiilid on jama. | Uurijate [sõnul] ei ole õpistiilidel tõendatud mõju.',
        'Mingi tüüp raadios ütles, et ülelugemine ei aita. | Haridusuurija [rõhutas], et ülelugemisest on vähe kasu.',
        'Kõik teavad, et öösel õppida on kõige parem. | Sageli [väidetakse], et öösel õppimine aitab, kuid uuringud seda ei kinnita.',
        'Testisin ise, töötab! | Minu [kogemus] näitab, et meenutamine aitab.',
        'Uuringus tuli välja, et vahedega on parem. | Uuringust [selgus], et vahedega kordamine annab parema tulemuse.',
        'Vanaema ütleb, et vanas eas ei jää midagi meelde. | Paljud vanemad inimesed [kardavad], et midagi ei jää meelde, kuid see on pigem hirm kui fakt.',
        'Reklaam lubas, et test teeb õppimise lihtsaks. | Reklaami [väitel] on test aidanud tuhandeid inimesi, kuid tõendeid selle kohta ei ole.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas kuulujutt muutub lauseks, mida lugeja saab usaldada.'), [
        'Kuulsin → kaugus ühe sõnaga: väidetavalt.',
        'Teadlased ütlesid → allikas nimisõnaga: uurijate sõnul.',
        'Mingi tüüp ütles → täpne allikas + viitav tegusõna: haridusuurija rõhutas.',
        'Kõik teavad → umbisikuline: väidetakse.',
        'Testisin ise → minu kogemus näitab.',
        'Tuli välja → uuringust selgus.',
        'Vanaema ütleb → üldistus ja hinnang: kardavad …, kuid see on hirm.',
        'Reklaam lubas → allikas nimisõnaga: reklaami väitel + tavaline vorm (on aidanud).',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('032_t_plan', 'Nõu pereliikmele: plaan (3 minutit).', 'Pereliige või sõber valmistub kolme nädala pärast eksamiks (keeleeksam, juhilubade teooria, kutseeksam — vali ise). Ta loeb õpikut kolmandat korda, joonib alla ja õpib pühapäeviti neli tundi järjest. Kirjuta märksõnad. Edukriteeriumid: 1) nimetad kaks viisi, mis uuringute järgi töötavad, ja ühe müüdi koos allikaga (uurija sõnul …); 2) edastad tema kuulujutu kaugusega (… olevat …, väidetavalt …); 3) teete koos iga päeva plaani.', ['Mida ta praegu teeb ja miks see ei tööta:', 'Kaks viisi, mis töötavad, ja allikas:', 'Tema kuulujutt ja kuidas ma selle edasi ütlen:', 'Iga päeva plaan (mitu minutit, kuidas ta end kontrollib):'], 1), 'Plaan aitab sul anda nõu, mis põhineb uuringutel, mitte kuulujuttudel.'), 4, 25, { final: 'explain' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('032_t_explain', 'Seleta ja tee plaan (6–8 minutit).', 'Seleta pereliikmele, mis tema õppimises ei tööta ja miks. Tehke koos kolme nädala plaan. Reageeri uuele asjaolule.',
        'Olukord: pereliige valmistub eksamiks nii, nagu plaanis kirjas.\nSinu eesmärk: ta teab, millest loobuda ja mida teha, ning teil on kokku lepitud iga päeva plaan.\nPiirang: ta usaldab rohkem uuringuid kui arvamusi — ütle, kust info pärineb.',
        'Pereliikme kaart on õpetajal: tema harjumused, kaks kahtlust ja üks asjaolu, mida sa ei tea.',
        ['Uurija sõnul …', 'Väidetakse küll, et …, kuid …'], ['Aga sõbranna ütles, et …', 'Mul ei ole aega …']), 'Tulemus: sinu pereliikme plaan, mis sobib tema eluga ja põhineb uuringutel.'), 'mediation',
      ['Uurija sõnul aitab rohkem …', 'Väidetakse küll, et …, kuid tõendeid selle kohta ei leitud.', 'Ma soovitaksin sul iga päev …'],
      'Kui pereliige toob uue asjaolu, muuda plaani ja seleta ühe lausega, miks uus plaan töötab paremini kui vana.', { task: 'S13' }),
      'Õpetaja kaart: sina oled pereliige. Takistused ükshaaval: 1) „Aga kui ma loen üle, tunnen, et kõik on selge!” 2) „Sõbranna ütles, et ma olevat kuuldeõppija — ma peaksin ainult kuulama.” Varjatud info (ütle pärast teist takistust): „Ah jaa, ma töötan vahetustega: kolmel päeval nädalas on mul vaba aega ainult bussis, kokku pool tundi.” Õpilane peab plaani muutma: lühikesed kordamised telefonis või kaartidega bussis, meenutamine, mitte lugemine. Õnnestunud, kui õpilane nimetab vähemalt kaks tõhusat ja ühe vähe kasuliku viisi, nimetab vähemalt korra allika (uurija sõnul, uuringu järgi), edastab kuulujutu kaugusega (olevat, väidetavalt) ja te panete kokku iga päeva plaani, mis sobib vahetustööga. Enne vestlust märgib õppija 3 minutiga, mida pereliige praegu teeb, kaks viisi, mis töötavad (allikaga), ja tema kuulujutu; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 23, { final: 'explain' }),
      exitTalk('032_t_say', 'Ütle 30 sekundiga pereliikmele üks müüt ja üks uurimistulemus: kust info pärineb ja mida ta homme teeb.', ['Mis on müüt ja kust see pärineb?', 'Mida ütleb uurija?', 'Mida ta homme teisiti teeb?'], 'Kas allikas on nimetatud (uurija sõnul, uuringu järgi), kas kaugus on õige (olevat, väidetavalt) ja kas nõu on konkreetne?', 'S13'),
      keepPlace(purpose(selfCheck('032_t_self', ['Sain saatest aru ja järeldasin uurija hoiaku.', 'Edastasin väite allika ja kaugusega: uurija sõnul …, olevat näidanud, väidetavalt.', 'Seletasin pereliikmele, kuidas õppida, ja muutsin plaani, kui ta ütles midagi uut.'], 'Plaan valmis', 'Ma oskan müüti tõest eristada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.examWriting('032_t_advice', 'Kodus: nõuanne pereliikmele (umbes 140 sõna).', `Lõpeta tunni mustand: nõuanne, 130–150 sõna. Lõppu kolm rida „Minu eesti keele võrgustik”. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Pereliige palus, et saadaksid tunnis tehtud plaani kirjalikult: ta tahab seda telefonis hoida ja kolm nädalat järgida.',
        points: ['mis tema praeguses õppimises ei tööta ja miks', 'kaks viisi, mis uuringute järgi aitavad (allikaga)', 'üks kuulujutt ja miks sa seda ei usu', 'iga päeva plaan ja kuidas ta oma arengut kontrollib'],
        words: [130, 150],
      }), 'Pereliige hoiab sinu nõuannet telefonis ja õpib kolm nädalat teisiti; kolm rida „Minu eesti keele võrgustik” näitavad, mida sa ise sel kuul eesti keeles kuulasid või lugesid (saade, taskuhääling, video) ja mida sellest õppisid.')), 6)), { task: 'W13', main: true, level: 4 }),
      writingRubric('032_t_rubric', 'Hindamisjuhend: nõuanne (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma kuulsin raadios, et lugeda üle on halb. Sa peab panna raamat kinni ja meenuta. Teadlane sõnul kordamine on hea. Sõbranna ütles, et sa olevad kuuldeõppija, aga see ei ole tõsi. Õpi iga päev. Edu!” Hinnang: ülesanne 2 (plaan ja kuulujutt on olemas, kuid põhjus ja enda kontrollimise viis puuduvad), ülesehitus 2 (laused on järjekorras, kuid lõike ega sidendeid peaaegu ei ole), sõnavara 2 („hea” ja „halb” korduvad; puuduvad meenutama, kordamine vahedega, tõend), grammatika 1 („sa peab panna” → sa pead panema; „teadlane sõnul” → teadlase sõnul ja tegusõna teisel kohal: teadlase sõnul on kordamine …; „olevad” → olevat). Kui õppija lisab põhjuse ja kontrollimise viisi ning parandab vormid, saab ta 9/12 (75 %).', true),
      retire('032_t_chat', CUT_SHORT),
      retire('032_t_more', CUT_EXTRA),
      retire('032_t_exit', CUT_DRILL),
      retire('032_t_guide', CUT_OLDTASK),
      retire('032_t_home', CUT_HOME),
      retire('032_t_homework', CUT_HOME),
    ],
  },

  'b1b2-033': {
    title: 'Uus amet 45-aastaselt — julge samm või hilja?',
    phases: grammar('Kordamine: kui mul oleks …, oleksin pidanud … · B2: segatud tingimus (kui ma oleksin siis õppinud, töötaksin praegu …), ilma et + tingiv, justkui + tingiv, oleks tasunud + da'),
    format: 'debate',
    topic: 'work',
    canDo: 'Ma loen umbes 450-sõnalist artiklit inimestest, kes vahetasid täiskasvanuna ametit, ja järeldan autori hoiaku, arutlen märksõnakaartidega ja kaitsen oma seisukohta ka siis, kui partner toob uue asjaolu, ning kirjutan umbes 180-sõnalise arutluse.',
    teacherPage: {
      goal: 'Статья о смене профессии взрослым (≈ 450 слов), смешанное условие, ilma et, justkui; дискуссия по карточкам со скрытой информацией; дома рассуждение 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); статья — абзацы 1–4 и вопросы 1–5; станция 3 — правило и письмо бывшей коллеге, черновик 5 мин; дискуссия — по одному аргументу с примером.',
      hook: '«Väide: pärast neljakümnendat on liiga hilja uut ametit õppida.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — о знакомом, который сменил профессию взрослым. Не исправляйте; отметьте, говорит ли он «kui ta oleks …» — это тема урока.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три отмеченных предложения из совета родственнику (032) и одной строкой говорит, что изменилось; затем утверждение (hook) устно',
        '5–25: станция 2 — 10 слов + 3 слова повторения: seisukoht, argument, kaotama (2 мин), формула «реальное → воображаемое» и картинка (3 мин), статья (8 мин), 7 вопросов, из них 3 на вывод (7 мин)',
        '25–50: станция 3 — условное одной строкой, B2: смешанное условие, ilma et, justkui (4 мин); письмо бывшей коллеге с 8 пропусками без банка (6 мин); уголок произношения: õ, ä, ö, ü (5 мин); черновик рассуждения в классе (10 мин)',
        '50–70: станция 4 — дискуссия по карточкам до 4 минут со скрытой информацией: 3 мин план аргументов, карточка поддержки по желанию; выход: 30 секунд — позиция с аргументом (3 мин); самопроверка (2 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить рассуждение (170–190 слов) для блога курса — однокурсник отвечает; голосовое 1 мин, Harjuta → moodul 7',
        'Kui aega jääb (75–90): ученик — карьерный консультант: 4 вопроса человеку, который сомневается, и два реальных шага',
      ],
      sources: 'Статья «Teine algus: kas neljakümneselt on hilja?» — учебный текст KeeleSepp (Aleksei, Kersti и консультант вымышлены), без статистики. Общие факты: карьерное консультирование Töötukassa бесплатно; многие курсы переобучения бесплатны (условия проверяет консультант); в профшколе учатся и взрослые.',
      groups: 'Утверждение — каждый сам. Статья — каждый сам, вопросы на вывод сравнивают в паре. Дискуссия: две стороны (карточки A и B); в 1:1 вы берёте сторону, которую ученик не выбрал.',
      errors: [
        '«Kui ma oleksin siis õppinud, ma töötaksin praegu …» → «… töötaksin ma praegu …» (после придаточного глагол сразу).',
        '«Kui ma oleks õppinud …» → «Kui ma oleksin õppinud …» (у «я» — oleksin).',
        '«Ilma et ma tegin plaani» → «ilma et oleksin plaani teinud» (после ilma et — условное наклонение).',
        '«Tundus, justkui kõik oli mõttetu» → «… justkui oleks kõik mõttetu» / «… justkui kõik oleks mõttetu» (justkui + условное).',
      ],
      notes: [
        'Формат — дискуссия по карточкам: на каждой карточке только 2–3 ключевых слова на аргумент, аргумент и пример ученик строит сам. Ученику без работы: пенсионеру — «Mida sa õpiksid nüüd?»; маме в декрете — «Mida sa õpiksid, kui laps läheb lasteaeda?»; студенту — «Kas sa vahetaksid eriala?».',
        'Условное в настоящем и прошлом (B1, модуль 3: oleks pidanud) — повтор одной строкой. Цель B2 — связать прошлое и настоящее (смешанное условие), описать «не сделав» (ilma et + условное) и «как будто» (justkui). Это язык рассуждения о выборе.',
        'Не обещайте ученику конкретных денег от Töötukassa: условия зависят от группы, это проверяет консультант. Обратная связь, 2–3 цели: аргумент + пример; одна фраза смешанного условия; ответ на новую информацию. Во время дискуссии не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(purpose(revision('033_d_revise', 'b1b2-032', 'Kirjuta ümber kolm lauset, mille õpetaja sinu nõuandes märkis. Ütle ühe reaga, mis muutus.'), 'Sinu nõuanne saab paremaks ja sa näed oma vigu.'), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('033_d_talk', 'Väide: pärast neljakümnendat on liiga hilja uut ametit õppida.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: keda sa tead, kes on täiskasvanuna midagi uut õppinud või ametit vahetanud, ja kuidas tal läks.', [
        'Väide: „Pärast neljakümnendat on liiga hilja uut ametit õppida.” Kas oled nõus? Miks?',
        'Keda sa tead, kes on täiskasvanuna ametit vahetanud? Kuidas tal läks?',
        'Mida sina õpiksid, kui saaksid täna otsast alustada?',
      ], [60, 90]), 'Sinu tuttava lugu annab arutelule esimese näite.'), { task: 'S14', fluency: true }),
      'Üks-ühele: vasta ka ise ühe looga. Ära paranda; lõpus ütle, kas õpilane kasutas tingivat kõneviisi („Kui ta oleks …”). Kui õpilane ei tööta: „Mis ametit sa tahtsid lapsena teha? Mida sa õpiksid nüüd?”')), CUT_V6_HOOK),
      station(withReview(tag(B.vocab('033_d_vocab', 'Tunni sõnad.', ['amet — профессия', 'ümberõpe — переобучение', 'täiendkoolitus — повышение квалификации', 'oskus — навык', 'kahetsema — сожалеть', 'julgus — смелость', 'risk — риск', 'sissetulek — доход', 'pooleli jätma — бросить (не закончив)', 'karjäärinõustaja — карьерный консультант']), { topic: ['ümberõpe', 'täiendkoolitus'] }), ['seisukoht', 'argument', 'kaotama']), 2, 20),
      purpose(B.diagram('033_d_scheme', 'formula', { title: 'Skeem: päris olukord ja mõeldud olukord.', instruction: 'Vaata valemit enne lugemist. Lugedes leia tekstist iga rea kohta üks lause.', nodes: 'Päris olukord | Tal ei ole diplomit; ta ei alustanud varem.\nMõeldud olukord praegu | Kui tal oleks diplom, saaks ta kontoris töötada.\nMõeldud minevik → tagajärg praegu | Kui ta oleks varem alustanud, töötaks ta praegu õena.\nIlma et / justkui | Ta alustas, ilma et oleks plaani teinud. Tundus, justkui oleks kõik mõttetu.', note: 'Tingiv olevikus: tüvi + -ks- (oleks, saaks) · minevikus: oleks + -nud (oleks alustanud) · kõrvallause järel tegusõna kohe' }, 'full', 'g_read'), 'Valem aitab sul rääkida sellest, mis oleks võinud olla, ja sellest, mis on praegu.'),
      why(teach(tag(purpose(B.reading('033_d_text', 'Loe artiklit.', 'Loe kahe inimese lugu (umbes 8 minutit) ja vasta. Küsimustes 5–7 järelda ja näita lauset, millele vastus toetub.', 'Teine algus: kas neljakümneselt on hilja?', [
        'Kui Aleksei kakskümmend aastat tagasi keevitajana tööle hakkas, ei mõelnud ta, et peab kunagi uuesti koolipinki istuma. Tehas oli kindel, palk korralik ja töö meeldis talle. Kaks korda valiti ta aasta parimaks töötajaks ja ta õpetas noori keevitajaid. Neljakümne kolme aastaselt jäi aga selg haigeks ja arst ütles otse: pensionini ta seda tööd ei jaksa. „Esimesed kuud olid kõige raskemad,” meenutab ta. „Mulle tundus, justkui oleks kogu mu senine elu olnud mõttetu.”',
        'Aleksei läks karjäärinõustaja juurde, kuigi ei uskunud, et sellest kasu on. Nõustaja küsis kõigepealt, mida ta vabal ajal teeb. Selgus, et Aleksei on aastaid parandanud naabrite arvuteid, ilma et oleks seda kunagi tööks pidanud. Täna õpib ta kutsekoolis IT-süsteemide erialal ja teeb praktikat väikeses firmas. Alguses oli raske istuda klassis koos noortega, kes oleksid võinud olla tema lapsed. „Kui ma oleksin kümme aastat varem alustanud, oleks olnud lihtsam,” ütleb ta. „Aga ma ei kahetse. Oleks ainult tasunud varem küsida.”',
        'Kersti lugu on teistsugune. Ta töötas viisteist aastat lasteaiaõpetajana ja otsustas neljakümne viie aastaselt õppida õeks. Tema otsuse taga ei olnud haigus, vaid soov teha midagi uut. Õppimine kestis kolm ja pool aastat, viimased kaks töö kõrvalt. Rahaliselt oli kõige raskem viimane aasta, kui ta töötas osalise koormusega ja pere elas peamiselt ühest palgast. „Ma kartsin, et olen noorte kõrval liiga aeglane,” räägib ta. „Tegelikult aitas mind elukogemus: ma oskan haige inimesega rahulikult rääkida, sest olin aastaid rahustanud nutvaid lapsi.” Nüüd töötab ta haigla lasteosakonnas.',
        'Kõigil ei lähe nii hästi. Karjäärinõustajad räägivad ka inimestest, kes alustasid õpinguid, kuid jätsid need pooleli, sest pere sissetulek vähenes või keegi jäi haigeks. Üks nõustaja ütleb: „Kõige suurem viga on alustada, ilma et oleks raha ja aja plaan läbi mõeldud. Julgusest üksi ei piisa.” Tema sõnul tasub enne otsust kuu aega proovida: käia lühikesel kursusel, olla töövari või rääkida inimestega, kes seda ametit juba teevad. Nii näeb inimene, ilma et peaks kohe töölt lahkuma, kas uus ala talle päriselt sobib.',
        'Kas neljakümneselt on siis hilja? Statistikat on kerge leida, kuid otsust see ei tee. Täiskasvanud õpivad Eestis rohkem kui varem ja paljudele on ümberõpe tasuta. Mõnes ametis loeb kogemus rohkem kui vanus, teises ootab tööandja ikkagi noori. Raskem küsimus on isiklik: kas pere toetab, kas sissetulek kannatab paar aastat väiksemat palka ja kas inimene on valmis olema uues kohas jälle algaja.',
        'Aleksei ja Kersti vastavad sellele küsimusele samamoodi, kuigi nende teed olid erinevad. Kumbki ei ütle, et uus algus oli lihtne. Kuid kumbki ei vahetaks oma praegust tööd tagasi. Mõlemad soovitavad rääkida enne otsust oma perega ausalt nii rahast kui ka ajast. „Kui ma oleksin jäänud ootama, et hirm kaob,” ütleb Kersti, „istuksin praegu ikka samas kohas ja mõtleksin, mis oleks olnud, kui …”',
        'Allikas: KeeleSepp õppetekst (inimesed on välja mõeldud).',
      ].join('\n\n'), [
        ['Miks pidi Aleksei oma ametist loobuma?', 'selg jäi haigeks; ta ei jaksaks seda tööd pensionini'],
        ['Mida küsis karjäärinõustaja Alekseilt kõigepealt ja mis selgus?', 'mida ta vabal ajal teeb; ta parandab aastaid naabrite arvuteid'],
        ['Mis oli Kersti otsuse põhjus?', 'soov teha midagi uut, mitte haigus'],
        ['Mida soovitab nõustaja teha enne otsust?', 'kuu aega proovida: lühike kursus, töövari, rääkida selle ameti inimestega'],
        ['Miks aitas Kerstit tema elukogemus? Mida autor sellega vihjab?', 'ta oskab haigega rahulikult rääkida, sest rahustas lapsi; vanast ametist saab oskusi uude kaasa võtta'],
        ['Miks kirjutab autor ka inimestest, kellel ei läinud hästi? Milline on autori hoiak?', 'ta ei taha ümberõpet ilustada; julgusele peab lisanduma raha ja aja plaan'],
        ['Mida tahab Kersti öelda viimase lausega? Mida võib sellest järeldada?', 'kui oleks hirmu kaotamist oodanud, poleks midagi muutunud; ta on rahul, et ei oodanud'],
      ]), 'Pärast lugemist on sul arutelu jaoks kaks päris lugu ja üks hoiatus.'), { task: 'R15', voice: 'expert' }),
      'Lugemine, 20 minutit koos sõnade, valemi ja pildiga. Enne lugemist küsi pildi järgi: mida saab vanast ametist uude kaasa võtta? Pärast: õpilane leiab tekstist valemi iga rea kohta lause Küsimused 5–7 on järeldusküsimused: nõua lauset, millele vastus toetub. Tekst on õppetekst, inimesed on välja mõeldud.'), [
        '1. lõik: „jäi aga selg haigeks … pensionini ta seda tööd ei jaksa”.',
        '2. lõik: nõustaja küsis, „mida ta vabal ajal teeb”; ta on „parandanud naabrite arvuteid”.',
        '3. lõik: „Tema otsuse taga ei olnud haigus, vaid soov teha midagi uut.”',
        '4. lõik: „tasub enne otsust kuu aega proovida”.',
        'Järeldus 3. lõigust: ta oskab haigega rääkida, „sest olin aastaid rahustanud nutvaid lapsi” — oskus tuli vanast ametist.',
        'Järeldus 4. lõigust: „Kõigil ei lähe nii hästi … Julgusest üksi ei piisa” — autor näitab ka riski.',
        'Järeldus 6. lõigust: „Kui ma oleksin jäänud ootama, et hirm kaob, … istuksin praegu ikka samas kohas.”',
      ]),
      retire('033_d_hook', CUT_HOOK),
      retire('033_d_podcast', CUT_INPUT),
    ],
    practice: [
      station(teach(B.notice('033_p_notice', 'Märka: mis oleks olnud, kui …?', [
        'Artiklist: Kui ma oleksin varem alustanud, oleks olnud lihtsam. · ilma et oleks seda tööks pidanud · justkui oleks kogu elu olnud mõttetu · Kui ma oleksin jäänud ootama, istuksin praegu …',
        'Kordamine (B1): Kui mul **oleks** aega, õpiksin ma õeks. · Kui ma **oleksin** varem küsinud, oleksin teadnud … · oleksin pidanud + ma-tegevusnimi: oleksin pidanud **minema** (tund 14).',
        'B2: segatud tingimus, minevik → olevik — Kui ma oleksin siis õppinud, töötaksin ma praegu õena. · Kui ma oleksin jäänud kassasse, **istuksin** seal praegu ikka. · nõu tagantjärele: oleks **tasunud** / oleks võinud + da (oleks tasunud varem küsida).',
        'B2: ilma et + tingiv — tegemata jäänud tegevus: Ta alustas, ilma et **oleks** plaani teinud. · justkui + tingiv — „как будто”: Tundus, justkui oleks kõik mõttetu. · Kõrvallause järel tegusõna kohe.',
        'Viisakas oletus ja mõeldud olukord tingivas: Kas ma **soovitaksin** seda? Ma ei **vahetaks** oma tööd enam tagasi.',
        'Vene keeles „если бы я тогда учился, я бы сейчас работал” — eesti keeles on kaks eri vormi: Kui ma oleksin õppinud (minevik), töötaksin ma praegu (olevik); „бы” ei ole eraldi sõna, see on tegusõna lõpus (-ksin, -ks).',
      ], 'full'), 'Kordamine ühe minutiga (kui mul oleks …, oleksin pidanud …). Siis B2 samm: minevik, mis mõjutab olevikku, ja „ilma et”. Lase õpilasel leida artiklist kolm lauset (ilma et oleks …, justkui oleks …, kui ma oleksin …, istuksin praegu …) ja öelda, mis aega iga osa näitab. Rõhutatud on ainult vormid, mida õppija kirjas kolleegile ise kirjutab.'), 3, 25),
      hide(why(purpose(B.transformation('033_p_ifs', 'Mis oleks olnud, kui …?', 'Kirjuta iga lause ümber antud sõnadega. Mõtle: kas mõeldud olukord on praegu või minevikus? Panka ei ole.', [
        ['Ta ei õppinud kümme aastat tagasi, seepärast ei tööta ta praegu õena.', 'Kui ta oleks …', 'Kui ta oleks kümme aastat tagasi õppinud, töötaks ta praegu õena.|Kui ta oleks õppinud kümme aastat tagasi, töötaks ta praegu õena.'],
        ['Selg jäi haigeks, seepärast ei ole ta enam keevitaja.', 'Kui selg ei oleks …', 'Kui selg ei oleks haigeks jäänud, oleks ta praegu ikka keevitaja.|Kui selg ei oleks haigeks jäänud, oleks ta ikka keevitaja.|Kui selg ei oleks haigeks jäänud, oleks ta veel keevitaja.'],
        ['Ta alustas õpinguid ja ei teinud enne rahaplaani.', 'ilma et', 'Ta alustas õpinguid, ilma et oleks enne rahaplaani teinud.|Ta alustas õpinguid, ilma et oleks rahaplaani teinud.|Ta alustas õpinguid, ilma et ta oleks enne rahaplaani teinud.'],
        ['Esimesel päeval tundus mulle, et ma ei tea midagi.', 'justkui', 'Esimesel päeval tundus mulle, justkui ma ei teaks midagi.|Esimesel päeval tundus mulle, justkui ei teaks ma midagi.'],
        ['Enne otsust oli mõistlik lühikest kursust proovida, aga ta ei teinud seda.', 'Oleks tasunud …', 'Oleks tasunud enne otsust lühikest kursust proovida.|Enne otsust oleks tasunud lühikest kursust proovida.'],
        ['Sa ei ole veel karjäärinõustajaga rääkinud. (Nõu tagantjärele.)', 'Sa oleksid võinud …', 'Sa oleksid võinud karjäärinõustajaga rääkida.|Sa oleksid võinud enne karjäärinõustajaga rääkida.'],
        ['Pere ei toetanud teda, seepärast jättis ta õpingud pooleli.', 'Kui pere oleks …', 'Kui pere oleks teda toetanud, ei oleks ta õpinguid pooleli jätnud.|Kui pere oleks teda toetanud, poleks ta õpinguid pooleli jätnud.'],
        ['Ma ootasin, et hirm kaob, ja istun ikka samas kohas.', 'Kui ma ei oleks …', 'Kui ma ei oleks oodanud, et hirm kaob, ei istuks ma praegu samas kohas.|Kui ma ei oleks oodanud, ei istuks ma praegu samas kohas.|Kui ma ei oleks oodanud, et hirm kaob, ei istuks ma ikka samas kohas.'],
      ], 'full', 'g_notice'), 'Oskad öelda, mis oleks võinud olla ja mis sellest praegu tuleneb — see on arutelu tuum.'), [
        'Segatud tingimus: minevik (oleks õppinud) → olevik (töötaks praegu).',
        'Eitus minevikus: ei oleks haigeks jäänud → olevik: oleks praegu ikka …',
        'Tegemata tegevus → ilma et + mineviku tingiv: oleks teinud.',
        '„Как будто” → justkui + tingiv: ei teaks.',
        'Nõu tagantjärele → oleks tasunud + da: proovida.',
        'Pehme kriitika → oleksid võinud + da: rääkida.',
        'Mineviku tingiv mõlemas osas: oleks toetanud → ei oleks jätnud.',
        'Segatud: ei oleks oodanud (minevik) → ei istuks praegu (olevik).',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('033_p_letter', 'Kiri endisele kolleegile: kaks aastat hiljem.', 'Inimene, kes vahetas 46-aastaselt ametit, kirjutab endisele kolleegile, kes kõhkleb. Kirjuta lünka tegusõna sobiv vorm. Sulgudes on vihje. Panka ei ole.', 'Kas ma soovitaksin?', [
        'Tere, Tiina! Küsisid, kas ma [soovitaksin] (soovitama; tingiv, mina) sul samuti uut ametit õppida.',
        '',
        'Kui ma [oleksin] (mõeldud minevik; mina) teadnud, kui raske esimene aasta on, siis võib-olla ma kõhkleksin veel praegugi.',
        '',
        'Õhtuti istusin raamatute taga, ilma et [oleksin] (ilma et + mõeldud minevik; mina) kordagi korralikult välja maganud. Mõnikord tundus, justkui [oleks] (justkui + tingiv; maailm) kogu maailm minust kiirem.',
        '',
        'Samas ei [vahetaks] (vahetama; tingiv) ma oma praegust tööd enam tagasi. Kui ma oleksin jäänud kassasse, [istuksin] (istuma; mina, praegu) seal ikka veel ja kurdaksin selja üle.',
        '',
        'Kaks asja oleksin siiski pidanud teisiti tegema. Esiteks oleksin pidanud varem nõustaja juurde [minema] (liikumine; pidama + ma-tegevusnimi). Teiseks oleks [tasunud] (tasuma) enne otsust kuu aega proovida, kas see töö mulle üldse sobib. Sulle soovitan alustada lühikesest kursusest.',
        '',
        'Kallistan\nsinu endine kolleeg',
      ]), 'Selline kiri on aus: näitab nii riski kui ka seda, miks proovida tasub.'), [
        'Viisakas oletus → tingiv: soovitaksin.',
        'Mineviku tingiv: oleksin teadnud.',
        'ilma et + mineviku tingiv: oleksin maganud.',
        'justkui + tingiv: oleks.',
        'Mõeldud olukord → tingiv: ei vahetaks.',
        'Segatud tingimus: oleksin jäänud (minevik) → istuksin (praegu).',
        'pidama + ma-tegevusnimi: minema.',
        'oleks tasunud + da: proovida.',
      ]),
      voiceCorner('033_p_voice', 'õ, ä, ö, ü.', 'Kuula õpetajat ja loe järele. Hoia täishäälikud selged: õena, ümberõpe, öösel, vähe.', [
        'Kui ma oleksin varem õppinud, töötaksin praegu õena.',
        'Ta alustas ümberõpet, ilma et oleks töölt lahkunud.',
        'Õhtuti õppisin ja öösel magasin vähe, aga ma ei kahetse.',
        'Täiskasvanu õpib hästi, kui ta teab, miks ta õpib.',
      ], 'vokaalid', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — õ, ä, ö, ü. Vene keele harjumusega kõlab õ nagu ы või о, ö nagu ё ja ü nagu ю: „õena” muutub „ыэна”-ks ja „ümberõpe” on raske ära tunda. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, milline täishäälik jäi ebaselgeks. Selged sõnad aitavad jaamas 4 arutelus.'),
      purpose(draft('033_p_draft', 'arutlus ajaveebi', 'Kirjuta arutluse algus, vähemalt 6 lauset: sinu seisukoht ja esimene argument koos näitega.', 'ülesehitus ja sidusus (teemalause, argument koos näitega, üks mõeldud mineviku lause: kui ta oleks …, oleks …)', [], [6, 20]), 'Arutluse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('033_p_register', 'Köögilaua jutt või arutelu?', 'Vasakul on lause köögilaua vestlusest. Paremas veerus on sama mõte arutelus või arutluses. Kirjuta lünka puuduv sõna.', 'Köögis, Arutelus', [
        'See on täiesti hull mõte! | Ma ei ole selle mõttega päris [nõus], sest …',
        'Kõik teavad, et vanad ei õpi enam midagi. | [Sageli] arvatakse, et täiskasvanu õpib halvemini, kuid see ei pea paika.',
        'Raha pole, unusta ära. | Teisalt [võib] pere sissetulek õpingute ajal väheneda.',
        'Oleks pidanud varem tegema, nüüd on hilja. | [Kui] ta oleks varem alustanud, oleks olnud lihtsam, kuid hilja ei ole see siiski.',
        'Ma ei tea, see oleneb. | See [sõltub] sellest, kas pere toetab ja kas raha jätkub.',
        'Kokkuvõttes — proovi ära! | [Kokkuvõttes] arvan, et proovida tasub, kui plaan on läbi mõeldud.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama mõte kõlab arutelus, kus sind kuulatakse.'), [
        'Hull mõte → viisakas vastuväide: ei ole päris nõus, sest …',
        'Kõik teavad → üldistus pehmelt: sageli arvatakse.',
        'Unusta ära → vastuargument: teisalt võib …',
        'Oleks pidanud → mineviku tingiv kui-lauses.',
        'Oleneb → see sõltub sellest, kas …',
        'Proovi ära → kokkuvõttes arvan, et …',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('033_t_plan', 'Arutelu: argumentide plaan (3 minutit).', 'Teema: kas 45-aastaselt tasub uut ametit õppida? Vali pool: poolt või vastu. Kirjuta märksõnad. Edukriteeriumid: 1) kaks argumenti, igaühel näide tekstist või oma elust; 2) vähemalt üks lause mineviku või segatud tingivas (kui ta oleks …, oleks …; ilma et oleks …); 3) vastad partneri argumendile ja jõuate lõpus ühise seisukohani või ütled selgelt, milles jäite eri meelt.', ['Minu pool ja esimene lause (30 sekundit):', 'Argument 1 ja näide:', 'Argument 2 ja näide:', 'Mida vastan, kui partner ütleb …:'], 1), 'Plaan aitab sul rääkida argumentidega, mitte ainult tundega.'), 4, 25, { final: 'decide' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('033_t_debate', 'Arutelu märksõnakaartidega (kuni 4 minutit).', 'Öelge kumbki 30 sekundiga oma arvamus. Siis arutage kaartide ja näidetega, reageerige uuele asjaolule ja jõudke kokkuleppele või nimetage lahkarvamus.',
        'Kaart A (poolt): märksõnad, ehita neist ise argument ja too näide. 1) elukogemus — rahulik, kliendid; 2) tasuta ümberõpe — nõustaja; 3) veel 20 tööaastat — rahulolu.',
        'Kaart B (vastu): märksõnad, ehita neist ise argument ja too näide. 1) sissetulek — pere, laen, töö kaotamise hirm; 2) aeg ja uni — töö kõrvalt; 3) jälle algaja — noored kolleegid.',
        ['Minu arvates …', 'Kui ta oleks …, oleks …'], ['Ma ei ole päris nõus, sest …', 'Kas võiksime kokku leppida, et …?']), 'Tulemus: selge seisukoht kahe argumendi ja näitega ning kokkulepe või ausalt nimetatud lahkarvamus.'), 'debate',
      ['Minu seisukoht on, et …, sest …', 'Kui ta oleks varem alustanud, …', 'Ma ei ole päris nõus, sest …'],
      'Kui partner toob uue asjaolu, kaalu seda ühe lausega („Kui see on nii, siis …”) ja paku kompromiss, millega mõlemad saavad nõustuda.', { task: 'S17', harno: 'S2' }),
      'Õpetaja võtab poole, mida õppija ei valinud. Kuula 30 sekundit vahele segamata, siis arutle. Varjatud info (ütle arutelu keskel): „Mul on uudis: minu tööandja pakub, et maksab poole kursusest, kui jään firmasse veel kaheks aastaks.” (Kui õppija on vastu: „… aga ainult siis, kui õpin nädalavahetustel.”) Õppija peab reageerima: küsima täpsustust, kaaluma uut asjaolu ja muutma oma seisukohta või pakkuma kompromissi. Õnnestunud, kui õppija toob kaks argumenti näitega, kasutab vähemalt ühe mineviku või segatud tingiva lause (kui ta oleks …, töötaks ta praegu …; ilma et oleks …), vastab partneri argumendile ja jõuate kokkuleppele või nimetab selgelt, mis jäi lahti. Enne arutelu valib õppija poole ja märgib 3 minutiga kaks argumenti näitega ning ühe vastuse partnerile; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 20, { final: 'decide' }),
      exitTalk('033_t_say', 'Ütle 30 sekundiga oma seisukoht: kas 45-aastaselt tasub uut ametit õppida? Üks argument ja näide.', ['Mis on sinu seisukoht?', 'Mis on sinu argument ja näide?', 'Millistel tingimustel muudaksid oma arvamust?'], 'Kas seisukoht on esimeses lauses, kas argumendil on näide ja kas üks lause on mõeldud minevikus (kui ta oleks …, oleks ta praegu …)?', 'S17'),
      keepPlace(purpose(selfCheck('033_t_self', ['Lugesin artiklit ametivahetusest ja järeldasin autori hoiaku.', 'Rääkisin mõeldud minevikust ja selle tagajärjest: kui ma oleksin …, oleksin praegu …; ilma et oleks …', 'Kaitsesin arutelus oma seisukohta ja reageerisin uuele asjaolule.'], 'Arutelu peetud', 'Ma oskan ümberõppe üle arutleda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('033_t_argue', 'Kodus: arutlus (umbes 180 sõna).', `Lõpeta tunni mustand: arutlus ajaveebi, 170–190 sõna. Kursusekaaslane loeb ja vastab. ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Kursuse ajaveebis on teema „Kas 45-aastaselt tasub uut ametit õppida?”. Kirjuta oma arutlus, mida loevad ka teised kursuslased.',
        points: ['sinu seisukoht ja kui kindel sa oled', 'kaks argumenti, igaühel näide (tekstist või elust)', 'vastaspoole argument ja sinu vastus', 'järeldus: millistel tingimustel tasub ja millistel mitte'],
        words: [170, 190],
      }), 'Kursuslased loevad sinu arutlust ja kommenteerivad; see on ka B2-eksami arutluse harjutus.')), 6)), { task: 'W14', main: true, level: 4 }),
      writingRubric('033_t_rubric', 'Hindamisjuhend: arutlus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu arvates on 45-aastaselt hilja. Inimene on väsinud ja tal on pere. Kui ta õpiks, ta ei saaks raha. Aga mõni inimene tahab uut ametit. Minu tuttav õppis õeks ja on rahul. Kui ma oleks noorem, ma õpiksin ka. Kokkuvõttes on see raske.” Hinnang: ülesanne 2 (seisukoht ja vastaspool on olemas, kuid argumentidel pole näidet ja järeldus ei ütle, millistel tingimustel), ülesehitus 2 (lõike ei ole, sidendid korduvad), sõnavara 2 („raske” ja „inimene” korduvad; puuduvad ümberõpe, sissetulek, risk), grammatika 1 („Kui ta õpiks, ta ei saaks” → ei saaks ta; „kui ma oleks” → kui ma oleksin; mineviku tingivat ei ole). Kui õppija lisab näited ja tingimused ning parandab tingiva vormid ja sõnajärje, saab ta 9/12 (75 %).', true),
      retire('033_t_calls', CUT_INPUT),
      retire('033_t_cards', CUT_INPUT),
      retire('033_t_cons', CUT_INPUT),
      retire('033_t_more', CUT_EXTRA),
      retire('033_t_exit', CUT_DRILL),
      retire('033_t_essay', CUT_OLDTASK),
      retire('033_t_home', CUT_HOME),
      retire('033_t_homework', CUT_HOME),
    ],
  },

  'b1b2-034': {
    title: 'Kes maksab sinu õppimise eest?',
    phases: grammar('Kordamine: õppimine, õppija · B2: ametliku teksti kesksõnad (registreeritud, tasutud, lõpetanud, õppiv, kehtiv) ja -mise + kaassõna (lõpetamise järel, esitamisel); ametlik ↔ lihtne'),
    format: 'quest',
    topic: 'money',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest selle kohta, kes maksab täiskasvanu õppimise eest, ja järeldan nõustaja hoiaku, leian päris kursuse ja lepin juhiga kokku õppepuhkuse ning kirjutan tööandjale umbes 140-sõnalise taotluse.',
    teacherPage: {
      goal: 'Радио «кто платит за учёбу» (2 голоса, 3,5 мин), причастия официального текста, настоящий курс, разговор с руководителем со скрытой информацией; дома заявление 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и утверждения 1–7; станция 3 — правило и заявление, черновик 5 мин; поиск курса дома, разговор с руководителем без скрытого предложения.',
      hook: '«Väide: täiskasvanu õppimise eest peab maksma inimene ise, mitte tööandja ega riik.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — платил ли он сам или его семья за курс и окупилось ли это. Не исправляйте.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три отмеченных предложения из рассуждения (033) и одной строкой говорит, что изменилось; затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: teatama, kaotama, lahendus (2 мин), схема «кто может платить» и картинка (3 мин), радио дважды (8 мин), 10 утверждений «верно / неверно», из них 2 на вывод (5 мин)',
        '23–47: станция 3 — -mine / -ja одной строкой, B2: причастия -tud / -v и -mise + послелог (4 мин); уголок произношения: долгие звуки (5 мин); заявление с 10 пропусками без банка (5 мин); черновик заявления в классе (10 мин)',
        '47–70: станция 4 — настоящий курс на настоящем сайте (Töötukassa или сайт школы, 3 мин заметки) и разговор с руководителем со скрытой информацией (6–8 мин), карточка поддержки по желанию; выход: 30 секунд — просьба руководителю (3 мин); самопроверка (2 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить заявление (130–150 слов), голосовое 1 мин, Harjuta → moodul 7',
        'Kui aega jääb (75–90): ученик объясняет другу, у которого нет работы, куда обратиться (Töötukassa, бесплатные курсы) — 1 минута, потом вопросы друга',
      ],
      sources: 'Радио «Õppimise hind» — учебный текст KeeleSepp (ведущая Kaie и консультант Rein вымышлены). Упрощённые факты: учебный отпуск до 30 календарных дней в год, часть оплачивается по средней зарплате, сообщить работодателю заранее (täiskasvanute koolituse seadus); расходы на обучение у зарегистрированного обучающего можно вычесть в tuludeklaratsioon; Töötukassa помогает безработным и работающим с устаревшими навыками; бесплатные курсы эстонского. Ссылки задания: https://www.tootukassa.ee, https://www.emta.ee (страницы не открывались при подготовке, адреса — главные сайты ведомств). Правила меняются — проверять на официальной странице.',
      groups: 'Утверждение — каждый сам. Радио — каждый сам, утверждения на вывод сравнивают в паре. Поиск курса — каждый свой (телефон или компьютер). Разговор: пары «работник — руководитель», карточку руководителя даёте вы; в 1:1 руководитель — вы.',
      errors: [
        '«registreeritav koolitaja» → «registreeritud koolitaja» (-tud: то, что уже сделано; -tav: то, что делают / будут делать).',
        '«Kursuse lõpetamine järel» → «Kursuse lõpetamise järel» (-mine перед послелогом в родительном: -mise).',
        '«õppivad töötajad» в партитиве после числа: «kaks õppivat töötajat».',
        'В заявлении «Ma tahan õppepuhkus» → «Palun mulle õppepuhkust …» / «Kas oleks võimalik …?» (вежливо, партитив).',
      ],
      notes: [
        'Формат — квест: утверждение → радио → язык → настоящий курс и разговор с руководителем. Карта станции 4 — продукт модуля: на ней основан текст в контрольной 035. Ученику без работы: письмо карьерному консультанту Töötukassa; пенсионеру — бесплатные курсы и библиотека; маме в декрете — онлайн-курсы.',
        '-mine / -ja (B1) — повтор одной строкой. Цель B2 — читать и писать официальный текст (причастия как прилагательные, номинализация с послелогом) и пересказывать его просто (медиация, CEFR CV 2020).',
        'Цифры не обещайте: правила меняются. Если ученик спрашивает «а мне положено?», ответ: «Kontrolli ametlikult lehelt või küsi nõustajalt» — для этого в станции 4 настоящая ссылка. Обратная связь, 2–3 цели: причастие или -mise в нужной форме; вежливая просьба; ясные даты и сумма.',
      ],
    },
    discover: [
      station(half(purpose(revision('034_d_revise', 'b1b2-033', 'Kirjuta ümber kolm märgitud lauset oma arutlusest ajaveebis. Ütle ühe reaga, mis paremaks läks.'), 'Sinu arutlus saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('034_d_talk', 'Väide: täiskasvanu õppimise eest peab maksma inimene ise.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: kas sina või keegi sinu peres on maksnud mõne kursuse või kooli eest ja kas see tasus ära.', [
        'Väide: „Täiskasvanu õppimise eest peab maksma inimene ise, mitte tööandja ega riik.” Kas oled nõus? Miks?',
        'Kas sina või su pere olete maksnud mõne kursuse eest? Kas see tasus ära?',
      ], [60, 90]), 'Sinu kogemus näitab, mida sa juba tead ja mida saad tunnis teada.'), { task: 'S16', fluency: true }),
      'Üks-ühele: vasta ka ise. Ära paranda. Kui õpilane ei tööta: „Kas sinu pere maksis sinu või sinu lapse kursuse või huviringi eest?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('034_d_vocab', 'Tunni sõnad.', ['õppepuhkus — учебный отпуск', 'koolitus — обучение, курсы', 'koolituskulu — расходы на обучение', 'tuludeklaratsioon — налоговая декларация', 'maha arvama — вычитать', 'taotlus — заявление', 'tingimus — условие', 'hüvitama — возмещать', 'tagasi maksma — возвращать (деньги)', 'registreeruma — регистрироваться']), { topic: ['õppepuhkus', 'koolituskulu'] }), ['teatama', 'kaotama', 'lahendus'])), 2, 18),
      purpose(B.diagram('034_d_scheme', 'flow', { title: 'Skeem: kes võiks maksta?', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi iga sammu juurde, mida nõustaja selle kohta ütleb ja mille eest ta hoiatab.', nodes: 'Tööga seotud kursus? Küsi kõigepealt tööandjalt; aeg: õppepuhkus, teata aegsasti ette.\nTasuta võimalus? Töötukassa, tasuta keelekursused, riigi koolitused.\nMaksad ise? Hoia arve alles: osa raha tuleb tuludeklaratsiooniga tagasi.\nTööandja maksab? Loe koolituslepingut: mis saab, kui lahkud varem?' }, 'full', 'g_read'), 'Skeem näitab, millises järjekorras raha otsida.'),
      why(teach(tag(withSource(purpose(B.examListen('034_d_listen', 'Kuulamine: raadiosaade „Õppimise hind”.', 'Raadiosaates räägib koolitusnõustaja, kes võiks täiskasvanu õppimise eest maksta. Loe enne väited läbi. Kuula kaks korda ja otsusta: õige või vale.', 'truefalse', [
        'Kaie: Tere! Saates „Õppimise hind” räägime täna rahast. Paljud tahaksid midagi uut õppida, aga esimene küsimus on alati sama: kes selle eest maksab? Stuudios on koolitusnõustaja Rein. Rein, kust peaks alustama?',
        'Rein: Tere! Alustage tööandjast. Paljud inimesed ei julge küsida, sest arvavad, et koolitus on nende isiklik asi. Kui kursus on aga tööga seotud, on see kasulik ka firmale. Sageli maksab tööandja kogu summa või vähemalt osa sellest. Kuid küsida tuleb ise ja põhjendada, mida firma sellest võidab. Kirjutage juhile lühidalt, mida te pärast kursust oskate paremini kui praegu.',
        'Kaie: Kas tasub küsida ka kolleegidelt?',
        'Rein: Kindlasti. Mõnikord on firmas juba olemas koolituse raha, millest keegi ei tea, sest seda pole kunagi küsitud.',
        'Kaie: Aga kui juht ütleb, et raha ei ole?',
        'Rein: Siis on teil ikkagi õigus õppepuhkusele. Seaduse järgi võib töötaja saada õppimiseks kuni kolmkümmend kalendripäeva aastas ja osa sellest ajast makstakse keskmise palga järgi. Õppepuhkusest tuleb tööandjale aegsasti ette teatada, mitte eelmisel päeval. Tööandja ei saa seda lihtsalt keelata, aga ta võib paluda aega muuta, kui töös on väga kiire periood.',
        'Kaie: Kas õppepuhkust saab ka keelekursuse jaoks?',
        'Rein: Kui kursus on seotud tööga või see on ametlik koolitus, siis üldiselt jah. Kõige kindlam on küsida koolitajalt kinnitust ja näidata seda tööandjale. Ametlik paber teeb vestluse juhiga palju lihtsamaks.',
        'Kaie: Kuulajad küsivad sageli maksude kohta.',
        'Rein: Jah. Kui maksate kursuse eest ise, saab osa raha tuludeklaratsiooniga tagasi. Tingimus on, et koolitaja on ametlikult registreeritud ja teil on arve alles. Paljud unustavad selle ja jätavad raha riigile. Nii et hoidke arved alles!',
        'Kaie: Ja kes ei tööta?',
        'Rein: Töötuna arvel olev inimene saab koolitusele minna Töötukassa kaudu: nõustaja aitab leida kursuse ja Töötukassa maksab selle eest. Ka töötav inimene võib Töötukassast abi saada, kui tema oskused on vananenud või ta võib töö kaotada. Lisaks on tasuta eesti keele kursused ja mõned tasuta tööalased koolitused. Need kohad täituvad kiiresti, nii et registreeruda tasub kohe, kui registreerimine algab.',
        'Kaie: Mida peaks teadma, kui tööandja maksab?',
        'Rein: Lugege koolitusleping enne allkirja läbi. Tihti on seal tingimus: kui lahkute firmast näiteks aasta jooksul pärast kursust, peate osa raha tagasi maksma. See on tavaline ja mõistlik, aga te peate seda teadma enne, mitte pärast. Mul oli klient, kes vahetas kolm kuud pärast kallist kursust töökohta ja sai üllatusena arve.',
        'Kaie: Mis on teie kõige tähtsam nõuanne?',
        'Rein: Ärge alustage küsimusest „kas mul on raha”, vaid küsimusest „mida ma tahan õppida ja miks”. Kui see on selge, leiab rahale sageli lahenduse. Ja kui ei leia, alustage väiksemalt: tasuta veebikursus või raamatukogu on samuti õppimine.',
        'Kaie: Aitäh, Rein!',
      ], [
        ['Reinu sõnul tasub kõigepealt küsida tööandjalt, kas ta maksab kursuse eest.', true],
        ['Reinu arvates on tööga seotud koolitus ainult töötaja isiklik asi.', false],
        ['Kui tööandja raha ei anna, ei ole töötajal õigust õppimiseks vaba aega saada.', false],
        ['Õppepuhkusest võib tööandjale teatada ka eelmisel päeval.', false],
        ['Ise makstud kursuse eest saab osa raha tagasi siis, kui koolitaja on registreeritud ja arve on alles.', true],
        ['Töötukassa saab aidata ka töötavat inimest, kelle oskused on vananenud.', true],
        ['Tasuta kursustele võib rahulikult registreeruda ka mõni kuu hiljem.', false],
        ['Koolituslepingus võib olla tingimus, et varem lahkudes tuleb osa raha tagasi maksta.', true],
        ['Reinu lugu kliendist näitab, et lepingu tingimusi tuleb teada enne allkirja.', true],
        ['Reinu viimasest nõuandest võib järeldada, et ilma rahata ei tasu õppimisele üldse mõelda.', false],
      ], 'g_read'), 'Kuuled, kust võib õppimiseks raha ja aega tulla; kohe kasutad seda oma plaanis.'), 'KeeleSepp õppesaade; lihtsustatud reeglid: täiskasvanute koolituse seadus, Töötukassa, Maksu- ja Tolliamet'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist küsi pildi järgi: kust tulevad õppimiseks aeg ja raha? Õpilane loeb väited ja joonib alla võtmesõnad. Pärast: õpilane ütleb skeemi iga sammu kohta, mida nõustaja soovitas. Väited 9 ja 10 on järeldusväited (nõustaja hoiak): nõua põhjendust kuuldust. Saade on õppetekst; reeglid on lihtsustatud ja muutuvad — õpetaja lehel on ametlikud allikad.'), [
        'Õige: „Alustage tööandjast.”',
        'Vale: „Kui kursus on aga tööga seotud, on see kasulik ka firmale.”',
        'Vale: „Siis on teil ikkagi õigus õppepuhkusele.”',
        'Vale: tuleb teatada „aegsasti …, mitte eelmisel päeval”.',
        'Õige: „Tingimus on, et koolitaja on ametlikult registreeritud ja teil on arve alles.”',
        'Õige: „Ka töötav inimene võib Töötukassast abi saada, kui tema oskused on vananenud.”',
        'Vale: „Need kohad täituvad kiiresti … registreeruda tasub kohe.”',
        'Õige: „kui lahkute … aasta jooksul pärast kursust, peate osa raha tagasi maksma”.',
        'Õige (järeldus): klient „sai üllatusena arve” — tingimust ei teatud enne.',
        'Vale (järeldus): „kui ei leia, alustage väiksemalt: tasuta veebikursus või raamatukogu on samuti õppimine”.',
      ]),
      retire('034_d_hook', CUT_HOOK),
      retire('034_d_chat', CUT_SHORT),
      retire('034_d_route', CUT_SHORT),
    ],
    practice: [
      station(teach(B.notice('034_p_notice', 'Märka: kuidas räägib ametlik tekst?', [
        'Saatest: koolitaja on registreeritud · ise makstud kursus · oskused on vananenud · töötav inimene · Kordamine (B1): -mine = tegevus (õppimine, seoses **õppimisega**), -ja = tegija (õppija, taotleja, koolitaja).',
        'B2: kesksõna omadussõnana — -tud / -dud (mida on tehtud): **registreeritud** koolitaja, **tasutud** arve, sõlmitud leping · -nud (kes on teinud, mis on juhtunud): lõpetanud õppija, vananenud oskused · -v (kes teeb praegu): õppiv töötaja, kehtiv leping. Käändub nagu omadussõna: **töötavatele** raamatupidajatele, kaks õppivat töötajat.',
        'B2: -mise + kaassõna — kursuse **lõpetamise** järel (pärast seda, kui lõpetad) · lepingu lõpetamise korral (kui leping lõpeb) · seotud tööülesannete **täitmisega** · õppepuhkuse **kasutamisest** teatama (teatama millest) · taotluse esitamisel (kui esitad).',
        'Viisakas palve ametlikus kirjas: Kas oleks võimalik, et firma **hüvitaks** osa summast? · Palun **teatage** oma otsusest reedeks.',
        'Vahendus: ametlik → lihtne. „Õppepuhkuse kasutamisest teatab töötaja aegsasti ette.” → „Kui tahad õppepuhkust, ütle tööandjale aegsasti ette.”',
        'Vene keeles „в связи с учёбой” = seoses õppimisega, „после окончания курса” = kursuse lõpetamise järel: eesti ametlik tekst ütleb tegevuse -mise-sõnaga ja kaassõnaga.',
      ], 'full'), 'Kordamine ühe minutiga (õppimine, õppija). Siis B2 samm: ametlik tekst ütleb tegevuse kesksõna või -mise-sõnaga. Lase õpilasel leida saatest kaks kesksõna (registreeritud, vananenud) ja öelda need sõbrale lihtsa lausega („koolitaja, kes on ametlikult kirjas”). Rõhutatud on ainult vormid, mida õppija taotluses ise kirjutab; ülejäänud kesksõnad tulevad Harjutas.'), 3, 24),
      hide(why(purpose(B.gaps('034_p_letter', 'Ametlik vorm: kesksõna ja -mise.', 'Kirjuta lünka sulgudes oleva sõna õige vorm. Sulgudes on vihje. Panka ei ole.', [
        'Koolituskulu saab maha arvata ainult [registreeritud] koolitaja puhul. (registreerima; mida on tehtud)',
        'Taotlusele tuleb lisada kursuse eest [tasutud] arve. (tasuma; mida on tehtud)',
        'Seadus kaitseb ka töö kõrvalt [õppivat] töötajat. (õppima; kes teeb praegu, osastav)',
        'Kursuse [lõpetanud] õppijad saavad tunnistuse. (lõpetama; kes on teinud)',
        'Töötukassa aitab inimesi, kelle oskused on [vananenud]. (vananema; mis on juhtunud)',
        'Õppepuhkuse [kasutamisest] teatab töötaja tööandjale aegsasti ette. (kasutama; teatama millest)',
        'Kursuse [lõpetamise] järel võib töötaja võtta üle uusi ülesandeid. (lõpetama; millal?)',
        'Lepingu ennetähtaegse [lõpetamise] korral maksab töötaja osa koolituskulust tagasi. (lõpetama; mis juhul?)',
        'Taotluse [esitamisel] kontrollib süsteem kohe, kas andmed on õiged. (esitama; kui esitad)',
        'Kõik [kehtivad] koolituslepingud on personaliosakonnas. (kehtima; mis kehtib praegu, mitmus)',
      ], '', 'full', 'g_notice'), 'Õige vorm teeb su taotluse ametlikuks ja täpseks.'), [
        'Mida on tehtud? → -tud: registreeritud.',
        'Mida on tehtud? → tasuma → tasutud.',
        'Kes õpib praegu? → -v: õppiv; sihitis osastavas: õppivat.',
        'Kes on lõpetanud? → -nud: lõpetanud.',
        'Mis on juhtunud? → vananema → vananenud.',
        'teatama millest → -mise + seestütlev: kasutamisest.',
        '-mise + järel: lõpetamise järel.',
        '-mise + korral: lõpetamise korral.',
        'Kui esitad → -misel: esitamisel.',
        'Mis kehtib praegu? → -v, mitmus: kehtivad.',
      ]), CUT_V6_FORM),
      voiceCorner('034_p_voice', 'pikad häälikud.', 'Kuula õpetajat ja loe järele. Hoia pikad häälikud pikad: õppepuhkus, koolitus, kinnitus, lõpetamise.', [
        'Palun mulle õppepuhkust märtsi teisel nädalal, sest siis toimub raamatupidamise täiendkoolitus.',
        'Koolitust korraldab ametlikult registreeritud koolitaja ja see on mõeldud töötavatele raamatupidajatele.',
        'Lisan kirjale koolitaja kinnituse ja tasutud arve, et saaksite otsuse kiiresti teha.',
        'Kursuse lõpetamise järel saaksin üle võtta osakonna kuuaruanded, mida praegu teeb välispartner.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — välted (pikk häälik). Vene keele harjumusega jäävad pp, oo ja aa lühikeseks: „õpepuhkus”, „kolitus” ja „kuuaruanded” kõlavad valesti ning ametlik palve kaotab selguse. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, kas pikk häälik oli pikk. Sama rütm aitab jaamas 4 juhiga rääkida.'),
      why(purpose(B.formtext('034_p_request', 'Õppepuhkuse taotlus.', 'Töötaja kirjutab juhile ametliku taotluse. Kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Taotlus: õppepuhkus ja koolituskulu', [
        'Lugupeetud osakonnajuht!',
        '',
        'Palun mulle õppepuhkust 9.–13. märtsini seoses [õppimisega] (õppima; seoses millega) raamatupidamise täiendkoolitusel. Koolitust korraldab ametlikult [registreeritud] (registreerima; mida on tehtud) koolitaja ja see on mõeldud juba [töötavatele] (töötama; kes teevad praegu, kellele?) raamatupidajatele.',
        '',
        'Koolitus on otseselt seotud minu igapäevaste tööülesannete [täitmisega] (täitma; seotud millega). Kursuse [lõpetamise] (lõpetama) järel saaksin üle võtta osakonna kuuaruanded, mida praegu teeb välispartner.',
        '',
        'Kursuse hind koos õppematerjalidega on 650 eurot ja selle võib tasuda kahes osas. Kas oleks võimalik, et firma [hüvitaks] (hüvitama; viisakalt) vähemalt poole sellest summast? Olen valmis sõlmima koolituslepingu, mille järgi lepingu [lõpetamise] (lõpetama) korral esimese aasta jooksul maksan osa summast tagasi.',
        '',
        'Õppepuhkuse [kasutamisest] (kasutama; teatama millest) teatan vastavalt seadusele aegsasti ette. Lisan kirjale koolitaja kinnituse ja [tasutud] (tasuma; mida on tehtud) ettemaksu arve.',
        '',
        'Palun [teatage] (teatama; viisakas palve, teie) oma otsusest hiljemalt järgmise nädala reedeks.',
        '',
        'Lugupidamisega\nraamatupidaja',
      ]), 'Selline taotlus näitab juhile, et oled seaduse ja firma huvi läbi mõelnud.'), [
        'seoses millega → -misega: õppimisega.',
        'Mida on tehtud? → registreeritud.',
        'Kes töötavad praegu? → -v, mitmus, alaleütlev: töötavatele.',
        'seotud millega → -misega: täitmisega.',
        '-mise + järel: lõpetamise järel.',
        'Viisakas palve kõrvallauses → tingiv: hüvitaks.',
        '-mise + korral: lõpetamise korral.',
        'teatama millest → kasutamisest.',
        'Mida on tehtud? → tasutud.',
        'Viisakas palve teile → käskiv, mitmus: teatage.',
      ]),
      purpose(draft('034_p_draft', 'taotlus tööandjale', 'Kirjuta taotluse algus, vähemalt 5 lauset: mis kursus, millal ja kuidas see on seotud sinu tööga.', 'ülesande täitmine ja register (ametlik toon, kursuse andmed, -mise + kaassõna: seoses õppimisega, lõpetamise järel)', [], [5, 10]), 'Taotluse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('034_p_register', 'Ametlik tekst või sõbrale?', 'Vasakul on ametlik lause. Paremas veerus seletad sama sõbrale lihtsalt. Kirjuta lünka puuduv sõna.', 'Ametlik, Sõbrale lihtsalt', [
        'Õppepuhkuse kasutamisest teatab töötaja tööandjale aegsasti ette. | Kui tahad õppepuhkust, [ütle] tööandjale aegsasti ette.',
        'Koolituskulu saab maha arvata registreeritud koolitaja puhul. | Raha saad tagasi ainult siis, kui koolitaja on ametlikult [registreeritud/kirjas].',
        'Lepingu ennetähtaegse lõpetamise korral hüvitab töötaja koolituskulu. | Kui [lahkud] varem, pead osa raha tagasi maksma.',
        'Taotluse esitamine toimub elektrooniliselt. | Taotluse saad [esitada] internetis.',
        'Töötuna arvel oleval isikul on õigus tasuta koolitusele. | Kui oled töötuna arvel, [saad] koolitusele tasuta.',
        'Kursuse lõpetamise järel väljastatakse tunnistus. | [Pärast] kursust saad tunnistuse.',
        'Tasutud arve tuleb säilitada. | Hoia arve [alles].',
        'Õppepuhkuse ajal säilib õppiva töötaja töötasu osaliselt. | Kui [õpid], maksab tööandja osa ajast palka edasi.',
      ], 'g_notice'), { task: 'W12' }), 'Sõber saab aru, mis talle kuulub, ilma et peaks seadust lugema.'), [
        'Teatab ette → ütle ette.',
        'Registreeritud koolitaja → koolitaja on ametlikult kirjas.',
        'Lepingu lõpetamise korral → kui lahkud.',
        'Esitamine toimub → saad esitada.',
        'On õigus → saad.',
        'Lõpetamise järel → pärast kursust.',
        'Säilitada → hoia alles.',
        'Õppiv töötaja → kui õpid.',
      ]), CUT_V6_REGISTER),
    ],
    transfer: [
      hide(station(purpose(B.planning('034_t_plan', 'Minu õpitee järgmine samm: päris kursus (5 minutit).', 'Ava päris leht ja vali üks kursus või kool, mis sobiks sulle praegu: Töötukassa (https://www.tootukassa.ee), Maksu- ja Tolliameti leht koolituskulude kohta (https://www.emta.ee) või mõne kooli või kursuse oma koduleht. Kirjuta märksõnad. Edukriteeriumid: 1) kursus on päris (nimi, koolitaja, aeg, hind); 2) tead, kes võiks maksta ja mis sulle kuulub (õppepuhkus, raha tagasi, tasuta koht); 3) räägid juhiga ja vastad tema kahtlusele.', ['Kursus (nimi, koolitaja, aeg, hind) ja leht, kust selle leidsin:', 'Miks see on seotud minu töö või eluga:', 'Kes maksab ja mis mulle kuulub:', 'Mida ütlen juhile ja mida pakun vastu:'], 1), 'Kaart jääb sulle: selle järgi räägid juhiga, kirjutad taotluse ja mooduli kontrollis oma õpitee järgmise sammu.'), 4, 25, { final: 'plan' }), 'v6 G24: the planning card became the main task\'s „Abikaart” and „Lisaväljakutse”; the link task (a real course on a real page) is now in the instruction of 034_t_more'),
      station(teach(mainTask(purpose(B.rolecards('034_t_more', 'Päris kursus ja vestlus juhiga (6–8 minutit).', 'Leia päris kursus (https://www.tootukassa.ee või kooli koduleht). Räägi juhiga: palu õppepuhkust ja toetust. Reageeri, kui juht ütleb midagi uut.',
        'Olukord: tahad minna valitud kursusele; töös on kiire aeg.\nSinu eesmärk: kokkulepe õppepuhkuse kuupäevade ja kursuse hinna kohta.\nPiirang: juht ei tea seadust hästi ja kardab, et töö jääb tegemata.',
        'Juhi kaart on õpetajal: tema mured ja üks pakkumine, mida sa ei oota.',
        ['Seaduse järgi on mul õigus …', 'Kursuse lõpetamise järel saaksin …'], ['Märtsis on meil …', 'Miks peaks firma …?']), 'Tulemus: kokkulepe kuupäevade ja summa kohta, mille paned kodus taotlusse.'), 'roleplay',
      ['Seaduse järgi on mul õigus õppepuhkusele …', 'Kursuse lõpetamise järel saaksin …', 'Kas oleks võimalik, et firma hüvitaks …?'],
      'Kui juht pakub ootamatu tingimuse, küsi täpsustust ja paku oma vastupakkumine (lühem aeg, väiksem summa või muu kuupäev).', { task: 'S03' }),
      'Õpetaja kaart: sina oled juht. Takistused ükshaaval: 1) „Märtsis ei saa keegi puhkusele minna.” (Tööandja võib paluda aega muuta, kuid õppepuhkust lihtsalt keelata ei saa.) 2) „Miks peaks firma sinu kursuse eest maksma?” Varjatud info (ütle pärast teist takistust): „Firma maksab kogu kursuse, kui sõlmid koolituslepingu: kui lahkud kahe aasta jooksul, maksad kõik tagasi.” Õpilane peab uue tingimuse läbi mõtlema: küsima täpsustust (kas summa väheneb aja jooksul?), pakkuma lühemat aega või väiksemat osa või ütlema viisakalt, mis talle ei sobi. Õnnestunud, kui õpilane viitab seadusele (õppepuhkus), põhjendab, mida firma võidab, kasutab vähemalt kaks ametlikku vormi (kursuse lõpetamise järel, sõlmitud leping, registreeritud koolitaja) ja te lepite kokku kuupäevad ja summa. Seejärel üks tugevus ja üks parandus. Kui õpilane ei tööta: sina oled Töötukassa karjäärinõustaja ja varjatud info on „see kursus on tasuta, kuid algab alles kahe kuu pärast”. Enne vestlust leiab õppija 3 minutiga päris lehelt (Töötukassa https://www.tootukassa.ee, Maksu- ja Tolliamet https://www.emta.ee või kooli koduleht) ühe kursuse: nimi, koolitaja, aeg, hind — ja märgib, kes võiks maksta; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Reeglid muutuvad: summasid ära luba, saada ametlikule lehele.'), 4, 23, { final: 'plan' }),
      exitTalk('034_t_say', 'Ütle 30 sekundiga juhile: mis kursus, mida firma sellest võidab ja mida sa palud.', ['Mis kursus, kus ja millal?', 'Mida firma sellest võidab?', 'Mida sa palud ja mida pakud vastu?'], 'Kas palve on viisakas (Kas oleks võimalik …?), kas üks ametlik vorm on õige (kursuse lõpetamise järel, registreeritud koolitaja) ja kas kasu firmale on konkreetne?', 'S03'),
      keepPlace(purpose(selfCheck('034_t_self', ['Sain saatest aru ja järeldasin nõustaja hoiaku.', 'Kasutasin ametlikke vorme (registreeritud koolitaja, kursuse lõpetamise järel) ja ütlesin need lihtsalt.', 'Leidsin päris kursuse ja leppisin juhiga kokku, ka kui ta pakkus ootamatu tingimuse.'], 'Taotlus tehtud', 'Ma oskan oma õppimisele raha ja aega leida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('034_t_apply', 'Kodus: taotlus tööandjale (umbes 140 sõna).', `Lõpeta tunni mustand: taotlus, 130–150 sõna. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Juht palus, et paneksid tunnis kokku lepitu kirja ametliku taotlusena. Kui sa ei tööta, kirjuta Töötukassa karjäärinõustajale ja palu kohtumist koolituse leidmiseks.',
        points: ['mis kursus, kus ja millal', 'kuidas see on seotud sinu tööga (või miks sul seda vaja on)', 'mida palud: õppepuhkus, osa hinnast või kohtumine', 'mida pakud vastu ja millal ootad vastust'],
        words: [130, 150],
      }), 'Juht otsustab sinu kirja järgi, kas ja kuidas firma sinu õppimist toetab.'), 6)), { task: 'W13', main: true, level: 4 }),
      writingRubric('034_t_rubric', 'Hindamisjuhend: taotlus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma tahan minna kursusele märtsis. Kursus on vaja minu tööle. Palun maksa kursuse eest, see maksab 650 eurot. Ma tahan ka õppepuhkus viis päeva. Kursuse lõpetamine järel ma oskan rohkem. Vastake kiiresti.” Hinnang: ülesanne 2 (kursus ja palve on olemas, kuid seos tööga ja vastupakkumine puuduvad), ülesehitus 2 (lõike ja sidendeid peaaegu ei ole), sõnavara 2 (ametlikke väljendeid ei ole; „maksa” ja „vastake kiiresti” on juhile liiga otsesed), grammatika 1 („õppepuhkus” → õppepuhkust; „lõpetamine järel” → lõpetamise järel; „ma oskan” → oskan ma; „kursus on vaja” → kursust on vaja). Kui õppija lisab seose tööga ja vastupakkumise, kasutab viisakat palvet (Kas oleks võimalik …?) ja parandab vormid, saab ta 9/12 (75 %).', true),
      retire('034_t_cards', CUT_INPUT),
      retire('034_t_know', CUT_TIP),
      retire('034_t_exit', CUT_DRILL),
      retire('034_t_letter', CUT_OLDTASK),
      retire('034_t_home', CUT_HOME),
      retire('034_t_homework', CUT_HOME),
    ],
  },

  'b1b2-035': {
    title: 'Kontroll 7 — õppimine ja haridus',
    format: 'exam',
    assessment: true,
    canDo: 'Ma saan eksami vormis aru kaheksast lühiteatest, mida kuulen üks kord, ja raadiointervjuust täiskasvanute õppimise kohta ning kirjutan kaks teksti: viie minutiga arvamuse samades tingimustes nagu mooduli alguses ja umbes 160-sõnalise teksti oma õpitee järgmisest sammust; Harno lävi on 60 %.',
    // Methodology v5 (2026-11-25): one sheet, 45 minutes, two skills — listening + writing (module 1: reading + speaking,
    // module 2: listening + speaking, module 3: reading + writing, module 4: the B2 mock, module 5: listening + writing,
    // module 6: reading + speaking). Listening opens with L1 as on the exam: eight short notices, each its own clip
    // (≤ 45 s, heard once, locked) — the format the course trained least; then a career-counsellor interview of ~3.4 min
    // (two voices, locked, heard twice) with paraphrased multiple-choice items (three on inference and attitude) and
    // gap sentences whose answers are not said word for word (audit 2026-11-25: the v4 87-s interview with gaps copied word for word was B1). The writing part
    // opens with the parallel new task of the module's cold task (031_d_cold): the same conditions (5 minutes, 5–7
    // sentences, no phrases, no opening), a new statement; then the module product „Minu õpitee järgmine samm” (the card
    // of 034_t_plan) as a text with the analytic rubric. The old three sheets (28 blocks) stay hidden below.
    discover: [
      B.text('035_d_intro', 'Kontroll 7: kuulamine ja kirjutamine (45 minutit)', 'Kontrollis on kaks osaoskust. Kuulamine (umbes 20 minutit): kaheksa lühiteadet (igaüht kuulad üks kord) ning umbes kolme ja poole minutiline raadiointervjuu (kuulad kaks korda) valikvastuste ja lünklausetega — kokku 25 punkti. Kirjutamine (umbes 25 minutit): viie minutiga arvamus (6 punkti) ja tekst „Minu õpitee järgmine samm” umbes 160 sõna (12 punkti) — kokku 18 punkti. Kokku 43 punkti. Harno: eksam on sooritatud alates 60 %-st (vähemalt 26 punkti) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st (31 punkti), meie sertifikaat alates 80 %-st (35 punkti) — see on sisemine lävi. Sõnaraamatut ei kasutata. Kuulamise ajal võid teha märkmeid, kuid vastused kirjuta lehele kohe: salvestust ei saa peatada ega uuesti alustada. Kirjutamises loeb ka see, kas tekst sobib lugejale ja kas mõtted on lõikudeks jagatud.'),
      PART('035_p_lpart', 'L', { minutes: 20, points: 25, tasks: 3, target: 60, note: 'Teated (igaüks üks kord, 8 punkti), intervjuu (kaks korda): valikvastused (9 punkti) ning lünklaused oma sõnadega (8 punkti). Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi).' }),
      once(why(tag(perClip(B.examListen('035_p_clips', 'Kuulamine 1: kaheksa lühiteadet (8 punkti).', 'Kuulad kaheksat lühikest teadet. Iga teadet kuuled ainult üks kord. Loe enne küsimus läbi, siis kuula ja vali üks õige vastus kolmest.', 'choice', [
        'Teadustaja: Kutsekooli avatud uste päev on laupäeval kella kümnest kaheni. Kell kümme algab peamajas kooli tutvustus, seejärel saavad noored ja nende vanemad töökodades erialasid proovida ja õpetajatega rääkida. Õpilaskodu tutvustus algab kell kaksteist peamaja fuajees. Eelregistreerimist ei ole vaja, kuid kui tulete terve klassiga, andke koolile ette teada. Parkida saab kooli taga tasuta.',
        'Teadustaja: Linnaraamatukogu pakub eakatele tasuta arvutikursust. Kursusel õpitakse kasutama e-posti, internetipanka ja digiretsepti. Kursus algab märtsis ja toimub kolmapäeviti kell üksteist teise korruse lugemissaalis. Kohti on kaksteist. Registreeruda saab ainult telefoni teel, sest paljud eakad ei kasuta veel e-posti. Raamatukogu kodulehel on kursuse kava, kuid registreerimisvormi seal ei ole.',
        'Teadustaja: Maksu- ja Tolliamet tuletab meelde, et tuludeklaratsiooni saab esitada alates veebruari keskpaigast. Koolituskulud on deklaratsioonis juba eeltäidetud, kuid ainult siis, kui koolitaja on need ise maksuametile esitanud. Seepärast kontrollige summa üle ja lisage puuduv kulu ise. Arveid ei pea maksuametile saatma, kuid hoidke need igaks juhuks alles.',
        'Teadustaja: Registreerimine tasuta eesti keele kursustele algab esmaspäeval kell kümme. Kursused ise algavad alles kuu aja pärast. Eelmisel aastal täitusid kohad mõne tunniga, seepärast valige oma keeleoskuse tase ja linn juba enne. Kes kohta ei saa, jääb ootenimekirja ja saab teate, kui koht vabaneb.',
        'Teadustaja: Gümnaasiumi teade lastevanematele. Kolmapäevane arenguvestlus lükkub järgmisele nädalale, sest klassijuhataja on sel päeval koolitusel. E-päevik töötab tavaliselt ja uue aja saate seal valida juba homsest. Kui ükski aeg ei sobi, kirjutage klassijuhatajale otse. Vestlus kestab nagu varem umbes pool tundi ja õpilane osaleb koos vanemaga.',
        'Teadustaja: Töötukassa teatab, et karjäärinõustamisele saab nüüd aega broneerida ka õhtuti, esmaspäevast neljapäevani kuni kella seitsmeni. Nõustamine on endiselt tasuta kõigile, ka neile, kes praegu töötavad või õpivad. Aja saab broneerida veebis või helistades. Kui te ei saa kohale tulla, võib vestluse pidada ka videokõnena.',
        'Teadustaja: Ülikooli avatud ülikool teatab, et täiskasvanute õhtuste kursuste registreerimine pikeneb nädala võrra, kuni järgmise reedeni. Põhjus on see, et veebilehel oli kaks päeva tehniline viga. Kursused algavad siiski plaanitud ajal. Kes jõudis juba registreeruda, ei pea midagi uuesti tegema.',
        'Teadustaja: Lasteaia teade vanematele. Alates järgmisest kuust algab eesti keele huviring ka kolmeaastastele. Ring toimub teisipäeviti pärast lõunauinakut ja on tasuta. Ringi viib läbi muusikaõpetaja. Kohti on kümme, soovist andke teada oma lapse rühmaõpetajale reedeks.',
      ], [
        ['Mis algab kutsekooli avatud uste päeval kell kaksteist?', 'õpilaskodu tutvustus', 'erialade proovimine', 'eelregistreerimine'],
        ['Kuidas saab raamatukogu arvutikursusele registreeruda?', 'ainult telefoni teel', 'e-posti teel', 'raamatukogu kodulehel'],
        ['Mida peab maksumaksja teate järgi koolituskuludega tegema?', 'kontrollima summa üle ja lisama puuduva kulu', 'saatma kõik arved maksuametile', 'ootama, kuni koolitaja helistab'],
        ['Miks soovitatakse keeleoskuse tase ja linn juba enne valida?', 'kohad täituvad väga kiiresti', 'ilma selleta ei saa ootenimekirja', 'kursus algab juba esmaspäeval'],
        ['Miks lükkub gümnaasiumi arenguvestlus edasi?', 'klassijuhataja on koolitusel', 'e-päevik ei tööta', 'vanemad ei saanud tulla'],
        ['Mis on Töötukassa karjäärinõustamises uut?', 'aega saab broneerida ka õhtuti', 'nõustamine on nüüd tasuline', 'nõustamine on ainult töötutele'],
        ['Miks pikeneb avatud ülikooli kursuste registreerimine?', 'veebilehel oli tehniline viga', 'kursustele on vähe huvilisi', 'kursused algavad hiljem'],
        ['Kellele tuleb lasteaia huviringi soovist teada anda?', 'lapse rühmaõpetajale', 'lasteaia direktorile', 'muusikaõpetajale'],
      ], 'g_read', 1)), { task: 'L01', harno: 'L1' }), [
        'Teade 1: „Õpilaskodu tutvustus algab kell kaksteist.”',
        'Teade 2: „Registreeruda saab ainult telefoni teel.”',
        'Teade 3: „Kontrollige summa üle ja lisage puuduv kulu ise.”',
        'Teade 4: „Eelmisel aastal täitusid kohad mõne tunniga.”',
        'Teade 5: „klassijuhataja on koolitusel”.',
        'Teade 6: „saab nüüd aega broneerida ka õhtuti”.',
        'Teade 7: „Põhjus on see, et veebilehel oli kaks päeva tehniline viga.” Kursused algavad plaanitud ajal.',
        'Teade 8: „soovist andke teada oma lapse rühmaõpetajale”; muusikaõpetaja viib ringi läbi.',
      ])),
      twice(why(tag(B.examListen('035_p_interview', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Raadios räägib karjäärinõustaja täiskasvanute õppimisest. Loe enne osad 2 ja 3 läbi. Kuula kaks korda ja vali õige vastus. Vastused on öeldud teiste sõnadega; mõnes küsimuses pead järeldama.', 'choice', [
        'Marko: Tere! Saates „Teine algus” räägime täna täiskasvanute õppimisest. Stuudios on karjäärinõustaja Piret Mets. Piret, kes teie juurde kõige sagedamini tuleb?',
        'Piret: Tere! Kõige rohkem on neljakümne- kuni viiekümneaastaseid. Paljud on töötanud samas firmas kaua, mõni kakskümmend aastat, ja ühel hetkel tunnevad, et maailm on edasi läinud, aga nemad mitte. Noored tulevad pigem siis, kui nad on kooli pooleli jätnud.',
        'Marko: Millest te vestlust alustate? Kas kohe tööturu numbritest?',
        'Piret: Ei, numbrid tulevad hiljem. Esimese küsimusena uurin, millega inimene vabal ajal tegeleb. Üllatavalt sageli peitub just seal uue ameti algus. Mul oli klient, kes oli kakskümmend aastat raamatupidaja, aga nädalavahetustel parandas naabrite jalgrattaid. Täna on tal oma rattatöökoda.',
        'Marko: Mis inimesi kõige rohkem tagasi hoiab?',
        'Piret: Mitte raha ega aeg, vaid hirm. Ollakse kindlad, et pea enam ei võta. Tegelikult õpib täiskasvanu väga hästi, kui ta teab, milleks ta õpib. Laps õpib, sest nii on vaja; täiskasvanu õpib, sest tal on eesmärk. See on suur eelis.',
        'Marko: Aga töö ja pere kõrvalt? Kust see aeg võtta?',
        'Piret: Ma ei soovita suuri plaane. Kui keegi ütleb, et hakkab pühapäeviti neli tundi õppima, siis tean, et kuu aja pärast on ta loobunud. Pool tundi iga päev, näiteks bussis, viib kaugemale. Ja vähesed teavad, et töötaja võib võtta õppepuhkust kuni kolmkümmend kalendripäeva aastas. Kui õpe on tööga seotud, ei saa tööandja seda lihtsalt keelata.',
        'Marko: Kuulajad küsivad kindlasti ka raha kohta.',
        'Piret: Tasuta võimalusi on rohkem, kui arvatakse: Töötukassa koolitused, keelekursused, mõni ülikooli kursus. Kui kursus maksab, saab osa summast tuludeklaratsiooniga tagasi. Aga minu esimene nõuanne on lihtne: rääkige kõigepealt oma tööandjaga. Paljud firmad maksavad koolituse kinni, lihtsalt keegi ei küsi.',
        'Marko: Kas teie juurde tulek maksab midagi?',
        'Piret: Ei maksa. Karjäärinõustamine on tasuta kõigile, ka neile, kes praegu töötavad. Aja saab panna veebis või helistades.',
        'Marko: Viimane küsimus: mida te ütlete inimesele, kes arvab, et tal on juba liiga hilja?',
        'Piret: Ma küsin vastu: kui vana te olete viie aasta pärast? Selles vanuses olete te nagunii. Küsimus on ainult selles, kas uue oskusega või ilma.',
        'Marko: Aitäh, Piret!',
      ], [
        ['Milline on Pireti kõige tavalisem klient?', 'keskealine inimene, kes on kaua ühes kohas töötanud', 'noor, kes otsib oma esimest töökohta', 'pensionär, kes otsib uut hobi'],
        ['Miks küsib Piret kõigepealt, mida inimene vabal ajal teeb?', 'huvialast võib leida idee uueks ametiks', 'nii on vestlust lihtsam alustada', 'tööturu andmed ei ole talle kättesaadavad'],
        ['Mida näitab lugu endisest raamatupidajast?', 'kõrvaltegevusest võib saada elukutse', 'raamatupidaja töö on liiga igav', 'rataste parandamine on kergem kui kontoritöö'],
        ['Milles on Pireti arvates täiskasvanu eelis lapse ees?', 'ta teab, mis eesmärgil ta õpib', 'tal on rohkem vaba aega', 'tema mälu on parem'],
        ['Kuidas suhtub Piret plaani õppida pühapäeviti neli tundi järjest?', 'kahtlevalt: selline plaan jääb tavaliselt pooleli', 'toetavalt: nii jõuab kõige rohkem', 'ükskõikselt: oluline on ainult tulemus'],
        ['Mida ütleb Piret õppepuhkuse kohta?', 'paljud ei tea, et neil on see õigus', 'seda saavad ainult noored töötajad', 'tööandja võib seda alati keelata'],
        ['Mida peaks Pireti nõuande järgi tegema enne, kui ise kursuse eest maksad?', 'uurima, kas tööandja on valmis maksma', 'esitama kohe tuludeklaratsiooni', 'ootama, kuni tuleb tasuta kursus'],
        ['Mida tahab Piret öelda küsimusega „kui vana te olete viie aasta pärast”?', 'aeg läheb nagunii, seega tasub õppimisega alustada', 'viie aasta pärast on õppida juba liiga hilja', 'vanemad inimesed peaksid õppima vähem'],
        ['Milline on Pireti hoiak täiskasvanute õppimise suhtes kogu intervjuus?', 'julgustav ja praktiline', 'kriitiline ja pessimistlik', 'neutraalne ja huvitu'],
      ], 'g_read'), { voice: 'interview', task: 'L02', harno: 'L3' }), [
        'Piret: „neljakümne- kuni viiekümneaastaseid … töötanud samas firmas kaua”.',
        'Piret: „Üllatavalt sageli peitub just seal uue ameti algus.”',
        'Järeldus: raamatupidajal on nüüd „oma rattatöökoda” — hobist sai töö.',
        'Piret: „täiskasvanu õpib, sest tal on eesmärk. See on suur eelis.”',
        'Hoiak: „kuu aja pärast on ta loobunud” — Piret ei usu sellesse plaani.',
        'Piret: „vähesed teavad, et töötaja võib võtta õppepuhkust”.',
        'Piret: „rääkige kõigepealt oma tööandjaga”.',
        'Järeldus: „Selles vanuses olete te nagunii” — oota ei tasu, alusta.',
        'Hoiak kogu saates: hirm on suurem takistus kui vanus, nõuanded on konkreetsed (pool tundi päevas, küsi tööandjalt).',
      ])),
      why(B.gaps('035_p_igaps', 'Kuulamine 3: täienda lauseid (8 punkti).', 'Sama intervjuu, kolmandat korda seda ei mängita. Täienda iga lause ühe-kahe sõnaga. Vastust ei ole saates sõna-sõnalt: mõtle, mida nõustaja ütles.', [
        'Nõustaja kõige tavalisemad kliendid on [keskealised|keskealine|keskealised inimesed] inimesed, kes on kaua ühes kohas töötanud.',
        'Esimene küsimus, mille nõustaja esitab, on inimese [hobide|hobi|huvialade|huviala|vaba aja] kohta.',
        'Endisest raamatupidajast on saanud [ettevõtja|rattameister|rattaparandaja|jalgrattaparandaja|rattatöökoja omanik], kes parandab jalgrattaid.',
        'Paljud kardavad, et nad on uue ameti õppimiseks juba liiga [vanad|vana].',
        'Nõustaja soovitab õppida iga päev umbes [30|kolmkümmend] minutit, näiteks bussis.',
        'Töötaja võib õppimiseks saada aastas umbes [kuu|ühe kuu|kuu aega] vaba aega.',
        'Enne kui ise kursuse eest maksad, küsi, kas [tööandja|firma|töökoht] selle kinni maksab.',
        'Karjäärinõustamine on tasuta ka neile, kellel on praegu [töö|töökoht|tööd].',
      ], '', 'full', 'g_read'), [
        'Piret: „neljakümne- kuni viiekümneaastaseid” → keskealised.',
        'Piret: „uurin, millega inimene vabal ajal tegeleb” → hobi, huviala.',
        'Piret: „Täna on tal oma rattatöökoda.” → ettevõtja, rattameister.',
        'Piret: „Ollakse kindlad, et pea enam ei võta.” → kardavad, et on liiga vanad.',
        'Piret: „Pool tundi iga päev” → 30 minutit.',
        'Piret: „kuni kolmkümmend kalendripäeva aastas” → umbes kuu.',
        'Piret: „rääkige kõigepealt oma tööandjaga”.',
        'Piret: „ka neile, kes praegu töötavad” → kellel on töö.',
      ]),
      retire('035_p_listen', 'audit 2026-11-25: an 87-s interview with gap answers copied word for word is B1 level; replaced by 035_p_interview (3.4 min, paraphrased items, inference)'),
      retire('035_p_tf', 'audit 2026-11-25: true/false on the old 87-s interview; replaced by 035_p_igaps (paraphrased gap sentences) on the new interview'),
      PART('035_t_wpart', 'W', { minutes: 25, points: 18, tasks: 2, target: 60, note: 'Kirjutamine 1 (5 minutit, 6 punkti): juhend 3 rida × 0–2 — samad tingimused nagu mooduli külmas alguses. Kirjutamine 2 (umbes 20 minutit, 12 punkti): analüütiline juhend, neli kriteeriumi 0–3. Kontrolli tulemus: kuulamine … / 25 + kirjutamine … / 18 = … / 43. Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi).' }),
      teach(tag(B.writing('035_t_cold', 'Kirjutamine 1: arvamus viie minutiga (6 punkti).', 'Uus väide: „Täiskasvanu peaks iga paari aasta tagant midagi päris uut õppima.” Samad tingimused: 5 minutit, 5–7 lauset, nõus või mitte, põhjus, näide, vastaspoole mõte.', [5, 7], [], 0, 'g_use'), { task: 'W14', harno: 'W2b' }),
      'Mooduli paralleelne lõpuülesanne: samad tingimused ja sama juhis nagu mooduli külmas alguses tunnis b1b2-031 (5 minutit, 5–7 lauset, fraase ega algust ei ole), uus väide. Hinda juhendiga 035_t_coldrubric (3 rida × 0–2 = 6). Võrdle külma alguse lehega: ütle õppijale üks konkreetne areng ja üks järgmine samm. Varasemast materjalist (≈ 20 %): teade 3 (tuludeklaratsioon ja arved — moodul 6, tund 029), teade 6 (Töötukassa karjäärinõustamine — moodul 6, tund 026), intervjuu küsimused 6–7 (õppepuhkus ja tööandja kokkulepe — moodul 6, tund 027 lepingu keel); kirjutamise juhendis loeb ka mooduli 6 ametlik kirjakeel.'),
      keepPlace(teach(B.rubric('035_t_coldrubric', 'Kirjutamine 1: hindamine (6 punkti).', 'Iga rida 0–2 punkti: 0 — ei ole, 1 — osaliselt, 2 — jah.', [
        'Seisukoht esimeses lauses ja põhjus koos näitega (0–2).',
        'Vastaspoole mõte ja vastus sellele; mõte liigub sidenditega (0–2).',
        'Keel: rektsioon kõrvallausega (sõltub sellest, kas …), tingiv kõneviis või allikas õigesti; tunni 031 korduvad vead harvemad (0–2).',
      ]), 'Lühikirjutise juhend (3 rida × 0–2 = 6 punkti) — samad tunnused, mida märkisid tunni 031 külmas ülesandes; nii on algus ja lõpp võrreldavad. Ükski osa ei tohi olla 0 punkti.')),
      tag(B.examWriting('035_t_nextstep', 'Kirjutamine 2: minu õpitee järgmine samm (umbes 160 sõna, 12 punkti).', 'Kirjuta 150–170 sõna. Pealkirja ja algust ei anta.', 'vastus', {
        situation: 'Kursuse ajaveebis kirjutab iga õppija, mida ta järgmisena õpib; teised kursuslased loevad ja küsivad. Võid kasutada tunni 34 kaarti, kuid kirjuta uus tekst.',
        points: ['mida sa järgmisena õpid ja miks just see', 'kuidas sa õpid, et see meelde jääks', 'kes maksab ja mis sulle kuulub', 'mis võib takistada ja mida siis teed'],
        words: [150, 170],
      }), { task: 'W14', harno: 'W2b' }),
      writingRubric('035_t_wrubric', 'Hindamine: tekst (12 punkti).', 'Hinda teksti nelja kriteeriumi järgi (0–3). Sisupunktid: mida ja miks, kuidas õpid, kes maksab ja mis kuulub, takistus ja lahendus. Mooduli keel on grammatika ja ülesehituse kriteeriumi osa: rektsioon kõrvallausega (tund 31), allikas ja kaugus (32), segatud tingimus ja ilma et (33), ametliku teksti kesksõnad ja -mise (34). Kontrolli tulemus = kuulamine … / 25 + kirjutamine 1 … / 6 + kirjutamine 2 … / 12.', true),
      retire('035_d_how', CUT_CONTROL),
      retire('035_d_vocab', CUT_CONTROL),
      retire('035_d_rpart', CUT_CONTROL),
      retire('035_d_read', CUT_CONTROL),
      retire('035_d_mc', CUT_CONTROL),
      retire('035_d_para', CUT_CONTROL),
      retire('035_d_cloze', CUT_CONTROL),
      retire('035_d_bank', CUT_CONTROL),
    ],
    practice: [
      retire('035_p_how', CUT_CONTROL),
      retire('035_p_kpart', CUT_CONTROL),
      retire('035_p_fix', CUT_CONTROL),
      retire('035_p_trans', CUT_CONTROL),
      retire('035_p_notes', 'L1 is now 035_p_clips: six clips of ≤ 45 s, each its own recording heard once (v5 G6, Harno L1)'),
      retire('035_p_self', CUT_CONTROL),
    ],
    transfer: [
      retire('035_t_situation', CUT_CONTROL),
      retire('035_t_product', 'the module product is the writing 035_t_nextstep (v5 §5: one sheet, listening + writing)'),
      retire('035_t_letter', CUT_CONTROL),
      retire('035_t_chart', CUT_STATS),
      retire('035_t_summary', CUT_CONTROL),
      retire('035_t_spart', CUT_CONTROL),
      retire('035_t_present', CUT_CONTROL),
      retire('035_t_debate', CUT_CONTROL),
      retire('035_t_rubric', CUT_CONTROL),
      retire('035_t_self', CUT_CONTROL),
    ],
  },
}, {
  'b1b2-031': 'PROB R→S', 'b1b2-032': 'AVAS L→S', 'b1b2-033': 'LUGE R→W', 'b1b2-034': 'KUUL L→W', 'b1b2-035': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
