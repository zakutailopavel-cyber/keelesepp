// A2 course (A1 → A2 roadmap), module 3 „Päev, kell ja harjumused” (a2-011…015), stage A1+ (lessons 001–020).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26,
// 2026-12-08), in the pattern of A2 modules 1–2 and 5–20, at A1+ size: texts 80–120 words, audio ≤ 75 s, writing 20–45
// words, speech 30–60 s, instructions ≤ 12 words in plain words.
//   - every teaching lesson (011–014): ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; the teacher's plan in
//     minutes (lesson.teacherPage, printed in the teacher note of the lesson's „Mäletad?” block); a pronunciation corner
//     on the Harjuta sheet (data.pronunciation: 011 ä or e, 012 välted kuus / kus, 013 ü or u, 014 õ or ö);
//   - the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) replaces the „Leia reegel” table on
//     the sheet; its forms are produced by the Harjuta form task, whose hints are the dictionary form or the time in
//     numbers;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (011_p_tf, 013_p_tf and 014_p_tf are off the sheet, their questions are oral at the
//     input); every Harjuta form task ends with „Sinu kord”;
//   - Kasuta: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”) → home task
//     (homeTask, always „Harjuta → moodul 3”) → exit check (exitCheck: the main task's skill, 30 s or two sentences)
//     beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 011 interview (for the school paper), 012 phone (the dental clinic, hidden information), 013
//     message (an answer to the flat-share ad), 014 roleplay (agree a meeting, no ready phrases);
//   - spaced retrieval: every vocab block carries data.review (3 words of lessons 1–11, used again in the input or card);
//   - real network: 013's answer to the ad goes to a course-mate who plays Kerttu and answers (data.peerReply); 012's home
//     task is the media log („Minu eesti keele võrgustik”: the opening hours of one real place on its Estonian web page);
//   - COLD TASK of the module: 011_d_cold („Proovi kohe: minu päev”, 30 s without help, before the rule); its parallel is
//     the control's speaking (015_d_say) — the teacher compares the two notes.
//   011 LUGU R→S  „Minu päev” — a baker's text about his day (reading). Outcome: tell about your ordinary day and ask
//                 about another person's (ma lähen / ta läheb / nad lähevad; Hommikul joon ma …); the four neighbours'
//                 cards are the guessing game; an interview and a short story for the school's paper.
//   012 RÄÄK L→S  „Mis kell?” — a phone call to a hairdresser (listening). Outcome: say and ask the time (pool kolm,
//                 veerand üheksa, kolmveerand kaheksa), read opening hours (kella kümnest kuueni) and book a time on the
//                 phone; the dental clinic's administrator holds hidden information (G9).
//   013 KIRJ R→W  „Kui tihti?” — a flat-share ad „Otsin korterikaaslast!” (reading). Outcome: say how often you do
//                 things (alati … mitte kunagi, kaks korda nädalas, käin ujumas; the verb second after a time word) and
//                 answer the ad in writing; a course-mate answers as Kerttu.
//   014 PROJ L→W  „Minu nädal” — a friend's voice message (listening). Outcome: agree a meeting time without notes or
//                 phrases (esmaspäeval, esmaspäeviti, nädalavahetusel, järgmisel nädalal); two calendars = information
//                 gap; home: write to your own teacher when you can come next week (no phrases) and record „Minu nädal”.
//   015 EKS       Control 3 (one sheet, 45 min): reading, listening, writing and speaking, 10 points each; raw points, the
//                 Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 1–2 (teacher note „Varasemast”); the speaking is parallel to the cold task 011_d_cold.
// Dictation (A2 keeps it): 014 (014_p_dictb), five sentences; the old 012_p_dict is hidden. Removed blocks stay in this file as hide(block, why) — ids and learners'
// answers are kept, and the practice engine (practice/engine/extract.js) still builds Harjuta items from their form
// tasks. No lesson uses the continuing story's cast (G7). No recording was changed (no text of a listening block was
// touched); no new pictures — the four pair-task pictures (art/visuals/a2-module-03.js) stay on their blocks.
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-03', course: 'a2', title: 'Päev, kell ja harjumused', level: 'A2', design: 'v2', template: 'v4' };

// one line for every block taken off the sheets by the v5 rewrite
const V5_CUT = 'v5 (2026-11-25): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased ainult ühes tunnis';
const V5_DRILL = 'v5 (2026-11-25): drill Harjutasse — lehelt maha, ülesanded jäävad Harjuta harjutusteks';
const V6_CUT = 'v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), Harjuta = olukord + konstruktsioon, reeglikast, väljumine, kodutöö ja hääldusnurk tulid asemele';
const V6_TEXTQ = 'v6 (2026-12-08): tekstiküsimus Harjutast maha (G26) — mõtteküsimused on nüüd suuliselt sisendi juures (õpetaja märge)';
// more fields on a block (v6 markers: taskType, support, stretch, review, pronunciation, peerReply, mediaLog)
const v6 = (block, data) => ({ ...block, data: { ...block.data, ...data } });
// the self-check of v6 (G24): the main task's three success criteria rated 0–1–2 and one own sentence as evidence
const selfcheck = (id, criteria, stamp) => {
  const b = B.selfcheck(id, criteria, stamp, 'Kuidas mul läks?');
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0, 1 või 2. Kirjuta üks oma lause.', criteria, scale: [0, 1, 2], evidence: true } };
};
// the teacher's plan of a lesson, shown today in the teacher note of its first block (A2 sheets do not render
// lesson.teacherPage yet; METHODOLOGY_V6.md §2 i)
const planNote = (p) => [
  `Õpetaja leht. Eesmärk: ${p.goal}`,
  `Põhitee (60 min): ${p.core}`,
  `Lühike tee (45 min): ${p.short}`,
  `Alternatiiv: ${p.alt}`,
  `Kui aega jääb: ${p.extra}`,
  `Tüüpvead: ${p.errors.join(' · ')}`,
].join('\n');
// a recording is heard twice (methodV5.js G6); in the control the player is locked
const twice = (block, lock = false) => ({ ...block, data: { ...block.data, plays: 2, ...(lock ? { lockPlays: true } : {}) } });
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// a check is one sheet with its own label (no „Avasta” subtitle)
const checkSheet = (label, subtitle) => ({ discover: { label, slot: 1, subtitle } });
// a real addressee (methodV5.js G13): the learner sends the text to a real person
const toAddressee = (block, who) => ({ ...block, data: { ...block.data, realAddressee: who } });
// the thresholds, named one way everywhere (METHODOLOGY_A2_V5.md §2.9)
const THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi, et eksamil oleks varu).';

