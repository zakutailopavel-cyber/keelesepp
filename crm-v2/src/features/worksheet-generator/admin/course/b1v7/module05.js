// „B1 V7 pilot” module 5 „Mis juhtus?” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B1_COURSE_MAP.md: final action „explains a delay or a loss in order and writes a story”,
// Harno emphasis W2a „jutt etteantud pealkirjaga” ~100 words).
// Shape: five separate life problems (no running story); Kadri, Helgi and Mari appear in places.
// 21 Ma jäin hiljaks → 22 Kadunud kott → 23 Veeleke → 24 Päev, mil kõik läks valesti (W2a) → 25 Ootamatu õhtu (defence).
// Grammar axis: lihtminevik with the frequent irregular forms (tulin, läksin, sain, nägin, jäin, tõin, pidin) and its
// negation (ei tulnud, ei helisenud); order words (kõigepealt, siis, pärast seda, enne kui, lõpuks); negative imperative
// (ära unusta, ärge hilinege). Module 4 returns: „hiljemalt”, „edasi lükkama” (021, 023), „võiksime” (025).
//
// Decision chain (PLAYBOOK step 1):
// | Tund | Sisend eelmisest | Kus õpilane loob fakti | Kinnine info | Väljund järgmisse | Kus järgmine kasutab |
// | 021 | 020_p_carry (veebruari plaan) | 021_d_order (mis juhtus), 021_p_calc, 021_p_choice (T/N/E) | registratuuri kaart B (021_p_call): tasu ei võeta bussiteatega; uudis 021_p_twist (koosolek 11–12) | 021_p_carry: järjekord, uus aeg, tasu, mida ülemusele | 022_d_recall |
// | 022 | 021: hommiku järjekord, uus aeg, tasu | 022_d_order (kuhu kott jäi), 022_p_calc, 022_p_choice (P/T/I) | leiubüroo kaart B (022_p_call): kott leitud, ilma rahakotita, passiga või volikirjaga; uudis 022_p_twist (kaardiga prooviti maksta) | 022_p_carry: sammud, pass/volikiri, summa | 023_d_recall |
// | 023 | 022: sammude järjekord | 023_d_order, 023_p_calc, 023_p_choice (K/I/P) | kindlustuse kaart B (023_p_call): omavastutus, torumehe akt, 3 päeva, 3 nädalat; uudis 023_p_twist (Helgi poeg värvib 120 + 45 €) | 023_p_carry: kes parandab, summa, millal, mida Helgile ütlesin | 024_d_recall |
// | 024 | 023: minu selgitus Helgile (järjekord) | 024_d_first, 024_p_choice (A/H/T algus), 024_p_story | Kadri kaart B (024_p_call): mis juhtus piltide vahel; uudis 024_p_twist (kohviku omanik tõi koti) | 024_p_carry: pealkiri, 5 sündmust, kõrgpunkt, lõpp | 025_d_recall (+ kodune oma lugu 024_t_own) |
// | 025 | kõik: järjekord, selgitus, jutt | 025_d_order, 025_p_calc, 025_p_choice (P/K/O) | Mari kaart B (025_p_call): monoloog 2. vaatuses, pühapäeval teine näitleja; uudis 025_p_twist (pühapäev välja müüdud + palve kirjutada lugu) | 025_p_carry: otsus, summa, lubadus Marile | 026_d_recall (moodul 6) |
// Branches: 021 T (täna 11.40 — koosolek jääb ära või aeg muutub), N (neljapäev 8.00 — jõuab tööle 8.45), E (esmaspäev 15.30 —
// lahkub töölt varem); fee paid or not (asked „mida näidata”) — the strip keeps both, 022 recall asks only what the strip has.
// 022 P/K/T: every order is fine before the news; after it the card is blocked first; the bag comes with a passport or a
// friend with a proxy (Mari, home voice message) — 023 asks only „mida tegin kõigepealt, kuidas sain koti kätte”.
// 023 K/I/P: P is the news option, its label is neutral („Uus võimalus”); every branch writes who repairs and the sum.
// 024: every opening (A/H/T) leads to the same four-part plan; a learner who did not ask „kuhu kingitus jäi” has a gap that
// the news closes. 025 K (Sunday) becomes impossible after the news — a new plan gets full points („Uus info”).
// Missed lesson: every lesson has NNN_d_nolesson with a full example of the previous lesson's strip.
// Expressions that return (course map §3): „ära unusta / ärge …” → 033 (travel notices); „kõigepealt, siis, lõpuks” →
// 044 (a letter about a course); lihtminevik + eitus → 067 (Minu lugu).
// Characters and voices (tools/v7-audio/clips.mjs): the clinic's registrar (one-off, vesta), Helgi — neighbour (kylli),
// Kadri — friend (card B in 024), Mari — course mate (card B in 025). New people in transfers: Oleg, Mari, Kadri.
// All places, prices and times are invented learning material („Õppematerjal”).
import { B, teach } from '../blocks.js';
import { branchTable, keyLine, byBranch, euro, minutes, clock } from '../v7Keys.js';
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

// ==== LESSON 21 „Ma jäin hiljaks” — late for the dentist; explain in order and choose a new time; final: explain ====
const L21 = 'b1v7-021';
const APPT = '9.00';
const LIMIT = 15; // minutes: later than this the visit is cancelled
const FEE = 25; // € for a cancelled visit
const TAXI = 14.6;
const BUS = { planned: '8.27', ride: 22, walk: 5 };
// what I could have done at 8.27 when the bus did not come: wait = minutes until I leave, way = minutes on the way
const WAYS = {
  A: { name: 'ootan järgmist bussi', wait: 20, way: BUS.ride + BUS.walk, cost: 0 },
  B: { name: 'takso (seda ma tegin)', wait: 10, way: 45, cost: TAXI },
  C: { name: 'lähen jala', wait: 3, way: 50, cost: 0 },
};
const ROWS21 = branchTable(WAYS, null, (w) => {
  const arrive = minutes(BUS.planned) + w.wait + w.way;
  const late = Math.max(0, arrive - minutes(APPT));
  const fee = late > LIMIT ? FEE : 0;
  return { arrive, late, fee, total: w.cost + fee };
});
const start21 = (id) => clock(minutes(BUS.planned) + WAYS[id].wait);
const CALC21 = Object.keys(WAYS);
const SLOTS = { T: { when: 'täna kell 11.40', label: 'Veel täna' }, N: { when: 'neljapäeval kell 8.00', label: 'Sel nädalal' }, E: { when: 'esmaspäeval kell 15.30', label: 'Järgmisel nädalal' } };
const WORK = { meeting: '11.00–12.00', thursdayFrom: '9.00', way: 15, visit: 30 }; // visit: card B says it

const CLINIC_21 = 'Tere, siin hambakliinik Naeratus. Teie aeg oli täna kell üheksa. Te ei tulnud õigeks ajaks. Meie reegel on selline: kui patsient hilineb üle viieteistkümne minuti, jääb visiit ära ja me võtame tasu kakskümmend viis eurot. Palun tulge registratuuri ja rääkige, mis juhtus.';

const recall21 = purpose(B.planning('021_d_recall', 'Minu veebruar.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma ringiga veebruaris teen?', 'Palju mul vaba aja raha alles jäi?', 'Mida ma Kadrile kirjutasin?'], 1),
  'Tunni 20 plaan on meeles; tänane tund algab uue probleemiga (eraldi elu-olukord).');
