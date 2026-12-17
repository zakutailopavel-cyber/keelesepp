// „B1 V7 pilot” (course key b1v7, owner 2026-12-17, docs/V7_PILOT.md): methodology V7 — every lesson is built around one
// real problem of the learner, who is the hero: the learner's own decisions are saved and change the next lessons.
// Recurring secondary characters (Kadri — a friend who knows Tallinn, Artur — a cousin, the landlords Liis, Margus,
// Helen) bring news, conflicts and new conditions. A separate package: nothing of the existing courses changes, nobody is
// assigned; staff see it in „Kursuse tootmine”. The other four lessons of the module are written after the owner
// approves this model lesson.
// Module 1 „Iseseisev elu” (5 lessons): 1 Ma kolin Tallinnasse → 2 Millise korteri valiksid? (THIS model lesson) →
// 3 Vestlus üürileandjaga → 4 Minu esimene eelarve → 5 Töö otsimine.
// The lesson's seven V7 stages are the stations of the teacher page: Meenuta 7 · Avasta 15 · Märka 8 · Harjuta 12 ·
// Kasuta 30 · Analüüsi + Kontrolli 18 = 90 min; the third sheet „Kodus” is the transfer and the home task.
// All prices, people and addresses are invented learning material („Õppematerjal”); the photos are generated, no real people.
import { B, teach } from '../blocks.js';

const ART = '/textbook-art/b1v7/b1v7-002';
const AUDIO = '/audio/b1v7-002';
// the task's purpose for the teacher page only (V7: the learner reads the situation, not the method)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });

// a V7 stage: the station of the teacher page (its number and minutes) and the stage's name before the block's title
const TITLE_FIELD = { text: 'heading' };
function stage(b, n, minutes, name, final = '') {
  const field = TITLE_FIELD[b.type] || 'title';
  const title = String(b.data?.[field] || '').trim().replace(/[.]$/, '');
  return { ...b, data: { ...b.data, [field]: `${name} · ${title}`, station: { n, title: name, minutes, ...(final ? { final } : {}) } } };
}
const photo = (id, file, alt, caption, aspect = '3:2', width = 'full') => block(id, 'image', 'white', '', { img: { src: `${ART}/${file}` }, alt, caption, aspect, bubble: '' }, width);

// ---- the three offers: one source of truth for the cards, the map, the calculation and the key ----------------------
const OFFERS = [
  {
    id: 'A', rent: 480, extra: 100, deposit: 480, minutes: 10, mode: 'walk',
    title: '1-toaline korter kesklinnas', address: 'Kesklinn, Tartu maantee',
    facts: [['Tube', '1'], ['Pind', '31 m²'], ['Korrus', '3/5'], ['Vaba alates', '1. septembrist']],
    tags: ['Mööbliga', 'Lemmikloomad: ei', 'Akna all tramm'],
    text: 'Remonditud korter vanas majas. Suured aknad ja kõrged laed. Akna all sõidab tramm, poed ja kohvikud on kohe kõrval.',
    contact: 'Omanik Liis', posted: '2 päeva tagasi', file: 'a.webp',
    alt: 'Valgusküllane ühetoaline korter, suur aken tänava poole, all sõidab tramm.',
  },
  {
    id: 'B', rent: 390, extra: 120, deposit: 390, minutes: 30, mode: 'bus',
    title: '2-toaline korter Mustamäel', address: 'Mustamäe, Ehitajate tee',
    facts: [['Tube', '2'], ['Pind', '46 m²'], ['Korrus', '4/9, lift'], ['Vaba alates', '1. septembrist']],
    tags: ['Rõduga', 'Lemmikloomad: lubatud', 'Mööbliga'],
    text: 'Soe ja valge korter rohelises kvartalis. Akna all kased, lähedal pood ja park. Bussipeatus on 3 minuti kaugusel.',
    contact: 'Omanik Margus', posted: 'eile', file: 'b.webp',
    alt: 'Hele elutuba paneelmajas, akna taga kased ja naabermaja.',
  },
  {
    id: 'C', rent: 300, extra: 80, deposit: 300, minutes: 25, mode: 'bus',
    title: 'Tuba ühiskorteris', address: 'Mustamäe, Sõpruse puiestee',
    facts: [['Tuba', '14 m²'], ['Korrus', '2/5'], ['Elanikke', '3'], ['Vaba alates', '25. augustist']],
    tags: ['Köök ja vannituba ühised', 'Lemmikloomad: ei', 'Internet hinnas'],
    text: 'Korteris elab veel kaks tudengit. Päeval on kodus vaikne, sest naabrid on ülikoolis. Kööki ja vannituba jagate kolmekesi.',
    contact: 'Üürileandja Helen', posted: '5 päeva tagasi', file: 'c.webp',
    alt: 'Väike tuba voodi ja lauaga, avatud uks ühisköögi poole.',
  },
];
const first = (o) => o.rent + o.deposit;
const month = (o) => o.rent + o.extra;
const BUDGET = 1200;
const OPTIONS = OFFERS.map((o) => ({ id: o.id, label: `${o.id} · ${o.title}` }));

