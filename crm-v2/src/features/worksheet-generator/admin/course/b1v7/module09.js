// „B1 V7 pilot” module 9 „Õppimine ja valik” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md, course map
// docs/V7_B1_COURSE_MAP.md row 9: final action „valib kursuse oma kogemuse põhjal ja kirjutab sellest sõbrale”; Harno
// emphasis R2 — an article of 200–300 words with multiple-choice questions (042) — and W2b — a personal letter of
// ~100 words (044 with a model, 045 without)). Reuses old b1 m8 (learning, courses) and m14 (a personal letter about
// one's own experience) — new situations, V7 decisions.
// Shape: a short story of one autumn term of the learner (041 chooses an evening course → 043 the course disappoints →
// 045 chooses the spring course from that experience), with two lessons where the learner advises someone else (042
// Artur wants a new profession, 044 Kadri asks in a letter what to learn).
// 41 Mis mind huvitab? → 42 Artur tahab uut ametit (R2) → 43 Kursus ei vasta ootustele → 44 Kiri Kadrile (W2b) →
// 45 Minu järgmine samm (defence).
// Grammar axis of the module: government (rektsioon) — huvituma / unistama / loobuma / sõltuma millest (-st), osalema /
// pettunud olema milles (-s), tegelema / rahul olema millega (-ga); „mind huvitab + nimetav” ↔ „ma huvitun + -st”; the
// perfect for experience (olen käinud, olen õppinud, pole kunagi proovinud) ↔ the simple past with a fixed time
// (eelmisel aastal käisin).
// Characters: Mari — course mate (voice mari), Artur — cousin (meelis), Kadri — friend (her letter, card B only), Igor —
// a group mate on the learner's evening course (new, voice albert), the school's administrator and coordinator (card B
// only). In-lesson transfers: Oleg, Ivan, Helgi, Igor; at home Mari, Artur, Kadri.
//
// Modules 7 and 8 are written in parallel (branches agent/v7-b1-m07, -m08). Lesson 041 does not rely on their ids: its
// „Meenuta” asks only what every learner has from module 8 (an agreement with a neighbour), and 041_d_nolesson gives a
// ready example. Intended link once module 8 is merged: 040_p_carry → 041_d_recall.
//
// Decision chain (PLAYBOOK step 1):
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 041 | 040: kokkulepe naabriga (soojendus) | 041_p_calc, 041_p_choice (A/B/C/O) | administraatori kaart B (041_p_call): −10 % kuni reedeni, foto ka laupäeviti, Excel ka veebis, kokakursusel 3 kohta; uudis 041_p_twist (teisipäeviti koosolek 18–19) | 041_p_carry: kursus, rühm, aeg, hind, mida koolist teada sain | 042_d_recall; 043_d_goal (O-haru käib Igoriga Exceli kursusel B) |
// | 042 | 041: minu kursus | 042_d_read (R2), 042_p_calc, 042_p_choice (K/I/L/O) | Arturi kaart B (042_p_call): unistab kokaametist, vahetused 7–15 / 14–22, kooli nädalaks vahetused ümber, üks suvi köögis abiks; uudis 042_p_twist (firma maksab pool IT-kursusest) | 042_p_carry: soovitus Arturile, summa, mida Artur rääkis | 043_d_recall |
// | 043 | 041: minu kursus (A/B/C; O → Excel B); 042: soovitus | 043_p_calc, 043_p_choice (J/V/L/K) | koordinaatori kaart B (043_p_call): kaks rühma pandi kokku, teises rühmas 2 kohta, raha 10 tööpäevaga, materjalid ette; uudis 043_p_twist (rühm jagatakse, uus rühm tund hiljem) | 043_p_carry: otsus, summa, mida koordinaator ütles, kuidas kursus jätkub | 044_d_recall, 044_t_letter (punkt „kuidas kursus on läinud”) |
// | 044 | 043: minu kursuse kogemus | 044_d_letter (Kadri kiri, W2b näidis), 044_p_calc, 044_p_choice (H/J/M/O) | Kadri kaart B (044_p_call): teisipäeviti tööl 19.00-ni, kevadel Hispaaniasse, istub terve päeva, kuni 150 €; uudis 044_p_twist (firma maksab keelekursuse, mitte spordi) | 044_p_carry: soovitus Kadrile, minu kursuse üks hea ja üks halb asi | 045_d_recall, 045_t_letter |
// | 045 | 041–044: kogu sügise kogemus | 045_d_read (R kontroll), 045_p_calc, 045_p_choice (J/E/U/P), 045_p_defence | koordinaatori kaart B (045_p_call): varasem õppija −15 %, maksta kahes osas, keraamikas 2 kohta, test 5. jaanuaril; uudis 045_p_twist (eelarve 100 €) | 045_p_carry: kevadkursus, makse, mida kogemus õpetas | 046_d_recall (moodul 10, töö) |
// Expressions that return (course map §3): rektsioon → 046–050 (vastutab mille eest, huvitun sellest tööst), 056
// (osalema), 066–070 (Minu lugu); olen + -nud → 066–070 (täisminevik vs lihtminevik). Module 4's „hiljemalt”,
// „kokku leppima” come back in 041 and 045; module 6's „raha tagasi”, tagastus in 043; module 5's järjestus in 045.
// All schools, courses, prices, dates and people are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, byBranch, euro, sum, minutes, clock, perHour, estDate } from '../v7Keys.js';
import { finishV7 } from './finish.js';

