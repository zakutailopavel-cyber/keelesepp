// „Räägi” topic 5: „Kohvikus” (A2 module 6, from lesson a2-026: food, drink and the café). Ordering (üks kohv —
// nominative after „üks”, kaks kohvi — partitive after a number, soovin teed — partitive object), how the food tastes
// (on hea / maitseb hästi — not „on hästi”), paying (kaardiga, sularahas) and asking the price (see maksab — -b).
// Pure data; the judges are engine/judges/kohvik.js. Liis is the waiter here and says „te” (polite).

export const RULES = Object.freeze({
  'yks-nim': { et: 'üks + nimetav: üks kohv, üks võileib', ru: 'после üks — именительный: üks kohv', why: 'Üks — siis nimetav:' },
  'arv-osastav': { et: 'kaks, kolm … + osastav: kaks kohvi', ru: 'после числа — партитив: kaks kohvi', why: 'Pärast arvu tuleb osastav:' },
  'mida-osastav': { et: 'soovin / tahan / joon mida? → osastav: teed, kohvi', ru: 'хочу/пью что? — партитив: teed', why: 'Mida? — osastav:' },
  'hea-hasti': { et: 'on hea (milline?), maitseb hästi (kuidas?)', ru: 'on hea = хороший; maitseb hästi = вкусно', why: 'On + hea, maitseb + hästi:' },
  'millega-ga': { et: 'millega? → kaardiga (-ga)', ru: 'чем? — окончание -ga: kaardiga', why: 'Millega? — -ga:' },
  sularahas: { et: 'sularahas (-s)', ru: 'наличными = sularahas', why: 'Sularahas — -s:' },
  'ma-n': { et: 'ma → -n: ma maksan, ma soovin', ru: 'я → окончание -n', why: 'Ma … — lõpus -n:' },
  'see-b': { et: 'see / ta → -b: see maksab', ru: 'это/он → окончание -b: maksab', why: 'See … — lõpus -b:' },
});

export const SKILLS = Object.freeze({
  'yks-nim': 'üks kohv (nimetav)',
  'arv-osastav': 'kaks kohvi (osastav)',
  'mida-osastav': 'soovin teed (osastav)',
  'millega-ga': 'kaardiga (-ga)',
  'hea-hasti': 'hea / hästi',
});

export const SUGGESTIONS = Object.freeze({
  'yks-nim': 'Menüü rollimäng: üks kohv / kaks kohvi — kelner ja klient.',
  'arv-osastav': 'Arv + osastav menüüga: kaks teed, kolm pirukat.',
  'mida-osastav': 'Ma soovin / tahan mida? — osastav: teed, mahla, suppi.',
  'hea-hasti': 'hea / hästi: Toit on hea. Toit maitseb hästi. — kõrvuti tahvlile.',
  'millega-ga': 'Millega? — kaardiga, telefoniga, bussiga: kiire ring.',
  sularahas: 'Kuidas maksate? — kaardiga / sularahas: rollimäng.',
  'ma-n': 'Pöördelõpp -n: ma soovin, ma maksan, ma võtan.',
  'see-b': 'Hinnaküsimus: Kui palju see maksab? — õpilane küsib, õpetaja vastab.',
});

export const STEPS = Object.freeze([
  {
    id: 'kh-jook', phase: 'Jook', rule: 'yks-nim', key: 'juua', own: 'joogi',
    ask: { et: 'Tere! Mida te juua soovite?', ru: 'Здравствуйте! Что будете пить?' },
    retry: { et: 'Mida te juua soovite? Ütle veel kord.', ru: 'Что будете пить? Скажи ещё раз.' },
    model: 'Üks kohv, palun.',
    reply: { et: 'Kohe toon!', ru: 'Сейчас принесу!' },
    examples: ['Üks kohv, palun.', 'Üks kohvi, palun.', 'Ma soovin tee.'],
  },
  {
    id: 'kh-sook', phase: 'Söök', rule: 'mida-osastav', key: 'süüa', own: 'söögi',
    ask: { et: 'Kas te soovite ka midagi süüa?', ru: 'Хотите что-нибудь поесть?' },
    retry: { et: 'Mida te süüa soovite? Ütle veel kord.', ru: 'Что хотите поесть? Скажи ещё раз.' },
    model: 'Jah, palun üks võileib.',
    reply: { et: 'Hea valik!', ru: 'Хороший выбор!' },
    examples: ['Jah, palun üks võileib.', 'Ma tahan supp.', 'Kaks pirukas, palun.'],
  },
  {
    id: 'kh-maitse', phase: 'Maitse', rule: 'hea-hasti', key: 'maitseb', own: 'maitse',
    ask: { et: 'Kuidas toit maitseb?', ru: 'Как вам еда?' },
    retry: { et: 'Kuidas toit maitseb? Ütle veel kord.', ru: 'Как вам еда? Скажи ещё раз.' },
    model: 'Toit on väga hea, aitäh!',
    reply: { et: 'Mul on hea meel!', ru: 'Я рада!' },
    examples: ['Toit on väga hea, aitäh!', 'Toit on väga hästi.', 'Supp maitseb hästi.'],
  },
  {
    id: 'kh-maksan', phase: 'Maksmine', rule: 'millega-ga', key: 'maksate', own: 'maksmise',
    ask: { et: 'Kuidas te maksate: kaardiga või sularahas?', ru: 'Как будете платить: картой или наличными?' },
    retry: { et: 'Kuidas te maksate? Ütle veel kord.', ru: 'Как будете платить? Скажи ещё раз.' },
    model: 'Ma maksan kaardiga.',
    reply: { et: 'Palun, siin on terminal.', ru: 'Пожалуйста, вот терминал.' },
    examples: ['Ma maksan kaardiga.', 'Ma maksan kaart.', 'Ma maksan sularaha.'],
  },
  {
    id: 'kh-kysi', phase: 'Küsi', rule: 'kysi', kind: 'ask',
    ask: { et: 'Nüüd küsi sina midagi, näiteks hinda!', ru: 'Теперь спроси ты что-нибудь, например цену!' },
    retry: { et: 'Küsi näiteks: „Kui palju see maksab?”', ru: 'Спроси, например: «Сколько это стоит?»' },
    model: 'Kui palju see maksab?',
    examples: ['Kui palju see maksab?', 'Kui palju see maksad?', 'Kas ma saan kaardiga maksta?'],
  },
]);

