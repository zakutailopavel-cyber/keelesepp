// „Punker” — the second „Rollimäng” scenario (docs/ROLLIMANG.md § Punker, owner mockup 2026-12-20
// printimiseks/rollimang-makett/punker-makett.html). Content only: the disasters, the bunkers, the deck of secret
// cards (Estonian B2 + a Russian hint), the events the teacher sends, the phrases and the rules. The game model is in
// punker.js. A card's `tags` say what it gives the bunker (the final story „Punkri saatus” is built from them):
//   med = heals · food = food · power = electricity · fix = repairs · water = clean water · mind = keeps spirits up
//   build = builds · strong = strong body · sick = needs care · old = old age · risk = a danger for the others

export const PUNKER_ID = 'punker-b2';
export const CARD_KINDS = Object.freeze(['amet', 'vanus', 'tervis', 'hobi', 'pagas', 'fakt']);
export const KIND_INFO = Object.freeze({
  amet: { icon: '💼', et: 'Amet', ru: 'профессия' },
  vanus: { icon: '🎂', et: 'Vanus', ru: 'возраст' },
  tervis: { icon: '❤️', et: 'Tervis', ru: 'здоровье' },
  hobi: { icon: '🎸', et: 'Hobi', ru: 'хобби' },
  pagas: { icon: '🎒', et: 'Pagas', ru: 'багаж' },
  fakt: { icon: '❓', et: 'Fakt', ru: 'факт' },
});

const card = (kind, id, et, ru, tags = []) => Object.freeze({ id: `${kind}-${id}`, kind, et, ru, tags: Object.freeze(tags) });