const listings = block('002_d_ads', 'listings', 'white', 'g_read', {
  title: 'Pakkumised A–C.',
  tag: 'Õppematerjal: kuulutused on väljamõeldud.',
  items: OFFERS.map((o) => ({
    id: o.id, photo: { src: `${ART}/${o.file}`, alt: o.alt }, price: o.rent, priceUnit: '€ / kuus', title: o.title, address: `Tallinn, ${o.address}`,
    facts: o.facts, costs: [['Kõrvalkulud', `~${o.extra} € kuus`], ['Tagatisraha', `${o.deposit} € (üks kord)`], ['Vahendustasu', 'puudub']],
    tags: o.tags, text: o.text, contact: o.contact, posted: o.posted,
  })),
});

const routemap = block('002_d_map', 'routemap', 'white', 'g_read', {
  title: 'Tee kursusele.',
  caption: 'Aeg kaardi järgi, ilma ootamiseta. Kursus asub Vabaduse väljaku lähedal.',
  places: [
    { id: 'K', label: 'Keelekursus', x: 76, y: 26, kind: 'target' },
    { id: 'A', label: 'A · Tartu mnt', x: 92, y: 52, kind: 'home' },
    { id: 'B', label: 'B · Ehitajate tee', x: 16, y: 70, kind: 'home' },
    { id: 'C', label: 'C · Sõpruse pst', x: 44, y: 80, kind: 'home' },
    { id: 'P', label: 'Kristiine keskus', x: 24, y: 40, kind: 'poi' },
  ],
  routes: OFFERS.map((o) => ({ from: o.id, to: 'K', minutes: o.minutes, mode: o.mode, ...(o.mode === 'bus' ? { note: 'buss, otse' } : {}) })),
}, 'half');

// Kadri's first voice message: the neighbourhood, and the morning buses that are slower than the map
const KADRI_1 = 'Tere! Kuulsin, et sa otsid kodu. Ma elasin kaks aastat Mustamäel. Seal on palju rohelust ja õhtuti on vaikne. Päeval ma tavaliselt kodus ei olnud, nii et seda ma ei tea. Poed on lähedal. Aga hommikuti on bussid täis ja sõit kesklinna võtab umbes kümme minutit kauem, kui kaardil on kirjas.';
// the twist: the renovation of B's house
const TWIST = 'Kuule, üks oluline uudis! Mu tuttav elab Ehitajate teel, just selles majas, kus on korter B. Ta ütles, et järgmisel kuul algab majas suur remont. Remont kestab vähemalt pool aastat. Tööpäeviti kella kaheksast viieni on seal väga lärmakas. Kui sa õpid pärastlõunal kodus, mõtle see hoolikalt läbi.';

const kadriChat = block('002_d_kadri', 'chat', 'white', 'g_read', {
  title: 'Kadri kirjutab.',
  app: 'Sõnumid',
  listenFor: 'Kui kaua sõidad hommikul B-st ja C-st kursusele? Mida Kadri ei tea?',
  me: 'me',
  people: [{ id: 'kadri', name: 'Kadri', initials: 'K' }],
  messages: [
    { from: 'me', text: 'Tere, Kadri! Ma otsin Tallinnas kodu. Sa elasid ju Mustamäel? 🙂', time: '18:02' },
    { from: 'kadri', text: '', time: '18:05', audio: { src: `${AUDIO}/kadri-1.mp3`, seconds: 22 }, transcript: KADRI_1 },
    { from: 'kadri', text: 'Kui on küsimusi, kirjuta! 👍', time: '18:05' },
  ],
}, 'half');

