// „Räägi” topic 2: „Pere” (A2 module 2, from lesson a2-006: family-relations, possession-genitive, appearance,
// people-profiles). Brothers and sisters (number + partitive: kaks venda, kolm õde), age (… aastat vana — not
// „Emal on 60 aastat”), the mother's name (kelle? → ema nimi), appearance (Mu õde on pikk — „on” is needed), where
// the parents live (nad → -vad: vanemad elavad). Pure data; the judges are engine/judges/pere.js.

export const RULES = Object.freeze({
  'arv-osastav': { et: 'kaks, kolm … + osastav: kaks venda, kolm õde', ru: 'после числа — партитив: kaks venda', why: 'Pärast arvu tuleb osastav:' },
  'yks-nim': { et: 'üks + nimetav: üks vend, üks kohv', ru: 'после üks — именительный: üks vend', why: 'Üks — siis nimetav:' },
  'ei-ole-osastav': { et: 'ei ole + osastav: Mul ei ole venda', ru: 'нет кого/чего — партитив: Mul ei ole venda', why: 'Ei ole — siis osastav:' },
  aastat: { et: 'arv + aastat: kuuskümmend aastat', ru: 'после числа — aastat', why: 'Pärast arvu: aastat:' },
  'vanus-on': { et: 'Ema on 60 aastat vana (mitte „Emal on”)', ru: 'возраст: Ema on 60 aastat vana (не Emal on)', why: 'Vanus: … on … aastat vana:' },
  kelle: { et: 'kelle? → ema nimi, venna auto', ru: 'чьё? — ema nimi (генитив)', why: 'Kelle nimi? — ema nimi:' },
  'on-vaja': { et: 'Mu õde on pikk — „on” on vaja', ru: 'глагол on нужен: Mu õde on pikk', why: 'Eesti keeles on vaja „on”:' },
  'mitmus-omadus': { et: 'nemad on pikad — omadussõna mitmuses', ru: 'они высокие — прилагательное во мн. числе', why: 'Mitu inimest — mitmus:' },
  'nad-vad': { et: 'nad → -vad: nad elavad, töötavad', ru: 'они → окончание -vad', why: 'Nemad … — lõpus -vad:' },
  'kas-on-osastav': { et: 'Kas sul on lapsi? — osastav', ru: 'есть ли дети? — партитив: lapsi', why: 'Küsime osastavaga:' },
});

export const SKILLS = Object.freeze({
  'arv-osastav': 'arv + osastav (kaks venda)',
  'vanus-on': 'vanus: … on … aastat vana',
  kelle: 'kelle? — ema nimi',
  'nad-vad': 'nad elavad (-vad)',
  'on-vaja': '„on” lauses (Mu õde on pikk)',
});

export const SUGGESTIONS = Object.freeze({
  'arv-osastav': 'Arv + osastav: kaks venda, kolm õde, neli last — perepildiga ring.',
  'yks-nim': 'üks vend / kaks venda — piltidega kordus.',
  'ei-ole-osastav': 'Eitus: Mul ei ole venda / õde / lapsi — paaris.',
  aastat: 'Vanus: Ta on … aastat vana — numbrikaartidega.',
  'vanus-on': '„Emal on 60 aastat” → „Ema on 60 aastat vana” — tahvlile kõrvuti.',
  kelle: 'Kelle? — ema nimi, isa auto, venna töö: esemetega mäng.',
  'on-vaja': 'Välimus: Mu õde on pikk ja sõbralik — kirjelda pilti.',
  'mitmus-omadus': 'Mitmus: vennad on pikad, õed on noored.',
  'nad-vad': 'Pöördelõpp -vad: vanemad elavad, töötavad, räägivad — kiire ring.',
  'kas-on-osastav': 'Küsimused: Kas sul on lapsi / õdesid / vendi? — õpilane küsib.',
});

