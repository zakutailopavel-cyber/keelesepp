// „Tasemetöö proovitöö” — a mock of the national level test „eesti keel teise keelena” at the end of the 2nd school stage
// (6th grade's learning outcomes; since 2022/23 Harno runs it at the start of the 7th grade, A2.2). Owner 2026-11-29: a
// pupil needs to prepare for the 6th-grade tasemetöö — „пробная работа + разбор”.
// Format (Harno, „Eesti keel teise keelena II kooliastme tasemetöö eristuskiri” 31.08.2026 and „… läbiviimisjuhend”
// 14.09.2026, https://projektid.edu.ee/spaces/THO/pages/362100815): written part 60 min, 10 tasks — listening 3 (3-option
// choice; true / false; open gap from an announcement), reading 4 (3-option choice; dialogue with a reply bank; reading
// for information; text with a word bank), language structure 2 (3-option dropdown gaps; open gap with the word form),
// writing 1 (a personal letter on content points); oral part 15 min, 3 tasks (picture description, answering questions,
// passing on information from an info sheet). Result in %: 70–100 % A2.2, 50–69 % A2.1, under 50 % not yet A2.
// Harno publishes no points per task and no word count; ours (1 point per item, writing and speaking 10 each, „u 60
// sõna”) are KeeleSepp's choice. Every text and item is written for KeeleSepp; nothing is copied from Harno. The key and
// the teacher's review: tasemetoo6.key.md in the office log (owner's copy), the „why” of every item in `explain`.
// Not in COURSE_MODULES: the main session puts the sheets into Õppevara after the owner's OK.
import { B, teach, why } from '../admin/course/blocks.js';

export const MODULE = { id: 'tasemetoo-6-proov-01', course: 'a2', title: 'Tasemetöö proovitöö (6. klass)', level: 'A2', supplement: true };
export const EXAM_KEY = 'TT7-A2'; // marks the sheets as exam sheets (engine/examMode.js isExamSheet); no Harno weighting
export const POINTS = { listening: 16, reading: 22, structure: 16, writing: 10, speaking: 10 };
export const TOTAL = Object.values(POINTS).reduce((a, b) => a + b, 0);

const example = (block, more = {}) => ({ ...block, opts: { ...(block.opts || {}), example: true, ...more } });
const withData = (block, data) => ({ ...block, data: { ...block.data, ...data } });
// the part header: own minutes and points, no Harno exam line (exam '' — the course's A2 adult exam must not be stamped)
const header = (id, skill, part, { minutes, tasks, points, items, note }) => B.examPart(id, skill, { exam: '', part, minutes, tasks, points, ...(items ? { items } : {}), target: 70, note });
const READ_TWICE = 'Õpetaja kaart: loe tekst rahulikult ette kaks korda; lugemiste vahel 10 sekundit pausi. Enne esimest lugemist anna 30 sekundit ülesande lugemiseks. Ära selgita sõnu ega korda üksikuid lauseid.';
const rubric = (id, title, instruction, criteria) => ({ id, type: 'examrubric', width: 'full', span: 12, tone: 'white', goal: '', data: { title, instruction, scale: '', criteria } });

