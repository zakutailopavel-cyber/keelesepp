// „Räägi” topic 3: „Minu päev” (A2 module 3, from lesson a2-011: daily-routine, clock-time, frequency, week-plan).
// Clock time (mis kell? → kell seitse), ma → -n (ma ärkan, ma lähen — not „ma minen”), what one eats / drinks /
// watches (mida? → partitive: joon kohvi, loen raamatut), where to (kuhu? → tööle, kooli), how often (kaks korda
// nädalas). Pure data; the judges are engine/judges/paev.js.

export const RULES = Object.freeze({
  kell: { et: 'mis kell? → kell seitse', ru: 'во сколько? → kell + число', why: 'Kellaaeg: kell …:' },
  'ma-n': { et: 'ma → -n: ma ärkan, ma lähen', ru: 'я → окончание -n', why: 'Ma … — lõpus -n:' },
  'ma-lahen': { et: 'minema: ma lähen, sa lähed, ta läheb', ru: 'идти: ma lähen (не „ma minen”)', why: 'Minema → ma lähen:' },
  'mida-osastav': { et: 'mida? → osastav: joon kohvi, loen raamatut', ru: 'что ем/пью/смотрю? — партитив', why: 'Mida? — osastav:' },
  'kuhu-le': { et: 'kuhu? → tööle, kooli, poodi', ru: 'куда? — tööle (на работу), kooli (в школу)', why: 'Kuhu? — tööle / kooli:' },
  korda: { et: 'kaks korda nädalas, kord kuus', ru: 'два раза в неделю = kaks korda nädalas', why: 'Mitu korda? — kaks korda nädalas:' },
  'sa-d': { et: 'sa → -d: sa ärkad, sa lähed', ru: 'ты → окончание -d', why: 'Sa … — lõpus -d:' },
  'mis-kell': { et: 'Mis kell? (mitte „mis kella”)', ru: 'во сколько? = Mis kell?', why: 'Küsime: mis kell:' },
});

export const SKILLS = Object.freeze({
  kell: 'kellaaeg (kell seitse)',
  'ma-n': 'ma ärkan / ma lähen (-n)',
  'mida-osastav': 'mida? — osastav (joon kohvi)',
  'kuhu-le': 'kuhu? — tööle / kooli',
  korda: 'kaks korda nädalas',
});

export const SUGGESTIONS = Object.freeze({
  kell: 'Kellaajad: kell seitse, pool kaheksa — kellaga mäng paaris.',
  'ma-n': 'Päevakava ring: ma ärkan, ma söön, ma lähen — iga õpilane üks lause.',
  'ma-lahen': '„Ma minen” → „ma lähen”: minema pöörded tahvlile.',
  'mida-osastav': 'Mida sa sööd / jood / vaatad? — osastav, menüüpildiga.',
  'kuhu-le': 'Kuhu? — tööle, kooli, poodi, koju: kaardiga mäng.',
  korda: 'Kui tihti? — kord nädalas, kaks korda kuus: küsitlus klassis.',
  'sa-d': 'Küsimused sa-vormiga: Mis kell sa ärkad? — õpilane küsib.',
  'mis-kell': 'Mis kell? — küsimus ja vastus paaris.',
});

