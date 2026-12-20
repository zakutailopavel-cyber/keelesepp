// „Rollimäng” scenarios (docs/ROLLIMANG.md). A scenario = the roles (card text in Estonian + a Russian hint), the
// morning stories (the victim's / the saved player's name goes into `{nimi}`; **…** marks a clue) and the phrases of
// its level. A new scenario or level is one more object in SCENARIOS; the game model (rollimang.js) does not change.

import { PUNKER_SCENARIO } from './punkerData.js';

const maffiaTallinnB2 = Object.freeze({
  id: 'maffia-tallinn-b2',
  title: 'Maffia · Tallinna vanalinna öö',
  level: 'B2',
  roles: Object.freeze({
    maffia: { id: 'maffia', icon: '🕶️', name: 'MAFFIA', team: 'maffia', night: true,
      et: 'Öösel valid ohvri. Päeval valetad veenvalt.', ru: 'Мафия: ночью выбираешь жертву, днём убедительно врёшь.',
      ask: 'Kelle sa täna öösel valid?' },
    komissar: { id: 'komissar', icon: '🔎', name: 'KOMISSAR', team: 'linn', night: true,
      et: 'Öösel kontrollid ühte mängijat: kas ta on maffia?', ru: 'Комиссар: ночью проверяешь одного игрока.',
      ask: 'Keda sa täna öösel kontrollid?' },
    arst: { id: 'arst', icon: '🩺', name: 'ARST', team: 'linn', night: true,
      et: 'Öösel päästad ühe mängija (ka iseenda).', ru: 'Доктор: ночью спасаешь одного игрока (можно себя).',
      ask: 'Keda sa täna öösel päästad?' },
    ajakirjanik: { id: 'ajakirjanik', icon: '📰', name: 'AJAKIRJANIK', team: 'linn', night: false,
      et: 'Sa oled linlane. Pärast hääletust teed 2-minutilise uudise kaudses kõneviisis.',
      ru: 'Журналист (житель): после голосования — репортаж на 2 минуты в косвенном наклонении.' },
    linlane: { id: 'linlane', icon: '🏠', name: 'LINLANE', team: 'linn', night: false,
      et: 'Sul pole öösel tööd. Päeval otsi maffiat!', ru: 'Житель: ночью спишь, днём ищешь мафию.' },
  }),
  // kind: 'victim' = someone is gone; 'saved' = the doctor saved the target (name shown); 'quiet' = nobody is gone
  stories: Object.freeze([
    { id: 'raekoja', title: 'Raekoja plats', icon: '🏛️', kind: 'victim',
      text: 'Kell kolm öösel kuulsid naabrid Raekoja platsil karjet. Hommikul leiti nurgakohvik lukust lahti ja laualt **kaks tassi**. {nimi} on kadunud. Üks tass on veel soe.',
      question: 'Kes jõi teisest tassist?' },
    { id: 'telliskivi', title: 'Telliskivi', icon: '🏭', kind: 'victim',
      text: 'Telliskivi loomelinnakus kustus öösel valgus. Turvakaamera salvestas varju, kes kandis **punast salli**. {nimi} ei tulnud hommikul tööle.',
      question: 'Kellel teist on punane sall?' },
    { id: 'balti', title: 'Balti jaam', icon: '🚉', kind: 'saved',
      text: 'Balti jaama turul leiti hommikul maast **rongipilet Tartusse, kell 23:40**. Maffia tahtis öösel kedagi kaotada, aga arst jõudis õigel ajal — {nimi} on elus!',
      question: 'Kes käis eile Tartus? Igaüks vastab oma alibiga.' },
    { id: 'kadriorg', title: 'Kadriorg', icon: '🌳', kind: 'victim',
      text: 'Kadrioru pargis leiti pink, millel oli **märg vihmavari** ja kiri „Vabandust”. {nimi} on kadunud. Öösel ei sadanud.',
      question: 'Miks oli vihmavari märg?' },
    { id: 'kalamaja', title: 'Kalamaja', icon: '🏠', kind: 'victim',
      text: 'Kalamaja puumajas haukus terve öö koer. Naaber nägi kedagi aknast ronimas — **„pikk, kiirustas, rääkis telefoniga vene keeles”**. {nimi} on kadunud.',
      question: 'Kelle jutt klapib selle kirjeldusega?' },
    { id: 'vaikne', title: 'Vaikne öö', icon: '🌙', kind: 'quiet',
      text: 'Öö oli vaikne. Keegi ei kadunud — arst päästis õige inimese! Aga komissari laual oli hommikul paber: **„Ma tean, kes sa oled.”**',
      question: 'Kes kirjutas kirja ja miks?' },
  ]),
  // the day's phrase chips (sheet 2 of the printed game)
  phrases: Object.freeze([
    { group: 'Oletus', ru: 'предположение', items: ['Mulle tundub, et …', 'Võib-olla on see …, aga ma pole kindel.', 'Ilmselt / tõenäoliselt …', 'Ma kahtlustan, et …', 'Pole välistatud, et …', 'Kui ma ei eksi, siis …'] },
    { group: 'Süüdistus', ru: 'обвинение', items: ['Ma arvan, et maffia on …, sest …', 'Miks sa nii närviliselt käitud?', 'Sinu jutt ei klapi: enne sa ütlesid, et …', 'Kõik viitab sellele, et …', 'Ma hääletan … poolt, sest …'] },
    { group: 'Kaitse', ru: 'защита', items: ['See ei ole tõsi! Ma olin terve öö …', 'Kui ma oleksin maffia, siis ma ei oleks …', 'Mul pole mingit põhjust …', 'Te eksite, sest …', 'Küsige …-lt, tema saab seda kinnitada.'] },
    { group: 'Nõus / vastu', ru: 'согласие / несогласие', items: ['Täiesti nõus. / Selles on midagi.', 'Ma ei ole päris nõus, sest …', 'Ühelt poolt …, teiselt poolt …', 'See on vaid oletus, mitte tõend.'] },
    { group: 'Kaudne kõneviis', ru: 'косвенное наклонение: «говорят, что…»', items: ['Ta olevat …', 'Pealtnägija sõnul …-vat …', 'Ta olevat eile hilja koju tulnud.'] },
  ]),
  // „Reeglid”: everyone can open them; the teacher can show them to all before the first night
  rules: Object.freeze([
    { title: 'Rollid', et: 'Igaüks saab salajase rolli. Maffia teab oma kaaslasi, teised ei tea kellegi rolli. Komissar kontrollib öösel ühte mängijat, arst päästab ühe (sama inimest ei saa kaks ööd järjest), linlane otsib päeval maffiat.', ru: 'Каждый получает тайную роль. Мафия знает своих, остальные не знают ничьих ролей. Комиссар ночью проверяет одного, доктор спасает одного (одного и того же — не две ночи подряд), житель днём ищет мафию.' },
    { title: 'Öö', et: 'Linn jääb magama. Kaamerad välja. Maffia, komissar ja arst teevad valiku oma ekraanil.', ru: 'Город засыпает. Камеры выключены. Мафия, комиссар и доктор выбирают на своём экране.' },
    { title: 'Hommik', et: 'Õpetaja loeb öö loo: kes kadus või kes päästeti. Kadunu roll avatakse.', ru: 'Учитель читает историю ночи: кто пропал или кого спасли. Роль пропавшего открывается.' },
    { title: 'Päev', et: 'Igaüks räägib 1 minuti: alibi + keda kahtlustad ja miks. Kasuta vähemalt üht fraasi.', ru: 'Каждый говорит 1 минуту: алиби + кого подозреваешь и почему. Используй хотя бы одну фразу.' },
    { title: 'Hääletus', et: '„Ma hääletan … poolt, sest …”. Kõige rohkem hääli saanu lahkub ja tema roll avatakse. Viik — keegi ei lahku.', ru: '«Я голосую за…, потому что…». Набравший больше всех голосов выбывает, его роль открывается. Ничья — никто не выбывает.' },
    { title: 'Vaim', et: 'Kes on väljas, mängib edasi vaimuna: päeval 30 s kommentaar, hääletusel üks vihje, pärast hääletust uudis kaudses kõneviisis. Vaim ei hääleta.', ru: 'Выбывший играет дальше как призрак: днём комментарий 30 с, при голосовании одна подсказка, после голосования новость в косвенном наклонении. Призрак не голосует.' },
    { title: 'Võit', et: 'Linn võidab, kui maffiat enam pole. Maffia võidab, kui maffiat on sama palju kui teisi.', ru: 'Город побеждает, когда мафии не осталось. Мафия побеждает, когда её столько же, сколько остальных.' },
  ]),
  dayTask: '1 minut · alibi + keda kahtlustad ja miks',
  voteTask: '„Ma hääletasin … poolt, sest …”',
  journalistTask: 'Uudis 2 minutit kaudses kõneviisis: „Pealtnägijate sõnul olevat …”',
});

// „Punker” (kind: 'punker') has its own model (punker.js) and screens (Punker.jsx); its content is in punkerData.js
export const SCENARIOS = Object.freeze({ [maffiaTallinnB2.id]: maffiaTallinnB2, [PUNKER_SCENARIO.id]: PUNKER_SCENARIO });
export const DEFAULT_SCENARIO = maffiaTallinnB2.id;
export const scenarioOf = (id) => SCENARIOS[id] || SCENARIOS[DEFAULT_SCENARIO];