// ---------------------------------------------------------------- Kuulamine (tasks 1–3, 16 items; on the sheet: gaps, short texts, interview)
const T2_CLIPS = [
  ['Kuuled telefonisõnumit.', 'Mihkel, tere! Siin Karl. Täna algab korvpallitrenn hiljem, kell pool kuus, sest saalis on enne võistlus. Võta kaasa ka joogipudel!'],
  ['Kuuled teadaannet koolis.', 'Head õpilased! Homme on meie kooli spordipäev. Tunde ei toimu. Tulge kooli spordiriietes ja tossudes. Kogunemine on kell üheksa staadionil. Kui sajab vihma, toimub spordipäev võimlas.'],
  ['Kuuled vestlust poes.', 'Poeg: Emme, vaata, need tossud on nii ilusad! Ema: Jah, aga need maksavad kuuskümmend eurot. See on liiga kallis. Poeg: Aga need sinised siin on soodushinnaga, ainult kolmkümmend viis eurot! Ema: Hästi, need võime osta.'],
  ['Kuuled ilmateadet.', 'Laupäeval on päikseline, aga külm ilm, sooja on ainult kaks kraadi. Pühapäeval tuleb põhjast pilvi ja kogu Eestis sajab lund. Lapsed saavad lõpuks kelgutama minna!'],
  ['Kuuled kahe sõbra vestlust.', 'Liisa: Mis sa Annele sünnipäevaks kingid? Maria: Mõtlesin alguses raamatut, aga tal on raamatuid väga palju. Ta armastab joonistada, nii et ostan talle värvipliiatsid. Liisa: Hea mõte!'],
  ['Kuuled teadaannet bussis.', 'Lugupeetud sõitjad! Täna sõidab buss number viis teist teed, sest Pikk tänav on remondis. Peatus „Kool” on täna Kase tänaval apteegi ees. Vabandame!'],
];
const T2 = B.examListen('tt6_k2', '2. ülesanne. Kuula lühikesi tekste ja vali õige vastus.', 'Kuulad kuut lühikest teksti. Iga teksti kohta on üks küsimus ja kolm vastusevarianti, õige on ainult üks. Esimene tekst on näidis (0) ja selle vastus on juba märgitud. Iga teksti kuuled kaks korda. *Vali õige vastus.*', 'choice',
  T2_CLIPS.map(([situation, script], i) => `${i ? `${i}. tekst` : 'Näidis'}. ${situation}\n${script}`), [
    ['Mis kell algab täna korvpallitrenn?', '17.30', '16.30', '18.00'],
    ['Kuhu peavad õpilased homme kell üheksa tulema, kui ilm on ilus?', 'Staadionile.', 'Võimlasse.', 'Oma klassi.'],
    ['Kui palju maksavad tossud, mille ema ja poeg ostavad?', '35 eurot.', '60 eurot.', '25 eurot.'],
    ['Milline ilm on pühapäeval?', 'Sajab lund.', 'Paistab päike.', 'Sajab vihma.'],
    ['Mida Maria Annele sünnipäevaks kingib?', 'Värvipliiatsid.', 'Raamatu.', 'Joonistusvihiku.'],
    ['Kus on täna bussipeatus „Kool”?', 'Kase tänaval apteegi ees.', 'Pikal tänaval kooli ees.', 'Kooli taga parklas.'],
  ], 'g_listen');
const T2_SHORT = teach(why(example({ ...T2, data: { ...T2.data, plays: 2, questions: T2.data.questions.map((q, i) => ({ situation: T2_CLIPS[i][0], ...q, script: T2_CLIPS[i][1] })) } }), [
  'Näidis: „kell pool kuus” = 17.30.',
  'Kogunemine on kell üheksa staadionil; võimlas ainult siis, kui sajab vihma.',
  'Kallid tossud maksavad 60 eurot, nad ostavad sinised soodushinnaga — 35 eurot.',
  '„Pühapäeval … kogu Eestis sajab lund.” Päike paistab laupäeval.',
  'Raamatut Maria ei osta (Annel on neid palju), ta ostab värvipliiatsid.',
  'Pikk tänav on remondis, peatus on täna Kase tänaval apteegi ees.',
]), READ_TWICE);

const T3_SCRIPT = [
  'Reporter: Tere tulemast saatesse „Noorte tund”! Täna on külas Kertu. Ta on kaksteist aastat vana ja tegeleb orienteerumisega. Kertu, kuidas see algas?',
  'Kertu: Tere! Esimest korda proovisin orienteerumist kolm aastat tagasi kooli spordipäeval. Mulle meeldis väga ja isa viis mind klubisse.',
  'Reporter: Mida orienteerumises tehakse?',
  'Kertu: Sa saad kaardi ja pead metsas leidma kõik punktid. Kõige tähtsam on kaarti hästi lugeda. Kiire jooksmine ei aita, kui lähed valele poole!',
  'Reporter: Kui tihti sa treenid?',
  'Kertu: Kolm korda nädalas: esmaspäeval, kolmapäeval ja laupäeval. Talvel orienteerume vahel ka suuskadel.',
  'Reporter: Kas sa oled võistlustel käinud?',
  'Kertu: Jah, eelmisel suvel käisin esimest korda võistlusel Lätis. Ma ei võitnud, olin kümnes, aga see oli väga tore kogemus.',
  'Reporter: Mis on kõige raskem?',
  'Kertu: Sääsed! Suvel on metsas väga palju sääski. Ja vahel on raske, kui sajab vihma ja kaart läheb märjaks.',
  'Reporter: Mida sa soovitad teistele lastele?',
  'Kertu: Tulge proovima! Kevadel korraldavad klubid algajatele päevi. Väga kiire ei pea olema, peab lihtsalt metsa armastama.',
];
const T3_INTERVIEW = teach(why(example(B.examListen('tt6_k3', '3. ülesanne. Kuula intervjuud. Kas väide on õige või vale?', 'Kuulad raadiointervjuud tüdrukuga, kes tegeleb orienteerumisega. Esimene väide on näidis (0). Intervjuud kuuled kaks korda. *Märgi „õige” või „vale”.*', 'truefalse', T3_SCRIPT, [
  ['Kertu on kaksteist aastat vana.', true],
  ['Kertu proovis orienteerumist esimest korda klubi trennis.', false],
  ['Kertu arvates on orienteerumises kõige tähtsam kaarti hästi lugeda.', true],
  ['Kertu treenib kaks korda nädalas.', false],
  ['Talvel saab orienteeruda ka suuskadel.', true],
  ['Kertu võitis Lätis võistluse.', false],
  ['Kevadel saavad algajad klubides orienteerumist proovida.', true],
], 'g_listen')), [
  'Näidis: „Ta on kaksteist aastat vana.”',
  'Vale: esimest korda proovis ta kooli spordipäeval, klubisse läks ta alles pärast seda.',
  'Õige: „Kõige tähtsam on kaarti hästi lugeda.”',
  'Vale: ta treenib kolm korda nädalas (E, K, L).',
  'Õige: „Talvel orienteerume vahel ka suuskadel.”',
  'Vale: ta oli kümnes, ta ei võitnud.',
  'Õige: „Kevadel korraldavad klubid algajatele päevi.”',
]), READ_TWICE);