export const STEPS = Object.freeze([
  {
    id: 'pa-arkan', phase: 'Hommik', rule: 'kell', key: 'ärkad', own: 'ärkamise aja',
    ask: { et: 'Mis kell sa hommikul ärkad?', ru: 'Во сколько ты просыпаешься утром?' },
    retry: { et: 'Mis kell sa ärkad? Ütle veel kord.', ru: 'Во сколько ты просыпаешься? Скажи ещё раз.' },
    model: 'Ma ärkan kell seitse.',
    reply: { et: 'Selge!', ru: 'Понятно!' },
    examples: ['Ma ärkan kell seitse.', 'Ma ärkab kell seitse.', 'Ma ärkan seitse.'],
  },
  {
    id: 'pa-hommik', phase: 'Hommik', rule: 'mida-osastav', key: 'sööd', own: 'hommikusöögi',
    ask: { et: 'Mida sa hommikul sööd ja jood?', ru: 'Что ты ешь и пьёшь утром?' },
    retry: { et: 'Mida sa hommikul sööd? Ütle veel kord.', ru: 'Что ты ешь утром? Скажи ещё раз.' },
    model: 'Hommikul ma joon kohvi ja söön putru.',
    reply: { et: 'Maitsev!', ru: 'Вкусно!' },
    examples: ['Hommikul ma joon kohvi ja söön putru.', 'Hommikul ma joon kohv.', 'Ma söön leib ja joon tee.'],
  },
  {
    id: 'pa-tool', phase: 'Päev', rule: 'kuhu-le', key: 'lähed', own: 'tööpäeva',
    ask: { et: 'Mis kell sa tööle või kooli lähed?', ru: 'Во сколько ты идёшь на работу или в школу?' },
    retry: { et: 'Mis kell sa tööle lähed? Ütle veel kord.', ru: 'Во сколько ты идёшь на работу? Скажи ещё раз.' },
    model: 'Ma lähen tööle kell kaheksa.',
    reply: { et: 'Tubli!', ru: 'Молодец!' },
    examples: ['Ma lähen tööle kell kaheksa.', 'Ma lähen tööl kell kaheksa.', 'Ma minen tööle kell kaheksa.'],
  },
  {
    id: 'pa-ohtu', phase: 'Õhtu', rule: 'mida-osastav', key: 'õhtul', own: 'õhtu',
    ask: { et: 'Mida sa õhtul teed?', ru: 'Что ты делаешь вечером?' },
    retry: { et: 'Mida sa õhtul teed? Ütle veel kord.', ru: 'Что ты делаешь вечером? Скажи ещё раз.' },
    model: 'Õhtul ma vaatan telerit ja loen raamatut.',
    reply: { et: 'Kui mõnus!', ru: 'Как приятно!' },
    examples: ['Õhtul ma vaatan telerit ja loen raamatut.', 'Õhtul ma vaatan teler.', 'Õhtul ma loen raamat.'],
  },
  {
    id: 'pa-sport', phase: 'Kui tihti?', rule: 'korda', key: 'tihti', own: 'spordi',
    ask: { et: 'Kui tihti sa sporti teed?', ru: 'Как часто ты занимаешься спортом?' },
    retry: { et: 'Kui tihti sa sporti teed? Ütle veel kord.', ru: 'Как часто ты занимаешься спортом? Скажи ещё раз.' },
    model: 'Ma teen sporti kaks korda nädalas.',
    reply: { et: 'Väga hea!', ru: 'Очень хорошо!' },
    examples: ['Ma teen sporti kaks korda nädalas.', 'Ma teen sporti kaks kord nädalas.', 'Ma teen sport kaks korda nädal.'],
  },
  {
    id: 'pa-kysi', phase: 'Küsi', rule: 'kysi', kind: 'ask',
    ask: { et: 'Nüüd küsi sina minult minu päeva kohta!', ru: 'Теперь спроси меня о моём дне!' },
    retry: { et: 'Küsi näiteks: „Mis kell sa ärkad?”', ru: 'Спроси, например: «Во сколько ты просыпаешься?»' },
    model: 'Mis kell sa ärkad?',
    examples: ['Mis kell sa ärkad?', 'Mis kella sa ärkad?', 'Mida sa õhtul teed?'],
  },
]);

export const LIIS_ANSWERS = Object.freeze({
  arkan: { et: 'Ma ärkan kell kuus.', ru: 'Я просыпаюсь в шесть.' },
  hommik: { et: 'Hommikul ma joon teed ja söön võileiba.', ru: 'Утром я пью чай и ем бутерброд.' },
  tool: { et: 'Ma lähen tööle kell kaheksa.', ru: 'Я иду на работу в восемь.' },
  ohtu: { et: 'Õhtul ma loen raamatut.', ru: 'Вечером я читаю книгу.' },
  sport: { et: 'Ma käin ujumas kaks korda nädalas.', ru: 'Я хожу плавать два раза в неделю.' },
  other: { et: 'Hea küsimus! Räägime sellest järgmisel korral.', ru: 'Хороший вопрос! Поговорим об этом в следующий раз.' },
});

