// B2 course (B1 → B2 roadmap), module 16 „B2 grammatika integratsioon” (b1b2-076…080), stage B2-.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G25),
// built on the pattern of modules 11–15 (b2/module11.js … b2/module15.js). On the v3 station engine with the v4 task formats.
// The grammar module is not a month of rules: every lesson is a real task with a product, the form is noticed in the input
// and then needed for the product. Module goal (the learner): „Ma kasutan keerukamat eesti keelt päris olukordades:
// kirjutan, miks peaks valima just mind, jutustan oma loo nii, et seda kuulatakse, kirjeldan ja annan nõu lühidalt ning
// annan täpselt edasi, mida teised ütlesid.”
//   Avasta  (4): station 1 — 076 the module's COLD TASK in speech (1 min to think, 1 min to talk, no phrases; module 15
//                measured writing, module 16 measures speaking; its parallel is 080_t_cold, the mock's S1), 077–079 the 5-min
//                „Parandatud versioon” of the previous lesson's draft (data.revisionOf, v6 G16); station 2 the words (10 + 3
//                review words from 3–15 lessons back, data.review, v6 G18), ONE input — listening ≈ 3–3.5 min, 2 voices (076
//                radio advice „Kodu ja raha”, 079 a parents' meeting) or reading ≈ 450–480 words with ≥ 3 inference
//                questions (077 „Esimest korda Eestis: mis üllatab?”, 078 a pool's guide with house rules and two reviews) —
//                and one scheme (076, 079) or the exam corner (077 R1, 078 R2a).
//   Harjuta (4): the rule box (B1 one-line review, B2 step, one L1-contrast line „Vene keeles …”), one form task of 10
//                items that PRODUCES the rule box's bold forms (the choice is left open, the hint is the meaning or the
//                dictionary form, never the answer; v6 G15), one second task (076 7 pairs to join, 078 8 shorter sentences,
//                079 7 reports — open, the teacher checks; 077 the module's one pronunciation corner, intonation: emphasis at
//                the start), and the 10-min DRAFT of the home text in class.
//   Kasuta  (5): station 4 the main task — four types, one each (v6 G17): 076 phone (the owner calls back, hidden
//                information), 077 narrative (the radio story contest), 078 infogap (a friend's first visit to the pool),
//                079 mediation (tell the neighbour what was really said) — each with an „Abikaart” and a „Lisaväljakutse”
//                (data.support / data.stretch, v6 G24); the EXIT 30–60 s of speech in the main task's skill (v6 G14); the
//                self-check with 3 criteria rated 0–1–2 and one own sentence; the home text (finish the draft, ~140 / ~180
//                words, 1-min voice message, „Harjuta → moodul 16”); the analytic Harno B2 rubric with a borderline sample
//                (v5 G10).
//   076 case    „Kaks tuba, nelikümmend huvilist: miks peaks omanik valima just sinu?”  radio (L3)    kuigi, juhul kui, seetõttu, mistõttu   phone
//   077 game    „Minu esimene kord Eestis: lugu, mida raadio tahab kuulda”             reading (R1)  word order: verb second, emphasis       narrative
//   078 infogap „Esimest korda ujulas: mida reeglileht tegelikult ütleb?”              reading (R2a) -v, -tav, -nud, -tud, des-form          infogap
//   079 facts   „Mida koosolekul tegelikult öeldi? Kuulujutt, fakt ja viisakas palve”  meeting (L4)  sõnul, olevat, otsustati, saaksite      mediation
//   080 exam    Vahehindamine 4 — the full Harno B2 mock (L1–L4, R1, R2a, R2b, R3, R4, W1, W2a, S1, S2) on lessons 61–80
//               (docs/COURSE_FINAL_SHAPE_B2.md: full mocks 020 / 040 / 060 / 080 / 089 / 090 — 060 became a short control in
//               module 12, 080 stays the full mock). v6 repairs: S1 is the true parallel of 076's spoken cold task
//               (080_t_cold, same conditions, new statement of the same type), the interview of L3 is ≈ 3 min (080_p_listenb,
//               v6 §2 g: a B2 control's recording ≥ 150 s, gap answers partly paraphrased), every recording has its play
//               count and is locked (v5 G6), the thresholds are named one way (Harno 60 %, KeeleSepp 70 % / 80 %, no part 0
//               points; v5 G11, v6 G21); ≈ 20 % of the items come from earlier modules (teacher note „Varasemast”).
// Real network (v6 G25): the link task 076_t_mail (a real ad on kv.ee, a 3-item task — the page was not opened by the
// author), peer exchange 077_t_post (a classmate reads the story: two stars, a wish and a question), media log 079_t_mail
// („Minu eesti keele võrgustik”, ERR). Mediation 079; peer feedback round in every draft. Texts are adapted learning texts
// („KeeleSepp õppetekst”) without exact statistics (owner 2026-11-25: the 7 % / 400–650 € market figures and the „Kas
// teadsid?” boxes are gone); the law on the move to Estonian-medium schooling (079) is kept as the real frame. People in the
// recordings are invented and not the course cast (docs/COURSE_CAST.md); no dictation.
// Module 15's last draft (the summary for the newsletter, 074) is revised in 076's home task (three marked sentences into
// „Minu vead” in Harjuta): station 1 of 076 holds the cold task (the same decision as modules 11–15).
// Kept: lesson ids, titles, topics, v4 formats and the archetypes {KIRJ L→W, RÄÄK R→S, LUGE R→W, PROJ L→S} (V5); the v4
// lessons of 2026-11-19 are kept below as V4 and every block that is not on a v6 sheet is taken from there with retire()
// (hidden, id and learners' answers kept, old explanations in OLD_WHY). A kept id keeps its block type. Audio (owner
// 2026-11-30): no mp3 is overwritten — the longer recordings have new ids 076_d_radiob, 079_d_meetingb, 080_p_listenb; the
// old blocks stay hidden with their old files.
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, extension, homeTask, purpose, station } from '../stationBlocks.js';

// a talk with the teacher as the partner, done in the lesson (engine/inLesson.js), not a home recording
const inLesson = (block) => ({ ...block, inLesson: true });
// the lesson's grammar as the small subtitle under the title on every sheet
const grammar = (text) => ({
  discover: { label: '1 Avasta', slot: 1, subtitle: text },
  practice: { label: '2 Harjuta', slot: 2, subtitle: text },
  transfer: { label: '3 Kasuta', slot: 3, subtitle: text },
});
// the home task card at the end of every lesson
const homework = (id, items) => B.phrasebank(id, [['Kodutöö', items]]);
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 16. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// nobody has to tell a real story from his own life
const OWN_OR_INVENTED = 'Võid rääkida oma, tuttava või väljamõeldud loo.';

export const MODULE = { id: 'b1b2-module-16', course: 'b2', title: 'B2 grammatika integratsioon', level: 'B2-', design: 'v3-stations', template: 'v4' };

// an exam part header carries the goal of its part: b2/lessonGoals.test.js asks every non-text block of a B2 sheet for one
// of the lesson's goals, and the header has none of its own (B.examPart: goal '')
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// L1 as on the exam: every short clip is its own recording (tools/listening-audio, `questions[i].script`, one play
// button a clip); the block's transcript stays the whole text the teacher reads
const perClip = (block) => {
  const clips = String(block.data.transcript).split('\n').map((line) => line.replace(/^[^:]{1,20}:\s*/, '').trim()).filter(Boolean);
  return { ...block, data: { ...block.data, questions: block.data.questions.map((q, i) => ({ ...q, script: clips[i] })) } };
};