const T1_SCRIPT = [
  'Tere, kuues klass! Nüüd räägin teile meie ekskursioonist. Me sõidame Tartusse neljapäeval, kahekümnendal mail.',
  'Buss väljub kooli eest kell kaheksa hommikul. Palun olge kohal kümme minutit varem.',
  'Tartus läheme kõigepealt teaduskeskusesse AHHAA. Seal on meil aega kaks tundi.',
  'Pärast seda jalutame vanalinnas ja sööme pargis. Võtke kaasa võileivad ja joogivesi, sest lõunasöök ei ole hinna sees.',
  'Ekskursioon maksab viisteist eurot. Raha tooge mulle reedeks.',
  'Koju jõuame umbes kell kuus õhtul. Kas kellelgi on küsimusi?',
];
const T1_GAPS = teach(why(example(B.listening('tt6_k1', 'Kuulamine · 1. ülesanne. Kuula klassijuhataja teadet ja kirjuta lünka sobiv sõna või arv.', 'Klassijuhataja räägib klassiekskursioonist. Esimene lünk (0) on näidis ja see on juba täidetud. Teksti kuuled kaks korda. *Kirjuta lünka üks sõna või arv.*', T1_SCRIPT, [
  'Klass sõidab ekskursioonile [Tartusse].',
  'Buss väljub kooli eest kell [kaheksa|8] hommikul.',
  'Teaduskeskuses AHHAA on aega [kaks|2] tundi.',
  'Kaasa tuleb võtta võileivad ja [joogivesi|vesi|joogivett|vett].',
  'Ekskursioon maksab [viisteist|15] eurot.',
  'Koju jõutakse umbes kell [kuus|6] õhtul.',
], 'g_listen')), [
  'Näidis: „Me sõidame Tartusse.”',
  '„Buss väljub … kell kaheksa hommikul.” (Kohal tuleb olla kümme minutit varem.)',
  '„Seal on meil aega kaks tundi.”',
  '„Võtke kaasa võileivad ja joogivesi.”',
  '„Ekskursioon maksab viisteist eurot.”',
  '„Koju jõuame umbes kell kuus õhtul.”',
]), READ_TWICE);

