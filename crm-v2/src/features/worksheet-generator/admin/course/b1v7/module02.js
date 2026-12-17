// „B1 V7 pilot” module 2 „Tervis ja heaolu” (5 lessons, methodology V7 — docs/V7_PILOT.md, pattern of module01.js).
// Five separate everyday health problems, no continuous storyline: the learner is the hero of each one and decides
// with numbers; a pair task with a closed card B, news that changes the decision, a 2-minute transfer, criteria 0/1/2.
// 6 Ma jäin haigeks → 7 Apteegis → 8 Puudumine ja uued ajad → 9 Liikumine → 10 Tervisepäev.
// Grammar axis of the module: the two infinitives after verbs and phrases (pean minema / tuleb helistada; hakkan käima,
// käin ujumas; soovitan magada) and time phrases of instructions (kolm korda päevas, pärast sööki).
// All prices, people and places are invented learning material; health facts are simplified for learners (not advice).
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
const eur = (n) => `${Number(n).toFixed(2).replace('.', ',').replace(',00', '')} €`;
// the decision travels on paper (Astra 2026-12-17): a carry strip at the end of „Otsusta”, the next lesson starts from
// memory and then compares; a learner who missed the lesson takes the marked example in „Mul jäi eelmine tund vahele”
const carry = (lesson, next, hint = '') => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`,
  ['Minu otsus', 'Arv või aeg', 'Kokkulepe', 'Mis jäi lahtiseks?'], 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
const missed = (lesson, prev, example) => block(`${lesson}_d_nolesson`, 'hints', 'white', '', { title: `Mul jäi eelmine tund vahele (tund ${prev}).`, printSteps: true, steps: [example] }, 'half');
const photo = (lesson, id, file, alt, caption, aspect = '4:3', width = 'half') => block(id, 'image', 'white', '', { img: { src: `/textbook-art/b1v7/${lesson}/${file}` }, alt, caption, aspect, bubble: '' }, width);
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

// ==== LESSON 6 „Ma jäin haigeks” — where to get help today; final: decide ==========================================
const L6 = 'b1v7-006';
const CARE = [
  { id: 'A', name: 'Perearst', fee: 0, ride: 1.5, way: 25, visit: 20 },
  { id: 'B', name: 'Erakliinik', fee: 55, ride: 12, way: 15, visit: 30 },
  { id: 'C', name: 'Nõuandeliin 1220', fee: 0, ride: 0, way: 0, visit: 15 },
];
const careCost = (c) => c.fee + 2 * c.ride;
const careTime = (c) => 2 * c.way + c.visit;
const KADRI_6 = 'Tere! Kuulsin, et sa oled haige. Helista kõigepealt numbrile 1220, seal vastab õde ööpäev läbi. Kõne hind sõltub sinu telefonipaketist. Aga pea meeles: õde ei kirjuta tõendit. Kui sul on vaja haiguslehte või tõendit, pead minema perearsti juurde või helistama perearstikeskusesse.';
const situ6 = block('006_d_situ', 'text', 'white', '', {
  heading: 'Esmaspäeva hommik',
  text: 'Kell on 8. Sul on palavik **38,5** ja kurk valutab. **Kolmapäeval kell 10** on kursusel kontrolltöö. Täna pead otsustama, kust abi saada.',
}, 'half');
const recall6 = purpose(B.planning('006_d_recall', 'Minu sümptomid ja minu töö.',
  'Kirjuta, mis sul on. Seejärel meenuta peast tundi 5 ja võrdle ribaga „Minu otsus”: kas töötad ja millal on järgmine vahetus? Kui sa ei tööta, kirjuta „Mul ei ole vahetust”.', ['Mis valutab? Mis temperatuur?', 'Järgmine vahetus (või „Mul ei ole vahetust”)', 'Kellele pead veel teatama?', 'Mida tahan teada?'], 1),
  'Õpilane kirjeldab oma probleemi enne valikuid — sõnavara aktiveerub.');
const missed6 = missed('006', 5, 'Näide: töötad raamatukogus teisipäeviti kell 16–19 (4 vahetust kuus, 72 €). Järgmine vahetus on homme, teisipäeval.');
const times6 = purpose(B.planning('006_d_times', 'Millal saan abi?',
  'Täida kõne ajal ja pärast kõnet. Kui midagi ei selgunud, jäta tühjaks.', ['Neljapäev kell 9.00 — tavaline vaba aeg', 'Tagasihelistamine: …', 'Varasem aeg täna: …', 'Tõend: olemas / ootan / ei saa'], 1),
  'Ajajoon näitab, mida kõne muutis: tänane aeg ja tõend selguvad ainult küsides.');
const options6 = block('006_d_options', 'text', 'white', '', {
  heading: 'Kolm võimalust',
  text: [
    `**A · Perearst.** Visiit ${CARE[0].fee} €. Bussiga ${CARE[0].way} min, pilet ${eur(CARE[0].ride)}. Vaba aeg: neljapäeval kell 9.`,
    `**B · Erakliinik.** Visiit ${CARE[1].fee} €. Taksoga ${CARE[1].way} min, ${eur(CARE[1].ride)} ühes suunas. Vaba aeg: täna kell 16.`,
    `**C · Perearsti nõuandeliin 1220.** Kõne hind sõltub telefonipaketist (sinu paketis on kõne tasuta). Ööpäev läbi. Õde annab nõu telefoni teel, tõendit ei kirjuta.`,
  ].join('\n\n'),
}, 'half');
const kadri6 = block('006_d_kadri', 'chat', 'white', 'g_read', {
  title: 'Kadri saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kus vastatakse ööpäev läbi? Mida seal ei saa? Kuhu pead pöörduma tõendi jaoks?',
  people: [{ id: 'kadri', name: 'Kadri', initials: 'K' }],
  messages: [{ from: 'kadri', text: '', time: '08:12', audio: voice(L6, 'kadri-6.mp3', 21), transcript: KADRI_6 }],
}, 'half');
const notice6 = block('006_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **pean minema** arsti juurde.',
    '2) **Tuleb helistada** perearstikeskusesse.',
    '3) Ma **võin võtta** palavikurohtu.',
    '4) Mul **on vaja puhata**.',
    'Millise sõna järel on tegusõna lõpus -ma ja millise järel -da?',
  ].join('\n'),
}, 'half');
const rule6 = block('006_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**pean, lähen, hakkan** + -ma: pean minema, lähen magama.',
    '**tuleb, võin, tahan, on vaja, ei saa** + -da: tuleb helistada, on vaja puhata.',
    'Vene keeles: *надо идти · нужно позвонить · можно принять*',
  ],
}, 'half');
const mine6 = purpose(B.planning('006_d_mine', 'Minu laused.', 'Kirjuta oma olukorra kohta kolm lauset: üks -ma ja kaks -da vormiga.', ['Ma pean …', 'Mul on vaja …', 'Ma ei saa …'], 1),
  'Õpilane kasutab kohe mõlemat tegevusnime oma olukorras.');
const calc6 = purpose(block('006_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Kui palju raha ja aega kulub?',
  instruction: 'Arvuta iga võimaluse hind ja aeg. Sõit on edasi-tagasi. Nõuandeliini kõne on sinu paketis tasuta.',
  columns: CARE.map((c) => c.id),
  rows: [
    { label: 'Visiidi tasu', values: CARE.map((c) => c.fee), unit: '€' },
    { label: 'Ühe suuna sõiduhind', values: CARE.map((c) => c.ride), unit: '€' },
    { label: 'Sõiduaeg ühes suunas', values: CARE.map((c) => c.way), unit: 'min' },
    { label: 'Visiit või kõne', values: CARE.map((c) => c.visit), unit: 'min' },
  ],
  ask: [
    { key: 'cost', label: 'Raha kokku', answers: CARE.map(careCost), unit: '€' },
    { key: 'time', label: 'Aega kokku', answers: CARE.map(careTime), unit: 'min' },
  ],
  unit: '',
}), 'Arvutus näitab hinna ja aja, mitte veel parimat valikut: see sõltub uudisest.');
const help6 = help('006_p_help', ['Raha = visiit + 2 × sõit. B: 55 + 2 × 12.', 'Aeg = 2 × tee + visiit. A: 2 × 25 + 20.']);
const call6 = stage(purpose(teach(block('006_p_call', 'infogap', 'white', 'g_use', {
  title: 'Helista perearstikeskusesse.',
  instruction: 'Õpetaja annab ühele teist registraatori kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja registraator. Seejärel vahetage rollid: teine patsient helistab lapse pärast.',
  roleA: 'Sa oled haige (palavik 38,5, kurk valutab). Ütle oma nimi ja sünniaeg (mõtle välja). Küsi: **millal saab arsti juurde**, **kas täna on võimalik**, **mida kaasa võtta**, **kas saab tõendi kursusele**. Kirjuta vastused üles.',
  roleB: 'Sa oled perearstikeskuse registraator. Küsi alguses nime ja sünniaega. Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** tavaline vaba aeg on neljapäeval kell 9. **Ägeda haige aeg** on täna kell 14.30 — ainult siis, kui patsient kirjeldab sümptomeid (palavik üle 38). Kaasa ID-kaart. Tõendi kursusele kirjutab arst pärast visiiti. Arst võib ka tagasi helistada kell 12–13.\n\n**Rollivahetus (laps on haige):** lapsele on täna aeg kell 15.00 pereõe juures. Kaasa lapse ID-kaart või sünniaeg. Kui laps hingab raskelt või ei reageeri, helistage kohe 112.',
  foundPrompt: 'Patsient: mida sa teada said? (aeg, mida kaasa võtta, tõend)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe registraatori vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — пациент, вы — регистратор по карточке B (в ключе). «Ägeda haige aeg 14.30» — только если ученик описал симптомы.'),
'Infolünk: tänane aeg selgub ainult siis, kui õpilane kirjeldab sümptomeid ja küsib.'), 5, 30, 'Kasuta', 'decide');
const first6 = purpose(B.planning('006_p_first', 'Minu esialgne valik.',
  'Enne uudist: kirjuta oma valik ja üks põhjus.', ['Valin: A / B / C', 'Sest: …'], 1),
  'Esialgne valik jääb paberile, et pärast uudist oleks näha, mis muutus.');
const twist6 = block('006_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kursus kirjutas.',
  lockText: 'Ava alles pärast kõnet.',
  from: 'Keelekursus',
  text: '„Kontrolltööst võib puududa ainult **arsti tõendiga**. Ilma tõendita maksab uus kontrolltöö 15 €.” Kas sinu valik muutub?',
});
const choice6 = purpose(block('006_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu valik.',
  instruction: 'Arvesta kõnega ja uudisega. Kust sa täna abi otsid?',
  options: CARE.map((c) => ({ id: c.id, label: `${c.id} · ${c.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset: miks see, palju maksab, millal saad abi, tõend (olemas / ootan / ei saa) ja millal on järgmine kontakt. Kui sul on vahetus, kellele ja millal teatad? Kasuta pean + -ma ja tuleb / on vaja + -da.',
  minWords: 30, carry: 'arst', carryLabel: 'Minu valik: kust abi',
}), 'Õpilane otsustab raha, aja ja uue tingimuse (tõend) järgi.');
const analyse6 = stage(purpose(block('006_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb helistaja kirjeldab oma muret täpsemalt?',
  instruction: 'Kaks inimest helistavad hambaarstile. Kumb kirjeldab oma muret täpsemalt ja miks on see registraatorile oluline?',
  options: [
    { id: '1', label: '„Tere, mul on hammas haige. Mida teha?”' },
    { id: '2', label: '„Tere! Mul valutab alates eilsest vasak alumine hammas, valu on tugev. Kas teil on täna või homme vaba aega?”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis teeb kõne selgeks? Kirjuta oma kõnest üks sama täpne lause.',
  minWords: 15, carry: '',
}), 'Õpilane näeb, mis teeb pöördumise tõhusaks (sümptom, aeg, küsimus) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const anna6 = block('006_p_anna', 'text', 'white', '', { heading: 'Uus olukord: Anna laps', text: 'Reede õhtu, kell 21. Naabri Anna 4-aastasel pojal on palavik 39. Ta on väsinud, aga joob vähehaaval ja vastab küsimustele. Perearstikeskus on suletud. Anna küsib sinult nõu.' }, 'half');
const annaHelp = block('006_p_anna_help', 'tip', 'white', '', { title: 'Enne kui räägid.', text: '**1220** — nõu telefoni teel, kui lapsel on palavik, aga ta joob ja reageerib. **112** — kohe, kui on oht elule või tervisele: laps hingab raskelt, ei reageeri, tal on krambid. Õppenäide, mitte meditsiiniline nõuanne.' }, 'half');
const annaTalk = purpose({ ...B.speaking('006_p_anna_talk', 'Nõusta Annat.',
  'Räägi 2 minutit, ilma paberita: kuhu Anna peab praegu helistama, mida tal tuleb öelda ja mis märkide korral tuleb kohe helistada 112?',
  ['Kuhu helistada?', 'Mida öelda?', 'Millal 112?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene, teine aeg, ilma tabelita.');
const crit6 = criteria('006_p_criteria', [
  { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma raha või ajata.', d2: 'Valik on põhjendatud hinna, aja ja tõendiga.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud uudisega.', d1: 'Märkasin uudist, aga plaani ei muutnud.', d2: 'Muutsin plaani või põhjendasin, miks jätan selle samaks.' },
  { name: 'Suhtlus', d0: 'Ei küsinud registraatorilt.', d1: 'Küsisin aega, aga ei kirjeldanud sümptomeid.', d2: 'Kirjeldasin sümptomeid ja sain tänase aja või täpse vastuse.' },
  { name: 'Keel', d0: '-ma ja -da vormid puuduvad.', d1: 'Üks või kaks vormi on õiged.', d2: 'Vähemalt kolm vormi on õiged: pean + -ma ja tuleb / on vaja / võin + -da.' },
]);
const desk6 = answersAtHome('006_t_desk', 'Registraatori vastused', [
  'Tavaline vaba aeg: neljapäev kell 9. Ägeda haige aeg: täna kell 14.30 — ainult kui kirjeldad sümptomeid (palavik üle 38).',
  'Kaasa ID-kaart. Tõendi kursusele kirjutab arst pärast visiiti. Arst võib tagasi helistada kell 12–13.',
  'Uudis (loe pärast kõnet): kontrolltööst võib puududa ainult arsti tõendiga; ilma tõendita maksab uus kontrolltöö 15 €.',
  'Rollivahetus (laps): täna kell 15.00 pereõe juures; kaasa lapse ID-kaart või sünniaeg; raske hingamise või reageerimatuse korral kohe 112.',
]);
const mail6 = purpose(teach(B.writing('006_t_mail', 'Kiri õpetajale.',
  'Kirjuta kursuse õpetajale 5–7 lauset: et oled haige, mida arst ütles, millal tuled tagasi ja kuidas saad tõendi. Kasuta pean + -ma ja on vaja + -da.',
  [5, 7], ['pean', 'on vaja', 'tõend', 'Lugupidamisega'], 3),
'Один на один: проверьте -ma/-da после pean / on vaja и вежливое окончание письма.'),
'Kirjalik teade: sama sisu, ametlik register.');
const voice6 = purpose({ ...B.speaking('006_t_voice', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Kuidas sul läheb? Kas said arsti juurde?” Salvesta 60–90-sekundiline vastus.',
  ['Kuhu helistasid?', 'Mida arst ütles?', 'Mida pead tegema?'], [60, 90], 'Ma pidin … · Mul on vaja … · Ma ei saa …') },
'Õpilane räägib sõbrale, kuhu ta helistas ja mida peab tegema — suuline kokkuvõte omaenda sõnadega.');
const TEACHER_PAGE_6 = {
  goal: 'Ученик выбирает, куда обратиться при болезни (семейный врач / частная клиника / линия 1220): расчёт денег и времени, звонок регистратору (инфолакуна), новость о справке, выбор; -ma / -da после глаголов.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → три варианта и голос Кадри → станция 4 (расчёт) → станция 5: звонок → новость → «Minu valik». Märka и анализ — дома.',
  hook: 'Без подсказки: «Sul on palavik ja kolmapäeval kell 10 on kontrolltöö. Mida sa kõigepealt teed? Millal on sinu järgmine vahetus?»',
  plan: [
    '0–7: Meenuta — свои симптомы (без словаря, потом уточнить слова).',
    '7–22: Avasta — три варианта, голос Кадри (задание до прослушивания): 1220 — цена по тарифу (в задаче бесплатно в пакете), справки не дают.',
    '22–30: Märka — pean/lähen/hakkan + -ma; tuleb/võin/on vaja + -da; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — звонок регистратору по карточке B → новость о справке → «Minu valik» с запасным вариантом.',
    '72–80: Analüüsi — какой звонок к стоматологу эффективнее → своя точная фраза.',
    '80–90: Kontrolli — Анна, 2 минуты без бумаги → самооценка. Дом: письмо учителю курса, голосовое Кадри.',
  ],
  sources: `Расчёт: деньги ${CARE.map((c) => `${c.id} ${careCost(c)} €`).join(', ')}; время ${CARE.map((c) => `${c.id} ${careTime(c)} мин`).join(', ')}. После новости 1220 не даёт справку → нужен врач. Сильный ответ: A с «ägeda haige aeg» сегодня 14.30 (если ученик описал симптомы) — 3 €, справка; B — 79 €, сегодня 16; запасной — C для совета до визита. Ключ к справке: звонок на линию 1220 сам по себе справки не даёт; запись на приём ещё не означает получения документа → «Tõend: ootan» — нормальный честный ответ. Три разных начала урока 8: tõend olemas / ootan / ei saa. Обе ветки засчитываются: есть смена — кого и когда предупредить; нет работы («E», например C: 820 − 670 = 150 €, нужно 0 €) — «Mul ei ole vahetust», звонка работодателю нет. B со скидкой: 820 − 785 = 35 €, до цели 100 € нужно ещё 65 €, с библиотекой 107 €. Анна: ребёнок пьёт и реагирует → сейчас 1220; сразу 112 при угрозе жизни или здоровью (тяжело дышит, не реагирует, судороги). Опора дана ученику до задания.`,
  groups: 'Пара: A — пациент, B — регистратор (карточка в ключе), потом смена ролей: второй звонит из-за ребёнка. Один на один: вы — регистратор. Группа 3–4: регистратор + два пациента + наблюдатель отмечает -ma/-da.',
  errors: [
    '«Ma pean minna» — pean minema (-ma).',
    '«Tuleb helistama» — tuleb helistada (-da).',
    '«Mul on palavikku 38» — mul on palavik 38 / mul on 38 kraadi palavikku.',
    'Звонок без симптомов — регистратор даёт только четверг; спросите «Mis sul täpselt on?»',
  ],
  notes: [
    'Голос Кадри (текст): «' + KADRI_6 + '»',
    'Карточка B (регистратор) — в ключе у «Helista perearstikeskusesse». Новость — читать после звонка.',
    'Медицинские данные упрощены для учебных целей; это не медицинский совет.',
    'Мост от модуля 1 (1 мин в Meenuta, по желанию): «Kas sa töötad nüüd? Millal sul on aega arsti juurde minna?» — ученик по памяти называет работу и время из урока 5, затем сверьте с карточкой «пять решений модуля 1» в плане урока 5. Нет урока 5 — пропустите.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 7 „Apteegis” — buy what the doctor said, explain the dose; final: explain ==============================
const L7 = 'b1v7-007';
const MEDS = [
  { id: 'T', name: 'Palavikutabletid', pack: 20, perDay: 4, price: 2.9 },
  { id: 'S', name: 'Kurgusprei', pack: 120, perDay: 12, price: 8.5 },
  { id: 'I', name: 'Imemistabletid', pack: 24, perDay: 8, price: 6.2 },
];
const days = (m) => m.pack / m.perDay;
const perDayPrice = (m) => Math.round((m.price / days(m)) * 100) / 100;
const DOCTOR_7 = 'Tere, siin perearst. Palavikurohtu võtke nii, nagu infolehel on kirjas, ja küsige apteekrilt, kas see sobib teile. Ärge võtke korraga kahte rohtu, milles on sama toimeaine. Kurguspreid kasutage kolm korda päevas pärast sööki. Kui kolme päeva pärast ei ole parem, helistage uuesti.';
const situ7 = block('007_d_situ', 'text', 'white', '', {
  heading: 'Apteeki',
  text: 'Sa oled ikka haige ja pead apteegist rohtu ostma. Sul on **15 €**. Mida osta ja kuidas rohtu võtta?\n\n*Õppenäide: hinnad ja kogused on välja mõeldud. Päriselt loe infolehte ja küsi apteekrilt.*',
}, 'half');
const recall7 = purpose(B.planning('007_d_recall', 'Mida mäletan?',
  'Kõigepealt peast, siis võrdle ribaga „Minu otsus” tunnist 6: kust abi said ja kas tõend on olemas? Mida tahad apteekrilt küsida?', ['Kust sain abi? Tõend: olemas / ootan / ei saa', 'Mis valutab?', 'Minu küsimus apteekrile'], 1),
  'Õpilane kirjutab oma sümptomid ja küsimused apteekrile — need on tema enda vestluse alus.');
const firstPick7 = purpose(block('007_d_first', 'decision', 'blue', 'g_use', {
  title: 'Esimene mõte.',
  instruction: 'Vaata pilti ja hindu. Mida ostaksid kõigepealt? (Hiljem võid muuta.)',
  options: MEDS.map((m) => ({ id: m.id, label: `${m.id} · ${m.name} — ${String(m.price.toFixed(2)).replace('.', ',')} €` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks?', minWords: 5, carry: '',
}), 'Kiire esimene otsus enne juhiseid: hiljem näeb õpilane, kas see muutus.');
const missed7 = missed('007', 6, 'Näide: helistasid perearstikeskusesse ja said ägeda haige aja täna kell 14.30. Tõend: ootan (arst kirjutab pärast visiiti).');
const ask7 = block('007_d_ask', 'tip', 'white', '', { title: 'Kas oled arstiga juba rääkinud?', text: 'Kui ei, kuula arsti näidissõnumit ja märgi, mida pead apteegis ise üle küsima.' }, 'half');
const doctor7 = block('007_d_doctor', 'chat', 'white', 'g_read', {
  title: 'Arst saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Kust vaadata, kuidas palavikurohtu võtta? Mida ei tohi teha? Kuidas kasutada kurguspreid? Millal helistada uuesti?',
  people: [{ id: 'arst', name: 'Perearst', initials: 'P' }],
  messages: [{ from: 'arst', text: '', time: '11:40', audio: voice(L7, 'arst-7.mp3', 20), transcript: DOCTOR_7 }],
}, 'half');
const notice7 = block('007_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Võtke tablett **pärast sööki**.',
    '2) Kasutage kurguspreid **kolm korda päevas**.',
    '3) Võtke tablett **iga kuue tunni järel**.',
    '4) Helistage **kolme päeva pärast**.',
    'Mis vormis on sõna pärast „pärast” ja „enne”? Kuidas ütled „в день”?',
  ].join('\n'),
}, 'half');
const rule7 = block('007_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**enne / pärast** + osastav: enne sööki, pärast sööki.',
    '**… korda päevas / nädalas**: kolm korda päevas. **iga … järel**: iga kuue tunni järel.',
    '**… pärast** (aeg): kolme päeva pärast. Vene keeles: *после еды · три раза в день · через три дня*',
  ],
}, 'half');
const mine7 = purpose(B.planning('007_d_mine', 'Minu juhend.', 'Kirjuta kolm lauset: kuidas sina oma rohtu võtad.', ['… korda päevas', 'enne / pärast …', '… pärast'], 1),
  'Õpilane kirjutab endale juhendi ajamääruste abil — kordamiseks ja apteegivestluseks.');
const calc7 = purpose(block('007_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mitu päeva pakk kestab? (T – palavikutabletid, S – kurgusprei, I – imemistabletid)',
  instruction: 'Infolehel (õppenäide) on kirjas, kui palju päevas kõige rohkem tohib. Arvuta, kui kauaks pakist jätkub, kui kasutada iga päev suurimat lubatud kogust, ja palju see maksab päevas.',
  columns: MEDS.map((m) => m.id),
  rows: [
    { label: 'Pakis (tabletti / pihustust)', values: MEDS.map((m) => m.pack), unit: '' },
    { label: 'Päevas kõige rohkem (infoleht)', values: MEDS.map((m) => m.perDay), unit: '' },
    { label: 'Hind', values: MEDS.map((m) => m.price), unit: '€' },
  ],
  ask: [
    { key: 'days', label: 'Mitu päeva pakist jätkub', answers: MEDS.map(days), unit: '' },
    { key: 'day', label: 'Hind päevas (€)', answers: MEDS.map(perDayPrice), unit: '' },
  ],
  unit: '',
}), 'Arvutus seob juhendi (korda päevas) ja raha.');
const help7 = help('007_p_help', ['Päevi = pakis : päevas. Tabletid: 20 : 4.', 'Hind päevas = hind : päevi. Ümarda sendini.']);
const pharm7 = stage(purpose(teach(block('007_p_pharm', 'infogap', 'white', 'g_use', {
  title: 'Apteegis.',
  instruction: 'Õpetaja annab ühele teist apteekri kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja apteeker. Seejärel vahetage rollid: teine ostab rohtu lapsele.',
  roleA: 'Sul on palavik ja kurk valutab, raha on 15 €. Küsi kõigepealt **oma küsimus** tunni algusest. Siis küsi: **mida soovitate**, **kuidas võtta**, **kas on odavamat**, **kas võib võtta koos teise rohuga**. Kirjuta vastused üles.',
  roleB: 'Sa oled apteeker. Küsi alguses: „Kas teil on allergiaid? Kas võtate praegu muud rohtu?” Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** kurguspreil on odavam variant 5,90 €. Palavikutablette **ei tohi** võtta koos külmetusrohu pulbriga, sest pulbris on sama toimeaine. Imemistablettides on suhkur. Antibiootikumi müüakse ainult retseptiga.\n\n**Rollivahetus (rohi lapsele):** küsi lapse vanust ja kaalu. Lapsele on siirup; annus sõltub vanusest ja kaalust ning on infolehel. Täiskasvanu tablette lapsele ei anta.',
  foundPrompt: 'Ostja: mida sa teada said? (soovitus, odavam variant, mida ei tohi koos võtta)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe apteekri vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — покупатель, вы — аптекарь по карточке B (в ключе). Дешевле спрей 5,90 € — только если спросили.'),
'Infolünk: odavam variant ja keeld selguvad ainult küsides.'), 5, 30, 'Kasuta', 'explain');
const twist7 = block('007_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Toakaaslane küsib.',
  lockText: 'Ava alles pärast apteeki.',
  from: 'Toakaaslane',
  text: '„Mul on ka palavik. Ma võtsin hommikul külmetusrohu pulbri. Kas ma võin nüüd ka sinu palavikutableti võtta?” Mida sa vastad ja miks?',
});
const buy7 = purpose(block('007_p_buy', 'decision', 'blue', 'g_use', {
  title: 'Minu ost.',
  instruction: 'Sul on 15 €. Mida ostad? Kas su esimene mõte muutus?',
  options: [{ id: '1', label: '1 · Tabletid + kurgusprei' }, { id: '2', label: '2 · Tabletid + odavam sprei' }, { id: '3', label: '3 · Tabletid + imemistabletid' }, { id: '4', label: '4 · Ainult kurgusprei' }, { id: '5', label: '5 · Küsin enne ostmist nõu' }],
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida ostad või miks ootad, palju maksad ja palju jääb 15 eurost alles, mida pead veel täpsustama ja kuidas uus info sinu otsust muutis.',
  minWords: 30, carry: 'apteek', carryLabel: 'Minu ost apteegis',
}), 'Õpilane otsustab raha ja apteekri info järgi ning selgitab keeldu.');
const analyse7 = stage(purpose(block('007_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb küsimus annab ohutuma vastuse?',
  instruction: 'Kaks lapsevanemat küsivad apteekrilt palavikusiirupi kohta. Kumb küsimus aitab apteekril paremini vastata ja miks?',
  options: [
    { id: '1', label: '„Kui palju siirupit lapsele anda?”' },
    { id: '2', label: '„Mu laps on 4-aastane ja kaalub 16 kg. Kui palju tohib anda ühe korraga ja mitu korda päevas? Kas seda võib anda koos teise rohuga?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb küsimuse täpseks? Kirjuta üks oma küsimus apteekrile sama täpselt.', minWords: 15, carry: '',
}), 'Õpilane näeb, et ohutu juhend algab täpsest küsimusest (vanus, kaal, korda päevas) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const jaan7 = block('007_p_jaan', 'text', 'white', '', { heading: 'Uus olukord: Jaan köhib', text: 'Kolleeg Jaan on köhinud nädal aega. Ta võtab köharohtu „kui meelde tuleb” ja joob palju kohvi. Ta küsib sinult, mida teha.' }, 'half');
const jaanTalk = purpose({ ...B.speaking('007_p_jaan_talk', 'Selgita Jaanile.',
  'Räägi 2 minutit, ilma paberita: mida ta peaks apteekrilt küsima (vähemalt kolm küsimust), kust leida, kuidas rohtu võtta, ja millal arsti juurde minna.',
  ['Mida küsida?', 'Kust lugeda?', 'Millal arsti juurde?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine haigus; hinnatakse küsimusi apteekrile.');
const crit7 = criteria('007_p_criteria', [
  { name: 'Otsus', d0: 'Otsust ei ole.', d1: 'Valik on, aga ilma põhjuseta.', d2: 'Valik on põhjendatud ja summaga; ka ootamine konkreetse küsimusega sobib.' },
  { name: 'Uus info', d0: 'Ma ei vastanud toakaaslasele.', d1: 'Vastasin, aga ei selgitanud miks.', d2: 'Ei jaganud tablette, selgitasin põhjust (pulbris võib olla sama toimeaine) ja soovitasin küsida apteekrilt.' },
  { name: 'Suhtlus', d0: 'Ei küsinud apteekrilt.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin odavamat varianti ja koos võtmise kohta.' },
  { name: 'Keel', d0: 'Ajamäärused puuduvad.', d1: 'Üks või kaks ajamäärust on õiged.', d2: 'Vähemalt kolm ajamäärust on õiged: korda päevas, enne / pärast + osastav ja … pärast.' },
]);
const desk7 = answersAtHome('007_t_desk', 'Apteekri vastused', [
  'Kurguspreil on odavam variant 5,90 €. Imemistablettides on suhkur. Antibiootikum ainult retseptiga.',
  'Palavikutablette ei tohi võtta koos külmetusrohu pulbriga, sest pulbris on sama toimeaine.',
  'Toakaaslase küsimus (loe pärast apteeki): ta võttis hommikul külmetusrohu pulbri — kas võib ka palavikutableti võtta? Vastus: ära jaga oma tablette; pulbris võib olla sama toimeaine — küsi apteekrilt.',
  'Rollivahetus (laps): apteeker küsib vanust ja kaalu; lapsele siirup infolehe järgi; täiskasvanu tablette lapsele ei anta.',
]);
const note7 = purpose(teach(B.writing('007_t_note', 'Juhend külmkapile.',
  'Kirjuta endale või pereliikmele juhend 5–7 lausega: mis rohi, mitu korda päevas, enne või pärast sööki, mida mitte teha, millal helistada arstile.',
  [5, 7], ['korda päevas', 'pärast sööki', 'pärast', 'ei tohi'], 3),
'Один на один: проверьте время (korda päevas, pärast + osastav) и запрет.'),
'Õpilane kirjutab pereliikmele selge juhendi: rohi, aeg, keeld ja millal arstile helistada.');
const voice7 = purpose({ ...B.speaking('007_t_voice', 'Häälsõnum emale.',
  'Ema küsib: „Kas sa võtad rohtu õigesti?” Salvesta 60–90-sekundiline vastus.',
  ['Mida ostsid?', 'Kuidas võtad?', 'Mida ei tohi?'], [60, 90], 'pärast sööki · kolme päeva pärast · ei tohi') },
'Õpilane selgitab emale häälsõnumis, mida ostis ja kuidas rohtu võtab — suuline aruanne.');
const TEACHER_PAGE_7 = {
  goal: 'Покупка в аптеке на 15 €: инструкция врача (голос), расчёт «на сколько дней хватит упаковки», разговор с аптекарем (инфолакуна), новость соседа о двойном приёме — объяснение запрета; временные выражения инструкций.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → голос врача → станция 4 (расчёт) → станция 5: аптека → новость → «Minu ost». Märka и анализ — дома.',
  hook: 'Без подсказки: «Kui sageli sa võtad palavikurohtu? Enne või pärast sööki?»',
  plan: [
    '0–7: Meenuta — что болит, какие лекарства знаешь, что спросить.',
    '7–22: Avasta — первый быстрый выбор, голос врача (задание до прослушивания).',
    '22–30: Märka — enne/pärast + osastav, … korda päevas, iga … järel, … pärast; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — аптека по карточке B → новость соседа → «Minu ost».',
    '72–80: Analüüsi — какой вопрос родителя аптекарю даёт более безопасный ответ → свой точный вопрос.',
    '80–90: Kontrolli — Яан, 2 минуты без бумаги → самооценка. Дом: инструкция на холодильник, голосовое маме.',
  ],
  sources: `Расчёт: дней ${MEDS.map((m) => `${m.name} ${days(m)}`).join(', ')}; в день ${MEDS.map((m) => `${m.name} ${String(perDayPrice(m).toFixed(2)).replace('.', ',')} €`).join(', ')}. Покупка: 2,90 + 8,50 = 11,40 €; 2,90 + 5,90 = 8,80 € (дешёвый спрей — только если спросил); 2,90 + 6,20 = 9,10 €. Все укладываются в 15 €. Также верно: 4 — только спрей 8,50 € или 5,90 € после уточнения; 5 — 0 € (покупка отложена, ученик называет конкретный вопрос). «Otsus»: 0 — нет решения, 1 — выбор без причины, 2 — обоснованный выбор с суммой, включая отсрочку с вопросом. Остаток от 15 € и нерешённый вопрос — в полосу «Minu otsus» (вход урока 8). Сосед: не делиться таблетками — в порошке может быть то же действующее вещество; спросить аптекаря о составе и дозе. Сильный ответ: отказ + причина + «küsi apteekrilt». Интервалы между приёмами не оценивать как разрешение. Яан: оцениваются вопросы аптекарю (≥ 3).`,
  groups: 'Пара: A — покупатель, B — аптекарь (карточка в ключе), потом смена ролей: покупка для ребёнка. Один на один: вы — аптекарь. Группа 3–4: аптекарь + два покупателя + наблюдатель отмечает временные выражения.',
  errors: [
    '«pärast söök» — pärast sööki (osastav).',
    '«kolm korda päeval» — kolm korda päevas.',
    '«kolm päeva pärast» в смысле «через три дня» — правильно kolme päeva pärast.',
    'Объяснение без причины — спросите «Miks ei tohi?»',
  ],
  notes: [
    'Голос врача (текст): «' + DOCTOR_7 + '»',
    'Карточка B (аптекарь) — в ключе у «Apteegis». Новость соседа — после аптеки.',
    'Медицинские данные упрощены, препараты и дозы вымышлены (пометка у ученика до аудио); это не медицинский совет.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 8 „Puudumine ja uued ajad” — cancel and move three appointments; final: negotiate ======================
const L8 = 'b1v7-008';
const APPS = [
  { id: 'A', name: 'Autokool', left: 23.5, fee: 35, rule: 24 },
  { id: 'H', name: 'Hambaarst', left: 10, fee: 20, rule: 12 },
  { id: 'K', name: 'Kursus', left: 50, fee: 15, rule: 0 },
];
const late = (a) => (a.rule && a.left < a.rule ? a.fee : 0);
const AUTO_8 = 'Tere, olete helistanud autokooli. Kui tühistate sõidutunni vähem kui kakskümmend neli tundi enne, maksab see kolmkümmend viis eurot. Helistage tööpäeviti kella üheksast viieni või kirjutage meile e-kiri. Haiguse korral lugege meie kodulehte.';
const situ8 = block('008_d_situ', 'text', 'white', '', {
  heading: 'Mida tead reeglitest?',
  text: 'Autokoolis ja hambaarsti juures on tühistamise reegel. Kursus vajab tõendit. Mida sa juba tead? Mis võib maksta raha?',
}, 'half');
const first8 = purpose(block('008_d_first', 'decision', 'blue', 'g_use', {
  title: 'Mida teed kõigepealt?',
  instruction: 'Vaata tagasi esmaspäeva hommikule. Kell oli 8.00. Arst ütles: **kolm päeva kodus**. Kalendris: hambaarst esmaspäeval kell 18.00, sõidutund teisipäeval kell 7.30, kursuse kontrolltöö kolmapäeval 10.00 (kui tõendit tähtajaks ei esita, maksab uus kontrolltöö 15 €). Kellele oleksid kõigepealt kirjutanud?',
  options: APPS.map((a) => ({ id: a.id, label: `${a.id} · ${a.name}` })),
  askBackup: false, reasonPrompt: 'Üks lause: miks just see?', minWords: 5, carry: '',
}), 'Esimene otsus enne reegleid: hiljem näeb õpilane, kas järjekord oli õige.');
const recall8 = purpose(B.planning('008_d_recall', 'Mis on juba tehtud?',
  'Kõigepealt peast, siis võrdle ribadega „Minu otsus” tundidest 5–7.', ['Tõend: olemas / ootan / ei saa', 'Kellele olen juba teatanud?', 'Mis jäi apteegis lahtiseks (tagasihelistamine)?', 'Vahetused või „Mul ei ole vahetusi”'], 1),
  'Tundide 6–7 tulemus on selle tunni algus: kõik ei alusta samast kohast.');
const missed8 = missed('008', 7, 'Näide: tõend — ootan (arst kirjutab pärast visiiti). Apteegis ostsid tabletid ja odavama sprei (8,80 €). Töö juures ei ole veel teatanud.');
const calPhoto8 = photo(L8, '008_d_calendar', 'calendar.webp', 'Käsi hoiab telefoni, ekraanil nädala kalender värviliste plokkidega.', 'Kolm aega, kolm päeva kodus.');
const auto8 = block('008_d_auto', 'chat', 'white', 'g_read', {
  title: 'Autokooli automaatvastaja.', app: 'Kõne', me: 'me',
  listenFor: 'Millal tühistamine maksab? Palju? Kuidas autokooliga ühendust võtta?',
  people: [{ id: 'auto', name: 'Autokool', initials: 'A' }],
  messages: [{ from: 'auto', text: '', time: '08:05', audio: voice(L8, 'autokool-8.mp3', 18), transcript: AUTO_8 }],
}, 'half');
const notice8 = block('008_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma ei saa tulla, **sest** olen haige.',
    '2) Arst ütles, **et** pean kolm päeva kodus olema.',
    '3) Kas oleks võimalik, **et** tulen neljapäeval?',
    'Mis tuleb pärast sõna „et”? Milline lause annab edasi teise inimese sõnu?',
  ].join('\n'),
}, 'half');
const rule8 = block('008_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**et** + terve lause: Arst ütles, **et** pean kodus olema. (Teise inimese sõnad.)',
    '**sest** + põhjus: Ma ei saa tulla, **sest** olen haige.',
    'Vene keeles: *Врач сказал, что … · потому что …*',
  ],
}, 'half');
const mine8 = purpose(B.planning('008_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma olukorrast: üks lause sidesõnaga „sest” ja kaks sidesõnaga „et”.', ['… sest …', 'Arst ütles, et …', 'Kas oleks võimalik, et …?'], 1),
  'Õpilane kirjutab laused, millega ta autokooli ja hambaarstiga räägib — oma pöördumise algus.');
const calc8 = purpose(block('008_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab, kui teatad kohe?',
  instruction: 'Õppearvutus: praegu on esmaspäev kell 8 ja sul on tõend (ainult kursuse jaoks). Arvuta, palju aega on jäänud ja palju maksab tühistamine enne läbirääkimisi. Reegel: autokool 24 h, hambaarst 12 h.',
  columns: ['Autokool (T 7.30)', 'Hambaarst (E 18.00)', 'Kursus (K 10.00)'],
  rows: [
    { label: 'Tasu, kui hilja', values: APPS.map((a) => a.fee), unit: '€' },
  ],
  ask: [
    { key: 'left', label: 'Aega jäänud', answers: APPS.map((a) => a.left), unit: 'h' },
    { key: 'fee', label: 'Tasu enne läbirääkimisi', answers: APPS.map(late), unit: '€' },
  ],
  unit: '',
}), 'Arvutus näitab riski: kus läbirääkimine säästab raha.');
const help8 = help('008_p_help', ['Arvuta: praegu (E 8.00) → kokkulepitud aeg = mitu tundi?', 'Näide: E 8.00 → T 8.00 = 24 h.', 'Võrdle tingimusega: kas jääb alla piiri? Kas tõend muudab midagi?']);
const talk8 = stage(purpose(teach(block('008_p_talk', 'infogap', 'white', 'g_use', {
  title: 'Lepi autokooliga kokku.',
  instruction: 'Õpetaja annab ühele teist sõiduõpetaja kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja sõiduõpetaja. Seejärel vahetage rollid: teine lükkab edasi juuksuri aja.',
  roleA: 'Sa oled haige, sõidutund on homme 7.30. Ütle, **miks** ei saa tulla (sest …, arst ütles, et …). Küsi: **kas tasu peab maksma**, **millal on uus aeg**, **mida on vaja saata**. Paku ise uus aeg.',
  roleB: 'Sa oled sõiduõpetaja. Alguses ütle: „Reegel on 24 tundi, tasu on 35 €.” Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** kui õpilane saadab arsti tõendi, tasu ei võeta. Kui ta pakub ise uue aja samal nädalal, tasu ei võeta ka ilma tõendita. Vabad ajad: neljapäev 16.00, laupäev 10.00. Järgmine vaba aeg pärast seda on kahe nädala pärast.\n\n**Rollivahetus (juuksur):** aeg on homme kell 16, tühistamine tasuta kuni 24 h enne. Vabad ajad: reede 15.00, laupäev 11.00.',
  foundPrompt: 'Õpilane: milles kokku leppisite? (tasu, uus aeg, mida saata)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe sõiduõpetaja vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик — ученик автошколы, вы — инструктор по карточке B (в ключе). Без вежливой просьбы и своей даты — штраф остаётся.'),
'Infolünk: tasust vabanemise tingimused selguvad ainult küsides ja ise pakkudes.'), 5, 30, 'Kasuta', 'negotiate');
const twist8 = block('008_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Hambaarst kirjutas.',
  lockText: 'Ava alles pärast kokkulepet.',
  from: 'Hambaravikabinet',
  text: '„Haiguse korral ei võta me tasu, kui tühistate **täna enne kella 12**.” Kell on praegu 11.40. Mida teed kohe?',
});
const plan8 = purpose(block('008_p_plan', 'decision', 'blue', 'g_use', {
  title: 'Minu järjekord.',
  instruction: 'Arvesta kokkuleppe ja uudisega. Kontrolli, et sõidutund ei kattuks tööga. Mida teed kõigepealt?',
  options: APPS.map((a) => ({ id: a.id, label: `${a.id} · ${a.name}` })),
  askBackup: true,
  reasonPrompt: 'Kirjuta 3–4 lauset kahes osas. 1) Kellele teatasid juba? 2) Mida muutsid pärast uudist? Lisa: palju võid maksta (risk) ja palju maksad tegelikult, uus sõiduaeg (päev ja kell). Kasuta sest ja et.',
  minWords: 30, carry: 'puudumine', carryLabel: 'Minu järjekord',
}), 'Õpilane seab järjekorra aja ja raha järgi.');
const analyse8 = stage(purpose(block('008_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb sõnum on parem?',
  instruction: 'Kaks inimest tühistavad joogatunni. Kumb sõnum on parem ja miks?',
  options: [
    { id: '1', label: '„Ei tule homme.”' },
    { id: '2', label: '„Tere! Kahjuks ei saa ma homme tulla, sest olen haige. Kas saaksin tulla järgmisel teisipäeval?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb sõnumi viisakaks ja selgeks? Kirjuta oma sõnumist välja üks sama selge ja viisakas lause.', minWords: 15, carry: '',
}), 'Õpilane näeb viisaka tühistamise osi (põhjus, palve, uus aeg) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const maria8 = block('008_p_maria', 'text', 'white', '', { heading: 'Uus olukord: Maria nädal', text: 'Praegu on esmaspäev kell 15. Sõbranna Maria on haige. Tal on teisipäeval kell 16 juuksur (tühistamine tasuta kuni 24 h enne), tütrel teisipäeval kell 18 ujumistrenn (treener tahab teada täna kella 20-ks) ja reedel kell 19 sõbra sünnipäev. Ta küsib, mida teha.' }, 'half');
const mariaTalk = purpose({ ...B.speaking('008_p_maria_talk', 'Nõusta Mariat.',
  'Räägi 2 minutit, ilma paberita: mis järjekorras ta peab teatama, mida öelda ja kuidas uus aeg kokku leppida.',
  ['Kellele kõigepealt?', 'Mida öelda?', 'Uus aeg?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teise inimese nädal, ilma tabelita.');
const crit8 = criteria('008_p_criteria', [
  { name: 'Otsus', d0: 'Järjekorda ei ole.', d1: 'Järjekord on, aga ilma aja või rahata.', d2: 'Järjekord on põhjendatud aja ja tasudega.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud hambaarsti sõnumiga.', d1: 'Märkasin, aga ei teinud kohe midagi.', d2: 'Teatasin hambaarstile enne kella 12 ja säästsin tasu.' },
  { name: 'Suhtlus', d0: 'Ei leppinud kokku.', d1: 'Palusin, aga uut aega ei pakkunud.', d2: 'Ütlesin põhjuse, pakkusin ise uue aja ja leppisin kokku.' },
  { name: 'Keel', d0: '„et” ja „sest” puuduvad.', d1: 'Üks või kaks lauset on õiged.', d2: 'Kasutan õigesti „et” (teise sõnad) ja „sest” (põhjus).' },
]);
const desk8 = answersAtHome('008_t_desk', 'Sõiduõpetaja vastused', [
  'Reegel 24 tundi, tasu 35 €. Arsti tõendiga tasu ei võeta.',
  'Kui pakud ise uue aja samal nädalal, tasu ei võeta ka ilma tõendita. Vabad ajad: neljapäev 16.00, laupäev 10.00; järgmine vaba aeg kahe nädala pärast.',
  'Uudis (loe pärast kokkulepet): hambaarst ei võta haiguse korral tasu, kui tühistad täna enne kella 12.',
  'Rollivahetus (juuksur): aeg homme kell 16, tühistamine tasuta kuni 24 h enne; vabad ajad reede 15.00, laupäev 11.00.',
]);
const mail8 = purpose(teach(B.writing('008_t_mail', 'Kiri hambaarstile.',
  'Kirjuta hambaravikabinetile 5–7 lauset: et oled haige, mida arst ütles, et tühistad aja ja millal sooviksid uut aega. Kasuta sest ja et.',
  [5, 7], ['sest', 'et', 'uus aeg', 'Lugupidamisega'], 3),
'Один на один: проверьте et/sest, просьбу о новом времени и вежливую форму.'),
'Kirjalik tühistamine: sama sisu, ametlik register.');
const voice8 = purpose({ ...B.speaking('008_t_voice', 'Häälsõnum sõbrale.',
  'Sõber kutsus sind reedel kinno. Salvesta 60–90-sekundiline vastus: miks ei saa, mida arst ütles ja millal saaksite kokku.',
  ['Miks ei saa?', 'Mida arst ütles?', 'Millal kokku?'], [60, 90], 'sest … · arst ütles, et … · kas saaksime …') },
'Õpilane tühistab sõbrale kohtumise häälsõnumiga ja pakub uue aja — mitteametlik register.');
const TEACHER_PAGE_8 = {
  goal: 'Ученик болеет 3 дня и отменяет/переносит три записи: расчёт часов до отмены и штрафов, переговоры с инструктором автошколы (инфолакуна), новость от стоматолога (срок до 12:00), порядок действий; et-предложения и sest.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → автоответчик → станция 4 (расчёт) → станция 5: переговоры → новость → «Minu järjekord». Märka и анализ — дома.',
  hook: 'Без подсказки: «Sa oled kolm päeva haige. Kellele pead teatama?»',
  plan: [
    '0–7: Meenuta — календарь и первый выбор «кому сначала».',
    '7–22: Avasta — фото календаря, автоответчик автошколы (задание до прослушивания).',
    '22–30: Märka — et + полное предложение (чужие слова), sest + причина; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт часов и штрафов (ключ ниже).',
    '42–72: Kasuta — переговоры с инструктором по карточке B → новость стоматолога → «Minu järjekord».',
    '72–80: Analüüsi — какое сообщение лучше (йога) → своя фраза.',
    '80–90: Kontrolli — Мария, 2 минуты без бумаги → самооценка. Дом: письмо стоматологу, голосовое другу.',
  ],
  sources: `Расчёт: часов ${APPS.map((a) => `${a.name} ${String(a.left).replace('.', ',')}`).join(', ')}; штраф до переговоров ${APPS.map((a) => `${a.name} ${late(a)} €`).join(', ')} (риск 55 €; справка только для курса). Курс: без справки до среды 10.00 — 15 €. Риск оценивать отдельно от фактической платы: со справкой 55 € (35 + 20), без справки 70 € (35 + 20 + 15). После переговоров и новости — 0 € при выполнении условий. Если стоматолог уже предупреждён (урок 6/7), засчитать проверку отмены; если нет — успеть до 12. Перенос вождения на эту же неделю по инициативе ученика снимает 35 € даже без справки. Новый день и час вождения не должен совпадать со сменой (урок 5: у K суббота 10–16 — сб 10.00 не подходит) или семинаром: при совпадении — другая дата или согласованный обмен сменой. Новый день и час — в полосу «Minu otsus» (вход урока 9). Автошкола: без штрафа со справкой или если ученик сам предлагает время на этой неделе (чт 16.00 / сб 10.00). Стоматолог после новости: до 12:00 без штрафа → сильный ответ: сначала стоматолог (осталось 20 мин), потом автошкола. Мария: сейчас пн 15:00 → до парикмахера (вт 16:00) 25 ч, отмена ещё бесплатна — сообщить сразу; тренеру ответить до 20:00; день рождения (пт 19) — сообщение.`,
  groups: 'Пара: A — ученик автошколы, B — инструктор (карточка в ключе), потом смена ролей: перенос парикмахера. Один на один: вы — инструктор. Группа 3–4: инструктор + два ученика + наблюдатель отмечает et/sest.',
  errors: [
    '«Arst ütles, et ma pean kodus olla» — pean olema (-ma).',
    '«Ma ei saa tulla, sest ma olen haige olen» — глагол один раз.',
    '«Ma tühistan» без причины — спросите «Miks? Mida arst ütles?»',
    'Переговоры без своей даты — инструктор не снимает штраф.',
  ],
  notes: [
    'Автоответчик (текст): «' + AUTO_8 + '»',
    'Карточка B (инструктор) — в ключе у «Lepi autokooliga kokku». Новость стоматолога — после переговоров.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 9 „Liikumine” — a weekly movement plan for 150 minutes; final: plan ====================================
const L9 = 'b1v7-009';
const SPORT = [
  { id: 'J', name: 'Jõusaal', month: 39, times: 8, minutes: 60 },
  { id: 'U', name: 'Ujula', month: 36, times: 8, minutes: 45 },
  { id: 'K', name: 'Jooksuklubi', month: 0, times: 8, minutes: 60 },
];
const weekMinutes = (s) => (s.times / 4) * s.minutes;
const COACH_9 = 'Tere! Siin jooksuklubi treener. Me jookseme teisipäeviti ja neljapäeviti kell kuus õhtul pargis. Klubi on tasuta. Algajad jooksevad aeglaselt ja kõnnivad vahepeal. Talvel käime ka, ainult jääl ei jookse. Tule proovima!';
const situ9 = block('009_d_situ', 'text', 'white', '', {
  heading: 'Arsti soovitus',
  text: 'Pärast haigust ütles arst: **150 minutit liikumist nädalas** on tervisele hea. Sul on kuus kuni **40 €** spordi jaoks ja sul on keelekursuse õpilastõend. Vali, kuidas liikuma hakkad.',
}, 'half');
const recall9 = purpose(B.planning('009_d_recall', 'Minu nädal.',
  'Meenuta uut sõiduaega ja oma tööplaani. Kui sa ei tööta, kirjuta „Mul ei ole vahetusi”. Seejärel võrdle 8. ja 5. tunni märkmetega.', ['Uus sõidutund (päev, kell)', 'Töövahetused', 'Praegu liigun …', 'Vaba aeg'], 1),
  'Õpilase päris nädal on plaani alus.');
const missed9 = missed('009', 8, 'Näide: uus sõidutund on laupäeval kell 10.00. Raamatukogu vahetus teisipäeval 16–19. Kursus E–R 9–12.');
const grid9 = purpose(B.planning('009_d_grid', 'Minu nädal.',
  'Kirjuta iga päeva kohta: hõivatud aeg / tegevus / minutid / hind. Pärast uudist kriipsuta läbi, mis ei sobi, ja täida vabad aknad.',
  ['E · hõivatud / tegevus / minutid / hind', 'T · hõivatud / tegevus / minutid / hind', 'K · hõivatud / tegevus / minutid / hind', 'N · hõivatud / tegevus / minutid / hind', 'R · hõivatud / tegevus / minutid / hind', 'L · hõivatud / tegevus / minutid / hind', 'P · hõivatud / tegevus / minutid / hind'], 1),
  'Nädalaruudustik näitab, kuhu liikumine mahub ilma kattumiseta.');
const offers9 = block('009_d_offers', 'text', 'white', '', {
  heading: 'Kolm võimalust',
  text: [
    '**J · Jõusaal.** 39 € kuus, avatud 6–23. Treening umbes 60 minutit.',
    '**U · Ujula.** Üks kord 4,50 €. Ujumine umbes 45 minutit.',
    '**K · Jooksuklubi.** Tasuta. Teisipäeval ja neljapäeval kell 18 pargis, umbes 60 minutit.',
  ].join('\n\n'),
}, 'half');
const coach9 = block('009_d_coach', 'chat', 'white', 'g_read', {
  title: 'Jooksuklubi treener saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Millal klubi jookseb? Mida teevad algajad? Kas talvel ka?',
  replyPrompt: 'Vasta treenerile 1–2 lausega: kas tuled proovima ja millal?', minWords: 8,
  people: [{ id: 'coach', name: 'Treener', initials: 'T' }],
  messages: [{ from: 'coach', text: '', time: '19:10', audio: voice(L9, 'coach-9.mp3', 18), transcript: COACH_9 }],
}, 'half');
const notice9 = block('009_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **hakkan** jõusaalis **käima**.',
    '2) Ma **käin** kaks korda nädalas **ujumas**.',
    '3) Homme **lähen** parki **jooksma**.',
    'Mis vormis on tegusõna pärast „hakkan”, „lähen” ja „käin”? Mis on teisiti?',
  ].join('\n'),
}, 'half');
const rule9 = block('009_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**hakkan / lähen** + -ma: hakkan käima, lähen jooksma.',
    '**käin** + -mas (teen regulaarselt): käin ujumas, käin jooksmas. Mitte: ~~käin ujuma~~.',
    'Vene keeles: *начну ходить · хожу плавать · пойду бегать*',
  ],
}, 'half');
const mine9 = purpose(B.planning('009_d_mine', 'Minu laused.', 'Kirjuta kolm lauset oma plaanist.', ['Ma hakkan …', 'Ma käin … korda nädalas …', 'Homme lähen …'], 1),
  'Õpilane kirjutab oma liikumisplaani kolm lauset — need on tema nädalaplaani alus.');
const calc9 = purpose(block('009_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mis maksab ja palju liigud?',
  instruction: 'Plaan: kaks korda nädalas, neli nädalat. Arvuta, mitu korda kuus, palju see maksab ja mitu minutit nädalas.',
  columns: SPORT.map((s) => s.name),
  rows: [
    { label: 'Korda nädalas', values: SPORT.map(() => 2), unit: '' },
    { label: 'Minutit korraga', values: SPORT.map((s) => s.minutes), unit: 'min' },
  ],
  ask: [
    { key: 'times', label: 'Korda kuus', answers: SPORT.map((s) => s.times), unit: '' },
    { key: 'price', label: 'Hind kuus', answers: SPORT.map((s) => s.month), unit: '€' },
    { key: 'week', label: 'Minutit nädalas', answers: SPORT.map(weekMinutes), unit: 'min' },
  ],
  unit: '',
}), 'Arvutus näitab hinda ja kas 150 minutit tuleb täis.');
const help9 = help('009_p_help', ['Korda kuus = 2 × 4.', 'Ujula: 8 × 4,50 €.', 'Minutit nädalas = 2 × minutit korraga.']);
const club9 = stage(purpose(teach(block('009_p_club', 'infogap', 'white', 'g_use', {
  title: 'Küsi spordikeskusest.',
  instruction: 'Õpetaja annab ühele teist spordikeskuse administraatori kaardi B. Ära näita oma kaarti. Individuaaltunnis on õpetaja administraator. Seejärel vahetage rollid: teine küsib lapse trenni kohta.',
  roleA: 'Sa tahad hakata liikuma (150 min nädalas, kuni 40 € kuus). Küsi: **kas on soodushinda**, **kas esimene kord on tasuta**, **millal on vähem inimesi**, **kas suvel on lahti**. Kirjuta vastused üles.',
  roleB: 'Sa oled spordikeskuse administraator (jõusaal ja ujula). Küsi alguses: „Mis spordiga tahate tegeleda?” Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B:** õpilaspileti või kursusetõendiga jõusaal 29 € kuus. Esimene treening on tasuta. Ujulas on kolmapäeviti tudengipäev: õpilaspileti või kursusetõendiga 3 € korra eest (teistel päevadel ja ilma tõendita 4,50 €). Hommikul 7–9 ja pärast 20 on vähem inimesi. Ujula on juulis suletud.\n\n**Rollivahetus (lapse trenn):** laste ujumistrenn teisipäeval ja neljapäeval kell 17, 25 € kuus, esimene trenn tasuta. Kaasa ujumismüts.',
  foundPrompt: 'Küsija: mida sa teada said? (soodushind, tasuta kord, aeg, suvi)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe administraatori vastuseid töölehelt „Kodus”.',
}), 'Один на один: ученик спрашивает, вы — администратор по карточке B (в ключе). Скидки — только если спросили.'),
'Infolünk: õpilane küsib administraatorilt soodushindu ja aegu; need selguvad ainult küsides ja muudavad tema plaani.'), 5, 30, 'Kasuta', 'plan');
const first9 = purpose(B.planning('009_p_first', 'Minu esialgne plaan.',
  'Enne uudist: kirjuta, mida valid ja millal.', ['Valin: J / U / K', 'Millal? (päevad ja kell): …', 'Mitu minutit nädalas: …', 'Hind nelja nädalaga: … €'], 1),
  'Esialgne plaan jääb paberile, et pärast uudist oleks näha, mis muutus.');
const twist9 = block('009_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Arst helistas.',
  lockText: 'Ava alles pärast spordikeskust.',
  from: 'Perearst',
  text: '„Teie põlve röntgen näitas põletikku. **Kaks kuud ärge jookske** ega hüpake. Ujumine ja rattasõit sobivad.” Mis juhtub sinu plaaniga?',
});
const week9 = purpose(block('009_p_week', 'decision', 'blue', 'g_use', {
  title: 'Minu nädalaplaan.',
  instruction: 'Arvesta hindade, soodustuste ja arsti uudisega. Mida valid?',
  options: SPORT.map((s) => ({ id: s.id, label: `${s.id} · ${s.name}` })).concat([{ id: 'M', label: 'M · Kaks asja koos' }]),
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: mida, millal (päevad ja kell — ei kattu sõidutunni ega tööga), mitu minutit nädalas ja palju maksab nelja nädalaga. Kasuta hakkan + -ma ja käin + -mas.',
  minWords: 30, carry: 'liikumine', carryLabel: 'Minu nädalaplaan',
}), 'Õpilane teeb realistliku plaani numbrite ja uue tingimuse järgi.');
const analyse9 = stage(purpose(block('009_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb plaan on realistlikum?',
  instruction: 'Kaks inimest tahavad õppida kitarri mängima. Kumb plaan töötab paremini ja miks?',
  options: [
    { id: '1', label: '„Hakkan iga päev kolm tundi harjutama.”' },
    { id: '2', label: '„Harjutan esmaspäeval ja neljapäeval pärast õhtusööki 30 minutit ning laupäeval tund aega.”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb plaani realistlikuks? Kirjuta oma plaanist üks sama täpne lause.', minWords: 15, carry: '',
}), 'Õpilane näeb, et hea plaan on konkreetne (päev, kell, kestus) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const dad9 = block('009_p_dad', 'text', 'white', '', { heading: 'Uus olukord: isa', text: 'Sinu isa on 55-aastane, töötab kontoris ja istub päevas 9 tundi. Ta kõnnib ainult autoni. Raha spordiks on 20 € kuus. Ta küsib: „Kust ma alustan?”' }, 'half');
const dadTalk = purpose({ ...B.speaking('009_p_dad_talk', 'Tee isale plaan.',
  'Räägi 2 minutit, ilma paberita: mida ta võiks teha, millal, mitu minutit nädalas ja palju see maksab.',
  ['Mida?', 'Millal?', 'Kui palju?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene, teine eelarve.');
const crit9 = criteria('009_p_criteria', [
  { name: 'Otsus', d0: 'Plaani ei ole.', d1: 'Plaan on, aga ilma päevade või minutiteta.', d2: 'Plaanis on päevad, kellaajad, 150 minutit ja hind.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud arsti uudisega.', d1: 'Märkasin piirangut, aga ei selgitanud selle mõju.', d2: 'Muutsin plaani või põhjendasin, miks see juba sobib. Kokku on vähemalt 150 minutit.' },
  { name: 'Suhtlus', d0: 'Ei küsinud administraatorilt.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin soodushinda ja aegu ning kasutasin neid plaanis.' },
  { name: 'Keel', d0: 'hakkan / käin vormid puuduvad.', d1: 'Üks või kaks vormi on õiged.', d2: 'Vähemalt kolm vormi on õiged: hakkan / lähen + -ma ja käin + -mas.' },
]);
const desk9 = answersAtHome('009_t_desk', 'Administraatori vastused', [
  'Õpilaspileti või kursusetõendiga jõusaal 29 € kuus. Esimene treening tasuta.',
  'Ujulas kolmapäeviti tudengipäev: õpilaspileti või kursusetõendiga 3 € korra eest (teistel päevadel ja ilma tõendita 4,50 €). Vähem inimesi 7–9 ja pärast 20. Ujula on juulis suletud.',
  'Rollivahetus (laps): laste ujumistrenn T ja N kell 17, 25 € kuus, esimene trenn tasuta, kaasa ujumismüts.',
  'Uudis (loe pärast spordikeskust): põlvepõletik — kaks kuud ära jookse ega hüppa; ujumine ja rattasõit sobivad.',
]);
const write9 = purpose(teach(B.writing('009_t_write', 'Minu kuu plaan.',
  'Kirjuta 5–7 lauset: mida hakkad tegema, mis päevadel ja mis kell, palju maksab ning kuidas kontrollid, et 150 minutit tuleb täis.',
  [5, 7], ['hakkan', 'käin', 'korda nädalas', 'minutit'], 3),
'Один на один: проверьте hakkan + -ma, käin + -mas и конкретность (дни, время).'),
'Õpilane kirjutab endale kuu liikumisplaani päevade, kellaaegade ja hinnaga — kontrollitav eesmärk.');
const voice9 = purpose({ ...B.speaking('009_t_voice', 'Häälsõnum sõbrale.',
  'Kutsu sõber endaga liikuma. Salvesta 60–90-sekundiline sõnum: kuhu, millal, palju maksab ja miks see on hea.',
  ['Kuhu?', 'Millal?', 'Miks?'], [60, 90], 'hakkan … · käin … · lähme …') },
'Õpilane kutsub sõbra häälsõnumiga endaga liikuma: koht, aeg, hind ja põhjus.');
const TEACHER_PAGE_9 = {
  goal: 'Недельный план движения (150 минут, до 40 € в месяц): расчёт цены и минут, вопросы администратору спортцентра (инфолакуна), новость врача про колено, план; hakkan/lähen + -ma, käin + -mas.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → три варианта и голос тренера → станция 4 (расчёт) → станция 5: спортцентр → новость → «Minu nädalaplaan». Märka и анализ — дома.',
  hook: 'Без подсказки: «Mitu minutit sa nädalas liigud? Kas 150 tuleb täis?»',
  plan: [
    '0–7: Meenuta — своя неделя и свободное время.',
    '7–22: Avasta — три варианта, голос тренера (задание до прослушивания), короткий ответ тренеру.',
    '22–30: Märka — hakkan/lähen + -ma, käin + -mas; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт (ключ ниже).',
    '42–72: Kasuta — администратор по карточке B → новость врача → «Minu nädalaplaan».',
    '72–80: Analüüsi — какой план игры на гитаре реалистичнее → своя фраза.',
    '80–90: Kontrolli — папа, 2 минуты без бумаги → самооценка. Дом: план на месяц, голосовое другу.',
  ],
  sources: `Расчёт: раз в месяц 8; цена ${SPORT.map((s) => `${s.name} ${s.month} €`).join(', ')} (бассейн: 8 × 4,50); минут в неделю ${SPORT.map((s) => `${s.name} ${weekMinutes(s)}`).join(', ')} — ни один вариант сам по себе не даёт 150. После скидок: зал 29 €; бассейн по средам 3 €, но сред в месяце только 4 → ср + сб = 4 × 3 + 4 × 4,50 = 30 € (у ученика есть удостоверение курса). Зал + бассейн по средам = 29 + 12 = 41 € > 40 — не проходит. После новости бег нельзя → рабочий план: бассейн ср + сб (90 мин) + 60 мин на своём велосипеде = 150 мин, 30 € (кроме июля: бассейн закрыт → велосипед/ходьба). Ключ к недельному плану: нет пересечений с вождением (урок 8) и сменами (урок 5; E без работы — «Mul ei ole vahetusi», засчитывать), минимум 150 минут, максимум 40 € за 4 недели. Пример при свободных окнах: «K ja L 45 min ujumist + kummalgi päeval 30 min kõndi = 150 min nädalas, 30 € nelja nädala eest». Если в субботу в 10 вождение — бассейн в это время не засчитывать. Папа (не студент, льгот нет): ходьба 30 мин 5 раз (бесплатно) или бассейн раз в неделю 4 × 4,50 = 18 € ≤ 20 €. Скидка 3 € — только с удостоверением учащегося (у ученика есть).`,
  groups: 'Пара: A — спрашивает, B — администратор (карточка в ключе), потом смена ролей: тренировка для ребёнка. Один на один: вы — администратор. Группа 3–4: администратор + два клиента + наблюдатель отмечает -ma/-mas.',
  errors: [
    '«Ma käin ujuma» — käin ujumas (-mas).',
    '«Ma hakkan käia» — hakkan käima (-ma).',
    '«kaks korda nädal» — kaks korda nädalas.',
    'План без дней и времени — спросите «Mis päeval? Mis kell?»',
  ],
  notes: [
    'Голос тренера (текст): «' + COACH_9 + '»',
    'Карточка B (администратор) — в ключе у «Küsi spordikeskusest». Новость врача — после разговора.',
    '150 минут в неделю — упрощённая общая рекомендация; не медицинский совет.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

// ==== LESSON 10 „Tervisepäev” — one health tip for the course's health day, with numbers; final: present ============
const L10 = 'b1v7-010';
const SLEEP = [
  { id: 'a', label: 'Alla 6 tunni', n: 5 },
  { id: 'b', label: '6 kuni alla 7 tunni', n: 9 },
  { id: 'c', label: '7–9 tundi', n: 6 },
];
const ALL10 = SLEEP.reduce((s, x) => s + x.n, 0);
const pct = (x) => Math.round((x.n / ALL10) * 100);
const DOC_10 = 'Tere! Olen unearst. Täiskasvanu vajab tavaliselt seitse kuni üheksa tundi und. Hea uni algab õhtul: pane telefon ära vähemalt tund aega enne magamaminekut. Magamistoas võiks olla kaheksateist kuni kakskümmend kraadi. Ja ära joo kohvi pärast kella nelja.';
const situ10 = block('010_d_situ', 'text', 'white', '', {
  heading: 'Kursuse tervisepäev',
  text: 'Reedel on kursusel **tervisepäev**. Iga õpilane räägib **2 minutit** ühest nõuandest. Rühm (20 inimest) vastas küsitlusele. Sina valid oma nõuande ja numbrid.',
}, 'half');
const warm10 = purpose(teach({ ...B.speaking('010_d_warm', 'Minu harjumus.',
  'Räägi paarilisele 30–60 sekundit: mitu tundi magad, millal lõpeb sinu viimane treening ja mida teed pärast seda? Siis võrdle tunni 9 plaaniga.',
  ['Mitu tundi?', 'Millal lõpeb viimane treening?', 'Mida teed pärast seda?'], [30, 60]), inLesson: true, width: 'half', span: 6 }, 'Один на один: вы — партнёр, расскажите о своей привычке в ответ.'),
'Soojendus: õpilase päris harjumus on ettekande alus.');
const doc10 = block('010_d_doc', 'chat', 'white', 'g_read', {
  title: 'Unearst kursuse rühmas.', app: 'Sõnumid', me: 'me',
  listenFor: 'Mitu tundi und vajab täiskasvanu? Mida teha tund enne und? Mis temperatuur? Mida mitte juua?',
  people: [{ id: 'doc', name: 'Unearst', initials: 'U' }],
  messages: [{ from: 'doc', text: '', time: '10:00', audio: voice(L10, 'unearst-10.mp3', 20), transcript: DOC_10 }],
}, 'half');
const missed10 = missed('010', 9, 'Näide: ujula kolmapäeval ja laupäeval kell 18 (kokku 90 min) ja rattasõit pühapäeval 60 min; 30 € kuus. Viimane treening lõpeb kell 19.');
const chart10 = purpose(teach(B.planning('010_d_chart', 'Küsitluse tulemused (20 õpilast).',
  'Osa A on sinu käes. Osa B täidad paarilise sõnade järgi.',
  [`A · Uni: ${SLEEP.map((x) => `${x.label.toLowerCase()} ${x.n}`).join(' · ')}`, 'B · Ekraan õhtul üle 3 tunni: …', 'B · Kohv pärast kella 16: …', 'B · Õhtune jalutuskäik: …', 'Enne uudist – minu nõuanne ja kaks näitajat'], 1), 'Один на один: часть B называете вы (карточка B в ключе), когда ученик спрашивает.'),
  'Tulemuste tabel koondab mõlemad pooled: ettekandesse valitakse üks näitaja.');
const notice10 = block('010_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **soovitan** magada 7–9 tundi.',
    '2) **On oluline** panna telefon ära.',
    '3) **Tasub** proovida.',
    '4) **Ära joo** kohvi pärast kella nelja!',
    'Mis vormis on tegusõna pärast „soovitan”, „on oluline” ja „tasub”? Kuidas on lause 4 teistsugune?',
  ].join('\n'),
}, 'half');
const rule10 = block('010_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**soovitan / on oluline / tasub / proovi** + -da: soovitan magada, on oluline puhata.',
    'Käsk ühele: **ära** + tüvi: ära joo, ära vaata. Kõigile: **ärge jooge**.',
    'Vene keeles: *советую спать · важно отдыхать · не пей*',
  ],
}, 'half');
const mine10 = purpose(B.planning('010_d_mine', 'Minu nõuanded.', 'Kirjuta kolm nõuannet: kaks -da vormiga ja üks keelu vormiga.', ['Ma soovitan …', 'On oluline …', 'Ära …'], 1),
  'Õpilane sõnastab kolm oma nõuannet, millest üks läheb tema ettekandesse.');
const calc10 = purpose(block('010_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Mitu protsenti?',
  instruction: `Küsitlusele vastas ${ALL10} kursuslast. Arvuta iga vastuse protsent.`,
  columns: SLEEP.map((s) => s.label),
  rows: [{ label: 'Õpilasi', values: SLEEP.map((s) => s.n), unit: '' }],
  ask: [{ key: 'pct', label: 'Protsent', answers: SLEEP.map(pct), unit: '%' }],
  unit: '',
}), 'Õpilane arvutab küsitluse protsendid; üks number läheb tema 90-sekundilisse ettekandesse.');
const help10 = help('010_p_help', [`Protsent = õpilasi : ${ALL10} × 100.`, `5 : ${ALL10} = 0,25 → 25 %.`]);
const survey10 = stage(purpose(teach(block('010_p_survey', 'infogap', 'white', 'g_use', {
  title: 'Pange küsitlus kokku.',
  instruction: 'Õpetaja annab ühele teist küsitluse teise poole (kaart B). Ära näita oma kaarti. Individuaaltunnis on kaart B õpetajal. Küsige teineteiselt numbreid ja valige kumbki üks nõuanne.',
  roleA: `Sinu pool küsitlusest: **uni** (vt arvutust: ${SLEEP.map((s) => `${s.label.toLowerCase()} ${s.n}`).join(', ')}). Unearsti nõuanne: magamistuba 18–20 kraadi. Küsi paariliselt: **ekraani ja kohvi numbrid** ning **mis nõuanne talle tundub kõige olulisem**. Kirjuta numbrid üles.`,
  roleB: 'Sinu pool küsitlusest: **ekraan ja kohv**. Ütle ainult siis, kui küsitakse.\n\n**Kaart B:** 12 õpilast 20-st vaatab õhtul telefoni üle 3 tunni. 8 õpilast joob kohvi pärast kella 16. 4 õpilast käib õhtul jalutamas. Unearsti nõuanne: ekraan välja tund aega enne und.',
  foundPrompt: 'Mida sa paariliselt teada said? (numbrid ja nõuanne)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe teist poolt töölehelt „Kodus”.',
}), 'Один на один: у вас вторая половина опроса (карточка B в ключе). Цифры — только на вопрос.'),
'Infolünk: ettekande teine number selgub ainult küsides.'), 5, 30, 'Kasuta', 'present');
const twist10 = block('010_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kursuse juht kirjutas.',
  lockText: 'Ava alles siis, kui 4. ülesande plaan on kirjas.',
  from: 'Kursuse juht',
  text: '„Esinejaid on palju: igaüks saab **ainult 90 sekundit** ja **ühe arvulise näitaja küsitlusest**.” Mida jätad välja?',
});
const tip10 = purpose(teach(block('010_p_tip', 'decision', 'blue', 'g_use', {
  title: 'Minu nõuanne.',
  instruction: 'Vali üks nõuanne ja kasuta mõlemat näitajat ülesandest 3.',
  options: [{ id: 'U', label: 'U · Uni 7–9 tundi' }, { id: 'E', label: 'E · Ekraan välja tund enne und' }, { id: 'K', label: 'K · Kohv mitte pärast kella 16' }],
  askBackup: false,
  reasonPrompt: 'Koosta 3–4 lausega kaheminutilise ettekande plaan. Alusta küsimusega, kasuta kaht küsitluse näitajat ja anna üks nõuanne (soovitan / on oluline + -da). Too näide 9. tunni nädalaplaanist ja lõpeta ettekanne.',
  minWords: 30, carry: 'nõuanne', carryLabel: 'Minu nõuanne tervisepäevaks',
}), 'Один на один: вы — слушатель; спросите, почему именно этот совет.'), 'Õpilane valib, mis on rühmale kõige olulisem, ja lühendab.');
const after10 = purpose(B.planning('010_p_after', 'Pärast uudist.',
  'Lühenda oma plaani.', ['Mida jätan välja?', 'Millise näitaja jätan alles ja miks?'], 2),
  'Ülesanne näitab, mida uudis plaanis muutis.');
const talk10 = purpose(teach({ ...B.speaking('010_p_talk', 'Minu ettekanne pärast uudist.',
  'Pea kinni kursuse juhi antud ajast: number, nõuanne, põhjus ja näide oma nädalast. Kuula küsimust ja kohanda nõuannet.',
  ['Algus: küsimus või number', 'Nõuanne ja põhjus', 'Vastus küsimusele'], [80, 100], 'Kas teadsite, et …? · Ma soovitan … · On oluline …'), inLesson: true },
'Слушатель (партнёр или вы) после 60 секунд задаёт вопрос «Aga kui ma lõpetan töö alles kell 22?» — у ученика его нет заранее; ученик адаптирует совет и заканчивает в 90 с.'),
'Ettekanne: number + nõuanne + reaktsioon küsimusele.');
// the time limit comes with the news: until then the recorder shows only the clock
talk10.data = { ...talk10.data, hideTarget: true };
const analyse10 = stage(purpose(block('010_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb algus haarab kuulajad?',
  instruction: 'Kaks õpilast räägivad vee joomisest. Kumb algus on parem ja miks?',
  options: [
    { id: '1', label: '„Tere, minu teema on vesi.”' },
    { id: '2', label: '„Kas teadsite, et 15 õpilast 20-st joob päevas alla ühe liitri vett?”' },
  ],
  askBackup: false, reasonPrompt: 'Mis teeb alguse huvitavaks? Kirjuta oma ettekande esimene lause uuesti.', minWords: 15, carry: '',
}), 'Õpilane näeb, et number ja küsimus haaravad — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const evening10 = block('010_p_evening', 'text', 'white', '', { heading: 'Uus olukord: õhtused kursuslased', text: 'Õhtuse kursuse õppijad töötavad kella 18-ni, söövad hilja ja lähevad magama pärast südaööd. Neil on hommikul kell 7 äratus.' }, 'half');
const eveningTalk = purpose({ ...B.speaking('010_p_evening_talk', 'Nõusta õhtuseid kursuslasi.',
  'Räägi 2 minutit, ilma paberita: soovita neile üht muudatust ja põhjenda. Kuulaja vaidleb vastu („Mul pole selleks aega!”) — vasta.',
  ['Üks muudatus', 'Põhjus', 'Vastus vastuväitele'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: uus kuulajaskond, ilma näidiseta, vastuväitega.');
const crit10 = criteria('010_p_criteria', [
  { name: 'Otsus', d0: 'Nõuannet ei ole.', d1: 'Nõuanne on, aga ilma numbrita.', d2: 'Nõuanne on põhjendatud numbriga küsitlusest.' },
  { name: 'Uus info', d0: 'Ma ei arvestanud 90 sekundiga.', d1: 'Lühendasin, aga rääkisin üle aja.', d2: 'Mahutasin ettekande 90 sekundisse ühe arvulise näitajaga küsitlusest.' },
  { name: 'Suhtlus', d0: 'Ei küsinud paariliselt numbreid.', d1: 'Küsisin numbreid, aga ei vastanud kuulaja küsimusele.', d2: 'Küsisin numbrid ja vastasin kuulaja küsimusele.' },
  { name: 'Keel', d0: 'Nõuande vormid puuduvad.', d1: 'Üks või kaks vormi on õiged.', d2: 'Vähemalt kolm vormi on õiged: soovitan / on oluline / tasub + -da ja ära + tüvi.' },
]);
const desk10 = answersAtHome('010_t_desk', 'Küsitluse teine pool', [
  '12 õpilast 20-st vaatab õhtul telefoni üle 3 tunni (60 %). 8 õpilast joob kohvi pärast kella 16 (40 %). 4 õpilast käib õhtul jalutamas.',
  'Unearsti nõuanne: ekraan välja tund aega enne und.',
  'Uudis (loe pärast 4. ülesande plaani kirjapanekut): igaüks saab ainult 90 sekundit ja ühe arvulise näitaja küsitlusest.',
]);
const slide10 = purpose(teach(B.writing('010_t_slide', 'Minu slaid ja tekst.',
  'Kirjuta oma ettekande tekst 5–7 lausega: küsimus või number, nõuanne, põhjus, üks keeld (ära …), lõpp. Kirjuta ka slaidi pealkiri (kuni 6 sõna).',
  [5, 7], ['soovitan', 'on oluline', 'ära', '%'], 3),
'Один на один: проверьте -da после soovitan / on oluline и форму запрета.'),
'Õpilane kirjutab oma ettekande teksti ja slaidi pealkirja — neid kasutab ta tervisepäeval.');
const voice10 = purpose({ ...B.speaking('010_t_voice', 'Häälsõnum kolleegile.',
  'Kolleeg töötab öövahetustes ja magab päeval halvasti. Salvesta 60–90-sekundiline sõnum: üks nõuanne, põhjus ja mida ta võiks juba täna proovida.',
  ['Nõuanne', 'Põhjus', 'Mida täna proovida?'], [60, 90], 'Ma soovitan … · On oluline … · Ära …') },
'Õpilane annab uuele inimesele uues olukorras ühe põhjendatud nõuande — ilma ettekande tekstita.');
const TEACHER_PAGE_10 = {
  goal: 'Выступление 90 секунд на дне здоровья курса: голос врача сна, проценты из опроса группы, обмен половинами опроса (инфолакуна), новость «только 90 секунд и одна цифра», выбор совета и выступление; soovitan / on oluline / tasub + -da, ära + основа.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: разминка → голос врача → станция 4 (проценты) → станция 5: обмен опросом → №3–4 план на две минуты с двумя показателями → новость → №5 оставить один показатель → №6 выступление 90 секунд. Märka и анализ — дома.',
  hook: 'Без подсказки: «Mitu tundi sa eile magasid? Mis sind segab?»',
  plan: [
    '0–7: Meenuta — разминка 30–60 секунд о своих привычках сна.',
    '7–22: Avasta — голос врача сна (задание до прослушивания), фото.',
    '22–30: Märka — soovitan / on oluline / tasub + -da, ära + основа; правило по кнопке; три свои фразы.',
    '30–42: Harjuta — проценты (ключ ниже).',
    '42–72: Kasuta — обмен данными → №3–4. Ученик записывает план на две минуты с двумя показателями → зачитайте новость → №5. Ученик оставляет один показатель и объясняет выбор → №6. Выступление 90 секунд с вопросом слушателя.',
    '72–80: Analüüsi — какое начало лучше (тема воды) → своя первая фраза.',
    '80–90: Kontrolli — вечерние слушатели курса, 2 минуты без образца, с возражением «Mul pole aega» → самооценка. Дом: текст и слайд, голосовое коллеге (ночные смены).',
  ],
  sources: `Проценты: ${SLEEP.map((s) => `${s.label} ${s.n} → ${pct(s)} %`).join(', ')}; меньше 7 часов — 14 из 20 = 70 %. Карточка B: экран > 3 ч — 12 (60 %), кофе после 16 — 8 (40 %). Сильный ответ: начало с вопроса/числа, один совет с причиной, укладывается в 90 с, отвечает на вопрос слушателя.`,
  groups: 'Пара: A — сон, B — экран и кофе (карточка в ключе), обмен цифрами, потом каждый выступает. Один на один: карточка B у вас, вы же задаёте вопрос. Группа 3–4: выступления по кругу, наблюдатель следит за временем и -da.',
  errors: [
    '«Ma soovitan magama» — soovitan magada (-da).',
    '«Ära joob» — ära joo (основа).',
    '«25 protsenti õpilased» — 25 protsenti õpilastest.',
    'Выступление без числа — спросите «Mitu õpilast?»',
  ],
  notes: [
    'Голос врача сна (текст): «' + DOC_10 + '»',
    'Карточка B (вторая половина опроса) — в ключе у «Pange küsitlus kokku». Зачитайте новость после записи плана в №4.',
    'Данные опроса выдуманы для урока; советы упрощены, не медицинская консультация.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-02',
  course: 'b1v7',
  title: 'Tervis ja heaolu',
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
  'b1v7-006': {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Ma jäin haigeks',
    canDo: 'Ma kirjeldan oma sümptomeid, küsin perearstikeskusest aega ja tõendit, võrdlen abi saamise võimalusi raha ja aja järgi ning otsustan.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Sümptomid, kolm võimalust ja Kadri nõuanne.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, helista registraatorile ja otsusta.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri õpetajale ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_6,
    discover: [
      photo(L6, '006_d_hero', 'sick.webp', 'Öökapil on kraadiklaas, tass sidruniteed, salvrätikud ja telefon ekraaniga alla.', 'Esmaspäeva hommik.'),
      stage(situ6, 1, 7, 'Meenuta'),
      recall6,
      missed6,
      stage(options6, 2, 15, 'Avasta'),
      kadri6,
      stage(notice6, 3, 8, 'Märka'),
      rule6,
      mine6,
    ],
    practice: [stage(calc6, 4, 12, 'Harjuta'), help6, call6, times6, first6, twist6, choice6, carry('006', 'Tunni 7'), analyse6, { ...anna6, pageBreakBefore: true }, annaHelp, annaTalk, crit6],
    transfer: [desk6, mail6, voice6, vocab('006_t_vocab', 'palavik, kurk valutab, sümptom, perearst, registraator, vaba aeg, visiit, tõend, haigusleht, nõuandeliin, erakliinik, pean minema, tuleb helistada', ['tingimus', 'võimalus', 'kokku']), harjuta('006_t_harjuta', 'pean + -ma, tuleb + -da')],
  },
  'b1v7-007': {
    noGames: true,
    title: 'Apteegis',
    canDo: 'Ma mõistan arsti ja apteekri juhiseid, küsin apteegis odavamat varianti ja ohutuse kohta, arvutan, kui kaua rohi kestab, ning selgitan teisele, kuidas rohtu võtta.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Esimene mõte, arsti häälsõnum ja juhendi sõnad.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi apteekrilt ja selgita.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Juhend külmkapile ja häälsõnum emale.' },
    },
    teacherPage: TEACHER_PAGE_7,
    discover: [
      photo(L7, '007_d_hero', 'pharmacy.webp', 'Apteegi lett: riiulitel rohukarbid, letil väike paberkott.', 'Apteek, 15 € taskus.'),
      stage(situ7, 1, 7, 'Meenuta'),
      recall7,
      missed7,
      stage(firstPick7, 2, 15, 'Avasta'),
      ask7,
      doctor7,
      photo(L7, '007_d_meds', 'medicine.webp', 'Köögilaual klaas vett, tablettide plaat, kurgusprei ja imemistablettide karp.', 'Mida osta ja kuidas võtta?'),
      stage(notice7, 3, 8, 'Märka'),
      rule7,
      mine7,
    ],
    practice: [stage(calc7, 4, 12, 'Harjuta'), help7, pharm7, twist7, buy7, carry('007', 'Tunni 8'), analyse7, jaan7, jaanTalk, crit7],
    transfer: [desk7, note7, voice7, vocab('007_t_vocab', 'apteek, apteeker, retsept, tablett, sprei, annus, toimeaine, allergia, korda päevas, enne sööki, pärast sööki, kõrvaltoime, odavam', ['perearst', 'tõend', 'pean minema']), harjuta('007_t_harjuta', 'korda päevas, enne / pärast + osastav')],
  },
  'b1v7-008': {
    noGames: true,
    title: 'Puudumine ja uued ajad',
    canDo: 'Ma tühistan ja lükkan edasi aegu, arvutan tühistamise tähtaegu ja tasusid, lepin viisakalt kokku uue aja ja annan edasi, mida arst ütles.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kalender, esimene otsus ja automaatvastaja.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta tähtajad, lepi kokku ja sea järjekord.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri hambaarstile ja häälsõnum sõbrale.' },
    },
    teacherPage: TEACHER_PAGE_8,
    discover: [
      { ...calPhoto8, id: '008_d_hero' },
      stage(first8, 1, 7, 'Meenuta'),
      recall8,
      missed8,
      situ8,
      stage(auto8, 2, 15, 'Avasta'),
      photo(L8, '008_d_car', 'drivingcar.webp', 'Autokooli õppeauto sügisel kõnnitee ääres, katusel tühi silt.', 'Homme kell 7.30 on sõidutund.'),
      stage(notice8, 3, 8, 'Märka'),
      rule8,
      mine8,
    ],
    practice: [stage(calc8, 4, 12, 'Harjuta'), help8, talk8, twist8, plan8, carry('008', 'Tunni 9'), analyse8, maria8, mariaTalk, crit8],
    transfer: [desk8, mail8, voice8, vocab('008_t_vocab', 'tühistama, edasi lükkama, kokku leppima, tähtaeg, tasu, sõidutund, hambaarst, tõend, uus aeg, kahjuks, kas oleks võimalik, arst ütles, et', ['korda päevas', 'pärast', 'tõend']), harjuta('008_t_harjuta', 'et- ja sest-laused')],
  },
  'b1v7-009': {
    noGames: true,
    title: 'Liikumine',
    canDo: 'Ma võrdlen spordivõimalusi hinna ja aja järgi, küsin soodustusi, teen realistliku nädalaplaani ja muudan seda uue info põhjal.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu nädal, kolm võimalust ja treeneri sõnum.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi soodustusi ja tee plaan.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kuu plaan ja kutse sõbrale.' },
    },
    teacherPage: TEACHER_PAGE_9,
    discover: [
      photo(L9, '009_d_hero', 'running.webp', 'Jooksujalanõud ja veepudel pargiraja ääres pingil varahommikul.', '150 minutit nädalas.'),
      stage(situ9, 1, 7, 'Meenuta'),
      recall9,
      missed9,
      stage(coach9, 2, 15, 'Avasta'),
      offers9,
      stage(notice9, 3, 8, 'Märka'),
      rule9,
      mine9,
    ],
    practice: [stage(calc9, 4, 12, 'Harjuta'), help9, club9, grid9, first9, twist9, week9, carry('009', 'Tunni 10'), analyse9, dad9, dadTalk, crit9],
    transfer: [desk9, write9, voice9, vocab('009_t_vocab', 'liikumine, trenn, jõusaal, ujula, kaart, soodushind, algaja, treener, korda nädalas, hakkan käima, käin ujumas, põletik, plaan', ['tühistama', 'uus aeg', 'kokku leppima']), harjuta('009_t_harjuta', 'hakkan + -ma, käin + -mas')],
  },
  'b1v7-010': {
    noGames: true,
    title: 'Tervisepäev',
    canDo: 'Ma kogun ja arvutan küsitluse numbrid, vahetan infot paarilisega ja esitan lühikese põhjendatud tervisenõuande ning vastan kuulaja küsimusele.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Minu harjumus, unearsti nõuanne ja nõuande sõnad.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta protsendid, pane küsitlus kokku ja esine.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Slaid, tekst ja salvestatud proov.' },
    },
    teacherPage: TEACHER_PAGE_10,
    discover: [
      photo(L10, '010_d_hero', 'flipchart.webp', 'Hele klassiruum, flipchart’il lihtne kolme tulbaga diagramm, toolid poolringis.', 'Reedel on tervisepäev.'),
      stage(warm10, 1, 7, 'Meenuta'),
      missed10,
      situ10,
      stage(doc10, 2, 15, 'Avasta'),
      stage(notice10, 3, 8, 'Märka'),
      rule10,
      mine10,
    ],
    practice: [stage(calc10, 4, 12, 'Harjuta'), help10, survey10, chart10, tip10, twist10, after10, talk10, carry('010', 'Tunni 11', 'Kirjuta lõplik nõuanne ja näide oma õhtust.'), analyse10, evening10, eveningTalk, crit10],
    transfer: [desk10, slide10, voice10, vocab('010_t_vocab', 'uni, küsitlus, protsent, ekraan, harjumus, nõuanne, esinema, ettekanne, slaid, soovitan, on oluline, tasub, ära', ['liikumine', 'korda nädalas', 'plaan']), harjuta('010_t_harjuta', 'soovitan / on oluline + -da, ära + tüvi')],
  },
};

// the teacher's answer key: why each answer is right
export const EXPLAIN = {
  '006_p_calc': [
    `Raha = visiit + 2 × sõit: ${CARE.map((c) => `${c.id} ${c.fee} + 2 × ${String(c.ride).replace('.', ',')} = ${careCost(c)} €`).join('; ')}.`,
    `Aeg = 2 × tee + visiit: ${CARE.map((c) => `${c.id} 2 × ${c.way} + ${c.visit} = ${careTime(c)} min`).join('; ')}.`,
  ],
  '007_p_calc': [
    `Päevi = pakis : päevas: ${MEDS.map((m) => `${m.name} ${m.pack} : ${m.perDay} = ${days(m)}`).join('; ')}.`,
    `Hind päevas = hind : päevi: ${MEDS.map((m) => `${m.name} ${String(m.price.toFixed(2)).replace('.', ',')} : ${days(m)} ≈ ${String(perDayPrice(m).toFixed(2)).replace('.', ',')} €`).join('; ')}.`,
  ],
  '008_p_calc': [
    'Aega jäänud: E 8.00 → T 7.30 = 23,5 h; E 8.00 → E 18.00 = 10 h; E 8.00 → K 10.00 = 50 h.',
    `Tasu enne läbirääkimisi (tõend ainult kursuse jaoks): autokool 23,5 < 24 → 35 €; hambaarst 10 < 12 → 20 €; kursus tõendiga 0 €.`,
    'Pärast läbirääkimisi ja uudist: autokool 0 € (tõend või ise pakutud uus aeg samal nädalal), hambaarst 0 € (tühistad enne kella 12), kursus 0 € — kokku 0 €.',
  ],
  '009_p_calc': [
    'Korda kuus = 2 × 4 = 8.',
    `Hind kuus: jõusaal 39 €; ujula 8 × 4,50 € = 36 €; jooksuklubi 0 €.`,
    'Soodustustega (kaart B): ujula kolmapäeval 3 €, aga kolmapäevi on kuus 4: K + L = 4 × 3 + 4 × 4,50 = 30 €. Jõusaal 29 € + ujula kolmapäeviti 12 € = 41 € — üle 40 €.',
    `Minutit nädalas = 2 × minutit korraga: ${SPORT.map((s) => `${s.name} ${weekMinutes(s)}`).join('; ')}.`,
  ],
  '010_p_calc': [`Protsent = õpilasi : ${ALL10} × 100: ${SLEEP.map((s) => `${s.label} ${s.n} : ${ALL10} × 100 = ${pct(s)} %`).join('; ')}.`],
};

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check …)
finishV7(LESSONS);
