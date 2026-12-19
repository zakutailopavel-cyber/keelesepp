// „B2 V7 pilot · B1 → B2” module 5 „Töökoormus ja tervis” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B2_COURSE_MAP.md row 5). Form: ONE MINI-STORY at work (map §6). The learner is a customer-service
// agent; since October two of twelve places in the team are empty, overtime and sick days have doubled. The board asks
// every team for one minute at its meeting: the main problem and one measure. The learner is the hero: reads the data,
// names the problem with numbers, compares three measures by cost, answers the sceptic, chooses the strongest argument
// and finally speaks at the board meeting (S1) and writes a timed argumentative text at home (W2b).
// 21 Mis on meie probleem? → 22 Mida pakume? → 23 Kuidas vastata vastuväitele? → 24 Mis on kõige tugevam argument? →
// 25 Kaitse: sõnavõtt juhatuse koosolekul (Harno S1 + W2b taimeriga).
// Grammar axis of the module: word order and emphasis (information structure: the verb in second place, the known first
// and the new last, fronting for emphasis, just / nimelt / mitte … vaid) + cohesion devices (seetõttu, samas, seevastu,
// pealegi, esiteks … teiseks, kokkuvõttes; reference words see, selline). The action of the module („põhjenda seisukohta
// koosolekul”) needs exactly this: what the listener must hear last and strongest, and how one reason leads to the next.
// Harno B2 formats in lessons 1–4: R2b (021: 8 short answers of 1–3 words), R3 (022: cloze, 12 gaps, 4 options),
// L2 (023: an interview played twice, 5 questions), W2b structure (024). Module end (025): S1 in class; at home W2b
// (≈ 180 words, 45-minute timer), S1, R3, L2 — four marks out of 25.
// Everything (the firm, the people, the numbers, the studies and the rules) is invented or simplified learning material;
// every source carries the note NOTE. The module does not depend on module 2–4 block ids: lesson 21 starts with a generic
// recall and its own missed-lesson example.
//
// Cast (voices TartuNLP Neurokõne): Kristi — team lead (vesta, tools/v7-audio/clips.mjs), Rasmus — colleague, sceptic
// (card B 023, no voice), Mari — classmate from B1, works in a pharmacy (mari, clips.mjs), Jaan — radio host (meelis via
// tools/listening-audio), Liina — friend (only in a new case). One-off: Evelin — HR specialist (card B 021), Urmas —
// finance manager (card B 022), dr Kati Lember — occupational health doctor (radio 023), Marko Tamm — physiotherapist
// (radio 025 at home), a board member (card B 025); voices of the radio by tools/listening-audio.
//
// Five lessons' links (PLAYBOOK step 1):
// | Tund | Input from the previous lesson | Where the learner creates the fact | Closed info (card B / news) | Output to the next | Used in the next |
// | 021 | module 4 carry strip (a decision argued with numbers) or 021_d_nolesson | 021_d_table (problem → evidence), 021_p_calc (what overtime and sick days cost) | Evelin (021_p_hr card B): both leavers named the workload, the places wait for a board decision, ≈ 40 h a month not registered, the firm „saves” 5 200 € on the empty places; news 021_p_twist: board meeting 26.03, one minute per team, „winter is always hard” | 021_p_problem + 021_p_carry (problem, two numbers, what Evelin said) | 022_d_recall, 022_d_nolesson |
// | 022 | problem + numbers | 022_p_calc (three measures: cost + remaining overtime), 022_p_offer | Urmas (022_p_finance card B): hiring 6 weeks + training 4 weeks, agency in a week for ≥ 3 months; news 022_p_twist: no new employees until 1.04 | 022_p_offer + 022_p_carry (measure, cost, Urmas, what changed) | 023_d_recall, 023_p_args, 023_p_rasmus |
// | 023 | measure + cost | 023_p_args (three arguments with emphasis), 023_p_rasmus | Rasmus (023_p_rasmus card B): one objection per measure, when he agrees; news 023_p_twist: the team survey (6 of 10 overtime, 7 ready for a trial) | 023_p_answer + 023_p_carry (objection and my answer) | 024_d_recall, 024_p_link, 024_p_kristi |
// | 024 | objection + answer | 024_d_parts (structure of an argument), 024_p_link (cohesion), 024_p_kristi | Kristi (024_p_kristi card B): what the board asks, only a 2-month trial, she supports ≤ 3 000 € a month, not a 4-day week; news 024_p_twist: clients waited 2 min 10 s (last year 45 s) | 024_p_main + 024_p_carry (measure, argument, Kristi's conditions, how we measure) | 025_d_recall, 025_d_plan |
// | 025 | measure, argument, conditions | 025_p_talk + 025_p_talkrec (S1 1 min), 025_t_essay (W2b) | the board member's questions (025_p_talk card B); news 025_p_twist: trial approved 1.04–31.05, hiring pause ends, three numbers on 31.05 | 025_p_carry (module summary) | module 6 |
//
// Decisions and branches (PLAYBOOK 1.2–1.3, 1.9): every id leads to a doable task in the next lesson.
// | Decision (block) | A | B | C | D | Missed lesson (default) |
// | 021_p_problem | too much work for too few → 022_p_calc A/B (people) | meetings and interruptions → 022_p_calc C | health and tiredness → 022_p_calc all three (what lowers overtime) | „ei tea veel” → 022_d_options + 022_p_calc give the data | 022_d_nolesson: data + Evelin + news + an A example |
// | 022_p_offer | fill a place → news: only from April → 023_p_rasmus card B „hiring takes months” | agency → 023_p_rasmus „4 complaints” | meeting-free mornings → 023_p_rasmus „team B gave up in 3 weeks” | combination → 023_p_rasmus „two changes at once” | 023_d_nolesson: costs, Urmas, news + a D example |
// | 023_p_answer | concede + trial → 024_p_kristi (trial = what the board wants) | numbers, same measure → 024_p_main | change the measure → 024_d_recall + 024_p_carry | ask the team first → 023_p_twist survey already answers; 024_p_kristi | 024_d_nolesson: objections, survey + an A example |
// | 024_p_main | health → 025_d_plan | money → 025_d_plan | other (clients' waiting time, own) → 025_d_plan | — (3 options) | 025_d_nolesson: Kristi's conditions, waiting time + example |
// | 025_p_keep | one change + meaning | all new info shortly | what changes / what stays | — (3 options) | — (module end); all score in 025_p_criteria |
// 022 news (no hiring until 1.04) makes A impossible before April: the key accepts A from April + a bridge (agency or
// mornings) or the backup; 024 card B (Kristi supports ≤ 3 000 € a month) makes a full-time agency worker (3 520 €) too
// expensive: the key accepts part-time agency, a combination or an argued request above the limit. Facts the learner
// gets only by asking (card B: Evelin 021, Urmas 022, Rasmus 023, Kristi 024) are on the carry strip and in the next
// lesson's NNN_d_nolesson. All numbers and dates are constants below (WINTER, SALARY, OT_RATE, SICK_COST, OPTIONS, …).
import { B, teach } from '../blocks.js';
import { sum, euro, days, estDate, branchTable, byBranch } from '../v7Keys.js';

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
const carry = (lesson, next, hint, fields) => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`,
  fields, 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const NOTE = 'Õppenäide: firma, inimesed, arvud ja uuringud on välja mõeldud või lihtsustatud.';
const money = euro;

// ==== the case: one source of numbers and dates for all five lessons (PLAYBOOK step 1.5) =============================
const DAY = { 21: '2027-03-03', 22: '2027-03-10', 23: '2027-03-17', 24: '2027-03-24' }; // lesson days (Wednesdays)
const MEETING = '2027-03-26'; // Friday: the board meeting (news 021, defence 025)
if (days(DAY[24], MEETING) !== 2) throw new Error('module05: the meeting must be the Friday after lesson 24');
const PLACES = 12;
const VACANT = 2; // since October
const STAFF = PLACES - VACANT;
const HOUR_PAY = 12;
const OT_RATE = sum(HOUR_PAY * 1.5); // 18 € an overtime hour (the article: 1.5 ×)
const SICK_COST = 110; // the article: what one sick day costs the employer
const SALARY = 2600; // the employer's monthly cost of one agent (card B 021, options 022)
const UNREG = 40; // card B 021: overtime hours a month nobody registers
const WEEK_LIMIT = 48; // the article: working time with overtime, average over four months
// the team's data (021 charts): this winter vs last winter
const WINTER = [
  { id: 'okt', label: 'oktoober', ot: 90, otLast: 50, sick: 12, sickLast: 10 },
  { id: 'nov', label: 'november', ot: 140, otLast: 60, sick: 19, sickLast: 12 },
  { id: 'dets', label: 'detsember', ot: 170, otLast: 75, sick: 24, sickLast: 15 },
  { id: 'jaan', label: 'jaanuar', ot: 160, otLast: 70, sick: 26, sickLast: 16 },
  { id: 'veebr', label: 'veebruar', ot: 150, otLast: 55, sick: 22, sickLast: 13 },
];
const CALC_MONTHS = WINTER.slice(1); // 021 calc: November–February
const COST_ROWS = branchTable(Object.fromEntries(CALC_MONTHS.map((m) => [m.label, m])), null, (m) => ({
  ot: m.ot, sick: m.sick, otCost: sum(m.ot * OT_RATE), sickCost: sum(m.sick * SICK_COST), total: sum(m.ot * OT_RATE, m.sick * SICK_COST),
}));
const costOf = (field, label) => byBranch(COST_ROWS, field)[label];
const OT_NOW = sum(WINTER.slice(2).map((m) => m.ot)) / 3; // December–February average
if (OT_NOW !== 160) throw new Error('module05: the average overtime must be 160 h — fix the texts');
if (costOf('total', 'veebruar') <= VACANT * SALARY * 0.9) throw new Error('module05: the extra cost must be close to the saved salaries');
// the three measures (022): cost a month, overtime hours less a month
const AGENCY_RATE = 22;
const FULL_MONTH = 160;
const OPTIONS = {
  A: { label: 'vaba koha täitmine', cost: SALARY, less: FULL_MONTH },
  B: { label: 'ajutine töötaja agentuurist', cost: AGENCY_RATE * FULL_MONTH, less: FULL_MONTH },
  C: { label: 'koosolekuvabad hommikud', cost: 0, less: 80 },
};
const OPT_ROWS = branchTable(OPTIONS, null, (o) => {
  const left = Math.max(0, OT_NOW - o.less);
  return { cost: o.cost, less: o.less, left, total: sum(o.cost, left * OT_RATE) };
});
const opt = (field) => byBranch(OPT_ROWS, field);
const NOW_COST = sum(OT_NOW * OT_RATE); // 2 880 € — doing nothing
if (opt('total').A >= NOW_COST || opt('total').B <= NOW_COST || opt('total').C >= opt('total').A) throw new Error('module05: A must be cheaper than now, B dearer, C cheapest');
const HIRE_WEEKS = 6; // card B 022
const TRAIN_WEEKS = 4; // card B 022
const AGENCY_MIN_MONTHS = 3; // card B 022
const FREEZE_UNTIL = '2027-04-01'; // news 022: no new employees until 1 April
// 023: Rasmus (card B) and the survey (news)
const AGENCY_COMPLAINTS = 4;
const SURVEY = { all: STAFF, overtime: 6, meetings: 3, other: 1, ready: 7 };
if (SURVEY.overtime + SURVEY.meetings + SURVEY.other !== SURVEY.all) throw new Error('module05: the survey must add up to the team');
// 024: Kristi (card B) and the news
const TRIAL_MONTHS = 2;
const KRISTI_LIMIT = 3000; // € a month Kristi supports
const PART_TIME = 120; // h: a part-time agency worker fits the limit
if (sum(AGENCY_RATE * PART_TIME) > KRISTI_LIMIT || opt('cost').B <= KRISTI_LIMIT) throw new Error('module05: full-time agency over the limit, part-time under it');
const WAIT = { now: 130, last: 45 }; // seconds a client waited on the phone in February (news 024)
const waitText = (s) => (s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
// 025: the board's answer (news)
const TRIAL = { from: FREEZE_UNTIL, to: '2027-05-31' };

// ==== LESSON 21 „Mis on meie probleem?” — data, an article (R2b), HR; final: the main problem ==========================
const L1 = 'b2v7-021';
const KRISTI_21 = 'Tere! Ma näen, et kõik on viimasel ajal väsinud. Tahaksin, et meie tiim ütleks ühe selge lausega, mis on meie suurim mure. Palun ära kirjuta mulle pikka kaebust. Too mulle kaks või kolm arvu ja üks põhjus. Andmed on personaliosakonnas, helista Evelinile.';
const ARTICLE_21 = [
  'Paljudes Eesti firmades peetakse ületunde tavaliseks. Tööelu uuringu järgi teeb umbes iga kolmas töötaja vähemalt korra kuus ületunde. Lühikest aega ei ole selles midagi halba: kui projekt lõpeb või klient ootab, aitavad paar lisatundi tööd õigel ajal lõpetada.',
  'Probleem tekib siis, kui erandist saab reegel. Töötervishoiuarstide sõnul kasvab pika ületöötamise järel haigestumise risk. Esimesena kannatab uni, seejärel keskendumisvõime. Väsinud töötaja teeb rohkem vigu ja vajab sama töö jaoks rohkem aega.',
  `Tööandjale ei ole see odav. Ületunnid tuleb hüvitada kas vaba ajaga või maksta nende eest poolteist korda suuremat tunnitasu. Lisaks maksab iga haiguspäev firmale keskmiselt umbes ${SICK_COST} eurot: hüvitis, asendaja ja tegemata töö.`,
  `Seadus piirab ka tööaega. Koos ületundidega võib töötaja töötada keskmiselt kuni ${WEEK_LIMIT} tundi nädalas. Seda keskmist arvestatakse nelja kuu jooksul.`,
  'Mida siis teha? Personalijuhtide kogemus näitab, et kõige rohkem aitab see, kui probleemist räägitakse avalikult. Kui tiim kogub andmeid — mitu ületundi, mitu haiguspäeva, mitu kliendikõnet —, on juhtkonnal lihtsam otsustada. Pelgalt kurtmine ei veena kedagi. Arvud veenavad.',
];
const recall1 = purpose(teach(B.planning('021_d_recall', 'Kuidas sa otsust arvudega põhjendasid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust mooduli 4 viimase ribaga „Minu otsus”. Siis räägi paarilisele minut: mida otsustasid ja millised arvud aitasid.', ['Mida otsustasin?', 'Millised arvud aitasid?'], 1),
'Один на один: ученик минуту рассказывает решение из модуля 4 (взять ли кредит/рассрочку) и какие числа помогли. Нет модуля 4 — любое своё денежное решение. Мост: сегодня он снова убеждает числами — но уже руководство на работе.'),
'Õpilane toob tundi kogemuse otsusest, mida ta arvudega põhjendas — täna teeb ta sama töö juures.');
const missed1 = missed('021', 20, 'Moodulis 4 otsustasid, kas võtta järelmaks või laen, ja põhjendasid otsust arvudega. Kui see jäi vahele, too oma näide: üks kord, kui pidid raha üle otsustama. Näide: „Ma ei võtnud telefoni järelmaksuga, sest kokku oleksin maksnud 120 eurot rohkem.” Tänane tund algab uue juhtumiga.');
const goal1 = block('021_d_goal', 'text', 'white', '', {
  heading: 'Miks me oleme nii väsinud?',
  text: `Sa töötad klienditeenindajana. Oktoobrist on tiimi ${PLACES} kohast **${VACANT} täitmata**. Kõik teevad ületunde ja paljud on haiged olnud. Tiimijuht Kristi küsib: **mis on meie peamine probleem ja kuidas seda arvudega näidata?** Vaata andmeid, kuula Kristit ja loe artiklit.`,
});
const otChart1 = B.chart('021_d_overtime', 'Meie tiim: ületunnid kuus (tundi)', { kind: 'bar', unit: 'tundi', series: ['See talv', 'Eelmine talv'], rows: WINTER.map((m) => `${m.label[0].toUpperCase()}${m.label.slice(1)} | ${m.ot} | ${m.otLast}`), source: `Firma andmed (õppenäide). Arvestatud on ainult registreeritud ületunnid. Oktoobrist on ${VACANT} kohta täitmata.` });
const sickChart1 = B.chart('021_d_sick', 'Meie tiim: haiguspäevad kuus', { kind: 'bar', unit: 'päeva', series: ['See talv', 'Eelmine talv'], rows: WINTER.map((m) => `${m.label[0].toUpperCase()}${m.label.slice(1)} | ${m.sick} | ${m.sickLast}`), source: `Firma andmed (õppenäide). Tiimis on praegu ${STAFF} inimest.` });
const kristi1 = block('021_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mida Kristi tahab? Mida ta ei taha? Kust saad andmeid?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '08:40', audio: voice(L1, 'kristi-21.mp3', 20), transcript: KRISTI_21 }],
}, 'half');
const kristiNote1 = purpose({ ...B.planning('021_d_kristinote', 'Mida kuulsid?', 'Kirjuta pärast kuulamist paari sõnaga.', ['Kristi tahab', 'Kristi ei taha', 'Andmed saan'], 1), width: 'half', span: 6 },
'Kuulamine ja märkmed: Kristi soov (2–3 arvu ja üks põhjus) on tunni lõpu otsuse kuju.');
const article1 = block('021_d_article', 'text', 'white', '', {
  heading: 'Artikkel: Ületunnid — kangelastegu või ohumärk?',
  text: [...ARTICLE_21, `*${NOTE}*`].join('\n\n'),
});
const read1 = purpose(teach(B.table('021_d_read', 'Vasta lühidalt.', 'Loe artiklit. Vasta igale küsimusele 1–3 sõnaga.', 'Küsimus, Vastus', [
  '1. Kui suur osa töötajatest teeb vähemalt korra kuus ületunde? | [iga kolmas/umbes iga kolmas/kolmandik/üks kolmandik]',
  '2. Mis kannatab pika ületöötamise korral esimesena? | [uni]',
  '3. Mida teeb väsinud töötaja rohkem? | [vigu]',
  '4. Millega võib ületunde hüvitada peale raha? | [vaba ajaga/vaba aeg/vaba aega]',
  '5. Mitu korda suurem on ületunni tasu? | [poolteist korda/1,5 korda/1,5/poolteist]',
  `6. Kui palju maksab üks haiguspäev firmale? | [${SICK_COST} eurot/umbes ${SICK_COST} eurot/${SICK_COST} €/${SICK_COST}]`,
  `7. Mitu tundi nädalas võib keskmiselt töötada koos ületundidega? | [${WEEK_LIMIT}/${WEEK_LIMIT} tundi/kuni ${WEEK_LIMIT} tundi]`,
  '8. Mis veenab juhtkonda? | [arvud/andmed]',
]), 'Один на один: ученик отвечает сам 6–7 минут; потом сверьте и спросите про вопрос 8: «Mis veenab juhtkonda?» — это ключ ко всему модулю (числа, а не жалобы).'),
'Harno R2b: lühivastused artiklile — õpilane leiab faktid (ületunni ja haiguspäeva hind), mis lähevad arvutusse.');
const table1 = purpose(teach(B.planning('021_d_table', 'Mis on meie probleem?',
  'Arutage paaris või õpetajaga: mida näitavad graafikud ja artikkel? Siis kirjuta iga rea kohta üks lause koos arvuga.',
  ['Ületunnid: see talv ja eelmine talv', 'Haiguspäevad: see talv ja eelmine talv', 'Mida ütleb artikkel ületundide ja tervise kohta?', 'Mida tahab Kristi? Mida pean veel küsima?'], 2),
'Один на один: обсуждаете вы. Сильный ответ: сверхурочных в 2–3 раза больше, чем прошлой зимой (декабрь 170 против 75), больничных почти вдвое больше (январь 26 против 16); статья: долгая переработка → больше болезней и ошибок; Кристи хочет 2–3 числа и одну причину. Вопрос в HR: почему места не заняты, почему ушли люди.'),
'Õpilane loob fakti: probleem koos tõenditega — sellest sünnib tunni lõpu otsus.');
const help1 = help('021_d_help', [
  'Võrdle sama kuud: detsember see talv ja detsember eelmine talv. Mitu korda rohkem?',
  'Millal hakkasid ületunnid kasvama? Mis juhtus oktoobris?',
  'Artikli 2. lõik räägib tervisest, 3. lõik rahast.',
]);
const notice1 = block('021_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ületunnid **kasvasid** novembris. — Novembris **kasvasid** ületunnid.',
    '2) Inimesed **on** väsinud. — Seetõttu **on** inimesed väsinud.',
    '3) Kaks inimest **lahkus** oktoobris. — Oktoobris **lahkus** kaks inimest.',
    'Mis on teises lauses esimesel kohal? Mitmendal kohal on tegusõna? Mis on lause lõpus: tuttav või uus info?',
  ].join('\n'),
}, 'half');
const rule1 = block('021_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Tegusõna on teisel kohal.** Kui lause algab aja- või põhjusesõnaga (novembris, oktoobrist, seetõttu), tuleb alus tegusõna järele: Novembris **kasvasid ületunnid**.',
    '**Tuttav ees, uus lõpus.** Lause algus ütleb, millest räägime; lõpus on uus ja tähtis info: Oktoobris lahkus **kaks inimest**.',
    'Vale: *Seetõttu inimesed on väsinud.* Õige: Seetõttu **on inimesed** väsinud.',
    'Vene keeles: *В ноябре выросли сверхурочные · Поэтому люди устали*',
  ],
}, 'half');
const mine1 = purpose(B.planning('021_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma töö kohta. Alusta lauset aja- või põhjusesõnaga.',
  ['Viimasel ajal …', 'Eelmisel kuul …', 'Seetõttu …'], 1),
'Õpilane kasutab sõnajärge kohe oma töö kohta — need laused lähevad sõnumisse Kristile.');
const calc1 = purpose(block('021_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis meie väsimus maksab?',
  instruction: `Arvuta iga kuu kohta. Ületund maksab ${OT_RATE} € (1,5 × ${HOUR_PAY} €), üks haiguspäev maksab firmale umbes ${SICK_COST} € (artikkel, 3. lõik).`,
  columns: CALC_MONTHS.map((m) => m.label),
  rows: [
    { label: 'Ületunde (tundi)', values: CALC_MONTHS.map((m) => m.ot), unit: 'h' },
    { label: 'Haiguspäevi', values: CALC_MONTHS.map((m) => m.sick), unit: '' },
  ],
  ask: [
    { key: 'ot', label: `Ületunnid × ${OT_RATE} €`, answers: CALC_MONTHS.map((m) => costOf('otCost', m.label)), unit: '€' },
    { key: 'sick', label: `Haiguspäevad × ${SICK_COST} €`, answers: CALC_MONTHS.map((m) => costOf('sickCost', m.label)), unit: '€' },
    { key: 'total', label: 'Kokku kuus', answers: CALC_MONTHS.map((m) => costOf('total', m.label)), unit: '€' },
  ],
  unit: '€',
}), 'Õpilane muudab väsimuse rahaks — see on argument, mida juhatus kuulab.');
const calcHelp1 = help('021_p_calchelp', [`Artikli 3. lõik: üks haiguspäev maksab umbes ${SICK_COST} €.`, `Näide oktoobri kohta: ${WINTER[0].ot} × ${OT_RATE} = ${sum(WINTER[0].ot * OT_RATE)}.`, 'Liida pärast kuu kaks summat kokku: nii palju maksab väsimus ühes kuus.']);
const hr1 = stage(purpose(teach(block('021_p_hr', 'infogap', 'white', 'g_use', {
  title: 'Helista personaliosakonda.',
  instruction: 'Õpetaja annab ühele teist personalispetsialisti kaardi B. Ära näita oma kaarti. Individuaaltunnis on personalispetsialist õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa valmistad ette tiimi seisukohta. **Sinu eesmärk:** saada teada, miks kaks kolleegi lahkusid, miks vabu kohti ei ole täidetud ja kas tabelis on kõik ületunnid. Mõtle ise välja vähemalt neli küsimust. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina personalispetsialist. Helistab teise tiimi töötaja ja küsib, kas ületunde võib hüvitada vaba ajaga. Sinu kaart: jah, kui töötaja ja juht lepivad selles kirjalikult kokku; vaba aeg tuleb võtta kahe kuu jooksul. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled personalispetsialist Evelin. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Mõlemad lahkunud kolleegid ütlesid lahkumisvestlusel, et **töökoormus oli liiga suur**. Vabu kohti ei ole täidetud, sest juhatus otsustas oodata aasta tulemusi — uut otsust ei ole. Tabelis on ainult registreeritud ületunnid; töötajate sõnul tehakse kuus veel umbes **${UNREG} tundi**, mida keegi kirja ei pane. Kahe vaba koha pealt säästab firma palgalt **${money(VACANT * SALARY)} kuus**. Kui küsitakse: anonüümse küsitluse saab tiimis teha, see võtab nädala.\n\n**Rollivahetus:** nüüd oled sina töötaja. Sa tegid eelmisel kuul ületunde. Küsi, kas võid raha asemel vaba aega saada ja mis tingimusel.`,
  foundPrompt: 'Märkmed: mida sa personaliosakonnast teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe personalispetsialisti vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Эвелин по карточке B. Факты — только на вопрос. Если ученик не спросил «kas tabelis on kõik ületunnid?», спросите в конце «Kas tahate veel midagi teada?». Ключевое для экономики: фирма «экономит» 5 200 € на пустых местах, а платит за усталость почти столько же (расчёт).'),
