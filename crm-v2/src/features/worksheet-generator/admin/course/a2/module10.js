// A2 course (A1 → A2 roadmap), module 10 „Vaba aeg ja meelelahutus” (a2-046…050), stage A2- (lessons 021–050).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 6–9:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-10.js); a 5-minute pronunciation corner (data.pronunciation: 046 vokaalid — tööl /
//     tool, kõrv / korv, üks / uks, tüli / tuli; 047 intonatsioon — question or answer, the stress on „ei” and „väga”;
//     048 välted — kinno / kino, kas / kass, tule / tulle, saada / sada + the module's dictation; 049 varjutamine — the
//     poster's times and a recommendation); the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line)
//     is produced by the Harjuta form task, whose hints are the dictionary form, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation and the learner writes the target form; no questions about a text on the Harjuta sheet (the
//     readings, the radio talk and the listening are in Avasta); every Harjuta sheet ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 10”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 046 survey (who comes with me to a club — the picture is the clubs' poster), 047 ranking
//     with HIDDEN INFORMATION (four friends' Saturday: each partner knows two friends' likes; G9), 048 message (an
//     invitation a classmate answers: data.peerReply), 049 project (a recommendation for the school's „Uue õpilase vaba aja
//     teejuht”, real readers: new learners);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 048's invitation goes to a classmate who answers (peerReply), 048's home task is the media log („Minu
//     eesti keele võrgustik”: a real event on https://www.piletilevi.ee), 049's readers are the new learners (G13);
//   - Harno A2 exam corners (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 046 R2 (three ads ↔ sentences, on
//     Harjuta: a need ↔ a notice is a situation), 047 L2 (the radio talk, true / false — it is the lesson's input),
//     048 R1 (what to answer: set phrases in six short exchanges), 049 W1 (a text from a business card); the control tags
//     R2, R5, L2, L3, W2a, S2;
//   - a teacher page per lesson (lesson.teacherPage); until the A2 sheet renders it, the same plan stands in the teacher
//     note of the lesson's first block.
//   046 LUGE R→S  „Ma käin ujumas” — three people of a district paper about their hobbies (reading): käima + -mas
//                 (ujumas, jooksmas, laulmas), mängima + osastav (malet, tennist, kitarri), minu hobi on -mine; the
//                 module's COLD TASK („Proovi kohe: mida sa vabal ajal teed?” without help, its parallel is the control's
//                 speaking 1); the R2 corner; main: a survey — find a classmate for a club from the poster.
//   047 RÄÄK L→S  „Mulle meeldib tantsida” — a radio talk (listening, the L2 corner): mulle / sulle / talle / meile,
//                 meeldib + one thing or da-infinitive, meeldivad + many, ei meeldi; main: four friends' Saturday as a
//                 ranking with hidden information.
//   048 KIRJ L→W  „Kas sa tahad kinno tulla?” — three voice messages (listening): Kas sa tahad + da, kuhu? (kinno,
//                 teatrisse, kontserdile, näitusele), Hea meelega!, Kahjuks ma ei saa, sest …; the R1 corner; the
//                 dictation (5 sentences); main: an invitation of 25–40 words that a classmate answers.
//   049 PROJ R→W  „Ma soovitan minna” — the culture house's weekend programme (reading): kella kümnest kaheni, kestab kaks
//                 tundi, maksab viis eurot, tasuta, toimub, ma soovitan minna; the W1 corner; the module's last teaching
//                 lesson: one speech and one text without ready phrases or a given opening (G9); main: a recommendation for
//                 the new learners' guide.
//   050 EKS       Control 10 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 6–9 (teacher note „Varasemast”); speaking 1 parallel to 046's cold task, writing
//                 parallel to 048's main task (an invitation). The two recordings are the module's old ones (050_t_l2,
//                 050_t_l3; transcripts and files unchanged).
// No lesson uses the continuing story's cast (G7). Dictation: one, in 048 (5 sentences). Texts are learning texts; the
// people, the culture house „Sild” and the places are invented; real pages are named only by title and URL. The
// final-shape module (2026-10-29, one storyline with Sofia, Anna, Jaan, Viktor …) is kept below as OLD: every old block
// keeps its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still draws on the
// old form tasks. Language errors of the audit (audit-a2/lang-C.md, module 10) are corrected in the old blocks that have
// no recording; the old recordings are not changed.
import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-10', course: 'a2', title: 'Vaba aeg ja meelelahutus', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// one line for every block taken off the sheets by the v5 / v6 rewrite
const V6_CUT = 'v5+v6 (2026-12-05): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased mitte, Harjuta = olukord + konstruktsioon, uus tunni ülesanne';
// a recording is heard twice (methodV5.js G6); in the control the player is locked
const twice = (block, lock = false) => ({ ...block, data: { ...block.data, plays: 2, ...(lock ? { lockPlays: true } : {}) } });
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// more fields on a block (v6 markers: taskType, support, stretch, review, pronunciation, peerReply, mediaLog, hiddenInfo)
const v6 = (block, data) => ({ ...block, data: { ...block.data, ...data } });
// the self-check of v6 (G24): the main task's three success criteria rated 0–1–2 and one own sentence as evidence
const selfcheck = (id, criteria, stamp) => {
  const b = B.selfcheck(id, criteria, stamp, 'Kuidas mul läks?');
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0, 1 või 2. Kirjuta üks oma lause.', criteria, scale: [0, 1, 2], evidence: true } };
};
// a check is one sheet with its own label (no „Avasta” subtitle)
const checkSheet = (label, subtitle) => ({ discover: { label, slot: 1, subtitle } });
// the thresholds, named one way everywhere (METHODOLOGY_A2_V5.md §2.9)
const THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi, et eksamil oleks varu).';
// the teacher's plan of a lesson, shown today in the teacher note of its first block (A2 sheets do not render
// lesson.teacherPage yet; METHODOLOGY_V6.md §2 i)
const planNote = (p) => [
  `Õpetaja leht. Eesmärk: ${p.goal}`,
  `Põhitee (60 min): ${p.core}`,
  `Lühike tee (45 min): ${p.short}`,
  `Alternatiiv: ${p.alt}`,
  `Kui aega jääb: ${p.extra}`,
  `Tüüpvead: ${p.errors.join(' · ')}`,
].join('\n');
// the old blocks the new lesson does not reuse come back hidden, in their old phase
const PHASES = ['discover', 'practice', 'transfer'];
function retire(old, lesson) {
  const used = new Set(PHASES.flatMap((p) => (lesson[p] || []).map((b) => b.id)));
  const out = { ...lesson };
  PHASES.forEach((p) => { out[p] = [...(lesson[p] || []), ...(old[p] || []).filter((b) => !used.has(b.id)).map((b) => hide(b, V6_CUT))]; });
  return out;
}