// the v4 lessons of 2026-11-19 („task-based”): the source of every block that is not on a v6 sheet
const V4 = {
  'b1b2-076': {
    title: 'Kaks tuba, nelikümmend huvilist: miks peaks omanik valima just sinu?',
    phases: grammar('Keel: liitlause ja sidendid — kuigi, ehkki, samal ajal kui, juhul kui, seetõttu, mistõttu; tegusõna kohe pärast seetõttu ja pärast kõrvallauset'),
    format: 'case',
    topic: 'home',
    canDo: 'Ma kirjutan korteri omanikule 160–200-sõnalise tutvustava kirja, miks sobin üürnikuks, ja lepin telefonis tingimused kokku; seon põhjuse, vastanduse, tingimuse, aja ja tagajärje vähemalt kuue sidendiga (kuigi, ehkki, samal ajal kui, juhul kui, seetõttu, mistõttu).',
    teacherPage: {
      goal: 'Кейс: 40 желающих на одну квартиру. Радиосовет маклера, связки (kuigi, juhul kui, seetõttu …), выбор сильной фразы, звонок хозяйки и договорённость; письмо W1 — дома.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б (устал или слабый): крючок и 1 вопрос; станция 2 — радио один раз, 4 пропуска из 7; станция 3 — правило и 4 строки; станция 4 — три пары фраз из шести и звонок хозяйки только с одним сомнением.',
      hook: '«Объявление: двухкомнатная квартира, 520 евро, свободна с марта. Хозяйка просит: „Напишите пару предложений о себе”. За первый день ей написали 40 человек. Какое твоё первое предложение?» Ученик отвечает сразу, вы — после него. «Я бы написал только „Квартира ещё свободна?”» — тоже честный ответ: радио на станции 2 объяснит, почему так не работает.',
      plan: [
        '0–3: крючок — первое предложение письма хозяйке, ученик отвечает сразу',
        '3–10: станция 1 — разговор: как я нашёл своё жильё, что для меня важно, как ищут жильё там, где я вырос',
        '10–25: станция 2 — слова (2 мин), радиосовет маклера дважды, 7 пропусков (L3b); «Kas teadsid?» о рынке аренды 2026',
        '25–37: станция 3 — заметить в радио kuigi / juhul kui / seetõttu → правило → 7 пар предложений соединить связкой',
        '37–52: станция 4 — шесть пар начала письма: какую фразу хозяйка запомнит; хозяйка звонит — договориться о просмотре и двух условиях',
        '52–64: «Kui aega jääb» — игра «три объявления, один выбор»',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: письмо хозяйке 160–200 слов (W1), запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Радио (тексты свои, маклер Тийна Оя — учебная): ERR, «Tudengitele sobivaid kortereid on turul vähem ja üürihinnad kõrgemad» (август 2026): предложение квартир примерно на 7 % меньше, чем в 2025 г., при том же спросе (Karl-Villiam Vaserik, Uus Maa), одно- или двухкомнатная квартира 400–650 € в месяц, в общежитии TalTech 150 студентов в очереди. Советы о письме (кто ты, почему эта квартира, честно о собаке и ребёнке) — общая практика, не закон; о залоге и договоре этот урок не говорит (это было в модуле 4).',
      groups: 'Станция 1 — в парах. Радио — каждый сам, сверка в паре. Станция 4: фразы — каждый сам, потом спорим, почему; звонок: один — арендатор, второй — хозяйка с вашей карточкой, потом смена. В 1:1 хозяйка — вы.',
      errors: [
        '«Kuigi mul on koer, aga ta on vaikne» → «Kuigi mul on koer, on ta vaikne» (после kuigi-предложения нет aga; главное предложение начинается с глагола).',
        '«Seetõttu ma otsin uut kodu» → «Seetõttu otsin ma uut kodu» (после seetõttu, seega глагол сразу вторым).',
        '«Juhul kui te soovite, ma saadan …» → «Juhul kui soovite, saadan …» (после придаточного — сначала глагол).',
        '«Samal ajal, kui …» — запятая не нужна внутри связки: «samal ajal kui» пишется без запятой, запятая — перед всей связкой.',
      ],
      notes: [
        'Формат — кейс: реальный рынок аренды, реальная задача. Никто не обязан рассказывать о своих доходах: «у меня стабильная работа» можно сказать о выдуманной ситуации. Студенту — комната или общежитие; пенсионеру — переезд ближе к детям; маме — квартира рядом со школой или садиком; уставшему после смены — «как написать коротко и чтобы ответили».',
        'Обратная связь, 2–3 цели: глагол сразу после seetõttu и после придаточного; нет aga после kuigi / ehkki; связка по смыслу (juhul kui — условие, samal ajal kui — время и контраст, mistõttu — следствие).',
      ],
    },
    discover: [
      station(B.text('076_d_hook', 'Kirjuta omanikule', 'Kuulutus: kahetoaline korter, 520 eurot kuus, vaba märtsist. Omanik palub: „Kirjutage paar lauset endast.” Esimese päevaga kirjutas talle 40 huvilist. Mis on sinu esimene lause? Ütle kohe.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('076_d_talk', 'Kodu otsimine minu elus.', `Vasta ja too näide. ${OWN_OR_INVENTED}`, [
        'Kuidas sa oma praeguse kodu leidsid?',
        'Mis on sulle kodu valides kõige tähtsam?',
        'Kuidas otsitakse korterit seal, kus sa üles kasvasid?',
      ], [150, 210], ['Leidsin oma kodu …', 'Mulle sobib kodu, kus …, sest …', 'Seal, kus ma üles kasvasin, …']), 'Sinu enda kogemus on kirja esimene materjal.'), { task: 'S11', fluency: true }),
      'Üks-ühele: räägi ka ise, kuidas sa kodu leidsid. Ära küsi palka ega üüri suurust. Lõpus ütle üks sõna, mida õpilane vajas (üürima, kuulutus, üürileandja).')),
      station(tag(B.vocab('076_d_vocab', 'Enne kuulamist: sõnad.', ['üürima — снимать (жильё)', 'üürileandja — арендодатель', 'üürnik — квартиросъёмщик', 'kuulutus — объявление', 'sobima — подходить', 'usaldusväärne — надёжный', 'tutvustama — представлять', 'tingimus — условие', 'kuigi — хотя', 'juhul kui — в случае если']), { topic: ['üürnik', 'üürileandja'] }), 2, 15),
      teach(tag(purpose(B.listening('076_d_radio', 'Raadionõuanne: kuidas kirjutada üürileandjale.', 'Enne kuulamist arva, mis lünka tuleb. Kuula kaks korda ja kirjuta igasse lünka 1–2 sõna.', [
        'Saatejuht: Hea üürikorteri leidmine on jälle raskem. Stuudios on kinnisvaramaakler Tiina Oja. Tiina, mis turul toimub?',
        'Tiina: Tänavu on üürikortereid pakkumisel umbes seitse protsenti vähem kui eelmisel aastal, kuid huvilisi on sama palju. Seetõttu saab hea kuulutus juba esimesel päeval kümneid kirju. Ühe- või kahetoaline korter maksab suuremates linnades tavaliselt nelisada kuni kuussada viiskümmend eurot kuus.',
        'Saatejuht: Mida omanik kirjast otsib?',
        'Tiina: Kolme asja: kes sa oled, miks sa just seda korterit tahad ja kas sinuga on lihtne. Kuigi kiri peab olema lühike, ei tohi see olla ainult „Tere, kas korter on veel vaba?”. Sellisele kirjale omanik tavaliselt ei vastagi.',
        'Saatejuht: Aga kui mul on koer või väike laps?',
        'Tiina: Ütle see kohe ausalt ja lisa lahendus. Näiteks: koer on täiskasvanud ja harjunud korteris elama. Juhul kui omanik soovib, võib lepingusse lisada tingimuse. Ehkki see võib mõne omaniku eemale peletada, säästab ausus mõlema aega.',
        'Saatejuht: Ja viimane nõuanne?',
        'Tiina: Kirjuta nagu inimene, mitte nagu ankeet. Seo laused kokku: mitte „Ma töötan. Mul on palk. Ma olen rahulik.”, vaid „Kuna töötan kolmandat aastat samas kohas, on mu sissetulek kindel.” Samal ajal kui teised saadavad ühe rea, saadad sina pildi endast.',
      ], [
        'Tiina sõnul on tänavu üürikortereid pakkumisel umbes [seitse|7] protsenti vähem kui mullu.',
        'Ühe- või kahetoaline korter maksab tavaliselt nelisada kuni [kuussada viiskümmend|650] eurot kuus.',
        'Omanik tahab kirjast teada, kes sa oled, miks just see korter ja kas sinuga on [lihtne].',
        'Kirjale „Kas korter on veel vaba?” omanik Tiina sõnul tavaliselt [ei vastagi|ei vasta].',
        'Koerast või väikesest lapsest tuleb omanikule kirjutada kohe [ausalt].',
        'Kui oled kohe aus, säästad Tiina sõnul mõlema [aega].',
        'Tiina soovitab kirjutada nagu inimene, mitte nagu [ankeet].',
      ], 'g_read'), 'Kuuled, mida omanik kirjast päriselt otsib — see on sinu kirja plaan.'), { voice: 'interview', task: 'L04' }),
      'Kuulamise tsükkel: 1) prognoos pliiatsiga; 2) esimene kuulamine — „Mis on Tiina kolm küsimust?”; 3) teine — lüngad; 4) „Milline nõuanne on sinu jaoks uus?” Kui õpilasel ei ole koera ega last, küsi: „Mis võiks omanikku sinu puhul muretsema panna?” (töö öösel, õppimine, kolimine sügisel).'),
      B.know('076_d_know', ['2026. aasta augustis oli üliõpilastele sobivaid üürikortereid pakkumisel umbes seitse protsenti vähem kui aasta varem, kuigi huvilisi oli sama palju. Ühe- või kahetoaline korter maksis 400–650 eurot kuus. Tallinna Tehnikaülikooli ühiselamu kohta ootas järjekorras 150 tudengit, kuigi varasematel aastatel järjekorda praktiliselt ei olnud.'], 'ERR, „Tudengitele sobivaid kortereid on turul vähem ja üürihinnad kõrgemad” (august 2026)', 'Kas teadsid? Üüriturg 2026'),
    ],
    practice: [
      station(B.notice('076_p_notice', 'Märka: kuigi kiri peab olema lühike, ei tohi …', [
        'Raadiost: **Kuigi** kiri peab olema lühike, **ei tohi** see olla ainult üks rida · **Seetõttu saab** hea kuulutus kümneid kirju · **Juhul kui** omanik soovib, võib lisada tingimuse · **Samal ajal kui** teised saadavad ühe rea, **saadad** sina pildi endast',
        '**Vastandus**: **kuigi / ehkki** + kõrvallause (ehkki on kirjalikum) — pärast seda ei tule sõna „aga”. **Põhjus**: **kuna** lause alguses, **sest** pärast pealauset.',
        '**Tingimus**: **juhul kui** on täpsem ja ametlikum kui „kui”: **Juhul kui** maja on vaikne, sobib see ka öösel töötajale.',
        '**Aeg ja vastandus korraga**: **samal ajal kui**: Samal ajal kui linnas on kõik kallis, on äärelinnas korterid odavamad.',
        '**Tagajärg**: **seetõttu / seega** + kohe tegusõna: Seetõttu **on** mul kiire. · **…, mistõttu** + kõrvallause samas lauses: Korter on kesklinnas, mistõttu auto pole vajalik.',
        '**Sõnajärg**: kui kõrvallause on ees, algab pealause tegusõnaga: Kuigi korter on väike, **on** see valge ja vaikne.',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.transformation('076_p_link', 'Kirja laused kokku.', 'Ühenda kaks lauset antud sidendiga. Alusta antud sõnadega ja pane tegusõna õigele kohale.', [
        ['Mul on väike koer. Ta on vaikne ja harjunud korteris elama.', 'Kuigi …', 'Kuigi mul on väike koer, on ta vaikne ja harjunud korteris elama.'],
        ['Töötan samas kohas kolmandat aastat. Minu sissetulek on kindel.', 'Kuna …', 'Kuna töötan samas kohas kolmandat aastat, on minu sissetulek kindel.|Kuna ma töötan samas kohas kolmandat aastat, on mu sissetulek kindel.'],
        ['Te soovite soovitust. Ma saadan eelmise omaniku telefoninumbri.', 'Juhul kui …', 'Juhul kui soovite soovitust, saadan eelmise omaniku telefoninumbri.|Juhul kui te soovite soovitust, saadan eelmise omaniku telefoninumbri.'],
        ['Praegune korter müüakse maha. Ma otsin uut kodu.', 'Praegune korter …, mistõttu …', 'Praegune korter müüakse maha, mistõttu ma otsin uut kodu.|Praegune korter müüakse maha, mistõttu otsin ma uut kodu.'],
        ['Mu laps käib lähedal koolis. See asukoht sobib meile hästi.', 'Mu laps käib lähedal koolis. Seetõttu …', 'Mu laps käib lähedal koolis. Seetõttu sobib see asukoht meile hästi.|Mu laps käib lähedal koolis. Seetõttu sobib meile see asukoht hästi.'],
        ['Otsin korterit. Samal ajal elan ajutiselt sõbra juures.', 'Samal ajal kui …', 'Samal ajal kui otsin korterit, elan ajutiselt sõbra juures.|Samal ajal kui ma otsin korterit, elan ajutiselt sõbra juures.'],
        ['Majas ei ole lifti. Teine korrus sobib ka minu emale.', 'Ehkki …', 'Ehkki majas ei ole lifti, sobib teine korrus ka minu emale.|Ehkki majas lifti ei ole, sobib teine korrus ka minu emale.'],
      ], 'full', 'g_notice'), 'Seotud laused näitavad omanikule mõtlevat inimest, mitte ankeeti.'), { task: 'G05' }),
      'Pärast iga rida küsi: „Mis seos siin on: vastandus, põhjus, tingimus, aeg või tagajärg? Kus on tegusõna?” Ridadel 1, 3, 6 ja 7 algab pealause tegusõnaga; real 5 tuleb tegusõna kohe pärast seetõttu. Lisaküsimus: „Kirjuta üks lause oma kirja jaoks sõnaga juhul kui.”'),
    ],
    transfer: [
      station(teach(tag(purpose(B.cloze('076_t_draft', 'Kirja mustand: vali sidend.', 'See on ühe üürniku kiri omanikule. Vali igasse lünka sidend, mis teeb mõtte selgeks.', 'Kiri omanikule', [
        'Tere, proua Tamm!',
        'Kirjutan teile kuulutuse pärast, {*kuna|kuigi|samal ajal kui|juhul kui} otsin kodu endale ja oma pojale. Töötan meditsiiniõena lähedal haiglas, {*mistõttu|kuigi|ehkki|juhul kui} sobib teie korteri asukoht meile väga hästi.',
        'Mul on üks väike koer. {*Kuigi|Kuna|Seetõttu|Juhul kui} ta on alles kolmeaastane, on ta rahulik ja harjunud korteris elama. {*Juhul kui|Kuigi|Mistõttu|Samal ajal kui} soovite, võite temaga enne tutvuda.',
        '{*Samal ajal kui|Seetõttu|Kuigi|Mistõttu} otsin uut kodu, elan ajutiselt õe juures. {*Seetõttu|Kuigi|Ehkki|Juhul kui} saaksin kolida juba märtsi alguses.',
        '{*Ehkki|Kuna|Seetõttu|Mistõttu} mul ei ole eelmise üürileandja soovitust paberil, võin anda teile tema telefoninumbri. Oleksin tänulik, kui saaksin korterit sel nädalal vaadata.',
        'Lugupidamisega\nSvetlana Petrova',
      ].join('\n\n'), 'g_read'), 'Mustand näitab, kuidas üks sidend muudab kirja selgeks — ja annab sulle kodutöö näidise.'), { task: 'R03' }),
      'Nagu eksami lugemise osas 3 (seal 12 lünka ja neli valikut): õpilane loeb kõigepealt terve lause ja ütleb, mis seos on vaja: põhjus, vastandus, tingimus, aeg või tagajärg. Pärast küsi: „Mis teeb Svetlana kirjast hea kirja?” (kes ta on, miks see korter, aus koera kohta, pakkumine, viisakas palve). Kasuta 5 minutit, siis kõne.'), 4, 15, { final: 'negotiate' }),
      teach(tag(purpose(B.rolecards('076_t_call', 'Omanik helistab: leppige tingimused kokku.', 'Omanik luges sinu kirja ja helistab. Tal on kaks kahtlust. Lepi temaga kokku, millal sa korterit vaatad ja millistel tingimustel üürid.',
        'Olukord: sa kirjutasid omanikule, ta helistab tagasi; tal on veel kümme huvilist.\nSinu eesmärk: lepi kokku vaatamise aeg ja kaks tingimust, mis sobivad mõlemale.\nPiirang: ole aus ja seo laused sidenditega (kuigi, juhul kui, seetõttu).',
        'Omaniku kaart on õpetajal: tema kahtlused ja üks pakkumine.',
        ['Kuigi …, …', 'Juhul kui teile sobib, …', 'Seetõttu …', 'Samal ajal kui …', 'Kas me võiksime kokku leppida, et …?'], ['Mul on üks kahtlus: …', 'Mis saab siis, kui …?', 'Olgu, ma olen nõus, kui …']), 'Tulemus: sul on vaatamise aeg ja kaks tingimust, millega oled sina ja omanik rahul.'), { task: 'S04', level: 4, harno: 'S2' }),
      'Eksaminurk (S2): eksamil jõuab paar olukorras ühise lahenduseni ja reageerib teise mõttele. Õpetaja kaart (omanik, 62, elab samas majas). Kahtlused ükshaaval: 1) „Te kirjutasite, et võib-olla kolite sügisel. Ma tahaksin vähemalt aastast lepingut.” 2) „Eelmine üürnik jättis nõud ja prahi maha. Kuidas ma tean, et teiega nii ei juhtu?” 3) Vaatamine sobib ainult homme kell 12 (õpilane on tööl — ta peab pakkuma teise aja). Pakkumine, kui õpilane küsib: „Kui toote kaasa eelmise omaniku kontakti, võime lepingu kohe sõlmida.” Õnnestunud, kui õpilane vastab mõlemale kahtlusele sidendiga (kuigi …, juhul kui …), pakub oma aja ja te lepite kokku kaks tingimust.'),
      extension(teach(tag(purpose(B.speaking('076_t_more', 'Mäng: kolm kuulutust, üks valik', 'Õpetaja loeb ette kolm kuulutust. Vali üks ja põhjenda sidenditega, miks just see ja millise tingimusega oleksid nõus.', [
        'Millise korteri valid ja miks?',
        'Mis on iga korteri suurim puudus?',
        'Millise tingimusega oleksid nõus kallima korteriga?',
      ], [120, 180], ['Kuigi … on odavam, …', 'Juhul kui …, valin …', 'Samal ajal kui …', 'Seetõttu …']), 'Mäng näitab, kuidas sidendid aitavad otsust selgelt põhjendada.'), { task: 'S12', level: 4 }),
      'Kui aega jääb (12 min). Loe ette: A) 480 eurot, üks tuba kesklinnas, 4. korrus ilma liftita; B) 560 eurot, kaks tuba, bussiga 25 minutit kesklinna, lemmikloomad lubatud; C) 450 eurot, kaks tuba, remont pooleli, omanik elab kõrval. Pärast valikut esita üks vastuväide („Aga lift?”, „Aga buss hommikul?”). Punkt iga sidendi eest, mis on õige ja õige sõnajärjega.'), 12),
      tag(exitCheck(purpose(B.gaps('076_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta lünka üks sõna.', [
        'Kuigi korter oli väike ja üür üsna kõrge, [meeldis] see üürnikule kohe. (meeldima, minevik)',
        'Juhul [kui] soovite, saadan teile oma tööandja ja eelmise üürileandja soovituse.',
        'Minu töökoht on maja lähedal. [Seetõttu|Seega] ei vaja ma usaldusväärse üürnikuna autokohta.',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas sidendid ja sõnajärg on käes.')), {}),
      purpose(B.selfcheck('076_t_self', ['Ma räägin, kuidas ma kodu otsin või leidsin.', 'Ma saan raadionõuandest aru, mida üürileandja kirjast otsib.', 'Ma seon laused sidenditega: kuigi, ehkki, samal ajal kui, juhul kui, seetõttu, mistõttu.', 'Ma lepin telefonis tingimused kokku nii, et need sobivad mõlemale.'], 'Kiri plaanitud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.letter('076_t_letter', 'Kodus: kiri korteri omanikule.', 'Kirjuta kodus omanikule 160–200 sõna: kes sa oled, miks just see korter, mis võib omanikku muretsema panna, sinu lahendus ja palve korterit vaadata. Kasuta vähemalt kuut sidendit.', 'Tere, …!', 'Lugupidamisega\n(sinu nimi), telefon …', [160, 200]), 'Omanik näeb sinu kirjast inimest, kellega on lihtne kokku leppida.')), { task: 'W13', main: true, level: 4 }),
      tag(homeTask(purpose(B.speaking('076_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: milline on sinu unistuste kodu ja millise tingimusega oleksid nõus vähemaga.', [
        'Mis peab sinu kodus kindlasti olema ja miks?',
        'Millest oleksid nõus loobuma, juhul kui hind on parem?',
      ], [60, 120]), 'Õpetaja kuulab, kas sidendid ja tegusõna koht on õiged.')), { task: 'S15' }),
      homework('076_t_homework', ['1. Kiri omanikule, 160–200 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-077': {
    title: 'Minu esimene kord Eestis: lugu, mida raadio tahab kuulda',
    phases: grammar('Keel: sõnajärg — tegusõna teisel kohal (Siis nägin ma …), pealause pärast kõrvallauset (Kui ma sauna astusin, oli …), rõhk lause alguses (Alles hiljem sain ma aru …)'),
    format: 'game',
    topic: 'culture',
    canDo: 'Ma loen teksti Eesti tavadest, mis uustulnukaid üllatavad, ja jutustan raadio lugude võistlusel 1–2 minutit oma esimesest korrast (saunas, jaanipäeval, laulupeol või mujal) nii, et tegusõna on õigel kohal ja tähtis info on lause alguses või lõpus.',
    teacherPage: {
      goal: 'Игра: соревнование историй с учителем. Текст темы о том, что удивляет новичков в Эстонии (R1), порядок слов и акцент, рассказ на радиоконкурс 1–2 минуты.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: игра «правда или выдумка» и 1 вопрос; станция 2 — только 4 вопроса, текст дома; станция 3 — правило и 4 строки; станция 4 — запись один раз и рассказ 1 минута без жюри.',
      hook: 'Расскажите две короткие истории о своём «первом разе» (в Эстонии или в другой стране): одна правда, другая выдумка. Ученик задаёт два вопроса и угадывает. Если угадал — очко ученику, если нет — вам. Затем его очередь: «Что тебя удивило в Эстонии в первый раз?» Счёт ведите до конца урока.',
      plan: [
        '0–5: крючок — две истории учителя, правда или выдумка, первое очко',
        '5–15: станция 1 — разговор: что удивило меня в Эстонии, где и когда это было, что я понял',
        '15–30: станция 2 — слова (2 мин), прогноз карандашом по 7 вопросам, текст темы «Esimest korda Eestis: mis üllatab?», проверка прогноза (R1)',
        '30–42: станция 3 — заметить в тексте порядок слов → правило → 7 предложений истории с ошибкой порядка слов исправить',
        '42–57: станция 4 — история прошлогоднего победителя (6 пропусков, L3), затем рассказ ученика на радиоконкурс, вы — жюри, потом наоборот',
        '57–69: «Kui aega jääb» — дебаты по карточкам: привыкать к местным обычаям или сохранять свои',
        '69–76: проверка на выходе, «Ma oskan …», итог игры',
        '76–83: домашнее задание: история 180–200 слов на сайт конкурса, запись 1 минуты, слова',
        '83–90: запас',
      ],
      sources: 'Текст темы (свой): UNESCO, «Smoke sauna tradition in Võromaa» — в списке нематериального наследия с 2014 г. (9.COM); традиция праздников песни и танца стран Балтии — шедевр нематериального наследия UNESCO с 2003 г. (в списке с 2008 г.); праздник песни и танца «Iseoma» прошёл 3–6 июля 2025 г. в Таллинне (Laulu- ja Tantsupeo SA); 23 июня — Võidupüha, государственный праздник и выходной (Pühade ja tähtpäevade seadus). Прыжки через костёр «на счастье и здоровье» — народный обычай. Рассказ победителя (Ольга) — учебный.',
      groups: 'Станция 1 — в парах. Текст — каждый сам, сверка в паре. Станция 4: каждый рассказывает свою историю, остальные — жюри с карточкой оценки (3 очка: порядок слов, акцент, конец истории). В 1:1 вы рассказываете свою историю тоже, ученик — жюри.',
      errors: [
        '«Siis ma nägin …» → «Siis nägin ma …» (после обстоятельства в начале глагол вторым).',
        '«Kui ma astusin saunast välja, kõik naabrid seisid aias» → «Kui ma saunast välja astusin, seisid kõik naabrid aias» (в придаточном глагол ближе к концу; главное — с глагола).',
        '«Alles hiljem ma sain aru» → «Alles hiljem sain ma aru» (выделенное слово в начале — глагол сразу за ним).',
        '«Keegi rääkis minuga mitte» → «Keegi ei rääkinud minuga» (отрицание — ei перед глаголом).',
      ],
      notes: [
        'Формат — игра: счёт учитель — ученик идёт весь урок (крючок, прогноз, станция 3 — очко за каждое верное предложение, конкурс историй). Проигрывать учителю не стыдно, это игра.',
        'История может быть выдуманной или не об Эстонии («первый раз в другой стране», «первый день на новой работе»). Пенсионеру — первая поездка, первая работа; студенту — первый день в университете; маме — первый визит к семейному врачу с ребёнком; уставшему — короткая версия на 1 минуту.',
        'Обратная связь, 2–3 цели: глагол вторым после времени и места; главное предложение после придаточного — с глагола; самое важное — в конец или в начало с alles / isegi.',
      ],
    },
    discover: [
      station(B.text('077_d_hook', 'Mäng: tõsi või välja mõeldud?', 'Õpetaja jutustab kaks lühikest lugu oma esimesest korrast. Üks on tõsi, teine välja mõeldud. Küsi kaks küsimust ja arva ära. Siis räägi sina.'), 1, 15),
      inLesson(teach(tag(purpose(B.speaking('077_d_talk', 'Minu esimene kord.', `Vasta ja too näide. ${OWN_OR_INVENTED}`, [
        'Mis sind Eestis esimesel aastal üllatas?',
        'Millal ja kus see juhtus?',
        'Mida sa sellest õppisid?',
      ], [150, 210], ['Esimesel aastal üllatas mind …', 'Siis nägin ma …', 'Alles hiljem sain aru, et …']), 'Sinu üllatus on tunni loo esimene mustand.'), { task: 'S07', fluency: true }),
      'Õpetaja kaks lugu (näide): 1) „Esimest korda suitsusaunas Võrumaal jäi mu selg nõest mustaks ja keegi ei öelnud mulle midagi.” (tõsi) 2) „Jaanilaupäeval hüppasin üle lõkke ja kaotasin kinga tulle.” (välja mõeldud). Kasuta oma päris lugusid, kui saad. Lõpus ütle üks sõna, mida õpilane vajas (üllatama, piinlik, harjuma).')),
      station(tag(B.vocab('077_d_vocab', 'Enne lugemist: sõnad.', ['tava — обычай', 'traditsioon — традиция', 'suitsusaun — баня по-чёрному', 'leil — пар (в бане)', 'lõke — костёр', 'laulupidu — праздник песни', 'üllatama — удивлять', 'piinlik — неловко', 'vaikus — тишина', 'harjuma — привыкать']), { topic: ['suitsusaun'] }), 2, 15),
      B.topicOpener('077_d_open', 'Moodul 16. Esimest korda Eestis: mis üllatab?', [
        'Uude riiki kolides ei ole kõige raskem sageli keel, vaid tavad, mida keegi ette ei ütle. Kohalikud ei pane neid tähelegi, sest nad on nendega üles kasvanud. Uustulnukas aga seisab esimest korda saunas, jaanitule ääres või laulupeo väljakul ega tea, mis on viisakas ja mis mitte. Just sellistest hetkedest sünnivad lood, mida räägitakse veel aastaid hiljem.',
        'Paljude jaoks algab Eesti kultuur saunast. Võrumaa suitsusauna traditsioon kanti 2014. aastal UNESCO inimkonna vaimse kultuuripärandi nimekirja. Sellisel saunal puudub korsten, nii et ruum on enne pesemist tundide kaupa suitsu täis ja seinad on tahmast mustad. Saunas ollakse sageli alasti, vihtlemiseks kasutatakse kasevihta ja leili visatakse nii palju, kui kõik jaksavad. Pärast leili joostakse järve või talvel lumme. Eestlase jaoks on see puhkus, uustulnukale esimesel korral paras katsumus.',
        'Teine suur üllatus on jaanipäev. Kahekümne kolmas juuni on võidupüha ja vaba päev, õhtul süüdatakse üle Eesti jaanilõkked ja paljud linlased sõidavad maale. Linnad jäävad nii tühjaks, et mõni uustulnukas arvab, et midagi on juhtunud. Lõkke ääres süüakse, lauldakse ja hüpatakse üle tule, sest vana uskumuse järgi toob see õnne ja tervist.',
        'Kolmas kogemus, millest räägitakse aastaid, on laulupidu. Laulu- ja tantsupeo traditsioon on alates 2003. aastast UNESCO vaimse kultuuripärandi meistriteos koos Läti ja Leeduga. 2025. aasta juulis laulsid ja tantsisid Tallinnas taas kümned tuhanded inimesed. Paljud, kes on seda näinud, ütlevad, et alles laulukaare all said nad aru, miks on laul eestlastele nii tähtis.',
        'Kõik üllatused ei ole aga pidulikud. Bussipeatuses seistakse üksteisest kaugel, võõrale naeratatakse harva ja vaikus vestluse keskel ei ole piinlik. Poes ei küsi müüja, kuidas sul läheb, ja naaber võib aastaid ainult noogutada. Esimesel aastal tundub see paljudele külmusena. Hiljem harjutakse ja mõni hakkab vaikust isegi hindama, sest selle taga on sageli lugupidamine, mitte ükskõiksus.',
        'Selles moodulis kasutad keerukamat eesti keelt päris olukordades: kirjutad, miks peaks valima just sind, jutustad oma loo, kirjeldad ja juhendad lühidalt ning annad täpselt edasi, mida teised ütlesid.',
      ], 'UNESCO, Võromaa suitsusaunakombestik inimkonna vaimse kultuuripärandi nimekirjas (2014); UNESCO, Balti riikide laulu- ja tantsupidude traditsioon (2003, nimekirjas 2008); Laulu- ja Tantsupeo SA, laulu- ja tantsupidu „Iseoma” (2025); pühade ja tähtpäevade seadus', [
        'Milline neist tavadest üllatas sind kõige rohkem või üllataks? Miks?',
        'Millised tavad sinu kodumaal või seal, kus sa üles kasvasid, üllataksid eestlast?',
        'Kas vaikus vestluse ajal on sinu jaoks piinlik? Too näide.',
        'Mida peaks uustulnukale Eestis kohe alguses ütlema, et ta ei satuks piinlikku olukorda?',
      ]),
      teach(tag(purpose(B.choice('077_d_facts', 'Arva ja kontrolli: mis uustulnukat üllatab?', 'Enne lugemist arva iga küsimuse vastus pliiatsiga. Siis loe teksti ja vali õige vastus.', [
        ['Miks on uustulnukal teksti järgi raske Eesti tavadega toime tulla?', 'kohalikud ei märka oma tavasid ega räägi neist ette', 'tavadest on Eestis keelatud võõrastega rääkida', 'tavad muutuvad Eestis peaaegu igal aastal', 'uustulnukad ei taha kohalikke tavasid õppida'],
        ['Mis teeb suitsusauna teksti järgi teistsuguseks kui tavaline saun?', 'sellel ei ole korstnat ja ruum on enne suitsu täis', 'seal ei kasutata kunagi kasevihta ega leili', 'seda köetakse ainult elektriga ja väga lühidalt', 'sinna ei tohi minna rohkem kui kaks inimest'],
        ['Mis juhtus teksti järgi Võrumaa suitsusaunaga 2014. aastal?', 'selle traditsioon kanti UNESCO pärandi nimekirja', 'Võrumaal ehitati esimene uus suitsusaun', 'suitsusaunad keelati suuremates linnades', 'suitsusaunad muutusid turistidele tasuliseks'],
        ['Miks võib uustulnukale jaanipäeval tunduda, et midagi on juhtunud?', 'linnad jäävad tühjaks, sest paljud sõidavad maale', 'tänavatel on jaanipäeval palju politseinikke', 'kõik poed on terve nädala jooksul kinni', 'raadios räägitakse ainult ilmahoiatustest'],
        ['Miks hüpatakse vana uskumuse järgi jaanipäeval üle lõkke?', 'see toob hüppajale õnne ja tervist', 'see on Eestis seadusega kohustuslik', 'nii kustutatakse lõke enne ööd ära', 'nii näidatakse, kes on kõige julgem'],
        ['Mida ütlevad paljud, kes on laulupidu oma silmaga näinud?', 'alles seal said nad aru, miks laul on eestlastele tähtis', 'pidu oli neile liiga pikk ja väsitav', 'nad tundsid kõiki laule juba ette', 'nad ei saanud aru, miks seal nii palju inimesi on'],
        ['Kuidas muutub paljude uustulnukate suhtumine eestlaste vaikusesse?', 'alguses tundub vaikus külm, hiljem hakatakse seda hindama', 'vaikusega ei harju uustulnukad kunagi', 'vaikus muutub aastatega aina piinlikumaks', 'vaikus häirib ainult eestlasi endid'],
      ], 'full', 'g_read'), 'Näed, kas sinu pilt Eesti tavadest vastab tekstile — ja leiad oma loo teema.'), { task: 'R13' }),
      'Kõigepealt prognoos pliiatsiga (2 min), siis lugemine, siis kontroll. Iga õige prognoos on mängus punkt õpilasele. Lõpus küsi: „Milline lõik on sinu lugu?”'),
    ],
    practice: [
      station(B.notice('077_p_notice', 'Märka: alles laulukaare all said nad aru', [
        'Tekstist: **Esimesel aastal tundub** see paljudele külmusena · **Hiljem harjutakse** · **alles laulukaare all said** nad aru · **Uude riiki kolides ei ole** kõige raskem keel',
        '**Tegusõna teisel kohal**: kui lause algab aja-, koha- või muu määrusega, tuleb tegusõna kohe teisena ja alus pärast seda: **Hommikul ärkasin ma** vara. · **Saunas viskas** naaber kohe leili.',
        '**Pealause pärast kõrvallauset** algab tegusõnaga: Kui ma bussist **välja tulin**, **sadas** lund.',
        '**Kõrvallauses** (et, kui, kuna, sest järel) sõnajärge ei pöörata: …, kui **ma koju jõudsin** (mitte: kui jõudsin ma koju).',
        '**Rõhk**: rõhutatud sõna lause algusesse, uus ja tähtis info lause lõppu: **Alles hiljem** mõistsin … · **Isegi** vaikust hakkasin hindama. · Laulupeol laulsin **esimest korda elus eesti keeles**. · Võrdle: Laulupidu üllatas mind. → Mind üllatas **laulupidu** (uus info lõpus).',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.errorfix('077_p_order', 'Loo laused enne eetrit.', 'Igas loo lauses on sõnajärje viga. Kirjuta lause õigesti.', [
        ['Kolmekümneaastasena ma nägin esimest korda lund.', 'Kolmekümneaastasena nägin ma esimest korda lund.|Kolmekümneaastasena nägin esimest korda lund.'],
        ['Jaanipäeval me sõitsime sõprade juurde Saaremaale.', 'Jaanipäeval sõitsime me sõprade juurde Saaremaale.|Jaanipäeval sõitsime sõprade juurde Saaremaale.'],
        ['Kui ma suitsusaunast välja astusin, kõik naabrid seisid aias.', 'Kui ma suitsusaunast välja astusin, seisid kõik naabrid aias.|Kui ma suitsusaunast välja astusin, seisid aias kõik naabrid.'],
        ['Alles kuu aega hiljem ma sain aru, et naaber oli lihtsalt häbelik.', 'Alles kuu aega hiljem sain ma aru, et naaber oli lihtsalt häbelik.|Alles kuu aega hiljem sain aru, et naaber oli lihtsalt häbelik.'],
        ['Bussipeatuses keegi ei rääkinud minuga.', 'Bussipeatuses ei rääkinud minuga keegi.|Bussipeatuses ei rääkinud keegi minuga.'],
        ['Kuigi ma ei mõistnud sõnu, ma hakkasin laulupeol nutma.', 'Kuigi ma ei mõistnud sõnu, hakkasin ma laulupeol nutma.|Kuigi ma sõnu ei mõistnud, hakkasin ma laulupeol nutma.|Kuigi ma ei mõistnud sõnu, hakkasin laulupeol nutma.'],
        ['Kui me kohale jõudsime, jaanilõke oli juba põlenud.', 'Kui me kohale jõudsime, oli jaanilõke juba põlenud.|Kui me kohale jõudsime, oli jaanilõke juba ära põlenud.'],
      ], 'full', 'g_notice'), 'Õige sõnajärg hoiab kuulaja loos: ta teab, mis juhtus kõigepealt ja mis on tähtis.'), { task: 'G06' }),
      'Mäng: iga õige lause on punkt õpilasele, iga vale — punkt õpetajale. Pärast iga rida küsi: „Mis on lause alguses ja kus on tegusõna?” Ridadel 3, 6 ja 7 algab pealause pärast kõrvallauset tegusõnaga; real 5 tuleb eitus ja tegusõna kohe pärast kohta, keegi lõppu.'),
    ],
    transfer: [
      station(tag(purpose(B.listening('077_t_story', 'Eelmise aasta võitja lugu.', 'Raadio lugude võistluse eelmise aasta võitja loeb oma loo ette. Kuula kaks korda ja kirjuta igasse lünka 1–2 sõna.', [
        'Jutustaja: Minu nimi on Olga ja minu esimene kord oli suitsusaunas. Kolisin Eestisse kaheksa aastat tagasi ja töötasin Võrumaal laos. Ühel laupäeval kutsus kolleeg mind koos perega sauna. Kuna ma ei tahtnud viisakusest keelduda, ütlesin kohe jah.',
        'Saun oli metsas järve ääres. Kui me kohale jõudsime, oli see juba mitu tundi köetud. Uksest sisse astudes ei näinud ma alguses midagi, sest seinad olid täiesti mustad. Siis viskas kolleegi isa leili ja mul hakkas kõrvadel nii palav, et istusin kohe põrandale.',
        'Mitte keegi ei naernud. Vanaema ütles ainult, et põrandal ongi kõige parem koht. Pärast sauna jooksid kõik järve, ka mina. Alles hiljem sain aru, et see oli nende peres suur au, sest võõraid nende sauna tavaliselt ei kutsuta. Nüüd käin seal igal talvel.',
      ], [
        'Olga ütles kolleegi kutsele kohe jah, sest ta ei tahtnud viisakusest [keelduda].',
        'Suitsusauna astudes ei näinud Olga alguses midagi, sest seinad olid täiesti [mustad].',
        'Kui kolleegi isa leili viskas, istus Olga kuumuse pärast kohe [põrandale].',
        'Keegi ei naernud ja vanaema ütles, et seal ongi kõige parem [koht].',
        'Alles hiljem mõistis Olga, et kutse oli selles peres suur [au].',
        'Nüüd käib Olga kolleegi pere suitsusaunas igal [talvel].',
      ], 'g_read'), 'Kuuled, kuidas hea lugu on üles ehitatud — algus, üllatus ja see, mida mõistetakse alles hiljem.'), { task: 'L03', harno: 'L3' }), 4, 15, { final: 'present' }),
      teach(tag(purpose(B.rolecards('077_t_contest', 'Lugude võistlus: räägi oma lugu raadios.', 'Räägi raadio lugude võistlusel 1–2 minutit oma esimesest korrast Eestis või mõnes uues kohas. Õpetaja on žürii: ta kuulab, annab punkte ja küsib ühe küsimuse.',
        'Olukord: raadio otsib lugusid teemal „Minu esimene kord”; võitja lugu loetakse eetris ette.\nSinu eesmärk: räägi 1–2 minutit nii, et žürii kuulab lõpuni — kus ja millal, mis juhtus ja mida mõistsid alles hiljem.\nPiirang: alusta vähemalt viit lauset aja või kohaga.',
        'Žürii kaart on õpetajal: kolm punkti ja üks küsimus.',
        ['Esimest korda …', 'Kui ma …, oli …', 'Siis …', 'Alles hiljem sain ma aru, et …'], ['Mis oli kõige raskem hetk?', 'Kas räägiksid sellest hetkest veel?', 'Minu hinnang: …']), 'Tulemus: sinu lugu on valmis — žürii kuulab seda lõpuni ja teab, mis oli sinu jaoks tähtis.'), { task: 'S16', main: true, level: 4 }),
      'Žürii kaart (3 punkti): 1) vähemalt viis lauset algavad aja või kohaga ja tegusõna on teisel kohal; 2) vähemalt üks „Kui …, …” lause, kus pealause algab tegusõnaga; 3) lõpus on mõte, mida mõisteti alles hiljem (alles, isegi). Seejärel räägi sina oma lugu ja õpilane on žürii. Mängu võidab see, kellel on lõpuks rohkem punkte. Kui õpilasel ei ole lugu Eestist, sobib esimene päev uuel tööl, uues koolis või teises riigis.'),
      extension(teach(tag(purpose(B.rolecards('077_t_more', 'Arutelu: kohaneda või jääda oma tavade juurde?', 'Vali kaart A või B. Arutage 6 minutit ja jõudke ühise seisukohani: mida peaks uustulnuk kohalikest tavadest üle võtma ja mida võib jätta.',
        'Kaart A (kohaneda). Argumendid: kes käib suitsusaunas, viskab leili, istub jaanilõkke ääres ja käib laulupeol, leiab kiiremini sõpru ja keele; kohalikud tavad aitavad mõista eestlaste vaikust ja huumorit; lastel on koolis lihtsam. Lisa oma näide.',
        'Kaart B (oma tavad alles). Argumendid: oma pühad ja keel annavad kindlustunnet; kahel kultuuril elav laps on rikkam; Eesti seadus lubab koolis ka oma emakeele ja kultuuri õpet. Lisa oma näide.',
        ['Minu seisukoht on, et …', 'Kui ma esimest korda suitsusauna või laulupeole …, sain aru …', 'Kohalik traditsioon …', 'Alles hiljem …'], ['Ma saan aru, aga …', 'Kas võiksime kokku leppida, et …?', 'Ühine seisukoht võiks olla …']), 'Arutelu näitab, et oskad oma loost kasvanud seisukohta kaitsta ja kompromissini jõuda.'), { task: 'S17', level: 4 }),
      'Kui aega jääb (12 min). Kui õpilane valis A, mängi B ja vastupidi. Tavad ei ole „õiged” ega „valed” — vaidleme valikute üle, mitte inimeste üle. Õnnestunud, kui õpilane esitab kaks argumenti näitega (sobib tema enda lugu), alustab vähemalt kahte lauset aja- või kohamäärusega, reageerib kaks korda sinu mõttele ja te jõuate ühise seisukohani (näiteks: „Proovida tasub kõike, oma tavad jäävad ka alles”).'), 12),
      tag(exitCheck(purpose(B.gaps('077_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta lünka üks sõna õiges vormis.', [
        'Kui ma esimest korda hommikul linnabussi astusin, [oli] seal täiesti vaikne. (olema)',
        'Alles teise aasta kevadel [hakkasin] ma eestlaste vaikust tõeliselt mõistma. (hakkama)',
        'Jaanilaupäeval [sõitsime] me kogu perega maale, et jaanilõkke ääres istuda. (sõitma)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas tegusõna on õigel kohal.')), {}),
      purpose(B.selfcheck('077_t_self', ['Ma räägin, mis mind Eestis või uues kohas üllatas.', 'Ma saan aru tekstist Eesti tavade kohta ja kontrollin oma oletusi.', 'Ma panen tegusõna õigele kohale: pärast aega ja kohta teisena, pärast kõrvallauset esimesena.', 'Ma jutustan 1–2 minutit loo, mida teised kuulavad lõpuni.'], 'Lugu räägitud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.writing('077_t_write', 'Kodus: lugu võistluse kodulehele.', 'Kirjuta kodus oma lugu 180–200 sõna raadio kodulehele: kus ja millal, mis juhtus ja mida mõistsid alles hiljem. Alusta viit lauset aja või kohaga ja pane tegusõna teisele kohale.', [14, 18], ['esimest korda', 'siis', 'kui', 'alles hiljem'], 3, 'g_use'), 'Sinu lugu jõuab kirjas ka nende kuulajateni, kes raadiot ei kuulnud.')), { task: 'W05', level: 4 }),
      tag(homeTask(purpose(B.speaking('077_t_home', 'Kodus: salvesta oma lugu.', 'Salvesta oma lugu raadio jaoks, 1–2 minutit.', [
        'Mis oli sinu loos kõige tähtsam hetk?',
        'Mida sa alles hiljem mõistsid?',
      ], [60, 180]), 'Õpetaja kuulab, kas tegusõna on õigel kohal ja tähtis info lõpus.')), { task: 'S15' }),
      homework('077_t_homework', ['1. Lugu võistluse kodulehele, 180–200 sõna (ülesanne lehel).', '2. Salvesta oma lugu, 1–2 minutit (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-078': {
    title: 'Esimest korda ujulas: mida reeglileht tegelikult ütleb?',
    phases: grammar('Keel: kesksõnad ja des-vorm — kehtiv pilet, lukustatav kapp, kogenud ujuja, pestud keha; duši all käies, saunas istudes'),
    format: 'infogap',
    topic: 'health',
    canDo: 'Ma saan aru ujula või spordikeskuse kodukorrast ja arvustustest, annan sõbrale nõu, kuidas esimest korda minna, ja kirjutan 180–200-sõnalise arvustuse spordikohast; kasutan kesksõnu (-v, -tav, -nud, -tud) ja des-vormi, et kirjeldus oleks lühike ja täpne.',
    teacherPage: {
      goal: 'Инфообмен: правила бассейна (R2a) и два отзыва; причастия -v / -tav / -nud / -tud и des-форма; совет другу, который идёт в бассейн первый раз; отзыв — дома.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; станция 2 — правила и 4 вопроса из 7; станция 3 — правило и 4 строки; станция 4 — один отзыв и совет другу только по двум его проблемам.',
      hook: '«В эстонских школах начальное обучение плаванию обязательно. Какая часть учеников сегодня сдаёт тест на 200 метров: каждый четвёртый, примерно половина или почти все? А ты умеешь плавать?» Ответ — примерно половина (ERR, 2026). Не умеешь плавать — нормальный ответ: многие взрослые не научились в школе.',
      plan: [
        '0–3: крючок — какая часть учеников сдаёт тест по плаванию, ученик отвечает сразу',
        '3–10: станция 1 — разговор: где я научился плавать, где я сейчас двигаюсь, что смутило меня в новом спортивном месте',
        '10–25: станция 2 — слова (2 мин), правила бассейна (шесть разделов A–F), 7 вопросов друга → раздел (R2a); «Kas teadsid?» о плавании в школе',
        '25–37: станция 3 — заметить в правилах причастия и des-форму → правило → 7 предложений отзыва: причастие или des-форма',
        '37–52: станция 4 — два отзыва о том же бассейне; друг (учитель) спрашивает совета: у него свой план и свои страхи, ученик даёт три совета (S2)',
        '52–64: «Kui aega jääb» — решение: кому из четырёх отдать бесплатное место на курсе плавания',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: отзыв о спортивном месте 180–200 слов, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'Правила бассейна и отзывы — учебные тексты по типичным правилам эстонских бассейнов (мыться без купальника, шапочка, дети до 10 лет — со взрослым). Факт: ERR / Vikerraadio, «Ujula kaugus koolist mõjutab laste ujumisoskust» (2026): начальное обучение плаванию обязательно, но тест (200 м, комплексный) сдаёт примерно половина учеников; Eesti Ujumisliit хочет, чтобы плавать умели около 90 % учеников 1–3 классов; результат зависит от расстояния до бассейна; многие взрослые не научились плавать в школе, спрос на курсы для взрослых большой.',
      groups: 'Станция 1 — в парах. Правила — каждый сам, сверка в паре. Станция 4: настоящий инфообмен — у одного правила и отзывы, у другого карточка друга (план и страхи), не показывать друг другу. В 1:1 друг — вы.',
      errors: [
        '«Ostud pilet» → «ostetud pilet» (-tud: что сделано; от ostma — ostetud).',
        '«Lukustav kapp» → «lukustatav kapp» (-tav: что можно запереть; -v: что само делает — kehtiv pilet).',
        '«Duši all käides vesi on soe» → «Duši all käies peseb inimene …» (у des-формы и предложения один деятель).',
        '«Kogenenud treener» → «kogenud treener» (-nud от kogema: kogenud).',
      ],
      notes: [
        'Формат — инфообмен: у ученика правила и отзывы, у учителя — план и страхи друга. Тема телесная (мыться без купальника): говорим спокойно и по-деловому, это правило гигиены, а не стыд. Ученику, который не ходит в бассейн, — спортзал, каток или лыжная трасса: те же правила, те же причастия.',
        'Пенсионеру — аквааэробика и скидки; маме — бассейн с ребёнком; студенту — спортклуб университета; уставшему после смены — сауна после работы.',
        'Обратная связь, 2–3 цели: -tud / -tav / -v / -nud по смыслу; des-форма с тем же деятелем; короткое описание вместо придаточного.',
      ],
    },
    discover: [
      station(B.text('078_d_hook', 'Arva ära', 'Eesti koolides on ujumise algõpe kohustuslik. Kui suur osa õpilastest läbib praegu 200-meetrise ujumise testi: iga neljas, umbes pool või peaaegu kõik? Ja kas sina oskad ujuda? Ütle kohe.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('078_d_talk', 'Vesi ja liikumine minu elus.', `Vasta ja too näide. ${OWN_OR_INVENTED}`, [
        'Kus ja kuidas sa ujuma õppisid, kui õppisid?',
        'Kus sa praegu liigud või sporti teed?',
        'Mis ajas sind uues spordikohas segadusse?',
      ], [150, 210], ['Ma õppisin ujuma …', 'Praegu käin …', 'Esimest korda …']), 'Sinu kogemus näitab, mida esimest korda tulnud inimene vajab.'), { task: 'S02', fluency: true }),
      'Üks-ühele: vastus on „umbes pool” (ERR, 2026). Räägi ka ise. Ära küsi tervise ega keha kohta. Lõpus ütle üks sõna, mida õpilane vajas (riietusruum, ujumismüts, kapp).')),
      station(tag(B.vocab('078_d_vocab', 'Enne lugemist: sõnad.', ['ujula — бассейн (здание)', 'bassein — бассейн (ванна)', 'riietusruum — раздевалка', 'pesema — мыть', 'kapp — шкафчик', 'kehtiv — действующий', 'lubatud — разрешённый', 'keelatud — запрещённый', 'arvustus — отзыв', 'algaja — начинающий']), { topic: ['riietusruum'] }), 2, 15),
      B.text('078_d_rules', 'Linna ujula kodukord (lühendatud)', '**A** Ujulasse pääseb kehtiva pileti või kuukaardiga. Kassast ostetud pilet kehtib kaks tundi, kuukaart terve kalendrikuu. Ujula on avatud iga päev kella seitsmest kümneni õhtul.\n\n**B** Riided, jalanõud ja kotid jäetakse riietusruumis lukustatavasse kappi. Kapi võtit kantakse kogu aeg randmel. Kaotatud võtme eest tuleb maksata viis eurot.\n\n**C** Enne basseini minekut pestakse end duši all ilma ujumisriieteta. Pestud keha hoiab vee puhtana ja kloori on vaja vähem.\n\n**D** Basseinis on ujumismüts kohustuslik kõigile. Pikad juuksed seotakse kinni. Mütsi saab osta infoletist.\n\n**E** Alla kümneaastane laps ujub ainult koos täiskasvanuga. Sügavas osas ujuvad ainult ujuda oskavad inimesed, algajad jäävad madalasse ossa või ujuvad treeneriga.\n\n**F** Basseini ääres joostes võib märjal põrandal kukkuda. Klaaspudelid ja toit on basseinialal keelatud, joogivett saab infoletist.'),
      teach(tag(purpose(B.table('078_d_match', 'Sõbra küsimused ja kodukord.', 'Sõber küsib sinult. Leia iga küsimuse jaoks kodukorra lõik (A–F), kus on vastus. Üks lõik sobib kahele küsimusele.', 'Küsimus, Lõik', [
        '1. Kas ma võin oma vee klaaspudelis kaasa võtta? | [F]',
        '2. Kuhu ma oma telefoni ja jope panen? | [B]',
        '3. Kas ma pean enne vette minekut pesema? | [C]',
        '4. Mu tütar on kaheksa. Kas ta võib üksi ujuda? | [E]',
        '5. Kui kaua mu pilet kehtib? | [A]',
        '6. Mul on lühikesed juuksed. Kas mütsi on ikka vaja? | [D]',
        '7. Ma ei oska hästi ujuda. Kuhu ma minna võin? | [E]',
      ], 'g_read'), 'Leiad kiiresti õige reegli — nii saad sõbrale kindla vastuse anda.'), { task: 'R14' }),
      'Nagu eksami lugemise osas 2a (seal 8 väidet): õpilane joonib lõigus alla sõna, mis vastuse annab (klaaspudelid, kapp, duši all). Küsimus 7: sügavasse ossa ainult ujuda oskavad, algajad madalasse ossa.'),
      B.know('078_d_know', ['Ujumise algõpe on Eesti koolides kohustuslik, kuid 200-meetrise ujumise testi läbib praegu ainult umbes pool õpilastest. Eesti Ujumisliit soovib, et ujuda oskaks umbes 90 protsenti 1.–3. klassi lastest. Tulemus sõltub palju sellest, kui kaugel on kool ujulast. Paljud täiskasvanud ei õppinud koolis ujuma ja täiskasvanute kursuste järele on suur nõudlus.'], 'ERR, „Ujula kaugus koolist mõjutab laste ujumisoskust” (2026)', 'Kas teadsid? Ujumisoskus Eestis'),
    ],
    practice: [
      station(B.notice('078_p_notice', 'Märka: kehtiv pilet, pestud keha', [
        'Kodukorrast: **kehtiva** pileti · kassast **ostetud** pilet · **lukustatavasse** kappi · **pestud** keha · ujuda **oskavad** inimesed · basseini ääres **joostes**',
        '**-v** = mis teeb või toimib (tegev, olevik): kehtiv pilet (pilet, mis kehtib), **kasvav** järjekord, **töötav** ema.',
        '**-tav** = mida saab või tuleb teha (umbisikuline): lukustatav kapp (kapp, mida saab lukustada), **loetav** kiri, **pestav** riie.',
        '**-nud** = kes on midagi teinud: **kogenud** ujuja, **külmunud** käed · **-tud** = mida on tehtud: ostetud pilet, **kaotatud** võti.',
        '**des-vorm** = samal ajal kui tegija teeb midagi: duši all **käies**, saunas **istudes**, riietusruumis **olles**. Tegija on sama mis lauses: Saunas istudes **jõin** ma vett. (Mitte: Saunas istudes oli vesi külm.)',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.gaps('078_p_short', 'Arvustus lühemaks.', 'Kirjuta sulgudes olev tegusõna kesksõna või des-vormina, nii et lause jääb lühike ja selge.', [
        'Riietusruumi [unustatud] rätik oli järgmisel päeval infoletis alles. (unustama)',
        'Pool tundi [ujunud] mees läks otse sooja sauna. (ujuma)',
        'Algajatele [soovitatav] kursus toimub hommikuti kella seitsmest. (soovitama)',
        'Kassa ees [ootavad] inimesed võivad vahepeal istuda pingil. (ootama)',
        'Duši alla [minnes] võta oma šampoon ja rätik kaasa. (minema)',
        '[Ujudes] unustasin kõik oma mured ja päeva väsimuse. (ujuma)',
        'Internetist [ostetud|ostetav] pilet on kassas müüdavast odavam. (ostma)',
      ], '', 'full', 'g_notice'), 'Lühike lause teeb arvustuse loetavaks — lugeja leiab kiiresti, mis on tähtis.'), { task: 'G02', harno: 'R3' }),
      'Eksaminurk (R3): eksamil on tekst ja 12 lünka, kus vorm või väljend tuleb valida lause järgi. Pärast iga rida küsi: „Kas tegija teeb ise (-v, -nud) või tehakse temaga midagi (-tav, -tud)? Kas see toimub samal ajal (des)?” Real 7 sobivad mõlemad: ostetud (juba ostetud) ja ostetav (mida ostetakse). Lisaküsimus: „Kirjelda üht kohta, kus sa käid, ühe kesksõnaga.”'),
    ],
    transfer: [
      station(tag(purpose(B.reading('078_t_reviews', 'Kaks arvustust samast ujulast.', 'Loe arvustusi ja vasta igale küsimusele 1–3 sõnaga.', 'Kaks arvustust samast ujulast', '★★★★★ „Puhas ja rahulik ujula. Soojendatud väikeses basseinis on lastega mõnus ja kogenud treenerid aitavad ka täiskasvanuid, kes alles õpivad ujuma. Hommikul kella seitsmest üheksani on vett palju ja inimesi vähe. Saunas istudes saab vaadata aknast parki.” — Kaja, 41\n\n★★☆☆☆ „Riietusruum on kitsas ja õhtuti on kõik lukustatavad kapid kinni. Kassast ostetud pilet maksab 9 eurot, internetist ostes 7. Seda ei öelnud mulle keegi! Saun on hea, kuid see suletakse juba kell 21, kuigi ujula on avatud kella kümneni.” — Andrus, 28', [
        ['Mis ajal on arvustuste järgi kõige parem ujumas käia?', 'hommikul|hommikuti|varahommikul'],
        ['Kellele sobib Kaja arvates eriti hästi väike soojendatud bassein?', 'lastele|lastega peredele|lastega'],
        ['Mis võib juhtuda inimesega, kes tuleb ujulasse õhtul?', 'kapp ei ole vaba|kõik kapid on kinni|kappe pole'],
        ['Mitu eurot säästab, kui ostab pileti internetist?', 'kaks eurot|2 eurot|kaks|2'],
        ['Kui kaua on ujula veel lahti pärast sauna sulgemist?', 'üks tund|tund|1 tund|tunni'],
      ], 'g_read'), 'Arvustustest saad infot, mida kodukorras ei ole — hinnad ja parimad ajad.'), { task: 'R15', level: 3 }), 4, 15, { final: 'advise' }),
      teach(tag(purpose(B.rolecards('078_t_info', 'Infolünk: sõber läheb esimest korda ujulasse.', 'Sinu sõber (õpetaja) läheb homme esimest korda ujulasse ja küsib sinult kohvipausil nõu. Sul on kodukord ja arvustused, temal on oma plaan. Küsi, mida ta vajab, ja anna nõu.',
        'Olukord: sul on lehel kodukord (A–F) ja kaks arvustust; sõbra plaani sa ei tea.\nSinu eesmärk: saa teada, millal, kellega ja miks ta läheb ning mida ta kardab, ja anna kolm nõuannet, mis talle päriselt sobivad.\nPiirang: kirjelda lühidalt — kasuta vähemalt kolme kesksõna või des-vormi.',
        'Sõbra kaart on õpetajal: tema plaan ja mured.',
        ['Millal sa minna tahad?', 'Internetist ostetud pilet …', 'Duši all käies …', 'Soovitan …, sest …', 'Lapsega ujudes …'], ['Ma mõtlesin minna …', 'Aga mis siis, kui …?', 'Kas see on kohustuslik?']), 'Tulemus: sõber teab, millal minna, mida kaasa võtta ja mida karta pole vaja.'), { task: 'S05', level: 4 }),
      'Infolünk: sinu käes on info, mida õpilasel ei ole. Õpetaja kaart (sõber). Plaan: homme kell 18.30, koos 7-aastase pojaga, pärast tööd (töö lõpeb kell 18). Mured, ütle ükshaaval: 1) „Mul ei ole ujumismütsi, mul on lühikesed juuksed.” (D: kohustuslik) 2) „Kas ma pean tõesti duši all ilma ujumisriieteta pesema? Mulle on see piinlik.” (C: jah — see on hügieeni reegel; rahulik selgitus) 3) „Poeg tahab ise ujuda, ta ütleb, et oskab.” (E: alla 10 aasta ainult koos täiskasvanuga) 4) „Kui palju pilet maksab?” (arvustus: kassast 9, internetist 7 eurot) 5) Kui õpilane küsib aja kohta: õhtul on kapid kinni → nädalavahetuse hommik. Õnnestunud, kui õpilane küsib vähemalt kolm küsimust, annab kolm nõuannet koos põhjusega ja kasutab kolme kesksõna või des-vormi.'),
      extension(teach(tag(purpose(B.speaking('078_t_more', 'Otsusta: kellele tasuta ujumiskursus?', 'Linn pakub täiskasvanute ujumiskursusele 20 tasuta kohta, soovijaid on sada. Õpetaja loeb ette neli soovijat. Otsusta, kes kohad saavad, ja põhjenda.', [
        'Kellele sa koha annaksid ja miks?',
        'Kellele mitte ja kuidas sa seda talle viisakalt ütleksid?',
        'Mis peaks olema kursuse reegel, et tasuta kohalt ära ei jäädaks?',
      ], [120, 180], ['Ujuda mitteoskav lapsevanem …', 'Algajatele mõeldud kursus …', 'Kursusele registreerunud inimene …', 'Puudumise korral …']), 'Otsus näitab, et oskad kaaluda ja põhjendada, kellele piiratud võimalus antakse.'), { task: 'S14', level: 4 }),
      'Kui aega jääb (12 min). Neli soovijat: 1) 35-aastane isa, kelle kaks last käivad suvel järve ääres; 2) 68-aastane pensionär, arst soovitas ujumist seljavalu vastu; 3) 22-aastane tudeng, kes tahab päästjaks õppida; 4) 45-aastane naine, kes ei õppinud koolis ujuma, sest ujula oli kaugel. Õnnestunud, kui õpilane põhjendab iga otsust, kasutab kolme kesksõna või des-vormi ja sõnastab ühe reegli (näiteks: kahe põhjuseta puudumise järel antakse koht järgmisele).'), 12),
      tag(exitCheck(purpose(B.gaps('078_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta lünka üks sõna õiges vormis.', [
        'Treeneri [kirjutatud] harjutuste kava ripub riietusruumi seinal. (kirjutama)',
        'Kitsas riietusruumis [olles] hoia oma kapi võtit kogu aeg randmel. (olema)',
        'Algajatele [mõeldud] hommikusel kursusel on bassein madal ja vesi soe. (mõtlema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas kesksõna ja des-vorm on käes.')), {}),
      purpose(B.selfcheck('078_t_self', ['Ma räägin, kus ja kuidas ma liigun või ujun.', 'Ma leian kodukorrast kiiresti reegli, mis vastab küsimusele.', 'Ma kasutan kesksõnu ja des-vormi: kehtiv, lukustatav, kogenud, ostetud, duši all käies.', 'Ma annan sõbrale nõu, mis sobib just tema plaaniga.'], 'Nõu antud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.writing('078_t_review', 'Kodus: arvustus spordikohast.', 'Kirjuta kodus 180–200-sõnaline arvustus spordikohast, mida tunned: mis seal on, mis on hea, mis segab ja kellele sa seda soovitad. Kasuta vähemalt viit kesksõna või des-vormi.', [14, 18], ['soovitan', 'kuid', 'kokkuvõttes'], 2, 'g_use'), 'Sinu arvustus aitab järgmist külastajat, kes tuleb sinna esimest korda.')), { task: 'W05', main: true, level: 4 }),
      tag(homeTask(purpose(B.speaking('078_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: kirjelda kohta, kus sa liigud või puhkad, nii et sõber leiab sinna ja teab reegleid.', [
        'Kus see koht on ja mis seal on?',
        'Mida peab esimest korda tulnud inimene teadma?',
      ], [60, 120]), 'Õpetaja kuulab, kas kesksõnad ja des-vorm on õiged.')), { task: 'S15' }),
      homework('078_t_homework', ['1. Arvustus spordikohast, 180–200 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-079': {
    title: 'Mida koosolekul tegelikult öeldi? Kuulujutt, fakt ja viisakas palve',
    phases: grammar('Keel: kõneviis funktsiooni järgi — allikaga ja kaudne kõne (direktori sõnul …, kursus olevat …), umbisikuline (otsustati, lepiti kokku), tingiv palve (Kas te saaksite …?)'),
    format: 'facts',
    topic: 'family',
    canDo: 'Ma saan aru lastevanemate koosolekust, eristan fakti ja kuulujuttu, annan teiste sõnad täpselt edasi (direktori sõnul …, väidetavalt olevat …) ning räägin naabrile 1–2 minutit, mis otsustati, ja esitan koolile viisaka palve tingivas kõneviisis.',
    teacherPage: {
      goal: 'Анализ фактов: родительское собрание о переходе на эстонский язык обучения (L4), слух против факта; источник, -vat, безличная форма, вежливая просьба; рассказ соседу и продукт модуля.',
      core: [1, 3, 4], alt: 2,
      short: 'План Б: крючок и 1 вопрос; станция 2 — запись один раз, 4 утверждения из 7; станция 3 — правило и 4 строки; станция 4 — рассказ соседу 1 минута без нового слуха; продукт — дома.',
      hook: '«В родительском чате написали: „Слышала, что со следующего года родной язык в школе вообще не будут преподавать!” Что ты делаешь: пересылаешь дальше, спрашиваешь, откуда информация, или пишешь в школу? Голосуй и скажи почему.» Ответ закона — на станции 2: если у 10 учеников один родной язык, школа даёт уроки языка и культуры.',
      plan: [
        '0–3: крючок — слух в родительском чате, ученик голосует',
        '3–10: станция 1 — разговор: на каком собрании я был, откуда я беру информацию, верил ли я слуху',
        '10–25: станция 2 — слова (2 мин), запись собрания дважды, 7 утверждений «верно / неверно» (L4); «Kas teadsid?» о законе 2022 г.',
        '25–37: станция 3 — заметить: direktori sõnul, otsustati, -vat, Kas te saaksite → правило → 7 предложений передать',
        '37–52: станция 4 — сообщения соседки, которая не пришла; зайти к ней и рассказать 1–2 минуты: три факта с источником, один слух опровергнут, одна просьба к школе; «Minu B2 tekstimapp»',
        '52–64: «Kui aega jääb» — ролевая игра: остановить слух вежливо',
        '64–72: проверка на выходе, «Ma oskan …», разбор 3 ошибок',
        '72–80: домашнее задание: сводка для родителей 160–200 слов, запись 1 минуты, слова',
        '80–90: запас',
      ],
      sources: 'ERR, «Riigikogu kiitis heaks eestikeelsele õppele ülemineku» (12.12.2022): 62 за, 16 против; детские сады, 1 и 4 классы — с 2024/2025 учебного года, основная школа — до 2029/2030 учебного года (Haridus- ja Teadusministeerium), 12 класс — 2032/2033; если у не менее 10 учеников один родной или домашний язык, им положено обучение языку и культуре; учителя — эстонский на уровне C1 как квалификационное требование с 1.08.2024. Собрание, школа, директор, курсы для родителей, помощь по средам — учебные (типичные меры школ), это сказано ученику как пример.',
      groups: 'Запись — каждый сам, сверка в паре. Станция 4: один рассказывает «соседке», второй — соседка с вашей карточкой (новый слух); потом смена. В 1:1 соседка — вы.',
      errors: [
        '«Direktor sõnul …» → «Direktori sõnul …» (kelle sõnul — родительный падеж).',
        '«Kursus olevat tasuta, ütles direktor» — если источник надёжный и назван, -vat не нужен: «Direktori sõnul on kursus tasuta».',
        '«Me otsustati» → «Otsustati» или «Me otsustasime» (в безличной форме нет подлежащего).',
        '«Saatke mulle!» к учителю → «Kas te saaksite mulle saata …?» (условное наклонение = вежливость).',
      ],
      notes: [
        'Формат — анализ фактов: что сказано, кем, и чем это подтверждено. Тема чувствительная для русскоязычных семей. Мы не спорим, хорош ли переход; мы учимся точно передавать, что сказано, и отличать факт от слуха. Скажите это в начале урока.',
        'Ученику без детей: «соседка попросила тебя сходить вместо неё» — роль та же; пенсионеру — внук; студенту — младший брат или собрание курса; уставшему после смены — сосед тоже работает в смену, он поймёт.',
        'Обратная связь, 2–3 цели: kelle sõnul + источник; -vat только для непроверенного; Kas te saaksite …? вместо приказа.',
      ],
    },
    discover: [
      station(B.text('079_d_hook', 'Hääleta', 'Vanemate vestlusgrupis kirjutati: „Kuulsin, et järgmisest aastast emakeelt koolis enam üldse ei õpetata!” Mida sa teed: jagad edasi, küsid, kust see info pärit on, või kirjutad koolile? Hääleta kohe ja ütle, miks.'), 1, 10),
      inLesson(teach(tag(purpose(B.speaking('079_d_talk', 'Koosolekud ja kuulujutud minu elus.', `Vasta ja too näide. ${OWN_OR_INVENTED}`, [
        'Millisel koosolekul sa viimati käisid?',
        'Kust sa saad infot oma lapse, maja või töö kohta?',
        'Kas oled kunagi uskunud kuulujuttu, mis osutus valeks?',
      ], [150, 210], ['Viimati käisin …', 'Infot saan …', 'Kord kuulsin, et …']), 'Sinu kogemus näitab, kui kiiresti kuulujutt levib.'), { task: 'S09', fluency: true }),
      'Üks-ühele: ütle alguses: „Me ei arutle, kas üleminek on hea või halb; me harjutame täpselt edasi andma, mida öeldi.” Räägi ka ise. Lõpus ütle üks sõna, mida õpilane vajas (koosolek, kuulujutt, allikas).')),
      station(tag(B.vocab('079_d_vocab', 'Enne kuulamist: sõnad.', ['koosolek — собрание', 'lapsevanem — родитель', 'otsus — решение', 'kuulujutt — слух', 'allikas — источник', 'kinnitama — подтверждать', 'üleminek — переход', 'õppekeel — язык обучения', 'emakeel — родной язык', 'palve — просьба']), { topic: ['õppekeel', 'kuulujutt'] }), 2, 15),
      teach(tag(purpose(B.examListen('079_d_meeting', 'Lastevanemate koosolek: mida direktor ütles?', 'Kuula koosoleku lõiku kaks korda. Otsusta iga väite kohta: õige või vale.', 'truefalse', [
        'Direktor: Tere õhtust, head lapsevanemad! Alustan kõige tähtsamast. Nagu teate, otsustas Riigikogu kahe tuhande kahekümne teise aasta detsembris, et Eesti koolid lähevad järk-järgult üle eestikeelsele õppele. Lasteaiad ning esimene ja neljas klass alustasid juba kahe tuhande kahekümne neljanda aasta sügisel. Põhikoolis peavad kõik klassid õppima eesti keeles kahe tuhande kahekümne üheksanda aasta sügisest.',
        'Lapsevanem: Vestlusgrupis kirjutati, et emakeelt enam üldse ei õpetata. Kas see on tõsi?',
        'Direktor: Ei ole. Seadus ütleb, et kui vähemalt kümnel õpilasel on sama emakeel või kodukeel, saavad nad keele- ja kultuuriõpet. Meie koolis alustame sellega oktoobris, kaks korda nädalas.',
        'Lapsevanem: Aga kui laps ei saa matemaatikast eesti keeles aru?',
        'Direktor: Selleks on meil kaks lahendust. Esiteks on igal kolmapäeval pärast tunde õpiabi, kus õpetaja seletab teemat uuesti ja aeglasemalt. Teiseks otsustati õpetajate koosolekul, et uued sõnad saadetakse koju kakskeelse sõnastikuna, et ka vanemad saaksid aidata.',
        'Lapsevanem: Kas lapsevanematele on ka kursusi?',
        'Direktor: Jah. Koostöös linnaga algab novembris kooli majas tasuta eesti keele kursus lapsevanematele, kohti on kakskümmend. Registreerida saab klassijuhataja kaudu kuni järgmise reedeni.',
        'Lapsevanem: Ja kas see vastab tõele, et kõik õpetajad vahetatakse välja?',
        'Direktor: Ei. Enamik meie õpetajaid on vajaliku keeleeksami juba teinud ja kolm õpetajat õpivad praegu. Ja veel üks palve: kui kuulete midagi, mis teid muretsema paneb, küsige otse minult või klassijuhatajalt. Kuulujutud levivad kiiremini kui tõde.',
      ], [
        ['Direktori sõnul otsustas Riigikogu eestikeelsele õppele ülemineku 2022. aasta detsembris.', true],
        ['Esimene ja neljas klass alustavad direktori sõnul eestikeelset õpet alles järgmisel sügisel.', false],
        ['Direktor kinnitas vestlusgrupi kuulujuttu, et emakeelt koolis enam ei õpetata.', false],
        ['Emakeele ja kultuuri tunnid algavad selles koolis oktoobris kaks korda nädalas.', true],
        ['Õpiabi tunnid on koolis igal kolmapäeval hommikul enne esimest tundi.', false],
        ['Õpetajate koosolekul otsustati saata uued sõnad koju kakskeelse sõnastikuna.', true],
        ['Direktori sõnul peavad õpetajad, kes alles õpivad, koolist lahkuma.', false],
      ], 'g_read'), 'Kuuled ise, mida koosolekul öeldi — ja saad kuulujutule vastata faktiga.'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Eksaminurk (L4): eksamil on 12 väidet ja intervjuu kahe inimesega. Enne kuulamist joonib õpilane väidetes alla võtmesõnad (millal? kes? mitu?). Pärast küsi iga vale väite kohta: „Mida tegelikult öeldi?” — see on tunni grammatika: „Direktori sõnul …”.'),
      B.know('079_d_know', ['Riigikogu võttis eestikeelsele õppele ülemineku seaduse vastu 12. detsembril 2022 (62 poolt, 16 vastu). Lasteaiad ning 1. ja 4. klass läksid eesti keelele üle 2024/2025. õppeaastal, põhikool lõpetab ülemineku 2029/2030. õppeaastaks ja 12. klass 2032/2033. õppeaastal. Kui vähemalt kümnel õpilasel on sama emakeel või kodukeel, on neil õigus keele- ja kultuuriõppele.'], 'ERR, „Riigikogu kiitis heaks eestikeelsele õppele ülemineku” (12.12.2022); Haridus- ja Teadusministeerium, üleminek eestikeelsele õppele', 'Kas teadsid? Üleminek eestikeelsele õppele'),
    ],
    practice: [
      station(B.notice('079_p_notice', 'Märka: direktori sõnul, otsustati, kas te saaksite', [
        'Koosolekult: **kirjutati**, et emakeelt **ei õpetata** · **otsustati** õpetajate koosolekul · uued sõnad **saadetakse** koju · kas see vastab tõele, et õpetajad **vahetatakse** välja?',
        '**Kes ütles?** Info koos usaldusväärse allikaga: **direktori sõnul** algab kursus novembris · **direktor ütles, et** kursus algab novembris.',
        '**Kaudne kõneviis (-vat)** = kuuldud, kontrollimata: Söökla **olevat** remondis. · Buss **väljuvat** varem. · Eitus: **ei olevat**, **ei väljuvat**.',
        '**Umbisikuline** = tegija pole tähtis, tähtis on otsus: koosolekul **otsustati**, **lepiti kokku**, nimekiri **saadetakse** reedel.',
        '**Tingiv viisakas palve**: **Kas te saaksite** …? · **Oleksin tänulik, kui** … · **Kas oleks võimalik** …? (Mitte käsk: „Saatke!”)',
      ], 'full'), 3, 12),
      teach(tag(purpose(B.transformation('079_p_report', 'Ütle edasi nii, nagu see oli.', 'Kirjuta lause ümber antud vormis: allikaga, kaudses kõneviisis, umbisikuliselt või viisaka palvena. Alusta antud sõnadega.', [
        ['Direktor: „Õpiabi on igal kolmapäeval.”', 'Direktori sõnul …', 'Direktori sõnul on õpiabi igal kolmapäeval.|Direktori sõnul on igal kolmapäeval õpiabi.'],
        ['Vestlusgrupis kirjutati: „Vanemate kursus on tasuline.” (sa ei ole kindel)', 'Vanemate kursus …', 'Vanemate kursus olevat tasuline.'],
        ['Keegi ütles poes: „Järgmisest kuust koolibussi enam ei ole.” (sa ei ole kindel)', 'Järgmisest kuust …', 'Järgmisest kuust koolibussi enam ei olevat.|Järgmisest kuust ei olevat koolibussi enam.'],
        ['Koosolekul me otsustasime, et klassiõhtu on mais.', 'Koosolekul otsustati …', 'Koosolekul otsustati, et klassiõhtu on mais.|Koosolekul otsustati, et klassiõhtu toimub mais.'],
        ['Klassijuhataja saadab kursuse osalejate nimekirja reedel.', 'Osalejate nimekiri …', 'Osalejate nimekiri saadetakse reedel.|Osalejate nimekiri saadetakse välja reedel.'],
        ['Saatke mulle sõnastik e-postiga!', 'Kas te …', 'Kas te saaksite mulle sõnastiku e-postiga saata?|Kas te saaksite saata mulle sõnastiku e-postiga?|Kas te saaksite mulle sõnastiku e-posti teel saata?|Kas te saaksite sõnastiku mulle e-postiga saata?'],
        ['Lapsevanem: „Ma ei tea, kus kursus toimub.”', 'Lapsevanem ütles, et …', 'Lapsevanem ütles, et ta ei tea, kus kursus toimub.|Lapsevanem ütles, et tema ei tea, kus kursus toimub.'],
      ], 'full', 'g_notice'), 'Kui annad edasi täpselt, kes mida ütles, ei sünni sinust uut kuulujuttu.'), { task: 'G05' }),
      'Pärast iga rida küsi: „Kas info on kindel (allikaga) või kuuldud (-vat)? Kas tegija on tähtis?” Ridadel 2 ja 3 ei ole õpilane kindel — seepärast -vat; real 1 on allikas teada — -vat ei ole vaja. Moodul 15: fakt, arvamus ja allikas — siin samad küsimused suuliselt.'),
    ],
    transfer: [
      station(tag(purpose(B.dialogue('079_t_chat', 'Naabri sõnumid.', 'Naaber ei saanud koosolekule tulla. Loe tema sõnumeid: mida ta on kuulnud ja mida ta sinult ootab?', 'Naaber', 'Sina', [
        ['A', 'Tere! Kuidas koosolek läks? Ma ei saanud tulla, mul oli õhtune vahetus.'],
        ['B', 'Tere! Läks hästi, tegelikult palju rahulikumalt, kui ma kartsin.'],
        ['A', 'Vestlusgrupis kirjutati, et emakeele tunnid kaotatakse ja et kursus vanematele maksab sada eurot. Kas see on tõsi?'],
        ['B', 'Oota, ma räägin kohe. Osa sellest on vale.'],
        ['A', 'Minu poeg ei saa matemaatikast eesti keeles aru. Ma ei tea, kelle poole pöörduda.'],
        ['B', 'Selle kohta öeldi midagi kasulikku. Tulen kümne minuti pärast sinu juurde.'],
        ['A', 'Aitäh! Ja kas sa saaksid mind ka kursusele kirja panna? Ma ei tea, kuidas seda teha.'],
      ], 'g_read'), 'Naabri sõnumitest näed, millised kuulujutud tuleb faktidega asendada.'), { task: 'R12' }), 4, 15, { final: 'explain' }),
      teach(tag(purpose(B.rolecards('079_t_retell', 'Räägi naabrile: mis koosolekul tegelikult öeldi.', 'Räägi naabrile (õpetaja) 1–2 minutit, mis koosolekul öeldi ja otsustati: kolm fakti allikaga, üks kuulujutt ümber lükatud ja üks viisakas palve, mille sa koolile tema eest esitad.',
        'Olukord: naaber ei saanud koosolekule tulla ja on vestlusgrupis kuulujutte lugenud; sina olid koosolekul.\nSinu eesmärk: räägi 1–2 minutit nii, et naaber teab, mis on fakt ja mis kuulujutt, ning mida ta saab kohe teha.\nPiirang: ära ütle lihtsalt „kõik on hästi” — anna täpselt edasi, kes mida ütles.',
        'Naabri kaart on õpetajal: tema mured ja üks uus kuulujutt.',
        ['Direktori sõnul …', 'Koosolekul otsustati, et …', 'Vestlusgrupis kirjutati, et …, aga tegelikult …', 'See olevat …, aga ma kontrollin.', 'Usaldusväärne allikas on …', 'Kas sa tahaksid, et ma …?'], ['Aga ma kuulsin, et …', 'Kust sa seda tead?', 'Kas sa saaksid …?']), 'Tulemus: naaber teab fakte ja järgmist sammu, kuulujutt jääb sinu juures pidama.'), { task: 'S16', main: true, level: 4 }),
      'Õpetaja kaart (naaber, töötab vahetustega, poeg 4. klassis). Ütle ükshaaval: 1) „Kas emakeele tunnid tõesti kaovad?” (vale — keele- ja kultuuriõpe algab oktoobris) 2) „Kursus maksab sada eurot?” (vale — tasuta, 20 kohta, registreerimine klassijuhataja kaudu kuni reedeni) 3) Uus kuulujutt: „Kuulsin, et õpiabi on ainult eesti lastele.” (koosolekul seda ei öeldud — õpilane peaks ütlema: „Seda ei öeldud; küsin klassijuhatajalt.”) Õnnestunud, kui õpilane annab kolm fakti allikaga (direktori sõnul …), lükkab ühe kuulujutu ümber, kasutab ühe -vat-vormi kontrollimata info kohta ja sõnastab palve koolile tingivas kõneviisis.'),
      tag(purpose(B.planning('079_t_product', 'Mooduli tulemus: minu B2 tekstimapp.', 'Täida oma tekstimapp: igale reale üks lause oma tekstist tundidest 76–79 ja üks parandus, mida nüüd teisiti teed. Sellest räägid vahehindamisel 1 minuti.', [
        'Kiri omanikule (tund 76): üks lause kahe sidendiga (kuigi …, juhul kui …).',
        'Minu lugu (tund 77): üks lause, mis algab aja või kohaga ja kus tegusõna on teisel kohal.',
        'Arvustus (tund 78): üks lühike lause kesksõna või des-vormiga.',
        'Koosolek (tund 79): üks lause allikaga ja üks viisakas palve.',
      ], 3), 'Tekstimapp jääb sulle: see näitab, mida sa B2 keeles juba teha oskad.'), { task: 'W11', level: 3 }),
      extension(teach(tag(purpose(B.speaking('079_t_more', 'Rollimäng: peata kuulujutt viisakalt', 'Vestlusgrupis kirjutab üks lapsevanem (õpetaja) uue kuulujutu. Vasta talle suuliselt nii, et ta ei solvu: küsi allikat ja anna fakt.', [
        'Kuidas alustad, et ta ei solvu?',
        'Millise fakti ja allika annad?',
        'Mida pakud: kas küsite koos koolilt?',
      ], [120, 180], ['Ma saan aru, et see teeb muret, aga …', 'Kust sa seda kuulsid?', 'Direktori sõnul …', 'Kas me võiksime koos küsida …?']), 'Rahulik vastus peatab kuulujutu kiiremini kui vihane kommentaar.'), { task: 'S13', level: 4 }),
      'Kui aega jääb (12 min). Sina oled ärevil lapsevanem: „Kuulsin, et järgmisest aastast pannakse kaks klassi kokku ja klassis on 36 last!” Kui õpilane küsib allikat: „Üks ema rääkis poes.” Õnnestunud, kui õpilane ei naeruväärista, küsib allikat, eristab kindla info ja kuuldu (-vat) ning pakub koos koolilt küsida.'), 12),
      tag(exitCheck(purpose(B.gaps('079_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta lünka üks sõna õiges vormis.', [
        'Klassijuhataja [sõnul] algab ekskursioon kell kaheksa.',
        'Kuuldavasti [olevat] kooli söökla järgmisel kuul remondis. (olema)',
        'Kas te [saaksite] mulle koosoleku kokkuvõtte saata? (saama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas allikas, kaudne kõne ja viisakas palve on käes.')), {}),
      purpose(B.selfcheck('079_t_self', ['Ma räägin, kust ma infot saan ja kuidas ma seda kontrollin.', 'Ma saan koosolekust aru ja eristan fakti ja kuulujuttu.', 'Ma annan edasi, kes mida ütles: direktori sõnul …, olevat …, otsustati …', 'Ma räägin naabrile 1–2 minutit, mis otsustati, ja esitan viisaka palve.'], 'Edasi antud', 'Ma oskan …'), 'Lahkud tunnist ja tead, mida sa nüüd oskad.'),
      tag(homeTask(purpose(B.letter('079_t_letter', 'Kodus: kokkuvõte neile, kes ei saanud tulla.', 'Kirjuta kodus 160–200 sõna klassi vestlusgruppi või e-kirjana: mis otsustati, kes mida ütles (allikaga), milline kuulujutt ei vasta tõele ja üks viisakas palve koolile. Kui sul last koolis ei ole, kirjuta oma maja, kursuse või töö koosolekust.', 'Head lapsevanemad!', 'Parimate soovidega\n(sinu nimi)', [160, 200]), 'Need, kes ei saanud tulla, teavad sinu kirja järgi täpselt, mis on otsustatud.')), { task: 'W13', level: 4 }),
      tag(homeTask(purpose(B.speaking('079_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut oma tekstimapi järgi: milline neljast tekstist oli sulle kõige vajalikum ja mida sa nüüd teisiti teed.', [
        'Milline tekst oli kõige vajalikum ja miks?',
        'Mis on sinu keeles nüüd parem kui mooduli alguses?',
      ], [60, 120]), 'See on vahehindamise sõnavõtu harjutus; õpetaja annab ühe nõu.')), { task: 'S15' }),
      homework('079_t_homework', ['1. Kokkuvõte koosolekust, 160–200 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]),
    ],
  },

  'b1b2-080': {
    title: 'Vahehindamine 4 — tunnid 61–80',
    phases: {
      discover: { label: '1 Lugemine', slot: 1, subtitle: 'Vahehindamine 4, 1. tund: lugemine (60 min).' },
      practice: { label: '2 Kuulamine', slot: 2, subtitle: 'Vahehindamine 4, 1.–2. tund: keeleosa ja kuulamine (55 min).' },
      transfer: { label: '3 Kirjutamine ja rääkimine', slot: 3, subtitle: 'Vahehindamine 4, 2.–3. tund: kuulamise osa 1, lugemise osa 2b, kirjutamine ja rääkimine (95 min).' },
    },
    format: 'exam',
    assessment: true,
    canDo: 'Ma sooritan proovieksami Harno B2 vormis tundide 61–80 oskustega (teemad: keskkond, ühiskond ja osalemine, meedia ja info, vaba aeg ja kultuur): kuulamine (lühiteated, jutusaade, intervjuu lünkadega, õige või vale), lugemine (valikvastused, väide ja lõik, lühivastused, valiklüngad, lauselüngad), kiri (umbes 140 sõna) ja andmete kokkuvõte (umbes 180 sõna), sõnavõtt oma tekstimapist ja paarisarutelu; igas osas vähemalt 60 %, eesmärk 80 %.',
    // Vahehindamine 4, the second full Harno B2 mock of the course (COURSE_FINAL_SHAPE_B2.md §4: 080 PROOV, all four parts
    // timed with B.examPart), built like 060: reading R1 + R2a (one opinion article), R3, R4 (Lugemine, 60 min); the language
    // part (lessons 61–79: change and result, cause nouns, -mine, concession, connectors, word order, participles and the
    // des-form, mood by function) and listening L2–L4 (Kuulamine, 15 + 40 min); L1, R2b, writing W1 + W2a and speaking S1 + S2
    // (80 + 20 min). Own texts on the areas of modules 13–16 (environment, society and taking part, media and sources, free
    // time and culture); real facts with their sources; timed by the Harno part headers (timeEstimate.js harnoTimedMinutes).
    discover: [
      B.tip('080_d_how', 'Vahehindamine: lugemine (eksami vormis, 60 minutit)', 'Vahehindamine 4 on täielik proovieksam Harno B2 vormis ja kordab tunde 61–80. Esimeses osas on lugemine, siis keeleosa ja kuulamine, lõpuks kirjutamine ja rääkimine. Tee kõik ilma sõnaraamatuta. Läbitud: igas osas vähemalt 60 %, eesmärk 80 %.', 'full'),
      tag(B.vocab('080_d_vocab', 'Tunnid 61–79: sõnad, mis aitavad', ['vaba aeg — свободное время', 'kättesaadav — доступный', 'osalema — участвовать', 'vabatahtlik — доброволец', 'huviring — кружок', 'takistus — препятствие', 'kuulujutt — слух', 'allikas — источник', 'tingimus — условие', 'arvustus — отзыв'], '2'), { topic: ['huviring'] }),
      PART('080_d_rpart', 'R', { minutes: 60, points: 43, tasks: 5, note: 'Lugemisosa Harno B2 vormis: osa 1 (7), osa 2a (8), osa 3 (12) ja osa 4 (8) siin, osa 2b (8) kirjutamise lehe alguses — kokku 43 punkti. Eesmärk on vähemalt 35 punkti (80 %).' }),
      B.reading('080_d_read', 'Lugemine: arvamusartikkel.', 'Loe arvamusartiklit vaba aja kohta ja vasta kõigepealt kahele küsimusele. Lugemise osad 1 ja 2a käivad sama teksti kohta.', 'Vaba aeg — luksus või kõigi õigus?', [
        '**A** Kui küsida inimestelt, mida nad vabal ajal teevad, kuuleme sageli lühikest vastust: „Puhkan.” Selle sõna taga võib olla väga erinev elu. Ühele tähendab puhkus diivanit ja telefoni, teisele kooriproovi, kolmandale metsas kõndimist või ujulas käimist. Neljas ei puhka üldse, sest tal on kaks tööd ja kolm last. Minu arvates ei ole küsimus selles, kas vaba aeg peab olema kasulik, vaid selles, kas igaühel on üldse võimalus valida.',
        '**B** Eesti on väike riik, kus kultuurisündmusi on palju. Viljandi pärimusmuusika festivalil oli 2025. aastal nelja päevaga umbes 38 000 külastust ja laulupeol astuvad üles kümned tuhanded lauljad ja tantsijad. Suvel ei jõua keegi kõike näha. Samal ajal on paljudes väikestes kohtades õhtuti kinni nii raamatukogu kui ka spordisaal, sest neil ei ole töötajaid ega raha. Rikkalik valik pealinnas ei tähenda, et valik oleks olemas ka kahesaja elanikuga külas, kust viimane buss väljub kell kuus.',
        '**C** Teine takistus on raha. Pilet, trenn ja huviring maksavad ning pere, kus on kolm last, peab arvestama iga eurot. Kuigi paljud omavalitsused toetavad laste huviharidust, ei kata toetus alati kõike: vaja on ka varustust, sõitu ja vanema aega. Jalgpallisaapad, suusad või viiul võivad maksta rohkem kui terve aasta trenn. Seetõttu jääb osa lapsi koju mitte sellepärast, et neil puudub huvi, vaid sellepärast, et vanemad ei jõua maksta või viia.',
        '**D** Kolmas takistus on nähtamatu: harjumus ja keel. Uustulnukas ei tea sageli, kuhu minna, ja kardab, et ei saa aru. Sotsiaalministeeriumi analüüsi järgi tegi 2024. aastal vähemalt korra vabatahtlikku tööd umbes veerand Eesti elanikest, kuid viimastel aastatel saabunud sisserändajatest ainult 15 protsenti. Ometi on just ühine tegevus — talgud, koor, spordiklubi — koht, kus keel ja sõbrad tulevad otsekui iseenesest.',
        '**E** Mõni ütleb, et vaba aeg on igaühe enda asi ja riik ei pea sellesse sekkuma. Ta lisab, et kes tahab, see leiab alati aega ja raha. Selles on tõtt: kedagi ei saa sundida kooris laulma ega matkama. Kuid ühiskond maksab ka tegemata jätmise eest. Ujumine on hea näide. Koolides on ujumise algõpe kohustuslik, ometi läbib ujumise testi ainult umbes pool õpilastest, sest ujula on paljudest koolidest kaugel. Laps, kes ei oska ujuda, on suvel järve ääres ohus, ja see ei ole enam ainult tema pere mure. Sama kehtib üksildase eaka kohta, kes ei käi kuskil ja jääb haigeks kodus, kus keegi teda ei märka.',
        '**F** Mida siis teha? Lahendused ei pea olema kallid. Esiteks võiks vaba aja võimalused olla nähtavad: üks lihtne kalender, kus on kirjas kõik valla tasuta üritused ja ringid, soovi korral ka vene ja inglise keeles. Teiseks võiksid kool, raamatukogu ja spordiklubi kasutada sama maja ja sama bussi, nii et lapsel ei oleks vaja pärast tunde linna sõita. Kolmandaks tasuks toetada neid, kes korraldavad vabatahtlikult: ilma nendeta ei toimuks paljusid külapäevi ega võistlusi. Neljandaks võiks iga uustulnuk saada esimesel aastal kutse mõnda ringi või klubisse koos inimesega, kes teda seal ootab.',
        '**G** Vaba aeg ei ole luksus, mida saab endale lubada alles siis, kui kõik muu on tehtud. See on aeg, mil inimene puhkab, õpib ja leiab teised inimesed. Just seal sünnib usaldus, mida ükski seadus ei loo. Kui me tahame, et kõik tunneksid end Eestis kodus, peab ka vaba aeg olema kõigile kättesaadav — mitte ainult neile, kellel on raha, auto ja julgust.',
        'Allikas: autori arvamus; faktid: ERR (Viljandi folk, 2026; ujumisoskus, 2026), Sotsiaalministeerium, „Vabatahtlikud ja vabatahtlikkus Eestis” (2026, Eesti tööjõu-uuring 2024).',
      ].join('\n\n'), [
        ['Mis on autori arvates vaba aja juures kõige tähtsam küsimus?', 'kas igaühel on võimalus valida|võimalus valida|kas kõigil on võimalus valida'],
        ['Miks on sinu arvates vaba aeg mõnele kättesaadav ja teisele mitte? Mida arvad, mis sinu kodukohas aitaks? Too näide.'],
      ]),
      tag(B.choice('080_d_mc', 'Lugemine 1: valikvastused (7 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus.', [
        ['Mida tahab autor lõigus A näidata erinevate puhkajate näitega?', 'et „puhkus” tähendab eri inimestele eri asju', 'kritiseerida inimesi, kes vaatavad telefoni', 'kiita koorilauljaid', 'selgitada, kuidas õigesti puhata'],
        ['Mida tahab autor öelda lõigu B viimase lausega?', 'suur valik pealinnas ei aita väikese küla elanikku', 'külades on rohkem üritusi kui linnas', 'bussid sõidavad külla liiga sageli', 'festivalid peaksid toimuma külades'],
        ['Miks jääb lõigu C järgi osa lapsi huviringist välja, kuigi neil on huvi?', 'vanemad ei jõua maksta või last viia', 'lastel ei ole huvi', 'omavalitsused keelavad huviringid', 'huviringid on ainult täiskasvanutele'],
        ['Mida näitab lõigus D toodud võrdlus uustulnukate ja teiste elanike vahel?', 'uustulnukad osalevad ühises tegevuses harvem kui teised elanikud', 'uustulnukad teevad vabatahtlikku tööd kõige rohkem', 'vabatahtlik töö on Eestis keelatud', 'kõik elanikud teevad vabatahtlikku tööd'],
        ['Miks toob autor lõigus E näite ujumisest?', 'näidata, et tegemata jätmisel on hind kogu ühiskonnale', 'kiita koolide ujumistunde', 'soovitada lastel järve äärde mitte minna', 'tõestada, et ujulaid on piisavalt'],
        ['Milline lõigu F ettepanek vähendab kõige rohkem takistust lastel, kes elavad linnast kaugel?', 'kool, raamatukogu ja klubi kasutavad sama maja ja bussi', 'tasuta kalender kolmes keeles', 'vabatahtlike toetamine', 'uute festivalide korraldamine'],
        ['Mis on autori peamine järeldus artikli viimases lõigus?', 'vaba aeg peab olema kättesaadav kõigile, mitte ainult jõukatele', 'vaba aega tuleb endale lubada alles pärast tööd', 'vaba aeg on igaühe enda mure', 'kõik peaksid kooris laulma'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }),
      tag(B.table('080_d_para', 'Lugemine 2a: väide ja lõik (8 punkti).', 'Leia iga väite 1–8 jaoks artikli lõik (A–G), kus see mõte on. Ühte lõiku sobib kaks väidet.', 'Väide, Lõik', [
        '1. Sõit ja varustus maksavad lisaks pileti hinnale. | [C]',
        '2. Inimest ei saa kohustada vaba aega teatud viisil veetma. | [E]',
        '3. Ühine tegevus aitab uustulnukal keelt õppida ja sõpru leida. | [D]',
        '4. Mõnel inimesel ei jää vaba aega üldse. | [A]',
        '5. Info vabadest võimalustest peaks olema ühes kohas. | [F]',
        '6. Kultuurisündmused on riigis ebaühtlaselt jaotunud. | [B]',
        '7. Vaba aeg aitab inimesel tunda end osana ühiskonnast. | [G]',
        '8. Paljud üritused sõltuvad inimestest, kes töötavad tasuta. | [F]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }),
      tag(B.formtext('080_d_cloze', 'Lugemine 3: pane sõna õigesse vormi (12 punkti).', 'Loe kirja. Kirjuta lünka sobiv sõna: sulgudes on sõna algvorm või vihje, mida lause vajab.', 'Ettepanek raamatukogule', [
        'Tere, lugupeetud raamatukogu juhataja!',
        'Kirjutan teile, [kuna|sest] (põhjus) meie linnaosas ei ole kohta, kus eesti keelt õppivad täiskasvanud saaksid vabalt rääkida. [Kuigi|Ehkki] (vastandus) kursusi on palju, jääb vestluse harjutamiseks aega vähe.',
        'Teen ettepaneku korraldada raamatukogus kord nädalas keelekohvik. [Eelmisel] (eelmine) sügisel käisin sarnases keelekohvikus Tartus ja nägin, kui palju see aitab. Osalejad [olid] (olema, minevik) väga erineva taustaga, kuid kõik rääkisid ainult eesti keeles.',
        'Kohvikut juhiks vabatahtlik, eesti keelt emakeelena [rääkiv] (rääkima, kesksõna) inimene. Juhul kui raamatukogu [nõustub] (nõustuma), võiksime alustada juba veebruaris. Ruumi kasutamise eest [vastutaksin] (vastutama, tingiv, mina) mina.',
        'Mitu naabrit on juba huvi tundnud. Ühe naabri [sõnul] (sõna) võiks kohvik alata kell kuus. Paljud neist töötavad päeval, [mistõttu] (tagajärg) sobiks kõige paremini teisipäeva õhtu. Kohvikus [räägitakse] (rääkima, umbisikuline olevik) igal korral ühel teemal: näiteks vaba aeg, kodu või tervis.',
        'Kohtudes [harjutame] (harjutama, meie) ka viisakaid väljendeid. [Oleksin] (olema, tingiv, mina) väga tänulik, kui saaksite mulle vastata kahe nädala jooksul.',
        'Lugupidamisega\nkeelekursuse õppija',
      ].join('\n\n'), 'g_notice'), { task: 'G03', harno: 'R3' }),
      tag(B.insertion('080_d_sent', 'Lugemine 4: lause lünka (8 punkti).', 'Loe lugu. Vali pangast igasse lünka sobiv lause; üks lause jääb üle.', 'Minu esimene laulupidu', [
        'Kolisin Eestisse viis aastat tagasi ja laulupeost teadsin ainult seda, mida olin näinud televiisorist. Mulle tundus see kauge ja natuke võõras. [[Arvasin, et see on pidu ainult neile, kes on siin sündinud.]] Kolleeg aga ütles, et pean seda Eesti traditsiooni vähemalt korra oma silmaga nägema.',
        'Esimesel suvel ma ei läinud. Töötasin vahetustega ja piletid olid kallid. [[Teisel korral ei olnud mul enam vabandusi.]] Kolleeg ostis meile kahele piletid ja ütles, et võtab mu lihtsalt kaasa.',
        'Lauluväljakule jõudes nägin, kui palju rahvast seal oli. Inimesed istusid tekkidel, sõid võileibu ja ajasid juttu. [[Keegi ei kiirustanud, kuigi rahvast oli kümneid tuhandeid.]] Kolleeg selgitas mulle, et paljud koorid on harjutanud terve aasta.',
        'Kui esimene suur koor laulukaare alla tuli, jäi väljak vaikseks. [[Mõne sekundi pärast hakkasid kõik korraga laulma.]] Ma ei mõistnud sõnu, aga tundsin, kuidas mul tõusid ihukarvad püsti.',
        'Ühel hetkel märkasin, et minu kõrval istuv vanem naine nuttis. Küsisin vaikselt, kas kõik on korras. [[Ta naeratas ja ütles, et nutab igal laulupeol ühe ja sama laulu ajal.]] Hiljem sain teada, et see laul on paljude eestlaste jaoks väga tähtis.',
        'Õhtul koju sõites ei rääkinud me kolleegiga peaaegu üldse. Mõlemad mõtlesime oma mõtteid. [[See vaikus ei olnud piinlik, vaid hea.]] Kodus otsisin üles laulu sõnad ja tõlkisin need sõnaraamatuga.',
        'Järgmisel sügisel astusin oma linna segakoori. Alguses kartsin, et ei oska noote ega hääldust. [[Dirigent ütles, et kõige tähtsam on tulla ja kuulata.]] Esimesel proovil laulsin peaaegu sosinal.',
        'Nüüd harjutame juba järgmiseks peoks. Kas ma jõuan laulukaare alla, ei tea ma veel. [[Aga ma tean, et seekord ei ole ma enam ainult pealtvaataja.]] Ja seda tunnet ei saa televiisorist.',
      ], ['Pärast pidu otsustasin, et ma laulupeole enam kunagi ei lähe.']), { task: 'R16', harno: 'R4' }),
      // a short productive answer to the article (B2-: the reading sheet is not only recognition)
      tag(B.writing('080_d_reply', 'Lugemise lõpuks: vasta autorile (3–4 lauset).', 'Kas vaba aeg peab olema kõigile kättesaadav? Kirjuta 3–4 lauset: üks autori mõte allikaga (autori sõnul …), sinu arvamus, üks takistus ja näide, kuidas sinu kodukohas osaletakse.', [3, 4], ['autori sõnul', 'näiteks'], 1, 'g_read'), { task: 'W02' }),
    ],
    // the module's language part (outside Harno's parts, before the first header) and listening L2–L4 in Harno B2 form
    practice: [
      B.tip('080_p_how', 'Vahehindamine: keeleosa ja kuulamine (55 minutit)', 'Kõigepealt keeleosa (15 minutit): parandad päris sõnumeid ja ütled mõtte teisiti. Siis kuulamine nagu Harno B2 eksamil: jutusaadet ja intervjuud kuuled kaks korda, intervjuud kolmandat korda õige-vale väidete jaoks. Kuulamise osa 1 (lühiteated, kuuled üks kord) on viimase lehe alguses.', 'full'),
      B.tip('080_p_kpart', 'Keeleosa (15 minutit, 12 punkti)', 'Need on laused tundidest 61–79. Paranda ja ütle teisiti nii, et lugeja saab sinust aru.', 'full'),
      B.errorfix('080_p_fix', 'Keeleosa A: paranda enne saatmist (6 punkti).', 'Sõber palus, et vaataksid tema laused enne saatmist üle. Igas lauses on üks viga: kirjuta lause õigesti.', [
        ['Kuigi üüritav korter on väike, aga see on väga valge ja vaikne.', 'Kuigi üüritav korter on väike, on see väga valge ja vaikne.'],
        ['Pere kasvas. Seetõttu me üürime nüüd suuremat korterit.', 'Pere kasvas. Seetõttu üürime me nüüd suuremat korterit.|Pere kasvas. Seetõttu üürime nüüd suuremat korterit.'],
        ['Kui ma jõudsin koju, ma helistasin emale.', 'Kui ma koju jõudsin, helistasin ma emale.|Kui ma koju jõudsin, helistasin emale.'],
        ['Kassast ostud pilet kehtib kaks tundi.', 'Kassast ostetud pilet kehtib kaks tundi.'],
        ['Direktor sõnul algab kursus novembris.', 'Direktori sõnul algab kursus novembris.'],
        ['Vaatamata vihm tulid talgutele peaaegu kõik.', 'Vaatamata vihmale tulid talgutele peaaegu kõik.'],
      ]),
      B.transformation('080_p_trans', 'Keeleosa B: ütle teisiti (6 punkti).', 'Kirjuta iga lause mõte ümber, kasutades sulgudes antud sõna või vormi.', [
        ['Mul on koer. Üürileandja on sellega nõus.', 'kuigi', 'Kuigi mul on koer, on üürileandja sellega nõus.'],
        ['Ma mõistsin seda alles kevadel.', 'Alles kevadel …', 'Alles kevadel mõistsin ma seda.|Alles kevadel mõistsin seda.'],
        ['Kui ma ujusin, mõtlesin homsele tööle.', 'des-vorm', 'Ujudes mõtlesin homsele tööle.|Ujudes mõtlesin ma homsele tööle.'],
        ['Naabrid kuulsid: „Prügivedu läheb kallimaks.” (ei ole kindel)', 'kaudne kõneviis', 'Prügivedu minevat kallimaks.'],
        ['Saatke mulle koosoleku kokkuvõte!', 'viisakas palve', 'Kas te saaksite mulle koosoleku kokkuvõtte saata?|Kas te saaksite saata mulle koosoleku kokkuvõtte?|Kas saaksite mulle koosoleku kokkuvõtte saata?'],
        ['Kuna tuli tugev torm, jäi kontsert ära.', 'tõttu', 'Tugeva tormi tõttu jäi kontsert ära.'],
      ]),
      PART('080_p_lpart', 'L', { minutes: 40, points: 34, tasks: 4, note: 'Kuulamisosa Harno B2 vormis: osad 2–4 siin, osa 1 viimase lehe alguses — neli ülesannet, 34 punkti. Eesmärk on vähemalt 28 punkti (80 %).' }),
      tag(B.examListen('080_p_show', 'Kuulamine 2: jutusaade „Kas raamatukogu on veel vajalik?” (6 punkti).', 'Kuula jutusaadet kaks korda. Enne esimest kuulamist loe küsimused läbi. Vali igale küsimusele üks õige vastus kolmest.', 'choice', [
        'Saatejuht: Tere! Kui kõik raamatud on telefonis, kas raamatukogu on siis veel vajalik? Stuudios on väikelinna raamatukogu juhataja Maie ja tudeng Karel, kes ütleb, et ei ole raamatukogus käinud kümme aastat. Karel, miks?',
        'Karel: Ausalt öeldes ei ole mul põhjust. E-raamatud laenutan telefoni ja õppimiseks vajaliku leian internetist. Raamatukogu on minu jaoks koht, kus käis mu vanaema.',
        'Maie: Aga kas tead, kus sa need e-raamatud laenutad? Raamatukogu kaudu. Paljud ei märka, et ka telefonis on raamatukogu teenus.',
        'Saatejuht: Maie, kes teie juures praegu käivad?',
        'Maie: Kõige rohkem eakad ja lapsed. Pärast kooli tulevad lapsed, kes ootavad vanemaid. Hommikuti käivad emad väikeste lastega lugemistunnis. Ja üha rohkem tuleb inimesi, kes vajavad abi e-teenustega.',
        'Karel: Seda ma ei teadnud. Kas see tähendab, et raamatukogu on tegelikult rohkem nagu kogukonnakeskus?',
        'Maie: Täpselt. Meie juures on ka keelekohvik, kus eesti keelt õppivad täiskasvanud räägivad kord nädalas. Eelmisel aastal käis seal üle kolmekümne inimese.',
        'Saatejuht: Karel, kas sa läheksid nüüd sinna?',
        'Karel: Võib-olla. Kui seal oleks vaikne koht, kus õppida, ja internet töötaks hästi, siis küll. Ühiselamus on õhtuti väga lärmakas.',
        'Maie: Tule! Lugemissaal on avatud õhtul kella kaheksani.',
        'Saatejuht: Aitäh mõlemale!',
      ], [
        ['Miks ei ole Karel saatejuhi sõnul kümme aastat raamatukogus käinud?', 'tal ei ole olnud põhjust', 'raamatukogu on kaugel', 'ta ei loe üldse'],
        ['Mida tahab Maie öelda, kui ta küsib, kus Karel e-raamatud laenutab?', 'ka e-raamatud tulevad raamatukogu kaudu', 'e-raamatud on ebaseaduslikud', 'e-raamatud on kallid'],
        ['Kes käivad Maie sõnul raamatukogus hommikuti?', 'emad väikeste lastega', 'tudengid', 'pensionärid lehti lugemas'],
        ['Millise järelduseni jõuab Karel saate keskel?', 'raamatukogu on rohkem nagu kogukonnakeskus', 'raamatukogu tuleks sulgeda', 'raamatukogu on ainult lastele'],
        ['Mitu inimest käis eelmisel aastal keelekohvikus?', 'üle kolmekümne', 'umbes kümme', 'üle saja'],
        ['Mis tingimusel läheks Karel raamatukokku?', 'kui seal oleks vaikne õppimiskoht ja hea internet', 'kui seal oleks kohvik', 'kui seal oleks rohkem e-raamatuid'],
      ], 'g_read'), { voice: 'interview', task: 'L02', harno: 'L2' }),
      tag(B.listening('080_p_listen', 'Kuulamine 3: raadiointervjuu (10 punkti).', 'Kuula intervjuud külapäeva korraldajaga kaks korda. Kirjuta igasse lünka üks või kaks sõna.', [
        'Saatejuht: Tere! Stuudios on Rein Kask, kes korraldab juba kümnendat aastat ühes Lõuna-Eesti külas suvist külapäeva. Rein, kuidas see algas?',
        'Rein: Kümme aastat tagasi suleti meie küla kool. Inimesed hakkasid ütlema, et küla sureb välja. Siis kutsusime kokku kõik, kes tahtsid midagi teha, ja tuli üheksa inimest.',
        'Saatejuht: Ja mis teil nüüd on?',
        'Rein: Külapäev on alati augusti esimesel laupäeval. Eelmisel aastal käis seal umbes neljasada inimest, kuigi külas elab ainult sada kakskümmend.',
        'Saatejuht: Kes seda kõike teevad?',
        'Rein: Ainult vabatahtlikud. Meil on umbes nelikümmend abilist, kõige noorem on kaheteistkümne- ja kõige vanem kaheksakümneaastane. Igaüks teeb seda, mida oskab: üks küpsetab, teine parandab lava, kolmas õpetab lastele vanu mänge.',
        'Saatejuht: Kust tuleb raha?',
        'Rein: Väike toetus tuleb vallast, ülejäänu kogume ise. Pilet maksab viis eurot, lapsed ja pensionärid saavad tasuta. Kõige suurem kulu on helitehnika.',
        'Saatejuht: Mis on olnud kõige raskem?',
        'Rein: Ilm. Kolm aastat tagasi sadas terve päeva vihma ja me pidime kõik vanasse koolimajja kolima. Aga just see päev on paljudele kõige paremini meelde jäänud, sest kõik pidid koos tantsima väikeses saalis.',
        'Saatejuht: Ja kas küla elab?',
        'Rein: Elab. Eelmisel aastal kolis külla kaks uut peret. Üks pere ütles, et otsustas külapäeval, kus nad tahavad elada.',
        'Saatejuht: Aitäh, Rein!',
      ], [
        'Rein korraldab külapäeva juba [kümnendat|10.] aastat.',
        'Kümme aastat tagasi suleti külas [kool|küla kool].',
        'Esimesele koosolekule tuli kokku [üheksa|9] inimest.',
        'Külapäev toimub alati augusti esimesel [laupäeval].',
        'Eelmisel aastal käis külapäeval umbes [nelisada|400] inimest.',
        'Kõige vanem vabatahtlik abiline on [kaheksakümneaastane|80-aastane].',
        'Lisaks valla toetusele koguvad korraldajad ülejäänud raha [ise].',
        'Korraldajate kõige suurem kulu on [helitehnika].',
        'Kolm aastat tagasi tuli vihma tõttu kõik viia vanasse [koolimajja|kooli].',
        'Eelmisel aastal kolis külla elama kaks uut [peret].',
      ], 'g_read'), { task: 'L04', harno: 'L3' }),
      tag(B.truefalse('080_p_tf', 'Kuulamine 4: õige või vale? (12 punkti)', 'Kuula intervjuud kolmandat korda. Otsusta iga väite kohta: õige või vale.', [
        ['Reinu sõnul sai külapäev alguse pärast seda, kui külas suleti kool.', true],
        ['Esimesel koosolekul, kus külapäeva arutati, oli kohal peaaegu kogu küla.', false],
        ['Külapäeval osaleb Reinu sõnul rohkem inimesi, kui külas tegelikult elab.', true],
        ['Külapäeva korraldab igal aastal valla palgaline meeskond koos kooliga.', false],
        ['Vabatahtlike abiliste seas on nii kooliealisi noori kui ka eakaid inimesi.', true],
        ['Vabatahtlikud abilised teevad külapäeval sama tööd, mida neile ette öeldakse.', false],
        ['Külapäeva kulud maksab vald oma eelarvest täies ulatuses.', false],
        ['Lapsed ja pensionärid ei pea külapäeva pileti eest midagi maksma.', true],
        ['Korraldajate kõige suurem kulu on toit, mida külalistele pakutakse.', false],
        ['Vihmane külapäev kolm aastat tagasi jäi paljudele eriti hästi meelde.', true],
        ['Vihmase ilma tõttu jäi kolm aastat tagasi tantsimine sootuks ära.', false],
        ['Üks külla kolinud pere otsustas oma uue elukoha just külapäeval.', true],
      ], 'full'), { task: 'L05', harno: 'L4' }),
      B.writing('080_p_say', 'Kirjuta kuuldust (5–6 lauset).', 'Võta intervjuu kokku: kuidas külapäev algas, kes seda teevad ja mis on olnud raske. Kasuta üht allikaga lauset (Reinu sõnul …) ja kirjuta, kas sinu kodukohas oleks sellist päeva vaja.', [5, 6], ['sõnul', 'vabatahtlik', 'kuigi'], 2),
      B.rubric('080_p_score', 'Minu punktid.', 'Loe kokku oma punktid. Igas osas on vaja vähemalt 60 %.', ['Lugemine (leht 1): osa 1 … / 7, osa 2a … / 8, osa 3 … / 12, osa 4 … / 8 (osa 2b on kirjutamise lehel).', 'Keeleosa: … / 12 (paranda 6, ütle teisiti 6).', 'Kuulamine: osa 2 … / 6, osa 3 … / 10, osa 4 … / 12 (osa 1 on viimase lehe alguses) — kokku koos osaga 1 … / 34.', 'Läbitud: igas osas vähemalt 60 %, eesmärk 80 %.']),
    ],
    // listening part 1, reading part 2b, then writing and speaking in Harno B2 form; the speaking talk is the module's product
    transfer: [
      B.text('080_t_situation', 'Vahehindamine: lühiteated, lugemise osa 2b, kirjutamine ja rääkimine', 'Kõigepealt kuulad kuut lühiteadet (kuulamise osa 1, kuuled üks kord). Siis loed spordikeskuse teadet ja vastad küsimustele (lugemise osa 2b). Seejärel kirjutad spordikeskusele kirja ja kokkuvõtte andmetest ning räägid oma tekstimapist ja arutled paariga.'),
      tag(perClip(B.examListen('080_t_clips', 'Kuulamine 1: kuus lühiteadet (6 punkti).', 'Kuulad kuut lühikest teadet. Iga teadet kuuled ainult üks kord. Vali igale küsimusele üks õige vastus kolmest.', 'choice', [
        'Teadustaja: Esimene teade. Linnaraamatukogu keelekohvik kolib alates jaanuarist teisele korrusele. Kohvik toimub endiselt neljapäeviti kella kuuest seitsmeni. Osalemine on tasuta, kuid palume kõigil huvilistel end eelnevalt raamatukogu kodulehel registreerida, sest kohti on kakskümmend.',
        'Teadustaja: Teine teade. Rahvamaja otsib vabatahtlikke jõululaada korraldamiseks. Vaja on abilisi lavale, kohvikusse ja parkimisse. Abiliste koosolek on järgmisel teisipäeval kell kuusteist. Kõik abilised saavad laadapäeval tasuta lõunasöögi.',
        'Teadustaja: Kolmas teade. Ilmateenistus teatab: nädalavahetusel on oodata tugevat lumesadu ja tuult. Linna jõulukontsert kolitakse seetõttu kesklinna väljakult kontserdimajja. Juba ostetud piletid kehtivad uues kohas.',
        'Teadustaja: Neljas teade. Spordikeskuse ujula on remondi tõttu suletud kuni veebruari lõpuni. Sel ajal toimuvad laste ujumistunnid naaberlinna ujulas. Kooli buss väljub spordikeskuse eest iga päev kell neliteist.',
        'Teadustaja: Viies teade. Korteriühistu tuletab omanikele ja üürnikele meelde: prügimaja uks lukustatakse alates esmaspäevast. Uue võtme saab kätte juhatuse esimehe käest neljapäeval kella viiest seitsmeni. Võtme eest tuleb maksata viis eurot.',
        'Teadustaja: Kuues teade. Linnavalitsus hoiatab: sotsiaalmeedias levib kuulujutt, et linnaujula suletakse alatiseks. See ei vasta tõele. Ujula avatakse pärast remonti märtsis ja hinnad jäävad samaks.',
      ], [
        ['Mis muutub linnaraamatukogu keelekohvikus teate järgi alates jaanuarist?', 'see toimub teisel korrusel', 'see muutub tasuliseks', 'see toimub teistel päevadel'],
        ['Mida saavad teate järgi kõik rahvamaja jõululaada vabatahtlikud abilised?', 'tasuta lõunasöögi', 'tasuta pileti kontserdile', 'väikese palga'],
        ['Mis juhtub ilmateenistuse hoiatuse tõttu linna jõulukontserdiga?', 'see toimub kontserdimajas', 'see jääb sootuks ära', 'see lükatakse kevadesse'],
        ['Kus toimuvad spordikeskuse teate järgi laste ujumistunnid remondi ajal?', 'naaberlinna ujulas', 'spordikeskuse saalis', 'kooli võimlas'],
        ['Mida peab korteriühistu elanik tegema, et prügimaja uut võtit saada?', 'minema neljapäeval esimehe juurde', 'kirjutama juhatusele e-kirja', 'ootama kirja postkastis'],
        ['Mida ütleb linnavalitsus sotsiaalmeedias leviva kuulujutu kohta linnaujulast?', 'ujula avatakse pärast remonti märtsis', 'ujula suletakse alatiseks', 'hinnad tõusevad märtsis'],
      ], 'g_read', 1)), { task: 'L01', harno: 'L1' }),
      B.text('080_t_notice', 'Lugemine 2b: spordikeskuse teade', 'Head külastajad!\n\nSpordikeskuse ujula suletakse 2. detsembrist kuni veebruari lõpuni. Remondi käigus vahetatakse basseini veepuhastussüsteem, mis on töötanud üle kahekümne aasta, ja uuendatakse riietusruumid. Saun ja jõusaal jäävad avatuks tavapärase graafiku järgi.\n\nRemondi ajal on ujula kuukaardid peatatud. Kaardi kasutamata päevad lisatakse automaatselt pärast ujula avamist, seega ei pea te selle pärast meile kirjutama. Kui soovite raha tagasi, esitage avaldus infoletis või kodulehel kuni 15. detsembrini.\n\nLaste ujumistunnid jätkuvad naaberlinna ujulas. Lapsi viib sinna spordikeskuse buss, mis väljub iga päev kell neliteist meie maja eest. Bussisõit on tasuta, kuid lapsevanem peab lapse eelmisel päeval registreerima. Alla seitsmeaastane laps sõidab bussis ainult koos täiskasvanuga.\n\nTäiskasvanute vesiaeroobika toimub remondi ajal saalis ilma veeta. Treener kinnitas, et harjutused sobivad ka algajatele ja eakatele.\n\nUus ujula avatakse märtsis. Avamispäeval on ujumine kõigile tasuta. Vabandame ebamugavuste pärast ja täname kannatlikkuse eest!\n\nSpordikeskuse juhatus'),
      tag(B.table('080_t_ask', 'Lugemine 2b: lühivastused (8 punkti).', 'Vasta teate järgi igale küsimusele 1–3 sõnaga.', 'Küsimus, Vastus', [
        'Mida vahetatakse remondi käigus basseinis? | [veepuhastussüsteem/veepuhastussüsteemi/puhastussüsteem]',
        'Mis jääb remondi ajal tavapäraselt avatuks? | [saun ja jõusaal/jõusaal ja saun]',
        'Mis juhtub kuukaardi kasutamata päevadega? | [lisatakse/lisatakse automaatselt/need lisatakse]',
        'Mis kuupäevani saab esitada avalduse raha tagasi saamiseks? | [15. detsembrini/viieteistkümnenda detsembrini]',
        'Kus toimuvad remondi ajal laste ujumistunnid? | [naaberlinna ujulas/naaberlinnas]',
        'Millal peab lapsevanem lapse bussi registreerima? | [eelmisel päeval/päev varem]',
        'Kus toimub remondi ajal vesiaeroobika? | [saalis/saalis ilma veeta]',
        'Mis on ujula avamispäeval kõigile tasuta? | [ujumine]',
      ], 'g_read'), { task: 'R15', harno: 'R2b' }),
      // the module's product (docs/COURSE_DESIGN_STATIONS.md §7): the learner's four texts, collected in 079
      B.planning('080_t_product', 'Mooduli tulemus: minu B2 tekstimapp.', 'Võta oma tekstimapp tunnist 79 ja kontrolli igal real üht lauset: kas see on nüüd õige ja selge?', ['Kiri omanikule (tund 76): sidendid kuigi, juhul kui, seetõttu.', 'Minu lugu (tund 77): tegusõna teisel kohal, rõhk alguses või lõpus.', 'Arvustus (tund 78): kesksõna või des-vorm.', 'Koosoleku kokkuvõte (tund 79): allikas, -vat ja viisakas palve.']),
      PART('080_t_wpart', 'W', { minutes: 60, points: 25, tasks: 2, note: 'Kirjutamine Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja kokkuvõtte eest 15 punkti; eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.letter('080_t_letter', 'Kirjutamine 1: kiri spordikeskusele (umbes 140 sõna).', 'Sinu laps (või sugulase laps) on kuueaastane ja peab ujumistundi sõitma bussiga. Kirjuta juhatusele: mis sulle teates muret teeb, kaks küsimust ja konkreetne ettepanek viisaka palvena.', 'Lugupeetud juhatus!', 'Lugupidamisega', [140, 160]), { task: 'W13', harno: 'W1' }),
      B.chart('080_t_data', 'Kes tegi 2024. aastal vabatahtlikku tööd? (% rühmast, vähemalt korra aastas)', { kind: 'bar', unit: '%', series: '2024', rows: ['Eesti elanikud kokku | 25', 'Eestisse tagasi pöördunud inimesed | 32', '2020–2024 saabunud sisserändajad | 15'], source: 'Sotsiaalministeerium, „Vabatahtlikud ja vabatahtlikkus Eestis. Hetkeolukord ja tulevikuväljavaated” (2026), Eesti tööjõu-uuring 2024' }),
      tag(B.writing('080_t_summary', 'Kirjutamine 2: kokkuvõte ja kommentaar (umbes 180 sõna).', 'Kirjuta keelekursuse uudiskirja joonise põhjal kokkuvõte: mida arvud näitavad, kaks olulisemat erinevust rühmade vahel ning sinu kommentaar koos näitega, miks uustulnukad osalevad harvem ja mis võiks aidata.', [12, 14], ['võrreldes', 'samas', 'protsenti', 'seetõttu', 'kokkuvõttes'], 4), { task: 'W15', harno: 'W2a' }),
      PART('080_t_spart', 'S', { minutes: 20, points: 25, tasks: 2, note: 'Rääkimine Harno B2 vormis. Sõnavõtu eest saab 10 ja arutelu eest 15 punkti; eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.speaking('080_t_present', 'Rääkimine 1: sõnavõtt (1 minut).', 'Teemakaart: keelekursuse seminaril tutvustab igaüks oma B2 tekstimappi. Mõtle 2 minutit oma tekstimapi järgi, räägi 1 minut, siis vasta küsimustele.', ['Millised neli teksti on sinu mapis ja kellele need on kirjutatud?', 'Milline tekst oli sulle päriselt kõige vajalikum? Miks?', 'Mida sa oma keeles nüüd teisiti teed?', 'Paariline küsib: „Kuidas sa eristad fakti ja kuulujuttu?”', 'Kas kirjutamine on sinu arvates tähtsam kui rääkimine? Põhjenda.', 'Mida peaks keelekursus tegema, et õppijad julgeksid rohkem rääkida? Põhjenda.'], [90, 180], ['Tahaksin tutvustada oma tekstimappi …', 'Kõige vajalikum oli mulle …, sest …', 'Kui varem kirjutasin …, siis nüüd …', 'Seepärast soovitan …']), { task: 'S16', harno: 'S1' }),
      tag(B.rolecards('080_t_debate', 'Rääkimine 2: arutelu argumendikaartidega.', 'Lugege oma kaarti ja öelge alguses oma arvamus. Arutage siis 4 minutit ja jõudke ühise seisukohani.',
        'Kaart A (poolt). Teema: kas muuseumid ja kontserdid peaksid olema lastele ja pensionäridele tasuta? Argumendid: piletihind hoiab paljusid peresid kultuurist eemal; laps, kes käib muuseumis, käib seal ka täiskasvanuna; pensionäridel on aega, kuid sageli mitte raha. Lisa oma näide.',
        'Kaart B (vastu). Teema: kas muuseumid ja kontserdid peaksid olema lastele ja pensionäridele tasuta? Argumendid: muuseumid vajavad piletiraha, et näitusi teha; tasuta asja ei hinnata; parem on soodushind või üks tasuta päev kuus. Lisa oma näide.',
        ['Minu arvates …', 'Näiteks minu linnas …', 'Kuigi …, …'], ['Ma ei ole päris nõus, sest …', 'Juhul kui …, siis …', 'Kas võiksime kokku leppida, et …?', 'Ühine seisukoht võiks olla …']), { task: 'S17', harno: 'S2' }),
      B.rubric('080_t_rubric', 'Hindamine (Harno B2 vorm).', 'Märgi punktid. Igas osas on vaja vähemalt 60 %.', ['Kuulamine 1: … / 6 (lisa kuulamise lehe punktidele).', 'Lugemine 2b: … / 8 (lisa lugemise lehe punktidele).', 'Kiri: mure ja põhjus, kaks küsimust, konkreetne ettepanek, viisakas palve, sobiv toon, umbes 140 sõna (10 punkti).', 'Kokkuvõte: üldistus andmetest, kaks erinevust numbritega, põhjendatud kommentaar näitega, umbes 180 sõna (15 punkti).', 'Sõnavõtt: neli teksti ja põhjendus 1 minutiga, vastus küsimustele (10 punkti).', 'Arutelu: argumendid näidetega, reageerimine paarilisele, ühine seisukoht (15 punkti).']),
      B.selfcheck('080_t_self', ['Lugemine: … / 43 punkti; kuulamine: … / 34 punkti.', 'Kirjutamine: … / 25 punkti (kiri 10, kokkuvõte 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Ma tean, mida enne kursuse viimast moodulit korrata.'], 'Vahehindamine 4 tehtud'),
    ],
  },
};

// the v4 „why” lines of every scored block (explanations of the retired blocks and of the mock's kept blocks)
const OLD_WHY = {
  // 076
  '076_d_radio': [
    'Tiina: „pakkumisel umbes seitse protsenti vähem kui eelmisel aastal”.',
    'Tiina: „nelisada kuni kuussada viiskümmend eurot kuus”.',
    'Tiina: „kes sa oled, miks sa just seda korterit tahad ja kas sinuga on lihtne”.',
    'Tiina: „Sellisele kirjale omanik tavaliselt ei vastagi.”',
    'Tiina: „Ütle see kohe ausalt ja lisa lahendus.”',
    'Tiina: „säästab ausus mõlema aega”.',
    'Tiina: „Kirjuta nagu inimene, mitte nagu ankeet.”',
  ],
  '076_p_link': [
    'Vastandus: kuigi + kõrvallause; pealause algab tegusõnaga (on), ilma sõnata „aga”.',
    'Põhjus lause alguses: kuna …, pealause algab tegusõnaga (on).',
    'Tingimus: juhul kui …, pealause algab tegusõnaga (saadan).',
    'Tagajärg samas lauses: koma + mistõttu.',
    'Pärast seetõttu tuleb tegusõna kohe (sobib).',
    'Aeg ja vastandus: samal ajal kui …, pealause algab tegusõnaga (elan).',
    'Vastandus: ehkki = kuigi; pealause algab tegusõnaga (sobib).',
  ],
  '076_t_draft': [
    'Põhjus: otsin kodu — sellepärast kirjutan (kuna).',
    'Tagajärg: töö on lähedal, seega sobib asukoht (mistõttu).',
    'Vastandus: noor koer, aga rahulik (kuigi).',
    'Tingimus: kui soovite, võite tutvuda (juhul kui).',
    'Samal ajal: otsin kodu ja elan õe juures (samal ajal kui).',
    'Tagajärg uues lauses: elan ajutiselt, seega saan kiiresti kolida (seetõttu + tegusõna).',
    'Vastandus: soovitust paberil ei ole, aga telefoninumber on (ehkki).',
  ],
  '076_t_exit': [
    'Pärast kuigi-lauset algab pealause tegusõnaga: meeldis.',
    'Tingimuse sidend: juhul kui.',
    'Tagajärg uues lauses: seetõttu (või seega) ja kohe tegusõna (ei vaja).',
  ],
  // 077
  '077_d_facts': [
    '1. lõik: „Kohalikud ei pane neid tähelegi” ja tavad, „mida keegi ette ei ütle”.',
    '2. lõik: „Sellisel saunal puudub korsten” — ruum on enne pesemist suitsu täis.',
    '2. lõik: „Võrumaa suitsusauna traditsioon kanti 2014. aastal UNESCO … nimekirja.”',
    '3. lõik: „Linnad jäävad nii tühjaks, et mõni uustulnukas arvab, et midagi on juhtunud.”',
    '3. lõik: „vana uskumuse järgi toob see õnne ja tervist”.',
    '4. lõik: „alles laulukaare all said nad aru, miks on laul eestlastele nii tähtis”.',
    '5. lõik: „Esimesel aastal tundub see paljudele külmusena. Hiljem harjutakse …”',
  ],
  '077_p_order': [
    'Ajamäärus alguses → tegusõna teisel kohal: nägin (ma).',
    'Ajamäärus alguses → tegusõna kohe järgmisena: sõitsime.',
    'Kui-lauses on tegusõna lõpus (astusin), pealause algab tegusõnaga (seisid).',
    'Rõhutatud „alles kuu aega hiljem” alguses → tegusõna kohe: sain.',
    'Kohamäärus alguses → kohe ei + tegusõna (ei rääkinud); tähtis info (keegi) lõpus.',
    'Kuigi-lause ees → pealause algab tegusõnaga: hakkasin.',
    'Kui-lauses on tegusõna lõpus (jõudsime), pealause algab tegusõnaga (oli).',
  ],
  '077_t_story': [
    'Olga: „Kuna ma ei tahtnud viisakusest keelduda, ütlesin kohe jah.”',
    'Olga: „ei näinud ma alguses midagi, sest seinad olid täiesti mustad”.',
    'Olga: „mul hakkas kõrvadel nii palav, et istusin kohe põrandale”.',
    'Vanaema: „põrandal ongi kõige parem koht”.',
    'Olga: „Alles hiljem sain aru, et see oli nende peres suur au”.',
    'Olga: „Nüüd käin seal igal talvel.”',
  ],
  '077_t_exit': [
    'Pärast kui-lauset algab pealause tegusõnaga: oli.',
    'Rõhutatud „alles kevadel” alguses → tegusõna kohe: hakkasin.',
    'Ajamäärus alguses → tegusõna teisel kohal: sõitsime.',
  ],
  // 078
  '078_d_match': [
    'F: „Klaaspudelid ja toit on basseinialal keelatud.”',
    'B: „Riided ja jalanõud jäetakse lukustatavasse kappi.”',
    'C: „Enne basseini minekut pestakse end duši all ilma ujumisriieteta.”',
    'E: „Alla kümneaastane laps ujub ainult koos täiskasvanuga.”',
    'A: „Kassast ostetud pilet kehtib kaks tundi.”',
    'D: „Basseinis on ujumismüts kohustuslik” — kõigile, ka lühikeste juustega.',
    'E: „Sügavas osas ujuvad ainult ujuda oskavad inimesed” — algaja jääb madalasse ossa.',
  ],
  '078_p_short': [
    '-tud: mida on tehtud — unustama → unustatud rätik.',
    '-nud: kes on ise midagi teinud — ujuma → ujunud mees.',
    '-tav: mida soovitatakse — soovitatav kursus.',
    '-v: kes teeb praegu — ootama → ootavad inimesed.',
    'des-vorm: samal ajal, tegija on sama (sina) — minnes.',
    'des-vorm: samal ajal, tegija on sama (mina) — ujudes.',
    '-tud (juba ostetud) või -tav (mida ostetakse) — mõlemad sobivad.',
  ],
  '078_t_reviews': [
    'Kaja: „Hommikul kella seitsmest üheksani on vett palju ja inimesi vähe.”',
    'Kaja: „Soojendatud väikeses basseinis on lastega mõnus”.',
    'Andrus: „õhtuti on kõik lukustatavad kapid kinni” — riideid ei ole kuhugi panna.',
    'Andrus: kassas 9 eurot, internetist 7 — vahe on kaks eurot.',
    'Andrus: saun suletakse kell 21, ujula on avatud kella kümneni — üks tund.',
  ],
  '078_t_exit': [
    '-tud: mida treener on kirjutanud — kirjutatud kava.',
    'des-vorm: samal ajal, kui sa oled riietusruumis — olles.',
    '-tud: mõtlema → mõeldud (kellele mõeldud).',
  ],
  // 079
  '079_d_meeting': [
    'Õige: „otsustas Riigikogu kahe tuhande kahekümne teise aasta detsembris”.',
    'Vale: „alustasid juba kahe tuhande kahekümne neljanda aasta sügisel”.',
    'Vale: direktor ütles „Ei ole” — keele- ja kultuuriõpe jätkub.',
    'Õige: „Meie koolis alustame sellega oktoobris.”',
    'Vale: õpiabi on „pärast tunde”.',
    'Õige: „uued sõnad saadetakse koju kakskeelse sõnastikuna”.',
    'Vale: „Ei. Enamik … on eksami juba teinud ja kolm õpetajat õpivad praegu.”',
  ],
  '079_p_report': [
    'Allikas on teada: kelle sõnul (omastav) ja tavaline kõneviis.',
    'Kontrollimata info: kaudne kõneviis -vat (olevat).',
    'Kontrollimata eitus: ei olevat.',
    'Otsus, tegija pole tähtis: umbisikuline otsustati.',
    'Tegija pole tähtis: umbisikuline olevik saadetakse.',
    'Käsk → viisakas palve: Kas te saaksite …?',
    'Kaudne kõne: ütles, et … ta ei tea (isik muutub).',
  ],
  '079_t_exit': [
    'Allikas: kelle sõnul — klassijuhataja sõnul.',
    'Kuuldud, kontrollimata: olevat.',
    'Viisakas palve: tingiv kõneviis saaksite.',
  ],
  // 080
  '080_d_read': [
    '(A): „küsimus … on selles, kas igaühel on üldse võimalus valida”.',
    'Sinu oma vastus: õpetaja vaatab, kas tood näite.',
  ],
  '080_d_mc': [
    '(A): diivan, kooriproov, mets, ujula — „puhkus” on igaühele erinev.',
    '(B): „Rikkalik valik pealinnas ei tähenda, et valik oleks olemas ka … külas.”',
    '(C): „vanemad ei jõua maksta või viia”.',
    '(D): umbes veerand elanikest, sisserändajatest ainult 15 protsenti.',
    '(E): „ühiskond maksab ka tegemata jätmise eest”.',
    '(F): „sama maja ja sama bussi, nii et lapsel ei oleks vaja … linna sõita”.',
    '(G): „mitte ainult neile, kellel on raha, auto ja julgust”.',
  ],
  '080_d_para': [
    '(C): „vaja on ka varustust, sõitu ja vanema aega”.',
    '(E): „kedagi ei saa sundida kooris laulma ega matkama”.',
    '(D): ühine tegevus on „koht, kus keel ja sõbrad tulevad”.',
    '(A): „Neljas ei puhka üldse, sest tal on kaks tööd ja kolm last.”',
    '(F): „üks lihtne kalender, kus on kirjas kõik … üritused ja ringid”.',
    '(B): festival ja laulupidu, aga väikestes kohtades on kõik õhtuti kinni.',
    '(G): „kui me tahame, et kõik tunneksid end Eestis kodus”.',
    '(F): „ilma nendeta ei toimuks paljusid külapäevi ega võistlusi”.',
  ],
  '080_d_cloze': [
    'Põhjus pealause järel: kuna (või sest).',
    'Vastandus: kuigi (ehkki) kursusi on palju, jääb aega vähe.',
    'Millal? alalütlev: eelmisel sügisel.',
    'Mitmuse alus (osalejad) → olid.',
    '-v kesksõna: inimene, kes räägib → rääkiv.',
    'Juhul kui + kindla kõneviisi olevik: nõustub.',
    'Pakkumine tingivas: vastutaksin (vastutama mille eest).',
    'Allikas: kelle sõnul — naabri sõnul.',
    'Tagajärg: töötavad päeval, mistõttu sobib õhtu.',
    'Tegija pole tähtis, plaan: umbisikuline olevik räägitakse.',
    'des-vormi ja pealause tegija on sama (meie): harjutame.',
    'Viisakas palve: oleksin tänulik, kui …',
  ],
  '080_d_sent': [
    'Võõras pidu → arvasin, et see on ainult siin sündinutele.',
    'Esimesel suvel ei läinud → teisel korral vabandusi enam ei olnud.',
    'Palju rahvast, kõik rahulikud → keegi ei kiirustanud.',
    'Väljak jäi vaikseks → siis hakkasid kõik laulma.',
    'Küsisin, kas kõik on korras → ta naeratas ja selgitas.',
    'Ei rääkinud peaaegu üldse → vaikus oli hea.',
    'Kartsin, et ei oska → dirigent rahustas.',
    'Ei tea, kas jõuan laulukaare alla → aga ma ei ole enam pealtvaataja. Üle jääb „ei lähe enam kunagi”, mis on loo vastand.',
  ],
  '080_p_fix': [
    'Pärast kuigi-lauset ei ole „aga”; pealause algab tegusõnaga (on).',
    'Pärast seetõttu tuleb tegusõna kohe: otsime.',
    'Kui-lauses on tegusõna lõpus (jõudsin), pealause algab tegusõnaga (helistasin).',
    'ostma → ostetud (-tud: mida on ostetud).',
    'kelle sõnul: omastav — direktori.',
    'vaatamata + alaleütlev: vihmale (tund 64).',
  ],
  '080_p_trans': [
    'Vastandus: kuigi …, pealause algab tegusõnaga.',
    'Rõhutatud „alles kevadel” alguses → tegusõna kohe: mõistsin.',
    'des-vorm: samal ajal, tegija sama — ujudes.',
    'Kontrollimata info: kaudne kõneviis — minevat.',
    'Käsk → viisakas palve tingivas: Kas te saaksite …?',
    'Põhjus nimisõnaga: omastav ja tõttu (tund 62).',
  ],
  '080_p_show': [
    'Karel: „Ausalt öeldes ei ole mul põhjust.”',
    'Maie: e-raamatud laenutatakse „raamatukogu kaudu”.',
    'Maie: „Hommikuti käivad emad väikeste lastega lugemistunnis.”',
    'Karel: „raamatukogu on tegelikult rohkem nagu kogukonnakeskus”.',
    'Maie: „käis seal üle kolmekümne inimese”.',
    'Karel: „Kui seal oleks vaikne koht, kus õppida, ja internet töötaks hästi, siis küll.”',
  ],
  '080_p_listen': [
    'Rein: „juba kümnendat aastat”.',
    'Rein: „suleti meie küla kool”.',
    'Rein: „tuli üheksa inimest”.',
    'Rein: „augusti esimesel laupäeval”.',
    'Rein: „käis seal umbes neljasada inimest”.',
    'Rein: „kõige vanem kaheksakümneaastane”.',
    'Rein: „ülejäänu kogume ise”.',
    'Rein: „Kõige suurem kulu on helitehnika.”',
    'Rein: „pidime kõik vanasse koolimajja kolima”.',
    'Rein: „kolis külla kaks uut peret”.',
  ],
  '080_p_tf': [
    'Õige: „Kümme aastat tagasi suleti meie küla kool … Siis kutsusime kokku …”',
    'Vale: „tuli üheksa inimest”.',
    'Õige: umbes 400 külastajat, külas elab 120.',
    'Vale: „Ainult vabatahtlikud.”',
    'Õige: noorim on 12-, vanim 80-aastane.',
    'Vale: „Igaüks teeb seda, mida oskab.”',
    'Vale: vallast tuleb väike toetus, ülejäänu kogutakse ise.',
    'Õige: „lapsed ja pensionärid saavad tasuta”.',
    'Vale: „Kõige suurem kulu on helitehnika.”',
    'Õige: „just see päev on paljudele kõige paremini meelde jäänud”.',
    'Vale: „kõik pidid koos tantsima väikeses saalis”.',
    'Õige: „Üks pere ütles, et otsustas külapäeval, kus nad tahavad elada.”',
  ],
  '080_t_clips': [
    'Teade 1: „kolib alates jaanuarist teisele korrusele”.',
    'Teade 2: „Kõik abilised saavad laadapäeval tasuta lõunasöögi.”',
    'Teade 3: „kolitakse … kesklinna väljakult kontserdimajja”.',
    'Teade 4: „toimuvad laste ujumistunnid naaberlinna ujulas”.',
    'Teade 5: „Uue võtme saab kätte juhatuse esimehe käest neljapäeval”.',
    'Teade 6: „Ujula avatakse pärast remonti märtsis.”',
  ],
  '080_t_ask': [
    '„vahetatakse basseini veepuhastussüsteem”.',
    '„Saun ja jõusaal jäävad avatuks”.',
    '„Kaardi kasutamata päevad lisatakse automaatselt”.',
    '„esitage avaldus … kuni 15. detsembrini”.',
    '„Laste ujumistunnid jätkuvad naaberlinna ujulas.”',
    '„lapsevanem peab lapse eelmisel päeval registreerima”.',
    '„vesiaeroobika toimub remondi ajal saalis ilma veeta”.',
    '„Avamispäeval on ujumine kõigile tasuta.”',
  ],
};

// ---- v6 helpers (the same mechanisms as b2/module11.js … b2/module15.js) -------------------------------------------
// G18: the vocab block brings back three old words (3–15 lessons back); they are named on the sheet and used in the input
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line;
// both are printed on the learner's card too (the fold-out card is UI work, v6 §2 i)
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 077–079 (replaces the warm-up talk, not an extra block)
const revision = (id, of, instruction) => {
  const b = B.writing(id, 'Parandatud versioon.', instruction, [3, 4]);
  return teach(tag({ ...b, data: { ...b.data, revisionOf: of } }, { task: 'W10' }),
    '„Parandatud versioon” (5 minutit, v6): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodutekstis märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe: kas viga on parandatud? Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui õppija kodutööd ei teinud, parandab ta tunni mustandi kolm lauset.');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on one rubric criterion)
const draft = (id, title, instruction, criterion, range = [6, 10]) => teach(tag(B.writing(id, `Mustand tunnis: ${title} (10 minutit).`, instruction, range), { task: 'W11', level: 3 }),
  `Mustand tunnis, 10 minutit (v6): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — ${criterion}. Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris: kaaslane loeb ja ütleb hindamisjuhendi selle rea järgi üht head ja üht parandust. Kui aega jääb vähe, piisab kolmest lausest.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do (the main task's skill), done in class
const exitTalk = (id, instruction, questions, note) => teach(tag(exitCheck(inLesson(B.speaking(id, 'Väljumine: 30 sekundit.', instruction, questions, [30, 60]))), { task: 'S11', fluency: true }),
  `Väljumiskontroll (v6 G14), 3 minutit: üks sooritus tunni oskusest, mitte vormiküsimused. Kuula, ära sega vahele. ${note} Lõpus üks tugevus ja üks parandus.`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
const selfCheck = (id, criteria, stamp, titleMore) => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0 — veel mitte, 1 — osaliselt, 2 — jah. Kirjuta alla üks oma lause, mis seda tõendab.', criteria, evidence: true } };
};
// the home text: the draft finished at home + the 1-min voice message + Harjuta (v6 G18); the sheet gives few lines
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// G25: the module's peer exchange (a classmate reads the product and answers) and media log („Minu eesti keele võrgustik”)
const peerReply = (b) => ({ ...b, data: { ...b.data, peerReply: 'Kursusekaaslane loeb loo ja vastab: kaks tähte (mis oli hea), üks soov ja üks küsimus loo kohta.', realAddressee: 'kursusekaaslane' } });
const mediaLog = (b) => ({ ...b, data: { ...b.data, mediaLog: true } });
// a free rewrite is checked by the teacher (v6 G19): the keys are model answers
const openTask = (b) => ({ ...b, data: { ...b.data, open: true } });
// a control's rubric stays directly under the task it scores (courseSheet.js lessonOrder)
const keepPlace = (b) => ({ ...b, data: { ...b.data, keepPlace: true } });
// two blocks side by side on one row (the sheet's page balance)
const half = (b) => ({ ...b, width: 'half', span: 6 });
// v5 G6: a lesson recording is heard twice; in the mock every recording is locked (heard twice, the L1 clips once)
const twiceInLesson = (b) => ({ ...b, data: { ...b.data, plays: 2 } });
const once = (b) => ({ ...b, data: { ...b.data, plays: 1, lockPlays: true } });
const twice = (b) => ({ ...b, data: { ...b.data, plays: 2, lockPlays: true } });
const HARJUTA = 'Harjuta → moodul 16: sõnad ja vormid (10 min).';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 11–15, the grammar line names module 16)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (kuigi …, on; seetõttu otsin; alles hiljem sain; lukustatav kapp, duši all käies; direktori sõnul, olevat, otsustati, kas te saaksite) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample) => {
  const b = B.rubricW2(id, title);
  return teach({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Kontrolli oma teksti enne saatmist.', criteria: B2_WRITING.map(([name], i) => ({ name, max: 3, hint: B2_WRITING_SHORT[i] })) } }, sample);
};

// why a v4 block left the sheet
const CUT_HOOK = 'v5/v6: station 1 is the cold task (076) or the 5-min „Parandatud versioon” (077–079); the hook text and the warm-up talk merged into it';
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_STATS = '„Kas teadsid?” with exact statistics (owner 2026-11-25: adapted texts, no exact numbers; v5 §4: cut unless the task uses it)';
const CUT_DRILL = 'exit gaps → Harjuta (v6 G14: the exit is a 30–60-s performance of the can-do, not three form items)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home text on the sheet carries the 1-min voice message and the Harjuta link (v5 §3, v6 G18)';
const CUT_OLDTASK = 'v4 task replaced by the v6 task of the same station (new id, other block type)';
const CUT_AUDIO = 'recording under 3 minutes (v5 G3/G4: a B2 listening input is 3–4 min with 8–12 items): the longer recording has a new id (…b), this block keeps its old mp3 for the sheets already given out (owner 2026-11-30)';
const RETIRE_WHY = {
  '076_d_radio': CUT_AUDIO, '076_d_know': CUT_STATS, '076_t_draft': 'letter cloze (a second reading on Kasuta): the connectors are produced in 076_p_forms now, the letter is drafted in 076_p_draft',
  '077_d_open': 'v4 topic opener (≈ 320 words): the lesson\'s one input is now the longer text 077_d_read (v5: B2 reading 400–600 words with inference questions)', '077_t_story': CUT_INPUT,
  '077_t_write': CUT_OLDTASK,
  '078_d_rules': 'house rules as a separate short text: they are sections A–F of the lesson\'s one reading 078_d_read now', '078_d_know': CUT_STATS, '078_t_reviews': 'the two reviews are sections G–H of the reading 078_d_read now (v5: one input per lesson)', '078_t_review': CUT_OLDTASK,
  '079_d_meeting': CUT_AUDIO, '079_d_know': 'law facts as a „Kas teadsid?” box (v5 §4: cut unless the task uses it); the facts are in the meeting 079_d_meetingb', '079_t_chat': CUT_INPUT,
  '079_t_product': 'module product card: the four home texts are collected in the mock (080_t_product), the lesson ends with the summary 079_t_mail', '079_t_letter': CUT_OLDTASK,
  '080_p_listen': CUT_AUDIO.replace('a B2 listening input is 3–4 min with 8–12 items', 'v6 §2 g, a B2 control\'s longest recording ≥ 150 s, ≥ 30 % of the gap answers paraphrased'),
  '080_t_present': 'S1 talk about the text folder: S1 is now the true parallel of the module\'s spoken cold task 076_d_cold (080_t_cold, v6 §2 g); the folder is the follow-up question',
};
const reasonFor = (id) => RETIRE_WHY[id] || (/_d_(hook|talk)$/.test(id) ? CUT_HOOK : /_t_more$/.test(id) ? CUT_EXTRA
  : /_t_exit$/.test(id) ? CUT_DRILL : /_t_(home|homework|letter|review|write)$/.test(id) ? CUT_HOME : CUT_OLDTASK);

// a v4 block that left the sheet: hidden with its reason, its old explanation kept (v5 §4)
const V4_BLOCKS = Object.fromEntries(Object.values(V4).flatMap((l) => ['discover', 'practice', 'transfer'].flatMap((p) => l[p] || [])).map((b) => [b.id, b]));
const retire = (id) => {
  const b = V4_BLOCKS[id];
  if (!b) throw new Error(`module16: v4 plokki ${id} ei ole`);
  return hide(OLD_WHY[id] ? why(b, OLD_WHY[id]) : b, reasonFor(id));
};
// a v4 block kept on the v6 sheet as it was (the mock 080), with its explanation
const kept = (id, data = {}) => {
  const b = V4_BLOCKS[id];
  if (!b) throw new Error(`module16: v4 plokki ${id} ei ole`);
  const k = OLD_WHY[id] ? why(b, OLD_WHY[id]) : b;
  return { ...k, data: { ...k.data, ...data } };
};
// every v4 block of the lesson that is not on the v6 sheet goes, hidden, to the end of its own phase (a kept id must keep
// its block type)
const withRetired = (lessons) => Object.fromEntries(Object.entries(lessons).map(([id, l]) => {
  const used = new Map(['discover', 'practice', 'transfer'].flatMap((p) => (l[p] || []).map((b) => [b.id, b])));
  const phases = Object.fromEntries(['discover', 'practice', 'transfer'].map((p) => {
    const old = (V4[id]?.[p] || []).filter((b) => !used.has(b.id)).map((b) => retire(b.id));
    return [p, [...(l[p] || []), ...old]];
  }));
  used.forEach((b, bid) => {
    if (V4_BLOCKS[bid] && V4_BLOCKS[bid].type !== b.type) throw new Error(`module16: ${bid} oli ${V4_BLOCKS[bid].type}, nüüd ${b.type}`);
  });
  return [id, { ...l, ...phases }];
}));

// the purpose of every task („kes, kellele, mis tulemus”, stations.js st-purpose) for the teacher page — not printed in the
// instruction (v6 §2 e, G22: the instruction stays ≤ 25 words)
const PURPOSE = {
  '076_d_cold': 'Õpetaja kuuleb mooduli alguses, kuidas sa praegu arvamust ütled.',
  '076_d_scheme': 'Skeem on sinu kirja plaan: mida omanik kirjast otsib.',
  '076_d_radiob': 'Kuuled maaklerilt, mida korteri omanik üürniku kirjast päriselt otsib.',
  '076_p_forms': 'Sinu kirja laused on seotud, nagu mõtleva inimese kirjas.',
  '076_p_link': 'Seotud laused näitavad omanikule inimest, mitte ankeeti.',
  '076_p_draft': 'Kirja algus on valmis ja õpetaja märgib kolm lauset.',
  '076_t_call': 'Sina ja omanik lepite kokku aja ja tingimused, mis sobivad mõlemale.',
  '076_t_say': 'Näitad 30 sekundiga, et oskad end omanikule tutvustada.',
  '076_t_self': 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.',
  '076_t_mail': 'Omanik saab kirja, mille põhjal ta tahab sind kohtuma kutsuda.',
  '076_t_rubric': 'Enne saatmist näed, mille eest hindaja punkte annab.',
  '077_d_revise': 'Sinu kiri omanikule saab paremaks ja sa näed oma vigu.',
  '077_d_read': 'Tead pärast lugemist, mis Eestis uustulnukat üllatab ja miks.',
  '077_d_facts': 'Näitad, et saad aru ka sellest, mida tekst otse ei ütle.',
  '077_p_order': 'Õige sõnajärg hoiab kuulaja sinu loos.',
  '077_p_voice': 'Sinu lugu kõlab raadios elavalt, mitte nagu loetelu.',
  '077_p_draft': 'Loo algus on valmis ja õpetaja märgib kolm lauset.',
  '077_t_contest': 'Žürii kuulab sinu lugu lõpuni ja teab, mis oli sulle tähtis.',
  '077_t_say': 'Näitad 30 sekundiga, et oskad loo tähtsa hetke esile tõsta.',
  '077_t_self': 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.',
  '077_t_post': 'Raadio kodulehe lugejad ja kursusekaaslane loevad sinu lugu.',
  '077_t_rubric': 'Enne saatmist näed, mille eest hindaja punkte annab.',
  '078_d_revise': 'Sinu lugu saab paremaks ja sa näed oma vigu.',
  '078_d_read': 'Tead pärast lugemist, mida ujulas esimest korda vaja on.',
  '078_d_match': 'Leiad kiiresti õige lõigu — nii saad sõbrale kindla vastuse anda.',
  '078_p_short': 'Sinu arvustuse laused on lühikesed ja täpsed, nii et lugeja leiab kiiresti, mis on tähtis.',
  '078_p_shorter': 'Sinu kirjeldus on lühike ja täpne nagu hea arvustus.',
  '078_p_draft': 'Arvustuse algus on valmis ja õpetaja märgib kolm lauset.',
  '078_t_info': 'Sõber teab, millal minna, mida kaasa võtta ja mida karta pole vaja.',
  '078_t_say': 'Näitad 30 sekundiga, et oskad nõu anda lühidalt ja täpselt.',
  '078_t_self': 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.',
  '078_t_mail': 'Järgmine külastaja teab sinu arvustusest, mida oodata.',
  '078_t_rubric': 'Enne saatmist näed, mille eest hindaja punkte annab.',
  '079_d_revise': 'Sinu arvustus saab paremaks ja sa näed oma vigu.',
  '079_d_scheme': 'Skeemist näed, mis on fakt, mis otsus ja mis kuulujutt.',
  '079_d_meetingb': 'Kuuled ise, mida koosolekul öeldi, ja saad kuulujutule vastata faktiga.',
  '079_p_forms': 'Annad edasi täpselt, kes mida ütles ja mis on kontrollimata.',
  '079_p_report': 'Kui annad edasi täpselt, ei sünni sinust uut kuulujuttu.',
  '079_p_draft': 'Kokkuvõtte algus on valmis ja õpetaja märgib kolm lauset.',
  '079_t_retell': 'Naaber teab fakte ja järgmist sammu, kuulujutt jääb pidama.',
  '079_t_say': 'Näitad 30 sekundiga, et eristad fakti ja kuulujuttu.',
  '079_t_self': 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.',
  '079_t_mail': 'Need, kes ei saanud tulla, teavad sinu kirja järgi, mis on otsustatud.',
  '079_t_rubric': 'Enne saatmist näed, mille eest hindaja punkte annab.',
  '080_t_cold': 'Näed, kuidas su rääkimine on mooduli algusest muutunud.',
};
const withPurposes = (lessons) => Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, { ...l, ...Object.fromEntries(['discover', 'practice', 'transfer'].map((p) => [p, (l[p] || []).map((b) => (PURPOSE[b.id] ? { ...b, data: { ...b.data, purpose: PURPOSE[b.id] } } : b))])) }]));

// the radio advice of 076: an invented estate agent on what an owner looks for in a tenant's letter (Harno B2 L3)
const RADIO_076 = [
  'Saatejuht: Tere! Siin „Kodu ja raha”. Hea üürikorteri leidmine on jälle raske: kuulutusi on vähem, huvilisi aga sama palju kui varem. Stuudios on kinnisvaramaakler Tiina Oja. Tiina, mis turul praegu toimub?',
  'Tiina: Kui kuulutus on hea ja hind mõistlik, saab omanik juba esimesel päeval kümneid kirju. Mul on olnud juhtumeid, kus ühe kahetoalise korteri peale oli nelikümmend huvilist. Omanik ei jõua kõigile vastata, seetõttu loeb ta kirju väga kiiresti. Esimesed kaks lauset otsustavad, kas ta loeb edasi.',
  'Saatejuht: Mida omanik nendest esimestest lausetest otsib?',
  'Tiina: Kolme asja. Kes sa oled, miks sa just seda korterit tahad ja kas sinuga on lihtne. Kuigi kiri peab olema lühike, ei tohi see olla ainult „Tere, kas korter on veel vaba?”. Sellisele kirjale omanik tavaliselt ei vastagi, sest ta ei tea sinust midagi.',
  'Saatejuht: Kas omanik võib nõuda, et ma kirjutaksin oma palgast?',
  'Tiina: Nõuda ta seda ei saa, aga ta tahab teada, kas üür tuleb õigel ajal. Piisab, kui kirjutad, et sul on kindel töö või stipendium. Täpset summat ei pea kirjutama. Usaldus tekib muust: kui kirjutad konkreetselt ja ausalt, oled juba pool teed käinud.',
  'Saatejuht: Aga kui mul on koer või väike laps?',
  'Tiina: Ütle see kohe ausalt ja lisa lahendus. Näiteks: koer on täiskasvanud ja harjunud korteris elama. Juhul kui omanik soovib, võib lepingusse lisada tingimuse, et kahju korral maksad remondi ise. Ehkki ausus võib mõne omaniku eemale peletada, säästab see mõlema aega. Kõige halvem on see, kui omanik saab koerast teada alles võtmete üleandmisel.',
  'Saatejuht: Mis teeb kirja meeldejäävaks?',
  'Tiina: Üks väike detail. Näiteks: „Töötan öösiti haiglas, seetõttu olen päeval kodus vaikselt.” Või: „Mu tütar käib teie maja kõrval koolis, mistõttu see asukoht sobib meile ideaalselt.” Selline lause näitab, et oled kuulutust päriselt lugenud ega saada sama kirja kümnele omanikule.',
  'Saatejuht: Ja kuidas kiri lõpetada?',
  'Tiina: Lõpus tee üks konkreetne ettepanek: millal sa saad korterit vaatama tulla ja kellele omanik võib helistada, kui ta tahab sinu kohta küsida. Eelmise omaniku telefoninumber on väga hea soovitus. Samal ajal kui teised saadavad ühe rea, saadad sina pildi endast.',
  'Saatejuht: Kas kirja võib saata ka hilja õhtul?',
  'Tiina: Võib, aga parem on kirjutada hommikul, kui omanik alles hakkab kirju lugema. Kui näed kuulutust õhtul, kirjuta kohe mustand ja saada see hommikul, kui oled selle veel kord läbi lugenud. Siis märkad ka kirjavigu, mis väsinuna kahe silma vahele jäävad.',
  'Saatejuht: Kui pikk peaks kiri olema?',
  'Tiina: Mitte pikem kui üks ekraanitäis. Viis kuni seitse lauset on parajalt. Ja kirjuta nagu inimene, mitte nagu ankeet. Mitte „Ma töötan. Mul on palk. Ma olen rahulik.”, vaid „Kuna töötan kolmandat aastat samas kohas, on mu sissetulek kindel.”',
  'Saatejuht: Aitäh, Tiina!',
];

// the parents' meeting of 079 (Harno B2 L4): an invented school and head teacher, the real frame of the law of 2022
const MEETING_079 = [
  'Direktor: Tere õhtust, head lapsevanemad! Aitäh, et tulite, kuigi on tööpäeva õhtu. Alustan kõige tähtsamast. Nagu teate, otsustas Riigikogu kahe tuhande kahekümne teise aasta detsembris, et Eesti koolid lähevad järk-järgult üle eestikeelsele õppele. Lasteaiad ning esimene ja neljas klass alustasid juba kahe tuhande kahekümne neljanda aasta sügisel. Põhikoolis õpivad kõik klassid eesti keeles kahe tuhande kahekümne üheksanda aasta sügiseks. Mõistan, et see teeb paljudele muret. Seepärast räägin täna ainult faktidest ja vastan kõigile küsimustele.',
  'Lapsevanem: Vestlusgrupis kirjutati, et emakeelt enam üldse ei õpetata. Kas see on tõsi?',
  'Direktor: Ei ole. Seadus ütleb, et kui vähemalt kümnel õpilasel on sama emakeel või kodukeel, saavad nad keele- ja kultuuriõpet. Meie koolis alustame sellega oktoobris, kaks korda nädalas. Palun ärge uskuge kõike, mida vestlusgrupis kirjutatakse. Ametlik info tuleb alati e-kooli kaudu. Kui teil e-kooli parooli ei ole, küsige seda kooli sekretärilt.',
  'Lapsevanem: Kuulsin, et eesti keele tunde tuleb nüüd nii palju, et kehalist kasvatust ja muusikat enam ei olevat. Kas see on õige?',
  'Direktor: Ei ole õige. Tunniplaan jääb samaks, muutub ainult õppekeel. Kehaline kasvatus, muusika ja kunst jäävad alles. Uue tunniplaani näete e-koolis augusti lõpus.',
  'Lapsevanem: Aga kui laps ei saa matemaatikast eesti keeles aru?',
  'Direktor: Selleks on meil kaks lahendust. Esiteks on igal kolmapäeval pärast tunde õpiabi, kus õpetaja seletab teemat uuesti ja aeglasemalt. Teiseks otsustati õpetajate koosolekul, et uued sõnad saadetakse koju kakskeelse sõnastikuna, et ka vanemad saaksid aidata. Esimene sõnastik tuleb juba järgmisel nädalal. Õpiabi on kõigile lastele, mitte ainult neile, kellel on hinded halvad.',
  'Lapsevanem: Kas lapsed võivad vahetunnis omavahel vene keeles rääkida?',
  'Direktor: Muidugi võivad. Vahetunnis räägivad lapsed nii, nagu nad tahavad, ja keegi ei keela neil emakeelt kasutada. Tunnis on õppekeel eesti keel, aga õpetaja võib vajaduse korral midagi ka teises keeles üle seletada.',
  'Lapsevanem: Kas lapsevanematele on ka kursusi?',
  'Direktor: Jah. Koostöös linnaga algab novembris kooli majas tasuta eesti keele kursus lapsevanematele. Kohti on kakskümmend. Registreerida saab klassijuhataja kaudu kuni järgmise reedeni. Kui soovijaid on rohkem, alustab jaanuaris veel üks kursus.',
  'Lapsevanem: Ja kas see vastab tõele, et kõik õpetajad vahetatakse välja?',
  'Direktor: Ei. Enamik meie õpetajaid on vajaliku keeleeksami juba teinud ja kolm õpetajat õpivad praegu. Keegi ei pea selle pärast koolist lahkuma. Me toetame neid, kes õpivad.',
  'Lapsevanem: Kas ma võin klassijuhatajale ka vene keeles kirjutada?',
  'Direktor: Võite. Klassijuhataja vastab teile vajaduse korral tõlkeprogrammi abil. Kõige tähtsam on, et te küsiksite ega jääks üksi muretsema.',
  'Lapsevanem: Kas me võiksime saada selle koosoleku kokkuvõtte ka kirjalikult?',
  'Direktor: Muidugi. Klassijuhataja saadab kokkuvõtte e-kooli kaudu reedel. Ja veel üks palve: kui kuulete midagi, mis teid muretsema paneb, pöörduge otse minu või klassijuhataja poole. Kuulujutud levivad kiiremini kui tõde ja need eksitavad ka lapsi. Järgmine koosolek on jaanuaris.',
];

// the interview of 080's L3 (≈ 3 min): the organiser of a village day (invented); the facts of 080_p_tf are unchanged
const INTERVIEW_080 = [
  'Saatejuht: Tere! Stuudios on Rein Kask, kes korraldab juba kümnendat aastat ühes Lõuna-Eesti külas suvist külapäeva. Rein, kuidas see kõik algas?',
  'Rein: Kümme aastat tagasi suleti meie küla kool. Inimesed hakkasid ütlema, et küla sureb välja, sest noored pered kolivad linna. Siis kutsusime kokku kõik, kes tahtsid midagi teha. Tuli üheksa inimest. Arvasime, et teeme ühe peo ja kõik.',
  'Saatejuht: Ja mis teil nüüd on?',
  'Rein: Külapäev on alati augusti esimesel laupäeval. Hommikul on laat, kus kohalikud müüvad oma köögivilja, mett ja käsitööd. Lastele on väike loomaaed, kuhu naabrid toovad oma kitsed ja küülikud. Päeval mängivad lapsed vanu mänge ja õhtul on kontsert ja tants. Eelmisel aastal käis seal umbes neljasada inimest, kuigi külas elab ainult sada kakskümmend.',
  'Saatejuht: Kes seda kõike teevad?',
  'Rein: Ainult vabatahtlikud. Meil on umbes nelikümmend abilist, kõige noorem on kaheteistkümne- ja kõige vanem kaheksakümneaastane. Igaüks teeb seda, mida oskab: üks küpsetab, teine parandab lava, kolmas õpetab lastele vanu mänge. Keegi ei käsi kedagi, aga kõik teavad, mis on nende ülesanne.',
  'Saatejuht: Kust tuleb raha?',
  'Rein: Väike toetus tuleb vallast, ülejäänu kogume ise. Pilet maksab viis eurot, lapsed ja pensionärid saavad tasuta. Kõige suurem kulu on helitehnika, sest ilma hea helita ei ole kontserti. Toidu toovad abilised ise kodust ja müüme seda odavalt.',
  'Saatejuht: Mis on olnud kõige raskem?',
  'Rein: Ilm. Kolm aastat tagasi sadas terve päeva vihma ja me pidime kõik vanasse koolimajja kolima. Saal oli väike ja inimesi palju. Aga just see päev on paljudele kõige paremini meelde jäänud, sest kõik pidid koos tantsima väikeses saalis ja keegi ei tahtnud koju minna.',
  'Saatejuht: Kas teil on ka uustulnukaid?',
  'Rein: On küll. Igal aastal tuleb keegi, kes on alles kolinud ja kedagi ei tunne. Me paneme ta kohe mõnda töörühma. Pärast päeva tunneb ta juba kümmet inimest. See on parem kui ükskõik milline koosolek.',
  'Saatejuht: Ja kas küla elab?',
  'Rein: Elab. Eelmisel aastal kolis külla kaks uut peret. Üks pere ütles, et otsustas külapäeval, kus nad tahavad elada. Nüüd on nende vanem poeg meie kõige noorem abiline.',
  'Saatejuht: Mida soovitad teistele küladele?',
  'Rein: Alustage väikselt. Esimene külapäev ei pea olema suur. Kutsuge kokku need, kes tahavad midagi teha, ja andke igaühele üks ülesanne, mida ta oskab. Ja ärge kartke vihma — vahel tuleb just halvast ilmast kõige parem päev.',
  'Saatejuht: Aitäh, Rein!',
];

export const LESSONS = withPurposes(withShapes(withRetired({
  'b1b2-076': {
    title: 'Kaks tuba, nelikümmend huvilist: miks peaks omanik valima just sinu?',
    phases: grammar('Kordamine: kuna, sest, kui · B2: kuigi / ehkki, juhul kui, samal ajal kui, seetõttu, mistõttu; tegusõna kohe pärast seetõttu ja pärast kõrvallauset'),
    format: 'case',
    topic: 'home',
    canDo: 'Ma saan aru umbes 3-minutilisest raadionõuandest, mida korteri omanik üürniku kirjast otsib, lepin telefonis omanikuga tingimused kokku ja kirjutan omanikule umbes 140-sõnalise tutvustava kirja; seon mõtted sidenditega (kuigi, ehkki, juhul kui, samal ajal kui, seetõttu, mistõttu).',
    teacherPage: {
      goal: 'Холодная задача (устно); радиосовет маклера (L3); связки и порядок слов; звонок хозяйки со скрытой информацией; дома письмо ≈ 140 слов по реальному объявлению.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; радио дважды, пропуски 1–6; станция 3 — правило и 10 пропусков, черновик 3 предложения; звонок — только первые два сомнения хозяйки, без скрытой информации.',
      hook: '«Väide: „Ka sõbrale korterit üürides peaks alati olema kirjalik leping.”» Ученик думает 1 минуту и говорит 1 минуту без помощи. Это холодная задача модуля (устно; модуль 15 мерил письмо): не помогайте, не давайте фраз, не исправляйте; запишите на телефон, если ученик согласен. В уроке 080 (Vahehindamine 4, rääkimine 1) ученик говорит параллельную задачу в тех же условиях (080_t_cold).',
      plan: [
        '0–5: станция 1 — холодная задача: 1 минута подумать, 1 минута говорить; заметки сохраните до 080',
        '5–27: станция 2 — 10 слов + 3 на повтор (2 мин), схема «что хозяйка ищет в письме» (1 мин), стратегия: прочитать предложения с пропусками и предсказать (2 мин), радио дважды (8 мин), 10 пропусков (Harno L3), сверка в паре',
        '27–47: станция 3 — kuna / sest / kui одной строкой (B1), B2: kuigi, juhul kui, samal ajal kui, seetõttu, mistõttu и глагол после них; 10 пропусков с выбором связки, 7 пар предложений; черновик письма (10 мин), обратная связь — связность',
        '47–67: станция 4 — хозяйка звонит: ученик отвечает на сомнения и договаривается, вы — хозяйка со скрытой информацией',
        '67–75: выход: 30 секунд — почему хозяйке стоит выбрать меня; самооценка 0–1–2 + своё предложение; домашнее задание: письмо ≈ 140 слов, реальное объявление на kv.ee, голосовое 1 мин, Harjuta; три отмеченных предложения из итогового текста модуля 15 (074) — в «Minu vead»',
        'Kui aega jääb (75–90): игра «три объявления, один выбор» (объявления A, B, C — в заметке к звонку)',
      ],
      sources: 'Радиосовет «Kodu ja raha» — учебный текст KeeleSepp (маклер Тийна Оя и ведущий вымышлены), без точной статистики (раньше: «на 7 % меньше квартир», «400–650 € в месяц», «150 студентов в очереди» — убрано, owner 2026-11-25). Советы о письме (кто ты, почему эта квартира, честно о собаке и ребёнке, контакт прежнего хозяина) — общая практика, не закон; о залоге и договоре этот урок не говорит (это было в модуле 4). Реальный источник домашнего задания: портал объявлений kv.ee (https://www.kv.ee) — ученик сам выбирает одно объявление; автор страницу не открывал, проверьте ссылку перед уроком.',
      groups: 'Холодная задача — каждый сам. Радио — каждый сам, сверка в паре. Черновик — каждый сам, партнёр читает по строке рубрики «Ülesehitus ja sidusus». Станция 4 — пары: арендатор и хозяйка с вашей карточкой, потом смена; в 1:1 хозяйка — вы.',
      errors: [
        '«Kuigi mul on koer, aga ta on vaikne» → «Kuigi mul on koer, on ta vaikne» (после kuigi-предложения нет aga; главное предложение начинается с глагола).',
        '«Seetõttu ma otsin uut kodu» → «Seetõttu otsin ma uut kodu» (после seetõttu, seega глагол сразу вторым).',
        '«Juhul kui te soovite, ma saadan …» → «Juhul kui soovite, saadan …» (после придаточного — сначала глагол).',
        '«Samal ajal, kui …» — запятая не нужна внутри связки: «samal ajal kui» пишется без запятой, запятая — перед всей связкой.',
      ],
      notes: [
        'Звонок (v6 §2 d, phone): ученик не читает карточку вслух, а отвечает на сомнения хозяйки и договаривается. Скрытая информация — в заметке под звонком, давайте её по одной.',
        'Никто не обязан рассказывать о своих доходах и семье: ситуация может быть выдуманной. Студенту — комната или общежитие; пенсионеру — переезд ближе к детям; маме — квартира у школы; уставшему после смены — «как написать коротко и чтобы ответили».',
        'Слова на повтор (ettepanek из урока 69, nõudma из 68, usaldus из 71) звучат в радио: попросите ученика поднять руку, когда услышит.',
      ],
    },
    discover: [
      station(teach(tag(inLesson(B.speaking('076_d_cold', 'Külm algus: arvamus ühe minutiga.', 'Mõtle 1 minut ja räägi siis 1 minut väitest „Ka sõbrale korterit üürides peaks alati olema kirjalik leping.” Ütle seisukoht, põhjus, näide ja vastuargument.', [
        'Mis on sinu seisukoht?',
        'Miks? Too näide.',
        'Mida ütleks keegi, kes arvab teisiti?',
      ], [60, 90])), { task: 'S02', fluency: true }),
      'Mooduli külm ülesanne (algtase), 1 + 1 minutit, suuliselt (moodul 15 mõõtis kirjutamist, moodul 16 mõõdab rääkimist). Ära aita, ära anna fraase ega algust, ära paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu sidendit (kuigi, seetõttu, juhul kui …), kas tegusõna on pärast seetõttu ja kõrvallauset õigel kohal, ja 2–3 korduvat viga. Hoia märkmed alles: vahehindamisel b1b2-080 räägib õppija paralleelse ülesande samades tingimustes (rääkimine 1, 080_t_cold) ja te võrdlete.'), 1, 5),
      station(withReview(tag(B.vocab('076_d_vocab', 'Tunni sõnad.', ['üürima — снимать (жильё)', 'üürileandja — арендодатель', 'üürnik — квартиросъёмщик', 'kuulutus — объявление', 'huviline — желающий', 'usaldusväärne — надёжный', 'tutvustama — представлять', 'tingimus — условие', 'sissetulek — доход', 'lemmikloom — домашнее животное']), { topic: ['üürnik', 'üürileandja', 'huviline', 'kuulutus', 'maakler', 'ankeet', 'ekraanitäis', 'stipendium', 'üleandmine'] }), ['ettepanek', 'nõudma', 'usaldus']), 2, 22),
      teach(tag(B.diagram('076_d_scheme', 'formula', { title: 'Skeem: mida omanik kirjast otsib?', instruction: 'Loe skeem enne kuulamist läbi. Kuulates kirjuta igale reale üks nõuanne raadiost.', nodes: 'Kes sa oled? | …\nMiks just see korter? | …\nKas sinuga on lihtne? | …\nMis võib muret teha — ja sinu lahendus | …\nKirja lõpp: ettepanek | …' }, 'full', 'g_notice'), { task: 'L03' }),
        'Skeem on enne saadet ja on õppija kirja plaan; esimesel kuulamisel kirjutab õppija igale reale ühe nõuande (1–2 sõna), teisel täidab lüngad (mustand jaamas 3, kodukiri). Täidetud: kes — töö või stipendium, ilma täpse summata; miks — üks detail kuulutusest („tütar käib kõrval koolis”); kas lihtne — aus, konkreetne, mitte ankeet; mure — koer või laps kohe ausalt + lahendus (tingimus lepingus); lõpp — vaatamise aeg ja eelmise omaniku telefon.'),
      why(teach(tag(twiceInLesson(B.listening('076_d_radiob', 'Kuulamine: raadionõuanne üürnikule.', 'Enne kuulamist loe laused ja ennusta. Kuula kaks korda. Kirjuta igasse lünka 1–2 sõna.', RADIO_076, [
        'Tiina sõnul on ühe korteri peale olnud koguni [nelikümmend|40] huvilist.',
        'Kas omanik loeb kirja edasi, otsustavad esimesed kaks [lauset].',
        'Kirjale „Kas korter on veel vaba?” omanik tavaliselt [ei vasta|ei vastagi].',
        'Oma palga täpset [summat] ei pea kirjale kirjutama.',
        'Piisab, kui kirjutad, et sul on kindel töö või [stipendium].',
        'Koerast või väikesest lapsest tuleb omanikule kirjutada kohe [ausalt].',
        'Kõige halvem on, kui omanik kuuleb koerast alles [võtmete üleandmisel|üleandmisel].',
        'Hea detail näitab, et oled kuulutust päriselt [lugenud].',
        'Kirja lõpus tasub teha üks konkreetne [ettepanek].',
        'Kiri ei tohiks olla pikem kui üks [ekraanitäis].',
      ], 'g_listen')), { voice: 'interview', task: 'L04', harno: 'L3' }),
      'Kuulamine, umbes 22 minutit koos sõnade ja skeemiga (umbes 3 minutit, kaks korda). Strateegia (v6 §2 l, kuulamine: ennusta → võtmesõnad → kontrolli): õppija loeb lünkadega laused ja ennustab pliiatsiga, mis sõna tuleb. Eksaminurk (Harno B2 kuulamine, osa 3): lünka 1–2 sõna. Pärast küsi: „Milline nõuanne on sinu jaoks uus?” Kui õppijal ei ole koera ega last, küsi: „Mis võiks omanikku sinu puhul muretsema panna?” (töö öösel, õppimine, kolimine sügisel). Kordamise sõnad (ettepanek, nõudma, usaldus) on saates.'), [
        'Tiina: „ühe kahetoalise korteri peale oli nelikümmend huvilist”.',
        'Tiina: „Esimesed kaks lauset otsustavad, kas ta loeb edasi.”',
        'Tiina: „Sellisele kirjale omanik tavaliselt ei vastagi.”',
        'Tiina: „Täpset summat ei pea kirjutama.”',
        'Tiina: „sul on kindel töö või stipendium”.',
        'Tiina: „Ütle see kohe ausalt ja lisa lahendus.”',
        'Tiina: „Kõige halvem on see, kui omanik saab koerast teada alles võtmete üleandmisel.”',
        'Tiina: „Selline lause näitab, et oled kuulutust päriselt lugenud.”',
        'Tiina: „Lõpus tee üks konkreetne ettepanek.”',
        'Tiina: „Mitte pikem kui üks ekraanitäis.”',
      ]),
    ],
    practice: [
      station(teach(B.notice('076_p_notice', 'Märka: kuigi kiri peab olema lühike, ei tohi …', [
        'Raadiost: „Kuigi kiri peab olema lühike, ei tohi see olla ainult üks rida.” · „Juhul kui omanik soovib, võib lisada tingimuse.” · „Töötan öösiti, seetõttu olen päeval vaikselt.”',
        'Kordamine (B1): kuna, sest, kui: Kuna töötan lähedal, sobib see korter mulle.',
        'B2, vastandus: **kuigi** / **ehkki** + kõrvallause; pealause algab tegusõnaga: Kuigi korter on väike, on see valge.',
        'B2, tingimus ja aeg: **juhul kui** (ametlikum kui „kui”) · **samal ajal kui** (aeg ja vastandus korraga).',
        'B2, tagajärg: **seetõttu** + kohe tegusõna (Seetõttu otsin ma …) · koma + **mistõttu** + kõrvallause (…, mistõttu see sobib).',
        'Vene keeles „хотя …, но …” — eesti keeles pärast kuigi-lauset „aga” ei tule: Kuigi mul on koer, on ta vaikne.',
      ], 'full'), 'Kordamine ühe minutiga (kuna, sest, kui). Siis B2 samm: neli seost ja tegusõna koht. Küsi iga näite juures: „Mis seos see on — vastandus, tingimus, aeg või tagajärg? Kus on tegusõna?” L1 rida: vene „хотя …, но” annab vea „Kuigi …, aga …”.'), 3, 20),
      why(teach(tag(B.gaps('076_p_forms', 'Kirja laused: vali seos.', 'Kirjuta lünka sidend. Sulgudes on seos. Panka ei ole.', [
        '(vastandus) [Kuigi|Ehkki] korter on väike, on see valge ja vaikne.',
        '(tagajärg, uus lause) Töötan öösiti haiglas. [Seetõttu|Seega] olen päeval kodus vaikselt.',
        '(tingimus, ametlik) [Juhul kui] soovite, saadan eelmise omaniku telefoninumbri.',
        '(aeg ja vastandus) [Samal ajal kui] teised saadavad ühe rea, kirjutan mina pikemalt.',
        '(tagajärg, samas lauses) Mu tütar käib lähedal koolis, [mistõttu] see asukoht sobib meile.',
        '(vastandus, kirjalik) [Ehkki|Kuigi] majas lifti ei ole, sobib teine korrus ka minu emale.',
        '(põhjus lause alguses) [Kuna] töötan samas kohas kolmandat aastat, on mu sissetulek kindel.',
        '(tingimus) [Juhul kui|Kui] omanik nõuab, lisame lepingusse koera kohta tingimuse.',
        '(tagajärg, uus lause) Praegune korter müüakse maha. [Seetõttu|Seega] otsin ma uut kodu.',
        '(aeg ja vastandus) [Samal ajal kui] linnas on kõik kallis, on äärelinnas üürid madalamad.',
      ], '', 'full', 'g_notice'), { task: 'G13' }),
      'Pärast iga rida küsi: „Mis seos siin on ja kus on tegusõna?” Read 1, 3, 4, 6, 7, 8 ja 10: pealause algab pärast kõrvallauset tegusõnaga (on, saadan, kirjutan, sobib, on, lisame, on). Read 2 ja 9: tegusõna kohe pärast seetõttu (olen, otsin). Rida 5: koma + mistõttu.'), [
        'Vastandus: kuigi (ehkki) + kõrvallause, pealause algab tegusõnaga (on).',
        'Tagajärg uues lauses: seetõttu (seega) + kohe tegusõna (olen).',
        'Ametlik tingimus: juhul kui; pealause algab tegusõnaga (saadan).',
        'Aeg ja vastandus korraga: samal ajal kui.',
        'Tagajärg samas lauses: koma + mistõttu.',
        'Vastandus kirjalikus keeles: ehkki (= kuigi).',
        'Põhjus lause alguses: kuna (sest ei tule lause algusesse).',
        'Tingimus: juhul kui (või kui).',
        'Tagajärg uues lauses: seetõttu + kohe tegusõna (otsin).',
        'Aeg ja vastandus: samal ajal kui; pealause algab tegusõnaga (on).',
      ]),
      why(teach(tag(B.transformation('076_p_link', 'Kirja laused kokku.', 'Ühenda kaks lauset antud sidendiga. Pane tegusõna õigele kohale.', [
        ['Mul on väike koer. Ta on vaikne ja harjunud korteris elama.', 'Kuigi …', 'Kuigi mul on väike koer, on ta vaikne ja harjunud korteris elama.'],
        ['Töötan samas kohas kolmandat aastat. Minu sissetulek on kindel.', 'Kuna …', 'Kuna töötan samas kohas kolmandat aastat, on minu sissetulek kindel.|Kuna ma töötan samas kohas kolmandat aastat, on mu sissetulek kindel.'],
        ['Te soovite soovitust. Ma saadan eelmise omaniku telefoninumbri.', 'Juhul kui …', 'Juhul kui soovite soovitust, saadan eelmise omaniku telefoninumbri.|Juhul kui te soovite soovitust, saadan eelmise omaniku telefoninumbri.'],
        ['Praegune korter müüakse maha. Ma otsin uut kodu.', 'Praegune korter …, mistõttu …', 'Praegune korter müüakse maha, mistõttu ma otsin uut kodu.|Praegune korter müüakse maha, mistõttu otsin ma uut kodu.'],
        ['Mu laps käib lähedal koolis. See asukoht sobib meile hästi.', 'Mu laps käib lähedal koolis. Seetõttu …', 'Mu laps käib lähedal koolis. Seetõttu sobib see asukoht meile hästi.|Mu laps käib lähedal koolis. Seetõttu sobib meile see asukoht hästi.'],
        ['Otsin korterit. Samal ajal elan ajutiselt sõbra juures.', 'Samal ajal kui …', 'Samal ajal kui otsin korterit, elan ajutiselt sõbra juures.|Samal ajal kui ma otsin korterit, elan ajutiselt sõbra juures.'],
        ['Majas ei ole lifti. Teine korrus sobib ka minu emale.', 'Ehkki …', 'Ehkki majas ei ole lifti, sobib teine korrus ka minu emale.|Ehkki majas lifti ei ole, sobib teine korrus ka minu emale.'],
      ], 'full', 'g_notice'), { task: 'G05' }),
      'Pärast iga rida küsi: „Mis seos siin on: vastandus, põhjus, tingimus, aeg või tagajärg? Kus on tegusõna?” Ridadel 1, 3, 6 ja 7 algab pealause tegusõnaga; real 5 tuleb tegusõna kohe pärast seetõttu. Lisaküsimus: „Kirjuta üks lause oma kirja jaoks sõnaga juhul kui.”'), [
        'Vastandus: kuigi + kõrvallause; pealause algab tegusõnaga (on), ilma sõnata „aga”.',
        'Põhjus lause alguses: kuna …, pealause algab tegusõnaga (on).',
        'Tingimus: juhul kui …, pealause algab tegusõnaga (saadan).',
        'Tagajärg samas lauses: koma + mistõttu.',
        'Pärast seetõttu tuleb tegusõna kohe (sobib).',
        'Aeg ja vastandus: samal ajal kui …, pealause algab tegusõnaga (elan).',
        'Vastandus: ehkki = kuigi; pealause algab tegusõnaga (sobib).',
      ]),
      draft('076_p_draft', 'kirja esimene lõik', 'Kirjuta omanikule vähemalt 6 lauset: kes sa oled, miks just see korter ja mis võib omanikku muretsema panna.', 'Ülesehitus ja sidusus (vähemalt kolm sidendit, tegusõna pärast seetõttu ja kõrvallauset õigel kohal)'),
    ],
    transfer: [
      station(teach(mainTask(B.rolecards('076_t_call', 'Omanik helistab: leppige tingimused kokku. (12–15 minutit)', 'Omanik luges sinu kirja ja helistab. Vasta tema kahtlustele ja lepi kokku vaatamise aeg ja kaks tingimust.',
        'Kaart A — üürnik (sina):\nolukord: kirjutasid omanikule, ta helistab tagasi; tal on veel kümme huvilist · sinu eesmärk: vaatamise aeg ja kaks tingimust, mis sobivad mõlemale · piirang: ole aus ja seo laused sidenditega (kuigi, juhul kui, seetõttu)\nAbikaart: Kuigi …, … · Juhul kui teile sobib, … · Seetõttu …\nLisaväljakutse: paku omanikule üks tingimus ise, enne kui ta seda küsib.',
        'Omaniku kaart on õpetajal: kolm kahtlust ja üks uus info.',
        [], []), 'phone',
      ['Kuigi …, …', 'Juhul kui teile sobib, …', 'Seetõttu …'],
      'Paku omanikule üks tingimus ise, enne kui ta seda küsib.', { task: 'S04' }),
      'Kõne (v6 §2 d, phone; nagu Harno B2 rääkimise osas 2: paar jõuab ühise lahenduseni ja reageerib teise mõttele). Sina oled omanik (62, elab samas majas). Kahtlused ükshaaval: 1) „Te kirjutasite, et võib-olla kolite sügisel. Mina tahan vähemalt aastast lepingut.” 2) „Eelmine üürnik jättis nõud ja prahi maha. Kuidas ma tean, et teiega nii ei juhtu?” 3) „Vaatamine sobib ainult homme kell 12.” (õppija on tööl — ta peab pakkuma teise aja). Varjatud info (ütle pärast õppija esimest pakkumist): „Mul on veel üks huviline, kes maksab kohe kolme kuu üüri ette.” Õppija peab pakkuma midagi muud kui raha (eelmise omaniku soovitus, pikem leping, väike remont ise). Kui õppija küsib: „Kui toote eelmise omaniku kontakti, võime lepingu kohe sõlmida.” Õnnestunud, kui õppija vastab kahele kahtlusele sidendiga (kuigi …, juhul kui …), pakub oma aja, reageerib uuele infole ja te lepite kokku kaks tingimust. Abikaarti võib kasutada; pane kirja, kas õppija seda vajas. Kui aega jääb: loe ette kolm kuulutust — A) üks tuba kesklinnas, 4. korrus ilma liftita, odavaim; B) kaks tuba, bussiga 25 minutit, lemmikloomad lubatud; C) kaks tuba, remont pooleli, omanik elab kõrval — õppija valib ühe ja põhjendab sidenditega, sina esitad ühe vastuväite.'), 4, 20, { final: 'negotiate' }),
      half(exitTalk('076_t_say', 'Ütle 30 sekundiga omanikule, miks ta peaks valima just sinu.', ['Kes sa oled ja miks just see korter?', 'Millise tingimusega oled nõus?'], 'Kas õppija kasutab vähemalt kahte sidendit (kuigi, juhul kui, seetõttu, mistõttu) ja tegusõna on pärast seetõttu ja kõrvallauset õigel kohal?')),
      half(keepPlace(selfCheck('076_t_self', ['Sain raadionõuandest aru ja tean, mida omanik kirjast otsib.', 'Sidusin laused sidenditega (kuigi, juhul kui, seetõttu, mistõttu) ja panin tegusõna õigele kohale.', 'Leppisin telefonis kokku aja ja kaks tingimust ning reageerisin uuele infole.'], 'Tingimused kokku lepitud', 'Ma oskan end omanikule tutvustada'))),
      tag(homeTask(homeLines(B.examWriting('076_t_mail', 'Kodus: kiri korteri omanikule (umbes 140 sõna).', `Lõpeta tunni mustand kirjaks (130–150 sõna). Salvesta 1-minutiline häälsõnum. ${HARJUTA}`, 'kiri', {
        situation: 'Vali päris kuulutus portaalist kv.ee (https://www.kv.ee) ja kirjuta kirja alla: hind, üks tingimus, üks küsimus omanikule. Kui sobivat ei leia, kirjuta tunni kuulutusele. Tunni 74 kolm märgitud lauset parandatult Harjutas „Minu vead” alla.',
        points: ['kes sa oled', 'miks just see korter (üks detail)', 'mis võib omanikku muretsema panna ja sinu lahendus', 'ettepanek: millal saad vaatama tulla, kellelt küsida soovitust'],
        words: [130, 150],
      }), 4)), { task: 'W13' }),
      writingRubric('076_t_rubric', 'Hindamisjuhend: kiri omanikule (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma tahan teie korterit. Ma töötan. Mul on koer, aga ta on hea. Ma võin tulla homme. Helistage mulle.” Hinnang: ülesanne 2 (kes ja palve on olemas, miks just see korter ja lahendus koera kohta puuduvad), ülesehitus 1 (loetelu, sidendeid peaaegu ei ole), sõnavara 2 (puuduvad tingimus, sissetulek, usaldusväärne), grammatika 2 („Mul on koer, aga …” — lihtne, vigu vähe, kuid mooduli vorme ei ole); toon („Helistage mulle.”) on omanikule liiga käskiv. Kui õppija lisab ühe detaili kuulutusest, lahenduse („Juhul kui soovite, …”), kaks liitlauset (kuigi …, seetõttu …) ja viisaka ettepaneku, saab ta 9/12 (75 %).'),
    ],
  },

  'b1b2-077': {
    title: 'Minu esimene kord Eestis: lugu, mida raadio tahab kuulda',
    phases: grammar('Kordamine: tegusõna teisel kohal (Täna lähen ma …) · B2: pealause pärast kõrvallauset, rõhk lause alguses (Alles hiljem sain …), uus info lause lõpus'),
    format: 'game',
    topic: 'culture',
    canDo: 'Ma loen umbes 450-sõnalist teksti Eesti tavadest, mis uustulnukaid üllatavad, jutustan raadio lugude võistlusel 1–2 minutit oma esimesest korrast ja kirjutan oma loo umbes 180 sõnaga raadio kodulehele; tegusõna on õigel kohal ja tähtis info lause alguses või lõpus.',
    teacherPage: {
      goal: 'Игра с учителем: текст о том, что удивляет новичков (R1); порядок слов, акцент, интонация; рассказ на радиоконкурс; дома рассказ ≈ 180 слов, однокурсник отвечает.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); текст — абзацы A–E и вопросы 1–5; станция 3 — правило и 6 строк, произношение — две фразы, черновик 3 предложения; рассказ 1 минута без вопроса жюри.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в письме хозяйке (076), и одной строкой говорит, что изменил. Если есть время — игра: расскажите две короткие истории о своём «первом разе», одна правда, другая выдумка; ученик задаёт два вопроса и угадывает (очко ему или вам). Счёт ведите до конца урока.',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (76)',
        '5–30: станция 2 — 10 слов + 3 на повтор (2 мин), стратегия: заголовок и первые предложения абзацев (2 мин), текст (5 мин), 8 вопросов с выбором (Harno R1), из них 3 на вывод (10 мин), сверка в паре — очко за каждый верный вывод',
        '30–48: станция 3 — глагол вторым одной строкой (B1), B2: главное предложение после придаточного, акцент; 10 предложений с ошибкой порядка слов (очко за каждое); уголок произношения — интонация (5 мин); черновик истории (10 мин), обратная связь — грамматика',
        '48–68: станция 4 — радиоконкурс: ученик рассказывает 1–2 минуты, вы — жюри с карточкой; потом вы рассказываете свою историю, ученик — жюри',
        '68–75: выход: 30 секунд — самый важный момент истории; самооценка; итог игры; домашнее задание: рассказ ≈ 180 слов на сайт радио, однокурсник отвечает, голосовое, Harjuta',
        'Kui aega jääb (75–90): дебаты по карточкам — привыкать к местным обычаям или сохранять свои (карточки A и B в заметке к конкурсу)',
      ],
      sources: 'Текст «Esimest korda Eestis: mis üllatab?» — учебный текст KeeleSepp. Реальные факты без точной статистики: Võromaa suitsusaunakombestik — в списке нематериального культурного наследия UNESCO; традиция праздников песни и танца стран Балтии — тоже (вместе с Латвией и Литвой); 23 июня — Võidupüha, государственный праздник и выходной; прыжки через костёр «на счастье и здоровье» — народный обычай. Истории учителя и ученика могут быть выдуманными.',
      groups: 'Текст и вопросы — каждый сам, вопросы на вывод сравнивают в паре. Произношение — хором, потом каждый сам. Черновик — каждый сам, партнёр читает по строке рубрики «Grammatika». Станция 4 — каждый рассказывает свою историю, остальные — жюри с карточкой (3 очка); в 1:1 вы рассказываете свою историю тоже, ученик — жюри.',
      errors: [
        '«Siis ma nägin …» → «Siis nägin ma …» (после обстоятельства в начале глагол вторым).',
        '«Kui ma astusin saunast välja, kõik naabrid seisid aias» → «Kui ma saunast välja astusin, seisid kõik naabrid aias» (в придаточном глагол ближе к концу; главное — с глагола).',
        '«Alles hiljem ma sain aru» → «Alles hiljem sain ma aru» (выделенное слово в начале — глагол сразу за ним).',
        '«Keegi rääkis minuga mitte» → «Keegi ei rääkinud minuga» (отрицание — ei перед глаголом).',
      ],
      notes: [
        'Формат — игра: счёт учитель — ученик идёт весь урок (выводы в тексте, станция 3 — очко за каждое верное предложение, конкурс историй). Проигрывать учителю не стыдно, это игра.',
        'История может быть выдуманной или не об Эстонии («первый раз в другой стране», «первый день на новой работе»). Пенсионеру — первая поездка, первая работа; студенту — первый день в университете; маме — первый визит к семейному врачу с ребёнком; уставшему — короткая версия на 1 минуту.',
        'Слова на повтор (kogukond и liituma из урока 67, eesmärk из 72) есть в тексте: попросите ученика найти их.',
      ],
    },
    discover: [
      station(half(revision('077_d_revise', 'b1b2-076', 'Õpetaja märkis sinu kirjas omanikule kolm lauset. Kirjuta need õigesti ja lisa rida: mis muutus?')), 1, 5),
      station(half(withReview(tag(B.vocab('077_d_vocab', 'Tunni sõnad.', ['tava — обычай', 'traditsioon — традиция', 'suitsusaun — баня по-чёрному', 'leil — пар (в бане)', 'lõke — костёр', 'laulupidu — праздник песни', 'üllatama — удивлять', 'piinlik — неловко', 'vaikus — тишина', 'harjuma — привыкать']), { topic: ['suitsusaun', 'leil', 'lõke', 'jaanilõke', 'jaanipäev', 'laulupidu', 'laulukaar', 'võidupüha', 'korsten', 'tahm', 'uustulnuk', 'talgud', 'kultuuripärand'] }), ['kogukond', 'liituma', 'eesmärk'])), 2, 25),
      teach(tag(B.reading('077_d_read', 'Loe teksti.', 'Loe kõigepealt pealkiri ja lõikude esimesed laused. Siis loe tervikuna ja vasta küsimustele.', 'Esimest korda Eestis: mis üllatab?', [
        '(A) Uude riiki kolides ei ole kõige raskem sageli keel, vaid tavad, mida keegi ette ei ütle. Kohalikud ei pane neid tähelegi, sest nad on nendega üles kasvanud. Uustulnukas aga seisab esimest korda saunas, jaanitule ääres või laulupeo väljakul ega tea, mis on viisakas ja mis mitte. Just sellistest hetkedest sünnivad lood, mida räägitakse veel aastaid hiljem.',
        '(B) Paljude jaoks algab Eesti kultuur saunast. Võrumaa suitsusaunad on sedavõrd erilised, et UNESCO on kandnud nende kombestiku inimkonna vaimse pärandi hulka. Sellisel saunal puudub korsten, nii et ruum on enne pesemist tundide kaupa suitsu täis ja seinad on tahmast mustad. Leili visatakse nii palju, kui kõik jaksavad, ja pärast seda joostakse järve või talvel lumme. Eestlase jaoks on see puhkus, uustulnukale esimesel korral paras katsumus. Kui sind kutsutakse pere sauna, on see märk usaldusest: võõraid sinna tavaliselt ei kutsuta.',
        '(C) Teine suur üllatus on jaanipäev. Kahekümne kolmandal juunil on võidupüha ja vaba päev, õhtul süüdatakse üle Eesti jaanilõkked ja paljud linlased sõidavad maale. Linnad jäävad nii tühjaks, et mõni uustulnukas arvab, et midagi on juhtunud. Lõkke ääres süüakse, lauldakse ja hüpatakse üle tule, sest vana uskumuse järgi toob see õnne ja tervist.',
        '(D) Kolmas kogemus, millest räägitakse aastaid, on laulupidu. Laulu- ja tantsupeo traditsioon on samuti UNESCO nimekirjas, koos Läti ja Leeduga. Laulukaare all laulavad korraga kümned tuhanded inimesed ja väljakul kuulab neid veel rohkem rahvast. Paljud, kes on seda näinud, ütlevad, et alles seal said nad aru, miks on laul eestlastele nii tähtis. Mõni liitub pärast seda ise mõne kooriga, kuigi ei oska veel hästi eesti keelt.',
        '(E) Kõik üllatused ei ole aga pidulikud. Bussipeatuses seistakse üksteisest kaugel, võõrale naeratatakse harva ja vaikus vestluse keskel ei ole piinlik. Poes ei küsi müüja, kuidas sul läheb, ja naaber võib aastaid ainult noogutada. Esimesel aastal tundub see paljudele külmusena.',
        '(F) Hiljem harjutakse ja mõni hakkab vaikust isegi hindama, sest selle taga on sageli lugupidamine, mitte ükskõiksus. Eestlane ei taha teist segada. Kui ta lõpuks kutsub sind enda juurde, sauna või talgutele, tähendab see rohkem kui sada naeratust. Nii saab uustulnukast aeglaselt kogukonna liige.',
        '(G) Kas uustulnuk peab kõik tavad üle võtma? Ei pea. Paljud tunnevad end Eestis kõige paremini siis, kui nad hoiavad alles oma pühad ja keele, kuid proovivad ka kohalikke tavasid. Eesmärk ei ole muutuda eestlaseks, vaid mõista, miks naaber vaikib ja miks linn jaanipäeval tühjaks jääb. Ja kui sa kord ise jaanilõkke ääres istud, oskad sa järgmisele uustulnukale juba seletada, mis toimub.',
        'Allikas: KeeleSepp õppetekst; UNESCO vaimse kultuuripärandi nimekiri (Võromaa suitsusaunakombestik; Balti riikide laulu- ja tantsupidude traditsioon).',
      ].join('\n\n'), []), { task: 'R13', voice: 'article' }),
      'Lugemine, umbes 25 minutit koos sõnade ja küsimustega. Strateegia (v6 §2 l, lugemine: silmitse → otsi → arva kontekstist): seekord „silmitse” — pealkiri ja lõikude esimesed laused annavad teksti kava. Mäng: iga õige järeldus (küsimused 3, 6, 8) on punkt õppijale. Kordamise sõnad (kogukond, liituma, eesmärk) on tekstis. Tekst on õppetekst (umbes 470 sõna) ilma täpse statistikata; Võromaa suitsusaun ja laulupidu on päriselt UNESCO nimekirjas.'),
      why(teach(tag(B.choice('077_d_facts', 'Eksaminurk: mida tekst ütleb ja mida see vihjab?', 'Vali iga küsimuse juurde üks õige vastus neljast. Küsimustele 3, 6 ja 8 järelda.', [
        ['Miks on uustulnukal teksti järgi raske Eesti tavadega toime tulla?', 'kohalikud ei märka oma tavasid ega räägi neist ette', 'tavadest on Eestis keelatud võõrastega rääkida', 'tavad muutuvad Eestis peaaegu igal aastal', 'uustulnukad ei taha kohalikke tavasid õppida'],
        ['Mis teeb suitsusauna teksti järgi teistsuguseks kui tavaline saun?', 'sellel ei ole korstnat ja ruum on enne suitsu täis', 'seal ei kasutata kunagi leili', 'seda köetakse ainult elektriga ja väga lühidalt', 'sinna ei tohi minna rohkem kui kaks inimest'],
        ['Mida tähendab lõigu B järgi, kui pere kutsub sind oma sauna? Järelda.', 'sind usaldatakse ja sind ei peeta enam päris võõraks', 'pere tahab saunast raha teenida', 'saun on avalik ja kõigile avatud', 'pere tahab sind proovile panna, et näha, kas jaksad'],
        ['Miks võib uustulnukale jaanipäeval tunduda, et midagi on juhtunud?', 'linnad jäävad tühjaks, sest paljud sõidavad maale', 'tänavatel on jaanipäeval palju politseinikke', 'kõik poed on terve nädala kinni', 'raadios räägitakse ainult ilmahoiatustest'],
        ['Mida teevad mõned uustulnukad pärast laulupidu?', 'liituvad ise mõne kooriga', 'kolivad Lätti või Leetu', 'lõpetavad eesti keele õppimise', 'hakkavad ise pidu korraldama'],
        ['Miks tundub eestlaste käitumine esimesel aastal külm, kuigi see ei ole seda? Järelda.', 'vaikuse taga on lugupidamine ja soov teist mitte segada', 'eestlased ei taha uustulnukatega üldse suhelda', 'eestlased on talvel alati väsinud', 'vaikus on Eestis viisakuse reegel, mida õpetatakse koolis'],
        ['Mida ütleb autor lõigus G tavade ülevõtmise kohta?', 'kõiki tavasid ei pea üle võtma, aga tasub neid mõista ja proovida', 'uustulnuk peab unustama oma pühad', 'kohalikud tavad ei sobi uustulnukatele', 'eesmärk on muutuda eestlaseks'],
        ['Mis on teksti peamine eesmärk? Järelda.', 'aidata uustulnukal mõista tavasid, mis teda üllatavad', 'reklaamida Eesti saunu turistidele', 'kritiseerida eestlaste vaikust', 'tutvustada UNESCO tööd'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }),
      'Eksaminurk (Harno B2 lugemine, osa 1): valikvastused, kolm järeldusküsimust (3, 6, 8). Pärast iga järeldust küsi: „Millisele lausele sa toetud?” Küsimus 3: „Kui sind kutsutakse pere sauna, on see märk usaldusest.” Küsimus 6: lõik F. Küsimus 8: pealkiri, lõigud A ja G.'), [
        '(A): „Kohalikud ei pane neid tähelegi” ja tavad, „mida keegi ette ei ütle”.',
        '(B): „Sellisel saunal puudub korsten” — ruum on enne pesemist suitsu täis.',
        'Järeldus (B): „on see märk usaldusest: võõraid sinna tavaliselt ei kutsuta”.',
        '(C): „Linnad jäävad nii tühjaks, et mõni uustulnukas arvab, et midagi on juhtunud.”',
        '(D): „Mõni liitub pärast seda ise mõne kooriga”.',
        'Järeldus (F): „selle taga on sageli lugupidamine, mitte ükskõiksus. Eestlane ei taha teist segada.”',
        '(G): „Ei pea … hoiavad alles oma pühad ja keele, kuid proovivad ka kohalikke tavasid.”',
        'Järeldus: pealkiri ja lõik G — „Eesmärk ei ole muutuda eestlaseks, vaid mõista …”.',
      ]),
    ],
    practice: [
      station(teach(B.notice('077_p_notice', 'Märka: alles seal said nad aru', [
        'Tekstist: „Esimesel aastal tundub see paljudele külmusena.” · „Hiljem harjutakse.” · „Alles seal said nad aru …” · „Kui sind kutsutakse pere sauna, on see märk usaldusest.”',
        'Kordamine (B1): tegusõna teisel kohal: Täna lähen ma sauna.',
        'B2, aeg või koht lause alguses → tegusõna kohe järel: Jaanipäeval **sõitsime** me maale. · Saunas **viskas** naaber leili.',
        'B2, pealause pärast kõrvallauset algab tegusõnaga: Kui ma saunast välja astusin, **seisid** kõik aias.',
        'B2, rõhk: rõhutatud sõna lause algusesse — Alles hiljem **sain** ma aru · Isegi vaikust **hakkasin** ma hindama; uus info lause lõppu.',
        'Vene keeles „Потом я понял” — eesti keeles tuleb pärast „siis”, „hiljem”, „alles” tegusõna kohe: Hiljem mõistsin ma …',
      ], 'full'), 'Kordamine ühe minutiga (tegusõna teisel kohal). Siis B2 samm: pealause pärast kõrvallauset ja rõhk. Küsi iga näite juures: „Mis on lause alguses ja kus on tegusõna?” L1 rida: vene keeles sõnajärg on vaba, eesti keeles tuleb tegusõna kohe teisena.'), 3, 18),
      why(teach(tag(B.errorfix('077_p_order', 'Loo laused enne eetrit.', 'Igas lauses on sõnajärje viga. Kirjuta lause õigesti.', [
        ['Kolmekümneaastasena ma nägin esimest korda lund.', 'Kolmekümneaastasena nägin ma esimest korda lund.|Kolmekümneaastasena nägin esimest korda lund.'],
        ['Jaanipäeval me sõitsime sõprade juurde Saaremaale.', 'Jaanipäeval sõitsime me sõprade juurde Saaremaale.|Jaanipäeval sõitsime sõprade juurde Saaremaale.'],
        ['Kui ma suitsusaunast välja astusin, kõik naabrid seisid aias.', 'Kui ma suitsusaunast välja astusin, seisid kõik naabrid aias.|Kui ma suitsusaunast välja astusin, seisid aias kõik naabrid.'],
        ['Alles kuu aega hiljem ma sain aru, et naaber oli lihtsalt häbelik.', 'Alles kuu aega hiljem sain ma aru, et naaber oli lihtsalt häbelik.|Alles kuu aega hiljem sain aru, et naaber oli lihtsalt häbelik.'],
        ['Saunas naaber viskas kohe leili.', 'Saunas viskas naaber kohe leili.'],
        ['Bussipeatuses keegi ei rääkinud minuga.', 'Bussipeatuses ei rääkinud minuga keegi.|Bussipeatuses ei rääkinud keegi minuga.'],
        ['Kuigi ma ei mõistnud sõnu, ma hakkasin laulupeol nutma.', 'Kuigi ma ei mõistnud sõnu, hakkasin ma laulupeol nutma.|Kuigi ma sõnu ei mõistnud, hakkasin ma laulupeol nutma.|Kuigi ma ei mõistnud sõnu, hakkasin laulupeol nutma.'],
        ['Kui me kohale jõudsime, jaanilõke oli juba põlenud.', 'Kui me kohale jõudsime, oli jaanilõke juba põlenud.|Kui me kohale jõudsime, oli jaanilõke juba ära põlenud.'],
        ['Isegi vaikust ma hakkasin hiljem hindama.', 'Isegi vaikust hakkasin ma hiljem hindama.|Isegi vaikust hakkasin hiljem hindama.'],
        ['Laulupeol mind üllatas kõige rohkem vaikus enne laulu.', 'Laulupeol üllatas mind kõige rohkem vaikus enne laulu.'],
      ], 'full', 'g_notice'), { task: 'G07' }),
      'Mäng: iga õige lause on punkt õppijale, iga vale — punkt õpetajale. Pärast iga rida küsi: „Mis on lause alguses ja kus on tegusõna?” Ridadel 3, 7 ja 8 algab pealause pärast kõrvallauset tegusõnaga; real 6 tuleb eitus ja tegusõna kohe pärast kohta, „keegi” lõppu (uus info).'), [
        'Ajamäärus alguses → tegusõna teisel kohal: nägin (ma).',
        'Ajamäärus alguses → tegusõna kohe järgmisena: sõitsime.',
        'Kui-lauses on tegusõna lõpus (astusin), pealause algab tegusõnaga (seisid).',
        'Rõhutatud „alles kuu aega hiljem” alguses → tegusõna kohe: sain.',
        'Kohamäärus alguses → tegusõna kohe: viskas.',
        'Kohamäärus alguses → kohe ei + tegusõna (ei rääkinud); tähtis info (keegi) lõpus.',
        'Kuigi-lause ees → pealause algab tegusõnaga: hakkasin.',
        'Kui-lauses on tegusõna lõpus (jõudsime), pealause algab tegusõnaga (oli).',
        'Rõhutatud „isegi vaikust” alguses → tegusõna kohe: hakkasin.',
        'Koht alguses → tegusõna kohe (üllatas); uus info (vaikus enne laulu) lõpus.',
      ]),
      teach(tag({ ...B.speaking('077_p_voice', 'Hääldusnurk: rõhk lause alguses.', 'Kuula, kuidas õpetaja loeb. Loe iga lause tema järel: rõhuta esimest sõna, hääl langeb lause lõpus.', [
        'Alles hiljem sain ma aru, et see oli suur au.',
        'Isegi vaikust hakkasin ma hindama.',
        'Esimest korda elus laulsin ma eesti keeles.',
        'Kui me kohale jõudsime, oli lõke juba põlenud.',
      ], [30, 60], '', 'g_notice'), pronunciation: 'intonatsioon' }, { task: 'S11' }),
      'Hääldusnurk (v6 §2 l, B2 üks kord moodulis), 5 minutit, üks ülesandetüüp — intonatsioon: rõhutatud sõna (alles, isegi, esimest korda) lause alguses saab tugevama rõhu, jutustava lause lõpus hääl langeb (mitte nagu küsimuses). Loe iga lause ette, õppija loeb sinu järel (varjutamine), vajaduse korral veel kord. Lause 4: koma kohal väike paus, pealause algab tegusõnaga „oli”. Sama intonatsioon aitab jaamas 4 lugu jutustada.'),
      draft('077_p_draft', 'loo algus', 'Kirjuta oma loo algus, vähemalt 6 lauset: kus ja millal, mis juhtus. Alusta vähemalt kolme lauset aja või kohaga.', 'Grammatika (tegusõna teisel kohal ja pärast kõrvallauset)'),
    ],
    transfer: [
      station(teach(mainTask(B.rolecards('077_t_contest', 'Lugude võistlus: räägi oma lugu raadios. (12–15 minutit)', 'Räägi raadio lugude võistlusel 1–2 minutit oma esimesest korrast. Õpetaja on žürii ja küsib ühe küsimuse.',
        `Kaart A — jutustaja (sina):\nolukord: raadio otsib lugusid teemal „Minu esimene kord”; võitja lugu loetakse eetris ette · sinu eesmärk: kus ja millal, mis juhtus, mida mõistsid alles hiljem · piirang: alusta vähemalt viit lauset aja või kohaga · ${OWN_OR_INVENTED}\nAbikaart: Esimest korda … · Kui ma …, oli … · Alles hiljem sain ma aru, et …\nLisaväljakutse: lõpeta lugu lausega, mis algab sõnaga „isegi” või „alles”.`,
        'Žürii kaart on õpetajal: kolm punkti ja üks küsimus.',
        [], []), 'narrative',
      ['Esimest korda …', 'Kui ma …, oli …', 'Alles hiljem sain ma aru, et …'],
      'Lõpeta lugu lausega, mis algab sõnaga „isegi” või „alles”.', { task: 'S16', fluency: true }),
      'Lugude võistlus (v6 §2 d, narrative). Žürii kaart (3 punkti): 1) vähemalt viis lauset algavad aja või kohaga ja tegusõna on teisel kohal; 2) vähemalt üks „Kui …, …” lause, kus pealause algab tegusõnaga; 3) lõpus on mõte, mida mõisteti alles hiljem (alles, isegi). Küsi üks küsimus: „Mis oli kõige raskem hetk?” Siis räägi sina oma lugu ja õppija on žürii. Mängu võidab see, kellel on lõpuks rohkem punkte. Kui õppijal ei ole lugu Eestist, sobib esimene päev uuel tööl, uues koolis või teises riigis. Abikaarti võib kasutada; pane kirja, kas õppija seda vajas. Kui aega jääb: arutelu kaartidega — A (kohaneda: kes käib saunas ja laulupeol, leiab kiiremini sõpru ja keele) ja B (oma tavad alles: oma pühad ja keel annavad kindlustunnet, kahe kultuuriga laps on rikkam); jõudke ühise seisukohani.'), 4, 20, { final: 'present' }),
      exitTalk('077_t_say', 'Ütle 30 sekundiga oma loo kõige tähtsam hetk. Alusta sõnaga „alles” või „kui”.', ['Mis juhtus?', 'Mida mõistsid alles hiljem?', 'Kas sinu kodumaal on mõni tava, mis üllataks eestlast?'], 'Kas õppija alustab lauset rõhutatud sõnaga või kõrvallausega ja paneb tegusõna kohe järele (Alles hiljem sain …; Kui ma …, oli …)?'),
      keepPlace(selfCheck('077_t_self', ['Sain tekstist aru ja järeldasin, miks eestlaste vaikus ei ole külmus.', 'Panin tegusõna õigele kohale: pärast aega ja kohta teisena, pärast kõrvallauset esimesena.', 'Jutustasin 1–2 minutit loo, mida žürii kuulas lõpuni.'], 'Lugu räägitud', 'Ma oskan jutustada loo, mida kuulatakse lõpuni')),
      tag(homeTask(homeLines(peerReply(B.examWriting('077_t_post', 'Kodus: lugu raadio kodulehele (umbes 180 sõna).', `Lõpeta tunni mustand looks (170–190 sõna). Kursusekaaslane loeb ja vastab. Salvesta 1-minutiline häälsõnum. ${HARJUTA}`, 'lugu', {
        situation: 'Raadio lugude võistlus „Minu esimene kord”: võitja lugu loetakse eetris ette ja pannakse kodulehele. Võid kirjutada oma, tuttava või väljamõeldud loo. Kursusekaaslane loeb sinu loo ja vastab: kaks tähte (mis oli hea), üks soov ja üks küsimus.',
        points: ['kus ja millal see juhtus', 'mis juhtus (vähemalt kolm sündmust ajalises järjekorras)', 'kõige raskem või naljakam hetk', 'mida mõistsid alles hiljem'],
        words: [170, 190],
      })), 6)), { task: 'W05' }),
      writingRubric('077_t_rubric', 'Hindamisjuhend: lugu raadio kodulehele (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Ma tulin Eestisse 2019. Siis ma läksin sauna. Saun oli väga kuum ja ma istusin põrandale. Kõik naersid. See oli naljakas. Nüüd mulle meeldib saun.” Hinnang: ülesanne 2 (kus, mis ja naljakas hetk on olemas, „mida mõistsid hiljem” puudub), ülesehitus 2 (järjekord on selge, kuid laused on loetelu), sõnavara 2 (puuduvad leil, piinlik, harjuma), grammatika 1 („Siis ma läksin”, „Nüüd mulle meeldib” — tegusõna ei ole teisel kohal). Kui õppija paneb tegusõna teisele kohale (Siis läksin ma …), lisab „Kui …, …” lause ja lõpu „Alles hiljem sain ma aru, et …”, saab ta 9/12 (75 %).'),
    ],
  },

  'b1b2-078': {
    title: 'Esimest korda ujulas: mida reeglileht tegelikult ütleb?',
    phases: grammar('Kordamine: -tud ja -nud (ostetud pilet, kogenud treener) · B2: -v ja -tav (kehtiv, lukustatav), des-vorm (duši all käies); lühike kirjeldus kõrvallause asemel'),
    format: 'infogap',
    topic: 'health',
    canDo: 'Ma loen umbes 450-sõnalist ujula juhendit koos kodukorra ja külastajate arvustustega, küsin sõbra plaani ja annan talle nõu, kuidas esimest korda minna, ning kirjutan umbes 180-sõnalise arvustuse spordikohast; kasutan kesksõnu (-v, -tav, -nud, -tud) ja des-vormi, et kirjeldus oleks lühike ja täpne.',
    teacherPage: {
      goal: 'Инфообмен: путеводитель бассейна (R2a); причастия -v / -tav / -nud / -tud и des-форма; совет другу, который идёт в бассейн впервые; дома отзыв ≈ 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); текст — разделы A–F и вопросы 1–6; станция 3 — правило и 6 пропусков, черновик 3 предложения; совет другу только по двум его страхам.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в его истории (077), и одной строкой говорит, что изменил. Вопрос, если есть время: «Где ты научился плавать — и умеешь ли? Что смутило тебя в новом спортивном месте?» Не умеешь плавать — нормальный ответ: многие взрослые не научились в школе.',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (77)',
        '5–27: станция 2 — 10 слов + 3 на повтор (2 мин), стратегия: просмотреть заголовки разделов (1 мин), текст (5 мин), 2 вопроса на вывод, 8 вопросов друга → раздел A–H (Harno R2a), сверка',
        '27–49: станция 3 — -tud / -nud одной строкой (B1), B2: -v, -tav, des-форма; 10 пропусков, 8 предложений короче; черновик отзыва (10 мин), обратная связь — словарь',
        '49–67: станция 4 — инфообмен: у ученика путеводитель, у вас — план и страхи друга; ученик спрашивает и даёт три совета',
        '67–75: выход: 30 секунд — один совет другу с причиной; самооценка; домашнее задание: отзыв ≈ 180 слов, голосовое, Harjuta',
        'Kui aega jääb (75–90): решение — кому из четырёх отдать бесплатное место на курсе плавания (четверо — в заметке к инфообмену)',
      ],
      sources: 'Путеводитель «Esimest korda ujulas» — учебный текст KeeleSepp по типичным правилам эстонских бассейнов (мыться без купальника, шапочка, дети до 10 лет — со взрослым, ключ на запястье); бассейн, цены и посетители (Kaja, Andrus) вымышлены. Без точной статистики (раньше: «тест сдаёт примерно половина учеников», ERR 2026 — убрано вместе с «Kas teadsid?»).',
      groups: 'Текст — каждый сам, сверка в паре. Черновик — каждый сам, партнёр читает по строке рубрики «Sõnavara». Станция 4 — настоящий инфообмен: у одного путеводитель, у другого карточка друга (план и страхи), не показывать друг другу; в 1:1 друг — вы.',
      errors: [
        '«Ostud pilet» → «ostetud pilet» (-tud: что сделано; от ostma — ostetud).',
        '«Lukustav kapp» → «lukustatav kapp» (-tav: что можно запереть; -v: что само делает — kehtiv pilet).',
        '«Duši all käides vesi on soe» → «Duši all käies pesen ma …» (у des-формы и предложения один деятель).',
        '«Kogenenud treener» → «kogenud treener» (-nud от kogema: kogenud).',
      ],
      notes: [
        'Формат — инфообмен: у ученика путеводитель, у вас — план и страхи друга. Тема телесная (мыться без купальника): говорим спокойно и по-деловому, это правило гигиены, а не стыд. Ученику, который не ходит в бассейн, — спортзал, каток или лыжная трасса: те же правила, те же причастия.',
        'Пенсионеру — аквааэробика и скидка; маме — бассейн с ребёнком; студенту — спортклуб университета; уставшему после смены — сауна после работы.',
        'Слова на повтор (hindama и vastutama из урока 66, soodustus из 73) есть в тексте: попросите ученика найти их.',
      ],
    },
    discover: [
      station(half(revision('078_d_revise', 'b1b2-077', 'Paranda kolm märgitud lauset oma loost. Kirjuta iga lause uuesti ja ütle ühe reaga, mis oli valesti.')), 1, 5),
      station(half(withReview(tag(B.vocab('078_d_vocab', 'Tunni sõnad.', ['ujula — бассейн (здание)', 'riietusruum — раздевалка', 'kapp — шкафчик', 'kehtima — действовать (о билете)', 'lukustama — запирать', 'kohustuslik — обязательный', 'keelatud — запрещённый', 'arvustus — отзыв', 'algaja — начинающий', 'külastaja — посетитель']), { topic: ['ujula', 'bassein', 'riietusruum', 'ujumismüts', 'kuukaart', 'infolett', 'kloor', 'hügieen', 'treener', 'algaja', 'külastaja', 'vetelpäästja'] }), ['hindama', 'vastutama', 'soodustus'])), 2, 22),
      teach(tag(B.reading('078_d_read', 'Loe juhendit.', 'Silmitse kõigepealt lõikude pealkirju. Siis loe ja vasta kahele küsimusele oma sõnadega.', 'Esimest korda ujulas: kodukord ja külastajate nõuanded', [
        'Meie ujula ootab külastajaid iga päev hommikul seitsmest õhtul kümneni. Esimest korda tulles tekib palju küsimusi: kuhu panna riided, kas pesta tuleb ilma ujumisriieteta ja kas laps võib ujuda üksi? Siin on kodukord lühidalt ja kahe püsikülastaja nõuanded. Lugege need läbi enne, kui kassasse lähete — nii säästate aega ja närve. Kui midagi jääb segaseks, küsige infoletist: seal töötavad inimesed, kes vastavad hea meelega ka vene või inglise keeles.',
        '**A Pilet.** Ujulasse pääseb kehtiva pileti või kuukaardiga. Kassast ostetud pilet kehtib kaks tundi, kuukaart terve kalendrikuu. Internetist ostetud pilet on odavam kui kassast ostetud. Pensionärid ja õpilased saavad soodustust, kui näitavad kehtivat dokumenti.',
        '**B Riietusruum.** Riided, jalanõud ja kotid jäetakse lukustatavasse kappi. Kapi võtit kantakse kogu aeg randmel. Kaotatud võtme eest tuleb maksta viis eurot. Ujula ei vastuta asjade eest, mis on jäetud lahtisesse kappi või pingile.',
        '**C Pesemine.** Enne basseini minekut pestakse end duši all ilma ujumisriieteta. Pestud keha hoiab vee puhtana ja kloori on vaja vähem. See on hügieeni reegel, mitte kellegi kapriis, ja kehtib kõigile ühtemoodi.',
        '**D Müts.** Basseinis on ujumismüts kohustuslik kõigile, ka lühikeste juustega külastajatele. Pikad juuksed seotakse kinni. Mütsi saab osta infoletist.',
        '**E Lapsed ja algajad.** Alla kümneaastane laps ujub ainult koos täiskasvanuga. Sügavas osas ujuvad ainult ujuda oskavad inimesed; algajad jäävad madalasse ossa või ujuvad treeneriga. Treeneri tund tuleb broneerida vähemalt päev ette. Täiskasvanute algajate rühm alustab iga kuu esimesel esmaspäeval ja sinna ei ole vaja eelnevaid oskusi.',
        '**F Ohutus.** Basseini ääres joostes võib märjal põrandal kukkuda. Klaaspudelid ja toit on basseinialal keelatud, joogivett saab infoletist tasuta. Kui tunnete end halvasti, öelge kohe vetelpäästjale.',
        '**G Kaja, 41:** „Käin siin kaks korda nädalas. Hommikul kella seitsmest üheksani on vett palju ja inimesi vähe. Väikeses soojendatud basseinis on lastega mõnus ja kogenud treenerid aitavad ka täiskasvanuid, kes alles õpivad ujuma. Saunas istudes saab vaadata aknast parki. Hindan seda ujulat kõrgelt, kuigi riietusruum võiks olla suurem. Esimest korda tulijale annan ühe nõu: võtke kaasa oma lukk, kui tulete pärast tööd — siis ei pea vaba kappi otsima.”',
        '**H Andrus, 28:** „Riietusruum on kitsas ja õhtuti on kõik lukustatavad kapid sageli kinni. Kassast ostetud pilet maksab üheksa eurot, internetist ostes seitse — seda ei öelnud mulle keegi! Saun on hea, kuid see suletakse juba kell üheksa, kuigi ujula on avatud kella kümneni. Mind häiris ka see, et basseini ääres jooksid lapsed ja keegi ei öelnud neile midagi. Tulen edaspidi hommikul ja ostan pileti telefonist.”',
        'Allikas: KeeleSepp õppetekst (tüüpiline ujula kodukord; ujula ja külastajad on välja mõeldud).',
      ].join('\n\n'), [
        ['Miks on Kaja arvates hommik parim aeg ujumiseks?'],
        ['Mida järeldas Andrus oma esimesest külastusest? Mida ta edaspidi teeb?'],
      ]), { task: 'R15', voice: 'article' }),
      'Lugemine, umbes 22 minutit koos sõnade ja ülesannetega. Strateegia (v6 §2 l, lugemine: silmitse → otsi → arva kontekstist): seekord „otsi” — lõikude pealkirjad A–H näitavad, kust vastust otsida. Kaks järeldusküsimust (Kaja: miks hommik; Andrus: mida ta teeb teisiti). Kordamise sõnad (hindama, vastutama, soodustus) on tekstis. Õppetekst umbes 460 sõna, täpse statistikata. Järeldusküsimused on avatud (vastus oma sõnadega): Kaja — hommikul on vett palju ja inimesi vähe; Andrus — tuleb edaspidi hommikul ja ostab pileti telefonist, sest internetist on odavam ja õhtul on kapid kinni.'),
      why(teach(tag(B.table('078_d_match', 'Eksaminurk: sõbra küsimused ja juhendi lõik.', 'Sõber küsib sinult. Leia iga küsimuse jaoks juhendi lõik (A–H), kus on vastus.', 'Küsimus, Lõik', [
        '1. Kas ma võin oma vee klaaspudelis kaasa võtta? | [F]',
        '2. Kuhu ma oma telefoni ja jope panen? | [B]',
        '3. Kas ma pean enne vette minekut pesema? | [C]',
        '4. Mu tütar on kaheksa. Kas ta võib üksi ujuda? | [E]',
        '5. Kas pensionär saab pileti odavamalt? | [A]',
        '6. Mul on lühikesed juuksed. Kas mütsi on ikka vaja? | [D]',
        '7. Millal on ujulas kõige vähem inimesi? | [G]',
        '8. Mul on trenn kella kaheksani. Kas pärast seda saab veel sauna minna? | [H]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }),
      'Eksaminurk (Harno B2 lugemine, osa 2a: väide ja lõik): õppija joonib lõigus alla sõna, mis vastuse annab (klaaspudelid, kapp, duši all, soodustus). Küsimus 8 nõuab arvutamist: trenn lõpeb kell kaheksa, saun suletakse kell üheksa — üks tund jääb.'), [
        'F: „Klaaspudelid ja toit on basseinialal keelatud.”',
        'B: „Riided, jalanõud ja kotid jäetakse lukustatavasse kappi.”',
        'C: „Enne basseini minekut pestakse end duši all ilma ujumisriieteta.”',
        'E: „Alla kümneaastane laps ujub ainult koos täiskasvanuga.”',
        'A: „Pensionärid ja õpilased saavad soodustust.”',
        'D: „ujumismüts kohustuslik kõigile, ka lühikeste juustega külastajatele”.',
        'G: Kaja — „Hommikul kella seitsmest üheksani on vett palju ja inimesi vähe.”',
        'H: Andrus — „see suletakse juba kell üheksa” (trenn lõpeb kell kaheksa: jah, üks tund).',
      ]),
    ],
    practice: [
      station(teach(B.notice('078_p_notice', 'Märka: kehtiv pilet, lukustatav kapp', [
        'Juhendist: „kehtiva pileti või kuukaardiga” · „kassast ostetud pilet” · „lukustatavasse kappi” · „ujuda oskavad inimesed” · „basseini ääres joostes”',
        'Kordamine (B1): -tud ja -nud — kassast **ostetud** pilet (mida osteti), pool tundi **ujunud** mees (kes on ujunud).',
        'B2, -v = mis ise teeb või toimib: ainult **kehtiva** piletiga · kassa ees **ootavad** inimesed (kes ootavad).',
        'B2, -tav = mida saab või tuleb teha: riided **lukustatavasse** kappi · algajatele **soovitatav** kursus.',
        'B2, des-vorm = samal ajal, tegija on sama: duši alla **minnes**, **ujudes**, saunas **istudes**.',
        'Vene keeles „принимая душ, вода была тёплой” on viga ka eesti keeles: des-vormi ja lause tegija on sama — Duši all käies pesen ma …',
      ], 'full'), 'Kordamine ühe minutiga (-tud, -nud). Siis B2 samm: -v, -tav ja des-vorm. Küsi iga näite juures: „Kas tegija teeb ise (-v, -nud) või tehakse temaga midagi (-tav, -tud)? Kas see toimub samal ajal (des)?” L1 rida: vene деепричастие käib samuti lause tegija kohta.'), 3, 22),
      why(teach(tag(B.gaps('078_p_short', 'Arvustus lühemaks.', 'Kirjuta sulgudes olev tegusõna kesksõna või des-vormina. Panka ei ole.', [
        'Riietusruumi [unustatud] rätik oli järgmisel päeval infoletis alles ja ma sain selle kohe tagasi. (unustama)',
        'Pool tundi suures basseinis [ujunud] mees läks otse sooja sauna, et lihaseid puhata. (ujuma)',
        'Algajatele [soovitatav] kursus toimub hommikuti kella seitsmest, kui basseinis on vähe inimesi. (soovitama)',
        'Kassa ees [ootavad] inimesed võivad vahepeal istuda pingil, sest järjekord liigub õhtuti aeglaselt. (ootama)',
        'Duši alla [minnes] võta oma šampoon ja rätik kaasa, sest ujula neid tasuta ei anna. (minema)',
        '[Ujudes] unustasin kõik oma mured ja pika tööpäeva väsimuse. (ujuma)',
        'Ujulasse pääseb ainult [kehtiva] piletiga, mida saab osta kassast või internetist. (kehtima)',
        'Riided, jalanõud ja kotid pannakse riietusruumis [lukustatavasse] kappi. (lukustama)',
        'Saunas [istudes] vaatasin aknast parki ja mõtlesin, et tulen siia kindlasti tagasi. (istuma)',
        'Infoletist [ostetud] ujumismüts maksis kolm eurot ja sobis mulle hästi. (ostma)',
      ], '', 'full', 'g_notice'), { task: 'G03' }),
      'Nagu Harno B2 lugemise osas 3 (seal tekst ja 12 lünka): vorm tuleb valida lause järgi. Pärast iga rida küsi: „Kas tegija teeb ise (-v, -nud) või tehakse temaga midagi (-tav, -tud)? Kas see toimub samal ajal (des)?” Read 2 ja 6: sama algvorm „ujuma”, kaks vormi — ujunud (on teinud) ja ujudes (samal ajal).'), [
        '-tud: mida on tehtud — unustama → unustatud rätik.',
        '-nud: kes on ise midagi teinud — ujuma → ujunud mees.',
        '-tav: mida soovitatakse — soovitatav kursus.',
        '-v: kes teeb praegu — ootama → ootavad inimesed.',
        'des-vorm: samal ajal, tegija on sama (sina) — minnes.',
        'des-vorm: samal ajal, tegija on sama (mina) — ujudes.',
        '-v: pilet, mis kehtib — kehtiva piletiga.',
        '-tav: kapp, mida saab lukustada — lukustatavasse kappi.',
        'des-vorm: samal ajal, tegija on sama (mina) — istudes.',
        '-tud: mida on ostetud — ostetud müts.',
      ]),
      why(teach(tag(openTask(B.transformation('078_p_shorter', 'Ütle lühemalt.', 'Kirjuta lause lühemalt: kõrvallause asemel kesksõna või des-vorm. Alusta antud sõnadega.', [
        ['Pilet, mille ostsin eile õhtul internetist, oli kassa hinnast kaks eurot odavam.', 'Internetist …', 'Internetist ostetud pilet oli kassa hinnast kaks eurot odavam.|Eile õhtul internetist ostetud pilet oli kassa hinnast kaks eurot odavam.'],
        ['Kapp, mida saab lukustada, oli õhtul pärast tööd juba kinni.', 'Lukustatav …', 'Lukustatav kapp oli õhtul pärast tööd juba kinni.'],
        ['Kui ma pärast ujumist saunas istusin, jõin palju vett.', 'Saunas …', 'Saunas istudes jõin palju vett.|Saunas istudes jõin ma palju vett.|Pärast ujumist saunas istudes jõin palju vett.'],
        ['Treener, kellel on palju kogemusi, aitab ka täiskasvanuid, kes alles õpivad ujuma.', 'Kogenud …', 'Kogenud treener aitab ka täiskasvanuid, kes alles õpivad ujuma.'],
        ['Inimesed, kes ootavad kassa ees, võivad vahepeal pingil istuda.', 'Kassa ees …', 'Kassa ees ootavad inimesed võivad vahepeal pingil istuda.'],
        ['Võti, mille ma eelmisel nädalal kaotasin, maksis mulle viis eurot.', 'Kaotatud …', 'Kaotatud võti maksis mulle viis eurot.'],
        ['Kui sa märjal põrandal basseini ääres jooksed, võid kergesti kukkuda.', 'Basseini ääres …', 'Basseini ääres joostes võid kergesti kukkuda.|Basseini ääres märjal põrandal joostes võid kergesti kukkuda.'],
        ['Kursus, mida soovitatakse algajatele, toimub hommikuti madalas basseinis.', 'Algajatele …', 'Algajatele soovitatav kursus toimub hommikuti madalas basseinis.'],
      ], 'full', 'g_notice')), { task: 'G14' }),
      'Lühem kirjeldus arvustuse jaoks (võtmes on näidisvastused, sõnajärg võib erineda — kontrollib õpetaja, v6 G19): kõrvallause (mille, mida, kes, kui) → kesksõna või des-vorm. Pärast iga rida küsi: „Mis sõna kadus ja mis vorm tuli asemele?” Rida 7: jooksma → joostes (ebareeglipärane, meelde jätta).'), [
        '„mille ostsin” → -tud: ostetud.',
        '„mida saab lukustada” → -tav: lukustatav.',
        '„kui ma istusin” → des-vorm: istudes (tegija sama).',
        '„kellel on kogemusi” → -nud: kogenud.',
        '„kes ootavad” → -v: ootavad.',
        '„mille kaotasin” → -tud: kaotatud.',
        '„kui sa jooksed” → des-vorm: joostes.',
        '„mida soovitatakse” → -tav: soovitatav.',
      ]),
      draft('078_p_draft', 'arvustuse algus', 'Kirjuta arvustuse algus spordikohast, vähemalt 6 lauset: mis koht, mis on hea ja mis segab. Kasuta kolme kesksõna.', 'Sõnavara (kesksõnad ja des-vorm teevad kirjelduse lühikeseks ja täpseks)'),
    ],
    transfer: [
      station(teach(mainTask(B.rolecards('078_t_info', 'Infolünk: sõber läheb esimest korda ujulasse. (12–15 minutit)', 'Sõber (õpetaja) läheb homme esimest korda ujulasse. Küsi tema plaani ja anna kolm nõuannet, mis talle sobivad.',
        'Kaart A — sina:\nsul on juhend (A–H) koos kahe arvustusega; sõbra plaani sa ei tea · sinu eesmärk: saa teada, millal, kellega ja miks ta läheb ning mida ta kardab, ja anna kolm nõuannet koos põhjusega · piirang: kasuta vähemalt kolme kesksõna või des-vormi\nAbikaart: Internetist ostetud pilet … · Duši all käies … · Soovitan …, sest …\nLisaväljakutse: hoiata sõpra ka ühe asja eest, mida ta ei küsinud.',
        'Sõbra kaart on õpetajal: tema plaan ja mured.',
        [], []), 'infogap',
      ['Internetist ostetud pilet …', 'Duši all käies …', 'Soovitan …, sest …'],
      'Hoiata sõpra ka ühe asja eest, mida ta ei küsinud.', { task: 'S05', fluency: true }),
      'Infolünk (v6 §2 d, infogap): sinu käes on info, mida õppijal ei ole. Varjatud info (sõbra kaart): plaan — homme kell 18.30, koos 7-aastase pojaga, pärast tööd (töö lõpeb kell 18). Mured, ütle ükshaaval ja ainult siis, kui õppija küsib: 1) „Mul ei ole ujumismütsi, mul on lühikesed juuksed.” (D: kohustuslik, infoletist) 2) „Kas ma pean tõesti duši all ilma ujumisriieteta pesema? Mulle on see piinlik.” (C: jah — hügieeni reegel; rahulik selgitus) 3) „Poeg tahab ise ujuda, ta ütleb, et oskab.” (E: alla 10 aasta ainult koos täiskasvanuga) 4) „Kui palju pilet maksab?” (H: kassast 9, internetist 7 eurot) 5) Kui õppija küsib aja kohta: õhtul on kapid kinni → nädalavahetuse hommik (G). Õnnestunud, kui õppija küsib vähemalt kolm küsimust, annab kolm nõuannet koos põhjusega ja kasutab kolme kesksõna või des-vormi. Kui aega jääb: linn pakub täiskasvanute ujumiskursusele tasuta kohti — neli soovijat (35-aastane isa, kelle lapsed käivad järve ääres; 68-aastane pensionär, arst soovitas ujumist; 22-aastane tudeng, kes tahab päästjaks õppida; 45-aastane naine, kes ei õppinud koolis ujuma) — õppija valib kaks ja põhjendab.'), 4, 18, { final: 'advise' }),
      exitTalk('078_t_say', 'Ütle 30 sekundiga sõbrale üks nõuanne ujula kohta ja selgita, miks.', ['Mida ta peab teadma?', 'Miks see on tähtis?'], 'Kas õppija kasutab vähemalt kahte kesksõna või des-vormi õigesti (kehtiv, lukustatav, ostetud, duši all käies)?'),
      keepPlace(selfCheck('078_t_self', ['Leidsin juhendist kiiresti lõigu, mis vastab küsimusele.', 'Kasutasin kesksõnu ja des-vormi (kehtiv, lukustatav, ostetud, duši all käies).', 'Andsin sõbrale kolm nõuannet, mis sobivad just tema plaaniga.'], 'Nõu antud', 'Ma oskan anda nõu, mis sobib teise inimese plaaniga')),
      tag(homeTask(homeLines(B.examWriting('078_t_mail', 'Kodus: arvustus spordikohast (umbes 180 sõna).', `Lõpeta tunni mustand arvustuseks (170–190 sõna). Salvesta 1-minutiline häälsõnum. ${HARJUTA}`, 'arvustus', {
        situation: 'Kirjuta arvustus spordikohast, mida tunned (ujula, jõusaal, uisuväljak, suusarada, park). Kui sa sporti ei tee, kirjuta saunast või raamatukogust. Arvustus läheb linna spordikeskuse kodulehele, kus seda loevad esimest korda tulijad.',
        points: ['mis koht see on ja kellele see sobib', 'mis on hea (kaks asja koos näitega)', 'mis segab ja mida võiks muuta', 'kellele ja mis ajal soovitad minna'],
        words: [170, 190],
      }), 6)), { task: 'W05' }),
      writingRubric('078_t_rubric', 'Hindamisjuhend: arvustus spordikohast (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Ujula on hea. Seal on bassein ja saun. Pilet, mille ma ostsin, oli kallis. Kapid, mida saab lukustada, on õhtul kinni. Ma soovitan.” Hinnang: ülesanne 2 (hea ja halb on olemas, kellele ja millal soovitab — puudub), ülesehitus 2 (lühikesed laused, lõike ei ole), sõnavara 1 (üldised sõnad „hea”, „kallis”, mooduli sõnu vähe), grammatika 2 (vigu vähe, kuid kesksõnade asemel pikad kõrvallaused). Kui õppija kirjutab „Kassast ostetud pilet …”, „Lukustatavad kapid …”, lisab soovituse ja lõigud, saab ta 9/12 (75 %).'),
    ],
  },

  'b1b2-079': {
    title: 'Mida koosolekul tegelikult öeldi? Kuulujutt, fakt ja viisakas palve',
    phases: grammar('Kordamine: ta ütles, et … · B2: kelle sõnul, kaudne kõneviis (olevat, ei olevat), umbisikuline otsus (otsustati), tingiv palve (Kas te saaksite …?)'),
    format: 'facts',
    topic: 'family',
    canDo: 'Ma saan aru umbes 3-minutilisest lastevanemate koosolekust, eristan fakti ja kuulujuttu, räägin naabrile, mis tegelikult öeldi ja otsustati, ning kirjutan umbes 140-sõnalise kokkuvõtte neile, kes ei saanud tulla; kasutan allikat (direktori sõnul), kaudset kõneviisi (olevat), umbisikulist (otsustati) ja viisakat palvet (Kas te saaksite …?).',
    teacherPage: {
      goal: 'Факт или слух: родительское собрание (L4); источник, -vat, безличная форма, вежливая просьба; объяснить соседке, что сказано; дома сводка ≈ 140 слов + медиадневник.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); запись дважды, утверждения 1–6; станция 3 — правило и 6 пропусков, черновик 3 предложения; соседке — три факта без нового слуха.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в его отзыве (078), и одной строкой говорит, что изменил. Если есть время: «В родительском чате написали: „Слышала, что со следующего года родной язык вообще не будут преподавать!” Что ты делаешь: пересылаешь, спрашиваешь источник или пишешь в школу?» Скажите в начале: «Мы не спорим, хорош ли переход; мы учимся точно передавать, что сказано».',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (78)',
        '5–27: станция 2 — 10 слов + 3 на повтор (2 мин), схема «кто что сказал» (1 мин), стратегия: прочитать утверждения и подчеркнуть ключевые слова (2 мин), запись дважды (8 мин), 10 утверждений «верно / неверно» (Harno L4), из них 3 на вывод',
        '27–47: станция 3 — «ta ütles, et» одной строкой (B1), B2: kelle sõnul, -vat, безличная форма, вежливая просьба; 10 пропусков, 7 пересказов (открытые, проверяете вы); черновик сводки (10 мин), обратная связь — выполнение задания',
        '47–69: станция 4 — медиация: соседка не была на собрании; ученик объясняет ей 1–2 минуты, вы — соседка с новым слухом',
        '69–75: выход: 30 секунд — один факт с источником и один слух, который неверен; самооценка; домашнее задание: сводка ≈ 140 слов + медиадневник, голосовое, Harjuta',
        'Kui aega jääb (75–90): ролевая игра — остановить слух вежливо («Kuulsin, et kaks klassi pannakse kokku ja klassis on 36 last!»)',
      ],
      sources: 'Реальная рамка: Рийгикогу 12.12.2022 принял закон о переходе на эстонский язык обучения; детские сады, 1 и 4 классы — с 2024/2025 учебного года, основная школа — к 2029/2030; если у не менее 10 учеников один родной или домашний язык, им положено обучение языку и культуре (ERR, 12.12.2022; Haridus- ja Teadusministeerium). Собрание, школа, директор, курсы для родителей, помощь по средам, словарь — учебные (типичные меры школ). Медиадневник: ERR (https://www.err.ee) или любой эстоноязычный источник, который ученик выбирает сам.',
      groups: 'Запись — каждый сам, сверка в паре. Черновик — каждый сам, партнёр читает по строке рубрики «Ülesande täitmine». Станция 4 — пары: один рассказывает «соседке», второй — соседка с вашей карточкой (новый слух), потом смена; в 1:1 соседка — вы.',
      errors: [
        '«Direktor sõnul …» → «Direktori sõnul …» (kelle sõnul — родительный падеж).',
        '«Kursus olevat tasuta, ütles direktor» — если источник надёжный и назван, -vat не нужен: «Direktori sõnul on kursus tasuta».',
        '«Me otsustati» → «Otsustati» или «Me otsustasime» (в безличной форме нет подлежащего).',
        '«Saatke mulle!» к учителю → «Kas te saaksite mulle saata …?» (условное наклонение = вежливость).',
      ],
      notes: [
        'Тема чувствительная для русскоязычных семей. Мы не спорим, хорош ли переход; мы учимся точно передавать, что сказано, и отличать факт от слуха. Скажите это в начале урока.',
        'Медиация (v6 §2 l, mediation): ученик объясняет простым эстонским то, что соседка не поняла или не слышала. Ученику без детей: «соседка попросила тебя сходить вместо неё»; пенсионеру — внук; студенту — собрание курса.',
        'Слова на повтор (ametlik из урока 68, eksitama из 71, pöörduma из 66) звучат в записи: попросите ученика поднять руку, когда услышит.',
      ],
    },
    discover: [
      station(half(revision('079_d_revise', 'b1b2-078', 'Sinu arvustuses on kolm märgitud lauset. Kirjuta need paremini ja lisa rida: millise vormi sa muutsid?')), 1, 5),
      station(half(withReview(tag(B.vocab('079_d_vocab', 'Tunni sõnad.', ['koosolek — собрание', 'lapsevanem — родитель', 'otsus — решение', 'kuulujutt — слух', 'allikas — источник', 'kinnitama — подтверждать', 'õppekeel — язык обучения', 'emakeel — родной язык', 'õpiabi — помощь в учёбе', 'palve — просьба']), { topic: ['õppekeel', 'kuulujutt', 'õpiabi', 'klassijuhataja', 'vestlusgrupp', 'e-kool', 'sõnastik', 'keeleeksam', 'kakskeelne'] }), ['ametlik', 'eksitama', 'pöörduma'])), 2, 22),
      teach(B.diagram('079_d_scheme', 'formula', { title: 'Skeem: kes mida ütles?', instruction: 'Loe skeem enne kuulamist läbi. Kuulates kirjuta igale reale üks näide koosolekult.', nodes: 'Fakt allikaga: direktori sõnul … | …\nOtsus: otsustati, lepiti kokku … | …\nKuulujutt: … olevat … | …\nTegelikult: … | …\nPalve koolile: Kas te saaksite …? | …' }, 'full', 'g_notice'),
        'Skeem on enne koosolekut ja on õppija kaart jaamas 4 (naabrile selgitamine). Täidetud: fakt — direktori sõnul algab keele- ja kultuuriõpe oktoobris; otsus — õpetajate koosolekul otsustati saata sõnad koju; kuulujutt — emakeelt enam ei õpetatavat, õpetajad vahetatavat välja; tegelikult — vähemalt kümnele õpilasele keele- ja kultuuriõpe, õpetajad õpivad; palve — „Kas te saaksite kokkuvõtte kirjalikult saata?”'),
      why(teach(tag(twiceInLesson(B.examListen('079_d_meetingb', 'Kuulamine: lastevanemate koosolek.', 'Enne kuulamist loe väited ja jooni võtmesõnad alla. Kuula kaks korda. Kas väide on õige või vale?', 'truefalse', MEETING_079, [
        ['Direktori sõnul otsustas Riigikogu eestikeelsele õppele ülemineku 2022. aasta detsembris.', true],
        ['Esimene ja neljas klass alustavad eestikeelset õpet alles järgmisel sügisel.', false],
        ['Direktor lükkas ümber kuulujutu, et emakeelt koolis enam ei õpetata.', true],
        ['Direktori arvates on vestlusgrupp usaldusväärne infoallikas.', false],
        ['Õpiabi on koolis igal kolmapäeval enne esimest tundi.', false],
        ['Sõnastiku saatmise otsustasid lapsevanemad koosolekul ise.', false],
        ['Kui kursusele on rohkem soovijaid kui kohti, ei jää keegi kursusest päriselt ilma.', true],
        ['Direktori sõnul peavad õpetajad, kes alles õpivad, koolist lahkuma.', false],
        ['Koosoleku kokkuvõte saadetakse lapsevanematele kirjalikult.', true],
        ['Direktor soovitab muret tekitava info korral pöörduda kooli poole, mitte seda edasi jagada.', true],
      ], 'g_listen')), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamine, umbes 22 minutit koos sõnade ja skeemiga (umbes 3 minutit, kaks korda). Strateegia (v6 §2 l, kuulamine: ennusta → võtmesõnad → kontrolli): seekord „võtmesõnad” — õppija joonib väidetes alla, millal, kes, mitu. Eksaminurk (Harno B2 kuulamine, osa 4): õige / vale. Väited 4, 7 ja 10 on järeldusväited: küsi, millisele lausele vastus toetub. Pärast iga vale väite küsi: „Mida tegelikult öeldi?” — see on tunni grammatika: „Direktori sõnul …”. Kordamise sõnad (ametlik, eksitama, pöörduma) on salvestuses.'), [
        'Õige: „otsustas Riigikogu kahe tuhande kahekümne teise aasta detsembris”.',
        'Vale: „alustasid juba kahe tuhande kahekümne neljanda aasta sügisel”.',
        'Õige: „Ei ole. … saavad nad keele- ja kultuuriõpet.”',
        'Vale (järeldus): „Palun ärge uskuge kõike, mida vestlusgrupis kirjutatakse. Ametlik info tuleb … e-kooli kaudu.”',
        'Vale: õpiabi on „pärast tunde”.',
        'Vale: „otsustati õpetajate koosolekul”.',
        'Õige (järeldus): „Kui soovijaid on rohkem, alustab jaanuaris veel üks kursus.”',
        'Vale: „Keegi ei pea selle pärast koolist lahkuma.”',
        'Õige: „Klassijuhataja saadab kokkuvõtte e-kooli kaudu reedel.”',
        'Õige (järeldus): „pöörduge otse minu või klassijuhataja poole. Kuulujutud levivad kiiremini kui tõde.”',
      ]),
    ],
    practice: [
      station(teach(B.notice('079_p_notice', 'Märka: direktori sõnul, otsustati, kas te saaksite', [
        'Koosolekult: „Vestlusgrupis kirjutati, et …” · „otsustati õpetajate koosolekul” · „Kas me võiksime saada kokkuvõtte?”',
        'Kordamine (B1): direktor ütles, et kursus algab novembris.',
        'B2, allikas: **direktori sõnul** algab kursus novembris (kelle sõnul + tavaline kõneviis).',
        'B2, kontrollimata info: kaudne kõneviis -vat — söökla **olevat** remondis · eitus: bussi **ei olevat**.',
        'B2, otsus, tegija pole tähtis: koosolekul **otsustati** · nimekiri **saadetakse** reedel.',
        'B2, viisakas palve: **Kas te saaksite** …? · **Oleksin tänulik**, kui …',
        'Vene keeles „по словам директора” — eesti keeles omastav + sõnul: direktori sõnul (mitte „direktor sõnul”).',
      ], 'full'), 'Kordamine ühe minutiga (ta ütles, et …). Siis B2 samm: neli funktsiooni — kes ütles (allikas), kas see on kontrollitud (-vat), kes otsustas (umbisikuline), kuidas paluda (tingiv). Küsi iga näite juures: „Kas info on kindel või kuuldud? Kas tegija on tähtis?” Moodul 15 (fakt, arvamus, allikas) tuleb siin suuliselt tagasi.'), 3, 20),
      why(teach(tag(B.gaps('079_p_forms', 'Ütle edasi täpselt.', 'Kirjuta lünka sobiv vorm. Sulgudes on tähendus ja algvorm. Panka ei ole.', [
        '[Direktori sõnul] algab kursus novembris. (allikas: direktor)',
        'Söökla [olevat] järgmisel kuul remondis — nii kirjutati vestlusgrupis. (kontrollimata; olema)',
        'Koolibussi järgmisest kuust enam [ei olevat]. (kontrollimata, eitus; olema)',
        'Õpetajate koosolekul [otsustati], et sõnad saadetakse koju. (tegija pole tähtis; otsustama)',
        'Osalejate nimekiri [saadetakse] reedel e-kooli kaudu. (tegija pole tähtis, olevik; saatma)',
        '[Kas te saaksite] mulle kokkuvõtte saata? (viisakas palve; saama)',
        '[Oleksin tänulik], kui vastaksite reedeks. (viisakas, mina; olema tänulik)',
        '[Klassijuhataja sõnul] saab registreerida kuni reedeni. (allikas: klassijuhataja)',
        'Kursus [olevat] tasuline, aga direktor seda ei kinnitanud. (kontrollimata; olema)',
        'Koosolekul [lepiti] kokku, et klassiõhtu on mais. (tegija pole tähtis; kokku leppima)',
      ], '', 'full', 'g_notice'), { task: 'G13' }),
      'Pärast iga rida küsi: „Kas info on kindel (allikaga) või kuuldud (-vat)? Kas tegija on tähtis?” Read 2, 3 ja 9: õppija ei ole kindel — seepärast -vat; read 1 ja 8: allikas on teada, -vat ei ole vaja. Rida 10: leppima → lepiti (umbisikuline minevik).'), [
        'Allikas: kelle sõnul (omastav) — direktori sõnul.',
        'Kontrollimata info: kaudne kõneviis -vat — olevat.',
        'Kontrollimata eitus: ei olevat.',
        'Otsus, tegija pole tähtis: umbisikuline minevik — otsustati.',
        'Tegija pole tähtis, olevik: umbisikuline — saadetakse.',
        'Viisakas palve: tingiv kõneviis — Kas te saaksite …?',
        'Viisakas: tingiv kõneviis — oleksin tänulik.',
        'Allikas: klassijuhataja sõnul.',
        'Kontrollimata, direktor ei kinnitanud: olevat.',
        'Umbisikuline minevik: lepiti (kokku).',
      ]),
      why(teach(tag(openTask(B.transformation('079_p_report', 'Ütle naabrile edasi.', 'Kirjuta lause ümber: allikaga, kaudses kõneviisis, umbisikuliselt või viisaka palvena. Alusta antud sõnadega.', [
        ['Direktor: „Õpiabi on igal kolmapäeval.”', 'Direktori sõnul …', 'Direktori sõnul on õpiabi igal kolmapäeval.|Direktori sõnul on igal kolmapäeval õpiabi.'],
        ['Vestlusgrupis kirjutati: „Vanemate kursus on tasuline.” (sa ei ole kindel)', 'Vanemate kursus …', 'Vanemate kursus olevat tasuline.'],
        ['Keegi ütles poes: „Järgmisest kuust koolibussi enam ei ole.” (sa ei ole kindel)', 'Järgmisest kuust …', 'Järgmisest kuust koolibussi enam ei olevat.|Järgmisest kuust ei olevat koolibussi enam.'],
        ['Koosolekul me otsustasime, et klassiõhtu on mais.', 'Koosolekul otsustati …', 'Koosolekul otsustati, et klassiõhtu on mais.|Koosolekul otsustati, et klassiõhtu toimub mais.'],
        ['Klassijuhataja saadab kursuse osalejate nimekirja reedel.', 'Osalejate nimekiri …', 'Osalejate nimekiri saadetakse reedel.|Osalejate nimekiri saadetakse välja reedel.'],
        ['Saatke mulle sõnastik e-postiga!', 'Kas te …', 'Kas te saaksite mulle sõnastiku e-postiga saata?|Kas te saaksite saata mulle sõnastiku e-postiga?|Kas te saaksite mulle sõnastiku e-posti teel saata?|Kas te saaksite sõnastiku mulle e-postiga saata?'],
        ['Lapsevanem: „Ma ei tea, kus kursus toimub.”', 'Lapsevanem ütles, et …', 'Lapsevanem ütles, et ta ei tea, kus kursus toimub.|Lapsevanem ütles, et tema ei tea, kus kursus toimub.'],
      ], 'full', 'g_notice')), { task: 'G05' }),
      'Vaba ümberütlus: võtmes on näidisvastused, kontrollib õpetaja (v6 G19). Ridadel 2 ja 3 ei ole õppija kindel — seepärast -vat; real 1 on allikas teada — -vat ei ole vaja. Rida 7: kaudne kõne, isik muutub (ma → ta).'), [
        'Allikas on teada: kelle sõnul (omastav) ja tavaline kõneviis.',
        'Kontrollimata info: kaudne kõneviis -vat (olevat).',
        'Kontrollimata eitus: ei olevat.',
        'Otsus, tegija pole tähtis: umbisikuline otsustati.',
        'Tegija pole tähtis: umbisikuline olevik saadetakse.',
        'Käsk → viisakas palve: Kas te saaksite …?',
        'Kaudne kõne: ütles, et … ta ei tea (isik muutub).',
      ]),
      draft('079_p_draft', 'kokkuvõtte algus', 'Kirjuta kokkuvõtte algus neile, kes ei saanud tulla, vähemalt 6 lauset: mis otsustati ja kes mida ütles.', 'Ülesande täitmine (fakt allikaga, kuulujutt eraldi, toon sobib vestlusgrupile)'),
    ],
    transfer: [
      station(teach(mainTask(B.rolecards('079_t_retell', 'Räägi naabrile: mis koosolekul tegelikult öeldi. (12–15 minutit)', 'Naaber ei saanud koosolekule tulla. Selgita talle 1–2 minutit, mis on fakt, mis kuulujutt ja mida ta saab teha.',
        'Kaart A — sina:\nolid koosolekul; naaber töötab vahetustega ja on vestlusgrupis kuulujutte lugenud · sinu eesmärk: kolm fakti allikaga, üks kuulujutt ümber lükatud, üks järgmine samm · piirang: ära ütle lihtsalt „kõik on hästi” — anna täpselt edasi, kes mida ütles\nAbikaart: Direktori sõnul … · Koosolekul otsustati, et … · Vestlusgrupis kirjutati, et …, aga tegelikult …\nLisaväljakutse: paku naabrile, et esitad tema eest koolile viisaka palve, ja ütle palve ette.',
        'Naabri kaart on õpetajal: tema mured ja üks uus kuulujutt.',
        [], []), 'mediation',
      ['Direktori sõnul …', 'Koosolekul otsustati, et …', 'Vestlusgrupis kirjutati, et …, aga tegelikult …'],
      'Paku naabrile, et esitad tema eest koolile viisaka palve, ja ütle palve ette.', { task: 'S13', fluency: true }),
      'Vahendamine (v6 §2 l, mediation). Sina oled naaber (töötab vahetustega, poeg 4. klassis). Ütle ükshaaval: 1) „Kas emakeele tunnid tõesti kaovad?” (vale — keele- ja kultuuriõpe algab oktoobris) 2) „Kursus maksab sada eurot?” (vale — tasuta, 20 kohta, registreerimine klassijuhataja kaudu kuni reedeni, vajaduse korral veel üks kursus jaanuaris) 3) „Minu poeg ei saa matemaatikast eesti keeles aru.” (õpiabi kolmapäeval pärast tunde, kakskeelne sõnastik). Varjatud info (ütle pärast teist vastust): „Kuulsin, et õpiabi on ainult eesti lastele.” — see on kuulujutt; direktor ütles, et õpiabi on kõigile lastele. Õppija peaks vastama faktiga ja allikaga („Direktori sõnul on õpiabi kõigile lastele.”), mitte lihtsalt „ei ole nii”. Õnnestunud, kui õppija annab kolm fakti allikaga (direktori sõnul …), lükkab ühe kuulujutu ümber, kasutab ühe -vat-vormi kontrollimata info kohta ja pakub järgmise sammu. Abikaarti võib kasutada; pane kirja, kas õppija seda vajas.'), 4, 22, { final: 'explain' }),
      exitTalk('079_t_say', 'Ütle 30 sekundiga naabrile üks fakt allikaga ja üks kuulujutt, mis ei vasta tõele.', ['Mida direktor ütles?', 'Mis on kuulujutt ja mis on tegelikult?', 'Mis sa arvad, miks kuulujutud levivad nii kiiresti?'], 'Kas õppija kasutab allikat (direktori sõnul) ja eristab kuulujuttu (-vat või „tegelikult …”)?'),
      keepPlace(selfCheck('079_t_self', ['Sain koosolekust aru ja eristasin fakti ja kuulujuttu.', 'Andsin edasi, kes mida ütles: direktori sõnul …, olevat …, otsustati …, Kas te saaksite …?', 'Selgitasin naabrile, mis on tõsi ja mida ta saab teha.'], 'Edasi antud', 'Ma oskan anda täpselt edasi, mis koosolekul öeldi')),
      tag(homeTask(homeLines(mediaLog(B.examWriting('079_t_mail', 'Kodus: kokkuvõte neile, kes ei saanud tulla (umbes 140 sõna).', `Lõpeta tunni mustand kokkuvõtteks (130–150 sõna) ja täida meediapäevik. Salvesta 1-minutiline häälsõnum. ${HARJUTA}`, 'kokkuvõte', {
        situation: 'Kirjuta klassi vestlusgruppi või e-kirjana neile, kes koosolekule ei tulnud. Kui sul last koolis ei ole, kirjuta oma maja, kursuse või töö koosolekust. Meediapäevik („Minu eesti keele võrgustik”): vali üks eestikeelne uudisteportaal või saade, mida sel kuul jälgisid (nt ERR, https://www.err.ee), ja kirjuta kokkuvõtte alla kolm rida: mida lugesid või kuulasid, üks uus sõna, üks lause allikaga (… sõnul).',
        points: ['mis otsustati (kaks otsust)', 'kes mida ütles (vähemalt kaks allikat: direktori sõnul …)', 'milline kuulujutt ei vasta tõele ja mis on tegelikult', 'üks viisakas palve koolile tingivas kõneviisis'],
        words: [130, 150],
      })), 6)), { task: 'W13' }),
      writingRubric('079_t_rubric', 'Hindamisjuhend: kokkuvõte koosolekust (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Koosolek oli hea. Direktor ütles, et kõik on korras. Emakeel jääb. Kursus on tasuta. Saatke meile kokkuvõte!” Hinnang: ülesanne 2 (kaks fakti on olemas, kuulujutt ja otsus puuduvad), ülesehitus 2 (lühike ja selge, kuid loetelu), sõnavara 2 (puuduvad kuulujutt, otsus, keele- ja kultuuriõpe), grammatika 1 („Saatke meile!” — käsk, mitte palve; allikat ja -vat ei ole). Kui õppija kirjutab „Direktori sõnul …”, „Vestlusgrupis kirjutati, et …, aga tegelikult …”, „Koosolekul otsustati …” ja „Kas te saaksite …?”, saab ta 9/12 (75 %).'),
    ],
  },

  'b1b2-080': {
    ...V4['b1b2-080'],
    canDo: 'Ma sooritan proovieksami Harno B2 vormis tundide 61–80 oskustega (teemad: keskkond, ühiskond ja osalemine, meedia ja info, vaba aeg ja kultuur): kuulamine (lühiteated, jutusaade, intervjuu lünkadega, õige või vale), lugemine (valikvastused, väide ja lõik, lühivastused, valiklüngad, lauselüngad), kiri (umbes 140 sõna) ja andmete kokkuvõte (umbes 180 sõna), arvamus ühe minutiga ja paarisarutelu; Harno: igas osas vähemalt 60 % ja ükski osa ei ole 0 punkti, KeeleSepp 70 % / 80 %.',
    discover: [
      teach(kept('080_d_how', { text: 'Vahehindamine 4 on täielik proovieksam Harno B2 vormis ja kordab tunde 61–80. Esimeses osas on lugemine, siis keeleosa ja kuulamine, lõpuks kirjutamine ja rääkimine. Tee kõik ilma sõnaraamatuta. Harno: sooritatud alates 60 % ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %, meie tunnistus alates 80 % (sisemine lävi).' }),
        'Lävendid (v5 G11, v6 G21): Harno 60 % igas osas ja ükski osa ei ole 0 punkti; KeeleSepp 70 % eksamiks valmis, 80 % tunnistus. Punktid: lugemine 43, kuulamine 34, kirjutamine 25, rääkimine 25 (keeleosa 12 eraldi). Varasemast (≈ 20 %, v6 §2 f): artiklis vabatahtlik töö (moodul 14, tund 67) ja ujumine (tund 78), keeleosas tõttu (tund 62) ja vaatamata (tund 64), lühiteadetes prügimaja (tund 61) ja kuulujutt (tund 79), jutusaates keelekohvik ja e-teenused (moodulid 10–12), arutelus kultuur ja kättesaadavus (moodul 13). Rääkimine 1 on mooduli külma ülesande (tund 76, 076_d_cold) tõeline paralleel: samad tingimused (1 minut mõtlemist, 1 minut kõnet, fraase ei anta), sama väite tüüp („Ka … peaks …”), uus teema; võrdle märkmeid ja nimeta õppijale üks areng ja üks järgmine samm.'),
      kept('080_d_vocab'),
      kept('080_d_rpart', { note: 'Lugemisosa Harno B2 vormis: osa 1 (7), osa 2a (8), osa 3 (12) ja osa 4 (8) siin, osa 2b (8) kirjutamise lehe alguses — kokku 43 punkti. Harno: sooritatud alates 60 % (26 punkti). KeeleSepp: eksamiks valmis alates 70 % (31 punkti), tunnistus alates 80 % (35 punkti).' }),
      kept('080_d_read'),
      kept('080_d_mc'),
      kept('080_d_para'),
      kept('080_d_cloze'),
      kept('080_d_reply', { title: 'Pärast artiklit: vasta autorile (3–4 lauset).' }),
      kept('080_d_sent', { passage: V4_BLOCKS['080_d_sent'].data.passage.split('\n').filter(Boolean).join('\n\n') }),
    ],
    practice: [
      kept('080_p_how', { text: 'Kõigepealt keeleosa (15 minutit): parandad päris sõnumeid ja ütled mõtte teisiti. Siis kuulamine nagu Harno B2 eksamil: jutusaadet ja intervjuud kuuled kaks korda, intervjuud kolmandat korda õige-vale väidete jaoks. Kuulamise osa 1 (lühiteated, kuuled üks kord) on viimase lehe alguses.' }),
      kept('080_p_kpart'),
      kept('080_p_fix'),
      kept('080_p_trans'),
      kept('080_p_lpart', { note: 'Kuulamisosa Harno B2 vormis: osad 2–4 siin, osa 1 viimase lehe alguses — neli ülesannet, 34 punkti. Harno: sooritatud alates 60 % (21 punkti). KeeleSepp: eksamiks valmis alates 70 % (24 punkti), tunnistus alates 80 % (28 punkti).' }),
      twice(kept('080_p_show')),
      why(tag(twice(B.listening('080_p_listenb', 'Kuulamine 3: raadiointervjuu (10 punkti).', 'Kuula intervjuud külapäeva korraldajaga kaks korda. Kirjuta igasse lünka üks või kaks sõna.', INTERVIEW_080, [
        'Rein korraldab külapäeva juba [kümnendat|10.] aastat.',
        'Külapäeva mõte sündis pärast seda, kui küla jäi ilma [koolist].',
        'Esimesele koosolekule tuli kokku [üheksa|9] inimest.',
        'Külapäev toimub alati augusti esimesel [laupäeval].',
        'Hommikul saab laadal osta kohalikku [mett|köögivilja|käsitööd].',
        'Külapäeva korraldavad ainult inimesed, kes ei saa selle eest [palka|tasu|raha].',
        'Kõige vanem abiline on [kaheksakümneaastane|80-aastane].',
        'Kõige rohkem raha kulub [helitehnikale|helile].',
        'Paljudele jäi kõige paremini meelde [vihmane] külapäev.',
        'Uustulnuk pannakse kohe mõnda [töörühma].',
      ], 'g_read')), { task: 'L04', harno: 'L3' }), [
        'Rein: „korraldab juba kümnendat aastat”.',
        'Rein: „suleti meie küla kool” — küla jäi koolist ilma (ümber sõnastatud).',
        'Rein: „Tuli üheksa inimest.”',
        'Rein: „augusti esimesel laupäeval”.',
        'Rein: laadal müüvad kohalikud „köögivilja, mett ja käsitööd”.',
        'Rein: „Ainult vabatahtlikud.” — vabatahtlik ei saa palka (ümber sõnastatud).',
        'Rein: „kõige vanem kaheksakümneaastane”.',
        'Rein: „Kõige suurem kulu on helitehnika.” (ümber sõnastatud: kulub helitehnikale)',
        'Rein: „sadas terve päeva vihma … just see päev on paljudele kõige paremini meelde jäänud” (ümber sõnastatud: vihmane päev).',
        'Rein: „Me paneme ta kohe mõnda töörühma.”',
      ]),
      kept('080_p_tf'),
      kept('080_p_say'),
      kept('080_p_score', { items: ['Lugemine (leht 1): osa 1 … / 7, osa 2a … / 8, osa 3 … / 12, osa 4 … / 8 (osa 2b on kirjutamise lehel).', 'Keeleosa: … / 12 (paranda 6, ütle teisiti 6).', 'Kuulamine: osa 2 … / 6, osa 3 … / 10, osa 4 … / 12 (osa 1 on viimase lehe alguses) — kokku koos osaga 1 … / 34.', 'Harno: sooritatud alates 60 % ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 %.'].join('\n') }),
    ],
    transfer: [
      kept('080_t_situation', { text: 'Kõigepealt kuulad kuut lühiteadet (kuulamise osa 1, kuuled üks kord). Siis loed spordikeskuse teadet ja vastad küsimustele (lugemise osa 2b). Seejärel kirjutad spordikeskusele kirja ja kokkuvõtte andmetest, räägid ühe minuti arvamuse ja arutled paariga.' }),
      once(kept('080_t_clips')),
      kept('080_t_notice'),
      kept('080_t_ask'),
      kept('080_t_product', { instruction: 'Pane kokku oma neli kodukirja tundidest 76–79 ja kontrolli igas üht lauset: kas see on nüüd õige ja selge?', prompts: ['Kiri omanikule (tund 76): sidendid kuigi, juhul kui, seetõttu.', 'Minu lugu (tund 77): tegusõna teisel kohal, rõhk alguses või lõpus.', 'Arvustus (tund 78): kesksõna või des-vorm.', 'Kokkuvõte koosolekust (tund 79): allikas, -vat ja viisakas palve.'].join('\n') }),
      kept('080_t_wpart', { note: 'Kirjutamine Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja kokkuvõtte eest 15 punkti. Harno: sooritatud alates 60 % (15 punkti); KeeleSepp: 70 % (18 punkti), tunnistus 80 % (20 punkti).' }),
      kept('080_t_letter'),
      kept('080_t_data'),
      kept('080_t_summary'),
      kept('080_t_spart', { note: 'Rääkimine Harno B2 vormis. Arvamuse eest saab 10 ja arutelu eest 15 punkti. Harno: sooritatud alates 60 % (15 punkti); KeeleSepp: 70 % (18 punkti), tunnistus 80 % (20 punkti).' }),
      teach(tag(inLesson(B.speaking('080_t_cold', 'Rääkimine 1: arvamus ühe minutiga (10 punkti).', 'Väide: „Ka väikeses külas peaks lastel olema tasuta huviring.” Mõtle 1 minut. Räägi 1 minut: seisukoht, põhjus, näide, vastuargument. Siis vasta küsimustele.', [
        'Mis on sinu seisukoht ja miks?',
        'Too näide oma kodukohast.',
        'Mida ütleks keegi, kes arvab teisiti?',
        'Paariline küsib: „Milline sinu neljast kodutekstist (kiri, lugu, arvustus, kokkuvõte) oli sulle kõige vajalikum? Miks?”',
      ], [60, 120])), { task: 'S11', harno: 'S1', fluency: true }),
      'Mooduli paralleelne lõpuülesanne: samad tingimused nagu mooduli külmas alguses tunnis b1b2-076 (1 minut mõtlemist, 1 minut kõnet, fraase ega algust ei ole) ja sama väite tüüp („Ka … peaks …”), uus teema samast vahehindamisest (vaba aeg, huviringid). Hinda viie rea järgi 0–2 (hindamine all, kokku 10). Võrdle külma alguse märkmetega: ütle õppijale üks konkreetne areng (sidendid, tegusõna koht, vastuargument) ja üks järgmine samm. Viimane küsimus on mooduli tekstimapist (080_t_product).'),
      teach(kept('080_t_debate'), 'Üks-ühele: paariline on õpetaja (kaart B, kui õppija valis A). Hinda arutelu juhendi viimase rea järgi (15 punkti).'),
      teach(kept('080_t_rubric', { instruction: 'Märgi punktid. Harno: igas osas vähemalt 60 % ja ükski osa ei tohi olla 0 punkti. KeeleSepp: 70 % eksamiks valmis, 80 % tunnistus.', items: ['Kuulamine 1: … / 6 (lisa kuulamise lehe punktidele).', 'Lugemine 2b: … / 8 (lisa lugemise lehe punktidele).', 'Kiri: mure ja põhjus, kaks küsimust, konkreetne ettepanek, viisakas palve, sobiv toon, umbes 140 sõna (10 punkti).', 'Kokkuvõte: üldistus andmetest, kaks erinevust numbritega, põhjendatud kommentaar näitega, umbes 180 sõna (15 punkti).', 'Rääkimine 1 (10 punkti): seisukoht esimeses lauses (0–2), põhjus ja näide (0–2), vastuargument ja vastus sellele (0–2), sidendid ja tegusõna koht — kuigi, seetõttu, juhul kui (0–2), vastus paarilise küsimusele (0–2).', 'Arutelu: argumendid näidetega, reageerimine paarilisele, ühine seisukoht (15 punkti).'].join('\n') }), 'Üks-ühele: rääkimise osas on paariline õpetaja; hinda õppijat, mitte paari. Võrdle rääkimise 1 tulemust mooduli külma ülesande märkmetega (076_d_cold).'),
      kept('080_t_self'),
    ],
  },
}), {
  'b1b2-076': 'KIRJ L→W', 'b1b2-077': 'RÄÄK R→S', 'b1b2-078': 'LUGE R→W', 'b1b2-079': 'PROJ L→S', 'b1b2-080': 'PROOV',
}));

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v6 the explanations travel with each block (why(block, lines)); the v4 lines are in OLD_WHY.
// This map is empty and kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
