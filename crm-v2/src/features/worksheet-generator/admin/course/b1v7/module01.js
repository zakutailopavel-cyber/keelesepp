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
  lockText: 'Kuula ja võrdle oma märkmetega tunnist. Õppisid üksi? Siis kuula sõnumit 2. lehe 4. ülesande juures.',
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

const MARI = 'Mäletad Marit tunnist 1? Ta otsib ka kodu. Ta töötab õhtuti ja öösiti haiglas ning magab päeval. Kuus saab ta maksta kuni 400 eurot. Igal õhtul harjutab ta pool tundi kitarri.';
const mari = block('002_p_mari', 'text', 'white', '', { heading: 'Uus olukord: Mari', text: MARI });
const exit = purpose({ ...B.speaking('002_p_exit', 'Soovita Marile.',
  'Mida sa Marile soovitad ja miks? Räägi 2 minutit, ilma paberita. Täiuslikku vastust ei ole.',
  ['Mis Marile sobib?', 'Mis ei sobi?', 'Mida ta peaks omanikult küsima?'], [120, 180]), inLesson: true }, 'Ülekanne tunnis: uus inimene, teised tingimused, ilma tugedeta — õpetaja kuuleb, kas võrdlus ja kompromiss on juba suus.');

// ---- sheet 3: at home — a new situation without a model, the questions for lesson 3, a voice message, Harjuta -------
const ARTUR = [
  { from: 'artur', text: 'Tere jälle! Ma otsin ikka veel Tallinnas korterit. 😊', time: '20:14' },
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


// ==== LESSON 1 „Ma kolin Tallinnasse” — the learner's own three conditions and a district; Mari and Artur met first ====
// Output → lesson 2: the card „Minu kolm tingimust” (the hook of lesson 2 asks for it from memory) and the message to
// Kadri (lesson 2 opens with her voice answer). The district choice is saved („Minu linnaosa”).
const ART1 = '/textbook-art/b1v7/b1v7-001';
const AUDIO1 = '/audio/b1v7-001';
const photo1 = (id, file, alt, caption, aspect = '3:2', width = 'full') => block(id, 'image', 'white', '', { img: { src: `${ART1}/${file}` }, alt, caption, aspect, bubble: '' }, width);
const MARI_1 = 'Tere! Mari siin, kursuselt. Ma töötan õhtuti ja tahan pärast tööd kiiresti koju jõuda. Vaikne tuba on minu jaoks eriti tähtis. Kas sa tead, kus Tallinnas on rahulik?';
const ARTUR_1 = 'Tšau, Artur siin! Mul on koer ja otsin kohta, kus saaksin temaga jalutada. Pikk bussisõit mind ei häiri. Kesklinnas on minu jaoks liiga palju autosid ja inimesi.';

const districtMap = block('001_d_map', 'routemap', 'white', 'g_read', {
  title: 'Kaks linnaosa.',
  caption: 'Aeg kaardi järgi, ilma ootamiseta. Kursus asub Vabaduse väljaku lähedal.',
  places: [
    { id: 'K', label: 'Keelekursus', x: 76, y: 26, kind: 'target' },
    { id: 'KL', label: 'Kesklinn', x: 90, y: 50, kind: 'home' },
    { id: 'MU', label: 'Mustamäe', x: 30, y: 74, kind: 'home' },
    { id: 'P', label: 'Mustamäe mets', x: 12, y: 46, kind: 'poi' },
  ],
  routes: [
    { from: 'KL', to: 'K', minutes: 10, mode: 'walk' },
    { from: 'MU', to: 'K', minutes: 28, mode: 'bus', note: 'buss, otse' },
  ],
}, 'half');
const kesklinn = photo1('001_d_kesklinn', 'kesklinn.webp', 'Tänav kesklinnas õhtul: punane tramm, kohvikud, vanad majad, kaugel vanalinna torn.',
  'Kesklinn. Kursusele 10 min jalgsi. Ühetoaline korter umbes 480–520 € kuus. Tramm, poed ja kohvikud; õhtuti on lärmakas.', '3:2', 'half');
const mustamae = photo1('001_d_mustamae', 'mustamae.webp', 'Paneelmajad, kased, mänguväljak ja bussipeatus Mustamäel.',
  'Mustamäe. Kursusele umbes 28 min bussiga. Korter umbes 390–420 € kuus, tuba alates 300 €. Palju rohelust ja metsa; õhtuti vaikne.', '3:2', 'half');
const voiceChat = (id, name, initials, audio, seconds, transcript, listenFor) => block(id, 'chat', 'white', 'g_read', {
  title: `${name} saatis häälsõnumi.`, app: 'Sõnumid', me: 'me', listenFor,
  people: [{ id: 'x', name, initials }],
  messages: [{ from: 'x', text: '', time: '19:40', audio: { src: `${AUDIO1}/${audio}`, seconds }, transcript }],
}, 'half');
const mariChat = voiceChat('001_d_mari', 'Mari', 'M', 'mari-1.mp3', 13, MARI_1, 'Mida Mari pärast tööd soovib? Mis on talle kodus eriti tähtis?');
const arturChat = voiceChat('001_d_artur', 'Artur', 'A', 'artur-1.mp3', 12, ARTUR_1, 'Mis on Arturile tähtis? Mis teda ei sega?');
const whoFits = purpose(B.planning('001_d_who', 'Kellele mis sobib?',
  'Kumb linnaosa sobib Marile, kumb Arturile? Nimeta soov häälsõnumist, fakt kaardilt või fotolt ja mida on veel vaja teada saada.', ['Mari: …, sest …', 'Artur: …, sest …'], 1),
  'Õpilane seob kuuldud soovid kaardi ja fotode faktidega — see on tema enda valiku proov.');
const whoHelp = block('001_d_whohelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Kuula uuesti: mis on Marile „eriti tähtis”?', 'Vaata fotode allkirju: kus on vaikne, kus on lärmakas?', 'Alusta nii: „Marile sobib …, sest seal on …”'],
}, 'half');
const notice1 = block('001_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Kus** sa elad? — Ma elan Mustamäe**l**. / kesklinna**s**',
    '2) **Kuhu** sa kolid? — Ma kolin Mustamäe**le**. / kesklinna',
    '3) **Kust** sa sõidad? — Ma sõidan Mustamäe**lt** kursusele. / kesklinna**st**',
    'Millisele küsimusele vastab iga lõpp: -l, -le või -lt? Miks on kesklinnas, aga Mustamäel?',
  ].join('\n'),
}, 'half');
const rule1 = block('001_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**kus?** -s / -l · **kuhu?** -sse (või lühike vorm) / -le · **kust?** -st / -lt.',
    'Linnaosad ja kohad: kesklinna**s**, Kristiine**s** — aga Mustamäe**l**, Lasnamäe**l**, Nõmme**l** (mäe-, saare-nimed sageli -l).',
    'Vene keeles: *где · куда · откуда*',
  ],
}, 'half');
const mine1 = purpose(B.planning('001_d_mine', 'Minu laused.', 'Kirjuta kaks lauset oma kolimise kohta: kust sa kolid ja kuhu tahaksid kolida.', ['Ma kolin …-st / -lt …', 'Ma tahaksin kolida …-sse / -le, sest …'], 1),
  'Õpilane kasutab kus/kuhu/kust kohe oma loo kohta.');

