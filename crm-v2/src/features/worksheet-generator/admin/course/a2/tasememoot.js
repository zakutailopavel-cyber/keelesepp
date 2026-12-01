// A2 course, supplement „Tasememõõt” (owner 2026-11-29): three 20-minute level measurements (algus / keskel / lõpp) and the
// teacher's sheet with the 0–5 descriptors and three marked samples; see ../tasememoot.js. The id ends in 90 so that
// moduleNumber() does not clash with a numbered A2 module (1–20). Each letter has the same four functions: describe
// (present), tell what happened (past), say what you like and why, invite / propose. Dictation stays out of the
// measurement: it is a separate A2 skill and is not marked on this scale.
import { measureModule } from '../tasememoot.js';

const DESCRIPTORS = {
  kiriSisu: [
    'Teksti ei ole või see ei ole ülesande teemal.',
    'Kirjas on 1 punkt või üksikud laused teemal; alla 30 sõna.',
    'Kirjas on 2 punkti, teised puuduvad või neist ei saa aru; tekst on lühike (30–50 sõna).',
    'Kõik 4 punkti on olemas, kuid 1–2 on väga lühikesed (nt kutse ilma ajata) või üks punkt puudub; 50–70 sõna.',
    'Kõik 4 punkti on kirjas, üks on ainult nimetatud; pöördumine ja lõpp on olemas; pikkus on peaaegu õige.',
    'Kõik 4 punkti on kirjas ja igaühe juures on 1–2 lauset lisa (kes, millal, miks); pöördumine ja lõpp sobivad sõbrale; 70–90 sõna.',
  ],
  kiriKeel: [
    'Eestikeelset teksti ei ole või sellest ei saa aru.',
    'Üksikud sõnad või fraasid, lauseid peaaegu pole.',
    'Lugeja saab aru ainult osaliselt: sageli puudub tegusõna, sõna on vale või sõnajärg segab.',
    'Lugeja saab aru, kuid vigu on palju (käänded, tegusõna vorm); laused on lühikesed, sõnad korduvad.',
    'Laused on arusaadavad; vead käändes või pöördes ei sunni lugejat pingutama; sõnavara on teemakohane.',
    'Lihtsad laused on enamasti õiged (olevik ja lihtminevik, kus? kuhu? kust? vormid); kasutab ja, aga, sest, siis; vead on üksikud.',
  ],
  koneSisu: [
    'Ei räägi.',
    'Üksikud sõnad; vastus ei ole küsimuse kohta.',
    'Vastab üksikute lausetega, õpetaja peab palju aitama; alla 30 sekundi.',
    'Räägib 2 tugipunktist või kõigist väga lühidalt; vajab 1–2 õpetaja küsimust; u 30–45 sekundit.',
    'Räägib kõigist 3 tugipunktist, üks on lühike; u 45–60 sekundit.',
    'Vastab küsimusele ja räägib kõigist 3 tugipunktist, igaühe kohta 2–3 lauset; räägib ise ligi 1 minuti.',
  ],
  koneKeel: [
    'Ei räägi eesti keeles.',
    'Üksikud sõnad; suuremast osast ei saa aru.',
    'Räägib üksikute fraasidega; kuulaja peab pingutama.',
    'Pikad pausid ja sõnade otsimine; vigu on palju, kuid põhimõttest saab aru.',
    'Pause on, aga jutt liigub; vead on, kuid kuulaja saab hästi aru.',
    'Räägib lihtsate lausetega ja vähe pausidega; vead ei sega mõistmist; hääldus on selge.',
  ],
};