'Infolünk: lahkumise põhjus, registreerimata tunnid ja „sääst” vabadelt kohtadelt selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist1 = block('021_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet personaliosakonnaga.',
  from: 'Kristi, tiimijuht',
  text: `„Juhatus kuulis meie murest. **Reedel, ${estDate(MEETING, { case: 'l' })}**, on juhatuse koosolek: iga tiim räägib **ühe minuti** — mis on peamine probleem ja mida pakub. Üks juhatuse liige ütles mulle aga: „Talvel on alati raske, kevadel läheb üle.”” Kas andmed toetavad seda? Mis on sinu vastus?`,
});
const problem1 = purpose(block('021_p_problem', 'decision', 'blue', 'g_use', {
  title: 'Mis on meie peamine probleem?',
  instruction: 'Arvesta andmete, personaliosakonna vastuste ja uue infoga (paberil loeb õpetaja uudise ette). Mida ütleb meie tiim?',
  options: [
    { id: 'A', label: 'A · Liiga palju tööd liiga vähestele inimestele' },
    { id: 'B', label: 'B · Töökorraldus: koosolekud ja katkestused' },
    { id: 'C', label: 'C · Töötajate tervis ja väsimus' },
    { id: 'D', label: 'D · Ei tea veel: vajan enne rohkem andmeid' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mis on peamine probleem ja miks, millised kaks arvu seda näitavad, mida tähendab uus info ja mida pead veel teada saama.',
  minWords: 50, carry: 'peamine probleem', carryLabel: 'Meie peamine probleem → tund 22',
}), 'Õpilane nimetab probleemi andmete põhjal; iga põhjendatud variant on lubatud, ka „ei tea veel” koos küsimusega.');
const analyse1 = stage(purpose(block('021_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum veenab juhti?',
  instruction: 'Laotöötajad kirjutavad juhile, et laos on külm. Kumb sõnum aitab juhil otsustada?',
  options: [
    { id: '1', label: '„Laos on kogu aeg külm ja kõik on haiged. See on lihtsalt jube, tehke midagi!”' },
    { id: '2', label: '„Detsembris oli laos hommikuti 12 kraadi, novembris 17. Haiguspäevi oli detsembris 14, novembris 6. Palun kontrollige kütet enne veebruari.”' },
  ],
  askBackup: false, reasonPrompt: 'Miks valisid just selle sõnumi? Kirjuta meie tiimi kohta üks sama täpne lause.', minWords: 20, carry: '',
}), 'Õpilane näeb veenva kaebuse osi (arv, võrdlus, palve) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase1 = block('021_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Liina lasteaias', text: 'Sinu sõber Liina töötab lasteaias. Tema rühmas on **24 last** ja kaks õpetajat; abiõpetaja lahkus jaanuaris ja uut ei ole. Detsembris oli Liina kaks päeva haige, veebruaris kuus päeva. Liina: „Ma olen nii väsinud, aga ma ei tea, mida juhatajale öelda.”' }, 'half');
const newCaseTalk1 = purpose({ ...B.speaking('021_p_newcase_talk', 'Aita Liinat.',
  'Räägi 2 minutit, ilma paberita: mis on Liina peamine probleem, millised kaks fakti seda näitavad ja mida ta peaks juhatajalt küsima.',
  ['Mis on probleem?', 'Millised faktid?', 'Mida küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine töökoht, sama oskus — probleem ühe lausega ja kaks fakti.');
const crit1 = criteria('021_p_criteria', [
  { name: 'Tõendid', d0: 'Ma ei kasutanud arve.', d1: 'Kasutasin ühte arvu ilma võrdluseta.', d2: 'Kasutasin vähemalt kaht arvu ja võrdlesin seda talve eelmisega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud personaliosakonna ega uue infoga.', d1: 'Märkasin uut infot, aga ei vastanud sellele.', d2: 'Arvestasin uut infot ja vastasin sellele andmete põhjal.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud personaliosakonnast midagi.', d1: 'Küsisin ühe-kahe asja kohta.', d2: 'Küsisin lahkumise, vabade kohtade ja registreerimata tundide kohta.' },
  { name: 'Keel', d0: 'Sõnajärg oli sageli vale.', d1: 'Osa lauseid algas aja- või põhjusesõnaga õigesti.', d2: 'Pärast „novembris”, „seetõttu” oli tegusõna teisel kohal ja uus info lõpus.' },
]);
const desk1 = answersAtHome('021_t_desk', 'Personaliosakonna vastused, uudis ja võti', [
  `Personalispetsialist (kaart B): mõlemad lahkunud ütlesid, et töökoormus oli liiga suur. Vabu kohti ei ole täidetud, sest juhatus ootas aasta tulemusi. Tabelis on ainult registreeritud ületunnid; kuus tehakse veel umbes ${UNREG} tundi, mida kirja ei panda. Kahe vaba koha pealt säästab firma palgalt ${money(VACANT * SALARY)} kuus. Anonüümse küsitluse saab teha, see võtab nädala.`,
  `Uudis (Kristi): juhatuse koosolek on ${estDate(MEETING, { case: 'l' })}, iga tiim räägib ühe minuti. Juhatuse liige arvab, et „talvel on alati raske”. Andmed näitavad: ka eelmisel talvel oli detsembris rohkem ületunde kui sügisel, aga ${WINTER[2].otLast} tundi, mitte ${WINTER[2].ot}.`,
  `Arvutus: ${COST_ROWS.map((r) => `${r.branch} — ületunnid ${money(r.otCost)}, haiguspäevad ${money(r.sickCost)}, kokku ${money(r.total)}`).join('; ')}.`,
  `Lühivastused: 1 iga kolmas · 2 uni · 3 vigu · 4 vaba ajaga · 5 poolteist korda · 6 ${SICK_COST} eurot · 7 ${WEEK_LIMIT} tundi · 8 arvud.`,
]);
const msg1 = purpose(B.writing('021_t_msg', 'Sõnum Kristile.',
  'Kirjuta Kristile 4–6 lauset: mis on meie peamine probleem, kaks-kolm arvu ja üks põhjus. Ära kurda — too tõendid. Kui sa veel ei tea, kirjuta, mida pead teada saama.',
  [4, 6], ['seetõttu', 'võrreldes', 'eelmisel talvel'], 2), 'Õpilane paneb probleemi kirja nii, nagu Kristi palus: lühidalt ja arvudega.');
const voice1 = purpose({ ...B.speaking('021_t_voice', 'Häälsõnum Marile.',
  'Mari küsib: „Kuidas sul tööl läheb? Kuulsin, et teil on raske.” Salvesta 60–90-sekundiline vastus: mis juhtus, mida näitavad arvud ja mida te nüüd teete.',
  ['Mis juhtus?', 'Mida näitavad arvud?', 'Mida me teeme?'], [60, 90], 'Oktoobrist … · Võrreldes eelmise talvega … · Seetõttu …') },
'Õpilane jutustab olukorra suuliselt kokku — see on hilisema sõnavõtu algus.');
const vocab1 = vocab('021_t_vocab', 'töökoormus, ülekoormus, ületund, ületunde tegema, haiguspäev, haigusleht, väsimus, väsinud, keskendumisvõime, tõend, tõendama, võrreldes (millega), kasvama, vähenema, lahkumisvestlus, pelgalt', ['tööandja', 'hüvitama', 'tähtaeg']);
const TEACHER_PAGE_1 = {
  goal: 'Команда перегружена: с октября 2 из 12 мест пусты. Ученик читает данные (сверхурочные и больничные — эта зима против прошлой), статью (R2b, 8 коротких ответов), голосовое Кристи («2–3 числа и одна причина»), считает, сколько стоит усталость, звонит в отдел кадров (закрытая карточка) и называет главную проблему. Грамматика: порядок слов — глагол на втором месте, известное в начале, новое в конце.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: цель → графики → статья + R2b → «Mis on meie probleem?» (станция 2) → звонок в отдел кадров → новость → главная проблема. Голосовое Кристи и Märka — дома.',
  hook: 'Без подсказки: «Kas sinu töökohas on olnud aeg, kus kõik olid väsinud? Mis oli põhjus?»',
  plan: [
    '0–7: Meenuta — решение из модуля 4 и числа, которые помогли (по памяти, потом полоса); нет модуля 4 — своё денежное решение.',
    '7–22: Avasta — цель → два графика (эта и прошлая зима) → голосовое Кристи (один раз) → статья → R2b: 8 коротких ответов → обсуждение → «Mis on meie probleem?».',
    '22–30: Märka — Ületunnid kasvasid novembris / Novembris kasvasid ületunnid; Seetõttu on …; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт: сверхурочные × 18 € и больничные × 110 € (ключ ниже).',
    '42–72: Kasuta — звонок Эвелин по карточке B → новость Кристи (собрание правления, «зимой всегда тяжело») → «Mis on meie peamine probleem?» → полоса.',
    '72–80: Analüüsi — какое сообщение о холоде на складе убедительнее.',
    '80–90: Kontrolli — подруга Лийна в детском саду, 2 минуты без бумаги → самооценка.',
  ],
  sources: `R2b: 1 iga kolmas · 2 uni · 3 vigu · 4 vaba ajaga · 5 poolteist korda · 6 ${SICK_COST} eurot · 7 ${WEEK_LIMIT} tundi · 8 arvud (принимайте формы и цифры). Данные: сверхурочные ${WINTER.map((m) => `${m.label} ${m.ot} (${m.otLast})`).join(', ')}; больничные ${WINTER.map((m) => `${m.label} ${m.sick} (${m.sickLast})`).join(', ')} — в скобках прошлая зима. Расчёт (час сверхурочных ${OT_RATE} €, день болезни ${SICK_COST} €): ${COST_ROWS.map((r) => `${r.branch}: ${r.ot} × ${OT_RATE} = ${r.otCost}, ${r.sick} × ${SICK_COST} = ${r.sickCost}, всего ${r.total} €`).join('; ')}. Карточка B (Эвелин): оба ушедших назвали нагрузку; места не заняты — правление ждало итогов года; ещё ≈ ${UNREG} ч в месяц не регистрируются; на двух пустых местах фирма «экономит» ${VACANT * SALARY} € в месяц — а усталость стоит ${costOf('total', 'detsember')}–${costOf('total', 'jaanuar')} € в месяц (сильный аргумент: экономии нет). Новость: собрание правления ${estDate(MEETING)}, 1 минута на команду; «зимой всегда тяжело» — данные отвечают: прошлой зимой тоже рост, но в 2–3 раза меньше. Все варианты A–D допустимы при обосновании: A — главный (рост с октября = пустые места); B — возможен, но данных о собраниях нет → надо спросить; C — следствие (больничные), хорошо, если названа причина; D — допустимо, если названо, каких данных не хватает (опрос, незарегистрированные часы). Лийна: проблема — не хватает помощника (24 ребёнка, 2 взрослых), факты — уход помощника в январе, больничные 2 → 6 дней; спросить у заведующей, когда будет новый помощник.`,
  groups: 'Пара: A — сотрудник, B — Эвелин (карточка в ключе), затем смена ролей (сверхурочные → свободное время). Один на один: вы — Эвелин. Группа 3–4: Эвелин + два сотрудника + наблюдатель отмечает порядок слов после «novembris / seetõttu».',
  errors: [
    '«Seetõttu inimesed on väsinud» — Seetõttu on inimesed väsinud (глагол на втором месте).',
    '«Novembris ületunnid kasvasid» — Novembris kasvasid ületunnid.',
    '«Võrreldes eelmine talv» — võrreldes eelmise talvega (с чем: -ga).',
    'Жалоба без числа — спросите «Mitu? Võrreldes millega?»',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_21 + '»',
    'Карточка B (Эвелин) — в ключе у «Helista personaliosakonda». Новость — после звонка; на бумаге прочитайте её вслух.',
    NOTE,
    `Сроки модуля: собрание правления ${estDate(MEETING)} (пятница). Оценка 0/1/2 + «pole andmeid»: Tõendid · Uus info · Suhtlus · Keel.`,
  ],
};

// ==== LESSON 22 „Mida pakume?” — R3 cloze about measures, three options by cost, finance; final: my proposal ==========
const L2 = 'b2v7-022';
const MARI_22 = 'Tere! Kuulsin, et teil on tööl raske. Meie apteegis proovisime eelmisel kevadel agentuuri töötajat. Ta oli tore, aga esimesel nädalal pidime teda kogu aeg aitama. Kolme kuu pärast leping lõppes ja kõik algas otsast peale. Minu nõuanne: enne kui midagi pakute, mõelge, mis saab pärast katset.';
const recall2 = purpose(B.planning('022_d_recall', 'Mis on meie peamine probleem?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 21 ribaga „Minu otsus”.', ['Minu valik (A–D)', 'Kaks arvu, mis seda näitavad', 'Mida ütles personaliosakond?'], 1),
'Õpilane toob oma probleemi peast — täna otsib ta sellele lahenduse.');
const missed2 = missed('022', 21, `Andmed: oktoobrist on ${PLACES} kohast ${VACANT} täitmata. Ületunde oli detsembris ${WINTER[2].ot}, jaanuaris ${WINTER[3].ot}, veebruaris ${WINTER[4].ot} tundi (eelmisel talvel ${WINTER[4].otLast}–${WINTER[2].otLast}). Haiguspäevi oli jaanuaris ${WINTER[3].sick} (eelmisel aastal ${WINTER[3].sickLast}). Personaliosakond: mõlemad lahkunud nimetasid töökoormust; registreerimata on veel umbes ${UNREG} tundi kuus; vabade kohtade pealt säästab firma ${money(VACANT * SALARY)} kuus, aga väsimus maksab peaaegu sama palju. Juhatuse koosolek on ${estDate(MEETING, { case: 'l' })}, iga tiim räägib ühe minuti. Näide: „Peamine probleem: liiga palju tööd liiga vähestele. Ületunde on kaks korda rohkem kui eelmisel talvel.”`);
const goal2 = block('022_d_goal', 'text', 'white', '', {
  heading: 'Mida me pakume?',
  text: 'Juhatus tahab igalt tiimilt **ühte meedet**. Loe artiklit, mida firmad on proovinud, vaata kolme võimalust ja kuula Marit. Leia, **mis aitab meie probleemi kõige rohkem ja mis see maksab**.',
});
const cloze2 = purpose(teach(block('022_d_cloze', 'cloze', 'cream', 'g_read', {
  title: 'Vali sobiv sõna või väljend.',
  instruction: 'Loe artiklit. Vali iga lünga jaoks üks neljast variandist.',
  passageTitle: 'Koosolekuvaba hommik ja teised katsed',
  passage: [
    'Viimastel aastatel on paljud Eesti firmad {*proovinud|proovima|proovides|proovimine} uusi tööaja vorme. Kõige rohkem räägitakse neljapäevasest töönädalast. {*Samas|Seetõttu|Esiteks|Näiteks} on see väikesele tiimile sageli liiga suur muudatus, sest kliendid ootavad vastust viiel päeval nädalas.',
    'Lihtsam samm on koosolekuvaba hommik. Kella üheksast kaheteistkümneni koosolekuid ei korraldata ja töötajad saavad {*keskenduda|keskenduma|keskendudes|keskendumine} oma tööle. Ühe Tallinna IT-firma kogemus {*näitab|näitama|näidates|näitav}, et kolme kuu pärast jäi ületunde peaaegu kolmandiku võrra vähemaks. {*Pealegi|Samas|Vastupidi|Siiski} ütlesid töötajad, et päeva lõpus on nad vähem väsinud.',
    'Teine võimalus on palgata ajutine töötaja. See on kiire lahendus, {*kuid|sest|et|kuna} agentuuri töötaja vajab samuti väljaõpet.',
    'Kõige püsivam lahendus on {*loomulikult|loomulik|loomulikku|loomulikkus} uue inimese palkamine. Värbamine võtab {*aega|aja|ajaga|ajal}, aga pikemas plaanis on see sageli odavam kui ületunnid.',
    'Personalijuhid soovitavad uut korda {*esialgu|esimene|esimesena|algus} proovida kaks kuud. Katse lõpus {*võrreldakse|võrdleb|võrrelda|võrreldes} ületundide ja haiguspäevade arvu enne ja pärast katset.',
    '{*Kokkuvõttes|Esiteks|Näiteks|Vastupidi} ei ole üht õiget lahendust: igal tiimil tuleb leida {*see|selle|sellest|sellele}, mis sobib just tema tööle.',
    `*${NOTE}*`,
  ].join('\n\n'),
}), 'Один на один: ученик работает сам 8–10 минут. Потом спросите про пропуски 2, 5, 11: какое слово связывает мысль с предыдущей (Samas — противопоставление, Pealegi — добавление, Kokkuvõttes — итог). Это ось урока.'),
'Harno R3: lünktekst 12 lüngaga, 4 varianti — õpilane loeb, mida firmad on proovinud, ja kohtab sidusvahendeid.');
const options2 = block('022_d_options', 'text', 'white', '', {
  heading: 'Kolm võimalust meie tiimile',
  text: [
    `**A · Täidame ühe vaba koha.** Uus teenindaja töötab ${FULL_MONTH} tundi kuus. Firmale maksab ta koos maksudega ${money(SALARY)} kuus.`,
    `**B · Ajutine töötaja agentuurist.** ${FULL_MONTH} tundi kuus, agentuuri hind ${AGENCY_RATE} € tunnis.`,
    `**C · Koosolekuvabad hommikud.** Kella 9–12 koosolekuid ei ole. Raha ei maksa. Kristi hinnangul jääb ületunde umbes ${OPTIONS.C.less} tundi kuus vähemaks.`,
    `Praegu on ületunde keskmiselt **${OT_NOW} tundi kuus** (detsember–veebruar). Ületund maksab ${OT_RATE} €.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const mari2 = block('022_d_mari', 'chat', 'white', 'g_read', {
  title: 'Mari saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kuulad üks kord. Mida proovis Mari apteek? Mis läks valesti? Mida Mari soovitab?',
  people: [{ id: 'm', name: 'Mari', initials: 'M' }],
  messages: [{ from: 'm', text: '', time: '20:15', audio: voice(L2, 'mari-22.mp3', 21), transcript: MARI_22 }],
}, 'half');
const pros2 = purpose(teach(B.planning('022_d_pros', 'Poolt ja vastu.',
  'Arutage paaris või õpetajaga iga võimalust: mis on hea, mis on risk? Kasuta artiklit ja Mari sõnumit. Siis kirjuta.',
  ['A · Mis on hea?', 'A · Mis on risk?', 'B · Mis on hea?', 'B · Mis on risk?', 'C · Mis on hea?', 'C · Mis on risk?', 'Mida pean finantsjuhilt küsima?'], 1),
'Один на один: обсуждаете вы. Сильный ответ: A — надолго, но медленно; B — быстро, но дорого и после договора всё вернётся (Мари); C — бесплатно, но Кристи оптимистичнее статьи (половина против трети). Вопрос финансисту: сколько длится наём, когда придёт агентство.'),
'Õpilane kaalub iga võimalust kahest allikast — see on tema ettepaneku põhjendus.');
const help2 = help('022_d_help', ['Mida ütleb artikkel uue inimese palkamise kohta? Kui kiire see on?', 'Mis juhtus apteegis pärast kolme kuud?', 'Artikli IT-firma: kolmandiku võrra vähem. Kristi hinnang C kohta: kui palju vähem?']);
const notice2 = block('022_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Koosolekuvabad hommikud ei maksa midagi. **Samas ei kao** kõik ületunnid.',
    '2) Uus töötaja on odavam kui ületunnid. **Seevastu võtab** värbamine aega.',
    '3) Agentuuri töötaja tuleb kiiresti. **Seetõttu sobib** ta lühikeseks ajaks.',
    '4) Agentuuri töötaja tuleb kiiresti, **aga ta vajab** väljaõpet.',
    'Mis seob teist lauset esimesega: vastand, lisa või tagajärg? Kus on tegusõna sõna „samas” järel ja kus sõna „aga” järel?',
  ].join('\n'),
}, 'half');
const rule2 = block('022_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Sidusvahendid:** tagajärg — seetõttu, seega; vastand — samas, seevastu, siiski; lisa — pealegi, lisaks; järjekord — esiteks, teiseks, lõpuks; kokkuvõte — kokkuvõttes.',
    'Kui lause algab sellise sõnaga, on **tegusõna teisel kohal**: Seetõttu **sobib** ta …, Samas **ei kao** …',
    'Sidesõnade **aga, kuid, ja, sest** järel jääb tavaline järjekord: … , aga **ta vajab** väljaõpet.',
    'Vene keeles: *в то же время · напротив · поэтому · к тому же · в итоге*',
  ],
}, 'half');
const mine2 = purpose(B.planning('022_d_mine', 'Minu laused.', 'Kirjuta kolm lauset meie võimaluste kohta. Alusta iga lauset antud sõnaga.',
  ['Samas …', 'Pealegi …', 'Seetõttu …'], 1),
'Õpilane seob oma argumendid sidusvahenditega — need laused lähevad ettepanekusse.');
const calc2 = purpose(block('022_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab iga võimalus?',
  instruction: `Praegu on ületunde ${OT_NOW} tundi kuus. Arvuta iga võimaluse kohta: mitu ületundi jääb alles ja kui palju maksab kuu kokku (meede + allesjäänud ületunnid × ${OT_RATE} €).`,
  columns: Object.keys(OPTIONS).map((id) => `${id} · ${OPTIONS[id].label}`),
  rows: [
    { label: 'Meetme kulu kuus (€)', values: Object.keys(OPTIONS).map((id) => opt('cost')[id]), unit: '€' },
    { label: 'Ületunde vähem (tundi kuus)', values: Object.keys(OPTIONS).map((id) => opt('less')[id]), unit: 'h' },
  ],
  ask: [
    { key: 'left', label: 'Ületunde jääb alles (tundi)', answers: Object.keys(OPTIONS).map((id) => opt('left')[id]), unit: 'h' },
    { key: 'total', label: 'Kuu kokku (€)', answers: Object.keys(OPTIONS).map((id) => opt('total')[id]), unit: '€' },
  ],
  unit: '',
}), 'Õpilane võrdleb meetmeid ühe arvuga — kuu kogukulu — ja näeb, mis on praegusest odavam.');
const calcHelp2 = help('022_p_calchelp', [`Alles = ${OT_NOW} − vähem. Kui tuleb alla nulli, kirjuta 0.`, `Kuu kokku = meetme kulu + alles × ${OT_RATE}.`, `Võrdle: kui midagi ei muuda, maksab kuu ${OT_NOW} × ${OT_RATE} = ${NOW_COST} €.`]);
const finance2 = stage(purpose(teach(block('022_p_finance', 'infogap', 'white', 'g_use', {
  title: 'Räägi finantsjuhiga.',
  instruction: 'Õpetaja annab ühele teist finantsjuhi kaardi B. Ära näita oma kaarti. Individuaaltunnis on finantsjuht õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa valmistad ette tiimi ettepanekut. **Sinu eesmärk:** saada teada, kui kiiresti iga võimalus tegelikult toimib ja mida juhatus raha juures kõige rohkem vaatab. Küsi iga võimaluse kohta eraldi. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina finantsjuht. Helistab teise tiimi juht ja küsib, kas tiim võib osta uued kõrvaklapid. Sinu kaart: jah, kui ost on alla piiri, mille juhatus on igale tiimile andnud; arve tuleb saata sinule. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled finantsjuht Urmas. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Uue töötaja värbamine võtab umbes **${HIRE_WEEKS} nädalat**, väljaõpe veel **${TRAIN_WEEKS} nädalat** — esimesel kahel kuul ületunnid ei vähene, lisaks tuleb maksta palka. Agentuuri töötaja tuleb nädalaga ja vajab nädala väljaõpet; leping on vähemalt **${AGENCY_MIN_MONTHS} kuud**. Palgad ja ületunnid on samas eelarves: juhatus vaatab, kas **kulu kokku** kasvab, mitte ainult meetme hinda. Koosolekuvabad hommikud ei ole sinu teema — küsi tiimijuhilt.\n\n**Rollivahetus:** nüüd oled sina teise tiimi juht. Sinu tiim tahab osta kõrvaklapid, sest kontoris on lärmakas. Küsi, kas see on võimalik ja kuidas.`,
  foundPrompt: 'Märkmed: mida sa finantsjuhilt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe finantsjuhi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Урмас по карточке B. Сроки — только на вопрос «kui kiiresti?». Главное: правление смотрит на общий расход (мера + оставшиеся сверхурочные) — это и есть расчёт Harjuta.'),
'Infolünk: kui kiiresti iga meede toimib ja mida juhatus vaatab, selgub ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist2 = block('022_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust finantsjuhiga.',
  from: 'Personaliosakond',
  text: `„Juhatuse otsus: **kuni ${estDate(FREEZE_UNTIL, { case: 'ni' })}** firma uusi töötajaid tööle ei võta. Agentuuri töötajate kohta eraldi otsust ei ole.” Kas see muudab sinu ettepanekut? Mida tähendab „agentuuri töötajate kohta otsust ei ole”?`,
});
const offer2 = purpose(block('022_p_offer', 'decision', 'blue', 'g_use', {
  title: 'Mida meie tiim pakub?',
  instruction: 'Arvesta arvutuse, finantsjuhi vastuste ja uue infoga (paberil loeb õpetaja uudise ette). Mis on sinu ettepanek?',
  options: [
    { id: 'A', label: 'A · Täidame ühe vaba koha' },
    { id: 'B', label: 'B · Ajutine töötaja agentuurist' },
    { id: 'C', label: 'C · Koosolekuvabad hommikud' },
    { id: 'D', label: 'D · Kombinatsioon (kirjuta, millised ja millal)' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mida pakud ja miks, mis see kuus maksab võrreldes praegusega, millal see hakkab toimima ja mida tähendab uus info. Kasuta vähemalt kaht sidusvahendit (samas, seetõttu, pealegi …).',
  minWords: 50, carry: 'ettepanek', carryLabel: 'Minu ettepanek → tund 23',
}), 'Õpilane valib meetme hinna, aja ja uue info põhjal; iga põhjendatud variant on lubatud.');
const analyse2 = stage(purpose(block('022_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb ettepanek on selgem?',
  instruction: 'Kontoris on lärmakas. Kaks kolleegi teevad juhile ettepaneku. Kumb aitab juhil otsustada?',
  options: [
    { id: '1', label: '„Teeme midagi lärmiga, näiteks ostame kõigile kõrvaklapid või ehitame seinad või midagi muud.”' },
    { id: '2', label: '„Pakun kaks vaikset tundi päevas, kella 9–11. See ei maksa midagi. Kui kuu pärast on lärm ikka probleem, ostame kõrvaklapid, umbes 60 € inimese kohta.”' },
  ],
  askBackup: false, reasonPrompt: 'Miks on sinu valitud ettepanek selgem? Kirjuta oma ettepaneku kohta üks sama selge lause.', minWords: 20, carry: '',
}), 'Õpilane näeb selge ettepaneku osi — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase2 = block('022_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Ivani kohvik', text: 'Ivan juhib väikest kohvikut. Kaks kokka on haiged ja nädalavahetusel on pikk järjekord. Ivani võimalused: ajutine kokk agentuurist (**25 € tunnis**), lühem menüü (ei maksa midagi) või kohvik suletakse pühapäeviti (kaob osa käibest). Ivan: „Mida sa soovitad?”' }, 'half');
const newCaseTalk2 = purpose({ ...B.speaking('022_p_newcase_talk', 'Soovita Ivanile.',
  'Räägi 2 minutit, ilma paberita: mida soovitad, mis see maksab, mis on risk ja mida ta peaks proovima esimesena. Kasuta sõnu „samas” ja „seetõttu”.',
  ['Mida soovitan?', 'Mis see maksab?', 'Mis on risk?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine töökoht, sama oskus — meetmete võrdlemine hinna ja riskiga.');
const crit2 = criteria('022_p_criteria', [
  { name: 'Arvutus', d0: 'Ma ei arvutanud kulusid.', d1: 'Arvutasin osa kulusid.', d2: 'Tean iga võimaluse kogukulu ja võrdlesin seda praegusega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud finantsjuhi ega uue infoga.', d1: 'Märkasin uut infot, aga ettepanek jäi põhjenduseta.', d2: 'Arvestasin aega, kulu ja uut infot ning põhjendasin ettepanekut.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud finantsjuhilt midagi.', d1: 'Küsisin ainult ühe võimaluse kohta.', d2: 'Küsisin iga võimaluse aja ja kulu kohta.' },
  { name: 'Keel', d0: 'Sidusvahendeid ei olnud.', d1: 'Kasutasin sidusvahendeid, aga sõnajärg oli osaliselt vale.', d2: 'Kasutasin vähemalt kaht sidusvahendit õige sõnajärjega (Samas ei …, Seetõttu on …).' },
]);
const desk2 = answersAtHome('022_t_desk', 'Finantsjuhi vastused, uudis ja võti', [
  `Finantsjuht (kaart B): värbamine umbes ${HIRE_WEEKS} nädalat, väljaõpe ${TRAIN_WEEKS} nädalat — esimesel kahel kuul ületunnid ei vähene. Agentuuri töötaja tuleb nädalaga ja vajab nädala väljaõpet; leping on vähemalt ${AGENCY_MIN_MONTHS} kuud. Juhatus vaatab kogukulu (meede + ületunnid).`,
  `Uudis (personaliosakond): kuni ${estDate(FREEZE_UNTIL, { case: 'ni' })} uusi töötajaid ei võeta; agentuuri kohta otsust ei ole. A on võimalik alles aprillist.`,
  `Arvutus: ületunde alles — ${Object.keys(OPTIONS).map((id) => `${id}: ${opt('left')[id]} h`).join(', ')}; kuu kokku — ${Object.keys(OPTIONS).map((id) => `${id}: ${money(opt('total')[id])}`).join(', ')}. Praegu: ${money(NOW_COST)}.`,
  'Lünktekst: 1 proovinud · 2 Samas · 3 keskenduda · 4 näitab · 5 Pealegi · 6 kuid · 7 loomulikult · 8 aega · 9 esialgu · 10 võrreldakse · 11 Kokkuvõttes · 12 see.',
]);
const mail2 = purpose(B.writing('022_t_mail', 'Ettepanek Kristile.',
  'Kirjuta Kristile 5–7 lauset: mida meie tiim pakub, mis see kuus maksab võrreldes praegusega, millal see hakkab toimima ja mis on risk. Kui sa veel ei tea, kirjuta, mille vahel valid.',
  [5, 7], ['pakun', 'samas', 'seetõttu'], 2), 'Lühike ametlik ettepanek: õpilane paneb oma meetme arvudega kirja.');
const voice2 = purpose({ ...B.speaking('022_t_voice', 'Häälsõnum Marile.',
  'Vasta Marile: mida tema kogemus sulle õpetas ja mida sina pakud. Salvesta 60–90 sekundit.',
  ['Mida Mari kogemus õpetas?', 'Mida ma pakun?', 'Mis on risk?'], [60, 90], 'Sinu kogemus näitas, et … · Samas … · Seetõttu pakun …') },
'Õpilane seob kellegi kogemuse oma ettepanekuga — see on argument koos näitega.');
const vocab2 = vocab('022_t_vocab', 'meede, ettepanek, ettepanekut tegema, värbamine, värbama, väljaõpe, agentuur, ajutine, püsiv, kulu, kogukulu, eelarve, katse, koosolekuvaba, keskenduma, pikemas plaanis', ['ületund', 'töökoormus', 'tõend']);
const TEACHER_PAGE_2 = {
  goal: 'Ученик выбирает меру: читает статью о попытках фирм (R3, 12 пропусков, 4 варианта), сравнивает три меры (вакансия, агентство, утра без совещаний), слушает Мари (агентство: «после договора всё вернулось»), считает общий месячный расход, говорит с финансистом (закрытая карточка: сроки найма, договор агентства) и предлагает меру. Грамматика: связки (samas, seevastu, seetõttu, pealegi, kokkuvõttes) и глагол на втором месте после них.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → R3 (станция 2) → три меры + Мари → «Poolt ja vastu» → расчёт → финансист → новость → «Mida meie tiim pakub?». Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kui sul oleks tööl üks soov, mis muudaks päeva kergemaks, mis see oleks? Mis see maksaks?»',
  plan: [
    '0–7: Meenuta — главная проблема из урока 21 по памяти, потом полоса.',
    '7–22: Avasta — цель → R3 (12 пропусков) → три меры + голосовое Мари (один раз) → «Poolt ja vastu» после обсуждения.',
    '22–30: Märka — Samas ei kao / Seevastu võtab / Seetõttu sobib / aga ta vajab; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт: сколько сверхурочных остаётся и сколько стоит месяц (ключ ниже).',
    '42–72: Kasuta — разговор с Урмасом по карточке B → новость (найм заморожен до 1.04) → «Mida meie tiim pakub?» → полоса.',
    '72–80: Analüüsi — какое предложение о шуме в офисе яснее.',
    '80–90: Kontrolli — кафе Ивана, 2 минуты без бумаги → самооценка.',
  ],
  sources: `R3: 1 proovinud · 2 Samas · 3 keskenduda · 4 näitab · 5 Pealegi · 6 kuid · 7 loomulikult · 8 aega · 9 esialgu · 10 võrreldakse · 11 Kokkuvõttes · 12 see. Расчёт (сейчас ${OT_NOW} ч × ${OT_RATE} € = ${NOW_COST} €): ${OPT_ROWS.map((r) => `${r.branch} — ${r.cost} € + ${r.left} ч × ${OT_RATE} = ${r.total} €`).join('; ')}. Вывод: A дешевле, чем сейчас; B дороже; C дешевле всего, но ${opt('left').C} ч переработки остаются (люди всё ещё устают); оценка Кристи (половина) оптимистичнее статьи (треть ≈ ${Math.round(OT_NOW / 3)} ч). Карточка B (Урмас): наём ≈ ${HIRE_WEEKS} нед. + обучение ${TRAIN_WEEKS} нед. → первые 2 месяца экономии нет; агентство — через неделю, договор ≥ ${AGENCY_MIN_MONTHS} мес.; правление смотрит на общий расход. Новость: до ${estDate(FREEZE_UNTIL)} новых сотрудников не берут; про агентство решения нет (агентский работник — не сотрудник фирмы). Все варианты A–D допустимы при обосновании: A — только с апреля (+ чем закрыть март: B или C, или запасной вариант); B — сразу, но дороже и временно (Мари); C — бесплатно и сразу, но не решает всё; D — сильный, если названо, что и когда (например, C сейчас + A с апреля). Иван: любой обоснованный совет с ценой и риском; сильный — сначала короткое меню (0 €), повар из агентства только на выходные.`,
  groups: 'Пара: A — автор предложения, B — Урмас (карточка в ключе), затем смена ролей (наушники для другой команды). Один на один: вы — Урмас. Группа 3–4: финансист + два автора + наблюдатель отмечает связки и порядок слов.',
  errors: [
    '«Samas kõik ületunnid ei kao» — Samas ei kao kõik ületunnid.',
    '«Seetõttu ta sobib» — Seetõttu sobib ta.',
    '«…, aga vajab ta väljaõpet» — после «aga» обычный порядок: aga ta vajab väljaõpet.',
    'Предложение без цены — спросите «Mis see kuus maksab?»',
  ],
  notes: [
    'Голосовое Мари (текст): «' + MARI_22 + '»',
    'Карточка B (Урмас) — в ключе у «Räägi finantsjuhiga». Новость — после разговора; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Arvutus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 23 „Kuidas vastata vastuväitele?” — radio interview (L2), arguments, the sceptic; final: my answer ========
const L3 = 'b2v7-023';
const RADIO_23 = [
  'Jaan: Tere, siin „Rahakott”. Täna räägime sellest, mis juhtub, kui tööd on rohkem, kui inimesed jõuavad teha. Stuudios on töötervishoiuarst Kati Lember. Tere!',
  'Kati: Tere!',
  'Jaan: Kui sageli te oma vastuvõtul ülekoormusega kokku puutute?',
  'Kati: Iga päev. Aga inimesed ise ei ütle peaaegu kunagi, et neil on liiga palju tööd. Nad ütlevad, et nad ei maga hästi, et pea valutab või et nad ei suuda keskenduda. Ülekoormus peidab end teiste kaebuste taga.',
  'Jaan: Kas paar ületundi nädalas on siis juba ohtlik?',
  'Kati: Ei, lühike kiire aeg ei ole probleem. Ohtlik on see, kui kiire aeg ei lõpe. Kui inimene teeb kolm-neli kuud järjest ületunde ja tal ei ole aega taastuda, hakkab keha vastu panema. Esimesena kaob uni, siis kannatlikkus, ja lõpuks tuleb haigusleht.',
  'Jaan: Paljud juhid ütlevad, et talvel ongi alati raskem.',
  'Kati: Talvel on tõesti rohkem viirushaigusi. Aga kui haiguspäevi on palju rohkem kui eelmisel talvel, ei saa seda ainult viiruste süüks panna. Siis tasub vaadata, mis tiimis muutus. Sageli selgub, et keegi lahkus ja tema töö jagati teiste vahel.',
  'Jaan: Mida peaks tegema töötaja, kes tunneb, et ei jaksa enam?',
  'Kati: Kõigepealt rääkima. Mitte kurtma, vaid kirjeldama: mitu tundi ma tegelikult töötan, mis ülesanded on juurde tulnud, mis jääb tegemata. Juht ei näe ületunde, mida keegi ei registreeri. Seepärast soovitan kõik tunnid kirja panna.',
  'Jaan: Ja tööandja? Mis tegelikult aitab?',
  'Kati: Kõige vähem aitavad ühekordsed üritused. Tervisepäev või massaaž on tore, aga kui järgmisel hommikul ootab sama töökoormus, ei muutu midagi. Aitab see, mis muudab tööd ennast: rohkem inimesi, vähem katkestusi, selged prioriteedid.',
  'Jaan: Mõned firmad proovivad koosolekuvabu tunde. Kas see ei ole liiga lihtne?',
  'Kati: Lihtne on see küll, aga lihtsast reeglist on raske kinni pidada. Kui juht ise reeglit ei järgi, kaob see paari nädalaga. Seepärast soovitan iga muudatust proovida kindla aja jooksul, näiteks kaks kuud, ja enne alustamist kokku leppida, mida mõõdetakse.',
  'Jaan: Ja viimane küsimus: kuidas rääkida juhatusega, kes mõtleb eelkõige rahale?',
  'Kati: Rääkige nende keeles. Iga haiguspäev ja iga ületund maksab. Kui te näitate, et väsinud tiim on kallim kui uus töötaja, kuulatakse teid hoopis teisiti.',
  'Jaan: Aitäh, Kati Lember!',
];
const recall3 = purpose(B.planning('023_d_recall', 'Mida sa pakud?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 22 ribaga „Minu otsus”.', ['Minu ettepanek (A–D) ja varuvariant', 'Mis see kuus maksab?', 'Mida ütles finantsjuht? Mis muutus uue info tõttu?'], 1),
'Õpilane toob oma ettepaneku peast — täna kaitseb ta seda vastuväidete eest.');
const missed3 = missed('023', 22, `Kolm meedet ja kuu kogukulu (praegu ületunnid ${money(NOW_COST)}): A vaba koha täitmine — ${money(opt('total').A)}; B ajutine töötaja — ${money(opt('total').B)}; C koosolekuvabad hommikud — ${money(opt('total').C)}, aga alles jääb ${opt('left').C} ületundi kuus. Finantsjuht: värbamine ${HIRE_WEEKS} nädalat + väljaõpe ${TRAIN_WEEKS} nädalat; agentuuri töötaja tuleb nädalaga, leping vähemalt ${AGENCY_MIN_MONTHS} kuud. Uudis: kuni ${estDate(FREEZE_UNTIL, { case: 'ni' })} uusi töötajaid ei võeta. Näide: „Pakun koosolekuvabu hommikuid kohe ja aprillist vaba koha täitmist.”`);
const goal3 = block('023_d_goal', 'text', 'white', '', {
  heading: 'Kuidas vastata vastuväitele?',
  text: 'Koosolekul ei piisa heast ettepanekust: keegi ütleb kindlasti vastu. Kuula raadiosaadet, mida töötervishoiuarst soovitab. Siis kirjuta oma argumendid ja proovi neid kolleegi peal, kes kahtleb kõiges.',
});
const radio3 = purpose(teach(B.examListen('023_d_radio', 'Kuulamine: raadio „Rahakott”.', 'Loe küsimused läbi (1 minut). Kuulad intervjuud kaks korda, nagu eksamil. Vali igale küsimusele õige vastus.', 'choice', RADIO_23, [
  ['Kuidas paistab ülekoormus arsti vastuvõtul välja?', 'Inimesed kurdavad une, peavalu või keskendumise üle.', 'Inimesed ütlevad otse, et tööd on liiga palju.', 'Inimesed tulevad haiguslehte küsima juba esimesel nädalal.'],
  ['Millal muutuvad ületunnid arsti sõnul ohtlikuks?', 'Kui neid tehakse kuid järjest ilma taastumiseta.', 'Kui neid on rohkem kui paar tundi nädalas.', 'Kui neid tehakse talvel.'],
  ['Mida soovitab arst teha, kui haiguspäevi on palju rohkem kui eelmisel talvel?', 'Vaadata, mis tiimis muutus.', 'Oodata kevadet, sest viirused kaovad.', 'Korraldada tervisepäev.'],
  ['Mis aitab arsti sõnul kõige vähem?', 'Ühekordsed üritused, näiteks tervisepäev.', 'Koosolekuvabad tunnid.', 'Selged prioriteedid.'],
  ['Miks soovitab arst muudatust proovida kindla aja jooksul?', 'Et reeglist peetaks kinni ja tulemust saaks mõõta.', 'Et juhatus ei peaks raha andma.', 'Et töötajad saaksid vahepeal puhata.'],
], 'g_read', 2), 'Один на один: первый раз ученик слушает, второй — отмечает и проверяет. Потом спросите: «Mida ütleb arst juhile, kes arvab, et talvel on alati raske?» — это ответ на новость урока 21.'),
'Harno L2: intervjuu kaks korda, viis valikküsimust — õpilane saab eksperdi argumendid oma sõnavõtuks.');
const notice3 = block('023_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia rõhk.',
  lines: [
    '1) Probleem on ületunnid. — **Just** ületunnid on probleem.',
    '2) Meil jääb puudu aega, mitte raha. — **Mitte** raha, **vaid** aega jääb meil puudu.',
    '3) Väsimus suurendab vigade arvu. — Vigade arvu suurendab **väsimus**.',
    'Mida rõhutab iga teine lause? Kuhu on rõhutatud sõna pandud: lause algusesse või lõppu? Mis juhtus lauses 3 tegusõnaga?',
  ].join('\n'),
}, 'half');
const rule3 = block('023_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Lause lõpp on tugev koht:** sinna pane uus ja kõige tähtsam info. Vigade arvu suurendab **väsimus**.',
    '**Rõhusõnad:** just, nimelt, isegi, ainult, ka — sõna, mida rõhutad, tuleb kohe nende järele: **just ületunnid**.',
    '**Mitte … vaid:** vastandab kaks asja. Mitte raha, **vaid aega** jääb puudu.',
    'Kui lause algab sihitise või muu sõnaga (Vigade arvu …), on tegusõna ikka teisel kohal: Vigade arvu **suurendab** väsimus.',
    'Vene keeles: *Именно сверхурочные — проблема · Не деньги, а время*',
  ],
}, 'half');
const mine3 = purpose(teach(B.planning('023_d_mine', 'Minu rõhulaused.', 'Kirjuta kolm lauset oma ettepaneku kohta. Rõhuta igas lauses üht asja. Siis loe laused paarilisele ette: ta ütleb, mis sõna oli rõhutatud, ja vastab ühe vastuväitega.',
  ['Just …', 'Mitte …, vaid …', 'Kõige rohkem aitab …'], 1),
'Один на один: ученик читает вам свои фразы; вы называете выделенное слово и отвечаете одним возражением.'),
'Õpilane harjutab rõhku — need laused lähevad vastusesse Rasmusele ja sõnavõttu.');
const args3 = purpose(teach(B.planning('023_p_args', 'Minu kolm argumenti.',
  'Kirjuta oma ettepaneku poolt kolm argumenti. Igal argumendil on tõend: arv, raadiost kuuldu või näide. Pane kõige tähtsam info lause lõppu.',
  ['Argument 1 + arv', 'Argument 2 + raadiost kuuldu', 'Argument 3 + näide', 'Mida võib Rasmus vastu öelda?'], 1),
'Один на один: проверьте, что у каждого аргумента есть доказательство (число из расчётов 21–22, слова врача, пример Мари). Сильный 3-й аргумент — деньги на языке правления.'),
'Õpilane ehitab argumendid tõenditega — need on kõne Rasmusega ja koosoleku alus.');
const argsHelp3 = help('023_p_argshelp', [`Arvud: ületunnid ${OT_NOW} tundi kuus, kuu kokku ${money(NOW_COST)}; sinu meetme kogukulu tunnist 22.`, 'Raadio: mis aitab ja mis ei aita? Miks proovida kindla aja jooksul?', 'Näide: Mari apteek või artikli IT-firma.']);
const rasmus3 = stage(purpose(teach(block('023_p_rasmus', 'infogap', 'white', 'g_use', {
  title: 'Räägi kolleeg Rasmusega.',
  instruction: 'Õpetaja annab ühele teist Rasmuse kaardi B. Ära näita oma kaarti. Individuaaltunnis on Rasmus õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa tutvustad Rasmusele oma ettepanekut. **Sinu eesmärk:** kuulda tema vastuväiteid enne koosolekut ja proovida neile vastata. Ütle oma ettepanek ja küsi: mida ta sellest arvab, mis võib valesti minna ja mis tingimusel ta oleks nõus. Kirjuta tema kõige tugevam vastuväide üles.\n\n**Rollivahetus:** nüüd oled sina skeptik. Paariline pakub, et tiim sööks reedeti koos lõunat. Sinu kaart: sa kardad, et lõuna venib ja kliendid ootavad. Ütle see ja kuula, mida ta vastab.',
  roleB: `Sa oled kolleeg Rasmus, skeptik. Vasta **ainult sellele, mida küsitakse**, ja ütle vastuväide selle ettepaneku kohta, mida paariline teeb.\n\n**Kaart B:** — Vaba koht: „Värbamine võtab kuid ja uue inimese õpetamine jääb meie kaela. Ja enne aprilli ei võeta nagunii kedagi.” — Agentuuri töötaja: „Eelmisel talvel oli meil agentuurist töötaja: kahe kuu jooksul tuli tema vigade pärast **${AGENCY_COMPLAINTS} kliendikaebust**.” — Koosolekuvabad hommikud: „Tiim B proovis seda **2025. aasta** kevadel. Kolme nädala pärast pandi koosolekud jälle hommikuks, sest juht ise ei pidanud reeglist kinni.” — Kombinatsioon: „Kaks muudatust korraga — siis ei tea keegi, mis aitas.” **Sa oled nõus, kui** ettepanek on katse kindla lõpuga ja keegi vastutab, et reeglist peetakse kinni.\n\n**Rollivahetus:** nüüd pakud sina, et tiim sööks reedeti koos lõunat. Põhjenda ja vasta kolleegi vastuväitele.`,
  foundPrompt: 'Märkmed: mis oli Rasmuse kõige tugevam vastuväide? Mida sa vastasid?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Rasmuse vastuväiteid töölehelt „Kodus”.',
}), 'Один на один: вы — Расмус по карточке B. Говорите возражение только к той мере, которую предлагает ученик; условие согласия («проба с концом + ответственный») — только если ученик спросит «Mis tingimusel oleksid nõus?».'),
'Infolünk: vastuväide oma meetmele ja nõusoleku tingimus selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist3 = block('023_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust Rasmusega.',
  from: 'Personaliosakond',
  text: `„Tiimi anonüümse küsitluse tulemused (${SURVEY.all} vastajat): **${SURVEY.overtime}** nimetab suurimaks mureks ületunde, **${SURVEY.meetings}** koosolekuid ja katkestusi, **${SURVEY.other}** midagi muud. **${SURVEY.ready} inimest** on valmis kaks kuud uut korda proovima, ${SURVEY.all - SURVEY.ready} kahtlevad.” Kas see aitab sul vastata?`,
});
const answer3 = purpose(block('023_p_answer', 'decision', 'blue', 'g_use', {
  title: 'Kuidas vastad vastuväitele?',
  instruction: 'Arvesta raadiosaate, vestluse ja uue infoga (paberil loeb õpetaja uudise ette). Kuidas vastad koosolekul?',
  options: [
    { id: 'A', label: 'A · Nõustun osaliselt ja pakun katset kindla lõpuga' },
    { id: 'B', label: 'B · Vastan arvudega, ettepanek jääb samaks' },
    { id: 'C', label: 'C · Muudan oma ettepanekut' },
    { id: 'D', label: 'D · Küsin enne tiimilt veel (kirjuta, mida)' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: kõige tugevam vastuväide, sinu vastus koos vähemalt ühe arvuga, mida tähendab uus info ja kas su ettepanek muutub. Rõhuta vähemalt üht asja (just, mitte … vaid).',
  minWords: 50, carry: 'vastus vastuväitele', carryLabel: 'Minu vastus → tund 24',
}), 'Õpilane valib, kuidas vastuväitele reageerida; iga põhjendatud variant on lubatud.');
const analyse3 = stage(purpose(block('023_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vastus on parem?',
  instruction: 'Firma kaalub üht kodutööpäeva nädalas. Kolleeg ütleb: „Kodus ei tee keegi tööd.” Kumb vastus veenab teda rohkem?',
  options: [
    { id: '1', label: '„See ei ole tõsi. Sa lihtsalt ei usalda inimesi ja kardad muutusi.”' },
    { id: '2', label: '„Ma mõistan seda muret. Just seepärast pakume kodupäeva kuu aja jooksul katseks ja vaatame, kas tehtud kõnede arv muutub. Kui see langeb, lõpetame.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb sinu valitud vastuse veenvaks? Kirjuta oma vastuväitele üks sama veenev vastus.', minWords: 20, carry: '',
}), 'Õpilane näeb hea vastuse osi — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase3 = block('023_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: korteriühistu koosolek', text: 'Sinu naaber Tiina pakub ühistu koosolekul, et hoovi pandaks videokaamerad (**1 200 €**). Naaber Olev ütleb vastu: „Raha raiskamine! Meil pole kunagi midagi varastatud.” Tiina palub: „Aita mul talle vastata.”' }, 'half');
const newCaseTalk3 = purpose({ ...B.speaking('023_p_newcase_talk', 'Vasta Olevile.',
  'Räägi 2 minutit, ilma paberita: milles Olev on õigus, mis on sinu argument ja mida võiks proovida enne suurt kulu. Rõhuta üht asja sõnaga „just” või „mitte …, vaid”.',
  ['Milles ta on õigus?', 'Minu argument', 'Mida proovida enne?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine koosolek, sama oskus — vastuväitele vastamine.');
const crit3 = criteria('023_p_criteria', [
  { name: 'Argumendid', d0: 'Mul ei olnud argumente.', d1: 'Mul oli argument ilma tõendita.', d2: 'Igal argumendil oli tõend: arv, ekspert või näide.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei kasutanud seda vastuses.', d2: 'Kasutasin uut infot ja põhjendasin, kas ettepanek muutub.' },
  { name: 'Vastuväide', d0: 'Ma ei küsinud Rasmuselt midagi.', d1: 'Kuulasin vastuväidet, aga vastasin üldiselt.', d2: 'Küsisin, mis tingimusel ta oleks nõus, ja vastasin konkreetselt.' },
  { name: 'Keel', d0: 'Rõhku ei olnud.', d1: 'Rõhutasin, aga sõnajärg oli osaliselt vale.', d2: 'Rõhutasin õigesti (just …, mitte … vaid, tähtis info lõpus).' },
]);
const desk3 = answersAtHome('023_t_desk', 'Rasmuse vastuväited, uudis ja võti', [
  `Rasmus (kaart B): vaba koht — värbamine võtab kuid ja õpetamine jääb tiimile; enne aprilli kedagi ei võeta. Agentuur — eelmisel talvel tuli kahe kuu jooksul ${AGENCY_COMPLAINTS} kliendikaebust. Koosolekuvabad hommikud — tiim B proovis 2025. aasta kevadel, kolme nädala pärast reegel kadus, sest juht ei pidanud sellest kinni. Kombinatsioon — kahe muudatuse korral ei tea, mis aitas. Ta on nõus, kui on katse kindla lõpuga ja keegi vastutab reegli eest.`,
  `Uudis (küsitlus, ${SURVEY.all} vastajat): ${SURVEY.overtime} — ületunnid, ${SURVEY.meetings} — koosolekud ja katkestused, ${SURVEY.other} — muu; ${SURVEY.ready} on valmis kaks kuud proovima.`,
  'Raadio: 1 inimesed kurdavad une, peavalu või keskendumise üle · 2 kui neid tehakse kuid järjest ilma taastumiseta · 3 vaadata, mis tiimis muutus · 4 ühekordsed üritused · 5 et reeglist peetaks kinni ja tulemust saaks mõõta.',
]);
const reply3 = purpose(B.writing('023_t_reply', 'Vastus Rasmusele.',
  'Rasmus kirjutab vestlusesse: „Ma ikka arvan, et see ei tööta.” Vasta 5–7 lausega: milles ta on õigus, sinu kõige tugevam argument koos arvuga ja mida pakud, et ta oleks nõus.',
  [5, 7], ['just', 'mitte', 'vaid'], 2), 'Mitteametlik kirjalik vastus vastuväitele: nõustumine, rõhk ja lahendus.');
const voice3 = purpose({ ...B.speaking('023_t_voice', 'Proovi vastust valjusti.',
  'Salvesta 60–90 sekundit: Rasmuse vastuväide ühe lausega, siis sinu vastus. Rõhuta kõige tähtsamat asja.',
  ['Mida Rasmus ütles?', 'Milles ta on õigus?', 'Minu vastus'], [60, 90], 'Rasmus kardab, et … · Just seepärast … · Mitte …, vaid …') },
'Eelharjutus koosolekuks: vastuväitele vastamine suuliselt.');
const vocab3 = vocab('023_t_vocab', 'vastuväide, vastu vaidlema, skeptik, kahtlema, nõustuma (millega), osaliselt, töötervishoiuarst, taastuma, ühekordne, prioriteet, reeglist kinni pidama, mõõtma, küsitlus, just, nimelt, mitte … vaid', ['meede', 'katse', 'kulu']);
const TEACHER_PAGE_3 = {
  goal: 'Ученик готовится к возражениям: слушает интервью врача по охране труда (L2, дважды, 5 вопросов), строит три аргумента с доказательствами, обсуждает своё предложение со скептиком Расмусом (закрытая карточка: возражение к каждой мере и условие согласия), получает результаты опроса команды и выбирает, как ответить. Грамматика: выделение — сильный конец фразы, just / nimelt / mitte … vaid, глагол на втором месте после вынесенного дополнения.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → радио L2 (станция 2) → «Minu kolm argumenti» → разговор с Расмусом → новость (опрос) → «Kuidas vastad?». Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kui keegi ütleb sinu ideele „See ei tööta”, mida sa tavaliselt teed?»',
  plan: [
    '0–7: Meenuta — предложение из урока 22 по памяти, потом полоса.',
    '7–22: Avasta — цель → радио «Rahakott» (дважды, 5 вопросов) → обсуждение: что говорит врач тем, кто «зимой всегда тяжело».',
    '22–30: Märka — Just ületunnid … / Mitte raha, vaid aeg / Vigade arvu suurendab väsimus; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — «Minu kolm argumenti»: у каждого доказательство (число, врач, пример).',
    '42–72: Kasuta — разговор с Расмусом по карточке B → новость (опрос) → «Kuidas vastad vastuväitele?» → полоса.',
    '72–80: Analüüsi — какой ответ на «дома никто не работает» убедительнее.',
    '80–90: Kontrolli — камеры во дворе (Тийна и Олев), 2 минуты без бумаги → самооценка.',
  ],
  sources: `L2: 1 люди жалуются на сон, головную боль, концентрацию · 2 месяцами подряд без восстановления · 3 посмотреть, что изменилось в команде · 4 разовые мероприятия · 5 чтобы правило соблюдали и результат можно было измерить. Карточка B (Расмус): A — найм месяцами, обучение на команде, до апреля никого; B — прошлой зимой ${AGENCY_COMPLAINTS} жалобы клиентов за 2 месяца; C — команда B бросила через 3 недели, потому что руководитель не соблюдал; D — две перемены сразу, не понятно, что помогло; согласен, если проба с концом и есть ответственный. Новость (опрос ${SURVEY.all}): ${SURVEY.overtime} — сверхурочные, ${SURVEY.meetings} — совещания, ${SURVEY.other} — другое; ${SURVEY.ready} готовы пробовать 2 месяца. Все варианты допустимы при обосновании: A — сильнее всего (врач + Расмус + ${SURVEY.ready} из ${SURVEY.all} = проба 2 месяца с ответственным); B — допустимо, если число отвечает на возражение (например, C: нужен ответственный — Кристи); C — допустимо, если названо, что изменилось (например, D → только A с апреля + C сейчас); D — опрос уже ответил на часть; засчитывайте, если назван конкретный вопрос. Тийна/Олев: согласиться частично (краж не было), аргумент (страховка, безопасность детей), пробовать дешевле (свет, одна камера, опрос жильцов).`,
  groups: 'Пара: A — автор предложения, B — Расмус (карточка в ключе), затем смена ролей (обед по пятницам). Один на один: вы — Расмус. Группа 3–4: Расмус + два автора + наблюдатель отмечает just / mitte … vaid.',
  errors: [
    '«Just on ületunnid probleem» — Just ületunnid on probleem (just — прямо перед выделяемым словом).',
    '«Vigade arvu väsimus suurendab» — Vigade arvu suurendab väsimus (глагол на втором месте).',
    '«Mitte raha, aga aeg» — mitte …, vaid …',
    'Ответ без доказательства — спросите «Kust sa seda tead? Mis arv?»',
  ],
  notes: [
    'Радио (текст для учителя): «' + RADIO_23.join(' ') + '»',
    'Карточка B (Расмус) — в ключе у «Räägi kolleeg Rasmusega». Новость — после разговора; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Argumendid · Uus info · Vastuväide · Keel.',
  ],
};

// ==== LESSON 24 „Mis on kõige tugevam argument?” — structure of an argument (W2b), cohesion, team lead; final: main argument
const L4 = 'b2v7-024';
const KRISTI_24 = 'Tere! Ma rääkisin juhatusega. Reedel on igal tiimil üks minut, siis esitab juhatuse liige ühe küsimuse. Ma tahaksin, et meie tiimi eest räägiksid sina, sest sa oled andmed kõige paremini läbi töötanud. Mõtle, milline on sinu kõige tugevam argument. Homme räägime, mida juhatus kindlasti kuulda tahab.';
const MODEL_24 = [
  'Viimastel aastatel töötab üha rohkem inimesi osaliselt kodus. Kas see on töötajale ja firmale kasulik? Minu arvates küll, kuid ainult teatud tingimustel.',
  'Ühelt poolt säästab kodukontor aega. Kes elab linnast väljas, sõidab tööle sageli tund aega ühes suunas. Seda aega saab kasutada töö või puhkuse jaoks. Pealegi on kodus vähem katkestusi: keegi ei tule laua juurde küsima, kas lähed kohvi jooma.',
  'Teiselt poolt kannatab kodus suhtlemine. Uus töötaja ei näe, kuidas kogenumad kolleegid probleeme lahendavad. Näiteks ühes Tartu firmas lahkus kahest uuest töötajast üks juba esimesel kuul, sest ta tundis end üksikuna.',
  'Kokkuvõttes sobib kodukontor neile, kes tunnevad oma tööd hästi. Uutele töötajatele tuleks seevastu anda esimestel kuudel võimalus töötada kontoris. Just nii saab firma kasu mõlemast.',
];
const recall4 = purpose(B.planning('024_d_recall', 'Mida sa vastasid vastuväitele?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 23 ribaga „Minu otsus”.', ['Minu ettepanek praegu', 'Kõige tugevam vastuväide', 'Minu vastus (üks arv)'], 1),
'Õpilane toob oma ettepaneku ja vastuse peast — täna paneb ta argumendid järjekorda.');
const missed4 = missed('024', 23, `Raadio (töötervishoiuarst): ülekoormus paistab unehäirete ja vigadena; ohtlik on kuid järjest ilma taastumiseta; ühekordsed üritused ei aita; muudatust tasub proovida kindla aja jooksul ja enne leppida kokku, mida mõõdetakse. Rasmuse vastuväited: vaba koht — värbamine võtab kuid; agentuur — eelmisel talvel ${AGENCY_COMPLAINTS} kliendikaebust; koosolekuvabad hommikud — tiim B loobus kolme nädala pärast; kombinatsioon — ei tea, mis aitas. Ta on nõus, kui on katse kindla lõpuga ja keegi vastutab. Küsitlus: ${SURVEY.overtime} inimest ${SURVEY.all}-st nimetab ületunde, ${SURVEY.ready} on valmis proovima. Näide: „Just seepärast pakume kahekuulist katset ja Kristi vastutab, et reeglist peetakse kinni.” Näide meetmest: „Pakun koosolekuvabu hommikuid. Alles jääb ${opt('left').C} ületundi kuus, mis maksavad ${money(opt('total').C)}.”`);
const goal4 = block('024_d_goal', 'text', 'white', '', {
  heading: 'Mis on kõige tugevam argument?',
  text: `Reedel toimub juhatuse koosolek. Kuula Kristi sõnumit ja selgita välja, mida ta sinult ootab. Ühes minutis on ruumi ainult ühele peamisele argumendile. Siis vaata, kuidas on üles ehitatud hea arutlus, ja pane oma argumendid järjekorda.`,
});
const kristi4 = block('024_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mida Kristi palub? Mis toimub pärast sõnavõttu? Millal räägite uuesti?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '18:20', audio: voice(L4, 'kristi-24.mp3', 23), transcript: KRISTI_24 }],
}, 'half');
const model4 = block('024_d_model', 'text', 'white', '', {
  heading: 'Arutlus: Kas kodukontor on kasulik?',
  text: [...MODEL_24, `*${NOTE}*`].join('\n\n'),
}, 'half');
const parts4 = purpose(teach(B.planning('024_d_parts', 'Kuidas arutlus on üles ehitatud?',
  'Arutage paaris või õpetajaga, mida teeb iga lõik. Siis kirjuta iga osa kohta lühidalt, ka sõnad, millega lõik algab.',
  ['Seisukoht (1. lõik)', 'Argument poolt + näide (2. lõik)', 'Vastuargument + näide (3. lõik)', 'Järeldus (4. lõik)', 'Sõnad, mis juhatavad uue osa sisse'], 1),
'Один на один: обсуждаете вы. Структура: позиция «Minu arvates küll, kuid …» → «Ühelt poolt … Pealegi …» → «Teiselt poolt … Näiteks …» → «Kokkuvõttes … seevastu … Just nii …». Это структура W2b и минутной речи.'),
'Õpilane näeb arutluse ülesehitust (Harno W2b) — sama ülesehitus läheb tema sõnavõttu ja koduarutlusse.');
const help4 = help('024_d_help', ['Seisukoht on 1. lõigu viimases lauses.', 'Leia sõnad: ühelt poolt, pealegi, teiselt poolt, näiteks, kokkuvõttes, seevastu.', 'Mille poolest erineb järeldus seisukohast? Mis on juurde tulnud?']);
const notice4 = block('024_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Millele viitab?',
  lines: [
    '1) Kes elab linnast väljas, sõidab tööle tund aega. **Seda aega** saab kasutada töö jaoks.',
    '2) Uus töötaja ei näe kolleegide tööd. **Seetõttu** tunneb ta end üksikuna.',
    '3) **Ühelt poolt** säästab kodukontor aega. **Teiselt poolt** kannatab suhtlemine.',
    'Millele viitab „seda aega”? Mis on lauses 2 põhjus ja mis tagajärg? Mida lubab lugejale „ühelt poolt”?',
  ].join('\n'),
}, 'half');
const rule4 = block('024_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Viitesõnad** seovad lause eelmisega: see, seda, selline, seal, siis, seetõttu. Ära korda sama nimisõna: „Ületunnid on kallid. **Need** maksavad …”',
    '**Teksti teejuhid:** ühelt poolt … teiselt poolt; esiteks … teiseks; näiteks; seevastu; kokkuvõttes. Iga uus lõik algab teejuhiga.',
    'Teejuhi järel on tegusõna teisel kohal: Kokkuvõttes **sobib** kodukontor …',
    'Vene keeles: *с одной стороны … с другой стороны · таким образом · в итоге*',
  ],
}, 'half');
const mine4 = purpose(B.planning('024_d_mine', 'Minu teejuhid.', 'Kirjuta kolm lauset oma ettepaneku kohta. Alusta antud sõnadega.',
  ['Ühelt poolt …', 'Teiselt poolt …', 'Kokkuvõttes …'], 1),
'Õpilane kasutab teejuhte oma argumentide kohta — need laused on sõnavõtu kava.');
const link4 = purpose(teach(B.gaps('024_p_link', 'Seo minu sõnavõtu laused.',
  'Vali pangast sobiv sõna. Kaks sõna jääb üle. Pane tähele tegusõna kohta.', [
    'Meie tiimis on oktoobrist saadik kaks kohta täitmata. [Seetõttu] teeme iga kuu palju ületunde.',
    'Ületunnid ei ole ainult väsitavad. [Pealegi] on need firmale kallid.',
    'Uue inimese palkamine võtab aega. [Samas] on see pikemas plaanis odavam.',
    '[Esiteks] väheneksid ületunnid. [Teiseks] väheneksid haiguspäevad.',
    '[Kokkuvõttes] pakume ajutist lahendust.',
  ], ['seetõttu', 'pealegi', 'samas', 'esiteks', 'teiseks', 'kokkuvõttes', 'näiteks', 'vastupidi'], 'full', 'g_use'),
'Один на один: ученик заполняет сам; потом прочитайте текст вслух целиком — это скелет его минуты. Лишние: näiteks, vastupidi.'),
'Õpilane seob sõnavõtu laused sidusvahenditega — sellest saab tema 1-minutilise kõne kava.');
const plan4 = purpose(B.planning('024_p_plan', 'Minu sõnavõtu kava.', 'Kirjuta märksõnad, mitte laused. Pane kõige tugevam argument lõppu.',
  ['Probleem (märksõnad)', 'Meede ja kulu kuus', 'Argument 1', 'Vastus vastuväitele', 'Kõige tugevam argument (lõpus)'], 1),
'Õpilane paneb argumendid järjekorda — kava läheb kõnesse Kristiga.');
const kristiTalk4 = stage(purpose(teach(block('024_p_kristi', 'infogap', 'white', 'g_use', {
  title: 'Räägi tiimijuht Kristiga.',
  instruction: 'Õpetaja annab ühele teist Kristi kaardi B. Ära näita oma kaarti. Individuaaltunnis on Kristi õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa räägid koosolekul tiimi eest. **Sinu eesmärk:** saada teada, mida juhatus kindlasti kuulda tahab ja mida Kristi toetab. Tutvusta oma kava lühidalt. Küsi, mida juhatus küsib, millise ettepaneku Kristi heaks kiidab ja mida ta ise koosolekul teeb. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina tiimijuht. Töötaja tahab koosolekul pakkuda uut kohvimasinat. Sinu kaart: sa toetad, kui ta ütleb hinna ja selle, kes masinat hooldab. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled tiimijuht Kristi. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Juhatus tahab kuulda nelja asja: probleem ühe lausega, **üks** meede, mis see kuus maksab ja **kuidas ${TRIAL_MONTHS} kuu pärast mõõdame**, kas meede töötas. Püsivat muudatust juhatus kohe heaks ei kiida — ainult **${TRIAL_MONTHS}-kuulise katse**. Sina toetad ettepanekut, kui kulu on kuni **${money(KRISTI_LIMIT)} kuus**. Neljapäevast töönädalat sa ei toeta. Koosolekul vastutad sina selle eest, et katse reeglitest peetakse kinni, ja vastad graafiku küsimustele.\n\n**Rollivahetus:** nüüd oled sina töötaja. Sa tahad koosolekul pakkuda uut kohvimasinat. Küsi, kas tiimijuht toetab ja mis tingimusel.`,
  foundPrompt: 'Märkmed: mida juhatus kuulda tahab ja mida Kristi toetab?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kristi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кристи по карточке B. Предел 3 000 € и «только проба» — только на вопрос. Если ученик предлагает полное агентство (3 520 €), не решайте за него — спросите «Mis see kuus maksab?».'),
'Infolünk: juhatuse ootused ja Kristi piir selguvad ainult küsides; sellest sõltub sõnavõtu kuju.'), 5, 30, 'Kasuta', 'decide');
const twist4 = block('024_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast vestlust Kristiga.',
  from: 'Kristi, tiimijuht',
  text: `„Sain värsked andmed: veebruaris ootas klient telefonil keskmiselt **${waitText(WAIT.now)}**, eelmise aasta veebruaris **${waitText(WAIT.last)}**. Juhatusele on klientide ooteaeg kõige tähtsam number.” Kas sinu peamine argument muutub?`,
});
const main4 = purpose(block('024_p_main', 'decision', 'blue', 'g_use', {
  title: 'Mis on sinu peamine argument?',
  instruction: 'Arvesta Kristi vastuste ja uue infoga (paberil loeb õpetaja uudise ette). Millega lõpetad oma minuti?',
  options: [
    { id: 'A', label: 'A · Töötajate tervis ja haiguspäevad' },
    { id: 'B', label: 'B · Raha: ületundide hind' },
    { id: 'C', label: 'C · Muu argument (kirjuta, milline)' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: sinu peamine argument ja kaks arvu, mida tähendab uus info, mida juhatus Kristi sõnul kuulda tahab ja kuidas mõõdad, kas meede töötas.',
  minWords: 50, carry: 'peamine argument', carryLabel: 'Minu peamine argument → tund 25',
}), 'Õpilane valib, millega veenab juhatust; iga põhjendatud variant on lubatud.');
const analyse4 = stage(purpose(block('024_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb lõik on sidusam?',
  instruction: 'Kaks õpilast kirjutasid arutluse lõigu koolilõunast. Kumb lõik on kergemini loetav?',
  options: [
    { id: '1', label: '„Koolilõuna on tasuta. Paljud lapsed ei söö. Toit ei maitse. Raha läheb raisku. Lapsed ostavad poest saiakesi. Koolilõuna on tähtis.”' },
    { id: '2', label: '„Koolilõuna on Eestis tasuta. Samas ei söö paljud lapsed seda, sest toit ei maitse neile. Seetõttu läheb osa rahast raisku ja lapsed ostavad hoopis saiakesi. Just seepärast tuleks küsida ka laste arvamust.”' },
  ],
  askBackup: false, reasonPrompt: 'Millised sõnad seovad sinu valitud lõigu lauseid? Paranda üks oma kava lause samamoodi.', minWords: 20, carry: '',
}), 'Õpilane näeb sidususe vahet — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase4 = block('024_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Liina küsib nõu', text: 'Liina mees töötab firmas, mis kaalub neljapäevast töönädalat: neli päeva kümme tundi, palk jääb samaks. Liina: „Kas see on meile hea mõte? Meil on kolm last ja lasteaed on lahti kella kuueni.” Ta palub sinu arvamust.' }, 'half');
const newCaseTalk4 = purpose({ ...B.speaking('024_p_newcase_talk', 'Arutle Liinaga.',
  'Räägi 2 minutit, ilma paberita: üks argument poolt, üks vastu (näitega) ja sinu järeldus. Kasuta teejuhte: ühelt poolt, teiselt poolt, kokkuvõttes.',
  ['Poolt', 'Vastu', 'Järeldus'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: suuline arutlus teisel teemal — sama ülesehitus kui koduses W2b-s.');
const crit4 = criteria('024_p_criteria', [
  { name: 'Ülesehitus', d0: 'Mu kaval ei olnud järjekorda.', d1: 'Kaval oli algus ja argumendid, aga lõpp puudus.', d2: 'Probleem, meede, kulu, argumendid ja kõige tugevam argument lõpus.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga argument jäi samaks ilma põhjenduseta.', d2: 'Arvestasin uut infot ja põhjendasin oma peamist argumenti.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud Kristilt midagi.', d1: 'Küsisin ainult ühe asja kohta.', d2: 'Küsisin, mida juhatus tahab, mida Kristi toetab ja mida ta koosolekul teeb.' },
  { name: 'Keel', d0: 'Sidusvahendeid ega viitesõnu ei olnud.', d1: 'Mõni sidusvahend oli, sõnajärg osaliselt õige.', d2: 'Teejuhid ja viitesõnad seovad laused, tegusõna on teisel kohal.' },
]);
const desk4 = answersAtHome('024_t_desk', 'Kristi vastused, uudis ja võti', [
  `Kristi (kaart B): juhatus tahab kuulda probleemi ühe lausega, ühte meedet, kulu kuus ja seda, kuidas ${TRIAL_MONTHS} kuu pärast mõõdetakse. Ainult ${TRIAL_MONTHS}-kuuline katse. Kristi toetab kulu kuni ${money(KRISTI_LIMIT)} kuus; neljapäevast töönädalat ei toeta. Ta vastutab reeglite eest ja vastab graafiku küsimustele.`,
  `Uudis: klient ootas veebruaris telefonil ${waitText(WAIT.now)}, eelmisel aastal ${waitText(WAIT.last)}. Juhatusele on ooteaeg kõige tähtsam.`,
  `Kui pakud täiskohaga agentuuri töötajat (${money(opt('cost').B)}), on meetme kulu üle Kristi piiri. ${PART_TIME} töötundi kuus maksab ${money(AGENCY_RATE * PART_TIME)}; koos ${OT_NOW - PART_TIME} allesjäänud ületunniga on kogukulu ${money(sum(AGENCY_RATE * PART_TIME, (OT_NOW - PART_TIME) * OT_RATE))}. Agentuuri leping on vähemalt ${AGENCY_MIN_MONTHS} kuud, katse ${TRIAL_MONTHS} kuud: ütle, mis saab kolmandal kuul.`,
  'Lüngad: Seetõttu · Pealegi · Samas · Esiteks · Teiseks · Kokkuvõttes (üle jäävad: näiteks, vastupidi).',
]);
const note4 = purpose(B.writing('024_t_note', 'Sõnavõtu mustand.',
  'Kirjuta oma 1-minutiline sõnavõtt lõpuni (8–10 lauset). Kasuta oma kava, vähemalt kolme teejuhti ja ühte rõhulauset. Reedel räägid märksõnade järgi, mitte paberilt.',
  [8, 10], ['esiteks', 'samas', 'kokkuvõttes'], 2), 'Kirjalik mustand: õpilane seob argumendid sidusaks tekstiks enne suulist kaitset.');
const voice4 = purpose({ ...B.speaking('024_t_voice', 'Proovi minutit.',
  'Räägi oma sõnavõtt märksõnade järgi ja salvesta. Aega on 60 sekundit. Kuula salvestust: kas kõige tugevam argument oli lõpus?',
  ['Probleem ja meede', 'Kulu', 'Kõige tugevam argument'], [50, 70], 'Tahaksin lühidalt … · Esiteks … · Kokkuvõttes …') },
'Eelharjutus kaitseks: õpilane proovib minutit ajaga.');
const vocab4 = vocab('024_t_vocab', 'arutlus, seisukoht, argument, vastuargument, järeldus, ühelt poolt, teiselt poolt, seevastu, pealegi, kokkuvõttes, viitama (millele), ooteaeg, mõõdik, juhatus, heaks kiitma', ['vastuväide', 'meede', 'kulu']);
const TEACHER_PAGE_4 = {
  goal: 'Ученик выбирает главный аргумент для минуты на правлении: слушает Кристи (говорить будет он), разбирает образец рассуждения (W2b: позиция → за + пример → против + пример → вывод), связывает свои фразы связками, договаривается с Кристи (закрытая карточка: что хочет правление, только 2-месячная проба, её предел 3 000 €) и после новости (время ожидания клиентов) выбирает главный аргумент. Грамматика: связность текста — указательные слова (see, seda, need), текстовые «проводники» (ühelt poolt … teiselt poolt, kokkuvõttes).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи → образец рассуждения + «Kuidas arutlus on üles ehitatud?» (станция 2) → связки → разговор с Кристи → новость → главный аргумент. Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kui sul on ainult üks minut, et kedagi veenda, millega sa lõpetad?»',
  plan: [
    '0–7: Meenuta — предложение и ответ Расмусу из урока 23 по памяти, потом полоса.',
    '7–22: Avasta — цель → голосовое Кристи (один раз) → образец «Kas kodukontor on kasulik?» → структура после обсуждения.',
    '22–30: Märka — seda aega / seetõttu / ühelt poolt … teiselt poolt; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — связки в своей речи (6 пропусков, 2 лишних) → план минуты.',
    '42–72: Kasuta — разговор с Кристи по карточке B → новость (время ожидания) → «Mis on sinu peamine argument?» → полоса.',
    '72–80: Analüüsi — какой абзац о школьном обеде связнее.',
    '80–90: Kontrolli — Лийна и 4-дневная неделя, 2 минуты без бумаги → самооценка.',
  ],
  sources: `Структура образца: позиция «Minu arvates küll, kuid ainult teatud tingimustel» → «Ühelt poolt … Pealegi …» (время, меньше помех) → «Teiselt poolt … Näiteks …» (общение, тартуская фирма) → «Kokkuvõttes … seevastu … Just nii …». Пропуски: Seetõttu · Pealegi · Samas · Esiteks · Teiseks · Kokkuvõttes (лишние: näiteks, vastupidi). Карточка B (Кристи): правление хочет 4 вещи — проблема одной фразой, одна мера, стоимость в месяц, как измерим через ${TRIAL_MONTHS} месяца; только проба ${TRIAL_MONTHS} месяца; Кристи поддерживает до ${KRISTI_LIMIT} € в месяц, не поддерживает 4-дневную неделю; отвечает за соблюдение правил. Для веток: A (вакансия) ${opt('cost').A} € — в пределе, но только с апреля; B (полное агентство) ${opt('cost').B} € — выше предела → ${PART_TIME} ч × ${AGENCY_RATE} = ${AGENCY_RATE * PART_TIME} € (мера в пределе; общий расход с ${OT_NOW - PART_TIME} ч сверхурочных = ${sum(AGENCY_RATE * PART_TIME, (OT_NOW - PART_TIME) * OT_RATE)} €) или комбинация, или обоснованная просьба выше предела; договор агентства ≥ ${AGENCY_MIN_MONTHS} мес., а проба ${TRIAL_MONTHS} — ученик должен сказать, что будет в 3-й месяц; C 0 € — в пределе. Новость: ожидание ${waitText(WAIT.now)} против ${waitText(WAIT.last)} год назад; правлению важнее всего. Все варианты допустимы при обосновании: A — здоровье (больничные ${WINTER[3].sick} против ${WINTER[3].sickLast}); B — деньги (${money(NOW_COST)} в месяц, «экономия» на пустых местах съедена); C — время ожидания клиентов (новость) или своё; сильнее всего — связать с клиентами, т.к. это язык правления. Мера измерения: сверхурочные, больничные, ожидание клиента. Лийна: «за» — длинные выходные; «против» — 10-часовой день и детский сад до 18; вывод — подходит не всем, проба или выбор.`,
  groups: 'Пара: A — выступающий, B — Кристи (карточка в ключе), затем смена ролей (кофемашина). Один на один: вы — Кристи. Группа 3–4: Кристи + выступающий + наблюдатель проверяет, стоит ли сильнейший аргумент в конце.',
  errors: [
    '«Kokkuvõttes me pakume» — Kokkuvõttes pakume (или Kokkuvõttes pakume me …).',
    '«Ühelt poolt … teiselt küljest» — пара: ühelt poolt … teiselt poolt (или ühest küljest … teisest küljest).',
    'Повтор существительного вместо see/need — покажите viitesõna.',
    'Сильнейший аргумент в начале — спросите «Mida juhatus mäletab, kui sa lõpetad?»',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_24 + '»',
    'Карточка B (Кристи) — в ключе у «Räägi tiimijuht Kristiga». Новость — после разговора; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Ülesehitus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 25 „Kaitse: sõnavõtt juhatuse koosolekul” — Harno S1 (1 minute) + W2b at home with a timer ===============
const L5 = 'b2v7-025';
const KRISTI_25 = 'Tere! Homme kell kümme on juhatuse koosolek. Meie tiim on kolmas. Sul on üks minut, siis esitab üks juhatuse liige ühe küsimuse. Räägi rahulikult ja too arvud. Mina olen sinu kõrval ja vastan graafiku küsimustele, kui neid tuleb.';
const recall5 = purpose(B.planning('025_d_recall', 'Mida sa koosolekul ütled?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 24 ribaga.', ['Probleem ühe lausega', 'Meede ja kulu kuus', 'Peamine argument ja kuidas mõõdame'], 1),
'Õpilane võtab mooduli kokku — täna räägib ta juhatusele.');
const missed5 = missed('025', 24, `Kristi: juhatus tahab kuulda probleemi ühe lausega, ühte meedet, kulu kuus ja seda, kuidas ${TRIAL_MONTHS} kuu pärast mõõdetakse; ainult ${TRIAL_MONTHS}-kuuline katse; Kristi toetab kulu kuni ${money(KRISTI_LIMIT)} kuus ja vastutab reeglite eest. Andmed: ületunde ${OT_NOW} tundi kuus (eelmisel talvel ${WINTER[4].otLast}–${WINTER[2].otLast}), ületunnid maksavad ${money(NOW_COST)} kuus; klient ootab telefonil ${waitText(WAIT.now)} (eelmisel aastal ${waitText(WAIT.last)}). Näide: „Pakume kaheks kuuks koosolekuvabu hommikuid. Kogukulu on ${money(opt('total').C)} kuus. Mõõdame ületunde ja klientide ooteaega.”`);
const goal5 = block('025_d_goal', 'text', 'white', '', {
  heading: 'Sinu sõnavõtt juhatuse koosolekul',
  text: `Reedel, **${estDate(MEETING, { case: 'l' })}**, räägid juhatuse koosolekul tiimi eest **üks minut**: mis on probleem, mida pakume, mis see maksab ja kuidas mõõdame tulemust. Pärast sõnavõttu esitab juhatuse liige küsimuse. Kuula Kristi sõnumit ja vaata andmeid.`,
});
const kristi5 = block('025_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mis kell on koosolek? Mitmes on meie tiim? Mida Kristi teeb koosolekul?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '17:30', audio: voice(L5, 'kristi-25.mp3', 18), transcript: KRISTI_25 }],
}, 'half');
const stats5 = block('025_d_stats', 'text', 'white', '', {
  heading: 'Meie tiim veebruaris: see aasta ja eelmine aasta',
  text: [
    `**Ületunnid:** veebruaris ${WINTER[4].ot} tundi (eelmisel aastal ${WINTER[4].otLast}), kulu ${money(sum(WINTER[4].ot * OT_RATE))}. Viimase kolme kuu keskmine kulu oli ${money(NOW_COST)} kuus.`,
    `**Haiguspäevad:** ${WINTER[4].sick} (eelmisel aastal ${WINTER[4].sickLast}).`,
    `**Kliendi ooteaeg telefonil:** ${waitText(WAIT.now)} (eelmisel aastal ${waitText(WAIT.last)}).`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const card5 = block('025_d_card', 'text', 'white', '', {
  heading: 'Teemakaart (nagu Harno B2 rääkimise 1. osas)',
  text: [
    '**Olukord:** juhatuse koosolek. Kuulajad on juhatuse liikmed, kes mõtlevad eelkõige kuludele ja klientidele.',
    '**Ülesanne:** räägi 1 minut: mis on tiimi peamine probleem, mida pakute, mis see maksab ja kuidas mõõdate tulemust. Lõpeta kõige tugevama argumendiga.',
    '**Ettevalmistus:** 2 minutit, märkmed on lubatud. Pärast sõnavõttu esitab juhatuse liige ühe küsimuse.',
  ].join('\n\n'),
});
const plan5 = purpose(teach(B.planning('025_d_plan', 'Minu märkmed (2 minutit).',
  'Mõtle üksi 2 minutit, nagu eksamil. Kirjuta ainult märksõnad, mitte laused.', ['Sissejuhatus: kes räägib ja miks', 'Probleem + üks arv', 'Meede + kulu', 'Kuidas mõõdame', 'Kõige tugevam argument (lõpus)'], 1),
'Один на один: засеките 2 минуты. Проверьте, что в заметках ключевые слова, а не готовый текст, и что сильнейший аргумент — в конце.'),
'Harno S1 ettevalmistus: ülesehitus, mitte etteloetav tekst.');
const help5 = help('025_d_help', ['Sissejuhatus: „Tahaksin lühidalt tutvustada klienditeeninduse ettepanekut.”', `Arv: „Võrreldes eelmise talvega teeme kaks korda rohkem ületunde.”`, 'Lõpp: „Just seepärast palume …”']);
const notice5 = block('025_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Paranda ise: need neli lauset on valed.',
  lines: [
    'Tegusõna ei ole teisel kohal. Paranda.',
    '1) Novembris ületunnid **kasvasid** kiiresti.',
    '2) Seetõttu inimesed **on** väsinud.',
    '3) Esiteks see **on** odavam kui ületunnid.',
    '4) Samas me **ei saa** enne aprilli uut inimest võtta.',
    'Muuda lauseid nii, et tegusõna oleks teisel kohal. Kuidas muutub rõhk?',
  ].join('\n'),
}, 'half');
const rule5 = block('025_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Küsi iga lause kohta: mis on lause alguses? Kui seal on aja- või põhjusesõna või teejuht (novembris, seetõttu, esiteks, samas), peab tegusõna tulema kohe selle järele.',
    'Kogu mooduli tööriistad: tegusõna teisel kohal · tuttav ees, uus lõpus · just / mitte … vaid · samas, seetõttu, pealegi, esiteks, kokkuvõttes · see, seda, need.',
  ],
}, 'half');
const try5 = stage(purpose(teach(B.planning('025_p_try', 'Proovi paaris.', 'Räägi paarilisele 1 minut oma märkmete järgi (taimer). Paariline ütleb ühe asja, mis oli hea, ja ühe, mida parandada. Kirjuta parandus üles.', ['Mis oli hea?', 'Mida parandan?'], 1),
'Один на один: таймер 60 секунд; одна похвала, одна правка (обычно: нет цены, нет «как измерим», сильнейший аргумент не в конце).'),
'Proovisõnavõtt enne päris sõnavõttu: üks parandus.'), 4, 12, 'Harjuta');
const talk5 = stage(purpose(teach(block('025_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Sõnavõtt ja juhatuse küsimus.',
  instruction: 'Räägi 1 minut oma märkmete järgi. Õpetaja annab ühele teist juhatuse liikme kaardi B. Juhatuse liige esitab ühe küsimuse, sina vastad. Seejärel vahetage rollid.',
  roleA: 'Sa oled sõnavõtja. Räägi 1 minut: probleem, meede, kulu, kuidas mõõdate ja kõige tugevam argument lõpus. Kuula küsimust ja vasta lühidalt, kuni pool minutit. Kui sa ei tea, ütle, kuidas saad teada.\n\n**Rollivahetus:** nüüd oled sina juhatuse liige. Kuula paarilise sõnavõttu suvepuhkuste plaanist ja küsi üks küsimus: mis saab, kui kõik tahavad puhata samal ajal?',
  roleB: `Sa oled juhatuse liige. Kuula sõnavõttu. Seejärel esita **üks** küsimus kaardilt, mis sobib kõige paremini:\n\n**Kaart B:** „Kui palju see meie firmale kuus maksab — täpselt?” · „Kuidas te ${TRIAL_MONTHS} kuu pärast teate, et see töötas?” · „Miks peaksime aitama just teie tiimi, kui raske on kõigil?”\n\n**Rollivahetus:** nüüd oled sina sõnavõtja. Teema: suvepuhkuste plaan. Faktid: soovid tuleb esitada aprilli lõpuks; korraga võib puhata kuni kolm inimest; juulis eelistatakse lastega töötajaid. Mõtle 1 minut ja räägi 1 minut: mida otsustati, kellele see kehtib ja mis kuupäevaks.`,
  foundPrompt: 'Märkmed: mida juhatuse liige küsis ja mida sa vastasid?',
  noteB: 'Kui sul on kaart B, küsi kaardilt ja jäta see väli tühjaks. Kui õpid üksi, salvesta sõnavõtt ja vasta kõigile kolmele küsimusele töölehelt „Kodus”.',
}), 'Один на один: засеките 60 секунд; затем задайте ОДИН вопрос с карточки B (тот, на который у ученика нет готового ответа). Сильные ответы: цена — точная сумма из расчёта (мера + оставшиеся сверхурочные) и сравнение с нынешними 2 880 €; измерение — сверхурочные, больничные, ожидание клиента до и после; «почему вы» — у нас 2 пустых места с октября и ожидание выросло втрое.'),
'Harno S1: 1-minutiline sõnavõtt ja vastus juhatuse liikme küsimusele.'), 5, 30, 'Kasuta', 'decide');
const talkRec5 = purpose({ ...B.speaking('025_p_talkrec', 'Salvesta oma sõnavõtt.', 'Salvesta oma 1-minutiline sõnavõtt ühe korraga.', ['Probleem ja meede', 'Kulu ja mõõdik', 'Kõige tugevam argument'], [50, 70]), inLesson: true },
'Salvestus läheb õpetajale hindamiseks Harno kriteeriumide järgi (25-st).');
const twist5 = block('025_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast sõnavõttu ja küsimust.',
  from: 'Juhatus → Kristi',
  text: `„Juhatus kiidab heaks klienditeeninduse katse **${estDate(TRIAL.from, { case: 'st' })} kuni ${estDate(TRIAL.to, { case: 'ni' })}**. Värbamispaus lõpeb, vaba koha võib täita. ${estDate(TRIAL.to, { case: 'l' })} tahame näha kolme arvu: ületunnid, haiguspäevad ja klientide ooteaeg.” Kristi: „Ütle see tiimile 30 sekundiga.” Mida sa ütled?`,
});
const keep5 = purpose(block('025_p_keep', 'decision', 'blue', 'g_use', {
  title: 'Mida ütled tiimile 30 sekundiga?',
  instruction: 'Arvesta uue infoga (paberil loeb õpetaja uudise ette). Mis on sinu sõnumi tuum?',
  options: [
    { id: 'A', label: 'A · Üks peamine muutus ja mida see tiimile tähendab' },
    { id: 'B', label: 'B · Kogu uus info lühidalt, ilma näideteta' },
    { id: 'C', label: 'C · Mis muutub ja mis jääb samaks' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta oma 30-sekundiline sõnum (3–4 lauset) ja ütle see siis valjusti. Kas sinu ettepanek muutub? Miks?',
  minWords: 40, carry: 'kokkuvõte', carryLabel: 'Mooduli kokkuvõte → moodul 6',
}), 'Õpilane annab otsuse lühidalt ja täpselt edasi — Harno S1 „esile tõsta olulist”.');
const carry5 = purpose(B.planning('025_p_carry', 'Mooduli 5 kokkuvõte → moodul 6.', 'Kirjuta lühidalt ja hoia alles. Mooduli 6 alguses võrdled seda, kuidas sa nüüd allikaid ja arve kasutad.',
  ['Meie meede ja katse aeg', 'Mille järgi mõõdame', 'Minu kõige tugevam argument', 'Mida teen järgmisel sõnavõtul paremini?'], 1), 'Õpilane paneb mooduli kokku: meede, mõõdik ja argument — moodul 6 (andmed ja allikad) algab sellest.');
const analyse5 = stage(purpose(block('025_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnavõtt on parem?',
  instruction: 'Kaks kolleegi rääkisid koosolekul liikumispausidest. Kumb sõnavõtt vastab paremini eksami kriteeriumidele?',
  options: [
    { id: '1', label: '„Me istume kogu aeg ja see on halb. Kõigil valutab selg. Võiks midagi teha, näiteks võimelda või midagi. Ma arvan, et see oleks tore. Aitäh.”' },
    { id: '2', label: '„Tahaksin pakkuda liikumispause. Eelmisel kuul oli seljavalu tõttu haiguslehel kolm kolleegi. Pakun kaks pausi päevas, kell 11 ja 15, viis minutit. See ei maksa midagi. Kahe kuu pärast vaatame, kas haiguspäevi on vähem. Just väikesed harjumused hoiavad tervist.”' },
  ],
  askBackup: false, reasonPrompt: 'Millistele kriteeriumidele vastab sinu valitud sõnavõtt? Mida parandad oma sõnavõtus?', minWords: 20, carry: '',
}), 'Õpilane hindab sõnavõttu eksami kriteeriumide järgi ja parandab enda oma.'), 6, 18, 'Analüüsi ja kontrolli');
const crit5 = criteria('025_p_criteria', [
  { name: 'Ülesehitus', d0: 'Sõnavõtul ei olnud algust ega lõppu.', d1: 'Oli probleem või meede, aga mitte kõik osad.', d2: 'Sissejuhatus, probleem, meede, kulu, mõõdik ja tugev lõpp.' },
  { name: 'Täpsus', d0: 'Arve ei olnud.', d1: 'Üks arv oli, kulu või mõõdik puudus.', d2: 'Kõik arvud, ka uus info, olid õiged ja kulu oli täpne.' },
  { name: 'Küsimus', d0: 'Ma ei vastanud küsimusele.', d1: 'Vastasin üldiselt.', d2: 'Vastasin konkreetselt arvuga või ütlesin, kuidas saan teada.' },
  { name: 'Keel', d0: 'Palju vigu, mis segavad mõistmist.', d1: 'Vead ei sega, sõnajärg osaliselt õige.', d2: 'Tegusõna teisel kohal, teejuhid ja rõhk on õiged, sõnavara on mitmekesine.' },
]);
const desk5 = answersAtHome('025_t_desk', 'Juhatuse küsimused, otsus ja võti', [
  `Juhatuse liikme küsimused (kaart B): „Kui palju see meie firmale kuus maksab — täpselt?” · „Kuidas te ${TRIAL_MONTHS} kuu pärast teate, et see töötas?” · „Miks peaksime aitama just teie tiimi, kui raske on kõigil?”`,
  `Võimalikud vastused: 1) kuu kogukulu meetmega võrreldes praegusega (${money(NOW_COST)}): A ${money(opt('total').A)} (alates aprillist), C ${money(opt('total').C)}, agentuuri töötaja osalise ajaga ${money(AGENCY_RATE * PART_TIME)} + ${OT_NOW - PART_TIME} ületundi = ${money(sum(AGENCY_RATE * PART_TIME, (OT_NOW - PART_TIME) * OT_RATE))}, kombinatsioon — liida osad kokku; täiskohaga agentuuri töötaja ${money(opt('total').B)} on üle Kristi piiri (${money(KRISTI_LIMIT)}). 2) võrdleme ${estDate(TRIAL.to, { case: 'l' })} ületunde, haiguspäevi ja kliendi ooteaega veebruariga. 3) meil on oktoobrist ${VACANT} kohta täitmata, ületunde ja haiguspäevi on palju rohkem kui eelmisel talvel ning klient ootab ${waitText(WAIT.now)}.`,
  `Juhatuse otsus (uudis): katse ${estDate(TRIAL.from)} – ${estDate(TRIAL.to)}; värbamispaus lõpeb; ${estDate(TRIAL.to, { case: 'l' })} esitatakse ületunnid, haiguspäevad ja ooteaeg.`,
  'Paranda ise: 1) Novembris kasvasid ületunnid · 2) Seetõttu on inimesed väsinud · 3) Esiteks on see odavam · 4) Samas ei saa me enne aprilli …',
  'Lünktekst (kodus): 1 võib · 2 Seetõttu · 3 Esiteks · 4 aitab · 5 seevastu · 6 käisid · 7 kellel · 8 piisa · 9 näitavad · 10 Kokkuvõttes · 11 kuid · 12 seda.',
  'Kuulamine (kodus): 1 liiga kaua järjest istumine · 2 see ei korva kaheksat tundi järjest istumist · 3 harjumuste muutmine · 4 küsida töötajatelt, kas nad neid kasutaksid · 5 nädal haiguslehte maksab rohkem kui hea tool.',
]);
const essay5 = purpose(teach(B.examWriting('025_t_essay', 'Kirjutamine: arutlus taimeriga.', 'Kirjuta ilma näidiseta umbes 180 sõna. Pane taimer 45 minuti peale. Abi ei kasuta.', 'arutlus', {
  situation: 'Ajaleht küsib lugejatelt: „Kas neljapäevane töönädal sobiks Eestile?” Kirjuta arutlus.',
  points: ['sinu seisukoht ja teemalause', 'vähemalt kaks argumenti, igaühel näide', 'üks vastuargument ja sinu vastus sellele', 'järeldus, mis ei korda lihtsalt seisukohta'],
  words: [160, 200],
}), 'Harno W2b: arutlus ≈ 180 слов за 45 минут. Оценка по 5 критериям 0–5 (задание, связность, лексика, грамматика, орфография) → из 25. Проверьте: есть ли «teejuhid» в начале абзацев и сильный вывод.'),
'Harno W2b: arutlus taimeriga — sama ülesehitus kui mooduli sõnavõtul, uus teema, ilma näidiseta.');
const speak5 = purpose({ ...B.speaking('025_t_speak', 'Rääkimine: uus teemakaart.',
  'Töökoosolek: räägi 1 minut teemal „Maist algavad liikumispausid”. Faktid: iga päev kell 11 ja 15 viis minutit; osalemine on vabatahtlik; juhid osalevad ise; katse kestab kaks kuud. Mõtle 2 minutit, siis salvesta ühe korraga.',
  ['Mida tehakse?', 'Mida see meile tähendab?', 'Kõige tugevam argument'], [50, 70]) },
'Harno S1 kodus: uus teema, sama vorm — õpetaja paneb hinde 25-st.');
const read5 = purpose(block('025_t_read', 'cloze', 'cream', 'g_read', {
  title: 'Lugemine: vali sobiv sõna või väljend.',
  instruction: 'Loe artiklit. Vali iga lünga jaoks üks neljast variandist. Tee ilma abita, umbes 20 minutit.',
  passageTitle: 'Kas tööandja peaks maksma töötaja spordi eest?',
  passage: [
    'Eestis {*võib|võima|võides|võimalik} tööandja maksta töötaja spordikulude eest kuni 100 eurot kvartalis, ilma et sellelt tuleks makse maksta. {*Seetõttu|Samas|Vastupidi|Kuigi} pakuvad paljud firmad töötajatele spordikaarte ja tervisehüvitist.',
    'Toetajate arvates on see kasulik mõlemale poolele. {*Esiteks|Lõpuks|Vastupidi|Siiski} liiguvad töötajad rohkem ja on harvem haiged. Teiseks {*aitab|aitama|aidates|aitav} hüvitis leida uusi töötajaid, sest kandidaadid võrdlevad pakkumisi.',
    'Kriitikud on {*seevastu|seetõttu|seega|esiteks} ettevaatlikumad. Nende sõnul kasutavad hüvitist peamiselt need, kes {*käisid|käima|käies|käimine} trennis ka varem. Kõige rohkem vajaksid liikumist aga just need, {*kellel|kes|keda|kelle} ei ole aega ega harjumust. Neile ei {*piisa|piisav|piisama|piisates} spordikaardist, vaid on vaja muutust tööpäevas endas.',
    'Uuringud {*näitavad|näitama|näidates|näitav}, et kõige paremini töötab kombinatsioon: raha spordi jaoks ja aeg liikumiseks.',
    '{*Kokkuvõttes|Esiteks|Näiteks|Vastupidi} ei ole spordihüvitis imerohi. See on hea algus, {*kuid|sest|et|kuna} tervist mõjutab rohkem see, kuidas tööpäev on üles ehitatud. Just {*seda|see|selle|sellest} tasub juhtidel meeles pidada.',
    `*${NOTE}*`,
  ].join('\n\n'),
}), 'Mooduli lõpp (R3, uus tekst, 12 lünka, 4 varianti): lugemise hinne 25-st, võrdlus eelmise kaitsega.');
const LISTEN_25 = [
  'Jaan: Tere, siin „Rahakott”. Paljud meist istuvad tööl kaheksa tundi päevas. Stuudios on füsioterapeut Marko Tamm. Tere!',
  'Marko: Tere!',
  'Jaan: Kas istumine on tõesti nii ohtlik, nagu ajakirjades kirjutatakse?',
  'Marko: Ohtlik ei ole istumine ise, vaid see, et me istume liiga kaua järjest. Keha vajab liikumist iga poole tunni või tunni tagant. Isegi kaks minutit kõndimist on parem kui mitte midagi.',
  'Jaan: Paljud ütlevad, et nad käivad õhtul trennis ja see korvab päeva.',
  'Marko: Trenn on kindlasti hea. Aga uuringud näitavad, et üks tund trenni ei korva kaheksat tundi järjest istumist. Olulisem on see, mis toimub tööpäeva sees.',
  'Jaan: Mida saab tööandja teha?',
  'Marko: Kõige odavam lahendus on muuta harjumusi. Näiteks lühikesed koosolekud võib pidada püsti. Telefonikõnesid võib rääkida kõndides. Mõned firmad ostavad tõstetavad lauad, aga laud üksi ei aita, kui keegi seda üles ei tõsta.',
  'Jaan: Kas tõstetavad lauad on siis raha raiskamine?',
  'Marko: Mitte päris. Need aitavad neid, kes juba tahavad rohkem liikuda. Aga ma soovitan enne ostmist küsida töötajatelt, kas nad seda kasutaksid. Muidu seisavad lauad kogu aeg madalal.',
  'Jaan: Kui palju maksab tööandjale seljavalu?',
  'Marko: Seljavalu on üks sagedasemaid haiguslehe põhjusi. Kui töötaja on nädal aega kodus, maksab see firmale rohkem kui hea tool. Seega on ennetamine peaaegu alati odavam kui ravimine.',
  'Jaan: Kas kodus töötamine on istumise mõttes parem või halvem?',
  'Marko: Sageli halvem. Kontoris kõnnid vähemalt koosolekule või kohvi järele. Kodus on köök kolme sammu kaugusel ja paljud ei tõuse tundide kaupa üldse püsti. Seepärast soovitan kodus pidada kõik telefonikõned seistes.',
  'Jaan: Ja viimane soovitus kuulajatele?',
  'Marko: Pange telefoni meeldetuletus: iga tunni järel tõuske püsti. Alguses tundub see naljakas, aga kahe nädala pärast on see harjumus.',
  'Jaan: Aitäh, Marko Tamm!',
];
const listen5 = purpose(B.examListen('025_t_listen', 'Kuulamine: raadio „Rahakott” (5 küsimust).', 'Tee ilma abita. Loe küsimused läbi, kuula intervjuud kaks korda ja vali õige vastus.', 'choice', LISTEN_25, [
  ['Mis on füsioterapeudi sõnul ohtlik?', 'Liiga kaua järjest istumine.', 'Igasugune istumine tööl.', 'Õhtune trenn pärast tööd.'],
  ['Mida ütleb ta õhtuse trenni kohta?', 'See ei korva kaheksat tundi järjest istumist.', 'See korvab kogu tööpäeva.', 'See on väsinud inimesele liiga raske.'],
  ['Mis on tema sõnul kõige odavam lahendus?', 'Harjumuste muutmine.', 'Tõstetavad lauad.', 'Uued toolid.'],
  ['Mida soovitab ta enne laudade ostmist?', 'Küsida töötajatelt, kas nad neid kasutaksid.', 'Osta kõigile korraga.', 'Proovida neid kuu aega tasuta.'],
  ['Miks on ennetamine tema sõnul odavam?', 'Nädal haiguslehte maksab firmale rohkem kui hea tool.', 'Sest ravi on Eestis tasuline.', 'Sest töötajad ei taha arsti juurde minna.'],
], 'g_read', 2), 'Mooduli lõpp (L2, uus intervjuu, kaks korda): kuulamise hinne 25-st, võrdlus eelmise kaitsega.');
const module5 = purpose(B.planning('025_t_module', 'Mooduli 5 lõpp: sinu hinded.', 'Õpetaja paneb igale osale punktid 25-st. Võrdle neid eelmise mooduli kaitsega. Siht on igas osas vähemalt 20 punkti 25-st. Kui saad vähem, aruta vead õpetajaga läbi ja proovi uut ülesannet.',
  ['Lugemine: täna … / 25 (eelmine kaitse … / 25)', 'Kuulamine: täna … / 25 (eelmine kaitse … / 25)', 'Kirjutamine: täna … / 25 (eelmine kaitse … / 25)', 'Rääkimine: täna … / 25 (eelmine kaitse … / 25)', 'Kus läks paremini kui eelmisel korral?', 'Mida proovin uuesti?'], 1), 'Õpilane näeb oma edenemist eksami skaalal.');
const questions5 = purpose(B.planning('025_t_questions', 'Kui õppisid üksi: vasta juhatuse küsimustele.', 'Vasta igale küsimusele 2–3 lausega. Kasuta oma arve.', ['1. „Kui palju see meie firmale kuus maksab — täpselt?”', `2. „Kuidas te ${TRIAL_MONTHS} kuu pärast teate, et see töötas?”`, '3. „Miks peaksime aitama just teie tiimi, kui raske on kõigil?”'], 1), 'Üksi õppija vastab juhatuse küsimustele kirjalikult.');
const vocab5 = vocab('025_t_vocab', 'sõnavõtt, juhatuse koosolek, tutvustama, ettepanek, katse, heaks kiitma, värbamispaus, mõõtma, tulemus, kokkuvõtlikult, veenma, veenev, tugev argument', ['ooteaeg', 'kulu', 'vastuväide']);
const TEACHER_PAGE_5 = {
  goal: 'Защита модуля: Harno S1 — минутное выступление на собрании правления (проблема, мера, стоимость, как измерим, сильнейший аргумент в конце), вопрос члена правления по карточке B, решение правления и 30-секундное сообщение команде; дома W2b рассуждение ≈ 180 слов с таймером 45 минут, новый S1, R3 и L2 на новом материале. Повтор: порядок слов, выделение и связки всего модуля.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи + данные + карточка → заметки 2 мин → выступление + вопрос → новость → 30 секунд. Paranda ise и анализ — дома.',
  hook: 'Без подсказки: «Kui sul on juhatuse ees üks minut, mis on sinu esimene ja viimane lause?»',
  plan: [
    '0–7: Meenuta — проблема, мера, главный аргумент (по памяти, затем полоса).',
    '7–22: Avasta — цель → голосовое Кристи (один раз) → диаграмма февраля → карточка темы (как в Harno S1) → заметки 2 минуты.',
    '22–30: Märka — «Paranda ise»: четыре ошибки порядка слов модуля.',
    '30–42: Harjuta — пробное выступление в паре по заметкам (60 секунд, таймер), исправить одно.',
    '42–72: Kasuta — выступление + вопрос члена правления (карточка B) → запись → новость (решение правления) → 30 секунд команде → полоса модуля.',
    '72–80: Analüüsi — два выступления о паузах для движения по критериям Harno.',
    '80–90: Kontrolli — самооценка. Дома: W2b с таймером, новый S1, R3 и L2 на новом материале (без Abi до сдачи).',
  ],
  sources: `Хорошее выступление: введение («Tahaksin lühidalt tutvustada …»), проблема с числом (сверхурочные ${WINTER[4].ot} против ${WINTER[4].otLast}, ожидание ${waitText(WAIT.now)} против ${waitText(WAIT.last)}), одна мера и её месячная стоимость (${Object.keys(OPTIONS).map((id) => `${id} ${opt('total')[id]} €`).join(', ')} против нынешних ${NOW_COST} €; предел Кристи ${KRISTI_LIMIT} €), как измерим (сверхурочные, больничные, ожидание до/после, ${TRIAL_MONTHS} месяца), сильнейший аргумент в конце. Вопросы члена правления — в ключе; сильные ответы — в заметке у блока. Новость: проба ${estDate(TRIAL.from)}–${estDate(TRIAL.to)} одобрена, пауза найма кончается, ${estDate(TRIAL.to)} — три числа. Все предложения урока 24 остаются защитимыми: A (вакансия) теперь возможна с апреля; B — если в пределе (неполный месяц или комбинация); C — бесплатно. Выбор 30 секунд: A/B/C допустимы, если факты точны (даты, три числа). W2b: позиция, ≥ 2 аргумента с примерами, контраргумент + ответ, вывод; 160–200 слов, 45 минут. Для ведомости: R3 = верные × 25 / 12; L2 = верные × 5; W и S — пять критериев по 0–5 (W: выполнение задачи, связность, лексика, грамматика, орфография; S: выполнение задачи, связность, беглость и понятность, лексика, грамматика). Ключ R3: 1 võib · 2 Seetõttu · 3 Esiteks · 4 aitab · 5 seevastu · 6 käisid · 7 kellel · 8 piisa · 9 näitavad · 10 Kokkuvõttes · 11 kuid · 12 seda. Ключ L2: 1 слишком долго сидеть подряд · 2 тренировка не компенсирует 8 часов · 3 изменить привычки · 4 спросить сотрудников · 5 неделя больничного дороже хорошего стула.`,
  groups: 'Пара: A — выступает, B — член правления с вопросами (карточка B), затем смена (тема отпусков). Один на один: вы — член правления. Группа 3–4: выступающий + член правления + двое оценивают по критериям Harno.',
  errors: [
    'Читает готовый текст — попросите говорить по ключевым словам.',
    '«Seetõttu inimesed on väsinud» — Seetõttu on inimesed väsinud.',
    '«Esiteks see on odavam» — Esiteks on see odavam.',
    'Нет цены или «как измерим» — спросите «Mis see maksab? Kuidas te teate?»',
    'Выходит за 70 секунд — таймер; потренируйте сокращение.',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_25 + '»',
    'Карточка B (вопросы члена правления) — в ключе у «Sõnavõtt ja juhatuse küsimus». Новость — после выступления; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Ülesehitus · Täpsus · Küsimus · Keel. Плюс R, L, W, S из 25 — сравнить с прошлой защитой.',
  ],
};

export const MODULE = {
  continueNumbers: true, // class runs „Vali” and „Otsusta” as one row of stations: task numbers go on (LESSONS_LEARNED 25)
  audioSpeed: 0.87, // tools/listening-audio: TartuNLP reads fast; exam recordings must be calm (as modules 1 and 3)
  id: 'b2v7-module-05',
  course: 'b2v7',
  title: 'Töökoormus ja tervis',
  level: 'B2',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu olukord, allikad ja keel.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L1]: {
    noGames: true, // V7: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Mis on meie probleem?',
    canDo: 'Ma loen andmeid ja artiklit, nimetan probleemi ühe lausega ja põhjendan seda kahe arvuga; panen tegusõna teisele kohale, kui lause algab aja- või põhjusesõnaga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Tiimi andmed, Kristi palve ja artikkel.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista personaliosakonda ja nimeta probleem.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Kristile ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_1,
    discover: [stage(recall1, 1, 7, 'Meenuta'), missed1, stage(goal1, 2, 15, 'Avasta'), otChart1, sickChart1, kristi1, kristiNote1, article1, read1, table1, help1, stage(notice1, 3, 8, 'Märka'), rule1, mine1],
    practice: [stage(calc1, 4, 12, 'Harjuta'), calcHelp1, hr1, twist1, problem1, analyse1, newCase1, newCaseTalk1, carry('021', 'Tunni 22', 'Kirjuta üles ka see, mida personaliosakond ütles.', ['Peamine probleem (A–D)', 'Kaks arvu, mis seda näitavad', 'Mida ütles personaliosakond?', 'Mida pean veel teada saama?']), crit1],
    transfer: [msg1, voice1, vocab1, harjuta('021_t_harjuta', 'sõnajärg: tegusõna teisel kohal'), desk1],
  },
  [L2]: {
    noGames: true,
    title: 'Mida pakume?',
    canDo: 'Ma võrdlen meetmeid hinna ja aja järgi, küsin puuduvat infot ja teen põhjendatud ettepaneku; seon laused sõnadega samas, seevastu, seetõttu, pealegi.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Artikkel, kolm võimalust ja Mari kogemus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta kulud, räägi finantsjuhiga ja paku.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Ettepanek Kristile ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_2,
    discover: [stage(recall2, 1, 7, 'Meenuta'), missed2, stage(goal2, 2, 15, 'Avasta'), cloze2, options2, mari2, pros2, help2, stage(notice2, 3, 8, 'Märka'), rule2, mine2],
    practice: [stage(calc2, 4, 12, 'Harjuta'), calcHelp2, finance2, twist2, offer2, analyse2, newCase2, newCaseTalk2, carry('022', 'Tunni 23', 'Kirjuta üles ka see, mida finantsjuht ütles värbamise ja agentuuri kohta.', ['Minu ettepanek (A–D) ja varuvariant', 'Kuu kogukulu (arvutusest)', 'Mida ütles finantsjuht?', 'Mis muutus uue info tõttu?']), crit2],
    transfer: [mail2, voice2, vocab2, harjuta('022_t_harjuta', 'sidusvahendid ja sõnajärg nende järel'), desk2],
  },
  [L3]: {
    noGames: true,
    title: 'Kuidas vastata vastuväitele?',
    canDo: 'Ma kuulan eksperdi intervjuud, ehitan argumendid tõenditega, kuulan vastuväidet ja vastan sellele; rõhutan tähtsat sõnadega just, mitte … vaid ja sõnajärjega.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Raadiointervjuu ja rõhk lauses.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Argumendid, vestlus Rasmusega ja vastus.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus Rasmusele ja häälsõnum.' },
    },
    teacherPage: TEACHER_PAGE_3,
    discover: [stage(recall3, 1, 7, 'Meenuta'), missed3, stage(goal3, 2, 15, 'Avasta'), radio3, stage(notice3, 3, 8, 'Märka'), rule3, mine3],
    practice: [stage(args3, 4, 12, 'Harjuta'), argsHelp3, rasmus3, twist3, answer3, analyse3, newCase3, newCaseTalk3, carry('023', 'Tunni 24', 'Kirjuta üles ka Rasmuse vastuväide ja see, mis tingimusel ta oleks nõus.', ['Minu ettepanek pärast vestlust', 'Rasmuse kõige tugevam vastuväide ja tema tingimus', 'Minu vastus (üks arv)', 'Mida näitas uus info?']), crit3],
    transfer: [reply3, voice3, vocab3, harjuta('023_t_harjuta', 'rõhk: just, mitte … vaid, tähtis info lause lõpus'), desk3],
  },
  [L4]: {
    noGames: true,
    title: 'Mis on kõige tugevam argument?',
    canDo: 'Ma tunnen ära arutluse osad, panen argumendid järjekorda, küsin, mida kuulajad tahavad, ja valin peamise argumendi; seon laused teejuhtide ja viitesõnadega.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi palve ja arutluse ülesehitus.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Seo laused, räägi Kristiga ja vali argument.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnavõtu mustand ja proovimise salvestus.' },
    },
    teacherPage: TEACHER_PAGE_4,
    discover: [stage(recall4, 1, 7, 'Meenuta'), missed4, stage(goal4, 2, 15, 'Avasta'), kristi4, model4, parts4, help4, stage(notice4, 3, 8, 'Märka'), rule4, mine4],
    practice: [stage(link4, 4, 12, 'Harjuta'), plan4, kristiTalk4, twist4, main4, analyse4, newCase4, newCaseTalk4, carry('024', 'Tunni 25', 'Kirjuta üles ka see, mida Kristi juhatuse ja oma toetuse kohta ütles.', ['Minu meede ja kulu kuus', 'Peamine argument (A–C)', 'Mida Kristi ütles (juhatus, piir)?', 'Kuidas mõõdame tulemust?']), crit4],
    transfer: [note4, voice4, vocab4, harjuta('024_t_harjuta', 'teejuhid ja viitesõnad'), desk4],
  },
  [L5]: {
    noGames: true,
    title: 'Kaitse: sõnavõtt juhatuse koosolekul',
    canDo: 'Ma räägin juhatuse koosolekul ühe minuti: probleem, meede, kulu, mõõdik ja tugev lõpp; vastan küsimusele ja kirjutan arutluse taimeriga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi sõnum, andmed ja teemakaart.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Sõnavõtt, juhatuse küsimus ja otsus.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Arutlus taimeriga, uus sõnavõtt, lugemine ja kuulamine.' },
    },
    teacherPage: TEACHER_PAGE_5,
    discover: [stage(recall5, 1, 7, 'Meenuta'), missed5, stage(goal5, 2, 15, 'Avasta'), kristi5, stats5, card5, plan5, help5, stage(notice5, 3, 8, 'Märka'), rule5],
    practice: [try5, talk5, talkRec5, twist5, keep5, analyse5, carry5, crit5],
    transfer: [speak5, read5, listen5, essay5, module5, questions5, vocab5, harjuta('025_t_harjuta', 'kogu mooduli sõnajärg, rõhk ja sidusvahendid'), desk5],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '021_p_calc': [
    `Ületunnid × ${OT_RATE} €: ${COST_ROWS.map((r) => `${r.branch} ${r.ot} × ${OT_RATE} = ${r.otCost}`).join('; ')}.`,
    `Haiguspäevad × ${SICK_COST} € (artikkel): ${COST_ROWS.map((r) => `${r.branch} ${r.sick} × ${SICK_COST} = ${r.sickCost}`).join('; ')}. Kokku kuus ${COST_ROWS.map((r) => `${r.branch} ${r.total}`).join(', ')} € — peaaegu sama palju, kui firma „säästab” kahe vaba koha pealt (${VACANT * SALARY} €).`,
  ],
  '022_p_calc': [
    `Alles = ${OT_NOW} − vähem: ${OPT_ROWS.map((r) => `${r.branch} ${OT_NOW} − ${r.less} = ${r.left}`).join('; ')} (alla nulli ei lähe).`,
    `Kuu kokku = kulu + alles × ${OT_RATE}: ${OPT_ROWS.map((r) => `${r.branch} ${r.cost} + ${r.left} × ${OT_RATE} = ${r.total}`).join('; ')}. Praegu ${OT_NOW} × ${OT_RATE} = ${NOW_COST}.`,
  ],
};

// on paper there is no „Abi 1/3” button: every help block of V7 prints its steps in small type under the task
for (const lesson of Object.values(LESSONS)) {
  for (const phase of ['discover', 'practice', 'transfer']) (lesson[phase] || []).forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
}
