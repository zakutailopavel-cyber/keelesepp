// C1 course (B2 → C1), supplement „Tasememõõt” (owner 2026-11-29): three 20-minute level measurements (algus / keskel /
// lõpp) and the teacher's sheet with the 0–5 descriptors and three marked samples; see ../tasememoot.js. The id ends in 90
// so that moduleNumber() does not clash with a numbered C1 module. Each letter is a public, argued letter about a
// proposal with the same four functions: sum up the proposal and your position, weigh one counter-argument honestly,
// support the position with an example or figures, offer a reasoned alternative. About 120 words on purpose: at C1 the
// measure is precision and density, not length. Speaking: one minute of balanced argument.
import { measureModule } from '../tasememoot.js';

const DESCRIPTORS = {
  kiriSisu: [
    'Teksti ei ole.',
    'Teemast mööda või paar lauset.',
    'Ainult seisukoht ja emotsioon; vastuargument ja alternatiiv puuduvad; adressaati ei ole arvestatud.',
    'Seisukoht ja punktid on olemas, kuid arutlus on lihtne: vastuargument on ainult nimetatud, näide on üldine, alternatiiv ebamäärane (B2 tase).',
    'Kõik 4 osa on olemas ja arendatud; üks (nt vastuargument) on pealiskaudsem.',
    'Seisukoht on selge ja nüansseeritud; vastuargumenti kaalutakse ausalt ja see lükatakse ümber; näide või arvud toetavad väidet; alternatiiv on konkreetne ja põhjendatud; adressaat on kogu aeg silmas; 100–140 sõna, tihe ja selge.',
  ],
  kiriKeel: [
    'Teksti ei ole.',
    'Palju vigu; stiil ei sobi.',
    'B1 keel: lühikesed laused, kordused, vead on märgatavad.',
    'Korrektne, kuid lihtne B2 keel; sõnavara on üldine, laused on sarnased; mõned vormivead.',
    'Lai sõnavara ja mitmekesine lauseehitus, kuid mõni sõnavalik on ebatäpne või stiil kõigub.',
    'Täpne ja mitmekesine sõnavara (ka abstraktsed sõnad ja püsiväljendid); stiil on ühtlaselt ametlik; keerukad konstruktsioonid (kesksõnad, umbisikuline, tingiv, des-vorm) on loomulikud; vead on harvad ja väikesed.',
  ],
  koneSisu: [
    'Ei räägi.',
    'Üksikud laused.',
    'Üldine arvamus ilma põhjenduseta; lühike.',
    'Seisukoht ja põhjendused on olemas, kuid arutlus on ühekülgne või loetelu; vastuväide puudub.',
    'Arutlus on sidus, üks tugipunkt on lühem; järeldus on olemas.',
    'Arutleb tasakaalustatult: väide, vastuväide, näide ja kaalutud järeldus; kõik 3 tugipunkti on seotud üheks mõttekäiguks; räägib 1 minuti ilma abita.',
  ],
  koneKeel: [
    'Ei räägi eesti keeles.',
    'Üksikud fraasid.',
    'Pausid ja lihtsad laused; sõnavarast ei piisa abstraktse teema jaoks.',
    'Arusaadav ja üsna sujuv, kuid sõnavara on üldine (B2); kordab samu sidesõnu.',
    'Sujuv, mõnikord otsib sõna; sõnavara on lai, vigu on vähe.',
    'Räägib vabalt ja loomulikult; sõnavara on täpne, oskab mõtet ümber sõnastada; vead on harvad.',
  ],
};

const VARIANTS = {
  algus: {
    topic: 'Külakooli sulgemine',
    writing: {
      situation: 'Vallavalitsus teeb ettepaneku sulgeda 40 õpilasega külakool ja vedada lapsed iga päev bussiga 25 kilomeetri kaugusele linnakooli, sest nii säästetakse raha. Kirjuta vallavolikogule avalik kiri.',
      points: ['võta ettepanek lühidalt kokku ja esita oma seisukoht;', 'kaalu ausalt üht vastuargumenti;', 'toeta oma seisukohta näite või arvudega;', 'paku läbimõeldud alternatiiv ja põhjenda seda.'],
      opening: 'Austatud vallavolikogu liikmed!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas tehisintellekt muudab õppimise lihtsamaks või pinnapealsemaks?', prompts: ['Üks konkreetne võimalus, mida see õppijale annab.', 'Üks oht, mida tasub tõsiselt võtta.', 'Sinu tasakaalustatud seisukoht koos tingimusega.'], help: 'Kasuta: kahtlemata, samas, sellest hoolimata, eeldusel, et …, seega.' },
  },
  keskel: {
    topic: 'Nutitelefonid koolis',
    writing: {
      situation: 'Avalikkuses arutatakse ettepanekut keelata õpilastel nutitelefonide kasutamine kogu koolipäeva jooksul, ka vahetundides. Kirjuta ajalehe arvamusrubriiki avalik kiri.',
      points: ['võta ettepanek lühidalt kokku ja esita oma seisukoht;', 'kaalu ausalt üht vastuargumenti;', 'toeta oma seisukohta näite või arvudega;', 'paku läbimõeldud alternatiiv ja põhjenda seda.'],
      opening: 'Lugupeetud toimetus!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas riik peaks kultuuri rohkem toetama?', prompts: ['Mida kultuur ühiskonnale annab peale meelelahutuse?', 'Vastuargument: maksumaksja raha on piiratud.', 'Sinu järeldus: mida ja millistel tingimustel toetada?'], help: 'Kasuta: kahtlemata, samas, sellest hoolimata, eeldusel, et …, seega.' },
  },
  lopp: {
    topic: 'Neljapäevane töönädal',
    writing: {
      situation: 'Linnavalitsus kavatseb aasta jooksul katsetada oma ametnikega neljapäevast töönädalat sama palga eest. Kirjuta linnavolikogule avalik kiri.',
      points: ['võta ettepanek lühidalt kokku ja esita oma seisukoht;', 'kaalu ausalt üht vastuargumenti;', 'toeta oma seisukohta näite või arvudega;', 'paku läbimõeldud alternatiiv ja põhjenda seda.'],
      opening: 'Austatud linnavolikogu liikmed!', closing: 'Lugupidamisega',
    },
    speaking: { question: 'Kas elukoht määrab inimese võimalused?', prompts: ['Linn ja maa: haridus, töö ja teenused.', 'Mida muudavad kaugtöö ja internet?', 'Sinu seisukoht koos ühe näitega.'], help: 'Kasuta: kahtlemata, samas, sellest hoolimata, eeldusel, et …, seega.' },
  },
};