const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, mins, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes: mins, ...(final ? { final } : {}) } } };
}
const voice = (lesson, file, seconds) => ({ src: `/audio/${lesson}/${file}`, seconds });
const criteria = (id, rows) => purpose(block(id, 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: rows,
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');
const vocab = (id, words, review) => block(id, 'vocab', 'cream', 'g_vocab', { title: `Tunni sõnad. Kordamiseks: ${review.join(', ')}.`, words, columns: '2', review }, 'half');
const harjuta = (id, what) => block(id, 'tip', 'white', '', { title: 'Harjuta 10 minutit.', text: `Ava „Harjuta”: tänased sõnad ja ${what}. Harjutus kordab ainult seda, mida tunnis tegid.` });
const help = (id, steps, width = 'full') => block(id, 'hints', 'white', '', { title: 'Abi, kui vaja.', steps }, width);
const answersAtHome = (id, title, steps) => block(id, 'hints', 'white', '', { title: `${title} (iseseisvaks õppimiseks ja kontrolliks).`, printSteps: true, steps });
const carryF = (lesson, next, hint, fields) => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint} ${next} alguses meenutad seda peast ja võrdled selle reaga.`, fields, 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const voiceChat = (id, lesson, title, name, initials, file, seconds, transcript, listenFor, time = '') => block(id, 'chat', 'white', 'g_read', {
  title, app: 'Sõnumid', me: 'me', listenFor,
  people: [{ id: 'x', name, initials }],
  messages: [{ from: 'x', text: '', time, audio: voice(lesson, file, seconds), transcript }],
}, 'half');
const NOTE = 'Õppematerjal: koolid, kursused, hinnad, kuupäevad ja inimesed on välja mõeldud.';
const halfOf = (b) => ({ ...b, width: 'half', span: 6 });
const pct = (price, off) => Math.round(price * (100 - off)) / 100;
const num = (n) => (Number.isInteger(n) ? String(n) : Number(n).toFixed(2).replace('.', ','));
const SCHOOL = 'rahvaülikool „Õhtu”';
const GROUP_MAX = 12; // the school promises groups of at most 12 (041 ad); 043: the group has 18

// ==== LESSON 41 „Mis mind huvitab?” — choose an autumn evening course for yourself; final: negotiate =================
const L41 = 'b1v7-041';
const TODAY41 = '2027-08-23'; // Monday
const WORK_END = '17.00';
const TRAVEL41 = 30; // minutes from work to the school
const BUDGET41 = 140;
const COURSES41 = {
  A: { name: 'Fotograafia algajatele', days: 'teisipäeviti', start: '18.00', end: '19.30', times: 10, len: 1.5, price: 120, food: 0, first: '2027-09-07' },
  B: { name: 'Excel igapäevaks', days: 'esmaspäeviti ja kolmapäeviti', start: '17.30', end: '19.00', times: 8, len: 1.5, price: 96, food: 0, first: '2027-09-06' },
  C: { name: 'Eesti köök', days: 'neljapäeviti', start: '18.00', end: '21.00', times: 5, len: 3, price: 110, food: 25, first: '2027-09-09' },
};
const CHOICES41 = { ...Object.fromEntries(Object.entries(COURSES41).map(([id, c]) => [id, { name: c.name }])), O: { name: 'Ootan ja valin jaanuaris' } };
// the administrator's card B (only if asked)
const ADMIN_B = { off: 10, payBy: '2027-08-27', saturday: 'laupäeviti kell 10.00–11.30', cFree: 3 };
const ROWS41 = branchTable(COURSES41, { kuulutus: { off: 0 }, soodus: { off: ADMIN_B.off } }, (c, s) => {
  const fee = pct(c.price, s.off);
  const total = sum(fee, c.food);
  const hours = c.times * c.len;
  return { fee, total, left: sum(BUDGET41, -total), hours, perHour: perHour(total, hours), spare: minutes(c.start) - (minutes(WORK_END) + TRAVEL41) };
});
const CALC41 = Object.keys(COURSES41);
const MARI_41 = 'Tere! Kuulsin, et sa tahad sügisel midagi uut õppida. Mina olen rahvaülikoolis „Õhtu” käinud juba kahel kursusel. Fotokursus meeldis mulle väga, aga iga nädal oli kodutöö: umbes kaks tundi pildistamist, ja seda sai teha ainult valgel ajal. Exceli kursusel olen ka käinud. Õpetaja rääkis väga kiiresti, aga kõik, mida seal õppisin, on mulle tööl kasulik olnud. Kokakursusel ma ei ole käinud. Sõbranna ütles, et seal sööd õhtusöögi ära, aga koju jõuad alles pärast kella üheksat. Mõtle, mis sind tõesti huvitab!';

const recall41 = purpose(B.planning('041_d_recall', 'Minu kokkulepe naabriga.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Milles ma naabriga kokku leppisin?', 'Mis jäi lahtiseks?', 'Üks lause: mida ma tahaksin õppida?'], 1),
  'Mooduli 8 kokkulepe on soojendus; viimane rida viib tänasele teemale (õppimine).');
const missed41 = missed('041', 40, 'Näide: leppisid naabriga kirjalikult kokku, kuidas teie probleem lahendada (näiteks: ta ei suitseta õhtuti rõdul, sest suits tuleb sinu aknast sisse). Lahtiseks jäi, mis saab suvel. Tahaksin õppida pildistamist.');
const goal41 = block('041_d_goal', 'text', 'white', '', {
  heading: 'Mida ma sügisel õpin?',
  text: `Täna on esmaspäev, ${estDate(TODAY41)}. Sügisel tahad õhtuti midagi uut õppida. Sa töötad esmaspäevast reedeni kella ${WORK_END}-ni, töölt kooli sõidad ${TRAVEL41} minutit. Kursuse jaoks on sul **${euro(BUDGET41)}**. Vali kursus, mis sind huvitab ja sobib sinu ellu. Vaata kõigepealt kursusi, siis kuula Marit.`,
});
const offer41 = purpose(block('041_d_offer', 'text', 'white', '', {
  heading: `Sügiskursused: ${SCHOOL}`,
  text: [
    ...CALC41.map((id) => { const c = COURSES41[id]; return `**${id} · ${c.name}** — ${c.days} kell ${c.start}–${c.end}, ${c.times} korda, algus ${estDate(c.first, { case: 'l' })}. Hind ${euro(c.price)}${c.food ? ` + toiduained ${euro(c.food / c.times)} korra eest (kokku ${euro(c.food)}). Valmistame ja sööme koos` : ''}.`; }),
    `Kõigis rühmades on kuni ${GROUP_MAX} inimest. Registreeru ja maksa hiljemalt 3. septembriks.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half'), 'Kursuste aeg, hind ja maht on arvutuse ja otsuse alus; Mari häälsõnum lisab kogemuse (kodutöö, kiirus).');
const mari41 = voiceChat('041_d_mari', L41, 'Mari saatis häälsõnumi.', 'Mari', 'M', 'mari-41.mp3', 35, MARI_41,
  'Millistel kursustel Mari on käinud? Mis oli hea, mis raske? Mida ta kokakursuse kohta teab?', '20:10');
const fit41 = purpose(teach(halfOf(B.planning('041_d_fit', 'Mis sobib mulle?',
  'Arutage paaris või õpetajaga. Kirjuta iga kursuse kohta üks pluss ja üks miinus: huvi, aeg, raha, Mari kogemus. Siis kirjuta, mida tahad koolilt küsida.',
  ['A · pluss ja miinus', 'B · pluss ja miinus', 'C · pluss ja miinus', 'Mida pean koolilt küsima?'], 1)),
'Один на один: обсуждаете с учеником. Обратите внимание на время: работа до 17.00 + 30 минут дороги = 17.30, а B начинается в 17.30 — впритык. Последняя строка готовит звонок в школу.'),
'Õpilane seob huvi, aja, raha ja Mari kogemuse; viimane rida valmistab ette kõne.');
const fitHelp41 = help('041_d_help', [
  `Mis kell sa jõuad kooli, kui töö lõpeb kell ${WORK_END}? Kas jõuad B tunni algusesse?`,
  'Mari rääkis fotokursuse kodutööst. Palju aega see nädalas võtab?',
  'Kui C hinnale lisanduvad toiduained, palju jääb sul raha alles?',
], 'half');
const first41 = purpose(block('041_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mis kursuse sa valiksid? (Hiljem võid muuta.)',
  options: Object.entries(CHOICES41).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kooli infot: hiljem näeb õpilane, mis muutus.');
const notice41 = block('041_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Olen käinud** keelekursusel. · Eelmisel aastal **käisin** keelekursusel.',
    '2) Tantsukursusel **ma ei ole kunagi käinud**. · Eile **ma ei käinud** trennis.',
    '3) „**Kas sa oled kunagi** midagi õhtuti **õppinud**?”',
    'Kumb lause ütleb, millal see oli? Kumb ütleb ainult, et kogemus on olemas? Mitmest sõnast koosneb vorm „olen käinud”?',
  ].join('\n'),
}, 'half');
const rule41 = block('041_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Kogemus (millal — ei ole tähtis): **olen / oled / on + -nud**: olen käinud, oled õppinud, ta on proovinud.',
    'Kindel aeg (eile, eelmisel aastal, 2025. aastal): **lihtminevik**: käisin, õppisin, proovisin.',
    'Eitus: **ma ei ole käinud** = **ma pole käinud**. „Mitte kunagi”: ma pole kunagi pildistanud.',
    'Küsimus: **Kas sa oled kunagi** …-nud?',
    'Vene keeles mõlemal juhul прошедшее время; eesti keeles kogemus = olen + -nud.',
  ],
}, 'half');
const mine41 = purpose(B.planning('041_d_mine', 'Minu kogemus.', 'Kirjuta kaks lauset: mida oled varem õppinud ja mida mitte kunagi.',
  ['Olen … (käinud / õppinud / proovinud)', 'Ma pole kunagi …'], 1),
'Õpilane toodab mooduli vormi oma loo kohta; neid lauseid kasutab ta kõnes ja kodus.');
const calc41 = purpose(block('041_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju kursus maksab?',
  instruction: `Kokku = hind + toiduained. Alles jääb = ${BUDGET41} € − kokku. Tunde kokku = kordi × ühe korra pikkus. Ühe tunni hind = kokku : tunde kokku.`,
  columns: CALC41,
  rows: [
    { label: 'Kursuse hind', values: CALC41.map((id) => COURSES41[id].price), unit: '€' },
    { label: 'Toiduained kokku', values: CALC41.map((id) => COURSES41[id].food), unit: '€' },
    { label: 'Kordi', values: CALC41.map((id) => COURSES41[id].times), unit: '' },
    { label: 'Üks kord (tundi)', values: CALC41.map((id) => COURSES41[id].len), unit: 'h' },
  ],
  ask: [
    { key: 'total', label: 'Kokku', answers: CALC41.map((id) => byBranch(ROWS41, 'total', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC41.map((id) => byBranch(ROWS41, 'left', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'hours', label: 'Tunde kokku', answers: CALC41.map((id) => byBranch(ROWS41, 'hours', { scenario: 'kuulutus' })[id]), unit: 'h' },
    { key: 'perhour', label: 'Ühe tunni hind', answers: CALC41.map((id) => byBranch(ROWS41, 'perHour', { scenario: 'kuulutus' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane võrdleb kursusi raha ja aja järgi: odavaim kursus ei ole alati odavaim tunni kohta.');
const calcHelp41 = help('041_p_help', ['C: 110 + 25.', 'A: 10 × 1,5 tundi; C: 5 × 3 tundi.', 'Ühe tunni hind: kokku jagatud tundidega (kaks kohta pärast koma).']);
const call41 = stage(purpose(teach(block('041_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista kooli.',
  instruction: 'Õpetaja annab ühele teist administraatori kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja administraator. Seejärel vahetage rollid: Oleg küsib kitarrikursuse kohta.',
  roleA: 'Helista rahvaülikooli. Ütle, mis kursus sind huvitab ja miks. Küsi: **kas hinnast saab soodustust**, **kas on ka teisi rühmi või aegu**, **kas tunnis saab osaleda ka veebis**, **kas rühmas on veel vabu kohti**. Leppige kokku: mis rühm ja millal maksad.',
  roleB: `Sa oled rahvaülikooli „Õhtu” administraator. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** kui maksad hiljemalt reedel, ${estDate(ADMIN_B.payBy, { case: 'l' })}, on kursuse hind ${ADMIN_B.off} % väiksem (toiduainete raha ei muutu). Fotograafial on ka teine rühm: ${ADMIN_B.saturday}. Exceli kursusel võib osaleda ka veebis, tunnid salvestatakse. Kokakursusel on jäänud ainult ${ADMIN_B.cFree} vaba kohta; teistes rühmades on kohti piisavalt.\n\n**Rollivahetus (Oleg, kitarr algajatele):** pühapäeviti kell 12.00–13.30, 8 korda, 90 €. Kitarri saab koolist laenata, 5 € kuus.`,
  foundPrompt: 'Mida sa koolist teada said? (soodustus, teised ajad, veeb, vabad kohad)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe administraatori vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — администратор. Скидка 10 % до пятницы, субботняя группа фото, Excel онлайн, 3 места на кулинарии — только если спросил. Следите за олен + -nud в рассказе о себе.'),
'Infolünk: soodustus, teised ajad ja veeb selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist41 = block('041_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet kooliga.',
  text: '**Sinu ülemus kirjutab:** „Septembrist on meil igal teisipäeval töökoosolek kell 18.00–19.00. Palun ole kohal.” Mida see sinu plaanile tähendab?',
});
const choice41 = purpose(block('041_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu valik.',
  instruction: 'Arvesta kõne ja uudisega. Mis kursuse sa valid?',
  options: Object.entries(CHOICES41).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mis kursus ja mis rühm, palju see maksab, kas jõuad õigel ajal ja miks see sind huvitab. Kui ootad, kirjuta, miks.',
  minWords: 30, carry: 'kursus', carryLabel: 'Minu valik: sügiskursus',
}), 'Õpilane otsustab huvi, aja ja raha järgi; ootamine on samuti põhjendatud valik.');
const carry41 = carryF('041', 'Tunni 42', 'Kirjuta ka, mida koolist teada said.', ['Mis kursuse ja rühma valisin (või miks ootan)?', 'Mis päeval ja mis kell? (Kui ootan: millal valin?)', 'Palju maksan (kas sain soodustust)? Kui ootan: palju saan kulutada?', 'Mida sain koolist teada?', 'Mis jäi lahtiseks?']);
const analyse41 = stage(purpose(block('041_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vastus on parem?',
  instruction: 'Kadri küsib kahelt sõbralt: „Miks sa just selle kursuse valisid?” Kumb vastus on selgem ja miks?',
  options: [
    { id: '1', label: '„Ma ei tea. Lihtsalt.”' },
    { id: '2', label: '„Valisin joonistamise, sest olen alati kunstist huvitunud. Olen kunagi käinud ühes joonistustunnis ja see meeldis mulle. Kursus on laupäeviti, nii et jõuan kindlasti.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb vastuse selgeks? Kirjuta oma valiku kohta üks sama selge lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea põhjenduse osi (huvi, kogemus, aeg) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const oleg41 = block('041_p_oleg', 'text', 'white', '', {
  heading: 'Uus olukord: Oleg ei tea, mida õppida',
  text: `Oleg kirjutab: „Tahaksin sügisel midagi õppida, aga ma ei tea, mida. Olen töölt õhtuti väga väsinud. Vaba on mul ainult nädalavahetus, raha umbes 100 €. Mida sa soovitad?”\n\n*${NOTE}*`,
}, 'half');
const olegTalk41 = purpose(teach({ ...B.speaking('041_p_oleg_talk', 'Nõusta Olegit.',
  'Räägi 2 minutit, ilma paberita: küsi Olegilt, mis teda huvitab, ja soovita üks võimalus. Räägi ka oma kogemusest (olen … / pole kunagi …).',
  ['Mis Olegit huvitab?', 'Mida soovitan?', 'Minu kogemus'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Олег; на 60-й секунде: «Ma olen kunagi kitarri mänginud, aga ammu.» — ученик связывает совет с опытом Олега.'),
'Ülekanne tunnis: teine inimene, teised piirangud, sama oskus (huvi + aeg + raha + kogemus).');
const crit41 = criteria('041_p_criteria', [
  { name: 'Otsus', d0: 'Kursust ei ole valitud.', d1: 'Valik on, aga ilma aja või rahata.', d2: 'Valik (ka ootamine) on põhjendatud huvi, aja ja rahaga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kas mu valik sobib ka uue infoga, ja muutsin otsust või näitasin, miks see jääb samaks.' },
  { name: 'Suhtlus', d0: 'Ei küsinud koolilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin soodustuse, teiste aegade, veebi ja vabade kohtade kohta ning leppisime kokku.' },
  { name: 'Keel', d0: 'Täisminevikku ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Kogemus täisminevikus (olen käinud, pole kunagi proovinud), kindel aeg lihtminevikus.' },
]);
const desk41 = answersAtHome('041_t_desk', 'Administraatori vastused ja võti', [
  `Administraator: kui maksad hiljemalt reedel, ${estDate(ADMIN_B.payBy, { case: 'l' })}, on hind ${ADMIN_B.off} % väiksem (toiduained mitte). Fotograafia ka ${ADMIN_B.saturday}. Excel ka veebis, tunnid salvestatakse. Kokakursusel ${ADMIN_B.cFree} vaba kohta.`,
  'Uudis (loe pärast kõnet): teisipäeviti töökoosolek kell 18.00–19.00 → fotograafia teisipäeva rühm ei sobi; laupäeva rühm sobib.',
  `Kokku: ${keyLine(ROWS41, 'total', { scenario: 'kuulutus' })}; alles ${keyLine(ROWS41, 'left', { scenario: 'kuulutus' })}. Tunde: ${keyLine(ROWS41, 'hours', { scenario: 'kuulutus', format: (n) => `${num(n)} h` })}. Ühe tunni hind: ${keyLine(ROWS41, 'perHour', { scenario: 'kuulutus' })}.`,
  `Soodustusega: kokku ${keyLine(ROWS41, 'total', { scenario: 'soodus' })}; alles ${keyLine(ROWS41, 'left', { scenario: 'soodus' })}.`,
  `Aeg: töö lõpeb ${WORK_END}, kooli jõuad kell ${clock(minutes(WORK_END) + TRAVEL41)}. Varu enne tundi: A ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).A} min, B ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).B} min, C ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).C} min.`,
  'Rollivahetus (Oleg): kitarr pühapäeviti kell 12.00–13.30, 8 korda, 90 €; kitarri laenutus 5 € kuus.',
]);
const reply41 = purpose(teach(halfOf(B.writing('041_t_reply', 'Vasta Marile.',
  'Kirjuta Marile 6–8 lauset: mida valisid ja miks, mida koolist teada said, mida oled varem õppinud. Kui ootad, kirjuta, miks.',
  [6, 8], ['olen', 'kursus', 'huvi'], 2)),
'Проверьте олен + -nud для опыта и lihtminevik с точным временем. Ветка O: «ootan jaanuarini, sest …» — полный ответ.'),
'Ülekanne kodus: otsus läheb kirjalikult edasi Marile, kes andis nõu.');
const voice41 = purpose(halfOf(B.speaking('041_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Kas sa oled kunagi õhtuti midagi õppinud?” Salvesta 60–90-sekundiline vastus: mida oled õppinud või proovinud, mis oli hea ja mida valid nüüd.',
  ['Mida olen õppinud?', 'Mis oli hea?', 'Mida valin nüüd?'], [60, 90], 'Olen kunagi … · Ma pole kunagi … · Sel sügisel …')),
'Iga haru saab vastata, ka „ma pole kunagi õhtuti õppinud”.');
const TEACHER_PAGE_41 = {
  goal: 'Выбрать себе осенний вечерний курс: три курса (время, цена, объём), голосовое Мари (опыт), расчёт, звонок администратору по карточке B, новость (совещание по вторникам), решение и полоса «Minu otsus». Грамматика: täisminevik для опыта.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, курсы, голосовое → станция 4 (расчёт) → станция 5: звонок → новость → «Minu valik» + полоса. Märka — подсказкой; анализ и Олег — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi õhtuti midagi õppinud? Mida?»',
  plan: [
    '0–7: Meenuta — договорённость с соседом (модуль 8) по памяти, сверка; одна фраза: что хотел бы учить.',
    '7–22: Avasta — цель → три курса → голосовое Мари → плюсы/минусы → первый выбор.',
    '22–30: Märka — olen käinud (опыт) vs käisin (точное время); правило по кнопке; две фразы о своём опыте.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок в школу по карточке B → новость → выбор с запасным → полоса.',
    '72–80: Analüüsi — какой ответ Кадри яснее.',
    '80–90: Kontrolli — Олег, 2 минуты без бумаги → самооценка. Дом: ответ Мари, голосовое Кадри.',
  ],
  sources: [
    `Расчёт (по объявлению): итого ${keyLine(ROWS41, 'total', { scenario: 'kuulutus' })}; остаток из ${BUDGET41} €: ${keyLine(ROWS41, 'left', { scenario: 'kuulutus' })}; часов ${keyLine(ROWS41, 'hours', { scenario: 'kuulutus', format: (n) => `${num(n)} h` })}; цена часа ${keyLine(ROWS41, 'perHour', { scenario: 'kuulutus' })}.`,
    `Со скидкой ${ADMIN_B.off} % (карточка B, оплата до ${estDate(ADMIN_B.payBy)}; продукты без скидки): итого ${keyLine(ROWS41, 'total', { scenario: 'soodus' })}; остаток ${keyLine(ROWS41, 'left', { scenario: 'soodus' })}; цена часа ${keyLine(ROWS41, 'perHour', { scenario: 'soodus' })}.`,
    `Время: работа до ${WORK_END} + ${TRAVEL41} мин = ${clock(minutes(WORK_END) + TRAVEL41)}. Запас: A ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).A} мин, B ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).B} мин (впритык: при опоздании автобуса — опоздание; карточка B: можно онлайн), C ${byBranch(ROWS41, 'spare', { scenario: 'kuulutus' }).C} мин, но домой после 21.00.`,
    `Все ветки после новости (вторник 18–19 совещание): A — вторничная группа невозможна; кто спросил о других временах — суббота ${ADMIN_B.saturday}: полный ответ; кто не спросил — сменить курс или перезвонить = 2 в «Uus info». B, C — новость не мешает: «остаюсь при выборе, потому что …» = 2. O — ждать до января: обоснованно, если нет времени или денег. Не спросил о скидке — считаем по объявлению, «Suhtlus» максимум 1. Мари: фото — 2 ч домашки в неделю, только днём; Excel — быстро, но полезно; кулинария — ужин, домой после 21.`,
    'Смена ролей (Олег): гитара по воскресеньям 12.00–13.30, 8 раз, 90 €, прокат гитары 5 € в месяц. Олег в анализе: только выходные, около 100 € (гитара 90 € + прокат — выполнимый совет) — принять любой обоснованный совет (например, короткий курс, бесплатный кружок, онлайн).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — администратор (карточка в ключе), потом смена ролей: Олег спрашивает о гитаре. Один на один: вы — администратор. Группа 3–4: администратор + два ученика с разными курсами + наблюдатель отмечает olen + -nud.',
  errors: [
    '«Ma olen käisin» — ma olen käinud (olema + -nud).',
    '«Eelmisel aastal olen käinud» — eelmisel aastal käisin (точное время → lihtminevik).',
    '«Ma ei olnud kunagi proovinud» (если об опыте до сих пор) — ma pole kunagi proovinud.',
    '«Kas sa oled kunagi õppisid?» — kas sa oled kunagi õppinud?',
  ],
  notes: [
    'Голос Мари (текст): «' + MARI_41 + '»',
    'Карточка B — в ключе у «Helista kooli». Новость — после звонка.',
    'Школа, курсы, цены и даты вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 42 „Artur tahab uut ametit” — read an article (Harno R2), advise Artur on a new profession ================
const L42 = 'b1v7-042';
const SAVINGS42 = 600; // € — said in Artur's voice message
// Artur's options: tuition per month × months + other costs (K: knives and work clothes; L: food on the short course)
const OPTIONS42 = {
  K: { name: 'Kokaõpe kutsekoolis', fee: 0, months: 18, other: 180 },
  I: { name: 'IT-tugi veebikursusel', fee: 70, months: 9, other: 0 },
  L: { name: 'Kõigepealt lühike kokakursus', fee: COURSES41.C.price, months: 1, other: COURSES41.C.food },
};
const CHOICES42 = { ...Object.fromEntries(Object.entries(OPTIONS42).map(([id, o]) => [id, { name: o.name }])), O: { name: 'Jääb praegu lattu ja ootab' } };
// Artur's card B (only if asked)
const ARTUR_B = { early: '7.00–15.00', late: '14.00–22.00' };
const ROWS42 = branchTable(OPTIONS42, { enne: { half: false }, uudis: { half: true } }, (o, s, { branch }) => {
  const fees = o.fee * o.months;
  const tuition = s.half && branch === 'I' ? fees / 2 : fees;
  const total = sum(tuition, o.other);
  return { total, left: sum(SAVINGS42, -total) };
});
const CALC42 = Object.keys(OPTIONS42);
const ARTUR_42 = 'Tšau! Ma olen nüüd kuus aastat laos töötanud ja olen sellest väga väsinud. Tahaksin midagi uut õppida. Mul on kuussada eurot säästetud. Süüa teha mulle väga meeldib, aga arvutitega tegelen ka hea meelega. Saatsin sulle ühe artikli. Loe see läbi ja ütle, mida sina arvad!';
const ARTICLE42 = [
  'Üha rohkem täiskasvanuid otsustab pärast aastaid tööd uuesti õppima minna. Mõni huvitub uuest ametist, teine tahab oma praegust tööd paremini teha. Kas see õnnestub, sõltub sageli ajast ja rahast. Rääkisime kolme inimesega, kes on seda teed juba käinud.',
  'Tiina (45) töötas kakskümmend aastat poes müüjana. „Olen alati arvutitest huvitunud, aga ma ei julgenud midagi muuta,” räägib ta. Kaks aastat tagasi osales ta õhtusel IT-kursusel. Kursus kestis üheksa kuud ja oli raske: pärast tööd tuli kolm õhtut nädalas arvuti taga istuda. „Mitu korda tahtsin loobuda. Aga ma pole kordagi kahetsenud, et lõpetasin.” Nüüd töötab Tiina ühe firma IT-toes.',
  'Marek (38) unistas kokaametist juba noorena. Ta õppis kutsekoolis sessioonõppes: üks nädal kuus oli ta koolis, ülejäänud aja käis tööl. „Kõige raskem oli praktika. Köögis oled kümme tundi jalgadel,” ütleb Marek. „Enne kui kooli lähed, proovi mõni päev päris köögis töötada.”',
  'Ljudmila (52) ei teadnud, millega ta tegeleda tahab. Ta osales kõigepealt kolmel lühikursusel: fotograafia, kokandus ja aiandus. „Lühikursus on odav viis proovida. Kui midagi ei meeldi, ei ole sa palju kaotanud.” Nüüd õpib ta aednikuks.',
  'Täiskasvanute koolitaja Anne Kask soovitab: „Enne kui õppima lähed, küsi endalt kolm küsimust: mis mind tõesti huvitab, kui palju aega mul nädalas on ja kes mind toetab.”',
];

const recall42 = purpose(B.planning('042_d_recall', 'Minu sügiskursus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis kursuse ma valisin (või miks ootan)?', 'Mis päeval ja mis kell? Palju maksan? (Kui ootan: millal valin?)', 'Üks lause täisminevikus: mida olen varem õppinud?'], 1),
  'Tunni 41 valik ja täisminevik korduvad; tänane tund on teise inimese valik (Artur).');
const missed42 = missed('042', 41, `Näide: valisid Exceli kursuse (${COURSES41.B.days} kell ${COURSES41.B.start}–${COURSES41.B.end}, ${euro(COURSES41.B.price)}). Koolist said teada, et osaleda saab ka veebis. Olen varem käinud ühel arvutikursusel.`);
const goal42 = block('042_d_goal', 'text', 'white', '', {
  heading: 'Artur tahab uut ametit',
  text: 'Sinu nõbu Artur töötab laos ja tahab õppida uut ametit. Ta küsib sinult nõu ja saatis sulle artikli. Kuula Arturit, loe artiklit ja vaata tema võimalusi. Siis aita tal valida.',
});
const artur42 = voiceChat('042_d_artur', L42, 'Artur saatis häälsõnumi.', 'Artur', 'A', 'artur-42.mp3', 20, ARTUR_42,
  'Kui kaua Artur on laos töötanud? Palju raha tal on? Millega ta hea meelega tegeleb?', '21:15');
const options42 = purpose(block('042_d_options', 'text', 'white', '', {
  heading: 'Arturi võimalused',
  text: [
    `**K · ${OPTIONS42.K.name}** — sessioonõpe: üks nädal kuus koolis, ülejäänud aja töötab tavaliselt. Kestus ${OPTIONS42.K.months} kuud. Õpe on tasuta, aga nugade komplekt ja tööriided maksavad ${euro(OPTIONS42.K.other)}.`,
    `**I · ${OPTIONS42.I.name}** — veebis, kolm õhtut nädalas kell 18.00–21.00, ${OPTIONS42.I.months} kuud, ${euro(OPTIONS42.I.fee)} kuus.`,
    `**L · ${OPTIONS42.L.name}** — ${SCHOOL}, „${COURSES41.C.name}”: ${COURSES41.C.times} neljapäeva õhtut, ${euro(COURSES41.C.price)} + toiduained ${euro(COURSES41.C.food)}. Pärast seda otsustab Artur, kas minna kutsekooli.`,
    `**O · ${CHOICES42.O.name}.**`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half'), 'Võimalused on arvutuse ja nõuande alus; artikkel annab kogemused (raske õhtukursus, praktika köögis, lühikursus proovimiseks).');
const article42 = purpose(B.reading('042_d_article', 'Loe artiklit.', 'Artur saatis sulle selle artikli. Loe see läbi. Vasta kõigepealt valikküsimustele (järgmine ülesanne), siis sellele küsimusele.',
  'Õppida ei ole kunagi hilja', [...ARTICLE42, NOTE].join('\n\n'), [
    ['Kellega artikli kolmest inimesest on Artur kõige sarnasem? Miks?', ''],
  ]), 'Harno R2: artikkel üle 200 sõna; kolm inimest = kolm Arturi võimalust (IT õhtuti, kokk sessioonõppes, lühikursus).');
const read42 = purpose(teach(B.choice('042_d_read', 'Vasta artikli järgi.',
  'Loe artikkel läbi. Vali igale küsimusele üks õige vastus.', [
    ['Mis on artikli peamine mõte?', 'Ka täiskasvanu saab uut ametit õppida, kui ta mõtleb aja ja raha peale.', 'Täiskasvanul on õppida liiga raske.', 'Kõik täiskasvanud peaksid õppima IT-d.'],
    ['Miks oli Tiina kursus raske?', 'Pärast tööd tuli kolm õhtut nädalas õppida.', 'Kursus oli väga kallis.', 'Tiina ei huvitunud arvutitest.'],
    ['Mida soovitab Marek?', 'Enne kooli mõni päev päris köögis töötada.', 'Õppida ainult päevases õppes.', 'Kokaks mitte õppida.'],
    ['Miks osales Ljudmila lühikursustel?', 'Ta tahtis odavalt proovida, mis talle meeldib.', 'Tööandja saatis ta sinna.', 'Ta oli juba aednik.'],
    ['Mida koolitaja ei nimeta oma kolmes küsimuses?', 'Kui palju ametis makstakse.', 'Mis mind tõesti huvitab.', 'Kes mind toetab.'],
  ]), 'Harno R2: сначала вопросы, потом текст; ответ ищем по ключевому слову (Tiina → kolm õhtut nädalas). Вопрос 5 — с отрицанием: внимательно.'),
'Harno R2 vorming: valikvastused; iga küsimus on ühtlasi nõuanne Arturile.');
const fit42 = purpose(teach(halfOf(B.planning('042_d_fit', 'Mis sobib Arturile?',
  'Arutage paaris või õpetajaga. Kirjuta iga võimaluse kohta pluss ja miinus. Kasuta artiklit ja Arturi sõnumit. Siis kirjuta, mida pead Arturilt küsima.',
  ['K · pluss ja miinus', 'I · pluss ja miinus', 'L · pluss ja miinus', 'Mida pean Arturilt küsima?'], 1)),
'Один на один: обсуждаете. Связь со статьёй: I ≈ Tiina (3 вечера в неделю — тяжело), K ≈ Marek (практика на ногах), L ≈ Ljudmila (попробовать дёшево). Последняя строка готовит звонок.'),
'Õpilane seob artikli kogemused Arturi olukorraga; viimane rida valmistab ette kõne.');
const fitHelp42 = help('042_d_help', [
  'Artur tegeleb hea meelega kahe asjaga. Millega?',
  'Kui I-kursus on kolm õhtut nädalas, kas Arturil on õhtud vabad? (Küsi temalt.)',
  'Mida soovitab artiklis Marek enne kokakooli?',
], 'half');
const first42 = purpose(block('042_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa Arturile soovitaksid? (Hiljem võid muuta.)',
  options: Object.entries(CHOICES42).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne Arturi infot.');
const notice42 = block('042_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Tiina on **arvutitest** huvitunud. · Marek unistas **kokaametist**. · Ära loobu **plaanist**!',
    '2) Tiina osales **IT-kursusel**. · Ma osalen **projektis**.',
    '3) Artur tegeleb **arvutitega**. · Ljudmila tegeleb **aiandusega**.',
    'Vaata rasvaseid sõnu. Mis lõpp on igas reas? Kas see sõltub tegusõnast? Kas vene keeles on samad käänded?',
  ].join('\n'),
}, 'half');
const rule42 = block('042_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Tegusõna „nõuab” kindlat lõppu (rektsioon). Õpi tegusõna koos küsimusega.',
    '**millest? (-st):** huvituma, unistama, loobuma, sõltuma, rääkima — huvitun kokandusest, sõltub rahast.',
    '**kus? (-l või -s):** osalema — osalen kursusel, koolitusel, võistlusel · osalen projektis, arutelus. Õpi koos nimisõnaga.',
    '**millega? (-ga):** tegelema — tegelen arvutitega, tegelen spordiga.',
    'Vene keeles: *интересоваться чем · мечтать о чём · участвовать в чём · заниматься чем* — käänded ei ole samad!',
  ],
}, 'half');
const mine42 = purpose(B.planning('042_d_mine', 'Minu huvid.', 'Kirjuta enda kohta neli lauset. Kasuta neid tegusõnu.',
  ['Ma huvitun …', 'Ma tegelen …', 'Ma unistan …', 'Ma tahaksin osaleda …'], 1),
'Õpilane kasutab rektsiooni oma elu kohta; samu tegusõnu kasutab ta kõnes Arturiga.');
const calc42 = purpose(block('042_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju õppimine Arturile maksab?',
  instruction: 'Kokku = õppemaks × kuud + muud kulud. Alles jääb = Arturi säästud − kokku (säästud kuulsid häälsõnumist). Miinus tähendab, et raha ei jätku.',
  columns: CALC42,
  rows: [
    { label: 'Õppemaks kuus (L: kogu kursus)', values: CALC42.map((id) => OPTIONS42[id].fee), unit: '€' },
    { label: 'Kuud', values: CALC42.map((id) => OPTIONS42[id].months), unit: '' },
    { label: 'Muud kulud', values: CALC42.map((id) => OPTIONS42[id].other), unit: '€' },
  ],
  ask: [
    { key: 'savings', label: 'Arturi säästud (häälsõnumist)', answers: CALC42.map(() => SAVINGS42), unit: '€' },
    { key: 'total', label: 'Kokku', answers: CALC42.map((id) => byBranch(ROWS42, 'total', { scenario: 'enne' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC42.map((id) => byBranch(ROWS42, 'left', { scenario: 'enne' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab kolm teed; Arturi info ja uudis muudavad, mis on võimalik.');
const calcHelp42 = help('042_p_help', ['I: 70 × 9.', 'K: 0 × 18 + 180.', 'Alles jääb: säästud − kokku. Kui tulemus on alla nulli, kirjuta miinus.']);
const call42 = stage(purpose(teach(block('042_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Arturile.',
  instruction: 'Õpetaja annab ühele teist Arturi kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Artur. Seejärel vahetage rollid: Liina tahab saada raamatupidajaks.',
  roleA: 'Helista Arturile. Ütle, mida sa artiklist teada said. Küsi: **millega ta kõige rohkem tegeleda tahaks**, **mis kellast mis kellani ta töötab**, **kas ta saab kooli ajaks töölt vabaks**, **kas ta on kunagi köögis töötanud**. Siis anna nõu.',
  roleB: `Sa oled Artur. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** kõige rohkem unistad kokaametist; arvutid on lihtsalt hea palk. Töötad vahetustega: üks nädal kell ${ARTUR_B.early}, teine nädal kell ${ARTUR_B.late}. Kooli nädalaks saad vahetused ümber teha, ülemus on nõus. Oled ühe suve kohvikus köögis abiks olnud, see meeldis sulle väga.\n\n**Rollivahetus (Liina, 40, tahab saada raamatupidajaks):** töötab poes kell 9–18, tal on kaks last, õppida saab ainult veebis ja õhtul pärast kella 21. Säästud 300 €.`,
  foundPrompt: 'Mida sa Arturilt teada said? (unistus, vahetused, töölt vabaks, kogemus)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Arturi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Артур. Мечта о профессии повара, смены (каждая вторая неделя до 22.00 — вечерний IT-курс невозможен вживую), «могу поменять смены на учебную неделю», лето на кухне — только если спросил. Следите за rektsioon: huvitun millest, tegelen millega.'),
'Infolünk: Arturi unistus ja vahetused selguvad ainult küsides — need muudavad nõuannet.'), 5, 30, 'Kasuta', 'advise');
const twist42 = block('042_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet Arturiga.',
  text: '**Artur kirjutab:** „Ülemus ütles täna: kui ma jään veel üheks aastaks tööle, maksab firma poole IT-kursuse hinnast.” Arvuta uuesti. Mida see sinu nõuandele tähendab?',
});
const choice42 = purpose(block('042_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu nõuanne Arturile.',
  instruction: 'Arvesta artikli, kõne ja uudisega. Mida Artur peaks tegema?',
  options: Object.entries(CHOICES42).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida Artur teeb, palju see maksab ja miks see sobib just talle. Pärast uut infot: valik …, kokku … €, alles … €.',
  minWords: 30, carry: 'artur', carryLabel: 'Minu nõuanne: Arturi amet',
}), 'Õpilane kaalub huvi, aega ja raha; ka ootamine või lühikursus enne on põhjendatud nõuanne.');
const carry42 = carryF('042', 'Tunni 43', 'Kirjuta ka, mida Artur sulle rääkis.', ['Mida ma Arturile soovitasin?', 'Palju see maksab ja palju jääb alles?', 'Millega Artur hea meelega tegeleb? Mida ta veel rääkis?', 'Minu kursus: päev, kell ja makstud summa (või miks ootan)']);
const analyse42 = stage(purpose(block('042_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb nõuanne aitab rohkem?',
  instruction: 'Kaks sõpra annavad Liinale nõu: ta tahab õppida raamatupidajaks. Kumb nõuanne aitab rohkem ja miks?',
  options: [
    { id: '1', label: '„Mine õppima, see on lahe!”' },
    { id: '2', label: '„Sa oled alati numbritest huvitunud. Päeval sa töötad, nii et sobib veebikursus. Kui raha ei jätku, alusta lühikursusega ja otsusta pärast seda.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb nõuande heaks? Kirjuta kolm asja.', minWords: 12, carry: '',
}), 'Õpilane näeb hea nõuande osi (huvi, aeg, raha, varuplaan) teisel juhul.'), 6, 18, 'Analüüsi ja kontrolli');
const ivan42 = block('042_p_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivan kardab, et on liiga vana',
  text: `Ivan kursuselt kirjutab: „Olen 50-aastane bussijuht. Tahaksin õppida inglise keelt, aga kardan, et olen liiga vana. Kas see on mõistlik?”\n\n*${NOTE}*`,
}, 'half');
const ivanTalk42 = purpose(teach({ ...B.speaking('042_p_ivan_talk', 'Nõusta Ivanit.',
  'Räägi 2 minutit, ilma paberita: mida artikkel ütleb täiskasvanud õppijate kohta, mida Ivan võiks teha ja kust alustada. Kasuta kolme tegusõna: huvituma, osalema, tegelema.',
  ['Mida artikkel ütleb?', 'Mida Ivan võiks teha?', 'Kust alustada?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Иван; на 60-й секунде: «Aga ma töötan vahetustega.» — ученик меняет совет (онлайн, записи, короткий курс).'),
'Ülekanne tunnis: artikli mõte uue inimese jaoks, ilma tabelita.');
const crit42 = criteria('042_p_criteria', [
  { name: 'Lugemine', d0: 'Ei leidnud artiklist vastuseid.', d1: 'Leidsin osa vastuseid.', d2: 'Leidsin vastused ja kasutasin artiklit nõuandes.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Arturilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin Arturi huvi, tööaja, kooli aja ja varasema kogemuse kohta.' },
  { name: 'Otsus', d0: 'Nõuannet ei ole.', d1: 'Nõuanne on, aga ilma raha või ajata.', d2: 'Nõuanne (ka ootamine) on põhjendatud huvi, aja ja rahaga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Arvutasin uuesti ja selgitasin, kas nõuanne muutub või jääb samaks.' },
  { name: 'Keel', d0: 'Tegusõnade järel on vale lõpp.', d1: 'Mõned vormid on õiged.', d2: 'Rektsioon õigesti (huvitub millest, osaleb kursusel, tegeleb millega).' },
]);
const desk42 = answersAtHome('042_t_desk', 'Arturi vastused ja võti', [
  `Artur: unistab kokaametist; töötab vahetustega (kell ${ARTUR_B.early} ja kell ${ARTUR_B.late}); kooli nädalaks saab vahetused ümber teha; on ühe suve kohvikus köögis abiks olnud.`,
  'Uudis (loe pärast kõnet): firma maksab poole IT-kursuse hinnast, kui Artur jääb veel aastaks tööle.',
  `Kokku: ${keyLine(ROWS42, 'total', { scenario: 'enne' })}; alles ${keyLine(ROWS42, 'left', { scenario: 'enne' })}. Pärast uudist I: kokku ${euro(byBranch(ROWS42, 'total', { scenario: 'uudis' }).I)}, alles ${euro(byBranch(ROWS42, 'left', { scenario: 'uudis' }).I)}.`,
  'Lugemine: 1 aja ja raha peale mõeldes saab · 2 kolm õhtut nädalas · 3 proovida köögis · 4 odavalt proovida · 5 palk.',
  'Rollivahetus (Liina): töötab kell 9–18, kaks last, ainult veebis ja pärast kella 21, säästud 300 €.',
]);
const msg42 = purpose(teach(halfOf(B.writing('042_t_msg', 'Sõnum Arturile.',
  'Kirjuta Arturile 5–7 lauset: mida sa soovitad ja miks, mida artiklis Tiina, Marek või Ljudmila tegid ja mis on varuplaan. Kasuta kolme tegusõna: huvituma, tegelema, osalema.',
  [5, 7], ['huvit', 'tegel', 'osal'], 2)),
'Проверьте rektsioon и связь с статьёй (хотя бы один человек из статьи). Любая ветка, включая O: «oota kevadeni, sest …».'),
'Ülekanne kodus: nõuanne kirjalikult, artikli tõenditega.');
const voice42 = purpose(halfOf(B.speaking('042_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Millest sa ise unistad? Mida tahaksid kunagi õppida?” Salvesta 60–90-sekundiline vastus.',
  ['Millest unistan?', 'Millega tegelen praegu?', 'Mida tahaksin õppida?'], [60, 90], 'Ma unistan … · Praegu tegelen … · Tahaksin osaleda …')),
'Rektsioon oma elu kohta; ka „ma ei tea veel” on aus vastus, kui on põhjendus.');
const TEACHER_PAGE_42 = {
  goal: 'Дать Артуру совет о новой профессии: статья (Harno R2, 5 вопросов), три пути (кок, IT, сначала короткий курс), расчёт, звонок Артуру по карточке B, новость (фирма платит половину IT-курса), совет. Грамматика: rektsioon (huvituma millest, osalema milles, tegelema millega).',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голосовое Артура, статья + вопросы → станция 4 (расчёт) → станция 5: звонок → новость → совет + полоса. Märka — подсказкой; анализ и Иван — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi mõelnud, et võiksid teist ametit õppida? Mida?»',
  plan: [
    '0–7: Meenuta — свой курс (урок 41) по памяти, сверка; одна фраза в täisminevik.',
    '7–22: Avasta — цель → голосовое Артура → варианты → статья + 5 вопросов (R2) → плюсы/минусы → первый выбор.',
    '22–30: Märka — rektsioon (-st / -s / -ga); правило по кнопке; четыре фразы о себе.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Артуру по карточке B → новость → совет с запасным → полоса.',
    '72–80: Analüüsi — какой совет Лийне лучше.',
    '80–90: Kontrolli — Иван, 2 минуты без бумаги → самооценка. Дом: сообщение Артуру, голосовое Кадри.',
  ],
  sources: [
    'R2: 1 — täiskasvanu saab uut ametit õppida, kui mõtleb aja ja raha peale · 2 — kolm õhtut nädalas pärast tööd · 3 — enne kooli proovida köögis · 4 — odavalt proovida · 5 — palk (koolitaja seda ei nimeta).',
    `Расчёт (сбережения ${SAVINGS42} € — из голосового): итого ${keyLine(ROWS42, 'total', { scenario: 'enne' })}; остаток ${keyLine(ROWS42, 'left', { scenario: 'enne' })} (у I минус: денег не хватает).`,
    `Новость: фирма платит половину IT-курса, если Артур остаётся на год → I итого ${euro(byBranch(ROWS42, 'total', { scenario: 'uudis' }).I)}, остаток ${euro(byBranch(ROWS42, 'left', { scenario: 'uudis' }).I)}; K и L не меняются.`,
    `Все ветки: K — мечта Артура (карточка B), сессионное обучение возможно (смены можно поменять), инструменты 180 €; сильный ответ ссылается на Марека («сначала попробуй на кухне») и на лето в кафе. I — после новости денег хватает, но смены ${ARTUR_B.late} каждую вторую неделю: живьём три вечера невозможно (как у Тийны — тяжело), и он остаётся на складе ещё год; подходит, если ученик обсудил это. L — дёшево проверить мечту (Людмила), потом K. O — ждать: обоснованно, если объяснено, что сначала узнать. Не спросил о сменах — «Suhtlus» максимум 1, I без учёта смен. Любая обоснованная ветка = 2 в «Otsus» и «Uus info».`,
    'Смена ролей (Лийна): магазин 9–18, двое детей, только онлайн после 21, 300 €. Иван (урок): статья — учиться не поздно; совет: короткий курс, онлайн; после «vahetustega» — записи.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Артур (карточка в ключе), потом смена ролей: Лийна. Группа 3–4: Артур + два советчика (разные пути) + наблюдатель отмечает rektsioon.',
  errors: [
    '«Ma huvitun kokandust» — ma huvitun kokandusest (huvituma + -st).',
    '«Ta osales kursust» — ta osales kursusel / projektis (osalema + kus?).',
    '«Ma tegelen arvutid» — ma tegelen arvutitega (tegelema + -ga).',
    '«Ma unistan uus amet» — ma unistan uuest ametist.',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_42 + '»',
    'Карточка B — в ключе у «Helista Arturile». Новость — после звонка.',
    'Статья, школа, цены и люди вымышлены (адаптированный текст для B1).',
    'Оценка 0/1/2 + «pole andmeid»: Lugemine · Suhtlus · Otsus · Uus info · Keel.',
  ],
};

// ==== LESSON 43 „Kursus ei vasta ootustele” — the learner's own course disappoints after two lessons; final: negotiate ==
const L43 = 'b1v7-043';
const GROUP43 = { promised: GROUP_MAX, actual: 18 };
const REFUND43 = { share: 50, foodPer: 5, foodAhead: COURSES41.C.times - 2 }; // after two lessons, three lessons are ahead
// the coordinator's card B (only if asked)
const COORD_B = { free: 2, moneyDays: 10 };
// what the learner gets back (+) if they leave before the third lesson, per course × paid without / with the discount
const ROWS43 = branchTable(COURSES41, { kuulutus: { off: 0 }, soodus: { off: ADMIN_B.off } }, (c, s, { branch }) => {
  const fee = pct(c.price, s.off);
  const paid = sum(fee, c.food);
  const food = branch === 'C' ? REFUND43.foodAhead * REFUND43.foodPer : 0;
  const back = sum(fee * REFUND43.share / 100, food);
  return { fee, paid, back, lose: sum(paid, -back) };
});
const CHOICES43 = {
  J: { name: 'Jätkan ja räägin õpetajaga' },
  V: { name: 'Vahetan rühma' },
  L: { name: 'Loobun ja küsin raha tagasi' },
  K: { name: 'Kirjutame Igoriga koos koordinaatorile' },
};
const IGOR_43 = 'Tere, Igor siin, kursuselt. Ausalt öeldes olen ma pettunud. Kuulutuses oli kirjas, et rühmas on kuni kaksteist inimest, aga meid on kaheksateist. Õpetaja on tore, aga tal ei ole aega kõigi küsimustele vastata. Rääkisin pärast tundi veel viie inimesega: nemad ei ole ka rahul. Ma mõtlen kursusest loobuda. Aga võib-olla kirjutame enne koos koordinaatorile? Mida sina arvad?';

const recall43 = purpose(B.planning('043_d_recall', 'Artur ja minu kursus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma Arturile soovitasin ja miks?', 'Millega Artur hea meelega tegeleb?', 'Mis kursusel ma ise käin (või miks ootan)?'], 1),
  'Tunni 42 nõuanne ja rektsioon korduvad; viimane rida (tund 41) on tänase tunni sisend.');
const missed43 = missed('043', 42, 'Näide: soovitasin Arturil kõigepealt minna lühikesele kokakursusele, sest ta unistab kokaametist, aga peab enne proovima. Artur tegeleb hea meelega süüa tegemise ja arvutitega. Ise käin Exceli kursusel (esmaspäeviti ja kolmapäeviti kell 17.30–19.00, maksin 96 €, soodustust ei saanud).');
const goal43 = block('043_d_goal', 'text', 'white', '', {
  heading: 'Kursus ei ole selline, nagu ootasin',
  text: `Sinu sügiskursus on alanud ja oled käinud kahes tunnis. Kursus ei ole selline, nagu ootasid: rühmas on **${GROUP43.actual} inimest**, õpetaja räägib väga kiiresti ja kõike ei jõua kaasa teha. Kolmas tund on järgmisel nädalal. Otsusta, mida teed. Kui otsustasid oodata, mängi läbi see olukord: oled käinud koos Igoriga kahes Exceli tunnis (B: ${COURSES41.B.days} kell ${COURSES41.B.start}–${COURSES41.B.end}, maksid ${euro(COURSES41.B.price)}). Loe kooli reegleid ja kuula Igorit.`,
});
const rules43 = purpose(block('043_d_rules', 'text', 'white', '', {
  heading: `Reeglid: ${SCHOOL}`,
  text: [
    `**Loobumine:** kui loobud kursusest **enne kolmandat tundi**, tagastame ${REFUND43.share} % kursuse hinnast. Hiljem raha ei tagastata.`,
    '**Toiduained:** toiduainete raha tagastame nende tundide eest, mis on veel ees.',
    '**Rühma vahetus:** tasuta, kui teises rühmas on vabu kohti.',
    '**Tagasiside:** palume saata kirjalikult koordinaatorile. Vastame kolme tööpäeva jooksul.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half'), 'Reeglid on arvutuse ja otsuse alus: tähtaeg (enne kolmandat tundi) ja mida saab tagasi.');
const igor43 = voiceChat('043_d_igor', L43, 'Igor saatis häälsõnumi.', 'Igor', 'I', 'igor-43.mp3', 27, IGOR_43,
  'Miks Igor on pettunud? Kui paljud ei ole veel rahul? Mida Igor pakub?', '21:40');
const fit43 = purpose(teach(halfOf(B.planning('043_d_fit', 'Mida teha?',
  'Arutage paaris või õpetajaga. Kirjuta iga võimaluse kohta üks pluss ja üks miinus. Mõtle ka Igori ettepanekule. Siis kirjuta, mida pead koordinaatorilt küsima.',
  ['J · pluss ja miinus', 'V · pluss ja miinus', 'L · pluss ja miinus', 'K · pluss ja miinus', 'Mida pean koordinaatorilt küsima?'], 1)),
'Один на один: обсуждаете. Важен срок: вернуть 50 % можно только до третьего занятия. Последняя строка готовит звонок координатору.'),
'Õpilane seob reeglid, Igori info ja oma olukorra; viimane rida valmistab ette kõne.');
const fitHelp43 = help('043_d_help', [
  'Mis ajani saab raha tagasi? Mis juhtub pärast kolmandat tundi?',
  'Kellega Igor veel rääkis? Miks võiks koos kirjutada?',
  'Kas rühma vahetus aitab, kui teine rühm on teisel ajal?',
], 'half');
const first43 = purpose(block('043_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa teeksid? (Hiljem võid muuta.)',
  options: Object.entries(CHOICES43).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne koordinaatori infot.');
const notice43 = block('043_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma olen rahul **õpetajaga**. · Ma ei ole rahul **rühma suurusega**.',
    '2) Igor on **kursuses** pettunud. · Ma olen kindel **oma otsuses**.',
    '3) Igor mõtleb **kursusest** loobuda. · Ma räägin **õpetajaga**.',
    'Mis küsimusele (millega? milles? millest?) iga rasvane sõna vastab? Mis määrab lõpu: „rahul”, „pettunud”, „loobuma”?',
  ].join('\n'),
}, 'half');
const rule43 = block('043_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Ka omadussõna (rahul, pettunud, kindel) nõuab kindlat lõppu.',
    '**millega? (-ga):** rahul olema, nõus olema, rääkima (kellega) — olen rahul õpetajaga.',
    '**milles? (-s):** pettunud olema, kindel olema — olen kursuses pettunud.',
    '**millest? (-st):** loobuma, rääkima (millest) — loobun kursusest, räägin probleemist.',
    'Vene keeles: *доволен учителем · разочарован в курсе · отказаться от курса*',
  ],
}, 'half');
const mine43 = purpose(B.planning('043_d_mine', 'Mida ma ütlen?', 'Kirjuta kolm lauset oma kursuse kohta.',
  ['Ma olen rahul …', 'Ma ei ole rahul …', 'Ma olen pettunud … / Ma ei taha loobuda …'], 1),
'Õpilane valmistab ette viisaka kaebuse lauseid; neid kasutab ta kõnes koordinaatoriga.');
const calc43 = purpose(block('043_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju saan tagasi, kui loobun?',
  instruction: `Arvuta oma kursuse veerg (teised võid jätta). Saan tagasi = ${REFUND43.share} % hinnast + toiduained tundide eest, mis on ees. Kaotan = makstud kokku − saan tagasi. Kõigepealt ilma soodustuseta; kui said soodustust (−${ADMIN_B.off} %), täida ka kaks viimast rida.`,
  columns: CALC41,
  rows: [
    { label: 'Kursuse hind', values: CALC41.map((id) => COURSES41[id].price), unit: '€' },
    { label: 'Toiduained kokku (makstud)', values: CALC41.map((id) => COURSES41[id].food), unit: '€' },
    { label: 'Toiduained tundide eest, mis on ees', values: CALC41.map((id) => (id === 'C' ? REFUND43.foodAhead * REFUND43.foodPer : 0)), unit: '€' },
  ],
  ask: [
    { key: 'back', label: 'Saan tagasi', answers: CALC41.map((id) => byBranch(ROWS43, 'back', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'lose', label: 'Kaotan', answers: CALC41.map((id) => byBranch(ROWS43, 'lose', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'backoff', label: 'Soodustusega: saan tagasi', answers: CALC41.map((id) => byBranch(ROWS43, 'back', { scenario: 'soodus' })[id]), unit: '€' },
    { key: 'loseoff', label: 'Soodustusega: kaotan', answers: CALC41.map((id) => byBranch(ROWS43, 'lose', { scenario: 'soodus' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, palju loobumine maksab; see on üks argument, mitte otsus.');
const calcHelp43 = help('043_p_help', [`A: 120 × ${REFUND43.share} %.`, `C: 110 × ${REFUND43.share} % + ${REFUND43.foodAhead} × ${REFUND43.foodPer} €. Makstud: 110 + 25.`, 'Soodustusega: hind × 0,9, siis sama arvutus (toiduained ei muutu).']);
const call43 = stage(purpose(teach(block('043_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista koordinaatorile.',
  instruction: 'Õpetaja annab ühele teist koordinaatori kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja koordinaator. Seejärel vahetage rollid: Igor helistab jõusaali.',
  roleA: 'Helista rahvaülikooli koordinaatorile. Selgita viisakalt, mis ei ole sinu ootustele vastanud. Küsi: **miks on rühm nii suur**, **kas teises rühmas on vabu kohti**, **kuidas ja millal saab raha tagasi**, **kas õpetaja saab materjalid ette saata**. Leppige kokku, mis edasi saab.',
  roleB: `Sa oled rahvaülikooli „Õhtu” koordinaator. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** rühm on suur, sest kaks rühma pandi kokku: teine õpetaja jäi haigeks. Igal kursusel on teine rühm (teisel päeval), seal on veel ${COORD_B.free} vaba kohta. Kui inimene loobub, kantakse raha tema kontole ${COORD_B.moneyDays} tööpäeva jooksul. Õpetaja saab tunni materjalid e-postiga ette saata, kui keegi palub.\n\n**Rollivahetus (Igor, jõusaal):** kuukaart 39 €, ostetud 5 päeva tagasi, õhtused treeningud on alati täis. Jõusaal annab raha tagasi ainult 3 päeva jooksul, aga võib kaardi üheks kuuks peatada.`,
  foundPrompt: 'Mida sa koordinaatorilt teada said? (miks suur rühm, vabad kohad, raha, materjalid)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe koordinaatori vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — координатор. Причина (две группы объединили), 2 места в другой группе, деньги за 10 рабочих дней, материалы заранее — только если спросил. Следите за вежливостью и rektsioon: rahul millega, pettunud milles.'),
'Infolünk: põhjus ja lahendused selguvad ainult küsides.'), 5, 30, 'Kasuta', 'complain');
const twist43 = block('043_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet koordinaatoriga.',
  text: '**Koordinaator kirjutab kõigile:** „Alates järgmisest nädalast jagame rühma kaheks. Uus rühm on samal päeval, aga tund aega hiljem. Kes soovib uude rühma minna, kirjutage hiljemalt reedeks.” Mida see sinu otsusele tähendab?',
});
const choice43 = purpose(block('043_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus.',
  instruction: 'Arvesta kõne ja uudisega. Mida sa teed?',
  options: Object.entries(CHOICES43).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed, millega oled rahul ja millega mitte, palju saad tagasi või kaotad ja mis ajaks pead otsustama.',
  minWords: 30, carry: 'kursus2', carryLabel: 'Minu otsus: kursus jätkub?',
}), 'Õpilane kaalub raha, aega ja kursuse kasu; ka jätkamine on põhjendatud valik.');
const carry43 = carryF('043', 'Tunni 44', 'Kirjuta ka üks hea ja üks halb asi oma kursuse kohta.', ['Mida ma otsustasin?', 'Palju saan tagasi või kaotan?', 'Mida koordinaator ütles?', 'Mis kursusel käin ja millal on järgmine tund? Kui loobusin, siis miks?', 'Üks hea asi minu kursusel', 'Üks halb asi minu kursusel']);
const analyse43 = stage(purpose(block('043_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb tagasiside aitab rohkem?',
  instruction: 'Kaks inimest kirjutavad spordiklubile. Kumb tagasiside aitab klubil midagi muuta ja miks?',
  options: [
    { id: '1', label: '„Teie klubi on kohutav. Ma ei tule enam kunagi!”' },
    { id: '2', label: '„Tere! Olen käinud teie klubis kaks kuud. Treeneritega olen väga rahul, aga õhtuti on saal liiga täis. Kas oleks võimalik lisada üks õhtune rühm? Aitäh!”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb tagasiside kasulikuks? Kirjuta kolm asja.', minWords: 12, carry: '',
}), 'Õpilane näeb viisaka tagasiside osi (kogemus, mis on hea, mis ei ole, ettepanek) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const helgi43 = block('043_p_helgi', 'text', 'white', '', {
  heading: 'Uus olukord: Helgi lapselapse ujumistrenn',
  text: `Naaber Helgi: „Mu lapselaps käib ujumas. Treener on tore, aga rühmas on 20 last ja laps ei ole kahe kuuga midagi õppinud. Kuu maksab 45 €. Kas ma peaksin ta trennist ära võtma?”\n\n*${NOTE}*`,
}, 'half');
const helgiTalk43 = purpose(teach({ ...B.speaking('043_p_helgi_talk', 'Nõusta Helgit.',
  'Räägi 2 minutit, ilma paberita: mida Helgi võiks kõigepealt küsida, kellega rääkida ja millal loobuda. Kasuta: rahul olema, pettunud olema, loobuma.',
  ['Mida küsida?', 'Kellega rääkida?', 'Millal loobuda?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Хельги; на 60-й секунде: «Treener ütles, et laupäeval on väiksem rühm, aga see maksab 60 €.» — ученик взвешивает цену и пользу.'),
'Ülekanne tunnis: teine inimene, sama oskus (rääkida enne loobumist, kaaluda raha ja kasu).');
const crit43 = criteria('043_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma raha või tähtajata.', d2: 'Otsus (ka jätkamine) on põhjendatud raha, aja ja kursuse kasuga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, mida uus info mu otsusele tähendab, ja muutsin otsust või näitasin, miks see jääb samaks.' },
  { name: 'Suhtlus', d0: 'Ei küsinud koordinaatorilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Selgitasin viisakalt, küsisin põhjuse, vabade kohtade, raha ja materjalide kohta ning leppisime kokku.' },
  { name: 'Keel', d0: 'Omadussõnade ja tegusõnade järel on vale lõpp.', d1: 'Mõned vormid on õiged.', d2: 'Rektsioon õigesti (rahul millega, pettunud milles, loobuma millest).' },
]);
const desk43 = answersAtHome('043_t_desk', 'Koordinaatori vastused ja võti', [
  `Koordinaator: kaks rühma pandi kokku, sest teine õpetaja jäi haigeks. Teises rühmas (teisel päeval) on ${COORD_B.free} vaba kohta. Raha kontole ${COORD_B.moneyDays} tööpäeva jooksul. Õpetaja saadab materjalid ette, kui palud.`,
  'Uudis (loe pärast kõnet): rühm jagatakse kaheks; uus rühm samal päeval tund aega hiljem; teata hiljemalt reedeks.',
  `Kui loobud (ilma soodustuseta): saan tagasi ${keyLine(ROWS43, 'back', { scenario: 'kuulutus' })}; kaotan ${keyLine(ROWS43, 'lose', { scenario: 'kuulutus' })}.`,
  `Kui said soodustust: saan tagasi ${keyLine(ROWS43, 'back', { scenario: 'soodus' })}; kaotan ${keyLine(ROWS43, 'lose', { scenario: 'soodus' })}.`,
  'Rollivahetus (Igor): jõusaal ei anna raha tagasi (5 päeva > 3 päeva), aga võib kaardi üheks kuuks peatada.',
]);
const mail43 = purpose(teach(halfOf(B.examWriting('043_t_mail', 'Kiri koordinaatorile.',
  'Kirjuta koordinaatorile umbes 50 sõna. Kirjuta kõigist neljast punktist.', 'teade', {
    situation: 'Sa rääkisid koordinaatoriga telefonis. Nüüd kirjutad oma otsusest. Kui jätkad samas rühmas, kirjuta, mida palud õpetajalt.',
    points: ['kes sa oled ja mis kursusel käid', 'millega oled rahul ja millega mitte', 'mida sa otsustasid', 'mida sa palud'],
    words: [40, 60], opening: 'Tere!', closing: '',
  })), 'W1: все 4 пункта; вежливо; rektsioon (rahul millega, pettunud milles); одна фраза в täisminevik («olen käinud kahes tunnis»).'),
'Kodune kirjutamine: kokkulepe läheb kirjalikult edasi.');
const voice43 = purpose(halfOf(B.speaking('043_t_voice', 'Häälsõnum Igorile.',
  'Igor küsib: „Mis sa otsustasid? Kas kirjutame koos?” Vasta 60–90 sekundiga: mida koordinaator ütles, mida sa otsustasid ja mida Igorile soovitad.',
  ['Mida koordinaator ütles?', 'Mida otsustasin?', 'Mida soovitan Igorile?'], [60, 90], 'Koordinaator ütles, et … · Ma olen rahul … · Ma loobun / ei loobu …')),
'Iga haru saab vastata: ka „jään samasse rühma, sest …”.');
const TEACHER_PAGE_43 = {
  goal: 'Свой курс не оправдал ожиданий (18 человек вместо 12, быстро): правила школы, голосовое Игоря, расчёт возврата, звонок координатору по карточке B, новость (группу делят), решение. Грамматика: rektsioon прилагательных и глаголов (rahul millega, pettunud milles, loobuma millest).',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, правила, голосовое → станция 4 (расчёт) → станция 5: звонок → новость → решение + полоса. Märka — подсказкой; анализ и Хельги — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi millestki loobunud, sest see ei vastanud ootustele?»',
  plan: [
    '0–7: Meenuta — совет Артуру (урок 42) и свой курс (урок 41) по памяти, сверка.',
    '7–22: Avasta — цель → правила → голосовое Игоря → плюсы/минусы J, V, L, K → первый выбор. Ветка O из урока 41: «ходишь с Игорем на Excel (B)».',
    '22–30: Märka — rahul millega, pettunud milles, loobuma millest; правило по кнопке; три фразы о своём курсе.',
    '30–42: Harjuta — расчёт (ключ ниже), только столбец своего курса.',
    '42–72: Kasuta — звонок координатору по карточке B → новость → решение с запасным → полоса.',
    '72–80: Analüüsi — какой отзыв в спортклуб полезнее.',
    '80–90: Kontrolli — Хельги, 2 минуты без бумаги → самооценка. Дом: письмо координатору, голосовое Игорю.',
  ],
  sources: [
    `Возврат до третьего занятия: ${REFUND43.share} % цены + продукты за оставшиеся ${REFUND43.foodAhead} занятия (только C, ${REFUND43.foodPer} € за раз). Без скидки: получу ${keyLine(ROWS43, 'back', { scenario: 'kuulutus' })}; теряю ${keyLine(ROWS43, 'lose', { scenario: 'kuulutus' })}. Со скидкой (урок 41): получу ${keyLine(ROWS43, 'back', { scenario: 'soodus' })}; теряю ${keyLine(ROWS43, 'lose', { scenario: 'soodus' })}.`,
    `Карточка B: две группы объединили (второй учитель заболел); в другой группе (другой день) ${COORD_B.free} места; деньги за ${COORD_B.moneyDays} рабочих дней; материалы заранее по просьбе.`,
    'Все ветки после новости (группу делят, новая группа на час позже): J — проблема размера решается, если остаёшься: сильный ответ — «прошу материалы заранее» (карточка B). V — новая группа на час позже: A — после урока 41 обычно суббота 10.00–11.30 → 11.00–12.30 (кто остался во вторнике — 19.00–20.30), B 18.30–20.00 (запас больше — плюс), C 19.00–22.00 (поздно) — или другая группа в другой день (2 места). L — срок «до третьего занятия»; после новости можно остаться, но обоснованный отказ тоже = 2. K — письмо вместе с Игорем: вежливо, с предложением; после новости письмо может быть благодарностью + просьбой. Не спросил о причинах и местах — «Suhtlus» максимум 1.',
    'Смена ролей (Игорь, спортзал): 39 €, куплено 5 дней назад, возврат только 3 дня → денег нет, но можно заморозить карту на месяц. Хельги: сначала поговорить с тренером; суббота 60 € — меньше группа.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — координатор (карточка в ключе), потом смена ролей: Игорь звонит в спортзал. Группа: два ученика с разными курсами звонят одному координатору; наблюдатель отмечает вежливые формы.',
  errors: [
    '«Ma olen rahul õpetaja» — ma olen rahul õpetajaga (rahul + -ga).',
    '«Ma olen pettunud kursusega» — ma olen kursuses pettunud (pettunud + -s).',
    '«Ma loobun kursust» — ma loobun kursusest (loobuma + -st).',
    '«Ma tahan raha tagasi kohe!» — Kas ma saaksin raha tagasi? (вежливая просьба, модуль 1).',
  ],
  notes: [
    'Голос Игоря (текст): «' + IGOR_43 + '»',
    'Карточка B — в ключе у «Helista koordinaatorile». Новость — после звонка.',
    'Школа, правила и цены вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 44 „Kiri Kadrile” — read Kadri's letter (W2b model), advise her what to learn; home: the letter ==========
const L44 = 'b1v7-044';
const OPTIONS44 = {
  H: { name: 'Hispaania keel algajatele', where: SCHOOL, days: 'teisipäeviti ja neljapäeviti', time: '18.00–19.30', price: 150, times: 12, len: 1.5 },
  J: { name: 'Jooga algajatele', where: 'spordiklubi Tasakaal', days: 'esmaspäeviti ja kolmapäeviti', time: '19.00–20.00', price: 45, times: 8, len: 1 },
};
const CHOICES44 = { ...Object.fromEntries(Object.entries(OPTIONS44).map(([id, o]) => [id, { name: o.name }])), M: { name: 'Minu sügiskursus (järgmine kord)' }, O: { name: 'Oota kevadeni' } };
// Kadri's card B (only if asked)
const KADRI_B = { tueUntil: '19.00', spend: 150 };
const ROWS44 = branchTable(OPTIONS44, { enne: { firm: false }, uudis: { firm: true } }, (o, s, { branch }) => {
  const hours = o.times * o.len;
  const pay = s.firm && branch === 'H' ? 0 : o.price;
  return { hours, perHour: perHour(o.price, hours), pay };
});
const CALC44 = Object.keys(OPTIONS44);
const LETTER44 = [
  'Tere!',
  'Kuidas sul läheb? Mul on tööl praegu väga kiire, aga õhtuti on igav. Kuulsin Marilt, et sa alustasid sügisel üht kursust. Tubli!',
  'Mina olen ka mõelnud, et peaksin midagi õppima hakkama. Mind huvitavad kaks asja: hispaania keel ja jooga. Hispaania keelt olen kunagi natuke õppinud, aga see oli ammu. Joogat ei ole ma kunagi proovinud.',
  'Kirjuta mulle, kuidas sinu kursus on läinud. Mis sulle meeldib ja mis mitte? Ja mida sa mulle soovitaksid?',
  'Ootan su kirja!',
  'Kadri',
];

const recall44 = purpose(B.planning('044_d_recall', 'Minu kursus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma oma kursusega otsustasin?', 'Üks asi, millega olen rahul', 'Üks asi, millega ei ole rahul'], 1),
  'Tunni 43 otsus ja kogemus on tänase kirja sisu (Kadri küsib just seda).');
const missed44 = missed('044', 43, 'Näide: jätkasin Exceli kursusel, aga läksin uude, väiksemasse rühmasse. Olen rahul õpetajaga, sest ta saadab materjalid ette. Ei ole rahul sellega, et tund lõpeb nüüd hiljem.');
const goal44 = block('044_d_goal', 'text', 'white', '', {
  heading: 'Kadri kirjutas sulle',
  text: 'Sinu sõbranna Kadri tahab ka midagi õppida ja küsib sinult nõu. Loe tema kirja ja vaata tema kahte võimalust. Siis helista talle ja aita valida. Kodus kirjutad talle vastuse.',
});
const letter44 = purpose(B.reading('044_d_letter', 'Loe Kadri kirja.', 'Loe kiri läbi ja vasta lühidalt.', 'Kiri Kadrilt', LETTER44.join('\n\n'), [
  ['Miks Kadri tahab midagi õppida?', 'õhtuti on igav'],
  ['Mis Kadrit huvitab?', 'hispaania keel ja jooga'],
  ['Mida Kadri on varem proovinud ja mida mitte?', 'hispaania keelt on natuke õppinud; joogat ei ole proovinud'],
  ['Mida Kadri sinult küsib? Kirjuta kolm asja.', 'kuidas kursus on läinud; mis meeldib ja mis mitte; mida soovitad'],
  ['Kuidas Kadri kirja alustab ja lõpetab?', 'Tere! · Ootan su kirja! Kadri'],
]), 'W2b näidis: isiklik kiri (tervitus, sissejuhatus, küsimused, lõpetus); Kadri küsimused on kodukirja sisupunktid.');
const options44 = purpose(block('044_d_options', 'text', 'white', '', {
  heading: 'Kadri kaks võimalust',
  text: [
    ...CALC44.map((id) => { const o = OPTIONS44[id]; return `**${id} · ${o.name}** — ${o.where}, ${o.days} kell ${o.time}. ${id === 'J' ? `Kuukaart ${euro(o.price)} (${o.times} korda kuus)` : `${o.times} korda, ${euro(o.price)}`}.`; }),
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half'), 'Kaks võimalust on arvutuse ja nõuande alus; Kadri kaart B ja uudis muudavad, mis sobib.');
const fit44 = purpose(teach(halfOf(B.planning('044_d_fit', 'Mis sobib Kadrile?',
  'Arutage paaris või õpetajaga. Kirjuta H ja J kohta pluss ja miinus. Mõtle Kadri kirjale. Siis kirjuta, mida pead Kadrilt küsima.',
  ['H · pluss ja miinus', 'J · pluss ja miinus', 'Kas soovitaksin talle oma sügiskursust? Miks?', 'Mida pean Kadrilt küsima?'], 1)),
'Один на один: обсуждаете. Пока неизвестно, когда Кадри работает и сколько может тратить — это даст звонок.'),
'Õpilane seob Kadri kirja ja võimalused; viimane rida valmistab ette kõne.');
const fitHelp44 = help('044_d_help', [
  'Kadri kirjutab, et hispaania keelt on ta kunagi õppinud. Kas see on pluss?',
  'Joogat pole Kadri kunagi proovinud. Kas algajate rühm sobib?',
  'Mis päevadel on H ja J? Kas tead, millal Kadri töötab?',
], 'half');
const first44 = purpose(block('044_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa Kadrile soovitaksid? (Hiljem võid muuta.)',
  options: Object.entries(CHOICES44).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne Kadri infot.');
const notice44 = block('044_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Mind huvitab** hispaania keel. · **Ma huvitun** hispaania keelest.',
    '2) **Mulle meeldib** jooga. · **Ma tegelen** joogaga.',
    '3) Leia Kadri kirjast: tervitus, kolm küsimust, lõpetus.',
    'Kus on tegija „ma”, kus „mind / mulle”? Kuidas see muudab sõna „hispaania keel” lõppu?',
  ].join('\n'),
}, 'half');
const rule44 = block('044_d_rule', 'hints', 'white', '', {
  title: 'Reegel ja kirja plaan, kui vaja.',
  steps: [
    '**Mind huvitab** + nimetav: mind huvitab jooga. · **Ma huvitun** + -st: ma huvitun joogast.',
    '**Mulle meeldib** + nimetav või da-tegevusnimi: mulle meeldib jooga, mulle meeldib joosta. · **Ma tegelen** + -ga: tegelen joogaga.',
    'Kirja plaan (~100 sõna): tervitus → 1–2 lauset sissejuhatuseks → vastus igale küsimusele (oma lõik) → küsimus sõbrale → lõpetus („Kallistades”, „Sinu …”).',
    'Vene keeles: *меня интересует испанский · я интересуюсь испанским*',
  ],
}, 'half');
const mine44 = purpose(B.planning('044_d_mine', 'Minu kirja plaan.', 'Kirjuta märksõnadega, mida vastad Kadri küsimustele.',
  ['Kuidas mu kursus on läinud? (olen käinud …)', 'Mis meeldib, mis mitte?', 'Mida soovitan Kadrile (esialgu)?', 'Mida küsin Kadrilt?'], 1),
'Kodukirja plaan: õpilane kasutab tunni 43 kogemust; soovitus täpsustub pärast kõnet ja uudist.');
const calc44 = purpose(block('044_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis on odavam tunni kohta?',
  instruction: 'Tunde kokku = kordi × ühe korra pikkus. Ühe tunni hind = hind : tunde kokku (kaks kohta pärast koma). J: arvuta üks kuu.',
  columns: CALC44,
  rows: [
    { label: 'Hind (J: üks kuu)', values: CALC44.map((id) => OPTIONS44[id].price), unit: '€' },
    { label: 'Kordi', values: CALC44.map((id) => OPTIONS44[id].times), unit: '' },
    { label: 'Üks kord (tundi)', values: CALC44.map((id) => OPTIONS44[id].len), unit: 'h' },
  ],
  ask: [
    { key: 'hours', label: 'Tunde kokku', answers: CALC44.map((id) => byBranch(ROWS44, 'hours', { scenario: 'enne' })[id]), unit: 'h' },
    { key: 'perhour', label: 'Ühe tunni hind', answers: CALC44.map((id) => byBranch(ROWS44, 'perHour', { scenario: 'enne' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane võrdleb kahte eri hinnaga pakkumist tunni hinna järgi.');
const calcHelp44 = help('044_p_help', ['H: 12 × 1,5 tundi.', 'H tunni hind: 150 : 18.', 'J tunni hind: 45 : 8.']);
const call44 = stage(purpose(teach(block('044_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Kadrile.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Seejärel vahetage rollid: Mari küsib sinult nõu.',
  roleA: 'Helista Kadrile. Räägi lühidalt oma kursusest (olen käinud …). Küsi: **mis päevadel ja mis kellani ta töötab**, **miks ta tahab hispaania keelt õppida**, **kui palju ta praegu liigub ja millist sporti on varem teinud**, **palju ta saab kursusele kulutada**. Siis anna nõu.',
  roleB: `Sa oled Kadri. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** teisipäeviti oled tööl kella ${KADRI_B.tueUntil}-ni, teistel päevadel kella 17-ni. Kevadel sõidad kaheks nädalaks Hispaaniasse ja tahaksid seal natuke rääkida. Tööl istud terve päeva arvuti taga, liikumist on vähe. Sporti oled kunagi teinud: koolis käisid võrkpallis. Kursusele saad kulutada kuni ${KADRI_B.spend} €.\n\n**Rollivahetus (Mari):** tahab õppida kitarri või laulmist, vaba on ainult pühapäeviti, raha 80 €. Laulnud on ta lapsena kooris.`,
  foundPrompt: 'Mida sa Kadrilt teada said? (töö, põhjus, sport, raha)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кадри. Вторник до 19.00 (H по вторникам в 18.00 — не успевает), поездка в Испанию, сидячая работа, бюджет до 150 € — только если спросил. Следите: ученик рассказывает о своём курсе в täisminevik.'),
'Infolünk: Kadri tööaeg ja põhjused selguvad ainult küsides — need muudavad nõuannet.'), 5, 30, 'Kasuta', 'advise');
const twist44 = block('044_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet Kadriga.',
  text: '**Kadri kirjutab:** „Rääkisin ülemusega. Firma maksab keelekursuse eest, aga spordi eest mitte. Teisipäeviti pean ikka kella seitsmeni tööl olema.” Mida see sinu nõuandele tähendab?',
});
const choice44 = purpose(block('044_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu nõuanne Kadrile.',
  instruction: 'Arvesta kirja, kõne ja uudisega. Mida Kadri võiks õppida?',
  options: Object.entries(CHOICES44).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida Kadri võiks õppida, millal, palju see talle maksab ja miks see sobib just talle.',
  minWords: 30, carry: 'kadri', carryLabel: 'Minu nõuanne: Kadri kursus',
}), 'Õpilane kaalub aega, raha ja Kadri põhjust; iga põhjendatud nõuanne on hea.');
const carry44 = carryF('044', 'Tunni 45', 'Kirjuta ka, mida oma kursuse kohta Kadrile kirjutad.', ['Mida ma Kadrile soovitasin?', 'Mida Kadri rääkis (töö, põhjus, raha)?', 'Minu sügiskursus: mis, millal, kas jätkan?', 'Minu kursus: üks hea asi', 'Minu kursus: üks halb asi']);
const analyse44 = stage(purpose(block('044_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kiri vastab ülesandele?',
  instruction: 'Liina küsis sõbralt kirjas: „Kuidas jõusaal on? Mida sa mulle soovitad?” Kumb vastus on parem kiri ja miks?',
  options: [
    { id: '1', label: '„Jah, käin jõusaalis. Tšau!”' },
    { id: '2', label: '„Tere, Liina! Aitäh kirja eest! Olen nüüd kaks kuud jõusaalis käinud. Treenerid on head, aga õhtuti on saal täis. Sulle soovitaksin hommikust rühma, sest sa ärkad ju vara. Kas tuleksid laupäeval minuga proovima? Kallistades, Mari”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on heas kirjas? Kirjuta neli osa.', minWords: 12, carry: '',
}), 'Õpilane näeb W2b kirja osi (tervitus, vastused igale küsimusele, küsimus sõbrale, lõpetus) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const igor44 = block('044_p_igor', 'text', 'white', '', {
  heading: 'Uus olukord: Igor küsib sinu kogemust',
  text: `Igor kursuselt küsib: „Kas sa oled kunagi olnud kursusel, mis sulle üldse ei meeldinud? Mida sa siis tegid?”\n\n*${NOTE}*`,
}, 'half');
const igorTalk44 = purpose(teach({ ...B.speaking('044_p_igor_talk', 'Räägi oma kogemusest.',
  'Räägi 2 minutit, ilma paberita: mis kursus see oli, mis ei meeldinud, mida tegid ja mida sellest õppisid. Kui sellist kogemust ei ole, räägi kursusest, mis meeldis.',
  ['Mis kursus?', 'Mis ei meeldinud?', 'Mida õppisin?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Игорь; на 60-й секунде: «Kas sa soovitaksid seda kursust teistele?» — ученик отвечает с причиной. Считайте формы täisminevik и lihtminevik.'),
'Ülekanne tunnis: oma kogemus suuliselt — see on kodukirja materjal.');
const crit44 = criteria('044_p_criteria', [
  { name: 'Lugemine', d0: 'Ei leidnud Kadri küsimusi.', d1: 'Leidsin osa küsimusi.', d2: 'Leidsin kirjast kõik kolm küsimust ja kirja osad.' },
  { name: 'Otsus', d0: 'Nõuannet ei ole.', d1: 'Nõuanne on, aga ilma aja või rahata.', d2: 'Nõuanne (ka ootamine) on põhjendatud Kadri aja, raha ja põhjusega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, mida uus info nõuandele tähendab, ja muutsin nõuannet või näitasin, miks see jääb samaks.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Rääkisin oma kursusest ja küsisin Kadri töö, põhjuse, spordi ja raha kohta.' },
  { name: 'Keel', d0: 'Vormid on sageli valed.', d1: 'Mõned vormid on õiged.', d2: '„Mind huvitab” ja „ma huvitun …-st” õigesti; kogemus täisminevikus.' },
]);
const desk44 = answersAtHome('044_t_desk', 'Kadri vastused ja võti', [
  `Kadri: teisipäeviti tööl kella ${KADRI_B.tueUntil}-ni, teistel päevadel kella 17-ni; kevadel sõidab kaheks nädalaks Hispaaniasse; istub terve päeva; koolis käis võrkpallis; saab kulutada kuni ${KADRI_B.spend} €.`,
  'Uudis (loe pärast kõnet): firma maksab keelekursuse, mitte spordi eest; teisipäeviti on Kadri tööl kella 19.00-ni.',
  `Tunde kokku: ${keyLine(ROWS44, 'hours', { scenario: 'enne', format: (n) => `${num(n)} h` })}. Ühe tunni hind: ${keyLine(ROWS44, 'perHour', { scenario: 'enne' })}. Pärast uudist maksab Kadri ise: ${keyLine(ROWS44, 'pay', { scenario: 'uudis' })} (J kuus).`,
  'Kiri: Kadri tahab õppida, sest õhtuti on igav; huvitavad hispaania keel ja jooga; hispaania keelt on natuke õppinud, joogat pole proovinud; küsib kolme asja.',
  'Rollivahetus (Mari): kitarr või laulmine, ainult pühapäeviti, 80 €, laulis lapsena kooris.',
]);
const letterHome44 = purpose(teach(B.examWriting('044_t_letter', 'Kiri Kadrile.',
  'Kirjuta Kadrile umbes 100 sõna. Vasta kõigile tema küsimustele.', 'kiri', {
    situation: 'Kadri kirjutas sulle (tunni 44 esimene leht). Vasta talle isikliku kirjaga. Kasuta oma kirja plaani (tund 44, 1. leht). Kui sa kursusel ei käi, kirjuta, miks ootad ja mida oled varem õppinud.',
    points: ['kuidas sinu kursus on läinud (olen käinud …)', 'mis sulle meeldib ja mis mitte', 'mida soovitad Kadrile ja miks', 'küsi Kadrilt midagi'],
    words: [90, 110], opening: 'Tere, Kadri!', closing: 'Kallistades',
  }), 'W2b: 4 пункта, ~100 слов, обращение и завершение. Проверьте täisminevik (опыт), rektsioon (huvitun millest, olen rahul millega) и совет с причиной.'),
'Harno W2b: isiklik kiri näidise (Kadri kiri) ja plaani järgi.');
const TEACHER_PAGE_44 = {
  goal: 'Письмо Кадри: прочитать её письмо (образец W2b), два варианта (испанский, йога), расчёт цены часа, звонок Кадри по карточке B, новость (фирма платит за язык; вторник до 19), совет; дома — личное письмо ~100 слов. Грамматика: mind huvitab + nimetav ↔ ma huvitun + -st.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → письмо Кадри + вопросы, варианты → станция 4 (расчёт) → станция 5: звонок → новость → совет + полоса. Märka — подсказкой; анализ и Игорь — дома. Письмо — дома в любом случае.',
  hook: 'Без подсказки: «Millal sa viimati kirjutasid sõbrale pika kirja?»',
  plan: [
    '0–7: Meenuta — решение по своему курсу (урок 43) по памяти, сверка.',
    '7–22: Avasta — цель → письмо Кадри + 5 вопросов → варианты → плюсы/минусы → первый выбор.',
    '22–30: Märka — mind huvitab / ma huvitun; части письма; план своего письма.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Кадри по карточке B → новость → совет с запасным → полоса.',
    '72–80: Analüüsi — какое письмо лучше отвечает на задание.',
    '80–90: Kontrolli — Игорь, 2 минуты без бумаги → самооценка. Дом: письмо Кадри (W2b).',
  ],
  sources: [
    `Расчёт: часов ${keyLine(ROWS44, 'hours', { scenario: 'enne', format: (n) => `${num(n)} h` })}; цена часа ${keyLine(ROWS44, 'perHour', { scenario: 'enne' })}. После новости Кадри платит сама: ${keyLine(ROWS44, 'pay', { scenario: 'uudis' })} (J — в месяц).`,
    `Карточка B: вторник до ${KADRI_B.tueUntil} (H по вторникам и четвергам в 18.00 — каждый вторник пропускает), другие дни до 17; весной Испания (мотивация для H); сидячая работа (плюс для J); бюджет до ${KADRI_B.spend} €.`,
    'Все ветки: H — после новости бесплатно и мотивация (Испания), но вторники: сильный ответ — «спроси, можно ли по вторникам уходить раньше» или «пропуски по вторникам — учи по материалам». J — сидячая работа, дни подходят (пн/ср 19.00), 45 € в месяц сама. M — посоветовать свой осенний курс на следующий раз (объяснить, почему да/нет, даже если сам отказался). O — подождать до весны: обоснованно с причиной. Не выяснил рабочий график Кадри — «Suhtlus» максимум 1; «Otsus» оценивается по выполнимости совета с учётом полученной информации.',
    'Письмо: 1 — õhtuti on igav · 2 — hispaania keel ja jooga · 3 — hispaania keelt natuke õppinud, joogat pole proovinud · 4 — kuidas kursus on läinud; mis meeldib / ei meeldi; mida soovitad · 5 — «Tere!» … «Ootan su kirja! Kadri». Смена ролей (Мари): гитара или пение, только воскресенье, 80 €, пела в хоре.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Кадри (карточка в ключе), потом смена ролей: Мари. Группа: двое советуют по-разному, Кадри выбирает и объясняет.',
  errors: [
    '«Mind huvitab hispaania keelest» — mind huvitab hispaania keel (nimetav).',
    '«Ma huvitun jooga» — ma huvitun joogast (-st).',
    '«Mulle meeldib joogat» — mulle meeldib jooga.',
    'Письмо без обращения или без вопроса другу — W2b: все части обязательны.',
  ],
  notes: [
    'Письмо Кадри — на первом листе (чтение). Голосового сообщения в этом уроке нет.',
    'Карточка B — в ключе у «Helista Kadrile». Новость — после звонка.',
    'Школы, цены и люди вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Lugemine · Otsus · Uus info · Suhtlus · Keel. Письмо дома — по 4 пунктам W2b.',
  ],
};

// ==== LESSON 45 „Minu järgmine samm” — module defence: choose the spring course from the autumn's experience ==========
const L45 = 'b1v7-045';
const TODAY45 = '2027-12-06'; // Monday
const BUDGET45 = 180;
const NEWS45 = { washer: 300, jan: 100, mar: 80 }; // after the news: at most 100 € in January and 80 € in March
const COURSES45 = {
  J: { name: 'Minu sügiskursuse 2. tase', note: 'sama päev ja kellaaeg nagu sügisel', times: 10, price: 130 },
  E: { name: 'Eesti keel: B1 eksamiks', note: 'esmaspäeviti ja kolmapäeviti kell 18.00–19.30', times: 16, price: 160 },
  U: { name: 'Uus huviala: keraamika', note: 'laupäeviti kell 11.00–14.00', times: 4, price: 80 },
};
const CHOICES45 = { ...Object.fromEntries(Object.entries(COURSES45).map(([id, c]) => [id, { name: c.name }])), P: { name: 'Teen kevadel pausi' } };
// the coordinator's card B (only if asked)
const COORD45_B = { returning: 15, parts: 2, ceramicsFree: 2, test: '2028-01-05', testAt: '18.00' };
const ROWS45 = branchTable(COURSES45, { kuulutus: { off: 0 }, soodus: { off: COORD45_B.returning } }, (c, s) => {
  const total = pct(c.price, s.off);
  const part = Math.round((total / COORD45_B.parts) * 100) / 100;
  return { total, left: sum(BUDGET45, -total), part, partsOk: part <= NEWS45.jan && part <= NEWS45.mar ? 1 : 0, onceOk: total <= NEWS45.jan ? 1 : 0, perTime: perHour(total, c.times) };
});
const CALC45 = Object.keys(COURSES45);
const okList = (field, scenario) => ROWS45.filter((r) => r.scenario === scenario && r[field]).map((r) => r.branch).join(', ') || '—';
const SPRING45 = [
  `Registreerimine kevadkursustele algab 1. detsembril ja lõpeb 7. jaanuaril. Kõik kursused algavad 10. jaanuari nädalal.`,
  'Teisele tasemele saad minna, kui oled käinud esimesel tasemel või teed tasemetesti. Eesti keele kursusele tuleb enne teha lühike tasemetest. Kui kursusele registreerub vähem kui kuus inimest, kursus ei toimu ja raha tagastatakse. Tunnistuse saab, kui oled osalenud vähemalt 80 % tundides.',
];
const MARI_45 = 'Tere! Kuulsin, et sa valid kevadeks uut kursust. Mina olen nüüd kolm kursust läbinud ja ühe asja olen selgeks saanud: ära vali ainult hinna järgi. Mõtle, mis sind sügisel aitas ja mis segas. Kui tahad eksamit teha, siis mõtle ka sellele, kui palju sul nädalas aega on. Ja ära unusta koolilt küsida, mis võimalusi neil on!';

const recall45 = purpose(B.planning('045_d_recall', 'Minu sügis.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmiste tundide märkmetega.',
  ['Mis kursusel ma sügisel käisin (või miks ootasin)?', 'Mis mind aitas ja mis segas?', 'Mida ma Kadrile soovitasin?'], 1),
  'Kogu mooduli otsused (41, 43, 44) on kaitse materjal: õpilane valib oma kogemuse põhjal.');
const missed45 = missed('045', 44, 'Näide: sügisel käisin Exceli kursusel (esmaspäeviti ja kolmapäeviti kell 17.30–19.00) ja lõpetasin selle. Aitas see, et õpetaja saatis materjalid ette; segas suur rühm. Kadrile soovitasin joogat, sest teisipäeviti on ta tööl kella 19.00-ni.');
const goal45 = block('045_d_goal', 'text', 'white', '', {
  heading: 'Minu järgmine samm',
  text: `Mooduli kaitse. Täna on esmaspäev, ${estDate(TODAY45)}. Vali kevadeks kursus oma sügisese kogemuse põhjal. Kursuse jaoks on sul **${euro(BUDGET45)}**. Kõigepealt loe kooli teadet ja kontrolli oma lugemist. Siis vaata kursusi, kuula Marit, helista kooli ja kaitse oma valikut.`,
});
const spring45 = purpose(block('045_d_spring', 'text', 'white', '', {
  heading: `Kevad 2028: ${SCHOOL}`,
  text: [...SPRING45, ...CALC45.map((id) => { const c = COURSES45[id]; return `**${id} · ${c.name}** — ${c.note}, ${c.times} korda, ${euro(c.price)}.`; }), `*${NOTE}*`].join('\n\n'),
}, 'half'), 'Kooli teade on lugemise kontroll ja otsuse alus (tähtajad, test, tunnistus, hinnad).');
const read45 = purpose(teach(halfOf(B.truefalse('045_d_read', 'Kas see on õige?', 'Loe kooli teadet. Märgi, kas lause on õige või vale.', [
  ['Kursusele saab registreeruda ka jaanuaris.', true],
  ['Eesti keele kursusele võib minna ilma testita.', false],
  ['Kui inimesi on liiga vähe, saad raha tagasi.', true],
  ['Tunnistuse saab iga õppija, kes on registreerunud.', false],
  ['Kõik kevadkursused algavad samal nädalal.', true],
])), 'Проверка чтения модуля: 5 утверждений, ключевые слова (7. jaanuaril, tasemetest, vähem kui kuus, 80 %).'),
'Lugemise kontroll (R): õpilane leiab teatest kuupäevad ja tingimused.');
const mari45 = voiceChat('045_d_mari', L45, 'Mari saatis häälsõnumi.', 'Mari', 'M', 'mari-45.mp3', 22, MARI_45,
  'Mida Mari soovitab, kui valid kursust? Millele mõelda, kui tahad eksamit teha?', '18:45');
const check45 = purpose(teach(halfOf(B.planning('045_d_check', 'Mis sobib mulle?',
  'Arutage paaris või õpetajaga. Kirjuta iga kursuse kohta pluss ja miinus. Kasuta oma sügise kogemust ja Mari nõuannet.',
  ['J · pluss ja miinus', 'E · pluss ja miinus', 'U · pluss ja miinus', 'Mida pean koolilt küsima?'], 1)),
'Один на один: обсуждаете. Сильный ответ опирается на полосы уроков 41 и 43 («что помогало / мешало»).'),
'Õpilane seob oma kogemuse ja uued võimalused; viimane rida valmistab ette kõne.');
const checkHelp45 = help('045_d_help', [
  'Mis sind sügisel aitas? Kas see on ka uuel kursusel olemas?',
  'Mille järgi soovitab Mari kursust valida?',
  'Kui tahad eksamit teha, mitu tundi nädalas sul on?',
], 'half');
const first45 = purpose(block('045_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa kevadel õpiksid? (Hiljem võid muuta.)',
  options: Object.entries(CHOICES45).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kooli infot.');
const notice45 = block('045_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Sügisel **käisin** kursusel. · **Olen käinud** kahel kursusel.',
    '2) **Olen huvitunud** keraamikast. · **Mind huvitab** keraamika.',
    '3) **Osalesin** kõigis tundides. · **Loobusin** kursusest.',
    'Mis lauses on kindel aeg? Mis tegusõna nõuab -st, mis -s? Kasuta kõiki kaitses.',
  ].join('\n'),
}, 'half');
const rule45 = block('045_d_rule', 'hints', 'white', '', {
  title: 'Mooduli kordamine, kui vaja.',
  steps: [
    'Kogemus: olen käinud / pole kunagi proovinud. Kindel aeg: sügisel käisin, eelmisel kuul loobusin.',
    '-st: huvituma, unistama, loobuma, sõltuma · -s: pettunud olema (milles?) · kus?: osalema (kursusel, projektis) · -ga: tegelema, rahul olema.',
    'Mind huvitab + nimetav · Ma huvitun + -st.',
    'Kaitse plaan: mida õppisin → mis aitas ja mis segas → mida valin → palju maksab → miks.',
  ],
}, 'half');
const calc45 = purpose(block('045_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju kevadkursus maksab?',
  instruction: `Alles jääb = ${BUDGET45} € − hind. Ühe korra hind = hind : kordi (kaks kohta pärast koma).`,
  columns: CALC45,
  rows: [
    { label: 'Hind', values: CALC45.map((id) => COURSES45[id].price), unit: '€' },
    { label: 'Kordi', values: CALC45.map((id) => COURSES45[id].times), unit: '' },
  ],
  ask: [
    { key: 'left', label: 'Alles jääb', answers: CALC45.map((id) => byBranch(ROWS45, 'left', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'pertime', label: 'Ühe korra hind', answers: CALC45.map((id) => byBranch(ROWS45, 'perTime', { scenario: 'kuulutus' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab kolm kursust; kooli info ja uudis muudavad, mis on võimalik.');
const calcHelp45 = help('045_p_help', [`Alles jääb: ${BUDGET45} − hind.`, 'J: 130 : 10; E: 160 : 16; U: 80 : 4.']);
const call45 = stage(purpose(teach(block('045_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista kooli.',
  instruction: 'Vestlus 3–4 minutit. Õpetaja annab ühele teist koordinaatori kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja koordinaator. Seejärel vahetage rollid: Kadri küsib hispaania keele kohta.',
  roleA: 'Helista rahvaülikooli. Ütle, mida sügisel õppisid ja mida tahad kevadel. Küsi: **kas varasemale õppijale on soodustust**, **kas saab maksta osade kaupa**, **kas kursusel on veel vabu kohti**, **millal on eesti keele kursuse test**. Leppige kokku: mis kursus ja kuidas maksad.',
  roleB: `Sa oled rahvaülikooli „Õhtu” koordinaator. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** varasem õppija saab kõigilt kursustelt ${COORD45_B.returning} % soodustust — ka see, kes kursuse katkestas. Kursuse eest võib maksta ${COORD45_B.parts} osas: pool jaanuaris, pool märtsis. Keraamikas on jäänud ainult ${COORD45_B.ceramicsFree} vaba kohta. Eesti keele tasemetest on ${estDate(COORD45_B.test, { case: 'l' })} kell ${COORD45_B.testAt}, see on tasuta.\n\n**Rollivahetus:** nüüd helistab Kadri. Ta tahab teada, kas hispaania keelel on ka laupäevane rühm. Vastus: jah, laupäeviti kell 10.00–11.30, hind sama.`,
  foundPrompt: 'Mida sa koolist teada said? (soodustus, osamaksed, vabad kohad, test)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe koordinaatori vastuseid töölehelt „Kodus”.',
}), 'Мини-S2: ученик рассказывает о своём опыте (täisminevik) и уточняет. Скидка 15 % для старых учеников, оплата в 2 части, 2 места на керамике, тест 5 января — только если спросил.'),
'Infolünk: soodustus ja osamaksed selguvad ainult küsides — need muudavad, mis on uudise järel võimalik.'), 5, 30, 'Kasuta', 'plan');
const twist45 = block('045_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet kooliga.',
  text: `**Kodus:** pesumasin läks katki. Uus maksab ${euro(NEWS45.washer)}. Jaanuaris saad kursuse eest maksta kuni ${euro(NEWS45.jan)}, märtsis veel kuni ${euro(NEWS45.mar)}. Arvuta uuesti. Mida see sinu plaanile tähendab?`,
});
const choice45 = purpose(block('045_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu valik kevadeks.',
  instruction: 'Arvesta oma kogemuse, kõne ja uudisega. Mida sa kevadel õpid?',
  options: Object.entries(CHOICES45).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida valid, palju see maksab ja kuidas maksad (pärast uut infot: kui palju ja millal maksan?), mida sügisene kogemus sulle õpetas ja miks see valik sobib.',
  minWords: 30, carry: 'kevad', carryLabel: 'Minu valik: kevadkursus',
}), 'Õpilane otsustab oma kogemuse, raha ja aja järgi; ka paus on põhjendatud valik.');
const carry45 = carryF('045', 'Mooduli 10', 'Kirjuta ka, mida sügis sulle õppimise kohta õpetas.', ['Mis kursuse kevadeks valisin (või miks paus)?', 'Palju maksab ja kuidas maksan?', 'Mida sügisene kogemus mulle õpetas?', 'Mis jäi lahtiseks?']);
const defence45 = stage(purpose(teach({ ...B.speaking('045_p_defence', 'Kaitse oma valikut.',
  'Räägi 2–4 minutit, ilma paberita: mida sa sügisel õppisid, mis aitas ja mis segas, mida valid kevadeks, palju see maksab ja miks. Siis vasta õpetaja kahele küsimusele.',
  ['Mida olen õppinud?', 'Mida valin ja miks?', 'Palju ja kuidas maksan?'], [120, 240]), inLesson: true },
'Защита модуля 9. Два вопроса экзаменатора: «Mida sa teeksid, kui ka see kursus ei vasta ootustele?» и «Mida sa soovitaksid Arturile või Kadrile?». Проверьте ≥ 2 элемента прежних модулей: hiljemalt / kokku leppima (м4), lihtminevik + järjestus (м5: kõigepealt, siis, lõpuks), raha tagasi / tagastama (м6).'),
'Mooduli kaitse: õpilane valib oma kogemuse põhjal ja kaitseb valikut arvudega.'), 6, 18, 'Analüüsi ja kontrolli');
const crit45 = criteria('045_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma raha või kogemuseta.', d2: 'Valik (ka paus) on põhjendatud oma kogemuse, raha ja ajaga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Arvutasin uuesti ja näitasin, kuidas maksan või miks valik muutus.' },
  { name: 'Suhtlus', d0: 'Ei küsinud koolilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Rääkisin oma kogemusest, küsisin soodustuse, maksmise, kohtade ja testi kohta ning leppisime kokku.' },
  { name: 'Keel', d0: 'Kaitse on raskesti arusaadav.', d1: 'Arusaadav, aga rektsioon ja ajavormid on sageli valed.', d2: 'Arusaadav; täisminevik kogemusest, lihtminevik kindla ajaga, rektsioon õigesti.' },
]);
const desk45 = answersAtHome('045_t_desk', 'Koordinaatori vastused ja võti', [
  `Koordinaator: varasema õppija soodustus (ka katkestanul) ${COORD45_B.returning} %; maksta saab ${COORD45_B.parts} osas (jaanuaris ja märtsis); keraamikas ${COORD45_B.ceramicsFree} vaba kohta; eesti keele test ${estDate(COORD45_B.test, { case: 'l' })} kell ${COORD45_B.testAt}, tasuta.`,
  `Uudis (loe pärast kõnet): jaanuaris saad maksta kuni ${euro(NEWS45.jan)}, märtsis kuni ${euro(NEWS45.mar)}.`,
  `Hind ilma soodustuseta: alles ${BUDGET45} €-st ${keyLine(ROWS45, 'left', { scenario: 'kuulutus' })}; ühe korra hind ${keyLine(ROWS45, 'perTime', { scenario: 'kuulutus' })}.`,
  `Soodustusega: hind ${keyLine(ROWS45, 'total', { scenario: 'soodus' })}; kahes osas (jaanuar ja märts) ${keyLine(ROWS45, 'part', { scenario: 'soodus' })}. Ilma soodustuseta kahes osas: ${keyLine(ROWS45, 'part', { scenario: 'kuulutus' })}. Pärast uudist korraga (jaanuaris) sobib soodustusega ainult ${okList('onceOk', 'soodus')}; kahes osas sobivad ${okList('partsOk', 'kuulutus')}.`,
  'Rollivahetus (Kadri): hispaania keel ka laupäeviti kell 10.00–11.30, hind sama.',
  'Lugemine: 1 õige (kuni 7. jaanuarini) · 2 vale (test) · 3 õige · 4 vale (80 % tundides) · 5 õige (10. jaanuari nädalal).',
]);
const letter45 = purpose(teach(B.examWriting('045_t_letter', 'Kiri Marile.',
  'Kirjuta Marile umbes 100 sõna. Kirjuta kõigist neljast punktist. Näidist ei ole.', 'kiri', {
    situation: 'Mari andis sulle nõu sügisel ja annab ka nüüd. Kirjuta talle, mida oled sel sügisel õppinud ja mida valisid kevadeks. Kui teed pausi, selgita, miks.',
    points: ['mida oled sel sügisel õppinud või proovinud', 'mis oli hea ja mis raske', 'mida valisid kevadeks ja miks', 'küsi Marilt midagi'],
    words: [90, 110], opening: 'Tere, Mari!', closing: 'Kallistades',
  }), 'W2b без образца: 4 пункта, ~100 слов. Проверьте täisminevik vs lihtminevik, rektsioon, причину выбора с цифрой (цена или время).'),
'Mooduli lõputegevus: õpilane kirjutab sõbrale oma kogemuse põhjal tehtud valikust (Harno W2b).');
const voice45 = purpose(halfOf(B.speaking('045_t_voice', 'Häälsõnum Arturile.',
  'Artur (tund 42: töötab vahetustega, talle meeldib süüa teha) küsib: „Mis sa kevadel teed? Mida sa mulle nüüd soovitaksid?” Vasta 60–90 sekundiga.',
  ['Mida ma kevadel teen?', 'Mida soovitan Arturile?'], [60, 90], 'Kevadel ma … · Sügisel olen õppinud, et … · Sulle soovitaksin …')),
'Iga haru saab vastata; tunni 42 nõuanne tuleb tagasi.');
const TEACHER_PAGE_45 = {
  goal: 'Защита модуля 9: выбрать весенний курс на основе своего осеннего опыта: проверка чтения (объявление школы), три курса, голосовое Мари, расчёт, звонок координатору по карточке B, новость (бюджет 100 €), выбор, защита 2–4 минуты; дома — письмо Мари (W2b без образца).',
  core: [2, 4, 5, 6], alt: 3,
  short: 'Если 45 минут: Meenuta → чтение (5 утверждений) → станция 4 (расчёт) → станция 5: звонок → новость → выбор → защита 2 минуты → полоса → самооценка. Märka — подсказкой; письмо — дома.',
  hook: 'Без подсказки: «Mida sa sel sügisel õppisid — ka väljaspool kursust?»',
  plan: [
    '0–7: Meenuta — свой курс, что помогало и мешало, совет Кадри (уроки 41–44) по памяти, сверка.',
    '7–22: Avasta — цель → объявление школы + 5 утверждений (R) → голосовое Мари → плюсы/минусы → первый выбор.',
    '22–30: Märka — повторение модуля: täisminevik vs lihtminevik, rektsioon, mind huvitab / ma huvitun.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок координатору по карточке B → новость → выбор с запасным → полоса.',
    '72–90: Analüüsi ja kontrolli — защита 2–4 минуты + два вопроса → самооценка. Дом: письмо Мари, голосовое Артуру.',
  ],
  sources: [
    'Чтение: 1 õige (регистрация до 7 января) · 2 vale (нужен тест) · 3 õige (меньше шести — деньги назад) · 4 vale (нужно 80 % занятий) · 5 õige (все с недели 10 января).',
    `Расчёт (без скидки): остаток из ${BUDGET45} €: ${keyLine(ROWS45, 'left', { scenario: 'kuulutus' })}; цена одного раза ${keyLine(ROWS45, 'perTime', { scenario: 'kuulutus' })}.`,
    `Карточка B: −${COORD45_B.returning} % прежним ученикам (и прервавшим) → цена ${keyLine(ROWS45, 'total', { scenario: 'soodus' })}; оплата в ${COORD45_B.parts} части → январь ${keyLine(ROWS45, 'part', { scenario: 'soodus' })}; керамика ${COORD45_B.ceramicsFree} места; тест ${estDate(COORD45_B.test)} в ${COORD45_B.testAt}, бесплатно.`,
    `Новость: в январе можно заплатить до ${NEWS45.jan} €, в марте до ${NEWS45.mar} €. Со скидкой (карточка B): ${keyLine(ROWS45, 'total', { scenario: 'soodus' })}; одним платежом в январе подходит только ${okList('onceOk', 'soodus')}; в две части (карточка B) — части ${keyLine(ROWS45, 'part', { scenario: 'soodus' })}, подходят ${okList('partsOk', 'soodus')} (без скидки части ${keyLine(ROWS45, 'part', { scenario: 'kuulutus' })}, подходят ${okList('partsOk', 'kuulutus')}). Все ветки: J и E возможны, только если спросил об оплате частями; кто не спросил — сменить на U или P, или перезвонить = 2 в «Uus info». U — укладывается (2 места — записаться сразу). P — пауза: обоснованно (деньги, время). Сильный ответ опирается на опыт (урок 43: что помогало / мешало) и на совет Мари «не выбирать только по цене». J (2-й уровень) — допуск: прошёл 1-й уровень или тест; скидка и для прервавших.`,
    'Смена ролей: Кадри спрашивает о субботней группе испанского — да, суббота 10.00–11.30, цена та же (связь с уроком 44).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — координатор, потом смена ролей (Кадри). Защита: по одному, партнёр отмечает критерии. Группа: защита перед группой, вопросы задают двое.',
  errors: [
    '«Sügisel olen käinud kursusel» — sügisel käisin kursusel (точное время → lihtminevik).',
    '«Ma olen huvitatud keraamikat» — ma olen huvitatud keraamikast / mind huvitab keraamika.',
    '«Ma osalesin kõik tunnid» — ma osalesin kõigis tundides (osalema + kus?: tundides, kursusel).',
    '«Ma maksan kahes osades» — ma maksan kahes osas.',
  ],
  notes: [
    'Голос Мари (текст): «' + MARI_45 + '»',
    'Карточка B — в ключе у «Helista kooli». Новость — после звонка.',
    'Школа, курсы, цены и даты вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Письмо Мари — по 4 пунктам W2b.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-09',
  course: 'b1v7',
  title: 'Õppimine ja valik',
  level: 'B1',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu olukord, võimalused ja esimene otsus.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L41]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Mis mind huvitab?',
    canDo: 'Ma võrdlen kursusi aja, raha ja huvi järgi, räägin oma kogemusest (olen käinud, pole kunagi proovinud), küsin koolilt puuduva info ja valin kursuse.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kolm kursust, Mari kogemus ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista kooli ja vali.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Marile ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_41,
    discover: [
      stage(recall41, 1, 7, 'Meenuta'), missed41,
      stage(goal41, 2, 15, 'Avasta'), offer41, mari41, fit41, fitHelp41, first41,
      stage(notice41, 3, 8, 'Märka'), rule41, mine41,
    ],
    practice: [stage(calc41, 4, 12, 'Harjuta'), calcHelp41, call41, twist41, choice41, carry41, analyse41, oleg41, olegTalk41, crit41],
    transfer: [desk41, reply41, voice41, vocab('041_t_vocab', 'kursus, rahvaülikool, algaja, rühm, registreeruma, soodustus, vaba koht, veebis, kodutöö, huvi, huvitav, proovima, kogemus, kunagi', ['kokku leppima', 'hiljemalt', 'tagasi helistama']), harjuta('041_t_harjuta', 'täisminevik kogemusest (olen käinud, pole kunagi proovinud)')],
  },
  [L42]: {
    noGames: true,
    title: 'Artur tahab uut ametit',
    canDo: 'Ma loen artiklit ja leian vastused (Harno lugemine 2), kasutan tegusõnu õige lõpuga (huvituma millest, osalema kus, tegelema millega) ja annan põhjendatud nõu.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Arturi soov, artikkel ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Arturile ja anna nõu.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Arturile ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_42,
    discover: [
      stage(recall42, 1, 7, 'Meenuta'), missed42,
      stage(goal42, 2, 15, 'Avasta'), artur42, options42, article42, read42, fit42, fitHelp42, first42,
      stage(notice42, 3, 8, 'Märka'), rule42, mine42,
    ],
    practice: [stage(calc42, 4, 12, 'Harjuta'), calcHelp42, call42, twist42, choice42, carry42, analyse42, ivan42, ivanTalk42, crit42],
    transfer: [desk42, msg42, voice42, vocab('042_t_vocab', 'amet, ladu, vahetus, kutsekool, sessioonõpe, praktika, kokk, IT-tugi, õppemaks, säästud, huvituma, unistama, osalema, tegelema, loobuma, sõltuma', ['kogemus', 'olen käinud', 'soodustus']), harjuta('042_t_harjuta', 'rektsioon (huvituma millest, osalema milles, tegelema millega)')],
  },
  [L43]: {
    noGames: true,
    title: 'Kursus ei vasta ootustele',
    canDo: 'Ma ütlen viisakalt, millega olen rahul ja millega mitte, küsin koordinaatorilt lahendusi, arvutan, palju loobumine maksab, ja otsustan.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kooli reeglid, Igori sõnum ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista koordinaatorile ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri koordinaatorile ja häälsõnum Igorile.' },
    },
    teacherPage: TEACHER_PAGE_43,
    discover: [
      stage(recall43, 1, 7, 'Meenuta'), missed43,
      stage(goal43, 2, 15, 'Avasta'), rules43, igor43, fit43, fitHelp43, first43,
      stage(notice43, 3, 8, 'Märka'), rule43, mine43,
    ],
    practice: [stage(calc43, 4, 12, 'Harjuta'), calcHelp43, call43, twist43, choice43, carry43, analyse43, helgi43, helgiTalk43, crit43],
    transfer: [desk43, mail43, voice43, vocab('043_t_vocab', 'ootus, ootustele vastama, rahul olema, pettunud olema, kindel olema, loobuma, koordinaator, tagasiside, rühma vahetama, tähtaeg, materjalid', ['huvituma', 'osalema', 'tegelema']), harjuta('043_t_harjuta', 'rahul millega, pettunud milles, loobuma millest')],
  },
  [L44]: {
    noGames: true,
    title: 'Kiri Kadrile',
    canDo: 'Ma loen sõbra kirja, leian tema küsimused, annan põhjendatud nõu ja kirjutan isikliku kirja (umbes 100 sõna) oma kogemusest.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kadri kiri, tema võimalused ja minu plaan.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Kadrile ja anna nõu.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_44,
    discover: [
      stage(recall44, 1, 7, 'Meenuta'), missed44,
      stage(goal44, 2, 15, 'Avasta'), letter44, options44, fit44, fitHelp44, first44,
      stage(notice44, 3, 8, 'Märka'), rule44, mine44,
    ],
    practice: [stage(calc44, 4, 12, 'Harjuta'), calcHelp44, call44, twist44, choice44, carry44, analyse44, igor44, igorTalk44, crit44],
    transfer: [desk44, letterHome44, vocab('044_t_vocab', 'kiri, tervitus, pöördumine, lõpetus, kallistades, hispaania keel, jooga, kuukaart, algajate rühm, huvitama, meeldima, soovitama', ['rahul olema', 'loobuma', 'olen käinud']), harjuta('044_t_harjuta', '„mind huvitab” ja „ma huvitun …-st”, isikliku kirja fraasid')],
  },
  [L45]: {
    noGames: true,
    title: 'Minu järgmine samm',
    canDo: 'Ma valin kursuse oma kogemuse põhjal, küsin koolilt tingimusi, kaitsen valikut suuliselt arvudega ja kirjutan sellest sõbrale isikliku kirja.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Lugemise kontroll, kevadkursused ja Mari nõu.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista kooli ja kaitse oma valikut.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Marile ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_45,
    discover: [
      stage(recall45, 1, 7, 'Meenuta'), missed45,
      stage(goal45, 2, 15, 'Avasta'), spring45, read45, mari45, check45, checkHelp45, first45,
      stage(notice45, 3, 8, 'Märka'), rule45,
    ],
    practice: [stage(calc45, 4, 12, 'Harjuta'), calcHelp45, call45, twist45, choice45, carry45, defence45, crit45],
    transfer: [desk45, letter45, voice45, vocab('045_t_vocab', 'kevadkursus, tase, tasemetest, tunnistus, varasem õppija, osamakse, kahes osas, keraamika, paus, kaitsma, kogemus, valik', ['ootustele vastama', 'mind huvitab', 'kallistades']), harjuta('045_t_harjuta', 'mooduli 9 sõnad ja vormid (rektsioon, täisminevik)')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '041_p_calc': [
    'Kokku = hind + toiduained; tunde = kordi × ühe korra pikkus; ühe tunni hind = kokku : tunde.',
    `Kokku: ${keyLine(ROWS41, 'total', { scenario: 'kuulutus' })}. Alles ${BUDGET41} €-st: ${keyLine(ROWS41, 'left', { scenario: 'kuulutus' })}. Ühe tunni hind: ${keyLine(ROWS41, 'perHour', { scenario: 'kuulutus' })}.`,
    `Soodustusega (kaart B, −${ADMIN_B.off} %, toiduained ilma): kokku ${keyLine(ROWS41, 'total', { scenario: 'soodus' })}; alles ${keyLine(ROWS41, 'left', { scenario: 'soodus' })}.`,
  ],
  '042_p_calc': [
    'Kokku = õppemaks kuus × kuud + muud kulud; alles jääb = 600 € − kokku.',
    `Kokku: ${keyLine(ROWS42, 'total', { scenario: 'enne' })}. Alles: ${keyLine(ROWS42, 'left', { scenario: 'enne' })}.`,
  ],
  '043_p_calc': [
    `Saan tagasi = ${REFUND43.share} % hinnast + toiduained tundide eest, mis on ees (ainult C); kaotan = makstud − tagasi.`,
    `Saan tagasi: ${keyLine(ROWS43, 'back', { scenario: 'kuulutus' })}. Kaotan: ${keyLine(ROWS43, 'lose', { scenario: 'kuulutus' })}.`,
    `Soodustusega: saan tagasi ${keyLine(ROWS43, 'back', { scenario: 'soodus' })}; kaotan ${keyLine(ROWS43, 'lose', { scenario: 'soodus' })}.`,
  ],
  '044_p_calc': [
    'Tunde = kordi × ühe korra pikkus; ühe tunni hind = hind : tunde.',
    `Tunde: ${keyLine(ROWS44, 'hours', { scenario: 'enne', format: (n) => `${num(n)} h` })}. Ühe tunni hind: ${keyLine(ROWS44, 'perHour', { scenario: 'enne' })}.`,
  ],
  '045_p_calc': [
    `Alles jääb = ${BUDGET45} € − hind; ühe korra hind = hind : kordi.`,
    `Alles: ${keyLine(ROWS45, 'left', { scenario: 'kuulutus' })}. Ühe korra hind: ${keyLine(ROWS45, 'perTime', { scenario: 'kuulutus' })}.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
// A4: the carry strip starts the last page, so the self-check never stands alone there (review.mjs aloneSelfCheck)
for (const id of [L41, L42, L44]) LESSONS[id].practice = LESSONS[id].practice.map((b) => (b.id.endsWith('_p_carry') ? { ...b, pageBreakBefore: true } : b));
