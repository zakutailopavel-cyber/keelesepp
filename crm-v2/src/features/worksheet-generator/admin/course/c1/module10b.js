// C1 module 10, lessons est-c1-096…100 (see module10.js): forecasts and uncertainty, the public talk and synthesis,
// language accuracy and error correction, and two parallel full Harno C1 mocks: 099 „C1 proovieksam 1” and 100 „C1
// proovieksam 2 (lõpphindamine)” — Avasta = listening (3 parts, 27 p), Harjuta = reading (3 parts, 34 p) + language
// part, Kasuta = writing 1–2 (12 + 12 p) + speaking (20 p); 4 skills × 25 points, pass = at least 60 of 100 and no
// skill 0 (docs/HARNO_LEVEL_REQUIREMENTS.md).
// Lessons 096–098 are v6 (docs/C1_V6_PLAN.md §8): 096 a new radio programme about a forecast that failed (L1 + L2,
// heard once), 097 a new short lecture on the public talk (Harno C1 L3 idea: notes + main ideas, heard once), 098 a new
// R1 text about an e-mail that lost a client (the error types come from it). 099 and 100 are the full mocks
// (assessment, V5.mocks.c1): listening locked, the thresholds named one way; 100's speaking part 1 and 6 sentences are
// the parallel of the cold task 091_d_cold / 091_d_coldw. The v3 lessons stay in OLD_B with every id.
import { B, hide, tag, teach } from '../blocks.js';
import { homeTask } from '../stationBlocks.js';
import { oldKit, withData, withInstruction, inLesson, purpose, withReview, mainTask, homeLines, harjuta, revision, exitTalk, selfCheck, planNote, writingRubric } from './v6kit.js';

