// „B1 V7 pilot” module 7 „Teel” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md, course map
// docs/V7_B1_COURSE_MAP.md row 7: final action „changes a travel plan after an announcement”; Harno emphasis L3 — a
// dialogue of 3–3,5 min, heard twice, 8 short answers / gaps (034) — and L4 preparation — a radio interview, true / false
// (033)). Reused from the old b1 course: module 10 (the travel-info calls with kust / kus / kuhu, the ferry story with the
// pluperfect „kui me sadamasse jõudsime, oli praam juba lahkunud”) and module 12 (weather and road news on the radio).
// Shape: a short story of one weekend trip (031–033: Kadri's mother turns 60 in Tartu), then two separate problems where
// the learner advises someone else (034 Mari to Saaremaa, 035 the defence: neighbour Helgi to Viljandi).
// 31 Kuidas Tartusse saab? → 32 Kus sa oled? → 33 Tagasi Tallinnasse → 34 Mari sõidab Saaremaale (L3) → 35 Helgi reis (defence).
// Grammar axis of the module: kust / kus / kuhu with the verbs of travel (väljub Balti jaamast, istub Tapal ümber,
// saabub Tartusse, jõuab bussijaama); -mas / -ma / -mast as the same three questions (olen jaamas rongi ootamas, isa läks
// vanaema tooma, tulen turult lilli ostmast); the pluperfect for recognition only (oli lahkunud, olin ostnud, polnud
// öelnud) — 034, again in 035.
// Characters: Kadri — friend (voice liivika), Kadri's father and brother Toomas (card B only), Mari — course mate (mari),
// Helgi — neighbour (kylli), Helgi's daughter Anu (card B only, new). The travel-info clerk, the radio host and the road
// expert speak only in recordings (tools/listening-audio). In-lesson transfers: Liina, Oleg, Ivan, Igor; at home Oleg,
// Helgi, Artur, Kadri.
//
// Modules 5 and 6 are written in parallel (branches agent/v7-b1-m05, agent/v7-b1-m06). Lesson 031 does not rely on
// them: its „Meenuta” asks only what every learner has from module 6 (a return or an exchange that was agreed), and
// 031_d_nolesson gives a ready example. Intended links once they are merged: 030_p_carry → 031_d_recall;
// module 5's „ära unusta / ärge unustage” returns in 034_t_voice and 035_t_message (course map §3).
//
// Decision chain (PLAYBOOK step 1):
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 031 | 030_p_carry (tagastus / vahetus) | 031_p_calc, 031_p_choice (R/B/A/E) | Kadri kaart B (031_p_call): appi 13.30-ks, isa jaamas kuni 14.00, pühapäeval auto 17.00 (5 €), kingitus 10 €; uudis 031_p_twist (Tapa–Tartu asendusbuss, +40 min, bussijaama) | 031_p_carry: millega, kust, kuhu ja mis kell, kes vastu | 032_d_recall, 032_d_announce |
// | 032 | 031: reis; Kadri soovi kordab 032_d_kadri kõigile | 032_d_announce (minu teadaanne), 032_p_sms, 032_p_choice (T/V/O) | Kadri kaart B (032_p_call): isa Elvas, tort pagariärist bussijaama vastas kuni 14.00, Toomas; uudis 032_p_twist (aku 3 %) | 032_p_carry: kus ja mis kell olin, sõnum, tort, tagasisõidu plaan | 033_d_recall |
// | 033 | 032: laupäev Tartus; Kadri pakkumist (auto 17.00) kordab 033_d_kadri kõigile | 033_p_radio (teetööd +15 min), 033_p_arrive, 033_p_choice (K/R/B/H) | Kadri kaart B (033_p_call): Põltsamaa 30 min, 5 €, väljub Ropkast; uudis 033_p_twist (Mäo suletud kella 20.00-ni) | 033_p_carry: millega, mis kell kohal, mis muutus | 034_d_recall |
// | 034 | 033: tee koju | 034_d_call (L3), 034_p_choice (1/2/3/L/O), 034_p_msg | Mari kaart B (034_p_call): töölt 14.00, ratas, sõbranna kuni 23.00, 25 €; uudis 034_p_twist (praamid kuni 19.00) | 034_p_carry: soovitus Marile | 035_d_recall |
// | 035 | 034: soovitus Marile | 035_d_listen (teadaanded), 035_p_calc, 035_p_choice (R/B/K), 035_p_plan, 035_p_defence | Anu kaart B (035_p_call): laadal 9–12.45, bussijaamas 13.00, pühapäeval viib Helgi autoga koju; uudis 035_p_twist (maanteel õnnetus, bussid +60 min) | 035_p_carry: Helgi plaan, kokkulepe Anuga | 036_d_recall (moodul 8, naabrid) |
// Expressions that return (course map §3): „väljub … -st, saabub … -sse” → 046 (töö: teekond tööle), 053 (linn);
// „olen …-mas / lähen …-ma” → 036 (naabrid: „olin poes käimas”); oli + -nud → 067 (Minu lugu); module 4's „hiljemalt”,
// „kokku leppima” come back in 031–032; module 5's „ära unusta” in 034–035.
// All places, prices, timetables and times are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, byBranch, euro, minutes, clock, before, between, duration } from '../v7Keys.js';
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
const NOTE = 'Õppematerjal: kohad, sõiduplaanid, hinnad ja ajad on välja mõeldud.';
const halfOf = (b) => ({ ...b, width: 'half', span: 6 });
const at = (t, plus) => clock(minutes(t) + plus);
const late = (t, limit) => minutes(t) - minutes(limit); // > 0: so many minutes late

// ==== LESSON 31 „Kuidas Tartusse saab?” — choose how to get to Tartu; final: negotiate =================================
const L31 = 'b1v7-031';
const TRIP = { day: 'laupäeval, 18. aprillil', party: '15.00', budget: 35, back: 12 };
// the four ways there (one source for the timetable, the calc, the key); walk = minutes on foot to the café
const WALK = { raudteejaam: 20, bussijaam: 5, Ropka: 25 };
const THERE = {
  R: { name: 'Rong', from: 'Balti jaamast', dep: '11.05', to: 'raudteejaam', arr: '13.12', price: 14, train: true },
  B: { name: 'Buss', from: 'Tallinna bussijaamast', dep: '10.30', to: 'bussijaam', arr: '13.00', price: 12 },
  A: { name: 'Ühissõit (auto)', from: 'Ülemiste keskuse juurest', dep: '12.15', to: 'bussijaam', arr: '14.40', price: 8 },
  E: { name: 'Buss juba reedel', from: 'Tallinna bussijaamast', dep: '18.30', to: 'bussijaam', arr: '21.00', price: 12, friday: true },
};
const WORKS = { extra: 40 }; // the news: trains only to Tapa, from Tapa a replacement bus to Tartu's BUS station, +40 min
// Kadri's card B (only if asked): help at the café, her father's car, Sunday's lift back, the joint present
const KADRI_B = { help: '13.30', father: '14.00', car: 5, carAt: '17.00', fuel: 5, gift: 10 };
const ROWS31 = branchTable(THERE, { enne: { works: false, kadri: false }, kadri: { works: false, kadri: true }, parast: { works: true, kadri: false } }, (t, s) => {
  const back = s.kadri ? KADRI_B.fuel : TRIP.back;
  const gift = s.kadri ? KADRI_B.gift : 0;
  const cost = t.price + back + gift;
  // Saturday: the moment at the station and at the café (the Friday branch comes with Kadri from Ropka)
  const delayed = s.works && t.train;
  const station = delayed ? 'bussijaam' : t.to;
  const arrive = t.friday ? minutes(KADRI_B.help) - WALK.Ropka : minutes(t.arr) + (delayed ? WORKS.extra : 0);
  const cafe = arrive + (t.friday ? WALK.Ropka : WALK[station]);
  return { cost, left: TRIP.budget - cost, arrive, cafe, early: minutes(TRIP.party) - cafe };
});
const CALC31 = Object.keys(THERE);
const row31 = (branch, scenario = 'enne') => ROWS31.find((r) => r.branch === branch && r.scenario === scenario);

const KADRI_31 = 'Tere! Mul on suur palve. Minu ema saab laupäeval, kaheksateistkümnendal aprillil, kuuskümmend aastat vanaks. Pidu on kell kolm päeval Tartus, Emajõe kohvikus. Ema tahaks sind väga näha! Mina olen Tartus juba reedest. Vaata, millega sa tuled, ja helista mulle. Siis räägime täpsemalt!';

const recall31 = purpose(B.planning('031_d_recall', 'Minu viimane kokkulepe kauplusega.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma tagastasin või vahetasin?', 'Milles me kauplusega kokku leppisime?', 'Mis jäi lahtiseks?'], 1),
  'Mooduli 6 kokkulepe on meenutamise soojendus; tänane teema on uus (reis), aga „kokku leppima” tuleb kõnes tagasi.');