export const DECK = Object.freeze([
  card('amet', 'arst', 'perearst', 'семейный врач', ['med']),
  card('amet', 'ode', 'meditsiiniõde', 'медсестра', ['med']),
  card('amet', 'it', 'IT-arendaja', 'IT-разработчик'),
  card('amet', 'elektrik', 'elektrik', 'электрик', ['power', 'fix']),
  card('amet', 'mehaanik', 'automehaanik', 'автомеханик', ['fix']),
  card('amet', 'kokk', 'kokk', 'повар', ['food']),
  card('amet', 'talunik', 'talunik', 'фермер', ['food']),
  card('amet', 'naitleja', 'näitleja', 'актёр', ['mind']),
  card('amet', 'opetaja', 'algklasside õpetaja', 'учитель начальных классов', ['mind']),
  card('amet', 'psuhholoog', 'psühholoog', 'психолог', ['mind']),
  card('amet', 'ehitaja', 'ehitaja', 'строитель', ['build', 'fix']),
  card('amet', 'jurist', 'jurist', 'юрист'),
  card('amet', 'piirivalvur', 'piirivalvur', 'пограничник', ['strong']),
  card('amet', 'keemik', 'keemik', 'химик', ['water']),
  card('amet', 'blogija', 'blogija (200 000 jälgijat)', 'блогер (200 000 подписчиков)'),

  card('vanus', '17', '17 (gümnaasiumi õpilane)', '17 лет (старшеклассник)', ['young']),
  card('vanus', '19', '19 (tudeng)', '19 лет (студент)', ['young']),
  card('vanus', '24', '24', '24 года'),
  card('vanus', '27', '27 (maratonijooksja)', '27 лет (марафонец)', ['strong']),
  card('vanus', '29', '29', '29 лет'),
  card('vanus', '33', '33', '33 года'),
  card('vanus', '38', '38', '38 лет'),
  card('vanus', '45', '45', '45 лет'),
  card('vanus', '52', '52', '52 года'),
  card('vanus', '61', '61', '61 год'),
  card('vanus', '68', '68 (pensionär)', '68 лет (пенсионер)', ['old']),
  card('vanus', '74', '74 (pensionär, väga tark)', '74 года (пенсионер, очень мудрый)', ['old', 'mind']),

  card('tervis', 'terve', 'täiesti terve', 'полностью здоров'),
  card('tervis', 'astma', 'astma', 'астма', ['sick']),
  card('tervis', 'diabeet', 'diabeet (vajab insuliini)', 'диабет (нужен инсулин)', ['sick']),
  card('tervis', 'prillid', 'halb nägemine, kannab prille', 'плохое зрение, носит очки'),
  card('tervis', 'allergia', 'allergia tolmu vastu', 'аллергия на пыль', ['sick']),
  card('tervis', 'kasi', 'murtud käsi (paraneb kuu ajaga)', 'сломанная рука (заживёт за месяц)'),
  card('tervis', 'vorm', 'suurepärane füüsiline vorm', 'отличная физическая форма', ['strong']),
  card('tervis', 'unetus', 'unetus', 'бессонница'),
  card('tervis', 'vererohk', 'kõrge vererõhk', 'высокое давление', ['sick']),
  card('tervis', 'nohu', 'tugev nohu (nakkav!)', 'сильный насморк (заразно!)', ['risk']),
  card('tervis', 'selg', 'krooniline seljavalu', 'хроническая боль в спине'),
  card('tervis', 'kuulmine', 'kuuleb halvasti', 'плохо слышит'),

  card('hobi', 'kala', 'kalapüük', 'рыбалка', ['food']),
  card('hobi', 'aed', 'aiandus', 'садоводство', ['food']),
  card('hobi', 'kitarr', 'kitarr', 'гитара', ['mind']),
  card('hobi', 'male', 'male', 'шахматы', ['mind']),
  card('hobi', 'jaht', 'jahindus', 'охота', ['food']),
  card('hobi', 'esmaabi', 'esmaabikursused', 'курсы первой помощи', ['med']),
  card('hobi', 'jooga', 'jooga ja meditatsioon', 'йога и медитация', ['mind']),
  card('hobi', 'raadio', 'raadioamatöör', 'радиолюбитель', ['fix']),
  card('hobi', 'puutoo', 'puutöö', 'работа по дереву', ['build']),
  card('hobi', 'kokandus', 'kokandus', 'кулинария', ['food']),
  card('hobi', 'mangud', 'arvutimängud', 'компьютерные игры'),
  card('hobi', 'matk', 'matkamine', 'походы', ['strong']),
  card('hobi', 'omblemine', 'õmblemine', 'шитьё', ['fix']),

  card('pagas', 'seemned', 'seemned, 5 kg', 'семена, 5 кг', ['food']),
  card('pagas', 'paneel', 'päikesepaneel', 'солнечная панель', ['power']),
  card('pagas', 'esmaabi', 'esmaabikarp', 'аптечка', ['med']),
  card('pagas', 'toorist', 'tööriistakast', 'ящик с инструментами', ['fix']),
  card('pagas', 'kitarr', 'kitarr', 'гитара', ['mind']),
  card('pagas', 'kass', 'kass (püüab hiiri)', 'кот (ловит мышей)'),
  card('pagas', 'konservid', 'konservid kuuks ajaks', 'консервы на месяц', ['food']),
  card('pagas', 'filter', 'veefilter', 'фильтр для воды', ['water']),
  card('pagas', 'raamatud', '30 raamatut', '30 книг', ['mind']),
  card('pagas', 'ong', 'õng ja kalavõrk', 'удочка и сеть', ['food']),
  card('pagas', 'kaardid', 'kaardipakk', 'колода карт', ['mind']),
  card('pagas', 'arvuti', 'sülearvuti ilma laadijata', 'ноутбук без зарядки'),
  card('pagas', 'ravimid', 'ravimid ja vitamiinid', 'лекарства и витамины', ['med']),

  card('fakt', 'pimedus', 'ei talu pimedust', 'не выносит темноту', ['risk']),
  card('fakt', 'ujumine', 'ei oska ujuda', 'не умеет плавать'),
  card('fakt', 'keeled', 'räägib viit keelt', 'говорит на пяти языках', ['mind']),
  card('fakt', 'norskab', 'norskab väga valjusti', 'очень громко храпит', ['risk']),
  card('fakt', 'vangla', 'on olnud vanglas', 'сидел в тюрьме', ['risk']),
  card('fakt', 'lokke', 'oskab süüa teha ilma elektrita', 'умеет готовить без электричества', ['food']),
  card('fakt', 'antarktika', 'on elanud pool aastat Antarktikas', 'полгода жил в Антарктиде', ['strong']),
  card('fakt', 'rotid', 'kardab rotte', 'боится крыс'),
  card('fakt', 'teine', 'teab, kus on teine punker', 'знает, где второй бункер'),
  card('fakt', 'seep', 'oskab ise seepi teha', 'умеет сам делать мыло', ['fix']),
  card('fakt', 'metsas', 'võitis telesaate „Üksi metsas”', 'выиграл телешоу «Один в лесу»', ['food', 'strong']),
  card('fakt', 'liha', 'ei söö liha', 'не ест мясо'),
  card('fakt', 'valetab', 'valetab tihti', 'часто врёт', ['risk']),
]);

