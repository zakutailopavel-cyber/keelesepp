// C1 course (B2 → C1, data/keelesepp-c1-curriculum-01.json), module 1 „Eneseväljendus, identiteet ja suhted”
// (est-c1-001…010). All three phases. C1 norms (Harno C1): readings ~550–600 words, average sentence ~19 words, a
// 2-minute talk after 3 minutes' preparation plus a discussion, writing 220–260 words (data summary ~180), few
// recognition tasks; 005 practice has a radio interview heard once. 008 and 009 are grammar lessons without the module topic;
// 010 is the progress check. Lessons 006–010 are in module01b.js.
import { B, hide, tag, teach } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';
import { LESSONS_B } from './module01b.js';

export const MODULE = { id: 'est-c1-module-01', course: 'c1', title: 'Eneseväljendus, identiteet ja suhted', level: 'C1', design: 'v2', template: 'v3' };

const TR = (id, rows) => B.translation(id, 'Tõlgi eesti keelde.', 'Kirjuta loomulik ja täpne eestikeelne lause.', rows);

// ---- the v3 lessons 001–005 (2026-10): every block stays here with its id; the v6 lessons below take what they reuse
// (by id, O(lessonId, blockId)) and hide the rest in their old phase (retire)
const OLD_A = {
  'est-c1-001': {
    title: 'Mina kui vilunud keelekasutaja: identiteet ja enesepilt',
    canDo: 'Ma kirjeldan täpselt ja nüansirikkalt oma tausta, identiteeti ja kogemusi ning eristan neutraalset, hinnangulist ja kujundlikku sõnavara.',
    template: 'v3',
    discover: [
      B.reading('c1_001_d_read', 'Loe esseed.', 'Loe essee läbi. Lõigud on tähistatud tähtedega A–F; järgmises ülesandes otsid, millises lõigus mingi mõte on.', 'Kahe keele vahel, ühe identiteedi sees',
        '**A** Kui mind kakskümmend aastat tagasi Tartusse õppima saadeti, arvasin naiivselt, et keel on lihtsalt tööriist, mille abil saab loengutest aru ja eksamid sooritada. Olin kasvanud Narvas venekeelses peres, kus eesti keel oli midagi koolitunni ja ametliku kirja vahepealset, ning ma ei osanud ette kujutada, et kunagi hakkan selles keeles ka mõtlema. Esimesel aastal tundsin end ülikoolis nagu külaline, kes on kutsutud pidulauda, kuid ei tea, millal tohib sõna võtta ja millal on parem vaikida. Kaasõpilased olid sõbralikud, kuid nende naljad jäid mulle sageli arusaamatuks, sest need põhinesid lapsepõlve telesaadetel, lauludel ja kooliaegsetel kogemustel, mida mul ei olnud.\n\n**B** Teisel aastal juhtus midagi, mida võiksin nimetada vaikseks pöördeks. Hakkasin märkama, et mõnda asja on mul lihtsam öelda eesti keeles kui vene keeles, eriti siis, kui jutt käis ülikooli, töö või ühiskonna teemadel. Vene keel jäi kodu, ema köögi ja lapsepõlvemälestuste keeleks, eesti keelest aga sai minu avaliku elu ja iseseisvuse keel. Psühholoogid nimetavad seda nähtust mõnikord kontekstipõhiseks identiteediks: inimene ei vaheta ainult keelt, vaid ka seda, kuidas ta end eri olukordades tunneb ja väljendab.\n\n**C** Pikka aega häiris mind küsimus, kes ma siis tegelikult olen. Eestlaste jaoks olin ma sageli „see venelane, kes räägib hästi eesti keelt”, mis kõlas küll komplimendina, kuid jättis mulje, et olen alatiseks erand. Narvas sugulaste juures märgati aga, et mu vene keel on muutunud „kuidagi eestipäraseks” ja et ma ei ole enam päris nende oma. Kujundlikult öeldes tundsin end nagu sild, mida mõlemad kaldad kasutavad, kuid kumbki ei pea päris enda omaks.\n\n**D** Murdepunkt saabus alles siis, kui hakkasin töötama tõlgina ja mõistsin, et just see vahepealne seisund on minu tugevus, mitte puudus. Tõlkides ei vali ma ühte maailma teise vastu, vaid ehitan nende vahele ühendusi, mis aitavad inimestel teineteist mõista. Mul on juured kahes mullas ja nendest kasvab üks puu, mis on võib-olla teistsugune kui ümberkaudsed, kuid mitte vähem tugev. Tänapäeval ei pea ma oma identiteeti enam lõhestatuks, vaid pigem mitmekihiliseks. Olen narvalane, tartlane ja eestimaalane, kelle emakeel on vene keel ja kelle mõtlemiskeel on sageli eesti keel. See ei ole vastuolu, vaid kogemus, mida jagavad tuhanded inimesed nii Eestis kui ka mujal maailmas.\n\n**E** Ometi tean, et kõik ei näe asja nii. Mõne jaoks on identiteet midagi muutumatut, mis antakse sünniga ja mida ei saa valida. Minu kogemus ütleb, et identiteet on pigem lugu, mida me endale ja teistele räägime, ning seda lugu saab aja jooksul ümber kirjutada. Keel on selles loos peategelane, sest see määrab, milliste sõnadega me oma elu kirjeldame.\n\n**F** Kui ma täna loen oma esimese ülikooliaasta päevikut, tunnen sageli kerget piinlikkust selle üle, kui kindlalt ma uskusin, et pean valima ühe poole. Toona tundus mulle, et kahe keele ja kahe kultuuri vahel elamine on ajutine olukord, mis lõpeb siis, kui ma lõpuks ühe neist valin. Alles hiljem sain aru, et see valik ei olegi vajalik ega isegi võimalik, sest mõlemad keeled on minu mõtlemisse nii sügavalt põimunud, et ühe eemaldamine tähendaks osa iseendast kaotamist. Mu lapsed kasvavad nüüd kolmekeelses kodus, kus räägitakse eesti, vene ja inglise keelt, ning nemad ei näi seda üldse probleemina tajuvat. Võib-olla on see kõige parem tõend selle kohta, et identiteet ei ole midagi, mida antakse valmis kujul, vaid midagi, mida iga põlvkond ehitab uuesti.',
        [['Kuidas muutus autori arusaam keelest?', 'tööriistast sai mõtlemise ja identiteedi osa'], ['Mida tähendab võrdlus „külaline pidulauas”?', 'ta oli kutsutud, kuid ei tundnud end oma ega teadnud reegleid'], ['Kuidas jagunesid autori keeled elus?', 'vene keel kodu ja mälestuste, eesti keel avaliku elu keel'], ['Miks ei tundunud kompliment „räägib hästi eesti keelt” meeldiv?', 'see jättis mulje, et ta on alatiseks erand'], ['Mida väljendab kujund „sild”?', 'ta ühendab kaht poolt, kuid kumbki ei pea teda enda omaks'], ['Mis muutis autori suhtumist oma vahepealsesse seisundisse?', 'tõlgitöö: vahepealne seisund osutus tugevuseks'], ['Kuidas autor identiteeti lõpuks defineerib ja miks see on vaieldav?', 'mitmekihilise looga, mida saab ümber kirjutada; teiste jaoks on identiteet muutumatu']]),
      B.gaps('c1_001_d_parts', 'Millises lõigus?', 'Loe väited. Kirjuta, millises lõigus (A–F) see mõte on. Mõni lõik sobib mitmele väitele.', [
        'Autor kirjeldab, kuidas ta mõistis, et kahe maailma vahel olemine võib olla ka eelis. → [D]',
        'Selgub, et autori lapsed ei näe mitmekeelses kodus kasvamises mingit probleemi. → [F]',
        'Autor selgitab, miks tal oli esimesel õppeaastal raske kaaslaste huumorist aru saada. → [A]',
        'Kirjeldatakse, kuidas kaks keelt hakkasid täitma autori elus eri ülesandeid. → [B]',
        'Autor tunnistab, et ta tundis end mõlema kogukonna silmis mõnevõrra võõrana. → [C]',
        'Vastandatakse kaht arusaama sellest, kas identiteeti saab valida või mitte. → [E]',
        'Autor meenutab, et noorena pidas ta keelt peamiselt praktiliseks õppimise vahendiks. → [A]',
        'Tuuakse sisse teaduslik mõiste, mis seletab keelevahetusega kaasnevat muutust. → [B]',
        'Autor kirjeldab tagantjärele kerget häbitunnet oma varasema kindla veendumuse pärast. → [F]',
        'Kasutatakse puu kujundit, et näidata kahest allikast kasvavat tervikut. → [D]',
        'Väidetakse, et keel määrab sõnad, millega inimene oma elulugu jutustab. → [E]',
        'Kirjeldatakse, kuidas pealtnäha kiitev märkus tekitas autoris hoopis ebamugavust. → [C]',
      ], '', 'full', 'g_read'),
      B.notice('c1_001_d_notice', 'Märka: kolm registrit enesekirjelduses.', ['**Neutraalne** fakt: *Olen pärit Narvast ja töötan tõlgina.*', '**Hinnanguline**: *Pean oma kakskeelsust pigem rikkuseks kui takistuseks.* — hinnangut annab **pigem … kui**, **pean … -ks**', '**Kujundlik**: *Mul on juured kahes mullas.* — metafoor teeb mõtte meeldejäävaks, kuid vajab konteksti', '**Pehmendus**: *mõnikord, teatud mõttes, võib-olla* — näitab, et rääkija mõtleb nüansirikkalt', 'C1 kirjutaja **vaheldab** registreid: fakt → hinnang → kujund → järeldus'], 'full'),
      B.transformation('c1_001_d_trans', 'Neutraalsest nüansirikkaks.', 'Kirjuta neutraalne lause ümber antud registris. Näidisvastus on üks võimalus.', [
        ['Ma räägin kodus vene keelt ja tööl peamiselt eesti keelt.', 'hinnanguline', 'Pean seda, et kodu ja töö räägivad eri keeltes, pigem rikkuseks kui koormaks.'],
        ['Esimesel ülikooliaastal ei saanud ma kaasõpilaste naljadest aru.', 'kujundlik', 'Esimesel ülikooliaastal olin nagu külaline, kes naerab teistega kaasa, kuid ei tea, mille üle.'],
        ['Mul oli uues linnas alguses üsna raske kohaneda.', 'pehmendus', 'Uues linnas kohanemine oli teatud mõttes katsumus, mis kestis kauem, kui olin arvanud.'],
        ['Ma pean end nii narvalaseks, tartlaseks kui ka eestimaalaseks.', 'mitmekihiline', 'Minu identiteedis on mitu kihti: olen korraga narvalane, tartlane ja eestimaalane.'],
        ['Kakskeelsetel inimestel on tööturul sageli eelis.', 'reservatsioon', 'Kakskeelsetel inimestel on tööturul sageli eelis, kuid ainult siis, kui nad valdavad mõlemat keelt hästi.'],
        ['Paljud inimesed arvavad, et identiteet on sünniga antud.', 'vastuargument', 'Paljud peavad identiteeti sünniga antuks, kuid minu kogemus osutab, et see võib aja jooksul muutuda.'],
        ['Tõlkijana ühendan ma iga päev kaht kultuuri.', 'kujundlik', 'Tõlkijana ehitan iga päev sildu, mille kaudu kaks kultuuri teineteiseni jõuavad.'],
        ['Mu lapsed räägivad kolme keelt ja see on neile loomulik.', 'hinnanguline', 'Mu lapsed liiguvad kolme keele vahel nii loomulikult, et imestan sageli nende kerguse üle.'],
        ['Ma ei taha valida ühte keelt teise asemel.', 'pehmendus', 'Ma ei ole sugugi kindel, et peaksin tingimata valima ühe keele teise asemel.'],
        ['Keel mõjutab seda, kuidas inimene oma elu kirjeldab.', 'üldistav', 'Keel kujundab paljuski sõnad ja kujundid, millega inimene oma elulugu jutustab.'],
      ], 'full', 'g_notice'),
      B.errorfix('c1_001_d_fix', 'Täpsemaks ja korrektsemaks.', 'Igas lauses on üks viga (rektsioon, sõnajärg, kääne või kirjavahemärk). Kirjuta lause õigesti.', [
        ['Ma olen huvitatud oma perekonna ajaloo vastu juba lapsepõlvest saadik.', 'Ma olen huvitatud oma perekonna ajaloost juba lapsepõlvest saadik.'],
        ['Minu taust mõjutab tugevalt minu valikutele nii tööelus kui ka eraelus.', 'Minu taust mõjutab tugevalt minu valikuid nii tööelus kui ka eraelus.'],
        ['Kui ma kolisin Tartusse, ma tundsin ennast esimestel kuudel väga võõrana.', 'Kui ma kolisin Tartusse, tundsin ma ennast esimestel kuudel väga võõrana.|Kui ma kolisin Tartusse, tundsin ennast esimestel kuudel väga võõrana.'],
        ['Ma räägin eesti keelt peaaegu iga päev, aga ma ikka kardan teha vigasid.', 'Ma räägin eesti keelt peaaegu iga päev, aga ma ikka kardan teha vigu.'],
        ['Paljud kakskeelsed inimesed räägivad, et nad vajavad pidevalt tõestada oma kuuluvust.', 'Paljud kakskeelsed inimesed räägivad, et nad peavad pidevalt oma kuuluvust tõestama.|Paljud kakskeelsed inimesed räägivad, et neil on pidevalt vaja oma kuuluvust tõestada.'],
        ['Ma ei olnud kunagi varem mõelnud, et oma identiteeti saab ümber kirjutama.', 'Ma ei olnud kunagi varem mõelnud, et oma identiteeti saab ümber kirjutada.'],
        ['Tänu tõlkimisele ma õppisin mõlemat kultuuri palju sügavamalt tundma.', 'Tänu tõlkimisele õppisin ma mõlemat kultuuri palju sügavamalt tundma.|Tänu tõlkimisele õppisin mõlemat kultuuri palju sügavamalt tundma.'],
        ['Kaasõpilased olid küll sõbralikud, kuid nende naljad jäid mulle sageli arusaamatuteks.', 'Kaasõpilased olid küll sõbralikud, kuid nende naljad jäid mulle sageli arusaamatuks.'],
        ['Ma tunnen ennast mõlemas keeles kodus, kuigi kumbki neist ei ole minu jaoks täiuslikud.', 'Ma tunnen ennast mõlemas keeles kodus, kuigi kumbki neist ei ole minu jaoks täiuslik.'],
        ['Ma olen alati unistanud sellest, et saaksin töötada tõlgiks mõnes rahvusvahelises organisatsioonis.', 'Ma olen alati unistanud sellest, et saaksin töötada tõlgina mõnes rahvusvahelises organisatsioonis.'],
      ]),
      B.speaking('c1_001_d_say', 'Minu identiteet.', 'Räägi 2–3 minutit: kuidas sinu identiteet on kujunenud ja millist rolli on selles mänginud keeled? Vaheldu neutraalse, hinnangulise ja kujundliku keelekasutuse vahel.', ['Kust sa pärit oled ja kuidas see sind mõjutab?', 'Kuidas jagunevad sinu keeled elus?', 'Milline kujund kirjeldab sind kõige paremini?', 'Kas sinu identiteet on muutunud?'], [120, 210], ['pean … pigem', 'teatud mõttes', 'kujundlikult öeldes', 'minu kogemus näitab']),
      B.writing('c1_001_d_write', 'Minu keelte kaart.', 'Kirjuta 8–12 lauset: millist keelt kasutad kus ja miks. Lisa vähemalt üks hinnang, üks pehmendus ja üks kujund.', [8, 12], ['pean … pigem', 'teatud mõttes', 'kujundlikult öeldes', 'see ei tähenda, et'], 3),
    ],
    practice: [
      B.cloze('c1_001_p_cloze', 'Vali lünka sobiv lause.', 'Loe artiklit. Igas lüngas on kolm lauset: vali see, mis sobib teksti sisu ja loogikaga (Harno C1 lugemise 2. ülesanne).', 'Kas kaks keelt tähendab kaht mõtlemisviisi?', [
        'Veel mõnikümmend aastat tagasi peeti kakskeelsust lapse arengule pigem ohuks kui eeliseks. Arvati, et kaks keelt segavad teineteist ning laps ei õpi korralikult kumbagi. {*Tänapäeva uurimused näitavad aga hoopis teistsugust pilti.|Seetõttu soovitati vanematel rääkida lapsega mitut keelt korraga.|Ka praegu on teadlased selles küsimuses täiesti üksmeelel.} Kakskeelsed lapsed võivad küll alguses mõne sõna hiljem omandada, kuid kooliikka jõudes on vahe enamasti kadunud.',
        '',
        'Psühholoogide sõnul on kakskeelse inimese aju pidevas valmisolekus. Kui inimene räägib ühte keelt, ei lülitu teine keel välja, vaid jääb taustale ootama. {*Seetõttu peab aju kogu aeg otsustama, millist keelt parasjagu kasutada.|Seetõttu unustab inimene kiiresti keele, mida ta parasjagu ei kasuta.|Seetõttu on kakskeelsetel inimestel raske kaht asja korraga teha.} Mõned teadlased usuvad, et just see pidev valik treenib tähelepanu ja oskust ühelt ülesandelt teisele ümber lülituda.',
        '',
        'Huvitavamad on aga katsed, mis puudutavad mõtlemist ennast. Ühes uuringus paluti kakskeelsetel inimestel kirjeldada sama videoklippi kord ühes, kord teises keeles. {*Selgus, et keelest sõltus, millele kirjeldaja rohkem tähelepanu pööras.|Selgus, et mõlemas keeles kirjeldati klippi täpselt ühtemoodi.|Selgus, et osalejad ei suutnud klippi teises keeles üldse kirjeldada.} Ühes keeles rõhutati tegevuse eesmärki, teises tegevust ennast. {*Uurijate arvates peegeldab see keelte grammatilisi erinevusi.|Uurijate arvates tähendab see, et katse ebaõnnestus.|Uurijate arvates olid osalejad lihtsalt väsinud.}',
        '',
        'Sarnaseid tulemusi on saadud ka emotsioonide uurimisel. Paljud kakskeelsed inimesed tunnistavad, et neil on lihtsam vanduda või armastust avaldada ühes kindlas keeles. {*Sageli on selleks keel, milles nad on lapsepõlves tundeid kogenud.|Sageli on selleks keel, mille nad on õppinud kõige hiljem.|Sageli on selleks keel, millel on maailmas kõige rohkem kõnelejaid.} Teises keeles võivad samad sõnad tunduda kaugemad ja vähem isiklikud. {*Mõni psühholoog kasutab seda teadmist isegi teraapias.|Seepärast ei soovitata kakskeelsetel inimestel tundeid väljendada.|Ükski uurija ei ole seda nähtust siiani kirjeldanud.} Kui valus kogemus tundub emakeeles liiga lähedane, võib sellest olla kergem rääkida teises keeles, mis loob vajaliku distantsi.',
        '',
        'Kas see tähendab, et kakskeelne inimene on kaks eri isikut? {*Nii kaugele ei tasu järeldustega siiski minna.|Enamik teadlasi vastab sellele küsimusele kindlalt jaatavalt.|Seda on võimalik kindlaks teha lihtsa testiga.} Pigem on tegemist ühe inimesega, kelle käsutuses on rohkem väljendusvahendeid. Nii nagu kunstnik valib sõltuvalt teemast pliiatsi või pintsli, valib kakskeelne inimene olukorrale sobiva keele. {*Valik ei ole alati teadlik, vaid sünnib sageli automaatselt.|Valiku teeb tema eest alati vestluskaaslane.|Valik on igal juhul pikalt ette planeeritud.}',
        '',
        'Kakskeelsusel on ka varjuküljed. Mõnikord ei leia inimene õiget sõna kummastki keelest ning tunneb, et ei valda täielikult ühtegi. {*Keeleteadlased nimetavad seda tunnet vahel poolkeelsuseks, kuigi mõiste on vaieldav.|Sellist olukorda ei ole kakskeelsetel inimestel kunagi ette tulnud.|Selle vastu aitab ainult ühe keele täielik unustamine.} Uurijate sõnul on see aga enamasti ajutine ega mõjuta keeleoskust pikemas plaanis. {*Kokkuvõttes kaaluvad kakskeelsuse eelised selle puudused selgelt üles.|Kokkuvõttes on kakskeelsusest rohkem kahju kui kasu.|Kokkuvõttes ei ole kakskeelsusel mõtlemisele mingit mõju.}',
      ], 'g_read'),
      B.formtext('c1_001_p_formtext', 'Pane sõnad õigesse vormi.', 'Kirjuta sulgudes olev sõna lünka sellises vormis, nagu lause nõuab. Mõnikord tuleb sõnast moodustada uus sõna.', 'Mitmekeelne Eesti', [
        'Viimastel aastakümnetel on Eesti ühiskond muutunud märksa [mitmekesisemaks] (mitmekesine). Tallinnas elab inimesi enam kui saja eri [rahvusest] (rahvus), kelle keeled ja kombed kohtuvad iga päev tänavatel, koolides ja töökohtades.',
        '',
        'Uute tulijate [kohanemine] (kohanema) ei sõltu ainult keeleoskusest, vaid ka sellest, kuidas neid [vastu võetakse] (vastu võtma). Uuringute järgi tunneb ligi kolmandik uussisserändajatest end esimestel aastatel [tõrjutuna] (tõrjutud).',
        '',
        'Paljud neist on leidnud oma [kuuluvustunde] (kuuluvustunne) just keeleõppe kaudu. Kursustel [omandatakse] (omandama) mitte ainult grammatikat, vaid ka teadmisi kohalikust kultuurist ja [suhtlustavadest] (suhtlustava).',
        '',
        'Eksperdid rõhutavad, et lõimumine on vastastikune protsess. Ka põliselanikelt eeldatakse [avatust] (avatus) ja valmisolekut uusi naabreid [mõista] (mõistma), isegi kui nende kombed tunduvad esialgu võõrad.',
      ], 'g_vocab'),
      B.listening('c1_001_p_news', 'Kuula uudist.', 'Kuula uudislõiku kaks korda. Vasta igale küsimusele lühidalt (1–3 sõna).', [
        'Tere õhtust, algavad uudised. Statistikaameti värske uuringu järgi räägib juba iga kolmas Eesti elanik igapäevaselt vähemalt kahte keelt.',
        'Kümme aastat tagasi oli selliseid inimesi ligikaudu iga neljas.',
        'Kõige kiiremini on kasvanud nende noorte arv, kes kasutavad kodus üht keelt ning koolis või tööl teist.',
        'Uuringu juhi Maarja Lepiku sõnul on muutuse taga peamiselt ränne ja segaperede arvu kasv.',
        'Tema hinnangul ei tähenda kakskeelsuse levik, et eesti keele positsioon nõrgeneks, sest eesti keele oskus on samal ajal paranenud kõigis vanuserühmades.',
        'Uuringust selgus ka, et kakskeelsed vastajad hindavad oma heaolu keskmisest kõrgemalt, kuid tunnevad sagedamini, et neil tuleb oma kuuluvust teistele tõestada.',
        'Haridus- ja Teadusministeerium kavatseb tulemusi kasutada uue keeleõppe arengukava koostamisel, mis peaks valmima järgmise aasta kevadeks.',
        'Ministeeriumi esindaja sõnul pööratakse kavas senisest rohkem tähelepanu täiskasvanute keeleõppele ja tasuta kursustele väiksemates linnades.',
        'Narva linnavalitsus teatas samal päeval, et avab sügisel uue keelemaja, kus saab eesti keelt harjutada vestlusklubides ja töötubades.',
        'Keelemaja on avatud kõigile ning esimesel aastal on kõik tegevused tasuta.',
      ], [
        'Kui suur osa Eesti elanikest räägib uuringu järgi iga päev vähemalt kahte keelt? [iga kolmas|kolmandik]',
        'Kui suur osa elanikest rääkis kahte keelt veel kümme aastat tagasi? [iga neljas|neljandik]',
        'Millise rühma arv on uuringu järgi kõige kiiremini kasvanud? [noorte|kakskeelsete noorte]',
        'Millised on uuringu juhi sõnul muutuse kaks peamist põhjust? [ränne ja segapered|ränne ja segaperede kasv]',
        'Kuidas hindavad kakskeelsed vastajad uuringu järgi oma heaolu? [keskmisest kõrgemalt|kõrgemalt]',
        'Millal peaks uus keeleõppe arengukava valmima? [järgmise aasta kevadeks|järgmisel kevadel]',
        'Mille avab Narva linnavalitsus sügisel eesti keele harjutamiseks? [keelemaja|uue keelemaja]',
      ], 'g_read'),
      B.transformation('c1_001_p_nom', 'Ametlik, nimisõnaline stiil.', 'Kirjuta lause ümber ametlikus, nimisõnalises stiilis antud sõna abil. Näidisvastus on üks võimalus.', [
        ['Kuna inimesed rändavad viimastel aastakümnetel üha rohkem, muutub ka Eesti ühiskond järjest mitmekeelsemaks.', 'rände kasv', 'Rände kasvu tõttu muutub ka Eesti ühiskond viimastel aastakümnetel järjest mitmekeelsemaks.'],
        ['Kui väike laps õpib kaht keelt korraga, võib ta alguses mõningaid sõnu teistest hiljem omandada.', 'samaaegne õppimine', 'Kahe keele samaaegne õppimine võib väikesel lapsel alguses sõnavara omandamist mõnevõrra aeglustada.'],
        ['Uurijad analüüsisid põhjalikult, kuidas kakskeelsed inimesed oma tundeid eri olukordades väljendavad.', 'väljendamine', 'Uurijad analüüsisid põhjalikult kakskeelsete inimeste tunnete väljendamist eri olukordades ja keeltes.'],
        ['Kui eesti keele oskus paraneb, väheneb paljude inimeste tunne, et ühiskond neid tõrjub.', 'paranemine', 'Eesti keele oskuse paranemine vähendab paljude inimeste tunnet, et ühiskond neid tõrjub.'],
        ['Ministeerium otsustas eelmisel kuul, et täiskasvanute keeleõppesse investeeritakse järgmisel aastal rohkem.', 'otsus', 'Ministeerium tegi eelmisel kuul otsuse suurendada järgmisel aastal investeeringuid täiskasvanute keeleõppesse.'],
        ['Paljud inimesed kardavad avalikult eksida ja seepärast eelistavad nad pigem vaikida.', 'hirm', 'Avaliku eksimise hirm paneb paljud inimesed vestluses pigem vaikima kui rääkima.'],
        ['Riik toetab seda, et tasuta keelekursused oleksid kättesaadavad ka väiksemates linnades ja maapiirkondades.', 'kättesaadavus', 'Riik toetab tasuta keelekursuste kättesaadavust ka väiksemates linnades ja maapiirkondades.'],
        ['Kui uusi tulijaid võetakse töökohas hästi vastu, kohanevad nad uues keskkonnas tunduvalt kiiremini.', 'vastuvõtt', 'Hea vastuvõtt töökohas kiirendab uute tulijate kohanemist uues keskkonnas tunduvalt.'],
        ['Paljud lapsevanemad muretsevad, et nende laps võib võõrkeelses keskkonnas oma emakeele aegamööda unustada.', 'mure', 'Paljudel lapsevanematel on mure lapse emakeele aegamööda unustamise pärast võõrkeelses keskkonnas.'],
        ['Värske uuring näitas selgelt, et kakskeelsed vastajad hindavad oma heaolu keskmisest kõrgemalt.', 'tulemused', 'Värske uuringu tulemused näitasid kakskeelsete vastajate keskmisest kõrgemat heaoluhinnangut.'],
      ], 'full', 'g_notice'),
      TR('c1_001_p_tr', ['Раньше многие считали, что два языка мешают ребёнку нормально развиваться и учиться.', 'Современные исследования показывают, что двуязычные дети к школьному возрасту догоняют сверстников.', 'Мозг двуязычного человека постоянно решает, какой язык использовать в данный момент.', 'Многим людям легче выражать сильные чувства на языке, на котором они выросли.', 'Второй язык иногда помогает создать дистанцию, когда о боли говорить слишком тяжело.', 'Это вовсе не значит, что двуязычный человек — это две разные личности.', 'Иногда человек не находит нужного слова ни на одном из своих языков.', 'По мнению учёных, такое ощущение обычно временное и с годами проходит.', 'Выбор языка в разговоре часто происходит автоматически, без сознательного решения.', 'В итоге преимущества двуязычия явно перевешивают его недостатки.']),
      B.speaking('c1_001_p_mono', 'Ettekanne: keeled minu töös.', 'Valmista 3 minutit ette ja esita 2-minutiline ettekanne (sissejuhatus, teemaarendus, kokkuvõte). Paariline esitab pärast 1–2 küsimust ja sina vastad lühidalt.', ['Milliseid keeli kasutatakse sinu töövaldkonnas ja milleks?', 'Millal on mitme keele oskus eelis, millal takistus?', 'Too üks üldistav näide oma valdkonnast.', 'Milline on sinu kokkuvõte?'], [120, 210], ['Minu ettekanne käsitleb…', 'Esiteks … teiseks …', 'Kokkuvõtteks võib öelda, et…', 'Hea küsimus — täpsustan…']),
    ],
    transfer: [
      B.text('c1_001_t_situation', 'Uus olukord', 'Kultuuriajakiri kogub lugusid sarja „Mitu keelt, üks inimene”. Palutakse kirjutada isiklik, kuid analüütiline lugu sellest, kuidas keeled on kujundanud autori identiteeti, ning osaleda raadiovestluses. Lugu peab olema aus, nüansirikas ja ilma klišeedeta, sest ajakiri soovib näidata, et mitmekeelsus on keerulisem kui lihtne „rikkus” või „probleem”.'),
      B.reading('c1_001_t_read', 'Loe arvamuslugu.', 'Loe ajakirja eelmise numbri arvamuslugu. Sinu lugu ja raadiovestlus vastavad sellele.', 'Kas „hea eesti keel” on uus barjäär?', [
        'Eestis armastatakse kiita: „Te räägite nii hästi eesti keelt!” Lause on heatahtlik, kuid tasub küsida, mida see tegelikult ütleb. Kui kiitust kuuleb inimene, kes on siin sündinud ja kogu elu eesti keeles õppinud, märgib see pigem piiri: sina oled ikkagi teine, kes on meie keele ära õppinud.',
        '',
        'Keeleõpetajad kinnitavad, et täiskasvanud õppija suurim takistus ei ole grammatika, vaid hirm. Paljud nende õpilased oskavad eesti keelt piisavalt, et poes, arsti juures või koosolekul hakkama saada, kuid lülituvad esimesel võimalusel vene või inglise keelele, sest kardavad vestluskaaslase kannatamatust. Kui teenindaja vastab aktsendiga küsimusele kohe inglise keeles, on ta küll viisakas, kuid võtab õppijalt võimaluse harjutada.',
        '',
        'Viimastel aastatel on keeleoskusest saanud avalikus arutelus omamoodi mõõdupuu. Töökuulutustes nõutakse sageli „laitmatut eesti keelt”, kuigi töö ise seda ei eelda, ja keelevead sotsiaalmeedias muutuvad kiiresti naeruvääristamise põhjuseks. Selline hoiak võib heidutada just neid, kes on keele õppimisse kõige rohkem panustanud. Kes kardab eksida, see vaikib, ja kes vaikib, see ei arene.',
        '',
        'Samas oleks lihtsustav väita, et kõrged nõuded on üksnes takistus. Riigikeele oskus on paljudes ametites hädavajalik ning selge ja täpne väljendus on austus kuulaja vastu. Küsimus ei ole seega selles, kas nõuda head keelt, vaid selles, kuidas seda teha. Kas me näeme aktsenti vea või rikkusena? Kas parandame, et aidata, või selleks, et näidata, kes on peremees?',
        '',
        'Tööandjad, kellega rääkisin, kirjeldavad olukorda kahetiselt. Ühelt poolt soovivad nad töötajaid, kes suudavad kliendiga sujuvalt suhelda ja ametlikke dokumente vigadeta koostada. Teiselt poolt tunnistavad mitmed, et nende kõige väärtuslikumad töötajad on just need, kes räägivad aktsendiga, kuid tunnevad nii eesti kui ka vene klientide maailma. Üks personalijuht ütles mulle, et ta ei otsi enam laitmatut keelt, vaid inimest, kes julgeb küsida, kui ta millestki aru ei saa.',
        '',
        'Mõnes riigis on populaarseks muutunud kampaaniad, mille raames kannavad inimesed rinnamärki, mis annab teada, et nendega võib rääkida aeglaselt ja lihtsas keeles. Selline väike žest annab õppijale märku, et vigu ei karistata ja et ka poolik lause on vestluse algus, mitte selle lõpp. Ka Eestis korraldavad mitmed raamatukogud ja kohvikud keeleõhtuid, kus põliselanikud ja keeleõppijad räägivad vabalt, ilma et keegi hindeid paneks.',
        '',
        'Mitmekeelse ühiskonna tugevus ei seisne selles, et kõik räägiksid ühtmoodi, vaid selles, et igaüks julgeks rääkida. Kui tahame, et eesti keel jääks elavaks ja kasvaks, peame looma ruumi ka nendele, kelle keeles kõlab veel teine meloodia. Keel ei kuulu ainult neile, kes on selle kodust kaasa saanud, vaid kõigile, kes seda iga päev kasutavad ja selle kaudu Eestit oma koduks muudavad.',
      ].join('\n'), [['Miks võib kompliment „räägite hästi eesti keelt” mõjuda piirina?', 'see rõhutab, et kõneleja on ikkagi võõras|see märgib, et inimene ei ole oma'], ['Kuidas mõjutab vigade naeruvääristamine keeleõppijat autori arvates?', 'ta kardab eksida, vaikib ega arene|see heidutab ja paneb vaikima'], ['Kuidas kirjeldavad tööandjad oma ootusi töötajate keeleoskusele?', 'kahetiselt: soovivad head keelt, kuid hindavad julgust ja kahe kultuuri tundmist|nad ei otsi laitmatut keelt, vaid julgust küsida'], ['Millist vastuargumenti autor ise tunnistab?', 'riigikeele oskus on paljudes ametites vajalik|selge keel on austus kuulaja vastu'], ['Mida näitavad autori arvates rinnamärgiga kampaaniad ja keeleõhtud?', 'et vigu ei karistata ja poolik lause on vestluse algus|et õppijale tuleb luua turvaline võimalus rääkida'], ['Milles näeb autor mitmekeelse ühiskonna tugevust?', 'et igaüks julgeks rääkida|julguses rääkida, mitte ühetaolisuses']], 'g_read'),
      B.rolecards('c1_001_t_radio', 'Raadiovestlus.', 'Rääkige 6 minutit. Saatejuht küsib ootamatuid ja isiklikke küsimusi.',
        'Oled loo autor. Vasta nüansirikkalt, too näiteid ja ära lase end suruda lihtsustatud vastusesse („kas sa oled siis eestlane või venelane?”).', 'Oled saatejuht. Küsi: Kas sa tunned end kusagil täielikult kodus? Mida kaotasid, kui hakkasid eesti keeles mõtlema? Kas lastele annaksid edasi mõlemad keeled? Esita üks provokatiivne küsimus.',
        ['See ei ole päris nii lihtne…', 'Teatud mõttes…', 'Minu kogemus viitab sellele, et…'], ['Aga kas sa ei arva, et…?', 'Mida sa sellega täpselt mõtled?', 'Kas sa võiksid tuua näite?']),
      B.speaking('c1_001_t_say', 'Kõne: 3 min ettevalmistust, 2 min rääkimist.', 'Räägi 2 minutit (sissejuhatus, arendus, kokkuvõte), seejärel vasta partneri küsimusele: kas identiteet on midagi, mida inimene valib, või midagi, mis talle antakse? Esita mõlemad seisukohad ja oma kaalutud järeldus.', ['Mis räägib valiku poolt?', 'Mis räägib selle vastu?', 'Too näide.', 'Mis on sinu järeldus ja millised on selle piirid?'], [150, 210]),
      B.letter('c1_001_t_letter', 'Lugu ajakirjale (220–260 sõna).', 'Kirjuta lugu „Mitu keelt, üks inimene” (sissejuhatus, teemaarendus, kokkuvõte). Ole isiklik ja analüütiline, vasta ka arvamusloo autorile, väldi klišeesid ja näita kahtlusi.', 'Pealkiri:', 'Autor:', [220, 260]),
      B.rubric('c1_001_t_rubric', 'Hinda lugu Harno C1 kriteeriumide järgi.', 'Märgi, mis on olemas; puuduv osa paranda enne esitamist.', ['Ülesande täitmine: teema on arendatud, seisukoht on põhjendatud konkreetsete kogemustega.', 'Ülesehitus ja sidusus: sissejuhatus, teemaarendus ja kokkuvõte; lõigud on loogiliselt seotud.', 'Keelekasutus: sõnavara on täpne ja mitmekesine, grammatika ja õigekiri on korrektsed.', 'Stiil: isiklik, kuid analüütiline; klišeesid ei ole, kujund on läbiv.', 'Pikkus 220–260 sõna.']),
    ],
  },

  'est-c1-002': {
    title: 'Väärtused, valikud ja prioriteedid',
    canDo: 'Ma põhjendan keerukaid valikuid, võrdlen väärtushinnanguid ning väljendan kõhklust, reservatsiooni ja nüansse (pigem, mõnevõrra, teatud tingimustel, ei saa välistada).',
    template: 'v3',
    discover: [
      B.listening('c1_002_d_debate', 'Kuula raadiodebatti.', 'Kuula saadet üks kord, nagu Harno C1 eksamil. Täida kuulates märkmed; küsimustele vastad järgmises ülesandes.', [
        'Saatejuht: Tere õhtust! Saates „Mõttevahetus” arutame täna küsimust, mis tekitab peredes ja töökohtades palju vaidlusi: kas noored ei taha enam pingutada või on nad lihtsalt targemad kui nende vanemad? Stuudios on tööpsühholoog Kadri Tamm ja ettevõtja Rein Kask. Rein, te kirjutasite hiljuti, et noortel puudub töökultuur. Mida te sellega mõtlesite?',
        'Rein Kask: Ma ei taha üldistada, aga minu kogemus on üsna selge. Kui ma kümme aastat tagasi töökuulutuse avaldasin, küsiti kõigepealt, mida töö sisaldab. Täna küsitakse esimesena, kas saab kodust töötada ja mitu päeva nädalas. See ei ole minu meelest halb küsimus, kuid kui see on esimene ja ainus küsimus, tekib mul kahtlus, kas inimest huvitab üldse töö ise.',
        'Saatejuht: Kadri, kas see kahtlus on põhjendatud?',
        'Kadri Tamm: Osaliselt küll, kuid ma tõlgendaksin sama käitumist teisiti. Uuringud näitavad, et noored ei ole vähem töökad, vaid nad on näinud oma vanemaid läbi põlemas. Paljud neist kasvasid peredes, kus isa või ema töötas õhtuti ja nädalavahetustel ning maksis selle eest tervisega. Kui noor inimene küsib paindlikkuse kohta, ei küsi ta tingimata vähem tööd, vaid kontrolli oma aja üle.',
        'Rein Kask: Aga kontroll tuleb välja teenida. Minu esimesel töökohal ei küsinud keegi, mida mina tahan. Pidin kõigepealt näitama, et olen usaldusväärne.',
        'Kadri Tamm: Ja kas see oli hea süsteem?',
        'Rein Kask: Ei saa välistada, et mitte kõige parem. Aga see õpetas distsipliini.',
        'Saatejuht: Kas siin ei ole tegemist ka põlvkondade erineva arusaamaga edust?',
        'Kadri Tamm: Kindlasti. Vanemale põlvkonnale tähendas edu sageli stabiilsust ja positsiooni. Nooremad räägivad pigem tähendusest: kas minu töö muudab midagi? Huvitav on see, et kui töö on nende jaoks tähenduslik, on nad valmis pingutama vähemalt sama palju kui eelmised põlvkonnad.',
        'Rein Kask: Selles olen teiega teatud määral nõus. Meie ettevõtte kõige pühendunumad töötajad on noored, kes töötavad keskkonnaprojektidega. Nemad jäävad vajaduse korral ka õhtuks.',
        'Saatejuht: Mida peaksid tööandjad siis tegema?',
        'Rein Kask: Pigem selgitama, miks mingi töö on oluline, mitte ainult käskima. Seda pean ma ise veel õppima.',
        'Kadri Tamm: Ja looma tingimused, kus pingutus ei tähenda tervise kaotamist. Paindlikkus ja nõudlikkus ei välista teineteist.',
        'Saatejuht: Kas noored on siis lõpuks targemad kui nende vanemad?',
        'Kadri Tamm: Ma ütleksin, et nad on õppinud oma vanemate vigadest. Seda ei saa neile ette heita.',
        'Rein Kask: Ja vanemad on omakorda õppinud, et ilma pingutuseta ei sünni midagi. Ehk peaksime üksteiselt rohkem õppima.',
        'Saatejuht: Aitäh mõlemale!',
      ], [
        'Rein Kase sõnul küsitakse täna töökuulutuse peale kõigepealt, kas saab [kodust töötada|kodus töötada].',
        'Kadri Tamme hinnangul ei küsi noored paindlikkust soovides vähem tööd, vaid [kontrolli oma aja üle|kontrolli].',
        'Ettevõtte kõige pühendunumad noored töötavad Rein Kase sõnul [keskkonnaprojektidega].',
        'Kadri Tamme sõnul ei välista paindlikkus ja [nõudlikkus] teineteist.',
      ], 'g_read'),
      B.choice('c1_002_d_mc', 'Vali õige vastus.', 'Vali debati põhjal õige vastus (Harno C1 kuulamise 2. ülesanne).', [
        ['Miks kahtleb Rein Kask mõne noore töökandidaadi huvis töö vastu?', 'Paindlikkus on nende esimene ja ainus küsimus.', 'Nad ei taha kunagi kodust töötada.', 'Nad küsivad liiga palju töö sisu kohta.'],
        ['Kuidas tõlgendab Kadri Tamm noorte küsimusi paindliku töö kohta?', 'Nad soovivad kontrolli oma aja üle.', 'Nad tahavad töötada võimalikult vähe.', 'Nad ei usalda oma tööandjaid.'],
        ['Mille põhjal on noored Kadri Tamme sõnul oma hoiakud kujundanud?', 'Nad on näinud oma vanemaid läbi põlemas.', 'Nad on lugenud palju teadusuuringuid.', 'Nad on töötanud pikalt välismaal.'],
        ['Mida pidi Rein Kask oma esimesel töökohal kõigepealt tõestama?', 'et ta on usaldusväärne', 'et ta oskab kodust töötada', 'et ta tunneb ettevõtte ajalugu'],
        ['Kuidas suhtub Rein Kask tagantjärele oma esimese töökoha korraldusse?', 'Ta tunnistab, et see ei pruukinud olla parim.', 'Ta peab seda ainsaks õigeks süsteemiks.', 'Ta ei mäleta sellest enam midagi.'],
        ['Mida tähendas edu Kadri Tamme sõnul vanemale põlvkonnale?', 'stabiilsust ja positsiooni', 'tähenduslikku tööd', 'paindlikku tööaega'],
        ['Millal on noored Kadri Tamme sõnul valmis eriti palju pingutama?', 'kui töö on nende jaoks tähenduslik', 'kui palk on keskmisest kõrgem', 'kui juht neid pidevalt kontrollib'],
        ['Milline näide paneb Rein Kase psühholoogiga osaliselt nõustuma?', 'keskkonnaprojektide noorte pühendumus', 'tema enda laste kogemus', 'uue töökuulutuse vastused'],
        ['Mida peaksid tööandjad Rein Kase arvates senisest rohkem tegema?', 'selgitama, miks töö on oluline', 'maksma noortele rohkem palka', 'lubama kõigil kodust töötada'],
        ['Milline on vestluse üldine järeldus, milleni mõlemad külalised jõuavad?', 'Põlvkonnad võiksid teineteiselt õppida.', 'Noored on vanematest selgelt laisemad.', 'Paindlikkus ja nõudlikkus välistavad teineteise.'],
      ], 'full', 'g_read'),
      B.notice('c1_002_d_notice', 'Märka: kõhklus, reservatsioon, nüanss.', ['Osaline nõustumine: **Mõlemal poolel on mõnevõrra õigus, kuid…** · **Pigem küll, ehkki…**', 'Võimalus: **Ei saa välistada, et…** · **On võimalik, et…** · **Võib oletada, et…**', 'Piirang: **Teatud juhtudel…** · **Teatud tingimustel…** · **Mitte alati, kuid sageli…**', 'Reservatsioon: **Ma ei taha siiski väita, et…** · **See ei tähenda, et…**', 'Kaalutud järeldus: **Kui pean kokku võtma, siis ütleksin, et…**'], 'full'),
      B.transformation('c1_002_d_trans', 'Kategoorilisest kaalutletuks.', 'Kirjuta kategooriline väide ümber kaalutletud väiteks antud väljendiga. Näidisvastus on üks võimalus.', [
        ['Noored on tänapäeval laisad ega taha enam pingutada.', 'ma ei taha väita', 'Ma ei taha väita, et noored on laisad, kuid mõne puhul peidab soov tasakaalu järele ka mugavust.'],
        ['Raha ei too inimesele õnne.', 'pigem … kui', 'Raha on õnne jaoks pigem eeltingimus kui põhjus, sest pärast teatud piiri see rahulolu enam ei suurenda.'],
        ['Ületunnid on alati halvad.', 'teatud juhtudel', 'Teatud juhtudel on ületunnid vältimatud, kuid pikaajaliselt kahjustavad need tervist ja suhteid.'],
        ['Vanem põlvkond oli töökam kui noored.', 'see ei tähenda', 'Vanem põlvkond töötas rohkem tunde, kuid see ei tähenda, et nad oleksid oma tööd rohkem armastanud.'],
        ['Tähenduslik töö teeb inimese õnnelikuks.', 'ei saa välistada', 'Ei saa välistada, et tähenduslik töö on õnne üks olulisemaid allikaid, kuid ainuke see kindlasti ei ole.'],
        ['Väärtused on viimase kümne aastaga täielikult muutunud.', 'kui pean kokku võtma', 'Kui pean kokku võtma, siis ütleksin, et muutunud on pigem tingimused kui väärtused ise.'],
        ['Kaugtöö on kõigile parem kui kontoris töötamine.', 'sõltub', 'See, kas kaugtöö on parem, sõltub suuresti töö iseloomust ja inimese elukorraldusest.'],
        ['Noored ei taha kunagi juhi vastutust võtta.', 'mitte alati, kuid sageli', 'Mitte alati, kuid sageli eelistavad noored vastutust, mille tähendust nad ise mõistavad.'],
        ['Ettevõtjad ei hooli töötajate tervisest.', 'osaliselt', 'Osaliselt on see etteheide õigustatud, kuid paljud ettevõtjad on hakanud töötajate heaolu teadlikult toetama.'],
        ['Paindlik töö tähendab alati vähem tööd.', 'teatud tingimustel', 'Teatud tingimustel võib paindlik töö tähendada hoopis rohkem tööd, sest piir töö ja vaba aja vahel kaob.'],
      ], 'full', 'g_notice'),
      B.gaps('c1_002_d_gaps', 'Nüansi sõnad.', 'Kirjuta sobiv väljend, vajaduse korral muuda vormi. Kaks väljendit jääb üle: pigem, mõnevõrra, teatud tingimustel, ei saa välistada, see ei tähenda, kaalukas, osaliselt, sõltuma, eeldama, paratamatult, kindlasti, alati.', [
        'Uue töö pakkumine oli ahvatlev, kuid [pigem] tundus see mulle lühiajalise lahendusena kui tõelise võimalusena.',
        'Olen sinuga [mõnevõrra|osaliselt] nõus, ent minu kogemus on siiski veidi teistsugune.',
        '[Teatud tingimustel] oleksin valmis kolima välismaale, näiteks siis, kui pere saaks minuga kaasa tulla.',
        '[Ei saa välistada], et otsus, mis täna tundub vale, osutub mõne aasta pärast õigeks.',
        'Ta loobus karjäärist, kuid [see ei tähenda], et ta oleks oma valikut hiljem kahetsenud.',
        'Lapse heaolu oli otsuse tegemisel kõige [kaalukam] argument, mis kaalus üles isegi palga.',
        'Kas noored on vanematest targemad, [sõltub] suuresti sellest, mida me tarkuse all mõtleme.',
        'Saatejuhiga olen [osaliselt|mõnevõrra] nõus, kuid tema järeldus tundub mulle liiga kiirustatud.',
        'Uus ametikoht [eeldaks] minult palju pikemaid päevi, kui ma praegu suudan pakkuda.',
        'Kui üks töötaja põleb läbi, kannatab [paratamatult] ka kogu meeskonna töö ja õhkkond.',
      ], '', 'full', 'g_vocab'),
      B.speaking('c1_002_d_say', 'Minu prioriteedid.', 'Räägi 2–3 minutit: millised on sinu elus kolm kõige olulisemat väärtust ja kuidas need mõnikord omavahel konfliktis on? Kasuta kõhkluse ja reservatsiooni väljendeid.', ['Millised on sinu kolm väärtust?', 'Millal need on omavahel konfliktis?', 'Kuidas sa valid?', 'Kas su prioriteedid on aja jooksul muutunud?'], [120, 210], ['pigem', 'teatud tingimustel', 'ma ei taha väita', 'kui pean kokku võtma']),
      B.writing('c1_002_d_write', 'Kellega oled nõus?', 'Kirjuta 8–12 lauset: kumma külalisega oled rohkem nõus ja miks? Too üks näide oma elust ja kasuta vähemalt kolme kaalutleva väite väljendit.', [8, 12], ['osaliselt nõus', 'ei saa välistada', 'see ei tähenda', 'kui pean kokku võtma'], 3),
    ],
    practice: [
      B.formtext('c1_002_p_formtext', 'Pane sõnad õigesse vormi.', 'Kirjuta sulgudes olev sõna lünka sellises vormis, nagu lause nõuab. Mõnikord tuleb sõnast moodustada uus sõna.', 'Neljapäevane töönädal', [
        'Mitmes Euroopa riigis on viimastel aastatel [katsetatud] (katsetama) neljapäevast töönädalat, mille puhul töötajad teevad sama palga eest vähem tunde. Katsete [tulemused] (tulemus) on olnud üllatavalt positiivsed.',
        '',
        'Enamik osalenud ettevõtteid teatas, et töö [tõhusus] (tõhus) ei langenud, ning paljudes kasvas see isegi. Töötajad olid vähem [stressis] (stress) ja võtsid harvem haiguslehte.',
        '',
        'Kriitikud hoiatavad siiski, et kõikides valdkondades ei ole selline [korraldus] (korraldama) võimalik. Haiglates, koolides ja teeninduses tähendaks lühem nädal [paratamatult] (paratamatu) uute töötajate palkamist.',
        '',
        'Lisaks [eeldab] (eeldama) mudel, et töötajad suudavad oma aega senisest paremini planeerida. Mõne inimese jaoks võib tihedam töögraafik osutuda hoopis [koormavamaks] (koormav) kui varasem viiepäevane nädal.',
        '',
        'Seetõttu soovitavad eksperdid alustada [ettevaatlikult] (ettevaatlik) ja hinnata tulemusi vähemalt pool aastat, enne kui teha lõplik [otsus] (otsustama).',
      ], 'g_vocab'),
      B.cloze('c1_002_p_cloze', 'Vali lünka sobiv lause.', 'Loe artiklit. Igas lüngas on kolm lauset: vali see, mis sobib teksti sisu ja loogikaga (Harno C1 lugemise 2. ülesanne).', 'Miks me kahetseme oma valikuid?', [
        'Iga päev teeb inimene sadu otsuseid, millest enamik on nii väikesed, et me ei märka neidki. Suurte valikute ees, nagu töökoha vahetus või kolimine, tunneme end aga sageli halvatuna. {*Psühholoogid seletavad seda osaliselt kahetsuse hirmuga.|Psühholoogid peavad seda täiesti juhuslikuks nähtuseks.|Psühholoogid soovitavad selliseid otsuseid mitte kunagi teha.} Me ei karda mitte ainult halba tulemust, vaid ka tunnet, et oleksime pidanud teisiti valima.',
        '',
        'Uuringud näitavad huvitavat erinevust lühikese ja pika aja vahel. {*Lühiajaliselt kahetseme rohkem tegusid, mille tegime.|Lühiajaliselt ei kahetse inimesed peaaegu mitte midagi.|Lühiajaliselt kahetseme ainult neid otsuseid, mis tegid teistele haiget.} Kui aga vaatame tagasi aastakümnete pärast, kahetseme pigem seda, mida jätsime tegemata: reisi, mis jäi ära, või kutset, millest loobusime. {*Tegemata jäänud võimalused jäävad mällu kauemaks, sest nende tulemust ei saa kunagi teada.|Tegemata jäänud võimalused ununevad kiiremini kui tehtud vead.|Tegemata jäänud võimalusi ei pea keegi oluliseks.}',
        '',
        'Teine põhjus, miks valikud on rasked, on valikute rohkus. Kui poes on kaks moosisorti, valime kiiresti ja oleme rahul. {*Kui sorte on kakskümmend, ostame sageli hoopis vähem.|Kui sorte on kakskümmend, ostame alati kõige kallima.|Kui sorte on kakskümmend, ei märka me erinevust üldse.} Sama kehtib ka elu suurte otsuste kohta: mida rohkem võimalusi, seda suurem on kahtlus, kas valisime parima.',
        '',
        'Kuidas siis otsustada targemalt? {*Esimene soovitus on eristada olulisi otsuseid ebaolulistest.|Esimene soovitus on jätta kõik otsused teiste hooleks.|Esimene soovitus on mitte kunagi oma otsust muuta.} Väikeste valikute puhul tasub leppida esimese piisavalt hea variandiga ega otsida täiuslikku. Suurte otsuste puhul aitab, kui sõnastada enne valimist oma tähtsamad väärtused. {*Siis on lihtsam hinnata, milline variant neile kõige paremini vastab.|Siis ei ole vaja enam ühtegi varianti kaaluda.|Siis teeb otsuse meie eest keegi teine.}',
        '',
        'Kasulik on ka mõelda, kuidas me oma otsust viie aasta pärast põhjendaksime. {*Selline vaatenurk aitab eristada hetke emotsiooni pikaajalisest eesmärgist.|Selline vaatenurk muudab iga otsuse automaatselt õigeks.|Selline vaatenurk sobib ainult väga noortele inimestele.} Psühholoogid rõhutavad aga, et täiuslikku otsust ei ole olemas. {*Iga valik tähendab millestki loobumist ja see on loomulik.|Iga valik on alati parem kui eelmine.|Iga valiku võib hiljem tasuta tagasi võtta.}',
        '',
        'Lõpuks sõltub rahulolu sageli vähem otsusest endast kui sellest, kuidas me sellega edasi elame. {*Kes suudab oma valikule pühenduda, on tavaliselt õnnelikum kui see, kes pidevalt kahtleb.|Kes valib kiiresti, kahetseb alati rohkem kui see, kes kaalub.|Kes ei vali üldse, on uuringute järgi kõige õnnelikum.} Kahetsus ei ole seega vaenlane, vaid õppetund, mis aitab järgmisel korral paremini valida. {*Seega tasub endale vigu andestada sama heldelt kui teistele.|Seega tuleks iga viga kohe kõigile avalikult tunnistada.|Seega ei tohiks inimene kunagi midagi kahetseda.}',
      ], 'g_read'),
      B.listening('c1_002_p_lecture', 'Kuula loengut.', 'Kuula loengut üks kord ja tee märkmeid. Täida kuulates lüngad; pärast kirjutad loengu peamised mõtted.', [
        'Lektor: Head kuulajad, tänases loengus räägin sellest, kuidas inimese väärtused kujunevad ja miks need muutuvad aeglasemalt, kui meile tundub.',
        'Väärtused on sügavad veendumused selle kohta, mis on elus oluline: näiteks turvalisus, vabadus, õiglus või pere.',
        'Erinevalt hoiakutest ja arvamustest on väärtused suhteliselt püsivad ning need kujunevad peamiselt lapsepõlves ja noorukieas.',
        'Esimene oluline mõjutaja on perekond. Laps ei õpi väärtusi niivõrd vanemate sõnadest kui nende tegudest.',
        'Kui vanemad räägivad aususest, kuid ise valetavad, jätab tegu sügavama jälje kui jutt.',
        'Teine mõjutaja on ühiskond, milles inimene kasvab. Sotsioloogid on näidanud, et ebakindlatel aegadel üles kasvanud põlvkonnad hindavad rohkem turvalisust ja materiaalset kindlust.',
        'Need, kes on kasvanud rahu ja heaolu tingimustes, peavad aga olulisemaks eneseteostust ja võimalust ise valida.',
        'Seda erinevust on näha ka Eestis: üheksakümnendatel tööle asunud põlvkond rõhutab sageli stabiilsust, praegused kahekümneaastased aga paindlikkust ja tähendust.',
        'Kolmas tegur on haridus ja kokkupuude teiste kultuuridega. Mida rohkem inimene reisib ja suhtleb teistsuguste inimestega, seda paindlikumaks muutub tema arusaam õigest ja valest.',
        'Siiski ei tähenda see, et väärtused kaoksid. Pigem muutub nende tähtsuse järjekord.',
        'Väärtused võivad elu jooksul muutuda ka suurte sündmuste mõjul: lapse sünd, raske haigus või töökaotus panevad paljusid oma prioriteete ümber hindama.',
        'Uuringute järgi muutuvad inimesed vanusega mõnevõrra tagasihoidlikumaks ja hindavad rohkem suhteid kui saavutusi.',
        'Lõpetuseks tahan rõhutada, et väärtuste konflikt ei ole halb. Kui kaks olulist väärtust omavahel põrkuvad, sunnib see meid mõtlema, mis on meile tõesti tähtis.',
        'Just sellistes olukordades kujuneb isiksus, sest valik näitab, kes me oleme. Aitäh kuulamast!',
      ], [
        'Lektori sõnul on väärtused erinevalt hoiakutest ja arvamustest suhteliselt [püsivad].',
        'Laps õpib väärtusi lektori sõnul eelkõige vanemate [tegudest].',
        'Ebakindlatel aegadel üles kasvanud põlvkonnad hindavad rohkem [turvalisust|turvalisust ja materiaalset kindlust].',
        'Mida rohkem inimene reisib, seda [paindlikumaks] muutub tema arusaam õigest ja valest.',
        'Vanusega hakkavad inimesed lektori sõnul hindama rohkem suhteid kui [saavutusi].',
      ], 'g_read'),
      B.writing('c1_002_p_notes', 'Konspekt: 10 peamist mõtet.', 'Kirjuta loengu põhjal 10 olulisemat mõtet, igaüks ühe-kahe lausega, nii et lugeja saaks kogu loengust ülevaate (Harno C1 kuulamise 3. ülesanne).', [10, 14], ['väärtused on', 'esimene mõjutaja', 'lektori sõnul', 'kokkuvõttes'], 3),
      B.errorfix('c1_002_p_fix', 'Liigne kõhklus.', 'Kirjuta lause selgemaks: jäta alles üks täpne nüanss ja lõpeta mõte.', [
        ['Võib-olla on teatud mõttes ehk mõnevõrra nii, et raha on kuidagi tähtis.', 'Raha on teatud piirini tähtis, sest see annab inimesele turvatunde ja valikuvabaduse.'],
        ['Ma ei ole kindel, aga võib-olla ehk peaks kaaluma kolimist.', 'Kolimist tasub kaaluda, kuid alles pärast põhjalikku arutelu kogu perega.'],
        ['Pigem võib-olla mõnevõrra eelistan kindlat tööd.', 'Praegusel eluetapil eelistan pigem kindlat tööd, mis jätab aega ka perele.'],
        ['See on hea, aga ka halb, aga ka hea.', 'Sellel lahendusel on nii eeliseid kui ka puudusi, kuid eelised kaaluvad minu arvates üles.'],
        ['Kõik on suhteline ja keegi ei tea midagi.', 'Vastus sõltub suuresti inimese eluetapist, väärtustest ja tegelikest võimalustest.'],
        ['Ma ei taha väita, aga ma väidan, et noored on laisad.', 'Ma ei taha üldistada, kuid minu kogemuse põhjal on noorte motivatsioon pigem teistsugune kui väiksem.'],
        ['Võib-olla on ehk nii, et teatud mõttes kaugtöö mõnevõrra sobib mõnele.', 'Kaugtöö sobib pigem neile, kelle töö nõuab pikka ja segamatut keskendumist.'],
        ['Ma kindlasti arvan, et see on võib-olla hea mõte.', 'Pean seda heaks mõtteks, kuigi näen ka mõningaid riske, mida tuleks enne arutada.'],
        ['Kõik sõltub kõigest ja mingit vastust ei saa üldse anda.', 'Vastus sõltub eelkõige sellest, millises valdkonnas ja millistel tingimustel inimene töötab.'],
        ['Ma pigem nagu mõnevõrra kaldun arvama, et paindlikkus võib-olla aitab.', 'Kaldun arvama, et paindlikkus aitab paljudel töötajatel paremini keskenduda.'],
      ]),
      TR('c1_002_p_tr', ['Психологи объясняют страх перед большими решениями отчасти боязнью сожаления.', 'В долгосрочной перспективе мы чаще жалеем о том, чего не сделали.', 'Чем больше вариантов, тем сильнее сомнение, выбрали ли мы лучший.', 'Для мелких решений достаточно первого достаточно хорошего варианта.', 'Перед важным выбором полезно сформулировать свои главные ценности.', 'Любой выбор означает отказ от чего-то, и это совершенно нормально.', 'Ценности формируются в основном в детстве и в юности.', 'Ребёнок учится ценностям скорее по поступкам родителей, чем по их словам.', 'С возрастом люди начинают больше ценить отношения, чем достижения.', 'Конфликт ценностей заставляет нас понять, что для нас действительно важно.']),
      B.speaking('c1_002_p_say', 'Dilemma.', 'Valmista 3 minutit ette ja räägi 2–3 minutit: sõber peab valima kindla, hästi tasustatud töö ja vähem tasustatud, kuid tähendusliku töö vahel. Mida soovitaksid? Kaalu mõlemat ja too välja oma reservatsioonid.', ['Mis räägib kindla töö poolt?', 'Mis räägib tähendusliku töö poolt?', 'Millistel tingimustel soovitaksid kumbagi?', 'Mis on sinu kaalutud soovitus?'], [120, 210]),
    ],
    transfer: [
      B.text('c1_002_t_situation', 'Uus olukord', 'Sinu ettevõte koostab uut töötajate heaolu programmi. Personalijuht palus sul lugeda ajakirja arvamuslugu, kirjutada töötajate uuringu andmete põhjal juhtkonnale lühike kokkuvõte ning juhtida meeskonnas arutelu teemal, mida tähendab tänapäeval hea töö.'),
      B.chart('c1_002_t_chart', 'Mida peavad töötajad töökohas kõige olulisemaks? (% vastanutest, kes nimetasid tegurit kolme olulisema hulgas)', { kind: 'bar', unit: '%', series: ['2015', '2025'], rows: ['Palk | 68 | 54', 'Kindlus | 45 | 38', 'Meeskond | 40 | 44', 'Areng | 33 | 36', 'Tähendus | 29 | 41', 'Paindlikkus | 21 | 47'], source: 'Allikas: väljamõeldud näidisandmed (õppeülesanne)' }),
      B.reading('c1_002_t_read', 'Loe arvamuslugu.', 'Loe ajakirja arvamuslugu. Märka, kuidas autor kaalub ja piirab oma väiteid; vasta küsimustele oma sõnadega.', 'Karjäär või elu? Vale küsimus',
        'Viimastel aastatel on ajakirjanduses üha sagedamini kõneldud sellest, et noored ei taha enam ohverdada oma elu karjäärile. Uuringud näitavad, et tänapäeva kahekümne- ja kolmekümneaastased hindavad vaba aega, paindlikkust ja tähenduslikku tööd pigem kõrgemalt kui palka ja ametinimetust, ehkki see erinevus ei ole nii suur, kui pealkirjad mõnikord lubavad. Vanem põlvkond näeb selles sageli laiskust või kõrkust, noored ise aga terve mõistuse tagasitulekut pärast aastakümneid, mil ületunnid olid edukuse märk. Minu meelest on mõlemal poolel mõnevõrra õigus, kuid nad vastavad valele küsimusele. Küsimus ei ole selles, kas valida karjäär või elu, vaid selles, kuidas need kaks omavahel põimuvad ja mida igaüks neist inimesele annab. Kui töö on tähenduslik, võib see olla elu oluline osa, mitte selle vastand. Kui töö on aga ainult raha teenimise vahend, muutub iga ületund tõepoolest millekski, mis võetakse ära perelt, sõpradelt ja iseendalt.\n\nSeetõttu ei saa välistada, et noorte nõudmine paindlikkuse järele on tegelikult nõudmine tähenduse järele. Ma ei taha siiski väita, et kõik noored on teadlikud ja targad valijad. Teatud juhtudel peidab sõna „tasakaal” ka soovi vältida raskusi ja vastutust, mis kuuluvad igasuguse tõsise töö juurde. Ükski oskus ei teki ilma pikaajalise pingutuseta ja on ameteid, kus edu nõuab aastatepikkust keskendumist, olgu see siis arsti, muusiku või teadlase töö. Neil, kes ootavad, et tähenduslik töö tuleks kergelt ja kohe, võib pettumus olla vältimatu. Samas tuleb tunnistada, et ka vanem põlvkond ei olnud alati nii ennastohverdav, kui ta täna mäletab. Paljud töötasid pikki päevi mitte seepärast, et nad oleksid oma tööd armastanud, vaid seepärast, et neil ei olnud valikut. Majanduslik ebakindlus, vähesed töökohad ja ühiskondlik surve sundisid inimesi pigem vastu pidama kui küsima, kas see neid õnnelikuks teeb.\n\nNoorte suurem valikuvabadus on seega osaliselt just nende vanemate töö vili. Kui ma pean kogu arutelu kokku võtma, siis ütleksin, et väärtused ei ole muutunud nii palju, kui tundub, küll aga on muutunud tingimused, milles inimesed valikuid teevad. Iga põlvkond soovib tähenduslikku elu, kuid igaüks otsib seda nende võimaluste piires, mis tal parasjagu on. Seetõttu oleks mõistlikum küsida mitte „kas noored on laisad?”, vaid „millised tingimused võimaldavad inimestel teha tööd, mis on ühtaegu nõudlik ja tähenduslik?”. Sellele küsimusele vastates võiksime leida rohkem ühisosa kui vastasseisu. Selline lähenemine nõuaks muidugi ka tööandjatelt teistsugust mõtlemist. Kui ettevõte ootab töötajalt täielikku pühendumist, kuid ei paku vastu paindlikkust, arenguvõimalusi ega tunnustust, on loomulik, et noored otsivad tähendust mujalt.\n\nSamas ei saa kogu vastutust panna ainult tööandjatele, sest ka töötaja peab endale ausalt vastama, mida ta oma töölt tegelikult ootab ja mida ta on valmis selle nimel tegema. Mõnikord selgub, et tähenduslikkuse otsingute taga peitub hoopis soov tunda end vajalikuna, mida võib leida ka perekonnas, vabatahtlikus töös või hobides. Seetõttu ei pruugi tasakaal tähendada sama asja kõigile, vaid pigem igaühe isiklikku kokkulepet iseendaga, mida tuleb elu jooksul mitu korda üle vaadata. Kõige olulisem on, et see kokkulepe oleks teadlik, mitte juhuslik. Lõppude lõpuks ei ole küsimus põlvkondade vastasseisus, vaid selles, kuidas luua ühiskond, kus nõudlik ja tähenduslik töö ei välista teineteist. Selline ühiskond oleks kasulik nii noortele kui ka nende vanematele, kes samuti otsivad tööd, mis ei kurna, vaid annab jõudu ja mõtet.',
        [['Mida väidavad uuringud noorte väärtuste kohta ja milline reservatsioon autoril on?', 'hindavad paindlikkust ja tähendust pigem kõrgemalt, kuid erinevus on väiksem, kui pealkirjad lubavad'], ['Miks on autori sõnul küsimus „karjäär või elu” vale?', 'need põimuvad; tähenduslik töö on elu osa'], ['Mida tähendab „ei saa välistada” autori argumendis?', 'on võimalik, et paindlikkuse nõue on tähenduse nõue'], ['Millise reservatsiooni esitab autor noorte kohta?', 'tasakaal võib peita soovi vältida raskusi'], ['Kuidas autor vanema põlvkonna mälestust relativiseerib?', 'paljud töötasid palju, sest valikut ei olnud'], ['Mis on autori järeldus väärtuste ja tingimuste kohta?', 'väärtused pole palju muutunud, tingimused on'], ['Millise uue küsimuse autor pakub ja miks?', 'millised tingimused võimaldavad nõudlikku ja tähenduslikku tööd; leida ühisosa']]),
      B.writing('c1_002_t_sum', 'Kokkuvõte andmetest (u 180 sõna).', 'Kirjuta juhtkonnale diagrammi põhjal umbes 180-sõnaline kokkuvõte (Harno C1 kirjutamise 1. ülesanne): too välja peamised muutused, võrdle ja üldista; oma arvamuse esita alles lõpus ühe-kahe lausega.', [10, 13], ['kasvas', 'vähenes', 'enamik vastanutest', 'võrreldes … -ga'], 3),
      B.rolecards('c1_002_t_disc', 'Arutelu: mis on hea töö?', 'Arutlege 6–7 minutit (Harno C1 rääkimise 2. ülesanne). Esitage seisukohti, põhjendage, tooge näiteid ja andke sõna ka teisele.',
        'Sinu lähtekoht: hea töö peab olema eelkõige kindel ja hästi tasustatud; tähendus on luksus, mida kõik ei saa endale lubada. Kasuta andmeid ja debati mõtteid.', 'Sinu lähtekoht: hea töö peab olema tähenduslik ja paindlik; ilma selleta ei aita pikas plaanis ka hea palk. Kasuta andmeid ja debati mõtteid.',
        ['Minu meelest on kõige kaalukam…', 'Lubage mul täpsustada…', 'Mida teie sellest arvate?'], ['Selles olen teiega osaliselt nõus, kuid…', 'Kas te ei arva, et…?', 'Kokkuvõttes võiksime öelda, et…']),
      B.speaking('c1_002_t_say', 'Kõne: 3 min ettevalmistust, 2 min rääkimist.', 'Räägi 2 minutit (sissejuhatus, arendus, kokkuvõte), seejärel vasta partneri küsimusele: kas inimene peaks oma väärtusi kaitsma ka siis, kui see maksab talle karjääri? Too näide ja kaalu erinevaid olukordi.', ['Millal tasub väärtusi kaitsta?', 'Millal on kompromiss mõistlik?', 'Too näide.', 'Mis on sinu järeldus?'], [150, 210]),
      B.rubric('c1_002_t_rubric', 'Hinda kokkuvõtet Harno C1 kriteeriumide järgi.', 'Märgi, mis on olemas; puuduv osa paranda.', ['Ülesande täitmine: peamised muutused on välja toodud, mitte kõik numbrid järjest.', 'Võrdlused ja üldistused: kasvas, vähenes, enamik, kolmandik, võrreldes … -ga.', 'Ülesehitus: sissejuhatus (mida andmed näitavad), põhiosa, lühike järeldus.', 'Register on neutraalne ja täpne; oma arvamus ainult lõpus.', 'Pikkus umbes 180 sõna.']),
    ],
  },

  'est-c1-003': {
    title: 'Suhted, rollid ja ootused',
    canDo: 'Ma analüüsin inimeste rolle, vastutust ja ootusi era-, õpi- ja tööelus ning sõnastan ja tõlgendan kaudseid tähendusi (vihjed, ütlemata jäetud ootused).',
    template: 'v3',
    discover: [
      B.reading('c1_003_d_read', 'Loe artiklit.', 'Loe artikkel läbi ja märgi, kus räägitakse ütlemata jäetud ootustest. Vasta küsimustele oma sõnadega, mitte tekstist kopeerides.', 'Ootused, millest keegi ei räägi',
        'Pereterapeut Anu Laur kirjeldab oma vastuvõtul sageli olukorda, mida ta nimetab nähtamatuks lepinguks. Kaks inimest elavad koos, töötavad koos või kasvatavad koos lapsi ning kummalgi on selge ettekujutus sellest, kes mida peaks tegema, kuid neid ettekujutusi ei ole kunagi välja öeldud. Ühe jaoks on enesestmõistetav, et nõudepesu on ühine kohustus, teise jaoks, et see on selle oma, kes süüa ei teinud. Kumbki ei pea oma ootust ebamõistlikuks ega isegi mitte ootuseks, vaid lihtsalt normaalsuseks. Konflikt ei teki seetõttu mitte tegude, vaid tõlgenduste pärast: üks näeb hoolimatust, teine nõudlikkust. Lauri sõnul kantakse sellised ootused sageli edasi lapsepõlvekodust, kus rollid olid jaotatud teatud viisil ja kus keegi ei pidanud vajalikuks seda selgitada. Kui inimene kasvas peres, kus isa tegeles autoga ja ema köögiga, võib ta teadvustamata eeldada sama jaotust ka oma suhtes, isegi kui ta deklareerib täiesti võrdõiguslikke vaateid.\n\nTeine allikas on kultuur. Eesti suhtluskultuuri peetakse otsekoheseks, kuid tegelikult on selles palju vaikimist ja vihjamist. Paljud eelistavad mitte öelda otse, et neid miski häirib, vaid näitavad seda kaudselt: vaikivad, vastavad lühidalt või ütlevad „pole hullu” tooniga, mis annab mõista, et on hullu küll. Kes neid märke tõlgendada ei oska, jääb hämmingusse, miks teine on solvunud. Sama mehhanism toimib ka töökohal. Juht, kes ütleb „oleks tore, kui saaksid selle reedeks valmis”, võib mõelda, et tähtaeg on kohustuslik, samas kui töötaja kuuleb selles pigem soovi kui nõuet. Kui töö reedeks valmis ei ole, peab juht töötajat ebausaldusväärseks ja töötaja juhti ebaselgeks. Organisatsioonipsühholoogide sõnul on kaudsus eriti levinud seal, kus hierarhiat ei taheta rõhutada, ning see võib luua näilise sõbralikkuse, mille all peitub pinge. Mida siis teha?\n\nLaur soovitab kõigepealt teadvustada oma ootusi ja küsida endalt, kust need pärinevad. Teiseks tasub ootused sõnastada otse, kuid mitte süüdistavalt, näiteks öelda „mulle oleks oluline, et jagaksime majapidamistöid võrdselt” lause „sa ei tee kunagi midagi” asemel. Kolmandaks peaks kaudse sõnumi saaja julgema küsida: „Kas ma sain õigesti aru, et see on sulle oluline?” Selline küsimus võib alguses tunduda kohmakas, kuid see ennetab hulga arusaamatusi. Samas hoiatab Laur, et täielik otsekohesus ei ole alati lahendus. Mõnikord on kaudsus viis olla taktitundeline, kaitsta teise tundeid või jätta ruumi läbirääkimiseks. Küsimus ei ole seega selles, kas rääkida kaudselt või otse, vaid selles, kas mõlemad osapooled mõistavad, mida räägitakse. Suhted ei purune vihjete pärast, vaid siis, kui vihjeid tõlgendatakse pidevalt valesti ja keegi ei julge seda tunnistada. Pereterapeut toob näiteks ühe paari, kes tuli tema juurde pärast kümmet aastat abielu, kuna nad tülitsesid pidevalt pisiasjade pärast.\n\nEsimesel kohtumisel palus Laur kummalgi kirjutada paberile, mida ta teiselt ootab, ilma et nad teineteise nimekirja näeksid. Kui nimekirjad lõpuks kõrvuti pandi, olid mõlemad üllatunud, sest paljud ootused, mida nad olid aastaid pidanud enesestmõistetavaks, olid teise jaoks täiesti uued. Näiteks ootas naine, et mees küsiks tema päeva kohta, samas kui mees arvas, et naine tahab õhtul rahu ja vaikust. Pärast seda vestlust ei kadunud tülid küll üleöö, kuid nende iseloom muutus, sest nüüd teadsid mõlemad, millest need tegelikult tekkisid. Lauri sõnul on see kõige parem tõend, et paljud konfliktid ei tulene halvast tahtest, vaid lihtsalt väljaütlemata ootustest. Selle mõistmine on sageli esimene samm, mis aitab paaril või meeskonnal hakata teineteist päriselt kuulama ja leida uusi kokkuleppeid.',
        [['Miks nimetab Laur neid ootusi nähtamatuks lepinguks?', 'kumbki järgib neid nagu lepingut, kuid neid pole kunagi välja öeldud|neid ei ole kunagi sõnastatud'], ['Miks ei pea kumbki osapool oma ootust ootuseks?', 'see on neile lihtsalt normaalsus|see tundub neile lihtsalt normaalne'], ['Kust ootused pärinevad?', 'lapsepõlvekodu ja kultuur'], ['Kuidas avaldub kaudsus eesti suhtluses autori järgi?', 'vaikimine, lühikesed vastused, „pole hullu” toon'], ['Mis juhtub, kui juht ütleb „oleks tore, kui…”?', 'juht mõtleb kohustust, töötaja kuuleb soovi'], ['Millised on Lauri kolm soovitust?', 'teadvustada ootusi, sõnastada otse ja mittesüüdistavalt, küsida üle'], ['Miks ei ole täielik otsekohesus alati lahendus?', 'kaudsus võib olla taktitunne ja jätta ruumi läbirääkimiseks']]),
      B.notice('c1_003_d_notice', 'Märka: kaudne tähendus ja selle sõnastamine.', ['Kaudne palve: **Oleks tore, kui…** · **Kas sul juhtumisi oleks aega…?** — võib olla nõue', 'Kaudne rahulolematus: **Pole hullu.** · **Eks ma siis teen ise.** · **Huvitav valik.**', 'Ootuse sõnastamine: **Mulle oleks oluline, et…** · **Ma ootaksin, et…**', 'Ülekontroll: **Kas ma sain õigesti aru, et…?** · **Kas see oli palve või nõue?**', 'Tõlgendamine: **Ta andis mõista, et…** · **Ridade vahelt võib välja lugeda, et…**'], 'full'),
      B.transformation('c1_003_d_trans', 'Kaudne → otsene, otsene → taktitundeline.', 'Kirjuta lause ümber antud viisil.', [['Pole hullu, ma saan ise hakkama. (pahane toon)', 'otsene ootus', 'Mulle oleks olnud oluline, et oleksid aidanud.'], ['Oleks tore, kui saaksid selle reedeks valmis.', 'selge nõue', 'Palun tee see reedeks valmis, sest esmaspäeval on kliendiga kohtumine.'], ['Sa ei tee kunagi midagi!', 'mittesüüdistav', 'Mulle oleks oluline, et jagaksime majapidamistöid võrdsemalt.'], ['See on sinu esitluses vale.', 'taktitundeline', 'Kas oled kindel, et see number on õige? Mulle tundus, et viimases aruandes oli teine.'], ['Ta ütles „huvitav valik” ja naeratas.', 'tõlgendus', 'Ta andis mõista, et ei pea valikut õnnestunuks.'], ['Ma ei saa aru, kas pead seda tegema.', 'ülekontroll', 'Kas ma sain õigesti aru, et see on kohustuslik, mitte soovituslik?'], ['Sa unustasid jälle mu sünnipäeva!', 'mittesüüdistav', 'Mul oli kurb, et mu sünnipäev jäi seekord tähelepanuta, sest see päev on mulle oluline.'], ['Ta ütles „vaatame” ja vahetas kiiresti teemat.', 'tõlgendus', 'Ridade vahelt võis välja lugeda, et ta ei taha selle ettepanekuga praegu nõustuda.'], ['Kas sa võiksid juhtumisi homseks aruande valmis teha?', 'selge nõue', 'Palun tee aruanne homseks valmis, sest juht ootab seda hommikusel koosolekul.'], ['Mulle ei meeldi, et sa kõike üksi otsustad.', 'taktitundeline', 'Mulle oleks oluline, et arutaksime suuremad otsused enne koos läbi, sest siis tunnen end kaasatuna.']]),
      B.errorfix('c1_003_d_fix', 'Paranda.', 'Kirjuta lause täpsemalt ja grammatiliselt õigesti.', [['Ta andis mõista, et ta on pahane on.', 'Ta andis mõista, et on pahane.'], ['Mulle oleks oluline, et sa aitad.', 'Mulle oleks oluline, et sa aitaksid.'], ['Ridade vahel võib lugeda, et ta ei ole rahul.', 'Ridade vahelt võib välja lugeda, et ta ei ole rahul.'], ['Ta ei julgenud oma ootust kunagi välja ütlema.', 'Ta ei julgenud oma ootust kunagi välja öelda.'], ['Ootused pärinevad lapsepõlvekodus.', 'Ootused pärinevad lapsepõlvekodust.'], ['Paljud konfliktid tulenevad väljaütlemata ootustele.', 'Paljud konfliktid tulenevad väljaütlemata ootustest.'], ['Ta lootis, et kolleeg mõistab tema vihjest ise, mida on vaja teha.', 'Ta lootis, et kolleeg mõistab tema vihjet ise ja saab aru, mida on vaja teha.'], ['Kui ootused on selged, siis väheneb arusaamatuste hulk kindlasti märgatavalt väiksemaks.', 'Kui ootused on selged, väheneb arusaamatuste hulk märgatavalt.'], ['Ma ei ole kindel, kas juhi palve oli kohustus või soovitusega.', 'Ma ei ole kindel, kas juhi palve oli kohustus või soovitus.'], ['Paarid, kes oma ootuseid arutavad enne kooselu, on hiljem rahulolevamad.', 'Paarid, kes arutavad oma ootusi enne kooselu, on hiljem rahulolevamad.']]),
      TR('c1_003_d_tr', ['Двое людей живут вместе, и у каждого есть ясное представление о том, кто что должен делать.', 'Конфликт возникает не из-за поступков, а из-за того, как их истолковывают.', 'Такие ожидания часто переносятся из родительского дома, где роли распределялись определённым образом.', 'Эстонскую культуру общения считают прямой, но в ней на самом деле много молчания и намёков.', 'Когда руководитель говорит «было бы хорошо, если бы…», он может иметь в виду обязанность.', 'Сотрудник же слышит в этой фразе всего лишь дружеское пожелание.', 'Психотерапевт советует сначала осознать свои ожидания, а потом высказать их прямо, но без упрёков.', 'Если ты не уверен, лучше переспросить, чем строить догадки.', 'Полная прямота не всегда является решением, потому что косвенность бывает проявлением такта.', 'Пара, сравнившая свои списки, обнаружила, что многие ожидания были для другого совершенно новыми.']),
      B.speaking('c1_003_d_say', 'Nähtamatu leping.', 'Räägi 2–3 minutit ühest olukorrast oma elust (pere, töö, õpingud), kus ütlemata jäetud ootused tekitasid arusaamatuse. Kuidas see lahenes?', ['Mis oli olukord?', 'Millised olid ootused?', 'Kuidas arusaamatus avaldus?', 'Mida teeksid nüüd teisiti?'], [120, 210], ['andis mõista', 'mulle oleks oluline', 'kas ma sain õigesti aru', 'ridade vahelt']),
      B.writing('c1_003_d_write', 'Minu nähtamatu leping.', 'Kirjuta 8–12 lauset: milline ütlemata ootus on sinu elus (kodus, tööl või õpingutes) kõige sagedamini arusaamatusi tekitanud? Sõnasta see lõpus otse, kuid taktitundeliselt.', [8, 12], ['ma eeldasin', 'ridade vahelt', 'mulle oleks oluline', 'kas ma sain õigesti aru'], 3),
    ],
    practice: [
      B.listening('c1_003_p_news', 'Kuula uudist.', 'Kuula uudislõiku kaks korda. Vasta igale küsimusele lühidalt (1–3 sõna).', [
        'Tere päevast, kuulate päevauudiseid. Tartu Ülikooli sotsioloogide värske uuringu järgi jagavad Eesti paarid kodutöid võrdsemalt kui kümme aastat tagasi, kuid erinevus on endiselt suur.',
        'Uuringus osales ligi kaks tuhat leibkonda üle Eesti.',
        'Naised teevad keskmiselt kaks kolmandikku kodustest töödest, kümme aastat tagasi oli see osa kolm neljandikku.',
        'Kõige võrdsemalt jagatakse laste kasvatamisega seotud ülesandeid, kõige ebavõrdsemalt aga pesu pesemist ja koristamist.',
        'Uuringu juhi professor Liina Saare sõnul ei sõltu tööde jaotus niivõrd inimeste vaadetest kui harjumustest.',
        'Paljud vastajad pidasid end võrdõiguslikuks, kuid nende kodus kehtis siiski traditsiooniline rollijaotus.',
        'Saare hinnangul aitab olukorda muuta see, kui paarid arutavad oma ootusi enne kooselu algust, mitte alles siis, kui tekib konflikt.',
        'Uuringust selgus ka, et kõige rahulolevamad on paarid, kes on tööde jaotuse kirjalikult kokku leppinud.',
        'Sotsiaalministeerium plaanib uuringu põhjal käivitada järgmisel aastal teavituskampaania noortele peredele.',
        'Kampaania esimesed üritused toimuvad märtsis Tallinnas, Tartus ja Pärnus.',
      ], [
        'Kui suure osa kodustest töödest teevad naised uuringu järgi praegu keskmiselt? [kaks kolmandikku|2/3]',
        'Kui palju leibkondi osales uuringus üle Eesti kokku? [ligi kaks tuhat|kaks tuhat|2000]',
        'Milliseid ülesandeid jagatakse paaride vahel kõige võrdsemalt? [laste kasvatamisega seotud|laste kasvatamist]',
        'Millest sõltub kodutööde jaotus uuringu juhi sõnul eelkõige? [harjumustest]',
        'Millal peaksid paarid uuringu juhi hinnangul oma ootusi arutama? [enne kooselu algust|enne kooselu]',
        'Millised paarid on uuringu järgi oma eluga kõige rahulolevamad? [kirjaliku kokkuleppega|kes on kirjalikult kokku leppinud]',
        'Millal toimuvad teavituskampaania esimesed üritused? [märtsis]',
      ], 'g_read'),
      B.cloze('c1_003_p_cloze', 'Vali lünka sobiv lause.', 'Loe artiklit. Igas lüngas on kolm lauset: vali see, mis sobib teksti sisu ja loogikaga (Harno C1 lugemise 2. ülesanne).', 'Kas otsekohesus on alati voorus?', [
        'Eestlasi peetakse sageli otsekohesteks inimesteks, kes ütlevad, mida mõtlevad, ega raiska aega viisakusvormelitele. Välismaalased kirjeldavad seda mõnikord kui karmust, eestlased ise aga kui ausust. {*Lähemal vaatlusel selgub siiski, et pilt on keerulisem.|Selle üle ei ole kunagi keegi vaielnud.|Seetõttu ei kasutata eesti keeles viisakusvorme üldse.} Ka eesti suhtluses on palju kaudsust, kuid see avaldub teistmoodi kui näiteks inglise keeles.',
        '',
        'Kui inglise kõneleja pehmendab etteheidet rohkete viisakussõnadega, siis eestlane eelistab sageli vaikida. {*Vaikimine võib tähendada nii nõusolekut kui ka sügavat pahameelt.|Vaikimine tähendab eesti kultuuris alati nõusolekut.|Vaikimist peetakse Eestis väga ebaviisakaks.} Seetõttu on uustulnukal raske aru saada, kas tema ettepanek leidis toetust või mitte. Keeleteadlaste sõnul on Eestis olulisel kohal ka toon ja see, mis jäetakse ütlemata. {*Sama lause võib erineva tooniga öelduna tähendada hoopis vastupidist.|Toonil ei ole eesti keeles mingit tähtsust.|Ütlemata jäetud mõtteid ei pea keegi oluliseks.}',
        '',
        'Otsekohesusel on vaieldamatud eelised. {*Kui ootused on selgelt välja öeldud, väheneb arusaamatuste hulk.|Kui ootused on selgelt välja öeldud, tekib alati konflikt.|Kui ootused on selgelt välja öeldud, ei ole enam vaja suhelda.} Eriti töökeskkonnas, kus on vaja kiiresti otsustada, säästab selge sõnum aega ja närve. {*Mitmed juhtimiskoolitajad soovitavad seetõttu ülesanded alati kirjalikult kokku leppida.|Mitmed juhtimiskoolitajad soovitavad seetõttu ülesannetest üldse mitte rääkida.|Mitmed juhtimiskoolitajad peavad seetõttu kirjalikke kokkuleppeid ohtlikuks.}',
        '',
        'Teisalt ei ole täielik otsekohesus alati parim valik. {*Kaudsus võib olla ka taktitunne, mis kaitseb teise inimese eneseväärikust.|Kaudsus on alati märk ebaausast iseloomust.|Kaudsust kasutavad ainult need, kes ei oska keelt.} Kui kolleeg on teinud vea, võib küsimus „Kas oled kindel, et see number on õige?” mõjuda paremini kui otsene „See on vale”. {*Küsimus jätab teisele võimaluse viga ise märgata.|Küsimus teeb olukorra alati veel keerulisemaks.|Küsimust ei mõista keegi kunagi õigesti.}',
        '',
        'Probleemid tekivad siis, kui kaks inimest tõlgendavad sama lauset erinevalt. Juhi „oleks tore, kui…” võib tema jaoks olla selge korraldus, töötaja jaoks aga sõbralik soovitus. {*Sellistes olukordades aitab kõige paremini lihtne ülekontroll.|Sellistes olukordades ei ole midagi võimalik teha.|Sellistes olukordades peaks töötaja alati vaikima.} „Kas ma sain õigesti aru, et see peab olema reedeks valmis?” on küsimus, mis võtab viis sekundit, kuid võib säästa nädala.',
        '',
        'Kokkuvõttes ei ole küsimus selles, kas olla otsekohene või kaudne. {*Oluline on osata valida olukorrale ja vestluspartnerile sobiv viis.|Oluline on olla igas olukorras võimalikult kaudne.|Oluline on mitte kunagi oma arvamust avaldada.} Vilunud keelekasutaja tunneb mõlemat ning oskab neid teadlikult kasutada. {*Just see paindlikkus eristab vilunud suhtlejat algajast.|Just see muudab ta teistele täiesti arusaamatuks.|Just seetõttu ei ole tal vaja võõrkeeli õppida.}',
      ], 'g_read'),
      B.formtext('c1_003_p_formtext', 'Pane sõnad õigesse vormi.', 'Kirjuta sulgudes olev sõna lünka sellises vormis, nagu lause nõuab. Mõnikord tuleb sõnast moodustada uus sõna.', 'Rollid muutuvas peres', [
        'Tänapäeva peredes on rollide [jaotus] (jaotama) palju paindlikum kui paar põlvkonda tagasi. Isad [osalevad] (osalema) laste kasvatamises märksa aktiivsemalt ja paljud emad töötavad täiskohaga.',
        '',
        'Samas näitavad uuringud, et kodutööde [jagamine] (jagama) ei ole muutunud nii kiiresti kui hoiakud. Paljud paarid [peavad] (pidama) end võrdõiguslikuks, kuid igapäevaelus toimivad nad siiski vanade mustrite järgi.',
        '',
        'Psühholoogide sõnul on selle üks põhjus [teadvustamata] (teadvustama) ootused, mis pärinevad lapsepõlvekodust. Inimene võib [veendunult] (veendunud) rääkida võrdsusest ja samal ajal oodata, et partner teeks köögis kõik ära.',
        '',
        'Olukorra muutmiseks soovitatakse ootused [selgelt] (selge) välja öelda ja neid aeg-ajalt [üle vaadata] (üle vaatama). Kõige [olulisem] (oluline) on teha seda rahulikult ja ilma [süüdistusteta] (süüdistus), sest etteheide paneb teise kaitsepositsiooni.',
      ], 'g_vocab'),
      B.errorfix('c1_003_p_fix', 'Süüdistusest ootuseks.', 'Kirjuta süüdistav lause ümber mittesüüdistavaks ootuseks (mina-sõnum). Näidisvastus on üks võimalus.', [
        ['Sa ei kuula mind kunagi, kui ma räägin sulle oma tööpäevast!', 'Mulle oleks väga oluline, et saaksin oma mõtte lõpuni öelda, enne kui sa vastama hakkad.'],
        ['Sa oled alati igale kohtumisele hiljaks jäänud ega ole kordagi helistanud!', 'Ma ootaksin, et annaksid mulle teada, kui jääd hiljaks, sest siis saan oma aega paremini planeerida.'],
        ['Miks pean mina selles majas kõike üksinda tegema, kui meid on neli?', 'Kas saaksime koos arutada, kuidas majapidamistöid edaspidi õiglasemalt omavahel jagada?'],
        ['Sa ei hooli minust üldse, muidu oleksid ammu midagi märganud.', 'Mul on viimasel ajal tunne, et meil on liiga vähe aega teineteise jaoks, ja see teeb mind kurvaks.'],
        ['Juht ei ütle kunagi, mida ta tegelikult meie meeskonnalt tahab.', 'Mulle oleks suureks abiks, kui projekti ootused oleksid kohe alguses kirjalikult kokku lepitud.'],
        ['Kolleeg on lihtsalt laisk ja jätab kõik ebameeldivad ülesanded minule.', 'Mulle tundub, et meil on kolleegiga erinev arusaam sellest, kes mille eest meie projektis vastutab.'],
        ['Sa ei vasta kunagi mu sõnumitele, isegi kui küsin midagi tähtsat!', 'Mulle oleks oluline, et vastaksid mu sõnumitele paari tunni jooksul, eriti kui küsin midagi kiireloomulist.'],
        ['Sa otsustad alati kõik minu eest, ilma et küsiksid mu arvamust.', 'Tahaksin, et arutaksime suuremad otsused enne läbi, sest siis tunnen, et ka minu arvamus loeb.'],
        ['Meie meeskonnas ei tee keegi midagi, kõik ootavad lihtsalt teiste järel.', 'Mulle tundub, et meil on vaja ülesanded selgemalt jagada, et igaüks teaks, mille eest ta vastutab.'],
        ['Sa ei märka kunagi, kui palju ma selle pere heaks teen.', 'Mul oleks hea meel, kui märkaksime aeg-ajalt ka teineteise panust ja ütleksime selle välja.'],
      ]),
      B.transformation('c1_003_p_direct', 'Kaudsest otseseks.', 'Kirjuta kaudne lause ümber antud viisil: selgelt, kuid viisakalt. Näidisvastus on üks võimalus.', [
        ['Kas sul juhtumisi oleks täna õhtul natuke aega, et mu esitlus üle vaadata?', 'otsene palve', 'Palun vaata mu esitlus täna õhtul üle, sest homme hommikul esitan selle kliendile.'],
        ['Eks ma siis pesen nõud jälle ise, nagu alati.', 'mittesüüdistav ootus', 'Mulle oleks oluline, et jagaksime nõudepesu, sest praegu jääb see enamasti minu teha.'],
        ['Oleks muidugi tore, kui keegi koosolekul ka protokolli kirjutaks.', 'selge ülesanne', 'Palun kirjuta tänase koosoleku protokoll ja saada see kõigile hiljemalt reedeks.'],
        ['Huvitav lahendus, ma poleks ise selle peale küll tulnud.', 'viisakas eriarvamus', 'Mõistan sinu lahenduse loogikat, kuid ma pakuksin välja teistsuguse variandi.'],
        ['Mõtleme selle ettepaneku veel rahulikult läbi.', 'selge keeldumine', 'Praegu me seda ettepanekut kahjuks vastu võtta ei saa, sest eelarve seda ei võimalda.'],
        ['Kas sa oled ikka täiesti kindel, et see tähtaeg on reaalne?', 'otsene mure', 'Ma kardan, et me ei jõua selle tähtajaga, sest meil on samal ajal kaks teist projekti.'],
        ['Ma ei taha sind segada, aga kas sa saaksid ehk natuke vaiksemalt rääkida?', 'lühem ja selgem', 'Palun räägi natuke vaiksemalt, sest mul on praegu vaja keskenduda.'],
        ['Naabri poeg käib oma vanematel iga laupäev abiks.', 'otsene soov', 'Meile oleks väga oluline, kui saaksid meil tihemini külas käia.'],
        ['Ära sellest muretse, ma saan sellega kuidagi ise hakkama.', 'aus palve', 'Tegelikult oleks mul abi vaja, sest üksi ei jõua ma seda tähtajaks valmis.'],
        ['Vaatame, kuidas järgmisel nädalal ajaga läheb.', 'konkreetne lubadus', 'Ma saan sind aidata järgmisel neljapäeval kella kolmest viieni.'],
      ], 'full', 'g_notice'),      B.planning('c1_003_p_plan', 'Ettekande plaan (3 minutit).', 'Kirjuta märksõnad, nagu eksamil ettevalmistuse ajal.', ['Sissejuhatus: millest räägin ja miks see on oluline?', 'Esimene mõte ja üldistav näide.', 'Teine mõte ja vastuargument.', 'Kokkuvõte: üks lause, mis jääb meelde.']),      B.speaking('c1_003_p_mono', 'Ettekanne: rollid meeskonnas.', 'Valmista 3 minutit ette ja esita 2-minutiline ettekanne (sissejuhatus, teemaarendus, kokkuvõte). Paariline esitab pärast 1–2 küsimust ja sina vastad lühidalt.', ['Kuidas jaotatakse rollid sinu töökohas või õppegrupis?', 'Millised ootused jäävad seal sageli ütlemata?', 'Too üks üldistav näide.', 'Mida soovitaksid muuta?'], [120, 210], ['Minu ettekande teema on…', 'Sageli eeldatakse, et…', 'Üks näide sellest on…', 'Kokkuvõtteks soovitaksin…']),
    ],
    transfer: [
      B.text('c1_003_t_situation', 'Uus olukord', 'Sinu vanemad on hakanud ootama, et sa tuleksid igal nädalavahetusel neile külla, kuid nad ei ütle seda otse. Ema ütleb telefonis „isa küsis jälle, kas sa tuled” ja „eks me siis ootame”. Sul on oma pere ja töö ning iga nädalavahetus ei ole võimalik. Tahad olukorra lahendada nii, et kedagi ei solvata, ja kirjutad vanematele kirja ning räägid emaga.'),
      B.reading('c1_003_t_read', 'Loe lugeja kirja ja vastust.', 'Loe ajakirja nõuanderubriigi kirja ja pereterapeudi vastust. Vasta küsimustele oma sõnadega.', 'Lugeja küsib: kas ma olen halb tütar?', [
        'Olen neljakümneaastane, mul on kaks last ja täiskohaga töö. Mu vanemad elavad saja kilomeetri kaugusel väikeses alevikus ja on hakanud viimasel ajal ootama, et me käiksime neil igal nädalavahetusel külas. Otse nad seda ei ütle. Ema helistab ja räägib, et isa küsis jälle, kas me tuleme, või et naabri poeg käib oma vanematel iga laupäev abiks. Kui ütlen, et sel nädalal ei saa, vastab ta lühidalt „eks me siis ootame” ja lõpetab kõne.',
        '',
        'Pärast selliseid kõnesid tunnen end süüdi terve päeva. Samas ei ole iga nädalavahetus võimalik: lastel on trennid, mul on vaja puhata ja abikaasa vanemad elavad hoopis teises suunas. Kuidas öelda vanematele, et ma armastan neid, kuid ei saa olla kogu aeg kohal?',
        '',
        'Olen proovinud asja seletada, kuid iga kord, kui alustan, tunnen, et ema solvub. Ta ütleb, et ta ei taha ju midagi nõuda ja et meil on oma elu. Pärast seda on mul veel raskem midagi öelda, sest ametlikult ei ole ju keegi midagi palunud. Õde, kes elab välismaal, soovitab mul lihtsalt piirid paika panna, kuid tema ei pea emaga iga nädal rääkima ja käib kodus vaid kord aastas. Ma ei tea enam, kumb meist õigem on.',
        '',
        'Vastab pereterapeut Anu Laur: Teie kirjeldus on väga tüüpiline ja ma ei näe selles midagi, mis teeks teist halva tütre. Teie vanemate laused on kaudsed palved ja võib-olla ka kaudne mure üksinduse pärast. Kui inimene ei julge oma vajadust otse välja öelda, kasutab ta vihjeid, võrdlusi ja vaikimist. Kahjuks tekitavad need teises süütunnet, mis omakorda takistab ausat vestlust.',
        '',
        'Soovitan alustada sellest, et sõnastate nende ootuse ise ja küsite üle: „Mulle tundub, et teil on vaja meid tihemini näha. Kas see on nii?” Selline küsimus annab vanematele võimaluse oma tunnet nimetada. Seejärel rääkige oma võimalustest konkreetselt, mitte üldiselt. Lause „Me ei jõua” on vähem veenev kui „Me saame tulla iga kuu esimesel nädalavahetusel ja helistame igal pühapäeval”. Kui vanemad ütlevad ikkagi „eks me siis ootame”, võite rahulikult korrata oma ettepanekut ja lisada, et olete valmis seda mõne kuu pärast uuesti arutama.',
        '',
        'Oluline on ka mõista, et süütunne ei ole kohustuse mõõdupuu. Hoolimine ei tähenda enda täielikku ohverdamist. Kui külastused muutuvad kohustuseks, mida tehakse vastumeelselt, ei too need rõõmu kummalegi poolele. Pigem on väärtuslik leida koos rütm, mis sobib kõigile, ja mõelda ka sellele, kuidas vanemad saaksid oma igapäevaelus rohkem tuge ja seltskonda. Võib-olla leidub alevikus päevakeskus, selts või naabrid, kellega koos aega veeta, ning teie saaksite aidata neil selle üles leida. Nii ei sõltu nende heaolu ainult teie külaskäikudest.',
      ].join('\n'), [['Kuidas annab ema oma ootust märku?', 'kaudselt: vihjete, võrdluste ja lühikeste vastustega|räägib isast ja naabri pojast ning lõpetab kõne'], ['Mida tunneb kirjutaja pärast vanematega rääkimist ja miks?', 'süütunnet, sest ta ei saa iga nädal minna|ta tunneb end süüdi, sest ei jõua'], ['Kuidas tõlgendab pereterapeut vanemate lauseid?', 'kaudsete palvetena ja murena üksinduse pärast|need on kaudne palve ja üksinduse mure'], ['Miks on konkreetne ettepanek terapeudi arvates parem kui üldine keeldumine?', 'see on veenvam ja annab selge lahenduse|konkreetne lubadus on usutavam'], ['Mida tähendab lause „süütunne ei ole kohustuse mõõdupuu”?', 'süütunne ei näita, kui palju peab tegema|hoolimine ei nõua enda ohverdamist']], 'g_read'),
      B.letter('c1_003_t_letter', 'Kiri vanematele (220–260 sõna).', 'Kirjuta soe, kuid selge kiri (pöördumine, sissejuhatus, põhiosa, lõpetus): näita, et mõistad nende ootust, sõnasta oma võimalused ja paku konkreetne lahendus.', 'Kallid ema ja isa!', 'Kallistustega', [220, 260]),
      B.rolecards('c1_003_t_call', 'Telefonikõne emaga.', 'Rääkige 6 minutit. Ema kasutab kaudseid etteheiteid.',
        'Räägi emaga. Tõlgenda tema vihjeid, küsi üle ja sõnasta oma ettepanek. Ära lasku süütundesse ega süüdistustesse.', 'Oled ema. Ütle kaudselt: „Eks me siis ootame”, „Naabri poeg käib igal nädalal”, „Ma ei taha segada”. Kui laps küsib otse, tunnista lõpuks, et tunned end üksildasena.',
        ['Kas ma sain õigesti aru, et…?', 'Mulle on väga oluline…', 'Mis oleks, kui…?'], ['Eks me siis ootame…', 'Ma ei taha segada…', 'Tegelikult…']),
      B.speaking('c1_003_t_say', 'Kõne: 3 min ettevalmistust, 2 min rääkimist.', 'Räägi 2 minutit (sissejuhatus, arendus, kokkuvõte), seejärel vasta partneri küsimusele: kas täiskasvanud lastel on kohustus oma vanemate eest hoolitseda? Kus on piir hoolimise ja ohverdamise vahel?', ['Mis on kohustus?', 'Mis on vabatahtlik?', 'Kuidas kultuur seda mõjutab?', 'Mis on sinu järeldus?'], [150, 210]),
      B.rubric('c1_003_t_rubric', 'Hinda kirja Harno C1 kriteeriumide järgi.', 'Märgi, mis on olemas; puuduv osa paranda enne saatmist.', ['Ülesande täitmine: ütlemata ootus on välja öeldud ja konkreetne lahendus pakutud.', 'Ülesehitus ja sidusus: pöördumine, sissejuhatus, põhiosa ja soe lõpetus; mõtted on seotud.', 'Keelekasutus: sõnavara on täpne, grammatika ja õigekiri korrektsed.', 'Toon: soe ja selge, ilma süüdistuse ja süütundeta.', 'Pikkus 220–260 sõna.']),
    ],
  },

  'est-c1-004': {
    title: 'Konflikt, kompromiss ja piiride seadmine',
    canDo: 'Ma argumenteerin konfliktis rahulikult ja täpselt, vaidlen viisakalt vastu, täpsustan, pakun kompromissi ning sean oma piire selgelt, kuid lugupidavalt.',
    template: 'v3',
    discover: [
      B.categorize('c1_004_d_sort', 'Põhimõte või vahend?', 'Sorteeri laused: mis on piir (põhimõte), mis kompromiss (vahend)?', [['Piir (põhimõte)', ['Õhtuti ma töökirjadele ei vasta.', 'Ma ei luba endaga häält tõsta.', 'Pühapäev on minu perepäev.', 'Ma ei aruta oma tervist töökaaslastega.', 'Ma ei laena enam raha sõpradele.', 'Ma ei vasta töökõnedele puhkuse ajal.']], ['Kompromiss (vahend)', ['Kiirel juhul võid helistada.', 'Võin vastata reede õhtul, kui tähtaeg on esmaspäeval.', 'Tulen laupäeval kaheks tunniks appi.', 'Võin aidata, kui saame alustada pärast lõunat.', 'Loen su teksti läbi, kuid alles homme hommikul.', 'Helistan sulle tagasi, kui koosolek on läbi.']]]),
      B.reading('c1_004_d_read', 'Loe artiklit.', 'Loe artikkel läbi. Lõigud on tähistatud tähtedega A–F; järgmises ülesandes otsid, millises lõigus mingi mõte on.', 'Piirid ei ole müürid',
        '**A** Viimase kümne aasta jooksul on sõna „piirid” liikunud psühholoogide kabinetist igapäevaellu. Räägitakse piiride seadmisest töökohal, peresuhetes ja sõprade vahel, ning sotsiaalmeedia on täis nõuandeid, kuidas öelda „ei” ilma süütundeta. Psühholoog Kristjan Vainu tunnistab, et see on üldiselt positiivne areng, sest paljud inimesed on aastaid nõustunud asjadega, mis on neid kurnanud, lihtsalt seetõttu, et nad ei osanud või ei julgenud keelduda. Samas hoiatab ta, et piiride mõistet kiputakse mõistma valesti. Piir ei ole müür, mille taha end peita, ega relv, millega teist karistada, vaid selgitus sellest, mis on sulle vastuvõetav ja mis mitte.\n\n**B** Vainu sõnul algab hea piiri seadmine iseenda mõistmisest. Enne kui midagi teisele ütled, pead aru saama, mis sind häirib ja miks. Kui kolleeg saadab sulle õhtul kell kümme töökirju, võib probleem olla selles, et kirjad segavad sinu puhkust, või selles, et sa tunned survet neile kohe vastata. Need on kaks erinevat probleemi, mis vajavad erinevat lahendust. Esimesel juhul võid lülitada teavitused välja, teisel juhul tuleb kolleegiga kokku leppida, millal vastust oodatakse.\n\n**C** Teiseks soovitab Vainu piiri sõnastada enda kaudu, mitte teise süüdistamise kaudu. Lause „sa oled täiesti hoolimatu” paneb teise kaitsepositsiooni, lause „mul on raske õhtuti töökirjadest välja lülituda ja ma vastan neile edaspidi järgmisel hommikul” annab aga selge info ilma rünnakuta. Oluline on ka konkreetsus: „vajan rohkem ruumi” on ebamäärane, „vajan pühapäeviti paar tundi aega ainult iseendale” on selge.\n\n**D** Kolmandaks tuleb arvestada, et teine pool ei pruugi piiriga kohe nõustuda. Konflikti olukorras on loomulik, et inimene vaidleb vastu, solvub või proovib piiri nihutada. Vainu sõnul on just siin oluline mitte taganeda, kuid ka mitte eskaleerida. Võib korrata oma seisukohta rahulikult, tunnistada teise tundeid ja vajadusel pakkuda kompromissi, mis ei riku põhilist. Näiteks: „Saan aru, et projekt on kiire ja sulle on oluline kiire vastus. Kui on tõesti kiireloomuline, helista mulle, kuid tavalistele kirjadele vastan hommikul”. Kompromissi ja piiri erinevus seisneb selles, et kompromiss puudutab vahendeid, piir aga põhimõtet.\n\n**E** Vainu toob välja ka levinud vea: piiri seadmine liiga hilja. Paljud inimesed taluvad pikka aega olukorda, mis neid häirib, kuni kannatus katkeb ja nad plahvatavad. Siis tuleb piir välja vihasena ja ülepakutuna ning teine pool ei mõista, miks varem kõik sobis. Varajane ja rahulik vestlus on palju tõhusam. Lõpuks rõhutab psühholoog, et piiride seadmine on vastastikune protsess. Kui ootame, et teised austaksid meie piire, peame ka ise küsima ja austama nende omasid. Suhe, kus mõlemad teavad, mis on teisele oluline, ei ole nõrgem, vaid tugevam.\n\n**F** Psühholoog lisab, et piiride seadmisel on suur roll ka sellel, kuidas me ise teiste keeldumisele reageerime. Kui kolleeg ütleb meile, et ta ei saa sel nädalal aidata, tõlgendame seda sageli isikliku tagasilükkamisena, kuigi tegelikult hoolitseb ta lihtsalt oma aja ja jõu eest. Kui suudame teiste piire austada ilma solvumata, muutub ka meil endil lihtsamaks oma piire seada, sest me ei karda enam, et keeldumine rikub suhte. Vainu sõnul on see kultuuri küsimus: töökohtades ja peredes, kus keeldumist peetakse normaalseks, on inimesed üldiselt rahulolevamad ja vähem läbipõlenud. Seetõttu soovitab ta alustada väikestest sammudest, näiteks öelda kord nädalas teadlikult ei asjale, mis ei ole oluline, ning jälgida, mis juhtub. Tema sõnul märkab inimene juba paari nädalaga, et maailm ei kuku kokku.',
        [['Miks on piiride teema levik positiivne?', 'paljud on nõustunud kurnavate asjadega, sest ei julgenud keelduda'], ['Mida piir ei ole?', 'müür ega relv'], ['Miks on vaja kõigepealt ennast mõista?', 'sama olukord võib peita erinevaid probleeme, mis vajavad erinevat lahendust'], ['Kuidas sõnastada piiri ilma rünnakuta?', 'enda kaudu ja konkreetselt'], ['Mida teha, kui teine vaidleb vastu?', 'mitte taganeda, mitte eskaleerida, korrata rahulikult, tunnistada tundeid, kompromiss'], ['Mis vahe on kompromissil ja piiril?', 'kompromiss puudutab vahendeid, piir põhimõtet'], ['Miks on hiline piiri seadmine probleem?', 'kannatus katkeb, piir tuleb välja vihase ja ülepakutuna']]),
      B.gaps('c1_004_d_parts', 'Millises lõigus?', 'Loe väited. Kirjuta, millises lõigus (A–F) see mõte on. Mõni lõik sobib mitmele väitele.', [
        'Selgitatakse, et sama ebameeldiv olukord võib peita endas kaht täiesti erinevat probleemi. → [B]',
        'Soovitatakse alustada väikestest igapäevastest keeldumistest ja jälgida nende tagajärgi. → [F]',
        'Kirjeldatakse, mis juhtub, kui inimene talub häirivat olukorda liiga kaua. → [E]',
        'Hoiatatakse, et piiride mõistet tõlgendatakse tänapäeval sageli valesti. → [A]',
        'Näidatakse, kuidas ebamäärane soov muuta konkreetseks ja selgeks palveks. → [C]',
        'Rõhutatakse, et vastuseisule ei tohi reageerida ei taganemise ega eskaleerimisega. → [D]',
        'Väidetakse, et keeldumist normaalseks pidavates kollektiivides on inimesed vähem läbipõlenud. → [F]',
        'Selgitatakse kompromissi ja piiri erinevust vahendite ja põhimõtte kaudu. → [D]',
        'Kirjeldatakse, kuidas piiride teema on jõudnud psühholoogide kabinetist argiellu. → [A]',
        'Võrreldakse süüdistavat lauset ja enda kaudu sõnastatud lauset. → [C]',
        'Märgitakse, et kolleegi keeldumist tõlgendatakse sageli ekslikult isikliku tagasilükkamisena. → [F]',
        'Väidetakse, et suhe, kus mõlemad teavad teise vajadusi, ei ole nõrgem, vaid tugevam. → [E]',
      ], '', 'full', 'g_read'),
      B.notice('c1_004_d_notice', 'Märka: piir, vastuväide, kompromiss.', ['Piir enda kaudu: **Mul on raske…, seetõttu…** · **Ma vajan…** · **Edaspidi…**', 'Teise tunnete tunnistamine: **Saan aru, et sulle on oluline…** · **Mõistan, et see on sinu jaoks ebameeldiv.**', 'Viisakas vastuväide: **Ma näen seda teisiti, sest…** · **Ma ei saa sellega päris nõustuda.**', 'Kompromiss vahendites: **Kui see on tõesti kiire, siis…** · **Mis oleks, kui…?**', 'Kindlus ilma eskalatsioonita: **Ma mõistan, kuid minu otsus jääb samaks.**'], 'full'),
      B.transformation('c1_004_d_trans', 'Süüdistusest piiriks.', 'Kirjuta lause ümber piirina, mis on sõnastatud enda kaudu ja konkreetselt.', [['Sa oled täiesti hoolimatu, saadad kirju öösel!', 'enda kaudu + konkreetne', 'Mul on raske õhtuti tööst välja lülituda, seetõttu vastan kirjadele edaspidi hommikul.'], ['Ära sega mind kogu aeg!', 'konkreetne vajadus', 'Vajan tööpäeva esimesel poolel kaks tundi segamatut aega.'], ['Sa küsid alati raha laenuks.', 'selge piir', 'Ma ei saa sulle enam raha laenata, kuid aitan hea meelega eelarvet koostada.'], ['Ma vajan rohkem ruumi.', 'konkreetne', 'Vajan pühapäeviti paar tundi aega ainult iseendale.'], ['Sa oled liiga nõudlik.', 'tunnistamine + piir', 'Saan aru, et sulle on kvaliteet oluline, kuid ma ei saa sel nädalal rohkem tunde teha.'], ['Kõik või mitte midagi!', 'kompromiss vahendites', 'Põhimõte jääb samaks, kuid kiirel juhul võime leida erandi.'], ['Sa helistad mulle alati pühapäeva hommikul kell kaheksa!', 'enda kaudu + konkreetne', 'Pühapäeva hommik on mulle puhkamiseks oluline, seetõttu palun helista edaspidi pärast kella kümmet.'], ['Lõpeta mu laua pealt asjade võtmine!', 'selge palve', 'Palun küsi enne, kui võtad mu laualt dokumente, sest muidu ei leia ma neid hiljem üles.'], ['Sa ei austa kunagi minu aega.', 'konkreetne vajadus', 'Mulle on oluline, et koosolekud algaksid õigel ajal, sest mul on pärast neid kohe järgmine kohustus.'], ['Ma ei tule su sünnipäevale, kui sinna tuleb ka Mart.', 'taktitundeline piir', 'Mul on Mardiga praegu keeruline periood, seetõttu tuleksin pigem sinuga eraldi tähistama.']]),
      B.errorfix('c1_004_d_fix', 'Paranda.', 'Igas lauses on üks viga (rektsioon, vorm või sõnajärg). Kirjuta lause grammatiliselt õigesti.', [['Ma ei saa sinu ettepanekut nõustuda, sest minu kogemus samasugustes olukordades on olnud hoopis teistsugune.', 'Ma ei saa sinu ettepanekuga nõustuda, sest minu kogemus samasugustes olukordades on olnud hoopis teistsugune.'], ['Saan aru, et sulle on oluline kiiret vastust, eriti nüüd, kui projekti tähtaeg on nii lähedal.', 'Saan aru, et sulle on oluline kiire vastus, eriti nüüd, kui projekti tähtaeg on nii lähedal.'], ['Mul on raske õhtuti tööst välja lülitama, kui telefon iga paari minuti tagant uusi kirju näitab.', 'Mul on raske õhtuti tööst välja lülituda, kui telefon iga paari minuti tagant uusi kirju näitab.'], ['Ma mõistan sinu muret väga hästi, kuid minu otsus jääb selles küsimuses siiski sama.', 'Ma mõistan sinu muret väga hästi, kuid minu otsus jääb selles küsimuses siiski samaks.'], ['Ta ei taganenud oma põhimõtet isegi siis, kui kogu meeskond tema peale survet avaldas.', 'Ta ei taganenud oma põhimõttest isegi siis, kui kogu meeskond tema peale survet avaldas.'], ['Konflikt eskaleeris kiiresti, sest kumbki pool ei olnud valmis teist lõpuni ära kuulama.', 'Konflikt eskaleerus kiiresti, sest kumbki pool ei olnud valmis teist lõpuni ära kuulama.'],
        ['Kolleeg proovis minu piiri iga nädal natukene edasi nihutama.', 'Kolleeg proovis minu piiri iga nädal natukene edasi nihutada.'],
        ['Pidev ületöötamine on teda aastate jooksul täielikult kurnatud.', 'Pidev ületöötamine on teda aastate jooksul täielikult kurnanud.'],
        ['Ma ei saa sinuga selle küsimuses kuidagi nõustuda, sest mul on teised andmed.', 'Ma ei saa sinuga selles küsimuses kuidagi nõustuda, sest mul on teised andmed.'],
        ['Pärast pikka vaidlust nad lõpuks leppisid kompromissile, mis sobis mõlemale.', 'Pärast pikka vaidlust leppisid nad lõpuks kompromissiga, mis sobis mõlemale.|Pärast pikka vaidlust jõudsid nad lõpuks kompromissini, mis sobis mõlemale.'],
      ]),
      B.speaking('c1_004_d_say', 'Piir, mille seadsin.', 'Räägi 2–3 minutit: millal oled pidanud kellelegi piiri seadma? Kas seadsid selle õigel ajal? Kuidas teine reageeris ja mida sa sellest õppisid?', ['Mis oli olukord?', 'Kuidas sa piiri sõnastasid?', 'Kuidas teine reageeris?', 'Mida teeksid teisiti?'], [120, 210], ['mul on raske', 'saan aru, et', 'kompromissina', 'minu otsus jääb samaks']),
      B.writing('c1_004_d_write', 'Minu järgmine piir.', 'Kirjuta 8–12 lauset: milline piir oleks sul vaja lähiajal seada, kuidas sa selle enda kaudu ja konkreetselt sõnastad ning milline kompromiss oleks võimalik.', [8, 12], ['mul on raske', 'edaspidi', 'saan aru, et', 'kompromissina'], 3),
    ],
    practice: [
      B.cloze('c1_004_p_cloze', 'Vali lünka sobiv lause.', 'Loe artiklit. Igas lüngas on kolm lauset: vali see, mis sobib teksti sisu ja loogikaga (Harno C1 lugemise 2. ülesanne).', 'Miks me vaidleme valesti?', [
        'Konflikt on iga meeskonna loomulik osa. Kui inimesed töötavad koos, on neil paratamatult erinevad huvid, harjumused ja arusaamad sellest, kuidas tööd teha. {*Probleem ei ole seega konflikt ise, vaid see, kuidas seda lahendatakse.|Seetõttu tuleks igasugune vaidlus meeskonnas kohe keelata.|Õnneks tekib konflikte ainult halbades meeskondades.} Uuringud näitavad, et hästi juhitud vaidlus võib meeskonna otsuseid isegi parandada.',
        '',
        'Kõige sagedasem viga on see, et vaidluse käigus hakatakse rääkima inimesest, mitte probleemist. {*Lause „sa oled alati hiljaks jäänud” muutub kiiresti hinnanguks kogu inimese kohta.|Lause „sa oled alati hiljaks jäänud” on täiesti neutraalne kirjeldus.|Lause „sa oled alati hiljaks jäänud” aitab tavaliselt konflikti kiiresti lõpetada.} Sellisele etteheitele vastab teine tavaliselt kaitsega ja vestlus liigub lahendusest üha kaugemale. {*Kui aga öelda „aruanne jõudis minuni hilja ja see lükkas minu töö edasi”, on vestlus kohe asjalikum.|Kui aga öelda sama asja valjemalt, saab teine kindlasti aru.|Kui aga vaikida, laheneb probleem alati iseenesest.}',
        '',
        'Teine levinud viga on vaikimine. Paljud eelistavad ebameeldivat teemat vältida, lootes, et probleem laheneb iseenesest. {*Tegelikult kogunevad lahendamata pinged aga aja jooksul ja puhkevad hiljem palju valusamalt.|Tegelikult kaovad lahendamata pinged alati mõne päevaga.|Tegelikult ei mõjuta vaikimine meeskonna õhkkonda mitte kuidagi.} {*Juhid peaksid seepärast looma õhkkonna, kus eriarvamust on lubatud ja isegi oodatud välja öelda.|Juhid peaksid seepärast keelama kõik ebameeldivad teemad koosolekutel.|Juhid ei saa meeskonna õhkkonda kuidagi mõjutada.}',
        '',
        'Kuidas siis vaielda konstruktiivselt? {*Esimene samm on eristada fakte tõlgendustest.|Esimene samm on võita vaidlus iga hinna eest.|Esimene samm on rääkida võimalikult valjult.} „Aruanne jõudis minuni kaks päeva pärast tähtaega” on fakt, „sa ei hooli meeskonnast” aga tõlgendus. Teine samm on küsida, mida teine pool tegelikult vajab. {*Sageli selgub, et pealtnäha vastandlikud seisukohad põhinevad sarnastel vajadustel.|Sageli selgub, et teisel poolel ei ole mingeid vajadusi.|Sageli selgub, et küsimine teeb olukorra ainult hullemaks.}',
        '',
        'Kompromiss ei tähenda alati, et mõlemad loobuvad poolest. {*Mõnikord leidub lahendus, mis rahuldab mõlema poole põhivajadusi peaaegu täielikult.|Kompromiss tähendab alati, et üks pool kaotab kõik.|Kompromissi otsimine on alati ajaraiskamine.} Selleks on aga vaja loovust ja valmisolekut vaadata probleemi uue nurga alt. {*Läbirääkimiste asjatundjad nimetavad seda huvipõhiseks lähenemiseks.|Läbirääkimiste asjatundjad soovitavad seda kindlasti vältida.|Seda lähenemist ei ole siiani keegi kasutanud.}',
        '',
        'Lõpuks on oluline ka see, mis juhtub pärast vaidlust. {*Kokkulepe tasub kirja panna, et hiljem ei tekiks erinevaid mälestusi.|Kokkuleppest ei tohiks pärast vaidlust enam kunagi rääkida.|Kokkulepe kehtib ainult seni, kuni keegi seda ei mäleta.} Hea meeskond ei ole see, kus kunagi ei vaielda, vaid see, kus vaidlus lõpeb uue lahendusega.',
      ], 'g_read'),
      B.formtext('c1_004_p_formtext', 'Pane sõnad õigesse vormi.', 'Kirjuta sulgudes olev sõna lünka sellises vormis, nagu lause nõuab. Mõnikord tuleb sõnast moodustada uus sõna.', 'Piir ei ole ebaviisakus', [
        'Piiride seadmine ei ole [ebaviisakus] (ebaviisakas), vaid selgus. Kui inimene [väljendab] (väljendama) oma vajadusi rahulikult, on teisel lihtsam neid arvestada.',
        '',
        'Paljud aga kardavad, et [keeldumine] (keelduma) rikub suhte. Seetõttu nõustutakse ka asjadega, mis on [koormavad] (koormav) ja aja jooksul kurnavad.',
        '',
        'Psühholoogide sõnul tasub piir seada [õigeaegselt] (õigeaegne), enne kui pahameel kasvab liiga suureks. Hiljaks jäänud piir kõlab sageli [vihasemalt] (vihane), kui inimene ise soovib.',
        '',
        'Oluline on ka teise poole [vajaduste] (vajadus) tunnistamine. Lause „saan aru, et sul on kiire” [vähendab] (vähendama) pinget ja näitab, et oled kuulanud. Kui teine siiski [vaidleb] (vaidlema) vastu, võib oma seisukohta rahulikult korrata ja pakkuda [kompromissi] (kompromiss).',
      ], 'g_vocab'),
      B.listening('c1_004_p_news', 'Kuula uudist.', 'Kuula uudislõiku kaks korda. Vasta igale küsimusele lühidalt (1–3 sõna).', [
        'Tere õhtust, kuulate uudiseid. Tööinspektsiooni värske ülevaate järgi pöördus mullu töövaidluskomisjoni ligi neli tuhat töötajat, mis on kümnendiku võrra rohkem kui aasta varem.',
        'Kõige sagedamini vaieldi saamata jäänud töötasu ja ületunnitöö hüvitamise üle.',
        'Märgatavalt on kasvanud ka nende kaebuste arv, mis puudutavad nõuet olla kättesaadav väljaspool tööaega.',
        'Tööinspektsiooni juhi Andres Tamme sõnul ei tea paljud töötajad, et seadus ei kohusta neid pärast tööpäeva lõppu töökirjadele vastama.',
        'Tamme hinnangul saaks suure osa vaidlustest lahendada juba töökohas, kui pooled räägiksid probleemidest varakult ja rahulikult.',
        'Selleks on inspektsioon koostanud uue juhendi, mis aitab tööandjatel ja töötajatel kokku leppida, millal ja kuidas suheldakse väljaspool tööaega.',
        'Juhend on tasuta kättesaadav inspektsiooni kodulehel eesti, vene ja inglise keeles.',
        'Lisaks pakub inspektsioon alates järgmisest kuust tasuta lepitusteenust, kus koolitatud vahendaja aitab pooltel kokkuleppele jõuda.',
        'Teenust saavad taotleda nii töötajad kui ka tööandjad ning lepitusele kulub tavaliselt kaks kuni kolm kohtumist.',
      ], [
        'Mitu töötajat pöördus mullu töövaidluskomisjoni poole? [ligi neli tuhat|neli tuhat|4000]',
        'Mille üle vaieldi töövaidluskomisjonis kõige sagedamini? [töötasu ja ületunnitöö|töötasu ja ületundide]',
        'Milliste kaebuste arv on viimasel ajal märgatavalt kasvanud? [kättesaadavuse nõude|töövälise kättesaadavuse]',
        'Mida seadus inspektsiooni juhi sõnul töötajatelt pärast tööpäeva ei nõua? [töökirjadele vastamist|kirjadele vastamist]',
        'Kus saaks suure osa vaidlustest juhi hinnangul lahendada? [juba töökohas|töökohas]',
        'Mis keeltes on inspektsiooni uus juhend kättesaadav? [eesti, vene ja inglise|kolmes keeles]',
        'Mitu kohtumist kulub lepitusele tavaliselt? [kaks kuni kolm|2–3]',
      ], 'g_read'),
      B.gaps('c1_004_p_gaps', 'Konflikti sõnavara.', 'Kirjuta sobiv sõna õiges vormis. Kaks sõna jääb üle: eskaleeruma, taganema, vastuvõetav, solvuma, nihutama, kurnama, leppima, vabandama, hüvitama, vahendaja, lepitus, tõlgendus.', ['Kui vaidluses keegi teist ära ei kuula, võib ka väike konflikt väga kiiresti [eskaleeruda].', 'Ta ei tahtnud oma põhimõttest [taganeda], kuid oli valmis arutama tähtaegu.', 'Pidev ületöötamine ja nõudmine olla alati kättesaadav on teda viimastel aastatel tugevasti [kurnanud].', 'Enne läbirääkimisi pean endale selgeks tegema, mis on mulle [vastuvõetav] ja mis mitte.', 'Ta [solvus], kui ma keeldusin, kuigi ütlesin seda väga viisakalt.', 'Kolleeg proovis piiri järk-järgult [nihutada], küsides iga nädal veidi rohkem.', 'Pärast pikka arutelu [leppisid] pooled kokku, et remonti tehakse ainult laupäeviti.', 'Ta [vabandas] koosolekul avalikult, sest oli kolleegi kõigi kuuldes ebaõiglaselt süüdistanud.', 'Tööandja pidi töötajale [hüvitama] kõik viimase poole aasta jooksul tehtud ületunnid.', 'Kui pooled ei suuda ise kokku leppida, võib appi kutsuda erapooletu [vahendaja].']),
      B.rolecards('c1_004_p_broken', 'Katkine plaat ja sild.', 'Rääkige 5 minutit. Üks seab piiri, teine proovib seda kolm korda nihutada.',
        'Sa ei saa sel nädalal lisaprojekti võtta. Korda oma piiri rahulikult, tunnista kolleegi survet ja paku kompromissi vahendites (nt järgmisel nädalal või ainult üks osa).', 'Oled kolleeg. Proovi piiri nihutada kolm korda: 1) „see võtab ainult tunnikese”, 2) „keegi teine ei oska”, 3) „juht ootab seda sinult”. Reageeri partneri kompromissile.',
        ['Saan aru, et…', 'Minu vastus jääb samaks…', 'Mis oleks, kui…?'], ['Aga see võtab ainult…', 'Keegi teine ei oska…', 'Olgu, kui nii…']),
      TR('c1_004_p_tr', ['Если в споре никто не слушает, конфликт быстро обостряется.', 'Он не хотел отступать от своего принципа.', 'Постоянная переработка годами его изматывала.', 'Коллега пытался постепенно сдвинуть границу.', 'Я понимаю твоё давление, но мой ответ остаётся прежним.', 'Что если я возьму только одну часть проекта?', 'Работодатель обязан компенсировать работнику все сверхурочные часы.', 'Многие не знают, что закон не обязывает их отвечать на рабочие письма вечером.', 'Нейтральный посредник помогает сторонам прийти к соглашению.', 'Большую часть споров можно решить прямо на рабочем месте, если говорить о проблемах вовремя.']),
      B.errorfix('c1_004_p_neutral', 'Süüdistusest neutraalseks.', 'Kirjuta lause neutraalseks ja konstruktiivseks, nagu sobib korteriühistu ametlikku kirja (seda vajad ka Kasuta-lehel). Näidisvastus on üks võimalus.', [
        ['Kolmanda korruse mees on täiesti hoolimatu ja ei mõtle kunagi teistele.', 'Mitu elanikku on viimase kuu jooksul kurtnud nädalavahetustel toimuvate remonditööde müra üle.'],
        ['Ta lõhub oma trelliga pühapäeva hommikuti kõigi majaelanike une.', 'Pühapäeva hommikuti tehtavad remonditööd segavad paljude elanike puhkust, eriti väikeste lastega peredel.'],
        ['Me nõuame, et ta lõpetaks selle lärmamise kohe ja jäädavalt!', 'Teeme ettepaneku piirata müra tekitavaid töid nädalavahetusel kindlate kellaaegadega, mis sobiksid kõigile.'],
        ['Meie maja kodukord on täiesti mõttetu ega aita kedagi.', 'Kehtiv kodukord ei reguleeri nädalavahetuse remonditöid, mistõttu tekivad arusaamatused naabrite vahel.'],
        ['Tal on ükskõik, mida teised majaelanikud tema remondist arvavad.', 'Mõistame, et paljud elanikud saavad töö tõttu oma korteris remonti teha ainult nädalavahetusel.'],
        ['Kes selle reegliga ei nõustu, on lihtsalt kõigi naabrite vastu.', 'Loodame, et leiame üheskoos lahenduse, mis arvestab kõigi majaelanike vajadustega võrdselt.'],
        ['Korteri seitsme elanik teeb meelega müra just siis, kui kõik puhkavad.', 'Korteris 7 tehakse remonti peamiselt nädalavahetustel, sest elanik töötab nädala sees vahetustega.'],
        ['Lapsed peavad lihtsalt harjuma, et linnas on alati müra.', 'Mõistame, et väikeste lastega peredele on vaiksed hommikud eriti olulised.'],
        ['Juhatus ei tee kunagi midagi ja laseb probleemidel lihtsalt kasvada.', 'Teeme juhatusele ettepaneku arutada küsimust lähimal üldkoosolekul ja täiendada kodukorda.'],
        ['Kõik teised majad on juba ammu palju targemad kui meie.', 'Teistes majades on hästi toiminud kompromiss, mis piirab müra nädalavahetusel kindlate kellaaegadega.'],
      ]),
      B.speaking('c1_004_p_say', 'Analüüsi.', 'Valmista 3 minutit ette ja räägi 2–3 minutit: miks on piiride seadmine paljudele raske? Kas see sõltub kultuurist, iseloomust või olukorrast? Too näiteid.', ['Miks on raske öelda „ei”?', 'Kuidas mõjutab kultuur?', 'Kuidas mõjutab võimusuhe (juht, vanem)?', 'Mis aitab?'], [120, 210]),
    ],
    transfer: [
      B.text('c1_004_t_situation', 'Uus olukord', 'Sinu korteriühistus on konflikt: üks naaber teeb igal nädalavahetusel remonti, sealhulgas pühapäeva hommikuti, ja kodukord seda otseselt ei keela. Mitu naabrit on pahased, kuid keegi ei ole temaga rääkinud. Sind valiti üldkoosolekul inimeseks, kes peab naabriga rääkima ja vajadusel tegema ettepaneku kodukorra muutmiseks.'),
      B.chart('c1_004_t_chart', 'Müra kohta juhatusele laekunud kaebused nädalapäeva ja kellaaja järgi (arv, jaanuar–september)', { kind: 'bar', unit: '', series: ['Tööpäev', 'Laupäev', 'Pühapäev'], rows: ['8–10 | 2 | 9 | 14', '10–12 | 1 | 4 | 7', '12–16 | 1 | 2 | 3', '16–20 | 3 | 3 | 5', '20–22 | 6 | 4 | 4'], source: 'Allikas: väljamõeldud näidisandmed (õppeülesanne)' }),
      B.reading('c1_004_t_read', 'Loe ühistu foorumit.', 'Vaata diagrammi, loe juhatuse teadet ja nelja naabri kirja. Vasta küsimustele oma sõnadega; neid mõtteid vajad vestluses ja ettepanekus.', 'Ühistu foorum: remont nädalavahetusel', [
        'Juhatus: Head elanikud! Viimase kuu jooksul on juhatusele laekunud mitu kaebust nädalavahetustel toimuvate remonditööde kohta. Kehtiv kodukord näeb ette, et müra tekitavaid töid tehakse tööpäevadel kella kaheksast kahekümneni, kuid nädalavahetuste kohta ei ütle kodukord midagi. Juhatus palub elanikel oma arvamust avaldada, et üldkoosolek saaks teha põhjendatud ja kõigile arusaadava otsuse.',
        '',
        'Korter 12: Meie peres on kaks väikest last, kes magavad nädalavahetuse hommikuti kauem, sest nädala sees tõuseme kõik juba kell kuus. Kui naabri juures hakkab pühapäeval kell kaheksa trell undama, on meie ainus puhkehommik rikutud ja lapsed on terve päeva väsinud. Ma ei vastusta remonti üldiselt ega taha kedagi süüdistada, kuid palun, et pühapäev jääks vaikseks päevaks või et vähemalt hommik oleks rahulik.',
        '',
        'Korter 7: Töötan nädala sees vahetustega ja jõuan koju sageli alles hilja õhtul. Remondiks on mul aega ainult laupäeval ja pühapäeval. Saan aru, et müra on ebameeldiv, ja püüan teha kõige valjemad tööd keskpäeval. Kui pühapäev keelataks täielikult, veniks remont aga mitu kuud, mis oleks naabritele veelgi koormavam. Olen valmis kokku leppima kellaajad, kuid mitte loobuma kahest vabast päevast.',
        '',
        'Korter 15: Töötan kodus ja minu jaoks on probleem pigem see, et keegi ei tea ette, millal müra tuleb. Kui teaksin, et remont kestab näiteks kaks nädalat ja kõige valjemad tööd tehakse laupäeva pärastlõunal, saaksin oma päeva selle järgi planeerida või minna sel ajal raamatukokku. Ettearvamatus kurnab mind tegelikult rohkem kui müra ise, sest ma ei saa kunagi rahulikult keskenduda ega olulisi kõnesid planeerida. Seetõttu toetan reeglit, mis kohustab suuremast remondist naabreid aegsasti teavitama, ja ka kokkulepet, et pühapäeva hommik jääb vaikseks.',
        '',
        'Korter 3: Elan selles majas kolmkümmend aastat ja mäletan aegu, mil naabrid omavahel otse rääkisid. Minu meelest ei lahenda iga probleemi uus reegel, sest reeglid ei asenda head tahet. Võib-olla piisaks sellest, kui remondi tegija annaks oma plaanidest ette teada ja küsiks naabritelt, millised kellaajad neid kõige vähem häirivad. Kui sellest ei piisa, võib reegli hiljem alati lisada. Igal juhul palun, et me ei hakkaks üksteist foorumis süüdistama, sest pärast vaidlust peame ikka samas trepikojas elama.',
        '',
        'Juhatuse märkus: Juhatus tänab kõiki, kes on oma arvamust rahulikult ja lugupidavalt väljendanud. Teistes majades kasutatakse sageli kompromissi, mille järgi on laupäeviti müra tekitavad tööd lubatud kella kümnest kaheksateistkümneni ja pühapäeviti kella kaheteistkümnest kuueteistkümneni. Lisaks palutakse suuremast remondist teavitada naabreid vähemalt nädal ette. Juhatus on kokku võtnud ka tänavu laekunud kaebused (vt diagrammi): enamik neist puudutab pühapäeva ja laupäeva hommikuid. Üldkoosolek toimub kuu viimasel neljapäeval kell kaheksateist ühistu ruumides ning kõik ettepanekud palume saata juhatusele vähemalt nädal enne koosolekut.',
      ].join('\n'), [['Mida kehtiv kodukord nädalavahetuse remonditööde kohta ütleb?', 'mitte midagi, see reguleerib ainult tööpäevi|nädalavahetuse kohta ei ütle see midagi'], ['Miks on pühapäeva hommik korteri 12 perele eriti oluline?', 'see on nende ainus puhkehommik, sest nädala sees tõustakse vara|lapsed saavad siis kauem magada'], ['Millise ohu toob välja korteri 7 elanik, kui pühapäev keelataks?', 'remont veniks mitu kuud ja koormaks naabreid rohkem|remont kestaks palju kauem'], ['Mis häirib korteri 15 elanikku kõige rohkem?', 'see, et müra tuleb ootamatult ja seda ei saa planeerida|ettearvamatus'], ['Mida soovitab korteri 3 elanik uue reegli asemel?', 'otsest suhtlemist ja remondist ette teatamist|et remondi tegija räägiks naabritega'], ['Milline kompromiss on teistes majades kasutusel?', 'laupäeval 10–18, pühapäeval 12–16 ja teavitus nädal ette|nädalavahetusel piiratud kellaajad']], 'g_read'),
      B.rolecards('c1_004_t_talk', 'Vestlus naabriga.', 'Rääkige 6 minutit. Naaber on alguses kaitsepositsioonis.',
        'Räägi naabriga rahulikult: kirjelda fakte, tunnista tema vajadust remonti teha, sõnasta piir (pühapäeva hommik) ja paku kompromissi.', 'Oled naaber. Töötad nädala sees pikki päevi ja remondiks on aega ainult nädalavahetusel. Alguses ütle: „Kodukord ei keela!” Hiljem ole valmis kompromissiks, kui sind ei rünnata.',
        ['Tahaksin rääkida…', 'Saan aru, et sul on aega ainult…', 'Mis oleks, kui…?'], ['Kodukord ei keela…', 'Mul ei ole muud aega…', 'Olgu, kui…']),
      B.writing('c1_004_t_sum', 'Kokkuvõte juhatusele (u 180 sõna).', 'Kirjuta juhatusele umbes 180-sõnaline kokkuvõte enne üldkoosolekut (Harno C1 kirjutamise 1. ülesanne): mida näitab diagramm, millised vajadused kõlasid foorumis ja milline reegel võiks need ühendada. Kirjuta neutraalselt, ilma nimede ja süüdistusteta.', [10, 13], ['kõige rohkem kaebusi', 'võrreldes … -ga', 'ühelt poolt … teiselt poolt', 'seetõttu teeme ettepaneku'], 3),
      B.speaking('c1_004_t_say', 'Sõnavõtt üldkoosolekul: 3 min ettevalmistust, 2–3 min rääkimist.', 'Sa võtad üldkoosolekul sõna. Räägi 2–3 minutit (sissejuhatus, arendus, kokkuvõte), kasuta diagrammi ja foorumi mõtteid ning vasta seejärel naabri küsimusele: kas reeglid (kodukord, seadused) on parem viis konfliktide lahendamiseks kui omavaheline vestlus? Millal kumb?', ['Mis on reeglite eelis?', 'Mis on vestluse eelis?', 'Too näide.', 'Mis on sinu järeldus?'], [150, 210]),
      B.rubric('c1_004_t_rubric', 'Hinda kokkuvõtet Harno C1 kriteeriumide järgi.', 'Märgi, mis on olemas; puuduv osa paranda enne saatmist.', ['Ülesande täitmine: diagrammi peamine muster ja foorumi vajadused on välja toodud, lõpus on konkreetne ettepanek (päevad, kellaajad).', 'Ülesehitus ja sidusus: sissejuhatus, andmed, seisukohad, ettepanek; sidesõnad ühelt poolt … teiselt poolt, seetõttu.', 'Keelekasutus: neutraalne ametlik register, täpne sõnavara, korrektne grammatika ja õigekiri.', 'Toon: rahulik ja lugupidav, ilma nimede ja süüdistusteta.', 'Pikkus umbes 180 sõna.']),
    ],
  },

  'est-c1-005': {
    title: 'Emotsioonid, hoiakud ja varjatud tähendus',
    canDo: 'Ma tuvastan tekstis ja kõnes irooniat, implitsiitset hoiakut, emotsionaalset värvingut ja kõneleja kavatsust ning selgitan, millised keelevahendid neid loovad.',
    template: 'v3',
    discover: [
      B.reading('c1_005_d_read', 'Loe kolumni.', 'Loe kolumn läbi ja leia vähemalt viis kohta, kus autor väljendab hoiakut kaudselt (iroonia, liialdus, sõnavalik). Märka, kus toon muutub.', 'Meie imeline uus kontor',
        'Eelmisel kuul kolis meie ettevõte uude kontorisse, mida juhtkond tutvustas sõnadega „tuleviku töökeskkond”. Ma pean tunnistama, et tulevik on tõesti saabunud, ja vähemalt mina olen sellest sügavalt liigutatud. Varem oli igal töötajal oma laud, oma tool ja isegi oma sahtel, kuhu sai panna pliiatsi või fotot lastest. Nüüd oleme sellisest vanamoodsast omanditundest lõpuks vabastatud ning iga hommik algab põneva seiklusega, mida nimetatakse vaba laua otsimiseks. Kes tuleb kell kaheksa, saab akna alla, kes kell üheksa, leiab end köögi kõrvalt, ning kes julgeb ilmuda alles pärast kümmet, avastab enda jaoks trepikoja. See on suurepärane viis kasvatada töötajates täpsust, ja tuleb tunnistada, et kunagi varem ei ole me nii varakult tööle jõudnud.\n\nKontori kõige uhkem osa on avatud ruum, mille arhitekt kirjeldas kui „suhtlust soodustavat keskkonda”. Ja tõepoolest, suhtlus on muutunud uskumatult intensiivseks. Ma tean nüüd üksikasjalikult, millal minu kolleegi tütar läheb hambaarsti juurde, mida müügijuht arvab oma ämmast ja millist dieeti peab raamatupidaja sel nädalal. Mõnikord tundub, et oleme üks suur pere, kellel lihtsalt puudub võimalus uks kinni panna.\n\nKeskendumist vajavateks töödeks on ruumi nurgas loodud kolm vaikuseboksi, mis meenutavad pisut telefoniputkasid ja on ka umbes sama suured. Kolm boksi kuuekümne inimese kohta tähendab, et nende broneerimine on muutunud omaette spordialaks. Parimad meist on õppinud broneerima neid juba esmaspäeva hommikul terveks nädalaks, mis on kahtlemata tugev meeskonnatöö näide.\n\nJuhtkonna sõnul on uus kontor ka tunduvalt keskkonnasõbralikum, sest ruumi on vähem ja kulud väiksemad. Seda ei saa vaidlustada: kui ruumi on vähem, on ka inimesi vähem, sest pooled meist on avastanud kodukontori võlud. Sel moel on uus kontor saavutanud midagi, mida ükski koosolek varem ei suutnud: see on veennud meid, et kaugtöö ongi tegelikult üsna mõistlik idee.\n\nMa ei taha olla ebaõiglane. Uues kontoris on ka head asjad, näiteks suurepärane kohvimasin ja päevavalgus, mida vanas majas nappis. Samuti on tõsi, et mõned kolleegid, eriti nooremad, tunnevad end avatud ruumis tõesti hästi ja nende sõnul on lihtsam kiiresti küsimusi küsida. Võib-olla olen lihtsalt vana kooli inimene, kes vajab tööks seina ja ust. Kuid kui juhtkond järgmine kord räägib tulevikust, loodan, et nad küsivad enne ka nende käest, kes selles tulevikus peavad igapäevaselt elama. Tulevik on ju lõppude lõpuks ka meie oma, mitte ainult arhitekti joonistel.\n\nKolumni avaldamise järel sain mitu kirja kolleegidelt, kes olid samuti kogenud avatud kontori võlusid. Üks neist kirjutas, et on hakanud kandma suuri kõrvaklappe ka siis, kui ta muusikat ei kuula, sest see on ainus viis anda teistele märku, et ta vajab keskendumist. Teine märkis teravmeelselt, et meie kontor on tõepoolest suurendanud suhtlemist, kuid peamiselt nende kolleegide vahel, kes ootavad järjekorras ainsa vaba koosolekuruumi taga. Kõige rohkem rõõmustas mind aga juhtkonna vastus, kes teatas, et loob uue töörühma, mille ülesanne on parandada töökeskkonda. Töörühma esimene koosolek toimub muidugi avatud ruumis, sest kõik koosolekuruumid on juba broneeritud. Ma ei tea, kas see on iroonia või tõsine plaan, kuid igal juhul ootan huviga, millise suhtlust soodustava lahenduse töörühm meile järgmiseks välja mõtleb. Igal juhul on üks asi kindel: uues kontoris ei ole kunagi igav, ja vähemalt selles osas on juhtkonna lubadus tuleviku töökeskkonnast täielikult täitunud.',
        [['Kuidas autor tegelikult uude kontorisse suhtub?', 'kriitiliselt, irooniliselt'], ['Mida tähendab iroonia „põnev seiklus” vaba laua otsimise kohta?', 'tegelikult on see tüütu ja stressirohke'], ['Miks on „suhtlus on muutunud uskumatult intensiivseks” irooniline?', 'avatud ruumis kuuleb kõigi eraasju, mitte tööalast suhtlust'], ['Mida näitab võrdlus telefoniputkadega?', 'vaikuseboksid on liiga väikesed ja ebamugavad'], ['Kuidas autor keskkonnasõbralikkuse argumenti õõnestab?', 'inimesi on vähem, sest nad töötavad parema meelega kodus'], ['Millal muutub autori toon tõsiseks ja miks?', 'lõpus: tunnistab häid asju ja teiste arvamust, et olla õiglane'], ['Mis on kolumni tegelik sõnum?', 'juhtkond peaks küsima töötajate arvamust enne muudatusi']]),
      B.notice('c1_005_d_notice', 'Märka: varjatud hoiaku vahendid.', ['**Iroonia**: positiivsed sõnad negatiivses kontekstis — *põnev seiklus* (vaba laua otsimine)', '**Liialdus**: *uskumatult intensiivne, omaette spordiala*', '**Võrdlus ja kujund**: *meenutavad telefoniputkasid*', '**Tsitaat jutumärkides**: *„tuleviku töökeskkond”* — autor distantseerub', '**Toonimuutus**: *Ma ei taha olla ebaõiglane.* — signaal, et nüüd räägitakse tõsiselt'], 'full'),
      B.table('c1_005_d_table', 'Leia vahend.', 'Täida tabel kolumni põhjal.', 'tekstikoht, vahend, tegelik tähendus', ['„sügavalt liigutatud” | [iroonia] | autor on [pettunud/rahulolematu/kriitiline]', '„põnev seiklus” | iroonia | tüütu [laua] otsimine', '„omaette spordiala” | [liialdus] | boksi saamine on väga [raske/keeruline]', '„meenutavad telefoniputkasid” | [võrdlus] | boksid on [liiga] väikesed', '„tuleviku töökeskkond” | [tsitaat] | autor [distantseerub] juhtkonna sõnadest', '„omanditundest lõpuks vabastatud” | [iroonia] | autor [igatseb/tahab] oma lauda tagasi', '„suurepärane viis kasvatada täpsust” | iroonia | inimesed tulevad varem, et [lauda/kohta] saada', '„üks suur pere” | [kujund/metafoor] | kontoris puudub [privaatsus]', '„tugev meeskonnatöö näide” | [iroonia] | tegelikult käib bokside pärast [võistlus/konkurents]', '„Ma ei taha olla ebaõiglane.” | [toonimuutus] | autor räägib nüüd [tõsiselt]']),
      B.gaps('c1_005_p_gaps', 'Hoiaku sõnavara.', 'Kirjuta sobiv sõna õiges vormis. Kaks sõna jääb üle: irooniline, sarkastiline, distantseeruma, liialdama, varjatud, värving, siiras, neutraalne, alatoon, pilkama, kahemõtteline, võrdlus.', ['Tema kiitus oli nii ülepakutud, et kõik mõistsid, et see oli [irooniline].', 'Sõnal „poliitik” on paljude jaoks negatiivne emotsionaalne [värving].', 'Jutumärkidega annab autor mõista, et ta [distantseerub] juhtkonna sõnastusest.', 'Kui ta ütleb „kõik on kadunud”, siis ta veidi [liialdab], sest probleem on lahendatav.', 'Kriitika oli [varjatud], kuid tähelepanelik lugeja märkas seda kohe.', 'Ta vastas nii [sarkastiliselt], et kolleeg solvus ja lahkus ruumist.', 'Tema viisakates sõnades oli kuulda selget pahameele [alatooni], mida oli raske mitte märgata.', 'Koolis [pilkasid] klassikaaslased teda tema aktsendi pärast, mis tegi talle väga haiget.', 'Juhi vastus oli nii [kahemõtteline], et keegi ei saanud aru, kas projekt kiideti heaks või mitte.', 'Autor kasutab [võrdlust] „vaikuseboksid meenutavad telefoniputkasid”, et rõhutada nende ahtust.']),
      B.transformation('c1_005_d_trans', 'Otsesest irooniliseks ja tagasi.', 'Kirjuta lause ümber antud viisil. Iroonilises lauses kasuta liialdust, kujundit või positiivseid sõnu negatiivses kontekstis.', [
        ['Koosolek venis kolm tundi ja keegi ei öelnud midagi uut ega kasulikku.', 'irooniline', 'Koosolek oli nii sisukas, et kolme tunni jooksul jõudsime täpselt sinna, kust alustasime.'],
        ['Uus tarkvara jookseb iga päev kokku ja kaotab osa meie andmetest.', 'irooniline', 'Uus tarkvara annab meile iga päev suurepärase võimaluse harjutada kannatlikkust ja alustada otsast peale.'],
        ['Naaber kuulab igal õhtul kella üheni nii valjult muusikat, et me ei saa magada.', 'irooniline', 'Tänu naabri heldusele ei pea me enam ise raadiot sisse lülitama, sest muusikat jagub kogu majale.'],
        ['Rong jäi jälle tund aega hiljaks ja keegi ei teatanud põhjusest midagi.', 'irooniline', 'Raudtee hoolitseb selle eest, et meil oleks jaamas piisavalt aega mõtiskleda ja värsket õhku hingata.'],
        ['Uus kontor on kitsas ja lärmakas ning keskendumiseks ei ole ühtegi vaikset kohta.', 'irooniline', 'Uus kontor on tõeline suhtluse paradiis, kus keegi ei pea kunagi kartma vaikust ega üksindust.'],
        ['„No küll sa oled täpne,” ütleb kolleeg, kui jõuad koosolekule pool tundi hiljem.', 'otsene', 'Sa jäid koosolekule jälle pool tundi hiljaks ja see häirib mind, sest pidime kõik sind ootama.'],
        ['„Imeline ilm piknikuks,” ütleb sõber, kui vihma sajab juba kolmandat tundi järjest.', 'otsene', 'Ilm on piknikuks täiesti sobimatu, seega peaksime pikniku edasi lükkama või jääma tuppa.'],
        ['„Kas sa tõesti arvad, et see on hea idee?” küsib juht, kui esitled oma plaani.', 'otsene hoiak', 'Minu arvates on see plaan halb idee, sest see on liiga kallis ega lahenda tegelikku probleemi.'],
        ['„Tore, et sa lõpuks ka meie kirjadele vastad,” kirjutab klient pärast nädalast ootamist.', 'otsene', 'Olen pahane, et pidin teie vastust terve nädala ootama, ja ootan edaspidi kiiremat reageerimist.'],
        ['„Väga huvitav,” ütleb kuulaja ja vaatab samal ajal juba kolmandat korda kella.', 'otsene', 'See ettekanne ei pakkunud mulle huvi ja ma tahaksin, et see võimalikult kiiresti lõpeks.'],
      ]),
      B.speaking('c1_005_d_say', 'Kolumni analüüs.', 'Räägi 2–3 minutit: kuidas autor oma hoiakut väljendab? Kas iroonia on veenvam kui otsene kriitika? Kas autor on õiglane?', ['Mis on autori hoiak?', 'Millised vahendid seda loovad?', 'Miks kasutab autor irooniat?', 'Kas lõpp muudab tooni ja miks?'], [120, 210], ['irooniliselt', 'liialdus', 'autor distantseerub', 'varjatud hoiak']),
      B.writing('c1_005_d_write', 'Minu irooniline lõik.', 'Kirjuta 8–12 lauset iroonilise kolumni algus mõnest igapäevasest „uuendusest” (iseteeninduskassa, uus äpp, ümberkorraldus tööl). Kasuta vähemalt kolme vahendit: iroonia, liialdus, võrdlus, tsitaat jutumärkides. Viimane lause olgu tõsine.', [8, 12], ['tuleb tunnistada', 'kahtlemata', 'meenutab', 'ma ei taha olla ebaõiglane'], 3),
    ],
    practice: [
      B.listening('c1_005_p_radio', 'Kuulamine: raadiointervjuu „Kas eestlane saab naljast aru?”', 'Õpetaja loeb intervjuu üks kord, nagu Harno C1 eksamil. Jälgi ka saatejuhi hoiakut. Kirjuta lünka 1–3 sõna.', [
        'Saatejuht: Tere õhtust! Stuudios on keeleteadlane Tiit Org, kes on kirjutanud raamatu irooniast eesti suhtluses. Tiit, ausalt öeldes, kas iroonia on üldse teema, millest raamatut kirjutada?',
        'Tiit: (naerab) Seda küsimust kuulen tihti, ja tavaliselt just sellise tooniga. Aga jah, minu meelest on. Iroonia on üks neist asjadest, mida emakeelne kõneleja kasutab iga päev, kuid ei oska selgitada. Keeleõppija jaoks on see aga sageli kõige suurem lõks.',
        'Saatejuht: Miks just lõks?',
        'Tiit: Sest iroonilises lauses on sõnad ja tähendus vastupidised. Kui kolleeg ütleb hilinejale „No küll sa oled täpne”, kuuleb õppija, kes usaldab sõnu, kiitust. Ta tänab, ja tekib piinlik olukord, mida keegi teine ei mäleta, kuid tema mäletab seda aastaid.',
        'Saatejuht: Kas eestlased on siis eriti iroonilised?',
        'Tiit: Ma ei julgeks öelda, et eriti. Pigem on meie iroonia vaikne. Inglise iroonia on sageli mänguline ja teatraalne, meie oma on kuiv ja lühike. Sageli on see üksainus sõna, näiteks „tore”, mida öeldakse nii, et kõigile on selge, et midagi toredat ei ole.',
        'Saatejuht: Kuidas õppija sellest aru saab, kui intonatsioon on nii tagasihoidlik?',
        'Tiit: Kontekstist. Minu soovitus on lihtne: kui sõnad ei sobi olukorraga, on tõenäoliselt tegemist irooniaga. Kiitus pärast kahetunnist järjekorda ei ole kiitus. Teine märk on liialdus. Kui keegi ütleb, et koosolek oli „uskumatult põnev”, tasub kahelda.',
        'Saatejuht: Te kirjutate, et iroonia võib olla ka kaitse. Mida te selle all mõtlete?',
        'Tiit: Iroonia lubab kritiseerida nii, et selle eest ei pea vastutama. Kui keegi solvub, saab alati öelda: „See oli ju nali.” Töökohal on see mugav, aga ka ohtlik, sest kriitika jõuab kohale, kuid probleem jääb lahendamata.',
        'Saatejuht: Kas te soovitate siis irooniast loobuda?',
        'Tiit: Ei, sugugi mitte. Ilma irooniata oleks meie keel palju vaesem. Soovitan lihtsalt jälgida, kellega räägid. Sõbraga, kes tunneb sind aastaid, on iroonia mäng. E-kirjas kolleegile, keda sa vaevalt tunned, on see risk, sest kirjas ei ole intonatsiooni ega naeratust.',
        'Saatejuht: Viimane küsimus. Kas keeleõppija peaks ise irooniat kasutama?',
        'Tiit: Alguses ettevaatlikult. Iroonia on nagu vürts: väike kogus teeb toidu huvitavaks, liiga suur rikub kõik ära. Kui õppija kasutab irooniat õigesti, näitab see, et ta tunneb nii keelt kui ka kultuuri juba väga hästi.',
        'Saatejuht: Aitäh, Tiit! Pean tunnistama, et teema osutus palju tõsisemaks, kui ma saate alguses arvasin.',
      ], [
        'Saatejuhi esimesest küsimusest on tunda, et ta suhtub raamatu teemasse alguses pigem [skeptiliselt|kahtlevalt|irooniliselt].',
        'Keeleteadlase sõnul on iroonia keeleõppija jaoks sageli kõige suurem [lõks], sest emakeelne kõneleja ei oska seda selgitada.',
        'Iroonilises lauses on sõnad ja tähendus [vastupidised], mistõttu sõnu usaldav õppija võib kuulda kiitust.',
        'Erinevalt mängulisest inglise irooniast on eesti iroonia Tiit Orgi sõnul kuiv ja [lühike].',
        'Kõige kindlam märk irooniast on see, et öeldud sõnad ei sobi [olukorraga|kontekstiga].',
        'Teine märk, mille puhul tasub kõneleja siiruses kahelda, on tugev [liialdus], näiteks „uskumatult põnev koosolek”.',
        'Kui kriitika esitatakse töökohal irooniliselt, jõuab see küll kohale, kuid [probleem] jääb lahendamata.',
        'E-kirjas tundmatule kolleegile on iroonia riskantne, sest kirjas puudub intonatsioon ja [naeratus].',
        'Keeleteadlase sõnul kasutatakse irooniat töökohal ka [kaitseks|kaitsena], sest selle eest ei pea otseselt vastutama.',
        'Intervjuu lõpus tunnistab saatejuht, et teema osutus palju [tõsisemaks], kui ta saate alguses arvas.',
      ]),
      B.cloze('c1_005_p_cloze', 'Vali lünka sobiv lause.', 'Loe artiklit. Igas lüngas on kolm lauset: vali see, mis sobib teksti sisu ja loogikaga (Harno C1 lugemise 2. ülesanne).', 'Kas e-kirjas tohib nalja teha?', [
        'Töökirjad on viimastel aastatel muutunud vabamaks. Kui veel kümme aastat tagasi algas iga kiri sõnadega „Lugupeetud kolleeg”, siis nüüd kirjutatakse sageli lihtsalt „Tere!” ja lisatakse naerunägu. {*Koos vabama tooniga on kirjadesse jõudnud ka huumor ja iroonia.|Seetõttu on töökirjad muutunud palju pikemaks ja ametlikumaks.|Naerunägusid kasutavad töökirjades siiski ainult juhid.} See teeb suhtluse inimlikumaks, kuid toob kaasa ka uusi ohte.',
        '',
        'Suhtluspsühholoogide sõnul on kirjalik iroonia eriti riskantne. {*Näost näkku vesteldes aitavad meil irooniat ära tunda intonatsioon, naeratus ja silmapilgutus.|Näost näkku vesteldes on iroonia aga alati täiesti võimatu.|Kirjas on irooniat palju lihtsam ära tunda kui suulises vestluses.} Kirjas on alles ainult sõnad, ja kui need on positiivsed, loeb adressaat neid sageli sõna-sõnalt. {*Nii võib nali muutuda arusaamatuseks või isegi solvanguks.|Nii muutub iga kiri automaatselt sõbralikumaks.|Seepärast ei loe keegi töökirju enam tähelepanelikult.}',
        '',
        'Uuringud kinnitavad seda kogemust. Ühes katses pidid osalejad otsustama, kas lühike tekst on mõeldud irooniliselt või tõsiselt. {*Kirjutajad olid kindlad, et lugejad mõistavad nende irooniat peaaegu alati, kuid tegelikult tabasid lugejad õige tähenduse vaid umbes pooltel juhtudel.|Lugejad mõistsid kirjutajate irooniat alati täpselt ja vigadeta.|Katses selgus, et keegi ei kasuta kirjas kunagi irooniat.} Teadlased nimetavad seda enesekesksuse lõksuks: me kuuleme oma kirja lugedes enda häält ega märka, et teisel see hääl puudub.',
        '',
        'Eriti tundlik on olukord, kus iroonia on suunatud konkreetsele inimesele. {*Kui kriitika esitatakse naljana kogu meeskonna ees, tunneb selle sihtmärk end sageli häbistatuna.|Kui kriitika esitatakse naljana, tunneb sihtmärk end alati paremini.|Kui kriitika esitatakse kogu meeskonna ees, laheneb probleem kohe.} Tal on raske vastata, sest iga vastuväide jätab mulje, et ta „ei saa naljast aru”. {*Nii jääb tegelik probleem lahendamata ja meeskonna usaldus väheneb.|Nii muutub meeskond kiiresti ühtsemaks ja avatumaks.|Nii õpib meeskond probleeme otse ja ausalt arutama.}',
        '',
        'Kas see tähendab, et e-kirjades peaks huumorist täielikult loobuma? {*Eksperdid seda ei soovita, sest huumor aitab pingeid maandada ja suhteid hoida.|Eksperdid soovitavad keelata kirjades igasuguse huumori.|Eksperdid arvavad, et huumor kuulub ainult koosolekutele.} Oluline on aga tunda adressaati ja olukorda. {*Sõbrale, kellega on aastatepikkune ühine ajalugu, võib kirjutada palju vabamalt kui uuele kolleegile või kliendile.|Uuele kliendile võib kirjutada vabamalt kui vanale sõbrale.|Adressaadi tundmine ei mõjuta kuidagi seda, kuidas kirja loetakse.}',
        '',
        'Lõpuks on kasulik üks lihtne reegel. {*Kui kahtled, kas sinu nali võidakse valesti mõista, kirjuta sama mõte otse ja viisakalt.|Kui kahtled, lisa kirja veel rohkem irooniat.|Kui kahtled, saada kiri võimalikult paljudele inimestele.} Otsekohene ja sõbralik kiri ei ole igav, vaid lugupidav. {*Huumorile jääb siis ruumi kohvipausil, kus naeratus on kõigile näha.|Huumor kuulub seega ainult ametlikesse aruannetesse.|Kohvipausil tuleks aga rääkida ainult tööst.}',
      ], 'g_read'),
      B.formtext('c1_005_p_formtext', 'Pane sõnad õigesse vormi.', 'Kirjuta sulgudes olev sõna lünka sellises vormis, nagu lause nõuab. Mõnikord tuleb sõnast moodustada uus sõna.', 'Iroonia ja viisakus', [
        'Iroonia on keeles [vürtsi] (vürts) eest: väike kogus teeb jutu huvitavaks, liiga suur rikub kõik ära. Paljud keeleõppijad [kardavad] (kartma) irooniat, sest nad ei ole kindlad, kas nad on seda õigesti mõistnud.',
        '',
        'Iroonia [äratundmine] (ära tundma) nõuab nii keele kui ka kultuuri head tundmist. Emakeelne kõneleja märkab kohe, kui sõnad ja olukord ei [sobi] (sobima) omavahel kokku.',
        '',
        'Töökohal võib iroonia olla [ohtlik] (oht), sest kriitika jõuab kohale, kuid selle eest ei pea keegi [vastutama] (vastutus). Kui kolleeg [solvub] (solvuma), on naljategijal kerge öelda, et tegemist oli ainult naljaga.',
        '',
        'Seepärast soovitavad suhtluseksperdid kirjutada tundlikel teemadel [otsekoheselt] (otsekohene) ja [viisakalt] (viisakas). Huumorile jääb ikka ruumi, kuid seda tasub kasutada [ettevaatlikult] (ettevaatlik) ja ainult inimestega, keda sa hästi tunned.',
      ], 'g_vocab'),
      B.errorfix('c1_005_p_fix', 'Täpne tõlgendus.', 'Paranda tõlgendus nii, et see oleks täpne.', [['„Imeline ilm piknikuks” (sajab) tähendab, et ilm on hea.', 'Lause on irooniline: kõneleja annab mõista, et vihmase ilmaga on piknik täiesti sobimatu.'], ['Jutumärgid näitavad, et autor nõustub juhtkonnaga.', 'Jutumärgid näitavad, et autor distantseerub juhtkonna sõnastusest ega pea seda tõeseks.'], ['Liialdus näitab, et autor räägib täpselt.', 'Liialdus rõhutab autori hoiakut ja annab tekstile humoorika, kuid kriitilise tooni.'], ['Kui autor ütleb „ma ei taha olla ebaõiglane”, jätkab ta irooniat.', 'Selle lausega muudab autor tooni tõsiseks ja tunnistab ausalt ka teise poole argumente.'], ['Iroonia on alati solvav.', 'Iroonia võib olla nii lõbus kui ka teravalt kriitiline, sõltuvalt kontekstist ja kuulajast.'], ['Varjatud hoiak tähendab, et autoril ei ole arvamust.', 'Varjatud hoiak tähendab, et autor väljendab oma arvamust kaudselt, mitte otse välja öeldes.'], ['Kui keegi ütleb „tore” vaikse ja kuiva tooniga, on ta kindlasti rõõmus.', 'Kui „tore” öeldakse kuivalt ja vaikselt, väljendab see sageli hoopis pettumust või irooniat.'], ['Toonimuutus kolumni lõpus näitab, et autor on oma arvamust täielikult muutnud.', 'Toonimuutus kolumni lõpus näitab, et autor tahab olla õiglane, kuid jääb oma kriitika juurde.'], ['Kui inimene kasutab palju irooniat, ei ole tal kunagi tõsist sõnumit.', 'Iroonia taga on sageli täiesti tõsine sõnum, mida autor ei taha või ei julge otse öelda.'], ['Liialdus „kõik on kadunud” näitab, et olukord on tõesti lootusetu.', 'Liialdus „kõik on kadunud” väljendab tugevat emotsiooni, kuigi tegelik olukord on lahendatav.']]),
      B.rolecards('c1_005_p_listen', 'Intonatsioon.', 'Rääkige 5 minutit. Üks loeb lauseid kahel viisil (siiralt ja irooniliselt), teine arvab, kumb oli.',
        'Loe iga lause kas siiralt või irooniliselt: „Suurepärane!”, „No see oli küll kiire”, „Väga huvitav”, „Aitäh, et teatasid”, „Sa oled tõesti abivalmis”. Muuda intonatsiooni ja tempot.', 'Kuula ja ütle, kas lause oli siiras või irooniline. Selgita, mis sind veenis (toon, tempo, rõhk). Seejärel vahetage rollid.',
        ['Suurepärane!', 'No see oli küll kiire…', 'Väga huvitav…'], ['See kõlas irooniliselt, sest…', 'Toon oli…', 'Rõhk oli sõnal…']),
      B.speaking('c1_005_p_say', 'Iroonia kultuuris.', 'Valmista 3 minutit ette ja räägi 2–3 minutit: kas iroonia on sinu emakeeles ja eesti keeles sama? Kas oled kunagi irooniast valesti aru saanud või sind valesti mõistetud?', ['Kuidas irooniat sinu emakeeles kasutatakse?', 'Kas eestlased on sinu kogemuses iroonilised?', 'Too näide arusaamatusest.', 'Millal on parem irooniat vältida?'], [120, 210]),
    ],
    transfer: [
      B.text('c1_005_t_situation', 'Uus olukord', 'Sinu töökohal saatis üks kolleeg kogu meeskonnale e-kirja, mis oli mõeldud naljana, kuid mitu inimest solvusid, sest iroonia oli liiga terav ja puudutas üht kolleegi isiklikult. Juht palus sul kui meeskonna kõige diplomaatilisemal liikmel aidata olukorda lahendada: rääkida kirja autoriga ja kirjutada meeskonnale lühike sõnum suhtluse kohta.'),
      B.reading('c1_005_t_read', 'Loe kirjavahetust.', 'Loe kirjavahetust, mis järgnes Kalle kirjale. Vasta küsimustele oma sõnadega; neid mõtteid vajad vestluses Kallega ja sõnumis meeskonnale.', 'Meeskonna kirjavahetus', [
        'Kalle (kogu meeskonnale, esmaspäev kell 9.12): Head kolleegid! Tahan tänada meie hinnatud kolleegi Peetrit, kes on taas kord tõestanud, et tähtajad on lihtsalt soovitused. Tänu temale saime kõik nautida pikka ja meeleolukat ületunnitööd. Loodan, et järgmisel korral annab ta meile veel rohkem võimalusi meeskonnatööks. Teie Kalle',
        '',
        'Peeter (kogu meeskonnale, esmaspäev kell 21.40): Tere kõigile! Ma ei tahtnud sellele kirjale vastata, kuid pärast terve päeva mõtlemist pean seda siiski tegema. Jah, minu osa aruandest jäi hiljaks ja mul on kahju, et see põhjustas teistele lisatööd. Põhjus ei olnud aga hoolimatus. Minu laps oli kolm päeva haige ja samal ajal ootasin andmeid teiselt osakonnalt, mis jõudsid minuni alles reede õhtul. Oleksin hea meelega sellest kõigest ka varem ja avameelselt rääkinud, kui keegi oleks minult küsinud. Selle asemel sain teada, mida kolleegid minust arvavad, ühest naljakast kirjast, mida luges kogu meeskond. Peeter',
        '',
        'Mari (Kallele eraldi, teisipäev kell 8.30): Kalle, ausalt öeldes ma naersin esmaspäeva hommikul sinu kirja üle, sest see oli tõesti teravmeelne. Kui ma aga Peetri vastust lugesin, hakkas mul piinlik. Ma arvan, et sa ei tahtnud kedagi haavata, aga avalikus kirjas ei ole naljal ja süüdistusel suurt vahet. Mäletan, et kui ma uue töötajana siia tulin, ei saanud ma alguses üldse aru, millal kolleegid nalja teevad ja millal räägivad tõsiselt. Võib-olla oleks hea, kui sa räägiksid Peetriga silmast silma ja vabandaksid.',
        '',
        'Kalle (sulle, teisipäev kell 12.05): Kuule, kas sina ka arvad, et ma läksin liiga kaugele? Meie meeskonnas on alati nalja tehtud ja see on osa meie kultuurist. Kui me enam üldse nalja teha ei tohi, muutub töö väga igavaks. Pealegi jäi Peeter tõepoolest hiljaks ja me istusime reede õhtul kella üheksani. Keegi pidi seda ju välja ütlema. Muide, eelmisel aastal tegi Peeter ise koosolekul minu kohta nalja ja keegi ei pidanud seda probleemiks. Ma ei saa aru, miks nüüd on reeglid teistsugused.',
        '',
        'Liina, meeskonna juht (sulle, kolmapäev kell 10.00): Tere! Olen viimastel päevadel rääkinud mitme kolleegiga ja olukord on tõsisem, kui arvasin. Neli inimest üheksast ütles, et nad ei tunne end enam meeskonna kirjavahetuses mugavalt, ning kaks kolleegi kardavad, et järgmine nali võib olla nende kohta. Pean tunnistama, et olen ise varem selliste naljade üle naernud ega mõelnud, kuidas need teistele mõjuvad. Ma ei taha keelata huumorit ega kedagi karistada, kuid tahan, et meil oleks selged põhimõtted: probleemidest räägime kõigepealt asjaosalisega ja avalikes kirjades hoiame tooni neutraalsena. Palun räägi enne reedest koosolekut Kallega ja kirjuta meeskonnale lühike sõnum, mida saaksime koosolekul arutada.',
      ].join('\n'), [['Mida Kalle oma kirjas tegelikult ütleb?', 'et Peeter jättis tähtaja vahele ja põhjustas teistele ületunnitööd|Peeter jäi hiljaks ja teised pidid ületunde tegema'], ['Miks jäi Peetri osa aruandest hiljaks?', 'laps oli haige ja teise osakonna andmed tulid hilja|lapse haiguse ja hilinenud andmete tõttu'], ['Mis Peetrit kõige rohkem haavas?', 'et teda kritiseeriti avalikult ja keegi ei küsinud temalt põhjust|avalik kriitika kogu meeskonna ees'], ['Millist argumenti kasutab Kalle oma kaitseks?', 'nali on meeskonna kultuuri osa ja Peeter tõesti jäi hiljaks|huumor on osa meeskonna kultuurist'], ['Miks peab juht olukorda tõsiseks?', 'neli üheksast tunnevad end ebamugavalt ja kaks kardavad järgmist nalja|usaldus meeskonnas on vähenenud']], 'g_read'),
      B.rolecards('c1_005_t_talk', 'Vestlus Kallega.', 'Rääkige 6 minutit. Kalle arvab, et see oli lihtsalt nali.',
        'Räägi Kallega diplomaatiliselt: tunnista, et ta tahtis olla naljakas, selgita, miks kiri haavas, ja paku, kuidas olukorda parandada.', 'Oled Kalle. Arvad, et teised on liiga tundlikud ja et Peeter tõesti jättis meeskonna hätta. Lõpuks nõustu, et avalik iroonia ei olnud õige viis.',
        ['Saan aru, et tahtsid…', 'Probleem ei olnud selles, et…, vaid…', 'Mis oleks, kui…?'], ['See oli ju nali!', 'Aga Peeter tegelikult…', 'Olgu, võib-olla…']),
      B.letter('c1_005_t_letter', 'Sõnum meeskonnale (220–260 sõna).', 'Kirjuta meeskonnale taktitundeline sõnum (sissejuhatus, põhiosa, ettepanek): tunnista olukorda ilma süüdistamata, selgita, miks iroonia kirjalikus suhtluses on riskantne, ja paku põhimõtted edaspidiseks.', 'Head kolleegid!', 'Parimate soovidega', [220, 260]),
      B.speaking('c1_005_t_say', 'Kõne: 3 min ettevalmistust, 2 min rääkimist.', 'Räägi 2–3 minutit (sissejuhatus, arendus, kokkuvõte), seejärel vasta partneri küsimusele: kas huumoril ja iroonial on töökohal koht? Kus on piir lõbusa ja haavava vahel?', ['Mis on huumori kasu?', 'Millal muutub see haavavaks?', 'Kuidas erineb suuline ja kirjalik iroonia?', 'Mis on sinu järeldus?'], [150, 210]),
      B.rubric('c1_005_t_rubric', 'Hinda sõnumit Harno C1 kriteeriumide järgi.', 'Märgi, mis on olemas; puuduv osa paranda enne saatmist.', ['Ülesande täitmine: olukord on tunnistatud, kedagi ei süüdistata nimeliselt, põhimõtted on konkreetsed.', 'Ülesehitus ja sidusus: sissejuhatus, selgitus, miks kirjalik iroonia on riskantne, ettepanek ja lõpetus.', 'Keelekasutus: täpne hoiaku sõnavara, korrektne grammatika ja õigekiri.', 'Toon: rahulik ja lugupidav, mitte moraliseeriv.', 'Pikkus 220–260 sõna.']),
    ],
  },


};