// ---- the v3 lessons 096–100 (2026-10): every block stays here with its id; the v6 lessons at the end of the file take
// what they reuse (by id, O(lessonId, blockId)) and hide the rest in their old phase (retire)
const OLD_B = {
  'est-c1-096': {
    title: 'Tulevikustsenaariumid ja ebakindlus',
    canDo: 'Ma väljendan tõenäosust, prognoosi, riski ja alternatiivseid arenguteid täpse modaliteediga ning eristan kindlat, tõenäolist ja võimalikku.',
    discover: [
      B.text('c1_096_d_intro', 'Kindlasti, tõenäoliselt või võib-olla?', '„Aastaks 2050 elab enamik inimesi linnades.” „Tõenäoliselt elab aastaks 2050 enamik inimesi linnades.” Teine lause on ausam, sest tulevikku ei saa kindlalt teada. Eesti keeles on palju vahendeid kindluse astme väljendamiseks. C1 tasemel oskame valida täpselt, kui kindlad me oma prognoosis oleme, ning kirjeldada alternatiivseid arenguteid.'),
      B.reading('c1_096_d_read', 'Loe juhtumit.', 'Loe ja märgi, kuidas prognoose esitati, millised vead tehti ja kuidas ebakindlusest ausalt rääkida.', 'Juhtum: prognoos, mis läks valesti',
        'Kui Eesti energiaettevõte avaldas kümme aastat tagasi prognoosi, mille järgi pidi elektri hind järgmisel kümnendil püsima stabiilsena, tundus see paljudele usaldusväärne. Prognoos põhines põhjalikel arvutustel, ajaloolistel andmetel ja ekspertide hinnangutel. Paar aastat hiljem tõusis elektri hind aga mitu korda, sest Euroopa energiaturul toimusid ootamatud muutused, mida keegi ei osanud ette näha. Paljud inimesed tundsid end petetuna ja usaldus ettevõtte prognooside vastu langes järsult. Riskianalüütik Marje Kask, kes juhtumit hiljem analüüsis, ütleb, et probleem ei olnud niivõrd prognoosis endas, kuivõrd selles, kuidas seda esitati. Kase sõnul esitati prognoos ühe numbrina ja kindla keelega: hind püsib stabiilsena. Tegelikult sisaldas iga prognoos ebakindlust ja oleks olnud ausam esitada see vahemiku ja tõenäosusena, näiteks: kõige tõenäolisemalt püsib hind stabiilsena, kuid ei saa välistada, et ootamatute sündmuste korral võib see oluliselt tõusta. Kase sõnul on tulevikust rääkides oluline eristada mitut kindluse astet. Kindel on see, mis juhtub peaaegu kindlasti, näiteks et päike tõuseb homme. Tõenäoline on see, mis juhtub suurema tõenäosusega kui mitte, näiteks et Eesti rahvastik vananeb järgmise kahekümne aasta jooksul. Võimalik on see, mis võib juhtuda, kuid ei pruugi, näiteks et tehisaru muudab teatud ameteid põhjalikult. Ebatõenäoline on see, mis võib küll juhtuda, kuid tõenäosus on väike. Iga astme jaoks on eesti keeles oma väljendid. Kindlust väljendavad kindlasti, kahtlemata ja on selge, et. Tõenäosust väljendavad tõenäoliselt, eeldatavasti, ilmselt ja suure tõenäosusega. Võimalikkust väljendavad võib-olla, võib juhtuda, et, ei ole välistatud ja on võimalik. Ebatõenäosust väljendavad vaevalt, on ebatõenäoline ja väikese tõenäosusega. Kase sõnul ajavad inimesed neid sageli segi ning kasutavad sõna kindlasti seal, kus tegelikult on tegemist ainult võimalusega. Kask selgitab ka stsenaariumipõhist mõtlemist, mida kasutavad paljud ettevõtted ja valitsused. Selle asemel, et koostada üks prognoos, koostatakse mitu alternatiivset stsenaariumi: optimistlik, pessimistlik ja kõige tõenäolisem. Iga stsenaariumi jaoks mõeldakse läbi, mida see tähendaks ja kuidas sellele reageerida. Kase sõnul ei ole eesmärk ennustada, milline stsenaarium teostub, vaid olla valmis kõigiks. Energiaettevõtte puhul oleks see tähendanud, et lisaks stabiilse hinna stsenaariumile oleks kaalutud ka järsu hinnatõusu stsenaariumi ja valmistatud tarbijaid selleks ette. Riskide kirjeldamisel soovitab Kask kasutada kahte mõõdet: tõenäosust ja mõju. Mõni risk on väga ebatõenäoline, kuid kui see teostub, on mõju tohutu, näiteks suur küberrünnak elektrivõrgule. Teine risk on tõenäoline, kuid mõju on väike. Kase sõnul tuleks tähelepanu pöörata eelkõige riskidele, mille mõju on suur, isegi kui nende tõenäosus on väike, sest just need võivad ühiskonda kõige rohkem kahjustada. Artikli viimases osas käsitleb Kask seda, kuidas ebakindlusest rääkida avalikkusega. Tema sõnul kardavad paljud eksperdid ja poliitikud, et kui nad tunnistavad ebakindlust, peetakse neid ebakompetentseks. Kase sõnul on aga vastupidi: inimesed usaldavad rohkem neid, kes räägivad ausalt sellest, mida teatakse ja mida mitte. Ta soovitab kolme põhimõtet. Esiteks esita prognoos vahemikuna, mitte ühe numbrina. Teiseks nimeta peamised tegurid, mis võivad prognoosi muuta. Kolmandaks uuenda prognoosi, kui ilmub uut infot, ja selgita, miks see muutus. Kase sõnul ei tähenda prognoosi muutmine nõrkust, vaid seda, et ekspert võtab uut teavet tõsiselt. Ta lisab, et sama oskus on vajalik ka igapäevaelus: kui räägime oma plaanidest, tervisest või rahast, aitab täpne kindluse keel vältida nii liigset optimismi kui ka asjatut hirmu.',
        [['Miks kaotasid inimesed usalduse energiaettevõtte prognoosi vastu?', 'hind tõusis mitu korda, kuigi prognoos ütles stabiilne'], ['Mis oli Kase sõnul peamine probleem?', 'prognoos esitati ühe numbrina ja kindla keelega, mitte vahemiku ja tõenäosusena'], ['Miks on vahemikuna esitatud prognoos ausam kui üks number?', 'see näitab ebakindlust; üks number jätab mulje kindlusest, mida tegelikult ei ole'], ['Mis on stsenaariumipõhine mõtlemine?', 'mitu alternatiivset stsenaariumi, et olla valmis kõigiks'], ['Millise kahe mõõtme järgi kirjeldada riske?', 'tõenäosus ja mõju'], ['Miks peaks tähelepanu pöörama ebatõenäolistele riskidele?', 'kui mõju on suur, võivad need ühiskonda kõige rohkem kahjustada'], ['Millised on Kase kolm põhimõtet ja miks ei ole prognoosi muutmine nõrkus?', 'vahemik, peamised tegurid, uuendamine; ekspert võtab uut teavet tõsiselt']]),
      B.notice('c1_096_d_notice', 'Märka: kindluse astme keel.', ['Kindel: **kindlasti · kahtlemata · on selge, et…**', 'Tõenäoline: **tõenäoliselt · eeldatavasti · ilmselt · suure tõenäosusega**', 'Võimalik: **võib-olla · võib juhtuda, et… · ei ole välistatud**', 'Ebatõenäoline: **vaevalt · on ebatõenäoline · väikese tõenäosusega**', 'Prognoos: **vahemikus… · optimistliku stsenaariumi korral…**'], 'full'),
      B.manymatch('c1_096_d_mm', 'Milline kindluse aste?', 'Ühenda lause ja kindluse aste (mõni sobib mitmele).', ['Päike tõuseb homme hommikul taas idast.', 'Eesti rahvastik vananeb tõenäoliselt ka järgmise kahekümne aasta jooksul.', 'Ei ole välistatud, et tehisaru muudab mõned ametid täielikult.', 'Vaevalt et elektri hind järgmisel aastal poole võrra langeb.', 'Eeldatavasti suureneb elektriautode arv lähiaastatel märgatavalt.', 'Võib juhtuda, et talved muutuvad lumevaesemaks.'], ['kindel', 'tõenäoline', 'võimalik', 'ebatõenäoline']),
      B.gaps('c1_096_d_gaps', 'Kindluse sõnavara.', 'Kirjuta sobiv sõna või väljend õiges vormis. Kaks väljendit jääb üle: tõenäoliselt, ei ole välistatud, vaevalt, kahtlemata, eeldatavasti, stsenaarium, tõend, kindlasti mitte.', ['Eesti rahvastik vananeb [tõenäoliselt] ka järgmistel aastakümnetel, kui sündimus oluliselt ei kasva.', '[Ei ole välistatud], et ootamatud sündmused muudavad energiaturu olukorda järsult.', '[Vaevalt] et kõik praegused ametid kahekümne aasta pärast samal kujul alles on.', 'Kliima on viimase saja aasta jooksul [kahtlemata] soojenenud, seda näitavad kõik mõõtmised.', 'Uus raudteeühendus valmib [eeldatavasti] kolme aasta pärast, kui rahastus on tagatud.', 'Pessimistliku [stsenaariumi] korral võib elektri hind järgmisel talvel kahekordistuda.']),
      B.speaking('c1_096_d_say', 'Analüüsi juhtumit.', 'Valmistu 3 minutit ja räägi 2 minutit: analüüsi energiaettevõtte juhtumit. Miks prognoos usaldust kahjustas? Kuidas oleks pidanud seda esitama? Sõnasta kaks reeglit, kuidas prognoosist ausalt rääkida.', ['Mis läks valesti?', 'Kuidas oleks pidanud esitama?', 'Kaks reeglit.', 'Mida sellest õppida?'], [120, 180], ['tõenäoliselt', 'ei ole välistatud', 'vahemik', 'stsenaarium']),
      B.letter('c1_096_d_letter', 'Prognoos kolme stsenaariumiga (220–260 sõna).', 'Kirjuta prognoos ühe valdkonna kohta (nt ühistransport sinu linnas aastal 2035) kolme stsenaariumiga: optimistlik, kõige tõenäolisem ja pessimistlik. Kasuta täpset kindluse keelt ja nimeta peamised tegurid, mis võivad prognoosi muuta.', 'Pealkiri:', '', [220, 260]),
      B.selfcheck('c1_096_d_self', ['Ma eristan kindluse astmeid.', 'Ma tean stsenaariumipõhist mõtlemist.', 'Ma analüüsisin juhtumit.', 'Ma kirjutasin kolme stsenaariumiga prognoosi.'], 'Ettevaatlik prognoosija'),
    ],
    practice: [
      B.tip('c1_096_p_how', 'Vali õige aste', 'Iga tulevikuväite juures küsi: kui kindel ma olen? Kindlasti ainult siis, kui oled peaaegu kindel. Tõenäoliselt, kui pigem jah. Võib-olla või ei ole välistatud, kui on võimalus. Vaevalt, kui pigem mitte. Prognoosi esita vahemikuna ja nimeta tegurid, mis võivad seda muuta.', 'full'),
      B.choice('c1_096_p_choice', 'Milline sõnastus on kõige täpsem?', 'Vali lause, mis väljendab kindluse astet kõige ausamalt.', [
        ['Eksperdid on üksmeelel, et rahvastik vananeb, kuid täpne kiirus on ebaselge. Kuidas seda väljendada?', 'Eesti rahvastik vananeb kahtlemata, kuid selle kiirus sõltub sündimusest ja rändest.', 'Eesti rahvastik vananeb võib-olla, kuid selle kiirus sõltub sündimusest ja rändest.', 'Eesti rahvastik vananeb kahtlemata täpselt kaks protsenti aastas.'],
        ['Elektri hinna prognoos on ebakindel. Milline esitus on kõige ausam ja kasulikum?', 'Hind jääb tõenäoliselt vahemikku kümme kuni viisteist senti, kuid ootamatute sündmuste korral võib see tõusta.', 'Hind on järgmisel aastal kindlasti kaksteist senti, sest nii näitavad meie arvutused.', 'Hinna kohta ei saa praegu midagi öelda, sest turg on liiga ebakindel.'],
        ['Mõni ekspert arvab, et tehisaru võib asendada osa õpetajate tööst, kuid tõendeid on vähe. Kuidas seda sõnastada?', 'Ei ole välistatud, et tehisaru muudab osa õpetajate tööst, kuid praegu on selle kohta vähe tõendeid.', 'Tehisaru muudab kahtlemata osa õpetajate tööst, nagu eksperdid on tõestanud.', 'Vaevalt et tehisaru õpetajate tööd kunagi mõjutab, sest tõendeid on vähe.'],
        ['Kuidas väljendada, et sündmus on väga ebatõenäoline, kuid selle mõju oleks tohutu?', 'Suur küberrünnak elektrivõrgule on küll ebatõenäoline, kuid selle mõju oleks nii suur, et selleks tuleb valmistuda.', 'Suur küberrünnak elektrivõrgule on ebatõenäoline, seega ei ole vaja sellele raha kulutada.', 'Suur küberrünnak elektrivõrgule toimub tõenäoliselt juba järgmisel aastal.'],
        ['Prognoosi tuleb uue info põhjal muuta. Kuidas seda avalikkusele selgitada?', 'Uute andmete põhjal oleme prognoosi täpsustanud, sest energiaturul toimunud muutused mõjutavad hinda.', 'Me eksisime täielikult ja seetõttu ei tasu meie prognoose enam uskuda.', 'Prognoos oli õige, kuid turg käitus valesti, seega me seda ei muuda.'],
        ['Kuidas lõpetada tulevikuteemaline ettekanne ausalt, kuid mitte lootusetult?', 'Kuigi tulevik on ebakindel, saame täna valmistuda mitmeks stsenaariumiks ja vähendada riske.', 'Kuna tulevik on ebakindel, ei ole planeerimisel tegelikult mingit mõtet.', 'Tulevik on kindlasti hea, seega ei ole vaja riskidele mõelda.'],
      ], 'full'),
      B.gaps('c1_096_p_gaps', 'Tõenäosuse väljendid.', 'Kirjuta sobiv väljend. Kaks väljendit jääb üle: suure tõenäosusega, on ebatõenäoline, võib juhtuda, et, kahtlemata, ilmselt, vahemikku, täpselt, mitte kunagi.', ['Ilmateadlaste sõnul tuleb [suure tõenäosusega] ka järgmine talv tavapärasest soojem.', '[On ebatõenäoline], et naftahind järgmise aasta jooksul poole võrra langeb.', '[Võib juhtuda, et] mõned praegused ametid kaovad, kuid tekivad ka uued ametid.', 'Digioskused on tulevikus [kahtlemata] vajalikud peaaegu igas ametis ja valdkonnas.', 'Projekt hilineb [ilmselt] mõne kuu võrra, sest ehitusmaterjalid on kallinenud.', 'Elektri hind jääb järgmisel aastal prognoosi kohaselt [vahemikku] kümme kuni viisteist senti.']),
      B.errorfix('c1_096_p_fix', 'Täpne kindluse aste.', 'Kirjuta liiga kindel või liiga ebamäärane väide ümber täpseks.', [['Elektri hind tõuseb kindlasti.', 'Elektri hind tõuseb tõenäoliselt, kui gaasi hind Euroopas jääb kõrgeks.'], ['Keegi ei tea tulevikust midagi.', 'Tulevik on ebakindel, kuid mõned suundumused, näiteks rahvastiku vananemine, on üsna kindlad.'], ['Küberrünnakut ei tule.', 'Suur küberrünnak on küll ebatõenäoline, kuid selle mõju oleks nii suur, et selleks tuleb valmistuda.'], ['Hind on täpselt kaksteist senti.', 'Hind jääb kõige tõenäolisemalt vahemikku kümme kuni viisteist senti kilovatt-tunni kohta.'], ['Tehisaru asendab kõik õpetajad.', 'Ei ole välistatud, et tehisaru muudab osa õpetajate tööst, kuid tõendeid on veel vähe.'], ['Me eksisime, prognoos on kasutu.', 'Uue info põhjal täpsustasime prognoosi, sest turul toimunud muutused mõjutavad tulemust.']]),
      B.rolecards('c1_096_p_press', 'Pressikonverents.', 'Rääkige 5 minutit. Energiaettevõtte esindaja ja ajakirjanik.',
        'Oled ettevõtte esindaja. Esita uus prognoos vahemiku ja stsenaariumidega, tunnista, miks eelmine prognoos ei pidanud, ja selgita, millised tegurid võivad uut muuta.', 'Oled ajakirjanik. Küsi teravalt: „Miks peaksime teid nüüd uskuma?”, „Kas hind tõuseb või mitte?”, „Mis on halvim stsenaarium?” Nõua selgeid vastuseid.',
        ['Kõige tõenäolisemalt…', 'Ei saa välistada, et…', 'Peamised tegurid on…'], ['Miks peaksime uskuma?', 'Kas hind tõuseb või mitte?', 'Mis on halvim stsenaarium?']),
      B.letter('c1_096_p_letter', 'Ausa prognoosi pöördumine (220–260 sõna).', 'Kirjuta energiaettevõtte nimel pöördumine klientidele: tunnista, et eelmine prognoos ei pidanud, selgita põhjusi, esita uus prognoos vahemiku ja kolme stsenaariumiga ning anna nõu, kuidas kliendid saavad riskiks valmistuda.', 'Head kliendid!', 'Lugupidamisega', [220, 260]),
      B.selfcheck('c1_096_p_self', ['Ma valin täpse kindluse astme.', 'Ma kasutan tõenäosuse väljendeid.', 'Ma esitasin prognoosi pressikonverentsil.', 'Ma kirjutasin ausa pöördumise.'], 'Aus prognoosija'),
    ],
    transfer: [
      B.text('c1_096_t_situation', 'Uus olukord', 'Sinu omavalitsus koostab kriisivalmiduse plaani järgmiseks kümneks aastaks. Sind paluti hinnata nelja riski: pikk elektrikatkestus talvel, üleujutus, küberrünnak valla infosüsteemidele ja pandeemia. Plaan tuleb esitada volikogule, kus mõned liikmed peavad seda liialduseks.'),
      B.table('c1_096_t_table', 'Riskide hindamine.', 'Täida tabel.', 'risk, tõenäosus, mõju, mida teha täna', ['pikk elektrikatkestus | | |', 'üleujutus | | |', 'küberrünnak | | |', 'pandeemia | | |']),
      B.letter('c1_096_t_letter', 'Riskihinnang volikogule (220–260 sõna).', 'Kirjuta volikogule riskihinnang: iga riski tõenäosus ja mõju täpse kindluse keelega, millised riskid vajavad kõige rohkem tähelepanu ja miks ning millised ettevalmistused oleks mõistlik teha juba täna.', 'Lugupeetud volikogu!', 'Lugupidamisega', [220, 260]),
      B.rubric('c1_096_t_rubric', 'Kontrolli hinnangut.', 'Märgi, mis on olemas.', ['Tõenäosus ja mõju on eristatud.', 'Kindluse keel on täpne.', 'Prioriteedid on põhjendatud.', 'Ettevalmistused on konkreetsed.', 'Tekst on 220–260 sõna.']),
      B.rolecards('c1_096_t_council', 'Volikogu istung.', 'Rääkige 6 minutit. Volikogu liige peab plaani liialduseks.',
        'Esita riskihinnang, selgita, miks ka ebatõenäolistele riskidele tuleb valmistuda, ja too näiteid. Kasuta täpset kindluse keelt.', 'Oled volikogu liige. Ütle: „Selliseid asju meil ei juhtu!”, „See on raha raiskamine!”, „Kui tõenäoline see üldse on?” Nõustu lõpuks, kui näed, et ettevalmistus on odavam kui kahju.',
        ['On küll ebatõenäoline, kuid…', 'Mõju oleks…', 'Ettevalmistus maksab vähem kui…'], ['Meil seda ei juhtu!', 'Raha raiskamine!', 'Kui tõenäoline see on?']),
      B.speaking('c1_096_t_say', 'Ettekanne ja küsimused.', 'Valmistu 3 minutit ja räägi 2 minutit: kas ühiskonnad valmistuvad piisavalt ebatõenäolisteks, kuid suure mõjuga sündmusteks? Miks on seda raske teha? Too näiteid. Lõpus vasta partneri 1–2 küsimusele.', ['Miks valmistumine on raske?', 'Näiteid minevikust.', 'Mida tuleks teha teisiti?', 'Mis on sinu järeldus?'], [120, 180]),
      B.errorfix('c1_096_t_fix', 'Hinnang täpsemaks.', 'Kirjuta lause ümber täpse kindluse ja mõju keelega.', [['Üleujutus tuleb kindlasti.', 'Rannikualade üleujutus on järgmise kümne aasta jooksul tõenäoline, eriti tugevate sügistormide ajal.'], ['Küberrünnakut ei tule.', 'Küberrünnak valla süsteemidele on võimalik ja selle mõju teenustele võib olla märkimisväärne.'], ['Pandeemia on möödas.', 'Uus pandeemia on lähiaastatel küll vähem tõenäoline, kuid seda ei saa välistada.'], ['Elektrikatkestus on väike asi.', 'Mitmepäevane elektrikatkestus talvel on ebatõenäoline, kuid selle mõju eakatele oleks väga suur.'], ['Kõik on ohtlik.', 'Kõige rohkem tähelepanu vajavad riskid, mille mõju on suur, isegi kui nende tõenäosus on väike.'], ['Raha pole.', 'Ettevalmistus maksab hinnanguliselt kümme korda vähem kui kahju, mis võib tekkida ilma selleta.']]),
      B.selfcheck('c1_096_t_self', ['Ma hindasin riske tõenäosuse ja mõju järgi.', 'Ma kirjutasin riskihinnangu volikogule.', 'Ma kaitsesin plaani volikogus.', 'Ma arutlesin ühiskonna valmisoleku üle.'], 'Riskianalüütik'),
    ],
  },

  'est-c1-097': {
    title: 'C1 avalik ettekanne ja süntees',
    canDo: 'Ma koostan allikatele toetuva ettekande, vastan küsimustele, kaitsen oma seisukohta ja teen tasakaalustatud kokkuvõtte.',
    discover: [
      B.text('c1_097_d_intro', 'Laval, publiku ees', 'Avalik ettekanne on C1 taseme üks keerukamaid ülesandeid. See nõuab mitme allika sünteesimist, selget ülesehitust, veenvat esitust ja oskust vastata ootamatutele küsimustele. Selles tunnis õpime koostama ettekannet, mis ühendab allikad üheks terviklikuks mõtteks ja jätab kuulajale selge sõnumi.'),
      B.reading('c1_097_d_read', 'Loe juhtumit.', 'Loe ja märgi hea ettekande osad, nõrga ja tugeva ettekande erinevus ning esinemistreeneri soovitused.', 'Kuidas sünnib hea ettekanne',
        'Kui keeleõppija Natalja pidi oma C1 kursuse lõpus pidama kümneminutilise ettekande teemal „Kas tehisaru muudab hariduse paremaks?”, valmistus ta põhjalikult. Ta luges kuus artiklit, tegi palju märkmeid ja koostas slaidid, millel oli palju teksti. Proovesitusel luges ta slaididelt peaaegu sõna-sõnalt, tutvustas iga allikat eraldi ja lõpetas lausega: see oli kõik, mida ma tahtsin öelda. Tema õpetaja ja esinemistreener Margus Kivi kuulas teda tähelepanelikult ja ütles siis, et sisu oli suurepärane, kuid ettekanne ei olnud veel ettekanne. Kivi selgitas, et Natalja ettekanne oli tegelikult kuue allika kokkuvõte, mitte süntees. Kokkuvõte esitab allikad üksteise järel: esimene artikkel ütleb, teine artikkel ütleb. Süntees seevastu ühendab allikad ühe mõtte ümber ja näitab, kus nad nõustuvad, kus erinevad ja mida see kõik koos tähendab. Kivi sõnul on süntees C1 taseme oskus, mis eristab head ettekannet lihtsalt informatiivsest. Kivi õpetas Nataljale ettekande ülesehitust. Esimene osa on avang, mis äratab tähelepanu ja ütleb, millest ettekanne räägib. Avang võib olla küsimus, üllatav fakt või lühike lugu. Teine osa on teesi sõnastamine ehk peamine sõnum, mida esineja tahab edasi anda. Kolmas osa on põhiosa, kus esitatakse kaks või kolm argumenti, millest igaüks toetub mitmele allikale. Neljas osa on vastuväidete käsitlemine, kus esineja näitab, et on kaalunud ka teisi vaatenurki. Viies osa on kokkuvõte, mis kordab peamist sõnumit ja jätab kuulajale mõtte, mida meelde jätta. Kivi soovitas Nataljal alustada mitte allikatest, vaid küsimusest: mida ma tahan, et kuulaja pärast ettekannet teaks või arvaks? Seejärel tuli valida allikatest need, mis seda sõnumit toetavad või sellega vaidlevad. Natalja koostas uue teesi: tehisaru võib muuta hariduse isikupärasemaks, kuid ainult siis, kui õpetaja jääb protsessi keskmesse. Esimeses argumendis ühendas ta kaks allikat, mis näitasid, et tehisaru aitab õpilastel õppida omas tempos. Teises argumendis ühendas ta kolm allikat, mis rõhutasid õpetaja rolli motiveerijana ja kriitilise mõtlemise suunajana. Vastuväidete osas tõi ta välja allika, mis hoiatas õpilaste liigse sõltuvuse eest tehisarust, ja selgitas, kuidas tema teesi tingimus seda riski vähendab. Kivi andis nõu ka esitamise kohta. Slaididel peaks olema vähe teksti: märksõnad, pildid või graafikud, mitte terved laused. Esineja peaks rääkima publikuga, mitte slaididelt lugema. Allikatele tuleks viidata lühidalt ja loomulikult, näiteks Tartu ülikooli uuringu järgi või haridusteadlase sõnul. Kõne tempo peaks olema rahulik ja olulistel kohtadel tasub teha paus. Kivi sõnul on paus esineja kõige alahinnatum tööriist, sest see annab kuulajale aega mõelda ja rõhutab öeldut. Viimane osa treeningust puudutas küsimustele vastamist. Kivi selgitas, et küsimused on võimalus, mitte oht. Hea vastus algab küsimuse kordamise või ümbersõnastamisega, et kõik kuulajad seda mõistaksid ja esinejal oleks hetk mõtlemiseks. Seejärel tuleb vastata lühidalt ja otse. Kui esineja vastust ei tea, on parem seda ausalt tunnistada, näiteks: see on hea küsimus, millele mul ei ole praegu täpset vastust, kuid võin seda hiljem uurida. Kriitilisele küsimusele tuleb vastata rahulikult, tunnistades selle õigustatud osa ja selgitades, miks esineja jääb oma seisukoha juurde. Natalja ettekanne kursuse lõpus oli täiesti teistsugune. Ta alustas küsimusega publikule, esitas selge teesi, ühendas allikad sujuvalt argumentideks ja vastas kahele kriitilisele küsimusele rahulikult ja põhjendatult. Kuulajad ütlesid hiljem, et said ettekandest selge sõnumi, mida nad mäletasid ka nädal hiljem. Kivi sõnul on see hea ettekande tõeline mõõdupuu: mitte see, kui palju infot esineja edastas, vaid see, mida kuulaja mäletab.',
        [['Mis oli Natalja proovesituse peamine probleem?', 'luges slaididelt, esitas allikad eraldi, nõrk lõpp'], ['Mis vahe on kokkuvõttel ja sünteesil?', 'kokkuvõte esitab allikad järjest, süntees ühendab need ühe mõtte ümber'], ['Millised on ettekande viis osa?', 'avang, tees, põhiosa, vastuväited, kokkuvõte'], ['Kuidas soovitas Kivi ettekande koostamist alustada?', 'küsimusest, mida kuulaja peaks pärast teadma või arvama'], ['Milline oli Natalja uus tees?', 'tehisaru muudab hariduse isikupärasemaks, kui õpetaja jääb keskmesse'], ['Milliseid nõuandeid andis Kivi esitamise kohta?', 'vähe teksti slaididel, räägi publikuga, viita loomulikult, rahulik tempo, pausid'], ['Kuidas vastata küsimustele ja mis on hea ettekande tõeline mõõdupuu?', 'korda küsimust, vasta lühidalt, tunnista kui ei tea; see, mida kuulaja mäletab']]),
      B.truefalse('c1_097_d_tf', 'Õige või vale?', 'Loe teksti uuesti ja otsusta, kas väide vastab tekstile.', [['Proovesitusel luges Natalja slaididelt peaaegu sõna-sõnalt.', true], ['Kivi sõnul oli Natalja esimene ettekanne süntees, mitte kokkuvõte.', false], ['Süntees ühendab allikad ühe mõtte ümber ja näitab, kus need kattuvad ja erinevad.', true], ['Kivi soovitas alustada ettevalmistust allikatest, mitte küsimusest, mida kuulaja peaks teadma.', false], ['Kivi peab pausi esineja kõige alahinnatumaks tööriistaks.', true], ['Kui esineja vastust ei tea, soovitab Kivi vastata üldiselt ja teemat vältida.', false]], 'full'),
      B.table('c1_097_d_table', 'Ettekande ülesehitus.', 'Täida tabel juhtumi põhjal.', 'osa, eesmärk, Natalja lahendus', ['avang | äratab [tähelepanu] | [küsimus] publikule', 'tees | peamine [sõnum] | tehisaru ja õpetaja [roll]', 'põhiosa | argumendid [allikatega] | kaks argumenti, viis [allikat]', 'vastuväited | teised [vaatenurgad] | liigne [sõltuvus] tehisarust', 'kokkuvõte | mõte [meelde] jätmiseks | selge [sõnum] kuulajale']),
      B.errorfix('c1_097_d_fix', 'Kokkuvõttest sünteesiks.', 'Kirjuta kokkuvõttev lause ümber sünteesivaks.', [['Esimene artikkel ütleb, et tehisaru aitab. Teine artikkel ütleb sama.', 'Mitu allikat, sealhulgas Tartu ülikooli uuring, näitavad, et tehisaru aitab õpilastel õppida omas tempos.'], ['Kolmas artikkel on vastu.', 'Samas hoiatab haridusteadlane, et liigne sõltuvus tehisarust võib nõrgendada iseseisvat mõtlemist.'], ['Artiklid on erinevad.', 'Allikad nõustuvad tehisaru kasus, kuid erinevad selles, kui suur peaks olema õpetaja roll.'], ['See oli kõik, mida ma tahtsin öelda.', 'Kokkuvõttes võib tehisaru muuta hariduse isikupärasemaks, kuid ainult siis, kui õpetaja jääb keskmesse.'], ['Ma lugesin kuus artiklit.', 'Tuginedes kuuele allikale, tahan näidata, millistel tingimustel tehisaru haridust tegelikult parandab.'], ['Ma ei tea vastust.', 'See on hea küsimus, millele mul ei ole täpset vastust, kuid võin seda hiljem uurida.']]),
      B.speaking('c1_097_d_say', 'Mis teeb ettekande heaks?', 'Valmistu 3 minutit ja räägi 2 minutit: võrdle Natalja kaht ettekannet. Miks esimene ei toiminud ja teine toimis? Mis teeb tööalase ettekande meeldejäävaks?', ['Esimese ettekande vead.', 'Mis muutus?', 'Mis teeb ettekande meeldejäävaks?', 'Kokkuvõte.'], [120, 180], ['süntees', 'tees', 'avang', 'vastuväide']),
      B.letter('c1_097_d_letter', 'Ettekande kava (220–260 sõna).', 'Koosta kümneminutilise ettekande kava teemal, mille valid. Kirjuta avang, tees, kaks argumenti koos allikatega (vähemalt neli allikat kokku), vastuväide ja kokkuvõte. Näita, kuidas allikad omavahel seostuvad.', 'Ettekande kava:', '', [220, 260]),
      B.selfcheck('c1_097_d_self', ['Ma eristan kokkuvõtet ja sünteesi.', 'Ma tean ettekande ülesehitust.', 'Ma võrdlesin kaht ettekannet.', 'Ma koostasin ettekande kava.'], 'Ettekande koostaja'),
    ],
    practice: [
      B.tip('c1_097_p_how', 'Sõnum enne allikaid', 'Ettekannet koostades alusta küsimusest: mida peab kuulaja pärast mäletama? See on sinu tees. Seejärel vali allikad, mis teesi toetavad või sellega vaidlevad, ja ühenda need argumentideks. Ära esita allikaid ükshaaval. Ja küsimustele vastates korda küsimust, vasta lühidalt ning tunnista, kui ei tea.', 'full'),
      B.categorize('c1_097_p_sort', 'Süntees või kokkuvõte?', 'Sorteeri ettekande laused.', [['Süntees (ühendab allikaid)', ['Mitu allikat näitavad, et tehisaru aitab õppida omas tempos.', 'Allikad nõustuvad kasus, kuid erinevad õpetaja rolli osas.', 'Kuigi uuringud on lootustandvad, hoiatavad mõned eksperdid sõltuvuse eest.', 'Kõiki allikaid kokku võttes jõuan järeldusele, et…']], ['Kokkuvõte (allikad eraldi)', ['Esimene artikkel räägib tehisarust.', 'Teine artikkel ütleb midagi muud.', 'Kolmandas artiklis on palju numbreid.', 'Ja siis on veel neljas artikkel.']]]),
      B.wordforms('c1_097_p_forms', 'Ettekande sõnavara vormid.', 'Kirjuta sõna nõutud vormis.', [['sünteesima', '-s (nimisõna)', 'süntees'], ['esinema', '-ja', 'esineja'], ['tuginema', '-des-vorm', 'tuginedes'], ['viitama', '-mine', 'viitamine'], ['kokku võtma', '-te (nimisõna)', 'kokkuvõte'], ['allikas', 'mitmuse osastav', 'allikaid'], ['kuulaja', 'mitmuse omastav', 'kuulajate'], ['veenma', 'v-kesksõna', 'veenev']]),
      B.transformation('c1_097_p_trans', 'Ettekande keelde.', 'Kirjuta lause ümber ettekande sobivasse vormi.', [['Täna räägin tehisarust.', 'avang küsimusega', 'Kas tehisaru võib olla parem õpetaja kui inimene? Täna püüan sellele küsimusele vastata.'], ['Tehisaru on hea.', 'tees', 'Minu peamine sõnum on, et tehisaru võib haridust parandada, kuid ainult õpetaja juhendamisel.'], ['Üks uuring ütleb nii.', 'loomulik viide', 'Tartu ülikooli uuringu järgi õpivad õpilased tehisaru abil omas tempos tõhusamalt.'], ['Mõned on vastu.', 'vastuväide', 'Mõned eksperdid hoiatavad, et liigne sõltuvus tehisarust võib nõrgendada iseseisvat mõtlemist.'], ['Ma ei tea.', 'aus vastus', 'See on hea küsimus, millele mul praegu täpset vastust ei ole, kuid uurin seda hea meelega.'], ['Aitäh.', 'kokkuvõte', 'Kui jätate tänasest meelde ühe mõtte, siis selle: tehisaru on tööriist, mitte õpetaja asendaja.']]),
      B.planning('c1_097_p_card', 'Ettekande kaart (3 minutit).', 'Kirjuta ettekande plaan märksõnadega, mitte terviklausetena.', ['Avang ja tees: mida peab kuulaja meelde jätma?', 'Kaks argumenti ja allikad.', 'Vastuväide ja vastus.', 'Kokkuvõte: üks meeldejääv lause.']),
      B.speaking('c1_097_p_say', 'Kaheminutiline ettekanne.', 'Valmistu 3 minutit ja pea 2-minutiline ettekanne teemal, mille valid. Kasuta kõiki viit osa, viita vähemalt kolmele allikale loomulikult ja tee olulises kohas teadlik paus. Seejärel vasta partneri kahele küsimusele.', ['Avang ja tees.', 'Argumendid allikatega.', 'Vastuväide.', 'Kokkuvõte ja küsimused.'], [120, 180]),
      B.letter('c1_097_p_letter', 'Ettekande tekst (220–260 sõna).', 'Kirjuta lühikese ettekande täielik tekst teemal „Kas tehisaru muudab hariduse paremaks?” või muul teemal. Kasuta sünteesi, viita vähemalt kolmele allikale ja lõpeta meeldejääva kokkuvõttega.', 'Pealkiri:', '', [220, 260]),
      B.rubric('c1_097_p_rubric', 'Kontrolli ettekannet.', 'Märgi, mis on olemas.', ['Avang äratab tähelepanu.', 'Tees on selge.', 'Allikad on sünteesitud, mitte loetletud.', 'Vastuväide on käsitletud.', 'Tekst on 220–260 sõna.']),
      B.selfcheck('c1_097_p_self', ['Ma eristan sünteesi ja kokkuvõtet.', 'Ma moodustan ettekande sõnavara vorme.', 'Ma pidasin lühikese ettekande.', 'Ma kirjutasin ettekande teksti.'], 'Esineja'),
    ],
    transfer: [
      B.text('c1_097_t_situation', 'Uus olukord', 'Sinu töökoht korraldab sisekonverentsi teemal „Meie organisatsioon aastal 2035” ja sind paluti pidada kümneminutiline ettekanne ühel valitud alateemal (tehnoloogia, töökorraldus, meeskond või keskkond). Ettekandele järgneb küsimuste voor, kus juhtkond ja kolleegid võivad esitada ka kriitilisi küsimusi.'),
      B.planning('c1_097_t_plan', 'Ettekande plaan.', 'Kirjuta märksõnad.', ['Mida peab kuulaja pärast mäletama (tees)?', 'Kaks argumenti ja allikad.', 'Tõenäoline kriitiline küsimus ja vastus.', 'Meeldejääv kokkuvõte.']),
      B.letter('c1_097_t_letter', 'Ettekande tekst (220–260 sõna).', 'Kirjuta sisekonverentsi ettekande tekst: avang, tees, kaks argumenti, mis tuginevad mitmele allikale (uuringud, statistika, kolleegide kogemus), vastuväite käsitlus ja kokkuvõte. Kasuta täpset kindluse keelt.', 'Pealkiri:', '', [220, 260]),
      B.rubric('c1_097_t_rubric', 'Kontrolli ettekannet.', 'Märgi, mis on olemas.', ['Tees on selge ja meeldejääv.', 'Allikad on sünteesitud.', 'Vastuväide on käsitletud.', 'Kindluse keel on täpne.', 'Tekst on 220–260 sõna.']),
      B.rolecards('c1_097_t_qa', 'Küsimuste voor.', 'Rääkige 6 minutit. Esineja ja kriitiline juhatuse liige.',
        'Oled esineja. Vasta igale küsimusele: korda või sõnasta küsimus ümber, vasta lühidalt, tunnista õigustatud osa ja põhjenda oma seisukohta. Kui ei tea, ütle ausalt.', 'Oled juhatuse liige. Küsi: „Kust need andmed pärinevad?”, „Kas see ei ole liiga kallis?”, „Mis siis, kui te eksite?” Ole kriitiline, kuid viisakas.',
        ['Kui ma õigesti mõistan, küsite…', 'Lühidalt öeldes…', 'See on õigustatud küsimus, kuid…'], ['Kust andmed pärinevad?', 'Kas see pole liiga kallis?', 'Mis siis, kui eksite?']),
      B.speaking('c1_097_t_say', 'Ettekanne ja küsimused.', 'Valmistu 3 minutit ja räägi 2 minutit: kas avalik esinemine on oskus, mida saab õppida, või anne? Kuidas mõjutab võõrkeeles esinemine enesekindlust? Mis on sinu kogemus? Lõpus vasta partneri 1–2 küsimusele.', ['Oskus või anne?', 'Võõrkeeles esinemine.', 'Sinu kogemus.', 'Mis on sinu järeldus?'], [120, 180]),
      B.transformation('c1_097_t_trans', 'Vastus küsimusele.', 'Kirjuta vastus ümber nii, et see oleks rahulik, lühike ja põhjendatud.', [['Andmed on õiged, usaldage mind.', 'allikaga', 'Andmed pärinevad Statistikaameti eelmise aasta uuringust, mille link on viimasel slaidil.'], ['Ei ole kallis.', 'põhjendatud', 'Esialgne investeering on küll märkimisväärne, kuid see tasub end ära kolme aasta jooksul.'], ['Ma ei eksi.', 'aus', 'Muidugi võin eksida, seepärast soovitan alustada katseprojektiga ja tulemusi aasta pärast hinnata.'], ['Ma ei tea.', 'aus ja konstruktiivne', 'Sellele ei oska ma praegu täpselt vastata, kuid saadan teile vastuse nädala jooksul.'], ['See küsimus on vale.', 'viisakas', 'Kui ma õigesti mõistan, küsite, kas see sobib ka väiksematele meeskondadele, ja vastus on jah.'], ['Ma olen ikka oma arvamusel.', 'kaalutud', 'Mõistan teie kahtlusi, kuid kõiki allikaid kokku võttes jään oma ettepaneku juurde.']]),
      B.selfcheck('c1_097_t_self', ['Ma koostasin ettekande plaani.', 'Ma kirjutasin ettekande teksti.', 'Ma vastasin kriitilistele küsimustele.', 'Ma arutlesin esinemise üle võõrkeeles.'], 'C1 esineja'),
    ],
  },

  'est-c1-098': {
    title: 'Grammatika: Keeletäpsus ja veaparandus',
    level: 'C1',
    canDo: 'Ma diagnoosin ja parandan interferentsi-, rektsiooni-, ühildumis-, vormivaliku-, sõnajärje- ja lausestusvigu ning põhjendan parandust.',
    discover: [
      B.text('c1_098_d_intro', 'Miks ma seda ikka valesti ütlen?', 'Isegi C1 tasemel teeme vigu, mis tunduvad meile endile õiged, sest need tulevad emakeelest või harjumusest. „Ma helistan sind”, „eile ma läksin”, „kolm suured maja” — need vead on visad. Selles tunnis õpime vigu mitte ainult parandama, vaid ka diagnoosima: mis tüüpi viga see on ja miks see tekkis.'),
      B.reading('c1_098_d_read', 'Loe grammatikakäsitlust.', 'Loe ja kirjuta välja veatüübid, nende põhjused ja soovitused vigade diagnoosimiseks.', 'Vead kui õppimise kaart',
        'Keeleõppija vead ei ole juhuslikud. Keeleteadlaste sõnul näitavad need, kuidas õppija keelt mõistab ja milliseid reegleid ta on omandanud, isegi kui need reeglid on veel ebatäpsed. Seetõttu ei ole vigade parandamisel kõige olulisem lihtsalt õige vormi teadmine, vaid vea põhjuse mõistmine. Kui õppija teab, miks viga tekib, oskab ta seda ka tulevikus vältida. Keeleõpetaja ja uurija Anneli Kask jaotab C1 taseme õppijate vead kuude rühma. Esimene rühm on interferentsivead, mis tulenevad emakeele või mõne teise keele mõjust. Näiteks venekeelsed õppijad ütlevad sageli ma räägin telefoni, sest vene keeles kasutatakse siin teist käänet, kuigi eesti keeles on õige rääkida telefonis. Ingliskeelsed õppijad ütlevad mõnikord ma olen kolmkümmend aastat vana, kuigi eesti keeles on loomulikum öelda ma olen kolmekümneaastane. Interferents võib mõjutada ka sõnavalikut, näiteks kui õppija kasutab sõna, mis kõlab sarnaselt tema emakeele sõnaga, kuid tähendab eesti keeles midagi muud. Teine rühm on rektsioonivead, mis puudutavad seda, millist käänet tegusõna või kaassõna nõuab. Eesti keeles nõuab tegusõna helistama alaleütlevat käänet: helistan sulle, mitte helistan sind. Tegusõna aitama nõuab osastavat: aitan sind. Tegusõna ootama nõuab samuti osastavat: ootan sind. Tegusõna sõltuma nõuab seestütlevat: see sõltub ilmast. Tegusõna huvituma nõuab samuti seestütlevat: huvitun kunstist. Kase sõnul tuleb rektsioon õppida koos tegusõnaga, mitte eraldi, sest reegleid on raske tuletada. Kolmas rühm on ühildumisvead. Eesti keeles ühilduvad omadussõna ja nimisõna käändes ja arvus: suures majas, suurtes majades. Arvsõna järel kasutatakse nimetavas käändes ainsuse osastavat: kolm suurt maja, mitte kolm suured majad. Erand on neli viimast käänet, kus omadussõna jääb omastavasse ja ainult nimisõna saab käändelõpu: suure majaga, suure majani. Kase sõnul on ühildumine eriti raske pikkades fraasides, kus nimisõna on omadussõnast kaugel. Neljas rühm on vormivaliku vead, eriti objekti käände valik. Täisobjekt, näiteks ostsin raamatu, näitab lõpetatud tegevust, osaobjekt, näiteks lugesin raamatut, aga lõpetamata või osalist tegevust. Eitavas lauses on objekt alati osastavas: ma ei ostnud raamatut. Samuti tekitavad raskusi ma- ja da-tegevusnime valik: lähen ujuma, kuid tahan ujuda. Viies rühm on sõnajärjevead. Eesti keele põhilauses on tegusõna tavaliselt teisel kohal. Kui lause algab määrusega, liigub alus tegusõna järele: eile läksin ma kinno, mitte eile ma läksin kinno. Kõrvallauses on tegusõna sageli lause lõpus: ma tean, et ta homme tuleb. Kase sõnul on sõnajärje vead sageli need, mida emakeelsed kõnelejad kõige kiiremini märkavad, isegi kui need tähendust ei muuda. Kuues rühm on lausestusvead, mis puudutavad lause ülesehitust tervikuna. Õppijad kirjutavad mõnikord väga pikki lauseid, kus on nii palju kõrvallauseid, et lugeja kaotab järje, või vastupidi, väga lühikesi lauseid ilma seosteta. Samuti esinevad lauseosa puudumise vead, kus näiteks tegusõna on ununenud või alus on ebaselge. Kask annab ka nõu vigade diagnoosimiseks. Esiteks loe oma tekst läbi ühe veatüübi kaupa: kõigepealt kontrolli ainult ühildumist, seejärel ainult sõnajärge. Teiseks pea oma vigade päevikut, kuhu kirjutad iga vea, selle tüübi ja õige vormi. Mõne nädala pärast näed, millised vead korduvad, ja saad neile keskenduda. Kolmandaks kasuta usaldusväärseid allikaid, näiteks Eesti keele instituudi sõnaveebi, kus on näha ka tegusõnade rektsioon. Neljandaks palu tagasisidet, kuid küsi ka põhjust: miks see on vale? Kase sõnul on C1 õppija suurim eelis see, et ta oskab oma vigu juba ise märgata ja nendest õppida. Täiuslikkus ei ole eesmärk, sest ka emakeelsed kõnelejad teevad vigu, kuid teadlik keeletäpsus muudab teksti usaldusväärsemaks ja suhtluse sujuvamaks.',
        [['Miks ei ole õppija vead juhuslikud?', 'näitavad, kuidas õppija keelt mõistab ja milliseid reegleid on omandanud'], ['Mis on interferentsiviga? Too näide.', 'emakeele mõjust tulenev viga; ma räägin telefoni'], ['Millist käänet nõuavad helistama, aitama ja sõltuma?', 'alaleütlev, osastav, seestütlev'], ['Mis on ühildumise erand neljas viimases käändes?', 'omadussõna jääb omastavasse, ainult nimisõna saab lõpu: suure majaga'], ['Mis vahe on täis- ja osaobjektil?', 'täisobjekt: lõpetatud tegevus; osaobjekt: lõpetamata või osaline; eituses alati osastav'], ['Mis on sõnajärje põhireegel?', 'tegusõna teisel kohal; määrusega algav lause: tegusõna enne alust'], ['Millised on Kase neli soovitust ja mis on C1 õppija suurim eelis?', 'üks veatüüp korraga, vigade päevik, sõnaveeb, küsi põhjust; oskab oma vigu ise märgata']]),
      B.notice('c1_098_d_notice', 'Märka: kuus veatüüpi.', ['Interferents: **räägin telefoni** → **räägin telefoniga**', 'Rektsioon: **helistan sind** → **helistan sulle** · **sõltub ilmast**', 'Ühildumine: **kolm suured majad** → **kolm suurt maja** · **suure majaga**', 'Vormivalik: **ostsin raamatu / lugesin raamatut** · **ei ostnud raamatut**', 'Sõnajärg: **eile ma läksin** → **eile läksin ma** · Lausestus: liiga pikk või katkendlik lause'], 'full'),
      B.wordorder('c1_098_d_order', 'Pane lause kokku.', 'Pane lause kokku õiges sõnajärjes.', ['Eile õhtul läksin ma pärast pikka tööpäeva sõpradega kinno.', 'Järgmisel nädalal helistan ma sulle kindlasti ja räägime kõik läbi.', 'Ma tean juba ammu, et ta tuleb homme meie juurde külla.', 'Pärast koosolekut aitas kolleeg mind aruande lõpetamisel väga palju.', 'Kas sa tead, millal uus raamatukogu lõpuks külastajatele avatakse?', 'Sel suvel kavatseme me terve perega sõita kolmeks nädalaks Lõuna-Eestisse.']),
      B.transformation('c1_098_d_trans', 'Diagnoosi ja paranda.', 'Paranda lause ja nimeta veatüüp.', [['Ma helistan sind homme.', 'rektsioon', 'Ma helistan sulle homme pärast tööd, et arutada uut projekti.'], ['Eile ma läksin poodi.', 'sõnajärg', 'Eile läksin ma pärast tööd poodi, et osta õhtusöögiks köögivilju.'], ['Meil on kolm suured toad.', 'ühildumine', 'Meie uues korteris on kolm suurt ja valgusküllast tuba.'], ['Ma ei ostnud raamatu.', 'vormivalik', 'Ma ei ostnud seda raamatut, sest see oli raamatupoes liiga kallis.'], ['Ma räägin telefoni emaga.', 'interferents', 'Ma räägin igal õhtul oma emaga telefonis, sest ta elab teises linnas.'], ['See sõltub ilma.', 'rektsioon', 'Kas me homme matkale läheme, sõltub täielikult ilmast.']]),
      B.speaking('c1_098_d_say', 'Ettekanne: tüüpvead ametlikus kirjas.', 'Valmistu 3 minutit ja räägi 2 minutit kolleegidele, kes kirjutavad klientidele: millised keelevead muudavad ametliku kirja ebaselgeks või ebaviisakaks? Too kolm veatüüpi koos parandusega.', ['Pöördumine ja teema.', 'Kolm veatüüpi.', 'Iga vea parandus.', 'Lühike kokkuvõte.'], [120, 180], ['interferents', 'rektsioon', 'ühildumine', 'sõnajärg']),
      B.letter('c1_098_d_letter', 'Vigade päevik (220–260 sõna).', 'Koosta oma vigade päeviku algus: kirjuta vähemalt kaheksa viga, mida oled teinud (või mida õppijad tavaliselt teevad), igaühe juurde veatüüp, õige vorm ja lühike selgitus, miks viga tekib. Lõpeta plaaniga, kuidas neid vältida.', 'Minu vigade päevik', '', [220, 260]),
      B.selfcheck('c1_098_d_self', ['Ma tean kuut veatüüpi.', 'Ma diagnoosin vea tüübi.', 'Ma parandan ja põhjendan.', 'Ma alustasin vigade päevikut.'], 'Vigade diagnostik'),
    ],
    practice: [
      B.tip('c1_098_p_how', 'Üks veatüüp korraga', 'Oma teksti kontrollides ära otsi kõiki vigu korraga. Loe tekst läbi esmalt ainult ühildumise pilguga, siis rektsiooni, siis sõnajärje ja lõpuks objekti käände pilguga. Iga leitud vea juures küsi: mis tüüpi viga see on ja miks ma selle tegin? Nii õpid oma vigadest, mitte ainult ei paranda neid.', 'full'),
      B.choice('c1_098_p_choice', 'Milline lause on õige?', 'Vali grammatiliselt õige ja loomulik lause.', [
        ['Milline lause kasutab omadussõna uhke õiget rektsiooni, kui räägitakse meeskonna saavutusest?', 'Meeskond on uhke oma uue toote üle.', 'Meeskond on uhke oma uue tootega.', 'Meeskond on uhke oma uuest tootest.', 'Meeskond on uhke oma uue toote pärast.'],
        ['Milline lause kasutab tegusõna põhinema õigesti, kui räägitakse otsuse alustest?', 'Otsus põhineb värsketel andmetel.', 'Otsus põhineb värskete andmete peale.', 'Otsus põhineb värsketest andmetest.', 'Otsus põhineb värskeid andmeid.'],
        ['Milline lause kasutab pruukima-tarindit õigesti, kui ütled kolleegile, et tulemine pole kohustuslik?', 'Sa ei pruugi homme kontorisse tulla.', 'Sa ei pruugi homme kontorisse tulema.', 'Sa ei pruugi homme kontorisse tulles.', 'Sa ei pruugi homme kontorisse tulekut.'],
        ['Milline lause kasutab juhtuma-tarindit õigesti, kui kohtusid kellegagi täiesti juhuslikult?', 'Juhtusin koosolekul nägema vana tuttavat.', 'Juhtusin koosolekul näha vana tuttavat.', 'Juhtusin koosolekul nähes vana tuttavat.', 'Juhtusin koosolekul nägemas vana tuttavat.'],
        ['Millises lauses on des-lauselühend õigesti kasutatud, nii et tegija on mõlemas osas sama?', 'Aruannet lugedes märkasin mitu viga.', 'Aruannet lugedes torkas mulle silma mitu viga.', 'Aruannet lugedes oli selles mitu viga.', 'Aruannet lugedes leiti minu poolt mitu viga.'],
        ['Milline lause kasutab eitavas lauses õiget objekti käänet, kui töö jäi tähtajaks tegemata?', 'Me ei jõudnud aruannet tähtajaks valmis kirjutada.', 'Me ei jõudnud aruanne tähtajaks valmis kirjutada.', 'Me ei jõudnud aruande tähtajaks valmis kirjutada.', 'Me ei jõudnud aruandega tähtajaks valmis kirjutada.'],
      ], 'full'),
      B.errorfix('c1_098_p_fix', 'C1 tüüpvead.', 'Igas lauses on üks C1 tasemel tüüpviga. Kirjuta lause õigesti.', [['Aruannet hoolikalt lugedes torkas mulle silma mitu tõsist arvutusviga.', 'Aruannet hoolikalt lugedes märkasin mitu tõsist arvutusviga.; Aruannet hoolikalt lugedes märkasin ma mitu tõsist arvutusviga.'], ['Valla uus liikluskava põhineb eelmisel aastal tehtud uuringust.', 'Valla uus liikluskava põhineb eelmisel aastal tehtud uuringul.'], ['Kogu ettevõte on väga uhke oma noorte töötajatega, kes võitsid auhinna.', 'Kogu ettevõte on väga uhke oma noorte töötajate üle, kes võitsid auhinna.'], ['Kui sul on palju tööd, ei pruugi sa seda aruannet täna lõpetama.', 'Kui sul on palju tööd, ei pruugi sa seda aruannet täna lõpetada.'], ['Meie vana printer läks eile pärast kümmet aastat lõpuks katkiseks.', 'Meie vana printer läks eile pärast kümmet aastat lõpuks katki.'], ['Juhataja esines konverentsil kogu meie ettevõtte nimest.', 'Juhataja esines konverentsil kogu meie ettevõtte nimel.']]),
      B.gaps('c1_098_p_gaps', 'Harvem rektsioon ja vorm.', 'Kirjuta sulgudes oleva sõna õige vorm.', ['Kogu meeskond on õigusega uhke saavutatud [tulemuse] (tulemus) üle, sest projekt valmis enne tähtaega.', 'Valla uus arengukava põhineb kahe aasta jooksul kogutud [andmetel] (andmed) ja elanike küsitlusel.', 'Direktor tänas kõiki töötajaid ja esines lõpuks kogu [meeskonna] (meeskond) nimel.', 'Pärast pikka arutelu loobus ettevõte lõpuks kallist [plaanist] (plaan) avada kolmas esindus.', 'Meie kool osales sel aastal esimest korda rahvusvahelises [projektis] (projekt).', 'Uus tööandja ei pruugi teie varasemat [kogemust] (kogemus) kohe tunnustada.']),
      B.speaking('c1_098_p_say', 'Vigade jaht.', 'Valmistu 3 minutit ja räägi 2 minutit ühel tööteemal (nt eelmise nädala tähtsaim koosolek). Partner kuulab ja märgib iga vea koos tüübiga. Seejärel arutage koos, millised vead korduvad ja miks.', ['Vaba jutt.', 'Partneri märkmed.', 'Korduvad vead.', 'Miks need tekivad?'], [120, 180]),
      B.rolecards('c1_098_p_tutor', 'Õppija ja juhendaja.', 'Rääkige 5 minutit. Õppija on teinud tekstis vigu ja juhendaja aitab neid diagnoosida.',
        'Oled juhendaja. Ära paranda vigu kohe ise, vaid küsi: „Mis tüüpi viga see võiks olla?” ja „Mis käänet see tegusõna nõuab?” Aita õppijal ise jõuda õige vormi ja põhjenduseni.', 'Oled õppija. Sinu tekstis on laused „Ma helistan sind”, „Eile ma läksin” ja „kolm suured maja”. Püüa koos juhendajaga leida vea tüüp ja põhjus.',
        ['Mis tüüpi viga see võiks olla?', 'Mis käänet see nõuab?', 'Õige! Ja miks?'], ['Ma arvan, et see on…', 'Vene keeles on see…', 'Ahaa, siis peaks olema…']),
      B.letter('c1_098_p_letter', 'Parandatud tekst (220–260 sõna).', 'Kirjuta lühike tekst oma viimase aasta keeleõppest. Kontrolli seda seejärel nelja pilguga (ühildumine, rektsioon, sõnajärg, objekt) ja kirjuta lõppu lühike nimekiri leitud ja parandatud vigadest koos tüüpidega.', 'Pealkiri:', '', [220, 260]),
      B.selfcheck('c1_098_p_self', ['Ma valin grammatiliselt õige lause.', 'Ma parandan C1 tüüpvigu (rektsioon, lauselühend, pruukima).', 'Ma diagnoosisin vigu koos partneriga.', 'Ma kontrollisin oma teksti nelja pilguga.'], 'Täpne keelekasutaja'),
    ],
    transfer: [
      B.text('c1_098_t_situation', 'Uus olukord', 'Sinu kolleeg, kes õpib eesti keelt B2 tasemel, kirjutas kliendile e-kirja ja palus sul selle enne saatmist üle vaadata. Kirjas on mitu tüüpilist viga: rektsioon, ühildumine, sõnajärg ja objekti kääne. Kolleeg ei taha, et sa lihtsalt parandaksid, vaid soovib aru saada, miks need vead tekivad.'),
      B.text('c1_098_t_draft', 'Kolleegi kiri (katkend)', '„Tere! Eile me saime teie kirja. Ma helistan teid homme. Meil on kolm uued pakkumised teile. Hind sõltub koguse. Ma ei saanud teie tellimus veel kätte. Kui te huvitate meie tootega, palun kirjutage.”'),
      B.table('c1_098_t_table', 'Vigade diagnoos.', 'Leia vähemalt kuus viga, nimeta tüüp ja kirjuta parandus.', 'algne, veatüüp, parandus', ['Eile me saime… | | ', 'helistan teid | | ', 'kolm uued pakkumised | | ', 'sõltub koguse | | ', 'ei saanud teie tellimus | | ', 'huvitate meie tootega | | ']),
      B.letter('c1_098_t_letter', 'Parandatud kiri ja selgitus (220–260 sõna).', 'Kirjuta kolleegi kiri ümber korrektseks ja seejärel lühike selgitus kolleegile: millised veatüübid kirjas esinesid, miks need tõenäoliselt tekkisid ja kuidas neid edaspidi vältida.', 'Parandatud kiri / Selgitus', '', [220, 260]),
      B.wordorder('c1_098_t_order', 'Selgitus kolleegile.', 'Pane kokku laused, millega selgitad kolleegile oma parandusi.', ['Kui lause algab sõnaga eile, peab tegusõna tulema kohe selle järel, seega eile saime me.', 'Tegusõna helistama nõuab alaleütlevat käänet, seega on õige öelda helistan teile.', 'Arvsõna kolm järel kasutatakse ainsuse osastavat, seega kolm uut pakkumist.', 'Tegusõna sõltuma nõuab seestütlevat käänet, seega hind sõltub kogusest.', 'Eitavas lauses on objekt alati osastavas, seega ma ei saanud teie tellimust.', 'Soovitan pidada vigade päevikut, et näha, millised vead sul kõige sagedamini korduvad.']),
      B.rolecards('c1_098_t_explain', 'Vestlus kolleegiga.', 'Rääkige 5 minutit. Kolleeg tahab mõista oma vigade põhjusi.',
        'Selgita kolleegile taktitundeliselt iga veatüübi põhjust. Too näiteid ja paku konkreetne strateegia (vigade päevik, sõnaveeb, üks veatüüp korraga).', 'Oled kolleeg. Küsi: „Miks ma ütlen alati helistan teid?”, „Kuidas ma saan neid reegleid meelde jätta?”, „Kas emakeelsed ka eksivad?” Lõpuks palu üht konkreetset soovitust.',
        ['See viga tuleb tõenäoliselt…', 'Hea strateegia on…', 'Ka emakeelsed eksivad, kuid…'], ['Miks ma alati nii ütlen?', 'Kuidas meelde jätta?', 'Mis on üks soovitus?']),
      B.speaking('c1_098_t_say', 'Ettekanne ja küsimused.', 'Valmistu 3 minutit ja räägi 2 minutit: kui oluline on keeletäpsus tööelus? Kas väike viga kirjas mõjutab seda, kuidas sind tajutakse? Kus on piir täpsuse ja suhtluse sujuvuse vahel? Lõpus vasta partneri 1–2 küsimusele.', ['Täpsuse tähtsus tööelus.', 'Kuidas vead mõjutavad muljet?', 'Täpsus ja sujuvus.', 'Mis on sinu järeldus?'], [120, 180]),
      B.selfcheck('c1_098_t_self', ['Ma diagnoosisin kolleegi vead.', 'Ma parandasin kirja ja selgitasin vigu.', 'Ma andsin kolleegile strateegia.', 'Ma arutlesin keeletäpsuse üle.'], 'Keeletäpsuse mentor'),
    ],
  },

  'est-c1-099': {
    title: 'C1 proovieksam 1',
    level: 'C1',
    canDo: 'Ma sooritan Harno C1 eksami vormis proovitöö kõigis neljas osaoskuses ajapiiri sees ja tean, kas jõuan lävendini (kokku 60 %, ükski osaoskus ei ole 0).',

    // Listening: T1 news (twice, 7), T2 radio talk (once, 6 + 4), T3 lecture (once, 10 main ideas)
    discover: [
      B.tip('c1_099_d_how', 'C1 proovieksam: kuulamine (45 minutit)', [
        'Kuulamises on kolm osa ja kokku 27 punkti.',
        'Osa 1: raadiouudised, kuulad kaks korda, 7 lühivastust (7 punkti).',
        'Osa 2: raadiovestlus, kuulad ühe korra, 6 lünka ja 4 valikküsimust (10 punkti).',
        'Osa 3: loeng, kuulad ühe korra ja teed märkmeid. Seejärel on sul 15 minutit, et kirjutada loengu 10 peamõtet (10 punkti).',
        'Õpetaja loeb tekstid ette. Küsimusi ei saa kuulamise ajal uuesti esitada.',
      ], 'full'),
      B.planning('c1_099_d_plan', 'Enne kuulamist (2 minutit).', 'Loe ülesanded läbi enne, kui õpetaja hakkab lugema.', [
        'Loe läbi kõigi kolme osa lüngad ja küsimused. Millistest teemadest tuleb juttu?',
        'Ennusta: millised arvud, kohad või seisukohad võiksid lünkadesse sobida?',
      ], 2),
      B.listening('c1_099_d_l1', 'Osa 1: uudised (7 punkti).', 'Kuula uudiseid kaks korda. Kirjuta lünka 1–3 sõna.', [
        'Kell on kaheksa, kuulate uudiseid.',
        'Lõuna-Eesti piirkondlikud rongid hakkavad alates esimesest detsembrist sõitma uue sõiduplaani järgi. Tartu ja Valga vahel lisandub tööpäeviti kaks väljumist, mistõttu ootevahe lüheneb tipptunnil poole tunnini. Seevastu nädalavahetusel jääb hilisõhtune rong ära, sest sõitjaid on selles olnud keskmiselt alla kümne. Raudteefirma sõnul on muudatus tingitud sellest, et piirkonda on viimastel aastatel ehitatud mitu uut elamurajooni. Uus sõiduplaan on reisijatele kättesaadav juba järgmisest nädalast.',
        'Ilmateenistus on andnud kolmapäevaks ja neljapäevaks välja kuumahoiatuse. Sisemaal võib õhutemperatuur tõusta kolmekümne kahe kraadini. Päästjad soovitavad vältida keskpäeval päikese käes viibimist ning tuletavad meelde, et lapsi ja lemmikloomi ei tohi jätta suletud autosse isegi mõneks minutiks. Mitmes linnas on avatud jahedad ruumid, kuhu saab päeval tulla puhkama ja vett jooma. Kuumus peaks taanduma nädala lõpuks, kui saabub vihmane ja jahedam õhk.',
        'Lääneranna haigla läheb järgmisest kuust üle uuele e-registratuurile. Eriarsti vastuvõtule saab end edaspidi registreerida ööpäev läbi, kuid telefoniliin jääb alles neile, kellel puudub ligipääs arvutile. Haigla loodab, et telefonijärjekord lüheneb vähemalt kolmandiku võrra. Muudatuse põhjus on lihtne: viimasel aastal pidi patsient registratuuri helistades ootama keskmiselt üle kahekümne minuti. Perearsti saatekirja nõue jääb endiseks.',
        'Vesilinna kunstimuuseum on igal kuu viimasel neljapäeval kella kuuest üheksani kõigile tasuta avatud. Muuseumi juhataja sõnul tahetakse nii jõuda inimesteni, kes päeval töötavad ega ole muuseumis aastaid käinud. Tasuta õhtutel toimuvad ka lühikesed ekskursioonid eesti ja inglise keeles. Esimene tasuta õhtu toimub juba sel neljapäeval ning siis avatakse ka uus fotonäitus. Eelregistreerimist ei ole vaja, kuid suuremaid rühmi palub muuseum oma tulekust ette teatada.',
        'Ja lõpetuseks tööturust. Värske statistika järgi oli septembri lõpus registreeritud töötuid ligi kolmkümmend kaks tuhat, mis on eelmise kuuga võrreldes neli protsenti vähem. Kõige rohkem on tööotsijaid vähenenud ehituses, samas kui infotehnoloogias on töökuulutusi jäänud märgatavalt vähemaks. Analüütikute hinnangul on ehitussektori elavnemine seotud eelkõige riiklike taristuprojektidega, infotehnoloogiaettevõtted on aga palkamisel muutunud ettevaatlikumaks.',
      ], [
        '1. Alates detsembrist lisandub Tartu ja Valga vahel tööpäeviti [kaks väljumist|kaks rongi|kaks].',
        '2. Uue sõiduplaani järgi lüheneb rongide ootevahe tipptunnil [poole tunnini|30 minutini|pool tundi].',
        '3. Hilisõhtune rong jääb nädalavahetusel ära, sest selles on olnud liiga vähe [sõitjaid|reisijaid].',
        '4. Kuumahoiatuse järgi võib õhutemperatuur sisemaal tõusta [32 kraadini|kolmekümne kahe kraadini|32 kraadi].',
        '5. Haigla telefoniliin jääb alles inimestele, kellel puudub ligipääs [arvutile|internetile].',
        '6. Kunstimuuseumi saab tasuta külastada igal kuu [viimasel neljapäeval|viimasel neljapäeva õhtul|neljapäeval].',
        '7. Viimase kuu jooksul on tööotsijaid kõige rohkem vähenenud [ehituses|ehitussektoris|ehitusvaldkonnas].',
      ]),
      B.listening('c1_099_d_l2', 'Osa 2: vestlus (6 punkti).', 'Kuula vestlust ühe korra. Kirjuta lünka 1–3 sõna.', [
        'Saatejuht: Tere õhtust! Saates „Avalik ruum” arutame täna, kas nutitelefonid tuleks koolipäeva ajaks keelata. Stuudios on Pae gümnaasiumi direktor Toomas Saar, kooli hoolekogu esimees Eve Kuusk ja hariduse uurija Marko Lind. Härra Saar, teie koolis kogutakse telefonid alates sügisest hommikul kasti. Miks?',
        'Saar: Noh, me märkasime, et vahetunnis valitses koridorides imelik vaikus. Kõik olid väga keskendunud, ainult mitte õppimisele, vaid ekraanile. Nii et otsustasime proovida, kas lapsed mäletavad veel, kuidas omavahel räägitakse.',
        'Saatejuht: Ja mäletavad?',
        'Saar: Mõned isegi liiga hästi, müratase on tublisti tõusnud. Aga ma ei kurda.',
        'Saatejuht: Proua Kuusk, kuidas vanemad otsuse vastu võtsid?',
        'Kuusk: Ma ütleksin, et vanemad ei ole põhimõtteliselt vastu. Keegi ei taha, et laps istuks kuus tundi telefonis. Küsimusi tekitab pigem see, kuidas ma oma lapsega ühendust saan, kui trenn jääb ära või midagi juhtub. Kooli sekretäri telefon ei ole ju ööpäevaringne infoliin.',
        'Saar: Kool hoidis lapsi ka ajal, mil mobiiltelefone polnudki. Tean, et see kõlab nagu vanainimese jutt, aga see on fakt.',
        'Kuusk: Muidugi, ja toona ei saatnud kool õpilastele tunniplaani muudatusi ka äpi kaudu. Kool ise eeldab, et õpilane on pidevalt kättesaadav.',
        'Saatejuht: Härra Saar, kas see pole vastuolu?',
        'Saar: Ütleme nii, et me töötame selle kallal. Infot saab nüüd ka klassijuhatajalt ja kooli kodulehelt. Kui see kõlab vanamoodsalt, siis jah, mõnikord on vanad lahendused üllatavalt töökindlad.',
        'Saatejuht: Härra Lind, mida ütlevad uuringud?',
        'Lind: Uuringud on kahjuks vähem üksmeelsed kui ajaleheartiklite pealkirjad. Mõnes riigis on õpitulemused pärast keeldu veidi paranenud, eriti nõrgemate õpilaste puhul. Teisalt on paljud uuringud lühiajalised ja ei saa välistada, et muutuse tõi hoopis koolikultuur laiemalt. Ma ei väida, et keeld ei tööta. Pigem seda, et ainult keelust ei piisa.',
        'Saatejuht: Mida te sellega mõtlete?',
        'Lind: Kui telefon lebab kastis, aga õpetaja annab ikka ülesandeid, mida saab lahendada ainult telefoni või arvutiga, on sõnum vastuoluline. Õpilased märkavad sellist ebajärjekindlust väga kiiresti. Ja kui keeld kehtib ainult õpilastele, aga õpetajad vaatavad vahetunnis ise telefoni, on mõju veel nõrgem.',
        'Saar: Selles on oma tõetera. Mõne aine puhul tuli meil tõesti tunnikava ümber teha ning kõik õpetajad polnud sellest just vaimustuses.',
        'Saatejuht: Kas keeld võiks olla vabatahtlik, näiteks klassi kokkulepe?',
        'Kuusk: See oleks minu meelest ausam ja noored õpiksid ise otsustama, millal telefoni tõesti vaja on. Gümnaasiumiõpilased on peaaegu täiskasvanud. Kui neile midagi lihtsalt peale suruda, leiavad nad kiiresti teise telefoni, mille kasti panna.',
        'Saar: Seda on juhtunud, jah. Kastis on nüüd märkimisväärselt palju vanu telefone, mis näivad olevat saabunud otse eelmisest kümnendist.',
        'Lind: Mis näitab, et noored oskavad süsteeme loovalt kasutada. Seda oskust võiks ehk tunnis paremini rakendada.',
        'Saatejuht: Kas jätkate keeluga ka järgmisel õppeaastal?',
        'Saar: Jätkame, aga arutame kevadel hoolekoguga, kas vanematel klassidel võiks olla rohkem vabadust. Ma ei ütle, et oleksin kõiges eksinud. Kuid võib-olla on mõistlik tasakaal tõepoolest parem kui täielik keeld.',
        'Saatejuht: Aitäh teile! See oli „Avalik ruum”.',
      ], [
        '1. Pae gümnaasiumis kogutakse õpilaste telefonid hommikul kokku ja pannakse [kasti].',
        '2. Direktori sõnul on pärast keelu kehtestamist vahetundides tõusnud [müratase|lärm].',
        '3. Vanemaid muretsema paneb eelkõige see, kuidas lapsega vajaduse korral [ühendust saada|ühendust võtta|ühendust].',
        '4. Hoolekogu esimehe sõnul saadab kool tunniplaani muudatusi õpilastele [äpi kaudu|äpiga|äpis].',
        '5. Uurija sõnul on keelust mõnes riigis olnud kõige rohkem kasu [nõrgematele õpilastele|nõrgematele].',
        '6. Direktor tunnistab, et mõne aine puhul tuli koolis ümber teha [tunnikava|tunnikavad].',
      ]),
      B.choice('c1_099_d_c2', 'Osa 2: vali õige vastus (4 punkti).', 'Vasta vestluse põhjal. Vali üks õige vastus.', [
        ['Mida annab direktor mõista, kui ta räägib koridorides valitsenud imelikust vaikusest?', 'Õpilased suhtlesid rohkem ekraani kui üksteisega.', 'Õpilased käitusid vahetundides eeskujulikult.', 'Koridorides oli liiga vähe järelevalvet.', 'Õpilased olid pärast tunde väga väsinud.'],
        ['Milline on hoolekogu esimehe hoiak telefonikeelu suhtes kogu vestluse vältel?', 'Ta toetab eesmärki, kuid kahtleb teostuses.', 'Ta on keelu vastu igas olukorras.', 'Ta pooldab keeldu tingimusteta.', 'Tal puudub selles küsimuses arvamus.'],
        ['Kuidas suhtub uurija sellesse, mida uuringud keelu mõju kohta seni näitavad?', 'Ta hoiatab liiga kiirete järelduste eest.', 'Ta peab keelu kasu täielikult tõestatuks.', 'Ta väidab, et keeld halvendab õppimist.', 'Ta peab kõiki uuringuid kasutuks.'],
        ['Kuidas muutub direktori seisukoht vestluse jooksul, kui kuulata kogu saadet tervikuna?', 'Ta on valmis keeldu osaliselt leevendama.', 'Ta loobub keelust juba järgmisel aastal.', 'Ta jääb kindlalt täieliku keelu juurde.', 'Ta jätab otsuse täielikult vanematele.'],
      ], 'full', 'g_read'),
      B.listening('c1_099_d_l3', 'Osa 3: loeng (märkmed).', 'Kuula loengut ühe korra ja tee märkmeid. Lüngad aitavad sul jälgida (punkte ei anta).', [
        'Head kuulajad! Tänases loengus räägin sellest, kuidas linnad kohanevad kuumalainetega, mis on ka meie kliimas muutunud sagedasemaks ja pikemaks. Kui veel kolmkümmend aastat tagasi oli Eestis üle kolmekümne kraadi sooja vaid paaril päeval suve jooksul, siis viimasel kümnendil on selliseid päevi mõnel aastal olnud üle kahekümne. Loeng koosneb neljast osast: kõigepealt selgitan probleemi olemust, seejärel tutvustan kolme tüüpi lahendusi ja lõpuks räägin sellest, keda kuumus kõige enam ohustab.',
        'Alustan linna soojussaare nähtusest. Asfalt, betoon ja tumedad katused neelavad päeval päikesesoojust ning annavad seda öösel tagasi. Seetõttu võib kesklinnas olla öösel kuni viis kraadi soojem kui linna ääres. Just soojad ööd on tervisele kõige ohtlikumad, sest keha ei saa puhata ega jahtuda.',
        'Esimene lahendus on rohekatused ja haljasseinad. Taimedega kaetud katus hoiab hoone ülemise korruse jahedamana ning peab kinni ka sademevett, mis vähendab paduvihmade ajal kanalisatsiooni koormust. Rohekatus on küll rajamisel kallim, ent selle eluiga on tavalise katuse omast pikem. Näiteks mõnes Põhjamaade linnas on uute lamekatuste haljastamine juba aastaid kohustuslik. Meie kliimas tuleb aga arvestada sellega, et taimed peavad taluma nii pakast kui ka pikka põuda.',
        'Teiseks varju loomine. Puud on linna kõige odavam kliimaseade: suure puu võra all võib maapind olla suvepäeval kuni viisteist kraadi jahedam kui lagedal platsil. Paraku istutatakse linnadesse sageli noori puid, mille võra annab varju alles paarikümne aasta pärast. Seepärast tasub vanu puid ehitustööde ajal hoolikalt kaitsta, selle asemel et need maha võtta ja hiljem asendada. Lisaks puudele aitavad varjualused, markiisid ja heledad pinnad, mis peegeldavad päikesekiirgust tagasi. Mõnes linnas on bussiootepaviljonide katused kaetud taimedega, et ootajad ei peaks kõrvetava päikese käes seisma.',
        'Kolmandaks tööaja muutmine. Uuringud näitavad, et kuumuses väheneb töötajate tootlikkus ja kasvab õnnetuste oht, eriti ehitusel ja põllumajanduses. Mitmes Lõuna-Euroopa linnas algavad välitööd kuumaperioodil juba kell kuus hommikul ning keskpäeval tehakse pikk paus. Ka meil võiksid ehitusettevõtted ja linna heakorratöötajad sellist graafikut kaaluda. See ei nõua suuri investeeringuid, vaid eelkõige paindlikku juhtimist ja kokkulepet töötajatega.',
        'Neljandaks, ja minu meelest kõige olulisem: haavatavad rühmad. Kuumus ohustab eelkõige üksi elavaid eakaid, kroonilisi haigeid ja väikelapsi. Pariisis loodi pärast 2003. aasta kuumalainet register, kuhu üksi elavad eakad saavad end vabatahtlikult kanda. Kuumahoiatuse ajal helistavad sotsiaaltöötajad neile iga päev. Selline süsteem on odav, kuid nõuab head koostööd omavalitsuse, perearstide ja vabatahtlike vahel. Samuti tuleks hooldekodudes ja lasteaedades varakult läbi mõelda, kuidas ruume jahedana hoida, sest kliimaseadme paigaldamine keset kuumalainet on tavaliselt hiline.',
        'Lõpetuseks tahan rõhutada, et kohanemine ei tähenda ainult tehnilisi lahendusi. Linnad, kus inimesed tunnevad oma naabreid, saavad kuumalainetest paremini üle, sest keegi märkab, kui eakas naaber pole mitu päeva uksest välja tulnud. Minu soovitus linnaplaneerijatele on seega lihtne: planeerige rohelust ja varju, kuid ärge unustage kogukonda. Kuumalained ei ole enam erand, vaid osa meie suvest, ja linnad, mis valmistuvad nendeks juba praegu, säästavad hiljem nii raha kui ka inimelusid.',
      ], [
        'Soojussaare tõttu võib kesklinnas olla öösel kuni [viis kraadi|5 kraadi] soojem kui linna ääres.',
        'Tervisele on kõige ohtlikumad just soojad [ööd], sest keha ei saa siis jahtuda.',
        'Rohekatus peab kinni ka [sademevett|vihmavett], mis vähendab paduvihmade ajal kanalisatsiooni koormust.',
        'Lektor nimetab puid linna kõige odavamaks [kliimaseadmeks|kliimaseadeks].',
        'Lõuna-Euroopas algavad välitööd kuumaperioodil juba kell [kuus|6] hommikul.',
        'Pariisis saavad üksi elavad eakad end vabatahtlikult kanda spetsiaalsesse [registrisse].',
      ]),
      B.categorize('c1_099_d_sort', 'Osa 3: fakt, hinnang või soovitus?', 'Mida lektor väljendab? Sorteeri loengu mõtted.', [
        ['Fakt', ['Asfalt neelab päeval soojust', 'Pariisis loodi eakate register', 'Lõunamaal algab välitöö kell kuus']],
        ['Hinnang', ['Haavatavate rühmade kaitse on kõige olulisem', 'Noorte puude istutamine on aeglane lahendus', 'Kogukond on sama tähtis kui tehnika']],
        ['Soovitus', ['Vanu puid tuleks ehitusel kaitsta', 'Ehitajad võiksid tööd varem alustada', 'Planeerijad ärgu unustagu kogukonda']],
      ]),
      B.table('c1_099_d_ideas', 'Osa 3: loengu 10 peamõtet (10 punkti).', 'Kirjuta iga peamõte 1–2 lausega. Õigekirja ei hinnata.', 'Nr, Peamõte', [
        '1 | ', '2 | ', '3 | ', '4 | ', '5 | ', '6 | ', '7 | ', '8 | ', '9 | ', '10 | ',
      ]),
      B.rubric('c1_099_d_score', 'Kuulamise punktid.', 'Loe punktid osade kaupa kokku. Peamõtteid hindab õpetaja sisu järgi.', [
        'Osa 1 (uudised): … / 7',
        'Osa 2 (lüngad 6 + valikud 4): … / 10',
        'Osa 3 (10 peamõtet): … / 10',
        'Kuulamine kokku: … / 27',
        '25 punkti skaalal: punktid / 27 × 25 = … / 25',
        'Lävend: kogu eksamil vähemalt 60 punkti 100-st ja kuulamine ei tohi olla 0 punkti.',
      ]),
      B.selfcheck('c1_099_d_self', [
        'Ma taban raadiouudistest täpse info ka siis, kui kuulen seda kaks korda kiires tempos.',
        'Ma mõistan vestluses kõnelejate varjatud hoiakuid, irooniat ja vastumeelset järeleandmist.',
        'Ma teen pikast loengust märkmeid ja eristan fakti, hinnangut ja soovitust.',
        'Ma sõnastan loengu peamõtted oma sõnadega 1–2 lausega.',
      ], 'Kuulamine tehtud'),
    ],

    // Reading: R1 article ↔ paragraphs (12), R2 sentence gaps (10), R3 info text (12); language part (12)
    practice: [
      B.tip('c1_099_p_how', 'C1 proovieksam: lugemine (60 minutit)', [
        'Lugemises on kolm osa ja kokku 34 punkti.',
        'Osa 1: artikkel neljas lõigus, 12 väidet tuleb siduda õige lõiguga (12 punkti, umbes 20 minutit).',
        'Osa 2: tekst kümne lausega lüngaga, üks lause jääb üle (10 punkti, umbes 20 minutit).',
        'Osa 3: teabetekst, 12 lühivastust 1–4 sõnaga; osaliselt õige vastus annab 0 punkti (12 punkti, umbes 20 minutit).',
        'Pärast lugemist tee keeleosa (12 punkti, eksamipunktidesse ei lähe).',
      ], 'full'),
      B.reading('c1_099_p_r1', 'Osa 1: artikkel.', 'Loe artiklit. Vasta küsimustele lühidalt oma sõnadega.', 'Kui riik kolib nutitelefoni', [
        '**A** Eestit tutvustatakse välismaal meelsasti kui riiki, kus asjaajamine on kolinud peaaegu täielikult internetti ja ametniku juurde tuleb minna vaid harva. Sellest räägitakse rahvusvahelistel konverentsidel uhkusega, ja mitte põhjuseta. Selles kuvandis on palju tõtt: tuludeklaratsiooni esitamine võtab paljudel vähem aega kui hommikukohvi joomine ning retsepti ei pea keegi enam paberil apteeki kandma. Ometi jääb eduloost sageli välja üks rühm, kelle jaoks iga uus e-teenus ei tähenda mugavust, vaid järjekordset takistust. Näidisandmete järgi ei kasuta umbes kolmandik üle seitsmekümne viie aasta vanustest inimestest internetti üldse ning paljud neist, kes seda teevad, piirduvad uudiste lugemise ja lastelastega peetavate videokõnedega. Nende jaoks on riik, mis kolib nutitelefoni, ühtäkki palju kaugemal kui varem. Seda paradoksi on kerge märkamata jätta, sest riigi edu mõõdetakse enamasti kasutajate arvu ja teenuste kiirusega. Need, kes e-teenusesse kunagi ei sisene, statistikasse aga lihtsalt ei jõua ega tee oma muredest ka häält.',
        '**B** Probleem ei seisne ainult tehnilistes oskustes. Vanemad inimesed õpivad uusi asju küll aeglasemalt, kuid paljud on omandanud internetipanga ja e-posti kasutamise täiesti iseseisvalt. Raskem on see, et e-teenused muutuvad pidevalt: kui eakas on lõpuks selgeks saanud, millisele nupule vajutada, on liidest vahepeal uuendatud ja nupp kolinud teise kohta. Kogenud kasutajale on see väike tüütus, eakale aga täiesti uus ülesanne. Sageli ei aita ka kasutusjuhend, sest see on kirjutatud inimesele, kes teab juba ette, mida tähendavad sellised sõnad nagu „autentimine” või „volitus”. Paljud kardavad sedagi, et vale nupu vajutamine toob kaasa trahvi või kustutab olulise taotluse. Lisaks eeldavad paljud teenused, et inimesel on olemas kehtiv digitaalne isikutunnistus, nutitelefon ja PIN-koodid meeles. Kui mõni neist puudub, jääb ka kõige lihtsam toiming pooleli. Uuringud näitavad, et pärast ebaõnnestunud katset ei proovi paljud eakad enam uuesti, vaid paluvad abi lähedastelt või loobuvad teenusest hoopis. Nii jääb kasutamata ka teenus, millele neil oleks täielik õigus, näiteks toetus või soodustus.',
        '**C** Riigiasutused vastavad sellistele muredele tavaliselt, et füüsilised teeninduspunktid on endiselt avatud. Tõsi, kuid nende arv on viimase kümne aasta jooksul märgatavalt vähenenud ning maapiirkonnas võib lähim büroo asuda viiekümne kilomeetri kaugusel, kuhu bussiga sõites kulub terve päev. Telefoni teel asju ajades tuleb aga sageli kuulata pikka automaatvastust, mis soovitab lõpuks pöörduda veebilehele. Ka ametnikud ise tunnistavad mitteametlikult, et järjekorrad teeninduspunktides on lühenenud eelkõige seetõttu, et inimesed on loobunud kohale tulemast. Ühe maakonna sotsiaaltöötaja sõnul helistavad eakad talle sageli mitte abi saamiseks, vaid selleks, et kuulda elavat häält. Nii kujuneb olukord, kus paberil on kõik võrdselt teenindatud, tegelikkuses aga sõltub teenuse kättesaadavus sellest, kas inimese lapsel või naabril juhtub olema vaba aega. Seda nimetatakse ilusasti lähedaste toeks, kuigi tegelikult on osa avalikust teenusest lihtsalt pere õlgadele lükatud. Riik justkui eeldab, et igal eakal on keegi, kes tal käest kinni hoiab.',
        '**D** Lahendused ei pea olema kallid. Mitmes omavalitsuses töötavad raamatukogudes digiabilised, kes aitavad eakatel taotlusi täita ja selgitavad, mida üks või teine ametlik teade tähendab. Nende juurde tullakse sageli ka lihtsalt nõu küsima, mis näitab, kui suur on vajadus isikliku abi järele. Kasulik oleks ka nõue, et iga uut e-teenust testitaks vanemate kasutajatega enne selle kasutuselevõttu, mitte alles pärast seda. Mõned riigid on läinud veel kaugemale ja sätestanud seadusega, et iga avalikku teenust peab saama kasutada ka paberil või telefoni teel, ilma et inimene peaks seda eraldi põhjendama. See võib tunduda vanamoodne, kuid tagab, et tehnoloogia jääb inimese teenriks. Kõige olulisem on aga põhimõte, et digitaalne kanal peaks olema eelistatud, mitte ainus võimalus. Riik, kes uhkustab oma digieduga, võiks ju mõõta edu ka selle järgi, kui hästi tuleb ta toime nendega, kes ei tunne end digimaailmas koduselt. Lõppude lõpuks ei ole digiriik eesmärk omaette, vaid vahend, mis peaks teenima kõiki kodanikke.',
      ].join('\n\n'), [
        ['Miks on eakatel e-teenuseid raske kasutada ka siis, kui nad on need kord selgeks õppinud?', 'liides muutub pidevalt|teenused muutuvad pidevalt|nupp kolib teise kohta|liidest uuendatakse'],
        ['Kuidas suhtub autor sellesse, et eakaid aitavad nende lähedased?', 'kriitiliselt|irooniliselt|skeptiliselt|peab seda riigi kohustuse veeretamiseks'],
        ['Miks ei lahenda teeninduspunktide olemasolu autori arvates probleemi?', 'neid on vähe|need on kaugel|neid on vähe ja need on kaugel'],
      ]),
      B.table('c1_099_p_r1t', 'Osa 1: väide ja lõik (12 punkti).', 'Millises lõigus (A–D) see mõte on? Kirjuta lõigu täht.', 'Väide, Lõik', [
        '1. Uut e-teenust tuleks proovida eakate inimestega juba enne seda, kui see kõigile avatakse. | [D]',
        '2. Osa vanemaealistest ei ole veebiga oma igapäevaelus mitte mingil moel seotud. | [A]',
        '3. Pärast esimest nurjunud katset jäetakse sageli asi teiste hooleks või loobutakse üldse. | [B]',
        '4. See, kas eakas saab abi, oleneb sageli juhusest ja tuttavate vabast ajast. | [C]',
        '5. Riigi mainet kujundatakse teistes riikides eelkõige tehnoloogilise eduga. | [A]',
        '6. Kohti, kus saab ametnikuga silmast silma suhelda, on aastatega jäänud märgatavalt vähemaks. | [C]',
        '7. Eakate takistused ei tulene ainult sellest, et nad ei oska arvutit kasutada. | [B]',
        '8. Mõnes kohas saavad vanemad inimesed abi raamatukogus töötavatelt nõustajatelt. | [D]',
        '9. Osa riigi kohustustest kantakse vaikimisi üle eakate pereliikmetele. | [C]',
        '10. Isegi lihtne toiming võib nõuda korraga mitut seadet ja turvakoodi. | [B]',
        '11. Digiriigi edu peaks näitama ka see, kuidas teenindatakse vähem osavaid kasutajaid. | [D]',
        '12. Mõni riiklik toiming võtab tänapäeval vähem aega kui tavaline hommikune harjumus. | [A]',
      ], 'g_read'),
      B.choice('c1_099_p_r1c', 'Osa 1: autori hoiak (6 punkti, lisaülesanne).', 'Mida autor mõtleb, kuigi ei ütle seda otse? Vali üks vastus.', [
        ['Mida tahab autor öelda, kui võrdleb tuludeklaratsiooni esitamist hommikukohvi joomisega?', 'Paljudele on e-teenused tõesti väga kiired.', 'Ametnikud joovad tööajal liiga palju kohvi.', 'Eestlased ei võta asjaajamist piisavalt tõsiselt.', 'Tuludeklaratsiooni täitmine on liiga keeruline.'],
        ['Milline on artikli üldine toon, kui arvestada kõiki nelja lõiku koos?', 'kriitiline, kuid lahendustele suunatud', 'vaimustunud ja tingimusteta kiitev', 'ükskõikne ja puhtalt informeeriv', 'vihane ja süüdistab kõiki osapooli'],
        ['Mida annab autor lõigus C mõista, kui kasutab sõna „ilusasti”?', 'Kena nimetus varjab tegelikku probleemi.', 'Lähedaste abi on alati parim lahendus.', 'Riik on leidnud probleemile hea nime.', 'Eakad on lähedaste abiga väga rahul.'],
        ['Kuidas hindab autor vanemate inimeste võimet uusi digioskusi omandada?', 'Paremaks, kui sageli arvatakse.', 'Kogu probleemi peamiseks põhjuseks.', 'Tähtsusetuks kogu arutelu jaoks.', 'Olematuks juba pärast pensioniiga.'],
        ['Mis on autori arvates riigiasutuste tavapärase vastuse peamine puudus?', 'See on formaalselt õige, kuid elukauge.', 'See põhineb vananenud ja ebatäpsel statistikal.', 'See on sõnastatud liiga ametlikus keeles.', 'See süüdistab eakaid nende vähestes oskustes.'],
        ['Mida peab autor artikli lõpu põhjal kõige olulisemaks põhimõtteks?', 'E-teenus olgu üks valik, mitte ainus tee.', 'Kõik teenused tuleb kiiresti veebi viia.', 'Igasse külla tuleb avada teeninduspunkt.', 'Eakad peavad läbima kohustusliku kursuse.'],
      ], 'full', 'g_read'),
      B.gaps('c1_099_p_r2', 'Osa 2: lausetega lüngad (10 punkti).', 'Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Toidu raiskamisest räägitakse sageli kui poodide ja restoranide probleemist. [Tegelikult tekib suurem osa toidujäätmetest hoopis kodudes]. Näidisandmete järgi viskab keskmine leibkond aastas ära ligikaudu kuuskümmend kilogrammi toitu inimese kohta, ja suure osa sellest oleks saanud veel süüa. Seega ei piisa sellest, kui vastutust nõutakse ainult kaupmeestelt.',
        'Kõige sagedamini satuvad prügikasti leib, köögiviljad, piimatooted ja eelmise päeva toidujäägid. [Sageli ei ole need tooted tegelikult riknenud]. Need on lihtsalt unustatud külmkapi tagumisse nurka või tunduvad paari päeva pärast vähem isuäratavad kui värskelt ostetuna. Leiva puhul on põhjus sageli see, et pakk on pere jaoks lihtsalt liiga suur.',
        'Üks peamisi põhjusi on planeerimatus, sest poodi minnakse ilma ostunimekirjata ja korvi satub rohkem, kui nädala jooksul ära süüa jõutakse. [Eriti kehtib see suurte soodustuste kohta]. Pakkumine „kolm ühe hinnaga” tundub mõistlik seni, kuni kaks pakki jäävad avamata ja nende säilivusaeg saab läbi.',
        'Segadust tekitavad ka pakendil olevad kuupäevad. Märge „kõlblik kuni” tähendab, et pärast seda kuupäeva ei ole toote söömine enam ohutu. [Märge „parim enne” tähendab aga midagi muud]. See näitab ainult seda, kui kaua säilitab toode oma parima maitse ja kvaliteedi, ning sageli võib seda süüa veel päevi hiljem.',
        'Paljud tarbijad ei tee neil märgetel vahet ja viskavad ettevaatusest ära ka täiesti söödava toidu. [Teadlikkuse tõstmine võiks seega raiskamist märgatavalt vähendada]. Mitme riigi kampaaniad on näidanud, et juba lihtne selgitus pakendil muudab ostjate käitumist rohkem kui keerulised infomaterjalid. Paljudes poodides müüakse nüüd soodsamalt tooteid, mille parim-enne-kuupäev on lähenemas.',
        'Oma osa on ka portsjonite suurusel, sest pered, kes on harjunud toitu igaks juhuks rohkem valmistama, jäävad sageli ülejääkidega hätta. [Järgmisel päeval ei taha keegi sama rooga uuesti süüa]. Nii seisab pott külmkapis seni, kuni selle sisu tuleb lõpuks ära visata. Lahendus oleks valmistada väiksemaid koguseid või muuta ülejäägid uueks roaks.',
        'Lahendusi ei pea otsima kaugelt. Enne poodi minekut tasub külmkapp üle vaadata ja koostada nimekiri ainult selle põhjal, mis tõesti puudub. [Toidu sügavkülmutamine on samuti lihtne võimalus]. Leiva, puuviljad ja isegi valmistoidu saab sügavkülma panna juba enne, kui need hakkavad riknema. Mõnes peres on külmkapis eraldi riiul toodetele, mis tuleb kõige kiiremini ära süüa.',
        'Kasulik on ka toidujäätmete üleskirjutamine: mõned pered on proovinud nädala jooksul märkida üles kõik, mis prügikasti läheb. [Tulemus üllatab enamasti ka kõige säästlikumaid]. Kui näha mustvalgel, et iga nädal visatakse ära pool leiba, on harjumust oluliselt lihtsam muuta. Mõne nädala pärast on paljud pered oma toidujäätmeid vähendanud peaaegu poole võrra.',
        'Toidu raiskamine ei ole ainult rahaküsimus, sest iga äravisatud toidukoguse tootmiseks on kulunud vett, energiat ja inimeste tööd. [Lisaks tekitavad prügilasse jõudnud toidujäätmed kasvuhoonegaase]. Seetõttu käsitletakse toidu raiskamise vähendamist üha sagedamini ka kliimapoliitika osana. Näidisandmete järgi moodustab toidu raiskamine märkimisväärse osa kodumajapidamiste heitkogustest.',
        'Ükski üksikmeede ei lahenda probleemi üleöö ning seadusemuudatused ja poodide kokkulepped võtavad aega. [Kodus tehtud väikesed muudatused annavad siiski kiiresti tulemust]. Selleks ei pea kedagi ootama, sest piisab ostunimekirjast, pilgust külmkappi ja natukesest järjekindlusest.',
      ], [
        'Tegelikult tekib suurem osa toidujäätmetest hoopis kodudes',
        'Sageli ei ole need tooted tegelikult riknenud',
        'Eriti kehtib see suurte soodustuste kohta',
        'Märge „parim enne” tähendab aga midagi muud',
        'Teadlikkuse tõstmine võiks seega raiskamist märgatavalt vähendada',
        'Järgmisel päeval ei taha keegi sama rooga uuesti süüa',
        'Toidu sügavkülmutamine on samuti lihtne võimalus',
        'Tulemus üllatab enamasti ka kõige säästlikumaid',
        'Lisaks tekitavad prügilasse jõudnud toidujäätmed kasvuhoonegaase',
        'Kodus tehtud väikesed muudatused annavad siiski kiiresti tulemust',
        'Toidupoed on viimastel aastatel oma hindu märgatavalt tõstnud',
      ], 'full', 'g_read'),
      B.reading('c1_099_p_r3', 'Osa 3: teabetekst.', 'Loe teksti ja vasta 1–4 sõnaga.', 'Vesilinna Keskraamatukogu e-teenuste kasutustingimused', [
        '1. Üldsätted',
        'E-teenuseid saavad kasutada kõik raamatukogu registreeritud lugejad, kes on vähemalt 14-aastased. Lugejaks registreerumine on tasuta ja seda saab teha nii raamatukogus kui ka veebis. Ühel inimesel võib olla ainult üks lugejakonto. Nooremad lugejad võivad e-teenuseid kasutada vanema või eestkostja nõusolekul, mis tuleb esitada raamatukogus kohapeal. E-kontosse sisenetakse ID-kaardi, mobiil-ID või Smart-ID abil; parooliga sisenemise võimalus lõpeb 1. jaanuaril.',
        '2. E-raamatud',
        'E-raamatuid saab lugeda raamatukogu rakenduses nii telefonis, tahvelarvutis kui ka arvutis, kuid neid ei saa kopeerida ega printida. Korraga võib laenutada kuni viis e-raamatut. Laenutusaeg on 21 päeva, mille möödudes raamat kaob lugeja seadmest automaatselt, mistõttu e-raamatut ei ole vaja tagastada. Laenutust saab ühe korra pikendada 14 päeva võrra, kui teosele ei ole järjekorda. Populaarsete teoste puhul saab end järjekorda panna. Kui raamat vabaneb, saadetakse lugejale e-kiri ning raamat tuleb laenutada 48 tunni jooksul, vastasel juhul liigub see järjekorras järgmisele soovijale. Audioraamatute puhul kehtivad samad tingimused. Ühe kuu jooksul võib laenutada kokku kuni kümme e-raamatut.',
        '3. Ruumide broneerimine',
        'Rühmatöö- ja koosolekuruume saab broneerida e-konto kaudu kuni neli nädalat ette. Üks broneering võib kesta kuni kolm tundi ning ühel lugejal võib korraga olla kaks kehtivat broneeringut. Ruumide kasutamine on tasuta, välja arvatud suur saal, mille tunnihind on 15 eurot. Ruumides on olemas projektor ja tahvel, kuid toitu ei tohi ruumidesse kaasa võtta. Broneeringut kinnitab e-kiri, mille lugeja peab vajaduse korral töötajale esitama. Broneeringu saab tasuta tühistada kuni 24 tundi enne selle algust. Kui lugeja ei tühista broneeringut õigel ajal ega tule kohale, peatatakse tema broneerimisõigus üheks kuuks.',
        '4. Viivised ja tasud',
        'Paberraamatu hilinenud tagastamise eest arvestatakse viivist 10 senti päevas iga teaviku kohta, kuid ühe teaviku kohta mitte rohkem kui 5 eurot. Viivisest teavitatakse lugejat e-kirjaga kolm päeva pärast tähtaja möödumist. Kui lugeja võlg ületab 10 eurot, peatatakse ajutiselt tema õigus laenutada nii paber- kui ka e-raamatuid. Viivise saab tasuda e-kontos pangalingi kaudu või raamatukogus kaardiga; sularaha raamatukogu vastu ei võta. Kaotatud või rikutud teaviku eest tuleb hüvitada selle soetusmaksumus. Alla 18-aastastele lugejatele viivist ei arvestata.',
        '5. Konto ja isikuandmed',
        'Lugeja vastutab oma konto kasutamise eest ega tohi anda oma sisenemisvahendeid teistele isikutele. Kui lugeja ei ole kolme aasta jooksul ühtegi teenust kasutanud, kustutatakse tema konto ja isikuandmed automaatselt, välja arvatud juhul, kui tal on tasumata võlgnevusi. Oma laenutusajaloo võib lugeja e-kontos igal ajal ise kustutada. Raamatukogu ei edasta lugejate isikuandmeid kolmandatele isikutele, välja arvatud seadusest tulenevatel juhtudel.',
        '6. Tingimuste muutmine',
        'Raamatukogul on õigus tingimusi muuta, teatades sellest lugejatele e-posti teel vähemalt 30 päeva ette.',
        '7. Kontakt',
        'Küsimuste korral kirjutage aadressil e-abi@vesilinna-raamatukogu.ee või helistage tööpäeviti kella 10–18. Kirjadele vastame hiljemalt kahe tööpäeva jooksul.',
      ], [
        ['Mis vanusest alates võib lugeja e-teenuseid ilma vanema nõusolekuta kasutada?', '14|14-aastaselt|neljateistaastaselt|14 aastast'],
        ['Mitu e-raamatut võib üks lugeja korraga laenutada?', 'viis|5|kuni viis'],
        ['Kui kaua võib üht e-raamatut kõige kauem kasutada, kui sellele järjekorda ei ole?', '35 päeva|35'],
        ['Miks ei pea lugeja e-raamatut tagastama?', 'kaob automaatselt|kaob ise seadmest|see kaob ise'],
        ['Mis juhtub vabanenud raamatuga, kui lugeja ei laenuta seda 48 tunni jooksul?', 'läheb järgmisele soovijale|liigub järgmisele|järgmine saab selle'],
        ['Mitu tundi võib üks lugeja korraga kõige rohkem ruume broneerida?', 'kuus tundi|6 tundi|6'],
        ['Kui palju maksab suure saali kasutamine kahe tunni jooksul?', '30 eurot|30'],
        ['Mis on tagajärg, kui lugeja broneeringut ei tühista ega tule kohale?', 'kuu broneerimiskeeld|ühe kuu broneerimiskeeld|broneerimisõigus peatatakse kuuks'],
        ['Kui suur võib olla ühe paberraamatu viivis kõige rohkem?', '5 eurot|viis eurot'],
        ['Mitme päeva pärast jõuab ühe raamatu viivis oma ülempiirini?', '50 päeva|50'],
        ['Kuidas ei saa raamatukogus viivist tasuda?', 'sularahas|sularahaga'],
        ['Mille korral ei kustutata kolm aastat kasutamata kontot?', 'tasumata võla korral|kui on võlg|võlgnevuse korral'],
      ]),
      B.transformation('c1_099_p_lang1', 'Keeleosa 1: ütle teisiti.', 'Kirjuta lause ümber nii, nagu juhend nõuab. Sisu ei tohi muutuda.', [
        ['Ta lahkus koosolekult ja ei öelnud kellelegi sõnagi.', 'Kasuta mata-lauselühendit.', 'Ta lahkus koosolekult kellelegi sõnagi ütlemata.'],
        ['Aruanne, mis avaldati eelmisel nädalal, tekitas ministeeriumis palju vaidlusi.', 'Asenda kõrvallause laiendiga kesksõnaga (-tud).', 'Eelmisel nädalal avaldatud aruanne tekitas ministeeriumis palju vaidlusi.'],
        ['Kui teenuseid digitaliseeritakse, peab arvestama eakate kasutajate vajadustega.', 'Alusta sõnaga „Teenuste” ja kasuta mine-tuletist.', 'Teenuste digitaliseerimisel peab arvestama eakate kasutajate vajadustega.; Teenuste digitaliseerimise puhul peab arvestama eakate kasutajate vajadustega.'],
        ['Teil ei ole vaja selle pärast muretseda, sest tähtaega pikendati.', 'Kasuta verbi „pruukima”.', 'Te ei pruugi selle pärast muretseda, sest tähtaega pikendati.'],
        ['Ma nägin täiesti juhuslikult, kuidas ta olulised paberid ära viskas.', 'Kasuta verbi „juhtuma” ja ma-tegevusnime.', 'Ma juhtusin nägema, kuidas ta olulised paberid ära viskas.'],
        ['Pärast elektrikatkestust ei liikunud lift enam ja inimesed jäid sisse.', 'Kasuta väljendit „seisma jääma” (lihtminevik).', 'Pärast elektrikatkestust jäi lift seisma ja inimesed jäid sisse.'],
      ]),
      B.errorfix('c1_099_p_lang2', 'Keeleosa 2: paranda viga.', 'Igas lauses on üks viga (rektsioon, sihitis või püsiühend). Kirjuta lause õigesti.', [
        ['Uus õppekava põhineb peamiselt rahvusvahelisi uuringuid ja õpetajate viimaste aastate kogemusi.', 'Uus õppekava põhineb peamiselt rahvusvahelistel uuringutel ja õpetajate viimaste aastate kogemustel.'],
        ['Juhataja kõneles eilsel konverentsil kogu meeskonna nime all ja tänas kõiki koostööpartnereid.', 'Juhataja kõneles eilsel konverentsil kogu meeskonna nimel ja tänas kõiki koostööpartnereid.'],
        ['Meie ettevõte osaleb sellele rahvusvahelisele projektile juba kolmandat aastat järjest.', 'Meie ettevõte osaleb selles rahvusvahelises projektis juba kolmandat aastat järjest.'],
        ['Linnavolikogu ei kinnitanud järgmise aasta eelarve veel lõplikult, sest arutelu venis pikaks.', 'Linnavolikogu ei kinnitanud järgmise aasta eelarvet veel lõplikult, sest arutelu venis pikaks.'],
        ['Ehitusfirma ehitas uut koolimaja tähtajaks valmis, kuigi kevadel oli töödega palju viivitusi.', 'Ehitusfirma ehitas uue koolimaja tähtajaks valmis, kuigi kevadel oli töödega palju viivitusi.'],
        ['Kahe ministeeriumi pikad läbirääkimised jooksid lõpuks liivale ja kokkulepet ei sõlmitud.', 'Kahe ministeeriumi pikad läbirääkimised jooksid lõpuks liiva ja kokkulepet ei sõlmitud.'],
      ]),
      B.speaking('c1_099_p_say', 'Lisaks: kokkuvõte loetust.', 'Võta osa 1 artikkel neutraalselt kokku: probleem, põhjused, lahendused. Ära lisa oma arvamust.', [
        'Millise probleemi artikkel tõstatab ja keda see puudutab?',
        'Millised põhjused toob autor välja?',
        'Milliseid lahendusi autor pakub?',
      ], [90, 120], ['Artiklis käsitletakse…', 'Autori sõnul…', 'Lisaks juhitakse tähelepanu sellele, et…', 'Lahendusena pakutakse…']),
      B.rubric('c1_099_p_score', 'Lugemise punktid.', 'Loe õiged vastused osade kaupa kokku. Osa 3 osaliselt õige vastus annab 0 punkti.', [
        'Osa 1 (väide ja lõik): … / 12',
        'Osa 2 (lausetega lüngad): … / 10',
        'Osa 3 (teabetekst): … / 12',
        'Lugemine kokku: … / 34',
        '25 punkti skaalal: punktid / 34 × 25 = … / 25',
        'Lävend: kogu eksamil vähemalt 60 punkti 100-st ja lugemine ei tohi olla 0 punkti.',
        'Keeleosa (eraldi, eksamipunktidesse ei lähe): … / 12; autori hoiak (lisaülesanne): … / 6',
      ]),
      B.selfcheck('c1_099_p_self', [
        'Ma leian pikast artiklist ümbersõnastatud mõtte ja tean, millises lõigus see on.',
        'Ma taban autori varjatud hoiakut ja irooniat.',
        'Ma valin lünka lause, mis sobib nii sisu kui ka vormi poolest.',
        'Ma leian teabetekstist täpse vastuse ja arvutan vajaduse korral ise.',
      ], 'Lugemine tehtud'),
    ],

    // Writing W1 (data summary) + W2 (opinion piece), speaking intro, T1 talk, T2 discussion
    transfer: [
      B.text('c1_099_t_situation', 'C1 proovieksam: kirjutamine ja rääkimine', 'Kirjutamine kestab 90 minutit. Kirjutamine 1 on andmete kokkuvõte umbes 180 sõnaga (soovitatav aeg 35 minutit). Kirjutamine 2 on arvamuslugu 220–260 sõnaga (soovitatav aeg 55 minutit). Rääkimine toimub paaris ja kestab umbes 20 minutit: sissejuhatus (1–2 minutit), ettekanne (3 minutit ettevalmistust, 2 minutit rääkimist ja partneri küsimused) ning arutelu teemakaardi põhjal (umbes 7 minutit).'),
      B.text('c1_099_t_data', 'Kirjutamine 1: andmed', [
        'Tabel 1. Kuidas jõuavad Vesilinna elanikud tööle või kooli (% kõigist vastajatest, näidisandmed)',
        '• Auto: 2019 – 46, 2024 – 37',
        '• Ühistransport: 2019 – 27, 2024 – 26',
        '• Jalgratas või tõukeratas: 2019 – 9, 2024 – 16',
        '• Jalgsi: 2019 – 16, 2024 – 13',
        '• Ei sõida (kaugtöö): 2019 – 2, 2024 – 8',
        '',
        'Tabel 2. Jalgratta või tõukerattaga tööle või kooli sõitjate osakaal vanuserühmas (%, näidisandmed)',
        '• 18–29: 2019 – 15, 2024 – 31',
        '• 30–44: 2019 – 11, 2024 – 18',
        '• 45–64: 2019 – 6, 2024 – 10',
        '• 65 ja vanemad: 2019 – 2, 2024 – 3',
      ].join('\n')),
      B.writing('c1_099_t_w1', 'Kirjutamine 1: andmete kokkuvõte (umbes 180 sõna).', 'Kirjuta linnalehe lugejale neutraalne kokkuvõte. Võrdle mõlemat tabelit, too välja 2–3 olulisemat arvu ja tee järeldus. Oma arvamust ära lisa.', [10, 12], ['võrreldes', 'samal ajal', 'seevastu', 'kokkuvõttes', 'kasvas', 'vähenes'], 3),
      B.letter('c1_099_t_w2', 'Kirjutamine 2: arvamuslugu (220–260 sõna).', 'Linnavalitsus kaalub autoliikluse piiramist kesklinnas. Kirjuta linnalehte arvamuslugu linnavalitsusele ja avalikkusele. Analüüsi kindlasti: 1) mõju kesklinna ettevõtetele; 2) ligipääsu neile, kes ei saa rattaga sõita ega pikalt kõndida.', 'Pealkiri:', '', [220, 260]),
      B.speaking('c1_099_t_intro', 'Rääkimine: sissejuhatus (1–2 minutit).', 'Eksamineerija küsib sinu töö kohta. Vasta täislausetega ja too näiteid.', [
        'Millega te tööl tegelete ja kui kaua olete seda teinud?',
        'Mis teile oma töö juures kõige rohkem meeldib ja mis on keeruline?',
        'Kuidas on teie töö viimastel aastatel muutunud?',
      ], [90, 120]),
      B.planning('c1_099_t_plan', 'Rääkimine 1: ettevalmistus (3 minutit).', 'Vali kaardilt üks teema ja kirjuta märksõnad. Ettekanne kestab 2 minutit.', [
        'Teemakaart: A „Kaugtöö mõju meeskonnatööle” või B „Täiendõpe töökohal”. Minu teema:',
        'Pöördumine ja sissejuhatus: miks on teema oluline?',
        'Arendus: 2–3 mõtet ja vähemalt üks näide töökohast.',
        'Kokkuvõte: üks selge järeldus või ettepanek.',
      ], 2),
      B.speaking('c1_099_t_talk', 'Rääkimine 1: ettekanne (2 minutit) ja küsimused.', 'Pea ettekanne oma märksõnade põhjal. Seejärel esitab partner 1–2 küsimust ja sina vastad.', [
        'A: Kuidas hoida meeskonnatunnet, kui kolleegid näevad üksteist ainult ekraanil?',
        'A: Millised tööd ei sobi teie arvates kaugtööks üldse?',
        'B: Kes peaks täiendõppe eest maksma: tööandja, töötaja või riik?',
        'B: Kuidas mõõta, kas koolitusest oli tööl tegelikult kasu?',
      ], [120, 180], ['Tahaksin rääkida teemal…', 'Esiteks… Teiseks…', 'Näiteks meie ettevõttes…', 'Kokkuvõttes võib öelda, et…']),
      B.rolecards('c1_099_t_disc', 'Rääkimine 2: arutelu (umbes 7 minutit).', 'Teemakaart: „Kas teenindajatelt tuleks nõuda eesti keele oskust kindlal tasemel?” Arutage kaardi mõtteid, põhjendage näidetega ja jagage sõna võrdselt.',
        'Sinu lähtekoht: nõue on vajalik. Mõtted: kliendi õigus saada teenindust eesti keeles; turvalisus ja täpsus tervishoius ning päästeametis; keel kui lõimumise eeldus. Too vähemalt üks näide.',
        'Sinu lähtekoht: kindel tase ei ole parim lahendus. Mõtted: tööjõupuudus teeninduses; eri ametid vajavad eri keeleoskust; tööandja võiks pakkuda tööajal keeleõpet. Too vähemalt üks näide.',
        ['Lubage mul alustada sellest, et…', 'Las ma lõpetan mõtte…', 'Mis te sellest arvate?', 'Ma mõistan teie seisukohta, kuid…'],
        ['Kui tohib, lisaksin siia…', 'Lubage mul vastu vaielda…', 'Kas te ei arva, et…?', 'Selles punktis oleme ühel meelel.']),
      B.rubric('c1_099_t_score', 'Hindamine (Harno C1).', 'Õpetaja hindab kirjutamist ja rääkimist, seejärel arvutatakse kogu tulemus.', [
        'Kirjutamine 1: ülesande täitmine, teksti ülesehitus, sõnavara, grammatika: … / 12',
        'Kirjutamine 2: ülesande täitmine (mõlemad punktid analüüsitud), teksti ülesehitus, sõnavara, grammatika: … / 12',
        'Kirjutamine 25 punkti skaalal: punktid / 24 × 25 = … / 25',
        'Rääkimine (sissejuhatus, ettekanne, arutelu): … / 20; 25 punkti skaalal: punktid / 20 × 25 = … / 25',
        'Kuulamine: … / 27 × 25 = … / 25; lugemine: … / 34 × 25 = … / 25',
        'Kokku: … / 100',
        'Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.',
      ]),
      B.selfcheck('c1_099_t_self', [
        'Ma võtan kahe tabeli andmed neutraalselt kokku ja teen järelduse ilma oma arvamuseta.',
        'Ma kirjutan 220–260-sõnalise arvamusloo ja analüüsin mõlemat etteantud punkti.',
        'Ma pean 2-minutilise struktureeritud ettekande ja vastan küsimustele.',
        'Ma osalen arutelus, võtan ja annan sõna ning põhjendan oma seisukohta näidetega.',
      ], 'Proovieksam tehtud'),
    ],
  },

  'est-c1-100': {
    title: 'C1 proovieksam 2 (lõpphindamine)',
    canDo: 'Ma näitan C1 taset Harno eksami vormis kõigis neljas osaoskuses: saan kokku vähemalt 60 punkti 100-st, ükski osaoskus ei ole 0, ja tean oma järgmised eesmärgid.',

    // Listening: T1 radio news (twice, 7 short answers), T2 radio debate (once, 6 completions + 4 inference choices),
    // T3 lecture (once, notes, then 10 main ideas in writing).
    discover: [
      B.tip('c1_100_d_how', 'C1 proovieksam: kuulamine (45 minutit)', [
        'Kuulamises on kolm osa ja kokku 27 punkti.',
        'Osa 1: raadiouudised. Kuuled kaks korda, kirjutad 7 lühivastust (1–3 sõna), 7 punkti.',
        'Osa 2: raadiosaade, kus arutletakse tööandja toetuse üle vabatahtlikule tööle. Kuuled üks kord. 6 lõpetatavat lauset ja 4 valikküsimust, 10 punkti.',
        'Osa 3: loeng. Kuuled üks kord, teed märkmeid ja kirjutad seejärel 15 minuti jooksul loengu 10 peamõtet, 10 punkti.',
        'Õpetaja loeb tekstid ette. Enne iga osa loe ülesanded läbi.',
      ], 'full'),
      B.gaps('c1_100_d_pre', 'Enne kuulamist: loengu mõisted.', 'Vali igasse lünka sobiv mõiste. Kaks sõna jääb üle.', [
        'Teadlaste sõnul säilib aju [plastilisus], see tähendab võime luua uusi närviühendusi, ka täiskasvanueas.',
        'Pikka aega arvati, et keeleõppel on lapsepõlves [kriitiline periood], mille järel uut keelt enam täielikult omandada ei saa.',
        'Mitut keelt kasutavatel inimestel võib tekkida suurem [kognitiivne reserv], mis aitab ajul vananemisega paremini toime tulla.',
        'Keele vahetamine ühe vestluse sees ehk [koodivahetus] ei ole märk keeleoskuse puudumisest, vaid sageli teadlik suhtlusvalik.',
        'Täiskasvanud õppija kõnes jääb sageli kuulda kerge [aktsent], kuigi tema grammatika ja sõnavara on suurepärased.',
        'Uuringute järgi mõjutab täiskasvanu edu keeleõppes vanusest palju rohkem tema [motivatsioon] ja keelekeskkond.',
      ], ['plastilisus', 'kriitiline periood', 'kognitiivne reserv', 'koodivahetus', 'aktsent', 'motivatsioon', 'sõnaraamat', 'eksamitulemus'], 'full', 'g_vocab'),
      B.listening('c1_100_d_l1', 'Osa 1: uudised (7 punkti).', 'Kuula uudiseid kaks korda. Kirjuta lünka 1–3 sõna.', [
        'Kell on kaksteist, kuulate päevauudiseid.',
        'Tugeva tormi tõttu muutub homme Virtsu ja Kuivastu vahelise parvlaevaliikluse sõiduplaan. Ilmateenistuse andmetel ulatuvad tuuleiilid hommikul kuni kahekümne viie meetrini sekundis, mistõttu jäävad ära kolm esimest väljumist. Parvlaevafirma soovitab reisijatel enne sadamasse sõitmist kontrollida väljumisi ettevõtte kodulehelt ning arvestada sellega, et õhtused järjekorrad võivad venida tavalisest pikemaks. Pärastlõunal peaks tuul nõrgenema ja parvlaevad hakkavad eeldatavasti sõitma tavapärase graafiku järgi.',
        'Riigikogu võttis vastu üüriseaduse muudatuse, mis piirab tagatisraha suurust. Seni ei olnud tagatise suurus seadusega piiratud ja üürnike esindajate sõnul nõudsid mõned üürileandjad isegi kolme kuu üüri. Edaspidi ei tohi üürileandja nõuda tagatiseks rohkem kui kahe kuu üüri ning ta peab tagatise pärast lepingu lõppemist tagastama ühe kuu jooksul. Muudatus jõustub järgmise aasta esimesel jaanuaril ega puuduta varem sõlmitud lepinguid.',
        'Terviseamet alustab esmaspäeval sügisest gripivaktsineerimise kampaaniat. Esimesena saavad tasuta vaktsiini üle kuuekümne viie aasta vanused inimesed ja kroonilised haiged, kes saavad end vaktsineerimisele registreerida oma perearstikeskuses. Ameti hinnangul tasub vaktsineerida enne novembri keskpaika, sest siis hakkab gripp tavaliselt kiiremini levima. Teistele soovijatele algab vaktsineerimine kahe nädala pärast ja siis maksab vaktsiin olenevalt perearstikeskusest kümme kuni viisteist eurot.',
        'Järgmise suve üldlaulupeo piletimüük algab neljapäeval kell kümme. Korraldajad tuletavad meelde, et pileteid müüakse ainult ametlikus müügikeskkonnas ning ühele ostjale ei müüda rohkem kui kuus piletit. Eelmisel korral olid kõik istekohad välja müüdud vähem kui kahe tunniga, seega soovitatakse end keskkonnas juba ette registreerida. Korraldajate sõnul on sel aastal müügis senisest rohkem soodushinnaga perepileteid.',
        'Töötukassa andmetel oli Ida-Virumaal septembri lõpus registreeritud töötuid üheksa koma kaks protsenti tööealisest elanikkonnast, mis on aastatagusest pool protsendipunkti vähem. Töötuse vähenemist seostatakse peamiselt uue akutehase avamisega, kuid töötukassa hoiatab, et talvel võib hooajatöö lõppemise tõttu töötute arv taas kasvada. Kõige suurem oli töötute osakaal Narvas, kõige väiksem aga maakonna lõunaosas.',
      ], [
        'Tormi tõttu jäävad homme Virtsu ja Kuivastu vahel ära [kolm esimest väljumist|kolm esimest|kolm väljumist].',
        'Enne sadamasse sõitmist soovitatakse reisijatel väljumisi kontrollida [ettevõtte kodulehelt|kodulehelt|parvlaevafirma kodulehelt].',
        'Uue seaduse järgi ei tohi tagatisraha olla suurem kui [kahe kuu üür|kahe kuu üüri|kaks kuuüüri].',
        'Pärast lepingu lõppemist tuleb tagatisraha üürnikule tagastada [ühe kuu jooksul|kuu jooksul|kuu aja jooksul].',
        'Eakad ja kroonilised haiged saavad end vaktsineerimisele registreerida oma [perearstikeskuses|perearsti juures|perearstikeskusesse].',
        'Laulupeo piletimüügil müüakse ühele ostjale kõige rohkem [kuus piletit|6 piletit|kuus].',
        'Ida-Virumaa töötuse vähenemist seostatakse eelkõige uue [akutehase avamisega|akutehasega|tehase avamisega].',
      ]),
      B.listening('c1_100_d_l2', 'Osa 2: raadiosaade (6 punkti).', 'Kuula saadet üks kord. Kirjuta lünka 1–3 sõna. Seejärel vasta valikküsimustele.', [
        'Saatejuht: Tere tulemast saatesse „Tööelu”! Üha rohkem ettevõtteid lubab töötajatel teha vabatahtlikku tööd tööajast ja palka kaotamata. Kas see peaks muutuma tavaks? Stuudios on logistikafirma personalijuht Kadri Allik, vabatahtlike koordinaator Margus Tamm ja pagariäri omanik Helen Ojasaar. Kadri, teie firmas on selline võimalus olnud juba kaks aastat.',
        'Kadri: Jah, igal töötajal on aastas kaks tasustatud vabatahtliku töö päeva. Alguses kasutas neid vaid iga kümnes töötaja, nüüd juba peaaegu pool meeskonnast. Ma ei väida, et ainult see vähendas meie töötajate voolavust, aga lahkumisintervjuudes ei ole keegi enam öelnud, et tunneb end firmas võõrana. Kõige populaarsemad on olnud loomade varjupaik ja laste suvelaagrid.',
        'Saatejuht: Margus, teie jaoks peaks see olema unistuste uudis.',
        'Margus: Eks ta ole. Iga lisakäsi on meile väärtuslik, eriti talvel, kui toidu jagamine ja eakate abistamine nõuavad kõige rohkem inimesi. Samas olen näinud ka seda, kuidas firma saadab kolmkümmend inimest ühel päeval parki prahti korjama, teeb ühispildi ja järgmise aastani ei juhtu enam midagi. Meile oleks palju kasulikum, kui need samad kolmkümmend päeva jaotuksid aasta peale.',
        'Saatejuht: Helen, teil on üheksa töötajat. Kuidas teile see mõte tundub?',
        'Helen: Mõte on ilus, selle vastu ei vaidle keegi. Aga kui minu ainus kondiiter on reedel vabatahtlik, siis laupäevaseid tellimusi ei küpseta keegi. Suurfirmas võtab kolleeg töö üle, väikeses ettevõttes jääb lihtsalt vitriin tühjaks. Ma loen selliseid uuringuid alati huviga, aga nende autorid ei ole vist kunagi kell neli hommikul tainast sõtkunud.',
        'Kadri: Ma saan sellest aru ja just seepärast ma seadusega kehtestatud kohustust ei pooldaks. Meil planeeritakse vabatahtlikud päevad ette nagu puhkus: töötaja annab neist teada vähemalt kuu aega varem ja meeskond lepib asendamise kokku.',
        'Saatejuht: Margus, kas firmade kaudu tulnud vabatahtlikud jäävad teiega ka pikemaks ajaks?',
        'Margus: Mõni jääb. Meil on üks raamatupidaja, kes tuli kolm aastat tagasi firma ühispäevale ja korraldab nüüd meie toidukogumisi peaaegu üksi. Aga see on pigem erand kui reegel ja ma ei usu, et seda saab ette planeerida.',
        'Saatejuht: Kas riik peaks selliseid ettevõtteid kuidagi toetama?',
        'Helen: Kui riik tahab, et ka väikesed firmad kaasa tuleksid, võiks need päevad osaliselt hüvitada. Muidu maksab heategevuse kinni ettevõtja, kelle marginaal on niigi õhuke.',
        'Margus: Ma kardan, et toetuse korral hakatakse päevi lihtsalt kirja panema. Meil on juba olnud juhtumeid, kus firma küsib tõendit kaheksa tunni kohta, kuigi inimene käis meil kaks tundi. Pigem võiks riik aidata meil vabatahtlikke koolitada, sest motiveeritud, kuid ettevalmistuseta abiline võib vahel rohkem segada kui aidata.',
        'Saatejuht: Kadri, kas te mõõdate, mida need päevad firmale annavad?',
        'Kadri: Püüame. Töötajate rahulolu on tõusnud, aga ausalt öeldes on raske eristada, mis tuleneb vabatahtlikust tööst ja mis näiteks palgatõusust. Juhatus esitab mulle igal kevadel sama küsimuse ja igal kevadel vastan ma, et kõike, mis on väärtuslik, ei saa tabelisse panna.',
        'Helen: Vot see on luksus, mida väikeettevõttel ei ole.',
        'Saatejuht: Sellega peame tänase arutelu lõpetama. Kuulajad saavad oma arvamust jagada saate kodulehel, kus arutelu jätkub ka järgmisel nädalal. Aitäh teile kõigile!',
      ], [
        'Kadri firmas on igal töötajal vabatahtlikuks tööks aastas [kaks tasustatud päeva|kaks päeva|kaks tööpäeva].',
        'Vabatahtlikke päevi kasutab Kadri firmas praegu juba [peaaegu pool|pool|peaaegu pooled] meeskonnast.',
        'Marguse organisatsioon vajab abilisi kõige rohkem siis, kui on [talv|talveperiood].',
        'Heleni pagariärile oleks vabatahtliku päeva tõttu eriti raske asendada ainsat [kondiitrit|kondiitrit reedel].',
        'Kadri firmas tuleb vabatahtlikust päevast meeskonnale teada anda vähemalt [kuu aega|kuu|ühe kuu] varem.',
        'Margus leiab, et riik võiks rahastamise asemel aidata vabatahtlikke [koolitada|ette valmistada].',
      ]),
      B.choice('c1_100_d_c2', 'Osa 2: vali õige vastus (4 punkti).', 'Vali saate põhjal õige vastus. Mõtle, mida osalejad mõtlevad, kuigi nad seda otse ei ütle.', [
        ['Kuidas suhtub vabatahtlike koordinaator Margus sellesse, kui ettevõte saadab terve kollektiivi üheks päevaks heategevusüritusele?', 'Ta kahtleb, kas sellisel üritusel on püsivat kasu.', 'Ta peab seda abistamise kõige tõhusamaks vormiks.', 'Ta soovib, et selliseid üritusi korraldataks sagedamini.', 'Ta usub, et ühised üritused võiksid annetused asendada.'],
        ['Mida annab pagariäri omanik Helen mõista, kui ta ütleb, et uuringute autorid ei ole kunagi varahommikul tainast sõtkunud?', 'Uuringud ei arvesta väikeettevõtte igapäevast tegelikkust.', 'Uuringute andmed on tema arvates teadlikult võltsitud.', 'Ta tahaks ise mõnes sellises uuringus kaasa lüüa.', 'Tema töötajatel ei ole uuringute lugemiseks aega.'],
        ['Mida võib järeldada personalijuhi Kadri viimasest vastusest selle kohta, kuidas firma juhatus vabatahtlikke päevi näeb?', 'Juhatus kahtleb, kas need päevad end rahaliselt ära tasuvad.', 'Juhatus soovib vabatahtlike päevade arvu järgmisel aastal suurendada.', 'Juhatus on otsustanud vabatahtlikud päevad kevadel kaotada.', 'Juhatus peab palgatõusu olulisemaks kui töötajate rahulolu.'],
        ['Milline väide võtab kogu raadiosaate kõige paremini kokku, kui arvestada kõigi kolme osaleja seisukohti?', 'Mõtet peetakse heaks, kuid igaüks näeb selle teostuses eri riske.', 'Osalejad leiavad üksmeelselt, et vabatahtlik töö on tööajast raiskamine.', 'Kõik kolm osalejat nõuavad, et riik hüvitaks vabatahtlikud päevad.', 'Osalejate arvates peaksid seda võimalust pakkuma ainult suurfirmad.'],
      ], 'full', 'g_read'),
      B.listening('c1_100_d_l3', 'Osa 3: loeng (märkmed).', 'Kuula loengut üks kord ja tee märkmeid. Lüngad on toeks, neid ei hinnata.', [
        'Tere päevast! Tänases loengus räägime sellest, mis toimub ajus, kui inimene õpib või kasutab mitut keelt, ning püüame eraldada teadusandmed levinud müütidest. Kõigepealt vaatame levinud uskumusi, seejärel uuringuandmeid ja lõpuks praktilisi järeldusi täiskasvanud õppijale.',
        'Alustan kõige visamast uskumusest, et pärast teatud vanust on uue keele omandamine lootusetu. Seda mõtet toetab nn kriitilise perioodi hüpotees. Ometi ei ole selle perioodi piir uuringutes kuigi selge: ühed paigutavad selle viie, teised viieteistkümne aasta vanusesse ning mõne uurija arvates järsku piiri polegi, vaid võime väheneb aeglaselt kogu elu. Tõsi on see, et lapsepõlves omandatud keeles on hääldus tavaliselt emakeelelähedane ja täiskasvanud õppijal jääb sageli kuulda aktsent. Kuid hääldus on vaid üks keeleoskuse osa. Sõnavara ja grammatika poolest jõuavad täiskasvanud mitmes uuringus algul edasi isegi kiiremini kui lapsed, sest nad oskavad õppida teadlikult ja toetuda oma emakeele teadmistele.',
        'Teine müüt väidab, et mitu keelt korraga ajab lapse segadusse ja aeglustab tema arengut. Kakskeelse lapse sõnavara võib kummaski keeles eraldi olla veidi väiksem, kuid kui mõlemad keeled kokku liita, ei jää ta eakaaslastest maha. Ka keelte segamine ehk koodivahetus ei ole märk segadusest, vaid näitab, et laps valib olukorrale sobiva vahendi.',
        'Mis siis ajus tegelikult muutub? Aju säilitab plastilisuse kogu elu. Pildiuuringud on näidanud, et intensiivse keeleõppe järel muutub täiskasvanutel ajukoore paksus nendes piirkondades, mis on seotud kuulmise ja mäluga. Üks Rootsi uuring jälgis näiteks noori sõjaväetõlke, kes õppisid kolme kuu jooksul intensiivselt uut keelt, ja võrdles neid sama koormusega meditsiini õppinud üliõpilastega. Muutused ilmnesid just keeleõppijatel. See ei tähenda, et paksem ajukoor oleks iseenesest eesmärk, kuid see näitab, et ka täiskasvanu aju reageerib õppimisele nähtavalt.',
        'Sageli kuuleb ka väidet, et kakskeelsus teeb inimese üldiselt targemaks. Siin peame olema ettevaatlikud. Varasemad uuringud lubasid kakskeelsetele paremat tähelepanu ja kiiremat ümberlülitumist, kuid uuemad ja suuremad uuringud on neid tulemusi kinnitanud vaid osaliselt. Osa varasemaid tulemusi võis seletuda sellega, et võrreldud rühmad erinesid ka hariduse ja sissetuleku poolest. Usaldusväärsemad on andmed vananemise kohta: mitme keele aktiivne kasutamine näib suurendavat kognitiivset reservi ja võib dementsuse sümptomite ilmnemist mõne aasta võrra edasi lükata. Haigust ennast see siiski ära ei hoia.',
        'Mida see täiskasvanud õppijale tähendab? Esiteks ei ole vanus kohtuotsus. Palju olulisem on see, kui palju te keelt päriselt kasutate. Teiseks loeb regulaarsus rohkem kui maht. Kakskümmend minutit iga päev annab ajule rohkem kui kolm tundi korraga pühapäeval, sest mälu kinnistub une ajal. Kolmandaks ärge kartke aktsenti. Kuulaja jaoks on palju tähtsam, et teie jutt oleks selge ja sidus. Ja neljandaks otsige olukordi, kus teil on keelt päriselt vaja, sest aju jätab paremini meelde selle, mis on seotud tegevuse ja emotsiooniga.',
        'Kokkuvõtteks: mitmekeelsus ei ole imerohi ega oht, vaid aju tavaline töörežiim, sest suurem osa maailma inimestest kasutab igapäevaselt rohkem kui üht keelt. Järgmisel korral vaatame, kuidas keeled ajus omavahel võistlevad.',
      ], [
        'Kõige visama müüdi aluseks on nn [kriitilise perioodi] hüpotees, mille järgi on hilisel keeleõppel väike lootus.',
        'Sõnavara ja grammatika poolest jõuavad täiskasvanud algul edasi isegi [kiiremini kui lapsed|kiiremini].',
        'Kakskeelse lapse sõnavara ei jää eakaaslastest maha, kui mõlema keele sõnad [kokku liita|kokku arvestada|kokku lugeda].',
        'Rootsi uuringus võrreldi keeleõppijaid sama koormusega [meditsiini|meditsiini õppinud] üliõpilastega.',
        'Mitme keele aktiivne kasutamine võib dementsuse sümptomite ilmnemist mõne [aasta] võrra edasi lükata.',
        'Lektori sõnul on keeleõppes regulaarsus tähtsam kui õppimise [maht|kogus].',
      ]),
      B.table('c1_100_d_frame', 'Osa 3: märkmete raam.', 'Kirjuta kuulamise ajal iga loengu osa juurde märksõnad.', 'Loengu osa, Märksõnad', [
        'Sissejuhatus | ',
        'Probleem | ',
        'Näide | ',
        'Lahendus | ',
        'Kokkuvõte | ',
      ]),
      B.writing('c1_100_d_ideas', 'Osa 3: loengu 10 peamõtet (10 punkti).', 'Kirjuta märkmete põhjal loengu 10 peamõtet, igaüks 1–2 lausega. Aega on 15 minutit. Iga sisuliselt õige mõte annab 1 punkti, õigekirja ei hinnata.', [10, 12]),
      B.rubric('c1_100_d_score', 'Kuulamise punktid.', 'Loe kokku punktid osade kaupa ja teisenda need 25 punkti skaalale.', [
        'Osa 1 (uudised): … / 7',
        'Osa 2 (raadiosaade, lüngad ja valikvastused): … / 10',
        'Osa 3 (loengu peamõtted): … / 10',
        'Kuulamine kokku: … / 27',
        '25 punkti skaalal: punktid : 27 × 25 = … / 25',
        'Kuulamine ei tohi olla 0 punkti. Eksam on sooritatud, kui nelja osaoskuse summa on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.',
      ]),
      B.selfcheck('c1_100_d_self', [
        'Ma leian raadiouudistest täpse info ka siis, kui kõne on kiire ja tihe.',
        'Ma mõistan arutelus osalejate hoiakuid ja kavatsusi, mida otse välja ei öelda.',
        'Ma teen loengust struktureeritud märkmeid ja eristan fakte hinnangutest.',
        'Ma sõnastan pika loengu peamõtted oma sõnadega.',
      ], 'Kuulamine sooritatud'),
    ],

    // Reading: R1 problem article 4 paragraphs + 12 statements, R2 10 sentence gaps, R3 house rules + 12 short answers;
    // then a language part (derivation, error correction) and a written summary of R1.
    practice: [
      B.tip('c1_100_p_how', 'C1 proovieksam: lugemine (60 minutit)', [
        'Lugemises on kolm osa ja kokku 34 punkti.',
        'Osa 1: artikkel ja 12 väidet, mis tuleb siduda lõikudega A–D (12 punkti, umbes 20 minutit).',
        'Osa 2: tekst, kust on välja jäetud 10 lauset (10 punkti, umbes 20 minutit).',
        'Osa 3: teabetekst ja 12 küsimust, millele vastad 1–4 sõnaga (12 punkti, umbes 20 minutit). Osaliselt õige vastus annab 0 punkti.',
        'Seejärel tee keeleosa ja kirjuta artiklist lühikokkuvõte.',
      ], 'full'),
      B.reading('c1_100_p_r1', 'Osa 1: artikkel.', 'Loe artiklit. Vasta kõigepealt küsimustele, seejärel tee väidete ülesanne.', 'Kui väikelinn muutub postkaardiks', [
        '**A** Veel kümme aastat tagasi teadsid Kärsna nime peamiselt need, kes olid seal sündinud. Rannaäärne puitmajadega linnake, kus elab vähem kui kolm tuhat inimest, sattus laiema avalikkuse huviorbiiti alles siis, kui üks välismaine reisiajakiri valis selle Läänemere kauneimate väikelinnade hulka. Sellest saati on suviste külastajate arv kasvanud ligi kuus korda ja sadamas seisab suviti kümneid purjekaid. Linnavalitsus ei varja oma rahulolu: maksulaekumised on suurenenud, vanalinna tühjad majad on leidnud uued omanikud ja keskväljakule on avatud kolm kohvikut, millest kohalikud varem vaid unistada said. Linnapea rõhutab igal võimalusel, et turism on andnud Kärsnale tagasi enesekindluse, mis oli kadunud koos kalatööstuse ja viimase tehasega. Suvel elavneb ka kultuurielu: vanas sadamaaidas toimuvad kontserdid ja näitused, mida varem poleks keegi julgenud korraldada. Noored, kes kunagi lahkusid tööd otsima, on hakanud tagasi pöörduma, sest hooajal leiab turismist leiba peaaegu igaüks, kes viitsib varakult tõusta. Raske on vaielda tõsiasjaga, et ilma turistideta oleks Kärsna tänaseks ilmselt üks järjekordne hääbuv asula, kus bussiootepaviljon on ainus avalik ruum.',
        '**B** Ometi on edul ka teine pool, millest räägitakse vaiksemalt. Juulis ja augustis ületab päevane külastajate arv kohalike elanike oma mitmekordselt. Kitsad tänavad ummistuvad, rannas tuleb vaba koha pärast võistelda ning toidupoe riiulid on õhtuks tühjad. Perearstikeskuse järjekorrad pikenevad juulis nädalate kaupa, sest arsti abi vajavad ka puhkajad. Kohalikud on oma harjumusi kohandanud: suured sisseostud tehakse ära juba maikuus ning randa minnakse kas varahommikul või pärast päikeseloojangut. Mõni peab seda väikeseks hinnaks, kuid aastate jooksul muudab ka väike ebamugavus inimeste suhtumist oma koju. Üks eakas linlane kirjeldas olukorda kohaliku lehe veergudel tabavalt: suvel tunneb ta end oma koduaias nagu muuseumieksponaat, keda pildistatakse üle aia. Ka prügiveo ja veevärgi koormus on kasvanud määral, milleks väikese omavalitsuse taristu ei ole kunagi mõeldud olnud. Kulud kannavad aga aastaringselt kõik maksumaksjad, mitte ainult need, kes turismist otseselt kasu saavad. Linnavalitsuse aruannetes neid kulusid eraldi välja ei tooda, mistõttu jääb mulje, nagu oleks turism puhas võit.',
        '**C** Kõige valusam küsimus puudutab siiski eluaset. Kuna lühiajaline üürimine toob omanikule ühe suvekuuga sisse sama palju kui pikaajaline üür terve aastaga, on suur osa vanalinna kortereid muudetud puhkemajutuseks. Ei Kärsna kooli uus õpetaja ega hooldekodu õde leia linnast enam taskukohast elamist, mistõttu sõidavad nad iga päev tööle naabervallast. Kooli direktor on juba kaks korda pidanud vaba ametikoha uuesti välja kuulutama, sest sobiv kandidaat loobus elukoha puudumise tõttu. Kinnisvaramaaklerite andmetel on vanalinna korterite hinnad viie aastaga peaaegu kahekordistunud, samal ajal kui kohalike palgad on jäänud enam-vähem samaks. Ametlike andmete järgi on rahvaarv küll stabiliseerunud, kuid see tuleneb peamiselt sellest, et paljud omanikud on end linna elanikuks registreerinud, ehkki elavad aasta läbi mujal. Talveõhtuti põleb vanalinna akendes tuli vaid üksikutes korterites. Linn, mis suvel kubiseb inimestest, jääb novembris kummaliselt tühjaks.',
        '**D** Barcelona või Veneetsiaga ei saa Kärsnat muidugi võrrelda, kuid probleemi olemus on sama, lihtsalt väiksemas mõõtkavas. Lahendusi on teised Euroopa väikelinnad juba katsetanud. Mõnes kohas on lühiajalise üürimise päevade arv aastas piiratud, mujal kogutakse ööbimismaksu, mille tulu suunatakse otse taristusse ja kohalike elanike teenustesse. Neist kahest oleks ööbimismaks ilmselt lihtsam lahendus, sest seda maksaksid need, kes linna taristut suvel kõige rohkem kasutavad. Piirangud kodude lühiajalisele väljaüürimisele on seevastu poliitiliselt valusamad, sest need puudutavad otse paljude kohalike perede sissetulekut. Kuna Eesti väikelinnadel selles vallas kogemus puudub, võib Kärsna otsusest saada eeskuju ka teistele omavalitsustele, kes seisavad sama valiku ees. Kärsna volikogu arutab praegu mõlemat varianti, kuid otsusega ei ole kiirustatud, sest ettevõtjad hoiatavad, et liiga ranged piirangud peletavad külastajad naaberlinnadesse. See hirm on mõistetav. Samas tasub küsida, kelle jaoks linn lõpuks olemas on. Kui vastuseks jääb „külastajate jaoks”, ei pruugi peagi enam olla kedagi, kes neid vastu võtaks.',
      ].join('\n\n'), [
        ['Miks on noored hakanud Kärsnasse tagasi pöörduma?', 'turism annab hooajal tööd|hooajal leiab turismist tööd|turismist saab teenida'],
        ['Miks võib linnavalitsuse aruannete põhjal jääda turismist liiga roosiline pilt?', 'turismi kulusid ei näidata eraldi|kulusid eraldi välja ei tooda'],
        ['Kuidas suhtub autor ettevõtjate hirmu, et piirangud peletavad külastajad eemale?', 'peab seda mõistetavaks, kuid elanikke olulisemaks|mõistab, aga kahtleb|mõistab, kuid seab elanikud esikohale'],
      ]),
      B.table('c1_100_p_r1t', 'Osa 1: väide ja lõik (12 punkti).', 'Millises lõigus (A–D) see mõte on? Kirjuta lõigu täht. Iga lõik sobib mitmele väitele.', 'Väide, Lõik', [
        '1. Linna tuntus kasvas järsult tänu ühele välismaisele väljaandele. | [A]',
        '2. Kohalike elanike võimalused aega veeta on turismi tõttu mitmekesistunud. | [A]',
        '3. Ilma külastajateta oleks asula tõenäoliselt välja suremas. | [A]',
        '4. Tippkuudel on igapäevaseid kaupu kohati raske kätte saada. | [B]',
        '5. Elanikud tunnevad, et neid vaadatakse kui vaatamisväärsust. | [B]',
        '6. Turismi lisakulud langevad ka neile, kes sellest ei teeni. | [B]',
        '7. Linna teenindavad spetsialistid on sunnitud elama väljaspool linna. | [C]',
        '8. Statistika ei peegelda seda, kui vähe inimesi linnas tegelikult talvel elab. | [C]',
        '9. Omanikele on lühiajaline üürimine palju tulusam kui pikaajaline. | [C]',
        '10. Turistidelt kogutud raha võiks kasutada kohalike heaks. | [D]',
        '11. Piirangute vastased kardavad, et külastajad lähevad mujale. | [D]',
        '12. Autor kahtleb, kas linna areng teenib eelkõige elanikke. | [D]',
      ], 'g_read'),
      B.gaps('c1_100_p_r2', 'Osa 2: lausetega lüngad (10 punkti).', 'Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Paljud töötajad peavad unest loobumist lihtsaimaks viisiks lisaaega leida. Kui tähtaeg läheneb, lükatakse magamaminek edasi ja äratuskell pannakse helisema tund aega varem. [See kokkuhoid osutub aga enamasti petlikuks]. Unepuudus vähendab nimelt just neid võimeid, mida vaimne töö kõige rohkem nõuab.',
        'Une ajal ei puhka aju sugugi passiivselt. [Just öösel kinnistuvad päeva jooksul omandatud teadmised]. Lisaks eemaldatakse sügava une faasis ajust ainevahetusjääke, mis on ärkveloleku ajal kogunenud. Hästi maganud inimene mäletab eelmisel päeval õpitut seetõttu märksa paremini.',
        'Ühes katses lasti inimestel kahe nädala jooksul magada vaid kuus tundi ööpäevas. Nende tähelepanuvõime langes samale tasemele nagu inimestel, kes polnud terve öö maganud. [Katsealused ise oma võimekuse langust aga ei märganud]. Nad hindasid oma töövõimet endiselt heaks.',
        'Väsimus ei mõjuta kõiki tööülesandeid ühtmoodi. Rutiinseid toiminguid suudab unine inimene sageli sooritada peaaegu tavapärases tempos. [Kõige rohkem kannatavad loovus ja otsustusvõime]. Väsinud töötaja eelistab tuttavaid lahendusi ega märka riske, mida ta puhanuna kohe näeks.',
        'Majandusteadlased on hinnanud ka unepuuduse rahalist mõju. [Nende arvutuste järgi kaotavad riigid igal aastal märkimisväärse osa oma majanduskasvust]. Kaotus ei tulene ainult haiguspäevadest, vaid sellest, et inimesed on küll tööl, kuid töötavad poole jõuga.',
        'Sellist tööl kohalolekut ilma täie töövõimeta nimetatakse presenteismiks. [Selle kulu on palju raskem mõõta kui puudumiste oma]. Tööandja näeb tabelis täit tööpäeva, kuid ei näe vigu, mida väsinud töötaja teeb ja mida keegi hiljem parandama peab.',
        'Oluline ei ole ainult une pikkus, vaid ka ajastus. Osa inimesi on varajased ärkajad, teised jõuavad parimasse vormi alles pärastlõunal. [Ühtne tööpäeva algus ei sobi seetõttu kõigile]. Hilise kronotüübiga inimene, kes peab ärkama kell kuus, elab justkui püsivas ajavahes.',
        'Mõned ettevõtted on sellest järelduse teinud ja lubavad töötajatel tööaega paindlikumalt valida. [Esimesed tulemused on olnud julgustavad]. Töötajad hindavad oma enesetunnet paremaks, stressi on vähem ja vigu tehakse harvem. Seejuures ei vähenenud tehtud töö maht.',
        'Teine levinud soovitus on lühike lõunauinak. [Kahekümneminutine puhkus võib pärastlõunast keskendumist tunduvalt parandada]. Pikem uinak võib aga viia sügavasse unne, millest ärgates on inimene esialgu veelgi uimasem. Seepärast soovitavad unearstid äratuse alati ette panna.',
        'Lõppkokkuvõttes ei ole uni isiklik luksus, millest saab vajaduse korral loobuda. [See on töövõime samasugune eeldus nagu toit ja liikumine]. Tööandja, kes selle teadmise oma töökorralduses arvesse võtab, ei tee töötajatele heategu, vaid kaitseb oma huve.',
      ], [
        'See kokkuhoid osutub aga enamasti petlikuks',
        'Just öösel kinnistuvad päeva jooksul omandatud teadmised',
        'Katsealused ise oma võimekuse langust aga ei märganud',
        'Kõige rohkem kannatavad loovus ja otsustusvõime',
        'Nende arvutuste järgi kaotavad riigid igal aastal märkimisväärse osa oma majanduskasvust',
        'Selle kulu on palju raskem mõõta kui puudumiste oma',
        'Ühtne tööpäeva algus ei sobi seetõttu kõigile',
        'Esimesed tulemused on olnud julgustavad',
        'Kahekümneminutine puhkus võib pärastlõunast keskendumist tunduvalt parandada',
        'See on töövõime samasugune eeldus nagu toit ja liikumine',
        'Kõige rohkem kannatavad lihtsad ja korduvad ülesanded',
      ], 'full', 'g_read'),
      B.reading('c1_100_p_r3', 'Osa 3: teabetekst.', 'Loe teksti ja vasta 1–4 sõnaga.', 'Korteriühistu „Pärna 14” kodukord', [
        '**1. Üldsätted.** Kodukord kehtib kõigile maja elanikele, üürnikele ja nende külalistele. See on vastu võetud ühistu üldkoosolekul ja seda saab muuta ainult üldkoosoleku otsusega. Korteriomanik vastutab selle eest, et ka tema üürnik on kodukorraga tutvunud. Kodukorra rikkumisest võib iga elanik teatada ühistu juhatusele e-posti teel või infotahvli kõrval asuvasse postkasti.',
        '**2. Vaikus ja remonditööd.** Öörahu kehtib iga päev kella 23-st kuni 7-ni. Mürarikkaid remonditöid (puurimine, lammutamine, lihvimine) võib teha tööpäevadel kella 9-st 19-ni ning laupäeviti kella 10-st 16-ni. Pühapäeviti ja riigipühadel on müraga kaasnevad tööd keelatud. Ulatuslikust remondist, mis kestab üle kahe nädala, tuleb naabritele teatada trepikoja teadetetahvlil vähemalt viis päeva enne tööde algust. Kandvate seinte ja ühiste torustike muutmiseks on vaja juhatuse kirjalikku nõusolekut. Kui remonditööd põhjustavad kahju naaberkorterile või ühisruumidele, hüvitab kahju töid tellinud korteriomanik.',
        '**3. Jäätmed.** Maja hoovis on konteinerid olmejäätmetele, pakenditele, paberile ja papile ning biojäätmetele. Pappkastid tuleb enne konteinerisse panemist kokku voltida. Biojäätmete konteinerisse ei tohi panna kilekotte, ka mitte nn lagunevaid kotte, vaid tuleb kasutada paberkotte. Suurjäätmeid (mööbel, kodumasinad) ei tohi jätta konteinerite kõrvale. Need saab tasuta viia linna jäätmejaama või registreerida ühistu kaudu suurjäätmete kogumisele, mis toimub kaks korda aastas. Ehitusprahi äraveo korraldab remonti tegev korteriomanik omal kulul.',
        '**4. Parkimine.** Hoovis on 18 parkimiskohta, mis on jaotatud korterite vahel. Igal korteril on õigus ühele kohale. Teise koha saab ühistult üürida hinnaga 15 eurot kuus, kui vabu kohti on. Külaliste autod võivad hoovis seista kuni kaks tundi. Mahajäetud või registreerimata sõidukid teisaldatakse pärast kirjalikku hoiatust omaniku kulul. Hoovis on keelatud autot pesta. Talvel tuleb auto lumekoristuse ajaks hoovist ära viia. Koristuse aeg teatatakse infotahvlil vähemalt kaks päeva ette.',
        '**5. Jalgrattaruum ja keldriboksid.** Keldris asuv jalgrattaruum on mõeldud ainult jalgratastele, tõukeratastele ja lapsevankritele. Ruumi uks peab olema alati lukus. Võtme saab juhatuselt 10-eurose tagatisraha eest. Kaotatud võtme asemel uue saamiseks tuleb maksta 25 eurot. Rattad, millel puudub korteri numbriga silt, eemaldatakse iga aasta mais. Keldriboksides on keelatud hoida kergesti süttivaid aineid, sealhulgas gaasiballoone.',
        '**6. Lemmikloomad.** Koridoris ja hoovis peab lemmikloom olema rihma otsas. Omanik koristab looma järelt viivitamata. Kui loom häirib korduvalt naabreid, võib juhatus kutsuda omaniku selgitusi andma.',
        '**7. Maksed.** Kuutasu koosneb haldustasust, remondifondi maksest ja kommunaalkuludest. Remondifondi makse sõltub korteri pindalast ja on praegu 0,40 eurot ruutmeetri kohta kuus. Arve saadetakse e-posti teel iga kuu 5. kuupäevaks ja see tuleb tasuda sama kuu 20. kuupäevaks. Hilinenud makselt arvestatakse viivist 0,1% päevas. Kui võlgnevus ületab kolme kuu kuutasu, on juhatusel õigus pöörduda kohtusse.',
        '**8. Kontakt.** Avarii korral (veeleke, elektrikatkestus) helistage ööpäevaringsele avariitelefonile 600 1414. Muudes küsimustes vastab juhatus e-kirjadele kolme tööpäeva jooksul. Juhatuse liikmete nimed ja telefoninumbrid on üleval iga trepikoja infotahvlil.',
      ].join('\n\n'), [
        ['Mis kellani tohib laupäeval puurida?', 'kella 16-ni|16-ni|kella neljani|16.00-ni|kella 16.00-ni'],
        ['Mitu päeva enne kolmenädalase remondi algust tuleb naabreid teavitada?', 'viis päeva|5 päeva|vähemalt viis päeva|vähemalt 5 päeva'],
        ['Kelle luba on vaja kandva seina muutmiseks?', 'juhatuse|ühistu juhatuse|juhatuse kirjalikku nõusolekut'],
        ['Mida tuleb pappkastidega enne konteinerisse panemist teha?', 'kokku voltida|voltida kokku|need kokku voltida'],
        ['Kuidas saab vanast diivanist tasuta lahti?', 'viia jäätmejaama|jäätmejaama viies|suurjäätmete kogumisega|ühistu suurjäätmete kogumisel'],
        ['Kes maksab remondi ajal tekkinud ehitusprahi äraveo eest?', 'korteriomanik|remonti tegev korteriomanik|remonti tegev omanik'],
        ['Kui palju maksab teine parkimiskoht aastas?', '180 eurot|180|sada kaheksakümmend eurot'],
        ['Kui palju maksab 50-ruutmeetrise korteri omanik kuus remondifondi?', '20 eurot|20|kakskümmend eurot'],
        ['Miks võidakse jalgratas mais rattaruumist eemaldada?', 'korteri numbriga silt puudub|sildi puudumise tõttu|rattal pole silti|silt puudub'],
        ['Mida ei tohi keldriboksis hoida? Nimeta üks näide.', 'gaasiballoone|gaasiballooni|kergesti süttivaid aineid|süttivaid aineid'],
        ['Mitu päeva on arve tasumiseks aega, kui see saabub täpselt viiendal kuupäeval?', '15 päeva|viisteist päeva|15'],
        ['Kuhu tuleb helistada, kui korteris on öösel veeleke?', 'avariitelefonile|avariitelefonile 600 1414|600 1414|numbril 600 1414'],
      ]),
      B.wordforms('c1_100_p_lang1', 'Keeleosa 1: tuletised kontekstis.', 'Moodusta antud sõnast tuletis ja kirjuta see lünka õiges vormis.', [
        ['õpetaja', 'Kooli ___ (-skond, nimetav) toetas uut tunniplaani üksmeelselt.', 'õpetajaskond'],
        ['saar', 'Lääne-Eesti ___ (-stik, nimetav) meelitab igal suvel kohale tuhandeid külastajaid.', 'saarestik'],
        ['parkima', 'Maja hoovis asuvas ___ (-la, seesütlev) on ainult 18 kohta.', 'parklas'],
        ['linn', 'Suvel ületab turistide arv kohalike ___ (-lane, mitmuse omastav) arvu mitmekordselt.', 'linlaste'],
        ['raha', 'Unepuuduse ___ (-line, nimetav) mõju riigi majandusele on märkimisväärne.', 'rahaline'],
        ['tõhus', 'Neljapäevase töönädala pooldajad räägivad eelkõige töö ___ (-us, omastav) kasvust.', 'tõhususe'],
      ], 'full'),
      B.errorfix('c1_100_p_lang2', 'Keeleosa 2: paranda viga.', 'Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Uus kodukord põhineb elanike ettepanekutele, mida juhatus kogus terve eelmise aasta jooksul.', 'Uus kodukord põhineb elanike ettepanekutel, mida juhatus kogus terve eelmise aasta jooksul.'],
        ['Linnavalitsus on väga uhke oma uue rattateega, mis valmis eelmisel suvel tähtajast varem.', 'Linnavalitsus on väga uhke oma uue rattatee üle, mis valmis eelmisel suvel tähtajast varem.'],
        ['Kirjutan teile kogu korteriühistu nime all, sest meie maja hoovi ei ole kolm nädalat koristatud.', 'Kirjutan teile kogu korteriühistu nimel, sest meie maja hoovi ei ole kolm nädalat koristatud.'],
        ['Kõik meie osakonna töötajad osalesid eelmisel laupäeval aktiivselt linna koristuspäevast.', 'Kõik meie osakonna töötajad osalesid eelmisel laupäeval aktiivselt linna koristuspäeval.'],
        ['Juhatus ei ole veel kinnitanud järgmise aasta uus eelarve, kuigi tähtaeg möödus juba eile.', 'Juhatus ei ole veel kinnitanud järgmise aasta uut eelarvet, kuigi tähtaeg möödus juba eile.'],
        ['Uus kolleeg võttis koosolekul kõlanud kriitikat väga südamele, kuigi see polnud isiklikult mõeldud.', 'Uus kolleeg võttis koosolekul kõlanud kriitikat väga südamesse, kuigi see polnud isiklikult mõeldud.'],
      ]),
      B.writing('c1_100_p_sum', 'Lisaks: lühikokkuvõte.', 'Kirjuta osa 1 artiklist 6–8-lauseline neutraalne kokkuvõte: turismi kasu, probleemid, eluasemeküsimus ja võimalikud lahendused. Ära lisa oma arvamust.', [6, 8], ['artiklis käsitletakse', 'autori sõnul', 'samas', 'lisaks', 'kokkuvõttes'], 2),
      B.rubric('c1_100_p_score', 'Lugemise punktid.', 'Loe kokku punktid osade kaupa ja teisenda need 25 punkti skaalale.', [
        'Osa 1 (väited ja lõigud): … / 12',
        'Osa 2 (lausetega lüngad): … / 10',
        'Osa 3 (teabetekst): … / 12',
        'Lugemine kokku: … / 34',
        '25 punkti skaalal: punktid : 34 × 25 = … / 25',
        'Keeleosa (eksamipunktidesse ei lähe): … / 12',
        'Lugemine ei tohi olla 0 punkti. Eksam on sooritatud, kui nelja osaoskuse summa on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.',
      ]),
      B.selfcheck('c1_100_p_self', [
        'Ma leian pikast artiklist mõtte ka siis, kui see on teiste sõnadega ümber sõnastatud.',
        'Ma tunnen tekstis ära autori hoiaku, mida ta otse välja ei ütle.',
        'Ma valin lünka lause, mis sobib nii sisu kui ka vormi poolest.',
        'Ma leian pikast teabetekstist kiiresti vajaliku info ja oskan sellest järeldusi teha.',
      ], 'Lugemine sooritatud'),
    ],

    // Writing: W1 neutral data summary (one table, sample data), W2 opinion statement 220–260 words;
    // speaking: intro + 2-minute talk with questions, ~7-minute discussion; then the full score and next goals.
    transfer: [
      B.text('c1_100_t_situation', 'C1 proovieksam: kirjutamine ja rääkimine', 'Kirjutamine kestab 90 minutit: ülesanne 1 on andmete kokkuvõte (umbes 180 sõna) ja ülesanne 2 arvamuslugu (220–260 sõna, mitte rohkem). Rääkimine toimub paaris ja kestab umbes 20 minutit: lühike sissejuhatus oma tööst, ettekanne (3 minutit ettevalmistust, 2 minutit kõnet ja partneri küsimused) ning umbes 7-minutiline arutelu. See on C1 kursuse viimane tund: pärast hindamist sõnasta oma järgmised eesmärgid.'),
      B.table('c1_100_t_data', 'Kirjutamine 1: andmed (näidisandmed).', 'Loe tabel läbi.', 'Näitaja, 2019, 2024', [
        'E-poodidest vähemalt kord kuus ostvad leibkonnad (%) | 38 | 64',
        'Kohalikes väikepoodides vähemalt kord nädalas käivad leibkonnad (%) | 57 | 41',
        'Keskmine kulu e-ostudele leibkonna kohta kuus (eurot) | 46 | 112',
        'Keskmine kulu kohalikes väikepoodides leibkonna kohta kuus (eurot) | 138 | 121',
        'E-ostude osa leibkonna jaekaubanduse kuludest (%) | 9 | 19',
      ], 'g_read'),
      B.writing('c1_100_t_w1', 'Kirjutamine 1: andmete kokkuvõte (umbes 180 sõna).', 'Kirjuta tabeli põhjal avalikkusele neutraalne kokkuvõte. Võrdle e-poode ja kohalikke poode aastatel 2019 ja 2024, too välja 2–3 olulisemat arvu ja tee järeldus. Oma arvamust ära lisa.', [10, 12], ['võrreldes', 'samal ajal', 'seevastu', 'kokkuvõttes', 'kasvas', 'vähenes'], 3),
      B.letter('c1_100_t_w2', 'Kirjutamine 2: arvamuslugu (220–260 sõna).', 'Valitsus kaalub neljapäevase töönädala katset avalikus sektoris. Kirjuta oma seisukoht ministeeriumi avalikule konsultatsioonile. Analüüsi mõlemat punkti: 1) töö tulemuslikkus ja teenuste kättesaadavus kodanikele; 2) töötajate heaolu ja uute töötajate leidmine.', 'Pealkiri:', '', [220, 260]),
      B.speaking('c1_100_t_talk', 'Rääkimine 1: ettekanne (2 minutit) ja küsimused.', 'Tutvusta end ja oma tööd 1–2 minutiga. Seejärel vali kaardilt teema A „Uue töötaja sisseelamine” või B „Klienditeenindus mitmes keeles”, valmistu 3 minutit ja räägi 2 minutit: pöördumine, 2–3 mõtet näitega, lühike kokkuvõte.', [
        'A: Kes peaks uue töötaja sisseelamise eest vastutama – juht, mentor või kogu meeskond?',
        'A: Kuidas saab asutus aru, et sisseelamine õnnestus?',
        'B: Kas mitmekeelne teenindus ei vähenda eesti keele kasutamist?',
        'B: Kuidas toetada teenindajat, kes kliendi keelt ei valda?',
      ], [120, 180], [
        'Lugupeetud kolleegid! Tänases ettekandes peatun kolmel küsimusel …',
        'Esiteks … Teiseks … Näiteks meie asutuses …',
        'Kokkuvõtteks tahaksin rõhutada, et …',
        'Hea küsimus. Minu kogemuse põhjal …',
      ]),
      B.rolecards('c1_100_t_disc', 'Rääkimine 2: arutelu (umbes 7 minutit).', 'Teemakaart: „Kas suurte kaubanduskeskuste asemel peaks linn toetama väikseid kohalikke poode?” Arutlege suunavate mõtete abil, põhjendage seisukohti näidetega ja andke partnerile sõna.',
        'A: sa pooldad kohalike väikepoodide toetamist. Suunavad mõtted: 1) linnasüdame elavus ja kohalikud töökohad; 2) hinnad ja valik ostja jaoks; 3) liikluskoormus ja keskkond; 4) linna võimalused: üüri- ja maksusoodustused, turuplatsid, kohaliku kauba päevad.',
        'B: sa kahtled, kas linn peaks kaubandust suunama. Suunavad mõtted: 1) ostja vabadus ja madalamad hinnad; 2) kaubanduskeskus kui töökohtade ja maksutulu allikas; 3) maksumaksja raha õiglane kasutamine; 4) kas väikepood suudab e-kaubandusega üldse konkureerida?',
        ['Lubage mul siia lisada …', 'Ma lõpetan mõtte: …', 'Mis te sellest arvate?', 'Toon ühe näite: …'],
        ['Vabandust, et vahele segan, aga …', 'Ma näen seda pisut teisiti, sest …', 'Kas te ei arva, et …?', 'Kokkuvõttes oleme ühel meelel selles, et …'],
      ),
      B.rubric('c1_100_t_score', 'Hindamine (Harno C1).', 'Õpetaja hindab kirjutamist ja rääkimist. Seejärel liida kõigi nelja osaoskuse punktid.', [
        'Kirjutamine 1 (ülesande täitmine, teksti ülesehitus, sõnavara, grammatika): … / 12',
        'Kirjutamine 2 (mõlemad punktid analüüsitud, ülesehitus, sõnavara, grammatika; üle 260 sõna ei ole lubatud): … / 12',
        'Kirjutamine kokku: … / 24 → punktid : 24 × 25 = … / 25',
        'Rääkimine (sissejuhatus, ettekanne, reageerimine küsimustele, arutelu): … / 20 → punktid : 20 × 25 = … / 25',
        'Kuulamine (Avasta): … / 25. Lugemine (Harjuta): … / 25.',
        'Kokku: … / 100. Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.',
      ]),
      B.selfcheck('c1_100_t_self', [
        'Ma võtan andmed kokku neutraalselt ja ilma oma arvamuseta.',
        'Ma kirjutan asutusele põhjendatud arvamusloo, mis jääb 260 sõna piiresse.',
        'Ma pean 2-minutilise ettekande ja vastan partneri küsimustele.',
        'Ma osalen arutelus: võtan sõna, hoian ja annan seda edasi ning põhjendan näidetega.',
        'Ma tean oma kaks järgmist keeleõppe eesmärki pärast C1 kursust ja kuidas neid saavutada.',
      ], 'C1 kursus lõpetatud'),
    ],
  },
};

