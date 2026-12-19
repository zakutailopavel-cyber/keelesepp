// „B2 V7 pilot · B1 → B2” module 1 „Tagatisraha vaidlus” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B2_COURSE_MAP.md). One mini-story: the learner moved out of a rented flat and the landlord keeps
// most of the deposit. The learner is the hero: compares evidence (handover act, lease, messages), learns the rules,
// writes a semi-formal letter, negotiates and finally explains the case at a work meeting (S1).
// 1 Kus on minu tagatisraha? → 2 Mida ütleb leping? → 3 Kiri üürileandjale → 4 Kompromiss või üürikomisjon? →
// 5 Kaitse: sõnavõtt töökoosolekul (Harno S1 + W1).
// Grammar axis of the module: the object case (täissihitis / osasihitis: result vs process, negation, partial amount).
// Harno B2 formats in lessons 1–4: R3 (4-option cloze), R2a (statements ↔ paragraphs), L1 (a clip heard once), W1.
// All people, sums and rules are invented or simplified learning material, not legal advice.
//
// Cast (voices TartuNLP Neurokõne, tools/v7-audio/clips.mjs): Peeter Saar — landlord (albert), Tiina — chair of the
// housing association, neighbour (kylli), Liina — friend in Tartu (liivika), Jaan — radio host (meelis),
// Kristi — team lead at the learner's work (vesta, lesson 5).
//
// Five lessons' links (PLAYBOOK step 1):
// | Tund | Input from the previous lesson | Where the learner creates the fact | Closed info (card B / news) | Output to the next | Used in the next |
// | 001 | — (landlord's e-mail, handover act, lease 7.3, own chat) | 001_d_table (claim → evidence → my view), 001_p_calc, 001_p_tiina | 001_p_tiina card B: July leak, insurance paid the landlord, oven cleaning price; 001_p_twist: fridge shelf +25 €, „nothing before January” | 001_p_position + 001_p_carry (choice, sum, what Tiina said) | 002_d_recall, 002_p_check, 002_p_call |
// | 002 | position, evidence, Tiina's facts | 002_p_check (rule → my case), 002_p_call | 002_p_call card B: Peeter's answers and compromise; 002_p_twist: own move-out photos + painter's quote | 002_p_points + 002_p_carry (what Peeter confirmed / offered, what the photos prove) | 003_d_recall, 003_p_letter |
// | 003 | points of the letter and evidence | 003_p_letter (W1 ≈ 140 words), 003_p_read | 003_p_read card B: Peeter reacts point by point; 003_p_twist: 500 € if signed by Friday | 003_p_answer + 003_p_carry (offer and its condition, my answer, my limit) | 004_d_recall, 004_p_deal |
// | 004 | answer to the offer, own limit | 004_p_calc (three ways), 004_p_deal | 004_p_deal card B: 560 € only if the leak + act are named, else 500 €; pay dates; 004_p_twist: Tiina — the landlord tells the new tenant the walls are „freshly painted” (only holes filled) | 004_p_final + 004_p_carry + 004_t_confirm (W1 per branch) | 005_d_recall, 005_d_plan |
// | 005 | result of the dispute or the open question | 005_p_talk + 005_p_talkrec (S1 1 min), 005_p_keep | 005_p_talk card B: colleague's question; 005_p_twist: Kristi — 30 seconds only | 005_p_carry (my proposal) | module 2 recall (id fixed when module 2 is written) |
//
// Decisions and branches (PLAYBOOK 1.2–1.3, 1.9): every id leads to a doable task in the next lesson.
// | Decision (block) | A | B | C | D | Missed lesson (default) |
// | 001_p_position | accept all → 002_p_check tests every claim and may revise | accept the justified part → 002_p_check + 002_p_points | dispute all → 002_p_check tests every claim (C: own report in the chat, 001_d_chat) | ask first (= „ei tea veel”) → 002_p_call asks Peeter for invoices | 002_d_nolesson: e-mail sums + a B example |
// | 002_p_points | accept all, money fast → 003_p_letter confirms the sum and asks the money by the 7.3 date | evidence-based sum → letter with evidence | demand all → letter; card B reacts point by point | invoices first → letter asks for them; card B: only shelf receipts | 003_d_nolesson: rules, call, photos + a B example |
// | 003_p_answer | sign the 500 € → 004_d_recall: not signed yet (Friday is tomorrow), 004 checks if it is the best way | counteroffer → 004_p_deal | keep the demand → 004_p_calc (three ways) + 004_p_deal | ask the commission → 004_d_liina + article, 004_p_calc C | 004_d_nolesson: offer + fair sum + a counteroffer example |
// | 004_p_final | 500 € signed | agreed sum + date | commission | one more written deadline | 005_d_nolesson: agreed sum + date |
// | 005_p_keep | number + proposal | example + proposal | proposal + benefit | — (3 options) | — (module end); all score in 005_p_criteria |
// 004_p_final: every branch is its own result — 004_t_confirm (W1 per branch) and 005_d_recall / 005_d_plan (S1 tells it).
// Facts the learner gets only by asking (card B: Tiina 001, Peeter 002/004) are written on the carry strip and repeated
// in the next lesson's NNN_d_nolesson. All sums and dates are constants below (DEPOSIT, CLAIMS, SHELF, INSURANCE,
// HOLES, OVEN_PAID, FAIR_2, OFFER_3, PAY_OFFER, NEW_TENANT, PAY_MORE, DEADLINE).
import { B, teach } from '../blocks.js';
import { sum, euro, days, estDate } from '../v7Keys.js';