const VARIANTS = {
  algus: {
    topic: 'Uus kodu',
    writing: {
      situation: 'Sa kolisid hiljuti uude korterisse. Sinu sõber Tiina elab teises linnas ja ei ole sinu uut kodu näinud. Kirjuta talle kiri.',
      points: ['milline on sinu uus kodu (mitu tuba, mis seal on);', 'kuidas kolimine läks ja kes sind aitas;', 'mis sulle uues kodus või maja ümber meeldib ja miks;', 'kutsu Tiina külla: millal ja mida te koos teete.'],
      opening: 'Tere, Tiina!',
    },
    speaking: { question: 'Räägi oma tavalisest päevast.', prompts: ['Millal sa ärkad ja mida sa hommikul teed?', 'Mida sa päeval teed: tööl, koolis või kodus?', 'Mida sa õhtul teed ja millal lähed magama?'], help: 'Kasuta: kõigepealt, siis, pärast seda, õhtul, tavaliselt.' },
  },
  keskel: {
    topic: 'Sünnipäev',
    writing: {
      situation: 'Sul oli eelmisel nädalal sünnipäev. Sinu sõber Andres ei saanud tulla, sest ta oli haige. Kirjuta talle kiri.',
      points: ['kuidas sinu peres tavaliselt sünnipäeva peetakse;', 'mida sa sel aastal sünnipäeval tegid ja kes tulid külla;', 'milline kingitus sulle kõige rohkem meeldis ja miks;', 'küsi, millal on Andrese sünnipäev, ja tee ettepanek koos tähistada.'],
      opening: 'Tere, Andres!',
    },
    speaking: { question: 'Räägi toidust, mida sa armastad.', prompts: ['Mida sa tavaliselt hommikul ja lõunal sööd?', 'Mis on sinu lemmiktoit ja miks?', 'Kas sa teed ise süüa? Mida?'], help: 'Kasuta: mulle meeldib, ma armastan, sest, tihti, mõnikord.' },
  },
  lopp: {
    topic: 'Nädalavahetuse reis',
    writing: {
      situation: 'Sa käisid eelmisel nädalavahetusel teises Eesti linnas. Sinu sõber Kadri tahab ka sinna sõita. Kirjuta talle kiri.',
      points: ['kuidas sa tavaliselt nädalavahetust veedad;', 'kuhu ja kellega sa sõitsid ning mida te seal tegite;', 'mis sulle linnas kõige rohkem meeldis ja miks;', 'soovita Kadrile, mida seal vaadata, ja tee ettepanek koos sõita.'],
      opening: 'Tere, Kadri!',
    },
    speaking: { question: 'Räägi oma vabast ajast.', prompts: ['Mida sa vabal ajal kõige rohkem teed?', 'Kellega sa vaba aega veedad?', 'Mida sa tahad veel proovida ja miks?'], help: 'Kasuta: vabal ajal, nädalavahetusel, koos, sest, tahan proovida.' },
  },
};

// the three marked samples answer the „algus” letter (Uus kodu); the 2- and 3-point letters keep their learner errors on purpose
const SAMPLES = [
  {
    score: 2, sisu: 2, keel: 2,
    text: ['Tere Tiina', 'Mina uus kodu on hea. Seal on kaks tuba ja köök, väga ilus. Mina vend aitas, me kandsime kõik asjad. Mulle meeldib see kodu väga, väga hea kodu. Sina tuled?', 'Olga'],
    whySisu: 'Kodu on kirjeldatud ja abiline nimetatud, aga ei ole öeldud, miks kodu meeldib; kutse on ilma aja ja tegevuseta; u 35 sõna.',
    whyKeel: '„Mina uus kodu”, „Mina vend” (omastav: minu); sõnad korduvad („väga hea”); laused on lühikesed, kuid põhimõttest saab aru.',
  },
  {
    score: 3, sisu: 3, keel: 3,
    text: ['Tere, Tiina!', 'Ma elan nüüd uus korter. Korteris on kaks tuba ja köök. See on väga ilus.', 'Eelmine laupäev ma kolisin. Minu vend aitas mind. See oli raske, palju kastid.', 'Mulle meeldib minu uus kodu, sest pood on lähedal.', 'Tule minu juurde külla!', 'Tervitades', 'Olga'],
    whySisu: 'Kõik 4 punkti on olemas, kuid kutse on ilma ajata ja tegevuseta ning kirjeldus on lühike; u 45 sõna (alla 70).',
    whyKeel: 'Lugeja saab kõigest aru, aga käändevead korduvad: „elan uus korter” (uues korteris), „Eelmine laupäev” (eelmisel laupäeval), „palju kastid” (palju kaste); laused on väga lihtsad.',
  },
  {
    score: 5, sisu: 5, keel: 5,
    text: ['Tere, Tiina!', 'Mul on suur uudis: ma elan nüüd uues korteris! Korter on kolmandal korrusel ja seal on kaks tuba, köök ja vannituba. Elutoas on suur aken ja roheline diivan.', 'Kolisime eelmisel laupäeval. Minu vend ja tema sõber aitasid kanda kappe ja kaste. Õhtul sõime koos pitsat.', 'Mulle meeldib, et maja lähedal on park ja pood. Hommikuti jalutan pargis koeraga ja see on väga mõnus.', 'Tule mulle järgmisel pühapäeval külla! Joome kohvi ja vaatame koos filmi.', 'Kirjuta mulle!', 'Sinu Olga'],
    whySisu: 'Kõik 4 punkti on kirjas ja igaühe juures on lisa (korrus ja toad, kes aitas ja mis pärast, miks meeldib, millal ja mida teha); pöördumine ja lõpp sobivad sõbrale; u 80 sõna.',
    whyKeel: 'Õiged kohakäänded (uues korteris, kolmandal korrusel, pargis), lihtminevik (kolisime, aitasid, sõime), mitmuse osastav (kappe ja kaste); laused on seotud sõnadega ja, et.',
  },
];

export const { MODULE, LESSONS, MEASURE } = measureModule({
  course: 'a2', moduleId: 'a2-tasememoot-90', lessonPrefix: 'a2', level: 'A2', levelName: 'A2',
  words: [70, 90], descriptors: DESCRIPTORS, variants: VARIANTS, samples: SAMPLES, sampleVariant: 'algus',
});
