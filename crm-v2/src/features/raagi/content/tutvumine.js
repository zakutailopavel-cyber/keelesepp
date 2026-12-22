// „KeeleSepp · Räägi” pilot topic 1 (docs/RAAGI_APP.md): „Tutvumine”, A2 — name, origin (kust? → -st), where one
// lives (kus? → -s), work / study (ma → -n), languages (räägin … keelt) and family (kaks last).
// Pure data: the scripted tutor (engine/scriptedProvider.js) reads the steps, the matcher (engine/match.js) the
// answers and typical errors, the notebook (Vihik) its two pages. Every Estonian sentence is A2-level and checked;
// the Russian lines are the learner's help, not a literal translation.

// --- place names in the forms the topic needs -------------------------------------------------------------------
// nom = nimetav (Tallinn), gen = omastav (Tallinna — the typical „Ma elan Tallinna” error), ine = kus? (Tallinnas),
// ela = kust? (Tallinnast). Kohtla-Järve and Sillamäe take -l / -lt (kus? Kohtla-Järvel) — the rule card says so.
export const HOME_PLACES = Object.freeze([
  { nom: 'Tallinn', gen: 'Tallinna', ine: 'Tallinnas', ela: 'Tallinnast' },
  { nom: 'Tartu', gen: 'Tartu', ine: 'Tartus', ela: 'Tartust' },
  { nom: 'Narva', gen: 'Narva', ine: 'Narvas', ela: 'Narvast' },
  { nom: 'Pärnu', gen: 'Pärnu', ine: 'Pärnus', ela: 'Pärnust' },
  { nom: 'Maardu', gen: 'Maardu', ine: 'Maardus', ela: 'Maardust' },
  { nom: 'Jõhvi', gen: 'Jõhvi', ine: 'Jõhvis', ela: 'Jõhvist' },
  { nom: 'Rakvere', gen: 'Rakvere', ine: 'Rakveres', ela: 'Rakverest' },
  { nom: 'Viljandi', gen: 'Viljandi', ine: 'Viljandis', ela: 'Viljandist' },
  { nom: 'Keila', gen: 'Keila', ine: 'Keilas', ela: 'Keilast' },
  { nom: 'Haapsalu', gen: 'Haapsalu', ine: 'Haapsalus', ela: 'Haapsalust' },
  { nom: 'Kuressaare', gen: 'Kuressaare', ine: 'Kuressaares', ela: 'Kuressaarest' },
  { nom: 'Kohtla-Järve', gen: 'Kohtla-Järve', ine: 'Kohtla-Järvel', ela: 'Kohtla-Järvelt', external: true },
  { nom: 'Sillamäe', gen: 'Sillamäe', ine: 'Sillamäel', ela: 'Sillamäelt', external: true },
]);

// where people come from (kust?): countries and big cities. -maa countries take -lt (Venemaalt, Saksamaalt).
export const ORIGIN_PLACES = Object.freeze([
  { nom: 'Ukraina', ine: 'Ukrainas', ela: 'Ukrainast' },
  { nom: 'Venemaa', ine: 'Venemaal', ela: 'Venemaalt', external: true },
  { nom: 'Eesti', ine: 'Eestis', ela: 'Eestist' },
  { nom: 'Läti', ine: 'Lätis', ela: 'Lätist' },
  { nom: 'Leedu', ine: 'Leedus', ela: 'Leedust' },
  { nom: 'Soome', ine: 'Soomes', ela: 'Soomest' },
  { nom: 'Poola', ine: 'Poolas', ela: 'Poolast' },
  { nom: 'Saksamaa', ine: 'Saksamaal', ela: 'Saksamaalt', external: true },
  { nom: 'Valgevene', ine: 'Valgevenes', ela: 'Valgevenest' },
  { nom: 'Moldova', ine: 'Moldovas', ela: 'Moldovast' },
  { nom: 'Gruusia', ine: 'Gruusias', ela: 'Gruusiast' },
  { nom: 'Armeenia', ine: 'Armeenias', ela: 'Armeeniast' },
  { nom: 'Kasahstan', ine: 'Kasahstanis', ela: 'Kasahstanist' },
  { nom: 'Usbekistan', ine: 'Usbekistanis', ela: 'Usbekistanist' },
  { nom: 'Kiiev', ine: 'Kiievis', ela: 'Kiievist' },
  { nom: 'Harkiv', ine: 'Harkivis', ela: 'Harkivist' },
  { nom: 'Odessa', ine: 'Odessas', ela: 'Odessast' },
  { nom: 'Dnipro', ine: 'Dnipros', ela: 'Dniprost' },
  { nom: 'Lviv', ine: 'Lvivis', ela: 'Lvivist' },
  { nom: 'Minsk', ine: 'Minskis', ela: 'Minskist' },
  { nom: 'Riia', ine: 'Riias', ela: 'Riiast' },
  { nom: 'Moskva', ine: 'Moskvas', ela: 'Moskvast' },
  { nom: 'Peterburi', ine: 'Peterburis', ela: 'Peterburist' },
  ...HOME_PLACES.map(({ nom, ine, ela, external }) => ({ nom, ine, ela, ...(external ? { external } : {}) })),
]);