const helpPick = block('002_d_pickhelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: [
    'Vaata oma tingimusi. Mis on sulle kõige tähtsam?',
    'Kontrolli iga pakkumise juures kolme asja: aeg kursusele, vaikus pärastlõunal, raha kuus. Pane ✓ või ✗.',
    'Alusta nii: „Ma ei vali pakkumist …, sest …”',
  ],
});

const pick = purpose(block('002_d_pick', 'decision', 'blue', 'g_use', {
  title: 'Vali kodu.',
  instruction: 'Võrdle pakkumisi oma tingimustega: kuulutused, kaart ja Kadri sõnum. Millise pakkumise valid? Millise jätad varuks?',
  options: OPTIONS,
  askBackup: true,
  reasonPrompt: 'Kirjuta mõlema valiku kohta: hommikune sõiduaeg (Kadri sõnum!), kulu kuus ja üks risk. Miks jätad kolmanda kõrvale?',
  minWords: 30,
  carry: '',
}), 'Õpilane teeb esimese otsuse enne abi: kolm allikat + oma tingimused.');

const notice = block('002_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) C on **odavam kui** B.',
    '2) C on **kõige odavam**.',
    'Mitut pakkumist võrdleb lause 1? Aga lause 2? Mis on vahe?',
  ].join('\n'),
}, 'half');

const noticeRule = block('002_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**Kahe** asja võrdlus: odav**am** **kui** …, kallim kui …, lähemal kui … — pärast „kui” sama kääne: *odavam kui B*.',
    '**Kõigi** seast üks: **kõige** odav**am**, kõige lähemal. Ja: **võrreldes** A-**ga** on C kuukulu 200 eurot väiksem.',
    'Vene keeles: *дешевле, чем · самый дешёвый · по сравнению с*',
  ],
});
const myExample = purpose(B.planning('002_d_mine', 'Minu laused.', 'Koosta kuulutuste ja kaardi põhjal oma põhivaliku kohta kaks lauset. Kasuta kummaski eri võrdlusmustrit.', ['… kui …', 'kõige …'], 1), 'Õpilane kasutab mustrit kohe oma valiku kohta.');

const vocab = block('002_d_vocab', 'vocab', 'cream', 'g_vocab', {
  title: 'Tunni sõnad. Kordamiseks: lähedal, kaugel, sobima.',
  words: 'üür, kõrvalkulud, tagatisraha, üürileandja, ühiskorter, lemmikloom, mööbliga, vaba alates, remont, lärmakas, põhivalik, varuvalik',
  columns: '2',
  review: ['lähedal', 'kaugel', 'sobima'],
}, 'half');

// ---- sheet 2: calculate, defend, the twist, decide again, analyse, check ----------------------------------------------
const calc = purpose(block('002_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Arvuta.',
  instruction: 'Esimene makse = esimese kuu üür + tagatisraha. Kõrvalkulud maksad kuu lõpus. Arvuta esimene makse, kuukulu ja raha, mis jääb alles.',
  columns: OFFERS.map((o) => o.id),
  rows: [
    { label: 'Üür kuus', values: OFFERS.map((o) => o.rent) },
    { label: 'Kõrvalkulud kuus', values: OFFERS.map((o) => o.extra) },
    { label: 'Tagatisraha (üks kord)', values: OFFERS.map((o) => o.deposit) },
  ],
  ask: [
    { key: 'first', label: 'Esimene makse', answers: OFFERS.map(first) },
    { key: 'month', label: 'Kuukulu', answers: OFFERS.map(month) },
    { key: 'left', label: 'Alles 1 200 eurost', answers: OFFERS.map((o) => BUDGET - first(o)) },
  ],
  unit: '€',
}), 'Arvutus näitab, kas pakkumine mahub eelarvesse: sellest sõltub otsus.');