// ---------------------------------------------------------------- Lugemine (tasks 4–7, 22 items; on the sheet: ads, letter, chat, word bank)
const T5_TEXT = B.text('tt6_l2_text', '5. ülesanne. Loe Mari kirja.', [
  '**Tere, kallis vanaema!**',
  '',
  'Kirjutan sulle Võrumaalt, kus olen juba neli päeva noortelaagris. Laager asub järve ääres ja meie toa aknast on vett näha. Me elame neljakesi ühes toas. Minu toakaaslased on Laura, Sandra ja Kätlin. Kätlin on pärit Narvast. Ta räägib eesti keelt veel natuke aeglaselt, aga me aitame teda ja tema õpetab meile vene laule.',
  '',
  'Iga päev algab kell kaheksa hommikuvõimlemisega. Ausalt öeldes on see minu jaoks päeva kõige raskem osa! Pärast hommikusööki on töötoad. Mina valisin fotograafia, sest tahan õppida loodust pildistama. Eile tegin pildi rebasest, kes jooksis üle tee. Õhtuti ujume järves või mängime võrkpalli.',
  '',
  'Kolmapäeval käisime matkal ja kõndisime üksteist kilomeetrit. Jalad valutasid, aga vaade Suure Munamäe tornist oli väga ilus.',
  '',
  'Söök on laagris hea, aga sinu pannkoogid on ikka paremad! Tulen koju laupäeval kell neli. Kas sa saad mulle bussijaama vastu tulla?',
  '',
  'Kallistan!',
  'Sinu Mari',
].join('\n'));
const T5_LETTER = why(example(B.choice('tt6_l2', '5. ülesanne. Vasta küsimustele.', 'Loe kirja ja vali õige vastus. Igale küsimusele on üks õige vastus. Esimene küsimus on näidis (0).', [
  ['Kus asub laager?', 'Järve ääres.', 'Mere ääres.', 'Linna keskel.'],
  ['Kes on Kätlin?', 'Mari toakaaslane, kes õpib eesti keelt.', 'Mari õde, kes elab Narvas.', 'Laagri õpetaja, kes õpetab laule.'],
  ['Mis on Mari jaoks laagris kõige raskem?', 'Hommikuvõimlemine.', 'Matkamine.', 'Ujumine järves.'],
  ['Miks valis Mari fotograafia töötoa?', 'Ta tahab õppida loodust pildistama.', 'Tal on uus fotoaparaat.', 'Tema toakaaslased valisid sama töötoa.'],
  ['Mida tegid lapsed kolmapäeval?', 'Nad käisid matkal.', 'Nad pildistasid rebast.', 'Nad mängisid võrkpalli.'],
  ['Mida palub Mari vanaemalt?', 'Tulla laupäeval bussijaama.', 'Küpsetada pannkooke.', 'Saata talle kiri.'],
], 'full', 'g_read')), [
  'Näidis: „Laager asub järve ääres.”',
  'Kätlin on toakaaslane Narvast ja räägib eesti keelt veel aeglaselt.',
  '„Hommikuvõimlemine … on päeva kõige raskem osa.”',
  '„Valisin fotograafia, sest tahan õppida loodust pildistama.”',
  '„Kolmapäeval käisime matkal.” Rebast pildistas Mari eile.',
  '„Kas sa saad mulle bussijaama vastu tulla?” Pannkooke ta ainult kiidab.',
]);

const T6_CHAT = why(example(withData(B.bankText('tt6_l3', '6. ülesanne. Täienda vestlust.', 'Martin ja Oskar räägivad vahetunnis. Vali Oskari vastused vastuste pangast. Kaks vastust jääb üle. Esimene vastus on näidis (0). *Vali sobiv vastus ja pane see vastusekasti.*', '', [
  '**Martin:** Tere, Oskar! Mis sa laupäeval teed?',
  '',
  '**Oskar:** [[Ma ei tea veel. Miks sa küsid?]]',
  '',
  '**Martin:** Kinos on uus multifilm. Kas tuled kaasa?',
  '',
  '**Oskar:** [[Jah, väga hea mõte! Mis kell film algab?]]',
  '',
  '**Martin:** Kell kaks päeval. Kas see aeg sobib?',
  '',
  '**Oskar:** [[Kahjuks mitte. Mul on jalgpallitrenn ja see lõpeb kell kaks.]]',
  '',
  '**Martin:** Siis lähme kella viie seanssi.',
  '',
  '**Oskar:** [[Super! Kus me kohtume?]]',
  '',
  '**Martin:** Kino ees. Pilet maksab seitse eurot.',
  '',
  '**Oskar:** [[Selge. Ma küsin emalt raha.]]',
  '',
  '**Martin:** Võta kaasa ka oma väike õde, kui ta tahab tulla!',
  '',
  '**Oskar:** [[Ta tuleb kindlasti, talle meeldivad multifilmid.]]',
  '',
  '**Martin:** Tore! Kuidas te kinno tulete?',
  '',
  '**Oskar:** [[Isa toob meid autoga ja viib pärast koju.]]',
  '',
  '**Martin:** Siis näeme laupäeval!',
], ['Aitäh, supp on väga maitsev.', 'Ei, ma elan Tallinnas juba kolm aastat.'], 'g_read'), { layout: 'chat' })), [
  'Näidis: küsimusele „Mis sa teed?” sobib „Ma ei tea veel. Miks sa küsid?”.',
  'Kutsele vastatakse „Jah, hea mõte!” ja küsitakse aega — Martin ütleb siis kellaaja.',
  '„Kas see aeg sobib?” → „Kahjuks mitte…” ja põhjus; Martin pakub uue aja.',
  'Pärast kokkulepet küsitakse kohta: Martin vastab „Kino ees”.',
  'Martin ütleb hinna → Oskar küsib emalt raha.',
  'Martin kutsub õe → „Ta tuleb kindlasti”.',
  'Küsimusele „Kuidas te tulete?” vastab „Isa toob meid autoga”. Üle jäävad supp ja Tallinn (ei sobi teemaga).',
]);