// ---------------------------------------------------------------- the final-shape module (2026-10-29, one storyline): every
// block stays here with its id; the v6 lessons below take what they reuse and hide the rest (retire).
const OLD = {
  'a2-046': {
    title: 'Hobid ja vaba aeg',
    canDo: 'Ma loen huviringide kava ja kuulutusi, räägin oma hobidest ja lepin sõbraga kokku, mis ringi me läheme.',
    discover: [
      B.review('046_d_review', [['Mida sa ütled arstile, kui sul valutab jalg?', 'a2-044'], ['Mida pead sa tegema, kui aeg pangas ei sobi?', 'a2-036'], 'Mida sa eile pärast tööd või kooli tegid?']),
      B.text('046_d_goal', 'Moodul 10: vaba aeg ja meelelahutus', 'Jaanuar. Sofia tuli Tartust tagasi Tallinna. Uuel aastal tahab ta leida uue hobi. Selles moodulis räägid sina oma hobidest ja ütled, mis sulle meeldib. Sa kutsud sõpra kontserdile ja vastad kutsele. Sa loed ürituste kuulutusi. Mooduli lõpus teed koos teistega uue õpilase vaba aja juhi.'),
      tag(B.reading('046_d_blog', 'Sofia uue aasta lubadus.', 'Enne lugemist arva: mis hobi Sofia otsib? Siis loe blogi ja vasta lühidalt.', 'Uus aasta, uus hobi',
        'Tere! Sel aastal annan ma endale ühe lubaduse: ma leian uue hobi.\n\nMinu nädal on praegu väga lihtne. Hommikul olen ma keelekoolis. Pärastlõunal teen kodutööd ja õpin sõnu. Õhtul olen ma väsinud ja vaatan telefoni. Nii ei saa terve aasta elada! Ma tahan vabal ajal ka midagi teha.\n\nTartus oli mul palju hobisid. Kaks korda nädalas käisin ma ujumas. Suvel mängisin ma sõpradega võrkpalli. Pühapäeviti käisin ma emaga metsas jalutamas. Mu ema Helgi käib siiani koos sõbrannaga kooris laulmas.\n\nTallinnas teen ma vähe sporti. Vahel käin ma Grete ja tema sõpradega pargis jooksmas. Aga talvel on pargis pime ja külm. Malle hobi on lugemine. Ta loeb igal õhtul tund aega. Onu Viktor mängib malet. Ta ütleb, et male on parem kui televiisor. Sport talle eriti ei meeldi. Jaanil ei ole hobi jaoks aega. Tema elu on köök ja lapsed, aga nüüd kasvatab ta kohvikus taimi.\n\nAga ma tahan midagi uut proovida. Mul on vaja hobi, kus on ka teisi inimesi. Siis ma räägin rohkem eesti keelt! Täna nägin ma bussis ühte kuulutust ja lugesin selle kohe läbi. Mustamäe kultuurimajas Sild algavad veebruaris uued ringid. Ma lähen sinna kohe infot küsima. Kas seal on midagi ka minu jaoks?',
        [['Mis lubaduse Sofia endale annab?', 'ta leiab uue hobi|leida uue hobi|uus hobi'], ['Mida Sofia õhtul praegu teeb?', 'vaatab telefoni|ta vaatab telefoni'], ['Mida Sofia Tartus suvel mängis?', 'võrkpalli'], ['Miks Sofia praegu pargis ei jookse?', 'talvel on pime ja külm|on pime ja külm|pime ja külm'], ['Mis on Malle hobi?', 'lugemine'], ['Miks tahab Sofia hobi, kus on teisi inimesi?', 'siis räägib ta rohkem eesti keelt|et rääkida rohkem eesti keelt|rääkida eesti keelt'], ['Kus algavad uued ringid?', 'kultuurimajas Sild|Mustamäe kultuurimajas|kultuurimajas']]), { task: 'R13' }),
      B.notice('046_d_notice', 'Märka: kuidas rääkida hobist', [
        '**käima** + -mas: Ma **käin ujumas**. Ta **käib jooksmas**. Me **käime** kooris **laulmas**.',
        '**mängima** + osastav: Ma **mängin malet**, **võrkpalli**, **kitarri**.',
        '**tegema** + osastav: Ma **teen sporti**, **käsitööd**.',
        'Hobi nimi: lugema → **lugemine**, ujuma → **ujumine**, kuduma → **kudumine**.',
        'Kui tihti? **kaks korda nädalas**, **igal õhtul**, **vahel**, **esmaspäeviti**',
      ], 'full'),
      B.table('046_d_rule', 'Leia vorm blogist.', 'Sofia blogis on need vormid. Täida tabel: mida teed ja mis on hobi nimi.', 'Tegusõna, Ma käin …, Minu hobi on …', [
        'ujuma | [ujumas] | [ujumine]', 'jooksma | [jooksmas] | [jooksmine]', 'laulma | [laulmas] | [laulmine]', 'tantsima | [tantsimas] | [tantsimine]', 'jalutama | [jalutamas] | [jalutamine]', 'kuduma | [kudumas] | [kudumine]', 'matkama | [matkamas] | [matkamine]',
      ], 'g_notice'),
      B.categorize('046_d_sort', 'Mis sõna sobib?', 'Mõtle Sofia blogile. Mis tegusõna käib iga sõnaga? Pane sõnad õigesse rühma.', [
        ['ma käin …', ['ujumas', 'jooksmas', 'kinos', 'trennis', 'laulmas', 'jalutamas']],
        ['ma mängin …', ['malet', 'võrkpalli', 'kitarri', 'tennist', 'lauamänge', 'jalgpalli']],
        ['ma teen …', ['sporti', 'käsitööd', 'süüa', 'pilte', 'kodutööd', 'trenni']],
      ], 'full', 'g_vocab'),
      tag(B.vocab('046_d_vocab', 'Tunni sõnad.', ['hobi — хобби', 'vaba aeg — свободное время', 'trenn — тренировка', 'ring — кружок', 'proovima — пробовать', 'male — шахматы', 'laulma — петь', 'jooksma — бегать', 'koor — хор', 'mäng — игра', 'sport — спорт']), { topic: ['male'] }),
      teach(tag(B.speaking('046_d_survey', 'Küsitlus: mida sa vabal ajal teed?', 'Küsi kolmelt inimeselt samad küsimused. Kellel on kõige rohkem hobisid?', ['Mis on sinu hobi?', 'Kui tihti sa seda teed?', 'Kus ja kellega sa seda teed?', 'Mida sa tegid eelmisel nädalavahetusel?', 'Mida sa tahad veel proovida?'], [60, 120], ['Ma käin … -mas.', 'Ma mängin … (osastav)', 'Minu hobi on …-mine.']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Malle, Grete, Viktor). Lõpus ütleb õpilane, kellel on kõige rohkem hobisid.'),
      teach(tag(B.speaking('046_d_432', 'Minu nädal kolm korda.', 'Räägi oma vabast ajast kolm korda: kõigepealt 2 minutit, siis 1,5 ja 1 minut.', ['Mida sa teed nädala sees pärast tööd või kooli?', 'Mida sa teed nädalavahetusel?', 'Kellega sa koos käid?', 'Mis tegevus on sulle kõige tähtsam ja miks?', 'Mida sa tahad järgmisel kuul teha?'], [60, 120], ['Esmaspäeviti ma …', 'Nädalavahetusel käin ma …', 'Kõige tähtsam on …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama juttu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda. Iga kord on jutt sujuvam.'),
    ],
    practice: [
      B.wordforms('046_p_forms', 'Kuidas öelda?', 'Mida sa ütled? Kirjuta sõna vormis, mida lause vajab.', [
        ['tennis', 'Me mängime pühapäeval …', 'tennist'], ['male', 'Viktor mängib igal õhtul …', 'malet'], ['matkama', 'Laupäeval käin ma metsas …', 'matkamas'], ['sport', 'Tom teeb igal hommikul …', 'sporti'],
        ['kuduma', 'Tamara lemmikhobi on …', 'kudumine'], ['joonistama', 'Mia armastab …', 'joonistada'], ['trenn', 'Kas sa käid ka …?', 'trennis'], ['kitarr', 'Dmitri mängib õhtuti …', 'kitarri'],
      ]),
      teach(tag(B.adsmatch('046_p_ads', 'Eksaminurk: kolm kuulutust.', 'Sofia loeb kolme kuulutust. Mis kuulutuses on see info? Kirjuta täht A, B või C.', [
        ['Tantsuring algajatele', 'Kultuurimaja Sild ootab kõiki tantsima! Ring on kolmapäeviti kell 19. Õpetaja on Sten. Partnerit ei ole vaja. Võta kaasa mugavad riided ja vahetusjalatsid. Üks kuu maksab 30 eurot. Esimene kord on tasuta. Ring algab veebruaris ja lõpeb mais. Tule proovima, kui sulle meeldib muusika ja liikumine! Õpetaja Sten räägib eesti ja vene keelt. Tantsime eesti ja Ladina-Ameerika tantse.'],
        ['Spordihalli talvepakkumine', 'Jaanuaris on Mustamäe spordihalli kuukaart ainult 25 eurot. Hind kehtib nii jõusaalis kui ka korvpalli- ja võrkpalliväljakul. Halli uksed on avatud iga päev kella seitsmest kümneni. Lapsed saavad mängida tasuta laupäeva hommikuti. Duširuumid ja riidekapid on hinna sees. Kuukaardi saad osta hallist või internetist. Rätik võta palun ise kaasa. Pakkumine lõpeb 31. jaanuaril.'],
        ['Raamatusõbrad kohtuvad', 'Mustamäe raamatukogus kohtuvad lugejad iga kuu viimasel neljapäeval kell 17. Me joome kohvi ja räägime ühest raamatust. Selle kuu raamat on lihtsas eesti keeles. Ring on tasuta. Palun registreeri end Marju juures. Raamatu saad raamatukogust kaasa võtta. Kui sa ei jõua raamatut lõpuni lugeda, tule ikka! Uued inimesed on alati oodatud. Lapsed võivad ka tulla.'],
      ], [
        ['Siin ei pea maksma, aga tuleb ennast kirja panna.', 'C'], ['Esimesel korral ei pea siin midagi maksma.', 'A'], ['Siin saab sporti teha igal hommikul ja õhtul.', 'B'], ['Siin kohtutakse ainult üks kord kuus.', 'C'],
        ['See hind kehtib ainult selle kuu lõpuni.', 'B'], ['Siin on vaja teisi jalanõusid.', 'A'], ['Siin saab rääkida sellest, mida sa lugesid.', 'C'], ['Siin saab inimene käia ka ilma partnerita.', 'A'],
      ]), { harno: 'R2' }),
        'Nagu Harno A2 lugemise 2. osas: laused ja kolm umbes 60-sõnalist teksti. Aeg umbes 8 minutit. Kontrollimisel küsi: mis sõnad tekstis näitasid õiget vastust?'),
      B.listening('046_p_grete', 'Grete häälsõnum.', 'Grete räägib Sofiale oma nädalast. Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Grete: Tere, Sofia! Sa küsisid, mida ma vabal ajal teen. Mul on väga kiire nädal.',
        'Grete: Esmaspäeval ja neljapäeval käin ma võrkpallitrennis. Trenn on Tondi koolis kell seitse.',
        'Grete: Võrkpalli mängin ma juba kümme aastat. Meie meeskonnas on kaksteist tüdrukut.',
        'Grete: Teisipäeval ei tee ma midagi. Siis on mul vaba õhtu. Ma kuulan muusikat ja teen süüa.',
        'Grete: Kolmapäeval käin ma oma õega kinos. Kolmapäeval on pilet odavam, ainult viis eurot. Eelmisel nädalal vaatasime eesti filmi.',
        'Grete: Reedel olen ma tavaliselt sõprade juures. Me mängime lauamänge. See on väga lõbus.',
        'Grete: Mängime tavaliselt kella üheteistkümneni. Sellepärast ma laupäeval kaua ei maga, aga ma olen väga väsinud. Õhtul ma ei tee enam midagi.',
        'Grete: Laupäeva hommikul käin ma jooksmas. Kui ilm on väga külm, siis lähen ma ujuma.',
        'Grete: Pühapäeval sõidan ma vanaema juurde. Tema õpetab mind kuduma. Ma koon endale sinist salli. See on minu kõige rahulikum päev.',
        'Grete: Ma ei tea, kuidas ma kõike teen. Aga mulle meeldib, kui mul on kiire.',
        'Grete: Kuula nüüd, Sofia. Meie võrkpallitrennis on veel üks vaba koht. Kas sa tahad tulla? Mõtle selle peale!',
      ], ['Grete käib võrkpallitrennis esmaspäeval ja [neljapäeval].', 'Grete on võrkpalli mänginud [kümme|10] aastat.', 'Teisipäeval on Gretel vaba [õhtu].', 'Kino pilet maksab kolmapäeval [viis|5] eurot.', 'Reedel mängib Grete sõpradega [lauamänge].', 'Väga külma ilmaga läheb Grete [ujuma].', 'Vanaema õpetab Gretet [kuduma].', 'Võrkpallitrennis on veel üks vaba [koht].'], 'g_read'),
      B.cloze('046_p_cloze', 'Viktori lemmikhobi.', 'Viktor kirjutab Sofiale oma hobist. Vali igasse lünka üks sobiv sõna.', 'Tere, Sofia!', [
        'Tere, Sofia! Sa küsisid, mis on minu lemmikhobi. Mul on palju hobisid, aga kõige rohkem armastan ma {*malet|male|malega}.',
        '',
        'Malet õppisin ma juba koolis. Nüüd {*mängin|mängib|mängima} ma kaks korda nädalas. Teisipäeviti käin ma kultuurimajas maleringis. Meie õpetaja on Ilmar.',
        '',
        'Pärast malet me räägime ja joome teed. Mõni mees on seal juba kolmkümmend aastat. Hommikuti käin ma metsas {*jalutamas|jalutama|jalutab}. See on hea tervisele. Mu põlv ei valuta enam nii palju.',
        '',
        'Kui ilm on hea, parandan ma jalgrattaid. Ka {*jalgrataste|jalgratas|jalgrattaga} parandamine on hobi. Suvel käin ma {*kalal|kala|kalasse} ja kasvatan õunu.',
        '',
        'Sina tahad {*proovida|proovima|proovib} midagi uut? See on väga hea mõte. Uus hobi on alati {*huvitav|huvitavalt|huvitavamaks}. Kas sa tuled kunagi {*malet|male|malele} mängima? Ma õpetan sind tasuta! Sinu onu Viktor',
      ], 'g_vocab'),
      B.truefalse('046_p_tf', 'Õige või vale?', 'Mõtle Grete sõnumile ja Viktori kirjale. Kas lause on õige või vale?', [
        ['Grete mängib võrkpalli kaks korda nädalas.', true], ['Teisipäeva õhtul on Gretel võrkpallitrenn.', false], ['Grete koob vanaema juures salli.', true], ['Viktori maleõpetaja on Sten.', false],
        ['Viktor õppis malet juba koolis.', true], ['Viktor käib hommikuti jooksmas.', false], ['Viktor tahab Sofiat tasuta õpetada.', true], ['Grete sõidab pühapäeval sõprade juurde.', false],
      ], 'full'),
      B.transformation('046_p_trans', 'Ütle teisiti.', 'Sofia kirjutab sama mõtte uute sõnadega. Algus on antud.', [
        ['Ma ujun kaks korda nädalas.', 'Ma käin …', 'Ma käin kaks korda nädalas ujumas.|Ma käin ujumas kaks korda nädalas.'], ['Malle loeb palju.', 'Malle hobi on …', 'Malle hobi on lugemine.'],
        ['Grete jookseb laupäeviti.', 'Grete käib …', 'Grete käib laupäeviti jooksmas.|Grete käib jooksmas laupäeviti.'], ['Minu hobi on tantsimine.', 'Ma käin …', 'Ma käin tantsimas.'],
        ['Ema laulab kooris.', 'Ema käib kooris …', 'Ema käib kooris laulmas.'], ['Tamara koob õhtuti.', 'Tamara hobi on …', 'Tamara hobi on kudumine.'],
        ['Me jalutame metsas.', 'Me käime metsas …', 'Me käime metsas jalutamas.'], ['Tom joonistab pargis.', 'Tomi hobi on …', 'Tomi hobi on joonistamine.'],
      ]),
      teach(B.speaking('046_p_talk', 'Sina ja hobid.', 'Vasta küsimustele täislausega. Õpetaja küsib edasi: „Miks? Kui tihti?”', ['Mis hobi sul lapsena oli?', 'Mida sa teed nüüd, kui sul on vaba õhtu?', 'Mis hobi on sinu perel või sõpradel?', 'Kas sa käid mõnes ringis või trennis?', 'Mis hobi on sinu arvates kallis ja miks?'], [60, 120], ['Lapsena ma käisin …', 'Nüüd ma …', 'See on kallis, sest …']),
        'Õpetaja küsib ja õpilane vastab; kaks-kolm lauset iga küsimuse kohta.'),
    ],
    transfer: [
      B.text('046_t_sit', 'Sofia ja Anna valivad', 'Sofia käis kultuurimajas Sild. Administraator Lea Tamm saatis talle veebruari ringide info. Ka Anna tahab midagi uut proovida, sest ta seisab poes terve päeva. Anna on vaba esmaspäeval ja kolmapäeval pärast kuut. Sofial on kodutöö ja vähe raha. Vaata pilti: mida nad valivad?'),
      tag(B.insertion('046_t_mail', 'Lea Tamme kiri.', 'Loe kultuurimaja kirja. Pane igasse lünka sobiv lause, üks lause jääb üle.', 'Ringid veebruaris', [
        'Tere, Sofia!',
        '',
        'Aitäh, et küsisite meie ringide kohta. Kõik ringid algavad 1. veebruaril. [[Esimene kord on igas ringis tasuta.]]',
        '',
        'Esmaspäeviti kell 17 on kudumisring. Õpetaja on Tamara. [[Lõnga ja vardad saate meilt.]] Ring maksab 10 eurot kuus.',
        '',
        'Teisipäeviti kell 18 on malering. Ilmar õpetab ka algajaid. Ring maksab 15 eurot kuus. Kolmapäeviti kell 19 on tantsuring. [[Siia ei ole vaja partnerit.]] See maksab 30 eurot kuus.',
        '',
        'Neljapäeviti kell 18.30 on koor. Koor laulab eesti laule. [[Laulda võivad ka need, kes alles õpivad eesti keelt.]] Koor maksab 20 eurot kuus.',
        '',
        'Palun registreerige end e-kirjaga või kohapeal. Kirjutage, mis ringi te tahate tulla. [[Igas ringis on ainult 15 kohta.]]',
        '',
        'Lugupidamisega, Lea Tamm, kultuurimaja Sild',
      ], ['Ringides ei räägita kunagi eesti keelt.']), { task: 'R16' }),
      teach(tag(B.ideaCard('046_t_choose', 'Valime koos ringi.', 'A on Sofia, B on Anna. Vaadake aegu ja hindu. Leppige kokku üks ring.',
        'Anna on vaba esmaspäeval ja kolmapäeval pärast kuut. Sofia tahab rääkida palju eesti keelt, aga tal on vähe raha. Anna tahab pärast tööd liikuda. Kasutage Lea Tamme kirja.',
        ['kudumisring', 'malering', 'tantsuring', 'koor'], 'Mis ringi te lähete, mis päeval ja miks?', [90, 120]), { task: 'S12', main: true }),
        'Üks-ühele: õpetaja on Anna ja tahab ainult tantsida; õpilane on Sofia ja ütleb, et tantsuring on kallis. Lõpus ütleb õpilane, mis ring, mis päev, mis hind ja miks.'),
      teach(B.rolecards('046_t_ask', 'Küsi ja vasta: uus hobi.', 'A küsib, B vastab kaardi järgi. Siis vahetage.', 'Oled A. Küsi B käest: mis hobi, kus, millal, kui palju maksab, kellega ta käib.', 'Oled B. Sinu hobi on ujumine. Käid ujulas Kalev teisipäeviti ja reedeti kell 8. Pilet on 6 eurot. Käid koos õega.', ['Mis on sinu hobi?', 'Kui tihti sa käid …?'], ['Minu hobi on …', 'Ma käin …']),
        'Üks-ühele: õpilane küsib ja õpetaja vastab kaardi järgi; siis vahetage ja õpilane räägib oma päris hobist.'),
      tag(B.examWriting('046_t_reply', 'Vastus Lea Tammele.', 'Vasta Lea Tamme kirjale 40–60 sõnaga. Kirjuta kõigist punktidest.', 'vastus', {
        situation: 'Sa oled valinud ringi. Nüüd pead sa end kirjaga registreerima.',
        points: ['Kes sa oled?', 'Mis ringi sa tahad tulla ja miks?', 'Mis päeval sa tuled esimest korda?', 'Mida sa veel küsid?'],
        words: [40, 60], opening: 'Tere, Lea!', closing: 'Lugupidamisega',
      }), { level: 3 }),
      tag(B.speaking('046_t_record', 'Salvesta: pilt ja minu valik.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: kirjelda pilti ja räägi oma valikust.', ['Kes on pildil ja mida nad teevad?', 'Mis asjad on nende ees?', 'Mida sina nendest kõige rohkem tahad teha?', 'Kui tihti sa seda teed või tahad teha?', 'Miks see sulle sobib?'], [45, 60], ['Pildil on …', 'Mina tahan …', 'See sobib mulle, sest …']), { task: 'S06' }),
      B.rubric('046_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Vestluses on valik, päev, hind ja põhjus.', 'Hobid on õiges vormis: käin ujumas, mängin malet.', 'Kirjas on kõik neli punkti (40–60 sõna).', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('046_t_self', ['Ma loen huviringide kava ja kuulutusi.', 'Ma räägin oma hobidest: käin ujumas, mängin malet.', 'Ma lepin sõbraga kokku, mis ringi me läheme.', 'Ma kirjutan ringi juhile lühikese kirja.'], 'Uus hobi on leitud'),
    ],
  },

  'a2-047': {
    title: 'Mulle meeldib…',
    canDo: 'Ma saan kuuldust aru, mis inimestele meeldib, räägin oma eelistustest ja lepin perega kokku, mida me pühapäeval teeme.',
    discover: [
      B.review('047_d_review', [['Mis ringi valisid Sofia ja Anna ja miks?', 'a2-046'], ['Mis sulle kohvikus kõige rohkem maitseb?', 'a2-028'], 'Mis on sinu lemmikpäev nädalas?']),
      B.text('047_d_hook', 'Pühapäev Pannis', 'Pühapäeval kell neli on kohvik Pann kinni. Jaan on lõpetanud töö. Kohviku klaasist verandal on tema uus hobi: taimekast. Sinna tuleb onu Viktor oma malelauaga. Viktor tahab Jaanile malet õpetada. Jaan ei taha.'),
      tag(B.listening('047_d_chat', 'Jaan ja Viktor verandal.', 'Mis meeldib Jaanile, mis Viktorile? Kuula kaks korda ja täida laused.', [
        'Viktor: Tere, Jaan! Vaata, ma tõin malelaua. Täna õpetan ma sulle malet.',
        'Jaan: Tere, onu! Aitäh, aga mulle male üldse ei meeldi. See on liiga raske.',
        'Viktor: Raske? Male on kõige parem mäng! Mis sulle siis meeldib?',
        'Jaan: Mulle meeldivad taimed. Vaata seda kasti! Siin kasvavad petersell ja till.',
        'Viktor: Taimed? Mulle ei meeldi aias töötada. Ma tegin seda terve elu.',
        'Jaan: Aga see on väike kast. Mulle meeldib hommikul siin olla. Köögis on kuum ja kiire, siin on vaikne.',
        'Viktor: Selge. Kas Kadrile ka meeldivad taimed?',
        'Jaan: Ei, Kadrile meeldib eriti lugeda. Ta loeb õhtul raamatuid.',
        'Viktor: Ja lapsed? Oskarile meeldib jalgpall, seda ma tean.',
        'Jaan: Jah, Oskarile meeldib väga jalgpall. Miale meeldivad koerad ja joonistamine.',
        'Viktor: Aga kas sulle meeldib muusikat kuulata? Me võime pühapäeval kontserdile minna.',
        'Jaan: Muusika meeldib mulle küll. Aga kontsert on minu jaoks liiga pikk. Ma jään magama!',
        'Viktor: Sa oled ikka väsinud poiss. No hästi, üks partii malet, siis ma aitan sul taimi kasta.',
        'Jaan: Olgu. Aga ainult üks partii. Ja sina ei tohi naerda.',
      ], ['Jaanile ei meeldi [male].', 'Jaani kastis kasvavad petersell ja [till].', 'Viktorile ei meeldi [aias] töötada.', 'Jaanile meeldib verandal, sest seal on [vaikne].', 'Kadrile meeldib eriti [lugeda].', 'Oskarile meeldib väga [jalgpall].', 'Miale meeldivad koerad ja [joonistamine].', 'Kontserdil jääb Jaan [magama].']), { task: 'L03' }),
      B.notice('047_d_notice', 'Märka: mis sulle meeldib?', [
        'Kellele? **Mulle** meeldib muusika. **Kadrile** meeldib lugeda. **Oskarile** meeldib jalgpall.',
        'Üks asi: Mulle **meeldib muusika**. (nimetav, mitte „muusikat”)',
        'Tegevus: Mulle meeldib **tantsida**, **lugeda**, **ujuda**. (da-vorm)',
        'Mitu asja: Mulle **meeldivad taimed**. Miale **meeldivad koerad**.',
        'Eitus: Mulle **ei meeldi** talv. Talle **ei meeldi** tantsida.',
        'Kui palju? **väga** meeldib · **eriti** meeldib · **üldse ei** meeldi',
      ], 'full'),
      B.table('047_d_who', 'Kellele?', 'Kirjuta kuulatud vestluse järgi, kellele see meeldib. Kasuta vormi „kellele?”.', 'Kes?, Kellele?, Lause', [
        'mina | [mulle] | Verandal meeldivad … taimed väga.', 'sina | [sulle] | Kas … meeldib sel pühapäeval male?', 'tema | [talle] | Õhtul pärast tööd meeldib … lugeda.', 'meie | [meile] | Kohvikus meeldib … rahulik muusika.', 'teie | [teile] | Kas … meeldib laupäeva õhtul kino?', 'nemad | [neile] | Kahjuks ei meeldi … pikk talv.',
        'Kadri | [Kadrile] | Voodis meeldib … eriti lugeda.', 'Mia | [Miale] | Pargis meeldivad … suured koerad.', 'Viktor | [Viktorile] | Igal õhtul meeldib … male.', 'Oskar | [Oskarile] | Koolis meeldib … väga jalgpall.',
      ], 'g_notice'),
      B.choice('047_d_which', 'Meeldib või meeldivad?', 'Vaata, mis tuleb pärast tegusõna. Vali lausesse õige vorm.', [
        ['Mulle ___ väga väikesed koerad.', 'meeldivad', 'meeldib', 'meeldin'], ['Talle ___ jalgpall ja jooksmine.', 'meeldib', 'meeldivad', 'meeldime'], ['Meile ___ eriti õhtused jalutuskäigud pargis.', 'meeldivad', 'meeldib', 'meeldi'], ['Kas sulle ___ talvel õues ujuda?', 'meeldib', 'meeldivad', 'meeldid'],
        ['Anna ütleb, et talle ei ___ talv.', 'meeldi', 'meeldib', 'meeldivad'], ['Oskarile meeldib õues ___.', 'mängida', 'mängima', 'mängib'], ['Kadrile meeldivad head ___.', 'raamatud', 'raamatut', 'raamat'], ['Viktorile meeldib kõige rohkem ___.', 'male', 'malet', 'malega'],
      ], 'full', 'g_notice'),
      tag(B.reading('047_d_poll', 'Lehe küsitlus.', 'Mustamäe leht küsis, mis inimestele meeldib. Loe vastuseid ja kirjuta lühidalt.', 'Mis teile meeldib?',
        'Tamara, 58: Mulle meeldib väga kududa. Ma koon igal õhtul. Sokke annan ma lastelastele. Televiisorit mulle vaadata ei meeldi, see on igav.\n\nIlmar, 70: Minu lemmikmäng on male. Mulle meeldib ka looduses käia, eriti metsas. Linnas mulle ei meeldi, seal on liiga palju autosid.\n\nDmitri, 29: Mulle meeldivad filmid. Eriti meeldivad mulle vanad vene filmid. Jõusaal mulle üldse ei meeldi. Ma eelistan jalgrattaga sõita.\n\nLucía, 34: Mulle meeldib tantsida ja süüa teha. Eesti talv mulle ei meeldi, see on liiga pikk. Aga mulle meeldib lumi. Valencias ei ole lund.\n\nOskar, 8: Mulle meeldib jalgpall. Ma mängin kaks korda nädalas. Koolilõuna mulle ei meeldi, seal on liiga palju kapsast. Mu õde armastab koeri, aga meil on ainult kala.',
        [['Mida Tamara lastelastele annab?', 'sokke|sokid'], ['Miks Ilmarile linnas ei meeldi?', 'seal on liiga palju autosid|liiga palju autosid'], ['Mis filmid Dmitrile eriti meeldivad?', 'vanad vene filmid|vene filmid'], ['Mida Dmitri jõusaali asemel teeb?', 'sõidab jalgrattaga|jalgrattaga sõita'], ['Miks Lucíale Eesti talv ei meeldi?', 'see on liiga pikk|liiga pikk'], ['Mis on Lucíale Eestis uus ja meeldib?', 'lumi'], ['Mis Oskarile koolis ei meeldi?', 'koolilõuna|lõuna|kapsas']]), { task: 'R02' }),
      B.vocab('047_d_vocab', 'Tunni sõnad.', ['meeldima — нравиться', 'eriti — особенно', 'üldse — совсем', 'lemmik — любимый', 'igav — скучный', 'lõbus — весёлый', 'huvitav — интересный', 'valima — выбирать', 'taim — растение', 'partii — партия']),
      teach(tag(B.speaking('047_d_opinion', 'Kolm inimest, üks küsimus.', 'Ütle järjest kolmele inimesele: mis sulle meeldib ja miks? Iga kord räägi kiiremini.', ['Mis sulle vabal ajal kõige rohkem meeldib?', 'Mis sulle üldse ei meeldi ja miks?', 'Mis muusika sulle meeldib?', 'Kas sulle meeldib rohkem kodus olla või välja minna?'], [60, 120], ['Mulle meeldib …, sest …', 'Mulle ei meeldi …, sest …', 'Mulle meeldib rohkem …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane ütleb oma arvamuse õpetajale kolm korda, iga kord natuke kiiremini; õpetaja on vahel teisel arvamusel („Mulle ei meeldi!”) ja õpilane põhjendab.'),
      teach(tag(B.speaking('047_d_retell', 'Jaan ja Viktor kaks korda.', 'Jutusta verandal olnud vestlust kaks korda. Teine kord räägi kiiremini ja vaata vähem paberit.', ['Kus Jaan ja Viktor on?', 'Mida Viktor tahab teha?', 'Miks Jaan ei taha?', 'Mis Jaanile meeldib?', 'Kuidas vestlus lõpeb?'], [60, 120], ['Viktor tahab …', 'Jaanile ei meeldi …', 'Lõpuks nad …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda; esimene kord 2 minutit märksõnadega, teine kord 1,5 minutit ilma paberita. Õpetaja ei paranda.'),
    ],
    practice: [
      B.wordorder('047_p_order', 'Pane kokku.', 'Kirjuta pere eelistused täislausetena. Esimene sõna algab suure tähega.', ['Miale meeldivad suured koerad.', 'Mulle ei meeldi õhtul süüa.', 'Kas sulle meeldib kitarri mängida?', 'Viktorile meeldib eriti metsas käia.', 'Sofiale meeldib uusi inimesi tundma õppida.', 'Oskarile ei meeldi talvel õues olla.', 'Meile meeldivad vanad filmid.', 'Kas teile meeldib rahulik muusika?']),
      B.match('047_p_mean', 'Mida see tähendab?', 'Ühenda lause ja mõte. Mõtle, kui palju inimesele see asi meeldib.', [
        ['Mulle meeldib see väga.', 'See on tõesti hea.'], ['Mulle eriti meeldib see film.', 'See film on minu lemmik.'], ['See ei ole üldse huvitav.', 'See on väga igav.'], ['Ma eelistan teed.', 'Tee on mulle parem kui kohv.'],
        ['See mäng on lõbus.', 'Mängides me palju naerame.'], ['Ta on minu lemmikõpetaja.', 'Tema tunnid meeldivad mulle kõige rohkem.'], ['Mulle ei meeldi see üldse.', 'Ma ei taha seda kunagi teha.'], ['Mulle on see ükskõik.', 'Mul ei ole vahet, mõlemad sobivad.'],
      ], 'full', 'g_vocab'),
      teach(tag(B.examListen('047_p_radio', 'Eksaminurk: raadio „Mustamäe hääl”.', 'Ülle räägib raadios Tamara ja Ilmariga. Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere pärastlõunast! Stuudios on täna kultuurimaja Sild ringide õpetajad, Tamara ja Ilmar. Tamara, miks teile kudumine meeldib?',
        'Tamara: Tere! Mulle meeldib, et see on rahulik töö. Ma istun õhtul kodus ja koon. Pärast on mul uued sokid või müts.',
        'Ülle: Kas teie ringis käivad ainult vanad inimesed?',
        'Tamara: Ei, üldse mitte! Meil on ka noori tüdrukuid. Eelmisel aastal tuli isegi üks noormees.',
        'Ülle: Kas ta jäi ringi?',
        'Tamara: Jah, ta jäi. Nüüd koob ta kõigile oma sõpradele salle.',
        'Ülle: Mida peab inimene kaasa võtma?',
        'Tamara: Mitte midagi. Lõnga ja vardad saab meilt. Aga tasuta ei ole. Üks kuu maksab kümme eurot.',
        'Ülle: Väga tore! Ilmar, teie õpetate malet. Kas male on raske?',
        'Ilmar: Alguses on male natuke raske. Aga ma ütlen alati, et reeglid on lihtsad. Neid õpid sa ühe õhtuga.',
        'Ülle: Kes teie juurde tulevad?',
        'Ilmar: Tulevad lapsed ja pensionärid. Kõige noorem on seitse aastat vana, kõige vanem kaheksakümmend kaks.',
        'Ülle: Kas teile meeldib ka arvutiga malet mängida?',
        'Ilmar: Ei, see mulle ei meeldi. Mulle meeldib näha, kes minu vastas istub. Pärast mängu võib ka juttu ajada.',
        'Ülle: Kas uued inimesed võivad veel tulla?',
        'Tamara: Jah, ringid algavad veebruaris. Esimene kord on tasuta.',
        'Ilmar: Ja maleringi ei pea oma malet kaasa võtma. Meil on palju malelaudu.',
        'Ülle: Kas teile endile meeldib ka midagi muud peale male?',
        'Ilmar: Jah, mulle meeldib metsas käia. Seal on vaikne. Aga õhtul olen ma ikka malelaua juures.',
        'Tamara: Mulle meeldib ka laulda. Aga minu pere ütleb, et ma laulan liiga valjusti!',
        'Ülle: Selge. Kus ja millal saab ringidesse registreeruda?',
        'Ilmar: Administraator Lea on kultuurimajas iga päev. Tema juures saab registreeruda. Või kirjutage talle e-kiri.',
        'Tamara: Tulge ja tooge ka oma sõbrad kaasa! Kahekesi on alati lõbusam ja kodutee on lühem.',
        'Ilmar: Jah, ja sõbraga saab kodus ka malet harjutada. Üks mängija üksi ei saa malet mängida.',
        'Ülle: Tänan! Ja nüüd kuulame ühte eesti laulu.',
        'Ülle: Aitäh, Tamara ja Ilmar! Kuulajad, proovige midagi uut.',
      ], [
        ['Tamarale meeldib, et kudumine on rahulik töö.', true], ['Kudumisringis käivad ainult vanad inimesed.', false], ['Üks noormees koob nüüd oma sõpradele salle.', true], ['Ilmari arvates on male reeglid väga rasked.', false],
        ['Maleringi kõige noorem õpilane on seitsmeaastane.', true], ['Ilmarile meeldib eriti arvutiga malet mängida.', false], ['Uued inimesed võivad veebruaris veel ringidesse tulla.', true], ['Maleringi peab igaüks oma malelaua tooma.', false],
      ]), { harno: 'L2' }),
        'Nagu Harno A2 kuulamise 2. osas: raadiovestlus, õige või vale, tekst kõlab kaks korda. Eksamil on 6 lauset. Aeg umbes 8 minutit.'),
      B.manymatch('047_p_friends', 'Kes sobivad kokku?', 'Kes otsib mida? Ühenda inimese soov ja kuulutus raamatukogu tahvlil.',
        ['Dmitri tahab näha vanu filme.', 'Anna tahab pärast tööd tantsida.', 'Tomile meeldib mägedes käia.', 'Lucía tahab Eesti toite õppida.', 'Grete otsib võrkpallimängijat.', 'Malle räägib meeleldi raamatutest.', 'Oskar tahab jalgpalli mängida.', 'Viktor otsib malepartnerit.'],
        ['Filmiõhtu: vene filmid igal reedel.', 'Otsin tantsupartnerit kolmapäevaks.', 'Matk Haanja mägedesse juulis, tule kaasa!', 'Kokkame koos: kartul ja kala.', 'Meie meeskonnas on üks koht vaba.', 'Lugemisring otsib uusi lugejaid.', 'Poiste meeskond otsib uusi väravakütte.', 'Malering: teisipäeval on üks mängija vaba.']),
      B.formtext('047_p_letter', 'Sofia kiri Katile.', 'Sofia kirjutab Soome sõbrannale. Pane sulgudes olev sõna õigesse vormi.', 'Tere, Kati!', [
        'Tere, Kati! Kuidas sul Soomes läheb? Kas [sulle] (sina) meeldib seal ikka?',
        '',
        'Minul läheb hästi. Sel kuul otsin ma uut hobi. [Mulle] (mina) meeldib väga [ujuda] (ujuma), aga Tallinnas on ujula kallis.',
        '',
        'Annale [meeldivad] (meeldima) tantsud, nii et me läheme koos tantsuringi. Mina ei oska [tantsida] (tantsima), aga see ei ole tähtis.',
        '',
        '[Grete] (Grete) tahab, et ma tulen võrkpalli mängima. Mulle võrkpall väga ei [meeldi] (meeldima), sest ma kardan palli!',
        '',
        'Malle ütleb, et [talle] (tema) meeldib raamatukogus töötada. Seal on vaikne. Mul on ka uus lemmik: eesti [muusika] (muusika). Õhtul kuulan ma raadiot ja kirjutan sõnu üles. Nii õpin ma ka keelt. Kas sa tead, et Eestis lauldakse väga palju? Malle laulis noorena isegi laulupeol. Mulle see väga [meeldib] (meeldima). Kas sulle meeldib ka Soome muusika? Kas sa tuled kevadel külla? Sofia',
      ]),
      B.errorfix('047_p_fix', 'Paranda Tomi laused.', 'Tom kirjutab, mis talle meeldib. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Mina meeldib eesti muusika.', 'Mulle meeldib eesti muusika.'], ['Mulle meeldib õhtul tantsima.', 'Mulle meeldib õhtul tantsida.'], ['Talle meeldib suured koerad.', 'Talle meeldivad suured koerad.'], ['Mulle ei meeldib pikk talv.', 'Mulle ei meeldi pikk talv.'],
        ['Kati meeldib kooris laulda.', 'Katile meeldib kooris laulda.'], ['Mulle meeldib klassikalist muusikat.', 'Mulle meeldib klassikaline muusika.'], ['Mulle meeldivad metsas jalutada.', 'Mulle meeldib metsas jalutada.'], ['Mulle väga ei meeldi üldse male.', 'Mulle üldse ei meeldi male.'],
      ]),
      teach(tag(B.speaking('047_p_explain', 'Seleta Lucíale.', 'Lucía tuli just Eestisse ja ei tunne sinu sõpru. Seleta talle, mis kellelegi meeldib.', ['Kes on sinu parim sõber või pereliige?', 'Mis talle kõige rohkem meeldib?', 'Mis talle üldse ei meeldi?', 'Mis on teil ühine?', 'Mida te koos teete?'], [60, 120], ['Minu sõber on …', 'Talle meeldib … / meeldivad …', 'Meile mõlemale meeldib …']), { task: 'S13' }),
        'Üks-ühele: õpetaja on Lucía ja küsib „Aga mis talle ei meeldi? Miks?”. Õpilane seletab ja võrdleb kahte inimest.'),
    ],
    transfer: [
      B.text('047_t_sit', 'Pere pühapäev', 'Kadri kirjutab pere vestlusesse: „Järgmisel pühapäeval on kõik vabad! Mida me koos teeme?” Kõigile ei meeldi samad asjad. Viktori põlv valutab veel, ta ei saa kaugele kõndida. Vaata pilti: Jaan ja Viktor on väga erinevad. Kadri saadab ka häälsõnumi.'),
      tag(B.listening('047_t_kadri', 'Kadri häälsõnum.', 'Kadri räägib pere soovidest. Kuula kaks korda ja tee plaani jaoks märkmed.', [
        'Kadri: Tere, kõik! Ma küsisin, mida järgmisel pühapäeval teha.',
        'Kadri: Oskar tahab jalgpalli mängida, aga väljas on miinus kümme kraadi. Sellepärast ei ole see hea mõte. Halli eest peab ka maksma.',
        'Kadri: Mia tahab loomaaeda minna. Seal ei ole koeri, aga talle meeldivad ka karud ja hundid.',
        'Kadri: Loomaaed on pilet viis eurot ja avatud kella viieni. Aga seal tuleb palju kõndida.',
        'Kadri: Viktori põlv valutab, nii et ta saab kõndida ainult pool tundi.',
        'Kadri: Jaan tahab kodus magada! Ei, Jaan, see ei ole plaan.',
        'Kadri: Mulle meeldib kino. Kinos on kell kaks lastefilm, pilet on kuus eurot. Kinos on ka soe.',
        'Kadri: Ainult et Sofiale ei meeldi lastefilmid ja Oskar ütleb, et need on igavad.',
        'Kadri: Muuseumis on pühapäeval tasuta sissepääs. Ja seal on kohvik, kus Viktor saab istuda.',
        'Kadri: Mõelge ja kirjutage, mis teile sobib. Kell kaks sobib kõigile, sest järgmisel pühapäeval on Jaanil vaba päev. Ma ootan teie vastust täna õhtuks. Musi!',
      ], ['Õues ei saa Oskar mängida, sest väljas on väga [külm].', 'Loomaaias peab Viktor liiga palju [kõndima].', 'Kõndida saab Viktor ainult [pool tundi|30 minutit].', 'Lastefilmi pilet maksab [kuus|6] eurot.', 'Lastefilm ei sobi Sofiale ja [Oskarile].', 'Muuseum ei maksa pühapäeval midagi, sest sissepääs on [tasuta].', 'Muuseumis saab Viktor [kohvikus] istuda.', 'Kõigile sobib aeg kell [kaks|2|14].'], 'g_read'), { task: 'L07', level: 3 }),
      teach(tag(B.ideaCard('047_t_sunday', 'Mis teeme pühapäeval?', 'A on Jaan, B on Kadri. Leppige kokku üks plaan kogu perele.',
        'Pühapäeval kell kaks on kõik vabad. Väljas on miinus kümme kraadi. Viktor ei saa kaugele kõndida. Miale meeldivad loomad, Oskarile sport, Sofiale muusika, Kadrile filmid. Jaanile meeldib magada.',
        ['loomaaed', 'kino', 'muuseum', 'ujula', 'lauamängud kodus', 'koor kirikus'], 'Kuhu te lähete, mis kell ja miks see sobib kõigile?', [90, 120]), { task: 'S03', main: true }),
        'Üks-ühele: õpetaja on Jaan ja tahab ainult kodus magada; õpilane on Kadri ja näitab, mis sobib kogu perele. Lõpus ütleb õpilane plaani ja põhjuse.'),
      teach(tag(B.rolecards('047_t_new', 'Uus inimene maleringis.', 'A tuleb esimest korda maleringi, B käib seal juba. Tutvuge ja küsige.', 'Oled A. Sa oled uus. Ütle oma nimi ja kust sa tuled. Küsi, kas ring meeldib B-le ja miks. Räägi, mis sulle vabal ajal meeldib.', 'Oled B. Käid ringis kaks aastat. Ütle oma nimi. Sulle meeldib õpetaja Ilmar, aga ei meeldi, et ruum on külm. Küsi A-lt, mis talle meeldib.', ['Tere! Minu nimi on …', 'Kas sulle meeldib …?'], ['Mulle meeldib, et …', 'Aga mulle ei meeldi …']), { task: 'S01' }),
        'Üks-ühele: õpetaja on vana ringiliige ja õpilane uus, siis vahetage. Õpilane küsib vähemalt kolm küsimust.'),
      tag(B.writing('047_t_chat', 'Sõnum pere vestlusesse.', 'Kirjuta perele 5–6 lauset: kuhu ja mis kell te lähete ja miks.', [5, 6], ['meeldib', 'sobib', 'kell', 'sest'], 2), { task: 'W12' }),
      tag(B.speaking('047_t_record', 'Salvesta: mis mulle meeldib.', 'Salvesta kodus 45–60 sekundit: mis sulle vabal ajal meeldib ja mis mitte.', ['Mis sulle kõige rohkem meeldib?', 'Mis sulle üldse ei meeldi?', 'Mis meeldib sinu perele või sõbrale?', 'Mis on teil ühine ja mis erinev?', 'Mida sa selle kohta veel ütled?'], [45, 60], ['Mulle meeldib eriti …', 'Mulle ei meeldi …', 'Meile mõlemale meeldib …']), { task: 'S15' }),
      B.rubric('047_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kokkulepe on olemas: koht, aeg ja põhjus.', 'Meeldima on õiges vormis: mulle meeldib, talle meeldivad.', 'Sõnumis on vähemalt viis lauset.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('047_t_self', ['Ma saan kuuldust aru, mis kellelegi meeldib.', 'Ma ütlen: mulle meeldib, ei meeldi, eriti, üldse ei.', 'Ma lepin perega plaani kokku.', 'Ma räägin, mis mulle ja teistele meeldib.'], 'Pere plaan on valmis'),
    ],
  },

  'a2-048': {
    title: 'Kutse ja vastus',
    canDo: 'Ma saan kuuldust aru kutsest, kirjutan sõbrale 50–70-sõnalise kirja ja kutsun ta kontserdile või vastan kutsele põhjusega.',
    discover: [
      B.review('048_d_review', [['Kuhu läheb Jaani pere pühapäeval ja miks?', 'a2-047'], ['Mida sa ütled poes, kui tahad midagi odavamat?', 'a2-032'], 'Kuhu sa viimati sõpradega läksid?']),
      B.text('048_d_hook', 'Kaks piletit', 'Malle töötab raamatukogus ja sai kaks piletit kontserdile. Kultuurimaja Sild koor laulab laupäeval, 6. veebruaril. Malle ei saa minna, sest tema õde tuleb külla. Ta annab piletid Sofiale. Keda Sofia kutsub? Tema telefonis on ka teisi kutseid.'),
      tag(B.reading('048_d_model', 'Kaks kirja.', 'Sofia kutsub Annat ja Anna vastab. Loe kirju. Mis osad kirjas on?', 'Kutse ja vastus',
        'Tere, Anna!\n\nKuidas sul läheb? Mul on sulle hea uudis. Malle andis mulle kaks piletit kontserdile! Kas sa tahad minuga tulla? Kontsert on laupäeval, 6. veebruaril, kell viis. See on kultuurimajas Sild. Koor laulab eesti laule ja kontsert kestab poolteist tundi. Pilet on tasuta, Malle juba maksis. Pärast võime minna kohvile. Ma tean ühte head kohvikut, seal on väga head koogid. Palun vasta mulle reedeks, sest muidu ma kutsun Grete. Kohtume kell veerand viis kultuurimaja ees.\n\nSinu Sofia\n\nTere, Sofia!\n\nAitäh kutse eest! See on väga tore mõte, mulle meeldib koorilaul. Kahjuks ma laupäeval ei saa, sest ma olen poes tööl kella kuueni. Kas kontsert on ka mõnel teisel päeval? Mul on pühapäev vaba. Kui ei ole, siis lähme järgmisel nädalal kinno! Mina ostan piletid. Mul on sellest kahju, aga töö on töö. Palun tervita Mallet minu poolt ja ütle talle suur aitäh. Kirjuta mulle, kui sa kontserdi kohta midagi uut kuuled.\n\nKallistan! Anna',
        [['Miks Sofia kirjutab?', 'ta kutsub Anna kontserdile|kutsub kontserdile|kutse kontserdile'], ['Mis kell kontsert algab?', 'kell viis|kell 17|viis'], ['Kui kaua kontsert kestab?', 'poolteist tundi'], ['Miks Sofial piletit vaja osta ei ole?', 'Malle juba maksis|Malle maksis|pilet on tasuta'], ['Millal peab Anna vastama?', 'reedeks'], ['Miks Anna laupäeval ei saa?', 'ta on poes tööl|ta on tööl|tööl kella kuueni'], ['Mida Anna pakub, kui kontserti teisel päeval ei ole?', 'minna järgmisel nädalal kinno|kinno minna|kino']]), { task: 'R14' }),
      tag(B.listening('048_d_voice', 'Kolm häälsõnumit.', 'Sofia sõbrad kutsuvad teda. Kuula kaks korda ja kirjuta aeg, koht või sõna.', [
        'Lucía: Tere, Sofia! Siin Lucía. Kas sa tahad reedel kinno tulla?',
        'Lucía: Kinos Täht näidatakse uut Hispaania filmi. Film algab kell seitse. Pilet maksab kaheksa eurot.',
        'Lucía: Kohtume kell pool seitse kino ees. Helista mulle, kui sa saad tulla!',
        'Tom: Tere, Sofia! Tom siin. Meie klass läheb järgmisel neljapäeval teatrisse.',
        'Tom: Etendus on eesti keeles, aga see on lastele ja väga lihtne. Algus on kell kuus.',
        'Tom: Kuidas sul on? Kas sa tuled meiega? Õpetaja Maret ostab piletid. Vasta mulle homseks.',
        'Grete: Sofia, siin Grete! Pühapäeval on mul sünnipäev. Ma saan kakskümmend kolm.',
        'Grete: Tule minu sõpradega keeglisse! Me kohtume kell neli Keeglimajas.',
        'Grete: Sa ei pea midagi kaasa võtma, mina maksan kõik ise. Palun ütle mulle laupäevaks, kas sa tuled, sest ma pean raja broneerima.',
      ], ['Lucía kutsub Sofiat [kinno].', 'Film algab kell [seitse|7].', 'Kino pilet maksab [kaheksa|8] eurot.', 'Lucía ja Sofia kohtuvad kell [pool seitse|18.30].', 'Klass läheb neljapäeval [teatrisse].', 'Etendus algab kell [kuus|6|18].', 'Grete sünnipäev on [pühapäeval].', 'Grete saab [kakskümmend kolm|23] aastat vanaks.']), { task: 'L10' }),
      B.notice('048_d_notice', 'Märka: kutse ja vastus', [
        'Kutse: **Kas sa tahad** kinno **tulla**? · **Kas sul on** laupäeval **aega**? · **Tule** minuga kontserdile!',
        'Kuhu? kino → **kinno** · teater → **teatrisse** · kontsert → **kontserdile** · näitus → **näitusele** · külla',
        'Jah: **Hea meelega!** · **Väga tore mõte!** · **Tulen küll.** · **Aitäh kutse eest!**',
        'Ei: **Kahjuks ma ei saa**, **sest** ma olen tööl. · **Mul ei ole** laupäeval **aega**.',
        'Uus aeg: **Aga kuidas on** pühapäevaga? · **Kas** pühapäev **sobib**? · **Lähme** järgmisel nädalal!',
        'Kokkulepe: **Kohtume** kell viis kino ees.',
      ], 'full'),
      B.categorize('048_d_sort', 'Mida lause teeb?', 'Loe lauseid. Pane iga lause sinna, mida see inimene teeb.', [
        ['kutsub', ['Kas sa tahad teatrisse tulla?', 'Tule minuga kontserdile!', 'Kas sul on reedel aega?', 'Lähme koos kinno!']],
        ['ütleb jah', ['Hea meelega!', 'Väga tore mõte!', 'Tulen küll.', 'Aitäh, ma tulen!']],
        ['ütleb ei', ['Kahjuks ma ei saa.', 'Mul ei ole aega.', 'Sel päeval olen ma tööl.', 'Vabandust, see ei sobi.']],
        ['pakub uut aega', ['Aga kuidas on pühapäevaga?', 'Kas järgmine nädal sobib?', 'Äkki lähme homme?', 'Võib-olla järgmisel laupäeval?']],
      ], 'full', 'g_vocab'),
      tag(B.vocab('048_d_vocab', 'Tunni sõnad.', ['kutse — приглашение', 'kutsuma — приглашать', 'kontsert — концерт', 'laul — песня', 'teater — театр', 'kino — кино', 'kahjuks — к сожалению', 'mõte — мысль / идея', 'kohtuma — встречаться', 'külla — в гости']), { topic: ['kutse'] }),
      teach(tag(B.speaking('048_d_survey', 'Kuhu sa lähed?', 'Küsi kolmelt inimeselt samad küsimused. Kes käib kõige rohkem väljas?', ['Kuhu sa viimati läksid: kinno, teatrisse või kontserdile?', 'Kes sind kutsus või kelle sina kutsusid?', 'Mis sulle seal meeldis?', 'Kuhu sa tahad järgmisena minna?', 'Keda sa tahad sinna kutsuda?'], [60, 120], ['Ma käisin viimati …', 'Mind kutsus …', 'Ma tahan minna …']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Lucía, Tom, Grete). Lõpus ütleb õpilane, kes käib kõige rohkem väljas.'),
      tag(B.writing('048_d_eight', 'Kaheksa minutit: üks tore õhtu.', 'Kirjuta 8 minutit järjest: kuhu sa kellegagi läksid ja kuidas seal oli.', [8, 10], ['läksin', 'kutsus', 'meeldis', 'sest'], 2), { task: 'W06', fluency: true }),
    ],
    practice: [
      B.translation('048_p_tr', 'Kuidas öelda eesti keeles?', 'Sofia tahab need laused eesti keeles öelda. Tõlgi iga lause.', [
        'В пятницу я иду с друзьями в кино.', 'Хочешь пойти со мной в театр?', 'К сожалению, я не могу, потому что я на работе.', 'Спасибо за приглашение!',
        'Как насчёт воскресенья?', 'Встречаемся в пять часов перед кинотеатром.', 'В субботу ко мне в гости придёт сестра.', 'С удовольствием! Во сколько начинается концерт?',
      ], 'full', 'g_notice'),
      teach(tag(B.cloze('048_p_phrases', 'Eksaminurk: mida öelda?', 'Loe kaheksat lühikest vestlust. Vali igasse lünka kõige sobivam lause.', 'Kaheksa vestlust', [
        'Sofia: Tere, Anna! Laupäeval on kultuurimajas suur kontsert. Koor laulab eesti laule. Mul on kaks piletit. Kas sa tahad tulla?',
        'Anna: {*Hea meelega! Mis kell see algab?|Head aega! Mis kell see algab?|Palun väga! Mis kell see algab?}',
        '',
        'Tom: Sofia, kas sul on reedel õhtul aega? Meie klass läheb keeglisse. Dmitri on väga hea mängija. Tule ka meiega!',
        'Sofia: {*Kahjuks ma ei saa, mul on kodutöö.|Aitäh, see on minu kodutöö.|Ole hea, mul on kodutöö.} Aga järgmisel nädalal tulen hea meelega. Mis päeval te tavaliselt mängite?',
        '',
        'Lucía: Vabandust, ma jäin kümme minutit hiljaks. Buss ei tulnud ja ma pidin kõndima. Väljas on ka väga külm.',
        'Sofia: {*Pole midagi, film ei ole veel alanud.|Palun, film ei ole veel alanud.|Tere tulemast, film ei ole veel alanud.} Istu siia, ma ostsin sulle vett ja väikese popkorni.',
        '',
        'Grete: Aitäh, et sa mu sünnipäevale tulid! Kas keegel meeldis sulle?',
        'Sofia: {*Aitäh kutse eest! Oli väga tore.|Palju õnne kutse eest! Oli väga tore.|Head isu! Oli väga tore.} Ma ei ole varem keeglis käinud, aga ma tulen kindlasti veel.',
        '',
        'Malle: Sofia, tule kööki! Täna on Grete sünnipäev. Ta saab kakskümmend kolm.',
        'Sofia: {*Palju õnne, Grete!|Head aega, Grete!|Vabandust, Grete!} Ma tegin sulle koogi. Tule nüüd lauda, tee on juba valmis.',
        '',
        'Kassapidaja: Teie piletid, palun. Kaks täispiletit. Saal on teisel korrusel, teine uks paremal.',
        'Anna: {*Aitäh! Kus on garderoob?|Ole lahke! Kus on garderoob?|Tervist! Kus on garderoob?} Mul on väga paks jope seljas ja saalis on kindlasti soe.',
        '',
        'Viktor: Mina sõidan homme hommikul Tartusse. Vaatan oma õde Helgit ja viin talle õunu ja mett. Ta on nüüd kodus.',
        'Sofia: {*Head reisi! Tervita ema!|Head isu! Tervita ema!|Jõudu tööle! Tervita ema!} Ütle talle, et ma helistan pühapäeval ja tulen märtsis koju.',
        '',
        'Dmitri: Täna lõppes kontsert alles kell üheksa. Nüüd lähen koju, homme on vara tund.',
        'Tom: {*Head ööd! Kohtume homme tunnis.|Tere hommikust! Kohtume homme tunnis.|Pole tänu väärt! Kohtume homme tunnis.} Ära unusta oma õpikut! Maret tahab homme kodutööd näha.',
      ], 'g_vocab'), { task: 'R12', harno: 'R1' }),
        'Nagu Harno A2 lugemise 1. osas: igapäevased väljendid ja viisakus, kolm valikut. Eksamil on 6 küsimust. Aeg umbes 8 minutit. Küsi õpilaselt: kus ja kellele nii öeldakse?'),
      tag(B.listening('048_p_trip', 'Maret kutsub klassi teatrisse.', 'Õpetaja Maret räägib tunnis teatrist. Kuula kaks korda ja täida märkmed.', [
        'Maret: Head õpilased, kuulake, palun! Mul on teile üks hea pakkumine.',
        'Maret: Järgmisel neljapäeval, 11. veebruaril, läheme me koos teatrisse.',
        'Maret: Teater asub Pärnu maanteel, Vabaduse väljaku lähedal. Me kohtume teatri ees kell veerand kuus.',
        'Maret: Etendus algab kell kuus ja kestab ühe tunni. Vaheaega ei ole.',
        'Maret: Näidend on lastele, aga ärge naerge! Keel on lihtne ja näitlejad räägivad selgelt.',
        'Maret: Lugu räägib ühest väikesest koerast, kes otsib kodu. Lõpp on rõõmus.',
        'Maret: Pilet maksab tavaliselt kümme eurot. Meie klass saab pileti kuue euroga.',
        'Maret: Palun tooge raha esmaspäevaks Ene kätte. Ene on administraator, tema tuba on esimesel korrusel.',
        'Maret: Kui te ei saa tulla, öelge seda mulle kohe. Siis ma ei osta teile piletit.',
        'Maret: Kaaslased on ka teretulnud. Kui sa tahad oma mehe, naise või sõbra kaasa võtta, ütle seda Enele.',
        'Maret: Kui etendus on läbi, jääme kõik teatri kohvikusse. Seal räägime eesti keeles, mis meile meeldis.',
        'Maret: Ja palun ärge tulge hiljaks! Pärast kella kuut uksed suletakse ja sisse ei saa enam.',
      ], ['Klass läheb teatrisse [neljapäeval].', 'Kohtumine on teatri ees kell [veerand kuus|17.15].', 'Etendus kestab ühe [tunni].', 'Näidendi lugu räägib väikesest [koerast].', 'Klassi pilet maksab [kuus|6] eurot.', 'Raha peab Enele tooma [esmaspäevaks].', 'Pärast etendust minnakse teatri [kohvikusse].', 'Pärast kella kuut on uksed [suletud|kinni].']), { task: 'L06' }),
      tag(B.bankText('048_p_reply', 'Lucía vastab Tomile.', 'Lucía kirjutab Tomile. Pane lünka sõna kastist, kaks sõna jääb üle.', 'Teater ja kino', [
        'Tere, Tom! [[Aitäh]] kutse eest. Ma tahan väga neljapäeval teatrisse tulla. Ma lähen esimest korda Eestis teatrisse.',
        '',
        'Mart ei saa [[kahjuks]] tulla, sest ta on Soomes tööl. Aga ma küsin, kas mu õde võib tulla. Ta on praegu minu juures.',
        '',
        'Kas sa [[tahad]] reedel minuga kinno minna? Kinos Täht on hea Hispaania film. Film on ingliskeelsete tiitritega, [[sest]] sina ei oska hispaania keelt. Pilet maksab kaheksa eurot.',
        '',
        'Sofia tuleb ka, aga ainult siis, kui tal on [[aega]]. Tal on palju kodutööd. Me võime enne filmi koos süüa.',
        '',
        'Kui reede ei [[sobi]], siis mina ei pahanda. Palun helista mulle täna õhtul. [[Kohtume]] neljapäeval tunnis! Too mulle ka oma õpik, minu oma jäi Sofia juurde.',
        '',
        'Lucía',
      ], ['Mõte', 'palun']), { task: 'R04' }),
      tag(B.transformation('048_p_join', 'Ühenda kaks lauset.', 'Tee kahest lausest üks. Kasuta sõna, mis on antud.', [
        ['Ma ei saa tulla. Ma olen tööl.', '… , sest …', 'Ma ei saa tulla, sest ma olen tööl.'], ['Film on hea. Pilet on kallis.', '… , aga …', 'Film on hea, aga pilet on kallis.'],
        ['Mul on kaks piletit. Ma kutsun Anna.', '… ja …', 'Mul on kaks piletit ja ma kutsun Anna.'], ['Kas sa tuled reedel? Kas sa tuled laupäeval?', '… või …', 'Kas sa tuled reedel või laupäeval?'],
        ['Anna ei tule. Ta on haige.', '… , sest …', 'Anna ei tule, sest ta on haige.'], ['Mulle meeldib teater. Teater on kaugel.', '… , aga …', 'Mulle meeldib teater, aga teater on kaugel.|Mulle meeldib teater, aga see on kaugel.'],
        ['Sa helistad mulle. Me kohtume kino ees.', 'Kui …', 'Kui sa mulle helistad, kohtume kino ees.|Kui sa helistad mulle, kohtume kino ees.'], ['Täna ei saa. Lähme homme!', '… , aga …', 'Täna ei saa, aga lähme homme!'],
      ]), { task: 'W09' }),
      teach(B.phoneCards('048_p_call', 'Helista ja kutsu.', 'A kutsub telefonis B kinno. B ei saa alguses tulla. Leidke uus aeg.',
        'Reedel kell seitse näidatakse kinos uut filmi. Laupäeval kell kuus on sama film veel üks kord. Pilet maksab kaheksa eurot.',
        ['A (kutse kaart)', ['Tervita ja küsi, kas B-l on reedel aega.', 'Ütle, mis film ja mis kell.', 'Kui B ei saa, paku uus aeg.', 'Lepi kokku, kus te kohtute.', 'Korda aeg ja koht üle.']],
        ['B (vastuse kaart)', ['Küsi, mis film see on.', 'Reedel ei saa: sul on trenn.', 'Ütle aitäh kutse eest.', 'Laupäev sobib sulle hästi.', 'Küsi, kui palju pilet maksab.']], [90, 120]),
        'Üks-ühele: õpetaja on B ja ütleb kõigepealt „Kahjuks ma ei saa”; õpilane pakub uue aja ja lepib kohtumise kokku. Siis vahetage: õpetaja kutsub, õpilane keeldub ja pakub ise uue aja.'),
    ],
    transfer: [
      B.text('048_t_sit', 'Kontsert kaks korda', 'Sofia vaatab kultuurimaja kodulehte: koor laulab ka pühapäeval, 7. veebruaril, kell kolm! Vaata pilti: Sofia näitab telefonis piletit ja Anna vaatab oma kalendrit. Anna kirjutas ka Lucíale ja küsib temalt nõu. Nüüd saad sina kutsuda oma sõpra.'),
      B.insertion('048_t_anna', 'Anna sõnum Lucíale.', 'Loe Anna sõnumit. Pane igasse lünka sobiv fraas, kaks fraasi jääb üle.', 'Kontsert pühapäeval', [
        'Tere, Lucía! Sofia kutsus mind kontserdile. [[Alguses ma ei saanud]], sest ma olen laupäeval tööl. Nüüd on kontsert ka pühapäeval kell kolm.',
        '',
        'See aeg sobib mulle hästi. [[Pärast kontserti]] tahame minna kohvikusse. Sofia ütleb, et Pannis on hea kook. Pühapäeval on Pann lahti ainult [[kella neljani]], nii et läheme kuhugi mujale.',
        '',
        'Piletid on nüüd probleem. Malle piletid on ainult laupäevaks. Pühapäeva pilet maksab kuus eurot, aga Sofial [[ei ole palju raha]]. Mina ostan need kaks piletit. Tema maksis eelmisel korral kohvi eest.',
        '',
        '[[Kas sa tahad ka tulla]]? Sulle meeldib ju muusika. Kui jah, siis kirjuta täna õhtul. Ostan siis kolm piletit.',
        '',
        'Kallistan! Anna',
      ], ['Väga hea meelega', 'kell seitse hommikul']),
      B.planning('048_t_plan', 'Enne kirjutamist: plaan.', 'Kirjuta iga küsimuse juurde märksõnad. Kirjas on neli osa.', ['Miks sa kirjutad? (tervitus ja uudis)', 'Kuhu sa sõbra kutsud? Millal ja kus see toimub?', 'Mis saab pärast? (kohvik, kino)', 'Mis ajaks peab sõber vastama?'], 2),
      teach(B.ideaCard('048_t_when', 'Leppige aeg kokku.', 'A kutsub, B-l on palju tööd. Leppige kokku, kuhu ja millal te lähete.',
        'Teil on nädalas üks vaba õhtu. A on vaba esmaspäeval, kolmapäeval ja laupäeval. B on vaba kolmapäeval ja pühapäeval. B tahab kinno, A teatrisse.',
        ['kino Täht, kolmapäev 19', 'teater, kolmapäev 18', 'kontsert, pühapäev 15', 'kohvik pärast', 'pilet 6–10 €'], 'Kuhu te lähete, mis päeval ja kus te kohtute?', [90, 120]),
        'Üks-ühele: õpetaja on B ja tal on palju tööd; õpilane kutsub, kuulab põhjust ja pakub uue aja. Lõpus ütleb õpilane, kuhu ja millal te lähete.'),
      tag(B.examWriting('048_t_letter', 'Minu kutse.', 'Kirjuta sõbrale kiri 50–70 sõnaga. Kutsu ta üritusele ja paku, mida te veel koos teete.', 'kiri', {
        situation: 'Sul on kaks piletit. Sinu sõbral on sel nädalal vähe vaba aega. Kirjuta talle ja kutsu ta kaasa.',
        points: ['Mis uudis sul on?', 'Kuhu sa sõbra kutsud? Millal ja kus see toimub?', 'Mida te pärast teete?', 'Mis ajaks peab sõber vastama?'],
        words: [50, 70], opening: 'Tere!', closing: 'Sinu sõber',
      }), { main: true }),
      tag(B.writing('048_t_edit', 'Paranda oma kiri.', 'Loe oma kiri hindamistabeli järgi läbi. Paranda vormid ja kirjuta see puhtalt.', [5, 7], ['kas', 'kohtume', 'sest', 'kutsun'], 2), { task: 'W10' }),
      tag(B.speaking('048_t_record', 'Salvesta: häälsõnum sõbrale.', 'Salvesta kodus 45–60 sekundit: sõnum sõbrale, kellele sa kontserdi kohta räägid.', ['Kes sa oled ja miks sa helistad?', 'Kuhu ja millal sa kutsud?', 'Kui palju pilet maksab?', 'Kus ja mis kell te kohtute?', 'Mis ajaks peab sõber vastama?'], [45, 60], ['Tere, siin …', 'Kas sa tahad … tulla?', 'Kohtume …']), { task: 'S15' }),
      B.rubric('048_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kirjas on kõik neli punkti (50–70 sõna).', 'Kuhu-vorm ja tahtma + da-vorm on õiged: kinno, tahad tulla.', 'Kokkuleppes on äraütlemine, põhjus ja uus aeg.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('048_t_self', ['Ma saan kuuldust aru, kuhu ja millal mind kutsutakse.', 'Ma kutsun sõpra ja pakun uue aja.', 'Ma ütlen viisakalt ei ja ütlen põhjuse.', 'Ma kirjutan kirja kutsega.'], 'Kutse on saadetud'),
    ],
  },

  'a2-049': {
    title: 'Üritused ja vaba aja juht',
    canDo: 'Ma loen ürituste kuulutusi ja kirjutan uue õpilase vaba aja juhti 60–80-sõnalise soovituse: aeg, koht, hind ja miks minna.',
    discover: [
      B.review('049_d_review', [['Mida Anna ütles, kui ta laupäeval kontserdile ei saanud?', 'a2-048'], ['Mida ei tohi teeninduse ooteruumis teha?', 'a2-037'], 'Mis üritus toimub sel kuul sinu linnas?']),
      B.text('049_d_brief', 'Meie projekt: vaba aja juht', 'Märtsis tulevad keelekooli Sõna uued õpilased. Ene palub õpilastel teha väikese „Uue õpilase vaba aja juhi”. Selles on üritused ja kohad Mustamäel: kuhu minna, millal, kui palju see maksab ja miks see on hea. Igaüks kirjutab ühe soovituse. Kõigepealt kogume infot.'),
      teach(tag(B.examListen('049_d_clips', 'Eksaminurk: kaheksa teadet.', 'Sofia kuuleb raadiost ja bussis lühikesi teateid. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Tähelepanu! Kino Täht lõunaseanss algab täna kell üks. Pilet maksab ainult neli eurot. Eesti filmil on ka vene tiitrid. Kassa on avatud pool tundi enne filmi. Tulge ja võtke oma sõbrad kaasa. Hommikul saalis on alati palju vabu kohti.',
        'Head kuulajad! Pühapäeval on Mustamäel suusapäev. Algus on kell kümme spordihalli ees. Kõik võivad tulla, ka need, kes ei ole varem suusatanud. Suusad saab tasuta. Kuum tee maksab ühe euro. Riietuge soojalt, sest ilm on külm.',
        'Bussi number viis ei sõida sel nädalavahetusel kultuurimaja juurde, sest teel on remont. Palun kasutage bussi number kaheksa. See buss sõidab iga kahekümne minuti tagant ja peatub maja ees. Sõidupilet on tavaline, kaks eurot. Vabandame väga.',
        'Kultuurimaja teatab: Tamara kudumise tund ei ole laupäeval, vaid pühapäeval kell kaksteist. Tamara laupäeval ei saa. Lõnga saab kultuurimajast, aga oma vardad palun võtke kaasa. Tund kestab kaks tundi ja on kõigile tasuta. Uued inimesed on väga oodatud.',
        'Raamatukogu on sel laupäeval avatud kella kümnest kolmeni. Tule ja vali endale raamat! Lastele on kell üksteist lugemistund. Lugejakaarti saad teha kohapeal. Kaasa võta ainult dokument. Tere tulemast, kõik on tasuta.',
        'Täna õhtul kell seitse on ujulas Kalev muusikaõhtu. Ujumine muusikaga kestab kaks tundi ja pilet maksab seitse eurot. Ära unusta oma ujumismütsi kaasa võtta, ilma selleta basseini ei saa!',
        'Mustamäe keskuses on sel nädalal ostjatele üllatus. Kui ostad üle kahekümne euro eest, saad teisel korrusel tasuta kohvi. Näita kohvikus oma kviitungit. Pakkumine kehtib pühapäevani. Kohvik on avatud kella kümnest kuueni.',
        'Tähelepanu, kontserdi külastajad! Kontsert algab viisteist minutit hiljem. Koor on bussis ja bussil on väike probleem. Palun oodake fuajees ja ärge minge koju. Kohvik on avatud. Vabandame ja täname teid mõistmise eest.',
      ], [
        ['Kui palju maksab lõunaseansi pilet?', 'neli eurot', 'kolm eurot', 'kuus eurot'], ['Mida saab suusapäeval tasuta?', 'suusad', 'kuuma tee', 'tasuta bussi'], ['Mis buss sõidab nädalavahetusel kultuurimaja juurde?', 'buss number kaheksa', 'buss number viis', 'buss number kaks'], ['Mis päeval on kudumise tund?', 'pühapäeval', 'laupäeval', 'reedel'],
        ['Mis kellani on raamatukogu laupäeval avatud?', 'kella kolmeni', 'kella kümneni', 'kella viieni'], ['Mida tuleb muusikaõhtule kaasa võtta?', 'ujumismüts', 'kontserdi pilet', 'oma kitarr'], ['Mille eest saab keskuses tasuta kohvi?', 'kui ostad üle 20 euro eest', 'kui tuled hommikul', 'kui sul on kaart'], ['Miks kontsert algab hiljem?', 'koor on bussis', 'saal on kinni', 'pilet ei tööta'],
      ]), { task: 'L01', harno: 'L1' }),
        'Nagu Harno A2 kuulamise 1. osas: lühikesed teated (20–30 s), kolm valikut, iga tekst kõlab kaks korda. Eksamil on 7 teadet. Aeg umbes 8 minutit.'),
      tag(B.reading('049_d_poster', 'Kultuurimaja kava.', 'Loe kultuurimaja Sild nädalavahetuse kava. Vasta küsimustele nii lühidalt kui saad.', 'Avatud uste nädalavahetus',
        'Kultuurimaja Sild, Mustamäe. Tule ja proovi! Sissepääs on kõigile tasuta, kui ei ole kirjutatud teisiti.\n\nLaupäev, 20. veebruar\nKell 10–14 Puutöö töötuba lastele ja täiskasvanutele. Õpetaja on Joel. Teeme linnumaja. Pilet 8 eurot, sees on ka puit. Registreerimine: sild@example.com.\nKell 12–13 Kudumise tund Tamaraga. Võta kaasa oma vardad.\nKell 15–16.30 Maleturniir. Ilmar õpetab algajaid ja mängib ise kõigiga.\n\nPühapäev, 21. veebruar\nKell 11–15 Laste joonistusnäitus teisel korrusel.\nKell 13–14 Tantsutund Steniga. Tantsida võivad kõik, partnerit ei ole vaja.\nKell 16 Koorikontsert. Kestus üks tund. Pilet 5 eurot, lastele tasuta.\n\nKohvik on avatud mõlemal päeval kella 10–17. Maja juures saab tasuta parkida. Bussid 5 ja 8 peatuvad maja ees. Lapsed alla seitsme aasta tulevad koos täiskasvanuga.',
        [['Mitu tundi kestab puutöö töötuba?', 'neli tundi|neli|4'], ['Mida töötoas tehakse?', 'linnumaja'], ['Kas kudumise tund maksab?', 'ei|ei maksa|see on tasuta|tasuta'], ['Mis kell algab maleturniir?', 'kell 15|kell kolm|15'], ['Kus näitus on?', 'teisel korrusel'], ['Kui palju maksab kontsert täiskasvanule?', '5 eurot|viis eurot'], ['Mida on vaja enne puutöö töötuba teha?', 'registreeruda|registreerimine|end registreerida']], 'g_read'), { task: 'R08' }),
      tag(B.reading('049_d_guests', 'Kus nad käisid?', 'Lucía, Dmitri ja Tom kirjutavad keelekooli lehte, kus nad käisid. Vasta lühidalt.', 'Meie nädalavahetus',
        'Lucía: Laupäeval käisin ma Mustamäe raamatukogus. See asub Akadeemia teel, bussipeatuse lähedal. Malle aitas mul leida lihtsa raamatu. Lugejakaart oli tasuta. Pühapäeval on raamatukogu kahjuks kinni.\n\nDmitri: Reede hommikul käisin ma kinos Täht. Hommikune pilet maksab ainult neli eurot. Film kestis kaks tundi ja saal oli peaaegu tühi. Filmil olid eesti tiitrid. Ma õppisin kümme uut sõna!\n\nTom: Mina läksin pühapäeval Nõmme turule. Turg on avatud kella kaheksast kolmeni. Müüjad räägivad meelsasti, nii sain ma eesti keelt harjutada. Viktor müüs mulle mett ja õunu. Sissepääs on tasuta, aga võta sularaha kaasa. Mul ei olnud ja ma pidin automaadi juurde minema.',
        [['Mis päeval on raamatukogu kinni?', 'pühapäeval'], ['Kui palju Lucía lugejakaardi eest maksis?', 'mitte midagi|see oli tasuta|tasuta'], ['Mis päeval käis Dmitri kinos?', 'reedel|reede hommikul'], ['Kui kaua film kestis?', 'kaks tundi'], ['Mis keeles olid filmi tiitrid?', 'eesti keeles'], ['Kuidas sai Tom turul keelt harjutada?', 'müüjatega rääkides|müüjad räägivad meelsasti|müüjatega'], ['Miks pidi Tom automaadi juurde minema?', 'tal ei olnud sularaha|sularaha ei olnud']]), { task: 'R09' }),
      tag(B.examListen('049_d_who', 'Kes läheb kuhu?', 'Sofia ja Grete räägivad kavast. Kuula kaks korda. Ühenda inimene ja üritus.', 'match', [
        'Grete: Sofia, kas sa oled kava näinud? Mina lähen pühapäeval Steni tantsutundi.',
        'Sofia: Tore! Mina tahan koorikontserti kuulata. Kas sa tead, kes veel tuleb?',
        'Grete: Sinu onu Viktor läheb maleturniirile. Ta ütles, et ta võidab kõik.',
        'Sofia: Muidugi! Malle läheb Tamara kudumise tundi. Ta otsib juba oma vardaid.',
        'Grete: Aga Anna? Ma kuulsin, et ta tahab midagi teha.',
        'Sofia: Anna läheb koos Jaaniga puutöö töötuppa. Nad teevad linnumaja.',
        'Grete: Ja väike Mia?',
        'Sofia: Mia läheb oma joonistusi näitusele vaatama. Üks pilt on tema oma! Kadri läheb temaga teisele korrusele.',
        'Grete: Ja Lucía? Tema tantsib ka meeleldi.',
        'Sofia: Ei, Lucía läheb hoopis kultuurimaja kohvikusse. Ta tahab eesti pirukaid proovida. Mina lähen pärast kontserti tema juurde.',
        'Grete: Kõik on siis kultuurimajas! Kuidas sina sinna saad?',
        'Sofia: Bussiga. Buss number kaheksa peatub maja ees. Ma võtan ka Malle kaasa.',
      ], [['Grete läheb pühapäeval', 'Steni tantsutundi'], ['Sofia tahab kuulata', 'koorikontserti'], ['Viktor mängib', 'maleturniiril'], ['Malle otsib vardaid', 'kudumise tunni jaoks'], ['Anna ja Jaan teevad', 'puutöö töötoas linnumaja'], ['Väike Mia vaatab', 'oma pilti näitusel'], ['Lucía proovib pirukaid', 'kultuurimaja kohvikus'], ['Kadri on koos Miaga', 'teisel korrusel']]), { task: 'L09' }),
      B.notice('049_d_notice', 'Märka: kuulutuse keel', [
        'Aeg: **kell 10–14** = **kella kümnest kaheni** · **alates** kella kümnest',
        'Päev: **laupäeval**, **20. veebruaril** · **Kestus:** üks tund, **kaks tundi**, **poolteist tundi**',
        'Hind: Pilet **maksab** viis **eurot**. Sissepääs on **tasuta**. Lastele **tasuta**.',
        'Tegevus: Üritus **toimub** kultuurimajas. **Registreerimine** on e-kirjaga.',
        'Soovitus: **Ma soovitan** minna, sest … · See **sobib** lastele. · See on **hea**, kui sulle meeldib …',
      ], 'full'),
      B.choice('049_d_forms', 'Kuidas kuulutus räägib?', 'Vali õige vorm. Pane tähele, mida küsitakse.', [
        ['Laupäeval on töötuba avatud kella ___ kaheni.', 'kümnest', 'kümme', 'kümneni'], ['Koori kontsert saalis kestab üks ___.', 'tund', 'tundi', 'tunnid'], ['Kultuurimaja kohvik on lahti kella ___ .', 'viieni', 'viiest', 'viis'], ['Pilet täiskasvanule maksab sel õhtul viis ___.', 'eurot', 'euro', 'eurod'],
        ['Ilmari maleturniir on ___ kell kolm.', 'laupäeval', 'laupäev', 'laupäevast'], ['See tore üritus ___ kultuurimajas.', 'toimub', 'toimuma', 'toimumine'], ['Teatrietendus kestab täna kaks ___.', 'tundi', 'tund', 'tunnid'], ['Ma ___ seda kontserti kõigile oma sõpradele.', 'soovitan', 'soovitama', 'soovitus'],
      ], 'full', 'g_notice'),
      tag(B.vocab('049_d_vocab', 'Tunni sõnad.', ['üritus — мероприятие', 'näitus — выставка', 'tasuta — бесплатно', 'algus — начало', 'sissepääs — вход', 'soovitama — рекомендовать', 'soovitus — рекомендация', 'pilet — билет', 'kassa — касса', 'kava — программа']), { topic: ['üritus', 'näitus'] }),
      teach(tag(B.phoneCards('049_d_box', 'Helista kaks korda kassasse.', 'A küsib kassas ürituse kohta, B vastab kava järgi. Tehke kaks korda, teine kord kiiremini.',
        'Kultuurimaja Sild, avatud uste nädalavahetus. Kasutage kultuurimaja kava.',
        ['Klient (küsimuste kaart)', ['Ütle, mis üritus sind huvitab.', 'Küsi, mis päeval ja mis kell see on.', 'Küsi, kui kaua see kestab.', 'Küsi, kui palju see maksab.', 'Küsi, kas pead end registreerima.']],
        ['Kassapidaja (vastuste kaart)', ['Vaata kava ja ütle aeg.', 'Ütle kestus.', 'Ütle hind või „tasuta”.', 'Ütle, kas on vaja registreerida.', 'Ütle: „Tere tulemast!”']], [90, 120]), { fluency: true, level: 3 }),
        'Üks-ühele: õpetaja on kassapidaja, õpilane küsib kahe ürituse kohta. Teine kord õpilane küsib kiiremini ja ilma paberita. Siis vahetage.'),
    ],
    practice: [
      B.match('049_p_words', 'Mida see tähendab?', 'Mis sõna sobib selgitusega? Ühenda kuulutuse sõna ja selle mõte.', [
        ['tasuta', 'see ei maksa midagi'], ['täiskasvanu', 'inimene, kes ei ole laps'], ['töötuba', 'seal tehakse koos midagi'], ['näitus', 'seal vaadatakse pilte'],
        ['etendus', 'seda vaadatakse teatris'], ['sissepääs', 'kuhu ja kuidas saab uksest sisse'], ['registreerimine', 'kirjutad ennast nimekirja'], ['kestus', 'kui kaua miski kestab'],
      ], 'full', 'g_vocab'),
      B.crossword('049_p_cross', 'Ürituse sõnad.', 'Loe vihjet ja kirjuta sõna, mida vajad juhi tekstis.', [
        ['See ei maksa midagi', 'tasuta'], ['Seal vaadatakse pilte', 'näitus'], ['Seda ostad kassast', 'pilet'], ['Seal näidatakse filme', 'kino'],
        ['Kontsert või näitus on üks …', 'üritus'], ['Nimekiri, mis kell mida tehakse', 'kava'], ['Seal müüakse pileteid', 'kassa'], ['Ürituse esimene minut', 'algus'],
      ], 'full'),
      tag(B.reading('049_p_fast', 'Kiiresti lugemine: viis võimalust.', 'Loe lehest viit soovitust. Sul on 5 minutit, siis vasta lühidalt.', 'Kuhu nädalavahetusel minna?',
        'Linnaleht soovitab. Kas sul on nädalavahetusel vaba aega? Siin on viis võimalust.\n\nEsiteks kino Täht. Hommikuti maksab pilet ainult neli eurot ja saal on tühi. Filmid on eesti tiitritega, see on hea keele õppimiseks.\n\nTeiseks ujula Kalev. Laupäeva hommikul maksab pilet kuus eurot. Lapsed kuni seitse aastat ujuvad tasuta. Võta kindlasti ujumismüts kaasa.\n\nKolmandaks Mustamäe raamatukogu. Laupäeviti on seal lastele lugemistund. Täiskasvanud võivad samal ajal kohvi juua ja ajalehti lugeda. Kõik on tasuta.\n\nNeljandaks suusatamine Nõmmel. Kui lund on, on rajad avatud iga päev. Suuski saab rentida. Üks tund maksab kaheksa eurot.\n\nViiendaks turg. Pühapäeval on Nõmme turul väike laat. Seal saab maitsta kohalikku mett ja osta käsitööd. Sissepääs on tasuta, aga raha võta kaasa!',
        [['Millal on kinopilet odav?', 'hommikuti|hommikul'], ['Miks on kino hea keele õppimiseks?', 'filmid on eesti tiitritega|eesti tiitrid|tiitrid'], ['Kes ujuvad tasuta?', 'lapsed kuni seitse aastat|lapsed'], ['Mida teevad täiskasvanud lugemistunni ajal?', 'joovad kohvi ja loevad ajalehti|joovad kohvi'], ['Kui palju maksab suuskade rent tunnis?', 'kaheksa eurot|8 eurot'], ['Mida saab turul osta?', 'käsitööd|mett']]), { task: 'R15', fluency: true }),
      tag(B.examListen('049_p_desk', 'Kultuurimaja kassas.', 'Jaan ja Anna on kultuurimaja kassas. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Jaan: Tere! Meil on küsimus töötoa kohta. Kas laupäeval on veel vabu kohti?',
        'Lea: Tere! Hetk, ma vaatan. Jah, kolm kohta on veel vabad. Kas te olete kahekesi?',
        'Jaan: Jah, mina ja minu tuttav. Ja võib-olla ka minu poeg. Ta on kaheksa.',
        'Lea: Väga hea. Lapsed maksavad neli eurot, täiskasvanud kaheksa.',
        'Anna: Mis kell see algab? Sel laupäeval olen ma kella kaheteistkümneni tööl.',
        'Lea: Algus on kell kümme, aga töötuba kestab kella kaheni. Te võite ka hiljem tulla.',
        'Anna: Kas ma saan siis ka linnumaja lõpuni teha?',
        'Lea: Joel ütleb, et linnumaja tegemiseks on vaja umbes kaks tundi. See on täpselt paras.',
        'Jaan: Kas meil on vaja midagi kaasa võtta?',
        'Lea: Puit ja tööriistad on meil olemas. Võtke ainult vanad riided, sest töö on tolmune.',
        'Anna: Kas kaardiga saab maksta?',
        'Lea: Jah, muidugi. Kolm piletit on kokku kakskümmend eurot. Palun öelge oma nimed, ma kirjutan nimekirja.',
        'Jaan: Jaan Mets ja Oskar Mets. Ja minu tuttav Anna kirjutab ise oma nime.',
        'Anna: Hästi. Aga üks küsimus veel. Kas pärast saame seal ka süüa?',
        'Lea: Jah, kohvik on avatud kella viieni. Pirukad on väga head. Head päeva teile!',
      ], [
        ['Mitu kohta on töötoas veel vaba?', 'kolm', 'kaks', 'kaheksa'], ['Kui palju maksab Oskari pilet?', 'neli eurot', 'kaheksa eurot', 'kakskümmend eurot'], ['Mis kellani on Anna sel laupäeval tööl?', 'kella kaheteistkümneni', 'kella kümneni', 'kella kaheni'], ['Kui kaua võtab linnumaja tegemine?', 'umbes kaks tundi', 'umbes neli tundi', 'umbes pool tundi'],
        ['Mida peab töötuppa kaasa võtma?', 'vanad riided', 'puitu', 'tööriistad'], ['Kui palju maksavad kolm piletit kokku?', 'kakskümmend eurot', 'kaheksa eurot', 'kolmkümmend eurot'], ['Mida Anna lõpus küsib?', 'kas seal saab süüa', 'kas seal saab tantsida', 'kas ta võib hiljem maksta'], ['Mis on kohvikus väga head?', 'pirukad', 'koogid', 'võileivad'],
      ]), { task: 'L02' }),
      B.errorfix('049_p_fix', 'Paranda kuulutuse viga.', 'Dmitri tegi kuulutuses vigu. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Kontsert kestab kaks tunnid.', 'Kontsert kestab kaks tundi.'], ['Pilet maksab viis eurod.', 'Pilet maksab viis eurot.'], ['Ma lähen laupäeval näitusel.', 'Ma lähen laupäeval näitusele.'], ['Töötuba on kella kümme kaheni.', 'Töötuba on kella kümnest kaheni.'],
        ['Laupäev on meil kontsert.', 'Laupäeval on meil kontsert.'], ['Ma ostan kassast üks pilet.', 'Ma ostan kassast ühe pileti.'], ['Kultuurimajas toimuvad täna üritus.', 'Kultuurimajas toimub täna üritus.'], ['Ma soovitan minna kino.', 'Ma soovitan minna kinno.'],
      ]),
      tag(B.insertion('049_p_house', 'Kuidas linnumaja sünnib?', 'Joel kirjutab oma töötoast. Pane laused õigesse kohta, üks lause jääb üle.', 'Linnumaja kahe tunniga', [
        'Töötoa algus on lihtne. [[Kõigepealt näitan ma kõigile valmis linnumaja.]] Siis saab iga inimene kuus väikest puutükki.',
        '',
        '[[Siis loeme me koos juhendit.]] Selles on viis lühikest sammu. Alguses paneme puutükid lauale õigesse järjekorda.',
        '',
        'Pärast seda tuleb haamer. [[Lapsed töötavad alati koos täiskasvanuga.]] Kui üks samm on tehtud, võtame väikese pausi ja joome teed.',
        '',
        'Lõpuks värvime linnumaja. [[Iga inimene võib ise värvi valida.]] Värv kuivab umbes pool tundi, siis saad oma maja koju viia.',
        '',
        '[[Kevadel saad sa oma linnumaja õue panna.]] Mulle meeldib väga, kui inimesed saadavad mulle pärast pilte.',
      ], ['Linnumaja ei tohi kunagi värvida.']), { task: 'R10' }),
      B.transformation('049_p_short', 'Kirjuta kuulutuse sõnadega.', 'Sõber kirjutas pikalt. Kirjuta sama mõte lühidalt. Algus on antud.', [
        ['Kontsert algab kell viis ja lõpeb kell kuus.', 'Kontsert kestab …', 'Kontsert kestab üks tund.'], ['Selle eest ei pea maksma.', 'Üritus on …', 'Üritus on tasuta.'],
        ['Töötuba algab kell kümme ja lõpeb kell kaks.', 'Töötuba on kella …', 'Töötuba on kella kümnest kaheni.'], ['Lapsed ei pea maksma.', 'Lastele on …', 'Lastele on tasuta.'],
        ['Ma arvan, et sa pead sinna minema.', 'Ma soovitan …', 'Ma soovitan sinna minna.|Ma soovitan sul sinna minna.'], ['Näitus on laupäeval.', 'Näitus toimub …', 'Näitus toimub laupäeval.'],
        ['Üks pilet on viis eurot.', 'Pilet maksab …', 'Pilet maksab viis eurot.'], ['Kontsert on pühapäeval kell neli.', 'Pühapäeval kell neli …', 'Pühapäeval kell neli on kontsert.'],
      ]),
      teach(B.examWriting('049_p_card', 'Visiitkaardi järgi.', 'Kirjuta juhi jaoks visiitkaardi järgi 40–60 sõna. Vasta neljale küsimusele.', 'teade', {
        situation: 'Visiitkaart: Tamara Vaher, kudumisringi õpetaja · Kultuurimaja Sild, Sõpruse puiestee 40, Tallinn · esmaspäeviti kell 17–19 · tel 5551 2040 · sild@example.com',
        points: ['Kes on Tamara Vaher?', 'Kus ta töötab?', 'Millal on ring?', 'Kuidas saab temaga ühendust võtta?'],
        words: [40, 60],
      }),
        'Nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli küsimust (kes, kus, millal, kontakt). Eksamil vähemalt 25 sõna. Hinda: iga sisupunkt 1 punkt, keel 0–4 punkti. Aeg umbes 8 minutit.'),
    ],
    transfer: [
      B.text('049_t_sit', 'Juht saab valmis', 'Enne reedet peab iga õpilane andma Enele oma soovituse. Vaata pilti: Jaan näitab Annale töötoa piletit ja tööriistu. Anna vaatab kalendrit ja rahakotti. Nii valivad inimesed üritust: aeg ja hind on tähtsad. Kes on uued õpilased? Mis neile sobib?'),
      tag(B.profiles('049_t_new', 'Neli uut õpilast.', 'Ene saatis info uute õpilaste kohta. Loe ja täida laused.', [
        ['Irina, 35', ['kaks last, 5 ja 8', 'vaba laupäeval', 'vähe raha', 'tahab rääkida eesti keelt'], ['Irinale sobib [raamatukogu], sest see on [tasuta].', 'Tema laste jaoks on seal [lugemistund].']],
        ['Mikk, 22', ['õpib ülikoolis', 'vaba õhtuti', 'meeldib sport', 'ei taha istuda'], ['Mikule sobib [spordihall], sest talle meeldib [sport].', 'Õhtul on hall [avatud].']],
        ['Paula, 60', ['pensionär', 'vaba iga päev', 'meeldib käsitöö', 'tahab sõpru'], ['Paulale sobib [kudumisring], sest talle meeldib [käsitöö].', 'Seal on ka teisi [inimesi].']],
        ['Oleg, 45', ['töötab sadamas', 'vaba pühapäeval', 'meeldib muusika', 'ei oska hästi eesti keelt'], ['Olegile sobib [koorikontsert], sest talle meeldib [muusika].', 'Kontsert on [pühapäeval] kell neli.']],
      ], '2'), { level: 3 }),
      teach(tag(B.rolecards('049_t_desk', 'Kassas on probleem.', 'A tuli kontserdile, aga piletil on vale päev. B on kassapidaja. Lahendage probleem.', 'Oled A. Sul on pilet laupäevaks, aga täna on pühapäev. Tulid kontserdile. Ütle, mis juhtus. Palu uut piletit. Sul ei ole enam raha.', 'Oled B. Kõik pühapäeva piletid on müüdud. Saalis on ainult kaks seisukohta. Järgmine kontsert on 7. märtsil. Paku lahendust.', ['Vabandust, mul on probleem …', 'Kas on võimalik …?'], ['Kahjuks täna …', 'Ma pakun, et …']), { task: 'S10' }),
        'Üks-ühele: õpetaja on kassapidaja ja ütleb kõigepealt „Täna on kõik täis”; õpilane selgitab, küsib uut aega ja lepib kokku. Siis vahetage rollid.'),
      tag(B.examWriting('049_t_form', 'Registreerimise vorm.', 'Täida vorm kultuurimaja töötoa jaoks. Vasta igale küsimusele täislausega.', 'kusimustik', {
        situation: 'Laupäeva töötuba Joeli juures. Vormi tuleb täita vähemalt päev enne töötuba.',
        questions: ['Mis on teie nimi?', 'Kuidas saame teiega ühendust võtta?', 'Mis töötuppa te tulete?', 'Miks te tahate tulla?', 'Kas te olete seda varem teinud?', 'Mis kell te saate tulla?', 'Kas teiega tuleb ka lapsi?', 'Kuidas te maksate?'],
      }), { level: 3 }),
      tag(B.examWriting('049_t_guide', 'Minu soovitus juhti.', 'Kirjuta juhi jaoks soovitus 60–80 sõnaga. Vali üks üritus või koht.', 'jutt', {
        situation: 'Pealkiri on „Minu soovitus uuele õpilasele”. Teie teksti loevad uued õpilased, kes ei tunne Mustamäed.',
        points: ['Kuhu sa soovitad minna?', 'Millal ja kus see on?', 'Kui palju see maksab?', 'Miks see on hea ja kellele see sobib?'],
        words: [60, 80],
      }), { main: true }),
      tag(B.speaking('049_t_record', 'Salvesta: minu soovitus.', 'Salvesta kodus 45–60 sekundit: tutvusta oma soovitust nii, et uus õpilane tahab minna.', ['Kuhu sa soovitad minna?', 'Millal ja kus see on?', 'Kui palju see maksab?', 'Kes seal käib ja mida seal teha saab?', 'Miks see sulle meeldib?'], [45, 60], ['Ma soovitan …', 'See on …', 'Minge sinna, sest …']), { task: 'S15' }),
      B.rubricW2('049_t_rubric'),
      B.selfcheck('049_t_self', ['Ma loen ürituse kuulutust ja leian aja, koha ja hinna.', 'Ma küsin kassas ürituse kohta.', 'Ma täidan registreerimise vormi.', 'Ma kirjutan soovituse uuele õpilasele.'], 'Vaba aja juht on valmis'),
    ],
  },

  'a2-050': {
    title: 'Mooduli eksam: vaba aeg',
    assessment: true,
    canDo: 'Ma näitan eksamis, et loen kuulutusi ja kirja, saan kuuldust aru, kirjutan kutse ja räägin oma vabast ajast (eesmärk on vähemalt 80% igas osas).',
    discover: [
      B.text('050_d_intro', 'Mooduli eksam Harno A2 vormis', 'Täna teed mooduli 10 eksami Harno A2 vormis. Igal osal on oma aeg: kirjutamine, lugemine, kuulamine ja rääkimine. See leht on soojendus enne eksamit. Korda mooduli tähtsamat. Eesmärk on vähemalt 80% igas osas.'),
      B.notice('050_d_notice', 'Mooduli kokkuvõte', ['Hobi: **käin ujumas**, **mängin malet**, **teen sporti**, minu hobi on **lugemine**', 'Meeldib: **mulle meeldib** muusika / **tantsida**, **meeldivad** koerad, **ei meeldi**', 'Kutse: **Kas sa tahad** kinno **tulla?** **Hea meelega!** **Kahjuks ma ei saa, sest …**', 'Kuulutus: **kella kümnest kaheni**, **tasuta**, pilet maksab viis **eurot**, kestab kaks **tundi**'], 'full'),
      B.vocab('050_d_vocab', 'Mooduli võtmesõnad.', ['hobi — хобби', 'ring — кружок', 'lemmik — любимый', 'meeldima — нравиться', 'kutsuma — приглашать', 'kahjuks — к сожалению', 'üritus — мероприятие', 'tasuta — бесплатно', 'soovitama — рекомендовать', 'pilet — билет']),
      B.reading('050_d_week', 'Jaani vaba päev.', 'Korda: loe Jaani kirja õele ja kirjuta vastused lühidalt.', 'Tere, Sofia!',
        'Tere, Sofia! Täna oli mul üle pika aja vaba päev. Hommikul magasin kella üheksani. Siis käisin Oskariga jalgpalli mängimas. Oskarile meeldib väga mängida, aga mina olen juba vana. Mul valutavad jalad! Pärast lõunat kastsin ma oma taimi. Õhtul tuli onu Viktor oma malega. Ta tahab mulle ikka malet õpetada. Kaotasin kolm korda. Male mulle ei meeldi, aga onu on rõõmus. Kadri ja Mia käisid samal ajal näitusel. Järgmisel laupäeval läheme kõik koos kultuurimajja. Oskar ja mina teeme linnumaja. Kas sa tuled ka meiega? Pärast võime koos süüa. Kui sul ei ole laupäeval aega, tule pühapäeval meile lõunale. Kirjuta, kui sul on aega.',
        [['Mis kellani Jaan magas?', 'kella üheksani|üheksani|9'], ['Kellega Jaan jalgpalli mängis?', 'Oskariga'], ['Mida Jaan pärast lõunat tegi?', 'kastis taimi|kastis oma taimi'], ['Mitu korda Jaan malet mängides kaotas?', 'kolm korda|kolm|3'], ['Kus käisid Kadri ja Mia?', 'näitusel'], ['Mida teevad Jaan ja Oskar kultuurimajas?', 'linnumaja|teevad linnumaja']]),
      B.choice('050_d_quiz', 'Mooduli viktoriin.', 'Mida sa mooduli lugudest mäletad? Vali iga lause kohta õige vastus.', [
        ['Mis ringi läksid Sofia ja Anna?', 'tantsuringi', 'maleringi', 'koori'], ['Mida Jaan verandal kasvatab?', 'taimi', 'õunu', 'kartuleid'], ['Kes andis Sofiale kontserdi piletid?', 'Malle', 'Anna', 'Maret'], ['Miks Anna laupäeval kontserdile ei saanud?', 'ta oli tööl', 'ta oli haige', 'tal ei olnud raha'],
        ['Mida tehti Joeli töötoas?', 'linnumaja', 'malelauda', 'salli'], ['Mis päeval oli koori teine kontsert?', 'pühapäeval', 'esmaspäeval', 'neljapäeval'],
      ], 'full', 'g_read'),
      B.transformation('050_d_change', 'Teisiti öeldud.', 'Ütle sama mõte mooduli vormidega. Alusta antud sõnadest.', [
        ['Ma armastan ujuda.', 'Mulle …', 'Mulle meeldib ujuda.'], ['Ma ujun igal hommikul.', 'Ma käin …', 'Ma käin igal hommikul ujumas.|Ma käin ujumas igal hommikul.'], ['Malle loeb palju raamatuid.', 'Malle hobi on …', 'Malle hobi on lugemine.'], ['Viktor armastab koeri.', 'Viktorile …', 'Viktorile meeldivad koerad.'], ['Kontsert kestab tund aega.', 'Kontsert kestab üks …', 'Kontsert kestab üks tund.'], ['Täna ma ei tule. Mul on trenn.', '… , sest …', 'Täna ma ei tule, sest mul on trenn.'],
      ]),
      B.categorize('050_d_sort', 'Kuhu see kuulub?', 'Pane mooduli sõnad rühma, kus neid kõige sagedamini kasutad.', [
        ['hobi', ['male', 'kudumine', 'koor', 'trenn']], ['kutse', ['Hea meelega!', 'Kahjuks ma ei saa.', 'Kohtume kino ees.', 'Kas sul on aega?']], ['kuulutus', ['tasuta', 'algus', 'sissepääs', 'pilet']],
      ], 'full', 'g_vocab'),
      B.match('050_d_pairs', 'Küsimus ja vastus.', 'Ühenda küsimus ja sobiv vastus. Mõtle mooduli vestlustele.', [
        ['Mis on sinu lemmikhobi?', 'Ma käin kaks korda nädalas ujumas.'], ['Kas sulle meeldib see film?', 'Ei, see on minu arvates igav.'], ['Kas sa tuled reedel kinno?', 'Kahjuks ei saa, mul on trenn.'], ['Kui kaua näitus avatud on?', 'Kella kümnest viieni.'], ['Kui palju pilet maksab?', 'Lastele on see tasuta.'], ['Kus me kohtume?', 'Kell kuus kino ees.'],
      ], 'full', 'g_vocab'),
      B.gaps('050_d_gaps', 'Kordame lünki.', 'Kirjuta sulgudes olev sõna vormis, mis lausesse sobib.', ['Eile käisin ma metsas [jooksmas]. (jooksma)', 'Mu vend mängib õhtuti [tennist]. (tennis)', 'Oskarile [meeldib] jalgpall väga. (meeldima)', 'Lapsele meeldivad väikesed [koerad]. (koer)', 'Kas sa tuled pühapäeval meiega [teatrisse]? (teater)', 'See kontsert kestab kaks [tundi]. (tund)']),
      B.wordorder('050_d_order', 'Pane lause kokku.', 'Pane mooduli laused kokku. Alusta suure tähega sõnast.', ['Teisipäeviti käib Viktor maleringis.', 'Annale meeldib pärast tööd tantsida.', 'Kas sul on laupäeval aega?', 'Töötuba toimub kultuurimajas.', 'Me kohtume kell viis kino ees.', 'Sulle meeldib kindlasti see laul.']),
      B.dictation('050_d_dict', 'Etteütlus enne eksamit.', 'Õpetaja loeb kuus lauset vabast ajast kaks korda. Kirjuta need üles.', ['Sinu lemmikhobi on ujumine.', 'Laupäeval käin ma kooris laulmas.', 'Mulle ei meeldi pikk talv.', 'Kas sa tahad minuga kinno tulla?', 'Üks pilet maksab viis eurot.', 'Kohtume kell kuus kino ees.'], 6),
      B.errorfix('050_d_fix', 'Leia viga.', 'Igas lauses on üks viga. Kirjuta kogu lause õigesti.', [['Minu poeg käib trenni iga päev.', 'Minu poeg käib trennis iga päev.'], ['Ma mängisin eile male.', 'Ma mängisin eile malet.'], ['Mulle meeldib kooris laulma.', 'Mulle meeldib kooris laulda.'], ['Pühapäeval me läheme teatris.', 'Pühapäeval me läheme teatrisse.'], ['Kontsert algab kell kuus ja maksab kümme eurod.', 'Kontsert algab kell kuus ja maksab kümme eurot.'], ['Kahjuks ma ei saan tulla.', 'Kahjuks ma ei saa tulla.']]),
      teach(B.speaking('050_d_warm', 'Enne rääkimisosa.', 'Vasta nagu eksami alguses: igale küsimusele kaks-kolm lauset.', ['Kuidas sinu nimi on ja kust sa pärit oled?', 'Mida sa vabal ajal teed?', 'Mis sulle eriti meeldib?', 'Kuhu sa sel nädalal lähed?'], [60, 90]),
        'Õpetaja küsib nagu eksamineerija. Ära paranda, pane tähele ainult vormid käin ujumas ja mulle meeldib.'),
    ],
    practice: [
      PART('050_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Kirjutage ilma sõnaraamatuta. Kirjutage kõigist punktidest. Teises ülesandes valige üks kahest teemast.' }),
      tag(B.examWriting('050_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi tekst vähemalt 25 sõnaga. Vastake neljale küsimusele.', 'teade', {
        situation: 'Visiitkaart: Ilmar Lepp, maleõpetaja · Kultuurimaja Sild, Sõpruse puiestee 40, Tallinn · teisipäeviti kell 18–20 · tel 5560 3311 · sild@example.com',
        points: ['Kes on Ilmar Lepp?', 'Kus ta töötab?', 'Millal on tema ring?', 'Kuidas saab temaga ühendust võtta?'],
        words: [25, 40],
      }), { harno: 'W1' }),
      B.rubricW1('050_p_rw1', ['kes ta on', 'kus ta töötab', 'millal on ring', 'kuidas ühendust võtta']),
      tag(B.examWriting('050_p_w2a', 'Kirjutamine 2, teema A. Kutse.', 'Kirjutage sõbrale kutse vähemalt 30 sõnaga. Vastake kõigile küsimustele.', 'kutse', {
        situation: 'Laupäeval on sinu sünnipäev. Sa kutsud sõbra külla.',
        points: ['Kuhu ja millal sa kutsud?', 'Mida te teete?', 'Mida tuleb kaasa võtta?'],
        words: [30, 50], opening: 'Tere!',
      }), { harno: 'W2a' }),
      tag(B.examWriting('050_p_w2b', 'Kirjutamine 2, teema B. Kirjeldus.', 'Kirjutage teemal „Minu nädalavahetus” vähemalt 30 sõna. Vastake kõigile küsimustele.', 'jutt', {
        situation: 'Teema: „Minu nädalavahetus”.',
        points: ['Mida sa tavaliselt laupäeval teed?', 'Kellega sa pühapäeval oled?', 'Mis sulle nädalavahetusel kõige rohkem meeldib?'],
        words: [30, 50],
      }), { harno: 'W2b' }),
      B.rubricW2('050_p_rw2'),
      PART('050_p_rpart', 'R', { minutes: 45, points: 29, tasks: 5, note: 'Viis ülesannet nagu eksamil. Lugege iga ülesande juhist hoolikalt.' }),
      tag(B.choice('050_p_r1', 'Lugemine 1. Viisakad väljendid.', 'Lugege olukorda. Valige sobiv vastus.', [
        ['Sõber ütleb: „Mul on täna sünnipäev.” Mida ütled?', 'Palju õnne!', 'Head isu!', 'Pole viga!'], ['Sa astud kogemata teisele inimesele jalale. Mida ütled?', 'Vabandust!', 'Tervist!', 'Head aega!'], ['Sõber kutsub sind kinno. Sa ei saa. Mida ütled?', 'Aitäh, aga kahjuks ei saa.', 'Palun, võta!', 'Tere tulemast!'],
        ['Õhtul lähed magama. Mida ütled perele?', 'Head ööd!', 'Tere hommikust!', 'Head reisi!'], ['Naaber ütleb sulle abi eest aitäh. Mida vastad?', 'Pole tänu väärt.', 'Kahjuks ei saa.', 'Jõudu tööle!'], ['Sõber sõidab homme Soome. Mida ütled?', 'Head reisi!', 'Palju õnne!', 'Head isu!'],
      ], 'full', 'g_read'), { harno: 'R1' }),
      tag(B.adsmatch('050_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Mis tekstis on see info? Kirjutage täht.', [
        ['Suusapäev Nõmmel', 'Pühapäeval, 14. veebruaril on Nõmmel suusapäev. Algus on kell üksteist. Lapsed sõidavad lühikese raja, täiskasvanud kümme kilomeetrit. Osalemine on tasuta, aga palun registreeruge internetis. Suuski saab rentida. Kuum tee on kõigile. Pärast sõitu kuulutame võitjad välja. Parim suusataja saab väikese auhinna.'],
        ['Uus kokaring', 'Keelekool Sõna ootab kõiki, kes tahavad eesti toite õppida. Kohtume teisipäeviti kell kuus kooli köögis. Ühe korra hind on seitse eurot, sees on ka toit. Õpetaja on kokk Jaan Mets. Põlle võta kaasa. Esimesel korral teeme kartulisalatit ja kringlit. Kohti on kaksteist, nii et kirjuta kiiresti. Eesti keelt harjutame ka.'],
        ['Fotonäitus kohvikus', 'Kohvik Pann näitab veebruaris Mustamäe vanu fotosid. Näitust saab vaadata iga päev kella kaheksast neljani. Sissepääs on tasuta, aga kohvik ootab külastajaid kohvile. Laupäeval kell kaks räägib pildistaja ise oma fotodest. Kui sul on kodus vanu pilte, too need kaasa. Kõige huvitavamad pildid pannakse seinale.'],
      ], [['Siin saab midagi teha ainult õues.', 'A'], ['Seal on vaja midagi süüa teha.', 'B'], ['Seda saab vaadata kogu kuu.', 'C'], ['Enne osalemist tuleb ennast kirja panna.', 'A'], ['Üks kord maksab vähem kui kümme eurot.', 'B']]), { harno: 'R2' }),
      tag(B.manymatch('050_p_r3', 'Lugemine 3. Sildid.', 'Lugege silte. Ühendage iga silt selle tähendusega.', ['Pilet tasuta alla 7-aastastele', 'Ujumismüts on kohustuslik', 'Saalis palun mitte pildistada', 'Registreerimine lõppes', 'Kassa avatakse 30 minutit enne algust'], ['Väike laps ei pea maksma.', 'Ilma mütsita ei saa basseini.', 'Kontserdil ei tohi fotosid teha.', 'Enam ei saa ennast nimekirja panna.', 'Enne seda ei saa piletit osta.'], 'full', 'g_read'), { harno: 'R3' }),
      B.reading('050_p_text', 'Lugemine 4. Tekst.', 'Lugege lehe artiklit laulmisest. Küsimused tulevad pärast teksti.', 'Eesti laulab', 'Eestlased armastavad laulda. Iga viie aasta tagant on Tallinnas suur laulupidu. Siis laulab koos üle kahekümne tuhande inimese. Kooride liikmed harjutavad terve aasta.\n\nKooris võib laulda igaüks. Nooti ei pea alati tundma. Paljud inimesed tulevad kooridesse pärast tööd, sest laulmine on hea puhkus. Kooris saab ka uusi sõpru.\n\nKõik ei laula eesti keeles hästi. Mustamäe kultuurimaja koori juht Ella räägib, et tema koori tuli eelmisel aastal neli välismaalast. „Laulud aitavad keelt õppida. Sõnad jäävad kiiresti meelde,” ütleb Ella. Kontsert on koori jaoks kõige tähtsam päev. Koori ei tule ainult noored. Ella koori kõige vanem liige on kaheksakümmend aastat vana ja laulab iga nädal. Ta ütleb, et laulmine hoiab teda terve ja rõõmsana. Kui sa tahad proovida, küsi oma linna kultuurimajast. Paljudes kohtades on esimene kord tasuta.', [], 'g_read'),
      tag(B.choice('050_p_r4', 'Lugemine 4. Valige õige vastus.', 'Valige artikli põhjal igale küsimusele üks vastus.', [
        ['Kui tihti on Tallinnas suur laulupidu?', 'iga viie aasta tagant', 'igal aastal', 'kaks korda aastas'], ['Mida ei pea kooris alati tundma?', 'nooti', 'eesti keelt', 'tantsida'], ['Miks tulevad inimesed pärast tööd koori?', 'laulmine on hea puhkus', 'nad saavad raha', 'kool nõuab seda'],
        ['Mitu välismaalast tuli Ella koori?', 'neli', 'viis', 'kakskümmend'], ['Miks aitavad laulud Ella arvates keelt õppida?', 'sõnad jäävad kiiresti meelde', 'laulud on lühikesed', 'kõik laulud on lihtsad'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('050_p_r5', 'Lugemine 5. Kiri.', 'Lugege Lucía kirja. Valige igasse lünka üks sõna.', 'Tere, ema!', [
        'Tere, ema! Mul läheb Eestis hästi. Mul on nüüd ka uus {*hobi|hobist|hobiga}. Kolmapäeviti käin ma {*tantsimas|tantsima|tantsin}.',
        '',
        'Meie õpetaja on Sten. Ta on noor ja väga rõõmus mees. Ta {*õpetab|õpetan|õpetama} väga hästi. Mulle {*meeldib|meeldivad|meeldin} tema naljad. Sofia ja Anna on ka ringis. Anna tantsib juba hästi, aga mina ja Sofia astume teistele jalgadele.',
        '',
        'Eile {*läksime|lähen|minema} pärast trenni kohvikusse ja rääkisime eesti keeles. Ma ei {*saanud|saada|saan} kõigest aru, aga see oli tore.',
        '',
        'Mul on nüüd palju uusi sõpru ja eesti keel läheb paremini. Järgmisel laupäeval läheme {*teatrisse|teatris|teater}. Kas sa tuled kevadel {*külla|külas|küla}? Kallistan! Lucía',
      ], 'g_read'), { harno: 'R5' }),
    ],
    transfer: [
      PART('050_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Iga teksti kuulete kaks korda. Enne iga ülesannet on aega küsimusi lugeda.' }),
      tag(B.examListen('050_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet. Iga teade kõlab kaks korda. Valige õige vastus.', 'choice', [
        'Lea: Tere, siin kultuurimaja. Fotoringi esimene tund on neljapäeval kell kuus. Palun võtke kaasa oma telefon.',
        'Sten: Tere, tantsijad! Täna on meil uus saal, teisel korrusel. Tantsima hakkame kell seitse, nagu tavaliselt.',
        'Ülle: Homme on ilm külm, miinus kaheksa kraadi. Suusapäev on ikka, aga riietuge soojalt!',
        'Ella: Head lauljad! Koori proov ei ole täna, vaid homme. Kõik saavad uue laulu noodid kassast.',
        'Joel: Töötoa pilet maksab täiskasvanule kaheksa eurot ja lapsele neli. Palun makske enne algust.',
        'Ilmar: Maleturniiri võitis Viktor Mets! Teine oli noor Karl, kes on ainult kümme aastat vana.',
        'Tamara: Kudumisring lõpeb täna varem, kell pool seitse. Pärast seda on saalis kontsert ja meil pole kohta.',
      ], [
        ['Mida tuleb fotoringi kaasa võtta?', 'telefon', 'fotoaparaat', 'pilet'], ['Kus on täna tantsutund?', 'teisel korrusel', 'esimesel korrusel', 'kohvikus'], ['Kui külm on homme?', 'miinus kaheksa kraadi', 'miinus kolm kraadi', 'pluss kaheksa kraadi'], ['Millal on koori proov?', 'homme', 'täna', 'pühapäeval'],
        ['Kui palju maksab lapse pilet?', 'neli eurot', 'kaheksa eurot', 'kaks eurot'], ['Kes võitis maleturniiri?', 'Viktor', 'Karl', 'Ilmar'], ['Mis kell ring täna lõpeb?', 'pool seitse', 'kell seitse', 'pool kuus'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('050_t_l2', 'Kuulamine 2. Raadiosaade.', 'Kuulake raadiosaadet kaks korda. Märkige, kas lause on õige või vale.', 'truefalse', [
        'Ülle: Tere! Täna räägime mängudest. Stuudios on Joel. Te ei tee ainult puutööd, te mängite ka lauamänge?',
        'Joel: Jah, väga palju. Meil on kodus üle saja lauamängu. Mängime igal reedel kogu perega.',
        'Ülle: Kas teie lapsed ei taha arvutis mängida?',
        'Joel: Tahavad küll. Aga reede õhtul on telefonid kapis. See on meie pere reegel.',
        'Ülle: Mis mäng on teie lemmik?',
        'Joel: Praegu üks uus Eesti mäng. See on looduse kohta. Mäng kestab üks tund.',
        'Ülle: Kas lauamängud on kallid?',
        'Joel: Mõned on kallid. Aga raamatukogust saab neid tasuta laenata. Paljud inimesed ei tea seda.',
        'Ülle: Kas täiskasvanud mängivad ka ilma lasteta?',
        'Joel: Muidugi. Üks kord kuus tulevad sõbrad meile. Siis mängime südaööni.',
      ], [
        ['Joeli peres on üle saja lauamängu.', true], ['Pere mängib igal laupäeval.', false], ['Reede õhtul on telefonid kapis.', true], ['Joeli lemmikmäng kestab kolm tundi.', false], ['Lauamänge saab raamatukogust tasuta laenata.', true], ['Sõbrad käivad Joeli juures iga nädal.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('050_t_l3', 'Kuulamine 3. Teade.', 'Kuulake kultuurimaja teadet kaks korda. Vastake ühe-kahe sõnaga.', [
        'Lea: Head külastajad! Siin räägib kultuurimaja Sild administraator Lea. Kuulake palun meie veebruari uudiseid.',
        'Lea: Tantsuring ei ole sel kolmapäeval, sest õpetaja Sten on haige. Järgmine tund on neljapäeval kell seitse.',
        'Lea: Koori kontsert on pühapäeval kell kolm. Piletid saab kassast, pilet maksab kuus eurot.',
        'Lea: Laupäeval on lastele tasuta joonistamise tund. Algus on kell üksteist. Palun võtke kaasa pliiatsid.',
        'Lea: Kultuurimaja kohvik on veebruaris avatud ainult nädalavahetustel. Aitäh ja kohtumiseni!',
      ], ['Tantsuringi ei toimu kolmapäeval, sest õpetaja on [haige].', 'Järgmine tantsutund on [neljapäeval].', 'Koori kontsert algab kell [kolm|3|15].', 'Kontserdi pilet maksab [kuus|6] eurot.', 'Lapsed peavad joonistamise tundi kaasa võtma [pliiatsid].', 'Kohvik on avatud ainult [nädalavahetustel|nädalavahetusel].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('050_t_l4', 'Kuulamine 4. Vestlus.', 'Sofia ja Malle räägivad kavast. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Malle: Sofia, mis sinu nädalavahetuse plaan on?',
        'Sofia: Laupäeval lähen ma Annaga kontserdile. Ja mis sina teed?',
        'Malle: Mina olen laupäeval raamatukogus tööl. Aga pühapäeval lähen ma õe juurde.',
        'Sofia: Grete ütles, et ta mängib võrkpalli. Neil on võistlus Tartus.',
        'Malle: Ja Jaan? Kas ta teeb ikka tööd?',
        'Sofia: Ei, Jaan on perega maal Viktori juures. Viktor kütab sauna. Oskar ja Mia tahavad suusatada.',
        'Malle: Hea plaan. Ja Lucía? Ma nägin teda eile poes.',
        'Sofia: Tema mees Mart tuleb Soomest koju. Nad lähevad kinno.',
        'Malle: Ja Dmitri ja Tom?',
        'Sofia: Dmitri õpib eksamiks. Tom sõidab oma sõbraga Pärnusse.',
        'Malle: Kõik teevad midagi! Mina küll ei tea, kuidas teil on nii palju jõudu.',
      ], [['Sofia läheb laupäeval', 'kontserdile'], ['Malle on laupäeval', 'raamatukogus tööl'], ['Grete mängib', 'võrkpalli Tartus'], ['Jaan on perega', 'maal Viktori juures'], ['Lucía läheb mehega', 'kinno'], ['Tom sõidab', 'Pärnusse']]), { harno: 'L4' }),
      PART('050_t_spart', 'S', { minutes: 15, points: 20, tasks: 2, note: 'Rääkimine on paaris või õpetajaga: kõigepealt tutvumine, siis pilt ja küsimused, lõpuks ideekaart.' }),
      teach(tag(B.speaking('050_t_s0', 'Rääkimine. Tutvumine.', 'Eksamineerija küsib kaks-kolm küsimust. Vastake lühidalt.', ['Kuidas teie nimi on?', 'Kus te elate?', 'Mida te praegu teete?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja on eksamineerija. Umbes üks minut, hinne ei sõltu sellest osast.'),
      teach(tag(B.speaking('050_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti. Siis vastake eksamineerija küsimustele teemal vaba aeg.', ['Kes on pildil ja kus nad on?', 'Mida nad teevad?', 'Mida sina vabal ajal teed?', 'Mis sulle kõige rohkem meeldib ja miks?', 'Kuhu sa sel kuul lähed?'], [60, 120]), { task: 'S06', harno: 'S1' }),
        'Üks-ühele: õpilane kirjeldab pilti umbes minut, õpetaja küsib siis kaks-kolm teemaküsimust. Hinda rubriigi järgi.'),
      teach(tag(B.phoneCards('050_t_s2', 'Rääkimine 2. Ideekaart.', 'A küsib uue fotoringi kohta, B vastab oma kaardi järgi. Siis vahetage.',
        'Kultuurimajas algab uus ring. A tahab teada, kas ringi tasub minna.',
        ['A (küsimused)', ['Mis ring?', 'Mis päeval ja mis kell?', 'Kui palju maksab?', 'Mida kaasa võtta?', 'Kas algajad võivad tulla?']],
        ['B (vastused)', ['Fotoring', 'Neljapäeval kell 18', '15 eurot kuus', 'Oma telefon', 'Jah, kõik võivad tulla']], [90, 120]), { task: 'S05', harno: 'S2' }),
        'Üks-ühele: õpilane küsib ja õpetaja vastab kaardi järgi, siis vahetage ja õpetaja küsib.'),
      B.rubricSpeaking('050_t_rs'),
      B.selfcheck('050_t_self', ['Ma loen kuulutusi, silte ja kirja.', 'Ma saan kuuldust aru raadiost ja vestlusest.', 'Ma kirjutan teksti visiitkaardi järgi ja kutse.', 'Ma räägin vabast ajast ja küsin kaardi järgi.'], 'Moodul 10 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P046 = {
  goal: 'õppija loeb kolme inimese juttu nende hobidest, ütleb, mida ta vabal ajal teeb (ma käin ujumas, mängin malet, minu hobi on lugemine) ja kui tihti, ning leiab küsitlusega kaaslase, kellega koos ringi minna.',
  core: 'Mäletad? (3) → KÜLM ÜLESANNE „Proovi kohe: mida sa vabal ajal teed?” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → linnaosa leht: ennusta ja loe (8) → Märka (4) → lüngad (5) → hääldusnurk: tööl / tool (5) → eksaminurk R2: kolm kuulutust (7) → paaris: mis on sinu hobi? (4) → küsitlus: kes tuleb minuga ringi? (8) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → linnaosa leht → Märka → lüngad → küsitlus → väljumine; eksaminurk ja hääldusnurk koju (Harjuta).',
  alt: 'plakati asemel päris info: õppija avab telefonis oma linnaosa kultuurimaja või spordiklubi lehe, valib ühe ringi ja küsitleb selle järgi (päev, kell, hind).',
  extra: 'õppija räägib, mis hobi oli tal lapsena ja mis on nüüd — kolm lauset: lapsena ma käisin …, nüüd ma …, ma tahan proovida ….',
  errors: ['„ma käin ujuma” → ma käin ujumas (-mas)', '„ma mängin male” → ma mängin malet (osastav)', '„minu hobi on lugeda” → minu hobi on lugemine', '„ma käin trenni” → ma käin trennis (kus?)'],
};
const P047 = {
  goal: 'õppija saab raadiovestlusest aru, mis kellele meeldib (eksaminurk L2), ütleb mulle / sulle / talle meeldib, meeldivad ja ei meeldi ning paneb kaaslasega varjatud info järgi nelja sõbra laupäeva plaani järjekorda.',
  core: 'Mäletad? (3) → sõnad (4) → raadio: õige või vale 2× (8) → Märka (4) → proovi: kolm lauset (3) → lüngad (5) → hääldusnurk: küsimus või vastus (5) → sõbra vead (3) → paaris: mis sulle meeldib? (4) → laupäeva plaan VARJATUD INFOGA (10) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'raadio → Märka → lüngad → laupäeva plaan → väljumine; vead, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'nelja välja mõeldud sõbra asemel rühma päris eelistused: iga õppija kirjutab kaardile kaks asja, mis talle meeldivad, ja ühe, mis ei meeldi; rühm paneb pildi kuus ideed nende järgi järjekorda.',
  extra: 'õppija võrdleb, mida tema kodumaal ja Eestis talvel vabal ajal tehakse — kolm lauset: seal meeldib inimestele …, Eestis …, mulle meeldib rohkem ….',
  errors: ['„mina meeldib” → mulle meeldib (vene „мне нравится”)', '„mulle meeldib tantsima” → mulle meeldib tantsida (da-vorm)', '„mulle meeldib filmid” → mulle meeldivad filmid (mitu)', '„mulle ei meeldib” → mulle ei meeldi'],
};
const P048 = {
  goal: 'õppija saab aru häälsõnumitest kutsega (kes, kuhu, millal), kutsub (Kas sa tahad kinno tulla?), vastab viisakalt jah või ei põhjusega (Hea meelega! Kahjuks ma ei saa, sest …) ja kirjutab kaaslasele kutse, millele kaaslane vastab.',
  core: 'Mäletad? (3) → sõnad (4) → kolm häälsõnumit 2× (7) → Märka (4) → proovi: kutsu ja vasta (3) → lüngad (5) → hääldusnurk: kinno / kino (4) → eksaminurk R1: mida vastata? (6) → etteütlus (5) → kutse kaaslasele, kaaslane vastab (10) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (4).',
  short: 'häälsõnumid → Märka → lüngad → kutse kaaslasele → väljumine; eksaminurk, etteütlus ja hääldusnurk koju (Harjuta).',
  alt: 'pildi kolme pileti asemel päris üritus: õppija leiab Piletilevist (https://www.piletilevi.ee) ühe ürituse ja kutsub kaaslast sinna; kaaslane vastab ja küsib hinna.',
  extra: 'õppija kutsub telefoni teel õpetajat ja õpetaja ütleb kaks korda ei (tööl, haige); õppija pakub iga kord uue aja.',
  errors: ['„Kas sa tahad kino tulla?” → kinno (kuhu?)', '„Kas sa tahad tulema?” → tulla (tahtma + da)', '„Kahjuks ma ei saan” → ma ei saa', '„Me kohtume kino ees kell seitse” on õige; „kino eest” → kino ees (kus?)'],
};
const P049 = {
  goal: 'õppija loeb kultuurimaja nädalavahetuse kava, ütleb aja, kestuse ja hinna (kella kümnest kaheni, kestab kaks tundi, maksab viis eurot, tasuta), soovitab uuele õpilasele ilma valmis lauseteta üht kohta ja kirjutab kooli teejuhti soovituse.',
  core: 'Mäletad? (3) → sõnad (4) → kava (7) → 1. katse: kuhu sa lähed? (3) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (4) → eksaminurk W1: visiitkaart (7) → kassas paaris (4) → uus õpilane küsib, kaardi järgi (6) → soovitus teejuhti (8) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'kava → Märka → lüngad → uus õpilane küsib → soovitus → väljumine; visiitkaart, kassa ja hääldusnurk koju (Harjuta).',
  alt: 'kaardi asemel õppija oma linn: ta valib ühe päris koha (raamatukogu, ujula, kultuurimaja), vaatab telefonist aja ja hinna ning soovitab seda; tekst läheb samuti teejuhti.',
  extra: 'õppijad loevad kaks teise õppija soovitust ja ütlevad, kuhu nad ise lähevad ja miks — moodul 10 kordub (ma käin …, mulle meeldib …).',
  errors: ['„kella kümme kaheni” → kella kümnest kaheni', '„kestab kaks tund” → kaks tundi (osastav)', '„pilet maksab viis euro” → viis eurot', '„ma soovitan minema” → ma soovitan minna (da-vorm)'],
};
const P050 = {
  goal: 'kontroll 10: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 9; rääkimise 1. osa on tunni 46 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib fotoringi kohta, teine vastab õpetaja kaardi järgi; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 46 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['kuulamisel valitakse „õige”, kuigi lauses on üks vale detail (reedel ↔ laupäeval)', 'kirjutamisel puudub üks neljast punktist (kus te kohtute)', 'rääkimisel „ma käin ujuma” → ujumas, „mulle meeldib tantsima” → tantsida'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 046 reading: hobbies (survey)
  'a2-046': retire(OLD['a2-046'], {
    title: 'Ma käin ujumas',
    canDo: 'Ma loen, mida inimesed vabal ajal teevad, räägin oma hobidest ja leian kaaslase, kellega ringi minna.',
    teacherPage: P046,
    discover: [
      teach(B.review('046_d_review', [['Mitu korda päevas sa võtad vitamiini või rohtu?', 'a2-044'], ['Mis päeval ja mis kell sobib sulle juuksuri juurde minna?', 'a2-036'], 'Mida sa eile õhtul tegid?']), planNote(P046)),
      teach(tag(B.speaking('046_d_cold', 'Proovi kohe: mida sa vabal ajal teed?', 'Uus kolleeg küsib. Räägi ilma abita.', [
        'Mida sa teed pärast tööd või kooli?',
        'Mida sa teed nädalavahetusel? Kui tihti?',
        'Mida sa tahad veel proovida?',
      ], [45, 60]), { task: 'S01', level: 3 }),
      'MOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on uus kolleeg, õpilane räägib ilma abita oma vabast ajast. Õpetaja küsib ainult „Ja nädalavahetusel?” ega aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb tegevuse õiges vormis (ma käin ujumas, ma mängin malet), kas ta ütleb, kui tihti (kaks korda nädalas, laupäeviti), kas ta ütleb ühe soovi või põhjuse (ma tahan proovida …, sest …). Kontrolli 10 rääkimise 1. osa on selle paralleel (uus naaber küsib; samad kriteeriumid) — võrdle.'),
      tag(v6(B.vocab('046_d_vocab', 'Tunni sõnad.', ['hobi — хобби', 'vaba aeg — свободное время', 'trenn — тренировка', 'ring — кружок', 'proovima — пробовать', 'male — шахматы', 'ujuma — плавать', 'jooksma — бегать', 'laulma — петь', 'koor — хор', 'kuduma — вязать']),
        { review: ['odav', 'kallis', 'puhkama'] }), { topic: ['hobi', 'hobid', 'hobist', 'trenn', 'trennis', 'ring', 'ringi', 'ringis', 'male', 'malet', 'malelaud', 'koor', 'kooris', 'kuduma', 'koon', 'kudumine', 'kudumisring', 'ujula', 'ujulas', 'võrkpall', 'võrkpalli', 'kitarr', 'kitarri', 'tennis', 'tennist', 'reket', 'jooksuklubi', 'kultuurimaja', 'kultuurimajas', 'linnaosa', 'bussijuht', 'bussijuhina', 'küsitlus', 'küsitluse'] }),
      teach(tag(B.reading('046_d_page', 'Linnaosa leht: minu hobi.', 'Ennusta pealkirja järgi. Siis loe ja vasta ühe-kolme sõnaga.', 'Mida sa vabal ajal teed?',
        'Marko, 34: Ma töötan bussijuhina ja istun terve päeva. Sellepärast käin ma kaks korda nädalas ujumas. Ujula pilet on odav, ainult viis eurot. Laupäeviti mängin ma sõpradega võrkpalli.\n\nLjudmila, 61: Minu hobi on kudumine. Ma koon igal õhtul, kui ma puhkan. Neljapäeviti käin ma kultuurimajas kooris laulmas. Koor on tasuta ja seal räägin ma palju eesti keelt.\n\nKertu, 16: Ma mängin kitarri ja käin pargis jooksmas. Tennist tahan ma ka proovida, aga reket on kallis. Minu vend mängib malet. Tema ütleb, et male on parem kui telefon.',
        [['Miks Marko käib ujumas?', 'istub terve päeva|ta istub palju|istub palju'], ['Kui palju maksab ujula pilet?', 'viis eurot|5 eurot'], ['Mida Marko laupäeviti mängib?', 'võrkpalli'], ['Mis on Ljudmila hobi?', 'kudumine'], ['Kus Ljudmila laulab?', 'kooris|kultuurimajas|kultuurimaja kooris'], ['Mida Kertu mängib?', 'kitarri'], ['Miks Kertu tennist ei mängi?', 'reket on kallis|reket kallis'], ['Mida mängib Kertu vend?', 'malet']]), { task: 'R13' }),
      'Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi kaks hobi, mida ta tekstis ootab; pärast lugemist kontrollib. Üks-ühele: õpilane joonib alla kõik „käin …-mas”, „mängin …” ja „hobi on …” (käin ujumas, mängin võrkpalli, minu hobi on kudumine) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: odav, kallis (moodul 7), puhkama (tund 42).'),
      B.notice('046_d_notice', 'Märka: ma käin ujumas', [
        'käima + -mas: ma käin **ujumas**, **jooksmas**, kooris **laulmas**',
        'mängima + osastav: ma mängin **malet**, **tennist**, **kitarri**',
        'Minu hobi on …-mine: **lugemine**, ujumine, **kudumine**',
        'Kui tihti? kaks korda nädalas, igal õhtul, **laupäeviti**',
        'Vene keeles „я хожу плавать” — eesti keeles ma käin ujumas (-mas, mitte „ujuma”).',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('046_p_gaps', 'Mida sa vabal ajal teed?', 'Loe olukorda. Kirjuta sulgudes sõna õiges vormis.', [
        'Sa armastad vett. Kolmapäeviti käid sa [ujumas]. (ujuma)',
        'Pargis on hommikul vaikne. Ma käin seal [jooksmas]. (jooksma)',
        'Su naaber laulab hästi. Ta käib kooris [laulmas]. (laulma)',
        'Klubis on vaba malelaud. Kas sa mängid [malet]? (male)',
        'Sul on uus reket. Laupäeval mängid sa [tennist]. (tennis)',
        'Sõbral on sünnipäev. Ma mängin talle [kitarri]. (kitarr)',
        'Sa loed igal õhtul. Sinu hobi on [lugemine]. (lugema)',
        'Vanaema teeb sulle sokke. Tema hobi on [kudumine]. (kuduma)',
        'Sa oled laupäeval vaba. Sa käid trennis [laupäeviti]. (laupäev)',
        'Sinu kord: mida sa vabal ajal teed? Ma käin [ujumas|jooksmas|laulmas|tantsimas|trennis|kinos|jalutamas] … (sina ise)',
      ], '', 'half'), { task: 'G08' })),
      teach(tag(v6(B.choice('046_p_pron', 'Hääldusnurk: ö, õ või ü?', 'Kuula õpetajat. Vali kuuldud sõna. Siis ütle lause.', [
        ['Sõna 1', 'tööl', 'tool'],
        ['Sõna 2', 'kõrv', 'korv'],
        ['Sõna 3', 'üks', 'uks'],
        ['Sõna 4', 'tüli', 'tuli'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 5 min, neli minimaalpaari. Ütle igast reast võtmes oleva sõna (tööl, kõrv, üks, tüli); õpilane valib. Näita suu kuju: ö ja ü — huuled ümarad, keel ees; õ — huuled laiad, keel taga (mitte vene „ы”); o ja u — huuled ümarad, keel taga. Siis varjutamine: loe „Pärast tööd käin ma ujumas ja üks kord nädalas kooris laulmas.”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(tag(B.adsmatch('046_p_ads', 'Eksaminurk: kolm kuulutust.', 'Loe kolme kuulutust. Kirjuta lause juurde täht A, B või C.', [
        ['Tantsuring', 'Kolmapäeviti kell 19. Partnerit ei ole vaja. Võta kaasa vahetusjalatsid. Esimene kord on tasuta, siis 30 eurot kuus.'],
        ['Spordihall', 'Jaanuaris maksab kuukaart ainult 25 eurot. Hall on avatud iga päev kella seitsmest hommikul kümneni õhtul. Pakkumine lõpeb 31. jaanuaril.'],
        ['Raamatusõbrad', 'Raamatukogus iga kuu viimasel neljapäeval kell 17. Joome kohvi ja räägime ühest raamatust. Ring on tasuta, aga registreeru Marju juures.'],
      ], [
        ['Siin ei pea maksma, aga tuleb ennast kirja panna.', 'C'], ['Siin on esimene kord tasuta, pärast seda tuleb maksta.', 'A'], ['Siin saab sporti teha hommikul ja hilja õhtul.', 'B'], ['Siin kohtutakse ainult üks kord kuus.', 'C'],
        ['See hind kehtib ainult selle kuu lõpuni.', 'B'], ['Siin on vaja teisi jalanõusid.', 'A'], ['Siin saab rääkida sellest, mida sa lugesid.', 'C'], ['Siin saab inimene käia ka ilma partnerita.', 'A'],
      ]), { harno: 'R2', task: 'R01', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 2. osas (laused ja kolm umbes 60-sõnalist teksti). 7 min, ilma abita. Lugemisstrateegia: „Loe enne laused. Otsi tekstist sama mõte teiste sõnadega (tasuta = ei pea maksma, kirja panna = registreeri).” Kontroll: õpilane näitab tekstis sõna, mis aitas. Iga lause on olukord: kes mida vajab ja mis kuulutus sobib.'),
      teach(tag(B.rolecards('046_p_pair', 'Paaris: mis on sinu hobi?', 'A küsib, B vastab täislausega. Siis vahetage.',
        'Küsi B-lt: Kus sa käid pärast tööd? Mida sa mängid? Mis on sinu sõbra või ema hobi?',
        'Vasta: Ma käin …-mas. Ma mängin … (osastav). Sinu kord: ütle üks lause oma päris nädalast — Ma käin … ja ma mängin ….',
        [], []), { task: 'S08', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab). Paranda ainult kahte vormi: ma käin ujumas (mitte „ujuma”) ja ma mängin malet (osastav). Teisel korral räägitakse kiiremini. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.speaking('046_t_survey', 'Küsitlus: kes tuleb minuga?', 'Vaata plakatit. Küsi kolmelt inimeselt. Leia ring, kuhu lähete koos.', [
        'Mida sa vabal ajal teed? Kui tihti?',
        'Mis ringi plakatil sa tahad proovida?',
        'Mis päeval sa oled vaba?',
      ], [45, 75]), {
        taskType: 'survey',
        support: ['Mida sa teed …? — Ma käin …', 'Kas sa mängid …?', 'Lähme koos …! See on …-päeval.'],
        stretch: 'Ütle rühmale: kes käib kus ja miks just see ring sobib.',
      }), { task: 'S09', main: true, level: 4, fluency: true }),
      'Küsitlus, 8 min. Õpilased käivad klassis ringi ja küsivad kolmelt inimeselt; vastused lähevad tabelisse. Lõpus leiab igaüks ühe kaaslase, kellega minna samasse ringi (päev ja hind sobivad mõlemale). Üks-ühele: õpetaja vastab kolm korda erineva inimesena (bussijuht, pensionär, õpilane). Plakati võti: ujumine T ja R 19, 5 €; male K 18, tasuta; koor N 18.30, tasuta; tants K 19, 30 € kuus; kudumine E 17, 10 € kuus; jooksuklubi L 10, tasuta. Paranda ainult ma käin …-mas ja ma mängin + osastav. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kokkuvõte rühmale.'),
      tag(B.table('046_t_table', 'Küsitluse tabel.', 'Kirjuta vastused lühidalt.', 'Nimi, Mida ta teeb?, Kui tihti?, Mis ring?', [
        ' |  |  | ',
        ' |  |  | ',
        ' |  |  | ',
      ]), { task: 'W07', level: 3 }),
      homeTask(teach(tag(B.speaking('046_t_home', 'Kodus: minu nädal.', 'Salvesta 45 sekundit oma vabast ajast. Siis Harjuta → moodul 10.', [
        'Mida sa teed pärast tööd ja nädalavahetusel? Kui tihti? Mida sa tahad proovida?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: neli-viis lauset oma vabast ajast (võib olla välja mõeldud). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 10: käin …-mas, mängin + osastav, hobi on …-mine (10 min). Järgmise tunni „Mäletad?” küsib seda.')),
      half(exitCheck(tag(B.speaking('046_t_exit', 'Väljumine: minu ring.', 'Ütle 30 sekundiga: mis ringi sa lähed ja kellega?', [
        'Mis ring, mis päeval, kellega ja miks?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('046_t_self', ['Leian tekstist, kes mida teeb.', 'Ütlen: ma käin ujumas, ma mängin malet.', 'Küsin ja leian kaaslase ringi.'], 'Tund 46 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas küsimused olid arusaadavad. Õpilane kirjutab ühe lause (Ma käin …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 047 listening: likes (ranking, hidden information)
  'a2-047': retire(OLD['a2-047'], {
    title: 'Mulle meeldib tantsida',
    canDo: 'Ma saan raadiost aru, mis inimestele meeldib, ütlen, mis mulle meeldib ja mis ei meeldi, ja lepin kaaslasega plaani kokku.',
    teacherPage: P047,
    discover: [
      teach(B.review('047_d_review', [['Kus sa käid pärast tööd? Mida sa mängid?', 'a2-046'], ['Mis sulle kohvikus kõige rohkem maitseb?', 'a2-028'], 'Mis on sinu lemmikpäev nädalas?']), planNote(P047)),
      tag(v6(B.vocab('047_d_vocab', 'Tunni sõnad.', ['meeldima — нравиться', 'eriti — особенно', 'üldse mitte — совсем нет', 'lemmik — любимый', 'igav — скучный', 'lõbus — весёлый', 'huvitav — интересный', 'eelistama — предпочитать', 'tants — танец', 'film — фильм']),
        { review: ['kallis', 'väsinud', 'külm'] }), { topic: ['meeldima', 'meeldib', 'meeldivad', 'meeldi', 'lemmik', 'lemmikpäev', 'raadio', 'raadios', 'stuudios', 'kuulajad', 'jalgpall', 'jalgpalli', 'tantsuring', 'tantsuringis', 'tantsida', 'tants', 'kino', 'kinos', 'filmid', 'filme', 'lauamängud', 'lauamängude', 'matk', 'eelistama', 'tantsuõhtu', 'ujula'] }),
      twice(teach(tag(B.examListen('047_d_radio', 'Raadio: mis teile meeldib?', 'Kuula raadiot kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna küsime: mis teile vabal ajal meeldib? Stuudios on Rasmus ja Irina. Rasmus, mis sulle meeldib?',
        'Rasmus: Mulle meeldib väga jalgpall. Ma mängin kaks korda nädalas. Aga talvel mulle õues mängida ei meeldi.',
        'Ülle: Miks?',
        'Rasmus: Õues on külm ja pime. Talvel käin ma ujumas.',
        'Ülle: Irina, aga sulle?',
        'Irina: Mulle meeldib tantsida. Ma käin kolmapäeviti tantsuringis. Pärast tööd olen ma väsinud, aga tants aitab.',
        'Ülle: Kas sulle meeldivad ka filmid?',
        'Irina: Filmid meeldivad mulle eriti. Aga kino on kallis. Sellepärast vaatan ma filme kodus.',
        'Ülle: Rasmus, kas sulle meeldib lugeda?',
        'Rasmus: Ei, lugeda mulle üldse ei meeldi. Raamatud on minu jaoks igavad. Aga minu õele meeldivad raamatud väga.',
        'Ülle: Ja mis teile üldse ei meeldi?',
        'Irina: Mulle ei meeldi poes käia. Ma töötan poes terve päeva!',
        'Rasmus: Ja mulle ei meeldi hommikul vara tõusta.',
        'Ülle: Aitäh, Rasmus ja Irina!',
      ], [
        ['Rasmusele meeldib väga jalgpall.', true],
        ['Talvel mängib Rasmus jalgpalli õues.', false],
        ['Irina käib kolmapäeviti tantsimas.', true],
        ['Irina vaatab filme tavaliselt kinos.', false],
        ['Rasmusele ei meeldi lugeda.', true],
        ['Irinale meeldib poes käia.', false],
      ], 'g_listen'), { harno: 'L2', task: 'L05', level: 3 }),
      'Tunni sisend ja eksaminurk korraga: nagu Harno A2 kuulamise 2. osas (raadiovestlus, õige / vale, kaks korda). Kuulamisstrateegia (üks lause enne): „Loe laused enne läbi. Kuula sõnu ei, üldse ja eriti — need muudavad mõtte.” Lõksud: talvel ei meeldi Rasmusele õues mängida; Irina vaatab filme kodus, sest kino on kallis. Siis loe stsenaariumist kõik laused „… meeldib / meeldivad / ei meeldi” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: kallis, väsinud, külm.')),
      B.notice('047_d_notice', 'Märka: mulle meeldib', [
        'Kellele? **mulle**, **sulle**, **talle**, **meile**, Irinale',
        'Üks asi: mulle **meeldib** muusika. · Mitu asja: mulle **meeldivad** filmid.',
        'Tegevus + da: mulle meeldib **tantsida**, **lugeda**, **ujuda**',
        'Ei: mulle **ei meeldi** talv. · väga, eriti, üldse ei meeldi',
        'Vene keeles „мне нравится” — eesti keeles mulle meeldib (kellele? mulle, mitte „mina”).',
      ], 'half'),
      half(teach(tag(B.rolecards('047_d_try', 'Proovi: kolm lauset.', 'A küsib, B vastab kolme lausega. Vahetage.',
        'Küsi: Mis sport või muusika sulle meeldib? Mis filmid sulle meeldivad? Mida sulle üldse ei meeldi teha?',
        'Vasta: Mulle meeldib … · Mulle meeldivad … · Mulle ei meeldi …',
        [], []), { task: 'S02', level: 3, fluency: true }),
      'Juhendatud kasutus kohe pärast Märka-kasti: õpilane ütleb kolm lauset oma elust (Mulle meeldib jalgpall. Mulle meeldivad vanad filmid. Mulle ei meeldi vara tõusta.). Õpetaja kordab õiget vormi, kui õpilane ütleb „mina meeldib” või „mulle meeldib tantsima”.')),
    ],
    practice: [
      half(tag(B.gaps('047_p_gaps', 'Mis sulle meeldib?', 'Mis sobib olukorda? Kirjuta sulgudes sõna õige vorm.', [
        'Sa kuulad iga päev raadiot. [Sulle] meeldib muusika. (sina)',
        'Ma lähen igal nädalal kinno. [Mulle] meeldivad filmid. (mina)',
        'Naabril on kolm koera. [Talle] meeldivad koerad. (tema)',
        'Me käime laupäeviti tantsimas. [Meile] meeldib [tantsida]. (meie; tantsima)',
        'Sa loed bussis raamatut. Sulle meeldib [lugeda]. (lugema)',
        'Ujula on sinu kodu lähedal. Sulle meeldib [ujuda]. (ujuma)',
        'Sõber ei taha õue minna. Talle [ei meeldi] talv. (meeldima)',
        'Laps naerab ja mängib. Talle [meeldivad] lauamängud. (meeldima)',
        'Täna on vaba õhtu. Mulle [meeldib] kodus filmi vaadata. (meeldima)',
        'Sinu kord: mis sulle meeldib ja mis ei meeldi? Mulle [meeldib|meeldivad|ei meeldi] … (sina ise)',
      ], '', 'half'), { task: 'G03' })),
      teach(tag(v6(B.choice('047_p_pron', 'Hääldusnurk: küsimus või vastus?', 'Kuula lauset. Kas see on küsimus? Vali ja korda.', [
        ['Lause 1', 'küsimus', 'vastus'],
        ['Lause 2', 'vastus', 'küsimus'],
        ['Lause 3', 'küsimus', 'vastus'],
        ['Lause 4', 'vastus', 'küsimus'],
      ], 'half', 'g_listen'), { pronunciation: 'intonatsioon' }), { task: 'G04' }),
      'Hääldusnurk, 5 min. Loe: 1 „Kas sulle meeldib tantsida?” 2 „Mulle ei meeldi talv.” 3 „Kas sulle meeldivad filmid?” 4 „Mulle meeldib väga!” Õpilane valib, siis kordab iga lause kaks korda (varjutamine). Eesti küsimus Kas …? läheb lõpus alla — küsimuse teeb sõna kas, mitte hääl üles. Eituses on rõhk sõnal ei („Mulle EI meeldi”), rõõmus vastus tõstab sõna väga („Mulle meeldib VÄGA!”).'),
      half(tag(B.errorfix('047_p_fix', 'Sõber kirjutas valesti.', 'Leia sõbra lausest viga. Kirjuta parandatud lause.', [
        ['Mina meeldib eesti muusika.', 'Mulle meeldib eesti muusika.'],
        ['Mulle meeldib õhtul tantsima.', 'Mulle meeldib õhtul tantsida.'],
        ['Talle meeldib suured koerad.', 'Talle meeldivad suured koerad.'],
        ['Mulle ei meeldib pikk talv.', 'Mulle ei meeldi pikk talv.'],
        ['Mulle meeldivad metsas jalutada.', 'Mulle meeldib metsas jalutada.'],
      ], 'half'), { task: 'G06' })),
      teach(tag(B.rolecards('047_p_pair', 'Paaris: mis sulle meeldib?', 'Küsige teineteiselt. Ütle ka, miks.',
        'Küsi B-lt: Kas sulle meeldib talv? Mis muusika sulle meeldib? Mida sulle nädalavahetusel teha meeldib?',
        'Vasta täislausega ja ütle, miks. Sinu kord: ütle üks asi, mis sulle üldse ei meeldi, ja miks.',
        [], []), { task: 'S11', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab ja on vahel teisel arvamusel: „Mulle talv väga meeldib!”). Paranda ainult kahte vormi: mulle meeldib (mitte „mina meeldib”) ja meeldivad (mitu). „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('047_t_plan', 'Laupäeva plaan: neli sõpra.', 'Küsige teineteiselt. Pange pildi kuus ideed järjekorda.',
        'Sina tead kahte sõpra. Rasmus: talle meeldib sport, aga talvel ei meeldi talle õues olla. Irina: talle meeldivad filmid, aga kino on talle kallis. Küsi B-lt Kaido ja Liisi kohta.',
        'Sina tead kahte sõpra. Kaido: talle meeldib süüa teha, tal on vähe raha. Liis: talle ei meeldi kaua istuda, talle meeldib tantsida. Küsi A-lt Rasmuse ja Irina kohta.',
        [], []), {
        taskType: 'ranking', hiddenInfo: true,
        support: ['Mis Kaidole meeldib?', 'Talle ei meeldi …, sellepärast …', 'Esimene on …, sest kõigile meeldib …'],
        stretch: 'Ütle, mis on viimane ja miks see ei sobi kellelegi.',
      }), { task: 'S05', main: true, level: 4 }),
      'Järjestamine varjatud infoga, 10 min. A ja B ei näita kaarti. Nad küsivad täislausega (Mis Kaidole meeldib? Kas Liisile meeldib istuda?), siis panevad pildi kuus ideed 1–6 (lauamängude kohvik, kino, ujula, tantsuõhtu, matk metsas, koos süüa tegemine kodus). Sõbrad on vabad kella 12–18, väljas on miinus viis. VARJATUD INFO (ütle alles siis, kui paar on järjekorra teinud; kaartidel seda ei ole): tantsuõhtu algab alles kell 20 ja ujula on laupäeval remondi tõttu kinni — paar peab järjekorra uuesti tegema. Hea lahendus: koos süüa tegemine kodus või lauamängude kohvik (odav, soe, kõik saavad olla koos). Üks-ühele: õpetaja on B. Paranda ainult kellele-vormi (Kaidole, Liisile) ja meeldib / meeldivad. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: viimane idee ja põhjus.'),
      homeTask(teach(tag(B.speaking('047_t_home', 'Kodus: mis mulle meeldib.', 'Salvesta 45 sekundit: mis sulle meeldib ja mis mitte. Harjuta → moodul 10.', [
        'Mis sulle vabal ajal kõige rohkem meeldib? Mis sulle üldse ei meeldi? Mis meeldib sinu sõbrale?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: neli-viis lauset (mulle meeldib …, mulle meeldivad …, mulle ei meeldi …, minu sõbrale meeldib …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 10: mulle / talle meeldib, meeldivad, da-vorm (10 min).')),
      half(exitCheck(tag(B.speaking('047_t_exit', 'Väljumine: meie plaan.', 'Ütle 30 sekundiga: mis on teie plaan ja miks?', [
        'Mis on esimene idee? Mis meeldib Rasmusele, Irinale, Kaidole ja Liisile?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('047_t_self', ['Saan raadiost aru, mis kellele meeldib.', 'Ütlen: mulle meeldib, meeldivad, ei meeldi.', 'Lepin kaaslasega plaani kokku.'], 'Tund 47 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas plaan sobib kõigile neljale. Õpilane kirjutab ühe lause (Talle meeldib …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 048 listening → writing: invitations (a classmate answers)
  'a2-048': retire(OLD['a2-048'], {
    title: 'Kas sa tahad kinno tulla?',
    canDo: 'Ma saan aru kutsest, kutsun sõpra, vastan jah või ei ja kirjutan kaaslasele kutse.',
    teacherPage: P048,
    discover: [
      teach(B.review('048_d_review', [['Mis sulle laupäeval teha meeldib?', 'a2-047'], ['Kuidas sa ütled telefonis, et aeg ei sobi?', 'a2-036'], 'Kus sa viimati sõbraga käisid?']), planNote(P048)),
      tag(v6(B.vocab('048_d_vocab', 'Tunni sõnad.', ['kutse — приглашение', 'kutsuma — приглашать', 'kontsert — концерт', 'teater — театр', 'kino — кино', 'näitus — выставка', 'kahjuks — к сожалению', 'hea meelega — с удовольствием', 'kohtuma — встречаться', 'külla — в гости']),
        { review: ['aeg', 'sobima', 'haige'] }), { topic: ['kutse', 'kutset', 'kutsub', 'kutsu', 'kutsuma', 'kontsert', 'kontserdile', 'teatrisse', 'kinno', 'näitusele', 'külla', 'häälsõnum', 'häälsõnumit', 'sünnipäev', 'sünnipäeval', 'pirukaid', 'piletit', 'piletid', 'garderoob', 'keeglisse', 'etteütlus', 'meediapäevikusse', 'Piletilevi', 'hea meelega'] }),
      twice(teach(tag(B.examListen('048_d_voiceb', 'Eksaminurk: kolm häälsõnumit.', 'Kuula sõnumeid kaks korda. Vali õige vastus.', 'choice', [
        'Kristi: Tere! Siin on Kristi. Kas sul on reedel aega? Lähme kinno! Uus eesti film algab kell seitse. Pilet maksab kaheksa eurot. Kohtume kell pool seitse kino ees. Helista mulle!',
        'Aleksei: Tere, siin Aleksei. Laupäeval on minu sünnipäev. Tule meile külla! Algus on kell neli. Ma teen pirukaid, sa ei pea midagi kaasa võtma. Palun vasta mulle reedeks, kas sa tuled.',
        'Karin: Tere, Karin siin. Aitäh kutse eest! Pühapäeva kontsert on väga tore mõte. Kahjuks ma ei saa tulla, sest ma olen haige. Kas järgmine nädal sobib? Lähme siis koos näitusele.',
      ], [
        ['Kuhu Kristi kutsub?', 'kinno', 'teatrisse', 'kontserdile'],
        ['Mis kell film algab?', 'kell seitse', 'kell pool seitse', 'kell kaheksa'],
        ['Kus nad kohtuvad?', 'kino ees', 'kohvikus', 'Kristi juures'],
        ['Millal on Aleksei sünnipäev?', 'laupäeval', 'reedel', 'pühapäeval'],
        ['Mida Aleksei teeb?', 'pirukaid', 'kooki', 'suppi'],
        ['Miks Karin ei saa tulla?', 'ta on haige', 'ta on tööl', 'tal ei ole aega'],
        ['Kuhu Karin pakub minna?', 'näitusele', 'kinno', 'kontserdile'],
      ], 'g_listen'), { harno: 'L1', task: 'L01', level: 3 }),
      'Kuulamisstrateegia (üks lause enne): „Ennusta: mida inimene sõnumis ütleb, kui ta kutsub? Kuula: kes, kuhu, millal.” Nagu Harno A2 kuulamise 1. osas: lühikesed sõnumid, valik kolmest, kuulab kaks korda. Esimesel korral märgib õpilane ainult kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kutsed ja vastused (Kas sul on aega? Lähme kinno! Tule meile külla! Kahjuks ma ei saa, sest …) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: aeg, sobima, haige.')),
      B.notice('048_d_notice', 'Märka: kas sa tahad kinno tulla?', [
        'Kutse: **Kas sa tahad** kinno **tulla**? · **Tule** meile külla!',
        'Kuhu? kino → **kinno**, teater → **teatrisse**, kontsert → **kontserdile**, näitus → **näitusele**',
        'Jah: **Hea meelega!** · Aitäh kutse eest!',
        'Ei: **Kahjuks** ma ei saa, **sest** ma olen tööl.',
        'Vene keeles „пойти в кино” — eesti keeles minna kinno (kuhu?), mitte „kinos”.',
      ], 'half'),
      half(teach(tag(B.phoneCards('048_d_try', 'Proovi: helista ja kutsu.', 'A kutsub telefonis, B ütleb ei ja pakub uue aja.',
        'Telefonikõne kahe sõbra vahel.',
        ['A (kutsuja)', ['Kutsu: kuhu, mis päeval, mis kell?', 'Kuula, miks B ei saa.', 'Ütle uuele ajale jah.']],
        ['B (sõber)', ['Ütle aitäh.', 'Ütle viisakalt ei ja miks.', 'Paku uus aeg.']], [45, 90]), { task: 'S02', level: 3, fluency: true }),
      'Juhendatud kasutus kohe pärast Märka-kasti: õpilane kutsub õpetajat (Kas sa tahad laupäeval teatrisse tulla?), siis kutsub õpetaja ja õpilane ütleb ei põhjusega (Kahjuks ma ei saa, sest ma olen tööl. Kas pühapäev sobib?). Õpetaja kordab õiget vormi, kui õpilane ütleb „kino tulla” või „tahad tulema”.')),
    ],
    practice: [
      half(tag(B.gaps('048_p_gaps', 'Kutsu ja vasta.', 'Mida sa ütled? Pane sulgudes sõna lausesse õiges vormis.', [
        'Reedel on uus film. Kas sa [tahad] kinno [tulla]? (tahtma; tulema)',
        'Sul on kaks kinopiletit. Lähme koos [kinno]! (kino)',
        'Sõber armastab muusikat. Kutsu ta [kontserdile]. (kontsert)',
        'Laupäeval on uus etendus. Ma lähen [teatrisse]. (teater)',
        'Muuseumis on uued pildid. Kas sa tuled [näitusele]? (näitus)',
        'Sõber on üksi kodus. [Tule] meile külla! (tulema)',
        'Sa oled tööl. [Kahjuks] ma ei saa. (ei saa, viisakalt)',
        'Sa ei tule, [sest] sa oled haige. (põhjus)',
        'Sinu kord: Kas sa tahad minuga [kinno|teatrisse|kontserdile|näitusele|külla] tulla? (kuhu?)',
      ], '', 'half'), { task: 'G05' })),
      teach(tag(v6(B.choice('048_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula sõna. Vali, siis ütle kaasa.', [
        ['Sõna 1', 'kinno', 'kino'],
        ['Sõna 2', 'kas', 'kass'],
        ['Sõna 3', 'tule', 'tulle'],
        ['Sõna 4', 'saada', 'sada'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli minimaalpaari. Ütle igast reast võtmes oleva sõna (kinno, kas, tule, saada); õpilane valib. Selgita: kinno (kuhu?) on pikk ja tugev nn, kino lühike; „Kas sa tuled?” — kas on lühike, kass (loom) pikk; tule (käsk) — tulle (tulle = lõkkesse). Siis varjutamine: loe „Kas sa tahad kinno tulla? Tule kell seitse!”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(tag(B.dictation('048_p_dict', 'Etteütlus: kutse ja vastus.', 'Kuula iga lauset kaks korda. Kirjuta see üles.', [
        'Kas sa tahad reedel kinno tulla?',
        'Film algab kell seitse.',
        'Aitäh kutse eest, ma tulen hea meelega.',
        'Kahjuks ma ei saa, sest ma olen tööl.',
        'Kohtume kell pool seitse kino ees.',
      ], 5), { task: 'L08' }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: kinno (nn), tulla (ll), sest, kohtume, ees. Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.cloze('048_p_polite', 'Mida vastata?', 'Loe vestlusi. Vali igasse lünka sobiv lause.', 'Kuus vestlust', [
        'Sõber: Laupäeval on kontsert. Mul on kaks piletit. Kas sa tahad tulla?',
        'Sina: {*Hea meelega! Mis kell see algab?|Head aega! Mis kell see algab?|Palun väga! Mis kell see algab?}',
        '',
        'Kolleeg: Kas sul on reedel aega? Lähme keeglisse!',
        'Sina: {*Kahjuks ma ei saa, mul on trenn.|Aitäh, see on minu trenn.|Ole hea, mul on trenn.}',
        '',
        'Sõber: Vabandust, ma jäin hiljaks. Buss ei tulnud.',
        'Sina: {*Pole midagi, film ei ole veel alanud.|Palun, film ei ole veel alanud.|Tere tulemast, film ei ole veel alanud.}',
        '',
        'Naaber: Täna on minu sünnipäev!',
        'Sina: {*Palju õnne!|Head isu!|Vabandust!}',
        '',
        'Kassapidaja: Teie piletid, palun. Saal on teisel korrusel.',
        'Sina: {*Aitäh! Kus on garderoob?|Ole lahke! Kus on garderoob?|Tervist! Kus on garderoob?}',
        '',
        'Sõber: Ma sõidan homme Pärnusse.',
        'Sina: {*Head reisi!|Head isu!|Jõudu tööle!}',
      ], 'g_read'), { task: 'G10', level: 3 }),
      'Viisakad vastused (eksamiks: Harno A2 lugemise 1. osa, kolm valikut). 6 min. Iga vestlus on olukord: kes ütleb, kus, mida vastata. Kontroll: õpilane loeb paaris iga vestluse rollis ette ja ütleb, kus ja kellele nii öeldakse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('048_t_invite', 'Kutse kaaslasele.', 'Vali pildilt üritus. Kirjuta kaaslasele kutse, 25–40 sõna.', 'kutse', {
        situation: 'Sul on kaks piletit. Kutsu klassikaaslast kaasa. Kaaslane loeb kirja ja vastab sulle.',
        points: ['kuhu ja mis päeval sa kutsud', 'mis kell üritus algab', 'kus te kohtute', 'mis ajaks kaaslane peab vastama'],
        words: [25, 40],
      }), {
        taskType: 'message', peerReply: true, realAddressee: 'klassikaaslane, kes loeb kutse ja vastab jah või ei põhjusega',
        support: ['Kas sa tahad … tulla?', '… algab kell …', 'Kohtume … ees.'],
        stretch: 'Kirjuta ka plaan B: kui kaaslane ei saa, paku teine päev.',
      }), { task: 'W03', main: true, level: 4 }),
      'Kirjutamine tunnis, 8 min, pildi kolme pileti järgi (kino, kontsert, näitus: päev, kell, koht, hind). Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad, kaaslane kirjutab alla kaks-kolm lauset — jah (Hea meelega! …) või ei põhjusega (Kahjuks ma ei saa, sest …) ja uue aja. Siis loeb kirjutaja vastuse: kas kaaslane sai kõigest aru (kuhu, millal, kus)? Üks-ühele: õpetaja on kaaslane. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: plaan B.'),
      teach(tag(B.speaking('048_t_voice', 'Häälsõnum: vastus kutsele.', 'Loe kaaslase kutset. Vasta häälsõnumiga, 30 sekundit.', [
        'Jah või ei? Kui ei, siis miks ja mis päev sobib?',
      ], [30, 45]), { task: 'S15', level: 3 }),
      'Kaaslase vastus häälsõnumina (salvestus telefoni või Harjutasse, 30–45 s): kaaslane vastab saadud kutsele — Hea meelega! … või Kahjuks ma ei saa, sest … ja pakub uue aja. Kirjutaja kuulab vastuse ja kirjutab väljumisel ühe kutse lause selgemalt uuesti. Üks-ühele: õpilane salvestab vastuse õpetaja kutsele.'),
      homeTask(teach(v6(tag(B.examWriting('048_t_home', 'Kodus: minu eesti keele võrgustik.', 'Leia päris üritus. Kirjuta 25–40 sõna. Harjuta → moodul 10.', 'teade', {
        situation: 'Ava päris eestikeelne ürituste leht, nt Piletilevi (https://www.piletilevi.ee) või oma linna kultuurimaja leht. Kirjuta meediapäevikusse.',
        points: ['mis lehte sa vaatasid', 'üks üritus: mis, kus ja millal', 'üks uus sõna sellelt lehelt', 'keda sa sinna kutsud ja miks'],
        words: [25, 40],
      }), { task: 'W12' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise ühe päris eestikeelse ürituste lehe (lehte sisse ei kopeerita) ja kirjutab neli punkti. Järgmisel tunnil kutsub ta selle ürituse põhjal kaaslast (Kas sa tahad … tulla?). Harjuta → moodul 10: kuhu-vorm (kinno, teatrisse), tahtma + da, kahjuks … sest (10 min).')),
      half(exitCheck(tag(v6(B.writing('048_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks kutse lause uuesti, kaaslase vastuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('048_t_self', ['Saan aru, kes kutsub, kuhu ja millal.', 'Kirjutan: Kas sa tahad kinno tulla?', 'Kaaslane saab kutsest aru ja vastab.'], 'Tund 48 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas kutsest sai kõigest aru. Õpilane kirjutab ühe kutse lause tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 049 reading → writing: events and the new learners' guide (the module's last teaching lesson)
  'a2-049': retire(OLD['a2-049'], {
    title: 'Ma soovitan minna',
    canDo: 'Ma loen ürituste kava, ütlen aja, kestuse ja hinna ning kirjutan uuele õpilasele soovituse.',
    teacherPage: P049,
    discover: [
      teach(B.review('049_d_review', [['Kuhu sa kutsusid kaaslast ja mida ta vastas?', 'a2-048'], ['Mida sa ütled poes, kui kampsun on liiga väike?', 'a2-033'], 'Mis üritus on sel kuul sinu linnas?']), planNote(P049)),
      tag(v6(B.vocab('049_d_vocab', 'Tunni sõnad.', ['üritus — мероприятие', 'töötuba — мастер-класс', 'tasuta — бесплатно', 'algus — начало', 'kestma — длиться', 'toimuma — проходить (о событии)', 'soovitama — рекомендовать', 'registreerimine — регистрация', 'pilet — билет', 'kava — программа']),
        { review: ['täiskasvanu', 'kord', 'ring'] }), { topic: ['üritus', 'ürituse', 'üritust', 'töötuba', 'töötoa', 'töötuppa', 'näitus', 'joonistusnäitus', 'puutöö', 'linnumaja', 'maleturniir', 'kudumisringi', 'lahtine', 'puit', 'täiskasvanutele', 'tantsutund', 'koorikontsert', 'kestus', 'kava', 'kavast', 'registreerimine', 'registreeruda', 'sissepääs', 'teejuht', 'teejuhti', 'soovitus', 'soovitust', 'visiitkaart', 'visiitkaardi', 'kassapidaja', 'vardad', 'kultuurimaja', 'kultuurimajas'] }),
      teach(tag(B.reading('049_d_poster', 'Kultuurimaja kava.', 'Loe kava. Vasta ühe-kolme sõnaga.', 'Avatud uste nädalavahetus',
        'Kultuurimaja Sild, Mustamäe. Tule ja proovi! Kui hinda ei ole, on sissepääs tasuta.\n\nLaupäev, 20. veebruar\nKell 10–14 puutöö töötuba lastele ja täiskasvanutele. Teeme linnumaja. Pilet 8 eurot, puit on hinna sees. Registreerimine: sild@example.com.\nKell 12–13 kudumisringi lahtine tund. Võta kaasa oma vardad.\nKell 15–16.30 maleturniir. Algajad on oodatud.\nKell 17 film suures saalis. Näitame vana eesti filmi. Pilet 3 eurot.\n\nPühapäev, 21. veebruar\nKell 10–12 fotoringi esimene tund. Võta kaasa oma telefon.\nKell 11–15 laste joonistusnäitus teisel korrusel.\nKell 13–14 tantsutund. Partnerit ei ole vaja. Esimene kord on tasuta.\nKell 16 koorikontsert. Kestus üks tund. Pilet 5 eurot, lastele tasuta.\n\nKohvik on avatud mõlemal päeval kella 10–17. Bussid 5 ja 8 peatuvad maja ees. Küsi infot esimesel korrusel. Tere tulemast!',
        [['Mitu tundi kestab puutöö töötuba?', 'neli tundi|neli|4'], ['Mida töötoas tehakse?', 'linnumaja|teevad linnumaja'], ['Kas kudumise tund maksab?', 'ei|ei maksa|tasuta'], ['Mis kell algab maleturniir?', 'kell 15|kell kolm|15'], ['Kus näitus on?', 'teisel korrusel'], ['Kui palju maksab kontsert täiskasvanule?', '5 eurot|viis eurot'], ['Mida on vaja enne puutöö töötuba teha?', 'registreeruda|end registreerida|registreerimine']], 'g_read'), { task: 'R08' }),
      'Lugemisstrateegia (otsi kiiresti): „Loe küsimus, siis otsi kavast ainult kell, number või koht.” 7 min. Kontroll: õpilane näitab kavas sõna või numbrit, mis aitas. Üks-ühele: õpilane joonib alla kõik ajad ja hinnad (kell 10–14, kestus üks tund, pilet 5 eurot, tasuta) — Märka-kastis loeb ta neid sõnadega. Vanad sõnad: täiskasvanu (tund 44), kord (esimene kord), ring (tund 46).'),
      half(teach(tag(B.rolecards('049_d_try', 'Proovi: kuhu sa lähed?', 'A valib kavast ürituse ja räägib. B küsib.',
        'Vali kavast üks üritus. Ütle ilma valmis lauseteta: mis, millal, kus, kui palju, kui kaua ja miks sa lähed.',
        'Kuula A-d. Küsi siis üks küsimus: Kas ma võin ka tulla? Kas lapsega võib minna?',
        [], []), { task: 'S12', level: 3, fluency: true }),
      'Avastamise tund (TTT), 1. katse enne Märka-kasti, ilma valmis lauseteta (mooduli viimane tund): õpilane valib kavast ürituse ja räägib sellest. Õpetaja ei paranda veel, vaid kirjutab tahvlile kaks kuuldud vormi (nt „kella kümme kuni kaks”, „kestab kaks tund”); pärast Märka-kasti parandab õpilane need ise (kella kümnest kaheni, kestab kaks tundi).')),
      B.notice('049_d_notice', 'Märka: kella kümnest kaheni', [
        'Millal? kella **kümnest** **kaheni** (10–14) · **laupäeval**',
        'Kui kaua? Kontsert **kestab** üks tund · kaks **tundi**',
        'Hind: pilet **maksab** viis **eurot** · sissepääs on **tasuta**',
        'Kus? Üritus **toimub** kultuurimajas.',
        'Soovitus: ma **soovitan** sinna **minna**, sest …',
        'Vene keeles „с десяти до двух” — eesti keeles kella kümnest kaheni (-st … -ni).',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('049_p_gaps', 'Millal, kui kaua, kui palju?', 'Vaata olukorda. Kirjuta aeg, hind või tegusõna õigesti.', [
        'Töötuba on 10–14. See on kella [kümnest] [kaheni]. (kümme; kaks)',
        'Ujula on lahti 7–22: kella [seitsmest] [kümneni]. (seitse; kümme)',
        'Sa tahad kontserdile. Pilet [maksab] viis [eurot]. (maksma; euro)',
        'Film on pikk. See [kestab] kaks [tundi]. (kestma; tund)',
        'Turul on pühapäeval laat. Laat [toimub] Nõmmel. (toimuma)',
        'Sõber küsib nõu. Ma [soovitan] sul raamatukokku [minna]. (soovitama; minema)',
        'Lapsed ei maksa midagi. Lastele on sissepääs [tasuta]. (ei maksa)',
        'Sa oled nädalavahetusel vaba. Lähme [laupäeval] kinno! (laupäev)',
        'Sinu kord: kutsu sõber kuhugi. Lähme [laupäeval|pühapäeval|reedel|homme|täna] [kinno|kontserdile|ujulasse|parki|teatrisse]! (sina ise)',
      ], '', 'half'), { task: 'G02' })),
      teach(tag(v6(B.speaking('049_p_pron', 'Hääldusnurk: räägi kaasa.', 'Kuula õpetajat. Räägi kohe kaasa, kaks korda.', [
        'Töötuba on laupäeval kella kümnest kaheni.',
        'Pilet maksab kaheksa eurot, lastele on tasuta.',
        'Ma soovitan sinna minna, sest see on lõbus.',
        'Sinu kord: ütle sama oma lemmikkoha kohta — mis, millal, kui palju.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04' }),
      'Hääldusnurk, 4 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (TÖÖtuba, LAUpäeval, SOOvitan); kümnest ja kaheni ütle selgelt lõpuni (-st, -ni). Lõpus „Sinu kord”: õpilane ütleb sama mustriga lause oma lemmikkohast.'),
      teach(tag(B.cloze('049_p_kassa', 'Eksaminurk: kassas ja saalis.', 'Loe vestlusi kultuurimajas. Vali igasse lünka sobiv vastus.', 'Kuus vestlust', [
        'Kassapidaja: Tere! Kuidas ma saan aidata?',
        'Sina: {*Tere! Kaks piletit kontserdile, palun.|Head aega! Kaks piletit kontserdile.|Palju õnne! Kaks piletit kontserdile.}',
        '',
        'Kassapidaja: Kas maksate kaardiga või sularahas?',
        'Sina: {*Kaardiga, palun.|Kaardiga, vabandust.|Kaardiga, head isu.}',
        '',
        'Kassapidaja: Vabandust, tänaseks pileteid enam ei ole.',
        'Sina: {*Kahju! Kas homseks on veel pileteid?|Väga hea! Kas homseks on veel pileteid?|Palun väga! Kas homseks on veel pileteid?}',
        '',
        'Infolaud: Töötuba algab kell kümme. Garderoob on all.',
        'Sina: {*Aitäh info eest!|Head reisi!|Pole midagi!}',
        '',
        'Võõras saalis: Vabandust, kas see koht on vaba?',
        'Sina: {*Jah, palun, istuge!|Jah, head isu!|Jah, jõudu tööle!}',
        '',
        'Sõber pärast kontserti: Kuidas sulle kontsert meeldis?',
        'Sina: {*Väga meeldis, aitäh kutse eest!|Väga meeldis, head reisi!|Väga meeldis, palju õnne!}',
      ], 'g_read'), { harno: 'R1', task: 'R12', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 1. osas (igapäevased väljendid ja viisakus, kolm valikut). 8 min, ilma abita. Enne: õpilane ütleb igas vestluses, kus ta on (kassas, infolauas, saalis). Pärast: paar loeb vestlused rollis ette ja ütleb ühe vastuse oma sõnadega. Üks-ühele: õpetaja on kassapidaja ja sõber.'),
      teach(tag(B.phoneCards('049_p_ask', 'Helista kassasse.', 'A helistab kultuurimaja kassasse, B vastab kava järgi.',
        'Kultuurimaja Sild, avatud uste nädalavahetus. Kasutage kava.',
        ['A (helistaja)', ['Ütle, mis üritus sind huvitab.', 'Küsi, millal see on ja kui kaua kestab.', 'Küsi hinda.', 'Küsi, kas on vaja registreeruda.']],
        ['B (kassapidaja)', ['Vasta kava järgi.', 'Ütle hind või „tasuta”.', 'Ütle, kas on vaja registreeruda.', 'Soovita veel üht üritust ja ütle, miks.']], [60, 120]), { task: 'S04', level: 3, fluency: true }),
      'Paaristöö tunnis ilma valmis lauseteta (mooduli viimane tund), 4 min: klient küsib nelja asja, kassapidaja vastab kava järgi ja soovitab teist üritust. Üks-ühele: õpetaja on kõigepealt kassapidaja, siis klient. Paranda ainult kella …-st …-ni ja kaks tundi.'),
    ],
    transfer: [
      teach(tag(B.speaking('049_t_tell', 'Suuliselt: uus õpilane küsib.', 'Vaata kaarti. Soovita uuele õpilasele üks koht.', [
        'Uus õpilane: „Ma olen siin uus. Mul on laupäeval vaba päev ja vähe raha. Kuhu minna?”',
        'Uus õpilane küsib: Kas sinna võib ka lapsega minna?',
      ], [45, 75]), { task: 'S06', level: 3 }),
      'Suuline soovitus kaardi järgi, 6 min, ilma valmis lauseteta — kirjutamise ettevalmistus. Õpetaja on uus õpilane ja küsib: „Kas sinna võib ka lapsega minna?” Kaardi võti: raamatukogu L 10–15, tasuta (lugemistund lastele 11); ujula iga päev 7–22, 6 €, lapsed alla 7 a tasuta; kino hommikuseanss 4 €; kultuurimaja töötuba L 10–14, 8 €; turg P 8–15, sissepääs tasuta; park ja suusarada, tasuta. Hea vastus nimetab koha, aja, hinna ja põhjuse (Ma soovitan raamatukokku minna, sest see on tasuta.).'),
      teach(tag(v6(B.examWriting('049_t_guide', 'Minu soovitus teejuhti.', 'Kirjuta uuele õpilasele soovitus, 30–50 sõna.', 'jutt', {
        situation: 'Kooli „Uue õpilase vaba aja teejuht”: sinu tekst läheb kooli stendile. Uued õpilased ei tunne linna.',
        points: ['kuhu sa soovitad minna', 'millal ja kus see on', 'kui palju see maksab', 'miks see on hea ja kellele see sobib'],
        words: [30, 50],
      }), {
        taskType: 'project', realAddressee: 'uued õpilased, kes loevad teejuhti kooli stendil',
        support: ['kuhu · millal · kui palju · miks'],
        stretch: 'Lisa üks hoiatus: mida peab kaasa võtma või enne tegema?',
      }), { task: 'W05', main: true, level: 4 }),
      'Põhiülesanne: projekt, 8 min, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad. Tekstid pannakse kokku „Uue õpilase vaba aja teejuhiks” (kooli stend või ühine fail); uued õpilased on päris lugejad. Kontrolli: kas kõik neli punkti on olemas, kas kella …-st …-ni, kaks tundi, viis eurot ja soovitan minna on õiged. Siis loeb kaaslane soovituse ja küsib ühe küsimuse (Kas seal on ka kohvik?).'),
      homeTask(teach(tag(B.speaking('049_t_home', 'Kodus: minu soovitus.', 'Salvesta 45 sekundit oma soovitus. Siis Harjuta → moodul 10.', [
        'Kuhu sa soovitad minna? Millal, kui palju ja miks?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus ilma valmis lauseteta: õppija räägib oma soovituse nii, et uus õpilane tahab minna. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 10: kella …-st …-ni, kestab … tundi, maksab … eurot, soovitan + da (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.')),
      half(exitCheck(tag(v6(B.writing('049_t_exit', 'Väljumine: selgem lause.', 'Kirjuta üks soovituse lause uuesti, kaaslase küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('049_t_self', ['Leian kavast aja, kestuse ja hinna.', 'Kirjutan: kella kümnest kaheni, maksab viis eurot.', 'Uus õpilane saab soovitusest aru.'], 'Moodul 10: vaba aeg'), 'Üks-ühele: õpilane hindab kolme rida, õpetaja („uus õpilane”) ütleb, kas ta läheks sinna. Õpilane kirjutab ühe lause soovitusest tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 050 control 10: one sheet, four skills
  'a2-050': retire(OLD['a2-050'], {
    title: 'Kontroll 10 — vaba aeg',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen vaba aja teateid ja kirja, saan aru raadiosaatest ja teatest, kirjutan visiitkaardi järgi teksti ja räägin oma vabast ajast; ma tean oma punkte ja lävendeid.',
    teacherPage: P050,
    discover: [
      teach(PART('050_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 9 (tund 45).` }), planNote(P050)),
      teach(tag(B.adsmatch('050_d_r2', 'Lugemine 1. Kolm teadet.', 'Loe teateid. Kirjuta lause juurde täht. (5 punkti)', [
        ['A. Suusapäev Nõmmel', 'Pühapäeval, 14. veebruaril on Nõmmel suusapäev. Algus on kell üksteist. Lapsed sõidavad lühikest rada, täiskasvanud viis kilomeetrit. Osalemine on tasuta. Suuski saab rentida, üks tund maksab kuus eurot. Kuum tee on kõigile tasuta. Riietu soojalt!'],
        ['B. Uus kokaring', 'Keelekool ootab kõiki, kes tahavad õppida eesti toitu tegema. Kohtume teisipäeviti kell kuus kooli köögis. Üks kord maksab seitse eurot, toit on hinna sees. Kohti on kaksteist, palun registreeru e-kirjaga. Põll võta kaasa.'],
        ['C. Fotonäitus kohvikus', 'Kohvik Pann näitab kogu veebruari Mustamäe vanu fotosid. Näitus on avatud iga päev kella kaheksast neljani. Sissepääs on tasuta. Laupäeval kell kaks räägib pildistaja oma fotodest. Kui sul on kodus vanu pilte, too need kaasa!'],
      ], [
        ['Siin oled sa kogu aeg õues.', 'A'],
        ['Siin tuleb ennast enne kirja panna.', 'B'],
        ['Seda saab vaadata terve kuu.', 'C'],
        ['Siin teed sa ise süüa.', 'B'],
        ['Siia võid tuua oma vanad pildid.', 'C'],
      ]), { harno: 'R2', task: 'R01' }),
      'Varasemast: 2. lause (ennast kirja panna = registreerimine) on moodulist 8. Iga õige vastus 1 punkt.'),
      teach(tag(B.cloze('050_d_r5', 'Lugemine 2. Sõbra kiri.', 'Loe Kaia kirja. Vali igasse lünka sobiv sõna. (5 punkti)', 'Tere, Mari!', [
        'Kuidas sul läheb? Mul on nüüd uus hobi. Kolmapäeviti käin ma {*tantsimas|tantsima|tantsin}. Meie õpetaja on noor ja rõõmus. Mulle {*meeldivad|meeldib|meeldin} tema naljad.',
        'Laupäeval on kultuurimajas kontsert. Kas sa tahad minuga {*kontserdile|kontsert|kontserdil} tulla? Pilet maksab viis {*eurot|euro|eurod}. Pärast kontserti võime minna kohvikusse.',
        'Enne pean ma poodi minema, sest mul on vaja {*osta|ostma|ostan} uued tantsukingad. Kirjuta mulle reedeks!',
        'Kallistan, Kaia',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Kiri nagu Harno A2 lugemise 5. osas, lühem (5 lünka, igas kolm valikut). Varasemast: 4. lünk (viis eurot, moodul 7) ja 5. lünk (on vaja + da, moodul 9). Iga õige vastus 1 punkt.'),
      teach(PART('050_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('050_t_l2', 'Kuulamine 1. Raadiosaade.', 'Kuula saadet kaks korda. Kas lause on õige või vale? (5 punkti)', 'truefalse', [
        'Ülle: Tere! Täna räägime mängudest. Stuudios on Joel. Te ei tee ainult puutööd, te mängite ka lauamänge?',
        'Joel: Jah, väga palju. Meil on kodus üle saja lauamängu. Mängime igal reedel kogu perega.',
        'Ülle: Kas teie lapsed ei taha arvutis mängida?',
        'Joel: Tahavad küll. Aga reede õhtul on telefonid kapis. See on meie pere reegel.',
        'Ülle: Mis mäng on teie lemmik?',
        'Joel: Praegu üks uus Eesti mäng. See on looduse kohta. Mäng kestab üks tund.',
        'Ülle: Kas lauamängud on kallid?',
        'Joel: Mõned on kallid. Aga raamatukogust saab neid tasuta laenata. Paljud inimesed ei tea seda.',
        'Ülle: Kas täiskasvanud mängivad ka ilma lasteta?',
        'Joel: Muidugi. Üks kord kuus tulevad sõbrad meile. Siis mängime südaööni.',
      ], [
        ['Joeli peres on üle saja lauamängu.', true],
        ['Pere mängib igal laupäeval.', false],
        ['Reede õhtul on telefonid kapis.', true],
        ['Joeli lemmikmäng kestab kolm tundi.', false],
        ['Lauamänge saab raamatukogust tasuta laenata.', true],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Raadiosaade nagu Harno A2 kuulamise 2. osas (dialoog, õige / vale), lühem (≈ 60 s). Varasemast: 5. lause (raamatukogust laenata, teenused) on moodulist 8. Iga õige vastus 1 punkt. Võti: õige, vale, õige, vale, õige.'), true),
      twice(teach(tag(B.listening('050_t_l3', 'Kuulamine 2. Kultuurimaja teade.', 'Kuula kultuurimaja teadet kaks korda. Vasta ühe-kahe sõnaga. (5 punkti)', [
        'Lea: Head külastajad! Siin räägib kultuurimaja Sild administraator Lea. Kuulake palun meie veebruari uudiseid.',
        'Lea: Tantsuring ei ole sel kolmapäeval, sest õpetaja Sten on haige. Järgmine tund on neljapäeval kell seitse.',
        'Lea: Koori kontsert on pühapäeval kell kolm. Piletid saab kassast, pilet maksab kuus eurot.',
        'Lea: Laupäeval on lastele tasuta joonistamise tund. Algus on kell üksteist. Palun võtke kaasa pliiatsid.',
        'Lea: Kultuurimaja kohvik on veebruaris avatud ainult nädalavahetustel. Aitäh ja kohtumiseni!',
      ], ['Tantsuringi ei ole kolmapäeval, sest õpetaja on [haige].', 'Järgmine tantsutund on [neljapäeval].', 'Koori kontsert algab kell [kolm|3|15].', 'Lapsed peavad joonistamise tundi kaasa võtma [pliiatsid].', 'Kohvik on avatud ainult [nädalavahetustel|nädalavahetusel].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Teade nagu Harno A2 kuulamise 3. osas (monoloog, vastus ühe-kahe sõnaga). Iga õige vastus 1 punkt; kirjaviga ei loe, kui sõna on arusaadav.'), true),
      teach(tag(B.examWriting('050_t_write', 'Kirjutamine (10 min). Visiitkaart.', 'Kirjuta visiitkaardi järgi tekst, 25–40 sõna. (10 punkti)', 'teade', {
        situation: 'Visiitkaart: Rein Mägi, fotoringi juhendaja · Kultuurimaja Sild, Sõpruse puiestee 40, Tallinn · neljapäeviti kell 18–20 · tel 5550 1234 · sild@example.com',
        points: ['Kes on Rein Mägi?', 'Kus ta töötab?', 'Millal on fotoring?', 'Kuidas saab temaga ühendust võtta?'],
        words: [25, 40],
      }), { task: 'W02', harno: 'W1' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 1. osa (neli küsimust: kes, kus, millal, kontakt). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('050_t_say', 'Rääkimine (5 min). Minu vaba aeg.', 'Vasta õpetajale. Siis küsi kaardi järgi. (10 punkti)', [
        '1. osa: uus naaber küsib — mida sa vabal ajal teed, kui tihti ja mida tahad proovida?',
        '2. osa: kultuurimajas algab fotoring. Küsi: mis päeval, mis kell, mis hind, mida kaasa võtta?',
        '2. osa: mis sulle vabal ajal üldse ei meeldi ja miks?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele: õpetaja on uus naaber, siis kultuurimaja töötaja (kaardi võti: fotoring neljapäeviti kell 18, 15 eurot kuus, kaasa oma telefon, algajad on oodatud), siis eksamineerija. 1. osa on tunni 46 külma ülesande („Proovi kohe: mida sa vabal ajal teed?”) tõeline paralleel — sama olukord (uus inimene küsib vaba aja kohta), samad kolm märget (tegevus õiges vormis: ma käin ujumas, ma mängin malet; kui tihti; üks soov või põhjus), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('050_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja annab igale reale 0, 1 või 2 punkti ja liidab kokku.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = vastab kõigile neljale küsimusele; 1 = kahele-kolmele; 0 = ühele või mitte ühelegi. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 25–40 sõna ja lugeja saab kõigest aru; 1 = alla 25 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = neljapäeviti, kella kuuest kaheksani (-st … -ni), kultuurimajas peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = ringi, aja ja kontakti sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, mitte ainult sõnad kaardilt; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, vaba aeg: 2 = ütleb, mida teeb, kui tihti ja mida tahab proovida; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = ma käin ujumas, ma mängin malet, mulle meeldib tantsida peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust kaardi järgi, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, sõnavara: 2 = hobide ja ürituse sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('050_t_result', 'Minu tulemus: kontroll 10.', 'Kirjuta oma punktid ja võrdle kontrolliga 9. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 9 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 10), kuulamine → tunni 47 raadio või tunni 48 sõnumid uuesti ilma tekstita, kirjutamine → sama tekst parandatult ja tunni 48 kutse uuesti, rääkimine → uus salvestus „Minu vaba aeg”. Varasemast (moodulid 7–9) on 4 küsimust 20-st (20 %): lugemine 1.2, lugemine 2.4 ja 2.5, kuulamine 1.5.'),
    ],
  }),
}, {
  'a2-046': 'LUGE R→S', 'a2-047': 'RÄÄK L→S', 'a2-048': 'KIRJ L→W', 'a2-049': 'PROJ R→W', 'a2-050': 'EKS',
});