// „Absurdne” deck (owner 2026-12-20): funny cards, still B2 Estonian + a Russian hint, with the same `tags` so the
// final story works. 8 of every kind; with more players than that the ordinary deck fills up (punker.js dealCards).
const odd = (kind, id, et, ru, tags = []) => card(kind, `x-${id}`, et, ru, tags);
export const ABSURD_DECK = Object.freeze([
  odd('amet', 'kaisukaru', 'professionaalne kaisukaru-testija', 'профессиональный тестировщик плюшевых мишек', ['mind']),
  odd('amet', 'kosmonaut', 'endine kosmonaut (lendas 4 minutit)', 'бывший космонавт (летал 4 минуты)', ['strong']),
  odd('amet', 'pankur', 'vanaema-pankur, laenab moosi', 'бабушка-банкир, даёт в долг варенье', ['food']),
  odd('amet', 'hamster', 'hamstrite hambaarst', 'зубной врач для хомяков', ['med']),
  odd('amet', 'robot', 'robottolmuimejate parandaja', 'мастер по ремонту роботов-пылесосов', ['fix', 'power']),
  odd('amet', 'krops', 'kartulikrõpsude maitsetestija', 'дегустатор картофельных чипсов', ['food']),
  odd('amet', 'mustkunstnik', 'lasteaia mustkunstnik', 'фокусник в детском саду', ['mind']),
  odd('amet', 'tempel', 'templiametnik (lööb templeid 30 aastat)', 'чиновник по печатям (ставит печати 30 лет)'),

  odd('vanus', '7', '7 (aga räägib nagu professor)', '7 лет (но говорит как профессор)', ['young', 'mind']),
  odd('vanus', '16', '16 (teab kõike internetist)', '16 лет (знает всё из интернета)', ['young']),
  odd('vanus', '23', '23, aga ütleb, et on 18', '23 года, но говорит, что 18'),
  odd('vanus', '35', '35 (kolmas kriis sel aastal)', '35 лет (третий кризис в этом году)'),
  odd('vanus', '42', '42 — „vastus kõigele”', '42 года — «ответ на всё»', ['mind']),
  odd('vanus', '58', '58 (jookseb maratoni paljajalu)', '58 лет (бегает марафон босиком)', ['strong']),
  odd('vanus', '81', '81 (tantsib igal õhtul tangot)', '81 год (каждый вечер танцует танго)', ['old', 'mind']),
  odd('vanus', '103', '103 (mäletab veel hobusetrammi)', '103 года (помнит ещё конку)', ['old']),

  odd('tervis', 'hobune', 'tervem kui hobune', 'здоровее лошади', ['strong']),
  odd('tervis', 'luksub', 'luksub juba kolmandat päeva', 'икает уже третий день', ['risk']),
  odd('tervis', 'raudne', 'raudne kõht — sööb ka aegunud konserve', 'железный желудок — ест даже просроченные консервы', ['strong']),
  odd('tervis', 'unes', 'kõnnib unes ja koristab', 'ходит во сне и убирается'),
  odd('tervis', 'igavus', 'allergia igavuse vastu', 'аллергия на скуку', ['sick']),
  odd('tervis', 'naer', 'naerab, kui on närvis — ka matustel', 'смеётся, когда нервничает, — даже на похоронах', ['risk']),
  odd('tervis', 'kass', 'näeb pimedas nagu kass', 'видит в темноте как кот', ['strong']),
  odd('tervis', 'nalg', 'on alati näljane (sööb 6 korda päevas)', 'всегда голоден (ест 6 раз в день)', ['sick']),

  odd('hobi', 'tikud', 'ehitab tikkudest kirikuid', 'строит церкви из спичек', ['build']),
  odd('hobi', 'karaoke', 'karaoke igal õhtul (ainult Ivo Linna)', 'караоке каждый вечер (только Иво Линна)', ['mind']),
  odd('hobi', 'seened', 'korjab seeni, ka mürgiseid', 'собирает грибы, даже ядовитые', ['food', 'risk']),
  odd('hobi', 'tiktok', 'õpetab kõigile TikToki tantse', 'учит всех танцам из TikTok', ['mind']),
  odd('hobi', 'ilm', 'ennustab ilma (alati valesti)', 'предсказывает погоду (всегда неправильно)'),
  odd('hobi', 'sokid', 'koob sokke kõigile, ka kassile', 'вяжет носки всем, даже коту', ['fix']),
  odd('hobi', 'ratas', 'toodab jalgrattaga elektrit', 'вырабатывает электричество на велосипеде', ['power', 'strong']),
  odd('hobi', 'haiku', 'kirjutab haikusid kartulitest', 'пишет хокку о картошке', ['mind']),

  odd('pagas', 'kana', 'kana nimega Kalju (muneb iga päev)', 'курица по имени Калью (несётся каждый день)', ['food']),
  odd('pagas', 'pardid', '200 kummiparti', '200 резиновых уточек', ['mind']),
  odd('pagas', 'vorst', '40 meetrit verivorsti', '40 метров кровяной колбасы', ['food']),
  odd('pagas', 'patareid', '1000 AA-patareid', '1000 батареек АА', ['power']),
  odd('pagas', 'teip', 'kast teipi („teip parandab kõike”)', 'коробка скотча («скотч чинит всё»)', ['fix']),
  odd('pagas', 'kass', 'laisk kass, kes ei püüa hiiri', 'ленивый кот, который не ловит мышей'),
  odd('pagas', 'plaastrid', 'kilo Muumi-plaastreid', 'килограмм пластырей с муми-троллями', ['med']),
  odd('pagas', 'saun', 'mobiilne saun (vajab puid)', 'мобильная сауна (нужны дрова)', ['mind']),

  odd('fakt', 'aevastab', 'aevastab iga kord, kui keegi valetab', 'чихает каждый раз, когда кто-то врёт'),
  odd('fakt', 'kana', 'kaotas male kanale', 'проиграл в шахматы курице'),
  odd('fakt', 'tulnukas', 'väidab, et on pooleldi tulnukas', 'утверждает, что наполовину пришелец', ['risk']),
  odd('fakt', 'raadio', 'oskab teha raadio kartulist', 'умеет сделать радио из картошки', ['power', 'fix']),
  odd('fakt', 'munad', 'oskab praadida mune päikese käes', 'умеет жарить яйца на солнце', ['food']),
  odd('fakt', 'dush', 'laulab väga hästi, aga ainult duši all', 'поёт очень хорошо, но только в душе', ['mind']),
  odd('fakt', 'presidendid', 'tunneb kõiki Eesti presidente isiklikult', 'лично знает всех президентов Эстонии'),
  odd('fakt', 'unustab', 'unustab iga hommik, kus ta on', 'каждое утро забывает, где находится', ['risk']),
]);
export const DECKS = Object.freeze([
  { id: 'tavaline', icon: '🃏', et: 'Tavaline', ru: 'обычная' },
  { id: 'absurdne', icon: '🤪', et: 'Absurdne', ru: 'абсурдная' },
]);
export const deckOf = (id) => DECKS.find((item) => item.id === id) || DECKS[0];