const T4_ADS = why(example(B.adsmatch('tt6_l1', 'Lugemine · 4. ülesanne. Loe kultuurimaja huviringide teateid.', 'Loe, mida lapsed tahavad. Millise huviringi teade sobib igale lapsele? Üks teade jääb üle. Esimene laps on näidis (0). *Vali iga lapse juurde sobiva teate täht.*', [
  ['A · Robootika', 'Ehitame ja programmeerime roboteid. 10–14-aastastele. Teisipäeviti kell 15.00–16.30. Arvutid on kohapeal, oma arvutit ei ole vaja.'],
  ['B · Kunstistuudio', 'Joonistame ja maalime. 8–12-aastastele. Kolmapäeviti kell 14.30–16.00. Värvid ja paber on kohapeal.'],
  ['C · Noorte teater', 'Õpime näitlemist ja kevadel mängime laval etendust. 11–15-aastastele. Esmaspäeviti ja neljapäeviti kell 16.00–17.30.'],
  ['D · Kitarr algajatele', '9–13-aastastele, kes ei ole varem mänginud. Laupäeviti kell 11.00. Oma kitarr peab olema kaasas.'],
  ['E · Koerakool „Käpp”', 'Õpetame koera kuulama ja ilusti rihma otsas kõndima. Lapsed võivad tulla koos oma koeraga. Pühapäeviti kell 12.00 pargis.'],
  ['F · Kokaklubi', 'Teeme süüa ja küpsetame. 10–14-aastastele. Reedeti kell 15.00–17.00. Ringi tasu on 20 eurot kuus.'],
  ['G · Malering', 'Kõigile, kes oskavad nuppe käia. Esmaspäevast reedeni kell 15–17, tule siis, kui sulle sobib. Tasuta!'],
], [
  ['Anna on 11-aastane ja armastab maalida. Kolmapäeval on ta pärast kella kahte vaba.', 'B'],
  ['Mattias tahab õppida programmeerima, aga tal ei ole oma sülearvutit.', 'A'],
  ['Sofia tahab esineda laval ja mängida publiku ees.', 'C'],
  ['Jaan sai sünnipäevaks kitarri, aga ei oska veel mängida. Ta on vaba ainult nädalavahetusel.', 'D'],
  ['Lisette perel on noor koer, kes ei kuula sõna.', 'E'],
  ['Kevin ei saa iga nädal samal päeval tulla ja tema perel ei ole huviringi jaoks raha.', 'G'],
], 'g_read')), [
  'Näidis: maalimine, 11 aastat, kolmapäeval pärast kahte → B.',
  'Robootikas programmeeritakse ja arvutid on kohapeal → A.',
  'Laval mängimine → noorte teater C.',
  'Algajatele, laupäeval → D. Oma kitarr Jaanil on.',
  'Koera õpetamine → koerakool E.',
  'Iga päev E–R, tule millal tahad, tasuta → G. Üle jääb kokaklubi F.',
]);

const T7_BANK = why(example(withData(B.bankText('tt6_l4', '7. ülesanne. Loe teksti ja pane sõnad lünkadesse.', 'Vali vastuste pangast lünka sobiv sõna. Iga sõna saab kasutada ainult üks kord. Kaks sõna jääb üle. Esimene lünk on näidis (0). *Vali sõna ja pane see lünka.*', 'Eesti rahvussümbolid', [
  'Igal riigil on oma lipp, vapp ja hümn. Eestil on [[aga]] ka rahvuslill, rahvuslind ja rahvuskivi.',
  '',
  'Eesti rahvuslill on rukkilill. See väike sinine lill [[kasvab]] suvel põldudel ja teede ääres. Sinine värv on ka Eesti [[lipul]].',
  '',
  'Rahvuslind on suitsupääsuke. Talvel elab ta Aafrikas, aga kevadel [[lendab]] ta tagasi Eestisse. Pääsuke teeb oma pesa tihti lauda või maja [[katuse]] alla. Vanasti usuti, et pääsuke toob majale õnne.',
  '',
  'Rahvuskivi on paekivi. Paekivist on ehitatud paljud vanad [[majad]], näiteks Tallinna vanalinnas. Põhja-Eestis on paekivi väga [[palju]].',
], ['lendavad', 'lipp'], 'g_read'), { layout: 'chips' })), [
  'Näidis: „Eestil on aga ka …” — vastandus: teistel riikidel on lipp ja hümn, Eestil lisaks veel kolm sümbolit.',
  'Lill kasvab (ainsus, ta kasvab).',
  '„Eesti lipul” — kellel/millel on? → alalütlev -l. „lipp” on algvorm, see ei sobi.',
  'Üks pääsuke → ta lendab (mitte „lendavad”).',
  '„katuse alla” — kaassõna alla tahab omastavat: katus → katuse.',
  '„paljud vanad majad” — mitmus nimetav.',
  '„väga palju”.',
]);