// ---------------------------------------------------------------- the teacher's plans (minutes), one per lesson
const P011 = {
  goal: 'õppija räägib kõigepealt ilma abita oma päevast (mooduli külm ülesanne), loeb pagari teksti „Üks päev minu elus”, ütleb ma lähen / ta läheb / nad lähevad ja Hommikul joon ma …, annab keelekooli lehele intervjuu oma päevast ja kirjutab lehte lühikese loo.',
  core: 'Mäletad? suuliselt (3) → PROOVI KOHE: minu päev, ilma abita (3) → sõnad (3) → lugemine (8) → Märka (4) → olukorrad: ma lähen, ta läheb (6) → hääldusnurk: ä või e (3) → mida sa ütled? (2) → neli naabrit, paaris (5) → INTERVJUU LEHELE (10) → kodutöö, kaart lehel (1) → lugu lehte (7) → väljumine: 30 s (3) → enesekontroll (2) = 60.',
  short: 'Proovi kohe → lugemine → Märka → olukorrad → intervjuu → väljumine; naabrid, hääldus ja lugu koju (Harjuta).',
  alt: 'üks-ühele: õpetaja räägib oma (või välja mõeldud) päevast ja õppija teeb märkmeid; siis vastupidi. Lugu kirjutab õppija tunnis, õpetaja loeb selle kohe ja küsib kaks küsimust.',
  extra: 'õppija räägib ühe pereliikme päevast ta-vormis (Minu ema ärkab kell kuus. Ta läheb …).',
  errors: ['„Ma läheb” → ma lähen, ta läheb', '„Hommikul ma joon kohvi” on kõnes okei, aga harjuta ka: Hommikul joon ma kohvi', '„Ma teeb süüa” → ma teen süüa', '„nad sööb” → nad söövad'],
};
const P012 = {
  goal: 'õppija saab aru kõnest juuksurisse (vaba aeg, kestus, lahtiolekuaeg), ütleb kellaaja sõnadega (pool kolm, veerand üheksa, kolmveerand kaheksa) ja kella kümnest kuueni, helistab hambakliinikusse ja lepib aja kokku (varjatud info) ning kirjutab sõbrale, mis kell ta arsti juures on.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → kõne 2× (7) → Leia reegel: kellaajad tabelis (5) → Proovi kohe: mis kell? (4) → Märka (3) → olukorrad: pool kolm, kella …st …ni (6) → hääldusnurk: kuus või kus (3) → meie tänav, paaris (5) → KÕNE KLIINIKUSSE, varjatud infoga (10) → sõnum sõbrale (5) → kodutöö: meediapäevik (1) → väljumine: 30 s (3) → enesekontroll (2) = 60.',
  short: 'kõne → Leia reegel → olukorrad → kõne kliinikusse → väljumine; tänav, hääldus ja sõnum koju (Harjuta).',
  alt: 'päris kell: õpetaja näitab telefonis või paberkellal aegu, õppija ütleb; siis vastupidi. Kõne kliinikusse käib päris telefoniga teisest toast.',
  extra: 'õppija ütleb oma lähedal oleva poe, apteegi või raamatukogu lahtiolekuajad ja küsib õpetajalt tema omad.',
  errors: ['14.30 = „pool kaks” → pool kolm (järgmine tund)', '„kella kümme kuni kuus” → kella kümnest kuueni', '„enne kella kuus” → enne kella kuut', '„pärast kella kolm” → pärast kella kolme'],
};
const P013 = {
  goal: 'õppija loeb korterikuulutust „Otsin korterikaaslast!”, ütleb, kui tihti ta midagi teeb (alati … mitte kunagi, kaks korda nädalas, käin ujumas; Tavaliselt käin ma …), räägib telefonis Kerttuga ja kirjutab talle vastuse; kursusekaaslane vastab Kerttu nimel.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → lugemine (8) → Märka (4) → Proovi kohe: kui tihti? (4) → olukorrad: käin ujumas, kaks korda (6) → hääldusnurk: ü või u (3) → kui tihti? (2) → kes sobib Kerttule? paaris (5) → kõne Kerttuga (6) → kodutöö, kaart lehel (1) → VASTUS KERTTULE + kaaslase vastus (10) → väljumine: kaks lauset (2) → enesekontroll (2) = 59.',
  short: 'lugemine → Märka → olukorrad → vastus Kerttule → väljumine; kandidaadid, hääldus ja kõne koju (Harjuta).',
  alt: 'rühmas: igaüks kirjutab kuulutusele vastuse, lehed liiguvad ringiga ja iga „Kerttu” valib ühe korterikaaslase ja ütleb miks.',
  extra: 'õppija kirjutab oma kuulutuse „Otsin korterikaaslast!” kolme harjumusega.',
  errors: ['„Ma suitsetan mitte kunagi” → ma ei suitseta mitte kunagi', '„kaks kord nädalas” → kaks korda nädalas', '„ma käin ujuma” → ma käin ujumas', '„Tavaliselt ma käin …” on okei, harjuta ka: Tavaliselt käin ma …'],
};
const P014 = {
  goal: 'õppija kuulab sõbra häälsõnumist välja, millal ta vaba on, ütleb esmaspäeval / esmaspäeviti / nädalavahetusel / järgmisel nädalal, leiab kahe kalendri järgi ühise aja ja lepib ilma märkmete ja valmis fraasideta kohtumise kokku; kodus kirjutab õpetajale, millal ta saab tulla, ja salvestab monoloogi „Minu nädal”.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → häälsõnum 2× (7) → Märka (4) → Proovi kohe: minu nädal (4) → olukorrad: esmaspäeval, reedeti (6) → hääldusnurk: õ või ö (3) → etteütlus (4) → kaks kalendrit, paaris (6) → KOHTUME! ilma fraasideta (12) → kodutöö: sõnum õpetajale + salvestus (1) → väljumine: 30 s (3) → enesekontroll (2) = 56.',
  short: 'häälsõnum → Märka → olukorrad → kaks kalendrit → kohtume! → väljumine; hääldus, sõnum ja salvestus koju (Harjuta).',
  alt: 'päris kalendrid: õppijad avavad telefonis oma järgmise nädala kalendri ja lepivad päriselt kokku (näiteks vestlusklubi või kohvi).',
  extra: 'õppija räägib oma tavalisest nädalast ja kasutab kõigepealt, siis, pärast seda.',
  errors: ['„neljapäev kell kuus” → neljapäeval kell kuus', '„nädalavahetuses” → nädalavahetusel', '„järgmine nädalal” → järgmisel nädalal', '„pühapäevti” → pühapäeviti'],
};
const P015 = {
  goal: 'kontroll ilma abita: lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti; rääkimine on tunni 11 külma ülesande („Proovi kohe: minu päev”) paralleel; õppija võrdleb tulemust kontrolliga 2.',
  core: 'sissejuhatus (2) → lugemine 1 ja 2 (8) → kuulamine 1 ja 2, kumbki 2× (10) → kirjutamine (10) → rääkimine, üks-ühele (5) → tulemus ja võrdlus (5) → hindamine pärast tundi (5) = 45.',
  short: 'sama, rääkimine eraldi 5 minutiga järgmise tunni alguses.',
  alt: 'kui õppija on rühmas, räägib ta eksamineerijaga eraldi; teised teevad samal ajal kirjutamist.',
  extra: 'õppija kirjutab ühe lause: mis läks paremini kui tunnis 11 („Proovi kohe”).',
  errors: ['punktid toorpunktidena ja protsentidena segi: võrdle protsente', 'osa 0 punkti → ükski osa ei tohi olla 0 punkti'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 011 reading: my day
  'a2-011': {
    title: 'Minu päev',
    canDo: 'Ma räägin oma tavalisest päevast (mis kell, mida ja kellega), küsin teise inimese päeva kohta ja kirjutan keelekooli lehte lühikese loo „Üks päev minu elus”.',
    teacherPage: P011,
    discover: [
      half(teach(B.review('011_d_review', [['Kes on sinu peres? Ütle kolm lauset ilma märkmeteta.', 'a2-010'], ['Mis on sinu telefoninumber? Ütle see aeglaselt.', 'a2-004'], 'Mida sa tavaliselt hommikul teed?']), planNote(P011))),
      half(teach(tag(B.speaking('011_d_cold', 'Proovi kohe: minu päev.', 'Räägi oma tavalisest päevast 30 sekundit. Ilma abita.', [
        'Mis kell sa ärkad? Mida sa hommikul teed?',
        'Mida sa teed päeval ja õhtul?',
      ], [20, 45], '', 'g_use'), { task: 'S09', level: 3 }),
      'MOODULI KÜLM ÜLESANNE (3 min, enne sõnu ja reeglit): õpilane räägib ilma abita, õpetaja ei aita, ei paranda ega anna näidist. Märgi kolm rida 0–2: 1) sisu: hommik, päev ja õhtu, vähemalt kaks kellaaega; 2) tegusõna vorm (ma lähen, ma teen, ma söön); 3) seotud laused (siis, õhtul). Hoia märkmed alles: kontrolli 3 rääkimine (tund 15, 015_d_say) on selle paralleel — võrdle.')),
      tag(v6(B.vocab('011_d_vocab', 'Tunni sõnad.', ['hommikul — утром', 'päeval — днём', 'õhtul — вечером', 'öösel — ночью', 'ärkama — просыпаться', 'magama minema — ложиться спать', 'hommikusöök — завтрак', 'lõuna — обед', 'tööpäev — рабочий день', 'kõigepealt — сначала']),
        { review: ['töö', 'laps', 'rahulik'] }), { topic: ['hommikul', 'õhtul', 'pagar', 'pagaripoes', 'pagari', 'leiba', 'saia', 'kliendid'] }),
      teach(tag(B.reading('011_d_read', 'Pagari päev.', 'Arva enne: mis kell pagar ärkab? Loe ja vasta 1–3 sõnaga.', 'Üks päev minu elus',
        'Minu nimi on Marek. Ma olen pagar ja töötan väikeses pagaripoes Tartus. Minu päev ei ole tavaline.\n\nMa ärkan öösel kell kolm. Kõigepealt joon ma kohvi. Kell neli olen ma juba tööl ja teen leiba ja saia. Kell seitse tulevad esimesed kliendid.\n\nKell üks päeval lõpeb minu tööpäev. Siis ma lähen koju ja söön lõunat. Pärast lõunat ma magan kaks tundi.\n\nÕhtul tuleb mu naine töölt koju. Me teeme koos süüa ja jalutame koeraga. Lapsed teevad kodutöid. Õhtul on meie kodus rahulik. Kell üheksa lähen ma magama. Minu sõbrad naeravad: „Marek, sa lähed magama nagu laps!”',
        [['Mis kell Marek ärkab?', 'kell kolm|kolm|3|öösel kell kolm'], ['Mida ta kõigepealt teeb?', 'joob kohvi|ta joob kohvi|kohvi'], ['Mida Marek pärast lõunat teeb?', 'magab|ta magab|magab kaks tundi'], ['Mida Marek ja naine õhtul teevad?', 'teevad süüa|jalutavad koeraga|teevad koos süüa|jalutavad'], ['Mis kell Marek magama läheb?', 'kell üheksa|üheksa|9|21']]), { task: 'R13' }),
      'Lugemine, 8 min. Enne lugemist ütleb õpilane, mis kell pagar tema arvates ärkab ja mis kell ta magama läheb; õpetaja kirjutab arvamused üles. Pärast lugemist võrdlevad nad arvamusi tekstiga ja õpilane vastab küsimustele. Siis mõtteküsimused suuliselt (endine Harjuta õige / vale, G26): „Kas Marek joob hommikul teed? Kas tööpäev lõpeb õhtul?” — õpilane parandab: „Ei, ta joob kohvi.”'),
      B.notice('011_d_notice', 'Märka: ma lähen, ta läheb', [
        'minema: ma **lähen** — ta **läheb** — nad **lähevad**',
        'tegema: ma **teen** — ta **teeb** — nad **teevad**',
        'sööma: ma **söön** — ta **sööb** · jooma: ma **joon** — ta **joob**',
        'ärkama: ma **ärkan** — ta **ärkab** (ma → -n, ta → -b, nad → -vad)',
        'Ajasõna alguses on tegusõna teisel kohal: Hommikul joon ma kohvi. Õhtul lähen ma koju.',
        'Vene keeles „утром я пью кофе” — eesti keeles hommikul joon ma kohvi (tegusõna teisel kohal).',
      ], 'full'),
      hide(teach(tag(why(B.table('011_d_rule', 'Leia reegel: ma lähen, ta läheb.', 'Kirjuta puuduv vorm. Leia Mareki tekstist: joon, lähen, söön, magan, tuleb, teevad.', 'Tegusõna, ma, ta, nad', [
        'minema | [lähen] | läheb | [lähevad]',
        'tulema | tulen | [tuleb] | [tulevad]',
        'sööma | [söön] | sööb | [söövad]',
        'jooma | [joon] | joob | [joovad]',
        'tegema | teen | [teeb] | [teevad]',
        'nägema | näen | [näeb] | [näevad]',
        'ärkama | [ärkan] | ärkab | [ärkavad]',
        'magama | [magan] | magab | [magavad]',
      ], 'g_notice'), [
        'minema: ma lähen, ta läheb, nad lähevad (min- → läh-).',
        'tulema: ma tulen, ta tuleb, nad tulevad.',
        'sööma: ma söön, ta sööb, nad söövad.',
        'jooma: ma joon, ta joob, nad joovad.',
        'tegema: ma teen, ta teeb, nad teevad (teg- → tee-).',
        'nägema: ma näen, ta näeb, nad näevad (näg- → nä-).',
        'ärkama: ma ärkan, ta ärkab, nad ärkavad.',
        'magama: ma magan, ta magab, nad magavad.',
      ]), { task: 'G02', level: 1 }), 'Üks-ühele: õpilane leiab tekstist „Kõigepealt joon ma kohvi”, „Siis ma lähen koju” ja täidab tabeli. Reegli ütleb õpilane ise: ma → -n, ta → -b, nad → -vad; minema ja tegema muudavad tüve (lähen, teen). Ära ütle reeglit enne, kui õpilane on proovinud.'), V6_CUT),
      hide(teach(tag(B.speaking('011_d_say', 'Proovi kohe.', 'Küsi õpetajalt tema päeva kohta. Siis küsib õpetaja sinult.', [
        'Mis kell sa ärkad?',
        'Mida sa hommikul sööd ja jood?',
        'Mis kell sinu tööpäev või kool lõpeb?',
        'Mida sa õhtul teed ja mis kell sa magama lähed?',
        'Kes sinu peres ärkab kõige varem?',
        'Mida sa teed pärast tööd?',
      ], [35, 60], ['Ma ärkan kell …', 'Hommikul ma söön …', 'Õhtul ma …', 'Ja sina? Mis kell sina …?']), { task: 'S09', level: 3 }),
      'Üks-ühele: õpilane küsib, õpetaja vastab lühidalt. Siis küsib õpetaja ja õpilane vastab enda kohta. Paranda ainult tegusõna vormi (ma lähen, ta läheb).'), V6_CUT),
      hide(B.text('011_d_goal', 'Moodul 3: minu päev ja minu nädal', 'Sofia elab nüüd Mustamäel. Ta üürib tuba Malle Pärna korteris. Korteris elab ka üliõpilane Grete. Sofial on uus päev: hommikul on keelekursus, päeval otsib ta tööd. Selles moodulis räägid oma päevast, kellaajast ja harjumustest. Mooduli lõpus lepid korterikaaslastega kokku nädala plaani. Siis kirjutad korteri vestlusesse sõnumi.'), V5_CUT),
      hide(B.listening('011_d_kitchen', 'Hommik köögis.', 'Malle, Sofia ja Grete on köögis. Kuula kaks korda ja kirjuta lünka üks sõna.', [
        'Malle: Tere hommikust, Sofia! Kas sa magasid hästi?',
        'Sofia: Tere hommikust! Jah, aitäh. Kas te ärkate alati nii vara?',
        'Malle: Jah, ma ärkan iga päev kell kuus. Siis ma jalutan pargis.',
        'Sofia: Mina ärkan kell seitse. Kell üheksa on mul kursus.',
        'Malle: Grete magab veel. Ta läheb magama alles kell kaks öösel.',
        'Grete: Ma ei maga enam! Tere hommikust!',
        'Sofia: Tere, Grete! Mis kell sul täna loeng algab?',
        'Grete: Kell kümme. Aga kõigepealt ma joon kohvi.',
        'Malle: Ma tegin kohvi ja putru. Võtke, tüdrukud!',
        'Grete: Aitäh, Malle! Te olete nii lahke.',
        'Sofia: Grete, mida sa õhtul teed?',
        'Grete: Mul on loengud kella neljani. Õhtul teeme koos süüa?',
        'Sofia: Jah, hea mõte!',
      ], ['Malle ärkab iga päev kell [kuus|6].', 'Pärast seda jalutab Malle [pargis].', 'Sofia kursus algab kell [üheksa|9].', 'Grete läheb magama kell [kaks|2] öösel.', 'Grete loeng algab täna kell [kümme|10].', 'Kõigepealt joob Grete [kohvi].', 'Malle tegi kohvi ja [putru].', 'Õhtul teevad Sofia ja Grete koos [süüa].']), V5_CUT),
      hide(teach(tag(B.speaking('011_d_retell', 'Sofia hommik.', 'Jutusta kuulajale Sofia päevast kaks korda: 90, siis 60 sekundit.', ['Mis kell Sofia ärkab ja mida ta kõigepealt teeb?', 'Mida teevad hommikul Malle ja Grete?', 'Mis kell algab ja lõpeb kursus?', 'Mida Sofia päeval ja pärastlõunal teeb?', 'Mida Sofia ja Grete õhtul teevad?'], [60, 90], ['Sofia ärkab …', 'Kõigepealt …, siis …', 'Õhtul nad …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda, õpetaja hoiab aega. Teisel korral on aega vähem, laused jäävad samaks.'), V5_CUT),
    ],
    practice: [
      hide(tag(B.gaps('011_p_verbs', 'Ma, ta või nad?', 'Kirjuta sulgudes olev tegusõna õiges vormis.', [
        'Ma [ärkan] kell seitse. (ärkama)', 'Mu naine [ärkab] varem. (ärkama)', 'Hommikul ma [joon] teed. (jooma)', 'Lapsed [söövad] putru. (sööma)',
        'Kell kaheksa ma [lähen] tööle. (minema)', 'Õhtul [tuleb] mu vend külla. (tulema)', 'Me [teeme] koos süüa. (tegema)', 'Öösel nad [magavad]. (magama)',
      ], '', 'half'), { task: 'G03' }), V6_CUT),
      hide(tag(B.truefalse('011_p_tf', 'Mareki päev: õige või vale?', 'Mõtle Mareki tekstile. Kas lause on õige või vale?', [
        ['Marek ärkab öösel.', true], ['Marek joob hommikul teed.', false], ['Esimesed kliendid tulevad kell seitse.', true], ['Mareki tööpäev lõpeb õhtul.', false],
        ['Pärast lõunat Marek magab.', true], ['Marek läheb magama kell üksteist.', false],
      ], 'half'), { task: 'R14' }), V6_TEXTQ),
      hide(teach(why(B.wordorder('011_p_order', 'Pane lause kokku.', 'Pane sõnad õigesse järjekorda. Kui ajasõna on alguses, on tegusõna teisel kohal: Hommikul joon ma kohvi.', [
        'Hommikul joon ma kohvi.',
        'Kell seitse lähen ma tööle.',
        'Päeval söön ma tööl lõunat.',
        'Õhtul teeme me koos süüa.',
        'Mis kell sa tavaliselt ärkad?',
        'Kell kümme lähen ma magama.',
      ], 'full'), [
        'Hommikul + tegusõna (joon) + ma.',
        'Kell seitse + lähen + ma.',
        'Päeval + söön + ma.',
        'Õhtul + teeme + me.',
        'Küsimus: Mis kell + sa + ärkad?',
        'Kell kümme + lähen + ma.',
      ]), 'Üks-ühele: õpilane kirjutab laused, siis loeb need ette. Õpetaja küsib iga lause järel „Ja sina?” ja õpilane ütleb sama mustriga lause enda kohta (Õhtul teen ma …).'), V6_CUT),
      teach(tag(B.gaps('011_p_day', 'Ma lähen, ta läheb.', 'Loe olukorda. Kirjuta tegusõna: ma lähen või ta läheb?', [
        'Kolleeg küsib sinu hommiku kohta. Ma [ärkan] kell seitse. (ärkama)',
        'Sõber helistab kell kaheksa. Sa ütled: Ma [joon] kohvi. (jooma)',
        'Sinu naaber on pagar. Ta [ärkab] kell kolm öösel. (ärkama)',
        'Kell on üks ja sa oled tööl. Ma [söön] lõunat. (sööma)',
        'Naaber küsib, kus sinu poeg on. Ta [läheb] kooli. (minema)',
        'Kell on kuus õhtul. Sa ütled kolleegile: Ma [lähen] koju. (minema)',
        'Lapsed on köögis laua taga. Nad [teevad] kodutöid. (tegema)',
        'Sõber küsib: „Mida sa õhtul teed?” Õhtul [teen] ma süüa. (tegema)',
        'Sinu kord: sinu õhtu. Õhtul [lähen|teen|söön|joon|loen|vaatan|jalutan|magan|õpin|töötan] ma … (sina ise)',
      ], '', 'full'), { task: 'G03' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab vormi ja loeb terve lause valjusti. Võti: ärkan, joon, ärkab, söön, läheb, lähen, teevad, teen. Rida 8: ajasõna alguses on tegusõna teisel kohal (Õhtul teen ma …). „Sinu kord” lause ütleb õpilane õpetajale tõeselt ja õpetaja küsib edasi: „Ja mis kell?”'),
      half(teach(tag(v6(B.choice('011_p_pron', 'Hääldusnurk: ä või e?', 'Kuula õpetajat: ä või e? Vali ja korda.', [
        ['Sõna 1', 'ä', 'e'],
        ['Sõna 2', 'e', 'ä'],
        ['Sõna 3', 'ä', 'e'],
        ['Sõna 4', 'e', 'ä'],
      ], 'half', 'g_notice'), { pronunciation: 'ä' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, ä: ütle sõnad läheb, lehte, pärast, peres (võti: ä, e, ä, e); õpilane valib ja kordab. Ä on lahti suu ja keel all — vene „э” on lähemal e-le. Siis varjutamine: „Pärast tööd lähen ma koju.” — õpilane loeb sinuga koos kaks korda.')),
      half(teach(tag(B.match('011_p_greet', 'Mida sa ütled?', 'Ühenda olukord ja sinu lause.', [
        ['Hommikul tuled kööki. Pere on seal.', 'Tere hommikust!'],
        ['Kell on üksteist õhtul. Sa lähed magama.', 'Head ööd!'],
        ['Kolleeg sööb lõunat.', 'Head isu!'],
        ['Sõber küsib: „Mis kell sa ärkad?”', 'Ma ärkan kell seitse.'],
      ], 'half', 'g_read'), { task: 'R01', level: 2 }),
      'Päeva fraasid olukorras, 2 min. Võti: Tere hommikust!, Head ööd!, Head isu!, Ma ärkan kell seitse. Pärast küsi: „Mis kell sina ärkad?” — õpilane vastab tõeselt.')),
      teach(tag(B.rolecards('011_p_roles', 'Neli naabrit.', 'Vaata pilti. A valib ühe naabri ja räägib: „Ma ärkan …”. B arvab.',
        'Vali pildilt üks naaber. Ära ütle nime ega tööd. Räägi nagu tema, neli lauset: mis kell sa ärkad, mis kell sa tööl oled, mida sa õhtul teed, mis kell sa magama lähed.',
        'Kuula ja vaata pilti. Kui sa ei ole kindel, küsi üks küsimus. Siis ütle, kes see on.',
        ['Ma ärkan kell …', 'Ma olen tööl kella …', 'Õhtul ma …'], ['Mis kell sa magama lähed?', 'Kas sa töötad öösel?', 'Sa oled …!']), { task: 'S06' }),
      'Üks-ühele: õpetaja valib salaja ühe naabri ja räägib, õpilane arvab; siis vahetage. Vihje: Tiina ja Kati ärkavad mõlemad kell kuus — õpilane peab küsima ka õhtu või töö kohta.'),
      hide(B.examListen('011_p_morning', 'Hommik Jaani peres.', 'Sofia on hommikul venna juures. Kuula kaks korda: kas lause on õige või vale?', 'truefalse', [
        'Jaan: Tere, Sofia! Aitäh, et sa tulid. Kadri on öösel haiglas.',
        'Sofia: Pole probleemi. Mis kell sa tööle lähed?',
        'Jaan: Kohe! Ma pean kohvikus olema kell seitse.',
        'Jaan: Oskar sööb juba putru. Mia magab veel.',
        'Sofia: Oskar, mis kell sinu kool algab?',
        'Oskar: Kell kaheksa. Aga kõigepealt ma jalutan Mukiga.',
        'Mia: Tädi Sofia! Ma ei taha lasteaeda minna!',
        'Sofia: Aga lasteaias on täna muusikatund!',
        'Mia: Muusika? Siis ma lähen!',
        'Jaan: Mia joob piima ja paneb riided selga. Lasteaed on maja kõrval.',
        'Sofia: Selge. Kes toob lapsed õhtul koju?',
        'Jaan: Mina. Minu tööpäev lõpeb kell neli.',
      ], [
        ['Kadri on öösel kodus.', false], ['Jaan läheb tööle varakult.', true], ['Mia sööb hommikul putru.', false], ['Oskar jalutab enne kooli koeraga.', true],
        ['Mia tahab kohe lasteaeda minna.', false], ['Lasteaias on täna muusikatund.', true], ['Lasteaed on maja kõrval.', true], ['Õhtul toob Kadri lapsed koju.', false],
      ], 'g_vocab'), V5_CUT),
      hide(B.cloze('011_p_cloze', 'Grete kiri emale.', 'Loe Grete kirja. Vali igasse lünka õige sõna.', 'Tere, emme!', [
        'Tere, emme! Mul läheb hästi. Uus korterikaaslane Sofia on väga tore. Ta {*ärkab|ärkan|ärkama} igal hommikul kell seitse. Ta on pärit Narvast ja räägib vene, inglise ja natuke eesti keelt.',
        '',
        'Mina {*magan|magab|magama} hommikul kauem, sest mu loengud algavad hilja. Malle teeb meile tihti putru. Ta on väga {*lahke|lahked|lahket}.',
        '',
        'Päeval ma {*lähen|läheb|minema} ülikooli. Sofia õpib keelekursusel ja otsib tööd. {*Õhtul|Õhtu|Õhtust} me teeme koos süüa ja räägime eesti keelt.',
        '',
        'Sofia vend Jaan on kokk. Ta {*tuleb|tulen|tulema} vahel meile külla ja toob kooki. Ta on pikk ja väga {*sõbralik|sõbralikud|sõbralikku}. Tema lapsed Oskar ja Mia on ka tihti siin, nad mängivad Sofiaga.',
        '',
        'Öösel ma õpin, sest siis on korteris vaikne. Malle ütleb alati: „Grete, {*mine|minema|läheb} magama!” Aga ma ei kuula. Kallistan! Grete',
      ]), V5_DRILL),
      hide(B.formtext('011_p_form', 'Oskari koolipäev.', 'Kirjuta sulgudes olev tegusõna õiges vormis.', 'Minu päev. Oskar, 2. klass', [
        'Ma [ärkan] (ärkama) kell seitse. Kõigepealt ma [jalutan] (jalutama) meie koeraga.',
        '',
        'Siis ma [söön] (sööma) putru ja [joon] (jooma) piima. Kell kaheksa algab kool.',
        '',
        'Päeval me [sööme] (sööma) koolis lõunat. Pärast kooli [lähen] (minema) ma jalgpallitrenni.',
        '',
        'Õhtul isa ja ema [teevad] (tegema) süüa. Kell üheksa ma juba [magan] (magama).',
      ]), V5_DRILL),
      hide(B.choice('011_p_phrases', 'Mida sa ütled?', 'Mida Sofia ütleb? Vali igale olukorrale üks lause.', [
        ['Sa tuled hommikul kööki. Malle on seal.', 'Tere hommikust!', 'Head ööd!', 'Head isu!'],
        ['Kell on üksteist õhtul. Sa lähed magama.', 'Head ööd!', 'Tere päevast!', 'Head aega!'],
        ['Grete sööb putru. Mida sa ütled?', 'Head isu!', 'Palju õnne!', 'Vabandust!'],
        ['Sa tahad teada, millal Grete ärkab.', 'Mis kell sa ärkad?', 'Kui vana sa oled?', 'Kus sa elad?'],
        ['Sõber küsib: „Mis kell sa magama lähed?”', 'Tavaliselt kell üksteist.', 'Üksteist tundi.', 'Ma olen üksteist.'],
        ['Jaan küsib: „Kas sa oled õhtul kodus?”', 'Jah, pärast kella kuut.', 'Jah, ma olen kokk.', 'Ei, ma olen pikk.'],
        ['Malle tegi sulle putru.', 'Aitäh, te olete väga lahke!', 'Ei, mul ei ole aega.', 'Palun korrake!'],
        ['Sa tuled kursusele hiljem kui teised.', 'Vabandust, buss hilines!', 'Head isu!', 'Tere tulemast!'],
      ], 'full', 'g_vocab'), V5_DRILL),
      hide(tag(B.writing('011_p_write', 'Vastus Gretele.', 'Grete küsib: „Kuidas sinu päev läheb?” Vasta talle 7–9 lausega.', [7, 9], ['hommikul', 'kell', 'kõigepealt', 'õhtul'], 2), { task: 'W08' }), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('011_t_roles', 'Intervjuu lehe jaoks.', 'A küsib lehe jaoks, B räägib oma päevast. Siis vahetage.',
        'Sa teed keelekooli lehe jaoks intervjuu. Küsi tavalise päeva kohta: mis kell, mida ja kellega. Tee märkmeid. Lõpus ütle kolme lausega, mida sa teada said (Ta ärkab …).',
        'Räägi oma tavalisest päevast: hommik, päev, õhtu. Ütle vähemalt neli kellaaega.',
        ['Mis kell sinu päev algab?', 'Mida sa teed pärast tööd?', 'Kellega sa õhtul oled?'], ['Ma ärkan kell …', 'Päeval ma …', 'Õhtul me …']), {
        taskType: 'interview',
        support: ['Mis kell sa …? Mida sa … teed?', 'Hommikul … ma … Siis ma …', 'Ta ärkab kell … Ta läheb …'],
        stretch: 'Küsi ka: „Mis on sinu päevas kõige parem?” ja ütle oma vastus.',
      }), { task: 'S01', main: true, level: 4 }),
      'Põhiülesanne, 10 min. Olukord: keelekooli lehe teema on „Üks päev minu elus”; A teeb intervjuu, B räägib. Üks-ühele: õpetaja küsib ja teeb märkmeid; ta küsib vahel üle („Mis kell?”), et õpilane ütleks vormi uuesti. Siis küsib õpilane õpetaja päeva kohta ja ütleb lõpus kolm lauset ta-vormis (Ta ärkab … Ta läheb …). Paranda ainult ma / ta vormi ja tegusõna kohta pärast ajasõna. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks lisaküsimus.'),
      homeTask(teach(tag(B.speaking('011_t_say', 'Kodus: minu päev.', 'Räägi oma päevast. Salvesta kaks korda. Harjuta → moodul 3.', [
        'Mis kell sinu päev algab ja lõpeb?',
        'Mida sa teed hommikul, päeval ja õhtul?',
        'Mis on sinu päevas kõige parem?',
      ], [35, 60]), { task: 'S15', level: 3, fluency: true }),
      'Kodutöö: õpilane salvestab kaks korda, teine kord ilma märkmeteta ja sujuvamalt. Järgmise tunni alguses kuulab õpetaja salvestuse ja küsib kaks küsimust („Mis kell sa ärkad?”, „Mida su pere õhtul teeb?”). Harjuta → moodul 3: ma lähen / ta läheb olukordades (10 min).')),
      teach(tag(B.examWriting('011_t_letter', 'Lugu keelekooli lehte.', 'Kirjuta lehte 25–40 sõna. Kirjuta kõigist neljast punktist.', 'jutt', {
        situation: 'Keelekooli lehe teema on „Üks päev minu elus”. Leht ootab sinu lugu reedeks.',
        points: ['mis kell sinu päev algab ja mida sa kõigepealt teed', 'mida sa teed päeval', 'mida sa teed õhtul ja kellega', 'mis kell sa magama lähed'],
        words: [25, 40], opening: 'Üks päev minu elus', closing: 'Kirjutas: …',
      }), { task: 'W05' }),
      'Kirjutamine, 7 min: õpilane kirjutab loo intervjuu märkmete järgi. Õpetaja loeb loo kohe ja märgib kaks kohta: tegusõna vorm ja tegusõna koht pärast ajasõna (Õhtul lähen ma …). Lugu läheb keelekooli lehte või rühma vestlusesse.'),
      half(exitCheck(teach(tag(B.speaking('011_t_exit', 'Väljumine: minu päev.', 'Ütle 30 sekundiga: mida sa teed hommikul ja õhtul?', [
        'Hommikul … ma … Õhtul … ma …',
      ], [20, 40], '', 'g_use'), { task: 'S01', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane räägib üksi 30 sekundit. Kontrolli ainult üht: kas tegusõna on pärast ajasõna teisel kohal ja õiges vormis (Hommikul joon ma …). Võrdle külma ülesandega 011_d_cold: mis on nüüd parem?'))),
      half(teach(selfcheck('011_t_self', ['Saan pagari tekstist aru: mis kell ta mida teeb.', 'Ütlen: ma lähen, ta läheb, nad teevad; Hommikul joon ma …', 'Räägin intervjuus oma päevast ja küsin teise päeva kohta.'], 'Tund 11 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe oma päeva lause tõendiks („Hommikul joon ma kohvi ja lähen tööle.”).')),
      hide(B.text('011_t_sit', 'Olukord: keelekooli leht', 'Keelekooli lehe selle kuu teema on „Üks päev minu elus”. Lehe toimetaja küsib õppijatelt nende päeva kohta. Täna annad talle intervjuu ja kirjutad lehte lühikese loo.'), V6_CUT),
      hide(tag(B.reading('011_t_dmitri', 'Dmitri lugu on segamini.', 'Lehe printer tegi vea. Pane Dmitri loo lõigud õigesse järjekorda.', 'Üks päev minu elus: Dmitri',
        'A. Minu tööpäev algab kell kaks. Pärastlõunal on bussis palju õpilasi. Õhtul sõidavad inimesed töölt koju. Kell kümme lõpeb minu tööpäev.\n\nB. Minu päev on teistsugune. Ma olen bussijuht ja töötan õhtul.\n\nC. Öösel tulen ma koju. Naine magab juba. Ma loen natuke ja lähen magama kell kaksteist.\n\nD. Hommikul ärkan ma kell pool kaheksa. Me joome naisega koos kohvi. Kell üheksa olen ma keelekoolis. Tund lõpeb kell kaksteist.\n\nE. Mulle meeldib minu päev. Hommikul on mul aega eesti keelt õppida!\n\nF. Pärast tundi lähen ma koju ja söön lõunat. Minu naine teeb väga head suppi. Kell pool kaks sõidan ma bussiparki.',
        [['Mis lõik on esimene?', 'B'], ['Mis lõik on teine (hommik)?', 'D'], ['Mis lõik on kolmas (lõuna)?', 'F'], ['Mis lõik on neljas (töö)?', 'A'], ['Mis lõik on viies (öö)?', 'C'], ['Mis lõik on viimane?', 'E'], ['Miks on Dmitril hommikul aega õppida?', 'ta töötab õhtul|sest ta töötab õhtul|töötab õhtul']]), { task: 'R10' }), V5_CUT),
      hide(tag(B.writing('011_t_edit', 'Loe oma lugu veel kord.', 'Paranda oma loos kaks viga. Lisa kaks lauset: hommikust ja õhtust.', [4, 6], ['hommikul', 'õhtul'], 1), { task: 'W10' }), V5_CUT),
      hide(B.rubric('011_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Loos on vähemalt kuus ajasõna: hommikul, kell …, pärast tundi, õhtul.', 'Tegevused on loogilises järjekorras.', 'Tegusõnad on õiges vormis: lähen, tuleb, sööme, teevad.', 'Intervjuus ja salvestuses räägib õpilane oma päevast umbes minuti.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 012 listening: what time?
  'a2-012': {
    title: 'Mis kell?',
    canDo: 'Ma ütlen ja küsin kellaaega (pool kolm, veerand üheksa, kolmveerand kaheksa), saan aru lahtiolekuaegadest (kella kümnest kuueni) ja lepin telefonis aja kokku.',
    teacherPage: P012,
    discover: [
      teach(B.review('012_d_review', [['Mis kell sa tavaliselt ärkad ja mida sa kõigepealt teed?', 'a2-011'], ['Mida sa teed? Kus sa töötad või õpid?', 'a2-003'], 'Mis kell sinu eesti keele tund algab?']), planNote(P012)),
      tag(v6(B.vocab('012_d_vocab', 'Tunni sõnad.', ['kell — часы / время', 'pool — половина', 'veerand — четверть', 'kolmveerand — три четверти', 'algama — начинаться', 'lõppema — заканчиваться', 'kestma — длиться', 'avatud — открыто', 'kinni — закрыто', 'vaba aeg — свободное время (запись)']),
        { review: ['nimi', 'telefon', 'töö'] }), { topic: ['veerand', 'kolmveerand', 'juuksur', 'juuksurisse', 'lõikus', 'salong', 'hambakliinikusse', 'administraator', 'visiit'] }),
      twice(tag(B.listening('012_d_clock', 'Aeg juuksurisse.', 'Klient helistab juuksurisse. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Juuksur: Juuksurisalong Siil, tere!',
        'Klient: Tere! Ma tahan aega juuksurisse. Kas teil on homme vaba aega?',
        'Juuksur: Homme on vaba kell kümme ja kell pool kolm.',
        'Klient: Kell kümme ma ei saa. Mul on tund kella üheksast kaheteistkümneni.',
        'Juuksur: Aga pool kolm? See on pärast lõunat.',
        'Klient: Jah, pool kolm sobib. Kui kaua lõikus kestab?',
        'Juuksur: Umbes kolmveerand tundi.',
        'Klient: Hästi. Mis kell te homme kinni lähete?',
        'Juuksur: Kell kuus. Palun tulge viis minutit varem. Mis teie nimi on?',
        'Klient: Tatjana Ivanova. Aitäh, nägemist!',
      ], ['Homme on vaba aeg kell kümme ja kell [pool kolm|14.30].', 'Kliendi tund on kella üheksast [kaheteistkümneni|12ni].', 'Pool kolm on [pärast] lõunat.', 'Lõikus kestab umbes [kolmveerand] tundi.', 'Salong läheb homme kinni kell [kuus|6|18].', 'Klient peab tulema viis minutit [varem].', 'Kliendi nimi on Tatjana [Ivanova].']), { task: 'L10' })),
      teach(tag(why(B.table('012_d_rule', 'Leia reegel: pool kolm, kella kümnest.', 'Kirjuta kellaaeg sõnadega. Esimesed kolm olid kuulamises.', 'Numbritega, Sõnadega', [
        'Vaba aeg on 14.30. | Vaba aeg on kell [pool kolm].',
        'Tund on 9.00–12.00. | Tund on kella üheksast [kaheteistkümneni].',
        'Lõikus kestab 45 minutit. | Lõikus kestab [kolmveerand] tundi.',
        'Salong on avatud 10.00–18.00. | Salong on avatud kella [kümnest] kuueni.',
        'Buss tuleb 8.15. | Buss tuleb kell [veerand üheksa].',
        'Film algab 19.45. | Film algab kell [kolmveerand kaheksa].',
        'Apteek on lahti 8.00–20.00. | Apteek on lahti kella kaheksast [kaheksani].',
        'Kohtumine on 16.30. | Kohtumine on kell [pool viis].',
        'Pood läheb kinni 21.00. | Pood läheb kinni kell [üheksa].',
      ], 'g_notice'), [
        'pool + järgmine tund: 14.30 = pool kolm.',
        'Mis ajani? → -ni: kaheteistkümneni.',
        '45 minutit = kolmveerand tundi.',
        'Mis ajast? → -st: kella kümnest.',
        'veerand + järgmine tund: 8.15 = veerand üheksa.',
        'kolmveerand + järgmine tund: 19.45 = kolmveerand kaheksa.',
        'kella kaheksast kaheksani = 8–20.',
        '16.30 = pool viis.',
        '21.00 = kell üheksa (õhtul).',
      ]), { task: 'G02', level: 1 }), 'Üks-ühele: esimesed kolm rida olid kuulamises (vajadusel loe rida uuesti ette). Reegli sõnastab õpilane ise: pool, veerand ja kolmveerand + JÄRGMINE tund; mis ajast? = -st, mis ajani? = -ni. Näita telefonis kolm kellaaega ja küsi „Mis kell on?”.'),
      teach(tag(B.speaking('012_d_say', 'Proovi kohe.', 'Õpetaja näitab kellaaega. Ütle see sõnadega. Siis küsi õpetajalt.', [
        'Mis kell on? (7.30, 11.15, 16.45)',
        'Mis kell sinu tööpäev algab ja lõpeb?',
        'Mis kellast mis kellani sa magad?',
        'Kui kaua sinu tee tööle või kooli kestab?',
        'Mis kellast mis kellani on sinu lähedal pood avatud?',
        'Mis kell sa homme vaba oled?',
      ], [35, 60], ['Kell on pool …', 'Kell on veerand / kolmveerand …', 'Kella …st kuni …ni.', 'See kestab … tundi.']), { task: 'S02', level: 3 }),
      'Üks-ühele: õpetaja näitab kolm kellaaega (telefonis või paberil), õpilane ütleb sõnadega; siis küsivad nad teineteiselt. Paranda ainult „järgmist tundi” (14.30 = pool kolm, mitte pool kaks).'),
      hide(B.text('012_d_hook', 'Oskari kodutöö', 'Sofia on pärastlõunal venna juures. Oskar teeb kodus koolitööd. Tal on koolis uus teema: kell. Õpetaja Kristel Saar andis lastele paberkella. Oskar küsib: „Tädi Sofia, kas sa tead, mis kell on?” Sofia naerab. Ta õpib kellaaegu ka ise keelekursusel.'), V5_CUT),
      hide(tag(B.reading('012_d_kindergarten', 'Mia lasteaia päev.', 'Loe lasteaia päevakava ja vasta lühidalt.', 'Lasteaed Päikeseke: päevakava',
        'Lasteaed on avatud esmaspäevast reedeni kella seitsmest kuni kuueni.\n\nKella seitsmest kuni kaheksani tulevad lapsed lasteaeda. Hommikusöök on kell pool üheksa. Pärast hommikusööki on mäng ja õppimine.\n\nKell kümme lähevad lapsed õue. Õues on nad umbes poolteist tundi. Kui sajab vihma, mängivad lapsed saalis.\n\nLõuna on kell veerand kaksteist. Pärast lõunat magavad lapsed kella kolmeni.\n\nKell pool neli on oode. Siis mängivad lapsed toas või õues.\n\nPalun tulge lapsele järele enne kella kuut. Kell kuus läheb lasteaed kinni. Kui te jääte hiljaks, helistage rühma telefonile!',
        [['Mis päevadel on lasteaed avatud?', 'esmaspäevast reedeni'], ['Mis kell on hommikusöök?', 'kell pool üheksa|pool üheksa|8.30'], ['Kui kaua on lapsed õues?', 'umbes poolteist tundi|poolteist tundi'], ['Mis kell on lõuna?', 'kell veerand kaksteist|veerand kaksteist|11.15'], ['Mis kellani lapsed magavad?', 'kella kolmeni|kolmeni|15'], ['Millal peab vanem lapsele järele tulema?', 'enne kella kuut|enne kuut|enne 18']]), { task: 'R08' }), V5_CUT),
      hide(teach(tag(B.speaking('012_d_432', 'Minu päev kellaaegadega.', 'Räägi kuulajale oma päevast kolm korda: 2, siis 1,5 ja lõpuks 1 minut.', ['Mis kell sinu päev algab?', 'Mis kellast mis kellani sa töötad või õpid?', 'Kui kaua sa sõidad tööle või kooli?', 'Mida sa teed pärast kella viit?', 'Mis kell on sinu peres õhtusöök?'], [60, 120], ['Kella …st kuni …ni', 'See kestab …', 'Enne kella … ma …']), { task: 'S08' }),
        'Üks-ühele: õpetaja hoiab aega ja kuulab kolm korda. Laused jäävad samaks, iga kord tuleb jutt kiiremini ja sujuvamalt.'), V5_CUT),
    ],
    practice: [
      hide(tag(B.dictation('012_p_dict', 'Etteütlus. Mis kell?', 'Õpetaja ütleb viis lauset kellaaegadega, iga lauset kaks korda. Kirjuta laused üles.', ['Mis kell praegu on?', 'Kell on pool kolm.', 'Pood on avatud kella üheksast kuueni.', 'Tund kestab poolteist tundi.', 'Kas kell neli sobib?'], 5), { task: 'L08' }), 'v6 (2026-12-08): lehelt maha — tunni eelarve (reeglikast tuli Harjutasse); mooduli etteütlus on tunnis 14'),
      hide(B.clock('012_d_clock_hw', 'Mis kell on?', 'Kirjuta, mis kell on. Kasuta: Kell on …', [
        { time: '07:30', extra: 'pool kaheksa' }, { time: '09:15', extra: 'veerand kümme' }, { time: '11:45', extra: 'kolmveerand kaksteist' },
        { time: '13:00', extra: 'üks' }, { time: '16:30', extra: 'pool viis' }, { time: '18:45', extra: 'kolmveerand seitse' },
      ], 'g_notice'), V6_CUT),
      teach(tag(B.gaps('012_p_time', 'Mis kell?', 'Loe olukorda. Kirjuta kellaaeg sõnadega.', [
        'Sõber küsib sinult kella. Telefon näitab 14.30. Kell on [pool kolm].',
        'Sa ootad bussi. Buss tuleb 8.15, kell [veerand üheksa].',
        'Sinu film algab 19.45, kell [kolmveerand kaheksa].',
        'Sinu pood on avatud 10–18: kella [kümnest] kuni [kuueni].',
        'Arst ütleb sulle: tule enne 18.00, enne kella [kuut].',
        'Sa saad tulla pärast 15.00, pärast kella [kolme].',
        'Kolleeg küsib, mis kell on koosolek. Kell 16.30, [pool viis].',
        'Sinu kord: sinu tööpäev. Ma töötan või õpin kella … kuni [kaheni|kolmeni|neljani|viieni|kuueni|seitsmeni|kaheksani|üheksani|kümneni|üheteistkümneni|kaheteistkümneni]. (sina ise)',
      ], '', 'full'), { task: 'G05' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab kellaaja sõnadega ja loeb terve lause valjusti. Võti: pool kolm, veerand üheksa, kolmveerand kaheksa, kümnest – kuueni, kuut, kolme, pool viis. Paranda ainult „järgmist tundi” (14.30 = pool kolm) ja -st / -ni. „Sinu kord”: õpilane ütleb ka, mis kellast ta alustab.'),
      half(teach(B.notice('012_d_notice', 'Märka: mis kell?', [
        'Kell on **pool kolm** (14.30) · **veerand üheksa** (8.15) · **kolmveerand kaheksa** (19.45)',
        'pool, veerand, kolmveerand + järgmine tund: 14.30 = pool kolm, mitte „pool kaks”.',
        'Mis ajast? Mis ajani? — kella **kümnest** kuni **kuueni** (10–18)',
        'enne kella **kuut** · pärast kella **kolme**',
        'Vene keeles „с десяти до шести” — eesti keeles kella kümnest kuueni (-st ja -ni, mitte „kella kümme kuni kuus”).',
      ], 'half'), 'Märka, 3 min, pärast olukordi (kast on hääldusnurga kõrval): õpilane kontrollib kasti järgi oma vastuseid ja ütleb igast reast ühe oma näite (Mu tund algab kell pool seitse). Kellaajad avastas ta juba Avasta tabelis.')),
      half(teach(tag(v6(B.choice('012_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula õpetajat: kuus või kus? Vali ja korda.', [
        ['Sõna 1', 'kuus', 'kus'],
        ['Sõna 2', 'saada', 'sada'],
        ['Sõna 3', 'tuli', 'tuuli'],
        ['Sõna 4', 'kooli', 'koli'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'L01', fluency: true }),
      'Hääldusnurk, 3 min, välted: ütle igast reast võtmes oleva sõna (kuus, saada, tuli, kooli); õpilane valib ja kordab. Pikkus muudab tähendust: „Kell on kuus.” (pikk uu) — „Kus sa oled?” (lühike u). Siis varjutamine: „Kell on pool kuus.” — õpilane loeb sinuga koos kaks korda.')),
      hide(teach(why(B.transformation('012_p_words', 'Kirjuta sõnadega.', 'Kirjuta kellaaeg sõnadega. Kirjuta terve lause.', [
        ['Pood on avatud 9–18.', 'Pood on avatud kella …', 'Pood on avatud kella üheksast kuueni.|Pood on avatud kella üheksast kuni kuueni.'],
        ['Tund algab 10.30.', 'Tund algab kell …', 'Tund algab kell pool üksteist.'],
        ['Buss tuleb 8.15.', 'Buss tuleb kell …', 'Buss tuleb kell veerand üheksa.'],
        ['Film algab 19.45.', 'Film algab kell …', 'Film algab kell kolmveerand kaheksa.'],
        ['Koosolek kestab 90 minutit.', 'Koosolek kestab …', 'Koosolek kestab poolteist tundi.'],
        ['Kohtumine on 16.30.', 'Kohtumine on kell …', 'Kohtumine on kell pool viis.'],
      ]), [
        'kella üheksast (-st) kuueni (-ni).',
        '10.30 = pool üksteist.',
        '8.15 = veerand üheksa.',
        '19.45 = kolmveerand kaheksa.',
        '90 minutit = poolteist tundi.',
        '16.30 = pool viis.',
      ]), 'Üks-ühele: õpilane kirjutab laused ja loeb need ette; õpetaja küsib iga lause järel „Kui kaua?” või „Mis ajani?” ja õpilane vastab ühe väljendiga.'), V6_CUT),
      teach(tag(B.rolecards('012_p_club', 'Meie tänav: helista ja küsi aega.', 'Vaata pilti. A helistab ja tahab aega. B on töötaja.',
        'Sa saad tulla ainult pärast kella viit õhtul või laupäeval. Vali pildilt koht. Helista: küsi, mis kell see on avatud, ja lepi aeg kokku.',
        'Sa oled selle koha töötaja. Vaata pildilt lahtiolekuaegu. Esimene aeg, mida helistaja tahab, on täis: ütle, et see ei sobi, ja paku teist aega.',
        ['Mis kellast mis kellani te avatud olete?', 'Kas kell … sobib?', 'Kahjuks ma ei saa, sest …'], ['Me oleme avatud kella …st …ni.', 'Kell … on vaba.', 'Mis teie nimi on?']), { task: 'S04' }),
      'Üks-ühele: õpetaja on töötaja ja ütleb esimese aja kohta „see on täis”; õpilane küsib uut aega ja kordab kokkulepitud aega sõnadega. Siis vahetage. Pildi neli silti on tõelised lahtiolekuajad: helistaja peab neid ise lugema.'),
      hide(B.manymatch('012_p_signs', 'Sildid ja teated.', 'Mida silt ütleb? Ühenda silt ja selle tähendus.', [
        'E–R 9.00–18.00', 'L 10.00–15.00', 'P suletud', 'Lõuna 13.00–13.30', 'Avatud 24 h', 'Vastuvõtt T, N 8–12', 'Tulen tagasi 15 min pärast', 'Buss väljub 7.45',
      ], ['esmaspäevast reedeni kella üheksast kuueni', 'laupäeval kella kümnest kolmeni', 'pühapäeval on kinni', 'lõuna on kella ühest poole kaheni', 'avatud kogu päeva ja öö', 'teisipäeval ja neljapäeval kella kaheksast kaheteistkümneni', 'veerand tunni pärast olen jälle siin', 'buss sõidab kell kolmveerand kaheksa'], 'full', 'g_vocab'), V5_DRILL),
      hide(tag(B.examListen('012_p_calls', 'Kolm sõnumit.', 'Sofia otsib tööd ja kuulab telefonis sõnumeid. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Kaia: Tere, Sofia! Siin Kaia, pood „Kodukaup”. Teie töövestlus on kolmapäeval kell pool üksteist.',
        'Kaia: Palun tulge kümme minutit varem. Pood on bussijaama kõrval.',
        'Kalle: Tere päevast! Siin Kalle, hotell „Meretuul”. Me otsime administraatorit.',
        'Kalle: Kas te saate tulla reedel kell kaks? Vestlus kestab umbes tund aega.',
        'Ene: Tere, Sofia! Siin Ene keelekoolist.',
        'Ene: Homme on tund kella kümnest kuni üheni, mitte kella üheksast.',
      ], [
        ['Mis päeval on töövestlus poes?', 'kolmapäeval', 'teisipäeval', 'reedel'],
        ['Mis kell algab vestlus poes?', 'pool üksteist', 'pool kaksteist', 'kell üksteist'],
        ['Millal peab Sofia poodi tulema?', 'kümme minutit varem', 'kümme minutit hiljem', 'pool tundi varem'],
        ['Keda hotell otsib?', 'administraatorit', 'kokka', 'koristajat'],
        ['Kui kaua kestab vestlus hotellis?', 'umbes tund', 'pool tundi', 'kaks tundi'],
        ['Kus on pood „Kodukaup”?', 'bussijaama kõrval', 'turu kõrval', 'kooli kõrval'],
        ['Kes helistab hotellist?', 'Kalle', 'Kaia', 'Ene'],
        ['Mis kell algab homme Sofia tund?', 'kell kümme', 'kell üheksa', 'kell üks'],
      ], 'g_read'), { task: 'L01' }), V5_CUT),
      hide(B.adsmatch('012_p_ads', 'Kolm töökuulutust.', 'Loe kuulutusi. Kirjuta iga inimese juurde sobiva kuulutuse täht.', [
        ['Kohvik „Mustamäe Mokka”', 'Otsime abilist. Hommikune vahetus on kella kaheksast kaheni, õhtune kella kahest kaheksani. Töö on neli päeva nädalas. Sinu eesti keel ei pea olema väga hea.'],
        ['Pood „Kodukaup”', 'Otsime müüjat. Tööaeg on esmaspäevast reedeni kella kümnest kuueni. Laupäeval ja pühapäeval on pood kinni. Lõuna kestab terve tunni.'],
        ['Hotell „Meretuul”', 'Otsime administraatorit. Töö on öösel, kella kümnest õhtul kuni kaheksani hommikul. Kaks ööd tööd, siis kaks päeva vaba. Vaja on eesti ja inglise keelt.'],
      ], [
        ['Kati tahab töötada ainult öösel.', 'C'], ['Grete õpib hommikul ja saab töötada alles pärast kella kahte.', 'A'], ['Dmitri ei taha laupäeval ja pühapäeval töötada.', 'B'],
        ['Lucía tahab töötada ainult neli päeva nädalas.', 'A'], ['Liis tahab pikka lõunapausi.', 'B'], ['Taras tahab kaks päeva tööd ja siis kaks päeva vaba.', 'C'],
        ['Ivan räägib hästi inglise keelt ja tahab seda tööl kasutada.', 'C'], ['Aino tahab töötada ainult hommikul, enne kella kahte.', 'A'],
      ]), V5_CUT),
      hide(B.formtext('012_p_gaps', 'Sofia teisipäev.', 'Pane sulgudes sõna õigesse vormi: kellast, kellani, pärast tööd.', 'Minu teisipäev', [
        'Teisipäeval on mul kursus kella üheksast kuni [kaheteistkümneni] (kaksteist). Pärast [kursust] (kursus) söön ma lõunat.',
        '',
        'Kell üks on töövestlus. See [kestab] (kestma) umbes tund aega. Siis on mul vaba aeg kella [kahest] (kaks) kuni neljani.',
        '',
        'Mia lasteaed läheb kinni kell kuus. Ma pean olema seal enne kella [kuut] (kuus). Oskari trenn [lõpeb] (lõppema) samuti kell kuus.',
        '',
        'Pärast [trenni] (trenn) läheme kõik koju. Õhtusöök on kell seitse ja lapsed lähevad magama pärast kella [üheksat] (üheksa).',
      ]), V5_DRILL),
      hide(B.dialogue('012_p_dialog', 'Aeg juuksuris.', 'Sofia helistab juuksurisse. Kirjuta lünka sobiv sõna.', 'Juuksur', 'Sofia', [
        ['A', 'Juuksurisalong „Siil”, tere!'],
        ['B', 'Tere! Mis [kell] teil teisipäeval vaba aeg on?'],
        ['A', 'Teisipäeval on vaba aeg kell kümme. Kas see [sobib]?'],
        ['B', 'Kahjuks ei sobi. Mul on kursus kella üheksast [kuni] kaheteistkümneni.'],
        ['A', 'Aga [pärast] lõunat? Kell pool kolm on vaba.'],
        ['B', 'Jah, pool kolm sobib hästi. Kui kaua lõikus [kestab]?'],
        ['A', 'Umbes tund aega. Palun tulge viis minutit [varem].'],
        ['B', 'Hästi. Kas te olete avatud ka laupäeval?'],
        ['A', 'Jah, laupäeval [kella] kümnest kuni kolmeni.'],
        ['B', 'Aitäh! Näeme teisipäeval!'],
      ], 'g_read'), V5_CUT),
      hide(tag(B.speaking('012_p_say', 'Seleta uuele naabrile.', 'Uus naaber ei tea, mis kell kohad lähedal avatud on. Seleta talle.', ['Mis kellast mis kellani on lähedal pood avatud?', 'Millal on perearst või apteek avatud?', 'Mis kell buss või rong kesklinna väljub?', 'Kus saab süüa pärast kella üheksat õhtul?', 'Mis kell on majas vaikus?'], [60, 120], ['Pood on avatud kella …st kuni …ni.', 'Buss väljub kell …', 'Pärast kella … on …']), { task: 'S13' }), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.phoneCards('012_t_call', 'Helista kliinikusse.', 'A helistab, B on administraator. Siis vahetage kaardid.', 'Sul valutab hammas. Sa helistad hambakliinikusse „Valge Hammas”.',
        ['Helistaja', ['Tervita ja ütle oma nimi.', 'Ütle, miks sa helistad.', 'Ütle, millal sa ei saa: kella üheksast kolmeni oled tööl.', 'Küsi, kui kaua visiit kestab.', 'Korda aega ja täna.']],
        ['Administraator', ['Küsi nime ja telefoninumbrit.', 'Paku aega: homme kell pool üksteist.', 'Teine vaba aeg: neljapäeval kell veerand viis.', 'Visiit kestab pool tundi. Palu tulla kümme minutit varem.']], [60, 120]), {
        taskType: 'phone',
        support: ['Tere, minu nimi on … Mul valutab hammas.', 'Kahjuks ma ei saa, sest … Kas … sobib?', 'Kas te saate korrata? Kell …?'],
        stretch: 'Küsi ka, kas sa pead midagi kaasa võtma.',
      }), { task: 'S04', main: true, level: 4 }),
      'Põhiülesanne, 10 min. Olukord: sul valutab hammas ja sa saad tulla ainult kindlatel aegadel. Üks-ühele: õpetaja on administraator. Varjatud info: neljapäeval kell veerand viis on tegelikult juba võetud — kui õpilane selle valib, ütleb administraator „Vabandust, see aeg läks just ära” ja pakub reedel kell kolmveerand kaheksa hommikul; õpilane peab ütlema, kas see sobib, ja aja kokku leppima. Takistus: administraator ütleb aja kiiresti — õpilane palub korrata ja kordab aega numbritega (16.15), et olla kindel. Siis vahetage kaardid: õpilane on administraator. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: küsi, mida kaasa võtta.'),
      teach(tag(B.writing('012_t_write', 'Sõnum sõbrale.', 'Kirjuta sõbrale 3–5 lauset: mis kell sa oled arsti juures?', [3, 5], ['kell', 'pool', 'kuni'], 1), { task: 'W02' }),
      'Kirjutamine, 5 min. Olukord: sa ei saa homme sõbraga kohtuda, sest sul on aeg hambaarsti juures. Õpilane kirjutab, mis kell ja kui kaua ta on arsti juures ja mis kell ta saab kohtuda. Üks-ühele: õpetaja on sõber ja vastab ühe küsimusega („Kas kell kuus sobib?”); õpilane lisab sõnumisse ühe lause.'),
      homeTask(teach(v6(tag(B.speaking('012_t_media', 'Kodus: minu eesti keele võrgustik.', 'Leia eesti veebist ühe koha lahtiolekuajad. Ütle need sõnadega. Harjuta → moodul 3.', [
        'Mis koht see on? (raamatukogu, ujula, pood, apteek)',
        'Mis kellast mis kellani see on avatud?',
        'Millal sina sinna lähed?',
      ], [30, 60]), { task: 'S15', level: 3, fluency: true }), { mediaLog: true }),
      'Kodutöö ja meediapäevik („Minu eesti keele võrgustik”): õpilane leiab päris eestikeelselt lehelt (raamatukogu, ujula, pood, perearst) lahtiolekuajad, teeb pildi ja salvestab 30–60 s: kella …st …ni, millal ta ise sinna läheb. Järgmise tunni alguses näitab ta pilti. Harjuta → moodul 3: kellaaeg ja kella …st …ni olukordades (10 min).')),
      half(exitCheck(teach(tag(B.speaking('012_t_exit', 'Väljumine: mis kell?', 'Ütle 30 sekundiga: millal sa saad arsti juurde tulla?', [
        'Ma saan tulla … kell … Kella …st …ni ma …',
      ], [20, 40], '', 'g_use'), { task: 'S04', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane räägib üksi 30 sekundit nagu telefonis. Kontrolli ainult üht: kas kellaaeg on sõnadega õige (pool kolm = 14.30) ja kella …st …ni.'))),
      half(teach(selfcheck('012_t_self', ['Saan kõnest aru: vaba aeg, kestus, lahtiolekuaeg.', 'Ütlen kellaaega: pool kolm, veerand üheksa, kella kümnest kuueni.', 'Helistan ja lepin telefonis aja kokku.'], 'Tund 12 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe lause tõendiks („Mul on aeg neljapäeval kell veerand viis.”).')),
      hide(B.text('012_t_sit', 'Olukord: aeg hambaarsti juurde', 'Sul valutab hammas. Sa töötad või õpid ja saad tulla ainult kindlatel aegadel. Täna helistad hambakliinikusse ja lepid aja kokku. Pärast kirjutad sõbrale, mis kell sa oled arsti juures.'), V6_CUT),
      hide(teach(tag(B.speaking('012_t_say', 'Kodus: minu kellaajad.', 'Räägi oma päevast kellaaegadega ja salvesta kaks korda: teine kord ilma märkmeteta.', [
        'Mis kell sinu päev algab?',
        'Mis kellast mis kellani sa töötad või õpid?',
        'Mis kellast mis kellani on sinu lähedal pood või raamatukogu avatud?',
      ], [35, 60], ['Kella …st kuni …ni …', 'Kell pool …', 'See kestab …']), { task: 'S15', level: 3, fluency: true }),
      'Kodune monoloog. Tunnis kuulab õpetaja salvestuse ja küsib kaks küsimust („Kui kaua see kestab?”, „Mis kell pood kinni läheb?”).'), V6_CUT),
      hide(tag(B.listening('012_t_kadri', 'Kadri sõnum.', 'Kadri jättis Sofiale sõnumi. Kuula kaks korda ja kirjuta Sofia märkmed.', [
        'Kadri: Tere, Sofia! Siin Kadri. Mul on suur palve.',
        'Kadri: Teisipäeval on Jaan Tartus ja mina töötan kella kaheksani.',
        'Kadri: Kas sa saad Mia lasteaiast ära tuua? Lasteaed läheb kinni kell kuus.',
        'Kadri: Oskaril on trenn kella viiest kuni kuueni. Staadion on kooli kõrval.',
        'Kadri: Oskar võib ka ise koju tulla, aga ainult koos sõbra Rasmusega.',
        'Kadri: Külmikus on supp. Lapsed söövad kell seitse.',
        'Kadri: Mia läheb magama kell pool üheksa, Oskar kell üheksa.',
        'Kadri: Mina olen kodus umbes kell pool üheksa. Helista mulle pärast lõunat!',
      ], ['Kadri on tööl kuni kella [kaheksani|8ni|20ni].', 'Mia: lasteaiast enne kella [kuut|6|18].', 'Oskar: trenn kella viiest kuni [kuueni].', 'Staadion: [kooli] kõrval.', 'Oskar tuleb koju ainult koos [Rasmusega].', 'Õhtusöök: [supp] külmikus.', 'Lapsed söövad kell [seitse|7|19].', 'Helistan Kadrile pärast [lõunat].']), { task: 'L07' }), V5_CUT),
      hide(B.insertion('012_t_raivo', 'Treeneri kiri.', 'Loe treener Raivo kirja. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Head lapsevanemad!', [
        'Head lapsevanemad! Teisipäeval on trenn tavalisel ajal, kella viiest kuni kuueni. [[Palun tulge staadionile kümme minutit varem.]] Staadion on kooli kõrval.',
        '',
        'Kell pool kuus tuleb staadionile fotograaf. Ta teeb meeskonnast pildi. [[Palun pange lastele selga sinine särk.]] Võtke kaasa ka vesi.',
        '',
        'Pärast trenni on lastevanemate koosolek. [[See algab kell kuus ja kestab pool tundi.]] Koosolek on kooli saalis. Me räägime laupäeva turniirist.',
        '',
        'Turniir algab laupäeval kell kümme. [[See lõpeb umbes kell kaks.]] Lapsed söövad lõunat koolis. Vanemad võivad tulla mängu vaatama, kohvi ja kooki saab kooli sööklast.',
        '',
        '[[Kui te ei saa koosolekule tulla, kirjutage mulle.]] Kirjutage enne esmaspäeva õhtut. Aitäh! Treener Raivo',
      ], ['Trenn on ka pühapäeval kell üheksa.']), V5_CUT),
      hide(B.rubric('012_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Telefonis ütleb õpilane, miks aeg ei sobi, ja lepib uue aja kokku.', 'Plaan töötab: Sofia ei ole samal ajal kahes kohas.', 'Kellaajad on õiges vormis: kell pool kuus, kella viiest kuni kuueni, enne kella kuut.', 'Kadrile on sina-vorm, Raivole ja Kallele teie-vorm.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 013 reading: how often?
  'a2-013': {
    title: 'Kui tihti?',
    canDo: 'Ma räägin ja kirjutan, kui tihti ma midagi teen (alati, tavaliselt, tihti, mõnikord, harva, mitte kunagi, kaks korda nädalas), ja vastan korterikuulutusele; kursusekaaslane vastab mulle.',
    teacherPage: P013,
    discover: [
      teach(B.review('013_d_review', [['Ütle sõnadega: 14.30, 8.15, 17.45.', 'a2-012'], ['Kust sa pärit oled ja mis keeli sa räägid?', 'a2-002'], 'Mida sa teed iga päev?']), planNote(P013)),
      tag(v6(B.vocab('013_d_vocab', 'Tunni sõnad.', ['alati — всегда', 'tavaliselt — обычно', 'tihti — часто', 'mõnikord — иногда', 'harva — редко', 'mitte kunagi — никогда', 'iga päev — каждый день', 'kord nädalas — раз в неделю', 'harjumus — привычка', 'koristama — убирать']),
        { review: ['üliõpilane', 'naaber', 'rahulik'] }), { topic: ['harjumus', 'harjumustest', 'harjumuste', 'korterikaaslast', 'korterikaaslane', 'korterikaaslaseks', 'ülikoolis', 'suitseta', 'suitsetab', 'suitsetad', 'jooksmas', 'ujumas'] }),
      teach(tag(B.reading('013_p_read', 'Otsin korterikaaslast!', 'Loe Kerttu kuulutust. Vasta 1–3 sõnaga.', 'Otsin korterikaaslast!',
        'Tere! Minu nimi on Kerttu, ma olen 24 ja olen üliõpilane. Ma otsin korterikaaslast. Korter on Tartus, Annelinnas, ja seal on kaks tuba. Naabrid on vaiksed ja toredad.\n\nKirjutan natuke oma harjumustest. Ma ärkan alati vara, kell kuus, ja käin hommikul jooksmas. Tavaliselt olen ma päeval ülikoolis. Õhtul teen ma tihti süüa, aga koristan ma harva — ausalt!\n\nMa olen rahulik inimene. Mõnikord tulevad mulle sõbrad külla, umbes kord nädalas. Ma ei suitseta mitte kunagi. Kaks korda nädalas, teisipäeval ja neljapäeval, käin ma ujumas.\n\nKui see sulle sobib, kirjuta mulle ja räägi oma harjumustest! Kerttu',
        [['Kui tihti Kerttu vara ärkab?', 'alati'], ['Mida ta hommikul teeb?', 'käib jooksmas|jookseb|jooksmas'], ['Kui tihti ta õhtul süüa teeb?', 'tihti'], ['Kui tihti ta koristab?', 'harva'], ['Kui tihti tulevad sõbrad külla?', 'kord nädalas|mõnikord|umbes kord nädalas'], ['Mis päevadel ta ujumas käib?', 'teisipäeval ja neljapäeval|teisipäeviti ja neljapäeviti']]), { task: 'R12' }),
      'Üks-ühele: enne lugemist küsib õpetaja: „Mis on hea korterikaaslane?” Õpilane ütleb kaks asja. Pärast lugemist vastab ta küsimustele ja ütleb, kas Kerttu sobib talle ja miks (sest …). Siis mõtteküsimused suuliselt (endine Harjuta õige / vale, G26): „Kas Kerttu koristab tihti? Kas sõbrad tulevad iga päev?” — õpilane parandab: „Ei, ta koristab harva.”'),
      hide(teach(tag(why(B.table('013_d_rule', 'Leia reegel: kus on tegusõna?', 'Kirjuta puuduv tegusõna. Kõik laused peale viimase on Kerttu kuulutuses. Vaata: mitmes sõna on tegusõna?', 'Lause algus, Tegusõna, Lause lõpp', [
        'Ma | [ärkan] | alati vara.',
        'Tavaliselt | [olen] | ma päeval ülikoolis.',
        'Õhtul | [teen] | ma tihti süüa.',
        'Mõnikord | [tulevad] | mulle sõbrad külla.',
        'Ma | ei [suitseta] | mitte kunagi.',
        'Kaks korda nädalas | [käin] | ma ujumas.',
        'Ma | [käin] | hommikul jooksmas.',
        'Kord nädalas | [käin] | ma saunas.',
      ], 'g_notice'), [
        'Ma + tegusõna + alati.',
        'Ajasõna alguses → tegusõna teisel kohal: Tavaliselt olen ma …',
        'Õhtul teen ma …',
        'Mõnikord tulevad sõbrad …',
        'mitte kunagi → eitus: ei suitseta.',
        'Kaks korda nädalas käin ma …',
        'käima + -mas: käin jooksmas, käin ujumas.',
        'kord nädalas = üks kord; kaks korda (osastav).',
      ]), { task: 'G01', level: 1 }), 'Üks-ühele: õpilane leiab laused tekstist ja täidab tabeli. Reegli sõnastab õpilane ise: kui lause alguses on ajasõna (tavaliselt, õhtul, kaks korda nädalas), on tegusõna teisel kohal; „mitte kunagi” tahab eitust (ei suitseta). Ära ütle reeglit enne, kui õpilane on proovinud.'), V6_CUT),
      B.notice('013_d_notice', 'Märka: kui tihti?', [
        'alati — tavaliselt — tihti — mõnikord — harva — mitte kunagi',
        'üks **kord** nädalas · kaks **korda** nädalas · viis **korda** päevas',
        'käima + -mas: ma käin **ujumas**, ta käib **jooksmas**',
        'mitte kunagi + eitus: ma **ei** suitseta mitte kunagi',
        'Ajasõna alguses on tegusõna teisel kohal: Tavaliselt **käin** ma … Laupäeviti **koristan** ma …',
        'Vene keeles „хожу плавать” — eesti keeles käin ujumas (-mas, mitte „käin ujuma”).',
      ], 'half'),
      half(teach(tag(B.speaking('013_d_say', 'Proovi kohe.', 'Küsi õpetajalt neli küsimust: „Kui tihti …?” Siis vastupidi.', [
        'Kui tihti sa sporti teed?',
        'Kui tihti sa koristad?',
        'Kas sa käid ujumas või saunas? Kui tihti?',
        'Mida sa ei tee mitte kunagi?',
      ], [35, 60], ['Ma käin … kord nädalas.', 'Ja sina?']), { task: 'S02', level: 3 }),
      'Üks-ühele: õpilane küsib, õpetaja vastab ausalt ja lühidalt; siis vastupidi. Paranda ainult sõnajärge (Tavaliselt teen ma …) ja eitust (ei … mitte kunagi).')),
      hide(B.text('013_d_hook', 'Korteri harjumused', 'Sofia elab Malle ja Gretega juba kaks nädalat. Ta näeb, et igaühel on oma harjumused. Malle on rahulik ja jalutab alati hommikul. Grete joob palju kohvi ja magab vähe. Õhtul küsib Grete köögis: „Sofia, kas sa tead, mis on sinu halb harjumus?”'), V5_CUT),
      hide(B.profiles('013_d_cards', 'Kolm inimest, kolm harjumust.', 'Loe Malle, Grete ja Jaani kaarte. Täida laused kaartide järgi.', [
        ['Malle Pärn, 66', ['pensionär, elab Mustamäel', 'ärkab iga päev kell kuus', 'jalutab alati hommikul pargis', 'käib kaks korda nädalas raamatukogus tööl', 'ei joo kunagi kohvi, ainult teed'], ['Malle ärkab [iga] päev kell kuus.', 'Ta jalutab [alati] hommikul pargis.', 'Ta käib raamatukogus tööl kaks [korda] nädalas.', 'Malle ei joo [kunagi] kohvi.']],
        ['Grete Kuusik, 22', ['üliõpilane', 'joob kohvi viis korda päevas', 'magab tavaliselt ainult kuus tundi', 'käib sageli õhtul sõpradega väljas', 'sööb harva hommikusööki'], ['Grete joob kohvi viis [korda] päevas.', 'Ta magab [tavaliselt] kuus tundi.', 'Ta käib [sageli] õhtul väljas.', 'Grete sööb [harva] hommikusööki.']],
        ['Jaan Mets, 34', ['kokk, Sofia vend', 'mängib korvpalli kord nädalas', 'jalutab Mukiga iga päev', 'loeb mõnikord õhtul lastele raamatut', 'ei suitseta mitte kunagi'], ['Jaan mängib korvpalli [kord] nädalas.', 'Ta jalutab koeraga iga [päev].', 'Ta loeb [mõnikord] lastele raamatut.', 'Jaan ei suitseta [mitte] kunagi.']],
      ], '3', 'g_vocab'), V5_CUT),
      hide(B.examListen('013_d_survey', 'Raadio küsib: kui tihti?', 'Raadio „Mustamäe hääl” küsib inimestelt tänaval. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ülle: Tere! Siin raadio „Mustamäe hääl”. Kui tihti te sporti teete?',
        'Margus: Ma käin jõusaalis kolm korda nädalas. Tavaliselt hommikul, enne tööd.',
        'Ülle: Ja teie?',
        'Kerttu: Mina jalutan iga päev koeraga. Aga trennis käin ma harva.',
        'Ülle: Ja sina, noormees?',
        'Joosep: Ausalt? Ma ei tee sporti mitte kunagi. Ma mängin arvutimänge.',
        'Ülle: Tere, Aino! Kas teie teete sporti?',
        'Aino: Muidugi! Ma ujun kaks korda nädalas, esmaspäeval ja neljapäeval.',
        'Aino: Laupäeviti käin ma ka saunas. Mu naaber tuleb alati kaasa.',
        'Ülle: Aitäh! Mustamäel elavad aktiivsed inimesed!',
      ], [
        ['Kui tihti käib Margus jõusaalis?', 'kolm korda nädalas', 'kaks korda nädalas', 'iga päev'],
        ['Millal Margus tavaliselt trenni teeb?', 'hommikul enne tööd', 'õhtul pärast tööd', 'lõuna ajal'],
        ['Mida Kerttu iga päev teeb?', 'jalutab koeraga', 'käib trennis', 'ujub'],
        ['Kui tihti käib Kerttu trennis?', 'harva', 'sageli', 'iga päev'],
        ['Mida Joosep spordi asemel teeb?', 'mängib arvutimänge', 'jalutab', 'käib saunas'],
        ['Mis päevadel Aino ujub?', 'esmaspäeval ja neljapäeval', 'teisipäeval ja reedel', 'laupäeval ja pühapäeval'],
        ['Kuhu Aino laupäeviti läheb?', 'sauna', 'ujulasse', 'jõusaali'],
        ['Kellega Aino saunas käib?', 'naabriga', 'tütrega', 'üksi'],
      ], 'g_read'), V5_CUT),
      hide(tag(B.diagram('013_d_scale', 'flow', { title: 'Sageduse skaala.', instruction: 'Pane sõnad skaalale: alati, harva, mitte kunagi, mõnikord, sageli, tavaliselt.', nodes: '100 % — [alati]\n80 % — [tavaliselt|sageli]\n60 % — [sageli|tavaliselt]\n30 % — [mõnikord]\n10 % — [harva]\n0 % — ei … [mitte kunagi|kunagi]' }, 'full', 'g_vocab'), { task: 'G04' }), V5_DRILL),
      hide(B.examWriting('013_d_form', 'Küsimustik: minu harjumused.', 'Vasta küsimustikule täislausetega. Kasuta sagedussõnu.', 'kusimustik', {
        situation: 'Keelekooli leht teeb küsitluse „Kuidas me elame?”.',
        questions: ['Mis kell sa tavaliselt ärkad?', 'Kui tihti sa sööd hommikusööki?', 'Mitu tassi kohvi või teed sa päevas jood?', 'Kui tihti sa sporti teed?', 'Kas sa käid ujumas või saunas? Kui tihti?', 'Mitu tundi sa öösel magad?', 'Kui tihti sa helistad oma perele?', 'Mida sa ei tee mitte kunagi?', 'Mis on sinu halb harjumus? Miks?', 'Mis on sinu hea harjumus? Miks?'],
      }), V5_CUT),
    ],
    practice: [
      hide(tag(B.wordforms('013_p_mas', 'Käin … -mas.', 'Kirjuta lünka tegusõna nagu näites: käin ujumas.', [
        ['ujuma', 'Ma käin …', 'ujumas'], ['jooksma', 'Kerttu käib …', 'jooksmas'], ['tantsima', 'Me käime reedel …', 'tantsimas'], ['sööma', 'Nad käivad väljas …', 'söömas'],
        ['jalutama', 'Ma käin koeraga …', 'jalutamas'], ['suusatama', 'Talvel käime …', 'suusatamas'], ['laulma', 'Ema käib kooris …', 'laulmas'], ['kalastama', 'Isa käib järvel …', 'kalastamas'],
      ]), { task: 'G08' }), V6_CUT),
      hide(tag(B.truefalse('013_p_tf', 'Kerttu: õige või vale?', 'Mõtle Kerttu kuulutusele. Kas lause on õige või vale?', [
        ['Kerttu ärkab alati vara.', true], ['Kerttu koristab tihti.', false], ['Sõbrad tulevad Kerttule külla iga päev.', false],
        ['Kerttu ei suitseta.', true], ['Kerttu käib ujumas kaks korda nädalas.', true], ['Kerttu teeb õhtul harva süüa.', false],
      ], 'half'), { task: 'R06' }), V6_TEXTQ),
      hide(teach(why(B.transformation('013_d_order', 'Lisa sõna lausesse.', 'Kirjuta lause uuesti. Lisa sulgudes olev sõna.', [
        ['Ma ärkan kell kuus. (alati)', 'Ma …', 'Ma ärkan alati kell kuus.'],
        ['Ta sööb hommikusööki. (harva)', 'Ta …', 'Ta sööb harva hommikusööki.|Ta sööb hommikusööki harva.'],
        ['Ma joon õhtul teed. (tavaliselt)', 'Tavaliselt …', 'Tavaliselt joon ma õhtul teed.|Tavaliselt ma joon õhtul teed.'],
        ['Isa suitsetab. (mitte kunagi)', 'Isa ei …', 'Isa ei suitseta mitte kunagi.|Isa ei suitseta kunagi.'],
        ['Me käime kinos. (mõnikord)', 'Mõnikord …', 'Mõnikord käime me kinos.|Mõnikord me käime kinos.'],
        ['Ma helistan emale. (iga pühapäev)', 'Ma …', 'Ma helistan emale iga pühapäev.|Ma helistan iga pühapäev emale.|Ma helistan emale igal pühapäeval.'],
      ]), [
        'alati tuleb tegusõna järele.',
        'harva tegusõna järel või lause lõpus.',
        'Tavaliselt + joon + ma.',
        'ei suitseta mitte kunagi.',
        'Mõnikord + käime + me.',
        'iga pühapäev (või igal pühapäeval).',
      ]), 'Üks-ühele: õpilane kirjutab laused; siis ütleb õpetaja sulgudes oleva sõna ja õpilane ütleb lause enda kohta (Mõnikord käin ma …).'), V6_CUT),
      teach(tag(B.gaps('013_p_often', 'Kui tihti?', 'Loe olukorda. Mis sõna puudub? Kirjuta see.', [
        'Arst küsib sinu spordi kohta. Ma käin [ujumas] kaks korda nädalas. (ujuma)',
        'Sinu naaber jookseb igal hommikul pargis. Ta käib [jooksmas]. (jooksma)',
        'Kolleeg küsib: „Kui tihti sa trennis käid?” Kaks [korda] nädalas.',
        'Sinu ema helistab ainult pühapäeval. Ta helistab üks [kord] nädalas.',
        'Sõber pakub sulle sigaretti. Sa ütled: Ma [ei] suitseta mitte kunagi.',
        'Laupäeval on sul vaba päev. Laupäeviti [käin] ma saunas. (käima)',
        'Korterikaaslane küsib, kes koristab. Tavaliselt [koristan] ma reedel. (koristama)',
        'Sinu kord: sinu nädal. Ma käin [ujumas|jooksmas|tantsimas|jalutamas|laulmas|söömas|trennis|saunas|poes|tööl|koolis] … korda nädalas. (sina ise)',
      ], '', 'full'), { task: 'G07' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab vormi ja loeb terve lause valjusti. Võti: ujumas, jooksmas, korda, kord, ei, käin, koristan. Read 6–7: ajasõna alguses on tegusõna teisel kohal (Laupäeviti käin ma …). „Sinu kord”: õpilane ütleb tõeselt ja õpetaja küsib: „Mis päeval?”'),
      half(teach(tag(v6(B.choice('013_p_pron', 'Hääldusnurk: ü või u?', 'Kuula õpetajat: ü või u? Vali ja korda.', [
        ['Sõna 1', 'ü', 'u'],
        ['Sõna 2', 'u', 'ü'],
        ['Sõna 3', 'ü', 'u'],
        ['Sõna 4', 'u', 'ü'],
      ], 'half', 'g_notice'), { pronunciation: 'ü' }), { task: 'G11', fluency: true }),
      'Hääldusnurk, 3 min, ü: ütle sõnad üks, uks, süüa, suur (võti: ü, u, ü, u); õpilane valib ja kordab. Ü on nagu i, aga huuled on ümarad (vene keeles seda häälikut ei ole). Siis varjutamine: „Ma käin üks kord nädalas ujumas.” — õpilane loeb sinuga koos kaks korda.')),
      half(teach(tag(B.match('013_p_how', 'Kui tihti?', 'Ühenda olukord ja sagedus.', [
        ['Sa jood kohvi igal hommikul.', 'alati'],
        ['Sa käid kinos kaks korda aastas.', 'harva'],
        ['Sinu sõber ei söö liha.', 'mitte kunagi'],
        ['Sa koristad kodu igal laupäeval.', 'kord nädalas'],
      ], 'half', 'g_read'), { task: 'R11', level: 2 }),
      'Sagedus olukorras, 2 min. Võti: alati, harva, mitte kunagi, kord nädalas. Pärast küsi: „Kui tihti sina kinos käid?” — õpilane vastab tõeselt.')),
      teach(tag(B.rolecards('013_p_roles', 'Kes sobib korterikaaslaseks?', 'Vaata pilti. Kes sobib Kerttule? Rääkige ja valige koos üks.',
        'Sinu arvates on hea korterikaaslane rahulik: sõbrad tulevad harva külla ja ta koristab tihti. Räägi pildi järgi ja paku üht inimest.',
        'Sinu arvates on hea korterikaaslane lõbus: ta teeb tihti süüa ja sõbrad tulevad tihti külla. Räägi pildi järgi ja paku üht inimest.',
        ['Rein koristab … korda nädalas.', 'Ta ei … mitte kunagi.', 'Minu arvates sobib …, sest …'], ['Kui tihti Ülle …?', 'Mardile tulevad iga päev …', 'Hästi, me valime …']), { task: 'S12' }),
      'Üks-ühele: õpetaja võtab ühe rolli ja eelistab alguses teist inimest kui õpilane; õpilane põhjendab pildi järgi (Rein koristab kolm korda nädalas, aga Mart ainult kaks korda). Lõpus öeldakse kokkulepe ühe lausega.'),
      hide(tag(B.bankText('013_p_malle', 'Malle kiri tütrele.', 'Loe Malle kirja. Pane igasse lünka sõna kastist. Kaks sõna jääb üle.', 'Kallis tütar!', [
        'Kallis tütar! Minu korteris elavad nüüd kaks noort naist. Sofia ärkab [[alati]] vara, iga päev kell seitse.',
        '',
        'Grete magab hommikul kaua. Ta sööb hommikusööki väga [[harva]], ainult pühapäeval. Õhtul joome me [[sageli]] koos teed, peaaegu iga päev.',
        '',
        'Grete ei suitseta [[mitte kunagi]]. See on hea! Sofia käib venna juures kaks [[korda]] nädalas.',
        '',
        'Ma käin ikka raamatukogus tööl, [[teisipäeviti]] ja reedeti. Pargis jalutan ma [[igal]] hommikul, ka siis, kui sajab vihma.',
        '',
        'Kaur ja Karin tulevad mulle külla [[iga]] nädal. Nad on head lapselapsed. Kallistan! Sinu ema',
      ], ['kord', 'eile']), { task: 'R04' }), V5_CUT),
      hide(B.crossword('013_p_cross', 'Sagedussõnad.', 'Kirjuta vihje järgi sagedussõna.', [['100 %: iga kord', 'alati'], ['Peaaegu iga kord, nagu tavaliselt', 'tavaliselt'], ['Tihti', 'sageli'], ['Vahel, mitte tihti', 'mõnikord'], ['Väga vähe, peaaegu mitte kunagi', 'harva'], ['Üks … nädalas', 'kord'], ['Kaks … päevas', 'korda'], ['Iga hommik: … hommikul', 'igal']]), V5_DRILL),
      hide(B.errorfix('013_p_fix', 'Paranda viga.', 'Grete kirjutas need laused kiiresti. Leia igas lauses viga ja paranda.', [
        ['Onu Viktor suitsetab mitte kunagi.', 'Onu Viktor ei suitseta mitte kunagi.|Onu Viktor ei suitseta kunagi.'],
        ['Grete joob kohvi viis kord päevas.', 'Grete joob kohvi viis korda päevas.'],
        ['Malle jalutab iga hommikul pargis.', 'Malle jalutab igal hommikul pargis.'],
        ['Oskar käib ujuma kord nädalas.', 'Oskar käib ujumas kord nädalas.'],
        ['Tavaliselt ma ärkab kell seitse.', 'Tavaliselt ma ärkan kell seitse.|Tavaliselt ärkan ma kell seitse.'],
        ['Me käime kinos kaks korda kuu.', 'Me käime kinos kaks korda kuus.'],
        ['Ma ei joon kunagi kohvi.', 'Ma ei joo kunagi kohvi.|Ma ei joo mitte kunagi kohvi.'],
        ['Mia joonistab iga päeval.', 'Mia joonistab iga päev.|Mia joonistab igal päeval.'],
      ]), V5_DRILL),
      hide(tag(B.writing('013_p_diary', 'Minu liikumispäevik.', 'Täida Oskari kooli päevik enda kohta: uni, sport, vesi, arvuti. Kirjuta 6–8 rida.', [6, 8], ['tundi', 'korda', 'iga päev', 'tavaliselt'], 2), { task: 'W07' }), V5_CUT),
    ],
    transfer: [
      teach(tag(B.rolecards('013_t_roles', 'Telefonikõne Kerttuga.', 'A on Kerttu, B otsib tuba. Siis vahetage.',
        'Sa oled Kerttu. Küsi tema harjumuste kohta: mis kell ta ärkab ja magama läheb, kui tihti ta süüa teeb ja koristab, kas sõbrad tulevad tihti külla, kas ta suitsetab. Lõpus ütle, kas ta sobib.',
        'Sa otsid tuba. Vasta ausalt. Küsi ka Kerttult kaks küsimust: kui tihti …?',
        ['Kui tihti sa …?', 'Mis kell sa tavaliselt …?', 'Kas sa … tihti?'], ['Tavaliselt ma …', 'Ma … kaks korda nädalas.', 'Ma ei … mitte kunagi.']), { task: 'S13' }),
      'Telefonikõne, 6 min (enne kirja). Üks-ühele: õpetaja on Kerttu ja küsib; ta küsib ühe küsimuse kaks korda teisiti („Aga kui tihti sa koristad?”), et õpilane kasutaks sagedussõna. Siis vahetage: õpilane küsib õpetajalt kui uuelt korterikaaslaselt.'),
      homeTask(teach(tag(B.speaking('013_t_say', 'Kodus: minu harjumused.', 'Räägi oma harjumustest. Salvesta kaks korda. Harjuta → moodul 3.', [
        'Mida sa teed iga päev?',
        'Mida sa teed tihti ja mida harva?',
        'Mida sa ei tee mitte kunagi?',
      ], [35, 60], ['Ma … iga päev.', 'Ma käin … kord nädalas.', 'Ma ei … mitte kunagi.']), { task: 'S15', level: 3, fluency: true }),
      'Kodutöö: õpilane salvestab kaks korda, teine kord ilma märkmeteta ja sujuvamalt. Järgmise tunni alguses kuulab õpetaja salvestuse ja küsib kaks küsimust („Kui tihti sa ujumas käid?”, „Mida sa ei tee mitte kunagi?”). Harjuta → moodul 3: kui tihti, käin ujumas olukordades (10 min).')),
      teach(tag(v6(B.examWriting('013_t_letter', 'Vastus Kerttule.', 'Kirjuta Kerttule 25–40 sõna. Kirjuta kõigist neljast punktist.', 'kiri', {
        situation: 'Kerttu kirjutas: „Kirjuta mulle ja räägi oma harjumustest!” Kursusekaaslane on Kerttu ja vastab sulle.',
        points: ['kes sa oled ja mida sa teed', 'mis kell sa tavaliselt ärkad ja magama lähed', 'mida sa teed tihti ja mida harva', 'üks küsimus Kerttule'],
        words: [25, 40], opening: 'Tere, Kerttu!',
      }), {
        taskType: 'message',
        support: ['Tere, Kerttu! Minu nimi on … Ma olen …', 'Tavaliselt ärkan ma … Ma käin … korda nädalas.', 'Ma … tihti, aga … harva. Kas sa …?'],
        stretch: 'Kirjuta ka üks asi, mida sa ei tee mitte kunagi, ja miks.',
        peerReply: true, realAddressee: 'kursusekaaslane Kerttu rollis, kes loeb kirja ja vastab',
      }), { task: 'W08', main: true, level: 4 }),
      'Põhiülesanne + kaaslase vastus, 10 min (mooduli kaaslase vastus, G25): õpilane kirjutab vastuse (7 min). Siis lehed vahetuvad: paariline on Kerttu, loeb kirja ja kirjutab alla kaks lauset — „Sa sobid mulle, sest …” või „Kahjuks …” — ja vastuse õpilase küsimusele (3 min). Üks-ühele: õpetaja on Kerttu ja vastab päriselt kirjalikult. Hinda sagedussõnu ja sõnajärge (Tavaliselt ärkan ma …). Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida sa ei tee mitte kunagi.'),
      half(exitCheck(teach(tag(B.writing('013_t_exit', 'Väljumine: kui tihti?', 'Kirjuta kaks lauset: mida sa teed tihti ja mida mitte kunagi?', [2, 2], ['tihti', 'mitte kunagi'], 2, 'g_use'), { task: 'W02', level: 3 }), 'Väljumine, 2 min: kaks lauset, sama oskus kui kirjas. Kontrolli ainult üht: sagedussõna koht ja eitus (Ma ei … mitte kunagi).'))),
      half(teach(selfcheck('013_t_self', ['Saan Kerttu kuulutusest aru: kui tihti ta midagi teeb.', 'Ütlen: kaks korda nädalas, käin ujumas, ma ei … mitte kunagi.', 'Kirjutan vastuse kuulutusele ja kaaslane saab minust aru.'], 'Tund 13 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe oma harjumuse lause tõendiks („Ma käin kaks korda nädalas ujumas.”).')),
      hide(B.text('013_t_sit', 'Olukord: uus korterikaaslane', 'Sa otsid tuba ja loed Kerttu kuulutust. Kerttu helistab sulle ja küsib sinu harjumuste kohta. Pärast kõnet kirjutad talle vastuse.'), V6_CUT),
      hide(tag(B.insertion('013_t_info', 'Perearstikeskuse kiri.', 'Loe perearstikeskuse kirja. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Tere tulemast Mustamäe perearstikeskusesse!', [
        'Tere, Sofia Mets! Teie esimene visiit on neljapäeval kell kümme. [[Visiit kestab umbes pool tundi.]] Pereõde Heli räägib teiega teie tervisest ja harjumustest.',
        '',
        'Enne visiiti mõelge: kui tihti te sporti teete? [[Mitu tundi te öösel tavaliselt magate?]] Mitu tassi kohvi te päevas joote? Kas te suitsetate?',
        '',
        'Kui teil on mure, öelge seda kohe alguses. [[Me aitame hea meelega.]] Pereõde annab teile ka paberi nõuannetega.',
        '',
        'Palun tulge kümme minutit varem ja võtke kaasa ID-kaart. [[Kui te ei saa tulla, helistage meile päev varem.]] Meie telefon on 650 1234.',
      ], ['Visiit maksab kakskümmend eurot.']), { task: 'R16' }), V5_CUT),
      hide(tag(B.listening('013_t_heli', 'Pereõe nõuanded.', 'Pereõde Heli räägib Sofiaga. Kuula kaks korda. Vasta 1–2 sõnaga.', [
        'Heli: Sofia, teie harjumused on üsna head.',
        'Heli: Te jooksete kaks korda nädalas. See on väga hea!',
        'Heli: Aga kohvi joote te liiga palju. Jooge kohvi ainult kaks korda päevas.',
        'Heli: Ja pärast kella kolme ärge kohvi jooge.',
        'Heli: Magage iga öö vähemalt seitse tundi.',
        'Heli: Sööge köögivilju iga päev, igal toidukorral.',
        'Heli: Stressi vastu aitab jalutamine. Jalutage õhtul pool tundi.',
        'Heli: Järgmine visiit on kuue kuu pärast.',
      ], ['Sofia joob neli tassi kohvi päevas. Mitu tassi peab ta vähem jooma? [kaks|2|kaks tassi]', 'Sofia tahab kell neli kohvi juua. Kas see on hea mõte? [ei|ei ole]', 'Sofia magab ainult viis tundi. Mitu tundi rohkem peab ta magama? [kaks|2|kaks tundi]', 'Kas Sofia peab rohkem jooksma? [ei|ei pea]', 'Mida peab Sofia tegema, kui tal on stress? [jalutama|jalutama õhtul]', 'Kui kaua peab Sofia õhtul jalutama? [pool tundi]', 'Millal peab Sofia köögivilju sööma? [iga päev|igal toidukorral]', 'Sofia visiit on märtsis. Mis kuus on järgmine visiit? [septembris|september]']), { task: 'L03', level: 3 }), V5_CUT),
      hide(B.rubric('013_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Vastuvõtul räägib õpilane oma murest ja vastab, kui tihti ta midagi teeb.', 'Sõna koht on õige: Ma käin harva …, Tavaliselt ma …', 'Eitus on õige: ma ei … mitte kunagi.', 'Kirjas on kõik neli punkti, tervitus ja lõpp (50–70 sõna).']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 014 listening: my week (the module's last teaching lesson)
  'a2-014': {
    title: 'Minu nädal',
    canDo: 'Ma räägin oma nädalast (esmaspäeval, esmaspäeviti, nädalavahetusel, järgmisel nädalal) ja lepin ilma märkmete ja valmis fraasideta kohtumise aja kokku; kodus kirjutan õpetajale, millal ma järgmisel nädalal tulla saan.',
    teacherPage: P014,
    discover: [
      teach(B.review('014_d_review', [['Kui tihti sa sporti teed? Mida sa ei tee mitte kunagi?', 'a2-013'], ['Mis on sinu aadress? Ütle see aeglaselt.', 'a2-004'], 'Ütle sõnadega: 16.45 ja 9.30.']), planNote(P014)),
      tag(v6(B.vocab('014_d_vocab', 'Tunni sõnad.', ['esmaspäev — понедельник', 'teisipäev — вторник', 'kolmapäev — среда', 'neljapäev — четверг', 'reede — пятница', 'laupäev — суббота', 'pühapäev — воскресенье', 'nädalavahetus — выходные', 'järgmine nädal — следующая неделя', 'vaba — свободный']),
        { review: ['töö', 'vanemad', 'õhtul'] }), { topic: ['nädalavahetus', 'nädalavahetusel', 'esmaspäeviti', 'teisipäeviti', 'kolmapäeviti', 'neljapäeviti', 'reedeti', 'laupäeviti', 'pühapäeviti'] }),
      twice(tag(B.listening('014_t_malle', 'Häälsõnum: millal sa vaba oled?', 'Sõber Kristi saatis sulle häälsõnumi. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Kristi: Tere! Siin Kristi. Ma tahan sinuga kohtuda ja kohvi juua.',
        'Kristi: See nädal on mul väga kiire.',
        'Kristi: Esmaspäeval ja teisipäeval olen ma tööl kella kaheksani õhtul.',
        'Kristi: Kolmapäeval käin ma pärast tööd ujumas.',
        'Kristi: Neljapäeval on mul vaba õhtu, kella kuuest alates.',
        'Kristi: Reedel sõidan ma vanemate juurde Pärnusse.',
        'Kristi: Laupäeval hommikul koristan ma kodu ja siis lähen poodi.',
        'Kristi: Aga laupäeval pärast kella kahte olen ma vaba.',
        'Kristi: Kas neljapäev või laupäev sobib? Kirjuta mulle!',
      ], ['Esmaspäeval ja teisipäeval on Kristi tööl kella [kaheksani|8ni|20ni].', 'Kolmapäeval käib ta [ujumas].', 'Neljapäeval on tal vaba [õhtu].', 'Reedel sõidab ta [Pärnusse|vanemate juurde].', 'Laupäeva hommikul ta [koristab] kodu.', 'Laupäeval on ta vaba pärast kella [kahte|kaht|2|14].']), { task: 'L07' })),
      hide(teach(tag(why(B.table('014_d_try', 'Leia reegel: millal?', 'Kirjuta puuduv vorm. Viis vormi olid häälsõnumis.', 'Päev, Millal? (üks kord), Iga nädal (-ti)', [
        'esmaspäev | [esmaspäeval] | [esmaspäeviti]',
        'teisipäev | [teisipäeval] | teisipäeviti',
        'kolmapäev | kolmapäeval | [kolmapäeviti]',
        'neljapäev | [neljapäeval] | neljapäeviti',
        'reede | [reedel] | [reedeti]',
        'laupäev | [laupäeval] | laupäeviti',
        'pühapäev | [pühapäeval] | [pühapäeviti]',
        'nädalavahetus | [nädalavahetusel] | —',
      ], 'g_notice'), [
        'Millal? → -l: esmaspäeval. Iga esmaspäev → esmaspäeviti.',
        'teisipäeval.',
        'iga kolmapäev → kolmapäeviti.',
        'neljapäeval.',
        'reede → reedel, reedeti.',
        'laupäeval.',
        'pühapäeval, pühapäeviti.',
        'nädalavahetusel (ainult -l).',
      ]), { task: 'G01', level: 1 }), 'Üks-ühele: õpilane leiab häälsõnumist esmaspäeval, teisipäeval, neljapäeval, reedel ja laupäeval ning täidab tabeli. Reegli sõnastab õpilane ise: millal? = päev + -l; iga nädal samal päeval = -ti (esmaspäeviti = iga esmaspäev).'), V6_CUT),
      B.notice('014_d_notice', 'Märka: millal?', [
        'üks kord: **esmaspäeval**, **reedel**, **nädalavahetusel** (päev + -l)',
        'iga nädal: **esmaspäeviti**, **reedeti** (= iga esmaspäev, iga reede)',
        'sel nädalal · **järgmisel** nädalal (mõlemad -l)',
        'Kas neljapäeval sobib? — Jah, sobib. / Kahjuks ei sobi, sest …',
        'Vene keeles „в понедельник” — eesti keeles esmaspäeval (-l, ilma eessõnata).',
      ], 'half'),
      half(teach(tag(B.speaking('014_d_say', 'Proovi kohe.', 'Küsi õpetajalt neli küsimust tema nädala kohta. Siis vastupidi.', [
        'Mida sa esmaspäeviti teed?',
        'Mida sa teed reede õhtul?',
        'Mida sa nädalavahetusel teed?',
        'Mida sa teed järgmisel nädalavahetusel?',
      ], [35, 60], ['Esmaspäeviti ma …', 'Reede õhtul ma …', 'Ja sina? Mida sina …?']), { task: 'S11', level: 3, fluency: true }),
      'Üks-ühele: õpilane küsib, õpetaja vastab; siis vastupidi. Paranda ainult päeva vormi (esmaspäeval / esmaspäeviti) ja sõnajärge (Laupäeval koristan ma …).')),
      hide(B.text('014_d_hook', 'Tihe nädal', 'Pühapäeva õhtul istub Sofia köögis ja vaatab kalendrit. Järgmine nädal on väga tihe: kursus, kaks töövestlust, Oskari jalgpallimäng ja onu Viktor. Jaan kirjutas: „Millal sa järgmisel nädalal vaba oled?” Sofia vastab vennale pika sõnumiga.'), V5_CUT),
      hide(tag(B.reading('014_d_read', 'Loe Sofia sõnumit.', 'Sofia kirjutab Jaanile oma nädalast. Loe ja vasta lühidalt.', 'Minu nädal',
        'Tere, Jaan! Sa küsisid, millal ma järgmisel nädalal vaba olen. Minu nädal on tihe!\n\nEsmaspäevast neljapäevani on mul kursus kella üheksast kaheteistkümneni. Esmaspäeval pärast kursust lähen ma töövestlusele kohvikusse. Teisipäeval olen ma pärast kursust vaba.\n\nKolmapäeval on mul teine töövestlus, hotellis. Kõigepealt lähen ma juuksurisse, siis vestlusele. Neljapäeval pärast kursust käin ma Mallega turul. Õhtul on keelekoolis vestlusklubi, see kestab tund aega.\n\nReedel kursust ei ole. Hommikul koristame Gretega korterit. Pärast seda olen ma vaba!\n\nLaupäeval lähen ma Oskari jalgpallimängule. Pärast mängu söön ma teiega lõunat. Pühapäeval sõidan ma onu Viktori juurde, sest ta tahab mulle oma talu näidata.\n\nKas reede pärastlõuna sobib? Sofia',
        [['Mis päevadel on Sofial kursus?', 'esmaspäevast neljapäevani'], ['Kuhu Sofia läheb esmaspäeval pärast kursust?', 'töövestlusele|töövestlusele kohvikusse|kohvikusse'], ['Mida Sofia teeb kolmapäeval kõigepealt?', 'läheb juuksurisse|juuksurisse'], ['Kellega käib Sofia neljapäeval turul?', 'Mallega'], ['Mida Sofia ja Grete reedel hommikul teevad?', 'koristavad korterit|koristavad'], ['Kuhu Sofia laupäeval läheb?', 'Oskari jalgpallimängule|jalgpallimängule'], ['Millal Sofia vaba on?', 'reedel pärastlõunal|reedel|teisipäeval pärast kursust']]), { task: 'R02' }), V5_CUT),
      hide(B.examListen('014_d_jaan', 'Jaani vastus.', 'Jaan vastab Sofiale telefonisõnumiga. Kuula kaks korda. Ühenda aeg ja tegevus.', 'match', [
        'Jaan: Tere, Sofia! Aitäh sõnumi eest.',
        'Jaan: Reede pärastlõuna sobib väga hästi. Minu töö lõpeb kell neli.',
        'Jaan: Kõigepealt toon ma Mia lasteaiast. Siis tuleme sinu juurde.',
        'Jaan: Me läheme koos Mustamäe parki. Pärast seda sööme meie juures õhtust.',
        'Jaan: Kadri teeb kala, sest reedeti on meil kalapäev.',
        'Jaan: Oskar küsib, kas sa tuled laupäeval tema mängule. Mäng algab kell üksteist.',
        'Jaan: Ja pühapäeval sõidame me ka Viktori juurde. Sõidame koos, minu autoga!',
        'Jaan: Ma tulen sulle järele kell kümme. Kohtumiseni!',
      ], [
        ['Reedel kell neli', 'Jaani tööpäev lõpeb.'], ['Kõigepealt', 'Jaan toob Mia lasteaiast.'], ['Siis', 'Jaan ja Mia tulevad Sofia juurde.'], ['Pärast parki', 'Nad söövad Jaani juures õhtust.'],
        ['Reedeti', 'Jaani peres on kalapäev.'], ['Laupäeval kell üksteist', 'Algab Oskari mäng.'], ['Pühapäeval kell kümme', 'Jaan tuleb Sofiale järele.'], ['Pühapäeval', 'Nad sõidavad Viktori juurde.'],
      ], 'g_read'), V5_CUT),
      hide(tag(B.diagram('014_d_order', 'flow', { title: 'Sofia reede.', instruction: 'Kirjuta igasse kasti sobiv sõna: kõigepealt, siis, pärast seda, lõpuks.', nodes: '[Kõigepealt] koristavad Sofia ja Grete korterit.\n[Siis|Pärast seda] tuleb Jaan koos Miaga.\n[Pärast seda|Siis] lähevad nad parki.\n[Lõpuks] söövad nad Jaani juures kala.' }, 'full', 'g_vocab'), { task: 'G04' }), V5_DRILL),
      hide(tag(B.writing('014_d_write', 'Minu nädal.', 'Kirjuta oma nädalast 7–9 lauset. Ühenda laused: ja, aga, sest, siis.', [7, 9], ['esmaspäeval', 'kõigepealt', 'siis', 'aga', 'sest'], 4), { task: 'W09' }), V5_CUT),
    ],
    practice: [
      hide(tag(B.truefalse('014_p_tf', 'Kristi nädal: õige või vale?', 'Mõtle Kristi häälsõnumile. Kas lause on õige või vale?', [
        ['Kristi tahab sinuga kohvi juua.', true], ['Esmaspäeval on Kristi õhtul vaba.', false], ['Kolmapäeval käib Kristi ujumas.', true],
        ['Reedel on Kristi Pärnus.', true], ['Laupäeva hommikul on Kristi vaba.', false], ['Kristi pakub kaks päeva: neljapäeva ja laupäeva.', true],
      ], 'half'), { task: 'L05' }), V6_TEXTQ),
      hide(tag(B.gaps('014_p_days', 'Millal?', 'Millal? Kirjuta sulgudes olev päev või sõna õiges vormis.', [
        'Kino on [laupäeval] kell seitse. (laupäev)', 'Ma käin [teisipäeviti] trennis. (iga teisipäev)', '[Reedel] sõidan ma maale. (reede)', 'Mida sa [nädalavahetusel] teed? (nädalavahetus)',
        'Pood on [pühapäeval] kinni. (pühapäev)', 'Me kohtume [neljapäeval] kell kuus. (neljapäev)', 'Lapsed käivad [kolmapäeviti] ujumas. (iga kolmapäev)', 'Ma olen [järgmisel] nädalal Tartus. (järgmine)',
      ], '', 'half'), { task: 'G08' }), V6_CUT),
      hide(teach(why(B.errorfix('014_p_fix', 'Paranda viga.', 'Igas lauses on viga päeva vormis, tegusõnas või sõnajärjes. Kirjuta lause õigesti.', [
        ['Me kohtume neljapäev kell kuus.', 'Me kohtume neljapäeval kell kuus.'],
        ['Pühapäevti ma puhkan.', 'Pühapäeviti ma puhkan.|Pühapäeviti puhkan ma.'],
        ['Kõigepealt ma joon kohvi, siis ma läheb tööle.', 'Kõigepealt ma joon kohvi, siis ma lähen tööle.|Kõigepealt joon ma kohvi, siis lähen ma tööle.'],
        ['Nädalavahetuses olen ma maal.', 'Nädalavahetusel olen ma maal.'],
        ['Järgmine nädalal on mul puhkus.', 'Järgmisel nädalal on mul puhkus.'],
        ['Kolmapäevil käin ma trennis.', 'Kolmapäeviti käin ma trennis.'],
        ['Pärast see läheme me kinno.', 'Pärast seda läheme me kinno.'],
        ['Kas sa oled laupäev vaba?', 'Kas sa oled laupäeval vaba?'],
      ]), [
        'Millal? → neljapäeval.',
        'iga pühapäev → pühapäeviti.',
        'ma lähen (mitte läheb).',
        'nädalavahetusel (-l).',
        'järgmisel nädalal (mõlemad -l).',
        'iga kolmapäev → kolmapäeviti.',
        'pärast seda (osastav).',
        'laupäeval.',
      ]), 'Üks-ühele: õpilane parandab ja loeb laused ette; õpetaja küsib iga lause järel „Ja sina?” ja õpilane ütleb lause enda nädala kohta.'), V6_CUT),
      teach(tag(B.gaps('014_p_when', 'Millal?', 'Mõtle olukorrale. Kirjuta päev õiges vormis.', [
        'Sõber kutsub sind kinno. Sa ütled: [Laupäeval] olen ma vaba. (laupäev)',
        'Sa käid iga esmaspäev trennis. [Esmaspäeviti] käin ma trennis. (esmaspäev)',
        'Sinu ema tuleb sulle külla. Ta tuleb [reedel]. (reede)',
        'Kolleeg küsib sinu plaane. [Nädalavahetusel] sõidan ma maale. (nädalavahetus)',
        'Sa koristad kodu iga reede. [Reedeti] koristan ma kodu. (reede)',
        'Õpetaja küsib: „Millal sa tuled?” [Järgmisel] nädalal. (järgmine)',
        'Naaber käib iga kolmapäev ujumas. Ta käib [kolmapäeviti] ujumas. (kolmapäev)',
        'Sinu kord: sinu nädal. [Esmaspäeviti|Teisipäeviti|Kolmapäeviti|Neljapäeviti|Reedeti|Laupäeviti|Pühapäeviti|Esmaspäeval|Teisipäeval|Kolmapäeval|Neljapäeval|Reedel|Laupäeval|Pühapäeval|Nädalavahetusel] … ma … (sina ise)',
      ], '', 'full'), { task: 'G08' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab päeva õiges vormis ja loeb terve lause valjusti. Võti: Laupäeval, Esmaspäeviti, reedel, Nädalavahetusel, Reedeti, Järgmisel, kolmapäeviti. Küsi: „Üks kord või iga nädal?” (-l või -ti). „Sinu kord”: õpilane ütleb kaks lauset oma nädalast.'),
      half(teach(tag(v6(B.choice('014_p_pron', 'Hääldusnurk: õ või ö?', 'Kuula õpetajat: õ või ö? Vali ja korda.', [
        ['Sõna 1', 'õ', 'ö'],
        ['Sõna 2', 'ö', 'õ'],
        ['Sõna 3', 'õ', 'ö'],
        ['Sõna 4', 'ö', 'õ'],
      ], 'half', 'g_notice'), { pronunciation: 'õ ö' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, õ ja ö: ütle sõnad õhtu, öö, nõus, töö (võti: õ, ö, õ, ö); õpilane valib ja kordab. Õ: huuled ei ole ümarad; ö: huuled on ümarad nagu o-l. Siis varjutamine: „Neljapäeva õhtul olen ma pärast tööd vaba.” — õpilane loeb sinuga koos kaks korda.')),
      half(teach(tag(B.dictation('014_p_dictb', 'Etteütlus. Millal?', 'Õpetaja ütleb viis lauset, iga kaks korda. Kirjuta.', ['Esmaspäeviti olen ma tööl kella viieni.', 'Neljapäeval on mul vaba õhtu.', 'Reedel sõidan ma vanemate juurde.', 'Kas laupäeval kell kaks sobib?', 'Järgmisel nädalal ma kahjuks ei saa.'], 5), { task: 'L08' }),
      'Etteütlus, 4 min (mooduli etteütlus, A2): loe iga lause kaks korda rahulikus tempos. Kontrolli koos: päev -l või -ti (Esmaspäeviti, Neljapäeval), kella …ni, „ei saa”. Õpilane loeb oma lause valjusti.')),
      teach(tag(B.rolecards('014_p_roles', 'Leia ühine aeg.', 'A vaatab Toomase, B Kaia kalendrit. Leidke ühine vaba aeg.',
        'Sa oled Toomas. Kaia tahab sinuga kinno minna. Vaata oma kalendrit. Ütle, millal sa ei saa ja miks. Leidke koos aeg.',
        'Sa oled Kaia. Paku päeva ja kellaaega. Vaata oma kalendrit. Leidke koos aeg, kui te mõlemad olete vabad.',
        ['Esmaspäeval ma ei saa, sest …', 'Neljapäeval olen ma vaba.', 'Kas … sobib?'], ['Kas sa oled … vaba?', 'Kahjuks ma ei saa, sest …', 'Hästi, kohtume …']), { task: 'S05' }),
      'Üks-ühele: õpetaja on Kaia ja pakub kõigepealt aegu, mis Toomasele ei sobi; õpilane ütleb, miks ta ei saa. Kalendrites on kaks ühist vaba aega (neljapäeva õhtu pärast kuut ja laupäev kella kahest neljani): kui üks on leitud, küsi „Aga kas veel mõni aeg sobib?”. Rühmas: kumbki katab teise kalendri käega (infolünk).'),
      hide(tag(B.reading('014_p_grete', 'Grete nädal.', 'Grete kirjutab korteri vestlusesse. Loe ja vasta 1–3 sõnaga.', 'Minu uus tunniplaan',
        'Tere, Sofia ja Malle! Minu uus semester algab. Nüüd on mul uus tunniplaan.\n\nEsmaspäeviti ja kolmapäeviti on loengud kella kaheksast. Neil päevadel ärkan ma kell kuus. Kella kuuest kuni poole seitsmeni olen ma vannitoas.\n\nTeisipäeviti ja neljapäeviti töötan ma kohvikus kella neljast kümneni. Neil päevadel tulen ma koju hilja ja söön kohvikus.\n\nReedel on mul ainult üks loeng, kell kaksteist. Reede hommikul magan kaua! Pärastlõunal käin ma raamatukogus ja õhtul kohtun sõpradega.\n\nNädalavahetusel sõidan ma tavaliselt vanemate juurde Raplasse. Aga sel laupäeval on mul eksam.\n\nKas me teeme vannitoa ja köögi jaoks plaani? Hommikul on vannitoa ees järjekord! Grete',
        [['Millal on Gretel loengud kella kaheksast?', 'esmaspäeviti ja kolmapäeviti|esmaspäeval ja kolmapäeval'], ['Mis kell Grete neil päevadel ärkab?', 'kell kuus|kuus|6'], ['Kus Grete teisipäeviti ja neljapäeviti töötab?', 'kohvikus'], ['Mis kellast mis kellani Grete kohvikus töötab?', 'kella neljast kümneni|neljast kümneni|16–22'], ['Millal Grete kaua magab?', 'reede hommikul|reedel'], ['Mida Grete reede pärastlõunal teeb?', 'käib raamatukogus|raamatukogus'], ['Mis Gretel sel laupäeval on?', 'eksam']]), { task: 'R15' }), V5_CUT),
      hide(B.match('014_p_join', 'Ühenda lause osad.', 'Ühenda lause algus ja lõpp.', [
        ['Grete magab reedel kaua,', 'sest tal on loeng alles kell kaksteist.'], ['Sofia tahab teisipäeva õhtul kinno minna,', 'aga Gretel on siis kohvikus töö.'],
        ['Kõigepealt koristame laupäeval korteri,', 'siis joome Mallega kohvi.'], ['Malle ärkab iga päev kell kuus', 'ja jalutab enne hommikusööki pargis.'],
        ['Pühapäeviti sõidab Grete Raplasse,', 'sest seal elavad tema vanemad.'], ['Oskari mäng algab laupäeval kell üksteist,', 'aga Sofia jõuab sinna alles kell pool kaksteist.'],
        ['Esmaspäeval on Sofial kursus', 'ja pärast seda töövestlus kohvikus.'], ['Jaan toob kõigepealt Mia lasteaiast,', 'pärast seda tulevad nad Sofia juurde.'],
      ], 'full', 'g_vocab'), V5_DRILL),
      hide(B.dictation('014_p_dict', 'Etteütlus.', 'Õpetaja loeb iga lause kaks korda. Kirjuta lause.', ['Esmaspäeviti on mul kursus kella üheksast kaheteistkümneni.', 'Kõigepealt lähen ma juuksurisse, siis töövestlusele.', 'Reedel koristame Gretega korterit.', 'Pärast seda olen ma vaba.', 'Grete töötab teisipäeviti ja neljapäeviti kohvikus.', 'Nädalavahetusel sõidab ta vanemate juurde.', 'Malle käib neljapäeviti turul.', 'Mu nädal on tihe, aga tore.'], 8), V5_DRILL),
      hide(tag(B.writing('014_p_write', 'Kutse Luciale.', 'Kutsu Lucía koos õppima: millal, kus ja mida te teete. Kirjuta 6–8 lauset.', [6, 8], ['teisipäeval', 'kõigepealt', 'siis', 'pärast seda'], 2), { task: 'W03' }), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.ideaCard('014_t_agree', 'Kohtume!', 'Leppige kokku: millal ja kus te järgmisel nädalal kohtute?', 'Sina ja sõber tahate järgmisel nädalal koos midagi teha. Mõlemal on kiire nädal: töö, kursus, pere, trenn.', ['kino', 'kohvik', 'ujula', 'jalutuskäik pargis'], 'Mis päeval, mis kell ja kus te kohtute? Mida te teete kõigepealt ja mida pärast seda?', [60, 120]), {
        taskType: 'roleplay',
        support: ['Esmaspäeval ma ei saa, sest …', 'Kas … kell … sobib?', 'Hästi, kohtume … kell … …-s.'],
        stretch: 'Ütle ka, mida te teete kõigepealt ja mida pärast seda.',
      }), { task: 'S03', main: true, level: 4 }),
      'Põhiülesanne, 12 min. Kõigepealt räägib A oma nädalast, siis B; siis lepivad nad kokku. Mooduli viimane tund: ilma märkmete ja valmis fraasideta (Harno A2 rääkimise 2. osa); abikaart on ainult nõrgemale õppijale ja ainult siis, kui ta jääb vait (märgi kasutamine). Üks-ühele: õpetaja on sõber, kellel on tõesti kiire nädal (ütle kaks-kolm kindlat aega, kus sa ei saa); õpilane küsib ja pakub, kuni aeg on leitud. Lõpus kordab õpilane kokkulepet: päev, kell, koht, mida teete kõigepealt ja siis. Paranda pärast, mitte rääkimise ajal: pane kirja kaks viga (päeva vorm, sõnajärg).'),
      homeTask(teach(toAddressee(tag(B.examWriting('014_t_message', 'Kodus: sõnum õpetajale.', 'Kirjuta õpetajale 30–45 sõna: millal sa saad tulla? Harjuta → moodul 3.', 'teade', {
        situation: 'Sinu õpetaja planeerib järgmise nädala tunde ja küsib, millal sul aega on. Saada tekst KeeleSepa sõnumiga või e-postiga.',
        points: ['mis päevadel ja mis kellast mis kellani sa oled vaba', 'mis päevadel sa ei saa ja miks', 'mida sa tavaliselt nädalavahetusel teed', 'üks küsimus õpetajale'],
        words: [30, 45],
      }), { task: 'W04' }), 'õppija oma õpetaja (KeeleSepa sõnum või e-post)'),
      'Kodutöö: õpilane kirjutab kõigist neljast punktist ilma valmis fraasideta ja saadab sõnumi oma õpetajale; õpetaja vastab päriselt ja paneb tunni aja kokkulepitud ajale. Harjuta → moodul 3: päevad (-l, -ti) olukordades (10 min).')),
      teach(tag(B.speaking('014_t_picture', 'Kodus: minu nädal.', 'Räägi oma nädalast. Salvesta kaks korda, teine kord ilma märkmeteta.', [
        'Mida sa teed tööpäevadel?',
        'Mida sa teed nädalavahetusel?',
        'Mida sa teed esmaspäeviti või reedeti?',
      ], [35, 60]), { task: 'S15', level: 3, fluency: true }),
      'Kodune monoloog ilma fraasideta (1 min kodus). Tunnis kuulab õpetaja salvestuse ja küsib kaks küsimust („Kui tihti sa …?”, „Mis kell sa reedel koju tuled?”).'),
      half(exitCheck(teach(tag(B.speaking('014_t_exit', 'Väljumine: minu nädal.', 'Ütle 30 sekundiga: millal sa järgmisel nädalal vaba oled?', [
        'Järgmisel nädalal … ma ei saa, sest … Aga … olen ma vaba.',
      ], [20, 40], '', 'g_use'), { task: 'S03', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane räägib üksi 30 sekundit, ilma märkmeteta. Kontrolli ainult üht: päeva vorm (neljapäeval, esmaspäeviti, järgmisel nädalal) ja „ei saa, sest …”.'))),
      half(teach(selfcheck('014_t_self', ['Saan häälsõnumist aru: millal sõber vaba on.', 'Ütlen: esmaspäeval, esmaspäeviti, nädalavahetusel, järgmisel nädalal.', 'Lepin kohtumise kokku ilma märkmeteta: päev, kell, koht.'], 'Moodul 3: minu päev ja nädal'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe lause tõendiks („Neljapäeval ma ei saa, sest mul on trenn.”).')),
      hide(B.text('014_t_sit', 'Olukord: järgmine nädal', 'Sõber tahab sinuga kohtuda ja õpetaja küsib, millal sa järgmisel nädalal tundi tulla saad. Täna räägid ja kirjutad ilma märkmete ja valmis fraasideta.'), V6_CUT),
      hide(B.planning('014_t_plan', 'Meie nädala plaan.', 'Kirjuta märksõnad: kes, millal ja kus.', ['Vannituba hommikul: kes ja mis kell?', 'Köök õhtul: kes teeb süüa ja millal?', 'Pesumasin: mis päeval ja mis kell?', 'Koristamine: kes ja mis päeval?', 'Mis on reegel pärast kella kümmet?', 'Millal te sööte koos?'], 2), V5_CUT),
      hide(B.rubric('014_t_rubric', 'Mooduli projekt: hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Plaanis on vannituba, köök ja koristamine: kes, mis päeval ja mis kell.', 'Ajad sobivad kõigile: Mallele, Gretele ja Sofiale.', 'Sõnumis on 70–90 sõna ja vähemalt viis aja- ja seosesõna.', 'Päevad ja kellaajad on õiges vormis: esmaspäeviti, kella seitsmest.', 'Vestluses pakub õpilane aega, ütleb „ei sobi, sest …” ja lepib kokku.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 015 control 3: one sheet, four skills
  'a2-015': {
    title: 'Kontroll 3: päev, kell ja nädal',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen ja kuulan lühikesi tekste päevast, kellaajast ja nädalast, kirjutan sõbrale oma nädalast ja räägin oma päevast; ma tean oma punkte ja lävendeid.',
    teacherPage: P015,
    discover: [
      teach(B.text('015_d_situation', 'Kontroll 3: kuidas punkte loetakse', 'Kontrollis on neli osa. Igas osas on 10 punkti, kokku 40. Sa töötad 45 minutit ilma abita. Ükski osa ei tohi olla 0 punkti. Hea tulemus: 60 % (Harno), 70 % (eksamiks valmis), 80 % (sertifikaat). Lõpus võrdled tulemust kontrolliga 2.'),
      `${planNote(P015)}\n\nPunktid ja lävendid (ütle õpilasele lihtsalt, tabel on allpool): Harno A2 eksamil on igas osas 20 punkti — korruta kontrolli punktid kahega. ${THRESHOLDS}\n\nVarasemast (moodulid 1–2, ≈ 20 % suletud küsimustest, 4/20): lugemine 1 küsimused 2 ja 4 (kelle-vorm, mis keeli räägid), lugemine 2 küsimused 1 ja 4 (töö ja pere: õena, tütrega).`),
      tag(B.choice('015_p_polite', 'Lugemine 1. Mida sa ütled?', 'Mida sa ütled? Loe olukorda ja vali üks lause. (5 punkti)', [
        ['Sa tahad teada kellaaega. Mida sa küsid?', 'Mis kell on?', 'Kui vana sa oled?', 'Kus sa elad?'],
        ['Laual on telefon. Sa ei tea, kelle oma see on. Mida sa küsid?', 'Kelle telefon see on?', 'Kus on telefon?', 'Mis kell on?'],
        ['Sõber pakub kohtumist kell kuus. Sulle sobib. Mida sa vastad?', 'Jah, kell kuus sobib.', 'Ei, ma olen pikk.', 'Head ööd!'],
        ['Uus naaber küsib: „Mis keeli te räägite?” Mida sa vastad?', 'Ma räägin vene ja natuke eesti keelt.', 'Ma elan teisel korrusel.', 'Mul on kaks venda.'],
        ['Sa ei saanud aru, mis kell kohtumine on. Mida sa ütled?', 'Palun korrake, mis kell?', 'Aitäh, väga hea!', 'Ma ei tea, kus see on.'],
      ], 'full', 'g_read'), { task: 'R01' }),
      tag(B.reading('015_d_read', 'Lugemine 2. Õe nädal.', 'Loe Anu teksti. Vasta igale küsimusele 1–3 sõnaga. (5 punkti)', 'Minu nädal',
        'Tere! Mina olen Anu ja ma töötan Tartu haiglas õena. Mul on mees ja üks tütar, ta on kümme. Minu nädal ei ole kunagi igav.\n\nEsmaspäeval, teisipäeval ja kolmapäeval olen ma tööl kella seitsmest kuni kolmeni. Neljapäeval töötan ma öösel, kella üheksast õhtul kuni seitsmeni hommikul. Pärast ööd olen ma väga väsinud. Reedel magan ma tavaliselt kella üheni.\n\nReede õhtul käin ma alati poes ja teen suure poti suppi. Laupäeviti käin ma koos tütrega ujumas. Ujula on avatud kella kümnest. Aga me oleme seal juba kell pool kümme, sest järjekord on pikk. Pärast ujumist sööme me kohvikus kooki.\n\nPühapäeval ma puhkan. Mõnikord tuleb minu ema meile külla ja me sööme koos lõunat. Pühapäeval ma ei tööta mitte kunagi. See on minu pere päev. Aga milline on sinu nädal?',
        [['Mis tööd Anu teeb?', 'õde|ta on õde|õena'], ['Mis kellani on Anu esmaspäeval tööl?', 'kolmeni|kella kolmeni|15|kolm'], ['Mis päeval töötab Anu öösel?', 'neljapäeval|neljapäev'], ['Kellega Anu laupäeviti ujumas käib?', 'tütrega|koos tütrega'], ['Mida Anu pühapäeval teeb?', 'puhkab|ta puhkab']]), { task: 'R15' }),
      twice(tag(B.listening('015_d_listen', 'Kuulamine 1. Raamatukogu.', 'Kuula raamatukogu automaatvastajat kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Tere! Te helistasite Kalamaja raamatukokku.',
        'Raamatukogu on avatud esmaspäevast reedeni kella kümnest kuni seitsmeni õhtul.',
        'Laupäeval oleme avatud kella kümnest kuni kolmeni.',
        'Pühapäeval on raamatukogu kinni.',
        'Lastele on muinasjututund iga kolmapäev kell pool viis.',
        'Eesti keele vestlusring on teisipäeviti kell kuus. See kestab poolteist tundi.',
        'Aitäh ja ilusat päeva!',
      ], ['Esmaspäevast reedeni on raamatukogu avatud kella kümnest kuni [seitsmeni|7ni|19ni].', 'Laupäeval on raamatukogu avatud kella [kolmeni|3ni|15ni].', 'Pühapäeval on raamatukogu [kinni|suletud].', 'Muinasjututund on kell [pool viis|16.30].', 'Vestlusring kestab [poolteist tundi|1,5 tundi|poolteist].'], 'g_listen'), { task: 'L03' }), true),
      twice(tag(B.examListen('015_d_call', 'Kuulamine 2. Kino.', 'Mati ja Eva lepivad telefonis kokku. Kuulad kaks korda. Õige või vale? (5 punkti)', 'truefalse', [
        'Mati: Tere, Eva! Kas sa tuled laupäeval kinno?',
        'Eva: Tere! Mis kell film algab?',
        'Mati: Kell pool seitse. Film kestab kaks tundi.',
        'Eva: Laupäeval ma ei saa. Ma olen kella seitsmeni tööl.',
        'Mati: Aga pühapäeval? Siis on film kell viis.',
        'Eva: Pühapäev sobib. Ma käin pühapäeviti hommikul ujumas, aga õhtul olen vaba.',
        'Mati: Hästi! Kohtume kino ees veerand viis.',
        'Eva: Väga hea. Ma ostan piletid. Nägemiseni!',
      ], [
        ['Laupäeval algab film kell pool seitse.', true],
        ['Eva on laupäeval vaba.', false],
        ['Pühapäeval algab film kell viis.', true],
        ['Eva käib pühapäeviti õhtul ujumas.', false],
        ['Mati ostab piletid.', false],
      ], 'g_listen'), { task: 'L05' }), true),
      teach(tag(B.examWriting('015_d_msg', 'Kirjutamine. Minu nädal.', 'Kirjuta sõbrale oma nädalast 25–40 sõna. Kirjuta kõigist neljast punktist. (10 punkti)', 'teade', {
        situation: 'Sinu sõber tahab sinuga järgmisel nädalal kohtuda ja küsib, milline on sinu nädal.',
        points: ['mida sa tööpäevadel teed (mis kellast mis kellani)', 'mida sa teed tihti ja mida harva', 'millal sa oled vaba (päev ja kell)', 'üks küsimus sõbrale'],
        words: [25, 40],
      }), { task: 'W02' }), 'Üks-ühele: õpilane kirjutab üksi, ilma abita; õpetaja hindab allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('015_d_say', 'Rääkimine. Minu päev ja nädal.', 'Räägi oma tavalisest päevast ja nädalast ja küsi õpetajalt kaks küsimust. (10 punkti)', [
        'Kirjelda oma tavalist päeva: mis kell sa mida teed?',
        'Mida sa teed tihti ja mida harva? Mida sa teed nädalavahetusel?',
        'Küsi õpetajalt kaks küsimust tema päeva või nädala kohta.',
      ], [35, 60]), { task: 'S01' }),
      'Üks-ühele: õpetaja on eksamineerija; see on tunni 11 külma ülesande („Proovi kohe: minu päev”, 011_d_cold) paralleel — sama teema, nüüd ka nädal ja küsimused; võrdle oma märkmetega (sisu ja kellaajad, tegusõna vorm, seotud laused). Ära aita. Küsi vajadusel üks lisaküsimus („Mis kell sa magama lähed?”). Hinda allpool oleva juhendi järgi.'),
      teach(B.table('015_d_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja annab igale reale 0, 1 või 2 punkti. Kokku 10 + 10 punkti.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = kõik neli punkti; 1 = kaks-kolm punkti; 0 = üks punkt või vähem. | ',
        'Kirjutamine, pikkus ja sõnum: 2 = 25–40 sõna ja kõik on arusaadav; 1 = alla 25 sõna või osa on segane; 0 = sõnumist ei saa aru. | ',
        'Kirjutamine, aeg: 2 = kellaajad, päevad ja sagedus on õiged (kella kümnest kuueni, neljapäeval, kaks korda nädalas); 1 = mitu viga, aga sõnum on selge; 0 = aega ei saa aru. | ',
        'Kirjutamine, tegusõna ja sõnajärg: 2 = tegusõna vormid ja sõnajärg on peaaegu alati õiged (Laupäeval käin ma …); 1 = arusaadav, aga vigane; 0 = vead segavad mõistmist. | ',
        'Kirjutamine, algus ja lõpp: 2 = tervitus ja lõpp sobivad; 1 = üks puudub; 0 = mõlemad puuduvad. | ',
        'Rääkimine, sisu: 2 = päev ja nädal, vähemalt neli tegevust kellaaja või päevaga; 1 = kaks-kolm tegevust; 0 = üks tegevus või vähem. | ',
        'Rääkimine, aeg ja sagedus: 2 = kellaajad ja sagedussõnad on õiged (pool kaheksa, tavaliselt, harva); 1 = ainult üks neist; 0 = aega ei ole. | ',
        'Rääkimine, küsimused: 2 = kaks arusaadavat küsimust; 1 = üks; 0 = ei ühtegi. | ',
        'Rääkimine, vormid: 2 = ma lähen / ta läheb, esmaspäeval ja tegusõna teisel kohal on peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vead segavad mõistmist. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10); kanna need tabelisse „Minu tulemus”.'),
      teach(B.table('015_d_result', 'Minu tulemus.', 'Kirjuta iga osa punktid ja korruta kahega. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 2 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Veerus „Kontroll 2” on tunni 10 sama oskuse protsent. Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 3), kuulamine → tunni 12 või 14 salvestis uuesti ilma tekstita, kirjutamine → sama sõnum parandatult, rääkimine → uus salvestus „Minu nädal”.'),
      hide(B.notice('015_d_notice', 'Mooduli kokkuvõte', ['Päev: **hommikul** ärkan, **õhtul** puhkan; ma **lähen**, **tulen**, **söön**', 'Kell: kell on **pool kolm**, **veerand neli**; **kella üheksast kuni viieni**', '**enne** kella kümmet, **pärast** tööd; tund **kestab** poolteist tundi', 'Kui tihti: **alati, tavaliselt, sageli, mõnikord, harva**, ei … **mitte kunagi**', 'Nädal: **esmaspäeval**, **nädalavahetusel**; **kõigepealt, siis, pärast seda**']), V5_CUT),
      hide(B.vocab('015_d_vocab', 'Uued sõnad', ['vaba aeg — свободное время', 'vara — рано', 'hilja — поздно', 'kiire — быстрый / занятый', 'lõuna — обед', 'tööpäev — рабочий день', 'hommikusöök — завтрак', 'puhkama — отдыхать', 'koristama — убирать']), V5_CUT),
      hide(B.truefalse('015_d_tf', 'Õige või vale?', 'Mõtle Oksana tekstile. Kas lause on õige või vale?', [['Oksana ärkab kell seitse.', false], ['Oksana sõidab kursusele bussiga.', true], ['Kursus on ka reedel.', false], ['Mia läheb magama kell üheksa.', true], ['Oksana läheb magama vara.', false]]), V5_DRILL),
      hide(B.clock('015_d_clock', 'Oksana kellaajad.', 'Kirjuta kellaaeg sõnadega.', [
        { time: '06:30', extra: '' }, { time: '07:30', extra: '' }, { time: '09:00', extra: '' }, { time: '13:00', extra: '' }, { time: '17:15', extra: 'veerand kuus' }, { time: '22:45', extra: 'kolmveerand üksteist' },
      ]), V5_CUT),
      hide(B.wordforms('015_d_forms', 'Kordame vorme.', 'Kirjuta sõna õiges vormis.', [
        ['minema', 'ma', 'lähen'], ['sööma', 'ta', 'sööb'], ['reede', 'millal?', 'reedel'], ['viis', 'kuni kella …', 'viieni'], ['üheksa', 'alates kella …', 'üheksast'], ['ujuma', 'käin …', 'ujumas'],
      ]), V5_DRILL),
      hide(B.transformation('015_d_trans', 'Ütle teisiti.', 'Kirjuta lause uue algusega.', [
        ['Ma ärkan kell seitse. (tavaliselt)', 'Tavaliselt …', 'Tavaliselt ma ärkan kell seitse.|Tavaliselt ärkan ma kell seitse.'],
        ['Pood on avatud 9–21.', 'Pood on avatud kella …', 'Pood on avatud kella üheksast kuni üheksani.|Pood on avatud kella üheksast üheksani.'],
        ['Ta suitsetab. (mitte kunagi)', 'Ta ei …', 'Ta ei suitseta mitte kunagi.|Ta ei suitseta kunagi.'],
        ['Ma söön. Ma lähen tööle. (kõigepealt … siis)', 'Kõigepealt …', 'Kõigepealt ma söön, siis lähen tööle.|Kõigepealt söön ma, siis lähen tööle.'],
        ['Film algab 18.30.', 'Film algab kell …', 'Film algab kell pool seitse.'], ['Tund kestab 90 minutit.', 'Tund kestab …', 'Tund kestab poolteist tundi.'],
      ]), V5_DRILL),
      hide(B.errorfix('015_d_fix', 'Paranda viga.', 'Leia igas lauses viga ja kirjuta lause uuesti.', [
        ['Hommikus ma ärkan vara.', 'Hommikul ma ärkan vara.'], ['Kell on pool seitsme.', 'Kell on pool seitse.'], ['Ma töötan kella üheksa kuni viis.', 'Ma töötan kella üheksast kuni viieni.'],
        ['Ma suitsetan mitte kunagi.', 'Ma ei suitseta mitte kunagi.'], ['Reedeel ma koristan.', 'Reedel ma koristan.'], ['Pärast see ma lähen koju.', 'Pärast seda ma lähen koju.'],
      ]), V5_DRILL),
      hide(B.gaps('015_d_gaps', 'Täida lüngad.', 'Pane igasse lünka üks sõna kastist.', [
        'Ma ärkan väga [vara], kell viis.', 'Ma lähen magama [hilja], kell üks öösel.', 'Täna on mul [kiire] päev, mul ei ole aega.', '[Lõuna] on kell kaksteist.', 'Minu [tööpäev] lõpeb kell viis.', '[Vabal ajal] ma loen raamatuid.',
      ], ['vara', 'hilja', 'kiire', 'Lõuna', 'tööpäev', 'Vabal ajal', 'õhtusöök', 'argipäev']), V5_DRILL),
      hide(B.wordorder('015_d_order', 'Pane lause kokku.', 'Pane sõnad järjekorda ja kirjuta Oksana lause.', ['Minu argipäev algab vara.', 'Kõigepealt ma teen hommikusöögi.', 'Reedel on mul vaba päev.', 'Tavaliselt ma lähen magama kell üksteist.']), V5_DRILL),
      hide(B.translation('015_d_tr', 'Tõlgi eesti keelde.', 'Tõlgi iga lause eesti keelde.', ['Мой рабочий день начинается в восемь.', 'Обед в двенадцать.', 'Я иногда хожу в сауну.', 'В субботу я сплю долго.', 'Сначала я убираю, потом отдыхаю.']), V5_CUT),
      hide(B.writing('015_d_write', 'Kordame kirjutamist.', 'Kirjuta 6–8 lauset oma argipäevast. Kasuta kellaaegu ja sagedussõnu.', [6, 8], ['kell', 'tavaliselt', 'kõigepealt', 'siis'], 2), V5_CUT),
    ],
    practice: [
      hide(B.tip('015_p_how', 'Kontroll: lugemine, kuulamine, keel (eksami vormis)', 'See leht on nagu Harno A2 eksami lugemine ja kuulamine. Tee kõik ilma abita. Kuulamisteksti loeb õpetaja kaks korda. Eesmärk on vähemalt 70%.', 'full'), V5_CUT),
      hide(B.reading('015_p_ad', 'Lugemine 2. Kuulutus.', 'Loe spordiklubi kuulutust ja vasta küsimustele.', 'Spordiklubi „Liikumine”',
        'Jooga toimub esmaspäeviti ja kolmapäeviti kell 18.00–19.00. Ujumine on teisipäeviti ja neljapäeviti hommikul kella seitsmest kuni kaheksani. Laupäeviti kell 10.00 on perede tund. Seal võimlevad emad ja isad koos lastega. Tund kestab 45 minutit. Klubi on avatud iga päev kella kuuest kuni kümneni õhtul. Pühapäeval on klubi avatud kella üheksast kuni kuueni. Klubis on ka saun. Saun on avatud õhtul alates kella viiest. Kuukaart maksab 35 eurot, üks kord 8 eurot. Esimene tund on tasuta. Palun tulge kümme minutit enne tunni algust. Registreeri klubi kodulehel või telefonil 5678 1234.',
        [['Mis päevadel on jooga?', 'esmaspäeviti ja kolmapäeviti|esmaspäeval ja kolmapäeval'], ['Mis kell on ujumine?', 'kella seitsmest kuni kaheksani|seitsmest kaheksani|7–8'], ['Kui kaua kestab perede tund?', '45 minutit|nelikümmend viis minutit'], ['Mis kellast mis kellani on klubi pühapäeval avatud?', 'kella üheksast kuni kuueni|üheksast kuueni|9–18'], ['Kui palju maksab kuukaart?', '35 eurot'], ['Millal tuleb kohale tulla?', 'kümme minutit enne tundi|10 minutit enne tunni algust']]), V5_CUT),
      hide(B.truefalse('015_p_tf', 'Lugemine 3. Õige või vale?', 'Loe spordiklubi kuulutust uuesti. Kas lause on õige?', [['Jooga on kaks korda nädalas.', true], ['Ujumine on õhtul.', false], ['Perede tund on laupäeviti.', true], ['Esimene tund maksab 8 eurot.', false], ['Pühapäeval on klubi avatud kella kuueni.', true]]), V5_DRILL),
      hide(B.cloze('015_p_cloze', 'Lugemine 4. Sõnum.', 'Loe sõnumit Olgale ja vali igasse lünka õige vorm.', 'Tere, Olga!', [
        'Ma käin nüüd spordiklubis {*kaks korda|kaks kord|kahe korda} nädalas. {*Esmaspäeviti|Esmaspäev|Esmaspäevast} käin ma joogas.',
        'Tund algab kell kuus ja kestab {*tund aega|tunni ajal|tundi aega}. Ujumas käin ma {*harva|alati|iga päev}, sest see on liiga vara.',
        'Ujumine on kella {*seitsmest|seitse|seitsmeni} hommikul. {*Pärast|Kell|Kuni} tööd olen ma väsinud, aga jooga aitab.',
        'Kas sa tuled {*laupäeval|laupäev|laupäevani} minuga perede tundi? See algab {*kell|kella|kellal} kümme.',
      ]), V5_DRILL),
      hide(B.listening('015_p_listen', 'Kuulamine 1. Teade bussijaamas.', 'Õpetaja loeb teate kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Tähelepanu! Buss Pärnusse väljub täna kell kolmveerand kaks.', 'Sõit kestab kaks ja pool tundi.', 'Buss on Pärnus kell veerand viis.', 'Bussis on tasuta internet.', 'Järgmine buss Pärnusse väljub kell pool kuus.',
      ], ['Buss sõidab [Pärnusse].', 'Buss väljub kell [kolmveerand kaks|13.45].', 'Sõit kestab [kaks ja pool] tundi.', 'Buss on Pärnus kell [veerand viis|16.15].', 'Järgmine buss väljub kell [pool kuus|17.30].']), V5_CUT),
      hide(B.listening('015_p_listen2', 'Kuulamine 2. Telefonikõne.', 'Liis helistab juuksurisse. Kuula kaks korda, kirjuta 1–2 sõna.', [
        '— Juuksur Mari, tere!', '— Tere! Siin Liis. Ma tahan aega juukselõikusele.', '— Kas reedel sobib? Meil on vaba aeg kell kümme.', '— Kahjuks reedel ma töötan. Kas laupäeval on aega?',
        '— Laupäeval oleme avatud kella kümnest kuni kaheni. Vaba aeg on kell pool üksteist.', '— Sobib. Kui kaua see kestab?', '— Umbes tund aega.',
      ], ['Reedel on vaba aeg kell [kümme|10].', 'Liis [töötab] reedel.', 'Laupäeval on juuksur avatud kella kümnest kuni [kaheni].', 'Liisi aeg on kell [pool üksteist|10.30].', 'Lõikus kestab umbes [tund aega|tund].']), V5_CUT),
      hide(B.gaps('015_p_mix', 'Keel. Viis punkti.', 'Kirjuta lünka sulgudes antud sõna või arv sõnaga.', [
        'Kell on [pool] kolm. (2.30)', 'Pood on avatud kella üheksast kuni [viieni]. (viis)', 'Ma ei suitseta [mitte kunagi]. (0%)', '[Esmaspäeval] on mul tund. (esmaspäev)', 'Ta [läheb] tööle kell kaheksa. (minema)',
      ]), V5_DRILL),
      hide(B.gaps('015_p_mix2', 'Keel. Veel viis punkti.', 'Pane sulgudes sõna õigesse vormi.', [
        'Ma käin [ujumas] kord nädalas. (ujuma)', 'Tule enne kella [kümmet]. (kümme)', '[Laupäeviti] ma koristan. (iga laupäev)', 'Me [sööme] õhtusööki kell seitse. (sööma)', 'Tund kestab [poolteist] tundi. (1,5)',
      ]), V5_DRILL),
      hide(B.errorfix('015_p_fix', 'Keel. Paranda viga.', 'Igas lauses on üks vormiviga. Paranda see.', [
        ['Ma lähe tööle kell kaheksa.', 'Ma lähen tööle kell kaheksa.'], ['Pood on avatud kella üheksa kuni viis.', 'Pood on avatud kella üheksast kuni viieni.'], ['Reedeel ma puhkan.', 'Reedel ma puhkan.'], ['Ta suitsetab mitte kunagi.', 'Ta ei suitseta mitte kunagi.'], ['Tund kestab poolteist tund.', 'Tund kestab poolteist tundi.'],
      ]), V5_DRILL),
      hide(B.wordorder('015_p_order', 'Keel. Pane lause kokku.', 'Sõnad on segamini. Kirjuta iga lause õiges järjekorras.', ['Jooga algab kell kuus õhtul.', 'Tavaliselt ma käin trennis reedeti.', 'Pärast tööd ma olen väsinud.', 'Buss väljub kell pool kuus.', 'Me ei suitseta mitte kunagi.']), V5_DRILL),
      hide(B.translation('015_p_tr', 'Keel. Tõlgi eesti keelde.', 'Kirjuta need laused eesti keeles.', ['Который час? Четверть пятого.', 'Я работаю с восьми до четырёх.', 'Я редко хожу в кино.', 'В субботу мы отдыхаем.', 'Сначала я ем, потом иду на работу.']), V5_CUT),
      hide(B.dictation('015_p_dict', 'Keel. Etteütlus.', 'Kuula ja kirjuta laused.', ['Kell on veerand viis.', 'Ma käin ujumas kaks korda nädalas.', 'Reedeti on mul vaba päev.', 'Tund kestab poolteist tundi.'], 4), V5_DRILL),
      hide(B.writing('015_p_write', 'Kirjutamine. Sõnum klubile.', 'Kirjuta spordiklubile 4–6 lauset: mis tundi tahad tulla ja millal.', [4, 6], ['tahan', 'kell', 'esmaspäeval'], 2), V5_CUT),
      hide(B.speaking('015_p_say', 'Rääkimine. Minu päev.', 'Õpetaja on eksamineerija. Vasta tema küsimustele täislausetega.', ['Mis kell te tavaliselt ärkate?', 'Mis kellast mis kellani te töötate või õpite?', 'Kui tihti te sporti teete?', 'Mida te teete nädalavahetusel?'], [60, 90]), V5_CUT),
    ],
    transfer: [
      hide(B.text('015_t_situation', 'Kontroll: kirjutamine ja rääkimine', 'Keelekursusel algab uus periood. Sofia ja Liis vaatavad uut nädalaplaani. Sina kirjutad oma päevakava ja nädala plaani ning räägid oma päevast. Õpetaja hindab, eesmärk on vähemalt 70%.'), V5_CUT),
      hide(B.listening('015_t_listen', 'Kuulamine. Uus tunniplaan.', 'Keelekooli juhataja räägib uuest tunniplaanist. Kuula kaks korda, täida lüngad.', [
        'Head õpilased! Uus tunniplaan algab esmaspäeval.', 'Tunnid on esmaspäeviti ja kolmapäeviti kella kuuest kuni pool kaheksani.', 'Neljapäeviti on vestlusklubi, see kestab tund aega.',
        'Reedel tunde ei ole.', 'Kontrolltöö on kahe nädala pärast, kolmapäeval.',
      ], ['Uus tunniplaan algab [esmaspäeval].', 'Tunnid on kella kuuest kuni [pool kaheksani|19.30].', 'Vestlusklubi on [neljapäeviti|neljapäeval].', 'Vestlusklubi kestab [tund aega|tund].', 'Kontrolltöö on [kolmapäeval].']), V5_CUT),
      hide(B.reading('015_t_read', 'Lugemine. Liisi sõnum.', 'Loe sõnumit ja vasta küsimustele.', 'Tere, Sofia!',
        'Kas sa nägid uut tunniplaani? Mulle sobib see väga. Esmaspäeval ja kolmapäeval olen ma vaba kella viiest. Neljapäeviti töötan ma raamatukogus kella kuueni. Vestlusklubi algab kell seitse, nii et ma jõuan. Kas me joome enne tundi koos kohvi? Kohvik keelekooli kõrval on avatud kella kaheksani. Ma söön seal tavaliselt lõunat. Kas Kati tuleb ka mõnikord kaasa? Ta on nii tore! Tunnid on nüüd hiljem, see on mulle hea. Ma ostsin juba uue vihiku ja pastaka. Kirjuta mulle, mis päev sulle sobib. Liis',
        [['Mis kellast on Liis esmaspäeval vaba?', 'kella viiest|viiest|17'], ['Kus Liis neljapäeviti töötab?', 'raamatukogus'], ['Mis kell algab vestlusklubi?', 'kell seitse|seitse|19'], ['Mida Liis tahab enne tundi teha?', 'koos kohvi juua|juua kohvi'], ['Mis kellani on kohvik avatud?', 'kella kaheksani|kaheksani|20']]), V5_CUT),
      hide(B.clock('015_t_clock', 'Kontrolli kellaaegu.', 'Kirjuta kellaaeg sõnadega.', [
        { time: '18:00', extra: '' }, { time: '19:30', extra: '' }, { time: '17:00', extra: '' }, { time: '19:00', extra: '' }, { time: '20:00', extra: '' }, { time: '16:45', extra: 'kolmveerand viis' },
      ]), V5_CUT),
      hide(B.table('015_t_day', 'Kirjutamine 1. Minu päevakava.', 'Kirjuta oma argipäeva päevakava.', 'Kell, Mida ma teen?', ['hommikul kell … | ', 'enne lõunat | ', 'lõuna ajal | ', 'pärastlõunal | ', 'õhtul | ', 'kell … lähen magama | ']), V5_DRILL),
      hide(B.planning('015_t_plan', 'Enne kirjutamist.', 'Kirjuta märksõnad oma nädala kohta.', ['Mida sa teed argipäeviti?', 'Kui tihti sa sporti teed või kursusel käid?', 'Mida sa teed nädalavahetusel?'], 2), V5_CUT),
      hide(B.letter('015_t_letter', 'Kirjutamine 2. Minu nädal.', 'Kirjuta sõbrale 70–90 sõna oma nädalast. Kasuta: kõigepealt, siis, pärast seda, aga.', 'Tere!', 'Kohtumiseni!', [70, 90]), V5_CUT),
      hide(B.writing('015_t_write', 'Kirjutamine 3. Sõnum.', 'Kirjuta Liisile 4–6 lauset: millal sa saad kohvikusse ja vestlusklubisse tulla.', [4, 6], ['kell', 'neljapäeval', 'pärast'], 2), V5_CUT),
      hide(B.speaking('015_t_say', 'Rääkimine 1. Minu päev.', 'Räägi oma tavalisest päevast umbes poolteist minutit.', ['Mis kell sinu päev algab ja lõpeb?', 'Mida sa teed hommikul, päeval ja õhtul?', 'Kui tihti sa sporti teed või sõpradega kohtud?', 'Mis on sinu nädala kõige kiirem päev?'], [60, 120]), V5_CUT),
      hide(B.rolecards('015_t_roles', 'Rääkimine 2. Kokkulepe.', 'Leppige kokku, millal te koos õpite.', 'Sinu nädal: E ja K tunnid 18–19.30, N töö kella kuueni, L vaba. Paku kaks aega ja ütle, kui kaua te õpite.', 'Sinu nädal: T ja N trenn kell seitse, R tööl hilja, L hommikul vaba. Vali aeg ja küsi, kus te kohtute.', ['Kas … kell … sobib?', 'Ma olen vaba alates …'], ['Kahjuks …, sest …', 'Kohtume … kell …']), V5_CUT),
      hide(B.rubric('015_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Kokku 70% = kontroll on sooritatud.', ['Päevakava on täidetud, kellaajad on õiged.', 'Nädala tekstis on 70–90 sõna ja vähemalt viis seosesõna.', 'Aeg ja sagedus on õiges vormis: kella …st, esmaspäeviti, harva.', 'Suuline tekst kestab umbes poolteist minutit.', 'Dialoogis lepitakse aeg kokku.']), V5_CUT),
      hide(B.selfcheck('015_t_self', ['Ma kirjutan oma päevakava ja nädala plaani.', 'Ma saan aru tunniplaanist ja sõnumist.', 'Ma räägin oma päevast poolteist minutit.', 'Ma lepin kokku aja.'], 'Moodul 3 on läbitud'), V5_CUT),
    ],
  },
}, {
  'a2-011': 'LUGU R→S', 'a2-012': 'RÄÄK L→S', 'a2-013': 'KIRJ R→W', 'a2-014': 'PROJ L→W', 'a2-015': 'EKS',
});