const BY_ID = new Map([...DECK, ...ABSURD_DECK].map((item) => [item.id, item]));
export const cardOf = (id) => BY_ID.get(id) || null;

// the disasters; `needs` = what matters most, in this order, for the final story
export const WORLDS = Object.freeze([
  { id: 'meri', icon: '🌊', title: 'Läänemeri tõusis', years: '2 aastat',
    text: 'Tormid uputasid ranniku. Linnad on vee all **vähemalt 2 aastat**. Elekter ja internet puuduvad.',
    ru: 'Штормы затопили побережье. Города под водой минимум 2 года. Нет электричества и интернета.',
    needs: ['food', 'med', 'power', 'fix', 'mind'],
    radio: '„Raadio teatab, et vesi olevat tõusnud veel meetri …”',
    question: '„Mida te teeksite, kui vesi jõuaks punkri ukseni?”', fake: '„Raadio teatab, et vesi olevat juba taandunud …”' },
  { id: 'viirus', icon: '🦠', title: 'Uus viirus', years: '1 aasta',
    text: 'Tundmatu viirus levib õhu kaudu. Väljas on ohtlik **vähemalt 1 aasta**. Haiglad on suletud.',
    ru: 'Неизвестный вирус передаётся по воздуху. Снаружи опасно минимум год. Больницы закрыты.',
    needs: ['med', 'food', 'mind', 'power', 'fix'],
    radio: '„Uudistes öeldi, et vaktsiin olevat peaaegu valmis …”',
    question: '„Mida te teeksite, kui üks teist hakkaks köhima?”', fake: '„Raadio teatab, et viirus olevat kadunud ja haiglad avatud …”' },
  { id: 'talv', icon: '☢️', title: 'Tuumatalv', years: '3 aastat',
    text: 'Pärast plahvatusi katab taevast tolm. Väljas on –30 °C ja päikest pole **3 aastat**. Midagi ei kasva.',
    ru: 'После взрывов небо закрыла пыль. Снаружи –30 °C, солнца не будет 3 года. Ничего не растёт.',
    needs: ['power', 'food', 'med', 'fix', 'mind'],
    radio: '„Räägitakse, et lõunas olevat taevas juba selgem …”',
    question: '„Kuidas te sooja saate, kui kütus otsa saab?”', fake: '„Raadio teatab, et päike olevat juba tagasi ja lumi sulab …”' },
  { id: 'torm', icon: '☀️', title: 'Päikesetorm', years: '1 aasta',
    text: 'Võimas päikesetorm põletas elektrivõrgud ja satelliidid. Elektrit pole **vähemalt 1 aasta**. Linnades on kaos.',
    ru: 'Мощная солнечная буря сожгла электросети и спутники. Электричества нет минимум год. В городах хаос.',
    needs: ['power', 'fix', 'food', 'med', 'mind'],
    radio: '„Pealtnägijate sõnul olevat Tallinnas poed tühjaks röövitud …”',
    question: '„Mida te teeksite, kui generaator enam ei käivituks?”', fake: '„Raadio teatab, et elekter olevat homme kõikjal tagasi …”' },
  // „Absurdne” (owner 2026-12-20)
  { id: 'zombid', icon: '🧟', title: 'Zombid Tartus', years: 'Pool aastat', set: 'absurdne',
    text: 'Tartus ärkasid **zombid**. Nad liiguvad aeglaselt, aga neid on väga palju. Väljas on ohtlik **vähemalt pool aastat**.',
    ru: 'В Тарту проснулись зомби. Они медленные, но их очень много. Снаружи опасно минимум полгода.',
    needs: ['strong', 'med', 'food', 'fix', 'mind'],
    radio: '„Raadio teatab, et zombid olevat juba Raekoja platsil …”',
    question: '„Mida te teeksite, kui zombi koputaks uksele ja ütleks viisakalt „tere”?”',
    fake: '„Raadio teatab, et zombid olevat hakanud taimetoitlasteks …”' },
  { id: 'tulnukad', icon: '👽', title: 'Tulnukad maandusid Lasnamäel', years: '1 aasta', set: 'absurdne',
    text: 'Lasnamäele maandus hiiglaslik **lendav taldrik**. Tulnukad viivad kaasa kõik, kes on tänaval. Väljas on ohtlik **vähemalt 1 aasta**.',
    ru: 'В Ласнамяэ приземлилась огромная летающая тарелка. Пришельцы забирают всех, кто на улице. Снаружи опасно минимум год.',
    needs: ['mind', 'food', 'power', 'fix', 'med'],
    radio: '„Pealtnägijate sõnul olevat tulnukad õppinud eesti keelt …”',
    question: '„Mida te ütleksite tulnukale, kui ta tahaks punkrisse tulla?”',
    fake: '„Raadio teatab, et tulnukad olevat tulnud ainult kilu järele ja juba lahkunud …”' },
  { id: 'internet', icon: '📵', title: 'Kõik internetid kadusid igaveseks', years: '1 aasta', set: 'absurdne',
    text: 'Ühel hommikul kadus **internet kogu maailmas**. Pangad, poed ja telefonid ei tööta. Linnades on paanika **vähemalt 1 aasta**.',
    ru: 'Однажды утром интернет исчез во всём мире. Банки, магазины и телефоны не работают. В городах паника минимум год.',
    needs: ['mind', 'food', 'fix', 'power', 'med'],
    radio: '„Räägitakse, et inimesed olevat hakanud jälle kirju kirjutama …”',
    question: '„Kuidas te saaksite teada, mis maailmas toimub?”',
    fake: '„Raadio teatab, et internet olevat homme hommikul tagasi …”' },
  { id: 'saasked', icon: '🦟', title: 'Hiiglaslikud sääsed', years: '2 suve', set: 'absurdne',
    text: 'Soodest tõusid **koera suurused sääsed**. Nad lendavad nii päeval kui ka öösel. Väljas on ohtlik **kaks suve**.',
    ru: 'Из болот поднялись комары размером с собаку. Они летают и днём, и ночью. Снаружи опасно два лета.',
    needs: ['med', 'strong', 'food', 'fix', 'mind'],
    radio: '„Raadio teatab, et sääsed olevat juba Toompeal …”',
    question: '„Mida te teeksite, kui sääsk lendaks ventilatsiooni kaudu sisse?”',
    fake: '„Raadio teatab, et sääsed olevat küüslaugu lõhna peale ära lennanud …”' },
]);

