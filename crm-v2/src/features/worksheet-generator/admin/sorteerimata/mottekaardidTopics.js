// „Mõttekaardid” (owner 2026-12-20): the topics of the ready mind maps for speaking, all levels (mottekaardid.js builds
// the sheets). Every branch is written with ONE gap in brackets: the full map prints the branch without brackets; the
// fill-in map keeps the gap on most branches (the learner recalls the word) and leaves every third branch as a dotted line
// for his own idea. `frame` = the sentence start for speaking („Koolivaheajal meeldib mulle …” + the branch).
// Texts are adapted to the level; facts are not checked (owner's decision). No real names.

// children A1–A2 (Sunday groups, the kids' speaking club)
export const KIDS = [
  {
    topic: 'Minu pere', level: 'A1', center: 'MINU PERE', frame: 'Minu peres on … / Mul on …',
    branches: ['Ema ja [isa]', 'Mul on [vend].', 'Mul on [õde].', 'Vanaema ja [vanaisa]', 'Meil on [koer].', 'Ema töötab [poes].', 'Isa töötab [tehases].', 'Me elame [majas].', 'Õhtul [sööme] koos.', 'Ma armastan oma [peret].'],
    questions: ['Kes on sinu peres?', 'Kas sul on vend või õde?', 'Mida te õhtul koos teete?'],
  },
  {
    topic: 'Minu päev', level: 'A1', center: 'MINU PÄEV', frame: 'Hommikul ma … / Õhtul ma …',
    branches: ['[Ärkan] kell seitse.', '[Pesen] hambaid.', '[Söön] hommikusööki.', '[Lähen] kooli.', 'Koolis [õpin] ja mängin.', '[Teen] kodutööd.', '[Mängin] õues.', '[Vaatan] multikat.', '[Loen] raamatut.', '[Lähen] magama.'],
    questions: ['Mis kell sa ärkad?', 'Mida sa pärast kooli teed?', 'Mis kell sa magama lähed?'],
  },
  {
    topic: 'Toit', level: 'A1', center: 'TOIT', frame: 'Mulle maitseb … / Ma ei söö …',
    branches: ['Puuviljad: õun, [banaan]', 'Köögiviljad: kurk, [tomat]', 'Hommikul: puder, [võileib]', 'Lõunaks: supp, [kartul]', 'Magus: kook, [jäätis]', 'Joogid: piim, [mahl]', 'Mulle maitseb [pitsa].', 'Ma ei söö [kala].', 'Ma joon [vett].', 'Ema teeb [pannkooke].'],
    questions: ['Mis sulle kõige rohkem maitseb?', 'Mida sa hommikul sööd?', 'Mida sa ei söö?'],
  },
  {
    topic: 'Loomad', level: 'A1', center: 'LOOMAD', frame: 'Minu lemmikloom on … / … elab …',
    branches: ['Koer [haugub].', 'Kass [näub].', 'Lehm annab [piima].', 'Hobune [jookseb] kiiresti.', 'Lind [lendab].', 'Kala [ujub].', 'Karu elab [metsas].', 'Jänes [hüppab].', 'Rebane on [punane].', 'Mul on kodus [kass].'],
    questions: ['Mis on sinu lemmikloom?', 'Kas sul on kodus loom?', 'Millised loomad elavad metsas?'],
  },
  {
    topic: 'Minu kool', level: 'A1', center: 'MINU KOOL', frame: 'Koolis ma … / Mulle meeldib …',
    branches: ['Mul on [koolikott].', 'Pinalis on [pliiats].', 'Klassis on [tahvel].', 'Õpetaja on [tore].', 'Me loeme [raamatut].', 'Me [kirjutame] vihikusse.', 'Vahetunnis [mängime].', 'Sööklas [sööme] lõunat.', 'Mulle meeldib [matemaatika].', 'Klassis on palju [lapsi].'],
    questions: ['Mis sul koolikotis on?', 'Mis tund sulle meeldib?', 'Mida sa vahetunnis teed?'],
  },
  {
    topic: 'Mängud ja hobid', level: 'A2', center: 'MÄNGUD JA HOBID', frame: 'Mulle meeldib …',
    branches: ['Jalgpalli [mängida]', 'Pilte [joonistada]', 'Nukkudega [mängida]', 'Legoklotsidest [ehitada]', 'Rattaga [sõita]', 'Laulda ja [tantsida]', 'Raamatuid [lugeda]', 'Puslet [kokku panna]', 'Basseinis [ujuda]', 'Koeraga [jalutada]'],
    questions: ['Mis on sinu lemmikmänguasi?', 'Mida sulle meeldib pärast kooli teha?', 'Mida sa sõbraga mängid?'],
  },
  {
    topic: 'Aastaajad ja ilm', level: 'A2', center: 'AASTAAJAD JA ILM', frame: 'Talvel … / Suvel … / Täna …',
    branches: ['Talvel on [külm].', 'Talvel [sajab] lund.', 'Kevadel [sulab] lumi.', 'Kevadel õitsevad [lilled].', 'Suvel on [soe].', 'Suvel me [ujume] meres.', 'Sügisel [sajab] vihma.', 'Sügisel langevad [lehed].', 'Täna paistab [päike].', 'Täna puhub [tuul].'],
    questions: ['Mis aastaaeg sulle meeldib ja miks?', 'Mis ilm täna on?', 'Mida sa talvel teed?'],
  },
  {
    topic: 'Keha ja tervis', level: 'A2', center: 'KEHA JA TERVIS', frame: 'Mul valutab … / Et olla terve, ma …',
    branches: ['Mul valutab [pea].', 'Mul valutab [kõht].', 'Mul on [palavik].', 'Ma lähen [arsti] juurde.', 'Ma pesen [käsi].', 'Ma [harjan] hambaid.', 'Ma söön [puuvilju].', 'Ma joon palju [vett].', 'Ma [magan] üheksa tundi.', 'Ma mängin palju [õues].'],
    questions: ['Mida sa teed, kui sul valutab pea?', 'Mida sa teed, et olla terve?', 'Mitu tundi sa öösel magad?'],
  },
  {
    topic: 'Jõulud', level: 'A2', center: 'JÕULUD', frame: 'Jõulude ajal meeldib mulle …',
    branches: ['Kuuske [ehtida]', 'Piparkooke [küpsetada]', 'Kingitusi [teha]', 'Kaarte [kirjutada]', 'Jõululaule [laulda]', 'Jõuluvana [oodata]', 'Kingitusi [avada]', 'Perega koos [süüa]', 'Küünlaid [süüdata]', 'Lumes [mängida]'],
    questions: ['Mida teie pere jõulude ajal teeb?', 'Mis on sinu lemmik jõulutoit?', 'Millise kingituse sa tahad saada?'],
  },
  {
    // the owner's own sample map (2026-12-20)
    topic: 'Koolivaheaeg', level: 'A2', center: 'KOOLIVAHEAEG', frame: 'Koolivaheajal meeldib mulle …',
    branches: ['Kaua [magada]', 'Sõpradega [kohtuda]', '[Reisida]', 'Sporti [teha]', 'Filme [vaadata]', 'Raamatuid [lugeda]', 'Perega aega [veeta]', 'Arvutimänge [mängida]', 'Looduses [jalutada]', 'Vanaema [külastada]'],
    questions: ['Mida sulle koolivaheajal meeldib teha?', 'Kus sa eelmisel koolivaheajal käisid?', 'Mida sa järgmisel koolivaheajal teha tahad?'],
  },
];