const missed31 = missed('031', 30, 'Näide: tagastasid poodi talvesaapad, sest need olid väikesed. Leppisite kokku, et pood kannab raha kolme päeva jooksul sinu kontole tagasi.');
const goal31 = block('031_d_goal', 'text', 'white', '', {
  heading: 'Sõit Tartusse',
  text: `Kadri ema saab 60-aastaseks. Pidu on **${TRIP.day}, kell ${TRIP.party}** Tartus, Emajõe kohvikus. Sina elad Tallinnas, reedel oled tööl kella 17.00-ni. Reisiks (sinna ja tagasi) on sul **${euro(TRIP.budget)}**. Vali, millega sõidad. Vaata kõigepealt sõiduplaani ja kaarti, siis kuula Kadrit.`,
});
const options31 = block('031_d_options', 'text', 'white', '', {
  heading: 'Neli võimalust',
  text: [
    ...['R', 'B', 'A'].map((id) => { const t = THERE[id]; return `**${id} · ${t.name}.** Laupäeval väljub ${t.from} kell ${t.dep}, Tartu ${t.to === 'raudteejaam' ? 'raudteejaama' : 'bussijaama'} jõuab kell ${t.arr}${id === 'A' ? ' (umbes)' : ''}. ${id === 'A' ? 'Juhile' : 'Pilet'} ${euro(t.price)}.`; }),
    `**E · ${THERE.E.name}.** Väljub reedel ${THERE.E.from} kell ${THERE.E.dep}, Tartu bussijaama jõuab kell ${THERE.E.arr}. Pilet ${euro(THERE.E.price)}. Ööbid Kadri vanemate juures Ropkas.`,
    `Tagasi pühapäeval: buss, pilet ${euro(TRIP.back)}.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
// brief: a schematic map drawn by the engine — which station is near the café decides the last walk (and the news
// moves the train passengers from the railway station to the bus station)
const map31 = block('031_d_map', 'routemap', 'white', 'g_read', {
  title: 'Tartus.',
  caption: 'Minutid jalgsi kohvikusse.',
  places: [
    { id: 'R', label: 'Raudteejaam', x: 12, y: 30, kind: 'poi' },
    { id: 'B', label: 'Bussijaam', x: 58, y: 44, kind: 'poi' },
    { id: 'K', label: 'Emajõe kohvik', x: 80, y: 18, kind: 'target' },
    { id: 'V', label: 'Kadri vanemad (Ropka)', x: 62, y: 86, kind: 'home' },
  ],
  routes: [
    { from: 'R', to: 'K', minutes: WALK.raudteejaam, mode: 'walk' },
    { from: 'B', to: 'K', minutes: WALK.bussijaam, mode: 'walk' },
    { from: 'V', to: 'K', minutes: WALK.Ropka, mode: 'walk' },
  ],
}, 'half');
const kadri31 = voiceChat('031_d_kadri', L31, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-31.mp3', 23, KADRI_31,
  'Mis päeval ja mis kell on pidu? Kus see on? Mida Kadri sinult palub?', '19:20');
const fit31 = purpose(teach(halfOf(B.planning('031_d_fit', 'Mis sobib mulle?',
  'Arutage paaris või õpetajaga. Kirjuta iga võimaluse kohta üks pluss ja üks miinus. Siis märgi kaks parimat.',
  ['R · pluss ja miinus', 'B · pluss ja miinus', 'A · pluss ja miinus', 'E · pluss ja miinus', 'Minu kaks parimat on … ja …', 'Mida pean Kadrilt veel küsima?'], 1)),
'Один на один: обсуждаете вы с учеником. В каждой строке — время, место или цена; последняя строка готовит звонок Кадри.'),
'Õpilane seob kellaaja, jaama ja hinna; viimane rida valmistab ette kõne Kadriga.');
const fitHelp31 = help('031_d_help', [
  'Mis kell iga võimalusega Tartusse jõuad? Mitu minutit on sealt kohvikusse?',
  `Pidu algab kell ${TRIP.party}. Kui palju aega sul enne pidu jääb?`,
  `Kas jõuad reedel kell ${THERE.E.dep} bussijaama? Mida Kadri sinult palus?`,
], 'half');
const first31 = purpose(block('031_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Millega sa praegu sõidaksid? (Hiljem võid muuta.)',
  options: CALC31.map((id) => ({ id, label: `${id} · ${THERE[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kõnet: hiljem näeb õpilane, mida Kadri vajadused ja uudis muudavad.');
const notice31 = block('031_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Rong **väljub Balti jaamast** kell 11.05.',
    '2) Kas ma pean **Tapal ümber istuma**?',
    '3) Buss **saabub Tartu bussijaama** kell 13.00.',
    '4) Kadri **ootab** mind **raudteejaamas**.',
    'Milline sõna vastab küsimusele „kust?”, milline „kus?”, milline „kuhu?”? Millised tegusõnad käivad iga küsimusega?',
  ].join('\n'),
}, 'half');
const rule31 = block('031_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Kust?** -st / -lt: väljub Balti jaama**st**, lahkub Tapa**lt**. Tegusõnad: väljuma, lahkuma, tulema.',
    '**Kus?** -s / -l: istub Tapa**l** ümber, ootab jaama**s**. Tegusõnad: ümber istuma, peatuma, ootama.',
    '**Kuhu?** -sse / -le või lühike vorm: saabub Tartu**sse**, jõuab **jaama**, sõidab Tapa**le**.',
    'Vene keeles: *отправляется с вокзала · пересесть в Тапе · прибывает в Тарту*',
  ],
}, 'half');
const mine31 = purpose(B.planning('031_d_mine', 'Minu teekond.', 'Kirjuta kolm lauset oma sõidu kohta: kust väljud, kus istud ümber (või miks ei pea), kuhu ja mis kell jõuad.', ['Ma väljun …', 'Ma istun ümber … / Ma ei pea ümber istuma, sest …', 'Ma jõuan …'], 1),
  'Need laused kasutab õpilane kõnes Kadriga.');
const calc31 = purpose(block('031_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju reis maksab?',
  instruction: `Kokku = sõit Tartusse + tagasi bussiga (${euro(TRIP.back)}). Alles jääb = ${TRIP.budget} € − kokku. Arvesta praegu ainult sõitu.`,
  columns: CALC31,
  rows: [
    { label: 'Sõit Tartusse', values: CALC31.map((id) => THERE[id].price), unit: '€' },
    { label: 'Tagasi bussiga', values: CALC31.map(() => TRIP.back), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Kokku', answers: CALC31.map((id) => byBranch(ROWS31, 'cost', { scenario: 'enne' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC31.map((id) => byBranch(ROWS31, 'left', { scenario: 'enne' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab reisi hinna; Kadri pakkumine ja kingitus selguvad alles kõnes.');
const calcHelp31 = help('031_p_help', [`R: ${THERE.R.price} + ${TRIP.back}.`, `Alles jääb: ${TRIP.budget} − kokku.`, 'E: reedel sõidad bussiga, hind on sama mis B-l.']);
const call31 = stage(purpose(teach(block('031_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Kadrile.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Seejärel vahetage rollid: teine helistab Tartu bussijaama infosse.',
  roleA: 'Helista Kadrile. Ütle, **millega tuled**, **kust väljud** ja **kuhu mis kell jõuad**. Küsi: **kas saad kuidagi aidata**, **kas keegi tuleb sulle vastu**, **kuidas kohvikusse kõige parem tulla**, **kuidas pühapäeval tagasi saab**, **mida emale kingitakse**. Lõpus leppige kokku, kus ja mis kell kohtute.',
  roleB: `Sa oled Kadri. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Kohvikus on vaja laudu katta: kui külaline saab, tulgu kella ${KADRI_B.help}-ks. Sinu isa saab autoga jaama vastu tulla kuni kella ${KADRI_B.father}-ni, pärast seda toob ta vanaema. Autoga on igast jaamast kohvikusse ${KADRI_B.car} minutit. Kui külaline tuleb juba reedel, tuled ise bussijaama vastu ja ta ööbib su vanemate juures. Pühapäeval sõidad sa kell ${KADRI_B.carAt} autoga Tallinna tagasi, üks koht on vaba; kütuse eest küsid ${euro(KADRI_B.fuel)}. Kingitus: emale meeldivad toataimed; sõbrad maksavad igaüks ${euro(KADRI_B.gift)} ja te ostate koos suure taime.\n\n**Rollivahetus (Tartu bussijaama info):** pakihoid (kotid) maksab 2 € päevas, on avatud kell 7–21. Linnabuss number 5 sõidab bussijaamast Ropkasse iga 20 minuti järel. Takso seisab bussijaama ees.`,
  foundPrompt: 'Mida sa Kadrilt teada said? (abi, kes tuleb vastu, kohvik, tagasisõit, kingitus)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик звонит, вы — Кадри по карточке B. Помощь к 13.30, папа на машине до 14.00, машина в воскресенье за 5 € и подарок 10 € — только если спросил.'),
'Infolünk: plaan sõltub Kadri vajadustest ja pakkumisest, mis selguvad ainult küsides.'), 5, 30, 'Kasuta', 'negotiate');
// brief: reused photo of lesson 016 — a platform, a train standing still, workers in vests on the track; no clock, no
// numbers. Function: the works on the line are concrete — the learner says why the train passengers change to a bus.
const twist31 = block('031_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus teade.',
  lockText: 'Ava alles pärast kõnet Kadriga.',
  from: 'Elron',
  photo: { src: `/textbook-art/b1v7/${L31}/twist-works.webp`, alt: 'Perroon: rong seisab, rööbastel töötavad mehed helkurvestides.' },
  text: `Elron teatab: „Laupäeval, 18. aprillil on Tapa ja Tartu vahel teetööd. Rongid sõidavad Tallinnast **ainult Tapani**. Tapal istuge ümber asendusbussi, mis sõidab **Tartu bussijaama**. Sõit kestab **${WORKS.extra} minutit kauem**.” Kas see puudutab sind? Kui jah, mis kell ja kuhu sa nüüd jõuad?`,
});
const choice31 = purpose(block('031_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu sõit Tartusse.',
  instruction: 'Arvesta kõne ja uudisega. Millega sa sõidad?',
  options: CALC31.map((id) => ({ id, label: `${id} · ${THERE[id].name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: kust ja mis kell väljud, kuhu ja mis kell jõuad, palju maksad, kas uudis puudutab sind. Kasuta kust / kus / kuhu.',
  minWords: 30, carry: 'reis', carryLabel: 'Minu reis Tartusse',
}), 'Õpilane otsustab aja, raha ja Kadri palve järgi; põhjendatud jäämine oma valiku juurde on samuti hea otsus.');
const analyse31 = stage(purpose(block('031_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb juhend on parem?',
  instruction: 'Kaks inimest selgitavad külalisele, kuidas lennujaama saab. Kumb juhend on parem ja miks?',
  options: [
    { id: '1', label: '„Mine lennujaama trammiga.”' },
    { id: '2', label: '„Sõida trammiga number 4 Hobujaama peatusest lennujaama. Tramm väljub iga 10 minuti järel, sõit kestab umbes 20 minutit. Ümber istuma ei pea.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb juhise selgeks? Kirjuta oma reisist üks sama täpne lause (kust, kus, kuhu, mis kell).', minWords: 15, carry: '',
}), 'Õpilane näeb selge teekonna osi (kust, millega, kuhu, kui kaua) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const liina31 = block('031_p_liina', 'text', 'white', '', {
  heading: 'Uus olukord: Liina küsib nõu',
  text: `Liina kursuselt kirjutab: „Tahan pühapäeval Pärnusse mere äärde. Rongi Pärnusse ei ole. Buss väljub Tallinna bussijaamast kell 9.00 ja 11.00, sõit kestab 2 tundi. Tagasi tulevad bussid kell 17.00 ja 19.00. Esmaspäeval algab mu töö kell 7.00. Mida soovitad?”\n\n*${NOTE}*`,
}, 'half');
const liinaTalk31 = purpose(teach({ ...B.speaking('031_p_liina_talk', 'Nõusta Liinat.',
  'Räägi 2 minutit, ilma paberita: millega, kust ja mis kell Liina sõidab, mis kell ta Pärnusse ja tagasi jõuab. Kui sa ei ole kindel, ütle, mida ta peaks veel küsima.',
  ['Sinna', 'Tagasi', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Лийна; на 60-й секунде: «Kella üheksane buss on täis.» — ученик меняет одно время.'),
'Ülekanne tunnis: teine inimene, teine linn, ilma tabelita.');
const crit31 = criteria('031_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma aja või hinnata.', d2: 'Valik on põhjendatud aja, hinna ja Kadri palvega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin, aga ei kontrollinud uusi aegu.', d2: 'Kontrollisin, kas uudis puudutab mind, ja ütlesin uue aja ning koha (või miks plaan ei muutu).' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin abi, vastutuleku, tagasisõidu ja kingituse kohta ning leppisime kokku koha ja aja.' },
  { name: 'Keel', d0: 'Kohavorme ei ole.', d1: 'Kohavormid on osaliselt õiged.', d2: 'Kust / kus / kuhu on õiged (väljun Balti jaamast, istun Tapal ümber, jõuan bussijaama).' },
]);
const desk31 = answersAtHome('031_t_desk', 'Kadri vastused ja võti', [
  `Kadri palub tulla kella ${KADRI_B.help}-ks kohvikusse laudu katma. Isa tuleb autoga jaama vastu kuni kella ${KADRI_B.father}-ni (autoga ${KADRI_B.car} minutit kohvikusse). Reedel tulijale tuleb Kadri ise bussijaama vastu.`,
  `Pühapäeval sõidab Kadri kell ${KADRI_B.carAt} autoga Tallinna, üks koht on vaba, kütuse eest ${euro(KADRI_B.fuel)}. Kingitus: suur toataim, igaüks maksab ${euro(KADRI_B.gift)}.`,
  `Uudis (loe pärast kõnet): rongid sõidavad ainult Tapani, Tapalt asendusbuss Tartu bussijaama, sõit ${WORKS.extra} minutit kauem.`,
  `Kokku (sõit + tagasi bussiga): ${keyLine(ROWS31, 'cost', { scenario: 'enne' })}; alles ${TRIP.budget} €-st: ${keyLine(ROWS31, 'left', { scenario: 'enne' })}.`,
  `Kui sõidad tagasi Kadriga ja maksad kingituse: kokku ${keyLine(ROWS31, 'cost', { scenario: 'kadri' })}; alles: ${keyLine(ROWS31, 'left', { scenario: 'kadri' })}.`,
  `Rong pärast uudist: Tartu bussijaama kell ${clock(row31('R', 'parast').arrive)} (mitte raudteejaama kell ${THERE.R.arr}), kohvikus kell ${clock(row31('R', 'parast').cafe)}.`,
]);
const guest31 = purpose(teach(B.writing('031_t_guest', 'Juhend külalisele.',
  'Oleg tuleb järgmisel laupäeval Tartust bussiga Tallinna bussijaama ja sealt sinu juurde. Kirjuta talle 4–6 lauset: kust ta väljub, millega sõidab, kus istub ümber (kui peab), kuhu ja kui kaua sõidab.',
  [4, 6], ['väljub', 'istub ümber', 'jõuab', 'kell'], 2),
'Проверьте kust / kus / kuhu и время. Ученик пишет о своём реальном доме — любой честный маршрут подходит.'),
'Ülekanne kodus: sama oskus (teekond), uus inimene ja oma linn.');
const voice31 = purpose({ ...B.speaking('031_t_voice', 'Häälsõnum Kadri emale.',
  'Salvesta Kadri emale 60–90-sekundiline sõnum: õnnitle teda, ütle, millega ja mis kell sa tuled ja kuhu sa jõuad.',
  ['Palju õnne!', 'Millega ja mis kell?', 'Kuhu ma jõuan?'], [60, 90], 'Palju õnne … · Ma jõuan … · Kohtume …') },
'Iga haru saab vastata: ka see, kelle rong muutus, ütleb uue koha ja aja.');
const TEACHER_PAGE_31 = {
  goal: 'Выбрать, как доехать в Тарту на 60-летие мамы Кадри: четыре варианта (время, вокзал, цена), звонок Кадри по карточке B, новость о ремонте путей Тапа–Тарту, решение и полоса «Minu otsus»; места kust / kus / kuhu с глаголами поездки.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → варианты, карта, голос Кадри → станция 4 (расчёт) → станция 5: звонок → новость → «Minu sõit» + полоса. Märka — подсказкой; анализ и Лийна — дома.',
  hook: 'Без подсказки: «Millega sa viimati teise linna sõitsid? Kust ja kuhu?»',
  plan: [
    '0–7: Meenuta — договорённость с магазином (модуль 6) по памяти, потом сверка; кто пропустил — пример справа.',
    '7–22: Avasta — цель → варианты и карта Тарту → голос Кадри (вопросы до прослушивания) → обсуждение → таблица «Mis sobib mulle?» → первый выбор.',
    '22–30: Märka — kust / kus / kuhu: väljub Balti jaamast, istun Tapal ümber, saabub Tartusse; правило по кнопке; три своих предложения.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Кадри по карточке B → новость Elron → «Minu sõit Tartusse» с запасным → полоса «Minu otsus».',
    '72–80: Analüüsi — какая инструкция яснее → своя точная фраза.',
    '80–90: Kontrolli — Лийна, 2 минуты без бумаги → самооценка. Дом: инструкция Олегу, голосовое маме Кадри.',
  ],
  sources: [
    `Расчёт (туда + назад автобусом ${TRIP.back} €): ${keyLine(ROWS31, 'cost', { scenario: 'enne' })}; остаток из ${TRIP.budget} €: ${keyLine(ROWS31, 'left', { scenario: 'enne' })}.`,
    `С карточкой B (назад с Кадри ${KADRI_B.fuel} € + подарок ${KADRI_B.gift} €): ${keyLine(ROWS31, 'cost', { scenario: 'kadri' })}; остаток ${keyLine(ROWS31, 'left', { scenario: 'kadri' })}. Не спросил — считаем без подарка, «Suhtlus» максимум 1.`,
    `До новости, в кафе пешком: R ${THERE.R.arr} + ${WALK.raudteejaam} мин = ${clock(row31('R').cafe)} (к ${KADRI_B.help} — на ${late(clock(row31('R').cafe), KADRI_B.help)} мин позже; с папой на машине ${at(THERE.R.arr, KADRI_B.car)} — успевает); B ${THERE.B.arr} + ${WALK.bussijaam} = ${clock(row31('B').cafe)} (успевает); A ~${THERE.A.arr} + ${WALK.bussijaam} = ${clock(row31('A').cafe)} — помочь не успевает, до праздника ${row31('A').early} мин; E — с пятницы у родителей Кадри, в кафе с Кадри к ${KADRI_B.help}.`,
    `После новости меняется только R: Tapa → asendusbuss → Tartu **bussijaam** ${clock(row31('R', 'parast').arrive)} (не raudteejaam ${THERE.R.arr}), кафе ${clock(row31('R', 'parast').cafe)} — помочь к ${KADRI_B.help} не успевает (${late(clock(row31('R', 'parast').cafe), KADRI_B.help)} мин), папа ещё может встретить (${clock(row31('R', 'parast').arrive)} до ${KADRI_B.father}: ${before(clock(row31('R', 'parast').arrive), KADRI_B.father) ? 'да' : 'нет'}). B, A, E: новость их не касается — 2 в «Uus info», если ученик это объяснил. Граница: «kuni kella ${KADRI_B.father}-ni» — ${KADRI_B.father} ещё можно.`,
    `Сильный ответ: B (успевает помочь, дёшево) или E (помогает с утра), R с новым местом прибытия, A — честно: «помочь не успею, буду к ${clock(row31('A').cafe)}». Любой обоснованный выбор — 2 в «Otsus». Пятница: работа до 17.00, автобус ${THERE.E.dep} — успевает (${duration(between('17.00', THERE.E.dep))}).`,
    'Смена ролей (инфо автовокзала Тарту): камера хранения 2 €/день, 7–21; автобус № 5 до Ропка каждые 20 мин; такси у входа. Лийна: 9.00 → 11.00 Пярну, назад 17.00 → 19.00 (на работу в 7.00 — успевает); если 9.00 полный — 11.00 → 13.00.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Кадри (карточка в ключе), потом смена ролей: инфо автовокзала. Один на один: вы — Кадри. Группа 3–4: Кадри + два гостя + наблюдатель отмечает kust / kus / kuhu.',
  errors: [
    '«Väljub Balti jaama» — väljub Balti jaamast (kust?).',
    '«Ma jõuan Tartus» — jõuan Tartusse (kuhu?); «olen Tartus» (kus?).',
    '«Istun ümber Tapasse» — istun Tapal ümber (kus?).',
    '«Kell 13.12» читают: kell kolmteist kaksteist / kaksteist minutit üle ühe.',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_31 + '»',
    'Карточка B — в ключе у «Helista Kadrile». Новость — после звонка. Фото новости — из урока 16 (ремонт путей).',
    'Места, расписания, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 32 „Kus sa oled?” — on the way: an announcement, a call, one last message; final: explain ===============
const L32 = 'b1v7-032';
const BAKERY = { closes: '14.00', walk: 1 }; // Kadri's card B: the cake waits at the bakery opposite the bus station
const ANNOUNCE_32 = [
  'Esimene teade. Tähelepanu! Rong Tallinnast Tartusse, väljumisaeg üksteist null viis, väljub täna teiselt perroonilt. Tapal istuge ümber asendusbussi. Asendusbuss saabub Tartu bussijaama.',
  'Teine teade. Lugupeetud reisijad! Buss Tallinnast Tartusse, väljumisaeg kümme kolmkümmend, hilineb umbes kakskümmend minutit. Palun oodake kuuendal platvormil.',
  'Kolmas teade. Ühissõidu juht Rein jättis sõnumi: Tere, siin Rein. Ülemiste keskuse ees on täna remont, seal ma peatuda ei saa. Kohtume Ülemiste jaama parklas, kell kaksteist viisteist, nagu kokku leppisime.',
  'Neljas teade. Tartu linn teatab: laupäeval on kesklinnas jooksupäev. Jõe tänav on autodele suletud kella kaheteistkümnest kella neljani. Jalakäijad võivad tänaval liikuda.',
];
const BUS_LATE = 20;
// Saturday's arrival at the Tartu station after lesson 31's news and today's announcements (E: already in Tartu, Ropka)
const DAY32 = {
  R: { at: clock(row31('R', 'parast').arrive), where: 'bussijaama' },
  B: { at: at(THERE.B.arr, BUS_LATE), where: 'bussijaama' },
  A: { at: THERE.A.arr, where: 'bussijaama juurde' },
  E: { at: '', where: 'Ropkast jalgsi' },
};
const cakeOk = (id) => id === 'E' || before(at(DAY32[id].at, BAKERY.walk), BAKERY.closes, { inclusive: true });

const recall32 = purpose(B.planning('032_d_recall', 'Minu sõit Tartusse.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Millega ma sõidan ja kust ma väljun?', 'Kuhu ja mis kell ma Tartus jõuan?', 'Kes mind ootab või kuhu ma kõigepealt lähen?'], 1),
  'Tunni 31 otsus on tänase tunni sisend: iga õpilane kuulab teadaannetest „oma” teadet.');
const missed32 = missed('032', 31, `Näide: sõidad bussiga. Buss väljub laupäeval kell ${THERE.B.dep} Tallinna bussijaamast ja saabub kell ${THERE.B.arr} Tartu bussijaama. Kohvik on bussijaamast ${WALK.bussijaam} minuti kaugusel. Kadri palus tulla kella ${KADRI_B.help}-ks laudu katma.`);
const goal32 = block('032_d_goal', 'text', 'white', '', {
  heading: 'Teel Tartusse',
  text: 'Täna on laupäev, oled teel Tartusse. (Kui sõitsid juba reedel, oled Ropkas ja lähed kohvikusse jalgsi.) Kuula nelja teadaannet: milline neist puudutab sind ja mis muutub? Siis loe Kadri sõnumeid, helista talle ja leppige kokku, kus ja mis kell kohtute.',
});
const listen32 = purpose(B.examListen('032_d_announce', 'Neli teadaannet.',
  'Kuula kaks korda. Vali õige vastus.', 'choice', ANNOUNCE_32, [
    ['Kust väljub täna rong Tartusse?', 'teiselt perroonilt', 'esimeselt perroonilt', 'kolmandalt perroonilt'],
    ['Kuhu saabub asendusbuss?', 'Tartu bussijaama', 'Tartu raudteejaama', 'Tapale'],
    ['Kui palju hilineb buss Tartusse?', 'umbes 20 minutit', 'umbes 10 minutit', 'umbes 30 minutit'],
    ['Kus tuleb bussi oodata?', 'kuuendal platvormil', 'teisel perroonil', 'bussijaama kassas'],
    ['Kus kohtub juht Rein reisijatega?', 'Ülemiste jaama parklas', 'Ülemiste keskuse ees', 'Tallinna bussijaamas'],
    ['Miks ei saa Rein keskuse ees peatuda?', 'seal on remont', 'seal on jooksupäev', 'seal ei ole parklat'],
    ['Mis on Tartus laupäeval suletud?', 'Jõe tänav autodele', 'Jõe tänav jalakäijatele', 'Tartu bussijaam'],
    ['Mis kellani on Jõe tänav suletud?', 'kella neljani', 'kella kaheni', 'kella kaheteistkümneni'],
  ]), 'Harno kuulamine 1 (teadaanded): õpilane leiab detailid ja otsustab, milline teade puudutab teda.');
// a text chat (no voice): what Kadri is doing right now — the input of „Märka” (-mas / -ma / -mast)
const kadri32 = block('032_d_kadri', 'chat', 'white', 'g_read', {
  title: 'Kadri kirjutas hommikul.', app: 'Sõnumid', me: 'me',
  people: [{ id: 'k', name: 'Kadri', initials: 'K' }],
  messages: [
    { from: 'k', text: 'Tere hommikust! Olen juba kohvikus laudu katmas.', time: '10:05' },
    { from: 'k', text: 'Tädi sõitis turule lilli ostma.', time: '10:06' },
    { from: 'k', text: 'Ema tuleb just juuksuris käimast, ta ei tea veel midagi! 🙂 Helista, kui oled teel.', time: '10:07' },
  ],
}, 'half');
const mine32 = purpose(teach(halfOf(B.planning('032_d_mine', 'Mis puudutab mind?',
  'Arutage paaris või õpetajaga: milline teade puudutab sind? Siis kirjuta. Üks rida, üks vastus.',
  ['Minu teade on number …', 'Mis muutub: kus või mis kell?', 'Kuhu ja mis kell ma nüüd Tartus jõuan?', 'Mida pean Kadrile ütlema?'], 1)),
'Один на один: ученик говорит, какое объявление его касается; спросите «Kus sa siis oled kell 13.00?».'),
'Õpilane leiab oma teadaande ja arvutab uue aja; neljas teade (Jõe tänav) puudutab kõiki.');
const mineHelp32 = help('032_d_help', [
  'Rong: kust see väljub ja kuhu asendusbuss jõuab?',
  `Buss: kui ta hilineb ${BUS_LATE} minutit, mis kell sa Tartus oled?`,
  'Kas Kadri isa saab Jõe tänaval autoga sõita? Mis kellani on tänav kinni?',
], 'half');
const first32 = purpose(block('032_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kuhu lähed Tartus kõigepealt? (Hiljem võid muuta.)',
  options: [
    { id: 'K', label: 'K · Otse kohvikusse' },
    { id: 'J', label: 'J · Jään jaama Kadri isa ootama' },
    { id: 'P', label: 'P · Lähen enne poodi lilli ostma' },
  ],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kõnet: kõnes selgub, et isa ei saa tulla ja et Kadri vajab abi.');
const notice32 = block('032_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Kadri on **kohvikus**. → Kadri on kohvikus laudu **katmas**.',
    '2) Tädi sõitis **turule**. → Tädi sõitis turule lilli **ostma**.',
    '3) Ema tuleb **juuksurist**. → Ema tuleb juuksuris **käimast**.',
    'Mis küsimusele vastab iga rida (kus? kuhu? kust?)? Mis on sarnast lõppudes -s / -sse / -st ja -mas / -ma / -mast?',
  ].join('\n'),
}, 'half');
const rule32 = block('032_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Kus?** olen / on … **-mas**: olen jaamas rongi oota**mas** (teen seda praegu).',
    '**Kuhu?** lähen / sõidan … **-ma**: lähen lilli ost**ma**.',
    '**Kust?** tulen … **-mast**: tulen just ujumast, tulen poest lilli ost**mast**.',
    'Vene keeles: *я на вокзале, жду поезд · иду покупать цветы · возвращаюсь с покупки цветов*',
  ],
}, 'half');
const forms32 = purpose(B.wordforms('032_p_forms', 'Kus, kuhu või kust?',
  'Kirjuta tegusõna õiges vormis: -mas (kus?), -ma (kuhu?) või -mast (kust?). Vaata, mida lause küsib.', [
    ['ootama', 'Olen Balti jaamas rongi …', 'ootamas'],
    ['katma', 'Kadri läks hommikul kohvikusse laudu …', 'katma'],
    ['ostma', 'Tulen just turult lilli …', 'ostmast'],
    ['tooma', 'Onu läks koju kingitust …', 'tooma'],
    ['sööma', 'Me oleme bussijaama kohvikus …', 'söömas'],
    ['jooksma', 'Paljud inimesed on täna Jõe tänaval …', 'jooksmas'],
    ['käima', 'Ema tuleb just juuksuris …', 'käimast'],
    ['vaatama', 'Lähme õhtul jõe äärde päikeseloojangut …', 'vaatama'],
    ['ujuma', 'Toomas tuleb just ujulast …, tal on juuksed märjad.', 'ujumast'],
    ['magama', 'Kas vanaema on juba …? Tal oli pikk päev.', 'magamas'],
  ], 'full', 'g_notice'), 'Kontrollitud harjutus: vorm sõltub küsimusest (kus / kuhu / kust); need vormid lähevad kõnesse ja sõnumisse.');
const formsHelp32 = help('032_p_help', ['olen, on, oleme + -mas.', 'lähen, läks, sõitis + -ma.', 'tulen, tuleb + -mast.']);
const call32 = stage(purpose(teach(block('032_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Kadrile.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Seejärel vahetage rollid.',
  roleA: 'Helista Kadrile. Ütle, **kus sa praegu oled ja mida teed** (-mas) ning **mis sinu teadaandes muutus**. Ütle, kuhu ja mis kell Tartus jõuad. Küsi: **kas keegi tuleb sulle vastu**, **kas saad midagi tuua või aidata**, **kuidas on parem kohvikusse tulla**. Leppige kokku, kus ja mis kell kohtute.',
  roleB: `Sa oled Kadri. Oled kohvikus laudu katmas. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Isa ei saa vastu tulla: ta sõitis Elvasse vanaema tooma. Tort on tellitud pagariärist Mesi, mis on **bussijaama vastas**. Pagariäri on laupäeval avatud **kella ${BAKERY.closes}-ni**. Tort on makstud, ütle müüjale Kadri nimi. Jõe tänaval on jooksupäev: jalgsi saab kohvikusse, autoga mitte. Kui külaline tordi järele ei jõua, toob selle sinu vend Toomas.\n\n**Rollivahetus:** nüüd helistab Kadri. Ta küsib: „Kus sa oled? Mida sa teed? Kuhu sa siis lähed?” Teine vastab oma tegeliku olukorra järgi (-mas / -ma / -mast).`,
  foundPrompt: 'Mida sa Kadrilt teada said? (kes tuleb vastu, mida tuua ja kust, kuidas kohvikusse tulla)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кадри по карточке B. Папа в Элва, торт в пекарне напротив автовокзала до 14.00, Тоомас — только если спросил «Kas saan midagi tuua?».'),
'Infolünk: tort ja pagariäri kellaaeg selguvad ainult küsides; õpilane ütleb, kus ta on ja mida teeb (-mas).'), 5, 30, 'Kasuta', 'explain');
const twist32 = block('032_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus olukord.',
  lockText: 'Ava alles pärast kõnet Kadriga.',
  from: 'Telefon',
  text: '**Aku 3 %.** Telefon lülitub kohe välja ja laadijat sul ei ole. Saad Kadrile saata **ainult ühe sõnumi**. Kadri peab sellest teada saama: kus sa oled, mis kell ja kuhu sa jõuad ning kas tood tordi.',
});
const sms32 = purpose(B.planning('032_p_sms', 'Viimane sõnum Kadrile.',
  'Kirjuta üks sõnum, kuni 30 sõna: kus oled ja mida teed, kuhu ja mis kell jõuad, kas tood tordi. Kui sa tordist ei teadnud, ütle, mis kell oled kohvikus.',
  ['Minu sõnum Kadrile'], 3), 'Uudis sunnib kõik ühte selgesse sõnumisse: koht (kus / kuhu), kellaaeg ja otsus.');
const choice32 = purpose(block('032_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu plaan Tartus.',
  instruction: 'Arvesta teadaande, kõne ja uudisega. Mida sa teed?',
  options: [
    { id: 'T', label: 'T · Toon tordi ja tulen kohvikusse' },
    { id: 'V', label: 'V · Ma ei jõua tordi järele, Toomas toob' },
    { id: 'O', label: 'O · Tulen otse kohvikusse (tordist ma ei teadnud)' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta 2–3 lauset: mis kell ja kuhu sa jõuad, mis kell sa kohvikus oled ja miks nii.',
  minWords: 20, carry: 'tartu', carryLabel: 'Minu laupäev Tartus',
}), 'Iga haru on tehtav: tort, Toomas või otse kohvikusse; kes kõnes ei küsinud, valib O ja saab ikka ausa plaani.');
const analyse32 = stage(purpose(block('032_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum aitab rohkem?',
  instruction: 'Kaks inimest kirjutavad sõbrale teelt. Kumb sõnum aitab sõpra rohkem ja miks?',
  options: [
    { id: '1', label: '„Olen teel. Tulen varsti.”' },
    { id: '2', label: '„Olen Raplas bussi ootamas, buss hilineb pool tundi. Jõuan Pärnu bussijaama kell 16.30, siis lähen poodi süüa ostma. Kohtume kell 17.00 sinu juures.”' },
  ],
  askBackup: false, reasonPrompt: 'Mida teine sõnum ütleb, mida esimene ei ütle? Kirjuta oma sõnumist üks täpsem lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea sõnumi osi (kus olen, mis muutus, kuhu ja mis kell) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const oleg32 = block('032_p_oleg', 'text', 'white', '', {
  heading: 'Uus olukord: Oleg kiirustab',
  text: `Oleg helistab sulle: „Olen Viru keskuses kingitust ostmas. Mu lend Riiga väljub kell 16.00, lennujaamas pean olema kell 15.00. Buss number 2 väljub Viru keskuse peatusest kell 14.30, 14.45 ja 15.00 ning sõidab lennujaama 20 minutit, pilet 2 €. Peatusesse on mul 5 minutit. Takso maksab umbes 12 €. Praegu on kell 14.20.”\n\n*${NOTE}*`,
}, 'half');
const olegTalk32 = purpose(teach({ ...B.speaking('032_p_oleg_talk', 'Vasta Olegile.',
  'Räägi 1–2 minutit, ilma paberita: kust ja millega Oleg sõidab, mis kell ta lennujaama jõuab ja mida ta teeb, kui buss hilineb.',
  ['Kust ja millega?', 'Mis kell kohal?', 'Varuplaan'], [60, 120]), inLesson: true, width: 'half', span: 6 },
'Вы — Олег; на 40-й секунде: «Ma olen veel kassas maksmas, tulen kümne minuti pärast.» — ученик пересчитывает время.'),
'Ülekanne tunnis: teine linn, teine inimene, sama oskus (kus olen, kuhu ja mis kell jõuan).');
const crit32 = criteria('032_p_criteria', [
  { name: 'Otsus', d0: 'Plaani ei ole.', d1: 'Plaan on, aga ilma aja või kohata.', d2: 'Plaan (tort, Toomas või otse kohvikusse) on põhjendatud kellaaja ja kohaga.' },
  { name: 'Uus info', d0: 'Ma ei leidnud oma teadaannet.', d1: 'Leidsin oma teadaande, aga ei arvutanud uut aega.', d2: 'Leidsin oma teadaande, arvutasin uue aja ja kirjutasin selle ühte sõnumisse.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin üht asja.', d2: 'Küsisin vastutuleku ja abi kohta ning leppisime kokku koha ja aja.' },
  { name: 'Keel', d0: '-mas / -ma / -mast ei ole.', d1: 'Vormid on osaliselt õiged.', d2: 'Ütlesin, kus olen ja kuhu lähen (-mas, -ma) ning kust tulen (-mast); kohavormid õiged.' },
]);
const desk32 = answersAtHome('032_t_desk', 'Kadri vastused ja võti', [
  `Isa ei saa vastu tulla: ta sõitis Elvasse vanaema tooma. Tort on pagariäris Mesi bussijaama vastas, avatud kella ${BAKERY.closes}-ni, makstud (ütle Kadri nimi). Jõe tänavale autoga ei saa. Kui sa ei jõua, toob tordi Kadri vend Toomas.`,
  'Teadaanded: 1 teiselt perroonilt · 2 Tartu bussijaama · 3 umbes 20 minutit · 4 kuuendal platvormil · 5 Ülemiste jaama parklas · 6 seal on remont · 7 Jõe tänav autodele · 8 kella neljani.',
  `Tartu bussijaama jõuad: R ${DAY32.R.at} (asendusbuss), B ${DAY32.B.at} (buss hilineb ${BUS_LATE} min), A umbes ${DAY32.A.at}; E oled juba Tartus. Pagariäri kella ${BAKERY.closes}-ni: R ${cakeOk('R') ? 'jõuab' : 'ei jõua'}, B ${cakeOk('B') ? 'jõuab' : 'ei jõua'}, A ${cakeOk('A') ? 'jõuab' : 'ei jõua'}, E jõuab.`,
  'Vormid: ootamas · katma · ostmast · tooma · söömas · jooksmas · käimast · vaatama · ujumast · magamas.',
]);
const helgi32 = block('032_t_helgi', 'chat', 'white', 'g_read', {
  title: 'Helgi kirjutas.', app: 'Sõnumid', me: 'me',
  people: [{ id: 'h', name: 'Helgi', initials: 'H' }],
  messages: [{ from: 'h', text: 'Tere! Kus sa oled? Kas saaksid täna õhtul mu lilli kasta? Ma sõidan kella kuueks tütre juurde.', time: '12:40' }],
  replyPrompt: 'Vasta Helgile 30–50 sõnaga: kus sa oled ja mida teed, millal tuled tagasi, kas saad aidata. Kui ei saa, paku teine lahendus.',
  minWords: 30,
}, 'half');
const voice32 = purpose({ ...B.speaking('032_t_voice', 'Häälsõnum Arturile.',
  'Artur küsib: „Kuidas su sõit Tartusse läks?” Räägi 60–90 sekundit: kust ja millega sõitsid, mis teel muutus, kuhu ja mis kell jõudsid.',
  ['Kust ja millega?', 'Mis muutus?', 'Kuhu ja mis kell jõudsin?'], [60, 90], 'Ma väljusin … · Ma olin … ootamas · Ma jõudsin …') },
'Iga haru saab rääkida oma tõelise teekonna.');
const TEACHER_PAGE_32 = {
  goal: 'В дороге в Тарту: четыре объявления (какое касается меня?), сообщения Кадри (-mas / -ma / -mast), звонок Кадри по карточке B (торт в пекарне до 14.00), новость «батарея 3 %» → одно точное сообщение, решение и полоса «Minu otsus».',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → объявления (2 раза) → «Mis puudutab mind?» → станция 5: звонок → новость → последнее сообщение + решение + полоса. Упражнение на формы — дома.',
  hook: 'Без подсказки: «Kus sa praegu oled ja mida teed? Kuhu sa pärast tundi lähed?»',
  plan: [
    '0–7: Meenuta — поездка из урока 31 по памяти, потом сверка.',
    '7–22: Avasta — цель → 4 объявления (слушать 2 раза, вопросы до прослушивания) → сообщения Кадри → «Mis puudutab mind?» → первый выбор.',
    '22–30: Märka — kohvikus → katmas, turule → ostma, juuksurist → käimast; правило по кнопке.',
    '30–42: Harjuta — 10 форм (-mas / -ma / -mast), ключ ниже.',
    '42–72: Kasuta — звонок Кадри по карточке B → новость (батарея) → одно сообщение → «Minu plaan Tartus» → полоса.',
    '72–80: Analüüsi — какое сообщение помогает → своя точная фраза.',
    '80–90: Kontrolli — Олег, 1–2 минуты → самооценка. Дом: ответ Хельги, голосовое Артуру.',
  ],
  sources: [
    'Аудирование: 1 teiselt perroonilt · 2 Tartu bussijaama · 3 umbes 20 minutit · 4 kuuendal platvormil · 5 Ülemiste jaama parklas · 6 seal on remont · 7 Jõe tänav autodele · 8 kella neljani.',
    'Формы: ootamas · katma · ostmast · tooma · söömas · jooksmas · käimast · vaatama · ujumast · magamas.',
    `Кого какое объявление касается: R — №1 (2-я платформа, в Тапа пересадка, прибытие в **автовокзал** ${DAY32.R.at}); B — №2 (опаздывает на ${BUS_LATE} мин → ${DAY32.B.at}); A — №3 (встреча в парковке Ülemiste jaam, прибытие ~${DAY32.A.at}); E — уже в Тарту. №4 касается всех: папа на машине к кафе не подъедет (Jõe tänav закрыта 12–16), идём пешком.`,
    `Торт (карточка B): пекарня напротив автовокзала (${BAKERY.walk} мин), до ${BAKERY.closes}. R: ${DAY32.R.at} + ${BAKERY.walk} = ${at(DAY32.R.at, BAKERY.walk)} — ${cakeOk('R') ? 'успевает, впритык' : 'не успевает'}; B: ${at(DAY32.B.at, BAKERY.walk)} — ${cakeOk('B') ? 'успевает' : 'не успевает'}, в кафе ${at(DAY32.B.at, BAKERY.walk + WALK.bussijaam)} (к ${KADRI_B.help} ${before(at(DAY32.B.at, BAKERY.walk + WALK.bussijaam), KADRI_B.help, { inclusive: true }) ? 'успевает' : 'нет'}); A: ${at(DAY32.A.at, BAKERY.walk)} — ${cakeOk('A') ? 'успевает' : 'не успевает → V (Тоомас)'}; E: из Ропка, успевает. Граница: «kella ${BAKERY.closes}-ni» — ${BAKERY.closes} ещё можно.`,
    'Сильное сообщение (≤ 30 слов): где я и что делаю (-mas), куда и во сколько приеду, торт да/нет. Пример R: «Olen Tapal asendusbussi ootamas. Jõuan Tartu bussijaama 13.52, toon tordi ja olen kohvikus enne kella 14.00.» Кто не спросил про торт — O, «Uus info» и «Otsus» могут быть 2, «Suhtlus» максимум 1.',
    'Олег: 14.20 + 5 мин до остановки = 14.25 → автобус 14.30 + 20 = 14.50 — успевает к 15.00, впритык; такси 12 € — надёжнее. После «ещё 10 минут в кассе»: 14.30 + 5 = 14.35 → автобус 14.45 → 15.05 (опоздание) → такси.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Кадри (карточка в ключе), потом смена ролей: Кадри спрашивает «Kus sa oled?». Один на один: вы — Кадри. Группа: наблюдатель отмечает -mas / -ma / -mast.',
  errors: [
    '«Olen rongi ootama» — olen rongi ootamas (kus?).',
    '«Lähen lilli ostmas» — lähen lilli ostma (kuhu?).',
    '«Tulen ujuma» (= иду плавать) vs «tulen ujumast» (= возвращаюсь с плавания).',
    '«Jõuan bussijaamas» — jõuan bussijaama (kuhu?).',
  ],
  notes: [
    'Объявления (текст): «' + ANNOUNCE_32.join(' ') + '»',
    'Карточка B — в ключе у «Helista Kadrile». Новость — после звонка.',
    'Места, расписания и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 33 „Tagasi Tallinnasse” — the way back; radio interview (Harno L4 preparation); final: negotiate =========
const L33 = 'b1v7-033';
const ROAD = { toMao: 90, fromMao: 60, works: 15, train: 130 }; // minutes Tartu → Mäo → Tallinn; the radio: works at Mäo +15
const JAM = { until: '20.00', news: '16.40' }; // the news: the road is closed at Mäo until 20.00
const KADRI_33 = { stop: 30, fuel: KADRI_B.fuel, from: 'Ropkast' }; // card B: grandma to Põltsamaa, 30 minutes there
const WORK = { start: '8.00', walk: 15 }; // Monday: work in Tallinn, 15 minutes from the bus station
const BACK = {
  K: { name: 'Kadri autoga', dep: KADRI_B.carAt, road: true, car: true, price: KADRI_33.fuel },
  R: { name: 'Rong kell 16.10', dep: '16.10', price: 14 },
  'R 18.10': { name: 'Rong kell 18.10', dep: '18.10', price: 14 },
  B: { name: 'Buss', dep: '18.15', road: true, price: TRIP.back },
  H: { name: 'Buss esmaspäeva hommikul', dep: '6.00', road: true, monday: true, price: TRIP.back },
};
// plaan = the timetable only; raadio = + the road works; kaart = + Kadri's stop (card B); uudis = + the closed road
const ROWS33 = branchTable(BACK, { plaan: {}, raadio: { works: true }, kaart: { works: true, stop: true }, uudis: { works: true, stop: true, jam: true } }, (b, s) => {
  if (!b.road) return { arrive: minutes(b.dep) + ROAD.train, price: b.price };
  let mao = minutes(b.dep) + ROAD.toMao + (b.car && s.stop ? KADRI_33.stop : 0);
  if (s.jam && !b.monday && mao < minutes(JAM.until)) mao = minutes(JAM.until);
  return { arrive: mao + (s.works ? ROAD.works : 0) + ROAD.fromMao, price: b.price };
});
const arr33 = (branch, scenario) => clock(ROWS33.find((r) => r.branch === branch && r.scenario === scenario).arrive);
const timeLine = (scenario, ids = Object.keys(BACK)) => ids.map((id) => `${id}: ${arr33(id, scenario)}`).join(', ');

const KADRI_33_VOICE = 'Tšau! Ema oli peost nii rõõmus, aitäh, et tulid! Ma sõidan täna kell viis autoga Tallinna tagasi. Üks koht on vaba, kui tahad. Aga mõtle järele: mul on teel veel üks asi teha. Helista mulle!';
const RADIO_33 = [
  'Saatejuht: Tere päevast! Räägime tänasest liiklusest. Stuudios on Transpordiameti spetsialist Mart Lepik. Tere!',
  'Mart: Tere!',
  'Saatejuht: Pühapäeva õhtul sõidavad paljud Tartust Tallinna. Mida nad peaksid teadma?',
  'Mart: Tallinna–Tartu maanteel on Mäo lähedal teetööd. Seal on fooriga lõik ja tuleb oodata umbes viisteist minutit. Tööd kestavad mai lõpuni, ka nädalavahetusel.',
  'Saatejuht: Kas see mõjutab ka busse?',
  'Mart: Jah, bussid sõidavad sama teed, nii et ka bussid jõuavad umbes veerand tundi hiljem. Rongi see ei puuduta, raudteel täna töid ei ole.',
  'Saatejuht: Ja ilm?',
  'Mart: Õhtul hakkab sadama lörtsi. Pärast kella kaheksat võib tee olla libe. Soovitan sõita aeglasemalt ja kui võimalik, alustada sõitu varem.',
  'Saatejuht: Mida soovitate neile, kes sõidavad homme varahommikul?',
  'Mart: Hommikuks on teed puhastatud, aga kontrollige enne sõitu teeinfot. Teeinfo leiate Transpordiameti kodulehelt.',
  'Saatejuht: Suur aitäh!',
];

const recall33 = purpose(B.planning('033_d_recall', 'Minu laupäev Tartus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Kuhu ja mis kell ma Tartus jõudsin?', 'Mida ma Kadrile viimases sõnumis kirjutasin?', 'Kas tõin tordi? (Kui tordist ei teadnud, kirjuta „ei tea”.)'], 1),
  'Tunni 32 plaan on meenutamise sisend; tagasisõidu pakkumist kordab Kadri häälsõnum kõigile.');
const missed33 = missed('033', 32, `Näide: jõudsid bussiga Tartu bussijaama kell ${DAY32.B.at}, tõid pagariärist tordi ja olid kohvikus enne kella ${KADRI_B.help}. Viimane sõnum: „Olen bussis, jõuan bussijaama ${DAY32.B.at}, toon tordi.” Kadri ütles tunnis 31, et pühapäeval sõidab ta autoga Tallinna ja tal on üks koht vaba (kütuse eest ${euro(KADRI_B.fuel)}).`);
const goal33 = block('033_d_goal', 'text', 'white', '', {
  heading: 'Tagasi Tallinnasse',
  text: `On pühapäev, kell 14.00. Esmaspäeval pead olema tööl **kell ${WORK.start}** (Tallinna bussijaamast ${WORK.walk} minutit). Vali, millega sõidad tagasi. Vaata võimalusi, kuula Kadrit, siis raadiot.`,
});
const options33 = block('033_d_options', 'text', 'white', '', {
  heading: 'Kuidas tagasi?',
  text: [
    `**K · Kadri autoga.** Kadri sõidab kell ${BACK.K.dep}. Autoga kestab sõit Tallinna tavaliselt ${duration(ROAD.toMao + ROAD.fromMao)}.`,
    `**R · Rong.** Väljub Tartu raudteejaamast kell ${BACK.R.dep} või ${BACK['R 18.10'].dep}, sõit kestab ${duration(ROAD.train)}. Pilet ${euro(BACK.R.price)}.`,
    `**B · Buss.** Väljub Tartu bussijaamast kell ${BACK.B.dep}, saabub Tallinna bussijaama sõiduplaani järgi kell ${arr33('B', 'plaan')}. Pilet ${euro(BACK.B.price)}.`,
    `**H · Homme hommikul.** Buss väljub esmaspäeval kell ${BACK.H.dep}, saabub Tallinna sõiduplaani järgi kell ${arr33('H', 'plaan')}. Pilet ${euro(BACK.H.price)}. Öö Kadri vanemate juures.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const kadri33 = voiceChat('033_d_kadri', L33, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-33.mp3', 15, KADRI_33_VOICE,
  'Mis kell ja millega Kadri sõidab? Mida ta pakub? Mida ta veel ütleb?', '13:55');
const fit33 = purpose(teach(halfOf(B.planning('033_d_fit', 'Mis on minu jaoks tähtis?',
  'Arutage paaris või õpetajaga: millega on kõige parem tagasi sõita? Siis kirjuta iga võimaluse kohta üks pluss ja üks miinus.',
  ['K · pluss ja miinus', 'R · pluss ja miinus', 'B · pluss ja miinus', 'H · pluss ja miinus', 'Mida pean Kadrilt küsima?'], 1)),
'Один на один: обсуждаете вы с учеником. В каждой строке — время, цена или риск; последняя строка готовит звонок.'),
'Õpilane seob kellaaja, hinna ja esmaspäeva töö; viimane rida valmistab ette kõne Kadriga.');
const fitHelp33 = help('033_d_help', [
  `Mis kell iga võimalusega Tallinna jõuad? Mis kell pead esmaspäeval tööl olema?`,
  'Kadri ütles, et tal on teel veel üks asi teha. Mida see sinu jaoks tähendab?',
  'Kui sõidad esmaspäeva hommikul, kellele pead helistama?',
], 'half');
const first33 = purpose(block('033_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Millega sa praegu tagasi sõidaksid? (Hiljem võid muuta.)',
  options: Object.entries(BACK).filter(([id]) => id !== 'R 18.10').map(([id, b]) => ({ id, label: `${id} · ${id === 'R' ? 'Rong' : b.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne raadiot ja kõnet: hiljem näeb õpilane, mida uus info muudab.');
const notice33 = block('033_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma jõuan **Tallinna kella üheksaks**.',
    '2) Ma olen **Tallinnas kell üheksa**.',
    '3) Toomas sõidab **sõbra juurde Elvasse** ja on **seal tund aega**.',
    '4) Buss **väljub bussijaamast** ja **peatub Mäo juures**.',
    'Mis vahe on lausetel 1 ja 2? Leia igast lausest vorm, mis vastab küsimusele „kust?”, „kus?” või „kuhu?”.',
  ].join('\n'),
}, 'half');
const rule33 = block('033_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Kuhu ja mis ajaks?** jõuan Tallinna **kella üheksaks** (hiljemalt kell 9.00).',
    '**Kus ja mis kell?** olen Tallinnas **kell üheksa** (täpselt siis).',
    '**juurde** (kuhu?) · **juures** (kus?) · **juurest** (kust?): sõidan vanaema juurde, olen vanaema juures, tulen vanaema juurest.',
    'Vene keeles: *к девяти часам · в девять часов · к бабушке · у бабушки · от бабушки*',
  ],
}, 'half');
const mine33 = purpose(B.planning('033_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma tagasisõidu kohta.', ['Ma väljun … -st kell …', 'Ma jõuan … kella …-ks', 'Kui …, siis ma …'], 1),
  'Need laused kasutab õpilane kõnes Kadriga.');
const radio33 = purpose(B.examListen('033_p_radio', 'Raadio: liiklus pühapäeva õhtul.',
  'Loe väited läbi. Kuula kaks korda. Märgi iga väite juurde: õige või vale.', 'truefalse', RADIO_33, [
    ['Teetööd on Mäo lähedal.', true],
    ['Teetööde juures tuleb oodata umbes pool tundi.', false],
    ['Nädalavahetusel teetöid ei tehta.', false],
    ['Ka bussid jõuavad teetööde tõttu hiljem.', true],
    ['Täna on töid ka raudteel.', false],
    ['Pärast kella kaheksat õhtul võib tee olla libe.', true],
    ['Spetsialist soovitab sõitu varem alustada.', true],
    ['Teeinfot saab ainult raadiost.', false],
  ]), 'Harno kuulamine 4 ettevalmistus (intervjuu, õige / vale): raadio info muudab tagasisõidu aega.');
const arrive33 = purpose(B.planning('033_p_arrive', 'Mis kell olen Tallinnas?',
  'Arvesta raadio infoga (teetööd). Üks rida, üks kellaaeg. Viimasel real kirjuta, mis kell jõuad esmaspäeval tööle.',
  [`K · Kadri autoga, kell ${BACK.K.dep}`, `R · rong, kell ${BACK.R.dep}`, `B · buss, kell ${BACK.B.dep}`, `H · buss esmaspäeval, kell ${BACK.H.dep}`, 'H · tööl olen kell …'], 1),
  'Õpilane arvutab kohalejõudmise raadio info järgi; Kadri peatus selgub alles kõnes.');
const arriveHelp33 = help('033_p_help', [`Auto ja buss: sõiduplaan + ${ROAD.works} minutit teetööde tõttu.`, 'Rong: teetööd rongi ei puuduta.', `H: bussijaamast tööle ${WORK.walk} minutit.`]);
const call33 = stage(purpose(teach(block('033_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Kadrile.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Seejärel vahetage rollid.',
  roleA: 'Helista Kadrile. Ütle, mida kuulsid raadiost. Küsi: **kust ja mis kell ta sõidab**, **mis asi tal teel teha on**, **mis kell ta arvab Tallinnas olevat**, **palju sõit maksab**, **kuhu ta sind Tallinnas viib**. Siis otsusta: sõidad Kadriga või ütle viisakalt ära ja ütle, millega sõidad.',
  roleB: `Sa oled Kadri. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Sõidad kell ${BACK.K.dep} oma vanemate juurest Ropkast; külaline peab siis olema maja ees (bussijaamast linnabussiga 10 minutit). Teel viid vanaema Põltsamaale ja jääd sinna ${KADRI_33.stop} minutiks: vanaema tahab kohvi pakkuda. Kütuse eest küsid ${euro(KADRI_33.fuel)}. Tallinnas viid külalise koju. Kui ta küsib, kas võiks ilma peatuseta sõita: ei, vanaema on tähtis.\n\n**Rollivahetus:** nüüd helistab Kadri sulle ja küsib, millega ja mis kell sa sõidad ning kas su ülemus teab, kui jääd hommikuni.`,
  foundPrompt: 'Mida sa Kadrilt teada said? (kust ja mis kell, mis asi teel, hind, kuhu Tallinnas)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кадри по карточке B. Остановка в Пыльтсамаа на 30 минут и сбор у дома в Ропка — только если спросил «Mis asi sul teel on?» / «Kust sa sõidad?».'),
'Infolünk: Kadri peatus muudab kohalejõudmise aega; see selgub ainult küsides.'), 5, 30, 'Kasuta', 'negotiate');
const twist33 = block('033_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus teade.',
  lockText: 'Ava alles pärast kõnet Kadriga.',
  from: 'Raadio',
  text: `Raadio kell ${JAM.news}: „Liiklusõnnetus Mäo lähedal. Tallinna–Tartu maantee on suletud **kella ${JAM.until}-ni**. Ümbersõitu ei ole.” Tartust Mäosse on autoga ${ROAD.toMao} minutit, Mäost Tallinna ${ROAD.fromMao} minutit; pärast tee avamist lisandub teetööde tõttu ${ROAD.works} minutit. Kas see puudutab sind? Mis kell sa nüüd Tallinnas oled? Kui sa ei ole veel teel, võid valida ka teise võimaluse.`,
});
const choice33 = purpose(block('033_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu tagasisõit.',
  instruction: 'Arvesta raadio, kõne ja uudisega. Millega sa sõidad?',
  options: [
    { id: 'K', label: 'K · Kadri autoga' },
    { id: 'R', label: `R · Rongiga (kell ${BACK.R.dep} või ${BACK['R 18.10'].dep})` },
    { id: 'B', label: `B · Bussiga kell ${BACK.B.dep}` },
    { id: 'H', label: 'H · Esmaspäeva hommikul bussiga' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: millega ja kust sõidad, mis kell oled Tallinnas, palju maksad ja kuidas uudis sinu plaani mõjutas. Kui valisid H, kellele ja mida ütled?',
  minWords: 30, carry: 'tagasi', carryLabel: 'Minu tagasisõit',
}), 'Iga haru on tehtav: hilisem auto, rong, buss või hommik (siis teatab õpilane ülemusele).');
const analyse33 = stage(purpose(block('033_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kõne ülemusele on parem?',
  instruction: 'Kaks inimest helistavad ülemusele, et jõuavad hommikul hiljem. Kumb kõne on parem ja miks?',
  options: [
    { id: '1', label: '„Tere, ma tulen homme hiljem.”' },
    { id: '2', label: '„Tere! Olen Tartus ja sõidan homme kell 6.00 bussiga Tallinna. Teetööde tõttu jõuan tööle umbes kell 9.00, tund hiljem. Kas sobib, kui töötan õhtul tunni kauem?”' },
  ],
  askBackup: false, reasonPrompt: 'Mida teine kõne ütleb, mida esimene ei ütle? Kirjuta üks sama täpne lause oma tagasisõidu kohta.', minWords: 15, carry: '',
}), 'Õpilane näeb hea teate osi (kus olen, millega ja mis kell, põhjus, ettepanek) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const ivan33 = block('033_p_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivan kuulis raadiost',
  text: `Ivan kirjutab Narvast: „Olen ema juures. Raadio ütles: Narva–Tallinna rongid sõidavad täna 40 minutit hiljem. Minu rong pidi väljuma kell 17.00 ja jõudma Tallinna kell 20.00. Kell 20.30 algab mul Ülemistel öine vahetus, rongijaamast 10 minutit jalgsi. Buss väljub kell 16.30 ja jõuab Tallinna kell 19.45, pilet 15 €. Mida teha?”\n\n*${NOTE}*`,
}, 'half');
const ivanTalk33 = purpose(teach({ ...B.speaking('033_p_ivan_talk', 'Nõusta Ivani.',
  'Räägi 2 minutit, ilma paberita: mis kell Ivan rongiga jõuaks, kas see sobib, mida sa soovitad ja kellele ta peab helistama.',
  ['Mis kell rongiga?', 'Mida soovitan?', 'Kellele helistada?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Иван; на 60-й секунде: «Bussis on ainult üks vaba koht ja ma olen veel ema juures.» — ученик уточняет время.'),
'Ülekanne tunnis: teine liin, teine inimene, sama oskus (teadaanne → uus aeg → otsus).');
const crit33 = criteria('033_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma kellaaja või hinnata.', d2: 'Valik on põhjendatud kellaaja, hinna ja esmaspäeva tööga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud raadio ega uudisega.', d1: 'Arvestasin ühega neist.', d2: 'Arvestasin teetöid ja uudist: arvutasin uue aja või näitasin, miks see mind ei puuduta.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin aja, aga mitte peatuse kohta.', d2: 'Küsisin aja, koha ja peatuse kohta; ütlesin viisakalt jah või ei.' },
  { name: 'Keel', d0: 'Kohavorme ja aegu ei ole.', d1: 'Osaliselt õiged.', d2: 'Kust / kus / kuhu ja „kella …-ks” õigesti (jõuan Tallinna kella üheksaks).' },
]);
const desk33 = answersAtHome('033_t_desk', 'Kaardi B vastused ja võti', [
  `Auto väljub kell ${BACK.K.dep} Ropkast (bussijaamast linnabussiga 10 minutit). Teel viiakse vanaema Põltsamaale ja jäädakse sinna ${KADRI_33.stop} minutiks. Kütus ${euro(KADRI_33.fuel)}. Tallinnas viiakse sind koju.`,
  'Raadio: 1 õige · 2 vale (15 min) · 3 vale · 4 õige · 5 vale · 6 õige · 7 õige · 8 vale.',
  `Tallinnas sõiduplaani järgi: ${timeLine('plaan', ['K', 'R', 'B', 'H'])}. Teetöödega: ${timeLine('raadio', ['K', 'R', 'B', 'H'])}. Autoga koos Põltsamaa peatusega (K): ${arr33('K', 'kaart')}.`,
  `Uudis (loe pärast kõnet): maantee on Mäo juures suletud kella ${JAM.until}-ni. Siis: K ${arr33('K', 'uudis')}, B ${arr33('B', 'uudis')}, rong ${BACK.R.dep} ${arr33('R', 'uudis')}, rong ${BACK['R 18.10'].dep} ${arr33('R 18.10', 'uudis')}; H ei muutu (${arr33('H', 'uudis')}, tööl umbes ${at(arr33('H', 'uudis'), WORK.walk)}).`,
]);
const reply33 = block('033_t_reply', 'chat', 'white', 'g_read', {
  title: 'Kadri kirjutas õhtul.', app: 'Sõnumid', me: 'me',
  people: [{ id: 'k', name: 'Kadri', initials: 'K' }],
  messages: [{ from: 'k', text: 'Kas jõudsid hästi koju? Ema saatis sulle suure aitähi! 🌷', time: '22:10' }],
  replyPrompt: 'Vasta Kadrile 40–60 sõnaga: millega ja mis kell sa koju jõudsid, mis teel juhtus, ja täna teda. Kui jäid hommikuni Tartusse, kirjuta, mida ülemusele ütlesid.',
  minWords: 40,
}, 'half');
const voice33 = purpose({ ...B.speaking('033_t_voice', 'Häälsõnum Marile.',
  'Mari küsib: „Kuidas nädalavahetus läks? Tahan ka järgmisel nädalal reisile minna.” Räägi 60–90 sekundit: kuhu ja millega sõitsid, mis teel muutus ja mida soovitad Marile reisi kohta.',
  ['Kuhu ja millega?', 'Mis muutus?', 'Minu soovitus'], [60, 90], 'Ma sõitsin … · Raadio ütles, et … · Soovitan …') },
'Iga haru saab rääkida oma tõelise tagasisõidu; Mari reis on järgmise tunni teema.');
const TEACHER_PAGE_33 = {
  goal: 'Выбрать обратную дорогу в Таллинн (машина Кадри, поезд, автобус, утро понедельника) по расписанию и радио (Harno L4: интервью, верно/неверно), звонок Кадри по карточке B (остановка в Пыльтсамаа), новость о закрытой дороге, решение и полоса «Minu otsus»; kella …-ks, juurde / juures / juurest.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → варианты, голос Кадри → станция 4: радио (2 раза) + время прибытия → станция 5: звонок → новость → «Minu tagasisõit» + полоса. Märka — подсказкой; анализ и Иван — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi reisilt hiljem koju jõudnud, kui plaanisid? Miks?»',
  plan: [
    '0–7: Meenuta — суббота в Тарту по памяти, потом сверка.',
    '7–22: Avasta — цель → варианты → голос Кадри (вопросы до прослушивания) → обсуждение → плюсы/минусы → первый выбор.',
    '22–30: Märka — kella üheksaks / kell üheksa; juurde / juures / juurest; правило по кнопке; три своих предложения.',
    '30–42: Harjuta — радиоинтервью (2 раза, 8 утверждений) → «Mis kell olen Tallinnas?» (ключ ниже).',
    '42–72: Kasuta — звонок Кадри по карточке B → новость (16.40) → «Minu tagasisõit» с запасным → полоса.',
    '72–80: Analüüsi — какой звонок начальнику лучше → своя фраза.',
    '80–90: Kontrolli — Иван, 2 минуты → самооценка. Дом: ответ Кадри, голосовое Мари.',
  ],
  sources: [
    'Радио: 1 õige · 2 vale (15 min, не полчаса) · 3 vale (работают и в выходные) · 4 õige · 5 vale · 6 õige · 7 õige · 8 vale (на сайте).',
    `Прибытие в Таллинн по расписанию: ${timeLine('plaan', ['K', 'R', 'B', 'H'])}. С ремонтом (+${ROAD.works} мин на дороге, поезда нет): ${timeLine('raadio', ['K', 'R', 'B', 'H'])}. H на работе ${at(arr33('H', 'raadio'), WORK.walk)} — опоздание ${late(at(arr33('H', 'raadio'), WORK.walk), WORK.start)} мин → звонок начальнику.`,
    `Карточка B (только если спросил): Пыльтсамаа +${KADRI_33.stop} мин → K ${arr33('K', 'kaart')} (не ${arr33('K', 'raadio')}); бензин ${euro(KADRI_33.fuel)}; сбор у дома в Ропка в ${BACK.K.dep}. Цена: K ${euro(BACK.K.price)}, R ${euro(BACK.R.price)}, B ${euro(BACK.B.price)}, H ${euro(BACK.H.price)}.`,
    `Новость ${JAM.news}: дорога у Мяо закрыта до ${JAM.until}. K: у Мяо в ${clock(minutes(BACK.K.dep) + ROAD.toMao + KADRI_33.stop)} → ждёт до ${JAM.until} → Таллинн ${arr33('K', 'uudis')}. B: у Мяо в ${clock(minutes(BACK.B.dep) + ROAD.toMao)} → ${JAM.until} → ${arr33('B', 'uudis')}. Поезд ${BACK.R.dep} уже в пути — новость не касается (${arr33('R', 'uudis')}); можно перейти на поезд ${BACK['R 18.10'].dep} → ${arr33('R 18.10', 'uudis')}. H: утром дорога открыта (${arr33('H', 'uudis')}).`,
    'Сильный ответ: ученик пересчитал время после новости и либо остался при выборе («jõuan kell 21.15, see sobib»), либо сменил на поезд. Любое обоснованное решение — 2 в «Otsus» и «Uus info». H — 2 в «Otsus», если сказал, что звонит начальнику (пример — анализ).',
    'Иван: поезд 17.00 + 40 мин → 20.40, на работе 20.50 — опоздание 20 мин; автобус 16.30 → 19.45 + дорога → успевает, но надо выйти сейчас; или поезд + звонок начальнику. Принять любой обоснованный план с временем.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Кадри (карточка в ключе), потом смена ролей. Один на один: вы — Кадри. Группа 3–4: Кадри + два пассажира + наблюдатель отмечает kella …-ks.',
  errors: [
    '«Ma jõuan Tallinnas» — jõuan Tallinna (kuhu?).',
    '«Kella üheksa» — kella üheksaks (к девяти) или kell üheksa (в девять).',
    '«Sõidan vanaema juures» — sõidan vanaema juurde (kuhu?).',
    '«Raudteel on töid ka» — raudteel töid ei ole (radio: rongi see ei puuduta).',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_33_VOICE + '»',
    'Радио (текст): «' + RADIO_33.join(' ') + '»',
    'Карточка B — в ключе у «Helista Kadrile». Новость — после звонка.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 34 „Mari sõidab Saaremaale” — Harno L3 dialogue; advise a friend; final: advise ======================
const L34 = 'b1v7-034';
// the info line's facts (the L3 recording says them in words); dep → Virtsu (ferry) → Kuressaare
const BUSES = {
  1: { dep: '15.00', virtsu: '17.15', arr: '19.10' },
  2: { dep: '17.30', virtsu: '19.45', arr: '21.40' },
  3: { dep: '20.00', virtsu: '22.15', arr: '0.10' },
  L: { dep: '8.00', virtsu: '10.15', arr: '12.10', saturday: true },
};
const FARE = { online: 18, driver: 22, bike: 5, before: 30 }; // ticket online / from the driver, the bike only from the driver, come 30 min early
const MARI_B = { leave: '14.00', toStation: 15, friendUntil: '23.00', budget: 25 };
const STORM = { lastFerry: '19.00' }; // the news: on Friday the last ferry leaves Virtsu at 19.00
// can Mari make the bus (Friday: at the station 30 min early with the bike), is she there before her friend sleeps,
// does the ferry still go after the storm warning, what does one way cost with the bike
const ROWS34 = branchTable(BUSES, { tavaline: { storm: false }, torm: { storm: true } }, (b, s) => {
  const ready = minutes(MARI_B.leave) + MARI_B.toStation;
  const catches = b.saturday ? 1 : Number(ready <= minutes(b.dep) - FARE.before);
  // an arrival after midnight (0.10) is the next day: too late for the friend
  const intime = b.saturday ? 1 : Number(minutes(b.arr) >= minutes(b.dep) && before(b.arr, MARI_B.friendUntil, { inclusive: true }));
  const ferry = s.storm && !b.saturday ? Number(before(b.virtsu, STORM.lastFerry)) : 1;
  return { catches, intime, ferry, cost: FARE.online + FARE.bike };
});
const ok34 = (id, scenario) => { const r = ROWS34.find((x) => x.branch === String(id) && x.scenario === scenario); return r.catches && r.intime && r.ferry; };

const MARI_34 = 'Tere! Mul on sinu abi vaja. Ma tahan reedel Kuressaarde sõbranna juurde sõita. Autot mul ei ole ja bussiga ma Saaremaale veel sõitnud ei ole. Ma helistasin reisiinfosse ja salvestasin kõne. Kuula seda ja ütle, millise bussiga ma peaksin sõitma!';
const CALL_34 = [
  'Teenindaja: Reisiinfo, tere! Kuidas saan teid aidata?',
  'Mari: Tere! Ma tahan reedel Tallinnast Kuressaarde sõita. Millal bussid lähevad?',
  'Teenindaja: Reedel väljuvad otsebussid Tallinna bussijaamast kolm korda: kell kolm päeval, kell pool kuus ja kell kaheksa õhtul.',
  'Mari: Ma lõpetan töö kell neli, nii et kella kolmese bussiga ma vist ei jõua. Mis kell jõuab Kuressaarde buss, mis väljub pool kuus?',
  'Teenindaja: Kell üheksa nelikümmend õhtul. Sõit kestab umbes neli tundi ja kümme minutit.',
  'Mari: Kas ma pean Virtsus bussist välja tulema ja praamipileti ostma?',
  'Teenindaja: Ei pea. Buss sõidab Virtsus otse praamile ja praamipilet on bussipileti hinnas. Praamil peavad reisijad bussist välja tulema ja minema üles reisijate salongi. Kuivastus istute samasse bussi tagasi.',
  'Mari: Selge. Palju pilet maksab?',
  'Teenindaja: Internetis maksab pilet kaheksateist eurot, bussijuhilt ostes kakskümmend kaks eurot.',
  'Mari: Kas bussis saab ka telefoni laadida? Mu aku saab teel alati tühjaks.',
  'Teenindaja: Saab küll. Igal istmel on pistikupesa ja bussis on tasuta internet. Tualett on bussi tagaosas.',
  'Mari: Ma tahaksin ka oma jalgratta kaasa võtta. Kas see on võimalik?',
  'Teenindaja: On küll, kui bussi pagasiruumis on ruumi. Ratta pilet maksab viis eurot ja seda saab osta ainult bussijuhilt. Reede õhtul on bussid tavaliselt täis, seepärast soovitan tulla bussijaama vähemalt pool tundi enne väljumist.',
  'Mari: Aga kui ratas ei mahu peale?',
  'Teenindaja: Siis peate järgmise bussiga sõitma või ratta Tallinnasse jätma. Kahjuks ette ratta kohta broneerida ei saa.',
  'Mari: Hm. Eelmisel suvel juhtus minuga halb lugu. Ma olin praamipileti juba internetist ostnud, aga kui ma autoga Virtsu sadamasse jõudsin, oli praam juba lahkunud. Keegi polnud mulle öelnud, et suvel tuleb sadamas olla pool tundi varem.',
  'Teenindaja: Bussireisijatega seda ei juhtu. Buss ja praam on omavahel kokku leppinud: kui buss hilineb, praam ootab.',
  'Mari: Hea teada! Aga kui ma ei jõua reedel üldse? Kas laupäeval on ka busse?',
  'Teenindaja: Laupäeval väljub esimene buss kell kaheksa hommikul ja siis iga kahe tunni järel.',
  'Mari: Ja pühapäeval tagasi?',
  'Teenindaja: Pühapäeval väljuvad bussid Kuressaarest kell kaksteist ja kell neli päeval. Kella neljase bussiga olete Tallinnas kell kaheksa kümme õhtul.',
  'Mari: Aitäh! Kus Kuressaare bussijaam asub?',
  'Teenindaja: Kesklinnas, lossist umbes kümme minutit jalgsi. Bussijaama ees on ka taksopeatus.',
  'Mari: Ja kas Kuressaare bussijaamas on pagasihoid? Pühapäeval tahaksin enne bussi veel linnas jalutada.',
  'Teenindaja: On küll. Pagasihoid on kassa kõrval ja see on avatud kella üheksast viieni. Üks kott maksab kaks eurot päevas.',
  'Mari: Suur aitäh, te aitasite mind väga!',
  'Teenindaja: Head reisi!',
];

const recall34 = purpose(B.planning('034_d_recall', 'Minu tee koju.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Millega ja mis kell ma Tartust sõitsin?', 'Mis kell ma Tallinna jõudsin?', 'Mis muutus raadio või uudise tõttu?'], 1),
  'Tunni 33 otsus on meenutamise sisend; täna annab õpilane sama oskusega nõu teisele inimesele.');
const missed34 = missed('034', 33, `Näide: sõitsid Kadri autoga, väljusite kell ${BACK.K.dep} Ropkast. Teel jäite Põltsamaale pooleks tunniks. Mäo juures oli maantee kella ${JAM.until}-ni suletud ja te jõudsite Tallinna kell ${arr33('K', 'uudis')}.`);
const goal34 = block('034_d_goal', 'text', 'white', '', {
  heading: 'Mari tahab Saaremaale',
  text: 'Mari tahab reedel pärast tööd sõita Kuressaarde sõbranna juurde. Ta salvestas oma kõne reisiinfosse. Kuula Mari sõnumit, siis kõnet (kaks korda) ja täida laused. Seejärel aita Maril valida buss.',
});
const mari34 = voiceChat('034_d_mari', L34, 'Mari saatis häälsõnumi.', 'Mari', 'M', 'mari-34.mp3', 17, MARI_34,
  'Kuhu ja millal Mari sõita tahab? Mida ta sinult palub?', '12:15');
const listen34 = purpose({ ...B.listening('034_d_call', 'Mari kõne reisiinfosse.',
  'Loe laused läbi. Kuula kõnet kaks korda. Kirjuta igasse lünka üks sõna või kellaaeg.', CALL_34, [
    'Buss, mis väljub kell 17.30, jõuab Kuressaarde kell [21.40|21:40|üheksa nelikümmend].',
    'Virtsus sõidab buss otse [praamile].',
    'Praamil lähevad reisijad üles reisijate [salongi].',
    'Internetis maksab pilet [18|kaheksateist] eurot.',
    'Ratta pileti saab osta ainult [bussijuhilt].',
    'Reede õhtul tuleb bussijaama tulla vähemalt [pool] tundi enne väljumist.',
    'Kui buss hilineb, siis praam [ootab].',
    'Laupäeval väljub esimene buss kell [8.00|8|kaheksa] hommikul.',
  ], 'g_read'), plays: 2, lockPlays: true }, 'Harno kuulamine 3 (dialoog 3–3,5 min, kaks kuulamist, 8 lünka): õpilane kogub faktid, millega Marit nõustab.');
const fit34 = purpose(teach(halfOf(B.planning('034_d_fit', 'Milline buss sobib Marile?',
  'Arutage paaris või õpetajaga, siis kirjuta. Üks rida, üks vastus.',
  [`Kell ${BUSES[1].dep} · pluss ja miinus`, `Kell ${BUSES[2].dep} · pluss ja miinus`, `Kell ${BUSES[3].dep} · pluss ja miinus`, 'Laupäeva esimene buss · pluss ja miinus', 'Mida pean Marilt küsima?'], 1)),
'Один на один: обсуждаете вы с учеником. В каждой строке — время, цена или велосипед; последняя строка готовит звонок Мари.'),
'Õpilane seob kõne faktid Mari olukorraga; viimane rida valmistab ette kõne Mariga.');
const fitHelp34 = help('034_d_help', [
  `Mari lõpetab töö kell 16.00. Kas ta jõuab kell ${BUSES[1].dep} bussile?`,
  'Mari tahab ratast kaasa võtta. Mida reisiinfo soovitas? Mis siis, kui ratas ei mahu?',
  `Mis kell jõuab Kuressaarde buss, mis väljub kell ${BUSES[3].dep}?`,
], 'half');
const first34 = purpose(block('034_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Millist bussi sa Marile praegu soovitaksid? (Hiljem võid muuta.)',
  options: [...[1, 2, 3].map((id) => ({ id: String(id), label: `${id} · Reedel kell ${BUSES[id].dep}` })), { id: 'L', label: 'L · Laupäeva esimene buss' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus kõne põhjal: hiljem muudavad seda Mari vastused ja ilmateade.');
const notice34 = block('034_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Kui ma sadamasse **jõudsin**, **oli** praam juba **lahkunud**.',
    '2) Ma **olin** pileti juba **ostnud**.',
    '3) Keegi **polnud** mulle **öelnud**, et tuleb varem tulla.',
    'Mis juhtus enne: Mari („ma”) jõudis sadamasse või praam lahkus? Millest sa seda näed?',
  ].join('\n'),
}, 'half');
const rule34 = block('034_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**oli / olin + -nud** (enneminevik): see juhtus **enne** teist asja minevikus. Praam **oli lahkunud** → praam lahkus enne, Mari jõudis pärast.',
    'Eitus: **polnud / ei olnud + -nud**: keegi polnud öelnud.',
    'Selles tunnis pead vormi ainult **ära tundma**, ise seda tegema ei pea.',
    'Vene keeles: *паром уже ушёл (до того, как я приехала) · я уже купила билет*',
  ],
}, 'half');
const before34 = purpose(B.choice('034_p_before', 'Mis juhtus enne?',
  'Loe lause. Vali, mis juhtus kõigepealt.', [
    ['„Kui Mari sadamasse jõudis, oli praam juba lahkunud.” Mis juhtus enne?', 'praam lahkus', 'Mari jõudis sadamasse', 'mõlemad juhtusid samal ajal'],
    ['„Kui ma bussijaama jõudsin, olid kõik piletid juba müüdud.” Mis juhtus enne?', 'piletid müüdi', 'ma jõudsin bussijaama', 'mõlemad juhtusid samal ajal'],
    ['„Kadri oli tordi juba tellinud, kui ma talle helistasin.” Mis juhtus enne?', 'Kadri tellis tordi', 'ma helistasin Kadrile', 'mõlemad juhtusid samal ajal'],
    ['„Me jõudsime jaama ja siis hakkas sadama.” Mis juhtus enne?', 'me jõudsime jaama', 'hakkas sadama', 'mõlemad juhtusid samal ajal'],
    ['„Isa oli vanaema juba Elvast toonud, kui pidu algas.” Mis juhtus enne?', 'isa tõi vanaema', 'pidu algas', 'mõlemad juhtusid samal ajal'],
    ['„Ma ei saanud helistada, sest aku oli tühjaks saanud.” Mis juhtus enne?', 'aku sai tühjaks', 'ma ei saanud helistada', 'mõlemad juhtusid samal ajal'],
    ['„Kui Mari ratta bussi juurde tõi, oli pagasiruum juba täis.” Mis juhtus enne?', 'pagasiruum sai täis', 'Mari tõi ratta', 'mõlemad juhtusid samal ajal'],
    ['„Me ootasime pool tundi, sest keegi polnud meile öelnud, et buss hilineb.” Mis juhtus enne?', 'keegi ei öelnud meile', 'me ootasime pool tundi', 'mõlemad juhtusid samal ajal'],
  ], 'full', 'g_notice'), 'Äratundmine: oli + -nud näitab varasemat sündmust; Mari lugu ja mooduli sündmused.');
const beforeHelp34 = help('034_p_help', ['Otsi „oli / olid / olin + -nud” — see sündmus oli enne.', 'Kui mõlemad tegusõnad on lihtminevikus („jõudsime … hakkas”), on järjekord nagu lauses.']);
const call34 = stage(purpose(teach(block('034_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Marile.',
  instruction: 'Õpetaja annab ühele teist Mari kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Mari. Seejärel vahetage rollid.',
  roleA: 'Helista Marile. Ütle lühidalt, mida reisiinfo ütles. Küsi: **kas ta saab töölt varem ära tulla**, **kui kaugel on tema töö bussijaamast**, **miks ta ratast vajab**, **mis kellani sõbranna saab bussijaama vastu tulla**, **palju ta võib sõidule kulutada**. Soovita üks buss ja üks varuplaan.',
  roleB: `Sa oled Mari. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Ülemus lubab sul reedel lahkuda kell ${MARI_B.leave}, kui teed esmaspäeval tunni kauem. Sinu töö on Ülemistel, bussijaama sõidad ${MARI_B.toStation} minutit. Ratast tahaksid kaasa võtta, sest tahad sõbrannaga laupäeval Sõrve poolsaarele sõita; kui ratast ei saa, laenab sõbranna sulle oma vana ratta. Sõbranna saab Kuressaare bussijaama vastu tulla kuni kella ${MARI_B.friendUntil}-ni, siis läheb ta magama, sest ta töötab laupäeva hommikul. Sõidule (sinna) võid kulutada kuni ${euro(MARI_B.budget)}.\n\n**Rollivahetus:** nüüd helistab sõbranna Kuressaarest ja küsib, mis bussiga sa tuled ja mis kell oled bussijaamas. Vasta oma otsuse järgi.`,
  foundPrompt: 'Mida sa Marilt teada said? (töölt ära, ratas, sõbranna, raha)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Mari vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Мари по карточке B. «Могу уйти в 14.00», подруга до 23.00 и бюджет 25 € — только если спросил.'),
'Infolünk: kas reedene buss on võimalik, selgub ainult Mari käest küsides.'), 5, 30, 'Kasuta', 'advise');
// no photo: the warning's text carries the news (the time of the last ferry is checked against the bus at Virtsu)
const twist34 = block('034_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus teade.',
  lockText: 'Ava alles pärast kõnet Mariga.',
  from: 'Ilmateenistus',
  text: `Ilmateenistuse tormihoiatus: „Reede õhtul on Lääne-Eesti rannikul tugev tuul. Virtsu–Kuivastu praamid sõidavad reedel **ainult kella ${STORM.lastFerry}-ni**. Hilisemad reisid jäävad ära. Laupäeval sõidavad praamid jälle sõiduplaani järgi.” Bussid on Virtsus: ${[1, 2, 3].map((id) => `kell ${BUSES[id].dep} väljuv buss kell ${BUSES[id].virtsu}`).join(', ')}. Mis see Mari reisile tähendab?`,
});
const choice34 = purpose(block('034_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu soovitus Marile.',
  instruction: 'Arvesta kõne, Mari vastuste ja tormihoiatusega. Mida sa Marile soovitad?',
  options: [
    { id: '1', label: `1 · Reedel kell ${BUSES[1].dep} (Mari lahkub töölt varem)` },
    { id: '2', label: `2 · Reedel kell ${BUSES[2].dep}` },
    { id: '3', label: `3 · Reedel kell ${BUSES[3].dep}` },
    { id: 'L', label: `L · Laupäeval kell ${BUSES.L.dep}` },
    { id: 'O', label: 'O · Mari lükkab reisi edasi' },
  ],
  askBackup: true,
  reasonPrompt: 'Üks-kaks lauset: miks just see? Kuidas tormihoiatus sinu valikut mõjutas? Kui su esimene valik ei sobi enam, vali uus.',
  minWords: 12, carry: 'mari', carryLabel: 'Minu soovitus Marile',
}), 'Iga põhjendatud soovitus on hea: varem töölt, laupäev või edasilükkamine; uudis teeb kaks reedest bussi võimatuks.');
const msg34 = purpose(B.planning('034_p_msg', 'Sõnum Marile.',
  'Kirjuta Marile 3–4 lauset: mis bussiga ja kust ta sõidab, kuhu ja mis kell jõuab, mida pileti ja rattaga arvestada.',
  ['Minu sõnum Marile'], 5), 'Õpilane annab soovituse kirjalikult edasi (kust / kus / kuhu, kellaajad).');
const analyse34 = stage(purpose(block('034_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb lugu on selgem?',
  instruction: 'Kaks inimest räägivad, mis neil reisil juhtus. Kumb lugu ütleb selgemalt, mis juhtus enne?',
  options: [
    { id: '1', label: '„Ma jõudsin jaama. Rong läks ära. Ma ootasin.”' },
    { id: '2', label: '„Kui ma jaama jõudsin, oli rong juba ära läinud. Järgmine rong tuli alles tunni pärast, nii et ma jõin kohvi ja helistasin emale.”' },
  ],
  askBackup: false, reasonPrompt: 'Millest sa näed, mis juhtus enne? Kirjuta üks lause oma reisist, kus midagi juhtus enne sinu tulekut.', minWords: 15, carry: '',
}), 'Õpilane tunneb ära, kuidas oli + -nud teeb järjekorra selgeks — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const igor34 = block('034_p_igor', 'text', 'white', '', {
  heading: 'Uus olukord: Igor läheb töövestlusele',
  text: `Mari vend Igor kirjutab: „Mul on laupäeval kell 12.00 Haapsalus töövestlus. Rongi Haapsallu ei ole. Bussid Tallinna bussijaamast: kell 8.00 (kohal 9.45) ja kell 10.00 (kohal 11.45). Haapsalu bussijaamast on firmasse 15 minutit jalgsi.”\n\n*${NOTE}*`,
}, 'half');
const igorTalk34 = purpose(teach({ ...B.speaking('034_p_igor_talk', 'Nõusta Igorit.',
  'Räägi 2 minutit, ilma paberita: millise bussiga Igor sõidab, mis kell ta firmas on ja mida ta teeb, kui buss hilineb.',
  ['Mis buss?', 'Mis kell kohal?', 'Varuplaan'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Игорь; на 60-й секунде: «Kella kaheksase bussi piletid on otsas.» — ученик меняет план (10.00 → 11.45 + 15 = 12.00 впритык: позвонить в фирму).'),
'Ülekanne tunnis: teine inimene, teine linn, sama oskus.');
const crit34 = criteria('034_p_criteria', [
  { name: 'Kuulamine', d0: 'Lüngad on tühjad.', d1: 'Täitsin 4–5 lünka õigesti.', d2: 'Täitsin 6–8 lünka õigesti.' },
  { name: 'Otsus', d0: 'Soovitust ei ole.', d1: 'Soovitus on, aga ilma kellaaja või põhjuseta.', d2: 'Soovitus (ka laupäev või edasilükkamine) on põhjendatud aja, raha ja Mari vajadustega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud tormihoiatusega.', d1: 'Märkasin, aga ei kontrollinud, kas praam veel sõidab.', d2: 'Kontrollisin, mis kell buss Virtsus on, ja muutsin soovitust või näitasin, miks see sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Marilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin töö, ratta, sõbranna ja raha kohta ning andsin selge soovituse ja varuplaani.' },
]);
const desk34 = answersAtHome('034_t_desk', 'Mari vastused ja võti', [
  'Kõne: 1 21.40 · 2 praamile · 3 salongi · 4 18 · 5 bussijuhilt · 6 pool · 7 ootab · 8 8.00.',
  `Mari võib reedel lahkuda kell ${MARI_B.leave} (esmaspäeval tund kauem). Töölt bussijaama ${MARI_B.toStation} minutit. Ratas on vajalik laupäevaseks rattasõiduks; kui ei saa, laenab sõbranna oma ratta. Sõbranna tuleb vastu kuni kella ${MARI_B.friendUntil}-ni. Raha sinna: kuni ${euro(MARI_B.budget)}.`,
  `Hind: pilet internetis ${euro(FARE.online)} + ratas ${euro(FARE.bike)} (ainult bussijuhilt) = ${euro(FARE.online + FARE.bike)}; bussijuhilt ostes ${euro(FARE.driver + FARE.bike)} — üle Mari raha.`,
  `Uudis (loe pärast kõnet): reedel sõidavad praamid ainult kella ${STORM.lastFerry}-ni. Virtsus on bussid: ${[1, 2, 3].map((id) => `${BUSES[id].dep} → ${BUSES[id].virtsu}`).join(', ')}. Pärast uudist sobivad: ${[1, 2, 3, 'L'].filter((id) => ok34(id, 'torm')).map((id) => (id === 'L' ? `laupäev ${BUSES.L.dep}` : BUSES[id].dep)).join(' ja ')}.`,
]);
const story34 = purpose(teach(B.writing('034_t_story', 'Reis, mis läks teisiti.',
  'Kirjuta Kadrile 5–7 lauset ühest oma reisist, kus midagi läks teisiti: kuhu sõitsid, mis juhtus, mida tegid. Kui tahad, kasuta üks kord „oli + -nud” (nt „buss oli juba ära läinud”).',
  [5, 7], ['sõitsin', 'jõudsin', 'kui', 'siis'], 2),
'Проверьте последовательность (kui, siis, lõpuks) и места kust / kuhu; oli + -nud — по желанию, за отсутствие не снижать.'),
'Ülekanne kodus: oma lugu; enneminevik on vabatahtlik (äratundmise tase).');
const voice34 = purpose({ ...B.speaking('034_t_voice', 'Häälsõnum Marile.',
  'Mari on reisile minemas. Salvesta talle 60–90-sekundiline sõnum: mis kell ja kust ta sõidab, mida kaasa võtta ja üks hoiatus („Ära unusta …”).',
  ['Mis kell ja kust?', 'Mida kaasa võtta?', 'Ära unusta …'], [60, 90], 'Sõida … · Ära unusta … · Kui …, siis …') },
'Mooduli 5 käskiv kõne (ära unusta) tuleb tagasi; iga soovitus on vastatav.');
const TEACHER_PAGE_34 = {
  goal: 'Harno L3: диалог Мари с инфослужбой (~3,5 мин, 2 прослушивания, 8 пропусков) → совет Мари, как ехать на Сааремаа: звонок Мари по карточке B, штормовое предупреждение, решение и полоса «Minu otsus»; узнавание enneminevik (oli + -nud).',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос Мари → диалог (2 раза) → первый выбор → станция 5: звонок → новость → «Minu soovitus» + полоса. Упражнение «Mis juhtus enne?» — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi kuhugi hiljaks jäänud? Mis siis juhtus?»',
  plan: [
    '0–7: Meenuta — обратная дорога из урока 33 по памяти, потом сверка.',
    '7–22: Avasta — цель → голос Мари → диалог: прочитать предложения, слушать 2 раза без паузы (как на экзамене), вписать → обсуждение → первый выбор.',
    '22–30: Märka — oli lahkunud, olin ostnud, polnud öelnud: что было раньше? Только узнавание.',
    '30–42: Harjuta — «Mis juhtus enne?» (8 вопросов), ключ ниже.',
    '42–72: Kasuta — звонок Мари по карточке B → штормовое предупреждение → «Minu soovitus Marile» с запасным → сообщение Мари → полоса.',
    '72–80: Analüüsi — какая история яснее → своя фраза.',
    '80–90: Kontrolli — Игорь, 2 минуты → самооценка. Дом: история о поездке, голосовое Мари.',
  ],
  sources: [
    'Диалог (L3): 1 21.40 · 2 praamile · 3 salongi · 4 18 · 5 bussijuhilt · 6 pool · 7 ootab · 8 8.00. Принимать цифры и слова (21.40 = üheksa nelikümmend).',
    '«Mis juhtus enne?»: 1 praam lahkus · 2 piletid müüdi · 3 Kadri tellis tordi · 4 me jõudsime jaama · 5 isa tõi vanaema · 6 aku sai tühjaks · 7 pagasiruum sai täis · 8 keegi ei öelnud meile.',
    `Ветки до новости: 15.00 — только если Мари уходит в ${MARI_B.leave} (карточка B): ${clock(minutes(MARI_B.leave) + MARI_B.toStation)} на вокзале, за ${FARE.before} мин до отправления — ${ok34(1, 'tavaline') ? 'успевает' : 'нет'}; прибытие ${BUSES[1].arr}. 17.30 — прибытие ${BUSES[2].arr} (подруга до ${MARI_B.friendUntil}: ${ok34(2, 'tavaline') ? 'да' : 'нет'}), риск: в пятницу вечером велосипед может не поместиться. 20.00 — прибытие ${BUSES[3].arr}, подруга уже спит: ${ok34(3, 'tavaline') ? 'подходит' : 'не подходит'}. L (суббота ${BUSES.L.dep} → ${BUSES.L.arr}) — подходит, но поездка на велосипеде в субботу короче.`,
    `Цена в одну сторону: интернет ${FARE.online} € + велосипед ${FARE.bike} € = ${FARE.online + FARE.bike} € (≤ ${MARI_B.budget} €); у водителя ${FARE.driver + FARE.bike} € — больше бюджета. Без велосипеда (подруга одолжит) — ${FARE.online} €.`,
    `После новости (паромы только до ${STORM.lastFerry}): автобус у Вирту — 15.00 → ${BUSES[1].virtsu} (успевает), 17.30 → ${BUSES[2].virtsu} (нет), 20.00 → ${BUSES[3].virtsu} (нет). Остаются: 15.00 (если спросил про работу) и суббота ${BUSES.L.dep}; O (перенести) — тоже 2, если обосновано. Кто выбрал 17.30 и не пересмотрел после новости — «Uus info» 0–1.`,
    'Игорь: 8.00 → 9.45 (+15 мин) — надёжно; 10.00 → 11.45 + 15 = 12.00 — впритык, без запаса. После «8.00 нет билетов» — 10.00 и позвонить в фирму заранее.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Мари (карточка в ключе), потом смена ролей: подруга из Курессааре. Один на один: вы — Мари. Группа: двое советуют Мари, третий — Мари, выбирает лучший совет.',
  errors: [
    '«Sõidan Kuressaares» — sõidan Kuressaarde (kuhu?).',
    '«Buss sõidab praamil» — buss sõidab praamile (kuhu?); reisijad on praamil (kus?).',
    '«Praam oli lahkus» — praam oli lahkunud (oli + -nud).',
    'L3: в пропуске одно слово или время; «poolt» вместо «pool» — ошибка.',
  ],
  notes: [
    'Голос Мари (текст): «' + MARI_34 + '»',
    'Диалог (текст): «' + CALL_34.join(' ') + '»',
    'Карточка B — в ключе у «Helista Marile». Новость — после звонка.',
    'Оценка 0/1/2 + «pole andmeid»: Kuulamine · Otsus · Uus info · Suhtlus.',
  ],
};

// ==== LESSON 35 „Helgi reis Viljandisse” — the module's defence: change a plan after announcements; final: plan =====
const L35 = 'b1v7-035';
const HELGI = { day: 'laupäeval, 25. aprillil', party: '14.00', budget: 35, walk: 10 }; // walk: bus station → Anu's home, slowly
const VILJ = {
  R: { name: 'Rong', from: 'Balti jaamast', dep: '9.20', arr: '11.40', price: 10, taxi: 6, train: true },
  B: { name: 'Buss', from: 'Tallinna bussijaamast', dep: '10.00', arr: '12.30', price: 14 },
  K: { name: 'Buss kell 12.00', from: 'Tallinna bussijaamast', dep: '12.00', arr: '14.30', price: 14 },
};
const TURI = { extra: 30 }; // announcement 1: trains only to Türi, a replacement bus to Viljandi's BUS station, +30 min
const ACCIDENT = { bus: 60 }; // the news: buses from Tallinn about an hour late (the train and the Türi bus not)
const ANU_B = { meet: '13.00', home: 300, back: '15.00' }; // card B: Anu at the fair until 12.45, then at the bus station
// teade = after the announcements (R ends at the bus station, so no taxi there; back on Sunday by train + taxi);
// anu = + Anu drives her mother home on Sunday; uudis = + the accident (times only)
const ROWS35 = branchTable(VILJ, { teade: {}, anu: { lift: true }, uudis: { lift: true, accident: true } }, (v, s) => {
  const back = s.lift ? 0 : v.price + (v.train ? v.taxi : 0);
  const cost = v.price + back;
  const arrive = minutes(v.arr) + (v.train ? TURI.extra : 0) + (s.accident && !v.train ? ACCIDENT.bus : 0);
  return { cost, left: HELGI.budget - cost, arrive, home: arrive + HELGI.walk };
});
const CALC35 = Object.keys(VILJ);
const r35 = (branch, scenario) => ROWS35.find((r) => r.branch === branch && r.scenario === scenario);
const ANNOUNCE_35 = [
  'Esimene teade. Elron teatab: laupäeval, kahekümne viiendal aprillil, sõidavad Viljandi rongid ainult Türini. Türil istuge ümber asendusbussi, see peatub jaamahoone ees. Asendusbuss saabub Viljandi bussijaama. Sõit kestab kolmkümmend minutit kauem.',
  'Teine teade. Tallinna bussijaam teatab: laupäeval on kassa avatud kella kaheksast kella kaheni. Pileti saab osta ka bussijuhilt, ainult sularahas.',
  'Kolmas teade. Viljandi linn teatab: laupäeval on kesklinnas kevadlaat. Tallinna tänav on autodele suletud kella üheksast kella neljani. Takso peatub bussijaama ees.',
];
const HELGI_35 = 'Tere, siin Helgi. Mul on jälle sinu abi vaja. Laupäeval on mu lapselapse sünnipäev Viljandis, kell kaks päeval. Ma ei tea, kas sõita rongi või bussiga. Mu põlv valutab, ma ei saa kaua kõndida. Ja internetist ma piletit osta ei oska. Kas sa aitaksid mind?';

const recall35 = purpose(B.planning('035_d_recall', 'Minu soovitus Marile.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis bussi ma Marile soovitasin (või miks lükkas ta reisi edasi)?', 'Mis kell ta Kuressaarde jõuab?', 'Mida tormihoiatus muutis?'], 1),
  'Tunni 34 soovitus on meenutamise sisend; täna teeb õpilane sama ise ja kaitseb seda.');
const missed35 = missed('035', 34, `Näide: soovitasid Marile laupäeva bussi kell ${BUSES.L.dep} (Kuressaares kell ${BUSES.L.arr}), sest reedel sõitsid praamid tormi tõttu ainult kella ${STORM.lastFerry}-ni. Ratta pilet maksab ${euro(FARE.bike)} ja seda saab osta ainult bussijuhilt.`);
const goal35 = block('035_d_goal', 'text', 'white', '', {
  heading: 'Helgi reis Viljandisse',
  text: `Naaber Helgi tahab ${HELGI.day} sõita Viljandisse tütre Anu juurde: lapselapse sünnipäev algab **kell ${HELGI.party}**. Helgil on reisiks **${euro(HELGI.budget)}**. Tee talle plaan, muuda seda teadaannete järgi ja kaitse oma plaani. Kuula kõigepealt Helgit, siis kolme teadaannet.`,
});
const helgi35 = voiceChat('035_d_helgi', L35, 'Naaber Helgi saatis häälsõnumi.', 'Helgi', 'H', 'helgi-35.mp3', 19, HELGI_35,
  'Kuhu ja millal Helgi sõidab? Mis on tema jaoks raske?', '9:40');
const options35 = block('035_d_options', 'text', 'white', '', {
  heading: 'Sõiduplaan',
  text: [
    `**R · Rong.** Väljub ${VILJ.R.from} kell ${VILJ.R.dep}, saabub Viljandi raudteejaama kell ${VILJ.R.arr}. Pilet ${euro(VILJ.R.price)} (rongis). Raudteejaamast on Anu koju 2 km, takso umbes ${euro(VILJ.R.taxi)}.`,
    `**B · Buss.** Väljub ${VILJ.B.from} kell ${VILJ.B.dep}, saabub Viljandi bussijaama kell ${VILJ.B.arr}. Pilet ${euro(VILJ.B.price)} (kassas). Bussijaam on kesklinnas.`,
    `**K · ${VILJ.K.name}.** Saabub Viljandi bussijaama kell ${VILJ.K.arr}. Pilet ${euro(VILJ.K.price)}.`,
    'Pühapäeval tagasi samamoodi, sama hinnaga.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const listen35 = purpose(B.examListen('035_d_listen', 'Kolm teadaannet.',
  'Kuula kaks korda. Vali õige vastus.', 'choice', ANNOUNCE_35, [
    ['Kuhu sõidavad laupäeval Viljandi rongid?', 'ainult Türini', 'otse Viljandisse', 'ainult Raplani'],
    ['Kus peatub asendusbuss Türil?', 'jaamahoone ees', 'jaamahoone taga', 'Türi bussijaamas'],
    ['Kuhu saabub asendusbuss?', 'Viljandi bussijaama', 'Viljandi raudteejaama', 'kesklinna laadale'],
    ['Mis kellani on Tallinna bussijaama kassa laupäeval avatud?', 'kella kaheni', 'kella kaheksani', 'kella neljani'],
    ['Kuidas saab bussijuhilt piletit osta?', 'ainult sularahas', 'ainult kaardiga', 'ainult internetis'],
    ['Miks on Tallinna tänav laupäeval suletud?', 'kesklinnas on kevadlaat', 'tänaval on remont', 'seal on jooksupäev'],
  ]), 'Mooduli kaitse, kuulamine (teadaanded): õpilane leiab, mis Helgi plaanis muutub.');
const draft35 = purpose(teach(B.planning('035_d_draft', 'Helgi reisi mustand.',
  'Arutage paaris või õpetajaga, siis kirjuta. Arvesta teadaannetega ja Helgi põlvega. Üks rida, üks vastus.',
  ['Millega, kust ja mis kell Helgi sõidab?', 'Kas ta peab kuskil ümber istuma? Kus?', 'Kuhu ja mis kell ta Viljandis jõuab?', 'Kuidas ta saab Anu juurde?'], 1),
'Один на один: ученик рассказывает план; спросите «Kus ta ümber istub?» и «Kas ta saab seal kõndida?».'),
'Esimene plaan teadaannete järgi; hiljem muudavad seda Anu vastused ja uudis.');
const draftHelp35 = help('035_d_help', [
  'Rong: kuhu see laupäeval sõidab? Kuhu jõuab asendusbuss?',
  'Helgi ei saa kaua kõndida. Kumb jaam on Anu kodule lähemal?',
  'Helgi ei oska internetist piletit osta. Kus ja mis kellani ta saab pileti osta?',
], 'half');
const first35 = purpose(block('035_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Millega peaks Helgi sõitma? (Hiljem võid muuta.)',
  options: CALC35.map((id) => ({ id, label: `${id} · ${VILJ[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus teadaannete järgi: kõne Anuga ja uudis muudavad seda.');
const notice35 = block('035_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Helgi sõidab **Tallinnast Viljandisse** ja istub **Türil** ümber.',
    '2) Anu on poes kooki **ostmas**, pärast läheb ta **koju** sünnipäeva ette valmistama.',
    '3) Kui Helgi jaama jõudis, **oli** buss juba **läinud**.',
    '4) **Ärge unustage** sularaha! Olge bussijaamas **hiljemalt** kell 9.45.',
    'Leia vormid, mis vastavad küsimustele „kust?”, „kus?” ja „kuhu?”. Mis juhtus lauses 3 enne? Mida soovitab lause 4?',
  ].join('\n'),
}, 'half');
const rule35 = block('035_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Kust? kus? kuhu?** Tallinna**st** · Türi**l** · Viljandi**sse** / bussijaama.',
    '**-mas / -ma / -mast:** on poes ost**mas** (kus?), läheb kooki ost**ma** (kuhu?), tuleb poest ost**mast** (kust?).',
    '**oli + -nud** = juhtus enne (ainult ära tunda). **Ärge unustage**, **hiljemalt** — moodulitest 4 ja 5.',
    'Vene keeles: *из Таллинна · в Тюри · в Вильянди · автобус уже ушёл · не забудьте · не позднее*',
  ],
}, 'half');
const calc35 = purpose(block('035_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju Helgi reis maksab?',
  instruction: `Rong + asendusbuss jõuab nüüd bussijaama: taksot pole vaja. Tagasi rongiga: pilet + takso. Alles jääb = ${HELGI.budget} € − kokku.`,
  columns: CALC35,
  rows: [
    { label: 'Viljandisse', values: CALC35.map((id) => VILJ[id].price), unit: '€' },
    { label: 'Tagasi (rong: koos taksoga)', values: CALC35.map((id) => VILJ[id].price + (VILJ[id].train ? VILJ[id].taxi : 0)), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Kokku', answers: CALC35.map((id) => byBranch(ROWS35, 'cost', { scenario: 'teade' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC35.map((id) => byBranch(ROWS35, 'left', { scenario: 'teade' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab Helgi reisi hinna teadaannete järgi; Anu pakkumine selgub alles kõnes.');
const calcHelp35 = help('035_p_help', [`R: ${VILJ.R.price} + (${VILJ.R.price} + ${VILJ.R.taxi}).`, `B ja K: ${VILJ.B.price} + ${VILJ.B.price}.`, `Alles jääb: ${HELGI.budget} − kokku.`]);
const call35 = stage(purpose(teach(block('035_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Anule.',
  instruction: 'Kõne 3–4 minutit. Õpetaja annab ühele teist Anu kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Anu. Seejärel vahetage rollid.',
  roleA: 'Helista Helgi tütrele Anule. Ütle, kes sa oled, millega Helgi tuleb ja kuhu ta jõuab. Küsi: **kas Anu saab emale vastu tulla, kuhu ja mis kell**, **kus Anu elab**, **kuidas Helgi pühapäeval koju saab**, **mida Helgi peab kaasa võtma**. Lõpus korda, milles kokku leppisite.',
  roleB: `Sa oled Anu, Helgi tütar. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Laupäeval oled kella 9-st kuni 12.45-ni kesklinnas laadal oma käsitööd müümas. Kell ${ANU_B.meet} saad tulla emale bussijaama vastu (laat on bussijaama kõrval). Raudteejaama sa minna ei saa: Tallinna tänav on autodele suletud. Sinu kodu on bussijaamast ${ANU_B.home} meetrit. Pühapäeval sõidad ise autoga Tallinna ja võtad ema tasuta kaasa, kell ${ANU_B.back}.\n\n**Rollivahetus:** nüüd helistab Helgi (paariline) ja küsib, mida tal on vaja kaasa võtta. Vastus: kingitust pole vaja, aga ta võiks tuua oma kuulsat kringlit.`,
  foundPrompt: 'Mida sa Anult teada said? (vastu tulemine, kus ta elab, pühapäev, mida kaasa võtta)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Anu vastuseid töölehelt „Kodus”.',
}), 'Мини-S2: ученик звонит дочери Хельги. «Встречу в 13.00 на автовокзале», «на ж/д вокзал не могу» и «в воскресенье отвезу маму сама» — только если спросил.'),
'Infolünk: kus Helgit oodatakse ja kuidas ta koju saab, selgub ainult küsides.'), 5, 30, 'Kasuta', 'plan');
const twist35 = block('035_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet Anuga.',
  from: 'Helgi',
  text: `Helgi helistab laupäeva hommikul: „Raadio ütles, et Tallinna–Viljandi maanteel Rapla lähedal oli öösel liiklusõnnetus. Tallinnast väljuvad bussid hilinevad täna **umbes tund aega**. Rongi ja Türi asendusbussi see ei puuduta.” Kas Helgi plaan muutub? Mis kell ta nüüd Viljandis on?`,
});
const choice35 = purpose(block('035_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Helgi plaan.',
  instruction: 'Arvesta teadaannete, Anu vastuste ja uudisega. Millega Helgi sõidab?',
  options: CALC35.map((id) => ({ id, label: `${id} · ${VILJ[id].name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 2–3 lauset: millega ja mis kell Helgi sõidab, kuhu ja mis kell ta jõuab ning miks see sobib tema põlvele.',
  minWords: 20, carry: 'helgi', carryLabel: 'Helgi reisiplaan',
}), 'Iga haru on tehtav: rong ümberistumisega või hilisem, aga otsene buss; K on hiljaks jäämine, mida tuleb põhjendada.');
const plan35 = purpose(B.planning('035_p_plan', 'Helgi uus plaan.',
  'Paranda oma mustandit. Üks rida, üks vastus. Kui sa Anult ei küsinud, kirjuta: „Seda ma ei tea.”',
  ['Millega ja mis kell Helgi Tallinnast väljub?', 'Kus ta istub ümber (või „ei pea”)?', 'Kuhu ja mis kell ta Viljandis jõuab?', 'Kes ja kus teda ootab?', 'Kuidas ta pühapäeval koju saab ja palju reis maksab?'], 1),
  'Õpilane muudab plaani teadaannete, Anu info ja uudise järgi.');
const defence35 = stage(purpose(teach({ ...B.speaking('035_p_defence', 'Kaitse oma plaani.',
  'Räägi 2–4 minutit, ilma paberita: Helgi plaan (kust, millega, kus ümber, kuhu ja mis kell), mis muutus teadaannete ja uudise tõttu, palju see maksab ja miks see sobib Helgile. Siis vasta õpetaja kahele küsimusele.',
  ['Mis on plaan?', 'Mis muutus ja miks?', 'Mis on varuplaan?'], [120, 240]), inLesson: true },
'Защита модуля 7. Два вопроса экзаменатора: «Mis juhtub, kui Helgi jääb Türil asendusbussist maha?» и «Miks sa ei valinud …?». Оценка по критериям ниже.'),
'Mooduli kaitse: õpilane muudab reisiplaani teadaande järgi ja põhjendab seda suuliselt.'), 6, 18, 'Analüüsi ja kontrolli');
const crit35 = criteria('035_p_criteria', [
  { name: 'Otsus', d0: 'Plaani ei ole.', d1: 'Plaan on, aga ilma aja, koha või hinnata.', d2: 'Plaan on põhjendatud aja, hinna ja Helgi vajadustega (põlv, pilet).' },
  { name: 'Uus info', d0: 'Ma ei arvestanud teadaannete ega uudisega.', d1: 'Arvestasin ühega.', d2: 'Arvestasin teadaandeid ja uudist: uus aeg ja koht on õiged või näitasin, miks plaan ei muutu.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Anult.', d1: 'Küsisin, aga ei leppinud kohas kokku.', d2: 'Küsisin vastutuleku, pühapäeva ja kaasavõetava kohta ning kordasin kokkulepet.' },
  { name: 'Keel', d0: 'Kaitse on raskesti arusaadav.', d1: 'Arusaadav, aga kohavormid või ajad on sageli valed.', d2: 'Arusaadav; kust / kus / kuhu, kellaajad ja -mas / -ma õigesti.' },
]);
const desk35 = answersAtHome('035_t_desk', 'Anu vastused ja võti', [
  `Anu on laadal kella 9-st kuni 12.45-ni. Kell ${ANU_B.meet} tuleb ta emale bussijaama vastu (raudteejaama ei saa: Tallinna tänav on suletud). Kodu on bussijaamast ${ANU_B.home} meetrit. Pühapäeval kell ${ANU_B.back} viib ta ema autoga Tallinna, tasuta. Kaasa: kringel.`,
  'Teadaanded: 1 ainult Türini · 2 jaamahoone ees · 3 Viljandi bussijaama · 4 kella kaheni · 5 ainult sularahas · 6 kesklinnas on kevadlaat.',
  `Kokku (teadaannete järgi): ${keyLine(ROWS35, 'cost', { scenario: 'teade' })}; alles ${HELGI.budget} €-st: ${keyLine(ROWS35, 'left', { scenario: 'teade' })}. Kui Anu viib Helgi pühapäeval koju: kokku ${keyLine(ROWS35, 'cost', { scenario: 'anu' })}.`,
  `Uudis (loe pärast kõnet): bussid Tallinnast hilinevad umbes tund aega. Viljandi bussijaamas: R ${clock(r35('R', 'uudis').arrive)} (rong + asendusbuss, ei muutu), B ${clock(r35('B', 'uudis').arrive)}, K ${clock(r35('K', 'uudis').arrive)}. Sünnipäev algab kell ${HELGI.party}.`,
]);
const message35 = purpose(teach(B.examWriting('035_t_message', 'Teade Helgile.',
  'Helgi ei kasuta nutitelefoni. Kirjuta talle paberile teade, umbes 50 sõna.', 'teade', {
    situation: 'Helgi paneb sinu teate külmkapi uksele ja võtab laupäeval kaasa.',
    points: ['millega, kust ja mis kell ta sõidab', 'kus ta istub ümber (või et ei pea)', 'kuhu ja mis kell ta jõuab ning kes teda ootab', 'mida mitte unustada'],
    words: [40, 60], opening: 'Tere, Helgi!', closing: '',
  }), 'Mooduli kirjutamine (W1): все 4 пункта; «Ärge unustage …» — возврат модуля 5. Ученик с K честно пишет, что Helgi опоздает, и что сказать Anu.'),
'Mooduli kontroll, kirjutamine: plaan antakse kirjalikult edasi inimesele, kes ei kasuta nutitelefoni.');
const voice35 = purpose({ ...B.speaking('035_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Mis sul sel kuul reisidel juhtus?” Räägi 60–90 sekundit: üks oma reis (mis muutus) ja üks nõuanne, mille andsid Marile või Helgile.',
  ['Minu reis', 'Mis muutus?', 'Minu nõuanne'], [60, 90], 'Ma sõitsin … · Teadaanne ütles, et … · Soovitasin …') },
'Mooduli kokkuvõte suuliselt; iga haru saab rääkida oma loo.');
const TEACHER_PAGE_35 = {
  goal: 'Защита модуля 7: план поездки соседки Хельги в Вильянди (поезд с пересадкой в Тюри или автобус), три объявления, расчёт, звонок дочери Ану по карточке B, новость об аварии, новый план, устная защита 2–4 мин и записка Хельги (~50 слов, W1).',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Хельги + объявления → черновик → станция 5: звонок → новость → «Helgi plaan» + «Helgi uus plaan» → защита. Märka и расчёт — дома.',
  hook: 'Без подсказки: «Kas sa oled kellelegi teisele reisi planeerinud? Mis oli raske?»',
  plan: [
    '0–7: Meenuta — совет Мари по памяти, потом сверка.',
    '7–22: Avasta — цель → голос Хельги → расписание → 3 объявления (2 раза) → черновик плана → первый выбор.',
    '22–30: Märka — повтор модуля: kust / kus / kuhu, -mas / -ma, oli + -nud (узнать), ärge unustage, hiljemalt.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Ану по карточке B → новость → «Helgi plaan» с запасным → «Helgi uus plaan» → полоса.',
    '72–90: Analüüsi ja kontrolli — защита 2–4 мин + два вопроса → самооценка. Дом: записка Хельги (W1), голосовое Кадри.',
  ],
  sources: [
    'Объявления: 1 ainult Türini · 2 jaamahoone ees · 3 Viljandi bussijaama · 4 kella kaheni · 5 ainult sularahas · 6 kesklinnas on kevadlaat.',
    `Расчёт (после объявлений: поезд приходит на автовокзал, такси туда не нужно; назад поездом + такси до ж/д ${euro(VILJ.R.taxi)}): ${keyLine(ROWS35, 'cost', { scenario: 'teade' })}; остаток из ${HELGI.budget} €: ${keyLine(ROWS35, 'left', { scenario: 'teade' })}. С Ану в воскресенье (только туда): ${keyLine(ROWS35, 'cost', { scenario: 'anu' })}; остаток ${keyLine(ROWS35, 'left', { scenario: 'anu' })}.`,
    `Время на автовокзале Вильянди: до новости R ${clock(r35('R', 'anu').arrive)} (${VILJ.R.arr} + ${TURI.extra} мин, пересадка в Тюри у здания вокзала), B ${clock(r35('B', 'anu').arrive)}, K ${clock(r35('K', 'anu').arrive)} — опоздание к ${HELGI.party}. После новости (автобусы из Таллинна +${ACCIDENT.bus} мин): R ${clock(r35('R', 'uudis').arrive)} — не меняется, ждёт Ану до ${ANU_B.meet} или идёт ${ANU_B.home} м медленно (~${HELGI.walk} мин); B ${clock(r35('B', 'uudis').arrive)} — Ану ждёт полчаса, у Ану дома ${clock(r35('B', 'uudis').home)} — до ${HELGI.party} успевает; K ${clock(r35('K', 'uudis').arrive)} — опаздывает на ${late(clock(r35('K', 'uudis').arrive), HELGI.party)} мин.`,
    'Сильный ответ: R после новости (надёжно, пересадка без лестницы, Ану встречает в 13.00) или B с объяснением «hilineb tund, aga jõuab enne kahte; Anu ootab». K — 2 в «Otsus» только с честным «Helgi jääb hiljaks, ütlen Anule». Касса до 14.00 и «у водителя только наличные» — Хельги должна взять наличные (ärge unustage sularaha).',
    'Защита: оценивать по критериям; «Suhtlus» — по звонку Ану. Записка Хельги: 4 пункта (чем/откуда/во сколько, пересадка, куда/во сколько/кто ждёт, что не забыть).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Ану (карточка в ключе), потом смена ролей: Хельги спрашивает, что взять. Защита — по одному перед учителем/группой. Группа: остальные задают по одному вопросу.',
  errors: [
    '«Helgi istub ümber Türile» — istub Türil ümber (kus?).',
    '«Anu on laadal müüma» — on laadal müümas (kus?).',
    '«Ärge unustage sularaha» — правильно; «Ära unustage» — смешение ära / ärge.',
    'Защита без причины — спросите «Miks just see?»',
  ],
  notes: [
    'Голос Хельги (текст): «' + HELGI_35 + '»',
    'Объявления (текст): «' + ANNOUNCE_35.join(' ') + '»',
    'Карточка B — в ключе у «Helista Anule». Новость — после звонка.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Результат аудирования — отдельно.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-07',
  course: 'b1v7',
  title: 'Teel',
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
  [L31]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Kuidas Tartusse saab?',
    canDo: 'Ma võrdlen sõiduvõimalusi aja, jaama ja hinna järgi, ütlen, kust väljun, kus istun ümber ja kuhu jõuan, ning muudan plaani, kui tuleb teadaanne.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kadri kutse, neli sõiduvõimalust ja kaart.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Kadrile ja otsusta uue info põhjal.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Juhend külalisele ja häälsõnum Kadri emale.' },
    },
    teacherPage: TEACHER_PAGE_31,
    discover: [
      stage(recall31, 1, 7, 'Meenuta'), missed31,
      stage(goal31, 2, 15, 'Avasta'), options31, map31, kadri31, fit31, fitHelp31, first31,
      stage(notice31, 3, 8, 'Märka'), rule31, mine31,
    ],
    practice: [stage(calc31, 4, 12, 'Harjuta'), calcHelp31, call31, twist31, choice31, carryF('031', 'Tunni 32', 'Kirjuta ka, mida Kadri sinult palus ja kes sulle vastu tuleb.', ['Millega ja kust ma väljun, mis kell', 'Kuhu ja mis kell ma Tartus jõuan', 'Kes mind ootab / mida Kadri palus', 'Palju reis maksab']), analyse31, liina31, liinaTalk31, crit31],
    transfer: [desk31, guest31, voice31, vocab('031_t_vocab', 'reis, sõiduplaan, väljuma, saabuma, jõudma, ümber istuma, asendusbuss, perroon, raudteejaam, bussijaam, ühissõit, pilet, teetööd, vastu tulema', ['kokku leppima', 'hiljemalt', 'tagastama']), harjuta('031_t_harjuta', 'kust / kus / kuhu sõiduga (väljub Tallinnast, istub Tapal ümber, jõuab Tartusse)')],
  },
  [L32]: {
    noGames: true,
    title: 'Kus sa oled?',
    canDo: 'Ma leian teadaandest, mis muutub minu jaoks, ütlen, kus ma olen ja mida teen (-mas), kuhu lähen (-ma), ning kirjutan ühe selge sõnumi koha ja kellaajaga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Neli teadaannet ja Kadri sõnumid.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Vormid, kõne Kadriga ja viimane sõnum.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Helgile ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_32,
    discover: [
      stage(recall32, 1, 7, 'Meenuta'), missed32,
      stage(goal32, 2, 15, 'Avasta'), listen32, kadri32, mine32, mineHelp32, first32,
      stage(notice32, 3, 8, 'Märka'), rule32,
    ],
    practice: [stage(forms32, 4, 12, 'Harjuta'), formsHelp32, call32, twist32, sms32, choice32, carryF('032', 'Tunni 33', 'Kirjuta ka, mida Kadri ütles pühapäeva tagasisõidu kohta, kui küsisid.', ['Kus ja mis kell ma Tartus olin', 'Mida ma Kadrile viimases sõnumis kirjutasin', 'Kas tõin tordi (kes tõi / „ei tea”)', 'Kuidas plaanin pühapäeval tagasi sõita']), analyse32, oleg32, olegTalk32, crit32],
    transfer: [desk32, helgi32, voice32, vocab('032_t_vocab', 'teadaanne, hilinema, platvorm, parkla, jooksupäev, suletud, jalakäija, pagariäri, tort, aku, laadija, ootamas, ostma, käimast', ['väljuma', 'ümber istuma', 'asendusbuss']), harjuta('032_t_harjuta', '-mas / -ma / -mast (olen ootamas, lähen ostma, tulen käimast)')],
  },
  [L33]: {
    noGames: true,
    title: 'Tagasi Tallinnasse',
    canDo: 'Ma kuulan raadiost liiklusinfot, arvutan, mis kell kohale jõuan, küsin sõbralt tingimusi ja muudan tagasisõidu plaani, kui teel juhtub midagi.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Neli võimalust ja Kadri pakkumine.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Raadio, kõne Kadriga ja uudis.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Kadrile ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_33,
    discover: [
      stage(recall33, 1, 7, 'Meenuta'), missed33,
      stage(goal33, 2, 15, 'Avasta'), options33, kadri33, fit33, fitHelp33, first33,
      stage(notice33, 3, 8, 'Märka'), rule33, mine33,
    ],
    practice: [stage(radio33, 4, 12, 'Harjuta'), arrive33, arriveHelp33, call33, twist33, choice33, carryF('033', 'Tunni 34', 'Kirjuta kellaaeg täpselt.', ['Millega ja mis kell sõitsin', 'Mis kell jõudsin Tallinna', 'Mis muutus raadio või uudise tõttu', 'Kellele ma teatasin (Kadri, ülemus)']), analyse33, ivan33, ivanTalk33, crit33],
    transfer: [desk33, reply33, voice33, vocab('033_t_vocab', 'tagasisõit, maantee, teetööd, foor, liiklusõnnetus, suletud, ümbersõit, lörts, libe, kütus, peatus, kella üheksaks, juurde, juures', ['teadaanne', 'hilinema', 'ootamas']), harjuta('033_t_harjuta', 'kella …-ks / kell …, juurde / juures / juurest')],
  },
  [L34]: {
    noGames: true,
    title: 'Mari sõidab Saaremaale',
    canDo: 'Ma kuulan pikemat telefonikõnet ja leian faktid (kellaajad, hinnad, kohad), tunnen ära, mis juhtus enne (oli + -nud), ja annan sõbrale põhjendatud reisinõu.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Mari palve ja tema kõne reisiinfosse.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Mis juhtus enne, kõne Mariga ja ilmateade.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Lugu reisist ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_34,
    discover: [
      stage(recall34, 1, 7, 'Meenuta'), missed34,
      stage(goal34, 2, 15, 'Avasta'), mari34, listen34, fit34, fitHelp34, first34,
      stage(notice34, 3, 8, 'Märka'), rule34,
    ],
    practice: [stage(before34, 4, 12, 'Harjuta'), beforeHelp34, call34, twist34, choice34, msg34, carryF('034', 'Tunni 35', 'Kirjuta ka, mis saab Mari rattast.', ['Mida soovitasin Marile (buss ja kell või miks edasi lükata)', 'Kuhu ja mis kell ta jõuab (või millal ta uuesti otsustab)', 'Mis saab rattast', 'Mida tormihoiatus muutis']), analyse34, igor34, igorTalk34, crit34],
    transfer: [desk34, story34, voice34, vocab('034_t_vocab', 'praam, sadam, reisiinfo, otsebuss, pagasiruum, jalgratas, broneerima, salong, tormihoiatus, tugev tuul, oli lahkunud, polnud öelnud', ['kella üheksaks', 'teetööd', 'ümbersõit']), harjuta('034_t_harjuta', 'reisisõnad ja „mis juhtus enne?” (oli + -nud)')],
  },
  [L35]: {
    noGames: true,
    title: 'Helgi reis Viljandisse',
    canDo: 'Ma teen teisele inimesele reisiplaani, muudan seda teadaannete ja uudise järgi, kaitsen seda suuliselt ja kirjutan selge teate nelja punktiga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Helgi palve, sõiduplaan ja kolm teadaannet.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Anule, muuda plaani ja kaitse seda.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade Helgile ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_35,
    discover: [
      stage(recall35, 1, 7, 'Meenuta'), missed35,
      stage(goal35, 2, 15, 'Avasta'), helgi35, options35, listen35, draft35, draftHelp35, first35,
      stage(notice35, 3, 8, 'Märka'), rule35,
    ],
    practice: [stage(calc35, 4, 12, 'Harjuta'), calcHelp35, call35, twist35, choice35, plan35, carryF('035', 'Mooduli 8', 'Kirjuta ka, milles Anuga kokku leppisid.', ['Helgi plaan: millega, kust ja mis kell', 'Kuhu ja mis kell ta jõuab, kes ootab', 'Palju reis maksab', 'Milles ma Anuga kokku leppisin']), defence35, crit35],
    transfer: [desk35, message35, voice35, vocab('035_t_vocab', 'laat, käsitöö, sularaha, kassa, jaamahoone, põlv, takso, pensionär, kringel, kaitsma, põhjendama, varuplaan', ['praam', 'tormihoiatus', 'oli lahkunud']), harjuta('035_t_harjuta', 'mooduli 7 sõnad ja vormid (kust / kus / kuhu, -mas / -ma / -mast)')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '031_p_calc': [
    `Kokku = sõit Tartusse + tagasi bussiga (${euro(TRIP.back)}).`,
    `Kokku: ${keyLine(ROWS31, 'cost', { scenario: 'enne' })}. Alles ${TRIP.budget} €-st: ${keyLine(ROWS31, 'left', { scenario: 'enne' })}.`,
  ],
  '035_p_calc': [
    'Kokku = pilet Viljandisse + tagasi (rongiga koos taksoga raudteejaama).',
    `Kokku: ${keyLine(ROWS35, 'cost', { scenario: 'teade' })}. Alles ${HELGI.budget} €-st: ${keyLine(ROWS35, 'left', { scenario: 'teade' })}.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