export const REVIEW_STEPS = Object.freeze(['pa-arkan', 'pa-hommik', 'pa-tool', 'pa-sport', 'pa-kysi']);
export const FINISH = Object.freeze({ et: 'Aitäh! Sa rääkisid oma päevast väga hästi.', ru: 'Спасибо! Отличный рассказ о твоём дне.' });

export const NOTEBOOK = Object.freeze([
  {
    title: 'Kell ja kuhu?',
    lines: [
      { side: 'Ma', text: 'Ma ärkan kell seitse.', ends: ['ärka|n'], hand: { rule: 'ma →', mark: '-n', ru: 'я …' } },
      { side: 'Kuhu?', text: 'Ma lähen tööle kell kaheksa.', ends: ['töö|le'], hand: { rule: 'kuhu? →', mark: 'tööle', ru: 'на работу' } },
      { side: 'Minema', text: 'Ma lähen, sa lähed, ta läheb.', ends: ['lähe|n'], hand: { rule: 'ma', mark: 'lähen', ru: '(не minen)' } },
    ],
    checks: [
      { before: 'Ma ärka', answer: ['n'], after: 'kell seitse.', rule: 'ma-n', full: 'Ma ärkan kell seitse.' },
      { before: 'Ma lähen töö', answer: ['le'], after: 'kell kaheksa.', rule: 'kuhu-le', full: 'Ma lähen tööle kell kaheksa.' },
      { before: 'Ma ärkan', answer: ['kell'], hint: 'mis kell?', after: 'kuus.', rule: 'kell', full: 'Ma ärkan kell kuus.', word: true },
    ],
    remember: ['Pea meeles:', 'kell seitse, ma lähen tööle', 'Nüüd räägime!'],
    marks: [['kell', '7'], ['ma lähen', 'tööle']],
  },
  {
    title: 'Mida? ja kui tihti?',
    lines: [
      { side: 'Mida?', text: 'Ma joon kohvi.', ends: ['kohv|i'], hand: { rule: 'joon +', mark: '-i', ru: 'что пью?' } },
      { side: 'Mida?', text: 'Ma loen raamatut.', ends: ['raamatu|t'], hand: { rule: 'loen +', mark: '-t', ru: 'что читаю?' } },
      { side: 'Tihti', text: 'Ma teen sporti kaks korda nädalas.', ends: ['kord|a'], hand: { rule: 'kaks', mark: 'korda', ru: 'два раза' } },
    ],
    checks: [
      { before: 'Ma joon kohv', answer: ['i'], after: 'ja söön putru.', rule: 'mida-osastav', full: 'Ma joon kohvi ja söön putru.' },
      { before: 'Õhtul ma vaatan teleri', answer: ['t'], after: '', rule: 'mida-osastav', full: 'Õhtul ma vaatan telerit.' },
      { before: 'Ma käin ujumas kaks', answer: ['korda'], hint: 'kord', after: 'nädalas.', rule: 'korda', full: 'Ma käin ujumas kaks korda nädalas.', word: true },
    ],
    remember: ['Pea meeles:', 'joon kohvi, kaks korda', 'Nüüd räägime!'],
    marks: [['joon', 'kohvi'], ['kaks', 'korda']],
  },
]);

export const TOPIC = Object.freeze({
  id: 'paev', level: 'A2', module: 3, fromLesson: 'a2-011',
  title: 'Minu päev',
  subtitle: 'Kell, hommik, töö, õhtu ja kui tihti.',
  invite: 'Räägi oma päevast!',
  next: { et: 'Uus olukord: lepid sõbraga kohtumise aja kokku.', ru: 'Повторим послезавтра: договариваешься с другом о встрече.' },
  preview: { vihik: ['mis kell? → kell 7', 'Ma joon kohvi ✓', 'kuhu? → tööle'], kone: 'Mis kell sa ärkad?', vestlus: 'Ma ärkan kell seitse.' },
});