// the bunkers; `has` = what the bunker itself gives, `lacks` = its weak spot
export const BUNKERS = Object.freeze([
  { id: 'nomme', title: 'Vana Nõukogude varjend Nõmmel', text: '40 m², generaator, kaev.', ru: 'Старое советское убежище в Нымме: 40 м², генератор, колодец.',
    food: '1 a', has: ['power', 'water'], lacks: 'med', warn: 'ravimeid pole' },
  { id: 'kaevandus', title: 'Vana kaevandus Ida-Virumaal', text: '120 m², palju ruumi, maa-alune järv.', ru: 'Старая шахта в Ида-Вирумаа: 120 м², много места, подземное озеро.',
    food: '6 k', has: ['water', 'build'], lacks: 'power', warn: 'elektrit pole' },
  { id: 'kelder', title: 'Ülikooli raamatukogu kelder Tartus', text: '60 m², raamatud, veepaak, esmaabituba.', ru: 'Подвал университетской библиотеки в Тарту: 60 м², книги, бак с водой, медпункт.',
    food: '3 k', has: ['med', 'water', 'mind'], lacks: 'food', warn: 'toitu vähe' },
  // „Absurdne” (owner 2026-12-20)
  { id: 'ikea', set: 'absurdne', title: 'IKEA ladu Ülemistel', text: '2000 m², voodid, lambid, palju lahtivõetud mööblit.', ru: 'Склад IKEA в Юлемисте: 2000 м², кровати, лампы, много разобранной мебели.',
    food: '2 k', has: ['mind', 'build'], lacks: 'power', warn: 'elektrit pole' },
  { id: 'kosmoselaev', set: 'absurdne', title: 'Vana Nõukogude kosmoselaev', text: '30 m², hermeetiline, tuubitoit, aga kõik nupud on vene keeles.', ru: 'Старый советский космический корабль: 30 м², герметичный, еда в тюбиках, все кнопки по-русски.',
    food: '1 a', has: ['power', 'water'], lacks: 'fix', warn: 'kõik läheb katki' },
  { id: 'kaubamaja', set: 'absurdne', title: 'Kaubamaja kelder', text: '300 m², riided, kosmeetika ja palju šokolaadi.', ru: 'Подвал универмага: 300 м², одежда, косметика и много шоколада.',
    food: '3 k', has: ['food', 'mind'], lacks: 'med', warn: 'ravimeid pole' },
]);