// adults A2–B1: the topics of the Harno speaking part
export const ADULTS = [
  {
    topic: 'Mina ja minu pere', level: 'A2', center: 'MINA JA MINU PERE', frame: 'Ma olen … / Minu peres on …',
    branches: ['Ma olen pärit [Narvast].', 'Ma olen [abielus].', 'Mul on kaks [last].', 'Mu abikaasa [töötab] haiglas.', 'Mu vanemad elavad [maal].', 'Mul on üks [vend].', 'Meil on suur [pere].', 'Nädalavahetusel [käime] vanematel külas.', 'Kodus räägime [vene] keelt.', 'Pühad veedame [koos].'],
    questions: ['Räägi oma perest: kes on sinu peres?', 'Mida teie pere koos teeb?', 'Kus elavad sinu vanemad?'],
  },
  {
    topic: 'Kodu ja elukoht', level: 'A2', center: 'KODU JA ELUKOHT', frame: 'Ma elan … / Minu kodus on …',
    branches: ['Ma elan [korteris].', 'Korter on [kolmandal] korrusel.', 'Meil on kaks [tuba].', 'Köögis on [pliit] ja külmkapp.', 'Elutoas on [diivan].', 'Magamistoas on [voodi].', 'Majas on [lift].', 'Maja lähedal on [pood].', 'Ma maksan [üüri].', 'Mulle meeldib minu [kodu].'],
    questions: ['Kus sa elad: majas või korteris?', 'Milline on sinu lemmiktuba ja miks?', 'Mis on sinu kodu lähedal?'],
  },
  {
    topic: 'Töö ja amet', level: 'B1', center: 'TÖÖ JA AMET', frame: 'Ma töötan … / Minu töös meeldib mulle …',
    branches: ['Ma töötan [müüjana].', 'Ma töötan [kontoris].', 'Mu tööpäev algab kell [kaheksa].', 'Ma käin tööl [bussiga].', 'Mul on head [kolleegid].', 'Ma töötan [täiskohaga].', 'Mulle meeldib inimestega [suhelda].', 'Palk on [hea].', 'Puhkus on [suvel].', 'Tulevikus tahan edasi [õppida].'],
    questions: ['Kus ja kellena sa töötad?', 'Mis sulle oma töö juures meeldib?', 'Milline on sinu unistuste töö?'],
  },
  {
    topic: 'Vaba aeg', level: 'A2', center: 'VABA AEG', frame: 'Vabal ajal meeldib mulle …',
    branches: ['Teatris [käia]', 'Jõusaalis trenni [teha]', 'Metsas seenel [käia]', 'Raamatuid [lugeda]', 'Sõpradega [kohtuda]', 'Süüa [teha]', 'Aias [töötada]', 'Filme [vaadata]', 'Muusikat [kuulata]', 'Kalal [käia]'],
    questions: ['Mida sa vabal ajal teed?', 'Mida sa eelmisel nädalavahetusel tegid?', 'Millist uut hobi sa tahaksid proovida?'],
  },
  {
    topic: 'Reisimine', level: 'B1', center: 'REISIMINE', frame: 'Reisil meeldib mulle …',
    branches: ['Lennukiga [lennata]', 'Rongiga [sõita]', 'Piletid ette [osta]', 'Hotellis [ööbida]', 'Vaatamisväärsusi [vaadata]', 'Kohalikku toitu [proovida]', 'Mererannas [puhata]', 'Muuseumides [käia]', 'Pilte [teha]', 'Uusi inimesi [tundma õppida]'],
    questions: ['Kus sa viimati reisil käisid?', 'Kas sa reisid pigem üksi või koos teistega? Miks?', 'Kuhu sa tahaksid järgmisena sõita?'],
  },
  {
    topic: 'Toit ja pood', level: 'A2', center: 'TOIT JA POOD', frame: 'Poes ma ostan … / Ma tahaksin …',
    branches: ['Leiba ja [saia]', 'Piima ja [juustu]', 'Liha ja [kala]', 'Kartuleid ja [porgandeid]', 'Õunu ja [banaane]', 'Kohvi ja [teed]', 'Kui palju see [maksab]?', 'Ma maksan [kaardiga].', 'Üks [kott], palun.', 'Kassas on [järjekord].'],
    questions: ['Mida sa tavaliselt poest ostad?', 'Mis on sinu lemmiktoit?', 'Kas sa teed ise süüa? Mida?'],
  },
  {
    topic: 'Tervis', level: 'B1', center: 'TERVIS', frame: 'Kui ma olen haige, siis … / Et olla terve, ma …',
    branches: ['Mul on [nohu].', 'Mul valutab [kurk].', 'Mul on [palavik].', 'Ma helistan [perearstile].', 'Ma panen arsti juurde [aja] kinni.', 'Ma ostan apteegist [ravimeid].', 'Ma pean voodis [lamama].', 'Ma joon kuuma [teed].', 'Ma teen iga päev [sporti].', 'Ma söön palju [köögivilju].'],
    questions: ['Mida sa teed, kui oled haige?', 'Mida sa teed, et olla terve?', 'Millal sa viimati arsti juures käisid?'],
  },
  {
    topic: 'Linn ja transport', level: 'A2', center: 'LINN JA TRANSPORT', frame: 'Ma sõidan … / Minu linnas on …',
    branches: ['Ma sõidan [bussiga].', 'Ma sõidan [trammiga].', 'Ma käin [jala|jalgsi].', 'Ma sõidan [rattaga].', 'Ma ostan [pileti].', 'Peatus on maja [lähedal].', 'Kesklinnas on palju [autosid].', 'Pargis on [vaikne].', 'Linnas on palju [poode].', 'Vabandust, kus on [bussijaam]?'],
    questions: ['Kuidas sa tööle või kooli sõidad?', 'Mis sulle sinu linnas meeldib?', 'Mis võiks sinu linnas parem olla?'],
  },
  {
    topic: 'Ilm ja aastaajad', level: 'A2', center: 'ILM JA AASTAAJAD', frame: 'Talvel … / Suvel … / Täna …',
    branches: ['Talvel on [külm] ja pime.', 'Talvel [sajab] lund.', 'Kevadel läheb [soojemaks].', 'Kevadel on päevad [pikemad].', 'Suvel on [soe] ja päikseline.', 'Suvel ma [puhkan].', 'Sügisel [sajab] vihma.', 'Sügisel on [tuuline].', 'Homme tuleb [pilvine] ilm.', 'Ilmateade ütleb, et tuleb [torm].'],
    questions: ['Milline aastaaeg sulle kõige rohkem meeldib ja miks?', 'Milline ilm on täna?', 'Mida sa teed, kui väljas sajab vihma?'],
  },
  {
    topic: 'Õppimine', level: 'B1', center: 'KEELE ÕPPIMINE', frame: 'Keelt õppides tasub …',
    branches: ['Iga päev [harjutada]', 'Sõnu [korrata]', 'Eesti raadiot [kuulata]', 'Seriaale [vaadata]', 'Eesti keeles [lugeda]', 'Eestlastega [suhelda]', 'Julgelt [rääkida]', 'Kodutööd [teha]', 'Grammatikat [õppida]', 'Keelekursusel [käia]'],
    questions: ['Miks sa eesti keelt õpid?', 'Mis on eesti keele juures kõige raskem?', 'Kuidas sa uusi sõnu meelde jätad?'],
  },
  {
    topic: 'Sõbrad', level: 'B1', center: 'SÕBRAD', frame: 'Sõpradega meeldib mulle …',
    branches: ['Kohvikus [käia]', 'Juttu [ajada]', 'Koos sporti [teha]', 'Sünnipäevi [tähistada]', 'Lauamänge [mängida]', 'Kinos [käia]', 'Üksteist [aidata]', 'Koos süüa [teha]', 'Telefonis [rääkida]', 'Koos [reisida]'],
    questions: ['Kes on sinu parim sõber ja kuidas te tutvusite?', 'Mida te sõpradega koos teete?', 'Milline on hea sõber?'],
  },
  {
    topic: 'Pühad ja traditsioonid', level: 'B1', center: 'PÜHAD JA TRADITSIOONID', frame: '(Jaanipäeval) on Eestis kombeks …',
    branches: ['Jõulud: kuuske [ehtida]', 'Jõulud: verivorsti [süüa]', 'Vana-aasta õhtu: ilutulestikku [imetleda]', 'Vabariigi aastapäev: paraadi [vaadata]', 'Vastlapäev: liugu [lasta]', 'Lihavõtted: mune [värvida]', 'Emadepäev: emale lilli [kinkida]', 'Jaanipäev: lõket [teha]', 'Jaanipäev: üle lõkke [hüpata]', 'Sünnipäev: külalisi [kutsuda]'],
    questions: ['Milline on sinu lemmikpüha ja miks?', 'Kuidas teie pere jõule või uut aastat tähistab?', 'Milliseid Eesti traditsioone sa tead?'],
  },
];

