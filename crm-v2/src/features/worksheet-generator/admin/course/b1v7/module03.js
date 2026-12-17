// „B1 V7 pilot” module 3 „Teenused ja asjaajamine” (5 lessons, methodology V7 — docs/V7_PILOT.md, pattern of module01.js).
// Five separate everyday service problems, no continuous storyline: the learner is the hero of each one and decides
// with numbers; a pair task with a closed card B (with answers for the role swap), news that changes the decision,
// a 2-minute transfer to a new person, criteria 0/1/2.
// 11 Pakk teel → 12 Telefon läks katki → 13 Buss jäi hiljaks → 14 ID-kaart aegub → 15 Uus pakett.
// Grammar axis of the module: the past (lihtminevik, täisminevik), the official register (Teie, palun + -da,
// umbisikuline -takse/-dakse) and polite advice with -ks-.
// All companies, prices and rules are invented or simplified learning material, not legal or consumer advice.
import { B, teach } from '../blocks.js';
import { finishV7 } from './finish.js';

const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, minutes, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes, ...(final ? { final } : {}) } } };
}
const photo = (lesson, id, file, alt, caption, aspect = '4:3', width = 'half') => block(id, 'image', 'white', '', { img: { src: `/textbook-art/b1v7/${lesson}/${file}` }, alt, caption, aspect, bubble: '' }, width);
const voice = (lesson, file, seconds) => ({ src: `/audio/${lesson}/${file}`, seconds });
const eur = (n) => `${Number(n).toFixed(2).replace('.', ',').replace(',00', '')} €`;
const criteria = (id, rows) => purpose(block(id, 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: rows,
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');
const vocab = (id, words, review) => block(id, 'vocab', 'cream', 'g_vocab', { title: `Tunni sõnad. Kordamiseks: ${review.join(', ')}.`, words, columns: '2', review }, 'half');
const harjuta = (id, what) => block(id, 'tip', 'white', '', { title: 'Harjuta 10 minutit.', text: `Ava „Harjuta”: tänased sõnad ja ${what}. Harjutus kordab ainult seda, mida tunnis tegid.` });
const help = (id, steps) => block(id, 'hints', 'white', '', { title: 'Abi, kui vaja.', steps });
const answersAtHome = (id, title, steps) => block(id, 'hints', 'white', '', { title: `${title} (iseseisvaks õppimiseks ja kontrolliks).`, printSteps: true, steps });
// the decision travels on paper (Astra 2026-12-17): a carry strip at the end of „Otsusta”, the next lesson starts from
// memory and then compares; a learner who missed the lesson takes the marked example in „Mul jäi eelmine tund vahele”
const carry = (lesson, next, hint = '') => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`,
  ['Minu otsus', 'Arv või aeg', 'Kokkulepe', 'Mis jäi lahtiseks?'], 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const NOTE = 'Õppenäide: firmad, hinnad ja reeglid on välja mõeldud või lihtsustatud.';

// ==== LESSON 11 „Pakk teel” — choose how a parcel comes to you; final: decide ======================================
const L11 = 'b1v7-011';
const BOOTS = 79;
const SHIP = [
  { id: 'A', name: 'Pakiautomaat', fee: 3.49, ride: 0, days: 2 },
  { id: 'B', name: 'Kuller', fee: 6.9, ride: 0, days: 1 },
  { id: 'C', name: 'Poest ise', fee: 0, ride: 1.5, days: 5 },
];
const shipTotal = (o) => Math.round((BOOTS + o.fee + 2 * o.ride) * 100) / 100;
const COURIER_11 = 'Tere, siin kuller. Ma tulin täna kell kaks teie ukse juurde, aga kedagi ei olnud kodus. Ma helistasin ka, aga te ei vastanud. Pakk on nüüd meie terminalis. Helistage meile ja leppige kokku uus aeg või valige pakiautomaat.';
const recall11 = purpose(B.planning('011_d_recall', 'Mida sa viimati tellisid?',
  'Mis nõu andsid tervisepäeval? Millal saad õhtul pakiteateid kontrollida? Vasta peast, siis võrdle märkmetega. Siis mõtle oma viimasele tellimusele.', ['Minu nõuanne', 'Millal ja kuidas kontrollin pakiteateid?', 'Mida tellisin? Kuidas see tuli?', 'Mis läks halvasti?'], 1),
  'Õpilane räägib oma päris kogemusest minevikus — tunni teema ja vorm tulevad tema enda loost.');
const missed11 = missed('011', 10, 'Näide: „Pärast kella 21 ma telefoni ei vaata. Sõnumeid loen hommikul.”');
const courier11 = block('011_d_courier', 'chat', 'white', 'g_read', {
  title: 'Eelmisel nädalal: kulleri häälsõnum.', app: 'Sõnumid', me: 'me',
  listenFor: 'Millal kuller tuli? Miks ta paki ära viis? Kus pakk nüüd on? Mida tuleb teha?',
  people: [{ id: 'courier', name: 'Kuller', initials: 'K' }],
  messages: [{ from: 'courier', text: '', time: '14:05', audio: voice(L11, 'kuller-11.mp3', 16), transcript: COURIER_11 }],
}, 'half');
const parcels11 = purpose(teach(B.planning('011_d_parcels', 'Kaks pakki.',
  'Arutage paaris 1 minut, siis täida.', ['Eelmine pakk: kus on ja kuidas kätte saan?', 'A · millal kätte? Kas sobib tööajaga 9–17?', 'B · millal kätte? Kas sobib tööajaga 9–17?', 'C · millal kätte? Kas sobib tööajaga 9–17?'], 1), 'Один на один: минуту обсуждаете с учеником, потом он пишет.'),
  'Õpilane eristab vana pakki (terminal) ja uut tellimust (valik A–C).');
const options11 = block('011_d_options', 'text', 'white', '', {
  heading: 'Uus tellimus: talvesaapad',
  text: [
    `Täna on esmaspäev. Sa tellid e-poest talvesaapad, **${eur(BOOTS)}**. Sa töötad tööpäeviti kell 9–17.`,
    `**A · Pakiautomaat** maja lähedal. ${eur(SHIP[0].fee)}. Pakk on automaadis kolmapäeval. Kood tuleb SMS-iga.`,
    `**B · Kuller** koju. ${eur(SHIP[1].fee)}. Kuller tuleb teisipäeval kell 9–17.`,
    `**C · Poest ise** kesklinnas. Tarne tasuta, pakk on poes laupäeval. Buss ${eur(SHIP[2].ride)} ühes suunas.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const notice11 = block('011_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Kuller **tuli** kell kaks.',
    '2) Ma **ei olnud** kodus.',
    '3) Ta **helistas**, aga ma **ei vastanud**.',
    '4) Ma **tellisin** saapad.',
    'Kuidas on tegusõna minevikus? Kuidas ütled minevikus „ei”?',
  ].join('\n'),
}, 'half');
const rule11 = block('011_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Lihtminevik: **-si / -s**: tellisin, helistas, vastasin; mõned tegusõnad: tulin → tuli, olin → oli.',
    'Eitus: **ei + -nud**: ei olnud, ei vastanud, ei tulnud.',
    'Vene keeles: *я заказал · курьер пришёл · я не ответил*',
  ],
}, 'half');
const mine11 = purpose(B.planning('011_d_mine', 'Minu lugu.', 'Kirjuta kolm lauset oma viimasest tellimusest minevikus. Üks lause olgu eitav.', ['Ma tellisin …', 'Pakk tuli …', 'Ma ei …'], 1),
  'Õpilane jutustab oma tellimuse loo minevikus — need laused kasutab ta klienditeeninduse kõnes.');
