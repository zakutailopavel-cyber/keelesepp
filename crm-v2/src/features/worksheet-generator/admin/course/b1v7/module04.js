// „B1 V7 pilot” module 4 „Vaba aeg ja kokkulepped” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B1_COURSE_MAP.md: V7 theme B1-02 „kokkulepped”, Harno emphasis S2 phone + W1 note).
// A short story of one month of free time: the learner is the hero and plans with other people — a friend (Kadri),
// a hobby course, the neighbours of the house, a note when a promise cannot be kept, and the defence of the month.
// 16 Laupäeva õhtu → 17 Uus huviring → 18 Ma ei saa tulla → 19 Hoovitalgud → 20 Minu kuu plaan (defence).
// Grammar axis of the module: time agreements (kell 18.40, kella 18.30-st 20-ni, hiljemalt, enne / pärast + osastav,
// teisipäeviti), joint proposals (lähme, teeme, võiksime, Mis sa arvad, kui …?), pean / võin / saan + -ma / -da and the
// particle verbs of agreements (kokku leppima, ära jätma, edasi lükkama, tagasi helistama).
// Characters: Kadri — friend (voice liivika), Helgi — neighbour (kylli), the dance teacher Eva (vesta, card B only),
// the house chairman Margus (albert), colleague Oleg (card B only). New people in transfers: Ivan, Igor, Liina.
//
// Decision chain (PLAYBOOK step 1):
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 016 | 015_p_carry (soovitus Helgile) | 016_p_calc, 016_p_choice (A/B/C/D/E) | Kadri kaart B (016_p_call); uudis 016_p_twist (rong 18.40) | 016_p_carry: plaan, € alles, Kadri soov | 017_d_recall |
// | 017 | 016: plaan; Kadri soovi kordab 017_d_kadri kõigile | 017_p_calc, 017_p_choice (D/L/K/R/O) | Eva kaart B (017_p_call): paar −20 %, laupäev, hiljemalt reedel; uudis 017_p_twist (Kadri teisipäeviti tööl) | 017_p_carry: ring, päev, hind | 018_d_recall, 018_d_evening |
// | 018 | 017: ringi päev (D teisip., K neljap., R kolmap.; L ja O → Liisi sünnipäev neljap.) | 018_p_choice (R/A/M), 018_p_note | Mari kaart B (018_p_call): juhend hiljemalt pühapäeval, vastuteene veebruaris; uudis 018_p_twist (kaubik 20.30) | 018_p_carry: kuhu läksin, kes asendas, lubadus | 019_d_recall |
// | 019 | 018: lubadus Marile (asendan veebruaris) | 019_p_calc, 019_p_deal, 019_p_choice (1–4) | Helgi kaart B (019_p_talk): alates 12-st, oma grill; uudis 019_p_twist (vihm 10–12) | 019_p_carry: kokkulepe, minu ülesanne ja kell | 020_d_recall, 020_d_month |
// | 020 | kõik: ring, lubadus, talgud | 020_d_month, 020_p_calc, 020_p_choice (J/T/P/R/V), 020_p_plan | ringi kaart B (020_p_call): saal kinni 9.–22.02 / R: kohtumine neljapäeval; uudis 020_p_twist (30 €) | 020_p_carry: veebruari plaan | 021_d_recall |
// Expressions that return (course map §3): „hiljemalt”, „edasi lükkama” → 023 (explaining a delay); „kokku leppima”,
// „tagasi helistama” → 028 (a return); „lähme / võiksime” → 036 (neighbours); „Lepime kokku, et …” → 039 (S1b).
// All places, prices and times are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, calcRows, byBranch, euro, minutes, clock, before } from '../v7Keys.js';
import { finishV7 } from './finish.js';

const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, mins, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes: mins, ...(final ? { final } : {}) } } };
}
const photo = (lesson, id, file, alt, caption, aspect = '4:3', width = 'half') => block(id, 'image', 'white', '', { img: { src: `/textbook-art/b1v7/${lesson}/${file}` }, alt, caption, aspect, bubble: '' }, width);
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
const carry = (lesson, next, hint = '') => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`,
  ['Minu otsus', 'Arv või aeg', 'Kokkulepe', 'Mis jäi lahtiseks?'], 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const carryF = (lesson, next, hint, fields) => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint} ${next} alguses meenutad seda peast ja võrdled selle reaga.`, fields, 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const voiceChat = (id, lesson, title, name, initials, file, seconds, transcript, listenFor, time = '') => block(id, 'chat', 'white', 'g_read', {
  title, app: 'Sõnumid', me: 'me', listenFor,
  people: [{ id: 'x', name, initials }],
  messages: [{ from: 'x', text: '', time, audio: voice(lesson, file, seconds), transcript }],
}, 'half');
const NOTE = 'Õppematerjal: kohad, hinnad ja ajad on välja mõeldud.';
const halfOf = (b) => ({ ...b, width: 'half', span: 6 });

// ---- the module's money: one source for all five lessons ------------------------------------------------------------
const FREE_LEFT = 30; // € still left for free time this month when lesson 16 starts (Kadri's „väike rõõm” of lesson 4)
const FREE_MONTH = 40; // € for free time every month from January

// ==== LESSON 16 „Laupäeva õhtu” — agree a Saturday evening with Kadri; final: negotiate ==============================
const L16 = 'b1v7-016';
// the four plans + postponing; myTicket = what I pay for my ticket, food = food for two (split, or I pay all at home)
const EVENTS = {
  A: { name: 'Kontsert „Talvine džäss”', place: 'Sadama kontserdimaja', start: '19.30', end: '21.30', myTicket: 0, food: 0, walk: 15 },
  B: { name: 'Komöödia „Naabrid”', place: 'Väike teater', start: '19.00', end: '21.15', myTicket: 22, food: 0, walk: 10 },
  C: { name: 'Pitsa ja kino', place: 'kino Täht', start: '20.30', end: '22.15', myTicket: 9, food: 16, walk: 10 },
  D: { name: 'Õhtu minu juures', place: 'minu kodu', start: '', end: '', myTicket: 0, food: 12, hostPays: true, tram: 20 },
  E: { name: 'Lükkame järgmisele nädalavahetusele', place: '', start: '', end: '', myTicket: 0, food: 0, postpone: true },
};
const TRAIN = { planned: '17.40', late: '18.40' };
const PICKUP = '19.15'; // Helgi's tickets: „hiljemalt veerand kaheksa”
const KADRI_B = { eat: 40, soup: 7, studentTicket: 16, homeBy: '23.00', wayHome: 30 };
// my share: my ticket + half of the food (all of it at my place) + my soup when we eat at the café before A or B
const ROWS16 = branchTable(EVENTS, { ilma: { soup: 0 }, supp: { soup: KADRI_B.soup } }, (e, s) => {
  const cafe = !e.postpone && e.food === 0 ? s.soup : 0;
  const share = e.myTicket + (e.hostPays ? e.food : e.food / 2) + cafe;
  return { ticket: e.myTicket, food: e.food, share, left: FREE_LEFT - share };
});
const CALC16 = ['A', 'B', 'C', 'D'];
const pick = (rows, ids) => rows.filter((r) => ids.includes(r.branch));
const at = (t, plus) => clock(minutes(t) + plus);

const HELGI_16 = 'Tere, siin Helgi. Suur aitäh sulle nõu eest! Ma rääkisin firmaga ja küsisin kõik kirjalikult üle, nii nagu sa soovitasid. Tänutäheks on mul sulle kaks piletit laupäeva kontserdile „Talvine džäss”. Ise ma minna ei saa, sest sõidan tütre juurde. Piletid on sinu nimel kontserdimaja kassas. Need tuleb kätte saada laupäeval hiljemalt veerand kaheksa õhtul.';
const KADRI_16 = 'Tšau! Olen nädal aega vanemate juures Tartus. Laupäeval tulen rongiga tagasi, rong jõuab Balti jaama kell viis nelikümmend õhtul. Kas teeme õhtul midagi koos? Tahaksin kuhugi välja minna, aga see ei tohiks palju maksta. Mõtle paar varianti välja ja helista mulle!';

const recall16 = purpose(B.planning('016_d_recall', 'Minu soovitus Helgile.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida soovitasin Helgile?', 'Palju see aastas maksab?', 'Mida pidi Helgi firmalt küsima?', 'Üks minu lause Helgile (-ks-)'], 1),
  'Tunni 15 otsus ja -ks- vorm on tänase tunni sisend: Helgi tänab ja kingib piletid.');
