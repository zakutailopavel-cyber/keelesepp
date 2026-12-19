// „B2 V7 pilot · B1 → B2” module 2 „Paindlik tööaeg” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B2_COURSE_MAP.md row 2: majandus, igapäevaelu; läbirääkimised — huvid, pakkumine, piir).
// Form: ONE MINI-STORY (map §6). The learner works in the customer service of a (fictional) firm „Kodukiir”; from
// 1 February the phone line is open until 20.00 and everybody gets late shifts — but the learner attends an evening
// course on Tuesdays and Thursdays. The learner is the hero: separates positions from interests (006), makes an offer
// (007), finds the own limit and the fallback (008), deals with the team's fairness (009) and defends a joint team
// schedule in a Harno S2 discussion + W1 letter to the team lead (010).
// 6 Uus graafik → 7 Pakkumine juhile → 8 Kus on minu piir? → 9 Kokkulepe ja tiim → 10 Kaitse: tiimi ühine graafik.
// Grammar axis of the module: the conditional mood (tingiv kõneviis) — polite wishes (tahaksin, saaksite) 006, offers
// and conditions (kui ma saaksin …, teeksin …) 007, the past conditional (oleksin nõustunud, oleks pidanud) 008–009,
// „Paranda ise” 010. Harno B2 formats in lessons 1–4: L2 (006, interview twice, 5 MC), R4 (007, sentence bank +1),
// L4 (008, talk show with three speakers, true/false). Defence 010: S2 joint team schedule + W1 letter to Kristi.
// The negotiation LIMIT of this module (008_p_carry „Minu piir”, the fallback „veebirühm 90 €”) returns in module 12
// (läbirääkimised linnaga): keep the strip.
// All firms, people, sums and rules are invented learning material („Õppematerjal”).
//
// Cast (voices TartuNLP Neurokõne): Kristi — team lead (vesta), Rasmus — colleague, skeptic (albert; card B only),
// Jaan — radio host (meelis, exam listening), Liina — friend in Tartu (newcase only). One-off for this module:
// Kaia — colleague, university student (text only), Toomas — colleague, children's football coach (tambet, 009),
// Katrin Lepp — HR consultant (L2), Merle Kask — union representative and Andres Mets — small business owner (L4),
// Piret Saar — researcher (module-end L2).
//
// Five lessons' links (PLAYBOOK step 1):
// | Tund | Input from the previous lesson | Where the learner creates the fact | Closed info (card B / news) | Output to the next | Used in the next |
// | 006 | module 1 carry strip (ettepanek) | 006_d_people (seisukoht ↔ huvi), 006_p_count | Rasmus card B (006_p_rasmus): late not on Mon/Wed only; news 006_p_twist: Kaia wants Tue/Thu late | 006_p_choice + 006_p_carry (my interest, who fits, what to ask Kristi) | 007_d_recall, 007_d_known |
// | 007 | 006 choice; all known wishes repeated in 007_d_known | 007_p_calc (three offers), 007_p_offer | Kristi card B (007_p_kristi): ≥ 4 lates each, in writing by 20.01, trial Feb–Apr; news 007_p_twist: Rasmus only Feb–Mar | 007_p_carry (offer, partner, period, Kristi's conditions) | 008_d_recall |
// | 008 | offer + Rasmus Feb–Mar | 008_p_calc (fallbacks April–May = my limit) | Rasmus card B (008_p_rasmus): April if I take his Fridays, May never; news 008_p_twist: Thursday lessons recorded | 008_p_final + 008_p_carry (agreement, LIMIT → module 12) | 009_d_recall |
// | 009 | agreement | 009_p_count (problem days of the team) | Toomas card B (009_p_toomas): Fri 17.00, ≤ 6 lates, fixed rotation; news 009_p_twist: the team makes the March schedule, 4–6 lates each | 009_p_how + 009_p_carry | 010_d_recall |
// | 010 | how to make the schedule | 010_p_grid (joint schedule) | argument cards A/B (010_p_s2); news 010_p_twist: one late shift on Fridays from March | 010_p_carry (module summary) | module 3; limit → module 12 |
// Decisions and branches (PLAYBOOK 1.2–1.3, 1.9): every id leads to a doable task in the next lesson.
// | Decision (block) | A | B | C | D | Missed lesson (default) |
// | 006_p_choice | exception → 007_p_calc A shows it breaks Kristi's minimum (007_p_kristi card B) | swap with Rasmus → 007_p_calc B | a colleague (Kaia) → 007_p_calc C | ask Kristi first → 007_p_kristi | 007_d_nolesson + 007_d_known: all wishes and the draft |
// | 007_p_offer | swap as long as Rasmus can → 008_p_calc (fallback April–May) | offer him more → 008_p_rasmus card B (his Fridays) | Kaia + Kristi → 008_p_calc column 3 | weigh the fallback first → 008_p_calc | 008_d_nolesson: Kristi's conditions + Rasmus Feb–Mar |
// | 008_p_final | swap on his terms + fallback → 009_t_reply | swap Feb–Mar + online group | swap + Kaia + unpaid hours | refuse, ask Kristi → 009_p_toomas, 009_p_count (draft column) | 009_d_nolesson: swap + online group + limit |
// | 009_p_how | fixed rotation → 010_p_s2 card A | wishes → 010_p_s2 card B | pair swaps → 010_p_s2 (own argument) | discuss at a meeting → 010_p_s2 is that meeting | 010_d_nolesson: all wishes + Kristi's rules |
// | 010_p_final | rotation | wishes | mix | — (3 options) | — (module end); every branch writes 010_t_letter |
// Learners without a swap (008 C/D) count the problem days in 009_p_count from the draft column; nothing in 009–010
// needs a swap to be done.
import { B, teach } from '../blocks.js';
import { sum, euro, estDate, branchTable, keyLine, calcRows, byBranch, hours, between } from '../v7Keys.js';

