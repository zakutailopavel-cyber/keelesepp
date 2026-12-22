// „Räägi” topic 4: „Kodu” (A2 module 4, from lesson a2-016: home and surroundings). Where one lives (kus? → korteris,
// majas), how many rooms (kolm tuba — not „kolm toad”), what is in the kitchen (neli tooli), the floor (kolmandal
// korrusel — both words -l, not „kolmandas korruses”), what one likes (mulle meeldib — not „ma meeldib”).
// Pure data; the judges are engine/judges/kodu.js.

export const RULES = Object.freeze({
  'kus-s': { et: 'kus? → -s: korteris, majas', ru: 'где? → окончание -s', why: 'Küsimus on kus? — siis -s:' },
  'ma-n': { et: 'ma → -n: ma elan', ru: 'я → окончание -n', why: 'Ma … — lõpus -n:' },
  'arv-osastav': { et: 'kaks, kolm … + osastav: kolm tuba, neli tooli', ru: 'после числа — партитив: kolm tuba', why: 'Pärast arvu tuleb osastav:' },
  'yks-nim': { et: 'üks + nimetav: üks tuba', ru: 'после üks — именительный: üks tuba', why: 'Üks — siis nimetav:' },
  'kus-on': { et: 'Kus on? — korteris on kolm tuba', ru: 'в квартире есть … = korteris on', why: 'Kus on? — siis -s:' },
  korrusel: { et: 'mitmendal korrusel? → kolmandal korrusel (-l)', ru: 'на каком этаже? — kolmandal korrusel (оба слова на -l)', why: 'Korrusel — mõlemad sõnad -l:' },
  'mulle-meeldib': { et: 'mulle meeldib = мне нравится', ru: 'мне нравится = mulle meeldib (не ma)', why: 'Kellele meeldib? — mulle:' },
});

export const SKILLS = Object.freeze({
  'kus-s': 'kus? — korteris, majas',
  'arv-osastav': 'arv + osastav (kolm tuba)',
  korrusel: 'kolmandal korrusel',
  'mulle-meeldib': 'mulle meeldib',
});

export const SUGGESTIONS = Object.freeze({
  'kus-s': 'Kus sa elad? — korteris, majas, ühiselamus: pildiga kordus.',
  'ma-n': 'Pöördelõpp -n: ma elan, ma tahan, ma ostan — kiire ring.',
  'arv-osastav': 'Arv + osastav: kolm tuba, neli tooli, kaks akent — korteri plaani järgi.',
  'yks-nim': 'üks tuba / kaks tuba — plaaniga kordus.',
  'kus-on': '„Minu korter on kolm tuba” → „Minu korteris on kolm tuba” — tahvlile.',
  korrusel: 'Mitmendal korrusel? — esimesel, teisel, kolmandal: maja pildiga.',
  'mulle-meeldib': '„Ma meeldib” → „Mulle meeldib” — kellele meeldib? ring klassis.',
});

export const STEPS = Object.freeze([
  {
    id: 'ko-elan', phase: 'Kodu', rule: 'kus-s', key: 'korteris', own: 'kodu',
    ask: { et: 'Kas sa elad korteris või majas?', ru: 'Ты живёшь в квартире или в доме?' },
    retry: { et: 'Kas sa elad korteris või majas? Ütle veel kord.', ru: 'Ты живёшь в квартире или в доме? Скажи ещё раз.' },
    model: 'Ma elan korteris.',
    reply: { et: 'Selge!', ru: 'Понятно!' },
    examples: ['Ma elan korteris.', 'Ma elan korter.', 'Ma elan majas.'],
  },
  {
    id: 'ko-toad', phase: 'Toad', rule: 'arv-osastav', key: 'tuba', own: 'tubade arvu',
    ask: { et: 'Mitu tuba sinu kodus on?', ru: 'Сколько комнат у тебя дома?' },
    retry: { et: 'Mitu tuba sinu kodus on? Ütle veel kord.', ru: 'Сколько комнат у тебя дома? Скажи ещё раз.' },
    model: 'Minu kodus on kolm tuba.',
    reply: { et: 'Tore!', ru: 'Здорово!' },
    examples: ['Minu kodus on kolm tuba.', 'Minu kodus on kolm toad.', 'Minu korter on kaks tuba.'],
  },
  {
    id: 'ko-koogis', phase: 'Köök', rule: 'arv-osastav', key: 'köögis', own: 'köögi',
    ask: { et: 'Mis on sinu köögis?', ru: 'Что есть у тебя на кухне?' },
    retry: { et: 'Mis on sinu köögis? Ütle veel kord.', ru: 'Что есть у тебя на кухне? Скажи ещё раз.' },
    model: 'Köögis on laud, neli tooli ja külmkapp.',
    reply: { et: 'Kui hubane!', ru: 'Как уютно!' },
    examples: ['Köögis on laud, neli tooli ja külmkapp.', 'Köögis on laud ja neli toolid.', 'Köögis on kaks aken.'],
  },
  {
    id: 'ko-korrus', phase: 'Korrus', rule: 'korrusel', key: 'korrusel', own: 'korruse',
    ask: { et: 'Mitmendal korrusel sa elad?', ru: 'На каком этаже ты живёшь?' },
    retry: { et: 'Mitmendal korrusel sa elad? Ütle veel kord.', ru: 'На каком этаже ты живёшь? Скажи ещё раз.' },
    model: 'Ma elan kolmandal korrusel.',
    reply: { et: 'Hea!', ru: 'Хорошо!' },
    examples: ['Ma elan kolmandal korrusel.', 'Ma elan kolmandas korruses.', 'Ma elan kolmas korrus.'],
  },
  {
    id: 'ko-meeldib', phase: 'Meeldib', rule: 'mulle-meeldib', key: 'meeldib', own: 'lemmiku',
    ask: { et: 'Mis sulle oma kodus meeldib?', ru: 'Что тебе нравится в твоём доме?' },
    retry: { et: 'Mis sulle meeldib? Ütle veel kord.', ru: 'Что тебе нравится? Скажи ещё раз.' },
    model: 'Mulle meeldib minu suur köök.',
    reply: { et: 'Kui ilus!', ru: 'Как красиво!' },
    examples: ['Mulle meeldib minu suur köök.', 'Ma meeldib minu köök.', 'Mulle meeldivad suured aknad.'],
  },
  {
    id: 'ko-kysi', phase: 'Küsi', rule: 'kysi', kind: 'ask',
    ask: { et: 'Nüüd küsi sina minult minu kodu kohta!', ru: 'Теперь спроси меня о моём доме!' },
    retry: { et: 'Küsi näiteks: „Kas sa elad korteris?”', ru: 'Спроси, например: «Ты живёшь в квартире?»' },
    model: 'Kas sa elad korteris?',
    examples: ['Kas sa elad korteris?', 'Kas sa elad korter?', 'Mitu tuba sul on?'],
  },
]);

