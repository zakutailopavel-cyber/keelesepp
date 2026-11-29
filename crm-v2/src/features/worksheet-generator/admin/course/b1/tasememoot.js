// B1 course (A2 → B1), supplement „Tasememõõt” (owner 2026-11-29): three 20-minute level measurements (algus / keskel /
// lõpp) and the teacher's sheet with the 0–5 descriptors and three marked samples; see ../tasememoot.js. The id ends in 90
// so that moduleNumber() does not clash with a numbered B1 module (1–18). Each letter answers a friend with the same four
// functions: your own habit or situation, one experience (past), two pieces of advice with reasons, a proposal.
import { measureModule } from '../tasememoot.js';

const DESCRIPTORS = {
  kiriSisu: [
    'Teksti ei ole või see ei vasta ülesandele.',
    'Kirjas on 1 punkt või üldine jutt teemal; alla 50 sõna.',
    'Kirjas on 2 punkti, teised puuduvad või on teemast mööda; 50–70 sõna.',
    'Kõik punktid on olemas, kuid 1–2 on ainult nimetatud (nt nõuanne ilma põhjenduseta, ettepanek ilma ajata) või üks punkt puudub; 70–100 sõna.',
    'Kõik 4 punkti on kirjas, üks on vähem arendatud; kirja vorm on olemas; pikkus on peaaegu õige.',
    'Kõik 4 punkti on arendatud (põhjus, näide või detail); tekstil on loogiline järjekord; vorm ja toon sobivad sõbrale; 100–140 sõna.',
  ],
  kiriKeel: [
    'Teksti ei ole või sellest ei saa aru.',
    'Üksikud laused; enamik vorme on vale.',
    'Lugeja peab pingutama; vead segavad kohati mõistmist; sõnavarast ei piisa teema jaoks (A2 tase).',
    'Tekst on arusaadav, kuid peamiselt lihtlaused ja ja / aga; korduvad vead (sihitis, sõnajärg, tegusõna vorm); sõnavara on lihtne.',
    'Tekst on sidus; vigu on (käänded, sõnajärg kõrvallauses), aga need ei sega; sõnavara on piisav, vähe kordusi.',
    'Tekst on sidus (sest, kuna, kuigi, et, kui, siis, esiteks); laused on eri pikkusega, ka kõrvallaused; sõnavara on täpne; vead on üksikud ega sega mõistmist.',
  ],
  koneSisu: [
    'Ei räägi.',
    'Üksikud laused, mis ei moodusta vastust.',
    'Lühike jutt (alla 30 sekundi), osa sellest ei ole küsimuse kohta; õpetaja peab palju aitama.',
    'Räägib 2 tugipunktist või kõigist lühidalt; põhjendus või näide puudub; vajab 1–2 abiküsimust.',
    'Kõik 3 tugipunkti on kaetud, üks lühidalt; põhjendus on olemas; 45–60 sekundit.',
    'Vastab küsimusele selgelt, räägib kõigist 3 tugipunktist, toob põhjenduse ja näite oma elust; lõpus on järeldus; räägib ise 1 minuti.',
  ],
  koneKeel: [
    'Ei räägi eesti keeles.',
    'Üksikud sõnad; suuremast osast ei saa aru.',
    'Lühikesed fraasid ja pikad pausid; vead segavad kohati.',
    'Otsib sageli sõnu, kasutab peamiselt lihtlauseid; vead korduvad, kuid jutust saab aru.',
    'Jutt on sidus, kuid pause on rohkem; vigu on, mõnikord parandab ise.',
    'Räägib sujuvalt, pausid on mõtlemiseks; mõtted on seotud (sest, näiteks, seega); vead ei sega; hääldus on selge.',
  ],
};

const VARIANTS = {
  algus: {
    topic: 'Liikumine ja tervis',
    writing: {
      situation: 'Sinu sõber Kertu kirjutas, et ta on viimasel ajal väga väsinud ja tahab hakata sporti tegema, aga ei tea, millest alustada. Vasta tema kirjale.',
      points: ['kirjuta, mida sina teed, et olla terve ja heas tujus;', 'räägi oma kogemusest: kuidas sa alustasid või mis oli raske;', 'anna Kertule kaks nõuannet, kuidas trenni juurde jääda, ja põhjenda neid;', 'tee ettepanek midagi koos teha ja paku aeg.'],
      opening: 'Tere, Kertu!',
    },
    speaking: { question: 'Kas internetist on parem osta kui poest?', prompts: ['Mida sina tavaliselt internetist ostad ja mida poest?', 'Mis on internetipoe head ja halvad küljed?', 'Mida sa soovitad inimesele, kes ostab esimest korda internetist?'], help: 'Kasuta: minu arvates, sest, näiteks, teisalt, seega.' },
  },
  keskel: {
    topic: 'Külaline sinu linnas',
    writing: {
      situation: 'Sinu tuttav Liis tahab järgmisel kuul tulla nädalavahetuseks sinu linna, aga ta pole seal kunagi käinud. Ta palub sinult nõu. Vasta tema kirjale.',
      points: ['kirjuta, millised kohad tasub sinu linnas kindlasti vaadata ja miks;', 'räägi, kus sa ise viimati hästi sõid või huvitavalt aega veetsid;', 'anna Liisile kaks nõuannet, kuidas linnas liikuda ja kus ööbida, ja põhjenda neid;', 'tee ettepanek, mida te võiksite koos teha, ja paku aeg.'],
      opening: 'Tere, Liis!',
    },
    speaking: { question: 'Mis on töökoha juures kõige tähtsam?', prompts: ['Mis on sinu jaoks tähtis: palk, kolleegid või huvitav töö?', 'Milline kogemus sul on olnud tööl või koolis?', 'Mida sa soovitad noorele, kes otsib esimest tööd?'], help: 'Kasuta: kõige tähtsam on, sellepärast et, näiteks, kokkuvõttes.' },
  },
  lopp: {
    topic: 'Auto või ühistransport',
    writing: {
      situation: 'Sinu sõber Andres kirjutas, et ta mõtleb auto ostmisele, sest bussiga tööle sõitmine võtab liiga palju aega. Ta küsib sinu arvamust. Vasta tema kirjale.',
      points: ['kirjuta, kuidas sina igapäevaselt liigud (tööle, kooli, poodi);', 'räägi oma kogemusest: mis on olnud hea või halb;', 'anna Andresele kaks nõuannet — kas osta auto või mitte — ja põhjenda neid;', 'tee ettepanek, mida ta võiks enne ostmist koos sinuga proovida, ja paku aeg.'],
      opening: 'Tere, Andres!',
    },
    speaking: { question: 'Kuidas sa õpid kõige paremini?', prompts: ['Kuidas sa õpid eesti keelt või muud uut asja?', 'Mis sind õppimisel aitab ja mis segab?', 'Millist nõu annad inimesele, kes alustab keeleõpet?'], help: 'Kasuta: mulle sobib, sest, aga, näiteks, seetõttu.' },
  },
};