const missed16 = missed('016', 15, 'Näide: soovitasid Helgile paketti C (kodu + mobiil), 358,80 € aastas. Ta pidi firmalt kirjalikult küsima, kas kolimine on tasuta. Lause: „Teile sobiks pakett C.”');
const goal16 = block('016_d_goal', 'text', 'white', '', {
  heading: 'Laupäeva õhtu Kadriga',
  text: `Täna on kolmapäev. Kadri tuleb laupäeval rongiga Tartust tagasi. Vali õhtuks plaan, mis sobib teile mõlemale ja sinu rahakotile. Sul on sel kuul vaba aja jaoks alles **${euro(FREE_LEFT)}**. Vaata kõigepealt plaane ja kaarti, siis kuula kahte häälsõnumit.`,
});
const options16 = block('016_d_options', 'text', 'white', '', {
  heading: 'Neli plaani',
  text: [
    `**A · ${EVENTS.A.name}**, ${EVENTS.A.place}. Laupäeval kell ${EVENTS.A.start}–${EVENTS.A.end}. Pilet 18 €.`,
    `**B · ${EVENTS.B.name}**, ${EVENTS.B.place}. Laupäeval kell ${EVENTS.B.start}–${EVENTS.B.end}. Pilet ${euro(EVENTS.B.myTicket)}.`,
    `**C · ${EVENTS.C.name}.** Pitsa kahele ${euro(EVENTS.C.food)}. Film „Suvi Saaremaal” kinos Täht, laupäeval kell ${EVENTS.C.start}–${EVENTS.C.end}, pilet ${euro(EVENTS.C.myTicket)}.`,
    `**D · ${EVENTS.D.name}.** Teeme ise süüa, toiduained ${euro(EVENTS.D.food)} (ostan mina).`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
// brief: a schematic map drawn by the engine — the walking minutes decide what can be reached after the train news
const map16 = block('016_d_map', 'routemap', 'white', 'g_read', {
  title: 'Balti jaamast.',
  caption: 'Minutid jalgsi; koju trammiga.',
  places: [
    { id: 'J', label: 'Balti jaam', x: 14, y: 30, kind: 'home' },
    { id: 'A', label: 'Kontsert (A)', x: 70, y: 16, kind: 'target' },
    { id: 'B', label: 'Teater (B)', x: 62, y: 46, kind: 'target' },
    { id: 'C', label: 'Kino (C)', x: 46, y: 70, kind: 'target' },
    { id: 'D', label: 'Kodu (D)', x: 14, y: 84, kind: 'poi' },
  ],
  routes: [
    { from: 'J', to: 'A', minutes: EVENTS.A.walk, mode: 'walk' },
    { from: 'J', to: 'B', minutes: EVENTS.B.walk, mode: 'walk' },
    { from: 'J', to: 'C', minutes: EVENTS.C.walk, mode: 'walk' },
    { from: 'J', to: 'D', minutes: EVENTS.D.tram, mode: 'tram' },
  ],
}, 'half');
const helgi16 = voiceChat('016_d_helgi', L16, 'Naaber Helgi saatis häälsõnumi.', 'Helgi', 'H', 'helgi-16.mp3', 26, HELGI_16,
  'Miks Helgi tänab? Mida ta sulle annab? Kus ja mis kellani tuleb piletid kätte saada?', '10:12');
const kadri16 = voiceChat('016_d_kadri', L16, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-16.mp3', 19, KADRI_16,
  'Kust ja millal Kadri tuleb? Mis kell on ta Balti jaamas? Mida ta õhtult tahab?', '11:40');
const fit16 = purpose(teach(halfOf(B.planning('016_d_fit', 'Mis sobib meile mõlemale?',
  'Arutage paaris või õpetajaga. Kirjuta iga plaani kohta üks pluss ja üks miinus. Siis märgi kaks parimat.',
  ['A · pluss ja miinus', 'B · pluss ja miinus', 'C · pluss ja miinus', 'D · pluss ja miinus', 'Minu kaks parimat plaani on … ja …', 'Mida pean Kadrilt veel küsima?'], 1)),
'Один на один: обсуждаете вы с учеником. В каждой строке должно быть время или цена; последняя строка готовит звонок Кадри.'),
'Õpilane seob hinna, aja ja Kadri soovi; viimane rida valmistab ette kõne.');
const fitHelp16 = help('016_d_help', [
  'Mis kell on Kadri Balti jaamas? Mitu minutit läheb sealt igasse kohta?',
  'Kontserdi piletid (A): mis kellani tuleb need kassast kätte saada?',
  'Kadri ütles, et õhtu ei tohiks palju maksta. Mis on kõige odavam?',
], 'half');
const first16 = purpose(block('016_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa Kadrile kõigepealt pakuksid? (Hiljem võid muuta.)',
  options: CALC16.map((id) => ({ id, label: `${id} · ${EVENTS[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne Kadri vajadusi: hiljem näeb õpilane, et plaan sõltub teisest inimesest.');
const notice16 = block('016_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Lähme** kontserdile!',
    '2) Kas me **võiksime** minna teatrisse?',
    '3) Mis sa arvad, kui me **sööksime** enne kino pitsat?',
    '4) Ma pakun, et **kohtume** kell 18.00 kassa juures.',
    'Milline lause on kõige otsesem? Millised on pehmemad? Millise vormi tundsid ära tunnist 15?',
  ].join('\n'),
}, 'half');
const rule16 = block('016_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Koos tegemine: **lähme, teeme, sööme** (meie-vorm ilma „me”).',
    'Pehme ettepanek: **-ks-** + **-ime**: võiksime, sööksime, läheksime. Küsimus: **Mis sa arvad, kui …?**',
    'Aeg: **kell** 18.00 · **hiljemalt** kell 20.00 · **enne / pärast** + osastav: enne kontserti, pärast etendust.',
    'Vene keeles: *пойдём · не могли бы мы · что ты думаешь, если · не позже 20.00*',
  ],
}, 'half');
const mine16 = purpose(B.planning('016_d_mine', 'Minu ettepanekud.', 'Kirjuta Kadrile kolm ettepanekut. Igas lauses olgu aeg või koht.', ['Lähme …', 'Kas me võiksime …?', 'Mis sa arvad, kui …?'], 1),
  'Need laused kasutab õpilane kõnes Kadriga.');
const calc16 = purpose(block('016_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju maksan mina?',
  instruction: `Minu osa = minu pilet + pool söögist. Kui Kadri on minu juures (D), ostan toidu mina. Alles jääb = ${FREE_LEFT} € − minu osa.`,
  columns: CALC16,
  rows: [
    { label: 'Minu pilet (A: Helgi kingitus)', values: CALC16.map((id) => EVENTS[id].myTicket), unit: '€' },
    { label: 'Söök kahele', values: CALC16.map((id) => EVENTS[id].food), unit: '€' },
  ],
  ask: [
    { key: 'share', label: 'Minu osa', answers: CALC16.map((id) => byBranch(ROWS16, 'share', { scenario: 'ilma' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC16.map((id) => byBranch(ROWS16, 'left', { scenario: 'ilma' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab oma osa ja jäägi; valik sõltub veel Kadri vajadustest ja uudisest.');
const calcHelp16 = help('016_p_help', ['Minu osa: pilet + söök : 2. C: 9 + 16 : 2.', 'D: söögi ostan mina, seega 12.', `Alles jääb: ${FREE_LEFT} − minu osa.`]);
const call16 = stage(purpose(teach(block('016_p_call', 'infogap', 'white', 'g_use', {
  title: 'Lepi Kadriga kokku.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Seejärel vahetage rollid: teine kutsub kolleeg Olegi pühapäeval välja.',
  roleA: 'Helista Kadrile. Paku kaks plaani (Lähme … / Kas me võiksime …?). Küsi: **kas ta tahab enne süüa**, **mis talle meeldib ja mis mitte**, **mis kell ta peab kodus olema**, **mida ta tahaks järgmisel kuul koos teha**. Leppige kokku: mis plaan, kus ja mis kell kohtute.',
  roleB: `Sa oled Kadri. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** Sa ei ole terve päeva korralikult söönud: enne üritust tahad kindlasti süüa (umbes ${KADRI_B.eat} minutit). Jaama kõrval kohvikus on supp ${euro(KADRI_B.soup)}. Sulle meeldivad elav muusika ja teater; kino on sinu arvates igav („seda saab kodus ka”). Pühapäeval kell 9.00 algab sul töö: tahad olla kodus hiljemalt kell ${KADRI_B.homeBy}, kesklinnast on sul koju ${KADRI_B.wayHome} minutit. Sul on õpilaspilet: teatris maksad ${euro(KADRI_B.studentTicket)}. Järgmisel kuul tahaksid proovida tantsutundi, aga üksi ei julge.\n\n**Rollivahetus (kolleeg Oleg, pühapäeval):** Oleg on vaba kell 12–16. Temaga tuleb 5-aastane poeg. Ta ei taha kulutada üle 10 €. Talle meeldib loodus.\n\n**Pärast uudist** (kui helistaja helistab uuesti ja küsib, kas võiks süüa pärast üritust): „Sobib, kui võtan jaamast saiakese kaasa ja pärast sööme korralikult.” Kui ta seda ei küsi, jääd oma soovi juurde: enne süüa.`,
  foundPrompt: 'Mida sa Kadrilt teada said? (söök, mis meeldib, kodus kell, järgmine kuu)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик звонит, вы — Кадри по карточке B. Голод, «кино скучно», «дома до 23.00» и танцы — только если спросили.'),
'Infolünk: plaan sõltub Kadri vajadustest, mis selguvad ainult küsides.'), 5, 30, 'Kasuta', 'negotiate');
// brief: an evening platform, a regional train standing still, workers in vests on the track, a woman with a bag
// looking at her phone; no clock, no numbers. Function: the delay is concrete — the learner says why the plan changes.
const twist16 = block('016_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kadri kirjutas.',
  lockText: 'Ava alles pärast kõnet Kadriga.',
  from: 'Kadri',
  photo: { src: `/textbook-art/b1v7/${L16}/twist-train.webp`, alt: 'Õhtune perroon, rong seisab, rööbastel töötavad mehed, naine vaatab telefoni.' },
  text: `„Halb uudis: laupäeval on raudteel remont. Minu rong jõuab Balti jaama alles **kell ${TRAIN.late}**, mitte ${TRAIN.planned}.” Mis kell te nüüd kuhugi jõuate? Kas Kadri saab enne süüa? Helista Kadrile veel kord (30 sekundit) ja leppige kokku, millal sööte.`,
});
const choice16 = purpose(block('016_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Meie plaan.',
  instruction: 'Arvesta kõne ja uudisega. Mida te laupäeva õhtul teete?',
  options: Object.entries(EVENTS).map(([id, e]) => ({ id, label: `${id} · ${e.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teete ja millal, palju maksad, miks see Kadrile sobib ja mis on lahtine. Kasuta üht ettepanekut (lähme / võiksime).',
  minWords: 30, carry: 'vaba-aeg', carryLabel: 'Minu plaan: laupäev',
}), 'Õpilane otsustab aja, raha ja Kadri vajaduste järgi; põhjendatud jäämine või edasilükkamine on samuti hea otsus.');
const analyse16 = stage(purpose(block('016_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kutse töötab paremini?',
  instruction: 'Kaks inimest kutsuvad sõpra matkale. Kumb sõnum on parem ja miks?',
  options: [
    { id: '1', label: '„Tule pühapäeval matkale.”' },
    { id: '2', label: '„Kas sa tahaksid pühapäeval rappa matkama tulla? Läheme kell 10.00 Nõmme jaamast, tagasi oleme kell 14.00. Võta kaasa vett. Kui sulle ei sobi, võiksime minna järgmisel pühapäeval.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb kutse selgeks? Kirjuta oma kutsest Kadrile üks sama täpne lause.', minWords: 15, carry: '',
}), 'Õpilane näeb selge kutse osi (mis, millal, kus, varuplaan) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const ivan16 = block('016_p_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivan küsib nõu',
  text: `Ivan kursuselt kirjutab: „Mu ema tuleb pühapäeval Narvast külla. Buss jõuab bussijaama kell 13.10, tagasi läheb ta kell 18.00. Ema ei saa kaua kõndida. Meil on kahe peale 25 €. Mida me võiksime teha?”\n\n*${NOTE}*`,
}, 'half');
const ivanTalk16 = purpose(teach({ ...B.speaking('016_p_ivan_talk', 'Nõusta Ivani.',
  'Räägi 2 minutit, ilma paberita: kaks ettepanekut, mis kell ja kus, palju maksab. Kui sa ei ole kindel, ütle, mida Ivan peaks emalt küsima.',
  ['Esimene ettepanek', 'Teine ettepanek', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Иван; на 60-й секунде: «Ema buss hilineb tund aega.» — ученик меняет одно время.'),
'Ülekanne tunnis: teine inimene, teised piirangud, ilma tabelita.');
const crit16 = criteria('016_p_criteria', [
  { name: 'Otsus', d0: 'Plaani ei ole.', d1: 'Plaan on, aga ilma aja või hinnata.', d2: 'Plaan (ka kodus olemine või edasilükkamine) on põhjendatud aja, hinna ja Kadri sooviga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud muutunud ajaga.', d1: 'Märkasin, aga ei kontrollinud uusi aegu.', d2: 'Kontrollisin uued ajad (kohal, söök, kodus) ja muutsin plaani või näitasin, miks see ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin söögi, soovide ja kojumineku aja kohta ning leppisime kokku koha ja aja.' },
  { name: 'Keel', d0: 'Ettepanekuid ei ole.', d1: 'Üks-kaks ettepanekut.', d2: 'Vähemalt kolm ettepanekut eri vormidega ja kellaajad õigesti (kell 19.00, enne kontserti).' },
]);
const desk16 = answersAtHome('016_t_desk', 'Kadri vastused', [
  `Kadri tahab enne üritust süüa, umbes ${KADRI_B.eat} minutit. Jaama kõrval on supp ${euro(KADRI_B.soup)}.`,
  `Talle meeldivad elav muusika ja teater, kino on tema arvates igav. Õpilaspilet: teater ${euro(KADRI_B.studentTicket)}.`,
  `Ta peab olema kodus hiljemalt kell ${KADRI_B.homeBy} (kesklinnast ${KADRI_B.wayHome} minutit). Järgmisel kuul tahaks ta proovida tantsutundi.`,
  `Uudis (loe pärast kõnet): rong jõuab Balti jaama kell ${TRAIN.late}, mitte ${TRAIN.planned}.`,
  `Minu osa: ${keyLine(pick(ROWS16, CALC16), 'share', { scenario: 'ilma' })}; supiga enne (A, B): ${keyLine(pick(ROWS16, ['A', 'B']), 'share', { scenario: 'supp' })}.`,
  'Pärast uudist (teine kõne): süüa pärast üritust sobib Kadrile, kui ta võtab jaamast saiakese kaasa.',
  'Rollivahetus (Oleg): vaba kell 12–16, kaasas 5-aastane poeg, kuni 10 €, talle meeldib loodus.',
]);
const igor16 = block('016_t_igor', 'text', 'white', '', {
  heading: 'Uus olukord: Mari vend',
  text: `Mari kirjutab: „Mu vend Igor tuleb laupäeval Tallinna. Ta on vaba kell 10.00–16.00, siis läheb bussiga Riiga. Talle meeldivad sport ja ajalugu, raha on tal vähe. Mida me võiksime teha?”\n\nLaupäeva kava: **Meremuuseum** kell 10.00–18.00, pilet 20 €. **Vanalinna ekskursioon** kell 12.00, 2 tundi, tasuta. **Korvpallimäng** kell 15.00, pilet 8 €.\n\n*${NOTE}*`,
}, 'half');
const reply16 = purpose(teach(halfOf(B.writing('016_t_reply', 'Vasta Marile.',
  'Kirjuta Marile 4–6 lauset: mida nad võiksid teha, mis kell ja palju see maksab. Kui ei tea, mida Mari peaks Igorilt küsima?',
  [4, 6], ['võiksite', 'lähme', 'kell', 'hiljemalt'], 2)),
'Проверьте предложения (-ks-, lähme) и время; заметил ли ученик, что баскетбол в 15.00 не помещается до 16.00.'),
'Ülekanne kodus: uus inimene, uus kava, ilma näidiseta.');
const voice16 = purpose({ ...B.speaking('016_t_voice', 'Häälsõnum Helgile.',
  'Pühapäeva hommik. Helgi küsib: „Kas said piletid kätte?” Salvesta 60–90-sekundiline vastus: kas läksite kontserdile, miks või miks mitte, ja kuidas sa teda tänad.',
  ['Kas kasutasin pileteid?', 'Miks?', 'Aitäh …'], [60, 90], 'Aitäh, et … · Kahjuks me ei … · Me võiksime …') },
'Iga haru saab vastata ausalt: ka „ei läinud, sest …” ja piletite andmine kellelegi teisele.');
const TEACHER_PAGE_16 = {
  goal: 'Договориться с Кадри о субботнем вечере: 4 плана (цена, время), звонок по карточке B, новость о поезде, решение и полоса «Minu otsus»; предложения lähme / võiksime / Mis sa arvad, kui …? и время (hiljemalt, enne + osastav).',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → планы, карта, два голосовых → станция 4 (расчёт) → станция 5: звонок → новость → «Meie plaan» + полоса. Märka — подсказкой; анализ и Иван — дома.',
  hook: 'Без подсказки: «Mida sa eelmisel nädalavahetusel tegid? Kellega?»',
  plan: [
    '0–7: Meenuta — совет Хельги из урока 15 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → четыре плана и карта → два голосовых рядом (вопросы до прослушивания) → обсуждение → таблица «Mis sobib meile mõlemale?» → первый выбор.',
    '22–30: Märka — прямое и мягкое предложение (lähme / võiksime / Mis sa arvad, kui …?); правило по кнопке; три своих предложения.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Кадри по карточке B → новость о поезде → «Meie plaan» с запасным → полоса «Minu otsus».',
    '72–80: Analüüsi — какое приглашение яснее → своя фраза.',
    '80–90: Kontrolli — Иван, 2 минуты без бумаги → самооценка. Дом: ответ Мари, голосовое Хельги.',
  ],
  sources: [
    `Расчёт (моя доля = мой билет + еда : 2; D — еду покупаю я): ${keyLine(pick(ROWS16, CALC16), 'share', { scenario: 'ilma' })}; остаток из ${FREE_LEFT} €: ${keyLine(pick(ROWS16, CALC16), 'left', { scenario: 'ilma' })}. E (перенести): 0 €, остаётся ${FREE_LEFT} €.`,
    `Суп по карточке B (только если спросил о еде), едим в кафе перед A или B: доля ${keyLine(pick(ROWS16, ['A', 'B']), 'share', { scenario: 'supp' })}; остаток ${keyLine(pick(ROWS16, ['A', 'B']), 'left', { scenario: 'supp' })}. Не спросил — считаем без супа, «Suhtlus» максимум 1.`,
    `До новости (поезд ${TRAIN.planned}): все планы успевают, A: суп ${TRAIN.planned}–${at(TRAIN.planned, KADRI_B.eat)} + ${EVENTS.A.walk} мин = ${at(TRAIN.planned, KADRI_B.eat + EVENTS.A.walk)}, билеты до ${PICKUP} — успеваем.`,
    `После новости (поезд ${TRAIN.late}): A прямо на концерт — ${at(TRAIN.late, EVENTS.A.walk)} (до ${PICKUP}: ${before(at(TRAIN.late, EVENTS.A.walk), PICKUP, { inclusive: true }) ? 'успеваем' : 'не успеваем'}), есть только после; «сначала суп, потом концерт» — ${at(TRAIN.late, KADRI_B.eat + EVENTS.A.walk)}, билеты потеряны. B — ${at(TRAIN.late, EVENTS.B.walk)}, начало ${EVENTS.B.start}: до спектакля поесть нельзя, суп после (${EVENTS.B.end}–${at(EVENTS.B.end, KADRI_B.eat)}), Кадри дома ${at(EVENTS.B.end, KADRI_B.eat + KADRI_B.wayHome)}. C — пицца ${at(TRAIN.late, EVENTS.C.walk)}–${at(TRAIN.late, EVENTS.C.walk + KADRI_B.eat)}, кино ${EVENTS.C.start}–${EVENTS.C.end}, Кадри дома ${at(EVENTS.C.end, KADRI_B.wayHome)} (минус: кино ей скучно, если спросил). D — трамвай, у меня в ${at(TRAIN.late, EVENTS.D.tram)}; минус — «не выйти никуда». Все до ${KADRI_B.homeBy}.`,
    `Граница: «hiljemalt veerand kaheksa» = ${PICKUP}: ${PICKUP} ещё можно, 19.16 — поздно. «Kodus hiljemalt ${KADRI_B.homeBy}» — дома, то есть плюс ${KADRI_B.wayHome} мин дороги. Сильный ответ: A или C после новости, место и время встречи (Balti jaam, ${TRAIN.late}), моя доля и план «когда едим». Любой обоснованный B, D или E тоже получает 2 в «Otsus» и «Uus info». После новости суп до A не помещается (18.40 + 40 + 15 = 19.35 > 19.15), до B — тоже (19.30 > 19.00). «Едим после» — 2 в «Otsus» и «Uus info» только если ученик согласовал это с Кадри во втором коротком звонке (карточка B: «sobib, kui võtan saiakese»); без согласования — максимум 1. C (пицца до кино) и D решают еду сами: для C обсудить «кино скучно», для D — желание выйти из дома.`,
    'Смена ролей (Олег): 12–16, с ребёнком 5 лет, до 10 €, природа → парк с площадкой, море, бесплатный музей; принять любое предложение со временем в 12–16 и ценой ≤ 10 €. Иван: 13.10–18.00 минус дорога, мало ходьбы, ≤ 25 € на двоих — кафе у автовокзала + трамвай к морю/в Старый город; принять уточняющий вопрос. Игорь (дом): музей и экскурсия 12–14 помещаются, баскетбол в 15.00 — нет (уезжает в 16.00).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Кадри (карточка в ключе), потом смена ролей: Олег. Один на один: вы — Кадри. Группа 3–4: Кадри + два друга + наблюдатель отмечает предложения и время.',
  errors: [
    '«Lähme kontsert» — lähme kontserdile (kuhu?).',
    '«Enne kontsert» — enne kontserti (enne + osastav).',
    '«Kas me võime minna?» — мягче: kas me võiksime minna?',
    '«Kell pool kaheksa» = 19.30, не 18.30.',
  ],
  notes: [
    'Голос Хельги (текст): «' + HELGI_16 + '»',
    'Голос Кадри (текст): «' + KADRI_16 + '»',
    'Карточка B — в ключе у «Lepi Kadriga kokku». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 17 „Uus huviring” — choose a hobby course for January and call the dance school; final: negotiate =========
const L17 = 'b1v7-017';
// the courses of January; month = the monthly fee, once = a one-off fee in January
const COURSES = {
  D: { name: 'Tantsukool „Samm”', when: 'teisipäeviti kell 18.30–20.00', month: 36, once: 0 },
  K: { name: 'Keraamikaring', when: 'neljapäeviti kell 18.00–20.00', month: 25, once: 8 },
  R: { name: 'Raamatuklubi raamatukogus', when: 'üle nädala kolmapäeviti kell 18.00–19.30', month: 0, once: 0 },
};
// card B of the dance school (only if asked): a free trial lesson, −20 % for two who register together, a Saturday group
const EVA_B = { pair: 20, satWhen: 'laupäeviti kell 11.00–12.30', satMonth: 30, signBy: 'reedel kell 12.00', cancel: 24 };
const pairPrice = (p) => Math.round(p * (100 - EVA_B.pair)) / 100;
// every branch of the January decision, also the Saturday group, the pair price and waiting
const JAN = {
  D: { month: COURSES.D.month, once: 0 },
  'D paar': { month: pairPrice(COURSES.D.month), once: 0 },
  'L (laupäev)': { month: EVA_B.satMonth, once: 0 },
  'L paar': { month: pairPrice(EVA_B.satMonth), once: 0 },
  K: { month: COURSES.K.month, once: COURSES.K.once },
  R: { month: 0, once: 0 },
  O: { month: 0, once: 0 },
};
const ROWS17 = branchTable(JAN, null, (c) => ({ cost: c.month + c.once, left: FREE_MONTH - (c.month + c.once) }));
const ROWS17_CALC = branchTable(COURSES, null, (c) => ({ month: c.month, once: c.once, cost: c.month + c.once, left: FREE_MONTH - (c.month + c.once) }));
const CALC17 = Object.keys(COURSES);

const KADRI_17 = 'Tere! Mäletad, ma rääkisin tantsimisest? Jaanuaris algab tantsukoolis Samm uus algajate rühm. Mina tahaksin väga minna, aga üksi ma ei julge. Kas sa tuleksid minuga kaasa? Mõtle järele ja anna teada!';
const MACHINE_17 = [
  'Tere! Olete helistanud tantsukooli Samm. Praegu me telefonile vastata ei saa.',
  'Tantsukool asub Kalamaja keskuses, teisel korrusel.',
  'Uued algajate rühmad alustavad jaanuari teisel nädalal.',
  'Registreeruda saab meie kodulehel või telefonil tööpäeviti kella kümnest kuueni.',
  'Kui soovite, et me teile tagasi helistaksime, jätke oma nimi ja telefoninumber pärast piiksu.',
];

const recall17 = purpose(B.planning('017_d_recall', 'Minu laupäev.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida me laupäeval tegime (või millal teeme)?', 'Palju ma laupäeval maksin?', 'Mida Kadri järgmisel kuul teha tahab?'], 1),
  'Tunni 16 plaan ja raha on tänase tunni sisend; Kadri soovi kordab tema häälsõnum kõigile.');
const missed17 = missed('017', 16, `Näide: olite sinu juures (D). Sina maksid toidu eest ${euro(byBranch(ROWS16, 'share', { scenario: 'ilma' }).D)}. Kadri tahab järgmisel kuul tantsutundi proovida.`);
const goal17 = block('017_d_goal', 'text', 'white', '', {
  heading: 'Uus huviring jaanuariks',
  text: `Jaanuarist on sul vaba aja jaoks **${euro(FREE_MONTH)} kuus**. Tööpäeviti oled kell 9–17 hõivatud. Vali endale huviring. Kas Kadri tuleb kaasa? Vaata kõigepealt kolme võimalust, siis kuula Kadrit ja tantsukooli telefoni.`,
});
const options17 = block('017_d_options', 'text', 'white', '', {
  heading: 'Kolm huviringi',
  text: [
    ...CALC17.map((id) => { const c = COURSES[id]; return `**${id} · ${c.name}** — ${c.when}. ${c.month ? `${euro(c.month)} kuus` : 'Tasuta'}${c.once ? `, materjal ${euro(c.once)} (üks kord jaanuaris)` : ''}.`; }),
    '**O · Ootan veebruarini** ja otsustan siis.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const kadri17 = voiceChat('017_d_kadri', L17, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-17.mp3', 15, KADRI_17,
  'Mida Kadri jaanuaris teha tahab? Miks ta sulle helistab?', '18:05');
const machine17 = purpose(B.examListen('017_d_machine', 'Tantsukooli automaatvastaja.',
  'Kuula kaks korda. Vali õige vastus.', 'choice', MACHINE_17, [
    ['Millal alustavad uued algajate rühmad?', 'jaanuari teisel nädalal', 'jaanuari alguses', 'veebruaris'],
    ['Millal saab telefonil registreeruda?', 'tööpäeviti kell 10–18', 'iga päev kell 10–18', 'tööpäeviti kell 9–17'],
    ['Mida tuleb teha, et kool tagasi helistaks?', 'jätta nimi ja telefoninumber', 'saata e-kiri', 'helistada õhtul uuesti'],
    ['Kus tantsukool asub?', 'Kalamaja keskuse teisel korrusel', 'Kalamaja keskuse esimesel korrusel', 'kesklinnas'],
    ['Kus saab veel registreeruda peale telefoni?', 'kodulehel', 'e-postiga', 'kohapeal'],
  ]), 'Harno kuulamine 1 (lühiteade): õpilane leiab detailid; „tagasi helistama” ja ajad lähevad kõnesse.');
const fit17 = purpose(teach(halfOf(B.planning('017_d_fit', 'Mis sobib minu nädalasse?',
  'Arutage paaris või õpetajaga: milline ring sobib sinu aja ja rahaga? Kas Kadriga koos? Siis kirjuta.',
  ['D · pluss ja miinus', 'K · pluss ja miinus', 'R · pluss ja miinus', 'Mida pean tantsukoolilt küsima?'], 1)),
'Один на один: обсуждаете вы с учеником. В каждой строке — день, время или цена; последняя строка готовит звонок.'),
'Õpilane seob päeva, kellaaja, hinna ja Kadri soovi; viimane rida valmistab ette kõne.');
const fitHelp17 = help('017_d_help', [
  'Mis päeval ja mis kell iga ring on? Kas oled siis vaba?',
  `Palju iga ring jaanuaris maksab? Kas see mahub ${euro(FREE_MONTH)} sisse?`,
  'Kadri tahab tantsima tulla, aga mitte üksi. Mida võiksid tantsukoolilt küsida, kui tulete kahekesi?',
], 'half');
const first17 = purpose(block('017_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa praegu valiksid? (Hiljem võid muuta.)',
  options: [...CALC17.map((id) => ({ id, label: `${id} · ${COURSES[id].name}` })), { id: 'O', label: 'O · Ootan veebruarini' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kõnet: hiljem näeb õpilane, mida küsimine muudab.');
const notice17 = block('017_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ring on **neljapäeviti** kell 18.00–20.00.',
    '2) Ring on **neljapäeval** kell 18.00.',
    '3) Raamatu peab tagastama **hiljemalt** esmaspäeval kell 18.00.',
    '4) Ma **pean** tööl olema kella viieni, aga pärast seda **võin** tulla.',
    'Mis vahe on lausetel 1 ja 2? Mida tähendab „hiljemalt”? Mis vormis on tegusõna pärast „pean” ja pärast „võin”?',
  ].join('\n'),
}, 'half');
const rule17 = block('017_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Iga nädal: **-ti**: esmaspäeviti, teisipäeviti, laupäeviti. Üks kord: **-l**: teisipäeval.',
    '**Kella 18.30-st 20.00-ni** · **hiljemalt** esmaspäeval kell 18.00 = kell 18.00 veel võib, kell 18.01 enam mitte.',
    '**Pean** + -ma (pean olema), **võin / saan** + -da (võin tulla, saan maksta).',
    'Vene keeles: *по вторникам · не позднее пятницы · я должен быть · я могу прийти*',
  ],
}, 'half');
const mine17 = purpose(B.planning('017_d_mine', 'Minu nädal.', 'Kirjuta kolm lauset oma nädala kohta: millal pead olema hõivatud ja millal saad tulla.', ['Ma pean … -ma', '… -ti olen vaba', 'Ma saan / võin … -da'], 1),
  'Need laused kasutab õpilane kõnes, kui selgitab, millal ta saab tulla.');
const calc17 = purpose(block('017_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju jaanuar maksab?',
  instruction: `Kulu jaanuaris = kuutasu + materjal. Alles jääb = ${FREE_MONTH} € − kulu. Arvesta praegu tavahinda.`,
  columns: CALC17,
  rows: [
    { label: 'Kuutasu', values: CALC17.map((id) => COURSES[id].month), unit: '€' },
    { label: 'Materjal', values: CALC17.map((id) => COURSES[id].once), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Kulu jaanuaris', answers: CALC17.map((id) => byBranch(ROWS17_CALC, 'cost')[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC17.map((id) => byBranch(ROWS17_CALC, 'left')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab jaanuari kulu; soodushind ja teine aeg selguvad alles kõnes.');
const calcHelp17 = help('017_p_help', ['K: kuutasu + materjal.', `Alles jääb: ${FREE_MONTH} − kulu.`, 'R on tasuta: kulu 0.']);
const call17 = stage(purpose(teach(block('017_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista tantsukooli.',
  instruction: 'Telefonikõne 4–5 minutit. Õpetaja annab ühele teist tantsukooli kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja tantsukool. Seejärel vahetage rollid: teine helistab keraamikaringi.',
  roleA: '**Helistaja kaart.** Helista tantsukooli „Samm”. Ütle, kes sa oled ja miks helistad. Küsi: **kas esimene tund on proov**, **kas kahekesi on soodsam**, **kas on ka teine aeg peale teisipäeva**, **mis ajaks tuleb registreeruda**, **mis juhtub, kui ei saa tulla**. Kirjuta vastused üles. Lõpus korda, milles kokku leppisite.',
  roleB: `**Töötaja kaart.** Sa oled tantsukooli „Samm” õpetaja Eva. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** esimene tund on tasuta proovitund. Kui kaks inimest registreeruvad koos, on mõlemal ${EVA_B.pair} % soodsam. Algajate rühm on ainult teisipäeviti kell 18.30–20.00; ${EVA_B.satWhen} on segarühm algajatele ja kesktasemele, ${euro(EVA_B.satMonth)} kuus. Registreeruda tuleb hiljemalt ${EVA_B.signBy}. Kui ei saa tulla, teata vähemalt ${EVA_B.cancel} tundi enne, siis saab tunni teises rühmas järele teha.\n\n**Rollivahetus (keraamikaring):** rühmas on 2 vaba kohta. Materjal ${euro(COURSES.K.once)} makstakse esimeses tunnis. Põlle tuleb ise kaasa võtta. Proovitundi ei ole, aga esimese kuu võib maksta kahes osas.`,
  foundPrompt: 'Mida sa teada said? (proovitund, kahekesi, teine aeg, registreerimine, puudumine)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe tantsukooli vastuseid töölehelt „Kodus”.',
}), 'Harno S2 (4–5 мин): ученик звонит, вы — Эва по карточке B. Скидка для пары, суббота и правило 24 часов — только если спросили. В конце ученик повторяет договорённость.'),
'Infolünk: soodushind ja teine aeg selguvad ainult küsides; telefonikõne asutusse nagu Harno B1 suulise osa 2. ülesandes.'), 5, 30, 'Kasuta', 'negotiate');
// brief: a café table, a phone with a work schedule app open (no readable numbers), a coffee cup; function: Kadri's
// new shifts become concrete — the learner checks whether the Tuesday plan still works
const twist17 = block('017_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kadri kirjutas.',
  lockText: 'Ava alles pärast kõnet tantsukooliga.',
  from: 'Kadri',
  text: '„Kahjuks muutus mu töögraafik: jaanuaris olen **teisipäeviti õhtul tööl**. Teistel päevadel olen pärast kella viit vaba. Laupäeva hommikul olen ka vaba.” Kas sinu valik muutub?',
});
const choice17 = purpose(block('017_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu huviring jaanuaris.',
  instruction: 'Arvesta kõne ja uudisega. Mille valid?',
  options: [
    { id: 'D', label: 'D · Tantsukool teisipäeviti (kirjuta, kas Kadriga)' },
    { id: 'L', label: 'L · Tantsukool laupäeviti' },
    { id: 'K', label: 'K · Keraamikaring' },
    { id: 'R', label: 'R · Raamatuklubi' },
    { id: 'O', label: 'O · Ootan veebruarini' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mis päeval ja mis kell, palju maksad kuus, kas Kadri tuleb kaasa ja mida pead veel tegema (hiljemalt …).',
  minWords: 30, carry: 'huviring', carryLabel: 'Minu huviring: päev ja kell',
}), 'Õpilane otsustab aja, raha ja Kadri uue graafiku järgi; ootamine on samuti põhjendatud otsus.');
const analyse17 = stage(purpose(block('017_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kõne algus on parem?',
  instruction: 'Kaks inimest helistavad spordiklubisse. Kumb alustab paremini ja miks?',
  options: [
    { id: '1', label: '„Tere. Palju maksab?”' },
    { id: '2', label: '„Tere! Minu nimi on Anna. Ma helistan jooga algajate rühma pärast. Kas ma võiksin küsida, mis päevadel ja mis kell see toimub?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb kõne alguse selgeks? Kirjuta oma kõne algus tantsukooli samamoodi.', minWords: 15, carry: '',
}), 'Õpilane näeb hea kõne algust (kes, miks, viisakas küsimus) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const liina17 = block('017_p_liina', 'text', 'white', '', {
  heading: 'Uus olukord: Liina küsib nõu',
  text: `Naaber Liina kirjutab: „Mu 10-aastane poeg tahab trenni minna. Ta on koolis kella kolmeni, kolmapäeviti kella neljani. Meil on trenni jaoks kuni 30 € kuus. Ujumine on esmaspäeviti ja kolmapäeviti kell 15.30, 32 € kuus. Korvpall on teisipäeviti ja neljapäeviti kell 16.00, 25 € kuus. Mida sa soovitaksid?”\n\n*${NOTE}*`,
}, 'half');
const liinaTalk17 = purpose(teach({ ...B.speaking('017_p_liina_talk', 'Nõusta Liinat.',
  'Räägi 2 minutit, ilma paberita: mis trenn sobib poja ajaga ja rahaga ja miks. Kui sa ei ole kindel, ütle, mida Liina peaks treenerilt küsima.',
  ['Mis sobib?', 'Mis päeval ja mis kell?', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ключ: плавание в среду в 15.30 не подходит (сын до 16.00) и дороже 30 €; баскетбол вт/чт в 16.00, 25 € — подходит. Вы — Лийна; на 60-й секунде: «Neljapäeviti on tal muusikakool kell 16.» — ученик уточняет.'),
'Ülekanne tunnis: teine inimene, sama oskus (aeg + raha + soovitus).');
const crit17 = criteria('017_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma päeva, aja või hinnata.', d2: 'Valik (ka ootamine) on põhjendatud päeva, aja, hinna ja Kadriga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud Kadri uue graafikuga.', d1: 'Märkasin, aga plaan jäi kontrollimata.', d2: 'Kontrollisin, kas plaan sobib Kadri uue graafikuga, ja muutsin seda või selgitasin, miks see ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud tantsukoolilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin proovitunni, hinna, aja ja registreerimise kohta ning kordasin kokkulepet (K, R, O: tean, mida pean veel küsima).' },
  { name: 'Keel', d0: 'Aegu ei ole.', d1: 'Mõned ajad on õiged.', d2: 'Päevad ja ajad õigesti (teisipäeviti, hiljemalt reedel, kella 18.30-st) ja pean / saan + õige vorm.' },
]);
const desk17 = answersAtHome('017_t_desk', 'Tantsukooli vastused', [
  `Esimene tund on tasuta proovitund. Kahekesi registreerudes on mõlemal ${EVA_B.pair} % soodsam: ${euro(pairPrice(COURSES.D.month))} kuus.`,
  `Algajad ainult teisipäeviti kell 18.30–20.00. ${EVA_B.satWhen[0].toUpperCase()}${EVA_B.satWhen.slice(1)} on segarühm, ${euro(EVA_B.satMonth)} kuus (kahekesi ${euro(pairPrice(EVA_B.satMonth))}).`,
  `Registreeruda hiljemalt ${EVA_B.signBy}. Kui ei saa tulla, teata vähemalt ${EVA_B.cancel} tundi enne — siis saab tunni järele teha.`,
  'Uudis (loe pärast kõnet): Kadri on jaanuaris teisipäeviti õhtul tööl.',
  `Jaanuari kulu ja jääk (${FREE_MONTH} € kuus): ${keyLine(ROWS17, 'cost')} · alles: ${keyLine(ROWS17, 'left')}.`,
  `Rollivahetus (keraamika): 2 vaba kohta, materjal ${euro(COURSES.K.once)} esimeses tunnis, põll kaasa, esimese kuu võib maksta kahes osas.`,
]);
const mail17 = purpose(teach(B.writing('017_t_mail', 'Kiri huviringile.',
  'Kirjuta valitud ringile (või tantsukoolile, kui ootad) 4–6 lauset: kes oled, mida soovid, mis päeval saad tulla ja mida veel küsid. Kasuta „Teie”.',
  [4, 6], ['Tere', 'sooviksin', 'saan', 'hiljemalt', 'Lugupidamisega'], 3),
'Проверьте: обращение на Teie, день с -ti или -l, pean/saan + форма, вежливый вопрос. Ученик с «O» пишет, что хочет начать в феврале, и спрашивает о новом наборе.'),
'Õpilane kirjutab registreerimise kirja; iga haru (ka ootamine) saab kirjutada.');
const voice17 = purpose({ ...B.speaking('017_t_voice', 'Häälsõnum Kadrile.',
  'Vasta Kadrile 60–90 sekundiga: mida sa valisid, mis päeval ja mis kell, palju maksab ja kas te saate koos käia.',
  ['Mida valisin?', 'Millal?', 'Kas koos?'], [60, 90], 'Ma valisin … · …-ti kell … · Kahjuks … · Lähme …') },
'Õpilane annab oma otsuse Kadrile edasi; ka „ei saa koos” on aus vastus.');
const TEACHER_PAGE_17 = {
  goal: 'Выбрать кружок на январь (40 € в месяц): сравнение трёх вариантов, автоответчик (Harno L1), звонок в школу танцев 4–5 мин (Harno S2, карточка B), новость о графике Кадри, решение и полоса «Minu otsus»; -ti / -l, hiljemalt, pean + -ma / saan + -da.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → варианты, Кадри, автоответчик → станция 4 (расчёт) → станция 5: звонок → новость → «Minu huviring» + полоса. Märka — подсказкой; анализ и Лийна — дома.',
  hook: 'Без подсказки: «Kas sa käid mõnes trennis või ringis? Mis päeviti?»',
  plan: [
    '0–7: Meenuta — суббота из урока 16 по памяти и остаток денег, потом сверка с полосой.',
    '7–22: Avasta — цель → три кружка + голос Кадри → автоответчик (3 вопроса, слушать 2 раза) → обсуждение → таблица → первый выбор.',
    '22–30: Märka — teisipäeviti / teisipäeval, hiljemalt, pean + -ma / võin + -da; правило по кнопке; три фразы о своей неделе.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок 4–5 мин по карточке B → новость → «Minu huviring» с запасным → полоса «Minu otsus».',
    '72–80: Analüüsi — какое начало звонка лучше → своё начало.',
    '80–90: Kontrolli — Лийна, 2 минуты без бумаги → самооценка. Дом: письмо в кружок, голосовое Кадри.',
  ],
  sources: [
    `Автоответчик: 1 — jaanuari teisel nädalal; 2 — tööpäeviti 10–18; 3 — jätta nimi ja number; 4 — Kalamaja keskuse teisel korrusel; 5 — kodulehel.`,
    `Расчёт (обычная цена): расход ${keyLine(ROWS17_CALC, 'cost')}; остаток из ${FREE_MONTH} €: ${keyLine(ROWS17_CALC, 'left')}.`,
    `Все ветки после звонка: расход ${keyLine(ROWS17, 'cost')}; остаток ${keyLine(ROWS17, 'left')}. Скидка −${EVA_B.pair} % только для двоих и только если спросил.`,
    `После новости (Кадри по вторникам работает): D во вторник — только одному (36 €); вместе с Кадри — суббота ${EVA_B.satWhen.replace('laupäeviti kell ', '')} (${euro(EVA_B.satMonth)}, вдвоём ${euro(pairPrice(EVA_B.satMonth))}), если спросил о другом времени. Не спросил — допустимо «перезвоню и спрошу» (tagasi helistama) как следующий шаг. K, R, O не зависят от Кадри. Запись до ${EVA_B.signBy}: в пятницу 12.00 ещё можно, 12.01 — поздно.`,
    'Сильный ответ: L суббота вдвоём или D вторник один / K / R с днём, временем, ценой и шагом «hiljemalt reedel». O с причиной («ootan Kadrit», «raha») — тоже 2 в «Otsus». Срок «hiljemalt reedel» знает только танцевальная школа: для K/R принимать «Pean registreerimise tähtaja üle küsima», для O — дату следующего решения.',
    'Лийна: плавание — пн и ср в 15.30, в среду сын до 16.00 → не подходит, и 32 € > 30 €; баскетбол вт/чт 16.00, 25 € — подходит.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Эва (карточка в ключе), потом смена ролей: кружок керамики. Один на один: вы — Эва. Группа 3–4: школа + два звонящих + наблюдатель отмечает дни и время.',
  errors: [
    '«Teisipäevati» — teisipäeviti.',
    '«Ma pean olla tööl» — ma pean olema tööl (pean + -ma).',
    '«Ma saan tulema» — ma saan tulla (saan + -da).',
    '«Kuni reede» — hiljemalt reedel / reedeni.',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_17 + '»',
    'Автоответчик (текст): «' + MACHINE_17.join(' ') + '»',
    'Карточка B — в ключе у «Helista tantsukooli». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 18 „Ma ei saa tulla” — two things on one evening; a note with the four points; final: explain ===========
const L18 = 'b1v7-018';
// the learner's course evening from lesson 17 (O: no course → Kadri's birthday the same evening)
const EVENING = {
  D: { what: 'tantsutund', day: 'teisipäeval', start: '18.30', end: '20.00' },
  K: { what: 'keraamikaring', day: 'neljapäeval', start: '18.00', end: '20.00' },
  R: { what: 'raamatuklubi', day: 'kolmapäeval', start: '18.00', end: '19.30' },
  O: { what: 'Liisi sünnipäev', day: 'neljapäeval', start: '19.00', end: '22.00' },
};
const ARTUR = { start: '17.30', end: '21.00', late: '20.30', lateEnd: '23.00', way: 20 };
const MARI_B = { by: 'pühapäeval kell 20.00', back: 'veebruaris, kui ta ise ei saa', cake: 15 };
// can I do both? from the end of my evening + the way to Artur, before and after the news (the van comes at 20.30)
const ROWS18 = branchTable(EVENING, { enne: { start: ARTUR.start }, parast: { start: ARTUR.late } }, (e, s) => {
  const arrive = minutes(e.end) + ARTUR.way;
  const late = Math.max(0, arrive - minutes(s.start));
  return { arrive, late, both: late === 0 ? 1 : 0 };
});
const lateLine = (scenario) => ROWS18.filter((r) => r.scenario === scenario).map((r) => `${r.branch === 'O' ? 'L/O (kui jään lõpuni)' : r.branch}: ${r.both ? 'mõlemad sobivad' : `hilinen ${r.late} min`}`).join(', ');

const ARTUR_18 = 'Tšau, Artur siin! Ma kolin järgmisel nädalal uude korterisse. Kaubiku saan ainult sel õhtul, kella poole kuuest kuni üheksani õhtul. Kas sa saaksid appi tulla? Üksi ma diivanit kolmandale korrusele ei tõsta. Pitsa on minu poolt!';

const recall18 = purpose(B.planning('018_d_recall', 'Minu huviring.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis ringi valisin (või miks ootan)?', 'Mis päeval ja mis kell see on?', 'Palju see kuus maksab? Kas Kadri tuleb kaasa?'], 1),
  'Tunni 17 ring ja selle päev on tänase konflikti alus: Artur palub appi just sel õhtul.');
const missed18 = missed('018', 17, `Näide: valisid keraamikaringi, ${EVENING.K.day} kell ${EVENING.K.start}–${EVENING.K.end}, ${euro(COURSES.K.month)} kuus (jaanuaris koos materjaliga ${euro(COURSES.K.month + COURSES.K.once)}). Kadri ei tule.`);
const goal18 = block('018_d_goal', 'text', 'white', '', {
  heading: 'Kaks asja ühel õhtul',
  text: 'Järgmisel nädalal on sinu ringi õhtul ka Arturi kolimine. Ringis on sel korral sinu kord: tood rühmale kohvi ja küpsised ning juhatad 10 minutit soojendust või arutelu. (Kui sa ei valinud ringi või käid tantsimas laupäeviti: Liisi sünnipäev on neljapäeval kell 19.00–22.00 ja sa lubasid tuua tordi.) Kuhu sa lähed? Kes sind asendab? Kuula kõigepealt Arturit.',
});
const artur18 = voiceChat('018_d_artur', L18, 'Artur saatis häälsõnumi.', 'Artur', 'A', 'artur-18.mp3', 17, ARTUR_18,
  'Mida Artur teeb? Mis kell tal kaubik on? Miks ta just sind vajab?', '21:14');
const evening18 = block('018_d_evening', 'text', 'white', '', {
  heading: 'Minu õhtu',
  text: [
    `**Ring:** ${EVENING.D.what} ${EVENING.D.day} ${EVENING.D.start}–${EVENING.D.end} · ${EVENING.K.what} ${EVENING.K.day} ${EVENING.K.start}–${EVENING.K.end} · ${EVENING.R.what} ${EVENING.R.day} ${EVENING.R.start}–${EVENING.R.end}. Vaata oma märkmetest, milline on sinu oma.`,
    `**Kui sa ringi ei valinud või käid tantsimas laupäeviti:** Arturi kolimine on ${EVENING.O.day}; samal õhtul kell ${EVENING.O.start}–${EVENING.O.end} on sõbra Liisi sünnipäev, sa lubasid tuua tordi.`,
    `**Arturi juurde:** ${ARTUR.way} minutit.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const fit18 = purpose(teach(halfOf(B.planning('018_d_fit', 'Mida ma kaotan, mida võidan?',
  'Arutage paaris või õpetajaga: mis juhtub, kui lähed ringi (või Liisi sünnipäevale)? Mis juhtub, kui lähed Arturi juurde? Siis kirjuta.',
  ['Kui lähen ringi / Liisi sünnipäevale: …', 'Kui lähen Arturi juurde: …', 'Kes võiks mind asendada?'], 1)),
'Один на один: обсуждаете вы с учеником. Ученик видит, что в обоих случаях кто-то должен его заменить или он должен предупредить.'),
'Õpilane näeb, et iga valik vajab asendajat ja teadet.');
const fitHelp18 = help('018_d_help', [
  'Mis kell lõpeb sinu ring (või Liisi sünnipäev)? Mis kell algab Arturi kolimine?',
  'Kui sa ringi (või Liisi juurde) ei lähe: kes toob kohvi ja juhatab soojenduse või toob tordi?',
  'Kui sa Arturi juurde ei lähe: kes veel saaks aidata?',
], 'half');
const first18 = purpose(block('018_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kuhu sa praegu läheksid? (Hiljem võid muuta.)',
  options: [{ id: 'R', label: 'R · Lähen ringi (või Liisi sünnipäevale)' }, { id: 'A', label: 'A · Lähen Arturi juurde' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus; tunni teine pool näitab, mida asendaja ja uudis muudavad.');
const notice18 = block('018_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Kahjuks ma **ei saa** neljapäeval tulla, **sest** aitan vennal kolida.',
    '2) Mind **asendab** Mari: tema toob kohvi.',
    '3) Kas me võiksime kohtumise **edasi lükata**?',
    '4) Kui on küsimusi, **helistage** mulle numbril 5555 0000.',
    'Millises lauses on põhjus? Kes teeb sinu töö? Mida tähendab „edasi lükata”? Kuidas pakud kontakti?',
  ].join('\n'),
}, 'half');
const rule18 = block('018_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Teade puudumisest — 4 punkti: **miks** (sest …), **millal** (neljapäeval, 15. jaanuaril), **kes asendab** (mind asendab …), **kuidas ühendust võtta** (helista / kirjuta …).',
    'Ühendverbid: **ära jätma** (ei toimu), **edasi lükkama** (hilisemaks), **tagasi helistama**, **kokku leppima**.',
    'Vene keeles: *отменить · перенести · перезвонить · договориться · меня заменит*',
  ],
}, 'half');
const mine18 = purpose(B.planning('018_d_mine', 'Minu laused.', 'Kirjuta kolm lauset: põhjus, kes asendab ja kuidas sinuga ühendust saab.', ['Kahjuks ma ei saa …, sest …', 'Mind asendab …', 'Kui …, helista / kirjuta …'], 1),
  'Need laused läheb õpilane kasutama kõnes Mariga ja teates.');
const points18 = purpose(B.choice('018_p_points', 'Mis on puudu?',
  'Loe viis teadet. Vali, mis on igast teatest puudu või kas kõik vajalik on olemas.', [
    ['„Tere! Kahjuks ma ei saa teisipäeval tulla, sest olen haige. Mind asendab Oleg. Aitäh!” — mis on puudu?', 'kuidas minuga ühendust võtta', 'miks ma ei tule', 'kes mind asendab'],
    ['„Tere! Ma ei saa homme tulla. Mind asendab Mari. Kui on küsimusi, kirjutage mulle.” — mis on puudu?', 'miks ma ei tule', 'kes mind asendab', 'kuidas minuga ühendust võtta'],
    ['„Tere! Kahjuks ma ei saa tulla, sest mu laps on haige. Mind asendab Kadri. Küsimuste korral helistage mulle.” — mis on puudu?', 'millal ma ei tule', 'kes mind asendab', 'miks ma ei tule'],
    ['„Tere! Kahjuks ma ei saa reedel kell 10 tulla, sest olen arsti juures. Helistage mulle: 5555 0001.” — mis on puudu?', 'kes mind asendab', 'millal ma ei tule', 'kuidas minuga ühendust võtta'],
    ['„Tere! Ma ei saa neljapäeval tulla, sest olen Tartus. Mind asendab Oleg. Kirjutage mulle e-posti teel.” — kas midagi on puudu?', 'ei ole midagi puudu', 'miks ma ei tule', 'kes mind asendab'],
  ]), 'Harno kirjutamine 1 strateegia: teates peavad olema kõik ülesande 4 punkti — õpilane õpib neid kontrollima.');
const call18 = stage(purpose(teach(block('018_p_call', 'infogap', 'white', 'g_use', {
  title: 'Küsi Marilt, kas ta saab sind asendada.',
  instruction: 'Õpetaja annab ühele teist Mari kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Mari. Seejärel vahetage rollid: teine palub Olegil Arturit aidata.',
  roleA: 'Helista Marile (ta käib samas ringis; kui käid tantsimas laupäeviti või ei valinud ringi, läheb Mari ka Liisi sünnipäevale). Selgita, miks sa ei saa tulla. Küsi: **kas ta saaks kohvi tuua ja soojenduse juhatada (või tordi tuua)**, **mida ta selleks vajab**, **mis ajaks**, **mida ta sinult vastu tahab**. Leppige kokku ja korda kokkulepet.',
  roleB: `Sa oled Mari. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** sa saad küll asendada. Aga soojenduse või arutelu juhatamiseks vajad juhendit: saada see hiljemalt **${MARI_B.by}**. Kohvi tood hea meelega, aga raha kohvi ja küpsiste eest (8 €) maksab sulle ringi kassa — palu, et õpilane teataks sellest ringi õpetajale. Kui helistaja palub tordi tuua: tood, aga tordi raha (${euro(MARI_B.cake)}) annab ta sulle hiljemalt sünnipäeva hommikul. Vastu tahad, et helistaja asendaks sind **${MARI_B.back}**.\n\n**Rollivahetus (Oleg ja Artur):** Oleg saab aidata alles kella 19-st. Tal on auto, aga ta ei saa raskeid asju tõsta (selg on haige). Ta küsib, mis korrusele kolitakse.`,
  foundPrompt: 'Mida sa Marilt teada said? (mida vajab, mis ajaks, mida tahab vastu)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Mari vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик звонит, вы — Мари по карточке B. Срок, деньги через кассу и «замени меня в феврале» — только если спросили.'),
'Infolünk: asendamise tingimused selguvad ainult küsides; need lähevad teatesse.'), 5, 30, 'Kasuta', 'explain');
const twist18 = block('018_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Artur kirjutas.',
  lockText: 'Ava alles pärast kõnet Mariga.',
  from: 'Artur',
  text: `„Kaubik tuleb hiljem: saan selle alles **kell ${ARTUR.late}**, kolime kella ${ARTUR.lateEnd.replace('.00', '')}-ni.” Kas sinu plaan muutub?`,
});
const choice18 = purpose(block('018_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu õhtu.',
  instruction: 'Arvesta kõne ja uudisega. Mida sa teed?',
  options: [
    { id: 'R', label: 'R · Lähen ringi (või Liisi sünnipäevale)' },
    { id: 'A', label: 'A · Lähen Arturi juurde' },
    { id: 'M', label: 'M · Teen mõlemat' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 2–3 lauset: kuhu lähed ja mis kell, kes sind asendab või kes aitab Arturit ja kellele pead kirjutama. Kui teed mõlemat: kas palud Maril ikka asendada või ütled talle, et ei ole vaja? Kas sinu lubadus Marile jääb alles?',
  minWords: 25, carry: 'ohtu', carryLabel: 'Minu õhtu: kes asendab',
}), 'Õpilane otsustab uue aja järgi; põhjendatud jäämine esimese valiku juurde on samuti hea.');
const note18 = purpose(teach(B.examWriting('018_p_note', 'Kirjuta teade.',
  'Kirjuta teade sellele, kelle juurde sa ei lähe (või kellele hilined). Kui jõuad mõlemasse kohta, kirjuta Arturile, miks nüüd jõuad ja mis kell tuled. Umbes 50 sõna.', 'teade', {
    situation: 'Sinu õhtuplaan on muutunud. Kirjuta ringi õpetajale, Liisile või Arturile. Kui teed mõlemat: kirjuta Arturile, miks nüüd jõuad, mis kell tuled, kes veel aitab ja kuidas sinuga ühendust saab.',
    points: ['miks sa ei tule, hilined või nüüd jõuad', 'millal see on (mis kell tuled)', 'kes sind asendab või aitab või miks asendajat pole vaja', 'kuidas sinuga ühendust saab'],
    words: [40, 60], opening: 'Tere!', closing: '',
  }), 'Harno W1: все 4 пункта должны быть. «M · mõlemat» пишет Артуру, во сколько придёт и кто поможет до этого. Сверьте условия Мари (до воскресенья 20.00, касса 8 €).'),
'Harno kirjutamine 1: teade nelja punktiga, mis tuleb tunni otsusest.');
const analyse18 = stage(purpose(block('018_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vabandus on parem?',
  instruction: 'Kaks inimest ei saa minna sõbra sünnipäevale. Kumb sõnum on parem ja miks?',
  options: [
    { id: '1', label: '„Ei saa tulla. Sorry.”' },
    { id: '2', label: '„Palju õnne! Kahjuks ma ei saa laupäeval tulla, sest olen Tartus. Kas me võiksime pühapäeval koos kohvi juua? Helistan sulle homme.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb vabanduse heaks? Kirjuta oma teatest üks parem lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea vabanduse osi (põhjus, uus ettepanek, kontakt) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const boss18 = block('018_p_boss', 'text', 'white', '', {
  heading: 'Uus olukord: ülemus helistab',
  text: `Sa töötad poes. Reedel kell 8 õhtul helistab ülemus: „Homme hommikul kell 9 on vaja inventuuri teha. Kas saad tulla?” Sul on laupäeva hommikul kell 10 hambaarst. Kolleeg Liina on laupäeval vaba.\n\n*${NOTE}*`,
}, 'half');
const bossTalk18 = purpose(teach({ ...B.speaking('018_p_boss_talk', 'Vasta ülemusele.',
  'Räägi 1–2 minutit, ilma paberita: kas saad tulla, miks ei saa või mis kell saad, kes võiks asendada ja kuidas jääd ühendusse.',
  ['Kas saan?', 'Kes asendab?', 'Kuidas ühendust?'], [60, 120]), inLesson: true, width: 'half', span: 6 },
'Вы — начальник; на 40-й секунде: «Inventuur kestab kella 14-ni.» Принять: прийти после стоматолога (около 11), предложить Лийну, перезвонить.'),
'Ülekanne tunnis: sama 4 punkti suuliselt, teine inimene.');
const crit18 = criteria('018_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga asendajata või ajata.', d2: 'Otsus on põhjendatud ajaga ja kes asendab (ka „teen mõlemat”, kui selgitan, miks asendust pole vaja).' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue ajaga.', d1: 'Märkasin, aga ei arvutanud, kas jõuan.', d2: 'Arvutasin, kas jõuan, ja muutsin plaani või selgitasin, miks jään endise juurde.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Marilt.', d1: 'Küsisin, aga ei leppinud tingimustes kokku.', d2: 'Küsisin tingimused (mis ajaks, mida vastu) ja kordasin kokkulepet.' },
  { name: 'Keel', d0: 'Teates on 0–1 punkti neljast.', d1: 'Teates on 2–3 punkti.', d2: 'Selgitasin põhjust, märkisin aja, kirjutasin, kes aitab või miks asendajat pole vaja, ja ütlesin, kuidas minuga ühendust saab (nt „Kirjuta mulle”).' },
]);
const desk18 = answersAtHome('018_t_desk', 'Mari vastused', [
  `Mari saab asendada. Juhendi soojenduse või arutelu jaoks peab saatma hiljemalt ${MARI_B.by}. Tordi toob ta ka, raha (${euro(MARI_B.cake)}) hiljemalt sünnipäeva hommikul. Vastu: asenda Marit ${MARI_B.back}.`,
  'Kohvi ja küpsised (8 €) maksab ringi kassa — sellest tuleb ringi õpetajale teada anda.',
  `Uudis (loe pärast kõnet): kaubik tuleb kell ${ARTUR.late}, kolimine kuni ${ARTUR.lateEnd}.`,
  `Kas jõuan mõlemale (ringi lõpp + ${ARTUR.way} min)? Pärast uudist: ${lateLine('parast')}. L/O (Liisi sünnipäev kell 19.00–22.00): kui jääd lõpuni, jõuad kell 22.20 (hilined 110 min); kui lähed kell 20.10 ära, jõuad kell 20.30.`,
  'Rollivahetus (Oleg): saab aidata alles kella 19-st, tal on auto, aga ta ei tõsta raskeid asju; küsib, mis korrusele.',
]);
const helgi18 = block('018_t_helgi', 'text', 'white', '', {
  heading: 'Uus olukord: naaber Helgi',
  text: 'Sa lubasid naaber Helgile, et viid ta reedel kell 15 perearsti juurde. Nüüd selgus, et sul on reedel kell 14–16 tööl koosolek. Helgi poeg Andres on reedel vaba, tema telefon on 5555 1234.',
}, 'half');
const note18home = purpose(teach(halfOf(B.examWriting('018_t_note', 'Teade Helgile.',
  'Kirjuta Helgile teade, umbes 50 sõna.', 'teade', {
    situation: 'Sa ei saa Helgit reedel perearsti juurde viia.',
    points: ['miks sa ei saa', 'mis päeval ja kell', 'kes võiks sind asendada', 'kuidas sinuga ühendust saab'],
    words: [40, 60], opening: 'Tere, Helgi!', closing: '',
  })), 'Проверьте все 4 пункта и вежливость (Teie или sina — оба допустимы, но одинаково по всему тексту).'),
'Kodune W1: uus inimene ja uus põhjus, ilma näidiseta.');
const voice18 = purpose(halfOf(B.speaking('018_t_voice', 'Häälsõnum Arturile.',
  'Vasta Arturile 60–90 sekundiga: kas tuled, mis kell, kes veel aitab ja mida kaasa võtad.',
  ['Kas tulen?', 'Mis kell?', 'Kes veel?'], [60, 90], 'Kahjuks … · Ma jõuan kell … · Oleg võiks …')),
'Õpilane annab oma otsuse edasi; ka „ei tule” on aus vastus.');
const TEACHER_PAGE_18 = {
  goal: 'Конфликт вечера: кружок из урока 17 и переезд Артура. Найти замену (звонок Мари, карточка B), учесть новость (фургон позже), решить и написать заметку на ~50 слов со всеми 4 пунктами (Harno W1). Ühendverbid ära jätma, edasi lükkama, tagasi helistama; põhjus sest.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос Артура и «Minu õhtu» → станция 4 («Mis on puudu?») → станция 5: звонок Мари → новость → «Minu õhtu» + заметка + полоса. Märka — подсказкой; анализ и начальник — дома.',
  hook: 'Без подсказки: «Millal sa viimati pidid kellelegi ütlema „kahjuks ma ei saa”?»',
  plan: [
    '0–7: Meenuta — кружок, день и время из урока 17 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → голос Артура и «Minu õhtu» → обсуждение → таблица → первый выбор.',
    '22–30: Märka — заметка из 4 пунктов, ära jätma / edasi lükkama; правило по кнопке; три своих фразы.',
    '30–42: Harjuta — «Mis on puudu?» (стратегия W1).',
    '42–72: Kasuta — звонок Мари по карточке B → новость → «Minu õhtu» → заметка ~50 слов → полоса.',
    '72–80: Analüüsi — какое извинение лучше → своя фраза.',
    '80–90: Kontrolli — начальник, 1–2 минуты без бумаги → самооценка. Дом: заметка Хельги, голосовое Артуру.',
  ],
  sources: [
    '«Mis on puudu?»: 1 — kuidas ühendust võtta; 2 — miks; 3 — millal; 4 — kes asendab; 5 — ничего (все 4 пункта есть).',
    `Успеваю ли на оба (конец кружка + ${ARTUR.way} мин)? До новости (Артур с ${ARTUR.start}): ${lateLine('enne')}. После новости (фургон в ${ARTUR.late}): ${lateLine('parast')}. Ветки L (суббота) и O: конфликт — день рождения Лийси в четверг 19.00–22.00; остаться до конца — 22.20, опоздание; уйти в 20.10 — успеть к 20.30. Принимать оба обоснованных ответа.`,
    `Мари (если спросил): инструкцию прислать до ${MARI_B.by} (в 20.00 ещё можно, 20.01 — поздно); 8 € за кофе платит касса кружка — сообщить учителю кружка; взамен заменить Мари ${MARI_B.back}. Не спросил — в заметке нет срока: «Suhtlus» максимум 1.`,
    'Все ветки: R (кружок) — заметка Артуру (почему, когда, кто поможет: Олег с 19.00, связь). A (Артур) — заметка учителю кружка (почему, дата, меня заменяет Мари, связь). M (оба, после новости) — заметка Артуру: приду в … , до этого помогает Олег. L и O: конфликт — день рождения Лийси, та же логика (торт приносит Мари, деньги до утра). M без опоздания: заметка Артуру — почему теперь успеваю, во сколько, кто ещё помогает (Олег не поднимает тяжёлое — для дивана нужен ещё один человек), связь. Сильный ответ: M после новости с расчётом времени.',
    'Начальник: прийти после стоматолога (~11) или предложить Лийну, сказать, как связаться.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Мари (карточка в ключе), потом смена ролей: Олег и Артур. Один на один: вы — Мари. Группа 3–4: Мари + два звонящих + наблюдатель отмечает 4 пункта.',
  errors: [
    '«Ma ei saa tulla, sest ma aitan vend» — aitan venda (osastav).',
    '«Mind asendab Marit» — mind asendab Mari (alus nimetavas).',
    '«Lükkame edasi kohtumist» — lükkame kohtumise edasi (täissihitis).',
    'Заметка без контакта — спросите «Kuidas sinuga ühendust saab?»',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_18 + '»',
    'Карточка B — в ключе у «Küsi Marilt». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 19 „Hoovitalgud” — agree the courtyard day with a neighbour (Harno S1b); final: negotiate ===============
const L19 = 'b1v7-019';
const TALGUD = { day: 'laupäeval, 7. veebruaril', start: '10.00', end: '14.00', budget: 40 };
const IDEAS = {
  G: { name: 'grill ja vorstid', cost: 25 },
  L: { name: 'lilled peenrasse', cost: 30 },
  M: { name: 'mängud lastele', cost: 10 },
  K: { name: 'kohv ja saiakesed', cost: 15 },
  P: { name: 'prügikotid ja kindad', cost: 12 },
};
// three ready packages to compare in Harjuta; Helgi's card B: she has a grill at home → G costs only the sausages
const PACKS = { 1: ['G', 'K'], 2: ['L', 'P'], 3: ['M', 'K', 'P'] };
const HELGI_B = { from: '12.00', grillOwn: 12 };
const packCost = (ids, grill = IDEAS.G.cost) => ids.reduce((s, id) => s + (id === 'G' ? grill : IDEAS[id].cost), 0);
const ROWS19 = branchTable(PACKS, { tavaline: { grill: IDEAS.G.cost }, helgi: { grill: HELGI_B.grillOwn } },
  (ids, s) => ({ cost: packCost(ids, s.grill), left: TALGUD.budget - packCost(ids, s.grill) }));
const PACK_IDS = Object.keys(PACKS);

const MARGUS_19 = 'Tere, head naabrid! Siin Margus, korteriühistu esimees. Seitsmendal veebruaril, laupäeval, on meie maja hoovitalgud kella kümnest kaheni. Ühistu annab selleks nelikümmend eurot. Palun leppige naabriga kokku, mida te teete ja mida ostate, ja andke mulle reedeks teada. Aitäh!';

const recall19 = purpose(B.planning('019_d_recall', 'Minu õhtu ja minu lubadus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Kuhu ma läksin (ring, Liisi sünnipäev, Artur, mõlemad)?', 'Kes mind asendas või kes Arturit aitas?', 'Mida ma kellelegi lubasin?'], 1),
  'Tunni 18 otsus ja lubadus (nt asendan Marit veebruaris) on tänase nädalaplaani osa.');
const missed19 = missed('019', 18, 'Näide: läksid Arturile appi. Mari asendas sind ringis. Lubasid teda vajaduse korral veebruaris asendada.');
const goal19 = block('019_d_goal', 'text', 'white', '', {
  heading: 'Hoovitalgud',
  text: `Sinu maja korraldab ${TALGUD.day} kell ${TALGUD.start}–${TALGUD.end} hoovitalgud. Sina ja naaber peate kokku leppima, mida teete ja mida ostate ${euro(TALGUD.budget)} eest. Harno suulises eksamis on see ülesanne: jõuda kokkuleppele. Kuula kõigepealt esimeest.`,
});
const margus19 = voiceChat('019_d_margus', L19, 'Esimees Margus saatis häälsõnumi.', 'Margus', 'M', 'margus-19.mp3', 21, MARGUS_19,
  'Millal on talgud? Palju raha ühistu annab? Mida tuleb teha ja mis ajaks?', '09:30');
// brief: a courtyard of a Soviet-era block in early February: wet grass, a sandbox, an old bench, empty flower beds;
// function: the learner sees what needs doing (beds empty, bench, sandbox) and picks ideas that fit this yard
const yard19 = photo(L19, '019_d_yard', 'yard.webp', 'Kortermaja hoov talvel: tühjad peenrad, vana pink, liivakast, märg muru.', 'Meie hoov praegu.');
const ideas19 = block('019_d_ideas', 'text', 'white', '', {
  heading: 'Ideed ja hinnad',
  text: [
    ...Object.entries(IDEAS).map(([id, i]) => `**${id} · ${i.name}** — ${euro(i.cost)}`),
    `**Paketid:** ${PACK_IDS.map((k) => `${k} = ${PACKS[k].join(' + ')}`).join(' · ')}.`,
    `Ühistu annab **${euro(TALGUD.budget)}**. *${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const fit19 = purpose(teach(halfOf(B.planning('019_d_fit', 'Mis on meie hoovile kõige tähtsam?',
  'Arutage paaris või õpetajaga, mis on hoovile kõige vajalikum ja miks. Siis kirjuta.',
  ['Kõige tähtsam: …, sest …', 'Ei ole nii tähtis: …, sest …', 'Mida küsin naabrilt?'], 1)),
'Один на один: обсуждаете вы с учеником. Нужна причина к каждому выбору — это язык S1b.'),
'Õpilane põhjendab ideid hoovi ja inimeste järgi; viimane rida valmistab ette läbirääkimise.');
const fitHelp19 = help('019_d_help', [
  `Kas kõik ideed mahuvad ${euro(TALGUD.budget)} sisse?`,
  'Mis on hoovis praegu halvasti (pildi järgi)?',
  'Esimees tahab teada: mida teete ja mida ostate. Mida pead selleks naabrilt küsima?',
], 'half');
const first19 = purpose(block('019_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Millise paketi sa praegu valiksid? (Hiljem võid muuta.)',
  options: PACK_IDS.map((k) => ({ id: k, label: `${k} · ${PACKS[k].map((id) => IDEAS[id].name).join(' + ')}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus; läbirääkimine naabriga võib seda muuta.');
const notice19 = block('019_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Minu arvates **võiksime** osta lilli, **sest** peenrad on tühjad.',
    '2) Ma **ei ole** päris **nõus**: lastele on mängud tähtsamad.',
    '3) Hea küll, **teeme nii**: sina ostad kohvi, mina toon kindad.',
    '4) **Lepime kokku, et** alustame kell 10 ja lõpetame kell 14.',
    'Kus on arvamus, kus vastuväide, kus kompromiss, kus kokkulepe?',
  ].join('\n'),
}, 'half');
const rule19 = block('019_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Arvamus: **Minu arvates …, sest …** · Vastuväide: **Ma ei ole päris nõus, sest …**',
    'Kompromiss: **Hea küll, teeme nii: …** · **Aga kui me …?**',
    'Kokkulepe (Harno: ülesanne on tehtud ainult kokkuleppega): **Lepime kokku, et …** + kes, mida, mis kell.',
    'Vene keeles: *по-моему · я не совсем согласен · ладно, давай так · договорились, что …*',
  ],
}, 'half');
const mine19 = purpose(B.planning('019_d_mine', 'Minu laused.', 'Kirjuta kolm lauset naabrile: arvamus, vastuväide ja kokkulepe.', ['Minu arvates …, sest …', 'Ma ei ole päris nõus …', 'Lepime kokku, et …'], 1),
  'Need laused kasutab õpilane läbirääkimises.');
const calc19 = purpose(block('019_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Kas raha jätkub?',
  instruction: `Arvuta iga paketi hind ja palju jääb ${euro(TALGUD.budget)}-st alles. Kui hind on suurem, tuleb miinus.`,
  columns: PACK_IDS,
  rows: Object.keys(IDEAS).map((id) => ({ label: `${id} · ${IDEAS[id].name}`, values: PACK_IDS.map((k) => (PACKS[k].includes(id) ? IDEAS[id].cost : null)), unit: '€' })),
  ask: [
    { key: 'cost', label: 'Pakett kokku', answers: PACK_IDS.map((k) => byBranch(ROWS19, 'cost', { scenario: 'tavaline' })[k]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: PACK_IDS.map((k) => byBranch(ROWS19, 'left', { scenario: 'tavaline' })[k]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, mis mahub eelarvesse; naabri info muudab ühe hinna.');
const calcHelp19 = help('019_p_help', ['1: 25 + 15.', '2: 30 + 12 — kas see on rohkem kui 40?', `Alles jääb: ${TALGUD.budget} − pakett.`]);
const talk19 = stage(purpose(teach(block('019_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Leppige naabriga kokku.',
  instruction: 'Rääkige 3–4 minutit. Õpetaja annab ühele teist naabri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja naaber. Lõpus öelge koos: „Lepime kokku, et …”',
  roleA: `Sa räägid naabriga hoovitalgutest. Ütle oma arvamus ja põhjus. Küsi naabrilt: **mis kell ta saab tulla**, **mida ta teha saab ja mida mitte**, **kas tal on kodus midagi, mida saab kasutada**. Leppige kokku: mida teete, mida ostate (kuni ${euro(TALGUD.budget)}), kes mida toob ja mis kell. Kui sul endal on laupäeval muud (nt tantsutund), ütle see. Seejärel vahetage rollid. Nüüd on naaber Peeter.`,
  roleB: `Sa oled naaber Helgi. Ütle ainult seda, mida küsitakse, aga ütle oma arvamus.\n\n**Kaart B:** sa saad tulla alles **kella ${HELGI_B.from.replace('.00', '')}-st** (hommikul on lapselaps külas). Sul on selg haige: reha ja kotte sa ei tõsta, aga kohvi keeta ja lastega mängida saad. **Sul on kodus grill** — siis maksavad ainult vorstid, ${euro(HELGI_B.grillOwn)}. Sinu arvates on lastele midagi vaja, sest majas elab palju peresid. Kui naaber ei põhjenda, ütle: „Miks sa nii arvad?”\n\n**Rollivahetus:** nüüd on naaber Peeter. Ta saab tulla kogu aeg, tal on auto ja ta viib prügi ära. Ta tahab lilli, sest „kevadel on ilus”.`,
  foundPrompt: 'Meie kokkulepe: mida teeme, mida ostame, kes mida toob, mis kell.',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi. Kui õpid üksi, loe naabri vastuseid töölehelt „Kodus”.',
}), 'Harno S1b: оба высказывают мнение и причину, задание выполнено, только если пришли к договорённости («Lepime kokku, et …»). Один на один: вы — Хельги; гриль и «только с 12» — если спросили.'),
'Läbirääkimine kokkuleppeni (Harno suuline osa 1b); naabri info muudab hinda ja aega.'), 5, 30, 'Kasuta', 'negotiate');
// brief: a weather-app style card drawn as a plain sketch: a cloud with heavy rain over the hours 10–12, sun after 12;
// no numbers in the picture (the times are in the text). Function: the learner moves the outdoor tasks.
const twist19 = block('019_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Ilmateade.',
  lockText: 'Ava alles pärast kokkulepet naabriga.',
  from: 'Ilmateade',
  text: 'Laupäeval **kell 10–12 tugev vihm**, pärast kella 12 kuiv ja päike. Kas teie plaan muutub? Mida teete vihma ajal?',
});
const deal19 = purpose(B.planning('019_p_deal', 'Meie kokkulepe Margusele.',
  'Kirjuta kokkulepe üles. Üks rida, üks vastus.', ['Mida teeme?', 'Mida ostame ja palju maksab?', 'Kes mida toob?', 'Mis kell (ka vihma pärast)?', 'Mis ajaks peame Margusele vastama?'], 1),
  'Õpilane vormistab kokkuleppe nii, et Margus saab sellest aru; uudis muudab ainult kellaaega.');
const choice19 = purpose(block('019_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu ülesanne talgutel.',
  instruction: 'Mis on sinu enda ülesanne?',
  options: [
    { id: '1', label: '1 · Koristan ja toon kotid' },
    { id: '2', label: '2 · Ostan asjad' },
    { id: '3', label: '3 · Mängin lastega' },
    { id: '4', label: '4 · Grill või kohv' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 2–3 lauset: mida teed, mis kell ja miks see sulle sobib (ka kui sul on laupäeval muud).',
  minWords: 20, carry: 'talgud', carryLabel: 'Minu ülesanne talgutel',
}), 'Õpilase enda roll — järgmise tunni kuu plaani osa.');
const analyse19 = stage(purpose(block('019_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb paar jõudis kokkuleppele?',
  instruction: 'Loe kahe paari vestluse lõppu. Kumb täitis ülesande?',
  options: [
    { id: '1', label: '„— Mina tahan lilli. — Mina mänge. — No eks näeme.”' },
    { id: '2', label: '„— Lilled on kallid. — Hea küll, siis võtame mängud ja kohvi. — Lepime kokku: mina ostan kohvi, sina tood mängud, alustame kell 12.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis näitab, et kokkulepe on olemas? Kirjuta oma kokkuleppe lause.', minWords: 12, carry: '',
}), 'Õpilane näeb Harno S1b nõuet: ilma kokkuleppeta ülesanne ei ole tehtud.'), 6, 18, 'Analüüsi ja kontrolli');
const gift19 = block('019_p_gift', 'text', 'white', '', {
  heading: 'Uus olukord: kingitus kolleegile',
  text: `Kolleeg Tiina läheb pensionile. Teil on kingituse jaoks **25 €**. Ideed: lilled (15 €), raamat (20 €), kontserdipilet (25 €), tort (12 €). Tiina armastab aeda ja muusikat.\n\n*${NOTE}*`,
}, 'half');
const giftTalk19 = purpose(teach({ ...B.speaking('019_p_gift_talk', 'Leppige õpetajaga kokku.',
  'Rääkige 2 minutit, ilma paberita: mida ostate, miks ja palju maksab. Lõpus öelge: „Lepime kokku, et …”',
  ['Minu arvates …', 'Ma ei ole päris nõus …', 'Lepime kokku, et …'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — коллега, сначала не соглашайтесь («Raamat on igav»). Принять любую договорённость ≤ 25 € с причиной; без «Lepime kokku» — задание не выполнено.'),
'Ülekanne tunnis: sama oskus, teised inimesed ja raha.');
const crit19 = criteria('019_p_criteria', [
  { name: 'Otsus', d0: 'Kokkulepet ei ole.', d1: 'Kokkulepe on, aga ilma hinna või ajata.', d2: 'Kokkulepe on selge: mida, kes, mis kell ja palju maksab (≤ 40 €).' },
  { name: 'Uus info', d0: 'Ma ei arvestanud vihmaga.', d1: 'Märkasin, aga aeg jäi samaks ilma põhjuseta.', d2: 'Muutsime aega või ülesandeid või selgitasime, miks plaan ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud naabrilt.', d1: 'Küsisin, aga ei kasutanud vastust.', d2: 'Küsisin aja, võimaluse ja kodus olevate asjade kohta ning kasutasin vastust.' },
  { name: 'Keel', d0: 'Arvamust ei ole.', d1: 'Arvamus on, põhjus puudub.', d2: 'Arvamus + põhjus, vastuväide või kompromiss ja „Lepime kokku, et …”.' },
]);
const desk19 = answersAtHome('019_t_desk', 'Naabri vastused', [
  `Helgi saab tulla kella ${HELGI_B.from.replace('.00', '')}-st. Reha ja kotte ta ei tõsta, kohvi ja lastega mängud sobivad.`,
  `Helgil on kodus grill: grill ja vorstid maksavad siis ainult ${euro(HELGI_B.grillOwn)}.`,
  `Paketid tavahinnaga: ${keyLine(ROWS19, 'cost', { scenario: 'tavaline' })} (alles ${keyLine(ROWS19, 'left', { scenario: 'tavaline' })}). Helgi grilliga: ${keyLine(ROWS19, 'cost', { scenario: 'helgi' })} (alles ${keyLine(ROWS19, 'left', { scenario: 'helgi' })}).`,
  'Uudis (loe pärast kokkulepet): laupäeval kell 10–12 tugev vihm, pärast kella 12 kuiv.',
  'Rollivahetus (Peeter): saab tulla kogu aeg, tal on auto, viib prügi ära, tahab lilli.',
]);
const mail19 = purpose(teach(B.writing('019_t_mail', 'Kiri Margusele.',
  'Kirjuta esimees Margusele 4–6 lauset: mida te naabriga kokku leppisite, mida ostate ja palju see maksab, kes mida teeb ja mis kell.',
  [4, 6], ['Lepime kokku', 'ostame', 'kell', 'sest'], 2),
'Проверьте: договорённость с ценой ≤ 40 €, время с учётом дождя, кто что делает.'),
'Õpilane annab kokkuleppe edasi kirjalikult.');
const voice19 = purpose({ ...B.speaking('019_t_voice', 'Häälsõnum naabrile.',
  'Tuleta naabrile 60–90 sekundiga meelde, milles kokku leppisite: mis kell, mida keegi toob ja mida teete vihma korral.',
  ['Mis kell?', 'Kes mida toob?', 'Kui sajab?'], [60, 90], 'Nagu kokku leppisime, … · Kui sajab, siis …') },
'Õpilane kordab kokkulepet suuliselt teisele inimesele.');
const TEACHER_PAGE_19 = {
  goal: 'Договориться с соседом о субботнике (Harno S1b): мнение + причина, возражение, компромисс и явная договорённость «Lepime kokku, et …»; бюджет 40 €, карточка B (сосед), новость о дожде, своя роль на субботнике.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос Маргуса, фото, идеи → станция 4 (расчёт) → станция 5: переговоры → новость → «Meie kokkulepe» + своя роль + полоса. Märka — подсказкой; анализ и подарок — дома.',
  hook: 'Без подсказки: «Kas sinu majas on talgud või ühised üritused? Mida seal tehakse?»',
  plan: [
    '0–7: Meenuta — свой вечер из урока 18 и обещание по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → голос Маргуса → фото двора и идеи → обсуждение → таблица → первый выбор.',
    '22–30: Märka — мнение / возражение / компромисс / договорённость; правило по кнопке; три своих фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — переговоры 3–4 мин по карточке B → новость о дожде → «Meie kokkulepe Margusele» → своя роль → полоса.',
    '72–80: Analüüsi — какая пара пришла к договорённости → своя фраза.',
    '80–90: Kontrolli — подарок коллеге, 2 минуты без бумаги → самооценка. Дом: письмо Маргусу, голосовое соседу.',
  ],
  sources: [
    `Расчёт (обычные цены): ${keyLine(ROWS19, 'cost', { scenario: 'tavaline' })}; остаток из ${TALGUD.budget} €: ${keyLine(ROWS19, 'left', { scenario: 'tavaline' })} (2 не помещается).`,
    `С грилем Хельги (если спросил «Kas sul on kodus midagi?»): ${keyLine(ROWS19, 'cost', { scenario: 'helgi' })}; остаток ${keyLine(ROWS19, 'left', { scenario: 'helgi' })}. Тогда помещается и 1 + игры (12 + 15 + 10 = 37 €).`,
    `Хельги приходит только с ${HELGI_B.from}: её задачи (кофе, дети) — после 12. Дождь 10–12: уборку двора перенести на 12–14, до 12 — закупка, подготовка в подъезде, или начать в 12. Решение «начинаем в 10 под навесом» с причиной — тоже 2 в «Uus info».`,
    'Ученик с субботней группой танцев (11.00–12.30): его участие — 10.00–10.40 или 12.50–14.00, это нужно сказать соседу; принимать.',
    'Сильный ответ: договорённость ≤ 40 € с причиной, кто что приносит, время после дождя, повторение «Lepime kokku». Без договорённости — «Otsus» 0 (как в Harno).',
    'Подарок: ≤ 25 € — например, книга о саде (20 €) или билет на концерт (25 €); цветы + торт = 27 € — не помещается.',
  ].join('\n'),
  groups: 'Пара: A и B — соседи (карточка B в ключе), потом смена ролей: Пеэтер. Один на один: вы — Хельги. Группа 3–4: два соседа + Маргус + наблюдатель отмечает «Lepime kokku».',
  errors: [
    '«Ma olen ei nõus» — ma ei ole nõus.',
    '«Me ostame lilled peenrale» — lilli peenrasse (osastav mitmus; kuhu?).',
    '«Lepime kokku, et me teeme» — можно, но лучше конкретно: …, et alustame kell 12.',
    'Мнение без причины — спросите «Miks sa nii arvad?»',
  ],
  notes: [
    'Голос Маргуса (текст): «' + MARGUS_19 + '»',
    'Карточка B — в ключе у «Leppige naabriga kokku». Новость — после договорённости.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 20 „Minu kuu plaan” — the module's defence and the four-skill check; final: plan ========================
const L20 = 'b1v7-020';
const GIFT = 4; // my share of the joint birthday present for Kadri in February, the same for every branch
const FEB_LESS = 30; // the news: only 30 € for free time in February
// the ring's card B: the hall is closed 9.–22. February (2 of 4 lessons); make-up in March or money back for 2 lessons
const HALL = { closed: '9.–22. veebruarini', lost: 2, of: 4, makeup: 'märtsis pühapäeviti kell 12.00–13.30' };
const FEB = {
  D: { month: COURSES.D.month },
  'D paar': { month: pairPrice(COURSES.D.month) },
  'L (laupäev)': { month: EVA_B.satMonth },
  'L paar': { month: pairPrice(EVA_B.satMonth) },
  K: { month: COURSES.K.month },
  R: { month: 0 },
  O: { month: 0 },
};
const refund = (m) => Math.round((m * HALL.lost / HALL.of) * 100) / 100;
const ROWS20 = branchTable(FEB, { tavaline: { free: FREE_MONTH, back: 0 }, uudis: { free: FEB_LESS, back: 0 }, tagasi: { free: FEB_LESS, back: 1 } },
  (c, s) => { const cost = c.month + GIFT - (s.back ? refund(c.month) : 0); return { cost, left: s.free - cost }; });
const CALC20 = ['D', 'L (laupäev)', 'K', 'R'];
const PAID20 = ROWS20.filter((r) => FEB[r.branch].month > 0);
const ANNOUNCE_20 = [
  'Esimene teade. Head lugejad! Raamatukogu on vabariigi aastapäeval, kahekümne neljandal veebruaril, ja ka järgmisel päeval suletud. Seepärast kohtub raamatuklubi sel kuul erandina neljapäeval.',
  'Teine teade. Tähelepanu! Alates esmaspäevast sõidab buss number viis õhtuti ainult iga poole tunni tagant. Uue sõiduplaani leiate kodulehelt.',
  'Kolmas teade. Tantsukool Samm teatab: veebruari viimasel laupäeval on kõigile tasuta avatud tund. Registreeruda ei ole vaja, võtke kaasa vahetusjalanõud.',
];

const recall20 = purpose(B.planning('020_d_recall', 'Minu talgud.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Milles me naabriga kokku leppisime?', 'Mis on minu ülesanne ja mis kell?', 'Mis muutus vihma tõttu?'], 1),
  'Tunni 19 kokkulepe on üks rida tänases kuu plaanis.');
const missed20 = missed('020', 19, 'Näide: leppisime naabriga kokku, et ostame kohvi ja mängud lastele (25 €). Minu ülesanne: lastega mängud kell 12–14, sest hommikul sajab.');
const goal20 = block('020_d_goal', 'text', 'white', '', {
  heading: 'Minu veebruar',
  text: `Kadri sünnipäev on laupäeval, 14. veebruaril: kingite talle koos sõpradega, sinu osa on ${euro(GIFT)}. Täna teed oma veebruari plaani ja kaitsed seda. Kõigepealt kuulad ja loed teateid, mis muudavad plaani. Siis küsid oma ringist puuduva info, saad uudise, muudad plaani ja teatad sellest Kadrile.`,
});
const listen20 = purpose(B.examListen('020_d_listen', 'Kuula kolme teadet.',
  'Kuula kaks korda. Vali õige vastus.', 'choice', ANNOUNCE_20, [
    ['Millal kohtub raamatuklubi veebruaris?', 'neljapäeval', 'kolmapäeval', 'kahekümne neljandal veebruaril'],
    ['Mis muutub bussiga number 5?', 'õhtuti sõidab see iga poole tunni tagant', 'see ei sõida enam õhtuti', 'see sõidab iga 15 minuti tagant'],
    ['Mida tuleb tasuta tunniks kaasa võtta?', 'vahetusjalanõud', 'registreerimise kinnitus', 'raha'],
    ['Miks on raamatukogu 24. veebruaril suletud?', 'see on vabariigi aastapäev', 'raamatukogus on remont', 'raamatuklubi ei kohtu'],
    ['Millal on tantsukoolis tasuta avatud tund?', 'veebruari viimasel laupäeval', 'iga laupäev veebruaris', 'veebruari esimesel laupäeval'],
  ]), 'Mooduli kontroll, kuulamine (A2 vorm + B1 lühiteated): kolm teadet, mis muudavad kuu plaani.');
const read20 = purpose(B.adsmatch('020_d_read', 'Loe teateid.',
  'Kes peab mida lugema? Vali igale olukorrale sobiv teade (üks teade võib sobida mitmele).', [
    ['Korteriühistu', ['Veebruaris koristatakse trepikoda teisipäeviti kell 8–10. Palun ärge jätke jalanõusid trepile.']],
    ['Keraamikaring', ['Alates veebruarist on meil uus õpetaja ja tunnid on ruumis 12, teisel korrusel. Esimene tund uue õpetajaga on proovitund.']],
    ['Linna ujula', ['Veebruaris on õhtune ujumine (kell 18–21) pensionäridele ja õpilastele −50 %.']],
  ], [
    ['Oleg tahab teada, mis ruumis keraamikaring veebruaris on.', 'B'],
    ['Helgi jätab oma saapad alati ukse taha trepile.', 'A'],
    ['Kadri on õpilane ja tahab õhtul odavalt ujuma minna.', 'C'],
    ['Mari tahab teada, kas ringis on veebruaris uus õpetaja.', 'B'],
    ['Artur tahab teada, millal trepikoda koristatakse, et ta ei peaks tööle minnes mööda märga treppi kõndima.', 'A'],
  ]), 'Mooduli kontroll, lugemine (Harno B1 lugemine 1: teated ↔ olukorrad).');
const month20 = purpose(teach(B.planning('020_d_month', 'Minu veebruari mustand.',
  'Kirjuta iga nädala kohta, mis sul on (ring, lubadused, talgud, sünnipäev). Arutage paaris või õpetajaga, siis kirjuta.',
  ['1. nädal (2.–8.)', '2. nädal (9.–15.)', '3. nädal (16.–22.)', '4. nädal (23.–28.)'], 1),
  'Один на один: ученик рассказывает вам свой февраль по неделям, вы задаёте один уточняющий вопрос на неделю.'),
  'Esimene kuu plaan: hiljem muudavad seda ringi info ja raha uudis.');
const notice20 = block('020_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Kohvik on **esmaspäeviti** avatud, aga **esmaspäeval, 16. märtsil** on see kinni.',
    '2) Me **jätame** koosoleku **ära** / Me **lükkame** koosoleku aprilli **edasi**.',
    '3) Ma **pean** töötama, aga laupäeval **võin** tulla.',
    '4) Kas me **võiksime** kohtuda **hiljemalt** kell 18?',
    'Mis vahe on „ära jätma” ja „edasi lükkama” vahel? Kus on üks kord, kus iga nädal?',
  ].join('\n'),
}, 'half');
const rule20 = block('020_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**-ti** = iga nädal (esmaspäeviti); **-l** = üks kord (esmaspäeval, 16. märtsil).',
    '**ära jätma** = ei toimu; **edasi lükkama** = toimub hiljem.',
    '**pean** + -ma; **võin / saan** + -da; **võiksime** = pehme ettepanek.',
    'Vene keeles: *по понедельникам · в понедельник 16 марта · отменить · перенести*',
  ],
}, 'half');
const calc20 = purpose(block('020_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju veebruar maksab?',
  instruction: `Kulu = ringi kuutasu + kingitus Kadrile (${euro(GIFT)}). Alles jääb = ${FREE_MONTH} € − kulu. Arvesta praegu tavahinda.`,
  columns: CALC20,
  rows: [
    { label: 'Ringi kuutasu', values: CALC20.map((id) => FEB[id].month), unit: '€' },
    { label: 'Kingitus', values: CALC20.map(() => GIFT), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Kulu veebruaris', answers: CALC20.map((id) => byBranch(ROWS20, 'cost', { scenario: 'tavaline' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC20.map((id) => byBranch(ROWS20, 'left', { scenario: 'tavaline' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab veebruari kulu; ringi info ja uudis muudavad seda.');
const calcHelp20 = help('020_p_help', [`D: 36 + ${GIFT}.`, `Alles jääb: ${FREE_MONTH} − kulu.`, 'R on tasuta, O ei käi: kulu = ainult kingitus.']);
const call20 = stage(purpose(teach(block('020_p_call', 'infogap', 'white', 'g_use', {
  title: 'Küsi oma ringist, mis veebruaris muutub.',
  instruction: 'Kõne 3–4 minutit. Õpetaja annab ühele teist ringi kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja ringi juht. Seejärel vahetage rollid.',
  roleA: 'Helista oma ringi juhile (kui ootad veebruarini: tantsukooli). Ütle, kes sa oled. Küsi: **millised tunnid jäävad ära**, **kas need tehakse järele ja millal**, **kas võib raha tagasi saada**, **mis ajaks tuleb otsustada**. Raamatuklubi puhul küsi, millal on järgmine kohtumine, ja kinnita, kas tuled. Korda lõpus kokkulepet.',
  roleB: `Sa oled ringi juht. Ütle ainult seda, mida küsitakse.\n\n**Kaart B. Tasulised ringid (tants, keraamika):** ruum on remondis ${HALL.closed}: veebruaris jääb ära ${HALL.lost} tundi ${HALL.of}-st. Need tehakse järele ${HALL.makeup}. Kes järele tulla ei saa, saab nende ${HALL.lost} tunni raha tagasi (pool kuutasust). Otsus tuleb teatada hiljemalt 6. veebruaril. Uued saavad liituda alates 23. veebruarist; esimene teisipäevane tund on 24. veebruaril kell 18.30. Veebruari eest maksavad nad poole hinnast.\n\n**Raamatukogu vastus (kui helistaja käib raamatuklubis):** klubi on tasuta. Raamatukogu on 24. ja 25. veebruaril kinni, seepärast on veebruari teine kohtumine erandina neljapäeval, 26. veebruaril, kell 18.00. Midagi ära ei jää.\n\n**Rollivahetus:** nüüd helistab Kadri. Tema küsib, kas saab veebruaris tulla laupäeviti. Vastus: jah, laupäeva segarühmas on 3 vaba kohta.`,
  foundPrompt: 'Mida sa teada said? (mis jääb ära, järeletegemine, raha tagasi, mis ajaks otsustada; raamatuklubi: järgmise kohtumise aeg)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe ringi vastuseid töölehelt „Kodus”.',
}), 'Мини-S2: ученик уточняет условие. Отработка или деньги назад и срок 6 февраля — только если спросил.'),
'Infolünk: kuu plaani muutus selgub ainult küsides.'), 5, 30, 'Kasuta', 'plan');
const twist20 = block('020_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Pangakonto.',
  lockText: 'Ava alles pärast kõnet ringiga.',
  from: 'Pank',
  text: `Sinu pangakonto: jaanuaris kulus 10 € rohkem. Veebruaris on vaba aja jaoks ainult **${euro(FEB_LESS)}**, mitte ${euro(FREE_MONTH)}. Kas sinu plaan muutub?`,
});
const plan20 = purpose(B.planning('020_p_plan', 'Minu uus veebruar.',
  'Paranda oma mustandit. Üks rida, üks vastus. Kui sa Mariga asendamises kokku ei leppinud, kirjuta: „Me ei leppinud asendamises kokku.”', ['Kulu veebruaris kokku', 'Alles jääb', 'Mida jätan ära või lükkan edasi?', 'Mis kuupäeval ja mis kell ma nüüd ringi lähen?', 'Kuidas täidan oma lubaduse Marile, kui ta abi vajab?'], 1),
  'Õpilane muudab kuu plaani ringi info ja raha uudise järgi.');
const defence20 = stage(purpose(teach({ ...B.speaking('020_p_defence', 'Kaitse oma plaani.',
  'Räägi 2–4 minutit, ilma paberita: mida teed veebruaris, palju see maksab, mis muutus ja miks sa nii otsustasid. Siis vasta õpetaja kahele küsimusele.',
  ['Mis on minu plaan?', 'Mis muutus ja miks?', 'Mida ütlen Kadrile?'], [120, 240]), inLesson: true },
'Защита (Harno суть: kirjeldab, võrdleb, põhjendab). Два вопроса экзаменатора: «Mis juhtub, kui ka märtsis on raha vähem?» и «Miks sa ei valinud …?». Оценка по критериям ниже.'),
'Mooduli kaitse: õpilane põhjendab muudetud plaani suuliselt.'), 6, 18, 'Analüüsi ja kontrolli');
const message20 = purpose(teach(B.examWriting('020_t_message', 'Teata Kadrile.',
  'Kirjuta Kadrile teade, umbes 50 sõna.', 'teade', {
    situation: 'Sinu veebruari plaan muutus. Kadri peab seda teadma.',
    points: ['mis muutub', 'millal', 'miks', 'mida sa Kadrile pakud'],
    words: [40, 60], opening: 'Tšau, Kadri!', closing: '',
  }), 'Mooduli kontroll, kirjutamine (W1): все 4 пункта. Ученик с «O» сообщает, когда начинает и что предлагает Кадри (суббота).'),
'Mooduli kontroll, kirjutamine: otsus antakse kirjalikult edasi.');
const choice20 = purpose(block('020_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus ringiga.',
  instruction: 'Mida sa ringiga veebruaris teed?',
  options: [
    { id: 'J', label: 'J · Teen tunnid märtsis järele' },
    { id: 'T', label: 'T · Võtan 2 tunni raha tagasi' },
    { id: 'P', label: 'P · Teen pausi / alustan hiljem' },
    { id: 'R', label: 'R · Jätkan raamatuklubis' },
    { id: 'V', label: 'V · Vahetan ringi või aja' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 2–3 lauset: mida teed, palju maksad ja mis ajaks pead seda teatama. Raamatuklubi: mis kuupäeval ja mis kell tuled?',
  minWords: 20, carry: 'veebruar', carryLabel: 'Minu veebruar: ring ja raha',
}), 'Iga haru on tehtav: järeletegemine, raha tagasi, paus või vahetus.');
const crit20 = criteria('020_p_criteria', [
  { name: 'Otsus', d0: 'Plaani ei ole.', d1: 'Plaan on, aga ilma raha või ajata.', d2: 'Plaan on põhjendatud aja, raha ja teiste inimestega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud ringi info ega rahaga.', d1: 'Märkasin ühte muutust.', d2: 'Arvestasin mõlemat (ring + raha) ja muutsin plaani või põhjendasin, miks see ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud ringist.', d1: 'Küsisin, aga ei täpsustanud tähtaega.', d2: 'Küsisin järeletegemise, raha ja tähtaja kohta ning kordasin kokkulepet (raamatuklubi: täpsustasin kuupäeva ja kellaaja ning kinnitasin, et tulen).' },
  { name: 'Keel', d0: 'Kaitse ja teade on raskesti arusaadavad.', d1: 'Arusaadav, aga ajad või vormid on sageli valed.', d2: 'Arusaadav; ajad (-ti / -l, hiljemalt), pean / saan ja ära jätma / edasi lükkama õigesti.' },
]);
const desk20 = answersAtHome('020_t_desk', 'Ringi vastused ja võti', [
  `Ruum on remondis ${HALL.closed}: ära jääb ${HALL.lost} tundi ${HALL.of}-st. Järeletegemine ${HALL.makeup}, või raha tagasi (pool kuutasust). Otsus hiljemalt 6. veebruaril. Uued saavad liituda alates 23. veebruarist, esimene tund 24. veebruaril kell 18.30, poole hinnaga. Raamatuklubi: tasuta, teine kohtumine erandina neljapäeval, 26. veebruaril kell 18.00; midagi ära ei jää.`,
  'Uudis (loe pärast kõnet): veebruaris on vaba aja jaoks ainult 30 €.',
  `Kulu veebruaris (ringi kuutasu + kingitus ${euro(GIFT)}): ${keyLine(ROWS20, 'cost', { scenario: 'tavaline' })}; alles ${FREE_MONTH}-st: ${keyLine(ROWS20, 'left', { scenario: 'tavaline' })}.`,
  `Pärast uudist (${FEB_LESS} €): alles ${keyLine(ROWS20, 'left', { scenario: 'uudis' })}. Tasulised ringid, kui võtad 2 tunni raha tagasi: kulu ${keyLine(PAID20, 'cost', { scenario: 'tagasi' })}, alles ${keyLine(PAID20, 'left', { scenario: 'tagasi' })}. Paus: kulu ainult kingitus ${euro(GIFT)}. O: alates 23. veebruarist saab liituda, esimene teisipäevane tund on 24. veebruaril kell 18.30, poole hinnaga: ${euro(COURSES.D.month / 2)} + ${euro(GIFT)} = ${euro(COURSES.D.month / 2 + GIFT)}.`,
  'Kuulamine: 1 neljapäeval · 2 õhtuti iga poole tunni tagant · 3 vahetusjalanõud · 4 vabariigi aastapäev · 5 veebruari viimasel laupäeval. Lugemine: Oleg B · Helgi A · Kadri C · Mari B · Artur A.',
]);
const survey20 = purpose(teach(B.examWriting('020_t_survey', 'Küsimustik: tagasiside huviringile.',
  'Vasta ringi küsimustikule. Kus on „Miks?”, kirjuta põhjus.', 'kusimustik', {
    situation: 'Sinu ring (või tantsukool, kui ootad) palub jaanuari kohta tagasisidet.',
    questions: [
      'Mis ringis te käite (või tahate käia)?', 'Mis päev ja kellaaeg teile kõige paremini sobib? Miks?',
      'Kas hind on teie jaoks sobiv? Miks?', 'Mis teile jaanuaris kõige rohkem meeldis? (Kui sa jaanuaris ei osalenud: mida ootad esimeselt tunnilt?)',
      'Mida võiksime veebruaris teisiti teha?', 'Kas te soovitaksite meid sõbrale? Miks?',
    ],
    words: [60, 120],
  }), 'Harno W1 вариант «küsimustik»: 6 ответов, где «Miks?» — причина. Ученик с «O» отвечает о том, чего ждёт от школы.'),
'Kodune Harno kirjutamine 1 (küsimustik), kõik 6 vastust.');
const voice20 = purpose({ ...B.speaking('020_t_voice', 'Häälsõnum Arturile.',
  'Artur küsib, mis sul veebruaris toimub. Räägi 60–90 sekundit: kolm asja, mis päeval ja mis kell, ja üks asi, mille lükkasid edasi.',
  ['Mis toimub?', 'Millal?', 'Mis jäi ära või lükkus edasi?'], [60, 90], 'Teisipäeviti … · Lükkasin … edasi · Jätsin … ära') },
'Kuu plaan suuliselt uuele inimesele.');
const TEACHER_PAGE_20 = {
  goal: 'Защита модуля 4 и проверка четырёх навыков: аудирование (3 объявления), чтение (объявления ↔ ситуации), уточнение условия звонком в кружок, новость о деньгах, новый план февраля, устная защита 2–4 мин и заметка Кадри (~50 слов).',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → аудирование и чтение → станция 5: звонок → новость → «Minu uus veebruar» → защита. Märka и расчёт — дома.',
  hook: 'Без подсказки: «Mis sul järgmisel kuul toimub?»',
  plan: [
    '0–7: Meenuta — договорённость о субботнике по памяти, потом сверка.',
    '7–22: Avasta — цель → 3 объявления (слушать 2 раза) → чтение объявлений → черновик февраля по неделям.',
    '22–30: Märka — -ti / -l, ära jätma / edasi lükkama, pean / võin; правило по кнопке.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок в кружок по карточке B → новость (30 €) → решение по кружку (№3) → «Minu uus veebruar» (№4).',
    '72–90: Analüüsi ja kontrolli — защита 2–4 мин + два вопроса → самооценка. Дом: заметка Кадри (W1, письмо модуля), анкета из 6 вопросов, голосовое Артуру.',
  ],
  sources: [
    'Аудирование: 1 neljapäeval · 2 õhtuti iga poole tunni tagant · 3 vahetusjalanõud · 4 vabariigi aastapäev · 5 veebruari viimasel laupäeval. Чтение: Oleg B · Helgi A · Kadri C · Mari B · Artur A.',
    `Расчёт (40 €): расход ${keyLine(ROWS20, 'cost', { scenario: 'tavaline' })}; остаток ${keyLine(ROWS20, 'left', { scenario: 'tavaline' })}.`,
    `После новости (30 €): остаток ${keyLine(ROWS20, 'left', { scenario: 'uudis' })} — D и «L (laupäev)» уходят в минус. Платные кружки с возвратом денег за 2 урока (половина месячной платы): расход ${keyLine(PAID20, 'cost', { scenario: 'tagasi' })}, остаток ${keyLine(PAID20, 'left', { scenario: 'tagasi' })}. R: расход ${euro(GIFT)}, остаток ${euro(FEB_LESS - GIFT)}.`,
    `Все ветки: J (отработка в марте) — платит полностью; если расход выше 30 €, объяснить, чем покрыть разницу (L вдвоём и K укладываются: остаётся 2 € и 1 €); T (деньги назад) — в плюсе; P (пауза) — ${euro(GIFT)} (только подарок); V (поменять: суббота вдвоём 24 €, R бесплатно). Срок 6 февраля (только платные кружки): в этот день ещё можно, 7-го — поздно. Отработка — в марте по воскресеньям 12.00–13.30, с субботней группой L не пересекается. R: возврата и срока нет; 2 в «Suhtlus» — уточнил дату и время (четверг 26.02, 18.00) и подтвердил, что придёт. O: присоединиться можно с 23 февраля (понедельник), первое занятие — вторник 24.02 в 18.30, за полцены: 18 € + 4 € = 22 €; открытый урок 28.02 — бесплатно, без записи. Любое обоснованное решение — 2 в «Otsus».`,
    'Защита: оценивать по критериям; «Suhtlus» — по звонку. Заметка Кадри: 4 пункта (что, когда, почему, что предлагаю).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — руководитель кружка (карточка в ключе), потом смена ролей: Кадри. Защита — по одному перед учителем/группой. Группа: остальные задают по одному вопросу.',
  errors: [
    '«Teisipäevati» — teisipäeviti; «teisipäeviti, 10. veebruaril» — teisipäeval, 10. veebruaril.',
    '«Me jätame ära tund» — jätame tunni ära.',
    '«Ma pean töötada» — pean töötama.',
    'Защита без причины — спросите «Miks?»',
  ],
  notes: [
    'Объявления (текст): «' + ANNOUNCE_20.join(' ') + '»',
    'Карточка B — в ключе у «Küsi oma ringist». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Результаты аудирования и чтения — отдельно (A2-формат + задание B1).',
  ],
};

export const MODULE = {
  id: 'b1v7-module-04',
  course: 'b1v7',
  title: 'Vaba aeg ja kokkulepped',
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
  [L16]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Laupäeva õhtu',
    canDo: 'Ma teen sõbrale ettepanekuid (lähme, võiksime), küsin tema soovide ja aja kohta, arvutan oma osa ja lepin kokku koha ning kellaaja ka siis, kui aeg muutub.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Laupäev Kadriga: neli plaani, kaks häälsõnumit.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, lepi Kadriga kokku ja otsusta uue info põhjal.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Marile ja häälsõnum Helgile.' },
    },
    teacherPage: TEACHER_PAGE_16,
    discover: [
      stage(recall16, 1, 7, 'Meenuta'), missed16,
      stage(goal16, 2, 15, 'Avasta'), options16, map16, helgi16, kadri16, fit16, fitHelp16, first16,
      stage(notice16, 3, 8, 'Märka'), rule16, mine16,
    ],
    practice: [stage(calc16, 4, 12, 'Harjuta'), calcHelp16, call16, twist16, choice16, carry('016', 'Tunni 17', 'Kirjuta ka, mida Kadri järgmisel kuul teha tahaks, kui küsisid.'), analyse16, ivan16, ivanTalk16, crit16],
    transfer: [desk16, igor16, reply16, voice16, vocab('016_t_vocab', 'vaba aeg, ettepanek, kokku leppima, kohtuma, pilet, kassa, etendus, kontsert, algama, lõppema, hiljemalt, hilinema, õpilaspilet, lähme, võiksime', ['sobiks', 'soovitaksin', 'aastas']), harjuta('016_t_harjuta', 'ettepanekud (lähme, võiksime) ja kellaajad')],
  },
  [L17]: {
    noGames: true,
    title: 'Uus huviring',
    canDo: 'Ma võrdlen huviringe aja ja hinna järgi, helistan ja küsin tingimusi (proovitund, soodustus, teine aeg, tähtaeg) ning valin oma nädalasse sobiva ringi.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu laupäev, Kadri soov, kolm ringi ja automaatvastaja.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista tantsukooli ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri huviringile ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_17,
    discover: [
      stage(recall17, 1, 7, 'Meenuta'), missed17,
      stage(goal17, 2, 15, 'Avasta'), options17, kadri17, machine17, fit17, fitHelp17, first17,
      stage(notice17, 3, 8, 'Märka'), rule17, mine17,
    ],
    practice: [stage(calc17, 4, 12, 'Harjuta'), calcHelp17, call17, twist17, choice17, carryF('017', 'Tunni 18', 'Kirjuta ringi päev ja kellaaeg täpselt.', ['Ring või paus', 'Päev ja kellaaeg', 'Kuutasu ja kellega lähen', 'Mida pean veel küsima?']), analyse17, liina17, liinaTalk17, crit17],
    transfer: [desk17, mail17, voice17, vocab('017_t_vocab', 'huviring, rühm, algaja, proovitund, kuutasu, soodustus, registreeruma, hiljemalt, teisipäeviti, laupäeviti, järele tegema, tagasi helistama, pean olema, saan tulla', ['ettepanek', 'kokku leppima', 'hiljemalt']), harjuta('017_t_harjuta', 'päevad (-ti / -l), hiljemalt ja pean / saan + tegusõna')],
  },
  [L18]: {
    noGames: true,
    title: 'Ma ei saa tulla',
    canDo: 'Ma otsustan, kuhu kahest kohast lähen, palun kedagi end asendada ja kirjutan lühikese teate: miks, millal, kes asendab ja kuidas minuga ühendust saab.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu ring, Arturi palve ja minu õhtu.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Leia asendaja, otsusta ja kirjuta teade.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade Helgile ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_18,
    discover: [
      stage(recall18, 1, 7, 'Meenuta'), missed18,
      stage(goal18, 2, 15, 'Avasta'), artur18, evening18, fit18, fitHelp18, first18,
      stage(notice18, 3, 8, 'Märka'), rule18, mine18,
    ],
    practice: [stage(points18, 4, 12, 'Harjuta'), call18, twist18, choice18, note18, carry('018', 'Tunni 19', 'Kirjuta ka, mida sa kellelegi vastu lubasid.'), analyse18, boss18, bossTalk18, crit18],
    transfer: [desk18, harjuta('018_t_harjuta', 'ühendverbid (ära jätma, edasi lükkama) ja teate neli punkti'), helgi18, note18home, vocab('018_t_vocab', 'kahjuks, asendama, asendaja, teade, puuduma, ära jätma, edasi lükkama, tagasi helistama, kolima, kaubik, appi tulema, ühendust võtma', ['hiljemalt', 'teisipäeviti', 'proovitund']), voice18],
  },
  [L19]: {
    noGames: true,
    title: 'Hoovitalgud',
    canDo: 'Ma ütlen oma arvamuse ja põhjuse, vaidlen viisakalt vastu, teen kompromissi ja jõuan naabriga selge kokkuleppeni: mida, kes, mis kell ja palju maksab.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu lubadus, esimehe sõnum ja meie hoov.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, lepi naabriga kokku ja vali oma ülesanne.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri esimehele ja häälsõnum naabrile.' },
    },
    teacherPage: TEACHER_PAGE_19,
    discover: [
      stage(recall19, 1, 7, 'Meenuta'), missed19,
      stage(goal19, 2, 15, 'Avasta'), margus19, yard19, ideas19, fit19, fitHelp19, first19,
      stage(notice19, 3, 8, 'Märka'), rule19, mine19,
    ],
    practice: [stage(calc19, 4, 12, 'Harjuta'), calcHelp19, talk19, twist19, deal19, choice19, carry('019', 'Tunni 20'), analyse19, gift19, giftTalk19, crit19],
    transfer: [desk19, mail19, voice19, vocab('019_t_vocab', 'talgud, hoov, peenar, korteriühistu, esimees, minu arvates, ma ei ole nõus, kompromiss, lepime kokku, eelarve, ilmateade, vihm', ['asendama', 'ära jätma', 'edasi lükkama']), harjuta('019_t_harjuta', 'arvamus, vastuväide ja „Lepime kokku, et …”')],
  },
  [L20]: {
    noGames: true,
    title: 'Minu kuu plaan',
    canDo: 'Ma saan teadetest ja ringist uue info, täpsustan tingimused, muudan oma kuu plaani raha järgi, kaitsen seda suuliselt ja teatan otsusest kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Teated, kuu mustand ja mooduli vormid.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi ringist, muuda plaani ja kaitse seda.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Teade Kadrile, küsimustik ringile ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_20,
    discover: [
      stage(recall20, 1, 7, 'Meenuta'), missed20,
      stage(goal20, 2, 15, 'Avasta'), listen20, read20, month20,
      stage(notice20, 3, 8, 'Märka'), rule20,
    ],
    practice: [stage(calc20, 4, 12, 'Harjuta'), calcHelp20, call20, twist20, choice20, plan20, carry('020', 'Mooduli 5', 'Kirjuta, mida ringile teatasid ja mida kavatsed Kadrile kirjutada.'), defence20, crit20],
    transfer: [desk20, message20, survey20, voice20, vocab('020_t_vocab', 'teade, muutus, remont, järele tegema, raha tagasi, tähtaeg, mustand, kaitsma, põhjendama, paus', ['talgud', 'kompromiss', 'lepime kokku']), harjuta('020_t_harjuta', 'mooduli 4 sõnad ja vormid')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '016_p_calc': [
    'Minu osa = minu pilet + söök kahele : 2 (D: söögi ostan mina).',
    `Minu osa: ${keyLine(pick(ROWS16, CALC16), 'share', { scenario: 'ilma' })}. Alles ${FREE_LEFT} €-st: ${keyLine(pick(ROWS16, CALC16), 'left', { scenario: 'ilma' })}.`,
  ],
  '017_p_calc': [
    'Kulu jaanuaris = kuutasu + materjal.',
    `Kulu: ${keyLine(ROWS17_CALC, 'cost')}. Alles ${FREE_MONTH} €-st: ${keyLine(ROWS17_CALC, 'left')}.`,
  ],
  '019_p_calc': [
    'Pakett = ideede hindade summa; alles = 40 − pakett.',
    `Pakett: ${keyLine(ROWS19, 'cost', { scenario: 'tavaline' })}. Alles: ${keyLine(ROWS19, 'left', { scenario: 'tavaline' })}.`,
  ],
  '020_p_calc': [
    `Kulu = ringi kuutasu + kingitus ${euro(GIFT)}.`,
    `Kulu: ${keyLine(ROWS20, 'cost', { scenario: 'tavaline' })}. Alles ${FREE_MONTH} €-st: ${keyLine(ROWS20, 'left', { scenario: 'tavaline' })}.`,
  ],
};

// on paper there is no „Abi 1/3” button: every help block of V7 prints its steps in small type under the task
for (const lesson of Object.values(LESSONS)) {
  for (const phase of ['discover', 'practice', 'transfer']) (lesson[phase] || []).forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
}

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
