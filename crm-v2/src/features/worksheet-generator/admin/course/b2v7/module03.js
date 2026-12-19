// „B2 V7 pilot · B1 → B2” module 3 „Asutuse vastus” (5 lessons, methodology V7 — docs/V7_LESSON_PLAYBOOK.md,
// course map docs/V7_B2_COURSE_MAP.md row 3). Form: ONE MINI-STORY (map §6). The learner works as a customer-service
// agent at the (invented) energy retailer „Selge Energia”. After a client's complaint the language authority sent the
// company a letter: customer-facing staff need Estonian B2, the employer must send an action plan. Rumours spread in the
// team. The learner is the hero: turns the impersonal letter into „who must do what by when”, plans his/her own exam,
// asks the employer for support, works out whom the rule concerns and finally explains it to colleagues (S1) and writes
// to the head of department (W1).
// 11 Kuulujutt või reegel? → 12 Millisele eksamile? → 13 Mida peab tööandja? → 14 Keda nõue puudutab? →
// 15 Kaitse: mida asutus nõuab (Harno S1 + W1).
// Grammar axis of the module: the impersonal voice in all tenses (tehakse · tehti · on/oli tehtud · tehtaks / oleks
// tehtud, and the negations); the action of the module („täpsusta reeglit ja kohustust”) is exactly the step from the
// impersonal rule to a person: who must do it.
// Harno B2 formats in lessons 1–4: R2b (011, 014: short answers 1–3 words), R4 (012: sentence bank, one extra),
// L3 (013: a 3–4 min interview, 10 gapped sentences). Module end (015 at home): W1, S1, R4, L3 — four marks out of 25.
// Everything (the authority's letter, rules, dates, exam terms, the company) is invented or simplified learning material,
// not legal advice; the authority is called „Keeleamet” as in real life, every source carries the note NOTE.
//
// Cast (voices TartuNLP Neurokõne): Kristi — team lead (vesta), Rasmus — colleague, sceptic (albert), Mari — classmate
// from B1, now works in a pharmacy (mari), Jaan — radio host (meelis, listening-audio), Liina — friend (liivika, only
// mentioned at home). One-off: Jelena, Sergei, Olga — colleagues (no voice), the authority's adviser, the exam-centre
// clerk (card B), Marika Lepp — head of department (letters only), the labour-law adviser Anne Kuusk (radio, voice by
// listening-audio).
//
// Five lessons' links (PLAYBOOK step 1):
// | Tund | Input from the previous lesson | Where the learner creates the fact | Closed info (card B / news) | Output to the next | Used in the next |
// | 011 | module 2 („what did you ask the employer?”) or 011_d_nolesson | 011_d_table (rumour → letter → whose duty), 011_p_who | adviser (card B): no fine/dismissal for the worker, plan contents, exam free, 3 months extra; news: HR wants the exam choice by 5.02, the company pays one course | 011_p_first + carry (first step, deadlines) | 012_d_recall |
// | 012 | first step, deadlines | 012_p_calc (registration / result vs 30.09), 012_p_plan | exam centre (card B): 3 seats left in Tallinn in March, Tartu/Narva free, speaking on day 2, no-show = next exam 40 €; news: 20.03 work campaign | 012_p_plan + carry (exam date / decision date) | 013_d_recall, 013_p_calc |
// | 013 | exam plan | 013_p_calc (course hours vs 150 h), 013_p_ask | Kristi (card B): Tue+Thu late shifts, swap only Thu, exam day off if told 2 weeks ahead, study in work time only via a letter to Marika Lepp; news: course paid only for an exam before 30.06 | 013_p_ask + carry (my request) | 014_d_recall, 015_t_letter |
// | 014 | my request | 014_p_team (who needs what) | HR (card B): documents of Rasmus, Olga, Sergei, Jelena; news: Olga to cover the phone 1.03–31.05 | 014_p_olga + carry (team overview, advice) | 015_d_recall, 015_d_plan |
// | 015 | team overview, advice, own plan | 015_p_talk (S1 1 min), 015_t_letter (W1) | Rasmus's questions (card B); news: the authority's answer (temporary cover ≤ 3 months allowed, September exam → certificate by 31.10) | — (module end) | module 4 |
// Branches: 011 A/B/C/D (exam now / course first / ask the employer / check the rule) all reach 012 (everybody plans
// dates; D keeps „when must I decide”). 012 A/B/C/D (March Tallinn / March Tartu-Narva / May / not yet) all reach 013
// (013 calc has both exam dates; D uses the May column as „latest possible”). 013 A/B/C/D (evening course / Saturday
// course / study in work time / self-study) all reach 014 and the letter of 015 (D asks only for the exam day off).
// 014 A/B/C (Olga covers + exam / Olga does not cover / ask the authority) — 015 news answers the question, every advice
// stays defensible. A missed lesson has its own example (NNN_d_nolesson).
import { B, teach } from '../blocks.js';
import { sum, days, estDate, branchTable, byBranch } from '../v7Keys.js';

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
const NOTE = 'Õppenäide: kiri, firma, reeglid ja kuupäevad on välja mõeldud või lihtsustatud, see ei ole õigusnõu.';

// ==== the case: one source of dates and numbers for all five lessons (PLAYBOOK step 1.5) =============================
const COMPANY = 'Selge Energia';
const COMPLAINT = '2026-12-03';
const CHECK = '2026-12-15';
const LETTER = '2027-01-11'; // Monday: the authority's letter arrives
const PLAN_DAYS = 30;
const PLAN_DUE = '2027-02-10'; // the employer's action plan
const LEVEL_DUE = '2027-09-30'; // the certificates
if (days(LETTER, PLAN_DUE) !== PLAN_DAYS) throw new Error('module03: the plan deadline is not 30 days after the letter');
const TEAM = { all: 12, missing: 4, talked: 6, exempt: 2 }; // 12 agents, 4 without a certificate (the letter), 2 with Estonian schooling
const HR_DUE = '2027-02-05'; // news 011: HR wants to know the exam by Friday 5.02 (the team meeting of 015)
const EXTRA_MONTHS = 3; // adviser (card B 011): extra time if the worker is registered for a new exam
// lesson days of the story (all Wednesdays; 015 is the meeting on Friday)
const DAY = { 11: '2027-01-13', 12: '2027-01-20', 13: '2027-01-27', 14: '2027-02-03', 15: HR_DUE };
// the exams (012): registration closes 30 days before, results within 30 days
const REG_BEFORE = 30;
const RESULT_DAYS = 30;
const EXAMS = [
  { id: 'M', label: '20. märts', date: '2027-03-20' },
  { id: 'K', label: '22. mai', date: '2027-05-22' },
  { id: 'S', label: '18. september', date: '2027-09-18' },
];
const isoMinus = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
const isoPlus = (iso, n) => isoMinus(iso, -n);
const EXAM_ROWS = branchTable(Object.fromEntries(EXAMS.map((e) => [e.id, e])), null, (e) => ({
  toReg: days(DAY[12], isoMinus(e.date, REG_BEFORE)),
  toDue: days(e.date, LEVEL_DUE),
  inTime: days(isoPlus(e.date, RESULT_DAYS), LEVEL_DUE) >= 0 ? 1 : 0,
}));
const examBy = (id) => EXAMS.find((e) => e.id === id);
const regClose = (id) => isoMinus(examBy(id).date, REG_BEFORE);
const resultBy = (id) => isoPlus(examBy(id).date, RESULT_DAYS);
if (byBranch(EXAM_ROWS, 'inTime').S !== 0 || byBranch(EXAM_ROWS, 'inTime').K !== 1) throw new Error('module03: the September exam must be too late, May in time');
const NO_SHOW = 40; // card B 012: the next exam costs 40 € after a no-show without reason
const SEATS_LEFT = 3; // card B 012: seats left in Tallinn in March
// the courses (013): the company pays one; hours before the exam; 150 h from B1 to B2 (radio, 013)
const HOURS_GOAL = 150;
const COURSES = [
  { id: 'A', label: 'õhtukursus', start: '2027-02-02', perWeek: 3, when: 'teisipäeviti ja neljapäeviti kell 17.30–19.00' },
  { id: 'B', label: 'laupäevakursus', start: '2027-02-06', perWeek: 3.5, when: 'laupäeviti kell 10.00–13.30' },
];
const COURSE_PRICE = 320;
const SHORT_13 = { M: 'Märts', K: 'Mai', A: 'õhtu', B: 'laup.' };
const VARIANTS_13 = Object.fromEntries(['M', 'K'].flatMap((e) => COURSES.map((c) => [`${SHORT_13[e]} · ${SHORT_13[c.id]}`, { exam: examBy(e), course: c }])));
const HOURS_ROWS = branchTable(VARIANTS_13, null, ({ exam, course }) => {
  const weeks = Math.ceil(days(course.start, exam.date) / 7); // sessions strictly before the exam day
  return { perWeek: course.perWeek, weeks, course: sum(weeks * course.perWeek), self: sum(HOURS_GOAL, -weeks * course.perWeek) };
});
if (byBranch(HOURS_ROWS, 'course')['Märts · õhtu'] !== 21 || byBranch(HOURS_ROWS, 'course')['Mai · laup.'] !== 52.5) throw new Error('module03: course hours changed — fix the texts');
const STUDY_IN_WORK = 2; // card B 013: Kristi cannot promise 2 h a week in work time — only the head of department
const NOTICE_WEEKS = 2; // card B 013: the exam day is a paid day off if the date is told 2 weeks ahead
const PAID_UNTIL = '2027-06-30'; // news 013: the company pays the course only for an exam before 30.06
const BOSS = 'Marika Lepp';
// the team (014): what the HR card says; levels from the authority's Q&A
const COLLEAGUES = [
  { id: 'Rasmus', job: 'telefon', doc: 'gümnaasium eesti õppekeelega (2005)', need: 'ei pea keeletunnistust esitama, esitab lõputunnistuse' },
  { id: 'Olga', job: 'arveldus, kliendiga ei suhtle', doc: 'B1 tunnistus (2019)', need: 'B1 — nõue täidetud' },
  { id: 'Sergei', job: 'telefon', doc: 'B1 tunnistus (2021)', need: 'B2 — vajab eksamit' },
  { id: 'Jelena', job: 'telefon ja vestlusaken', doc: 'kõrgharidus vene keeles, tunnistust ei ole', need: 'B2 — vajab eksamit' },
];
const COVER = { from: '2027-03-01', to: '2027-05-31' }; // news 014: Olga covers the phone
const COVER_LIMIT = 3; // the authority's answer (news 015): temporary cover up to 3 months
const SEPT_DUE = '2027-10-31'; // news 015: September registrants bring the certificate by 31.10
const COMPLAINTS_15 = [
  { label: 'Tunnistus olemas', value: 6 },
  { label: 'Haridus eesti keeles', value: TEAM.exempt },
  { label: 'Vajab B2 eksamit', value: TEAM.missing },
];
if (sum(COMPLAINTS_15.map((r) => r.value)) !== TEAM.all) throw new Error('module03: the team chart must add up to 12');