const V6_CUT = 'v6 C1 module 10 part 2 (2026-12-09): a 90-min lesson ≤ 14 blocks with one input; second inputs, drills, the old essays and the old Q&A tasks go to Harjuta / home (docs/C1_V6_PLAN.md §4, §8)';
const { O, retire } = oldKit(OLD_B, V6_CUT);
const HARJUTA = harjuta(10);
const goalOf = (goal, b) => ({ ...b, goal });
// the exit as a 2-minute talk (Harno C1 S1 length) where the lesson has no other 2-minute monologue (v5 G3: C1 talk ≥ 120 s)
const longExit = (b) => withData(b, { title: 'Väljumine: kaks minutit.', minSec: 90, maxSec: 120 });
// C1 plan §8 p. 6: a home text in 096 and 098 (with 091, 093, 094 = 5 of 8 lessons); in 097 the voice message and
// Harjuta are the homework and the text is optional
const OPTIONAL = 'Kohustuslik: häälsõnum 2 min ja Harjuta. Kodutekst on valikuline.';

const P096 = {
  goal: 'parandatud versioon, raadiosaade valeks osutunud hinnaprognoosist (kuulamine üks kord, Harno C1 L1 + L2), kindluse astme keel (kindlasti; tõenäoliselt; ei saa välistada, et …; vaevalt et …; kaudne kõneviis -vat; pidi = väidetavalt), riskihinnangu mustand ja intervjuu energiafirma esindajaga; kodus riskihinnang volikogule.',
  plan: [
    '0–5: parandatud versioon (häälsõnumi, meediapäeviku või seisukoha kolm märgitud lauset) + avaküsimus: „Milline prognoos — ilm, hinnad, eksam — on sind viimati alt vedanud?”',
    '5–9: tunni sõnad, kordamiseks teabetühimik, kaalukas, parandusteade',
    '9–28: raadiosaade: 2 min lünkade lugemist, salvestus ≈ 3,4 min üks kord, 10 lünka (1–3 sõna), kontroll koos',
    '28–34: mida kõnelejad teevad: 8 küsimust (vastus oma sõnadega) — õppija leiab ise kindluse astmed saatest, alles siis reeglikast',
    '34–37: reeglikast: kindel, tõenäoline, võimalik, ebatõenäoline, kellegi teise väide (-vat, pidi)',
    '37–46: olukorrad + konstruktsioon (9 lünka), „Sinu kord”',
    '46–54: riskihinnangu mustand: tagasiside ainult kindluse astmele (iga risk tõenäosuse ja mõjuga)',
    '54–70: intervjuu 7 min (ajakirjanik ↔ energiafirma esindaja varjatud infoga), 1 min üks aus lause klientidele, siis vahetus; abikaart / lisaväljakutse',
    '70–75: väljumine: 2 minutit — kuidas rääkida tulevikust ausalt',
    '75–83: enesehinnang, kodutöö (riskihinnang 220–260 sõna, hindamisjuhend), Harjuta',
    '83–90: puhver',
  ],
  short: 'saade üks kord, lüngad 1–6; kõnelejate tabelist 4 rida; vormiülesandest 6 rida; mustand 4 lauset; intervjuu 5 minutit ilma vahetuseta (firma esindaja oled sina).',
  extra: 'paarid saavad kolm liiga kindlat pealkirja („Elektri hind kukub!”, „Talv tuleb lumeta”, „Tehisaru võtab kõik tööd”) ja kirjutavad igaüks ümber ausaks lauseks: kindluse aste + üks tegur, millest tulemus sõltub.',
  errors: ['„vaevalt et hind tõuseb kindlasti” → vaevalt et hind tõuseb (vaevalt et juba ütleb kahtlust)', '„ettevõte lubavad” → ettevõte lubavat (-vat ei muutu isikuti)', '„ei saa välistada, et hind tõusta” → et hind tõuseb (et-lauses pöördeline vorm)', '„hind pidi püsida” → hind pidi püsima (pidama + ma-tegevusnimi)'],
};
const P097 = {
  goal: 'parandatud versioon, lühiloeng heast ettekandest (kuulamine üks kord, Harno C1 L3 mõte: märkmed ja peamõtted), sünteesi ja viitamise keel (mitu uuringut näitavad; … andmetel; … tuginedes; allikad kattuvad / lähevad lahku; samas hoiatab …; kõike kokku võttes), avangu mustand ja ettekanne töökoha konverentsil koos küsimuste vooruga; kodus häälsõnum, ettekande tekst soovi korral.',
  plan: [
    '0–5: parandatud versioon (riskihinnangu kolm märgitud lauset) + avaküsimus: „Milline ettekanne on sulle meelde jäänud — ja miks?”',
    '5–9: tunni sõnad, kordamiseks koormav, ligipääsetav, arusaamatus',
    '9–27: lühiloeng: 2 min märkmete raami lugemist, salvestus ≈ 3,6 min üks kord, 8 lünka (1–3 sõna), kontroll koos',
    '27–34: loengu peamõtted: 8 rida, igaüks ühe lausega oma sõnadega (Harno C1 L3 harjutus)',
    '34–37: reeglikast: allikad koos, viide, kattumine ja erinevus, pöördepunkt, lõpp',
    '37–46: olukorrad + konstruktsioon (9 lünka), „Sinu kord”',
    '46–54: avangu ja teesi mustand: tagasiside ainult sünteesile (allikad ühe mõtte ümber, mitte järjest)',
    '54–70: ettekanne 2 min + küsimuste voor 4 min (esineja ↔ kriitiline juhatuse liige varjatud infoga), siis vahetus; abikaart / lisaväljakutse',
    '70–75: väljumine: 2 minutit — mis on sünteesi ja kokkuvõtte vahe',
    '75–83: enesehinnang, kodutöö (häälsõnum 2 min + Harjuta; ettekande tekst 220–260 sõna soovi korral)',
    '83–90: puhver',
  ],
  short: 'loeng üks kord, lüngad 1–5; peamõtetest 4 rida; vormiülesandest 6 rida; mustand 4 lauset; ettekanne ja üks küsimus ilma vahetuseta (esineja oled sina).',
  extra: 'iga õppija saab kolm lühikest „allikat” (üks arv, üks tsitaat, üks hoiatus) ühel teemal ja sõnastab neist ühe sünteesiva lause („Mitu allikat näitavad, et …, samas hoiatab …”); kaaslane ütleb, kas see on süntees või kokkuvõte.',
  errors: ['„statistikaameti andmete järgi andmetel” → Statistikaameti andmetel (üks viide)', '„uuringule tuginedes selgus” → uuringule tuginedes teeme ettepaneku (des-vormi tegija = lause alus)', '„allikad kattuvad, et …” → kattuvad selles, et …', '„kokkuvõtteks võttes” → kokkuvõtteks / kõike kokku võttes'],
};
const P098 = {
  goal: 'parandatud versioon, artikkel e-kirjast, mis maksis firmale kliendi (Harno C1 R1: väide ↔ lõik), keeletäpsus (rektsioon: helistan teile, sõltub kogusest, huvitun tootest; arvsõna järel ainsuse osastav; eitus ja osastav sihitis, lõpetatud tegevus täissihitisega; tegusõna teisel kohal; des-vorm sama tegijaga), kirja parandamise mustand ja projekt: firma keelejuhend; kodus parandatud kiri ja selgitus.',
  plan: [
    '0–5: parandatud versioon (häälsõnumi või ettekande kolm märgitud lauset) + avaküsimus: „Milline viga on sul nii vana, et sa enam ei märka seda?”',
    '5–9: tunni sõnad, kordamiseks kahemõtteline, asesõna, koolon',
    '9–28: artikkel (10 min lugemist), 8 väidet lõikudele A–D (Harno C1 R1) ja 3 järeldusküsimust; küsi, millise lause järgi õppija lõigu valis',
    '29–34: kirja diagnoos: 6 lauset, veatüüp ja parandus (õppija sõnastab reegli ise)',
    '34–37: reeglikast: neli pilku enne saatmist + des-vorm',
    '37–46: olukorrad + konstruktsioon (9 lünka), „Sinu kord”',
    '46–54: kirja mustand: tagasiside ainult grammatikale (rektsioon, arvsõna, eitus, sõnajärg)',
    '54–70: projekt 8 min (kvaliteedijuht ↔ müügijuht varjatud infoga): viis reeglit keelejuhendisse, siis vahetus; abikaart / lisaväljakutse',
    '70–75: väljumine: 2 minutit — minu kõige visam viga ja plaan',
    '75–83: enesehinnang, kodutöö (parandatud kiri ja selgitus 220–260 sõna, hindamisjuhend), Harjuta',
    '83–90: puhver',
  ],
  short: 'artiklist lõigud A–C ja väited 1–6, järeldusküsimus 9; diagnoosist 4 rida; vormiülesandest 6 rida; mustand 4 lauset; projekt 5 minutit ilma vahetuseta (müügijuht oled sina).',
  extra: 'paarid vahetavad oma viimase kodutöö ja loevad seda „ühe pilguga” (ainult rektsioon või ainult eitus); iga leitud viga läheb kaaslase „Minu vead” nimekirja koos õige vormiga.',
  errors: ['„helistan teid” → helistan teile (helistama kellele)', '„kolm uued pakkumised” → kolm uut pakkumist (arvsõna järel ainsuse osastav)', '„me ei saanud teie tellimus” → tellimust (eituses osastav)', '„aruannet lugedes torkas mulle silma” → aruannet lugedes märkasin (des-vormi tegija = alus)'],
};

