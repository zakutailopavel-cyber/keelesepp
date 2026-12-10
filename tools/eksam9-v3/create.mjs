#!/usr/bin/env node
// One-off (owner 2026-12-10): „9. klassi eksam · I Kirjutamine · variant 3” into Õppevara, and its teacher's notes
// (sample answers, what to check, the 0–5 + 0–5 scale, typical mistakes) where only staff can read them.
//
// 1) The learner's sheet — a standalone sheet like the 9th-grade oral mocks (`suuline-eksam-9kl-paaris*`):
//    subject Eesti keel, level B1, topic `__exam__kirjutamine` → Õppevara „Eksamiks harjutamine” → „Eksam: Kirjutamine”.
//    The e-exam writing tasks as in b1/eeksam2.js (the letter with its notes in the margin, the pie chart, the counter
//    „u 100 / u 160 sõna”, the E9W rubric 2 × (0–5 + 0–5)), each task with its Soovituslik aeg (25 / 40 min, read by
//    Ajaarvestus), the sheet 70 min. No exam lock (exampart `lock`): a locked part turns the „Ajakiri” style B off
//    (DocWorksheetPlayer: the e-exam copies EIS) and adds a second start button next to Ajaarvestus' — so the part's
//    header is a text block. „Sõnavara abiks” (3 forms + Russian) and the phrases are at the end.
//    Writes what worksheetDocsService.save({ status: 'published' }) writes for a new sheet: curriculumLessons/<auto id>,
//    worksheetVersions/<id>_studio_v1, activityLog worksheet_doc.created. Nobody is assigned.
// 2) The teacher's notes — NOT a sheet: every curriculumLessons document (draft or published) is readable by any
//    learner with a card (firestore.rules courseReader), and an assigned sheet is copied whole into the learner's
//    assignment. A constructor template (worksheetTemplates, „Fail” → „Uus mallist…”) is read by staff only
//    (rules: `allow read: if isStaff()`): a template record as worksheetSheetTemplatesService.create writes it.
//
// Safety: create-only (Firestore create()), nothing updated or deleted. A sheet or template with the same title stops
// the run, so a second run cannot make copies.
//
//   node tools/eksam9-v3/create.mjs --build-only    # no Firestore: build + validate, print both documents
//   GOOGLE_APPLICATION_CREDENTIALS=… FIREBASE_ADMIN=…/node_modules/firebase-admin node tools/eksam9-v3/create.mjs   # dry run
//   … node tools/eksam9-v3/create.mjs --write
//   … node tools/eksam9-v3/create.mjs --verify     # read-only
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CRM = path.resolve(HERE, '../../crm-v2');
const arg = (name) => process.argv.includes(name);
const MODE = arg('--write') ? 'write' : arg('--verify') ? 'verify' : arg('--build-only') ? 'build-only' : 'dry-run';
const USER = { uid: '2ai5mVQCmjSGjsy7t53JrqKgZdX2', displayName: 'Pavel Zakutailo' };
const TITLE = '9. klassi eksam · I Kirjutamine · variant 3';
const TEMPLATE_TITLE = 'ÕPETAJALE · 9. kl eksam · I Kirjutamine · variant 3 · näidisvastused ja hindamine';

