// A2 course (A1 → A2 roadmap), module 2 „Pere, inimesed ja kirjeldamine” (a2-006…010), stage A1+ (lessons 001–020).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26,
// 2026-12-08), in the pattern of A2 modules 1 and 5–20, at A1+ size: texts 80–120 words, audio ≤ 75 s, writing 20–45
// words, speech 30–60 s, instructions ≤ 12 words in plain words.
//   - every teaching lesson (006–009): ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; the teacher's plan in
//     minutes (lesson.teacherPage, printed in the teacher note of the lesson's „Mäletad?” block); a pronunciation corner
//     on the Harjuta sheet (data.pronunciation: 006 õ or o, 007 välted koti / kotti, 008 ü or i, 009 ö or õ);
//   - the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) replaces the „Leia reegel” table on
//     the sheet; its forms are produced by the Harjuta form task, whose hints are the dictionary form or a question word;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (006_p_tf and 009_p_who are off the sheet); every Harjuta form task ends with „Sinu kord”;
//   - Kasuta: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”) → home task
//     (homeTask, always „Harjuta → moodul 2”) → exit check (exitCheck: the main task's skill, 30 s or two sentences)
//     beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 006 interview (the family photo), 007 phone (the lost thing, hidden information), 008
//     message (a friend meets your relative at the bus station), 009 presentation (one of my people, no ready phrases);
//   - spaced retrieval: every vocab block carries data.review (3 words of lessons 2–6, used again in the input);
//   - real network: 006's invitation goes to a course-mate who answers (data.peerReply); 008's home task is the media log
//     („Minu eesti keele võrgustik”: one photo of a person on a real Estonian page, described in 3–4 sentences);
//   - COLD TASK of the module: 006_d_cold („Proovi kohe: minu pere”, 30 s without help, before the rule); its parallel is
//     the control's speaking (010_p_say) — the teacher compares the two notes.
//   006 LUGE R→S  „Minu pere” — an eight-year-old's school text about his family (reading). Outcome: talk about your family
//                 and interview a course-mate about his family photo (mul on kaks venda / mul ei ole õde, Kas sul on
//                 lapsi?); the family-tree picture is the information gap. The only lesson with the continuing story's
//                 cast (G7).
//   007 RÄÄK L→S  „Kelle oma see on?” — a call to the language school about a lost key (listening, new recording
//                 007_t_callb: „selle küljes”, no past tense). Outcome: ask whose a thing is, answer with the genitive
//                 (Tomi võti, minu õe kingitus) and get your lost thing back on the phone (hidden information).
//   008 KIRJ L→W  „Milline ta on?” — a voice message: please meet my mother at the bus station (listening). Outcome:
//                 describe a person so that another one recognises her (ta on pikk / tal on lühikesed hallid juuksed) and
//                 write the same kind of message to a friend. The comparative (pikem kui) is NOT taught here (audit: three
//                 grammar points in one A1+ lesson); it comes in module 7.
//   009 PROJ R→S  „Minu inimesed” — three new learners introduce themselves (reading). Outcome: introduce one person of
//                 your life without notes or phrases (ta elab, tal on, tema hobi); the business cards are Harno A2
//                 writing task 1; home: a text about your person to your teacher.
//   010 EKS       Control 2 (one sheet, 45 min): reading, listening, writing and speaking, 10 points each; raw points, the
//                 Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle module 1 (teacher note „Varasemast”); the speaking is parallel to the cold task 006_d_cold.
// Dictation (A2 keeps it): 007 and 008, five sentences each. Removed blocks stay in this file as hide(block, why) — ids and
// learners' answers are kept, and the practice engine (practice/engine/extract.js) still builds Harjuta items from their
// form tasks. The audit points of module 2 (audit-a2/lang-A.md, module 02: language 1–11, key 1–4, level 1–5) are fixed
// on the visible blocks and in the keys of the hidden ones. New recording: 007_t_callb (TartuNLP Neurokõne); the old
// 007_t_call keeps its mp3. No new pictures.
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-02', course: 'a2', title: 'Pere, inimesed ja kirjeldamine', level: 'A2', design: 'v2', template: 'v4' };