// the lesson 096 input: a NEW recording „…b” (Neurokõne) — a radio programme about an energy price forecast that failed
// (KeeleSepp text; the company and the people are invented)
const FORECAST_096 = [
  'Saatejuht: Tere õhtust, algab „Teadus ja ühiskond”! Kümme aastat tagasi avaldas üks energiaettevõte prognoosi, mille järgi pidi elektri hind järgmisel kümnendil püsima stabiilsena. Paar aastat hiljem tõusis hind mitu korda. Stuudios on riskianalüütik Anu Kask ja sama ettevõtte endine analüüsijuht Tarmo Lepp. Tarmo, mis tookord valesti läks?',
  'Tarmo: Kui aus olla, siis arvutused ei olnudki halvad. Me kasutasime viieteistkümne aasta andmeid ja kõik mudelid näitasid sama suunda. Viga oli mujal. Pressiteates oli üks lause: hind püsib stabiilsena. Ei mingit vahemikku, ei mingeid tingimusi. Ajakirjanikud kirjutasid, et ettevõte lubavat stabiilset hinda, ja nii see inimestele meelde jäigi.',
  'Saatejuht: Anu, kas probleem oli siis sõnastuses?',
  'Anu: Suuresti küll. Iga prognoos sisaldab ebakindlust, aga üks number jätab mulje kindlusest, mida tegelikult ei ole. Ausam oleks olnud öelda: kõige tõenäolisemalt jääb hind vahemikku kümme kuni viisteist senti, kuid ei saa välistada, et ootamatute sündmuste korral tõuseb see oluliselt. See lause ei kõla nii rahustavalt, aga see peab vastu ka siis, kui maailm muutub.',
  'Saatejuht: Kuulajad ütlevad sageli, et vahemik on lihtsalt viis vastutusest kõrvale hiilida.',
  'Anu: Ma mõistan seda kahtlust. Vahemik ilma selgituseta ongi tühi. Seepärast soovitan alati nimetada ka tegurid, mis võivad prognoosi muuta. Kui gaasi hind Euroopas jääb kõrgeks, liigume vahemiku ülemise piiri poole. Kui uued tuulepargid valmivad õigel ajal, jääme alumise piiri lähedale. Siis näeb kuulaja, millest tulemus sõltub.',
  'Tarmo: Ja siin on veel üks asi. Meil oli tegelikult olemas ka pessimistlik stsenaarium, kus hind kahekordistus. Aga juhatus leidis, et see hirmutab kliente, ja see jäi sisedokumenti.',
  'Saatejuht: Ehk siis teadsite riskist, aga ei rääkinud sellest?',
  'Tarmo: Me pidasime seda ebatõenäoliseks. Tagantjärele on selge, et ebatõenäoline ei tähenda võimatut.',
  'Anu: Just. Riski tuleb hinnata kahe mõõtme järgi: tõenäosus ja mõju. Mõni sündmus on väga ebatõenäoline, kuid kui see juhtub, on mõju tohutu. Pikk elektrikatkestus talvel on hea näide. Selliste riskide jaoks tuleb valmistuda, isegi kui keegi ei usu, et need lähiajal teostuvad.',
  'Saatejuht: Kas ekspert, kes tunnistab ebakindlust, ei tundu inimestele ebakompetentne?',
  'Anu: Paljud kardavad seda, aga uuringud näitavad pigem vastupidist. Usaldus kasvab, kui ekspert ütleb selgelt, mida teatakse ja mida mitte. Ja kui prognoosi tuleb muuta, tuleb seda teha avalikult ning selgitada, miks. Prognoosi uuendamine ei ole nõrkus, vaid märk, et uut infot võetakse tõsiselt.',
  'Tarmo: Meie õppisime selle kalli hinnaga. Täna avaldame prognoosi kolme stsenaariumina ja uuendame seda iga kolme kuu järel.',
  'Saatejuht: Viimane küsimus mõlemale: kas järgmisel talvel elektri hind tõuseb?',
  'Anu: Vaevalt et keegi oskab sellele ühe sõnaga vastata. Tõenäoliselt jääb hind praeguse lähedale, kuid külma talve korral on tõus võimalik.',
  'Tarmo: Mina ütleksin sama, ainult et nüüd ütlen ma ka seda, mida ma ei tea.',
  'Saatejuht: Aitäh mõlemale!',
];