const helpCalc = block('002_p_calchelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: [
    'Kas maksad tagatisraha iga kuu? Ei — ainult üks kord, kolimise päeval. Esimene makse ei sisalda kõrvalkulusid.',
    'Esimene makse = üür + tagatisraha. Kuukulu = üür + kõrvalkulud.',
    `Näide: A — ${OFFERS[0].rent} + ${OFFERS[0].deposit} = ${first(OFFERS[0])} €.`,
  ],
});

const compare = purpose(teach(B.writing('002_p_compare', 'Võrdle oma kahte valikut.',
  'Kirjuta 5 lauset, mis võrdlevad sinu põhivalikut ja varuvalikut: raha, aeg, vaikus. Kasuta tabelit ja Märka-kasti.',
  [5, 8], ['odavam', 'kallim', 'lähemal', 'võrreldes', 'küll'], 3), 'Один на один: ученик пишет сам, вы читаете и задаёте один вопрос «Miks?».'), 'Võrdlus läheb kohe kasutusse: paarilisega räägid nende lausete põhjal.');

const defend = purpose(teach({ ...B.speaking('002_p_defend', 'Kaitse oma valikut.',
  'Rääkige paarides. Individuaaltunnis on sinu paariline õpetaja. Kumbki kaitseb oma valikut 2 minutit. Paariline küsib kaks küsimust. Siis leppige kokku, millist korterit lähete esimesena vaatama ja miks.',
  ['Mille sa valisid?', 'Miks see sobib sulle paremini kui teised?', 'Mis on selle pakkumise miinus?'], [120, 240],
  ['Minu arvates …, sest …', 'Võrreldes …-ga on …', 'Küll …, aga …', 'Kas sa mõtlesid ka sellele, et …?']), inLesson: true },
'Один на один: вы — партнёр; выберите ДРУГОЙ вариант, чем ученик, и защищайте его. Задайте 2 вопроса «Miks …?», «Aga kui …?».'),
'Suuline põhjendus enne uudist: pärast uudist on näha, kas otsus peab vastu.');

const gap = purpose(teach(block('002_p_gap', 'infogap', 'white', 'g_use', {
  title: 'Paaristöö: kumbki teab midagi.',
  instruction: 'Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti paarilisele. Individuaaltunnis oled sina A ja õpetaja on B.',
  roleA: 'Sa lähed homme korterit vaatama. Helista oma sõbrale (paarilisele) ja küsi, kas ta teab midagi uut sinu valitud majade kohta. Küsi täpsustavaid küsimusi: **mis**, **millal**, **kui kaua**? Kirjuta üles, mida teada said.',
  roleB: 'Sa oled Kadri. Su tuttav elab Ehitajate teel, majas, kus on korter B. **Järgmisel kuul algab majas suur remont. See kestab vähemalt pool aastat. Tööpäeviti kella 8–17 on väga lärmakas.** Ütle alguses ainult: „Mul on üks uudis maja B kohta.” Ülejäänut ütle ainult siis, kui sõber küsib.',
  foundPrompt: 'Kaart A: mida sa teada said? Kirjuta 1–2 lauset.',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Siis küsib B: „Kas see muudab sinu valikut?” Kinnitage või muutke koos oma ühist valikut. Kui õpid üksi, kuula nüüd Kadri häälsõnumit 3. lehelt, pane uudis kirja ja jätka 5. ülesandega.',
}), 'Один на один: ученик — A, вы — B (Кадри); новость — только в ответ на вопросы.'), 'Infolünk: uus fakt tuleb paariliselt küsimise kaudu, mitte nupuvajutusega.');

const twist = block('002_p_twist', 'twist', 'white', 'g_read', {
  title: 'Kontrolli: Kadri häälsõnum.',
  lockText: 'Kuula ja võrdle oma märkmetega tunnist. Õppisid üksi ilma paarilise ja õpetajata? Siis kuula see enne lehte 2.',
  from: 'Kadri',
  photo: { src: `${ART}/twist.webp`, alt: 'Üheksakorruseline paneelmaja, osa fassaadist on tellingute ja võrguga kaetud.' },
  audio: { src: `${AUDIO}/twist.mp3`, seconds: 21 },
  text: 'Mis jäi sul tunnis küsimata? Võta seda Arturile vastates arvesse.',
  transcript: TWIST,
});