// the three marked samples answer the „algus” letter (Liikumine ja tervis); the 2- and 3-point letters keep their errors on purpose
const SAMPLES = [
  {
    score: 2, sisu: 2, keel: 2,
    text: ['Tere Kertu', 'Sport on hea. Mina ka teen sport, mina jooksen, see on hea tervise. Kui mina alustan joosta see oli raske, jalad valutas. Sa pead tegema sport iga päev ja süüa hästi. Ok, kirjuta.', 'Anna'],
    whySisu: 'Oma harjumus ja kogemus on nimetatud ühe lausega, nõuanne on üldine ja põhjenduseta, ettepanekut ei ole; u 40 sõna.',
    whyKeel: 'A2 tase: „teen sport” (sporti), „hea tervise” (tervisele), „Kui mina alustan joosta see oli” (ajavorm ja sõnajärg), „jalad valutas” (valutasid); lugeja peab pingutama.',
  },
  {
    score: 3, sisu: 3, keel: 3,
    text: ['Tere, Kertu!', 'Hea, et sa tahad sporti teha. Mina käin jõusaalis, see on väga kasulik tervise jaoks.', 'Kui ma alustasin, see oli raske, sest ma ei teadnud, kuidas masinad töötavad. Aga treener aitas mulle ja nüüd on kõik hästi.', 'Ma soovitan sulle, et sa alusta aeglaselt ja ei tee liiga palju esimene nädal. Siis sa ei ole väsinud.', 'Me võime koos minna jõusaali. Mis päev sulle sobib?', 'Tervitustega', 'Anna'],
    whySisu: 'Kõik punktid on olemas, kuid nõuandeid on üks (kaks osa samas lauses), ettepanekus ei ole aega ja harjumus on ainult nimetatud; u 70 sõna.',
    whyKeel: 'Tekst on arusaadav, kuid vead korduvad: „Kui ma alustasin, see oli” (oli see), „aitas mulle” (aitas mind), „et sa alusta” (alustaksid), „esimene nädal” (esimesel nädalal); laused on lihtsad.',
  },
  {
    score: 5, sisu: 5, keel: 5,
    text: ['Tere, Kertu!', 'Aitäh kirja eest! Mul on hea meel, et tahad sportima hakata. Mina käin kaks korda nädalas ujumas ja nädalavahetusel teen pikki jalutuskäike, sest pärast liikumist on mul palju rohkem energiat.', 'Kui ma kolm aastat tagasi jooksmisega alustasin, jooksin liiga kiiresti ja olin juba nädala pärast täiesti läbi. Siis sain aru, et alguses tuleb rahulikult võtta.', 'Sulle soovitan kaht asja. Esiteks vali spordiala, mis sulle päriselt meeldib, muidu kaob motivatsioon kiiresti. Teiseks kirjuta trenniajad kalendrisse nagu kohtumised, siis on neid raskem vahele jätta.', 'Kas tuleksid laupäeva hommikul minuga ujulasse? Võiksime kohtuda kell kümme ujula ees ja pärast koos kohvi juua.', 'Kirjuta, kas sulle sobib!', 'Sinu Anna'],
    whySisu: 'Kõik 4 punkti on arendatud: harjumus koos põhjusega, kogemus koos õppetunniga, kaks põhjendatud nõuannet, ettepanek koos aja ja kohaga; u 110 sõna.',
    whyKeel: 'Sidus tekst (sest, kui, siis, esiteks, teiseks, muidu), kõrvallaused õige sõnajärjega, tingiv kõneviis (tuleksid, võiksime), täpne sõnavara (motivatsioon kaob, vahele jätta); vigu ei ole.',
  },
];

export const { MODULE, LESSONS, MEASURE } = measureModule({
  course: 'b1', moduleId: 'a2b1-tasememoot-90', lessonPrefix: 'a2b1', level: 'B1', levelName: 'B1',
  words: [100, 140], descriptors: DESCRIPTORS, variants: VARIANTS, samples: SAMPLES, sampleVariant: 'algus',
});
