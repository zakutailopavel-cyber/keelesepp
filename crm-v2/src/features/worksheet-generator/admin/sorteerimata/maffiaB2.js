// Maffia B2: a paper role play for a group of 4 + the teacher (owner 2026-12-20; the same game in the group room is
// live-classroom/rollimang, docs/ROLLIMANG.md). Paper source: printimiseks/tnmt-maffia/maffia.html (owner's machine,
// outside the repo): page 2 — the players' phrase sheet (sheet 1 „Mängijale”); pages 1, 3, 4 — the teacher's plan, the
// role cards to cut and the night stories (sheet 2 „Õpetajale”). Texts as on paper; the group's name and the date of the
// first game are left out (the material is for any group).
import { B } from '../course/blocks.js';
import { box, heading, newPage, readTable } from './build.js';

const P = 'srt-maffia';

const PLAYER = [
  B.phrasebank(`${P}-fraasid`, [
    ['🤔 Oletus', ['Mulle tundub, et …', 'Võib-olla on see …, aga ma pole kindel.', 'Ilmselt / tõenäoliselt …', 'Ma kahtlustan, et …', 'Pole välistatud, et …', 'Kui ma ei eksi, siis …']],
    ['👉 Süüdistus', ['Ma arvan, et maffia on …, sest …', 'Miks sa nii närviliselt käitud?', 'Sinu jutt ei klapi: enne sa ütlesid, et …', 'Kõik viitab sellele, et …', 'Ma hääletan … poolt, sest …']],
    ['🛡️ Kaitse', ['See ei ole tõsi! Ma olin terve öö …', 'Kui ma oleksin maffia, siis ma ei oleks …', 'Mul pole mingit põhjust …', 'Te eksite, sest …', 'Küsige …-lt, tema saab seda kinnitada.']],
    ['⚖️ Nõus / vastu', ['Täiesti nõus. / Selles on midagi.', 'Ma ei ole päris nõus, sest …', 'Ühelt poolt …, teiselt poolt …', 'See on vaid oletus, mitte tõend.', 'Lähme edasi — kes veel võis …?']],
  ]),
  box(`${P}-kaudne`, '📰 Kaudne kõneviis (kuuldused ja uudised)', [
    'Kui sa **ei ole kindel** või räägid **teiste sõnade järgi**: **-vat** / **olevat**.',
    '• Ta **olevat** eile hilja koju tulnud. *— Говорят, он вчера поздно вернулся домой.*',
    '• Pealtnägija sõnul **seisvat** keegi kell 3 Raekoja platsil. *— По словам свидетеля, кто-то стоял…*',
    '• Arst **päästvat** alati iseennast. *— Говорят, доктор всегда спасает себя.*',
    'Moodustamine: **da**-tegevusnimi → **-vat**: olla → olevat, minna → minevat, teha → tegevat, näha → nägevat, rääkida → rääkivat.',
  ]),
  B.vocab(`${P}-sonad`, 'Sõnad', ['kahtlusalune', 'alibi', 'tunnistaja / pealtnägija', 'tõend', 'süütu', 'süüdi', 'kuritegu', 'ohver', 'valetama', 'kinnitama', 'eitama', 'hääletama', 'paljastama', 'kahtlane', 'rahulik', 'närviline'], '4'),
];

// one role card: the role in capitals, what the player does, the same in Russian (a phrase box shows plain text, no *marks*)
const card = (icon, role, text, ru) => [`${icon} ${role}`, [text, ru]];
const MAFFIA = card('🕶️', 'MAFFIA', 'Öösel valid ohvri. Päeval valetad veenvalt.', 'Мафия: ночью выбираешь жертву, днём убедительно врёшь.');
const KOMISSAR = card('🔎', 'KOMISSAR', 'Öösel küsid ühe mängija kohta: „Kas ta on maffia?”', 'Комиссар: ночью проверяешь одного игрока.');
const LINLANE = card('🏠', 'LINLANE', 'Sul pole öösel tööd. Päeval otsi maffiat!', 'Житель: ищи мафию днём.');