export const LIIS_ANSWERS = Object.freeze({
  elan: { et: 'Ma elan korteris, kesklinnas.', ru: 'Я живу в квартире, в центре.' },
  toad: { et: 'Minu korteris on kaks tuba.', ru: 'В моей квартире две комнаты.' },
  korrus: { et: 'Ma elan neljandal korrusel.', ru: 'Я живу на четвёртом этаже.' },
  meeldib: { et: 'Mulle meeldib minu suur aken.', ru: 'Мне нравится моё большое окно.' },
  koogis: { et: 'Köögis on laud, kaks tooli ja pliit.', ru: 'На кухне стол, два стула и плита.' },
  other: { et: 'Hea küsimus! Räägime sellest järgmisel korral.', ru: 'Хороший вопрос! Поговорим об этом в следующий раз.' },
});

export const REVIEW_STEPS = Object.freeze(['ko-elan', 'ko-toad', 'ko-korrus', 'ko-meeldib', 'ko-kysi']);
export const FINISH = Object.freeze({ et: 'Aitäh! Sa rääkisid oma kodust väga hästi.', ru: 'Спасибо! Отличный рассказ о доме.' });

export const NOTEBOOK = Object.freeze([
  {
    title: 'Kus? ja mitu?',
    lines: [
      { side: 'Kus?', text: 'Ma elan korteris.', ends: ['korteri|s'], hand: { rule: 'kus? →', mark: '-s', ru: 'где?' } },
      { side: 'Mitu?', text: 'Minu kodus on kolm tuba.', ends: [], hand: { rule: 'kolm', mark: 'tuba', ru: 'три комнаты' } },
      { side: 'Mitu?', text: 'Köögis on neli tooli.', ends: ['tool|i'], hand: { rule: 'neli +', mark: '-i', ru: 'после числа' } },
    ],
    checks: [
      { before: 'Ma elan maja', answer: ['s'], after: '', rule: 'kus-s', full: 'Ma elan majas.' },
      { before: 'Köögis on neli tool', answer: ['i'], after: '', rule: 'arv-osastav', full: 'Köögis on neli tooli.' },
      { before: 'Toas on kaks', answer: ['akent'], hint: 'aken', after: '', rule: 'arv-osastav', full: 'Toas on kaks akent.', word: true },
    ],
    remember: ['Pea meeles:', 'korteris, kolm tuba', 'Nüüd räägime!'],
    marks: [['kus?', '-s'], ['kolm', 'tuba']],
  },
  {
    title: 'Korrusel ja meeldib',
    lines: [
      { side: '-l', text: 'Ma elan kolmandal korrusel.', ends: ['kolmanda|l', 'korruse|l'], hand: { rule: 'mitmendal? →', mark: '-l -l', ru: 'на этаже' } },
      { side: 'Mulle', text: 'Mulle meeldib minu köök.', ends: ['Mul|le'], hand: { rule: 'мне →', mark: 'mulle', ru: 'нравится' } },
      { side: 'Kus on?', text: 'Minu korteris on kaks tuba.', ends: ['korteri|s'], hand: { rule: 'kus on? →', mark: '-s', ru: 'в квартире' } },
    ],
    checks: [
      { before: 'Ma elan teisel korruse', answer: ['l'], after: '', rule: 'korrusel', full: 'Ma elan teisel korrusel.' },
      { before: 'Mul', answer: ['le'], after: 'meeldib minu kodu.', rule: 'mulle-meeldib', full: 'Mulle meeldib minu kodu.' },
      { before: 'Minu korteri', answer: ['s'], after: 'on kolm tuba.', rule: 'kus-on', full: 'Minu korteris on kolm tuba.' },
    ],
    remember: ['Pea meeles:', 'kolmandal korrusel, mulle meeldib', 'Nüüd räägime!'],
    marks: [['kolmandal', 'korrusel']],
  },
]);

export const TOPIC = Object.freeze({
  id: 'kodu', level: 'A2', module: 4, fromLesson: 'a2-016',
  title: 'Kodu',
  subtitle: 'Korter või maja, toad, köök, korrus ja mis meeldib.',
  invite: 'Räägi oma kodust!',
  next: { et: 'Uus olukord: kirjeldad oma korterit üürileandjale.', ru: 'Повторим послезавтра: описываешь квартиру арендодателю.' },
  preview: { vihik: ['kus? → korteris', 'kolm tuba ✓', 'kolmandal korrusel'], kone: 'Kas sa elad korteris või majas?', vestlus: 'Ma elan korteris.' },
});
