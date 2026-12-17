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
import { finishV7 } from './finish.js';

const ART = '/textbook-art/b1v7/b1v7-002';
const AUDIO = '/audio/b1v7-002';
// the task's purpose for the teacher page only (V7: the learner reads the situation, not the method)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
const block = (id, type, tone, goal, data, width = 'full') => ({ id, type, width, span: width === 'full' ? 12 : 6, tone, goal, data });

// a V7 stage: the station of the teacher page (its number and minutes) and the stage's name before the block's title
const TITLE_FIELD = { text: 'heading' };
// the decision travels on paper (Astra 2026-12-17): a carry strip at the end of „Otsusta”; the next lesson starts from
// memory and then compares with this strip. A learner who missed the lesson takes the marked example in „Mul jäi eelmine
// tund vahele”.
const carry = (lesson, next, hint = '') => purpose(B.planning(`${lesson}_p_carry`, 'Minu otsus → järgmine tund.',
  `Kirjuta lühidalt ja hoia alles. ${hint ? `${hint} ` : ''}${next} alguses meenutad seda peast ja võrdled selle reaga.`,
  ['Minu otsus', 'Arv või aeg', 'Kokkulepe', 'Mis jäi lahtiseks?'], 1),
  'Otsus liigub paberil järgmisse tundi: alguses meenutab õpilane seda peast ja võrdleb siis kirjaga.');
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
    facts: [{ label: 'Tube', value: '1' }, { label: 'Pind', value: '31 m²' }, { label: 'Korrus', value: '3/5' }, { label: 'Vaba alates', value: '1. septembrist' }],
    tags: ['Mööbliga', 'Lemmikloomad: ei', 'Akna all tramm'],
    text: 'Remonditud korter vanas majas. Suured aknad ja kõrged laed. Akna all sõidab tramm, poed ja kohvikud on kohe kõrval.',
    contact: 'Omanik Liis', posted: '2 päeva tagasi', file: 'a.webp',
    alt: 'Valgusküllane ühetoaline korter, suur aken tänava poole, all sõidab tramm.',
  },
  {
    id: 'B', rent: 390, extra: 120, deposit: 390, minutes: 30, mode: 'bus',
    title: '2-toaline korter Mustamäel', address: 'Mustamäe, Ehitajate tee',
    facts: [{ label: 'Tube', value: '2' }, { label: 'Pind', value: '46 m²' }, { label: 'Korrus', value: '4/9, lift' }, { label: 'Vaba alates', value: '1. septembrist' }],
    tags: ['Rõduga', 'Lemmikloomad: lubatud', 'Mööbliga'],
    text: 'Soe ja valge korter rohelises kvartalis. Akna all kased, lähedal pood ja park. Bussipeatus on 3 minuti kaugusel.',
    contact: 'Omanik Margus', posted: 'eile', file: 'b.webp',
    alt: 'Hele elutuba paneelmajas, akna taga kased ja naabermaja.',
  },
  {
    id: 'C', rent: 300, extra: 80, deposit: 300, minutes: 25, mode: 'bus',
    title: 'Tuba ühiskorteris', address: 'Mustamäe, Sõpruse puiestee',
    facts: [{ label: 'Tuba', value: '14 m²' }, { label: 'Korrus', value: '2/5' }, { label: 'Elanikke', value: '3' }, { label: 'Vaba alates', value: '25. augustist' }],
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
  tag: 'Väljamõeldud kuulutused',
  items: OFFERS.map((o) => ({
    id: o.id, photo: { src: `${ART}/${o.file}`, alt: o.alt }, price: o.rent, priceUnit: '€ / kuus', title: o.title, address: `Tallinn, ${o.address}`,
    facts: o.facts, costs: [{ label: 'Kõrvalkulud', value: `~${o.extra} € kuus` }, { label: 'Tagatisraha', value: `${o.deposit} € (üks kord)` }, { label: 'Vahendustasu', value: 'puudub' }],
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
    { from: 'kadri', text: '', time: '18:05', audio: { src: `${AUDIO}/kadri-1.mp3`, seconds: 20 }, transcript: KADRI_1 },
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
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Siis küsib B: „Kas see muudab sinu valikut?” Kinnitage või muutke koos oma ühist valikut. Kui õpid üksi, kuula nüüd Kadri häälsõnumit lehelt „Kodus”, pane uudis kirja ja jätka 5. ülesandega.',
}), 'Один на один: ученик — A, вы — B (Кадри); новость — только в ответ на вопросы.'), 'Infolünk: uus fakt tuleb paariliselt küsimise kaudu, mitte nupuvajutusega.');

const twist = block('002_p_twist', 'twist', 'white', 'g_read', {
  title: 'Kontrolli: Kadri häälsõnum.',
  lockText: 'Kuula ja võrdle oma märkmetega tunnist. Õppisid üksi? Siis kuula seda sõnumit, kui jõuad lehe „Otsusta” 4. ülesandeni.',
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
    { id: 'C', label: 'Keelekursus', x: 52, y: 30, kind: 'target' },
    { id: 'K', label: 'Kesklinn', x: 86, y: 30, kind: 'home' },
    { id: 'M', label: 'Mustamäe', x: 10, y: 48, kind: 'home' },
  ],
  routes: [
    { from: 'K', to: 'C', minutes: 10, mode: 'walk' },
    { from: 'M', to: 'C', minutes: 28, mode: 'bus', note: 'buss, otse' },
  ],
}, 'full');
// on paper the photos, both voice messages, task 2 and its help share one page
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
const goal1 = block('001_d_goal', 'text', 'white', '', {
  heading: 'Kaks linnaosa, kaks inimest',
  text: 'Mari ja Artur on sinu kursusekaaslased, nemad otsivad ka kodu. Aita neil valida elukoht. Kas sama linnaosa võiks sobida mõlemale? Vaata kõigepealt linnaosi, siis kuula kahte häälsõnumit.',
});

const whoFits = purpose(teach({ ...B.planning('001_d_who', 'Kellele mis sobib?',
  'Arutage paaris või õpetajaga: kellele mis sobib ja miks? Mõlemale võib sobida sama linnaosa. Siis kirjuta tabelisse.', ['Mari: …, sest …', 'Artur: …, sest …', 'Mida küsiksid veel Marilt või Arturilt?'], 1), width: 'half', span: 6 }, 'Один на один: обсуждаете вы с учеником. Mustamäe может подойти обоим; принимайте обоснованное условное решение («kui Mari jõuab töölt kiiresti…»).'),
  'Õpilane seob kuuldud soovid kaardi ja fotode faktidega — see on tema enda valiku proov.');
const whoHelp = block('001_d_whohelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.', printSteps: true,
  steps: ['Kuula uuesti: mida Mari pärast tööd soovib? Mis Arturit ei sega?', 'Vaata fotode allkirju: aeg kursusele, hind, vaikne või lärmakas?', 'Alusta nii: „Marile sobib …, sest seal on …”'],
}, 'half');
const notice1 = block('001_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Kus** sa elad? — Ma elan Mustamäe**l**. / kesklinna**s**',
    '2) **Kuhu** sa kolid? — Ma kolin Mustamäe**le**. / kesklinn**a**',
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

const firstThought = purpose(teach(B.planning('001_d_first', 'Esimene mõte.',
  'Mis on sulle uues kodus kõige tähtsam? Kirjuta kolm sõna. Siis ütle paarilisele, mis on kõige tähtsam ja miks.', ['1', '2', '3'], 1), 'Один на один: ученик говорит вам; вы отвечаете, что важно вам, — без подсказок.'),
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
// the districts' facts on the practice sheet too: the advice is made with them in front of the learner
const myMoney1 = block('001_p_money', 'text', 'white', '', { heading: 'Sinu raha', text: 'Kolimiseks 1 500 € · teenid umbes 900 € kuus.' });
const shortKesklinn = block('001_p_kesklinn', 'text', 'white', '', { heading: 'Kesklinn', text: '10 min jalgsi · 480–520 € kuus · õhtul lärmakas' }, 'half');
const shortMustamae = block('001_p_mustamae', 'text', 'white', '', { heading: 'Mustamäe', text: '28 min bussiga · 390–420 €, tuba 300 € · vaikne' }, 'half');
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
  reasonPrompt: 'Kirjuta 2–3 lauset: miks see linnaosa ja mitu eurot jätad alles (esimene makse = üür + tagatisraha; tagatisraha ≈ üks kuu üür).',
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
  short: 'Если 45 минут: станция 2 (Мари/Артур) → станция 5: интервью → совет партнёру → новость → свой район. Märka, Артур и анализ — дома; спросите «Millal sa pärast vahetust õpid? Kas saad jootrahaga kindlalt arvestada?»',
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

// ==== LESSON 3 „Vestlus üürileandjaga” — the call to the owner of the flat chosen in lesson 2 ===========================
// Input: „Minu valik: korter” and the three questions from lesson 2. The owner's closed card (teacher / partner B):
// the flat is free only on 15 September, the deposit can be paid in two parts if asked, internet 15 € (A, B; in C it is
// included), one change the owner accepts and one he refuses. Output → lesson 4: the written confirmation of the terms.
const ART3 = '/textbook-art/b1v7/b1v7-003';
const AUDIO3 = '/audio/b1v7-003';
const photo3 = (id, file, alt, caption, aspect = '3:2', width = 'full') => block(id, 'image', 'white', '', { img: { src: `${ART3}/${file}` }, alt, caption, aspect, bubble: '' }, width);
const MARI_3 = 'Tere! Ma just helistasin ühele omanikule. Ma olin väga viisakas! Ma ütlesin: „Ma sooviksin tuba vaadata. Kas te saaksite öelda, kas kõrvalkulud on hinnas? Ja kas oleks võimalik maksta tagatisraha kahes osas?” Ta ütles, et kahes osas on võimalik. Aga ainult sellepärast, et ma küsisin!';
const OWNER = {
  A: 'Tere, siin Liis, korter A. Kahjuks vabaneb korter alles viieteistkümnendal septembril. Kui te väga palute, võite kolida kümnendal. Internet ei ole hinnas, see maksab viisteist eurot kuus. Tagatisraha võib maksta kahes osas. Uued kardinad panen hea meelega, aga lemmikloomad ei ole lubatud.',
  B: 'Tere, Margus siin, korter B. Korter on vaba alles viieteistkümnendast septembrist. Kui maksate kogu tagatisraha korraga, võite kolida esimesel. Internet maksab viisteist eurot kuus. Remont? Jah, oktoobris algab fassaadi remont. Remondi ajal võin üüri kolmkümmend eurot alla teha. Kui kolite sisse viieteistkümnendal, võite maksta tagatisraha kahes osas. Võin teile anda ka lisavõtme.',
  C: 'Tere, Helen siin, tuba C. Tuba vabaneb alles viieteistkümnendal septembril, sest üks elanik jääb kauemaks. Internet on hinnas. Tagatisraha võib maksta kahes osas. Oma riiul külmkapis on võimalik, aga külalised pärast kella kümmet õhtul ei ole lubatud.',
};
const recall3 = purpose(B.planning('003_d_recall', 'Minu valik ja küsimused.',
  'Millise korteri valisid tunnis 2 ja millised kolm küsimust omanikule kirjutasid? Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.', ['Minu korter (A, B või C)', 'Küsimus 1', 'Küsimus 2', 'Küsimus 3'], 1),
  'Tunni 2 otsus ja küsimused on kogu kõne sisend.');
const noLesson2 = block('003_d_nolesson', 'hints', 'white', '', {
  title: 'Mul jäi eelmine tund vahele (tund 2).', printSteps: true,
  steps: ['Võta korter B (Mustamäe, 390 € + ~120 € kõrvalkulud) ja küsimused: 1) Millal saab sisse kolida? 2) Kas internet on hinnas? 3) Kas remont segab?'],
});
const myAd = block('003_d_myad', 'hints', 'white', '', {
  title: 'Minu kuulutus (tund 2).', printSteps: true,
  steps: ['A · Kesklinn: üür 480 €, kõrvalkulud ~100 €, tagatisraha 480 €. B · Mustamäe: üür 390 €, kõrvalkulud ~120 €, tagatisraha 390 €. C · tuba Mustamäel: üür 300 €, kõrvalkulud ~80 €, tagatisraha 300 €. Kuhu sa kolid? Kus sa seni elad?'],
});
const mariCall = block('003_d_mari', 'chat', 'white', 'g_read', {
  title: 'Mari helistas omanikule.', app: 'Sõnumid', me: 'me',
  listenFor: 'Mida Mari soovis? Milliseid viisakaid küsimusi kuuled? Mida ta sai, sest ta küsis?',
  people: [{ id: 'x', name: 'Mari', initials: 'M' }],
  messages: [{ from: 'x', text: '', time: '17:12', audio: { src: `${AUDIO3}/mari-3.mp3`, seconds: 22 }, transcript: MARI_3 }],
}, 'half');
const notice3 = block('003_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) **Andke** mulle teine võti.',
    '2) **Kas te saaksite** mulle teise võtme anda?',
    '3) **Kas oleks võimalik** saada teine võti? · **Ma sooviksin** teist võtit.',
    'Millised palved sobivad vestluseks võõra korteriomanikuga? Mis on ühist vormidel „saaksite”, „oleks” ja „sooviksin”?',
  ].join('\n'),
}, 'half');
const rule3 = block('003_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'Viisakas palve: tegusõna + **-ks-**: saa**ks**ite, soovi**ks**in, ole**ks** (oleks võimalik).',
    'Mudel: **Kas te saaksite …?** + da-tegevusnimi (anda, öelda) · **Kas oleks võimalik …?** + da-tegevusnimi · **Ma sooviksin …**',
    'Vene keeles: *не могли бы вы … · можно ли было бы … · я хотел(а) бы …*',
  ],
}, 'half');
const mine3 = purpose(B.planning('003_d_mine', 'Minu viisakad küsimused.', 'Kirjuta oma kolm küsimust tunnist 2 viisakalt ümber: kasuta kõiki kolme mustrit.', ['Kas te saaksite …?', 'Kas oleks võimalik …?', 'Ma sooviksin …'], 1),
  'Õpilane muudab oma küsimused kõneks valmis.');
