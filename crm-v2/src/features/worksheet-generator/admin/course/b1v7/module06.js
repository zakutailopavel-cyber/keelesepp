// „B1 V7 pilot” module 6 „Ostud ja tagastus” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B1_COURSE_MAP.md: final action „lepib kokku tagastuse või vahetuse”, Harno emphasis R1
// kuulutused ↔ olukorrad (027 in the lesson, 030 as the module check)). Reuses old b1 m6 (shopping list, kogus +
// osastav, täis- ja osasihitis) and m11 (shop language, return conditions) — new situations, V7 decisions.
// Shape: a short story in two parts — Artur's new flat (026 food for the housewarming → 027 furniture from ads), then
// three of the learner's own purchases (028 boots from an e-shop, 029 a gift without a receipt, 030 the defence: a jacket).
// 26 Soolaleib Arturile → 27 Mööbel kuulutusest → 28 Saapad tagasi → 29 Kingitus ilma tšekita → 30 Minu jope (defence).
// Grammar axis of the module: kogus + osastav (kaks kilo kartuleid, pakk juustu, kümme muna); mitmuse osastav in
// frequent words (toole, laudu, raamatuid, riideid, saapaid, kampsuneid); täis- ja osasihitis (tellisin saapad ↔
// proovisin saapaid), always osastav in negation (ma ei kandnud saapaid, mul ei ole tšekki).
// Characters: Artur — cousin (voice meelis), Kadri — friend (liivika), Mari — course mate (mari), the seller Toomas
// (card B only), e-shop customer service (card B only), shop assistants (card B only). Transfers: Ivan, Oleg, Liina, Helgi.
// Link to module 5 (written in parallel, branch agent/v7-b1-m05): 026_d_recall asks only what every 025 branch has
// (what I decided on the unexpected evening, what I promised Mari); 026_d_nolesson gives a ready example, so 026 works
// whatever 025 finally contains.
//
// Decision chain (PLAYBOOK step 1):
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 026 | 025_p_carry (otsus, lubadus Marile) | 026_d_list (nimekiri kuulates), 026_p_calc, 026_p_choice (K/S/E) | Arturi kaart B (026_p_call): 2 taimetoitlast, mahl kodus, toit hiljemalt 16.00, puudu laud ja toolid; uudis 026_p_twist (10 inimest) | 026_p_carry: pood, summa, 3 asja kogusega | 027_d_recall; Arturi mööblisoov kordub 027_d_goal kõigile |
// | 027 | 026: pood ja summa | 027_d_ads (R1), 027_p_calc, 027_p_choice (A/B/C/O) | Toomase kaart B (027_p_call): tool logiseb, toob neljapäeval 10 €, täna 70 €, tagasi ei võta; uudis 027_p_twist (Artur mõõdab alles reedel) | 027_p_carry: mida ostab, hind, kas saab tagasi viia | 028_d_recall |
// | 028 | 027: tagastamise tingimused (A ei, B 7 päeva, C 14 päeva, O veel ei ostnud) | 028_p_calc, 028_p_choice (R/V/J) | klienditeeninduse kaart B (028_p_call): pood Ülemistel tasuta, must 40 alles 25.03, raha 3–5 tööpäeva; uudis 028_p_twist (tellisid ise 41) | 028_p_carry: mida teen, palju saan/maksan, kuupäev | 029_d_recall |
// | 029 | 028: kokkulepe ja kuupäev | 029_p_calc, 029_p_choice (V/T/K/A) | müüja kaart B (029_p_call): ost leitakse kliendikaardi järgi, must M tuleb reedel, hall M laos; uudis 029_p_twist (Kadril on sama must kampsun) | 029_p_carry: mida tegin, väärtus, mida Kadrile ütlen | 030_d_recall |
// | 030 | kõik: tagastus, vahetus, tingimused | 030_d_read (R1 kontroll), 030_p_calc, 030_p_choice (T/H/V/J) | juhataja kaart B (030_p_call): hinnavahe 15 € kinkekaardina, lukk vigane → vahetus kohe; uudis 030_p_twist (silt ära lõigatud) | 030_p_carry: kokkulepe poega | 031_d_recall (moodul 7) |
// Expressions that return (course map §3): „hiljemalt”, „tagasi helistama”, „kokku leppima” (m4) → 026, 028, 030;
// lihtminevik + järjestus (m5) → 028, 030 (what happened). This module's axis returns: kogus + osastav → 033 (travel
// shopping), 061–065 (orders); täis- ja osasihitis → 038 (neighbours: „ma ei saanud kirja”), 066–070.
// All shops, prices, dates and people are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, byBranch, euro, sum, days, estDate } from '../v7Keys.js';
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
const NOTE = 'Õppematerjal: poed, hinnad, kuupäevad ja inimesed on välja mõeldud.';
const halfOf = (b) => ({ ...b, width: 'half', span: 6 });
const pct = (price, off) => Math.round(price * (100 - off)) / 100;
const pick = (rows, ids) => rows.filter((r) => ids.includes(r.branch));
const num = (n) => (Number.isInteger(n) ? String(n) : Number(n).toFixed(2).replace('.', ','));

// ==== LESSON 26 „Soolaleib Arturile” — buy food for Artur's housewarming; final: negotiate ===========================
const L26 = 'b1v7-026';
const BUDGET26 = 40; // € Artur sends for the food
const SHOPS26 = {
  K: { name: 'Kodupood', where: 'Arturi maja all, 2 minutit jalgsi', delivery: 0 },
  S: { name: 'Säästumarket', where: '15 minutit bussiga, kotid tuleb ise tuua', delivery: 0 },
  E: { name: 'E-pood', where: 'toob Arturile koju laupäeval kell 14–16', delivery: 3.99 },
};
// item: [the word on the price table, unit, price in K, S, E]
const ITEMS26 = {
  kartulid: ['kartulid', 'kg', 1.49, 0.99, 1.29],
  munad: ['munad', 'karp, 10 tk', 2.89, 2.29, 2.59],
  hapukoor: ['hapukoor', 'purk', 1.59, 1.19, 1.39],
  vorstid: ['grillvorstid', 'pakk', 4.99, 3.99, 4.49],
  leib: ['leib', 'päts', 2.19, 1.69, 1.99],
  juust: ['juust', 'pakk', 4.49, 3.79, 4.19],
  ounad: ['õunad', 'kg', 2.29, 1.79, 1.99],
  mahl: ['mahl', 'pakk, 1 l', 1.99, 1.49, 1.79],
  tomatid: ['tomatid', 'kg', 3.49, 2.79, 2.99],
};
const SHOP_COL = { K: 2, S: 3, E: 4 };
// Artur's list for 8 people (said in his voice message): 2 kg potatoes, 10 eggs, 2 jars sour cream, 2 packs sausages,
// 2 loaves, 1 pack cheese, 2 kg apples, 3 packs juice
const LIST26 = { kartulid: 2, munad: 1, hapukoor: 2, vorstid: 2, leib: 2, juust: 1, ounad: 2, mahl: 3, tomatid: 0 };
// card B (only if asked): 2 vegetarians → one pack of sausages less, 1 kg tomatoes more; juice is at home
const CARD26 = { vorstid: -1, tomatid: 1, mahl: -3 };
// the news: Helgi comes with her granddaughter, 10 people → 1 kg potatoes and 1 box of eggs more
const NEWS26 = { kartulid: 1, munad: 1 };
const ARTUR_B = { veg: 2, foodBy: '16.00', guests: '18.00', freeFrom: '12.00' };
const listWith = (...changes) => { const l = { ...LIST26 }; changes.forEach((c) => Object.entries(c).forEach(([k, v]) => { l[k] += v; })); return l; };
const food26 = (list, shop) => sum(Object.entries(list).map(([k, q]) => q * ITEMS26[k][SHOP_COL[shop]]));
const ROWS26 = branchTable(SHOPS26, {
  nimekiri: { list: LIST26 }, kaart: { list: listWith(CARD26) }, uudis: { list: listWith(NEWS26) }, koik: { list: listWith(CARD26, NEWS26) },
}, (s, sc, { branch }) => {
  const food = food26(sc.list, branch);
  const total = sum(food, s.delivery);
  return { potato1: ITEMS26.kartulid[SHOP_COL[branch]], potato: sum(2 * ITEMS26.kartulid[SHOP_COL[branch]]), rest: sum(food, -2 * ITEMS26.kartulid[SHOP_COL[branch]]), food, delivery: s.delivery, total, left: sum(BUDGET26, -total) };
});
const CALC26 = Object.keys(SHOPS26);
const over26 = (scenario) => ROWS26.filter((r) => r.scenario === scenario && r.left < 0).map((r) => r.branch);

const ARTUR_26 = 'Tšau! Ma olen nüüd uues korteris ja laupäeval kell kuus õhtul on mul soolaleib. Tuleb kaheksa inimest, sina ka. Kas sa saaksid toidu ära osta? Ma saadan sulle nelikümmend eurot. Vaja on kaks kilo kartuleid, kümme muna, kaks purki hapukoort, kaks pakki grillvorste, kaks leiba, üks pakk juustu, kaks kilo õunu ja kolm pakki mahla. Kartulisalati teen ise. Helista mulle!';

const recall26 = purpose(B.planning('026_d_recall', 'Minu ootamatu õhtu.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis eelmises tunnis juhtus ja mida ma otsustasin?', 'Mida ma Marile lubasin?', 'Üks lause lihtminevikus: mida ma eile ostsin?'], 1),
  'Mooduli 5 otsus ja lihtminevik on soojendus; viimane rida viib tänasele teemale (ostud).');
