// A2 course (A1 → A2 roadmap), module 1 „A2 lähtepunkt ja eneseinfo” (a2-001…005), stage A1+ (lessons 001–020).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md, the pilot of 2026-11-25) AND methodology v6 (docs/METHODOLOGY_V6.md,
// gates G14–G26, 2026-12-08), in the pattern of A2 modules 5–20, at A1+ size: texts 40–80 words, audio ≤ 75 s, writing
// 20–40 words, speech 20–45 s, instructions ≤ 12 words in plain words.
//   - every teaching lesson (002–004): ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; the teacher's plan in
//     minutes (lesson.teacherPage, printed in the teacher note of the lesson's first block); a pronunciation corner on the
//     Harjuta sheet (data.pronunciation: 002 õ, ä, ö, ü in names of places; 003 välted — lina / linna, sada / saada;
//     004 the letters of the alphabet — spelling a name); the rule box („Märka”, bold forms, one „Vene keeles … — eesti
//     keeles …” line) is produced by the Harjuta form task, whose hints are the dictionary form or a question word;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (003's true / false moved to Avasta); every Harjuta form task ends with „Sinu kord”;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 1”) → exit check (exitCheck: 30 s of speech, the main tasks are
//     spoken) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 002 roleplay (a new course-mate), 003 interview (the group poster), 004 infogap (the school's
//     list with hidden errors held by the teacher);
//   - spaced retrieval: the vocab blocks of 003 and 004 carry data.review (3 words of lessons 1–3, used again on the sheet);
//   - real network: 003's poster text goes to the course-mate, who answers (data.peerReply); 004's home task is the media
//     log („Minu eesti keele võrgustik”: one Estonian sign or notice the learner really saw); 002's message goes to the
//     learner's own teacher (module 1 only — from module 2 the teacher is no real addressee).
//   001 EKS   Placement diagnostic (one sheet, ~30 min, NO models: no rule, no word list, no ready phrases, no picture):
//             the learner's first attempt is the baseline and the module's COLD TASK (speaking about yourself, a message
//             to the teacher); its parallel is control 1 (005: a message to a new course-mate, a talk with the examiner).
//   002 KUUL  „Tere! Kes sa oled?” — the first evening of a new group (listening). Outcome: introduce yourself and interview
//             a new course-mate, choosing sina or teie. Grammar: olema, question words, sina ↔ teie.
//   003 AVAS  „Mida sa teed?” — a pensioner on her neighbours (reading). Outcome: describe people in the present tense with
//             a negative sentence (the picture „Meie maja”, Harno A2 speaking 1) and interview a partner for the group
//             poster; the partner reads the poster text and answers. Grammar: present tense and ei + stem.
//   004 PROB  „Minu andmed” — an official checks a learner's data on the phone (listening) and the school's list (ID cards,
//             reading). Outcome: give your data to a secretary, spell your name, find and correct the errors in the
//             school's list (hidden information). Grammar: months and dates (märtsis, 14. märtsil), spelling, e-mail.
//   005 EKS   Control 1 (one sheet, 45 min): reading, listening, writing and speaking, 10 points each; raw points, the Harno
//             scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; the parallel of 001.
// No continuing story (Sofia, Anna, Markus …) in this module; the people are invented and come from different places.
// Dictation (A2 keeps it): 002 and 004, five sentences each. Removed blocks stay in this file as hide(block, why) — ids and
// learners' answers are kept, and the practice engine (practice/engine/extract.js) still builds Harjuta items from their
// form tasks. The audit points of module 1 (audit-a2/lang-A.md, module 01: language 1–8, key 1–5, level 1–5) are fixed on
// the visible blocks and in the keys of the hidden ones. No new recordings and no new pictures: 003_p_picture keeps its
// picture (a2-003-harjuta-2).
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-01', course: 'a2', title: 'A2 lähtepunkt ja eneseinfo', level: 'A2', design: 'v2', template: 'v4' };

// one line for every block taken off the sheets by the v5 rewrite
const V5_CUT = 'v5 (2026-11-25): lehelt maha — tunni eelarve (60 min), üks sisend, tegelased, diagnostikas mudeleid ei ole';
const V5_DRILL = 'v5 (2026-11-25): drill Harjutasse — lehelt maha, ülesanded jäävad Harjuta harjutusteks';
const V6_CUT = 'v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), Harjuta = olukord + konstruktsioon, väljumine, kodutöö ja hääldusnurk tulid asemele';
// more fields on a block (v6 markers: taskType, support, stretch, review, pronunciation, peerReply, mediaLog, hiddenInfo)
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
// a recording is heard twice (methodV5.js G6); in the diagnostic and the control the player is locked
const twice = (block, lock = false) => ({ ...block, data: { ...block.data, plays: 2, ...(lock ? { lockPlays: true } : {}) } });
// a real addressee (methodV5.js G13): the learner sends the text to a real person
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// a check is one sheet with its own label (no „Avasta” subtitle)
const checkSheet = (label, subtitle) => ({ discover: { label, slot: 1, subtitle } });
const toAddressee = (block, who) => ({ ...block, data: { ...block.data, realAddressee: who } });
// the thresholds, named one way everywhere (METHODOLOGY_A2_V5.md §2.9)
const THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi, et eksamil oleks varu).';


