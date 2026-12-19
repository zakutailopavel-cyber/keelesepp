// „B1 V7 pilot” module 8 „Naabrid ja kompromiss” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md, course map
// docs/V7_B1_COURSE_MAP.md row 8: final action „jõuab naabriga kirjaliku kokkuleppeni”; Harno emphasis S1b — the
// agreement with a partner (039 in the lesson, ideaCard format), 040 = the four-skill check (A2 form + one B1 task per
// skill) and the module defence). Reuses old b1 m13 (neighbours, polite requests, reported requests) — new situations,
// V7 decisions.
// Shape: five separate problems in one house (Kase 12, invented). The learner lives in flat 7 and is the hero of each:
// 36 Muusika öösel → 37 Koosolek ilma minuta → 38 Remont seina taga → 39 Hoovi raha (S1b) → 40 Suits rõdult (check + defence).
// Grammar axis of the module: the conditional of politeness (kas sa saaksid, ma tahaksin, oleks tore, kui sa …-ksid,
// võiksime); a polite refusal (kahjuks ma ei saa, sest …, aga ma võiksin …); reported speech „ta ütles, et …”, „ta küsis,
// kas …” (mina → tema, mul → tal, me → nad); the plural genitive in frequent words (naabrite, elanike, laste, rataste,
// korterite).
// Characters: Helgi — neighbour, flat 5 (voice kylli), Margus — chairman of the housing association (albert), Kadri —
// friend (liivika). Card B only: Rasmus (flat 11, upstairs), Sander (flat 8, the wall neighbour), Ülo (flat 3, his balcony
// is under the learner's bedroom window). In-lesson transfers: Oleg, Igor, Liina; at home Liina, Kadri, Ivan.
//
// Link to module 7: 035_p_carry (Helgi's trip plan, the agreement with her daughter Anu) → 036_d_recall; every branch of
// 035 has a plan and an agreement (or „we did not agree, because …”); 036_d_nolesson gives a ready example. Helgi is the
// neighbour of both modules, so the recall leads straight into the house.
//
// Decision chain (PLAYBOOK step 1) — every branch leads to a task in the next lesson:
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 036 | 035_p_carry (Helgi plaan, kokkulepe Anuga) | 036_d_first (K/S/Ü/O), 036_p_polite, 036_p_choice (N/T/E/Ü) | Rasmuse kaart B (036_p_call): reedeti kella 23-ni, kord kuus kella 24-ni (teatab kaks päeva ette), bändiproovid teisipäeviti 19–21 jäävad; uudis 036_p_twist (pidu reedel kella üheni) | 036_p_carry: kokkulepe, mida Rasmus ütles, minu vastus | 037_d_recall (Rasmus ütles, et …) |
// | 037 | 036: Rasmuse sõnad (kaudne kõne); kes kokkulepet ei saanud, kirjutab „Me ei leppinud kokku, sest …” | 037_d_who, 037_p_calc, 037_p_msg, 037_p_choice (J/O/E/T) | Marguse kaart B (037_p_call): vaja 13 häält, praegu 11 poolt / 5 vastu, enamuse otsusel maksavad kõik, remont juulis, osamakse soov hiljemalt 31. mail; uudis 037_p_twist (Helgi ei saa 120 € korraga) | 037_p_carry: hääl, makse, soovitus Helgile (Margus ütles, et …) | 038_d_recall |
// | 038 | 037: hääl ja makse (iga haru: J/O maksab, E/T teab, et enamuse otsusel maksavad kõik) | 038_p_calc, 038_p_sms, 038_p_choice (K/R/T/M) | Sandri kaart B (038_p_call): suur müra ainult 17.–19. mail, alates 2. nädalast puurimine T/N pärast kella 12, ei saa 1. nädalat muuta, maksab 18. mai kaastöötamisruumi eest; uudis 038_p_twist (remont kuni 11. juunini) | 038_p_carry: kokkulepe Sandriga, kus õpin, palju maksan | 039_d_recall |
// | 039 | 038: kokkulepe Sandriga (või keeldumine) | 039_p_calc, 039_p_choice (1/2/3), 039_p_deal (kirjalik kokkulepe) | Helgi kaart B (039_p_call): pink ukse juurde, valgustus (kukkus talvel), lapselapsed → liivakast, grilli vastu (kui grill, siis nurgas kella 21-ni); uudis 039_p_twist (linn annab pingi tasuta, taotlus reedeks) | 039_p_carry: mida ostame, palju, kes kirjutab taotluse | 040_d_recall |
// | 040 | kõik: palve, keeldumine, kaudne kõne, kokkulepe | 040_d_listen (L), 040_d_read (R), 040_p_forms, 040_p_choice (K/L/A/Ü), 040_p_deal, 040_p_defence (S), 040_t_message (W1) | Ülo kaart B (040_p_call): rõdul, sest naine ei luba toas; pärast kella 22 läheb hoovi; palub akna öösel kinni panna; uudis 040_p_twist (öövahetus, suitsetab kell 6 hommikul) | 040_p_carry: kirjalik kokkulepe Üloga | 041_d_recall (moodul 9) |
// Expressions that return (course map §3): module 4 „lähme / võiksime”, „Lepime kokku, et …” → 036, 039; module 6
// „ma ei saanud kirja” (eitus + osastav) → 038 („ma ei näinud teadet”). This module's axis returns: tingiv viisakus →
// 046–050 (töövestlus), 081–085 (asutused); „ta ütles, et …” → 079 (uudised ja arvamus); mitmuse omastav → 051–055 (linn).
// All people, flats, prices, dates and times are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, byBranch, euro, sum, minutes, hours } from '../v7Keys.js';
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
const NOTE = 'Õppematerjal: maja, inimesed, hinnad, kuupäevad ja kellaajad on välja mõeldud.';
const halfOf = (b) => ({ ...b, width: 'half', span: 6 });
const pick = (rows, ids) => rows.filter((r) => ids.includes(r.branch));
const num = (n) => (Number.isInteger(n) ? String(n) : Number(n).toFixed(2).replace('.', ','));
const h = (n) => `${num(n)} h`;

// one house for the whole module
const HOUSE = { address: 'Kase 12', flats: 24, quietFrom: '23.00', quietTo: '7.00', repairWeek: '8.00–19.00', repairSat: '10.00–17.00' };
const HOUSE_RULES = `Öörahu on kell ${HOUSE.quietFrom}–${HOUSE.quietTo}. Remonditöid võib teha tööpäeviti kell ${HOUSE.repairWeek} ja laupäeviti kell ${HOUSE.repairSat}. Kui naaber häirib, rääkige kõigepealt temaga. Kui see ei aita, kirjutage ühistu esimehele.`;

// ==== LESSON 36 „Muusika öösel” — a polite request to the upstairs neighbour; final: negotiate =========================
const L36 = 'b1v7-036';
const ME36 = { wake: '5.45', shift: '7.00' }; // the learner's Saturday shift in a bakery
const FALL_ASLEEP = 15; // minutes after the music ends
const RASMUS_B = { friday: '23.00', monthly: '24.00', warn: 'kaks päeva ette', band: 'teisipäeviti kell 19–21' };
const PARTY36 = { day: 'reedel, 14. mail', until: '1.00' };
// the hours of sleep before the Saturday shift, from the time the music ends (after midnight = the next day)
const sleepAfter = (end) => {
  const e = minutes(end);
  const asleep = (e < 12 * 60 ? e + 1440 : e) + FALL_ASLEEP;
  return hours(1440 + minutes(ME36.wake) - asleep);
};
// the answer to Rasmus' party request: when the music ends on Friday 14 May in each branch
const ANSWER36 = {
  N: { name: 'Nõustun', end: PARTY36.until },
  T: { name: 'Pakun teist lahendust', end: '0.00' },
  E: { name: 'Keeldun viisakalt', end: RASMUS_B.friday },
  Ü: { name: 'Kirjutan ühistule', end: PARTY36.until },
};
const ROWS36 = branchTable(ANSWER36, null, (a) => ({ sleep: sleepAfter(a.end) }));
const NOW36 = sleepAfter('1.30');

const HELGI_36 = 'Tere, siin Helgi, korterist viis. Kas sa kuulsid ka reede öösel muusikat? See tuli ülevalt, korterist üksteist. Seal elab nüüd üks uus noormees. Muusika mängis kella poole kaheni. Mina ei saanud üldse magada. Võib-olla räägid sina temaga? Sa oled noor, sind ta kuulab.';

const recall36 = purpose(B.planning('036_d_recall', 'Eelmise mooduli lõpp.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis oli naabri Helgi reisiplaan, mida ma tegin?', 'Mis muutus või jäi samaks ja milles ma Anuga kokku leppisin?', 'Üks lause: mis mind kodus või naabruses vahel häirib?'], 1),
  'Tunni 35 otsus (035_p_carry: Helgi plaan, kokkulepe Anuga) on soojendus; viimane rida viib tänasele teemale (naabrid).');
const missed36 = missed('036', 35, 'Näide: tegin naabrile Helgile plaani bussiga Viljandisse. Maanteel juhtus õnnetus ja bussid hilinesid tund aega. Anuga leppisin kokku, et ta ootab ema bussijaamas. Mind häirib, kui naaber teeb öösel lärmi.');
const goal36 = block('036_d_goal', 'text', 'white', '', {
  heading: 'Muusika öösel',
  text: `Sa elad majas ${HOUSE.address}, korteris 7. Laupäeviti töötad pagariäris kell ${ME36.shift}–15.00 ja ärkad kell ${ME36.wake}. Reede öösel mängis ülemise korruse muusika kaua. Täna on esmaspäev. Otsusta, kuidas oma uue naabriga rääkida, ja lepi temaga kokku. Kõigepealt loe maja korda, siis kuula naabrit Helgit.`,
});
const rules36 = purpose(block('036_d_rules', 'text', 'white', '', {
  heading: `Maja kord (${HOUSE.address}, väljavõte)`,
  text: `${HOUSE_RULES}\n\n*${NOTE}*`,
}, 'half'), 'Maja kord annab öörahu aja ja järjekorra (kõigepealt naabriga); seda kasutavad ka tunnid 38 ja 40.');
const helgi36 = voiceChat('036_d_helgi', L36, 'Naaber Helgi saatis häälsõnumi.', 'Helgi', 'H', 'helgi-36.mp3', 22, HELGI_36,
  'Kust muusika tuli? Mis kell see lõppes? Mida Helgi sinult palub?', '8:40');
const fit36 = purpose(teach((B.planning('036_d_fit', 'Kuidas uue naabriga rääkida?',
  'Arutage paaris või õpetajaga. Kirjuta iga võimaluse kohta üks pluss ja üks miinus. Siis kirjuta, mida tahad naabrilt paluda.',
  ['K · koputan ja räägin', 'S · kirjutan kirja ukse taha', 'Ü · kirjutan ühistu esimehele', 'O · ootan ja ostan kõrvatropid', 'Mida ma tahan paluda?'], 1)),
'Один на один: обсуждаете. Подведите к правилу дома: сначала говорят с соседом. O (ждать, беруши) — тоже вариант, но ученик должен назвать минус: суббота в 5.45.'),
'Õpilane kaalub suhtlusviisi maja korra järgi; viimane rida valmistab ette vestluse.');
const fitHelp36 = help('036_d_help', [
  'Mida ütleb maja kord: kellega räägitakse kõigepealt?',
  'Kas uus naaber teab, et all on muusikat kuulda?',
  'Mis kell sa laupäeval ärkad? Mitu tundi und sul jääb?',
]);
const first36 = purpose(block('036_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa kõigepealt teeksid? (Hiljem võid muuta.)',
  options: [
    { id: 'K', label: 'K · Koputan ja räägin' },
    { id: 'S', label: 'S · Kirjutan kirja' },
    { id: 'Ü', label: 'Ü · Kirjutan ühistule' },
    { id: 'O', label: 'O · Ootan ja ostan kõrvatropid' },
  ],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne vestlust; iga valik viib samasse vestlusesse, sest naaber tuleb ise ukse taha.');
const notice36 = block('036_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Pane** muusika vaiksemaks! · **Kas sa saaksid** muusika vaiksemaks panna?',
    '2) Ma **tahan** reedel magada. · Ma **tahaksin** reedel magada.',
    '3) Lõpeta kell 23! · **Oleks tore, kui** sa **lõpetaksid** kell 23.',
    '4) Ei. · **Kahjuks ma ei saa**, sest olen tööl. **Aga ma võiksin** …',
    'Kumb lause igas reas on viisakam? Mis tähed teevad sõna pehmemaks (saaksid, tahaksin)?',
  ].join('\n'),
}, 'half');
const rule36 = block('036_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Tingiv kõneviis: tegusõna + **-ks-** + lõpp: saa**ks**in, saa**ks**id, saa**ks**ite; taha**ks**in; või**ks**ime.',
    'Palve: **Kas sa saaksid** + -da? **Kas te võiksite** + -da? **Oleks tore, kui** sa …-ksid.',
    'Viisakas „ei”: **Kahjuks ma ei saa**, sest … **Aga ma võiksin** … (paku midagi asemele).',
    'Vene keeles: *Не мог бы ты… · Я бы хотел… · Было бы хорошо, если бы… · К сожалению, не могу, но…*',
  ],
}, 'half');
const mine36 = purpose(B.planning('036_d_mine', 'Minu laused naabrile.', 'Kirjuta kolm lauset. Ära süüdista, ütle, mida vajad.',
  ['Tervitus ja kes ma olen', 'Mis juhtub (ilma süüdistamata)', 'Minu palve (saaksid, võiksid, oleks tore, kui …)'], 1),
'Õpilane valmistab vestluse ette tingiva kõneviisiga.');
const polite36 = purpose(B.transformation('036_p_polite', 'Järsust lausest viisakas palve.',
  'Muuda lause viisakaks antud sõnadega. Kasuta tingivat kõneviisi.', [
    ['Vii prügikott ukse tagant ära!', 'kas sa saaksid', 'Kas sa saaksid prügikoti ukse tagant ära viia?|Kas sa saaksid viia prügikoti ukse tagant ära?'],
    ['Ma tahan laupäeval puhata.', 'tahaksin', 'Ma tahaksin laupäeval puhata.|Laupäeval tahaksin ma puhata.'],
    ['Koputa enne kella 22!', 'oleks tore, kui', 'Oleks tore, kui sa koputaksid enne kella 22.|Oleks tore, kui sa koputaksid enne kella kümmet.'],
    ['Pane trepikoja uks kinni!', 'kas sa võiksid', 'Kas sa võiksid trepikoja ukse kinni panna?|Kas sa võiksid panna trepikoja ukse kinni?'],
    ['Ütle mulle peost ette!', 'kas te saaksite', 'Kas te saaksite mulle peost ette öelda?|Kas te saaksite peost mulle ette öelda?'],
    ['Me tahame reedel vaikust.', 'tahaksime', 'Me tahaksime reedel vaikust.|Reedel tahaksime me vaikust.'],
  ]), 'Õpilane harjutab vorme, mida kohe vestluses vajab.');