export const LIIS_ANSWERS = Object.freeze({
  hind: { et: 'Kohv maksab kaks eurot.', ru: 'Кофе стоит два евро.' },
  menuu: { et: 'Täna on meil kanasupp ja seljanka.', ru: 'Сегодня у нас куриный суп и солянка.' },
  kaart: { et: 'Jah, kaardiga saab maksta.', ru: 'Да, можно платить картой.' },
  wc: { et: 'Tualett on seal, paremal.', ru: 'Туалет там, справа.' },
  other: { et: 'Hea küsimus! Räägime sellest järgmisel korral.', ru: 'Хороший вопрос! Поговорим об этом в следующий раз.' },
});

export const REVIEW_STEPS = Object.freeze(['kh-jook', 'kh-sook', 'kh-maitse', 'kh-maksan', 'kh-kysi']);
export const FINISH = Object.freeze({ et: 'Aitäh! Sa tellisid ja maksid väga hästi.', ru: 'Спасибо! Ты отлично заказал и расплатился.' });

export const NOTEBOOK = Object.freeze([
  {
    title: 'Üks kohv, kaks kohvi',
    lines: [
      { side: '1', text: 'Üks kohv, palun.', ends: [], hand: { rule: 'üks', mark: 'kohv', ru: 'один кофе' } },
      { side: '2, 3', text: 'Kaks kohvi, palun.', ends: ['kohv|i'], hand: { rule: 'kaks +', mark: '-i', ru: 'после числа' } },
      { side: 'Mida?', text: 'Ma soovin teed.', ends: ['tee|d'], hand: { rule: 'soovin +', mark: '-d', ru: 'что хочу?' } },
    ],
    checks: [
      { before: 'Kaks tee', answer: ['d'], after: '', rule: 'arv-osastav', full: 'Kaks teed.' },
      { before: 'Ma soovin supp', answer: ['i'], after: '', rule: 'mida-osastav', full: 'Ma soovin suppi.' },
      { before: 'Kolm', answer: ['pirukat'], hint: 'pirukas', after: '', rule: 'arv-osastav', full: 'Kolm pirukat.', word: true },
    ],
    remember: ['Pea meeles:', 'üks kohv, kaks kohvi', 'Nüüd räägime!'],
    marks: [['üks', 'kohv'], ['kaks', 'kohvi']],
  },
  {
    title: 'Maitse ja maksmine',
    lines: [
      { side: 'Millega?', text: 'Ma maksan kaardiga.', ends: ['kaardi|ga'], hand: { rule: 'millega? →', mark: '-ga', ru: 'картой' } },
      { side: 'Kuidas?', text: 'Ma maksan sularahas.', ends: ['sularaha|s'], hand: { rule: '', mark: 'sularahas', ru: 'наличными' } },
      { side: 'Hea', text: 'Toit on hea. Toit maitseb hästi.', ends: [], hand: { rule: 'on', mark: 'hea', ru: 'maitseb hästi' } },
    ],
    checks: [
      { before: 'Ma maksan kaardi', answer: ['ga'], after: '', rule: 'millega-ga', full: 'Ma maksan kaardiga.' },
      { before: 'Ma maksan sularaha', answer: ['s'], after: '', rule: 'sularahas', full: 'Ma maksan sularahas.' },
      { before: 'Supp on väga', answer: ['hea'], hint: 'hea / hästi', after: '', rule: 'hea-hasti', full: 'Supp on väga hea.', word: true },
    ],
    remember: ['Pea meeles:', 'kaardiga, on hea', 'Nüüd räägime!'],
    marks: [['kaardi', '-ga'], ['on', 'hea']],
  },
]);

export const TOPIC = Object.freeze({
  id: 'kohvik', level: 'A2', module: 6, fromLesson: 'a2-026',
  title: 'Kohvikus',
  subtitle: 'Tellimine, söök ja jook, maitse ja maksmine.',
  invite: 'Tule kohvikusse!',
  next: { et: 'Uus olukord: tellid sõpradele lõunat restoranis.', ru: 'Повторим послезавтра: заказываешь обед для друзей в ресторане.' },
  preview: { vihik: ['üks kohv', 'kaks kohvi ✓', 'millega? → -ga'], kone: 'Mida te juua soovite?', vestlus: 'Üks kohv, palun.' },
});