// the three marked samples answer the „algus” letter (the village school); the 2- and 3-point letters keep their errors on purpose
const SAMPLES = [
  {
    score: 2, sisu: 2, keel: 2,
    text: ['Tere!', 'Kooli sulgemine on väga halb idee. Lapsed vajavad kooli küla lähedal. Buss on kaua ja lapsed on väsinud. Vald alati säästab raha laste arvelt, see on ebaõiglane. Ma olen kindlasti vastu ja paljud inimesed külas on ka vastu. Palun ärge sulgege kooli.', 'Maria'],
    whySisu: 'Ainult seisukoht ja emotsioon; vastuargumenti, näidet ja alternatiivi ei ole; adressaati (volikogu) ei ole arvestatud; u 45 sõna.',
    whyKeel: 'B1 keel: lühikesed laused, „Buss on kaua” (sõit kestab kaua), sõnajärg „Vald alati säästab”; pöördumine „Tere!” ei sobi avalikku kirja.',
  },
  {
    score: 3, sisu: 3, keel: 3,
    text: ['Lugupeetud vallavolikogu!', 'Ma olen vastu, et Metsküla kool suletakse. Vallavalitsus ütleb, et see säästab raha, aga minu arvates on see vale otsus.', 'Muidugi on linnakoolis rohkem võimalusi ja seal on paremad spordisaalid ja huviringid. Aga lapsed peavad iga päev väga kaua bussis istuma ja see ei ole hea nende tervise jaoks. Paljud pered võivad ka küla lahkuda, kui kooli ei ole.', 'Ma arvan, et vald peaks leidma teise lahendus ja mitte sulgeda kooli. Näiteks võib küsida raha riigilt.', 'Lugupidamisega', 'Maria Tamm'],
    whySisu: 'Kõik osad on olemas, kuid vastuargument on ainult nimetatud, näide on üldine („paljud pered”) ja alternatiiv („küsida raha riigilt”) ebamäärane — B2 tase; u 80 sõna.',
    whyKeel: 'Korrektne, kuid lihtne keel (muidugi, aga, ma arvan); vead: „küla lahkuda” (külast lahkuda), „teise lahendus” (teise lahenduse), „ja mitte sulgeda” (mitte sulgema); sõnavara on üldine.',
  },
  {
    score: 5, sisu: 5, keel: 5,
    text: ['Austatud vallavolikogu liikmed!', 'Vallavalitsus teeb ettepaneku sulgeda Metsküla kool ja vedada selle 40 õpilast iga päev 25 kilomeetri kaugusele linnakooli. Mõistan, et eelarve on pingeline, kuid pean kavandatud otsust lühinägelikuks.', 'Tõsi, suurem kool suudab pakkuda rohkem valikaineid ja ühe õpilase õpetamine läheb seal odavamaks. Samas ei arvesta see arvutus kuludega, mis tekivad mujal: kahetunnine bussisõit päevas kurnab lapsi ja noored pered hakkavad küla vältima. Naabervallas suleti sarnane kool kuus aastat tagasi ning praeguseks on sealsete lasteaiarühmade arv vähenenud poole võrra.', 'Seetõttu teen ettepaneku säilitada kool esimeses kooliastmes ning ühendada see raamatukogu ja noortekeskusega ühte hoonesse. Nii kahaneksid ülalpidamiskulud, küla aga jääks elama.', 'Lugupidamisega', 'Maria Tamm'],
    whySisu: 'Ettepanek on kokku võetud ja seisukoht nüansseeritud; vastuargumenti kaalutakse ausalt ja see lükatakse ümber; naabervalla näide koos arvuga; alternatiiv on konkreetne ja põhjendatud; u 105 sõna.',
    whyKeel: 'Täpne abstraktne sõnavara (lühinägelik, ülalpidamiskulud, pingeline eelarve), umbisikuline „suleti”, tingiv „kahaneksid, jääks”, sidusus (tõsi … samas, seetõttu, nii); stiil on ühtlaselt ametlik; vigu ei ole.',
  },
];

export const { MODULE, LESSONS, MEASURE } = measureModule({
  course: 'c1', moduleId: 'est-c1-tasememoot-90', lessonPrefix: 'est-c1', level: 'C1', levelName: 'C1',
  genre: 'ametlik', words: [100, 140], descriptors: DESCRIPTORS, variants: VARIANTS, samples: SAMPLES, sampleVariant: 'algus',
});
