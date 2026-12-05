// B2 course (B1 → B2), supplement „Tasememõõt” (owner 2026-11-29): three 20-minute level measurements (algus / keskel /
// lõpp) and the teacher's sheet with the 0–5 descriptors and three marked samples; see ../tasememoot.js. The id ends in 90
// so that moduleNumber() does not clash with a numbered B2 module (1–18). Each letter is a formal letter to an institution
// with the same four functions: describe the problem, give a concrete example, argue why it matters, make concrete
// proposals and ask for an answer. Speaking: a one-minute argued answer (for, against, conclusion).
import { measureModule } from '../tasememoot.js';

const DESCRIPTORS = {
  kiriSisu: [
    'Teksti ei ole.',
    'Teemast mööda või ainult paar lauset.',
    'Kirjeldab ainult probleemi; argument või ettepanek puudub; toon ei sobi (nõudmine, etteheide); alla 80 sõna.',
    'Kõik punktid on olemas, kuid argument või ettepanek on üldine („palun parandage”); toon kõigub (nt „Tere” ametlikus kirjas); 80–100 sõna.',
    'Kõik punktid on arendatud, üks nõrgemalt; vorm on õige, toon on kohati liiga isiklik.',
    'Kõik 4 punkti on arendatud ja põhjendatud, näide on konkreetne, ettepanekud on teostatavad; ametliku kirja vorm ja toon on kogu tekstis; lõigud; 100–140 sõna.',
  ],
  kiriKeel: [
    'Teksti ei ole.',
    'Palju vigu, mille tõttu tähendus kaob.',
    'Keel on lihtne ja ebaühtlane; vead segavad kohati; ametlikke väljendeid peaaegu pole.',
    'Peamiselt B1 keel: lihtsad kõrvallaused, korduvad sõnad; vead ei sega, kuid on märgatavad (käänded, ühildumine).',
    'Lauseehitus on mitmekesine, kuid mõni vorm on vale; sõnavara on piisav, kohati kõnekeelne.',
    'Lauseehitus on mitmekesine (umbisikuline tegumood, tingiv kõneviis, kesksõnad; seetõttu, samas, kuigi); sõnavara on täpne ja ametlik; vead on üksikud.',
  ],
  koneSisu: [
    'Ei räägi.',
    'Üksikud laused teemal.',
    'Üldine jutt ilma selge seisukohata; alla 40 sekundi; vajab abiküsimusi.',
    'Seisukoht on olemas, kuid räägib peamiselt ühest küljest; üks tugipunkt jääb vahele; jutt on loetelu.',
    'Seisukoht ja kõik tugipunktid on olemas, vastuargument on lühike; järeldus on olemas.',
    'Esitab selge seisukoha, käsitleb kõiki 3 tugipunkti, kaalub poolt ja vastu ning teeb järelduse; räägib 1 minuti ilma abita.',
  ],
  koneKeel: [
    'Ei räägi eesti keeles.',
    'Üksikud fraasid.',
    'Pausid katkestavad mõtte; sõnavarast ei piisa teema jaoks.',
    'Arusaadav, kuid aeglane; peamiselt lihtsad laused ja üldsõnad; vead korduvad.',
    'Sujuv, mõned pausid sõna otsimiseks; vigu on, kuid need ei sega.',
    'Räägib sujuvalt ja loomulikus tempos; kasutab arutlussõnu (ühelt poolt … teiselt poolt, seetõttu, kokkuvõttes); vead on üksikud ja parandab need ise.',
  ],
};

const VARIANTS = {
  algus: {
    topic: 'Hooletusse jäetud park',
    writing: {
      situation: 'Sinu kodu lähedal olev park on halvas korras: mitu pinki on katki, tänavavalgustus ei tööta ja prügikaste on liiga vähe. Kirjuta linnavalitsusele ametlik kiri.',
      points: ['kirjelda, mis pargis valesti on;', 'too konkreetne näide, kuidas see mõjutab elanikke;', 'põhjenda, miks park on teie piirkonnale tähtis;', 'tee kaks konkreetset ettepanekut ja palu vastust.'],
      opening: 'Lugupeetud linnavalitsus!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas kaugtöö teeb töö paremaks?', prompts: ['Mida kaugtöö annab töötajale?', 'Milliseid probleeme tekib meeskonnale või ettevõttele?', 'Sinu järeldus: millal kaugtöö sobib ja millal mitte?'], help: 'Kasuta: ühelt poolt … teiselt poolt, seetõttu, samas, kokkuvõttes.' },
  },
  keskel: {
    topic: 'Kursus, mis ei vastanud kirjeldusele',
    writing: {
      situation: 'Sa maksid kümnenädalase fotograafia õhtukursuse eest. Kirjelduses lubati kuni 10 osalejat ja kõik õppematerjalid, kuid rühmas oli 22 inimest, kaks tundi jäi ära ja materjale ei antud. Kirjuta kursuse korraldajale ametlik kiri.',
      points: ['kirjelda, mida lubati ja mis tegelikult juhtus;', 'too üks konkreetne näide ühest tunnist;', 'põhjenda, miks see sind häiris ja mida sa kaotasid;', 'esita oma nõue (nt osaline tagasimakse) ja palu vastust kindlaks kuupäevaks.'],
      opening: 'Lugupeetud kursuse korraldaja!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas kesklinn peaks olema autovaba?', prompts: ['Mida võidavad linna elanikud ja külalised?', 'Kellele oleks see raske ja miks?', 'Sinu järeldus: milline oleks mõistlik kompromiss?'], help: 'Kasuta: ühelt poolt … teiselt poolt, kuigi, seetõttu, kokkuvõttes.' },
  },
  lopp: {
    topic: 'Raamatukogu lahtiolekuajad',
    writing: {
      situation: 'Valla raamatukogu kavatseb lühendada lahtiolekuaegu: edaspidi on see avatud ainult kolm päeva nädalas ja õhtuti suletud. Kirjuta vallavalitsusele ametlik kiri.',
      points: ['kirjelda, mida plaan raamatukogu kasutajatele muudab;', 'too konkreetne näide, kes ja kuidas raamatukogu praegu kasutab;', 'põhjenda, miks plaan on sinu arvates vale või ainult osaliselt õige;', 'paku kaks lahendust, kuidas raha säästa ilma teenust kärpimata, ja palu vastust.'],
      opening: 'Lugupeetud vallavalitsus!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas sotsiaalmeedia teeb noorte elu paremaks või halvemaks?', prompts: ['Mida sotsiaalmeedia noortele annab?', 'Millised on selle ohud?', 'Sinu järeldus: mida peaksid tegema noored ise ja mida vanemad?'], help: 'Kasuta: ühelt poolt … teiselt poolt, seetõttu, samas, kokkuvõttes.' },
  },
};