// ---------------------------------------------------------------- Keele struktuur (tasks 8–9, 16 items)
const T8_CLOZE = why(example(B.cloze('tt6_s1', 'Keele struktuur · 8. ülesanne. Vali lünka sobiv sõna.', 'Loe teksti. Igas lüngas on kolm varianti, õige on ainult üks. Esimene lünk on näidis (0). *Vajuta lüngale ja vali õige sõna.*', 'Minu nädalavahetus', [
  'Eelmisel nädalavahetusel {*käisin|käin|käima} ma vanavanemate juures maal. Me {*sõitsime|sõidame|sõitma} sinna rongiga ja tee võttis kaks tundi. Vanaema {*ootas|ootab|oota} meid jaamas.',
  '',
  'Laupäeval aitasin vanaisa {*aias|aed|aeda}. Me korjasime {*õunu|õunad|õun} ja tegime mahla. Õhtul läksime {*sauna|saunas|saun}.',
  '',
  'Pühapäeva hommikul küpsetas vanaema {*pannkooke|pannkoogid|pannkook}. Pärast seda me {*mängisime|mängime|mängida} lauamänge. Koju jõudsime alles {*õhtul|õhtu|õhtust}.',
], 'g_notice')), [
  'Näidis: „eelmisel nädalavahetusel” = minevik, ma → käisin.',
  'Minevik, me → sõitsime.',
  'Minevik, vanaema (tema) → ootas.',
  'Kus aitasin? → aias (seesütlev).',
  'Korjasime mida? Osa õuntest → osastav mitmus õunu.',
  'Kuhu läksime? → sauna (sisseütlev, lühike vorm).',
  'Küpsetas mida? Mitu, aga mitte kõiki → osastav mitmus pannkooke.',
  'Minevik, me → mängisime.',
  'Millal? → õhtul (alalütlev nagu hommikul, päeval).',
]);

const T9_FORMS = why(example(withData(B.formtext('tt6_s2', '9. ülesanne. Kirjuta lünka sõna õige vorm.', 'Sulgudes on sõna algvorm. Kirjuta lünka see vorm, mis sobib lausesse. Esimene lünk on näidis (0). *Vajuta lüngale ja kirjuta vastus.*', 'Minu koolipäev', [
  'Ma õpin [kuuendas] (kuues) klassis. Meie klassis on kakskümmend kaks [õpilast] (õpilane). Minu parim sõber on Liis, ta istub [minu] (mina) kõrval.',
  '',
  'Hommikul [sõidan] (sõitma) ma kooli bussiga. Vahetunnis me [mängime] (mängima) õues korvpalli. Lõunat sööme kooli [sööklas] (söökla).',
  '',
  'Eile [oli] (olema) meil matemaatikas kontrolltöö. Pärast tunde lähen ma tavaliselt [trenni] (trenn). Õhtul teen kodutööd ja enne magamaminekut loen [raamatut] (raamat).',
]), { hint: 'inside' })), [
  'Näidis: kus? → kuuendas klassis (järgarv käib nimisõnaga kaasa).',
  'Arvu järel (kakskümmend kaks) on osastav ainsus: õpilast.',
  'Kaassõna „kõrval” tahab omastavat: mina → minu.',
  'Ma + olevik → sõidan.',
  'Me + olevik → mängime.',
  'Kus sööme? → sööklas.',
  'Eile = minevik, kontrolltöö (tema) → oli.',
  'Kuhu lähen? → trenni (lühike sisseütlev).',
  'Loen mida? Tegevus kestab → osastav raamatut.',
]);