const { createServer } = await import(path.join(CRM, 'node_modules/vite/dist/node/index.js'));
const vite = await createServer({ root: CRM, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (file) => vite.ssrLoadModule(path.join(CRM, file));
const { newDocument, SCHEMA } = await load('src/features/worksheet-studio/engine/schema.js');
const { BLOCKS, numberTasks } = await load('src/features/worksheet-studio/engine/registry.js');
const { validateWorksheetDoc } = await load('src/services/firebase/worksheetDocs.js');
const { B } = await load('src/features/worksheet-generator/admin/course/blocks.js');
const { rubric9 } = await load('src/features/worksheet-generator/admin/course/b1/eeksam.js');
const { templateRecord } = await load('src/features/worksheet-studio/sheetReuse.js');
const { sheetTasks, suggestedMinutes, hasWritingTask } = await load('src/features/worksheet-studio/engine/timeLog.js');
const { buildLibraryItems } = await load('src/features/library/libraryModel.js');
await vite.close();

const clean = (value) => JSON.parse(JSON.stringify(value));
const block = (id, type, data) => ({ id, type, width: BLOCKS[type].width || 'full', tone: BLOCKS[type].tone || 'white', data: { ...BLOCKS[type].create(), ...data } });
const withData = (b, data) => ({ ...b, data: { ...b.data, ...data } });
const text = (id, heading, body) => block(id, 'text', { heading, text: body });
const table = (id, title, instruction, headers, rows) => block(id, 'table', { title, instruction, headers, rows: rows.join('\n') });

// ---------------------------------------------------------------- the learner's sheet
export function studentDoc() {
  const doc = newDocument();
  doc.meta = {
    ...doc.meta,
    title: TITLE,
    subtitle: '9. klassi eesti keele eksami harjutus · 2 ülesannet · 20 punkti · 70 minutit',
    level: 'B1',
    subject: 'Eesti keel',
    module: '',
    canDo: 'Vastan sõbra kirjale kõigi märkuste järgi ja kirjutan diagrammi põhjal kokkuvõtte.',
    minutes: 70,
  };
  doc.blocks = [
    text('e9v3_intro', 'I Kirjutamine', 'Aega **70 minutit** · 2 ülesannet · kokku **20 punkti**. Sõnaraamatut kasutada ei tohi.\n\nKirjuta vastus kasti; sõnaloendur näitab, mitu sõna oled kirjutanud. Soovituslik aeg: kiri umbes 25 minutit, kokkuvõte umbes 40 minutit, lõpus 5 minutit kontrolliks. Teksti hindab õpetaja: kummagi ülesande eest sisu 0–5 ja keelekasutus 0–5 punkti.'),
    withData(B.examWriting('e9v3_w1', '1. ülesanne. Vastus sõbra kirjale (10 punkti).', 'Loe ülesannet ja kirjuta selle järgi oma vastus.', 'vastus', {
      situation: 'Sa käisid koos klassiga noortefestivalil „Tartu Noorte Päevad”. Sinu sõber Mart ei saanud haiguse tõttu tulla. Ta saatis sulle kirja. Vasta Mardi kirjale. Vasta kindlasti kõigile märkustele (◀).',
      words: [80, 120], opening: 'Tere, Mart!',
    }), {
      about: 'u 100 sõna',
      minutes: 25,
      letterSubject: 'Kuidas festivalil oli?',
      letter: [
        { text: 'Kellelt: Mart' },
        { text: 'Tere!' },
        { text: 'Olen juba terve olnud, aga kodus istumine oli väga igav. Räägi, kuidas festivalil oli!', note: 'Vastan, mis festivalil toimus.' },
        { text: 'Kuulsin, et seal esines ka mõni tuntud bänd. Kes sulle kõige rohkem meeldis?', note: 'Vastan, kes / mis mulle kõige rohkem meeldis ja miks.', side: 'left' },
        { text: 'Minu õde ütles, et noortefestivalid on raha raiskamine ja et piletid on liiga kallid. Minu meelest on tal õigus.', note: 'Pole sellega nõus!' },
        { text: 'Järgmisel kevadel tahab meie klass jälle kuhugi koos minna. Mul on idee: võiksime minna hoopis matkale rappa.', note: 'Vastan, mis ma sellest mõttest arvan.', side: 'left' },
        { text: 'Kas sa tahaksid nädalavahetusel minu juurde tulla?', note: 'Vastan ja põhjendan.' },
        { text: 'Kirjuta varsti!\nMart' },
      ],
      points: '',
    }),
    B.chart('e9v3_chart', 'Kuidas sa tavaliselt kooli tuled?', {
      kind: 'pie', unit: '%',
      rows: ['jalgsi (kõnnin) | 38', 'bussiga | 30', 'jalgratta või tõukerattaga | 18', 'vanemad toovad autoga | 14'],
      source: 'linna noortekeskuse küsitlus, 2026, 250 vastajat (väljamõeldud andmed)',
    }),
    withData(B.examWriting('e9v3_w2', '2. ülesanne. Kokkuvõte diagrammi põhjal (10 punkti).', 'Loe ülesannet ja kirjuta diagrammi põhjal kokkuvõte.', 'kokkuvote', {
      situation: 'Linna noortekeskus küsis 250 õpilaselt: „Kuidas sa tavaliselt kooli tuled?” Näed küsitluse tulemusi diagrammil. Kirjuta tekst, milles',
      points: [
        'võtad kokku, kuidas õpilased kooli tulevad;',
        'analüüsid, miks kõige rohkem õpilasi tuleb kooli jalgsi või bussiga;',
        'kirjutad, kuidas sina eelistad kooli tulla ja miks;',
        'arutled, kuidas linn saaks muuta jalgrattaga kooli sõitmise ohutumaks.',
      ],
      words: [130, 190],
    }), { about: 'u 160 sõna', minutes: 40, lines: 12 }),
    rubric9('e9v3_r1', 'Hindamine: 1. ülesanne (10 punkti).', 'vastus kõigile viiele märkusele, kirja vorm'),
    rubric9('e9v3_r2', 'Hindamine: 2. ülesanne (10 punkti).', 'kokkuvõte, analüüs, oma eelistus ja arutlus ohutuse üle'),
    text('e9v3_vocab', 'Sõnavara abiks', 'Nimisõnad ja omadussõnad: nimetav (**mis?**) · omastav (**mille?**) · osastav (**mida?**). Tegusõnad: **ma**-tegevusnimi · **da**-tegevusnimi · **tema** teeb.'),
    table('e9v3_vocab1', 'Ülesanne 1 · festival ja kiri', '', 'mis?, mille?, mida?, рус.', [
      'festival | festivali | festivali | фестиваль',
      'kontsert | kontserdi | kontserti | концерт',
      'esineja | esineja | esinejat | исполнитель',
      'pilet | pileti | piletit | билет',
      'publik | publiku | publikut | публика',
      'klassikaaslane | klassikaaslase | klassikaaslast | одноклассник',
      'mälestus | mälestuse | mälestust | воспоминание',
      'matk | matka | matka | поход',
      'raba | raba | raba | болото',
      'kallis | kalli | kallist | дорогой',
      'unustamatu | unustamatu | unustamatut | незабываемый',
      '**ma-** | **da-** | **tema** | **рус.**',
      'esinema | esineda | esineb | выступать',
      'meeldima | meeldida | meeldib | нравиться',
      'soovitama | soovitada | soovitab | советовать',
      'kutsuma | kutsuda | kutsub | приглашать',
      'nõustuma | nõustuda | nõustub | соглашаться',
    ]),
    table('e9v3_vocab2', 'Ülesanne 2 · küsitlus ja diagramm', '', 'mis?, mille?, mida?, рус.', [
      'küsitlus | küsitluse | küsitlust | опрос',
      'vastaja | vastaja | vastajat | респондент',
      'protsent | protsendi | protsenti | процент',
      'enamik | enamiku | enamikku | большинство',
      'jalgratas | jalgratta | jalgratast | велосипед',
      'kergliiklustee | kergliiklustee | kergliiklusteed | велодорожка',
      'ohutus | ohutuse | ohutust | безопасность',
      'põhjus | põhjuse | põhjust | причина',
      'eelis | eelise | eelist | преимущество',
      'lahendus | lahenduse | lahendust | решение',
      'mugav | mugava | mugavat | удобный',
      'tervislik | tervisliku | tervislikku | полезный',
      '**ma-** | **da-** | **tema** | **рус.**',
      'eelistama | eelistada | eelistab | предпочитать',
      'võrdlema | võrrelda | võrdleb | сравнивать',
      'kõndima | kõndida | kõnnib | ходить пешком',
      'sõitma | sõita | sõidab | ехать',
      'parandama | parandada | parandab | улучшать',
    ]),
    block('e9v3_phrases', 'phrasebank', { sections: [
      { title: 'Kirja fraasid', text: [
        'Tere, Mart! — Привет, Март!',
        'Aitäh kirja eest! — Спасибо за письмо!',
        'Kahju, et sa ei saanud tulla. — Жаль, что ты не смог прийти.',
        'Ma ei ole sinuga nõus, sest … — Я с тобой не согласен, потому что …',
        'Minu arvates on see hea mõte, aga … — По-моему, это хорошая идея, но …',
        'Tulen hea meelega! — Приду с удовольствием!',
        'Kirjuta varsti! · Sinu … — Пиши скорее! · Твой/твоя …',
      ].join('\n') },
      { title: 'Diagrammi fraasid', text: [
        'Diagrammilt on näha, et … — Из диаграммы видно, что …',
        'Kõige rohkem õpilasi (38%) … — Больше всего учеников (38%) …',
        'peaaegu kolmandik · alla viiendiku — почти треть · меньше пятой части',
        'Ainult 14% vastajatest … — Только 14% опрошенных …',
        'Võrreldes bussiga on jalgratas … — По сравнению с автобусом велосипед …',
        'Ma eelistan …, sest … — Я предпочитаю …, потому что …',
        'Kokkuvõtteks võib öelda, et … — В итоге можно сказать, что …',
      ].join('\n') },
    ] }),
  ];
  return doc;
}

// ---------------------------------------------------------------- the teacher's notes (staff-only template)
export function teacherDoc() {
  const doc = newDocument();
  doc.meta = {
    ...doc.meta,
    title: 'Õpetajale · 9. kl eksami harjutus · I Kirjutamine · variant 3',
    subtitle: 'Näidisvastused ja hindamine',
    level: 'B1',
    subject: 'Eesti keel',
    module: '',
    canDo: '',
  };
  doc.blocks = [
    text('t9v3_intro', 'Näidisvastused ja hindamine', '**Ainult õpetajale.** See on töötajate mall: õpilased seda ei näe. Ära salvesta seda õpilase lehele ega määra kellelegi — loe, prindi („Prindi”) ja sulge ilma salvestamata.\n\nДля учителя: образцы ответов уровня A2/B1 (на них можно опираться, но ученик не обязан писать так же), что проверять в каждом задании и как ставить баллы. Каждое задание: содержание 0–5 + язык 0–5 = 10 баллов; весь лист 20 баллов.'),
    text('t9v3_s1', '1 Vastus sõbra kirjale · näidis (≈ 100 sõna)', 'Tere, Mart!\n\nAitäh kirja eest! Hea, et sa oled jälle terve. Festival oli väga lahe. Laupäeval esinesid Raekoja platsil mitu noorte bändi ja õhtul toimus suur kontsert. Kõige rohkem meeldis mulle bänd „Öötuli”, sest nende laulud on energilised ja kogu publik laulis kaasa.\n\nMa ei ole sinu õega nõus. Piletid ei olnud kallid, õpilastele maksis pilet ainult kümme eurot. Sellised mälestused on seda raha väärt.\n\nMatk rappa on huvitav mõte, aga kevadel võib raba olla väga märg. Minu arvates võiksime minna hoopis jalgrattamatkale.\n\nTulen laupäeval hea meelega sinu juurde, sest tahan sulle festivali pilte näidata.\n\nKirjuta varsti!\nSinu Anna'),
    table('t9v3_c1', 'Mida kontrollida (sisu) · 1. ülesanne', '', 'Märkus kirjas, Ootame vastuses', [
      '1 · Vastan, mis festivalil toimus | vähemalt 2 asja, mis toimus (esinejad, kontsert, ilm, mida tegid)',
      '2 · Kes / mis meeldis ja miks | nimetab esineja või tegevuse ja põhjenduse (sest …)',
      '3 · Pole sellega nõus! | selgelt ei nõustu (ma ei ole nõus …) ja toob vähemalt 1 vastuargumendi',
      '4 · Mis ma sellest mõttest arvan | oma arvamus matkast rappa (meeldib / ei meeldi + miks või ettepanek)',
      '5 · Vastan ja põhjendan | jah / ei külaskäigule + põhjus',
      'Kirja vorm | pöördumine (Tere, Mart!), lõpetus (Kirjuta varsti! / Parimate soovidega), allkiri; mitteametlik stiil (sina)',
    ]),
    text('t9v3_s2', '2 Kokkuvõte diagrammi põhjal · näidis (≈ 160 sõna)', 'Linna noortekeskus küsis 250 õpilaselt, kuidas nad tavaliselt kooli tulevad. Diagrammilt on näha, et kõige rohkem õpilasi (38%) käib koolis jalgsi. Peaaegu kolmandik vastajatest (30%) sõidab kooli bussiga. Jalgratta või tõukerattaga tuleb kooli 18% õpilastest ja ainult 14% tuleb vanemate autoga.\n\nMinu arvates käivad paljud õpilased jalgsi, sest nad elavad kooli lähedal ja kõndimine ei maksa midagi. Bussiga sõidavad need, kes elavad kaugemal. Buss on mugav, sest õpilastele on sõit tihti tasuta.\n\nMina eelistan kooli tulla jalgrattaga. See on kiire ja tervislik ning ma ei pea bussi ootama. Talvel tulen siiski bussiga, sest teed on libedad.\n\nLinn saaks jalgrattaga sõitmise ohutumaks muuta. Kõigepealt tuleks ehitada rohkem kergliiklusteid ja teha koolide juurde turvalised rattaparklad. Samuti võiks koolides korraldada liiklusohutuse tunde.\n\nKokkuvõtteks võib öelda, et enamik õpilasi tuleb kooli ilma autota ja see on hea nii tervisele kui ka loodusele.'),
    table('t9v3_c2', 'Mida kontrollida (sisu) · 2. ülesanne', '', 'Punkt, Ootame vastuses', [
      'Kokkuvõte | kõik 4 osa õigete arvudega; kasutab võrdlust (kõige rohkem, peaaegu kolmandik, ainult …); allikas / küsitluse sissejuhatus',
      'Analüüs: miks | vähemalt 2 põhjust (elab lähedal, tasuta, mugav, buss sõidab kaugele)',
      'Oma eelistus | mina-vorm, valik + põhjendus',
      'Arutlus: ohutus | vähemalt 2 konkreetset ettepanekut (kergliiklusteed, rattaparklad, valgusfoorid, kiirusepiirang, tunnid)',
      'Ülesehitus | lõigud, sidesõnad (sest, aga, samuti, kõigepealt, kokkuvõtteks); lõpetus',
    ]),
    table('t9v3_scale', 'Hindamine · iga ülesanne 0–5 + 0–5', '', 'p, Ülesande täitmine ja sisu, Keelekasutus', [
      '5 | Kõik punktid on täidetud, mõtted on põhjendatud ja loogilises järjekorras; tekst sobib olukorrale (kiri / kokkuvõte); pikkus vastab nõudele. | Mitmekesine sõnavara ja lauseehitus (ka kõrvallaused: sest, et, kui, mis); üksikud vead ei sega mõistmist.',
      '4 | Kõik punktid on käsitletud, üks neist pinnapealselt või ilma põhjenduseta. | Sõnavara piisav, laused enamasti õiged; mõned käände- või pöördevead.',
      '3 | Üks punkt puudub või mitu on väga lühidalt; ülesehitus osaliselt loogiline. | Lihtsad laused, sõnavara korduv; vead on märgatavad, aga tekst on arusaadav.',
      '2 | Kaks punkti puudub; tekst on selgelt lühem kui nõutud. | Palju vigu, osa lauseid on raske mõista.',
      '1 | Täidetud on ainult üks punkt, tekst on väga lühike. | Vead segavad mõistmist suuremas osas tekstist.',
      '0 | Tekst ei vasta ülesandele või puudub. | Tekstist ei saa aru.',
    ]),
    text('t9v3_how', 'Как пользоваться', 'Сначала оцените содержание по таблице «Mida kontrollida» (сколько пунктов выполнено), потом отдельно язык. Если содержание 0, язык тоже 0. Текст сильно короче нормы (письмо < 60, сводка < 100 слов) — содержание не выше 2. Списанные готовые фразы из словаря — нормально, это и есть цель словаря; оцениваем, как ученик их встроил.'),
    table('t9v3_err', 'Tüüpilised vead, millele tähelepanu pöörata', '', 'Viga, Õige, почему', [
      'Mulle meeldis bänd …, sest ta laulud | …, sest nende laulud | бэнд — «они»',
      'Ma olen nõus sinu õde | Ma olen nõus sinu õega | nõus + kellega? (kaasaütlev)',
      '38% õpilased käivad jalgsi | 38% õpilastest / 38% õpilasi | после % — seestütlev mitmus või osastav',
      'Ma tulen kooli jalgratas | Ma tulen kooli jalgrattaga | чем? — kaasaütlev',
      'Ma eelistan buss | Ma eelistan bussi | eelistama + mida? (osastav)',
      'Linn peab ehitama rohkem kergliiklustee | … rohkem kergliiklusteid | rohkem + osastav mitmus',
    ]),
    text('t9v3_time', 'Ajakava eksamil', 'Kiri ~25 min, kokkuvõte ~40 min, kontroll 5 min. Harno 9. klassi eksamil on kirjutamise osa 70 min ja 20 punkti; see leht on KeeleSepa harjutusvariant, mitte ametlik eksamitöö.'),
  ];
  return doc;
}

const sheet = studentDoc();
validateWorksheetDoc(sheet);
const notes = teacherDoc();
validateWorksheetDoc(notes);
// the contract the owner asked for: two e-exam writing tasks with their suggested times, Ajaarvestus on the sheet,
// no exam lock (style B), no answer key on the sheet; the notes fit a template record
const writing = sheet.blocks.filter((b) => b.type === 'examwriting');
if (writing.map((b) => `${b.data.about}/${b.data.minutes}`).join(',') !== 'u 100 sõna/25,u 160 sõna/40') throw new Error('writing tasks: about/minutes');
if (!hasWritingTask(sheet) || suggestedMinutes(sheet) !== 70) throw new Error('Ajaarvestus: the sheet needs a writing task and 70 min');
if (sheet.blocks.some((b) => b.type === 'exampart' && b.data.lock) || sheet.meta.exam) throw new Error('an exam lock turns style B off');
if (sheet.blocks.find((b) => b.type === 'chart')?.data.kind !== 'pie') throw new Error('the chart must be a pie');
if (sheet.blocks.filter((b) => b.type === 'table').some((b) => b.data.rows.split('\n').some((r) => r.includes('[') || r.split('|').some((c) => !c.trim())))) throw new Error('a vocabulary cell would be an answer field');
const template = templateRecord({ kind: 'sheet', title: TEMPLATE_TITLE, sheets: [{ phase: '', label: 'Õpetajale', doc: notes }] });

const nums = numberTasks(sheet.blocks);
console.log(`sheet „${TITLE}” · ${sheet.blocks.length} blocks · ${suggestedMinutes(sheet)} min · ${Buffer.byteLength(JSON.stringify(sheet))} bytes`);
for (const b of sheet.blocks) console.log(`   ${nums[b.id] ? `${nums[b.id]}.` : '  '} ${b.type} ${b.id}: ${b.data.title || b.data.heading || b.data.chartTitle || b.data.sections?.map((s) => s.title).join(' / ')}${b.data.minWords ? ` · ${b.data.minWords}–${b.data.maxWords} sõna (${b.data.about}) · ${b.data.minutes} min · ${b.data.letter?.filter((r) => r.note).length || 0} märkust` : ''}`);
console.log(`   Ajaarvestus tasks: ${sheetTasks(sheet).map((t) => `${t.num}${t.writing ? `✎${t.minutes}` : ''}`).join(' ')}`);
console.log(`template „${template.title}” · ${template.sheets[0].doc.blocks.length} blocks · ${Buffer.byteLength(JSON.stringify(template))} bytes`);
if (MODE === 'build-only') {
  if (arg('--json')) console.log(JSON.stringify({ sheet, notes }, null, 1));
  process.exit();
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error('GOOGLE_APPLICATION_CREDENTIALS is not set');
const admin = createRequire(import.meta.url)(process.env.FIREBASE_ADMIN || 'firebase-admin');
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
console.log(`mode ${MODE}`);

const sameSheet = await db.collection('curriculumLessons').where('title', '==', TITLE).get();
const sameTemplate = await db.collection('worksheetTemplates').where('title', '==', TEMPLATE_TITLE).get();

if (MODE === 'verify') {
  for (const lesson of sameSheet.docs) {
    const d = lesson.data();
    const [item] = buildLibraryItems([{ id: lesson.id, ...d }]);
    const given = await db.collection('worksheetAssignments').where('lessonId', '==', lesson.id).get();
    console.log(`sheet curriculumLessons/${lesson.id} · ${d.subject} · ${d.level} · topic ${d.topic} · ${d.worksheetDocStatus} v${d.publishedWorksheetDocVersion} · ${d.publishedWorksheetDoc?.blocks?.length} blocks · library ${item.type}/${item.moduleKey} · assignments ${given.size}`);
  }
  for (const t of sameTemplate.docs) console.log(`template worksheetTemplates/${t.id} · ${t.data().kind} · ${t.data().sheets?.[0]?.doc?.blocks?.length} blocks · archived ${t.data().archived}`);
  if (!sameSheet.size) console.log('no sheet with this title');
  if (!sameTemplate.size) console.log('no template with this title');
  process.exit();
}
if (sameSheet.size) throw new Error(`a sheet „${TITLE}” already exists: ${sameSheet.docs.map((d) => d.id).join(', ')} — nothing written`);
if (sameTemplate.size) throw new Error(`a template „${TEMPLATE_TITLE}” already exists: ${sameTemplate.docs.map((d) => d.id).join(', ')} — nothing written`);

const now = new Date().toISOString();
// ---- 1) worksheetDocsService.save for a new sheet, status 'published' (like suuline-eksam-9kl-paaris*) ----
const lessonRef = db.collection('curriculumLessons').doc();
const version = 1;
const stored = clean({ ...sheet, updatedAt: now, updatedBy: USER.uid, version, status: 'published' });
const lesson = {
  worksheetDoc: stored,
  worksheetDocSchema: SCHEMA,
  worksheetDocUpdatedAt: now,
  worksheetDocVersion: version,
  worksheetDocStatus: 'published',
  updatedAt: now,
  publishedWorksheetDoc: stored,
  publishedWorksheetDocVersion: version,
  publishedWorksheetDocUpdatedAt: now,
  title: TITLE,
  type: 'material',
  subject: 'Eesti keel',
  level: 'B1',
  topic: '__exam__kirjutamine',
  examPart: 'kirjutamine',
  order: 3,
  description: '9. klassi eesti keele (teise keelena) eksami harjutus, kirjutamise osa, variant 3: vastus sõbra kirjale (u 100 sõna) ja kokkuvõte sektordiagrammi põhjal (u 160 sõna), lõpus sõnavara ja fraasid.',
  files: [],
  authorUid: USER.uid,
  authorName: USER.displayName,
  createdAt: now.slice(0, 10),
};
const [item] = buildLibraryItems([{ id: lessonRef.id, ...lesson }]);
// examPart makes it a „Kontrolltöö” (test) like the oral 9th-grade mocks; assigning still sends the sheet (library.assign)
if (item.type !== 'test' || !item.moduleKey.endsWith('|__exam__')) throw new Error(`library item ${item.type} ${item.moduleKey}`);
const versionDoc = { lessonId: lessonRef.id, version, status: 'published', worksheetDoc: stored, title: TITLE, createdAt: now, createdBy: USER.uid, createdByName: USER.displayName, source: 'worksheet-studio-v2' };
const sheetLog = { type: 'worksheet_doc.created', label: 'Tööleht loodud konstruktoris', meta: { sourceId: lessonRef.id, title: TITLE, blocks: stored.blocks.length, version, status: 'published' }, byUid: USER.uid, byName: USER.displayName, byRole: '', createdAt: now, date: now.slice(0, 10) };
// ---- 2) worksheetSheetTemplatesService.create (staff-only) ----
const templateRef = db.collection('worksheetTemplates').doc();
const templateDoc = clean({ ...template, ownerUid: USER.uid, ownerName: USER.displayName, createdAt: now, updatedAt: now, archived: false });

console.log(`CREATE curriculumLessons/${lessonRef.id} · „${TITLE}” · Eesti keel B1 · topic __exam__kirjutamine · ${Buffer.byteLength(JSON.stringify(lesson))} bytes`);
console.log(`CREATE worksheetVersions/${lessonRef.id}_studio_v1`);
console.log('CREATE activityLog (worksheet_doc.created)');
console.log(`CREATE worksheetTemplates/${templateRef.id} · „${TEMPLATE_TITLE}” (staff only)`);
console.log('no assignment');
if (MODE !== 'write') { console.log('dry run — nothing written'); process.exit(); }

const batch = db.batch();
batch.create(lessonRef, lesson);
batch.create(db.doc(`worksheetVersions/${lessonRef.id}_studio_v1`), versionDoc);
batch.create(db.collection('activityLog').doc(), sheetLog);
batch.create(templateRef, templateDoc);
await batch.commit();
console.log(`written: sheet ${lessonRef.id} · template ${templateRef.id}`);
process.exit();