export const STEPS = Object.freeze([
  {
    id: 'pe-oed', phase: 'Õed ja vennad', rule: 'arv-osastav', key: 'vendi', own: 'õed-vennad',
    ask: { et: 'Kas sul on õdesid või vendi?', ru: 'У тебя есть сёстры или братья?' },
    retry: { et: 'Kas sul on õdesid või vendi? Ütle veel kord.', ru: 'У тебя есть сёстры или братья? Скажи ещё раз.' },
    model: 'Mul on üks vend ja kaks õde.',
    reply: { et: 'Selge!', ru: 'Понятно!' },
    examples: ['Mul on üks vend ja kaks õde.', 'Mul on kaks õed.', 'Mul ei ole vend.'],
  },
  {
    id: 'pe-vanus', phase: 'Vanus', rule: 'vanus-on', key: 'vana', own: 'ema vanuse',
    ask: { et: 'Kui vana on sinu ema?', ru: 'Сколько лет твоей маме?' },
    retry: { et: 'Kui vana on sinu ema? Ütle veel kord.', ru: 'Сколько лет твоей маме? Скажи ещё раз.' },
    model: 'Mu ema on kuuskümmend aastat vana.',
    reply: { et: 'Aitäh!', ru: 'Спасибо!' },
    examples: ['Mu ema on kuuskümmend aastat vana.', 'Minu emal on kuuskümmend aastat.', 'Mu ema on kuuskümmend aasta vana.'],
  },
  {
    id: 'pe-nimi', phase: 'Nimi', rule: 'kelle', key: 'nimi', own: 'ema nime',
    ask: { et: 'Mis su ema nimi on?', ru: 'Как зовут твою маму?' },
    retry: { et: 'Mis su ema nimi on? Ütle veel kord.', ru: 'Как зовут твою маму? Скажи ещё раз.' },
    model: 'Minu ema nimi on Olga.',
    reply: { et: 'Ilus nimi!', ru: 'Красивое имя!' },
    examples: ['Minu ema nimi on Olga.', 'Minu emal nimi on Olga.', 'Minu ema nimi Olga.'],
  },
  {
    id: 'pe-valimus', phase: 'Välimus', rule: 'on-vaja', key: 'Milline', own: 'välimuse',
    ask: { et: 'Milline on sinu õde või vend?', ru: 'Какая твоя сестра или какой брат?' },
    retry: { et: 'Milline ta on? Ütle veel kord.', ru: 'Какой он / какая она? Скажи ещё раз.' },
    model: 'Mu õde on pikk ja sõbralik.',
    reply: { et: 'Kui tore!', ru: 'Как здорово!' },
    examples: ['Mu õde on pikk ja sõbralik.', 'Mu õde pikk ja sõbralik.', 'Mu vennad on pikk.'],
  },
  {
    id: 'pe-elavad', phase: 'Vanemad', rule: 'nad-vad', key: 'elavad', own: 'vanemate elukoha',
    ask: { et: 'Kus sinu vanemad elavad?', ru: 'Где живут твои родители?' },
    retry: { et: 'Kus sinu vanemad elavad? Ütle veel kord.', ru: 'Где живут твои родители? Скажи ещё раз.' },
    model: 'Mu vanemad elavad Narvas.',
    reply: { et: 'Huvitav!', ru: 'Интересно!' },
    examples: ['Mu vanemad elavad Narvas.', 'Mu vanemad elab Narvas.', 'Mu vanemad elavad Narva.'],
  },
  {
    id: 'pe-kysi', phase: 'Küsi', rule: 'kysi', kind: 'ask',
    ask: { et: 'Nüüd küsi sina minult minu pere kohta!', ru: 'Теперь спроси меня о моей семье!' },
    retry: { et: 'Küsi näiteks: „Kas sul on lapsi?”', ru: 'Спроси, например: «У тебя есть дети?»' },
    model: 'Kas sul on lapsi?',
    examples: ['Kas sul on lapsi?', 'Kas sul on lapsed?', 'Kus su vanemad elavad?'],
  },
]);