// the teacher's „Saada sündmus”: shown on every screen
export const EVENTS = Object.freeze([
  { id: 'generaator', icon: '⚙️', et: '„Generaator läks katki” — kes oskab parandada?', ru: 'Генератор сломался — кто умеет чинить?' },
  { id: 'veepaak', icon: '💧', et: '„Veepaak lekib” — vett jätkub ainult nädalaks. Mida teha?', ru: 'Бак с водой течёт — воды хватит на неделю. Что делать?' },
  { id: 'koputus', icon: '🚪', et: '„Keegi koputab uksele” — väljas on laps. Kas lasete sisse?', ru: 'Кто-то стучит в дверь — снаружи ребёнок. Пустите?' },
  { id: 'hallitus', icon: '🍞', et: '„Pool toidust hallitas ära.” Kuidas toitu jagada?', ru: 'Половина еды заплесневела. Как делить еду?' },
  { id: 'signaal', icon: '📡', et: '„Raadio püüdis signaali” — keegi kutsub appi 20 km kaugusel. Kas lähete?', ru: 'Радио поймало сигнал — кто-то зовёт на помощь в 20 км. Пойдёте?' },
  { id: 'palavik', icon: '🤒', et: '„Ühel elanikul on kõrge palavik.” Kes hoolitseb tema eest?', ru: 'У одного жителя высокая температура. Кто будет о нём заботиться?' },
  { id: 'ventilatsioon', icon: '🌀', et: '„Ventilatsioon on ummistunud” — õhk läheb raskeks. Kes läheb välja parandama?', ru: 'Вентиляция забилась — дышать тяжело. Кто пойдёт наружу чинить?' },
  { id: 'rotid', icon: '🐀', et: '„Rotid sõid osa toidust.” Mida te nüüd teete?', ru: 'Крысы съели часть еды. Что теперь?' },
  { id: 'pimedus', icon: '🔦', et: '„Elekter kadus kolmeks päevaks.” Kuidas te hakkama saate?', ru: 'Электричество пропало на три дня. Как справитесь?' },
  { id: 'tuli', icon: '🍽️', et: '„Tüli: keegi ei taha nõusid pesta.” Kes otsustab ja kuidas?', ru: 'Ссора: никто не хочет мыть посуду. Кто решает и как?' },
]);