const TEACHER = [
  heading(`${P}-eesmark`, '', 'Eesmärk: õppija **kahtlustab, süüdistab, kaitseb end ja põhjendab** — kasutab oletust (*võib-olla, tundub, ilmselt*), kaudset kõneviisi (*ta olevat…*) ja vastuväiteid.\n\n*4 игрока + учитель-ведущий. Печать: лист «1 Mängijale» — каждому (4 шт.), ролевые карточки и истории ночи с этого листа — 1 раз, разрезать.*'),
  readTable(`${P}-plaan`, 'Tunni käik', 'Aeg, Mis toimub, Mida öeldakse', [
    '14:00 – 14:15 | **Soojendus: „Kus sa eile õhtul olid?”** Paarid küsitlevad teineteist 3 min, siis õpetaja „politseinikuna” püüab vastustes vastuolu. *Разогрев: алиби в прошедшем времени.* | Kus te eile kell 21 olite? — Olin kodus, vaatasin filmi. — Kes seda kinnitada saab?',
    '14:15 – 14:30 | **Sõnad ja fraasid** (leht „Mängijale”): oletus, süüdistus, kaitse, nõustumine. Igaüks loeb ühe fraasi ja teeb sellega lause kaaslase kohta (naljaga). *Фразы с листа «Mängijale» — каждый строит предложение про соседа.* | Mulle tundub, et Mari on liiga rahulik. · Ta olevat eile hilja koju tulnud.',
    '14:30 – 14:40 | **Reeglid** (allpool) + proovivoor avatud kaartidega. | Linn jääb magama. Maffia ärkab…',
    '14:40 – 15:20 | **Mäng: 3–4 vooru.** Iga vooru alguses õpetaja loeb **öö loo** (allpool). Päeval: igaüks räägib **1 minuti** (alibi + keda kahtlustab ja miks), siis vaba arutelu 3–4 min, siis hääletus. Pärast iga vooru kaardid uuesti segi. | Ma ei usu, et see oli tema, sest… · Kui ma oleksin maffia, siis ma ei…',
    '15:20 – 15:30 | **Paus.** | —',
    '15:30 – 15:50 | **Raskem voor: „Ajakirjanik”.** Üks mängija on ajakirjanik: pärast hääletust teeb ta 2-minutilise **uudisraporti** kaudses kõneviisis. Siis rollid vahetuvad. | Pealtnägijate sõnul olevat maffia tegutsenud Raekoja platsil…',
    '15:50 – 16:00 | **Tagasiside.** Õpetaja loeb ette 3 head lauset ja 3 viga, mida ta mängu ajal kirja pani; rühm parandab. Iga õppija: üks uus fraas, mida ta järgmisel korral kasutab. | Täna ma õppisin ütlema…',
  ]),
  newPage(heading(`${P}-reeglid`, 'Reeglid 4 mängijale')),
  box(`${P}-rollid`, 'Rollid (1 vooru kohta):', [
    '• 🕶️ **Maffia** — 1. Öösel valib ohvri.',
    '• 🔎 **Komissar** — 1. Öösel küsib õpetajalt ühe mängija kohta: „Kas ta on maffia?”',
    '• 🩺 **Arst** — 1. Öösel päästab ühe (ka iseenda).',
    '• 🏠 **Linlane** — 1. Ainult arutleb ja hääletab.',
    '*Ведущий — учитель. Маленькая группа: один «убитый» за ночь максимум, игра короткая (5–8 мин), поэтому играем 4–5 раундов и меняем роли.*',
  ], 'half'),
  box(`${P}-kaik`, 'Käik:', [
    '• **Öö:** „Linn jääb magama” — kõik silmad kinni. Õpetaja äratab järjest maffia, arsti, komissari (näitavad žestiga).',
    '• **Hommik:** õpetaja loeb loo (allpool): kes kadus või kes päästeti.',
    '• **Päev:** igaüks 1 minut, siis arutelu. **Reegel:** igas sõnavõtus vähemalt üks fraas lehelt „Mängijale”.',
    '• **Hääletus:** „Ma hääletan … poolt, sest …”. Väljahääletatu avab kaardi.',
    '• **Võit:** linn võidab, kui maffia välja hääletatakse; maffia võidab, kui alles on 2 mängijat.',
  ], 'half'),
  box(`${P}-markmed`, 'Õpetaja märkmed:', [
    'kirjuta mängu ajal üles 3 head lauset ja 3 viga (käänded, kaudne kõneviis, sõnajärg) — tagasiside 15:50. Kui keegi vaikib, küsi: „Kelle peale sina mõtled ja miks?”',
    '*Если кто-то молчит — прямой вопрос. Русский в игре = минус одно «алиби-очко» (по желанию).*',
  ]),
  newPage(heading(`${P}-kaardid-pealkiri`, 'Rollikaardid', 'Prindi 1 kord ja lõika · 1. komplekt — tavaline voor · 2. komplekt — voor „Ajakirjanik” (15:30)')),
  B.phrasebank(`${P}-kaardid-1`, [MAFFIA, KOMISSAR, card('🩺', 'ARST', 'Öösel päästad ühe mängija (ka iseenda).', 'Доктор: ночью спасаешь одного игрока.'), LINLANE]),
  B.phrasebank(`${P}-kaardid-2`, [MAFFIA, KOMISSAR, card('📰', 'AJAKIRJANIK', '15:30 voorus: pärast hääletust teed 2-minutilise uudise kaudses kõneviisis.', 'Журналист: репортаж в косвенном наклонении.'), LINLANE]),
  newPage(heading(`${P}-lood-pealkiri`, 'Mis juhtus öösel?', 'Öö lood · loe hommikul ette (vali ohvri nimi) · prindi 1 kord')),
  box(`${P}-lugu-1`, '1. Raekoja plats', ['Kell kolm öösel kuulsid naabrid Raekoja platsil karjet. Hommikul leiti nurgakohvik lukust lahti ja laualt kaks tassi. **…** on kadunud. Üks tass on veel soe.', '*Küsimus rühmale: kes jõi teisest tassist?*'], 'half'),
  box(`${P}-lugu-2`, '2. Telliskivi', ['Telliskivi loomelinnakus kustus öösel valgus. Turvakaamera salvestas varju, kes kandis punast salli. **…** ei tulnud hommikul tööle.', '*Küsimus: kellel teist on punane sall?*'], 'half'),
  box(`${P}-lugu-3`, '3. Balti jaam', ['Balti jaama turul leiti hommikul maast rongipilet Tartusse, kell 23:40. Maffia tahtis öösel kedagi kaotada, aga arst jõudis õigel ajal — **…** on elus!', '*Küsimus: kes käis eile Tartus?*'], 'half'),
  box(`${P}-lugu-4`, '4. Kadriorg', ['Kadrioru pargis leiti pink, millel oli märg vihmavari ja kiri „Vabandust”. **…** on kadunud. Öösel ei sadanud.', '*Küsimus: miks oli vihmavari märg?*'], 'half'),
  box(`${P}-lugu-5`, '5. Kalamaja', ['Kalamaja puumajas haukus terve öö koer. Naaber nägi kedagi aknast ronimas — „pikk, kiirustas, rääkis telefoniga vene keeles”. **…** on kadunud.', '*Küsimus: kelle jutt klapib selle kirjeldusega?*'], 'half'),
  box(`${P}-lugu-6`, '6. Vaikne öö', ['Öö oli vaikne. Keegi ei kadunud — arst päästis õige inimese! Aga komissari laual oli hommikul paber: „Ma tean, kes sa oled.”', '*Küsimus: kes kirjutas kirja ja miks?*'], 'half'),
  box(`${P}-lood-kasutus`, 'Kuidas kasutada:', [
    'pärast ööd vali lugu, pane sisse ohvri nimi ja loe aeglaselt. Küsimus lõpus annab päevase arutelu alguse — igaüks peab sellele vastama oma alibiga.',
    '*Истории дают повод говорить: каждый отвечает на вопрос и строит алиби.*',
  ]),
];