// ---------------------------------------------------------------- Kirjutamine (task 10, 10 points)
const T10_LETTER = withData(B.examWriting('tt6_w', 'Kirjutamine · 10. ülesanne. Kirjuta sõbrale kiri.', 'Loe ülesannet ja kirjuta kiri. Kirjuta kõigist neljast punktist. Kirja hindab õpetaja (10 punkti, hindamisjuhend on suulise osa lehel).', 'kiri', {
  situation: 'Sinu sõber Kevin elab teises linnas. Ta kirjutas sulle: „Mida sa pärast kooli teed? Kas sa käid mõnes trennis või huviringis?” Kirjuta Kevinile vastuseks kiri. Kirjuta:',
  points: ['mis trennis või huviringis sa käid;', 'millal ja kus see toimub;', 'mis sulle seal meeldib ja miks;', 'kutsu Kevin kaasa proovima ja ütle, mida ta peab kaasa võtma.'],
  words: [45, 80], opening: 'Tere, Kevin!', closing: '',
}), { about: 'u 60 sõna' });
const W_RUBRIC = rubric('tt6_w_rubric', 'Hindamine: kirjalik osa, 10. ülesanne — kiri (10 punkti).', 'Hindab õpetaja. Iga sisupunkt annab 1 punkti; keel kokku 0–6 punkti.', [
  { name: 'Sisu: trenn või huviring', max: 1 },
  { name: 'Sisu: millal ja kus', max: 1 },
  { name: 'Sisu: mis meeldib ja miks', max: 1 },
  { name: 'Sisu: kutse ja mida kaasa võtta', max: 1 },
  { name: 'Sõnavara', max: 2, hint: '2 — sobivad ja erinevad sõnad; 1 — lihtne, kordub; 0 — tekst on raskesti mõistetav' },
  { name: 'Grammatika ja õigekiri', max: 3, hint: '3 — üksikud vead; 2 — vead ei sega mõistmist; 1 — vead segavad; 0 — vigu väga palju' },
  { name: 'Kirja vorm', max: 1, hint: 'pöördumine (Tere, Kevin!), lõpetus ja nimi; u 45–80 sõna' },
]);

const WRITTEN = [
  header('tt6_part', 'R', 'Kirjalik osa', { minutes: 60, tasks: 10, points: POINTS.listening + POINTS.reading + POINTS.structure + POINTS.writing, items: 54, note: 'Kirjalikus osas on kuulamine, lugemine, keele struktuur ja kirjutamine. Iga ülesande näidis (0) on juba tehtud. Ülesannete vahel võid edasi-tagasi liikuda. Abivahendeid (sõnaraamat, telefon) kasutada ei tohi.\n\n**Aja plaan (60 min):** kuulamine (ülesanded 1–3, 16 p) 12 min · lugemine (4–7, 22 p) 20 min · keele struktuur (8–9, 16 p) 13 min · kirjutamine (10, 10 p) 15 min. Kuulamistekstid loeb õpetaja ette kaks korda.' }),
  T1_GAPS, T2_SHORT, T3_INTERVIEW,
  T4_ADS, T5_TEXT, T5_LETTER, T6_CHAT, T7_BANK,
  T8_CLOZE, T9_FORMS,
  T10_LETTER,
];