// „Välismaailma käigud” (owner 2026-12-20): every round each player who is out picks ONE move on his phone; the teacher
// starts it on the shared screen. `target` = he picks a bunker player; `ms` = the room timer when it starts.
export const WORLD_MOVES = Object.freeze([
  { id: 'kuulujutt', icon: '🗣️', et: 'Kuulujutt', ru: 'слух', target: true, ms: 30_000,
    hint: 'Ma kuulsin, et {nimi} olevat …', hintRu: 'Я слышал, что {nimi} якобы…',
    task: 'Kaitse end 30 sekundit: „See ei ole tõsi, sest …”', taskRu: 'Защищайся 30 секунд: «Это неправда, потому что…»' },
  { id: 'koputus', icon: '🚪', et: 'Koputus', ru: 'стук в дверь', ms: 60_000,
    hint: 'Laske mind sisse! Mul on …', hintRu: 'Впустите меня! У меня есть…',
    task: 'Punker hääletab: kas lasete ta sisse?', taskRu: 'Бункер голосует: впустить его?' },
  { id: 'sabotaaz', icon: '💣', et: 'Saboteerimine', ru: 'саботаж', ms: 60_000, once: true,
    hint: 'Ma tegin punkrile pahandust!', hintRu: 'Я навредил бункеру!',
    task: 'Lahendage probleem! (1 minut)', taskRu: 'Решите проблему! (1 минута)' },
  { id: 'altkaemaks', icon: '💰', et: 'Altkäemaks', ru: 'подкуп', target: true, ms: 30_000,
    hint: 'Kui sa hääletad … vastu, siis ma annan sulle oma …', hintRu: 'Если ты проголосуешь против…, я отдам тебе свой…',
    task: 'Kas oled nõus? Põhjenda: „Ma olen nõus / ei ole nõus, sest …”', taskRu: 'Согласен? Обоснуй.' },
  { id: 'valeuudis', icon: '📻', et: 'Vale uudis', ru: 'ложная новость', ms: 30_000,
    hint: 'Raadio teatab, et … olevat …', hintRu: 'Радио сообщает, что… якобы…',
    task: 'Kas usute raadiot?', taskRu: 'Верите радио?' },
  { id: 'yhine', icon: '🤝', et: 'Ühine hääl', ru: 'общий голос', ms: 0,
    hint: 'Me hääletame koos … vastu, sest …', hintRu: 'Мы вместе голосуем против…, потому что…',
    task: 'Välismaailm annab selles voorus hääletusel ühe ühise hääle.', taskRu: 'Внешний мир в этом раунде даёт на голосовании один общий голос.' },
]);
export const worldMoveOf = (id) => WORLD_MOVES.find((item) => item.id === id) || null;
// „Saboteerimine”: once a game for each player who is out
export const SABOTAGES = Object.freeze([
  { id: 'juhe', icon: '🔌', et: 'Lõikasin generaatori juhtme läbi', ru: 'Я перерезал провод генератора' },
  { id: 'sool', icon: '🧂', et: 'Panin kaevu soola', ru: 'Я насыпал соль в колодец' },
  { id: 'rotid', icon: '🐀', et: 'Lasin rotid sisse', ru: 'Я впустил крыс' },
  { id: 'toit', icon: '🥫', et: 'Peitsin toidu ära', ru: 'Я спрятал еду' },
  { id: 'uks', icon: '🔐', et: 'Lukustasin ukse väljast', ru: 'Я запер дверь снаружи' },
  { id: 'tuled', icon: '💡', et: 'Varastasin kõik lambipirnid', ru: 'Я украл все лампочки' },
  { id: 'ventilatsioon', icon: '🧦', et: 'Toppisin ventilatsiooni sokke täis', ru: 'Я забил вентиляцию носками' },
  { id: 'kell', icon: '⏰', et: 'Panin äratuskella kell 3 öösel helisema', ru: 'Я завёл будильник на 3 часа ночи' },
]);
export const sabotageOf = (id) => SABOTAGES.find((item) => item.id === id) || null;

export const SPEAK_PHRASES = Object.freeze(['Kuna ma oskan …, siis …', 'Ilma minuta te ei saaks …', 'Kui te mind võtate, …', 'Jah, aga teisest küljest …']);
export const TALK_PHRASES = Object.freeze(['Jah, aga teisest küljest …', 'Seetõttu on … vaja punkris.', 'Kui me võtaksime …, siis …', 'Ma ei ole nõus, sest …']);
export const VOTE_PHRASE = '„Ma hääletan … vastu, sest …”';
export const END_PHRASE = '„Kui me oleksime võtnud …, siis …”';