// --- rules: one short line each, shown under a correction („kus? → -s · где? → окончание -s”) --------------------
export const RULES = Object.freeze({
  'kus-s': { et: 'kus? → -s', ru: 'где? → окончание -s', note: 'Kohtla-Järvel, Sillamäel: -l', why: 'Küsimus on kus? — siis -s:' },
  'kust-st': { et: 'kust? → -st', ru: 'откуда? → окончание -st', note: 'Venemaalt, Saksamaalt: -lt', why: 'Küsimus on kust? — siis -st:' },
  keelt: { et: 'räägin + keelt', ru: 'говорю + keelt: eesti keelt = по-эстонски', why: 'Räägin mida? — keelt:' },
  'keelt-lahku': { et: 'eesti keelt — kaks sõna', ru: 'eesti keelt пишется раздельно', why: 'Kaks sõna:' },
  'arv-last': { et: 'kaks, kolm … + last', ru: 'после числа: kaks last', why: 'Pärast arvu tuleb last:' },
  'yks-laps': { et: 'üks laps, kaks last', ru: 'один ребёнок = üks laps', why: 'Üks — siis laps:' },
  'ei-ole-lapsi': { et: 'ei ole + lapsi', ru: 'нет детей = Mul ei ole lapsi', why: 'Ei ole — siis lapsi:' },
  'mul-on': { et: 'mul on …', ru: 'у меня есть = mul on', why: 'Mul on = у меня есть:' },
  'ma-n': { et: 'ma → -n: ma töötan, ma õpin', ru: 'я → окончание -n', why: 'Ma … — lõpus -n:' },
  'olen-ei': { et: 'Ma töötan (ilma „olen”)', ru: 'без olen: Ma töötan, Ma õpin', why: 'Ilma „olen”:' },
  'nimi-on': { et: 'Minu nimi on …', ru: 'нужен глагол on: Minu nimi on …', why: 'Nimi on — siis „on”:' },
  minu: { et: 'minu nimi = моё имя', ru: 'мой, моё = minu', why: 'Minu nimi:' },
  'kust-kysi': { et: 'kust? = откуда? · kus? = где?', ru: 'откуда? = kust?', why: 'Pärit olema — küsime kust:' },
  'kus-kysi': { et: 'kus? = где? · kust? = откуда?', ru: 'где? = kus?', why: 'Elama — küsime kus:' },
});

// the skills the staff page counts („Mis paraneb”): rule → the name a teacher reads
export const SKILLS = Object.freeze({
  'kus-s': 'kus? → -s (elan Tallinnas)',
  'kust-st': 'kust? → -st (pärit Ukrainast)',
  keelt: '„eesti keelt” — osastav',
  'arv-last': 'arv + osastav (kaks last)',
  'ma-n': 'ma töötan / ma õpin',
  kysi: 'Küsib ise vastu',
});