const keysPhoto = photo3('003_d_keys', 'keys.webp', 'Ukseavas annab üks käsi teisele kaks võtit; esikus on kolimiskast.', 'Kõne eesmärk: kuupäev, kogu hind ja üks muudatus — siis saad võtmed.', '4:3', 'half');

const plan3 = purpose(teach(B.planning('003_p_plan', 'Kõne plaan.',
  'Mida pead kõnest teada saama? Kirjuta iga eesmärgi juurde üks viisakas küsimus.',
  ['Kolimise kuupäev', 'Kogu hind kuus (üür + kõrvalkulud + internet)', 'Tagatisraha: kuidas maksan?', 'Üks muudatus, mida palun'], 1),
'Один на один: проверьте, что у ученика 4 цели; не подсказывайте, что дата сдвинется.'), 'Õpilane teab enne kõnet, mida ta peab kokku leppima.');
const plan3Help = block('003_p_planhelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Mõtle tunnile 2: mida kuulutuses ei olnud? Internet, kuupäev, remont, naabrid.', 'Muudatus: lisavõti, kardinad, riiul, lemmikloom, allahindlus.', '„Kas oleks võimalik kolida varem, näiteks …?”'],
});
const call = stage(purpose(teach(block('003_p_call', 'infogap', 'white', 'g_use', {
  title: 'Kõne omanikule.',
  instruction: 'Õpetaja annab ühele teist omaniku kaardi B. Ära näita oma kaarti paarilisele. Individuaaltunnis oled sina üürnik ja õpetaja on omanik. Siis vahetage rollid.',
  roleA: 'Sa oled üürnik. Helista oma valitud korteri omanikule. Lepi kokku **kuupäev**, saa teada **kogu hind kuus** ja palu **üht muudatust**. Kasuta oma plaani ja viisakaid küsimusi. Kirjuta kokkulepe üles.',
  roleB: 'Sa oled omanik. Küsi alguses: „Millist korterit te mõtlete — A, B või C?” Ütle kohe: korter vabaneb **alles 15. septembril**. Muud ütle **ainult siis, kui küsitakse**.\n\n**A · Liis:** kui palutakse, võib kolida 10. septembril. Internet ei ole hinnas: 15 € kuus. Tagatisraha kahes osas — jah. Uued kardinad — jah. Lemmikloom — ei.\n\n**B · Margus:** 1. septembril võib kolida, kui kogu tagatisraha makstakse korraga. Internet 15 € kuus. Tagatisraha kahes osas — jah, aga siis 15. septembril. Remont: fassaadi remont oktoobrist; remondi ajaks −30 € üürist, kui küsitakse. Lisavõti — jah.\n\n**C · Helen:** varem ei saa. Internet on hinnas. Tagatisraha kahes osas — jah. Oma riiul külmkapis — jah. Külalised pärast kella 22 — ei.',
  foundPrompt: 'Üürnik: mis te kokku leppisite? (kuupäev, hind kuus, tagatisraha, muudatus)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Pärast vahetage rollid. Kui õpid üksi, kuula omaniku häälsõnumit lehelt „Kodus” ja kirjuta vastused siia.',
}), 'Один на один: ученик — арендатор, вы — хозяин его квартиры по карточке B (в ключе). Сначала скажите только дату 15.09; остальное — лишь в ответ на вопросы.'),
'Infolünk: omaniku tingimused selguvad ainult viisakalt küsides; kokkulepe on tunni 4 sisend.'), 5, 30, 'Kasuta', 'negotiate');
const total3 = purpose(B.planning('003_p_total', 'Kogu hind kuus.', 'Arvuta oma korteri hind kuus pärast kõnet: üür + kõrvalkulud + internet (kui see ei ole hinnas).', ['Üür', 'Kõrvalkulud', 'Internet', 'Kokku kuus'], 1),
  'Õpilane arvutab uue info põhjal: see summa läheb tunni 4 eelarvesse.');