const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, minutes, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes, ...(final ? { final } : {}) } } };
}
const voice = (lesson, file, seconds) => ({ src: `/audio/${lesson}/${file}`, seconds });
const criteria = (id, rows) => purpose(block(id, 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: rows,
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');
const vocab = (id, words, review) => block(id, 'vocab', 'cream', 'g_vocab', { title: `Tunni sõnad. Kordamiseks: ${review.join(', ')}.`, words, columns: '2', review }, 'half');
const harjuta = (id, what) => block(id, 'tip', 'white', '', { title: 'Harjuta 10 minutit.', text: `Ava „Harjuta”: tänased sõnad ja ${what}. Harjutus kordab ainult seda, mida tunnis tegid.` });
const help = (id, steps) => block(id, 'hints', 'white', '', { title: 'Abi, kui vaja.', steps });
const answersAtHome = (id, title, steps) => block(id, 'hints', 'white', '', { title: `${title} (iseseisvaks õppimiseks ja kontrolliks).`, printSteps: true, steps });
// the decision travels on paper: a carry strip at the end of „Otsusta”, the next lesson starts from memory and compares
const carry = (lesson, next, hint = '', fields = ['Minu seisukoht', 'Summa', 'Minu tõendid', 'Mis jäi lahtiseks?']) => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled ribaga.`,
  fields, 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [].concat(example) }, 'half');
const NOTE = 'Õppenäide: inimesed, summad ja reeglid on välja mõeldud või lihtsustatud, see ei ole õigusnõu.';

// ==== the case: one source of numbers for all five lessons (PLAYBOOK step 1.5) ======================================
const DEPOSIT = 700;
const MOVE_OUT = '2026-11-30';
const RETURN_DAYS = 30; // lease 7.3: the deposit comes back within 30 days of the handover
const DEADLINE = '2026-12-30';
if (days(MOVE_OUT, DEADLINE) !== RETURN_DAYS) throw new Error('module01: the deadline is not 30 days after the handover');
// what the landlord keeps (e-mail 5.12) and what the evidence supports
const CLAIMS = [
  { id: 'A', name: 'Lõppkoristus', claim: 80, fair: 30, why: 'koristasid ise; ahi jäi puhastamata — ahju puhastus 30 €' },
  { id: 'B', name: 'Seinte värvimine', claim: 280, fair: 0, why: 'kolm aastat tavapärast kulumist (leping 7.2); juulis rikkus seina ülemise naabri veeavarii, kindlustus maksis omanikule' },
  { id: 'C', name: 'Katkine raamaturiiul', claim: 45, fair: 45, why: 'kirjutasid ise juulis, et riiul murdus' },
  { id: 'D', name: 'Plekk vaibal', claim: 120, fair: 0, why: 'plekk on kirjas üleandmise aktis 2023 — see oli enne sind' },
];
const INSURANCE = 350; // Tiina (card B 001): the association's insurance paid the landlord for the July leak
const SHELF = { id: 'E', name: 'Külmkapi riiul', claim: 25, fair: 25 }; // the news of lesson 1
const claimed = sum(CLAIMS.map((c) => c.claim)); // 525
const fairKept = sum(CLAIMS.map((c) => c.fair)); // 75
const back = (kept) => sum(DEPOSIT, -kept);
// calc 001: three ways the landlord could count (columns), same deposit
const WAYS_1 = [
  { id: 'Omanik', label: 'Omaniku kiri', keep: CLAIMS.map((c) => c.claim) },
  { id: 'A+C', label: 'Ainult A ja C', keep: CLAIMS.map((c) => (c.id === 'A' || c.id === 'C' ? c.claim : 0)) },
  { id: 'Ainult C', label: 'Ainult C', keep: CLAIMS.map((c) => (c.id === 'C' ? c.claim : 0)) },
];
const kept1 = WAYS_1.map((w) => sum(w.keep));
const back1 = kept1.map(back);
if (claimed !== 525 || back(claimed) !== 175) throw new Error('module01: the e-mail numbers changed — fix the texts');

// ==== LESSON 1 „Kus on minu tagatisraha?” — sort the claims by evidence; final: take a position ======================
const L1 = 'b2v7-001';
const LIINA_1 = 'Tere! Sain su sõnumi. Mul oli eelmisel aastal täpselt sama lugu. Omanik tahtis kogu tagatisraha endale jätta, sest seinad olevat vanad. Aga leping ütles selgelt: tavapärase kulumise eest üürnik ei maksa. Ma palusin igale nõudele arvet või hinnapakkumist ja saatsin üleandmise akti koopia. Kahe nädala pärast sain peaaegu kõik tagasi. Nii et ära nõustu ühegi nõudega, enne kui oled tõendid üle vaadanud.';
const JAAN_1 = 'Tere hommikust, siin „Rahakott”. Täna räägime üürikorterist välja kolimisest. Üürnike liidu andmetel jääb igal aastal umbes iga viies üürnik osast tagatisrahast ilma. Sageli ei ole põhjus kahju, vaid see, et üleandmise akti ei tehtud. Seepärast soovitame: tehke ülevaatus koos omanikuga, pildistage iga tuba ja kirjutage akti ka vanad vead. Fotod hoidke alles vähemalt aasta. Ja veel: kui omanik raha ei tagasta, pöörduge kõigepealt kirjalikult tema poole. Alles siis, kui ta ei vasta kahe nädala jooksul, tasub minna üürikomisjoni.';
const first1 = purpose(teach(B.planning('001_d_first', 'Esimene mõte.',
  'Kas sul on kunagi olnud vaidlus raha pärast? Kirjuta kaks märksõna. Siis räägi paarilisele minut: mis juhtus ja kuidas see lõppes.', ['Mis juhtus?', 'Kuidas see lõppes?'], 1),
'Один на один: ученик рассказывает вам минуту; ответьте своим коротким случаем (ремонт, возврат товара). Это и разговор, и тихая диагностика устной речи (S0).'),
'Õpilase enda kogemus — tunni lõpus kaitseb ta oma seisukohta tõenditega.');
const goal1 = block('001_d_goal', 'text', 'white', '', {
  heading: 'Sinu tagatisraha',
  text: `Sa elasid kolm aastat üürikorteris ja kolisid **${estDate(MOVE_OUT, { case: 'l' })}** välja. Koristasid enne äraminekut ise, ainult ahi jäi puhastamata. Samal päeval andsid võtmed omanikule üle. Tagatisraha oli **${euro(DEPOSIT)}**. Nüüd tahab omanik sellest **${euro(claimed)}** endale jätta. Selgita välja, millised nõuded on põhjendatud. Loe kõigepealt omaniku kirja, siis vaata tõendeid.`,
});
const mail1 = block('001_d_mail', 'text', 'white', '', {
  heading: 'E-kiri: Peeter Saar, 5. detsember',
  text: [
    '**Teema:** Tagatisraha tagastamine',
    'Tere!',
    `Vaatasin korteri üle. Kahjuks ei saa ma kogu tagatisraha tagastada. Jätan kinni järgmised summad:`,
    ...CLAIMS.map((c) => `**${c.id}** · ${c.name} — ${euro(c.claim)}`),
    `Kokku ${euro(claimed)}. Kannan teile üle ${euro(back(claimed))}.`,
    'Lugupidamisega', 'Peeter Saar',
  ].join('\n\n'),
}, 'half');
const act1 = block('001_d_act', 'text', 'white', '', {
  heading: 'Tõend 1 · Üleandmise akt (1. detsember 2023)',
  text: [
    'Korteri seisukord üürniku sissekolimisel:',
    '**Seinad:** värvitud 2023. aasta suvel.',
    '**Vaip (elutuba):** plekk akna all, umbes 10 cm.',
    '**Köök:** ahi ja külmkapp puhtad, töökorras.',
    '**Raamaturiiul:** terve.',
    'Allkirjad: P. Saar, üürnik.',
  ].join('\n\n'),
}, 'half');
const lease1 = block('001_d_lease', 'text', 'white', '', {
  heading: 'Tõend 2 · Üürileping, punkt 7',
  text: [
    `**7.1** Üürnik annab korteri tagasi puhtana ja samas seisukorras, milles ta selle sai.`,
    `**7.2** Üürnik ei vastuta tavapärase kulumise eest (näiteks seinte värvi tuhmumine, põranda kulumine).`,
    `**7.3** Üürileandja tagastab tagatisraha **${RETURN_DAYS} päeva** jooksul pärast korteri üleandmist. Kui ta jätab osa summast kinni, lisab ta igale nõudele arve või hinnapakkumise.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const chat1 = block('001_d_chat', 'chat', 'white', 'g_read', {
  title: 'Tõend 3 · Sinu sõnumid omanikuga (juuli).', app: 'Sõnumid', me: 'me',
  people: [{ id: 'p', name: 'Tõend 3 · sõnumid Peeter Saarega (juuli)', initials: 'PS' }],
  messages: [
    { from: 'me', text: 'Tere! Vabandust, elutoa raamaturiiul murdus, kui panin sinna raamatuid. Kas ostan uue või parandate teie?', time: '12.07 18:20' },
    { from: 'p', text: 'Pole hullu, vaatame siis, kui välja kolite.', time: '12.07 19:02' },
    { from: 'me', text: 'Ülemine naaber uputas meid! Elutoa lagi ja sein on märjad. Kas te teate?', time: '15.07 08:10' },
    { from: 'p', text: 'Jah, tean. Ühistu tegeleb sellega.', time: '15.07 09:45' },
  ],
}, 'half');
const liina1 = block('001_d_liina', 'chat', 'white', 'g_read', {
  title: 'Sõbranna Liina saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kuulad üks kord, nagu eksamil. Mida Liina tegi? Mida ta soovitab sulle?',
  people: [{ id: 'l', name: 'Liina', initials: 'L' }],
  messages: [{ from: 'l', text: '', time: '20:14', audio: voice(L1, 'liina-1.mp3', 27), transcript: LIINA_1 }],
}, 'half');
const table1 = purpose(teach(B.planning('001_d_table', 'Nõue, tõend, minu hinnang.',
  'Arutage paaris või õpetajaga iga nõuet: mis tõend seda toetab või kummutab? Siis kirjuta: põhjendatud, osaliselt põhjendatud või põhjendamata.',
  [...CLAIMS.map((c) => `${c.id} · ${c.name} (${euro(c.claim)}): tõend ja hinnang`), 'Mida soovitas Liina? Mida pean omanikult veel küsima?'], 2),
'Один на один: обсуждаете вы с учеником. Сильный ответ: C — да (сам писал в июле); D — нет (пятно в акте 2023); B — скорее нет (7.2 обычный износ + протечка в июле); A — частично (не знаем, что именно грязно). Принимайте и «не знаю, нужен счёт» — это хороший вопрос.'),
'Õpilane seob iga nõude tõendiga — see on tema seisukoha alus.');
const help1 = help('001_d_help', [
  'Vaata akti: mis oli korteris juba 2023. aastal?',
  'Leping 7.2: mis on tavapärane kulumine? Leping 7.3: mida peab omanik iga nõude kohta lisama?',
  'Sõnumid: mille kohta kirjutasid ise, et see juhtus sinu ajal?',
]);
const notice1 = block('001_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma koristasin **korteri** ära. — Ma koristasin **korterit** kolm tundi.',
    '2) Omanik saatis **arve**. — Omanik ei saatnud **arvet**.',
    '3) Omanik saatis **arved** (kõik). — Omanik saatis **arveid** (mõned).',
    'Mis on tehtud lõpuni ja mis ei ole? Mis juhtub sihitisega eitavas lauses?',
  ].join('\n'),
}, 'half');
const rule1 = block('001_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Täissihitis** (korteri, arve, raha): tegevus on lõpuni tehtud või tulemus on terve — ainult jaatavas lauses.',
    '**Osasihitis** (korterit, arvet): eitus (ei saatnud arvet), protsess (koristasin korterit kolm tundi), osa või hulk.',
    'Vene keeles: *убрал квартиру (целиком) · убирал квартиру (процесс) · не прислал счёт*',
  ],
}, 'half');
const mine1 = purpose(B.planning('001_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma juhtumist: mida sina tegid, mida omanik ei teinud, mida ta peab tegema.',
  ['Ma …', 'Omanik ei …', 'Omanik peab …'], 1),
'Õpilane kasutab sihitist kohe oma loo kohta — need laused lähevad kirja ja kõnesse.');
const calc1 = purpose(block('001_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju saad tagasi?',
  instruction: `Tagatisraha on ${euro(DEPOSIT)}. Arvuta iga variandi kohta: kui palju jääb omanikule ja kui palju saad tagasi.`,
  columns: WAYS_1.map((w) => w.label),
  rows: CLAIMS.map((c, i) => ({ label: `${c.id} · ${c.name}`, values: WAYS_1.map((w) => w.keep[i]), unit: '€' })),
  ask: [
    { key: 'kept', label: 'Omanikule jääb', answers: kept1, unit: '€' },
    { key: 'back', label: 'Saan tagasi', answers: back1, unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, kui palju iga vaidlustatud nõue maksab — see annab seisukohale kaalu.');
const calcHelp1 = help('001_p_calchelp', [`Omanikule jääb = veeru summad kokku.`, `Saan tagasi = ${DEPOSIT} − omanikule jääb.`, `Näide: kui omanik jätab 100 € → ${DEPOSIT} − 100 = ${back(100)}.`]);
const tiina1 = stage(purpose(teach(block('001_p_tiina', 'infogap', 'white', 'g_use', {
  title: 'Helista naabrile Tiinale.',
  instruction: 'Tiina on korteriühistu esimees. Ühele teist annab õpetaja Tiina kaardi B. Ära näita oma kaarti. Individuaaltunnis on Tiina õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled üürnik. Selgita lühidalt, mida omanik nõuab. **Sinu eesmärk:** saada teada, kas seina kahju eest on juba makstud ja kui palju maksab ahju puhastus. Mõtle ise välja vähemalt neli küsimust ja kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina Tiina. Tiina teab: ühistu peseb kord aastas akende välisküljed ise; see sisaldub haldustasus. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled Tiina, korteriühistu esimees. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Juulis (15.07) uputas ülemise korteri pesumasin üürikorteri elutoa: lagi ja sein said kahjustada. Ühistu kindlustus maksis kahju eest omanikule **${euro(INSURANCE)}**. Sein ei ole pärast seda värvitud — omanik ütles, et teeb selle hiljem ise. Koristusfirma „Läige” puhastab ahju **${euro(CLAIMS[0].fair)}** eest.\n\n**Rollivahetus:** nüüd oled sina teine üürnik. Omanik nõuab sinult 90 € akende pesemise eest. Küsi Tiinalt, kes aknaid peseb ja kas see on juba makstud.`,
  foundPrompt: 'Üürnik: mida sa Tiinalt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Tiina vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Тийна по карточке B (в ключе). Выдавайте факты только на вопрос; если ученик не спросил про страховку, спросите в конце «Kas tahad veel midagi teada?».'),
'Infolünk: kõige tugevam tõend seinte kohta selgub ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist1 = block('001_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Omanik kirjutas uuesti.',
  lockText: 'Ava alles pärast kõnet Tiinaga.',
  from: 'Peeter Saar',
  text: `„Leidsin veel, et **${SHELF.name.toLowerCase()} on mõranenud**. Lisan ${euro(SHELF.claim)}. Kui te minu nõudeid ei aktsepteeri, ei kanna ma enne jaanuari midagi üle.” Kas sinu seisukoht muutub? Mida ütleb leping (7.3) tähtaja kohta?`,
});
const position1 = purpose(block('001_p_position', 'decision', 'blue', 'g_use', {
  title: 'Minu seisukoht.',
  instruction: 'Arvesta Tiina info ja omaniku uue kirjaga (paberil kuuled seda õpetajalt). Mida sa omanikule vastad?',
  options: [
    { id: 'A', label: 'A · Nõustun kõigi nõuetega' },
    { id: 'B', label: 'B · Nõustun põhjendatud osaga, ülejäänu vaidlustan' },
    { id: 'C', label: 'C · Vaidlustan kõik nõuded' },
    { id: 'D', label: 'D · Ei otsusta veel: küsin enne arveid ja fotosid' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: millise summaga nõustud ja miks või millist tõendit vajad enne otsustamist, millistele tõenditele toetud, mida küsid omanikult. Kas omaniku uus tingimus sobib lepinguga (punkt 7.3)?',
  minWords: 50, carry: 'seisukoht', carryLabel: 'Minu seisukoht → tund 2',
}), 'Õpilane võtab tõendite põhjal seisukoha; iga põhjendatud variant on lubatud.');
const analyse1 = stage(purpose(block('001_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum töötab paremini?',
  instruction: 'Kaks inimest vaidlevad autorendifirmaga 150 € kriimustuse pärast. Kumb sõnum aitab paremini raha tagasi saada?',
  options: [
    { id: '1', label: '„Tere! Mulle tundub, et see nõue ei ole päris õiglane. Kriimustus oli autol juba enne. Palun vaadake asi veel kord üle.”' },
    { id: '2', label: '„Kriimustus on näha juba fotol, mille tegin auto kättesaamisel 3. mail kell 9.10 (lisan). Palun tühistage nõue või saatke remondi hinnapakkumine.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb sõnumi tugevaks? Kirjuta oma juhtumi kohta üks sama täpne lause, kus on tõend ja palve.', minWords: 20, carry: '',
}), 'Õpilane näeb tugeva väite osi (tõend, aeg, palve) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase1 = block('001_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Mari jõusaal', text: 'Sinu kursusekaaslane Mari lõpetas jõusaali lepingu. Jõusaal võttis tema kontolt veel **kahe kuu** tasu, kokku **78 €**, sest „leping lõpeb kuu lõpus pärast etteteatamist”. Mari teatas lõpetamisest **10. oktoobril** e-kirjaga, lepingu järgi on etteteatamise aeg **üks kuu**. Raha võeti 1. novembril ja 1. detsembril.' }, 'half');
const newCaseTalk1 = purpose({ ...B.speaking('001_p_newcase_talk', 'Anna Marile nõu.',
  'Räägi 2 minutit, ilma paberita: kas jõusaali nõue on põhjendatud, mida Mari peab kontrollima ja mida ta jõusaalile kirjutab. Kui sa pole kindel, ütle, mida ta peab enne küsima.',
  ['Kas nõue on põhjendatud?', 'Mis on tõend?', 'Mida kirjutada?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene ja teine leping, sama oskus — nõue, tõend, palve.');
const crit1 = criteria('001_p_criteria', [
  { name: 'Tõendid', d0: 'Ma ei seostanud nõudeid tõenditega.', d1: 'Seostasin ühe või kaks nõuet tõendiga.', d2: 'Iga nõude kohta on mul tõend või küsimus, mida veel uurida.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud Tiina infoga ega omaniku uue kirjaga.', d1: 'Märkasin uut infot, aga ei seostanud seda lepinguga.', d2: 'Arvestasin veeavarii ja tähtajaga (leping 7.3) ning põhjendasin oma seisukohta.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud Tiinalt midagi.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin kõik vajaliku ja täpsustasin, kes kahju kinni maksis.' },
  { name: 'Keel', d0: 'Sihitise vormid on valed.', d1: 'Osa sihitisi on õiged.', d2: 'Kasutasin õigesti täis- ja osasihitist, ka eituses (ei saatnud arvet).' },
]);
const desk1 = answersAtHome('001_t_desk', 'Tiina vastused ja omaniku uus kiri', [
  `Tiina: juulis (15.07) uputas ülemise korteri pesumasin elutoa, kahjustada said lagi ja sein. Ühistu kindlustus maksis omanikule ${euro(INSURANCE)}. Sein ei ole pärast seda värvitud. Ahju puhastus firmas „Läige” maksab ${euro(CLAIMS[0].fair)}.`,
  `Omaniku uus kiri (loe pärast kõnet): külmkapi riiul on mõranenud, lisab ${euro(SHELF.claim)}; „enne jaanuari ei kanna midagi üle”. Lepingu 7.3 järgi tuleb tagatisraha tagastada ${RETURN_DAYS} päeva jooksul — hiljemalt ${estDate(DEADLINE, { case: 'ks' })}.`,
]);
const startTip1 = block('001_t_start', 'tip', 'white', '', {
  title: 'Lähtepunkt: neli lühikest ülesannet (umbes 40 minutit).',
  text: 'Tee need ilma abita ja ilma sõnastikuta, nagu eksamil. Õpetaja paneb igale osale punktid 25-st: nii näed kursuse lõpus, kui palju oled edasi jõudnud. Kuulamise salvestus on telefonis (tööleht „Kodus”): kuula seda üks kord.',
});
const startRead1 = purpose(block('001_t_read', 'cloze', 'cream', 'g_read', {
  title: 'Lugemine: vali sobiv sõna.',
  instruction: 'Loe üürnike liidu nõuannet. Vali iga lünga jaoks üks neljast variandist.',
  passageTitle: 'Kuidas tagatisraha tagasi saada?',
  passage: [
    'Kui üürnik kolib välja, {*teeb|teevad|tegi|tehakse} ta koos omanikuga korterile ülevaatuse. Hea on {*koostada|koostanud|koostades|koostamine} kirjalik akt ja teha fotosid. Nii on hiljem lihtne {*tõestada|tõestab|tõestanud|tõestus}, milline oli korteri seisukord.',
    'Omanik ei tohi tagatisraha kinni pidada tavapärase {*kulumise|kulumist|kulumisega|kulumine} pärast. Kui ta siiski {*nõuab|nõudma|nõudes|nõudnud} raha, peab ta lisama arve või hinnapakkumise. Kui omanik jätab arve {*esitamata|esitades|esitanud|esitama}, võib üürnik nõude vaidlustada.',
    'Paljud üürnikud kardavad omanikuga vaielda, {*sest|kuigi|samas|seejärel} nad ei taha suhteid rikkuda. Tegelikult {*sõltub|kuulub|vastab|pöördub} tulemus sageli sellest, kui rahulikult ja täpselt üürnik oma seisukohta selgitab. Kirjalik pöördumine on parem kui telefonikõne, {*kuna|kuigi|kuni|kuniks} sellest jääb jälg. Kirja võiks lisada ka fotod ja akti {*koopia|koopiat|koopiaga|koopiast}.',
    'Vaidlust saab lahendada ka {*üürikomisjonis|üürikomisjoni|üürikomisjonile|üürikomisjon}. Komisjon on tasuta, aga üürnik peab {*esitama|esitab|esitanud|esitamine} oma tõendid.',
  ].join('\n\n'),
}), 'Lähtepunkt: lühendatud R3 — neli varianti, sõnavorm ja tähendus — tulemus läheb esimeseks hindeks 25-st.');
const startListen1 = purpose({ ...B.examListen('001_t_listen', 'Kuulamine: raadio „Rahakott”.', 'Loe enne küsimused läbi. Kuula üks kord, nagu eksamil, ja vali igale küsimusele õige vastus.', 'choice', JAAN_1, [
  ['Kui suur osa üürnikest jääb raadio järgi osast tagatisrahast ilma?', 'umbes iga viies', 'umbes pooled', 'peaaegu kõik'],
  ['Mis on saate järgi sagedane põhjus?', 'üleandmise akti ei tehtud', 'üürnik lõhkus korteri', 'omanik unustas raha üle kanda'],
  ['Mida soovitatakse akti kirjutada?', 'ka vanad vead', 'ainult uued kahjud', 'ainult mööbel'],
  ['Kui kaua tuleks fotod alles hoida?', 'vähemalt aasta', 'kaks nädalat', 'kuni kolimiseni'],
  ['Millal tasub minna üürikomisjoni?', 'kui omanik ei vasta kahe nädala jooksul', 'kohe pärast välja kolimist', 'enne kirja saatmist'],
], 'g_read', 1) }, 'Lühidiagnostika: üks raadiosaate lõik ja viis küsimust.');
const startWrite1 = purpose(B.examWriting('001_t_write', 'Kirjutamine: kiri Liinale.', 'Kirjuta ilma näidiseta, umbes 120–140 sõna.', 'kiri', {
  situation: 'Sõbranna Liina soovitas sulle häälsõnumis, mida teha. Vasta talle kirjaga.',
  points: ['täna teda abi eest', 'kirjelda, mida omanik nõuab ja mida sina sellest arvad', 'kirjuta, mida sa järgmiseks teed', 'küsi temalt nõu veel ühe asja kohta'],
  words: [120, 140], opening: 'Tere, Liina!', closing: 'Kallistades',
}), 'Lähtepunkt (W1): mitteametlik kiri, neli sisupunkti, register.');
const startSpeak1 = purpose({ ...B.speaking('001_t_speak', 'Rääkimine: salvesta 1 minut.',
  'Kujutle, et oled töökoosolekul. Räägi 1 minut: millise probleemiga sa sel aastal kokku puutusid ja kuidas selle lahendasid. Mõtle 2 minutit, märkmed on lubatud. Salvesta ühe korraga.',
  ['Mis oli probleem?', 'Mida sa tegid?', 'Mida sellest õppisid?'], [50, 70]) },
'Lähtepunkt (S1): 1-minutiline sõnavõtt nagu Harno B2 rääkimise 1. osas — ülesehitus, voolavus, sõnavara.');
const vocab1 = vocab('001_t_vocab', 'tagatisraha, üürnik, üürileandja, üleandmise akt, nõue, nõudma, kinni pidama, tagastama, tõend, tõendama, tavapärane kulumine, veeavarii, kindlustus, vaidlustama, põhjendatud, hinnapakkumine', ['leping', 'arve', 'kokku leppima']);
const TEACHER_PAGE_1 = {
  goal: 'Спор о залоге: ученик сопоставляет каждое требование хозяина с доказательством (акт 2023, договор п. 7, своя переписка), узнаёт у соседки закрытый факт (страховка), получает новость и занимает позицию. Грамматика: täis- ja osasihitis.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: цель → письмо хозяина → акт + договор + переписка → таблица (станция 2) → звонок Тийне → новость → «Minu seisukoht». Märka и голосовое Лийны — дома.',
  hook: 'Без подсказки: «Kas sul on olnud vaidlus raha pärast? Kuidas see lõppes?»',
  plan: [
    '0–7: Alusta — свой случай спора из-за денег (минута устно; тихая диагностика S0).',
    '7–22: Avasta — цель → письмо хозяина → акт, договор, переписка → голосовое Лийны (один раз, как на экзамене) → таблица «требование — доказательство — оценка» после обсуждения.',
    '22–30: Märka — täis/osasihitis: результат, процесс, отрицание; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт трёх вариантов (ключ ниже).',
    '42–72: Kasuta — звонок Тийне по карточке B → новость хозяина → «Minu seisukoht» с запасным вариантом → полоса «Minu otsus».',
    '72–80: Analüüsi — какое сообщение прокатной фирме сильнее.',
    '80–90: Kontrolli — совет Мари (спортзал), 2 минуты без бумаги → самооценка. Дома: входная диагностика из четырёх частей (R, L, W, S) — поставьте четыре оценки из 25: R = верные / 12 × 25; L = верные / 5 × 25; W и S — Пять критериев по 0–5. W — выполнение задачи, регистр, связность, лексика, грамматика и орфография. S — выполнение задачи, связность, беглость и понятность, лексика, грамматика. 0 — нет материала для оценки, 3 — справляется частично, 5 — самостоятельно и точно; 1, 2 и 4 — промежуточные. Это внутренняя шкала пилота.',
  ],
  sources: `Расчёт: хозяину остаётся ${WAYS_1.map((w, i) => `${w.label} ${euro(kept1[i])}`).join(', ')}; ученик получает ${WAYS_1.map((w, i) => `${w.label} ${euro(back1[i])}`).join(', ')}. По доказательствам: ${CLAIMS.map((c) => `${c.id} ${c.name} ${euro(c.claim)} → обоснованно ${euro(c.fair)} (${c.why})`).join('; ')}. Обоснованно всего ${euro(fairKept)}, к возврату ${euro(back(fairKept))}. Карточка B (Тийна): протечка 15.07, страховка заплатила хозяину 350 €, стену не красили; чистка духовки 30 €. Новость: полка холодильника +${euro(SHELF.claim)} (может быть обоснованно — проверить фото/акт; в акте 2023 холодильник «чистый, исправный»); «ничего до января» противоречит п. 7.3: ${RETURN_DAYS} дней от ${estDate(MOVE_OUT)} = до ${estDate(DEADLINE)}. Все варианты A–D допустимы, если обоснованы: A — честно, но ученик теряет ${euro(sum(claimed, SHELF.claim, -fairKept, -SHELF.fair))} без оснований; B — сильный ответ (≈ ${euro(sum(fairKept, SHELF.fair))} хозяину, ${euro(back(sum(fairKept, SHELF.fair)))} назад); C — слабее по C (сам признал поломку), но засчитывается, если ученик просит счета; D — хороший вопрос, в 002 он проверяет правила. Мари (спортзал): уведомление 10.10 + 1 месяц = договор до 10.11 → справедливо одна месячная плата (39 €), а не две; засчитывайте и вопрос «Kas leping lõpeb kuu lõpus?».`,
  groups: 'Пара: A — жилец, B — Тийна (карточка в ключе), затем смена ролей (мытьё окон). Один на один: вы — Тийна. Группа 3–4: Тийна + два жильца + наблюдатель отмечает täis/osasihitis.',
  errors: [
    '«Omanik ei saatnud arve» — ei saatnud arvet (eitus → osasihitis).',
    '«Ma koristasin korterit ära» — koristasin korteri ära (tulemus).',
    '«Ta tagastab raha osa» — ta tagastab osa rahast.',
    'Позиция без доказательства — спросите «Mis on sinu tõend?»',
  ],
  notes: [
    'Голосовое Лийны (текст): «' + LIINA_1 + '»',
    'Карточка B (Тийна) — в ключе у «Helista naabrile Tiinale». Новость — после звонка.',
    'Люди, суммы и правила вымышлены или упрощены; это не юридическая консультация.',
    'Передача ключей 30.11 → срок возврата 30.12 (п. 7.3). Оценка 0/1/2 + «pole andmeid»: Tõendid · Uus info · Suhtlus · Keel. Дома: четыре оценки из 25 (R, L, W, S) — входная точка курса.',
  ],
};

// ==== LESSON 2 „Mida ütleb leping?” — check the rules, call the landlord; final: the points of the letter ============
const L2 = 'b2v7-002';
const HOLES = { count: 14, fill: 40 }; // own move-out photos (news): nail holes in the living-room wall; a painter's quote
const OVEN_PAID = 60; // what Peeter says he paid a cleaning firm (no invoice yet)
const KOMISJON_2 = 'Tere, olete helistanud üürikomisjoni infotelefonile. Avaldusi võtame vastu e-posti teel või kohapeal tööpäeviti kella üheksast neljani. Avalduse läbivaatamine on tasuta. Avaldusele lisage leping, üleandmise akt ja muud tõendid. Komisjon teeb otsuse tavaliselt kahe kuu jooksul. Enne avalduse esitamist proovige kindlasti omanikuga kirjalikult kokku leppida.';
const recall2 = purpose(B.planning('002_d_recall', 'Mida sa eelmises tunnis otsustasid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 1 ribaga „Minu otsus”.', ['Minu valik (A–D) ja summa või „veel lahtine”', 'Mida Tiina ütles (veeavarii, kindlustus, ahi)?', 'Mida pean omanikult küsima?'], 1),
'Õpilane toob oma otsuse peast tundi — sellega kontrollib ta täna reegleid.');
const missed2 = missed('002', 1, [
  `Nõuded: omanik jättis ${DEPOSIT} eurost kinni ${claimed} eurot — ${CLAIMS.map((c) => `${c.name.toLowerCase()} ${euro(c.claim)}`).join(', ')}; hiljem lisas nõude „${SHELF.name.toLowerCase()} ${euro(SHELF.claim)}”.`,
  `Tõendid: aktis (2023) on plekk vaibal juba kirjas; juulis veeavarii, ühistu kindlustus maksis omanikule ${euro(INSURANCE)}; ahju puhastus firmas ${euro(CLAIMS[0].fair)}; leping 7.3 — iga nõude kohta arve või hinnapakkumine, raha tagasi ${estDate(DEADLINE, { case: 'ks' })}.`,
  `Näide: „Nõustun ahju puhastusega (${euro(CLAIMS[0].fair)}) ja raamaturiiuliga (${euro(CLAIMS[2].fair)}). Seinte värvimist ja vaipa vaidlustan, sest plekk on aktis ja juulis oli veeavarii. Omanik peab raha tagastama ${estDate(DEADLINE, { case: 'ks' })}.”`,
]);
const goal2 = block('002_d_goal', 'text', 'white', '', {
  heading: 'Enne kui kirjutad, kontrolli reegleid',
  text: 'Sa tahad omanikule kirjutada, aga kas sinu seisukoht peab vastu? Loe üürnike liidu juhendit ja leia, milline lõik vastab igale olukorrale. Siis kuula üürikomisjoni infotelefoni.',
});
const GUIDE_2 = [
  '**A** · Tagatisraha on üürniku raha, mida omanik hoiab ainult tagatiseks. Kui üürnik on korteri korras üle andnud ja üür on makstud, tuleb raha tagastada lepingus kokku lepitud aja jooksul. Kui lepingus aega ei ole, tasub nõuda raha kohe pärast korteri üleandmist.',
  '**B** · Omanik võib kinni pidada ainult nii palju, kui kahju tegelikult maksab. Iga nõude kohta peab ta näitama arvet, hinnapakkumist või vähemalt fotot. Ümmargune summa „igaks juhuks” ei ole põhjendatud.',
  '**C** · Tavapärane kulumine ei ole kahju. Kui inimene elab korteris mitu aastat, tuhmub seinavärv ja põrand kulub. Selle eest üürnik ei maksa. Teine asi on augud seinas, katkine mööbel või põletusjäljed: need ei teki iseenesest.',
  '**D** · Kõige olulisem tõend on üleandmise akt. Mis on aktis kirjas sissekolimisel, seda ei saa hiljem üürnikule süüks panna. Kui akti ei tehtud, aitavad fotod ja sõnumid, kus on näha kuupäev.',
  '**E** · Kui kahju tekitas keegi kolmas, näiteks naaber veeavariiga, maksab tavaliselt tema või tema kindlustus. Üürnik ei pea sama kahju eest teist korda maksma.',
  '**F** · Kui omanik ei vasta või ei tagasta raha õigel ajal, saatke talle kirjalik pöördumine ja andke mõistlik tähtaeg. Kui see ei aita, võib pöörduda üürikomisjoni. Ähvardus „siis ei saa te midagi” ei muuda lepingu tähtaega.',
];
const guide2 = block('002_d_guide', 'text', 'white', '', {
  heading: 'Üürnike liidu juhend: kuidas tagatisraha tagasi saada',
  text: [...GUIDE_2, `*${NOTE}*`].join('\n\n'),
});
const match2 = purpose(teach(B.table('002_d_match', 'Milline lõik vastab?', 'Loe kõigepealt läbi kõik kaheksa olukorda. Seejärel loe juhendit (A–F) ja märgi vastused ise. Kaks lõiku sobivad kahele olukorrale. Võrdle vastuseid paarilisega ning põhjenda kaht valikut.', 'Olukord, Lõik', [
  '1. Omanik tahab raha seinte eest, mis on kolme aastaga tuhmunud. | [C]',
  '2. Plekk vaibal oli juba sissekolimisel. | [D]',
  '3. Elutoa sein sai kahjustada ülemise naabri veeavarii tõttu. | [E]',
  '4. Omanik kirjutab, et ei kanna raha enne jaanuari. | [F]',
  '5. Koristuse eest nõutakse 80 €, aga arvet ei ole. | [B]',
  '6. Seinas on pildinaelte augud. | [C]',
  '7. Leping lubab tagastada raha 30 päeva jooksul. | [A]',
  '8. Sul on juulist sõnum, kus on näha kuupäev. | [D]',
]), 'Один на один: ученик сам находит абзац, потом вслух объясняет, что это значит для его случая. Пары: C — 1 и 6, D — 2 и 8.'),
'Lühendatud R2a: väide ja lõik — õpilane leiab reegli, millele toetub tema kiri.');
const help2 = help('002_d_help', ['Otsi lõigust sama mõtet teiste sõnadega: „tuhmub” = „tavapärane kulumine”.', 'Kaks olukorda vastavad lõigule C ja kaks lõigule D.', 'Lõik F räägib sellest, mis juhtub, kui omanik ei maksa õigel ajal.']);
const komisjon2 = block('002_d_komisjon', 'chat', 'white', 'g_read', {
  title: 'Üürikomisjoni infotelefon.', app: 'Kõne', me: 'me',
  listenFor: 'Kuulad üks kord. Kuidas avaldust esitada? Mis see maksab? Mida lisada? Kui kaua otsust oodata?',
  people: [{ id: 'k', name: 'Üürikomisjoni infotelefon', initials: 'ÜK' }],
  messages: [{ from: 'k', text: '', time: '10:05', audio: voice(L2, 'komisjon-2.mp3', 27), transcript: KOMISJON_2 }],
}, 'half');
const komisjonNote2 = purpose({ ...B.planning('002_d_komisjonnote', 'Mida kuulsid?', 'Kirjuta pärast kuulamist ühe-kahe sõnaga.', ['Kuidas esitada?', 'Hind', 'Mida lisada?', 'Kui kaua?'], 1), width: 'half', span: 6 },
'Kuulamine ja märkmete tegemine: faktid, mida õpilane kasutab tunnis 4.');
const ADVISOR_2 = 'Nõustaja: Tere! Meie infotelefonile helistavad sageli üürnikud, kes on omanikuga kõik suuliselt kokku leppinud. Hiljem selgub, et omanik mäletab vestlust hoopis teisiti, ja tõendeid ei ole. Seepärast soovitame alati kirjutada: e-kiri või sõnum, kus on kuupäev, summa ja teie palve. Hoidke kirjavahetus alles. Kui asi jõuab üürikomisjoni, näitate selle kirjavahetusega, mida ja millal te nõudsite. Komisjon küsib just neid tõendeid. Suuline lubadus on hea, aga kiri jääb alles.';
const advisor2 = purpose({ ...B.examListen('002_d_advisor', 'Kuulamine: üürnike liidu nõustaja.', 'Loe küsimus ja vastusevariandid läbi (10 sekundit). Kuula üks kord ja vali õige vastus.', 'choice', ADVISOR_2, [
  ['Miks soovitab nõustaja enne avalduse esitamist omanikule kirjutada?', 'Et hiljem näidata, mida ja millal üürnik nõudis.', 'Et saada uus leping.', 'Et kindlustus maksaks kiiremini.'],
], 'g_read', 1), width: 'half', span: 6 }, 'L1 harjutus: üks lõik, üks küsimus, üks kuulamine — nagu eksami kuulamise 1. osas.');
const notice2 = block('002_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Saatke** mulle **hinnapakkumine**!',
    '2) Te **saatsite** mulle **hinnapakkumise**.',
    '3) Te **ei saatnud** mulle **hinnapakkumist**.',
    '4) Omanik **nõuab 80 eurot**.',
    'Kas sihitisel on palves (1) lõpp? Võrdle lausega 2. Mis juhtub pärast arvu (4)?',
  ].join('\n'),
}, 'half');
const rule2 = block('002_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Käskivas kõneviisis on täissihitis **nimetavas**: Saatke arve! Tagastage tagatisraha! Lisage foto!',
    'Väljendis „560 eurot” on sõna „eurot” ainsuse osastavas. Sihitis on kogu fraas. Võrdle: „Tagastage üks euro!” ja „Tagastage kaks eurot!”',
    'Eitus → alati osasihitis: ei saatnud arve**t**.',
  ],
}, 'half');
const mine2 = purpose(B.planning('002_d_mine', 'Kolm palvet omanikule.', 'Kirjuta kolm lühikest palvet, mida tahad omanikule öelda. Kasuta käskivat kõneviisi.', ['Saatke …', 'Lisage …', 'Tagastage …'], 1),
'Õpilane valmistab ette palved, mida kasutab kõnes ja kirjas.');
const check2 = purpose(B.planning('002_p_check', 'Reegel ja minu juhtum.', 'Kirjuta iga nõude kohta: milline lõik (A–F) aitab ja mida küsid omanikult kõnes.',
  ['Koristus (80 €): lõik … · küsin …', 'Seinad (280 €): lõik … · küsin …', 'Raamaturiiul (45 €): lõik … · küsin …', 'Vaip (120 €): lõik … · küsin …', 'Külmkapi riiul (25 €): lõik … · küsin …', 'Tähtaeg: lõik … · küsin …'], 1),
'Õpilane valmistab kõne ette reeglite järgi — iga küsimus põhineb lõigul.');
const checkHelp2 = help('002_p_checkhelp', ['Lõik B: kas omanikul on arve või hinnapakkumine?', 'Lõik D: mis on aktis kirjas?', `Tähtaeg: üleandmine ${estDate(MOVE_OUT)} + ${RETURN_DAYS} päeva.`]);
const call2 = stage(purpose(teach(block('002_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista omanikule Peeter Saarele.',
  instruction: 'Õpetaja annab ühele teist omaniku kaardi B. Ära näita oma kaarti. Individuaaltunnis on omanik õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled üürnik. **Sinu eesmärk:** saada teada, mida omanik suudab oma nõuete kohta tõestada, ja leppida kokku, millal ta raha tagastab. Küsi arveid. Kui omanik pakub kompromissi, ära nõustu kohe: ütle, et vastad kirjalikult.\n\n**Rollivahetus:** nüüd oled sina omanik. Sinu üürnik kolis välja ja sa jätsid tagatisrahast kinni 50 € katkise laualambi eest. Sul on poe tšekk (50 €) ja foto. Raha kannad üle reedel. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled omanik Peeter Saar. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Koristus: ahi oli rasvane, maksid koristusfirmale **${euro(OVEN_PAID)}**, arvet veel ei ole („saadan hiljem”). Seinad: elutoa seinas on pildinaelte augud, seepärast tuleb seinad üle värvida. Vaip: aktist sa ei mäleta midagi; kui üürnik akti näitab, loobud vaibast. Raamaturiiul: jah, ${euro(CLAIMS[2].claim)}. Veeavarii: kui üürnik seda nimetab, tunnistad, et kindlustus maksis sulle ${euro(INSURANCE)}, aga ütled, et naelaaugud on ikkagi üürniku süü. Külmkapi riiul: mõra on, uus riiul maksab ${euro(SHELF.claim)}, poe tšekk on olemas. Tähtaeg: tahad maksta pärast uue üürniku tulekut; kui üürnik nimetab lepingu punkti 7.3, lubad vaidlustamata osa üle kanda ${estDate(DEADLINE, { case: 'ks' })}.\n\n**Kompromiss (paku ise lõpus):** Kui üürnik pole akti näidanud, paku, et loobud vaiba eest raha nõudmast, kui ta tasub poole värvimiskuludest. Kui oled sellest nõudest juba loobunud, paku, et vähendad värvimisnõuet ${CLAIMS[1].claim / 2} euroni, kui üürnik nõustub ahju puhastamise eest maksma ${OVEN_PAID} eurot.\n\n**Rollivahetus:** nüüd oled sina üürnik. Omanik jättis sinu tagatisrahast kinni 50 € laualambi eest. Küsi, millega ta seda tõestab ja millal ülejäänud raha tuleb.`,
  foundPrompt: 'Üürnik: mida sa omanikult teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe omaniku vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — хозяин по карточке B (в ключе). Не уступайте, пока ученик не назовёт абзац / пункт договора. Компромисс предложите сами в конце.'),
'Infolünk: omaniku tõendid ja tähtaeg selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist2 = block('002_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Leidsid oma fotod.',
  lockText: 'Ava alles pärast kõnet omanikuga.',
  from: 'Sinu telefon (fotod 30. novembrist) ja Tiina',
  text: `Väljakolimise päeval tegid fotosid. Neil on näha: elutoa seinas on **${HOLES.count} väikest naelaauku** ja **külmkapi riiulil on mõra**. Ahi on rasvane. Tiina saatis maalri hinnapakkumise: aukude täitmine ja kohtvärvimine **${euro(HOLES.fill)}**, mitte kogu seina värvimine. Kas sinu seisukoht muutub?`,
});
const points2 = purpose(block('002_p_points', 'decision', 'blue', 'g_use', {
  title: 'Mida nõuad kirjas?',
  instruction: 'Arvesta kõne ja oma fotodega (paberil kuuled uudist õpetajalt). Mida kirjutad omanikule?',
  options: [
    { id: 'A', label: 'A · Nõustun kõigega, palun ainult raha kiiresti kätte' },
    { id: 'B', label: 'B · Nõustun tõendatud kuludega, ülejäänu palun tagastada tähtajaks' },
    { id: 'C', label: 'C · Nõuan kogu tagatisraha tagasi' },
    { id: 'D', label: 'D · Palun enne arveid ja hinnapakkumisi, siis otsustan' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: millise summaga nõustud ja miks või millist tõendit vajad enne otsustamist, millisele lõigule või lepingu punktile toetud, mida palud omanikul saata ja mis kuupäevaks. Kasuta käskivat kõneviisi (Saatke …, Tagastage …).',
  minWords: 50, carry: 'kirja punktid', carryLabel: 'Minu kirja punktid → tund 3',
}), 'Õpilane otsustab, mida kirjas nõuda; fotod võivad seisukohta muuta, aga ei pea.');
const analyse2 = stage(purpose(block('002_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kokkuvõte on täpne?',
  instruction: 'Reegel: „Ostja võib internetist ostetud kauba 14 päeva jooksul tagastada ilma põhjust nimetamata.” Kumb kokkuvõte on täpne?',
  options: [
    { id: '1', label: '„Internetist ostetud kauba võid kahe nädala jooksul tagastada, kui sul on selleks hea põhjus.”' },
    { id: '2', label: '„Internetist ostetud asja võid tagastada kahe nädala jooksul ja sa ei pea selgitama, miks.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on esimeses kokkuvõttes valesti? Kirjuta lõigu C mõte oma sõnadega ühe lausega.', minWords: 20, carry: '',
}), 'Õpilane harjutab reegli täpset edasiandmist — seda on vaja kirjas.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase2 = block('002_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Ivani jalgratas', text: 'Su töökaaslane Ivan rentis suveks jalgratta, tagatisraha **100 €**. Tagastamisel ütles rendifirma, et kett on roostes ja pidur kulunud, ning jättis kinni **60 €**. Ivan sõitis rattaga kolm kuud iga päev tööle. Lepingus on kirjas: „Rentnik vastutab kahjustuste eest, mis ei ole tavapärane kulumine.”' }, 'half');
const newCaseTalk2 = purpose({ ...B.speaking('002_p_newcase_talk', 'Selgita Ivanile.',
  'Räägi 2 minutit, ilma paberita: mida ütleb leping, kas nõue on põhjendatud ja mida Ivan peaks firmalt küsima. Kui sa ei ole kindel, ütle, mis infot on veel vaja.',
  ['Mida ütleb leping?', 'Kas nõue on põhjendatud?', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine leping ja teine inimene, sama oskus — reegel, juhtum, küsimus.');
const crit2 = criteria('002_p_criteria', [
  { name: 'Reegel', d0: 'Ma ei leidnud ühtegi sobivat lõiku.', d1: 'Leidsin lõigu, aga ei seostanud seda oma juhtumiga.', d2: 'Seostasin iga nõude lõigu või lepingu punktiga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud oma fotodega.', d1: 'Märkasin fotosid, aga seisukoht jäi põhjenduseta.', d2: 'Arvestasin fotode ja hinnapakkumisega ning põhjendasin, kas muudan seisukohta.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud omanikult arveid ega tähtaega.', d1: 'Küsisin, aga nõustusin kohe kompromissiga.', d2: 'Küsisin arveid ja tähtaega ning ütlesin, et vastan kirjalikult.' },
  { name: 'Keel', d0: 'Palvetes ja eituses on sihitis vale.', d1: 'Osa vorme on õiged.', d2: 'Käskiv kõneviis, arvu järel ja eituses on sihitis õige.' },
]);
const desk2 = answersAtHome('002_t_desk', 'Omaniku vastused ja sinu fotod', [
  `Omanik: ahi oli rasvane, ta maksis koristusfirmale ${euro(OVEN_PAID)}, arvet veel ei ole. Seinas on pildinaelte augud. Vaibast loobub, kui näitad akti. Raamaturiiul 45 €. Vaidlustamata osa lubab üle kanda ${estDate(DEADLINE, { case: 'ks' })}, kui nimetad lepingu punkti 7.3. Kompromiss: kui sa ei ole akti näidanud — maksad poole värvimisest (${euro(CLAIMS[1].claim / 2)}), tema loobub vaibast; kui oled akti näidanud — värvimine ${euro(CLAIMS[1].claim / 2)}, kui maksad ahju eest ${euro(OVEN_PAID)}.`,
  `Sinu fotod (uudis): ${HOLES.count} naelaauku, mõra külmkapi riiulil, ahi rasvane. Maalri hinnapakkumine: aukude täitmine ja kohtvärvimine ${euro(HOLES.fill)}.`,
  'Juhendi lõigud: 1 C · 2 D · 3 E · 4 F · 5 B · 6 C · 7 A · 8 D.',
  'Üürikomisjoni infotelefon: e-postiga või kohapeal, tööpäeviti 9–16; tasuta; lisa leping, akt ja tõendid; otsus tavaliselt kahe kuu jooksul; enne proovi omanikuga kirjalikult kokku leppida.',
]);
const tiinaMsg2 = purpose(B.writing('002_t_tiina', 'Sõnum Tiinale.',
  'Tiina saatis sulle maalri hinnapakkumise. Kirjuta talle 4–6 lauset: täna teda, ütle, mida sa fotodelt nägid ja mida kavatsed omanikule kirjutada.',
  [4, 6], ['aitäh', 'hinnapakkumine', 'kavatsen'], 2), 'Mitteametlik sõnum tuttavale: õpilane võtab oma plaani kokku enne ametlikku kirja.');
const voice2 = purpose({ ...B.speaking('002_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Noh, kuidas läks?” Salvesta 60–90-sekundiline vastus: mida ütles omanik, mida näitasid sinu fotod ja mida sa nüüd teed.',
  ['Mida ütles omanik?', 'Mida näitasid fotod?', 'Mida teen?'], [60, 90], 'Omanik ütles, et … · Fotodel on näha … · Ma kavatsen …') },
'Õpilane jutustab juhtumi suuliselt kokku — see on kirja kava.');
const vocab2 = vocab('002_t_vocab', 'juhend, lõik, kulumine, kahju, kahju tekitama, süüks panema, tõestama, kompromiss, loobuma (millest), naelaauk, hinnapakkumine, avaldus, üürikomisjon, tähtaeg, vaidlustamata osa', ['tagatisraha', 'nõue', 'kinni pidama']);
const TEACHER_PAGE_2 = {
  goal: 'Ученик сверяет свою позицию с правилами (R2a: утверждение ↔ абзац), слышит один раз инфотелефон комиссии (L1), звонит хозяину (закрытая карточка), получает свои фото и решает, что требовать в письме. Грамматика: дополнение в повелительном наклонении (nimetav), после числа и в отрицании.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → справочник + сопоставление (станция 2) → звонок хозяину → новость (фото) → «Mida nõuad kirjas?». Инфотелефон и Märka — дома по листу Vali (блоки 3–4).',
  hook: 'Без подсказки: «Mida sa eelmises tunnis otsustasid? Mis on sinu kõige tugevam tõend?»',
  plan: [
    '0–7: Meenuta — позиция из урока 1 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → справочник (6 абзацев) → сопоставление 8 ситуаций → инфотелефон комиссии (один раз) → заметки.',
    '22–30: Märka — Saatke hinnapakkumine! / saatsite hinnapakkumise / ei saatnud hinnapakkumist / nõuab 80 eurot; три своих просьбы.',
    '30–42: Harjuta — к каждому требованию: абзац и вопрос хозяину (подготовка звонка).',
    '42–72: Kasuta — звонок хозяину по карточке B → новость (свои фото) → «Mida nõuad kirjas?» → полоса.',
    '72–80: Analüüsi — какой пересказ правила точный.',
    '80–90: Kontrolli — Иван и велосипед, 2 минуты → самооценка. Дома: сообщение Тийне, голосовое Лийне.',
  ],
  sources: `Сопоставление: 1 C · 2 D · 3 E · 4 F · 5 B · 6 C · 7 A · 8 D. Инфотелефон: e-mail или на месте, будни 9–16; бесплатно; приложить договор, акт, доказательства; решение обычно за 2 месяца; сначала письменно договориться с хозяином. Карточка B: духовка 60 € без счёта; дыры от гвоздей; ковёр — откажется, если показать акт; полка 45 €; срок — после нового жильца, при ссылке на п. 7.3 — неоспариваемая часть до ${estDate(DEADLINE)}; компромисс: если акт не показан — половина покраски (${euro(CLAIMS[1].claim / 2)}) за отказ от ковра; если ковёр уже снят — покраска ${euro(CLAIMS[1].claim / 2)} при оплате духовки ${euro(OVEN_PAID)} (итог для хозяина тот же). Новость (фото): ${HOLES.count} дыр, трещина на полке холодильника, духовка грязная; смета маляра ${euro(HOLES.fill)}. Обоснованно теперь: духовка ${euro(CLAIMS[0].fair)} (смета «Läige»; 60 € без счёта — спорно), дыры ${euro(HOLES.fill)}, полка ${euro(CLAIMS[2].fair)}, полка холодильника ${euro(SHELF.fair)} = ${euro(sum(CLAIMS[0].fair, HOLES.fill, CLAIMS[2].fair, SHELF.fair))} хозяину, ${euro(back(sum(CLAIMS[0].fair, HOLES.fill, CLAIMS[2].fair, SHELF.fair)))} к возврату. Компромисс хозяина (половина покраски 140 € + 60 + 45 + 25, ковёр 0) = ${euro(sum(CLAIMS[1].claim / 2, OVEN_PAID, CLAIMS[2].claim, SHELF.claim))} хозяину → ${euro(back(sum(CLAIMS[1].claim / 2, OVEN_PAID, CLAIMS[2].claim, SHELF.claim)))} к возврату — хуже для ученика, чем по доказательствам. Все варианты A–D допустимы при обосновании; D — хороший ход (просит счета, п. 7.3). Иван: износ цепи и тормозов за 3 месяца ежедневной езды — обычный износ, если нет повреждения; засчитывайте вопрос «Kas teil on foto või arve?».`,
  groups: 'Пара: A — жилец, B — хозяин (карточка в ключе), затем смена ролей. Один на один: вы — хозяин. Пропустивший урок 1 в звонке играет хозяина (карточка B не требует знания урока 1). Лист «Kodus» раздавайте после урока: там ключ и карточка B. Группа 3–4: хозяин + жилец + наблюдатель отмечает, назвал ли жилец абзац или пункт договора.',
  errors: [
    '«Saatke arvet!» — Saatke arve! (повелительное → nimetav).',
    '«Ta nõuab 80 eurod» — nõuab 80 eurot.',
    '«Tagastage 560 eurod!» — Tagastage 560 eurot! (в 560 eurot форма eurot относится к существительному внутри числовой группы)',
    '«Te ei saatnud hinnapakkumise» — ei saatnud hinnapakkumist.',
    'Согласие на компромисс сразу — спросите «Kas see on tõendatud?»',
  ],
  notes: [
    'Инфотелефон (текст): «' + KOMISJON_2 + '»',
    'Карточка B (хозяин) — в ключе у «Helista omanikule». Новость — после звонка; на бумаге прочитайте её вслух.',
    'Люди, суммы и правила вымышлены или упрощены; это не юридическая консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Reegel · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 3 „Kiri üürileandjale” — a semi-formal letter (Harno W1); final: answer the landlord's offer =============
const L3 = 'b2v7-003';
const FAIR_2 = sum(CLAIMS[0].fair, HOLES.fill, CLAIMS[2].fair, SHELF.fair); // 140 after the photos of lesson 2
const OFFER_3 = 500; // Peeter's e-mail after the letter: 500 € back if signed by Friday
const recall3 = purpose(B.planning('003_d_recall', 'Mida sa kirjas nõuad?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 2 ribaga „Minu otsus”.', ['Millise summaga nõustun või millist tõendit veel ootan?', 'Mida palun omanikul saata?', 'Mis kuupäevaks?'], 1),
'Õpilane toob kirja punktid peast — täna kirjutab ta nendest kirja.');
const missed3 = missed('003', 2, `Tagatisraha oli ${euro(DEPOSIT)}. Lepingu punkti 7.3 järgi tuleb raha tagastada ${estDate(DEADLINE, { case: 'ks' })} ja iga nõude kohta esitada arve või hinnapakkumine. Kindlustus maksis omanikule veekahju eest ${euro(INSURANCE)}. Omaniku telefonikõne: ahju koristus ${euro(OVEN_PAID)} (arvet ei ole), seinas naelaaugud; omanik loobub vaiba eest raha nõudmast, kui näitad talle akti. Sinu fotod: ${HOLES.count} naelaauku, mõra külmkapi riiulil; maalri hinnapakkumine ${euro(HOLES.fill)}. Näide: „Nõustun ${euro(FAIR_2)} kinnipidamisega: ahi ${euro(CLAIMS[0].fair)} (hinnapakkumine tunnist 1), augud ${euro(HOLES.fill)}, raamaturiiul ${euro(CLAIMS[2].fair)}, külmkapi riiul ${euro(SHELF.fair)}. Palun tagastage ${euro(back(FAIR_2))} ${estDate(DEADLINE, { case: 'ks' })}.”`);
const goal3 = block('003_d_goal', 'text', 'white', '', {
  heading: 'Viisakas, aga kindel kiri',
  text: 'Täna kirjutad Peeter Saarele kirja, umbes 140 sõna. Kiri peab olema viisakas, aga kindel ning sisaldama tõendeid ja palvet. Vaata kõigepealt, kuidas Mari kirjutas jõusaalile kaks korda.',
});
const MARI_A = 'Tere! Kuulge, te võtsite mult jälle raha, kuigi ma ütlesin ju, et lõpetan. See on ikka täiesti jabur! Kandke mu raha kohe tagasi, muidu kirjutan teist internetis. Mari';
const MARI_B = [
  'Lugupeetud klienditeenindus!',
  'Pöördun Teie poole seoses lepingu nr 2214 lõpetamisega. Teatasin lepingu lõpetamisest e-kirjaga 10. oktoobril. Lepingu punkti 5 järgi on etteteatamise aeg üks kuu, seega lõppes leping 10. novembril.',
  'Sellest hoolimata võeti minu kontolt kuutasu ka 1. detsembril (39 €). Lisan e-kirja koopia.',
  'Palun tagastage 39 € hiljemalt 20. detsembriks. Kui olete teisel arvamusel, palun selgitage, millisele lepingu punktile toetute.',
  'Lugupidamisega',
  'Mari Kask',
];
const letters3 = block('003_d_letters', 'text', 'white', '', {
  heading: 'Mari kaks kirja jõusaalile',
  text: [`**Kiri 1**`, MARI_A, `**Kiri 2**`, ...MARI_B].join('\n\n'),
});
const parts3 = purpose(teach(B.planning('003_d_parts', 'Mis teeb kirja 2 tugevaks?',
  'Leia kirjast 2 viis osa. Arutage paaris või õpetajaga, siis kirjuta iga osa kohta üks näide kirjast.',
  ['Pöördumine ja põhjus', 'Faktid kuupäevadega', 'Tõend', 'Palve ja tähtaeg', 'Lõpetus'], 1),
'Один на один: обсудите, почему письмо 1 не сработает (тон, угроза, нет фактов), а письмо 2 — да. Не давайте шаблон для письма хозяину: ученик строит своё.'),
'Õpilane näeb poolametliku kirja ülesehitust teisel teemal ja kasutab seda oma kirjas.');
const help3 = help('003_d_help', ['Pöördumine: „Lugupeetud …!” · põhjus: „Pöördun Teie poole seoses …”.', 'Faktid: kuupäev, summa, lepingu punkt.', 'Palve: „Palun …” + tähtaeg „hiljemalt …”.']);
const notice3 = block('003_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **lisan** e-kirja **koopia**.',
    '2) Ma **ootan** Teie **vastust**.',
    '3) Ma **vajan** **arvet**.',
    '4) Te **saatsite** mulle **arve**.',
    'Lausetes 2 ja 3 ei ole eitust ega arvu. Miks on sihitis ikkagi osastavas? Võrdle lausetega 1 ja 4.',
  ].join('\n'),
}, 'half');
const rule3 = block('003_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Jäta meelde need ühendid: **ootan vastust, vajan arvet, toetan ettepanekut**. Kõigis kolmes näites on sihitis osastavas.',
    'Teised tegusõnad järgivad tavalist reeglit: **lisan koopia** (tulemus), aga eituses **ei lisanud koopiat**.',
    'Vene keeles: *жду ответа · нуждаюсь в счёте*',
  ],
}, 'half');
const mine3 = purpose(B.planning('003_d_mine', 'Minu kirja laused.', 'Kirjuta kolm lauset oma kirja jaoks. Kasuta tegusõnu ootama, vajama, lisama.', ['Lisan …', 'Vajan …', 'Ootan …'], 1),
'Õpilane valmistab ette kirja võtmelaused õige sihitisega.');
const cloze3 = purpose(block('003_p_cloze', 'cloze', 'cream', 'g_read', {
  title: 'Vali sobiv sõna või väljend.',
  instruction: 'Loe üürniku kirja omanikule. Vali iga lünga jaoks üks neljast variandist.',
  passageTitle: 'Kiri: tagatisraha tagastamine',
  passage: [
    'Lugupeetud härra Tamm!',
    'Pöördun Teie poole {*seoses|tänu|vaatamata|asemel} tagatisraha tagastamisega. Andsin korteri üle 31. oktoobril ja {*vastavalt|sõltuvalt|olenemata|võrreldes} lepingu punktile 6 pidite raha tagastama 30 päeva jooksul. Paraku ei ole ma raha seni {*kätte saanud|kätte saama|kätte saades|kättesaamine}.',
    'Saan aru, et köögikapi uks oli katki, ja olen valmis {*hüvitama|hüvitamise|hüvitanud|hüvitades} ukse remondikulu summas 35 eurot. Samas ei ole põhjust kinni pidada raha seinte eest, {*sest|kuigi|ehkki|olgugi} need värviti viis aastat tagasi ja tegemist on tavapärase kulumisega. Lisan sissekolimise akti {*koopia|koopiat|koopiaga|koopiast}, kus on seinte seisukord kirjas.',
    'Palun kandke ülejäänud summa, 415 eurot, minu kontole {*hiljemalt|vähemalt|enamasti|vahepeal} 15. detsembriks. Kui Te ei ole selle lahendusega {*nõus|vastu|valmis|kindel}, palun {*selgitage|selgitate|selgitama|selgitades}, millisele lepingu punktile Te toetute.',
    'Loodan, et {*leiame|leidma|leides|leidmine} asjale kiire lahenduse. {*Ootan|Ootama|Oodates|Ootamine} Teie {*vastust|vastuse|vastusele|vastuseks}.',
    'Lugupidamisega',
    'Olga Ivanova',
  ].join('\n\n'),
}), 'Lühendatud R3 enne kirja kirjutamist: 12 lünka, 4 varianti.');
const clozeHelp3 = help('003_p_clozehelp', ['„Pöördun Teie poole seoses millega?”', '„Palun …” järel on käskiv kõneviis: palun selgitage.', '„ootama” tahab osastavat: ootan vastust.']);
const letter3 = purpose(B.examWriting('003_p_letter', 'Kiri Peeter Saarele.', 'Kirjuta oma kiri iseseisvalt, umbes 140 sõna. Kasuta oma kirja punkte (riba tunnist 2); ära kopeeri näidiskirja lauseid.', 'poolametlik', {
  situation: 'Omanik on jätnud tagatisrahast kinni rohkem, kui tõendid lubavad. Kirjuta talle poolametlik kiri. Kui otsustasid tunnis 2 kõigega nõustuda, kinnita summa ja palu raha tähtajaks tagasi.',
  points: ['kirjuta, miks pöördud', 'selgita, kas nõustud kõigi nõuetega, mõnega neist või mitte ühegagi või vajad veel tõendeid', 'põhjenda oma vastust ja nimeta summa, kui saad selle juba välja arvutada', 'palu raha tagastada ja nimeta tähtaeg'],
  words: [120, 160], opening: 'Lugupeetud härra Saar!', closing: 'Lugupidamisega',
}), 'Harno W1: poolametlik kiri, neli sisupunkti, register — õpilase enda juhtum.');
const read3 = stage(purpose(teach(block('003_p_read', 'infogap', 'white', 'g_use', {
  title: 'Omanik loeb sinu kirja.',
  instruction: 'Vahetage kirjad. Õpetaja annab ühele teist omaniku kaardi B. Omanik loeb kirja ja vastab suuliselt. Individuaaltunnis on omanik õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled kirja kirjutaja. Kuula, mida omanik su kirjast arvab. **Sinu eesmärk:** saada teada, millised nõuded ta tühistab ja miks. Kui ta mõnega ei nõustu, küsi, mis tõend teda veenaks. Kirjuta tema vastused üles.\n\n**Rollivahetus:** nüüd loed sina paarilise kirja omanikuna. Ütle, mis on kirjas veenev ja mis mitte.',
  roleB: `Sa oled omanik Peeter Saar. Loe kirja ja vasta **selle järgi, mis kirjas on**.\n\n**Kaart B:** Kui kirjas on üleandmise akt → loobud vaibast. Kui kirjas on veeavarii ja kindlustus → loobud värvimisest, aga aukude ${euro(HOLES.fill)} jääb. Kui kirjas on tähtaeg ja lepingu punkt 7.3 → lubad raha selleks kuupäevaks. Kui tähtaega ei ole → ütled: „Maksan, kui jõuan.” Kui kirjas palutakse arveid → saadad ainult raamaturiiuli ja külmkapi riiuli tšeki, muu kohta ütled: „Arvet ei ole.” Kui kirjas on ahju puhastuse hinnapakkumine ${euro(CLAIMS[0].fair)} → nõustud ${euro(CLAIMS[0].fair)}-ga, muidu jääd ${euro(OVEN_PAID)} juurde. Kui kiri on ebaviisakas → ütled, et ei vasta enne, kui toon muutub. Lõpus ütle: „Ma mõtlen ja vastan kirjalikult.”\n\n**Rollivahetus:** nüüd oled sina kirja kirjutaja ja paariline loeb sinu kirja omanikuna.`,
  foundPrompt: 'Kirjutaja: mida omanik su kirjast arvas?',
  noteB: 'Kui sul on kaart B, vasta kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe omaniku reageeringuid töölehelt „Kodus” ja kontrolli oma kirja nende järgi.',
}), 'Один на один: вы — хозяин, читаете письмо вслух и реагируете строго по карточке B. Так ученик видит, какой пункт письма «сработал».'),
'Infolünk: kirja mõju selgub ainult siis, kui omanik seda loeb.'), 5, 30, 'Kasuta', 'decide');
const twist3 = block('003_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Omaniku vastus.',
  lockText: 'Ava alles pärast seda, kui omanik on su kirja lugenud.',
  from: 'Peeter Saar',
  text: `„Ma ei taha pikka vaidlust. Kannan teile üle **${euro(OFFER_3)}**, kui allkirjastate **reedeks** kinnituse, et teil ei ole minu vastu rohkem nõudeid.” Kas võtad pakkumise vastu?`,
});
const answer3 = purpose(block('003_p_answer', 'decision', 'blue', 'g_use', {
  title: 'Mida vastad omanikule?',
  instruction: 'Arvesta oma kirja, omaniku reageeringu ja uue pakkumisega (paberil kuuled seda õpetajalt).',
  options: [
    { id: 'A', label: 'A · Võtan pakkumise vastu ja allkirjastan' },
    { id: 'B', label: 'B · Teen vastupakkumise tõendite põhjal' },
    { id: 'C', label: 'C · Keeldun ja jään oma kirjas esitatud nõude juurde' },
    { id: 'D', label: 'D · Ei allkirjasta veel, küsin üürikomisjonist nõu' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mis summa on sinu arvates õiglane ja miks või miks sa ei saa veel summat nimetada, mida tähendab allkiri „rohkem nõudeid ei ole”, mida vastad ja mis on sinu piir või millise tõendita sa veel ei otsusta.',
  minWords: 50, carry: 'vastus omanikule', carryLabel: 'Minu vastus omanikule → tund 4',
}), 'Õpilane kaalub kiiret raha ja õiglast summat; iga põhjendatud otsus on lubatud.');
const analyse3 = stage(purpose(block('003_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb lõpp sobib poolametlikku kirja?',
  instruction: 'Kaks kirja lõppu ühele ja samale juhile. Kumb sobib paremini ja miks?',
  options: [
    { id: '1', label: '„Loodan väga, et Te seekord ikka vastate. Ootan. Parimate soovidega, Anna”' },
    { id: '2', label: '„Ootan Teie vastust hiljemalt reedeks. Lugupidamisega\nAnna Kuusk”' },
  ],
  askBackup: false, reasonPrompt: 'Mõlemad on viisakad — kumb on poolametlik ja miks? Kirjuta ümber oma kirja kõige nõrgem lause.', minWords: 20, carry: '',
}), 'Õpilane võrdleb registrit ja parandab oma kirja ühe lause.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase3 = block('003_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Olegi internet', text: 'Su naaber Oleg lõpetas internetilepingu **1. septembril**. Firma saatis talle ikkagi arve **oktoobri ja novembri** eest, kokku **52 €**. Olegil on alles firma e-kiri: „Teie leping lõpeb 1. septembril.” Ta ei tea, kuidas kirjutada.' }, 'half');
const newCaseTalk3 = purpose({ ...B.speaking('003_p_newcase_talk', 'Selgita Olegile, kuidas kirjutada.',
  'Räägi 2 minutit, ilma paberita: mis on kirja osad, mida Oleg kirja lisab ja mida ta palub. Ütle ka, mida kirja kindlasti ei kirjuta.',
  ['Kirja osad', 'Tõend', 'Palve ja tähtaeg'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene ja teine firma, sama oskus — kirja ülesehitus suuliselt.');
const crit3 = criteria('003_p_criteria', [
  { name: 'Sisu', d0: 'Kirjas on kaks sisupunkti või vähem.', d1: 'Kirjas on kolm sisupunkti.', d2: 'Kõik neli sisupunkti on kirjas ja põhjendatud.' },
  { name: 'Register', d0: 'Kiri on liiga isiklik või ebaviisakas.', d1: 'Toon on viisakas, aga pöördumine või lõpp puudub.', d2: 'Pöördumine, Teie-vorm ja lõpp sobivad poolametlikku kirja.' },
  { name: 'Uus info', d0: 'Ma ei mõelnud allkirja tähendusele.', d1: 'Vastasin pakkumisele, aga põhjenduseta.', d2: 'Vastasin pakkumisele ja põhjendasin oma piiri.' },
  { name: 'Keel', d0: 'Sihitise vormid on valed.', d1: 'Osa vorme on õiged.', d2: 'Sihitis on õige, ka „ootan vastust”, „vajan arvet”.' },
]);
const desk3 = answersAtHome('003_t_desk', 'Omaniku reageeringud ja pakkumine', [
  `Omanik loeb kirja: akt → loobub vaibast; veeavarii ja kindlustus → loobub värvimisest, aukude ${euro(HOLES.fill)} jääb; tähtaeg + punkt 7.3 → lubab maksta selleks kuupäevaks; tähtaega ei ole → „Maksan, kui jõuan”; arveid palutakse → saadab ainult raamaturiiuli ja külmkapi riiuli tšeki, muu kohta „Arvet ei ole”; ahju hinnapakkumine ${euro(CLAIMS[0].fair)} → nõustub ${euro(CLAIMS[0].fair)}-ga, muidu ${euro(OVEN_PAID)}; ebaviisakas toon → ei vasta.`,
  `Pakkumine (uudis): ${euro(OFFER_3)}, kui allkirjastad reedeks, et rohkem nõudeid ei ole. Tõendite järgi oleks õiglane ${euro(back(FAIR_2))}.`,
  'Lünkade õiged vastused: seoses, vastavalt, kätte saanud, hüvitama, sest, koopia, hiljemalt, nõus, selgitage, leiame, Ootan, vastust.',
]);
const rasmus3 = purpose(B.examWriting('003_t_rasmus', 'Kiri töökaaslasele.', 'Kirjuta ilma näidiseta, umbes 120–140 sõna.', 'kiri', {
  situation: 'Töökaaslane Rasmus kolib esimest korda üürikorterisse ja küsib sinult nõu.',
  points: ['kirjuta, mida teha sissekolimise päeval', 'selgita, miks on üleandmise akt tähtis', 'anna üks nõuanne lepingu kohta', 'paku, kuidas saad veel aidata'],
  words: [120, 140], opening: 'Tere, Rasmus!', closing: 'Edu!',
}), 'Harno W1 (mitteametlik): uus adressaat ja register — sama teema teise nurga alt.');
const voice3 = purpose({ ...B.speaking('003_t_voice', 'Häälsõnum Tiinale.',
  'Tiina küsib, kas omanik vastas. Salvesta 60–90-sekundiline vastus: mida sa kirjutasid, mida omanik pakkus ja mida sa vastad.',
  ['Mida kirjutasin?', 'Mida omanik pakkus?', 'Mida vastan?'], [60, 90], 'Ma kirjutasin, et … · Omanik pakkus … · Ma kavatsen …') },
'Õpilane räägib juhtumi kokku ja põhjendab otsust — tunni 4 ettevalmistus.');
const vocab3 = vocab('003_t_vocab', 'Lugupeetud, pöörduma (kelle poole), seoses (millega), vastavalt (millele), hiljemalt, lisama, koopia, ootama (mida), vajama (mida), vastupakkumine, allkirjastama, kinnitus, Lugupidamisega', ['tõend', 'kompromiss', 'tähtaeg']);
const TEACHER_PAGE_3 = {
  goal: 'Полуофициальное письмо хозяину (Harno W1, ~140 слов): структура на чужом примере (письма Мари), R3-клоуз, письмо, хозяин читает его по карточке реакций, новость — предложение 500 € под подпись; ответ. Грамматика: глаголы с постоянным osasihitis (ootama, vajama).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → письма Мари и части (станция 2) → письмо хозяину (18 мин) → хозяин читает → новость → ответ. Клоуз, Märka и «Kumb lõpp» — дома по листам Vali/Otsusta.',
  hook: 'Без подсказки: «Mida sa eelmises tunnis otsustasid kirja panna?»',
  plan: [
    '0–7: Meenuta — пункты письма из урока 2 по памяти.',
    '7–22: Avasta — цель → два письма Мари → пять частей письма 2 (обсуждение) → подсказка.',
    '22–30: Märka — ootan vastust / vajan arvet vs lisan koopia / saatsite arve.',
    '30–42: Harjuta — R3: 12 пропусков, 4 варианта (ключ ниже).',
    '42–78: Kasuta — письмо (18 мин) → обмен, «хозяин» читает по карточке B (6 мин + смена) → новость → ответ хозяину → полоса.',
    '78–80: Analüüsi «Kumb lõpp» — если не успели, домой.',
    '80–90: Kontrolli — Олег и интернет, 2 минуты → самооценка. Дома: письмо Расмусу (W1 неформальное), голосовое Тийне.',
  ],
  sources: `Клоуз: seoses, vastavalt, kätte saanud, hüvitama, sest, koopia, hiljemalt, nõus, selgitage, leiame, Ootan, vastust (12 пропусков). Карточка B — реакции на письмо (в ключе). Справедливо по доказательствам после урока 2: хозяину ${euro(FAIR_2)}, вернуть ${euro(back(FAIR_2))}. Новость: ${euro(OFFER_3)} под подпись «претензий нет» до пятницы — на ${euro(sum(back(FAIR_2), -OFFER_3))} меньше справедливого. Варианты: A — быстро, но ученик теряет ${euro(sum(back(FAIR_2), -OFFER_3))} и право спорить; B — встречное ${euro(back(FAIR_2))} с доказательствами (сильный ответ); C — требовать сумму своего письма (если она выше ${euro(back(FAIR_2))} — проверить обоснование); D — не подписывать, спросить комиссию (инфотелефон из урока 2). Все допустимы при обосновании; ключевое — понимать, что значит подпись.`,
  groups: 'Пара: обмен письмами, B — хозяин по карточке реакций, затем смена. Один на один: вы читаете письмо как хозяин. Группа 3–4: два автора + хозяин + наблюдатель отмечает четыре пункта содержания. Лист «Kodus» — после урока: там ключ, карточка B и предложение.',
  errors: [
    '«Ootan Teie vastuse» — ootan Teie vastust (ootama → всегда osastav).',
    '«Lisan akti koopiat» — lisan akti koopia (результат).',
    '«Tere Peeter!» в полуофициальном письме — Lugupeetud härra Saar!',
    'Письмо без срока — спросите «Mis kuupäevaks?»',
  ],
  notes: [
    'Письма Мари — образец структуры на ДРУГОЙ теме; не давайте шаблон письма хозяину.',
    'Предложение 500 € — тактика хозяина: он хочет подпись до нового жильца.',
    'Карточка B (реакции хозяина) — в ключе у «Omanik loeb sinu kirja». Новость — после чтения письма; на бумаге прочитайте её вслух.',
    'Люди, суммы и правила вымышлены или упрощены; это не юридическая консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Sisu · Register · Uus info · Keel. Письмо можно оценить и по Harno W1 (из 25).',
  ],
};

// ==== LESSON 4 „Kompromiss või üürikomisjon?” — compare three ways, negotiate; final: an agreement ===================
const L4 = 'b2v7-004';
const TODAY_4 = '2026-12-17';
const PAY_OFFER = '2026-12-19'; // Peeter pays the 500 € offer two days after the signature
const NEW_TENANT = '2026-12-20'; // card B: the new tenant moves in
const PAY_MORE = '2026-12-23'; // card B: a larger agreed sum comes later
const WAYS_4 = [
  { id: 'A', label: `Võtan ${euro(OFFER_3)} vastu`, money: OFFER_3, until: PAY_OFFER, when: 'kaks päeva pärast allkirja' },
  { id: 'B', label: 'Läbirääkimine', money: back(FAIR_2), until: DEADLINE, when: 'hiljemalt minu kirja tähtajaks' },
  { id: 'C', label: 'Üürikomisjon', money: back(FAIR_2), until: '2027-02-17', when: 'artikli järgi umbes kahe kuu pärast' },
];
const wait4 = WAYS_4.map((w) => days(TODAY_4, w.until));
const extra4 = WAYS_4.map((w) => sum(w.money, -OFFER_3));
const LIINA_4 = 'Tere! Ma käisin eelmisel aastal üürikomisjonis. Avaldus oli lihtne, aga ootasin otsust peaaegu kaks kuud. Omanik pidi lõpuks tagastama kogu summa, sest mul olid fotod ja akt alles. Aga ausalt: need kaks kuud olid närvesöövad. Kui omanik oleks pakkunud midagi mõistlikku, oleksin ilmselt kokku leppinud.';
const recall4 = purpose(B.planning('004_d_recall', 'Mida sa omanikule vastasid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 3 ribaga. Kui valisid tunnis 3 A: kinnitus ei ole veel allkirjastatud (reede on homme). Täna kontrollid, kas see oli parim tee.', ['Mida omanik pakkus ja mis tingimusel?', 'Minu vastus (A, B, C või D)', 'Mis on minu piir või millise tõendita ma veel ei otsusta?'], 1),
'Õpilane toob oma vastuse ja piiri peast — täna peab ta läbirääkimisi.');
const missed4 = missed('004', 3, [
  `Pakkumine: omanik maksab ${euro(OFFER_3)}, kui allkirjastad reedeks kinnituse „mul ei ole rohkem nõudeid”.`,
  `Tõendid: aktis on plekk vaibal juba kirjas; juulis veeavarii, kindlustus maksis omanikule ${euro(INSURANCE)}; maalri hinnapakkumine naelaaukudele ${euro(HOLES.fill)}. Põhjendatud kulud ${euro(FAIR_2)} (ahi ${CLAIMS[0].fair} + augud ${HOLES.fill} + raamaturiiul ${CLAIMS[2].fair} + külmkapi riiul ${SHELF.fair}), seega õiglane summa ${euro(back(FAIR_2))}.`,
  `Näide: „Ma ei allkirjasta veel. Üleandmise aktis on plekk juba kirjas ja seina kahju eest maksis kindlustus teile ${euro(INSURANCE)}. Teen vastupakkumise: ${euro(back(FAIR_2))} ja palun kindlat maksekuupäeva.”`,
]);
const goal4 = block('004_d_goal', 'text', 'white', '', {
  heading: 'Kolm teed',
  text: `Omanik pakub **${euro(OFFER_3)}**. Kas võtta pakkumine vastu, pidada läbirääkimisi või minna üürikomisjoni? Loe artiklit ja kuula Liina kogemust. Siis otsusta, milline tee sulle sobib.`,
});
const ARTICLE_4 = [
  'Üürikomisjonid lahendavad igal aastal sadu vaidlusi. Kõige sagedamini tülitsevad üürnik ja omanik tagatisraha pärast. Komisjoni juhi sõnul jõuab umbes pool vaidlustest kokkuleppeni juba enne istungit, sest pooled saavad aru, et tõendid räägivad enda eest.',
  'Komisjonis on menetlus tasuta ja ka advokaati ei ole vaja. Siiski tasub arvestada ajaga: otsus tuleb tavaliselt kahe kuu jooksul, keerulisemates asjades kauem. Kui pool otsusega ei nõustu, võib ta pöörduda kohtusse.',
  'Juhi sõnul kaotavad üürnikud vaidlusi peamiselt siis, kui neil ei ole midagi tõendada. „Kui akti ei ole ja fotod on kustutatud, on sõna sõna vastu,” ütleb ta. Omanikud kaotavad sageli siis, kui nad nõuavad ümmarguseid summasid ilma arveteta.',
  'Mõnikord tasub siiski kokku leppida ka siis, kui õigus on sinu poolel. Kokkulepe säästab aega ja närve. Oluline on teada oma piiri: millisest summast vähem ei ole sa nõus võtma.',
];
const article4 = block('004_d_article', 'text', 'white', '', { heading: 'Artikkel: Kas minna üürikomisjoni?', text: [...ARTICLE_4, `*${NOTE}*`].join('\n\n') });
const tf4 = purpose(teach(B.truefalse('004_d_tf', 'Õige või vale?', 'Loe artiklit. Arutage paaris või õpetajaga, siis märgi.', [
  ['Umbes pooled vaidlused lõpevad kokkuleppega enne istungit.', true],
  ['Komisjonis peab olema advokaat.', false],
  ['Otsus tuleb alati kahe nädala jooksul.', false],
  ['Üürnik kaotab sageli siis, kui tal ei ole tõendeid.', true],
  ['Omanik kaotab vaidluse sageli siis, kui ta nõuab raha ilma arveteta.', true],
  ['Artikli järgi ei tasu kunagi kokku leppida, kui õigus on sinu poolel.', false],
], 'full'), 'Один на один: после отметок спросите «Mis on artikli järgi sinu suurim risk?»'),
'Õpilane hindab üürikomisjoni teed artikli faktide järgi.');
const liina4 = block('004_d_liina', 'chat', 'white', 'g_read', {
  title: 'Liina häälsõnum.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kuulad üks kord. Kui kaua Liina ootas? Mis teda aitas? Mida ta teeks nüüd teisiti?',
  people: [{ id: 'l', name: 'Liina', initials: 'L' }],
  messages: [{ from: 'l', text: '', time: '18:42', audio: voice(L4, 'liina-4.mp3', 24), transcript: LIINA_4 }],
}, 'half');
const liinaNote4 = purpose({ ...B.planning('004_d_liinanote', 'Liina kogemus.', 'Kirjuta pärast kuulamist.', ['Kui kaua ootas?', 'Mis aitas?', 'Mida teeks teisiti?'], 1), width: 'half', span: 6 },
'Üks kuulamine: õpilane eristab fakti (kaks kuud) ja hinnangut (närvesööv).');
const notice4 = block('004_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma tahan **kinnituse** allkirjastada.',
    '2) Ma ei taha **kinnitust** allkirjastada.',
    '3) Omanik peab **kogu summa** tagastama.',
    '4) Ma pean **komisjoni otsust** ootama.',
    'Lause 1: kes otsustab sihitise vormi — tahan või allkirjastada? Mis muutub lauses 2? Miks on lauses 4 osastav?',
  ].join('\n'),
}, 'half');
const rule4 = block('004_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Vaata kogu lauset. „Tahan **kinnituse** allkirjastada” väljendab soovitud tulemust.',
    '„Ma **ei** taha **kinnitust** allkirjastada” on eitav.',
    '„Pean **otsust** ootama” sisaldab ühendit „otsust ootama”.',
  ],
}, 'half');
const mine4 = purpose(B.planning('004_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma valiku kohta.', ['Ma tahan …', 'Ma ei taha …', 'Omanik peab …'], 1),
'Õpilane sõnastab oma tingimused läbirääkimiseks õige sihitisega.');
const calc4 = purpose(block('004_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mida iga tee annab?',
  instruction: `Täna on ${estDate(TODAY_4)} 2026. Võrdle kolme oletust. A. Kirjutad täna alla ja saad ${euro(OFFER_3)} ${estDate(PAY_OFFER, { case: 'l' })}. B. Oletame, et saad ${euro(back(FAIR_2))} lepingu tähtpäeval, ${estDate(DEADLINE, { case: 'l' })}. C. Oletame, et komisjon otsustab sinu kasuks ja saad ${euro(back(FAIR_2))} ${estDate(WAYS_4[2].until, { case: 'l' })} 2027. Tegelik summa ja maksepäev võivad muutuda. Arvuta, kui palju rohkem raha iga tee annab võrreldes pakkumisega ja mitu päeva pead ootama.`,
  columns: WAYS_4.map((w) => `${w.id} · ${w.label} (${w.until.slice(8, 10)}.${w.until.slice(5, 7)}.${w.until.startsWith('2027') ? '2027' : ''})`),
  rows: [
    { label: 'Raha tagasi', values: WAYS_4.map((w) => w.money), unit: '€' },
  ],
  ask: [
    { key: 'extra', label: `Rohkem kui ${OFFER_3} €`, answers: extra4, unit: '€' },
    { key: 'wait', label: 'Päevi ootamist', answers: wait4, unit: '' },
  ],
  unit: '',
}), 'Õpilane näeb raha ja aja hinda — see on tema läbirääkimise piir.');
const calcHelp4 = help('004_p_calchelp', [`Rohkem = raha tagasi − ${OFFER_3}.`, `A: ${estDate(WAYS_4[0].until)}, B: ${estDate(WAYS_4[1].until)}, C: ${estDate(WAYS_4[2].until)} (2027).`, 'Detsembris on 31 päeva, jaanuaris 31.']);
const deal4 = stage(purpose(teach(block('004_p_deal', 'infogap', 'white', 'g_use', {
  title: 'Läbirääkimine omanikuga.',
  instruction: 'Õpetaja annab ühele teist omaniku kaardi B. Ära näita oma kaarti. Individuaaltunnis on omanik õpetaja. Seejärel vahetage rollid.',
  roleA: `Sa oled üürnik. Omanik pakub ${euro(OFFER_3)}. **Sinu eesmärk:** saada õiglane summa ja kindel kuupäev. Otsusta enne, mis on sinu piir. Põhjenda tõenditega ja küsi, mis on omanikule tähtis. Kirjuta kokkulepe üles.\n\n**Rollivahetus:** teine korter, tagatisraha 800 €. Nüüd oled sina omanik. Sinu piir: tagastad kõige rohkem 650 € ja tahad maksta kahes osas. Vasta ainult sellele, mida küsitakse.`,
  roleB: `Sa oled omanik Peeter Saar. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Uus üürnik kolib sisse ${estDate(NEW_TENANT, { case: 'l' })} ja sa tahad asja enne seda lõpetada. Kõige rohkem tagastad **${euro(back(FAIR_2))}**, kui üürnik nimetab veeavarii ja akti. Kui ta seda ei tee, jääd ${euro(OFFER_3)} juurde. Algse ${euro(OFFER_3)} pakkumise korral maksad ${estDate(PAY_OFFER, { case: 'l' })}, suurema summa saad üle kanda ${estDate(PAY_MORE, { case: 'l' })}. Allkirja „rohkem nõudeid ei ole” tahad igal juhul.\n\n**Rollivahetus:** teine korter, tagatisraha 800 €. Nüüd oled sina üürnik. Omanik pakub 600 €, sest korter oli tolmune, aga arvet tal ei ole. Sina tahad 750 € ja kindlat kuupäeva.`,
  foundPrompt: 'Üürnik: milleni jõudsite?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe omaniku piiri töölehelt „Kodus”.',
}), `Один на один: вы — хозяин. Уступайте до суммы карточки только если ученик называет протечку и акт; дату ${estDate(PAY_MORE)} — только на вопрос.`),
'Infolünk: omaniku piir ja kuupäev selguvad ainult läbirääkides.'), 5, 30, 'Kasuta', 'decide');
const twist4 = block('004_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Tiina kirjutas.',
  lockText: 'Ava alles pärast läbirääkimist.',
  from: 'Tiina',
  text: '„Uus üürnik käis täna korterit vaatamas. Omanik ütles talle, et seinad on **värskelt värvitud**. Aga keegi ei ole seal värvinud — ainult naelaaugud on täidetud.” Mida see ütleb omaniku kohta? Kas usaldad tema suulist lubadust või nõuad kokkulepet kirjalikult enne allkirja?',
});
const final4 = purpose(block('004_p_final', 'decision', 'blue', 'g_use', {
  title: 'Minu lõplik otsus.',
  instruction: 'Arvesta läbirääkimise ja Tiina sõnumiga (paberil kuuled seda õpetajalt).',
  options: [
    { id: 'A', label: `A · Võtan ${euro(OFFER_3)} ja allkirjastan` },
    { id: 'B', label: 'B · Kokkulepe läbirääkimise summaga ja kuupäevaga' },
    { id: 'C', label: 'C · Esitan avalduse üürikomisjonile' },
    { id: 'D', label: 'D · Annan omanikule veel ühe kirjaliku tähtaja, siis komisjon' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: millise summa ja kuupäevaga oled nõus, mida allkirjastad või ei allkirjasta, miks see tee sulle sobib ja mis on sinu varuplaan.',
  minWords: 50, carry: 'kokkulepe', carryLabel: 'Minu otsus → tund 5',
}), 'Õpilane lõpetab vaidluse oma otsusega; iga põhjendatud tee on lubatud.');
const analyse4 = stage(purpose(block('004_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb pakkumine aitab kokku leppida?',
  instruction: 'Kaks töötajat räägivad juhiga puhkusest. Kumb pakkumine viib tõenäolisemalt kokkuleppeni?',
  options: [
    { id: '1', label: '„Ma tahan juulis kolm nädalat puhkust. Muidu ma lahkun töölt.”' },
    { id: '2', label: '„Mul oleks vaja juulis kolm nädalat. Kui see on raske, võin võtta kaks nädalat juulis ja ühe augustis ning teen enne puhkust aruanded valmis.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb pakkumise paindlikuks? Kirjuta oma läbirääkimisest üks lause, kus pakud midagi vastu.', minWords: 20, carry: '',
}), 'Õpilane näeb läbirääkimise osi (huvi, alternatiiv, vastutasu) teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase4 = block('004_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Kristi auto', text: 'Su tiimijuht Kristi müüs oma auto. Ostja helistas nädal hiljem: konditsioneer ei tööta, ta tahab **300 €** tagasi. Kristi ütleb, et konditsioneer töötas müügi päeval. Lepingus on kirjas „auto müüakse sellisena, nagu see on”. Remont maksab **180 €**.' }, 'half');
const newCaseTalk4 = purpose({ ...B.speaking('004_p_newcase_talk', 'Anna Kristile nõu.',
  'Räägi 2 minutit, ilma paberita: kas Kristi peaks maksma, kas ta peaks kokku leppima ja mis võiks olla mõistlik kompromiss.',
  ['Mida ütleb leping?', 'Kas kokku leppida?', 'Mis on kompromiss?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine vaidlus, sama oskus — tõendid, piir, kompromiss.');
const crit4 = criteria('004_p_criteria', [
  { name: 'Võrdlus', d0: 'Ma ei võrrelnud teid.', d1: 'Võrdlesin raha, aga mitte aega.', d2: 'Võrdlesin raha, aega ja riski ning valisin põhjendatult.' },
  { name: 'Läbirääkimine', d0: 'Ma ei pakkunud midagi ega küsinud.', d1: 'Pakkusin, aga ei põhjendanud tõenditega.', d2: 'Nimetasin tõendid, küsisin kuupäeva ja hoidsin oma piiri.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud Tiina sõnumiga.', d1: 'Märkasin, aga otsus jäi põhjenduseta.', d2: 'Arvestasin Tiina sõnumiga ja põhjendasin, kas see muudab kokkulepet.' },
  { name: 'Keel', d0: 'Sihitise vormid on valed.', d1: 'Osa vorme on õiged.', d2: 'Sihitis on õige ka eituses ja tegevusnimega (ei taha kinnitust allkirjastada).' },
]);
const desk4 = answersAtHome('004_t_desk', 'Omaniku piir ja Tiina sõnum', [
  `Omanik: uus üürnik kolib ${estDate(NEW_TENANT, { case: 'l' })}; tagastab kõige rohkem ${euro(back(FAIR_2))}, kui nimetad veeavarii ja akti, muidu ${euro(OFFER_3)} (maksab ${estDate(PAY_OFFER, { case: 'l' })}); suurema summa maksab ${estDate(PAY_MORE, { case: 'l' })}; tahab allkirja „rohkem nõudeid ei ole”.`,
  'Tiina (uudis): omanik ütles uuele üürnikule, et seinad on värskelt värvitud, aga keegi ei värvinud — ainult augud on täidetud.',
  `Arvutus: rohkem kui ${OFFER_3} € — ${WAYS_4.map((w, i) => `${w.label} ${euro(extra4[i])}`).join(', ')}; päevi ootamist — ${WAYS_4.map((w, i) => `${w.label} ${wait4[i]}`).join(', ')}.`,
  'Artikkel: õige 1, 4, 5; vale 2, 3, 6.',
]);
const confirm4 = purpose(B.examWriting('004_t_confirm', 'Kokkuleppe kinnitus.', 'Kirjuta ilma näidiseta, umbes 100–140 sõna. Kui valisid C, teata, et pöördud üürikomisjoni. Kui valisid D, anna omanikule veel üks tähtaeg.', 'poolametlik', {
  situation: 'Kirjuta omanikule e-kiri, mis kinnitab teie kokkulepet (või annab viimase tähtaja või teatab, et pöördud üürikomisjoni).',
  points: ['viita tänasele läbirääkimisele', 'A või B korral kinnita summa ja maksepäev, C korral põhjenda oma nõuet, D korral nimeta summa ja uus tähtaeg', 'ütle, mida sina allkirjastad või miks ei allkirjasta', 'täna ja lõpeta viisakalt'],
  words: [100, 140], opening: 'Lugupeetud härra Saar!', closing: 'Lugupidamisega',
}), 'Harno W1: kokkuleppe kinnitamine kirjalikult — iga haru (kokkulepe või tähtaeg) saab kirjutada.');
const voice4 = purpose({ ...B.speaking('004_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Kas läksid komisjoni või leppisite kokku?” Salvesta 60–90-sekundiline vastus: mida valisid ja miks, mis oleks juhtunud teisel teel.',
  ['Mida valisin?', 'Miks?', 'Mis oleks olnud teisiti?'], [60, 90], 'Ma otsustasin … · Kui oleksin …, siis …') },
'Õpilane põhjendab otsust ja võrdleb teise teega.');
const vocab4 = vocab('004_t_vocab', 'pakkumine, vastupakkumine, kokkulepe, piir, läbirääkimine, istung, menetlus, otsus, risk, närvesööv, säästma, allkiri, nõudest loobuma', ['kinnitus', 'allkirjastama', 'ootama (mida)']);
const TEACHER_PAGE_4 = {
  goal: 'Сравнение трёх путей (принять 500 €, переговоры, üürikomisjon) по статье и голосовому, расчёт денег и ожидания, переговоры с хозяином (закрытый предел), новость от Тийны, итоговое решение. Грамматика: дополнение при da-/ma-инфинитиве и отрицании в главном предложении.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → статья + верно/неверно → расчёт → переговоры → новость → итог. Голосовое Лийны и Märka — дома по листу Vali.',
  hook: 'Без подсказки: «Mis on sinu piir — millisest summast vähem sa ei võta?»',
  plan: [
    '0–7: Meenuta — ответ хозяину и свой предел.',
    '7–22: Avasta — цель → статья (≈ 150 слов) → верно/неверно → голосовое Лийны (один раз) → заметки.',
    '22–30: Märka — tahan kinnituse allkirjastada / ei taha kinnitust allkirjastada / pean otsust ootama.',
    '30–42: Harjuta — расчёт трёх путей (ключ ниже).',
    '42–72: Kasuta — переговоры по карточке B → новость Тийны → итоговое решение → полоса.',
    '72–80: Analüüsi — какое предложение об отпуске гибкое.',
    '80–90: Kontrolli — Кристи и машина, 2 минуты → самооценка. Дома: письмо-подтверждение (W1), голосовое Лийне.',
  ],
  sources: `Расчёт (сегодня ${estDate(TODAY_4)}): ${WAYS_4.map((w, i) => `${w.label}: ${euro(w.money)}, +${euro(extra4[i])} к предложению, ${wait4[i]} дн.`).join('; ')}. Карточка B: новый жилец ${estDate(NEW_TENANT)}; максимум ${euro(back(FAIR_2))} только при упоминании протечки и акта, иначе ${euro(OFFER_3)}; оплата ${estDate(PAY_MORE)} (${days(TODAY_4, '2026-12-23')} дн.); подпись «претензий нет» обязательна. Новость: хозяин не красил, только заделал дыры — требование 280 € за покраску необоснованно (подтверждает ${euro(HOLES.fill)} за дыры); вывод — не верить на слово: сумма и дата письменно до подписи. Отсюда домашнее письмо-подтверждение. Смена ролей: другая квартира, залог 800 €, предел хозяина 650 € в две части, жилец хочет 750 €. Статья: верно 1, 4, 5; неверно 2, 3, 6. Варианты: A — допустимо, если ученик ценит время (теряет ${euro(sum(back(FAIR_2), -OFFER_3))}); B — сильный ответ (${euro(back(FAIR_2))}, ${estDate(PAY_MORE)}); C — ${wait4[2]} дн., тот же результат по доказательствам; D — письменный срок, потом комиссия. Кристи: «как есть» + кондиционер работал в день продажи → платить не обязана; разумный компромисс — часть ремонта (например, половина 180 € = 90 €) ради мира; засчитывайте и «не платить, но предложить проверку в сервисе».`,
  groups: 'Пара: A — жилец, B — хозяин (карточка в ключе), затем смена (другая квартира: залог 800 €, предел хозяина 650 € в две части). Один на один: вы — хозяин. Группа 3–4: хозяин + жилец + наблюдатель записывает, кто первым назвал сумму и были ли доказательства.',
  errors: [
    '«Ma ei taha kinnituse allkirjastada» — ei taha kinnitust allkirjastada (отрицание).',
    '«Pean otsuse ootama» — pean otsust ootama (ootama → osastav).',
    '«Kui oleksin teadsin» — kui oleksin teadnud.',
    'Сразу называет свой минимум — спросите «Mis on omanikule tähtis?»',
  ],
  notes: [
    'Голосовое Лийны (текст): «' + LIINA_4 + '»',
    'Карточка B (хозяин) — в ключе у «Läbirääkimine omanikuga». Новость — после переговоров; на бумаге прочитайте её вслух.',
    'Люди, суммы и правила вымышлены или упрощены; это не юридическая консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Võrdlus · Läbirääkimine · Uus info · Keel.',
  ],
};

// ==== LESSON 5 „Kaitse: sõnavõtt töökoosolekul” — Harno S1 (1-minute talk) + W1 ======================================
const L5 = 'b2v7-005';
const KRISTI_5 = 'Tere! Meie haldusfirma saab üha rohkem kaebusi tagatisraha pärast. Reedesel töökoosolekul tahaksin kuulda kolleegide kogemusi. Kas sa saaksid rääkida umbes ühe minuti: mis on vaidluste põhjus ja mida võiksime teisiti teha? Sa tead seda teemat ju omast käest.';
const STATS_5 = [
  { label: 'Tagatisraha', value: 46 },
  { label: 'Müra', value: 28 },
  { label: 'Rikked', value: 19 },
  { label: 'Arved', value: 7 },
];
const recall5 = purpose(B.planning('005_d_recall', 'Kuhu sa vaidlusega jõudsid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 4 ribaga.', ['Kas nõustusid pakkumisega, leppisid kokku uutes tingimustes, pöördusid komisjoni või ootad veel vastust?', 'Summa (ja kuupäev, kui on)', 'Mida õppisin?'], 1),
'Õpilane võtab oma vaidluse kokku — täna räägib ta sellest töökoosolekul.');
const missed5 = missed('005', 4, `Näide: „Leppisime omanikuga kokku ${euro(back(FAIR_2))}, raha tuli ${estDate(PAY_MORE, { case: 'l' })}. Õppisin, et akt ja fotod on kõige tähtsamad.”`);
const goal5 = block('005_d_goal', 'text', 'white', '', {
  heading: 'Sinu sõnavõtt töökoosolekul',
  text: 'Sa töötad haldusfirmas, mis haldab üürikortereid. Tiimijuht Kristi palub sul reedesel töökoosolekul rääkida **üks minut**: miks tekivad tagatisraha vaidlused ja mida firma võiks teisiti teha. Kuula Kristi sõnumit ja vaata firma andmeid.',
});
const kristi5 = block('005_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Millal on koosolek? Mida Kristi täpselt palub? Kui pikk peab sõnavõtt olema?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '09:12', audio: voice(L5, 'kristi-5.mp3', 19), transcript: KRISTI_5 }],
}, 'half');
const stats5 = B.chart('005_d_stats', 'Kaebused haldusfirmale 2026 (%, kokku 120 kaebust)', { kind: 'bar', unit: '%', rows: STATS_5.map((r) => `${r.label} | ${r.value}`), source: 'Firma andmed (õppenäide). Tagatisraha 46 %, müra 28 %, rikked 19 %, arved 7 %.' });
const card5 = block('005_d_card', 'text', 'white', '', {
  heading: 'Teemakaart (nagu Harno B2 rääkimise 1. osas)',
  text: [
    '**Olukord:** töökoosolek haldusfirmas. Kuulajad on kolleegid.',
    '**Ülesanne:** räägi 1 minut: mis on tagatisraha vaidluste põhjus, too näide (kas või oma kogemusest) ja tee üks ettepanek.',
    '**Ettevalmistus:** 2 minutit, märkmed on lubatud. Pärast sõnavõttu esitab kolleeg ühe küsimuse.',
  ].join('\n\n'),
});
const plan5 = purpose(teach(B.planning('005_d_plan', 'Minu märkmed (2 minutit).',
  'Mõtle üksi 2 minutit, nagu eksamil. Kirjuta ainult märksõnad, mitte laused.', ['Sissejuhatus: miks räägin', 'Põhjus + arv', 'Näide', 'Ettepanek', 'Lõpulause'], 1),
'Один на один: засеките 2 минуты на подготовку. Проверьте, что в заметках слова, а не готовый текст.'),
'Harno S1 ettevalmistus: ülesehitus, mitte etteloetav tekst.');
const help5 = help('005_d_help', ['Sissejuhatus: „Tahaksin rääkida lühidalt …”', `Arv: „Peaaegu pooled kaebustest (${STATS_5[0].value} %) on seotud …”`, 'Ettepanek: „Minu ettepanek on, et …”']);
const notice5 = block('005_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Paranda ise.',
  lines: [
    '1) Omanik ei saatnud **arve**.',
    '2) Ma ootan **komisjoni otsuse**.',
    '3) Palun saatke **hinnapakkumist**!',
    '4) Ta nõuab **80 eurod**.',
    'Mis on igas lauses valesti? Millise reegli järgi?',
  ].join('\n'),
}, 'half');
const rule5 = block('005_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '1) eitus → arvet · 2) ootama → otsust · 3) käskiv kõneviis → hinnapakkumine · 4) 80 eurot.',
    'Võrdle: saatsin arve ära, ei saatnud arvet, ootan arvet. Lauses „Tagastage 560 eurot!” on täissihitis „560 eurot” tervikuna.',
  ],
}, 'half');
const talk5 = stage(purpose(teach(block('005_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Sõnavõtt ja kolleegi küsimus.',
  instruction: 'Räägi 1 minut oma märkmete järgi. Õpetaja annab ühele teist kolleegi kaardi B. Kolleeg esitab ühe küsimuse, sina vastad. Seejärel vahetage rollid.',
  roleA: 'Sa oled sõnavõtja. Räägi 1 minut: põhjus, näide, ettepanek. Kuula kolleegi küsimust ja vasta 20–30 sekundiga. Kui sa ei tea, ütle, kuidas saaksid teada.\n\n**Rollivahetus:** nüüd oled sina kolleeg. Kuula paarilise sõnavõttu müra kohta ja küsi üks küsimus: mida firma saab teha juba järgmisel kuul?',
  roleB: 'Sa oled kolleeg Rasmus, skeptik. Kuula sõnavõttu. Seejärel esita **üks** küsimus kaardilt, mis sobib kõige paremini:\n\n**Kaart B:** „Aga kui üürnik ise ei taha akti teha, kuna tal on kiire?” · „Kes maksab töötaja aja eest, mis kulub fotode ja akti tegemisele?” · „Kas meil on andmeid selle kohta, et akt vähendab kaebusi?”\n\n**Rollivahetus:** nüüd oled sina sõnavõtja. Teema: müra kaebused majades (28 %). Mõtle enne 1 minut ja kirjuta 3 märksõna. Räägi 1 minut: põhjus, näide, ettepanek.',
  foundPrompt: 'Sõnavõtja: mida kolleeg küsis ja mida sa vastasid?',
  noteB: 'Kui sul on kaart B, küsi kaardilt ja jäta see väli tühjaks. Kui õpid üksi, salvesta sõnavõtt ja vasta kõigile kolmele küsimusele töölehelt „Kodus”.',
}), 'Один на один: засеките 60 секунд; затем задайте ОДИН вопрос с карточки B (выберите тот, на который у ученика нет готового ответа). S1 + мост к части 2 (дискуссия): в S1 самом вопроса нет.'),
'Harno S1: 1-minutiline sõnavõtt ja vastus kolleegi küsimusele.'), 5, 30, 'Kasuta', 'decide');
const talkRec5 = purpose({ ...B.speaking('005_p_talkrec', 'Salvesta oma sõnavõtt.', 'Salvesta oma 1-minutiline sõnavõtt ühe korraga.', ['Põhjus', 'Näide', 'Ettepanek'], [50, 70]), inLesson: true },
'Salvestus läheb õpetajale hindamiseks Harno kriteeriumide järgi (25-st).');
const twist5 = block('005_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kristi kirjutas.',
  lockText: 'Ava alles pärast sõnavõttu ja küsimust.',
  from: 'Kristi',
  text: '„Koosolek on lühem, sul on ainult **30 sekundit**. Ja juhataja tahab kuulda ühte konkreetset ettepanekut, mida saab teha jaanuaris.” Mida jätad välja?',
});
const keep5 = purpose(block('005_p_keep', 'decision', 'blue', 'g_use', {
  title: 'Mida jätad 30-sekundilisse sõnavõttu?',
  instruction: 'Arvesta Kristi sõnumiga (paberil kuuled seda õpetajalt). Mis on sinu sõnavõtu tuum?',
  options: [
    { id: 'A', label: 'A · Arv + ettepanek (ilma näiteta)' },
    { id: 'B', label: 'B · Näide + ettepanek (ilma arvuta)' },
    { id: 'C', label: 'C · Ainult ettepanek ja selle kasu' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta oma 30-sekundiline versioon (3–4 lauset) ja ütle see siis valjusti. Mida jätsid välja ja miks?',
  minWords: 40, carry: 'ettepanek', carryLabel: 'Minu ettepanek → moodul 2',
}), 'Õpilane eristab tähtsat ja teisejärgulist — Harno S1 „esile tõsta olulist”.');
const analyse5 = stage(purpose(block('005_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnavõtt on parem?',
  instruction: 'Kaks kolleegi rääkisid koosolekul müra kaebustest. Kumb sõnavõtt vastab paremini eksami kriteeriumidele?',
  options: [
    { id: '1', label: '„Tahaksin rääkida mürast. Müra on meie kaebustes teisel kohal, 28 %. Eelmisel kuul helistas mulle üks naine, kelle naaber tegi kolm nädalat remonti, isegi pühapäeviti, ja ta oli väga vihane, sest tal on väike laps ja ta töötab öösiti. Aitäh.”' },
    { id: '2', label: '„Tahaksin rääkida mürast, sest see on meie kaebustes teisel kohal, 28 %. Näiteks Pärnu maanteel kaebas üks pere kolm kuud naabri remondimüra üle. Minu ettepanek on panna igasse trepikotta selged vaikusetunnid. Nii teavad kõik, mida oodata.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on teises sõnavõtus olemas (ülesehitus, arv, näide, ettepanek)? Mida parandad oma sõnavõtus?', minWords: 20, carry: '',
}), 'Õpilane hindab sõnavõttu eksami kriteeriumide järgi ja parandab enda oma.'), 6, 18, 'Analüüsi ja kontrolli');
const crit5 = criteria('005_p_criteria', [
  { name: 'Ülesehitus', d0: 'Sõnavõtul ei olnud algust ega lõppu.', d1: 'Oli põhjus või ettepanek, aga mitte mõlemad.', d2: 'Sissejuhatus, põhjus, näide, ettepanek ja lõpp.' },
  { name: 'Oluline', d0: 'Ma ei saanud lühendada.', d1: 'Lühendasin, aga jätsin välja olulise.', d2: '30 sekundiga jäi alles tuum ja ettepanek jaanuariks.' },
  { name: 'Küsimus', d0: 'Ma ei vastanud kolleegi küsimusele.', d1: 'Vastasin üldiselt.', d2: 'Vastasin konkreetselt või ütlesin, kuidas saan teada.' },
  { name: 'Keel', d0: 'Palju vigu, mis segavad mõistmist.', d1: 'Vead ei sega, sihitis osaliselt õige.', d2: 'Sihitis ja lauseühendused on õiged, sõnavara on mitmekesine.' },
]);
const desk5 = answersAtHome('005_t_desk', 'Kolleegi küsimused ja Kristi sõnum', [
  'Kolleegi küsimused (kaart B): „Aga kui üürnik ise ei taha akti teha, kuna tal on kiire?” · „Kes maksab töötaja aja eest, mis kulub fotode ja akti tegemisele?” · „Kas meil on andmeid selle kohta, et akt vähendab kaebusi?”',
  'Kristi (uudis): sul on ainult 30 sekundit; juhataja tahab ühte konkreetset ettepanekut jaanuariks.',
  'Paranda ise: 1) arvet · 2) otsust · 3) hinnapakkumine · 4) 80 eurot.',
]);
const reply5 = purpose(B.examWriting('005_t_reply', 'Kirjutamine: vastus üürnikule.', 'Kirjuta ilma näidiseta, umbes 140 sõna. Nüüd oled sina firma töötaja.', 'vastus', {
  situation: 'Üürnik Maria kirjutab haldusfirmale vihase kirja: firma jättis tema tagatisrahast kinni 60 € katkise vannitoa kapi eest. Üleandmise aktis on kapp märgitud katkiseks juba sissekolimisel.',
  points: ['täna Mariat kirja eest ja vabanda vea pärast', 'selgita, mida näitab üleandmise akt', 'kirjuta, millal ja kuidas raha tagastatakse', 'paku, kuidas edaspidi selliseid vigu vältida'],
  words: [120, 160], opening: 'Lugupeetud Maria Tamm!', closing: 'Lugupidamisega',
}), 'Harno W1: poolametlik kiri teises rollis (firma töötaja) — register ja sisupunktid, ilma näidiseta.');
const speak5 = purpose({ ...B.speaking('005_t_speak', 'Rääkimine: uus teemakaart.',
  'Töökoosolek: räägi 1 minut teemal „Kuidas võiksid üürnikud rikkest kiiremini teada anda?” (19 % kaebustest on remondi ja rikete kohta). Mõtle 2 minutit, märkmed on lubatud. Salvesta ühe korraga.',
  ['Põhjus', 'Näide', 'Ettepanek'], [50, 70]) },
'Harno S1 kodus: uus teema, sama vorm — õpetaja paneb hinde 25-st.');
const read5 = purpose(block('005_t_read', 'cloze', 'cream', 'g_read', {
  title: 'Lugemine: vali sobiv sõna või väljend.',
  instruction: 'Loe haldusfirma teadet. Vali iga lünga jaoks üks neljast variandist. Tee ülesanne ilma abita, umbes 20 minutit.',
  passageTitle: 'Uus kord: digitaalne üleandmise akt',
  passage: [
    'Lugupeetud üürnikud!',
    'Alates 1. veebruarist {*kasutame|kasutama|kasutades|kasutatud} korterite üleandmisel digitaalset akti. Varem tekkis vaidlus kaheksal juhul kümnest. Täitsime akti paberil ja hiljem tekkisid {*sageli|harva|kunagi|vaevalt} vaidlused, sest käsitsi kirjutatud märkmetest oli raske aru saada. Uus akt täidetakse tahvelarvutis üürniku ja halduri {*juuresolekul|asemel|vastu|ümber}.',
    'Iga ruumi kohta teeb haldur vähemalt kolm fotot. Fotod {*salvestatakse|salvestab|salvestama|salvestades} automaatselt koos kuupäeva ja kellaajaga. Pärast salvestamist ei saa neid enam {*muuta|muutma|muutes|muudetud}. Kui üürnik märkab viga, mida haldur ei ole märganud, lisab ta selle akti ise. Pärast ülevaatust saadetakse akt mõlemale {*poolele|poolt|pooleks|poolel} e-postiga.',
    'Väljakolimisel võrdleme uusi fotosid sissekolimise fotodega. Kui leiame kahju, mis ei ole tavapärane kulumine, teatame sellest üürnikule. Saadame hinnapakkumise {*hiljemalt|hilisem|hilinedes|hilinemise} viie tööpäeva jooksul. See tähtaeg kehtib eranditeta. {*Kui|Kuigi|Sest|Nagu} üürnik ei ole hinnapakkumisega nõus, võib ta selle kirjalikult vaidlustada. Vaidlustatud summa jääb kinni seni, kuni pooled jõuavad kokkuleppele. Ülejäänud tagatisraha {*tagastame|tagastama|tagastades|tagastatud} lepingus kokku lepitud aja jooksul.',
    'Mõnikord märkab üürnik viga alles pärast seda, kui akt on juba allkirjastatud. Sel juhul ei pea ta muretsema. Ta saab saata haldurile foto ja lühikese selgituse seitsme päeva jooksul pärast sissekolimist. Haldur vaatab info üle ja lisab selle aktile lisana. Kui haldur ei ole parandusega nõus, kohtuvad pooled korteris ja vaatavad vea koos üle. Nii ei teki hiljem küsimust, kas kahjustus oli korteris juba enne üürniku sissekolimist või mitte.',
    'Meie kogemus näitab, et selge akt vähendab vaidlusi. Eelmisel aastal saime tagatisraha kohta 55 kaebust. Neist {*enamik|vähim|keegi|iga} oli seotud sellega, et sissekolimisel ei pandud vigu kirja. Ootame Teie {*tagasisidet|tagasiside|tagasisidele|tagasisidest} uue korra kohta. Kui Teil on küsimusi, palun {*pöörduge|pöördute|pöördunud|pöördumine} oma halduri poole.',
    'Lugupidamisega',
    'Haldusfirma klienditeenindus',
  ].join('\n\n'),
}), 'Mooduli lõpp (R3, uus tekst, umbes 250 sõna, 12 lünka): lugemise hinne 25-st, võrdlus tunniga 1.');
const LISTEN_5 = [
  'Diktor: Kinnisvaraportaali andmetel tõusid Tallinna üürikorterite hinnad eelmisel aastal keskmiselt kuus protsenti. Kõige rohkem kallinesid väikesed ühe- ja kahetoalised korterid kesklinnas, kus mõne korteri üür kasvas isegi kümme protsenti. Maaklerite sõnul on põhjus selles, et üha rohkem üliõpilasi ja noori töötajaid otsib elukohta töö lähedal. Suuremate korterite hinnad äärelinnas seevastu peaaegu ei muutunud. Maaklerid arvavad, et sel aastal jäävad hinnad samale tasemele, sest uusi kortereid ehitatakse palju. Üürnikel soovitatakse lepingut sõlmides küsida, kas üür võib aasta jooksul muutuda.',
  'Haldur: Head elanikud! Järgmisel teisipäeval, neljateistkümnendal jaanuaril, vahetatakse meie majas vanu veetorusid. Kella üheksast hommikul kuni kella kolmeni päeval ei ole korterites sooja ega külma vett. Palume varuda vett eelnevalt, näiteks täita mõned pudelid või ämbrid. Kui teil on kodus väikelaps või haige pereliige, andke sellest haldurile teada hiljemalt reedeks. Siis toome teile teisipäeva hommikul veepudelid koju. Lifti töö katkestust ei ole. Vabandame ebamugavuste pärast ja täname kannatlikkuse eest.',
  'Personalijuht: Meie firmas saavad töötajad juba teist aastat kaks päeva nädalas kodus töötada. Alguses kartsime, et koostöö kannatab ja inimesed ei suhtle enam omavahel. Tegelikult läks vastupidi: inimesed planeerivad kontoripäevi hoolikamalt ja koosolekud on lühemad ning sisukamad. Uutel töötajatel on aga alguses raske kolleegidega tuttavaks saada. Seepärast töötavad nad esimesed kolm kuud ainult kontoris. Pärast seda võivad ka nemad valida, millistel päevadel nad kodus töötavad. Kokkuvõttes on töötajad uue korraga väga rahul.',
  'Klienditeenindaja: Tere, siin on haldusfirma klienditeenindus. Helistan teie avalduse pärast, mis puudutab külmkapi remonti. Meister käis eile teie korteris ja leidis vea, aga vajalik varuosa tuleb Saksamaalt ja jõuab meieni alles kahe nädala pärast. Seniks võime teile laenata väikese külmkapi, et toit ei rikneks. Kui see lahendus teile sobib, helistage mulle palun täna hiljemalt kella viieks tagasi. Sel juhul toome külmkapi teile esmaspäeval koju. Remondi eest te maksma ei pea, sest seade on veel garantii all.',
  'Saatejuht: Täna räägime saates „Tarbija” sellest, mida teha, kui ostetud kaup on vigane. Paljud arvavad, et kaevata saab ainult ühe aasta jooksul. Tegelikult saab ostja kahe aasta jooksul esitada kaebuse, kui toode oli algusest peale vigane. Oluline on teatada veast müüjale kahe kuu jooksul pärast selle märkamist. Ja veel üks hea uudis: tšekki ei pea tingimata alles hoidma. Ostu tõendamiseks sobib ka pangaväljavõte. Kui müüja keeldub, võib pöörduda tarbijavaidluste komisjoni.',
];
const LISTEN_0 = 'Diktor: Homme on ilm kogu Eestis pilves ja sajab lund. Õhutemperatuur on miinus viis kuni miinus kümme kraadi. Teedel võib olla libe, seepärast palub transpordiamet autojuhtidel sõita ettevaatlikult ja jätta eesoleva autoga suurem vahe. Pärastlõunal lumesadu lakkab ja õhtuks taevas selgineb.';
const listen0 = purpose({ ...B.examListen('005_t_listen0', 'Kuulamine: näide 0 (ei lähe arvesse).', 'Nii näeb ülesanne välja. Õige vastus on „sõita ettevaatlikult”.', 'choice', LISTEN_0, [
  ['Mida palutakse autojuhtidel teha?', 'sõita ettevaatlikult', 'jätta auto koju', 'sõita kiiremini'],
], 'g_read', 1), width: 'half', span: 6 }, 'Näide 0 enne kuulamise seeriat, nagu eksamil.');
const listenBase5 = B.examListen('005_t_listen', 'Kuulamine: viis lühikest lõiku.', 'Loe iga kord küsimus ja vastusevariandid läbi. Sul on selleks 10 sekundit. Seejärel kuula lõiku üks kord ja vali õige vastus.', 'choice', LISTEN_5.join('\n'), [
  ['Milliste korterite hind tõusis kõige rohkem?', 'väikeste korterite hind kesklinnas', 'suurte korterite hind äärelinnas', 'kõigi korterite hind ühtviisi'],
  ['Mida peab tegema pere, kus on väikelaps?', 'teatama sellest haldurile reedeks', 'ostma ise vett', 'lahkuma teisipäeval kodust'],
  ['Miks töötavad uued töötajad alguses kontoris?', 'et kolleegidega tuttavaks saada', 'sest neil ei ole kodus arvutit', 'sest koosolekud on kontoris lühemad'],
  ['Mida pakub klienditeenindaja?', 'ajutist külmkappi', 'uut külmkappi tasuta', 'raha tagasi'],
  ['Mida võib kasutada tšeki asemel?', 'pangaväljavõtet', 'toote karpi', 'müüja nime'],
], 'g_read', 1);
const listen5 = purpose({ ...listenBase5, data: { ...listenBase5.data, lockPlays: true, questions: listenBase5.data.questions.map((q, i) => ({ ...q, script: LISTEN_5[i].replace(/^[^:]{1,20}:\s*/, '') })) } },
'Mooduli lõpp (L1, uued lõigud, üks kuulamine): kuulamise hinne 25-st, võrdlus tunniga 1.');
const module5 = purpose(B.planning('005_t_module', 'Mooduli 1 lõpp: sinu hinded.', 'Õpetaja paneb igale osale punktid 25-st. Võrdle neid lähtepunktiga tunnist 1. Siht on igas osas vähemalt 20 punkti 25-st. Kui saad vähem, aruta vead õpetajaga läbi ja proovi uut ülesannet.', ['Lugemine: 001 | 005 | Mida proovin uuesti?', 'Kuulamine: 001 | 005 | Mida proovin uuesti?', 'Kirjutamine: 001 | 005 | Mida proovin uuesti?', 'Rääkimine: 001 | 005 | Mida proovin uuesti?'], 1), 'Õpilane näeb oma edenemist eksami skaalal.');
const vocab5 = vocab('005_t_vocab', 'sõnavõtt, töökoosolek, kaebus, ettepanek, ettepanekut tegema, põhjus, kolleeg, haldusfirma, juhataja, kokkuvõttes, esile tõstma, lühidalt, konkreetne', ['kokkulepe', 'tõend', 'kompromiss']);
const TEACHER_PAGE_5 = {
  goal: 'Защита модуля: Harno S1 — минутное выступление на рабочем совещании управляющей компании (причины споров о залоге, пример, предложение), вопрос коллеги по карточке B, сокращение до 30 секунд; дома W1 в обратной роли (сотрудник фирмы отвечает жильцу) и новый S1. Повтор: täis-/osasihitis.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи + данные + карточка → заметки 2 мин → выступление + вопрос → новость → 30 секунд. Paranda ise и анализ — дома.',
  hook: 'Без подсказки: «Kui sa peaksid kolleegidele ühe minutiga rääkima oma tagatisraha loost, mis oleks kõige tähtsam?»',
  plan: [
    '0–7: Meenuta — как закончился спор (по памяти, затем полоса).',
    '7–22: Avasta — цель → голосовое Кристи (один раз) → диаграмма жалоб → карточка темы (как в Harno S1) → заметки 2 минуты.',
    '22–30: Märka — «Paranda ise»: четыре ошибки модуля в дополнении.',
    '30–42: Harjuta — пробное выступление в паре по заметкам (60 секунд, таймер), исправить одно.',
    '42–72: Kasuta — выступление + вопрос коллеги (карточка B) → запись → новость (30 секунд) → что оставить → полоса.',
    '72–80: Analüüsi — два выступления о шуме по критериям Harno.',
    '80–90: Kontrolli — самооценка. В классе дайте обратную связь по репетиции. Дома: W1 письмо жильцу, новый S1, R3 и L1 на новом материале (без Abi до сдачи).',
  ],
  sources: `Диаграмма: ${STATS_5.map((r) => `${r.label} ${r.value} %`).join(', ')} (из 120 жалоб: залог ≈ ${Math.round(120 * STATS_5[0].value / 100)}). Хорошее выступление: введение («Tahaksin rääkida…»), причина + число (46 %), пример (свой спор: нет фото/счётов), предложение (обязательный акт с фото при въезде и выезде, шаблон для жильцов), итог. Вопросы коллеги — в ключе; принимаем и честное «Ma ei tea, aga saan uurida …». Новость: 30 секунд и одно предложение на январь — сильный выбор A (число + предложение) или C (предложение + польза); B допустим, если пример короткий. Домашнее письмо (жилец Мария Тамм): в акте шкаф отмечен сломанным → 60 € удержаны ошибочно; извиниться, вернуть 60 € с датой, предложить меру (проверять акт перед удержанием). Для ведомости: первая самостоятельная запись 005_t_speak и письмо 005_t_reply; R = верные × 25/12, L = верные × 5. W и S — Пять критериев по 0–5. W — выполнение задачи, регистр, связность, лексика, грамматика и орфография. S — выполнение задачи, связность, беглость и понятность, лексика, грамматика. 0 — нет материала для оценки, 3 — справляется частично, 5 — самостоятельно и точно; 1, 2 и 4 — промежуточные. Это внутренняя шкала пилота. Сравните с уроком 1 (форматы R/L в 001 короче — отметьте разницу). Ключ R3: kasutame, sageli, juuresolekul, salvestatakse, muuta, poolele, hiljemalt, Kui, tagastame, enamik, tagasisidet, pöörduge. Ключ L1: 1 väikeste kesklinnas · 2 teatama reedeks · 3 tuttavaks saada · 4 ajutine külmkapp · 5 pangaväljavõte.`,
  groups: 'Пара: A — выступает, B — коллега Расмус с вопросами (карточка B), затем смена (тема шума). Один на один: вы — коллега. Группа 3–4: выступающий + коллега + двое оценивают по критериям Harno.',
  errors: [
    'Читает готовый текст — попросите говорить по ключевым словам.',
    '«Ma ootan vastuse» — ootan vastust.',
    'Нет предложения — спросите «Mida sa ettepanekuna pakud?»',
    'Выходит за 70 секунд — таймер; потренируйте сокращение (станция 5).',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_5 + '»',
    'Карточка B (вопросы коллеги) — в ключе у «Sõnavõtt ja kolleegi küsimus». Новость — после выступления; на бумаге прочитайте её вслух.',
    'Компания и цифры вымышлены (учебный пример).',
    'Оценка 0/1/2 + «pole andmeid»: Ülesehitus · Oluline · Küsimus · Keel. Плюс S и W из 25 — сравнить с уроком 1.',
  ],
};

export const MODULE = {
  continueNumbers: true, // class runs „Vali” and „Otsusta” as one row of stations: task numbers go on (LESSONS_LEARNED 25)
  audioSpeed: 0.87, // tools/listening-audio: TartuNLP reads fast; exam clips must last 35–45 s
  id: 'b2v7-module-01',
  course: 'b2v7',
  title: 'Tagatisraha vaidlus',
  level: 'B2',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu olukord, tõendid ja esimene hinnang.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi ja võta seisukoht uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L1]: {
    noGames: true, // V7: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Kus on minu tagatisraha?',
    canDo: 'Ma võrdlen üürileandja nõudeid tõenditega, küsin puuduvat infot, võtan põhjendatud seisukoha ja kasutan täis- ja osasihitist.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Omaniku kiri, kolm tõendit ja Liina nõuanne.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Tiinale ja võta seisukoht.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Lähtepunkt: lugemine, kuulamine, kirjutamine, rääkimine.' },
    },
    teacherPage: TEACHER_PAGE_1,
    discover: [
      stage(first1, 1, 7, 'Alusta'),
      stage(goal1, 2, 15, 'Avasta'),
      mail1,
      act1,
      lease1,
      chat1,
      liina1,
      table1,
      help1,
      stage(notice1, 3, 8, 'Märka'),
      rule1,
      mine1,
    ],
    practice: [stage(calc1, 4, 12, 'Harjuta'), calcHelp1, tiina1, twist1, position1, analyse1, newCase1, newCaseTalk1, carry('001', 'Tunni 2', 'Mida ütles Tiina veeavarii, kindlustuse ja ahju kohta? Mida ei küsinud, pane viimasele reale.', ['Minu valik (A–D)', 'Summa või „veel lahtine”', 'Mida sain Tiinalt teada?', 'Mida pean veel küsima?']), crit1],
    transfer: [startTip1, startRead1, startListen1, startWrite1, startSpeak1, vocab1, harjuta('001_t_harjuta', 'täis- ja osasihitis'), desk1],
  },
  [L2]: {
    noGames: true,
    title: 'Mida ütleb leping?',
    canDo: 'Ma leian juhendist reegli, mis vastab minu olukorrale, küsin omanikult tõendeid ja tähtaega ning otsustan, mida kirjas nõuda.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Üürnike liidu juhend ja üürikomisjoni infotelefon.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Valmista kõne ette, helista omanikule ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Tiinale ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_2,
    discover: [
      stage(recall2, 1, 7, 'Meenuta'),
      missed2,
      stage(goal2, 2, 15, 'Avasta'),
      match2,
      guide2,
      help2,
      komisjon2,
      komisjonNote2,
      stage(notice2, 3, 8, 'Märka'),
      rule2,
      mine2,
    ],
    practice: [stage(check2, 4, 12, 'Harjuta'), checkHelp2, advisor2, call2, twist2, points2, analyse2, newCase2, newCaseTalk2, carry('002', 'Tunni 3', 'Mida omanik kinnitas, millest loobus ja mida pakkus? Mida fotod tõendavad?', ['Minu valik ja põhjendus', 'Millise summaga nõustun või miks ma veel ei otsusta?', 'Mida omanik kinnitas, millest loobus, mida pakkus?', 'Mida tõendavad fotod ja hinnapakkumine?']), crit2],
    transfer: [tiinaMsg2, voice2, vocab2, harjuta('002_t_harjuta', 'sihitis käskivas kõneviisis, arvu järel ja eituses'), desk2],
  },
  [L3]: {
    noGames: true,
    title: 'Kiri üürileandjale',
    canDo: 'Ma kirjutan poolametliku kirja: põhjus, faktid tõenditega, palve ja tähtaeg; vastan pakkumisele ja kasutan õiget sihitist (ootan vastust).',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Mari kaks kirja ja hea kirja osad.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Kirjuta kiri, omanik loeb ja teeb pakkumise.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Rasmusele ja häälsõnum Tiinale.' },
    },
    teacherPage: TEACHER_PAGE_3,
    discover: [stage(recall3, 1, 7, 'Meenuta'), missed3, stage(goal3, 2, 15, 'Avasta'), letters3, parts3, help3, stage(notice3, 3, 8, 'Märka'), rule3, mine3],
    practice: [stage(cloze3, 4, 12, 'Harjuta'), clozeHelp3, letter3, read3, twist3, answer3, analyse3, newCase3, newCaseTalk3, carry('003', 'Tunni 4', '', ['Mida omanik pakkus ja mida ta allkirja eest nõudis?', 'Minu vastus (A–D)', 'Minu piir ja miks just see', 'Mis jäi lahtiseks?']), crit3],
    transfer: [rasmus3, voice3, vocab3, harjuta('003_t_harjuta', 'tegusõnad, mis tahavad alati osasihitist (ootama, vajama)'), desk3],
  },
  [L4]: {
    noGames: true,
    title: 'Kompromiss või üürikomisjon?',
    canDo: 'Ma võrdlen kolme teed raha, aja ja riski järgi, pean läbirääkimisi oma piiri hoides ja kinnitan kokkuleppe kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Artikkel üürikomisjonist ja Liina kogemus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, pea läbirääkimisi ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kokkuleppe kinnitus ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_4,
    discover: [stage(recall4, 1, 7, 'Meenuta'), missed4, stage(goal4, 2, 15, 'Avasta'), article4, tf4, liina4, liinaNote4, stage(notice4, 3, 8, 'Märka'), rule4, mine4],
    practice: [stage(calc4, 4, 12, 'Harjuta'), calcHelp4, deal4, twist4, final4, analyse4, newCase4, newCaseTalk4, carry('004', 'Tunni 5', '', ['Minu valik (A–D)', 'Kokkulepitud või nõutav summa', 'Makse- või vastamistähtaeg', 'Mida teen, kui vastust ei tule?']), crit4],
    transfer: [confirm4, voice4, vocab4, harjuta('004_t_harjuta', 'sihitis tegevusnime ja eitusega'), desk4],
  },
  [L5]: {
    noGames: true,
    title: 'Kaitse: sõnavõtt töökoosolekul',
    canDo: 'Ma räägin töökoosolekul ühe minuti: põhjus, näide ja ettepanek; vastan kolleegi küsimusele ja jätan lühikeses sõnavõtus alles kõige olulisema.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi palve, firma andmed ja teemakaart.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Sõnavõtt, kolleegi küsimus ja 30 sekundit.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri üürnikule ja uus sõnavõtt.' },
    },
    teacherPage: TEACHER_PAGE_5,
    discover: [stage(recall5, 1, 7, 'Meenuta'), missed5, stage(goal5, 2, 15, 'Avasta'), kristi5, stats5, card5, plan5, help5, stage(notice5, 3, 8, 'Märka'), rule5],
    practice: [stage(purpose(teach(B.planning('005_p_try', 'Proovi paaris.', 'Räägi paarilisele 1 minut oma märkmete järgi (taimer). Paariline ütleb ühe asja, mis oli hea, ja ühe, mida parandada. Kirjuta parandus üles.', ['Mis oli hea?', 'Mida parandan?'], 1), 'Один на один: таймер 60 секунд; одна похвала, одна правка.'), 'Proovisõnavõtt enne päris sõnavõttu: üks parandus.'), 4, 12, 'Harjuta'), talk5, talkRec5, twist5, keep5, analyse5, purpose(B.planning('005_p_carry', 'Mooduli 1 kokkuvõte → moodul 2.', 'Kirjuta lühidalt ja hoia alles. Mooduli 2 alguses võrdled seda oma uue sõnavõtuga.', ['Minu ettepanek ühe lausega', 'Arv, mis seda toetab', 'Mida jätsin 30 sekundist välja?', 'Mida teen järgmisel korral paremini?'], 1), 'Mooduli kokkuvõte liigub järgmisse moodulisse.'), crit5],
    transfer: [reply5, speak5, read5, listen0, listen5, module5, purpose(B.planning('005_t_questions', 'Kui õppisid üksi: vasta kolleegi küsimustele.', 'Ava all „Kolleegi küsimused” ja vasta igale küsimusele 2–3 lausega.', ['Küsimus 1', 'Küsimus 2', 'Küsimus 3'], 1), 'Üksi õppija vastab kolleegi küsimustele kirjalikult.'), vocab5, harjuta('005_t_harjuta', 'kogu mooduli sihitis'), desk5],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '004_p_calc': [
    `Rohkem kui ${OFFER_3} € = raha tagasi − ${OFFER_3}: ${WAYS_4.map((w, i) => `${w.label} ${euro(w.money)} − ${OFFER_3} = ${euro(extra4[i])}`).join('; ')}.`,
    `Päevi ootamist ${estDate(TODAY_4, { case: 'st' })}: ${WAYS_4.map((w, i) => `${w.label} → ${estDate(w.until)} = ${wait4[i]}`).join('; ')}.`,
  ],
  '001_p_calc': [
    `Omanikule jääb = nõuded kokku: ${WAYS_1.map((w, i) => `${w.label} ${w.keep.filter(Boolean).join(' + ') || 0} = ${euro(kept1[i])}`).join('; ')}.`,
    `Saan tagasi = ${DEPOSIT} − omanikule jääb: ${WAYS_1.map((w, i) => `${w.label} ${euro(back1[i])}`).join('; ')}.`,
  ],
};

// on paper there is no „Abi 1/3” button: every help block of V7 prints its steps in small type under the task
for (const lesson of Object.values(LESSONS)) {
  for (const phase of ['discover', 'practice', 'transfer']) (lesson[phase] || []).forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
}