export const MAFFIA_B2 = {
  id: 'srt-maffia-rollimang-b2',
  title: 'Maffia · B2 · rollimäng (paberil)',
  level: 'B2',
  added: '2026-12-20',
  lessonTypeLabel: 'Rollimäng',
  minutes: 120,
  description: [
    'Maffia: Tallinna vanalinna öö — rollimäng paberil, 4 mängijat + õpetaja-juht, 2 tundi.',
    'Leht 1 „Mängijale” — igale mängijale: oletuse, süüdistuse, kaitse ja nõustumise fraasid, kaudne kõneviis (-vat), sõnad.',
    'Leht 2 „Õpetajale” — tunni käik minutitega, reeglid, õpetaja märkmed, rollikaardid lõikamiseks (2 komplekti) ja kuus öö lugu.',
    'Sama mäng grupiruumis: õpetaja nupp „Rollimäng”.',
  ].join('\n'),
  goal: 'Õppija kahtlustab, süüdistab, kaitseb end ja põhjendab: kasutab oletust, kaudset kõneviisi ja vastuväiteid.',
  goals: { g_use: 'Kahtlustab, süüdistab, kaitseb end ja põhjendab suulises arutelus.' },
  sheets: {
    discover: {
      label: '1 Mängijale',
      title: 'Kuidas kahtlustada ja end kaitsta',
      subtitle: 'Maffia · B2 · igale mängijale',
      blocks: PLAYER,
    },
    practice: {
      label: '2 Õpetajale',
      title: 'Maffia: Tallinna vanalinna öö',
      subtitle: 'Õpetajale · B2 · plaan, reeglid, rollikaardid ja öö lood',
      blocks: TEACHER,
    },
  },
};