const politeHelp36 = help('036_p_help', ['Kas sa saaksid + -da tegevusnimi: viia, panna, öelda.', 'Oleks tore, kui sa …-ksid: koputaksid, ütleksid.', 'Ma tahan → ma tahaksin; me tahame → me tahaksime.']);
const call36 = stage(purpose(teach(block('036_p_call', 'infogap', 'white', 'g_use', {
  title: 'Naaber tuleb su ukse taha.',
  instruction: 'Naaber kuulis Helgilt ja koputab ise su uksele. Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja naaber. Siis vahetage rollid (Oleg, vt ülesanne 5).',
  roleA: 'Sa oled korteris 7. Naaber ütleb, et tema nimi on Rasmus. Tervita ja ütle viisakalt, mis juhtus. Küsi: **mis päevadel tal on külalised või muusika**, **kas ta saaks lõpetada öörahu ajaks**, **mis saab, kui tal on pidu**, **kuidas te teineteisele teatate**. Leppige kokku päevad ja kellaaeg. Kui sa millestki keeldud, paku midagi asemele.',
  roleB: `Sa oled Rasmus, korter 11, kolisid sisse kuu aega tagasi. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Sa ei teadnud, et all on muusikat nii hästi kuulda. Reedeti käivad sõbrad, kuulate muusikat ja mängite kitarri. Sa võid reedeti lõpetada kell ${RASMUS_B.friday}. Aga kord kuus (sünnipäev, pidu) tahaksid kella ${RASMUS_B.monthly}-ni; sellest annad teada ${RASMUS_B.warn} majagrupis. Kõlarid tõstad põrandalt riiulile ja paned põrandale vaiba. Ühest sa keeldud: bändi proovid on ${RASMUS_B.band}. „Kahjuks ma ei saa neid ära jätta, aga me võiksime mängida vaiksemalt.”\n\n**Rollivahetus (Oleg):** Oleg töötab öösiti ja magab päeval. Sinu koer haugub päeval, kui oled tööl. Sa ei teadnud seda. Koerahoidja maksab palju, aga sinu ema võiks kaks korda nädalas koeraga jalutada.`,
  foundPrompt: 'Mida naaber ütles? (päevad, kellaaeg, pidu, kuidas ta teatab) Kirjuta: Rasmus ütles, et …',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe naabri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Расмус. «Kord kuus kella 24-ni» и отказ от репетиций по вторникам — только если спросил про вечеринки и про другие дни. Отказ Расмуса — образец: kahjuks ei saa, aga võiksime …'),
'Infolünk: kokkuleppe tingimused selguvad ainult küsides; naaber keeldub ühest asjast ja pakub asemele.'), 5, 30, 'Kasuta', 'negotiate');
const twist36 = block('036_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust naabriga.',
  from: 'Rasmus',
  text: `„Tere, naaber! Aitäh, et rääkisid minuga otse. Üks palve: ${PARTY36.day}, saan kolmekümneseks. Kas sobiks, kui pidu kestab kella ${PARTY36.until}-ni? Tule ka!” Mida sa vastad? Pea meeles: laupäeval algab sinu vahetus kell ${ME36.shift}.`,
});
const choice36 = purpose(block('036_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus.',
  instruction: 'Arvesta vestluse ja uue sõnumiga. Mida sa teed?',
  options: Object.entries(ANSWER36).map(([id, a]) => ({ id, label: `${id} · ${a.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed uue info järel, miks ja mida vajad. Kasuta tingivat (võiksid, oleks parem, kui …).',
  minWords: 30, carry: 'naaber', carryLabel: 'Minu kokkulepe ülemise naabriga',
}), 'Iga vastus on põhjendatult võimalik: nõustumine, teine lahendus, viisakas keeldumine või ühistu.');
const carry36 = carryF('036', 'Tunni 37', 'Kirjuta naabri sõnad kaudselt: Rasmus ütles, et … Kui kokkulepet ei tulnud, kirjuta, miks.', ['Milles leppisime kokku? (päevad, kell)', 'Mida Rasmus ütles? (Rasmus ütles, et …)', 'Mida vastasin uuele sõnumile?', 'Mis jäi lahtiseks?']);
const analyse36 = stage(purpose(block('036_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb keeldumine on parem?',
  instruction: 'Kaks naabrit keelduvad palvest. Kumb keeldumine hoiab head suhet ja miks?',
  options: [
    { id: '1', label: '„Ei. Mul ei ole aega.”' },
    { id: '2', label: '„Kahjuks ma ei saa laupäeval aidata, sest olen tööl. Aga pühapäeval kell 12 võiksin tulla.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb keeldumise viisakaks? Kirjuta üks oma viisakas keeldumine.', minWords: 15, carry: '',
}), 'Õpilane näeb viisaka keeldumise osi (kahjuks, põhjus, pakkumine) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const oleg36 = block('036_p_oleg', 'text', 'white', '', {
  heading: 'Uus olukord: Oleg küsib nõu',
  text: `Oleg kursuselt kirjutab: „Minu naabri koer haugub päeval, kui naaber on tööl. Mina töötan öösiti ja magan päeval. Ma ei tunne naabrit. Mida ma talle ütlen?”`,
}, 'half');
const olegTalk36 = purpose(teach({ ...B.speaking('036_p_oleg_talk', 'Nõusta Olegit.',
  'Räägi 2 minutit, ilma paberita: kuidas Oleg naabriga räägib, mida ta palub ja mida võiks pakkuda. Kasuta vähemalt kolme viisakat vormi.',
  ['Kuidas alustada?', 'Mida paluda?', 'Mida pakkuda?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Олег; на 60-й секунде: «Naaber ütles, et tal ei ole raha koerahoidja jaoks.» — ученик предлагает другой выход. Считайте формы: saaksid, võiksid, oleks tore, kui …'),
'Ülekanne tunnis: teine inimene, teine müra, ilma maja korrata.');
const crit36 = criteria('036_p_criteria', [
  { name: 'Otsus', d0: 'Vastust ei ole.', d1: 'Vastus on, aga ilma põhjuseta.', d2: 'Vastus on põhjendatud (töö, uni, hea suhe naabriga).' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Vastasin uuele palvele ja ütlesin, mida see minu jaoks tähendab.' },
  { name: 'Suhtlus', d0: 'Ei küsinud midagi.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin päevade, kellaaja ja peo kohta ning kordasin kokkulepet.' },
  { name: 'Keel', d0: 'Palved on järsud (käskiv).', d1: 'Mõni palve on tingivas.', d2: 'Palved ja keeldumine on viisakad (saaksid, tahaksin, kahjuks ei saa, aga …).' },
]);
const desk36 = answersAtHome('036_t_desk', 'Naabri vastused ja võti', [
  `Rasmus (korter 11): ei teadnud, et all on kuulda. Reedeti lõpetab kell ${RASMUS_B.friday}; kord kuus kella ${RASMUS_B.monthly}-ni ja teatab ${RASMUS_B.warn} majagrupis. Kõlarid riiulile, põrandale vaip. Bändi proovid ${RASMUS_B.band} jäävad, aga nad mängivad vaiksemalt.`,
  `Uudis (loe pärast vestlust): pidu ${PARTY36.day}, kella ${PARTY36.until}-ni.`,
  `Uni enne laupäeva vahetust (ärkan ${ME36.wake}, uinun ${FALL_ASLEEP} min pärast muusika lõppu): praegu (muusika 1.30-ni) ${h(NOW36)}. Minu vastuse järgi: ${keyLine(ROWS36, 'sleep', { format: h })}.`,
  'Rollivahetus (Oleg): naaber ei teadnud; koerahoidja on kallis, aga ema võiks kaks korda nädalas koeraga jalutada.',
]);
const liina36 = block('036_t_liina', 'text', 'white', '', {
  heading: 'Uus olukord: Liina ja trepikoda',
  text: `Liina kirjutab: „Meie maja lapsed mängivad õhtuti trepikojas palli, vahel kella üheksani. Minu väike poeg ärkab üles. Ma tahan kirjutada majagruppi viisaka teate. Kas aitad?”\n\n*${NOTE}*`,
}, 'half');
const note36 = purpose(teach(halfOf(B.examWriting('036_t_note', 'Teade majagruppi.',
  'Kirjuta Liina eest teade, umbes 50 sõna.', 'teade', {
    situation: 'Laste pallimäng trepikojas häirib õhtuti Liina last.',
    points: ['mis juhtub', 'millal', 'mida Liina palub (tingiv)', 'mida Liina pakub asemele'],
    words: [40, 60], opening: 'Head naabrid!', closing: 'Liina, korter 9',
  })), 'W1: все 4 пункта; просьба в tingiv (kas saaksite, oleks tore, kui …); предложение взамен (hoov, mänguväljak).'),
'Ülekanne kodus: uus inimene, kirjalik palve, ilma näidiseta.');
const voice36 = purpose(halfOf(B.speaking('036_t_voice', 'Häälsõnum Helgile.',
  'Helgi küsib: „Kas sa rääkisid naabriga?” Salvesta 60–90-sekundiline vastus: mida Rasmus ütles, milles leppisite kokku ja mida vastasid uuele sõnumile.',
  ['Mida Rasmus ütles?', 'Milles leppisime kokku?', 'Mida vastasin?'], [60, 90], 'Rasmus ütles, et … · Me leppisime kokku, et … · Ma vastasin, et …')),
'Iga haru saab ausalt vastata, ka „me ei leppinud kokku, sest …”; kaudne kõne valmistab ette tunni 37.');
const TEACHER_PAGE_36 = {
  goal: 'Вежливо попросить нового соседа сверху (Расмус, кв. 11) не шуметь ночью: правила дома, голосовое Хельги, вежливые формы (tingiv), разговор по карточке B, новость (вечеринка до 1.00), ответ соседу и полоса «Minu otsus».',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, правила, голосовое → станция 4 (вежливые формы) → станция 5: разговор → новость → «Minu otsus» + полоса. Märka — подсказкой; анализ и Олег — дома.',
  hook: 'Без подсказки: «Mis sind naabrite juures kõige rohkem häirib?»',
  plan: [
    '0–7: Meenuta — конец модуля 7 по памяти, потом сверка; что мешает дома.',
    '7–22: Avasta — цель → правила дома → голосовое Хельги → плюсы/минусы способов (K/S/Ü/O) → первый выбор.',
    '22–30: Märka — резкое ↔ вежливое (-ks-), вежливый отказ; правило по кнопке; три своих фразы соседу.',
    '30–42: Harjuta — 6 трансформаций (ключ в «Näita vastuseid»).',
    '42–72: Kasuta — сосед приходит сам (все ветки сходятся) → карточка B → новость → «Minu otsus» с запасным.',
    '72–80: Analüüsi — какой отказ лучше.',
    '80–90: Kontrolli — Олег, 2 минуты без бумаги → полоса «Minu otsus → järgmine tund» → самооценка. Дом: объявление за Лийну (W1), голосовое Хельги.',
  ],
  sources: [
    `Карточка B: по пятницам до ${RASMUS_B.friday}; раз в месяц до ${RASMUS_B.monthly}, предупреждает ${RASMUS_B.warn} в чате дома; колонки с пола на полку, ковёр; репетиции ${RASMUS_B.band} — отказ («kahjuks ei saa, aga võiksime vaiksemalt»).`,
    `Сон перед субботней сменой (подъём ${ME36.wake}, засыпаю через ${FALL_ASLEEP} мин после музыки): сейчас (до 1.30) ${h(NOW36)}; по веткам ответа: ${keyLine(ROWS36, 'sleep', { format: h })}.`,
    `Все ветки: N — соглашается на 1.00 (4,5 ч сна): 2 в «Otsus», если назвал цену (мало сна) и, например, попросил тише после 23 или беруши. T — предлагает до 24.00 (по карточке B «раз в месяц до 24») или другой день: 5,5 ч. E — вежливый отказ, просит 23.00: 6,5 ч; отказ должен быть с «kahjuks … aga …». Ü — пишет председателю: по правилам дома сначала говорят с соседом — 2 только если объяснил, почему разговора мало. Первый выбор (K/S/Ü/O) на ход урока не влияет: Расмус приходит сам.`,
    'Трансформации: см. ключ блока; принимать порядок слов как в вариантах.',
    'Олег (смена ролей): сосед не знал; собачий присмотр дорогой; мама могла бы гулять 2 раза в неделю.',
  ].join('\n'),
  groups: 'Пара: A — жилец кв. 7, B — Расмус (карточка в ключе), потом смена ролей: Олег и сосед с собакой. Один на один: вы — Расмус. Группа 3–4: Расмус + два жильца + наблюдатель отмечает вежливые формы.',
  errors: [
    '«Kas sa saad muusika vaiksemaks panna?» — можно, но вежливее: kas sa saaksid …',
    '«Kas sa saaksid panema» — saaksid panna (+ -da).',
    '«Oleks tore, kui sa lõpetad» — kui sa lõpetaksid.',
    '«Ei, ma ei saa.» без причины и предложения — kahjuks ma ei saa, sest …, aga …',
  ],
  notes: [
    'Голос Хельги (текст): «' + HELGI_36 + '»',
    'Карточка B — в ключе у «Naaber tuleb su ukse taha». Новость — после разговора.',
    'Дом, люди и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 37 „Koosolek ilma minuta” — pass on what was said and vote; final: explain ================================
const L37 = 'b1v7-037';
const REPAIR37 = { total: 2880, months: 6, fee: 6, deadline: 'pühapäeval, 9. mail kell 20.00', meeting: 'neljapäeval, 6. mail kell 18.00' };
const SHARE37 = REPAIR37.total / HOUSE.flats;
const MARGUS_B = { need: 13, yes: 11, no: 5, open: 8, when: 'juulis, kaks nädalat', partsBy: '31. mail' };
const VOTE37 = {
  J: { name: 'Hääletan poolt, maksan kohe', parts: 1, fee: 0 },
  O: { name: 'Hääletan poolt, maksan osadena', parts: REPAIR37.months, fee: REPAIR37.fee },
  E: { name: 'Hääletan vastu', parts: 1, fee: 0 },
  T: { name: 'Ma ei hääleta veel', parts: 1, fee: 0 },
};
// what each flat pays: if the majority says yes, everybody pays (card B); if not, nobody pays
const ROWS37 = branchTable(VOTE37, { poolt: { yes: 1 }, vastu: { yes: 0 } }, (v, s) => {
  const total = s.yes ? sum(SHARE37, v.fee) : 0;
  return { share: s.yes ? SHARE37 : 0, total, month: s.yes ? Math.round((total / v.parts) * 100) / 100 : 0 };
});
const CALC37 = ['J', 'O'];
const MARGUS_37 = 'Tere, head naabrid! Siin Margus. Neljapäeval oli meie maja koosolek. Arutasime trepikoja remonti. Remont maksaks kokku kaks tuhat kaheksasada kaheksakümmend eurot. Kõik ei olnud poolt. Kes koosolekul ei olnud, saab hääletada majagrupis. Hääletus lõpeb pühapäeval, üheksandal mail, kell kaheksa õhtul. Protokoll on majagrupis. Kui on küsimusi, helistage mulle.';
const QUOTES37 = [
  ['Tiina, korter 14', 'Trepikoda on nii kole, et mul on külaliste ees häbi.'],
  ['Jaan, korter 15', 'Mul ei ole praegu raha. Kas me ei saaks seda järgmisel aastal teha?'],
  ['Ülo, korter 3', 'Mina olen vastu. Katus on tähtsam kui seinad.'],
  ['Rasmus, korter 11', 'Olen poolt, kui elanikud saavad värvi ise valida.'],
];

const recall37 = purpose(B.planning('037_d_recall', 'Minu ülemine naaber.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Milles me Rasmusega kokku leppisime? (Kui ei leppinud: miks?)', 'Mida Rasmus ütles? Alusta: Rasmus ütles, et …', 'Mida ma vastasin tema palvele?'], 1),
  'Tunni 36 kokkulepe on kaudse kõne soojendus: „Rasmus ütles, et …”.');
const missed37 = missed('037', 36, 'Näide: Rasmus ütles, et ta ei teadnud, et all on muusikat kuulda. Leppisime kokku, et reedeti lõpetab ta kell 23. Tema sünnipäevaks pakkusin kella 24-ni.');
const goal37 = block('037_d_goal', 'text', 'white', '', {
  heading: 'Koosolek ilma minuta',
  text: `Sinu maja koosolek oli ${REPAIR37.meeting}, aga sa olid tööl. Naaber Helgi ei olnud ka kohal. Täna on reede. Uuri, mida koosolekul räägiti, otsusta, kuidas hääletad, ja räägi Helgile edasi, kes mida ütles. Kõigepealt kuula esimeest Margust, siis loe protokolli.`,
});
const margus37 = voiceChat('037_d_margus', L37, 'Esimees Margus saatis majagruppi häälsõnumi.', 'Margus', 'M', 'margus-37.mp3', 29, MARGUS_37,
  'Mida koosolekul arutati? Palju remont maksaks? Mis ajani saab hääletada?', '9:15');
const protocol37 = purpose(block('037_d_protocol', 'text', 'white', '', {
  heading: 'Protokoll (lühidalt)',
  text: [
    `**Kase 12 korteriühistu koosolek, ${REPAIR37.meeting}.** Kohal oli 16 omanikku ${HOUSE.flats} korterist. Teema: trepikoja remont.`,
    ...QUOTES37.map(([who, said]) => `**${who}:** „${said}”`),
    `**Margus, esimees:** „Remont maksaks ${euro(REPAIR37.total)}. Kõikide korterite omanikud maksavad võrdselt. Võib maksta kohe või osadena ${REPAIR37.months} kuu jooksul, siis on lisatasu kokku ${euro(REPAIR37.fee)}.”`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half'), 'Protokoll annab arvud arvutuseks ja neli arvamust, mida õpilane räägib kaudselt edasi.');
const who37 = purpose(teach((B.planning('037_d_who', 'Kes mida ütles?',
  'Arutage paaris või õpetajaga: kes on poolt, kes vastu ja miks? Siis kirjuta iga inimese kohta üks lause.',
  ['Tiina ütles, et …', 'Jaan küsis, kas …', 'Ülo ütles, et …', 'Rasmus ütles, et …'], 1)),
'Один на один: ученик пересказывает протокол устно, вы спрашиваете «Kes oli vastu? Miks?». Письменно — после обсуждения.'),
'Õpilane annab protokolli edasi kaudse kõnega; seda kasutab ta sõnumis Helgile.');
const whoHelp37 = help('037_d_help', [
  'Protokollis: „mul” → kaudses kõnes „tal”; „ma olen” → „ta on”.',
  'Küsimus „Kas me ei saaks …?” → … küsis, kas nad ei saaks …',
  'Kes ütles „poolt, kui …”? See on tingimus, mitte kindel „jah”.',
]);
const first37 = purpose(teach(block('037_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Arutage enne paaris: kes on poolt, kes vastu ja miks? Kuidas sa praegu hääletaksid? (Hiljem võid muuta.)',
  options: [
    { id: 'P', label: 'P · Poolt' },
    { id: 'V', label: 'V · Vastu' },
    { id: 'T', label: 'T · Ei tea veel' },
  ],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Один на один: ученик пересказывает протокол устно («Tiina ütles, et …»), вы спрашиваете «Kes oli vastu? Miks?».'), 'Kiire esimene seisukoht enne esimehe infot; enne valikut suuline arutelu protokolli üle.');
const notice37 = block('037_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Sander: „**Mul** ei ole aega.” → Sander ütles, **et tal** ei ole aega.',
    '2) Kadri: „**Ma olen** väsinud.” → Kadri ütles, **et ta on** väsinud.',
    '3) Kadri: „**Kas me** saame homme kokku?” → Kadri küsis, **kas nad** saavad homme kokku.',
    'Mis muutub, kui räägid teise inimese sõnu edasi? Mis sõna tuleb pärast „ütles” ja mis pärast „küsis”?',
  ].join('\n'),
}, 'half');
const rule37 = block('037_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**… ütles, et** + lause. Isik muutub: ma → ta, mul → tal, me → nad, minu → tema.',
    '**… küsis, kas** + lause (jah/ei küsimus). **… küsis, millal / kus / palju** + lause.',
    '**… palus, et** + lause või **… palus** + -da: Helgi palus mul talle helistada.',
    'Vene keeles: *Он сказал, что… · Он спросил, можно ли… · Она попросила…*',
  ],
}, 'half');
const calc37 = purpose(block('037_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju üks korter maksab?',
  instruction: `Ühe korteri osa = remont kokku : kortereid. Kokku maksan = osa + lisatasu. Üks makse = kokku : maksete arv.`,
  columns: CALC37.map((id) => `${id} · ${id === 'J' ? 'maksan kohe' : 'maksan osadena'}`),
  rows: [
    { label: 'Remont kokku', values: CALC37.map(() => REPAIR37.total), unit: '€' },
    { label: 'Kortereid', values: CALC37.map(() => HOUSE.flats), unit: '' },
    { label: 'Lisatasu', values: CALC37.map((id) => VOTE37[id].fee), unit: '€' },
    { label: 'Maksete arv', values: CALC37.map((id) => VOTE37[id].parts), unit: '' },
  ],
  ask: [
    { key: 'share', label: 'Ühe korteri osa', answers: CALC37.map((id) => byBranch(ROWS37, 'share', { scenario: 'poolt' })[id]), unit: '€' },
    { key: 'total', label: 'Kokku maksan', answers: CALC37.map((id) => byBranch(ROWS37, 'total', { scenario: 'poolt' })[id]), unit: '€' },
    { key: 'month', label: 'Üks makse', answers: CALC37.map((id) => byBranch(ROWS37, 'month', { scenario: 'poolt' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab oma osa kahel viisil; see on hääle ja Helgile antava nõu alus.');
const calcHelp37 = help('037_p_help', [`Osa: ${REPAIR37.total} : ${HOUSE.flats}.`, `O: osa + ${REPAIR37.fee} € lisatasu, siis jaga ${REPAIR37.months}-ga.`, 'J: üks makse = kokku.']);
const call37 = stage(purpose(teach(block('037_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista esimehele.',
  instruction: 'Õpetaja annab ühele teist esimehe kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Margus. Siis vahetage rollid: nüüd helistab naaber Jaan.',
  roleA: 'Helista Margusele. Ütle, kes sa oled (korter 7) ja et sa koosolekul ei olnud. Küsi: **mitu häält on vaja, et remont tuleks**, **kuidas hääletus praegu läheb**, **kas need, kes on vastu, peavad ka maksma**, **millal remont on**, **kuidas saab osadena maksta**. Lõpus küsi: „Kas ma sain õigesti aru, et …?”',
  roleB: `Sa oled Margus, ühistu esimees. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Remondiks on vaja ${MARGUS_B.need} häält (rohkem kui pool ${HOUSE.flats}-st). Praegu: ${MARGUS_B.yes} poolt, ${MARGUS_B.no} vastu, ${MARGUS_B.open} ei ole hääletanud. Kui enamus on poolt, maksavad kõik, ka need, kes olid vastu — nii on ühistu reeglid. Remont on ${MARGUS_B.when}; trepikoda on siis kolm päeva märg, sissepääs on hoovi uksest. Kes tahab osadena maksta, kirjutab sulle hiljemalt ${MARGUS_B.partsBy}.\n\n**Rollivahetus (Jaan, korter 15):** Jaan küsib, kas ta võib maksta järgmisel aastal. Vastus: kahjuks ei saa, aga ta võib maksta osadena, kuus kuud.`,
  foundPrompt: 'Mida Margus ütles? Kirjuta kaudselt: Margus ütles, et … (hääled, kes maksab, millal, osamaksed)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe esimehe vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Маргус. «Платят все, если большинство за» и «писать до 31 мая» — только если спросил. Следите, чтобы ученик в конце переспросил: «Kas ma sain õigesti aru, et …?»'),
'Infolünk: hääletuse seis ja reeglid selguvad ainult küsides.'), 5, 30, 'Kasuta', 'explain');
const twist37 = block('037_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet esimehega.',
  from: 'Helgi',
  text: `„Kuulsin, et trepikoda tahetakse remontida. Mul on väike pension, ${euro(SHARE37)} korraga ma maksta ei saa. Ütle palun Margusele, et ma olen vastu. Või on mingi teine võimalus?” Mida sa Helgile vastad? Mida ütled Margusele?`,
});
const msg37 = purpose(B.planning('037_p_msg', 'Sõnum Helgile.', 'Kirjuta Helgile kolm lauset. Räägi teiste sõnad edasi kaudselt.',
  ['Mida Margus ütles? (Margus ütles, et …)', 'Mida kaks naabrit koosolekul ütlesid?', 'Mida ma Helgile soovitan?'], 1),
'Õpilane kasutab kaudset kõnet päris sõnumis; nõu sõltub esimehe infost.');
const choice37 = purpose(block('037_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu hääl.',
  instruction: 'Arvesta kõne ja uue sõnumiga. Kuidas sa hääletad?',
  options: Object.entries(VOTE37).map(([id, v]) => ({ id, label: `${id} · ${v.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: kuidas hääletad, palju ja kuidas maksad ning mida ütled Helgile (Margus ütles, et …).',
  minWords: 30, carry: 'koosolek', carryLabel: 'Minu hääl: trepikoja remont',
}), 'Iga hääl on põhjendatult võimalik; ka „ei hääleta veel”, kui õpilane ütleb, mida ta enne pühapäeva kella 20.00 teada tahab.');
const carry37 = carryF('037', 'Tunni 38', 'Kirjuta summa täpselt.', ['Kuidas hääletasin (või millal hääletan)?', 'Palju maksan ja kuidas?', 'Mida ma Helgile soovitasin?', 'Mida Margus ütles maksmise kohta?']);
const analyse37 = stage(purpose(block('037_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb edasiandmine on parem?',
  instruction: 'Kaks naabrit räägivad koosolekust edasi. Kumb aitab kuulajat rohkem ja miks?',
  options: [
    { id: '1', label: '„Margus rääkis midagi remondist. Ma ei tea täpselt, mingi raha.”' },
    { id: '2', label: '„Margus ütles, et järgmine koosolek on 3. juunil kell 18. Ta ütles ka, et sinna võib tulla ka üürnik.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb edasiandmise selgeks? Kirjuta üks oma lause: … ütles, et …', minWords: 15, carry: '',
}), 'Õpilane näeb täpse edasiandmise osi (kes, mida, millal) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const igor37 = block('037_p_igor', 'text', 'white', '', {
  heading: 'Uus olukord: Igor ei olnud koosolekul',
  text: `Igor oli haige ja ei olnud töökoosolekul. Kolleeg kirjutas üles. **Juhataja:** „Puhkuste graafik peab olema valmis 20. maiks.” **Mari:** „Mina tahan puhkust juulis.” **Oleg:** „Kas keegi saaks minu vahetuse 3. juunil üle võtta?”`,
}, 'half');
const igorTalk37 = purpose(teach({ ...B.speaking('037_p_igor_talk', 'Räägi Igorile.',
  'Räägi 2 minutit, ilma paberita: kes mida ütles ja mida Igor peaks tegema. Kasuta: … ütles, et …; … küsis, kas …',
  ['Mida juhataja ütles?', 'Mida Mari ja Oleg ütlesid?', 'Mida Igor peaks tegema?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Игорь; на 60-й секунде: «Aga mina tahtsin ka juulis puhata!» — ученик советует, что делать. Считайте ütles, et / küsis, kas и смену лица (ma → ta).'),
'Ülekanne tunnis: teine koosolek, sama oskus — teiste sõnad edasi.');
const crit37 = criteria('037_p_criteria', [
  { name: 'Otsus', d0: 'Ma ei teinud otsust.', d1: 'Hääl on, aga ilma summa või põhjuseta.', d2: 'Põhjendasin oma häält või selgitasin, mida pean enne hääletamist teada saama.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Vastasin uuele sõnumile ja pakkusin võimaliku lahenduse.' },
  { name: 'Suhtlus', d0: 'Ei küsinud esimehelt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin häälte, maksmise ja aja kohta ning kontrollisin, kas sain õigesti aru.' },
  { name: 'Keel', d0: 'Teiste sõnad on otse või segaselt.', d1: 'Mõni lause on kaudses kõnes.', d2: 'Kaudne kõne õigesti (ütles, et; küsis, kas; ma → ta, mul → tal).' },
]);
const desk37 = answersAtHome('037_t_desk', 'Esimehe vastused ja võti', [
  `Margus: vaja ${MARGUS_B.need} häält; praegu ${MARGUS_B.yes} poolt, ${MARGUS_B.no} vastu, ${MARGUS_B.open} ei ole hääletanud. Kui enamus on poolt, maksavad kõik. Remont ${MARGUS_B.when}, sissepääs hoovi uksest. Osamaksed: kirjuta Margusele hiljemalt ${MARGUS_B.partsBy}.`,
  'Uudis (loe pärast kõnet): Helgi ei saa korraga maksta ja tahab hääletada vastu.',
  `Ühe korteri osa: ${euro(SHARE37)}. Kokku maksan: ${keyLine(pick(ROWS37, CALC37), 'total', { scenario: 'poolt' })}. Üks makse: ${keyLine(pick(ROWS37, CALC37), 'month', { scenario: 'poolt' })}.`,
  `Kui enamus on poolt, maksab iga korter (ka E ja T): ${keyLine(ROWS37, 'total', { scenario: 'poolt' })}. Kui remonti ei tule: kõik 0 €.`,
  'Protokoll kaudselt: Tiina ütles, et tal on külaliste ees häbi. Jaan ütles, et tal ei ole praegu raha, ja küsis, kas nad ei saaks seda järgmisel aastal teha. Ülo ütles, et ta on vastu, sest katus on tähtsam. Rasmus ütles, et ta on poolt, kui elanikud saavad värvi ise valida.',
  'Rollivahetus (Jaan): järgmisel aastal ei saa, aga osadena saab (kuus kuud).',
]);
const kadri37 = block('037_t_kadri', 'text', 'white', '', {
  heading: 'Uus olukord: Kadri maja koosolek',
  text: `Kadri oli Tartus ja ei saanud oma maja koosolekule minna. Sina olid seal tema eest. Sinu märkmed:\n\n**Esimees:** „Hoovis on ainult kuus parkimiskohta.”\n\n**Naaber korterist 2:** „Mul on kaks autot, mul on vaja kahte kohta.”\n\n**Naaber korterist 8:** „Kas külalised võiksid tänaval parkida?”\n\n**Esimees:** „Kohad jagame loosiga 1. juunil.”\n\n*${NOTE}*`,
}, 'half');
const reply37 = purpose(teach(halfOf(B.writing('037_t_reply', 'Kirjuta Kadrile.',
  'Kirjuta Kadrile 5–7 lauset: kes mida koosolekul ütles ja mida Kadri peaks tegema.',
  [5, 7], ['ütles, et', 'küsis, kas', 'parkimiskoht'], 2)),
'Проверьте ütles, et / küsis, kas и смену лица (mul → tal); совет Кадри — по ситуации (жеребьёвка 1 июня).'),
'Ülekanne kodus: uus koosolek, kaudne kõne kirjas.');
const voice37 = purpose(halfOf(B.speaking('037_t_voice', 'Häälsõnum esimehele.',
  'Salvesta Margusele 60–90-sekundiline sõnum: kuidas hääletad, mida Helgi ütles ja mida tahad veel küsida.',
  ['Kuidas hääletan?', 'Mida Helgi ütles?', 'Mida küsin?'], [60, 90], 'Ma hääletan … · Helgi ütles, et … · Kas oleks võimalik …?')),
'Iga haru saab vastata, ka „ma ei hääleta veel, sest …”.');
const TEACHER_PAGE_37 = {
  goal: 'Ученик пропустил собрание дома: голосовое председателя, протокол (4 мнения) → косвенная речь (ütles, et / küsis, kas), расчёт доли квартиры, звонок председателю по карточке B, новость (Хельги не может заплатить сразу), голос и сообщение Хельги.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, голосовое, протокол → «Kes mida ütles?» устно → станция 4 (расчёт) → станция 5: звонок → новость → «Minu hääl» + полоса. Märka — подсказкой; анализ и Игорь — дома.',
  hook: 'Без подсказки: «Kas sa käid oma maja koosolekutel? Miks?»',
  plan: [
    '0–7: Meenuta — договорённость с Расмусом по памяти в косвенной речи, потом сверка.',
    '7–22: Avasta — цель → голосовое Маргуса → протокол → обсуждение «кто за, кто против» → первый выбор.',
    '22–30: Märka — прямая ↔ косвенная речь, смена лица; правило по кнопке; «Kes mida ütles?» письменно.',
    '30–42: Harjuta — доля квартиры (ключ ниже).',
    '42–72: Kasuta — звонок Маргусу по карточке B → новость (Хельги) → сообщение Хельги → «Minu hääl» с запасным.',
    '72–80: Analüüsi — какой пересказ лучше.',
    '80–90: Kontrolli — Игорь, 2 минуты без бумаги → полоса «Minu otsus → järgmine tund» → самооценка. Дом: письмо Кадри, голосовое Маргусу.',
  ],
  sources: [
    `Расчёт: доля ${REPAIR37.total} : ${HOUSE.flats} = ${euro(SHARE37)}; итого ${keyLine(pick(ROWS37, CALC37), 'total', { scenario: 'poolt' })}; платёж ${keyLine(pick(ROWS37, CALC37), 'month', { scenario: 'poolt' })}.`,
    `Карточка B: нужно ${MARGUS_B.need} голосов; сейчас ${MARGUS_B.yes} за, ${MARGUS_B.no} против, ${MARGUS_B.open} не голосовали; если большинство за — платят все; ремонт ${MARGUS_B.when}; рассрочка — написать до ${MARGUS_B.partsBy}.`,
    `Все ветки: J — ${euro(SHARE37)} сразу. O — ${euro(sum(SHARE37, REPAIR37.fee))} за 6 месяцев (${euro(byBranch(ROWS37, 'month', { scenario: 'poolt' }).O)} в месяц); Хельги можно посоветовать то же. E — против: 2 в «Otsus», только если знает, что при большинстве всё равно платит (спросил Маргуса). T — пока не голосует: 2, если назвал, что выяснит до ${REPAIR37.deadline}. Если не спросил «платят ли против» — «Suhtlus» максимум 1. Хельги: правильный ответ — рассказать про рассрочку (Margus ütles, et …), а не только «голосуй против».`,
    'Протокол косвенно: см. «Vastused» в Kodus.',
    'Смена ролей (Яан): в следующем году нельзя, но можно в рассрочку на 6 месяцев.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Маргус (карточка в ключе), потом смена ролей: Яан. Один на один: вы — Маргус. Группа: «испорченный телефон» — протокол пересказывают по цепочке, последний сверяет с текстом.',
  errors: [
    '«Jaan ütles, et mul ei ole raha» — et tal ei ole raha (лицо меняется).',
    '«Ta küsis, et kas …» — ta küsis, kas …',
    '«Margus ütles, kas …» — ütles, et …; küsis, kas …',
    '«Kõik korterid omanikud» — kõikide korterite omanikud (мн. ч. родительный — подробно в уроке 39).',
  ],
  notes: [
    'Голос Маргуса (текст): «' + MARGUS_37 + '»',
    'Карточка B — в ключе у «Helista esimehele». Новость — после звонка.',
    'Дом, суммы и даты вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 38 „Remont seina taga” — ask for quiet hours, hear a refusal, find a compromise; final: complain ==========
const L38 = 'b1v7-038';
const REPAIR38 = { from: '17. maist', to: '4. juunini', hours: '8.00–17.00', longer: '11. juunini' };
// the learner's online lessons: Tuesdays and Thursdays 10.00–11.30
const LESSONS38 = { during: 6, longer: 2 }; // 18., 20., 25., 27. mai, 1., 3. juuni; the news adds 8. and 10. juuni
const SANDER_B = { loud: '17.–19. mail', loudDays: 1, after: '12.00', pays: 9 }; // in the loud week only Tue 18 May has a lesson
// where the learner studies on a noisy lesson day, price per day
const PLACE38 = {
  K: { name: 'Jään koju', day: 0 },
  R: { name: 'Raamatukogu õpperuum', day: 2 },
  T: { name: 'Kaastöötamisruum', day: 9 },
  M: { name: 'Kadri juures', day: 3 },
};
// teade = without an agreement every lesson day is noisy; kokkulepe = only the loud week (Sander pays the coworking day)
const ROWS38 = branchTable(PLACE38, {
  teade: { days: LESSONS38.during, paid: 0 },
  kokkulepe: { days: SANDER_B.loudDays, paid: SANDER_B.pays },
  'teade + uudis': { days: LESSONS38.during + LESSONS38.longer, paid: 0 },
  'kokkulepe + uudis': { days: SANDER_B.loudDays, paid: SANDER_B.pays },
}, (p, s, { branch }) => {
  const cost = branch === 'K' ? 0 : Math.max(0, p.day * s.days - (branch === 'T' ? s.paid : 0));
  return { days: s.days, cost };
});
const CALC38 = ['R', 'T', 'M'];
const KADRI_38 = 'Tšau! Minu naaber remontis eelmisel aastal vannituba. Alguses ma olin väga vihane, sest ma ei teadnud midagi. Siis ma läksin ja rääkisin temaga. Ta ütles, et kõige suurem müra on alguses, kui vanu plaate maha võetakse. Pärast oli palju vaiksem. Küsi oma naabrilt, millal on kõige hullem, ja lepi kokku!';

const recall38 = purpose(B.planning('038_d_recall', 'Minu hääl.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Kuidas ma hääletasin või miks ma veel ei hääletanud? Kui palju pean maksma, kui remont tuleb?', 'Mida ma Helgile soovitasin? (Ma soovitasin, et …)', 'Mida Margus ütles maksmise kohta? (Margus ütles, et …)'], 1),
  'Tunni 37 otsus ja kaudne kõne on soojendus.');
const missed38 = missed('038', 37, `Näide: hääletasin poolt ja maksan osadena, ${euro(byBranch(ROWS37, 'month', { scenario: 'poolt' }).O)} kuus. Margus ütles, et kui enamus on poolt, maksavad kõik. Helgile ütlesin, et ka tema võib maksta osadena.`);
const goal38 = block('038_d_goal', 'text', 'white', '', {
  heading: 'Remont seina taga',
  text: `Sinu seinanaaber Sander (korter 8) teeb vannitoas remonti. Sa õpid eksamiks: teisipäeviti ja neljapäeviti kell 10.00–11.30 on sul e-tund, kus pead rääkima. Täna on neljapäev, 13. mai. Sa ei näinud remondi teadet, sõber leidis selle trepikojast põrandalt. Otsusta, kus e-tunnis oled, ja lepi Sandriga kokku. Pea meeles maja korda: remonti võib teha tööpäeviti kell ${HOUSE.repairWeek}.`,
});
const notice38text = purpose(block('038_d_sign', 'text', 'white', '', {
  heading: 'Teade trepikojas',
  text: `**Head naabrid!** Korteris 8 on vannitoa remont ${REPAIR38.from} ${REPAIR38.to}, tööpäeviti kell ${REPAIR38.hours}. Vabandan müra pärast! Küsimuste korral koputage. *Sander, korter 8*\n\n**Kus saab e-tunnis olla (hind ühe päeva kohta):** raamatukogu õpperuum ${euro(PLACE38.R.day)} (broneerimine) · kaastöötamisruum ${euro(PLACE38.T.day)} · Kadri juures: bussipilet edasi-tagasi ${euro(PLACE38.M.day)} · kodus 0 €.\n\n*${NOTE}*`,
}, 'half'), 'Teade annab remondi aja; hinnad on arvutuse alus. Teate puudumine („ma ei näinud teadet”) on vestluse algus.');
const kadri38 = voiceChat('038_d_kadri', L38, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-38.mp3', 22, KADRI_38,
  'Miks oli Kadri alguses vihane? Millal oli Kadri naabri remondis kõige suurem müra? Mida Kadri soovitab?', '19:10');
const fit38 = purpose(teach((B.planning('038_d_fit', 'Kus ma e-tunnis olen?',
  'Arutage paaris või õpetajaga. Kirjuta iga koha kohta üks pluss ja üks miinus. Siis kirjuta, mida tahad Sandrilt küsida.',
  ['K · kodus', 'R · raamatukogu', 'T · kaastöötamisruum', 'M · Kadri juures', 'Mida küsin Sandrilt?'], 1)),
'Один на один: обсуждаете. Подведите: какие дни мешают (вт/чт 10–11.30), сколько их за 3 недели (6); вопрос Сандеру — когда самый сильный шум (подсказка из голосового Кадри).'),
'Õpilane seob e-tunnid remondi ajaga; viimane rida valmistab ette vestluse.');
const fitHelp38 = help('038_d_help', [
  'Mitu e-tundi on sul remondi ajal? Loe teisipäevad ja neljapäevad kokku.',
  'Kas Sandri remondis on müra igal päeval ühesugune?',
  'Mida maja kord ütleb remondi aja kohta?',
]);
const first38 = purpose(block('038_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kus sa e-tunnis oleksid? (Hiljem võid muuta.)',
  options: Object.entries(PLACE38).map(([id, p]) => ({ id, label: `${id} · ${p.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne naabri infot.');
const notice38 = block('038_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma nägin **teadet**. · Ma ei näinud **teadet**.',
    '2) Ma sain **kirja** kätte. · Ma ei saanud **kirja**.',
    '3) **Kahjuks ma ei saa** remonti edasi lükata, **sest** meister on ainult siis vaba. **Aga ma võiksin** …',
    'Mis vorm on sõnal pärast „ei” (ei näinud …)? Mis kolm osa on viisakas keeldumises?',
  ].join('\n'),
}, 'half');
const rule38 = block('038_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Eituses on sihitis alati **osastavas**: ma ei näinud teadet, ma ei saanud kirja, ma ei tea tema numbrit.',
    'Viisakas keeldumine = **kahjuks** + **põhjus (sest …)** + **pakkumine (aga ma võiksin …)**.',
    'Kui sa ei saa nõus olla: **Ma saan aru, aga …** · **See ei sobi mulle, sest …**',
    'Vene keeles: *Я не видел объявления · К сожалению, не могу, потому что… но мог бы…*',
  ],
}, 'half');
const calc38 = purpose(block('038_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju maksab õppimine mujal?',
  instruction: 'Arvesta praegu kõiki e-tunde remondi ajal. Kokku = e-tunde × hind päevas.',
  columns: CALC38.map((id) => `${id} · ${PLACE38[id].name}`),
  rows: [
    { label: 'E-tunde remondi ajal', values: CALC38.map(() => LESSONS38.during), unit: '' },
    { label: 'Hind päevas', values: CALC38.map((id) => PLACE38[id].day), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Kokku', answers: CALC38.map((id) => byBranch(ROWS38, 'cost', { scenario: 'teade' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab teate põhjal; naabri info muudab päevade arvu.');
const calcHelp38 = help('038_p_help', ['Igas veerus: e-tunde × hind päevas.', `R: ${LESSONS38.during} × ${PLACE38.R.day}.`, 'K: kodus on tasuta, aga kas seal saab rääkida?']);
const call38 = stage(purpose(teach(block('038_p_call', 'infogap', 'white', 'g_use', {
  title: 'Räägi seinanaabriga.',
  instruction: 'Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Sander. Siis vahetage rollid (Liina, vt ülesanne 6).',
  roleA: 'Mine korterisse 8. Ütle, et sa ei näinud teadet. Selgita oma e-tunde. Küsi: **millal on kõige suurem müra**, **kas e-tundide ajal saaks vaiksemalt**, **kas remondi aega saab muuta**. Kui Sander keeldub, küsi, mida ta saaks asemele pakkuda. Korda kokkulepe üle.',
  roleB: `Sa oled Sander, korter 8. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Teate panid trepikotta tahvlile, võib-olla kukkus see maha. Kõige suurem müra on ainult esimesel nädalal, ${SANDER_B.loud} (vanad plaadid võetakse maha). Seda ei saa muuta: „Kahjuks ei saa, meister on vaba ainult siis.” Alates teisest nädalast on vaiksem; sa palud meistril teisipäeviti ja neljapäeviti puurida ainult pärast kella ${SANDER_B.after}. Kui naabril on esimesel nädalal teisipäeval tund, maksad sa tema eest ühe päeva kaastöötamisruumis (${euro(SANDER_B.pays)}).\n\n**Rollivahetus (Liina):** sa oled üürileandja. Tahad teha köögis remonti 7.–11. juunini. Liina ütleb, et tal on siis eksam. Sa võid remondi edasi lükata, aga siis on see juulis kaks nädalat.`,
  foundPrompt: 'Mida Sander ütles? (müra, mida ei saa muuta, mida ta pakub) Kirjuta: Sander ütles, et …',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe naabri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Сандер. Отказ «первую неделю изменить нельзя» — обязательно; оплата одного дня (9 €) — только если ученик спросил, что сосед может предложить взамен.'),
'Infolünk: müra aeg ja naabri pakkumine selguvad ainult küsides; naaber keeldub ühest palvest.'), 5, 30, 'Kasuta', 'complain');
const twist38 = block('038_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust naabriga.',
  from: 'Sander',
  text: `„Halb uudis: plaadid jäid hiljaks. Remont kestab ühe nädala kauem, kuni ${REPAIR38.longer}. Vabandust!” Mida see sinu e-tundidele tähendab?`,
});
const choice38 = purpose(block('038_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Kus ma õpin?',
  instruction: 'Arvesta vestluse ja uue sõnumiga. Kus sa e-tundides oled?',
  options: Object.entries(PLACE38).map(([id, p]) => ({ id, label: `${id} · ${p.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: kus oled, mis päevadel, palju see maksab ja milles Sandriga kokku leppisite.',
  minWords: 30, carry: 'remont', carryLabel: 'Minu e-tunnid remondi ajal',
}), 'Iga koht on põhjendatult võimalik; kodus jäämine on hea, kui kokkulepe on olemas.');
const sms38 = purpose(B.planning('038_p_sms', 'Sõnum Sandrile.', 'Kinnita kokkulepe kirjalikult. Kolm lühikest lauset.',
  ['Milles me kokku leppisime? Kui ei leppinud, siis miks?', 'Mida sa ei saa / millest keeldusid?', 'Aitäh ja üks palve'], 1),
'Kirjalik kinnitus — mooduli lõpu oskus (kirjalik kokkulepe).');
const carry38 = carryF('038', 'Tunni 39', 'Kirjuta ka, mida Sander ütles.', ['Milles leppisime Sandriga kokku? Kui ei leppinud, siis miks?', 'Mida Sander ütles? (Sander ütles, et …)', 'Kus ma õpin ja palju see maksab?', 'Mis jäi lahtiseks?']);
const analyse38 = stage(purpose(block('038_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb teade on parem?',
  instruction: 'Kaks naabrit panevad trepikotta teate. Kumb teade aitab naabreid rohkem ja miks?',
  options: [
    { id: '1', label: '„Remont. Vabandust.”' },
    { id: '2', label: '„Head naabrid! Korteris 12 on köögi remont 2.–6. augustini, kell 9–17. Kõige suurem müra on 2. augustil. Küsimused: koputage. Vabandan!”' },
  ],
  askBackup: false, reasonPrompt: 'Mis peab heas teates olema? Kirjuta neli asja.', minWords: 12, carry: '',
}), 'Õpilane näeb hea teate osi (mis, millal, kõige suurem müra, kontakt) — need on kodus tema enda teates.'), 6, 18, 'Analüüsi ja kontrolli');
const liina38 = block('038_p_liina', 'text', 'white', '', {
  heading: 'Uus olukord: Liina ja üürileandja',
  text: `Liina üürileandja kirjutab: „Tahan järgmisel nädalal teie köögis remonti teha.” Aga Liinal on siis tähtis eksam ja ta õpib kodus. Liina tahab viisakalt keelduda.`,
}, 'half');
const liinaTalk38 = purpose(teach({ ...B.speaking('038_p_liina_talk', 'Keeldu Liina eest.',
  'Räägi 2 minutit, ilma paberita: sina oled Liina. Keeldu viisakalt, selgita põhjust ja paku teist aega.',
  ['Kahjuks …, sest …', 'Mida pakun?', 'Mis siis, kui üürileandja ei nõustu?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — арендодатель; на 60-й секунде: «Aga juulis ei ole meistrit.» — ученик ищет третий вариант. Считайте части отказа: kahjuks + sest + aga võiksin.'),
'Ülekanne tunnis: teine suhe (üürileandja), sama oskus — viisakas keeldumine.');
const crit38 = criteria('038_p_criteria', [
  { name: 'Otsus', d0: 'Kohta ei ole valitud.', d1: 'Koht on, aga ilma päevade või summata.', d2: 'Koht on põhjendatud päevade, summa ja kokkuleppega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Arvestasin uue infoga ja selgitasin, kas ja miks mu plaan muutub.' },
  { name: 'Suhtlus', d0: 'Ei küsinud naabrilt.', d1: 'Küsisin, aga keeldumise järel ei küsinud muud võimalust.', d2: 'Küsisin müra aja kohta, kuulasin keeldumist ja leidsime asendusvõimaluse.' },
  { name: 'Keel', d0: 'Keeldumine on järsk; eitus valesti.', d1: 'Osa vorme õigesti.', d2: 'Eitus + osastav (ei näinud teadet) ja viisakas keeldumine õigesti.' },
]);
const desk38 = answersAtHome('038_t_desk', 'Naabri vastused ja võti', [
  `Sander: teade oli tahvlil, võib-olla kukkus maha. Suur müra ainult ${SANDER_B.loud}; seda ei saa muuta. Alates teisest nädalast puuritakse teisipäeviti ja neljapäeviti ainult pärast kella ${SANDER_B.after}. Teisipäeval, 18. mail maksab Sander minu eest ühe päeva kaastöötamisruumis (${euro(SANDER_B.pays)}).`,
  `Uudis (loe pärast vestlust): remont kestab ${REPAIR38.longer} (veel kaks e-tunni päeva).`,
  `Teate järgi (${LESSONS38.during} päeva): ${keyLine(ROWS38, 'cost', { scenario: 'teade' })}. Kokkuleppega (ainult 18. mai): ${keyLine(ROWS38, 'cost', { scenario: 'kokkulepe' })}.`,
  `Pärast uudist ilma kokkuleppeta (${LESSONS38.during + LESSONS38.longer} päeva): ${keyLine(ROWS38, 'cost', { scenario: 'teade + uudis' })}. Kokkuleppega ei muutu midagi: ${keyLine(ROWS38, 'cost', { scenario: 'kokkulepe + uudis' })} (puurimine pärast kella ${SANDER_B.after}).`,
  'Rollivahetus (Liina): remondi võib edasi lükata, aga siis juulis kaks nädalat.',
]);
const sign38 = purpose(teach(halfOf(B.examWriting('038_t_sign', 'Minu teade naabritele.',
  'Nüüd teed sina remonti. Kirjuta trepikotta teade, umbes 50 sõna.', 'teade', {
    situation: 'Sa värvid järgmisel nädalal oma korteri seinu ja teed natuke puurimist.',
    points: ['mis remont', 'mis päevadel ja mis kell', 'millal on kõige suurem müra', 'kuidas sinuga ühendust saab'],
    words: [40, 60], opening: 'Head naabrid!', closing: '',
  })), 'W1: все 4 пункта; дни + время (tööpäeviti kell …, maja kord 8–19); вежливость (vabandan, palun).'),
'Ülekanne kodus: õpilane on nüüd ise remondi tegija ja kirjutab teate nelja punktiga.');
const voice38 = purpose(halfOf(B.speaking('038_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Kuidas su remondiga läks?” Salvesta 60–90-sekundiline vastus: mida Sander ütles, milles leppisite kokku ja kus sa õpid.',
  ['Mida Sander ütles?', 'Milles leppisime kokku?', 'Kus ma õpin?'], [60, 90], 'Sander ütles, et … · Kahjuks ta ei saanud … · Me leppisime kokku, et …')),
'Iga haru saab vastata, ka „kokkulepet ei tulnud, sest …”.');
const TEACHER_PAGE_38 = {
  goal: 'Сосед за стеной (Сандер, кв. 8) делает ремонт ванной: ученик не видел объявления (eitus + osastav), считает, сколько стоит учиться в другом месте, договаривается о тихих часах, слышит вежливый отказ и находит компромисс; новость — ремонт на неделю дольше.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, объявление, голосовое Кадри → станция 4 (расчёт) → станция 5: разговор → новость → «Kus ma õpin?» + сообщение Сандеру + полоса. Märka — подсказкой; анализ и Лийна — дома.',
  hook: 'Без подсказки: «Kas sinu naabrid on remonti teinud? Mis siis juhtus?»',
  plan: [
    '0–7: Meenuta — голос и платёж (урок 37) по памяти, потом сверка.',
    '7–22: Avasta — цель → объявление и цены мест → голосовое Кадри → плюсы/минусы мест → первый выбор.',
    '22–30: Märka — ei näinud teadet (osastav), три части вежливого отказа; правило по кнопке.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — разговор с Сандером по карточке B → новость → «Kus ma õpin?» → сообщение Сандеру.',
    '72–80: Analüüsi — какое объявление лучше.',
    '80–90: Kontrolli — Лийна отказывает арендодателю, 2 минуты → полоса «Minu otsus → järgmine tund» → самооценка. Дом: своё объявление о ремонте (W1), голосовое Кадри.',
  ],
  sources: [
    `E-tunnid во время ремонта: вт/чт 18., 20., 25., 27. мая, 1., 3. июня = ${LESSONS38.during}; новость добавляет 8. и 10. июня.`,
    `Расчёт (по объявлению, ${LESSONS38.during} дней): ${keyLine(pick(ROWS38, CALC38), 'cost', { scenario: 'teade' })}.`,
    `Карточка B: громко только ${SANDER_B.loud} (из уроков — только вторник 18.05); изменить нельзя (отказ); со 2-й недели сверлят по вт/чт только после ${SANDER_B.after}; за 18.05 Сандер платит день коворкинга ${euro(SANDER_B.pays)}. С договорённостью: ${keyLine(ROWS38, 'cost', { scenario: 'kokkulepe' })}.`,
    `Все ветки после новости: без договорённости ${keyLine(ROWS38, 'cost', { scenario: 'teade + uudis' })}; с договорённостью ничего не меняется (${keyLine(ROWS38, 'cost', { scenario: 'kokkulepe + uudis' })}). K — дома: 2 в «Otsus», только если есть договорённость про тихие часы; без неё — 1 (6–8 уроков в шуме). R/T/M — обоснованно. «Jään oma otsuse juurde» после новости — 2 в «Uus info», если объяснил, почему не меняется.`,
    'Лийна (смена ролей): ремонт можно перенести, но тогда в июле на две недели.',
  ].join('\n'),
  groups: 'Пара: A — жилец, B — Сандер (карточка в ключе), потом смена ролей: Лийна и арендодатель. Один на один: вы — Сандер. Группа: Сандер + два соседа с разными расписаниями.',
  errors: [
    '«Ma ei näinud teade» — ma ei näinud teadet (eitus + osastav).',
    '«Ma ei saanud kiri» — ma ei saanud kirja.',
    '«Ei, ei saa» без причины — kahjuks ei saa, sest …, aga …',
    '«Kas teil saaks vaiksemalt?» — kas te saaksite vaiksemalt puurida / kas võiks olla vaiksem?',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_38 + '»',
    'Карточка B — в ключе у «Räägi seinanaabriga». Новость — после разговора.',
    'Дом, цены и даты вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 39 „Hoovi raha” — Harno S1b: agree with a neighbour and write the agreement; final: plan ==================
const L39 = 'b1v7-039';
const BUDGET39 = 400;
const IDEAS39 = {
  pink: ['pink ukse juurde', 180],
  peenar: ['lillepeenar ja lilled', 60],
  liivakast: ['laste liivakast', 150],
  rattad: ['rataste hoidja (10 rattale)', 240],
  grill: ['grill ja laud', 120],
  valgus: ['valgustus (2 lampi)', 200],
};
// four sample plans for the calculation (not the answer: the pair agrees on its own plan)
const IDEA_LETTER = { pink: 'P', peenar: 'L', liivakast: 'S', rattad: 'R', grill: 'G', valgus: 'V' };
const PLANS39 = {
  1: { items: ['pink', 'liivakast'] },
  2: { items: ['rattad', 'peenar'] },
  3: { items: ['valgus', 'pink'] },
  4: { items: ['grill', 'liivakast', 'peenar'] },
};
const price39 = (items, free = []) => sum(items.map((k) => (free.includes(k) ? 0 : IDEAS39[k][1])));
const ROWS39 = branchTable(PLANS39, { hind: { free: [] }, uudis: { free: ['pink'] } }, (p, s) => {
  const total = price39(p.items, s.free);
  return { total, left: sum(BUDGET39, -total) };
});
const CALC39 = Object.keys(PLANS39);
const HELGI_B = { kids: 'kaks lapselast igal nädalavahetusel', grillUntil: '21.00' };
const MARGUS_39 = 'Tere! Siin Margus. Ühistu annab sel kevadel hoovi jaoks nelisada eurot. Juhatus palub, et sina ja Helgi korterist viis teeksite ettepaneku: mida me ostame. Ideed ja hinnad on majagrupis. Leppige omavahel kokku ja saatke mulle kirjalik kokkulepe hiljemalt reedel, kahekümne esimesel mail, kell kuus õhtul.';

const recall39 = purpose(B.planning('039_d_recall', 'Minu seinanaaber.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Milles me Sandriga kokku leppisime? (Kui ei leppinud: miks?)', 'Mida Sander ütles? (Sander ütles, et …)', 'Kus ma õpin ja palju see maksab?'], 1),
  'Tunni 38 kokkulepe ja keeldumine on soojendus; täna lepitakse kokku kahekesi.');
const missed39 = missed('039', 38, `Näide: Sander ütles, et suur müra on ainult esimesel nädalal ja seda ei saa muuta. Leppisime kokku, et pärast seda puuritakse e-tundide päevadel alles pärast kella 12. Ühel päeval olen kaastöötamisruumis, Sander maksab ${euro(SANDER_B.pays)}.`);
const goal39 = block('039_d_goal', 'text', 'white', '', {
  heading: 'Hoovi raha',
  text: `Ühistu annab hoovi jaoks **${euro(BUDGET39)}**. Sina ja naaber Helgi peate kokku leppima, mida osta, ja saatma esimehele kirjaliku kokkuleppe. Sul on jalgratas, keldrisse on seda raske tassida. Suvel tahaksid sõpradega õues grillida. Kõigepealt kuula esimeest, siis vaata ideid.`,
});
const margus39 = voiceChat('039_d_margus', L39, 'Esimees Margus saatis häälsõnumi.', 'Margus', 'M', 'margus-39.mp3', 22, MARGUS_39,
  'Palju raha ühistu annab? Kes peavad kokku leppima? Mis ajaks ja kuidas tuleb vastata?', '18:05');
const ideas39 = purpose(block('039_d_ideas', 'text', 'white', '', {
  heading: 'Ideed majagrupis',
  text: [...Object.values(IDEAS39).map(([name, price]) => `**${name}** — ${euro(price)}`), `*${NOTE}*`].join('\n\n'),
}, 'half'), 'Kuus ideed ja hinnad (Harno S1b ideekaardi kuju); hinnad on arvutuse alus.');
const fit39 = purpose(teach((B.planning('039_d_fit', 'Kellele mis sobib?',
  'Arutage paaris või õpetajaga. Kes hoovi kasutavad ja mida nad vajavad? Siis kirjuta.',
  ['Lapsed (laste …)', 'Vanemad inimesed', 'Rattaga sõitjad (rataste …)', 'Mida ma ise kõige rohkem tahan?', 'Mida ma Helgilt küsin?'], 1)),
'Один на один: обсуждаете, кто пользуется двором. Ученик сам называет свои желания (велосипед, гриль) и думает, что может быть важно пожилой соседке.'),
'Õpilane seob ideed inimestega; viimane rida valmistab ette vestluse.');
const fitHelp39 = help('039_d_help', [
  'Kes on hoovis päeval, kes õhtul?',
  'Mis on sinu enda soov? Kas see sobib ka teistele?',
  `Kui palju võib kokku kulutada? (${euro(BUDGET39)})`,
]);
const first39 = purpose(block('039_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mis on sinu jaoks kõige tähtsam? (Hiljem võid muuta.)',
  options: Object.entries(IDEAS39).map(([id, [name]]) => ({ id: IDEA_LETTER[id], label: name })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Õpilase oma soov enne naabri soove — kompromiss on vestluse sisu.');
const notice39 = block('039_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **lapse** mänguasi · **laste** liivakast',
    '2) **ratta** lukk · **rataste** hoidja',
    '3) **naabri** auto · **naabrite** kokkulepe',
    '4) **elaniku** soov · **elanike** pink',
    'Kus räägitakse ühest, kus mitmest? Mis on mitmuse sõna lõpus (laste, rataste, naabrite, elanike)?',
  ].join('\n'),
}, 'half');
const rule39 = block('039_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Mitmuse omastav: **-te** / **-de**: laps → **laste**, ratas → **rataste**, naaber → **naabrite**, lill → **lillede**, pink → **pinkide**.',
    '-ik: elanik → **elanike**; -ja: töötaja → **töötajate**; -ne: õpilane → **õpilaste**.',
    'Mitmuse omastav + **jaoks / eest / juures**: laste jaoks, elanike eest, naabrite juures.',
    'Vene keeles: *песочница для детей · стоянка велосипедов · мнение жильцов*',
  ],
}, 'half');
const mine39 = purpose(B.planning('039_d_mine', 'Minu ettepanekud.', 'Kirjuta kaks lauset. Kasuta mitmuse omastavat ja tingivat.',
  ['Me võiksime osta … (kelle jaoks?)', 'Oleks hea, kui … (laste, elanike, naabrite …)'], 1),
'Õpilane valmistab ette ettepanekud kokkuleppe vestluseks.');
const calc39 = purpose(block('039_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis mahub 400 euro sisse?',
  instruction: `Neli näidisplaani: ${CALC39.map((id) => `${id} = ${PLANS39[id].items.map((k) => IDEAS39[k][0]).join(' + ')}`).join('; ')}. Kokku = asjade hinnad. Alles jääb = ${BUDGET39} € − kokku.`,
  columns: CALC39,
  rows: [
    { label: 'Esimene asi', values: CALC39.map((id) => IDEAS39[PLANS39[id].items[0]][1]), unit: '€' },
    { label: 'Teine asi', values: CALC39.map((id) => IDEAS39[PLANS39[id].items[1]][1]), unit: '€' },
    { label: 'Kolmas asi', values: CALC39.map((id) => (PLANS39[id].items[2] ? IDEAS39[PLANS39[id].items[2]][1] : 0)), unit: '€' },
  ],
  ask: [
    { key: 'total', label: 'Kokku', answers: CALC39.map((id) => byBranch(ROWS39, 'total', { scenario: 'hind' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC39.map((id) => byBranch(ROWS39, 'left', { scenario: 'hind' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, mis kombinatsioonid mahuvad eelarvesse; päris plaan sünnib vestluses.');
const calcHelp39 = help('039_p_help', ['Iga asja hind on tabelis plaani all.', `Alles jääb: ${BUDGET39} − kokku.`, 'Kui alles jääb alla nulli, ei mahu plaan eelarvesse.']);
const call39 = stage(purpose(teach(block('039_p_call', 'infogap', 'white', 'g_use', {
  title: 'Lepi Helgiga kokku.',
  instruction: 'Vestlus 4–5 minutit. Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Helgi. Siis vahetage rollid: kaks kolleegi jagavad köögi raha.',
  roleA: 'Sa oled korterist 7. Sinu soovid: rataste hoidja ja grill. Küsi Helgilt: **mida ta kõige rohkem vajab ja miks**, **kes tema juures külas käivad**, **mille vastu ta on**. Tee ettepanekuid (võiksime, oleks hea, kui …). Kui sa millestki loobud, ütle miks. Leppige kokku 2–3 asja, mis mahuvad eelarvesse.',
  roleB: `Sa oled Helgi, korter 5, 74-aastane. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Sul on vaja **pinki ukse juurde**: poest tulles tahad puhata, kaua seista sa ei jaksa. Eelmisel talvel kukkusid pimedas hoovis — **valgustus** on sulle väga tähtis. Sinu juures käivad ${HELGI_B.kids} — liivakast oleks tore. **Grilli vastu oled sa kindlasti**: suits tuleb sinu aknasse. „Kahjuks ma ei saa sellega nõus olla.” Kui naaber väga palub: grill võib olla kaugel nurgas ja ainult kella ${HELGI_B.grillUntil}-ni. Rataste hoidja on sulle ükskõik, aga mitte sinu akna alla.\n\n**Rollivahetus (kolleegid):** kontoril on köögi jaoks 150 €. Üks tahab kohvimasinat (120 €), teine uut külmkappi (140 €).`,
  foundPrompt: 'Mida Helgi ütles? (mida vajab, miks, mille vastu on) Kirjuta: Helgi ütles, et …',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Helgi vastuseid töölehelt „Kodus”.',
}), 'Harno S1b по сути: договориться с партнёром. Вы — Хельги. Скамейка и свет — если спросил «что нужно»; против гриля — твёрдо; компромисс (угол, до 21) — только если ученик настойчиво и вежливо просит.'),
'Infolünk + S1b: kokkulepe sõltub naabri vajadustest, mis selguvad ainult küsides.'), 5, 30, 'Kasuta', 'plan');
const twist39 = block('039_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust Helgiga.',
  from: 'Margus',
  text: '„Hea uudis: linn annab majadele ühe pingi tasuta, kui taotlus on esitatud hiljemalt reedel. Taotluse peab kirjutama üks teist kahest.” Kas teie kokkulepe muutub? Kes kirjutab taotluse?',
});
const choice39 = purpose(block('039_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Meie kokkulepe.',
  instruction: 'Arvesta vestluse ja uue sõnumiga. Mis saab teie kokkuleppest?',
  options: [
    { id: '1', label: '1 · Jääme esimese kokkuleppe juurde' },
    { id: '2', label: '2 · Muudame kokkulepet' },
    { id: '3', label: '3 · Me ei jõudnud kokkuleppele' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida ostate, palju see maksab ja millest loobusite. Kui kokkulepet ei ole: mida pakute Margusele?',
  minWords: 30, carry: 'hoov', carryLabel: 'Meie hoovi kokkulepe',
}), 'Iga haru on põhjendatult võimalik; ka „ei jõudnud kokkuleppele”, kui on kaks ettepanekut ja põhjused.');
const deal39 = purpose(B.planning('039_p_deal', 'Meie kirjalik kokkulepe Margusele.',
  'Kirjuta kokkulepe nii, et Margus saab aru. Kui kokkulepet ei tulnud: kaks lahendust, hinnad ja järgmine samm.',
  ['Mida ostame?', 'Palju see maksab ja palju jääb alles?', 'Kes mida teeb ja mis ajaks?', 'Millest loobusime ja miks?'], 1),
'Mooduli lõpu tegevus: kirjalik kokkulepe naabriga.');
const carry39 = carryF('039', 'Tunni 40', 'Kirjuta summa ja tähtaeg täpselt.', ['Mida ostame või millised kaks lahendust pakkusime?', 'Palju maksab, palju jääb alles?', 'Kes mida teeb edasi?', 'Mida Helgi ütles? (Helgi ütles, et …)']);
const s1b39 = stage(purpose(teach(B.ideaCard('039_p_s1b', 'Harno: leppige kokku.',
  'Uus olukord. Rääkige paaris 3–4 minutit. Pakkuge, põhjendage, keelduge viisakalt ja jõudke ühe otsuseni.',
  'Teie keelekursus lõpeb. Kursusel on 10 õppijat ja lõpupeoks 100 €. Kõik peavad saama tulla, ka need, kes töötavad õhtuti.',
  ['kohvik (9 € inimese kohta)', 'piknik pargis (40 € kokku)', 'kino (8 € inimese kohta)', 'õhtusöök kellegi juures (60 € kokku)', 'muuseum (6 € inimese kohta)', 'karaoke (ruum 60 €)'],
  'Leppige kokku üks tegevus, aeg ja hind ning öelge, miks see sobib kõigile.', [180, 240]),
'Формат Harno S1b: оценивайте предложение + причина, вежливый отказ, итоговая договорённость. Один на один: вы — партнёр, который сначала против всего.'),
'Harno S1b vorming uues olukorras: kokkuleppe oskus ilma kaardita.'), 6, 18, 'Analüüsi ja kontrolli');
const crit39 = criteria('039_p_criteria', [
  { name: 'Otsus', d0: 'Kokkulepet ega ettepanekut ei ole.', d1: 'Kokkulepe on, aga ilma summa või põhjuseta.', d2: 'Kokkulepe mahub eelarvesse ja on põhjendatud mõlema naabri vajadustega (või pakkusin kaks põhjendatud lahendust eelarve piires).' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Ütlesin, kas kokkulepe muutub, ja kes teeb mida.' },
  { name: 'Suhtlus', d0: 'Rääkisin ainult oma soovidest.', d1: 'Küsisin naabri soove, aga ei pakkunud kompromissi.', d2: 'Küsisin, kuulasin keeldumist ja pakkusin kompromissi.' },
  { name: 'Keel', d0: 'Vormid takistavad arusaamist.', d1: 'Mõned vormid õigesti.', d2: 'Ettepanekud tingivas ja mitmuse omastav õigesti (laste, rataste, elanike).' },
]);
const desk39 = answersAtHome('039_t_desk', 'Helgi vastused ja võti', [
  `Helgi: vajab pinki ukse juurde (ei jaksa kaua seista); valgustus on väga tähtis (kukkus talvel pimedas); ${HELGI_B.kids} → liivakast oleks tore; grilli vastu (suits aknasse); kui väga palutakse — grill kaugel nurgas ja kella ${HELGI_B.grillUntil}-ni. Rataste hoidja — ükskõik, aga mitte tema akna alla.`,
  'Uudis (loe pärast vestlust): linn annab ühe pingi tasuta, kui taotlus on esitatud hiljemalt reedel.',
  `Näidisplaanid: kokku ${keyLine(ROWS39, 'total', { scenario: 'hind' })}; alles ${keyLine(ROWS39, 'left', { scenario: 'hind' })}.`,
  `Tasuta pingiga: kokku ${keyLine(ROWS39, 'total', { scenario: 'uudis' })}; alles ${keyLine(ROWS39, 'left', { scenario: 'uudis' })}.`,
  'Rollivahetus (kolleegid): 150 € — mõlemat ei saa; kompromiss nt kohvimasin nüüd, külmkapp järgmisel aastal.',
]);
const ivan39 = block('039_t_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivani maja hoov',
  text: `Ivan elab teises majas. Seal leppisid naabrid kokku, et ostavad hoovi laste liivakasti ja kaks pinki. Ivan peab sellest kirjutama majagruppi teate.\n\n*${NOTE}*`,
}, 'half');
const sign39 = purpose(teach(halfOf(B.examWriting('039_t_sign', 'Teade majagruppi.',
  'Kirjuta Ivani eest teade, umbes 50 sõna.', 'teade', {
    situation: 'Naabrid leppisid kokku, mida hoovi ostetakse.',
    points: ['mida ostetakse', 'kelle jaoks', 'millal see hoovi tuleb', 'kuidas naabrid saavad aidata'],
    words: [40, 60], opening: 'Head naabrid!', closing: 'Ivan',
  })), 'W1: все 4 пункта; mitmuse omastav (laste jaoks, elanike) и время.'),
'Ülekanne kodus: kokkulepe antakse kirjalikult edasi teistele naabritele.');
const voice39 = purpose(halfOf(B.speaking('039_t_voice', 'Häälsõnum Helgile.',
  'Salvesta Helgile 60–90-sekundiline sõnum: mida Margus ütles, mida te ostate ja kes mida teeb.',
  ['Mida Margus ütles?', 'Mida ostame?', 'Kes mida teeb?'], [60, 90], 'Margus ütles, et … · Me ostame laste … · Mina …')),
'Iga haru saab vastata, ka „me ei jõudnud kokkuleppele, aga …”.');
const TEACHER_PAGE_39 = {
  goal: 'Harno S1b по сути: ученик и соседка Хельги договариваются, на что потратить 400 € для двора (6 идей), записывают письменную договорённость председателю; новость — город даёт скамейку бесплатно. Грамматика: мн. ч. родительный (laste, rataste, elanike).',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → цель, голосовое, идеи → станция 5: разговор с Хельги → новость → «Meie kokkulepe» + письменная договорённость → S1b → полоса. Märka и расчёт — дома.',
  hook: 'Без подсказки: «Mida sinu maja hoovis on? Mida seal puudu on?»',
  plan: [
    '0–7: Meenuta — договорённость с Сандером по памяти, потом сверка.',
    '7–22: Avasta — цель → голосовое Маргуса → 6 идей с ценами → кто пользуется двором → первый выбор.',
    '22–30: Märka — ед. ↔ мн. ч. родительный (-te/-de, elanike); правило по кнопке; два своих предложения.',
    '30–42: Harjuta — 4 образцовых плана (ключ ниже).',
    '42–72: Kasuta — договорённость с Хельги по карточке B → новость → «Meie kokkulepe» → письменная договорённость Маргусу.',
    '72–90: Analüüsi ja kontrolli — S1b в новой ситуации (выпускной курса, 100 €) → полоса «Minu otsus → järgmine tund» → самооценка. Дом: объявление за Ивана (W1), голосовое Хельги.',
  ],
  sources: [
    `Образцовые планы: ${CALC39.map((id) => `${id} = ${PLANS39[id].items.map((k) => IDEAS39[k][0]).join(' + ')}`).join('; ')}. Итого ${keyLine(ROWS39, 'total', { scenario: 'hind' })}; остаток ${keyLine(ROWS39, 'left', { scenario: 'hind' })}.`,
    `Со скамейкой бесплатно: итого ${keyLine(ROWS39, 'total', { scenario: 'uudis' })}; остаток ${keyLine(ROWS39, 'left', { scenario: 'uudis' })}.`,
    `Карточка B: скамейка (не может долго стоять), свет (упала зимой), внуки → песочница, против гриля (компромисс: в дальнем углу до ${HELGI_B.grillUntil}), стоянка велосипедов — не под её окном.`,
    `Все ветки: 1 — договорённость остаётся (2 в «Uus info», если сказал, кто пишет заявление и что делает со сэкономленными деньгами или почему не берёт). 2 — меняют (например, скамейка от города + свет 200 + стоянка 240 = 440 > 400 — не влезает; свет + песочница 350 при бесплатной скамейке — влезает). 3 — нет договорённости: 2, если два предложения с причинами и сроком. Любая договорённость в пределах ${euro(BUDGET39)} и с учётом обоих — 2 в «Otsus».`,
    'Смена ролей (коллеги, 150 €): кофемашина 120 / холодильник 140 — вместе нельзя; принять любой обоснованный компромисс.',
  ].join('\n'),
  groups: 'Пара: A — жилец кв. 7, B — Хельги (карточка в ключе), потом смена ролей: коллеги и 150 €. Один на один: вы — Хельги. Группа 3–4: два жильца + Хельги + наблюдатель записывает договорённость.',
  errors: [
    '«Lapsede liivakast» — laste liivakast.',
    '«Rattade hoidja» — rataste hoidja.',
    '«Elanikute pink» — elanike pink.',
    'Предложение без причины — «Miks?» (Harno S1b: ettepanek + põhjus).',
  ],
  notes: [
    'Голос Маргуса (текст): «' + MARGUS_39 + '»',
    'Карточка B — в ключе у «Lepi Helgiga kokku». Новость — после разговора.',
    'Дом, цены и даты вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Письменная договорённость — итог модуля (kirjalik kokkulepe).',
  ],
};

// ==== LESSON 40 „Suits rõdult” — the module's four-skill check and defence; final: decide =============================
const L40 = 'b1v7-040';
const ULO_B = { years: 40, yardFrom: '22.00' };
const ANNOUNCE_40 = [
  'Esimene teade. Head elanikud! Teisipäeval, kaheksandal juunil, on majas vesi suletud kella üheksast kolmeni. Palun varuge vett ette.',
  'Teine teade. Laupäeval, kaheteistkümnendal juunil, kell kümme on hoovitööd. Istutame lilli ja värvime pingid. Kõik elanikud on oodatud, kindad annab ühistu.',
  'Kolmas teade. Alates juunist tuleb biojäätmete auto neljapäeviti, mitte esmaspäeviti. Palun ärge pange biojäätmeid kilekotiga konteinerisse.',
];

const recall40 = purpose(B.planning('040_d_recall', 'Meie hoovi kokkulepe.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida me Helgiga hoovi jaoks kokku leppisime (või miks ei leppinud)?', 'Kui palju maksab kokkulepitud lahendus või kumbki ettepanek?', 'Mida Helgi ütles? (Helgi ütles, et …)'], 1),
  'Tunni 39 kokkulepe on mooduli kontrolli soojendus.');
const missed40 = missed('040', 39, 'Näide: Helgi ütles, et tal on vaja pinki ja valgust. Leppisime kokku: pink (linnalt tasuta, taotluse kirjutan mina), valgustus 200 € ja laste liivakast 150 €. Alles jääb 50 €.');
const goal40 = block('040_d_goal', 'text', 'white', '', {
  heading: 'Suits rõdult',
  text: 'See on mooduli kontroll: kuulad, loed, räägid ja kirjutad. Sinu alumine naaber Ülo (korter 3) suitsetab rõdul. Tema rõdu on sinu magamistoa akna all ja öösel tuleb suits tuppa. Kõigepealt kuula ja loe maja teateid. Siis lepi Üloga kokku, kaitse oma otsust ja kirjuta kokkulepe üles.',
});
const listen40 = purpose(B.examListen('040_d_listen', 'Kuula kolme teadet.',
  'Kuula kaks korda. Vali õige vastus.', 'choice', ANNOUNCE_40, [
    ['Millal on majas vesi suletud?', 'teisipäeval kella üheksast kolmeni', 'teisipäeval terve päeva', 'neljapäeval kella üheksast kolmeni'],
    ['Mida palutakse elanikel enne seda teha?', 'vett ette varuda', 'ühistule helistada', 'kraanid kinni panna'],
    ['Mida hoovitöödel tehakse?', 'istutatakse lilli ja värvitakse pinke', 'pannakse uued lambid', 'ehitatakse liivakast'],
    ['Mida annab ühistu hoovitöödeks?', 'kindad', 'lilled', 'värvi'],
    ['Millal tuleb nüüd biojäätmete auto?', 'neljapäeviti', 'esmaspäeviti', 'iga päev'],
  ]), 'Mooduli kontroll, kuulamine (A2 vorm + B1 lühiteated): kolm maja teadet.');
const read40 = purpose(B.adsmatch('040_d_read', 'Loe maja teateid.',
  'Millist teadet (A–E) vajab iga inimene? Kirjuta täht.', [
    ['Maja kord: suitsetamine', ['Trepikojas, liftis ja keldris on suitsetamine keelatud. Rõdul suitsetamist maja kord ei keela, aga palume arvestada naabritega.']],
    ['Pesuruum keldris', ['Pesumasinat saab kasutada kell 8–21. Aja broneerimine tahvlil. Võti on esimehe juures.']],
    ['Suured jäätmed', ['Mööbel ja vanad aknad ei käi konteinerisse. Suurjäätmete auto tuleb kord kuus, järgmine kord laupäeval, 12. juunil.']],
    ['Parkimine', ['Hoovis on 8 kohta elanikele, kohad on korterite numbritega. Külalised pargivad tänaval.']],
    ['Rattaruum', ['Rattaruumi võtme saab esimehelt, tagatisraha 5 €.']],
  ], [
    ['Tiina külaline tuleb autoga ja küsib, kuhu parkida.', 'D'],
    ['Jaan tahab vana diivani ära visata.', 'C'],
    ['Helgi tahab pesu pesta, aga ei tea, kust võtme saab.', 'B'],
    ['Rasmuse sõber tahab trepikojas suitsetada.', 'A'],
    ['Sander ostis jalgratta ja ei taha seda korteris hoida.', 'E'],
  ]), 'Mooduli kontroll, lugemine (Harno B1 lugemine 1: teated ↔ olukorrad). Teade A annab vestluse aluse: rõdul suitsetamine ei ole keelatud.');
const score40 = block('040_d_score', 'text', 'white', '', {
  heading: 'Minu tulemus',
  text: 'Kuulamine: ___ / 5 · Lugemine: ___ / 5 (õpetaja kontrollib pärast tundi).',
});
const mine40 = purpose(teach((B.planning('040_d_mine', 'Mida ma Ülolt palun?',
  'Arutage paaris või õpetajaga: mida maja kord ütleb ja mida sa võid paluda? Siis kirjuta.',
  ['Mida maja kord rõdu kohta ütleb?', 'Mis mind häirib ja millal?', 'Minu palve (tingiv)', 'Mida ma võiksin ise pakkuda?'], 1)),
'Один на один: ученик сам находит в объявлении A, что курить на балконе не запрещено — значит, нужен компромисс, а не требование.'),
'Õpilane näeb, et maja kord ei keela — vaja on kompromissi.');
const mineHelp40 = help('040_d_help', [
  'Loe teadet A: mis on keelatud ja mis mitte?',
  'Kas sa saad nõuda või ainult paluda?',
  'Mida sa võiksid ise teha (aken, aeg)?',
]);
const first40 = purpose(block('040_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa kõigepealt teeksid? (Hiljem võid muuta.)',
  options: [
    { id: 'R', label: 'R · Räägin naabriga' },
    { id: 'K', label: 'K · Kirjutan talle kirja' },
    { id: 'Ü', label: 'Ü · Kirjutan ühistule' },
    { id: 'O', label: 'O · Panen akna kinni ja ootan' },
  ],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus; vestlus toimub igal juhul.');
const notice40 = block('040_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Mooduli kordamine: leia vahe.',
  lines: [
    '1) Ära suitseta! · **Kas te saaksite** öösel mujal suitsetada?',
    '2) Ülo: „**Ma** ei teadnud.” → Ülo ütles, **et ta** ei teadnud.',
    '3) naabri aken · **naabrite** aknad · **elanike** kokkulepe',
    '4) Ei! · **Kahjuks ma ei saa** reedel tulla, **sest** … **aga** …',
    'Milline lause on palve, milline edasiandmine, milline keeldumine?',
  ].join('\n'),
}, 'half');
const rule40 = block('040_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Palve: **kas te saaksite / võiksite** + -da; **oleks tore, kui** te …-ksite.',
    'Edasiandmine: **… ütles, et** …; **… küsis, kas** … (ma → ta, me → nad).',
    'Mitmuse omastav: naabrite, elanike, laste, korterite.',
    'Keeldumine: **kahjuks** + **sest** + **aga ma võiksin** …',
  ],
}, 'half');
const forms40 = purpose(B.transformation('040_p_forms', 'Mooduli vormid.',
  'Muuda lause antud sõnadega. Igas reas on üks mooduli vorm.', [
    ['Jaan: „Ma töötan ainult kodus.”', 'Jaan ütles, et', 'Jaan ütles, et ta töötab ainult kodus.'],
    ['Tiina: „Meil ei ole autot.”', 'Tiina ütles, et', 'Tiina ütles, et neil ei ole autot.'],
    ['Rasmus küsis Helgilt: „Kas te kuulete mu muusikat?”', 'Rasmus küsis, kas', 'Rasmus küsis, kas Helgi kuuleb tema muusikat.|Rasmus küsis Helgilt, kas ta kuuleb tema muusikat.'],
    ['Too mulle võti!', 'kas sa saaksid', 'Kas sa saaksid mulle võtme tuua?|Kas sa saaksid tuua mulle võtme?'],
    ['Ma tahan, et sa lõpetad kell 23.', 'oleks tore, kui', 'Oleks tore, kui sa lõpetaksid kell 23.|Oleks tore, kui sa lõpetaksid kella 23-ks.'],
    ['naabrid + koosolek', 'mitmuse omastav', 'naabrite koosolek'],
    ['lapsed + liivakast', 'mitmuse omastav', 'laste liivakast'],
    ['elanikud + arvamus', 'mitmuse omastav', 'elanike arvamus'],
  ]), 'Mooduli kontroll, grammatika (A2 vorm): tingiv palve, kaudne kõne, mitmuse omastav.');
// the printed keys of the check come from the tasks themselves, so they cannot drift from the sheet
const KEY40_LISTEN = listen40.data.questions.map((q, n) => `${n + 1} ${q.options.split('\n').find((o) => o.startsWith('*')).slice(1)}`).join(' · ');
const KEY40_READ = read40.data.situations.map((x, n) => `${n + 1} ${x.answer}`).join(' · ');
const KEY40_FORMS = forms40.data.rows.map((x, n) => `${n + 1} ${x.answer.split('|')[0]}`).join(' · ');
const formsHelp40 = help('040_p_help', ['Kaudne kõne: ma → ta, meil → neil, mu → tema.', 'Kas sa saaksid + -da (tuua).', 'Mitmuse omastav: mõtle küsimusele „kelle?”. Näide: sõber → sõprade.']);
const call40 = stage(purpose(teach(block('040_p_call', 'infogap', 'white', 'g_use', {
  title: 'Räägi alumise naabriga.',
  instruction: 'Vestlus 4–5 minutit. Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Ülo. Siis vahetage rollid.',
  roleA: 'Mine Ülo juurde (korter 3). Ütle viisakalt, mis juhtub. Küsi: **millal ta tavaliselt suitsetab**, **miks just rõdul**, **kas ta saaks öösel mujal suitsetada**, **mida ta sinult palub**. Kui sa millestki keeldud, paku midagi asemele. Lõpus korrake kokkulepe üle.',
  roleB: `Sa oled Ülo, korter 3. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Sa suitsetad ${ULO_B.years} aastat. Rõdul, sest naine Maie ei luba toas suitsetada. Sa ei teadnud, et suits läheb üles aknasse. Suitsetamist jätta sa ei saa: „Kahjuks ei saa, ma olen proovinud.” Aga pärast kella ${ULO_B.yardFrom} võid sa minna hoovi. Õhtuti suitsetad rõdu teises otsas. Sinu palve: „Kas te saaksite öösel oma akna kinni panna?”\n\n**Rollivahetus:** nüüd on Ülo see, keda häiritakse: ülemise naabri lapsed jooksevad õhtuti. Lapsed lähevad magama kell 21.`,
  foundPrompt: 'Mida Ülo ütles? (millal, miks rõdul, mida ta pakub, mida ta palub) Kirjuta: Ülo ütles, et …',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe naabri vastuseid töölehelt „Kodus”.',
}), 'Мини-S1b + отказ: Юло не бросит курить (вежливый отказ), но предлагает двор после 22 и просит закрыть окно (встречная просьба) — только если спросили. Оценивайте вежливость обеих сторон.'),
'Infolünk: kompromiss selgub ainult küsides; naabril on vastupalve.'), 5, 30, 'Kasuta', 'decide');
const twist40 = block('040_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust naabriga.',
  from: 'Maie, Ülo naine',
  text: '„Tere! Ülo ütles, et te leppisite kokku. Aga ta ei öelnud teile üht asja: ta töötab öövahetustes ja tuleb koju kell kuus hommikul. Siis ta suitsetab alati rõdul. Mida me teeme?” Kas teie kokkulepe muutub?',
});
const choice40 = purpose(block('040_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus.',
  instruction: 'Arvesta vestluse ja uue sõnumiga. Mida sa teed?',
  options: [
    { id: 'K', label: 'K · Jätan kokkuleppe nii, nagu on' },
    { id: 'L', label: 'L · Lepin uuesti kokku' },
    { id: 'A', label: 'A · Muudan ise midagi' },
    { id: 'Ü', label: 'Ü · Kirjutan ühistule' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed, mida uues sõnumis öeldi (… ütles, et …) ja miks sa nii otsustad.',
  minWords: 30, carry: 'suits', carryLabel: 'Minu kokkulepe alumise naabriga',
}), 'Iga haru on põhjendatult võimalik; ühistu on põhjendatud ainult siis, kui õpilane selgitab, miks vestlusest ei piisa.');
const deal40 = purpose(B.planning('040_p_deal', 'Meie kirjalik kokkulepe.',
  'Kirjuta kokkulepe Üloga üles. Üks rida, üks vastus.',
  ['Mida Ülo teeb (millal, kus)?', 'Mida mina teen?', 'Mis muutus uue info pärast?', 'Mis siis, kui kokkulepe ei toimi?'], 1),
'Mooduli lõpu tegevus: kirjalik kokkulepe naabriga.');
const carry40 = carryF('040', 'Mooduli 9', 'Kirjuta ka, kas pead veel kellegagi rääkima.', ['Minu kokkulepe Üloga', 'Mis muutus uue sõnumi pärast?', 'Mida ma ütlen esimehele?', 'Mis jäi lahtiseks?']);
const defence40 = stage(purpose(teach({ ...B.speaking('040_p_defence', 'Kaitse oma kokkulepet.',
  'Räägi 2–4 minutit, ilma paberita: mis oli probleem, mida naaber ütles, milles leppisite kokku ja miks see on hea lahendus. Siis vasta õpetaja kahele küsimusele.',
  ['Mis oli probleem?', 'Mida naaber ütles ja mida pakkus?', 'Miks meie kokkulepe on hea?'], [120, 240]), inLesson: true },
'Защита (Harno суть: kirjeldab, võrdleb, põhjendab). Два вопроса: «Mis juhtub, kui Ülo kokkulepet ei pea?» и «Miks sa ei kirjutanud kohe ühistule?». Оценка по критериям ниже.'),
'Mooduli kaitse: õpilane põhjendab kokkulepet suuliselt.'), 6, 18, 'Analüüsi ja kontrolli');
const crit40 = criteria('040_p_criteria', [
  { name: 'Otsus', d0: 'Kokkulepet ega plaani ei ole.', d1: 'Kokkulepe on, aga ilma aja või põhjuseta.', d2: 'Kokkulepe on täpne (aeg, koht, kes mida teeb) ja põhjendatud.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Arvestasin uue infoga ja ütlesin, kas ja kuidas kokkulepe muutub.' },
  { name: 'Suhtlus', d0: 'Nõudsin, ei küsinud.', d1: 'Küsisin, aga ei vastanud naabri palvele.', d2: 'Küsisin, vastasin naabri palvele ja kordasin kokkulepet.' },
  { name: 'Keel', d0: 'Kaitse ja kirjalik kokkulepe on raskesti arusaadavad.', d1: 'Arusaadav, aga vormid on sageli valed.', d2: 'Arusaadav; tingiv palve, kaudne kõne ja mitmuse omastav õigesti.' },
]);
const desk40 = answersAtHome('040_t_desk', 'Naabri vastused ja võti', [
  `Ülo: suitsetab ${ULO_B.years} aastat; rõdul, sest naine ei luba toas; ei teadnud, et suits läheb üles. Suitsetamist jätta ei saa. Pärast kella ${ULO_B.yardFrom} läheb hoovi, õhtuti suitsetab rõdu teises otsas. Tema palve: pane öösel aken kinni.`,
  'Uudis (loe pärast vestlust): Ülo tuleb öövahetusest koju kell 6 hommikul ja suitsetab siis rõdul.',
  `Kuulamine: ${KEY40_LISTEN}. Lugemine: ${KEY40_READ}.`,
  `Vormid: ${KEY40_FORMS}.`,
  'Rollivahetus: lapsed lähevad magama kell 21.',
]);
const message40 = purpose(teach(B.examWriting('040_t_message', 'Teata esimehele.',
  'Kirjuta Margusele teade, umbes 50 sõna.', 'teade', {
    situation: 'Sa leppisid alumise naabriga kokku. Esimees tahab teada, kas probleem on lahendatud.',
    points: ['mis oli probleem', 'mida naaber ütles (… ütles, et …)', 'milles kokku leppisite', 'mida palud ühistult (või et midagi ei ole vaja)'],
    words: [40, 60], opening: 'Tere, Margus!', closing: '',
  }), 'Mooduli kontroll, kirjutamine (W1): все 4 пункта, ≥ 1 косвенная речь, ≥ 1 tingiv. Ученик с «Ü» пишет просьбу; остальные — что помощь не нужна или нужна позже.'),
'Mooduli kontroll, kirjutamine: kokkulepe antakse kirjalikult edasi.');
const voice40 = purpose({ ...B.speaking('040_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib, kuidas sul naabritega läheb. Räägi 60–90 sekundit: kaks naabrit, mida nad ütlesid ja milles leppisite kokku.',
  ['Kes?', 'Mida ta ütles?', 'Milles leppisime kokku?'], [60, 90], 'Minu naaber ütles, et … · Me leppisime kokku, et … · Kahjuks …') },
'Õpilane annab mooduli kokkulepped suuliselt edasi uuele inimesele (Kadrile): kes, mida ütles, milles lepiti kokku.');
const TEACHER_PAGE_40 = {
  goal: 'Проверка модуля 8 по четырём навыкам и защита: аудирование (3 объявления дома), чтение (объявления ↔ ситуации), грамматика модуля (tingiv, ütles et, мн. ч. родительный), разговор с соседом снизу Юло (курит на балконе) по карточке B, новость (ночные смены — курит в 6 утра), письменная договорённость, устная защита 2–4 мин, сообщение председателю (W1).',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → аудирование и чтение → станция 5: разговор → новость → «Minu otsus» + письменная договорённость → защита → полоса. Märka и формы — дома.',
  hook: 'Без подсказки: «Mis on hea naaber?»',
  plan: [
    '0–7: Meenuta — договорённость по двору (урок 39) по памяти, потом сверка.',
    '7–22: Avasta — цель → 3 объявления (2 раза) → чтение объявлений → что можно просить у Юло → первый выбор.',
    '22–30: Märka — повтор модуля: просьба, пересказ, мн. ч. родительный, отказ.',
    '30–42: Harjuta — 8 форм (ключ в «Näita vastuseid» и в Kodus).',
    '42–72: Kasuta — разговор с Юло по карточке B → новость (Майе) → «Minu otsus» → письменная договорённость.',
    '72–90: Analüüsi ja kontrolli — защита 2–4 мин + два вопроса → полоса «Minu otsus → järgmine tund» → самооценка. Дом: сообщение Маргусу (W1), голосовое Кадри.',
  ],
  sources: [
    `Аудирование: ${KEY40_LISTEN}. Чтение: ${KEY40_READ}. Формы: ${KEY40_FORMS}.`,
    `Карточка B: курит ${ULO_B.years} лет; на балконе — жена не разрешает дома; не знал про дым наверх; бросить не может (отказ); после ${ULO_B.yardFrom} — во двор, вечером — в другом конце балкона; встречная просьба: закрывать окно ночью.`,
    'Все ветки после новости (6 утра): K — оставить как есть (2 в «Uus info», если объяснил, почему 6 утра не мешает, например, окно ночью закрыто по просьбе Юло); L — договориться снова (например, утром во дворе или в другом конце балкона); A — сам что-то меняет (закрывает окно, спит в другой комнате, фильтр); Ü — пишет председателю: 2 только если объяснил, почему разговора недостаточно (по правилам дома курить на балконе не запрещено). Любое обоснованное решение — 2 в «Otsus».',
    'Защита: по критериям; «Suhtlus» — по разговору. Сообщение Маргусу: 4 пункта.',
  ].join('\n'),
  groups: 'Пара: A — жилец, B — Юло (карточка в ключе), потом смена ролей. Защита — по одному перед учителем/группой. Группа: остальные задают по одному вопросу.',
  errors: [
    '«Ülo ütles, et ma ei teadnud» — et ta ei teadnud.',
    '«Kas te saaksite suitsetama» — kas te saaksite suitsetada (+ -da).',
    '«Naabride aknad» — naabrite aknad.',
    'Требование вместо просьбы («Te peate …») — kas te saaksite / oleks tore, kui …',
  ],
  notes: [
    'Объявления (текст): «' + ANNOUNCE_40.join(' ') + '»',
    'Карточка B — в ключе у «Räägi alumise naabriga». Новость — после разговора.',
    'Дом, люди и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Результаты аудирования, чтения и форм — отдельно (A2-формат + задание B1).',
  ],
};

export const MODULE = {
  id: 'b1v7-module-08',
  course: 'b1v7',
  title: 'Naabrid ja kompromiss',
  level: 'B1',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu olukord, võimalused ja esimene otsus.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Harjuta, lepi kokku ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L36]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Muusika öösel',
    canDo: 'Ma palun naabrit viisakalt (kas sa saaksid, oleks tore, kui …), küsin tema plaanide kohta, keeldun vajadusel viisakalt ja lepin kokku päevad ning kellaaja.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Maja kord, Helgi sõnum ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Viisakad palved, vestlus naabriga ja vastus.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade majagruppi ja häälsõnum Helgile.' },
    },
    teacherPage: TEACHER_PAGE_36,
    discover: [
      stage(recall36, 1, 7, 'Meenuta'), missed36,
      stage(goal36, 2, 15, 'Avasta'), rules36, helgi36, fit36, fitHelp36, first36,
      stage(notice36, 3, 8, 'Märka'), rule36, mine36,
    ],
    practice: [stage(polite36, 4, 12, 'Harjuta'), politeHelp36, call36, twist36, choice36, carry36, analyse36, oleg36, olegTalk36, crit36],
    transfer: [desk36, liina36, note36, voice36, vocab('036_t_vocab', 'naaber, ülemine naaber, korter, öörahu, maja kord, müra, häirima, koputama, palve, viisakas, keelduma, erand, majagrupp, kõlar, vaip', ['kokku leppima', 'hiljemalt', 'võiksime']), harjuta('036_t_harjuta', 'viisakas palve (kas sa saaksid …, ma tahaksin …) ja viisakas keeldumine')],
  },
  [L37]: {
    noGames: true,
    title: 'Koosolek ilma minuta',
    canDo: 'Ma annan edasi, mida teised ütlesid ja küsisid (ta ütles, et …; ta küsis, kas …), küsin esimehelt puuduvat infot ja põhjendan oma häält.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Esimehe sõnum, protokoll ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista esimehele ja hääleta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Kadrile ja häälsõnum esimehele.' },
    },
    teacherPage: TEACHER_PAGE_37,
    discover: [
      stage(recall37, 1, 7, 'Meenuta'), missed37,
      stage(goal37, 2, 15, 'Avasta'), margus37, protocol37, first37,
      stage(notice37, 3, 8, 'Märka'), rule37, who37, whoHelp37,
    ],
    practice: [stage(calc37, 4, 12, 'Harjuta'), calcHelp37, call37, twist37, msg37, choice37, carry37, analyse37, igor37, igorTalk37, crit37],
    transfer: [desk37, kadri37, reply37, voice37, vocab('037_t_vocab', 'korteriühistu, koosolek, protokoll, esimees, hääletama, poolt, vastu, enamus, trepikoda, remont, osadena, lisatasu, omanik, elanik', ['öörahu', 'keelduma', 'kas sa saaksid']), harjuta('037_t_harjuta', 'kaudne kõne (ta ütles, et …; ta küsis, kas …)')],
  },
  [L38]: {
    noGames: true,
    title: 'Remont seina taga',
    canDo: 'Ma selgitan naabrile oma probleemi, kuulan viisakat keeldumist, küsin muud võimalust ja kinnitan kompromissi kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Remondi teade, Kadri kogemus ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, räägi naabriga ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Minu teade naabritele ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_38,
    discover: [
      stage(recall38, 1, 7, 'Meenuta'), missed38,
      stage(goal38, 2, 15, 'Avasta'), notice38text, kadri38, fit38, fitHelp38, first38,
      stage(notice38, 3, 8, 'Märka'), rule38,
    ],
    practice: [stage(calc38, 4, 12, 'Harjuta'), calcHelp38, call38, twist38, choice38, sms38, carry38, analyse38, liina38, liinaTalk38, crit38],
    transfer: [desk38, sign38, voice38, vocab('038_t_vocab', 'remont, vannituba, seinanaaber, puurima, müra, meister, plaat, teade, trepikoda, e-tund, kaastöötamisruum, broneerima, keelduma, kompromiss', ['protokoll', 'enamus', 'ta ütles, et']), harjuta('038_t_harjuta', 'eitus + osastav (ma ei näinud teadet) ja viisakas keeldumine')],
  },
  [L39]: {
    noGames: true,
    title: 'Hoovi raha',
    canDo: 'Ma teen naabrile ettepanekuid, põhjendan neid, kuulan tema vajadusi, lepin kokku kompromissi ja kirjutan kokkuleppe esimehele.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Esimehe sõnum, kuus ideed ja minu soov.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, lepi Helgiga kokku ja kirjuta kokkulepe.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade majagruppi ja häälsõnum Helgile.' },
    },
    teacherPage: TEACHER_PAGE_39,
    discover: [
      stage(recall39, 1, 7, 'Meenuta'), missed39,
      stage(goal39, 2, 15, 'Avasta'), margus39, ideas39, fit39, fitHelp39, first39,
      stage(notice39, 3, 8, 'Märka'), rule39, mine39,
    ],
    practice: [stage(calc39, 4, 12, 'Harjuta'), calcHelp39, call39, twist39, choice39, deal39, carry39, s1b39, crit39],
    transfer: [desk39, ivan39, sign39, voice39, vocab('039_t_vocab', 'hoov, pink, lillepeenar, liivakast, rataste hoidja, valgustus, grill, eelarve, ettepanek, taotlus, kompromiss, loobuma, laste, elanike', ['remont', 'keelduma', 'teade']), harjuta('039_t_harjuta', 'mitmuse omastav (laste, rataste, elanike) ja ettepanekud')],
  },
  [L40]: {
    noGames: true,
    title: 'Suits rõdult',
    canDo: 'Ma kuulan ja loen maja teateid, palun naabrit viisakalt, annan tema sõnad edasi, lepin kokku kompromissi, kaitsen seda suuliselt ja kirjutan selle üles.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kuulamise ja lugemise kontroll, maja kord.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Vormid, vestlus naabriga, kokkulepe ja kaitse.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade esimehele ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_40,
    discover: [
      stage(recall40, 1, 7, 'Meenuta'), missed40,
      stage(goal40, 2, 15, 'Avasta'), listen40, read40, score40, mine40, mineHelp40, first40,
      stage(notice40, 3, 8, 'Märka'), rule40,
    ],
    practice: [stage(forms40, 4, 12, 'Harjuta'), formsHelp40, call40, twist40, choice40, deal40, carry40, defence40, crit40],
    transfer: [desk40, message40, voice40, vocab('040_t_vocab', 'rõdu, suitsetama, suits, aken, öövahetus, maja kord, keelatud, kokkulepe, kompromiss, vastupalve, teade, esimees', ['laste', 'elanike', 'ta ütles, et']), harjuta('040_t_harjuta', 'mooduli 8 sõnad ja vormid')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '037_p_calc': [
    `Ühe korteri osa = ${REPAIR37.total} € : ${HOUSE.flats} = ${euro(SHARE37)}; osadena lisandub ${euro(REPAIR37.fee)}.`,
    `Kokku maksan: ${keyLine(pick(ROWS37, CALC37), 'total', { scenario: 'poolt' })}. Üks makse: ${keyLine(pick(ROWS37, CALC37), 'month', { scenario: 'poolt' })}.`,
  ],
  '038_p_calc': [
    `Kokku = ${LESSONS38.during} e-tunni päeva × hind päevas.`,
    `Kokku: ${keyLine(pick(ROWS38, CALC38), 'cost', { scenario: 'teade' })}.`,
  ],
  '039_p_calc': [
    `Kokku = asjade hinnad; alles jääb = ${BUDGET39} € − kokku.`,
    `Kokku: ${keyLine(ROWS39, 'total', { scenario: 'hind' })}. Alles: ${keyLine(ROWS39, 'left', { scenario: 'hind' })}.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