// ===================================================================================================================
// Methodology v6 (docs/METHODOLOGY_V6.md, docs/C1_V6_PLAN.md §3–§4, §7), lessons 001–005 — the C1 pilot (2026-12-08).
// Every teaching lesson is one 90-min lesson of ≤ 14 blocks (Avasta ≤ 4 · Harjuta ≤ 4 · Kasuta ≤ 5) with ONE input:
//   Avasta  : 001 the module's COLD TASK (2 min talk without phrases; its parallel is the speaking part of the control
//             est-c1-010, part 2 of the module) — 002–005 the 5-min „Parandatud versioon” of the previous lesson's draft
//             (data.revisionOf, v6 G16); the words (12, monolingual, + 3 review words, data.review, G18); the ONE input:
//             a reading of 500–530 words with inference questions (the old v3 texts, kept with their ids).
//   Harjuta : the rule box („Märka”, bold forms) → ONE situational form task (G26: a work / public situation line + the
//             lesson's construction, ≥ half about the learner, the last line „Sinu kord”) → the 10-min DRAFT of the home
//             text in class (G16); 002 and 004 add the data chart of their summary.
//   Kasuta  : the main task (data.taskType, „Abikaart” = data.support, „Lisaväljakutse” = data.stretch, G17 / G24) → the
//             EXIT, 30–60 s of speech in the main task's skill (G14) → the self-check (3 criteria 0–1–2 + one own
//             sentence) → the home text (homeTask, „Harjuta → moodul 1”) → the analytic Harno C1 writing rubric.
//   001 presentation „Mitu keelt, üks inimene”   essay (identity)        pean … -ks, pigem … kui, pehmendus, kujund
//   002 debate       „Mis on hea töö?”            opinion article          reservatsioon: pigem, teatud tingimustel …
//   003 phone        a call with mother (hidden information, G9)  article on unspoken expectations  tingiv: oleks, -ksid
//   004 roleplay     a neighbour and the boundary  article „Piirid ei ole müürid”  mina-sõnum, tingimusel et
//   005 mediation    the manager has not read the column  column „Meie imeline uus kontor”  kaudne kõneviis (-vat)
// Real network (G13, G25): 004's summary goes to a classmate who answers as a board member (data.peerReply); 005's home
// message carries the media log („Minu eesti keele võrgustik”, a real Estonian opinion page). G9: 001 cold talk without
// phrases, 005's message without a given opening, 003's call with hidden information. No dictation, no translation from
// Russian (the learner's language is a setting), no story cast; texts are KeeleSepp learning texts, people invented.
// Every old v3 block not reused stays in OLD_A and comes back hidden (retire): ids and saved answers are kept, the closed
// drills still feed the Harjuta practice engine. No recording was changed (the mp3s of 001_p_news, 002_d_debate,
// 002_p_lecture, 003_p_news, 004_p_news, 005_p_radio stay; the blocks are hidden — second inputs of the lesson).
const PHASE_KEYS = ['discover', 'practice', 'transfer'];
const V6_CUT = 'v6 C1 pilot (2026-12-08): a 90-min lesson ≤ 14 blocks with one input; second inputs, drills and the translation task go to Harjuta / home (docs/C1_V6_PLAN.md §4)';
// an old block by id (any phase of the old lesson), reused in the v6 lesson
const O = (lessonId, id) => {
  const found = PHASE_KEYS.flatMap((p) => OLD_A[lessonId][p]).find((b) => b.id === id);
  if (!found) throw new Error(`${lessonId}: vana plokki ${id} ei ole`);
  return found;
};
function retire(lessonId, lesson) {
  const old = OLD_A[lessonId];
  const used = new Set(PHASE_KEYS.flatMap((p) => (lesson[p] || []).map((b) => b.id)));
  const out = { ...old, ...lesson };
  PHASE_KEYS.forEach((p) => { out[p] = [...(lesson[p] || []), ...(old[p] || []).filter((b) => !used.has(b.id)).map((b) => hide(b, V6_CUT))]; });
  return out;
}
const withInstruction = (b, instruction) => ({ ...b, data: { ...b.data, instruction } });
// a talk done in the lesson with the teacher or a classmate as the partner (engine/inLesson.js), not a home recording
const inLesson = (block) => ({ ...block, inLesson: true });
// the teacher's purpose line (data.purpose), not printed in the instruction (G22: C1 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words, named on the sheet and used again in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task with its type, „Abikaart” and „Lisaväljakutse”
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// Harno C1 speaking 1 in class: a 2-min talk after 3 min preparation (an old v3 talk with a short instruction)
const moreQuestions = (b, extra) => ({ ...b, data: { ...b.data, questions: [String(b.data.questions || '').trim(), ...extra].join('\n') } });
const prompts = (b, questions) => ({ ...b, data: { ...b.data, questions: questions.join('\n') } });
// the questions of a reading as lines „question [key|variant]” (replaces the old ones; Harno R1 / R3 form)
const questions = (b, rows) => ({ ...b, data: { ...b.data, questions: rows.join('\n') } });
const withData = (b, data) => ({ ...b, data: { ...b.data, ...data } });
const goalOf = (goal, b) => ({ ...b, goal });
// the old transcript (lines) with new lines inserted before the line that starts with `before` — the recording of a new
// id „…b” (Neurokõne); the old block and its mp3 are not changed (docs/C1_V6_PLAN.md §4)
const longer = (b, before, extra) => {
  const lines = String(b.data.transcript).split('\n');
  const at = lines.findIndex((l) => l.startsWith(before));
  if (at < 0) throw new Error(`${b.id}: rida „${before}” puudub`);
  return [...lines.slice(0, at), ...extra, ...lines.slice(at)];
};
const talk2 = (lessonId, id, instruction, note, card) => teach(purpose(tag(inLesson(prompts(withInstruction(O(lessonId, id), instruction), [card])), { task: 'S02', fluency: true, harno: 'S1' }), 'Harno C1 rääkimise 1. osa: 2 minutit pärast 3-minutilist ettevalmistust.'),
  `Ettekanne, 8 minutit (Harno C1 S1): 3 min ettevalmistust märksõnadega, 2 min rääkimist, kaaslane esitab ühe küsimuse. ${note} Ära sega vahele; lõpus üks tugevus ja üks parandus.`);