export const LIIS_ANSWERS = Object.freeze({
  lapsed: { et: 'Mul on üks poeg. Ta on kuus aastat vana.', ru: 'У меня один сын. Ему шесть лет.' },
  oed: { et: 'Mul on üks vend. Ta elab Tartus.', ru: 'У меня один брат. Он живёт в Тарту.' },
  vanemad: { et: 'Mu vanemad elavad Tartus.', ru: 'Мои родители живут в Тарту.' },
  vanus: { et: 'Mu ema on kuuskümmend viis aastat vana.', ru: 'Моей маме шестьдесят пять лет.' },
  nimi: { et: 'Mu poja nimi on Mart.', ru: 'Моего сына зовут Март.' },
  valimus: { et: 'Mu vend on pikk ja rõõmsameelne.', ru: 'Мой брат высокий и весёлый.' },
  other: { et: 'Hea küsimus! Räägime sellest järgmisel korral.', ru: 'Хороший вопрос! Поговорим об этом в следующий раз.' },
});

export const REVIEW_STEPS = Object.freeze(['pe-oed', 'pe-vanus', 'pe-elavad', 'pe-valimus', 'pe-kysi']);
export const FINISH = Object.freeze({ et: 'Aitäh! Sa rääkisid oma perest väga hästi.', ru: 'Спасибо! Отличный рассказ о семье.' });

export const NOTEBOOK = Object.freeze([
  {
    title: 'Mitu? — osastav',
    lines: [
      { side: '1', text: 'Mul on üks vend.', ends: [], hand: { rule: 'üks', mark: 'vend', ru: 'один брат' } },
      { side: '2, 3', text: 'Mul on kaks venda.', ends: ['vend|a'], hand: { rule: 'kaks +', mark: '-a', ru: 'после числа' } },
      { side: 'Vanus', text: 'Mu ema on kuuskümmend aastat vana.', ends: ['aasta|t'], hand: { rule: 'arv +', mark: 'aastat', ru: '= лет' } },
    ],
    checks: [
      { before: 'Mul on kaks vend', answer: ['a'], after: '', rule: 'arv-osastav', full: 'Mul on kaks venda.' },
      { before: 'Isa on 70 aasta', answer: ['t'], after: 'vana.', rule: 'aastat', full: 'Isa on seitsekümmend aastat vana.' },
      { before: 'Mul ei ole', answer: ['venda'], hint: 'vend', after: '', rule: 'ei-ole-osastav', full: 'Mul ei ole venda.', word: true },
    ],
    remember: ['Pea meeles:', 'kaks venda, kolm õde', 'Nüüd räägime!'],
    marks: [['kaks', 'venda'], ['kolm', 'õde']],
  },
  {
    title: 'Nemad ja kelle?',
    lines: [
      { side: 'Nad', text: 'Mu vanemad elavad Narvas.', ends: ['elava|d'], hand: { rule: 'nad →', mark: '-vad', ru: 'они …' } },
      { side: 'Kelle?', text: 'Minu ema nimi on Olga.', ends: [], hand: { rule: 'kelle?', mark: 'ema nimi', ru: 'чьё имя' } },
      { side: 'On', text: 'Mu õde on pikk ja sõbralik.', ends: [], hand: { rule: 'õde', mark: 'on', ru: 'pikk' } },
    ],
    checks: [
      { before: 'Mu vanemad tööta', answer: ['vad'], after: 'Tallinnas.', rule: 'nad-vad', full: 'Mu vanemad töötavad Tallinnas.' },
      { before: 'Mu vend', answer: ['on'], hint: 'olema', after: 'pikk.', rule: 'on-vaja', full: 'Mu vend on pikk.', word: true },
      { before: 'Mu õed on', answer: ['pikad'], hint: 'pikk', after: '', rule: 'mitmus-omadus', full: 'Mu õed on pikad.', word: true },
    ],
    remember: ['Pea meeles:', 'nad elavad, õed on pikad', 'Nüüd räägime!'],
    marks: [['nad', 'elavad']],
  },
]);

export const TOPIC = Object.freeze({
  id: 'pere', level: 'A2', module: 2, fromLesson: 'a2-006',
  title: 'Pere',
  subtitle: 'Õed ja vennad, vanus, nimed, välimus ja kus pere elab.',
  invite: 'Räägi oma perest!',
  next: { et: 'Uus olukord: näitad sõbrale perepilti.', ru: 'Повторим послезавтра: показываешь другу семейное фото.' },
  preview: { vihik: ['kaks + osastav', 'kaks venda ✓', 'nad → -vad'], kone: 'Kas sul on õdesid või vendi?', vestlus: 'Mul on kaks venda.' },
});