// the teacher's „Soovitus järgmiseks tunniks”: one line per rule that still has errors (staff page, Estonian)
export const SUGGESTIONS = Object.freeze({
  'kus-s': 'Kus? / Kust? linnade ja riikidega — 5 min paarisdialoog „Uus kolleeg”.',
  'kust-st': 'Kust? → -st riikidega: kaardiga mäng „Kust sa pärit oled?”.',
  keelt: '„Mis keeli sa räägid?” — ring klassis, iga vastus „… keelt”.',
  'keelt-lahku': 'Kirjuta tahvlile: eesti keelt, vene keelt (kaks sõna).',
  'arv-last': 'Arvsõna + osastav: kaks last, kolm venda, neli õde.',
  'yks-laps': 'üks laps / kaks last — piltidega kordus.',
  'ei-ole-lapsi': 'Eitus: Mul ei ole lapsi / autot / koera.',
  'mul-on': '„Mul on …” — pere pildi kirjeldus.',
  'ma-n': 'Pöördelõpp -n: ma töötan, ma õpin, ma elan — kiire ring.',
  'olen-ei': 'Ma töötan / Ma olen õpetaja — kumb kuhu.',
  'nimi-on': 'Tutvustus: „Minu nimi on …” paaris.',
  minu: 'minu / mina — tutvustuse kordus.',
  'kust-kysi': 'Küsimused kus? / kust? — õpilane küsib, õpetaja vastab.',
  'kus-kysi': 'Küsimused kus? / kust? — õpilane küsib, õpetaja vastab.',
});

// --- the conversation (Kõne: all 7 steps; Vestlus: the quick review) ---------------------------------------------
// `examples` = what the learner may say, for the offline „Mida sa ütlesid?” choice (no speech recognition yet): the
// right sentence first, then the typical errors — each one is matched by engine/match.js like a typed answer.
export const STEPS = Object.freeze([
  {
    id: 'nimi', phase: 'Nimi', own: 'nime',
    ask: { et: 'Tere! Mina olen Liis. Mis su nimi on?', ru: 'Привет! Я Лиис. Как тебя зовут?' },
    retry: { et: 'Mis su nimi on?', ru: 'Как тебя зовут?' },
    model: 'Minu nimi on Anna.',
    reply: { et: 'Väga meeldiv!', ru: 'Очень приятно!' },
    examples: ['Minu nimi on Anna.', 'Minu nimi Anna.', 'Mina nimi on Anna.'],
  },
  {
    id: 'parit', phase: 'Päritolu', rule: 'kust-st', key: 'pärit', own: 'päritolu',
    ask: { et: 'Kust sa pärit oled?', ru: 'Откуда ты родом?' },
    retry: { et: 'Kust sa pärit oled? Ütle veel kord.', ru: 'Откуда ты родом? Скажи ещё раз.' },
    model: 'Ma olen pärit Ukrainast.',
    reply: { et: 'Huvitav!', ru: 'Интересно!' },
    examples: ['Ma olen pärit Ukrainast.', 'Ma olen pärit Ukraina.', 'Ma olen pärit Venemaalt.'],
  },
  {
    id: 'elan', phase: 'Päritolu', rule: 'kus-s', key: 'elad', own: 'elukoha',
    ask: { et: 'Kus sa elad?', ru: 'Где ты живёшь?' },
    retry: { et: 'Kus sa elad? Ütle veel kord.', ru: 'Где ты живёшь? Скажи ещё раз.' },
    model: 'Ma elan Tallinnas.',
    reply: { et: 'Tore!', ru: 'Здорово!' },
    examples: ['Ma elan Tallinnas.', 'Ma elan Tallinna.', 'Ma elan Narvas.'],
  },
  {
    id: 'too', phase: 'Töö', rule: 'ma-n', key: 'töötad', own: 'töö',
    ask: { et: 'Mida sa teed? Kas sa töötad või õpid?', ru: 'Чем ты занимаешься? Ты работаешь или учишься?' },
    retry: { et: 'Kas sa töötad või õpid? Ütle veel kord.', ru: 'Ты работаешь или учишься? Скажи ещё раз.' },
    model: 'Ma töötan poes.',
    reply: { et: 'Väga hea!', ru: 'Очень хорошо!' },
    examples: ['Ma töötan poes.', 'Ma töötab poes.', 'Ma õpin ülikoolis.'],
  },
  {
    id: 'keeled', phase: 'Keeled', rule: 'keelt', key: 'keeli', win: '„eesti keelt” — õigesti.',
    ask: { et: 'Mis keeli sa räägid?', ru: 'На каких языках ты говоришь?' },
    retry: { et: 'Mis keeli sa räägid? Ütle veel kord.', ru: 'На каких языках ты говоришь? Скажи ещё раз.' },
    model: 'Ma räägin vene keelt ja natuke eesti keelt.',
    reply: { et: 'Tubli!', ru: 'Молодец!' },
    examples: ['Ma räägin vene keelt ja eesti keelt.', 'Ma räägin vene keel ja eesti keel.', 'Ma räägin eestikeelt.'],
  },
  {
    id: 'pere', phase: 'Pere', rule: 'arv-last', key: 'lapsi', own: 'pere',
    ask: { et: 'Räägi oma perest. Kas sul on lapsi?', ru: 'Расскажи о своей семье. У тебя есть дети?' },
    retry: { et: 'Kas sul on lapsi? Ütle veel kord.', ru: 'У тебя есть дети? Скажи ещё раз.' },
    model: 'Mul on kaks last.',
    reply: { et: 'Kui tore!', ru: 'Как здорово!' },
    examples: ['Mul on kaks last.', 'Mul on kaks lapsed.', 'Mul ei ole lapsi.'],
  },
  {
    id: 'kysi', phase: 'Küsi', rule: 'kysi', kind: 'ask',
    ask: { et: 'Nüüd küsi sina minult midagi!', ru: 'Теперь ты спроси меня о чём-нибудь!' },
    retry: { et: 'Küsi minult midagi, näiteks: „Kust sa pärit oled?”', ru: 'Спроси меня, например: «Откуда ты родом?»' },
    model: 'Kust sa pärit oled?',
    examples: ['Kust sa pärit oled?', 'Kus sa pärit oled?', 'Kus sa elad?'],
  },
]);