// G16: the 5-min „Parandatud versioon” that opens lessons 002–005
const revision = (id, of, what, task = 'W10') => {
  const b = B.writing(id, 'Parandatud versioon (5 minutit).', `Kirjuta ümber kolm lauset, mille õpetaja sinu ${what} märkis. Lisa üks rida: mis muutus?`, [3, 4]);
  return teach(tag({ ...b, goal: 'g_use', data: { ...b.data, revisionOf: of } }, { task, level: 3 }),
    '„Parandatud versioon”, 5 minutit (v6 G16): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodutekstis märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe. Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui kodutöö jäi tegemata, parandab õppija tunni mustandi kolm lauset.');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on ONE rubric criterion)
const draft = (id, title, instruction, criterion, keywords, range, goal = 'g_notice') => teach(tag(B.writing(id, `Mustand tunnis: ${title} (10 minutit).`, instruction, range, keywords, 2, goal), { task: 'W05', level: 3 }),
  `Mustand tunnis, 10 minutit (v6 G16): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — ${criterion}. Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris loeb kaaslane mustandi ja ütleb hindamisjuhendi selle rea järgi ühe tugevuse ja ühe paranduse.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do, done in class
const exitTalk = (id, instruction, questions, note, task = 'S11') => teach(purpose(tag(exitCheck(inLesson(B.speaking(id, 'Väljumine: 30–60 sekundit.', instruction, questions, [30, 60]))), { task, fluency: true }), 'Näitad lühidalt, mida sa tunnis õppisid.'),
  `Väljumiskontroll (v6 G14), 3–4 minutit: üks sooritus tunni oskusest, mitte vormiküsimused. Kuula, ära sega vahele. ${note} Lõpus üks tugevus ja üks parandus.`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
const selfCheck = (id, criteria, stamp, titleMore) => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0 — veel mitte, 1 — osaliselt, 2 — jah. Kirjuta alla üks oma lause, mis seda tõendab.', criteria, evidence: true, keepPlace: true } };
};
// G25: the module's peer exchange and media log
const peerReply = (b) => ({ ...b, data: { ...b.data, peerReply: 'Kursusekaaslane loeb teksti juhatuse liikmena ja vastab kahe-kolme lausega: mis on selge, mis jääb küsitavaks ja kas ta toetab ettepanekut.', realAddressee: 'kursusekaaslane' } });
const mediaLog = (b) => ({ ...b, data: { ...b.data, mediaLog: true } });
// a home text is written at home: fewer lines on the sheet
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
const HOME_REC = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';
// methodist review 2026-12-08: a home text in 5 of 9 lessons (001, 002, 004, 007, 008); in the others the voice message
// and Harjuta are the homework and the text is optional (the in-class draft still opens the next lesson's revision)
const OPTIONAL = 'Kohustuslik: häälsõnum 1 min ja Harjuta. Kodutekst on valikuline.';
const HARJUTA = 'Harjuta → moodul 1.';
// the teacher's plan in minutes, in the teacher note of the lesson's first block (design v2 sheets do not render
// lesson.teacherPage yet; the same object is kept on the lesson for the teacher page)
const planNote = (p) => [
  `Õpetaja plaan (90 min). Eesmärk: ${p.goal}`,
  ...p.plan,
  `Lühike tee (60 min): ${p.short}`,
  `Kui aega jääb: ${p.extra}`,
  `Tüüpvead: ${p.errors.join(' · ')}`,
].join('\n');

// the analytic Harno C1 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors
const C1_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on arendatud ja põhjendatud, adressaat ja toon sobivad, pikkus on piires; 2 — üks punkt on pinnapealne või toon kõigub; 1 — mitu punkti on puudu või toon ei sobi; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — sissejuhatus, teemaarendus ja kokkuvõte, lõigud on loogiliselt seotud, sidendid on mitmekesised; 2 — ülesehitus on selge, kuid sidendid korduvad; 1 — mõtted on loetelu; 0 — mõttekäiku ei saa jälgida'],
  ['Sõnavara ja stiil', '3 — täpne, nüansirikas ja mitmekesine, klišeesid ei ole; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud ja korduv; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — keerukad laused ja vormid on peaaegu veatud; 2 — vigu on, kuid need ei sega mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
const writingRubric = (id, title, sample) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno C1): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Kontrolli oma teksti enne saatmist.', criteria: C1_WRITING.map(([name, hint]) => ({ name, max: 3, hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};

const P001 = {
  goal: 'külm ülesanne suuliselt ja kirjalikult (algtase), essee kahest keelest (Harno C1 lugemise 3. osa: vastus 1–4 sõna), hinnang / pehmendus / kujund, mustand ja raadiointervjuu paaris; kodus lugu ajakirjale.',
  plan: [
    '0–8: külm ülesanne suuliselt — väide, 3 min mõtlemist, 2 min rääkimist ilma abita; sina märgid (vt märkus külma ülesande juures)',
    '8–14: külm ülesanne kirjalikult — samal teemal 6 lauset ilma abita; korja lehed või tee foto',
    '14–18: tunni sõnad (12 + 3 kordamiseks), õppija ütleb iga sõnaga ühe lause endast',
    '18–37: essee (10 min lugemist) ja 13 küsimust (9 min), vastus 1–4 sõna; 4, 8 ja 13 on järeldusküsimused — nõua tekstikohta',
    '36–40: kujund ja tähendus (5 kujundit esseest)',
    '40–44: reeglikast „Märka”: hinnang, pehmendus, kujund, reservatsioon',
    '44–53: olukorrad + konstruktsioon (8 lünka), viimane rida „Sinu kord” suuliselt ja kirjalikult',
    '53–62: mustand — loo esimene lõik; tagasiside ainult sõnavarale ja stiilile, märgi kolm lauset',
    '62–76: raadiointervjuu paaris — saatejuht küsib, külaline vastab umbes 3 minutit, siis vahetus; abikaart nõrgemale, lisaväljakutse tugevamale',
    '76–80: väljumine 30–60 s',
    '80–88: enesehinnang, kodutöö selgitus (lugu 220–260 sõna, hindamisjuhend), Harjuta',
    '88–90: puhver',
  ],
  short: 'külm ülesanne 5 min + 4 lauset; essee lõigud A–D ja küsimused 1–10; vormiülesandest 6 rida; mustand 5 lauset; intervjuu ilma vahetuseta (saatejuht oled sina).',
  extra: 'paranda enesekirjeldus (Harjutas): kuus tüüpviga — huvitatud millest, mõjutab mida, sõnajärg pärast kõrvallauset; õppija ütleb iga paranduse juures reegli ühe sõnaga.',
  errors: ['„huvitatud millegi vastu” → huvitatud millest (seestütlev)', 'pidama + kelleks / milleks: pean end erandiks, mitte „erandina”', '„ma tundsin ennast” pärast kõrvallauset: Kui kolisin, tundsin ma …', 'liiga palju pehmendusi järjest (võib-olla ehk teatud mõttes) teeb väite tühjaks'],
};
const P002 = {
  goal: 'parandatud versioon, raadiodebatt noortest ja tööst (kuulamine, Harno C1 L1 + L2), reservatsiooni väljendid, andmete kokkuvõtte mustand ja 7-minutiline arutelu; kodus kokkuvõte juhtkonnale.',
  plan: [
    '0–5: parandatud versioon (loo kolm märgitud lauset) + avaküsimus: „Mis on sinu jaoks hea töö kolmes sõnas?”',
    '5–9: tunni sõnad, kordamiseks kuuluvustunne, hinnang, pehmendama',
    '9–29: raadiodebatt: 2 min lünkade ja küsimuste lugemist, salvestus ≈ 3,5 min üks kord, 8 lünka (1–3 sõna) ja 8 küsimust hoiaku kohta (vastus oma sõnadega), kontroll koos',
    '29–35: reeglikast: kategooriline → kaalutletud (näited debatist)',
    '35–43: olukorrad + konstruktsioon (8 lünka), „Sinu kord”',
    '43–49: andmed paaris (W1 suuliselt): A kolm rida, B kolm rida, koos kaks suurimat muutust',
    '49–57: kokkuvõtte mustand: 6–8 lauset, ainult andmed; tagasiside ülesande täitmisele',
    '57–73: arutelu paaris 6–7 min, vahetus; abikaart / lisaväljakutse',
    '73–77: väljumine 30–60 s',
    '77–85: enesehinnang, kodutöö (kokkuvõte 160–200 sõna), Harjuta',
    '85–90: puhver (või kuula debati lõppu teist korda ja leia kolm piiravat väljendit)',
  ],
  short: 'debatt üks kord, lüngad 1–4 ja hoiakuküsimused 1–4; vormiülesandest 6 rida; mustand 4 lauset; arutelu 4 minutit.',
  extra: 'õppija ütleb 2 minutiga, kas ta kaitseks oma väärtusi ka siis, kui see maksab talle karjääri; kaaslane esitab ühe vastuväite.',
  errors: ['liiga palju kõhklust ühes lauses (võib-olla ehk mõnevõrra)', 'õigus olema — kellel (alalütlev): „ei saa välistada, et ta on õigus” → et tal on õigus', '„sõltub sellest, et” → sõltub sellest, kas / mida', 'pigem … kui: võrdlevad osad samas käändes'],
};
const P003 = {
  goal: 'parandatud versioon, artikkel ütlemata ootustest (Harno C1 R2: lause lünka kolmest), tingiv kõneviis kaudses palves ja ootuse sõnastamises, kirja mustand ja telefonikõne varjatud infoga; kodus häälsõnum, kiri vanematele soovi korral.',
  plan: [
    '0–5: parandatud versioon (kokkuvõtte kolm märgitud lauset) + avaküsimus: „Kas sinu peres öeldakse asju otse?”',
    '5–9: tunni sõnad, kordamiseks kaaluma, reservatsioon, prioriteet',
    '9–21: artikkel lünkadega (Harno C1 R2): 8 lünka, 10 lauset A–J, kaks jääb üle; 12 min lugemist ja valikut',
    '21–29: küsimused 9–13 (järeldus, 4 min) ja kontroll koos (4 min) — miks laused F ja I ei sobi?',
    '29–33: mida see tegelikult tähendab? kolm kaudset lauset ja üks ümbersõnastus',
    '33–36: reeglikast: kaudne palve ja selge ootus tingivas kõneviisis',
    '36–44: olukorrad + konstruktsioon (9 lünka), „Sinu kord”',
    '44–51: ettekanne 2 min: ütlemata ootus minu elus',
    '51–60: kirja mustand: pöördumine ja esimene lõik; tagasiside ainult toonile',
    '60–76: telefonikõne emaga 6 min (varjatud info on ema kaardil), vahetus; abikaart / lisaväljakutse',
    '76–80: väljumine 30–60 s',
    '80–88: enesehinnang, kodutöö (häälsõnum 1 min + Harjuta; kiri vanematele 220–260 sõna soovi korral)',
    '88–90: puhver',
  ],
  short: 'artiklist lüngad 1–5 ja küsimused 9–11; vormiülesandest 6 rida; mustand 4 lauset; kõne 4 minutit ilma vahetuseta.',
  extra: 'paarid kirjutavad kolm kaudset lauset (töö, kodu, sõprus) ja vahetavad: kaaslane sõnastab need otse, kuid taktitundeliselt.',
  errors: ['„Mulle oleks oluline, et sa aitad” → et sa aitaksid (tingiv ka kõrvallauses)', '„pärineb kodus” → pärineb kodust', '„tuleneb ootustele” → tuleneb ootustest', '„välja ütlema” pärast julgema → julgema välja öelda'],
};
const P004 = {
  goal: 'parandatud versioon, artikkel piiridest, mina-sõnum ja tingimuslik kompromiss, vestlus naabriga paaris, kokkuvõtte mustand andmetest ja sõnavõtt üldkoosolekul; kodus kokkuvõte juhatusele, kaaslane vastab.',
  plan: [
    '0–5: parandatud versioon (kirja mustandi või kodukirja kolm märgitud lauset) + avaküsimus: „Millal sa viimati ütlesid „ei”?”',
    '5–9: tunni sõnad, kordamiseks ootus, kaudne, taktitundeline',
    '9–29: artikkel (10 min), 12 väidet lõikudele A–F (Harno C1 R1, 6 min) ja 4 järeldusküsimust (4 min); kontrolli, millise lause järgi õppija lõigu valis',
    '29–32: andmed: millal kaebusi on kõige rohkem?',
    '32–35: reeglikast: piir enda kaudu, vastuväide, kompromiss',
    '35–43: olukorrad + konstruktsioon (9 lünka), „Sinu kord”',
    '43–55: vestlus naabriga paaris 6 min, vahetus',
    '55–63: kokkuvõtte mustand juhatusele (6–8 lauset); tagasiside registrile (neutraalne, ilma nimedeta)',
    '63–75: sõnavõtt üldkoosolekul 2–3 min + küsimus saalist; abikaart / lisaväljakutse',
    '75–79: väljumine 30–60 s',
    '79–86: enesehinnang, kodutöö (kokkuvõte 160–200 sõna, kaaslane vastab; sõnavõtt häälsõnumina), Harjuta',
    '86–90: puhver',
  ],
  short: 'artiklist lõigud A–D ja väited 1–5; vormiülesandest 6 rida; vestlus 4 minutit; mustand 4 lauset; sõnavõtt 2 minutit.',
  extra: '„Katkine plaat”: üks seab piiri, teine proovib seda kolm korda nihutada; piiri seadja kordab rahulikult sama mõtet eri sõnadega.',
  errors: ['„Sa oled alati …” (süüdistus) → Mul on raske, kui … (mina-sõnum)', '„tingimusel, et”: koma on et-i ees, mitte tingimusel-i ees (Olen nõus tingimusel, et …); tingiv (teataksid) kõlab pehmemalt kui kindel (teatad)', 'nõus olema millega (kaasaütlev): „olen selle nõus” → olen sellega nõus', '„piiri tegema” → piiri seadma / tõmbama'],
};
const P005 = {
  goal: 'parandatud versioon, raadiointervjuu irooniast (kuulamine, Harno C1 L1 + L2), kaudne kõneviis (-vat) ja distantseeruvad väljendid, intonatsioon paaris, sõnumi mustand ja vahendamine juhile; kodus häälsõnum + meediapäevik, sõnum juhile soovi korral.',
  plan: [
    '0–5: parandatud versioon (kokkuvõtte kolm märgitud lauset) + avaküsimus: „Kas sinu töökohal kasutatakse irooniat?”',
    '5–9: tunni sõnad, kordamiseks vihje, tõlgendus, kompromiss',
    '9–28: raadiointervjuu: 2 min lünkade ja küsimuste lugemist, salvestus ≈ 4 min üks kord, 8 lünka (1–3 sõna) ja 8 küsimust hoiaku kohta (vastus oma sõnadega), kontroll koos',
    '28–32: reeglikast: kaudne kõneviis ja distants',
    '32–41: olukorrad + konstruktsioon (8 lünka), „Sinu kord”',
    '41–47: intonatsioon paaris: siiras või irooniline? (dialoog, mitte ettekanne)',
    '47–57: sõnumi mustand juhile: esimene lõik; tagasiside ainult toonile (taktitundeline, mitte irooniline)',
    '57–73: vahendamine: A kuulas intervjuud, B on juht; vahetus teise olukorraga',
    '73–77: väljumine 30–60 s',
    '77–85: enesehinnang, kodutöö (häälsõnum 1 min + meediapäevik; sõnum juhile soovi korral), Harjuta',
    '85–90: puhver',
  ],
  short: 'intervjuu üks kord, lüngad 1–4 ja hoiakuküsimused 1–4; vormiülesandest 6 rida; intonatsioon 3 lauset; mustand 4 lauset; vahendamine 4 minutit.',
  extra: 'kuulake intervjuu lõpp (alates „Kas te soovitate siis irooniast loobuda?”) teist korda ja leidke kolm kohta, kus keeleteadlane oma väidet piirab või pehmendab.',
  errors: ['kaudne kõneviis ilma tegijata segab: lisa „autori sõnul”, „juhi väitel”', '„olevat” ei ole minevik: kontor olevat imeline = väidetavalt on', 'iroonia kirjas: liialdus + jutumärgid loetakse sageli rünnakuna', '„jääb mulje, et” + kindel kõneviis: jääb mulje, et ta on rahul'],
};

// 003's call: the old rolecards with a new instruction and the mother's card holding the HIDDEN INFORMATION (G9)
const CALL003 = (() => {
  const b = withInstruction(O('est-c1-003', 'c1_003_t_call'), 'Telefonikõne emaga, 6 minutit. Ema räägib vihjetega. Tõlgenda, küsi üle ja paku konkreetne lahendus.');
  return { ...b, data: { ...b.data, hiddenInfo: true, roleB: 'Oled ema. Ütle kaudselt: „Eks me siis ootame”, „Naabri poeg käib igal nädalal”, „Ma ei taha segada”. Sinu varjatud mure: isa ei tohi arsti sõnul enam raskusi tõsta ja talveks on vaja puud kuuri tuua. Ütle see alles siis, kui laps küsib otse, mis tegelikult muret teeb.' } };
})();
// a new recording's text: the cast name Kadri (docs/COURSE_CAST.md, G7) is not used outside the story lessons
const renamed = (x) => JSON.parse(JSON.stringify(x).replaceAll('Kadri', 'Kaia'));

const LESSONS_A = {
  'est-c1-001': retire('est-c1-001', {
    title: 'Mina kui vilunud keelekasutaja: identiteet ja enesepilt',
    canDo: 'Ma räägin oma keeltest ja identiteedist raadiointervjuus, vaheldades fakti, hinnangut ja kujundit, ning kirjutan ajakirjale 220–260-sõnalise isikliku ja analüütilise loo.',
    template: 'v4',
    teacherPage: P001,
    discover: [
      teach(purpose(tag(inLesson(B.speaking('c1_001_d_cold', 'Külm algus: kaks minutit ilma abita.', 'Väide: „Mitut keelt rääkiv inimene on igas keeles natuke erinev inimene.” Mõtle 3 minutit, räägi 2 minutit. Valmis fraase ei ole.', [
        'Kas oled väitega nõus, osaliselt nõus või ei ole nõus?',
        'Too üks näide oma elust, kus sa mõnes keeles teistmoodi räägid, ja ütle, mida vastaksid inimesele, kelle emakeel on teine ja kes arvab teisiti.',
      ], [120, 150])), { task: 'S18', fluency: true, harno: 'S1' }), 'Õpetaja paneb kirja, kust sinu C1-tee algab; mooduli lõpus võrdlete.'),
      `${planNote(P001)}\nKülm ülesanne (mooduli algtase): ära aita, ära anna fraase ega paranda. Märgi: kas seisukoht on esimeses lauses, mitu põhjendust ja näidet, kas tuleb vastuargument, kas on hinnang / pehmendus / kujund, mitu sidendit ja 2–3 korduvat viga. Hoia märkmed alles: mooduli kontrollis (est-c1-010, rääkimise 1. osa) teeb õppija paralleelse ülesande uuel teemal ja te võrdlete.`),
      teach(purpose(tag({ ...B.letter('c1_001_d_coldw', 'Külm algus kirjalikult: 6 lauset.', 'Kirjuta samal teemal 6 lauset ilma abita: sinu seisukoht, üks näide ja üks vastuargument. Sõnaraamatut ei kasuta.', '', '', [50, 80]), goal: 'g_use' }, { task: 'W05', level: 3 }), 'Ka kirjutamise algtase läheb kirja; mooduli lõpus kirjutad paralleeli.'),
        'Külm ülesanne kirjalikult, 6 minutit (metoodiku retsensioon 2026-12-08: algtase ja kontroll mõõdavad kaht oskust). Kohe pärast suulist osa, samal teemal. Ära aita ega paranda. Korja lehed või tee foto ja hoia alles: kontrollis (est-c1-010) kirjutab õppija 6 lauset uuel teemal ja te võrdlete — seisukoht esimeses lauses, sidendid, hinnang / pehmendus, korduvad vead.'),
      tag(withReview(B.vocab('c1_001_d_vocab', 'Tunni sõnad.', ['kuuluvustunne — tunne et oled oma', 'identiteet — kes inimene on oma silmis', 'taust — päritolu ja kogemused', 'lõhestatud — kaheks jagatud', 'vahepealne — kahe asja vahel olev', 'kujund — pildiline väljend', 'pehmendama — väidet ettevaatlikumaks tegema', 'hinnang — arvamus kas miski on hea või halb', 'pöördepunkt — hetk mil miski muutub', 'tõlgendama — tähendust selgitama', 'erand — see mis ei käi reegli alla', 'põimuma — tihedalt seotud olema']),
        ['kohanema', 'emakeel', 'aktsent']), { topic: ['kuuluvustunne', 'identiteet', 'taust', 'pöördepunkt'] }),
      teach(tag(withInstruction(questions(O('est-c1-001', 'c1_001_d_read'), [
        'Milleks pidas autor keelt, kui ta Tartusse õppima tuli? [tööriistaks|lihtsalt tööriistaks]',
        'Kus kasvas autor üles? [Narvas|venekeelses peres]',
        'Kellena tundis autor end esimesel aastal ülikoolis? [külalisena|nagu külaline]',
        'Miks jäid kaasõpilaste naljad autorile arusaamatuks? [ühised kogemused puudusid|tal polnud ühiseid kogemusi|polnud samu kogemusi]',
        'Milleks jäi vene keel teisel aastal? [kodu keeleks|kodukeeleks]',
        'Mis keeleks sai autoril eesti keel? [avaliku elu keeleks|avaliku elu ja iseseisvuse keeleks]',
        'Kuidas nimetavad psühholoogid keele järgi muutuvat enesetunnet? [kontekstipõhine identiteet|kontekstipõhiseks identiteediks]',
        'Millise mulje jättis autorile eestlaste kompliment? [et ta on erand|alatiseks erand|et ta jääb erandiks]',
        'Mida märkasid autori juures Narva sugulased? [eestipärast vene keelt|vene keel on muutunud eestipäraseks]',
        'Millises töös mõistis autor, et vahepealne seisund on tugevus? [tõlgitöös|tõlgina]',
        'Milliseks peab autor oma identiteeti tänapäeval? [mitmekihiliseks]',
        'Millega võrdleb autor oma identiteeti lõigus E? [looga|jutustusega]',
        'Mida tõendavad autori arvates tema lapsed? [identiteeti ei anta valmis|iga põlvkond ehitab uuesti]',
      ]), 'Loe esseed umbes 10 minutit. Vasta igale küsimusele 1–4 sõnaga, nagu Harno C1 lugemise 3. osas.'), { task: 'R19', level: 1, harno: 'R3' }),
        'Lugemine, 19 minutit (Harno C1 R3 vorm): 10 min lugemist, 9 min küsimusi (13, teksti järjekorras), vastus 1–4 sõna. Enne lugemist: mida pealkiri „Kahe keele vahel, ühe identiteedi sees” lubab? Küsimused 4, 8 ja 13 nõuavad järeldust: lase õppijal näidata lauset, millele vastus toetub. Võtmes on mitu sõnastust; sisuliselt õige lühivastus on õige. Essee on KeeleSepa õppetekst (C1), autor on väljamõeldud.'),
    ],
    practice: [
      teach(tag(B.table('c1_001_d_imgs', 'Kujund ja tähendus.', 'Leia kujund esseest. Kirjuta lünka, mida see autori kohta ütleb.', 'Kujund tekstis, Mida see tähendab?', [
        '„nagu külaline, kes on kutsutud pidulauda” (A) | ta ei tundnud end veel [omana/oma inimesena]',
        '„nagu sild, mida mõlemad kaldad kasutavad” (C) | ta ühendab kaht poolt, kuid kumbki ei pea teda [omaks/enda omaks]',
        '„juured kahes mullas” (D) | tal on kaks [päritolu/kultuuri/tausta]',
        '„nendest kasvab üks puu” (D) | kahest allikast sünnib üks [tervik/identiteet]',
        '„vaikne pööre” (B) | muutus toimus [märkamatult/aeglaselt/tasapisi]',
        '„ema köögi … keeleks” (B) | vene keel jäi [kodu/lapsepõlve/pere] keeleks',
        '„lugu, mida me endale räägime” (E) | identiteeti saab ümber [kirjutada/muuta]',
      ], 'g_read'), { task: 'R05', level: 1 }), 'Kujundite märkamine, 4 minutit pärast küsimusi. Õppija leiab kujundi tekstist ja ütleb oma sõnadega, mida see autori kohta ütleb; see on järgmise reeglikasti „Kujund” rida.'),
      teach(B.notice('c1_001_d_notice', 'Märka: hinnang, pehmendus ja kujund enesekirjelduses.', [
        'Hinnang: pidama + mida + **-ks** — Ma **pean** oma kakskeelsust rikkuseks. · Ma ei pea end erandiks.',
        'Võrdlev hinnang: **pigem** X **kui** Y — Vene keel on mulle pigem kodu keel kui töö keel.',
        'Pehmendus: **teatud mõttes** · **mõnevõrra** · **võib-olla** — väide jääb ausaks, kuid mitte kategooriliseks.',
        'Kujund: **nagu** + võrdlus — Tundsin end nagu külaline pidulauas. Üks hea kujund on parem kui kolm.',
        'Reservatsioon: **see ei tähenda**, et … — Räägin aktsendiga, kuid see ei tähenda, et ma ei oska.',
        'C1 kirjutaja vaheldab: fakt → hinnang → kujund → järeldus.',
      ], 'full'), 'Reeglikast, 4 minutit. Õppija leiab esseest iga rea kohta ühe näite (pean … -ks: lõik D; nagu: lõigud A ja C). Rõhutatud vormid toodab järgmine olukordade ülesanne.'),
      teach(purpose(tag(B.gaps('c1_001_p_reg', 'Olukord ja konstruktsioon.', 'Igas reas on olukord. Kirjuta lünka sobiv vorm või väljend reeglikastist. Viimane rida on sinu kord.', [
        'Tööintervjuu, küsitakse sinu keelte kohta. — Ma [pean] oma kakskeelsust suureks [eeliseks]. (pidama; eelis)',
        'Kolleeg imestab, et räägid kodus vene keelt. — Vene keel on mulle [pigem] kodu keel [kui] töö keel.',
        'Naaber kiidab sinu eesti keelt liiga palju. — Aitäh, aga ma ei pea end [erandiks]. (erand)',
        'Ajakirjanik küsib, kas oled eestlane. — [Teatud mõttes|Mõnevõrra|Teatud määral] jah, kuid lihtne vastus ei ole aus. (pehmendus)',
        'Sõber küsib sinu esimese tööpäeva kohta. — Tundsin end [nagu] külaline, kes ei tea reegleid. (kujund)',
        'Kursusekaaslane arvab, et aktsent näitab halba keeleoskust. — Mul on aktsent, kuid [see ei tähenda], et ma ei oska. (reservatsioon)',
        'Sugulane ütleb, et sa ei ole enam „päris oma”. — Tal on [mõnevõrra|teatud mõttes|osaliselt] õigus, kuid mu kuuluvustunne ei ole kadunud. (pehmendus)',
        'Sinu kord — sinu keeled tööl või kodus: Ma [pean|pidasin] … oma … -ks, sest … (pidama; kirjuta terve lause)',
      ], '', 'full', 'g_notice'), { task: 'G08', level: 2 }), 'Harjutad tunni konstruktsioone olukordades, mis sul päriselt ette tulevad.'),
      'Olukord + konstruktsioon (v6 G26), 10 minutit: üks rida = üks olukord tööl või avalikus elus, õppija toodab reeglikasti vormi. Vihjes on algvorm või ülesande liik, mitte vastus. „Sinu kord”: õppija kirjutab terve lause endast ja loeb selle ette; sama lause võib minna mustandisse. Need olukorrad lähevad ka õppija Harjutasse.'),
      draft('c1_001_p_draft', 'lugu ajakirjale', 'Kirjuta loo esimene lõik (6–8 lauset): kes sa oled ja millised keeled sinu elus on. Kasuta üht hinnangut, üht pehmendust ja üht kujundit.', 'sõnavara ja stiil (hinnang, pehmendus, kujund — mitte klišee)', ['pean … -ks', 'pigem … kui', 'teatud mõttes', 'nagu'], [6, 8], 'g_use'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(withInstruction(B.speaking('c1_001_t_say', 'Raadiointervjuu paaris: 6 minutit.', '', [
        'Saatejuhi küsimused: Millised keeled on sinu elus ja mis rolli nad mängivad? · Millal tundsid end kahe keele vahel?',
        'Kas sa tunned end kusagil täielikult kodus? · Mida vastad inimesele, kes ütleb, et pead valima ühe poole?',
      ], [120, 180]), 'Raadiosaade „Mitu keelt, üks inimene”. B on saatejuht ja esitab neli küsimust, A vastab nüansirikkalt. Siis vahetage.')), 'Intervjuus vastad küsimustele, mida sa ette ei tea: nii räägitakse päriselt.'),
      'interview', ['Teatud mõttes jah, kuid …', 'Pean … pigem …-ks kui …', 'See ei tähenda, et …'],
      'Saatejuhina küsi üks täpsustav küsimus („Mida sa selle all mõtled?”); külalisena vasta sellele ühe kujundiga.', { task: 'S01', fluency: true }),
      'Põhiülesanne (interview), 14 minutit: 1 min küsimuste lugemist, umbes 3 min intervjuud, siis vahetus. See on dialoog, mitte kolmas monoloog: kaks monoloogi (külm algus ja väljumine) on tunnis juba olemas. Abikaart nõrgemale, lisaväljakutse tugevamale. Kuula: kas vastused on nüansirikkad (hinnang, pehmendus, kujund), kas saatejuht küsib täpsustavalt edasi. Üks-ühele: saatejuht oled sina ja küsid ka ühe provokatiivse küsimuse („Kas sa oled siis eestlane või venelane?”). Lõpus üks tugevus ja üks parandus.'),
      goalOf('g_notice', exitTalk('c1_001_t_exit', 'Tutvusta end 30–60 sekundiga uuele kolleegile: üks fakt, üks hinnang ja üks kujund.', ['Fakt sinu kohta → sinu hinnang oma keeltele → üks kujund, mis sulle sobib.'], 'Kas õppija vaheldab fakti, hinnangut (pean … -ks / pigem … kui) ja kujundit (nagu …)?', 'S01')),
      selfCheck('c1_001_t_self', ['Vastasin intervjuus küsimustele nüansirikkalt ja küsisin täpsustavalt edasi.', 'Vaheldasin fakti, hinnangut ja kujundit (pean … -ks, pigem … kui, nagu …).', 'Pehmendasin väidet täpselt, mitte liiga palju.'], 'C1 tee algab', 'Ma räägin endast nüansirikkalt'),
      tag(homeTask(homeLines(purpose(withInstruction(O('est-c1-001', 'c1_001_t_letter'), `Lõpeta tunni mustand: lugu „Mitu keelt, üks inimene”. Ole isiklik ja analüütiline, näita kahtlusi, väldi klišeesid. ${HOME_REC} ${HARJUTA}`), 'Sinu lugu näitab, kuidas sa C1 tasemel endast kirjutad.'), 12)), { task: 'W17', main: true, harno: 'W2a' }),
      writingRubric('c1_001_t_crit', 'Hindamisjuhend: lugu ajakirjale (12 punkti).', 'Piiripealne näidis (7/12 ≈ 58 %, veel mitte 60 %): lugu on 230 sõna, isiklik ja aus, kuid peaaegu ainult faktid („Ma olen sündinud Narvas. Ma räägin kodus vene keelt. Tööl ma räägin eesti keelt.”) ja üks klišee („keel on rikkus”). Hinnang: ülesanne 2 (analüüs on pinnapealne), ülesehitus 2 (lõigud on, sidendid korduvad: ja, aga), sõnavara 1 (hinnangut ja kujundit peaaegu ei ole), grammatika 2. Mida parandada: üks hinnang (pean … -ks), üks pehmendus ja üks läbiv kujund.'),
    ],
  }),

  'est-c1-002': retire('est-c1-002', {
    title: 'Väärtused, valikud ja prioriteedid',
    canDo: 'Ma mõistan raadiodebatis kõnelejate seisukohti ja reservatsioone, arutlen keerukate valikute üle kaalutletult (pigem, teatud tingimustel, ei saa välistada) ja kirjutan andmete põhjal 160–200-sõnalise kokkuvõtte ilma oma arvamuseta.',
    template: 'v4',
    teacherPage: P002,
    discover: [
      teach(revision('c1_002_d_rev', 'est-c1-001', 'loos', 'W10'), `${planNote(P002)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Mis on sinu jaoks hea töö kolmes sõnas?”`),
      tag(withReview(B.vocab('c1_002_d_vocab', 'Tunni sõnad.', ['prioriteet — see mis on kõige tähtsam', 'kaaluma — plusse ja miinuseid võrdlema', 'kaalutletud — läbimõeldud', 'kategooriline — ilma kahtluse ja eranditeta', 'reservatsioon — piirang või mööndus väites', 'läbi põlema — tööst täiesti kurnatuks jääma', 'paindlikkus — võime olukorraga kohaneda', 'tähenduslik — mõtestatud ja oluline', 'tingimus — see mis peab olemas olema', 'ohverdama — millestki loobuma', 'välistama — võimatuks pidama', 'nõudlik — kõrgeid ootusi seadev']),
        ['kuuluvustunne', 'hinnang', 'pehmendama']), { topic: ['kategooriline', 'reservatsioon', 'prioriteet', 'tingimus'] }),
      teach(tag(withData(B.listening('c1_002_d_debateb', 'Kuulamine: raadiodebatt „Kas noored ei taha enam pingutada?”', 'Kuulad debatti üks kord, nagu Harno C1 eksamil. Tee märkmeid. Kirjuta igasse lünka 1–3 sõna; võid kasutada oma sõnu.',
        renamed(longer(O('est-c1-002', 'c1_002_d_debate'), 'Saatejuht: Kas noored on siis lõpuks', [
          'Saatejuht: Enne kui lõpetame, üks kuulaja küsimus: kas kaugtöö ei tee noori töötajaid üksildaseks?',
          'Kaia Tamm: Teatud tingimustel kindlasti. Kui noor inimene ei ole kolleege kordagi näinud, puudub tal kuuluvustunne ja ta lahkub esimese raskuse juures. Seepärast soovitan esimesel aastal pigem kontoris käia, vähemalt paar päeva nädalas.',
          'Rein Kask: Siin olen teiega täiesti nõus. Meie kogemus näitab, et kõige kiiremini lahkuvad need, kes on algusest peale töötanud ainult kodus. Paindlikkus on hea, kuid see ei asenda kogemust, mida saab ainult kolleegide kõrval.',
        ])), [
        'Rein Kase sõnul küsitakse täna töökuulutuse peale kõigepealt, kas saab [kodust töötada|kodus töötada].',
        'Kaia Tamme hinnangul soovivad noored paindlikkusega tegelikult [kontrolli oma aja üle|kontrolli aja üle].',
        'Rein Kase sõnul pidi ta esimesel töökohal kõigepealt näitama, et ta on [usaldusväärne].',
        'Vanemale põlvkonnale tähendas edu Kaia Tamme sõnul sageli stabiilsust ja [positsiooni].',
        'Ettevõtte kõige pühendunumad noored töötavad Rein Kase sõnul [keskkonnaprojektidega|keskkonnaprojektides].',
        'Esimesel aastal soovitab psühholoog käia kontoris vähemalt [paar päeva nädalas|kaks päeva nädalas].',
        'Kõige kiiremini lahkuvad Rein Kase kogemuse järgi need, kes on töötanud ainult [kodus|kodust].',
        'Kaia Tamme sõnul ei välista paindlikkus ja [nõudlikkus] teineteist.',
      ], 'g_read'), { plays: 1 }), { task: 'L11', level: 1, harno: 'L1' }),
        'Kuulamine, 20 minutit (Harno C1 L1 + L2): 2 min — loe lüngad ja küsimused läbi ning ennusta vastuseid. Salvestus ≈ 3,5 min, kuulatakse üks kord (C1: arutelu 1×). Siis 4 min lünki, 5 min hoiakuküsimusi, kontroll koos: kus kõneleja oma väidet piiras (osaliselt küll, ei saa välistada, teatud määral, pigem)? Need on järgmise reeglikasti read. Debatt on KeeleSepa õppetekst, inimesed on väljamõeldud.'),
      teach(tag(B.table('c1_002_d_why', 'Kuulamine: hoiakud ja järeldused.', 'Vasta kuuldud debati ja oma märkmete põhjal oma sõnadega (1–5 sõna).', 'Küsimus, Vastus', [
        'Kuidas tõlgendab Kaia Tamm noorte soovi paindliku töö järele? | [kontroll oma aja üle/nad tahavad kontrollida oma aega/kontrolli oma aja üle]',
        'Kuidas suhtub Rein Kask tagantjärele oma esimese töökoha korraldusse? | [see ei olnud parim/see polnud kõige parem/kahtlevalt]',
        'Millal on noored Kaia Tamme järgi valmis eriti palju pingutama? | [kui töö on tähenduslik/kui töö on neile tähenduslik]',
        'Mida tunnistab Rein Kask iseenda kohta? | [peab veel õppima/ta peab ise veel õppima]',
        'Mida peaks tööandja Rein Kase arvates senisest rohkem tegema? | [selgitama, miks töö on oluline/selgitama/rohkem selgitama]',
        'Miks lahkub noor töötaja Kaia Tamme sõnul kergemini, kui ta kolleege ei näe? | [puudub kuuluvustunne/tal puudub kuuluvustunne]',
        'Kuidas reageerib Rein Kask Kaia Tamme soovitusele kaugtöö kohta? | [nõustub täielikult/on täiesti nõus/nõustub]',
        'Milleni jõuavad mõlemad külalised lõpuks? | [peaksime üksteiselt õppima/põlvkonnad võiksid teineteiselt õppida/üksteiselt õppima]',
      ], 'g_read'), { task: 'L12', level: 3, harno: 'L2' }), 'Hoiak ja järeldus (Harno C1 L2 mõte, avatud vastusega), 5 minutit: küsimused küsivad hoiakut või järeldust, mitte sõna salvestusest. Õppija vastab märkmete põhjal; sisuliselt õige vastus oma sõnadega on õige. Mooduli kontrollis (est-c1-010) on hoiakuküsimused valikvastustega.'),
    ],
    practice: [
      hide(B.table('c1_002_d_data', 'Töötajate uuring: mis on töökohas kõige olulisem?', 'Vaata andmeid (% vastanutest). Kirjuta igale reale, kas osakaal kasvas, vähenes või püsis.', 'Tegur, 2015 (%), 2025 (%), Muutus', [
        'Palk | 68 | 54 | [vähenes]',
        'Kindlus | 45 | 38 | [vähenes]',
        'Meeskond | 40 | 44 | [kasvas/kasvas veidi/püsis]',
        'Areng | 33 | 36 | [kasvas/kasvas veidi/püsis]',
        'Tähendus | 29 | 41 | [kasvas]',
        'Paindlikkus | 21 | 47 | [kasvas/kasvas kõige rohkem]',
      ], 'g_read'), 'v6 C1 module 1 top-5 (2026-12-08): the data table became the oral data summary in pairs c1_002_p_data (the same numbers on the sheet)'),
      teach(B.notice('c1_002_d_notice', 'Märka: kategooriline → kaalutletud.', [
        'Osaline nõustumine: Olen sinuga **osaliselt** nõus, kuid … · **Pigem** küll, ehkki …',
        'Võimalus: **Ei saa välistada**, et … · Võib oletada, et …',
        'Piirang: **Teatud tingimustel** … · **Mitte alati**, kuid sageli …',
        'Reservatsioon: **Ma ei taha väita**, et … · See ei tähenda, et …',
        'Sõltuvus: See **sõltub** sellest, **kas** / mida … (mitte „sõltub sellest, et”)',
        'Järeldus: **Kokkuvõttes** pean … -ks, kuid …',
      ], 'full'), 'Reeglikast, 4 minutit. Õppija meenutab debatist kolm piiravat väljendit (Osaliselt küll; Ei saa välistada; Selles olen teiega teatud määral nõus; Pigem selgitama). Rõhuta: üks täpne reservatsioon lauses, mitte kolm järjest.'),
      teach(purpose(tag(B.gaps('c1_002_p_hedge', 'Olukord ja konstruktsioon.', 'Igas reas on olukord. Kirjuta lünka kaalutletud väljend reeglikastist. Viimane rida on sinu kord.', [
        'Juht väidab: „Kaugtöö sobib ju kõigile.” — See [sõltub] sellest, [kas] töö nõuab keskendumist.',
        'Koosolekul väidetakse, et noored on laisad. — [Ma ei taha väita], et see on vale, kuid üldistus on liiga lai.',
        'Kolleeg pakub sulle välismaa projekti. — [Teatud tingimustel] oleksin valmis, näiteks kui pere saab kaasa tulla.',
        'Sõber kahtleb oma uues töökohas. — [Ei saa välistada], et otsus osutub hiljem õigeks.',
        'Personalijuht küsib, kas ületunnid on halvad. — [Mitte alati], kuid pikaajaliselt kahjustavad need tervist.',
        'Kursusekaaslane ütleb, et raha ei too õnne. — Olen sinuga [osaliselt] nõus: raha on [pigem] eeltingimus kui põhjus.',
        'Ülemus palub sinu hinnangut uuele graafikule. — [Kokkuvõttes] pean seda heaks, kuid näen kaht riski.',
        'Sinu kord — sinu prioriteet tööl: [Kokkuvõttes|Pigem|Teatud tingimustel] … (kirjuta terve kaalutletud lause endast)',
      ], '', 'full', 'g_notice'), { task: 'G03', level: 2 }), 'Harjutad kaalutletud sõnastust olukordades, kus kategooriline vastus kõlaks liiga teravalt.'),
      'Olukord + konstruktsioon (v6 G26), 9 minutit. Õppija kirjutab lünka ühe väljendi; seejärel loeb terve lause ette ja ütleb, kas see kõlab kaalutletult või kõhklevalt. „Sinu kord”: terve lause oma tööst või õpingutest; kasuta seda kuuluvustunde või prioriteedi teemal. Need olukorrad lähevad ka õppija Harjutasse.'),
      teach(purpose(tag(inLesson(B.speaking('c1_002_p_data', 'Andmed paaris: mis muutus? (6 minutit)', 'Töötajate uuring, % vastanutest, 2015 → 2025. A võtab kokku kolm esimest rida, B kolm viimast. Siis öelge koos kaks suurimat muutust.', [
        'Palk 68 → 54 · Kindlus 45 → 38 · Meeskond 40 → 44 · Areng 33 → 36 · Tähendus 29 → 41 · Paindlikkus 21 → 47',
      ], [120, 240])), { task: 'S09', fluency: true }), 'Harno C1 kirjutamise 1. osa (kokkuvõte andmetest) kõigepealt suuliselt: peamised muutused, mitte kõik numbrid.'),
        'Andmed paaris, 6 minutit (väljamõeldud näidisandmed; metoodiku retsensioon: W1 suuliselt, mitte kolmas monoloog): A ja B räägivad kumbki umbes minuti ning parandavad teineteist; lõpus ütlevad koos kaks suurimat muutust (paindlikkus +26, palk −14). Kuula: kasvas / vähenes / püsis, võrreldes … -ga, ilma oma arvamuseta. Samad andmed on mustandi ja kodutöö allikas.'),
      draft('c1_002_p_draft', 'kokkuvõte juhtkonnale', 'Kirjuta uuringu andmete põhjal kokkuvõtte algus (6–8 lauset): mida andmed näitavad ja kaks peamist muutust. Oma hinnangut veel ära anna.', 'ülesande täitmine (peamised muutused, mitte kõik numbrid järjest; arvamust ei ole)', ['kasvas', 'vähenes', 'võrreldes … -ga', 'enamik vastanutest'], [6, 8]),
    ],
    transfer: [
      teach(mainTask(purpose(withInstruction(O('est-c1-002', 'c1_002_t_disc'), 'Arutlege 6–7 minutit: mis on tänapäeval hea töö? Põhjendage, tooge näiteid andmetest ja debatist, andke sõna ka teisele.'), 'Harno C1 rääkimise 2. osa: arutelu paaris.'),
      'debate', ['Olen sinuga osaliselt nõus, kuid …', 'Teatud tingimustel …', 'Kokkuvõttes pean … -ks, sest …'],
      'Lõpus võtke koos kokku üks punkt, milles olete ühel meelel, ja üks, milles mitte.', { task: 'S19', fluency: true, harno: 'S2' }),
      'Põhiülesanne (debate), 18 minutit: arutelu 6–7 min, siis vahetage lähtekohad või paarid. Abikaart nõrgemale, lisaväljakutse tugevamale. Kuula: kas seisukohti piiratakse täpselt (mitte liiga palju kõhklust), kas kasutatakse andmeid, kas antakse teisele sõna. Üks-ühele: sina oled teine pool ja esitad ühe vastuväite.'),
      exitTalk('c1_002_t_exit', 'Ütle 30–60 sekundiga juhile, mida sa tööl kõige rohkem väärtustad. Kasuta üht reservatsiooni ja üht tingimust.', ['Sinu prioriteet → üks reservatsioon → tingimus, mille korral see muutuks.'], 'Kas õppija sõnastab seisukoha kaalutletult (pigem, teatud tingimustel, ei saa välistada) ja lõpetab mõtte?', 'S11'),
      selfCheck('c1_002_t_self', ['Põhjendasin oma seisukohta ja tõin näite.', 'Kasutasin täpset reservatsiooni, mitte liigset kõhklust.', 'Kokkuvõttes eristasin andmeid ja oma hinnangut.'], 'Kaalutletud', 'Ma kaalun ja piiran oma väiteid'),
      tag(homeTask(homeLines(purpose(B.examWriting('c1_002_t_sumb', 'Kodus: kokkuvõte juhtkonnale (160–200 sõna).', `Lõpeta mustand: andmete põhjal peamised muutused, võrdlused ja üldistus; oma hinnang alles lõpus ühe-kahe lausega. ${HARJUTA}`, 'kokkuvõte', { words: [160, 200] }), 'Harno C1 kirjutamise 1. osa: andmete kokkuvõte.'), 10)), { task: 'W16', main: true, harno: 'W1' }),
      writingRubric('c1_002_t_crit', 'Hindamisjuhend: kokkuvõte andmetest (12 punkti).', 'Piiripealne näidis (7/12): kokkuvõte loetleb kõik kuus tegurit järjest koos numbritega („Palk 68 ja 54, kindlus 45 ja 38 …”) ja algab arvamusega („Minu arvates on paindlikkus kõige tähtsam”). Hinnang: ülesanne 1 (peamisi muutusi ei ole välja toodud, arvamus on alguses), ülesehitus 2, sõnavara 2 (kasvas / vähenes korduvad), grammatika 2. Mida parandada: kaks peamist muutust (paindlikkus ja tähendus kasvasid, palk vähenes), võrdlus „võrreldes … -ga”, üldistus, arvamus ainult lõpus.'),
    ],
  }),

  'est-c1-003': retire('est-c1-003', {
    title: 'Suhted, rollid ja ootused',
    canDo: 'Ma tõlgendan kaudseid sõnumeid, räägin telefonis oma ootusest otse, kuid taktitundeliselt (tingivas kõneviisis), ja kirjutan 220–260-sõnalise kirja.',
    template: 'v4',
    teacherPage: P003,
    discover: [
      teach(revision('c1_003_d_rev', 'est-c1-002', 'kokkuvõttes', 'G06'), `${planNote(P003)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Kas sinu peres öeldakse asju otse?”`),
      tag(withReview(B.vocab('c1_003_d_vocab', 'Tunni sõnad.', ['ootus — see mida keegi teiselt eeldab', 'vihje — kaudne märk', 'kaudne — mitte otse öeldud', 'otsekohene — ütleb asja otse', 'eeldama — enesestmõistetavaks pidama', 'tõlgendus — kuidas keegi tähendust mõistab', 'süüdistama — kedagi süüdi pidama', 'taktitundeline — teise tundeid arvestav', 'ennetama — enne ära hoidma', 'üle küsima — veel kord kontrollima', 'mõista andma — kaudselt teada andma', 'osapool — üks pool vestluses või lepingus']),
        ['kaaluma', 'reservatsioon', 'prioriteet']), { topic: ['taktitundeline', 'ootus', 'vihje', 'osapool'] }),
      teach(tag(B.reading('c1_003_d_read2', 'Lugemine: vali lünka sobiv lause.', 'Loe artiklit. Vali igasse lünka 1–8 sobiv lause A–J; kaks lauset jääb üle. Seejärel vasta küsimustele 9–13 oma sõnadega.', 'Nähtamatu leping', [
        'Pereterapeut Anu Laur kirjeldab oma vastuvõtul sageli olukorda, mida ta nimetab nähtamatuks lepinguks. Kaks inimest elavad või töötavad koos ning kummalgi on selge ettekujutus sellest, kes mida peaks tegema, kuid neid ettekujutusi ei ole kunagi välja öeldud. Ühe jaoks on enesestmõistetav, et nõudepesu on ühine kohustus, teise jaoks, et see on selle oma, kes süüa ei teinud. (1) …… Konflikt ei teki seetõttu mitte tegude, vaid tõlgenduste pärast: üks näeb hoolimatust, teine nõudlikkust. Lauri sõnul kantakse sellised ootused sageli edasi lapsepõlvekodust, kus rollid olid jaotatud teatud viisil ja kus keegi ei pidanud vajalikuks seda selgitada. Kes kasvas peres, kus isa tegeles autoga ja ema köögiga, võib teadvustamata eeldada sama jaotust ka oma suhtes, isegi kui ta deklareerib võrdõiguslikke vaateid.',
        '',
        'Teine allikas on kultuur. Eesti suhtluskultuuri peetakse otsekoheseks, kuid tegelikult on selles palju vaikimist ja vihjamist. Paljud eelistavad mitte öelda otse, et neid miski häirib, vaid näitavad seda kaudselt: vaikivad, vastavad lühidalt või ütlevad „pole hullu” tooniga, mis annab mõista, et on hullu küll. (2) …… Sama mehhanism toimib ka töökohal. Juht, kes ütleb „oleks tore, kui saaksid selle reedeks valmis”, võib mõelda, et tähtaeg on kohustuslik, samas kui töötaja kuuleb selles pigem soovi kui nõuet. (3) …… Mida siis teha?',
        '',
        'Laur soovitab kõigepealt teadvustada oma ootusi ja küsida endalt, kust need pärinevad. Teiseks tasub ootused sõnastada otse, kuid mitte süüdistavalt, näiteks öelda „mulle oleks oluline, et jagaksime majapidamistöid võrdselt” lause „sa ei tee kunagi midagi” asemel. Kolmandaks peaks kaudse sõnumi saaja julgema küsida: „Kas ma sain õigesti aru, et see on sulle oluline?” Selline küsimus ennetab hulga arusaamatusi. (4) …… Mõnikord on kaudsus viis olla taktitundeline, kaitsta teise tundeid või jätta ruumi läbirääkimiseks. Küsimus ei ole seega selles, kas rääkida kaudselt või otse, vaid selles, kas mõlemad osapooled mõistavad, mida räägitakse. Suhted ei purune vihjete pärast, vaid siis, kui vihjeid tõlgendatakse pidevalt valesti ja keegi ei julge seda tunnistada.',
        '',
        'Pereterapeut toob näiteks ühe paari, kes tuli tema juurde pärast kümmet aastat abielu. Esimesel kohtumisel palus Laur kummalgi kirjutada paberile, mida ta teiselt ootab, ilma et nad teineteise nimekirja näeksid. Kui nimekirjad lõpuks kõrvuti pandi, olid mõlemad üllatunud, sest paljud ootused, mida nad olid aastaid pidanud enesestmõistetavaks, olid teise jaoks täiesti uued. Näiteks ootas naine, et mees küsiks tema päeva kohta, samas kui mees arvas, et naine tahab õhtul rahu ja vaikust. (5) …… Lauri sõnul on see kõige parem tõend, et paljud konfliktid ei tulene halvast tahtest, vaid väljaütlemata ootustest.',
        '',
        'Eriti keeruliseks muutub nähtamatu leping kirjalikus suhtluses. Näost näkku vestluses aitavad vihjet mõista toon, pilk ja paus, sõnumis aga on alles ainult sõnad. (6) …… Tema nõuanne on lihtne: kui sõnum tekitab ebamugava tunde, ära vasta sellele kohe kirjalikult, vaid küsi järgmisel kohtumisel, mida teine tegelikult mõtles.',
        '',
        'Sama harjutust soovitab Laur ka töökohtadele, eriti uutele meeskondadele. Kui inimesed tulevad kokku eri organisatsioonidest, toob igaüks kaasa oma eelmise töökoha kirjutamata reeglid: kui kiiresti vastatakse e-kirjale, kas koosolekule hilinemine on viisakusetus või tavaline asi, kas juhiga võib eriarvamusel olla avalikult või ainult nelja silma all. (7) …… Mõned ettevõtted koostavad lühikese meeskonnaleppe: millal vastust oodatakse ja kuidas tagasisidet antakse. Laur peab seda heaks mõtteks, kuid rõhutab, et paber üksi midagi ei muuda. (8) …… Tema sõnul ei ole eesmärk kaotada kõik vihjed, vaid teha nähtamatu leping natukenegi nähtavamaks.',
        '',
        '**Laused (kaks jääb üle):** A Kui töö reedeks valmis ei ole, peab juht töötajat ebausaldusväärseks ja töötaja juhti ebaselgeks. B Lühike vastus „ok” võib tähendada nõusolekut, kiirustamist või solvumist. C Kumbki ei pea oma ootust ebamõistlikuks, vaid lihtsalt normaalsuseks. D Oluline on vestlus, mille käigus lepe sünnib. E Tülid ei kadunud üleöö, kuid nende iseloom muutus, sest nüüd teadsid mõlemad, millest need tekkisid. F Seepärast on eestlastega suhelda alati lihtne ja selge. G Kui neid reegleid ei arutata, peab iga uus töötaja need ise vigade kaudu avastama. H Kes neid märke tõlgendada ei oska, jääb hämmingusse, miks teine on solvunud. I Pärast seda vestlust ei tülitsenud paar enam kunagi. J Samas hoiatab Laur, et täielik otsekohesus ei ole alati lahendus.',
      ], [
        ['Lünk 1', 'C'], ['Lünk 2', 'H'], ['Lünk 3', 'A'], ['Lünk 4', 'J'], ['Lünk 5', 'E'], ['Lünk 6', 'B'], ['Lünk 7', 'G'], ['Lünk 8', 'D'],
        ['Miks tekib konflikt autori sõnul tõlgenduste, mitte tegude pärast?', 'ootused on välja ütlemata|kumbki peab oma ootust normaalseks'],
        ['Mida tähendab, kui keegi ütleb pahase tooniga „pole hullu”?', 'ta on tegelikult pahane|teda tegelikult häirib midagi'],
        ['Mida järeldab Laur paari nimekirjade võrdlusest?', 'konfliktid ei tulene halvast tahtest|paljud ootused olid teisele uued'],
        ['Miks soovitab Laur ebamugavale sõnumile mitte kohe kirjalikult vastata?', 'kirjas puuduvad toon, pilk ja paus|sõnumit on lihtne valesti mõista'],
        ['Mida tähendab lõpumõte „teha nähtamatu leping nähtavamaks”?', 'ootused tuleb rohkem välja öelda|ootustest tuleb rohkem rääkida'],
      ]), { task: 'R18', level: 1, harno: 'R2' }),
        'Lugemine, 22 minutit (Harno C1 R2 vorm: 8 lünka, 10 lauset, kaks jääb üle; metoodiku retsensioon 2026-12-08): 12 min lugemist ja lünki, 5 min küsimusi 9–13, 5 min kontroll koos. Iga lünga juures küsi, miks üleliigsed laused F ja I ei sobi (vastuolu tekstiga, liiga kategooriline). Küsimused 9–13 nõuavad järeldust: õppija näitab tekstikohta. Enne lugemist: mis on „nähtamatu leping”? Artikkel on KeeleSepa õppetekst, pereterapeut on väljamõeldud.'),
      teach(tag(B.table('c1_003_d_hints', 'Mida see tegelikult tähendab?', 'Kirjuta, mida lause tegelikult tähendab. Viimases reas ütle sama otse, kuid süüdistuseta.', 'Lause artiklist, Tegelik tähendus', [
        '„Pole hullu.” (pahase tooniga) | [mind häirib see/ma olen pahane/on hullu küll]',
        '„Oleks tore, kui saaksid selle reedeks valmis.” (juht) | [tähtaeg on reede/see on kohustuslik/pead reedeks valmis saama]',
        '„Ok.” (lühike sõnum pärast pikka kirja) | [nõus, kiire või solvunud/mitu võimalikku tähendust/ei ole selge]',
        '„Sa ei tee kunagi midagi.” → otse, kuid süüdistuseta | [mulle oleks oluline, et jagaksime töid võrdselt/mulle oleks oluline, et aitaksid]',
      ], 'g_read'), { task: 'R14', level: 3 }), 'Kaudne tähendus, 4 minutit pärast lugemist: kolm kaudset lauset artiklist ja üks ümbersõnastus. Need read valmistavad ette reeglikasti ja telefonikõne.'),
    ],
    practice: [
      teach(B.notice('c1_003_d_notice', 'Märka: kaudne palve ja selge ootus.', [
        'Kaudne palve (võib olla nõue): **Oleks** tore, kui **saaksid** selle reedeks valmis.',
        'Selge, kuid taktitundeline ootus: Mulle **oleks** oluline, et sa **aitaksid** … (tingiv ka kõrvallauses: et sa aitaksid, mitte „et sa aitad”)',
        'Ettepanek: **Kas me võiksime** … ? · **Mis oleks**, kui …?',
        'Ülekontroll: Kas ma sain **õigesti** aru, et …?',
        'Tõlgendus: Ta **andis mõista**, et … · **Ridade vahelt** võib välja lugeda, et …',
      ], 'full'), 'Reeglikast, 4 minutit. Õppija leiab artiklist kaks kaudset lauset (oleks tore, kui …; pole hullu). Rõhuta tingivat kõneviisi ka et-lauses: oleks oluline, et sa aitaksid.'),
      teach(purpose(tag(B.gaps('c1_003_p_tact', 'Olukord ja konstruktsioon.', 'Igas reas on olukord. Kirjuta lünka tegusõna tingivas kõneviisis või väljend reeglikastist. Viimane rida on sinu kord.', [
        'Kolleeg jätab koosolekutel sõna võtmata. — Mulle oleks oluline, et sa [ütleksid] oma arvamuse. (ütlema)',
        'Juht saadab kirja: „oleks tore, kui …”. — Kas ma sain [õigesti] aru, et tähtaeg on kohustuslik?',
        'Partner ei pese nõusid; sinu prioriteet on võrdne jaotus. — Mulle [oleks] oluline, et jagaksime kodutöid võrdselt. (olema)',
        'Naaber parkib sinu kohale; kaalud, kuidas öelda. — [Kas me võiksime|Kas me saaksime] kokku leppida, kes kus pargib?',
        'Ema ütleb telefonis: „Eks me siis ootame.” — Ta [andis mõista], et on pettunud.',
        'Sõber ei vasta sinu sõnumitele. — [Mis oleks], kui me räägiksime sellest otse?',
        'Kolleeg küsib, mida juht tegelikult mõtles. — [Ridade vahelt] võib välja lugeda, et ta ei ole rahul.',
        'Laps ootab sind igale trennile; sul on üks reservatsioon. — Ma [tuleksin] hea meelega, kuid saan käia ainult reedeti. (tulema)',
        'Sinu kord — sinu ootus tööl või kodus: Mulle oleks oluline, et … [-ksid|-ksime|-ks] … (kirjuta terve lause)',
      ], '', 'full', 'g_notice'), { task: 'G05', level: 2 }), 'Ütled oma ootuse selgelt, kuid nii, et teine ei tunne end süüdistatuna.'),
      'Olukord + konstruktsioon (v6 G26), 9 minutit: vihjes on algvorm, vastuse peab õppija ise tootma. Arutage üht rida: kas lause on palve või nõue? „Sinu kord”: terve lause oma ootusest (kodu, töö); see võib minna kirja mustandisse. Need olukorrad lähevad ka õppija Harjutasse. Kordamissõnad (kaaluma, reservatsioon, prioriteet) tulevad kõnes ja kirjas tagasi.'),
      talk2('est-c1-003', 'c1_003_d_say', 'Räägi ühest olukorrast, kus ütlemata ootus tekitas arusaamatuse (pere, töö, õpingud). Mida ütleksid nüüd otse, kuid taktitundeliselt?', 'Kuula: kas õppija tõlgendab vihjet ja sõnastab ootuse tingivas kõneviisis (oleks oluline, et …-ksid)?', 'Teemakaart: ütlemata ootus. Olukord → kuidas arusaamatus avaldus → mida ütleksid nüüd teisiti.'),
      draft('c1_003_p_draft', 'kiri vanematele', 'Kirjuta kirja pöördumine ja esimene lõik (6–8 lauset): näita, et mõistad vanemate ootust. Kasuta tingivat kõneviisi.', 'register ja toon (soe ja selge, ilma süüdistuse ja süütundeta)', ['mulle oleks oluline, et', 'kas ma sain õigesti aru', 'mis oleks, kui'], [6, 8]),
    ],
    transfer: [
      teach(mainTask(purpose(CALL003, 'Kõnes ei näe sa teise nägu: kaudne sõnum tuleb sõnadest ja toonist välja lugeda.'),
      'phone', ['Kas ma sain õigesti aru, et …?', 'Mulle oleks oluline, et …', 'Mis oleks, kui …?'],
      'Lõpus korda kokkulepet ühe tingimuslausega (Kui …, siis …) ja küsi, kas ema on sellega nõus.', { task: 'S04', fluency: true }),
      'Põhiülesanne (phone), 18 minutit: 6 min kõne, siis vahetus. Varjatud info: ema kaardil on päris mure (isa ei tohi raskusi tõsta, talveks on vaja puud tuua); ema ütleb selle alles siis, kui laps küsib otse. Õnnestunud, kui õppija tõlgendab vähemalt kaht vihjet, küsib üle, leiab varjatud mure ja pakub konkreetse lahenduse (nt üks laupäev kuus + puude toomine). Üks-ühele: ema oled sina.'),
      exitTalk('c1_003_t_exit', 'Ütle 30–60 sekundiga kolleegile oma ootus: otse, kuid taktitundeliselt, ühe tingiva kõrvallausega.', ['Olukord → sinu ootus (tingivas kõneviisis) → mida sa ise pakud.'], 'Kas ootus on sõnastatud ilma süüdistuseta ja tingivas kõneviisis (oleks oluline, et sa …-ksid)?', 'S02'),
      selfCheck('c1_003_t_self', ['Tõlgendasin vähemalt kaht vihjet ja küsisin üle.', 'Sõnastasin ootuse tingivas kõneviisis, ilma süüdistuseta.', 'Pakkusin konkreetse lahenduse.'], 'Ridade vahelt', 'Ma loen vihjeid ja ütlen ootuse selgelt'),
      tag(homeTask(homeLines(purpose(withInstruction(O('est-c1-003', 'c1_003_t_letter'), `${OPTIONAL} Soovi korral lõpeta kiri vanematele: konkreetne lahendus. ${HARJUTA}`), 'Sinu kiri lahendab olukorra ilma süütundeta.'), 12)), { task: 'W04', main: true, harno: 'W2a' }),
      writingRubric('c1_003_t_crit', 'Hindamisjuhend: kiri vanematele (12 punkti).', 'Piiripealne näidis (7/12): kiri on 225 sõna, soe, kuid lahendust ei ole („Ma armastan teid väga, aga mul ei ole aega. Palun saage aru.”) ja üks lause süüdistab („Te teete mulle alati süümepiinu.”). Hinnang: ülesanne 1 (ootus on sõnastamata, lahendust pole), ülesehitus 2, sõnavara 2, grammatika 2. Mida parandada: sõnasta vanemate ootus ise (Mulle tundub, et teil oleks vaja …), paku konkreetne rütm ja asenda süüdistus mina-lausega.'),
    ],
  }),

  'est-c1-004': retire('est-c1-004', {
    title: 'Konflikt, kompromiss ja piiride seadmine',
    canDo: 'Ma räägin naabriga ja üldkoosolekul, sean oma piiri enda kaudu, vaidlen viisakalt vastu ja pakun tingimusliku kompromissi ning kirjutan juhatusele 160–200-sõnalise neutraalse kokkuvõtte.',
    template: 'v4',
    teacherPage: P004,
    discover: [
      teach(revision('c1_004_d_rev', 'est-c1-003', 'kirja mustandis või kirjas', 'G14'), `${planNote(P004)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Millal sa viimati ütlesid kellelegi „ei”?”`),
      tag(withReview(B.vocab('c1_004_d_vocab', 'Tunni sõnad.', ['piir — see milleni teine võib minna', 'piiri seadma — selgelt ütlema mis ei sobi', 'kompromiss — kokkulepe kus mõlemad annavad järele', 'järele andma — oma nõudest osaliselt loobuma', 'eskaleeruma — teravamaks muutuma', 'vastuvõetav — selline millega saab nõustuda', 'põhimõte — see millest ei loobuta', 'vastuväide — vastupidine argument', 'kaitsepositsioon — hoiak kus inimene ennast kaitseb', 'nihutama — teise kohta liigutama', 'austav — teist lugupidav', 'kodukord — maja ühised reeglid']),
        ['ootus', 'kaudne', 'taktitundeline']), { topic: ['piir', 'kompromiss', 'põhimõte', 'kodukord', 'eskaleeruma', 'kaitsepositsioon'] }),
      teach(tag(withInstruction(questions(O('est-c1-004', 'c1_004_d_read'), [
        'Piiride teema ei kuulu enam ainult spetsialistide vestlustesse. [A]',
        'Psühholoogi hinnangul on piir selgitus, mitte müür ega relv. [A]',
        'Sama ebamugav olukord võib peita kahte eri probleemi, mis vajavad eri lahendust. [B]',
        'Teavituste väljalülitamine lahendab ainult ühe probleemi kahest. [B]',
        'Ebamäärane soov ei anna teisele piisavalt infot. [C]',
        'Mina-lause aitab vältida seda, et teine hakkab end kaitsma. [C]',
        'Vastuseis piirile on loomulik, kuid sellele ei tasu vastata teravusega. [D]',
        'Piir ja kompromiss erinevad selle poolest, mida nad puudutavad. [D]',
        'Kes kannatab liiga kaua, ütleb oma piiri lõpuks liiga teravalt. [E]',
        'Suhe muutub tugevamaks, kui mõlemad pooled teavad teise vajadusi. [E]',
        'Psühholoog järeldab, et seal, kus keeldumine on normaalne, põlevad inimesed vähem läbi. [F]',
        'Kes austab teiste piire, mõtleb vähem sellele, kas keeldumine rikub suhet. [F]',
        'Miks peab psühholoog piiride teema levikut üldiselt positiivseks? [paljud on nõustunud asjadega, mis neid kurnavad|inimesed ei julgenud varem keelduda]',
        'Miks soovitab psühholoog piiri sõnastada enda kaudu? [süüdistus paneb teise end kaitsma|nii ei rünnata teist inimest]',
        'Mida tähendab, et kompromiss puudutab vahendeid, piir aga põhimõtet? [lahenduse viisis võib järele anda, põhimõttes mitte]',
        'Mida järeldab psühholoog kultuurist, kus keeldumine on normaalne? [inimesed on seal rahulolevamad ja vähem läbipõlenud]',
      ]), 'Loe artiklit umbes 10 minutit. Väited 1–12: millises lõigus (A–F) on see mõte? Kirjuta lõigu täht. Küsimustele 13–16 vasta oma sõnadega.'), { task: 'R17', level: 3, harno: 'R1' }),
        'Lugemine, 20 minutit (Harno C1 R1 vorm, metoodiku retsensioon 2026-12-08): 10 min lugemist, 10 min väiteid. Väited on ümber sõnastatud — õppija peab leidma mõtte, mitte sama sõna. Kontrollis küsi: millise lause järgi sa lõigu valisid? Enne lugemist: mis vahe on piiril ja müüril? Artikkel on KeeleSepa õppetekst.'),
      teach(tag(B.table('c1_004_d_data', 'Müra kaebused juhatusele (arv, jaanuar–september).', 'Vaata andmeid. Kirjuta igale reale päev, millal kaebusi oli kõige rohkem.', 'Kellaaeg, Tööpäev, Laupäev, Pühapäev, Kõige rohkem', [
        '8–10 | 2 | 9 | 14 | [pühapäeval]',
        '10–12 | 1 | 4 | 7 | [pühapäeval]',
        '12–16 | 1 | 2 | 3 | [pühapäeval]',
        '16–20 | 3 | 3 | 5 | [pühapäeval]',
        '20–22 | 6 | 4 | 4 | [tööpäeval/tööpäeviti]',
      ], 'g_read'), { task: 'R19', level: 1 }), 'Andmed (väljamõeldud näidisandmed, õppeülesanne), 3 minutit: õppija ütleb ka järelduse — kõige rohkem kaebusi on pühapäeva hommikul, tööpäeviti hilisõhtul. Sama tabel on kokkuvõtte mustandi ja kodutöö allikas.'),
    ],
    practice: [
      teach(B.notice('c1_004_d_notice', 'Märka: piir, vastuväide, kompromiss.', [
        'Piir enda kaudu (mina-sõnum): Mul on **raske**, kui …, **seetõttu** … · **Edaspidi** palun …',
        'Teise vajaduse tunnistamine: **Saan aru**, et sulle on oluline …',
        'Viisakas vastuväide: Ma **näen** seda **teisiti**, sest …',
        'Kompromiss: **Mis oleks**, kui …? · Olen nõus **tingimusel**, et sa **teataksid** ette. (tingiv kõlab pehmemalt)',
        'Kindlus ilma eskalatsioonita: Ma mõistan, kuid minu otsus **jääb** samaks.',
      ], 'full'), 'Reeglikast, 4 minutit. Võrdle: „Sa oled alati nii lärmakas!” (süüdistus) ↔ „Mul on raske puhata, kui pühapäeval kell kaheksa puuritakse” (piir enda kaudu).'),
      teach(purpose(tag(B.gaps('c1_004_p_bound', 'Olukord ja konstruktsioon.', 'Igas reas on olukord. Kirjuta lünka sobiv vorm või väljend reeglikastist. Viimane rida on sinu kord.', [
        'Kolleegi ootus: vastad ka õhtul kell kümme. — Mul on [raske] puhata, kui töö tuleb õhtul koju.',
        'Naaber puurib pühapäeva hommikul. — [Saan aru], et remont on vajalik, kuid pühapäev on meie puhkepäev.',
        'Juht annab sulle neljanda projekti; vasta taktitundeliselt. — Ma [näen] seda [teisiti]: kolme projekti kõrvalt ei jõua ma kvaliteetselt.',
        'Sõber laenab pidevalt sinu autot. — Olen nõus tingimusel, et sa mulle ette [teataksid]. (teatama, tingiv)',
        'Kursusekaaslane tahab, et teeksid tema osa. — [Mis oleks], kui jagaksime töö kolmeks?',
        'Klient nõuab allahindlust juba kolmandat korda. — Ma mõistan, kuid minu otsus [jääb] samaks. (jääma)',
        'Kolleeg saadab tööasju nädalavahetusel. — [Edaspidi] palun saada need esmaspäeval.',
        'Naabri vastus on kaudne ja ebaselge. — Kirjutan [seetõttu] juhatusele, et leida lahendus ilma süüdistusteta.',
        'Sinu kord — sinu piir tööl või kodus: Mul on [raske], kui … , seetõttu … (kirjuta terve lause)',
      ], '', 'full', 'g_notice'), { task: 'G03', level: 2 }), 'Harjutad piiri, mis on selge, kuid ei süüdista.'),
      'Olukord + konstruktsioon (v6 G26), 9 minutit. Pärast lünki loeb õppija kaks rida ette rahulikus toonis; kaaslane ütleb, kas see kõlas piiri või rünnakuna. „Sinu kord”: terve lause oma piirist. Need olukorrad lähevad ka õppija Harjutasse.'),
      teach(purpose(tag(inLesson(withInstruction(O('est-c1-004', 'c1_004_t_talk'), 'Vestlus naabriga, 6 minutit, siis vahetage. Sea piir enda kaudu, tunnista tema vajadust ja paku kompromiss.')), { task: 'S10', fluency: true }), 'Konflikt laheneb, kui piir on selge ja kompromiss on konkreetne.'),
        'Rollimäng paaris, 12 minutit: 6 min vestlust, siis vahetus. Naabri kaardil on tema vajadus (remondiks aega ainult nädalavahetusel) ja ta on alguses kaitsepositsioonis („Kodukord ei keela!”). Õnnestunud, kui õppija sõnastab piiri enda kaudu (Mul on raske, kui …), tunnistab naabri vajadust ja pakub tingimusliku kompromissi. Kui naaber nihutab piiri kolmandat korda, kordab õppija sama mõtet uute sõnadega („katkine plaat”). Sellest vestlusest tulevad sõnavõtu argumendid.'),
      draft('c1_004_p_draft', 'kokkuvõte juhatusele', 'Kirjuta andmete põhjal kokkuvõtte algus (6–8 lauset): millal kaebusi on kõige rohkem ja mis on kahe poole vajadus. Ilma nimede ja süüdistusteta.', 'register (neutraalne, ilma nimede, hinnangute ja süüdistusteta)', ['kõige rohkem kaebusi', 'võrreldes … -ga', 'ühelt poolt … teiselt poolt'], [6, 8]),
    ],
    transfer: [
      teach(mainTask(purpose(prompts(withInstruction(O('est-c1-004', 'c1_004_t_say'), 'Võta üldkoosolekul sõna 2–3 minutit: andmed, kahe poole vajadus, sinu ettepanek. Seejärel vasta ühele küsimusele saalist.'), ['Andmed ja kahe poole vajadus: mis on probleem ja kellele?', 'Sinu ettepanek ja küsimus saalist: kas reeglid või vestlus on parem viis konflikti lahendada?']), 'Koosolek otsustab, kas kodukord muutub; sinu sõnavõtt annab neile lahenduse.'),
      'presentation', ['Andmed näitavad, et …', 'Ühelt poolt …, teiselt poolt …', 'Seetõttu teen ettepaneku, et …'],
      'Vasta lõpus küsimusele, kas reeglid või omavaheline vestlus on parem viis konflikti lahendada, ja too üks näide.', { task: 'S16', fluency: true, harno: 'S1' }),
      'Põhiülesanne (sõnavõtt koosolekul), 12 minutit: 3 min ettevalmistust märksõnadega, 2–3 min sõnavõttu, üks küsimus „saalist” (õpetaja või kaaslane). Õnnestunud, kui sõnavõtus on andmed, kahe poole vajadus ilma nimede ja süüdistusteta ning üks konkreetne ettepanek (päevad, kellaajad). Kodus salvestab õppija sama sõnavõtu uuesti (häälsõnum) ja kuulab, kas toon on rahulik.'),
      exitTalk('c1_004_t_exit', 'Sea 30–60 sekundiga kolleegile üks piir: enda kaudu, ilma süüdistuseta, ja paku üks kompromiss.', ['Mis sind häirib → sinu piir enda kaudu → kompromiss, mida pakud.'], 'Kas piir on mina-sõnum (Mul on raske, kui …) ja kompromiss tingimuslik (tingimusel, et …-ksid)?', 'S02'),
      selfCheck('c1_004_t_self', ['Sõnastasin piiri enda kaudu, ilma süüdistuseta.', 'Tunnistasin teise vajadust ja vaidlesin viisakalt vastu.', 'Pakkusin konkreetse kompromissi (tingimusel, et …).'], 'Piir, mitte müür', 'Ma sean piiri ja leian kompromissi'),
      peerReply(tag(homeTask(homeLines(purpose(B.examWriting('c1_004_t_sumb', 'Kodus: kokkuvõte juhatusele (160–200 sõna).', `Lõpeta mustand: andmed, kahe poole vajadused ja üks ettepanek. Kirjuta neutraalselt. Saada kaaslasele, tema vastab juhatuse liikmena. ${HARJUTA}`, 'kokkuvõte', { words: [160, 200] }), 'Harno C1 kirjutamise 1. osa: kokkuvõte andmetest ja arvamustest.'), 10)), { task: 'W16', main: true, harno: 'W1' })),
      writingRubric('c1_004_t_crit', 'Hindamisjuhend: kokkuvõte juhatusele (12 punkti).', 'Piiripealne näidis (7/12): kokkuvõte kirjeldab diagrammi õigesti, kuid nimetab korteri numbreid ja hindab („korter 7 käitub ebaviisakalt”) ning ettepanek puudub. Hinnang: ülesanne 1 (ettepanek puudub, register ei ole neutraalne), ülesehitus 2, sõnavara 2, grammatika 2. Mida parandada: ilma nimede ja hinnanguteta (ühelt poolt … teiselt poolt), üks konkreetne ettepanek kellaaegadega.'),
    ],
  }),

  'est-c1-005': retire('est-c1-005', {
    title: 'Emotsioonid, hoiakud ja varjatud tähendus',
    canDo: 'Ma tunnen kuuldud intervjuus ära kõnelejate hoiaku ja iroonia märgid, selgitan suuliselt juhile taktitundeliselt teise inimese mõtteid (kaudne kõneviis, distantseeruvad väljendid) ja kirjutan juhile sõnumi.',
    template: 'v4',
    teacherPage: P005,
    discover: [
      teach(revision('c1_005_d_rev', 'est-c1-004', 'juhatuse kokkuvõttes', 'G06'), `${planNote(P005)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Kas sinu töökohal kasutatakse irooniat?”`),
      tag(withReview(B.vocab('c1_005_d_vocab', 'Tunni sõnad.', ['hoiak — suhtumine millegi suhtes', 'iroonia — positiivsed sõnad negatiivse mõttega', 'liialdus — asja suuremaks rääkimine', 'varjatud — mitte otse nähtav', 'toon — kuidas sõnad kõlavad', 'eemalduma — end millestki eemale hoidma', 'väidetavalt — nagu öeldakse kuid pole kindel', 'pealtnäha — esmapilgul', 'kriitika — puuduste esiletoomine', 'solvuma — end haavatuna tundma', 'vahendama — teisele edasi selgitama', 'mulje — tunne mis kellestki või millestki jääb']),
        ['vihje', 'tõlgendus', 'kompromiss']), { topic: ['hoiak', 'toon', 'väidetavalt', 'vahendama'] }),
      teach(tag(withData(B.listening('c1_005_d_radiob', 'Kuulamine: raadiointervjuu „Kas eestlane saab naljast aru?”', 'Kuulad intervjuud üks kord, nagu Harno C1 eksamil. Jälgi ka saatejuhi hoiakut. Kirjuta igasse lünka 1–3 sõna.',
        longer(O('est-c1-005', 'c1_005_p_radio'), 'Saatejuht: Viimane küsimus.', [
          'Saatejuht: Kas noored ja vanemad kasutavad irooniat erinevalt?',
          'Tiit: Jah, ja see on huvitav. Noored kasutavad irooniat palju sotsiaalmeedias, kus sellest on saanud peaaegu omaette keel: emotikon või jutumärgid annavad märku, et lauset ei tohi võtta otse. Vanem põlvkond tunneb need märgid sageli ära alles siis, kui on juba solvunud. Nii võib põlvkondade vahel tekkida täpselt sama arusaamatus kui keeleõppija ja emakeelse kõneleja vahel.',
          'Saatejuht: Nii et ka eestlane võib eesti irooniast valesti aru saada?',
          'Tiit: Täpselt nii. Iroonia ei ole ainult keele, vaid ka ühise kogemuse küsimus.',
          'Saatejuht: Üks kuulaja kirjutas meile, et tema juht saadab kõik märkused iroonilistes e-kirjades. Mida te talle soovitaksite?',
          'Tiit: Kõigepealt mitte vastata samaga. Iroonia peale irooniaga vastamine teeb pinge ainult suuremaks. Parem on küsida rahulikult ja otse: kas ma sain õigesti aru, et te ei ole minu aruandega rahul? Siis peab juht oma kriitika selgelt välja ütlema, ja sellega saab juba midagi peale hakata. Paljud juhid ei märkagi, et nende nali kõlab kirjas hoopis teisiti kui koosolekul.',
        ]), [
        'Saatejuhi esimesest küsimusest on tunda, et ta suhtub raamatu teemasse alguses pigem [skeptiliselt|kahtlevalt|irooniliselt].',
        'Iroonilises lauses on sõnad ja tähendus [vastupidised], mistõttu sõnu usaldav õppija võib kuulda kiitust.',
        'Inglise irooniaga võrreldes on eesti iroonia keeleteadlase sõnul kuiv ja [lühike].',
        'Kõige kindlam märk irooniast on see, et öeldud sõnad ei sobi [olukorraga|kontekstiga].',
        'Teine iroonia märk on keeleteadlase sõnul [liialdus], näiteks „uskumatult põnev” koosolek.',
        'E-kirjas tundmatule kolleegile on iroonia riskantne, sest kirjas puudub intonatsioon ja [naeratus].',
        'Iroonilisele e-kirjale soovitab keeleteadlane vastata rahuliku [otsese küsimusega|küsimusega].',
        'Intervjuu lõpus tunnistab saatejuht, et teema osutus palju [tõsisemaks], kui ta saate alguses arvas.',
      ], 'g_read'), { plays: 1 }), { task: 'L04', level: 1, harno: 'L1' }),
        'Kuulamine, 19 minutit (Harno C1 L1 + L2, metoodiku retsensioon 2026-12-08: mooduli kontroll kuulab, seega kuulame ka tundides): 2 min — loe lüngad ja küsimused läbi. Salvestus ≈ 4 min, kuulatakse üks kord. Siis 4 min lünki, 5 min hoiakuküsimusi, kontroll koos: mis sõnad näitavad saatejuhi hoiakut alguses ja lõpus? Intervjuu on KeeleSepa õppetekst, keeleteadlane on väljamõeldud.'),
      teach(tag(B.table('c1_005_d_why', 'Kuulamine: hoiakud ja järeldused.', 'Vasta kuuldud intervjuu ja oma märkmete põhjal oma sõnadega (1–5 sõna).', 'Küsimus, Vastus', [
        'Kuidas muutub saatejuhi hoiak saate jooksul? | [skeptilisest tõsiseks/kahtlusest huvini/muutub tõsisemaks]',
        'Miks võib keeleõppija iroonilise lause peale tänada? | [ta usaldab sõnu/ta kuuleb kiitust]',
        'Miks on iroonia töökohal keeleteadlase sõnul mugav? | [kriitika eest ei pea vastutama/ei pea vastutama]',
        'Miks on see samas ohtlik? | [probleem jääb lahendamata]',
        'Kuidas annavad noored sotsiaalmeedias märku, et lauset ei tohi võtta otse? | [emotikoni või jutumärkidega/emotikoniga/jutumärkidega]',
        'Miks ei tasu iroonilisele kirjale irooniaga vastata? | [pinge kasvab/see teeb pinge suuremaks]',
        'Mida tähendab keeleteadlase võrdlus irooniast kui vürtsist? | [vähe on hea, palju rikub/väike kogus on hea]',
        'Mida näitab õigesti kasutatud iroonia õppija kohta? | [ta tunneb keelt ja kultuuri/hea keele- ja kultuuritunne]',
      ], 'g_read'), { task: 'L02', level: 3, harno: 'L2' }), 'Hoiak ja järeldus (Harno C1 L2 mõte, avatud vastusega), 5 minutit: hoiak ja järeldus, mitte sõna salvestusest; sisuliselt õige vastus oma sõnadega on õige. Need mõtted annab õppija hiljem vahendamises juhile edasi.'),
    ],
    practice: [
      teach(B.notice('c1_005_d_notice', 'Märka: kuidas rääkida teise hoiakust distantsiga.', [
        'Kaudne kõneviis (-vat): Juhi sõnul **olevat** uus kontor tuleviku töökeskkond. = juht väidab, mina ei kinnita.',
        'Vorm: ma-tegevusnime tüvi + **-vat**: olema → olevat · tooma → toovat · säästma → **säästvat** · aitama → **aitavat**',
        'Allikas juurde: autori **sõnul** … · kolumnisti **väitel** … · **väidetavalt** …',
        'Mulje: Mulle **jääb mulje**, et autor ei ole rahul. · Autor **justkui** kiidab, kuid …',
        'Taktitundeline vahendamine: Tekst on pealtnäha kiitus, **tegelikult** aga kriitika.',
      ], 'full'), 'Reeglikast, 4 minutit. Kaudne kõneviis on C1 vahendamise põhivahend: sellega kordad teise väidet, ilma et sa seda kinnitaksid. Leia intervjuust kolm keeleteadlase väidet, mida saab juhile -vat-vormiga edasi öelda (Orgi sõnul olevat eesti iroonia kuiv ja lühike).'),
      teach(purpose(tag(B.gaps('c1_005_p_vat', 'Olukord ja konstruktsioon.', 'Igas reas on olukord. Kirjuta tegusõna kaudses kõneviisis (-vat) või väljend reeglikastist. Viimane rida on sinu kord.', [
        'Juht kiidab koosolekul uut kontorit. — Juhi sõnul [olevat] uus kontor tuleviku töökeskkond. (olema)',
        'Kolleeg kirjutas, et avatud kontor säästab raha. — Tema väitel [säästvat] avatud kontor palju raha. (säästma)',
        'Kolumnist ütleb, et müra aitab keskenduda. — Kolumnisti sõnul [aitavat] müra keskenduda, kuid see on iroonia. (aitama)',
        'Sinu meeskond kuulis, et koosolekuruume tuleb juurde. — [Väidetavalt] tuleb uusi ruume juurde, kuid keegi ei tea, millal.',
        'Kolleegi vihje: ta naeratab ja ütleb „põnev”. — Mulle [jääb mulje], et ta ei ole rahul.',
        'Ülemus küsib sinu tõlgendust: kas kolumn kiitis kontorit? — Tekst on pealtnäha kiitus, [tegelikult] aga kriitika.',
        'Klient kirjutab, et teenus on „uskumatult kiire”. — Ta [justkui] kiidab, kuid ootas kaks nädalat.',
        'Sinu kord — midagi, mida sinu töökohal väidetakse: Juhi sõnul … [olevat|toovat|aitavat|säästvat] … (kirjuta terve lause)',
      ], '', 'full', 'g_notice'), { task: 'G09', level: 2 }), 'Räägid teise väitest nii, et kuulaja saab aru: see on tema mõte, mitte sinu.'),
      'Olukord + konstruktsioon (v6 G26), 9 minutit: vihjes on ma-tegevusnimi, -vat-vormi toodab õppija ise. Kontrolli häälduses: säästvat, aitavat. „Sinu kord”: terve lause endast või oma töökohast. Need olukorrad lähevad ka õppija Harjutasse. Kordamissõnad (vihje, tõlgendus, kompromiss) tulevad vahendamises tagasi.'),
      teach(purpose(tag(inLesson(B.speaking('c1_005_p_tone', 'Paaris: siiras või irooniline? (6 minutit)', 'A loeb lause siiralt või irooniliselt, B arvab ja ütleb, mis teda veenis. Kolme lause järel vahetage.', [
        '„Suurepärane!” · „No see oli küll kiire.” · „Väga huvitav.” · „Aitäh, et teatasid.” · „Sa oled tõesti abivalmis.” · „Tore, et sa lõpuks vastasid.”',
      ], [120, 180])), { task: 'S11', fluency: true }), 'Intervjuu ütles: eesti iroonia on vaikne. Siin kuuled, kuidas toon, tempo ja rõhk tähendust muudavad.'),
        'Intonatsioon paaris, 6 minutit (metoodiku retsensioon: dialoog, mitte kolmas monoloog). B põhjendab iga kord: toon, tempo, rõhk või olukord. Lõpus küsi: millist lauset ei tohiks e-kirjas kunagi kirjutada ja miks? (seos intervjuuga: kirjas puudub intonatsioon).'),
      draft('c1_005_p_draft', 'sõnum juhile', 'Kirjuta juhile sõnumi algus (6–8 lauset): mida keeleteadlane irooniast ütles ja mida see meie uudiskirjale tähendab. Kasuta kaudset kõneviisi.', 'register ja toon (taktitundeline, mitte irooniline; allikas on alati juures)', ['keeleteadlase sõnul', 'olevat', 'mulle jääb mulje'], [6, 8]),
    ],
    transfer: [
      teach(mainTask(purpose(tag(B.rolecards('c1_005_t_med', 'Vahendamine: mida keeleteadlane irooniast ütles?', 'Rääkige 6 minutit. A kuulas raadiointervjuud, juht B ei kuulnud. A annab edasi keeleteadlase mõtted, B otsustab.',
        'Oled töötaja ja kuulasid raadiointervjuud „Kas eestlane saab naljast aru?”. Juht tahab alustada klientidele iroonilist uudiskirja. Selgita taktitundeliselt, mida keeleteadlane irooniast ütles (kolm mõtet). Kasuta kaudset kõneviisi ja allikat (Orgi sõnul …). Paku üks kompromiss.',
        'Oled juht. Iroonilise uudiskirja idee on sinu oma ja sa ei kuulanud saadet. Küsi: „Kas ta on siis iroonia vastu?” Hiljem küsi täpsustusi: „Miks just kirjas?”, „Kas see on ainult tema arvamus?” Lõpus otsusta üks muudatus.',
        ['Keeleteadlase sõnul olevat …', 'Ta justkui ei keela irooniat, kuid …', 'Mulle jääb mulje, et …'], ['Kas ta on siis iroonia vastu?', 'Miks just kirjas?', 'Mida sa soovitad?']), { task: 'S13' }), 'Vahendamine: annad teise inimese mõtted edasi nii, et kuulaja saab aru ega solvu.'),
      'mediation', ['Keeleteadlase sõnul olevat …', 'Tema väitel …, kuid mina arvan …', 'Mulle jääb mulje, et …'],
      'Eristage kogu aeg: mis on keeleteadlase väide, mis sinu tõlgendus ja mis sinu enda arvamus.', { task: 'S13', fluency: true }),
      'Põhiülesanne (mediation), 16 minutit: 6 min, siis vahetus (teine olukord: klient kirjutas „uskumatult kiire teenus”; A selgitab juhile, mida klient tegelikult mõtles). Õnnestunud, kui õppija eristab keeleteadlase väidet (kaudne kõneviis, allikas), oma tõlgendust (mulle jääb mulje) ja oma arvamust ning ei kõla ise irooniliselt. Üks-ühele: juht oled sina.'),
      exitTalk('c1_005_t_exit', 'Ütle 30–60 sekundiga, mida keegi hiljuti väitis ja mida ta sinu arvates tegelikult mõtles. Kasuta kaudset kõneviisi.', ['Kes ja mida väitis (-vat) → mida ta sinu arvates tegelikult mõtles → mis sellest järeldub.'], 'Kas õppija eristab teise väidet (-vat, tema sõnul) ja oma tõlgendust (mulle jääb mulje, et …)?', 'S07'),
      selfCheck('c1_005_t_self', ['Tundsin intervjuus ära kõnelejate hoiaku ja iroonia märgid.', 'Andsin teise väite edasi kaudses kõneviisis ja allikaga.', 'Vahendasin taktitundeliselt, ise iroonilisena kõlamata.'], 'Varjatud tähendus', 'Ma vahendan hoiakut täpselt'),
      mediaLog(tag(homeTask(homeLines(purpose(withInstruction({ ...O('est-c1-005', 'c1_005_t_letter'), data: { ...O('est-c1-005', 'c1_005_t_letter').data, title: 'Kodus: häälsõnum ja meediapäevik; sõnum juhile soovi korral (220–260 sõna).', opening: '', closing: '' } }, `${OPTIONAL} Meediapäevik: üks kolumn (https://www.err.ee/arvamus). Soovi korral: sõnum juhile. ${HARJUTA}`), 'Häälsõnum ja meediapäevik on selle tunni kodutöö; sõnum juhile on lisaharjutus.'), 12)), { task: 'W18', main: true, harno: 'W2a' })),
      writingRubric('c1_005_t_crit', 'Hindamisjuhend: sõnum juhile (12 punkti).', 'Piiripealne näidis (7/12): sõnum on 240 sõna, kuid ise irooniline („Irooniline uudiskiri on tõesti suurepärane mõte, eriti kui meile meeldivad solvunud kliendid”) ja ei ütle, kes mida arvas. Hinnang: ülesanne 1 (toon ei sobi juhile, allikas puudub), ülesehitus 2, sõnavara 2, grammatika 2. Mida parandada: allikas ja kaudne kõneviis (keeleteadlase sõnul olevat …), oma tõlgendus eraldi (mulle jääb mulje), toon taktitundeline.'),
    ],
  }),
};

export const LESSONS = { ...LESSONS_A, ...LESSONS_B };