const firstThought = purpose(B.planning('001_d_first', 'Esimene mõte.',
  'Ilma pikalt mõtlemata: mis on sulle uues kodus kõige tähtsam? Kirjuta kolm sõna või lühikest fraasi.', ['1', '2', '3'], 1),
  'Õpilase enda esimesed soovid — tunni lõpus teeb ta neist mõõdetavad tingimused.');

// sheet 2: questions, the pair interview, the advice, the twist, the own district, analysis, a new person, check
const questions1 = purpose(teach(B.planning('001_p_questions', 'Küsimused paarilisele.',
  'Kirjuta neli küsimust, et teada saada paarilise tingimused. Kasuta kus, kuhu, kust ja „Mis on sulle tähtis?”.',
  ['Kus …?', 'Kuhu …?', 'Kust …?', 'Mis on sulle …?'], 1), 'Один на один: ученик пишет вопросы для вас.'), 'Õpilane valmistab ette oma küsimused paarilisele: nendega selgitab ta intervjuus välja paarilise tingimused.');
const qHelp1 = block('001_p_qhelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Mõtle: töö, kursus, raha, vaikus, loomad, sõit.', 'Näide: „Kus sa praegu elad?”, „Kust sa hommikul tööle sõidad?”', '„Kui palju saad kuus üüri eest maksta?”, „Kui kaua võid sõita?”'],
});
const interview = stage(purpose(teach({ ...B.speaking('001_p_interview', 'Intervjueeri paarilist.',
  'Rääkige paarides. Individuaaltunnis on sinu paariline õpetaja. Uuri välja, millised kolm tingimust on paarilisele tähtsad. Kasuta oma nelja küsimust ja esita täpsustavaid küsimusi. Seejärel vahetage rollid.',
  ['Minu neli küsimust (ülesanne 1)', 'Täpsusta: kui kaua? kui palju? miks?'], [120, 240],
  ['Mulle on tähtis, et …', 'Kas see tähendab, et …?', 'Kui kaua …?', 'Miks see sulle tähtis on?']), inLesson: true },
'Один на один: вы — партнёр с ДРУГИМИ условиями (работа в Ülemiste, кошка, ≤450 €). Отвечайте только на заданные вопросы.'),
'Infolünk: paarilise tingimused selguvad ainult küsides.'), 5, 30, 'Kasuta', 'advise');
const partner = purpose(teach(B.planning('001_p_partner', 'Paarilise tingimused.', 'Pane kirja paarilise kolm tingimust. Kirjuta iga tingimuse kohta üks lause.', ['1', '2', '3'], 1), 'Один на один: ученик записывает ваши условия.'),
  'Õpilane talletab kuuldu: sellest sõltub soovitus.');