// the three marked samples answer the „algus” letter (the park); the 2- and 3-point letters keep their errors on purpose
const SAMPLES = [
  {
    score: 2, sisu: 2, keel: 2,
    text: ['Tere!', 'Minu maja juures on park ja see on väga halb. Pingid katki, lambid ei tööta, palju prügi. See ei ole normaalne. Inimesed ei saa käia pargis ja see on probleem. Te peate kohe parandama kõik. Me maksame makse ja park peab olema korras!', 'Irina'],
    whySisu: 'Probleem on kirjeldatud, kuid konkreetset näidet ja põhjendust ei ole; ettepaneku asemel on nõudmine; toon ei sobi ametlikku kirja; u 50 sõna.',
    whyKeel: 'B1 või madalam: lühikesed laused, puuduv tegusõna („Pingid katki”), kõnekeel („See ei ole normaalne”); ametlikke väljendeid ei ole.',
  },
  {
    score: 3, sisu: 3, keel: 3,
    text: ['Tere, linnavalitsus!', 'Ma kirjutan teile pargi pärast, mis on minu maja lähedal. Park on väga halb seisukorras: pingid on katki ja õhtul on pime, sest lambid ei tööta.', 'Minu naaber on vana naine ja ta ei saa õhtul pargis jalutada, sest ta kardab kukkuda. Ka lapsed mängivad seal ja seal on palju prügi.', 'Park on tähtis, sest see on ainus koht, kus inimesed saavad puhata ja kohtuda.', 'Ma palun, et te parandate lambid ja panete uued pingid. Ootan teie vastust.', 'Parimate soovidega', 'Irina Sepp'],
    whySisu: 'Kõik 4 punkti on olemas, kuid argument on üheainsa lausega ja ettepanekud on üldised; pöördumine „Tere, linnavalitsus!” ei sobi; u 85 sõna.',
    whyKeel: 'B1 keel: lihtsad kõrvallaused, kordub „on”, „seal”; vead: „halb seisukorras” (halvas seisukorras), „vana naine” (eakas); ametlikku sõnavara on vähe.',
  },
  {
    score: 5, sisu: 5, keel: 5,
    text: ['Lugupeetud linnavalitsus!', 'Pöördun teie poole Kase pargi pärast, mis asub Tamme tänava kortermajade vahel. Viimase aasta jooksul on park muutunud ebameeldivaks ja kohati ohtlikuks: mitu pinki on katki, tänavavalgustus ei tööta ning prügikaste on liiga vähe.', 'Näiteks ei julge eakad naabrid enam õhtuti pargis jalutada ja lapsevanemad korjavad mänguväljakult klaasikilde, enne kui lapsed sinna lasevad.', 'Park on meie piirkonna ainus roheala, kus saavad kohtuda nii pered kui ka vanemad inimesed. Kui see jäetakse hooletusse, kaotab kogu kvartal oma ühise kohtumispaiga.', 'Seetõttu teen kaks ettepanekut: esiteks parandada valgustus enne pimedat aastaaega ja teiseks paigaldada mänguväljaku juurde vähemalt kaks prügikasti. Elanikud on valmis korraldama kevadel talgud.', 'Palun andke teada, millal saaks töödega alustada.', 'Lugupidamisega', 'Irina Sepp'],
    whySisu: 'Probleem, konkreetne näide, põhjendus (ainus roheala, kogu kvartal) ja kaks teostatavat ettepanekut koos tähtajaga; elanike panus; vorm ja toon on ametlikud; u 115 sõna.',
    whyKeel: 'Mitmekesine lauseehitus (umbisikuline „jäetakse”, tingiv „saaks”, ma-tegevusnimi ettepanekus), täpne ametlik sõnavara (pöörduma, roheala, paigaldama, talgud), sidesõnad ning, seetõttu, esiteks; vigu ei ole.',
  },
];

export const { MODULE, LESSONS, MEASURE } = measureModule({
  course: 'b2', moduleId: 'b1b2-tasememoot-90', lessonPrefix: 'b1b2', level: 'B2', levelName: 'B2',
  genre: 'ametlik', words: [100, 140], descriptors: DESCRIPTORS, variants: VARIANTS, samples: SAMPLES, sampleVariant: 'algus',
});