// ==== LESSON 11 „Kuulujutt või reegel?” — read the letter, sort rumours, call the adviser; final: the first step =======
const L1 = 'b2v7-011';
const MARI_11 = 'Tere! Kuulsin, et teil käis keelekontroll. Meie apteegis tehti sama kontroll eelmisel aastal. Alguses kardeti väga, aga keegi ei kaotanud tööd. Tööandjalt nõuti plaani: kes läheb kursusele ja millal tehakse eksam. Minu soovitus: loe kiri hoolega läbi ja kirjuta üles, kes peab mida tegema. Kui midagi jääb segaseks, helista Keeleametisse. Seal nõustatakse tasuta.';
const LETTER_11 = [
  '**Teema:** Järelevalve tulemus ja edasised nõuded',
  `Lugupeetud ${COMPANY} AS!`,
  `${estDate(COMPLAINT, { case: 'l' })} 2026 esitati Keeleametile kaebus: klienti ei teenindatud telefonil eesti keeles. ${estDate(CHECK, { case: 'l' })} tehti Teie klienditeeninduses kontroll. Kontrolli käigus vesteldi kuue töötajaga ja vaadati läbi kaheteistkümne töötaja dokumendid. Tuvastati, et neljal töötajal kaheteistkümnest puudub nõutava taseme tunnistus.`,
  'Kliendiga suhtleva teenindaja ametikohal on nõutav eesti keele B2-tase. Nõude täitmise eest vastutab tööandja.',
  `Seetõttu palutakse Teil esitada hiljemalt **${estDate(PLAN_DUE, { case: 'ks' })}** tegevuskava. Tegevuskavas märgitakse iga töötaja kohta, kuidas ja millal tema keeleoskus nõutavale tasemele viiakse. Tunnistused tuleb esitada hiljemalt **${estDate(LEVEL_DUE, { case: 'ks' })}**.`,
  'Kuni selle ajani võib töötaja tööd jätkata, kui klient saab soovi korral teeninduse eesti keeles. Kui tegevuskava ei esitata või nõudeid ei täideta, võidakse tööandjale teha ettekirjutus.',
  'Lisateavet antakse Keeleameti nõustamistelefonil tööpäeviti kella 9–16.',
  'Lugupidamisega', 'Keeleameti järelevalveosakond',
];
const recall1 = purpose(teach(B.planning('011_d_recall', 'Mida sa tööandjalt palusid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust mooduli 2 ribaga „Minu otsus”. Siis räägi paarilisele minut: mida palusid ja millega see lõppes.', ['Mida palusin?', 'Millega see lõppes?'], 1),
'Один на один: ученик рассказывает минуту, что он просил у работодателя в модуле 2 (график) и чем кончилось. Нет модуля 2 — любой свой случай (выходной, курс, отпуск). Сегодня снова речь о работодателе — но теперь требует учреждение.'),
'Õpilane toob tundi oma kogemuse tööandjaga — täna tuleb nõue asutuselt ja ta peab selgitama, kes mida tegema peab.');
const missed1 = missed('011', 10, 'Moodulis 2 pidas tiim tööaja üle läbirääkimisi. Kui see jäi vahele, räägi oma kogemusest. Näide: „Palusin juhilt üht vaba reedet kuus. Ta lubas, kui kolleeg mind asendab.” Tänane tund algab uue juhtumiga, eelmist moodulit pole vaja.');
const goal1 = block('011_d_goal', 'text', 'white', '', {
  heading: 'Kas meid vallandatakse?',
  text: `Sa töötad klienditeenindajana firmas „${COMPANY}”. Esmaspäeval, **${estDate(LETTER, { case: 'l' })}**, sai firma Keeleametilt kirja. Tiimi vestluses levivad kuulujutud. Selgita välja, **mida asutus tegelikult nõuab, kellelt ja mis kuupäevaks**. Loe kõigepealt kolleegide sõnumeid, siis kuula Marit ja loe kirja.`,
});
const team1 = block('011_d_team', 'chat', 'white', 'g_read', {
  title: 'Tiimi vestlus (esmaspäev).', app: 'Töö', me: 'me',
  people: [{ id: 'r', name: 'Rasmus', initials: 'R' }, { id: 'j', name: 'Jelena', initials: 'J' }, { id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [
    { from: 'r', text: 'Kuulsite? Keeleamet kontrollis meid. Kõik, kellel pole B2 tunnistust, vallandatakse 1. märtsil!', time: '11.01 10:12' },
    { from: 'j', text: 'Ja eksam maksab 200 eurot. Mina seda maksta ei jaksa.', time: '11.01 10:15' },
    { from: 'r', text: 'Trahvi peab ka igaüks ise maksma. Nii mulle öeldi.', time: '11.01 10:16' },
    { from: 'k', text: 'Rahu! Kiri on minu postkastis, saadan selle kõigile. Lugege ise läbi.', time: '11.01 10:30' },
  ],
}, 'half');
const mari1 = block('011_d_mari', 'chat', 'white', 'g_read', {
  title: 'Mari saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kuulad üks kord, nagu eksamil. Mis juhtus Mari apteegis? Mida ta sulle soovitab?',
  people: [{ id: 'm', name: 'Mari', initials: 'M' }],
  messages: [{ from: 'm', text: '', time: '19:40', audio: voice(L1, 'mari-11.mp3', 27), transcript: MARI_11 }],
}, 'half');
const letter1 = block('011_d_letter', 'text', 'white', '', {
  heading: `Keeleameti kiri, ${estDate(LETTER)} 2027`,
  text: [...LETTER_11, `*${NOTE}*`].join('\n\n'),
});
const read1 = purpose(teach(B.table('011_d_read', 'Vasta lühidalt.', 'Loe kirja. Vasta igale küsimusele 1–3 sõnaga.', 'Küsimus, Vastus', [
  '1. Millal esitati kaebus? | [3. detsembril/3. detsember/3.12/3.12.2026]',
  '2. Mis keeles klienti ei teenindatud? | [eesti keeles/eesti]',
  '3. Mitme töötajaga vesteldi? | [kuuega/kuue töötajaga/6/kuus]',
  '4. Mitmel töötajal puudub tunnistus? | [neljal/4/neli/neljal töötajal]',
  '5. Milline tase on nõutav? | [B2/B2-tase/B2 tase]',
  '6. Kes vastutab nõude täitmise eest? | [tööandja/tööandja vastutab]',
  '7. Mis tuleb esitada 10. veebruariks? | [tegevuskava]',
  '8. Mis võidakse tööandjale teha? | [ettekirjutus/ettekirjutuse/ettekirjutust]',
]), 'Один на один: ученик отвечает сам 6–7 минут; потом сверьте и спросите про вопрос 6: «Kes vastutab — tööandja või töötaja?» Это ключ ко всему уроку.'),
'Harno R2b: lühivastused ametlikule kirjale — õpilane leiab faktid, millega kontrollib kuulujutte.');
const table1 = purpose(teach(B.planning('011_d_table', 'Kuulujutt või reegel?',
  'Arutage paaris või õpetajaga iga sõnumit: mida ütleb kiri ja kelle kohustus see on? Siis kirjuta: õige, vale või kirjas ei ole.',
  ['Rasmus: „vallandatakse 1. märtsil” — mida ütleb kiri?', 'Jelena: „eksam maksab 200 eurot” — mida ütleb kiri?', 'Rasmus: „trahvi maksab igaüks ise” — mida ütleb kiri?', 'Mida soovitas Mari? Mida pean veel küsima?'], 2),
'Один на один: обсуждаете вы. Сильный ответ: увольнение — в письме нет (до 30.09 можно работать, если клиент получает обслуживание на эстонском); цена экзамена — в письме нет, надо спросить; штраф — письмо говорит об «ettekirjutus» работодателю, не работнику. Принимайте «kirjas ei ole, küsin» — это и есть уточнение правила.'),
'Õpilane eristab kuulujuttu ja reeglit ning leiab, kelle kohustus on mis — see on mooduli põhioskus.');
const help1 = help('011_d_help', [
  'Otsi kirjast sõnu „vallandama”, „trahv”, „hind”. Kui neid ei ole, on vastus „kirjas ei ole”.',
  'Kes vastutab? Vaata lauset „Nõude täitmise eest vastutab …”.',
  'Rasmus räägib töötajast. Lõik „Kuni selle ajani …” räägib tööandjast. Kas see on sama?',
]);
const notice1 = block('011_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Inspektor **tegi** kontrolli 15. detsembril. — Kontroll **tehti** 15. detsembril.',
    '2) Teenindaja **ei teenindanud** klienti eesti keeles. — Klienti **ei teenindatud** eesti keeles.',
    '3) Keeleamet **palub** tegevuskava. — Tegevuskava **palutakse** esitada.',
    'Kes tegi kontrolli? Kas paremalt lauselt saab seda teada? Kumb lause sobib ametlikku kirja ja miks?',
  ].join('\n'),
}, 'half');
const rule1 = block('011_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Umbisikuline tegumood:** tegija ei ole tähtis või teda ei nimetata. Olevik: teenindat**akse**, teh**akse**, palut**akse**. Lihtminevik: teenindat**i**, teh**ti**, palut**i**.',
    'Eitus: **ei teenindata** (olevik), **ei teenindatud** (minevik).',
    'Sihitis: **Kontroll tehti** (tervik → nimetav). **Tunnistust ei esitatud** (eitus → osastav).',
    'Vene keeles: *проверку провели · клиента не обслужили · просят представить*',
  ],
}, 'half');
const mine1 = purpose(B.planning('011_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma töökoha kohta umbisikulises tegumoes: mida tehakse, mida eelmisel nädalal tehti ja mida ei tehtud.',
  ['Meie firmas …', 'Eelmisel nädalal …', 'Kontrolli ajal ei …'], 1),
'Õpilane kasutab umbisikulist tegumoodi kohe oma töö kohta — need laused lähevad kõnesse.');
const who1 = purpose(teach(B.table('011_p_who', 'Kes peab seda tegema?', 'Kiri ütleb, mida tehakse, aga mitte alati, kes teeb. Kirjuta iga lause kõrvale, kes peab seda tegema.', 'Kirja lause, Kes teeb?', [
  'Tegevuskava palutakse esitada 10. veebruariks. | [tööandja/firma/Selge Energia]',
  'Tegevuskavas märgitakse iga töötaja kohta, kuidas keeleoskus nõutavale tasemele viiakse. | [tööandja/firma/Selge Energia]',
  'Keeleoskus viiakse nõutavale tasemele. | [töötaja/töötajad/mina/töötaja ja tööandja]',
  'Klient saab soovi korral teeninduse eesti keeles. | [tööandja/firma/kolleeg/teenindaja]',
  'Ettekirjutus võidakse teha. | [Keeleamet]',
  'Lisateavet antakse nõustamistelefonil. | [Keeleamet/nõustaja]',
]), 'Один на один: пусть ученик сам решит; в строке 3 спорно (учит язык работник, план и условия — работодатель) — принимайте оба, если обоснованы. Это подготовка к звонку: что неясно — спросить у консультанта.'),
'Õpilane muudab umbisikulise reegli inimese kohustuseks — sellega valmistub ta kõneks nõustajaga.');
const whoHelp1 = help('011_p_whohelp', ['Kellele kiri on saadetud? See, kellele öeldakse „Teil”, peab tegema.', 'Kes saab teha ettekirjutuse? Ainult asutus.', 'Kes õpib keelt? Kes maksab ja planeerib? Need võivad olla eri inimesed.']);
const call1 = stage(purpose(teach(block('011_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista Keeleameti nõustamistelefonile.',
  instruction: 'Õpetaja annab ühele teist nõustaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on nõustaja õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled klienditeenindaja, kellel ei ole B2 tunnistust. **Sinu eesmärk:** saada teada, mis juhtub sinuga, mitte ainult firmaga. Mõtle ise välja vähemalt neli küsimust: kas sind võidakse trahvida või vallandada, mida tegevuskavas sinu kohta kirjutatakse, kas eksam maksab ja mis saab, kui eksam ei õnnestu. Kirjuta vastused üles.\n\n**Rollivahetus:** nüüd oled sina nõustaja. Helistab kohviku omanik, kelle ettekirjutuse tähtaeg möödus eile. Sinu kaart: tähtaega võidakse pikendada üks kord, kui omanik saadab kirjaliku taotluse koos põhjusega. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled Keeleameti nõustaja. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Töötajat ei trahvita: nõude eest vastutab tööandja. Keeleamet ei nõua kedagi vallandada; tööandja võib anda töötajale ajutiselt töö, kus kliendiga ei suhelda. Tegevuskavas märgitakse iga töötaja kohta kursus või iseõpe ja eksami kuupäev — eksamile registreerimine on hea samm. Riigi tasemeeksam on tasuta. Kui eksam ei õnnestu, võib seda korrata. Kui tööandja teatab sellest enne ${estDate(LEVEL_DUE, { case: 't' })} ja töötaja on uuele eksamile registreeritud, antakse tavaliselt kuni **${EXTRA_MONTHS} kuud** lisaaega.\n\n**Rollivahetus:** nüüd oled sina kohviku omanik. Keeleamet tegi sulle ettekirjutuse, tähtaeg möödus eile. Küsi, mida sa nüüd teha saad.`,
  foundPrompt: 'Klienditeenindaja: mida sa nõustajalt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe nõustaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — консультант по карточке B (в ключе). Факты — только на вопрос; если ученик не спросил «а если экзамен не сдам?», спросите в конце «Kas tahate veel midagi teada?».'),
'Infolünk: kõige olulisem fakt töötaja jaoks (trahvi ei ole, kordamine on võimalik) selgub ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist1 = block('011_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet nõustajaga.',
  from: 'Personaliosakond',
  text: `„Kõik, kellel ei ole B2 tunnistust: palun teatage **${estDate(HR_DUE, { case: 'ks' })}**, millisele eksamile registreerute. Firma maksab ühe keelekursuse. Kellelt teadet ei tule, sellega räägib osakonnajuhataja eraldi.” Kas sinu esimene samm muutub? Kumb tähtaeg on varasem: firma oma või Keeleameti oma?`,
});
const first1 = purpose(block('011_p_first', 'decision', 'blue', 'g_use', {
  title: 'Minu esimene samm.',
  instruction: 'Arvesta nõustaja vastustega ja uue infoga (paberil loeb õpetaja uudise ette). Mida teed kõigepealt?',
  options: [
    { id: 'A', label: 'A · Registreerun kohe järgmisele eksamile' },
    { id: 'B', label: 'B · Lähen enne kursusele ja registreerun hilisemale eksamile' },
    { id: 'C', label: 'C · Küsin enne tööandjalt, millise kursuse ja aja ta annab, siis otsustan' },
    { id: 'D', label: 'D · Kontrollin enne, kas minu ametikohal on B2 üldse nõutav' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mida teed esimesena ja miks, kes peab mida tegema (sina, tööandja, Keeleamet), millised tähtajad sa tead ja mida pead veel küsima.',
  minWords: 50, carry: 'esimene samm', carryLabel: 'Minu esimene samm → tund 12',
}), 'Õpilane valib esimese sammu faktide põhjal; iga põhjendatud variant on lubatud.');
const analyse1 = stage(purpose(block('011_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb vastus on täpsem?',
  instruction: 'Kolleeg küsib vestlusaknas, mida tähendab uus parkimiskord. Kumb vastus aitab teda paremini?',
  options: [
    { id: '1', label: '„Mingi uus reegel tuli, autod tuleb vist kuskile mujale panna. Ma täpselt ei tea, aga midagi muutub.”' },
    { id: '2', label: '„Alates 1. märtsist pargitakse maja ees ainult loaga. Luba taotleb iga töötaja ise personaliosakonnast 20. veebruariks. Ilma loata autod võidakse ära vedada.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb teise vastuse täpseks (kes, mida, mis kuupäevaks)? Kirjuta Keeleameti kirja kohta üks sama täpne lause.', minWords: 20, carry: '',
}), 'Õpilane näeb täpse selgituse osi (kes, mida, millal) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase1 = block('011_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: naabri kiri linnalt', text: 'Sinu naaber Tiina sai linnalt kirja: „Alates **1. aprillist** lukustatakse maja prügikonteinerid. Võtmed väljastatakse korteriühistule. Kui nõuet ei täideta, võidakse ühistule määrata trahv.” Tiina on mures: „Kas iga elanik peab nüüd luku ostma ja trahvi maksma?”' }, 'half');
const newCaseTalk1 = purpose({ ...B.speaking('011_p_newcase_talk', 'Selgita Tiinale.',
  'Räägi 2 minutit, ilma paberita: kes peab mida tegema, mis kuupäevaks ja kes võib trahvi saada. Kui midagi kirjas ei ole, ütle, keda Tiina peaks küsima.',
  ['Kes peab tegema?', 'Mis kuupäevaks?', 'Keda trahvitakse?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine asutus ja teine reegel, sama oskus — umbisikulisest reeglist inimese kohustus.');
const crit1 = criteria('011_p_criteria', [
  { name: 'Täpsus', d0: 'Ma ei eristanud kuulujuttu ja kirja.', d1: 'Kontrollisin ühte või kaht kuulujuttu kirja järgi.', d2: 'Iga kuulujutu kohta tean, mida kiri ütleb või mida pean küsima.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud nõustaja ega uue infoga.', d1: 'Märkasin uut infot, aga ei seostanud seda tähtaegadega.', d2: 'Arvestasin uut infot ja Keeleameti tähtaega ning põhjendasin oma esimest sammu.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud nõustajalt midagi.', d1: 'Küsisin, aga ainult firma kohta.', d2: 'Küsisin, mis juhtub minuga: trahv, töö, eksam ja kordamine.' },
  { name: 'Keel', d0: 'Umbisikulisi vorme ei olnud või need olid valed.', d1: 'Osa vorme on õiged.', d2: 'Kasutasin õigesti olevikku ja lihtminevikku, ka eituses (ei teenindatud).' },
]);
const desk1 = answersAtHome('011_t_desk', 'Nõustaja vastused, uudis ja võti', [
  `Nõustaja (kaart B): töötajat ei trahvita, vastutab tööandja. Keeleamet ei nõua vallandamist; ajutiselt võib anda töö, kus kliendiga ei suhelda. Tegevuskavas: kursus või iseõpe ja eksami kuupäev. Tasemeeksam on tasuta. Kui eksam ei õnnestu, tööandja teatab sellest enne ${estDate(LEVEL_DUE, { case: 't' })} ja töötaja on uuele eksamile registreeritud, antakse tavaliselt kuni ${EXTRA_MONTHS} kuud lisaaega.`,
  `Uudis (personaliosakond): eksamivalik tuleb teatada ${estDate(HR_DUE, { case: 'ks' })} — see on varem kui tegevuskava tähtaeg (${estDate(PLAN_DUE)}). Firma maksab ühe kursuse.`,
  'Lühivastused: 1 3. detsembril · 2 eesti keeles · 3 kuuega · 4 neljal · 5 B2 · 6 tööandja · 7 tegevuskava · 8 ettekirjutus.',
  'Kes teeb? tööandja · tööandja · töötaja (koos tööandjaga) · tööandja · Keeleamet · Keeleamet.',
]);
const chatFix1 = purpose(B.writing('011_t_chat', 'Sõnum tiimi vestlusesse.',
  'Kolleegid on ikka mures. Kirjuta tiimi vestlusesse 4–6 lauset: mida kiri tegelikult ütleb, kes mida tegema peab ja mis kuupäevaks. Ole rahulik ja viisakas.',
  [4, 6], ['kirjas on', 'tööandja', 'hiljemalt'], 2), 'Õpilane parandab kuulujutud kirjalikult — täpselt, rahulikult ja umbisikulise reegli põhjal.');
const voice1 = purpose({ ...B.speaking('011_t_voice', 'Häälsõnum Marile.',
  'Mari küsib: „Noh, mida kirjas siis oli?” Salvesta 60–90-sekundiline vastus: mis juhtus, mida nõutakse ja mida sa esimesena teed.',
  ['Mis juhtus?', 'Mida nõutakse ja kellelt?', 'Mida ma teen?'], [60, 90], 'Meil tehti … · Tööandjalt nõutakse … · Ma kavatsen …') },
'Õpilane jutustab juhtumi suuliselt kokku — see on hilisema sõnavõtu kava.');
const vocab1 = vocab('011_t_vocab', 'asutus, järelevalve, kaebus, kaebust esitama, kontroll, tuvastama, nõue, nõutav tase, vastutama (mille eest), tegevuskava, ettekirjutus, tähtaeg, hiljemalt, nõustamine, kuulujutt, vallandama', ['tööandja', 'tunnistus', 'eksam']);
const TEACHER_PAGE_1 = {
  goal: 'Письмо Keeleamet в фирму после жалобы клиента: ученик отделяет слухи от правила, превращает безличные фразы письма в «кто что должен и к какому сроку», звонит консультанту (закрытая карточка) и выбирает первый шаг. Грамматика: umbisikuline tegumood — olevik и lihtminevik, отрицание.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: цель → чат слухов → письмо + R2b (8 ответов) → таблица «слух или правило» (станция 2) → звонок консультанту → новость → «Minu esimene samm». Голосовое Мари и Märka — дома.',
  hook: 'Без подсказки: «Kas oled saanud ametlikust asutusest kirja, millest oli raske aru saada? Mida sa tegid?»',
  plan: [
    '0–7: Meenuta — что ученик просил у работодателя в модуле 2 (по памяти, потом полоса); нет модуля 2 — свой случай.',
    '7–22: Avasta — цель → чат слухов (Расмус, Елена, Кристи) → голосовое Мари (один раз) → письмо Keeleamet → R2b: 8 коротких ответов → обсуждение → таблица «слух или правило».',
    '22–30: Märka — tegi / tehti, ei teenindanud / ei teenindatud, palub / palutakse; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — «Kes teeb?»: кто стоит за каждой безличной фразой письма.',
    '42–72: Kasuta — звонок консультанту по карточке B → новость отдела кадров → «Minu esimene samm» с запасным вариантом → полоса.',
    '72–80: Analüüsi — какой ответ коллеге о парковке точнее.',
    '80–90: Kontrolli — соседка Тийна и мусорные контейнеры, 2 минуты без бумаги → самооценка.',
  ],
  sources: `R2b: 1 3. detsembril · 2 eesti keeles · 3 kuuega · 4 neljal · 5 B2 · 6 tööandja · 7 tegevuskava · 8 ettekirjutus (принимайте формы и цифры). «Kes teeb?»: tööandja · tööandja · töötaja (вместе с работодателем — спорно, принимаются оба) · tööandja · Keeleamet · Keeleamet. Слухи: увольнение 1 марта — в письме нет (до ${estDate(LEVEL_DUE)} работать можно, если клиент получает обслуживание на эстонском); экзамен 200 € — в письме нет (карточка B: государственный экзамен бесплатный); штраф каждому — нет, ettekirjutus работодателю (карточка B: работника не штрафуют). Карточка B (консультант): работника не штрафуют, отвечает работодатель; увольнять не требуют, можно временно дать работу без клиентов; в плане — курс/самоучёба и дата экзамена; экзамен бесплатный; при неудаче и регистрации на новый экзамен обычно до ${EXTRA_MONTHS} месяцев доп. времени. Новость: отдел кадров ждёт выбор экзамена к ${estDate(HR_DUE)} (раньше, чем план к ${estDate(PLAN_DUE)}); фирма платит один курс. Все варианты A–D допустимы при обосновании: A — быстро, но ученик ещё не знает дат (узнает в 012); B — разумно, если назван срок ${estDate(HR_DUE)}; C — хороший вопрос работодателю; D — уточнение правила (ответ — в 014). Тийна: запирает контейнеры и получает ключи товарищество (korteriühistu), штраф — товариществу; жильцу замок покупать не надо; засчитывайте «küsin ühistult».`,
  groups: 'Пара: A — работник, B — консультант (карточка в ключе), затем смена ролей (кафе). Один на один: вы — консультант. Группа 3–4: консультант + два работника + наблюдатель отмечает umbisikulised vormid.',
  errors: [
    '«Kontroll tehtud 15. detsembril» — kontroll tehti (lihtminevik) или on tehtud.',
    '«Tunnistus ei esitatud» — tunnistust ei esitatud (eitus → osastav).',
    '«Klienti ei teenindatakse» — ei teenindata (olevik) / ei teenindatud (minevik).',
    'Слух без проверки — спросите «Kus see kirjas on?»',
  ],
  notes: [
    'Голосовое Мари (текст): «' + MARI_11 + '»',
    'Карточка B (консультант) — в ключе у «Helista Keeleameti nõustamistelefonile». Новость — после звонка; на бумаге прочитайте её вслух.',
    NOTE,
    `Сроки модуля: письмо ${estDate(LETTER)}, план работодателя до ${estDate(PLAN_DUE)}, сертификаты до ${estDate(LEVEL_DUE)}. Оценка 0/1/2 + «pole andmeid»: Täpsus · Uus info · Suhtlus · Keel.`,
  ],
};

// ==== LESSON 12 „Millisele eksamile?” — the exam guide (R4), dates, call the exam centre; final: my exam plan ===========
const L2 = 'b2v7-012';
const INFO_12 = `Tere, olete helistanud eksamikeskuse infotelefonile. Tasemeeksami tulemused avaldatakse eksamite infosüsteemis hiljemalt kolmekümne päeva jooksul pärast eksamit. Tunnistus on digitaalne. Kui te ei saa eksamile tulla, tühistage registreerimine hiljemalt seitse päeva enne eksamit. Rääkimisosa võib toimuda ka eksamile järgneval päeval. Vabade kohtade kohta küsige palun teenindajalt.`;
const recall2 = purpose(B.planning('012_d_recall', 'Mis oli sinu esimene samm?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 11 ribaga „Minu otsus”.', ['Minu valik (A–D)', 'Tähtajad, mida tean', 'Mida pidin veel küsima?'], 1),
'Õpilane toob oma esimese sammu peast — täna paneb ta selle kuupäevadeks.');
const missed2 = missed('012', 11, `Keeleameti kiri: tööandja esitab tegevuskava ${estDate(PLAN_DUE, { case: 'ks' })}, B2 tunnistus on vaja ${estDate(LEVEL_DUE, { case: 'ks' })}. Töötajat ei trahvita ega pea vallandama; tasemeeksam on tasuta. Personaliosakond tahab eksamivalikut teada ${estDate(HR_DUE, { case: 'ks' })}, firma maksab ühe kursuse. Näide: „Minu esimene samm: registreerun eksamile, aga enne küsin, millise kursuse firma maksab.”`);
const goal2 = block('012_d_goal', 'text', 'white', '', {
  heading: 'Millisele eksamile?',
  text: `Personaliosakond tahab **${estDate(HR_DUE, { case: 'ks' })}** teada, millisele eksamile sa registreerud. Loe eksamikeskuse juhendit ja kuula infotelefoni. Leia, millised eksamid jõuavad enne **${estDate(LEVEL_DUE, { case: 't' })}** ja mis kuupäevaks pead registreeruma.`,
});
const GUIDE_12 = [
  'Eesti keele tasemeeksamid toimuvad mitu korda aastas Tallinnas, Tartus ja Narvas. Eksamile registreeritakse eksamite infosüsteemis. [[Selleks on vaja ID-kaarti, mobiil-ID-d või Smart-ID-d.]] Kes ei saa ise registreeruda, võib helistada eksamikeskusesse ja paluda abi.',
  `Registreerimine lõpeb ${REG_BEFORE} päeva enne eksamit. [[Hiljem saabunud avaldusi vastu ei võeta, isegi kui eksamil on veel vabu kohti.]] Seepärast tasub eksamikoht valida aegsasti, eriti kevadel, kui soovijaid on palju. Populaarsemad on Tallinna eksamipäevad.`,
  'Registreerimisel valitakse eksami tase, linn ja kuupäev. [[Kui avaldus on esitatud, saadetakse e-postile kinnitus.]] Kinnituses on kirjas eksami aadress ja algusaeg. Rääkimisosa aeg teatatakse eraldi.',
  'Riigi tasemeeksam on tasuta. [[Kui inimene jääb eksamile tulemata ilma mõjuva põhjuseta, maksab ta järgmise eksami eest ise.]] Mõjuv põhjus on näiteks haigus, mis tõendatakse arstitõendiga.',
  'Eksamipäeval tuleb kaasa võtta isikut tõendav dokument. [[Ilma dokumendita eksamile ei lubata.]] Telefonid lülitatakse eksami ajaks välja ja pannakse kotti. Kotid jäetakse klassi taha.',
  'Eksam koosneb neljast osast: kuulamine, lugemine, kirjutamine ja rääkimine. [[Kolm esimest osa tehakse samal päeval.]] Rääkimine võib toimuda ka järgmisel päeval. Iga osa hinnatakse eraldi ja tulemus näidatakse protsentides.',
  'Tulemused avaldatakse eksamite infosüsteemis. [[Tunnistus on digitaalne ja selle saab tööandjale saata lingina.]] Paberil tunnistust ei väljastata. Kui tööandja küsib tunnistuse koopiat, piisab väljavõttest infosüsteemist.',
  'Kui eksam ei õnnestu, võib registreeruda järgmisele eksamile. [[Ka korduseksam on tasuta, kui eelmisel korral osaleti.]] Paljud teevad enne eksamit läbi proovieksami. Nii teatakse juba ette, milline osa vajab veel harjutamist.',
];
const guide2 = purpose(teach(B.bankText('012_d_guide', 'Vali lause.', 'Loe eksamikeskuse juhendit. Pane igasse lünka pangast sobiv lause. Üks lause jääb üle.', 'Kuidas registreeruda eesti keele tasemeeksamile?',
  [...GUIDE_12, `*${NOTE}*`].join('\n\n'), ['Eksamil võib kasutada sõnaraamatut, kui see on paberil.'], 'g_read'),
'Один на один: ученик работает сам 10 минут. Потом спросите про две вставки: какое слово связывает предложение из банка с текстом (näiteks „Seepärast”, „Kinnituses”). Лишнее предложение — словарь.'),
'Harno R4: lausepank ühe üleliigsega — õpilane loeb juhendit, mille reeglid (registreerimine 30 päeva enne) lähevad arvutusse.');
const dates2 = block('012_d_dates', 'text', 'white', '', {
  heading: 'B2 tasemeeksamid 2027 (laupäeviti)',
  text: [
    ...EXAMS.map((e) => `**${e.label}** — Tallinn, Tartu, Narva`),
    'Kirjalik osa algab kell 9.00. Registreerimine: eksamite infosüsteem.',
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const info2 = block('012_d_info', 'chat', 'white', 'g_read', {
  title: 'Eksamikeskuse infotelefon.', app: 'Kõne', me: 'me',
  listenFor: 'Kuulad üks kord. Millal tulevad tulemused? Mis kujul on tunnistus? Mis kuupäevaks tuleb tühistada? Kas rääkimine on samal päeval?',
  people: [{ id: 'e', name: 'Eksamikeskuse infotelefon', initials: 'EK' }],
  messages: [{ from: 'e', text: '', time: '09:05', audio: voice(L2, 'info-12.mp3', 28), transcript: INFO_12 }],
}, 'half');
const infoNote2 = purpose({ ...B.planning('012_d_infonote', 'Mida kuulsid?', 'Kirjuta pärast kuulamist ühe-kahe sõnaga.', ['Tulemused', 'Tunnistus', 'Tühistamine', 'Rääkimisosa'], 1), width: 'half', span: 6 },
'Kuulamine ja märkmed: tulemuste aeg läheb arvutusse, tühistamise reegel kõnesse.');
const notice2 = block('012_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Registreerimine **lõpetati** eile. — Registreerimine **on lõpetatud**.',
    '2) Kui dokumendid **on kontrollitud**, saadetakse kinnitus.',
    '3) Kui ma helistasin, **olid** kohad juba **broneeritud**.',
    '4) Mind **ei ole** veel **registreeritud**.',
    'Lause 1: kumb räägib minevikust, kumb tänasest tulemusest? Lause 3: kumb juhtus enne — helistamine või broneerimine?',
  ].join('\n'),
}, 'half');
const rule2 = block('012_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Täisminevik:** on + -tud/-dud (on registreeritud, on esitatud) — tulemus on praegu olemas. Eitus: **ei ole** registreeritud.',
    '**Enneminevik:** oli + -tud/-dud (olid broneeritud) — juhtus enne teist minevikusündmust. Eitus: **ei olnud** broneeritud.',
    'Ainsus või mitmus? „Koht **on** broneeritud”, „kohad **on** broneeritud”: olema ühildub sõnaga.',
    'Vene keeles: *регистрация закрыта · места уже были забронированы*',
  ],
}, 'half');
const mine2 = purpose(B.planning('012_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma eksami kohta: mis on juba tehtud, mis ei ole veel tehtud ja mis oli tehtud enne, kui kiri tuli.',
  ['Juba …', 'Veel ei …', 'Kui kiri tuli, …'], 1),
'Õpilane kirjeldab oma eksami seisu täis- ja enneminevikus — need laused lähevad kõnesse eksamikeskusega.');
const calc2 = purpose(block('012_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Kas jõuad enne 30. septembrit?',
  instruction: `Täna on kolmapäev, ${estDate(DAY[12])}. Juhendi ja infotelefoni järgi arvuta iga eksami kohta kaks arvu. Lõpeta registreerimise päevaga ja 30. septembriga.`,
  columns: EXAMS.map((e) => e.label),
  rows: [
    { label: 'Registreerimine lõpeb … päeva enne eksamit', values: EXAMS.map(() => REG_BEFORE), unit: '' },
    { label: 'Tulemus tuleb … päeva jooksul pärast eksamit', values: EXAMS.map(() => RESULT_DAYS), unit: '' },
  ],
  ask: [
    { key: 'reg', label: 'Päevi tänasest registreerimise lõpuni', answers: EXAMS.map((e) => byBranch(EXAM_ROWS, 'toReg')[e.id]), unit: '' },
    { key: 'due', label: 'Päevi eksamist 30. septembrini', answers: EXAMS.map((e) => byBranch(EXAM_ROWS, 'toDue')[e.id]), unit: '' },
  ],
  unit: '',
}), 'Õpilane arvutab, kui palju aega on registreerimiseks ja kas tulemus jõuab tähtajaks — sellest sõltub eksami valik.');
const calcHelp2 = help('012_p_calchelp', [
  `Registreerimise lõpp = eksami kuupäev − ${REG_BEFORE} päeva. Näide: 20. märts − ${REG_BEFORE} päeva = ${estDate(regClose('M'))}.`,
  'Jaanuaris on 31 päeva, veebruaris 2027 on 28 päeva.',
  `Kui päevi eksamist 30. septembrini on alla ${RESULT_DAYS}, ei pruugi tulemus tähtajaks jõuda.`,
]);
const call2 = stage(purpose(teach(block('012_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista eksamikeskusesse.',
  instruction: 'Õpetaja annab ühele teist teenindaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on teenindaja õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa tahad registreeruda B2 tasemeeksamile. **Sinu eesmärk:** saada teada, kus ja millal on veel vabu kohti, mida eksamipäeval vaja on ja mis saab, kui jääd haigeks või ei saa tulla. Kirjuta vastused üles. Kui teenindaja pakub kohta, ütle, et kinnitad selle infosüsteemis ise.\n\n**Rollivahetus:** nüüd oled sina teenindaja. Helistab inimene, kes küsib A2 eksami kohta oma emale. Sinu kaart: A2 eksam on samadel päevadel, registreerimine samamoodi infosüsteemis; ema võib registreerida ka laps, kui ema on lapsele volituse andnud. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled eksamikeskuse teenindaja. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Märtsi eksam (20.03): Tallinnas on veel **${SEATS_LEFT} vaba kohta**, Tartus ja Narvas on kohti palju. Mai eksam (22.05): kohti on kõigis linnades. Kirjalik osa algab kell 9.00 ja kestab kella 14.00-ni; rääkimisosa on samal päeval või pühapäeval, aeg tuleb e-kirjaga. Kaasa isikut tõendav dokument. Kui jääd haigeks: tühista enne eksamit ja saada arstitõend viie päeva jooksul — siis on järgmine eksam tasuta. Kui ei tule ilma põhjuseta, maksab järgmine eksam **${NO_SHOW} €**.\n\n**Rollivahetus:** nüüd helistad sina. Sinu ema tahab teha A2 eksami. Küsi, millal ja kuidas teda registreerida.`,
  foundPrompt: 'Helistaja: mida sa teenindajalt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe teenindaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — сотрудник центра по карточке B. Про 3 места в Таллинне скажите только на вопрос о местах; если ученик не спросил «a kui jään haigeks?», спросите в конце «Kas teil on veel küsimusi?».'),
'Infolünk: vabad kohad ja puudumise hind selguvad ainult küsides.'), 5, 30, 'Kasuta', 'decide');
const twist2 = block('012_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet eksamikeskusega.',
  from: 'Kristi, tiimijuht',
  text: `„Halb uudis: laupäeval, **${estDate(EXAMS[0].date, { case: 'l' })}**, on meil suur kampaania ja kõik peavad tööl olema. Kui valid märtsi eksami, pead selleks päevaks ise asendaja leidma või minuga eraldi kokku leppima.” Kas su plaan muutub?`,
});
const plan2 = purpose(block('012_p_plan', 'decision', 'blue', 'g_use', {
  title: 'Minu eksamiplaan.',
  instruction: 'Arvesta arvutuse, kõne ja uue infoga (paberil loeb õpetaja uudise ette). Millisele eksamile registreerud?',
  options: [
    { id: 'A', label: `A · ${EXAMS[0].label}, Tallinn` },
    { id: 'B', label: `B · ${EXAMS[0].label}, Tartu või Narva` },
    { id: 'C', label: `C · ${EXAMS[1].label}, Tallinn` },
    { id: 'D', label: 'D · Ei registreeru veel: ootan tööandja vastust või reegli täpsustust' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: millise eksami valid ja miks, kas tulemus jõuab enne 30. septembrit, mida tähendab uus info sinu tööle ja mis kuupäevaks pead registreeruma. Kui sa veel ei registreeru, kirjuta, mis kuupäevaks pead otsustama.',
  minWords: 50, carry: 'eksamiplaan', carryLabel: 'Minu eksamiplaan → tund 13',
}), 'Õpilane valib eksami kuupäevade, kohtade ja töö põhjal; iga põhjendatud variant on lubatud, ka ootamine kindla otsustamise kuupäevaga.');
const analyse2 = stage(purpose(block('012_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kokkuvõte on täpne?',
  instruction: `Reegel: „Registreerimine lõpeb ${REG_BEFORE} päeva enne eksamit. Hiljem saabunud avaldusi vastu ei võeta.” Kumb kokkuvõte on täpne?`,
  options: [
    { id: '1', label: '„Kui jääd registreerimisega hiljaks, võid avalduse ikka saata, see vaadatakse läbi.”' },
    { id: '2', label: `„Avaldus peab olema esitatud hiljemalt ${REG_BEFORE} päeva enne eksamit, hiljem seda vastu ei võeta.”` },
  ],
  askBackup: false, reasonPrompt: 'Mis on esimeses kokkuvõttes valesti? Kirjuta tühistamise reegel (infotelefon) oma sõnadega ühe lausega.', minWords: 20, carry: '',
}), 'Õpilane harjutab reegli täpset edasiandmist — see on mooduli lõpu sõnavõtu alus.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase2 = block('012_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Sergei juhiluba', text: 'Sinu kolleeg Sergei kolis Eestisse **1. märtsil 2026**. Tal on teise riigi juhiluba. Reegel: „Välisriigi juhiluba vahetatakse Eesti juhiloa vastu **ühe aasta jooksul** pärast Eestisse elama asumist. Taotlusele lisatakse tervisetõend.” Sergei: „Kas ma olen juba hiljaks jäänud? Mida ma kõigepealt tegema pean?”' }, 'half');
const newCaseTalk2 = purpose({ ...B.speaking('012_p_newcase_talk', 'Selgita Sergeile.',
  `Räägi 2 minutit, ilma paberita: mis kuupäevaks tuleb juhiluba vahetada, kas Sergei on hiljaks jäänud (täna on ${estDate(DAY[12])} 2027) ja mida ta peab enne tegema. Kui sa pole kindel, ütle, mida ta peab küsima.`,
  ['Mis kuupäevaks?', 'Kas ta jõuab?', 'Mida enne teha?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine asutus, teine tähtaeg, sama oskus — tähtaja arvutus ja esimene samm.');
const crit2 = criteria('012_p_criteria', [
  { name: 'Tähtajad', d0: 'Ma ei arvutanud tähtaegu.', d1: 'Arvutasin osa tähtaegu.', d2: 'Tean registreerimise lõppu ja seda, kas tulemus jõuab 30. septembriks.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud vabade kohtade ega uue infoga.', d1: 'Märkasin uut infot, aga plaan jäi põhjenduseta.', d2: 'Arvestasin kohtade, uue info ja tühistamise reegliga ning põhjendasin oma plaani.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud teenindajalt midagi.', d1: 'Küsisin kohtade kohta, aga mitte haiguse või puudumise kohta.', d2: 'Küsisin kohtade, eksamipäeva ja puudumise kohta ning kinnitasin plaani.' },
  { name: 'Keel', d0: 'Täis- ja enneminevikku ei olnud.', d1: 'Osa vorme on õiged.', d2: 'Kasutasin õigesti vorme on/oli + -tud ka eituses (ei ole registreeritud).' },
]);
const desk2 = answersAtHome('012_t_desk', 'Teenindaja vastused, uudis ja võti', [
  `Teenindaja (kaart B): märtsis Tallinnas veel ${SEATS_LEFT} vaba kohta, Tartus ja Narvas palju; mais kohti kõigis linnades. Kirjalik osa 9.00–14.00, rääkimine samal päeval või pühapäeval. Kaasa isikut tõendav dokument. Haiguse korral tühista ja saada arstitõend viie päeva jooksul. Kui ei tule ilma põhjuseta, maksab järgmine eksam ${NO_SHOW} €.`,
  `Uudis (Kristi): ${estDate(EXAMS[0].date, { case: 'l' })} on firmas kampaania; märtsi eksamiks tuleb leida asendaja või Kristiga kokku leppida.`,
  `Arvutus (täna ${estDate(DAY[12])}): päevi registreerimise lõpuni — ${EXAMS.map((e) => `${e.label}: ${byBranch(EXAM_ROWS, 'toReg')[e.id]}`).join(', ')}. Päevi eksamist 30. septembrini — ${EXAMS.map((e) => `${e.label}: ${byBranch(EXAM_ROWS, 'toDue')[e.id]}`).join(', ')}. Septembri tulemus tuleb hiljemalt ${estDate(resultBy('S'), { case: 'l' })} — see ei pruugi jõuda 30. septembriks.`,
  `Infotelefon: tulemused ${RESULT_DAYS} päeva jooksul · tunnistus on digitaalne · tühista hiljemalt 7 päeva enne eksamit · rääkimine võib olla ka järgmisel päeval.`,
  'Lausepank: 1 ID-kaarti … · 2 Hiljem saabunud … · 3 Kui avaldus on esitatud … · 4 Kui inimene jääb … · 5 Ilma dokumendita … · 6 Kolm esimest osa … · 7 Tunnistus on digitaalne … · 8 Ka korduseksam … Üle jääb: sõnaraamat.',
]);
const hrMail2 = purpose(B.writing('012_t_hr', 'Vastus personaliosakonnale.',
  `Personaliosakond ootab vastust ${estDate(HR_DUE, { case: 'ks' })}. Kirjuta 4–6 lauset: millisele eksamile registreerud (või mis kuupäevaks otsustad ja miks) ja mida vajad firmalt.`,
  [4, 6], ['registreerun', 'hiljemalt', 'palun'], 2), 'Lühike ametlik vastus: õpilane paneb oma plaani kuupäevadega kirja.');
const voice2 = purpose({ ...B.speaking('012_t_voice', 'Häälsõnum Jelenale.',
  'Jelena kardab eksamit ega tea, kuidas registreeruda. Salvesta 60–90-sekundiline sõnum: kuidas registreeritakse, mis kuupäevaks, mis on tasuta ja mida eksamipäeval kaasa võtta.',
  ['Kuidas registreeritakse?', 'Mis kuupäevaks?', 'Mida kaasa võtta?'], [60, 90], 'Registreeritakse … · Registreerimine lõpeb … · Kaasa võetakse …') },
'Õpilane annab reegli teisele inimesele edasi — see on mooduli kaitse eelharjutus.');
const vocab2 = vocab('012_t_vocab', 'tasemeeksam, registreeruma, registreerimine, eksamite infosüsteem, avaldus, kinnitus, tühistama, mõjuv põhjus, arstitõend, isikut tõendav dokument, tulemus, tunnistus, korduseksam, vaba koht, aegsasti', ['tähtaeg', 'hiljemalt', 'nõue']);
const TEACHER_PAGE_2 = {
  goal: 'Ученик планирует экзамен: читает справочник центра (R4 — банк предложений, одно лишнее), слышит автоответчик (результаты через 30 дней), считает, какой экзамен успевает к 30.09, звонит в центр (закрытая карточка: места, неявка) и выбирает дату. Грамматика: umbisikuline täisminevik и enneminevik (on/oli + -tud), отрицание.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → справочник R4 (станция 2) → даты + автоответчик → расчёт → звонок в центр → новость → «Minu eksamiplaan». Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kas sa oled kunagi millegagi hiljaks jäänud, sest ei teadnud tähtaega?»',
  plan: [
    '0–7: Meenuta — первый шаг из урока 11 по памяти, потом полоса.',
    '7–22: Avasta — цель → справочник с банком предложений (R4) → даты экзаменов + автоответчик (один раз) → заметки.',
    '22–30: Märka — lõpetati / on lõpetatud / olid broneeritud / ei ole registreeritud; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт: дни до конца регистрации и от экзамена до 30.09 (ключ ниже).',
    '42–72: Kasuta — звонок в экзаменационный центр по карточке B → новость Кристи → «Minu eksamiplaan» → полоса.',
    '72–80: Analüüsi — какой пересказ правила о регистрации точен.',
    '80–90: Kontrolli — права Сергея, 2 минуты без бумаги → самооценка.',
  ],
  sources: `R4 (по порядку): ID-kaart · Hiljem saabunud avaldusi … · Kui avaldus on esitatud … · Kui inimene jääb tulemata … · Ilma dokumendita … · Kolm esimest osa … · Tunnistus on digitaalne … · Ka korduseksam … ; лишнее — словарь. Расчёт (сегодня ${estDate(DAY[12])}): конец регистрации ${EXAMS.map((e) => `${e.label} → ${estDate(regClose(e.id))} (${byBranch(EXAM_ROWS, 'toReg')[e.id]} дн.)`).join('; ')}. От экзамена до 30.09: ${EXAMS.map((e) => `${e.label} ${byBranch(EXAM_ROWS, 'toDue')[e.id]}`).join(', ')}; результат ≤ ${RESULT_DAYS} дней → март (${estDate(resultBy('M'))}) и май (${estDate(resultBy('K'))}) успевают, сентябрь (до ${estDate(resultBy('S'))}) — не гарантирован. Карточка B: март — в Таллинне ${SEATS_LEFT} места, Тарту/Нарва свободно; май — везде; 9.00–14.00, устная часть тот же день или воскресенье; документ; болезнь — отменить и справка за 5 дней → следующий бесплатно; неявка без причины → следующий ${NO_SHOW} €. Новость: ${estDate(EXAMS[0].date)} акция на работе. Все варианты A–D допустимы при обосновании: A — нужен заменяющий/договор с Кристи и регистрация до ${estDate(regClose('M'))}; B — Тарту/Нарва (дорога, тот же конфликт с работой); C — без конфликта, регистрация до ${estDate(regClose('K'))}, результат ${estDate(resultBy('K'))}; D — допустимо, если назван срок решения (не позже ${estDate(regClose('K'))}) и сообщение отделу кадров к ${estDate(HR_DUE)}. Сергей: срок обмена ${'1. märts 2027'} — ещё не опоздал, но осталось ~6 недель; сначала tervisetõend.`,
  groups: 'Пара: A — звонящий, B — сотрудник центра (карточка в ключе), затем смена ролей (экзамен A2 для мамы). Один на один: вы — сотрудник. Группа 3–4: сотрудник + два звонящих + наблюдатель отмечает on/oli + -tud.',
  errors: [
    '«Registreerimine on lõpetanud» — on lõpetatud (umbisikuline).',
    '«Kohad olid broneerinud» — olid broneeritud.',
    '«Minu nime ei registreeritud veel» → лучше «ei ole veel registreeritud» (результат сейчас).',
    'План без даты регистрации — спросите «Mis kuupäevaks pead registreeruma?»',
  ],
  notes: [
    'Автоответчик (текст): «' + INFO_12 + '»',
    'Карточка B (центр) — в ключе у «Helista eksamikeskusesse». Новость — после звонка; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Tähtajad · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 13 „Mida peab tööandja?” — radio interview (L3), course hours, talk to the team lead; final: my request ===
const L3 = 'b2v7-013';
const RADIO_13 = [
  'Jaan: Tere, siin „Rahakott”. Paljud kuulajad on meile kirjutanud, et nende töökohas tehti keelekontroll. Stuudios on tööõiguse nõustaja Anne Kuusk. Tere!',
  'Anne: Tere!',
  'Jaan: Kõigepealt: kes vastutab selle eest, et klienti teenindatakse eesti keeles?',
  'Anne: Vastutab tööandja. Kui kontrollis leitakse puudusi, tehakse ettekirjutus tööandjale. Töötajale Keeleamet trahvi ei määra. Seda kuulujuttu kuulen kahjuks väga sageli.',
  'Jaan: Kas tööandja peab ise keelekursuse eest maksma?',
  'Anne: Seadus seda otseselt ei nõua. Aga enamik tööandjaid maksab kursuse vabatahtlikult, sest neil on vaja, et hea töötaja jääks tööle. Kui tööandja ei maksa, saab tasuta kursusele kandideerida ka riigi programmide kaudu.',
  'Jaan: Kuulajad küsivad ka aja kohta. Kas õppida tuleb alati pärast tööd?',
  'Anne: Kui koolitus on tööks vajalik, võib töötaja küsida õppepuhkust. Õppepuhkuse ajal makstakse talle keskmist töötasu. Tööajast õppimine on aga kokkuleppe küsimus. Sellest tuleb tööandjaga eraldi rääkida.',
  'Jaan: Kui palju aega võtab B2 tasemeni jõudmine tegelikult?',
  'Anne: Kui inimene on B1 tasemel, kulub keskmiselt umbes sada viiskümmend tundi. Sellest ainult osa on kursusel. Ülejäänu on iseseisev töö: lugemine, kuulamine ja kirjutamine. Ma soovitan harjutada iga päev vähemalt pool tundi. Kui õppida ainult kord nädalas, ununeb palju.',
  'Jaan: Mida soovitate töötajale, kes tahab tööandjalt tuge?',
  'Anne: Kirjutage kirjalik taotlus. Suuline palve ununeb kiiresti. Kirjas nimetage kursus ja eksami kuupäev ning selgitage, mis kasu tööandja sellest saab. Näiteks klient saab kiiremini teenindust ja kaebusi tuleb vähem. Pakkuge ka ise lahendus, kuidas teie vahetused kaetakse.',
  'Jaan: Ja kui tööandja ütleb ei?',
  'Anne: Siis küsige põhjendust. Tihti selgub, et probleem ei ole raha, vaid ajakava. Siis saab otsida teise lahenduse, näiteks laupäevase kursuse.',
  'Jaan: Viimane küsimus: mis juhtub, kui eksam ei õnnestu?',
  'Anne: Siis registreeritakse uuele eksamile ja tööandja teatab sellest Keeleametile. Tavaliselt antakse lisaaega. Kõige halvem on mitte midagi teha ja loota, et keegi ei kontrolli.',
  'Jaan: Aitäh, Anne Kuusk!',
];
const recall3 = purpose(B.planning('013_d_recall', 'Mis on sinu eksamiplaan?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 12 ribaga „Minu otsus”.', ['Minu valik (A–D)', 'Eksami kuupäev ja koht või „veel ei tea”', 'Registreerimise tähtaeg või mis kuupäevaks otsustan'], 1),
'Õpilane toob oma eksamiplaani peast — täna arvutab ta, kui palju aega on õppimiseks, ja räägib tööandjaga.');
const missed3 = missed('013', 12, `B2 eksamid: ${EXAMS.map((e) => `${e.label} (registreerimine kuni ${estDate(regClose(e.id), { case: 'ni' })})`).join(', ')}. Tulemus tuleb ${RESULT_DAYS} päeva jooksul, nii et septembri eksami tulemus ei pruugi 30. septembriks jõuda. Näide: „Valisin mai eksami Tallinnas, sest märtsis on tööl kampaania. Pean registreeruma ${estDate(regClose('K'), { case: 'ks' })}.” Kui sa pole veel valinud, arvuta tunnis mõlemad variandid.`);
const goal3 = block('013_d_goal', 'text', 'white', '', {
  heading: 'Mida peab tööandja tegema?',
  text: 'Sul on vaja aega õppimiseks. Mida tööandja **peab** tegema ja mida ta **võib** teha vabatahtlikult? Kuula raadiosaadet, siis vaata, milliseid kursusi firma pakub. Täna räägid tiimijuhi Kristiga.',
});
const radio3 = purpose(teach(B.listening('013_d_radio', 'Kuulamine: raadio „Rahakott”.',
  'Loe enne laused läbi (1 minut). Kuula intervjuud kaks korda. Kirjuta igasse lünka 1–2 sõna.', RADIO_13, [
    'Keelenõude täitmise eest vastutab [tööandja].',
    'Töötajale ei määra Keeleamet [trahvi].',
    'Paljud tööandjad maksavad kursuse eest [vabatahtlikult].',
    'Tasuta kursusele saab kandideerida ka [riigi programmide|riigi programmi] kaudu.',
    'Kui koolitus on tööks vajalik, võib töötaja küsida [õppepuhkust].',
    'Õppepuhkuse ajal saab töötaja [keskmist töötasu|keskmise töötasu].',
    `B1-st B2-ni jõudmiseks kulub keskmiselt umbes [${HOURS_GOAL} tundi|${HOURS_GOAL}|sada viiskümmend tundi].`,
    'Nõustaja soovitab harjutada iga päev vähemalt [pool tundi|30 minutit].',
    'Taotluses tuleb selgitada, mis [kasu] tööandja sellest saab.',
    'Kui tööandja keeldub, tasub küsida [põhjendust].',
  ]),
'Один на один: первый раз ученик слушает, второй — заполняет и проверяет. Потом спросите: «Mida tööandja peab ja mida ta võib?» — это главная разница урока.'),
'Harno L3: intervjuu ja 10 lünka — õpilane eristab, mis on tööandja kohustus ja mis vabatahtlik.');
const ads3 = block('013_d_ads', 'text', 'white', '', {
  heading: 'Keelekursused, mille eest firma maksab (üks kursus töötaja kohta)',
  text: [
    ...COURSES.map((c) => `**Kursus ${c.id} · ${c.label}:** ${c.when} (${String(c.perWeek).replace('.', ',')} tundi nädalas), algus ${estDate(c.start, { case: 'l' })}. Kestab kuni eksamini.`),
    `Hind ${COURSE_PRICE} € — maksab firma.`,
    `*${NOTE}*`,
  ].join('\n\n'),
}, 'half');
const duty3 = purpose(teach(B.planning('013_d_duty', 'Peab või võib?',
  'Arutage paaris või õpetajaga, mida raadios öeldi. Siis kirjuta: mida tööandja peab, mida ta võib vabatahtlikult ja mida pead tegema sina.',
  ['Tööandja peab …', 'Tööandja võib (vabatahtlikult) …', 'Töötaja peab …', 'Mida küsin Kristilt?'], 1),
'Один на один: обсуждаете вы. Сильный ответ: работодатель должен обеспечить обслуживание на эстонском и подать план; может платить курс, давать время; работник должен учиться и сдать экзамен. Вопрос Кристи — про смены и время.'),
'Õpilane eristab kohustust ja võimalust — see on tema läbirääkimiste alus.');
const help3 = help('013_d_help', ['Kohustus: „vastutab”, „ettekirjutus”. Võimalus: „vabatahtlikult”, „kokkuleppe küsimus”.', 'Mida soovitas raadios Anne Kuusk taotluse kohta? Kolm asja, mida nimetada.', 'Vaata kursuste aegu: millal sa tööl oled?']);
const notice3 = block('013_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Töötajat **ei trahvita**. — Töötajat **ei trahvitaks** ka siis, kui eksam ebaõnnestuks.',
    '2) Kursus **makstakse** kinni. — Kursus **makstaks** kinni, kui töötaja registreeruks eksamile.',
    '3) Taotlus **rahuldati**. — Taotlus **oleks rahuldatud**, kui see **oleks esitatud** kirjalikult.',
    'Kas need asjad juhtuvad päriselt? Mis näitab tingimust? Mis vahe on lausetel 2 ja 3?',
  ].join('\n'),
}, 'half');
const rule3 = block('013_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Tingiv olevik:** -taks / -daks (makstaks, tehtaks, trahvitaks). Eitus: **ei makstaks**.',
    '**Tingiv minevik:** oleks + -tud / -dud (oleks esitatud, oleks rahuldatud). Eitus: **ei oleks esitatud**.',
    'Tingimus on kõrvallauses „kui …”: Kursus makstaks kinni, **kui** töötaja registreeruks.',
    'Vene keeles: *курс бы оплатили · заявление бы удовлетворили, если бы его подали письменно*',
  ],
}, 'half');
const mine3 = purpose(B.planning('013_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma olukorra kohta tingivas kõneviisis umbisikulises tegumoes.',
  ['Kui …, makstaks …', 'Minu vahetus …', 'Kui ma oleksin …, oleks …'], 1),
'Õpilane sõnastab tingimused, mida ta kõnes Kristiga kasutab.');
const calc3 = purpose(block('013_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mitu tundi enne eksamit?',
  instruction: `Raadio järgi kulub B1-st B2-ni umbes ${HOURS_GOAL} tundi. Arvuta iga variandi kohta: mitu tundi õpid kursusel enne eksamit ja mitu tundi pead veel iseseisvalt õppima.`,
  columns: Object.keys(VARIANTS_13),
  rows: [
    { label: 'Tunde nädalas', values: Object.keys(VARIANTS_13).map((k) => byBranch(HOURS_ROWS, 'perWeek')[k]), unit: 'h' },
    { label: 'Nädalaid enne eksamit', values: Object.keys(VARIANTS_13).map((k) => byBranch(HOURS_ROWS, 'weeks')[k]), unit: '' },
  ],
  ask: [
    { key: 'course', label: 'Kursusel kokku', answers: Object.keys(VARIANTS_13).map((k) => byBranch(HOURS_ROWS, 'course')[k]), unit: 'h' },
    { key: 'self', label: `Iseseisvalt veel (${HOURS_GOAL} − kursus)`, answers: Object.keys(VARIANTS_13).map((k) => byBranch(HOURS_ROWS, 'self')[k]), unit: 'h' },
  ],
  unit: '',
}), 'Õpilane näeb, et kursus üksi ei piisa — see annab kaalu palvele tööandjale.');
const calcHelp3 = help('013_p_calchelp', ['Kursusel kokku = tunde nädalas × nädalaid.', `Iseseisvalt = ${HOURS_GOAL} − kursusel kokku.`, 'Komakohaga arvu kirjuta komaga: 3,5 × 2 = 7.']);
const talk3 = stage(purpose(teach(block('013_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Räägi tiimijuht Kristiga.',
  instruction: 'Õpetaja annab ühele teist Kristi kaardi B. Ära näita oma kaarti. Individuaaltunnis on Kristi õpetaja. Seejärel vahetage rollid.',
  roleA: 'Sa oled klienditeenindaja. **Sinu eesmärk:** leppida kokku, millal ja kuidas sa õpid ning mis saab eksamipäeval. Ütle oma eksamiplaan (või millal otsustad). Küsi vahetuste, kursuse ja õppimise aja kohta. Kui Kristi midagi lubada ei saa, küsi, kes saab ja kuidas tema poole pöörduda.\n\n**Rollivahetus:** nüüd oled sina tiimijuht. Sinu töötaja tahab reedeti varem lahkuda, et last trenni viia. Sinu kaart: see on võimalik, kui ta teeb tunni teisipäeval juurde. Vasta ainult sellele, mida küsitakse.',
  roleB: `Sa oled tiimijuht Kristi. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** Töötajal on õhtune vahetus (12.00–20.00) **teisipäeviti ja neljapäeviti** — just siis on õhtukursus. Neljapäeva saab vahetada Rasmusega, teisipäeva mitte. Laupäeviti töötab ta igal teisel nädalal. Eksamipäev on tasuline vaba päev, kui töötaja teatab kuupäeva **${NOTICE_WEEKS} nädalat** ette; 20. märtsil (kampaania) ainult siis, kui ta leiab endale asendaja. Tööajast õppimist (näiteks **${STUDY_IN_WORK} tundi nädalas**) sina lubada ei saa: selle otsustab osakonnajuhataja ${BOSS}, ja tema tahab põhjendatud kirja. Paku ise lõpus: „Kirjuta ${BOSS.split(' ')[0]}le, ma toetan sind.”\n\n**Rollivahetus:** nüüd oled sina töötaja. Sa tahad reedeti kell 16 lahkuda, sest viid lapse trenni. Küsi, kas see on võimalik ja mis tingimusel.`,
  foundPrompt: 'Töötaja: milles te Kristiga kokku leppisite? Mis jäi lahtiseks?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe Kristi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — Кристи по карточке B. Не обещайте учёбу в рабочее время — отправьте к руководителю отдела (это мост к письму W1 в уроке 15). Если ученик не назвал дату экзамена, спросите сами.'),
'Infolünk: vahetused ja juhataja roll selguvad ainult küsides; sellest sünnib mooduli lõpu kiri.'), 5, 30, 'Kasuta', 'decide');
const twist3 = block('013_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet Kristiga.',
  from: `${BOSS}, osakonnajuhataja`,
  text: `„Firma maksab keelekursuse ainult siis, kui töötaja on registreerunud eksamile, mis toimub **enne ${estDate(PAID_UNTIL, { case: 't' })}**, ja saadab tunnistuse koopia kahe nädala jooksul pärast tulemust.” Mida see sinu plaanile tähendab?`,
});
const ask3 = purpose(block('013_p_ask', 'decision', 'blue', 'g_use', {
  title: 'Mida palud tööandjalt?',
  instruction: 'Arvesta arvutuse, Kristi vastuste ja uue infoga (paberil loeb õpetaja uudise ette). Mida palud?',
  options: [
    { id: 'A', label: 'A · Õhtukursus ja neljapäevade vahetus Rasmusega' },
    { id: 'B', label: 'B · Laupäevakursus ja tasuline vaba eksamipäev' },
    { id: 'C', label: `C · Kursus ja ${STUDY_IN_WORK} tundi nädalas õppimist tööajast (kiri juhatajale)` },
    { id: 'D', label: 'D · Kursust ei võta, õpin ise; palun ainult vaba eksamipäeva' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mida palud ja miks, mitu tundi jõuad vahetusi arvestades tegelikult kursusel olla ja mitu tundi õpid ise, mida tähendab sulle uus info ja kellele pead kirjutama.',
  minWords: 50, carry: 'palve tööandjale', carryLabel: 'Minu palve tööandjale → tund 14',
}), 'Õpilane sõnastab oma palve arvude ja reeglite põhjal; iga põhjendatud variant on lubatud.');
const analyse3 = stage(purpose(block('013_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb palve on veenvam?',
  instruction: 'Kaks töötajat tahavad minna esmaabikursusele. Kumb palve töötab paremini?',
  options: [
    { id: '1', label: '„Ma tahaksin minna esmaabikursusele, see oleks mulle väga tore. Palun lubage.”' },
    { id: '2', label: '„Palun lubage mul osaleda esmaabikursusel 12. märtsil kell 9–15. Meie kontoris on 40 töötajat, aga ühtegi esmaabi oskajat ei ole. Minu vahetuse katab kolleeg Jaana.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb teise palve veenvaks (kuupäev, kasu, lahendus)? Kirjuta oma palve kohta üks sama täpne lause.', minWords: 20, carry: '',
}), 'Õpilane näeb veenva palve osi — need lähevad mooduli lõpu kirja.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase3 = block('013_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: remont trepikojas', text: 'Sinu naaber Tiina ütleb: „Ühistu peab mulle remondi ajaks hotelli maksma!” Ühistu teade: „Torustiku remondi ajal **8.–12. märtsini** tagatakse elanikele joogivesi. Vett ja elektrit ei katkestata üle kuue tunni päevas. Majutust ühistu ei paku, kuid erivajadusega elanikke aidatakse.”' }, 'half');
const newCaseTalk3 = purpose({ ...B.speaking('013_p_newcase_talk', 'Selgita Tiinale.',
  'Räägi 2 minutit, ilma paberita: mida ühistu peab tegema, mida ta võib teha ja mida Tiina saab ise küsida.',
  ['Mida ühistu peab?', 'Mida ta ei pea?', 'Mida Tiina saab küsida?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine teade, sama oskus — eristada kohustust ja võimalust.');
const crit3 = criteria('013_p_criteria', [
  { name: 'Kohustus', d0: 'Ma ei eristanud kohustust ja võimalust.', d1: 'Eristasin osaliselt.', d2: 'Tean, mida tööandja peab, mida võib ja mida pean mina.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin uut infot, aga ei seostanud seda eksami kuupäevaga.', d2: 'Arvestasin uut infot ja eksami kuupäeva ning põhjendasin oma palvet.' },
  { name: 'Läbirääkimine', d0: 'Ma ei küsinud Kristilt midagi.', d1: 'Küsisin, aga ei pakkunud lahendust.', d2: 'Küsisin vahetuste ja aja kohta ning pakkusin ise lahenduse.' },
  { name: 'Keel', d0: 'Tingivaid umbisikulisi vorme ei olnud.', d1: 'Osa vorme on õiged.', d2: 'Kasutasin õigesti -taks/-daks ja oleks + -tud, ka eituses.' },
]);
const desk3 = answersAtHome('013_t_desk', 'Kristi vastused, uudis ja võti', [
  `Kristi (kaart B): õhtune vahetus 12.00–20.00 teisipäeviti ja neljapäeviti; neljapäeva saab vahetada Rasmusega, teisipäeva mitte; laupäeviti töötad igal teisel nädalal. Eksamipäev on tasuline vaba päev, kui teatad kuupäeva ${NOTICE_WEEKS} nädalat ette. Tööajast õppimise (nt ${STUDY_IN_WORK} tundi nädalas) otsustab osakonnajuhataja ${BOSS}: kirjuta talle põhjendatud kiri. 20. märtsil (kampaania) saad vaba päeva ainult siis, kui leiad asendaja.`,
  `Uudis (juhataja): firma maksab kursuse ainult siis, kui eksam on enne ${estDate(PAID_UNTIL, { case: 't' })} ja tunnistuse koopia tuleb kahe nädala jooksul pärast tulemust.`,
  `Arvutus: kursusel kokku — ${Object.keys(VARIANTS_13).map((k) => `${k}: ${String(byBranch(HOURS_ROWS, 'course')[k]).replace('.', ',')} h`).join('; ')}. Iseseisvalt veel — ${Object.keys(VARIANTS_13).map((k) => `${k}: ${String(byBranch(HOURS_ROWS, 'self')[k]).replace('.', ',')} h`).join('; ')}.`,
  `Tegelik osalemine: õhtukursusel, kui teisipäeva ei saa vahetada (ainult neljapäevad) — ${HOURS_ROWS.filter((r) => r.branch.endsWith('õhtu')).map((r) => `${r.branch} ${String(r.course / 2).replace('.', ',')} h`).join(', ')}; laupäevakursusel, kui töötad igal teisel laupäeval — ${HOURS_ROWS.filter((r) => r.branch.endsWith('laup.')).map((r) => `${r.branch} ${String(Math.ceil(r.weeks / 2) * 3.5).replace('.', ',')} h`).join(', ')}. Iga aus ümberarvutus sobib.`,
  `Raadio: 1 tööandja · 2 trahvi · 3 vabatahtlikult · 4 riigi programmide · 5 õppepuhkust · 6 keskmist töötasu · 7 ${HOURS_GOAL} tundi · 8 pool tundi · 9 kasu · 10 põhjendust.`,
]);
const rasmus3 = purpose(B.writing('013_t_rasmus', 'Sõnum Rasmusele.',
  'Sul on vaja vahetusi vahetada (või abi eksamipäeval). Kirjuta Rasmusele 4–6 lauset: mida palud, mis kuupäevadel ja mida pakud vastu. Kui sa vahetust ei vaja, kirjuta, kuidas saad teda ise aidata.',
  [4, 6], ['kas sa saaksid', 'vastu', 'aitäh'], 2), 'Mitteametlik palve kolleegile: õpilane harjutab tingivat viisakust enne ametlikku kirja.');
const voice3 = purpose({ ...B.speaking('013_t_voice', 'Häälsõnum Marile.',
  'Mari küsib: „Mida raadios räägiti? Kas tööandja peab kursuse maksma?” Salvesta 60–90-sekundiline vastus: mida tööandja peab, mida võib ja mida sina nüüd teed.',
  ['Mida tööandja peab?', 'Mida ta võib?', 'Mida mina teen?'], [60, 90], 'Raadios öeldi, et … · Tööandja ei pea … · Ma kavatsen …') },
'Õpilane annab raadiosaate sisu edasi — see on mooduli kaitse eelharjutus.');
const vocab3 = vocab('013_t_vocab', 'kohustus, kohustuslik, vabatahtlikult, kokkulepe, õppepuhkus, keskmine töötasu, taotlus, taotlust esitama, rahuldama, keelduma, põhjendus, vahetus, vahetust vahetama, iseseisev töö, kasu', ['tööandja', 'tähtaeg', 'nõue']);
const TEACHER_PAGE_3 = {
  goal: 'Что работодатель обязан и что может: ученик слушает интервью (L3, 10 пропусков), считает часы курса до экзамена против 150 часов, договаривается с тимлидом Кристи (закрытая карточка: смены, выходной на экзамен, учёба в рабочее время — только через письмо руководителю отдела) и формулирует просьбу. Грамматика: umbisikuline tingiv kõneviis (makstaks, oleks esitatud).',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → радио L3 (станция 2) → курсы → расчёт часов → разговор с Кристи → новость → «Mida palud tööandjalt?». Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kas sinu tööandja on sulle kunagi koolituse eest maksnud? Kuidas sa seda palusid?»',
  plan: [
    '0–7: Meenuta — план экзамена из урока 12 по памяти, потом полоса.',
    '7–22: Avasta — цель → радио «Rahakott» (дважды, 10 пропусков) → объявления курсов → «Peab või võib?» после обсуждения.',
    '22–30: Märka — ei trahvita / ei trahvitaks, makstakse / makstaks, oleks esitatud; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт часов курса до экзамена и самостоятельных часов (ключ ниже).',
    '42–72: Kasuta — разговор с Кристи по карточке B → новость руководителя → «Mida palud tööandjalt?» → полоса.',
    '72–80: Analüüsi — какая просьба об учёбе по первой помощи убедительнее.',
    '80–90: Kontrolli — Тийна и ремонт труб, 2 минуты без бумаги → самооценка.',
  ],
  sources: `L3: 1 tööandja · 2 trahvi · 3 vabatahtlikult · 4 riigi programmide · 5 õppepuhkust · 6 keskmist töötasu · 7 ${HOURS_GOAL} tundi · 8 pool tundi · 9 kasu · 10 põhjendust. Расчёт (недели = занятия строго до дня экзамена; курс A с ${estDate(COURSES[0].start)}, курс B с ${estDate(COURSES[1].start)}): ${HOURS_ROWS.map((r) => `${r.branch}: ${String(r.perWeek).replace('.', ',')} × ${r.weeks} = ${String(r.course).replace('.', ',')} ч, самостоятельно ${String(r.self).replace('.', ',')} ч`).join('; ')}. Сентябрь не считаем (не успевает к 30.09). Карточка B (Кристи): поздние смены вт и чт 12–20 → вечерний курс конфликтует; обмен только четверга с Расмусом; суббота работает через неделю (субботний курс — пропуски через раз, договариваться); экзамен — оплачиваемый выходной, если дата за ${NOTICE_WEEKS} недели; учёба ${STUDY_IN_WORK} ч/нед в рабочее время — решает ${BOSS}, нужно письмо. Реальная посещаемость (полная — в расчёте): A без решения по вторникам — вдвое меньше (${HOURS_ROWS.filter((r) => r.branch.endsWith('õhtu')).map((r) => `${r.branch} ${String(r.course / 2).replace('.', ',')} ч`).join(', ')}); B при работе через субботу — ${HOURS_ROWS.filter((r) => r.branch.endsWith('laup.')).map((r) => `${r.branch} ${String(Math.ceil(r.weeks / 2) * 3.5).replace('.', ',')} ч`).join(', ')}; засчитывайте любой честный пересчёт. Новость: курс оплачивается только при экзамене до ${estDate(PAID_UNTIL)} и копии сертификата в течение двух недель после результата → март/май подходят; D из урока 12 должен зарегистрироваться (май — до ${estDate(regClose('K'))}). Все варианты A–D допустимы при обосновании: A — нужен ещё вторник (обмен невозможен → просить ${BOSS}); B — вариант без конфликта по будням, но через субботу работа; C — сильный, если есть аргументы (часы, польза, замена) — письмо в уроке 15; D — допустимо, но курс не оплатят, нужны ≥ ${HOURS_GOAL} ч самостоятельно. Тийна: обязаны — питьевая вода, перерывы ≤ 6 ч; не обязаны — гостиница; можно спросить помощь при особых потребностях.`,
  groups: 'Пара: A — работник, B — Кристи (карточка в ключе), затем смена ролей (пятница, тренировка ребёнка). Один на один: вы — Кристи. Группа 3–4: Кристи + работник + наблюдатель отмечает, предложил ли работник своё решение.',
  errors: [
    '«Kursus maksaks kinni» — makstaks (umbisikuline), maksaks = он бы заплатил.',
    '«Kui taotlus oleks esitanud» — oleks esitatud.',
    '«Tööandja peab kursust maksma» — maksma kursuse eest / kursuse kinni maksma.',
    'Просьба без даты и пользы — спросите «Mis kasu firma sellest saab?»',
  ],
  notes: [
    'Радио (текст для учителя): «' + RADIO_13.join(' ') + '»',
    'Карточка B (Кристи) — в ключе у «Räägi tiimijuht Kristiga». Новость — после разговора; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Kohustus · Uus info · Läbirääkimine · Keel.',
  ],
};

// ==== LESSON 14 „Keda nõue puudutab?” — the authority's Q&A (R2b), the team's documents; final: advice for Kristi ======
const L4 = 'b2v7-014';
const KRISTI_14 = 'Tere! Mul on sulle üks palve. Reedel on tiimi koosolek ja kümnendaks veebruariks peame Keeleametile saatma tegevuskava. Sa tead sellest teemast praegu kõige rohkem. Kas sa saaksid koostada lühikese ülevaate: kellel meie tiimist on vaja eksamit teha ja kellel mitte? Personaliosakonnas on kõigi dokumendid, helista neile. Aitäh!';
const FAQ_14 = [
  '**Kellele nõue kehtib?** Nõue kehtib töötajale, kes suhtleb klientidega suuliselt või kirjalikult. Klienditeenindajalt nõutakse B2-taset. Töötajalt, kes klientidega ei suhtle (näiteks arveldus või ladu), nõutakse B1-taset.',
  '**Kes ei pea tunnistust esitama?** Tunnistust ei nõuta, kui inimene on omandanud põhi-, kesk- või kõrghariduse eesti keeles. Sel juhul esitatakse tööandjale lõputunnistus või diplom.',
  '**Mis saab, kui töötaja tööülesanded muutuvad?** Kui töötaja hakkab klientidega suhtlema, kehtib talle B2-nõue alates sellest päevast. Ajutise asenduse puhul otsustatakse iga juhtumi kohta eraldi.',
  '**Kes dokumente kontrollib?** Dokumendid kogub ja hoiab alles tööandja. Keeleamet kontrollib neid kaebuse alusel või pistelise kontrolli käigus.',
  '**Kas tunnistus aegub?** Ei. Kord saadud tunnistus kehtib tähtajatult.',
  '**Kust saab abi?** Tööandjaid ja töötajaid nõustatakse tasuta telefoni ja e-posti teel.',
];
const recall4 = purpose(B.planning('014_d_recall', 'Mida sa tööandjalt palusid?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 13 ribaga „Minu otsus”.', ['Minu valik (A–D)', 'Mida Kristi lubas ja mida mitte?', 'Kellele pean kirjutama?'], 1),
'Õpilane toob oma palve peast — täna aitab ta Kristil teha tiimi ülevaate.');
const missed4 = missed('014', 13, `Raadio: keelenõude eest vastutab tööandja, kursuse maksmine on vabatahtlik; B1-st B2-ni umbes ${HOURS_GOAL} tundi. Kristi: neljapäeva saab vahetada Rasmusega, eksamipäev on tasuline vaba päev (${NOTICE_WEEKS} nädalat ette teatades), tööajast õppimise otsustab osakonnajuhataja ${BOSS}. Juhataja: kursus makstakse, kui eksam on enne ${estDate(PAID_UNTIL, { case: 't' })} ja tunnistuse koopia tuleb kahe nädala jooksul pärast tulemust. Näide: „Palun laupäevakursust ja vaba eksamipäeva 22. mail; iga teise laupäeva vahetan kolleegiga.”`);
const goal4 = block('014_d_goal', 'text', 'white', '', {
  heading: 'Keda nõue puudutab?',
  text: `Kristi palub sinu abi: sa oled teemat kõige rohkem uurinud. Reedel, **${estDate(HR_DUE, { case: 'l' })}**, on tiimi koosolek ja **${estDate(PLAN_DUE, { case: 'ks' })}** läheb tegevuskava Keeleametile. Selgita välja, keda nõue puudutab ja millist taset keegi vajab. Kuula Kristit, siis loe Keeleameti küsimusi ja vastuseid.`,
});
const kristi4 = block('014_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Mida Kristi palub? Mis kuupäevaks? Kust saad dokumentide kohta infot?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '08:50', audio: voice(L4, 'kristi-14.mp3', 25), transcript: KRISTI_14 }],
}, 'half');
const faq4 = block('014_d_faq', 'text', 'white', '', {
  heading: 'Keeleamet: küsimused ja vastused',
  text: [...FAQ_14, `*${NOTE}*`].join('\n\n'),
}, 'half');
const read4 = purpose(teach(B.table('014_d_read', 'Vasta lühidalt.', 'Arutage kõigepealt paaris: kes teie tiimis võib olla erand? Siis loe küsimusi ja vastuseid ning vasta igale küsimusele 1–3 sõnaga.', 'Küsimus, Vastus', [
  '1. Millist taset on vaja klienditeenindajal? | [B2/B2-tase]',
  '2. Millist taset on vaja laotöötajal? | [B1/B1-tase]',
  '3. Mida esitab tööandjale inimene, kes õppis gümnaasiumis eesti keeles? | [lõputunnistuse/lõputunnistus/lõputunnistust]',
  '4. Millal hakkab B2-nõue kehtima, kui töötaja hakkab klientidega suhtlema? | [samast päevast/sellest päevast/kohe]',
  '5. Kuidas otsustatakse ajutise asenduse puhul? | [eraldi/iga juhtumi kohta eraldi/igal juhul eraldi]',
  '6. Kes hoiab dokumente alles? | [tööandja]',
  '7. Kui kaua kehtib tunnistus? | [tähtajatult/alati/igavesti]',
  '8. Kui palju nõustamine maksab? | [tasuta/ei maksa midagi/mitte midagi/ei maksa]',
]), 'Один на один: ученик отвечает сам; вопрос 5 — важный: временная замена решается отдельно (это станет новостью Kasuta). Принимайте формы и синонимы.'),
'Harno R2b: lühivastused — õpilane leiab reegli, mille järgi ta tiimi liikmed jaotab.');
const notice4 = block('014_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Kes tegelikult teeb?',
  lines: [
    '1) Klienditeenindaja**lt** **nõutakse** B2-taset.',
    '2) Tunnistust **ei nõuta**, kui haridus **on omandatud** eesti keeles.',
    '3) Dokumente **kontrollitakse**. — Dokumente **kontrollib** Keeleamet.',
    'Kes nõuab ja kellelt? Mis käändes on „klienditeenindajalt”? Kumb lause 3 on täpsem ja millal on vaja täpsemat?',
  ].join('\n'),
}, 'half');
const rule4 = block('014_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Umbisikulises lauses tegijat ei ole. Kes tegutseb, selgub teisest lausest või **küsimisest**.',
    '**Nõudma** kellelt (-lt) mida (osastav): klienditeenindaja**lt** nõutakse B2-tase**t**.',
    'Reeglist juhend: „Tunnistust ei nõuta” → „Rasmus, **sina ei pea** tunnistust esitama.”',
    'Vene keeles: *от сотрудника требуют уровень B2 · документы собирает и хранит работодатель*',
  ],
}, 'half');
const mine4 = purpose(B.planning('014_d_mine', 'Reeglist juhend.', 'Tee kolmest reeglist juhend inimesele: kes peab mida tegema.',
  ['„Klienditeenindajalt nõutakse B2-taset.” → Sina …', '„Tunnistust ei nõuta, kui …” → Sina ei …', '„Dokumendid kogub tööandja.” → Tööandja …'], 1),
'Õpilane muudab umbisikulise reegli isiklikuks juhendiks — see on mooduli tegevus.');
const sort4 = purpose(teach(B.table('014_p_sort', 'Kes vajab mida?', 'Loe iga töötaja kirjeldust. Kirjuta reegli järgi: B2, B1 või „ei pea” (tunnistust ei nõuta).', 'Töötaja, Tase', [
  'Telefoniteenindaja, ülikool vene keeles | [B2]',
  'Arveldusspetsialist, klientidega ei suhtle | [B1]',
  'Vestlusakna teenindaja (kirjutab klientidele) | [B2]',
  'Laotöötaja | [B1]',
  'Telefoniteenindaja, lõpetas eesti õppekeelega gümnaasiumi | [ei pea/tunnistust ei nõuta/lõputunnistus]',
  'Arveldaja, kes hakkab homsest klientidele helistama | [B2]',
]), 'Один на один: ученик решает сам. Строка 3 ловушка: письменное общение — тоже клиенты → B2. Строка 6: задачи меняются → B2 с этого дня.'),
'Õpilane rakendab reeglit lihtsate juhtumite peal — sama teeb ta kõnes personaliosakonnaga.');
const sortHelp4 = help('014_p_sorthelp', ['Esimene küsimus: kas inimene suhtleb klientidega (suuliselt või kirjalikult)?', 'Teine küsimus: kas ta õppis eesti keeles (põhikool, gümnaasium, ülikool)?', 'Kui tööülesanded muutuvad, vaata uut tööd, mitte vana.']);
const hr4 = stage(purpose(teach(block('014_p_hr', 'infogap', 'white', 'g_use', {
  title: 'Helista personaliosakonda.',
  instruction: 'Õpetaja annab ühele teist personalijuhi kaardi B. Ära näita oma kaarti. Individuaaltunnis on personalijuht õpetaja. Seejärel vahetage rollid.',
  roleA: `Sa koostad Kristile ülevaadet. Sinu tiimis on ${COLLEAGUES.map((c) => `${c.id} (${c.job})`).join(', ')} ja sina. **Sinu eesmärk:** saada teada iga inimese dokument või haridus. Küsi iga inimese kohta eraldi ja kirjuta vastused üles. Seejärel kirjuta tabelisse „Tiimi ülevaade”, kes vajab B2, kes B1 ja kes ei pea keeletunnistust esitama.\n\n**Rollivahetus:** nüüd oled sina personalijuht. Helistab teise tiimi juht ja küsib uue töötaja kohta. Sinu kaart: uus töötaja lõpetas eesti õppekeelega põhikooli; ta esitab lõputunnistuse. Vasta ainult sellele, mida küsitakse.`,
  roleB: `Sa oled personalijuht. Vasta **ainult sellele, mida küsitakse**.\n\n**Kaart B:** ${COLLEAGUES.map((c) => `**${c.id}:** ${c.doc}`).join(' · ')} · **Sina:** B1 tunnistus. Dokumendid on personaliosakonnas alles, koopiaid välja ei anta.\n\n**Rollivahetus:** nüüd oled sina teise tiimi juht. Sinu tiimi tuleb uus töötaja, kes hakkab telefonil teenindama. Küsi, kas ta vajab B2 tunnistust.`,
  foundPrompt: 'Ülevaate koostaja: mida sa personalijuhilt teada said?',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe personalijuhi vastuseid töölehelt „Kodus”.',
}), 'Один на один: вы — кадровик по карточке B. Называйте документ только по вопросу о конкретном человеке. Не делайте вывод за ученика (B2 / B1 / не нужно) — это его работа.'),
'Infolünk: kolleegide dokumendid selguvad ainult küsides; järelduse teeb õpilane ise reegli järgi.'), 5, 30, 'Kasuta', 'decide');
const team4 = purpose(B.planning('014_p_team', 'Tiimi ülevaade.', 'Kirjuta iga inimese kohta: töö, dokument ja mida reegel nõuab (B2, B1 või ei pea).', [...COLLEAGUES.map((c) => c.id), 'Mina'], 1),
'Õpilase loodud fakt: tiimi ülevaade, millega ta läheb koosolekule (tund 15).');
const twist4 = block('014_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast kõnet personaliosakonnaga.',
  from: 'Kristi, tiimijuht',
  text: `„Märtsist maini on telefonil üks inimene puudu. Mõtlen, et Olga võiks **${estDate(COVER.from, { case: 'st' })} kuni ${estDate(COVER.to, { case: 'ni' })}** telefonil asendada. Kas see on reegli järgi lubatud? Mida sa soovitad?”`,
});
const olga4 = purpose(block('014_p_olga', 'decision', 'blue', 'g_use', {
  title: 'Mida soovitad Kristile?',
  instruction: 'Arvesta Keeleameti vastuste, tiimi ülevaate ja uue infoga (paberil loeb õpetaja uudise ette).',
  options: [
    { id: 'A', label: 'A · Ajutine lahendus ja kohe registreerumine B2 eksamile' },
    { id: 'B', label: 'B · Reegel kehtib kohe: erandit ei tee, otsime teise lahenduse' },
    { id: 'C', label: 'C · Küsime enne Keeleametilt kirjalikult' },
  ],
  askBackup: true,
  reasonPrompt: 'Kirjuta 4–5 lauset: mida ütleb reegel, mida soovitad ja miks, mis on risk ning mida see tähendab tegevuskavale (10. veebruar).',
  minWords: 50, carry: 'soovitus', carryLabel: 'Minu soovitus → tund 15',
}), 'Õpilane annab reegli põhjal soovituse ebaselges juhtumis; iga põhjendatud variant on lubatud.');
const analyse4 = stage(purpose(block('014_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb selgitus on täpne?',
  instruction: 'Reegel: „Kliendiga suhtlevalt töötajalt nõutakse B2-taset.” Kaks kolleegi selgitavad seda uuele töötajale. Kumb selgitus on täpne?',
  options: [
    { id: '1', label: '„Kõik firma töötajad peavad tegema B2 eksami, muidu ei saa siin töötada.”' },
    { id: '2', label: '„B2 on vaja neil, kes klientidega räägivad või kirjutavad. Kes klientidega ei suhtle, sellelt nõutakse B1.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on esimeses selgituses valesti? Kirjuta reegel „Tunnistust ei nõuta, kui …” oma sõnadega ühe lausega.', minWords: 20, carry: '',
}), 'Õpilane kontrollib, kas reegli edasiandmine on täpne — see on kaitse sõnavõtu alus.'), 6, 18, 'Analüüsi ja kontrolli');
const newCase4 = block('014_p_newcase', 'text', 'white', '', { heading: 'Uus olukord: Ivani kohvik', text: 'Ivan avab kohviku. Linna reegel: „Toiduga töötavalt töötajalt nõutakse hügieenikoolituse tunnistust. Tunnistust ei nõuta töötajalt, kes toiduga kokku ei puutu.” Ivani kohvikus töötavad kokk, kassapidaja (müüb ka saiakesi) ja koristaja, kes tuleb pärast sulgemist.' }, 'half');
const newCaseTalk4 = purpose({ ...B.speaking('014_p_newcase_talk', 'Selgita Ivanile.',
  'Räägi 2 minutit, ilma paberita: kes vajab tunnistust ja kes mitte ning miks. Kui mõne inimese kohta ei ole selge, ütle, mida Ivan peaks küsima.',
  ['Kes vajab?', 'Kes ei vaja?', 'Mis on ebaselge?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine reegel ja teine töökoht, sama oskus — keda nõue puudutab.');
const crit4 = criteria('014_p_criteria', [
  { name: 'Reegel', d0: 'Ma ei leidnud reeglit.', d1: 'Leidsin reegli, aga ei rakendanud seda kõigile.', d2: 'Rakendasin reeglit iga tiimi liikme kohta õigesti.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uue infoga.', d1: 'Märkasin, aga soovitus jäi põhjenduseta.', d2: 'Seostasin uue info reegliga ja põhjendasin soovitust.' },
  { name: 'Suhtlus', d0: 'Ma ei küsinud personalijuhilt midagi.', d1: 'Küsisin ainult mõne inimese kohta.', d2: 'Küsisin iga inimese kohta ja kontrollisin, kas sain õigesti aru.' },
  { name: 'Keel', d0: 'Reeglist juhendit ei tulnud.', d1: 'Osa umbisikulisi lauseid muutsin isiklikuks.', d2: 'Muutsin reegli õigesti isiklikuks juhendiks (nõutakse → sina pead).' },
]);
const desk4 = answersAtHome('014_t_desk', 'Personalijuhi vastused, uudis ja võti', [
  `Personalijuht (kaart B): ${COLLEAGUES.map((c) => `${c.id} — ${c.doc}`).join('; ')}; sina — B1 tunnistus.`,
  `Tiimi ülevaade reegli järgi: ${COLLEAGUES.map((c) => `${c.id} — ${c.need}`).join('; ')}; mina — B2, vajan eksamit.`,
  `Uudis (Kristi): Olga asendaks telefonil ${estDate(COVER.from, { case: 'st' })} ${estDate(COVER.to, { case: 'ni' })}. Reegel: kliendiga suhtlemisel kehtib B2; ajutise asenduse kohta otsustatakse eraldi.`,
  'Lühivastused: 1 B2 · 2 B1 · 3 lõputunnistuse · 4 samast päevast · 5 eraldi · 6 tööandja · 7 tähtajatult · 8 tasuta. Kes vajab mida: B2 · B1 · B2 · B1 · ei pea · B2.',
]);
const overview4 = purpose(B.writing('014_t_overview', 'Ülevaade Kristile.',
  'Kirjuta Kristile 5–7 lauset: kes tiimist vajab B2 eksamit, kes mitte ja miks, ning mida soovitad Olga kohta. Kasuta reegli sõnu.',
  [5, 7], ['nõutakse', 'ei pea', 'soovitan'], 2), 'Poolametlik lühikiri: õpilane annab reegli ja tiimi seisu täpselt edasi.');
const rehearse4 = purpose({ ...B.speaking('014_t_rehearse', 'Proovi koosoleku algust.',
  'Reedel räägid koosolekul üks minut. Proovi juba kodus: räägi 60–90 sekundit, mida Keeleamet nõuab, kellelt ja mis kuupäevaks. Salvesta ühe korraga.',
  ['Mida nõutakse?', 'Kellelt?', 'Mis kuupäevaks?'], [60, 90], 'Keeleamet nõuab … · See puudutab … · Tähtaeg on …') },
'Eelharjutus kaitseks: õpilane proovib sõnavõtu ülesehitust enne koosolekut.');
const vocab4 = vocab('014_t_vocab', 'kehtima, puudutama, nõudma (kellelt mida), suhtlema, ametikoht, tööülesanded, ajutine asendus, asendama, omandama, lõputunnistus, kõrgharidus, õppekeel, aeguma, tähtajatult, pisteline kontroll', ['tegevuskava', 'tase', 'tunnistus']);
const TEACHER_PAGE_4 = {
  goal: 'Кого касается требование: ученик читает вопросы-ответы Keeleamet (R2b), применяет правило к ролям, звонит в отдел кадров (закрытая карточка с документами коллег), делает обзор команды и даёт совет о временной замене. Грамматика: безличное правило → личная инструкция (nõutakse → sina pead), nõudma kellelt mida.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи → Q&A + R2b (станция 2) → «Kes vajab mida?» → звонок в отдел кадров → обзор → новость (Ольга) → совет. Märka и Analüüsi — дома.',
  hook: 'Без подсказки: «Kas mõni reegel sinu töökohas kehtib ainult osale inimestest? Kuidas sa tead, kas see puudutab sind?»',
  plan: [
    '0–7: Meenuta — просьба к работодателю из урока 13 по памяти, потом полоса.',
    '7–22: Avasta — цель → голосовое Кристи (один раз) → вопросы-ответы Keeleamet → R2b: 8 коротких ответов.',
    '22–30: Märka — klienditeenindajalt nõutakse, ei nõuta, kontrollitakse/kontrollib; правило по кнопке; «reeglist juhend».',
    '30–42: Harjuta — «Kes vajab mida?» (6 ролей).',
    '42–72: Kasuta — звонок в отдел кадров по карточке B → «Tiimi ülevaade» → новость (Ольга на телефоне) → совет → полоса.',
    '72–80: Analüüsi — какое объяснение правила новому коллеге точное.',
    '80–90: Kontrolli — кафе Ивана, 2 минуты без бумаги → самооценка.',
  ],
  sources: `R2b: 1 B2 · 2 B1 · 3 lõputunnistuse · 4 samast päevast · 5 eraldi · 6 tööandja · 7 tähtajatult · 8 tasuta. «Kes vajab mida?»: B2 · B1 · B2 (письменно — тоже клиенты) · B1 · ei pea · B2. Карточка B: ${COLLEAGUES.map((c) => `${c.id} — ${c.doc}`).join('; ')}; ученик — B1. Обзор: ${COLLEAGUES.map((c) => `${c.id} — ${c.need}`).join('; ')}; ученик — B2. Итого B2-экзамен нужен ${TEAM.missing} из ${TEAM.all} по письму (в нашей мини-команде: Сергей, Елена, ученик). Новость: Ольга на телефоне ${estDate(COVER.from)}–${estDate(COVER.to)} (≈ 3 месяца). Правило: «ajutise asenduse puhul otsustatakse iga juhtumi kohta eraldi» → однозначного ответа нет. Все варианты допустимы при обосновании: A — надёжно, но до мая Ольга не успеет (экзамен ${EXAMS[1].label}); B — безопасно, нужно назвать другое решение; C — самый точный шаг (уточнить правило письменно до ${estDate(PLAN_DUE)}). Ответ учреждения придёт новостью урока 15. Иван: повар — нужен; кассир, продающий выпечку, — нужен (касается еды); уборщица после закрытия — не нужен; засчитывайте «küsin linnalt» про кассира.`,
  groups: 'Пара: A — составитель обзора, B — кадровик (карточка в ключе), затем смена ролей (новый работник другой команды). Один на один: вы — кадровик. Группа 3–4: кадровик + составитель + наблюдатель проверяет вывод по правилу.',
  errors: [
    '«Klienditeenindajale nõutakse B2» — klienditeenindajalt nõutakse B2-taset (kellelt, osastav).',
    '«Tunnistus ei nõuta» — tunnistust ei nõuta.',
    '«Rasmus ei pea tunnistus esitama» — tunnistust esitama.',
    'Вывод без правила — спросите «Mis reegel seda ütleb?»',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_14 + '»',
    'Карточка B (кадровик) — в ключе у «Helista personaliosakonda». Новость — после звонка и обзора; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Reegel · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 15 „Kaitse: mida asutus nõuab” — Harno S1 (1-minute talk to colleagues) + W1 to the head of department ===
const L5 = 'b2v7-015';
const KRISTI_15 = 'Tere! Reedel kell kümme on koosolek. Palun räägi alguses umbes üks minut: mida Keeleamet meilt nõuab ja mida see igaühe jaoks tähendab. Inimesed on mures, nii et räägi rahulikult ja täpselt. Pärast sinu sõnavõttu võivad kolleegid küsida.';
const recall5 = purpose(B.planning('015_d_recall', 'Mida sa koosolekul ütled?',
  'Vasta kõigepealt peast. Seejärel võrdle oma vastust tunni 14 ribaga.', ['Kes vajab B2? Kes ei pea keeletunnistust esitama?', 'Minu soovitus Olga kohta', 'Minu enda plaan (eksam, kursus, palve)'], 1),
'Õpilane võtab mooduli kokku — täna räägib ta sellest kolleegidele.');
const missed5 = missed('015', 14, `Keeleamet: kliendiga suhtlejalt nõutakse B2, teistelt B1; eesti keeles hariduse saanud esitavad lõputunnistuse. Tööandja esitab tegevuskava ${estDate(PLAN_DUE, { case: 'ks' })}, tunnistused ${estDate(LEVEL_DUE, { case: 'ks' })}. Töötajat ei trahvita. Tiimis vajavad B2 eksamit Sergei, Jelena ja mina; Rasmus ei pea keeletunnistust esitama (esitab lõputunnistuse), Olgal on B1. Kristi tahab, et Olga asendaks telefonil ${estDate(COVER.from, { case: 'st' })} ${estDate(COVER.to, { case: 'ni' })}; reegli järgi otsustatakse ajutise asenduse puhul eraldi. Näide soovitusest: „Küsime enne Keeleametilt kirjalikult.” Näide plaanist: „Mina teen eksami 22. mail, laupäevakursus.”`);
const goal5 = block('015_d_goal', 'text', 'white', '', {
  heading: 'Sinu sõnavõtt tiimi koosolekul',
  text: `Reedel, **${estDate(HR_DUE, { case: 'l' })}**, on tiimi koosolek. Kristi palub sul rääkida **üks minut**: mida Keeleamet nõuab, kellelt ja mis kuupäevaks. Kolleegid on mures ja küsivad. Kuula Kristi sõnumit ja vaata tiimi andmeid.`,
});
const kristi5 = block('015_d_kristi', 'chat', 'white', 'g_read', {
  title: 'Kristi häälsõnum.', app: 'Töö', me: 'me',
  listenFor: 'Kuulad üks kord. Millal on koosolek? Mida Kristi täpselt palub? Kuidas peaksid rääkima?',
  people: [{ id: 'k', name: 'Kristi, tiimijuht', initials: 'K' }],
  messages: [{ from: 'k', text: '', time: '17:05', audio: voice(L5, 'kristi-15.mp3', 18), transcript: KRISTI_15 }],
}, 'half');
const stats5 = B.chart('015_d_stats', `Klienditeenindus: ${TEAM.all} teenindajat ja eesti keele nõue`, { kind: 'bar', unit: 'inimest', rows: COMPLAINTS_15.map((r) => `${r.label} | ${r.value}`), source: `Firma andmed (õppenäide). ${COMPLAINTS_15.map((r) => `${r.label}: ${r.value}`).join(' · ')}.` });
const card5 = block('015_d_card', 'text', 'white', '', {
  heading: 'Teemakaart (nagu Harno B2 rääkimise 1. osas)',
  text: [
    '**Olukord:** tiimi koosolek. Kuulajad on kolleegid, osa neist on mures.',
    '**Ülesanne:** räägi 1 minut: mida asutus nõuab ja kellelt, mis on tähtajad ning mida see meie tiimile tähendab. Tee üks ettepanek.',
    '**Ettevalmistus:** 2 minutit, märkmed on lubatud. Pärast sõnavõttu esitab kolleeg ühe küsimuse.',
  ].join('\n\n'),
});
const plan5 = purpose(teach(B.planning('015_d_plan', 'Minu märkmed (2 minutit).',
  'Mõtle üksi 2 minutit, nagu eksamil. Kirjuta ainult märksõnad, mitte laused.', ['Sissejuhatus: miks räägin', 'Mida nõutakse ja kellelt', 'Tähtajad', 'Mida see meile tähendab + ettepanek', 'Lõpulause'], 1),
'Один на один: засеките 2 минуты. Проверьте, что в заметках ключевые слова, а не готовый текст.'),
'Harno S1 ettevalmistus: ülesehitus, mitte etteloetav tekst.');
const help5 = help('015_d_help', ['Sissejuhatus: „Tahaksin lühidalt selgitada, mida Keeleamet meilt nõuab.”', `Arv: „${TEAM.missing} inimesel ${TEAM.all}-st on vaja B2 tunnistust …”`, 'Ettepanek: „Minu ettepanek on, et …”']);
const notice5 = block('015_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Paranda ise.',
  lines: [
    '1) Kontroll **tehtud** 15. detsembril.',
    '2) Tunnistus **ei esitatud** õigel ajal.',
    '3) Eksamile **registreeritakse** eile.',
    '4) Kursus **makstakse** kinni, kui ma registreeruksin.',
    'Mis on igas lauses valesti? Millise reegli järgi?',
  ].join('\n'),
}, 'half');
const rule5 = block('015_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Küsi iga lause kohta: mis aeg see on (eile = minevik)? Kas lauses on eitus (→ osastav sihitis)? Kas on tingimus „kui …” (→ -taks)? Kas tegusõnal on olema-abiverb (on/oli + -tud)?',
    'Kogu mooduli vormid: tehakse · tehti · on tehtud · oli tehtud · tehtaks · oleks tehtud; eitus: ei tehta · ei tehtud · ei ole tehtud · ei tehtaks.',
  ],
}, 'half');
const try5 = stage(purpose(teach(B.planning('015_p_try', 'Proovi paaris.', 'Räägi paarilisele 1 minut oma märkmete järgi (taimer). Paariline ütleb ühe asja, mis oli hea, ja ühe, mida parandada. Kirjuta parandus üles.', ['Mis oli hea?', 'Mida parandan?'], 1),
'Один на один: таймер 60 секунд; одна похвала, одна правка (обычно: нет сроков или «kellelt»).'),
'Proovisõnavõtt enne päris sõnavõttu: üks parandus.'), 4, 12, 'Harjuta');
const talk5 = stage(purpose(teach(block('015_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Sõnavõtt ja kolleegi küsimus.',
  instruction: 'Räägi 1 minut oma märkmete järgi. Õpetaja annab ühele teist kolleegi kaardi B. Kolleeg esitab ühe küsimuse, sina vastad. Seejärel vahetage rollid.',
  roleA: 'Sa oled sõnavõtja. Räägi 1 minut: mida nõutakse, kellelt, mis kuupäevaks ja mida see tiimile tähendab; tee üks ettepanek. Kuula kolleegi küsimust ja vasta lühidalt, kuni pool minutit. Kui sa ei tea, ütle, kuidas saad teada.\n\n**Rollivahetus:** nüüd oled sina kolleeg. Kuula paarilise sõnavõttu uue parkimiskorra kohta ja küsi üks küsimus: mida peab töötaja ise tegema?',
  roleB: `Sa oled kolleeg Rasmus, skeptik. Kuula sõnavõttu. Seejärel esita **üks** küsimus kaardilt, mis sobib kõige paremini:\n\n**Kaart B:** „Olen eesti keelt rääkinud juba kakskümmend aastat. Miks peab minu keeleoskust kontrollima?” · „Mis saab, kui eksam ei õnnestu — kas siis vallandatakse?” · „Kes maksab, kui pean eksamit kordama?”\n\n**Rollivahetus:** nüüd oled sina sõnavõtja. Teema: uus parkimiskord. Faktid: alates 1. märtsist pargitakse maja ees ainult loaga; luba taotletakse personaliosakonnast 20. veebruariks; ilma loata autod võidakse ära vedada. Mõtle 1 minut ja räägi 1 minut: mida nõutakse, kellelt, mis kuupäevaks.`,
  foundPrompt: 'Sõnavõtja: mida kolleeg küsis ja mida sa vastasid?',
  noteB: 'Kui sul on kaart B, küsi kaardilt ja jäta see väli tühjaks. Kui õpid üksi, salvesta sõnavõtt ja vasta kõigile kolmele küsimusele töölehelt „Kodus”.',
}), 'Один на один: засеките 60 секунд; затем задайте ОДИН вопрос с карточки B (тот, на который у ученика нет готового ответа). Сильные ответы: Расмус окончил эстонскую гимназию — он не обязан сдавать, только аттестат; работника не увольняют по требованию учреждения, при неудаче регистрируются снова и получают доп. время; повторный экзамен бесплатный, если был на первом (неявка без причины — 40 €).'),
'Harno S1: 1-minutiline sõnavõtt ja vastus kolleegi küsimusele.'), 5, 30, 'Kasuta', 'decide');
const talkRec5 = purpose({ ...B.speaking('015_p_talkrec', 'Salvesta oma sõnavõtt.', 'Salvesta oma 1-minutiline sõnavõtt ühe korraga.', ['Mida nõutakse ja kellelt?', 'Tähtajad', 'Ettepanek'], [50, 70]), inLesson: true },
'Salvestus läheb õpetajale hindamiseks Harno kriteeriumide järgi (25-st).');
const twist5 = block('015_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Uus sõnum.',
  lockText: 'Ava alles pärast sõnavõttu ja küsimust.',
  from: 'Keeleamet → Kristi',
  text: `„Vastuseks Teie küsimusele: ajutine asendus kliendiga suhtlemisel on lubatud kuni **${COVER_LIMIT} kuud**, kui klient saab soovi korral eesti keeles vastuse kolleegilt. Töötajad, kes registreeruvad 18. septembri eksamile, võivad tunnistuse esitada **${estDate(SEPT_DUE, { case: 'ks' })}**.” Kristi: „Ütle see koosoleku lõpus lühidalt, 30 sekundiga.” Kas sinu soovitus Olga kohta muutub?`,
});
const keep5 = purpose(block('015_p_keep', 'decision', 'blue', 'g_use', {
  title: 'Mida ütled 30 sekundiga?',
  instruction: 'Arvesta uue infoga (paberil loeb õpetaja uudise ette). Mis on sinu lisa tuum?',
  options: [
    { id: 'A', label: 'A · Üks peamine muutus ja mida see tiimile tähendab' },
    { id: 'B', label: 'B · Kogu uus info lühidalt, ilma näideteta' },
    { id: 'C', label: 'C · Mis muutub ja mis jääb samaks' },
  ],
  askBackup: false,
  reasonPrompt: 'Kirjuta oma 30-sekundiline lisa (3–4 lauset) ja ütle see siis valjusti. Kas sinu soovitus tunnist 14 muutus? Miks?',
  minWords: 40, carry: 'kokkuvõte', carryLabel: 'Mooduli kokkuvõte → moodul 4',
}), 'Õpilane annab asutuse vastuse täpselt ja lühidalt edasi — Harno S1 „esile tõsta olulist”.');
const carry5 = purpose(B.planning('015_p_carry', 'Mooduli 3 kokkuvõte → moodul 4.', 'Kirjuta lühidalt ja hoia alles. Mooduli 4 alguses võrdled seda oma uue plaaniga.',
  ['Minu eksam (kuupäev) või millal otsustan', 'Mida palun tööandjalt', 'Mida asutus nõuab ühe lausega', 'Mida teen järgmisel korral paremini?'], 1), 'Õpilane paneb mooduli kokku: oma eksam, palve tööandjale ja asutuse nõue ühe lausega — moodul 4 algab sellest.');
const analyse5 = stage(purpose(block('015_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnavõtt on parem?',
  instruction: 'Kaks kolleegi rääkisid koosolekul lifti remondist. Kumb sõnavõtt vastab paremini eksami kriteeriumidele?',
  options: [
    { id: '1', label: '„Liftiga on jälle mingi jama. Keegi ei tea täpselt, mis toimub. Ma arvan, et kaste tuleb nüüd trepist tassida ja see on väga ebaõiglane, sest meil on raske töö. Aitäh.”' },
    { id: '2', label: '„Tahaksin selgitada lifti remonti. Lift suletakse 1.–14. märtsini. Raskeid saadetisi tuuakse sel ajal kaubaliftiga, mis broneeritakse administraatori kaudu päev ette. Minu ettepanek: paneme broneeringud ühisesse kalendrisse. Nii ei jää ükski saadetis ukse taha.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis on teises sõnavõtus olemas (ülesehitus, kes, mis kuupäevaks, ettepanek)? Mida parandad oma sõnavõtus?', minWords: 20, carry: '',
}), 'Õpilane hindab sõnavõttu eksami kriteeriumide järgi ja parandab enda oma.'), 6, 18, 'Analüüsi ja kontrolli');
const crit5 = criteria('015_p_criteria', [
  { name: 'Ülesehitus', d0: 'Sõnavõtul ei olnud algust ega lõppu.', d1: 'Oli nõue või ettepanek, aga mitte mõlemad.', d2: 'Sissejuhatus, nõue, kellelt, tähtajad, ettepanek ja lõpp.' },
  { name: 'Täpsus', d0: 'Ma ajasin kuulujutu ja reegli segi.', d1: 'Enamik fakte oli õiged, üks tähtaeg või inimene puudus.', d2: 'Kõik faktid, ka uus info, olid õiged ja ma ütlesin, kellelt mida nõutakse.' },
  { name: 'Küsimus', d0: 'Ma ei vastanud kolleegi küsimusele.', d1: 'Vastasin üldiselt.', d2: 'Vastasin konkreetselt või ütlesin, kuidas saan teada.' },
  { name: 'Keel', d0: 'Palju vigu, mis segavad mõistmist.', d1: 'Vead ei sega, umbisikuline tegumood osaliselt õige.', d2: 'Umbisikulised vormid eri aegades on õiged, sõnavara on mitmekesine.' },
]);
const desk5 = answersAtHome('015_t_desk', 'Kolleegi küsimused, asutuse vastus ja võti', [
  'Kolleegi küsimused (kaart B): „Olen eesti keelt rääkinud juba kakskümmend aastat. Miks peab minu keeleoskust kontrollima?” · „Mis saab, kui eksam ei õnnestu — kas siis vallandatakse?” · „Kes maksab, kui pean eksamit kordama?”',
  `Asutuse vastus (uudis): ajutine asendus on lubatud kuni ${COVER_LIMIT} kuud, kui klient saab soovi korral eesti keeles vastuse kolleegilt. 18. septembri eksamile registreerunud esitavad tunnistuse ${estDate(SEPT_DUE, { case: 'ks' })}.`,
  'Paranda ise: 1) tehti / on tehtud · 2) Tunnistust ei esitatud · 3) registreeriti · 4) makstaks.',
  `Võimalikud vastused kolleegile: 1) Kes õppis eesti õppekeelega koolis, esitab lõputunnistuse; teistel kontrollitakse, sest nõue kehtib ametikohale. 2) Ei — registreerud uuele eksamile, tööandja teatab sellest ja tavaliselt antakse lisaaega. 3) Korduseksam on tasuta, kui eelmisel korral osalesid; ilma põhjuseta puudumisel ${NO_SHOW} €.`,
]);
const letter5 = purpose(B.examWriting('015_t_letter', 'Kirjutamine: kiri osakonnajuhatajale.', 'Kirjuta ilma näidiseta, umbes 140 sõna.', 'poolametlik', {
  situation: `Kristi soovitas sul kirjutada osakonnajuhataja Marika Lepale. Sa vajad eksamiks valmistumiseks tööandja tuge (vaata oma otsust tunnis 13). Kui otsustasid õppida ise, palu ainult vaba eksamipäeva.`,
  points: ['kirjuta, miks pöördud', 'selgita oma eksamiplaani (kuupäev või millal otsustad)', 'esita oma palve ja põhjenda, mis kasu on sellest firmale', 'paku, kuidas sinu vahetused kaetakse'],
  words: [120, 160], opening: 'Lugupeetud proua Lepp!', closing: 'Lugupidamisega',
}), 'Harno W1: poolametlik kiri juhile — register, neli sisupunkti, oma juhtum, ilma näidiseta.');
const speak5 = purpose({ ...B.speaking('015_t_speak', 'Rääkimine: uus teemakaart.',
  'Töökoosolek: räägi 1 minut teemal „Alates 1. märtsist salvestatakse kliendikõned”. Faktid: kõned salvestatakse kvaliteedi kontrolliks; klienti teavitatakse kõne alguses; salvestisi hoitakse kuus kuud; töötaja võib oma kõnesid kuulata. Mõtle 2 minutit, siis salvesta ühe korraga.',
  ['Mida tehakse?', 'Mida see meile tähendab?', 'Ettepanek'], [50, 70]) },
'Harno S1 kodus: uus teema, sama vorm — õpetaja paneb hinde 25-st.');
const READ_15 = [
  'Kui inimene kolib, peab ta oma uue elukoha registreerima 30 päeva jooksul. [[Seda saab teha internetis, kohalikus omavalitsuses või postiga.]] Paljud unustavad selle, sest kolimise ajal on palju muud tegemist. Hiljem tuleb aga sageli välja, et vana aadress tekitab probleeme.',
  'Elukoha aadressist sõltub, millisele omavalitsusele makstakse osa inimese tulumaksust. [[Selle rahaga korraldatakse näiteks lasteaedu, teede hooldust ja ühistransporti.]] Seepärast on linnadel ja valdadel hea meel, kui elanikud on õigesti registreeritud.',
  'Registreeritud elukoht mõjutab ka inimese enda elu. [[Näiteks lasteaiakoht antakse sageli neile peredele, kes elavad samas linnas.]] Mõnes linnas saavad registreeritud elanikud ühistranspordis tasuta sõita. Mujalt tulnud inimene maksab piletiraha.',
  'Kui elatakse üürikorteris, on registreerimiseks vaja omaniku nõusolekut. [[Nõusolek antakse kirjalikult või omanik kinnitab selle ise internetis.]] Kui omanik esitab avalduse koos üürnikuga, ei ole eraldi nõusolekut vaja.',
  'Avaldus vaadatakse läbi kümne tööpäeva jooksul. [[Kui avalduses on viga, võetakse inimesega ühendust.]] Kui kõik on korras, kantakse uus aadress registrisse ja inimesele saadetakse teade.',
  'Vale aadressi tõttu võivad olulised kirjad kaduma minna. [[Ametlikud teated saadetakse alati registris olevale aadressile.]] Kui inimene neid kätte ei saa, ei muuda see kirjas oleva tähtaja kehtivust.',
  'Elukoha registreerimine on tasuta. [[Seda ei pea tegema siis, kui inimene sõidab lühikeseks ajaks puhkusele.]] Lühike reis ei muuda elukohta. Kui aga keegi kolib mitmeks kuuks teise riiki, tuleb ka sellest teatada.',
  'Kõige lihtsam on registreerida elukoht kohe pärast kolimist. [[Nii ei unune see ja kõik teated jõuavad õigeaegselt kohale.]] Kes ei ole kindel, kas tema andmed on õiged, saab neid igal ajal kontrollida riigiportaalis.',
];
const read5 = purpose(B.bankText('015_t_read', 'Lugemine: vali lause.', 'Loe artiklit. Pane igasse lünka pangast sobiv lause. Üks lause jääb üle. Tee ülesanne ilma abita, umbes 20 minutit.', 'Miks elukoht registreerida?',
  [...READ_15, `*${NOTE}*`].join('\n\n'), ['Elukoha registreerimise eest tuleb maksta riigilõivu.'], 'g_read'),
'Mooduli lõpp (R4, uus tekst, 8 lünka, üks lause üle): lugemise hinne 25-st, võrdlus eelmise kaitsega.');
const LISTEN_15 = [
  'Jaan: Tere, siin „Rahakott”. Täna räägime parkimistrahvidest. Stuudios on linna parkimiskorralduse spetsialist Helle Rand. Tere!',
  'Helle: Tere!',
  'Jaan: Kui palju trahve linnas tehakse?',
  'Helle: Eelmisel aastal tehti umbes sada tuhat parkimistrahvi. Neist vaidlustati ligikaudu iga kümnes. Ja peaaegu pooled vaidlustustest rahuldati.',
  'Jaan: See on päris palju. Miks nii paljud vaidlustused õnnestuvad?',
  'Helle: Sageli oli parkimine tegelikult tasutud, aga autojuht sisestas mobiilis vale autonumbri. Kui ta saab näidata, et makse tehti õigel ajal, trahv tühistatakse.',
  'Jaan: Kuidas trahvi vaidlustada?',
  'Helle: Vaidlustus esitatakse kirjalikult kolmekümne päeva jooksul. Seda saab teha linna kodulehel. Lisada tuleb tõendid, näiteks pangaväljavõte, ekraanipilt või foto liiklusmärgist.',
  'Jaan: Kas trahvi tuleb vaidlustamise ajal ikkagi maksta?',
  'Helle: Ei pea. Kuni otsust ei ole tehtud, maksmise tähtaeg peatub. Otsus tehakse tavaliselt kahe nädala jooksul ja saadetakse e-postiga.',
  'Jaan: Mis juhtub, kui keegi trahvi üldse ei maksa?',
  'Helle: Siis saadetakse meeldetuletus. Kui ka sellele ei reageerita, antakse asi inkassofirmale ja summa kasvab. Seepärast soovitan mitte oodata.',
  'Jaan: Kuulajad küsivad ka talve kohta. Kui lumi katab märgi, kas siis võib parkida?',
  'Helle: Kui märki ei ole võimalik näha, on see hea põhjus vaidlustamiseks. Tehke kindlasti foto, kus on näha kuupäev ja kellaaeg.',
  'Jaan: Kas vaidlustuse vaatab läbi sama ametnik, kes trahvi tegi?',
  'Helle: Ei. Vaidlustused vaadatakse läbi eraldi osakonnas, nii on otsus erapooletu. Kui inimene ei ole ka selle otsusega rahul, võib ta pöörduda kohtusse, aga seda juhtub harva.',
  'Jaan: Paljud parkivad nüüd mobiiliäpiga. Mida soovitate neile?',
  'Helle: Kontrollige pärast makset alati, kas äpp näitab õiget autonumbrit ja tsooni. Ärge unustage ka parkimist lõpetada, muidu maksate kauem, kui seisite. Ekraanipilt makse kinnitusest on parim tõend, kui hiljem tekib küsimusi.',
  'Jaan: Ja viimane küsimus: mis on kõige sagedasem viga?',
  'Helle: Inimesed arvavad, et pühapäeval on parkimine kõikjal tasuta. Kesklinnas see nii ei ole. Lugege alati tänava ääres olevat silti.',
  'Jaan: Aitäh, Helle Rand!',
];
const listen5 = purpose(B.listening('015_t_listen', 'Kuulamine: raadio „Rahakott” (10 lünka).',
  'Loe enne laused läbi (1 minut). Kuula intervjuud kaks korda. Kirjuta igasse lünka 1–2 sõna. Tee ilma abita.', LISTEN_15, [
    'Eelmisel aastal tehti umbes [sada tuhat|100 000|100000] parkimistrahvi.',
    'Trahvidest vaidlustati ligikaudu [iga kümnes].',
    'Vaidlustustest rahuldati peaaegu [pooled|pool].',
    'Sageli sisestas autojuht mobiilis vale [autonumbri|numbri].',
    'Vaidlustamiseks on aega [30 päeva|kolmkümmend päeva].',
    'Tõendiks sobib näiteks [pangaväljavõte|ekraanipilt|foto].',
    'Vaidlustamise ajal maksmise tähtaeg [peatub].',
    'Otsus tehakse tavaliselt [kahe nädala] jooksul.',
    'Kui trahvi ei maksta, antakse asi lõpuks [inkassofirmale].',
    'Kesklinnas ei ole parkimine [pühapäeval|pühapäeviti] tasuta.',
  ]),
'Mooduli lõpp (L3, uus intervjuu, 10 lünka): kuulamise hinne 25-st, võrdlus eelmise kaitsega.');
const module5 = purpose(B.planning('015_t_module', 'Mooduli 3 lõpp: sinu hinded.', 'Õpetaja paneb igale osale punktid 25-st. Võrdle neid eelmise mooduli kaitsega. Siht on igas osas vähemalt 20 punkti 25-st. Kui saad vähem, aruta vead õpetajaga läbi ja proovi uut ülesannet.',
  ['Lugemine: täna … / 25 (eelmine kaitse … / 25)', 'Kuulamine: täna … / 25 (eelmine kaitse … / 25)', 'Kirjutamine: täna … / 25 (eelmine kaitse … / 25)', 'Rääkimine: täna … / 25 (eelmine kaitse … / 25)', 'Kus läks paremini kui eelmisel korral?', 'Mida proovin uuesti?'], 1), 'Õpilane näeb oma edenemist eksami skaalal.');
const questions5 = purpose(B.planning('015_t_questions', 'Kui õppisid üksi: vasta kolleegi küsimustele.', 'Ava all „Kolleegi küsimused” ja vasta igale küsimusele 2–3 lausega.', ['Küsimus 1', 'Küsimus 2', 'Küsimus 3'], 1), 'Üksi õppija vastab kolleegi küsimustele kirjalikult.');
const vocab5 = vocab('015_t_vocab', 'sõnavõtt, koosolek, kolleeg, tähtaeg, ettepanek, ettepanekut tegema, mure, rahustama, selgitama, osakonnajuhataja, lühidalt, kokkuvõttes', ['tegevuskava', 'tunnistus', 'asendus']);
const TEACHER_PAGE_5 = {
  goal: 'Защита модуля: Harno S1 — минутное выступление на собрании команды «что требует учреждение» (кто, что, к какому сроку, что это значит для команды, предложение), вопрос коллеги Расмуса по карточке B, ответ учреждения и 30-секундное дополнение; дома W1 письмо руководителю отдела со своей просьбой, новый S1, R4 и L3 на новом материале. Повтор: umbisikuline tegumood во всех временах.',
  core: [2, 5], alt: 4,
  short: 'Если 45 минут: Meenuta → голос Кристи + данные + карточка → заметки 2 мин → выступление + вопрос → новость → 30 секунд. Paranda ise и анализ — дома.',
  hook: 'Без подсказки: «Kui sa peaksid kolleegidele ühe minutiga ütlema, mida Keeleamet nõuab, mis oleks esimene lause?»',
  plan: [
    '0–7: Meenuta — обзор команды и совет по Ольге (по памяти, затем полоса).',
    '7–22: Avasta — цель → голосовое Кристи (один раз) → диаграмма команды → карточка темы (как в Harno S1) → заметки 2 минуты.',
    '22–30: Märka — «Paranda ise»: четыре ошибки модуля в безличных формах.',
    '30–42: Harjuta — пробное выступление в паре по заметкам (60 секунд, таймер), исправить одно.',
    '42–72: Kasuta — выступление + вопрос коллеги (карточка B) → запись → новость (ответ учреждения) → что сказать за 30 секунд → полоса модуля.',
    '72–80: Analüüsi — два выступления о парковке по критериям Harno.',
    '80–90: Kontrolli — самооценка. Дома: W1 письмо руководителю отдела, новый S1, R4 и L3 на новом материале (без Abi до сдачи).',
  ],
  sources: `Хорошее выступление: введение («Tahaksin lühidalt selgitada…»), требование и kellelt (клиентам — B2, без клиентов — B1, эстонское образование — аттестат), сроки (план работодателя ${estDate(PLAN_DUE)}, сертификаты ${estDate(LEVEL_DUE)}), что это значит для команды (${TEAM.missing} из ${TEAM.all}; работника не штрафуют, экзамен бесплатный), предложение (зарегистрироваться к ${estDate(HR_DUE)}, курс за счёт фирмы при экзамене до ${estDate(PAID_UNTIL)}), итог. Вопросы Расмуса — в ключе; ответы см. заметку у блока. Новость: временная замена ≤ ${COVER_LIMIT} месяцев разрешена, если клиент может получить ответ на эстонском у коллеги → замена Ольги ${estDate(COVER.from)}–${estDate(COVER.to)} допустима при этом условии; экзамен ${EXAMS[2].label} → сертификат до ${estDate(SEPT_DUE)}. Все советы урока 14 остаются защитимыми: A — можно, экзамен не срочен; B — можно, если есть другое решение; C — ответ получен. Выбор 30 секунд: A/B/C допустимы, если факты точны. Письмо W1 (${BOSS}): повод, план экзамена, просьба по решению урока 13 (D — только выходной на экзамен), польза для фирмы, замена смен; регистр «Teie», «Lugupeetud proua Lepp!». Для ведомости: R4 = верные × 25 / 8; L3 = верные × 2,5; W и S — пять критериев по 0–5 (W: выполнение задачи, регистр, связность, лексика, грамматика и орфография; S: выполнение задачи, связность, беглость и понятность, лексика, грамматика). 0 — нет материала, 3 — частично, 5 — самостоятельно и точно. Ключ R4: 1 internetis… · 2 Selle rahaga… · 3 Näiteks lasteaiakoht… · 4 Nõusolek antakse… · 5 Kui avalduses on viga… · 6 Ametlikud teated… · 7 Seda ei pea tegema… · 8 Nii ei unune…; лишнее — riigilõiv. Ключ L3: 1 sada tuhat · 2 iga kümnes · 3 pooled · 4 autonumbri · 5 30 päeva · 6 pangaväljavõte / ekraanipilt / foto · 7 peatub · 8 kahe nädala · 9 inkassofirmale · 10 pühapäeval.`,
  groups: 'Пара: A — выступает, B — коллега Расмус с вопросами (карточка B), затем смена (тема парковки). Один на один: вы — Расмус. Группа 3–4: выступающий + Расмус + двое оценивают по критериям Harno.',
  errors: [
    'Читает готовый текст — попросите говорить по ключевым словам.',
    '«Kontroll tehtud» — kontroll tehti / on tehtud.',
    '«Klienditeenindajale nõutakse» — klienditeenindajalt.',
    'Нет сроков — спросите «Mis kuupäevaks?»',
    'Выходит за 70 секунд — таймер; потренируйте сокращение.',
  ],
  notes: [
    'Голосовое Кристи (текст): «' + KRISTI_15 + '»',
    'Карточка B (вопросы коллеги) — в ключе у «Sõnavõtt ja kolleegi küsimus». Новость — после выступления; на бумаге прочитайте её вслух.',
    NOTE,
    'Оценка 0/1/2 + «pole andmeid»: Ülesehitus · Täpsus · Küsimus · Keel. Плюс R, L, W, S из 25 — сравнить с прошлой защитой.',
  ],
};

export const MODULE = {
  audioSpeed: 0.87, // tools/listening-audio: TartuNLP reads fast; exam recordings must be calm (as module 1)
  id: 'b2v7-module-03',
  course: 'b2v7',
  title: 'Asutuse vastus',
  level: 'B2',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu olukord, allikad ja reegel.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri, häälsõnum ja kordamine.' },
  },
};

export const LESSONS = {
  [L1]: {
    noGames: true, // V7: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Kuulujutt või reegel?',
    canDo: 'Ma loen ametlikku kirja, eristan kuulujuttu ja reeglit, selgitan, kes peab mida tegema ja mis kuupäevaks, ning kasutan umbisikulist tegumoodi olevikus ja minevikus.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Tiimi sõnumid, Mari nõuanne ja Keeleameti kiri.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Kes peab? Helista nõustajale ja vali esimene samm.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum tiimile ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_1,
    discover: [stage(recall1, 1, 7, 'Meenuta'), missed1, stage(goal1, 2, 15, 'Avasta'), team1, mari1, letter1, read1, table1, help1, stage(notice1, 3, 8, 'Märka'), rule1, mine1],
    practice: [stage(who1, 4, 12, 'Harjuta'), whoHelp1, call1, twist1, first1, carry('011', 'Tunni 12', '', ['Minu esimene samm (A–D)', 'Tähtajad, mida tean', 'Kes peab mida tegema?', 'Mida pean veel küsima?']), analyse1, newCase1, newCaseTalk1, crit1],
    transfer: [chatFix1, voice1, vocab1, harjuta('011_t_harjuta', 'umbisikuline tegumood olevikus ja lihtminevikus'), desk1],
  },
  [L2]: {
    noGames: true,
    title: 'Millisele eksamile?',
    canDo: 'Ma leian juhendist registreerimise reeglid, arvutan tähtajad, küsin eksamikeskusest puuduvat infot ja valin eksami; kasutan vorme on/oli + -tud.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Eksamikeskuse juhend, kuupäevad ja infotelefon.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista eksamikeskusesse ja vali eksam.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Vastus personaliosakonnale ja häälsõnum Jelenale.' },
    },
    teacherPage: TEACHER_PAGE_2,
    discover: [stage(recall2, 1, 7, 'Meenuta'), missed2, stage(goal2, 2, 15, 'Avasta'), guide2, dates2, info2, infoNote2, stage(notice2, 3, 8, 'Märka'), rule2, mine2],
    practice: [stage(calc2, 4, 12, 'Harjuta'), calcHelp2, call2, twist2, plan2, carry('012', 'Tunni 13', '', ['Minu valik (A–D)', 'Eksami kuupäev ja koht või „veel ei tea”', 'Registreerimise tähtaeg või mis kuupäevaks otsustan (D)', 'Mis jäi lahtiseks?']), analyse2, newCase2, newCaseTalk2, crit2],
    transfer: [hrMail2, voice2, vocab2, harjuta('012_t_harjuta', 'umbisikuline täis- ja enneminevik (on / oli + -tud)'), desk2],
  },
  [L3]: {
    noGames: true,
    title: 'Mida peab tööandja?',
    canDo: 'Ma eristan tööandja kohustust ja vabatahtlikku tuge, arvutan õppimise aja, pean tiimijuhiga läbirääkimisi ja sõnastan oma palve; kasutan vorme -taks ja oleks + -tud.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Raadiointervjuu ja firma kursused.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta tunnid, räägi Kristiga ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sõnum Rasmusele ja häälsõnum Marile.' },
    },
    teacherPage: TEACHER_PAGE_3,
    discover: [stage(recall3, 1, 7, 'Meenuta'), missed3, stage(goal3, 2, 15, 'Avasta'), radio3, ads3, duty3, help3, stage(notice3, 3, 8, 'Märka'), rule3, mine3],
    practice: [stage(calc3, 4, 12, 'Harjuta'), calcHelp3, talk3, twist3, ask3, carry('013', 'Tunni 14', 'Kirjuta üles ka see, mida Kristi lubas ja kellele pead kirjutama.', ['Minu palve (A–D)', 'Mitu tundi jõuan enne eksamit õppida?', 'Mida Kristi lubas ja mida mitte?', 'Kellele kirjutan ja mis kuupäevaks?']), analyse3, newCase3, newCaseTalk3, crit3],
    transfer: [rasmus3, voice3, vocab3, harjuta('013_t_harjuta', 'umbisikuline tingiv kõneviis (-taks, oleks + -tud)'), desk3],
  },
  [L4]: {
    noGames: true,
    title: 'Keda nõue puudutab?',
    canDo: 'Ma rakendan reeglit eri inimeste kohta, küsin puuduvaid andmeid, annan ebaselges juhtumis põhjendatud soovituse ja teen umbisikulisest reeglist isikliku juhendi.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi palve ja Keeleameti küsimused-vastused.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Jaota tiim, helista personaliosakonda ja anna soovitus.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Ülevaade Kristile ja koosoleku proov.' },
    },
    teacherPage: TEACHER_PAGE_4,
    discover: [stage(recall4, 1, 7, 'Meenuta'), missed4, stage(goal4, 2, 15, 'Avasta'), kristi4, faq4, read4, stage(notice4, 3, 8, 'Märka'), rule4, mine4],
    practice: [stage(sort4, 4, 12, 'Harjuta'), sortHelp4, hr4, team4, twist4, olga4, carry('014', 'Tunni 15', '', ['Kes vajab B2? Kes ei pea keeletunnistust esitama?', 'Minu soovitus Olga kohta', 'Minu enda plaan (eksam, palve)', 'Mida ütlen koosolekul esimesena?']), analyse4, newCase4, newCaseTalk4, crit4],
    transfer: [overview4, rehearse4, vocab4, harjuta('014_t_harjuta', 'nõudma kellelt mida; reeglist juhend'), desk4],
  },
  [L5]: {
    noGames: true,
    title: 'Kaitse: mida asutus nõuab',
    canDo: 'Ma räägin koosolekul ühe minuti, mida asutus nõuab, kellelt ja mis kuupäevaks, vastan kolleegi küsimusele, annan uue info lühidalt edasi ja kirjutan juhile poolametliku kirja.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kristi palve, tiimi andmed ja teemakaart.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Sõnavõtt, kolleegi küsimus ja asutuse vastus.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri juhile, uus sõnavõtt, lugemine ja kuulamine.' },
    },
    teacherPage: TEACHER_PAGE_5,
    discover: [stage(recall5, 1, 7, 'Meenuta'), missed5, stage(goal5, 2, 15, 'Avasta'), kristi5, stats5, card5, plan5, help5, stage(notice5, 3, 8, 'Märka'), rule5],
    practice: [try5, talk5, talkRec5, twist5, keep5, carry5, analyse5, crit5],
    transfer: [letter5, speak5, read5, listen5, module5, questions5, vocab5, harjuta('015_t_harjuta', 'kogu mooduli umbisikuline tegumood'), desk5],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '012_p_calc': [
    `Registreerimise lõpp = eksam − ${REG_BEFORE} päeva: ${EXAMS.map((e) => `${e.label} → ${estDate(regClose(e.id))}`).join('; ')}. Päevi tänasest (${estDate(DAY[12])}): ${EXAMS.map((e) => `${e.label} ${byBranch(EXAM_ROWS, 'toReg')[e.id]}`).join(', ')}.`,
    `Päevi eksamist 30. septembrini: ${EXAMS.map((e) => `${e.label} ${byBranch(EXAM_ROWS, 'toDue')[e.id]}`).join(', ')}. Tulemus tuleb ${RESULT_DAYS} päeva jooksul, seega septembri tulemus (${byBranch(EXAM_ROWS, 'toDue').S} < ${RESULT_DAYS}) ei pruugi tähtajaks jõuda.`,
  ],
  '013_p_calc': [
    `Kursusel kokku = tunde nädalas × nädalaid: ${HOURS_ROWS.map((r) => `${r.branch} ${String(r.perWeek).replace('.', ',')} × ${r.weeks} = ${String(r.course).replace('.', ',')}`).join('; ')}.`,
    `Iseseisvalt = ${HOURS_GOAL} − kursus: ${HOURS_ROWS.map((r) => `${r.branch} ${String(r.self).replace('.', ',')}`).join('; ')}.`,
  ],
};

// on paper there is no „Abi 1/3” button: every help block of V7 prints its steps in small type under the task
for (const lesson of Object.values(LESSONS)) {
  for (const phase of ['discover', 'practice', 'transfer']) (lesson[phase] || []).forEach((b) => { if (b.type === 'hints') b.data = { ...b.data, printSteps: true }; });
}