// ---------------------------------------------------------------- Suuline osa (3 tasks, 10 points)
const ROOM = { src: '/textbook-art/a2/a2-018/a2-018-harjuta-2.webp', alt: 'Tuba, kus kõik on valel kohal: pilt on toolil, kass laual, lamp ja jope põrandal, lill voodil, raamatud aknal ja tass riiulil; sein ja nagi on tühjad.' };
const O1 = teach(withData(B.speaking('tt6_o1', '1. ülesanne. Kirjelda pilti.', 'Vaata pilti. Räägi umbes 1 minut: mis on toas ja kus asjad on? Kuhu sina need asjad paneksid? Kas sinu tuba on tavaliselt korras?', [
  'Mis on toas? Kus on kass, lill ja raamatud?',
  'Mis on valel kohal? Kuhu need asjad tuleks panna?',
  'Milline on sinu tuba? Kas see on tavaliselt korras?',
], [45, 90], 'laual, toolil, põrandal, aknal, riiulil · laua peale, seina peale, nagisse, voodi kõrvale.'), { img: ROOM }),
'Õpetaja kaart: anna õpilasele 30 sekundit pildi vaatamiseks. Kui õpilane jääb vait, küsi kaardi küsimusi ükshaaval. Hinda, kas ta nimetab asju ja kohti (alalütlev -l / -s) ja ütleb vähemalt ühe arvamuse.');
const O2 = teach(B.speaking('tt6_o2', '2. ülesanne. Vasta küsimustele.', 'Õpetaja küsib sinult kuus küsimust. Vasta igale küsimusele 2–3 lausega.', [
  'Kellega sa koos elad? Räägi oma perest.',
  'Mis on sinu lemmikaine koolis? Miks?',
  'Mida sa eile pärast kooli tegid?',
  'Kuidas sa tavaliselt kooli lähed?',
  'Mida sa teed nädalavahetusel, kui ilm on halb?',
  'Kuhu sa tahaksid suvel sõita? Miks?',
], [90, 120]),
'Õpetaja kaart: küsi küsimused järjest, ära paranda vigu. Kui vastus on üks sõna, küsi „Miks?” või „Räägi natuke rohkem”. 3. küsimus kontrollib minevikku, 6. küsimus soovi (tahaksin).');
const INFO = B.text('tt6_o3_info', 'Infoleht', [
  '**TALVELAAT!**',
  '',
  'Laupäeval, 12. detsembril kell 11–14 · Kase kooli aulas',
  '',
  'Müüme kooke, piparkooke, käsitööd ja vanu raamatuid. Kell 12 esineb kooli koor.',
  '',
  'Sissepääs on tasuta. Kogu raha läheb loomade varjupaigale.',
  '',
  'Võta kaasa oma riidest kott!',
].join('\n'));
const O3 = teach(B.speaking('tt6_o3', '3. ülesanne. Räägi sõbrale infolehest.', 'Loe infolehte (1 minut). Sinu sõber ei näinud seda. Räägi talle umbes 1 minut: mis üritus toimub, millal ja kus, mida seal saab teha ja miks tasub minna.', [
  'Mis üritus see on?', 'Millal ja kus see toimub?', 'Mida seal saab teha või osta?', 'Kuhu läheb raha? Mida peab kaasa võtma?',
], [45, 90]),
'Õpetaja kaart: sina oled sõber. Pärast õpilase juttu küsi üks lisaküsimus, mida infolehel ei ole (nt „Kas sa lähed ise ka?”). Hinda, kas kõik neli infot on öeldud ja kas kuupäev ja kellaaeg on õiged.');
const O_RUBRIC = rubric('tt6_o_rubric', 'Hindamine: suuline osa (10 punkti).', 'Hindab õpetaja kõigi kolme ülesande põhjal kokku.', [
  { name: 'Ülesande täitmine', max: 4, hint: 'kõik kolm ülesannet tehtud, vastused on teemas ja piisavalt pikad' },
  { name: 'Sõnavara', max: 2, hint: 'sobivad sõnad koha, pere, kooli ja vaba aja kohta' },
  { name: 'Grammatika', max: 2, hint: 'tegusõna vormid, minevik, kohakäänded; vead ei sega mõistmist' },
  { name: 'Hääldus ja sujuvus', max: 2, hint: 'räägib arusaadavalt, pikki pause on vähe' },
]);
const ORAL = [
  header('tt6_o_part', 'S', 'Suuline osa', { minutes: 15, tasks: 3, points: POINTS.speaking, note: 'Suuline osa tehakse koos õpetajaga. Õpetaja küsib ja kuulab; vigu ta vahele ei paranda.\n\n**Aja plaan (15 min):** pildi kirjeldamine 3 min (koos ettevalmistusega) · küsimused 5 min · infoleht 3 min · õpetaja hindab ja annab tagasisidet 4 min.' }),
  O1, O2, INFO, O3, O_RUBRIC,
  // the writing task's rubric sits here with the speaking one: the teacher's scoring page after the oral part (on the
  // written sheet it was a page of its own)
  W_RUBRIC,
];

export const LESSONS = {
  'tt6-proov-01': {
    title: 'Tasemetöö proovitöö · 6. klass · eesti keel teise keelena (A2)',
    canDo: 'Ma saan aru lühikestest kuuldud ja loetud tekstidest, kasutan õigeid sõnavorme, kirjutan sõbrale kirja ja räägin endast ning pildist.',
    assessment: true, exam: EXAM_KEY,
    goals: {
      g_listen: 'Õpilane saab aru lühikestest teadetest, vestlustest ja intervjuust (3 ülesannet).',
      g_read: 'Õpilane saab aru kirjast, vestlusest, teadetest ja kirjeldavast tekstist (4 ülesannet).',
      g_notice: 'Õpilane valib ja moodustab õigeid sõnavorme (2 ülesannet).',
      g_use: 'Õpilane kirjutab sisupunktide järgi isikliku kirja ning räägib pildist, endast ja infolehest.',
    },
    phases: {
      discover: { label: 'Kirjalik osa (60 min)', slot: 1, subtitle: 'Kirjalik osa · 60 minutit: kuulamine, lugemine, keele struktuur ja kirjutamine (10 ülesannet, 64 punkti).' },
      practice: { label: 'Suuline osa (15 min)', slot: 2, subtitle: 'Suuline osa · 15 minutit koos õpetajaga: pilt, küsimused ja infoleht (10 punkti) + kirja hindamine.' },
    },
    discover: WRITTEN,
    practice: ORAL,
  },
};