// ---------------------------------------------------------------- the teacher's plans (minutes), one per lesson
const P001 = {
  goal: 'lähtepunkt ilma abita: õppija räägib endast, küsib õpetajalt, kuulab kolme lühikest tutvustust, loeb uue õppija teksti, valib 12 vormi ja kirjutab õpetajale 20–40 sõna. See on mooduli külm ülesanne; kontroll 1 (tund 5) on selle paralleel.',
  core: 'sissejuhatus: see ei ole hinne (2) → rääkimine 1: räägi endast (4) → rääkimine 2: küsi õpetajalt (3) → keel 1 ja 2 (6) → kuulamine 2× (6) → lugemine (5) → kirjutamine (6) → õpetaja täidab profiili (3).',
  short: 'rääkimine 1 ja 2 → kuulamine → lugemine → kirjutamine; keeleülesanded kodus (Harjuta), profiil pärast tundi.',
  alt: 'kui õppija ei loe veel ladina tähti kiiresti, loeb õpetaja lugemisteksti üks kord ette ja õppija vastab suuliselt (märgi profiili).',
  extra: 'õppija ütleb, mis oli kõige raskem, ja valib ühe asja, mida ta tahab tunnis 2 kõigepealt õppida.',
  errors: ['„Ma olen pärit Lätis” → Ma olen pärit Lätist (kust? -st)', '„Ma ei töötan” → Ma ei tööta (ei + tüvi)', '„Ma olen sündinud märts” → märtsis'],
};
const P002 = {
  goal: 'õppija saab aru uue rühma esimesest tunnist (nimi, päritolu, elukoht, keeled, töö), leiab sina- ja teie-vormid, küsib uuelt kursusekaaslaselt nime, päritolu, elukohta ja keeli ning tutvustab ennast; kodus kirjutab oma õpetajale sõnumi.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → kuulamine 2× (8) → leia reegel: sina või teie (5) → Märka (3) → küsimused sina või teie (6) → hääldusnurk: õ, ä, ö, ü (4) → etteütlus (4) → paaris: kes ma olen? (5) → UUS KURSUSEKAASLANE, rollimäng (10) → kodutöö (1) → väljumine: 30 s (3) → enesekontroll (2) = 57.',
  short: 'kuulamine → reegel → küsimused → rollimäng → väljumine; etteütlus, hääldus ja paaristöö koju (Harjuta).',
  alt: 'rühmas: õppijad käivad ringi ja küsitlevad kolme inimest; igaühe kohta üks lause tahvlile („Ahmed on pärit Süüriast.”).',
  extra: 'õppija tutvustab paarilist rühmale kolme lausega (Tema nimi on … Ta on pärit … Ta elab …).',
  errors: ['„Kust sa oled pärit Lätist?” → Kust sa pärit oled?', '„Mis on teie nimi?” õpetajale on õige; kursusekaaslasele „Mis su nimi on?”', '„Ma olen pärit Läti” → Lätist', '„Te elad” → te elate'],
};
const P003 = {
  goal: 'õppija loeb Malle juttu naabritest (kes kus elab, mida teeb ja mida ei tee), pöörab tegusõnu olevikus ja teeb eituse ei + tüvi, kirjeldab pilti „Meie maja” ning küsitleb paarilist rühma plakati jaoks; paariline loeb teksti ja vastab.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → lugemine (8) → õige või vale (3) → Märka (4) → olukorrad: töötan, ei tööta (6) → hääldusnurk: välted (4) → pilt: meie maja (5) → KÜSITLUS PLAKATI JAOKS (10) → tekst plakatile + paarilise vastus (6) → kodutöö (1) → väljumine: 30 s (3) → enesekontroll (2) = 58.',
  short: 'lugemine → Märka → olukorrad → küsitlus → plakat → väljumine; hääldus ja pilt koju (Harjuta).',
  alt: 'üks-ühele: õppija küsitleb õpetajat (õpetaja vastab välja mõeldud inimesena) ja kirjutab plakati tema kohta; õpetaja vastab plakatile kirjalikult.',
  extra: 'õppija kirjutab plakatile ühe lause ka enda kohta: mida ma teen ja mida ma ei tee.',
  errors: ['„Ta ei töötab” → Ta ei tööta', '„Ma ei olen” → Ma ei ole', '„Nad elab” → Nad elavad', '„Ma rääkin” → Ma räägin (tüvi muutub)'],
};
const P004 = {
  goal: 'õppija kuulab ametniku kõnest välja nime tähthaaval, sünniaja ja numbrid, loeb isikukaarte, ütleb ja kirjutab kuupäevi (märtsis, 14. märtsil), ütleb nime tähthaaval ning parandab sekretäriga oma andmed (varjatud vead); kirjutab keelekoolile sõnumi.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → kõne 2× (8) → isikukaardid (5) → Märka (3) → olukorrad: kuupäevad (5) → hääldusnurk: tähed (4) → etteütlus (4) → ankeet (5) → VALED ANDMED, varjatud infoga (10) → sõnum keelekoolile (6) → kodutöö (1) → väljumine: 30 s (2) → enesekontroll (2) = 61.',
  short: 'kõne → isikukaardid → Märka → kuupäevad → valed andmed → väljumine; etteütlus, ankeet ja sõnum koju (Harjuta).',
  alt: 'päris dokument: õppija täidab mõne päris eestikeelse ankeedi paberil (raamatukogu, spordiklubi) — ainult oma nimi, sünniaeg ja kontakt.',
  extra: 'õppija ütleb ka oma aadressi ja postiindeksi ning paariline kirjutab need üles.',
  errors: ['„Ma olen sündinud 14. märts” → 14. märtsil', '„märtsil” (ilma kuupäevata) → märtsis', '„e-post: … at …” → ätt, punkt', 'tähthaaval: i ja e segi (I = ii, E = ee)'],
};
const P005 = {
  goal: 'kontroll ilma abita: lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti; õppija võrdleb tulemust lähtepunktiga (tund 1).',
  core: 'sissejuhatus (2) → lugemine 1 ja 2 (8) → kuulamine 1 ja 2, kumbki 2× (10) → kirjutamine (10) → rääkimine, üks-ühele (5) → tulemus ja võrdlus (5) → hindamine pärast tundi (5) = 45.',
  short: 'sama, rääkimine eraldi 5 minutiga järgmise tunni alguses.',
  alt: 'kui õppija on rühmas, räägib ta eksamineerijaga eraldi; teised teevad samal ajal kirjutamist.',
  extra: 'õppija kirjutab ühe lause: mis läks paremini kui tunnis 1.',
  errors: ['punktid toorpunktidena ja protsentidena segi: võrdle protsente', 'osa 0 punkti → ükski osa ei tohi olla 0 punkti'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 001 placement diagnostic: one sheet, no models
  'a2-001': {
    title: 'Lähtepunkt: mida ma juba oskan?',
    assessment: true,
    // methodV5.js: an A2 placement diagnostic (one sheet, ≤ 10 blocks, ~30 min, no models before the learner's answer)
    placement: true,
    phases: checkSheet('Lähtepunkt', 'Ilma abita: rääkimine, kuulamine, lugemine, keel ja kirjutamine (umbes 30 min)'),
    canDo: 'Ma näitan ilma abita, mida ma juba oskan: räägin endast, küsin, kuulan, loen ja kirjutan õpetajale lühikese sõnumi.',
    teacherPage: P001,
    discover: [
      B.text('001_d_start', 'Lähtepunkt', 'Mida sa juba oskad? Sa töötad üksi, 30 minutit. Sõnaraamatut ei ole. See ei ole hinne. Tunnis 5 teed sarnase töö. Siis sa näed, mida sa õppisid.'),
      teach(B.table('001_d_profile', 'Minu lähtepunkt.', 'Need on lehe osad. Lõpus kirjutab õpetaja punktid.', 'Osa, Punktid, Mida harjutada?', [
        'Rääkimine: räägin endast (0–6) |  | ',
        'Rääkimine: küsin (0–4) |  | ',
        'Kuulamine (0–6) |  | ',
        'Lugemine (0–6) |  | ',
        'Keel (0–12) |  | ',
        'Kirjutamine (0–6) |  | ',
      ]), `${planNote(P001)}\n\nÕpetajale: kirjutamine 0–6 = sisu 0–4 (üks punkt iga punkti eest) + keel 0–2. Keeleülesannete võtmes on iga vastuse juures tund, kus seda harjutatakse (2: olema, küsisõnad, sina ja teie; 3: olevik ja eitus; 4: kuupäevad ja andmed). Lähtepunkt ei ole hinne. Tunni 5 kontrollis on samad neli oskust, igaüks 10 punkti: võrdle protsente, mitte toorpunkte. Kirjuta profiil õpilase kaardile. See leht on mooduli külm ülesanne: kontrolli 1 (tund 5) kirjutamine ja rääkimine on selle paralleel.`),
      half(teach(tag(B.speaking('001_d_cold', 'Rääkimine 1. Räägi endast.', 'Räägi õpetajale endast, nii palju kui oskad. Abi ei ole.', [
        'Kes sa oled? Räägi endast.',
      ], [35, 60]), { task: 'S01', level: 4 }),
      'Külm ülesanne (enne õppimist, ilma toeta). Ära aita, ära paranda, ära anna näidist ega lisaküsimusi. Märgi õpilase kaardile 0–2 punkti kolmel real: 1) sisu: nimi, päritolu, elukoht, keeled; 2) olema-vormid (ma olen, ma ei ole); 3) mitu seotud lauset. Kokku 6 punkti. Hoia märkmed alles: tunni 5 rääkimisülesanne on paralleelne.')),
      half(teach(tag(B.speaking('001_d_ask', 'Rääkimine 2. Küsi õpetajalt.', 'Küsi õpetajalt: nimi, päritolu, elukoht, keeled. Vali ise sina või teie.', [
        'Neli küsimust õpetajale.',
      ], [35, 60]), { task: 'S05', level: 3 }),
      'Õpetaja vastab lühidalt ja ei ütle küsimusi ette. Märgi 0–4 punkti: üks punkt iga arusaadava küsimuse eest. Pane kirja, kas õpilane valis sina või teie — tund 2 algab sellest.')),
      half(why(B.choice('001_p_answer', 'Keel 1. Küsimus ja vastus.', 'Vali küsimusele sobiv vastus. (6 punkti)', [
        ['Kust te pärit olete?', 'Ma olen pärit Lätist.', 'Ma elan Lätis.', 'Ma olen 22.'], ['Kus Liene elab?', 'Mustamäel.', 'Mustamäelt.', 'Viis aastat.'],
        ['Kui vana su poeg on?', 'Ta on kaheksa.', 'Kaheksandal mail.', 'Koolis.'], ['Mis keeli Olga räägib?', 'Vene ja inglise keelt.', 'Vene keeles.', 'Venemaalt.'],
        ['Miks Taras õpib eesti keelt?', 'Sest ta elab Eestis.', 'Eesti keelt.', 'Õhtuti.'], ['Mis teie nimi on?', 'Liene.', 'Lätist.', 'Üliõpilane.'],
      ], 'full', 'g_notice'), [
        'Kust? → päritolu: Lätist (-st). Tund 2.',
        'Kus? → koht: Mustamäel. Tund 2.',
        'Kui vana? → vanus: (Ta on) kaheksa. Ka „Kaheksa-aastane.” Tund 2.',
        'Mis keeli? → vene ja inglise keelt. Tund 2.',
        'Miks? → põhjus: sest … Tund 2.',
        'Mis teie nimi on? → nimi. Tund 2.',
      ])),
      half(why(B.choice('001_d_forms', 'Keel 2. Vali õige vorm.', 'Vali lausesse õige vorm. Ära kasuta abi. (6 punkti)', [
        ['Ma … pärit Lätist.', 'olen', 'on', 'oled'],
        ['Kas te … Tallinnas?', 'elate', 'elad', 'elab'],
        ['Ta ei … praegu, ta õpib.', 'tööta', 'töötab', 'töötan'],
        ['Me … koos eesti keelt.', 'õpime', 'õpib', 'õppima'],
        ['Nad … vene ja eesti keelt.', 'räägivad', 'räägib', 'räägime'],
        ['Ma olen sündinud …', 'märtsis', 'märts', 'märtsi'],
      ], 'full', 'g_notice'), [
        'olema: ma olen. Tund 2.',
        'teie-vorm: te elate. Tund 2.',
        'eitus: ei + tüvi (ei tööta). Tund 3.',
        'olevik: me õpime. Tund 3.',
        'olevik: nad räägivad. Tund 3.',
        'Mis kuus? → märtsis (-s). Tund 4.',
      ])),
      twice(tag(B.examListen('001_p_listen', 'Kuulamine. Kolm õppijat.', 'Kolm õppijat räägivad endast. Kuulad kaks korda. Vali õige vastus. (6 punkti)', 'choice', [
        'Olga: Tere! Minu nimi on Olga. Ma olen 34 aastat vana.',
        'Olga: Ma olen pärit Narvast, aga elan Tallinnas, Lasnamäel.',
        'Olga: Ma olen raamatupidaja. Minu kolleegid on eestlased.',
        'Olga: Vabal ajal ma loen ja käin ujumas.',
        'Taras: Tere! Mina olen Taras. Ma olen pärit Ukrainast, Lvivist.',
        'Taras: Ma olen programmeerija. Tööl räägin ma inglise keelt.',
        'Taras: Eesti keelt õpin ma, sest mu tütar käib eesti lasteaias.',
        'Taras: Ma elan Tallinnas juba kaks aastat.',
        'Liene: Tere! Minu nimi on Liene. Ma olen pärit Lätist, Riiast.',
        'Liene: Ma olen üliõpilane ja õpin Tallinna ülikoolis.',
        'Liene: Minu emakeel on läti keel. Ma räägin ka vene keelt.',
        'Liene: Vabal ajal ma joonistan ja käin kinos.',
      ], [
        ['Kus Olga praegu elab?', 'Lasnamäel', 'Narvas', 'Mustamäel'],
        ['Mis tööd Olga teeb?', 'Ta on raamatupidaja.', 'Ta on õpetaja.', 'Ta on programmeerija.'],
        ['Mis keelt räägib Taras tööl?', 'inglise keelt', 'eesti keelt', 'ukraina keelt'],
        ['Miks Taras õpib eesti keelt?', 'Tema tütar käib eesti lasteaias.', 'Ta töötab eesti firmas.', 'Tema naine on eestlane.'],
        ['Kus Liene õpib?', 'Tallinna Ülikoolis', 'keelekoolis Riias', 'Lasnamäe koolis'],
        ['Mis on Liene emakeel?', 'läti keel', 'vene keel', 'eesti keel'],
      ]), { task: 'L01' }), true),
      tag(B.reading('001_d_read', 'Lugemine. Uus õppija.', 'Loe uue õppija tutvustust. Vasta 1–3 sõnaga. (6 punkti)', 'Tere, mina olen Nadia!',
        'Tere! Minu nimi on Nadia. Ma olen 31 aastat vana. Ma olen pärit Moldovast, aga elan nüüd Tartus. Ma töötan apteegis. Minu emakeel on rumeenia keel. Ma räägin ka vene ja inglise keelt.\n\nEesti keelt ma veel hästi ei räägi. Aga tööl on see väga vajalik, sest kliendid räägivad eesti keelt. Minu mees on eestlane. Meie poeg on kolm aastat vana. Ta käib eesti lasteaias. Kodus räägime kolmes keeles. Õhtuti õpin ma eesti keelt internetis. Ma tahan rääkida eesti keeles ka poes ja arsti juures.',
        [['Kust Nadia pärit on?', 'Moldovast'], ['Kus Nadia praegu elab?', 'Tartus'], ['Kus Nadia töötab?', 'apteegis'], ['Mis on Nadia emakeel?', 'rumeenia keel|rumeenia'], ['Kus on eesti keel Nadiale väga vajalik?', 'tööl|tööl on see vajalik|apteegis|tööl, apteegis'], ['Mitmes keeles Nadia pere kodus räägib?', 'kolmes|kolmes keeles|3']]), { task: 'R15' }),
      tag(B.examWriting('001_d_note', 'Kirjutamine. Sõnum õpetajale.', 'Kirjuta õpetajale 20–40 sõna, kõigist neljast punktist. (6 punkti)', 'teade', {
        situation: 'Sa alustad eesti keele kursust. Õpetaja palub kõigil endast kirjutada.',
        points: ['kes sa oled ja kust sa pärit oled', 'kus sa elad ja mida sa teed', 'mis keeli sa räägid', 'miks sa õpid eesti keelt'],
        words: [20, 40],
      }), { task: 'W02' }),
      hide(B.review('001_d_review', ['Mis eesti sõnu sa juba tead? Ütle viis sõna.', 'Mida sa oskad eesti keeles öelda: tere, aitäh, …?', 'Kus sa kuuled või loed eesti keelt iga päev?']), V5_DRILL),
      hide(B.text('001_d_goal', '1. peatükk · Uus algus Tallinnas', 'Selles peatükis alustab Sofia uut elu Tallinnas ja otsib eesti keele kursust. Keelekoolis Sõna on Anna juba vastuvõtus: ta tutvustab ennast Liisile. Peatüki lõpus oskad sina teha sama neljas päris olukorras: tutvustada ennast, küsida või paluda korrata, täita lihtsat ankeeti ja alustada lühikest vestlust uues rühmas. Vaata pilti: mida Anna ütleb esimesena ja mida Liis võib temalt küsida?'), V5_CUT),
      hide(tag(B.reading('001_d_message', 'Sofia esimene sõnum Tallinnast.', 'Arva pealkirja järgi, millest Sofia kirjutab. Siis loe ja vasta lühidalt.', 'Tere, ema! Ma olen kohal!',
        'Tere, ema! Ma olen nüüd Tallinnas. Lend oli pikk, aga hea. Jaan, Oskar ja Mia olid lennujaamas. Mia on väga armas. Ta on viis aastat vana ja räägib palju. Oskar on kaheksa. Ta mängib jalgpalli ja räägib ainult jalgpallist. Kadri oli tööl, aga õhtul sõime kõik koos.\n\nMinu tuba on Mustamäel. Tuba on väike, aga hele. Korteri omanik on Malle. Ta on pensionär ja väga lahke. Korteris elab ka üliõpilane Grete. Ta õpib ülikoolis ja räägib kiiresti.\n\nMa ei tööta veel. Esmaspäeval lähen linnaosa valitsusse. Seal registreerin oma elukoha. Siis otsin eesti keele kursust. Ma tahan aasta pärast teha A2 eksami. Ma tahan Eestis elada ja töötada eesti keeles. Praegu oskan ma öelda ainult lihtsaid lauseid.\n\nKas sa tuled varsti Tallinna? Kirjuta mulle! Kallistan, Sofia',
        [['Kas sinu arvamus oli õige? Millest Sofia kirjutab?', 'uuest elust Tallinnas|Tallinnast ja uuest kodust|oma uuest elust'], ['Kes olid lennujaamas?', 'Jaan, Oskar ja Mia|Jaan ja lapsed'], ['Kus on Sofia tuba?', 'Mustamäel'], ['Kes on Malle?', 'korteri omanik|pensionär'], ['Kuhu Sofia esmaspäeval läheb?', 'linnaosa valitsusse'], ['Mida Sofia tahab aasta pärast teha?', 'A2 eksami|teha A2 eksami'], ['Miks Sofia õpib eesti keelt?', 'ta tahab Eestis elada ja töötada|tahab Eestis elada ja töötada eesti keeles']]), { task: 'R13' }), V5_CUT),
      hide(B.listening('001_d_airport', 'Lennujaamas.', 'Jaan tuleb Sofiale lennujaama vastu. Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Jaan: Sofia! Siin me oleme! Tere tulemast Tallinna!',
        'Sofia: Tere, Jaan! Ma olen nii rõõmus!',
        'Jaan: Need on minu lapsed. See on Oskar, ta on kaheksa.',
        'Oskar: Tere, tädi Sofia! Mina olen Oskar.',
        'Sofia: Tere, Oskar! Ja kes sina oled?',
        'Mia: Mina olen Mia. Ma olen viis aastat vana.',
        'Sofia: Väga tore! Aga kus Kadri on?',
        'Jaan: Kadri on tööl. Ta on arst ja töötab haiglas.',
        'Mia: Tädi Sofia, kus sa nüüd elad?',
        'Sofia: Ma elan Tallinnas, Mustamäel. Ma üürin seal tuba.',
        'Oskar: Kas sa räägid eesti keelt?',
        'Sofia: Natuke. Ma räägin saksa, inglise ja vene keelt. Eesti keelt ma alles õpin.',
        'Jaan: Hea küll, lähme! Auto on parklas ja Muki ootab autos.',
      ], ['Oskar on [kaheksa|8] aastat vana.', 'Mia on [viis|5] aastat vana.', 'Kadri on [arst].', 'Kadri töötab [haiglas].', 'Sofia elab Tallinnas, [Mustamäel].', 'Sofia räägib saksa, inglise ja [vene] keelt.', 'Eesti keelt Sofia alles [õpib].', 'Koer Muki ootab [autos].']), V5_CUT),
      hide(B.notice('001_d_notice', 'Märka: olema ja küsisõnad', ['ma **olen** · sa **oled** · ta **on** · me **oleme** · te **olete** · nad **on**', 'Eitus: ma **ei ole**, sa **ei ole**, ta **ei ole**', 'Kust? → Narva**st**, Läti**st** · Kus? → Tallinna**s**, Mustamäe**l**', '**Kes?** inimene · **Mis?** asi · **Kus?** koht · **Kust?** päritolu · **Kui vana?** vanus · **Miks?** põhjus'], 'full'), V5_CUT),
      hide(B.table('001_d_questions', 'Küsisõnad.', 'Kirjuta küsisõna. Vaata vastust.', 'Küsimus, Vastus', [
        '[Kes] see poiss on? | See on Oskar.', '[Mis] su nimi on? | Minu nimi on Mia.', '[Kui vana] sa oled? | Ma olen viis aastat vana.', '[Kust] sa pärit oled? | Ma olen pärit Lätist.',
        '[Kus] sa elad? | Ma elan Mustamäel.', '[Mis keeli] sa räägid? | Ma räägin saksa ja vene keelt.', '[Miks] sa õpid eesti keelt? | Sest ma elan Eestis.', '[Millal] kursus algab? | Kursus algab esmaspäeval.',
      ], 'g_notice'), V5_DRILL),
      hide(B.vocab('001_d_vocab', 'Tunni sõnad.', ['nimi — имя', 'aastat vana — ... лет (о возрасте)', 'pärit — родом', 'keel — язык', 'emakeel — родной язык', 'kursus — курс', 'küsimus — вопрос', 'vastus — ответ', 'tutvuma — знакомиться', 'tere tulemast — добро пожаловать']), V5_CUT),
      hide(teach(tag(B.speaking('001_d_retell', 'Sofia esimene päev.', 'Jutusta Sofia lugu kuulajale kaks korda: esimest korda 90, siis 60 sekundit.', ['Kes tuli Sofiale lennujaama vastu?', 'Kes on Oskar ja Mia?', 'Kus Sofia elab ja kes on Malle?', 'Mida Sofia esmaspäeval teeb?', 'Mida Sofia aasta pärast tahab?'], [60, 90], ['Sofia tuli…', 'Tema tuba on…', 'Esmaspäeval läheb ta…']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda, õpetaja hoiab aega. Teisel korral on aega vähem — lugu tuleb sujuvamalt, laused jäävad samaks.'), V5_CUT),
      hide(teach(tag(B.speaking('001_d_say', 'Intervjuu.', 'Küsi paariliselt tabeli küsimusi. Siis ütle, mida sa temast teada said.', ['Mis su nimi on ja kui vana sa oled?', 'Kust sa pärit oled?', 'Kus sa praegu elad?', 'Mis keeli sa räägid? Mis on sinu emakeel?', 'Miks sa õpid eesti keelt?'], [60, 120], ['Minu nimi on…', 'Ma olen pärit …-st.', 'Ma elan …-s.', 'Tema nimi on… Ta elab…']), { task: 'S09' }),
        'Üks-ühele: õpetaja küsib tabeli küsimusi, õpilane vastab täislausega. Siis küsib õpilane ja ütleb lõpus kolme lausega, mida ta õpetajast teada sai.'), V5_CUT),
      hide(B.writing('001_d_write', 'Minu kaart.', 'Kirjuta 4–5 lauset, mida õpetaja saab sinust teada: nimi, päritolu, elukoht, keeled ja üks põhjus, miks õpid eesti keelt.', [4, 5], ['Minu nimi on…', 'Ma olen pärit…', 'Ma elan…', 'Ma õpin eesti keelt, sest…'], 3), V5_CUT),
    ],
    practice: [
      hide(B.manymatch('001_p_signs', 'Sildid lennujaamas.', 'Kuhu sa lähed? Ühenda olukord ja silt.', [
        'Sa tahad oma kohvrit.', 'Sa näitad oma passi.', 'Sa lähed lennukile.', 'Sa tahad taksoga linna sõita.', 'Sa tahad bussiga kesklinna sõita.', 'Sa tahad kohvi juua.', 'Sa otsid tualetti.', 'Sinu kott ei tulnud lennukist.',
      ], ['Pagas', 'Passikontroll', 'Väljumine', 'Takso', 'Bussipeatus', 'Kohvik', 'WC', 'Kadunud pagas'], 'full', 'g_vocab'), V5_DRILL),
      hide(B.transformation('001_p_ask', 'Kirjuta küsimus.', 'Vastus on antud. Kirjuta küsimus antud sõnaga.', [
        ['Minu nimi on Taras.', 'Mis …?', 'Mis su nimi on?|Mis sinu nimi on?|Mis teie nimi on?'],
        ['Ma olen pärit Ukrainast.', 'Kust …?', 'Kust sa pärit oled?|Kust sa oled pärit?|Kust te pärit olete?|Kust te olete pärit?'],
        ['Ma elan Lasnamäel.', 'Kus …?', 'Kus sa elad?|Kus te elate?'],
        ['Ma olen 34 aastat vana.', 'Kui …?', 'Kui vana sa oled?|Kui vana te olete?'],
        ['Ma räägin läti ja vene keelt.', 'Mis keeli …?', 'Mis keeli sa räägid?|Mis keeli te räägite?'],
        ['Minu emakeel on läti keel.', 'Mis …?', 'Mis on sinu emakeel?|Mis su emakeel on?|Mis on teie emakeel?'],
        ['Ma õpin eesti keelt, sest mu tütar käib eesti lasteaias.', 'Miks …?', 'Miks sa õpid eesti keelt?|Miks te õpite eesti keelt?'],
        ['See on minu õpetaja Maret.', 'Kes …?', 'Kes see on?|Kes see naine on?'],
      ]), V5_DRILL),
      hide(B.cloze('001_p_cloze', 'Kiri keelekoolile.', 'Loe Sofia kirja. Vali igasse lünka üks sõna.', 'Registreerimine kursusele', [
        'Tere! Minu {*nimi|nime|nimes} on Sofia Mets. Ma olen 27 aastat {*vana|vanad|vanus}. Ma {*elan|elab|elame} Tallinnas, Mustamäel.',
        '',
        'Ma elasin kaheksa aastat Saksamaal, Berliinis. Seal töötasin ma kontoris. Minu töökeel oli saksa ja inglise keel. Nüüd otsin tööd Tallinnas, sest minu vend ja tema pere elavad siin. Ma {*räägin|räägib|rääkima} saksa, inglise ja vene keelt. Eesti keelt ma {*oskan|oskab|oskama} veel natuke.',
        '',
        'Ma tahan õppida A2 kursusel. Kas kursus on {*õhtul|õhtu|õhtust}? Päeval ma {*otsin|otsib|otsima} tööd. Kas tunnid on Mustamäel või kesklinnas? Kas enne kursust on test? Kui palju kursus maksab? Mul on kaks küsimust veel. Kas kursusel on palju inimesi? Kas ma saan maksta kahes osas, septembris ja oktoobris?',
        '',
        'Palun {*vastake|vasta|vastama} e-postiga. Aitäh! Sofia Mets',
      ], 'g_vocab'), V5_DRILL),
      hide(tag(B.speaking('001_p_why', 'Eesti keel ja mina.', 'Vasta küsimustele ja põhjenda iga vastust sõnaga sest.', ['Miks sa õpid eesti keelt?', 'Kus sa eesti keelt juba kasutad?', 'Mis on eesti keeles lihtne?', 'Mis on eesti keeles raske?', 'Mis keelt sa räägid kõige rohkem? Miks?'], [60, 120], ['Ma õpin eesti keelt, sest…', 'Lihtne on…, sest…', 'Raske on…']), { task: 'S11' }), V5_CUT),
      hide(tag(B.writing('001_p_write', 'Minu kaart.', 'Kirjuta 7–10 lauset, mida uus kursusekaaslane saab sinust teada. Lisa üks lause oma töö või õppimise ja üks lause vaba aja kohta. Seejärel loe tekst üle ja paranda vähemalt üks lause.', [7, 10], ['Minu nimi on…', 'Ma olen pärit…', 'Ma elan…', 'Ma räägin…', 'Ma õpin eesti keelt, sest…', 'Vabal ajal ma…'], 2), { task: 'W10' }), V5_CUT),
    ],
    transfer: [
      hide(B.text('001_t_sit', 'Vestlus keelekoolis', 'Sofia leidis kursuse: Keelekool Sõna. Enne kursust on kõigil lühike vestlus õpetajaga. Õpetaja tahab teada, mida sa juba oskad. Siis ütleb ta, mis kursus sulle sobib. Täna on sinu vestlus.'), V5_CUT),
      hide(B.insertion('001_t_mail', 'Keelekooli kutse.', 'Loe keelekooli kirja. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Kutse vestlusele', [
        'Tere, Sofia! Aitäh, et kirjutasite Keelekoolile Sõna. Meie A2 kursus algab 15. septembril. [[Enne kursust on lühike vestlus õpetajaga.]] Teie vestlus on neljapäeval kell 17.30, ruumis 204. See kestab umbes 15 minutit ja on tasuta.',
        '',
        'Õpetaja Maret küsib teilt lihtsaid küsimusi. Kes te olete? Kust te pärit olete? Kus te elate ja mida te teete? Miks te õpite eesti keelt? [[Vastake rahulikult ja täislausega.]] Viga ei ole probleem.',
        '',
        '[[Kui te ei saa aru, paluge korrata.]] Te võite ka ise küsida, kui midagi on raske. Pärast vestlust ütleb õpetaja, mis kursus teile sobib. Palun võtke kaasa ID-kaart või pass ja pastakas. Vestluse lõpus kirjutate lühikese teksti endast.',
        '',
        '[[Keelekool asub Narva maanteel 7, teisel korrusel.]] Uks on maja taga, parkla kõrval. Kui aeg ei sobi, helistage meile numbril 5123 4567.',
        '',
        'Pärast vestlust kirjutage meile lühike kiri. [[Kirjutage, kas kursus ja kellaaeg teile sobivad.]] Kohtumiseni! Keelekool Sõna',
      ], ['Sofia elab Mustamäel koos Malle ja Gretega.']), V5_CUT),
      hide(B.planning('001_t_plan', 'Enne vestlust.', 'Kirjuta märksõnad: mida sa õpetajale ütled?', ['Kes ma olen ja kui vana ma olen?', 'Kust ma pärit olen ja kus ma elan?', 'Mis keeli ma räägin?', 'Mida ma teen: töötan või õpin?', 'Miks ma õpin eesti keelt?', 'Mida ma tahan õpetajalt küsida?'], 2), V5_CUT),
      hide(teach(tag(B.rolecards('001_t_roles', 'Vestlus õpetajaga.', 'A on õpetaja Maret, B on uus õppija. Siis vahetage.',
        'Oled õpetaja Maret. Küsi vähemalt kuus küsimust: nimi, vanus, päritolu, elukoht, keeled, töö, põhjus.', 'Oled uus õppija. Vasta täislausega. Kui sa ei saa aru, palu korrata.',
        ['Mis teie nimi on?', 'Kust te pärit olete?', 'Miks te õpite eesti keelt?'], ['Minu nimi on…', 'Vabandust, palun korrake!', 'Ma õpin eesti keelt, sest…']), { task: 'S01' }), 'Üks-ühele: õpetaja on Maret ja küsib; õpilane vastab plaani järgi. Siis küsib õpilane õpetajalt samu küsimusi.'), V5_CUT),
      hide(tag(B.speaking('001_t_say', 'Minu lugu.', 'Salvesta kodus kaks korda: kõigepealt plaaniga, siis ilma märkmeteta ja kiiremini.', ['Kes sa oled ja kust sa pärit oled?', 'Kus ja kellega sa elad?', 'Mida sa teed?', 'Mis keeli sa räägid?', 'Mida sa eesti keeles juba oskad?'], [40, 60], ['Ma olen…', 'Ma elan … koos…', 'Eesti keeles ma oskan…']), { task: 'S15', fluency: true }), V5_CUT),
      hide(tag(B.examWriting('001_t_letter', 'Vastus keelekoolile.', 'Kirjuta keelekoolile 40–60 sõna. Kirjuta kõigist neljast punktist.', 'vastus', {
        situation: 'Keelekool Sõna kutsus sind vestlusele. Pärast vestlust kirjutad neile lühikese vastuse.',
        points: ['Kes sa oled: nimi, vanus, kust sa pärit oled?', 'Kus sa elad ja mida sa teed?', 'Kas kursus ja kellaaeg sulle sobivad?', 'Küsi üks küsimus kursuse kohta.'],
        words: [40, 60], opening: 'Tere!', closing: 'Lugupidamisega',
      }), { level: 4, main: true }), V5_CUT),
      hide(B.rubric('001_t_rubric', 'Kas vestlus ja kiri õnnestusid?', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Vestluses vastab õpilane täislausega vähemalt kuuele küsimusele.', 'Kui õpilane ei saa aru, palub ta korrata.', 'Kirjas on kõik neli punkti, tervitus ja lõpp.', 'Olema ja tegusõnad on õiges vormis.']), V5_CUT),
      hide(B.selfcheck('001_t_self', ['Ma räägin endast 5–6 lausega.', 'Ma küsin teiselt nime, päritolu ja elukohta.', 'Ma palun korrata, kui ma ei saa aru.', 'Ma kirjutan keelekoolile lühikese kirja.'], 'Tund 1 on läbitud'), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 002 listening: the first evening of a new group
  'a2-002': {
    title: 'Tere! Kes sa oled?',
    canDo: 'Ma tutvustan ennast uues rühmas, küsin uuelt kursusekaaslaselt nime, päritolu, elukohta ja keeli ning valin sina või teie.',
    teacherPage: P002,
    discover: [
      teach(B.review('002_d_hook', [['Mis su nimi on ja kust sa pärit oled? Vasta ilma märkmeteta.', 'a2-001'], ['Mis keeli sa räägid?', 'a2-001'], 'Mida sa küsid uuelt inimeselt? Ütle kaks küsimust.']), planNote(P002)),
      tag(B.vocab('002_d_vocab', 'Tunni sõnad.', ['nimi — имя', 'pärit olema — быть родом', 'elama — жить', 'keel — язык', 'rääkima — говорить', 'õppima — учиться', 'rühm — группа', 'õpetaja — учитель', 'sina / teie — ты / вы', 'meeldiv tutvuda — приятно познакомиться']),
        { topic: ['kursusekaaslane', 'kursusekaaslasele', 'kursusekaaslaselt', 'kursusekaaslasest', 'sina-vormis', 'teie-vormis', 'araabia', 'alles', 'nimesilt', 'kokk', 'restoranis', 'Süüriast', 'Riiast', 'Lätist', 'korrake', 'korda'] }),
      twice(tag(B.listening('002_d_first', 'Esimene õhtu.', 'Uue rühma esimene tund. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Õpetaja: Tere õhtust! Mina olen Kersti, teie õpetaja. Palun öelge oma nimi.',
        'Ahmed: Tere! Minu nimi on Ahmed. Ma olen pärit Süüriast. Ma elan Pärnus.',
        'Õpetaja: Väga tore, Ahmed. Mis keeli te räägite?',
        'Ahmed: Ma räägin araabia ja inglise keelt. Eesti keelt ma alles õpin.',
        'Õpetaja: Aitäh! Ja kes teie olete?',
        'Liene: Mina olen Liene. Ma olen pärit Lätist, Riiast. Ma olen üliõpilane.',
        'Ahmed: Liene, kas sa elad ka Pärnus?',
        'Liene: Ei, ma elan Tallinnas. Aga mida sina teed?',
        'Ahmed: Ma olen kokk. Ma töötan restoranis.',
        'Õpetaja: Hästi! Nüüd küsige paaris: mis su nimi on, kust sa pärit oled ja kus sa elad?',
      ], ['Õpetaja nimi on [Kersti].', 'Ahmed on pärit [Süüriast].', 'Ahmed elab [Pärnus].', 'Ahmed räägib araabia ja [inglise] keelt.', 'Eesti keelt Ahmed alles [õpib].', 'Liene on pärit [Lätist|Riiast|Lätist, Riiast].', 'Liene elab [Tallinnas].', 'Liene on [üliõpilane].', 'Liene ütleb Ahmedile [sina|sa].', 'Ahmed on [kokk].', 'Ahmed töötab [restoranis].', 'Õpetaja ütleb õppijatele [teie|te].']), { task: 'L03' })),
      hide(teach(tag(why(B.table('002_d_rule', 'Leia reegel: sina või teie?', 'Kirjuta puuduv vorm: sina või teie?', 'Kursusekaaslasele: sina, Õpetajale ja võõrale: teie', [
        'Mis su nimi on? | Mis [teie] nimi on?',
        'Kust sa pärit oled? | Kust te pärit [olete]?',
        'Kus sa [elad]? | Kus te elate?',
        'Mis keeli sa räägid? | Mis keeli te [räägite]?',
        'Mida sa [teed]? | Mida te teete?',
        'Palun korda! | Palun [korrake]!',
      ], 'g_notice'), [
        'teie nimi: võõrale ja õpetajale teie.',
        'olema: te olete (sina: sa oled).',
        'elama: sa elad (teie: te elate).',
        'rääkima: te räägite (sina: sa räägid).',
        'tegema: sa teed (teie: te teete).',
        'palve teie-vormis: korrake (sina: korda).',
      ]), { task: 'G02', level: 1 }), 'Üks-ühele: õpilane täidab tabeli; õpetaja loeb kuulamise read uuesti ette (te räägite, kes teie olete, Palun öelge). Read 5 ja 6 (te teete, korrake) ei ole kuulamises: õpilane teeb need reegli järgi ise. Reeglit ära ütle enne, kui õpilane on selle ise sõnastanud.'), V6_CUT),
      B.notice('002_d_notice', 'Märka: sina või teie?', [
        'Kursusekaaslane, sõber, laps — **sina**: Mis **su** nimi on? Kus **sa elad**? Kust sa pärit **oled**?',
        'Õpetaja, võõras, ametnik — **teie**: Mis **teie** nimi on? Kus **te elate**? Kust te pärit **olete**?',
        'Mis keeli sa **räägid**? → te **räägite** · Mida sa **teed**? → te **teete**',
        'Palve: Palun **korda**! → Palun **korrake**!',
        'Vene keeles „Как тебя зовут?” — eesti keeles Mis su nimi on? (nimi + olema)',
      ], 'half'),
      half(teach(tag(B.speaking('002_d_try', 'Proovi kohe.', 'Küsi õpetajalt teie-vormis kolm küsimust.', [
        'Kust … pärit …?',
        'Kus … elate?',
        'Mis keeli … räägite?',
      ], [35, 60]), { task: 'S01', level: 3 }),
      'Juhendatud kasutus, 4 min, kohe pärast Märka-kasti: õpilane küsib teie-vormis, õpetaja vastab; siis küsib õpetaja sina-vormis ja õpilane vastab. Paranda ainult sina- ja teie-vormi. Enne Märka-kasti küsi kuulamise järel: „Kuidas ütles õpetaja Kersti — sina või teie?” (te räägite, kes teie olete) — õpilane leiab reegli ise.')),
      hide(B.review('002_d_review', [['Kes tuli Sofiale lennujaama vastu?', 'a2-001'], ['Kui vana on Mia? Aga Oskar?', 'a2-001'], 'Kuidas sa küsid inimese nime ja vanust?']), V5_DRILL),
      hide(B.examListen('002_d_family', 'Köögis.', 'Esimesel õhtul on Sofia Jaani kodus. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Kadri: Tere, Sofia! Mina olen Kadri. Lõpuks me kohtume!',
        'Sofia: Tere, Kadri! Meeldiv tutvuda! Kas ma võin öelda sina?',
        'Kadri: Muidugi! Me oleme ju pere. Kuidas sul läheb?',
        'Sofia: Aitäh, hästi! Ainult natuke väsinud.',
        'Viktor: Tere-tere! Kus minu õetütar on?',
        'Sofia: Onu Viktor! Tere! Kuidas sul läheb?',
        'Viktor: Hästi, aitäh! Sofia, mida sa Tallinnas teed?',
        'Sofia: Ma elan nüüd siin ja õpin eesti keelt.',
        'Viktor: Väga hea! Siis räägime ainult eesti keeles!',
        'Sofia: Hea küll, aga palun räägi aeglaselt, onu!',
        'Mia: Tädi Sofia, kas sa tuled homme jälle?',
        'Sofia: Homme ei saa, Mia. Aga laupäeval tulen. Head ööd!',
      ], [
        ['Kas Kadri ja Sofia ütlevad teineteisele sina või teie?', 'sina', 'teie', 'Kadri sina, Sofia teie'],
        ['Miks ütleb Kadri, et sina on õige?', 'Nad on üks pere.', 'Kadri on noorem.', 'Nad on töökaaslased.'],
        ['Kuidas Sofia ennast tunneb?', 'natuke väsinud', 'haige', 'kurb'],
        ['Kes on Sofia onu Viktorile?', 'õetütar', 'tütar', 'naaber'],
        ['Mida Sofia Tallinnas teeb?', 'Ta elab seal ja õpib eesti keelt.', 'Ta töötab kohvikus.', 'Ta õpib ülikoolis.'],
        ['Mis keeles tahab onu Viktor rääkida?', 'eesti keeles', 'vene keeles', 'saksa keeles'],
        ['Mida Sofia onu Viktorilt palub?', 'rääkida aeglaselt', 'rääkida vene keelt', 'tulla homme külla'],
        ['Millal tuleb Sofia Jaani juurde jälle?', 'laupäeval', 'homme', 'pühapäeval'],
      ]), V5_CUT),
      hide(tag(B.reading('002_d_read', 'Trepil.', 'Sofia kirjutab sõbrale. Loe ja vasta ühe kuni kolme sõnaga.', 'Sina või teie?',
        'Tere, Nina! Täna oli huvitav päev. Õhtul läksin Jaani juurde. Jaan elab suures korrusmajas. Trepil kohtasin vanemat naist. Ta ütles: „Tere õhtust! Kas te olete Jaani külaline?” Ma vastasin: „Tere õhtust! Jah, ma olen tema õde.”\n\nNaise nimi on Leida Põld. Ta elab teisel korrusel. Ta rääkis kiiresti ja ma ei saanud aru. Ma ütlesin: „Vabandust, palun korrake aeglasemalt!” Proua Põld naeratas ja kordas. Siis ma sain aru.\n\nTa küsis: „Kas te räägite eesti keelt?” Ma vastasin: „Natuke. Ma alles õpin.” Ta ütles: „Te räägite juba hästi! Tere tulemast meie majja! Head õhtut!”\n\nEesti keeles on kaks vormi. Võõrale ja vanemale inimesele ütled sa „teie”. Sõbrale, lapsele ja perele ütled „sina”. Proua Põld on minu jaoks „teie”. Kadri ja onu Viktor on „sina”. Aga mis on õige uue kolleegiga? Ma ei tea veel.\n\nKirjuta, kuidas sul läheb! Sofia',
        [['Kus Sofia proua Põldu kohtas?', 'trepil'], ['Kus proua Põld elab?', 'teisel korrusel'], ['Miks Sofia ei saanud aru?', 'proua Põld rääkis kiiresti|ta rääkis kiiresti'], ['Mida Sofia siis ütles?', 'Vabandust, palun korrake aeglasemalt|palun korrake aeglasemalt'], ['Mida ütles proua Põld Sofia eesti keele kohta?', 'te räägite juba hästi|et ta räägib juba hästi'], ['Kellele ütleb Sofia „teie”?', 'proua Põllule|võõrale ja vanemale inimesele'], ['Kellele ütleb Sofia „sina”?', 'Kadrile ja onu Viktorile|perele ja sõbrale']]), { task: 'R15' }), V5_CUT),
      hide(B.categorize('002_d_sort', 'Sina või teie?', 'Loe lauset. Kas see on sina- või teie-vorm?', [
        ['sina', ['Kuidas sul läheb?', 'Palun korda!', 'Kust sa tuled?', 'Kas sa räägid vene keelt?', 'Istu, palun!', 'Kus sa elad?', 'Oota natuke!', 'Mis su nimi on?']],
        ['teie', ['Kuidas teil läheb?', 'Palun korrake!', 'Kust te tulete?', 'Kas te räägite vene keelt?', 'Istuge, palun!', 'Kus te elate?', 'Oodake natuke!', 'Mis teie nimi on?']],
      ], 'full', 'g_notice'), V5_DRILL),
      hide(B.match('002_d_when', 'Mida öelda?', 'Ühenda olukord ja sobiv lause.', [
        ['Hommikul kell kaheksa tuled tööle.', 'Tere hommikust!'], ['Õhtul tuled külla.', 'Tere õhtust!'], ['Sa ei saanud aru.', 'Palun korrake!'], ['Ametnik räägib liiga kiiresti.', 'Palun rääkige aeglasemalt!'],
        ['Sa tutvud uue inimesega.', 'Meeldiv tutvuda!'], ['Naaber aitab sind kottidega.', 'Suur aitäh!'], ['Sa lähed hilja õhtul koju.', 'Head ööd!'], ['Sa astud bussis kellelegi jalale.', 'Vabandust!'],
      ]), V5_DRILL),
      hide(B.crossword('002_d_cross', 'Viisakad sõnad.', 'Kirjuta vihje järgi viisakas sõna.', [
        ['Seda ütled, kui saad abi.', 'aitäh'], ['Seda ütled, kui astud kellelegi jalale.', 'vabandust'], ['Õhtul tuled külla: tere …', 'õhtust'], ['Ütled lahkudes: head …', 'ööd'],
        ['Uus inimene ütleb nime: meeldiv …', 'tutvuda'], ['Vanemale inimesele ütled sa …', 'teie'], ['Sõbrale ütled sa …', 'sina'], ['Sa ei saanud aru: palun …', 'korrake'],
      ]), V5_DRILL),
      hide(tag(B.transformation('002_d_join', 'Sina või teie? Miks?', 'Ühenda kaks lauset üheks. Kasuta sõna sest.', [
        ['Sofia ütleb Kadrile sina. Nad on pere.', 'sest …', 'Sofia ütleb Kadrile sina, sest nad on pere.'],
        ['Sofia ütleb ametnikule teie. Ametnik on võõras.', 'sest …', 'Sofia ütleb ametnikule teie, sest ametnik on võõras.'],
        ['Onu Viktor räägib eesti keelt. Sofia õpib eesti keelt.', 'sest …', 'Onu Viktor räägib eesti keelt, sest Sofia õpib eesti keelt.'],
        ['Sofia palub korrata. Ta ei saanud aru.', 'sest …', 'Sofia palub korrata, sest ta ei saanud aru.'],
        ['Mia ütleb Sofiale sina. Sofia on tema tädi.', 'sest …', 'Mia ütleb Sofiale sina, sest Sofia on tema tädi.'],
        ['Sofia ütleb müüjale teie. Ta ei tunne müüjat.', 'sest …', 'Sofia ütleb müüjale teie, sest ta ei tunne müüjat.'],
        ['Sofia läheb vara koju. Ta on väsinud.', 'sest …', 'Sofia läheb vara koju, sest ta on väsinud.'],
        ['Proua Põld kordab aeglaselt. Sofia ei saa aru.', 'sest …', 'Proua Põld kordab aeglaselt, sest Sofia ei saa aru.'],
      ]), { task: 'W09' }), V5_DRILL),
      hide(teach(tag(B.speaking('002_d_say', 'Kolm kohtumist.', 'Tervita kolme inimest järjest. Iga kord räägi kiiremini. Vali sina või teie.', ['Naabri laps trepil.', 'Vanem naaber, kes räägib kiiresti.', 'Uus ametnik linnaosa valitsuses.', 'Uus sõber Jaani peol.', 'Lõpus jäta igaühega hüvasti.'], [60, 90], ['Tere! / Tere päevast!', 'Kuidas sul / teil läheb?', 'Palun korrake!']), { fluency: true }),
        'Üks-ühele: õpetaja mängib kordamööda last, naabrit, ametnikku ja sõpra; õpilane valib iga kord sina või teie. Teine ring sama järjekorraga, kiiremini.'), V5_CUT),
    ],
    practice: [
      hide(B.wordforms('002_p_forms', 'Sina → teie.', 'Kirjuta teie-vorm.', [
        ['sa elad', 'te …', 'te elate'], ['sa räägid', 'te …', 'te räägite'], ['sa oled', 'te …', 'te olete'], ['sa tuled', 'te …', 'te tulete'],
        ['korda!', 'palun …!', 'korrake'], ['räägi!', 'palun …!', 'rääkige'], ['istu!', 'palun …!', 'istuge'], ['oota!', 'palun …!', 'oodake'],
      ]), V6_CUT),
      teach(why(tag(B.transformation('002_p_askb', 'Sina või teie?', 'Mõtle olukorrale. Kirjuta küsimus.', [
        ['Kursusel istub sinu kõrval uus inimene. Sa tahad teada nime.', 'Mis …? (sina)', 'Mis su nimi on?|Mis sinu nimi on?'],
        ['Klassi tuleb uus õpetaja. Sa küsid tema nime.', 'Mis …? (teie)', 'Mis teie nimi on?'],
        ['Vanem naaber räägib trepil aktsendiga. Sa küsid päritolu.', 'Kust …? (teie)', 'Kust te pärit olete?|Kust te olete pärit?'],
        ['Sinu laps leiab pargis uue sõbra. Sa küsid temalt päritolu.', 'Kust …? (sina)', 'Kust sa pärit oled?|Kust sa oled pärit?'],
        ['Kursusekaaslane sõidab sinuga samas bussis. Sa küsid elukohta.', 'Kus …? (sina)', 'Kus sa elad?|Kus sina elad?'],
        ['Õpetaja ütleb: „Ma ei ela Tallinnas.” Sa küsid, kus.', 'Kus …? (teie)', 'Kus te elate?|Kus teie elate?'],
        ['Peol on sinu uus sõber. Sa küsid tema keeli.', 'Mis keeli …? (sina)', 'Mis keeli sa räägid?'],
        ['Kursusekaaslane ütleb: „Ma töötan restoranis.” Sa küsid tööd.', 'Mida …? (sina)', 'Mida sa teed?|Mis tööd sa teed?|Kellena sa töötad?'],
        ['Ametnik räägib väga kiiresti. Sa ei saa aru.', 'Palun …! (teie)', 'Palun korrake!|Vabandust, palun korrake!|Palun korrake aeglasemalt!'],
        ['Sinu kord: küsi uuelt kursusekaaslaselt üks küsimus.', '…? (sina)', 'Mis su nimi on?|Kust sa pärit oled?|Kus sa elad?|Mis keeli sa räägid?|Mida sa teed?|Kui vana sa oled?'],
      ]), { task: 'G02' }), [
        'sina: Mis su nimi on?',
        'teie: Mis teie nimi on? (õpetaja)',
        'teie: Kust te pärit olete? (võõras, vanem inimene)',
        'sina: Kust sa pärit oled? (laps)',
        'sina: Kus sa elad? (kursusekaaslane)',
        'teie: Kus te elate? (õpetaja)',
        'sina: Mis keeli sa räägid? (sõber)',
        'sina: Mida sa teed? Ka: Mis tööd sa teed?',
        'teie: Palun korrake! (ametnik)',
        'Sinu kord: sina-vormis küsimus.',
      ]), 'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane otsustab, kas sina või teie, ja kirjutab terve küsimuse. Üks-ühele: õpetaja vastab igale küsimusele suuliselt nagu see inimene — nii kuuleb õpilane, kas vorm sobis. „Sinu kord” küsimuse küsib õpilane kohe õpetajalt.'),
      half(tag(B.dictation('002_p_dict', 'Etteütlus. Küsimused.', 'Õpetaja loeb iga lause kaks korda. Kirjuta lause täpselt.', ['Mis on teie nimi?', 'Kust te tulete?', 'Ma olen pärit Lätist, Riiast.', 'Kus sa praegu elad?', 'Ma elan Tallinnas ja räägin vene keelt.'], 5), { task: 'L08' })),
      half(teach(tag(v6(B.gaps('002_p_pron', 'Hääldusnurk: õ, ä, ö või ü?', 'Kuula linna või riigi nime. Kirjuta täht. Ütle nimi.', [
        'Ma olen pärit L[ä]tist.',
        'Ahmed on pärit S[ü]üriast.',
        'Ta elab P[ä]rnus.',
        'Minu sõber elab V[õ]rus.',
        'Ma t[ö]ötan restoranis.',
        'Sinu kord: ütle üks oma sõna, kus on õ, ä, ö või ü: [õ|ä|ö|ü]',
      ], '', 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'L04', fluency: true }),
      'Hääldusnurk, 4 min, õ, ä, ö, ü: ütle iga sõna (Lätist, Süüriast, Pärnus, Võrus, töötan); õpilane kirjutab puuduva tähe ja kordab. Võti: ä, ü, ä, õ, ö. ä on suu lahti (Läti, Pärnu); õ on suu keskel, huuled ei ole ümarad (Võru); ö ja ü on ümarad huuled (töötan, Süüria). Vene keeles neid häälikuid ei ole — kuula ja korda kaks korda. Siis varjutamine: loe „Ma olen pärit Lätist, aga elan Pärnus.”, õpilane räägib kohe kaasa, kaks korda. Lõpus „Sinu kord”: õpilane ütleb oma linna või riigi nime.')),
      hide(teach(why(B.transformation('002_p_ask', 'Kirjuta küsimus.', 'Kirjuta terve küsimus. Kursusekaaslasele sina, õpetajale ja võõrale teie.', [
        ['Kursusekaaslane: „Minu nimi on Ahmed.”', 'Mis … ? (sina)', 'Mis su nimi on?|Mis sinu nimi on?'],
        ['Õpetaja: „Ma olen pärit Tartust.”', 'Kust … ? (teie)', 'Kust te pärit olete?|Kust te olete pärit?'],
        ['Kursusekaaslane: „Ma elan Pärnus.”', 'Kus … ? (sina)', 'Kus sa elad?|Kus sina elad?'],
        ['Uus naaber: „Ma räägin vene ja eesti keelt.”', 'Mis keeli … ? (teie)', 'Mis keeli te räägite?'],
        ['Kursusekaaslane: „Ma olen kokk.”', 'Mida … ? (sina)', 'Mida sa teed?|Mida sina teed?'],
        ['Õpetaja: „Ma elan Kalamajas.”', 'Kus … ? (teie)', 'Kus te elate?'],
        ['Kursusekaaslane: „Ma olen pärit Lätist.”', 'Kust … ? (sina)', 'Kust sa pärit oled?|Kust sa oled pärit?'],
        ['Ametnik: „Minu nimi on Kask.”', 'Mis … ? (teie)', 'Mis teie nimi on?'],
      ]), [
        'sina: Mis su nimi on?',
        'teie: Kust te pärit olete? (olete)',
        'sina: Kus sa elad? (elad)',
        'teie: Mis keeli te räägite? (räägite)',
        'sina: Mida sa teed?',
        'teie: Kus te elate? (elate)',
        'sina: Kust sa pärit oled? (oled)',
        'teie: Mis teie nimi on?',
      ]), 'Üks-ühele: õpilane kirjutab küsimused, õpetaja vastab neile suuliselt nagu kursusekaaslane või õpetaja; nii kuuleb õpilane, kas sina või teie sobis.'), V6_CUT),
      teach(tag(B.speaking('002_p_badges', 'Kes ma olen?', 'Vali pildilt salaja üks nimesilt. Paariline küsib ja arvab, kes sa oled.', [
        'Kust sa pärit oled?',
        'Kus sa elad?',
        'Mis keeli sa räägid?',
      ], [35, 60], ['Kas sa oled pärit …-st?', 'Jah. / Ei, ma ei ole.', 'Sa oled …!']), { task: 'S05', fluency: true }),
      'Üks-ühele: õpetaja valib salaja nimesildi, õpilane küsib ja arvab. Siis vahetage: õpilane valib, õpetaja küsib. Jälgi, et vastus oleks vormis (Lätist, Tallinnas), mitte sildi algvormis. Sujuvus: kolm vooru, iga voor kiiremini.'),
      hide(tag(B.choice('002_p_polite', 'Mida sa ütled?', 'Loe olukorda. Vali sobiv lause.', [
        ['Sa tuled hommikul poodi. Mida sa ütled müüjale?', 'Tere hommikust!', 'Head ööd!', 'Head isu!'],
        ['Uus naaber ütleb oma nime. Mida sa vastad?', 'Meeldiv tutvuda!', 'Jõudu tööle!', 'Palun väga!'],
        ['Ametnik räägib väga kiiresti. Mida sa palud?', 'Palun rääkige aeglasemalt!', 'Räägi kiiremini!', 'Tere tulemast!'],
        ['Sõber annab sulle tassi kohvi.', 'Aitäh!', 'Vabandust!', 'Nägemist!'],
        ['Sa astud poes kellelegi jalale.', 'Vabandust!', 'Palun!', 'Tere!'],
        ['Vanem naaber küsib, kuidas sul läheb.', 'Aitäh, hästi! Aga teil?', 'Hästi! Aga sul?', 'Ma ei tea.'],
        ['Sa lähed külast hilja õhtul koju.', 'Aitäh, head ööd!', 'Tere õhtust!', 'Head isu!'],
        ['Väike laps küsib sinu nime.', 'Mina olen Sofia. Aga sina?', 'Minu nimi on Sofia. Aga teie?', 'Sofia olete.'],
      ], 'full', 'g_vocab'), { task: 'G08' }), V5_DRILL),
      hide(tag(B.listening('002_p_listen', 'Jaani kohvikus.', 'Jaan tutvustab Sofiat. Kuula kaks korda ja vasta ühe-kahe sõnaga.', [
        'Jaan: Sofia, see on meie kohviku omanik, härra Raud.',
        'Sofia: Tere päevast, härra Raud! Meeldiv tutvuda.',
        'Ants: Tere, Sofia! Kas te olete ka kokk nagu Jaan?',
        'Sofia: Ei, ma ei ole kokk. Ma otsin kontoritööd.',
        'Ants: Kust te Tallinna tulite?',
        'Sofia: Ma elasin Saksamaal, Berliinis. Nüüd elan Tallinnas.',
        'Ants: Jaan on meie parim kokk. Tema supp on väga hea!',
        'Sofia: Ma tean! Ta teeb ka kodus väga head süüa.',
        'Jaan: Ja see on Siim. Ta töötab siin baristana.',
        'Siim: Tere! Kas me võime öelda sina?',
        'Sofia: Muidugi! Mina olen Sofia.',
        'Siim: Tere tulemast Tallinna, Sofia! Kas sa tahad kohvi?',
        'Sofia: Jah, palun. Suur aitäh!',
        'Ants: Sofia, kui te tööd otsite, vaadake meie linnaosa lehte. Seal on palju kuulutusi.',
        'Sofia: Aitäh, härra Raud! Ma vaatan kindlasti.',
        'Ants: Ja tulge meile jälle! Head päeva!',
      ], ['Kes on härra Raud? [kohviku omanik|omanik]', 'Mis vormi kasutab Sofia härra Rauaga? [teie|teie-vormi]', 'Mis tööd Sofia otsib? [kontoritööd]', 'Mis linnas Sofia enne elas? [Berliinis]', 'Kelle supp on väga hea? [Jaani|Jaani supp]', 'Mis tööd Siim kohvikus teeb? [barista|baristana]', 'Mis vormi kasutavad Siim ja Sofia? [sina|sina-vormi]', 'Mida Siim Sofiale pakub? [kohvi]']), { task: 'L03' }), V5_CUT),
      hide(B.truefalse('002_p_tf', 'Õige või vale?', 'Mõtle kohviku vestlusele. Kas lause on õige või vale?', [
        ['Härra Raud töötab kohvikus kokana.', false], ['Sofia tervitab härra Rauda sõnadega „Tere päevast”.', true], ['Härra Raud küsib, kas Sofia on ka kokk.', true], ['Enne Tallinna elas Sofia Tartus.', false],
        ['Härra Raua arvates on Jaan väga hea kokk.', true], ['Siim tahab Sofiale öelda teie.', false], ['Sofia ei taha Siimu kohvi.', false], ['Jaan teeb ka kodus head süüa.', true],
      ], 'half'), V5_DRILL),
      hide(B.dialogue('002_p_chat', 'Köögis Gretega.', 'Loe vestlust. Kirjuta lünka üks sõna.', 'Grete', 'Sofia', [
        ['A', 'Tere! Sina oled vist Sofia? Mina olen [Grete].'],
        ['B', 'Tere, Grete! Jah, mina olen Sofia. Meeldiv [tutvuda]!'],
        ['A', 'Kas me võime öelda [sina]? Me oleme ju naabrid.'],
        ['B', 'Muidugi! Kas sa õpid [ülikoolis]?'],
        ['A', 'Jah, ma õpin seal psühholoogiat. Aga mida sina teed?'],
        ['B', 'Ma otsin tööd ja õpin eesti [keelt].'],
        ['A', 'Tubli! Kui sa ei saa aru, ütle: „Palun [korda]!”'],
        ['B', 'Aitäh! Sa oled väga [lahke].'],
      ]), V5_CUT),
      hide(B.errorfix('002_p_fix', 'Paranda viga.', 'Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Proua Põld, kas sa räägid vene keelt?', 'Proua Põld, kas te räägite vene keelt?'], ['Härra Raud, palun korda veel kord!', 'Härra Raud, palun korrake veel kord!'],
        ['Oskar, kas te tahate jalgpalli mängida?', 'Oskar, kas sa tahad jalgpalli mängida?'], ['Tere õhtust! Kuidas teil lähete?', 'Tere õhtust! Kuidas teil läheb?'],
        ['Kust te tuled, härra Raud?', 'Kust te tulete, härra Raud?'], ['Hommikul ütlen ma naabrile: tere õhtust!', 'Hommikul ütlen ma naabrile: tere hommikust!'],
        ['Palun rääkige natuke aeglane.', 'Palun rääkige natuke aeglasemalt.|Palun rääkige natuke aeglaselt.'], ['Meeldiv tutvuma, mina olen Siim.', 'Meeldiv tutvuda, mina olen Siim.'],
      ]), V5_DRILL),
      hide(teach(tag(B.speaking('002_p_picture', 'Pilt: uued tuttavad.', 'Kirjelda pilti kolmele kuulajale järjest. Iga kord räägi natuke kiiremini.', ['Kus need inimesed on?', 'Kas nad on tuttavad või võõrad?', 'Kas nad ütlevad sina või teie? Miks?', 'Mida nad teineteiselt küsivad?', 'Mida sina ütled uuele inimesele?'], [60, 90], ['Pildil on…', 'Nad ütlevad…', 'Ma arvan, et…']), { task: 'S06', fluency: true }),
        'Üks-ühele: õpilane kirjeldab pilti õpetajale kolm korda järjest; õpetaja küsib vahepeal ühe uue küsimuse („Mida ta küsib?”).'), V5_CUT),
      hide(tag(B.writing('002_p_write', 'Üks kutse, kaks inimest.', 'Kutsu laupäeval kohvile: Kadrit sina-vormis, proua Põldu teie-vormis. Kirjuta kaks kutset.', [6, 10], ['sina', 'teie', 'palun', 'aitäh'], 2), { task: 'W12' }), V5_CUT),
    ],
    transfer: [
      teach(tag(B.profiles('002_t_cards', 'Uued kursusekaaslased.', 'Loe kaarti. Vali üks inimene ja ole tema.', [
        ['Marta', ['pärit: Poola, Krakow', 'elab: Tartus', 'töö: arst', 'keeled: poola, inglise'], ['Marta on pärit [Poolast].', 'Ta elab [Tartus].', 'Ta räägib poola ja [inglise] keelt.']],
        ['Jaan', ['pärit: Eesti, Narva', 'elab: Tallinnas', 'töö: bussijuht', 'keeled: vene, eesti'], ['Jaan on pärit [Narvast].', 'Ta elab [Tallinnas].', 'Ta räägib vene ja [eesti] keelt.']],
        ['Amina', ['pärit: Nigeeria, Lagos', 'elab: Pärnus', 'töö: üliõpilane', 'keeled: inglise, prantsuse'], ['Amina on pärit [Nigeeriast].', 'Ta elab [Pärnus].', 'Ta räägib inglise ja [prantsuse] keelt.']],
      ], '3'), { task: 'R11', level: 3 }),
      'Rollimängu sisend, 4 min: õpilane loeb kolm kaarti ja kirjutab lünka (kust? -st, kus? -s). Rollis A valib ta ühe kaardi ja vastab selle inimesena; B küsib ja arvab. Üks-ühele: õpetaja valib kaardi, õpilane küsib.'),
      hide(B.text('002_t_sit', 'Olukord: uus rühm', 'Täna on uue rühma esimene tund. Rühmas on kaheksa inimest. Õpetaja palub: „Tutvustage ennast ja tutvuge ühe uue inimesega.”'), V6_CUT),
      teach(tag(v6(B.rolecards('002_t_roles', 'Uus kursusekaaslane.', 'A on uus kursusekaaslane, B oled sina. Küsige ja vastake, siis vahetage.',
        'Oled uus kursusekaaslane: üks kaartidelt. Vasta selle inimesena. Küsi sina-vormis vähemalt neli küsimust. Kui sa ei saa aru, palu korrata.',
        'Oled sina ise. Vasta täislausega oma andmetega. Küsi vähemalt kaks küsimust tagasi.',
        ['Tere! Mina olen …', 'Kust sa pärit oled?', 'Palun korda!'], ['Minu nimi on …', 'Ma elan …-s.', 'Aga sina?']), {
        taskType: 'roleplay',
        support: ['Tere! Mina olen … Aga sina?', 'Ma olen pärit …-st. Ma elan …-s.', 'Vabandust, palun korda!'],
        stretch: 'Ütle lõpus kahe lausega, mida sa temast teada said.',
      }), { task: 'S09', main: true, level: 4 }),
      'Üks-ühele: õpetaja on uus kursusekaaslane ja räägib alguses natuke kiiresti; õpilane palub korrata („Palun korda!”). Siis vahetage: õpilane küsib, õpetaja vastab. Lõpus ütleb õpilane kahe lausega, mida ta õpetajast teada sai. Põhiülesanne, 10 min. Kontrolli ainult sina / teie ja olema vorme (oled, olete). Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kaks lauset kaaslase kohta.'),
      hide(teach(tag(B.speaking('002_t_intro', 'Mina rühma ees.', 'Tutvusta ennast rühmale. Kodus salvesta see veel kord.', [
        'Kes sa oled ja kust sa pärit oled?',
        'Kus sa elad ja mida sa teed?',
        'Mis keeli sa räägid?',
      ], [35, 60], ['Tere! Minu nimi on …', 'Ma olen pärit …-st.', 'Ma elan …-s.']), { task: 'S02', fluency: true }),
      'Üks-ühele: õpetaja on rühm. Õpilane räägib üks kord märkmetega ja teist korda ilma; õpetaja küsib lõpus ühe küsimuse.'), V6_CUT),
      homeTask(teach(toAddressee(tag(B.examWriting('002_t_msg', 'Kodus: sõnum oma õpetajale.', 'Kirjuta õpetajale 20–40 sõna. Harjuta → moodul 1.', 'teade', {
        situation: 'Õpetaja tahab sinust rohkem teada. Saada see KeeleSepa sõnumina või e-kirjaga.',
        points: ['kes sa oled ja kust sa pärit oled', 'kus sa elad ja mida sa teed', 'mis keeli sa räägid', 'üks küsimus õpetajale (teie-vormis)'],
        words: [20, 40], opening: 'Tere!',
      }), { task: 'W02' }), 'õppija oma õpetaja (KeeleSepa sõnum või e-kiri)'),
      'Kodutöö: õppija kirjutab oma päris õpetajale (mooduli 1 päris adressaat) ja saadab sõnumi; õpetaja vastab ühe küsimusega. Harjuta → moodul 1: sina / teie küsimused ja olema vormid (10 min).')),
      half(exitCheck(tag(B.speaking('002_t_exit', 'Väljumine: kes sa oled?', 'Tutvusta ennast 30 sekundiga. Siis küsi üks küsimus.', [
        'Nimi, päritolu, elukoht, keeled. Siis küsi: sina või teie?',
      ], [20, 40], '', 'g_use'), { task: 'S01', level: 3, fluency: true }))),
      half(teach(selfcheck('002_t_self', ['Saan aru, kes on kust pärit ja kus elab.', 'Küsin: Kust sa pärit oled? Kust te pärit olete?', 'Uus kursusekaaslane saab minust kõigest aru.'], 'Tund 2 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kursusekaaslane) ütleb, kas ta sai kõigest aru. Õpilane kirjutab ühe oma küsimuse (sina või teie) tõendiks.')),
      hide(tag(B.listening('002_t_voice', 'Malle sõnum.', 'Malle jättis telefonisõnumi. Kuula kaks korda ja kirjuta Sofia märkmed.', [
        'Malle: Tere, Sofia! Siin Malle Pärn, korteri omanik.',
        'Malle: Ma olen täna kodus kella kolmeni. Pärast kolme olen ma poes.',
        'Malle: Korter on viiendal korrusel, number 12. Lift majas ei ole, vabandust.',
        'Malle: Maja uksekood on 2580.',
        'Malle: Grete on ka kodus. Ta aitab teid kottidega.',
        'Malle: Teie võti on köögis laua peal.',
        'Malle: Kui te jõuate Mustamäele, palun helistage mulle. Minu number on 5554 3210.',
        'Malle: Õhtul joome koos teed ja räägime. Nägemiseni!',
      ], ['Malle on kodus kella [kolmeni|15-ni].', 'Korter: viies korrus, number [12|kaksteist].', 'Lifti majas [ei ole].', 'Uksekood: [2580].', 'Kottidega aitab [Grete].', 'Võti on [köögis|köögis laua peal].', 'Kui jõuan Mustamäele, helistan [Mallele].', 'Malle number: [5554 3210].']), { task: 'L07' }), V5_CUT),
      hide(tag(B.reading('002_t_rules', 'Malle kiri.', 'Malle kirja lõigud on segamini. Pane lõigud õigesse järjekorda.', 'Tere tulemast meie koju!',
        'A. Mina olen pensionär ja olen tihti kodus. Hommikul käin poes ja jalutan. Õhtul vaatan telerit.\n\nB. Kallis Sofia! Tere tulemast! Teie tuba on koridori lõpus, akna juures. Köök ja vannituba on ühised.\n\nC. Kui teil on küsimusi, koputage minu uksele. Ma aitan hea meelega. Head elamist! Malle\n\nD. Grete õpib ülikoolis ja tuleb koju hilja. Ta on rõõmus ja abivalmis tüdruk. Temaga võite rääkida eesti või inglise keeles.\n\nE. Palun ärge suitsetage korteris. Pärast kella kümmet on majas vaikus. Prügi viime alla iga päev.',
        [['Mis lõik on esimene?', 'B'], ['Mis lõik on teine (korteri teine elanik)?', 'D'], ['Mis lõik on kolmas (Malle ise)?', 'A'], ['Mis lõik on neljas (korteri reeglid)?', 'E'], ['Mis lõik on viimane?', 'C'], ['Mida peab Sofia tegema, kui tal on küsimusi?', 'koputama Malle uksele|koputama Mallele'], ['Mis keeltes võib Gretega rääkida?', 'eesti või inglise keeles|eesti ja inglise keeles']]), { task: 'R10' }), V5_CUT),
      hide(teach(B.phoneCards('002_t_call', 'Helista Mallele.', 'Sofia helistab Mallele tagasi. Kõigepealt küsib A, B vastab. Siis vahetage.', 'Sofia kuulas Malle sõnumit, aga ta ei saanud kõike aru. Ta helistab Mallele ja küsib üle. Sofia ütleb Mallele teie.',
        ['Sofia', ['Tervita viisakalt ja ütle, kes sa oled.', 'Küsi, kuni mis kellani Malle kodus on.', 'Küsi korteri numbrit ja uksekoodi.', 'Palu korrata, kui sa ei saa aru.', 'Täna ja jäta viisakalt hüvasti.']],
        ['Malle', ['Oled kodus kella kolmeni.', 'Korter on viiendal korrusel, number 12.', 'Uksekood on 2580.', 'Grete aitab kottidega.', 'Õhtul joome koos teed.']], [120, 180]),
        'Üks-ühele: õpetaja on Malle ja räägib alguses kiiresti; õpilane küsib üle ja palub korrata. Siis vahetage rollid: õpetaja helistab, õpilane on Malle.'), V5_CUT),
      hide(tag(B.speaking('002_t_say', 'Häälsõnum Ninale.', 'Salvesta kodus häälsõnum sõbrale Ninale: uus kodu ja uued inimesed.', ['Kus sinu uus tuba on?', 'Kes on Malle? Kas sa ütled talle sina või teie?', 'Kes on Grete? Mida ta teeb?', 'Mis on korteris hea?', 'Jäta sõbraga hüvasti.'], [40, 60], ['Minu tuba on…', 'Mallele ma ütlen…, sest…', 'Nägemiseni!']), { task: 'S15' }), V5_CUT),
      hide(tag(B.examWriting('002_t_write', 'Kiri Mallele.', 'Kirjuta Mallele 50–70 sõna teie-vormis. Kirjuta igast punktist.', 'kiri', {
        situation: 'Sa kolisid Malle korterisse. Malle oli esimesel õhtul väga lahke. Kirjuta talle viisakas kiri.',
        points: ['Täna Mallet esimese õhtu eest.', 'Kirjuta, mis sulle korteris meeldib.', 'Küsi kaks küsimust korteri kohta.', 'Lõpeta kiri viisakalt.'],
        words: [50, 70], opening: 'Tere, proua Pärn!', closing: 'Parimate soovidega',
      }), { main: true }), V5_CUT),
      hide(B.rubric('002_t_rubric', 'Kas suhtlus oli viisakas?', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Märkmetes on kellaaeg, korter, uksekood ja telefoninumber õigesti.', 'Telefonis palub õpilane korrata ja küsib üle.', 'Mallega on teie-vorm, Ninaga sina-vorm.', 'Kirjas on tänu, kaks küsimust ja viisakas lõpp (50–70 sõna).']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 003 reading: our house, present tense and negation
  'a2-003': {
    title: 'Mida sa teed?',
    canDo: 'Ma räägin endast ja teistest olevikus jaatava ja eitava lausega (ma töötan, ta ei tööta), küsitlen kursusekaaslast ja kirjutan tema kohta plakatile; tema loeb ja vastab.',
    teacherPage: P003,
    discover: [
      teach(B.review('003_d_hook', [['Kust sa pärit oled? Aga sinu kursusekaaslane?', 'a2-002'], ['Kas sa ütled õpetajale sina või teie? Miks?', 'a2-002'], 'Mida sa teed: kas sa töötad või õpid?']), planNote(P003)),
      tag(v6(B.vocab('003_d_vocab', 'Tunni sõnad.', ['töö — работа', 'tööd otsima — искать работу', 'pensionär — пенсионер', 'üliõpilane — студент', 'õppima — учиться', 'korrus — этаж', 'praegu — сейчас', 'natuke — немного', 'hästi — хорошо', 'kiiresti — быстро']),
        { review: ['pärit', 'keel', 'rühm'] }), { topic: ['naaber', 'naabrid', 'naabritest', 'bussijuht', 'ehitusel', 'ülikoolis', 'õhtuti', 'pensionär', 'plakat', 'plakatile', 'plakatit', 'paariline', 'paarilise', 'paarilisest', 'paariliselt', 'eitav', 'korrusel', 'Mustamäel', 'kohvikus'] }),
      tag(B.reading('003_d_neighbours', 'Meie maja.', 'Malle räägib oma naabritest. Loe ja vasta 1–3 sõnaga.', 'Minu naabrid',
        'Mina olen Malle. Ma elan Mustamäel suures majas. Ma olen pensionär ja ma ei tööta. Esimesel korrusel elab Toomas. Ta on bussijuht ja töötab hommikul vara. Õhtul on ta kodus.\n\nTeisel korrusel elab noor pere. Andri töötab ehitusel. Oksana praegu ei tööta, ta õpib eesti keelt. Nad räägivad vene ja ukraina keelt. Inglise keelt nad ei räägi. Kolmandal korrusel elab Grete. Ta õpib ülikoolis ja õhtuti töötab kohvikus. Ta räägib kiiresti, aga ta kordab, kui ma palun. Me oleme head naabrid ja aitame üksteist.',
        [['Miks Malle ei tööta?', 'ta on pensionär|pensionär'], ['Mis tööd teeb Toomas?', 'bussijuht|ta on bussijuht'], ['Kus Andri töötab?', 'ehitusel'], ['Mida Oksana praegu teeb?', 'õpib eesti keelt|ta õpib eesti keelt'], ['Mis keelt Andri ja Oksana ei räägi?', 'inglise keelt|inglise'], ['Millal Grete töötab?', 'õhtuti|õhtul'], ['Mida Grete teeb, kui Malle palub?', 'kordab|ta kordab'], ['Kus Grete õpib?', 'ülikoolis']]), { task: 'R15' }),
      B.notice('003_d_notice', 'Märka: olevik ja eitus', [
        'töötama: ma **töötan**, sa **töötad**, ta **töötab**, me **töötame**, te **töötate**, nad **töötavad**',
        'Eitus: **ei** + tüvi — ma **ei tööta**, ta ei tööta, nad ei tööta',
        'olema: ma **olen** → ma **ei ole**',
        'Tüvi muutub: rääkima → ma **räägin** · õppima → ma **õpin** · tegema → ma **teen**',
        'Vene keeles „я не работаю” — eesti keeles ma ei tööta (mitte „ma ei töötan”).',
      ], 'half'),
      half(teach(tag(B.writing('003_d_two', 'Proovi kohe.', 'Kirjuta: mida Toomas teeb? Mida ta ei tee?', [2, 3], ['töötab', 'ei'], 1), { level: 3 }),
      'Juhendatud kasutus, 3 min, kohe pärast Märka-kasti: õpilane kirjutab teksti järgi 2–3 lauset (Toomas töötab hommikul. Õhtul ta ei tööta.). Siis küsi suuliselt ka teiste kohta: „Mida teeb Grete? Mida ta ei tee?” — nii tuleb eitus kohe kasutusse.')),
      hide(teach(tag(B.speaking('003_d_tell', 'Räägi naabritest.', 'Räägi teksti järgi: kes mida teeb ja mida ei tee.', [
        'Mida teeb Toomas? Mida ta õhtul ei tee?',
        'Kes ei tööta? Miks?',
        'Mida teeb Grete õhtuti?',
      ], [35, 60]), { task: 'S13', level: 3 }),
      'Üks-ühele: õpilane räägib õpetajale teksti järgi, tekst võib olla lahti. Iga vastuse järel küsi „Ja mida ta ei tee?” — nii tuleb eitus kohe kasutusse.'), V6_CUT),
      hide(B.review('003_d_review', [['Kellele sa ütled sina, kellele teie?', 'a2-002'], ['Mida sa ütled, kui sa ei saa aru?', 'a2-002'], 'Kes on Malle ja kes on Grete?']), V5_DRILL),
      hide(B.choice('003_d_try', 'Proovi kõigepealt!', 'Sa ei tea veel reeglit. Proovi ja vali õige vorm.', [
        ['Andri … ehitusel iga päev.', 'töötab', 'töötama', 'töötad'],
        ['Oksana ei … praegu üldse.', 'tööta', 'töötab', 'töötan'],
        ['Me … Mustamäel samas majas.', 'elame', 'elab', 'elavad'],
        ['Nende tütar … juba hästi eesti keelt.', 'räägib', 'räägin', 'rääkima'],
        ['Andri ja Oksana ei … inglise keelt.', 'räägi', 'räägivad', 'rääkima'],
        ['Kas sa … ka ülikoolis?', 'õpid', 'õpib', 'õppima'],
        ['Grete ja Malle … mind iga päev.', 'aitavad', 'aitab', 'aitame'],
        ['Ma ei … täna üldse väsinud.', 'ole', 'olen', 'on'],
      ], 'full', 'g_notice'), V5_DRILL),
      hide(B.examListen('003_d_houseb', 'Malle räägib naabritest.', 'Malle räägib, kes majas elab. Kuula kaks korda ja ühenda inimene ja info.', 'match', [
        'Malle: Esimesel korrusel elab Toomas. Ta on bussijuht.',
        'Malle: Ta töötab hommikul vara. Õhtul ta ei tööta, siis on ta kodus.',
        'Sofia: Aga kes elab teisel korrusel?',
        'Malle: Seal elab noor pere. Andri ja Oksana on pärit Kasahstanist.',
        'Malle: Andri töötab ehitusel. Oksana praegu ei tööta, ta õpib eesti keelt.',
        'Malle: Nende tütar käib lasteaias. Ta räägib juba hästi eesti keelt.',
        'Sofia: Kas nad räägivad ka inglise keelt?',
        'Malle: Ei, inglise keelt nad ei räägi. Nad räägivad vene ja kasahhi keelt.',
        'Malle: Kolmandal korrusel elab härra Sepp. Ta on pensionär nagu mina.',
        'Malle: Ta ei räägi palju, aga ta aitab alati.',
      ], [
        ['Toomas', 'juhib bussi ja on õhtul kodus'], ['Andri', 'töötab ehitusel'], ['Oksana', 'ei tööta, vaid õpib eesti keelt'],
        ['Andri ja Oksana tütar', 'käib lasteaias'], ['Härra Sepp', 'ei räägi palju, aga aitab alati'], ['Andri ja Oksana', 'ei räägi inglise keelt'],
        ['Malle', 'räägib Sofiale naabritest'], ['Sofia', 'küsib, kes elab teisel korrusel'],
      ], 'g_vocab'), V5_CUT),
      hide(B.reading('003_d_read', 'Sofia päevik.', 'Loe Sofia päevikut. Vasta lühidalt.', 'Minu esimene nädal',
        'Ma elan nüüd Mustamäel. Mul on väike tuba, aga see on hele ja soe. Ma ei tööta veel. Hommikul ma otsin internetist tööd. Ma tahan töötada kontoris.\n\nPäeval ma õpin eesti keelt. Ma loen lihtsaid tekste ja kuulan raadiot. Ma saan juba natuke aru, aga ma räägin veel aeglaselt.\n\nMalle on pensionär. Ta ei tööta, aga ta ei istu ka kodus. Ta loeb palju ja jalutab iga päev pargis. Grete õpib ülikoolis. Õhtuti töötab ta kohvikus. Grete räägib kiiresti, aga ta kordab, kui ma palun.\n\nMeie korteris on reegel: õhtusöögi ajal räägime me eesti keelt. Grete ja Malle aitavad mind. Ma ei räägi veel hästi, aga ma õpin iga päev. Laupäeval ma ei õpi. Siis käin Jaani juures ja mängin lastega.',
        [['Milline on Sofia tuba?', 'väike, hele ja soe|hele ja soe'], ['Mida Sofia hommikul teeb?', 'otsib tööd|otsib internetist tööd'], ['Kus Sofia tahab töötada?', 'kontoris'], ['Kuidas Sofia eesti keelt õpib?', 'loeb tekste ja kuulab raadiot|loeb ja kuulab raadiot'], ['Miks Malle ei tööta?', 'ta on pensionär'], ['Millal Grete töötab?', 'õhtuti|õhtul'], ['Mis keeles nad õhtusöögi ajal räägivad?', 'eesti keeles']]), V5_CUT),
      hide(B.diagram('003_d_map', 'mind', { title: 'Tegusõna töötama.', instruction: 'Kirjuta puuduvad vormid.', center: 'töötama', nodes: 'ma\n- [töötan]\nsa\n- [töötad]\nta\n- [töötab]\nme\n- [töötame]\nte\n- [töötate]\nnad\n- [töötavad]\neitus\n- ma [ei tööta]' }, 'full'), V5_DRILL),
      hide(teach(tag(B.speaking('003_d_say', 'Minu maja.', 'Räägi oma majast kahele kuulajale järjest. Teisel korral räägi kiiremini.', ['Kes elab sinu kõrval?', 'Kus ta töötab või õpib?', 'Mis keelt ta räägib? Mis keelt ta ei räägi?', 'Mida sina teed? Mida sa ei tee?', 'Mis sulle sinu majas meeldib?'], [60, 90], ['Minu naaber elab…', 'Ta töötab…', 'Ta ei räägi…']), { fluency: true }),
        'Üks-ühele: õpilane räägib oma majast kaks korda, õpetaja hoiab aega ja küsib vahel „Kas ta töötab? Mida ta ei tee?”.'), V5_CUT),
      hide(tag(B.writing('003_d_write', 'Sõnum emale.', 'Kirjuta emale sõnum 6–8 lausega: kes meie majas elab ja mida teeb.', [6, 8], ['elab', 'töötab', 'õpib', 'ei'], 3), { task: 'W02' }), V5_CUT),
    ],
    practice: [
      hide(teach(tag(B.truefalse('003_p_tf', 'Õige või vale?', 'Mõtle Malle jutule. Kas lause on õige või vale?', [
        ['Malle töötab bussijuhina.', false], ['Toomas ei tööta õhtul.', true], ['Oksana õpib eesti keelt.', true], ['Andri räägib inglise keelt.', false],
        ['Grete ei tööta kunagi.', false], ['Grete kordab, kui Malle palub.', true],
      ], 'full'), { task: 'R14' }), 'Mõtteküsimused, 3 min (Harjutast Avastasse: tekstiküsimused ei ole Harjuta lehel, G26). Võti: vale, õige, õige, vale, vale, õige. „Toomas ei tööta õhtul” tuleb lausest „Õhtul on ta kodus”. Iga vale lause järel küsi: „Mis on õige? Ja mida ta ei tee?” — nii tuleb eitus kohe kasutusse.'), V6_CUT),
      hide(B.transformation('003_d_neg', 'Ei ole nii!', 'Kirjuta eitav lause.', [
        ['Toomas töötab õhtul kesklinna bussiliinil.', 'Toomas ei …', 'Toomas ei tööta õhtul kesklinna bussiliinil.'], ['Oksana töötab praegu suures kontoris.', 'Oksana ei …', 'Oksana ei tööta praegu suures kontoris.'],
        ['Andri räägib tööl inglise keelt.', 'Andri ei …', 'Andri ei räägi tööl inglise keelt.'], ['Malle elab kesklinnas suures korteris.', 'Malle ei …', 'Malle ei ela kesklinnas suures korteris.'],
        ['Grete õpib Tartu Ülikoolis meditsiini.', 'Grete ei …', 'Grete ei õpi Tartu Ülikoolis meditsiini.'], ['Ma olen täna õhtul väga väsinud.', 'Ma ei …', 'Ma ei ole täna õhtul väga väsinud.'],
        ['Me teeme täna õhtul koos süüa.', 'Me ei …', 'Me ei tee täna õhtul koos süüa.'], ['Nad elavad maja esimesel korrusel.', 'Nad ei …', 'Nad ei ela maja esimesel korrusel.'],
      ]), V6_CUT),
      hide(why(B.formtext('003_p_text', 'Grete nädal.', 'Kirjuta tegusõna õiges vormis. Kaks lauset on eitavad.', 'Grete nädal', [
        'Grete [elab] (elama) Mustamäel. Ta [õpib] (õppima) ülikoolis psühholoogiat.',
        '',
        'Hommikul ta [loeb] (lugema) ja õhtuti [töötab] (töötama) kohvikus. Nädalavahetusel ta ei [tööta] (töötama).',
        '',
        'Siis ta [ujub] (ujuma) ja laulab kooris. Grete [räägib] (rääkima) eesti ja inglise keelt, aga vene keelt ta ei [räägi] (rääkima).',
      ]), [
        'ta elab (-b).', 'õppima → ta õpib (tüvi muutub).', 'lugema → ta loeb (tüvi muutub).', 'ta töötab.', 'Eitus: ei + tüvi → ei tööta.',
        'ta ujub.', 'rääkima → ta räägib.', 'Eitus: ei + tüvi → ei räägi.',
      ]), V6_CUT),
      teach(tag(B.gaps('003_p_gapsb', 'Ma töötan või ma ei tööta?', 'Mõtle olukorrale. Kirjuta tegusõna õiges vormis.', [
        'Sa oled uues rühmas ja räägid oma tööst. Ma [töötan] kontoris. (töötama)',
        'Kursusekaaslane küsib sinult: Kas sa [töötad] õhtul? (töötama)',
        'Sinu vanemad on pensionärid. Nad [ei tööta]. (töötama, eitus)',
        'Sa oled praegu kodus lapsega. Ma praegu [ei ole] tööl. (olema, eitus)',
        'Sa tutvustad ennast õpetajale. Ma [olen] üliõpilane. (olema)',
        'Sa räägid oma keeltest. Ma [räägin] vene ja inglise keelt. (rääkima)',
        'Sinu kolleeg on pärit Soomest. Ta [ei räägi] vene keelt. (rääkima, eitus)',
        'Sinu kord: üks lause sinust. Ma [töötan|õpin|räägin|elan|olen|teen|ei tööta|ei õpi|ei räägi|ei ela|ei ole] … (sina ise)',
      ], '', 'full'), { task: 'G05' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab vormi ja loeb terve lause valjusti. Üks-ühele: kursusekaaslase repliigid ütleb õpetaja. „Sinu kord” lause ütleb õpilane õpetajale ja õpetaja küsib edasi: „Ja mida sa ei tee?”'),
      half(teach(tag(v6(B.choice('003_p_who', 'Kes see on?', 'Loe lauseid. Kes see on? Vali.', [
        ['Ta on 70 aastat vana. Ta ei tööta.', 'pensionär', 'üliõpilane', 'kokk'],
        ['Ta õpib ülikoolis. Õhtuti töötab ta kohvikus.', 'üliõpilane', 'pensionär', 'bussijuht'],
        ['Ta ei tööta praegu. Ta otsib tööd.', 'töötu', 'pensionär', 'õpetaja'],
        ['Sinu kord: sa ei tööta, sa õpid ülikoolis. Kes sa oled?', 'üliõpilane', 'pensionär', 'bussijuht'],
      ], 'half', 'g_read'), { situation: true }), { task: 'R01', level: 2 }),
      'Lühikesed olukorrad, 3 min: õpilane loeb kaks lauset ja valib, kes see on. Võti: pensionär, üliõpilane, töötu, üliõpilane. Pärast küsi: „Mida pensionär ei tee?” — Ta ei tööta. Nii tuleb eitus kohe kasutusse.')),
      half(teach(tag(v6(B.choice('003_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula sõna. Vali ja korda.', [
        ['Sõna 1', 'linna', 'lina', 'linn'],
        ['Sõna 2', 'saada', 'sada', 'saad'],
        ['Sõna 3', 'kooli', 'koli', 'kool'],
        ['Sõna 4', 'tuppa', 'tuba', 'tupp'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 4 min, välted: ütle igast reast võtmes oleva sõna (linna, saada, kooli, tuppa); õpilane valib ja kordab. Eesti keeles muudab pikkus tähendust: lina (riie) — linna (Ma lähen linna); sada (100) — saada (Saada mulle sõnum!). Vene keeles pikkus tähendust ei muuda — kuula hoolega. Siis varjutamine: loe „Ma lähen linna ja saadan sõbrale sõnumi.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.speaking('003_p_picture', 'Pilt: meie maja.', 'Räägi pildi järgi: kes kus elab, mida teeb ja mida ei tee.', [
        'Kes elab esimesel korrusel? Mida ta teeb?',
        'Kes ei tööta? Miks sa nii arvad?',
        'Kes õpib? Kes töötab kodus?',
      ], [35, 60], ['… korrusel elab …', 'Ta … / Ta ei …']), { task: 'S06', fluency: true }),
      'Üks-ühele: õpilane kirjeldab pilti, õpetaja küsib pärast igat korrust „Ja mida ta ei tee?”. Siis kirjeldab õpetaja ühe korruse valesti ja õpilane parandab. Sujuvus: teine kord kirjeldab õpilane kogu maja kiiremini, ilma pausideta.'),
      hide(B.formtext('003_p_formtext', 'Pane tegusõna õigesse vormi.', 'Kirjuta sulgudes olev tegusõna õiges vormis. Mõni lause on eitav.', 'Jaani päev', [
        'Jaan [töötab] (töötama) kohvikus kokana. Ta [alustab] (alustama) tööd kell seitse.',
        '',
        'Hommikul ta [teeb] (tegema) putru ja kooki. Lõunal on kohvikus palju inimesi.',
        '',
        'Jaan ei [räägi] (rääkima) klientidega palju, sest ta on köögis. Õhtul ta ei [tööta] (töötama).',
        '',
        'Siis on ta kodus. Oskar ja Mia [mängivad] (mängima) isaga. Kadri [tuleb] (tulema) haiglast hilja. Nad [söövad] (sööma) koos õhtust.',
      ]), V5_DRILL),
      hide(B.examListen('003_p_listen', 'Grete räägib endast.', 'Kuula Grete videot kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Grete: Tere! Mina olen Grete. Ma olen kakskümmend kaks aastat vana.',
        'Grete: Ma olen pärit Pärnust, aga elan nüüd Tallinnas, Mustamäel.',
        'Grete: Ma õpin ülikoolis psühholoogiat.',
        'Grete: Õhtuti ma töötan kohvikus. Nädalavahetusel ma ei tööta.',
        'Grete: Ma räägin eesti, inglise ja natuke soome keelt. Vene keelt ma ei räägi.',
        'Grete: Vabal ajal ma ujun ja laulan kooris.',
      ], [
        ['Grete on pärit Tallinnast.', false], ['Grete elab praegu Mustamäel.', true], ['Grete õpib ülikoolis psühholoogiat.', true], ['Grete töötab kohvikus hommikuti.', false],
        ['Nädalavahetusel Grete töötab.', false], ['Grete räägib natuke soome keelt.', true], ['Grete räägib hästi vene keelt.', false], ['Vabal ajal Grete laulab kooris.', true],
      ], 'g_vocab'), V5_CUT),
      hide(tag(B.reading('003_p_board', 'Maja teadetetahvel.', 'Kolm naabrit kirjutasid teadetetahvlile. Loe ja vasta: kes see on?', 'Meie maja inimesed',
        'Toomas, 1. korrus: Tere, naabrid! Mina olen bussijuht. Ma töötan hommikul vara, kella viiest. Päeval ma magan, palun ärge helistage siis uksekella. Õhtuti olen kodus. Kui teil on raske kott, ma aitan hea meelega.\n\nOksana, 2. korrus: Tere! Me oleme uus pere teiselt korruselt. Mina praegu ei tööta, ma õpin eesti keelt. Ma otsin inimest, kes räägib minuga eesti keeles kaks korda nädalas. Ma oskan hästi süüa teha ja võin teile õpetada plovi.\n\nHärra Sepp, 3. korrus: Mina olen pensionär. Ma ei räägi palju, aga ma parandan hästi asju: toole, lampe ja jalgrattaid. Raha ma ei võta. Ma ei joo kohvi, aga tee ja kook on alati teretulnud. Kui teil on katki tool või lamp, koputage minu uksele. Ma olen kodus iga päev pärast lõunat.',
        [['Kes otsib eesti keele vestluskaaslast?', 'Oksana'], ['Kes magab päeval?', 'Toomas'], ['Kes ei taha raha?', 'härra Sepp|Sepp'], ['Kes oskab hästi süüa teha?', 'Oksana'], ['Kes aitab kottidega?', 'Toomas'], ['Kes ei joo kohvi?', 'härra Sepp|Sepp'], ['Kes on kodus iga päev pärast lõunat?', 'härra Sepp|Sepp']]), { task: 'R14' }), V5_CUT),
      hide(B.wordorder('003_p_order', 'Pane lause kokku.', 'Sõnad on segamini. Kirjuta lause, tegusõna on teisel kohal.', ['Sofia ei tööta veel kontoris.', 'Malle jalutab iga päev pargis.', 'Grete töötab õhtuti kohvikus.', 'Härra Sepp ei räägi palju.', 'Oksana õpib iga päev eesti keelt.', 'Ma ei saa veel kõigest aru.', 'Jaan alustab tööd kell seitse.', 'Toomas ei ole õhtul tööl.']), V5_DRILL),
      hide(teach(B.rolecards('003_p_roles', 'Trepil uue naabriga.', 'A küsib, B vastab oma kaardi järgi. Siis vahetage.',
        'Oled Sofia. Küsi Oksanalt: kus ta töötab, mida ta õpib, mis keeli ta räägib, kus tema tütar käib. Kirjuta vastused üles. Räägi ka endast.', 'Oled Oksana. Sinu kaart: sa ei tööta praegu; õpid eesti keelt kolm korda nädalas; räägid vene ja kasahhi keelt, inglise keelt mitte; tütar käib lasteaias. Vasta ja küsi Sofialt.',
        ['Kas sa töötad?', 'Mis keeli sa räägid?', 'Mina ei tööta veel.'], ['Ei, ma ei tööta praegu.', 'Ma õpin…', 'Aga sina?']), 'Üks-ühele: õpetaja on Oksana ja vastab kaardi järgi, vähemalt kaks eitavat lauset; õpilane kirjutab vastused üles. Siis vahetage.'), V5_CUT),
      hide(tag(B.speaking('003_p_explain', 'Seleta Gretele.', 'Grete ei olnud õhtul kodus. Räägi talle, kes meie majas elab ja mida teeb.', ['Kes elab esimesel korrusel? Mida ta teeb?', 'Kes elab teisel korrusel?', 'Kes ei tööta praegu? Miks?', 'Mis keelt Andri ja Oksana ei räägi?', 'Kes on härra Sepp?'], [60, 90], ['Esimesel korrusel elab…', 'Oksana ei…', 'Härra Sepp on…']), { task: 'S13' }), V5_CUT),
      hide(tag(B.writing('003_p_write', 'Pilt: kes mida teeb?', 'Vaata pilti. Kirjuta 8 minutit järjest: kes mida teeb ja mida mitte.', [6, 9], ['töötab', 'õpib', 'räägib', 'ei'], 2), { task: 'W06', fluency: true }), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.ideaCard('003_t_agree', 'Mis tuleb plakatile?', 'Küsi paariliselt ja leppige kokku neli asja plakatile. Siis vahetage.', 'Teie rühm teeb plakatit „Meie rühm”. Iga inimese kohta on neli lauset, üks neist on eitav. Sina kirjutad oma paarilisest: kõigepealt küsid, siis lepite kokku.',
        ['kus ta elab', 'mida ta teeb', 'mis keeli ta räägib', 'mida ta ei tee', 'mida ta vabal ajal teeb', 'kust ta pärit on'], 'Mis neli asja tulevad plakatile?', [45, 90]), {
        taskType: 'interview',
        support: ['Kus sa elad? Mida sa teed?', 'Kas sa töötad? — Ei, ma ei tööta.', 'Hea mõte! Kirjutame: …'],
        stretch: 'Küsi ka üks „Miks?” küsimus ja pane vastus plakatile.',
      }), { task: 'S12', main: true, level: 4 }),
      'Üks-ühele: õpetaja on paariline ja tahab plakatile ainult tööd ja keeli; õpilane küsib ka teisi asju ja pakub ühe eitava lause. Leppige kokku neli asja. Siis vahetage: õpetaja küsib õpilaselt. Põhiülesanne, 10 min. Paranda ainult olevikku ja eitust (ta töötab, ta ei tööta). Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks „Miks?” küsimus.'),
      teach(tag(v6(B.writing('003_t_write', 'Tekst plakatile.', 'Kirjuta paarilisest 3–5 lauset, üks eitav. Paariline loeb ja vastab.', [3, 5], ['elab', 'töötab', 'õpib', 'ei'], 2), {
        peerReply: true, realAddressee: 'kursusekaaslane, kes loeb plakati teksti ja vastab',
      }), { task: 'W03' }),
      'Kirjutamine + kaaslase vastus, 6 min (mooduli kaaslase vastus): õpilane kirjutab kokkuleppe neli asja; siis lehed vahetuvad, paariline loeb oma teksti ja kirjutab alla ühe vastuse: „Õige!” või „Ei, ma ei … Ma …”. Üks-ühele: õpilane kirjutab õpetaja kohta, õpetaja loeb ja vastab päriselt.'),
      hide(B.phrasebank('003_t_phrases', [['Kokku leppida', ['Mis sa arvad, kas … sobib?', 'Hea mõte!', 'Ei, see ei sobi, sest …', 'Lepime kokku: …']], ['Eitav lause', ['Ta ei tööta praegu.', 'Ta ei räägi soome keelt.', 'Ta ei ela kesklinnas.']]]), V6_CUT),
      homeTask(teach(B.writing('003_t_home', 'Kodus: minu naaber.', 'Kirjuta 3–4 lauset oma naabrist. Harjuta → moodul 1.', [3, 4], ['elab', 'töötab', 'ei'], 2),
      'Kodutöö: õppija kirjutab päris naabrist või kolleegist (nimi võib olla muudetud): kus ta elab, mida ta teeb ja mida ta ei tee. Järgmise tunni alguses loeb ta ühe lause ette. Harjuta → moodul 1: olevik ja eitus olukordades (10 min).')),
      hide(teach(tag(B.speaking('003_t_video', 'Kodus: minu kursusekaaslane.', 'Salvesta kodus: räägi kursusekaaslasest. Harjuta → moodul 1.', [
        'Kes ta on ja kus ta elab?',
        'Mida ta teeb? Mida ta ei tee?',
        'Mis keeli ta räägib?',
      ], [35, 60]), { task: 'S15', fluency: true }), 'Kodus üksi: õpilane salvestab plakati järgi; järgmise tunni alguses kuulate koos ja õpetaja märgib ühe hea lause ja ühe vormi, mida parandada. Harjuta → moodul 1: olevik ja eitus olukordades (10 min).'), V6_CUT),
      half(exitCheck(teach(tag(B.speaking('003_t_exit', 'Väljumine: minu kursusekaaslane.', 'Räägi 30 sekundiga kursusekaaslasest. Üks lause on eitav.', [
        'Kus ta elab? Mida ta teeb? Mida ta ei tee?',
      ], [20, 40], '', 'g_use'), { task: 'S02', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane räägib üksi 30 sekundit plakati järgi. Üks-ühele: õpilane räägib õpetajast (kelle kohta ta plakati kirjutas). Kontrolli ainult üht: kas eitav lause on õige (ta ei tööta).'))),
      half(teach(selfcheck('003_t_self', ['Saan Malle jutust aru: kes mida teeb ja mida ei tee.', 'Ütlen: ta töötab, ta ei tööta, ma ei ole.', 'Paariline ütleb, et plakatil on kõik õige.'], 'Tund 3 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (paariline) ütleb, kas plakatil oli kõik õige. Õpilane kirjutab ühe eitava lause tõendiks.')),
      hide(B.text('003_t_sit', 'Oskari plakat', 'Oskar käib koolis. Koolis teevad lapsed plakatit „Minu pere inimesed”. Oskar kirjutas juba onu Viktorist. Nüüd tahab ta kirjutada tädi Sofiast. Sofia ja Oskar lepivad kokku, mis plakatile tuleb. Siis teeb Sofia lühikese video Oskari sõpradele.'), V5_CUT),
      hide(tag(B.insertion('003_t_poster', 'Oskari plakat.', 'Loe Oskari plakatit. Vali igasse lünka sobiv lause. Üks lause jääb üle.', 'Minu onu Viktor', [
        'Minu vanaema vend on Viktor. Ta on kuuskümmend kaks aastat vana. [[Viktor elab Tallinnas, meie lähedal.]] Tal on ka talu Kõrvemaal. Seal on vana maja, saun ja suur aed.',
        '',
        'Viktor ei tööta enam, ta on pensionär. Aga ta ei istu kodus. [[Ta parandab naabrite jalgrattaid.]] Ka minu ratas on tema töö! Ta ei võta raha, ta tahab ainult kohvi ja kooki.',
        '',
        'Viktor räägib eesti ja vene keelt. Inglise keelt ta ei räägi. [[Ta ütleb, et see on liiga raske.]] Mina õpetan talle inglise sõnu. Ta teab juba kümme inglise sõna.',
        '',
        'Pühapäeval sõidame me Viktori talusse. Sõit kestab üks tund. [[Viktor kütab meile sauna ja Mia mängib koeraga.]] Mina ja Viktor parandame aias jalgratast. Muki ei mängi, ta magab päikese käes.',
        '',
        'Õhtul me ei sõida kohe koju. [[Me sööme koos ja räägime.]] Viktor räägib lugusid, kui ta oli noor. Siis ta ei olnud pensionär, ta oli bussijuht. Ta sõitis iga päev Tallinnast Tartusse ja tagasi.',
        '',
        'Viktor ei ela üksi. Tal on vana kass Miisu ja palju sõpru. [[Neljapäeviti mängib ta sõpradega malet.]] Ta ütleb, et male on parem kui televiisor. Viktor on parim onu maailmas!',
      ], ['Viktor töötab iga päev kontoris.']), { task: 'R16' }), V5_CUT),
      hide(B.rubric('003_t_rubric', 'Kas plakat on valmis?', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kokkuleppes on neli asja ja nende järjekord.', 'Tekstis on vähemalt seitse lauset, kaks neist eitavad.', 'Tegusõnad on õiges vormis: ma elan, ta töötab, ma ei tööta.', 'Video on arusaadav ja kestab umbes minuti.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 004 listening: my data; the module's last teaching lesson
  'a2-004': {
    title: 'Minu andmed',
    canDo: 'Ma räägin sekretäriga oma andmetest (nimi tähthaaval, sünniaeg, telefon, e-post), leian nimekirjast vead ja palun need parandada.',
    teacherPage: P004,
    discover: [
      teach(B.review('004_d_hook', [['Mida sa teed? Mida sa ei tee? Ütle kaks lauset.', 'a2-003'], ['Kes elab sinu majas? Mida ta teeb?', 'a2-003'], 'Kus sa praegu elad? Ütle linn ja linnaosa.']), planNote(P004)),
      tag(v6(B.vocab('004_d_vocab', 'Tunni sõnad.', ['eesnimi — имя', 'perekonnanimi — фамилия', 'sünniaeg — дата рождения', 'aadress — адрес', 'telefon — телефон', 'e-post — электронная почта', 'kodakondsus — гражданство', 'allkiri — подпись', 'number — номер', 'tähthaaval — по буквам']),
        { review: ['praegu', 'korrus', 'kiiresti'] }), { topic: ['sünniaeg', 'tähthaaval', 'sekretär', 'sekretäri', 'sekretärile', 'sekretäriga', 'nimekiri', 'nimekirjas', 'nimekirja', 'linnaosavalitsus', 'ametnik', 'andmed', 'andmeid', 'andmetes', 'parandus', 'parandused', 'parandada', 'postiindeks', 'ätt', 'punkt', 'isikukaardid', 'elukohateates', 'allkirja', 'ankeet', 'ankeedi'] }),
      twice(tag(B.listening('004_p_call', 'Ametnik helistab.', 'Ametnik kontrollib Tarase andmeid. Kuula kaks korda ja täida lüngad.', [
        'Ametnik: Tere! Siin Mustamäe linnaosa valitsus. Kas räägin Taras Kovalenkoga?',
        'Taras: Jah, tere! Mina olen.',
        'Ametnik: Teie elukohateates on üks viga. Mis on teie perekonnanimi tähthaaval?',
        'Taras: K, O, V, A, L, E, N, K, O.',
        'Ametnik: Aitäh. Ja teie sünniaeg?',
        'Taras: Kahekümne seitsmes august tuhat üheksasada üheksakümmend seitse.',
        'Ametnik: Mis on teie korteri number?',
        'Taras: Kolm. Sõpruse puiestee 157, korter 3.',
        'Ametnik: Ja teie telefon on 5566 7788?',
        'Taras: Ei, see on vana number. Uus on 5566 7789.',
        'Ametnik: Selge, ma parandan. Palun tulge reedel ja pange allkiri.',
        'Taras: Hea küll. Kui kaua te reedel avatud olete?',
        'Ametnik: Kella kaheni. Nägemist!',
      ], ['Perekonnanimi: [Kovalenko]', 'Sünniaeg: [27.08.1997|27. august 1997]', 'Korteri number: [3|kolm]', 'Uus telefon: [5566 7789]', 'Taras peab tulema [reedel].', 'Reedel annab Taras [allkirja].', 'Reedel on linnaosavalitsus avatud kella [kaheni|14-ni].', 'Elukohateates oli üks [viga].']), { task: 'L10' })),
      B.notice('004_d_notice', 'Märka: mis kuus? mis kuupäeval?', [
        'Mis kuus? Ma olen sündinud **märtsis**, **augustis**, **jaanuaris** (-s).',
        'Mis kuupäeval? Ma olen sündinud 21. **märtsil**, 2. **augustil** (-l).',
        'Numbritega: 21.03.1995 = kahekümne esimene märts tuhat üheksasada üheksakümmend viis',
        'E-post: liene@post.ee — @ = ätt, . = punkt · Tähthaaval: O-Z-O-L-A',
        'Vene keeles „родилась 21 марта” — eesti keeles sündinud 21. märtsil (mitte „21. märts”).',
      ], 'half'),
      half(teach(tag(B.speaking('004_d_answer', 'Vasta nagu Taras.', 'Vasta samadele küsimustele enda kohta.', [
        'Mis on teie perekonnanimi tähthaaval?',
        'Mis on teie sünniaeg?',
        'Mis on teie telefoninumber?',
      ], [35, 60]), { task: 'S04', level: 3, fluency: true }),
      'Üks-ühele: õpetaja on ametnik ja küsib teie-vormis; õpilane vastab enda andmetega. Kui number on vale, ütle „Kas 5381 2264?” — õpilane parandab.')),
      hide(B.review('004_d_review', [['Kus Jaan töötab? Kas Sofia töötab?', 'a2-003'], 'Ütle kaks lauset endast: üks jaatav, üks eitav.', ['Mis keelt Andri ja Oksana ei räägi?', 'a2-003']]), V5_DRILL),
      hide(B.profiles('004_d_cards', 'Kolm isikukaarti.', 'Loe kaarte. Kirjuta lünka andmed.', [
        ['Sofia Mets', ['sündinud 14.03.1999', 'Akadeemia tee 30-12, 12611 Tallinn', 'tel 5381 2246', 's.mets@post.ee'], ['Sofia sünniaeg on [14.03.1999|14. märts 1999].', 'Ta on sündinud [märtsis].', 'Tema postiindeks on [12611].', 'Tema korteri number on [12].']],
        ['Olga Ivanova', ['sündinud 12.05.1992', 'Pae 25-14, 13612 Tallinn', 'tel 5123 4890', 'Eesti kodanik'], ['Olga on sündinud [mais].', 'Ta elab [Tallinnas].', 'Olga on [Eesti] kodanik.', 'Tema telefon on [5123 4890].']],
        ['Taras Kovalenko', ['sündinud 27.08.1997', 'Sõpruse pst 157-3, 13417 Tallinn', 'tel 5566 7788', 'Ukraina kodanik'], ['Taras on [Ukraina] kodanik.', 'Ta on sündinud [augustis].', 'Tema maja number on [157].', 'Tema korteri number on [3|kolm].']],
        ['Grete Kuusik', ['sündinud 02.02.2004', 'Akadeemia tee 30-12, 12611 Tallinn', 'tel 5290 4411', 'Eesti kodanik'], ['Grete on sündinud [veebruaris].', 'Ta elab Sofiaga samas [korteris].', 'Grete on [Eesti] kodanik.', 'Tema telefon on [5290 4411].']],
      ]), V5_CUT),
      hide(tag(B.reading('004_d_info', 'Loe teadet.', 'Sofia peab oma elukoha registreerima. Loe teadet ja vasta lühidalt.', 'Kuidas registreerida elukohta?',
        'Kui te kolite uude koju, registreerige oma elukoht 30 päeva jooksul. Seda saab teha linnaosa valitsuses või internetis. Internetis on see kiirem, aga vaja on ID-kaarti ja arvutit.\n\nLinnaosa valitsusse tulge ID-kaardi või passiga. Kui te üürite korterit, võtke kaasa ka üürileping. Kui korter ei ole teie oma, peab omanik olema nõus.\n\nTeenindaja annab teile elukohateate. Kirjutage sinna oma ees- ja perekonnanimi ning sünniaeg. Kirjutage ka uus aadress, telefon ja e-post. Kirjutage trükitähtedega. Lõpus pange oma allkiri.\n\nElukoha registreerimine on tasuta. Mustamäe linnaosa valitsus on avatud esmaspäevast neljapäevani kell 8.30–17.00. Reedel on see avatud kell 8.30–14.00. Laupäeval ja pühapäeval on valitsus suletud.\n\nKüsimuste korral helistage telefonil 645 7700.',
        [['Mitme päeva jooksul tuleb elukoht registreerida?', '30 päeva jooksul|30 päeva'], ['Kus saab elukohta registreerida?', 'linnaosa valitsuses või internetis'], ['Mida tuleb kaasa võtta?', 'ID-kaardi või passi|ID-kaart või pass'], ['Mida võtab kaasa inimene, kes üürib korterit?', 'üürilepingu|üürileping'], ['Kuidas tuleb elukohateadet kirjutada?', 'trükitähtedega'], ['Kui palju registreerimine maksab?', 'tasuta|see on tasuta'], ['Millal on valitsus reedel avatud?', 'kell 8.30–14.00|8.30–14.00']]), { task: 'R08' }), V5_CUT),
      hide(tag(B.table('004_d_form', 'Sofia elukohateade.', 'Kirjuta ankeeti Sofia andmed. Vaata tema kaarti.', 'Rida, Andmed', [
        'Eesnimi | [Sofia]', 'Perekonnanimi | [Mets]', 'Sünniaeg | [14.03.1999]', 'Tänav ja maja | [Akadeemia tee 30]', 'Korter | [12]', 'Postiindeks | [12611]', 'Telefon | [5381 2246]', 'E-post | [s.mets@post.ee]',
      ], 'g_read'), { task: 'W07' }), V5_DRILL),
      hide(B.categorize('004_d_sort', 'Mis rida see on?', 'Pane andmed õigesse ankeedi ritta.', [
        ['nimi', ['Sofia', 'Mets', 'Olga Ivanova', 'Kovalenko']],
        ['sünniaeg', ['14.03.1999', '12. mai 1992', '27.08.1997', '2. veebruar 2004']],
        ['aadress', ['Akadeemia tee 30-12', 'Pae 25-14', '12611 Tallinn', 'Sõpruse pst 157-3']],
        ['kontakt', ['5381 2246', 's.mets@post.ee', '5290 4411', '5566 7789']],
      ], 'full', 'g_vocab'), V5_DRILL),
      hide(teach(tag(B.rolecards('004_d_call', 'Helista linnaosa valitsusse.', 'Sofia helistab linnaosa valitsusse. A küsib, B vastab. Siis vahetage.',
        'Oled Sofia. Tervita ja ütle oma nimi tähthaaval. Küsi: mida tuleb kaasa võtta, kas registreerimine maksab, millal valitsus reedel avatud on. Täna ja jäta hüvasti.', 'Oled teenindaja. Vasta: ID-kaart ja üürileping, registreerimine on tasuta, reedel kella kaheni. Küsi helistaja telefoninumbrit ja korda seda.',
        ['Tere! Minu nimi on Sofia Mets. M-E-T-S.', 'Mida ma pean kaasa võtma?', 'Palun korrake numbrit!'], ['Mustamäe linnaosa valitsus, tere!', 'Võtke kaasa…', 'Mis on teie telefoninumber?']), { task: 'S04' }),
        'Üks-ühele: õpetaja on teenindaja ja ütleb ühe numbri valesti; õpilane palub korrata ja kontrollib. Siis vahetage: õpetaja helistab, õpilane vastab teate järgi.'), V5_CUT),
      hide(teach(B.ideaCard('004_d_plan', 'Kuidas Sofia registreerib?', 'Sofia ja Grete arutavad. Lepi kokku, kus, millal ja kuidas Sofia elukoha registreerib.', 'Sofia peab elukoha registreerima. Ta ei tea, kas minna linnaosa valitsusse või teha seda internetis. Grete aitab tal otsustada.',
        ['internetis (ID-kaart ja arvuti)', 'linnaosa valitsuses', 'esmaspäeval kell 9', 'reedel enne kella kahte', 'üürileping kaasa', 'Malle nõusolek'], 'Kus, millal ja mis paberitega Sofia läheb?', [120, 180]),
        'Üks-ühele: õpetaja on Grete ja tahab, et Sofia läheks laupäeval; õpilane vaatab teatest, et laupäeval on suletud, ja pakub teise aja.'), V5_CUT),
    ],
    practice: [
      hide(B.gaps('004_d_months', 'Mis kuus? Mis kuupäeval?', 'Pane kuu nimi õigesse vormi: märtsis või 14. märtsil.', [
        'Liene on sündinud [märtsis]. (märts)', 'Liene sünnipäev on kahekümne esimesel [märtsil]. (märts)', 'Olga sünnipäev on kaheteistkümnendal [mail]. (mai)', 'Taras on sündinud [augustis]. (august)',
        'Grete sünnipäev on teisel [veebruaril]. (veebruar)', 'Kursus algab viieteistkümnendal [septembril]. (september)', 'Talvel, [jaanuaris], on Tallinnas külm. (jaanuar)', 'Uus aasta algab esimesel [jaanuaril]. (jaanuar)',
      ], '', 'half'), V6_CUT),
      tag(B.gaps('004_p_dates', 'Mis kuus? Mis kuupäeval?', 'Mõtle olukorrale. Kirjuta kuu õiges vormis.', [
        'Arst küsib, mis kuus sa oled sündinud. Ma olen sündinud [märtsis]. (märts)',
        'Ametnik küsib täpset kuupäeva. Ma olen sündinud 21. [märtsil]. (märts)',
        'Sinu sõbra sünnipäev on suvel. Ta on sündinud [augustis]. (august)',
        'Sa kutsud sõbra peole. Pidu on 2. [augustil]. (august)',
        'Uus kursus algab talvel. Kursus algab [jaanuaris]. (jaanuar)',
        'Keelekool kirjutab sulle kuupäeva. Kursus algab 15. [jaanuaril]. (jaanuar)',
        'Sinu laps läheb kooli. Kool algab 1. [septembril]. (september)',
        'Sa ütled telefonis e-posti. Märk @ on [ätt]. (@)',
        'Sinu kord: Ma olen sündinud [jaanuaris|veebruaris|märtsis|aprillis|mais|juunis|juulis|augustis|septembris|oktoobris|novembris|detsembris] … (sinu kuu)',
      ], '', 'full'), { task: 'G03' }),
      half(teach(tag(v6(B.choice('004_p_pron', 'Hääldusnurk: mis täht?', 'Kuula tähte. Vali ja korda.', [
        ['Täht 1', 'i', 'e', 'ü'],
        ['Täht 2', 'e', 'i', 'ä'],
        ['Täht 3', 'g', 'k', 'h'],
        ['Täht 4', 'j', 'i', 'h'],
      ], 'half', 'g_notice'), { pronunciation: 'tähed' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 4 min, tähestik: ütle igast reast võtmes oleva tähe eesti nimi (i = ii, e = ee, g = gee, j = jott); õpilane valib ja kordab. Vene keele mõjul aetakse segi e ja i (eesti „ee” on е, „ii” on и) ning h ja g. Siis ütle kaks nime tähthaaval (K-A-S-K, O-Z-O-L-A), õpilane kirjutab ja loeb tagasi; lõpuks ütleb õpilane oma perekonnanime tähthaaval.')),
      half(B.dictation('004_p_dict', 'Etteütlus. Andmed.', 'Õpetaja loeb andmed. Kirjuta need täpselt.', ['Minu nimi on Grete Kuusik.', 'Ma olen sündinud teisel veebruaril.', 'Minu aadress on Akadeemia tee 30-12.', 'Minu telefon on 5290 4411.', 'Minu e-post on g.kuusik@post.ee.'], 5)),
      B.examWriting('004_t_form', 'Keelekooli ankeet.', 'Täida keelekooli ankeet oma andmetega. Vasta igale küsimusele.', 'kusimustik', {
        situation: 'Keelekool tahab teada oma õppijate andmeid ja eesmärke.',
        questions: ['Ees- ja perekonnanimi:', 'Sünniaeg:', 'Aadress ja postiindeks:', 'Telefon ja e-post:', 'Kodakondsus:', 'Emakeel ja teised keeled:', 'Kus te töötate või õpite?', 'Miks te õpite eesti keelt?'],
      }),
      hide(teach(tag(B.speaking('004_p_spell', 'Tähthaaval.', 'Ütle paarilisele nimi tähthaaval, sünniaeg ja telefon. Paariline kirjutab ja loeb tagasi.', [
        'Mis on sinu perekonnanimi tähthaaval?',
        'Millal sa oled sündinud?',
        'Mis on sinu telefoninumber?',
      ], [35, 60], ['M-E-T-S', 'Ma olen sündinud … -l.']), { task: 'S08' }),
      'Üks-ühele: õpilane ütleb, õpetaja kirjutab tahvlile ja teeb ühe vea; õpilane kontrollib ja parandab. Siis vahetage: õpetaja ütleb oma (või välja mõeldud) andmed.'), V6_CUT),
      hide(tag(B.choice('004_p_notes', 'Lühikesed teated.', 'Loe teadet. Mida see tähendab? Vali õige vastus.', [
        ['Ankeedi ülaosas on kirjas: „Kirjutage trükitähtedega!”', 'Kirjuta suurte tähtedega.', 'Kirjuta pliiatsiga.', 'Kirjuta inglise keeles.'],
        ['Ankeedi lõpus on rida „Allkiri”. Mida sa sinna kirjutad?', 'Oma nime käega.', 'Oma aadressi.', 'Tänase kuupäeva.'],
        ['Ukse juures on silt: „Võtke number ja oodake!”', 'Võta järjekorranumber.', 'Helista sellele numbrile.', 'Kirjuta number ankeeti.'],
        ['Uksel on kirjas: „Vastuvõtt E–N 8.30–17.00”. Millal on lahti?', 'Esmaspäevast neljapäevani.', 'Ainult esmaspäeval.', 'Nädalavahetusel.'],
        ['Ankeedi real on kirjas: „Täidab ametnik”. Mida sa teed?', 'Ma ei kirjuta sinna midagi.', 'Ma kirjutan sinna oma nime.', 'Ma helistan ametnikule.'],
        ['Ankeedis on rida „Isikukood”. Mis see on?', 'Number sinu ID-kaardilt.', 'Sinu telefoninumber.', 'Sinu maja number.'],
        ['Leti peal on silt: „Teenindus on suletud”. Mida see tähendab?', 'Praegu ei saa siin abi.', 'Siin saab kohe abi.', 'Siin on kohvik.'],
        ['Ametnik ütleb: „Palun kirjutage loetavalt!” Mida ta tahab?', 'Kirjuta selgelt ja korralikult.', 'Kirjuta väga kiiresti.', 'Kirjuta ainult numbrid.'],
      ], 'full', 'g_vocab'), { task: 'R01' }), V5_DRILL),
      hide(tag(B.bankText('004_p_bank', 'Sofia täidab elukohateadet.', 'Loe teksti. Vali pangast igasse lünka sobiv sõna. Kaks sõna jääb üle.', 'Ametis', [
        'Esmaspäeval läks Sofia Mustamäe linnaosa valitsusse. Ukse juures võttis ta järjekorranumbri ja ootas kümme minutit. Siis kutsus teenindaja ta oma laua juurde.',
        '',
        'Teenindaja küsis Sofia [[ID-kaarti]] ja üürilepingut. Siis andis ta Sofiale elukohateate. Sofia kirjutas sinna oma nime [[trükitähtedega]]. Ta kirjutas ka oma [[sünniaja]], aadressi ja telefoni.',
        '',
        'Aadressi juures ei teadnud Sofia, mis on tema [[postiindeks]]. Teenindaja vaatas arvutist ja ütles: „12611.” Lõpuks pani Sofia lehe alla oma [[allkirja]].',
        '',
        'Teenindaja kontrollis andmeid ja ütles: „Kõik on korras. Registreerimine on [[tasuta]].” Sofia ütles aitäh ja läks rõõmsalt koju.',
      ], ['kohvri', 'emakeele']), { task: 'R04' }), V5_CUT),
      hide(tag(B.reading('004_p_read', 'Kiri perearstikeskusest.', 'Loe kirja. Vali igale lõigule pealkiri sulgudest.', 'Teie esimene visiit',
        '1. Tere, Sofia Mets! Aitäh, et valisite meie perearstikeskuse. Teie perearst on dr Kask. Esimene visiit on teisipäeval, 7. oktoobril kell 10.15. Visiit kestab umbes pool tundi.\n\n2. Palun tulge kümme minutit varem. Registratuuris täitke ankeet. Kirjutage sinna oma nimi, isikukood, aadress, telefon ja e-post. Kirjutage ka, kas teil on allergiaid. Kui te võtate ravimeid, kirjutage ka nende nimed.\n\n3. Võtke kaasa ID-kaart. Kui te ei saa tulla, helistage meile vähemalt üks päev ette. Meie telefon on 650 1234.\n\n4. Perearstikeskus asub Ehitajate teel 10, teisel korrusel. Bussipeatus on maja ees. Auto saab parkida maja taga.\n\nParimate soovidega\nMustamäe perearstikeskus',
        [['Lõik 1 (Visiidi aeg / Ravimid)', 'Visiidi aeg'], ['Lõik 2 (Ankeet registratuuris / Bussipeatus)', 'Ankeet registratuuris'], ['Lõik 3 (Kui te ei saa tulla / Allergia)', 'Kui te ei saa tulla'], ['Lõik 4 (Kuidas meid leida / Arsti nimi)', 'Kuidas meid leida'], ['Kes on Sofia perearst?', 'dr Kask'], ['Mida tuleb ankeeti kirjutada peale andmete?', 'allergiad ja ravimid|kas on allergiaid']]), { task: 'R09' }), V5_CUT),
      hide(B.errorfix('004_p_fix', 'Ametniku laual.', 'Need laused on valesti. Kirjuta iga lause õigesti.', [
        ['Ma olen sündinud märts.', 'Ma olen sündinud märtsis.'],
        ['Minu aadress on Akadeemia teel 30.', 'Minu aadress on Akadeemia tee 30.'],
        ['Ma olen sündinud kahekümne seitsmes augustil.', 'Ma olen sündinud kahekümne seitsmendal augustil.'],
        ['Mina on Ukraina kodanik.', 'Mina olen Ukraina kodanik.'],
        ['Ma tulen reedel kella kaks.', 'Ma tulen reedel kell kaks.'],
        ['Kas te kirjutasite minu nimi õigesti?', 'Kas te kirjutasite minu nime õigesti?'],
        ['Palun kirjutage trükitähed.', 'Palun kirjutage trükitähtedega.'],
        ['Minu telefon on uus, vana number ei töötab.', 'Minu telefon on uus, vana number ei tööta.'],
      ]), V5_DRILL),
      hide(teach(tag(B.speaking('004_p_432', 'Tutvustus kolm korda.', 'Tutvusta ennast kolm korda järjest: 90, siis 60, siis 45 sekundit.', ['Kes sa oled ja kust sa pärit oled?', 'Kus sa elad? Ütle aadress.', 'Mis on sinu sünniaeg?', 'Mida sa teed ja mis keeli räägid?', 'Miks sa õpid eesti keelt?'], [45, 90], ['Minu nimi on…', 'Ma elan…, korter…', 'Ma olen sündinud …-l.']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda, õpetaja hoiab aega (90, 60, 45 s). Iga kord on sisu sama, aga kõne sujuvam.'), V5_CUT),
    ],
    transfer: [
      hide(B.text('004_t_sit', 'Olukord: keelekooli nimekiri', 'Keelekooli nimekirjas on sinu andmetes vead. Sa lähed sekretäri juurde ja parandad need. Kodus vaata https://www.eesti.ee lehelt „elukoha registreerimine” ja kirjuta üks asi, mida sa teada said.'), V6_CUT),
      teach(tag(B.profiles('004_d_list', 'Keelekooli isikukaardid.', 'Loe kaarte. Kirjuta lünka andmed.', [
        ['Liene Ozola', ['sündinud 21.03.1995', 'Akadeemia tee 30-12, 12611 Tallinn', 'tel 5381 2246', 'liene@post.ee'], ['Liene on sündinud [märtsis].', 'Tema postiindeks on [12611].', 'Tema korteri number on [12|kaksteist].', 'Tema telefon on [5381 2246|53812246].']],
        ['Ahmed Hassan', ['sündinud 02.08.1990', 'Rüütli 5-7, 80010 Pärnu', 'tel 5566 1203', 'ahmed.h@mail.ee'], ['Ahmed elab [Pärnus].', 'Ta on sündinud [augustis].', 'Tema maja number on [5|viis].', 'E-postis on @ ehk [ätt].']],
        ['Daria Melnyk', ['sündinud 15.01.2001', 'Sõpruse pst 12-4, 13424 Tallinn', 'tel 5290 4411', 'daria.m@post.ee'], ['Daria on sündinud [jaanuaris].', 'Ta elab [Tallinnas].', 'Tema korteri number on [4|neli].', 'Tema telefon on [5290 4411|52904411].']],
      ], '3'), { task: 'R08', level: 3 }),
      'Põhiülesande sisend, 5 min: kolm isikukaarti nagu keelekooli nimekirjas. Õpilane leiab andmed ja kirjutab lünka. Lugemisstrateegia: „Vaata kõigepealt, mida lünk küsib: kuu, number või linn?” Siis küsi suuliselt: „Millal Liene on sündinud?” — 21. märtsil (Märka-kast). Liene kaart on sama, mis pildil põhiülesande juures: seal tuleb leida nimekirja vead.'),
      teach(tag(v6(B.rolecards('004_t_fix', 'Valed andmed.', 'Räägi sekretäriga. Leia nimekirjas vead ja palu need parandada.',
        'Oled sina ise. Keelekool on teisel korrusel. Ütle sekretärile oma nimi tähthaaval, sünniaeg, telefon ja e-post. Kontrolli, mida sekretär ütleb ja kirjutab. Kui midagi on valesti, palu parandada.',
        'Oled keelekooli sekretär. Loe õppija andmed nimekirjast kiiresti ette, kuula parandusi ja kirjuta need üles.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Vabandust, see ei ole õige.', 'Õige on … Tähthaaval: …', 'Palun korrake aeglasemalt!'],
        stretch: 'Kontrolli lõpus kõik andmed üle: „Kas nüüd on õige?”',
      }), { task: 'S10', main: true, level: 4 }),
      'Üks-ühele: õpetaja on sekretär. Varjatud info: õpetaja nimekirjas on õpilase perekonnanimes üks täht vale ja telefoninumbris on kaks numbrit omavahel ära vahetatud (nt 5381 2246 → 5381 2264); õpilane ei tea, mis on valesti. Takistus: sekretär loeb kiiresti — õpilane peab paluma korrata. Siis vahetage rollid: õpilane on sekretär ja teeb ise kaks viga. Põhiülesanne, 10 min; valmis lauseid kaardil ei ole. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kõik andmed üle kontrollida.'),
      hide(tag(B.examWriting('004_t_note', 'Sõnum keelekoolile.', 'Kirjuta keelekoolile 20–40 sõna: mis oli valesti ja mis on õige.', 'teade', {
        situation: 'Sekretär palus: kirjutage parandused ka e-kirjaga.',
        points: ['kes sa oled (nimi, rühm)', 'mis oli valesti', 'mis on õige', 'palu vastust'],
        words: [20, 40],
      }), { task: 'W08' }), V6_CUT),
      hide(tag(B.speaking('004_t_intro', 'Mina uuele inimesele.', 'Tutvusta ennast ilma märkmeteta. Kodus salvesta see veel kord.', [
        'Kes sa oled? Ütle nimi tähthaaval.',
        'Millal sa oled sündinud ja kus sa elad?',
        'Mida sa teed ja mis keeli sa räägid?',
      ], [35, 60]), { task: 'S15', fluency: true }), V6_CUT),
      homeTask(teach(v6(tag(B.examWriting('004_t_media', 'Kodus: minu eesti keele võrgustik.', 'Leia üks eestikeelne silt või teade. Harjuta → moodul 1.', 'teade', {
        situation: 'Vaata oma majas, poes, bussis või arsti juures. Leia üks eestikeelne silt või teade. Kirjuta oma meediapäevikusse.',
        points: ['kus sa selle nägid', 'mis seal oli kirjas (1–3 sõna)', 'üks uus sõna', 'kas sa said aru: jah või natuke'],
        words: [15, 30],
      }), { task: 'W02' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija leiab päris elust ühe eestikeelse sildi või teate (uksel, poes, bussis, arsti juures) ja kirjutab kolm-neli rida; võib teha ka foto. Järgmise tunni alguses loeb ta oma rea ette. Kes tahab rohkem: Keeleklikk (https://www.keeleklikk.ee), 1. osa. Harjuta → moodul 1: kuupäevad, sina / teie, olevik ja eitus (10 min).')),
      half(exitCheck(tag(B.speaking('004_t_exit', 'Väljumine: minu andmed.', 'Ütle 30 sekundiga: nimi tähthaaval, sünniaeg, telefon.', [
        'Nimi tähthaaval, sünniaeg (… -l), telefoninumber.',
      ], [20, 40], '', 'g_use'), { task: 'S02', level: 3, fluency: true }))),
      half(teach(selfcheck('004_t_self', ['Saan ametniku kõnest aru: nimi, kuupäev, numbrid.', 'Ütlen: Ma olen sündinud 21. märtsil. O-Z-O-L-A.', 'Leian nimekirjast vead ja sekretär parandab need.'], 'Tund 4 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (sekretär) ütleb, kas kõik vead said parandatud. Õpilane kirjutab ühe kuupäeva lause tõendiks.')),
      hide(tag(B.listening('004_t_listen', 'Maret alustab tundi.', 'Kuula Mareti sõnu kaks korda. Kirjuta, mida õppijad teevad.', [
        'Maret: Tere õhtust! Tere tulemast Keelekooli Sõna!',
        'Maret: Mina olen Maret. Ma olen pärit Viljandist, aga elan Tallinnas.',
        'Maret: Ma õpetan eesti keelt juba kümme aastat.',
        'Maret: Meie kursusel on kaksteist inimest ja nad on pärit üheksast riigist!',
        'Maret: Kõigepealt täitke palun ankeet. Siis räägib igaüks endast üks minut.',
        'Maret: Kui te ei saa aru, öelge julgelt: palun korrake!',
        'Maret: Kui teie andmed nimekirjas on valesti, minge pärast tundi sekretäri juurde. Sekretär on teisel korrusel.',
        'Maret: Pärast tundi on kohvipaus. Kohv ja tee on köögis.',
        'Maret: Kohvipausil rääkige palun ainult eesti keeles. Nii saate kiiresti tuttavaks.',
        'Maret: Järgmine tund on kolmapäeval kell kuus. Võtke kaasa vihik ja pastakas.',
        'Maret: Kodus salvestage palun lühike video, kus te tutvustate ennast. Saatke see mulle enne kolmapäeva.',
        'Maret: Kui te olete haige ja ei saa tulla, saatke mulle sõnum. Minu telefoninumber on tahvlil.',
        'Maret: Palun pange telefonid tunni ajaks kotti. Tunnis räägime, kuulame ja kirjutame palju.',
        'Maret: Nüüd alustame. Kes tahab esimesena ankeedi täita ja endast rääkida?',
      ], ['Õppijad kuulavad, sest Maret on nende [õpetaja].', 'Kõigepealt täidavad õppijad [ankeedi].', 'Siis räägib igaüks endast [üks minut|ühe minuti].', 'Kui sa ei saa aru, ütle julgelt: „Palun [korrake]!”', 'Kui andmed on valesti, mine [sekretäri] juurde.', 'Sekretär on [teisel] korrusel.', 'Pärast tundi joovad õppijad kohvi [köögis].', 'Kursusel on inimesi [üheksast|9] riigist.']), { task: 'L06', level: 3 }), V5_CUT),
      hide(teach(B.ideaCard('004_t_agree', 'Harjutame koos!', 'Lepi Tarasega kokku, kuidas te koos eesti keelt harjutate.', 'Sofia ja Taras elavad mõlemad Mustamäel. Nad tahavad ka väljaspool tundi eesti keelt rääkida. Nad lepivad kokku: mida, millal ja kus nad koos teevad.',
        ['kohvik pärast tundi', 'raamatukogu', 'jalutuskäik pargis', 'sõnumid eesti keeles', 'eesti film', 'telefonikõne'], 'Mida, millal ja kus te koos teete?', [120, 180]),
        'Üks-ühele: õpetaja on Taras ja tahab ainult filmi vaadata; õpilane pakub kahte muud asja ja lepib kokku päeva ja koha.'), V5_CUT),
      hide(teach(B.rubric('004_t_rubric', 'Mooduli projekt: kas kõik on valmis?', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Ankeedis on kõik andmed ja need on loetavad.', 'Kuupäev, aadress ja e-post on õiges vormis.', 'Sekretäriga ütleb õpilane nime tähthaaval ja palub vea parandada.', 'Kokkuleppes on mida, millal ja kus.', 'Tutvustus kestab umbes minuti: nimi, päritolu, elukoht, töö, keeled.']), 'Üks-ühele: õpetaja märgib read koos õpilasega.'), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 005 control 1: one sheet, 45 min, four skills × 10 points
  'a2-005': {
    title: 'Kontroll 1: mina ja minu andmed',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen ja kuulan lühikesi tekste endast ja teistest, kirjutan sõnumi ja räägin endast; ma tean oma punkte ja lävendeid.',
    teacherPage: P005,
    discover: [
      teach(B.text('005_d_start', 'Kontroll 1: kuidas punkte loetakse', 'Kontrollis on neli osa. Igas osas on 10 punkti, kokku 40. Sa töötad 45 minutit ilma abita. Ükski osa ei tohi olla 0 punkti. Hea tulemus: 60 % (Harno), 70 % (eksamiks valmis), 80 % (sertifikaat). Lõpus võrdled tulemust tunniga 1.'),
      `${planNote(P005)}\n\nPunktid ja lävendid (ütle õpilasele lihtsalt, tabel on allpool): Harno A2 eksamil on igas osas 20 punkti — korruta kontrolli punktid kahega. ${THRESHOLDS}`),
      tag(B.choice('005_d_polite', 'Lugemine 1. Mida sa ütled?', 'Loe olukorda ja vali sobiv lause. (5 punkti)', [
        ['Uus kursusekaaslane ütleb oma nime. Mida sa vastad?', 'Meeldiv tutvuda!', 'Head isu!', 'Jõudu tööle!'],
        ['Sa ei kuulnud ametniku küsimust. Mida sa ütled?', 'Vabandust, palun korrake!', 'Palun väga!', 'Pole viga!'],
        ['Sa tuled kell seitse õhtul keelekooli. Mida sa ütled?', 'Tere õhtust!', 'Tere hommikust!', 'Head ööd!'],
        ['Õpetaja aitas sind ankeediga. Mida sa ütled?', 'Suur aitäh!', 'Vabandust!', 'Tere tulemast!'],
        ['Sa küsid vanemalt võõralt inimeselt nime. Kuidas sa küsid?', 'Mis teie nimi on?', 'Mis su nimi on?', 'Kes sa oled?'],
      ], 'full', 'g_read'), { task: 'R01' }),
      tag(B.reading('005_d_letter', 'Lugemine 2. Uus naaber.', 'Loe teadet. Vasta igale küsimusele 1–3 sõnaga. (5 punkti)', 'Tere, head naabrid!',
        'Tere, head naabrid! Minu nimi on Irina Volkova. Ma olen pärit Narvast, aga nüüd elan Tartus, Annelinnas. Ma olen 45 aastat vana. Ma töötan haiglas, ma olen õde. Minu mees Peeter on eestlane ja töötab koolis. Meil on kaks last. Tütar Mari on kümme ja poeg Leo on kuus aastat vana.\n\nMeie pere räägib kodus eesti ja vene keelt. Lapsed räägivad eesti keelt juba väga hästi. Mina õpin eesti keelt keelekoolis kaks korda nädalas. Tunnid on esmaspäeval ja neljapäeval. Ma loen juba lihtsaid raamatuid, aga rääkida on veel raske. Peeter aitab mind iga päev.\n\nLaupäeval kell 15 ootame teid meile kohvile. Palun tulge, me tahame teiega tutvuda! Kui teil ei ole aega, koputage lihtsalt uksele ja öelge tere. Meie korter on neljandal korrusel. Irina',
        [['Kus Irina praegu elab?', 'Tartus|Annelinnas|Tartus, Annelinnas'], ['Mis tööd Irina teeb?', 'õde|ta on õde|töötab õena|töötab haiglas'], ['Mis keeli pere kodus räägib?', 'eesti ja vene keelt|eesti ja vene'], ['Mis on Irinale veel raske?', 'rääkida|rääkimine'], ['Millal ootab Irina naabreid kohvile?', 'laupäeval|laupäeval kell 15|kell 15']]), { task: 'R15' }),
      twice(tag(B.examListen('005_d_clips', 'Kuulamine 1. Keelekooli vastuvõtus.', 'Kuulad kaks korda. Vali õige vastus. (5 punkti)', 'choice', [
        'Teenindaja: Tere! Kuidas ma saan aidata?',
        'Mees: Tere! Ma tahan tulla eesti keele kursusele.',
        'Teenindaja: Väga hea. Mis teie nimi on?',
        'Mees: Minu nimi on Igor Orlov. O-R-L-O-V.',
        'Teenindaja: Kust te pärit olete?',
        'Mees: Ma olen pärit Valgevenest, aga elan Tallinnas, Lasnamäel.',
        'Teenindaja: Mida te teete?',
        'Mees: Ma olen bussijuht. Ma töötan hommikul, õhtul ma ei tööta.',
        'Teenindaja: Siis sobib teile õhturühm. Tunnid on teisipäeval ja neljapäeval kell kuus.',
        'Mees: Väga hea! Aga kui palju kursus maksab?',
        'Teenindaja: Kakssada eurot. Esimene tund on tasuta.',
      ], [
        ['Kust on mees pärit?', 'Valgevenest', 'Lätist', 'Leedust'],
        ['Kus mees elab?', 'Lasnamäel', 'Mustamäel', 'Kalamajas'],
        ['Mis tööd mees teeb?', 'Ta on bussijuht.', 'Ta on õpetaja.', 'Ta on kokk.'],
        ['Millal on tunnid?', 'teisipäeval ja neljapäeval', 'esmaspäeval ja kolmapäeval', 'ainult laupäeval'],
        ['Kui palju kursus maksab?', '200 eurot', '20 eurot', '300 eurot'],
      ], 'g_listen'), { task: 'L02' }), true),
      twice(tag(B.listening('005_d_voice', 'Kuulamine 2. Õpetaja sõnum.', 'Õpetaja jättis sõnumi. Kuulad kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Tere! Siin õpetaja Kersti keelekoolist.',
        'Homme on meie tund teisel korrusel, ruumis kaksteist.',
        'Tund algab kell kuus, aga palun tulge kümme minutit varem.',
        'Võtke kaasa ID-kaart, sest me täidame ankeedi.',
        'Kui te ei saa tulla, saatke mulle sõnum. Minu number on 5123 4567.',
        'Head õhtut!',
      ], ['Homme on tund ruumis [12|kaksteist].', 'Tund algab õhtul kell [kuus|6|18].', 'Õpetaja palub tulla [kümme|10] minutit varem.', 'Kaasa tuleb võtta [ID-kaart|ID-kaardi].', 'Kui ei saa tulla, saada õpetajale [sõnum|sõnumi].'], 'g_listen'), { task: 'L03' }), true),
      teach(tag(B.examWriting('005_d_msg', 'Kirjutamine. Sõnum uuele kursusekaaslasele.', 'Kirjuta 25–40 sõna, kõigist neljast punktist. (10 punkti)', 'teade', {
        situation: 'Sinu rühma tuleb uus õppija. Õpetaja palub igaühel kirjutada talle lühikese sõnumi endast.',
        points: ['kes sa oled ja kust sa pärit oled', 'kus sa elad ja mida sa teed', 'mis keeli sa räägid', 'üks küsimus uuele õppijale'],
        words: [25, 40],
      }), { task: 'W02' }), 'Üks-ühele: õpilane kirjutab üksi, ilma abita; õpetaja hindab allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('005_d_talk', 'Rääkimine. Tutvumine.', 'Räägi endast, vasta küsimustele ja küsi õpetajalt kaks küsimust. (10 punkti)', [
        'Räägi endast: kes sa oled, kust sa pärit oled, kus sa elad?',
        'Mida sa teed ja mis keeli sa räägid?',
        'Küsi õpetajalt kaks küsimust.',
      ], [35, 60]), { task: 'S01' }),
      'Üks-ühele: õpetaja on eksamineerija; see on tunni 1 külma ülesande paralleel (uued küsimused, sama hindamine). Ära aita. Hinda allpool oleva juhendi järgi ja võrdle lähtepunkti märkmetega.'),
      teach(B.table('005_d_result', 'Minu tulemus.', 'Kirjuta punktid. Harno skaala: korruta kahega. Ükski osa ei tohi olla 0.', 'Osa, Punktid (/10), Harno skaala (/20), Lähtepunkt (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Lähtepunkti veerus on tunni 1 sama oskuse protsent. Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 1), kuulamine → tunni 4 salvestis uuesti ilma tekstita, kirjutamine → sama sõnum parandatult, rääkimine → uus salvestus.'),
      B.rubric('005_d_rubric', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab iga rida 0–2 punkti. Kumbki osa: 5 rida, 10 punkti.', [
        'Kirjutamine, sisu: 2 = kõik neli punkti; 1 = kaks-kolm punkti; 0 = üks punkt või vähem.',
        'Kirjutamine, pikkus ja sõnum: 2 = 25–40 sõna ja kõik on arusaadav; 1 = alla 25 sõna või osa on segane; 0 = sõnumist ei saa aru.',
        'Kirjutamine, olema ja olevik: 2 = vormid on peaaegu alati õiged (olen, elan, ei tööta); 1 = mitu viga, aga sõnum on selge; 0 = vead segavad mõistmist.',
        'Kirjutamine, küsimus: 2 = küsimus on õige ja sobib; 1 = küsimus on arusaadav, aga vigane; 0 = küsimust ei ole.',
        'Kirjutamine, algus ja lõpp: 2 = tervitus ja lõpp sobivad; 1 = üks puudub; 0 = mõlemad puuduvad.',
        'Rääkimine, sisu: 2 = nimi, päritolu, elukoht, töö või õpingud ja keeled; 1 = pool sellest; 0 = üks-kaks fakti.',
        'Rääkimine, küsimused: 2 = kaks arusaadavat küsimust; 1 = üks; 0 = ei ühtegi.',
        'Rääkimine, vormid: 2 = olema ja olevik on peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vead segavad mõistmist.',
        'Rääkimine, suhtlus: 2 = vastab küsimustele ja palub vajadusel korrata; 1 = vastab osaliselt; 0 = ei saa küsimustest aru.',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada.',
      ]),
      hide(B.text('005_d_situation', 'Kordame', 'Enne kontrolli kordame mooduli tähtsamat: tutvumine, viisakad väljendid, olema ja olevik, kuupäevad ja ankeet.'), V5_CUT),
      hide(B.notice('005_d_notice', 'Mooduli kokkuvõte', ['Tutvumine: **Minu nimi on… Ma olen pärit …-st. Ma elan …-s.**', 'Viisakus: **palun, aitäh, vabandust, palun korrake**', 'Olevik: **ma elan / ei ela**, ta **töötab** / **ei tööta**', 'Sina ↔ teie: **kust sa pärit oled?** ↔ **kust te pärit olete?**', 'Kuupäev: **Ma olen sündinud 12. mail.**']), V5_CUT),
      hide(B.vocab('005_d_vocab', 'Mooduli põhisõnad.', ['ankeet — questionnaire', 'pärit olema — to be from', 'elukoht — place of residence', 'sünniaeg — date of birth', 'perekonnanimi — surname', 'kordama — repeat', 'tutvuma — get acquainted', 'õpetaja — teacher', 'kursus — course', 'vastama — answer']), V5_CUT),
      hide(B.reading('005_d_read', 'Loe: Kooriseltsi uus liige.', 'Loe teksti ja vasta küsimustele.', 'Viktor laulab kooris',
        'Viktor on 63 aastat vana. Ta on pärit Narvast, aga elab Tallinnas juba kakskümmend aastat. Ta on pensionär. Viktor räägib vene ja eesti keelt, soome keelt ta ei räägi. Kaks kuud tagasi nägi ta kuulutust: kooriselts otsib uusi lauljaid. Viktor kirjutas seltsile sõnumi ja läks esimesse proovi. Seal tutvus ta Mareti ja Ljubaga. Maret on üliõpilane, Ljuba õpib eesti keelt. Nüüd laulavad nad koos igal kolmapäeval. Viktor ütleb: „Kooris ma õpin eesti keelt kõige paremini, sest me laulame ja räägime palju.”',
        [['Kus Viktor elab?', 'Tallinnas'], ['Mis keelt Viktor ei räägi?', 'soome keelt|soome'], ['Kuidas Viktor kooriseltsi leidis?', 'nägi kuulutust|kuulutusest'], ['Kellega ta proovis tutvus?', 'Mareti ja Ljubaga|Maret ja Ljuba'], ['Millal nad laulavad?', 'igal kolmapäeval|kolmapäeval']]), V5_CUT),
      hide(B.profiles('005_d_cards', 'Kes nad on?', 'Loe kaarte ja kirjuta lünka sobiv sõna.', [
        ['Kati', ['20 aastat vana', 'pärit Tartust', 'üliõpilane', 'räägib eesti ja inglise keelt'], ['Kati [on] pärit Tartust.', 'Ta [õpib] ülikoolis.']],
        ['Viktor', ['63 aastat vana', 'pärit Narvast', 'pensionär', 'ei räägi soome keelt'], ['Viktor [on] pensionär.', 'Ta [ei räägi] soome keelt.']],
        ['Oksana', ['35 aastat vana', 'pärit Almatõst', 'õpib eesti keelt', 'sündinud augustis'], ['Oksana on [35] aastat vana.', 'Ta on sündinud [augustis].']],
      ]), V5_CUT),
      hide(B.manymatch('005_d_match', 'Mida öelda?', 'Ühenda olukord ja lause.', ['Sa ei saa aru.', 'Sa tutvud.', 'Sa astusid kellelegi jalale.', 'Sa saad abi.', 'Sa lähed ära.', 'Sa tuled tundi hiljem.'], ['Palun korrake!', 'Meeldiv tutvuda!', 'Vabandust!', 'Suur aitäh!', 'Nägemiseni!', 'Vabandust, ma hilinesin!'], 'full', 'g_use'), V5_DRILL),
      hide(B.wordforms('005_d_forms', 'Olevik.', 'Kirjuta tegusõna õiges vormis.', [
        ['olema', 'te', 'olete'], ['elama', 'nad', 'elavad'], ['töötama', 'ma (eitus)', 'ei tööta'], ['õppima', 'ta', 'õpib'], ['rääkima', 'me', 'räägime'], ['olema', 'ta (eitus)', 'ei ole'],
      ]), V5_DRILL),
      hide(B.transformation('005_d_trans', 'Küsi viisakalt.', 'Kirjuta küsimus teie-vormis.', [
        ['Mis su nimi on?', 'Mis teie …?', 'Mis teie nimi on?'], ['Kus sa elad?', 'Kus te …?', 'Kus te elate?'], ['Kust sa pärit oled?', 'Kust te …?', 'Kust te pärit olete?'], ['Mis keeli sa räägid?', 'Mis keeli te …?', 'Mis keeli te räägite?'],
        ['Mida sa teed?', 'Mida te …?', 'Mida te teete?'], ['Kas sa töötad?', 'Kas te …?', 'Kas te töötate?'],
      ]), V5_DRILL),
      hide(B.errorfix('005_d_fix', 'Paranda viga.', 'Kirjuta lause õigesti.', [
        ['Ma olen pärit Tartu.', 'Ma olen pärit Tartust.'], ['Ta ei töötab.', 'Ta ei tööta.'], ['Ma olen sündinud mai.', 'Ma olen sündinud mais.|Ma olen sündinud mail.'], ['Kust te pärit oled?', 'Kust te pärit olete?'], ['Meie nimi on Anna ja Taras.', 'Meie nimed on Anna ja Taras.'], ['Kas te elab Tallinnas?', 'Kas te elate Tallinnas?'],
      ]), V5_DRILL),
      hide(B.transformation('005_d_reply', 'Vasta eesti keeles.', 'Loe olukorda ja kirjuta üks sobiv lause.', [
        ['Õpetaja ei kuulnud sinu nime.', 'Ütle nimi uuesti.', 'Minu nimi on Viktor.|Minu nimi on Anna.|Minu nimi on…'],
        ['Sa ei kuulnud telefoninumbrit.', 'Palu korrata.', 'Palun korrake telefoninumbrit.|Vabandust, palun korrake telefoninumbrit.'],
        ['Uus inimene ütleb oma nime.', 'Ütle, et sul on hea meel tutvuda.', 'Meeldiv tutvuda!'],
        ['Sa saad abi ankeedi täitmisel.', 'Täna.', 'Aitäh abi eest!|Suur aitäh abi eest!'],
        ['Sa ei tea, mida õpetaja küsis.', 'Palu küsimust aeglasemalt korrata.', 'Vabandust, palun korrake küsimust aeglasemalt.'],
        ['Sa lahkud keelekoolist.', 'Jäta viisakalt hüvasti.', 'Nägemiseni!|Head aega!'],
      ]), V5_DRILL),
      hide(B.gaps('005_d_gaps', 'Kordame vorme.', 'Kirjuta sulgudes olev sõna õiges vormis.', ['Ma [olen] pärit Narvast. (olema)', 'Kati [õpib] ülikoolis. (õppima)', 'Me [ei ela] Tallinnas. (elama, eitus)', 'Kas te [räägite] vene keelt? (rääkima)', 'Ma olen sündinud [augustis]. (august)', 'Nad [töötavad] koos. (töötama)']), V5_DRILL),
      hide(B.wordorder('005_d_order', 'Pane lause kokku.', 'Kirjuta sõnad õiges järjekorras.', ['Viktor elab Tallinnas juba kakskümmend aastat.', 'Ta nägi kuulutust kaks kuud tagasi.', 'Nüüd laulavad nad koos.', 'Kooris õpin ma eesti keelt.', 'Maret ja Ljuba õpivad samuti eesti keelt.', 'Viktor läks koori esimesse proovi.']), V5_DRILL),
      hide(B.truefalse('005_d_tf', 'Õige või vale?', 'Loe Viktori teksti uuesti.', [['Viktor on pärit Tartust.', false], ['Viktor on pensionär.', true], ['Viktor räägib soome keelt.', false], ['Viktor tutvus proovis Mareti ja Ljubaga.', true], ['Koor laulab igal reedel.', false], ['Viktor läks pärast sõnumi kirjutamist esimesse proovi.', true]]), V5_DRILL),
      hide(B.speaking('005_d_say', 'Proovieksam: tutvumine.', 'Vasta paarilise küsimustele, nagu eksami alguses.', ['Mis teie nimi on?', 'Kust te pärit olete?', 'Kus te elate?', 'Mida te teete?', 'Miks te õpite eesti keelt?'], [45, 75]), V5_CUT),
      hide(B.writing('005_d_write', 'Kordame kirjutamist.', 'Kirjuta 6–7 lauset uuest tuttavast: nimi, kust pärit, kus elab, mida teeb.', [6, 7], ['on', 'elab', 'töötab', 'räägib'], 2), V5_CUT),
    ],
    practice: [
      hide(B.tip('005_p_how', 'Kontroll: lugemine, kuulamine, keel (eksami vormis)', 'See leht on nagu Harno A2 eksami lugemine ja kuulamine. Tee kõik ilma abita. Kuulamisteksti loeb õpetaja kaks korda. Eesmärk on vähemalt 70%.', 'full'), V5_CUT),
      hide(B.choice('005_p_polite', 'Lugemine 1. Mida öelda?', 'Vali igasse olukorda sobiv lause.', [
        ['Uus kolleeg ütleb oma nime. Mida sa vastad?', 'Meeldiv tutvuda!', 'Head isu!', 'Jõudu tööle!'], ['Sa ei kuulnud telefoninumbrit. Mida sa ütled?', 'Palun korrake!', 'Palun võtke!', 'Pole viga!'],
        ['Sa lähed peolt koju. Mida sa ütled?', 'Aitäh, head ööd!', 'Tere tulemast!', 'Palun istuge!'], ['Vanem naine küsib teed. Kuidas sa alustad?', 'Teie peate minema otse.', 'Sa pead minema otse.', 'Nad peavad minema otse.'],
      ], 'full', 'g_use'), V5_DRILL),
      hide(B.reading('005_p_ad', 'Lugemine 2. Kuulutus.', 'Loe kuulutust ja vasta küsimustele.', 'Otsime uusi liikmeid!',
        'Tartu kooriselts otsib uusi lauljaid! Proovid on kolmapäeviti kell 19.00 Raatuse koolis, aulas. Laulda võivad kõik vanuses 18–65. Eesti keelt ei pea hästi oskama, aga sa pead tahtma õppida. Me laulame eesti, vene ja inglise keeles. Esimene proov on tasuta, siis maksab kuu 15 eurot. Pärast proovi joome koos teed ja räägime eesti keeles. Nii õpid sa keelt ja leiad uusi sõpru. Kõik on väga sõbralikud. Suvel on meil kontsert Tartu laululaval. Registreeri e-postiga koor@laul.ee. Kirjuta oma nimi, vanus ja telefon.',
        [['Mis päeval on proovid?', 'kolmapäeviti|kolmapäeval'], ['Kus on proovid?', 'Raatuse koolis'], ['Kes võivad laulda?', 'kõik vanuses 18–65|18–65-aastased'], ['Mis on esimese proovi hind?', 'tasuta|see on tasuta'], ['Mida pead e-kirja kirjutama?', 'nime, vanuse ja telefoni|nimi, vanus ja telefon']]), V5_CUT),
      hide(B.cloze('005_p_cloze', 'Lugemine 3. Sõnum.', 'Vali igasse lünka sobiv sõna.', 'Tere, Kadri!', [
        'Minu nimi {*on|olen|oled} Oksana. Ma {*olen|on|olete} pärit Kasahstanist, aga nüüd ma {*elan|elab|elavad} Tartus.',
        'Ma {*ei tööta|ei töötan|ei töötab} praegu, sest ma õpin eesti keelt. Minu tütar {*käib|käin|käivad} lasteaias.',
        'Kas {*te|sa|nad} saate mulle öelda, millal kursus algab? Minu telefon on 5321 9876. {*Aitäh|Vabandust|Tere}!',
      ]), V5_DRILL),
      hide(B.reading('005_p_notice', 'Lugemine 4. Teade majas.', 'Loe teadet ja vasta küsimustele.', 'Head naabrid!',
        'Head naabrid! Meie majas elab nüüd uus pere: Oksana, tema mees ja tütar Mia. Nad on pärit Kasahstanist ja elavad kolmandal korrusel. Oksana õpib eesti keelt ja räägib juba natuke. Laupäeval kell 15 on majas naabrite kohvipaus esimese korruse saalis. Palun tulge ja tutvuge uute naabritega! Kaasa võib võtta kooki või puuvilju. Tee ja kohvi pakub korteriühistu. Lastele on saalis mänguasjad ja joonistamise laud. Tulge julgelt kogu perega. Kui te ei saa tulla, võite Oksanale lihtsalt öelda trepikojas „Tere tulemast!”. Korteriühistu juhatus',
        [['Kes on uued naabrid?', 'Oksana, tema mees ja tütar Mia|Oksana pere'], ['Kus nad elavad?', 'kolmandal korrusel'], ['Millal on kohvipaus?', 'laupäeval kell 15|laupäeval'], ['Kus on kohvipaus?', 'esimese korruse saalis'], ['Mida võib kaasa võtta?', 'kooki või puuvilju']]), V5_CUT),
      hide(B.listening('005_p_listen', 'Kuulamine 1. Tutvustus.', 'Õpetaja loeb teksti kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Tere! Minu nimi on Anna Tamm.', 'Ma olen kakskümmend kaheksa aastat vana ja olen pärit Pärnust.', 'Praegu ma elan Tallinnas, Kalamajas.',
        'Ma töötan kontoris.', 'Ma räägin eesti, vene ja inglise keelt.', 'Minu sünnipäev on kolmandal märtsil.', 'Vabal ajal ma joonistan ja käin kinos.',
      ], ['Anna on [28|kakskümmend kaheksa] aastat vana.', 'Ta on pärit [Pärnust].', 'Ta elab [Kalamajas|Tallinnas].', 'Ta töötab [kontoris].', 'Tema sünnipäev on [3. märtsil|kolmandal märtsil].', 'Vabal ajal ta [joonistab] ja käib kinos.']), V5_CUT),
      hide(B.listening('005_p_listen2', 'Kuulamine 2. Ankeet telefonis.', 'Õpetaja loeb vestluse kaks korda. Täida ankeet.', [
        '— Hambaraviklinik, tere!', '— Tere! Ma tahan registreerida. Minu nimi on Markus Koval.', '— Kas te ütlete perekonnanime tähthaaval?', '— K, O, V, A, L.',
        '— Mis on teie sünniaeg?', '— Neljateistkümnes veebruar tuhat üheksasada üheksakümmend kaks.', '— Ja teie telefoninumber?', '— Viis üks üks, neli kaks, kolm null.',
        '— Aitäh. Teie aeg on esmaspäeval kell kümme. Palun tulge kümme minutit varem.',
      ], ['Perekonnanimi: [Koval]', 'Sünniaeg: [14.02.1992|14. veebruar 1992]', 'Telefon: [511 4230|5114230]', 'Aeg: [esmaspäeval] kell kümme', 'Tulla [kümme|10] minutit varem']), V5_CUT),
      hide(B.gaps('005_p_mix', 'Keel. Kümme punkti.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Mina [olen] Viktor. (olema)', 'Me [elame] Narvas. (elama)', 'Kati [õpib] ülikoolis. (õppima)', 'Kas te [räägite] inglise keelt? (rääkima)', 'Ma [ei tööta] täna. (töötama, eitus)',
      ]), V5_DRILL),
      hide(B.gaps('005_p_mix2', 'Keel. Veel viis punkti.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Nad [on] pärit Lätist. (olema)', 'Ma olen pärit [Tartust]. (Tartu)', 'Ma elan [Pärnus]. (Pärnu)', 'Ma olen sündinud [mais]. (mai)', 'Sa [oled] minu sõber. (olema)',
      ]), V5_DRILL),
      hide(B.wordorder('005_p_order', 'Keel. Pane lause kokku.', 'Kirjuta sõnad õiges järjekorras.', ['Minu tütar käib lasteaias.', 'Ma olen sündinud kolmandal märtsil.', 'Kas te saate mulle helistada?', 'Proovid on kolmapäeviti Raatuse koolis.']), V5_DRILL),
      hide(B.errorfix('005_p_fix', 'Keel. Paranda viga.', 'Kirjuta lause õigesti.', [
        ['Ma ei töötan.', 'Ma ei tööta.'], ['Ta on pärit Narva.', 'Ta on pärit Narvast.'], ['Te räägib eesti keelt.', 'Te räägite eesti keelt.'], ['Me elab Tartus.', 'Me elame Tartus.'],
      ]), V5_DRILL),
      hide(B.writing('005_p_write', 'Kirjutamine. Sõnum.', 'Kirjuta kooriseltsile 4–6 lauset: kes sa oled ja miks tahad laulda.', [4, 6], ['olen', 'elan', 'tahan'], 2), V5_CUT),
      hide(B.transformation('005_p_reply', 'Keel. Reageeri olukorrale.', 'Kirjuta eesti keeles üks sobiv lause.', [
        ['Keelekool küsib sinu nime ja päritolukohta.', 'Tutvusta ennast kahe lausega.', 'Minu nimi on… Ma olen pärit…'],
        ['Sa täidad ankeeti, kuid üks küsimus on raske.', 'Palu õpetajal korrata.', 'Vabandust, palun korrake küsimust.'],
        ['Õpetaja küsib, mida sa praegu teed.', 'Ütle, et õpid eesti keelt.', 'Ma õpin praegu eesti keelt.'],
        ['Õpetaja küsib sinu sünnikuud.', 'Vasta ühe lausega.', 'Ma olen sündinud märtsis.|Ma olen sündinud…'],
      ]), V5_DRILL),
      hide(B.speaking('005_p_say', 'Rääkimine. Tutvumine.', 'Vasta õpetaja küsimustele, nagu eksami alguses.', ['Mis teie nimi on?', 'Kust te pärit olete ja kus te elate?', 'Mida te teete?', 'Mis keeli te räägite?', 'Mida te vabal ajal teete?'], [45, 75]), V5_CUT),
    ],
    transfer: [
      hide(B.text('005_t_situation', 'Keelekooli esimene õhtu', 'See on peatüki päris lõpp: oled Keelekoolis Sõna esimesel õhtul. Täidad oma õppijakaardi, kirjutad õpetajale lühikese sõnumi ja tutvustad ennast uuele rühmale. Õpetaja hindab, eesmärk on vähemalt 70%.'), V5_CUT),
      hide(B.table('005_t_form', 'Kirjutamine 1. Õppijakaart.', 'Täida Keelekooli Sõna õppijakaart oma andmetega.', 'Andmed, Sinu vastus', ['Eesnimi | ', 'Perekonnanimi | ', 'Sünniaeg | ', 'Elukoht | ', 'Telefon | ', 'E-post | ', 'Mis keeli räägid? | ']), V5_DRILL),
      hide(B.letter('005_t_letter', 'Kirjutamine 2. Sõnum õpetajale.', 'Kirjuta Maretile 40–60 sõna: tutvusta ennast ja küsi kursuse kohta.', 'Tere, Maret!', 'Parimate soovidega', [40, 60]), V5_CUT),
      hide(B.listening('005_t_listen', 'Kuulamine. Õpetaja Maret.', 'Õpetaja loeb teksti kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Tere tulemast, uued õppijad! Mina olen Maret, teie eesti keele õpetaja.', 'Kohtume esmaspäeval ja kolmapäeval kell 18.00.', 'Pausil joome teed ja räägime ainult eesti keeles.',
        'Õpe kestab kümme nädalat. Esimene tund on täna tasuta.', 'Tunnis räägime palju paarilisega ja kasutame uusi sõnu kohe.', 'Kui vajad abi, küsi rahulikult õpetajalt või kursusekaaslaselt.', 'Kevadel teeme koos väikese keeleõhtu. Kõik on oodatud!',
      ], ['Õpetaja on [Maret].', 'Tunnid algavad kell [18.00|18|kuus].', 'Pausil joovad õppijad [teed].', 'Õpe kestab [kümme|10] nädalat.', 'Kevadel on [keeleõhtu].']), V5_CUT),
      hide(B.planning('005_t_plan', 'Enne sõnumit.', 'Kirjuta märksõnad: mida sa õpetajale kirjutad.', ['Kes sa oled?', 'Miks õpid eesti keelt?', 'Mida küsid kursuse kohta?'], 2), V5_CUT),
      hide(B.transformation('005_t_check', 'Kontrolli lauseid.', 'Kirjuta lause viisakalt (teie).', [['Kas sa saad mulle vastata?', 'Kas te …?', 'Kas te saate mulle vastata?'], ['Ütle palun, mis kell proov algab.', 'Öelge …', 'Öelge palun, mis kell proov algab.'], ['Tule kümme minutit varem!', 'Tulge …!', 'Tulge kümme minutit varem!'], ['Kirjuta mulle!', 'Kirjutage …!', 'Kirjutage mulle!']]), V5_DRILL),
      hide(B.writing('005_t_write', 'Kirjutamine 3. Sõnum pärast esimest tundi.', 'Kirjuta sõbrale 6–8 lauset: kus sa olid, kellega tutvusid ja mis sulle tunnis meeldis.', [6, 8], ['keelekool', 'tutvusin', 'meeldis'], 2), V5_CUT),
      hide(B.speaking('005_t_intro', 'Rääkimine 1. Tutvustus.', 'Esimene tund. Tutvusta ennast rühmale umbes üks minut.', ['Kes sa oled ja kust sa pärit oled?', 'Kus sa elad ja mida sa teed?', 'Mis keeli sa räägid?', 'Miks sa õpid eesti keelt?'], [60, 90]), V5_CUT),
      hide(B.rolecards('005_t_roles', 'Rääkimine 2. Dialoog.', 'Kohvipausil. Tutvuge ja küsige teineteiselt.', 'Oled uus kursusekaaslane. Tutvusta ennast. Küsi teiselt nimi, kust ta pärit on ja miks ta eesti keelt õpib. Kui ei saa aru, palu korrata.', 'Õpid Keelekoolis Sõna juba teist nädalat. Võta uus õppija vastu, küsi, kus ta elab ja mida ta teeb. Kasuta teie-vormi.', ['Meeldiv tutvuda!', 'Palun korrake!'], ['Tere tulemast!', 'Kus te elate?']), V5_CUT),
      hide(B.reading('005_t_reply', 'Lugemine. Keelekooli vastus.', 'Loe Keelekooli Sõna vastust ja vasta küsimustele.', 'Tere tulemast Keelekooli Sõna!',
        'Tere! Aitäh sõnumi eest. Väga tore, et tahad meiega eesti keelt õppida! Esimene tund on kolmapäeval kell 18.00 ruumis 204. Tule palun kümme minutit varem, siis täidad õppijakaardi ja tutvume rahulikult. Võta kaasa vihik, pastakas ja vesi. Tund kestab poolteist tundi, pausil joome teed ja räägime eesti keeles. Enne tundi kirjuta oma nimi kindlasti kursuse nimekirja. Kui sa ei saa küsimusest aru, ütle julgelt: „Palun korrake!” Riided võivad olla tavalised. Kui sa ei saa tulla, kirjuta meile. Kohtumiseni! Õpetaja Maret',
        [['Kus on esimene tund?', 'ruumis 204|Keelekoolis Sõna, ruumis 204'], ['Mis kell tund algab?', '18.00|kell kuus|kell 18.00'], ['Miks tulla kümme minutit varem?', 'õppijakaardi täitmiseks ja tutvumiseks|õppijakaardi täitmiseks|tutvumiseks'], ['Mida tuleb kaasa võtta?', 'vihik, pastakas ja vesi|vihik ja pastakas'], ['Mida teha, kui ei saa tulla?', 'kirjutada|kirjuta meile']]), V5_CUT),
      hide(B.rubric('005_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Kokku 70% = kontroll on sooritatud.', ['Ankeet on täidetud ja andmed on õiged.', 'Sõnumis on tervitus, info endast, küsimus ja lõpp (40–60 sõna).', 'Olevik ja olema on õiges vormis.', 'Suuline tutvustus on arusaadav ja kestab umbes minuti.', 'Dialoogis küsib ja vastab õpilane, kasutab viisakaid väljendeid.']), V5_CUT),
      hide(B.selfcheck('005_t_self', ['Ma täidan ankeedi ilma abita.', 'Ma kirjutan 40–60-sõnalise sõnumi endast.', 'Ma tutvustan ennast grupile.', 'Ma pean lühikese tutvumisdialoogi.'], 'Moodul 1 on läbitud'), V5_CUT),
    ],
  },
}, {
  'a2-001': 'EKS', 'a2-002': 'KUUL L→W', 'a2-003': 'AVAS R→W', 'a2-004': 'PROB L→S', 'a2-005': 'EKS',
});