const missed26 = missed('026', 25, 'Näide: jäid teatrisse hiljaks, ootasid vaheajani ja vabandasid Mari ees. Lubasid Marile kirjutada loo „Ootamatu õhtu”. Eile ostsin leiba ja piima.');
const goal26 = block('026_d_goal', 'text', 'white', '', {
  heading: 'Soolaleib Arturile',
  text: `Sinu nõbu Artur kolis uude korterisse ja kutsub laupäeval külalisi. Ta palub sul toidu ära osta ja saadab **${euro(BUDGET26)}**. Laupäeval on sul aega alates kella ${ARTUR_B.freeFrom}-st. Vali, kust osta, ja kirjuta täpne nimekiri. Vaata kõigepealt poode ja hindu, siis kuula Arturit.`,
});
const shops26 = block('026_d_shops', 'text', 'white', '', {
  heading: 'Kolm võimalust',
  text: [
    ...CALC26.map((id) => `**${id} · ${SHOPS26[id].name}** — ${SHOPS26[id].where}.${SHOPS26[id].delivery ? ` Kohaletoomine ${euro(SHOPS26[id].delivery)}.` : ''}`),
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const artur26 = voiceChat('026_d_artur', L26, 'Artur saatis häälsõnumi.', 'Artur', 'A', 'artur-26.mp3', 29, ARTUR_26,
  'Mis kell on pidu? Mitu inimest tuleb? Mida ja kui palju tuleb osta? Kirjuta nimekiri üles.', '9:05');
// brief: no photo — the price table is the material; the learner reads numbers, a picture would add nothing
const prices26 = purpose(block('026_d_prices', 'text', 'white', '', {
  heading: 'Hinnad kolmes poes (K · S · E)',
  text: Object.values(ITEMS26).map(([word, unit, k, s, e]) => `**${word}** (${unit}): K ${euro(k)} · S ${euro(s)} · E ${euro(e)}`).join('\n\n'),
}, 'half'),
'Hinnad on arvutuse ja otsuse alus: hiljem muudab Arturi info nimekirja, ja õpilane arvutab uuesti samadest hindadest.');
const fit26 = purpose(teach(halfOf(B.planning('026_d_fit', 'Kust osta?',
  'Arutage paaris või õpetajaga. Kirjuta iga poe kohta üks pluss ja üks miinus. Siis kirjuta, mida tahad Arturilt küsida.',
  ['K · pluss ja miinus', 'S · pluss ja miinus', 'E · pluss ja miinus', 'Mida pean Arturilt küsima?'], 1)),
'Один на один: обсуждаете с учеником. В каждой строке — цена, время или удобство (сумки, автобус, доставка 14–16). Последняя строка готовит звонок Артуру.'),
'Õpilane seob hinna, aja ja vaeva; viimane rida valmistab ette kõne.');
const fitHelp26 = help('026_d_help', [
  'Mis kell on Arturi pidu? Millal peab toit kohal olema?',
  'Säästumarket on odavam, aga kes kotid ära toob?',
  'E-pood toob kell 14–16. Kas sellest piisab kartulisalati jaoks?',
], 'half');
const first26 = purpose(block('026_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kust sa toidu ostaksid? (Hiljem võid muuta.)',
  options: CALC26.map((id) => ({ id, label: `${id} · ${SHOPS26[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne Arturi vajadusi: hiljem näeb õpilane, et nimekiri ja summa muutuvad.');
const notice26 = block('026_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) kaks kilo **kartuleid** · kaks kilo **õunu** · palju **külalisi**',
    '2) üks pakk **juustu** · kaks purki **hapukoort** · liiter **piima**',
    '3) **kaks pakki** vorste · **kümme muna** · aga **üks pakk** juustu',
    'Vaata rasvaseid sõnu. Millal on sõna ainsuses, millal mitmuses? Mis juhtub pärast arvu kaks, aga mitte pärast arvu üks?',
  ].join('\n'),
}, 'half');
const rule26 = block('026_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Kogus (kilo, pakk, purk, palju, vähe) + **osastav**.',
    'Asi, mida loeme tükkide kaupa (kartul, õun, muna) → **mitmuse** osastav: kartuleid, õunu, mune, vorste.',
    'Aine, mida ei loe tükkide kaupa (piim, juust, hapukoor) → **ainsuse** osastav: piima, juustu, hapukoort.',
    'Arv 2, 3, 10 … + **ainsuse** osastav: kaks pakki, kümme muna. Aga **üks** + nimetav: üks pakk, üks muna.',
    'Vene keeles: *два килограмма картошки · пачка сыра · десять яиц*',
  ],
}, 'half');
const list26 = purpose(B.planning('026_d_list', 'Minu nimekiri Arturile.', 'Kirjuta Arturi nimekiri. Igas reas kogus + sõna (kaks kilo kartuleid).',
  ['Köögiviljad ja puuviljad', 'Piimatooted ja munad', 'Grillvorstid ja leib', 'Joogid'], 1),
'Õpilane toodab mooduli vormi ise: kogus + ainsuse või mitmuse osastav, arv + ainsuse osastav. Nimekirja kasutab ta kõnes Arturiga.');
const calc26 = purpose(block('026_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju nimekiri maksab?',
  instruction: `Arvuta Arturi esimese nimekirja hind. Kokku = 2 kg kartuleid + ülejäänud nimekiri + kohaletoomine. Alles jääb = ${BUDGET26} € − kokku.`,
  columns: CALC26,
  rows: [
    { label: 'Kartulid, 1 kg', values: CALC26.map((id) => byBranch(ROWS26, 'potato1', { scenario: 'nimekiri' })[id]), unit: '€' },
    { label: 'Ülejäänud nimekiri', values: CALC26.map((id) => byBranch(ROWS26, 'rest', { scenario: 'nimekiri' })[id]), unit: '€' },
    { label: 'Kohaletoomine', values: CALC26.map((id) => SHOPS26[id].delivery), unit: '€' },
  ],
  ask: [
    { key: 'potato', label: 'Kartulid, 2 kg', answers: CALC26.map((id) => byBranch(ROWS26, 'potato', { scenario: 'nimekiri' })[id]), unit: '€' },
    { key: 'total', label: 'Kokku', answers: CALC26.map((id) => byBranch(ROWS26, 'total', { scenario: 'nimekiri' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC26.map((id) => byBranch(ROWS26, 'left', { scenario: 'nimekiri' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab nimekirja hinna igas poes; valik sõltub veel Arturi vajadustest ja uudisest.');
const calcHelp26 = help('026_p_help', ['Kartulid 2 kg = 2 × ühe kilo hind.', 'Kokku = kartulid + ülejäänud nimekiri + kohaletoomine (ainult E).', `Alles jääb: ${BUDGET26} − kokku.`]);
const call26 = stage(purpose(teach(block('026_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Arturile.',
  instruction: 'Õpetaja annab ühele teist Arturi kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Artur. Seejärel vahetage rollid: teine ostab Olegi piknikuks.',
  roleA: 'Helista Arturile. Ütle, kust plaanid osta ja miks. Küsi: **kas kõik söövad liha**, **mis tal kodus juba on**, **mis kellaks peab toit kohal olema**, **mida tal korteris veel puudu on**. Leppige kokku: mida ostad, kui palju ja millal tood.',
  roleB: `Sa oled Artur. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** ${ARTUR_B.veg} külalist on taimetoitlased: osta üks pakk grillvorste vähem ja selle asemel 1 kg tomateid. Mahla ei ole vaja osta — sul on kodus kolm pakki ja kast limonaadi. Toit peab olema kohal hiljemalt kell ${ARTUR_B.foodBy}, sest salat võtab kaks tundi ja külalised tulevad kell ${ARTUR_B.guests}. Korteris on puudu laud ja toolid: sul on ainult kaks tooli ja väike laud. Raha saadad täna.\n\n**Rollivahetus (Oleg, pühapäeva piknik):** neli inimest, raha 15 €, kõik söövad kõike, aga Olegi poeg ei joo piima. Piknik algab kell 12.`,
  foundPrompt: 'Mida sa Arturilt teada said? (liha, mis on kodus, mis kellaks, mis on puudu)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Arturi vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик звонит, вы — Артур по карточке B. Вегетарианцы, сок дома, «до 16.00» и «нет стола и стульев» — только если спросил. Следите за формами: kaks pakki, kilo tomateid.'),
'Infolünk: nimekiri ja summa sõltuvad Arturi infost, mis selgub ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist26 = block('026_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Artur kirjutas.',
  lockText: 'Ava alles pärast kõnet Arturiga.',
  from: 'Artur',
  text: `„Naaber Helgi tuleb ka ja võtab lapselapse kaasa. Meid on nüüd kümme! Osta palun veel üks kilo kartuleid ja üks karp mune. Rohkem raha mul kahjuks ei ole.” Arvuta oma poe summa uuesti. Kas raha jätkub? Kas plaan muutub?\n\n${['kartulid', 'munad', 'tomatid', 'vorstid', 'mahl'].map((k) => `${ITEMS26[k][0]} (${ITEMS26[k][1]}): K ${euro(ITEMS26[k][2])} · S ${euro(ITEMS26[k][3])} · E ${euro(ITEMS26[k][4])}`).join('\n')}`,
});
const choice26 = purpose(block('026_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu ost.',
  instruction: 'Arvesta kõne ja uudisega. Kust sa ostad?',
  options: CALC26.map((id) => ({ id, label: `${id} · ${SHOPS26[id].name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: kust ostad, palju see maksab, palju jääb alles ja mida ostad rohkem või vähem (kogus + osastav).',
  minWords: 30, carry: 'soolaleib', carryLabel: 'Minu ost: Arturi pidu',
}), 'Õpilane otsustab raha, aja ja Arturi info järgi; iga pood on põhjendatult võimalik.');
const carry26 = carryF('026', 'Tunni 27', 'Kirjuta ka, mida Artur veel vajab.', ['Kust ostsin (või ostan)?', 'Palju maksis, palju jäi alles?', 'Kolm asja koos kogusega', 'Mida Artur korterisse veel vajab?']);
const analyse26 = stage(purpose(block('026_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum on parem?',
  instruction: 'Kaks inimest saadavad poodi minejale sõnumi. Kumb sõnum aitab paremini ja miks?',
  options: [
    { id: '1', label: '„Osta piima ja leiba ja midagi magusat.”' },
    { id: '2', label: '„Osta palun kaks liitrit piima, üks päts musta leiba ja kilo õunu. Kui õunu ei ole, võta pirne. Kokku kuni 10 €.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb sõnumi selgeks? Kirjuta oma nimekirjast üks sama täpne rida.', minWords: 15, carry: '',
}), 'Õpilane näeb täpse ostunimekirja osi (kogus, asendus, piir) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const ivan26 = block('026_p_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivan küsib nõu',
  text: `Ivan kursuselt kirjutab: „Mu tütrel on pühapäeval sünnipäev, tuleb kuus last. Mul on 25 €. Mida ja kui palju ma peaksin ostma?”\n\n*${NOTE}*`,
}, 'half');
const ivanTalk26 = purpose(teach({ ...B.speaking('026_p_ivan_talk', 'Nõusta Ivanit.',
  'Räägi 2 minutit, ilma paberita: mida osta, kui palju ja kust. Kasuta vähemalt viit kogust (kilo, pakk, purk, liiter, kaks …).',
  ['Mida osta?', 'Kui palju?', 'Kust ja miks?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Иван; на 60-й секунде: «Üks laps ei söö šokolaadi.» — ученик меняет одну позицию. Считайте формы: kogus + osastav.'),
'Ülekanne tunnis: teine inimene, teine pidu, ilma tabelita.');
const crit26 = criteria('026_p_criteria', [
  { name: 'Otsus', d0: 'Poodi ei ole valitud.', d1: 'Pood on, aga ilma summa või ajata.', d2: 'Pood on põhjendatud hinna, aja ja Arturi vajadustega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei arvutanud uuesti.', d2: 'Arvutasin uuesti ja näitasin, kas raha jätkub.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Arturilt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin liha, kodus olevate asjade ja aja kohta ning leppisime kokku, mida ja millal toon.' },
  { name: 'Keel', d0: 'Kogused on valed või puuduvad.', d1: 'Mõned kogused on õiged.', d2: 'Kogus + osastav õigesti (kaks kilo kartuleid, pakk juustu, kümme muna, üks pakk).' },
]);
const desk26 = answersAtHome('026_t_desk', 'Arturi vastused ja võti', [
  `Artur: ${ARTUR_B.veg} külalist on taimetoitlased (üks pakk vorste vähem, 1 kg tomateid juurde); mahl on kodus; toit hiljemalt kell ${ARTUR_B.foodBy}; puudu on laud ja toolid.`,
  'Uudis (loe pärast kõnet): kümme inimest, veel 1 kg kartuleid ja 1 karp mune.',
  `Esimene nimekiri: kokku ${keyLine(ROWS26, 'total', { scenario: 'nimekiri' })}; alles ${keyLine(ROWS26, 'left', { scenario: 'nimekiri' })}.`,
  `Arturi muudatustega: kokku ${keyLine(ROWS26, 'total', { scenario: 'kaart' })}. Pärast uudist (ilma muudatusteta): ${keyLine(ROWS26, 'total', { scenario: 'uudis' })}; muudatuste ja uudisega: ${keyLine(ROWS26, 'total', { scenario: 'koik' })}.`,
  'Rollivahetus (Oleg): neli inimest, 15 €, poeg ei joo piima, piknik kell 12.',
]);
const liina26 = block('026_t_liina', 'text', 'white', '', {
  heading: 'Uus olukord: Liina korraldab matka',
  text: `Liina kirjutab: „Laupäeval läheme kuuekesi rabasse matkama. Mul on 20 €. Võileibu teen ise, aga mida veel kaasa osta? Poes on: vesi 0,89 € (pudel 1,5 l), banaanid 1,49 €/kg, šokolaad 1,99 € (tahvel), pähklid 2,49 € (pakk).”\n\n*${NOTE}*`,
}, 'half');
const reply26 = purpose(teach(halfOf(B.writing('026_t_reply', 'Vasta Liinale.',
  'Kirjuta Liinale 4–6 lauset: mida ja kui palju osta ning palju see maksab. Kui sa ei tea, kirjuta, mida Liina peaks teistelt küsima.',
  [4, 6], ['kilo', 'pakki', 'pudelit', 'kokku'], 2)),
'Проверьте kogus + osastav (kaks kilo banaane, kuus pudelit vett, kaks tahvlit šokolaadi) и сумму ≤ 20 €.'),
'Ülekanne kodus: uus inimene, uus nimekiri, ilma näidiseta.');
const voice26 = purpose(halfOf(B.speaking('026_t_voice', 'Häälsõnum Arturile.',
  'Laupäeval kell 17.00. Artur küsib: „Kas said kõik ostetud?” Salvesta 60–90-sekundiline vastus: mida ostsid, kui palju, palju jäi raha alles ja mida ei saanud.',
  ['Mida ostsin?', 'Palju jäi alles?', 'Mida ei saanud?'], [60, 90], 'Ostsin kaks kilo … · Alles jäi … · Kahjuks ei saanud …')),
'Iga haru saab ausalt vastata: ka „raha ei jätkunud, sest …”.');
const TEACHER_PAGE_26 = {
  goal: 'Купить еду на новоселье Артура: три магазина (цена, время, доставка), список из голосового (kogus + osastav), расчёт, звонок по карточке B, новость (10 человек), решение и полоса «Minu otsus».',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → цель, магазины, таблица, голосовое → станция 4 (расчёт) → станция 5: звонок → новость → «Minu ost» + полоса. Märka — подсказкой; анализ и Иван — дома.',
  hook: 'Без подсказки: «Mida sa tavaliselt poest ostad? Kui palju?»',
  plan: [
    '0–7: Meenuta — решение урока 25 по памяти, потом сверка; одна фраза в lihtminevik о покупке.',
    '7–22: Avasta — цель → три магазина и таблица цен → голосовое Артура (список записать) → обсуждение плюсов/минусов → первый выбор.',
    '22–30: Märka — kogus + osastav (ед./мн. ч.), число + ед. ч. osastav, üks + nimetav; правило по кнопке; список Артуру фразами.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Артуру по карточке B → новость → «Minu ost» с запасным → полоса.',
    '72–80: Analüüsi — какое сообщение в магазин яснее.',
    '80–90: Kontrolli — Иван, 2 минуты без бумаги → самооценка. Дом: ответ Лийне, голосовое Артуру.',
  ],
  sources: [
    `Список: 2 kg kartuleid, 10 muna (1 karp), 2 purki hapukoort, 2 pakki grillvorste, 2 leiba, 1 pakk juustu, 2 kg õunu, 3 pakki mahla.`,
    `Расчёт (первый список): 2 kg kartuleid ${keyLine(ROWS26, 'potato', { scenario: 'nimekiri' })}; итого ${keyLine(ROWS26, 'total', { scenario: 'nimekiri' })} (E с доставкой ${euro(SHOPS26.E.delivery)}); остаток из ${BUDGET26} €: ${keyLine(ROWS26, 'left', { scenario: 'nimekiri' })}.`,
    `С карточкой B (−1 pakk vorste, +1 kg tomateid, без сока): ${keyLine(ROWS26, 'total', { scenario: 'kaart' })}; остаток ${keyLine(ROWS26, 'left', { scenario: 'kaart' })}.`,
    `Новость (+1 kg kartuleid, +1 karp mune) без карточки B: ${keyLine(ROWS26, 'total', { scenario: 'uudis' })} — превышают ${BUDGET26} €: ${over26('uudis').join(', ') || 'никто'}; с карточкой B: ${keyLine(ROWS26, 'total', { scenario: 'koik' })}, остаток ${keyLine(ROWS26, 'left', { scenario: 'koik' })}.`,
    `Все ветки: K — рядом, быстро, но дороже: без вопросов к Артуру после новости не хватает денег → убрать сок или сменить магазин (2 в «Uus info»). S — дешевле всего, сумки тяжёлые, автобус 15 мин: с 12.00 успевает к ${ARTUR_B.foodBy}. E — доставка 14–16: «hiljemalt kell 16» — 16.00 ещё можно, но на салат 2 часа: доставка после 16.00 не подходит; если доставят в 16.00, салат готов к 18.00 впритык — ученик должен это заметить. Любой обоснованный выбор = 2 в «Otsus». Не спросил о вегетарианцах и соке — «Suhtlus» максимум 1, считаем по первому списку.`,
    'Смена ролей (Олег): 4 человека, 15 €, сын не пьёт молоко, пикник в 12. Иван: 6 детей, 25 € — принять любой список с количествами. Лийна (дом): 6 человек, 20 € — например 6 pudelit vett 5,34 + 1 kg banaane 1,49 + 2 tahvlit šokolaadi 3,98 + 2 pakki pähkleid 4,98 = 15,79 €.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Артур (карточка в ключе), потом смена ролей: Олег. Один на один: вы — Артур. Группа 3–4: Артур + два покупателя (разные магазины) + наблюдатель отмечает формы количества.',
  errors: [
    '«Kaks kilo kartulid» — kaks kilo kartuleid (kogus + mitmuse osastav).',
    '«Kümme munad» — kümme muna (arv + ainsuse osastav).',
    '«Üks pakki juustu» — üks pakk juustu (üks + nimetav).',
    '«Pakk juust» — pakk juustu.',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_26 + '»',
    'Карточка B — в ключе у «Helista Arturile». Новость — после звонка.',
    'Магазины, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 27 „Mööbel kuulutusest” — choose a table and chairs for Artur from ads (Harno R1); final: negotiate ========
const L27 = 'b1v7-027';
const BUDGET27 = 120;
// the three real options for Artur (ads A, B, C) + waiting
const OFFERS27 = {
  A: { name: 'Kasutatud laud ja 4 tooli (Toomas, eraisik)', price: 80, transport: 25, back: 'tagasi ei võta' },
  B: { name: 'Taaskasutuspood: laud 45 € + 4 tooli', price: 45 + 4 * 15, transport: 15, back: '7 päeva jooksul tšekiga' },
  C: { name: 'E-pood: uus komplekt −20 %', price: pct(149, 20), transport: 0, back: '14 päeva jooksul' },
  O: { name: 'Ootame reedeni ja ostame siis', price: 0, transport: 0, back: '—' },
};
// card B of seller Toomas (only if asked): brings it himself on Thursday at 19.00 for 10 €; 70 € if decided today
const TOOMAS_B = { bring: 10, today: 70, day: 'neljapäeval kell 19.00', look: 'kolmapäeval kell 17–19' };
const ROWS27 = branchTable(OFFERS27, { kuulutus: { a: null }, kaart: { a: TOOMAS_B } }, (o, sc, { branch }) => {
  const toomas = branch === 'A' && sc.a;
  const total = toomas ? sum(sc.a.today, sc.a.bring) : sum(o.price, o.transport);
  return { price: toomas ? sc.a.today : o.price, transport: toomas ? sc.a.bring : o.transport, total, left: sum(BUDGET27, -total) };
});
const CALC27 = ['A', 'B', 'C'];
const ARTUR_27 = 'Tšau! Aitäh abi eest, pidu oli väga tore! Aga kümme inimest ja ainult kaks tooli — pooled külalised istusid põrandal. Mul on mööbli jaoks sada kakskümmend eurot. Vaja on lauda ja vähemalt nelja tooli. Autot mul ei ole. Järgmisel laupäeval tulevad jälle külalised, nii et mööbel peaks reedeks kohal olema. Kas sa aitaksid mul kuulutustest midagi leida?';
const ADS27 = [
  ['Müüa söögilaud ja 4 tooli', ['Kasutatud, heas korras. Laud 120 × 80 cm. Hind 80 €. Järele tulla Nõmmelt. Helista Toomasele.']],
  ['Taaskasutuspood „Teine Ring”', ['Söögilaud 45 €, toolid 15 € tükk. Transport Tallinnas 15 €. Tagastus 7 päeva jooksul tšekiga.']],
  ['E-pood Kodumööbel', ['Söögitoa komplekt: laud 110 × 70 cm + 4 tooli, 149 €. Sel nädalal −20 %. Tasuta kohaletoomine 3–5 tööpäevaga. 14 päeva tagastusõigus.']],
  ['Annan ära lasteriideid', ['Tasuta, 2–4-aastasele lapsele. Järele tulla Kalamajja, õhtuti.']],
  ['Ostan vanu raamatuid ja plaate', ['Maksan kohe sularahas, tulen ise järele.']],
  ['Rendime peonõusid', ['Taldrikud, klaasid, noad ja kahvlid. Üks päev, kümnele inimesele 12 €.']],
];

const recall27 = purpose(B.planning('027_d_recall', 'Minu ost Arturile.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Kust ma toidu ostsin ja palju see maksis?', 'Kolm asja koos kogusega', 'Mis Arturil korteris veel puudu on?'], 1),
  'Tunni 26 kogused korduvad; viimane rida on tänase tunni sisend (kõik saavad selle ka eesmärgi lausest).');
const missed27 = missed('027', 26, 'Näide: ostsin Säästumarketist, kokku umbes 30 €. Ostsin kaks kilo kartuleid, kümme muna ja kaks pakki vorste. Arturil on puudu laud ja toolid.');
const goal27 = block('027_d_goal', 'text', 'white', '', {
  heading: 'Laud ja toolid Arturile',
  text: `Arturil on uues korteris ainult kaks tooli ja väike laud. Ta vajab mööblit. Täna on esmaspäev. Loe kuulutusi, kuula Arturit ja aita tal valida. Kõigepealt harjuta kuulutuste lugemist: kes vajab mida?`,
});
const ads27 = purpose(teach(B.adsmatch('027_d_ads', 'Loe kuulutusi.',
  'Millist kuulutust (A–F) vajab iga inimene? Kirjuta täht. Üks kuulutus jääb üle.', ADS27, [
    ['Helgi tahab oma vanad raamatud ära müüa.', 'E'],
    ['Mari otsib tasuta riideid oma väikesele vennapojale.', 'D'],
    ['Kadri korraldab sünnipäeva ja vajab üheks õhtuks taldrikuid ja klaase.', 'F'],
    ['Oleg tahab osta uut (mitte kasutatud) mööblit ja ei taha ise midagi vedada.', 'C'],
    ['Ivan tahab osta kasutatud lauda koos toolidega otse inimeselt, mitte poest. Tal on auto.', 'A'],
  ]), 'Harno B1 lugemine 1 (kuulutused ↔ olukorrad): сначала ключевое слово в ситуации (tasuta, üheks õhtuks, otse inimeselt), потом объявление. Kuulutus B jääb üle.'),
'Harno R1: õpilane harjutab vormingut ja leiab samal ajal kolm võimalust Arturile (A, B, C).');
const artur27 = voiceChat('027_d_artur', L27, 'Artur saatis häälsõnumi.', 'Artur', 'A', 'artur-27.mp3', 26, ARTUR_27,
  'Mida Artur vajab? Palju tal raha on? Mis ajaks peab mööbel kohal olema?', '18:20');
const fit27 = purpose(teach(halfOf(B.planning('027_d_fit', 'Mis sobib Arturile?',
  'Arutage paaris või õpetajaga. Kirjuta kuulutuste A, B ja C kohta pluss ja miinus. Mõtle hinnale, transpordile ja reedele.',
  ['A · pluss ja miinus', 'B · pluss ja miinus', 'C · pluss ja miinus', 'Mida pean Toomaselt küsima?'], 1)),
'Один на один: обсуждаете. Обратите внимание: C — доставка 3–5 рабочих дней: заказ в понедельник → с четверга до следующего понедельника, к пятнице не гарантировано; A — у Артура нет машины.'),
'Õpilane seob kuulutuse andmed Arturi vajadustega; viimane rida valmistab ette kõne.');
const fitHelp27 = help('027_d_help', [
  'Artur vajab mööblit reedeks. C toob 3–5 tööpäevaga: kas see jõuab reedeks, kui tellid esmaspäeval?',
  'Arturil ei ole autot. Kuidas saab laua Nõmmelt kätte?',
  'Mida saab tagasi viia, kui laud ei sobi?',
], 'half');
const first27 = purpose(block('027_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa Arturile soovitaksid? (Hiljem võid muuta.)',
  options: CALC27.map((id) => ({ id, label: `${id} · ${OFFERS27[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne müüja infot.');
const notice27 = block('027_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Müüa **toole** ja **laudu**. · Ostan vanu **raamatuid**. · Annan ära **lasteriideid**.',
    '2) Müün **neli tooli**. · Laud ja **4 tooli**.',
    '3) Rendime **taldrikuid** ja **klaase**.',
    'Kas me teame, mitu tooli müüakse lauses 1? Aga lauses 2? Mis lõpud on mitmuse osastaval (toole, laudu, raamatuid)?',
  ].join('\n'),
}, 'half');
const rule27 = block('027_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Arv ei ole teada (palju, vähe, kuulutuses) → **mitmuse osastav**: toole, laudu, raamatuid, riideid, taldrikuid.',
    'Arv on teada → arv + **ainsuse** osastav: neli tooli, kaks lauda.',
    'Sagedased vormid: tool → toole · laud → laudu · raamat → raamatuid · riie → riideid · king → kingi · saabas → saapaid · õun → õunu.',
    'Vene keeles: *продаю стулья (сколько-то) · продаю четыре стула*',
  ],
}, 'half');
const mine27 = purpose(B.planning('027_d_mine', 'Minu kuulutus.', 'Kirjuta kaks rida kuulutust: mida sa müüd või ostad. Kasuta mitmuse osastavat.',
  ['Müün …', 'Ostan …'], 1),
'Õpilane kasutab mitmuse osastavat oma kuulutuses; täiskuulutus on kodus.');
const calc27 = purpose(block('027_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju mööbel kokku maksab?',
  instruction: `Kokku = laud + toolid − allahindlus + transport. A: Arturil ei ole autot, kaubiku takso maksab ${euro(OFFERS27.A.transport)}. Alles jääb = ${BUDGET27} € − kokku.`,
  columns: CALC27,
  rows: [
    { label: 'Laud (A ja C: koos 4 tooliga)', values: [OFFERS27.A.price, 45, 149], unit: '€' },
    { label: '4 tooli', values: [0, 4 * 15, 0], unit: '€' },
    { label: 'Allahindlus', values: [0, 0, 20], unit: '%' },
    { label: 'Transport', values: CALC27.map((id) => OFFERS27[id].transport), unit: '€' },
  ],
  ask: [
    { key: 'total', label: 'Kokku', answers: CALC27.map((id) => byBranch(ROWS27, 'total', { scenario: 'kuulutus' })[id]), unit: '€' },
    { key: 'left', label: 'Alles jääb', answers: CALC27.map((id) => byBranch(ROWS27, 'left', { scenario: 'kuulutus' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab kolm pakkumist; müüja kaart muudab A hinda.');
const calcHelp27 = help('027_p_help', ['B: laud 45 + 4 × 15.', 'C: 149 − 20 % = 149 × 0,8.', `Alles jääb: ${BUDGET27} − kokku.`]);
const call27 = stage(purpose(teach(block('027_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Toomasele (kuulutus A).',
  instruction: 'Õpetaja annab ühele teist Toomase kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Toomas. Seejärel vahetage rollid: Mari müüb oma jalgratast.',
  roleA: 'Helista Toomasele. Ütle, kes sa oled ja kelle jaoks mööblit otsid. Küsi: **mis seisukorras laud ja toolid on**, **kas ta saab mööbli ise ära tuua ja palju see maksab**, **kas hinnas saab kaubelda**, **kas mööbli saab tagasi tuua, kui see ei sobi**. Leppige kokku: hind, päev ja kellaaeg.',
  roleB: `Sa oled Toomas. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** laud on heas korras, ühel nurgal on väike kriimustus. Üks tool logiseb natuke, kruvi tuleb kinni keerata. Sa võid mööbli ise ära tuua ${TOOMAS_B.day}, see maksab ${TOOMAS_B.bring} €. Kui ostja otsustab täna, on hind ${TOOMAS_B.today} €. Tagasi sa ei võta: „Ma olen eraisik, pood ei ole.” Vaatama võib tulla ${TOOMAS_B.look}.\n\n**Rollivahetus (Mari jalgratas):** ratas on 5 aastat vana, uued pidurid, hind 90 €, lukk kaasas. Tagasi ei võta.`,
  foundPrompt: 'Mida sa Toomaselt teada said? (seisukord, transport, hind, tagasi)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Toomase vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Томас. Цена 70 и доставка за 10 — только если спросил; «tagasi ei võta» — главная мысль урока: частное лицо не обязано брать назад.'),
'Infolünk: hind, transport ja tagastamine selguvad ainult küsides.'), 5, 30, 'Kasuta', 'advise');
const twist27 = block('027_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Artur kirjutas.',
  lockText: 'Ava alles pärast kõnet Toomasega.',
  from: 'Artur',
  text: '„Kuule, ma ei tea veel, kas suur laud mu kööki mahub. Saan köögi mõõta alles reede õhtul, kui vend toob mõõdulindi. Mis siis saab, kui laud ei mahu?” Mida see sinu soovitusele tähendab?',
});
const choice27 = purpose(block('027_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu soovitus Arturile.',
  instruction: 'Arvesta kõne ja uudisega. Mida Artur peaks tegema?',
  options: Object.entries(OFFERS27).map(([id, o]) => ({ id, label: `${id} · ${o.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida Artur ostab, palju see kokku maksab, millal mööbel kohal on ja kas seda saab tagasi viia.',
  minWords: 30, carry: 'mööbel', carryLabel: 'Minu soovitus: mööbel',
}), 'Õpilane kaalub hinda, aega ja tagastamise võimalust; ootamine on samuti põhjendatud valik.');
const carry27 = carryF('027', 'Tunni 28', 'Kirjuta kindlasti, kas mööblit saab tagasi viia. Kui ootad, kirjuta, millal otsustad ja mida pead veel uurima.', ['Mida Artur ostab ja kust?', 'Hind kokku', 'Kas saab tagasi viia? Mis ajani?', 'Mis jäi lahtiseks?']);
const analyse27 = stage(purpose(block('027_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kuulutus on parem?',
  instruction: 'Kaks inimest müüvad jalgratast. Kumb kuulutus aitab ostjat rohkem ja miks?',
  options: [
    { id: '1', label: '„Müüa ratas. Hea. Helista.”' },
    { id: '2', label: '„Müüa naiste jalgratas, 5 aastat vana, uued pidurid. Hind 90 €, lukk kaasas. Vaadata saab Mustamäel õhtuti. Tagasi ei võta. Mari”' },
  ],
  askBackup: false, reasonPrompt: 'Mis peab heas kuulutuses olema? Kirjuta neli asja.', minWords: 12, carry: '',
}), 'Õpilane näeb hea kuulutuse osi (mis, seisukord, hind, kus, tingimused) — kodus kirjutab ise.'), 6, 18, 'Analüüsi ja kontrolli');
const oleg27 = block('027_p_oleg', 'text', 'white', '', {
  heading: 'Uus olukord: Oleg ostab kasutatud telefoni',
  text: `Oleg kirjutab: „Leidsin kuulutuse: telefon, 1 aasta vana, 150 €. Müüja on eraisik. Uus samasugune maksab poes 260 €. Mida ma peaksin müüjalt küsima?”\n\n*${NOTE}*`,
}, 'half');
const olegTalk27 = purpose(teach({ ...B.speaking('027_p_oleg_talk', 'Nõusta Olegit.',
  'Räägi 2 minutit, ilma paberita: mida küsida, mida kontrollida ja millal on parem osta poest. Ütle, mis vahe on poel ja eraisikul.',
  ['Mida küsida?', 'Mida kontrollida?', 'Pood või eraisik?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Олег; на 60-й секунде: «Müüja ütles, et garantiid ei ole.» — ученик отвечает, меняется ли совет.'),
'Ülekanne tunnis: sama oskus (pood vs eraisik, tagasi viia), uus asi.');
const crit27 = criteria('027_p_criteria', [
  { name: 'Otsus', d0: 'Soovitust ei ole.', d1: 'Soovitus on, aga ilma hinna või ajata.', d2: 'Soovitus (ka ootamine) on põhjendatud hinna, aja ja tagastamisega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, mis saab, kui laud ei mahu, ja miks mu soovitus ikka sobib või muutus.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Toomaselt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin seisukorra, transpordi, hinna ja tagastamise kohta ning leppisime kokku aja.' },
  { name: 'Keel', d0: 'Mitmuse osastavat ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Mitmuse osastav ja arv + osastav õigesti (toole, raamatuid, neli tooli).' },
]);
const desk27 = answersAtHome('027_t_desk', 'Toomase vastused ja võti', [
  `Toomas: laual väike kriimustus, üks tool logiseb (kruvi). Toob ise ${TOOMAS_B.day}, ${TOOMAS_B.bring} €. Täna otsustades ${TOOMAS_B.today} €. Tagasi ei võta. Vaatama ${TOOMAS_B.look}.`,
  'Uudis (loe pärast kõnet): Artur saab köögi mõõta alles reede õhtul.',
  `Kokku: ${keyLine(pick(ROWS27, CALC27), 'total', { scenario: 'kuulutus' })}; alles ${keyLine(pick(ROWS27, CALC27), 'left', { scenario: 'kuulutus' })}. A Toomase pakkumisega: ${euro(byBranch(ROWS27, 'total', { scenario: 'kaart' }).A)}.`,
  'Lugemine: Helgi E · Mari D · Kadri F · Oleg C · Ivan A. Üle jääb B.',
  'Rollivahetus (Mari ratas): 5 aastat, uued pidurid, 90 €, lukk kaasas, tagasi ei võta.',
]);
const ad27 = purpose(teach(halfOf(B.writing('027_t_ad', 'Minu kuulutus.',
  'Kirjuta kuulutus 4–6 lausega: sa müüd midagi, mida sul enam vaja ei ole. Kirjuta, mis seisukorras see on, hind, kus vaadata ja kas võtad tagasi.',
  [4, 6], ['müün', 'hind', 'tagasi', 'kaasas'], 2)),
'Проверьте 5 пунктов хорошего объявления и mitmuse osastav, если продаёт несколько вещей (raamatuid, riideid).'),
'Ülekanne kodus: õpilane kirjutab ise kuulutuse, mida tunnis luges.');
const voice27 = purpose(halfOf(B.speaking('027_t_voice', 'Häälsõnum Arturile.',
  'Salvesta Arturile 60–90-sekundiline sõnum: mida sa soovitad, palju see maksab, millal mööbel kohal on ja mis saab, kui laud ei mahu.',
  ['Mida soovitan?', 'Palju ja millal?', 'Kui laud ei mahu …'], [60, 90], 'Ma soovitan … · Kui laud ei mahu, siis … · Toomas ütles, et …')),
'Iga haru saab vastata: ka „ootame reedeni, sest …”.');
const TEACHER_PAGE_27 = {
  goal: 'Посоветовать Артуру стол и стулья: R1 (объявления), звонок продавцу по карточке B, новость (замер кухни в пятницу), совет. Грамматика: mitmuse osastav.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → R1 (объявления) → голосовое → станция 4 (расчёт) → станция 5: звонок → новость → совет + полоса. Märka — подсказкой; анализ и Олег — дома.',
  hook: 'Без подсказки: «Kas sa oled midagi kuulutuse kaudu ostnud või müünud?»',
  plan: [
    '0–7: Meenuta — покупка урока 26 по памяти (количества!), сверка.',
    '7–22: Avasta — цель → R1: 6 объявлений, 5 ситуаций → голосовое Артура → плюсы/минусы A, B, C → первый выбор.',
    '22–30: Märka — mitmuse osastav (toole, raamatuid) vs число + osastav (neli tooli); правило по кнопке; две строки своего объявления.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Томасу по карточке B → новость → совет с запасным → полоса.',
    '72–80: Analüüsi — какое объявление лучше.',
    '80–90: Kontrolli — Олег, 2 минуты без бумаги → самооценка. Дом: своё объявление, голосовое Артуру.',
  ],
  sources: [
    'R1: Helgi E · Mari D · Kadri F · Oleg C · Ivan A; лишнее объявление B.',
    `Расчёт: цена ${keyLine(pick(ROWS27, CALC27), 'price', { scenario: 'kuulutus' })}; итого ${keyLine(pick(ROWS27, CALC27), 'total', { scenario: 'kuulutus' })}; остаток из ${BUDGET27} €: ${keyLine(pick(ROWS27, CALC27), 'left', { scenario: 'kuulutus' })}. A с карточкой B (решить сегодня ${TOOMAS_B.today} € + привезёт ${TOOMAS_B.bring} €): ${euro(byBranch(ROWS27, 'total', { scenario: 'kaart' }).A)}, остаток ${euro(byBranch(ROWS27, 'left', { scenario: 'kaart' }).A)}.`,
    'Сроки: сегодня понедельник, мебель нужна к пятнице. A — Томас привезёт в четверг 19.00 (если спросил) или такси-фургон. B — транспорт 15 € (день договорить). C — 3–5 рабочих дней: заказ в понедельник → четверг, пятница или следующий понедельник — риск не успеть.',
    'Новость: размер кухни известен только в пятницу вечером. A — вернуть нельзя (частное лицо): сильный ответ — «приеду посмотреть в среду, но решение только после замера» или купить на свой риск с объяснением; B — вернуть 7 дней с чеком; C — 14 дней (стол 110 × 70 меньше, чем A 120 × 80). O — ждать до пятницы: в субботу гости сидят на полу, но риска нет. Ветка O в 028 (recall): «pole veel ostnud» + бюджет 120 € и что ещё узнать — полный ответ. Любая обоснованная ветка = 2 в «Otsus» и «Uus info».',
    'Смена ролей (Мари): велосипед 5 лет, новые тормоза, 90 €, замок, назад не берёт. Олег: частный продавец не обязан брать назад, магазин — 14 дней при покупке в интернете; проверить телефон, спросить чек и коробку.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Томас (карточка в ключе), потом смена ролей: Мари продаёт велосипед. Группа: два покупателя по очереди торгуются с одним продавцом.',
  errors: [
    '«Müün toolid» — müün toole (неизвестное количество) или müün neli tooli.',
    '«Neli toolid» — neli tooli.',
    '«Ostan vanad raamatud» — ostan vanu raamatuid.',
    '«Kas saab tagasi tooma?» — kas saab tagasi tuua?',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_27 + '»',
    'Карточка B — в ключе у «Helista Toomasele». Новость — после звонка.',
    'Объявления, цены и люди вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 28 „Saapad tagasi” — return or exchange boots bought online; final: negotiate ===========================
const L28 = 'b1v7-028';
const BOOTS = { price: 79.9, ship: 2.99, back: 4.99, insole: 6.9 };
const GOT28 = '2027-03-15'; // received on Monday
const TODAY28 = '2027-03-17'; // the lesson day: Wednesday
const RETURN_DAYS = 14;
const deadline28 = (() => { const d = new Date(`${GOT28}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + RETURN_DAYS); return d.toISOString().slice(0, 10); })();
// card B of customer service (only if asked): black 40 comes on 25 March; brown 40 in stock; the shop at Ülemiste takes
// returns and exchanges for free; money back in 3–5 working days
const SERVICE_B = { black40: '2027-03-25', store: 'Ülemiste keskuses', money: '3–5 tööpäeva', callBy: '12.00' };
const CHOICES28 = {
  R: { name: 'Tagastan ja saan raha tagasi' },
  V: { name: 'Vahetan suuruse 40 vastu' },
  J: { name: 'Jätan endale ja ostan sisetallad' },
};
// what I get back (+) or pay (−) in each branch × who made the mistake and where I return
const ROWS28 = branchTable(CHOICES28, {
  poeviga: { fee: 0 }, 'minu viga · automaat': { fee: BOOTS.back }, 'minu viga · pood': { fee: 0 },
}, (c, sc, { branch }) => {
  if (branch === 'R') return { back: sum(BOOTS.price, BOOTS.ship), pay: sc.fee, net: sum(BOOTS.price, BOOTS.ship, -sc.fee) };
  if (branch === 'V') return { back: 0, pay: sc.fee, net: -sc.fee };
  return { back: 0, pay: BOOTS.insole, net: -BOOTS.insole };
});
const CALC28 = Object.keys(CHOICES28);
const MARI_28 = 'Tere! Kuulsin, et su uued saapad on liiga suured. Mina tagastasin eelmisel kuul ühe jope. Pakiautomaadi kaudu maksis see neli eurot ja üheksakümmend üheksa senti. Raha tuli tagasi viie päevaga. Aga ära kanna saapaid õues, muidu neid tagasi ei võeta!';

const recall28 = purpose(B.planning('028_d_recall', 'Arturi mööbel.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida Artur ostab (või miks ootab)?', 'Palju see maksab? (Kui ootab: mis on eelarve?)', 'Kas mööbli saab tagasi viia? Mis ajani?'], 1),
  'Tunni 27 tagastamise tingimused (eraisik ei võta tagasi, pood 7 või 14 päeva) on tänase tunni sisend.');
const missed28 = missed('028', 27, 'Näide: soovitasin Arturile e-poe komplekti (119,20 €). Selle saab 14 päeva jooksul tagasi saata. Eraisik Toomas mööblit tagasi ei võta.');
const goal28 = block('028_d_goal', 'text', 'white', '', {
  heading: 'Saapad on liiga suured',
  text: `Sa tellisid e-poest talvesaapad ja said need kätte esmaspäeval, ${estDate(GOT28, { case: 'l' })}. Saapad on liiga suured: karbil on suurus 41, sinu suurus on 40. Sa oled kindel, et tellisid 40. Täna on kolmapäev, ${estDate(TODAY28)}. Otsusta, mida teed, ja lepi e-poega kokku. Loe kõigepealt tellimust ja poe reegleid, siis kuula Marit.`,
});
const order28 = block('028_d_order', 'text', 'white', '', {
  heading: 'Tellimus ja reeglid',
  text: [
    `**Tellimus, e-pood Jalats:** talvesaapad „Põhja”, must, ${euro(BOOTS.price)}. Pakiautomaat ${euro(BOOTS.ship)}. Kokku ${euro(sum(BOOTS.price, BOOTS.ship))}.`,
    `**Tagastamine:** ${RETURN_DAYS} päeva jooksul alates kättesaamisest. Toode peab olema kandmata ja karbis. Raha (ka saatekulu ${euro(BOOTS.ship)}) tagastame 14 päeva jooksul.`,
    `**Tagasi saatmine pakiautomaadi kaudu:** ${euro(BOOTS.back)}. Kui saatsime vale või vigase toote, on see tasuta.`,
    '**Vahetus:** vahetame suuruse, kui see on laos.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const mari28 = voiceChat('028_d_mari', L28, 'Mari saatis häälsõnumi.', 'Mari', 'M', 'mari-28.mp3', 18, MARI_28,
  'Kuidas Mari jope tagasi saatis? Palju see maksis? Mida Mari soovitab saabastega mitte teha?', '12:30');
const fit28 = purpose(teach(halfOf(B.planning('028_d_fit', 'Mida teha?',
  'Arutage paaris või õpetajaga. Kirjuta iga võimaluse kohta pluss ja miinus. Siis kirjuta, mida pead poelt küsima.',
  ['R · tagastan: pluss ja miinus', 'V · vahetan: pluss ja miinus', 'J · jätan endale: pluss ja miinus', 'Mida pean poelt küsima?'], 1)),
'Один на один: обсуждаете. Ученик пока уверен, что ошибся магазин (заказывал 40). Последняя строка готовит звонок.'),
'Õpilane seob reeglid, Mari kogemuse ja oma olukorra; viimane rida valmistab ette kõne.');
const fitHelp28 = help('028_d_help', [
  `Mis kuupäevani saab saapad tagasi saata? (kätte ${estDate(GOT28)} + ${RETURN_DAYS} päeva)`,
  'Kes maksab tagasi saatmise eest, kui pood saatis vale suuruse?',
  'Mida ei tohi saabastega teha, kui tahad need tagastada?',
], 'half');
const first28 = purpose(block('028_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa saabastega teeksid? (Hiljem võid muuta.)',
  options: CALC28.map((id) => ({ id, label: `${id} · ${CHOICES28[id].name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne poe infot.');
const notice28 = block('028_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **tellisin saapad**. Ma **sain saapad** esmaspäeval kätte.',
    '2) Ma **proovisin saapaid** kodus. Ma **ootan** teie **vastust**.',
    '3) Ma **ei kandnud saapaid** õues. Ma **ei saanud** õiget **suurust**.',
    '4) Palun **saatke** mulle **uus paar**.',
    'Millal on rasvane sõna osastavas (saapaid), millal mitte (saapad, uus paar)? Mis juhtub alati eitavas lauses?',
  ].join('\n'),
}, 'half');
const rule28 = block('028_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Täissihitis**: tegevus on lõpuni tehtud, terve asi: tellisin saapad, sain paki kätte, saatke uus paar.',
    '**Osasihitis (osastav)**: tegevus käib, tulemust ei ole või osa: proovisin saapaid, otsin jopet; ootama, armastama + osastav.',
    '**Eitus = alati osastav**: ma ei kandnud saapaid, ma ei saanud pakki, ärge saatke uut paari.',
    'Vene keeles: *заказал ботинки (результат) · примерял ботинки (процесс) · не носил ботинки*',
  ],
}, 'half');
const mine28 = purpose(B.planning('028_d_mine', 'Minu laused poele.', 'Kirjuta kolm lauset klienditeenindusele.',
  ['Mida sa tegid? (tellisin …, sain …)', 'Mida sa ei teinud? (ma ei …)', 'Mida sa palud? (Palun saatke …)'], 1),
'Need laused kasutab õpilane kõnes klienditeenindusega.');
const calc28 = purpose(block('028_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju saan tagasi, palju maksan?',
  instruction: 'Arvesta praegu, et pood saatis vale suuruse (tagasi saatmine on tasuta). R: saad tagasi saapad + saatekulu. J: maksad sisetallad.',
  columns: CALC28,
  rows: [
    { label: 'Saapad', values: CALC28.map((id) => (id === 'R' ? BOOTS.price : 0)), unit: '€' },
    { label: 'Saatekulu', values: CALC28.map((id) => (id === 'R' ? BOOTS.ship : 0)), unit: '€' },
    { label: 'Sisetallad', values: CALC28.map((id) => (id === 'J' ? BOOTS.insole : 0)), unit: '€' },
  ],
  ask: [
    { key: 'back', label: 'Saan tagasi', answers: CALC28.map((id) => byBranch(ROWS28, 'back', { scenario: 'poeviga' })[id]), unit: '€' },
    { key: 'pay', label: 'Maksan juurde', answers: CALC28.map((id) => byBranch(ROWS28, 'pay', { scenario: 'poeviga' })[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab kolm teed; poe info ja uudis muudavad, kes saatmise eest maksab.');
const calcHelp28 = help('028_p_help', [`R: ${num(BOOTS.price)} + ${num(BOOTS.ship)}.`, 'V: vahetus on tasuta, kui viga tegi pood.', `J: sisetallad ${euro(BOOTS.insole)}, raha tagasi ei saa.`]);
const call28 = stage(purpose(teach(block('028_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista e-poe klienditeenindusse.',
  instruction: 'Kõne 3–4 minutit. Õpetaja annab ühele teist klienditeeninduse kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja teenindaja. Seejärel vahetage rollid: Helgi tellis vale värvi lambi.',
  roleA: 'Helista poodi. Ütle, mida ja millal said ning mis on valesti. Küsi: **kas sinu suurus on laos**, **kuidas saapad tagasi saata ja kas see maksab**, **kas saab tagastada ka poes**, **millal raha tagasi tuleb**. Kui teenindaja lubab tagasi helistada, lepi kokku, millal.',
  roleB: `Sa oled e-poe Jalats teenindaja. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** must suurus 40 on otsas, uued tulevad ${estDate(SERVICE_B.black40, { case: 'l' })}. Pruun suurus 40 on laos. Saapaid saab tagastada ja vahetada tasuta meie poes ${SERVICE_B.store} (iga päev kell 10–21). Pakiautomaadi kaudu maksab tagasi saatmine ${num(BOOTS.back)} €, kui viga ei olnud meie oma. Raha tuleb tagasi ${SERVICE_B.money} jooksul. Tellimust pead kontrollima: lubad helistada tagasi homme hiljemalt kell ${SERVICE_B.callBy} (või saata e-kirja).\n\n**Rollivahetus (Helgi lamp):** Helgi tellis valge lambi, sai halli. Pood saadab kulleri tasuta, uus lamp tuleb kahe päeva pärast.`,
  foundPrompt: 'Mida sa teada said? (suurus 40, tagastamine poes, hind, raha, tagasihelistamine)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe teenindaja vastuseid töölehelt „Kodus”.',
}), 'Мини-S2 (звонок в учреждение): ученик объясняет проблему и уточняет. Магазин в Ülemiste бесплатно, чёрный 40 только 25.03, «перезвоню завтра до 12» — только если спросил. Следите за täis-/osasihitis.'),
'Infolünk: tasuta tagastamine poes ja suuruse saadavus selguvad ainult küsides.'), 5, 30, 'Kasuta', 'complain');
const twist28 = block('028_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! E-kiri poest.',
  lockText: 'Ava alles pärast kõnet klienditeenindusega.',
  from: 'E-pood Jalats',
  text: '„Kontrollisime Teie tellimust. Tellimuses on suurus **41** — selle suuruse valisite Teie. Seega ei saatnud me valet toodet.” Sa vaatad oma tellimuse kinnitust: tõesti, 41. Mida see muudab?',
});
const choice28 = purpose(block('028_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus saabastega.',
  instruction: 'Arvesta kõne ja uudisega. Mida sa teed?',
  options: Object.entries(CHOICES28).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Arvuta pärast uudist uuesti. Kirjuta 3–4 lauset: mida teed ja kus (pakiautomaat või pood), palju saad tagasi või maksad ja mis kuupäevaks.',
  minWords: 30, carry: 'saapad', carryLabel: 'Minu otsus: saapad',
}), 'Õpilane otsustab raha, aja ja tingimuste järgi; uudis muudab, kes maksab, aga ei nõua uut otsust.');
const carry28 = carryF('028', 'Tunni 29', 'Kirjuta kuupäev täpselt. Kui jätad saapad endale, kirjuta, miks.', ['Mida ma saabastega teen?', 'Palju saan tagasi või maksan?', 'Kokkulepe ja kuupäev', 'Mis jäi lahtiseks?']);
const analyse28 = stage(purpose(block('028_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kiri töötab paremini?',
  instruction: 'Kaks klienti kirjutavad e-poele. Kumb saab kiiremini abi ja miks?',
  options: [
    { id: '1', label: '„Teie pood on halb!!! Jope on vale. Raha tagasi kohe!”' },
    { id: '2', label: '„Tere! Sain 15. märtsil jope (tellimus 2281). Tellisin sinise, aga sain musta. Ma ei ole jopet kandnud. Palun vahetage see sinise vastu. Minu telefon on tellimuses. Aitäh!”' },
  ],
  askBackup: false, reasonPrompt: 'Mis peab kirjas olema? Kirjuta neli asja ja üks lause eitusega.', minWords: 15, carry: '',
}), 'Õpilane näeb hea kaebuse osi (millal, mis on valesti, mida ei teinud, palve, kontakt) — teisel juhul.'), 6, 18, 'Analüüsi ja kontrolli');
const helgi28 = block('028_p_helgi', 'text', 'white', '', {
  heading: 'Uus olukord: Helgi sai vale lambi',
  text: `Naaber Helgi: „Tellisin internetist valge laualambi ja sain selle eile, 16. märtsil, kätte. Aga tuli hall! Pood annab 14 päeva tagastamiseks. Ma ei ole lampi veel lahti võtnud. Ma ei tea, kuidas seda tagasi saata. Mida ma tegema peaksin?”\n\n*${NOTE}*`,
}, 'half');
const helgiTalk28 = purpose(teach({ ...B.speaking('028_p_helgi_talk', 'Nõusta Helgit.',
  'Räägi 2 minutit, ilma paberita: kellele helistada, mida öelda, kes maksab ja mis kuupäevaks. Kasuta üht eitavat lauset.',
  ['Kellele helistada?', 'Mida öelda?', 'Kes maksab ja millal?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Хельги; на 60-й секунде: «Aga ma viskasin karbi ära!» — ученик советует, что делать.'),
'Ülekanne tunnis: poe viga (tasuta), teine inimene.');
const crit28 = criteria('028_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma raha või kuupäevata.', d2: 'Otsus on põhjendatud raha, aja ja poe tingimustega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kes nüüd maksab ja kuidas seda vältida (pood, pakiautomaat).' },
  { name: 'Suhtlus', d0: 'Ei küsinud poelt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin suuruse, tagastamise koha ja hinna ning raha aja kohta; leppisime kokku tagasihelistamise.' },
  { name: 'Keel', d0: 'Sihitise vormid on valed.', d1: 'Mõned vormid on õiged.', d2: 'Täis- ja osasihitis õigesti, eituses osastav (ma ei kandnud saapaid).' },
]);
const desk28 = answersAtHome('028_t_desk', 'Teenindaja vastused ja võti', [
  `Teenindaja: must 40 tuleb ${estDate(SERVICE_B.black40, { case: 'l' })}, pruun 40 on laos. Poes ${SERVICE_B.store} tagastus ja vahetus tasuta. Pakiautomaat ${euro(BOOTS.back)}, kui viga polnud poe oma. Raha ${SERVICE_B.money}. Helistab tagasi homme hiljemalt kell ${SERVICE_B.callBy}.`,
  'Uudis (loe pärast kõnet): tellisid ise suuruse 41.',
  `Viimane päev tagastamiseks: ${estDate(deadline28)} (kätte ${estDate(GOT28)} + ${RETURN_DAYS} päeva).`,
  `Kui viga tegi pood: saan tagasi ${keyLine(ROWS28, 'back', { scenario: 'poeviga' })}; maksan ${keyLine(ROWS28, 'pay', { scenario: 'poeviga' })}. Minu viga, pakiautomaat: saan tagasi ${keyLine(ROWS28, 'back', { scenario: 'minu viga · automaat' })}, maksan saatmise eest ${keyLine(ROWS28, 'pay', { scenario: 'minu viga · automaat' })}; tulemus ${keyLine(ROWS28, 'net', { scenario: 'minu viga · automaat' })}. Minu viga, pood: tulemus ${keyLine(ROWS28, 'net', { scenario: 'minu viga · pood' })}.`,
  'Rollivahetus (Helgi): pood saadab kulleri tasuta, uus lamp kahe päeva pärast.',
]);
const mail28 = purpose(teach(halfOf(B.examWriting('028_t_mail', 'Kiri e-poele.',
  'Kirjuta e-poele, umbes 50 sõna. Kinnita, milles kokku leppisite.', 'teade', {
    situation: 'Sa rääkisid klienditeenindusega telefonis. Nüüd kinnitad kokkulepet kirjalikult. Kui jätad saapad endale, kirjuta, et sa neid ei tagasta.',
    points: ['mida ja millal said', 'mida sa saabastega teed', 'kus ja mis kuupäevaks', 'kuidas sinuga ühendust saab'],
    words: [40, 60], opening: 'Tere!', closing: '',
  })), 'W1: все 4 пункта; минимум один отрицательный глагол с osastav (ma ei ole saapaid kandnud). Ученик «J» пишет, что оставляет обувь и благодарит.'),
'Kodune kirjutamine: kokkulepe läheb kirjalikult edasi.');
const voice28 = purpose(halfOf(B.speaking('028_t_voice', 'Häälsõnum Marile.',
  'Mari küsib: „Mis sa saabastega tegid?” Vasta 60–90 sekundiga: mis juhtus (järjekorras), mida otsustasid ja palju see maksis.',
  ['Mis juhtus?', 'Mida otsustasin?', 'Palju maksis?'], [60, 90], 'Kõigepealt … · Siis selgus, et … · Lõpuks …')),
'Iga haru: ka „jätsin endale, sest …”. Mooduli 5 järjestussõnad tulevad tagasi.');
const TEACHER_PAGE_28 = {
  goal: 'Вернуть или обменять ботинки из e-poe: звонок в службу клиентов по карточке B, новость (41 выбрал сам), решение. Грамматика: täis-/osasihitis, eitus + osastav.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → заказ, правила, голосовое → станция 4 (расчёт) → станция 5: звонок → новость → решение + полоса. Märka — подсказкой; анализ и Хельги — дома.',
  hook: 'Без подсказки: «Kas sa oled midagi poodi tagasi viinud? Mis juhtus?»',
  plan: [
    '0–7: Meenuta — условия возврата мебели Артура (урок 27), сверка.',
    '7–22: Avasta — цель → заказ и правила → голосовое Мари → плюсы/минусы R, V, J → первый выбор.',
    '22–30: Märka — tellisin saapad / proovisin saapaid / ei kandnud saapaid; правило по кнопке; три своих предложения.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок по карточке B → новость → решение с запасным → полоса.',
    '72–80: Analüüsi — какое письмо в магазин лучше.',
    '80–90: Kontrolli — Хельги, 2 минуты без бумаги → самооценка. Дом: письмо-подтверждение, голосовое Мари.',
  ],
  sources: [
    `Срок: получено в понедельник ${estDate(GOT28)}, ${RETURN_DAYS} дней → последний день ${estDate(deadline28)} (${days(TODAY28, deadline28)} дней от сегодня).`,
    `Расчёт (ошибка магазина): получу назад ${keyLine(ROWS28, 'back', { scenario: 'poeviga' })}; доплачу ${keyLine(ROWS28, 'pay', { scenario: 'poeviga' })}.`,
    `После новости (ошибка моя): через pakiautomaat — возврат ${keyLine(ROWS28, 'back', { scenario: 'minu viga · automaat' })}, плачу за отправку ${keyLine(ROWS28, 'pay', { scenario: 'minu viga · automaat' })}, итог (+ получаю / − плачу) ${keyLine(ROWS28, 'net', { scenario: 'minu viga · automaat' })}; через магазин в Ülemiste (карточка B): итог ${keyLine(ROWS28, 'net', { scenario: 'minu viga · pood' })}.`,
    `Все ветки: R — сильный ответ: вернуть в магазине бесплатно до ${estDate(deadline28)}; через автомат −${euro(BOOTS.back)}. V — коричневый 40 сразу или чёрный 40 после ${estDate(SERVICE_B.black40)} (${days(SERVICE_B.black40, deadline28)} дней до конца срока); в магазине бесплатно. J — ${euro(BOOTS.insole)}, деньги не возвращаются; обоснованно, если ботинки нравятся. Не спросил о магазине — считаем через автомат, «Suhtlus» максимум 1. Ученик, который остался при решении после новости и объяснил, кто платит, получает 2 в «Uus info».`,
    'Смена ролей (Хельги): ошибка магазина — курьер бесплатно, новая лампа через 2 дня. Помощь Хельги (в уроке): позвонить, сказать дату и что пришло, коробка нужна — если выбросила, спросить магазин.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — служба клиентов (карточка в ключе), потом смена ролей: Хельги. Группа: два клиента с разными ветками, наблюдатель отмечает täis-/osasihitis.',
  errors: [
    '«Ma ei kandnud saapad» — ma ei kandnud saapaid (eitus → osastav).',
    '«Ma tellisin saapaid» (если результат) — tellisin saapad.',
    '«Saatke mulle uut paari» — saatke mulle uus paar (käskiv, täissihitis).',
    '«Palun helistage mind tagasi» — helistage mulle tagasi.',
  ],
  notes: [
    'Голос Мари (текст): «' + MARI_28 + '»',
    'Карточка B — в ключе у «Helista e-poe klienditeenindusse». Новость — после звонка.',
    'Магазин, цены и даты вымышлены. Реальное правило ЕС: 14 дней на отказ от покупки в интернете; здесь упрощено.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 29 „Kingitus ilma tšekita” — exchange a gift in a shop without a receipt; final: negotiate ==============
const L29 = 'b1v7-029';
const SWEATER = { price: 39.9, sale: 30 }; // the price tag; the shop's winter sale today −30 %
const NOW29 = pct(SWEATER.price, SWEATER.sale);
// card B of the shop assistant (only if asked): the purchase can be found by Kadri's client card → it counts as a
// receipt (gift card at the price paid); black M comes from another shop on Friday; grey M is in stock
const SHOP_B = { blackM: 'reedel', greyM: true };
const VALUE29 = branchTable({ 'ilma tšekita': { found: false }, 'tšekiga (või kliendikaardiga)': { found: true } }, null, (s) => {
  const card = s.found ? SWEATER.price : NOW29;
  return { card, lose: sum(SWEATER.price, -card) };
});
const CHOICES29 = {
  V: { name: 'Vahetan M-suuruse vastu (teine värv)' },
  T: { name: 'Ootan musta M-suurust' },
  K: { name: 'Võtan kinkekaardi' },
  A: { name: 'Jätan kampsuni ja annan selle kellelegi edasi' },
};
const KADRI_29 = 'Palju õnne veel kord! Kui kampsun ei sobi, vaheta see julgelt ära. Ostsin selle eelmisel laupäeval kaubanduskeskusest, poest „Lina”. Tšekki mul enam ei ole, aga ma maksin oma kliendikaardiga. Hinda ma täpselt ei mäleta, umbes nelikümmend eurot.';

const recall29 = purpose(B.planning('029_d_recall', 'Minu saapad.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma saabastega tegin?', 'Milles kokku leppisime ja mis kuupäevaks?', 'Palju sain tagasi või maksin?', 'Üks lause eitusega (ma ei …)'], 1),
  'Tunni 28 kokkulepe ja eitus + osastav on tänase tunni sisend.');
const missed29 = missed('029', 28, 'Näide: leppisin kokku, et viin saapad hiljemalt 29. märtsil poodi Ülemiste keskuses. Tagastus on seal tasuta, saan tagasi 82,89 €. Ma ei kandnud saapaid õues.');
const goal29 = block('029_d_goal', 'text', 'white', '', {
  heading: 'Kingitus, mis ei sobi',
  text: 'Kadri kinkis sulle sünnipäevaks musta kampsuni. See on ilus, aga liiga väike: suurus S, sinu suurus on M. Tšekki ei ole. Otsusta, mida teed, ja lepi poes kokku. Loe kõigepealt poe reegleid, siis kuula Kadrit.',
});
const rules29 = block('029_d_rules', 'text', 'white', '', {
  heading: 'Pood Lina: vahetus ja tagastus',
  text: [
    '**Tšekiga, 30 päeva jooksul:** raha tagasi, vahetus või kinkekaart ostuhinnaga.',
    '**Ilma tšekita:** vahetus või kinkekaart toote **praeguse** hinnaga. Raha tagasi ei anna.',
    '**Toode** peab olema kandmata ja sildiga.',
    `**Talvine allahindlus:** kõik kampsunid −${SWEATER.sale} %. Kampsuni silt: ${euro(SWEATER.price)}.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const kadri29 = voiceChat('029_d_kadri', L29, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-29.mp3', 16, KADRI_29,
  'Kus ja millal Kadri kampsuni ostis? Kas tal on tšekk? Kuidas ta maksis?', '20:15');
const fit29 = purpose(teach(halfOf(B.planning('029_d_fit', 'Mida teha?',
  'Arutage paaris või õpetajaga. Kirjuta kahe võimaluse kohta pluss ja miinus. Siis kirjuta, mida pead müüjalt küsima.',
  ['Vahetus: pluss ja miinus', 'Kinkekaart: pluss ja miinus', 'Mida pean müüjalt küsima?'], 1)),
'Один на один: обсуждаете. Подталкивайте к вопросу о клиентской карте Кадри (она упомянула её в голосовом).'),
'Õpilane seob reeglid ja Kadri info; viimane rida valmistab ette poe vestluse.');
const fitHelp29 = help('029_d_help', [
  'Ilma tšekita: kinkekaart praeguse hinnaga. Mis on kampsuni hind täna?',
  'Ostja maksis kliendikaardiga. Kas pood võiks ostu niimoodi leida?',
  'Kas kampsun on kandmata ja sildiga?',
], 'half');
const first29 = purpose(block('029_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa kampsuniga teeksid? (Hiljem võid muuta.)',
  options: [{ id: 'V', label: 'V · Vahetan M-suuruse vastu' }, { id: 'K', label: 'K · Võtan kinkekaardi' }, { id: 'A', label: 'A · Jätan ja annan edasi' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne müüja infot.');
const notice29 = block('029_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Mul **on tšekk**. ↔ Mul **ei ole tšekki**.',
    '2) Kas teil **on** seda **kampsunit** M-suuruses? · Kas teil on **suuremaid kampsuneid**?',
    '3) Ma **ei ole kampsunit** kandnud. · Ma **ei taha** raha, ma tahan **vahetada**.',
    'Mis juhtub sõnaga, kui lause on eitav? Mis vormis on sõna küsimuses „Kas teil on …?”',
  ].join('\n'),
}, 'half');
const rule29 = block('029_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Mul on** + nimetav: mul on tšekk. **Mul ei ole** + osastav: mul ei ole tšekki.',
    'Kui küsid, kas asja üldse on: **Kas teil on** (laos) + osastav: kas teil on seda kampsunit M-suuruses? Mitmus: suuremaid kampsuneid.',
    'Eitus: **ei** + osastav: ma ei ole kampsunit kandnud.',
    'Viisakas palve: **Kas ma saaksin** … vahetada? **Kas te võiksite** … ostu kontrollida?',
    'Vene keeles: *у меня нет чека · у вас есть этот свитер размера M?*',
  ],
}, 'half');
const mine29 = purpose(B.planning('029_d_mine', 'Minu laused poes.', 'Kirjuta kolm lauset müüjale.',
  ['Mis probleem on? (… ei sobi)', 'Mida mul ei ole? (Mul ei ole …)', 'Viisakas küsimus (Kas teil on …? / Kas ma saaksin …?)'], 1),
'Need laused kasutab õpilane vestluses müüjaga.');
const calc29 = purpose(block('029_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis on kinkekaardi väärtus?',
  instruction: `Tšekiga: kinkekaart ostuhinnaga (silt ${euro(SWEATER.price)}). Ilma tšekita: praegune hind = ${num(SWEATER.price)} € − ${SWEATER.sale} %. Kaotan = ${num(SWEATER.price)} € − kinkekaart.`,
  columns: ['Ilma tšekita', 'Tšekiga'],
  rows: [
    { label: 'Hind sildil', values: [SWEATER.price, SWEATER.price], unit: '€' },
    { label: 'Allahindlus täna', values: [SWEATER.sale, 0], unit: '%' },
  ],
  ask: [
    { key: 'card', label: 'Kinkekaart', answers: [byBranch(VALUE29, 'card')['ilma tšekita'], byBranch(VALUE29, 'card')['tšekiga (või kliendikaardiga)']], unit: '€' },
    { key: 'lose', label: 'Kaotan', answers: [byBranch(VALUE29, 'lose')['ilma tšekita'], byBranch(VALUE29, 'lose')['tšekiga (või kliendikaardiga)']], unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, miks tšekk (või kliendikaart) on oluline; müüja info muudab seda.');
const calcHelp29 = help('029_p_help', [`${SWEATER.sale} % = ${num(SWEATER.price)} × 0,${SWEATER.sale}.`, `Praegune hind: ${num(SWEATER.price)} − allahindlus.`, 'Tšekiga ei kaota sa midagi.']);
const call29 = stage(purpose(teach(block('029_p_call', 'infogap', 'white', 'g_use', {
  title: 'Räägi poes müüjaga.',
  instruction: 'Vestlus 3–4 minutit. Õpetaja annab ühele teist müüja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja müüja. Seejärel vahetage rollid: Ivan tahab kõrvaklappe vahetada.',
  roleA: 'Sa oled poes Lina. Ütle, mis probleem on ja et tšekki ei ole. Küsi: **kas ostu saab leida ka ilma tšekita**, **kas teil on seda kampsunit M-suuruses**, **kui ei ole, millal see tuleb**, **mis on kinkekaardi väärtus**. Leppige kokku, mida teete.',
  roleB: `Sa oled müüja. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** kui ostja nime (Kadri) ja ostu päeva teatakse, leiad ostu kliendikaardi järgi: see on sama kui tšekk — kinkekaart ostuhinnaga või vahetus. Raha tagasi saab ainult Kadri oma kaardile. Must M on selles poes otsas; teisest poest tuleb see **${SHOP_B.blackM}**, tasuta, ja sa helistad, kui see on kohal. Hall M on laos kohe. Kampsun peab olema sildiga.\n\n**Rollivahetus (Ivan, kõrvaklapid):** Ivan sai kingiks kahed ühesugused kõrvaklapid, tšekki ei ole, ostja nime ei tea. Kinkekaart praeguse hinnaga.`,
  foundPrompt: 'Mida sa teada said? (ilma tšekita, M-suurus, millal, kinkekaart)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe müüja vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — продавец. Поиск по клиентской карте и «чёрный M в пятницу» — только если спросил. Следите: mul ei ole tšekki, kas teil on … kampsunit.'),
'Infolünk: kliendikaart ja suurused selguvad ainult küsides; see muudab kinkekaardi väärtust.'), 5, 30, 'Kasuta', 'negotiate');
const twist29 = block('029_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kadri kirjutas.',
  lockText: 'Ava alles pärast vestlust müüjaga.',
  from: 'Kadri',
  text: '„Kas sa juba vahetasid? Ma unustasin öelda: mul on täpselt samasugune must kampsun. Mõtlesin, et meil oleks sama. Aga vaheta ikka, kui tahad!” Kas sinu otsus muutub? Mida sa Kadrile vastad?',
});
const choice29 = purpose(block('029_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus kampsuniga.',
  instruction: 'Arvesta vestluse ja uudisega. Mida sa teed?',
  options: Object.entries(CHOICES29).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed, mis väärtusega, millal ja mida ütled Kadrile.',
  minWords: 30, carry: 'kampsun', carryLabel: 'Minu otsus: kampsun',
}), 'Õpilane arvestab raha, suurust ja Kadri tundeid; iga valik on põhjendatult võimalik.');
const carry29 = carryF('029', 'Tunni 30', 'Kirjuta ka, mida ütled Kadrile.', ['Mida ma kampsuniga tegin?', 'Väärtus või kuupäev', 'Mida ütlen Kadrile?', 'Mis jäi lahtiseks?']);
const analyse29 = stage(purpose(block('029_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb klient saab paremini abi?',
  instruction: 'Kaks klienti räägivad müüjaga. Kumb vestlus on parem ja miks?',
  options: [
    { id: '1', label: '„Vahetage see ära. Tšekki ei ole.”' },
    { id: '2', label: '„Tere! Sain selle kingiks, aga see on liiga väike. Mul ei ole tšekki, aga ostja maksis kliendikaardiga. Kas te saaksite ostu kontrollida? Kas teil on seda M-suuruses?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb palve viisakaks ja selgeks? Kirjuta oma lause sama hästi.', minWords: 15, carry: '',
}), 'Õpilane näeb viisaka palve osi (probleem, mis puudub, lahendus, küsimus) — teisel juhul.'), 6, 18, 'Analüüsi ja kontrolli');
const ivan29 = block('029_p_ivan', 'text', 'white', '', {
  heading: 'Uus olukord: Ivani kõrvaklapid',
  text: `Ivan: „Sain sünnipäevaks kahed ühesugused kõrvaklapid. Tšekki ei ole ja ma ei tea, kes ühed kinkis. Mida ma poes ütlen?”\n\n*${NOTE}*`,
}, 'half');
const ivanTalk29 = purpose(teach({ ...B.speaking('029_p_ivan_talk', 'Nõusta Ivanit.',
  'Räägi 2 minutit, ilma paberita: mida poes öelda, mida küsida ja mis on parem — vahetus või kinkekaart.',
  ['Mida öelda?', 'Mida küsida?', 'Vahetus või kinkekaart?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Иван; на 60-й секунде: «Pakend on juba lahti.» — ученик меняет совет или объясняет.'),
'Ülekanne tunnis: kingitus ilma tšekita, teine asi.');
const crit29 = criteria('029_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma väärtuse või ajata.', d2: 'Otsus on põhjendatud väärtuse, suuruse ja Kadri soovidega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, miks muutsin otsust või jäin selle juurde, ja mida ütlen Kadrile.' },
  { name: 'Suhtlus', d0: 'Ei küsinud müüjalt.', d1: 'Küsisin üht-kaht asja.', d2: 'Küsisin kliendikaardi, suuruse ja kinkekaardi kohta ning leppisime kokku.' },
  { name: 'Keel', d0: 'Eitus ja küsimused on valed.', d1: 'Mõned vormid on õiged.', d2: 'Mul ei ole tšekki, Kas teil on … kampsunit, viisakas palve (Kas ma saaksin …?) õigesti.' },
]);
const desk29 = answersAtHome('029_t_desk', 'Müüja vastused ja võti', [
  `Müüja: ostu saab leida Kadri kliendikaardi järgi (nimi + päev) — see on nagu tšekk. Raha tagasi ainult Kadri kaardile. Must M tuleb teisest poest ${SHOP_B.blackM}, hall M on laos. Kampsun peab olema sildiga.`,
  'Uudis (loe pärast vestlust): Kadril on samasugune must kampsun.',
  `Kinkekaart: ${keyLine(VALUE29, 'card')}. Kaotan: ${keyLine(VALUE29, 'lose')}.`,
  'Rollivahetus (Ivan): ostja nime ei tea → kinkekaart praeguse hinnaga.',
]);
const msg29 = purpose(teach(halfOf(B.examWriting('029_t_msg', 'Sõnum Kadrile.',
  'Kirjuta Kadrile sõnum, umbes 50 sõna.', 'teade', {
    situation: 'Sa käisid poes. Kadri tahab teada, mis juhtus.',
    points: ['mida sa poes tegid', 'mis väärtusega või mis suurus', 'miks sa nii otsustasid', 'kuidas sa Kadrit tänad'],
    words: [40, 60], opening: 'Tšau, Kadri!', closing: '',
  })), 'W1: все 4 пункта, вежливо (Kadri подарила). Ветка A пишет, кому отдал и почему.'),
'Kodune kirjutamine: otsus läheb kirjalikult kinkijale.');
const voice29 = purpose(halfOf(B.speaking('029_t_voice', 'Häälsõnum poele.',
  'Jäta poele 60–90-sekundiline sõnum: kes sa oled, mis kokkulepe oli ja millal tuled. Kui võtsid kinkekaardi või jätsid kampsuni, küsi poelt üks küsimus.',
  ['Kes ma olen?', 'Mis oli kokkulepe?', 'Millal tulen?'], [60, 90], 'Tere, ma … · Me leppisime kokku, et … · Ma tulen …')),
'Iga haru: ka kinkekaardi võtnu teatab, millal ta tuleb (või et ta ei tule).');
const TEACHER_PAGE_29 = {
  goal: 'Обменять подарок без чека: разговор с продавцом по карточке B, новость (у Кадри такой же свитер), решение. Грамматика: mul ei ole + osastav, «Kas teil on …?».',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → правила, голосовое → станция 4 (расчёт) → станция 5: разговор → новость → решение + полоса. Märka — подсказкой; анализ и Иван — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi saanud kingituse, mis ei sobinud? Mida sa tegid?»',
  plan: [
    '0–7: Meenuta — решение с ботинками (урок 28), сверка.',
    '7–22: Avasta — цель → правила магазина → голосовое Кадри → плюсы/минусы → первый выбор.',
    '22–30: Märka — mul on tšekk / mul ei ole tšekki, kas teil on … kampsunit; правило по кнопке; три своих предложения.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — разговор с продавцом по карточке B → новость → решение с запасным → полоса.',
    '72–80: Analüüsi — какой клиент получает помощь лучше.',
    '80–90: Kontrolli — Иван, 2 минуты → самооценка. Дом: сообщение Кадри, голосовое в магазин.',
  ],
  sources: [
    `Расчёт: сегодня цена ${euro(NOW29)} (${num(SWEATER.price)} − ${SWEATER.sale} %); подарочная карта ${keyLine(VALUE29, 'card')}; потеря ${keyLine(VALUE29, 'lose')}.`,
    'Карточка B: покупку находят по клиентской карте Кадри (если ученик назвал имя и день) → как с чеком: карта на 39,90 € или обмен; деньги — только Кадри на её карту. Чёрный M — в пятницу из другого магазина, серый M есть.',
    'Все ветки: V — серый M сразу (после новости: «у нас будут разные цвета — тоже хорошо»). T — чёрный M в пятницу: как у Кадри (новость делает T приятнее, но не обязательной). K — карта 39,90 € (если спросил о клиентской карте) или 27,93 € (не спросил: «Suhtlus» максимум 1). A — оставить и отдать (например, Мари): нужно объяснить, что сказать Кадри. Любое обоснованное = 2 в «Otsus»; «Uus info» = 2, если ученик сказал, что ответит Кадри.',
    'Смена ролей (Иван): без чека и без имени покупателя — подарочная карта по текущей цене.',
  ].join('\n'),
  groups: 'Пара: A — покупатель, B — продавец (карточка в ключе), потом смена ролей: Иван. Группа: «магазин» с двумя продавцами, покупатели по очереди.',
  errors: [
    '«Mul ei ole tšekk» — mul ei ole tšekki.',
    '«Kas teil on see kampsun M?» — kas teil on seda kampsunit M-suuruses?',
    '«Ma ei kandnud kampsun» — ma ei ole kampsunit kandnud.',
    '«Ma tahan vahetama» — ma tahan vahetada.',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_29 + '»',
    'Карточка B — в ключе у «Räägi poes müüjaga». Новость — после разговора.',
    'Магазин, цены вымышлены. Правило «без чека — по текущей цене» — правило магазина, не закон.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 30 „Minu talvejope” — module defence: a jacket with a stiff zip and a lower price online; final: plan =====
const L30 = 'b1v7-030';
const JACKET = { price: 69.9, online: 54.9, delivery: 3.99 };
const BOUGHT30 = '2027-03-27'; // Saturday
const TODAY30 = '2027-03-29'; // Monday
const GUARANTEE_DAYS = 7;
// card B of the shop manager (only if asked): the price difference as a gift card; the zip is faulty → exchange now
const MANAGER_B = { diffAs: 'kinkekaardina', size: 'L', repairDays: 5 };
const CHOICES30 = {
  T: { name: 'Tagastan jope ja ostan sama e-poest' },
  H: { name: 'Küsin hinnavahet ja vahetan luku pärast jope' },
  V: { name: 'Vahetan ainult luku pärast sama jope vastu' },
  J: { name: 'Jätan jope nii, nagu see on' },
};
const DIFF30 = sum(JACKET.price, -JACKET.online);
const ROWS30 = branchTable(CHOICES30, null, (c, _s, { branch }) => {
  const cost = branch === 'T' ? sum(JACKET.online, JACKET.delivery) : branch === 'H' ? sum(JACKET.price, -DIFF30) : JACKET.price;
  return { cost, save: sum(JACKET.price, -cost) };
});
const CALC30 = Object.keys(CHOICES30);
const guaranteeEnd = (() => { const d = new Date(`${BOUGHT30}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + GUARANTEE_DAYS); return d.toISOString().slice(0, 10); })();
const KADRI_30 = 'Tšau! Sa näitasid eile oma uut talvejopet. Väga ilus! Aga kas sa tead, et sama jope on Tipu e-poes praegu viiskümmend neli eurot ja üheksakümmend senti? Ja minu sõbral oli samal jopel lukk katki. Kontrolli ka enda oma!';
const NOTICES30 = [
  ['Kingapood Samm', ['Kevadine vahetusnädal: too vanad saapad, saad uutelt −15 %. Vahetus ja tagastus 30 päeva tšekiga.']],
  ['Elektroonikapood Volt', ['Kõik telefonid 24 kuu järelmaksuga. Interneti tellimused saab tagastada 14 päeva jooksul.']],
  ['Kirbuturg laupäeviti', ['Müü oma vanu riideid ja mänguasju! Laua rent 5 €. Kauplemine kell 9–14.']],
  ['Rätsep Nõel', ['Parandame lukke, lühendame pükse. Jope luku vahetus 15 € kuni 25 €, valmis 3 päevaga.']],
  ['Lasteriiete pood Tibu', ['Ostame kasutatud lasteriideid. Too need puhtana, maksame kohe.']],
  ['Toidupood Kodupood', ['Igal õhtul pärast kella 20 on värske leib ja saiad −50 %.']],
];

const recall30 = purpose(B.planning('030_d_recall', 'Minu kampsun.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma kampsuniga tegin?', 'Mis väärtusega või mis kuupäeval?', 'Mida ma Kadrile ütlesin?'], 1),
  'Tunni 29 otsus ja viisakas suhtlus on kaitse ettevalmistus.');
const missed30 = missed('030', 29, 'Näide: poes leiti ost Kadri kliendikaardi järgi. Ootan musta M-suurust, see tuleb reedel. Kadrile ütlesin, et meil on nüüd samasugused kampsunid.');
const goal30 = block('030_d_goal', 'text', 'white', '', {
  heading: 'Minu talvejope',
  text: `Mooduli kaitse. Ostsid laupäeval, ${estDate(BOUGHT30, { case: 'l' })}, matkapoest Tipp talvejope ${euro(JACKET.price)} eest. Pühapäeval märkasid, et lukk jääb kinni. Täna on esmaspäev, ${estDate(TODAY30)}. Kõigepealt kontrolli oma lugemist: kuulutused ja olukorrad. Siis loe poe reegleid, kuula Kadrit, lepi poega kokku ja kaitse oma otsust.`,
});
const read30 = purpose(teach(B.adsmatch('030_d_read', 'Loe teateid.',
  'Millist teadet (A–F) vajab iga inimene? Kirjuta täht. Üks teade jääb üle.', NOTICES30, [
    ['Oleg tahab oma poja vanad riided kohe raha eest ära müüa.', 'E'],
    ['Helgi tahab laupäeval oma vanu asju ise müüa.', 'C'],
    ['Mari ostis internetist telefoni ja kahetseb seda.', 'B'],
    ['Liina tahab osta odavat leiba.', 'F'],
    ['Ivani jope lukk on katki, aga jope on hea.', 'D'],
  ]), 'Mooduli kontroll, lugemine (Harno B1 lugemine 1). Ключ: Oleg E · Helgi C · Mari B · Liina F · Ivan D; A лишнее. Порог 4/5.'),
'Mooduli kontroll: Harno R1 kuulutused ↔ olukorrad ilma abita.');
const rules30 = block('030_d_rules', 'text', 'white', '', {
  heading: 'Matkapood Tipp: reeglid',
  text: [
    '**Tagastus 14 päeva jooksul:** toode kandmata, hinnasilt küljes, tšekiga → raha tagasi kaardile.',
    '**Vigane toode:** vahetame või parandame kahe aasta jooksul (ka ilma sildita).',
    `**Hinnagarantii:** kui leiad sama toote meie e-poest ${GUARANTEE_DAYS} päeva jooksul odavamalt, hüvitame vahe.`,
    `**E-pood Tipp:** kohaletoomine ${euro(JACKET.delivery)}.`,
    `**Tšekk:** talvejope „Arktika”, suurus L, ${euro(JACKET.price)}, makstud kaardiga, ${estDate(BOUGHT30)}.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const kadri30 = voiceChat('030_d_kadri', L30, 'Kadri saatis häälsõnumi.', 'Kadri', 'K', 'kadri-30.mp3', 16, KADRI_30,
  'Palju maksab sama jope e-poes? Mis juhtus Kadri sõbra jopega?', '8:40');
const check30 = purpose(teach(halfOf(B.planning('030_d_check', 'Mis on minu probleemid?',
  'Arutage paaris või õpetajaga. Kirjuta kaks probleemi ja iga probleemi kohta, mida poe reeglid ütlevad.',
  ['Probleem 1 ja reegel', 'Probleem 2 ja reegel', 'Mida pean poelt küsima?'], 1)),
'Один на один: ученик сам находит две проблемы (цена в e-poes, замок) и связывает их с правилами. Не подсказывайте этикетку!'),
'Õpilane seob Kadri info ja reeglid; see on kaitse alus.');
const checkHelp30 = help('030_d_help', [
  'Mis on jope hind e-poes? Mis juhtus teise inimese jopega?',
  `Hinnagarantii: ${GUARANTEE_DAYS} päeva alates ostust. Mis kuupäevani see kehtib?`,
  'Sinu lukk jääb kinni. Mida teeb pood vigase tootega?',
], 'half');
const first30 = purpose(block('030_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa jopega teeksid? (Hiljem võid muuta.)',
  options: [{ id: 'T', label: 'T · Tagastan' }, { id: 'H', label: 'H · Küsin hinnavahet' }, { id: 'V', label: 'V · Vahetan' }, { id: 'J', label: 'J · Jätan nii' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne juhataja infot ja uudist.');
const notice30 = block('030_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Mooduli vormid.',
  lines: [
    '1) Ostsin **jope**. · Ma **ei ole jopet** õues kandnud.',
    '2) Kas teil on **seda jopet** L-suuruses? · Mul **ei ole aega** oodata.',
    '3) Kaks **eurot** · viisteist **eurot** · palju **kliente** · kilo **õunu**.',
    'Leia igast reast põhjus, miks sõna on osastavas või mitte. Kirjuta oma kaitsest üks lause iga rea kohta.',
  ].join('\n'),
}, 'half');
const rule30 = block('030_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Kogus ja arv (2, 15, palju, kilo) + osastav: viisteist eurot, palju kliente.',
    'Täissihitis = tulemus: ostsin jope. Osasihitis = protsess või eitus: ei ole jopet kandnud.',
    'Mul on + nimetav; mul ei ole + osastav: mul ei ole aega.',
    'Tagasi moodulitest 4–5: hiljemalt, tagasi helistama, kokku leppima; kõigepealt, siis, lõpuks.',
  ],
}, 'half');
const calc30 = purpose(block('030_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju jope mulle lõpuks maksab?',
  instruction: `T: e-poe hind + kohaletoomine. H: poe hind − hinnavahe (kinkekaart). V ja J: poe hind. Säästan = ${num(JACKET.price)} € − jope maksab.`,
  columns: CALC30,
  rows: [
    { label: 'Hind poes', values: CALC30.map(() => JACKET.price), unit: '€' },
    { label: 'Hind e-poes', values: CALC30.map(() => JACKET.online), unit: '€' },
  ],
  ask: [
    { key: 'cost', label: 'Jope maksab mulle', answers: CALC30.map((id) => byBranch(ROWS30, 'cost')[id]), unit: '€' },
    { key: 'save', label: 'Säästan', answers: CALC30.map((id) => byBranch(ROWS30, 'save')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab neli teed; juhataja info ja uudis muudavad, mis on võimalik.');
const calcHelp30 = help('030_p_help', [`Hinnavahe: ${num(JACKET.price)} − ${num(JACKET.online)}.`, `T: ${num(JACKET.online)} + ${num(JACKET.delivery)}.`, 'V ja J: hind ei muutu.']);
const call30 = stage(purpose(teach(block('030_p_call', 'infogap', 'white', 'g_use', {
  title: 'Lepi poe juhatajaga kokku.',
  instruction: 'Vestlus 3–4 minutit. Õpetaja annab ühele teist juhataja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja juhataja. Seejärel vahetage rollid.',
  roleA: 'Sa oled poes Tipp. Selgita järjekorras, mis juhtus. Küsi: **kas pood maksab hinnavahe ja kuidas**, **mida pood lukuga teeb**, **kas sinu suurust on laos**, **mis tingimustel saab jope tagastada**. Lõpus korda kokkulepet.',
  roleB: `Sa oled poe Tipp juhataja. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** hinnavahe maksad ${MANAGER_B.diffAs}, kui ostja küsib (kehtib 1 aasta). Lukk on vigane: vahetate jope kohe sama mudeli vastu; suurust ${MANAGER_B.size} on laos üks. Kui klient ei taha vahetust, parandate luku ${MANAGER_B.repairDays} päevaga tasuta. Raha tagasi kaardile ainult siis, kui jope on kandmata ja hinnasilt on küljes.\n\n**Rollivahetus:** nüüd on klient Kadri sõber. Tema jope lukk on katki, ta ostis jope 3 kuud tagasi, silti ei ole. Vastus: tasuta parandus.`,
  foundPrompt: 'Mida sa juhatajalt teada said? (hinnavahe, lukk, suurus, tagastamine)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe juhataja vastuseid töölehelt „Kodus”.',
}), 'Мини-S2: ученик объясняет по порядку (lihtminevik, kõigepealt / siis) и уточняет условия. Hinnavahe «kinkekaardina», обмен прямо сейчас — только если спросил.'),
'Infolünk: kuidas hinnavahe makstakse ja mida tehakse lukuga, selgub ainult küsides.'), 5, 30, 'Kasuta', 'plan');
const twist30 = block('030_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kodus.',
  lockText: 'Ava alles pärast vestlust juhatajaga.',
  from: 'Sina ise',
  text: 'Sa vaatad kodus jopet uuesti: hinnasilt on ära lõigatud. Sa lõikasid selle pühapäeval ise ära, sest see segas. Mida sa nüüd teha saad? Mis jääb võimalikuks?',
});
const choice30 = purpose(block('030_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu kokkulepe poega.',
  instruction: 'Arvesta vestluse ja uudisega. Mida sa teed?',
  options: Object.entries(CHOICES30).map(([id, c]) => ({ id, label: `${id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed, palju jope sulle maksab, millal ja miks see on parim. Kui mõni variant ei ole enam võimalik, selgita, miks.',
  minWords: 30, carry: 'jope', carryLabel: 'Minu kokkulepe: jope',
}), 'Uudis teeb T võimatuks (silt); H, V ja J jäävad. Võti ütleb, mida T-haru teeb.');
const carry30 = carryF('030', 'Mooduli 7', 'Kirjuta ka, kas pead poodi veel minema.', ['Minu kokkulepe', 'Palju jope maksab', 'Millal ja kus?', 'Mis jäi lahtiseks?']);
const defence30 = stage(purpose(teach({ ...B.speaking('030_p_defence', 'Kaitse oma kokkulepet.',
  'Räägi 2–4 minutit, ilma paberita: mis juhtus (järjekorras), mida küsisid, milles kokku leppisite, palju see maksab ja miks. Siis vasta õpetaja kahele küsimusele.',
  ['Mis juhtus?', 'Milles kokku leppisime?', 'Miks see on parim?'], [120, 240]), inLesson: true },
'Защита модуля 6. Два вопроса экзаменатора: «Mis oleks juhtunud, kui silt oleks alles olnud?» и «Mida sa soovitaksid sõbrale, kes ostab jope e-poest?». Проверьте ≥ 2 элемента прежних модулей: lihtminevik + kõigepealt/siis/lõpuks (м5), hiljemalt / kokku leppima / tagasi helistama (м4).'),
'Mooduli kaitse: õpilane lepib kokku ja kaitseb tagastuse või vahetuse otsust.'), 6, 18, 'Analüüsi ja kontrolli');
const crit30 = criteria('030_p_criteria', [
  { name: 'Otsus', d0: 'Kokkulepet ei ole.', d1: 'Kokkulepe on, aga ilma raha või ajata.', d2: 'Kokkulepe on põhjendatud raha, aja ja poe reeglitega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, mis jääb võimalikuks, ja muutsin plaani või näitasin, miks see ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei küsinud juhatajalt.', d1: 'Küsisin üht-kaht asja.', d2: 'Selgitasin järjekorras, küsisin hinnavahe, luku ja tagastuse kohta ning kordasin kokkulepet.' },
  { name: 'Keel', d0: 'Kaitse on raskesti arusaadav.', d1: 'Arusaadav, aga osastav ja sihitis on sageli valed.', d2: 'Arusaadav; kogus + osastav, täis- ja osasihitis, eitus ning järjestussõnad õigesti.' },
]);
const desk30 = answersAtHome('030_t_desk', 'Juhataja vastused ja võti', [
  `Juhataja: hinnavahe ${euro(DIFF30)} ${MANAGER_B.diffAs} (kui küsid). Lukk on vigane → vahetus kohe (suurus ${MANAGER_B.size} on laos) või parandus ${MANAGER_B.repairDays} päevaga. Raha tagasi ainult kandmata ja sildiga.`,
  'Uudis (loe pärast vestlust): hinnasilt on ära lõigatud → tagastus raha eest ei ole võimalik; vahetus (vigane lukk) ja hinnavahe on.',
  `Jope maksab: ${keyLine(ROWS30, 'cost')}; säästan: ${keyLine(ROWS30, 'save')} (H: maksid ${euro(JACKET.price)}, saad ${euro(DIFF30)} kinkekaardi; jope maksab ${euro(byBranch(ROWS30, 'cost').H)}, kui kasutad kinkekaardi). Hinnagarantii kuni ${estDate(guaranteeEnd)}.`,
  'Lugemine: Oleg E · Helgi C · Mari B · Liina F · Ivan D. Üle jääb A.',
]);
const mail30 = purpose(teach(halfOf(B.examWriting('030_t_mail', 'Kiri poele.',
  'Kirjuta poele Tipp kiri, umbes 50 sõna. Kinnita kokkulepet.', 'teade', {
    situation: 'Sa leppisid poe juhatajaga kokku. Nüüd kinnitad seda kirjalikult.',
    points: ['mida ja millal ostsid', 'mis oli probleem', 'milles kokku leppisite', 'kuidas sinuga ühendust saab'],
    words: [40, 60], opening: 'Tere!', closing: '',
  })), 'Mooduli kontroll, kirjutamine (W1): все 4 пункта, ≥ 1 eitus + osastav, ≥ 1 kogus + osastav (viisteist eurot).'),
'Mooduli kontroll, kirjutamine: õpilane kinnitab poele kirjalikult kokkulepet nelja punktiga (W1).');
const voice30 = purpose(halfOf(B.speaking('030_t_voice', 'Häälsõnum Kadrile.',
  'Vasta Kadrile 60–90 sekundiga: aitäh info eest, mis poes juhtus ja milles kokku leppisid.',
  ['Aitäh …', 'Mis juhtus?', 'Kokkulepe'], [60, 90], 'Aitäh, et … · Kõigepealt … · Lõpuks leppisime kokku, et …')),
'Iga haru saab vastata, ka „jätsin jope nii, sest …”.');
const TEACHER_PAGE_30 = {
  goal: 'Защита модуля 6: R1-проверка, куртка (цена в e-poes, замок), договорённость с заведующим по карточке B, новость (ярлык срезан), защита 2–4 мин, письмо W1.',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → R1 (проверка) → правила и голосовое → станция 5: разговор → новость → решение → защита. Märka и расчёт — дома.',
  hook: 'Без подсказки: «Mida sa teed, kui näed oma uut asja teises poes odavamalt?»',
  plan: [
    '0–7: Meenuta — решение со свитером (урок 29), сверка.',
    '7–22: Avasta — цель → R1 проверка (без помощи, 7 мин) → правила и чек → голосовое Кадри → две проблемы и правила.',
    '22–30: Märka — формы модуля (kogus + osastav, täis-/osasihitis, mul ei ole) + возврат м4–м5.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — разговор с заведующим по карточке B → новость → решение с запасным → полоса.',
    '72–90: Analüüsi ja kontrolli — защита 2–4 мин + два вопроса → самооценка. Дом: письмо в магазин (W1), голосовое Кадри.',
  ],
  sources: [
    'R1: Oleg E · Helgi C · Mari B · Liina F · Ivan D; лишнее A. Порог модуля: 4 из 5.',
    `H: заплачено 69,90 €, разница 15 € — подарочной картой, поэтому «54,90 €» — только если карта будет использована. Расчёт: куртка мне стоит ${keyLine(ROWS30, 'cost')}; экономия ${keyLine(ROWS30, 'save')}. Разница ${euro(DIFF30)}; гарантия цены ${GUARANTEE_DAYS} дней: куплено ${estDate(BOUGHT30)} → до ${estDate(guaranteeEnd)} (сегодня ${estDate(TODAY30)}, ${days(TODAY30, guaranteeEnd)} дней осталось).`,
    `Новость (ярлык срезан): T невозможно — вернуть за деньги нельзя. T-ветка: новый план H или V (2 в «Uus info», если объяснил). H — разница ${euro(DIFF30)} подарочной картой (только если спросил «как»; если думал, что деньгами, — уточнить) + обмен из-за замка: куртка стоит ${euro(byBranch(ROWS30, 'cost').H)}. V — обмен по дефекту, без ярлыка тоже можно (2 года). J — обосновать (замок можно починить бесплатно за ${MANAGER_B.repairDays} дней). Любая обоснованная ветка = 2 в «Otsus».`,
    'Защита: по критериям; проверить ≥ 2 элемента м4–м5 (järjestus, lihtminevik, hiljemalt, kokku leppima). Письмо: 4 пункта.',
  ].join('\n'),
  groups: 'Пара: A — покупатель, B — заведующий (карточка в ключе), потом смена ролей: друг Кадри. Защита — по одному. Группа: остальные задают по одному вопросу.',
  errors: [
    '«Ma ostsin jopet» (результат) — ostsin jope.',
    '«Mul ei ole silt» — mul ei ole silti.',
    '«Viisteist euro» — viisteist eurot.',
    'Защита без порядка — попросите «Mis juhtus kõigepealt?»',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_30 + '»',
    'Карточка B — в ключе у «Lepi poe juhatajaga kokku». Новость — после разговора.',
    'Магазин, цены и даты вымышлены. Гарантия цены — правило магазина, не закон.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. Чтение R1 — отдельно (4/5).',
  ],
};

export const MODULE = {
  id: 'b1v7-module-06',
  course: 'b1v7',
  title: 'Ostud ja tagastus',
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
  [L26]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Soolaleib Arturile',
    canDo: 'Ma kirjutan täpse ostunimekirja (kaks kilo kartuleid, pakk juustu), võrdlen poode hinna ja aja järgi, küsin puuduva info ja otsustan, kust osta, ka siis, kui nimekiri muutub.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Arturi pidu: kolm poodi ja häälsõnum.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Arturile ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Liinale ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_26,
    discover: [
      stage(recall26, 1, 7, 'Meenuta'), missed26,
      stage(goal26, 2, 15, 'Avasta'), shops26, prices26, artur26, fit26, fitHelp26, first26,
      stage(notice26, 3, 8, 'Märka'), rule26, list26,
    ],
    practice: [stage(calc26, 4, 12, 'Harjuta'), calcHelp26, call26, twist26, choice26, carry26, analyse26, ivan26, ivanTalk26, crit26],
    transfer: [desk26, liina26, reply26, voice26, vocab('026_t_vocab', 'soolaleib, külaline, ostunimekiri, kilo, pakk, purk, päts, karp, liiter, taimetoitlane, kohaletoomine, odav, kallis, alles jääma', ['hiljemalt', 'kokku leppima', 'võiksime']), harjuta('026_t_harjuta', 'kogus + osastav (kaks kilo kartuleid, kümme muna)')],
  },
  [L27]: {
    noGames: true,
    title: 'Mööbel kuulutusest',
    canDo: 'Ma leian kuulutusest vajaliku info, küsin müüjalt seisukorra, hinna, transpordi ja tagastamise kohta ning soovitan põhjendatult, kust osta.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kuulutused, Arturi soov ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista müüjale ja soovita.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Minu kuulutus ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_27,
    discover: [
      stage(recall27, 1, 7, 'Meenuta'), missed27,
      stage(goal27, 2, 15, 'Avasta'), ads27, artur27, fit27, fitHelp27, first27,
      stage(notice27, 3, 8, 'Märka'), rule27, mine27,
    ],
    practice: [stage(calc27, 4, 12, 'Harjuta'), calcHelp27, call27, twist27, choice27, carry27, analyse27, oleg27, olegTalk27, crit27],
    transfer: [desk27, ad27, voice27, vocab('027_t_vocab', 'kuulutus, müüma, ostma, kasutatud, eraisik, seisukord, kriimustus, logisema, transport, kaubelda, tagasi võtma, tagastusõigus, tööpäev', ['kilo', 'pakk', 'kohaletoomine']), harjuta('027_t_harjuta', 'mitmuse osastav (toole, raamatuid, riideid)')],
  },
  [L28]: {
    noGames: true,
    title: 'Saapad tagasi',
    canDo: 'Ma selgitan klienditeenindusele, mis on valesti, küsin tagastamise ja vahetuse tingimusi, lepin kokku ja kinnitan kokkuleppe kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Tellimus, poe reeglid ja Mari kogemus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista poodi ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri e-poele ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_28,
    discover: [
      stage(recall28, 1, 7, 'Meenuta'), missed28,
      stage(goal28, 2, 15, 'Avasta'), order28, mari28, fit28, fitHelp28, first28,
      stage(notice28, 3, 8, 'Märka'), rule28, mine28,
    ],
    practice: [stage(calc28, 4, 12, 'Harjuta'), calcHelp28, call28, twist28, choice28, carry28, analyse28, helgi28, helgiTalk28, crit28],
    transfer: [desk28, mail28, voice28, vocab('028_t_vocab', 'tellimus, kätte saama, tagastama, vahetama, suurus, laos, otsas, kandmata, karp, saatekulu, pakiautomaat, klienditeenindus, tagasi helistama', ['kuulutus', 'tagasi võtma', 'eraisik']), harjuta('028_t_harjuta', 'täis- ja osasihitis, eitus + osastav')],
  },
  [L29]: {
    noGames: true,
    title: 'Kingitus ilma tšekita',
    canDo: 'Ma selgitan poes viisakalt, et kingitus ei sobi ja tšekki ei ole, küsin võimalusi ja lepin kokku vahetuse või kinkekaardi.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Poe reeglid, Kadri sõnum ja esimene mõte.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, räägi müüjaga ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Kadrile ja häälsõnum poele.' },
    },
    teacherPage: TEACHER_PAGE_29,
    discover: [
      stage(recall29, 1, 7, 'Meenuta'), missed29,
      stage(goal29, 2, 15, 'Avasta'), rules29, kadri29, fit29, fitHelp29, first29,
      stage(notice29, 3, 8, 'Märka'), rule29, mine29,
    ],
    practice: [stage(calc29, 4, 12, 'Harjuta'), calcHelp29, call29, twist29, choice29, carry29, analyse29, ivan29, ivanTalk29, crit29],
    transfer: [desk29, msg29, voice29, vocab('029_t_vocab', 'kingitus, kinkima, tšekk, kliendikaart, kinkekaart, allahindlus, praegune hind, silt, sobima, värv, suurus, viisakas', ['tagastama', 'vahetama', 'kandmata']), harjuta('029_t_harjuta', 'mul ei ole + osastav ja „Kas teil on …?”')],
  },
  [L30]: {
    noGames: true,
    title: 'Minu talvejope',
    canDo: 'Ma loen kuulutusi ja teateid, selgitan poes järjekorras, mis juhtus, lepin kokku tagastuse või vahetuse, kaitsen seda suuliselt ja kinnitan kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Lugemise kontroll, reeglid ja Kadri sõnum.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, lepi kokku ja kaitse oma otsust.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri poele ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_30,
    discover: [
      stage(recall30, 1, 7, 'Meenuta'), missed30,
      stage(goal30, 2, 15, 'Avasta'), read30, rules30, kadri30, check30, checkHelp30, first30,
      stage(notice30, 3, 8, 'Märka'), rule30,
    ],
    practice: [stage(calc30, 4, 12, 'Harjuta'), calcHelp30, call30, twist30, choice30, carry30, defence30, crit30],
    transfer: [desk30, mail30, voice30, vocab('030_t_vocab', 'talvejope, lukk, vigane, hinnasilt, hinnagarantii, hinnavahe, hüvitama, parandama, juhataja, kokkulepe', ['kinkekaart', 'tšekk', 'kliendikaart']), harjuta('030_t_harjuta', 'mooduli 6 sõnad ja vormid')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '026_p_calc': [
    'Kokku = 2 × kartulid (1 kg) + ülejäänud nimekiri + kohaletoomine (ainult E).',
    `Kokku: ${keyLine(ROWS26, 'total', { scenario: 'nimekiri' })}. Alles ${BUDGET26} €-st: ${keyLine(ROWS26, 'left', { scenario: 'nimekiri' })}.`,
  ],
  '027_p_calc': [
    'Kokku = hind + transport; C hind = 149 € − 20 %.',
    `Kokku: ${keyLine(pick(ROWS27, CALC27), 'total', { scenario: 'kuulutus' })}. Alles ${BUDGET27} €-st: ${keyLine(pick(ROWS27, CALC27), 'left', { scenario: 'kuulutus' })}.`,
  ],
  '028_p_calc': [
    'Kui viga tegi pood: tagasi saatmine on tasuta; R saab tagasi saapad + saatekulu.',
    `Saan tagasi: ${keyLine(ROWS28, 'back', { scenario: 'poeviga' })}. Maksan: ${keyLine(ROWS28, 'pay', { scenario: 'poeviga' })}.`,
  ],
  '029_p_calc': [
    `Ilma tšekita: kinkekaart praeguse hinnaga (${num(SWEATER.price)} − ${SWEATER.sale} %); tšekiga: ostuhinnaga.`,
    `Kinkekaart: ${keyLine(VALUE29, 'card')}. Kaotan: ${keyLine(VALUE29, 'lose')}.`,
  ],
  '030_p_calc': [
    'T: e-poe hind + kohaletoomine; H: poe hind − hinnavahe; V ja J: poe hind.',
    `Jope maksab: ${keyLine(ROWS30, 'cost')}. Säästan: ${keyLine(ROWS30, 'save')}.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