// the lesson 097 input: a NEW recording „…b” (Neurokõne) — a short lecture of a speaking coach (one voice, narration;
// KeeleSepp text, the course participant is not named)
const LECTURE_097 = [
  'Tere! Täna räägin sellest, miks paljud hästi ettevalmistatud ettekanded ei jää kuulajatele meelde. Alustan ühe looga. Mõni aasta tagasi pidi üks meie kursuslane pidama kümneminutilise ettekande teemal, kas tehisaru teeb hariduse paremaks. Ta luges kuus artiklit, tegi kolmkümmend slaidi ja harjutas kodus mitu õhtut. Proovesinemisel juhtus aga see, mida näen igal aastal: ta tutvustas allikaid ükshaaval. Esimene artikkel ütleb seda, teine artikkel ütleb toda. Kümne minuti pärast küsisin publikult, mis oli ettekande põhimõte. Keegi ei osanud vastata.',
  'Probleem ei olnud teadmistes, vaid ülesehituses. Kursuslane tegi kokkuvõtte, mitte sünteesi. Kokkuvõte esitab allikad järjest, nii nagu need laual lebavad. Süntees ühendab allikad ühe mõtte ümber ja näitab, kus need kattuvad ja kus lähevad lahku. Kokkuvõte vastab küsimusele, mida keegi ütles. Süntees vastab küsimusele, mida see kõik koos tähendab.',
  'Kuidas sünteesini jõuda? Minu esimene soovitus kõlab lihtsalt, kuid seda järgitakse harva: alusta lõpust. Enne kui avad esimese allika, kirjuta üles üks lause: mida peab kuulaja mäletama nädal pärast ettekannet. See on sinu tees. Meie kursuslase tees oli lõpuks selline: tehisaru võib õppimist kiirendada, kuid ainult siis, kui õpetaja jääb juhiks.',
  'Teine soovitus puudutab allikaid. Ära küsi, mida iga allikas ütleb. Küsi, mida allikad koos sinu teesi kohta ütlevad. Kui kaks uuringut näitavad, et õpilased edenevad tehisaru abil kiiremini, ütle seda ühe lausega: mitu uuringut näitavad. Kui kolmas allikas hoiatab sõltuvuse eest, ära peida seda. Vastupidi, tee sellest oma ettekande pöördepunkt: samas hoiatavad mõned teadlased, et … Kuulaja usaldab esinejat, kes näitab ka teist poolt.',
  'Kolmas soovitus on avang. Esimesed kolmkümmend sekundit otsustavad, kas publik kuulab või vaatab telefoni. Ära alusta sõnadega „täna räägin teile”. Alusta küsimusega, üllatava arvuga või lühikese looga, nagu mina täna alustasin.',
  'Neljas soovitus: slaidid ei ole sinu märkmed. Kui slaidil on rohkem kui kümme sõna, hakkab publik lugema ja lõpetab kuulamise. Slaid peab näitama pilti või arvu, mida sõnadega on raske edasi anda.',
  'Viies soovitus puudutab lõppu. Halvim lõpp on „see oli kõik”. Hea lõpp tuleb tagasi algusse ja annab kuulajale ühe lause kaasa. Meie kursuslane lõpetas teises versioonis nii: tehisaru võib olla hea abiline, kuid õppimine jääb ikkagi inimese asjaks.',
  'Lõpuks küsimused. Paljud kardavad neid rohkem kui ettekannet ennast. Mul on kolm reeglit. Esiteks korda küsimus oma sõnadega: nii võidad aega ja näitad, et kuulasid. Teiseks vasta lühidalt, poole minutiga, mitte viiega. Kolmandaks, kui sa ei tea, ütle seda ausalt ja luba vastus hiljem saata. Ükski publik ei oota, et esineja teab kõike. Küll aga märkab iga publik, kui esineja püüab teadmatust varjata.',
  'Kokkuvõtteks: hea ettekanne ei ole allikate nimekiri, vaid üks mõte, mida allikad toetavad ja millega mõni neist vaidleb. Kui see mõte on selge, on ülejäänu tehnika. Aitäh!',
];