const change = purpose(block('002_p_change', 'decision', 'blue', 'g_use', {
  title: 'Kas muudad oma otsust?',
  instruction: 'Arvesta Kadri saadetud infoga. Kontrolli oma tingimusi uuesti ja vali lõplikult.',
  options: OPTIONS,
  askBackup: true,
  reasonPrompt: 'Kirjuta 2–3 lauset: „Kui …, siis …” või „Ma jään oma valiku juurde, sest …”.',
  minWords: 20,
  carry: 'korter',
  carryLabel: 'Minu valik: korter (tund 2)',
}), 'Lõplik otsus salvestub „Minu otsustesse”: tunnis 3 helistab õpilane selle korteri omanikule.');

const analyse = purpose(block('002_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb põhjendus on tugevam?',
  instruction: 'Sinu sõber valib keelekursuse aega. Loe tema kaks põhjendust. Vali tugevam.',
  options: [
    { id: '1', label: '„Valin õhtuse kursuse, sest see on parem.”' },
    { id: '2', label: '„Valin õhtuse kursuse, sest hommikul töötan kella 8–14 ja õhtul jõuan kursusele 20 minutiga. Õhtul olen küll väsinum, aga kursus on 40 eurot kuus odavam.”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis on tugevas põhjenduses olemas? Paranda siis oma põhjendust: lisa üks fakt ja üks „küll …, aga …” lause.',
  minWords: 20,
  carry: '',
}), 'Õpilane näeb, mis teeb põhjenduse tugevaks (fakt + tingimus + kompromiss), ja parandab enda oma.');

const criteria = purpose(block('002_p_criteria', 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: [
    { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, põhjendus on üldine.', d2: 'Põhjendan oma valikut ja selgitan, millest olen valmis loobuma.' },
    { name: 'Uus info', d0: 'Ma ei selgitanud oma valikut.', d1: 'Tõin välja olulise asjaolu, kuid ei selgitanud selle mõju.', d2: 'Selgitasin, kuidas saadud teave minu valikut mõjutas, ja põhjendasin lõplikku otsust.' },
    { name: 'Suhtlus', d0: 'Ei küsinud ega vastanud.', d1: 'Rääkisin ja vastasin, aga ei küsinud täpsustavalt.', d2: 'Küsisin täpsustavaid küsimusi (kaitsmisel ja paaristöös) ja kasutasin paarilise vastust meie ühises otsuses.' },
    { name: 'Keel', d0: 'Võrdlust ei ole.', d1: 'Üks õige võrdlus.', d2: 'Vähemalt kaks õiget võrdlust (… kui …, kõige …, võrreldes …-ga).' },
  ],
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja: 0/1/2 või „pole andmeid”.');

const MARI = 'Sinu kursusekaaslane Mari otsib ka kodu. Ta töötab öösiti haiglas ja magab päeval. Kuus saab ta maksta kuni 400 eurot. Igal õhtul harjutab ta pool tundi kitarri.';
const mari = block('002_p_mari', 'text', 'white', '', { heading: 'Uus olukord: Mari', text: MARI });
const exit = purpose({ ...B.speaking('002_p_exit', 'Soovita Marile.',
  'Mida sa Marile soovitad ja miks? Räägi 2 minutit, ilma paberita. Täiuslikku vastust ei ole.',
  ['Mis Marile sobib?', 'Mis ei sobi?', 'Mida ta peaks omanikult küsima?'], [120, 180]), inLesson: true }, 'Ülekanne tunnis: uus inimene, teised tingimused, ilma tugedeta — õpetaja kuuleb, kas võrdlus ja kompromiss on juba suus.');

// ---- sheet 3: at home — a new situation without a model, the questions for lesson 3, a voice message, Harjuta -------
const ARTUR = [
  { from: 'artur', text: 'Tere! Kuulsin emalt, et sa otsid Tallinnas korterit. Ma kolin ka! 😊', time: '20:14' },
  { from: 'artur', text: 'Mul on koer Muki ja kolimiseks on 900 eurot. Eluasemele saan kulutada kuni 550 eurot kuus.', time: '20:15' },
  { from: 'artur', text: 'Päeval olen kontoris, kodus olen ainult õhtuti. Muki jääb päeval üksi koju. Mida soovitad: A, B või C? Ja miks?', time: '20:15' },
];
const dog = photo('002_t_dog', 'dog.webp', 'Koer istub kolimiskastide vahel tühjas esikus, kasti peal on rihm.', 'Artur: „See on Muki! Ta on noor ja kartlik — kui ta on üksi ja kuuleb lärmi, haugub ta tundide kaupa.”', '4:3', 'half');
const artur = purpose(block('002_t_artur', 'chat', 'white', 'g_use', {
  title: 'Uus olukord: Artur küsib nõu.',
  app: 'Sõnumid',
  me: 'me',
  people: [{ id: 'artur', name: 'Artur', initials: 'A' }],
  messages: ARTUR,
  replyPrompt: 'Vasta Arturile 50–80 sõnaga: mida soovitad ja miks? Pane tähele, mida sa Kadrilt teada said. Igal valikul on miinus — nimeta see. Kasuta vähemalt kahte võrdlust.',
  minWords: 50,
}, 'half'), 'Ülekanne ilma näidiseta: teised tingimused, sama info — vastus võib erineda õpilase enda valikust.');

const questions = purpose(B.planning('002_t_questions', 'Küsimused omanikule.',
  'Järgmises tunnis helistad oma valitud korteri omanikule. Kirjuta 3 küsimust asjade kohta, mida kuulutuses ei ole.',
  ['Küsimus 1', 'Küsimus 2', 'Küsimus 3'], 1), 'Küsimused lähevad tundi 3: vestlus üürileandjaga.');
const helpQuestions = block('002_t_qhelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: [
    'Mõtle: mis jäi kuulutuses lahtiseks? Internet, leping, kolimise päev, remont, naabrid.',
    'Küsimus algab nii: „Kas …?”, „Millal …?”, „Kui palju …?”',
    'Näide: „Kas internet on üüri sees?”',
  ],
});

const voice = purpose({ ...B.speaking('002_t_voice', 'Häälsõnum Kadrile.',
  'Salvesta Kadrile 45–60-sekundiline häälsõnum: mille lõpuks valisid, miks ja mis muutus pärast tema uudist.',
  ['Mille valisid?', 'Miks?', 'Mis muutus pärast uudist?'], [45, 60], ['Aitäh uudise eest!', 'Lõpuks valisin …, sest …', 'Küll …, aga …']) }, 'Kodune häälsõnum: õpilane räägib oma otsuse sõbrale; salvestus näitab, kas võrdlus püsib ka ilma tunnita.');

const harjuta = block('002_t_harjuta', 'tip', 'white', '', {
  title: 'Harjuta 10 minutit.',
  text: 'Ava „Harjuta”: tänased sõnad ja võrdlus (odavam kui, kõige …, võrreldes …-ga). Harjutus kordab ainult seda, mida tunnis tegid.',
}, 'full');

// ---- the teacher page (Russian for the teacher; on the teacher's view and print only) ---------------------------------
const TEACHER_PAGE = {
  goal: 'Выбор жилья под свои условия: три источника, расчёт, пересмотр решения после новости, аргументация сравнениями. Выбор идёт в урок 3.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: станция 2 (выбор) → станция 5: защита → обмен A/B (новость) → новое решение. Расчёт, Märka и анализ — дома.',
  hook: 'Без подсказки: «Какие три условия ты записал в уроке 1?» Ученик называет их по памяти (если урока 1 не было — открывает «Kui tundi 1 ei olnud»). Не помогайте 1 минуту.',
  plan: [
    '0–7: Meenuta — свои три условия по памяти; одна фраза: что важнее всего.',
    '7–22: Avasta — карта, голосовое Кадри, объявления A–C; перед голосовым Кадри — задание «Kuula ja leia» (утро B ~40, C ~35 мин; про тишину днём Кадри не знает) → первый выбор ДО подсказок: время утром, расход в месяц и риск для обоих вариантов.',
    '22–30: Märka — две фразы «odavam kui» / «kõige odavam»: ученик сам называет разницу; правило и русский — только по кнопке; две свои фразы о выборе по данным объявлений и карты.',
    '30–45: Harjuta — расчёт (ключ ниже) + 5 сравнительных предложений о своих двух вариантах.',
    '45–72: Kasuta — защита 2 мин каждый + 2 вопроса партнёра + договорённость, какую квартиру смотреть первой → обмен A/B: вы даёте карточку B (ключ ниже) одному ученику, A выясняет вопросами; потом роли меняются → новое решение «Kui …, siis …». Голосовое Кадри — проверка дома (лист 3).',
    '72–80: Analüüsi — какое обоснование сильнее и почему (факт + условие + компромисс) → ученик улучшает своё.',
    '80–90: Uus olukord (Mari) 2 минуты без бумаги → самооценка 0/1/2/«pole andmeid». Дом: лист 3.',
  ],
  sources: 'Ответ зависит от условий ученика. С условиями по умолчанию (≤30 мин, тишина после обеда, ≤550 €/мес) идеального варианта нет: A — 580 €/мес > 550 и трамвай под окном; B — 30 мин по карте, утром ~40; C — 25 мин, утром ~35, 380 €/мес, днём тихо (так в объявлении; Кадри знает только вечера). После новости B теряет тишину днём. Сильнее всего обоснован C; другой выбор засчитывается, если ученик прямо говорит, каким условием жертвует. Мари (перенос на уроке): ≤400 €/мес → по деньгам только C, днём тихо — ей спать; но гитара вечером в общей квартире — конфликт с соседями → совет «C, но спросить хозяйку/соседей про гитару» или «искать дальше»; засчитывается любой ответ с двумя условиями и компромиссом. Артур: собака разрешена только в B, первый платёж 780 € ≤ 900 (остаётся 120), месяц 510 ≤ 550; но днём ремонт, а Муки один и лает от шума → два допустимых ответа: B с планом (спросить Маргуса, на каком этаже и сколько недель шумно; кто-то гуляет с Муки) или «пока ни один, искать дальше». Ошибка — «B, потому что собака разрешена» без ремонта.',
  groups: 'Пара: защита → обмен A/B (вы раздаёте роли: B получает карточку на телефоне или бумаге, A — нет). Один на один: ученик — A, вы — B (Кадри): говорите новость только в ответ на вопросы. Группа 3–4: два «лагеря» по выбору; роль B — один человек в группе.',
  errors: [
    'Залог считают ежемесячным: первый платёж ≠ месяц. Спросите: «Kas maksad tagatisraha iga kuu?»',
    '«odavam kui B-st» вместо «odavam kui B» (после kui — тот же падеж, что и у сравниваемого).',
    '«võrreldes A» без -ga: võrreldes A-ga, võrreldes korteriga B.',
    'Обоснование без факта: «see on parem». Просите число или условие.',
  ],
  notes: [
    'Ключ расчёта: первый платёж A 960 / B 780 / C 600 €; месяц A 580 / B 510 / C 380 €; остаток от 1 200: A 240 / B 420 / C 600 €.',
    'Карточка B (для печати/устно): «Mul on üks uudis maja B kohta.» Дальше — только на вопросы: järgmisel kuul algab suur remont; vähemalt pool aastat; tööpäeviti kella 8–17 on väga lärmakas. Если A не спросил «kui kaua?» / «millal?» — в голосовом он это услышит и отметит, что спросить забыл.',
    'Голосовое Кадри 1 (текст): «Tere! Kuulsin, et sa otsid kodu. Ma elasin kaks aastat Mustamäel. Seal on palju rohelust ja õhtuti on vaikne. Päeval ma tavaliselt kodus ei olnud, nii et seda ma ei tea. Poed on lähedal. Aga hommikuti on bussid täis ja sõit kesklinna võtab umbes kümme minutit kauem, kui kaardil on kirjas.»',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. «pole andmeid» — если этого в уроке не было, это не ноль. «küll …, aga …» — уступка, отдельно от сравнений. Отметьте вид помощи и одну реальную фразу ученика.',
    'В конце урока: одна цель в «Eesmärgid» (например, «odavam kui» или «kõige …») — она уйдёт в Harjuta.',
    'Перенос решения: выбор с листа 2 («Minu valik: korter») — вход урока 3. Пока платформа не переносит его сама, попросите ученика прочитать свой выбор в начале урока 3. В C интернет в цене — в уроке 3 у каждого хозяина своя карточка.',
  ],
};

export const MODULE = {
  id: 'b1v7-module-01',
  course: 'b1v7',
  title: 'Iseseisev elu',
  level: 'B1',
  design: 'v3-stations',
  phaseLabels: { discover: 'Vali', practice: 'Otsusta', transfer: 'Kodus' },
  phases: {
    discover: { label: '1 Vali', slot: 1, subtitle: 'Kolm pakkumist, sinu tingimused ja esimene otsus.' },
    practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, kaitse oma valikut ja otsusta uue info põhjal.' },
    transfer: { label: '3 Kodus', slot: 3, subtitle: 'Uus olukord, küsimused omanikule ja häälsõnum.' },
  },
};

export const LESSONS = {
  'b1v7-002': {
    title: 'Millise korteri valiksid?',
    canDo: 'Ma võrdlen kolme üüripakkumist oma tingimustega, arvutan kulud, muudan uue info põhjal oma otsust ja põhjendan valikut võrdluste abil.',
    teacherPage: TEACHER_PAGE,
    discover: [
      photo('002_d_hero', 'hero.webp', 'Laud akna all: sülearvuti, märkmik nimekirjaga, võtmed ja kolimiskast.', 'Kolimiseni on kolm nädalat. Täna valid kodu.', '4:3', 'half'),
      stage(block('002_d_situ', 'text', 'white', '', {
        heading: 'Sa kolid Tallinnasse',
        text: 'Septembris algab sinu keelekursus Tallinna kesklinnas. Kursus toimub hommikuti kell 9–12. Pärastlõunal õpid kodus ja teed veebis tööd. Kolimiseks on sul **1 200 eurot**.',
      }, 'half'), 1, 7, 'Meenuta'),
      purpose(teach(B.planning('002_d_cond', 'Minu tingimused.',
        'Kirjuta oma kolm tingimust tunnist 1 — ilma vihjeta. Kui tundi 1 ei olnud, vali kolm allolevast kastist.',
        ['Tingimus 1', 'Tingimus 2', 'Tingimus 3'], 1), 'Не подсказывайте: условия — вход всего урока.'), 'Õpilase enda tingimused on kogu tunni sisend: nende järgi valib ta kodu.'),
      block('002_d_default', 'hints', 'white', '', {
        title: 'Kui tundi 1 ei olnud.',
        printSteps: true,
        steps: ['Võta need kolm tingimust: 1) Kursusele jõuan kõige rohkem 30 minutiga. 2) Pärastlõunal on kodus vaikne. 3) Saan eluasemele kulutada kõige rohkem 550 eurot kuus.'],
      }),
      stage(routemap, 2, 15, 'Avasta'),
      kadriChat,
      listings,
      pick,
      helpPick,
      stage(notice, 3, 8, 'Märka'),
      noticeRule,
      myExample,
      vocab,
    ],
    practice: [
      stage(calc, 4, 15, 'Harjuta'),
      helpCalc,
      compare,
      stage(defend, 5, 27, 'Kasuta', 'decide'),
      gap,
      change,
      stage(analyse, 6, 18, 'Analüüsi ja kontrolli'),
      mari,
      exit,
      criteria,
    ],
    transfer: [
      twist,
      dog,
      artur,
      questions,
      helpQuestions,
      voice,
      harjuta,
    ],
  },
};

// the teacher's answer key: why each answer is right (engine/answerKey.js)
export const EXPLAIN = {
  '002_p_calc': [
    `Esimene makse = üür + tagatisraha: ${OFFERS.map((o) => `${o.id} ${o.rent} + ${o.deposit} = ${first(o)} €`).join('; ')}.`,
    `Kuukulu = üür + kõrvalkulud: ${OFFERS.map((o) => `${o.id} ${o.rent} + ${o.extra} = ${month(o)} €`).join('; ')}.`,
    `Alles = ${BUDGET} − esimene makse: ${OFFERS.map((o) => `${o.id} ${BUDGET} − ${first(o)} = ${BUDGET - first(o)} €`).join('; ')}.`,
  ],
};

// for the tests: the numbers the sheets and the key are built from
export const V7_OFFERS = OFFERS;