// one line for every block taken off the sheets by the v5 rewrite
const V5_CUT = 'v5 (2026-11-25): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased ainult ühes tunnis';
const V5_DRILL = 'v5 (2026-11-25): drill Harjutasse — lehelt maha, ülesanded jäävad Harjuta harjutusteks';
const V6_CUT = 'v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), Harjuta = olukord + konstruktsioon, reeglikast, väljumine, kodutöö ja hääldusnurk tulid asemele';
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
const P006 = {
  goal: 'õppija räägib kõigepealt ilma abita oma perest (mooduli külm ülesanne), loeb Oskari teksti „Minu pere”, ütleb mul on kaks venda / mul ei ole õde / Kas sul on lapsi?, küsitleb kursusekaaslast tema pere foto järgi ja kutsub ta kirjalikult külla; kursusekaaslane vastab.',
  core: 'Mäletad? suuliselt (3) → PROOVI KOHE: minu pere, ilma abita (3) → sõnad (3) → lugemine (8) → Märka (4) → olukorrad: kaks venda, ei ole venda (6) → hääldusnurk: õ või o (3) → kes see on? (2) → sugupuu, paaris (5) → PERE FOTO, küsitlus (10) → kutse + kaaslase vastus (6) → kodutöö (1) → väljumine: 30 s (3) → enesekontroll (2) = 59.',
  short: 'Proovi kohe → lugemine → Märka → olukorrad → pere foto → väljumine; sugupuu, hääldus ja kutse koju (Harjuta).',
  alt: 'üks-ühele: õpetaja näitab oma (või välja mõeldud) pere fotot ja õppija küsitleb; siis vastupidi. Kutse kirjutab õppija õpetajale kui kursusekaaslasele ja õpetaja vastab kirjalikult.',
  extra: 'õppija joonistab oma sugupuu ja ütleb iga inimese kohta ühe lause (Minu tädi elab Narvas. Tal ei ole lapsi.).',
  errors: ['„Mul on kaks vend” → kaks venda (arv + osastav)', '„Mul ei ole vend” → ei ole venda', '„Kas sul on last?” → Kas sul on lapsi?', '„Meil on neli inimest” (perest) → Meie peres on neli inimest'],
};
const P007 = {
  goal: 'õppija saab aru kõnest keelekooli (kadunud võti: kelle asi, milline, kus), ütleb kelle-vormi (Tomi, venna, õe, nende, minu oma), helistab administraatorile ja saab oma asja kätte (varjatud info: kastis on kaks sarnast asja) ning kirjutab teate „Leitud!”.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → kõne 2× (8) → Märka (4) → Proovi kohe: kelle oma? (4) → olukorrad: kelle? (6) → hääldusnurk: koti või kotti (3) → etteütlus (4) → kadunud asjade kast, paaris (5) → KÕNE KEELEKOOLI, varjatud infoga (10) → teade „Leitud!” (6) → kodutöö (1) → väljumine: 30 s (2) → enesekontroll (2) = 61.',
  short: 'kõne → Märka → olukorrad → kõne keelekooli → väljumine; etteütlus, kast ja teade koju (Harjuta).',
  alt: 'päris kast: õpetaja paneb lauale 6–8 asja (ka õppijate omad) ja küsib „Kelle … see on?”; õppijad vastavad ja annavad asja omanikule.',
  extra: 'õppija kirjeldab üht asja oma kotis nii, et paariline arvab, mis see on (Selle küljes on …, see on minu ema kingitus).',
  errors: ['„See on Tom võti” → Tomi võti', '„minu vend auto” → minu venna auto', '„Kes kott see on?” → Kelle kott see on?', '„See on mina oma” → minu oma', '„Võtmel on pall” → võtme küljes on pall'],
};
const P008 = {
  goal: 'õppija kuulab häälsõnumist välja, milline on Kerli ema (vanus, juuksed, prillid, riided, iseloom), ütleb ta on pikk / tal on lühikesed hallid juuksed, kirjeldab pildil inimest nii, et paariline arvab ta ära, ja kirjutab sõbrale sõnumi: mine mu pereliikmele bussijaama vastu.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → häälsõnum 2× (7) → Märka (4) → Proovi kohe: kirjelda inimest (4) → olukorrad: tal on … juuksed (6) → hääldusnurk: ü või i (3) → etteütlus (4) → kes on Kerli ema? pildil (5) → minu lähedane inimene, paaris (4) → SÕNUM SÕBRALE (10) → kodutöö (1) → väljumine: kaks lauset (2) → enesekontroll (2) = 58.',
  short: 'häälsõnum → Märka → olukorrad → pilt → sõnum sõbrale → väljumine; etteütlus ja hääldus koju (Harjuta).',
  alt: 'rühmas: üks õppija kirjeldab kursusekaaslast (ilma nimeta), teised arvavad; siis kirjutab igaüks sõnumi ja paariline ütleb, kas ta tunneks inimese bussijaamas ära.',
  extra: 'õppija kirjeldab kahte inimest pildil ja ütleb, mis on neil erinevat (Ühel on prillid, teisel ei ole).',
  errors: ['„Ta on hallid juuksed” → Tal on hallid juuksed', '„Tal on pikk juuksed” → pikad juuksed (mitmus)', '„Tal on sinine silmad” → sinised silmad', '„Ta on prillid” → Tal on prillid'],
};
const P009 = {
  goal: 'õppija loeb kolme uue õppija tutvustust, ütleb mina-lause tema-lauseks (elan → elab, mul on → tal on, minu → tema), kirjutab visiitkaardi järgi teksti (Harno A2 kirjutamine 1) ja tutvustab ilma märkmete ja valmis fraasideta üht oma inimest; kodus kirjutab temast õpetajale.',
  core: 'Mäletad? suuliselt (3) → sõnad (3) → lugemine (8) → Märka (4) → Proovi kohe: kes ta on? (4) → olukorrad: ta elab, tal on (6) → hääldusnurk: ö või õ (3) → visiitkaart (5) → uus naaber, ilma fraasideta (5) → MINU INIMENE, esitlus (10) → kodutöö (1) → väljumine: 30 s (3) → enesekontroll (2) = 57.',
  short: 'lugemine → Märka → olukorrad → minu inimene → väljumine; visiitkaart, naaber ja hääldus koju (Harjuta).',
  alt: 'üks-ühele: õppija näitab telefonis kolme fotot ja tutvustab neist ühte; õpetaja küsib kaks küsimust ja valib, kellest õppija kodus kirjutab.',
  extra: 'õppija tutvustab ka paarilise inimest (Tema õde elab Narvas. Tal on kaks last.).',
  errors: ['„Ta elan” → ta elab', '„Ta on tütar” → tal on tütar', '„Minu huvi on …” → minu hobi on … / mulle meeldib …', '„Ta pärit on Narvast” → Ta on pärit Narvast'],
};
const P010 = {
  goal: 'kontroll ilma abita: lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti; rääkimine on tunni 6 külma ülesande („Proovi kohe: minu pere”) paralleel; õppija võrdleb tulemust kontrolliga 1.',
  core: 'sissejuhatus (2) → lugemine 1 ja 2 (8) → kuulamine 1 ja 2, kumbki 2× (10) → kirjutamine (10) → rääkimine, üks-ühele (5) → tulemus ja võrdlus (5) → hindamine pärast tundi (5) = 45.',
  short: 'sama, rääkimine eraldi 5 minutiga järgmise tunni alguses.',
  alt: 'kui õppija on rühmas, räägib ta eksamineerijaga eraldi; teised teevad samal ajal kirjutamist.',
  extra: 'õppija kirjutab ühe lause: mis läks paremini kui tunnis 6 („Proovi kohe”).',
  errors: ['punktid toorpunktidena ja protsentidena segi: võrdle protsente', 'osa 0 punkti → ükski osa ei tohi olla 0 punkti'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 006 reading: my family
  'a2-006': {
    title: 'Minu pere',
    canDo: 'Ma räägin oma perest (kes, kui vana, kus elab, mida teeb), küsitlen kursusekaaslast tema pere foto järgi (Kas sul on lapsi? Mitu venda?) ja kutsun ta külla; tema vastab.',
    teacherPage: P006,
    discover: [
      teach(B.review('006_d_review', [['Kust sa pärit oled ja kus sa elad?', 'a2-005'], ['Ütle oma perekonnanimi tähthaaval.', 'a2-004'], 'Kes elab koos sinuga?']), planNote(P006)),
      teach(tag(B.speaking('006_d_cold', 'Proovi kohe: minu pere.', 'Räägi oma perest 30 sekundit. Ilma abita.', [
        'Kes on sinu peres?',
        'Kus nad elavad? Mida nad teevad?',
      ], [20, 45], '', 'g_use'), { task: 'S09', level: 3 }),
      'MOODULI KÜLM ÜLESANNE (3 min, enne sõnu ja reeglit): õpilane räägib ilma abita, õpetaja ei aita, ei paranda ega anna näidist. Märgi kolm rida 0–2: 1) sisu: mitu pereliiget ja üks detail igaühe kohta; 2) mul on / mul ei ole + arv (kaks venda); 3) seotud laused. Hoia märkmed alles: kontrolli 2 rääkimine (tund 10, 010_p_say) on selle paralleel — võrdle.'),
      tag(v6(B.vocab('006_d_vocab', 'Tunni sõnad.', ['pere — семья', 'vanemad — родители', 'laps — ребёнок', 'poeg — сын', 'tütar — дочь', 'vend — брат', 'õde — сестра', 'abikaasa — муж / жена', 'vanaema — бабушка', 'tädi — тётя']),
        { review: ['töötama', 'keel', 'praegu'] }), { topic: ['koer', 'kokk', 'lastearst', 'klassis', 'teises'] }),
      teach(tag(B.reading('006_d_oskar', 'Oskari pere.', 'Loe Oskari teksti. Vasta 1–3 sõnaga.', 'Minu pere',
        'Minu nimi on Oskar. Ma olen kaheksa aastat vana ja käin teises klassis. Meie pere elab Tallinnas. Meie peres on neli inimest ja üks koer.\n\nMinu isa nimi on Jaan. Ta on kokk ja töötab kohvikus. Minu ema nimi on Kadri. Ta on lastearst ja töötab haiglas. Mul on üks õde. Tema nimi on Mia ja ta on viis. Mul ei ole venda, aga mul on koer Muki.\n\nMinu vanaema Helgi elab Tartus. Ta on õpetaja. Isal on ka õde. Tema nimi on Sofia ja ta on minu tädi. Tädi Sofial ei ole lapsi. Ta elab praegu ka Tallinnas ja õpib eesti keelt.',
        [['Kus Oskari pere elab?', 'Tallinnas'], ['Mitu inimest on Oskari peres?', 'neli|4|neli inimest'], ['Mis tööd teeb Oskari ema?', 'lastearst|ta on lastearst|arst'], ['Kas Oskaril on vend?', 'ei|ei ole|ei, ei ole'], ['Kus elab Oskari vanaema?', 'Tartus'], ['Kes on Sofia Oskarile?', 'tädi|isa õde']]), { task: 'R13' }),
      'Lugemine, 8 min. Enne lugemist: õpilane vaatab pealkirja ja arvab, kes on Oskari peres (ema, isa, õde?); õpetaja kirjutab arvamused üles. Pärast lugemist võrdlevad nad arvamusi tekstiga ja õpilane vastab küsimustele. Siis mõtteküsimused suuliselt (endine Harjuta õige / vale, G26): „Kas Oskaril on kaks õde? Kas Mia on Oskarist vanem?” — õpilane parandab: „Ei, tal on üks õde.”'),
      B.notice('006_d_notice', 'Märka: mul on … / mul ei ole …', [
        'Mul on **üks vend**. Mul on **kaks venda**. (2, 3, 4 … + osastav)',
        'Mul **ei ole venda**. Meil **ei ole koera**. (ei ole + osastav)',
        'Küsimus: Kas sul on **lapsi**? — Jah, mul on kaks **last**. / Ei, mul ei ole **lapsi**.',
        'vend → **venda** · poeg → **poega** · tütar → **tütart** · sõber → **sõpra** · õde → **õde**',
        'Vene keeles „у меня нет брата” — eesti keeles mul ei ole venda (mitte „mul ei ole vend”).',
      ], 'full'),
      hide(teach(tag(why(B.table('006_d_rule', 'Leia reegel: kaks venda, ei ole venda.', 'Kirjuta puuduv vorm. Vaata Oskari teksti: „Mul ei ole venda.”', 'Mul on üks …, Mul on kaks …, Mul ei ole …', [
        'vend | [venda] | [venda]',
        'õde | [õde] | [õde]',
        'poeg | [poega] | [poega]',
        'tütar | [tütart] | [tütart]',
        'laps | [last] | [last/lapsi]',
        'koer | [koera] | [koera]',
        'sõber | [sõpra] | [sõpra]',
        'vanaema | [vanaema] | [vanaema]',
      ], 'g_notice'), [
        'kaks + osastav: kaks venda; ei ole + osastav: ei ole venda.',
        'õde: osastav on sama (kaks õde, ei ole õde).',
        'poeg → poega.',
        'tütar → tütart.',
        'laps → last (kaks last); küsimuses ja eituses ka lapsi: Kas sul on lapsi? Mul ei ole lapsi.',
        'koer → koera.',
        'sõber → sõpra (tüvi muutub).',
        'vanaema: osastav on sama.',
      ]), { task: 'G02', level: 1 }), 'Üks-ühele: õpilane leiab tekstist „Mul ei ole venda” ja „Tädi Sofial ei ole lapsi” ning täidab tabeli. Reegli sõnastab õpilane ise: pärast arvu (kaks, kolm) ja pärast „ei ole” tuleb osastav (venda, õde, last). Ära ütle reeglit enne, kui õpilane on seda proovinud.'), V6_CUT),
      hide(teach(tag(B.speaking('006_d_survey', 'Proovi kohe.', 'Küsi õpetajalt tema pere kohta. Siis küsib õpetaja sinult.', [
        'Kas sul on vend või õde? Mitu?',
        'Kas sul on lapsi?',
        'Kus su vanemad elavad?',
        'Kas sul on vanaema või vanaisa? Kus nad elavad?',
      ], [35, 60], ['Mul on kaks …', 'Mul ei ole …', 'Minu vanemad elavad …-s.']), { task: 'S09', level: 3 }),
      'Üks-ühele: õpilane küsib, õpetaja vastab lühidalt (ka „Mul ei ole lapsi”). Siis küsib õpetaja ja õpilane vastab enda kohta. Paranda ainult osastavat pärast arvu ja eitust.'), V6_CUT),
      hide(B.text('006_d_goal', 'Moodul 2: minu pere ja minu inimesed', 'Sofia on 27-aastane. Ta kolis välismaalt Tallinna ja üürib tuba Mustamäel. Tallinnas elab tema vend Jaan oma perega. Pühapäeval läheb Sofia esimest korda venna juurde. Selles moodulis räägid oma perest ja kirjeldad inimesi. Mooduli lõpus räägid perefotost ja kirjutad sõbrale kirja oma perest.'), V5_CUT),
      hide(B.listening('006_d_meet', 'Pühapäev Jaani juures.', 'Sofia tuleb venna juurde. Kuula kaks korda ja kirjuta lünka üks sõna.', [
        'Jaan: Tere, Sofia! Tule sisse! Need on minu lapsed.',
        'Mia: Tere! Mina olen Mia. Ma olen viis aastat vana.',
        'Oskar: Mina olen Oskar. Ma olen kaheksa ja käin koolis.',
        'Sofia: Tere, Mia! Tere, Oskar! Ja kes see on?',
        'Oskar: See on meie koer Muki. Muki on ka pereliige!',
        'Kadri: Tere tulemast, Sofia! Mina olen Kadri, Jaani naine.',
        'Sofia: Väga meeldiv, Kadri! Kas sa töötad haiglas?',
        'Kadri: Jah, ma olen lastearst. Jaan on kokk ja töötab kohvikus.',
        'Mia: Tädi Sofia, kas sul on lapsi?',
        'Sofia: Ei, mul ei ole lapsi. Ma ei ole abielus.',
        'Mia: Aga kas sul on õde?',
        'Sofia: Jah, mul on üks vend ja üks õde. Vend on sinu isa!',
        'Oskar: Ja kus su õde elab?',
        'Sofia: Minu õde elab Tartus, meie ema lähedal.',
        'Mia: Vanaema Helgi teeb kõige paremaid pannkooke!',
        'Jaan: Onu Viktor elab ka Tallinnas. Ta tuleb täna õhtul külla.',
      ], ['Mia on alles [viis|5] aastat vana.', 'Oskar on kaheksa ja käib [koolis].', 'Muki on pere [koer].', 'Kadri on Jaani [naine|abikaasa].', 'Kadri on [lastearst|arst].', 'Jaan töötab [kohvikus].', 'Sofia ei ole [abielus].', 'Sofia õde elab [Tartus].']), V5_CUT),
      hide(teach(tag(B.speaking('006_d_retell', 'Pühapäev Jaani juures.', 'Jutusta Sofia pühapäevast paarilisele kaks korda: kõigepealt 2 minutit, siis 1 minut.', ['Kes avas Sofiale ukse?', 'Kes on Mia ja Oskar? Kui vanad nad on?', 'Mis tööd teevad Kadri ja Jaan?', 'Mida Sofia rääkis oma perest?', 'Kes tuli õhtul külla?'], [60, 120], ['Pühapäeval läks Sofia …', 'Jaanil on kaks last …', 'Sofial ei ole …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda, õpetaja hoiab aega. Teisel korral on aega vähem — jutt peab tulema sujuvamalt, mitte lühemalt.'), V5_CUT),
    ],
    practice: [
      teach(tag(B.gaps('006_p_two', 'Mul on … või mul ei ole …?', 'Mõtle olukorrale. Kirjuta sõna õiges vormis.', [
        'Kolleeg vaatab sinu pere fotot. Sa ütled: Mul on kaks [venda]. (vend)',
        'Uus kursusekaaslane küsib sinult: Kas sul on [lapsi]? (laps)',
        'Sa räägid naabrile oma perest. Meil on kolm [last]. (laps)',
        'Sa täidad koolis ankeeti. Mul ei ole [venda]. (vend)',
        'Sinu sõbral on Mari ja Liis. Tal on kaks [tütart]. (tütar)',
        'Naaber küsib, kas sul on koer. Ei, mul ei ole [koera]. (koer)',
        'Sa räägid uues linnas oma elust. Mul on siin kaks [sõpra]. (sõber)',
        'Sinu kord: üks lause sinu perest. Mul on … / Mul ei ole [venda|õde|last|lapsi|poega|tütart|koera|sõpra|vend|poeg|tütar|laps|koer|sõber] … (sina ise)',
      ], '', 'full'), { task: 'G08' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab vormi ja loeb terve lause valjusti. Võti: venda, lapsi, last, venda, tütart, koera, sõpra. „Kas sul on lapsi?” — küsimuses mitmuse osastav (lapsi), vastuses arvuga last. „Sinu kord” lause ütleb õpilane õpetajale tõeselt ja õpetaja küsib edasi: „Mitu? Kus nad elavad?”'),
      half(teach(tag(v6(B.choice('006_p_kes', 'Kes see on?', 'Loe ja vali: kes see inimene sulle on?', [
        ['Sinu ema ema.', 'vanaema', 'tädi', 'õde'],
        ['Sinu isa õde.', 'tädi', 'vanaema', 'tütar'],
        ['Sinu ema ja isa koos.', 'vanemad', 'lapsed', 'vennad'],
        ['Sinu kord: sinu vanemate poeg, aga mitte sina.', 'vend', 'onu', 'isa'],
      ], 'half', 'g_read'), { situation: true }), { task: 'R11', level: 2 }),
      'Peresõnad olukorras, 2 min. Võti: vanaema, tädi, vanemad, vend. Pärast küsi: „Kas sul on tädi? Kus ta elab?”')),
      half(teach(tag(v6(B.choice('006_p_pron', 'Hääldusnurk: õ või o?', 'Kuula sõna. Vali täht ja korda.', [
        ['Sõna 1', 'õ', 'o'],
        ['Sõna 2', 'o', 'õ'],
        ['Sõna 3', 'õ', 'o'],
        ['Sõna 4', 'o', 'õ'],
      ], 'half', 'g_notice'), { pronunciation: 'õ' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, õ: ütle sõnad õde, onu, õhtu, koer (võti: õ, o, õ, o); õpilane valib ja kordab. Õ on keel taga, huuled ei ole ümarad — vene „ы” lähedal, aga mitte sama. Siis varjutamine: „Minu õde ja onu elavad Võrus.” — õpilane loeb sinuga koos kaks korda.')),
      teach(tag(B.speaking('006_p_tree', 'Kes ma olen?', 'Vaata sugupuud. Vali salaja üks inimene. Paariline küsib ja arvab.', [
        'Kas sul on vend või õde? Mitu?',
        'Kas sul on lapsi?',
        'Kus sa elad?',
      ], [35, 60], ['Mul on kaks …', 'Mul ei ole …', 'Sa oled …!']), { task: 'S05' }),
      'Üks-ühele: õpetaja valib salaja ühe inimese sugupuust, õpilane küsib ja arvab. Siis vahetage. Jälgi vorme „kaks venda”, „ei ole lapsi”. Vihje: Kaarlil ja Rasmusel on sama vastus („mul on vend ja õde”), nii et tuleb küsida ka vanust.'),
      hide(tag(B.truefalse('006_p_tf', 'Oskari pere: õige või vale?', 'Mõtle Oskari tekstile. Kas lause on õige või vale?', [
        ['Oskaril on kaks õde.', false], ['Oskaril ei ole venda.', true], ['Oskari isa on kokk.', true], ['Mia on Oskarist vanem.', false],
        ['Oskari vanaema elab Tallinnas.', false], ['Tädi Sofial on kaks last.', false], ['Oskari ema töötab haiglas.', true], ['Peres on ka koer.', true],
      ], 'half'), { task: 'R14' }), 'v6 (2026-12-08): tekstiküsimus Harjutast maha (G26) — mõtteküsimused on nüüd suuliselt lugemise juures (006_d_oskar õpetaja märge)'),
      hide(teach(why(B.transformation('006_p_neg', 'Ei ole nii!', 'Vasta küsimusele eitavalt. Kirjuta terve lause.', [
        ['Kas sul on vend?', 'Ei, mul ei ole …', 'Ei, mul ei ole venda.'],
        ['Kas sinu õel on lapsi?', 'Ei, tal ei ole …', 'Ei, tal ei ole lapsi.|Ei, tal ei ole last.'],
        ['Kas teil on koer?', 'Ei, meil ei ole …', 'Ei, meil ei ole koera.'],
        ['Kas sinu vanaemal on aed?', 'Ei, tal ei ole …', 'Ei, tal ei ole aeda.'],
        ['Kas sul on õde?', 'Ei, mul ei ole …', 'Ei, mul ei ole õde.'],
        ['Kas sinu vennal on poeg?', 'Ei, tal ei ole …', 'Ei, tal ei ole poega.'],
        ['Kas sinu naabril on tütar?', 'Ei, tal ei ole …', 'Ei, tal ei ole tütart.'],
        ['Kas sul on lapsi?', 'Ei, mul ei ole …', 'Ei, mul ei ole lapsi.|Ei, mul ei ole last.'],
      ]), [
        'ei ole + osastav: venda.',
        'lapsi (või last).',
        'koera.',
        'aeda.',
        'õde (osastav = nimetav).',
        'poega.',
        'tütart.',
        'lapsi (või last).',
      ]), 'Üks-ühele: õpilane kirjutab vastused, siis küsib õpetaja samu küsimusi suuliselt ja õpilane vastab enda kohta tõeselt (jah või ei).'), V6_CUT),
      hide(B.crossword('006_p_cross', 'Ristsõna: Jaani pere.', 'Loe lauset ja kirjuta puuduv peresõna ristsõnasse.', [
        ['Mia on Oskari …', 'õde'], ['Oskar on Jaani …', 'poeg'], ['Mia on Kadri …', 'tütar'], ['Sofia on Oskari …', 'tädi'],
        ['Helgi on Mia …', 'vanaema'], ['Jaan ja Kadri on Mia …', 'vanemad'], ['Kadri on Jaani …', 'naine'], ['Oskar ja Mia on Helgi …', 'lapselapsed'],
      ]), V5_DRILL),
      hide(B.match('006_p_family', 'Kes see on?', 'Ühenda kirjeldus ja sõna.', [
        ['ema ja isa', 'vanemad'], ['poeg ja tütar', 'lapsed'], ['ema ema', 'vanaema'], ['isa isa', 'vanaisa'],
        ['ema vend', 'onu'], ['isa õde', 'tädi'], ['tädi või onu laps', 'nõbu'], ['mees või naine (abielus)', 'abikaasa'],
      ]), V5_DRILL),
      hide(B.examListen('006_p_messages', 'Kolm häälsõnumit.', 'Kuula Sofia telefoni kolme sõnumit. Märgi, kas lause on õige või vale.', 'truefalse', [
        'Helgi: Tere, Sofia! Siin ema. Kuidas sul läheb? Kas sa käisid pühapäeval Jaani juures? Palun helista mulle õhtul!',
        'Õde: Tere, õeke! Siin sinu õde. Ma olen praegu Tartus ema juures. Meil on kõik hästi. Ema küpsetas täna pannkooke. Me sööme neid ja mõtleme sinu peale!',
        'Kadri: Tere, Sofia! Siin Kadri. Laupäeval on meil pere õhtusöök. Tule kell kuus! Onu Viktor tuleb ka. Mia tahab sulle oma joonistusi näidata.',
      ], [
        ['Ema helistab Sofiale Tallinnast.', false], ['Sofia õde on praegu ema juures.', true], ['Ema küpsetas täna kooki.', false], ['Õde mõtleb Sofia peale.', true],
        ['Kadri kutsub Sofiat pühapäeval külla.', false], ['Pere õhtusöök algab kell kuus.', true], ['Onu Viktor ei tule õhtusöögile.', false], ['Mia tahab Sofiale oma pilte näidata.', true],
      ]), V5_CUT),
      hide(B.cloze('006_p_cloze', 'Viktori sõnum.', 'Onu Viktor kirjutab Sofiale. Vali igasse lünka õige sõna.', 'Tere tulemast Tallinna!', [
        'Tere, Sofia! Tere tulemast Tallinna! Jaan ütles, et sa {*elad|elab|elavad} nüüd Mustamäel. See on minu kodu lähedal!',
        '',
        'Ma käin pühapäeviti Jaani juures. {*Lapsed|Laps|Last} ootavad mind alati ukse juures. Mul on taskus kaks {*kommi|komm|kommid}: üks Miale ja üks Oskarile.',
        '',
        'Suvel olen ma maal, oma talus. Seal on saun ja {*suured|suur|suurt} õunapuud. Mul on seal ka kaks vana {*jalgratast|jalgratas|jalgrattad}. Ma parandan neid ise.',
        '',
        '{*Sinu|Sina|Sind} ema Helgi helistab mulle iga nädal. Ta küsib alati: „Kas {*lapsed|laps|last} on terved?”',
        '',
        'Tule laupäeval minu juurde! Ma näitan sulle vanu fotosid. {*Need|See|Neid} on väga naljakad! Sinu onu Viktor',
      ]), V5_DRILL),
      hide(B.formtext('006_p_form', 'Mia joonistab oma pere.', 'Mia räägib oma pildist. Pane sõna sulgudes õigesse vormi.', 'Mia pilt', [
        'Mia joonistab pilti. Pildil on tema pere. „Need on minu [vanemad] (vanem): isa ja ema,” ütleb Mia.',
        '',
        '„Mul on üks vend. Tal on kaks [jalgpalli] (jalgpall). Oskari [sõbrad] (sõber) mängivad ka jalgpalli.',
        '',
        'Meil on üks koer. Kõik [naabrid] (naaber) armastavad Mukit.',
        '',
        'Vanaemal on Tartus aed. Seal kasvavad punased [õunad] (õun) ja kollased [lilled] (lill).',
        '',
        'Minu isal ei ole [venda] (vend), aga tal on õde. See on tädi Sofia! Tädil ei ole [last|lapsi] (laps).”',
      ]), V5_DRILL),
      hide(tag(B.letter('006_p_card', 'Kaart Miale ja Oskarile.', 'Kirjuta lastele kaart: aitäh pühapäeva eest ja millal sa jälle tuled.', 'Kallid Mia ja Oskar!', 'Kallistan! Tädi Sofia', [40, 50]), { task: 'W03' }), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('006_p_roles', 'Minu pere foto.', 'A näitab oma pere fotot, B küsib. Siis vahetage.',
        'Näita telefonis oma pere fotot (või joonista sugupuu). Ütle vähemalt nelja inimese kohta: kes ta on, kui vana ta on ja kus ta elab või mida ta teeb.',
        'Vaata fotot. Küsi vähemalt neli küsimust: kes see on, kui vana ta on, kus ta elab, kas tal on lapsi. Kirjuta vastused üles.',
        ['See on minu …', 'Mul on kaks …', 'Mul ei ole …'], ['Kes see on?', 'Kui vana ta on?', 'Kas tal on lapsi?']), {
        taskType: 'interview',
        support: ['See on minu … Ta on … aastat vana.', 'Kas sul on vend või õde? Mitu?', 'Mul on kaks … / Mul ei ole …'],
        stretch: 'Küsi ka: „Kelle moodi sa oled — ema või isa?” ja vasta ise ka.',
      }), { task: 'S02', main: true, level: 4 }),
      'Põhiülesanne, 10 min. Üks-ühele: õpilane näitab oma pere fotot ja õpetaja küsib neli küsimust; õpetaja küsib vahel kaks korda sama („Mitu venda?”), et õpilane ütleks vormi uuesti. Siis näitab õpetaja oma (või välja mõeldud) pere fotot ja õpilane küsib ja kirjutab vastused üles. Paranda ainult arvu ja eituse osastavat (kaks venda, ei ole lapsi). Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks lisaküsimus.'),
      teach(tag(v6(B.letter('006_t_letter', 'Kutse külla.', 'Kutsu kursusekaaslane pühapäevaks külla. Kirjuta 25–40 sõna. Tema vastab.', 'Tere!', 'Ootame sind!', [25, 40]), {
        peerReply: true, realAddressee: 'kursusekaaslane, kes loeb kutset ja vastab',
      }), { task: 'W03' }),
      'Kirjutamine + kaaslase vastus, 6 min (mooduli kaaslase vastus, G25): õpilane kirjutab, kes on tema peres, kus te elate ja mis kell te teda ootate (mitte „mis kell ta tuleb”). Siis lehed vahetuvad: paariline loeb kutset ja kirjutab alla ühe vastuse („Aitäh! Ma tulen kell …” või „Kahjuks ma ei saa, …”) ja ühe küsimuse („Kas su vend on ka kodus?”). Üks-ühele: õpetaja on kursusekaaslane ja vastab päriselt kirjalikult.'),
      homeTask(teach(tag(B.speaking('006_t_say', 'Kodus: minu pere.', 'Räägi oma perest ja salvesta kaks korda. Harjuta → moodul 2.', [
        'Kes on sinu peres?',
        'Kus nad elavad ja mida nad teevad?',
        'Kas sul on vend, õde või lapsi? Mitu?',
      ], [35, 60]), { task: 'S15', level: 3, fluency: true }),
      'Kodutöö: õpilane salvestab kaks korda, teine kord ilma märkmeteta ja sujuvamalt. Järgmise tunni alguses kuulab õpetaja salvestuse ja küsib kaks küsimust („Mitu …?”, „Kas sul on …?”). Harjuta → moodul 2: mul on / mul ei ole + osastav olukordades (10 min).')),
      half(exitCheck(teach(tag(B.speaking('006_t_exit', 'Väljumine: minu pere.', 'Ütle 30 sekundiga: kes on sinu peres? Üks lause on eitav.', [
        'Mul on … Mul ei ole … Minu … elab …',
      ], [20, 40], '', 'g_use'), { task: 'S02', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane räägib üksi 30 sekundit. Kontrolli ainult üht: kas arv ja eitus on osastavas (kaks venda, ei ole õde). Võrdle külma ülesandega 006_d_cold: mis on nüüd parem?'))),
      half(teach(selfcheck('006_t_self', ['Saan Oskari tekstist aru: kes on tema peres.', 'Ütlen: mul on kaks venda, mul ei ole õde, kas sul on lapsi?', 'Küsitlen kursusekaaslast tema pere foto järgi.'], 'Tund 6 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe oma pere lause tõendiks („Mul on kaks venda ja mul ei ole õde.”).')),
      hide(B.text('006_t_sit', 'Olukord: pere foto', 'Keelekoolis on paus. Uus kursusekaaslane näitab telefonis oma pere fotot ja küsib sinu pere kohta. Täna räägite oma peredest ja pärast kirjutad talle lühikese sõnumi.'), V6_CUT),
      hide(B.insertion('006_t_helgi', 'Ema kiri.', 'Loe Helgi kirja. Pane laused õigesse kohta. Üks lause jääb üle.', 'Kallis Sofia!', [
        'Kallis Sofia! Kuidas sul Tallinnas läheb? [[Kas tuba Mustamäel on hea?]] Ma mõtlen sinu peale iga päev.',
        '',
        'Jaan ütles, et sa käisid pühapäeval nende juures. [[Jaani lapsed on toredad, eks?]] Oskar on nüüd kaheksa. Mia käib lasteaias ja joonistab palju.',
        '',
        'Viktor helistas mulle eile. Ta ütles, et te teete koos sugupuud. [[See on väga hea mõte!]] Meie pere ei ole suur, aga me oleme alati koos.',
        '',
        'Mul on ka uudis: ma tulen laupäeval Tallinna! [[Minu buss on Tallinnas kell kümme hommikul.]] Pühapäeval tahan olla terve päeva koos teiega. Palun leppige Jaaniga kokku, mida me teeme.',
        '',
        '[[Ja kirjuta mulle, kuidas sul keelekoolis läheb.]] Kas sul on seal juba sõpru?',
        '',
        'Kallistan! Ema',
      ], ['Mul ei ole Tallinnas ühtegi sugulast.']), V5_CUT),
      hide(teach(tag(B.rolecards('006_t_roles', 'Kes on kes sugupuus?', 'A seletab oma sugupuud, B küsib. Siis vahetage.',
        'Joonista oma sugupuu. Seleta iga inimese kohta: kes ta sulle on, kui vana ta on ja kus ta elab.',
        'Vaata sugupuud. Küsi vähemalt viis küsimust: kes see on, kelle laps ta on, kus ta elab, kas tal on lapsi.',
        ['See on minu …', 'Mul on kaks …', 'Mul ei ole …'], ['Kes see on?', 'Kas sul on vend või õde?', 'Kas tal on lapsi?']), { task: 'S13' }),
        'Üks-ühele: õpilane seletab oma sugupuud ja õpetaja küsib. Siis seletab õpetaja Sofia sugupuud (Helgi, Viktor, Jaani pere) ja õpilane küsib.'), V5_CUT),
      hide(teach(tag(B.ideaCard('006_t_sunday', 'Pere pühapäev.', 'A on Sofia, B on Jaan. Leppige kokku, mida pere pühapäeval teeb.', 'Ema Helgi on pühapäeval Tallinnas. Kõik tahavad olla koos: Jaani pere, Sofia ja onu Viktor. Mia on viis, Oskar on kaheksa, Viktor on 62.', ['loomaaed', 'vanalinn ja kohvik', 'Viktori talu ja saun', 'pannkoogid Jaani kodus'], 'Mida pere pühapäeval teeb? Miks see sobib emale, lastele ja Viktorile?'), { main: true }),
        'Üks-ühele: õpetaja on Jaan ja tahab alguses minna Viktori tallu; õpilane on Sofia, pakub teist ideed ja ütleb, miks see sobib lastele ja emale. Lõpus öeldakse kokkulepe ühe lausega.'), V5_CUT),
      hide(B.rubric('006_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kokkuleppes on plaan ja põhjus: miks see sobib emale, lastele ja Viktorile.', 'Salvestuses on vähemalt neli pereliiget ja igaühe kohta üks detail.', 'Vormid on õiged: kaks venda, mul ei ole õde, need on minu lapsed.', 'Kirjas on vastused ema küsimustele (40–50 sõna).']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 007 listening: whose is it?
  'a2-007': {
    title: 'Kelle oma see on?',
    canDo: 'Ma küsin „Kelle … see on?”, vastan omastavaga (See on Tomi võti. See on minu oma.) ja helistan keelekooli, et oma kadunud asi kätte saada.',
    teacherPage: P007,
    discover: [
      teach(B.review('007_d_review', [['Kas sul on vend või õde? Mitu?', 'a2-006'], ['Kus sinu vanemad elavad?', 'a2-006'], 'Mis asjad on praegu sinu laual?']), planNote(P007)),
      tag(v6(B.vocab('007_d_vocab', 'Tunni sõnad.', ['kelle — чей', 'oma — свой', 'asi — вещь', 'võti — ключ', 'kott — сумка', 'prillid — очки', 'sall — шарф', 'müts — шапка', 'kadunud — пропавший', 'leitud — найденный']),
        { review: ['nimi', 'rühm', 'praegu'] }), { topic: ['võti', 'küljes', 'pael', 'kastis', 'kursusekaaslase', 'kingitus', 'administraator', 'trepikotta', 'leitud'] }),
      twice(tag(B.listening('007_t_callb', 'Kadunud võti.', 'Tom helistab keelekooli. Kuula kaks korda. Kirjuta 1–2 sõna.', [
        'Ene: Keelekool, tere! Ene kuuleb.',
        'Tom: Tere! Minu nimi on Tom, ma õpin A2 rühmas. Minu võti on kadunud.',
        'Ene: Meil on kastis kaks võtit. Milline teie võti on?',
        'Tom: Must võti. Selle küljes on väike kollane pall. Pall on minu tütre kingitus.',
        'Ene: Jah, see on teie võti. Aga kelle oma on teine võti? Selle küljes on punane pael.',
        'Tom: See on vist minu kursusekaaslase Igori võti.',
        'Ene: Kastis on ka punane sall. Kas see on teie oma?',
        'Tom: Ei, see ei ole minu oma. See on Lucía sall, ta istub minu kõrval.',
        'Ene: Hästi. Teie võti on praegu minu laual. Palun tulge enne kella seitset ja võtke kaasa ID-kaart.',
        'Tom: Aitäh! Ma tulen täna kell kuus.',
      ], ['Tomi [võti] on kadunud.', 'Võtme küljes on väike kollane [pall].', 'Pall on Tomi [tütre] kingitus.', 'Punase paelaga võti on vist [Igori] võti.', 'Punane sall on [Lucía] oma.', 'Tomi võti on praegu Ene [laual].', 'Tom peab kaasa võtma [ID-kaardi|ID-kaart].', 'Tom tuleb täna kell [kuus|6|18].']), { task: 'L03' })),
      teach(tag(why(B.table('007_d_rule', 'Leia reegel: kelle?', 'Kirjuta puuduv vorm. Esimesed viis olid kõnes.', 'Kes?, Kelle …?', [
        'Tom | See on [Tomi] võti.',
        'tütar | Pall on minu [tütre] kingitus.',
        'Igor | See on vist [Igori] võti.',
        'Lucía | See on [Lucía] sall.',
        'mina | See ei ole [minu] oma.',
        'vend | See on minu [venna] auto.',
        'õde | See on minu [õe] telefon.',
        'laps | See on [lapse] müts.',
      ], 'g_notice'), [
        'nimi + -i: Tom → Tomi.',
        'tütar → tütre (tüvi muutub).',
        'Igor → Igori.',
        'täishäälikuga lõppev nimi ei muutu: Lucía, Ene.',
        'mina → minu (sina → sinu, tema → tema, meie, teie, nemad → nende).',
        'vend → venna.',
        'õde → õe.',
        'laps → lapse.',
      ]), { task: 'G02', level: 1 }), 'Üks-ühele: õpilane täidab tabeli; esimesed viis rida leiab ta kuulamisest (vajadusel loe rida uuesti ette). Reegli sõnastab õpilane ise: kelle? = omastav; nimi saab tavaliselt -i (Tomi, Igori), pere sõnad muutuvad (venna, õe, lapse, tütre).'),
      teach(tag(B.speaking('007_d_say', 'Proovi kohe.', 'Õpetaja paneb lauale asjad. Küsi ja vasta: kelle oma see on?', [
        'Kelle telefon see on?',
        'Kas see on sinu kott?',
        'Kelle võti see on?',
        'Kas need on sinu prillid?',
      ], [35, 60], ['See on minu oma.', 'See ei ole minu oma.', 'See on … oma.']), { task: 'S02', level: 3 }),
      'Juhendatud kasutus, 4 min, kohe pärast tabelit. Üks-ühele: õpetaja paneb lauale oma ja õpilase asjad (ka pildid telefonis) ja küsib „Kelle … see on?”. Siis küsib õpilane. Teises ringis vahetage asjad ja küsige kiiremini.'),
      hide(twice(tag(B.listening('007_t_call', 'Kadunud võti.', 'Tom helistab keelekooli. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Ene: Keelekool, tere! Ene kuuleb.',
        'Tom: Tere! Mina olen Tom, ma õpin A2 rühmas. Ma kaotasin eile võtme.',
        'Ene: Meil on kastis kaks võtit. Milline teie võti on?',
        'Tom: Must võti ja sellel on väike kollane pall. Pall on minu tütre kingitus.',
        'Ene: Jah, see on teie võti. Aga kelle oma on teine võti? Sellel on punane pael.',
        'Tom: See on vist minu kursusekaaslase Igori võti.',
        'Ene: Kastis on ka punane sall. Kas see on teie oma?',
        'Tom: Ei, see ei ole minu oma. See on Lucía sall, ta istub minu kõrval.',
        'Ene: Hästi. Teie võti on minu laual. Palun tulge enne kella seitset ja võtke kaasa ID-kaart.',
        'Tom: Aitäh! Ma tulen täna kell kuus.',
      ], ['Tom kaotas eile [võtme].', 'Võtme küljes on väike kollane [pall].', 'Pall on Tomi [tütre] kingitus.', 'Punase paelaga võti on vist [Igori] võti.', 'Punane sall on [Lucía] oma.', 'Tomi võti on praegu Ene [laual].', 'Tom peab kaasa võtma [ID-kaardi|ID-kaart].', 'Tom tuleb täna kell [kuus|6|18].']), { task: 'L03' })), 'v6 (2026-12-08): uus salvestus 007_t_callb („selle küljes”, ilma lihtminevikuta); vana mp3 jääb vanadele lehtedele'),
      hide(B.text('007_d_hook', 'Pärast külaskäiku', 'Pühapäeval olid Sofia ja onu Viktor Jaani juures. Lapsed mängisid ja Muki jooksis toast tuppa. Esmaspäeva hommikul vaatab Kadri esikut: seal on palju asju. Samal ajal saadab Oskari õpetaja lapsevanematele häälsõnumi.'), V5_CUT),
      hide(tag(B.listening('007_d_school', 'Teade koolist.', 'Oskari klassi õpetaja räägib. Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Kristel Saar: Tere, head lapsevanemad! Siin Kristel Saar, Oskari klassi õpetaja.',
        'Kristel Saar: Meie klassis on kadunud asjade kast ja see on täis.',
        'Kristel Saar: Seal on kolm mütsi, kaks salli ja üks jalgpall.',
        'Kristel Saar: Punane müts on Rasmuse oma. Sinine müts on Oskari oma.',
        'Kristel Saar: Jalgpall on ka Oskari pall. Seda ei ole raske arvata!',
        'Kristel Saar: Ühel sallil on nimi: Mari Saks. See on Mari sall.',
        'Kristel Saar: Aga kelle oma on roheline sall? Me ei tea.',
        'Kristel Saar: Kastis oli ka üks telefon. Telefon on nüüd minu laual.',
        'Kristel Saar: Palun küsige oma lastelt, kelle asjad need on.',
        'Kristel Saar: Kast on klassi ukse juures. Asjad võib võtta reedeni. Aitäh!',
      ], ['Kristel Saar on Oskari klassi [õpetaja].', 'Punane müts on [Rasmuse] oma.', 'Sinine müts on [Oskari] oma.', 'Kastis on ka üks [jalgpall|pall].', 'Ühel sallil on nimi [Mari Saks].', 'Keegi ei tea, kelle oma on [roheline] sall.', 'Telefon on [õpetaja] laual.', 'Asju võib võtta [reedeni].']), { task: 'L03' }), V5_CUT),
      hide(tag(B.reading('007_d_mail', 'Pere vestlus.', 'Kadri kirjutab pere vestlusesse. Loe sõnumeid ja vasta lühidalt.', 'Kelle asjad need on?',
        'Kadri: Tere hommikust, kallid! Eile oli väga tore päev. Aga nüüd on meie esikus palju asju. Kelle asjad need on?\n\nKadri: Laual on must kott. Selles on raamat ja vihik. Vihikul on nimi Sofia.\n\nSofia: Jah, see on minu kott! Ma unustasin selle. Vabandust!\n\nKadri: Diivanil on sinine müts ja pruunid kindad. Viktor, kas need on sinu omad?\n\nViktor: Kindad on minu omad, aga müts ei ole minu oma. Müts on vist Oskari sõbra Rasmuse oma.\n\nKadri: Köögis on ka suur võti. See ei ole meie võti.\n\nViktor: Oi! See on minu garaaži võti. Ma tulen täna õhtul.\n\nJaan: Ja Muki magab jälle Oskari voodis. Tal on suus Oskari sokk!\n\nKadri: Palun tulge ja võtke oma asjad. Me oleme kodus kella kuueni.',
        [['Mis on mustas kotis?', 'raamat ja vihik'], ['Kelle kott see on?', 'Sofia|Sofia kott'], ['Kelle kindad on diivanil?', 'Viktori|onu Viktori|Viktori kindad'], ['Kelle müts see vist on?', 'Rasmuse|Oskari sõbra|Rasmuse müts'], ['Kelle võti on köögis?', 'Viktori|Viktori garaaži võti'], ['Mis on Mukil suus?', 'Oskari sokk|sokk'], ['Mis kellani on pere kodus?', 'kella kuueni|kuueni|kella 6ni']]), { task: 'R12' }), V5_CUT),
      hide(B.categorize('007_d_sort', 'Riided, asjad ja inimesed.', 'Pane sõnad kolme rühma.', [
        ['Riided', ['müts', 'sall', 'kindad', 'sokk', 'mantel', 'jope']],
        ['Asjad kotis', ['võti', 'telefon', 'vihik', 'raamat', 'prillid', 'rahakott']],
        ['Pereliikmed', ['vend', 'õde', 'poeg', 'tütar', 'onu', 'tädi']],
      ]), V5_DRILL),
      hide(tag(B.writing('007_d_reply', 'Vastus Kadrile.', 'Vasta Kadri sõnumitele: mis asjad on sinu omad ja millal sa tuled.', [6, 8], ['minu', 'oma', 'kelle', 'tulen'], 2), { task: 'W08' }), V5_CUT),
    ],
    practice: [
      teach(tag(B.gaps('007_p_whose', 'Kelle oma see on?', 'Mõtle olukorrale. Kirjuta kelle-vorm.', [
        'Sa leiad laualt telefoni. Sa küsid rühmalt: [Kelle] telefon see on? (kes)',
        'Sinu vennal on uus auto. Sa ütled: See on minu [venna] auto. (vend)',
        'Sa näitad sõbrale fotot. See on minu [õe] laps. (õde)',
        'Klassis on väike müts. Õpetaja ütleb: See on [lapse] müts. (laps)',
        'Sa oled sõbra juures, tema nimi on Tom. See on [Tomi] korter. (Tom)',
        'Naabritel on uus auto. Sa ütled: See on [nende] auto. (nemad)',
        'Sa leiad koti, aga see ei ole sinu. See ei ole [minu] oma. (mina)',
        'Sinu kord: üks asi sinu kotis. See on [minu|ema|isa|venna|õe|tütre|poja|lapse|sõbra|naabri|mehe|naise] … (sina ise)',
      ], '', 'full'), { task: 'G03' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab kelle-vormi ja loeb terve lause valjusti. Võti: Kelle, venna, õe, lapse, Tomi, nende, minu. „Sinu kord”: õpilane võtab oma kotist ühe asja ja ütleb, kelle oma või kelle kingitus see on.'),
      half(teach(B.notice('007_d_notice', 'Märka: kelle? — omastav', [
        '**Kelle** võti see on? — See on **Tomi** võti. See on **minu oma**.',
        'Nimi: Tom → **Tomi**, Igor → **Igori** · Lucía → **Lucía** (ei muutu)',
        'Pere: vend → **venna**, õde → **õe**, tütar → **tütre**, poeg → **poja**, laps → **lapse**',
        'mina → **minu**, sina → **sinu**, meie → **meie**, nemad → **nende**',
        'Vene keeles „это ключ Тома” — eesti keeles see on Tomi võti (kelle-sõna enne asja).',
      ], 'half'), 'Märka, 3 min, pärast olukordi (kast on hääldusnurga kõrval): õpilane kontrollib kasti järgi oma vastuseid ja ütleb igast reast ühe oma näite (minu venna auto, minu õe telefon). Kelle-vormid avastas ta juba Avasta tabelis.')),
      half(teach(tag(v6(B.choice('007_p_pron', 'Hääldusnurk: koti või kotti?', 'Kuula õpetajat. Lühike või pikk? Vali ja korda.', [
        ['Sõna 1', 'koti', 'kotti'],
        ['Sõna 2', 'kappi', 'kapi'],
        ['Sõna 3', 'linna', 'lina'],
        ['Sõna 4', 'sada', 'saada'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'L01', fluency: true }),
      'Hääldusnurk, 3 min, välted: ütle igast reast võtmes oleva sõna (koti, kappi, linna, sada); õpilane valib ja kordab. Pikkus muudab tähendust: „Koti küljes on pall.” (lühike t) — „Pane võti kotti!” (pikk tt). Siis varjutamine: „See on minu õe kott.” — õpilane loeb sinuga koos kaks korda.')),
      teach(tag(B.rolecards('007_p_desk', 'Kadunud asjade kast.', 'Vaata pilti. A on administraator, B otsib oma asja.',
        'Sa oled administraator. Vaata pildil kasti. Küsi, mis asi see on, milline see on ja kelle oma see on. Siis annad asja omanikule.',
        'Vali pildilt salaja üks asi: see on sinu oma. Ütle, mis asi see on, milline see on ja kelle kingitus see on.',
        ['Mis asi see on?', 'Mis värvi see on?', 'Kelle … see on?'], ['Ma otsin oma …', 'See on minu …', 'See on minu õe kingitus.']), { task: 'S10' }),
      'Üks-ühele: õpetaja on administraator ja küsib, kuni on kindel, mis asi see on; siis vahetage. Pildil on kaks musta asja (võti ja kott): õpilane peab täpselt kirjeldama.'),
      hide(tag(B.dictation('007_p_dict', 'Etteütlus. Kelle oma?', 'Õpetaja ütleb iga lause kaks korda. Kirjuta laused üles.', ['Kelle kott see on?', 'See on minu venna võti.', 'Need on Tomi prillid.', 'See ei ole minu oma.', 'Kas see on teie sall?'], 5), { task: 'L08' }), 'v6 (2026-12-08): lehelt maha — tunni eelarve (reeglikast tuli Harjuta algusesse); mooduli etteütlus on tunnis 8'),
      hide(tag(B.wordforms('007_p_forms', 'Kes? → kelle?', 'Kirjuta kelle-vorm.', [
        ['Tom', '… võti', 'Tomi'], ['naaber', '… koer', 'naabri'], ['õde', 'minu … telefon', 'õe'], ['poeg', 'minu … pall', 'poja'],
        ['tütar', 'minu … kingitus', 'tütre'], ['laps', '… müts', 'lapse'], ['nemad', '… korter', 'nende'], ['sina', '… kott', 'sinu'],
      ]), { task: 'G03' }), V6_CUT),
      hide(teach(why(B.errorfix('007_p_fix', 'Paranda viga: kelle?', 'Igas lauses on kelle-vormi viga. Kirjuta terve lause õigesti.', [
        ['Kas see on sina telefon?', 'Kas see on sinu telefon?'],
        ['Need on Tom prillid.', 'Need on Tomi prillid.'],
        ['Minu vend naine on arst.', 'Minu venna naine on arst.'],
        ['See kott on mina oma.', 'See kott on minu oma.'],
        ['Kes võti see on?', 'Kelle võti see on?'],
        ['Me läheme Igor juurde.', 'Me läheme Igori juurde.'],
        ['Kass magab minu poeg voodis.', 'Kass magab minu poja voodis.'],
        ['See on nemad korter.', 'See on nende korter.'],
      ]), [
        'sina → sinu.',
        'Tom → Tomi.',
        'vend → venna.',
        'mina → minu.',
        'kes? → kelle?',
        'Igor → Igori (juurde võtab omastava).',
        'poeg → poja.',
        'nemad → nende.',
      ]), 'Üks-ühele: õpilane parandab laused ja loeb need ette; õpetaja küsib iga lause järel „Kelle …?” ja õpilane vastab ühe sõnaga (Tomi, venna, nende).'), V6_CUT),
      hide(B.choice('007_p_choice', 'Vali õige vorm.', 'Loe lauset ja vali lünka sobiv sõna.', [
        ['___ telefon see on? — Minu.', 'Kelle', 'Kes', 'Keda'],
        ['See on minu ___ jalgratas.', 'venna', 'vend', 'vennad'],
        ['Kas see on ___ kott, Sofia?', 'sinu', 'sina', 'sind'],
        ['Need on ___ lapsed: Mia ja Oskar.', 'Jaani', 'Jaan', 'Jaanil'],
        ['Jaanil ja Kadril on korter. See on ___ korter.', 'nende', 'nemad', 'neil'],
        ['Mul on õde. Minu ___ mees on arst.', 'õe', 'õde', 'õed'],
        ['Helgi on Mia vanaema. Mia on ___ lapselaps.', 'Helgi', 'Helgit', 'Helgil'],
        ['Kas see on teie võti? — Jah, see on ___ võti.', 'meie', 'meid', 'meil'],
      ], 'full', 'g_notice'), V5_DRILL),
      hide(tag(B.reading('007_p_notes', 'Trepikoja teated.', 'Sofia loeb oma maja teateid. Loe ja vasta lühidalt.', 'Teated',
        'Leitud! Hoovis seisab väike sinine jalgratas. Kelle laste jalgratas see on? Küsige korterist 3. Aino\n\nKadunud kass! Meie kass Miisu on hall ja paks. Tal on punane kaelarihm. Palun helistage: 5123 4567. Pere Sepp, korter 8\n\nKelle auto? Valge auto seisab juba kaks päeva prügikastide ees. Palun viige auto ära! Maja juhatus\n\nLeitud! Trepil oli võti. Võtmel on väike roheline pall. Võti on minu juures. Sofia, korter 12\n\nTere, naabrid! Laupäeval kell 12 koristame koos hoovi. Pärast on kohv ja kook Aino juures. Kõik on oodatud!',
        [['Mis värvi on jalgratas hoovis?', 'sinine'], ['Kust saab jalgratast küsida?', 'korterist 3|Ainolt'], ['Milline on kass Miisu?', 'hall ja paks|hall'], ['Mis on kassil kaelas?', 'punane kaelarihm|kaelarihm'], ['Mis seisab prügikastide ees?', 'valge auto|auto'], ['Kelle juures on võti?', 'Sofia|Sofia juures'], ['Kus on pärast koristamist kohv ja kook?', 'Aino juures']], 'g_vocab'), { task: 'R07' }), V5_CUT),
      hide(B.truefalse('007_p_tf', 'Õige või vale?', 'Loe teateid uuesti. Kas lause on õige või vale?', [
        ['Hoovis on Aino jalgratas.', false], ['Pere Sepa kass on hall.', true], ['Kassil on sinine kaelarihm.', false], ['Valge auto seisab prügikastide ees.', true],
        ['Sofia leidis trepilt võtme.', true], ['Võtmel on väike kollane pall.', false], ['Laupäeval koristavad naabrid koos hoovi.', true], ['Kohv ja kook on Sofia juures.', false],
      ], 'half'), V5_DRILL),
      hide(tag(B.listening('007_p_hours', 'Keelekooli automaatvastaja.', 'Kuula keelekooli automaatteadet. Kirjuta lünka number või sõna.', [
        'Tere! Te helistasite keelekooli Sõna. Praegu ei saa me vastata.',
        'Meie kantselei on avatud esmaspäevast reedeni kella üheksast kuueni.',
        'Laupäeval on kantselei lahti kella kümnest kaheni. Pühapäeval on kantselei kinni.',
        'Keelekool asub Pärnu maanteel 10, teisel korrusel.',
        'Kadunud asjade kast on administraatori laua juures. Leitud asju hoiame üks kuu.',
        'Kui kaotasite midagi, helistage numbril 5600 4321 või kirjutage Enele.',
        'Asja saab ainult omanik. Palun öelge oma nimi ja grupp.',
        'Aitäh ja kuulmiseni!',
      ], ['Kantselei on avatud esmaspäevast reedeni kella [üheksast|9st] kuueni.', 'Laupäeval on kantselei lahti kella [kaheni|2ni|14ni].', 'Pühapäeval on kantselei [kinni].', 'Keelekool on Pärnu maanteel [10|kümme].', 'Keelekool on [teisel|2.] korrusel.', 'Leitud asju hoitakse [üks|1] kuu.', 'Kadunud asja pärast helista numbril [5600 4321|56004321].', 'Asja saab ainult [omanik].']), { task: 'L10' }), V5_CUT),
      hide(B.formtext('007_p_form', 'Mia näitab kodu.', 'Kirjuta sulgudes olev sõna omastavas.', 'Meie kodu', [
        'Tere! Mina olen Mia. Tule, ma näitan sulle meie kodu!',
        '',
        'Esikus on [isa] (isa) suured saapad. Väike roosa jope on minu oma.',
        '',
        'See tuba on minu [venna] (vend) tuba. Laual on Oskari [sõbra] (sõber) Rasmuse müts.',
        '',
        'Köögis on meie [koera] (koer) kauss. Muki magab tihti [Oskari] (Oskar) voodis.',
        '',
        'Diivanil on minu [tädi] (tädi) Sofia kott. Ta unustab selle alati!',
        '',
        'Rõdul on onu [Viktori] (Viktor) vana jalgratas. Onu parandab seda.',
        '',
        'Ema naerab: „See ei ole kodu. See on minu [tütre] (tütar) mänguväljak!”',
      ]), V5_DRILL),
      hide(B.translation('007_p_tr', 'Tõlgi: чей?', 'Kirjuta eesti keeles. Kasuta kelle-vormi.', ['Чьи это перчатки?', 'Это ключ моего брата.', 'Это не моя шапка.', 'Дети моей сестры живут в Тарту.', 'Это твой телефон?', 'Это наша квартира.', 'Где сумка Софии?', 'Собака сына спит на диване.']), V5_CUT),
    ],
    transfer: [
      teach(tag(v6(B.phoneCards('007_t_phone', 'Helista keelekooli.', 'A helistab keelekooli: tema asi on kadunud. B on administraator.', 'Sinu asi on keelekoolis kadunud.',
        ['Helistaja (õppija)', ['Tervita ja ütle oma nimi ja rühm.', 'Ütle, mis asi on kadunud.', 'Kirjelda asja: värv, suurus, kelle kingitus see on.', 'Küsi, millal sa saad asjale järele tulla.']],
        ['Administraator', ['Küsi nime ja rühma.', 'Küsi, milline asi see on ja kelle oma see on.', 'Kantselei on avatud E–R kell 9–18.', 'Asja saab ainult omanik: ID-kaart kaasa.']], [60, 120]), {
        taskType: 'phone',
        support: ['Tere! Minu nimi on … Ma õpin … rühmas.', 'Minu … on kadunud. See on must / punane …', 'See on minu … kingitus. Selle küljes on …'],
        stretch: 'Küsi ka: „Kelle oma on teine …?” ja ütle, kellele see võib kuuluda.',
      }), { task: 'S04', main: true, level: 4 }),
      'Põhiülesanne, 10 min. Üks-ühele: õpetaja on administraator. Varjatud info: kastis on kaks sarnast asja (kaks musta kotti või kaks sinist salli), õpilane seda ei tea. Takistus: administraator pakub alguses vale asja („Kas see sinine sall on teie oma?”) — õpilane ütleb „Ei, see ei ole minu oma” ja kirjeldab asja uuesti (värv, suurus, mis selle küljes on, kelle kingitus). Siis vahetage: õpetaja otsib asja, õpilane on administraator. Paranda ainult kelle-vormi. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: teise asja omanik.'),
      teach(tag(B.examWriting('007_t_note', 'Teade: leitud!', 'Kirjuta trepikotta teade (25–40 sõna). Kirjuta neljast punktist.', 'teade', {
        situation: 'Sinu maja ees on võti. Võtme küljes on väike sinine pall. Kelle oma see on? Sa ei tea.',
        points: ['mis asi see on ja milline see on', 'kus see võti praegu on', 'kuidas omanik selle kätte saab', 'sinu nimi ja korteri number'],
        words: [25, 40], opening: 'Head naabrid!',
      }), { task: 'W08' }),
      'Kirjutamine, 6 min: Harno A2 kirjutamise 2. ülesande vorm (teade, neli punkti). Õpilane kirjutab olevikus (Maja ees on võti. Võti on minu juures, korteris 12.). Õpetaja kontrollib ainult nelja punkti ja kelle-vormi.'),
      homeTask(teach(tag(B.speaking('007_t_say', 'Kodus: minu tähtis asi.', 'Räägi oma tähtsast asjast. Salvesta kaks korda. Harjuta → moodul 2.', [
        'Mis asi see on ja milline see on?',
        'Kelle kingitus see on?',
        'Miks see sulle tähtis on?',
      ], [35, 60]), { task: 'S15', level: 3, fluency: true }),
      'Kodutöö: õpilane salvestab kaks korda, teine kord kiiremini ja ilma märkmeteta. Järgmise tunni alguses küsib õpetaja kaks küsimust („Kelle kingitus see on?”, „Kus see praegu on?”). Harjuta → moodul 2: kelle-vorm olukordades (10 min).')),
      half(exitCheck(teach(tag(B.speaking('007_t_exit', 'Väljumine: kelle oma?', 'Ütle 30 sekundiga: kelle asjad on sinu laual?', [
        'See on minu … See on minu … kingitus. See ei ole minu oma, see on … oma.',
      ], [20, 40], '', 'g_use'), { task: 'S02', level: 3, fluency: true }), 'Väljumine, 2 min: õpilane räägib üksi 30 sekundit oma laua asjadest. Kontrolli ainult üht: kas kelle-vorm on õige (venna, õe, Tomi, nende).'))),
      half(teach(selfcheck('007_t_self', ['Saan kõnest aru: kelle asi, milline, kus see on.', 'Ütlen: See on Tomi võti, minu õe kingitus, see ei ole minu oma.', 'Saan telefonis oma kadunud asja kätte.'], 'Tund 7 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe kelle-lause oma asja kohta tõendiks.')),
      hide(B.text('007_t_sit', 'Olukord: kadunud asi', 'Sa olid eile keelekoolis ja kaotasid seal oma asja. Täna helistad keelekooli administraatorile. Pärast leiad oma maja eest kellegi võtme ja kirjutad trepikotta teate.'), V6_CUT),
      hide(B.examWriting('007_t_form', 'Leitud asja kaart.', 'Täida kaart Tomi võtme kohta. Vasta lühidalt.', 'kusimustik', {
        situation: 'Sofia aitab Enet. Iga asja kohta täidab ta kaardi.',
        questions: ['Mis asi see on?', 'Milline see on (värv, suurus)?', 'Kelle oma see on?', 'Kus see oli?', 'Millal omanik helistas?', 'Millal omanik asjale järele tuleb?', 'Miks see asi on omanikule tähtis?', 'Kellele tuleb asi anda?', 'Kes kaardi täitis?'],
      }), V5_CUT),
      hide(tag(B.letter('007_t_msg', 'Sõnum Lucíale.', 'Ene teade on teie-vormis. Kirjuta sama info sõbrale Lucíale sina-vormis.', 'Tere, Lucía!', 'Sofia', [40, 50]), { task: 'W12' }), V5_CUT),
      hide(B.rubric('007_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Telefonis ütleb õpilane, mis asi kadus, milline see on ja kelle oma see on.', 'Omastav on õige: Lucía sall, Tomi võti, minu õe kingitus.', 'Kaardil ja sõnumis on õige info (aeg, koht, omanik).', 'Salvestus on arusaadav ja kestab umbes minuti.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 008 listening: what is she like?
  'a2-008': {
    title: 'Milline ta on?',
    canDo: 'Ma kirjeldan inimese välimust ja iseloomu (Ta on pikk ja rahulik. Tal on lühikesed tumedad juuksed.) nii, et teine tunneb ta ära, ja kirjutan sõbrale sõnumi: mine mu pereliikmele vastu.',
    teacherPage: P008,
    discover: [
      teach(B.review('008_d_review', [['Kelle oma on sinu telefon? Aga sinu kott?', 'a2-007'], ['Mis asi on sulle tähtis? Kelle kingitus see on?', 'a2-007'], 'Ütle kelle-vormis: vend, õde, naaber.']), planNote(P008)),
      tag(v6(B.vocab('008_d_vocab', 'Tunni sõnad.', ['välimus — внешность', 'iseloom — характер', 'pikk — высокий / длинный', 'lühike — низкий / короткий', 'juuksed — волосы', 'silmad — глаза', 'hele — светлый', 'tume — тёмный', 'rahulik — спокойный', 'sõbralik — дружелюбный']),
        { review: ['keel', 'number', 'aasta'] }), { topic: ['välimus', 'mantel', 'närviline', 'üsna', 'lühem', 'bussijaama', 'bussijaamas', 'prillid', 'sale'] }),
      twice(tag(B.listening('008_t_call', 'Häälsõnum: mine mu emale vastu.', 'Kerli ema tuleb Tallinna. Kuula kaks korda. Kirjuta 1–2 sõna.', [
        'Kerli: Tere, Nadia! Siin Kerli. Suur aitäh, et sa lähed minu emale bussijaama vastu!',
        'Kerli: Ema buss tuleb Pärnust kell kaks.',
        'Kerli: Ema on kuuskümmend viis aastat vana. Ta on üsna lühike, minust lühem.',
        'Kerli: Tal on lühikesed hallid juuksed ja suured prillid.',
        'Kerli: Täna on tal seljas pikk roheline mantel ja käes suur kott.',
        'Kerli: Ema on väga sõbralik, aga natuke närviline, sest ta ei tunne Tallinna.',
        'Kerli: Ta räägib eesti ja vene keelt.',
        'Kerli: Palun helista mulle, kui ema on sinu juures. Minu number on 5566 1122. Aitäh!',
      ], ['Buss tuleb Pärnust kell [kaks|2|14].', 'Kerli ema on [65|kuuskümmend viis] aastat vana.', 'Ema on Kerlist [lühem].', 'Emal on lühikesed [hallid] juuksed.', 'Tal on suured [prillid].', 'Tal on seljas pikk [roheline] mantel.', 'Ema on närviline, sest ta ei tunne [Tallinna].', 'Kerli number on [5566 1122|55661122].']), { task: 'L07' })),
      B.notice('008_d_notice', 'Märka: ta on … / tal on …', [
        'Milline ta on? — Ta **on pikk**. Ta on **sõbralik**.',
        'Mis tal on? — **Tal on** prillid. **Tal on** suur kott.',
        'juuksed, silmad = mitmus: lühike → **lühikesed** juuksed · hall → **hallid** · sinine → **sinised** silmad',
        'pikk → **pikad** juuksed · hele → **heledad** · tume → **tumedad** · pruun → **pruunid**',
        'Vene keeles „у неё светлые волосы” — eesti keeles tal on heledad juuksed (tal on, mitte „ta on”).',
      ], 'full'),
      teach(tag(B.speaking('008_d_432', 'Proovi kohe.', 'Kirjelda üht inimest. Õpetaja arvab, kes see on.', [
        'Kas ta on pikk või lühike?',
        'Millised juuksed ja silmad tal on?',
        'Milline ta on: rahulik, lõbus, sõbralik?',
        'Mis tal täna seljas on?',
      ], [35, 60], ['Ta on üsna …', 'Tal on … juuksed.', 'Ta on väga …', 'Tal on seljas …']), { task: 'S08', level: 3 }),
      'Juhendatud kasutus, 4 min, kohe pärast Märka-kasti: õpilane kirjeldab üht kursusekaaslast, kuulsat inimest või õpetaja telefonis olevat pilti; õpetaja arvab ja küsib ühe täpsustava küsimuse („Kas tal on prillid?”). Paranda ainult ta on / tal on.'),
      hide(teach(tag(why(B.table('008_d_rule', 'Leia reegel: ta on või tal on?', 'Kirjuta puuduv sõna. Kõik laused olid häälsõnumis.', 'Ta on … (milline?), Tal on … (mis?)', [
        'Ta on üsna [lühike]. | Tal on lühikesed [hallid] juuksed.',
        'Ta on väga [sõbralik]. | Tal on suured [prillid].',
        'Ta on natuke [närviline]. | Tal on käes suur [kott].',
        'Ta on [kuuskümmend viis/65] aastat vana. | Tal on seljas pikk [roheline] mantel.',
      ], 'g_notice'), [
        'Ta on + milline? (lühike) · Tal on + mis? (hallid juuksed: juuksed on mitmuses, omadussõna ka).',
        'Ta on + sõbralik · Tal on + suured prillid (mitmus).',
        'Ta on + närviline · Tal on + suur kott (ainsus).',
        'Ta on + vanus · Tal on seljas + riided (pikk roheline mantel).',
      ]), { task: 'G01', level: 1 }), 'Üks-ühele: õpilane täidab tabeli kuulamise järgi. Reegli sõnastab õpilane ise: „Ta on …” ütleb, milline inimene on; „Tal on …” ütleb, mis tal on.'), V6_CUT),
      hide(B.text('008_d_hook', 'Vana foto', 'Sofia on onu Viktori juures. Viktor näitab vana fotot Kõrvemaalt. Fotol on kaks last: Viktor ja tema väike õde Helgi. Sofia vaatab fotot ja küsib: „Milline sa siis olid, onu?”'), V5_CUT),
      hide(B.examListen('008_d_photo', 'Sofia ja Viktor vaatavad fotot.', 'Kuula Sofia ja Viktori juttu. Ühenda inimene ja kirjeldus.', 'match', [
        'Sofia: Onu, kas see poiss fotol oled sina?',
        'Viktor: Jah, see olen mina. Ma olin siis kümme aastat vana.',
        'Sofia: Sa olid väga pikk ja kõhn! Ja sul olid heledad juuksed.',
        'Viktor: Jah. Nüüd on mul hallid juuksed ja habe.',
        'Sofia: Ja see väike tüdruk on minu ema?',
        'Viktor: Jah, see on Helgi. Ta oli seitse. Tal olid pikad tumedad patsid.',
        'Sofia: Ema on fotol väga tõsine.',
        'Viktor: Helgi oli alati rahulikum kui mina. Ta luges palju.',
        'Viktor: Mina olin lõbus ja aktiivne. Ma jooksin terve päeva õues.',
        'Sofia: Kes oli pikem, sina või ema?',
        'Viktor: Mina, muidugi! Ma olen kolm aastat vanem kui Helgi.',
        'Sofia: Ja kellega on Mia sarnane?',
        'Viktor: Mia on nagu Helgi: tal on tumedad juuksed ja pruunid silmad.',
        'Viktor: Aga Oskar on nagu mina. Ta on pikk ja väga aktiivne!',
      ], [
        ['Viktor lapsena', 'pikk ja kõhn, heledad juuksed'], ['Viktor nüüd', 'hallid juuksed ja habe'], ['Helgi lapsena', 'pikad tumedad patsid'],
        ['Helgi iseloom', 'rahulik ja tõsine, luges palju'], ['Mia', 'tumedad juuksed ja pruunid silmad'], ['Oskar', 'pikk ja väga aktiivne'], ['Viktori iseloom lapsena', 'lõbus ja aktiivne, jooksis õues'], ['Helgi vanus fotol', 'seitse aastat'],
      ]), V5_CUT),
      hide(B.profiles('008_d_cards', 'Siis ja nüüd.', 'Loe Viktori ja Helgi kaarte. Täienda lauseid.', [
        ['Viktor 1973', ['10 aastat vana', 'pikk ja kõhn poiss', 'lühikesed heledad juuksed', 'suured sinised silmad', 'lõbus ja aktiivne'], ['Viktor on [pikk] ja kõhn.', 'Tal on lühikesed [heledad] juuksed.', 'Ta on lõbus ja [aktiivne].']],
        ['Helgi 1973', ['7 aastat vana', 'väike ja sale tüdruk', 'pikad tumedad patsid', 'pruunid silmad', 'rahulik ja tõsine'], ['Helgi on [väike] ja sale.', 'Tal on pikad [tumedad] patsid.', 'Ta on rahulik ja [tõsine].']],
        ['Viktor täna', ['62 aastat vana', 'pikk ja tugev', 'hallid juuksed ja habe', 'prillid', 'sõbralik ja abivalmis'], ['Viktoril on [hallid] juuksed.', 'Tal on habe ja [prillid].', 'Ta on väga [sõbralik].']],
        ['Helgi täna', ['58 aastat vana', 'lühike ja sale', 'lühikesed tumedad juuksed', 'pruunid silmad', 'rahulik ja lahke'], ['Helgi on [lühike] ja sale.', 'Tal on [lühikesed] tumedad juuksed.', 'Ta on rahulik ja [lahke].']],
      ], '2', 'g_vocab'), V5_CUT),
      hide(B.categorize('008_d_sort', 'Ta on … või tal on …?', 'Sorteeri sõnad kahte rühma.', [
        ['Ta on …', ['pikk', 'kõhn', 'rahulik', 'tõsine', 'lõbus', 'sõbralik', 'aktiivne', 'noor']],
        ['Tal on …', ['habe', 'prillid', 'hallid juuksed', 'pruunid silmad', 'pikad patsid', 'sinised silmad', 'lokkis juuksed', 'suur kohver']],
      ], 'full', 'g_vocab'), V5_DRILL),
      hide(tag(B.writing('008_d_join', 'Viktor siis ja nüüd.', 'Kirjuta Viktorist 7–9 lauset. Ühenda laused sõnadega ja, aga, sest.', [7, 9], ['ja', 'aga', 'sest', 'kui'], 2), { task: 'W09' }), V5_CUT),
    ],
    practice: [
      teach(tag(B.gaps('008_p_hair', 'Ta on … või tal on …?', 'Mõtle olukorrale. Kirjuta omadussõna õiges vormis.', [
        'Sa otsid bussijaamas sõbra ema. Tal on [lühikesed] juuksed. (lühike)',
        'Sa kirjeldad oma last turvatöötajale. Tal on [heledad] juuksed. (hele)',
        'Sa näitad venna fotot. Tal on [pruunid] silmad. (pruun)',
        'Sa kirjeldad ennast uuele kolleegile. Mul on [tumedad] juuksed. (tume)',
        'Sa räägid arstile oma tütrest. Tal on [sinised] silmad. (sinine)',
        'Sõber küsib, milline on sinu õde. Tal on [pikad] juuksed. (pikk)',
        'Sa kirjeldad oma vanaema. Tal on [hallid] juuksed. (hall)',
        'Sinu kord: sina ise. Mul on [pikad|lühikesed|heledad|tumedad|hallid|pruunid|sinised|rohelised|hallid|mustad|punased] … (sina ise)',
      ], '', 'full'), { task: 'G08' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab omadussõna mitmuses ja loeb terve lause valjusti. Võti: lühikesed, heledad, pruunid, tumedad, sinised, pikad, hallid. „Sinu kord”: õpilane kirjeldab ennast kahe lausega („Mul on … juuksed. Ma olen …”).'),
      half(tag(B.dictation('008_p_dict', 'Etteütlus. Milline ta on?', 'Kuula õpetajat ja kirjuta iga lause üles.', ['Minu õde on pikk ja sale.', 'Tal on pikad heledad juuksed.', 'Mu vend on väga lõbus.', 'Ta on rahulik ja sõbralik.', 'Kas tal on sinised silmad?'], 5), { task: 'L08' })),
      half(teach(tag(v6(B.choice('008_p_pron', 'Hääldusnurk: ü või i?', 'Kuula sõna. Kas ü või i? Vali ja korda.', [
        ['Sõna 1', 'ü', 'i'],
        ['Sõna 2', 'i', 'ü'],
        ['Sõna 3', 'ü', 'i'],
        ['Sõna 4', 'i', 'ü'],
      ], 'half', 'g_notice'), { pronunciation: 'ü' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, ü: ütle sõnad lühike, pikk, tüdruk, silmad (võti: ü, i, ü, i); õpilane valib ja kordab. Ü on nagu i, aga huuled on ümarad (vene „ю” ilma j-ta). Siis varjutamine: „Tüdrukul on lühikesed juuksed ja sinised silmad.”')),
      teach(tag(B.rolecards('008_t_roles', 'Kes on Kerli ema?', 'Vaata pilti. A kirjeldab üht inimest, B arvab numbri. Siis vahetage.',
        'Vali pildilt salaja üks inimene. Kirjelda tema välimust ja riideid. Ära ütle numbrit!',
        'Kuula kirjeldust. Küsi kaks küsimust. Ütle, mis number see on.',
        ['Ta on üsna …', 'Tal on … juuksed.', 'Tal on seljas …'], ['Kas tal on prillid?', 'Kas ta on pikk?', 'See on number …!']), { task: 'S06' }),
      'Üks-ühele: õpetaja kirjeldab üht inimest pildil ja õpilane arvab; siis vastupidi. Lõpus ütleb õpilane, kes pildil on Kerli ema ja miks (häälsõnumi järgi). Pildil on kaks sarnast inimest — õpilane peab ütlema ka riided ja prillid.'),
      hide(B.wordforms('008_d_forms', 'Üks → palju.', 'Kirjuta omadussõna mitmuses.', [
        ['pikk', '… juuksed', 'pikad'], ['hele', '… juuksed', 'heledad'], ['tume', '… silmad', 'tumedad'], ['sinine', '… silmad', 'sinised'],
        ['lühike', '… juuksed', 'lühikesed'], ['pruun', '… silmad', 'pruunid'], ['hall', '… juuksed', 'hallid'], ['roheline', '… silmad', 'rohelised'],
      ]), V6_CUT),
      hide(teach(why(B.transformation('008_p_compare', 'Võrdle.', 'Kirjuta terve võrdluslause. Kasuta sõna kui.', [
        ['Kerli on 30. Tema vend on 26.', 'Vend on …', 'Vend on noorem kui Kerli.|Vend on Kerlist noorem.'],
        ['Ema on 65. Isa on 68.', 'Isa on …', 'Isa on vanem kui ema.|Isa on emast vanem.'],
        ['Raivo on 1,95. Toomas on 1,80.', 'Raivo on …', 'Raivo on pikem kui Toomas.|Raivo on Toomasest pikem.'],
        ['Piret on 1,60. Kaarel on 1,75.', 'Piret on …', 'Piret on lühem kui Kaarel.|Piret on Kaarlist lühem.|Piret on Kaarelist lühem.'],
        ['Kaarel jookseb kogu päeva. Piret loeb.', 'Kaarel on …', 'Kaarel on aktiivsem kui Piret.|Kaarel on Piretist aktiivsem.'],
        ['Karin naerab palju. Kaur naerab vähe.', 'Karin on …', 'Karin on lõbusam kui Kaur.|Karin on Kaurist lõbusam.'],
      ]), [
        'noor → noorem kui.',
        'vana → vanem kui.',
        'pikk → pikem kui.',
        'lühike → lühem kui.',
        'aktiivne → aktiivsem kui.',
        'lõbus → lõbusam kui.',
      ]), 'Üks-ühele: õpilane kirjutab laused; siis võrdleb ta suuliselt ennast ja õpetajat kahe lausega („Ma olen teist noorem. Te olete minust pikem.”).'), 'v6 (2026-12-08): võrdlus (pikem kui) ei ole selle tunni teema (audit: kolm grammatikateemat ühes A1+ tunnis) — tuleb moodulis 7'),
      hide(tag(B.examListen('008_p_clips', 'Kes see on?', 'Kuula kaheksat lühikest teksti. Vali igale küsimusele õige vastus.', 'choice', [
        'Teadustaja: Tähelepanu! Bussijaama infolauas ootab väike poiss. Ta on umbes viis aastat vana. Tal on punane jope ja heledad juuksed.',
        'Kadri: Oskari uus treener on Raivo. Ta on väga pikk. Tal on lühikesed mustad juuksed ja väike habe.',
        'Oskar: Minu sõber Rasmus on minust lühem, aga väga kiire. Tal on punased lokkis juuksed.',
        'Malle: Minu lapselaps Karin on lõbus ja räägib palju. Tal on pikad punased juuksed ja rohelised silmad.',
        'Viktor: Ma olen nüüd vana mees. Mul on hallid juuksed ja prillid, aga ma olen ikka tugev.',
        'Sofia: Minu korteri omanik Malle on rahulik ja sõbralik. Ta on üsna lühike.',
        'Mia: Minu parim sõber lasteaias on Anu. Ta on minust vanem ja tal on pikad patsid.',
        'Tom: Minu tütar Grace on kümme aastat vana. Ta on pikk ja sportlik, nagu mina.',
      ], [
        ['Milline on poiss infolauas?', 'Tal on heledad juuksed.', 'Tal on tumedad juuksed.', 'Tal on prillid.'],
        ['Mis on treener Raivol?', 'väike habe', 'suured prillid', 'pikad juuksed'],
        ['Milline on Rasmus?', 'Oskarist lühem', 'Oskarist pikem', 'Oskarist vanem'],
        ['Mis värvi silmad on Karinil?', 'rohelised', 'sinised', 'pruunid'],
        ['Mis on Viktoril praegu?', 'prillid', 'pikad juuksed', 'tumedad juuksed'],
        ['Milline on Malle iseloom?', 'rahulik ja sõbralik', 'närviline ja tõsine', 'vaikne ja range'],
        ['Mis on Mia sõbral Anul?', 'pikad patsid', 'lühikesed juuksed', 'suured prillid'],
        ['Milline on Tomi tütar Grace?', 'pikk ja sportlik', 'väike ja vaikne', 'lühike ja tõsine'],
      ]), { task: 'L01' }), V5_CUT),
      hide(B.reading('008_p_ella', 'Loe Malle juttu.', 'Sofia korteri omanik Malle räägib oma lapselastest. Loe ja vasta lühidalt.', 'Kaks lapselast',
        'Minu nimi on Malle. Olen 66 aastat vana ja olen pensionär. Elan Mustamäel. Mul on kaks lapselast, Kaur ja Karin. Nad on kaksikud, aga nad on väga erinevad.\n\nKaur on pikk ja kõhn. Tal on lühikesed heledad juuksed ja sinised silmad. Ta on rahulik ja natuke tõsine. Kaur loeb palju ja mängib malet. Koolis on ta parim matemaatikas. Tema lemmikraamat on vana raamat Eesti loomadest.\n\nKarin on lühem kui Kaur. Tal on pikad punased juuksed ja rohelised silmad. Ta on väga lõbus ja räägib palju. Karin tantsib ja laulab koolikooris. Tal on palju sõpru ja telefon heliseb kogu aeg. Kaur ütleb, et Karin räägib liiga palju.\n\nKaur on minuga sarnane. Ma olin ka vaikne ja lugesin palju. Karin on nagu tema ema, minu tütar. Minu tütar oli ka lõbus ja aktiivne.\n\nMõlemad on väga lahked. Pühapäeval tulevad nad mulle külla ja me küpsetame koos kooki. Siis on minu kodu täis naeru! Pärast sööme kooki ja mängime koos kaarte.',
        [['Kui vana on Malle?', '66|kuuskümmend kuus|66 aastat'], ['Kes on pikem, Kaur või Karin?', 'Kaur'], ['Millised juuksed on Karinil?', 'pikad punased|punased|pikad punased juuksed'], ['Milline on Kauri iseloom?', 'rahulik ja tõsine|rahulik|tõsine'], ['Mida Karin teeb?', 'tantsib ja laulab|tantsib|laulab koolikooris'], ['Kellega on Kaur sarnane?', 'Mallega|vanaemaga'], ['Mida nad pühapäeval koos teevad?', 'küpsetavad kooki|küpsetavad']]), V5_CUT),
      hide(tag(B.bankText('008_p_letter', 'Sofia kiri emale.', 'Pane igasse lünka sobiv sõna pangast. Kaks sõna jääb üle.', 'Kallis ema!', [
        'Kallis ema! Pühapäeval olin jälle Jaani juures. Sinu lapselapsed kasvavad väga kiiresti!',
        '',
        'Oskar on juba [[pikem]] kui tema sõbrad. Tal on lühikesed [[heledad]] juuksed, nagu onu Viktoril lapsena. Ta on väga [[aktiivne]] ja mängib iga päev jalgpalli.',
        '',
        'Mia on sinuga väga [[sarnane]]. Tal on pikad tumedad juuksed ja pruunid [[silmad]]. Ta on rahulik ja joonistab palju.',
        '',
        'Kadri on väga lahke. Ta on natuke [[noorem]] kui Jaan. Tal on alati palju tööd, aga ta [[naeratab]] alati.',
        '',
        'Viktor on nüüd [[tugevam]] kui eelmisel aastal, sest ta töötab palju talus. Ta on ikka lõbus ja räägib palju naljakaid lugusid. Lapsed armastavad teda väga.',
        '',
        'Kallistan! Sinu Sofia',
      ], ['pikad', 'sarnased']), { task: 'R04' }), V5_CUT),
      hide(B.choice('008_p_choice', 'Vali õige vorm.', 'Mis sobib lünka? Vali üks vorm.', [
        ['___ on pikad tumedad juuksed.', 'Tal', 'Ta', 'Tema'],
        ['Oskar on väga ___ poiss.', 'aktiivne', 'aktiivsed', 'aktiivset'],
        ['Mial on ___ silmad.', 'pruunid', 'pruun', 'pruuni'],
        ['Raivol on lühikesed ___ juuksed.', 'mustad', 'must', 'musta'],
        ['Kadri on Jaanist natuke ___.', 'noorem', 'noor', 'noored'],
        ['Rasmus on ___ kui Oskar.', 'lühem', 'lühike', 'lühikesed'],
        ['Tiiul on ___ prillid.', 'suured', 'suur', 'suurem'],
        ['Kaur ja Karin on väga ___.', 'erinevad', 'erinev', 'erinevam'],
      ], 'full', 'g_notice'), V5_DRILL),
    ],
    transfer: [
      teach(tag(B.speaking('008_p_friend', 'Minu lähedane inimene.', 'Kirjelda paarilisele üht oma inimest. Paariline küsib kaks küsimust.', [
        'Kes ta on ja kui vana ta on?',
        'Milline ta on: juuksed, silmad, pikk või lühike?',
        'Milline on tema iseloom?',
      ], [35, 60], ['Ta on …', 'Tal on … juuksed.', 'Ta on väga …']), { task: 'S11', level: 3 }),
      'Ettevalmistus sõnumiks, 4 min: õpilane räägib, paariline (üks-ühele: õpetaja) küsib kaks täpsustavat küsimust („Kas tal on prillid?”, „Mis tal tavaliselt seljas on?”). Õpilane teeb märkmeid sõnumi jaoks.'),
      teach(tag(v6(B.examWriting('008_t_desc', 'Sõnum: mine talle vastu!', 'Kirjuta sõbrale sõnum (30–45 sõna). Kirjuta kolmest punktist.', 'teade', {
        situation: 'Sinu pereliige tuleb bussiga Tallinna. Sina oled tööl. Sinu sõber läheb talle bussijaama vastu, aga ta ei tunne seda inimest.',
        points: ['kes ta on ja mis kell buss tuleb', 'milline ta on (pikk või lühike, juuksed, prillid)', 'mis tal seljas või käes on'],
        words: [30, 45], opening: 'Tere! Suur aitäh!',
      }), {
        taskType: 'message',
        support: ['Minu … tuleb kell … Ta on … aastat vana.', 'Ta on üsna … Tal on … juuksed.', 'Tal on seljas … ja käes …'],
        stretch: 'Kirjuta ka üks lause tema iseloomust ja üks palve („Palun helista mulle, kui …”).',
      }), { task: 'W02', main: true, level: 4 }),
      'Põhiülesanne, 10 min (Kerli häälsõnumi paralleel kirjas): õpilane kirjutab sõnumi; siis loeb paariline (üks-ühele: õpetaja) sõnumit ja vaatab pilti „Bussijaam”: kas ta tunneks selle inimese ära? Kui ei, lisab õpilane ühe detaili. Paranda ainult ta on / tal on ja omadussõna mitmust. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: iseloom + palve.'),
      homeTask(teach(v6(tag(B.speaking('008_t_media', 'Kodus: minu eesti keele võrgustik.', 'Leia eesti veebist foto inimesest. Kirjelda ja salvesta. Harjuta → moodul 2.', [
        'Ava ERR uudised (https://www.err.ee) või oma linna leht. Vali foto, kus on inimene.',
        'Kus sa foto leidsid? Kes see inimene on (kui sa tead)?',
        'Milline ta on? Ta on … Tal on …',
      ], [30, 60]), { task: 'S15', level: 3, fluency: true }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje, G25): õppija leiab päris eestikeelselt lehelt (ERR uudised https://www.err.ee, oma linna või kooli leht) ühe foto inimesest, kirjeldab teda 30–60 sekundit ja salvestab; meediapäevikusse kirjutab ta lehe nime ja ühe uue sõna. Järgmise tunni alguses näitab ta fotot ja mängib salvestuse ette; teised arvavad, kes see on. Harjuta → moodul 2: ta on / tal on + omadussõna mitmus olukordades (10 min).')),
      half(exitCheck(teach(tag(B.writing('008_t_exit', 'Väljumine: milline ta on?', 'Kirjuta kaks lauset oma inimesest: ta on … ja tal on …', [2, 2], ['ta on', 'tal on'], 2, 'g_use'), { task: 'W02', level: 3 }), 'Väljumine, 2 min: kaks lauset, sama oskus kui sõnumis. Kontrolli ainult üht: ta on + milline, tal on + mis (tal on hallid juuksed).'))),
      half(teach(selfcheck('008_t_self', ['Saan häälsõnumist aru: milline on Kerli ema.', 'Ütlen ja kirjutan: ta on pikk, tal on lühikesed hallid juuksed.', 'Sõber tunneks minu sõnumi järgi inimese ära.'], 'Tund 8 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe ta on / tal on lause tõendiks.')),
      hide(B.text('008_t_sit', 'Olukord: minu lähedane inimene', 'Keelekooli lehes on rubriik „Minu lähedane inimene”. Enne kirjutamist räägid paarilisega: kes on sinu lähedane inimene ja milline ta on?'), V6_CUT),
      hide(teach(tag(B.speaking('008_t_say', 'Kodus: häälsõnum sõbrale.', 'Sinu sõber läheb sinu pereliikmele bussijaama vastu. Salvesta talle häälsõnum nagu Kerli: milline see inimene on?', [
        'Kes ta on ja mis kell ta tuleb?',
        'Milline ta on: pikk või lühike, millised juuksed?',
        'Mis tal seljas on?',
      ], [35, 60], ['Ta on üsna …', 'Tal on seljas …', 'Ta on natuke …']), { task: 'S15', level: 3 }),
      'Kodune monoloog. Tunnis kuulab õpetaja salvestuse ja ütleb, kas ta tunneks inimese ära; õpilane lisab ühe detaili.'), V6_CUT),
      hide(tag(B.writing('008_t_final', 'Tekst puhtalt.', 'Kontrolli oma teksti hindamise ridadega. Paranda vead ja kirjuta tekst puhtalt.', [5, 7], ['ta on', 'tal on', 'kui'], 2), { task: 'W10' }), V5_CUT),
      hide(B.rubric('008_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Tekstis on kõik kolm punkti: kes, välimus, iseloom (40–60 sõna).', 'Omadussõnad on õiges vormis: pikad juuksed, sinised silmad.', 'Võrdlus on õige: pikem kui, noorem kui.', 'Kirjelduse järgi saab inimese ära tunda.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 009 reading: my people (the module's last teaching lesson)
  'a2-009': {
    title: 'Minu inimesed',
    canDo: 'Ma tutvustan ilma märkmete ja valmis fraasideta üht oma inimest (kes ta on, kust ta pärit on, kus elab, mida teeb ja milline on) ja kirjutan temast õpetajale lühikese teksti.',
    teacherPage: P009,
    discover: [
      teach(B.review('009_d_review', [['Milline on sinu lähedane inimene? Ütle kaks lauset.', 'a2-008'], ['Kelle oma on sinu kott?', 'a2-007'], 'Kas sul on vend või õde? Mitu?']), planNote(P009)),
      tag(v6(B.vocab('009_d_vocab', 'Tunni sõnad.', ['pärit — родом', 'vanus — возраст', 'amet — профессия', 'hobi — хобби', 'abielus — женат / замужем', 'tutvustama — представлять', 'sõber — друг', 'naaber — сосед', 'rõõmus — радостный', 'küsimus — вопрос']),
        { review: ['tütar', 'poeg', 'töötama'] }), { topic: ['täiskasvanud', 'tutvustama', 'tutvustust', 'tutvustusest', 'arhitekt', 'bussijuht', 'programmeerija', 'kalapüük', 'visiitkaart'] }),
      tag(B.reading('009_d_read', 'Uued õpilased.', 'Loe kolme tutvustust. Kellest räägib iga lause? Kirjuta nimi.', 'Meie rühm',
        'Lucía, 30. Olen pärit Hispaaniast. Elan Tallinnas, Kalamajas. Olen arhitekt. Minu mees on eestlane. Meil on üks tütar, ta on kaks aastat vana. Olen lõbus ja räägin palju. Mulle meeldib joonistada.\n\nDmitri, 45. Olen pärit Narvast, nüüd elan Lasnamäel. Olen bussijuht. Olen abielus, meil on kaks täiskasvanud poega. Poeg Ivan elab Soomes. Olen rahulik ja räägin vähe. Minu hobi on kalapüük.\n\nTom, 34. Olen pärit Iirimaalt. Olen programmeerija ja töötan kodus. Mul on tütar Grace, ta on kümme. Ta elab Iirimaal oma emaga. Olen pikk ja sportlik. Eesti keel on raske, aga mulle meeldib!',
        [['Tema abikaasa on eestlane.', 'Lucía'], ['Tema poeg elab teises riigis.', 'Dmitri'], ['Ta teeb tööd arvutiga kodus.', 'Tom'], ['Ta joonistab hea meelega.', 'Lucía'],
          ['Ta juhib iga päev bussi.', 'Dmitri'], ['Tema tütar ei ela temaga koos.', 'Tom'], ['Ta ei räägi palju.', 'Dmitri'], ['Tal on väga väike laps.', 'Lucía']]), { task: 'R01' }),
      B.notice('009_d_notice', 'Märka: mina → tema', [
        'Ma **elan** Narvas. → Dmitri **elab** Narvas. (ma …-n → ta …-b)',
        'Ma **olen** bussijuht. → Ta **on** bussijuht.',
        'Mul on tütar. → **Tal** on tütar. · Meil on poeg. → **Neil** on poeg.',
        'Minu hobi on kalapüük. → **Tema** hobi on kalapüük. · Mulle meeldib … → **Talle** meeldib …',
        'Vene keeles „он живёт в Нарве” — eesti keeles ta elab Narvas (ta …-b, mitte „ta elan”).',
      ], 'full'),
      teach(tag(B.speaking('009_d_say', 'Proovi kohe.', 'Õpetaja on üks neist kolmest. Küsi ja arva, kes ta on.', [
        'Kust te pärit olete?',
        'Mida te teete?',
        'Kas teil on lapsi?',
        'Kus te elate?',
      ], [35, 60], ['Ta on pärit …-st.', 'Ta elab …-s.', 'Tal on …']), { task: 'S01', level: 3 }),
      'Juhendatud kasutus, 4 min, kohe pärast Märka-kasti. Üks-ühele: õpetaja on Lucía, Dmitri või Tom ja vastab teie-vormis küsimustele; õpilane arvab ja räägib siis temast ta-vormis kolme lausega (Ta on pärit … Ta elab … Tal on …).'),
      hide(teach(tag(why(B.table('009_d_rule', 'Leia reegel: mina → tema.', 'Tutvustustes räägivad inimesed endast. Sina räägid neist. Kirjuta puuduv vorm.', 'Mina räägin endast, Sina räägid temast', [
        'Olen pärit Hispaaniast. | Lucía [on] pärit Hispaaniast.',
        'Elan Tallinnas. | Lucía [elab] Tallinnas.',
        'Räägin vähe. | Dmitri [räägib] vähe.',
        'Töötan kodus. | Tom [töötab] kodus.',
        'Mul on tütar Grace. | [Tal/Tomil] on tütar Grace.',
        'Minu hobi on kalapüük. | [Tema/Dmitri] hobi on kalapüük.',
        'Meil on üks tütar. | [Neil] on üks tütar.',
        'Mulle meeldib joonistada. | [Talle] meeldib joonistada.',
      ], 'g_notice'), [
        'olen → ta on.',
        'elan → ta elab (-n → -b).',
        'räägin → ta räägib.',
        'töötan → ta töötab.',
        'mul on → tal on.',
        'minu → tema.',
        'meil → neil.',
        'mulle → talle.',
      ]), { task: 'G01', level: 1 }), 'Üks-ühele: õpilane täidab tabeli ja sõnastab reegli: ma …-n → ta …-b (elan → elab), olen → on, mul → tal, minu → tema. See on tunni väljundi vorm: teisest inimesest rääkimine.'), V6_CUT),
      hide(B.text('009_d_hook', 'Projekt: õhtu „Minu pere”', 'Keelekoolis Sõna on reedel õhtu „Minu pere”. Iga õpilane toob perefoto ja räägib sellest. Enne õhtut tutvuvad grupi uued õpilased üksteisega. Pärast õhtut kirjutab Sofia oma sõbrale Katile kirja.'), V5_CUT),
      hide(B.wordorder('009_d_order', 'Pane küsimus kokku.', 'Pane sõnad õigesse järjekorda. Alusta suure tähega.', ['Kust sinu õpetaja pärit on?', 'Kui vana on sinu vanem vend?', 'Mis tööd sinu naaber teeb?', 'Kas Dmitri poeg elab Soomes?', 'Kus Tomi tütar praegu elab?', 'Milline on Lucía mees?', 'Mitu last sinu õel on?', 'Mis keelt sa kodus räägid?']), V5_DRILL),
      hide(B.match('009_d_match', 'Küsimus ja vastus.', 'Ühenda küsimus ja vastus.', [
        ['Kes see on?', 'See on minu õpetaja Maret.'], ['Kui vana ta on?', 'Ta on umbes viiskümmend.'], ['Kust ta pärit on?', 'Ta on pärit Pärnust.'], ['Kus ta elab?', 'Ta elab Nõmmel.'],
        ['Mida ta teeb?', 'Ta õpetab eesti keelt.'], ['Milline ta on?', 'Ta on rõõmus ja sõbralik.'], ['Kas ta on abielus?', 'Jah, tal on mees ja kaks last.'], ['Mis on tema hobi?', 'Tema hobi on laulmine.'],
      ], 'full', 'g_vocab'), V5_DRILL),
      hide(B.examListen('009_d_radio', 'Raadio: Mustamäe inimesed.', 'Kuula raadiosaadet kaks korda. Vali igale küsimusele õige vastus.', 'choice', [
        'Ülle: Tere hommikust! Täna räägivad meie raadios Mustamäe inimesed.',
        'Aino: Mina olen Aino. Olen seitsekümmend kaks ja olen pensionär.',
        'Aino: Mul on suur aed. Minu huvi on lilled.',
        'Kevin: Tere! Mina olen Kevin, olen kuusteist.',
        'Kevin: Käin gümnaasiumis ja mängin korvpalli. Olen pikem kui minu isa!',
        'Marta: Tervist! Mina olen Marta, olen nelikümmend.',
        'Marta: Olen arst ja lahutatud. Mul on kaks poega.',
        'Marta: Minu pojad on sportlikud ja lõbusad.',
        'Ülle: Aitäh! Mustamäel elavad toredad inimesed.',
      ], [
        ['Mis tööd teeb Aino praegu?', 'Ta on pensionär.', 'Ta on arst.', 'Ta on õpetaja.'],
        ['Mis on Aino huvi?', 'lilled', 'korvpall', 'raamatud'],
        ['Kui vana on Kevin?', '16', '26', '6'],
        ['Mida Kevin vabal ajal teeb?', 'mängib korvpalli', 'kasvatab lilli', 'töötab haiglas'],
        ['Kellest on Kevin pikem?', 'oma isast', 'oma emast', 'oma vennast'],
        ['Mis tööd Marta teeb?', 'Ta on arst.', 'Ta on õpetaja.', 'Ta on pensionär.'],
        ['Millised on Marta pojad?', 'sportlikud ja lõbusad', 'vaiksed ja tõsised', 'väikesed ja haiged'],
        ['Kus need kolm inimest elavad?', 'Mustamäel', 'Lasnamäel', 'Tartus'],
      ]), V5_CUT),
      hide(tag(B.writing('009_d_free', 'Uus tuttav.', 'Kirjuta 8 minutit ilma peatumata: uus tuttav keelekoolis.', [7, 9], ['ta on', 'elab', 'tal on', 'hobi'], 2), { task: 'W06', fluency: true }), V5_CUT),
    ],
    practice: [
      teach(tag(B.gaps('009_p_tema', 'Mina → tema.', 'Loe olukorda. Kirjuta tema-vorm.', [
        'Sinu kursusekaaslane on pärit Narvast. Ta [elab] ka praegu Narvas. (elama)',
        'Sinu naaber töötab haiglas. Sa ütled sõbrale: Ta [on] arst. (olema)',
        'Sinu õde oskab kolme keelt. Ta [räägib] eesti, vene ja inglise keelt. (rääkima)',
        'Sa räägid oma sõbrast. [Tal] on kaks last. (tema)',
        'Sa räägid naabritest. [Neil] on suur koer. (nemad)',
        'Sinu kolleeg ei käi kontoris. Ta [töötab] kodus. (töötama)',
        'Sa räägid oma tütrest. [Talle] meeldib joonistada. (tema)',
        'Sinu kord: üks sinu inimene. Ta [elab|on|töötab|õpib|räägib|käib] … / [Tal|Talle|Tema] … (sina ise)',
      ], '', 'full'), { task: 'G05' }),
      'Olukord + konstruktsioon (Harjuta), 6 min: iga rida on üks päris olukord; õpilane kirjutab tema-vormi ja loeb terve lause valjusti. Võti: elab, on, räägib, Tal, Neil, töötab, Talle. „Sinu kord”: õpilane ütleb kaks lauset oma inimesest — see on tunni lõpu esitluse algus.'),
      half(teach(tag(B.writing('009_p_card', 'Visiitkaardist tekst.', 'Vali pildilt visiitkaart. Kirjuta sellest inimesest 4–5 lauset.', [4, 5], ['ta on', 'töötab', 'telefon'], 2, 'g_read'), { task: 'W07' }),
      'Harno A2 kirjutamise 1. ülesanne (visiitkaardi info tekstiks, vähemalt 25 sõna). Näidis tahvlile (esimene kord, kui see vorm tuleb): „Maret Rebane on eesti keele õpetaja. Ta töötab keelekoolis Sõna. Keelekool on Pärnu maanteel 10. Mareti telefon on 5345 6789.” Õpilane kirjutab: kes ta on, kus ta töötab, millal ta tööl on ja mis on tema telefon. Pärast küsib õpetaja kaks küsimust kaardi inimese kohta ja õpilane vastab ta-vormis.')),
      half(teach(tag(v6(B.choice('009_p_pron', 'Hääldusnurk: ö või õ?', 'Kuula õpetajat. Kas ö või õ? Ütle järele.', [
        ['Sõna 1', 'ö', 'õ'],
        ['Sõna 2', 'õ', 'ö'],
        ['Sõna 3', 'ö', 'õ'],
        ['Sõna 4', 'õ', 'ö'],
      ], 'half', 'g_notice'), { pronunciation: 'ö õ' }), { task: 'G11', fluency: true }),
      'Hääldusnurk, 3 min, ö ja õ: ütle sõnad töö, sõber, köök, õde (võti: ö, õ, ö, õ); õpilane valib ja kordab. Ö: huuled ümarad (nagu vene „ё” ilma j-ta); õ: huuled ei ole ümarad. Siis varjutamine: „Minu sõber töötab köögis.” — õpilane loeb sinuga koos kaks korda.')),
      teach(tag(B.rolecards('009_p_roles', 'Uus naaber.', 'Kaardil on märksõnad. A küsib, B vastab. Siis vahetage kaardid.',
        'Sa elad selles majas juba kaua. Kaardil on märksõnad: nimi? kust? töö? pere? hobid? Küsi uuelt naabrilt iga märksõna kohta. Ütle lõpus, milline on sinu naaber.',
        'Sa oled selles majas uus. Mõtle välja: nimi, vanus, kust oled pärit, mida teed, kellega elad. Vasta naabri küsimustele.',
        [], []), { task: 'S13' }),
      'Ilma valmis fraasideta (mooduli viimane tund). Üks-ühele: õpetaja on uus naaber, õpilane küsib kaardi märksõnade järgi ja jutustab siis temast ta-vormis. Siis vahetage: õpilane vastab, õpetaja küsib (nagu Harno A2 rääkimise 2. osas).'),
      hide(why(B.errorfix('009_p_fix', 'Paranda küsimus.', 'Leia küsimuses viga. Kirjuta küsimus õigesti.', [
        ['Milline vana ta on?', 'Kui vana ta on?'], ['Kus ta pärit on?', 'Kust ta pärit on?'], ['Mis ta õpib?', 'Mida ta õpib?'], ['Kes on tema nimi?', 'Mis on tema nimi?'],
        ['Kui vana sa on?', 'Kui vana sa oled?'], ['Kas ta on abielu?', 'Kas ta on abielus?'], ['Kus elab sinu vanemad?', 'Kus elavad sinu vanemad?|Kus sinu vanemad elavad?'], ['Mis tööd ta teevad?', 'Mis tööd ta teeb?'],
      ], 'half'), [
        'vanus: kui vana?',
        'päritolu: kust?',
        'mida? (tegevus)',
        'nimi: mis?',
        'sa oled.',
        'abielus.',
        'vanemad elavad (mitmus).',
        'ta teeb (ainsus).',
      ]), V6_CUT),
      hide(tag(B.truefalse('009_p_who', 'Kes see on?', 'Mõtle kolmele tutvustusele. Kas lause on õige või vale?', [
        ['Lucía elab Kalamajas.', true], ['Dmitri poeg Ivan elab Narvas.', false], ['Tom on bussijuht.', false], ['Dmitri on rahulik.', true],
        ['Lucía tütar on kümme aastat vana.', false], ['Tomi tütar elab oma emaga.', true],
      ], 'half'), { task: 'R06' }), 'v6 (2026-12-08): tekstiküsimus Harjutast maha (G26) — tutvustuste kontroll on lugemise ülesanne 009_d_read'),
      hide(tag(B.profiles('009_p_cards', 'Visiitkaardid.', 'Loe visiitkaarte: nimi, amet, töökoht. Kirjuta lünka sõna või number.', [
        ['Maret Rebane', ['eesti keele õpetaja', 'Keelekool Sõna', 'Pärnu mnt 10, Tallinn', 'tel 5345 6789'], ['Maret on eesti keele [õpetaja].', 'Ta töötab keelekoolis [Sõna].', 'Mareti telefon on [5345 6789].']],
        ['Jaan Mets', ['kokk', 'kohvik Pann', 'avatud iga päev 8–16', 'tel 5512 3344'], ['Jaan Mets on [kokk].', 'Tema kohviku nimi on [Pann].', 'Kohvik on avatud iga [päev].']],
        ['Kadri Mets', ['lastearst', 'lastehaigla, Tallinn', 'vastuvõtt teisipäeval ja neljapäeval', 'tel 5566 1122'], ['Kadri on [lastearst].', 'Ta töötab [lastehaiglas|haiglas].', 'Vastuvõtt on teisipäeval ja [neljapäeval].']],
        ['Ene', ['administraator', 'Keelekool Sõna', 'avatud E–R kell 9–18', 'tel 5600 4321'], ['Ene on keelekooli [administraator].', 'Keelekool on avatud esmaspäevast [reedeni].', 'Ene telefon on [5600 4321].']],
      ], '2', 'g_vocab'), { task: 'R08' }), V5_CUT),
      hide(tag(B.reading('009_p_blog', 'Sofia kirjutab Mallest.', 'Loe Sofia blogi. Vali lõikudele pealkiri ja vasta lühidalt.', 'Minu korteri omanik',
        '1. Minu korteri omanik on Malle. Ta on 66 aastat vana. Malle elab Mustamäel juba 40 aastat. Tema korter on väike, aga väga hubane. Köögis on palju lilli.\n\n2. Malle on pensionär, aga ta töötab kaks päeva nädalas raamatukogus. Seal aitab ta lapsi ja vanu inimesi. Ta ütleb, et töö hoiab teda noorena.\n\n3. Mallel on tütar ja kaks lapselast, kaksikud Kaur ja Karin. Nad käivad koolis ja tulevad pühapäeviti külla. Siis küpsetavad nad koos kooki.\n\n4. Hommikul jalutab Malle pargis. Õhtul ta loeb raamatuid või vaatab telekat. Malle räägib minuga ainult eesti keelt. See on minu jaoks väga hea!',
        [['Milline pealkiri sobib 1. lõigule: „Malle kodu” või „Malle töö”?', 'Malle kodu'], ['Milline pealkiri sobib 2. lõigule: „Malle töö” või „Malle päev”?', 'Malle töö'], ['Milline pealkiri sobib 3. lõigule: „Malle pere” või „Malle kodu”?', 'Malle pere'], ['Milline pealkiri sobib 4. lõigule: „Malle päev” või „Malle pere”?', 'Malle päev'], ['Kus Malle kaks päeva nädalas töötab?', 'raamatukogus'], ['Mida Malle teeb koos lapselastega?', 'küpsetab kooki|küpsetavad kooki|nad küpsetavad kooki'], ['Miks on Malle Sofiale hea abi?', 'ta räägib ainult eesti keelt|räägib eesti keelt']]), { task: 'R09' }), V5_CUT),
      hide(B.dictation('009_p_dict', 'Etteütlus: küsimused.', 'Kuula ja kirjuta küsimused.', ['Kui vana sinu vend on?', 'Kus sinu vanemad praegu elavad?', 'Mis tööd sinu õde teeb?', 'Milline on sinu parim sõber?', 'Kas sinu naaber on pensionär?', 'Mis on sinu vanaema hobi?'], 6), V5_DRILL),
    ],
    transfer: [
      teach(tag(v6(B.speaking('009_t_present', 'Minu inimene.', 'Näita fotot ja tutvusta üht oma inimest. Kuulajad küsivad kaks küsimust.', [
        'Kes ta on ja kes ta sulle on?',
        'Kust ta pärit on, kus ta elab ja mida ta teeb?',
        'Milline ta on? Mis on tema hobi?',
      ], [35, 60]), {
        taskType: 'presentation',
        support: ['See on minu … Ta on pärit …', 'Ta elab … ja töötab / õpib …', 'Ta on … Tal on …'],
        stretch: 'Ütle ka, miks see inimene on sulle tähtis.',
      }), { task: 'S15', main: true, level: 4, fluency: true }),
      'Põhiülesanne, 10 min. Mooduli viimane tund: õhtu „Minu inimesed” — igaüks näitab telefonis fotot ja tutvustab üht inimest oma elust (pereliige, sõber, naaber) ilma märkmete ja valmis fraasideta. Üks-ühele: õpetaja on kuulaja ja küsib kaks küsimust („Kui vana ta on?”, „Mis on tema hobi?”). Paranda pärast, mitte rääkimise ajal: pane kirja kaks viga (osastav pärast arvu, ta on / tal on, kelle-vorm, ta elab). Abikaart on ainult nõrgemale õppijale ja ainult siis, kui ta jääb vait (märgi kasutamine). Lisaväljakutse: miks ta on tähtis.'),
      homeTask(teach(toAddressee(tag(B.examWriting('009_t_letter', 'Kodus: minu inimene.', 'Kirjuta õpetajale oma inimesest (30–45 sõna). Harjuta → moodul 2.', 'teade', {
        situation: 'Sinu õpetaja tahab teada, kes on sinu elus tähtsad inimesed. Saada tekst KeeleSepa sõnumiga või e-postiga.',
        points: ['kes ta on ja kes ta sulle on', 'kust ta pärit on, kus ta elab ja mida ta teeb', 'milline ta on (välimus ja iseloom)', 'miks ta on sulle tähtis'],
        words: [30, 45],
      }), { task: 'W04' }), 'õppija oma õpetaja (KeeleSepa sõnum või e-post)'),
      'Kodutöö: õppija kirjutab esitluse inimesest neli punkti ja saadab õpetajale; õpetaja vastab ühe küsimusega ja märgib ühe hea lause. Harjuta → moodul 2: mina → tema, mul on → tal on olukordades (10 min). Enne kontrolli 2 kordab õppija Harjutas mooduli kõiki vorme.')),
      half(exitCheck(teach(tag(B.speaking('009_t_exit', 'Väljumine: kes ta on?', 'Tutvusta 30 sekundiga üht inimest: kes, kust, mida teeb.', [
        'Ta on … Ta on pärit … Ta elab … Tal on …',
      ], [20, 40], '', 'g_use'), { task: 'S02', level: 3, fluency: true }), 'Väljumine, 3 min: õpilane tutvustab üksi teist inimest (mitte sama, kellest ta esitles), 30 sekundit. Kontrolli ainult üht: kas tema-vormid on õiged (ta elab, tal on, tema hobi).'))),
      half(teach(selfcheck('009_t_self', ['Saan kolmest tutvustusest aru: kes, kust, mida teeb.', 'Ütlen: ta elab, ta on, tal on, tema hobi on.', 'Tutvustan üht oma inimest ilma märkmeteta.'], 'Moodul 2: minu inimesed'), 'Üks-ühele: õpilane hindab kolme rida ja kirjutab ühe lause oma inimesest tõendiks.')),
      hide(B.text('009_t_sit', 'Olukord: õhtu „Minu inimesed”', 'Reedel on keelekoolis õhtu „Minu inimesed”. Igaüks näitab fotot ja tutvustab üht inimest oma elust: pereliiget, sõpra või naabrit. Täna räägid ja kirjutad ilma märkmete ja valmis fraasideta.'), V6_CUT),
      hide(tag(B.reading('009_t_order', 'Sofia mustand.', 'Sofia kirjutas foto kohta neli lõiku. Leia õige järjekord ja vasta.', 'Minu perefoto',
        'A. Taga seisab onu Viktor. Tal on hallid juuksed ja prillid. Ta on rahulik ja lahke. Viktor on minu ema vend.\n\nB. See foto on tehtud pühapäeval Jaani juures. Fotol on minu vend ja tema pere. Ilm oli ilus ja me sõime aias pannkooke. Pannkoogid tegi Jaan, sest ta on kokk.\n\nC. Kus olen mina? Mind ei ole fotol, sest mina tegin pilti! Järgmisel korral teeb pilti Oskar. Ta tahab ka fotograafiks saada!\n\nD. Keskel istub minu vend Jaan. Ta on pikk ja lõbus. Tema kõrval on tema naine Kadri. Kadril on lühikesed heledad juuksed. Vasakul on Oskar jalgpalliga ja paremal Mia koos koera Mukiga.',
        [['Milline lõik on esimene?', 'B'], ['Milline lõik tuleb pärast lõiku B?', 'D'], ['Milline lõik on viimane?', 'C'], ['Kes istub foto keskel?', 'Jaan|vend Jaan'], ['Kes on Viktor Sofiale?', 'onu|ema vend'], ['Miks Sofiat ei ole fotol?', 'ta tegi pilti|sest ta tegi pilti']]), { task: 'R10', level: 3 }), V5_CUT),
      hide(B.planning('009_t_plan', 'Minu perefoto.', 'Kirjuta märksõnad oma foto jaoks.', ['Kes on fotol? Kus ja millal see on tehtud?', 'Nimi, vanus, amet: mida sa iga inimese kohta ütled?', 'Kes on vasakul, keskel ja paremal?', 'Milline on iga inimene?', 'Mida inimesed fotol teevad?', 'Kellega sina oled sarnane?'], 2), V5_CUT),
      hide(teach(tag(B.ideaCard('009_t_choose', 'Milline foto?', 'A ja B valivad koos foto õhtuks. Järjestage fotod ja valige üks.', 'Sofial on telefonis neli perefotot. Õhtul „Minu pere” saab näidata ainult ühte.', ['Jaani pere pühapäeval aias', 'vana foto Kõrvemaalt: Viktor ja Helgi lapsena', 'Mia sünnipäev lasteaias', 'Viktori talu ja saun'], 'Milline foto on kõige parem ja miks? Milline on teisel kohal?'), { task: 'S12' }),
        'Üks-ühele: õpetaja eelistab vana fotot Kõrvemaalt, õpilane põhjendab oma valikut. Lõpus järjestatakse koos kõik neli fotot ja öeldakse, miks esimene on parim.'), V5_CUT),
      hide(B.rubric('009_t_rubric', 'Mooduli projekt: hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Salvestus fotost: kes on fotol, kus nad on, milline on iga inimene (1–2 minutit).', 'Fotode valikus ütleb õpilane, miks üks foto on parem kui teine.', 'Kirjas on vastused Kati küsimustele ja kõik neli punkti (60–80 sõna).', 'Vormid on õiged: kaks last, Jaani naine, tal on pikad juuksed, pikem kui.']), V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 010 control 2: one sheet, four skills
  'a2-010': {
    title: 'Kontroll 2: pere ja inimesed',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen ja kuulan lühikesi tekste perest ja inimestest, kirjutan sõbrale sõnumi ja kirjeldan oma pereliiget; ma tean oma punkte ja lävendeid.',
    teacherPage: P010,
    discover: [
      teach(B.text('010_d_situation', 'Kontroll 2: kuidas punkte loetakse', 'Kontrollis on neli osa. Igas osas on 10 punkti, kokku 40. Sa töötad 45 minutit ilma abita. Ükski osa ei tohi olla 0 punkti. Hea tulemus: 60 % (Harno), 70 % (eksamiks valmis), 80 % (sertifikaat). Lõpus võrdled tulemust kontrolliga 1.'),
      `${planNote(P010)}\n\nPunktid ja lävendid (ütle õpilasele lihtsalt, tabel on allpool): Harno A2 eksamil on igas osas 20 punkti — korruta kontrolli punktid kahega. ${THRESHOLDS}\n\nVarasemast (moodul 1, ≈ 20 % suletud küsimustest, 4/20): lugemine 1 küsimused 3 ja 5 (sina / teie, kust? — päritolu), kuulamine 1 esimene lünk (arv: vanus), kuulamine 2 kolmas väide (olevik: õpib teisipäeval ja neljapäeval).`),
      tag(B.choice('010_p_polite', 'Lugemine 1. Mida sa ütled?', 'Loe olukorda. Mida sa ütled? Vali üks lause. (5 punkti)', [
        ['Sõber näitab perefotot. Mida sa küsid?', 'Kes see on?', 'Mis kell on?', 'Kus on pood?'],
        ['Sa ei tea, kelle kott see on. Mida sa küsid?', 'Kelle kott see on?', 'Kus kott on?', 'Kui palju see kott maksab?'],
        ['Sa räägid keelekooli direktoriga. Mida sa küsid?', 'Kas te räägite inglise keelt?', 'Kas sa räägid inglise keelt?', 'Kas ta räägib inglise keelt?'],
        ['Kolleeg küsib, kas sul on lapsi. Sul ei ole. Mida sa vastad?', 'Ei, mul ei ole lapsi.', 'Jah, mul on kaks last.', 'Jah, ma olen abielus.'],
        ['Uus kursusekaaslane küsib: „Kust sa pärit oled?” Mida sa vastad?', 'Ma olen pärit Narvast.', 'Ma elan praegu Tallinnas.', 'Ma lähen homme Narva.'],
      ], 'full', 'g_read'), { task: 'R01' }),
      tag(B.reading('010_d_read', 'Lugemine 2. Perefoto.', 'Loe Tarase teksti. Vasta igale küsimusele 1–3 sõnaga. (5 punkti)', 'Minu perekond fotol',
        'See foto on vanaema sünnipäevalt Lvivis. Vanaema on nüüd kaheksakümmend. Ta istub keskel. Ta on väga rõõmus. Tema kõrval on minu vanemad. Ema on lühike ja lõbus, isa on pikk ja rahulik. Taga on minu tädi Marta ja tema mees Petro. Marta on ema õde. Ta on emaga väga sarnane: tal on tumedad juuksed ja pruunid silmad. Ees on Marta poeg Bohdan. Ta on kümme aastat vana ja väga aktiivne.\n\nKus olen mina? Mina olen paremal. Mul on lühikesed juuksed ja prillid. Minu vend Oleg ei ole pildil, sest ta elab ja töötab praegu Poolas. Meie pere on suur. Me saame kõik kokku ainult kord aastas, vanaema sünnipäeval. Siis on laual palju toitu ja kooki. Lapsed mängivad aias, vanemad räägivad ja naeravad. Mulle meeldib see päev väga.',
        [['Kes istub foto keskel?', 'vanaema|Tarase vanaema'], ['Milline on Tarase isa?', 'pikk ja rahulik|pikk|rahulik'], ['Kellega on tädi Marta sarnane?', 'emaga|Tarase emaga|oma õega'], ['Kes on Bohdani ema?', 'Marta|tädi Marta'], ['Miks Oleg ei ole pildil?', 'ta elab Poolas|ta töötab Poolas|ta on Poolas|elab Poolas|töötab Poolas']]), { task: 'R15' }),
      twice(tag(B.listening('010_d_listen', 'Kuulamine 1. Olga pere.', 'Olga räägib oma perest. Kuulad kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Tere! Mina olen Olga. Minu perekond on väike: mina, mu mees Sergei ja poeg Daniil.',
        'Daniil on kaheksa aastat vana ja käib teises klassis.',
        'Ta on isaga väga sarnane: tal on heledad juuksed ja sinised silmad.',
        'Minu õde elab Narvas. Tal on kaks tütart.',
        'Laupäeval sõidame kõik Narva, minu ema juurde. Ema saab seitsekümmend.',
      ], ['Daniil on [kaheksa|8] aastat vana.', 'Daniil on sarnane [isaga|Sergeiga].', 'Daniilil on [sinised] silmad.', 'Olga õel on kaks [tütart].', 'Laupäeval sõidavad nad [Narva].'], 'g_listen'), { task: 'L03' }), true),
      twice(tag(B.examListen('010_d_call', 'Kuulamine 2. Telefonikõne.', 'Oksana helistab kuulutuse peale. Kuulad kaks korda. Õige või vale? (5 punkti)', 'truefalse', [
        'Kertu: Tere! Kertu kuuleb.',
        'Oksana: Tere! Mina olen Oksana. Ma helistan kuulutuse pärast. Te otsite lapsehoidjat?',
        'Kertu: Jah. Meil on kaks last: poeg on kuus ja tütar on kolm.',
        'Oksana: Mul on ka tütar. Ta on seitse aastat vana.',
        'Kertu: Kas te räägite eesti keelt?',
        'Oksana: Jah, natuke. Ma õpin keelekoolis teisipäeval ja neljapäeval.',
        'Kertu: Väga hea. Minu poeg on väga aktiivne, tütar on rahulikum.',
        'Oksana: Pole probleemi. Ma olen rahulik ja mulle meeldivad lapsed.',
        'Kertu: Kas te saate tulla laupäeval kell kümme?',
        'Oksana: Jah, sobib. Aitäh ja nägemiseni!',
      ], [
        ['Kertul on kaks last.', true],
        ['Oksana tütar on kolm aastat vana.', false],
        ['Oksana õpib eesti keelt teisipäeval ja neljapäeval.', true],
        ['Kertu tütar on aktiivsem kui poeg.', false],
        ['Oksana tuleb Kertu juurde laupäeval kell kümme.', true],
      ], 'g_listen'), { task: 'L05' }), true),
      teach(tag(B.examWriting('010_d_msg', 'Kirjutamine. Sõnum sõbrale.', 'Kirjuta sõbrale 25–40 sõna. Kirjuta kõigist neljast punktist. (10 punkti)', 'teade', {
        situation: 'Sinu sõber tuleb laupäeval sinu perega tutvuma. Ta ei tunne sinu peret.',
        points: ['kes on sinu peres', 'milline on üks pereliige (välimus ja iseloom)', 'kelle juures te kohtute ja mis kell', 'üks küsimus sõbrale'],
        words: [25, 40],
      }), { task: 'W02' }), 'Üks-ühele: õpilane kirjutab üksi, ilma abita; õpetaja hindab allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('010_p_say', 'Rääkimine. Minu pere.', 'Räägi oma perest, kirjelda üht pereliiget ja küsi õpetajalt kaks küsimust. (10 punkti)', [
        'Kes on sinu peres? Kus nad elavad ja mida nad teevad?',
        'Kirjelda üht pereliiget: milline ta on?',
        'Küsi õpetajalt kaks küsimust tema pere kohta.',
      ], [35, 60]), { task: 'S01' }),
      'Üks-ühele: õpetaja on eksamineerija; see on tunni 6 külma ülesande („Proovi kohe: minu pere”, 006_d_cold) paralleel — sama teema, nüüd ka kirjeldus ja küsimused; võrdle oma märkmetega (sisu, mul on / ei ole + arv, seotud laused). Ära aita. Küsi vajadusel üks lisaküsimus („Kas sul on vend või õde?”). Hinda allpool oleva juhendi järgi.'),
      teach(B.table('010_d_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja annab igale reale 0, 1 või 2 punkti. Igas osas 10 punkti.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = kõik neli punkti; 1 = kaks-kolm punkti; 0 = üks punkt või vähem. | ',
        'Kirjutamine, pikkus ja sõnum: 2 = 25–40 sõna ja kõik on arusaadav; 1 = alla 25 sõna või osa on segane; 0 = sõnumist ei saa aru. | ',
        'Kirjutamine, pere ja kirjeldus: 2 = vormid on peaaegu alati õiged (kaks venda, tal on pikad juuksed); 1 = mitu viga, aga sõnum on selge; 0 = vead segavad mõistmist. | ',
        'Kirjutamine, kelle-vorm ja küsimus: 2 = omastav ja küsimus on õiged (minu ema juures); 1 = arusaadav, aga vigane; 0 = puudub. | ',
        'Kirjutamine, algus ja lõpp: 2 = tervitus ja lõpp sobivad; 1 = üks puudub; 0 = mõlemad puuduvad. | ',
        'Rääkimine, sisu: 2 = vähemalt neli pereliiget ja igaühe kohta üks detail; 1 = kaks-kolm inimest; 0 = üks inimene või vähem. | ',
        'Rääkimine, kirjeldus: 2 = välimus ja iseloom (ta on …, tal on …); 1 = ainult üks neist; 0 = kirjeldust ei ole. | ',
        'Rääkimine, küsimused: 2 = kaks arusaadavat küsimust; 1 = üks; 0 = ei ühtegi. | ',
        'Rääkimine, vormid: 2 = mul on / ei ole, osastav pärast arvu ja kelle-vorm on peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vead segavad mõistmist. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10); kanna need tabelisse „Minu tulemus”.'),
      hide(B.rubric('010_t_rubric', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab iga rida 0–2 punkti. Kumbki osa: 5 rida, 10 punkti.', [
        'Kirjutamine, sisu: 2 = kõik neli punkti; 1 = kaks-kolm punkti; 0 = üks punkt või vähem.',
        'Kirjutamine, pikkus ja sõnum: 2 = 25–40 sõna ja kõik on arusaadav; 1 = alla 25 sõna või osa on segane; 0 = sõnumist ei saa aru.',
        'Kirjutamine, pere ja kirjeldus: 2 = vormid on peaaegu alati õiged (kaks venda, tal on pikad juuksed); 1 = mitu viga, aga sõnum on selge; 0 = vead segavad mõistmist.',
        'Kirjutamine, kelle-vorm ja küsimus: 2 = omastav ja küsimus on õiged (minu ema juures); 1 = arusaadav, aga vigane; 0 = puudub.',
        'Kirjutamine, algus ja lõpp: 2 = tervitus ja lõpp sobivad; 1 = üks puudub; 0 = mõlemad puuduvad.',
        'Rääkimine, sisu: 2 = vähemalt neli pereliiget ja igaühe kohta üks detail; 1 = kaks-kolm inimest; 0 = üks inimene või vähem.',
        'Rääkimine, kirjeldus: 2 = välimus ja iseloom (ta on …, tal on …); 1 = ainult üks neist; 0 = kirjeldust ei ole.',
        'Rääkimine, küsimused: 2 = kaks arusaadavat küsimust; 1 = üks; 0 = ei ühtegi.',
        'Rääkimine, vormid: 2 = mul on / ei ole, osastav pärast arvu ja kelle-vorm on peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vead segavad mõistmist.',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada.',
      ]), 'v5 (2026-11-25): hindamisread on nüüd tabelis 010_d_score (rubric jääb lehe lõppu üksi, tabel seisab tulemuse ees)'),
      teach(B.table('010_d_result', 'Minu tulemus.', 'Kirjuta punktid ja korruta kahega (Harno skaala). Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 1 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Veerus „Kontroll 1” on tunni 5 sama oskuse protsent. Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → tunni 6 või 9 tekst uuesti ja kolm oma küsimust, kuulamine → tunni 7 või 8 salvestis uuesti ilma tekstita, kirjutamine → sama sõnum parandatult, rääkimine → uus salvestus „Minu pere”.'),
      hide(B.notice('010_d_notice', 'Mooduli kokkuvõte', ['Pere: Mul on **kaks venda**. Mul **ei ole õde**.', 'Kelle?: **Markuse** auto, **venna** kott, **õe** mantel, **nende** maja', 'Välimus: Ta **on** pikk. **Tal on** pikad heledad juuksed.', 'Võrdlus: Isa on **pikem kui** ema.', 'Küsimused: **Kes? Milline? Kui vana? Kus ta elab? Mida ta teeb?**']), V5_CUT),
      hide(tag(B.vocab('010_d_vocab', 'Uued sõnad', ['foto — фотография', 'perekond — семья', 'sugulane — родственник', 'onu — дядя', 'tädi — тётя', 'nõbu — двоюродный брат / сестра', 'lõbus — весёлый', 'tõsine — серьёзный', 'sarnane — похожий']), { topic: ['nõbu'] }), V5_CUT),
      hide(B.truefalse('010_d_tf', 'Õige või vale?', 'Loe Tarase teksti uuesti.', [['Tarase ema on pikk.', false], ['Petro on Tarase ema vend.', false], ['Tädi Marta on Tarase ema õde.', true], ['Bohdan on aktiivne.', true], ['Oleg on fotol.', false], ['Tarase vanaema istub foto keskel.', true]]), V5_DRILL),
      hide(B.match('010_d_match', 'Sugulased.', 'Ühenda selgitus ja sõna.', [['ema vend', 'onu'], ['isa õde', 'tädi'], ['tädi või onu laps', 'nõbu'], ['ema ja isa', 'vanemad'], ['ema ema', 'vanaema'], ['kõik pereliikmed koos', 'perekond']]), V5_DRILL),
      hide(B.wordforms('010_d_forms', 'Kes? → kelle?', 'Kirjuta iga sõna kelle-vormi.', [['vend', 'kelle?', 'venna'], ['õde', 'kelle?', 'õe'], ['tütar', 'kelle?', 'tütre'], ['poeg', 'kelle?', 'poja'], ['Taras', 'kelle?', 'Tarase'], ['naaber', 'kelle?', 'naabri']]), V5_DRILL),
      hide(B.transformation('010_d_trans', 'Ütle teisiti.', 'Kirjuta uus lause algusega.', [
        ['Isa on pikk. Ema on lühike.', 'Isa on …', 'Isa on pikem kui ema.|Isa on emast pikem.'], ['Bohdan on 10. Taras on 29.', 'Bohdan on …', 'Bohdan on noorem kui Taras.|Bohdan on Tarasest noorem.'],
        ['Ema naerab palju. Isa naerab vähe.', 'Ema on …', 'Ema on lõbusam kui isa.|Ema on isast lõbusam.'], ['Markusel on raamat.', 'See on …', 'See on Markuse raamat.'],
        ['Onul on auto.', 'See on …', 'See on onu auto.'], ['Neil on maja.', 'See on …', 'See on nende maja.'],
      ]), V5_DRILL),
      hide(B.errorfix('010_d_fix', 'Paranda viga.', 'Leia igast lausest viga ja kirjuta lause uuesti.', [
        ['Mul on kolm vend.', 'Mul on kolm venda.'], ['See on minu õde mantel.', 'See on minu õe mantel.'], ['Tal on pikk heledad juuksed.', 'Tal on pikad heledad juuksed.'],
        ['Isa on pikk kui ema.', 'Isa on pikem kui ema.'], ['Kui vana ta oled?', 'Kui vana ta on?'], ['Minu onu ja tädi elab Pärnus.', 'Minu onu ja tädi elavad Pärnus.'],
      ]), V5_DRILL),
      hide(B.gaps('010_d_gaps', 'Täida lüngad.', 'Vali sõnapangast sobiv sõna.', [
        'Minu ema vend on minu [onu].', 'Minu isa õde on minu [tädi].', 'Minu tädi poeg on minu [nõbu].', 'Õde on emaga väga [sarnane].', 'Ta naerab palju, ta on [lõbus].', 'Mul on palju [sugulasi].',
      ], ['onu', 'tädi', 'nõbu', 'sarnane', 'lõbus', 'sugulasi', 'tõsine', 'perekond']), V5_DRILL),
      hide(B.wordorder('010_d_order', 'Pane lause kokku.', 'Pane perefoto laused kokku. Alusta suure tähega.', ['Keskel istub vanaema.', 'Tädi on emaga väga sarnane.', 'Bohdan on kümme aastat vana.', 'Meie pere on suur.', 'Petro on tädi Marta mees.', 'Tarasel on lühikesed juuksed ja prillid.']), V5_DRILL),
      hide(B.translation('010_d_tr', 'Tõlgi eesti keelde.', 'Tõlgi laused eesti keelde. Mõtle pere sõnadele.', ['Это мой двоюродный брат.', 'Мой дядя живёт в Тарту.', 'Сестра похожа на маму.', 'Чья это фотография?', 'У меня большая семья.', 'Мой брат выше, чем я.']), V5_CUT),
      hide(B.speaking('010_d_say', 'Proovieksam: foto.', 'Kirjelda perefotot. Räägi umbes minut.', ['Kes on fotol?', 'Kus nad on?', 'Milline on iga inimene?', 'Kes on kellega sarnane?'], [60, 90]), V5_CUT),
      hide(B.writing('010_d_write', 'Kordame kirjutamist.', 'Kirjuta 6–8 lauset oma sugulasest: kes ta on ja milline ta on.', [6, 8], ['on', 'tal on', 'elab'], 2), V5_CUT),
    ],
    practice: [
      hide(B.tip('010_p_how', 'Kontroll: lugemine, kuulamine, keel (eksami vormis)', 'See leht on nagu Harno A2 eksami lugemine ja kuulamine. Tee kõik ilma abita. Kuulamisteksti loeb õpetaja kaks korda. Eesmärk on vähemalt 70%.', 'full'), V5_CUT),
      hide(B.reading('010_p_ad', 'Lugemine 2. Kuulutus.', 'Lugege lapsehoidja kuulutust ja vastake lühidalt.', 'Otsime lapsehoidjat!',
        'Meie pere elab Tartus, Karlova linnaosas. Meil on kaks last: poeg Rasmus ja tütar Grete. Rasmus on kuueaastane ja käib lasteaias. Grete on kolm, ta on kodus. Rasmus on aktiivne ja armastab jalgpalli. Grete on rahulik, talle meeldivad raamatud. Meie kodu on suur ja hele, aias on mänguväljak. Otsime lahket ja rõõmsat inimest, kes räägib eesti keelt. Töö on esmaspäevast reedeni kell 8–13. Hommikul tuleb viia Rasmus lasteaeda. Siis tuleb mängida Gretega ja teha lõunasööki. Palk on 9 eurot tunnis. Kui oled huvitatud, helista emale Kertule: 5566 7788.',
        [['Kus pere elab?', 'Tartus|Karlovas|Tartus, Karlova linnaosas'], ['Kui vana on Grete?', '3|kolm|kolm aastat'], ['Mis Rasmusele meeldib?', 'jalgpall|jalgpalli'], ['Milline peab lapsehoidja olema?', 'lahke ja rõõmus|lahke|rõõmus'], ['Mis kell on töö?', 'kell 8–13|8–13|kaheksast üheni'], ['Kellele tuleb helistada?', 'emale Kertule|Kertule|emale']]), V5_CUT),
      hide(B.truefalse('010_p_tf', 'Lugemine 3. Õige või vale?', 'Loe kuulutust uuesti.', [['Peres on kaks last.', true], ['Grete käib lasteaias.', false], ['Grete on rahulik.', true], ['Töö on ka laupäeval.', false], ['Lapsehoidja teeb lõunasööki.', true]]), V5_DRILL),
      hide(B.cloze('010_p_cloze', 'Lugemine 4. Kiri.', 'Lugege kirja Katile. Valige igasse lünka õige vorm.', 'Tere, Kati!', [
        'Mul on nüüd uus töö: ma olen {*lapsehoidja|lapsehoidjat|lapsehoidjad} ühes peres. Peres on kaks {*last|laps|lapsed}.',
        'Poeg on väga {*aktiivne|aktiivsed|aktiivset}. Tütar on {*rahulikum|rahulik|rahulikud} kui poeg.',
        '{*Rasmuse|Rasmus|Rasmusel} ema Kertu on väga lahke. Tal on pikad {*heledad|hele|heledam} juuksed.',
        'Tema mees on {*pikem|pikk|pikad} kui minu mees. Kas sa tuled laupäeval meile? {*Minu|Mina|Mul} tütar tahab sind näha.',
      ]), V5_DRILL),
      hide(B.listening('010_p_listen', 'Kuulamine 1. Perefoto.', 'Kuulake perefoto kirjeldust kaks korda. Kirjutage lünka 1–2 sõna.', [
        'See on minu pere foto. Vasakul on minu isa.', 'Ta on pikk ja tal on hallid juuksed.', 'Isa kõrval on minu ema. Ta on lühike ja väga lõbus.',
        'Paremal on minu õde Maarja.', 'Maarjal on pikad punased juuksed.', 'Ees istub minu vend Karl. Ta on üheksa aastat vana.',
      ], ['Vasakul on [isa].', 'Isal on [hallid] juuksed.', 'Ema on lühike ja väga [lõbus].', 'Paremal on õde [Maarja].', 'Maarjal on pikad [punased] juuksed.', 'Karl on [üheksa|9] aastat vana.']), V5_CUT),
      hide(B.listening('010_p_listen2', 'Kuulamine 2. Telefonikõne.', 'Õpetaja loeb vestluse kaks korda. Kirjuta lünka 1–2 sõna.', [
        '— Tere! Siin Kertu Mets.', '— Tere! Mina olen Oksana. Ma helistan kuulutuse pärast.', '— Väga tore! Kas teil on lapsi?', '— Jah, mul on tütar. Ta on kuus aastat vana.',
        '— Kas te räägite eesti keelt?', '— Jah, natuke. Ma õpin kursusel.', '— Kas te saate tulla neljapäeval kell kümme?', '— Jah, sobib. Aitäh!',
      ], ['Helistaja nimi on [Oksana].', 'Oksanal on [tütar].', 'Tütar on [kuus|6] aastat vana.', 'Oksana õpib eesti keelt [kursusel].', 'Kohtumine on [neljapäeval] kell kümme.']), V5_CUT),
      hide(B.gaps('010_p_mix', 'Keel. Viis punkti.', 'Pane sulgudes olev sõna lausesse õiges vormis.', [
        'See on [Markuse] auto. (Markus)', 'Mul on kaks [venda]. (vend)', 'Tal on [sinised] silmad. (sinine)', 'Õde on [noorem] kui mina. (noor)', 'Kas see on [teie] laps? (teie)',
      ]), V5_DRILL),
      hide(B.gaps('010_p_mix2', 'Keel. Veel viis punkti.', 'Veel viis lauset: kirjuta sulgudes sõna õiges vormis.', [
        'Need on [nende] asjad. (nemad)', 'Meil ei ole [last]. (laps)', '[Õe] mantel on pikk. (õde)', 'Isa on [pikem] kui ema. (pikk)', 'Mu vanemad [elavad] maal. (elama)',
      ]), V5_DRILL),
      hide(B.errorfix('010_p_fix', 'Keel. Paranda viga.', 'Igas lauses on üks viga. Kirjuta lause parandatult.', [
        ['Tal on pikk juuksed.', 'Tal on pikad juuksed.'], ['See on Viktor auto.', 'See on Viktori auto.'], ['Mul on kaks tütar.', 'Mul on kaks tütart.'], ['Ta on lühike kui mina.', 'Ta on lühem kui mina.'], ['Need on nemad lapsed.', 'Need on nende lapsed.'],
      ]), V5_DRILL),
      hide(B.wordorder('010_p_order', 'Keel. Pane lause kokku.', 'Pane sõnad õigesse järjekorda. Kontrolli tegusõna kohta.', ['Rasmus käib hommikul lasteaias.', 'Grete on väga rahulik laps.', 'Kelle telefon see on?', 'Mu õde on minust noorem.', 'Meil ei ole lapsehoidjat.']), V5_DRILL),
      hide(B.translation('010_p_tr', 'Keel. Tõlgi eesti keelde.', 'Kirjuta vene lause eesti keeles. Kasuta õiget vormi.', ['У меня два брата.', 'Это машина моего отца.', 'У неё тёмные волосы.', 'Он моложе, чем я.', 'Чья это сумка?']), V5_CUT),
      hide(B.writing('010_p_write', 'Kirjutamine. Sõnum Kertule.', 'Kirjuta Kertule 4–6 lauset: kes sa oled ja miks sobid lapsehoidjaks.', [4, 6], ['olen', 'mul on', 'lapsed'], 2), V5_CUT),
    ],
    transfer: [
      hide(B.text('010_t_situation', 'Kontroll: kirjutamine ja rääkimine', 'Sa oled pargis sõbraga. Te räägite oma peredest ja kirjeldate inimesi. Siis kirjutad perefoto juurde teksti ja sõnumi. Õpetaja hindab, eesmärk on vähemalt 70%.'), V5_CUT),
      hide(B.listening('010_t_listen', 'Kuulamine. Anna kirjeldab.', 'Kuula Anna juttu kaks korda. Kirjuta lünka sõna või arv.', [
        'Anna: Kas sa tead minu nõbu Kristot?', 'Ta on kolmkümmend kaks aastat vana.', 'Ta on väga pikk ja tal on lühikesed mustad juuksed.',
        'Tal on habe ja prillid.', 'Ta on natuke tõsine, aga väga lahke.', 'Ta töötab Tartus arstina.',
      ], ['Kristo on Anna [nõbu].', 'Kristo on [32|kolmkümmend kaks] aastat vana.', 'Tal on lühikesed [mustad] juuksed.', 'Kristo on natuke [tõsine].', 'Ta töötab [arstina].']), V5_CUT),
      hide(B.reading('010_t_reply', 'Lugemine. Sõbra vastus.', 'Loe Oksana sõnumit ja vasta küsimustele.', 'Tere!',
        'Tere! Aitäh kutse eest! Ma tulen hea meelega laupäeval teie juurde. Kas ma võin võtta kaasa ka Mia? Ta tahab väga sinu lastega mängida. Mia on kuus aastat vana, ta on aktiivne ja lõbus. Ta räägib juba natuke eesti keelt. Minu mees ei saa tulla, sest ta töötab laupäeval. Ma toon kaasa koogi, see on minu vanaema retsept. Mis kell me võime tulla? Kas kell kaks sobib? Kirjuta mulle palun oma aadress. Ma ei tea, kus su maja on. Kohtumiseni! Oksana',
        [['Kes tuleb Oksanaga kaasa?', 'Mia|tütar Mia'], ['Milline on Mia?', 'aktiivne ja lõbus|aktiivne|lõbus'], ['Miks Oksana mees ei tule?', 'ta töötab laupäeval|töötab'], ['Mida Oksana kaasa toob?', 'koogi|kooki|vanaema koogi'], ['Mida Oksana ei tea?', 'aadressi|kus maja on']]), V5_CUT),
      hide(B.table('010_t_tree', 'Kirjutamine 1. Sugupuu.', 'Täida tabel oma pere andmetega.', 'Pereliige, Nimi, Vanus, Milline ta on?', ['ema | | | ', 'isa | | | ', 'õde või vend | | | ', 'onu või tädi | | | ', 'vanaema või vanaisa | | | ']), V5_DRILL),
      hide(B.wordorder('010_t_order', 'Kontrolli lauseid.', 'Kirjuta perefoto laused õiges sõnajärjes.', ['Fotol on minu perekond.', 'Vasakul seisab minu vend.', 'Tal on lühikesed tumedad juuksed.', 'Minu tädi on väga lõbus.', 'Ma olen isaga sarnane.']), V5_DRILL),
      hide(B.errorfix('010_t_fix', 'Paranda viga.', 'Kontrolli lauseid ja paranda igas lauses viga.', [
        ['Minu õel on kaks laps.', 'Minu õel on kaks last.'], ['Minu tädi elavad Pärnus.', 'Minu tädi elab Pärnus.'],
        ['Mu nõbu on pikk kui mina.', 'Mu nõbu on pikem kui mina.'], ['Tal on sinine silmad.', 'Tal on sinised silmad.'], ['See on mina foto.', 'See on minu foto.'],
      ]), V5_DRILL),
      hide(B.planning('010_t_plan', 'Enne kirjutamist.', 'Kirjuta märksõnad perefoto teksti jaoks.', ['Kes on fotol?', 'Kus ja millal on foto tehtud?', 'Milline on iga inimene?'], 2), V5_CUT),
      hide(B.letter('010_t_letter', 'Kirjutamine 2. Perefoto.', 'Kirjuta perefoto juurde 60–80 sõna: kes on fotol ja millised nad on.', 'Minu perefoto', 'Kirjutas: …', [60, 80]), V5_CUT),
      hide(B.writing('010_t_write', 'Kirjutamine 3. Sõnum.', 'Kirjuta Oksanale 4–6 lauset: vasta tema küsimustele ja kirjuta aadress.', [4, 6], ['kell', 'Mia', 'aadress'], 2), V5_CUT),
      hide(B.speaking('010_t_say', 'Rääkimine 1. Kirjelda inimest.', 'Kirjelda üht oma pereliiget. Räägi umbes minut.', ['Kes ta on ja kui vana ta on?', 'Kus ta elab ja mida ta teeb?', 'Milline on tema välimus?', 'Milline on tema iseloom?'], [60, 90]), V5_CUT),
      hide(B.rolecards('010_t_roles', 'Rääkimine 2. Dialoog pargis.', 'Rääkige oma peredest. Küsige ja vastake.', 'Kirjelda oma sugulast: välimus, iseloom, mida ta teeb. Ära ütle, kes ta on. Lase sõbral arvata.', 'Kuula, küsi täpsustavaid küsimusi ja arva: kas see on vend, onu, tädi või nõbu?', ['Ta on üsna …', 'Tal on …', 'Ta elab …'], ['Kui vana ta on?', 'Kas ta on sinu …?', 'Kelle laps ta on?']), V5_CUT),
      hide(B.selfcheck('010_t_self', ['Ma kirjutan perefoto juurde 60–80 sõna.', 'Ma kirjeldan inimest vähemalt kuue lausega.', 'Ma vastan sõbra sõnumile.', 'Ma räägin oma perest dialoogis.'], 'Moodul 2 on läbitud'), V5_CUT),
    ],
  },
}, {
  'a2-006': 'LUGE R→S', 'a2-007': 'RÄÄK L→S', 'a2-008': 'KIRJ L→W', 'a2-009': 'PROJ R→W', 'a2-010': 'EKS',
});