const analyse3 = stage(purpose(block('003_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb kinnitus on parem?',
  instruction: 'Sinu sõber broneeris spordiklubis trenni. Loe kaks kinnitust. Kumba saab hiljem kontrollida?',
  options: [
    { id: '1', label: '„Tere! Sain aru, et kõik on korras. Näeme! Aitäh!”' },
    { id: '2', label: '„Tere! Kinnitan meie kokkuleppe: trenn on teisipäeviti kell 18, hind 35 € kuus, esimene kord tasuta. Palun kirjutage, kui midagi on valesti. Aitäh!”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis on heas kinnituses olemas? Mida pead oma kinnituses kindlasti nimetama?',
  minWords: 15,
  carry: '',
}), 'Õpilane näeb, mis teeb kinnituse kontrollitavaks (kuupäev, summa, tingimus, palve vastata) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const FIX = 'Sa elad oma uues kodus nädal aega. Pesumasin läks katki ja köögis tilgub kraan. Sul on homme kell 10–12 kursus.';
const fix = block('003_p_fix', 'text', 'white', '', { heading: 'Uus olukord: midagi läks katki', text: FIX }, 'half');
const fixTalk = purpose({ ...B.speaking('003_p_fix_talk', 'Helista omanikule.',
  'Räägi 2 minutit, ilma paberita: kirjelda probleemi, palu viisakalt parandada ja lepi kokku aeg, mis sulle sobib.',
  ['Mis on katki?', 'Mida palud?', 'Millal sobib?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: sama keel (viisakas palve, kokkulepe), uus probleem, ilma tugedeta.');
const criteria3 = purpose(block('003_p_criteria', 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: [
    { name: 'Kokkulepe', d0: 'Kokkulepet ei ole.', d1: 'Leppisime kokku osa (näiteks ainult kuupäev).', d2: 'Kuupäev, kogu hind kuus ja üks muudatus on kokku lepitud ja kirja pandud.' },
    { name: 'Uus info', d0: 'Ma ei reageerinud uuele kuupäevale.', d1: 'Märkasin uut kuupäeva, aga ei otsinud lahendust.', d2: 'Pakkusin lahenduse (varem kolida, maksta teisiti) ja põhjendasin.' },
    { name: 'Suhtlus', d0: 'Ei küsinud.', d1: 'Küsisin plaani järgi, aga ei täpsustanud.', d2: 'Küsisin täpsustavaid küsimusi ja kasutasin omaniku vastust oma ettepanekus.' },
    { name: 'Keel', d0: 'Viisakaid vorme ei ole.', d1: 'Üks viisakas vorm on õige.', d2: 'Kasutan viisakalt „Kas te saaksite …?”, „Kas oleks võimalik …?”, „Ma sooviksin …”.' },
  ],
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');

// sheet 3: the owners' voice answers (solo route + check), the written confirmation (→ lesson 4), Kadri asks
const owners = block('003_t_owners', 'chat', 'white', 'g_read', {
  title: 'Omanikud vastasid.', app: 'Sõnumid', me: 'me',
  listenFor: 'Enne kuulamist: kirjuta tunni kokkuleppe juurde ✓, mida sa ise välja selgitasid. Kuula ainult oma korteri omanikku. Mis jäi sul tunnis küsimata?',
  people: [{ id: 'A', name: 'Liis (A)', initials: 'L' }, { id: 'B', name: 'Margus (B)', initials: 'M' }, { id: 'C', name: 'Helen (C)', initials: 'H' }],
  messages: [
    { from: 'A', text: 'Liis (korter A):', time: '19:01', audio: { src: `${AUDIO3}/liis.mp3`, seconds: 23 }, transcript: OWNER.A },
    { from: 'B', text: 'Margus (korter B):', time: '19:03', audio: { src: `${AUDIO3}/margus.mp3`, seconds: 28 }, transcript: OWNER.B },
    { from: 'C', text: 'Helen (tuba C):', time: '19:05', audio: { src: `${AUDIO3}/helen.mp3`, seconds: 20 }, transcript: OWNER.C },
  ],
});
const confirm3 = purpose(teach(B.writing('003_t_confirm', 'Kirjalik kinnitus omanikule.',
  'Kirjuta omanikule kinnitus 5–8 lausega: kolimise kuupäev, kogu hind kuus, kuidas maksad tagatisraha, kokkulepitud muudatus. Mida sa ei teadnud, seda küsi kirjas. Lõpus palu vastata, kui midagi on valesti.',
  [5, 8], ['kinnitan', 'kuupäev', 'kuus', 'tagatisraha', 'palun'], 3), 'Один на один: проверьте 4 пункта договорённости; если ученик не спросил про интернет — отметьте: в начале урока 4 придёт уточнение.'),
'Kinnitus on tunni 4 eelarve sisend.');
const kadri3 = purpose(block('003_t_kadri', 'chat', 'white', 'g_use', {
  title: 'Kadri küsib.', app: 'Sõnumid', me: 'me',
  people: [{ id: 'kadri', name: 'Kadri', initials: 'K' }],
  messages: [{ from: 'kadri', text: 'Noh, kuidas kõne läks? Kas said korteri? 😊', time: '21:30' }],
  replyPrompt: 'Vasta Kadrile 30–50 sõnaga: mis läks hästi, mis oli üllatus ja mida sa nüüd teed.',
  minWords: 30,
}), 'Lühike kokkuvõte sõbrale: sama sisu teises registris (sõbralik, mitte ametlik).');
const harjuta3 = block('003_t_harjuta', 'tip', 'white', '', {
  title: 'Harjuta 10 minutit.',
  text: 'Ava „Harjuta”: tänased sõnad ja viisakas palve (saaksite, sooviksin, oleks võimalik). Harjutus kordab ainult seda, mida tunnis tegid.',
});
const vocab3 = block('003_t_vocab', 'vocab', 'cream', 'g_vocab', {
  title: 'Tunni sõnad. Kordamiseks: tagatisraha, kõrvalkulud, üür.',
  words: 'omanik, üürnik, kokkulepe, kinnitama, vabanema, kahes osas, hinnas, muudatus, lubama, katki, parandama, sobima',
  columns: '2', review: ['tagatisraha', 'kõrvalkulud', 'üür'],
}, 'half');

const TEACHER_PAGE_3 = {
  goal: 'Телефонный разговор с хозяином своей квартиры: дата, полная цена в месяц, одна просьба; вежливые формы -ks-; письменное подтверждение для урока 4.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → станция 5 (звонок по карточке B, смена ролей) → «Kogu hind kuus». Märka и подтверждение — дома.',
  hook: 'Без подсказки: «Millise korteri valisid ja miks?» Ученик пишет по памяти выбор и три вопроса из урока 2. Если вопросы Кадри остались без ответа — добавьте их сюда.',
  plan: [
    '0–7: Meenuta — выбор квартиры и три вопроса по памяти (если урока 2 не было — «Mul jäi eelmine tund vahele (tund 2)»).',
    '7–22: Avasta — голосовое Мари (задание «Kuula ja leia» до прослушивания): как она вежливо спросила и что получила, потому что спросила; фото ключей — цель звонка.',
    '22–30: Märka — «Andke» vs «Kas te saaksite / Kas oleks võimalik / Ma sooviksin»: ученик сам называет разницу и общее -ks-; правило и русский — по кнопке; свои три вопроса вежливо.',
    '30–42: Harjuta — план звонка: 4 цели и вежливый вопрос к каждой.',
    '42–72: Kasuta — звонок: у одного карточка B (хозяин нужной квартиры, ключ ниже), A договаривается; смена ролей → «Kogu hind kuus».',
    '72–80: Analüüsi — какое подтверждение можно проверить (дата, сумма, условие, просьба ответить) — на теме спортклуба.',
    '80–90: Kontrolli — «Midagi läks katki»: звонок 2 минуты без бумаги → самооценка. Дом: голос хозяина (проверка), подтверждение, ответ Кадри.',
  ],
  sources: 'Все хозяева: квартира свободна только 15.09 (в объявлениях было 1.09 / C 25.08) — это неожиданность, ученик ищет решение. A (Liis): 10.09, если попросить; интернет 15 €; залог в 2 частях — да; шторы — да; животные — нет. Итого в месяц 480 + 100 + 15 = 595 €. B (Margus): 1.09, если весь залог сразу (тогда не в 2 частях — компромисс); интернет 15 €; ремонт фасада с октября, −30 € к аренде на время ремонта, если спросить; ключ — да. Итого 390 + 120 + 15 = 525 € (495 € в ремонт). C (Helen): раньше нельзя; интернет в цене; залог в 2 частях — да; полка в холодильнике — да; гости после 22 — нет. Итого 300 + 80 = 380 €. Хорошо: ученик нашёл решение по дате и узнал полную цену; что не спросил — хозяин не говорит.',
  groups: 'Пара: A — арендатор, B получает карточку хозяина квартиры, выбранной A (карточка — в ключе, вырежьте/покажите). Потом смена ролей с выбором второго. Один на один: вы — хозяин. Группа 3–4: один хозяин, два арендатора с разными квартирами, наблюдатель отмечает вежливые формы.',
  errors: [
    '«Kas te saate anda …?» — правильно, но «Kas te saaksite anda …?» (+ da-инфинитив) звучит мягче с незнакомым хозяином.',
    '«Ma sooviksin vaatama» — после sooviksin: da-инфинитив или объект: soovin vaadata / sooviksin teist võtit.',
    '«Kas oleks võimalik ma kolin varem?» — Kas oleks võimalik kolida varem?',
    'Подтверждение без суммы или даты — просите «Mis kuupäeval? Kui palju kokku?»',
  ],
  notes: [
    'Голосовое Мари (текст): «' + MARI_3 + '»',
    'Карточка B (хозяева) — в ключе у задания «Kõne omanikule». Тексты голосовых хозяев (лист 3): A — «' + OWNER.A + '» B — «' + OWNER.B + '» C — «' + OWNER.C + '»',
    'В начале урока 4 хозяин подтверждает договорённость: A/B «Kinnitan meie kokkulepet. Internet maksab 15 € kuus.», C «Internet on üüri sees.»',
    'Оценка 0/1/2 + «pole andmeid»: Kokkulepe · Uus info · Suhtlus · Keel. «pole andmeid» — если этого в уроке не было, это не ноль.',
    'В конце: одна цель в «Eesmärgid» (например, «Kas te saaksite …?») — уйдёт в Harjuta.',
  ],
};

// ==== LESSON 4 „Minu esimene eelarve” — the month after moving in: income 900 €, the agreed price from lesson 3 ========
// Input: the confirmation of lesson 3 (price per month). Fixed costs of the standard: food 220, phone 20, other 50,
// internet 15 € (A, B; in C included). The twist: income drops to 820 €. The exchange: two different saving cards.
// Output → lesson 5: how much the learner must earn on top to keep the reserve he wants.
const ART4 = '/textbook-art/b1v7/b1v7-004';
const AUDIO4 = '/audio/b1v7-004';
const photo4 = (id, file, alt, caption, aspect = '3:2', width = 'full') => block(id, 'image', 'white', '', { img: { src: `${ART4}/${file}` }, alt, caption, aspect, bubble: '' }, width);
const INCOME = 900;
const LOW = 820;
const FIXED = [['Toit', 220], ['Mobiilside', 20], ['Muu (riided, hügieen, …)', 50]];
const HOUSING = OFFERS.map((o) => ({ id: o.id, rent: o.rent, extra: o.extra, net: o.id === 'C' ? 0 : 15 }));
const spent = (h) => h.rent + h.extra + h.net + FIXED.reduce((a, [, v]) => a + v, 0);
const KADRI_4 = 'Tere! Kuulsin, et sa teed eelarvet. Tubli! Mina kulutasin esimesel kuul liiga palju kohvikutes. Siis hakkasin kodus süüa tegema ja raha jäi alles. Aga ära loobu kõigest, mis sulle rõõmu teeb! Üks väike rõõm kuus peab jääma.';
const recall4 = purpose(B.planning('004_d_recall', 'Minu kokkulepe.',
  'Kõigepealt peast, siis võrdle oma kinnitusega (tund 3) ja ribaga „Minu otsus”: korter, üür, kõrvalkulud, internet ja remondi allahindlus.', ['Korter', 'Üür', 'Kõrvalkulud', 'Internet (hinnas / … € kuus)', 'Kas said remondi ajaks allahindlust? Kui palju?'], 1),
  'Tunni 3 kokkulepe on eelarve sisend.');
const missed4 = block('004_d_nolesson', 'hints', 'white', '', {
  title: 'Mul jäi eelmine tund vahele (tund 3).', printSteps: true,
  steps: ['Näide: korter B (Mustamäe), üür 390 €, kõrvalkulud 120 €, internet 15 € kuus. Remondi ajal (oktoober) on üür 30 € väiksem.'],
}, 'half');
const ownerNote = block('004_d_owner', 'chat', 'white', 'g_read', {
  title: 'Omanik kirjutab.', app: 'Sõnumid', me: 'me',
  people: [{ id: 'o', name: 'Omanik (A või B)', initials: 'O' }, { id: 'c', name: 'Omanik (C)', initials: 'C' }],
  messages: [
    { from: 'o', text: 'Tere! Kinnitan meie kokkulepet. Internet maksab 15 € kuus.', time: '09:14' },
    { from: 'c', text: 'Tere! Kinnitan: internet on üüri sees.', time: '09:20' },
  ],
}, 'half');
const budgetPhoto = photo4('004_d_hero', 'budget.webp', 'Köögilaual tšekid, kalkulaator, telefon pangarakendusega ja vihik tabeliga.', 'Esimene kuu uues kodus. Sissetulek: 900 € kuus.', '4:3', 'half');
const kadriTips = block('004_d_kadri', 'chat', 'white', 'g_read', {
  title: 'Kadri saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Mille peale kulutas Kadri liiga palju? Mida ta muutis? Millest ei tohi tema arvates loobuda?',
  people: [{ id: 'kadri', name: 'Kadri', initials: 'K' }],
  messages: [{ from: 'kadri', text: '', time: '20:10', audio: { src: `${AUDIO4}/kadri-4.mp3`, seconds: 16 }, transcript: KADRI_4 }],
}, 'half');
const lunchPhoto = photo4('004_d_lunch', 'lunchbox.webp', 'Kaks karpi kodus tehtud toiduga, veepudel, seljakott ja sõidukaart.', 'Kadri nõuanne: kodus tehtud lõuna.', '4:3', 'half');
const notice4 = block('004_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma **kulutan** toidu**le** 220 eurot.',
    '2) Mulle **jääb alles** 15 eurot. · 900 euro**st** ei **piisa**.',
    '3) Ma **loobun** kohviku**st**.',
    'Mis käändes on „toidule”, „eurost” ja „kohvikust”? Millise tegusõnaga iga sõna seostub? Kellele jääb alles?',
  ].join('\n'),
}, 'half');
const rule4 = block('004_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    'kulutama **millele?** -le: toidule, üürile · loobuma **millest?** -st: kohvikust, spordiklubist · piisama **millest?** -st: 900 eurost ei piisa.',
    'alles jääma **kellele?** -le: **mulle** jääb alles 15 €, Marile jääb alles 50 €.',
    'Vene keeles: *тратить на · отказаться от · хватать · оставаться (у меня остаётся)*',
  ],
}, 'half');
const mine4 = purpose(B.planning('004_d_mine', 'Minu laused.', 'Kirjuta oma kuu kohta kolm lauset: kulutama, alles jääma, loobuma.', ['Ma kulutan …-le …', 'Mulle jääb alles …', 'Ma võiksin loobuda …-st'], 1),
  'Õpilane kasutab tegusõnu ja nende käändeid kohe oma raha kohta.');

const budgetCalc = purpose(block('004_p_budget', 'calc', 'blue', 'g_use', {
  title: 'Kuu eelarve.',
  instruction: `Sissetulek on ${INCOME} € kuus. Arvuta iga korteri kulud kokku ja raha, mis jääb kuu lõpus alles. Internet: A ja B 15 €, C-s hinnas.`,
  columns: HOUSING.map((h) => h.id),
  rows: [
    { label: 'Üür', values: HOUSING.map((h) => h.rent) },
    { label: 'Kõrvalkulud', values: HOUSING.map((h) => h.extra) },
    { label: 'Internet', values: HOUSING.map((h) => h.net) },
    ...FIXED.map(([label, v]) => ({ label, values: HOUSING.map(() => v) })),
  ],
  ask: [
    { key: 'spent', label: 'Kulud kokku', answers: HOUSING.map(spent) },
    { key: 'left', label: `Alles ${INCOME} eurost`, answers: HOUSING.map((h) => INCOME - spent(h)) },
  ],
  unit: '€',
}), 'Arvutus näitab, kas sissetulekust piisab: see on uudise ja otsuse alus.');
const budgetHelp = block('004_p_budgethelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Liida kõik kuu kulud kokku (6 rida).', `Alles = ${INCOME} − kulud kokku.`, `Näide: C — ${HOUSING[2].rent} + ${HOUSING[2].extra} + 0 + 220 + 20 + 50 = ${spent(HOUSING[2])} €.`],
});
const cut = stage(purpose(teach(block('004_p_cut', 'infogap', 'white', 'g_use', {
  title: 'Kuidas säästa? Kumbki teab kolme nippi.',
  instruction: 'Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti paarilisele. Individuaaltunnis on õpetaja B.',
  roleA: 'Sinu nipid (ütle neid paarilisele, kui ta küsib): **poe kliendikaart** −15 € kuus toidult · **lõuna kodus, mitte kohvikus** −40 € kuus toidult · **odavam mobiilipakett** −8 € kuus. Küsi paarilise nippe: **mis**, **kui palju**, **kellele sobib**? Kirjuta üles kõik nipid ja summad.',
  roleB: 'Sinu nipid (ütle neid ainult siis, kui küsitakse): **internet koos naabriga** −7 € kuus (ainult A ja B) · **raamatud raamatukogust** −10 € kuus muudest kuludest · **kasutatud riided ja mööbel** −20 € kuus muudest kuludest. Küsi ka paarilise nippe.',
  foundPrompt: 'Kõik nipid ja summad (enda ja paarilise omad):',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja kirjuta siia paarilise nipid. Kui õpid üksi, vaata nippe lehelt „Kodus”.',
}), 'Один на один: ученик — A, вы — B (карточка в ключе). Говорите свои приёмы только в ответ на вопросы.'),
'Infolünk: säästuvõimalused selguvad küsides; neid on vaja uudise järel.'), 5, 30, 'Kasuta', 'plan');
const lowTwist = block('004_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Klient kirjutas.',
  lockText: 'Ava alles pärast nippide vahetust.',
  from: 'Veebitöö klient',
  text: '„Tere! Järgmisest kuust on meil vähem tööd. Teie tasu on **820 €** kuus, mitte 900 €.” Kuidas su eelarve nüüd välja näeb?',
});
const plan4 = purpose(block('004_p_plan', 'decision', 'blue', 'g_use', {
  title: 'Minu plaan.',
  instruction: 'Uus sissetulek on ___ € kuus (vaata uudist). Kirjuta kõigepealt eraldi rida: „Oktoober: ___ € − minu tegelikud kulud = … €. Eesmärgini jääb puudu … €.” Internetti arvesta ainult üks kord. Millest loobud ja millest mitte?',
  options: [{ id: 'S', label: 'S · Säästan (nipid)' }, { id: 'T', label: 'T · Teenin lisaks (tund 5)' }, { id: 'K', label: 'K · Mõlemad' }, { id: 'J', label: 'J · Jätan plaani samaks' }],
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: kui palju jääb alles uuest sissetulekust, millised nipid valid (summad!), millest ei loobu ja miks. Kasuta „Kui …, siis …”.',
  minWords: 30,
  carry: 'eelarve',
  carryLabel: 'Minu eelarve → tund 5',
}), 'Õpilase plaan uue sissetuleku järgi salvestub: tunnis 5 otsib ta lisateenistust.');
const analyse4 = stage(purpose(block('004_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kummast selgitusest saab vanaema paremini aru?',
  instruction: 'Sinu sõber valis uue telefonipaketi ja selgitab seda oma vanaemale. Kumb selgitus on lihtsam ja selgem?',
  options: [
    { id: '1', label: '„Võtsin paketi, kus andmemaht on piiramatu, aga kõneminutid on tariifi järgi ja rändluse eest tuleb eraldi maksta.”' },
    { id: '2', label: '„Uus pakett on 8 eurot odavam. Internetti saan kasutada nii palju, kui tahan. Helistan vähe, nii et see sobib mulle.”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis teeb selgituse lihtsaks? Kirjuta oma eelarve kohta üks sama lihtne lause.',
  minWords: 15,
  carry: '',
}), 'Õpilane näeb, mis teeb selgituse lihtsaks (number, lühike lause, mida see minule tähendab) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const MARI_4 = 'Mari teenib haiglas 950 € kuus. Ta maksab toa eest 380 € ja kulutab toidule 250 €, muud kulud on 150 €. Ta tahab kolme kuu pärast osta jalgratta, mis maksab 450 €. Igal kuul läheb ta kaks korda kontserdile (25 € korraga).';
const mari4 = block('004_p_mari', 'text', 'white', '', { heading: 'Uus olukord: Mari raha', text: MARI_4 }, 'half');
const mari4Talk = purpose({ ...B.speaking('004_p_mari_talk', 'Nõusta Marit.',
  'Kas Mari saab jalgratta kolme kuuga osta? Mida ta peaks muutma? Räägi 2 minutit, ilma paberita, lihtsate sõnadega.',
  ['Kas raha piisab?', 'Millest ta võiks loobuda?', 'Millest mitte?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene, teised summad, ilma tabelita.');
const criteria4 = purpose(block('004_p_criteria', 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: [
    { name: 'Arvutus', d0: 'Eelarvet ei ole.', d1: 'Eelarve on, aga üks summa on vale.', d2: 'Kulud ja jääk on õiged nii 900 € kui ka uue summa juures.' },
    { name: 'Uus info', d0: 'Ma ei arvestanud väiksema sissetulekuga.', d1: 'Nimetasin uut summat, aga plaani ei muutnud.', d2: 'Muutsin plaani ja põhjendasin seda summadega.' },
    { name: 'Suhtlus', d0: 'Ei küsinud nippe.', d1: 'Küsisin nippe, aga ei täpsustanud summat.', d2: 'Küsisin täpsustavaid küsimusi ja põhjendasin, miks kasutan paarilise nippi või jätan selle kõrvale.' },
    { name: 'Keel', d0: 'kulutama / loobuma / piisama vormid puuduvad.', d1: 'Üks kuni kolm vormi neljast on õiged.', d2: 'Kasutan õigesti kulutama -le, loobuma -st, piisama -st, alles jääma kellele.' },
  ],
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');

const tipsHome = block('004_t_tips', 'hints', 'white', '', {
  title: 'Kõik kuus nippi (iseseisvaks õppimiseks ja kontrolliks).', printSteps: true,
  steps: ['Poe kliendikaart −15 € · lõuna kodus −40 € · odavam mobiilipakett −8 € · internet koos naabriga −7 € (A ja B) · raamatukogu −10 € · kasutatud riided ja mööbel −20 €.'],
});
const earn = purpose(B.planning('004_t_earn', 'Kui palju pean lisaks teenima?',
  'Mitu eurot tahad kuu lõpus alles jätta (näiteks ootamatuteks kuludeks)? Kui palju jääb sul 820 eurost alles pärast valitud nippe? Kui palju pead lisaks teenima?',
  ['Tahan alles jätta (€ kuus)', 'Jääb alles pärast nippe (€)', 'Pean lisaks teenima (€ kuus)'], 1),
  'Summa „pean lisaks teenima” on tunni 5 sisend: tööpakkumiste võrdlus.');
const parentsVoice = purpose({ ...B.speaking('004_t_voice', 'Häälsõnum emale.',
  'Enne: selgita minut aega sõbrale ilma tabelita — „Kas sul piisab rahast? Millise väikese rõõmu jätad Kadri soovitusel alles?” Siis: ema küsib: „Kuidas sa rahaga hakkama saad?” Salvesta 60–90-sekundiline vastus lihtsate sõnadega: palju kulutad, palju jääb alles, millest loobud ja mida teed edasi.',
  ['Palju kulutad?', 'Palju jääb alles?', 'Mida teed edasi?'], [60, 90], ['Ma kulutan …-le …', 'Mulle jääb alles …', 'Ma loobun …-st, aga …']) },
'Kodune ülekanne: sama eelarve, teine kuulaja — lihtne selgitus.');
const harjuta4 = block('004_t_harjuta', 'tip', 'white', '', {
  title: 'Harjuta 10 minutit.',
  text: 'Ava „Harjuta”: tänased sõnad ja kulutama -le, loobuma -st, piisama -st, mulle jääb alles. Harjutus kordab ainult seda, mida tunnis tegid.',
});
const vocab4 = block('004_t_vocab', 'vocab', 'cream', 'g_vocab', {
  title: 'Tunni sõnad. Kordamiseks: üür, kõrvalkulud, hinnas.',
  words: 'eelarve, sissetulek, kulu, jääk, piisama, alles jääma, loobuma, kulutama, säästma, lisateenistus, kliendikaart, tasu',
  columns: '2', review: ['üür', 'kõrvalkulud', 'hinnas'],
}, 'half');

const TEACHER_PAGE_4 = {
  goal: 'Первый бюджет по своей договорённости: расходы и остаток при 900 и 820 €, обмен способами экономии, простое объяснение; сколько надо доработать → урок 5.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → чтение двух объявлений → станция 4 (расчёт) → станция 5: обмен приёмами → новость 820 € → план. Märka и анализ — дома.',
  hook: 'Без подсказки: «Kui palju maksad kuus kokku oma korteri eest?» Ученик называет сумму по памяти, потом сверяет с подтверждением (урок 3) и полосой «Minu otsus». Сообщение хозяина подтверждает интернет (A/B 15 €, C — в аренде).',
  plan: [
    '0–7: Meenuta — договорённость из урока 3: аренда, коммунальные, интернет; сообщение хозяина про интернет 15 € (A/B).',
    '7–22: Avasta — фото бюджета, голосовое Кадри (задание до прослушивания): на что тратила, что изменила, от чего не отказываться.',
    '22–30: Märka — kulutama -le, piisama/loobuma -st, kellele jääb alles: ученик сам называет падеж; правило и русский — по кнопке; три свои фразы.',
    '30–42: Harjuta — бюджет на 900 € для A/B/C (ключ ниже).',
    '42–72: Kasuta — обмен приёмами экономии (карточки A/B, B — в ключе) → новость: доход 820 € → «Minu plaan» с суммами.',
    '72–80: Analüüsi — какое объяснение проще (на теме телефона) → своя простая фраза о бюджете.',
    '80–90: Kontrolli — Мари и велосипед, 2 минуты без бумаги → самооценка. Дом: сколько доработать (→ урок 5), голосовое маме.',
  ],
  sources: 'Расходы: A 480 + 100 + 15 + 220 + 20 + 50 = 885 € → остаток 15 €; B 390 + 120 + 15 + 290 = 815 € → 85 €; C 300 + 80 + 0 + 290 = 670 € → 230 €. При 820 € (до прочей экономии; интернет один раз): A −65 €, B +5 € или +35 € при согласованной скидке за ремонт (октябрь), C +150 €. Строка «Oktoober: 820 € − kulud = …» обязательна. Приёмы (вместе 100 €; интернет −7 только A/B): A нужно ≥ 65 €, чтобы выйти в ноль: например домашний обед + подержанные вещи + тариф = 68 € → остаётся 3 €, бесплатная «маленькая радость» сохраняется; сильный ответ — экономия + резерв через подработку (урок 5). B со скидкой 30 € на время ремонта (если договорился в уроке 3) при 820 € → 35 €; принимать с указанием месяца. B — почти ноль, нужен резерв. C — запас есть: сохранить план с аргументом после пересчёта = 2 по «Uus info»; мотивированный отказ от совета партнёра засчитывается в «Suhtlus». Мари: 950 − 380 − 250 − 150 − 50 (концерты) = 120 €/мес → за 3 месяца 360 €, до 450 € не хватает 90 € (30 €/мес): реальный выбор — один концерт в месяц (−25 €) и ещё 5 € экономии, или купить на месяц позже; сильный ответ называет, от чего отказаться, и считает.',
  groups: 'Пара: обмен приёмами по карточкам A/B → каждый пишет свой план. Один на один: ученик — A, вы — B. Группа 3–4: два с A, два с B, обмен по кругу.',
  errors: [
    '«Ma kulutan toitu 220» — kulutama millele?: toidule.',
    '«Ma loobun kohvik» — loobuma millest?: kohvikust.',
    '«Ma jääb alles 15» — kellele?: mulle jääb alles 15 eurot.',
    'Объяснение без чисел («raha on vähe») — просите сумму.',
  ],
  notes: [
    'Голосовое Кадри (текст): «' + KADRI_4 + '»',
    'Карточка B (приёмы) — в ключе у «Kuidas säästa?». Новость: «Järgmisest kuust on meil vähem tööd. Teie tasu on 820 € kuus, mitte 900 €.» — на бумаге прочитайте после обмена.',
    'Выход: «Pean lisaks teenima (€ kuus)» (лист 3) — вход урока 5. План сохраняется («Minu eelarve»).',
    'Оценка 0/1/2 + «pole andmeid»: Arvutus · Uus info · Suhtlus · Keel. «pole andmeid» — если этого в уроке не было, это не ноль.',
    'В конце: одна цель в «Eesmärgid» (например, «loobuma + -st») — уйдёт в Harjuta.',
  ],
};

// ==== LESSON 5 „Töö otsimine” — the extra income lesson 4 asked for; the module's final defence: home + work =========
// Input: „Pean lisaks teenima (€ kuus)” from lesson 4. Two offers: café 45 € × 4 = 180 €, library 18 € × 8 = 144 €.
// The twist: the course adds a Thursday seminar 17–19 — the library's Thursday shifts are lost (4 × 18 = 72 €).
// Output: the 2-minute defence of the whole plan (flat + budget + work); the partner changes one condition.
const ART5 = '/textbook-art/b1v7/b1v7-005';
const AUDIO5 = '/audio/b1v7-005';
const photo5 = (id, file, alt, caption, aspect = '3:2', width = 'full') => block(id, 'image', 'white', '', { img: { src: `${ART5}/${file}` }, alt, caption, aspect, bubble: '' }, width);
const JOBS = [
  { id: 'K', name: 'Kohvik', pay: 45, times: 4, hours: 6, when: 'laupäeviti 10–16' },
  { id: 'R', name: 'Raamatukogu', pay: 18, times: 8, hours: 3, when: 'teisipäeviti ja neljapäeviti 16–19' },
];
const ARTUR_5 = 'Tere! Kuulsin, et otsid tööd. Mina töötasin eelmisel aastal kohvikus. Raha oli hea ja jootraha ka, umbes kakskümmend eurot kuus. Aga laupäeval olin pärast vahetust nii väsinud, et õppida ei jaksanud. Raamatukogus on vaiksem, kuigi palk on väiksem. Mõtle, millal sa õpid!';
const recall5 = purpose(B.planning('005_d_recall', 'Minu eelarve.',
  'Kõigepealt peast, siis võrdle ribaga „Minu otsus” tunnist 4: oktoobri jääk, sinu eesmärk ja kui palju pead lisaks teenima. Millal sul on vaba aega?', ['Oktoobri jääk (€)', 'Minu eesmärk (€ alles kuus)', 'Pean lisaks teenima (€ kuus)', 'Vaba aeg (päevad, kellaajad)'], 1),
  'Tunni 4 summa on töövaliku mõõdupuu.');
const noLesson4 = block('005_d_nolesson', 'hints', 'white', '', {
  title: 'Mul jäi eelmine tund vahele (tund 4).', printSteps: true,
  steps: ['Võta korter B: 820 eurost jääb alles 5 €. Tahad alles jätta 100 €. Pean lisaks teenima: umbes 100 € kuus. Kursus on hommikuti 9–12.'],
});
const adCafe = block('005_d_cafe', 'text', 'white', '', {
  heading: 'Kohvik „Kaneel” otsib abilist',
  text: 'Töö **laupäeviti 10–16**. Tasu **45 € vahetuse eest**. Vaja: sõbralik suhtlus, eesti keel, natuke inglise keelt. Kogemus ei ole vajalik — õpetame.',
}, 'half');
const adLib = block('005_d_lib', 'text', 'white', '', {
  heading: 'Mustamäe raamatukogu otsib abilist',
  text: 'Töö **teisipäeviti ja neljapäeviti 16–19**. Tasu **18 € korra eest**. Vaja: täpsus, rahulik iseloom, arvuti kasutamine. Raamatukogu on Mustamäe keskuses.',
}, 'half');
const arturJob = block('005_d_artur', 'chat', 'white', 'g_read', {
  title: 'Artur saatis häälsõnumi.', app: 'Sõnumid', me: 'me',
  listenFor: 'Mis oli kohvikus hea? Mis oli raske? Mida Artur sulle soovitab?',
  people: [{ id: 'artur', name: 'Artur', initials: 'A' }],
  messages: [{ from: 'artur', text: '', time: '18:40', audio: { src: `${AUDIO5}/artur-5.mp3`, seconds: 20 }, transcript: ARTUR_5 }],
}, 'half');
const jobsPhoto = photo5('005_d_jobs', 'jobs.webp', 'Kohviku teadetetahvlil on mitu tööpakkumist; käsi pildistab telefoniga üht kuulutust.', 'Kaks pakkumist, üks vaba aeg.', '4:3', 'half');
const week5 = purpose(B.planning('005_d_week', 'Minu nädal: K ja R.',
  'K: L 10–16 · R: T ja N 16–19 · kursus E–R 9–12. Kirjuta kummagi töö kohta: millal on vahetus ja millal jõuad õppida.',
  ['K · vahetus ja kursus', 'K · millal õpin?', 'R · vahetused ja kursus', 'R · millal õpin?'], 1),
  'Nädalaplaan näitab, kumb töö mahub kursuse kõrvale; uudise järel muudab õpilane seda ise.');
const notice5 = block('005_d_notice', 'notice', 'white', 'g_notice', {
  title: 'Leia vahe.',
  lines: [
    '1) Ma valin kohviku, **sest** seal teenin rohkem.',
    '2) Kohvikus teenin rohkem, **seepärast** valin selle.',
    '3) Ma valin kohviku, **kuigi** laupäeval olen väsinud.',
    'Kus on põhjus ja kus tagajärg? Milline sõna ütleb: „see on probleem, aga ma valin ikkagi”?',
  ].join('\n'),
}, 'half');
const rule5 = block('005_d_rule', 'hints', 'white', '', {
  title: 'Reegel, kui vaja.',
  steps: [
    '**sest** + põhjus (miks?) · **seepärast / nii et** + tagajärg (mis siis?) · **kuigi** + vastuargument (aga ikkagi).',
    'Neutraalne mudel: **Seepärast valin ma** kohviku.',
    'Vene keeles: *потому что · поэтому · хотя*',
  ],
}, 'half');
const mine5 = purpose(B.planning('005_d_mine', 'Minu laused.', 'Kirjuta kokku kolm lauset. Räägi mõlemast tööst. Kasuta igas lauses üht sõna loendist: sest, seepärast, kuigi.', ['… sest …', '… seepärast …', '… kuigi …'], 1),
  'Õpilane ehitab kohe oma argumendi kolme sidesõnaga.');

const jobCalc = purpose(block('005_p_calc', 'calc', 'blue', 'g_use', {
  title: 'Kumb töö annab rohkem?',
  instruction: 'Arvuta mõlema töö tasu kuus, tunnid kuus ja tunnitasu. Arvesta nelja nädalaga. Tasu on summa, mille saad kätte.',
  columns: JOBS.map((j) => j.name),
  rows: [
    { label: 'Tasu korra eest', values: JOBS.map((j) => j.pay), unit: '€' },
    { label: 'Vahetusi kuus', values: JOBS.map((j) => j.times), unit: '' },
    { label: 'Tunde vahetuses', values: JOBS.map((j) => j.hours), unit: 'h' },
  ],
  ask: [
    { key: 'month', label: 'Tasu kuus', answers: JOBS.map((j) => j.pay * j.times), unit: '€' },
    { key: 'hours', label: 'Tunde kuus', answers: JOBS.map((j) => j.hours * j.times), unit: 'h' },
    { key: 'rate', label: 'Tunnitasu', unit: '€', answers: JOBS.map((j) => Math.round((j.pay / j.hours) * 100) / 100) },
  ],
  unit: '€',
}), 'Arvutus näitab, kumb töö katab tunni 4 vajaduse ja millise hinnaga (aeg).');
const calcHelp5 = block('005_p_calchelp', 'hints', 'white', '', {
  title: 'Abi, kui vaja.',
  steps: ['Tasu kuus = tasu korra eest × korda kuus.', 'Tunnitasu = tasu korra eest : tunde korraga.', 'Kohvik: 45 × 4 = 180 €; 45 : 6 = 7,50 € tunnis.'],
});
const first5 = purpose(block('005_p_first', 'decision', 'blue', 'g_use', {
  title: 'Minu esialgne valik.',
  instruction: 'Enne intervjuud: kumma töö valiksid praegu?',
  options: [{ id: 'K', label: 'K · Kohvik' }, { id: 'R', label: 'R · Raamatukogu' }],
  askBackup: false,
  reasonPrompt: 'Üks põhjus:',
  minWords: 3,
}), 'Esialgne valik jääb kirja, et pärast intervjuud ja uudist oleks näha, mis muutus.');
const interview5 = stage(purpose(teach(block('005_p_interview', 'infogap', 'white', 'g_use', {
  title: 'Tööintervjuu.',
  instruction: 'Õpetaja annab ühele teist tööandja kaardi B (üks töökoht korraga). Ära näita oma kaarti. Seejärel vahetage rollid ja rääkige teisest töökohast. Individuaaltunnis on õpetaja tööandja mõlemas voorus.',
  roleA: 'Sa kandideerid tööle (kohvik või raamatukogu). Tutvusta end 3–4 lausega: mida oskad, millal saad töötada. Küsi: **mida töö sisaldab**, **millal vahetus lõpeb**, **kas tasu muutub** (ka lisatunni eest), **kas saab vahetusi muuta**. Kirjuta vastused üles.',
  roleB: 'Sa oled tööandja. Küsi alguses: „Miks te tahate meie juures töötada?” ja „Millal te saate töötada?” Muud ütle **ainult siis, kui küsitakse**.\n\n**Kaart B1 — kohvik „Kaneel”:** töö: klientide teenindamine ja kassa. Laupäeviti lõpeb vahetus sageli alles kell 17, lisatunni eest ei maksta; jootraha umbes 20 € kuus; detsembris on vaja ka 2 pühapäeva (+90 €); vahetusi saab vahetada kolleegiga.\n\n**Kaart B2 — raamatukogu:** töö: raamatute tagastamine ja riiulitesse panemine. Vaiksel ajal võib õppida, kui töö on tehtud; tasu tõuseb 3 kuu pärast 20 € peale; neljapäeva saab vahetada ainult kolmapäeva vastu, kui keegi on vaba (praegu ei ole).',
  foundPrompt: 'Mida sa intervjuul teada said? (töö, aeg, raha, tingimused)',
  noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks. Kui õpid üksi, loe tööandjate vastuseid lehelt „Kodus” ja kirjuta need siia.',
}), 'Один на один: ученик — кандидат, вы — работодатель по карточке B (в ключе). Детали — только в ответ на вопросы.'),
'Infolünk: tingimused selguvad ainult küsides; neid on vaja uudise järel otsustamiseks.'), 5, 30, 'Kasuta', 'explain');
const seminar = block('005_p_twist', 'twist', 'white', 'g_read', {
  title: 'Uudis! Kursus kirjutas.',
  lockText: 'Ava alles pärast intervjuud.',
  from: 'Keelekursus',
  text: '„Alates oktoobrist on **neljapäeviti kell 17–19** kohustuslik seminar.” Mis juhtub sinu tööplaaniga? Kui palju sa nüüd kuus teenid?',
});
const choice5 = purpose(block('005_p_choice', 'decision', 'blue', 'g_use', {
  title: 'Minu valik.',
  instruction: 'Arvesta uudisega ja tunni 4 summaga. Mitu R-i vahetust ja kui palju tasu jääb pärast uudist? Millise töö valid?',
  options: [{ id: 'K', label: 'K · Kohvik' }, { id: 'R', label: 'R · Raamatukogu' }, { id: 'M', label: 'M · Mõlemad / midagi muud' }, { id: 'E', label: 'E · Ma ei võta praegu lisatööd (ainult kursus)' }],
  askBackup: false,
  reasonPrompt: 'Kirjuta 3–4 lauset: palju teenid kuus (või miks ei võta tööd), kas see katab tunni 4 vajaduse ja millal õpid. Kui valisid töö, lisa järgmise vahetuse päev ja kellaaeg. Kasuta sest, seepärast ja kuigi.',
  minWords: 30,
  carry: 'töö',
  carryLabel: 'Minu töö → mooduli kaitse',
}), 'Õpilane otsustab uue info järgi ja põhjendab summade ning ajaga.');
const defence = purpose(teach({ ...B.speaking('005_p_defence', 'Minu plaan: kodu ja töö.',
  'Räägi 2 minutit: millises korteris elad (üks sinu tingimus tunnist 1 ja kokkulepe omanikuga), palju maksad, kuidas raha jätkub, kas ja miks võtad lisatööd. Paariline (või õpetaja) muudab ühe tingimuse: küsi täpsustav küsimus, ütle uus summa ja põhjenda, kas muudad oma plaani.',
  ['Kodu: tingimus ja kokkulepe', 'Eelarve', 'Töö ja aeg', 'Muudetud tingimus: uus summa'], [120, 180], ['Ma elan …, sest …', 'Kuigi …, …', 'Seepärast …']), inLesson: true },
'Один на один: после 1 минуты измените одно условие (например: «Kohvik maksab nüüd 40 € vahetuse eest» или «Üür tõuseb 30 €»); ученик перестраивает план.'),
'Mooduli lõpp: õpilane kaitseb kogu plaani ja reageerib muutusele.');
const analyse5 = stage(purpose(block('005_p_analyse', 'decision', 'blue', 'g_use', {
  title: 'Kumb tutvustus veenab rohkem?',
  instruction: 'Kaks inimest tahavad spordiklubis vabatahtlikuks treeneriks hakata. Kumb tutvustus on veenvam?',
  options: [
    { id: '1', label: '„Tere! Ma olen väga tubli ja mulle meeldib sport. Ma tahan teil töötada. Aitäh!”' },
    { id: '2', label: '„Tere! Mängisin viis aastat korvpalli, seepärast tean, kuidas lapsi treenida. Saan tulla teisipäeviti ja reedeti, kuigi reedel alles kella 18-st.”' },
  ],
  askBackup: false,
  reasonPrompt: 'Mis teeb tutvustuse veenvaks? Kirjuta oma tutvustusest üks sama konkreetne lause.',
  minWords: 15,
  carry: '',
}), 'Õpilane näeb, mis teeb tutvustuse veenvaks (fakt, aeg, sidesõna) — teisel teemal.'), 6, 18, 'Analüüsi ja kontrolli');
const IVAN = 'Sinu sõber Ivan õpib ülikoolis E–R kella 10–15. Talle pakutakse kahte tööd: pood õhtuti 18–22 (12 € tunnis, 3 õhtut nädalas) ja kuller nädalavahetusel (90 € päevas, 1 päev nädalas). Arvesta nelja nädalaga. Ivan tahab teenida 400 € kuus ja magada piisavalt.';
const ivan = block('005_p_ivan', 'text', 'white', '', { heading: 'Uus olukord: Ivani töö', text: IVAN }, 'half');
const ivanTalk = purpose({ ...B.speaking('005_p_ivan_talk', 'Nõusta Ivani.',
  'Räägi 2 minutit, ilma paberita: kumb töö sobib Ivanile paremini ja miks? Kasuta sest, seepärast ja kuigi.',
  ['Palju teenib?', 'Millal puhkab?', 'Mida soovitad?'], [120, 180]), inLesson: true, width: 'half', span: 6 },
'Ülekanne tunnis: teine inimene, teised numbrid, ilma tabelita.');
const criteria5 = purpose(block('005_p_criteria', 'criteria', 'sky', '', {
  title: 'Kontrolli end.',
  instruction: 'Märgi iga rea juures 0, 1 või 2. Kui seda tunnis ei olnud, vali „pole andmeid”.',
  criteria: [
    { name: 'Otsus', d0: 'Valikut ei ole.', d1: 'Valik on, aga ilma summade või ajata.', d2: 'Valik on põhjendatud summade, aja ja tunni 4 vajadusega.' },
    { name: 'Uus info', d0: 'Ma ei arvestanud seminariga.', d1: 'Märkasin seminari, aga ei arvutanud uut summat.', d2: 'Arvutasin uue summa ja kohandasin plaani või põhjendasin, miks jätan selle samaks.' },
    { name: 'Suhtlus', d0: 'Ei küsinud tööandjalt.', d1: 'Küsisin, aga ei täpsustanud.', d2: 'Küsisin täpsustavaid küsimusi ja reageerisin paarilise muudetud tingimusele.' },
    { name: 'Keel', d0: 'sest / seepärast / kuigi puuduvad.', d1: 'Üks või kaks sidendit on õigesti.', d2: 'Kasutan õigesti sest, seepärast ja kuigi.' },
  ],
}), 'Õpilane hindab end samade kriteeriumide järgi nagu õpetaja.');

const employers = block('005_t_employers', 'hints', 'white', '', {
  title: 'Tööandjate vastused (iseseisvaks õppimiseks ja kontrolliks).', printSteps: true,
  steps: [
    'Kohvik: klientide teenindamine ja kassa; laupäeviti lõpeb vahetus sageli alles kell 17, lisatunni eest ei maksta; jootraha umbes 20 € kuus; detsembris ka 2 pühapäeva (+90 €); vahetusi saab vahetada kolleegiga.',
    'Raamatukogu: raamatute tagastamine ja riiulitesse panemine; vaiksel ajal võib õppida, kui töö on tehtud; tasu tõuseb 3 kuu pärast 20 € peale; neljapäeva saab vahetada ainult kolmapäeva vastu, kui keegi on vaba (praegu ei ole).',
    'Uudis (loe pärast intervjuud): alates oktoobrist on neljapäeviti kell 17–19 kohustuslik seminar.',
  ],
});
const apply5 = purpose(teach(B.writing('005_t_apply', 'Kiri tööandjale.',
  'Kirjuta valitud tööandjale 6–8 lauset: kes sa oled, miks see töö sulle sobib, millal saad töötada (arvesta seminariga), üks küsimus. Kasuta sest, seepärast või kuigi. Kui valisid E, selgita, miks sa praegu tööle ei tule, ja küsi, kas saaksid hiljem kandideerida.',
  [6, 8], ['sest', 'seepärast', 'kuigi', 'saan töötada', 'Lugupidamisega'], 3),
'Один на один: проверьте время (с учётом семинара), один вопрос и связки.'),
'Kirjalik kandideerimine: sama sisu, ametlik register.');
const kadri5 = purpose({ ...B.speaking('005_t_kadri', 'Häälsõnum Kadrile.',
  'Kadri küsib: „Noh, kuidas sul nüüd läheb?” Salvesta 60–90-sekundiline vastus: kus elad, kuidas raha jätkub, kas töötad ja miks.',
  ['Kodu', 'Raha', 'Töö või õppimine'], [60, 90], ['Ma elan …', 'Kuigi …', 'Seepärast …']) },
'Mooduli kokkuvõte sõbrale: kõik viis tundi ühes sõnumis.');
const vocab5 = block('005_t_vocab', 'vocab', 'cream', 'g_vocab', {
  title: 'Tunni sõnad. Kordamiseks: eelarve, sissetulek, piisama.',
  words: 'tööpakkumine, kandideerima, tööandja, vahetus, tasu, tunnitasu, jootraha, kogemus, intervjuu, seminar, sest, seepärast, kuigi',
  columns: '2', review: ['eelarve', 'sissetulek', 'piisama'],
}, 'half');
const harjuta5 = block('005_t_harjuta', 'tip', 'white', '', {
  title: 'Harjuta 10 minutit.',
  text: 'Ava „Harjuta”: tänased sõnad ja sest / seepärast / kuigi. Harjutus kordab ainult seda, mida tunnis tegid.',
});

const TEACHER_PAGE_5 = {
  goal: 'Подработка под сумму из урока 4: расчёт двух предложений, собеседование (инфолакуна), новость о семинаре по четвергам, выбор и 2-минутная защита всего плана модуля; связки sest / seepärast / kuigi.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: Meenuta → станция 4 (расчёт) → станция 5: собеседование → новость → «Minu valik» → защита 2 мин. Märka и анализ — дома.',
  hook: 'Без подсказки: «Kui palju pead lisaks teenima ja millal sul on aega?» Ученик берёт сумму из урока 4 («Pean lisaks teenima»).',
  plan: [
    '0–7: Meenuta — сумма из урока 4 и свободное время (если урока 4 не было — «Mul jäi eelmine tund vahele (tund 4)»: ~100 €).',
    '7–22: Avasta — два объявления, голос Артура (задание до прослушивания): плюсы и минусы кафе, совет.',
    '22–30: Märka — sest (причина) / seepärast (следствие, глагол сразу) / kuigi (уступка); правило и русский — по кнопке; три свои фразы.',
    '30–42: Harjuta — расчёт: в месяц, часы, ставка (ключ ниже).',
    '42–72: Kasuta — собеседование по карточке B (в ключе), смена ролей → новость: семинар по четвергам 17–19 → «Minu valik» → защита 2 мин, партнёр меняет одно условие.',
    '72–80: Analüüsi — какое представление убедительнее (тема спортклуба) → своя конкретная фраза.',
    '80–90: Kontrolli — Иван, 2 минуты без бумаги → самооценка. Дом: письмо работодателю, голосовое Кадри.',
  ],
  sources: 'Расчёт: кафе 45 × 4 = 180 €, 24 ч, 7,50 €/ч; библиотека 18 × 8 = 144 €, 24 ч, 6 €/ч. После новости библиотека только по вторникам: 4 × 18 = 72 € (12 ч) — чаще не покрывает ~100 €; кафе 180 € (+ ~20 € чаевых) покрывает, но суббота уходит. Если все 4 субботы до 17 без доплаты — 28 ч, 6,43 €/ч без чаевых. Неделя (005_d_week): R до новости — вторник и четверг 16–19; после новости остаётся вторник: 4 смены за 4 недели, 72 €; K — суббота 10–16 (часто до 17). E (без работы) — нормальный выбор для C (остаётся 150 €). Проверка B (цель 100 €): остаток 5 € → нужно 95 €; библиотека после семинара 5 + 72 = 77 € (не хватает 23 €); в месяц скидки 35 + 72 = 107 €. C: остаётся 150 € — принять и аргументированный отказ от работы. Оба выбора возможны: библиотека + экономия (урок 4) или + обмен четверга позже; кафе — если ученик объясняет, когда учится. Сильный ответ сравнивает сумму с потребностью урока 4 и время для учёбы. Иван: магазин 12 × 4 × 3 × 4 ≈ 576 €, 48 ч в месяц по вечерам; курьер 90 × 4 = 360 € (< 400) за 4 дня (пятый выход в месяце — 450 €); сильный ответ замечает, что курьер не даёт 400 €, а магазин — поздние вечера.',
  groups: 'Пара: A — кандидат, B — работодатель (карточка в ключе), потом смена ролей и второе место. Один на один: вы — работодатель, на защите меняете одно условие. Группа 3–4: два работодателя, кандидаты по кругу, наблюдатель отмечает sest/seepärast/kuigi.',
  errors: [
    '«Seepärast ma valin» — после seepärast глагол сразу: seepärast valin ma.',
    '«Kuigi … , aga …» — с kuigi «aga» не нужно.',
    '«Ma töötan laupäev» — laupäeval / laupäeviti.',
    'Защита без чисел — просите «Palju sa teenid? Kas sellest piisab?»',
  ],
  notes: [
    'Голос Артура (текст): «' + ARTUR_5 + '»',
    'Карточка B (работодатели) — в ключе у «Tööintervjuu». Новость: «Alates oktoobrist on neljapäeviti kell 17–19 kohustuslik seminar.» — на бумаге прочитайте после собеседования.',
    'Выход модуля: защита 2 мин («Minu plaan: kodu ja töö») — итоговая оценка модуля по четырём критериям.',
    'Оценка 0/1/2 + «pole andmeid»: Otsus · Uus info · Suhtlus · Keel. «pole andmeid» — если этого в уроке не было, это не ноль.',
    'В конце: одна цель в «Eesmärgid» (например, «seepärast + глагол») — уйдёт в Harjuta.',
    'Карточка «пять решений модуля 1» — сверять ПОСЛЕ того, как ученик на защите назвал их по памяти (потом он открывает свои листы уроков 1–5 / «Minu otsused»). 1) Урок 1 — район K / M / ?, три своих условия, остаток после новости мамы. 2) Урок 2 — квартира и запасной вариант; учтена ли информация Кадри. 3) Урок 3 — договорённость с хозяином: дата, полная цена в месяц (üür + kõrvalkulud + internet), одна просьба, письменное подтверждение. 4) Урок 4 — план S / T / K: остаток или нехватка при новом доходе, приёмы экономии с суммами, «Pean lisaks teenima» (без урока 4 — около 100 €). 5) Урок 5 — работа K / R / M: сколько в месяц, покрывает ли сумму урока 4, когда учёба. Сверка по каждому: 0 — не помнит или противоречит листу; 1 — помнит выбор без числа или причины; 2 — выбор, число и причина совпадают с листом. Изменённое решение — не ошибка, если ученик объясняет, что изменилось. Пропущенный урок — решение из «Mul jäi eelmine tund vahele (tund N)».',
  ],
};

// ---- the teacher page (Russian for the teacher; on the teacher's view and print only) ---------------------------------
const TEACHER_PAGE = {
  goal: 'Выбор жилья под свои условия: три источника, расчёт, пересмотр решения после новости, аргументация сравнениями. Выбор идёт в урок 3.',
  core: [2, 4, 5], alt: 3,
  short: 'Если 45 минут: станция 2 (выбор) → станция 5: защита → обмен A/B (новость) → новое решение. Расчёт, Märka и анализ — дома.',
  hook: 'Без подсказки: «Какие три условия ты записал в уроке 1?» Ученик называет их по памяти (если урока 1 не было — открывает «Mul jäi eelmine tund vahele (tund 1)»). Не помогайте 1 минуту. Затем: «Kas jääd sama linnaosa juurde?» — после объявлений: «Milline pakkumine ei vasta sinu tingimustele?»',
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
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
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
      stage(goal1, 2, 15, 'Avasta'),
      districtMap,
      { ...kesklinn, pageBreakBefore: true },
      mustamae,
      mariChat,
      arturChat,
      whoFits,
      whoHelp,
      stage(notice1, 3, 8, 'Märka'),
      rule1,
      mine1,
    ],
    practice: [
      stage(questions1, 4, 12, 'Harjuta'),
      qHelp1,
      interview,
      partner,
      myMoney1,
      shortKesklinn,
      shortMustamae,
      advise,
      myFirst,
      momTwist,
      myDistrict,
      carry('001', 'Tunni 2', 'Täienda riba pärast kodutööd: kolm tingimust lehelt „Kodus”.'),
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
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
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
        'Kirjuta oma kolm tingimust tunnist 1. Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega. Kui tund 1 jäi vahele, vali kolm allolevast kastist.',
        ['Tingimus 1', 'Tingimus 2', 'Tingimus 3'], 1), 'Не подсказывайте: условия — вход всего урока.'), 'Õpilase enda tingimused on kogu tunni sisend: nende järgi valib ta kodu.'),
      block('002_d_default', 'hints', 'white', '', {
        title: 'Mul jäi eelmine tund vahele (tund 1).',
        printSteps: true,
        steps: ['Võta need kolm tingimust: 1) Kursusele jõuan kõige rohkem 30 minutiga. 2) Pärastlõunal on kodus vaikne. 3) Saan eluasemele kulutada kõige rohkem 550 eurot kuus.'],
      }),
      stage(routemap, 2, 15, 'Avasta'),
      kadriChat,
      { ...listings, pageBreakBefore: true },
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
      stage(defend, 5, 27, 'Kasuta', 'decide'),
      compare,
      gap,
      change,
      carry('002', 'Tunni 3', 'Täienda riba pärast kodutööd: küsimused omanikule.'),
      stage(analyse, 6, 18, 'Analüüsi ja kontrolli'),
      { ...mari, pageBreakBefore: true },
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
  'b1v7-003': {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Vestlus üürileandjaga',
    canDo: 'Ma helistan üürileandjale, lepin viisakalt kokku kuupäeva, kogu hinna ja ühe muudatuse ning kinnitan kokkuleppe kirjalikult.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu korter, sinu küsimused ja viisakas palve.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Helista omanikule ja lepi kokku.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Omaniku vastus, kirjalik kinnitus ja sõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_3,
    discover: [
      photo3('003_d_hero', 'call.webp', 'Laual telefon, kuulutus korteri pildiga, märkmik kolme küsimusega ja tass teed.', 'Täna helistad omanikule.', '4:3', 'half'),
      stage(block('003_d_situ', 'text', 'white', '', {
        heading: 'Kõne omanikule',
        text: 'Sa valisid tunnis 2 korteri. Nüüd helistad omanikule: vaja on teada, **millal** saad kolida, **kui palju** maksad kuus kokku ja kas omanik on nõus **ühe muudatusega**. Kursus algab 1. septembril.',
      }, 'half'), 1, 7, 'Meenuta'),
      recall3,
      noLesson2,
      myAd,
      stage(mariCall, 2, 15, 'Avasta'),
      keysPhoto,
      stage(notice3, 3, 8, 'Märka'),
      rule3,
      mine3,
    ],
    practice: [
      stage(plan3, 4, 12, 'Harjuta'),
      plan3Help,
      call,
      total3,
      carry('003', 'Tunni 4', 'Lisa kõne kokkulepe ja kuusumma.'),
      analyse3,
      fix,
      fixTalk,
      criteria3,
    ],
    transfer: [
      owners,
      confirm3,
      kadri3,
      vocab3,
      harjuta3,
    ],
  },
  'b1v7-004': {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Minu esimene eelarve',
    canDo: 'Ma koostan oma kuu eelarve, arvutan, kui palju raha jääb alles, muudan plaani väiksema sissetuleku järgi ja selgitan seda lihtsalt.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu kokkulepe, Kadri nõuanne ja raha sõnad.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta eelarve, vaheta nippe ja tee plaan.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Arvuta, kui palju pead lisaks teenima, ja saada emale häälsõnum.' },
    },
    teacherPage: TEACHER_PAGE_4,
    discover: [
      budgetPhoto,
      stage(block('004_d_situ', 'text', 'white', '', {
        heading: 'Esimene kuu',
        text: 'Sa elad uues kodus. Veebitööga teenid **900 eurot** kuus. Toit maksab umbes 220 €, mobiilside 20 €, muud kulud 50 €. Kas sellest piisab?',
      }, 'half'), 1, 7, 'Meenuta'),
      recall4,
      missed4,
      ownerNote,
      stage(kadriTips, 2, 15, 'Avasta'),
      stage(notice4, 3, 8, 'Märka'),
      lunchPhoto,
      rule4,
      mine4,
    ],
    practice: [
      stage(budgetCalc, 4, 12, 'Harjuta'),
      budgetHelp,
      cut,
      lowTwist,
      plan4,
      carry('004', 'Tunni 5', 'Pärast kodutööd lisa ribale oma eesmärk, jääk ja vajalik lisatulu.'),
      analyse4,
      mari4,
      mari4Talk,
      criteria4,
    ],
    transfer: [
      tipsHome,
      earn,
      parentsVoice,
      vocab4,
      harjuta4,
    ],
  },
  'b1v7-005': {
    noGames: true, // V7 pilot: no drills on the sheets by design; Harjuta for V7 comes separately
    title: 'Töö otsimine',
    canDo: 'Ma võrdlen kahte tööpakkumist, küsin tööandjalt töötingimuste kohta, kohandan plaani uue info järgi ja kaitsen oma plaani (kodu ja töö) kahe minutiga.',
    phases: {
      discover: { label: '1 Vali', slot: 1, subtitle: 'Sinu summa, kaks pakkumist ja Arturi nõuanne.' },
      practice: { label: '2 Otsusta', slot: 2, subtitle: 'Arvuta, küsi tööandjalt ja kaitse oma plaani.' },
      transfer: { label: '3 Kodus', slot: 3, subtitle: 'Kiri tööandjale ja häälsõnum Kadrile.' },
    },
    teacherPage: TEACHER_PAGE_5,
    discover: [
      jobsPhoto,
      stage(block('005_d_situ', 'text', 'white', '', {
        heading: 'Lisatöö',
        text: 'Tunnis 4 arvutasid, kui palju pead **lisaks teenima**. Kursus on hommikuti, nii et pärastlõunal ja nädalavahetusel on aega. Täna valid töö.',
      }, 'half'), 1, 7, 'Meenuta'),
      recall5,
      noLesson4,
      stage(adCafe, 2, 15, 'Avasta'),
      adLib,
      arturJob,
      stage(notice5, 3, 8, 'Märka'),
      rule5,
      mine5,
      week5,
    ],
    practice: [
      stage(jobCalc, 4, 12, 'Harjuta'),
      calcHelp5,
      first5,
      interview5,
      seminar,
      choice5,
      defence,
      carry('005', 'Tunni 6'),
      analyse5,
      ivan,
      ivanTalk,
      criteria5,
    ],
    transfer: [
      employers,
      apply5,
      kadri5,
      vocab5,
      harjuta5,
    ],
  },
};

// the teacher's answer key: why each answer is right (engine/answerKey.js)
export const EXPLAIN = {
  '005_p_calc': [
    `Tasu kuus = tasu korra eest × korda kuus: ${JOBS.map((j) => `${j.name} ${j.pay} × ${j.times} = ${j.pay * j.times} €`).join('; ')}.`,
    `Tunde kuus = tunde korraga × korda kuus: ${JOBS.map((j) => `${j.name} ${j.hours * j.times}`).join('; ')}.`,
    `Tunnitasu = tasu korra eest : tunde korraga: ${JOBS.map((j) => `${j.name} ${(j.pay / j.hours).toFixed(2).replace('.', ',')} €`).join('; ')}.`,
  ],
  '004_p_budget': [
    `Kulud kokku = üür + kõrvalkulud + internet + 290 (toit 220, mobiil 20, muu 50): ${HOUSING.map((h) => `${h.id} ${h.rent} + ${h.extra} + ${h.net} + 290 = ${spent(h)} €`).join('; ')}.`,
    `Alles = ${INCOME} − kulud: ${HOUSING.map((h) => `${h.id} ${INCOME - spent(h)} €`).join('; ')}. 820 € juures: ${HOUSING.map((h) => `${h.id} ${LOW - spent(h)} €`).join('; ')}.`,
  ],
  '002_p_calc': [
    `Esimene makse = üür + tagatisraha: ${OFFERS.map((o) => `${o.id} ${o.rent} + ${o.deposit} = ${first(o)} €`).join('; ')}.`,
    `Kuukulu = üür + kõrvalkulud: ${OFFERS.map((o) => `${o.id} ${o.rent} + ${o.extra} = ${month(o)} €`).join('; ')}.`,
    `Alles = ${BUDGET} − esimene makse: ${OFFERS.map((o) => `${o.id} ${BUDGET} − ${first(o)} = ${BUDGET - first(o)} €`).join('; ')}.`,
  ],
};

// for the tests: the numbers the sheets and the key are built from
export const V7_OFFERS = OFFERS;

// sheet-level V7 rules (help on paper, answers last, the news not named early, carry before the self-check …)
finishV7(LESSONS);