// what Liis answers to the learner's own question (step „kysi”); `null` key = any other question
export const LIIS_ANSWERS = Object.freeze({
  parit: { et: 'Ma olen pärit Tartust, aga elan nüüd Tallinnas.', ru: 'Я родом из Тарту, но сейчас живу в Таллинне.' },
  elan: { et: 'Ma elan Tallinnas, kesklinnas.', ru: 'Я живу в Таллинне, в центре.' },
  nimi: { et: 'Minu nimi on Liis.', ru: 'Меня зовут Лиис.' },
  keeled: { et: 'Ma räägin eesti, vene ja inglise keelt.', ru: 'Я говорю по-эстонски, по-русски и по-английски.' },
  pere: { et: 'Mul on üks poeg. Ta on kuus aastat vana.', ru: 'У меня один сын. Ему шесть лет.' },
  too: { et: 'Ma olen õpetaja. Ma töötan keelekoolis.', ru: 'Я учитель. Я работаю в языковой школе.' },
  other: { et: 'Hea küsimus! Räägime sellest järgmisel korral.', ru: 'Хороший вопрос! Поговорим об этом в следующий раз.' },
});

// the quick review (Vestlus, 2 min): five questions of the topic
export const REVIEW_STEPS = Object.freeze(['parit', 'elan', 'keeled', 'pere', 'kysi']);

export const PRAISE = Object.freeze([
  { et: 'Tubli!', ru: 'Молодец!' },
  { et: 'Õige!', ru: 'Правильно!' },
  { et: 'Väga hea!', ru: 'Очень хорошо!' },
]);
export const ALMOST = Object.freeze({ et: 'Peaaegu!', ru: 'Почти!' });
export const TOGETHER = Object.freeze({ et: 'Ütleme koos:', ru: 'Скажем вместе:' });
export const FINISH = Object.freeze({ et: 'Aitäh! Sa rääkisid endast väga hästi.', ru: 'Спасибо! Отличный рассказ о себе.' });