// the lesson 098 input: a NEW R1 text (KeeleSepp; the firm, the client and the people are invented) — the error types of
// the lesson come from it (C1 plan §8 p. 4: the grammar lesson's input is a real text)
const LETTER_098 = [
  '**A** Eelmisel kevadel kaotas üks Tartu väike logistikafirma oma suurima Soome kliendi. Põhjus ei olnud hind ega hilinenud saadetis, vaid üks e-kiri. Müügijuht, kes on eesti keelt õppinud kuus aastat ja räägib seda vabalt, kirjutas reede õhtul, kui tahtis nädala tööd kiiresti lõpetada, kliendi eesti keelt kõnelevale ostujuhile vastuse: „Eile me saime teie kirja. Ma helistan teid homme. Meil on kolm uued pakkumised. Hind sõltub koguse.” Ostujuht vastas viisakalt, et nad otsivad partnerit, kellega suhtlus oleks täpsem. Müügijuht oli šokis, sest tema arvates oli kiri arusaadav ja sisuliselt õige. Ja arusaadav see oligi. Ostujuhi jaoks ei olnud küsimus aga mõistmises, vaid muljes: kui firma ei leia aega oma kirja kontrollida, kas leiab ta aega kontrollida saatelehti?',
  '**B** Firma juht palkas pärast juhtumit keelekonsultandi, kes vaatas läbi kolme kuu kirjavahetuse. Tema esimene järeldus üllatas kõiki: vigu ei olnud palju, kuid samad vead kordusid ikka ja jälle. Ligi kolmesaja kirja peale leidis ta umbes sada viga. Neli veatüüpi moodustasid peaaegu kõik vead. Esiteks rektsioon ehk see, millist käänet tegusõna nõuab: helistatakse kellelegi, mitte kedagi, ja miski sõltub millestki. Teiseks ühildumine arvsõna järel: kolm uut pakkumist, mitte kolm uued pakkumised. Kolmandaks sihitise kääne eituses: me ei saanud tellimust, mitte tellimus. Neljandaks sõnajärg: kui lause algab sõnaga eile, tuleb tegusõna kohe järele. Konsultandi sõnul ei ole need algaja vead, vaid kogenud õppija vead, mis on kinnistunud, sest keegi ei ole neid aastaid parandanud.',
  '**C** Kust sellised vead tulevad? Konsultant nimetab kolm põhjust. Esimene on emakeele mõju: kui emakeeles käib tegusõna juurde teine kääne, kipub sama kääne tulema ka eesti lausesse. Teine põhjus on kiirus. Kiirustades kirjutab inimene nii, nagu ta räägib, ja suulises kõnes ei pane keegi neid vigu tähele, sest kuulaja jälgib sisu, mitte vorme. Kolmas põhjus on konsultandi meelest kõige huvitavam: ülekorrektsus. Õppija, kes on kuulnud, et sihitis on eesti keeles sageli osastavas, hakkab osastavat kasutama ka seal, kus peaks olema täissihitis. Nii kirjutab ta „lõpetasin aruannet”, kuigi aruanne on tegelikult valmis. Kõik kolm põhjust näitavad, et viga ei ole juhuslik, vaid õppija enda reegel, mis on peaaegu õige.',
  '**D** Konsultandi soovitus oli lihtne ja odav. Iga tähtsam kiri loetakse enne saatmist läbi neli korda, iga kord ainult ühe pilguga: kõigepealt tegusõnad ja nende käänded, siis arvsõnad, siis eitus ja lõpuks lause algus. Lisaks peab iga töötaja oma vigade päevikut, kuhu kirjutab üles korduvad vead koos õige vormiga. Esimesel kuul tundus see paljudele tüütu ja aeganõudev. Firma juht rõhutas siiski, et juhend on tööriist, mitte karistus. Kolme kuu pärast oli korduvaid vigu poole vähem ja müügijuht ütles, et kirjutab nüüd isegi kiiremini, sest ei pea enam kahtlema. Soome klient tagasi ei tulnud, kuid sügisel sõlmis firma lepingu kahe uue kliendiga. Konsultant lisab muigega, et kursusel oli ka teine kasu: kolleegid hakkasid üksteise kirju lugema ja vigu pigem naljaga kui häbiga parandama.',
];