// B2: discussion topics
export const B2 = [
  {
    topic: 'Keskkond', level: 'B2', center: 'KESKKOND', frame: 'Keskkonna hoidmiseks tuleks …',
    branches: ['Prügi [sorteerida]', 'Vähem plastikut [kasutada]', 'Ühistranspordiga [sõita]', 'Energiat [säästa]', 'Kohalikku toitu [osta]', 'Vanu asju [taaskasutada]', 'Puid [istutada]', 'Vähem liha [süüa]', 'Vett [kokku hoida]', 'Lennureise [vähendada]'],
    questions: ['Mida sina igapäevaselt keskkonna heaks teed?', 'Kas keskkonna eest peaks rohkem vastutama riik või inimene? Põhjenda.', 'Milline keskkonnaprobleem on Eestis kõige teravam?'],
  },
  {
    topic: 'Tehnoloogia', level: 'B2', center: 'TEHNOLOOGIA', frame: 'Tehnoloogia võimaldab …',
    branches: ['Kiiresti [suhelda]', 'Kodust [töötada]', 'Veebis [õppida]', 'Arveid internetis [maksta]', 'Teavet [otsida]', 'Tervist [jälgida]', 'Võõrkeelseid tekste [tõlkida]', 'Kodu nutikalt [juhtida]', 'Aega [kokku hoida]', 'Digiallkirjaga dokumente [allkirjastada]'],
    questions: ['Milliseid nutiseadmeid sa iga päev kasutad ja milleks?', 'Kas tehnoloogia teeb inimesed üksildasemaks? Põhjenda.', 'Kuidas mõjutab tehisintellekt tulevikus tööd?'],
  },
  {
    topic: 'Haridus', level: 'B2', center: 'HARIDUS', frame: 'Hea kool peaks aitama õpilastel …',
    branches: ['Kriitiliselt [mõelda]', 'Iseseisvalt [õppida]', 'Meeskonnas [töötada]', 'Võõrkeeli [omandada]', 'Probleeme [lahendada]', 'Oma andeid [avastada]', 'Ennast [väljendada]', 'Teavet [hinnata]', 'Elukutset [valida]', 'Teiste arvamust [austada]'],
    questions: ['Mis teeb õpetajast hea õpetaja?', 'Kas hinded motiveerivad õppima? Põhjenda.', 'Kuidas peaks kool tulevikus muutuma?'],
  },
  {
    topic: 'Tööturg', level: 'B2', center: 'TÖÖTURG', frame: 'Tänapäeva tööturul on oluline …',
    branches: ['Ennast pidevalt [täiendada]', 'Riigikeelt [osata]', 'Digioskusi [arendada]', 'Kiiresti [kohaneda]', 'Meeskonnas [töötada]', 'Kontakte [luua]', 'Head CV-d [koostada]', 'Tööintervjuuks [valmistuda]', 'Tööd ja eraelu [tasakaalustada]', 'Vajadusel ametit [vahetada]'],
    questions: ['Millised ametid on praegu Eestis nõutud?', 'Mis on töö juures sinu jaoks olulisem: palk või huvitav töö?', 'Kuidas muutub tööturg järgmise kümne aasta jooksul?'],
  },
  {
    topic: 'Meedia', level: 'B2', center: 'MEEDIA', frame: 'Meediat tarbides tuleb …',
    branches: ['Allikaid [kontrollida]', 'Uudiseid [võrrelda]', 'Valeuudiseid [ära tunda]', 'Kommentaare kriitiliselt [lugeda]', 'Reklaami [märgata]', 'Ekraaniaega [piirata]', 'Isikuandmeid [kaitsta]', 'Eri arvamusi [kuulata]', 'Pealkirjast kaugemale [lugeda]', 'Teiste õigusi [austada]'],
    questions: ['Kust sa uudiseid saad ja miks just sealt?', 'Kuidas ära tunda valeuudist?', 'Kas sotsiaalmeedia mõjutab inimesi rohkem kui ajalehed? Põhjenda.'],
  },
  {
    topic: 'Tervislik eluviis', level: 'B2', center: 'TERVISLIK ELUVIIS', frame: 'Et terve püsida, tasub …',
    branches: ['Regulaarselt [liikuda]', 'Piisavalt [magada]', 'Mitmekesiselt [toituda]', 'Rohkem vett [juua]', 'Suhkrut [vähendada]', 'Stressi [maandada]', 'Värskes õhus [viibida]', 'Ekraanist pause [teha]', 'Suitsetamisest [loobuda]', 'Tervisekontrollis [käia]'],
    questions: ['Mida sa ise oma tervise heaks teed?', 'Miks on tervislikult elada mõnikord raske?', 'Kas riik peaks inimesi tervislikumalt elama suunama? Kuidas?'],
  },
  {
    topic: 'Linnaelu ja maaelu', level: 'B2', center: 'LINNAS VÕI MAAL?', frame: 'Linnas on lihtsam … / Maal on võimalik …',
    branches: ['Linnas: tööd [leida]', 'Linnas: ühistranspordiga [liikuda]', 'Linnas: kultuuriüritustel [käia]', 'Linnas: arsti juurde [pääseda]', 'Linnas: lapsi huviringi [viia]', 'Maal: looduse keskel [elada]', 'Maal: aeda [pidada]', 'Maal: vaikust [nautida]', 'Maal: odavamalt [elada]', 'Maal: oma maja [ehitada]'],
    questions: ['Kas sa eelistad elada linnas või maal? Põhjenda.', 'Mida peaks tegema, et noored maale jääksid?', 'Kuidas mõjutab kaugtöö maaelu?'],
  },
  {
    topic: 'Eesti kultuur', level: 'B2', center: 'EESTI KULTUUR', frame: 'Eesti kultuuri tundmaõppimiseks tasub …',
    branches: ['Laulupeol [käia]', 'Eesti filme [vaadata]', 'Eesti kirjandust [lugeda]', 'Eesti Rahva Muuseumi [külastada]', 'Rahvatantsu [proovida]', 'Eesti muusikat [kuulata]', 'Eesti toite [maitsta]', 'Rahvakalendri tähtpäevi [tähistada]', 'Väikelinnades [ringi sõita]', 'Eestlastega [suhelda]'],
    questions: ['Mis on sinu arvates eesti kultuuris kõige omapärasem?', 'Millist Eesti filmi, raamatut või laulu sa soovitaksid ja miks?', 'Kuidas aitab kultuur keelt õppida?'],
  },
];