const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, minutes, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes, ...(final ? { final } : {}) } } };
}
const voice = (lesson, file, seconds) => ({ src: `/audio/${lesson}/${file}`, seconds });
const half = (b) => ({ ...b, width: 'half', span: 6 });
const criteria = (id, rows) => purpose(block(id, 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: rows,
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');
const vocab = (id, words, review) => block(id, 'vocab', 'cream', 'g_vocab', { title: `Tunni sõnad. Kordamiseks: ${review.join(', ')}.`, words, columns: '2', review }, 'half');
const harjuta = (id, what) => block(id, 'tip', 'white', '', { title: 'Harjuta 10 minutit.', text: `Ava „Harjuta”: tänased sõnad ja ${what}. Harjutus kordab ainult seda, mida tunnis tegid.` });
const help = (id, steps) => block(id, 'hints', 'white', '', { title: 'Abi, kui vaja.', steps });
const answersAtHome = (id, title, steps) => block(id, 'hints', 'white', '', { title: `${title} (iseseisvaks õppimiseks ja kontrolliks).`, printSteps: true, steps });
const carry = (lesson, next, hint, fields) => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`, fields, 2),
'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const NOTE = 'Õppematerjal: firma, inimesed, summad ja reeglid on välja mõeldud.';

// ==== the case: one source of numbers for all five lessons (PLAYBOOK step 1.5) ======================================
const FIRM = 'Kodukiir';
const EARLY = { from: '8.00', to: '16.00' };
const LATE = { from: '12.00', to: '20.00' };
const BONUS_PER_HOUR = 2; // õhtulisa 18.00–20.00
const BONUS_HOURS = hours(between('18.00', LATE.to)); // 2
const BONUS = BONUS_PER_HOUR * BONUS_HOURS; // 4 € per late shift
const LATES_EACH = 5; // in two weeks (Kristi's e-mail)
const KRISTI_MIN = 4; // card B 007: nobody below 4 late shifts in two weeks
const TEAM_MAX = 6; // twist 009: 4–6 late shifts in two weeks
const WAGE = 12; // € per hour
const LEAVE = '17.00'; // on a course day the learner must leave at 17.00 (course 18.00, the ride 40 min)
const LEAVE_HOURS = hours(between(LEAVE, LATE.to)); // 3 unpaid hours when leaving a late shift early
const ONLINE_FEE = 90; // moving to the course's online group (recordings)
const COURSE = { from: '2027-01-12', to: '2027-05-25', start: '18.00', end: '21.00', price: 480 };
const MAIL_DATE = '2027-01-05';
const ASK_BY = '2027-01-20';
const START = '2027-02-01';
const MARCH_BY = '2027-02-20';
if (BONUS !== 4 || LEAVE_HOURS !== 3) throw new Error('module02: shift numbers changed — fix the texts');

const DAYS5 = ['E', 'T', 'K', 'N', 'R'];
const DAY_NAME = { E: 'esmaspäev', T: 'teisipäev', K: 'kolmapäev', N: 'neljapäev', R: 'reede' };
const PEOPLE = {
  sina: { name: 'Sina', noLate: ['T', 'N'], noEarly: [] },
  rasmus: { name: 'Rasmus', noLate: ['E', 'K'], noEarly: [] },
  kaia: { name: 'Kaia', noLate: [], noEarly: ['T', 'N'] },
  toomas: { name: 'Toomas', noLate: ['R'], noEarly: [] },
};
const IDS = Object.keys(PEOPLE);
const SLOTS = [1, 2].flatMap((w) => DAYS5.map((d) => `${w}${d}`));
function checkPlan(p, label, perDay = () => 2) {
  for (const s of SLOTS) {
    const who = p[s] || [];
    if (who.length !== perDay(s) || new Set(who).size !== who.length || who.some((x) => !PEOPLE[x])) throw new Error(`module02: ${label} ${s} is wrong`);
  }
  return p;
}
const lates = (p, who) => SLOTS.filter((s) => p[s].includes(who)).length;
const latesOn = (p, who, days) => SLOTS.filter((s) => days.includes(s[1]) && p[s].includes(who)).length;
const conflicts = (p, who) => SLOTS.filter((s) => {
  const late = p[s].includes(who);
  return (late && PEOPLE[who].noLate.includes(s[1])) || (!late && PEOPLE[who].noEarly.includes(s[1]));
}).length;
function move(p, moves) {
  const q = Object.fromEntries(SLOTS.map((s) => [s, [...p[s]]]));
  for (const [slot, from, to] of moves) {
    const i = q[slot].indexOf(from);
    if (i < 0 || q[slot].includes(to)) throw new Error(`module02: move ${slot} ${from} → ${to} is impossible`);
    q[slot][i] = to;
  }
  return q;
}
// Kristi's draft: who is on the LATE shift; the other two are on the early shift
const DRAFT = checkPlan({
  '1E': ['rasmus', 'sina'], '1T': ['sina', 'toomas'], '1K': ['rasmus', 'kaia'], '1N': ['sina', 'kaia'], '1R': ['rasmus', 'toomas'],
  '2E': ['rasmus', 'toomas'], '2T': ['sina', 'kaia'], '2K': ['rasmus', 'toomas'], '2N': ['kaia', 'toomas'], '2R': ['sina', 'kaia'],
}, 'draft');
// the three offers of lesson 007 (A: an exception, B: a day-for-day swap with Rasmus, C: Kaia takes what she can)
const OFFERS = {
  A: { label: 'A · Erand', give: [['1T', 'sina', 'rasmus'], ['1N', 'sina', 'rasmus'], ['2T', 'sina', 'toomas']], get: [] },
  B: { label: 'B · Vahetus Rasmusega', give: [['1T', 'sina', 'rasmus'], ['1N', 'sina', 'rasmus'], ['2T', 'sina', 'rasmus']], get: [['1K', 'rasmus', 'sina'], ['2E', 'rasmus', 'sina'], ['2K', 'rasmus', 'sina']] },
  C: { label: 'C · Kaia võtab üle', give: [['1T', 'sina', 'kaia']], get: [] },
};
const PLANS = Object.fromEntries(Object.entries(OFFERS).map(([id, o]) => [id, checkPlan(move(DRAFT, [...o.give, ...o.get]), id)]));
const ROWS7 = branchTable(OFFERS, null, (o, _s, { branch }) => ({
  before: lates(DRAFT, 'sina'), tn: latesOn(DRAFT, 'sina', ['T', 'N']), give: o.give.length, get: o.get.length,
  after: lates(PLANS[branch], 'sina'), left: conflicts(PLANS[branch], 'sina'), others: o.give.length - o.get.length,
}));
ROWS7.forEach((r) => { if (r.after !== r.before - r.give + r.get) throw new Error('module02: 007 sums do not add up'); });
const SWAP = PLANS.B;
// a team plan without any problem day (the key example of 010) and the same after the news (one late shift on Fridays)
const TEAM = checkPlan({
  '1E': ['sina', 'toomas'], '1T': ['kaia', 'rasmus'], '1K': ['sina', 'toomas'], '1N': ['kaia', 'rasmus'], '1R': ['sina', 'rasmus'],
  '2E': ['sina', 'toomas'], '2T': ['kaia', 'toomas'], '2K': ['sina', 'toomas'], '2N': ['kaia', 'rasmus'], '2R': ['kaia', 'rasmus'],
}, 'team');
const TEAM_FRI = checkPlan({ ...TEAM, '1R': ['rasmus'], '2R': ['kaia'] }, 'team after the news', (s) => (s[1] === 'R' ? 1 : 2));
IDS.forEach((id) => {
  if (conflicts(TEAM, id) || conflicts(TEAM_FRI, id) || lates(TEAM, id) !== LATES_EACH) throw new Error(`module02: team plan wrong for ${id}`);
  if (lates(TEAM_FRI, id) < KRISTI_MIN || lates(TEAM_FRI, id) > TEAM_MAX) throw new Error(`module02: team plan after the news wrong for ${id}`);
});
const names = (ids) => ids.map((id) => PEOPLE[id].name).join(', ');
const gridText = (p) => [1, 2].map((w) => `**${w}. nädal:** ${DAYS5.map((d) => `${d} — ${names(p[`${w}${d}`])}`).join(' · ')}`).join('\n\n');
const GRID_LEGEND = `E = esmaspäev, T = teisipäev, K = kolmapäev, N = neljapäev, R = reede. Nimed = hiline vahetus (${LATE.from}–${LATE.to}); teised kaks on varajases vahetuses (${EARLY.from}–${EARLY.to}).`;
// the grid again next to a task on the „Otsusta” sheet (everything the task needs stands next to it)
const gridBlock = (id, heading, p) => block(id, 'text', 'white', '', { heading, text: [gridText(p), GRID_LEGEND].join('\n\n') }, 'half');
// course days from April to the end of the course: the fallback of lesson 008
const courseDays = (fromIso, toIso, weekdays) => {
  let n = 0;
  for (let t = Date.parse(`${fromIso}T00:00:00Z`); t <= Date.parse(`${toIso}T00:00:00Z`); t += 86400000) if (weekdays.includes(new Date(t).getUTCDay())) n += 1;
  return n;
};
const AM_DAYS = courseDays('2027-04-01', COURSE.to, [2, 4]); // Tue + Thu
const AM_TUE = courseDays('2027-04-01', COURSE.to, [2]);
if (AM_DAYS !== 16 || AM_TUE !== 8) throw new Error('module02: April–May course days changed — fix the texts');
const CYCLES = AM_DAYS / 4; // a two-week cycle has two Tuesdays and two Thursdays
const KAIA_COVERS = CYCLES * latesOn(DRAFT, 'sina', ['T']) / 2; // Kaia can take 1T only: one day per cycle
const FALLBACKS = {
  1: { label: '1 · Palgata tunnid', online: false, kaia: false },
  2: { label: '2 · Veebirühm', online: true, kaia: false },
  3: { label: '3 · Kaia võtab osa', online: false, kaia: true },
};
const SCEN8 = {
  enne: { lateDays: CYCLES * latesOn(DRAFT, 'sina', ['T', 'N']) },
  parast: { lateDays: CYCLES * latesOn(DRAFT, 'sina', ['T']) }, // the news: only Tuesdays count
};
const ROWS8 = branchTable(FALLBACKS, SCEN8, (f, s) => {
  const days = f.online ? 0 : s.lateDays - (f.kaia ? KAIA_COVERS : 0);
  const unpaid = days * LEAVE_HOURS;
  return { lateDays: s.lateDays, kaia: f.kaia ? KAIA_COVERS : 0, perDay: f.online ? 0 : LEAVE_HOURS, fee: f.online ? ONLINE_FEE : 0, unpaid, cost: sum(unpaid * WAGE, f.online ? ONLINE_FEE : 0) };
});
const LIMIT = Math.min(...ROWS8.map((r) => r.cost));
if (LIMIT !== ONLINE_FEE || byBranch(ROWS8, 'cost', { scenario: 'enne' })[1] !== 432) throw new Error('module02: the fallback numbers changed — fix the texts');

// ==== LESSON 6 „Uus graafik” — positions and interests; final: whom do I need? =======================================
const L6 = 'b2v7-006';
const recall6 = purpose(B.planning('006_d_recall', 'Mida sa mooduli 1 lõpus ette panid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust mooduli 1 viimase ribaga.', ['Minu ettepanek ühe lausega', 'Mis seda toetas?'], 2),
'Mooduli algus: õpilane meenutab oma eelmise mooduli ettepanekut — täna teeb ta ettepaneku iseenda tööaja kohta.');
const missed6 = missed('006', 5, 'Kui moodul 1 jäi vahele, kirjuta näite järgi: „Minu ettepanek oli, et haldusfirma teeks iga korteri üleandmisel fotodega akti. Seda toetas see, et 46 % kaebustest oli tagatisraha kohta.”');
const first6 = purpose(teach(B.planning('006_d_first', 'Esimene mõte.',
  'Kas sinu töö- või õppeaeg on kunagi muutunud? Kirjuta kaks märksõna ja räägi paarilisele minut: mis muutus ja kuidas sa sellega toime tulid.', ['Mis muutus?', 'Kuidas toime tulin?'], 2),
'Один на один: ученик говорит минуту, вы отвечаете своим коротким случаем (смена расписания, новый график). Тихая диагностика S0.'),
'Õpilase enda kogemus — tunnis peab ta oma tööaja üle läbirääkimisi.');
const goal6 = block('006_d_goal', 'text', 'white', '', {
  heading: 'Sinu uus graafik',
  text: `Sa töötad firma „${FIRM}” klienditeeninduses. Jaanuarist käid **teisipäeviti ja neljapäeviti kella ${COURSE.start}–${COURSE.end}** raamatupidamise kursusel. Sõit töölt kooli võtab 40 minutit, seega pead nendel päevadel töölt lahkuma hiljemalt **kell ${LEAVE}**. Kursus kestab ${estDate(COURSE.from, { case: 'st' })} ${estDate(COURSE.to, { case: 'ni' })} ja on makstud. Täna saatis tiimijuht Kristi kirja. Selgita välja, mida iga inimene tegelikult vajab — ka sina ise.`,
});
const mail6 = block('006_d_mail', 'text', 'white', '', {
  heading: `E-kiri: Kristi, ${estDate(MAIL_DATE)}`,
  text: [
    `**Teema:** Uus graafik alates ${estDate(START, { case: 'st' })}`,
    'Tere, tiim!',
    `Alates ${estDate(START, { case: 'st' })} on meie klienditelefon avatud tööpäeviti kella ${EARLY.from}–${LATE.to} (seni 9.00–17.00).`,
    `Vahetused: **varajane ${EARLY.from}–${EARLY.to}** ja **hiline ${LATE.from}–${LATE.to}**. Iga päev on hilises vahetuses kaks inimest, teised kaks on varajases.`,
    `Iga töötaja teeb kahe nädala jooksul **${LATES_EACH} hilist vahetust**. Kella 18.00–20.00 eest maksame õhtulisa ${euro(BONUS_PER_HOUR)} tunnis.`,
    `Graafiku mustand on allpool. Kui kellelgi on probleeme, andke mulle teada hiljemalt ${estDate(ASK_BY, { case: 'l' })}.`,
    'Kristi',
  ].join('\n\n'),
}, 'half');
const draft6 = block('006_d_draft', 'text', 'white', '', {
  heading: 'Graafiku mustand (kordub iga kahe nädala järel)',
  text: [gridText(DRAFT), GRID_LEGEND, `*${NOTE}*`].join('\n\n'),
}, 'half');
const chat6 = block('006_d_chat', 'chat', 'white', 'g_read', {
  title: 'Tiimi vestlus.', app: 'Töö', me: 'me',
  people: [{ id: 'r', name: 'Rasmus', initials: 'R' }, { id: 't', name: 'Toomas', initials: 'T' }],
  messages: [
    { from: 'r', text: 'Nägite Kristi kirja? Mina hilisesse vahetusse ei tule. See on välistatud.', time: '9.14' },
    { from: 't', text: 'Mulle on suhteliselt ükskõik. Peaasi, et reede õhtu oleks vaba.', time: '9.20' },
  ],
}, 'half');
const RADIO_6 = [
  'Jaan: Tere tulemast saatesse „Tööelu”. Minu nimi on Jaan ja täna on stuudios personalikonsultant Katrin Lepp. Katrin, üha rohkem firmasid räägib paindlikust tööajast. Mida see tegelikult tähendab?',
  'Katrin: Tere! Paindlik tööaeg ei tähenda, et igaüks teeb, mida tahab. See tähendab, et töö tehakse ära, aga aeg lepitakse kokku nii, et see sobiks nii firmale kui ka inimesele. Klienditeeninduses on see kõige raskem, sest telefonile peab keegi alati vastama.',
  'Jaan: Kuidas töötaja peaks seda juhilt küsima?',
  'Katrin: Kõige sagedasem viga on see, et inimene tuleb juhi juurde valmis nõudega: „Mina hilisesse vahetusse ei tule.” See on seisukoht. Juht kuuleb ainult seda, et graafikusse tekib auk. Palju parem on rääkida vajadusest: miks see aeg on sulle tähtis ja mida sa saaksid vastu pakkuda.',
  'Jaan: Kas teil on näide?',
  'Katrin: Jah. Üks töötaja ütles pidevalt, et ta ei saa hommikuti tööle tulla. Juht arvas, et ta on lihtsalt laisk. Kui nad lõpuks rahulikult rääkisid, selgus, et ta viib kaks korda nädalas lapse kell üheksa logopeedi juurde. Lahendus oli lihtne: neil kahel päeval alustab ta pool kümme ja teeb selle aja õhtul tagasi.',
  'Jaan: Mida juhid kõige rohkem kardavad?',
  'Katrin: Kaht asja. Esiteks seda, et kliendid jäävad teenindamata. Teiseks seda, et teised töötajad tunnevad end ebaõiglaselt kohelduna. Kui üks saab erandi, tahavad kõik. Seepärast soovitan pakkuda lahendust, mis ei tee teiste tööd raskemaks, näiteks vahetust kolleegiga.',
  'Jaan: Ja kui juht ikkagi kõhkleb?',
  'Katrin: Siis tasub pakkuda katseaega, näiteks kolm kuud. Juhil on palju kergem öelda „proovime” kui „jah, igaveseks”. Katseaja lõpus vaadatakse koos üle, kas klientidele vastati õigel ajal.',
  'Jaan: Mida peaks töötaja enne sellist vestlust kindlasti tegema?',
  'Katrin: Mõtlema oma piiri peale. Mis juhtub, kui kokkulepet ei tule? Kas sa saad kursuse ära jätta, minna teise rühma või võtta palgata vaba aega? Kui sa tead oma varuvarianti, ei nõustu sa halva pakkumisega ainult sellepärast, et kardad.',
  'Jaan: Aitäh, Katrin!',
];
const radio6 = purpose(B.examListen('006_d_radio', 'Kuulamine: raadiosaade „Tööelu”.', 'Loe küsimused läbi. Kuulad intervjuud kaks korda, nagu eksamil. Vali igale küsimusele õige vastus.', 'choice', RADIO_6, [
  ['Mida tähendab paindlik tööaeg Katrini sõnul?', 'Aeg lepitakse kokku nii, et see sobib firmale ja töötajale.', 'Iga töötaja valib ise, millal ta töötab.', 'Töötaja töötab vähem tunde.'],
  ['Mis on Katrini sõnul kõige sagedasem viga?', 'Töötaja tuleb juhi juurde valmis nõudega.', 'Töötaja ei räägi juhiga üldse.', 'Töötaja pakub liiga palju vastu.'],
  ['Miks ei saanud töötaja näites hommikuti tulla?', 'Ta viis lapse kaks korda nädalas logopeedi juurde.', 'Ta oli hommikuti väsinud.', 'Tal oli hommikuti teine töö.'],
  ['Mida juhid Katrini sõnul kardavad?', 'Et kliendid jäävad teenindamata ja teised tunnevad end ebaõiglaselt kohelduna.', 'Et töötajad lahkuvad firmast.', 'Et palgakulud kasvavad.'],
  ['Miks peaks töötaja teadma oma piiri?', 'Et ta ei nõustuks halva pakkumisega ainult hirmu pärast.', 'Et juht näeks, et töötaja on kindel.', 'Et katseaeg oleks lühem.'],
], 'g_read', 2), 'Harno L2 (lühendatud): intervjuu kaks korda, viis valikküsimust — seisukoht ja huvi, katseaeg, piir.');
const people6 = purpose(teach(B.planning('006_d_people', 'Seisukoht või huvi?',
  'Katrin eristab seisukohta ja huvi. Arutage paaris või õpetajaga: mida ütleb iga inimene ja mida ta võib tegelikult vajada? Siis kirjuta.',
  ['Kristi: seisukoht · võimalik huvi', 'Rasmus: seisukoht · võimalik huvi', 'Toomas: seisukoht · võimalik huvi', 'Mina: seisukoht · minu huvi'], 2),
'Один на один: обсуждаете вы. Сильный ответ: Kristi — линия до 20.00 и справедливость; Rasmus — «не приду» = позиция, интерес неизвестен (спросить!); Toomas — свободный вечер пятницы; я — уйти в 17.00 во вторник и четверг. Принимайте «не знаю, надо спросить».'),
'Õpilane eristab, mida inimesed ütlevad, ja mida nad võivad vajada — see on läbirääkimise alus.');
const help6 = help('006_d_help', [
  'Seisukoht = mida inimene ütleb („ei tule”). Huvi = miks ta seda ütleb.',
  'Rasmus ütleb ainult seisukoha. Mida peaks temalt küsima?',
  'Toomas nimetab ühe päeva. Vaata mustandist, mis päeval on ta hilises vahetuses.',
]);
const notice6 = block('006_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **tahan** teisipäeviti varem lahkuda. — Ma **tahaksin** teisipäeviti varem lahkuda.',
    '2) Kas te **saate** mind aidata? — Kas te **saaksite** mind aidata?',
    '3) **On** hea, kui me räägime. — **Oleks** hea, kui me **räägiksime**.',
    'Kumb lause kõlab nagu nõue ja kumb nagu soov? Mis on kõigis paksus kirjas soovides ühist?',
  ].join('\n'),
}, 'half');
const rule6 = block('006_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Tingiv kõneviis** = tegusõna tüvi + **-ks-** + isikulõpp: tahaksin, saaksid, oleks, räägiksime, saaksite.',
    'Viisakas palve: „Kas te saaksite …?”, „Ma tahaksin …”, „Oleks hea, kui …”.',
    'Vene keeles: *я хотел бы · не могли бы вы · было бы хорошо, если бы*',
  ],
}, 'half');
const mine6 = purpose(B.planning('006_d_mine', 'Minu laused.', 'Kirjuta kolm viisakat lauset oma olukorra kohta. Kasuta tingivat kõneviisi.', ['Ma tahaksin …', 'Kas te saaksite …', 'Oleks hea, kui …'], 2),
'Õpilane sõnastab oma huvi kohe viisakalt — need laused lähevad kõnesse.');
const COUNT6 = IDS.map((id) => ({ id, all: lates(DRAFT, id), tn: latesOn(DRAFT, id, ['T', 'N']), bonus: lates(DRAFT, id) * BONUS }));
const count6 = purpose(B.table('006_p_count', 'Loe mustandit.',
  `Loe graafiku mustandist iga inimese hilised vahetused kahe nädala jooksul. Õhtulisa: iga hiline vahetus = ${BONUS_HOURS} tundi × ${euro(BONUS_PER_HOUR)}.`,
  'Inimene, Hilisi kokku, Neist teisipäeval või neljapäeval, Õhtulisa (€)',
  COUNT6.map((r) => `${PEOPLE[r.id].name} | [${r.all}] | [${r.tn}] | [${r.bonus}]`)),
'Õpilane näeb: arvude järgi on mustand õiglane, aga see ei arvesta inimeste huvidega.');
const countHelp6 = help('006_p_counthelp', [`Loe kokku, mitu korda on nimi mustandis (mõlemad nädalad).`, `Õhtulisa: hilisi × ${BONUS} €.`, 'Kus on sinu probleem: mitu hilist vahetust on sul kursuse päevadel?']);
const rasmus6 = stage(purpose(teach(block('006_p_rasmus', 'infogap', 'white', 'g_use', {
  title: 'Räägi Rasmusega.',
  instruction: 'Õpetaja annab ühele teist Rasmuse kaardi B. Ära näita oma kaarti. Individuaaltunnis on Rasmus õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled töötaja, kellel on kursus teisipäeviti ja neljapäeviti. Räägi Rasmusele oma olukorrast. **Sinu eesmärk:** saada teada, **miks** Rasmus hilisesse vahetusse ei taha, kas see kehtib **iga päeva** kohta ja mida ta vajaks. Kasuta tingivat kõneviisi. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina Toomas. Sa treenid reedeti lapsi jalgpallis, trenn algab kell viis. Teistel päevadel võid hilja olla. Vasta ainult sellele, mida küsitakse.',
  roleB: 'Sa oled Rasmus. Alguses ütle ainult: „Ma ei saa hilisesse vahetusse tulla.” Põhjust ütle **alles siis, kui küsitakse**.\n\n**Kaart B:** Sinu poeg käib lasteaias, lasteaed suletakse **kell 18.00**. Sinu naine töötab **esmaspäeviti ja kolmapäeviti** kuni kella 19.00 — nendel päevadel pead sina lapse ära tooma. **Teisipäeviti, neljapäeviti ja reedeti** võid hilises vahetuses olla. Kui keegi pakub sulle vahetust (tema võtab sinu esmaspäevad või kolmapäevad), oled huvitatud, aga tahad enne Kristiga rääkida.\n\n**Rollivahetus:** nüüd küsid sina Toomaselt, miks talle reede õhtu nii tähtis on ja millistel päevadel ta saaks hilja olla.',
  foundPrompt: 'Mida sa Rasmuselt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Rasmuse vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Расмус. Сначала только позиция. Причину (детсад до 18.00, жена работает пн/ср) — только на вопрос «Miks?» / «Kas iga päev?». Если ученик требует, а не спрашивает, отвечайте сухо.'),
'Infolünk: Rasmuse huvi ja tema sobivad päevad selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist6 = block('006_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kaia kirjutas tiimi vestlusse.',
  lockText: 'Ava alles pärast vestlust Rasmusega.',
  from: 'Kaia',
  text: '„Mul on teisipäeviti ja neljapäeviti hommikul ülikoolis loengud. Nendel päevadel sobiks mulle ainult hiline vahetus. Ja ausalt öeldes teeksin hea meelega rohkem hiliseid vahetusi — õhtulisa kulub ära.” Kas see muudab sinu plaani?',
});
const choice6 = purpose(block('006_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Kellega ja kuidas?',
  instruction: 'Arvesta Rasmuse vastuseid ja Kaia sõnumit (paberil loeb õpetaja selle ette). Mida sa kõigepealt teed?',
  options: [
    { id: 'A', label: 'A · Palun Kristilt erandit: teisipäeviti ja neljapäeviti alati varajane vahetus' },
    { id: 'B', label: 'B · Pakun Rasmusele vahetust päevadel, mis meile mõlemale sobivad' },
    { id: 'C', label: 'C · Otsin kolleegi, kes võtaks minu hilised vahetused teisipäeval ja neljapäeval' },
    { id: 'D', label: 'D · Ei otsusta veel: küsin enne Kristilt, mis on lubatud' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mis on sinu huvi, kelle huvi sobib sinu omaga ja miks, mida sa vastu pakuksid ja mida pead veel küsima. Kasuta vähemalt kahte tingiva kõneviisi vormi.',
  minWords: 50, carry: 'huvi ja partner', carryLabel: 'Minu huvi ja partner → tund 7',
}), 'Õpilane valib tee huvide põhjal; iga põhjendatud variant on lubatud.');
const analyse6 = stage(purpose(block('006_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum aitab rohkem?',
  instruction: 'Kaks inimest kirjutavad naabrile, kelle koer haugub päeval. Kumb sõnum viib tõenäolisemalt lahenduseni?',
  options: [
    { id: '1', label: '„Teie koer haugub terve päeva. See peab lõppema, muidu kaeban ühistule.”' },
    { id: '2', label: '„Ma töötan öösiti ja magan päeval kella 9–15. Kas oleks võimalik, et koer oleks sel ajal toas, kus teda nii hästi ei kuule? Ma võiksin teile oma telefoninumbri anda.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on teises sõnumis huvi ja mis on pakkumine? Kirjuta oma graafiku kohta üks sama lause.', minWords: 20, carry: '',
}), 'Õpilane näeb huvi ja pakkumise osi teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase6 = block('006_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Liina koor', text: 'Sinu sõbranna Liina laulab Tartus kooris. Koor viib proovid üle kolmapäevale, algusega kell 18.00. Liina ütleb: „Siis ma lahkun koorist.” Tema mees töötab kolmapäeviti hilja ja nende tütar on kaheksa-aastane.' }, 'half');
const newCaseTalk6 = purpose({ ...B.speaking('006_p_newcase_talk', 'Anna Liinale nõu.',
  'Räägi 2 minutit ilma paberita: mis on Liina seisukoht, mis võib olla tema huvi ja mida ta võiks koorijuhile pakkuda.',
  ['Seisukoht', 'Huvi', 'Pakkumine'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene ja teine olukord, sama oskus — seisukoht, huvi, pakkumine.');
const crit6 = criteria('006_p_criteria', [
  { name: 'Huvi', d0: 'Ma ei eristanud seisukohta ja huvi.', d1: 'Leidsin ühe inimese huvi.', d2: 'Leidsin enda, Kristi ja Rasmuse huvi või ütlesin, mida pean veel küsima.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kas uus info muudab minu plaani, ja põhjendasin.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud Rasmuselt põhjust.', d1: 'Küsisin põhjust, aga mitte päevi.', d2: 'Küsisin põhjust ja päevi ning kirjutasin vastused üles.' },
  { name: 'Keel', d0: 'Ma ei kasutanud tingivat kõneviisi.', d1: 'Kasutasin ühte vormi.', d2: 'Palusin viisakalt: tahaksin, saaksite, oleks hea, kui …' },
]);
const mail6Home = purpose(B.examWriting('006_t_mail', 'E-kiri Kristile.', 'Kirjuta ilma näidiseta, umbes 80–100 sõna.', 'poolametlik', {
  situation: 'Kristi palus probleemidest teada anda. Kirjuta talle lühike e-kiri. Kui sa pole veel otsustanud, palu kohtumist.',
  points: ['kirjuta, miks pöördud', 'selgita oma huvi (mitte ainult seisukohta)', 'paku üks võimalik lahendus või ütle, mida tahad arutada', 'palu kohtumist või vastust'],
  words: [80, 100], opening: 'Tere, Kristi!', closing: 'Parimate soovidega',
}), 'Poolametlik e-kiri juhile: huvi, pakkumine, palve — tingivas kõneviisis.');
const voice6 = purpose({ ...B.speaking('006_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Kuidas uue graafikuga on?” Salvesta 60–90-sekundiline vastus: mis muutub, miks see on sulle raske ja kellega sa kavatsed rääkida.',
  ['Mis muutub?', 'Miks see on raske?', 'Mida teen?'], [60, 90], 'Alates veebruarist … · Mul oleks vaja … · Ma tahaksin …') },
'Õpilane jutustab olukorra kokku ja harjutab tingivat kõneviisi.');
const vocab6 = vocab('006_t_vocab', 'graafik, vahetus, varajane vahetus, hiline vahetus, õhtulisa, seisukoht, huvi, vajadus, nõue, erand, katseaeg, varuvariant, läbirääkimine, kõhklema, teenindamata jääma', ['kokkulepe', 'ettepanek', 'piir']);
const desk6 = answersAtHome('006_t_desk', 'Rasmuse vastused, Kaia sõnum ja mustandi võti', [
  'Rasmus (kaart B): lasteaed suletakse kell 18.00; naine töötab esmaspäeviti ja kolmapäeviti kuni 19.00, siis toob Rasmus lapse. Teisipäeviti, neljapäeviti ja reedeti võib ta hilises vahetuses olla. Vahetusest on huvitatud, aga tahab enne Kristiga rääkida.',
  'Kaia (uudis): teisipäeval ja neljapäeval hommikul loengud — nendel päevadel sobib talle ainult hiline vahetus; teeks hea meelega rohkem hiliseid vahetusi.',
  `Mustand: ${COUNT6.map((r) => `${PEOPLE[r.id].name} ${r.all} hilist, neist T/N ${r.tn}, õhtulisa ${euro(r.bonus)}`).join('; ')}.`,
  'Raadio: 1 — sobib firmale ja töötajale · 2 — valmis nõue · 3 — logopeed · 4 — kliendid ja õiglus · 5 — mitte nõustuda hirmu pärast.',
]);
const TEACHER_PAGE_6 = {
  goal: 'Новый график смен: ученик различает позицию и интерес (свой, руководителя, коллег), слушает интервью (Harno L2, дважды), узнаёт у Расмуса закрытую причину и дни, получает новость от Кайи и выбирает, с кем договариваться. Грамматика: условное наклонение как вежливая просьба (tahaksin, saaksite, oleks hea, kui …).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: цель → письмо Кристи + черновик графика → чат → «Seisukoht või huvi?» → разговор с Расмусом → новость → выбор. Интервью и Märka — дома по листу Vali.',
  hook: 'Без подсказки: «Kas sinu tööaeg on kunagi muutunud? Kuidas sa sellega toime tulid?»',
  plan: [
    '0–7: Meenuta — предложение из модуля 1 по памяти, затем короткий рассказ о смене расписания.',
    '7–22: Avasta — цель → письмо Кристи и черновик графика → чат команды → интервью «Tööelu» (2 раза) → таблица «позиция — интерес» после обсуждения.',
    '22–30: Märka — tahan/tahaksin, saate/saaksite, on/oleks; правило по кнопке; три своих вежливых фразы.',
    '30–42: Harjuta — подсчёт поздних смен по черновику (ключ ниже).',
    '42–72: Kasuta — разговор с Расмусом (карточка B) → новость Кайи → «Kellega ja kuidas?» → полоса.',
    '72–80: Analüüsi — два сообщения соседу про собаку.',
    '80–90: Kontrolli — совет Лийне (хор), 2 минуты → самооценка. Дома: письмо Кристи, голосовое Лийне.',
  ],
  sources: `Черновик (поздние смены 12–20): ${COUNT6.map((r) => `${PEOPLE[r.id].name} ${r.all}, из них вт/чт ${r.tn}, надбавка ${euro(r.bonus)}`).join('; ')}. По числам черновик справедлив (у всех по ${LATES_EACH}), но у ученика ${COUNT6[0].tn} поздние смены в дни курса, у Расмуса ${conflicts(DRAFT, 'rasmus')} в пн/ср (детсад), у Кайи ${conflicts(DRAFT, 'kaia')} ранняя смена во вт/чт (лекции), у Тоомаса ${conflicts(DRAFT, 'toomas')} поздняя пятница. Карточка B (Расмус): детсад до 18.00, жена пн/ср до 19.00; вт/чт/пт может поздно; обмен интересен, но сначала к Кристи. Новость: Кайя хочет вт/чт только поздние и больше поздних вообще. Все варианты A–D допустимы при обосновании: A — честно, но это исключение за счёт других (в 007 Кристи его не примет); B — интересы совпадают (у Расмуса пн/ср, у ученика вт/чт) — сильный ход; C — Кайя может взять не всё (она уже поздно 1N и 2T — проверка в 007); D — хороший вопрос. Лийна: позиция «уйду из хора», интерес — кто-то с дочкой по средам; предложение: другая группа, приходить к 18.30, бабушка/соседка.`,
  groups: 'Пара: A — ученик, B — Расмус (карточка в ключе), затем смена: Тоомас и пятница. Один на один: вы — Расмус. Группа 3–4: Расмус + ученик + наблюдатель отмечает вопросы «Miks?» и формы на -ks-.',
  errors: [
    '«Ma tahan, et te annaksite mulle varajase vahetuse» — Ma tahaksin varajast vahetust / Kas te saaksite …?',
    '«Kas te saaksid» (вы) — Kas te saaksite …?',
    '«Oleks hea, kui me räägime» — oleks hea, kui me räägiksime.',
    'Позиция без интереса — спросите «Miks see sulle tähtis on?»',
  ],
  notes: [
    'Интервью «Tööelu» (текст): ' + RADIO_6.join(' '),
    'Карточка B (Расмус) — в ключе у «Räägi Rasmusega». Новость — после разговора; на бумаге прочитайте её вслух.',
    'Фирма, люди и суммы вымышлены (учебный пример).',
    'Оценка 0/1/2 + «pole andmeid»: Huvi · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 7 „Pakkumine juhile” — make a concrete offer; final: the offer after Rasmus's condition =================
const L7 = 'b2v7-007';
const RASMUS_UNTIL = '2027-03-31';
const TRIAL = { from: START, to: '2027-04-30' };
const recall7 = purpose(B.planning('007_d_recall', 'Mida sa eelmises tunnis otsustasid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 6 ribaga „Minu otsus”.', ['Minu valik (A–D)', 'Minu huvi', 'Kelle huvi sobib minu omaga?'], 2),
'Õpilane toob oma valiku peast — täna teeb ta sellest pakkumise.');
const missed7 = missed('007', 6, 'Näide: „Minu huvi: teisipäeviti ja neljapäeviti pean lahkuma kell 17.00, sest mul on kursus. Rasmusel on probleem esmaspäeviti ja kolmapäeviti (lasteaed). Ma pakuksin talle vahetust.” Kõik teadaolevad soovid on kõrval kastis „Mida me teame”.');
const goal7 = block('007_d_goal', 'text', 'white', '', {
  heading: 'Hea pakkumine',
  text: `Täna räägid Kristiga. Sa ei nõua, vaid **pakud** lahenduse, mis sobiks ka temale ja tiimile. Loe kõigepealt artiklit, kuidas paindlikku tööaega küsida. Siis arvuta, mida iga pakkumine graafikus tähendab.`,
});
const known7 = block('007_d_known', 'text', 'white', '', {
  heading: 'Mida me teame (pärast tundi 6)',
  text: [
    `**Sina:** kursus teisipäeviti ja neljapäeviti ${COURSE.start} — nendel päevadel lahkud hiljemalt ${LEAVE}.`,
    '**Rasmus:** esmaspäeviti ja kolmapäeviti peab ta lapse lasteaiast tooma; teistel päevadel võib hilja olla.',
    '**Kaia:** teisipäeval ja neljapäeval hommikul loengud; tahaks rohkem hiliseid vahetusi.',
    '**Toomas:** tahab, et reede õhtu oleks vaba.',
    gridText(DRAFT), GRID_LEGEND,
  ].join('\n\n'),
}, 'half');
const ARTICLE_7 = [
  'Paljud töötajad ei julge oma tööaja kohta midagi küsida. Nad kardavad, et juht peab neid nõudlikuks või laisaks. [[Tegelikult on enamik juhte valmis kuulama, kui palve on hästi ette valmistatud.]] Kõige olulisem on mõelda enne vestlust läbi, mida sa tegelikult vajad.',
  'Läbirääkimiste uurijad eristavad seisukohta ja huvi. Seisukoht on see, mida inimene ütleb: „Ma ei tee hiliseid vahetusi.” Huvi on põhjus, miks ta seda ütleb, näiteks soov olla kell kuus lasteaias. [[Kui räägitakse ainult seisukohtadest, jõuavad pooled kiiresti ummikusse.]] Huvidest rääkides leitakse sageli lahendus, millele keegi alguses ei mõelnud.',
  'Teiseks tasub mõelda juhi huvidele. Klienditeeninduse juhti huvitab eelkõige see, et telefonile vastataks ja et kõik tiimiliikmed tunneksid end õiglaselt kohelduna. [[Seepärast on hea pakkumine selline, mis ei tee kellegi teise tööd raskemaks.]] Näiteks võib töötaja pakkuda, et ta teeb rohkem hiliseid vahetusi neil päevadel, mis talle sobivad.',
  'Pakkumine on veenvam, kui see on konkreetne. Lause „Ma tahaksin olla paindlikum” ei ütle juhile midagi. [[Palju parem on öelda, millistel päevadel ja millistel kellaaegadel sa saaksid töötada.]] Kasulik on ette valmistada ka teine variant juhuks, kui esimene ei sobi.',
  'Kui juht kõhkleb, võib pakkuda katseaega. Kolm kuud on piisavalt pikk aeg, et näha, kas uus kord toimib. [[Katseaja lõpus saab tulemused koos üle vaadata ja otsustada, kas jätkata.]] Nii ei pea juht kohe lõplikult otsustama.',
  'Lõpuks on oluline teada oma piiri. See tähendab, et sa tead, mida teed, kui kokkulepet ei tule. [[Kes oma varuvarianti ei tea, nõustub sageli tingimustega, mis talle tegelikult ei sobi.]] Ja ära unusta: kokkulepe tasub alati kirja panna.',
];
const article7 = purpose(teach(B.insertion('007_d_article', 'Lugemine: vali lünka sobiv lause.',
  'Loe artiklit. Vali pangast igasse lünka sobiv lause; üks lause jääb üle. Siis arutage paaris: milline nõuanne on sulle kõige kasulikum?',
  'Kuidas küsida juhilt paindlikku tööaega?', ARTICLE_7.join('\n\n'), ['Seepärast peaks töötaja oma soovist rääkima alles siis, kui graafik on juba valmis.']),
'Один на один: после вставки предложений спросите «Milline nõuanne sobib sinu olukorrale?» Лишнее предложение противоречит абзацу 1.'),
'Harno R4 (lühendatud: kuus lünka, üks lause üle) — artikli nõuanded on õpilase pakkumise plaan.');
const help7 = help('007_d_help', ['Vaata, mis on lünga ees ja järel: kas lause jätkab sama mõtet või toob näite?', 'Sõnad „seepärast”, „tegelikult”, „palju parem” näitavad seost eelmise lausega.', 'Üleliigne lause räägib artiklile vastu.']);
const notice7 = block('007_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Kui** sa **võtad** minu teisipäeva, **võtan** ma sinu esmaspäeva.',
    '2) **Kui** sa **võtaksid** minu teisipäeva, **võtaksin** ma sinu esmaspäeva.',
    '3) Ma **oleksin nõus** rohkem hiliseid vahetusi tegema, **kui** need oleksid esmaspäeviti.',
    'Kumb lause on kindel kokkulepe ja kumb alles pakkumine? Mis vorm on kui-lauses ja pealauses?',
  ].join('\n'),
}, 'half');
const rule7 = block('007_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Pakkumine ehk võimalik tingimus: **kui** + tingiv, pealause samuti tingiv — „Kui ma saaksin …, teeksin ma …”.',
    'Kindel tingimus (päris plaan): kindel kõneviis — „Kui sa võtad …, võtan ma …”.',
    '„Ma oleksin nõus …, kui …” — viisakas viis oma tingimust öelda. Vene keeles: *если бы ты взял…, я бы взял…*',
  ],
}, 'half');
const mine7 = purpose(B.planning('007_d_mine', 'Minu pakkumise laused.', 'Kirjuta kolm lauset Kristile. Kasuta tingivat kõneviisi.', ['Kui ma saaksin …, teeksin ma …', 'Ma oleksin nõus …, kui …', 'Kas oleks võimalik …?'], 2),
'Õpilane kirjutab Kristile kolm pakkumise võtmelauset tingivas kõneviisis — need laused kasutab ta vestluses Kristiga.');
const R7 = (f) => byBranch(ROWS7, f);
const calc7 = purpose(block('007_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mida iga pakkumine graafikus tähendab?',
  instruction: 'Vaata mustandit (all). Arvuta iga pakkumise kohta kahe nädala jaoks. Arvesta: inimene ei saa samal päeval kaks korda hilises vahetuses olla.',
  columns: Object.values(OFFERS).map((o) => o.label),
  rows: [
    { label: 'Minu hilised mustandis', values: Object.keys(OFFERS).map((k) => R7('before')[k]) },
    { label: 'Neist teisipäeval või neljapäeval', values: Object.keys(OFFERS).map((k) => R7('tn')[k]) },
  ],
  ask: [
    { key: 'give', label: 'Mitu T/N hilist saan ära anda?', answers: Object.keys(OFFERS).map((k) => R7('give')[k]) },
    { key: 'get', label: 'Mitu hilist saan juurde?', answers: Object.keys(OFFERS).map((k) => R7('get')[k]) },
    { key: 'after', label: 'Minu hilised pärast', answers: Object.keys(OFFERS).map((k) => R7('after')[k]) },
    { key: 'left', label: 'Probleemipäevi jääb', answers: Object.keys(OFFERS).map((k) => R7('left')[k]) },
  ],
  unit: '',
}), 'Õpilane näeb, mida iga pakkumine tähendab tiimile — see on tema argument Kristiga rääkides.');
const calcHelp7 = help('007_p_calchelp', [
  'A · Erand: kõik kolm T/N hilist vahetust lähevad teistele, sina ei võta midagi vastu.',
  'B: Rasmus võtab sinu T/N hilised; sina võtad tema E/K hilised neil päevadel, kui sa ise juba hilises ei ole (1. nädala esmaspäeval oled).',
  'C: Kaia saab võtta ainult päeva, mil ta ei ole juba hilises vahetuses.',
]);
const kristi7 = stage(purpose(teach(block('007_p_kristi', 'infogap', 'white', 'g_use', {
  title: 'Räägi Kristiga.',
  instruction: 'Õpetaja annab ühele teist Kristi kaardi B. Ära näita oma kaarti. Individuaaltunnis on Kristi õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled töötaja. Selgita Kristile oma huvi ja tee pakkumine (oma tunni 6 otsuse järgi). Kasuta tingivat kõneviisi. **Sinu eesmärk:** saada teada, millega Kristi kindlasti ei nõustu, mis tingimustel ta nõustub ja mis kuupäevaks pead vastama. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina teise tiimi juht. Sinu töötaja palub reedeti kodus töötada. Sinu huvi: reedel kell kümme on tiimi koosolek. Sinu piir: koosolekul peab ta olema kohal või videokõnes. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled tiimijuht Kristi. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Sinu huvid: iga päev peab hilises vahetuses olema kaks inimest ja keegi ei tohi tunda, et teine saab eelise. **Sinu piir:** igal inimesel on kahe nädala jooksul vähemalt **${KRISTI_MIN}** hilist vahetust — erandit, kus keegi teeb vähem, sa ei tee. Kahe töötaja vahetusega oled nõus, kui mõlemad on selle **kirjalikult** kinnitanud ja kiri jõuab sinuni hiljemalt **${estDate(ASK_BY, { case: 'l' })}**. Esimene kord on **katseaeg ${estDate(TRIAL.from, { case: 'st' })} ${estDate(TRIAL.to, { case: 'ni' })}**, siis vaatate koos üle. Kui töötaja küsib, kas ta võiks alustada kell 7.00 ja lõpetada kell 15.00: telefon avatakse alles kell 8, seega ei. Kui töötaja pakub midagi vastu, kiida seda.\n\n**Rollivahetus:** nüüd oled sina töötaja, kes tahab reedeti kodus töötada. Paku lahendus ja küsi, mis juhile tähtis on.`,
  foundPrompt: 'Mida Kristi ütles? Millega ta ei nõustu ja mis tingimustel nõustub?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kristi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кристи. Исключение (вариант A: 2 поздние смены) не принимайте — назовите свой минимум, только если ученик спросит «Miks mitte?». Срок и письменное подтверждение — на вопрос «Mida ma pean tegema?».'),
'Infolünk: juhi piir ja tingimused selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist7 = block('007_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Rasmus kirjutas.',
  lockText: 'Ava alles pärast vestlust Kristiga.',
  from: 'Rasmus',
  text: `„Mõtlesin järele. Vahetan sinuga hea meelega, aga kindlalt saan lubada ainult **veebruari ja märtsi**. Aprillis on mu naisel uus töögraafik ja ma ei tea veel, kas saan teisipäeviti ja neljapäeviti hilja jääda.” Sinu kursus kestab ${estDate(COURSE.to, { case: 'ni' })}. Mida sa nüüd pakud?`,
});
const offer7 = purpose(block('007_p_offer', 'decision', 'blue', 'g_use', {
  title: 'Minu pakkumine.',
  instruction: 'Arvesta Kristi vastuseid ja Rasmuse sõnumit (paberil loeb õpetaja selle ette).',
  options: [
    { id: 'A', label: 'A · Vahetus Rasmusega nii kauaks, kui ta saab; ülejäänud aja lahendan teisiti' },
    { id: 'B', label: 'B · Pakun Rasmusele midagi juurde, et vahetus kestaks kauem' },
    { id: 'C', label: 'C · Kaia võtab, mida saab, ülejäänu arutan Kristiga' },
    { id: 'D', label: 'D · Ei kinnita veel midagi: kaalun enne, mis on minu varuvariant' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mida pakud, kellele ja mis ajaks, kuidas arvestad Kristi tingimustega ning mida teed siis, kui kokkulepe ei kata kogu kursust. Kasuta tingivat kõneviisi.',
  minWords: 50, carry: 'pakkumine', carryLabel: 'Minu pakkumine → tund 8',
}), 'Õpilane teeb konkreetse pakkumise juhi tingimuste piires; iga põhjendatud variant on lubatud.');
const analyse7 = stage(purpose(block('007_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb pakkumine on veenvam?',
  instruction: 'Üliõpilane palub õppejõult kursusetöö tähtaja pikendamist. Kumb pakkumine on veenvam?',
  options: [
    { id: '1', label: '„Ma tahaksin natuke rohkem aega. Mul on praegu väga palju tööd.”' },
    { id: '2', label: '„Kas ma võiksin töö esitada 15. mai asemel 22. mail? Saadaksin teile juba 10. mail kava ja esimese peatüki, et näeksite, et töö liigub.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb teise pakkumise veenvaks (päev, vastutasu, kontroll)? Kirjuta oma pakkumisest üks sama täpne lause.', minWords: 20, carry: '',
}), 'Õpilane näeb konkreetse pakkumise osi teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase7 = block('007_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Ivan tahab kodupäeva', text: 'Sinu tuttav Ivan töötab raamatupidajana. Ta sõidab tööle tund aega ühes suunas ja tahaks kolmapäeviti kodus töötada. Tema juht kardab, et kolleegid ei saa Ivanilt kiiresti vastust.' }, 'half');
const newCaseTalk7 = purpose({ ...B.speaking('007_p_newcase_talk', 'Aita Ivanil pakkumine teha.',
  'Räägi 2 minutit ilma paberita: mis on Ivani huvi, mis on juhi huvi ja milline konkreetne pakkumine sobiks mõlemale. Kasuta tingivat kõneviisi.',
  ['Ivani huvi', 'Juhi huvi', 'Pakkumine ja katseaeg'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine töö, sama oskus — pakkumine, mis arvestab teise poole huviga.');
const crit7 = criteria('007_p_criteria', [
  { name: 'Pakkumine', d0: 'Ma ainult nõudsin.', d1: 'Pakkusin, aga üldiselt.', d2: 'Pakkusin konkreetsed päevad ja seda, mida annan vastu.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kuidas uus info minu pakkumist mõjutab, ja põhjendasin oma otsust.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud Kristi tingimusi.', d1: 'Küsisin, aga ei kirjutanud tähtaega üles.', d2: 'Teadsin, millega Kristi ei nõustu, ning kirjutasin tingimused ja tähtaja üles.' },
  { name: 'Keel', d0: 'Ma ei kasutanud tingivat kõneviisi.', d1: 'Kasutasin tingivat ainult pealauses.', d2: 'Kasutasin „Kui ma saaksin …, teeksin …” ja „Ma oleksin nõus …”.' },
]);
const msg7 = purpose(B.examWriting('007_t_rasmus', 'Sõnum Rasmusele.', 'Kirjuta ilma näidiseta, umbes 80–100 sõna.', 'kiri', {
  situation: 'Vasta Rasmusele tema sõnumile. Kui sa ei vaheta temaga, ütle seda viisakalt ja põhjenda.',
  points: ['täna teda vastuse eest', 'kirjuta, mida sa pakud või miks sa ei vaheta', 'nimeta Kristi tingimused (kirjalik kinnitus ja tähtaeg)', 'küsi, mida ta aprillist teab'],
  words: [80, 100], opening: 'Tere, Rasmus!', closing: 'Tervitades',
}), 'Mitteametlik kiri kolleegile: pakkumine ja tingimused.');
const voice7 = purpose({ ...B.speaking('007_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Mida juht ütles?” Salvesta 60–90-sekundiline vastus: mida sa pakkusid, mida Kristi ütles ja mis juhtus Rasmusega.',
  ['Mida pakkusin?', 'Mida Kristi ütles?', 'Mis edasi?'], [60, 90], 'Ma pakkusin, et … · Kristi oleks nõus, kui … · Kui Rasmus …, siis …') },
'Õpilane jutustab sõbrale läbirääkimise kokku: mida pakkus, mida juht vastas ja mis edasi saab.');
const vocab7 = vocab('007_t_vocab', 'pakkumine, pakkuma (mida kellele), vastu pakkuma, tingimus, kinnitama, kirjalik kinnitus, katseaeg, üle vaatama, ummikusse jõudma, veenev, konkreetne, nõudlik, eelis', ['seisukoht', 'huvi', 'erand']);
const desk7 = answersAtHome('007_t_desk', 'Kristi vastused, Rasmuse sõnum ja arvutuse võti', [
  `Kristi (kaart B): iga päev kaks hilist; igaühel vähemalt ${KRISTI_MIN} hilist kahe nädala jooksul — vähemaga erandit ei tee; vahetus sobib, kui mõlemad kinnitavad kirjalikult ja kiri jõuab temani ${estDate(ASK_BY, { case: 'ks' })}; katseaeg ${estDate(TRIAL.from)} – ${estDate(TRIAL.to)}; varem alustada (7.00) ei saa, telefon avatakse kell 8.`,
  `Rasmus (uudis): vahetab kindlalt ainult veebruaris ja märtsis (kuni ${estDate(RASMUS_UNTIL)}); aprilli kohta ei tea veel.`,
  `Arvutus: annan ära — ${keyLine(ROWS7, 'give', { format: String })}; saan juurde — ${keyLine(ROWS7, 'get', { format: String })}; minu hilised pärast — ${keyLine(ROWS7, 'after', { format: String })}; probleemipäevi jääb — ${keyLine(ROWS7, 'left', { format: String })}.`,
  'Artikli lünkade järjekord: lõik 1 „Tegelikult on enamik juhte …”, 2 „Kui räägitakse ainult seisukohtadest …”, 3 „Seepärast on hea pakkumine …”, 4 „Palju parem on öelda …”, 5 „Katseaja lõpus …”, 6 „Kes oma varuvarianti ei tea …”. Üle jääb: „… alles siis, kui graafik on juba valmis.”',
]);
const TEACHER_PAGE_7 = {
  goal: 'Ученик делает руководителю конкретное предложение: читает статью (Harno R4 — вставить предложения, одно лишнее), считает, что каждое из трёх предложений значит в графике, разговаривает с Кристи (закрытая карточка: её предел и условия) и после новости (Расмус только февраль–март) формулирует своё предложение. Грамматика: условное в предложениях и условиях (Kui ma saaksin …, teeksin …).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → «Mida me teame» → расчёт трёх предложений → разговор с Кристи → новость → «Minu pakkumine». Статья и Märka — дома по листу Vali.',
  hook: 'Без подсказки: «Mida sa Kristile pakuksid — mitte nõuaksid?»',
  plan: [
    '0–7: Meenuta — выбор урока 6 по памяти; пропустившим — пример и блок «Mida me teame».',
    '7–22: Avasta — цель → статья (R4, 6 пропусков + лишнее предложение) → обсуждение: какой совет подходит мне.',
    '22–30: Märka — võtad/võtaksid, oleksin nõus …, kui; правило по кнопке; три фразы для Кристи.',
    '30–42: Harjuta — расчёт A/B/C по черновику (ключ ниже).',
    '42–72: Kasuta — разговор с Кристи (карточка B) → новость Расмуса → «Minu pakkumine» → полоса.',
    '72–80: Analüüsi — две просьбы о продлении срока.',
    '80–90: Kontrolli — Иван и домашний день, 2 минуты → самооценка. Дома: сообщение Расмусу, голосовое Лийне.',
  ],
  sources: `Расчёт (2 недели): ${ROWS7.map((r) => `${OFFERS[r.branch].label}: отдаю ${r.give}, получаю ${r.get}, у меня после ${r.after}, проблемных дней ${r.left}, коллегам +${r.others}`).join('; ')}. A нарушает предел Кристи (${R7('after').A} < ${KRISTI_MIN}); B — обмен день за день: Расмус берёт 1T, 1N, 2T, ученик — 1K, 2E, 2K (1E нельзя: ученик уже поздно); у Расмуса остаётся ${conflicts(SWAP, 'rasmus')} проблемный понедельник (1E). C — Кайя может взять только 1T (1N и 2T она уже поздно) → ${R7('after').C} поздних, ${R7('left').C} проблемных дня. Карточка B (Кристи): минимум ${KRISTI_MIN}; обмен — письменно обоими до ${estDate(ASK_BY)}; испытательный срок ${estDate(TRIAL.from)}–${estDate(TRIAL.to)}; начать в 7.00 нельзя. Новость: Расмус только февраль–март. Все варианты A–D допустимы при обосновании; D — правильный ход для урока 8 (запасной вариант).`,
  groups: 'Пара: A — работник, B — Кристи (карточка в ключе), затем смена (домашний день по пятницам). Один на один: вы — Кристи. Группа 3–4: Кристи + работник + наблюдатель отмечает конкретность (дни, срок, что даю взамен).',
  errors: [
    '«Kui sa võtaksid minu teisipäeva, ma võtan sinu esmaspäeva» — … võtaksin ma (предложение: обе части в условном).',
    '«Ma oleksin nõus, kui sa võtad» (предложение) — … kui sa võtaksid (обе части в условном; «ma oleks» — допустимая краткая форма).',
    '«Kui ma saaksin lahkuma» — kui ma saaksin lahkuda (saama + da).',
    'Предложение без срока — спросите «Mis ajast ja mis ajani?»',
  ],
  notes: [
    'Карточка B (Кристи) — в ключе у «Räägi Kristiga». Новость — после разговора; на бумаге прочитайте её вслух.',
    'Фирма, люди и правила вымышлены (учебный пример).',
    'Оценка 0/1/2 + «pole andmeid»: Pakkumine · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 8 „Kus on minu piir?” — the fallback and the limit; final: the agreement =================================
const L8 = 'b2v7-008';
const R8 = (f, scenario = 'enne') => byBranch(ROWS8, f, { scenario });
const recall8 = purpose(B.planning('008_d_recall', 'Mida sa pakkusid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 7 ribaga „Minu otsus”.', ['Minu pakkumine (A–D)', 'Kristi tingimused', 'Mis jäi aprillist lahtiseks?'], 2),
'Õpilane toob pakkumise ja lahtise küsimuse peast — täna otsib ta oma piiri.');
const missed8 = missed('008', 7, `Kristi tingimused: igaühel vähemalt ${KRISTI_MIN} hilist kahe nädala jooksul; vahetus kirjalikult ${estDate(ASK_BY, { case: 'ks' })}; katseaeg veebruar–aprill. Rasmus vahetab kindlalt ainult veebruaris ja märtsis. Näide: „Vahetan Rasmusega veebruaris ja märtsis. Aprillist pean leidma teise lahenduse.”`);
const goal8 = block('008_d_goal', 'text', 'white', '', {
  heading: 'Mis siis, kui kokkulepet ei tule?',
  text: `Rasmus lubab vahetust ainult märtsi lõpuni, aga kursus kestab ${estDate(COURSE.to, { case: 'ni' })}. Enne kui temaga uuesti räägid, pead teadma oma **varuvarianti**: mida teed aprillis ja mais, kui kokkulepet ei tule. Kuula kõigepealt raadiosaadet.`,
});
const SHOW_8 = [
  'Jaan: Tere õhtust! Saates „Tööelu” räägime täna sellest, kus on läbirääkimistel piir. Stuudios on ametiühingu esindaja Merle Kask ja väikeettevõtja Andres Mets. Merle, millal peaks töötaja ütlema „ei”?',
  'Merle: Siis, kui kokkulepe on halvem kui see, mis juhtub ilma kokkuleppeta. Paljud töötajad nõustuvad esimese pakkumisega, sest kardavad konflikti. Hiljem nad kahetsevad. Ma kuulen sageli lauset: „Oleksin pidanud rohkem küsima.”',
  'Andres: Ma olen nõus, aga vaatan seda ka teiselt poolt. Kui töötaja ütleb kohe: „See on minu piir, rohkem ma ei arutagi,” siis tunnen end nurka surutuna. Piiri on hea teada, aga seda ei pea kohe lauale panema.',
  'Jaan: Andres, mida te ise teete, kui töötaja palub erandit?',
  'Andres: Küsin kõigepealt, mis on tegelik vajadus. Eelmisel aastal tahtis üks müüja reedeti vaba olla. Selgus, et ta õpib kaugõppes ja eksamid on reedeti ainult kevadel. Leppisime kokku, et ta on vaba ainult märtsist maini. Kui ma oleksin kohe keeldunud, oleksin hea töötaja kaotanud.',
  'Merle: Just see on oluline: kokkulepe võib olla ajutine. Ei pea otsustama kogu eluks.',
  'Jaan: Merle, kuidas töötaja oma piiri leiab?',
  'Merle: Ta peaks võrdlema oma võimalusi. Näiteks: kui juht ei nõustu, kas ma saan võtta palgata vaba aega? Kui palju see maksab? Kas on mõni odavam või lihtsam lahendus? Kui inimene teab, et tal on hea varuvariant, räägib ta rahulikumalt.',
  'Andres: Ja ausalt öeldes näeb juht seda kohe. Rahulik töötaja on parem partner kui hirmunud töötaja.',
  'Jaan: Kas kokkulepe peab alati olema kirjalik?',
  'Merle: Minu meelest jah. Suuline lubadus ununeb, eriti kui juht vahetub.',
  'Andres: Väikeses firmas piisab vahel ka e-kirjast. Aga mõni rida peab kirjas olema: kes, mis ajast ja kui kauaks.',
  'Jaan: Viimane küsimus: mida te oleksite teinud teisiti, kui saaksite alustada uuesti?',
  'Andres: Ma oleksin varem töötajatelt küsinud, mis neile sobib. Graafiku tegin aastaid üksi.',
  'Merle: Mina oleksin inimestele varem õpetanud, et „ei” ütlemine ei ole ebaviisakas.',
  'Jaan: Aitäh mõlemale!',
];
const show8 = purpose(B.examListen('008_d_show', 'Kuulamine: arutelu „Tööelus”.', 'Loe väited läbi. Kuulad saadet kaks korda, nagu eksamil. Märgi, kas väide on õige või vale.', 'truefalse', SHOW_8, [
  ['Merle sõnul nõustuvad paljud töötajad esimese pakkumisega, sest kardavad konflikti.', true],
  ['Andrese arvates peaks töötaja oma piiri kohe alguses välja ütlema.', false],
  ['Andrese müüja tahtis reedeti vaba olla, sest tal oli teine töö.', false],
  ['Andres ja müüja leppisid kokku ajutise lahenduse.', true],
  ['Merle soovitab enne läbirääkimist oma võimalusi võrrelda.', true],
  ['Andrese arvates ei märka juht, kas töötajal on varuvariant.', false],
  ['Mõlema arvates peab vähemalt kokkuleppe põhiinfo kirjas olema.', true],
  ['Andres oleks pidanud graafiku tegemisel töötajatelt varem küsima.', true],
], 'g_read', 2), 'Harno L4 (lühendatud: kolm kõnelejat, kaheksa väidet) — piir, varuvariant, ajutine ja kirjalik kokkulepe.');
const options8 = block('008_d_options', 'text', 'white', '', {
  heading: 'Minu võimalused aprillis ja mais (kui Rasmus ei vaheta)',
  text: [
    `Aprillist kursuse lõpuni (${estDate(COURSE.to)}) on **${AM_DAYS} kursusepäeva** (teisipäevad ja neljapäevad). Mustandi järgi oled neist **${SCEN8.enne.lateDays} päeval** hilises vahetuses.`,
    `**1 · Palgata tunnid.** Hilisest vahetusest lahkud kell ${LEAVE}; kolm tundi kuni ${LATE.to} jääb palgata. Tunnitasu ${euro(WAGE)}.`,
    `**2 · Veebirühm.** Lähed kursuse veebirühma ja vaatad tunde salvestusena. Üleminek maksab ühe korra ${euro(ONLINE_FEE)}.`,
    `**3 · Kaia võtab osa.** Kaia saab võtta ainult need päevad, kui ta ise ei ole hilises vahetuses: aprillis–mais **${KAIA_COVERS} päeva**. Ülejäänud päevadel palgata tunnid.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const notice8 = block('008_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **nõustuksin** pakkumisega. — Ma **oleksin nõustunud** pakkumisega.',
    '2) Sa **peaksid** rohkem küsima. — Sa **oleksid pidanud** rohkem küsima.',
    '3) **Kui** ma **teaksin** oma piiri, … — **Kui** ma **oleksin teadnud** oma piiri, …',
    'Kumb lause räägib praegusest või tulevikust, kumb sellest, mida enam muuta ei saa? Kuidas teine vorm on tehtud?',
  ].join('\n'),
}, 'half');
const rule8 = block('008_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Tingiva kõneviisi minevik** = olema tingivas (oleksin, oleksid, oleks, oleksime, oleksite, oleksid) + **-nud**-vorm: oleksin nõustunud, oleks pidanud.',
    'Kasutame, kui räägime sellest, mis oleks võinud juhtuda, aga ei juhtunud: „Kui ma oleksin teadnud, oleksin rohkem küsinud.”',
    'Vene keeles: *я бы согласился (тогда) · тебе надо было спросить*',
  ],
}, 'half');
const mine8 = purpose(B.planning('008_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma läbirääkimise kohta.', ['Kui ma oleksin varem teadnud, …', 'Ma oleksin pidanud …', 'Ma ei nõustuks lahendusega, mis …'], 2),
'Õpilane sõnastab tagantjärele tarkuse ja oma piiri.');
const calc8 = purpose(block('008_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab mulle kõige vähem?',
  instruction: `Mustandi järgi oled aprillis ja mais hilises vahetuses ${SCEN8.parast.lateDays} teisipäeval ja ${SCEN8.enne.lateDays - SCEN8.parast.lateDays} neljapäeval; Kaia saab üle võtta ${KAIA_COVERS} teisipäeva. Arvuta iga võimaluse kohta: mitu tundi jääb palgata ja palju see maksab. Tunnitasu ${euro(WAGE)}.`,
  columns: Object.values(FALLBACKS).map((f) => f.label),
  rows: [
    { label: 'Hiline vahetus kursusepäeval', values: calcRows(ROWS8, ['lateDays'], { scenario: 'enne' }).map((r) => r.values[0]) },
    { label: 'Neist katab Kaia', values: calcRows(ROWS8, ['kaia'], { scenario: 'enne' }).map((r) => r.values[0]) },
    { label: 'Palgata tunde päevas', values: calcRows(ROWS8, ['perDay'], { scenario: 'enne' }).map((r) => r.values[0]) },
    { label: 'Ühekordne tasu (€)', values: calcRows(ROWS8, ['fee'], { scenario: 'enne' }).map((r) => r.values[0]) },
  ],
  ask: [
    { key: 'unpaid', label: 'Palgata tunde kokku', answers: Object.values(R8('unpaid')) },
    { key: 'cost', label: 'Kulu kokku (€)', answers: Object.values(R8('cost')) },
  ],
  unit: '',
}), 'Õpilane arvutab oma varuvariandi hinna — see on tema läbirääkimise piir.');
const calcHelp8 = help('008_p_calchelp', [
  'Palgata tunde = (hilised päevad − Kaia päevad) × tunnid päevas. Veebirühmas palgata tunde ei ole.',
  `Kulu = palgata tunnid × ${WAGE} € + ühekordne tasu.`,
  'Kõige odavam võimalus on sinu varuvariant: kokkulepe peab olema sellest parem.',
]);
const rasmus8 = stage(purpose(teach(block('008_p_rasmus', 'infogap', 'white', 'g_use', {
  title: 'Läbirääkimine Rasmusega.',
  instruction: 'Õpetaja annab ühele teist Rasmuse kaardi B. Ära näita oma kaarti. Individuaaltunnis on Rasmus õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled töötaja. Sinu varuvariant on arvutuses kirjas. **Sinu eesmärk:** saada teada, mida Rasmus aprillis ja mais saab teha ja mida ta vastu tahaks. Võrdle tema pakkumist oma varuvariandiga. Ära nõustu kohe — ütle, mida sa veel arvesse võtad. Kirjuta kokkulepe või „kokkulepet ei tulnud” üles.\n\n**Rollivahetus:** nüüd oled sina Kaia. Sa tahad rohkem hiliseid vahetusi, aga mitte üle seitsme kahe nädala jooksul. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled Rasmus. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Naise graafik selgus. **Aprillis** saad teisipäeviti ja neljapäeviti hilja jääda — aga ainult siis, kui töötaja võtab aprillis sinu **reedesed** hilised vahetused (tahad reede õhtuti perega olla). **Mais** ei saa sa mingil juhul: naine on mais õhtuti koolitusel. Kui töötaja ütleb, et tal on odavam varuvariant, ära solvu: ütle, et saad aru. Kokkulepe peab olema kirjalik, sest Kristi nõuab seda.\n\n**Rollivahetus:** nüüd oled sina töötaja. Küsi Kaialt, kas ta võtaks sinu reedeseid hiliseid vahetusi ja mitu ta kõige rohkem võtaks.`,
  foundPrompt: 'Mida Rasmus pakkus ja milleni jõudsite?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Rasmuse vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Расмус. Апрель — только в обмен на пятницы; май — твёрдое «нет». Если ученик сравнивает с запасным вариантом (90 €) и отказывается от апреля — это сильный, а не слабый ход.'),
'Infolünk: Rasmuse tingimus ja piir selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist8 = block('008_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kursuse korraldaja kirjutas.',
  lockText: 'Ava alles pärast läbirääkimist Rasmusega.',
  from: 'Kursuse korraldaja',
  text: '„Alates aprillist on **neljapäevased** tunnid ka salvestusena — neid võib vaadata hiljem, tasuta. **Teisipäeviti** on rühmatöö ja kohal tuleb olla.” Mitu probleemipäeva jääb? Kas sinu piir muutub?',
});
const recalc8 = purpose(block('008_p_recalc', 'calc', 'blue', 'g_use', {
  title: 'Arvuta uuesti pärast uudist.',
  instruction: 'Ava enne uudis. Kirjuta uudise järgi, mitu hilist kursusepäeva jääb, ja arvuta uuesti.',
  columns: Object.values(FALLBACKS).map((f) => f.label),
  rows: [
    { label: 'Neist katab Kaia', values: calcRows(ROWS8, ['kaia'], { scenario: 'parast' }).map((r) => r.values[0]) },
    { label: 'Palgata tunde päevas', values: calcRows(ROWS8, ['perDay'], { scenario: 'parast' }).map((r) => r.values[0]) },
    { label: 'Ühekordne tasu (€)', values: calcRows(ROWS8, ['fee'], { scenario: 'parast' }).map((r) => r.values[0]) },
  ],
  ask: [
    { key: 'lateDays', label: 'Hilisi kursusepäevi pärast uudist', answers: Object.values(R8('lateDays', 'parast')) },
    { key: 'unpaid', label: 'Palgata tunde kokku', answers: Object.values(R8('unpaid', 'parast')) },
    { key: 'cost', label: 'Kulu kokku (€)', answers: Object.values(R8('cost', 'parast')) },
  ],
  unit: '',
}), 'Õpilane näeb, kas uudis muudab tema varuvarianti ja piiri.');
const final8 = purpose(block('008_p_final', 'decision', 'blue', 'g_use', {
  title: 'Minu kokkulepe.',
  instruction: 'Arvesta läbirääkimist ja kursuse uudist (paberil loeb õpetaja selle ette).',
  options: [
    { id: 'A', label: 'A · Vahetus Rasmusega tema tingimusel; ülejäänud aja katan varuvariandiga' },
    { id: 'B', label: 'B · Vahetus ainult seni, kuni Rasmus lubas; edasi veebirühm' },
    { id: 'C', label: 'C · Vahetus seni, kuni Rasmus lubas; edasi Kaia ja mõni palgata tund' },
    { id: 'D', label: 'D · Ei nõustu Rasmuse tingimusega; palun Kristilt uut lahendust' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: milleni jõudsid, kuidas see on parem kui sinu varuvariant, mis on sinu piir (millega sa ei nõustuks) ja mida oleksid teinud teisiti. Kasuta vähemalt üht tingiva mineviku vormi.',
  minWords: 50, carry: 'kokkulepe ja piir', carryLabel: 'Minu kokkulepe ja piir → tund 9 (ja moodul 12)',
}), 'Õpilane võrdleb kokkulepet oma varuvariandiga; iga põhjendatud tee on lubatud.');
const analyse8 = stage(purpose(block('008_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vastus hoiab piiri?',
  instruction: 'Mari müüb oma vana jalgratast 150 euroga. Ostja pakub 90 eurot. Mari teab, et teine ostja on valmis maksma 120. Kumb vastus on parem?',
  options: [
    { id: '1', label: '„No olgu, võtke 90 eest. Ma ei taha vaielda.”' },
    { id: '2', label: '„Aitäh pakkumise eest. Mul on teine huviline, kes maksaks 120. Kui te pakute 130, on ratas teie.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on Mari varuvariant ja kus on tema piir? Kirjuta oma kokkuleppe kohta üks lause, kus on sinu piir.', minWords: 20, carry: '',
}), 'Õpilane näeb varuvariandi ja piiri mõju teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase8 = block('008_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Mari vannituba', text: 'Mari tahab vannitoa remonti teha. Meister küsib **2 400 €** ja saab alustada järgmisel nädalal. Teine meister küsib **1 900 €**, aga alustab alles kahe kuu pärast. Mari peab vannitoa valmis saama enne, kui ema külla tuleb.' }, 'half');
const newCaseTalk8 = purpose({ ...B.speaking('008_p_newcase_talk', 'Aita Maril piiri leida.',
  'Räägi 2 minutit ilma paberita: mis on Mari varuvariant, mida ta võiks esimesele meistrile pakkuda ja millal ta peaks ütlema „ei”.',
  ['Varuvariant', 'Pakkumine', 'Piir'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine valdkond, sama oskus — varuvariant, pakkumine, piir.');
const crit8 = criteria('008_p_criteria', [
  { name: 'Varuvariant', d0: 'Ma ei arvutanud võimalusi.', d1: 'Arvutasin, aga ei leidnud odavaimat.', d2: 'Leidsin oma varuvariandi ja ütlesin, kus on minu piir.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Arvutasin uuesti ja põhjendasin, kas mu kokkulepe muutub.' },
  { name: 'Läbirääkimine', d0: 'Nõustusin kohe või katkestasin vestluse.', d1: 'Küsisin, aga ei võrrelnud varuvariandiga.', d2: 'Küsisin tingimused, võrdlesin varuvariandiga ja ütlesin oma otsuse.' },
  { name: 'Keel', d0: 'Tingiva mineviku vorme ei olnud.', d1: 'Üks vorm oli õige.', d2: 'Kasutasin õigesti: oleksin pidanud, oleks olnud, kui oleksin teadnud.' },
]);
const confirm8 = purpose(B.examWriting('008_t_confirm', 'Kokkuleppe kinnitus.', 'Kirjuta ilma näidiseta, umbes 100–120 sõna.', 'poolametlik', {
  situation: 'Kristi nõuab vahetuse kohta kirjalikku kinnitust. Kirjuta talle e-kiri (koopia Rasmusele). Kui sa Rasmusega ei vahetanud, kirjuta Kristile, kuidas lahendad kursusepäevad ise.',
  points: ['kirjuta, milleni jõudsite (või et kokkulepet ei tulnud)', 'nimeta päevad ja ajavahemik', 'kirjuta, mis juhtub aprillist või mais', 'palu kinnitust'],
  words: [100, 120], opening: 'Tere, Kristi!', closing: 'Lugupidamisega',
}), 'Poolametlik kinnitus: kes, mis ajast ja kui kauaks — iga haru saab kirjutada.');
const voice8 = purpose({ ...B.speaking('008_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Kas leppisite kokku?” Salvesta 60–90-sekundiline vastus: milleni jõudsid, mis oli sinu varuvariant ja mida oleksid teinud teisiti.',
  ['Milleni jõudsin?', 'Mis oli varuvariant?', 'Mida oleksin teinud teisiti?'], [60, 90], 'Me leppisime kokku, et … · Kui ta poleks nõustunud, oleksin … · Ma oleksin pidanud …') },
'Õpilane räägib tagantjärele, kasutades tingiva mineviku vorme.');
const vocab8 = vocab('008_t_vocab', 'piir, varuvariant, palgata puhkus, ühekordne tasu, salvestus, veebirühm, ajutine, kahetsema, nurka suruma, lauale panema, kokkuleppele jõudma, keelduma (millest)', ['pakkumine', 'tingimus', 'katseaeg']);
const desk8 = answersAtHome('008_t_desk', 'Rasmuse vastused, kursuse uudis ja arvutuse võti', [
  'Rasmus (kaart B): aprillis võib teisipäeviti ja neljapäeviti hilja jääda, kui sina võtad aprillis tema reedesed hilised vahetused; mais mitte mingil juhul (naine on koolitusel); kokkulepe kirjalikult.',
  'Kursus (uudis): alates aprillist neljapäevased tunnid ka salvestusena (tasuta); teisipäeviti tuleb kohal olla.',
  `Arvutus enne uudist: palgata tunde — ${keyLine(ROWS8, 'unpaid', { scenario: 'enne', format: String })}; kulu — ${keyLine(ROWS8, 'cost', { scenario: 'enne' })}. Pärast uudist (ainult teisipäevad, ${SCEN8.parast.lateDays} hilist päeva): palgata tunde — ${keyLine(ROWS8, 'unpaid', { scenario: 'parast', format: String })}; kulu — ${keyLine(ROWS8, 'cost', { scenario: 'parast' })}. Varuvariant on mõlemal juhul veebirühm (${euro(LIMIT)}).`,
  'Raadio: õige 1, 4, 5, 7, 8; vale 2, 3, 6.',
]);
const TEACHER_PAGE_8 = {
  goal: 'Предел и запасной вариант: ученик слушает ток-шоу (Harno L4, три голоса, верно/неверно), считает стоимость трёх вариантов на апрель–май, договаривается с Расмусом (закрытая карточка), получает новость курса и фиксирует договорённость и свой предел. Грамматика: условное прошедшее (oleksin nõustunud, oleks pidanud). Предел из этого урока возвращается в модуле 12.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → варианты на апрель–май → расчёт → переговоры с Расмусом → новость → «Minu kokkulepe». Ток-шоу и Märka — дома по листу Vali.',
  hook: 'Без подсказки: «Mis sa teeksid, kui Rasmus ütleks „ei”?»',
  plan: [
    '0–7: Meenuta — предложение урока 7 и открытый вопрос (апрель).',
    '7–22: Avasta — цель → ток-шоу «Tööelu» (2 раза, 8 утверждений) → варианты на апрель–май.',
    '22–30: Märka — nõustuksin / oleksin nõustunud, peaksid / oleksid pidanud; три фразы.',
    '30–42: Harjuta — расчёт запасного варианта (ключ ниже).',
    '42–72: Kasuta — переговоры с Расмусом (карточка B) → новость курса → пересчёт → «Minu kokkulepe» → полоса (сохранить для модуля 12).',
    '72–80: Analüüsi — Мари продаёт велосипед.',
    '80–90: Kontrolli — ремонт ванной, 2 минуты → самооценка. Дома: письменное подтверждение Кристи, голосовое Лийне.',
  ],
  sources: `Курс апрель–${estDate(COURSE.to)}: ${AM_DAYS} дней (вт+чт), из них по черновику ученик поздно ${SCEN8.enne.lateDays} (3 из 4 в цикле); вторников ${AM_TUE}, поздно ${SCEN8.parast.lateDays}. Кайя может взять 1T в каждом цикле = ${KAIA_COVERS} дня. До новости: ${ROWS8.filter((r) => r.scenario === 'enne').map((r) => `${FALLBACKS[r.branch].label}: ${r.unpaid} ч → ${euro(r.cost)}`).join('; ')}. После новости (только вторники): ${ROWS8.filter((r) => r.scenario === 'parast').map((r) => `${FALLBACKS[r.branch].label}: ${r.unpaid} ч → ${euro(r.cost)}`).join('; ')}. Запасной вариант = веб-группа ${euro(LIMIT)} в обоих сценариях → предел: не соглашаться на то, что хуже веб-группы. Карточка B (Расмус): апрель — только за его пятничные поздние смены; май — нет. Поскольку веб-группа покрывает и апрель, и май за ${euro(ONLINE_FEE)}, отказ от апрельского обмена (вариант B) не слабее A: A даёт живые занятия в апреле ценой лишних пятниц (+${euro(BONUS)} надбавки за смену). Все варианты A–D допустимы при обосновании; D — если ученик просит Кристи (её минимум ${KRISTI_MIN}). Мари: варувариант 120 €, предел ≥ 120.`,
  groups: 'Пара: A — работник, B — Расмус (карточка в ключе), затем смена (Кайя). Один на один: вы — Расмус. Группа 3–4: Расмус + работник + наблюдатель отмечает, назвал ли работник свой запасной вариант.',
  errors: [
    '«Ma oleksin nõustuma» — oleksin nõustunud (olema + -nud).',
    '«Kui ma teadsin, ma oleksin küsinud» — kui ma oleksin teadnud, oleksin küsinud.',
    '«Sa peaksid rohkem küsima» о прошлом — sa oleksid pidanud rohkem küsima.',
    'Соглашается сразу — спросите «Kas see on parem kui sinu varuvariant?»',
  ],
  notes: [
    'Ток-шоу (текст): ' + SHOW_8.join(' '),
    'Карточка B (Расмус) — в ключе у «Läbirääkimine Rasmusega». Новость — после переговоров; на бумаге прочитайте её вслух.',
    'Полоса «Minu kokkulepe ja piir» нужна в модуле 12 (переговоры с городом): попросите сохранить.',
    'Оценка 0/1/2 + «pole andmeid»: Varuvariant · Uus info · Läbirääkimine · Keel.',
  ],
};

// ==== LESSON 9 „Kokkulepe ja tiim” — fairness for the whole team; final: how do we make the March schedule? =========
const L9 = 'b2v7-009';
const TOOMAS_9 = 'Tere! Kuulsin, et te Rasmusega vahetate päevi. Mul pole selle vastu midagi, aga miks me seda kõik koos ei arutanud? Mul on reedeti kell viis lastetrenn, ma treenin poisse jalgpallis. Mustandis olen ühel reedel hilises vahetuses ja keegi ei ole minult küsinud, kas mul oleks vaja vahetada. Kui me oleksime graafiku koos teinud, oleks see olnud kõigile õiglasem.';
const recall9 = purpose(B.planning('009_d_recall', 'Milleni sa jõudsid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 8 ribaga „Minu otsus”.', ['Minu kokkulepe (A–D)', 'Minu varuvariant ja piir', 'Mis jäi lahtiseks?'], 2),
'Õpilane toob kokkuleppe peast — täna vaatab ta, mida see tähendab teistele.');
const missed9 = missed('009', 8, `Näide: „Vahetan Rasmusega veebruaris ja märtsis (minu teisipäevad ja neljapäevad tema esmaspäevade ja kolmapäevade vastu). Aprillist lähen kursuse veebirühma (${euro(ONLINE_FEE)}). Minu piir: ma ei nõustu lahendusega, mis on halvem kui veebirühm.”`);
const goal9 = block('009_d_goal', 'text', 'white', '', {
  heading: 'Sinu kokkulepe ja tiim',
  text: 'Sinu kokkulepe mõjutab ka teisi. Toomas saatis tiimi vestlusse häälsõnumi. Kuula, mis teda häirib. Siis vaata graafikut: kellel on veel probleemipäevi?',
});
const toomas9 = block('009_d_toomas', 'chat', 'white', 'g_read', {
  title: 'Toomase häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mis Toomast häirib? Mis on tema huvi? Mida ta oleks tahtnud?',
  people: [{ id: 't', name: 'Toomas', initials: 'T' }],
  messages: [{ from: 't', text: '', time: '16.48', audio: voice(L9, 'toomas-9.mp3', 25), transcript: TOOMAS_9 }],
}, 'half');
const facts9 = block('009_d_facts', 'text', 'white', '', {
  heading: 'Kõigi soovid ja kaks graafikut',
  text: [
    '**Sina:** teisipäeval ja neljapäeval ei saa hilises vahetuses olla (kursus). **Rasmus:** esmaspäeval ja kolmapäeval ei saa hilises vahetuses olla (lasteaed). **Kaia:** teisipäeval ja neljapäeval ei saa varajases vahetuses olla (loengud). **Toomas:** reedel ei saa hilises vahetuses olla (trenn).',
    `**Mustand**\n\n${gridText(DRAFT)}`,
    `**Mustand + vahetus Sina ↔ Rasmus**\n\n${gridText(SWAP)}`,
    GRID_LEGEND,
  ].join('\n\n'),
}, 'half');
const fair9 = purpose(teach(B.planning('009_d_fair', 'Kas Toomasel on õigus?',
  'Arutage paaris või õpetajaga: mis on Toomase seisukoht, mis on tema huvi ja mida sa talle vastaksid? Siis kirjuta.',
  ['Toomase seisukoht', 'Toomase huvi', 'Mida ma talle vastan?'], 2),
'Один на один: спросите «Mida oleksite pidanud teisiti tegema?» Сильный ответ признаёт, что обмен касался только двоих, и предлагает общий график.'),
'Õpilane näeb oma kokkulepet teise inimese silmadega.');
const help9 = help('009_d_help', ['Toomas ei ole vahetuse vastu. Mille vastu ta on?', 'Huvi: mida Toomas reedeti teeb ja mida ta graafikult ootab?', 'Vastus võib alata: „Sul on õigus, me oleksime pidanud …”']);
const notice9 = block('009_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Me **peaksime** graafiku koos tegema.',
    '2) Me **oleksime pidanud** graafiku koos tegema.',
    '3) **Kui** me **oleksime** sinult **küsinud**, **oleks** su reede õhtu vaba **olnud**.',
    '4) **Kui** me **küsiksime** kõigilt, **oleks** graafik õiglasem.',
    'Milline lause on etteheide minevikule ja milline ettepanek tulevikuks?',
  ].join('\n'),
}, 'half');
const rule9 = block('009_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Tulevik / ettepanek: **peaksime**, **küsiksime**, **oleks** — tingiv olevik.',
    'Minevik / etteheide või vabandus: **oleksime pidanud**, **oleksime küsinud** — tingiv minevik.',
    'Vabandus + ettepanek: „Sul on õigus, me oleksime pidanud sinult küsima. Järgmise graafiku võiksime teha koos.”',
  ],
}, 'half');
const mine9 = purpose(B.planning('009_d_mine', 'Minu vastus Toomasele.', 'Kirjuta kolm lauset: tunnista, vabanda ja paku.', ['Sul on õigus, me oleksime pidanud …', 'Kui ma oleksin teadnud …', 'Järgmisel korral võiksime …'], 2),
'Õpilane harjutab vabandust ja ettepanekut õige ajavormiga.');
const COUNT9 = IDS.map((id) => ({ id, draft: conflicts(DRAFT, id), swap: conflicts(SWAP, id) }));
const count9 = purpose(B.table('009_p_count', 'Leia probleemipäevad.',
  'Loe mõlemat graafikut (all). Probleemipäev = inimene on vahetuses, kuhu ta ei saa (vaata kõigi soove). Kirjuta iga inimese kohta arv kahe nädala jooksul.',
  'Inimene, Mustandis, Pärast vahetust Sina ↔ Rasmus',
  [...COUNT9.map((r) => `${PEOPLE[r.id].name} | [${r.draft}] | [${r.swap}]`), `Kokku | [${sum(COUNT9.map((r) => r.draft))}] | [${sum(COUNT9.map((r) => r.swap))}]`]),
'Õpilane näeb: kahe inimese vahetus aitab, aga tiimil jääb probleeme — see viib ühise graafikuni.');
const countHelp9 = help('009_p_counthelp', ['Kaia probleem on varajane vahetus teisipäeval või neljapäeval: kas tema nimi on neil päevadel puudu?', 'Toomas: vaata reedeid. Rasmus: vaata esmaspäevi ja kolmapäevi.', 'Kontrolli, kas sinu nimi on pärast vahetust veel teisipäeval või neljapäeval hilises vahetuses.']);
const toomasTalk9 = stage(purpose(teach(block('009_p_toomas', 'infogap', 'white', 'g_use', {
  title: 'Räägi Toomasega.',
  instruction: 'Õpetaja annab ühele teist Toomase kaardi B. Ära näita oma kaarti. Individuaaltunnis on Toomas õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled töötaja. Vasta Toomase etteheitele ausalt. **Sinu eesmärk:** saada teada, mida Toomas graafikult vajab, mitu hilist vahetust ta kõige rohkem teeks ja kas ta aitaks Rasmust. Paku midagi vastu. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina Kaia. Sul on teisipäeval ja neljapäeval kella 8.15–11.45 loengud. Sa teeksid hea meelega kuni seitse hilist vahetust kahe nädala jooksul. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled Toomas. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Reedeti kell 17 on lastetrenn — seda ära jätta ei saa. Esmaspäeviti ja kolmapäeviti võid hilja olla, aga kahe nädala jooksul **mitte üle ${TEAM_MAX}** hilise vahetuse. Sa tahad, et graafik **korduks iga kahe nädala järel** — siis saad trenne planeerida. Kui keegi võtab sinu 1. nädala reedese hilise vahetuse, võtad sina Rasmuse 1. nädala esmaspäeva. Sa tahad, et märtsi graafiku teeks kogu tiim koos. Kui töötaja vabandab, ütle: „Hea küll, aga järgmine kord koos.”\n\n**Rollivahetus:** nüüd oled sina töötaja. Küsi Kaialt, millal ta ei saa varajases vahetuses olla ja mitu hilist vahetust ta kõige rohkem teeks.`,
  foundPrompt: 'Mida Toomas vajab ja milleni jõudsite?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Toomase vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Тоомас. Смягчайтесь, только если ученик признаёт (oleksime pidanud …) и предлагает что-то. Обмен пятницы на понедельник Расмуса — только на вопрос.'),
'Infolünk: Toomase piir ja pakkumine selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist9 = block('009_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kristi kirjutas tiimile.',
  lockText: 'Ava alles pärast vestlust Toomasega.',
  from: 'Kristi',
  text: `„Märtsi graafiku teete **ise, kogu tiim koos**, ja saadate mulle ${estDate(MARCH_BY, { case: 'ks' })}. Reeglid: iga päev kaks inimest hilises vahetuses; igaühel **${KRISTI_MIN}–${TEAM_MAX}** hilist vahetust kahe nädala jooksul. Kahe inimese vahetused jäävad kehtima katseaja lõpuni.” Kuidas teeksite graafiku?`,
});
const how9 = purpose(block('009_p_how', 'decision', 'blue', 'g_use', {
  title: 'Kuidas edasi?',
  instruction: 'Arvesta Toomase vastuseid ja Kristi sõnumit (paberil loeb õpetaja selle ette). Mida pakud tiimile?',
  options: [
    { id: 'A', label: 'A · Kindel rotatsioon: kõigile võrdselt hilisi, päevad korduvad iga kahe nädala järel' },
    { id: 'B', label: 'B · Soovide järgi: igaüks kirjutab, millal ei saa; kes tahab, teeb rohkem hilisi' },
    { id: 'C', label: 'C · Paarikaupa vahetused nagu minul ja Rasmusel, Kristi kinnitab' },
    { id: 'D', label: 'D · Ei tea veel: pakun, et arutame seda tiimi koosolekul' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: miks see viis on õiglane, kelle probleemi see lahendab, mis võib minna valesti ja mida oleksid tunnis 6 teisiti teinud.',
  minWords: 50, carry: 'graafiku tegemise viis', carryLabel: 'Minu ettepanek tiimile → tund 10',
}), 'Õpilane valib, kuidas tiim otsustab; iga põhjendatud viis on lubatud.');
const analyse9 = stage(purpose(block('009_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vabandus töötab?',
  instruction: 'Naabrid tegid laupäeval hoovis peo ja ei kutsunud üht peret. Kumb vabandus aitab suhteid parandada?',
  options: [
    { id: '1', label: '„Vabandust, aga te ei käi ju kunagi üritustel. Me ei teadnud, et te tahate tulla.”' },
    { id: '2', label: '„Teil on õigus, me oleksime pidanud kõiki kutsuma. Järgmise peo kuulutame trepikojas välja ja küsime enne kõigilt, mis kuupäev sobib.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on teises vabanduses olemas (tunnistus, tingiv minevik, ettepanek)? Kirjuta oma vastus Toomasele ühe lausega ümber.', minWords: 20, carry: '',
}), 'Õpilane näeb vabanduse ja ettepaneku osi teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase9 = block('009_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: kolm sõpra ja üks auto', text: 'Kolm sõpra ostsid koos vana auto. Kaks neist leppisid omavahel kokku, et kasutavad autot nädalavahetustel. Kolmas sai sellest teada alles siis, kui tahtis laupäeval maale sõita.' }, 'half');
const newCaseTalk9 = purpose({ ...B.speaking('009_p_newcase_talk', 'Kuidas olukorda parandada?',
  'Räägi 2 minutit ilma paberita: mis läks valesti, mida oleksid kaks sõpra pidanud tegema ja kuidas nad võiksid edaspidi auto jagamise kokku leppida.',
  ['Mis läks valesti?', 'Mida oleksid pidanud tegema?', 'Kuidas edasi?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teised inimesed, sama oskus — õiglus, vabandus, ühine kokkulepe.');
const crit9 = criteria('009_p_criteria', [
  { name: 'Tiim', d0: 'Ma ei mõelnud teistele.', d1: 'Leidsin ühe kolleegi probleemi.', d2: 'Leidsin kõigi probleemipäevad ja ütlesin, kelle omad jäid alles.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kuidas uus info mõjutab minu ettepanekut, ja põhjendasin.' },
  { name: 'Suhtlus', d0: 'Ma kaitsesin end või ei vastanud.', d1: 'Vabandasin, aga ei pakkunud midagi.', d2: 'Tunnistasin, vabandasin ja pakkusin lahenduse.' },
  { name: 'Keel', d0: 'Ajavormid olid segamini.', d1: 'Osa vorme oli õige.', d2: 'Eristasin: peaksime (edasi) ja oleksime pidanud (minevik).' },
]);
const reply9 = purpose(B.examWriting('009_t_reply', 'Vastus Toomasele ja tiimile.', 'Kirjuta ilma näidiseta, umbes 120–140 sõna.', 'kiri', {
  situation: 'Kirjuta tiimi vestlusse pikem sõnum. Vasta Toomasele ja paku, kuidas märtsi graafik koos teha.',
  points: ['vasta Toomase etteheitele', 'selgita lühidalt oma kokkulepet (või et sul seda ei ole)', 'paku viis, kuidas märtsi graafik teha, ja tähtaeg', 'küsi teistelt, mis neile sobib'],
  words: [120, 140], opening: 'Tere, tiim!', closing: 'Tervitades',
}), 'Kiri mitmele adressaadile: vabandus, selgitus, ettepanek — W1 harjutus enne kaitset.');
const voice9 = purpose({ ...B.speaking('009_t_voice', 'Häälsõnum Liinale.',
  'Liina küsib: „Kuidas tiim sinu vahetusse suhtus?” Salvesta 60–90-sekundiline vastus: mida Toomas ütles, mida sa oleksid pidanud teisiti tegema ja mida nüüd pakud.',
  ['Mida Toomas ütles?', 'Mida oleksin teinud teisiti?', 'Mida pakun?'], [60, 90], 'Toomas ütles, et … · Me oleksime pidanud … · Ma pakun, et …') },
'Õpilane räägib konfliktist ja kasutab tingivat minevikku.');
const vocab9 = vocab('009_t_vocab', 'etteheide, ette heitma, õiglane, ebaõiglane, tunnistama, vabandama (mille pärast), rotatsioon, korduma, kehtima, probleemipäev, arvesse võtma, ühiselt', ['kokkulepe', 'piir', 'varuvariant']);
const desk9 = answersAtHome('009_t_desk', 'Toomase vastused, Kristi sõnum ja tabeli võti', [
  `Toomas (kaart B): reedeti kell 17 lastetrenn; esmaspäeviti ja kolmapäeviti võib hilja olla, kuid kahe nädala jooksul kõige rohkem ${TEAM_MAX} hilist; tahab graafikut, mis kordub iga kahe nädala järel; kui keegi võtab tema 1. nädala reedese hilise, võtab tema Rasmuse 1. nädala esmaspäeva; märtsi graafik koos.`,
  `Kristi (uudis): märtsi graafiku teeb tiim ise, tähtaeg ${estDate(MARCH_BY)}; iga päev kaks hilist; igaühel ${KRISTI_MIN}–${TEAM_MAX} hilist kahe nädala jooksul; vahetused kehtivad katseaja lõpuni.`,
  `Probleemipäevad — mustand: ${COUNT9.map((r) => `${PEOPLE[r.id].name} ${r.draft}`).join(', ')} (kokku ${sum(COUNT9.map((r) => r.draft))}); pärast vahetust: ${COUNT9.map((r) => `${PEOPLE[r.id].name} ${r.swap}`).join(', ')} (kokku ${sum(COUNT9.map((r) => r.swap))}).`,
]);
const TEACHER_PAGE_9 = {
  goal: 'Справедливость для команды: голосовое Тоомаса (упрёк), поиск проблемных дней в черновике и после обмена, разговор с Тоомасом (закрытая карточка), новость — март команда планирует сама (4–6 поздних), выбор способа. Грамматика: условное настоящее (предложение) vs условное прошедшее (упрёк, извинение).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голосовое Тоомаса + два графика → таблица проблемных дней → разговор с Тоомасом → новость → «Kuidas teeme märtsi graafiku?». Märka — дома.',
  hook: 'Без подсказки: «Kas sinu vahetus Rasmusega puudutab ka teisi?»',
  plan: [
    '0–7: Meenuta — договорённость урока 8 и предел.',
    '7–22: Avasta — цель → голосовое Тоомаса (1 раз) → «Kõigi soovid ja kaks graafikut» → «Kas Toomasel on õigus?» после обсуждения.',
    '22–30: Märka — peaksime / oleksime pidanud; извинение + предложение.',
    '30–42: Harjuta — проблемные дни (ключ ниже).',
    '42–72: Kasuta — разговор с Тоомасом (карточка B) → новость Кристи → способ составить график → полоса.',
    '72–80: Analüüsi — два извинения соседям.',
    '80–90: Kontrolli — трое друзей и машина, 2 минуты → самооценка. Дома: сообщение команде (W1-тренировка), голосовое Лийне.',
  ],
  sources: `Проблемные дни (2 недели) — черновик: ${COUNT9.map((r) => `${PEOPLE[r.id].name} ${r.draft}`).join(', ')} = ${sum(COUNT9.map((r) => r.draft))}; после обмена Sina ↔ Rasmus: ${COUNT9.map((r) => `${PEOPLE[r.id].name} ${r.swap}`).join(', ')} = ${sum(COUNT9.map((r) => r.swap))} (у Расмуса 1E, у Кайи ранняя 1T, у Тоомаса поздняя 1R). Карточка B (Тоомас): пятница 17.00; максимум ${TEAM_MAX}; график с повтором каждые 2 недели; за свою пятницу 1R возьмёт понедельник Расмуса 1E. Новость: март — команда сама, ${KRISTI_MIN}–${TEAM_MAX} поздних, до ${estDate(MARCH_BY)}. Ученики без обмена (ветки C/D урока 8) работают с той же таблицей — проблемные дни у них считаются по черновику. Все варианты A–D допустимы при обосновании; график без проблемных дней существует (ключ урока 10).`,
  groups: 'Пара: A — работник, B — Тоомас (карточка в ключе), затем смена (Кайя). Один на один: вы — Тоомас. Группа 3–4: Тоомас + работник + наблюдатель отмечает признание, извинение, предложение.',
  errors: [
    '«Me peaksime sinult küsima» (о прошлом) — me oleksime pidanud sinult küsima.',
    '«Kui me oleksime küsinud, sa saaksid» — … oleksid sa saanud.',
    '«Vabandan selle eest, et …» — норм; «vabandan sind» — vabandust / vabanda mind.',
    'Оправдывается — спросите «Mida sa nüüd pakud?»',
  ],
  notes: [
    'Голосовое Тоомаса (текст): «' + TOOMAS_9 + '»',
    'Карточка B (Тоомас) — в ключе у «Räägi Toomasega». Новость — после разговора; на бумаге прочитайте её вслух.',
    'Оценка 0/1/2 + «pole andmeid»: Tiim · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 10 „Kaitse: tiimi ühine graafik” — Harno S2 + W1 =======================================================
const L10 = 'b2v7-010';
const KRISTI_10 = 'Tere! Märtsi graafik peab mul olema kahekümnendaks veebruariks. Palun tehke paaris üks ettepanek ja tulge reedel kell kümme seda kaitsma. Reeglid on teile teada: iga päev kaks inimest hilises vahetuses ja igaühel neli kuni kuus hilist vahetust kahe nädala jooksul. Mind huvitab eelkõige see, et ettepanek oleks õiglane ja et klientidele vastataks.';
const recall10 = purpose(teach(B.planning('010_d_recall', 'Mida sa tiimile pakkusid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 9 ribaga „Minu otsus”.', ['Minu viis (A–D)', 'Kelle probleemi see lahendab?', 'Mis võib minna valesti?'], 2), 'Один на один: ученик отвечает вам устно, потом сверяет с полосой.'),
'Õpilane toob oma ettepaneku peast — täna kaitseb ta seda paaris.');
const missed10 = missed('010', 9, `Kõigi soovid: Sina — teisipäeval ja neljapäeval mitte hilises; Rasmus — esmaspäeval ja kolmapäeval mitte hilises; Kaia — teisipäeval ja neljapäeval ainult hilises; Toomas — reedel mitte hilises. Kristi: iga päev kaks hilist, igaühel ${KRISTI_MIN}–${TEAM_MAX} hilist kahe nädala jooksul. Näide: „Pakun kindlat rotatsiooni, mis kordub iga kahe nädala järel.”`);
const goal10 = block('010_d_goal', 'text', 'white', '', {
  heading: 'Kaitse: tiimi ühine graafik',
  text: 'Täna kaitsed paaris märtsi graafiku ettepanekut nagu Harno B2 rääkimise 2. osas: kõigepealt vastad eksamineerija küsimusele, siis jõuate paarilisega argumendikaartide abil ühisele otsusele. Kodus kirjutad Kristile kirja.',
});
const kristi10 = block('010_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mida Kristi palub teil teha? Mis on talle kõige tähtsam?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '10.05', audio: voice(L10, 'kristi-10.mp3', 25), transcript: KRISTI_10 }],
}, 'half');
const facts10 = block('010_d_facts', 'text', 'white', '', {
  heading: 'Soovid ja reeglid',
  text: [
    '**Sina:** T ja N mitte hilises (kursus). **Rasmus:** E ja K mitte hilises (lasteaed). **Kaia:** T ja N ainult hilises (loengud), tahab rohkem hilisi. **Toomas:** R mitte hilises (trenn), tahab kindlat rotatsiooni.',
    `**Kristi reeglid:** iga päev kaks inimest hilises vahetuses (${LATE.from}–${LATE.to}); igaühel ${KRISTI_MIN}–${TEAM_MAX} hilist vahetust kahe nädala jooksul; graafik ${estDate(MARCH_BY, { case: 'ks' })}.`,
    GRID_LEGEND,
  ].join('\n\n'),
}, 'half');
const examiner10 = purpose({ ...teach(B.speaking('010_d_examiner', 'Eksamineerija küsimus.',
  'Vasta igale küsimusele 30–60 sekundit: seisukoht, põhjendus, näide. Paariline reageerib ühe lausega.',
  ['Kas töötaja peaks saama ise oma tööaega valida? Miks?', 'Kumb on tiimis tähtsam: võrdsus või inimeste soovid?', 'Kas sinu arvates peaks kokkulepped alati kirja panema?'], [30, 60]), 'Один на один: вы — экзаменатор и партнёр: задайте вопрос, после ответа ученика скажите одну реплику-возражение и попросите отреагировать.'), inLesson: true },
'Harno S2 1. osa: arvamus eksamineerija küsimusele ja reageerimine paarilisele.');
const notice10 = block('010_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Paranda ise.',
  lines: [
    '1) Ma tahaksin, et sa **vahetad** minuga.',
    '2) Kui ma **teaksin** varem, oleksin ma küsinud.',
    '3) Kas te **saaksid** mulle vastata?',
    '4) Oleks hea, kui me **teeme** graafiku koos.',
    'Mis on igas lauses valesti? Millise reegli järgi?',
  ].join('\n'),
}, 'half');
const rule10 = block('010_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Pärast „tahaksin, et” ja „oleks hea, kui” on tingiv kõneviis.',
    'Te-vorm: -ksite.',
    'Tingiv minevik: oleksin / oleksid / oleks + -nud — ka kui-lauses, kui räägime minevikust.',
    'Tingivas kõneviisis võib kasutada ka lühivormi: ma küsiks, te saaks. Siin harjutame pikki vorme.',
  ],
}, 'half');
const prep10 = stage(purpose(teach(B.planning('010_p_prep', 'Minu argumendid (5 minutit).',
  'Mõtle üksi. Kirjuta märksõnad, mitte laused: kaks argumenti oma viisi poolt, üks näide graafikust ja kompromiss, milleks oled valmis.',
  ['Argument 1', 'Argument 2', 'Näide graafikust', 'Kompromiss, milleks olen valmis'], 2),
'Один на один: засеките 5 минут. Проверьте, что в заметках ключевые слова, а не текст.'),
'S2 ettevalmistus: õpilane kirjutab märksõnadena kaks argumenti, näite graafikust ja kompromissi, mida paarilisele pakkuda.'), 4, 12, 'Harjuta');
const s2 = stage(purpose(teach(block('010_p_s2', 'infogap', 'white', 'g_use', {
  title: 'Arutelu: tiimi ühine graafik.',
  instruction: 'Õpetaja annab ühele teist argumendikaardi A, teisele kaardi B. Kumbki kaitseb oma kaarti ja lisab oma argumente. 8–10 minuti jooksul jõudke ühisele ettepanekule ja täitke graafik. Individuaaltunnis on õpetaja paariline.',
  roleA: `**Kindel rotatsioon.** Graafik kordub iga kahe nädala järel ja kõigil on ${LATES_EACH} hilist vahetust.\n\nPoolt: kõik saavad ette planeerida (kursus, lasteaed, trenn); see on võrdne; Kristil on lihtne kontrollida.\n\nVõimalik vastuväide: inimeste vajadused muutuvad (eksamid, haigus).\n\n**Sinu eesmärk:** kaitse oma kaarti, kuula paarilist, reageeri vastuväitele ja jõudke ühisele graafikule, kus kellelgi ei ole probleemipäeva.`,
  roleB: '**Soovide järgi.** Iga kuu alguses kirjutab igaüks, millal ta ei saa; Kaia võtab kuni 6 hilist vahetust (Kristi maksimum), teised vähem.\n\nPoolt: inimesed saavad, mida vajavad; Kaia teenib õhtulisa; hiljem on vähem vahetusi ja vaidlusi.\n\nVõimalik vastuväide: keegi jääb alati viimaseks; graafik on iga kuu erinev.\n\n**Sinu eesmärk:** kaitse oma kaarti, kuula paarilist, reageeri vastuväitele ja jõudke ühisele graafikule Kristi reeglite piires.',
  foundPrompt: 'Milleni jõudsite ja miks?',
  noteB: 'Kui sul on kaart B, kaitse seda ja kirjuta ühine otsus siia. Kui õpid üksi, loe mõlemat kaarti töölehelt „Kodus” ja kirjuta oma ettepanek.',
}), 'Один на один: вы — партнёр с карточкой B. 8–10 минут. Возражайте один раз по-настоящему («aga kui Kaia jääb haigeks?»), уступайте только на аргумент. Оценивайте по Harno S2: реакция на партнёра, аргумент + пример, совместное решение.'),
'Harno S2: kaks seisukohta, argumendid ja vastuväited, ühine otsus.'), 5, 30, 'Kasuta', 'decide');
const grid10 = purpose(B.table('010_p_grid', 'Meie ühine graafik (märts).', 'Kirjuta iga päeva juurde kaks nime: kes on hilises vahetuses. Kontrolli soove ja Kristi reegleid.',
  'Päev, 1. nädal, 2. nädal', DAYS5.map((d) => `${DAY_NAME[d]} |  | `)),
'Paari ühine tulemus: graafik, mida saab kontrollida.');
const twist10 = block('010_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kristi kirjutas.',
  lockText: 'Ava alles siis, kui teie graafik on kirjas.',
  from: 'Kristi',
  text: '„Vaatasin kõnede statistikat: **reede õhtul** on kõnesid vähe. Alates märtsist piisab reedel **ühest** inimesest hilises vahetuses. Muud reeglid jäävad.” Mida te oma graafikus muudate?',
});
const final10 = purpose(block('010_p_final', 'decision', 'blue', 'g_use', {
  title: 'Meie lõplik ettepanek.',
  instruction: 'Arvesta Kristi sõnumiga (paberil loeb õpetaja selle ette). Mis on teie ühine ettepanek?',
  options: [
    { id: 'A', label: 'A · Kindel rotatsioon (kaart A)' },
    { id: 'B', label: 'B · Soovide järgi (kaart B)' },
    { id: 'C', label: 'C · Segu: kindel põhi, igal kuul üks soovide ring' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta 4–5 lauset: kuidas uus info teie graafikut mõjutab, mitu hilist vahetust igaühel nüüd on, miks see on õiglane ja mida oleksite varem teisiti teinud.',
  minWords: 50, carry: 'tiimi ettepanek', carryLabel: 'Meie ettepanek → kiri Kristile',
}), 'Paar kaitseb ühist otsust; iga põhjendatud viis on lubatud.');
const carry10 = purpose(B.planning('010_p_carry', 'Mooduli 2 kokkuvõte → moodul 3.',
  'Kirjuta lühidalt ja hoia alles. Mooduli 3 alguses meenutad seda peast; „Minu piir” tuleb tagasi moodulis 12.',
  ['Minu kokkulepe ühe lausega', 'Minu piir ja varuvariant', 'Tiimi ettepanek', 'Mida teeksin järgmisel läbirääkimisel teisiti?'], 2),
'Mooduli kokkuvõte; piir liigub moodulisse 12.');
const analyse10 = stage(purpose(teach(block('010_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb repliik vastab paremini eksami kriteeriumidele?',
  instruction: 'Kaks inimest arutavad, kas kontoris peaks olema kindlad lõunaajad. Paariline ütles: „Kindel lõunaaeg on ebamugav, mul on vahel kliendid.”',
  options: [
    { id: '1', label: '„Ei, kindel lõunaaeg on hea. Mina tahan kell 12 süüa.”' },
    { id: '2', label: '„Saan aru, klientidega on see tõesti keeruline. Aga kui igaüks sööb, millal tahab, on telefon vahel tühi. Kas võiksime leppida kokku kaks lõunaaega, kell 12 ja kell 13?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on teises repliigis (reageerimine, argument, ettepanek)? Kirjuta üks lause, millega reageerisid oma paarilisele.', minWords: 20, carry: '',
}), 'Один на один: обсудите выбор вместе; ученик переписывает свою реплику из дискуссии с вами.'), 'Õpilane hindab arutelu repliiki Harno S2 kriteeriumide järgi.'), 6, 18, 'Analüüsi ja kontrolli');
const crit10 = criteria('010_p_criteria', [
  { name: 'Argumendid', d0: 'Ma ei põhjendanud.', d1: 'Põhjendasin, aga näiteta.', d2: 'Argument, näide graafikust ja kompromiss.' },
  { name: 'Koostöö', d0: 'Ma ei kuulanud paarilist.', d1: 'Reageerisin, aga ei muutnud midagi.', d2: 'Reageerisin vastuväitele ja jõudsime ühise otsuseni.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei selgitanud selle mõju.', d2: 'Muutsime graafikut või põhjendasime, miks see jääb samaks.' },
  { name: 'Keel', d0: 'Palju vigu, mis segavad mõistmist.', d1: 'Vead ei sega, tingiv osaliselt õige.', d2: 'Tingiv olevik ja minevik on õiged, sõnavara on mitmekesine.' },
]);
const letter10 = purpose(teach(B.examWriting('010_t_letter', 'Kirjutamine: kiri Kristile.', 'Kirjuta ilma näidiseta, umbes 140 sõna.', 'poolametlik', {
  situation: 'Saada Kristile tiimi märtsi graafiku ettepanek. Kui te paarilisega kokku ei jõudnud, kirjuta oma ettepanek ja selgita, milles jäite eri arvamusele.',
  points: ['kirjuta, mis on ettepanek ja kuidas see Kristi reegleid täidab', 'selgita, kuidas see arvestab kõigi soove', 'paku, millal ja kuidas graafik üle vaadata', 'palu kinnitust tähtajaks'],
  words: [120, 160], opening: 'Tere, Kristi!', closing: 'Lugupidamisega',
}), 'Если дискуссия была с вами (один на один), «паарилине» — это вы: ученик пишет общее решение или своё предложение.'), 'Harno W1: poolametlik kiri juhile — sisupunktid ja register, ilma näidiseta.');
const READ_10 = [
  'Eelmisel aastal otsustas üks Tartu raamatupidamisbüroo proovida neljapäevast töönädalat. Töötajad said valida, kas nad on vabad esmaspäeval või reedel. [[Palk jäi samaks, kuigi töötunde oli nädalas vähem.]] Katse kestis kuus kuud.',
  'Büroo juhataja sõnul oli alguses kõige suurem mure klientide pärast. [[Ta kartis, et kliendid ei saa vajalikul päeval kedagi kätte.]] Seepärast lepiti kokku, et igal tööpäeval on kontoris vähemalt pool meeskonnast.',
  'Esimesed nädalad olid rasked. Mõned töötajad võtsid töö koju kaasa, et kõike jõuaks. [[Kolmandaks kuuks olid aga koosolekud lühemaks muutunud ja asjatut tööd oli vähem.]] Töötajad ütlesid, et nad planeerivad oma päeva nüüd hoolikamalt.',
  'Kõigile see siiski ei sobinud. Üks noor ema leidis, et pikad tööpäevad on lasteaia tõttu keerulised. [[Talle lubati katse ajal töötada viis lühemat päeva.]] Juhataja sõnul on see hea näide sellest, et üks reegel ei pea kehtima kõigile ühtemoodi.',
  'Kuue kuu pärast vaadati tulemused koos üle. [[Kliendid ei olnud rohkem kurtnud kui varem ja haiguspäevi oli peaaegu kolmandiku võrra vähem.]] Büroo otsustas uue korra alles jätta.',
  'Juhataja soovitab teistel firmadel alustada katseajast. [[Kui midagi ei toimi, on lihtsam muuta väikest asja kui kogu süsteemi.]] Tema sõnul ei ole kõige tähtsam vaba päev, vaid see, et töötajad saavad kaasa rääkida.',
];
const read10 = purpose(B.insertion('010_t_read', 'Lugemine: vali lünka sobiv lause.', 'Tee ilma abita, umbes 15 minutit. Vali pangast igasse lünka sobiv lause; üks lause jääb üle.',
  'Neli päeva tööd, kolm päeva puhkust', READ_10.join('\n\n'), ['Seepärast otsustas büroo katse juba esimese kuu järel lõpetada.']),
'Mooduli lõpp (R4, uus tekst): lugemise hinne 25-st.');
const LISTEN_10 = [
  'Jaan: Täna on saates „Tööelu” teadlane Piret Saar, kes uurib kaugtööd. Piret, kui paljud töötajad töötavad vähemalt osaliselt kodus?',
  'Piret: Meie küsitluse järgi umbes iga neljas. Kõige rohkem on neid kontoritöös, kõige vähem kaubanduses ja tervishoius, kus inimene peab kohal olema.',
  'Jaan: Mis on kodus töötamise suurim pluss?',
  'Piret: Inimesed nimetavad kõige sagedamini aega, mis jääb sõidult üle. Kui sõit tööle võtab tunni, säästab üks kodupäev nädalas kuus umbes kaheksa tundi.',
  'Jaan: Ja miinused?',
  'Piret: Üksindus. Eriti uued töötajad tunnevad, et nad ei tea, kelle käest küsida. Seepärast soovitame, et esimesel kuul oleks uus inimene kontoris iga päev.',
  'Jaan: Kuidas peaks juht kodupäevade üle otsustama?',
  'Piret: Selgete reeglitega. Kui üks saab kodus töötada ja teine mitte, peab põhjus olema arusaadav, näiteks töö iseloom. Kõige halvem on see, kui otsus sõltub juhi tujust.',
  'Jaan: Mida soovitate töötajale, kes tahab kodupäeva küsida?',
  'Piret: Mõelge, kuidas juht saab näha, et töö on tehtud. Pakkuge näiteks, et saadate päeva lõpus lühikese kokkuvõtte. Ja alustage ühest päevast, mitte kolmest.',
  'Jaan: Aitäh!',
];
const listen10 = purpose(B.examListen('010_t_listen', 'Kuulamine: intervjuu kaugtööst.', 'Tee ilma abita. Loe küsimused läbi, kuula intervjuud kaks korda ja vali õige vastus.', 'choice', LISTEN_10, [
  ['Kui suur osa töötajatest töötab küsitluse järgi osaliselt kodus?', 'umbes iga neljas', 'umbes pooled', 'peaaegu kõik'],
  ['Mida nimetavad inimesed kõige sagedamini plussiks?', 'sõidult säästetud aega', 'suuremat palka', 'vaiksemat töökeskkonda'],
  ['Miks peaks uus töötaja esimesel kuul kontoris olema?', 'et ta teaks, kelle käest küsida', 'et juht saaks teda kontrollida', 'sest kodus ei ole arvutit'],
  ['Mis on Pireti sõnul kõige halvem?', 'kui otsus sõltub juhi tujust', 'kui kõik töötavad kodus', 'kui reeglid on kirjas'],
  ['Mida soovitab Piret töötajale?', 'alustada ühest kodupäevast ja saata päeva lõpus kokkuvõte', 'küsida kohe kolm kodupäeva', 'mitte juhile kodupäevast rääkida'],
], 'g_read', 2), 'Mooduli lõpp (L2, uus intervjuu, kaks korda): kuulamise hinne 25-st.');
const module10 = purpose(B.planning('010_t_module', 'Mooduli 2 lõpp: sinu hinded.', 'Õpetaja paneb igale osale punktid 25-st. Võrdle neid mooduli 1 hinnetega. Siht on igas osas vähemalt 20 punkti.',
  ['Lugemine: moodul 1 | moodul 2 | Mida proovin uuesti?', 'Kuulamine: moodul 1 | moodul 2 | Mida proovin uuesti?', 'Kirjutamine: moodul 1 | moodul 2 | Mida proovin uuesti?', 'Rääkimine: moodul 1 | moodul 2 | Mida proovin uuesti?'], 2),
'Õpilane näeb oma edenemist eksami skaalal.');
const alone10 = purpose(B.planning('010_t_alone', 'Kui õppisid üksi: sinu ettepanek.', 'Loe all mõlemat argumendikaarti. Kirjuta, kumma valiksid, üks vastuväide teisele kaardile ja kompromiss.', ['Minu valik ja põhjus', 'Vastuväide', 'Kompromiss'], 2),
'Üksi õppija teeb S2 arutelu kirjalikult.');
const vocab10 = vocab('010_t_vocab', 'arutelu, argument, vastuväide, vastu vaidlema, reageerima (millele), ühine seisukoht, kompromiss, võrdsus, ette planeerima, statistika, kaugtöö, kodupäev', ['seisukoht', 'piir', 'katseaeg']);
const desk10 = answersAtHome('010_t_desk', 'Argumendikaardid, Kristi sõnum ja näidisgraafik', [
  `Kaart A: kindel rotatsioon, kõigil ${LATES_EACH} hilist, kordub iga kahe nädala järel. Kaart B: soovide järgi, Kaia kuni 6 hilist, teised vähem. Paranda ise: 1) vahetaksid · 2) kui ma oleksin varem teadnud · 3) saaksite (või lühivorm saaks) · 4) teeksime.`,
  'Kristi (uudis): alates märtsist piisab reedel ühest inimesest hilises vahetuses.',
  `Üks võimalik graafik ilma probleemipäevadeta (kõigil ${LATES_EACH} hilist): ${gridText(TEAM).replace(/\n\n/g, ' ')}. Pärast uudist näiteks: 1. nädala reede ainult Rasmus, 2. nädala reede ainult Kaia → ${IDS.map((id) => `${PEOPLE[id].name} ${lates(TEAM_FRI, id)}`).join(', ')}.`,
  'Lugemise lünkade järjekord: 1 „Palk jäi samaks …”, 2 „Ta kartis …”, 3 „Kolmandaks kuuks …”, 4 „Talle lubati …”, 5 „Kliendid ei olnud …”, 6 „Kui midagi ei toimi …”. Üle jääb: „… esimese kuu järel lõpetada.” Kuulamine: 1 iga neljas · 2 sõidult säästetud aeg · 3 kelle käest küsida · 4 juhi tuju · 5 üks kodupäev ja kokkuvõte.',
]);
const TEACHER_PAGE_10 = {
  goal: 'Защита модуля: Harno S2 — сначала ответ на вопрос экзаменатора и реакция партнёра, затем пара с карточками аргументов A/B договаривается об общем графике команды на март; новость (одна поздняя смена в пятницу); дома W1 письмо Кристи, R4 и L2 на новом материале (оценки из 25).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи + правила → вопрос экзаменатора → дискуссия по карточкам → график → новость → итог. Paranda ise и анализ — дома.',
  hook: 'Без подсказки: «Kuidas teha graafik, millega kõik on rahul?»',
  plan: [
    '0–7: Meenuta — способ из урока 9.',
    '7–22: Avasta — цель → голосовое Кристи (1 раз) → «Soovid ja reeglid» → вопросы экзаменатора (S2 часть 1, по 30–60 с).',
    '22–30: Märka — «Paranda ise»: четыре ошибки модуля в условном.',
    '30–42: Harjuta — аргументы за 5 минут, затем пробная реплика в паре.',
    '42–72: Kasuta — дискуссия по карточкам A/B (8–10 мин) → общий график → новость (пятница) → итог → полоса модуля.',
    '72–80: Analüüsi — две реплики про обеденное время.',
    '80–90: Kontrolli — самооценка. S оценивайте по Harno (из 25). Дома: W1, R4, L2 без Abi.',
  ],
  sources: `Один график без проблемных дней (по ${LATES_EACH} поздних у всех): ${gridText(TEAM).replace(/\*\*/g, '').replace(/\n\n/g, ' ')}. После новости (пятница — один): например, 1R только Расмус, 2R только Кайя → ${IDS.map((id) => `${PEOPLE[id].name} ${lates(TEAM_FRI, id)}`).join(', ')} (в пределах ${KRISTI_MIN}–${TEAM_MAX}). Принимайте любой график, где каждый день два поздних (после новости в пятницу один), у каждого ${KRISTI_MIN}–${TEAM_MAX} и нет проблемных дней — или пара честно называет оставшийся проблемный день и компромисс. Карточка A — ротация, B — по желаниям (Кайя до 6). Вариант C (смесь) — допустим. R4: порядок предложений как в ключе; L2: 1 iga neljas, 2 sõit, 3 kelle käest küsida, 4 juhi tuju, 5 üks päev + kokkuvõte.`,
  groups: 'Пара: A — карточка A, B — карточка B; 8–10 минут, затем график. Один на один: вы — партнёр с карточкой B. Группа 3–4: две пары по очереди, остальные оценивают по критериям S2.',
  errors: [
    '«Ma tahaksin, et sa vahetad» — … et sa vahetaksid.',
    '«Kui ma teaksin varem, oleksin küsinud» — kui ma oleksin varem teadnud (прошлое → условное прошедшее и в kui-части).',
    '«Kas te saaksid» — kas te saaksite (краткие формы «ma oleks», «te saaks» нормативны; тренируем полные).',
    'Не реагирует на партнёра — спросите «Mida sa vastad tema argumendile?»',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_10 + '»',
    'Карточки A/B — в ключе у «Arutelu: tiimi ühine graafik». Новость — после того как график записан; на бумаге прочитайте её вслух.',
    'Полоса модуля: «Minu piir» нужна в модуле 12.',
    'Оценка 0/1/2 + «pole andmeid»: Argumendid · Koostöö · Uus info · Keel. Плюс R, L, W, S из 25 — сравнить с модулем 1.',
  ],
};

export const MODULE = {
  audioSpeed: 0.87, // tools/listening-audio: TartuNLP reads fast; exam clips must be exam-like (as module 1)
  id: 'b2v7-module-02',
  course: 'b2v7',
  title: 'Paindlik tööaeg',
  level: 'B2',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Olukord, huvid ja kuulamine või lugemine.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, pea läbirääkimisi ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L6]: {
    noGames: true,
    title: 'Uus graafik',
    canDo: 'Ma eristan seisukohta ja huvi, küsin kolleegilt tema tegelikku vajadust ja palun viisakalt tingiva kõneviisiga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi kiri, mustand, tiimi vestlus ja raadiointervjuu.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Loe mustandit, räägi Rasmusega ja vali tee.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'E-kiri Kristile ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_6,
    discover: [stage(recall6, 1, 7, 'Meenuta'), missed6, first6, stage(goal6, 2, 15, 'Avasta'), mail6, draft6, chat6, radio6, people6, help6, stage(notice6, 3, 8, 'Märka'), rule6, mine6],
    practice: [stage(count6, 4, 12, 'Harjuta'), countHelp6, gridBlock('006_p_grid', 'Graafiku mustand', DRAFT), rasmus6, twist6, choice6, carry('006', 'Tunni 7', 'Kirjuta üles ka see, mida Rasmus ütles oma päevade kohta.', ['Minu valik (A–D)', 'Minu huvi', 'Rasmuse päevad ja huvi', 'Mida pean Kristilt küsima?']), analyse6, newCase6, newCaseTalk6, crit6],
    transfer: [mail6Home, voice6, vocab6, harjuta('006_t_harjuta', 'tingiv kõneviis viisakas palves'), desk6],
  },
  [L7]: {
    noGames: true,
    title: 'Pakkumine juhile',
    canDo: 'Ma teen juhile konkreetse pakkumise, mis arvestab ka tema ja tiimi huvidega, ning kasutan tingivat kõneviisi tingimustes.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Mida me teame ja artikkel hea pakkumise kohta.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta pakkumised, räägi Kristiga ja paku.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Rasmusele ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_7,
    discover: [stage(recall7, 1, 7, 'Meenuta'), missed7, stage(goal7, 2, 15, 'Avasta'), known7, article7, help7, stage(notice7, 3, 8, 'Märka'), rule7, mine7],
    practice: [stage(calc7, 4, 12, 'Harjuta'), calcHelp7, gridBlock('007_p_grid', 'Graafiku mustand', DRAFT), kristi7, twist7, offer7, carry('007', 'Tunni 8', 'Kirjuta üles Kristi tingimused ja Rasmuse vastus.', ['Minu pakkumine (A–D)', 'Kristi tingimused ja tähtaeg', 'Kellega ja mis ajani?', 'Mis jääb veel lahtiseks?']), analyse7, newCase7, newCaseTalk7, crit7],
    transfer: [msg7, voice7, vocab7, harjuta('007_t_harjuta', 'tingiv kõneviis pakkumises ja tingimuses'), desk7],
  },
  [L8]: {
    noGames: true,
    title: 'Kus on minu piir?',
    canDo: 'Ma arvutan oma varuvariandi, pean läbirääkimisi oma piiri hoides ja räägin tingiva mineviku abil sellest, mida oleksin teinud teisiti.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Raadioarutelu ja minu võimalused aprillis–mais.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta varuvariant, räägi Rasmusega ja lepi kokku.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kirjalik kinnitus ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_8,
    discover: [stage(recall8, 1, 7, 'Meenuta'), missed8, stage(goal8, 2, 15, 'Avasta'), show8, options8, stage(notice8, 3, 8, 'Märka'), rule8, mine8],
    practice: [stage(calc8, 4, 12, 'Harjuta'), calcHelp8, rasmus8, twist8, recalc8, final8, carry('008', 'Tunni 9', 'Hoia see riba alles: oma piiri juurde tuled tagasi moodulis 12.', ['Minu kokkulepe (A–D)', 'Minu varuvariant ja selle hind', 'Minu piir: millega ma ei nõustu?', 'Mida oleksin teinud teisiti?']), analyse8, newCase8, newCaseTalk8, crit8],
    transfer: [confirm8, voice8, vocab8, harjuta('008_t_harjuta', 'tingiva kõneviisi minevik'), desk8],
  },
  [L9]: {
    noGames: true,
    title: 'Kokkulepe ja tiim',
    canDo: 'Ma vaatan oma kokkulepet kogu tiimi vaates, vabandan ja teen ettepaneku ning eristan tingivat olevikku ja minevikku.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Toomase häälsõnum ja kaks graafikut.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Leia probleemipäevad, räägi Toomasega ja paku viis.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum tiimile ja häälsõnum Liinale.' },
    },
    teacherPage: TEACHER_PAGE_9,
    discover: [stage(recall9, 1, 7, 'Meenuta'), missed9, stage(goal9, 2, 15, 'Avasta'), toomas9, facts9, fair9, help9, stage(notice9, 3, 8, 'Märka'), rule9, mine9],
    practice: [stage(count9, 4, 12, 'Harjuta'), countHelp9, gridBlock('009_p_grid1', 'Mustand', DRAFT), gridBlock('009_p_grid2', 'Mustand + vahetus Sina ↔ Rasmus', SWAP), toomasTalk9, twist9, how9, carry('009', 'Tunni 10', '', ['Minu viis (A–D)', 'Kelle probleemi see lahendab?', 'Mida Toomas vajab?', 'Mida pakun ise?']), analyse9, newCase9, newCaseTalk9, crit9],
    transfer: [reply9, voice9, vocab9, harjuta('009_t_harjuta', 'tingiv olevik ja minevik'), desk9],
  },
  [L10]: {
    noGames: true,
    title: 'Kaitse: tiimi ühine graafik',
    canDo: 'Ma kaitsen arutelus oma seisukohta argumendi ja näitega, reageerin paarilise vastuväitele ja jõuan temaga ühisele otsusele; kirjutan juhile poolametliku kirja.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi palve, reeglid ja eksamineerija küsimus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arutelu kaartidega, ühine graafik ja uus info.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri Kristile, lugemine, kuulamine ja hinded.' },
    },
    teacherPage: TEACHER_PAGE_10,
    discover: [stage(recall10, 1, 7, 'Meenuta'), missed10, stage(goal10, 2, 15, 'Avasta'), kristi10, facts10, examiner10, stage(notice10, 3, 8, 'Märka'), rule10],
    practice: [prep10, s2, { ...facts10, id: '010_p_facts', data: { ...facts10.data, heading: 'Soovid ja reeglid (vaata graafikut tehes)' } }, grid10, twist10, final10, carry10, analyse10, crit10],
    transfer: [letter10, read10, listen10, module10, alone10, vocab10, harjuta('010_t_harjuta', 'kogu mooduli tingiv kõneviis'), desk10],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '007_p_calc': [
    `A · Erand: annan ära kõik ${R7('give').A} T/N hilist, ei saa midagi → ${R7('before').A} − ${R7('give').A} = ${R7('after').A} (alla Kristi miinimumi ${KRISTI_MIN}).`,
    `B · Rasmus võtab 1T, 1N, 2T; mina võtan 1K, 2E, 2K (1E olen juba hilises) → ${R7('before').B} − ${R7('give').B} + ${R7('get').B} = ${R7('after').B}, probleemipäevi ${R7('left').B}.`,
    `C · Kaia saab võtta ainult 1T (1N ja 2T on ta juba hilises) → ${R7('after').C} hilist, probleemipäevi jääb ${R7('left').C}.`,
  ],
  '008_p_recalc': [
    `Pärast uudist ainult teisipäevad (${SCEN8.parast.lateDays} hilist päeva): ${ROWS8.filter((r) => r.scenario === 'parast').map((r) => `${FALLBACKS[r.branch].label} ${r.unpaid} h → ${euro(r.cost)}`).join('; ')}. Odavaim on endiselt ${euro(LIMIT)}.`,
  ],
  '008_p_calc': [
    `Palgata tunnid = (hilised kursusepäevad − Kaia päevad) × ${LEAVE_HOURS}: ${ROWS8.filter((r) => r.scenario === 'enne').map((r) => `${FALLBACKS[r.branch].label} ${r.unpaid}`).join('; ')}.`,
    `Kulu = tunnid × ${WAGE} € + tasu: ${ROWS8.filter((r) => r.scenario === 'enne').map((r) => `${FALLBACKS[r.branch].label} ${euro(r.cost)}`).join('; ')}. Odavaim = varuvariant ${euro(LIMIT)}.`,
  ],
};

// sheet rules of every V7 lesson (as b1v7/finish.js, kept local: that file's news rows are keyed by b1v7 lesson numbers)
for (const lesson of Object.values(LESSONS)) {
  const all = ['discover', 'practice', 'transfer'].flatMap((p) => lesson[p] || []);
  // on paper there is no „Abi 1/3” button: help prints its steps under the task
  all.forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
  // the answers of the home sheet go last
  const answers = (lesson.transfer || []).filter((b) => String(b.data?.title || '').includes('iseseisvaks õppimiseks ja kontrolliks'));
  lesson.transfer = [...lesson.transfer.filter((b) => !answers.includes(b)), ...answers.map((b) => ({ ...b, data: { ...b.data, title: `Vastused — loe alles pärast tundi. ${b.data.title}` } }))];
  // „Meenuta”: answer from memory, then a separate field for what the comparison changed
  const recall = (lesson.discover || []).find((b) => b.type === 'planning' && /peast/.test(b.data.instruction || ''));
  if (recall) recall.data = { ...recall.data, prompts: `${recall.data.prompts}\nPärast võrdlust: mida parandasin või lisasin?` };
  // „Kuula ja leia” gets a place for what was heard
  all.forEach((b) => { if (b.type === 'chat' && b.data.listenFor && !b.data.replyPrompt) b.data = { ...b.data, noteField: true }; });
}