// ---- the full mocks 099 and 100 (Harno C1, V5.mocks.c1): the v3 sheets stay, now marked as assessments — the
// listening is locked (L1 news ≤ 3 min twice, L2 and L3 once), the thresholds are named one way (Harno 60 %, KeeleSepp
// 70 % / 80 %), and 100's speaking part 1 + 6 sentences are the parallel of the module's cold task 091_d_cold / _coldw
const ESC = (t) => JSON.stringify(String(t)).slice(1, -1);
const swap = (from, to) => (b) => {
  const json = JSON.stringify(b.data);
  if (!json.includes(ESC(from))) throw new Error(`${b.id}: tekst „${from}” puudub`);
  return { ...b, data: JSON.parse(json.split(ESC(from)).join(ESC(to))) };
};
const locked = (plays) => (b) => withData(b, { plays, lockPlays: true });
function mockOf(lessonId, { edits = {}, before = {}, after = {}, harno = {}, ...extra }) {
  const old = OLD_B[lessonId];
  const out = { ...old, assessment: true, ...extra };
  ['discover', 'practice', 'transfer'].forEach((p) => {
    out[p] = (old[p] || []).flatMap((b) => {
      const edited = edits[b.id] ? edits[b.id](b) : b;
      const one = harno[b.id] ? tag(edited, { harno: harno[b.id] }) : edited;
      return [...(before[b.id] || []), one, ...(after[b.id] || [])];
    });
  });
  const missing = [...Object.keys(edits), ...Object.keys(before), ...Object.keys(after), ...Object.keys(harno)].filter((id) => !['discover', 'practice', 'transfer'].some((p) => (old[p] || []).some((b) => b.id === id)));
  if (missing.length) throw new Error(`${lessonId}: plokke ${missing.join(', ')} ei ole`);
  return out;
}
// the exam part headers (timing for final-shape V6) and the Harno formats of the mock tasks
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
const MOCK_PARTS = (n) => ({
  [`c1_${n}_d_how`]: [PART(`c1_${n}_d_lpart`, 'L', { minutes: 45, points: 27, tasks: 3, note: 'Uudised (2×), vestlus või saade (1×), loeng (1×) ja 10 peamõtet. 27 punkti → 25 punkti skaalale.' })],
  [`c1_${n}_p_how`]: [PART(`c1_${n}_p_rpart`, 'R', { minutes: 60, points: 34, tasks: 3, note: 'Artikkel ja 12 väidet, lausetega lüngad, teabetekst ja 12 lühivastust. 34 punkti → 25 punkti skaalale.' })],
});
const MOCK_HARNO = (n, w2) => ({
  [`c1_${n}_d_l1`]: 'L1', [`c1_${n}_d_l2`]: 'L2', [`c1_${n}_d_c2`]: 'L2', [`c1_${n}_d_l3`]: 'L3', [`c1_${n}_d_ideas`]: 'L3',
  [`c1_${n}_p_r1t`]: 'R1', [`c1_${n}_p_r2`]: 'R2', [`c1_${n}_p_r3`]: 'R3',
  [`c1_${n}_t_w1`]: 'W1', [`c1_${n}_t_w2`]: w2, [`c1_${n}_t_talk`]: 'S1', [`c1_${n}_t_disc`]: 'S2',
});
const W_PART = (n) => PART(`c1_${n}_t_wpart`, 'W', { minutes: 90, points: 24, tasks: 2, note: 'Andmete kokkuvõte (umbes 180 sõna, arvamuseta) ja arvamuslugu (220–260 sõna, mitte rohkem). 24 punkti → 25 punkti skaalale.' });
const S_PART = (n) => PART(`c1_${n}_t_spart`, 'S', { minutes: 17, points: 20, tasks: 2, note: 'Osa 1: sõnavõtt 2 minutit pärast 3-minutilist ettevalmistust ja küsimus. Osa 2: arutelu paaris umbes 7 minutit. 20 punkti → 25 punkti skaalale.' });
const EXTRA_OFF = 'C1 mock (2026-12-09): only the Harno C1 exam parts stay on the mock sheet; the extra summary of the article goes to Harjuta (docs/C1_V6_PLAN.md §3 p. 5)';
const THRESHOLDS = 'Harno: sooritatud alates 60 % ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 %.';
const PLAYS_099 = 'Salvestus mängib nii mitu korda, kui ülesandes on kirjas (osa 1 kaks korda, osad 2 ja 3 üks kord); seda ei peatata.';
const MOCK_099 = {
  harno: MOCK_HARNO('099', 'W2a'),
  before: { ...MOCK_PARTS('099'), c1_099_t_w1: [W_PART('099')], c1_099_t_intro: [S_PART('099')] },
  edits: {
    c1_099_p_say: (b) => hide(b, EXTRA_OFF),
    c1_099_p_r3: (b) => teach(withData(b, { passage: String(b.data.passage).split('\n').filter(Boolean).join('\n\n') }), 'Lugemise osa 3, umbes 20 minutit: õppija loeb ja vastab üksi, sõnaraamatuta; sina kontrollid võtmega (osaliselt õige vastus annab 0 punkti). Üks-ühele samamoodi.'),
    c1_099_t_disc: (b) => teach(b, 'Rääkimise osa 2, umbes 7 minutit paaris. Üks-ühele: arutelupartner oled sina — võta kaardi B seisukoht, hoia sõna lühidalt ja anna seda edasi; hinda õppijat juhendi järgi.'),
    c1_099_d_how: swap('Õpetaja loeb tekstid ette. Küsimusi ei saa kuulamise ajal uuesti esitada.', PLAYS_099),
    c1_099_d_l1: locked(2),
    c1_099_d_l2: locked(1),
    c1_099_d_l3: locked(1),
    c1_099_t_score: swap('Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.', `Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti. ${THRESHOLDS}`),
  },
};
const MOCK_100 = {
  harno: MOCK_HARNO('100', 'W2b'),
  before: { ...MOCK_PARTS('100'), c1_100_t_w1: [W_PART('100')], c1_100_t_talk: [S_PART('100')] },
  edits: {
    c1_100_p_sum: (b) => hide(b, EXTRA_OFF),
    c1_100_t_disc: (b) => teach(b, 'Rääkimise osa 2, umbes 7 minutit paaris. Üks-ühele: arutelupartner oled sina — võta kaardi B seisukoht, hoia sõna lühidalt ja anna seda edasi; hinda õppijat juhendi järgi.'),
    c1_100_d_how: swap('Õpetaja loeb tekstid ette. Enne iga osa loe ülesanded läbi.', 'Salvestus mängib nii mitu korda, kui ülesandes on kirjas, ja seda ei peatata. Enne iga osa loe ülesanded läbi.'),
    c1_100_d_l1: locked(2),
    c1_100_d_l2: locked(1),
    c1_100_d_l3: locked(1),
    c1_100_t_talk: (b) => teach(withData(b, {
      title: 'Rääkimine 1: sõnavõtt (2 minutit) ja küsimus.',
      instruction: 'Tutvusta end ühe minutiga. Siis sinu väide: „Tehnoloogiafirmad peaksid ise avalikult selgitama, kuidas nende tehisaru otsustab.” Mõtle 3 minutit, räägi 2 minutit.',
      questions: ['Kas oled väitega nõus, osaliselt nõus või ei ole nõus? Põhjenda.', 'Too üks näide: tehnoloogia, mida sa ise kasutad, või moodulist tuttav juhtum.', 'Nimeta üks vastuargument ja vasta sellele.', 'Vasta kaaslase küsimusele: „Kas tavainimene saaks sellisest selgitusest üldse aru?”'].join('\n'),
      tipTitle: '',
      tipText: '',
      minSec: 120,
      maxSec: 150,
    }), 'Rääkimise osa 1 = mooduli külma ülesande paralleel (est-c1-091, „Kas teadlased peaksid oma tulemusi ise meedias selgitama või jätma selle ajakirjanikele?”): sama vorm (väide, 3 min mõtlemist, 2 min rääkimist, ilma fraasideta), uus teema mooduli teisest poolest (tehisaru ja vastutus). Ära aita. Hinda juhendi järgi ja võta kõrvale 091 märkmed: seisukoht esimeses lauses, põhjendused ja näide, mööndus, sidendid, korduvad vead. Ütle üks tugevus ja üks järgmine samm.'),
    c1_100_t_score: swap('Kokku: … / 100. Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti.', `Kokku: … / 100. Eksam on sooritatud, kui kokku on vähemalt 60 punkti 100-st ja ükski osaoskus ei ole 0 punkti. ${THRESHOLDS}`),
  },
  after: {
    c1_100_t_talk: [teach(tag({ ...B.letter('c1_100_t_coldw', 'Lõpuks kirjalikult: 6 lauset (punkte ei anna).', 'Kas tehnoloogiafirmad peaksid ise selgitama, kuidas nende tehisaru otsustab? Kirjuta kuus lauset: seisukoht, üks näide ja üks vastuargument. Ilma abita.', '', '', [50, 110]), goal: 'g_use' }, { task: 'W14', level: 3 }),
      'Kirjalik paralleel, 8 minutit: sama vorm mis est-c1-091 „Külm algus kirjalikult”, uus teema. Ära aita. Pane leht kõrvuti 091 lehega ja märgi kolm muutust (seisukoht esimeses lauses, mööndus, sidendid, kindluse aste) ja üks korduv viga. Punkte ei anna; tulemus läheb õppija pildile.')],
  },
};