const advise = purpose(teach(block('001_p_advise', 'decision', 'blue', 'g_use', {
  title: 'Soovita paarilisele.',
  instruction: 'Millise linnaosa soovitad paarilisele? Ütle see talle ja kirjuta üles.',
  options: [{ id: 'K', label: 'K · Kesklinn' }, { id: 'M', label: 'M · Mustamäe' }],
  askBackup: false,
  reasonPrompt: 'Kirjuta 2–3 lauset: mis sobib, mis ei sobi? Mis on lähedal ja mis jääb kaugele? Kasuta tema tingimusi.',
  minWords: 20,
  carry: '',
}), 'Один на один: ученик советует район вам.'), 'Soovitus põhineb paarilise tingimustel, mitte õpilase omadel.');
const myFirst = purpose(teach(block('001_p_first', 'decision', 'blue', 'g_use', {
  title: 'Minu esimene valik.',
  instruction: 'Millise linnaosa valid endale? Kui palju raha tahad pärast kolimist alles jätta?',
  options: [{ id: 'K', label: 'K · Kesklinn' }, { id: 'M', label: 'M · Mustamäe' }],
  askBackup: false,
  reasonPrompt: 'Kirjuta 2–3 lauset: miks see linnaosa ja mitu eurot jätad alles (esimene makse = üür + tagatisraha).',
  minWords: 20,
  carry: '',
}), 'После ответа прочитайте вслух: «Kallis, vabandust! Septembris ei saa me sulle 300 eurot anda. Kolimiseks on sul nüüd 1 200 eurot. Esimese kuu üür ja tagatisraha on võrdsed.» Ученик записывает новую сумму.'), 'Õpilase enda otsus enne uudist — pärast uudist on näha, kas see peab vastu.');
const momTwist = block('001_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Ema kirjutas.',
  lockText: 'Ava alles pärast oma esimest valikut.',
  from: 'Ema',
  text: '„Kallis, vabandust! Septembris ei saa me sulle 300 eurot anda.” Kolimiseks on sul nüüd **1 200 €**, mitte 1 500 €. Kolimise päeval maksad esimese kuu üüri ja tagatisraha (umbes sama palju kui üür).',
});
const myDistrict = purpose(block('001_p_district', 'decision', 'blue', 'g_use', {
  title: 'Minu linnaosa.',
  instruction: 'Arvesta ema uudisega. Paberil: kuula õpetajat ja kirjuta uus summa üles.',
  options: [{ id: 'K', label: 'K · Kesklinn' }, { id: 'M', label: 'M · Mustamäe' }, { id: '?', label: '? · Ei tea veel — vajan rohkem infot' }],
  askBackup: false,
  reasonPrompt: 'Kui palju jääb sul nüüd alles? Kas jääd oma valiku juurde või muudad seda? Miks? Kasuta „Kui …, siis …”.',
  minWords: 20,
  carry: 'linnaosa',
  carryLabel: 'Minu linnaosa → tund 2',
}), 'Valik salvestub: tunnis 2 võrdleb õpilane selle linnaosa pakkumisi.');
const analyse1 = stage(purpose(block('001_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb tingimus on parem?',
  instruction: 'Sinu sõber kirjutas kaks tingimust. Kumba saab korteri valimisel kontrollida?',
  options: [
    { id: '1', label: '„Korter peab olema hea ja mitte liiga kallis.”' },
    { id: '2', label: '„Kuus maksan üüri eest kõige rohkem 450 eurot, sest teenin 900 eurot.”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis on heas tingimuses olemas? Paranda üks oma tingimus: lisa number või aeg.',
  minWords: 15,
  carry: '',
}), 'Õpilane näeb, mis teeb tingimuse kontrollitavaks (number + põhjus), ja parandab enda oma.'), 6, 18, 'Analüüsi ja kontrolli');
const OLEG = 'Sinu naaber Oleg kolib Tartust Tallinnasse. Tal on kaks last, kes käivad koolis Mustamäel. Oleg töötab kesklinnas restoranis, õhtuti kella 22-ni. Autot tal ei ole.';
const oleg = block('001_p_oleg', 'text', 'white', '', { heading: 'Uus olukord: Oleg', text: OLEG }, 'half');
const olegTalk = purpose({ ...B.speaking('001_p_oleg_talk', 'Soovita Olegile.',
  'Kuhu peaks Oleg kolima ja miks? Räägi 2 minutit, ilma paberita. Mis on selle valiku miinus?',
  ['Mis Olegile sobib?', 'Mis ei sobi?', 'Mida ta peaks veel teada saama?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: uus inimene, teised tingimused, ilma tugedeta.');
const criteria1 = purpose(block('001_p_criteria', 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: [
    { name: 'Tingimused', d0: 'Tingimusi ei ole.', d1: 'Tingimused on üldised („hea”, „odav”).', d2: 'Tingimusi saab kontrollida (aeg, raha, vaikus) ja igaühel on põhjus.' },
    { name: 'Uus info', d0: 'Ma ei arvestanud uudisega.', d1: 'Nimetasin uudist, aga ei selgitanud selle mõju.', d2: 'Selgitasin, kuidas uudis minu valikut mõjutas.' },
    { name: 'Suhtlus', d0: 'Ei küsinud ega vastanud.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin täpsustavaid küsimusi ja soovitasin paarilise tingimuste põhjal.' },
    { name: 'Keel', d0: 'kus/kuhu/kust vormid on valed.', d1: 'Üks või kaks vormi kolmest on õiged.', d2: 'Kasutan kus-, kuhu- ja kust-vormi õigesti (-s/-sse/-st, -l/-le/-lt).' },
  ],
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');

// sheet 3: the final conditions card (lesson 2 asks for it from memory) and a message to Kadri (she answers in lesson 2)
const conditions = purpose(B.planning('001_p_conditions', 'Minu kolm tingimust.',
  'Kirjuta oma kolm lõplikku tingimust: igaühes number või aeg ja põhjus („…, sest …”). Tunnis 2 pead neid meenutama ilma vihjeta.',
  ['Tingimus 1', 'Tingimus 2', 'Tingimus 3'], 1), 'Kaart „Minu kolm tingimust” on tunni 2 sisend.');
const kadriFirst = purpose(block('001_t_kadri', 'chat', 'white', 'g_use', {
  title: 'Kadri kirjutab.',
  app: 'Sõnumid', me: 'me',
  people: [{ id: 'kadri', name: 'Kadri', initials: 'K' }],
  messages: [
    { from: 'kadri', text: 'Kuulsin, et kolid Tallinnasse! 🎉 Ma elasin kaks aastat Mustamäel ja tunnen kesklinna ka hästi.', time: '21:02' },
    { from: 'kadri', text: 'Kui on küsimusi, küsi julgelt!', time: '21:02' },
  ],
  replyPrompt: 'Vasta Kadrile 40–60 sõnaga: kuhu sa kolid ja miks, sinu kolm tingimust (kaart „Minu kolm tingimust”) ja kaks küsimust linnaosa kohta. Kadri vastab sulle tunnis 2.',
  minWords: 40,
}), 'Õpilase küsimused Kadrile — tunnis 2 vastab Kadri häälsõnumiga.');
const kadriHelp = block('001_t_kadrihelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Mida sa ei tea? Bussid hommikul, vaikus, poed, naabrid.', 'Küsimus: „Kas Mustamäel on …?”, „Kui kaua sõidab buss …?”'],
});
const mariVoice = purpose({ ...B.speaking('001_t_mari', 'Häälsõnum Marile.',
  'Mari küsis: „Kas sa tead, kus Tallinnas on rahulik?” Salvesta talle vastus: kuhu soovitad kolida, miks ja mida ta peaks veel küsima.',
  ['Kuhu?', 'Miks?', 'Mida veel küsida?'], [60, 120], ['Sulle sobiks …, sest …', 'Mustamäel / kesklinnas on …', 'Küsi ka, kas …']) },
'Kodune ülekanne: sama küsimus, teine inimene — õpilane kasutab tunnis kuuldud fakte ja kus/kuhu/kust-vorme.');
const harjuta1 = block('001_t_harjuta', 'tip', 'white', '', {
  title: 'Harjuta 10 minutit.',
  text: 'Ava „Harjuta”: tänased sõnad ja kus/kuhu/kust (Mustamäel, Mustamäele, Mustamäelt). Harjutus kordab ainult seda, mida tunnis tegid.',
});
const vocab1 = block('001_t_vocab', 'vocab', 'cream', 'g_vocab', {
  title: 'Tunni sõnad.',
  words: 'linnaosa, kesklinn, tingimus, tähtis, vaikne, lärmakas, rahulik, roheline, kolima, üür, tagatisraha, jalgsi, bussiga, sobima',
  columns: '2',
}, 'half');

const TEACHER_PAGE_1 = {
  goal: 'Свои три проверяемых условия и выбор района: голоса Мари и Артура, карта и фото, интервью партнёра, пересмотр после новости, kus/kuhu/kust.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: станция 2 (Мари/Артур) → станция 5: интервью → совет партнёру → новость → свой район. Märka и анализ — дома.',
  hook: 'Спросите: «Kuhu sa koliksid, kui saaksid valida?» Одна фраза, без подсказки. Затем «Esimene mõte» — три слова.',
  plan: [
    '0–7: Alusta — ситуация (курс в центре, 1 500 € на переезд, ~900 € в месяц) и «Esimene mõte»: три слова, без обсуждения.',
    '7–22: Avasta — карта двух районов, два фото с фактами, голосовые Мари и Артура (задание «Kuula ja leia» до прослушивания) → «Kellele mis sobib?».',
    '22–30: Märka — три пары «kus/kuhu/kust»: ученик сам называет разницу; правило и русский — по кнопке; две свои фразы.',
    '30–42: Harjuta — четыре вопроса партнёру с kus/kuhu/kust и «Mis on sulle tähtis?».',
    '42–72: Kasuta — интервью по 2 минуты и смена ролей → условия партнёра письменно → совет району → свой первый выбор + резерв → новость мамы (1 200 вместо 1 500 €) → остаток и решение «Kui …, siis …».',
    '72–80: Analüüsi — какое условие можно проверить (число + причина) → ученик улучшает одно своё.',
    '80–90: Kontrolli — Олег, 2 минуты без бумаги → карточка «Minu kolm tingimust» → самооценка 0/1/2/«pole andmeid». Дом: лист 3 (письмо Кадри + голосовое Мари).',
  ],
  sources: 'Правильного района нет. Мари (после вечерней работы быстро домой, тихая комната): где она работает — неизвестно, это ученик должен назвать как «что ещё узнать»; тише — Mustamäe; засчитывается любой выбор с желанием из записи, фактом с карты/фото и открытым вопросом. Оба могут выбрать Mustamäe. Артур (собака, прогулки, длинная дорога не мешает): Mustamäe (лес, зелень). Свой выбор до новости: район + сколько оставить после переезда. Новость: 1 200 € вместо 1 500 €. Первый платёж (аренда + залог = аренда): Kesklinn 960–1 040 € → остаток 160–240 €; Mustamäe квартира 780–840 € → 360–420 €, комната: при аренде от 300 € первый платёж от 600 €, остаётся не более 600 €. Если ученик хотел оставить 300 € — центр отпадает; если 150 € — центр остаётся. Засчитываются обе стратегии, если ученик сравнил остаток со своим резервом. Олег (дети в школе в Mustamäe, работа в центре до 22, без машины): Mustamäe — ради детей, минус — поздняя дорога домой; Kesklinn — дорога детей каждый день. Сильный ответ называет минус.',
  groups: 'Пара: интервью → смена ролей → взаимный совет. Один на один: вы — партнёр с другими условиями (работа в Ülemiste, кошка, ≤450 €), отвечаете только на вопросы. Группа 3–4: интервью по кругу, совет — тому, у кого взяли интервью.',
  errors: [
    '«Ma elan Mustamäes» — mäe-названия: Mustamäel / Mustamäele / Mustamäelt.',
    '«Ma kolin kesklinnas» — kuhu?: kesklinna (короткая форма), не kesklinnas.',
    'Условие без меры: «odav korter». Спросите: «Kui palju on odav?»',
    'Совет по своим условиям, а не партнёра: «Mulle meeldib…» — спросите: «Aga mis on talle tähtis?»',
  ],
  notes: [
    'Голосовое Мари (текст): «' + MARI_1 + '»',
    'Голосовое Артура (текст): «' + ARTUR_1 + '»',
    'Новость — прочитайте ПОСЛЕ «Minu esimene valik» (на бумаге её нет): «Kallis, vabandust! Septembris ei saa me sulle 300 eurot anda.» Kolimiseks on nüüd 1 200 €, mitte 1 500 €. Ученик записывает новую сумму.',
    'Выход урока: карточка «Minu kolm tingimust» (лист 2, до самооценки) — вход урока 2 без подсказки; письмо Кадри — в уроке 2 она отвечает голосом. Выбор района сохраняется («Minu linnaosa»).',
    'Оценка 0/1/2 + «pole andmeid»: Tingimused · Uus info · Suhtlus · Keel. «pole andmeid» — если этого в уроке не было, это не ноль.',
    'В конце: одна цель в «Eesmärgid» (например, «Mustamäel / Mustamäele / Mustamäelt») — уйдёт в Harjuta.',
  ],
};

// ---- the teacher page (Russian for the teacher; on the teacher's view and print only) ---------------------------------
const TEACHER_PAGE = {
  goal: 'Выбор жилья под свои условия: три источника, расчёт, пересмотр решения после новости, аргументация сравнениями. Выбор идёт в урок 3.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: станция 2 (выбор) → станция 5: защита → обмен A/B (новость) → новое решение. Расчёт, Märka и анализ — дома.',
  hook: 'Без подсказки: «Какие три условия ты записал в уроке 1?» Ученик называет их по памяти (если урока 1 не было — открывает «Kui tundi 1 ei olnud»). Не помогайте 1 минуту. Затем: «Kas jääd sama linnaosa juurde?» — после объявлений: «Milline pakkumine ei vasta sinu tingimustele?»',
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
  'b1v7-001': {
    title: 'Ma kolin Tallinnasse',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Kaks linnaosa, kaks häälsõnumit ja sinu esimesed soovid.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Küsi paarilise tingimusi, soovita linnaosa ja vali oma.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Sinu kolm tingimust ja kiri Kadrile.' },
    },
    canDo: 'Ma kirjeldan oma tingimusi uue kodu jaoks, küsin teiste tingimuste kohta, soovitan linnaosa ja kasutan kus-, kuhu- ja kust-vorme.',
    teacherPage: TEACHER_PAGE_1,
    discover: [
      photo1('001_d_hero', 'hero.webp', 'Avatud kohver, kokkupandud riided, seljakott ja nimekiri põrandal akna all.', 'Septembris kolid Tallinnasse.', '4:3', 'half'),
      stage(block('001_d_situ', 'text', 'white', '', {
        heading: 'Uus linn, uus kodu',
        text: 'Septembris algab sinu keelekursus Tallinna kesklinnas, hommikuti kell 9–12. Pärastlõunal õpid kodus ja teed veebis tööd: kuus teenid umbes **900 eurot**. Kolimiseks on sul **1 500 eurot**. Kus elada?',
      }, 'half'), 1, 7, 'Alusta'),
      firstThought,
      stage(districtMap, 2, 15, 'Avasta'),
      mariChat,
      kesklinn,
      mustamae,
      arturChat,
      whoHelp,
      whoFits,
      stage(notice1, 3, 8, 'Märka'),
      rule1,
      mine1,
    ],
    practice: [
      stage(questions1, 4, 12, 'Harjuta'),
      qHelp1,
      interview,
      partner,
      advise,
      myFirst,
      momTwist,
      myDistrict,
      analyse1,
      oleg,
      olegTalk,
      conditions,
      criteria1,
    ],
    transfer: [
      kadriFirst,
      kadriHelp,
      mariVoice,
      vocab1,
      harjuta1,
    ],
  },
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