const punkerB2 = Object.freeze({
  id: PUNKER_ID,
  kind: 'punker',
  title: 'Punker',
  level: 'B2',
  roles: Object.freeze({ punker: { id: 'punker', icon: '🛖', name: 'MÄNGIJA', et: 'Sul on 6 salajast kaarti.', ru: 'У тебя 6 тайных карт.' } }),
  stories: Object.freeze([]),
  phrases: Object.freeze([
    { group: 'Põhjendus', ru: 'обоснование', items: ['Kuna ma oskan …, siis …', 'Ilma minuta te ei saaks …', 'Seetõttu …'] },
    { group: 'Tingiv kõneviis', ru: 'условное наклонение', items: ['Kui te mind võtate, …', 'Kui te mind võtaksite, siis ma …'] },
    { group: 'Vastuväide', ru: 'возражение', items: ['Jah, aga teisest küljest …', 'Ma ei ole nõus, sest …'] },
    { group: 'Kaudne kõneviis', ru: 'косвенное наклонение', items: ['Raadio teatab, et … olevat …'] },
  ]),
  rules: Object.freeze([
    { title: 'Katastroof ja punker', et: 'Maailmas juhtus katastroof. Punkris on kohti ainult pooltele mängijatele. Mäng lõpeb, kui punkri kandidaate on sama palju kui kohti.', ru: 'В мире катастрофа. В бункере места только для половины игроков. Игра заканчивается, когда кандидатов столько же, сколько мест.' },
    { title: 'Kaardid', et: 'Igal mängijal on 6 salajast kaarti: amet, vanus, tervis, hobi, pagas ja fakt. Neid näed ainult sina oma telefonis.', ru: 'У каждого 6 тайных карт: профессия, возраст, здоровье, хобби, багаж и факт. Их видишь только ты в своём телефоне.' },
    { title: 'Ava kaart', et: 'Igas voorus avab igaüks ühe kaardi. Esimeses voorus avatakse alati amet. Avatud kaarti näevad kõik.', ru: 'В каждом раунде каждый открывает одну карту. В первом раунде всегда открывают профессию. Открытую карту видят все.' },
    { title: 'Kõne', et: 'Igaüks räägib 1 minuti: miks peab teda punkrisse võtma? Kasuta avatud kaarte ja fraase. Kõne ajal võid avada veel ühe kaardi (boonus).', ru: 'Каждый говорит 1 минуту: почему его надо взять в бункер? Используй открытые карты и фразы. Во время речи можно открыть ещё одну карту (бонус).' },
    { title: 'Arutelu', et: 'Vaba arutelu: kes on punkris kasulik ja kes mitte? Vaidle viisakalt: „Jah, aga teisest küljest …”.', ru: 'Свободная дискуссия: кто полезен в бункере, а кто нет? Спорь вежливо: «Да, но с другой стороны…».' },
    { title: 'Hääletus', et: 'Salajane hääletus: keda punkrisse EI võeta? Põhjenda ühe lausega: „Ma hääletan … vastu, sest …”. Viigi korral hääletatakse liidrite vahel uuesti; teine viik — keegi ei lahku.', ru: 'Тайное голосование: кого НЕ берём в бункер? Обоснуй одним предложением. При ничьей — переголосование между лидерами; вторая ничья — никто не выбывает.' },
    { title: 'Välismaailm', et: 'Kes punkrisse ei pääsenud, mängib edasi „Välismaailmana”: igas voorus 30 s raadiouudis kaudses kõneviisis („… olevat …”) ja üks raske küsimus punkrile. Lõpus hääletab välismaailm: kas punkri valik oli õige?', ru: 'Кто не попал в бункер, играет дальше как «Внешний мир»: каждый раунд — радионовость на 30 с в косвенном наклонении и один трудный вопрос бункеру. В конце внешний мир голосует: правильный ли выбор сделал бункер?' },
    { title: 'Välismaailma käigud', et: 'Igas voorus valib iga väljas olija telefonis ühe käigu: kuulujutt, koputus uksele, saboteerimine (üks kord mängus), altkäemaks, vale uudis või ühine hääl. Õpetaja käivitab käigu kõigi ekraanil.', ru: 'Каждый раунд каждый выбывший выбирает в телефоне один ход: слух, стук в дверь, саботаж (раз за игру), подкуп, ложная новость или общий голос. Учитель запускает ход на общем экране.' },
    { title: 'Sündmus', et: 'Õpetaja võib saata sündmuse („Generaator läks katki”). Punker peab koos lahenduse leidma.', ru: 'Учитель может прислать событие («Генератор сломался»). Бункер вместе ищет решение.' },
    { title: 'Punkri saatus', et: 'Lõpus avatakse kõik kaardid ja õpetaja loeb, kuidas punkris elati. Arutelu: „Kui me oleksime võtnud …, siis …”.', ru: 'В конце открываются все карты, учитель читает, как жил бункер. Обсуждение: «Если бы мы взяли…, то…».' },
  ]),
  dayTask: '1 minut · miks peab sind punkrisse võtma?',
  voteTask: VOTE_PHRASE,
  journalistTask: 'Raadiouudis 30 s kaudses kõneviisis',
});
export const PUNKER_SCENARIO = punkerB2;