// --- the notebook (Vihik): explanation + check, two pages -----------------------------------------------------------
// `lines`: printed sentence with the ending to underline (`end`) and the handwritten help under it.
// `checks`: the sentence with a gap; `answer` = what goes into the gap (several accepted), `hint` = the base word.
export const NOTEBOOK = Object.freeze([
  {
    title: 'Kus? ja Kust?',
    lines: [
      { side: 'Kus?', text: 'Ma elan Tallinnas, Tartus.', ends: ['Tallinna|s', 'Tartu|s'], hand: { rule: 'kus? →', mark: '-s', ru: 'где?' } },
      { side: 'Kust?', text: 'Ma olen pärit Ukrainast.', ends: ['Ukraina|st'], hand: { rule: 'kust? →', mark: '-st', ru: 'откуда?' } },
      { side: 'Keel', text: 'Ma räägin eesti keelt.', ends: ['keel|t'], hand: { rule: 'räägin +', mark: 'keelt', ru: '= по-эстонски' } },
    ],
    checks: [
      { before: 'Ma elan Tartu', answer: ['s'], after: '', rule: 'kus-s', full: 'Ma elan Tartus.' },
      { before: 'Ma olen pärit Ukraina', answer: ['st'], after: '', rule: 'kust-st', full: 'Ma olen pärit Ukrainast.' },
      { before: 'Ma räägin eesti', answer: ['keelt'], hint: 'keel', after: '', rule: 'keelt', full: 'Ma räägin eesti keelt.', word: true },
    ],
    remember: ['Pea meeles:', 'kus? -s   kust? -st', 'Nüüd räägime!'],
    marks: [['kus?', '-s'], ['kust?', '-st']],
  },
  {
    title: 'Töö ja pere',
    lines: [
      { side: 'Ma', text: 'Ma töötan. Ma õpin.', ends: ['tööta|n', 'õpi|n'], hand: { rule: 'ma →', mark: '-n', ru: 'я …' } },
      { side: '1', text: 'Mul on üks laps.', ends: [], hand: { rule: 'üks', mark: 'laps', ru: 'один ребёнок' } },
      { side: '2, 3', text: 'Mul on kaks last.', ends: ['las|t'], hand: { rule: 'kaks +', mark: 'last', ru: 'после числа' } },
    ],
    checks: [
      { before: 'Ma tööta', answer: ['n'], after: 'poes.', rule: 'ma-n', full: 'Ma töötan poes.' },
      { before: 'Mul on kaks', answer: ['last'], hint: 'laps', after: '', rule: 'arv-last', full: 'Mul on kaks last.', word: true },
      { before: 'Mul ei ole', answer: ['lapsi'], hint: 'laps', after: '', rule: 'ei-ole-lapsi', full: 'Mul ei ole lapsi.', word: true },
    ],
    remember: ['Pea meeles:', 'kaks last, ei ole lapsi', 'Nüüd räägime!'],
    marks: [['kaks', 'last']],
  },
]);

export const TOPIC = Object.freeze({
  id: 'tutvumine',
  level: 'A2',
  // the A2 course (docs/A2_CURRICULUM_100.md): module 1 — open from the first lesson
  module: 1, fromLesson: 'a2-001',
  // the three small pictures of the home screen's format cards
  preview: { vihik: ['Kus? → -s', 'Ma elan Tallinnas ✓', 'Kust? → -st'], kone: 'Kust sa pärit oled?', vestlus: 'Ma elan Tallinnas.' },
  title: 'Tutvumine',
  subtitle: 'Nimi, päritolu, elukoht, töö, keeled ja pere.',
  invite: 'Räägi mulle endast!',
  // the next situation (result page „Kordame ülehomme”): same language, a new context
  next: { et: 'Uus olukord: tutvud tööl uue kolleegiga.', ru: 'Повторим послезавтра: знакомство с новым коллегой.' },
  formats: [
    { id: 'vihik', n: 1, name: 'Vihik', desc: 'Selgitus ja kontroll', minutes: 6 },
    { id: 'kone', n: 2, name: 'Kõne', desc: 'Räägi Liisiga', minutes: 5, extra: 'ka klassis' },
    { id: 'vestlus', n: 3, name: 'Vestlus', desc: 'Kiire kordus', minutes: 2 },
  ],
});

export const stepById = (id) => STEPS.find((step) => step.id === id) || null;