const missed21 = missed('021', 20, 'Näide: jätkan ringis ja teen kaks tundi märtsis järele. Veebruaris jäi alles 2 €. Kirjutasin Kadrile, et käime laupäeviti koos.');
const goal21 = block('021_d_goal', 'text', 'white', '', {
  heading: 'Ma jäin hiljaks',
  text: `Täna on teisipäev. Sul oli kell ${APPT} aeg hambaarsti juures, aga sa jõudsid kohale hiljem. Nüüd seisad registratuuris. Pead selgitama, mis juhtus, ja valima uue aja. Vaata kõigepealt oma telefoni, siis kuula kliiniku sõnumit.`,
});
const phone21 = block('021_d_phone', 'text', 'white', '', {
  heading: 'Minu telefon täna hommikul',
  text: [
    '**Eile, SMS kliinikult:** „Teie aeg homme kell 9.00. Palun tulge 10 minutit varem ja ärge hilinege!”',
    '**Äratus 7.40** ei helisenud: telefoni aku oli tühi. Ärkasin kell 8.05, aga jõudsin ikka bussipeatusesse.',
    `**Bussiäpp kell 8.24:** „Liin 17, väljumine ${BUS.planned} jääb tehnilise rikke tõttu ära. Järgmine buss kell ${start21('A')}.”`,
    `**Takso kviitung:** kell ${start21('B')}–${clock(byBranch(ROWS21, 'arrive').B)}, ${euro(TAXI)}. Tee peal oli ummik.`,
    `Tavaliselt: buss sõidab ${BUS.ride} minutit, bussipeatusest kliinikuni ${BUS.walk} minutit jalgsi. Kodust kliinikuni jalgsi: ${WAYS.C.way} minutit.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const clinic21 = voiceChat('021_d_clinic', L21, 'Kliinik helistas, sa ei vastanud.', 'Kliinik', 'K', 'kliinik-21.mp3', 21, CLINIC_21,
  'Mis kell oli sinu aeg? Mis on kliiniku reegel hilinemise kohta? Mida kliinik palub?', '9.18');
const order21 = purpose(teach(halfOf(B.planning('021_d_order', 'Mis juhtus?',
  'Arutage paaris või õpetajaga ja pange hommik järjekorda. Kirjuta iga rea kohta üks lause minevikus.',
  ['Kõigepealt …', 'Siis …', 'Pärast seda …', 'Lõpuks …', 'Mis ei olnud minu süü? Mis oli?'], 1)),
'Один на один: ученик рассказывает утро по порядку, вы спрашиваете «Ja siis?». Будильник — его вина, отмена автобуса — нет.'),
'Õpilane loob ise sündmuste järjekorra: selgitus registratuuris tuleb sellest.');
const orderHelp21 = help('021_d_help', [
  'Mis kell sa ärkasid? Kas jõudsid ikka bussile, mis pidi tulema kell 8.27?',
  'Mis kell tuli bussiäpi teade? Mida sa siis tegid?',
  'Mis kell sa kliinikusse jõudsid? Mitu minutit pärast kella üheksat see oli?',
], 'half');
const first21 = purpose(block('021_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa registratuuris kõigepealt palud? (Hiljem võid muuta.)',
  options: [
    { id: 'M', label: 'M · Maksan tasu ja võtan uue aja' },
    { id: 'P', label: 'P · Palun tasu mitte võtta' },
    { id: 'O', label: 'O · Ootan, kas täna on veel vaba aeg' },
  ],
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne reegleid ja kõnet: hiljem näeb õpilane, mida küsimine muudab.');
const notice21 = block('021_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Buss **ei tulnud**, sest see **jäi** ära.',
    '2) Ma **läksin** taksoga, aga **jõudsin** alles kell 9.22.',
    '3) Äratus **ei helisenud**. Ma **ärkasin** hiljem, aga **sain** ikka õigel ajal välja.',
    '4) **Ärge hilinege!** · **Ära unusta** ID-kaarti!',
    'Mis vormis on tegusõna pärast „ei” minevikus? Kuidas ütled keeldu ühele inimesele ja mitmele?',
  ].join('\n'),
}, 'half');
const rule21 = block('021_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Minevik: **tulin, läksin, sain, nägin, jäin, tõin, pidin** (ma-vormist: tulema → tulin). Eitus: **ei** + **-nud**: ei tulnud, ei läinud, ei saanud.',
    'Järjekord: **kõigepealt → siis → pärast seda → lõpuks**; **enne kui** + lause: enne kui buss tuli, …',
    'Keeld: **ära** + käskiv (ära unusta); viisakas või mitmele: **ärge** + **-ge/-ke** (ärge hilinege, ärge unustage).',
    'Vene keeles: *пришёл · не пришёл · сначала · потом · наконец · не забудь · не опаздывайте*',
  ],
}, 'half');
const mine21 = purpose(B.planning('021_d_mine', 'Minu laused.', 'Kirjuta kolm lauset registratuurile: mis juhtus, mis ei olnud sinu süü ja mida palud.', ['Kõigepealt … ei …', 'Siis ma …', 'Kas te võiksite …?'], 1),
  'Õpilane valmistab ette kolm oma lauset registratuurile: mis juhtus, mis ei olnud tema süü ja mida ta palub.');
const calc21 = purpose(block('021_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis oleks olnud parem?',
  instruction: `A — järgmine buss, B — takso, C — jalgsi. Hilinemine = ootamine + teel − ${minutes(APPT) - minutes(BUS.planned)} min. Kokku = sõit + tasu ${euro(FEE)} (üle ${LIMIT} min hilinemisel).`,
  columns: CALC21,
  rows: [
    { label: `Ootan (min pärast ${BUS.planned})`, values: CALC21.map((id) => WAYS[id].wait) },
    { label: 'Teel (min)', values: CALC21.map((id) => WAYS[id].way) },
    { label: 'Sõit maksab', values: CALC21.map((id) => WAYS[id].cost), unit: '€' },
  ],
  ask: [
    { key: 'late', label: 'Hilinen (min)', answers: CALC21.map((id) => byBranch(ROWS21, 'late')[id]), unit: '' },
    { key: 'total', label: 'Kokku maksan reegli järgi', answers: CALC21.map((id) => byBranch(ROWS21, 'total')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, et takso oli kõige halvem valik; selgituses ütleb ta seda ausalt.');
const calcHelp21 = help('021_p_help', [`A: ${WAYS.A.wait} + ${WAYS.A.way} − ${minutes(APPT) - minutes(BUS.planned)} = ? minutit.`, `Tasu tuleb ainult siis, kui hilined üle ${LIMIT} minuti.`, 'B: takso + tasu.']);
const call21 = stage(purpose(teach(block('021_p_call', 'infogap', 'white', 'g_use', {
  title: 'Räägi registratuuriga.',
  instruction: 'Õpetaja annab ühele teist registratuuri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja registratuuris. Seejärel vahetage rollid: teine jäi juuksuri juurde hiljaks.',
  roleA: 'Selgita järjekorras, mis hommikul juhtus (kõigepealt, siis, lõpuks). Küsi: **kas pead tasu maksma**, **mida pead selleks näitama**, **millal on järgmised vabad ajad**. Leppige kokku uus aeg.',
  roleB: `Sa töötad registratuuris. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** reegel: üle ${LIMIT} minuti hilinemisel jääb visiit ära ja tasu on ${euro(FEE)}. **Tasu ei võeta**, kui hilinemine ei olnud patsiendi süü ja ta näitab teadet (nt bussiäpi ekraanipilt). Kui patsient ütleb, et sõitis taksoga, ei muuda see midagi: buss jäi ära. Vabad ajad: ${SLOTS.T.when}, ${SLOTS.N.when}, ${SLOTS.E.when}. Visiit kestab ${WORK.visit} minutit. Uue aja võib hiljem muuta, aga hiljemalt päev enne.\n\n**Rollivahetus (juuksur):** klient jäi 20 minutit hiljaks, sest ta unustas, et kell oli tunni võrra ees. Tasu 10 €, vabad ajad täna kell 16 või homme kell 10.`,
  foundPrompt: 'Mida sa teada said? (tasu, mida näidata, vabad ajad)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe registratuuri vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик объясняет по порядку, вы — регистратура по карточке B. «Tasu ei võeta, kui näitate teadet» — только если спросил, что показать.'),
'Infolünk: tasu ja vabad ajad selguvad ainult küsides; selgitus peab olema järjekorras.'), 5, 30, 'Kasuta', 'explain');
const twist21 = block('021_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet registratuuriga.',
  from: 'Ülemus',
  text: `„Täna kell ${WORK.meeting} on tähtis koosolek, palun tule kindlasti. Neljapäeval algab tööpäev kell ${WORK.thursdayFrom}.” Kliinikust tööle on ${WORK.way} minutit. Kas sinu uus aeg sobib?`,
});
const choice21 = purpose(block('021_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu uus aeg.',
  instruction: 'Arvesta kõne ja uudisega. Mille valid?',
  // the slots are card B's facts: the options name only the week, the learner writes the day and time
  options: Object.entries(SLOTS).map(([id, s]) => ({ id, label: `${id} · ${s.label}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mis päeva ja kellaaja valisid, kas maksad tasu ja miks, ning mida pead tööl ütlema.',
  minWords: 30, carry: 'hambaarst', carryLabel: 'Minu uus aeg ja tasu',
}), 'Õpilane valib aja töö ja visiidi pikkuse järgi; iga põhjendatud aeg on hea.');
const carry21 = carryF('021', 'Tunni 22', 'Viimase rea lisa pärast kodutööd.', ['Mis juhtus? (kõigepealt, siis, lõpuks)', 'Minu uus aeg', 'Tasu: kas maksan ja miks?', 'Mida ütlen tööl?']);
const analyse21 = stage(purpose(block('021_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb selgitus on parem?',
  instruction: 'Kaks inimest jäid tööle hiljaks. Kumb selgitus on parem ja miks?',
  options: [
    { id: '1', label: '„Buss. Vabandust.”' },
    { id: '2', label: '„Vabandust, et hilinesin. Kõigepealt ei tulnud buss, siis ootasin järgmist. Lõpuks jõudsin kell 9.20. Helistasin kohe juhile ja teatasin hilinemisest. Ma teen töö täna õhtul järele.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb selgituse heaks? Kirjuta oma selgitusest üks parem lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea selgituse osi (vabandus, järjekord, tõend, lahendus) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const oleg21 = block('021_p_oleg', 'text', 'white', '', {
  heading: 'Uus olukord: Oleg jäi rongist maha',
  text: `Kolleeg Oleg kirjutab: „Ma pidin kell 8.15 rongiga Tartusse koolitusele sõitma. Rong läks ära, kui ma alles piletit ostsin. Järgmine rong on kell 10.15, koolitus algab kell 11. Mida ma koolitajale ütlen?”\n\n*${NOTE}*`,
}, 'half');
const olegTalk21 = purpose(teach({ ...B.speaking('021_p_oleg_talk', 'Aita Olegit.',
  'Räägi umbes 2 minutit, ilma paberita: mis Olegiga juhtus (järjekorras) ja mida ta koolitajale ütleb ning pakub.',
  ['Mis juhtus?', 'Kas ta jõuab?', 'Mida ta pakub?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Олег; на 60-й секунде: «Rong sõidab Tartusse 2 tundi 15 minutit.» — ученик считает: 10.15 + 2.15 = 12.30, на начало не успевает.'),
'Ülekanne tunnis: teine inimene, sama oskus (järjekord + selgitus + lahendus).');
const crit21 = criteria('021_p_criteria', [
  { name: 'Otsus', d0: 'Uut aega ei ole.', d1: 'Aeg on, aga ilma põhjuseta.', d2: 'Aeg on põhjendatud töö ja visiidi pikkusega; tasu küsimus on lahendatud.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Kontrollisin, kas minu aeg sobib ka pärast uut infot, ja muutsin aega või selgitasin, miks see ikka sobib.' },
  { name: 'Suhtlus', d0: 'Ei selgitanud registratuuris.', d1: 'Selgitasin, aga mitte järjekorras või ei küsinud tasu kohta.', d2: 'Selgitasin järjekorras, küsisin tasu ja tõendi kohta ning leppisime uue aja kokku.' },
  { name: 'Keel', d0: 'Mineviku vorme ei ole.', d1: 'Mõned minevikuvormid on õiged.', d2: 'Minevik ja eitus õigesti (läksin, ei tulnud) ja järjekorra sõnad (kõigepealt, siis, lõpuks).' },
]);
const desk21 = answersAtHome('021_t_desk', 'Registratuuri vastused', [
  `Üle ${LIMIT} minuti hilinemisel jääb visiit ära, tasu ${euro(FEE)}. Tasu ei võeta, kui näitad bussiäpi teadet: hilinemine ei olnud sinu süü.`,
  `Vabad ajad: ${SLOTS.T.when}, ${SLOTS.N.when}, ${SLOTS.E.when}. Visiit kestab ${WORK.visit} min. Aega võib muuta hiljemalt päev enne.`,
  `Uudis (loe pärast kõnet): täna kell ${WORK.meeting} on koosolek; neljapäeval algab töö kell ${WORK.thursdayFrom}; kliinikust tööle ${WORK.way} min.`,
  `Hilinemine: ${keyLine(ROWS21, 'late', { format: (m) => `${m} min` })}. Kokku reegli järgi: ${keyLine(ROWS21, 'total')}. Bussiäpi teatega tasu ei võeta: B maksab ainult takso ${euro(TAXI)}.`,
  'Rollivahetus (juuksur): tasu 10 €, vabad ajad täna kell 16 või homme kell 10.',
]);
const mari21 = block('021_t_mari', 'text', 'white', '', {
  heading: 'Uus olukord: Mari küsib',
  text: 'Mari kirjutab: „Kuulsin, et sul oli hommikul segadus. Mis juhtus? Kas said hambaarsti juurde?”',
}, 'half');
const reply21 = purpose(teach(halfOf(B.writing('021_t_reply', 'Vasta Marile.',
  'Kirjuta Marile 5–7 lauset: mis hommikul juhtus (järjekorras), mis lõpuks sai ja mida sa järgmine kord teisiti teed.',
  [5, 7], ['kõigepealt', 'siis', 'lõpuks', 'ei'], 3)),
'Проверьте: порядок событий, lihtminevik (läksin, jõudsin), отрицание (ei tulnud), одна фраза «järgmine kord …».'),
'Esimene samm jutu poole (W2a): sündmused järjekorras, isiklik toon.');
const voice21 = purpose(halfOf(B.speaking('021_t_voice', 'Häälsõnum ülemusele.',
  'Salvesta 60–90-sekundiline sõnum ülemusele: miks jäid hommikul hiljaks, kas tuled koosolekule ja millal on sul uus arsti aeg.',
  ['Mis juhtus?', 'Koosolek?', 'Uus aeg?'], [60, 90], 'Kõigepealt … · Siis … · Ma tulen …')),
'Iga haru saab vastata: ka „jäin kliinikusse ja tulen kell 12.15”.');
const TEACHER_PAGE_21 = {
  goal: 'Опоздание к зубному: восстановить утро по порядку (lihtminevik + eitus), посчитать, что было бы лучше, объяснить в регистратуре (карточка B), учесть новость о совещании и выбрать новое время.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → телефон и голос клиники → «Mis juhtus?» → станция 5: регистратура → новость → «Minu uus aeg». Märka — подсказкой; расчёт, анализ и Олег — дома.',
  hook: 'Без подсказки: «Millal sa viimati hiljaks jäid? Miks?»',
  plan: [
    '0–7: Meenuta — план февраля из урока 20 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → телефон утром и голос клиники → «Mis juhtus?» (порядок) → первый выбор.',
    '22–30: Märka — ei tulnud / jäi ära, ärge hilinege / ära unusta; правило по кнопке; три фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — регистратура по карточке B → новость → «Minu uus aeg» → полоса.',
    '72–80: Analüüsi — какое объяснение лучше → своя фраза.',
    '80–90: Kontrolli — Олег, ~2 минуты без бумаги → самооценка. Дом: ответ Мари, голосовое начальнику.',
  ],
  sources: [
    `Порядок: 7.40 будильник не сработал → 8.05 проснулся → всё равно успевал на ${BUS.planned} → 8.24 автобус отменён → такси ${start21('B')} → пробка → в клинике ${clock(byBranch(ROWS21, 'arrive').B)}.`,
    `Расчёт (опоздание после ${APPT}): ${keyLine(ROWS21, 'late', { format: (m) => `${m} мин` })}; всего (поездка + плата, если > ${LIMIT} мин): ${keyLine(ROWS21, 'total')}. Вывод: ждать автобус (A, ${byBranch(ROWS21, 'late').A} мин) было бы лучше такси.`,
    `Карточка B: плату ${euro(FEE)} не берут, если показать уведомление автобуса (опоздание не по вине пациента) — только если спросил «mida näidata». Не спросил — платит, «Suhtlus» максимум 1.`,
    `Новость: совещание ${WORK.meeting}. T (11.40) — пропускает совещание; N (чт 8.00): визит ${WORK.visit} мин + ${WORK.way} мин = ${clock(minutes('8.00') + WORK.visit + WORK.way)}, работа с ${WORK.thursdayFrom} — успевает; E (пн 15.30) — надо уйти с работы раньше. Любое обоснованное — 2 в «Otsus».`,
    'Олег: 10.15 + 2 ч 15 мин = 12.30 — на начало в 11 не успевает; сильный ответ: извиниться, сказать время прибытия, спросить материалы.',
  ].join('\n'),
  groups: 'Пара: A объясняет, B — регистратура (карточка в ключе), потом смена ролей: парикмахерская. Один на один: вы — регистратура. Группа 3–4: регистратура + пациент + наблюдатель отмечает слова порядка.',
  errors: [
    '«Buss ei tulid» — buss ei tulnud (ei + -nud).',
    '«Ma läksin taksoga ja ma tulin kell 9.22 kliinikusse» — лучше jõudsin (дошёл/доехал).',
    '«Ära hilinege!» — одному: ära hiline; многим / вежливо: ärge hilinege.',
    '«Pärast see» — pärast seda.',
  ],
  notes: [
    'Голос клиники (текст): «' + CLINIC_21 + '»',
    'Карточка B — в ключе у «Räägi registratuuriga». Новость — после разговора.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 22 „Kadunud kott” — a bag lost on the way home; find where, what to do first; final: report the loss ====
const L22 = 'b1v7-022';
// what is lost and what it costs to replace if the bag never comes back (invented prices)
const BAG = { idCard: 35, bankCard: 5, keys: 3, keyPrice: 8, bag: 30, office: 5 };
const OUTCOMES = {
  L: { name: 'kott leitakse (kõik on sees)', office: BAG.office, idCard: 0, bankCard: 0, keys: 0, bag: 0 },
  R: { name: 'kott leitakse, rahakotti ei ole', office: BAG.office, idCard: BAG.idCard, bankCard: BAG.bankCard, keys: 0, bag: 0 },
  E: { name: 'kotti ei leita', office: 0, idCard: BAG.idCard, bankCard: BAG.bankCard, keys: BAG.keys * BAG.keyPrice, bag: BAG.bag },
};
const ROWS22 = branchTable(OUTCOMES, null, (o) => ({ keys: o.keys, total: o.office + o.idCard + o.bankCard + o.keys + o.bag }));
const CALC22 = Object.keys(OUTCOMES);
const FIRST22 = {
  P: { name: 'Helistan kõigepealt panka ja blokeerin kaardi' },
  K: { name: 'Helistan kõigepealt kohvikusse' },
  T: { name: 'Kirjutan kõigepealt trammide leiubüroole' },
};
// after the call the café is out (the bag is at the tram office): the final order is between the bank, the office and the police
const ORDER22 = {
  P: FIRST22.P,
  T: { name: 'Võtan kõigepealt ühendust leiubürooga' },
  I: { name: 'Teatan kõigepealt politseisse, et ID-kaart on kadunud' },
};

const recall22 = purpose(B.planning('022_d_recall', 'Hommikune segadus.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis hommikul juhtus? (kõigepealt, siis, lõpuks)', 'Mis aja ma valisin ja kas maksin tasu?', 'Mida ma ülemusele ütlesin?'], 1),
  'Õpilane jutustab tunni 21 hommiku peast järjekorras: täna läheb sama oskus uude olukorda.');
const missed22 = missed('022', 21, 'Näide: kõigepealt ei helisenud äratus, siis jäi buss ära, lõpuks jõudsin taksoga 9.22. Tasu ei maksnud, sest näitasin bussi teadet. Uus aeg neljapäeval kell 8. Ülemusele ütlesin, et jõuan koosolekule.');
const goal22 = block('022_d_goal', 'text', 'white', '', {
  heading: 'Kus on minu kott?',
  text: 'On neljapäeva õhtu, kell 19.40. Jõudsid koju ja märkasid, et sinu seljakotti ei ole. Kotis on rahakott (pangakaart ja ID-kaart), kolm võtit ja raamat. Telefon on taskus. Pead aru saama, kuhu kott jäi, ja otsustama, mida teed kõigepealt.',
});
const trail22 = block('022_d_trail', 'text', 'white', '', {
  heading: 'Minu õhtu telefonis',
  text: [
    '**17.55** · Töö juures: kirjutasin Marile „Lähen poodi, siis kohvikusse.”',
    '**18.12** · Toidupood Kask: makstud **pangakaardiga** 12,40 €.',
    '**18.35** · Kohvik Kaneel: makstud **telefoniga** 4,20 €. (Kott oli tooli peal.)',
    '**19.05** · Trammipilet: makstud **pangakaardiga**, tramm nr 4, sõit 20 minutit.',
    '**19.30** · Välisukse avasin telefoniga, võtmeid ei olnud vaja.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
// brief: evening cafe, empty wooden chair at a small table, a plain black medium-size backpack on the chair back, one
// coffee cup; no people, no text. Function: the learner describes the bag in the call (colour, size) and sees it was in the cafe.
const photo22 = purpose(photo(L22, '022_d_photo', 'cafe-chair.webp', 'Kohvikus on tühi puittool väikese laua ääres. Tooli seljatoel ripub must keskmise suurusega seljakott. Laual on kohvitass.', 'Kohvik Kaneel kell 18.35.'),
  'Pildilt kirjeldab õpilane leiubüroos kotti (värv, suurus) ja näeb, et kott oli kohvikus veel kaasas.');
const order22 = purpose(teach(halfOf(B.planning('022_d_order', 'Kus kott veel oli?',
  'Arutage paaris või õpetajaga. Kirjuta minevikus: mida tegid ja kas kott oli siis kaasas. Kas oled kindel?',
  ['Poes kell 18.12 …', 'Kohvikus kell 18.35 …', 'Trammis kell 19.05 …', 'Kuhu kott kõige tõenäolisemalt jäi? Miks?'], 1)),
'Ключ: в магазине платил картой → кошелёк был; в кафе платил телефоном → сумку не открывал; в трамвае билет картой → кошелёк был, значит сумка была с ним в трамвае (кафе маловероятно). Ученик должен сам прийти к трамваю.'),
'Õpilane järeldab ise, kuhu kott jäi: tõendid on telefonis.');
const orderHelp22 = help('022_d_help', [
  'Mille eest sa maksid kaardiga? Kaart on rahakotis, rahakott on kotis.',
  'Kohvikus maksid telefoniga. Kas see näitab, et kott oli kaasas?',
  'Trammipilet: millega maksid? Mida see tähendab?',
], 'half');
const first22 = purpose(block('022_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa teed kõigepealt? (Hiljem võid muuta.)',
  options: Object.entries(FIRST22).map(([id, f]) => ({ id, label: `${id} · ${f.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks just see enne?', minWords: 5, carry: '',
}), 'Kiire esimene otsus: hiljem muudab uudis järjekorda.');
const notice22 = block('022_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **panin** telefoni taskusse. Ma **ei võtnud** rahakotti välja.',
    '2) Ma **nägin** kohvikus sõpra. Ma **ei näinud** teda trammis.',
    '3) **Enne kui** ma trammist välja **läksin**, helistas Mari.',
    '4) **Ärge muretsege!** · **Ära unusta** öelda, mis värvi kott on!',
    'Mis tegusõnad on ebareeglipärased? Kuidas teed eituse? Kus on tegusõna lauses pärast „enne kui”?',
  ].join('\n'),
}, 'half');
const rule22 = block('022_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Ebareeglipärased: **panema → panin**, **nägema → nägin**, **võtma → võtsin**, **tooma → tõin**, **jääma → jäin**. Eitus: ei pannud, ei näinud, ei võtnud, ei toonud, ei jäänud.',
    '**enne kui** + tegusõna lauses: Enne kui ma välja läksin, … · **pärast seda** (sõna) — **pärast seda, kui** + lause.',
    'Keeld: ära muretse / ärge muretsege; ära unusta / ärge unustage.',
    'Vene keeles: *положил · не взял · перед тем как вышел · не волнуйтесь*',
  ],
}, 'half');
const mine22 = purpose(B.planning('022_d_mine', 'Minu laused.', 'Kirjuta kolm lauset leiubüroole: kuhu ja millal kott jäi, mis kott see on ja mis selles on.', ['Ma jätsin koti …', 'See on … kott. Selles on …', 'Enne kui ma …'], 1),
  'Need laused kasutab õpilane kõnes leiubürooga.');
const calc22 = purpose(block('022_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis see maksab?',
  instruction: `L = kott leitakse, kõik on sees. R = kott leitakse, rahakotti ei ole. E = kotti ei leita. Kotis on ${BAG.keys} võtit, üks uus võti maksab ${euro(BAG.keyPrice)}. Arvuta võtmed ja kokku.`,
  columns: CALC22,
  rows: [
    { label: 'Leiubüroo tasu', values: CALC22.map((id) => OUTCOMES[id].office), unit: '€' },
    { label: 'ID-kaart', values: CALC22.map((id) => OUTCOMES[id].idCard), unit: '€' },
    { label: 'Pangakaart', values: CALC22.map((id) => OUTCOMES[id].bankCard), unit: '€' },
    { label: 'Kott', values: CALC22.map((id) => OUTCOMES[id].bag), unit: '€' },
  ],
  ask: [
    { key: 'keys', label: 'Võtmed', answers: CALC22.map((id) => byBranch(ROWS22, 'keys')[id]), unit: '€' },
    { key: 'total', label: 'Kokku', answers: CALC22.map((id) => byBranch(ROWS22, 'total')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane näeb, et kõige kallim on dokumentide ja võtmete kaotus; see põhjendab, mida teha kõigepealt.');
const calcHelp22 = help('022_p_help', [`Uute võtmete eest maksad ainult siis, kui kotti ei leita: ${BAG.keys} × ${BAG.keyPrice}.`, 'Kokku = kõik read ja võtmed kokku.']);
const call22 = stage(purpose(teach(block('022_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista leiubüroosse.',
  instruction: 'Õpetaja annab ühele teist leiubüroo kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja leiubüroos. Seejärel vahetage rollid: teine kaotas täna hommikul rongis Tartu–Tallinn musta telefoni.',
  roleA: 'Selgita järjekorras: **kuhu ja millal** kott jäi, **mis kott** see on (värv, suurus) ja **mis selles on**. Küsi: **kas kott on leitud**, **kas kõik on sees**, **millal ja kus saab selle kätte**, **mida pead kaasa võtma**.',
  roleB: `Sa töötad trammide leiubüroos. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** trammist nr 4 toodi kell 19.50 must seljakott. Selles on raamat ja võtmed, **rahakotti ei ole**. Kotti saab kätte homme kell 9–17, aadress Depoo tn 3. Kaasa võtta isikut tõendav dokument (pass või juhiluba); kui seda ei ole, võib tulla sõber **volikirjaga**. Tasu ${euro(BAG.office)}. Kui helistaja ei oska kotti kirjeldada, ära ütle, et kott on leitud.\n\n**Rollivahetus (rong):** rongis Tartu–Tallinn leiti kaks telefoni; must ja sinine. Kätte saab Balti jaamas, infopunktis, 8–20.`,
  foundPrompt: 'Mida sa teada said? (kas leitud, mis puudub, millal, kus, mida kaasa võtta)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe leiubüroo vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — бюро находок по карточке B. Сумку «находите» только после описания (цвет, что внутри). Кошелька нет — пусть ученик сам решит, что это значит.'),
'Infolünk: koti olek selgub ainult küsides; kirjeldus peab olema täpne.'), 5, 30, 'Kasuta', 'explain');
const twist22 = block('022_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus SMS.',
  lockText: 'Ava alles pärast kõnet leiubürooga.',
  from: 'Pank',
  text: '„Teie kaardiga prooviti kell 20.05 maksta 2 korda (36,90 € ja 52,00 €). Maksed lükati tagasi: vale PIN. Kui see ei olnud teie, blokeerige kaart kohe: 6 310 310.” Mida sa nüüd teed kõigepealt? Kes peab veel teadma?',
});
const choice22 = purpose(block('022_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu järjekord.',
  instruction: 'Arvesta kõne ja uudisega. Mis on sinu esimene samm?',
  options: Object.entries(ORDER22).map(([id, f]) => ({ id, label: `${id} · ${f.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed kõigepealt, siis ja lõpuks, kuidas saad koti kätte ja mis jääb lahtiseks.',
  minWords: 30, carry: 'kott', carryLabel: 'Minu sammud: kott',
}), 'Õpilane paneb sammud järjekorda; iga põhjendatud järjekord on hea, tugev vastus blokeerib kaardi enne kõike muud.');
const carry22 = carryF('022', 'Tunni 23', 'Kui otsustasid kodus teisiti, paranda rida pärast kodutööd.', ['Minu sammud: kõigepealt, siis, lõpuks', 'Kuidas saan koti kätte ja mida pean kaasa võtma?', 'Kui palju kaotus maksab? (arv)', 'Mis jäi lahtiseks?']);
const analyse22 = stage(purpose(block('022_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb teade aitab leida?',
  instruction: 'Kaks inimest kirjutasid kooli Facebooki gruppi. Kumb teade aitab paremini ja miks?',
  options: [
    { id: '1', label: '„Kaotasin koti!!! Kes nägi???”' },
    { id: '2', label: '„Eile umbes kell 16 jäi spordisaali riietusruumi sinine spordikott. Selles on valged tossud ja punane rätik. Kui nägite, kirjutage mulle. Aitäh!”' },
  ],
  askBackup: false, reasonPrompt: 'Mis infot hea teade annab? Kirjuta oma koti kohta üks parem lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea kaotusteate osi (millal, kus, mis, kuidas ühendust võtta).'), 6, 18, 'Analüüsi ja kontrolli');
const helgi22 = block('022_p_helgi', 'text', 'white', '', {
  heading: 'Uus olukord: Helgi kaotas võtmed',
  text: `Naaber Helgi helistab: „Ma käisin hommikul turul, siis apteegis ja pärast seda pangas. Nüüd ei leia ma korterivõtmeid! Turul maksin sularahas, apteegis kaardiga, pangas ei maksnud midagi.” Kus võivad võtmed olla ja mida ta peaks tegema?\n\n*${NOTE}*`,
}, 'half');
const helgiTalk22 = purpose(teach({ ...B.speaking('022_p_helgi_talk', 'Aita Helgit.',
  'Räägi umbes 2 minutit, ilma paberita: kus Helgi käis (järjekorras), kus võtmed tõenäoliselt jäid ja mida ta teeb kõigepealt. Kasuta keeldu: ära …',
  ['Kus ta käis?', 'Kus võtmed on?', 'Mida teha?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Хельги; на 60-й секунде: «Oot, turul võtsin rahakoti välja ja panin võtmed lauale!» — ученик меняет вывод: рынок.'),
'Ülekanne tunnis: teine inimene, sama oskus (järjekord + järeldus + soovitus).');
const crit22 = criteria('022_p_criteria', [
  { name: 'Otsus', d0: 'Sammude järjekorda ei ole.', d1: 'Sammud on, aga järjekord ei ole põhjendatud.', d2: 'Järjekord on põhjendatud ja tean, mida koti saamiseks kaasa võtta.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Kontrollisin pärast uut infot oma järjekorda ja selgitasin, mida teen kõigepealt ja miks.' },
  { name: 'Suhtlus', d0: 'Ei kirjeldanud kotti.', d1: 'Kirjeldasin kotti, aga ei küsinud, mida kaasa võtta.', d2: 'Kirjeldasin kotti ja aega, küsisin, kas kõik on sees, kus ja millal saab, mida kaasa võtta.' },
  { name: 'Keel', d0: 'Mineviku vorme ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Ebareeglipärane minevik ja eitus õigesti (panin, ei võtnud), „enne kui” lause.' },
]);
const desk22 = answersAtHome('022_t_desk', 'Leiubüroo vastused', [
  'Trammist nr 4 toodi kell 19.50 must seljakott: raamat ja võtmed, rahakotti ei ole.',
  `Kätte homme 9–17, Depoo tn 3; kaasa pass või juhiluba (või sõber volikirjaga). Tasu ${euro(BAG.office)}.`,
  'Uudis (loe pärast kõnet): kaardiga prooviti kell 20.05 kaks korda maksta, maksed lükati tagasi; blokeeri kaart kohe.',
  `Kokku: ${keyLine(ROWS22, 'total')}.`,
  'Rollivahetus (rong): kaks telefoni, Balti jaama infopunkt, 8–20.',
]);
const post22 = purpose(teach(halfOf(B.examWriting('022_t_post', 'Kirjuta kaotusteade.', 'Kirjuta umbes 50 sõna. Kirjuta kõigist neljast punktist.', 'teade', {
  situation: 'Kirjuta Facebooki gruppi „Kadunud ja leitud asjad”: võib-olla nägi keegi trammis nr 4 sinu rahakotti.',
  points: ['millal ja kus sa seda viimati nägid', 'milline rahakott on ja mis selles oli', 'mis juhtus pärast (pank)', 'kuidas sinuga ühendust võtta'],
  words: [40, 60],
})), 'Проверьте: 4 пункта, lihtminevik (nägin, panin), отрицание, контакт. Без адреса квартиры — только телефон или «kirjutage mulle».'),
'W1 vorm (teade): sama oskus kirjalikult.');
const voice22 = purpose(halfOf(B.speaking('022_t_voice', 'Häälsõnum Marile.',
  'Salvesta 60–90-sekundiline sõnum Marile: mis eile õhtul juhtus (järjekorras), mis kotiga nüüd on ja kas ta saaks homme koti sinu eest ära tuua (volikiri).',
  ['Mis juhtus?', 'Mis on puudu?', 'Palve?'], [60, 90], 'Kõigepealt … · Pärast seda … · Kas sa saaksid …?')),
'Iga haru saab vastata, ka siis, kui õpilane läheb ise.');
const TEACHER_PAGE_22 = {
  goal: 'Потерянная сумка: по следам в телефоне понять, где осталась (вывод из фактов), рассказать в бюро находок по порядку, учесть SMS банка и выстроить порядок шагов.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → «Minu õhtu telefonis» → «Kus kott veel oli?» → станция 5: бюро находок → новость → «Minu järjekord». Märka — подсказкой; расчёт, анализ и Хельги — дома.',
  hook: 'Без подсказки: «Mida sa kunagi kaotasid? Kas said tagasi?»',
  plan: [
    '0–7: Meenuta — утро урока 21 по порядку по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → след в телефоне, фото → «Kus kott veel oli?» → первый выбор.',
    '22–30: Märka — panin / ei võtnud, enne kui; правило по кнопке; три фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — бюро находок по карточке B → новость → «Minu järjekord» → полоса.',
    '72–80: Analüüsi — какое объявление лучше → своя фраза.',
    '80–90: Kontrolli — Хельги, ~2 минуты без бумаги → самооценка. Дом: объявление ~50 слов, голосовое Мари.',
  ],
  sources: [
    'Где сумка: 18.12 магазин — картой, кошелёк был; 18.35 кафе — телефоном (сумка на стуле); 19.05 билет в трамвай картой → кошелёк, значит и сумка, были в трамвае. Вывод: трамвай №4.',
    `Расчёт: ${keyLine(ROWS22, 'total')}.`,
    'Карточка B: сумка найдена (19.50, трамвай 4), кошелька нет; забрать завтра 9–17, нужен паспорт/права или друг с доверенностью; 5 €. ID-карта в кошельке → документа может не быть: хороший ответ — паспорт или доверенность.',
    'Новость: попытки оплаты картой (отклонены) → сильный первый шаг P (блокировать карту), потом бюро находок (T), потом полиция/ID-карта (I). Любой обоснованный порядок — 2 в «Otsus»; в «Uus info» 2, если ученик объяснил, что делает с картой после SMS (блокирует сразу или почему позже). Кафе (K) после звонка уже не нужно: сумка в бюро.',
    'Хельги: после новости — рынок (положила ключи на стол, когда доставала кошелёк).',
  ].join('\n'),
  groups: 'Пара: A звонит, B — бюро находок (карточка в ключе), потом смена ролей: телефон в поезде. Один на один: вы — бюро. Группа 3–4: бюро + звонящий + наблюдатель отмечает «enne kui / pärast seda».',
  errors: [
    '«Ma panisin» — panin; «ma ei panin» — ei pannud.',
    '«Enne kui ma läksin välja» — enne kui ma välja läksin (глагол в конце).',
    '«Ärge muretse» — ärge muretsege (многим/вежливо) или ära muretse (одному).',
    '«Kott on must värvi» — kott on musta värvi / must kott.',
  ],
  notes: [
    'Карточка B — в ключе у «Helista leiubüroosse». Новость — после звонка.',
    'Места, цены и время вымышлены. Номер банка вымышлен.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 23 „Veeleke” — water through the neighbour's ceiling; explain how it happened, choose who repairs; final: explain ====
const L23 = 'b1v7-023';
const REPAIR = {
  K: { name: 'kindlustus', base: 100, extra: 30 },
  I: { name: 'ise: maalritööde firma', base: 180, extra: 45 },
};
const PLUMBER = 40; // € the plumber's visit and act (needed only for the insurance — card B)
const SON = { work: 120, extra: 45 }; // Helgi's son: work + materials (the news)
const ROWS23 = branchTable(REPAIR, null, (r) => ({ total: r.base + r.extra }));
const CALC23 = Object.keys(REPAIR);
const K_FULL = byBranch(ROWS23, 'total').K + PLUMBER;
const P_FULL = SON.work + SON.extra;

const HELGI_23 = 'Tere, siin Helgi, alumiselt korruselt. Laupäeva hommikul hakkas mu vannitoa laest vett tilkuma. Ma helistasin sulle mitu korda, aga sa ei vastanud. Lagi on nüüd kollane ja värv tuleb suurte tükkidena maha. Pühapäeval pidid mul külalised tulema, aga ma lükkasin külaskäigu edasi. Palun helista mulle, kui koju jõuad.';

const recall23 = purpose(B.planning('023_d_recall', 'Kadunud kott.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mida ma tegin kõigepealt, siis ja lõpuks?', 'Kuidas sain koti kätte?', 'Mis jäi lahtiseks?'], 1),
  'Õpilane kordab tunni 22 sammude järjekorda; täna selgitab ta järjekorras naabrile.');
const missed23 = missed('023', 22, 'Näide: kõigepealt blokeerisin kaardi, siis helistasin leiubüroosse, lõpuks läksin passiga kotile järele. Rahakott jäi kadunuks, ID-kaardi tellin uuesti.');
const goal23 = block('023_d_goal', 'text', 'white', '', {
  heading: 'Vesi naabri laes',
  text: 'On pühapäeva õhtu. Tulid nädalavahetuselt Tartust koju. Telefonis on alumise korruse naabri Helgi häälsõnum. Pead aru saama, mis juhtus, selgitama seda Helgile järjekorras ja otsustama, kes lae parandab.',
});
const helgi23 = voiceChat('023_d_helgi', L23, 'Helgi saatis häälsõnumi.', 'Helgi', 'H', 'helgi-23.mp3', 22, HELGI_23,
  'Millal vesi tilkuma hakkas? Mis laega juhtus? Mida Helgi pidi edasi lükkama?', 'L 9.14');
const flat23 = block('023_d_flat', 'text', 'white', '', {
  heading: 'Mida ma kodus nägin',
  text: [
    '**Reede, 7.30:** enne kui ma rongile läksin, panin pesumasina tööle (programm 2 tundi). Kraani ma kinni ei keeranud.',
    '**Pühapäev, 20.10:** vannitoa põrandal on vesi. Pesumasina voolik on lahti tulnud.',
    '**Pesumasina juhend:** „Ärge jätke masinat tööle, kui kodus ei ole kedagi. Pärast pesu keerake kraan kinni.”',
    `**Maalritööde firma vastas SMS-iga:** lae parandus ${euro(REPAIR.I.base)} + materjal ${euro(REPAIR.I.extra)}, saame tulla esmaspäeval.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
// brief: a bathroom seen from the door, a large yellow-brown water stain on the ceiling, white paint peeling, drops into a
// bucket on the tiled floor; no people, no text. Function: the learner names the damage for the insurance (fotod laest).
const photo23 = purpose(photo(L23, '023_d_photo', 'ceiling.webp', 'Vannitoa laes on suur kollakaspruun veeplekk, valge värv koorub maha. Laest tilgub vett ämbrisse.', 'Helgi vannitoa lagi pühapäeval.'),
  'Pildilt kirjeldab õpilane kahju kindlustusele (lagi, plekk, värv) — kindlustus küsib fotosid.');
const order23 = purpose(teach(halfOf(B.planning('023_d_order', 'Mis juhtus?',
  'Arutage paaris või õpetajaga ja pange sündmused järjekorda. Kirjuta minevikus. Mis oli sinu viga?',
  ['Enne kui ma ära sõitsin, …', 'Siis …', 'Laupäeva hommikul …', 'Lõpuks …', 'Minu viga: ma ei …'], 1)),
'Ключ: в пятницу перед отъездом включил машину, кран не закрыл → шланг сорвался → в субботу утром капает у Хельги → в воскресенье вечером увидел воду. Ошибка: ei keeranud kraani kinni, jättis masina tööle.'),
'Õpilane loob ise sündmuste järjekorra ja nimetab oma vea.');
const orderHelp23 = help('023_d_help', [
  'Mis sa reede hommikul tegid, enne kui rongile läksid?',
  'Mida juhend ütleb? Mida sa ei teinud?',
  'Millal naaber vett nägi? Millal sina?',
], 'half');
const first23 = purpose(block('023_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kes peaks lae parandama? (Hiljem võid muuta.)',
  options: Object.entries(REPAIR).map(([id, r]) => ({ id, label: `${id} · ${r.name[0].toUpperCase()}${r.name.slice(1)}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne arvutust ja kõnet.');
const notice23 = block('023_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Enne kui** ma ära **sõitsin**, panin masina tööle. · **Pärast seda** ma kodus ei käinud.',
    '2) Ma **ei keeranud** kraani kinni. Ma **ei teadnud**, et voolik on vana.',
    '3) Helgi **pidi** külaskäigu **edasi lükkama**. Ma helistan talle **hiljemalt** täna õhtul.',
    '4) **Ärge jätke** masinat tööle! · **Ära muretse**, ma maksan.',
    'Mis sõna on lause alguses, kui räägid järjekorrast? Kuhu läheb „kinni” või „edasi”?',
  ].join('\n'),
}, 'half');
const rule23 = block('023_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Ühendverb minevikus: **keerasin kinni**, **lükkasin edasi**, **sõitsin ära**; eitus: **ei keeranud kinni**, **ei lükanud edasi**.',
    'Järjekord: **enne kui** + lause; **pärast seda** + lause; **siis**, **lõpuks**.',
    'Keeld mitmele / viisakalt: **ärge** + -ge/-ke: ärge jätke, ärge unustage. Ühele: ära jäta, ära unusta.',
    'Moodulist 4: **hiljemalt** (не позднее), **edasi lükkama** (перенести).',
    'Vene keeles: *не закрыл кран · перед тем как уехал · не оставляйте*',
  ],
}, 'half');
const mine23 = purpose(B.planning('023_d_mine', 'Minu laused.', 'Kirjuta kolm lauset Helgile: mis juhtus, mis oli sinu viga ja mida sa pakud.', ['Enne kui ma …', 'Ma ei …', 'Ära muretse, ma …'], 1),
  'Need laused kasutab õpilane vestluses Helgiga.');
const calc23 = purpose(block('023_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Kui palju maksab lae parandus?',
  instruction: `K: minu kodukindlustuse lepingus on omavastutus ${euro(REPAIR.K.base)}, pärast kahju kallineb kindlustus ${euro(REPAIR.K.extra)}. I: vaata firma SMS-i („Mida ma kodus nägin”).`,
  columns: CALC23,
  rows: [
    { label: 'K: omavastutus · I: firma töö', values: CALC23.map((id) => REPAIR[id].base), unit: '€' },
    { label: 'K: kindlustus läheb kallimaks · I: materjal', values: CALC23.map((id) => REPAIR[id].extra), unit: '€' },
  ],
  ask: [{ key: 'total', label: 'Kokku', answers: CALC23.map((id) => byBranch(ROWS23, 'total')[id]), unit: '€' }],
  unit: '',
}), 'Õpilane arvutab kaks teed; kindlustuse tingimused selguvad alles kõnes.');
const calcHelp23 = help('023_p_help', ['Liida kaks rida igas veerus.', `K: ${REPAIR.K.base} + ${REPAIR.K.extra}.`]);
const call23 = stage(purpose(teach(block('023_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista kindlustusse.',
  instruction: 'Õpetaja annab ühele teist kindlustuse kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja kindlustuses. Seejärel vahetage rollid: teine teatab, et talle sõitis parklas auto sisse.',
  roleA: 'Selgita järjekorras, mis juhtus (enne kui, siis, lõpuks), kirjelda fotot (mis laega juhtus) ja ütle ausalt oma viga. Küsi: **kas kindlustus maksab naabri lae eest**, **mis on tähtaeg**, **mida pead saatma**, **kui kaua see aega võtab**.',
  roleB: `Sa töötad kindlustusfirmas. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** naabri kahju on kindlustatud. Omavastutus ${euro(REPAIR.K.base)}; järgmisel aastal kallineb kindlustus ${euro(REPAIR.K.extra)}. Teatada tuleb **kolme päeva jooksul pärast avastamist**, hiljemalt kolmapäeval. Saata: fotod laest ja põrandast ning **torumehe akt** (torumehe visiit ${euro(PLUMBER)}, seda kindlustus ei maksa). Raha makstakse umbes **kolme nädala** pärast; enne seda ei tohi lage parandada.\n\n**Rollivahetus (parkla):** teise juhi andmed ja foto on vaja; teatada 7 päeva jooksul; omavastutus 150 €.`,
  foundPrompt: 'Mida sa teada said? (kas maksab, tähtaeg, mida saata, kui kaua)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe kindlustuse vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — страховая по карточке B. Акт сантехника (+40 €) и «нельзя ремонтировать 3 недели» — только если спросил «mida saata» / «kui kaua».'),
'Infolünk: kindlustuse tegelik hind ja aeg selguvad ainult küsides.'), 5, 30, 'Kasuta', 'explain');
const twist23 = block('023_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Helgi kirjutas.',
  lockText: 'Ava alles pärast kõnet kindlustusega.',
  from: 'Helgi',
  text: `„Mu poeg on maaler. Ta saab lae ära värvida juba järgmisel laupäeval: töö ${euro(SON.work)} pluss materjal ${euro(SON.extra)}. Ma tahaksin, et lagi oleks enne mu sünnipäeva (järgmisel pühapäeval) korras. Kas sobib?” Kumb on nüüd parem: kindlustus või Helgi poeg?`,
});
const choice23 = purpose(block('023_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Kes parandab lae?',
  instruction: 'Arvesta kõne ja uudisega.',
  options: [
    { id: 'K', label: 'K · Kindlustus' },
    { id: 'I', label: 'I · Ise: maalritööde firma' },
    { id: 'P', label: 'P · Uus võimalus (kirjuta, kes)' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: kes parandab, palju sa kokku maksad, millal lagi korras on ja mida pead Helgile ütlema.',
  minWords: 30, carry: 'veeleke', carryLabel: 'Minu otsus: lagi',
}), 'Õpilane võrdleb raha, aega ja suhet naabriga; iga põhjendatud valik on hea.');
const carry23 = carryF('023', 'Tunni 24', 'Kirjuta ka, mida Helgile ütlesid.', ['Mis juhtus? (enne kui, siis, lõpuks)', 'Kes parandab lae ja palju see maksab?', 'Millal on lagi korras?', 'Mida ma Helgile ütlesin?']);
const analyse23 = stage(purpose(block('023_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vabandus on parem?',
  instruction: 'Kaks inimest kirjutasid naabrile, kelle auto nad parklas kriimustasid. Kumb sõnum on parem ja miks?',
  options: [
    { id: '1', label: '„Vabandust, ma ei näinud teie autot. Ma ei tea, kuidas see juhtus.”' },
    { id: '2', label: '„Vabandust! Eile kell 18 sõitsin parklast välja ja kriimustasin teie auto ust. Ma ei vaadanud piisavalt peeglisse. Ma maksan paranduse eest. Kas saame homme kokku?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb vabanduse heaks? Kirjuta Helgile üks parem lause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea vabanduse osi (mis juhtus, oma viga, lahendus, järgmine samm).'), 6, 18, 'Analüüsi ja kontrolli');
const kadri23 = block('023_p_kadri', 'text', 'white', '', {
  heading: 'Uus olukord: Kadri laenatud jalgratas',
  text: `Kadri laenas sõbra jalgratta. Ta jättis selle poe ette, aga ei pannud lukku, sest läks „ainult minutiks”. Kui ta tagasi tuli, oli ratas kadunud. Mida Kadri sõbrale ütleb?\n\n*${NOTE}*`,
}, 'half');
const kadriTalk23 = purpose(teach({ ...B.speaking('023_p_kadri_talk', 'Aita Kadrit.',
  'Räägi umbes 2 minutit, ilma paberita: mis Kadriga juhtus (järjekorras), mis oli tema viga ja mida ta sõbrale pakub.',
  ['Mis juhtus?', 'Mis oli viga?', 'Mida pakkuda?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Вы — Кадри; на 60-й секунде: «Poe ees on kaamera!» — ученик добавляет шаг: спросить запись в магазине, потом полиция.'),
'Ülekanne tunnis: teine inimene, sama oskus (järjekord + oma viga + lahendus).');
const crit23 = criteria('023_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma rahata või ajata.', d2: 'Otsus on põhjendatud raha, aja ja naabri sooviga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei võrrelnud.', d2: 'Võrdlesin uut võimalust kindlustusega (raha ja aeg) ja selgitasin valikut.' },
  { name: 'Suhtlus', d0: 'Ei selgitanud, mis juhtus.', d1: 'Selgitasin, aga ei küsinud tähtaega või dokumente.', d2: 'Selgitasin järjekorras, ütlesin oma vea ja küsisin tähtaja, dokumendid ja aja.' },
  { name: 'Keel', d0: 'Mineviku vorme ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Minevik ja eitus (ei keeranud kinni), „enne kui”, keeld (ärge jätke) õigesti.' },
]);
const desk23 = answersAtHome('023_t_desk', 'Kindlustuse vastused', [
  `Naabri kahju on kindlustatud. Omavastutus ${euro(REPAIR.K.base)}, järgmisel aastal kallineb ${euro(REPAIR.K.extra)}.`,
  `Teatada kolme päeva jooksul pärast avastamist, hiljemalt kolmapäeval. Saata fotod ja torumehe akt (visiit ${euro(PLUMBER)}). Raha umbes kolme nädala pärast; enne seda lage ei parandata.`,
  `Uudis (loe pärast kõnet): Helgi poeg värvib järgmisel laupäeval, ${euro(SON.work)} + materjal ${euro(SON.extra)}. Helgi soovib, et lagi oleks enne tema sünnipäeva järgmisel pühapäeval korras.`,
  `Arvutus: ${keyLine(ROWS23, 'total')}. Pärast kõnet K koos torumehega ${euro(K_FULL)}; P ${euro(P_FULL)}.`,
  'Rollivahetus (parkla): teise juhi andmed ja foto, 7 päeva, omavastutus 150 €.',
]);
const note23 = purpose(teach(halfOf(B.writing('023_t_note', 'Kiri Helgile.',
  'Kirjuta Helgile 6–8 lauset: vabanda, selgita järjekorras, mis juhtus, ütle oma viga, mis on sinu otsus (kes parandab ja millal) ja mida sa edaspidi teed teisiti. Kasuta üht keeldu (ära …).',
  [6, 8], ['enne kui', 'ei', 'ära', 'hiljemalt'], 3)),
'Проверьте: извинение, порядок событий, своя ошибка (ei keeranud kinni), решение с суммой и датой, одно «ära …».'),
'Teise jutustuse samm: sündmused + selgitus + lahendus (W2a ettevalmistus).');
const voice23 = purpose(halfOf(B.speaking('023_t_voice', 'Häälsõnum torumehele.',
  'Salvesta 60–90-sekundiline sõnum torumehele: mis juhtus (järjekorras), mida sul on vaja (akti kindlustusele või uut voolikut) ja millal ta võiks tulla (hiljemalt …).',
  ['Mis juhtus?', 'Mida vaja?', 'Millal?'], [60, 90], 'Reedel enne kui … · Mul on vaja … · Hiljemalt …')),
'Iga haru saab vastata: ka P-haru vajab uut voolikut.');
const TEACHER_PAGE_23 = {
  goal: 'Протечка к соседке: восстановить, что случилось и в чём своя ошибка, позвонить в страховую (карточка B), учесть новость и выбрать, кто чинит.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос Хельги и «Mida ma kodus nägin» → «Mis juhtus?» → станция 5: страховая → новость → «Kes parandab lae?». Märka — подсказкой; расчёт, анализ и Кадри — дома.',
  hook: 'Без подсказки: «Kas sinu kodus on kunagi midagi katki läinud, kui sa ära olid?»',
  plan: [
    '0–7: Meenuta — шаги урока 22 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → голос Хельги, квартира, фото → «Mis juhtus?» → первый выбор.',
    '22–30: Märka — ei keeranud kinni, enne kui, ärge jätke, hiljemalt / edasi lükkama; правило по кнопке; три фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — страховая по карточке B → новость → «Kes parandab lae?» → полоса.',
    '72–80: Analüüsi — какое извинение лучше → своя фраза.',
    '80–90: Kontrolli — Кадри, ~2 минуты без бумаги → самооценка. Дом: письмо Хельги, голосовое сантехнику.',
  ],
  sources: [
    'Порядок: пт 7.30 включил машину перед отъездом, кран не закрыл → шланг сорвался → сб утром у Хельги капает → вс 20.10 увидел воду. Ошибка: ei keeranud kraani kinni / jättis masina tööle.',
    `Расчёт: ${keyLine(ROWS23, 'total')}. После звонка: K + сантехник ${euro(PLUMBER)} = ${euro(K_FULL)}, деньги через ~3 недели, до этого не ремонтировать.`,
    `Новость: сын Хельги — ${euro(SON.work)} + ${euro(SON.extra)} = ${euro(P_FULL)}, уже в субботу, до дня рождения Хельги (следующее воскресенье). K (${euro(K_FULL)}) — деньги через ~3 недели, до дня рождения не успеть; I (${euro(byBranch(ROWS23, 'total').I)}) — фирма в понедельник, дороже. Новый шланг нужен во всех ветках — на сравнение не влияет. Любое обоснованное — 2.`,
    'Кадри: сильный ответ — извиниться, сказать ошибку (ei pannud lukku), предложить заплатить или найти; после новости — запись камеры в магазине, потом полиция.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — страховая (карточка в ключе), потом смена ролей: парковка. Один на один: вы — страховая. Группа 3–4: страховая + клиент + наблюдатель отмечает «enne kui / ei …».',
  errors: [
    '«Ma ei keerasin kraani kinni» — ma ei keeranud kraani kinni.',
    '«Enne kui ma sõitsin ära, ma panin…» — Enne kui ma ära sõitsin, panin ma …',
    '«Ärge jäta» — ärge jätke (многим/вежливо), ära jäta (одному).',
    '«Hiljemalt kolmapäev» — hiljemalt kolmapäeval.',
  ],
  notes: [
    'Голос Хельги (текст): «' + HELGI_23 + '»',
    'Карточка B — в ключе у «Helista kindlustusse». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 24 „Päev, mil kõik läks valesti” — Harno W2a: interview Kadri, write her story ~100 words; final: present ====
const L24 = 'b1v7-024';
const TITLE24 = 'Päev, mil kõik läks valesti';
const STORY_WORDS = [90, 110];
const OPENINGS = {
  A: { name: 'Alustan hommikust: „Reede hommikul …”' },
  H: { name: 'Alustan kõige hullemast hetkest: „Kell kuus seisin peol ilma kingituseta …”' },
  T: { name: 'Alustan tundest: „Mõnikord tundub, et kogu maailm on sinu vastu …”' },
};

const recall24 = purpose(B.planning('024_d_recall', 'Helgi lagi.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Mis juhtus? (enne kui, siis, lõpuks)', 'Kes parandab lae ja palju see maksab?', 'Mida ma Helgile ütlesin?'], 1),
  'Õpilane jutustab tunni 23 loo peast: täna kirjutab ta sellise loo pealkirja järgi.');
const missed24 = missed('024', 23, 'Näide: enne kui ma ära sõitsin, panin pesumasina tööle ega keeranud kraani kinni. Laupäeval tilkus Helgil laest vett. Lae värvib Helgi poeg, 165 €. Palusin Helgilt vabandust ja lubasin remondi eest maksta.');
const goal24 = block('024_d_goal', 'text', 'white', '', {
  heading: 'Kadri halb päev',
  text: `Meie keelekursuse ajaleht kogub lugusid pealkirjaga „${TITLE24}”. Kadril oli eile just selline päev, aga tal ei ole aega kirjutada. Ta palub, et sina kirjutaksid tema loo (umbes 100 sõna). Sul on tema telefonist nelja pildi kirjeldused. Mis piltide vahel juhtus, teab ainult Kadri.`,
});
const pics24 = block('024_d_pics', 'text', 'white', '', {
  heading: 'Kadri telefonis: neli pilti',
  text: [
    '**7.50** · Valge pluus, suur pruun plekk. Allkiri: „Hommikukohv 😩”',
    '**8.40** · Bussipeatus, vihm, vihmavarju ei ole.',
    '**12.30** · Raamatupood, kingikott: „Marile sünnipäevaks!”',
    '**18.05** · Mari sünnipäev, tort. Kadri käed on tühjad.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const model24 = purpose(B.reading('024_d_model', 'Loe Arturi lugu.', 'Artur kirjutas samale ajalehele. Loe ja vasta.', TITLE24,
  'Eelmisel laupäeval pidin sõitma Pärnusse venna pulma. Kõigepealt ei helisenud äratus ja ma ärkasin pool tundi hiljem. Siis jooksin bussijaama, aga buss oli juba ära läinud. Järgmine buss läks alles kahe tunni pärast. Ma helistasin vennale ja ütlesin, et jään hiljaks. Vend vastas rahulikult: „Ära muretse, pidu kestab hommikuni.” Ma ostsin pileti ja istusin bussi. Ma ei saanud bussis magada. Bussis märkasin, et kingitus jäi koju! Enne kui ma pulma läksin, ostsin Pärnus bussijaama poest lilled. Lõpuks jõudsin pulma just siis, kui pruutpaar tantsis. Vend naeris ja ütles: „Peaasi, et sa tulid.” Sellest päevast õppisin ühe asja: ära kunagi jäta kingitust viimasele minutile!',
  [
    ['Mis oli Arturi plaan?', 'sõita Pärnusse venna pulma'],
    ['Mis juhtus kõigepealt? Mis siis?', 'äratus ei helisenud; siis oli buss juba ära läinud'],
    ['Mida Artur tegi, enne kui ta pulma läks?', 'ostis bussijaama poest lilled'],
    ['Mis oli kõige hullem hetk?', 'bussis märkas, et kingitus jäi koju'],
    ['Kuidas lugu lõpeb ja mida Artur õppis?', 'jõudis tantsu ajaks; ära jäta kingitust viimasele minutile'],
  ]), 'Näidisjutt: pealkiri, plaan, sündmused järjekorras, kõrgpunkt, lõpp ja õppetund (W2a ülesehitus).');
const first24 = purpose(block('024_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Kuidas sina Kadri loo alustaksid? (Hiljem võid muuta.)',
  options: Object.entries(OPENINGS).map(([id, o]) => ({ id, label: `${id} · ${o.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks just nii?', minWords: 5, carry: '',
}), 'Kirjutaja otsus: kust lugu algab; iga põhjendatud valik on hea.');
const notice24 = block('024_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia Arturi loost.',
  lines: [
    '1) Kolm sõna, mis näitavad järjekorda.',
    '2) Kaks eitavat lauset minevikus (ei …).',
    '3) Lause, mis algab „Enne kui …”. Kus on tegusõna?',
    '4) Keeld lõpus: ära …',
    'Mitu osa on Arturi loos? Mis on igas osas?',
  ].join('\n'),
}, 'half');
const rule24 = block('024_d_rule', 'hints', 'white', '', {
  title: 'Jutu plaan, kui vaja.',
  steps: [
    '**1. Algus** (1–2 lauset): millal, kus, mis plaan oli. · **2. Sündmused** (4–5 lauset): kõigepealt → siis → pärast seda → enne kui. · **3. Kõrgpunkt** (1 lause): kõige hullem hetk. · **4. Lõpp** (1–2 lauset): kuidas lõppes, mida tundsid või õppisid.',
    'Minevik: läks, jäi, tuli, nägi, sai, pidi; eitus: ei läinud, ei jäänud, ei tulnud.',
    'Pealkiri on antud: kõik peab olema selle kohta. 100 sõna ≈ 10–12 lauset.',
    'Vene keeles: *начало · события · кульминация · конец*',
  ],
}, 'half');
const mine24 = purpose(B.planning('024_d_mine', 'Minu küsimused Kadrile.', 'Mida pead Kadrilt küsima, et lugu oleks terve? Kirjuta kolm küsimust minevikus.', ['Miks …?', 'Mis juhtus pärast …?', 'Kus sa …?'], 1),
  'Need küsimused kasutab õpilane intervjuus Kadriga.');
const points24 = purpose(B.choice('024_p_points', 'Mis on puudu?',
  `Loe viis algust ja lõppu lugudest pealkirjaga „${TITLE24}”. Vali, mis on igast loost puudu.`, [
    ['„Hommikul jäin bussist maha. Siis hakkas vihma sadama. Pärast seda kaotasin võtmed.” — mis on puudu?', 'kuidas päev lõppes', 'mis järjekorras asjad juhtusid', 'mineviku vormid'],
    ['„Eile käisin mere ääres. Meri oli väga ilus. Lõpuks läksin koju.” — mis on puudu?', 'mis läks valesti (pealkiri)', 'kuidas päev lõppes', 'mineviku vormid'],
    ['„Reedel ma lähen tööle. Auto ei käivitu. Lõpuks ma jõuan tööle.” — mis on puudu?', 'mineviku vormid', 'kuidas päev lõppes', 'mis läks valesti'],
    ['„Kõigepealt kukkus telefon vette. Siis jäin rongist maha. Lõpuks naersin.” — mis on puudu?', 'millal ja kus see oli (algus)', 'kuidas päev lõppes', 'mis järjekorras asjad juhtusid'],
    ['„Esmaspäeval pidin minema intervjuule. Kõigepealt läks kohv pluusile. Siis jäi buss ära. Jõudsin hiljaks, aga nad ootasid. Mind võeti tööle!” — kas midagi on puudu?', 'ei ole midagi puudu', 'kuidas päev lõppes', 'mineviku vormid'],
  ]), 'Harno kirjutamine 2 strateegia: lool peab olema algus, sündmused järjekorras, lõpp ja see peab sobima pealkirjaga.');
const call24 = stage(purpose(teach(block('024_p_call', 'infogap', 'white', 'g_use', {
  title: 'Küsitle Kadrit.',
  instruction: 'Õpetaja annab ühele teist Kadri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Kadri. Siis vahetage rollid: räägi oma halvast päevast.',
  roleA: 'Pildid: 7.50 plekk · 8.40 vihm · 12.30 raamatupood · 18.05 tühjad käed. Küsi Kadrilt, mis juhtus **piltide vahel**: **miks** kohv pluusile läks, **mis tööl juhtus**, **mida ta pärast raamatupoodi tegi**, **kuhu kingitus jäi**. Küsi ka, **mida ta peol tundis**. Kirjuta märksõnad üles.',
  roleB: 'Sa oled Kadri. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** kohv läks pluusile, sest kass hüppas lauale. Vihmavari jäi koju, sest kiirustasid; bussipeatuses said läbimärjaks. Tööl läks arvuti katki ja aruanne kadus — pidid selle uuesti kirjutama, kuni kella viieni. Lõunal ostsid raamatupoest Marile raamatu, siis läksid kohvikusse Kaneel ja jätsid kingikoti tooli peale. Peol märkasid, et kotti ei ole. Tundsid end väga halvasti ja ütlesid Marile ausalt, mis juhtus.\n\n**Rollivahetus:** küsi partnerilt tema halva päeva kohta: millal, mis juhtus kõigepealt, mis oli kõige hullem, kuidas lõppes.',
  foundPrompt: 'Mida sa Kadrilt teada said? (kohv, töö, kingitus, tunne)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kadri vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кадри по карточке B. Отвечайте только на вопрос; если ученик не спросил «kuhu kingitus jäi?», в истории будет дыра — заметит в «Mis on puudu?».'),
'Infolünk: loo keskmine osa on ainult Kadril; ilma küsimata lugu ei saa tervik.'), 5, 30, 'Kasuta', 'present');
const twist24 = block('024_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kadri kirjutas.',
  lockText: 'Ava alles pärast intervjuud.',
  from: 'Kadri',
  text: '„Kujuta ette! Kell kaheksa õhtul tuli kohviku Kaneel omanik ise peole: ta leidis mu koti ja nägi õnnitluskaardil Mari aadressi. Mari ütles, et see oli kõige parem sünnipäev.” Kuidas nüüd lugu lõpeb?',
});
const choice24 = purpose(block('024_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Kuidas lugu algab?',
  instruction: 'Arvesta intervjuu ja uudisega. Vali algus ja kirjuta plaan.',
  options: Object.entries(OPENINGS).map(([id, o]) => ({ id, label: `${id} · ${o.name}` })),
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: miks valisid selle alguse, millised 5 sündmust tulevad loosse ja mis on lõpp.',
  minWords: 30, carry: '',
}), 'Õpilane teeb kirjutaja otsuse ja valib sündmused 100 sõna jaoks.');
const story24 = purpose(teach(B.examWriting('024_p_story', 'Kirjuta Kadri lugu.', `Kirjuta lugu ${STORY_WORDS[0]}–${STORY_WORDS[1]} sõnaga. Kirjuta kõigist neljast punktist.`, 'jutt', {
  situation: `Kirjuta lugu pealkirjaga „${TITLE24}”. Kirjuta Kadri nimel (mina-vormis) või temast (tema-vormis).`,
  points: ['millal see oli ja mis plaan oli', 'mis juhtus kõigepealt, siis ja pärast seda', 'mis oli kõige hullem hetk', 'kuidas päev lõppes ja mida Kadri tundis'],
  words: STORY_WORDS,
}), 'W2a (12 p): содержание 4 пункта, порядок и связки, минувшее время и отрицание, словарь. Проверьте, что история соответствует заголовку и есть конец (из новости).'),
'Harno kirjutamine 2 (jutt etteantud pealkirjaga): tunni lõpptoode.');
const carry24 = carryF('024', 'Tunni 25', 'Kirjuta Kadri loo plaan. Pärast kodutööd lisa üks rida oma loo kohta.', ['Algus (A, H või T)', 'Viis sündmust', 'Kõige hullem hetk ja lõpp', 'Minu oma lugu: mis juhtus?']);
const analyse24 = stage(purpose(block('024_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb lõpp on parem?',
  instruction: 'Kaks lõppu samale loole. Kumb on parem ja miks?',
  options: [
    { id: '1', label: '„Ja siis läksin koju. Lõpp.”' },
    { id: '2', label: '„Õhtul istusin kodus ja naersin. Päev läks valesti, aga sain aru, et sõbrad on tähtsamad kui kingitused.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb lõpu heaks? Kirjuta Kadri loole üks parem lõpulause.', minWords: 15, carry: '',
}), 'Õpilane näeb hea lõpu osi (tunne, õppetund, seos pealkirjaga).'), 6, 18, 'Analüüsi ja kontrolli');
const crit24 = criteria('024_p_criteria', [
  { name: 'Otsus', d0: 'Lool ei ole plaani.', d1: 'Plaan on, aga algus või lõpp puudub.', d2: 'Algus on valitud teadlikult, 4 osa on olemas, lõpp sobib pealkirjaga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Uus info on loos, aga lõpp ei sobi sellega.', d2: 'Kasutasin uut infot õiges kohas, lõpp sobib sellega ja loos on tunne.' },
  { name: 'Suhtlus', d0: 'Ei küsinud Kadrilt.', d1: 'Küsisin, aga mõni auk jäi (töö või kingitus).', d2: 'Küsisin kõik vahepealsed sündmused ja tunde.' },
  { name: 'Keel', d0: 'Mineviku vorme ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Minevik, eitus ja järjekorra sõnad õigesti; 90–110 sõna.' },
]);
const desk24 = answersAtHome('024_t_desk', 'Kadri vastused', [
  'Kohv läks pluusile, sest kass hüppas lauale. Vihmavari jäi koju, bussipeatuses sai ta läbimärjaks.',
  'Tööl läks arvuti katki ja aruanne kadus; kirjutas uuesti kella viieni.',
  'Lõunal ostis Marile raamatu, läks kohvikusse Kaneel ja jättis kingikoti tooli peale. Peol ütles Marile ausalt, mis juhtus.',
  'Uudis (loe pärast intervjuud): kell 20 tõi kohviku omanik koti peole; Mari: kõige parem sünnipäev.',
  'Arturi lugu: plaan — venna pulm; kõigepealt ei helisenud äratus; enne pulma ostis lilled; kõige hullem — kingitus jäi koju; lõpp — „Peaasi, et sa tulid.”',
]);
const own24 = purpose(teach(B.examWriting('024_t_own', 'Kirjuta oma lugu.', `Kirjuta lugu ${STORY_WORDS[0]}–${STORY_WORDS[1]} sõnaga. Kirjuta kõigist neljast punktist.`, 'jutt', {
  situation: `Kirjuta oma lugu pealkirjaga „${TITLE24}”. Lugu võib olla päris või välja mõeldud.`,
  points: ['millal ja kus see oli, mis plaan sul oli', 'mis juhtus kõigepealt, siis ja pärast seda', 'mis oli kõige hullem hetk', 'kuidas päev lõppes ja mida sa õppisid'],
  words: STORY_WORDS,
}), 'Самостоятельный W2a: по тем же 4 пунктам, без модели. Оцените по шкале 12 баллов; эту историю ученик расскажет в уроке 25.'),
'Iseseisev W2a: sama oskus, oma lugu; tund 25 algab selle looga.');
const voice24 = purpose(halfOf(B.speaking('024_t_voice', 'Häälsõnum Kadrile.',
  'Salvesta 60–90-sekundiline sõnum Kadrile: et lugu on valmis, millest see algab, mis on lõpp ja üks küsimus (kas ta on lõpuga nõus?).',
  ['Lugu valmis', 'Algus ja lõpp', 'Küsimus'], [60, 90], 'Ma alustasin … · Lõpus … · Kas sa oled nõus …?')),
'Õpilane räägib Kadrile oma loo alguse ja lõpu ning küsib, kas ta on lõpuga nõus: suuline kokkuvõte kirjutatud jutust.');
// 90–110 words need 16–20 lines on paper (PLAYBOOK step 9); the exam card's default is 13
for (const b of [story24, own24]) b.data = { ...b.data, lines: 17 };
const TEACHER_PAGE_24 = {
  goal: 'Harno W2a: рассказ по заголовку ~100 слов. Модель Артура → «Mis on puudu?» → интервью Кадри (карточка B) → новость → история Кадри в классе, своя дома.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → фото Кадри и рассказ Артура → станция 5: интервью → новость → план → рассказ (можно дома). Märka и «Mis on puudu?» — быстро устно; анализ — дома.',
  hook: 'Без подсказки: «Mis oli sinu kõige halvem päev viimasel ajal?»',
  plan: [
    '0–7: Meenuta — история урока 23 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → фото Кадри → рассказ Артура (5 вопросов) → первый выбор начала.',
    '22–30: Märka — найти в рассказе Артура порядок, отрицания, enne kui, ära; план рассказа по кнопке; три вопроса Кадри.',
    '30–42: Harjuta — «Mis on puudu?» (стратегия W2).',
    '42–72: Kasuta — интервью Кадри по карточке B → новость → «Kuidas lugu algab?» → рассказ 90–110 слов.',
    '72–80: прочитать рассказ партнёру вслух, партнёр задаёт 1 вопрос («Mis juhtus pärast …?»); Analüüsi — какой конец лучше → своя фраза.',
    '80–90: Kontrolli — самооценка, полоса. Дом: свой рассказ, голосовое Кадри.',
  ],
  sources: [
    '«Mis on puudu?»: 1 — конец; 2 — что пошло не так (не по заголовку); 3 — прошедшее время; 4 — начало (когда, где); 5 — ничего.',
    'Артур: план — свадьба брата; сначала не зазвонил будильник; конец — «Peaasi, et sa tulid».',
    'Карточка B: кот прыгнул на стол → кофе; без зонта, промокла; компьютер сломался, отчёт заново до 17; книга в подарок → кафе Kaneel → пакет на стуле; на празднике честно сказала Мари.',
    'Новость: в 20 владелец кафе принёс пакет на праздник; Мари: лучший день рождения → конец меняется на хороший.',
    'Оценка рассказа (12 б.): Ülesande täitmine · Ülesehitus ja sidusus · Sõnavara · Grammatika, по 0–3.',
  ].join('\n'),
  groups: 'Пара: A интервьюирует, B — Кадри (карточка в ключе), потом смена: свой плохой день. Один на один: вы — Кадри. Группа 3–4: Кадри + два журналиста, пишут по половине и сводят.',
  errors: [
    '«Kass hüppas laua peale ja kohv läks pluusi» — pluusile (alaleütlev).',
    '«Ta unustas kotti kohvikus» — ta jättis koti kohvikusse / kott jäi kohvikusse.',
    'Смешение времён: «Hommikul ma lähen … siis ma jäin» — всё в прошедшем.',
    '«Enne kui ma läksin peole, ma ostsin» — Enne kui ma peole läksin, ostsin ma …',
  ],
  notes: [
    'Карточка B — в ключе у «Küsitle Kadrit». Новость — после интервью.',
    'Места и события вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 25 „Ootamatu õhtu” — the module's defence: a late arrival at Mari's premiere; four skills; final: explain ====
const L25 = 'b1v7-025';
const TICKET = 18;
const PLAY = { start: '19.00', pause: '20.15', arrive: '19.40', end: '21.30' };
const EVENING = {
  P: { name: 'Ootan vaheajani ja vaatan teist vaatust', extra: 3.5, what: 'kohv fuajees' },
  K: { name: 'Lähen koju ja ostan pileti pühapäevaks', extra: 14.4, what: 'uus pilet (−20 %)' },
  O: { name: 'Ostan Marile lilled ja ootan teda lõpuni kohvikus', extra: 12, what: 'lilled' },
};
const ROWS25 = branchTable(EVENING, null, (e) => ({ extra: e.extra, total: TICKET + e.extra }));
const CALC25 = Object.keys(EVENING);
const WAIT25 = minutes(PLAY.pause) - minutes(PLAY.arrive);

const TRAIN_25 = [
  'Lugupeetud reisijad! Rong Tallinna suunas peatub tehnilise rikke tõttu Keila jaamas. Me jätkame sõitu umbes nelikümmend minutit hiljem. Palun ärge lahkuge rongist, rong võib sõitu jätkata ka varem.',
  'Tähelepanu! Täna kell kaheksateist kolmkümmend ei sõida buss number kaksteist Keilast Tallinna. Asendusbuss väljub jaama eest kell kaheksateist nelikümmend viis.',
  'Teater Valgus teatab: tänase etenduse algus on kell seitse. Hilinejad pääsevad saali alles vaheajal, kell kakskümmend viisteist. Palun lülitage telefonid välja.',
].join('\n\n');

const LISTEN25 = [
  ['Rong peatub Keilas tehnilise rikke tõttu.', true],
  ['Rong jätkab sõitu umbes 14 minuti pärast.', false],
  ['Reisijad peavad rongist lahkuma.', false],
  ['Buss number 12 sõidab täna nagu tavaliselt.', false],
  ['Asendusbuss väljub jaama eest.', true],
  [`Hilinejad pääsevad saali vaheajal kell ${PLAY.pause}.`, true],
];
const recall25 = purpose(B.planning('025_d_recall', 'Minu lugu.',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.',
  ['Kuidas Kadri lugu algas? Mis oli kõige hullem hetk?', 'Kuidas Kadri lugu lõppes?', 'Mis juhtus minu oma loos?'], 1),
  'Õpilane jutustab Kadri loo ja oma loo (tund 24) peast: mooduli kaitse algab tema enda jutustusega.');
const missed25 = missed('025', 24, 'Näide: Kadri lugu algas halvimast hetkest peol. Viis sündmust: kohv, vihm, arvuti, raamat, kohvik. Lõpp: kohviku omanik tõi koti peole. Minu lugu: jäin rongist maha ja jõudsin intervjuule hiljaks.');
const goal25 = block('025_d_goal', 'text', 'white', '', {
  heading: 'Ootamatu õhtu',
  text: `Reede õhtu. Mari mängib harrastusteatris esietendusel, algus kell ${PLAY.start}. Sinu pilet maksis ${euro(TICKET)}. Sõidad Keilast rongiga, aga kõik läheb teisiti. Kuula teateid, loe teatri reegleid, arvuta, räägi Mariga ja otsusta.`,
});
const listen25 = purpose(B.examListen('025_d_listen', 'Kuula kolme teadet.',
  'Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', TRAIN_25, LISTEN25), 'Mooduli kontroll, kuulamine (B1 lühiteated): kolm teadet loovad olukorra.');
const read25 = purpose(B.adsmatch('025_d_read', 'Loe teatri teateid.',
  'Kes peab mida lugema? Vali igale olukorrale sobiv teade (üks teade võib sobida mitmele).', [
    ['Saali reeglid', [`Hilinejad pääsevad saali ainult vaheajal (${PLAY.pause}). Ärge avage ust etenduse ajal.`]],
    ['Piletid', [`Pilet maksab ${euro(TICKET)}. Piletit saab vahetada teise etenduse vastu hiljemalt 24 tundi enne algust. Hiljem piletiraha ei tagastata. Järgmine etendus: pühapäeval kell 15, sooduskoodiga −20 %.`]],
    ['Kohvik', ['Fuajee kohvik on avatud kell 18–22. Kohv 3,50 €. Lilli müüme kohvikus, kimp 12 €.']],
  ], [
    ['Sa jõudsid teatrisse kell 19.40 ja tahad kohe saali minna.', 'A'],
    ['Sa tahad oma reedese pileti pühapäeva vastu vahetada.', 'B'],
    ['Sa tahad Marile pärast etendust midagi kinkida.', 'C'],
    ['Kadri tahab teada, kas pühapäeval on odavam.', 'B'],
    ['Sa pead ootama ja tahad vahepeal midagi juua.', 'C'],
  ]), 'Mooduli kontroll, lugemine (Harno B1 lugemine 1: teated ↔ olukorrad). NB: vahetada saab ainult 24 h enne — praegu enam mitte.');
const order25 = purpose(teach(halfOf(B.planning('025_d_order', 'Mis juhtus?',
  'Kirjuta minevikus, mis õhtul juhtus. Kasuta järjekorra sõnu ja üht eitust.',
  ['Kõigepealt …', 'Siis …', 'Enne kui ma teatrisse jõudsin, …', 'Lõpuks …', `Jõudsin kell ${PLAY.arrive}. Mitu minutit pean ootama, enne kui saali saan?`], 1)),
`Ключ: поезд встал в Кейла (поломка) → ~40 мин → приехал в театр ${PLAY.arrive} → в зал только в антракт ${PLAY.pause}: ждать ${WAIT25} мин. Нет модели: ученик пишет сам.`),
'Kaitse: õpilane loob sündmuste järjekorra ise, ilma näiteta.');
const FIX25 = [
  ['Reede õhtul ei tulid rong õigel ajal Tallinnasse.', 'Reede õhtul ei tulnud rong õigel ajal Tallinnasse.'],
  ['Enne etendust ostin ma fuajees Marile ilusad lilled.', 'Enne etendust ostsin ma fuajees Marile ilusad lilled.'],
  ['Rong seisis Keilas, pärast see sõitsime edasi Tallinnasse.', 'Rong seisis Keilas, pärast seda sõitsime edasi Tallinnasse.'],
  ['Ärge avama saali ust, kui etendus juba käib!', 'Ärge avage saali ust, kui etendus juba käib!'],
  ['Mari, ära muretsege, ma tulen vaheajal saali!', 'Mari, ära muretse, ma tulen vaheajal saali!'],
];
const fix25 = purpose(teach(B.errorfix('025_d_fix', 'Paranda viga.', 'Igas lauses on üks viga. Kirjuta lause õigesti. Kontrolli: minevik, eitus, järjekorra sõna, keeld.', FIX25),
  'Самопроверка оси модуля перед защитой: ei + -nud, ostsin, pärast seda, ärge + -ge, ära + 2-е лицо ед. ч. Если ошибается — правило из урока 21 устно.'),
'Mooduli grammatikatelg: õpilane leiab ise vead, mida kaitses ja kodusel jutul vältida.');
const first25 = purpose(block('025_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Mida sa teed? (Hiljem võid muuta.)',
  options: Object.entries(EVENING).map(([id, e]) => ({ id, label: `${id} · ${e.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne arvutust ja kõnet.');
const calc25 = purpose(block('025_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Palju õhtu maksab?',
  instruction: `Pilet (${euro(TICKET)}) on juba makstud ja raha tagasi ei saa. Leia teatri teadetest lisakulu ja arvuta, palju õhtu kokku maksab.`,
  columns: CALC25,
  rows: [
    { label: 'Pilet', values: CALC25.map(() => TICKET), unit: '€' },
  ],
  ask: [
    { key: 'extra', label: 'Lisakulu', answers: CALC25.map((id) => EVENING[id].extra), unit: '€' },
    { key: 'total', label: 'Kokku', answers: CALC25.map((id) => byBranch(ROWS25, 'total')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane arvutab kolm teed; tähtis info Mari kohta selgub alles kõnes.');
const calcHelp25 = help('025_p_help', ['P: kohv fuajees. K: uus pilet pühapäevaks, sooduskoodiga. O: lillekimp.', 'Kokku = pilet + lisakulu.']);
const call25 = stage(purpose(teach(block('025_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Marile vaheajal.',
  instruction: 'Kõne 3–4 minutit. Õpetaja annab ühele teist Mari kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja Mari. Seejärel vahetage rollid: teine ei jõudnud sõbra sünnipäevale.',
  roleA: `Vaheaeg, kell ${PLAY.pause}. Vabanda ja selgita järjekorras, mis juhtus. Küsi: **kas ta on pahane**, **mis on teises vaatuses**, **kas ta mängib ka pühapäeval**, **mida ta pärast etendust teeb**. Paku midagi (Kas me võiksime …?).`,
  roleB: `Sa oled Mari. Ütle ainult seda, mida küsitakse.\n\n**Kaart B:** sa nägid tühja tooli ja olid natuke kurb, aga mitte pahane. **Sinu suur monoloog on teises vaatuses.** Sa mängid seda rolli ainult täna, sest asendad haiget näitlejat: **pühapäeval mängib rolli tema ise**. Pärast etendust, kell ${PLAY.end}, lähevad näitlejad fuajee kohvikusse; sa tahaksid, et sõber tuleb ka.\n\n**Rollivahetus (sünnipäev):** sõber on pisut pahane, aga kook on veel alles; pidu kestab kella 23-ni.`,
  foundPrompt: 'Mida sa Marilt teada said? (tunne, teine vaatus, pühapäev, pärast etendust)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Mari vastuseid töölehelt „Kodus”.',
}), 'Мини-S2 (Harno): ученик объясняет опоздание по порядку и уточняет. «Monoloog teises vaatuses» и «pühapäeval mängib teine» — только если спросил.'),
'Infolünk: Mari olukord selgub ainult küsides ja muudab valikut.'), 5, 30, 'Kasuta', 'explain');
const twist25 = block('025_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Mari kirjutas.',
  lockText: 'Ava alles pärast kõnet Mariga.',
  from: 'Mari',
  text: '„Pühapäev on välja müüdud! Aga mul on palve: meie teatri leht kogub publiku lugusid pealkirjaga „Ootamatu õhtu”. Kas sa kirjutaksid oma loo? Umbes 100 sõna, hiljemalt esmaspäeval.” Mis on nüüd sinu otsus?',
});
const choice25 = purpose(block('025_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu otsus.',
  instruction: 'Arvesta kõne ja uudisega. Mida sa teed?',
  options: [...Object.entries(EVENING).map(([id, e]) => ({ id, label: `${id} · ${e.name}` })), { id: 'U', label: 'U · Minu uus plaan (kirjuta all)' }],
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida teed, palju see maksab, miks see Marile sobib ja mida sa järgmine kord teisiti teed.',
  minWords: 30, carry: 'teater', carryLabel: 'Minu otsus: teater',
}), 'Õpilane otsustab raha, aja ja Mari vajaduste järgi; kõne ja uudis muudavad K-haru.');
const carry25 = carry('025', 'Mooduli 6', 'Kirjuta ka, mida Marile lubasid.');
const defence25 = stage(purpose(teach({ ...B.speaking('025_p_defence', 'Kaitse oma otsust.',
  'Räägi 2–4 minutit, ilma paberita: mis õhtul juhtus (järjekorras), mida sa otsustasid, palju see maksis ja miks. Siis vasta õpetaja kahele küsimusele.',
  ['Mis juhtus?', 'Mida otsustasin ja miks?', 'Mida teen järgmine kord teisiti?'], [120, 240]), inLesson: true },
'Защита (Harno: kirjeldab, jutustab, põhjendab). Два вопроса экзаменатора: «Mida sa teed järgmine kord teisiti, kui rong hilineb?» и «Miks sa ei valinud …?». Проверьте ≥ 2 элемента прежних модулей: võiksime (м4), hiljemalt (м4), kaebus/selgitus (м3).'),
'Mooduli kaitse: õpilane jutustab ja põhjendab suuliselt uues olukorras.'), 6, 18, 'Analüüsi ja kontrolli');
const crit25 = criteria('025_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Otsus on, aga ilma rahata või põhjuseta.', d2: 'Otsus on põhjendatud raha, aja ja Mari vajadustega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud Mari info ega uue infoga.', d1: 'Arvestasin ühega neist.', d2: 'Arvestasin Mari info ja uue infoga ning selgitasin, mida see minu otsusele tähendab.' },
  { name: 'Suhtlus', d0: 'Ei selgitanud Marile.', d1: 'Vabandasin, aga ei küsinud või ei pakkunud midagi.', d2: 'Vabandasin, selgitasin järjekorras, küsisin ja pakkusin (võiksime).' },
  { name: 'Keel', d0: 'Mineviku vorme ei ole.', d1: 'Mõned vormid on õiged.', d2: 'Minevik, eitus, järjekorra sõnad ja keeld õigesti; vähemalt 2 mooduli 3–4 väljendit.' },
]);
const desk25 = answersAtHome('025_t_desk', 'Mari vastused ja võtmed', [
  'Mari oli natuke kurb, aga mitte pahane. Tema suur monoloog on teises vaatuses. Ta mängib seda rolli ainult täna (asendab haiget näitlejat), pühapäeval mängib rolli teine näitleja. Pärast etendust lähevad näitlejad fuajee kohvikusse.',
  'Uudis (loe pärast kõnet): pühapäev on välja müüdud; Mari palub lugu „Ootamatu õhtu”, ~100 sõna, hiljemalt esmaspäeval.',
  `Lisakulu: ${keyLine(ROWS25, 'extra')}. Kokku: ${keyLine(ROWS25, 'total')}. Ootamine (${PLAY.arrive} → ${PLAY.pause}): ${WAIT25} minutit.`,
  `Paranda viga: ${FIX25.map(([, right]) => right).join(' · ')}`,
  `Kuulamine: ${LISTEN25.map(([, ok]) => (ok ? 'õige' : 'vale')).join(' · ')}.`,
  'Lugemine: A · B · C · B · C.',
  'Rollivahetus (sünnipäev): sõber on pisut pahane, kook on alles, pidu kuni kella 23-ni.',
]);
const story25 = purpose(teach(B.examWriting('025_t_story', 'Kirjuta lugu teatri lehele.', `Kirjuta lugu ${STORY_WORDS[0]}–${STORY_WORDS[1]} sõnaga. Kirjuta kõigist neljast punktist.`, 'jutt', {
  situation: 'Mari teatri leht kogub publiku lugusid pealkirjaga „Ootamatu õhtu”. Kirjuta oma reedese õhtu lugu.',
  points: ['mis plaan sul oli', 'mis juhtus teel (järjekorras)', 'mida sa teatris tegid ja otsustasid', 'kuidas õhtu lõppes ja mida sa tundsid'],
  words: STORY_WORDS,
}), 'Mooduli kontroll, kirjutamine (W2a, 12 б.): без модели. Оцените по шкале; сравните с рассказом урока 24.'),
'Mooduli kontroll, kirjutamine: jutt etteantud pealkirjaga.');
const voice25 = purpose(halfOf(B.speaking('025_t_voice', 'Häälsõnum Kadrile.',
  'Salvesta 60–90-sekundiline sõnum Kadrile: mis reede õhtul juhtus, mida sa otsustasid ja üks nõuanne (ära …), kui ta läheb teatrisse.',
  ['Mis juhtus?', 'Otsus', 'Nõuanne'], [60, 90], 'Kõigepealt … · Lõpuks … · Ära …')),
'Õpilane jutustab Kadrile reede õhtu järjekorras ja annab ühe keelu kujul nõuande: mooduli kordamine suuliselt.');
story25.data = { ...story25.data, lines: 17 };
const TEACHER_PAGE_25 = {
  goal: 'Защита модуля 5 без модели: опоздание на премьеру Мари — аудирование, чтение, расчёт, звонок Мари (карточка B), новость, решение, защита; дома рассказ W2a.',
  core: [2, 5, 6], alt: 4,
  short: 'Если 45 минут: Meenuta → аудирование → «Mis juhtus?» → станция 5: звонок Мари → новость → решение → защита 2 минуты. Чтение и расчёт — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi kuhugi tähtsasse kohta hiljaks jäänud?»',
  plan: [
    '0–7: Meenuta — история Кадри и свой рассказ урока 24 по памяти, потом сверка с полосой.',
    '7–22: Avasta — цель → аудирование (3 объявления) → чтение (правила театра) → «Mis juhtus?» → первый выбор.',
    '22–30: Märka — «Paranda viga» (5 фраз: ei + -nud, ostsin, pärast seda, ärge avage, ära muretse).',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок Мари по карточке B → новость → «Minu otsus» → полоса.',
    '72–90: Analüüsi ja kontrolli — защита 2–4 минуты + 2 вопроса → самооценка. Дом: рассказ «Ootamatu õhtu», голосовое Кадри.',
  ],
  sources: [
    `Аудирование (õige/vale): ${LISTEN25.map(([, ok]) => (ok ? 'õige' : 'vale')).join(' · ')} (поломка; ~40 мин, не 14; не выходить; автобус 12 не идёт; замена от вокзала; в зал в антракт ${PLAY.pause}).`,
    'Чтение: A · B · C · B · C. Обменять билет нельзя (меньше 24 ч) → в K нужен новый билет.',
    `Расчёт: ${keyLine(ROWS25, 'total')}; ожидание ${PLAY.arrive} → ${PLAY.pause} = ${WAIT25} мин.`,
    `Paranda viga: ${FIX25.map(([, right]) => right).join(' · ')}`,
    'Карточка B: монолог Мари во 2-м акте (P хорошо); Мари играет только сегодня (заменяет больную актрису), в воскресенье роль играет другая — K теряет смысл, только если спросил; после спектакля кафе с актёрами (O подходит).',
    'Новость: воскресенье распродано → K невозможно. Кто выбрал K: новый план (P или O, либо U — «иду домой без нового билета, пишу Мари») — полные баллы в «Uus info», если объяснил. Просьба написать рассказ → дом. Хорошо: P или O с объяснением.',
  ].join('\n'),
  groups: 'Пара: A звонит, B — Мари (карточка в ключе), потом смена ролей: день рождения. Один на один: вы — Мари и экзаменатор. Группа 3–4: Мари + звонящий + наблюдатель отмечает прошедшее время.',
  errors: [
    '«Rong seisas 40 minutit Keilas jaamas» — rong seisis 40 minutit Keila jaamas.',
    '«Ma ei jõudsin» — ma ei jõudnud.',
    '«Ärge avage ust» — правильно (вежливо/многим); одному: ära ava ust.',
    '«Ma ostin lilled» — ma ostsin lilled.',
  ],
  notes: [
    'Объявления (текст): «' + TRAIN_25.replace(/\n\n/g, ' / ') + '»',
    'Карточка B — в ключе у «Helista Marile vaheajal». Новость — после звонка.',
    'Места, цены и время вымышлены.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-05',
  course: 'b1v7',
  title: 'Mis juhtus?',
  level: 'B1',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Mis juhtus? Pane sündmused järjekorda.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, selgita ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Jutt, kiri ja häälsõnum.' },
  },
};

export const LESSONS = {
  [L21]: {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Ma jäin hiljaks',
    canDo: 'Ma selgitan järjekorras, miks ma hiljaks jäin (kõigepealt, siis, lõpuks; ei tulnud, jäi ära), küsin, mida pean tegema, ja valin uue aja, mis sobib ka tööga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu hommik: telefon, kliiniku sõnum ja järjekord.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, räägi registratuuriga ja vali uus aeg.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Marile ja häälsõnum ülemusele.' },
    },
    teacherPage: TEACHER_PAGE_21,
    discover: [
      stage(recall21, 1, 7, 'Meenuta'), missed21,
      stage(goal21, 2, 15, 'Avasta'), phone21, clinic21, order21, orderHelp21, first21,
      stage(notice21, 3, 8, 'Märka'), rule21, mine21,
    ],
    practice: [stage(calc21, 4, 12, 'Harjuta'), calcHelp21, call21, twist21, choice21, carry21, analyse21, oleg21, olegTalk21, crit21],
    transfer: [desk21, mari21, reply21, voice21, vocab('021_t_vocab', 'hiljaks jääma, hilinema, ära jääma, registratuur, visiit, tasu, äratus, ärkama, jõudma, ummik, kõigepealt, siis, pärast seda, lõpuks, ärge hilinege', ['hiljemalt', 'edasi lükkama', 'tagasi helistama']), harjuta('021_t_harjuta', 'lihtminevik eituses (ei tulnud, ei läinud) ja järjekorra sõnad')],
  },
  [L22]: {
    noGames: true,
    title: 'Kadunud kott',
    canDo: 'Ma leian faktidest, kus asi kaduma läks, kirjeldan seda leiubüroos täpselt (millal, kus, mis), küsin, kuidas selle kätte saan, ja panen oma sammud järjekorda.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu õhtu telefonis: kuhu kott jäi?' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista leiubüroosse ja pane sammud järjekorda.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kaotusteade ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_22,
    discover: [
      stage(recall22, 1, 7, 'Meenuta'), missed22,
      stage(goal22, 2, 15, 'Avasta'), trail22, photo22, order22, orderHelp22, first22,
      stage(notice22, 3, 8, 'Märka'), rule22, mine22,
    ],
    practice: [stage(calc22, 4, 12, 'Harjuta'), calcHelp22, call22, twist22, choice22, carry22, analyse22, helgi22, helgiTalk22, crit22],
    transfer: [desk22, post22, voice22, vocab('022_t_vocab', 'kaotama, kadunud, leiubüroo, seljakott, rahakott, pangakaart, blokeerima, volikiri, dokument, kirjeldama, panin, nägin, võtsin, enne kui, ärge muretsege', ['kõigepealt', 'lõpuks', 'ära jääma']), harjuta('022_t_harjuta', 'ebareeglipärane minevik (panin, nägin, võtsin) ja „enne kui”')],
  },
  [L23]: {
    noGames: true,
    title: 'Vesi naabri laes',
    canDo: 'Ma selgitan naabrile ja kindlustusele järjekorras, mis juhtus ja mis oli minu viga, küsin tähtaja ja dokumendid ning otsustan, kes kahju parandab.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Helgi sõnum, minu korter ja minu viga.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista kindlustusse ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Helgile ja häälsõnum torumehele.' },
    },
    teacherPage: TEACHER_PAGE_23,
    discover: [
      stage(recall23, 1, 7, 'Meenuta'), missed23,
      stage(goal23, 2, 15, 'Avasta'), helgi23, flat23, photo23, order23, orderHelp23, first23,
      stage(notice23, 3, 8, 'Märka'), rule23, mine23,
    ],
    practice: [stage(calc23, 4, 12, 'Harjuta'), calcHelp23, call23, twist23, choice23, carry23, analyse23, kadri23, kadriTalk23, crit23],
    transfer: [desk23, note23, voice23, vocab('023_t_vocab', 'veeleke, lagi, tilkuma, pesumasin, voolik, kraan, kinni keerama, kindlustus, omavastutus, kahju, torumees, akt, vabandama, ärge jätke', ['enne kui', 'hiljemalt', 'edasi lükkama']), harjuta('023_t_harjuta', 'ühendverbid minevikus (keerasin kinni, ei keeranud kinni) ja keeld (ära jäta, ärge jätke)')],
  },
  [L24]: {
    noGames: true,
    title: 'Päev, mil kõik läks valesti',
    canDo: 'Ma küsin inimeselt puuduvate sündmuste kohta, panen loo plaani (algus, sündmused, kõrgpunkt, lõpp) ja kirjutan pealkirja järgi umbes 100-sõnalise jutu minevikus.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kadri pildid, Arturi lugu ja jutu osad.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Küsitle Kadrit, vali algus ja kirjuta lugu.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Minu oma lugu ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_24,
    discover: [
      stage(recall24, 1, 7, 'Meenuta'), missed24,
      stage(goal24, 2, 15, 'Avasta'), pics24, model24, first24,
      stage(notice24, 3, 8, 'Märka'), rule24, mine24,
    ],
    practice: [stage(points24, 4, 12, 'Harjuta'), call24, twist24, choice24, story24, carry24, analyse24, crit24],
    transfer: [desk24, own24, voice24, vocab('024_t_vocab', 'jutt, pealkiri, algus, sündmus, kõrgpunkt, lõpp, juhtuma, märkama, jätma, tundma, õppima, läbimärg, õnnitluskaart', ['blokeerima', 'kinni keerama', 'vabandama']), harjuta('024_t_harjuta', 'jutu sõnad ja minevik (läks, jäi, tuli, nägi)')],
  },
  [L25]: {
    noGames: true,
    title: 'Ootamatu õhtu',
    canDo: 'Ma saan teadetest aru, selgitan oma hilinemist järjekorras, küsin ja pakun lahendust, otsustan raha ja aja järgi, kaitsen otsust suuliselt ja kirjutan sellest jutu.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Teated, teatri reeglid ja minu õhtu.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista Marile, otsusta ja kaitse.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Jutt teatri lehele ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_25,
    discover: [
      stage(recall25, 1, 7, 'Meenuta'), missed25,
      stage(goal25, 2, 15, 'Avasta'), listen25, read25, order25, halfOf(first25),
      stage(fix25, 3, 8, 'Märka'),
    ],
    practice: [stage(calc25, 4, 12, 'Harjuta'), calcHelp25, call25, twist25, choice25, carry25, defence25, crit25],
    transfer: [desk25, story25, voice25, vocab('025_t_vocab', 'etendus, esietendus, vaheaeg, vaatus, hilineja, asendusbuss, tehniline rike, välja müüdud, publik, lillekimp, fuajee', ['pealkiri', 'kõrgpunkt', 'võiksime']), harjuta('025_t_harjuta', 'mooduli 5 sõnad ja vormid')],
  },
};

// the teacher's answer key: why each answer is right (numbers from v7Keys, never typed by hand)
export const EXPLAIN = {
  '021_p_calc': [
    `Hilinemine = ootamine + teel − ${minutes(APPT) - minutes(BUS.planned)} min (${BUS.planned} kuni ${APPT}); tasu ${euro(FEE)} ainult üle ${LIMIT} minuti.`,
    `Hilinen: ${keyLine(ROWS21, 'late', { format: (m) => `${m} min` })}. Kokku: ${keyLine(ROWS21, 'total')}.`,
  ],
  '022_p_calc': [
    `Võtmed = ${BAG.keys} × ${euro(BAG.keyPrice)} ainult siis, kui kotti ei leita; kokku = kõik read + võtmed.`,
    `Võtmed: ${keyLine(ROWS22, 'keys')}. Kokku: ${keyLine(ROWS22, 'total')}.`,
  ],
  '023_p_calc': [
    'Kokku = kaks rida kokku.',
    `Kokku: ${keyLine(ROWS23, 'total')}. Pärast kõnet K + torumees ${euro(PLUMBER)} = ${euro(K_FULL)}.`,
  ],
  '025_p_calc': [
    'Lisakulu teatri teadetest (kohv, uus pilet −20 %, lillekimp); kokku = pilet + lisakulu (pilet on makstud).',
    `Lisakulu: ${keyLine(ROWS25, 'extra')}. Kokku: ${keyLine(ROWS25, 'total')}.`,
  ],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check)
finishV7(LESSONS);