export const LESSONS_B = {
  'est-c1-096': retire('est-c1-096', {
    title: 'Prognoos ja ebakindlus',
    canDo: 'Ma saan ühe kuulamisega aru raadiosaatest valeks osutunud prognoosist, väljendan kindluse astet täpselt (tõenäoliselt; ei saa välistada, et …; vaevalt et …; -vat), küsin intervjuus prognoosijalt täpseid vastuseid ja kirjutan kodus 220–260-sõnalise riskihinnangu.',
    template: 'v4',
    teacherPage: P096,
    discover: [
      teach(revision('c1_096_d_rev', 'est-c1-095', 'häälsõnumis, meediapäevikus või seisukohas', 'G06'), `${planNote(P096)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Milline prognoos — ilm, hinnad, eksam — on sind viimati alt vedanud?”`),
      tag(withReview(B.vocab('c1_096_d_vocab', 'Tunni sõnad.', ['prognoos — hinnang selle kohta mis tulevikus juhtub', 'vahemik — kahe piiri vaheline ala näiteks kümme kuni viisteist senti', 'pessimistlik — selline mis ootab halvemat tulemust', 'tegur — asjaolu mis mõjutab tulemust', 'tõenäosus — kui suur on võimalus et midagi juhtub', 'välistama — kindlalt ütlema et midagi ei saa juhtuda', 'teostuma — päriselt juhtuma', 'mõju — see kuidas sündmus inimesi või asju muudab', 'ülemine piir — vahemiku suurim väärtus', 'sisedokument — dokument mis on ainult asutuse töötajatele', 'tagantjärele — hiljem kui asi on juba juhtunud', 'uuendama — uue info põhjal muutma']),
        ['teabetühimik', 'kaalukas', 'parandusteade']), { topic: ['prognoos', 'vahemik', 'pessimistlik', 'tegur', 'tõenäosus', 'välistama', 'teostuma', 'mõju', 'ülemine piir', 'sisedokument', 'tagantjärele', 'uuendama'] }),
      teach(tag(withData(B.listening('c1_096_d_forecastb', 'Kuulamine: raadiosaade „Teadus ja ühiskond”.', 'Kuulad saadet ainult üks kord. Märgi kuulamise ajal arvud ja tingimused ning täida lüngad 1–3 sõnaga. Võid kasutada oma sõnu.', FORECAST_096, [
        'Kümme aastat tagasi avaldatud prognoosi järgi pidi elektri hind püsima järgmisel kümnendil [stabiilsena|muutumatuna|samal tasemel].',
        'Endise analüüsijuhi sõnul kasutati prognoosi koostamisel [viieteistkümne aasta|15 aasta] andmeid.',
        'Pressiteates ei olnud vahemikku ega [tingimusi|ühtegi tingimust], oli ainult üks kindel lause.',
        'Ajakirjanike sõnastuses ettevõte [lubavat|lubas] klientidele järgmisteks aastateks stabiilset hinda.',
        'Riskianalüütiku ausama sõnastuse järgi jääb hind kõige tõenäolisemalt vahemikku kümme kuni [viisteist senti|15 senti].',
        'Kuulajate meelest on vahemik sageli lihtsalt viis [vastutusest kõrvale hiilida|vastutusest pääseda].',
        'Kui gaasi hind Euroopas jääb kõrgeks, liigub elektri hind vahemiku [ülemise piiri|kõrgema piiri] poole.',
        'Pessimistlik stsenaarium jäi ettevõtte [sisedokumenti|sisedokumentidesse], sest juhatus kartis kliente hirmutada.',
        'Riskianalüütiku järgi tuleb iga riski hinnata kahe mõõtme järgi: tõenäosus ja [mõju|tagajärjed].',
        'Praegu uuendab ettevõte oma hinnaprognoosi regulaarselt iga [kolme kuu|kvartali] järel.',
      ], 'g_read'), { plays: 1 }), { task: 'L10', level: 1, harno: 'L1' }),
        'Kuulamine, 19 minutit (Harno C1 L1, C1 plaan §8 p. 1: saade üle 3 minuti 1×; tunni eksaminurk): 2 min — loe lüngad läbi ja ennusta vastuseid. Salvestus ≈ 3,4 min, kuulatakse üks kord. Siis 4 min lünki, kontroll koos: millal ütleb analüüsijuht ise, mida ta ei tea? Lünkades loe õigeks ka sama mõte oma sõnadega. Uus Neurokõne salvestis c1_096_d_forecastb (vana juhtum c1_096_d_read on peidetud, plokk alles). Saade on KeeleSepa õppetekst, ettevõte ja inimesed on väljamõeldud. Kordamissõnad (teabetühimik, kaalukas, parandusteade) on intervjuu kaartidel.'),
      teach(tag(B.table('c1_096_d_moves', 'Kuulamine: mida kõnelejad teevad?', 'Mida kõneleja teeb või arvab? Vasta kuuldu ja märkmete põhjal 1–5 sõnaga.', 'Küsimus, Vastus', [
        'Miks alustab endine analüüsijuht oma vastust sõnadega „kui aus olla”? | [tunnistab ebamugavat tõde/valmistub viga tunnistama]',
        'Mida tahab ta öelda lausega „ei mingit vahemikku, ei mingeid tingimusi”? | [kritiseerib oma ettevõtte teadet/näitab vea põhjust]',
        'Kuidas reageerib riskianalüütik kuulajate kahtlusele vahemiku kohta? | [möönab osaliselt/nõustub, kuid lisab tingimuse]',
        'Milleks toob riskianalüütik näite gaasi hinnast ja uutest tuuleparkidest? | [näitab, millest tulemus sõltub/selgitab tegureid]',
        'Mida teeb saatejuht küsimusega „teadsite riskist, aga ei rääkinud sellest”? | [esitab terava järelküsimuse/paljastab vastuolu]',
        'Kuidas suhtub analüüsijuht tagantjärele oma juhatuse tollasesse otsusesse? | [kriitiliselt/peab seda veaks]',
        'Miks toob riskianalüütik näiteks pika elektrikatkestuse talvel? | [ebatõenäoline, kuid suure mõjuga/näitab mõju tähtsust]',
        'Mida tahab analüüsijuht öelda viimase lausega saate lõpus? | [on õppinud ausust/tunnistab nüüd ebakindlust]',
      ], 'g_read'), { task: 'L12', level: 2 }), 'Kõnelejate tegevus (Harno C1 L2 mõte, avatud vastusega), 6 minutit: küsimused küsivad, mida kõneleja teeb või arvab, mitte sõna salvestusest; sisuliselt õige vastus oma sõnadega on õige. Õppija leiab siin ise kindluse astmed (tõenäoliselt, ei saa välistada, vaevalt et), alles siis tuleb reeglikast.'),
    ],
    practice: [
      teach(B.notice('c1_096_d_notice2', 'Märka: kindluse aste ja kellegi teise väide.', [
        'Kindel: **kindlasti** · **kahtlemata** · **on selge, et** hind sõltub gaasist.',
        'Tõenäoline: hind jääb **tõenäoliselt** / **kõige tõenäolisemalt** praeguse lähedale.',
        'Võimalik: **ei saa välistada, et** hind tõuseb (et + pöördeline vorm) · tõus on **võimalik**.',
        'Ebatõenäoline: **vaevalt et** keegi oskab vastata (vaevalt et + tavaline sõnajärg, ilma „kindlasti”).',
        'Kellegi teise väide: ettevõte **lubavat** stabiilset hinda (-vat, kõigis isikutes sama) · hind **pidi** püsima stabiilsena (= väidetavalt).',
      ], 'full'), 'Reeglikast, 3 minutit. Read on saatest. Rõhuta: kindluse sõna valitakse selle järgi, kui kindel kõneleja tegelikult on; „ei saa välistada, et …” ja „vaevalt et …” järel on tavaline et-lause; kaudne kõneviis -vat ütleb, et väide on kellegi teise oma ja kõneleja ei vastuta selle eest (ta olevat, nad lubavat); „pidi + -ma” = väidetavalt. Lase õppijal öelda sama prognoos kolmel kindluse astmel.'),
      teach(purpose(tag(B.gaps('c1_096_p_degree', 'Olukord ja konstruktsioon.', 'Iga rida on olukord, kus räägid tulevikust või kellegi väitest. Kirjuta lünka sobiv vorm. Viimane rida on sinu kord.', [
        'Kolleeg küsib, kas projekt valmib tähtajaks, ja sa oled pigem kindel. — Projekt valmib [tõenäoliselt] (tõenäoline) märtsi lõpuks, kui tarnijad ei hiline. (tõenäoline)',
        'Naaber kardab, et vesi külmub ühe külma ööga torudes. — [Vaevalt] et torud ühe ööga külmuvad, kuid kraani tasub lahti jätta. (ebatõenäoline)',
        'Ülemus küsib sinult, kas kliente võib sügisel tulla rohkem. — Ei saa [välistada] (välistama), et klientide arv kasvab sügisel kolmandiku võrra. (võimalik)',
        'Edastad koosolekul firma väite, mida sa ise ei usu. — Firma esindaja sõnul [olevat] (olema) uus süsteem täiesti turvaline. (kellegi teise väide)',
        'Räägid kolleegile ajalehest loetud linnavalitsuse lubadusest. — Linn [lubavat] (lubama) uued bussipeatused talveks valmis ehitada. (kellegi teise väide)',
        'Selgitad sõbrale, mida telefoni reklaam sulle väitis. — Uus telefon [pidi] (pidama) laadima viie minutiga, kuid tegelikult kulub pool tundi. (väidetavalt)',
        'Teatad elanikele, millest sinu küttehinna prognoos sõltub. — Kui talv tuleb külm, [liigub] (liikuma) hind vahemiku ülemise piiri poole. (tegur)',
        'Esitad juhatusele riski, millesse keegi ei usu. — Pikk elektrikatkestus on küll [ebatõenäoline] (tõenäoline, vastand), kuid selle mõju oleks suur. (risk)',
        'Tunnistad klientidele, et sinu meeskonna prognoos muutus. — Uute andmete põhjal oleme prognoosi [täpsustanud] (täpsustama), sest gaasi hind tõusis. (uuendamine)',
        'Sinu kord — üks prognoos sinu tööst või elust (palk, üür, eksam, ilm): [… tõenäoliselt …, kuid ei saa välistada, et …|Vaevalt et …|… olevat …] … (kirjuta terve lause endast)',
      ], '', 'full', 'g_notice'), { task: 'G03', level: 2 }), 'Räägid tulevikust nii, et kuulaja teab, kui kindel sa oled.'),
        'Olukord + konstruktsioon (v6 G26), 9 minutit: vihjes on rea nimi (tõenäoline, võimalik, kellegi teise väide), sulgudes algvorm — vormi toodab õppija ise. Kontrolli, et „vaevalt et” järel ei ole „kindlasti”, „ei saa välistada, et” järel on pöördeline vorm, -vat ei muutu isikuti (firma olevat, nad olevat) ja „pidi” järel on ma-vorm. „Sinu kord”: terve lause oma elust; see võib minna riskihinnangusse. Need olukorrad lähevad ka õppija Harjutasse.'),
      // the draft is the beginning of the letter to the council: guidedletter with its opening, 80–120 words
      teach(tag({ ...B.letter('c1_096_p_draft', 'Mustand tunnis: riskihinnang (10 minutit).', 'Sinu vald koostab kriisiplaani. Kirjuta volikogule riskihinnangu algus: kaks riski, nende tõenäosus ja mõju.', 'Lugupeetud volikogu!', '', [80, 120]), goal: 'g_use' }, { task: 'W12', level: 3 }),
        'Mustand tunnis, 10 minutit (v6 G16): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — kindluse aste (iga risk on tõenäosuse ja mõjuga, mitte „kindlasti” ega „kunagi”; tõenäoliselt, ei saa välistada, vaevalt et). Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris loeb kaaslane mustandi ja ütleb hindamisjuhendi selle rea järgi ühe tugevuse ja ühe paranduse.'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(withData(withInstruction(O('est-c1-096', 'c1_096_p_press'), 'Intervjuu, 7 minutit. Ajakirjanik küsitleb energiafirma esindajat uue hinnaprognoosi kohta. Kumbki teab midagi, mida teine ei tea.'), {
        title: 'Intervjuu: uus hinnaprognoos',
        roleA: 'Oled maakonnalehe ajakirjanik. Eelmine prognoos lubas stabiilset hinda ja lugejad tundsid end petetuna; toimetusse tuli sadu kirju. Küsi, mis on uues prognoosis teisiti, millest hind sõltub ja mis on halvim stsenaarium. Nõua kindluse astet: „Kas tõenäoliselt või kindlasti?” Küsi ka, kas see intervjuu on parandusteade või uus lubadus. Kirjuta lõpus üks aus lause lugejatele.',
        roleB: 'Oled energiafirma esindaja. Uus prognoos: kõige tõenäolisemalt 10–15 senti kilovatt-tunni eest; tegurid on gaasi hind Euroopas ja kahe tuulepargi valmimine; prognoosi uuendatakse iga kolme kuu järel. Pärast eelmist kriisi oli lugejatel pikk teabetühimik ja see oli kaalukas viga. Varjatud info: sisedokumendis on pessimistlik stsenaarium — külma talve ja gaasikriisi korral hind kahekordistub (tõenäosus umbes üks kümnest). Ütle see alles siis, kui ajakirjanik küsib halvima stsenaariumi kohta.',
        hiddenInfo: true,
        phrasesA: 'Kas tõenäoliselt või kindlasti?\nMillest hind sõltub?\nMis on halvim stsenaarium?',
        phrasesB: 'Kõige tõenäolisemalt …\nEi saa välistada, et …\nPeamised tegurid on …',
      })), 'Intervjuu: küsid ja vastad nii, et kindluse aste on igas lauses selge.'),
      'interview', ['Kõige tõenäolisemalt …, kuid ei saa välistada, et …', 'Hind sõltub eelkõige sellest, kas …', 'Teie firma lubavat … — kas see on tõsi?'],
      'Leia varjatud halvim stsenaarium ja sõnastage koos üks aus lause lugejatele: tõenäosus, mõju ja mida klient saab juba täna teha.', { task: 'S09', fluency: true }),
        'Põhiülesanne (interview), 16 minutit: 1 min kaartide lugemist, 7 min intervjuud, 1 min ühine aus lause lugejatele, siis vahetage rollid (teine olukord: linna ühistranspordi piletihinna prognoos; ajakirjanik ↔ transpordiameti juht; varjatud info: kahe bussiliini sulgemine on juba arutlusel). Varjatud info (pessimistlik stsenaarium) tuleb välja ainult siis, kui ajakirjanik küsib halvima juhtumi kohta — hea ajakirjanik küsib. Õnnestunud, kui iga prognoos on vahemiku ja kindluse astmega, tegurid on nimetatud ja lõpulause ütleb ka halvima stsenaariumi tõenäosuse. Kordamissõnad (teabetühimik, kaalukas, parandusteade) on kaartidel. Üks-ühele: firma esindaja oled sina.'),
      goalOf('g_notice', longExit(exitTalk('c1_096_t_exit', 'Räägi kaks minutit: kuidas rääkida tulevikust ausalt? Too näide raadiosaatest ja oma elust.', ['Kindel / tõenäoline / võimalik … → vahemik ja tegurid … → ebatõenäoline, kuid suure mõjuga … → kokkuvõtteks …'], 'Kas õppija eristab vähemalt kolme kindluse astet, nimetab tegurid ja kasutab „ei saa välistada, et …” või „vaevalt et …” õigesti?', 'S11'))),
      selfCheck('c1_096_t_self', ['Sain saatest ühe kuulamisega aru ja tean, mida kõnelejad tegid.', 'Valisin kindluse astme täpselt (tõenäoliselt; ei saa välistada, et …; vaevalt et …; -vat).', 'Intervjuus leidsin varjatud info ja sõnastasime ausa lause lugejatele.'], 'Prognoos aus', 'Ma hindan riski'),
      writingRubric('c1_096_t_crit', 'Hindamisjuhend: riskihinnang (12 punkti).', 'Piiripealne näidis (7/12): hinnang on 240 sõna ja nimetab neli riski, kuid kolme puhul on „kindlasti” või „kunagi” („Üleujutus tuleb kindlasti”, „Küberrünnakut meil kunagi ei tule”), mõju ja tõenäosus on segamini ning prioriteeti ei põhjendata. Hinnang: ülesanne 1, ülesehitus 2, sõnavara 2, grammatika 2 („ei saa välistada, et rünnak tulla”). Mida parandada: iga risk tõenäosuse ja mõjuga, täpne kindluse aste, prioriteet koos põhjusega.'),
      tag(homeTask(homeLines(purpose(B.examWriting('c1_096_t_writeb', 'Kodus: riskihinnang volikogule (220–260 sõna).', `Lõpeta mustand: neli riski (tõenäosus ja mõju), millised vajavad kõige rohkem tähelepanu ja mida teha juba täna. ${HARJUTA}`, 'riskihinnang', { words: [220, 260] }), 'Harno C1 kirjutamise 2. osa mõte: arutlev tekst, mis kaalub tõenäosust ja mõju.'), 10)), { task: 'W12', main: true }),
    ],
  }),

  'est-c1-097': retire('est-c1-097', {
    title: 'Avalik ettekanne ja allikate süntees',
    canDo: 'Ma kuulan ühe korra lühiloengut ja kirjutan selle peamõtted, ühendan allikad ühe mõtte ümber (mitu uuringut näitavad; … andmetel; samas hoiatab …), esitlen 2-minutilist ettekannet ja vastan küsimustele lühidalt ning ausalt.',
    template: 'v4',
    teacherPage: P097,
    discover: [
      teach(revision('c1_097_d_rev', 'est-c1-096', 'riskihinnangus või selle mustandis', 'G03'), `${planNote(P097)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Milline ettekanne on sulle meelde jäänud — ja miks?”`),
      tag(withReview(B.vocab('c1_097_d_vocab', 'Tunni sõnad.', ['süntees — mitme allika ühendamine ühe mõtte ümber nii et kuulaja näeb tervikut', 'tees — ettekande peamine väide mida kuulaja peab pärast mäletama', 'avang — ettekande esimesed sekundid mis äratavad publiku tähelepanu', 'allikas — uuring artikkel või andmed millele esineja oma väites toetub', 'kattuma — ühte langema näiteks kui kaks uuringut näitavad sama tulemust', 'lahku minema — erinevaks muutuma näiteks kui allikad jõuavad eri järeldusele', 'pöördepunkt — koht kus ettekande mõte pöörab teisele poolele', 'publik — inimesed kes saalis või ekraani taga esinejat kuulavad', 'slaid — ekraanil näidatav leht millel on pilt arv või paar sõna', 'proovesinemine — esinemine sõpradele või kolleegidele enne päris ettekannet', 'teadmatus — olukord kus esineja ei tea küsimusele vastust', 'meeldejääv — selline mõte või lause mida on kerge meelde jätta']),
        ['koormav', 'ligipääsetav', 'arusaamatus']), { topic: ['süntees', 'tees', 'avang', 'allikas', 'kattuma', 'lahku minema', 'pöördepunkt', 'publik', 'slaid', 'proovesinemine', 'teadmatus', 'meeldejääv'] }),
      teach(tag(withData(B.listening('c1_097_d_lectureb', 'Kuulamine: lühiloeng „Kokkuvõte ei ole süntees”.', 'Kuulad loengut ainult üks kord. Tee märkmeid ja täida märkmete raamis lüngad 1–3 sõnaga. Võid kasutada oma sõnu.', LECTURE_097, [
        'Kursuslane luges oma kümneminutilise ettekande jaoks läbi [kuus artiklit|6 artiklit] ja tegi kolmkümmend slaidi.',
        'Proovesinemisel tutvustas ta oma allikaid publikule [ükshaaval|ükshaaval järjest|järjest] ja keegi ei mäletanud põhimõtet.',
        'Lektori sõnul esitab kokkuvõte allikad järjest, kuid süntees ühendab need [ühe mõtte ümber|üheks mõtteks].',
        'Lektori esimese soovituse järgi tasub ettekande ettevalmistust alustada [lõpust|teesist], enne kui avad esimese allika.',
        'Kolmanda allika hoiatust ei tasu peita, vaid selle võib esineja teha oma ettekande [pöördepunktiks|pöördepunkt].',
        'Lektori sõnul otsustavad avangus esimesed [kolmkümmend sekundit|30 sekundit], kas publik kuulab.',
        'Kui slaidil on rohkem kui [kümme sõna|10 sõna], hakkab publik lugema ja lõpetab kuulamise.',
        'Küsimuste voorus tasub igale küsimusele vastata lühidalt, umbes [poole minutiga|30 sekundiga], mitte viiega.',
      ], 'g_read'), { plays: 1 }), { task: 'L04', level: 1, harno: 'L2' }),
        'Kuulamine, 18 minutit (Harno C1 L2/L3 mõte: pikem salvestus 1×, märkmed, siis peamõtted; C1 plaan §8 p. 1; tunni eksaminurk): 2 min — loe märkmete raam läbi. Salvestus ≈ 3,6 min, kuulatakse üks kord; õppija teeb märkmeid. Siis 3 min lünki, kontroll koos. Lünkades loe õigeks ka sama mõte oma sõnadega. Uus Neurokõne salvestis c1_097_d_lectureb (vana juhtum c1_097_d_read on peidetud, plokk alles). Loeng on KeeleSepa õppetekst, kursuslane on nimeta. Kordamissõnad (koormav, ligipääsetav, arusaamatus) on ettekande kaartidel.'),
      teach(tag(B.table('c1_097_d_ideas', 'Kuulamine: loengu peamõtted.', 'Kirjuta märkmete põhjal iga küsimuse juurde peamõte ühe lühikese lausega (kuni 8 sõna). Õigekirja ei hinnata.', 'Küsimus, Peamõte', [
        'Miks ei jäänud kursuslase esimene ettekanne publikule meelde? | [allikad olid ükshaaval, ühist mõtet polnud/see oli kokkuvõte, mitte süntees]',
        'Mis on lektori järgi kokkuvõtte ja sünteesi peamine vahe ettekandes? | [kokkuvõte loetleb, süntees ühendab/süntees ütleb, mida see koos tähendab]',
        'Miks soovitab lektor alustada ettevalmistust teesist? | [tees ütleb, mida kuulaja peab mäletama/allikad hakkavad teesi teenima]',
        'Miks ei tasu vastuväitega allikat ettekandes peita? | [kuulaja usaldab esinejat, kes näitab teist poolt/see teeb ettekande usaldusväärseks]',
        'Milline on lektori meelest hea ettekande lõpp ja mida see kuulajale annab? | [tuleb tagasi algusse ja annab ühe lause/üks meeldejääv lause]',
        'Mida peaks esineja tegema, kui ta küsimusele vastust ei tea? | [ütleb ausalt ja saadab vastuse hiljem/tunnistab ja lubab hiljem vastata]',
        'Mida tahab lektor öelda lausega „ülejäänu on tehnika”? | [kõige tähtsam on selge mõte/sisu on olulisem kui vorm]',
        'Miks alustas lektor ise oma loengut ühe lühikese looga kursuslasest? | [näitas oma soovitust/tegi ise hea avangu]',
      ], 'g_read'), { task: 'L13', level: 2 }), 'Peamõtted (Harno C1 L3: 10 peamõtet; siin 8), 7 minutit: õppija kirjutab märkmete põhjal, salvestust uuesti ei kuula. Sisuliselt õige mõte oma sõnadega on õige, õigekirja ei hinnata. Küsimused 7 ja 8 nõuavad järeldust. Õppija sõnastab siin sünteesi võtted ise, alles siis tuleb reeglikast.'),
    ],
    practice: [
      teach(B.notice('c1_097_d_notice2', 'Märka: sünteesi ja viitamise keel.', [
        'Allikad koos: mitu uuringut **näitavad**, et … · allikad on ühel meelel, et …',
        'Viide: Statistikaameti **andmetel** · küsitlusele **tuginedes** · haridusteadlase **sõnul** …',
        'Kattumine ja erinevus: allikad **kattuvad** selles, et …, kuid **lähevad** **lahku** küsimuses, kas …',
        'Pöördepunkt: **samas** / **seevastu** **hoiatavad** mõned teadlased, et …',
        'Lõpp: **kokkuvõttes** … · **kõike** **kokku** **võttes** jõuan järeldusele, et …',
      ], 'full'), 'Reeglikast, 3 minutit. Read on loengust. Rõhuta: „mitu uuringut näitavad” — mitmus, sest uuringuid on mitu; „… andmetel / sõnul” on viide ilma „järgi”-ta (mitte „andmete järgi andmetel”); des-vormi tegija on sama mis lause alusel (küsitlusele tuginedes teeme ettepaneku); „kattuvad selles, et …”; „samas” toob vastuväite, ilma et esineja seisukoht kaoks. Lase õppijal ühendada kaks allikat ühte lausesse.'),
      teach(purpose(tag(B.gaps('c1_097_p_synth', 'Olukord ja konstruktsioon.', 'Iga rida on olukord, kus esined või vastad küsimusele. Kirjuta lünka sobiv vorm. Viimane rida on sinu kord.', [
        'Tutvustad koosolekul kahe uuringu ühist tulemust kaugtöö kohta. — Mitu uuringut [näitavad] (näitama), et kaugtöö tõstab töötajate rahulolu. (allikad koos)',
        'Viitad oma töö ettekandes riiklikule statistikale. — Statistikaameti [andmetel] (andmed) kasvas kaugtöötajate arv viie aastaga kaks korda. (viide)',
        'Toetad juhatusele tehtud ettepanekut oma meeskonna küsitlusele. — Küsitlusele [tuginedes] (tuginema) teeme ettepaneku proovida neljapäevast töönädalat. (des-vorm)',
        'Näitad publikule, milles sinu allikad on ühel meelel ja milles mitte. — Allikad [kattuvad] (kattuma) selles, et rahulolu kasvab, kuid tootlikkuse osas [lähevad] (minema) [lahku]. (kattumine ja erinevus)',
        'Tood ettekandesse sisse vastuväite, mida sa ei peida. — [Samas] hoiatab psühholoog, et kodus töötades kaob piir töö ja puhkuse vahel. (pöördepunkt)',
        'Edastad kolleegidele ühe eksperdi seisukoha. — Haridusteadlase [sõnul] (sõna) ei asenda ükski programm head õpetajat. (viide)',
        'Kordad küsimuste voorus küsija küsimust oma sõnadega. — Kui ma teid õigesti [mõistan] (mõistma), küsite, kust need andmed pärinevad. (küsimus)',
        'Tunnistad küsimuste voorus, et sa vastust ei tea. — Seda ma praegu ei tea, kuid [saadan] (saatma) teile vastuse homseks. (aus vastus)',
        'Lõpetad oma ettekande ühe selge lausega. — Kõike kokku [võttes] (võtma) jõuan järeldusele, et paindlik tööaeg tasub end ära. (lõpp)',
        'Sinu kord — üks teema, millest sina võiksid tööl või koolis ettekande pidada: [Mitu allikat näitavad, et …|… andmetel …|Samas hoiatab …] … (kirjuta terve lause endast)',
      ], '', 'full', 'g_notice'), { task: 'G14', level: 2 }), 'Ühendad allikad nii, et kuulaja kuuleb ühte mõtet, mitte nimekirja.'),
        'Olukord + konstruktsioon (v6 G26), 9 minutit: vihjes on rea nimi (allikad koos, viide, kattumine, pöördepunkt), sulgudes algvorm — vormi toodab õppija ise. Kontrolli mitmuse ühildumist (mitu uuringut näitavad), alalütlevat viidet (andmetel, sõnul), des-vormi tegijat ja „kokku võttes”. „Sinu kord”: terve lause oma ettekande teemast; see võib minna avangusse. Need olukorrad lähevad ka õppija Harjutasse.'),
      // the talk's draft is a short text (avang + tees + one synthesis), not sentences on lines: guidedletter, 80–120 words
      teach(tag({ ...B.letter('c1_097_p_draft', 'Mustand tunnis: ettekande avang ja tees (10 minutit).', 'Vali ettekande teema oma tööst või elust. Kirjuta avang, tees ja kaks allikat ühe sünteesiva lausega.', '', '', [80, 120]), goal: 'g_use' }, { task: 'W11', level: 3 }),
        'Mustand tunnis, 10 minutit (v6 G16): see on ettekande algus ja kodutöö (häälsõnum, tekst soovi korral) esimene lõik. Tagasiside ainult ühele kriteeriumile — süntees (allikad on ühendatud ühe mõtte ümber, mitte loetletud järjest). Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris loeb kaaslane mustandi ja ütleb ühe tugevuse ja ühe paranduse.'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(withData(withInstruction(O('est-c1-097', 'c1_097_t_qa'), 'Ettekanne, 2 minutit, ja küsimuste voor, 4 minutit. Töökoha konverentsil esitled paindliku tööaja ettepanekut. Juhatuse liige küsib kriitiliselt.'), {
        title: 'Ettekanne: paindlik tööaeg aastal 2035',
        roleA: 'Oled esineja. Sinu allikad: 1) töötajate küsitlus — 64 % tahab paindlikku tööaega; 2) naaberfirma katse — neljapäevane nädal, tootlikkus sama, haiguspäevi viiendiku võrra vähem; 3) psühholoog hoiatab, et piir töö ja puhkuse vahel kaob. Ütle avangus tees, ühenda allikad sünteesiks ja vasta küsimustele lühidalt. Küsi juhatuse liikmelt, mida juhatus ise on märganud.',
        roleB: 'Oled kriitiline juhatuse liige. Küsi: „Kust need andmed pärinevad?”, „Kas klienditeenindus ei kannata?”, „Kas see ei ole meeskonnale koormav?” Küsimused peavad olema kõigile ligipääsetavad, mitte nipid. Varjatud info: eelmisel aastal lahkus kolm head töötajat, sest tööaeg oli jäik, ja sellest tekkis juhatuses arusaamatus. Ütle see alles siis, kui esineja küsib, mida juhatus ise on märganud.',
        hiddenInfo: true,
        phrasesA: 'Mitu allikat näitavad, et …\nSamas hoiatab …\nMida juhatus ise on märganud?',
        phrasesB: 'Kust need andmed pärinevad?\nKas klienditeenindus ei kannata?\nKas see ei ole koormav?',
      })), 'Ettekanne: üks selge mõte, mida allikad toetavad, ja ausad vastused küsimustele.'),
      'presentation', ['Minu peamine sõnum on, et …', 'Mitu allikat näitavad, et …; samas hoiatab …', 'Kui ma teid õigesti mõistan, küsite …'],
      'Leia küsimuste voorus varjatud info ja seo see oma teesiga: lõpeta ettekanne lausega, mis kasutab juhatuse enda kogemust.', { task: 'S02', fluency: true }),
        'Põhiülesanne (presentation, Harno C1 S1), 16 minutit: 2 min märksõnu (mitte terviklauseid), 2 min ettekannet, 4 min küsimusi, siis vahetage rollid (teine teema: kas firma peaks pakkuma töötajatele tööajal keeleõpet; allikad: küsitlus, kursuse hind, kolleegi kogemus; varjatud info: kaks klienti on kurtnud, et neid ei teenindata eesti keeles). Varjatud info (kolm lahkunud töötajat) tuleb välja ainult siis, kui esineja küsib juhatuse kogemust — hea esineja küsib. Õnnestunud, kui tees on avangus, allikad on ühendatud vähemalt ühes sünteesivas lauses, vastus on lühike ja üks vastus tunnistab teadmatust ausalt. Kordamissõnad (koormav, ligipääsetav, arusaamatus) on kaartidel. Üks-ühele: juhatuse liige oled sina.'),
      goalOf('g_notice', longExit(exitTalk('c1_097_t_exit', 'Räägi kaks minutit: mis on sünteesi ja kokkuvõtte vahe? Too näide oma ettekandest ja loengust.', ['Kokkuvõte … → süntees … → minu ettekandes: mitu allikat näitavad, et …; samas …'], 'Kas õppija selgitab vahet oma sõnadega ja ütleb ühe sünteesiva lause oma teemast?', 'S11'))),
      selfCheck('c1_097_t_self', ['Kirjutasin loengu peamõtted ühe kuulamise põhjal.', 'Ühendasin allikad ühe mõtte ümber (mitu uuringut näitavad; … andmetel; samas hoiatab …).', 'Pidasin ettekande, leidsin varjatud info ja vastasin küsimustele lühidalt.'], 'Ettekanne peetud', 'Ma esinen'),
      writingRubric('c1_097_t_crit', 'Hindamisjuhend: ettekande tekst (12 punkti).', 'Piiripealne näidis (7/12): tekst on 250 sõna ja kasutab nelja allikat, kuid tutvustab neid järjest („Esimene artikkel ütleb … Teine artikkel ütleb …”), tees on alles viimases lõigus ja vastuväidet ei ole. Hinnang: ülesanne 2, ülesehitus 1, sõnavara 2, grammatika 2 („andmete järgi andmetel”, „mitu uuringut näitab”). Mida parandada: tees avangusse, allikad ühe mõtte ümber, üks vastuväide („samas …”).'),
      teach(tag(homeTask(homeLines(purpose(B.examWriting('c1_097_t_writeb', 'Kodus: häälsõnum; ettekande tekst soovi korral (220–260 sõna).', `${OPTIONAL} Salvesta oma ettekanne uuesti, parandades kaht asja, mida kaaslane märkis. ${HARJUTA}`, 'ettekanne', { words: [220, 260] }), 'Häälsõnum on selle tunni kodutöö; tekst on lisaharjutus.'), 8)), { task: 'W17', main: true }), 'Üks-ühele: häälsõnum saadetakse õpetajale; teksti asemel võib õppija ette valmistada päris ettekande oma töökohas.'),
    ],
  }),

  'est-c1-098': retire('est-c1-098', {
    title: 'Grammatika: keeletäpsus ja veaparandus',
    level: 'C1',
    canDo: 'Ma seon artikli väited lõikudega, leian oma ja teiste tekstist korduvad vead (rektsioon, arvsõna järel osastav, eitus, sõnajärg, des-vorm), parandan neid ja põhjendan parandust ning arutlen meeskonnaga, millised reeglid keelejuhendisse lähevad.',
    template: 'v4',
    teacherPage: P098,
    discover: [
      teach(revision('c1_098_d_rev', 'est-c1-097', 'häälsõnumis, ettekandes või selle mustandis', 'G05'), `${planNote(P098)}\n„Parandatud versioon”: vt ploki juhend. Avaküsimus pärast seda: „Milline viga on sul nii vana, et sa enam ei märka seda?”`),
      tag(withReview(B.vocab('c1_098_d_vocab', 'Tunni sõnad.', ['rektsioon — kääne mida tegusõna või omadussõna nõuab', 'ühildumine — sõnade sobitamine käändes ja arvus', 'sihitis — lause osa millele tegevus on suunatud', 'täissihitis — sihitis lõpetatud tegevuse puhul näiteks aruande', 'sõnajärg — sõnade järjekord lauses', 'kinnistuma — püsivaks harjumuseks muutuma', 'ülekorrektsus — reegli kasutamine ka seal kus seda ei vaja', 'emakeel — keel mida inimene on lapsest saati rääkinud', 'saateleht — dokument mis läheb kaubaga kaasa', 'vigade päevik — vihik kuhu õppija kirjutab oma korduvad vead', 'tüütu — igav ja väsitav', 'muigega — kerge naeratusega']),
        ['kahemõtteline', 'asesõna', 'koolon']), { topic: ['rektsioon', 'ühildumine', 'sihitis', 'täissihitis', 'sõnajärg', 'kinnistuma', 'ülekorrektsus', 'emakeel', 'saateleht', 'vigade päevik', 'tüütu', 'muigega'] }),
      teach(tag(B.reading('c1_098_d_readb', 'Lugemine: väide ja lõik.', 'Loe artiklit umbes kümme minutit ilma sõnaraamatuta. Kirjuta iga väite 1–8 juurde lõigu täht A–D. Küsimustele 9–11 vasta oma sõnadega.', 'Kiri, mis maksis kliendi', LETTER_098.join('\n\n'), [
        ['Klient tegi ühest kirjast järelduse kogu firma töö kohta.', 'A'],
        ['Kirjutaja ei pidanud oma kirja probleemseks enne kliendi vastust.', 'A'],
        ['Analüüs näitas, et vigu oli vähe, kuid need olid alati samad.', 'B'],
        ['Kogenud õppija vead jäävad püsima, kui keegi neile tähelepanu ei juhi.', 'B'],
        ['Rääkides tehtud vigu kuulajad tavaliselt ei märka.', 'C'],
        ['Liiga hoolikas reegli järgimine võib samuti vea põhjustada.', 'C'],
        ['Kontroll toimub mitme ringina, igaüks ühe probleemi jaoks.', 'D'],
        ['Uue korra kasu ilmnes alles mõne kuu pärast.', 'D'],
        ['Miks ei pea autor kirja peamiseks probleemiks arusaamatust?', 'kiri oli arusaadav, probleem oli mulje|mulje oli olulisem kui sisu'],
        ['Mida tahab konsultant öelda, nimetades vigu kogenud õppija vigadeks?', 'vead on kinnistunud, mitte teadmatusest|neid pole aastaid parandatud'],
        ['Milline on konsultandi hoiak vigade suhtes ja millest see on näha?', 'mõistev, viga on peaaegu õige reegel|positiivne, vigu parandatakse naljaga'],
      ]), { task: 'R17', level: 1, harno: 'R1' }),
        'Lugemine, 20 minutit (Harno C1 R1 vorm, C1 plaan §8 p. 2 ja p. 4: grammatikatunni sisend on sisuline tekst; tunni eksaminurk): 10 min lugemist, 5 min väiteid, 4 min järeldusküsimusi. Väited on ümber sõnastatud — õppija peab leidma mõtte, mitte sama sõna. Kontrollis küsi: millise lause järgi sa lõigu valisid? Küsimused 9–11 nõuavad järeldust: lase näidata tekstikohta. Uus KeeleSepa tekst (vana grammatikakäsitlus c1_098_d_read on peidetud, plokk alles); firma ja inimesed on väljamõeldud. Kordamissõnad (kahemõtteline, asesõna, koolon) on projekti kaartidel.'),
      teach(tag(B.table('c1_098_d_diag', 'Kirja diagnoos.', 'Mis on lauses valesti? Kirjuta artikli põhjal veatüüp ja õige vorm (1–5 sõna).', 'Lause kirjast, Veatüüp ja parandus', [
        'Eile me saime teie kirja ja vastame kohe. | [sõnajärg: eile saime me/sõnajärg: eile saime]',
        'Ma helistan teid homme pärast lõunat. | [rektsioon: helistan teile]',
        'Meil on teile kolm uued pakkumised. | [ühildumine: kolm uut pakkumist]',
        'Lõplik hind sõltub koguse ja tarneajast. | [rektsioon: sõltub kogusest]',
        'Me ei saanud teie tellimus veel kätte. | [eitus: ei saanud tellimust]',
        'Lõpetasin aruannet ja saatsin selle juhile. | [ülekorrektsus: lõpetasin aruande]',
      ], 'g_read'), { task: 'G02', level: 1 }), 'Diagnoos, 5 minutit pärast lugemist: iga rida on artiklist või selle mõttest. Õppija sõnastab reegli ise (miks teile, miks uut pakkumist), alles siis tuleb reeglikast. Küsi lõpuks: milline neist vigadest on ka sinu viga?'),
    ],
    practice: [
      teach(B.notice('c1_098_d_notice2', 'Märka: neli pilku enne saatmist.', [
        'Tegusõna kääne (rektsioon): **helistan** **teile** · hind **sõltub** **kogusest** · **huvitun** teie **tootest** · uhke **tulemuse** **üle**',
        'Arvsõna järel ainsuse osastav: **kolm** **uut** **pakkumist** · **viis** **suurt** **tellimust**',
        'Eitus ja osastav sihitis: **ei** **saanud** **tellimust** · lõpetatud tegevus: **lõpetasin** **aruande**',
        'Tegusõna teisel kohal: **eile** **saime** me · **homme** **helistan** teile',
        'des-vorm sama tegijaga: aruannet **lugedes** **märkasin** kolm viga (mina loen, mina märkan)',
      ], 'full'), 'Reeglikast, 3 minutit. Read on artiklist. Rõhuta: rektsioon õpitakse koos tegusõnaga (helistama kellele, sõltuma millest, huvituma millest); arvsõna (alates kahest) nimetavas ja osastavas käändes järel on ainsuse osastav; eituses on sihitis alati osastavas, jaatavas lõpetatud tegevuses täissihitis; lause alguses aja- või kohamäärus → tegusõna teisel kohal; des-vormi tegija on lause alus. Lase õppijal öelda üks oma viga ja selle reegel.'),
      teach(purpose(tag(B.gaps('c1_098_p_accuracy', 'Olukord ja konstruktsioon.', 'Iga rida on olukord, kus kirjutad tööalase sõnumi. Kirjuta lünka sobiv vorm. Viimane rida on sinu kord.', [
        'Lubad kliendile, et võtad homme ühendust. — Homme hommikul [helistan] (helistama) [teile] (teie) tellimuse asjus. (sõnajärg ja rektsioon)',
        'Selgitad kliendile, millest lõplik hind oleneb. — Lõplik hind sõltub tellitud [kogusest] (kogus) ja tarneajast. (rektsioon)',
        'Saadad kolleegile ülevaate uutest pakkumistest. — Meil on teile kolm [uut] (uus) [pakkumist] (pakkumine). (arvsõna)',
        'Vastad kliendile, et tema tellimus pole veel kohal. — Me ei ole teie [tellimust] (tellimus) veel kätte saanud. (eitus)',
        'Teatad ülemusele, et aruanne on valmis. — Lõpetasin eile [aruande] (aruanne) ja saatsin selle juhatusele. (lõpetatud tegevus)',
        'Kirjutad kolleegile, mida märkasid eelarvet kontrollides. — Eelarvet [lugedes] (lugema) märkasin kolm arvutusviga. (des-vorm)',
        'Küsid kliendilt, kas uus teenus huvitab teda. — Kui te [huvitute] (huvituma) meie uuest teenusest, kirjutage palun. (rektsioon)',
        'Kiidad koosolekul oma meeskonda. — Oleme uhked saavutatud [tulemuse] (tulemus) üle. (rektsioon)',
        'Kirjutad juhile eilsest kohtumisest kliendiga. — Eile [kohtusime] (kohtuma) me kliendiga ja leppisime hinnas kokku. (sõnajärg)',
        'Sinu kord — üks viga, mida sina tihti teed, ja selle parandus: [Varem kirjutasin …, nüüd kirjutan …, sest …] … (kirjuta terve lause endast)',
      ], '', 'full', 'g_notice'), { task: 'G05', level: 2 }), 'Kirjutad nii, et klient näeb sisu, mitte vigu.'),
        'Olukord + konstruktsioon (v6 G26), 9 minutit: vihjes on rea nimi (rektsioon, arvsõna, eitus, sõnajärg), sulgudes algvorm — vormi toodab õppija ise. Kontrolli alaleütlevat (teile), seestütlevat (kogusest, teenusest), arvsõna järel ainsuse osastavat (kolm uut pakkumist), eituse osastavat, täissihitist lõpetatud tegevuses ja tegusõna teisel kohal. „Sinu kord”: terve lause oma korduvast veast; see läheb õppija „Minu vead” nimekirja. Need olukorrad lähevad ka õppija Harjutasse.'),
      // the draft is the corrected letter itself: guidedletter with its opening and closing, 80–120 words
      teach(tag({ ...B.letter('c1_098_p_draft', 'Mustand tunnis: parandatud kiri kliendile (10 minutit).', 'Kirjuta artikli müügijuhi kiri ümber korrektseks ja viisakaks. Lisa pakkumiste sisu ja järgmine samm.', 'Lugupeetud ostujuht!', 'Lugupidamisega', [80, 120]), goal: 'g_use' }, { task: 'W08', level: 3 }),
        'Mustand tunnis, 10 minutit (v6 G16): see on kodutöö esimene osa (parandatud kiri). Tagasiside ainult ühele kriteeriumile — grammatika (rektsioon: helistan teile, sõltub kogusest; arvsõna järel osastav: kolm uut pakkumist; eitus: ei saanud tellimust; sõnajärg: eile saime me). Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris loeb kaaslane mustandi „ühe pilguga” ja ütleb ühe tugevuse ja ühe paranduse.'),
    ],
    transfer: [
      teach(mainTask(purpose(inLesson(withData(withInstruction(O('est-c1-098', 'c1_098_t_explain'), 'Projekt, 8 minutit. Teie meeskond koostab firma keelejuhendi: viis reeglit enne kirja saatmist. Kumbki teab midagi, mida teine ei tea.'), {
        title: 'Projekt: firma keelejuhend',
        roleA: 'Oled firma kvaliteedijuht. Konsultandi andmetel on vigadest 40 % rektsioonis, 25 % arvsõna järel, 20 % eituses ja 15 % sõnajärjes. Pange koos kirja viis reeglit (iga reegel koos näitega) ja otsustage, kes kirju kontrollib. Juhend ei tohi olla kahemõtteline. Küsi kolleegilt, kes juhendit kõige rohkem vajab.',
        roleB: 'Oled müügijuht, kelle kiri kliendi maksma läks. Kolleegid kardavad, et juhend on karistus; sinu meelest peab see olema lühike ja sõbralik — üks lehekülg, mitte õpik asesõnade ja kooloni reeglitega. Varjatud info: kaks uut kolleegi kirjutavad klientidele peamiselt inglise keeles, sest kardavad eesti keeles eksida. Ütle see alles siis, kui kvaliteedijuht küsib, kes juhendit kõige rohkem vajab.',
        hiddenInfo: true,
        phrasesA: 'Esimene reegel on …, sest …\nKes kontrollib kirju?\nKes vajab juhendit kõige rohkem?',
        phrasesB: 'Juhend ei tohi olla karistus …\nÜks lehekülg, mitte õpik …\nUued kolleegid …',
      })), 'Projekt: meeskond kirjutab lühikese juhendi, mis aitab vigu vältida.'),
      'project', ['Esimene reegel on …, sest …', 'Me ei taha, et juhend …, vaid …', 'Kes kontrollib …?'],
      'Leia varjatud info uute kolleegide kohta ja lisage juhendisse üks reegel, mis aitab neil julgemalt eesti keeles kirjutada.', { task: 'S19', fluency: true }),
        'Põhiülesanne (project), 16 minutit: 1 min kaartide lugemist, 8 min tööd (viis reeglit näidetega kirja), 1 min esitlete juhendi ühe lausega, siis vahetage rollid (teine olukord: kooli õpetajate tuba koostab lastevanemate kirjade juhendi; varjatud info: pool vanematest loeb kirju telefonist ja pikki kirju ei loe). Varjatud info (uued kolleegid kirjutavad inglise keeles) tuleb välja ainult siis, kui kvaliteedijuht küsib juhendi sihtrühma kohta — hea juht küsib. Õnnestunud, kui juhendis on viis reeglit näidetega (rektsioon, arvsõna, eitus, sõnajärg + üks julgustav reegel), kontrollija on nimetatud ja toon on sõbralik. Kordamissõnad (kahemõtteline, asesõna, koolon) on kaartidel. Üks-ühele: müügijuht oled sina.'),
      goalOf('g_notice', longExit(exitTalk('c1_098_t_exit', 'Räägi kaks minutit: milline on sinu kõige visam viga, kust see tuleb ja kuidas sa sellest lahti saad?', ['Minu viga on … → see tuleb ilmselt … → õige on …, sest … → minu plaan: …'], 'Kas õppija nimetab vea tüübi, põhjuse ja reegli ning ütleb veatult vähemalt kaks näitelauset?', 'S11'))),
      selfCheck('c1_098_t_self', ['Leidsin väidetele lõigu ja oskan näidata tõendavat lauset.', 'Parandasin vead ja ütlesin reegli (rektsioon, arvsõna järel osastav, eitus, sõnajärg).', 'Projektis leidsin varjatud info ja panime kirja viis reeglit.'], 'Keel täpne', 'Ma parandan'),
      writingRubric('c1_098_t_crit', 'Hindamisjuhend: parandatud kiri ja selgitus (12 punkti).', 'Piiripealne näidis (7/12): kiri on parandatud, kuid kaks viga jäi alles („helistan teid”, „kolm uued”), selgitus kolleegile ütleb ainult „siin oli viga” ilma reeglita ja toon on õpetlik („Sa peaksid seda teadma”). Hinnang: ülesanne 1, ülesehitus 2, sõnavara 2, grammatika 2. Mida parandada: kõik neli veatüüpi, iga paranduse juurde reegel, sõbralik toon ja üks konkreetne soovitus.'),
      tag(homeTask(homeLines(purpose(B.examWriting('c1_098_t_writeb', 'Kodus: parandatud kiri ja selgitus kolleegile (220–260 sõna).', `Lõpeta mustand: parandatud kiri kliendile ja sõbralik selgitus kolleegile — veatüübid, reeglid ja üks soovitus. ${HARJUTA}`, 'kiri ja selgitus', { words: [220, 260] }), 'Kodus kirjutad päris kirja ja selgitad, miks iga parandus on õige.'), 10)), { task: 'W15', main: true }),
    ],
  }),

  'est-c1-099': mockOf('est-c1-099', MOCK_099),
  'est-c1-100': mockOf('est-c1-100', MOCK_100),
};