const calc11 = purpose(block('011_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju maksad ja millal saad?',
  instruction: `Saapad maksavad ${eur(BOOTS)}. Arvuta iga võimaluse hind kokku (saapad + tarne + buss edasi-tagasi) ja mitu päeva pead ootama.`,
  columns: SHIP.map((o) => o.id),
  rows: [
    { label: 'Tarne', values: SHIP.map((o) => o.fee), unit: '€' },
    { label: 'Buss ühes suunas', values: SHIP.map((o) => o.ride), unit: '€' },
  ],
  ask: [
    { key: 'total', label: 'Kokku', answers: SHIP.map(shipTotal), unit: '€' },
    { key: 'days', label: 'Päevi ootamist', answers: SHIP.map((o) => o.days), unit: '' },
  ],
  unit: '',
}), 'Õpilane arvutab hinna ja ooteaja; valik sõltub veel tema ajast ja uudisest.');
const help11 = help('011_p_help', [`Kokku = ${BOOTS} + tarne + 2 × buss.`, 'C: 79 + 0 + 2 × 1,50.', 'Päevi: esmaspäevast kolmapäevani = 2.']);
const shop11 = stage(purpose(teach(block('011_p_shop', 'infogap', 'white', 'g_use', {
  title: 'Helista e-poe klienditeenindusse.',
  instruction: 'Õpetaja annab ühele teist klienditeenindaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja klienditeenindaja. Seejärel vahetage rollid: teine helistab, sest pakk ei tulnud.',
  roleA: 'Sa tellid saapad (tellimuse number **40517**). Räägi alguses, mis eelmisel korral juhtus (minevikus). Küsi: **kas tarne võib olla tasuta**, **kas kuller saab tulla õhtul**, **mitu päeva pakk automaadis on**, **kuidas saapaid tagastada**. Kirjuta vastused üles.',
  roleB: 'Sa oled e-poe klienditeenindaja. Küsi alguses tellimuse numbrit (kliendil on see e-kirjas). Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** pakiautomaati on tarne tasuta, kui tellimus on vähemalt 80 €. Kuller saab tulla ka õhtul kell 17–21, lisatasu 2 €, ja helistab 30 minutit enne. Pakk on automaadis 7 päeva, siis läheb tagasi poodi. Tagastamine on tasuta 14 päeva jooksul pakiautomaadi kaudu.\n\n**Rollivahetus (pakk ei tulnud):** pakk on terminalis. Uus aeg: kolmapäeval kell 18–21 või pakiautomaat neljapäevast, tasuta.',
  foundPrompt: 'Klient: mida sa teada said? (tasuta tarne, õhtune kuller, mitu päeva automaadis, tagastamine)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe klienditeenindaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — клиент, вы — служба поддержки по карточке B (в ключе). Бесплатная доставка и вечерний курьер — только если спросили.'),
'Infolünk: soodsamad tingimused selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const first11 = purpose(B.planning('011_p_first', 'Enne uudist.',
  'Kirjuta oma esialgne valik.', ['Valin … , sest …'], 2),
  'Esialgne valik jääb paberile, et pärast uudist oleks näha, mis muutus.');
const twist11 = block('011_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Ülemus kirjutas.',
  lockText: 'Ava alles pärast kõnet.',
  from: 'Ülemus',
  text: '„Homsest **neljapäeva õhtuni** oled töölähetusel Tartus.” Kas sinu valik muutub?',
});
const choice11 = purpose(block('011_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu valik.',
  instruction: 'Arvesta kõnega ja uudisega. Kuidas saapad sinuni jõuavad?',
  options: SHIP.map((o) => ({ id: o.id, label: `${o.id} · ${o.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida valid, palju maksad, millal saad saapad kätte, kuidas saad teate (SMS, kõne, e-kiri) ja mis on varuplaan. Kas jäid oma valiku juurde või muutsid seda? Miks? Kasuta minevikku ja eitust.',
  minWords: 30, carry: 'pakk', carryLabel: 'Minu valik: tarne',
}), 'Õpilane otsustab hinna, aja ja uue tingimuse (lähetus) järgi.');
const analyse11 = stage(purpose(block('011_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb palve naabrile on parem?',
  instruction: 'Kaks inimest paluvad naabril paki vastu võtta. Kumb sõnum töötab paremini ja miks?',
  options: [
    { id: '1', label: '„Võta mu pakk.”' },
    { id: '2', label: '„Tere! Kas saaksid homme minu paki vastu võtta? Kuller tuleb kell 10–12. Tulen sellele õhtul kell 19 järele. Aitäh!”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb palve selgeks? Kirjuta oma palvest üks sama täpne lause.', minWords: 15, carry: '',
}), 'Õpilane näeb selge palve osi (mis, millal, kuidas tagasi) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const grandma11 = block('011_p_grandma', 'text', 'white', '', { heading: 'Uus olukord: vanaema pakk', text: 'Täna on kolmapäev. Naabri vanaema tahab saata Pärnusse lapselapsele sünnipäevakingi, see peab kohal olema laupäevaks. Ta ei kasuta nutitelefoni. **Postkontor** (maja kõrval): 2–3 tööpäeva, 5,90 €. **Kuller** tuleb koju järele: kohal järgmisel päeval, 9,90 €. **Pakiautomaat**: 1–2 tööpäeva, 4,50 €, saatja peab sisestama telefoninumbri ja saab koodi SMS-iga.' }, 'half');
const grandmaTalk = purpose({ ...B.speaking('011_p_grandma_talk', 'Nõusta vanaema.',
  'Räägi 2 minutit, ilma paberita: mis viis sobib talle kõige paremini, mida ta peab tegema ja kas kink jõuab laupäevaks. Kui sa ei ole kindel, ütle, mida ta peaks enne küsima.',
  ['Mis viis?', 'Mida teha?', 'Millal kohal?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene, teised piirangud, ilma tabelita.');
const crit11 = criteria('011_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma hinna või ajata.', d2: 'Valik on põhjendatud hinna, aja ja minu nädalaga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud lähetusega.', d1: 'Märkasin, aga plaan jäi samaks.', d2: 'Muutsin valikut või näitasin, et see sobib ka lähetusega.' },
  { name: 'Suhtlus', d0: 'Ei küsinud klienditeenindajalt.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin lisavõimaluste kohta ja selgitasin, kas need mulle sobivad.' },
  { name: 'Keel', d0: 'Minevikuvormid puuduvad.', d1: 'Üks või kaks minevikuvormi on õiged.', d2: 'Vähemalt kolm minevikuvormi on õiged, ka eitus (ei olnud, ei vastanud).' },
]);
const desk11 = answersAtHome('011_t_desk', 'Klienditeenindaja vastused', [
  'Pakiautomaati on tarne tasuta, kui tellimus on vähemalt 80 €. Õhtune kuller 17–21, lisatasu 2 €, helistab 30 min enne.',
  'Pakk on automaadis 7 päeva, siis läheb tagasi poodi. Tagastamine tasuta 14 päeva jooksul pakiautomaadi kaudu.',
  'Uudis (loe pärast kõnet): homsest neljapäeva õhtuni oled töölähetusel Tartus.',
  'Rollivahetus (pakk ei tulnud): pakk on terminalis; uus aeg kolmapäeval 18–21 või pakiautomaat neljapäevast, tasuta.',
]);
const mail11 = purpose(teach(B.writing('011_t_mail', 'Kiri klienditeenindusse.',
  'Eelmine pakk ei tulnud kohale. Kirjuta e-poele 5–7 lauset: mida tellisid, mis juhtus (minevikus), mida palud ja kuidas sinuga ühendust võtta.',
  [5, 7], ['tellisin', 'ei olnud', 'palun', 'Lugupidamisega'], 3),
'Один на один: проверьте прошедшее время, отрицание ei + -nud и вежливую просьбу.'),
'Õpilane kirjutab e-poele kirja, mis kirjeldab probleemi minevikus ja palub lahendust.');
const voice11 = purpose({ ...B.speaking('011_t_voice', 'Häälsõnum sõbrale.',
  'Sõber küsib: „Kas said saapad kätte?” Salvesta 60–90-sekundiline vastus: mida tellisid, kuidas valisid ja mis juhtus.',
  ['Mida tellisid?', 'Kuidas valisid?', 'Mis juhtus?'], [60, 90], 'Ma tellisin … · Ma valisin … · Kuller ei …') },
'Õpilane jutustab sõbrale oma tellimuse loo minevikus — suuline kokkuvõte.');
const TEACHER_PAGE_11 = {
  goal: 'Выбор доставки (пакомат / курьер / самовывоз): расчёт цены и ожидания, звонок в службу поддержки (инфолакуна), новость о командировке, выбор; lihtminevik и отрицание ei + -nud.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос курьера → станция 4 (расчёт) → станция 5: звонок → новость → «Minu valik». Märka и анализ — дома.',
  hook: 'Без подсказки: «Mida sa viimati internetist tellisid? Kas pakk tuli õigel ajal?»',
  plan: [
    '0–7: Meenuta — своя последняя покупка в интернете (в прошедшем времени).',
    '7–22: Avasta — голос курьера (задание до прослушивания), три варианта доставки.',
    '22–30: Märka — lihtminevik (-si/-s, tuli, oli), отрицание ei + -nud; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок по карточке B → новость о командировке → «Minu valik» с запасным вариантом.',
    '72–80: Analüüsi — какая просьба соседу лучше → своя фраза.',
    '80–90: Kontrolli — бабушка соседа, 2 минуты без бумаги → самооценка. Дом: письмо в e-магазин, голосовое другу.',
  ],
  sources: `Расчёт: итого ${SHIP.map((o) => `${o.id} ${eur(shipTotal(o))}`).join(', ')}; ожидание ${SHIP.map((o) => `${o.id} ${o.days} дн.`).join(', ')}. Аудио: старая посылка — в терминале (не в автомате); автомат относится к новому варианту A. Карточка B: от 80 € пакомат бесплатно (79 € — не хватает 1 €; можно добавить мелочь, но это не обязательно); вечерний курьер +2 €. После новости (вт–чт в Тарту): B — курьер во вторник, тебя нет (вечерний курьер тоже не поможет: ты в Тарту до вечера чт); A — посылка ждёт 7 дней (ср → забрать в пт); C — в субботу. Сильный ответ: A или C с расчётом и запасным вариантом. Канал уведомления и запасной способ — в полосу «Minu otsus»: при A в уроке 12 нужен доступ к SMS, при курьере — доступность для звонка, при магазине — что предъявить при выдаче. Бабушка (ср, к субботе, без смартфона): курьер 9,90 € — в чт, надёжно; почта 5,90 € — 2–3 рабочих дня = пт/пн, риск; пакомат требует SMS-кода — неудобно. Засчитывать и разумный выбор, и уточняющий вопрос «Kas pakk jõuab laupäevaks?».`,
  groups: 'Пара: A — клиент, B — служба поддержки (карточка в ключе), потом смена ролей: «посылка не пришла». Один на один: вы — служба поддержки. Группа 3–4: служба + два клиента + наблюдатель отмечает прошедшее время.',
  errors: [
    '«Ma tellin eile» — ma tellisin eile.',
    '«Ma ei olin kodus» — ma ei olnud kodus (ei + -nud).',
    '«Kuller tulis» — kuller tuli.',
    'Звонок без деталей прошлого раза — спросите «Mis eelmisel korral juhtus?»',
  ],
  notes: [
    'Голос курьера (текст): «' + COURIER_11 + '»',
    'Карточка B (служба поддержки) — в ключе у «Helista e-poe klienditeenindusse». Новость — после звонка.',
    'Фирмы и цены вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 12 „Telefon läks katki” — repair, warranty or new; final: negotiate ===================================
const L12 = 'b1v7-012';
const RENT = 2;
const FIX = [
  { id: 'A', name: 'Pood (pretensioon)', price: 79, days: 14 },
  { id: 'B', name: 'Paranduskoda', price: 134, days: 2 },
  { id: 'C', name: 'Uus telefon', price: 249, days: 0 },
];
const fixTotal = (o) => o.price + RENT * o.days;
const ARTUR_12 = 'Mul oli eelmisel aastal sama asi. Aku ei pidanud vastu, telefon oli üle aasta vana. Ma viisin selle poodi. Alguses öeldi, et garantii on ainult üks aasta. Aga ma ütlesin, et kahe aasta jooksul võib esitada pretensiooni, ja palusin akut kontrollida. Pood leidis tootmisvea ja vahetas aku tasuta. Võta ostutšekk kaasa!';
const artur12 = block('012_d_artur', 'chat', 'white', 'g_read', {
  title: 'Artur saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Mis Arturi telefonil oli? Mida poes alguses öeldi? Mida Artur vastas ja palus? Mis lõpuks juhtus?',
  replyPrompt: 'Vasta Arturile 1–2 lausega: mis sinu telefoniga juhtus?', minWords: 8,
  people: [{ id: 'artur', name: 'Artur', initials: 'A' }],
  messages: [{ from: 'artur', text: '', time: '18:22', audio: voice(L12, 'artur-12.mp3', 23), transcript: ARTUR_12 }],
}, 'half');
const recall12 = purpose(B.planning('012_d_recall', 'Minu teatekanal.',
  'Kuidas pidid pakiteate saama? Kas see viis töötab remondi ajal? Mis on varuplaan? Vasta kõigepealt peast, siis võrdle tunni 11 ribaga.', ['Teatekanal tunnist 11', 'Kas töötab remondi ajal?', 'Varuplaan'], 1),
  'Tunni 11 kanal on selle tunni küsimus: ilma telefonita ei pruugi see töötada.');
const missed12 = missed('012', 11, 'Näide: valisid pakiautomaadi (A). Kood tuleb SMS-iga. Varuplaan: naaber võtab paki vastu.');
const repair12 = purpose(B.planning('012_d_table', 'Minu võrdlus.',
  'Täida kaks korda: enne poes rääkimist ja pärast kokkulepet ning uudist.', ['Enne · A (päevi · rent · kokku)', 'Pärast · A (päevi · rent · kokku)', 'Enne · B (päevi · rent · kokku)', 'Pärast · B (päevi · rent · kokku)', 'Enne · C (päevi · rent · kokku)', 'Pärast · C (päevi · rent · kokku)'], 1),
  'Tabel näitab, mida läbirääkimine ja uudis kulus muutsid.');
const situ12 = block('012_d_situ', 'text', 'white', '', {
  heading: 'Mis juhtus?',
  text: [
    'Sa ostsid telefoni **14 kuud tagasi** poest, 399 €. Eelmisel nädalal kukkus telefon maha ja **ekraan läks katki**. Aga juba kaks kuud on **aku** halvasti töötanud: täis aku kestab 3 tundi.',
    `**A · Pood (pretensioon):** kui pood kontrollib akut ja leiab tootmisvea, parandatakse aku tasuta; ekraani parandamine (purunes kukkumisel) 79 €. Parandus ${FIX[0].days} päeva. Telefonis ütles pood: „Garantii on üks aasta.”`,
    'Pea meeles: kukkumisel tekkinud kahjustus ja tavaline kulumine ei ole tootmisviga. Pretensiooni võib esitada 2 aasta jooksul; poe garantii on eraldi asi.',
    `**B · Paranduskoda:** ekraan 89 € + aku 45 €. Parandus ${FIX[1].days} päeva.`,
    `**C · Uus telefon:** ${FIX[2].price} €, täna.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const notice12 = block('012_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **ostsin** telefoni 14 kuud tagasi.',
    '2) Aku **on** kaks kuud halvasti **töötanud**.',
    '3) Eelmisel nädalal **kukkus** telefon maha.',
    '4) Ekraan **on katki läinud**, nüüd ei saa lugeda.',
    'Millal kasutad ostsin / kukkus ja millal on töötanud / on läinud?',
  ].join('\n'),
}, 'half');
const rule12 = block('012_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Lihtminevik** — kindel aeg minevikus: ostsin 14 kuud tagasi, kukkus eelmisel nädalal.',
    '**Täisminevik** (olen / on + -nud) — tulemus on praegu oluline või kestab siiani: aku on kaks kuud halvasti töötanud.',
    'Vene keeles: *купил 14 месяцев назад · уже два месяца плохо работает*',
  ],
}, 'half');
const mine12 = purpose(B.planning('012_d_mine', 'Minu probleem.', 'Kirjuta kolm lauset, millega alustad poes: üks lihtminevikus, kaks täisminevikus.', ['Ma ostsin …', 'Aku on …', 'Ma olen …'], 1),
  'Õpilane valmistab ette laused, millega ta poes probleemi kirjeldab.');
const calc12 = purpose(block('012_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab kokku?',
  instruction: `Ilma telefonita sa ei saa: asendustelefoni rent maksab ${RENT} € päevas. Arvuta iga võimaluse kulu kokku.`,
  columns: FIX.map((o) => o.name),
  rows: [
    { label: 'Hind', values: FIX.map((o) => o.price), unit: '€' },
    { label: 'Päevi ilma oma telefonita', values: FIX.map((o) => o.days), unit: '' },
  ],
  ask: [
    { key: 'rent', label: 'Asendustelefon', answers: FIX.map((o) => RENT * o.days), unit: '€' },
    { key: 'total', label: 'Kokku', answers: FIX.map(fixTotal), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab tegeliku kulu; läbirääkimine võib seda muuta.');
const help12 = help('012_p_help', [`Asendustelefon = ${RENT} € × päevi.`, 'Kokku = hind + asendustelefon. A: 79 + 2 × 14.']);
const store12 = stage(purpose(teach(block('012_p_store', 'infogap', 'white', 'g_use', {
  title: 'Räägi poes.',
  instruction: 'Õpetaja annab ühele teist poe teenindaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja teenindaja. Seejärel vahetage rollid. Teine klient ostis 20 kuud tagasi kohvimasina, mis ei kuumuta enam vett.',
  roleA: 'Sa tuled telefoniga poodi. Kirjelda, **mis juhtus** ja **millal** (minevik). Nõua, et **akut** kontrollitaks ja see parandataks tasuta. Küsi: **kas saab kiiremini**, **kas on asendustelefon**, **kuidas saan remondi ajal oma sõnumeid lugeda või kõnedele vastata**, **mida on vaja kaasa võtta**. Lepi kokku hind ja aeg.',
  roleB: 'Sa oled poe teenindaja. Alguses ütle: „Ekraan on katki, garantii ei kehti. Garantii on ka ainult üks aasta.” Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** kui klient ütleb, et kahe aasta jooksul võib esitada pretensiooni, ja palub akut kontrollida, nõustu kontrolliga. Pood kontrollis seadet ja kinnitas akus tootmisvea: aku vahetatakse tasuta. Ekraan purunes kukkumisel. Ekraani parandamine maksab 79 €. Kui küsitakse kiiremat, ütle: osad on laos, parandus 10 päeva. Asendustelefon on tasuta — ainult kui küsitakse. Asendustelefonis saad kasutada oma SIM-kaarti. Vaja on ostutšekki või pangaväljavõtet.\n\n**Rollivahetus (kohvimasin, 20 kuud, ei kuumuta vett):** pood võtab pretensiooni vastu ja kontrollib masinat 5 päeva. Kui on tootmisviga — parandus tasuta; kui on katlakivi (tavaline kulumine) — puhastus 20 €. Asendusmasinat ei ole.',
  foundPrompt: 'Klient: milles kokku leppisite? (aku, ekraan, päevad, asendustelefon, mida tuua)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe teenindaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — клиент, вы — продавец по карточке B (в ключе). Сначала отказывайте; уступайте только на аргумент «pretensioon 2 aasta jooksul» + просьбу проверить аккумулятор и на прямые вопросы.'),
'Infolünk ja läbirääkimine: soodsam tulemus tuleb ainult argumendi ja küsimustega.'), 5, 30, 'Kasuta', 'negotiate');
const twist12 = block('012_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Paranduskoda kirjutas.',
  lockText: 'Ava alles pärast poodi.',
  from: 'Paranduskoda',
  text: '„Vabandame, ekraani osa ei ole laos. Parandus võtab **10 päeva**, mitte 2.” Mis muutub?',
});
const deal12 = purpose(block('012_p_deal', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus.',
  instruction: 'Arvesta kokkuleppe ja uudisega. Mida teed?',
  options: FIX.map((o) => ({ id: o.id, label: `${o.id} · ${o.name}` })),
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida valid, palju maksad kokku, mitu päeva oled ilma oma telefonita, kas sinu tunni 11 teatekanal töötab remondi ajal (kuidas oled kättesaadav) ja kuidas palud pakkumist või kokkulepet kirjalikult kinnitada. Kasuta lihtminevikku ja täisminevikku.',
  minWords: 30, carry: 'telefon', carryLabel: 'Minu otsus: telefon',
}), 'Õpilane arvutab kokkuleppe järgi uuesti ja otsustab.');
const analyse12 = stage(purpose(block('012_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb palve toob tulemuse?',
  instruction: 'Kaks inimest tõid raamatukokku raamatud hilja tagasi ja peavad maksma viivist. Kumb palve töötab paremini ja miks?',
  options: [
    { id: '1', label: '„Ma olin kaks nädalat haiglas ja tõin raamatud kohe tagasi, kui sain. Kas viivist saaks vähendada?”' },
    { id: '2', label: '„Ma ei maksa seda. See on liiga palju.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb palve veenvaks? Kirjuta oma poevestlusest üks sama veenev lause.', minWords: 15, carry: '',
}), 'Õpilane näeb veenva läbirääkimise osi (põhjus, fakt, viisakas palve) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const neighbour12 = block('012_p_neighbour', 'text', 'white', '', { heading: 'Uus olukord: naabri jalgratas', text: 'Naaber ostis jalgratta 16 kuud tagasi. Käiguvahetaja läks katki, ratas ei ole kukkunud, ta sõidab ainult linnas. Pood ütles telefonis: „Garantii on üks aasta.” Naaber tahab juba uue osta.' }, 'half');
const neighbourTalk = purpose({ ...B.speaking('012_p_neighbour_talk', 'Nõusta naabrit.',
  'Räägi 2 minutit, ilma paberita: mida ta peaks poes ütlema, mida kaasa võtma ja mida küsima.',
  ['Mida öelda?', 'Mida kaasa?', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene ja teine asi, ilma tabelita.');
const crit12 = criteria('012_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma kulu või ajata.', d2: 'Otsus on põhjendatud kulu ja ajaga pärast kokkulepet.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud paranduskoja sõnumiga.', d1: 'Märkasin, aga ei arvutanud uuesti.', d2: 'Arvutasin uuesti ja muutsin või kinnitasin otsust.' },
  { name: 'Suhtlus', d0: 'Nõustusin kohe teenindaja esimese vastusega.', d1: 'Vaidlesin, aga ei küsinud kiiremat aega või asendustelefoni.', d2: 'Põhjendasin (pretensioon 2 aasta jooksul), palusin akut kontrollida ning leppisin kokku aja ja asendustelefoni.' },
  { name: 'Keel', d0: 'Minevikuvormid puuduvad.', d1: 'Üks või kaks minevikuvormi on õiged.', d2: 'Vähemalt kolm on õiged, ka täisminevik (on töötanud, olen ostnud).' },
]);
const desk12 = answersAtHome('012_t_desk', 'Teenindaja vastused', [
  'Alguses: „Ekraan on katki, garantii ei kehti. Garantii on ainult üks aasta.”',
  'Kui klient põhjendab (pretensioon kahe aasta jooksul) ja palub akut kontrollida: pood kinnitab akus tootmisvea, aku tasuta; ekraani parandamine (purunes kukkumisel) 79 €. Kiirem parandus: 10 päeva. Asendustelefon tasuta. Vaja ostutšekki või pangaväljavõtet.',
  'Uudis (loe pärast poodi): paranduskojas võtab parandus 10 päeva, mitte 2.',
  'Rollivahetus (kohvimasin): pretensioon vastu võetud, kontroll 5 päeva; tootmisviga — tasuta, katlakivi — puhastus 20 €; asendusmasinat ei ole.',
]);
const mail12 = purpose(teach(B.writing('012_t_mail', 'Kokkuleppe kinnitus.',
  'Kirjuta poele 5–7 lauset: mis juhtus, milles te kokku leppisite (hind, päevad, asendustelefon) ja palu kokkulepe kirjalikult kinnitada. Kui sa ei vali poe remonti, täna pakkumise eest ja selgita, miks sellest loobud. Palu vastust kirjalikult.',
  [5, 7], ['ostsin', 'on', 'leppisime kokku', 'Lugupidamisega'], 3),
'Один на один: проверьте выбор lihtminevik / täisminevik и точность договорённости.'),
'Õpilane kinnitab kokkuleppe kirjalikult — et poes ei oleks hiljem vaidlust.');
const voice12 = purpose({ ...B.speaking('012_t_voice', 'Häälsõnum Arturile.',
  'Artur küsib: „Noh, kuidas poes läks?” Salvesta 60–90-sekundiline vastus.',
  ['Mida ütlesid?', 'Mida pood vastas?', 'Milles kokku leppisite?'], [60, 90], 'Ma ütlesin, et … · Alguses … · Lõpuks …') },
'Õpilane jutustab sõbrale läbirääkimise käigu minevikus.');
const TEACHER_PAGE_12 = {
  goal: 'Разбит экран + слабый аккумулятор: реальная цена ремонта, переговоры в магазине (претензия в течение 2 лет, проверка), новость мастерской; lihtminevik vs täisminevik.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: голос Артура → ситуация → станция 4 (расчёт) → станция 5: переговоры → новость → «Minu otsus». Märka и анализ — дома.',
  hook: 'Без подсказки: «Kas sul on telefon kunagi katki läinud? Mida sa tegid?»',
  plan: [
    '0–7: Meenuta — голос Артура (задание до прослушивания), короткий ответ ему.',
    '7–22: Avasta — что случилось и три варианта; кто виноват в экране, кто — в аккумуляторе.',
    '22–30: Märka — lihtminevik (точное время) vs täisminevik (результат/до сих пор); правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — переговоры по карточке B (сначала отказ) → новость → «Minu otsus».',
    '72–80: Analüüsi — какая просьба в библиотеке убедительнее → своя фраза.',
    '80–90: Kontrolli — велосипед соседа, 2 минуты без бумаги → самооценка. Дом: письмо-подтверждение, голосовое Артуру.',
  ],
  sources: `Расчёт: подменный ${RENT} €/день; итого ${FIX.map((o) => `${o.name} ${fixTotal(o)} €`).join(', ')}. После переговоров: магазин 79 € (аккумулятор бесплатно после проверки — магазин подтвердил заводской дефект), 10 дней, подменный телефон бесплатно → 79 €. После новости мастерская: 134 + 2 × 10 = 154 €. Ключ: магазин 107 → 79 € при бесплатном подменном телефоне (свой SIM); мастерская 138 → 154 € после новости. Сильный ответ: A по договорённости, 79 €, способ связи на время ремонта и подтверждение договорённости (письменно / номер заказа) — это вход урока 13. Без аргумента «pretensioon 2 aasta jooksul» и просьбы проверить продавец не уступает. Важно: 2 года — срок для претензии, а не гарантия бесплатного ремонта; разбитый экран и обычный износ не дефект. Соседу (велосипед): подать претензию, чек/выписка, попросить проверку, спросить срок; если износ — платно. Правила упрощены (учебный пример).`,
  groups: 'Пара: A — клиент, B — продавец (карточка в ключе), потом смена ролей: кофемашина. Один на один: вы — продавец. Группа 3–4: продавец + два клиента + наблюдатель отмечает прошедшие времена.',
  errors: [
    '«Ma olen ostnud telefoni 14 kuud tagasi» — с точным временем: ma ostsin.',
    '«Aku töötas kaks kuud halvasti» — если длится до сих пор: aku on … töötanud.',
    '«Telefon kukkus maha ja ekraan katki» — ekraan läks katki.',
    'Клиент соглашается с первым отказом — спросите «Kas pretensiooni saab esitada ainult ühe aasta jooksul?»',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_12 + '»',
    'Карточка B (продавец) — в ключе у «Räägi poes». Новость — после переговоров. Смена ролей — кофемашина (не телефон).',
    'Правила гарантии упрощены; учебный пример, не юридическая консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 13 „Buss jäi hiljaks” — a formal complaint about a late bus; final: complain ===========================
const L13 = 'b1v7-013';
const TICKET = 25;
const LOSS = [{ label: 'Pilet', v: TICKET }, { label: 'Kontserdipilet', v: 45 }, { label: 'Takso Riias', v: 18 }];
const lossTotal = LOSS.reduce((s, x) => s + x.v, 0);
const half = TICKET / 2;
const DEMANDS = [
  { id: 'A', label: 'Ainult pool piletihinnast', sum: half },
  { id: 'B', label: 'Pool piletihinnast + takso', sum: half + 18 },
  { id: 'C', label: 'Kõik kulud', sum: lossTotal },
];
const BUS_13 = 'Lugupeetud reisijad! Meie buss on rikkis ja ei saa edasi sõita. Asendusbuss tuleb umbes kolme tunni pärast. Palun jääge bussi juurde. Vabandame ebamugavuste pärast. Hüvitise kohta saate infot meie kodulehelt.';
const warm13 = purpose(teach({ ...B.speaking('013_d_warm', 'Millal sa olid teenusega rahulolematu?',
  'Kuidas palusid tunnis 12 kirjalikku kinnitust või vastust? Vasta peast, siis võrdle märkmetega. Räägi 30–60 sekundit oma kogemusest: mis juhtus, mis oli tulemus?',
  ['Minu palve tunnist 12', 'Mis juhtus?', 'Mis oli tulemus?'], [30, 60]), inLesson: true, width: 'half', span: 6 },
'Один на один: расскажите свой короткий случай в ответ.'),
'Õpilane räägib oma kogemusest minevikus — see on kaebuse alus.');
const missed13 = missed('013', 12, 'Näide: poes lepiti kokku 79 € ja asendustelefon; palusin poel pakkumise e-kirjaga kinnitada.');
const story13 = block('013_d_story', 'text', 'white', '', {
  heading: 'Reis Riiga',
  text: [
    `14. märtsil sõitsid bussiga Tallinnast Riiga, pilet **${eur(TICKET)}** (piletinumber **LT-2291**). Buss väljus kell 8, aga Pärnu lähedal läks rikki. Asendusbuss jõudis Riiga **3 tundi hiljem**, kell 15.30.`,
    'Sa jäid maha kontserdist (pilet 45 €) ja sõitsid taksoga hotelli (18 €). Sul on piletinumber ja taksotšekk.',
    '**Meie firma lisahüvitis:** kui buss jõuab kohale üle 2 tunni hiljem, maksame reisijale **50%** piletihinnast. Kaebus tuleb esitada 3 kuu jooksul.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const bus13 = block('013_d_bus', 'chat', 'white', 'g_read', {
  title: 'Bussijuhi teade.', app: 'Kõne', me: 'me',
  listenFor: 'Mis juhtus? Millal tuleb asendusbuss? Mida reisijad peavad tegema? Kust saab infot hüvitise kohta?',
  people: [{ id: 'bus', name: 'Bussijuht', initials: 'B' }],
  messages: [{ from: 'bus', text: '', time: '10:12', audio: voice(L13, 'buss-13.mp3', 17), transcript: BUS_13 }],
}, 'half');
const notice13 = block('013_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    'Kiri sõbrale: „Hei! Buss läks katki, olin 3 tundi hiljaks. Täitsa jama!”',
    'Kiri firmale: „Lugupeetud klienditeenindus! **Pöördun Teie poole** seoses bussi hilinemisega. **Palun hüvitada** … **Lisan** piletikoopia. **Ootan Teie vastust** 14 päeva jooksul. Lugupidamisega …”',
    'Mis on ametlikus kirjas teisiti? Mis vorm on pärast „palun”?',
  ].join('\n'),
}, 'half');
const rule13 = block('013_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Ametlik kiri: **Lugupeetud …!** · lõpus **Lugupidamisega** + nimi. Ühe inimese või firma poole pöördudes võib kirjutada **Teie** (suure tähega), mitme poole pöördudes **teie**.',
    '**Palun** + -da: palun hüvitada, palun vastata. Fakt minevikus: buss väljus …, jõudis …',
    'Vene keeles: *Обращаюсь к Вам … · Прошу возместить … · С уважением*',
  ],
}, 'half');
const mine13 = purpose(B.planning('013_d_mine', 'Minu kaebuse algus.', 'Kirjuta kaebuse kolm esimest lauset ametlikus stiilis.', ['Lugupeetud …', 'Pöördun Teie poole seoses …', 'Buss väljus …'], 1),
  'Õpilane alustab kaebust ametlikus registris — see läheb tema lõplikku kirja.');
const calc13 = purpose(block('013_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mida võid nõuda?',
  instruction: 'Arvuta oma kulud kokku ja iga nõude summa.',
  columns: ['A · Pool piletit', 'B · Pool piletit + takso', 'C · Kõik kulud'],
  rows: [
    { label: 'Piletihinnast tagasi', values: DEMANDS.map((d) => (d.id === 'C' ? TICKET : half)), unit: '€' },
    { label: 'Takso', values: DEMANDS.map((d) => (d.id === 'A' ? 0 : 18)), unit: '€' },
    { label: 'Kontsert', values: DEMANDS.map((d) => (d.id === 'C' ? 45 : 0)), unit: '€' },
  ],
  ask: [{ key: 'sum', label: 'Nõue kokku', answers: DEMANDS.map((d) => d.sum), unit: '€' }],
  unit: '',
}), 'Õpilane arvutab, kui palju ta võib nõuda; mis on realistlik, selgub kõnes.');
const help13 = help('013_p_help', [`Pool piletihinnast = ${TICKET} : 2.`, 'C: täishind 25 + takso 18 + kontsert 45.']);
const call13 = stage(purpose(teach(block('013_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista bussifirmasse.',
  instruction: 'Õpetaja annab ühele teist klienditeenindaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja klienditeenindaja. Seejärel vahetage rollid: teine helistab, sest buss väljus 40 minutit hiljem.',
  roleA: 'Sa helistad bussifirmasse. Kirjelda lühidalt, **mis juhtus** (minevik, kellaajad). Küsi: **mida hüvitatakse**, **kas takso hüvitatakse**, **kuidas kaebus esitada**, **kas saate veel midagi pakkuda**. Kirjuta vastused üles.',
  roleB: 'Sa oled bussifirma klienditeenindaja. Küsi alguses piletinumbrit. Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** firma lisahüvitis — üle 2 tunni hilinemise korral 50% piletihinnast — ainult kirjaliku kaebusega 3 kuu jooksul (vorm kodulehel või e-kiri). Takso hüvitatakse tšekiga, sest firma ei korraldanud sõitu hotelli. Kontserdipiletit ei hüvitata. Kui klient küsib, kas saab veel midagi: 10 € sooduskood järgmiseks reisiks. Kui klient palub kirjalikku kinnitust, ütle pöördumise number **LT-42**; kui ei palu, jää suulise lubaduse juurde.\n\n**Rollivahetus (40 min hilinemine):** alla 2 tunni hüvitist ei ole; vabandus ja 5 € sooduskood ainult siis, kui klient küsib.',
  foundPrompt: 'Reisija: mida sa teada said? (mis hüvitatakse, takso, kuidas esitada, mida veel)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe klienditeenindaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — пассажир, вы — служба поддержки по карточке B (в ключе). Такси и ваучер — только если спросили.'),
'Infolünk: mis on tegelikult võimalik, selgub ainult küsides.'), 5, 30, 'Kasuta', 'complain');
const claim13 = purpose(B.planning('013_p_claim', 'Pärast kõnet, enne e-kirja.',
  'Kirjuta oma nõue.', ['Nõuan … €, sest …'], 2),
  'Nõue jääb paberile enne firma vastust, et oleks näha, kas vastus muutis seda.');
const twist13 = block('013_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Firma vastas e-kirjaga.',
  lockText: 'Ava alles pärast kõnet.',
  from: 'Bussifirma',
  text: '„Vabandame ebamugavuste pärast. Pakume Teile 5 € sooduskoodi.” Mida sa teed?',
});
const demand13 = purpose(block('013_p_demand', 'decision', 'blue', 'g_use', {
  title: 'Minu nõue.',
  instruction: 'Arvesta kõnega ja firma vastusega. Mida nõuad oma kirjalikus kaebuses?',
  options: DEMANDS.map((d) => ({ id: d.id, label: `${d.id} · ${d.label}` })),
  askBackup: false,
  reasonPrompt: 'Kirjuta kaebuse põhiosa 4–5 lausega: mis juhtus (kellaajad, pilet LT-2291), mida nõuad ja miks (reegel), viide saadud pöördumisnumbrile või palve pöördumine kinnitada, mida lisad, kuidas tahad vastust ja mida teed, kui vastust ei tule. Kas firma vastus muutis sinu nõuet? Põhjenda.',
  minWords: 40, carry: 'kaebus', carryLabel: 'Minu nõue',
}), 'Õpilane sõnastab realistliku nõude ametlikus registris ega lepi 5 € koodiga.');
const analyse13 = stage(purpose(block('013_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kaebus saab vastuse?',
  instruction: 'Kaks hotelli külalist kaebavad lärmaka toa üle. Kumb kiri saab tõenäolisemalt lahenduse ja miks?',
  options: [
    { id: '1', label: '„Teie hotell on kohutav! Keegi ei maganud! Tahan kõik raha tagasi!”' },
    { id: '2', label: '„Lugupeetud hotell! Ööbisin 12.–13. märtsil toas 214. Öösel kell 1–4 oli remonditöö müra. Palun hüvitada ühe öö hind. Lugupidamisega …”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb kaebuse tõhusaks? Kirjuta oma kaebusest üks sama täpne lause.', minWords: 15, carry: '',
}), 'Õpilane näeb tõhusa kaebuse osi (fakt, aeg, nõue, viisakus) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const bag13 = block('013_p_bag', 'text', 'white', '', { heading: 'Uus olukord: kohver ei tulnud', text: 'Sõbranna lendas Brüsselisse. Tema kohver jõudis kohale alles kaks päeva hiljem. Ta ostis vahepeal riideid ja hügieenitarbeid 70 € eest ja tal on tšekid. Ta küsib, mida teha.' }, 'half');
const bagTalk = purpose({ ...B.speaking('013_p_bag_talk', 'Nõusta sõbrannat.',
  'Räägi 2 minutit, ilma paberita: kuhu pöörduda, mida nõuda, mida lisada ja kuidas kiri alustada.',
  ['Kuhu?', 'Mida nõuda?', 'Mida lisada?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine teenus ja teine kahju, ilma tabelita.');
const crit13 = criteria('013_p_criteria', [
  { name: 'Otsus', d0: 'Nõuet ei ole.', d1: 'Nõue on, aga ilma summa või põhjuseta.', d2: 'Nõue on realistlik, summaga ja reegli järgi põhjendatud.' },
  { name: 'Uus info', d0: 'Leppisin 5 € koodiga.', d1: 'Ei leppinud, aga ei viidanud reeglile.', d2: 'Kirjutasin uue kaebuse, viitasin reeglile ja lisasin dokumendid.' },
  { name: 'Suhtlus', d0: 'Ei küsinud klienditeenindajalt.', d1: 'Küsisin hüvitise kohta, aga mitte takso ega muu kohta.', d2: 'Küsisin taksot ja „mida veel” ning kasutasin vastuseid.' },
  { name: 'Keel', d0: 'Kiri on mitteametlik.', d1: 'Ametlikku vormi on osaliselt (üks või kaks elementi).', d2: 'Vähemalt kolm ametliku kirja elementi on õiged (Lugupeetud, palun + -da, Lisan, Lugupidamisega).' },
]);
const check13 = purpose(B.planning('013_d_check', 'Pärast võrdlust.',
  'Võrdle oma vastust märkmetega tunnist 12.', ['Mida parandasin või lisasin?'], 2),
  'Meenutus jätab paberile jälje: mis oli peast õige, mis puudu.');
const desk13 = answersAtHome('013_t_desk', 'Klienditeenindaja vastused', [
  'Üle 2 tunni hilinemine: 50% piletihinnast, ainult kirjaliku kaebusega 3 kuu jooksul. Takso hüvitatakse tšekiga. Kontserdipiletit ei hüvitata. Küsimise peale: 10 € sooduskood.',
  'Uudis (loe pärast kõnet): firma pakkus e-kirjas ainult 5 € sooduskoodi.',
  'Rollivahetus (40 min): alla 2 tunni hüvitist ei ole; küsimise peale vabandus ja 5 € kood.',
  'Kui küsisid kirjalikku kinnitust, said numbri LT-42.',
]);
const letter13 = purpose(teach(B.writing('013_t_letter', 'Minu kaebus.',
  'Kirjuta bussifirmale ametlik kaebus 8–10 lausega: pöördumine, mis juhtus (kuupäev, kellaajad), nõue ja põhjus, lisad (piletinumber, tšekk), tähtaeg vastuseks, lõpetus.',
  [8, 10], ['Pöördun Teie poole', 'Palun hüvitada', 'Lisan', 'Lugupidamisega'], 3),
'Один на один: проверьте официальный регистр, факты в прошедшем времени и реалистичное требование.'),
'Õpilane kirjutab päris ametliku kaebuse, mida saaks firmale saata.');
const voice13 = purpose({ ...B.speaking('013_t_voice', 'Häälsõnum sõbrale.',
  'Sõber küsib: „Kuidas reis läks?” Salvesta 60–90-sekundiline vastus: mis juhtus ja mida sa firmalt nõudsid. Räägi vabalt, mitte ametlikult.',
  ['Mis juhtus?', 'Mida tegid?', 'Mida nõudsid?'], [60, 90], 'Buss läks … · Ma helistasin … · Ma kirjutasin …') },
'Õpilane jutustab sama loo mitteametlikus registris — näeb registrite vahet.');
const TEACHER_PAGE_13 = {
  goal: 'Автобус Таллинн–Рига опоздал на 3 часа: расчёт требований, звонок в службу поддержки (инфолакуна), ответ фирмы «5 € код», письменная жалоба в официальном регистре.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: разминка → история и объявление водителя → станция 4 (расчёт) → станция 5: звонок → новость → «Minu nõue». Märka и анализ — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi kaebuse kirjutanud? Mis juhtus?»',
  plan: [
    '0–7: Meenuta — свой случай недовольства услугой (30–60 с, прошедшее время).',
    '7–22: Avasta — история поездки и правила; объявление водителя (задание до прослушивания).',
    '22–30: Märka — письмо другу vs письмо фирме; palun + -da, Teie, Lugupidamisega; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок по карточке B → письмо фирмы «5 € код» → «Minu nõue» (основная часть жалобы).',
    '72–80: Analüüsi — какая жалоба отелю эффективнее → своя фраза.',
    '80–90: Kontrolli — чемодан подруги, 2 минуты без бумаги → самооценка. Дом: полная жалоба 8–10 предложений, голосовое другу (неофициально).',
  ],
  sources: `Расчёт: потери ${LOSS.map((x) => `${x.label} ${x.v} €`).join(' + ')} = ${lossTotal} €; требования ${DEMANDS.map((d) => `${d.id} ${eur(d.sum)}`).join(', ')}. По карточке B реалистично B: 12,50 + 18 = 30,50 € (+ 10 € код, если спросил). Различать: 5 € — предложение после звонка (новость), 30,50 € — требование, код 10 € — отдельный вопрос. LT-42 — номер обращения (только если ученик попросил письменное подтверждение), LT-2291 — номер билета. Канал ответа и план «нет ответа» — в полосу «Minu otsus». C (концерт) по правилам не возмещается — принимать как стартовую позицию только с пониманием, что ответ будет отказ. Сильный ответ: факты с временем, ссылка на правило «üle 2 tunni → 50%», чек такси, срок ответа. Подруга: авиакомпания, письменно, чеки, разумные расходы (упрощено).`,
  groups: 'Пара: A — пассажир, B — служба поддержки (карточка в ключе), потом смена ролей: опоздание 40 минут. Один на один: вы — служба поддержки. Группа 3–4: служба + два пассажира + наблюдатель отмечает официальные формы.',
  errors: [
    '«Palun hüvitate» — palun hüvitada (-da).',
    '«Ma tahan kõik raha tagasi!» — требование без правила; спросите «Mis reegel ütleb?»',
    '«Ma lisan pilet» — lisan pileti (koopia).',
  ],
  notes: [
    'Объявление водителя (текст): «' + BUS_13 + '»',
    'Карточка B — в ключе у «Helista bussifirmasse». Новость — после звонка.',
    'Правила компенсации упрощены и вымышлены; не юридическая консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 14 „ID-kaart aegub” — renew a document and explain the steps; final: explain ===========================
const L14 = 'b1v7-014';
const WAYS = [
  { id: 'E', name: 'E-taotlus', fee: 35, extra: 10, minutes: 60 },
  { id: 'T', name: 'Teenindus', fee: 40, extra: 3, minutes: 90 },
];
const wayTotal = (w) => w.fee + w.extra;
const MARTA_14 = 'Mina tegin eelmisel aastal taotluse internetis. Foto tehti fotostuudios, see maksis kümme eurot. Riigilõiv maksti enne taotluse saatmist. Kaart oli valmis umbes kolme nädalaga ja siis tuli SMS. Kaart tuli teenindusest ise ära tuua, aga järjekorda ei olnud.';
const pick14 = purpose(block('014_d_pick', 'decision', 'blue', 'g_use', {
  title: 'Mis on sulle tähtis?',
  instruction: 'Sinu ID-kaart aegub **4 nädala** pärast. Mis on sulle uue kaardi taotlemisel kõige tähtsam?',
  options: [{ id: 'H', label: 'H · Hind' }, { id: 'K', label: 'K · Kiirus' }, { id: 'L', label: 'L · Lihtsus' }],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Õpilane paneb paika oma kriteeriumi enne infot; hiljem näeb, kas see muutus.');
const ways14 = block('014_d_ways', 'text', 'white', '', {
  heading: 'Kaks teed',
  text: [
    `**E · E-taotlus** iseteeninduses. Riigilõiv ${WAYS[0].fee} €. Foto fotostuudiost ${WAYS[0].extra} € (foto ei tohi olla vanem kui 6 kuud). Aega kulub umbes ${WAYS[0].minutes} minutit.`,
    `**T · Teenindus.** Riigilõiv ${WAYS[1].fee} €. Foto tehakse kohapeal tasuta. Buss edasi-tagasi ${WAYS[1].extra} €. Aega kulub umbes ${WAYS[1].minutes} minutit. Aeg tuleb broneerida.`,
    'Mõlemal juhul on kaart valmis umbes **30 päeva** pärast. Kaart saadakse kätte taotluses valitud teenindusest.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const recall14 = purpose(B.planning('014_d_recall', 'Minu kaebuse kinnitus.',
  'Kuidas palusid kaebusele kinnitust? Mida teed, kui vastust ei tule? Vasta kõigepealt peast, siis võrdle tunni 13 ribaga.', ['Kuidas palusin kinnitust?', 'Kui vastust ei tule, siis …'], 1),
  'Tunni 13 võte (number, järgmine kontakt) läheb tänasesse kõnesse.');
const missed14 = missed('014', 13, 'Näide: kaebuses nõudsid 30,50 €, pöördumise number on LT-42, vastust ootad e-kirjaga kahe nädala jooksul.');
const timeline14 = purpose(B.planning('014_d_line', 'Minu ajajoon.',
  'Kirjuta päevad enne kõnet. Pärast kõnet täida teine veerg.', ['Enne kõnet · taotlus (millal ja kus?)', 'Pärast kõnet · taotlus (millal ja kus?)', 'Enne kõnet · uus kaart valmis', 'Pärast kõnet · uus kaart valmis', 'Enne kõnet · päevi ilma kaardita', 'Pärast kõnet · päevi ilma kaardita'], 1),
  'Ajajoon näitab, et broneeritud aeg nihutab kogu tähtaega.');
const marta14 = block('014_d_marta', 'chat', 'white', 'g_read', {
  title: 'Kolleeg Marta saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kuidas Marta taotluse tegi? Kus foto tehti? Millal maksti riigilõiv? Kui kiiresti oli kaart valmis?',
  people: [{ id: 'marta', name: 'Marta', initials: 'M' }],
  messages: [{ from: 'marta', text: '', time: '12:40', audio: voice(L14, 'marta-14.mp3', 18), transcript: MARTA_14 }],
}, 'half');
const notice14 = block('014_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Marta **tegi** taotluse internetis.',
    '2) Foto **tehti** fotostuudios.',
    '3) Taotlus **esitatakse** iseteeninduses.',
    '4) Kaart **väljastatakse** teeninduses.',
    'Kes teeb lausetes 2–4? Kas see on oluline? Kuidas on vorm olevikus ja minevikus?',
  ].join('\n'),
}, 'half');
const rule14 = block('014_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Umbisikuline tegumood — tegija ei ole oluline (ametlikes juhendites): olevik **-takse / -dakse / -akse**: esitatakse, makstakse, tehakse.',
    'Minevik **-ti / -di**: tehti, maksti, esitati.',
    'Vene keeles: *заявление подаётся · фото сделали · карта выдаётся*',
  ],
}, 'half');
const mine14 = purpose(B.planning('014_d_mine', 'Minu juhend.', 'Kirjuta kolm sammu umbisikulises vormis: kuidas uut ID-kaarti taotletakse.', ['Kõigepealt …', 'Siis …', 'Lõpuks …'], 1),
  'Õpilane sõnastab sammud ametlikus vormis — need kasutab ta selgituses kolleegile.');
const calc14 = purpose(block('014_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab ja kaua võtab?',
  instruction: 'Arvuta iga tee hind kokku. Sinu kaart aegub 28 päeva pärast; uus kaart on valmis 30 päeva pärast taotlemist.',
  columns: WAYS.map((w) => w.name),
  rows: [
    { label: 'Riigilõiv', values: WAYS.map((w) => w.fee), unit: '€' },
    { label: 'Foto või buss', values: WAYS.map((w) => w.extra), unit: '€' },
    { label: 'Aega minu päevast', values: WAYS.map((w) => w.minutes), unit: 'min' },
  ],
  ask: [
    { key: 'total', label: 'Kokku', answers: WAYS.map(wayTotal), unit: '€' },
    { key: 'gap', label: 'Päevi ilma kehtiva kaardita, kui taotled täna', answers: WAYS.map(() => 2), unit: '' },
  ],
  unit: '',
}), 'Õpilane näeb hinna ja riski: isegi täna taotledes jääb 2 päeva ilma kaardita.');
const help14 = help('014_p_help', ['Kokku = riigilõiv + foto või buss.', 'Päevi ilma kaardita = 30 − 28.']);
const info14 = stage(purpose(teach(block('014_p_info', 'infogap', 'white', 'g_use', {
  title: 'Helista infotelefonile.',
  instruction: 'Õpetaja annab ühele teist nõustaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja nõustaja. Seejärel vahetage rollid: teine küsib lapse passi kohta.',
  roleA: 'Sinu ID-kaart aegub 28 päeva pärast. Küsi: **millal on teeninduses vaba aeg**, **kas saab mujal kiiremini**, **mitu päeva olen ilma kehtiva kaardita, kui esitan taotluse esimesel vabal ajal**, **kas foto sobib** (sinu foto on 8 kuud vana). Kirjuta vastused üles.',
  roleB: 'Sa oled infotelefoni nõustaja. Küsi alguses, mis dokumendi kohta helistatakse. Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** kesklinna teeninduses on esimene vaba aeg 9 päeva pärast, Mustamäel 2 päeva pärast. Foto peab olema kuni 6 kuud vana — 8 kuud vana foto ei sobi. Kui vana kaart aegub, saab e-teenuseid kasutada Smart-ID või mobiil-ID-ga; reisimiseks sobib kehtiv pass. Kaart saadakse kätte taotluses valitud väljastuskohast — vali see taotlust esitades. Kui helistajal ei ole Smart-ID-d ega mobiil-ID-d: taotluse olekut saab küsida infotelefonilt või teeninduses (õppenäide); pöördumise number on **PÖ-1407** — ütle see, kui küsitakse. Teade valmis kaardist: selles näites saad valida SMS-i või e-kirja.\n\n**Rollivahetus (8-aastase lapse esimene pass suvereisiks):** laps tuleb teenindusse kaasa koos vanemaga, foto tehakse kohapeal. Alla 12-aastane laps ei pea sõrmejälgi andma. Riigilõiv 25 €, valmis 30 päeva pärast.',
  foundPrompt: 'Helistaja: mida sa teada said? (vaba aeg, foto, kuidas hakkama saada ilma kaardita)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe nõustaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик звонит, вы — консультант по карточке B (в ключе). Мустамяэ через 2 дня — только если спросили «mujal».'),
'Infolünk: kiirem tee ja foto reegel selguvad ainult küsides.'), 5, 30, 'Kasuta', 'explain');
const twist14 = block('014_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kolleeg küsib.',
  lockText: 'Ava alles pärast kõnet.',
  from: 'Uus kolleeg',
  text: '„Minu ID-kaart aegub ka järgmisel kuul, aga ma ei saa eesti keeles kõigest aru. Pean taotluse olekut kontrollima, aga mul ei ole Smart-ID-d ega mobiil-ID-d. Kas sa selgitad mulle, mida teha ja mis järjekorras?” **Helista uuesti:** küsi, kuidas kolleeg saab olekut kontrollida ilma Smart-ID ja mobiil-ID-ta, kuidas saad teada, et kaart on valmis, küsi pöördumise numbrit ja lepi kokku järgmine kontakt.',
});
const steps14 = purpose(block('014_p_steps', 'decision', 'blue', 'g_use', {
  title: 'Minu tee ja minu selgitus.',
  instruction: 'Kumma tee valid sina? Kirjuta 4–5 sammu järjekorras ja arvesta uudisega.',
  options: WAYS.map((w) => ({ id: w.id, label: `${w.id} · ${w.name}` })),
  askBackup: false,
  reasonPrompt: 'Kirjuta 4–5 sammu järjekorras: valitud koht, mida maksta, mis fotoga, mitu päeva oled tegelikult ilma kaardita, kuidas olekut kontrollida ja millal on järgmine kontakt. Arvesta uudisega.',
  minWords: 40, carry: 'id', carryLabel: 'Minu selgitus: ID-kaart',
}), 'Õpilane valib oma tee ja selgitab sammud teisele inimesele selges järjekorras.');
const analyse14 = stage(purpose(block('014_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb selgitus on selgem?',
  instruction: 'Kaks inimest selgitavad naabrile, kuidas pakiautomaadist pakk kätte saada. Kumb on selgem ja miks?',
  options: [
    { id: '1', label: '„Kõigepealt vaata SMS-ist koodi. Siis mine automaadi juurde ja vajuta ekraanil „Võta pakk”. Pärast seda sisesta kood. Lõpuks avaneb kapi uks.”' },
    { id: '2', label: '„Seal on ekraan ja kood ja siis kapp avaneb, aga enne SMS, see on lihtne.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb selgituse selgeks? Kirjuta oma selgitusest üks samm uuesti sama selgelt.', minWords: 15, carry: '',
}), 'Õpilane näeb, et selge selgitus on järjekorras ja ühe tegevusega sammudes — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const library14 = block('014_p_library', 'text', 'white', '', { heading: 'Uus olukord: raamatukogu kaart', text: 'Eakas naaber tahab hakata raamatukogus käima. Ta ei kasuta internetti. Raamatukogu kaart on tasuta, selleks on vaja isikut tõendavat dokumenti ja aadressi.' }, 'half');
const libraryTalk = purpose({ ...B.speaking('014_p_library_talk', 'Selgita naabrile.',
  'Räägi 2 minutit, ilma paberita: kuidas raamatukogu kaarti saab, sammud järjekorras ja mida kaasa võtta.',
  ['Kõigepealt …', 'Siis …', 'Mida kaasa?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine asutus, teine inimene, ilma tabelita.');
const crit14 = criteria('014_p_criteria', [
  { name: 'Otsus', d0: 'Teed ei ole valitud.', d1: 'Tee on valitud, aga ilma hinna või ajata.', d2: 'Tee on põhjendatud hinna, aja ja foto reegliga.' },
  { name: 'Uus info', d0: 'Ma ei selgitanud kolleegile.', d1: 'Selgitasin, aga sammud ei olnud järjekorras.', d2: 'Selgitasin 4–5 sammu järjekorras, ka päevad ilma kaardita.' },
  { name: 'Suhtlus', d0: 'Ei küsinud nõustajalt.', d1: 'Küsisin vaba aega, aga mitte foto või teise teeninduse kohta.', d2: 'Küsisin ja leidsin kiirema tee ning foto reegli.' },
  { name: 'Keel', d0: 'Umbisikulised vormid puuduvad.', d1: 'Üks või kaks umbisikulist vormi on õiged.', d2: 'Vähemalt kolm umbisikulist vormi on õiged (esitatakse, makstakse, tehti).' },
]);
const desk14 = answersAtHome('014_t_desk', 'Nõustaja vastused', [
  'Kesklinna teeninduses vaba aeg 9 päeva pärast, Mustamäel 2 päeva pärast. Foto kuni 6 kuud vana — 8 kuud vana foto ei sobi.',
  'Ilma kaardita: e-teenused Smart-ID või mobiil-ID-ga, reisimiseks kehtiv pass. Kaart saadakse kätte taotluses valitud väljastuskohast.',
  'Uudis (loe pärast kõnet): uus kolleeg palub selgitada sammud järjekorras; tal ei ole Smart-ID-d ega mobiil-ID-d.',
  'Uus kõne: oleku kontroll infotelefonilt või teeninduses. Kui küsisid numbrit, said PÖ-1407. Teade valmis kaardist: selles näites saad valida SMS-i või e-kirja.',
  'Rollivahetus (8-aastase lapse esimene pass): laps tuleb kaasa koos vanemaga, foto tehakse kohapeal, alla 12-aastane laps ei pea sõrmejälgi andma, riigilõiv 25 €, valmis 30 päeva pärast.',
]);
const guide14 = purpose(teach(B.writing('014_t_guide', 'Juhend uuele kolleegile.',
  'Kirjuta kolleegile juhend 6–8 lausega: sammud järjekorras, hind, foto reegel, kus kaart kätte saada ja mida teha päevadel ilma kaardita. Kasuta umbisikulist vormi (esitatakse, makstakse, tehakse).',
  [6, 8], ['kõigepealt', 'esitatakse', 'makstakse', 'lõpuks'], 3),
'Один на один: проверьте порядок шагов и формы -takse/-dakse.'),
'Õpilane kirjutab teisele inimesele juhendi, mille järgi saab päriselt tegutseda.');
const voice14 = purpose({ ...B.speaking('014_t_voice', 'Häälsõnum Martale.',
  'Marta küsib: „Kas said taotluse tehtud?” Salvesta 60–90-sekundiline vastus: mida tegid, mis juhtus fotoga ja millal kaart valmis on.',
  ['Mida tegid?', 'Mis fotoga juhtus?', 'Millal valmis?'], [60, 90], 'Ma tegin … · Foto tehti … · Kaart väljastatakse …') },
'Õpilane jutustab oma asjaajamisest minevikus ja umbisikulises vormis.');
const TEACHER_PAGE_14 = {
  goal: 'ID-карта истекает: путь и цена, звонок на инфолинию, объяснение шагов коллеге по порядку; umbisikuline (-takse/-dakse, -ti/-di).',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: первый выбор → два пути и голос Марты → станция 4 (расчёт) → станция 5: звонок → новость → «Minu selgitus». Märka и анализ — дома.',
  hook: 'Без подсказки: «Millal sinu ID-kaart või elamisloakaart aegub? Kas tead, kuidas uut taotleda?»',
  plan: [
    '0–7: Meenuta — что для меня важнее: цена, скорость, простота.',
    '7–22: Avasta — два пути, голос Марты (задание до прослушивания).',
    '22–30: Märka — umbisikuline: -takse/-dakse (настоящее), -ti/-di (прошедшее); правило по кнопке; три шага.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — инфолиния по карточке B → новость (коллега) → «Minu tee ja minu selgitus».',
    '72–80: Analüüsi — какое объяснение пакомата яснее → свой шаг.',
    '80–90: Kontrolli — библиотечная карта соседу, 2 минуты без бумаги → самооценка. Дом: инструкция коллеге, голосовое Марте.',
  ],
  sources: `Расчёт: ${WAYS.map((w) => `${w.name} ${w.fee} + ${w.extra} = ${wayTotal(w)} €, ${w.minutes} мин`).join('; ')}. Карточка B: фото 8 месяцев не подходит → E стоит 45 € (новое фото); в Мустамяэ через 2 дня. Сроки окна без карты: E сегодня с новым фото (45 €) → 2 дня; T в Мустамяэ (через 2 дня, 43 €, фото на месте) → 4 дня; T в центре (через 9 дней) → 11 дней. Сильный ответ: E с новым фото или T в Мустамяэ, с порядком шагов и фактическим разрывом (2 / 4 / 11 дней). Коллега без Smart-ID и mobiil-ID: засчитывать смену канала (infotelefon или teenindus), просьбу о номере обращения (PÖ-1407) и подтверждение следующего контакта — приём из урока 13. Доступный способ связи и дату готовности карты — в полосу «Minu otsus» (вход урока 15). Правила и цены упрощены.`,
  groups: 'Пара: A — звонит, B — консультант (карточка в ключе), потом смена ролей: паспорт ребёнка. Один на один: вы — консультант и коллега. Группа 3–4: консультант + два звонящих + наблюдатель отмечает порядок шагов.',
  errors: [
    '«Taotlus esitab internetis» — taotlus esitatakse (-takse).',
    '«Foto tehakse eile» — foto tehti eile (-ti).',
    'Шаги без порядка — спросите «Mis on esimene samm?»',
    '«Kaart väljastab teeninduses» — kaart väljastatakse (-takse).',
  ],
  notes: [
    'Голос Марты (текст): «' + MARTA_14 + '»',
    'Карточка B — в ключе у «Helista infotelefonile». Новость — после звонка.',
    'Цены, сроки и правила упрощены для учебных целей; актуальные данные — на сайте ведомства.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 15 „Uus pakett” — advise an older neighbour on phone and internet; final: advise =======================
const L15 = 'b1v7-015';
const HOME_NET = 25;
const PLANS = [
  { id: 'A', name: 'Mobiil 20 GB', month: 9.9, free: 3, home: true },
  { id: 'B', name: 'Mobiil piiramatu', month: 14.9, free: 0, home: true },
  { id: 'C', name: 'Kodu + mobiil', month: 29.9, free: 0, home: false },
];
const planPaid = (p) => Math.round(p.month * (12 - p.free) * 100) / 100;
const planYear = (p) => Math.round((planPaid(p) + (p.home ? HOME_NET * 12 : 0)) * 100) / 100;
const HELGI_15 = 'Tere, siin Helgi, sinu naaber. Mulle helistas mobiilifirma ja pakkus uut paketti. Ma ei saanud hästi aru. Praegu maksan telefoni eest kaksteist eurot ja kodu interneti eest kakskümmend viis. Kas sa saaksid mulle nõu anda? Ma ei taha liiga palju maksta.';
const recall15 = purpose(B.planning('015_d_recall', 'Minu pakett.',
  'Alusta tunnist 14: millal on uus kaart valmis ja kuidas saad sellest teada? Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega. Siis kirjuta oma telefoni ja interneti kohta.', ['Kaart valmis … · teade tuleb …', 'Palju maksan kuus?', 'Mida kasutan kõige rohkem?', 'Kas mul on leping?'], 1),
  'Õpilane kirjeldab oma paketti — tal on alus, millega Helgi olukorda võrrelda.');
const missed15 = missed('015', 14, 'Näide: esitad taotluse Mustamäel kahe päeva pärast. Uus kaart saab valmis umbes 32 päeva pärast, teade tuleb SMS-iga.');
const year15 = purpose(B.planning('015_d_year', 'Pakettide aasta.',
  'Kirjuta iga paketi kohta. Märkused täida pärast uudist.', ['A · aasta kokku', 'B · aasta kokku', 'C · aasta kokku', 'Pärast uudist: mis muutus?', 'Uus aasta kokku: … €'], 1),
  'Tabel koondab aastase hinna; uudise järel muutuvad kaks märget.');
const first15 = purpose(block('015_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Vaata kolme paketti. Mida sina võtaksid? (Hiljem võid muuta.)',
  options: PLANS.map((p) => ({ id: p.id, label: `${p.id} · ${p.name} — ${eur(p.month)} kuus` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne kliendi vajadusi: hiljem näeb õpilane, et soovitus sõltub inimesest.');
const plans15 = block('015_d_plans', 'text', 'white', '', {
  heading: 'Kolm paketti',
  text: [
    `**A · Mobiil 20 GB** — ${eur(PLANS[0].month)} kuus, esimesed ${PLANS[0].free} kuud tasuta. Leping 24 kuud. Kodu internet eraldi.`,
    `**B · Mobiil piiramatu** — ${eur(PLANS[1].month)} kuus. Lepinguta. Kodu internet eraldi.`,
    `**C · Kodu + mobiil** — ${eur(PLANS[2].month)} kuus: kodu internet + mobiil 30 GB. Leping 24 kuud.`,
    `Lepingu katkestamisel tuleb maksta kuni 60 €. *${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const helgi15 = block('015_d_helgi', 'chat', 'white', 'g_read', {
  title: 'Naaber Helgi saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kes helistas Helgile? Palju ta praegu maksab? Mida ta tahab?',
  people: [{ id: 'helgi', name: 'Helgi', initials: 'H' }],
  messages: [{ from: 'helgi', text: '', time: '16:30', audio: voice(L15, 'helgi-15.mp3', 20), transcript: HELGI_15 }],
}, 'half');
const notice15 = block('015_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Võtke pakett C!',
    '2) Teile **sobiks** pakett C.',
    '3) **Kui ma oleksin** teie asemel, **ma valiksin** paketi C.',
    '4) Võib-olla **tasuks** küsida soodustust.',
    'Milline lause on käsk, millised on pehmed soovitused? Milline tunnus kordub lausete 2–4 tegusõnades?',
  ].join('\n'),
}, 'half');
const rule15 = block('015_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Tingiv kõneviis **-ks-**: sobiks, valiksin, tasuks, oleksin. Pehme ja viisakas soovitus.',
    '**Kui ma oleksin teie asemel, …** · **Teile sobiks …** · **Ma soovitaksin …**',
    'Vene keeles: *вам подошёл бы · на вашем месте я бы выбрал*',
  ],
}, 'half');
const mine15 = purpose(B.planning('015_d_mine', 'Minu soovitused.', 'Kirjuta kolm pehmet soovitust -ks- vormiga sõbrale, kes valib telefonipaketti.', ['Sulle sobiks …', 'Kui ma oleksin sinu asemel …', 'Ma soovitaksin …'], 1),
  'Õpilane harjutab pehmet soovitust — need laused kasutab ta Helgiga.');
const calc15 = purpose(block('015_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab aastas?',
  instruction: `Arvuta iga paketi hind 12 kuu kohta. Paketid A ja B vajavad ka kodu internetti, ${HOME_NET} € kuus. Helgi maksab praegu (12 + 25) × 12 = 444 € aastas.`,
  columns: PLANS.map((p) => p.id),
  rows: [
    { label: 'Hind kuus', values: PLANS.map((p) => p.month), unit: '€' },
    { label: 'Tasuta kuud', values: PLANS.map((p) => p.free), unit: '' },
    { label: 'Kodu internet kuus', values: PLANS.map((p) => (p.home ? HOME_NET : 0)), unit: '€' },
  ],
  ask: [
    { key: 'paid', label: 'Pakett 12 kuud', answers: PLANS.map(planPaid), unit: '€' },
    { key: 'year', label: 'Kokku aastas', answers: PLANS.map(planYear), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab aastase hinna; õige soovitus sõltub veel Helgi vajadustest.');
const help15 = help('015_p_help', ['Pakett 12 kuud = hind × (12 − tasuta kuud). A: 9,90 × 9.', `Kokku = pakett + kodu internet × 12 (A ja B: ${HOME_NET} × 12 = ${HOME_NET * 12}).`]);
const visit15 = stage(purpose(teach(block('015_p_visit', 'infogap', 'white', 'g_use', {
  title: 'Küsi Helgilt.',
  instruction: 'Õpetaja annab ühele teist Helgi kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Helgi. Seejärel vahetage rollid: teine nõustab 19-aastast tudengit.',
  roleA: 'Sa lähed Helgi juurde. Enne soovitust **küsi**: **mida ta internetis teeb**, **palju ta mobiilset internetti kasutab**, **kas ta kolib või muudab midagi**, **kas ta tahab ise ruuterit vahetada**. Siis anna soovitus -ks- vormiga.',
  roleB: 'Sa oled Helgi, 68. Räägi ainult seda, mida küsitakse.\n\n**Kaart B:** sa vaatad iga päev telerit interneti kaudu (vaja kodu internetti). Igal õhtul on videokõne lapselapsega, umbes 15 GB kuus. **10 kuu pärast** kolid tütre juurde Tartusse. Ruuterit ise vahetada ei taha — firma peab tulema.\n\n**Rollivahetus (tudeng, 19):** elab ühiselamus, kus on tasuta wifi; vaatab palju videoid telefonist väljas; raha on vähe; kolib suvel koju tagasi.',
  foundPrompt: 'Nõustaja: mida sa teada said? (kasutus, GB, kolimine, ruuter)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Helgi vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — консультант, вы — Хельги по карточке B (в ключе). Переезд через 10 месяцев — только если спросили про планы.'),
'Infolünk: soovitus sõltub vajadustest, mis selguvad ainult küsides.'), 5, 30, 'Kasuta', 'advise');
const twist15 = block('015_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Mobiilifirma kirjutas.',
  lockText: 'Ava alles pärast vestlust Helgiga.',
  from: 'Mobiilifirma',
  text: '„Kolimisel viime teenuse uude koju **tasuta**, kui uuel aadressil on meie võrk. Ruuteri paigaldame uues kodus tasuta.” Firma kodulehel näed: Helgi tütre aadressil on võrk olemas. Kas su soovitus muutub?',
});
const advice15 = purpose(block('015_p_advice', 'decision', 'blue', 'g_use', {
  title: 'Minu soovitus Helgile.',
  instruction: 'Arvesta Helgi vajaduste, kolimise ja firma uudisega. Mida soovitad?',
  options: PLANS.map((p) => ({ id: p.id, label: `${p.id} · ${p.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta Helgile 3–4 lauset: mida soovitad, palju see aastas maksab, miks see sobib tema elule ja mida ta peaks firmalt küsima. Kasuta -ks- vormi.',
  minWords: 30, carry: 'pakett', carryLabel: 'Minu soovitus: pakett',
}), 'Õpilane soovitab inimese vajaduste ja numbrite järgi, mitte oma maitse järgi.');
const analyse15 = stage(purpose(block('015_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb nõuanne aitab rohkem?',
  instruction: 'Kaks sõpra soovitavad tudengile sülearvutit. Kumb nõuanne aitab rohkem ja miks?',
  options: [
    { id: '1', label: '„Võta see kallis, see on parem.”' },
    { id: '2', label: '„Kui kasutad seda peamiselt kooli jaoks, sobiks sulle odavam mudel, sest sa ei mängi mänge. Säästetud raha eest saaksid osta korraliku koti.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb nõuande heaks? Kirjuta oma soovitusest Helgile üks sama täpne lause.', minWords: 15, carry: '',
}), 'Õpilane näeb, et hea nõuanne lähtub inimese vajadusest ja on pehme — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const module15 = block('015_p_module', 'text', 'white', '', { heading: 'Mooduli lõpp: minu asjaajamise nõuanded', text: 'Sõber kolib Eestisse. Tal on vaja: saada pakk kätte, parandada telefon, esitada kaebus, uuendada dokument ja valida telefonipakett. Vali kaks seotud asja oma otsuste järgi (näiteks pakk SMS-iga ja telefoni parandus või ID-kaardi ootamine ja paketi vahetus).' }, 'half');
const moduleTalk = purpose(teach({ ...B.speaking('015_p_module_talk', 'Nõusta sõpra.',
  'Räägi 2 minutit, ilma paberita: kaks asja ja sammud. Küsi sõbralt üks täpsustav küsimus. Kui olukord muutub, muuda üht sammu ja põhjenda.',
  ['Esimene asi', 'Teine asi', 'Mida muudad ja miks?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Партнёр или вы — друг. Свяжите два условия с решениями ученика (SMS из урока 11 и ремонт из 12 или ожидание карты из 14 и пакет). На 60-й секунде меняйте именно канал, которым пользуется ученик: SMS — «Mul ei ole enam ligipääsu sellele telefoninumbrile.», e-mail — «Ma ei pääse enam sellele e-posti kontole ligi.»; для другой пары действий измените одно названное учеником условие. У ученика реплики заранее нет.'),
'Ülekanne tunnis: mooduli kokkuvõte uue inimesega, ilma tabelita.');
const crit15 = criteria('015_p_criteria', [
  { name: 'Otsus', d0: 'Soovitust ei ole.', d1: 'Soovitus on, aga ilma hinna või põhjuseta.', d2: 'Soovitus on põhjendatud aastase hinna ja Helgi vajadustega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud kolimise ega firma uudisega.', d1: 'Arvestasin ühega neist.', d2: 'Arvestasin kolimist ja firma uudist ning ütlesin, mida firmalt küsida.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Helgilt.', d1: 'Küsisin kasutuse kohta, aga mitte plaanide kohta.', d2: 'Enne soovituse andmist küsisin internetikasutuse, kolimise ja ruuteri kohta.' },
  { name: 'Keel', d0: '-ks- vormid puuduvad.', d1: 'Üks või kaks -ks- vormi on õiged.', d2: 'Vähemalt kolm -ks- vormi on õiged (sobiks, soovitaksin, oleksin, valiksin).' },
  { name: 'Mooduli nõuanne', d0: 'Sõbrale ei olnud teostatavaid samme.', d1: 'Vähemalt üks teostatav samm, aga midagi on puudu (küsimus või plaani muutmine).', d2: 'Kaks teostatavat sammu, üks täpsustav küsimus ja põhjendasin, miks muutsin üht sammu.' },
]);
const desk15 = answersAtHome('015_t_desk', 'Helgi vastused', [
  'Vaatab iga päev telerit interneti kaudu (vaja kodu internetti). Videokõne lapselapsega igal õhtul, umbes 15 GB kuus.',
  '10 kuu pärast kolib tütre juurde Tartusse. Ruuterit ise vahetada ei taha.',
  'Uudis (loe pärast vestlust): kolimisel viiakse teenus uude koju tasuta, kui uuel aadressil on firma võrk, ja ruuter paigaldatakse tasuta; tütre aadressil on võrk olemas.',
  'Rollivahetus (tudeng): ühiselamus tasuta wifi, vaatab palju videoid väljas, raha vähe, kolib suvel koju.',
]);
const mail15 = purpose(teach(B.writing('015_t_mail', 'Kiri Helgile.',
  'Kirjuta Helgile 5–7 lauset: mida soovitad, palju see maksab aastas võrreldes praegusega, mida ta peaks firmale ütlema (kolimine) ja mida mitte allkirjastada kiirustades. Kasuta -ks- vormi.',
  [5, 7], ['sobiks', 'soovitaksin', 'aastas', 'kolimine'], 3),
'Один на один: проверьте -ks- и то, что совет опирается на потребности Хельги.'),
'Õpilane kirjutab eakale naabrile selge ja viisaka soovituse, mida ta saab firmaga rääkides kasutada.');
const voice15 = purpose({ ...B.speaking('015_t_voice', 'Häälsõnum Helgile.',
  'Helgi ei loe pikki kirju. Salvesta 60–90-sekundiline häälsõnum: soovitus, hind ja üks küsimus, mida ta peaks firmalt küsima.',
  ['Soovitus', 'Hind', 'Mida küsida?'], [60, 90], 'Teile sobiks … · Ma soovitaksin … · Küsige kindlasti …') },
'Õpilane annab sama nõu suuliselt inimesele, kellele kiri ei sobi.');
const TEACHER_PAGE_15 = {
  goal: 'Совет пожилой соседке Хельги по пакету связи: годовая стоимость трёх пакетов, вопросы о её потребностях (инфолакуна), новость оператора о переезде, мягкий совет с -ks-; итог модуля в переносе.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: свой пакет → голос Хельги → станция 4 (расчёт) → станция 5: разговор с Хельги → новость → «Minu soovitus». Märka и анализ — дома.',
  hook: 'Без подсказки: «Palju sa maksad telefoni ja interneti eest? Kas see on palju?»',
  plan: [
    '0–7: Meenuta — свой пакет; первый быстрый выбор.',
    '7–22: Avasta — три пакета, голос Хельги (задание до прослушивания).',
    '22–30: Märka — приказ vs мягкий совет; -ks- (sobiks, valiksin, oleksin); правило по кнопке; три свои фразы.',
    '30–42: Harjuta — годовой расчёт (ключ ниже).',
    '42–72: Kasuta — разговор с Хельги по карточке B → новость оператора → «Minu soovitus Helgile».',
    '72–80: Analüüsi — какой совет по ноутбуку лучше → своя фраза.',
    '80–90: Kontrolli — итог модуля: друг переезжает в Эстонию, 2 минуты → самооценка. Дом: письмо Хельги, голосовое Хельги.',
  ],
  sources: `Расчёт: пакет за 12 мес. ${PLANS.map((p) => `${p.id} ${eur(planPaid(p))}`).join(', ')}; с домашним интернетом (${HOME_NET} €/мес для A и B) итого ${PLANS.map((p) => `${p.id} ${eur(planYear(p))}`).join(', ')}; сейчас 444 €. Хельги: нужен домашний интернет (ТВ), 15 GB → A (20 GB) хватает, B лишний. Переезд через 10 мес.: договоры 24 мес. рискованны (до 60 € за расторжение), но новость: перенос на адрес дочери бесплатно (покрытие по адресу проверено, установка роутера бесплатна) → C самый дешёвый и без её участия; засчитывать и условный совет с вопросом оператору о переносе и цене; запасной — A + домашний интернет. Сильный ответ: C с годовой суммой и советом «küsige kolimise kohta kirjalikult». Проверка таблицы: 389,10 / 478,80 / 358,80 € против 444 €; после новости «Võrk aadressil: jah · Paigaldus tasuta: jah». Совет Хельги — отдельно от итогового плана друга. Модуль: друг получает два связанных условия из решений ученика (SMS из урока 11 и ремонт из 12 или ожидание карты из 14 и смена пакета); через минуту «Mul ei ole enam ligipääsu sellele telefoninumbrile» — ученик меняет один шаг. Цены вымышлены.`,
  groups: 'Пара: A — консультант, B — Хельги (карточка в ключе), потом смена ролей: студент 19 лет. Один на один: вы — Хельги. Группа 3–4: Хельги + два консультанта + наблюдатель отмечает -ks-.',
  errors: [
    '«Teile sobib parem C» — мягче: teile sobiks C.',
    '«Kui ma olen teie asemel» — kui ma oleksin teie asemel.',
    '«Ma soovitan teile võtma» — soovitan võtta (-da).',
    'Совет до вопросов — спросите «Mida Helgi internetis teeb?»',
  ],
  notes: [
    'Голос Хельги (текст): «' + HELGI_15 + '»',
    'Карточка B (Хельги) — в ключе у «Küsi Helgilt». Новость — после разговора.',
    'Пакеты и цены вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-03',
  course: 'b1v7',
  title: 'Teenused ja asjaajamine',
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
  'b1v7-011': {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Pakk teel',
    canDo: 'Ma võrdlen tarneviise hinna ja aja järgi, küsin klienditeenindusest paremaid tingimusi, kirjeldan minevikus, mis juhtus, ja otsustan uue info põhjal.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu tellimus, kulleri sõnum ja kolm tarneviisi.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista klienditeenindusse ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri e-poele ja häälsõnum sõbrale.' },
    },
    teacherPage: TEACHER_PAGE_11,
    discover: [
      photo(L11, '011_d_hero', 'parcel.webp', 'Pakiautomaadi kollased kapid kaubanduskeskuse seinal, käes telefon, üks kapp on lahti.', 'Kus on eelmise nädala pakk?'),
      stage(recall11, 1, 7, 'Meenuta'),
      missed11,
      stage(courier11, 2, 15, 'Avasta'),
      options11,
      parcels11,
      stage(notice11, 3, 8, 'Märka'),
      rule11,
      mine11,
    ],
    practice: [stage(calc11, 4, 12, 'Harjuta'), help11, shop11, first11, twist11, choice11, carry('011', 'Tunni 12'), analyse11, grandma11, grandmaTalk, crit11],
    transfer: [desk11, mail11, voice11, vocab('011_t_vocab', 'tellima, tellimus, tarne, pakiautomaat, kuller, kood, terminal, tagastama, klienditeenindus, kohale jõudma, ei olnud, ei vastanud, tasuta', ['võrdlema', 'kokku', 'valik']), harjuta('011_t_harjuta', 'lihtminevik ja eitus ei + -nud')],
  },
  'b1v7-012': {
    noGames: true,
    title: 'Telefon läks katki',
    canDo: 'Ma kirjeldan rikke minevikus, arvutan paranduse tegeliku hinna, räägin poes läbi ja põhjendan oma õigusi ning lepin kokku hinna ja aja.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Arturi kogemus, minu probleem ja kolm võimalust.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, räägi poes läbi ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kokkuleppe kinnitus ja häälsõnum Arturile.' },
    },
    teacherPage: TEACHER_PAGE_12,
    discover: [
      photo(L12, '012_d_hero', 'brokenphone.webp', 'Katkise ekraaniga nutitelefon köögilaual kohvitassi kõrval.', 'Ekraan läks katki.'),
      stage(recall12, 1, 7, 'Meenuta'),
      missed12,
      artur12,
      stage(situ12, 2, 15, 'Avasta'),
      stage(notice12, 3, 8, 'Märka'),
      rule12,
      mine12,
    ],
    practice: [stage(calc12, 4, 12, 'Harjuta'), help12, repair12, store12, twist12, deal12, carry('012', 'Tunni 13'), analyse12, neighbour12, neighbourTalk, crit12],
    transfer: [desk12, mail12, voice12, vocab('012_t_vocab', 'katki minema, ekraan, aku, garantii, pretensioon, tootmisviga, parandus, paranduskoda, asendustelefon, ostutšekk, pangaväljavõte, kokku leppima, on töötanud, olen ostnud', ['tellimus', 'tagastama', 'klienditeenindus']), harjuta('012_t_harjuta', 'lihtminevik ja täisminevik')],
  },
  'b1v7-013': {
    noGames: true,
    title: 'Buss jäi hiljaks',
    canDo: 'Ma kirjeldan probleemi faktide ja kellaaegadega, küsin, mis mulle hüvitatakse, ja kirjutan ametliku kaebuse realistliku nõudega.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu kogemus, reis Riiga ja ametliku kirja keel.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta nõude summa, helista bussifirmale ja kirjuta kaebuse põhiosa.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Ametlik kaebus ja häälsõnum sõbrale.' },
    },
    teacherPage: TEACHER_PAGE_13,
    discover: [
      stage(warm13, 1, 7, 'Meenuta'),
      check13,
      missed13,
      stage(story13, 2, 15, 'Avasta'),
      bus13,
      stage(notice13, 3, 8, 'Märka'),
      rule13,
      mine13,
    ],
    practice: [stage(calc13, 4, 12, 'Harjuta'), help13, call13, claim13, twist13, demand13, carry('013', 'Tunni 14'), analyse13, bag13, bagTalk, crit13],
    transfer: [desk13, { ...letter13, data: { ...letter13.data, lines: 16 } }, voice13, vocab('013_t_vocab', 'kaebus, hilinemine, hüvitis, hüvitama, nõudma, piletinumber, tšekk, Lugupeetud, Pöördun Teie poole, palun hüvitada, lisan, Lugupidamisega, sooduskood', ['garantii', 'kokku leppima', 'ostutšekk']), harjuta('013_t_harjuta', 'ametliku kirja väljendid ja palun + -da')],
  },
  'b1v7-014': {
    noGames: true,
    title: 'ID-kaart aegub',
    canDo: 'Ma võrdlen dokumendi taotlemise teid, küsin infotelefonilt vajalikku infot ja selgitan teisele inimesele sammud õiges järjekorras.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Mis on mulle tähtis, kaks teed ja Marta kogemus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista infotelefonile ja selgita.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Juhend kolleegile ja häälsõnum Martale.' },
    },
    teacherPage: TEACHER_PAGE_14,
    discover: [
      photo(L14, '014_d_hero', 'idcard.webp', 'Käed hoiavad plastkaarti kaardilugeja kohal, taga sülearvuti.', 'Kaart aegub 4 nädala pärast.'),
      stage(recall14, 1, 7, 'Meenuta'),
      missed14,
      pick14,
      stage(ways14, 2, 15, 'Avasta'),
      marta14,
      stage(notice14, 3, 8, 'Märka'),
      rule14,
      mine14,
    ],
    practice: [stage(calc14, 4, 12, 'Harjuta'), help14, timeline14, info14, twist14, steps14, carry('014', 'Tunni 15', 'Millal on kaart valmis ja kuidas saad teate?'), analyse14, library14, libraryTalk, crit14],
    transfer: [desk14, guide14, voice14, vocab('014_t_vocab', 'aeguma, taotlus, taotlema, riigilõiv, teenindus, broneerima, foto, väljastama, kehtiv, esitatakse, makstakse, tehti, kõigepealt', ['kaebus', 'hüvitis', 'Lugupidamisega']), harjuta('014_t_harjuta', 'umbisikuline -takse / -dakse ja -ti / -di')],
  },
  'b1v7-015': {
    noGames: true,
    title: 'Uus pakett',
    canDo: 'Ma küsin inimese vajaduste kohta, võrdlen pakettide aastast hinda ja annan viisaka, põhjendatud soovituse.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu pakett, esimene mõte ja Helgi palve.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi Helgilt ja soovita.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri ja häälsõnum Helgile.' },
    },
    teacherPage: TEACHER_PAGE_15,
    discover: [
      photo(L15, '015_d_hero', 'phoneplans.webp', 'Inimene istub seljaga laua taga ja võrdleb sülearvutis kolme paketikaarti.', 'Kolm paketti.'),
      stage(recall15, 1, 7, 'Meenuta'),
      missed15,
      stage(plans15, 2, 15, 'Avasta'),
      first15,
      helgi15,
      stage(notice15, 3, 8, 'Märka'),
      rule15,
      mine15,
    ],
    practice: [stage(calc15, 4, 12, 'Harjuta'), help15, year15, visit15, twist15, advice15, carry('015', 'Mooduli 4'), analyse15, module15, moduleTalk, crit15],
    transfer: [desk15, mail15, voice15, vocab('015_t_vocab', 'pakett, leping, kuutasu, piiramatu, kodu internet, ruuter, katkestama, soovitama, sobiks, soovitaksin, kui ma oleksin, vajadus, aastas', ['taotlus', 'kõigepealt', 'kehtiv']), harjuta('015_t_harjuta', 'tingiv kõneviis -ks-')],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '011_p_calc': [
    `Kokku = ${BOOTS} + tarne + 2 × buss: ${SHIP.map((o) => `${o.id} ${BOOTS} + ${eur(o.fee)} + 2 × ${eur(o.ride)} = ${eur(shipTotal(o))}`).join('; ')}.`,
    `Päevi ootamist (esmaspäevast): ${SHIP.map((o) => `${o.id} ${o.days}`).join('; ')}.`,
  ],
  '012_p_calc': [
    `Asendustelefon = ${RENT} € × päevi: ${FIX.map((o) => `${o.name} ${RENT} × ${o.days} = ${RENT * o.days} €`).join('; ')}.`,
    `Kokku = hind + asendustelefon: ${FIX.map((o) => `${o.name} ${o.price} + ${RENT * o.days} = ${fixTotal(o)} €`).join('; ')}.`,
    'Pärast läbirääkimist (kaart B): pood 79 €, 10 päeva, asendustelefon tasuta → 79 €. Pärast uudist: paranduskoda 134 + 2 × 10 = 154 €.',
  ],
  '013_p_calc': [
    `Pool piletihinnast = ${TICKET} : 2 = ${eur(half)}.`,
    `Nõue kokku: ${DEMANDS.map((d) => `${d.id} ${eur(d.sum)}`).join('; ')} (C = ${LOSS.map((x) => x.v).join(' + ')}).`,
    'Kaardi B järgi (firma lisahüvitis) realistlik: 12,50 € + takso 18 € = 30,50 € (+ 10 € sooduskood, kui küsid). Kontserti ei hüvitata.',
  ],
  '014_p_calc': [
    `Kokku = riigilõiv + foto või buss: ${WAYS.map((w) => `${w.name} ${w.fee} + ${w.extra} = ${wayTotal(w)} €`).join('; ')}.`,
    'Päevi ilma kehtiva kaardita, kui taotled täna: uus kaart 30 päeva, vana aegub 28 päeva pärast → 30 − 28 = 2 päeva (mõlemal teel).',
    'Pärast kõnet (teenindus): Mustamäe — taotlus 2 päeva pärast → 2 + 30 − 28 = 4 päeva; kesklinn — 9 päeva pärast → 9 + 30 − 28 = 11 päeva.',
  ],
  '015_p_calc': [
    `Pakett 12 kuud = hind × (12 − tasuta kuud): ${PLANS.map((p) => `${p.id} ${eur(p.month)} × ${12 - p.free} = ${eur(planPaid(p))}`).join('; ')}.`,
    `Kokku aastas (A ja B + kodu internet ${HOME_NET} × 12 = ${HOME_NET * 12} €): ${PLANS.map((p) => `${p.id} ${eur(planYear(p))}`).join('; ')}. Praegu: 444 €.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check …)
finishV7(LESSONS);
