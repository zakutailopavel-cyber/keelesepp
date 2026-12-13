// A2 course (A1 → A2 roadmap), module 6 „Söök, jook ja kohvik” (a2-026…030), stage A2- (lessons 021–050).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G25), in the
// pattern of A2 module 5 (the first A2 module on v6):
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-06.js); a 5-minute pronunciation corner (data.pronunciation: 026 vokaalid, 027 the
//     dictation heard for välted, 028 intonatsioon, 029 välted); the rule box („Märka”, bold forms, one „Vene keeles …
//     — eesti keeles …” line) is produced by the Harjuta form task, whose hints are the dictionary form or the other form
//     of the pair (Ma söön leiba. → Mulle maitseb [leib]), never the answer;
//   - Kasuta in the standard order: situation → main task (data.taskType, data.support = „Abikaart”, data.stretch =
//     „Lisaväljakutse”) → home task (homeTask, always „Harjuta → moodul 6”) → exit check (exitCheck: 30 s of speech after
//     a speaking main task, one rewritten line after a writing main task) beside the self-check (three success criteria
//     0–1–2 + one own sentence, data.evidence);
//   - main-task types rotate and differ from module 5 (survey, infogap, phone, ranking): 026 presentation (my plate),
//     027 roleplay (a market stall with HIDDEN INFORMATION, G9), 028 project (the group's café guide, a classmate answers:
//     data.peerReply), 029 message (the group's lunch order in the course chat, without ready phrases or a given opening);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the input);
//   - real network: 026's home task is the media log („Minu eesti keele võrgustik”, a real public page with its URL),
//     028's café card goes to a classmate who answers, 029's order goes to the course chat (data.realAddressee);
//   - Harno A2 exam corners from module 6 (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 026 S2 (question card),
//     027 R3 (signs and packaging), 028 W2a (an invitation), 029 L2 (a phone order, true / false); the control
//     tags R1, R4, L3, L2, W2a, S2;
//   - a teacher page per lesson (lesson.teacherPage); until the A2 sheet renders it, the same plan stands in the teacher
//     note of the lesson's „Mäletad?” block.
//   026 RÄÄK L→S  „Mida sa sööd ja jood?” — a street radio poll (listening). sööma / jooma + osastav (söön leiba, ei joo
//                 piima) against maitseb / meeldib + nimetav (mulle maitseb leib); three fridges = whose is it?; the S2
//                 question card; main: „Minu taldrik”, a 45–60-second talk with a photo or a drawing.
//   027 LUGE R→S  „Kilo kartuleid, palun!” — a market's weekly offers (reading). Quantity + osastav (kaks liitrit piima,
//                 kilo kartuleid); the module's COLD TASK („Proovi kohe: osta toitu” without help, its parallel is the
//                 control's speaking 1); the dictation (5 sentences) is the pronunciation corner; the R3 corner; main: buying
//                 at a market stall with hidden information (the picture's price signs).
//   028 PROJ R→W  „Mida te soovite?” — a café menu (reading). Ma soovin + osastav, Palun mulle üks + nimetav, tass kohvi;
//                 three customers in the picture; the W2a corner, an invitation (its parallel is the control's writing);
//                 main: a café card for the group's café guide, read and answered by a classmate; home: the card as a
//                 45-second recording.
//   029 KIRJ L→W  „Arve, palun!” — a phone order that changes (listening, the L2 corner). -ga / ilma …-ta, prices in words;
//                 the bill in the picture has two errors; the module's last teaching lesson: one speech and one text
//                 without ready phrases or a given opening (G9); main: the group's lunch order in the course chat.
//   030 EKS       Control 6 (one sheet, 9 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 4–5 (teacher note „Varasemast”); writing parallel to 028's invitation, speaking
//                 1 parallel to 027's cold task.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 027 (5 sentences). Texts are learning texts, the
// people and places are invented (Aino, Kalju, Liina, Tiina, kohvik Lumi …); real pages are named only by title and URL.
// The final-shape module (2026-10-29, one storyline with Sofia, Jaan, Malle …) is kept below as OLD: every old block keeps
// its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still draws on the old
// form tasks.
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-06', course: 'a2', title: 'Söök, jook ja kohvik', level: 'A2', design: 'v2', template: 'v4' };

// one line for every block taken off the sheets by the v5 / v6 rewrite
const V6_CUT = 'v5+v6 (2026-11-26): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased mitte, uus tunni ülesanne';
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
  'a2-026': {
    title: 'Toit ja joogid',
    canDo: 'Ma räägin, mida ma söön ja joon ning mis mulle maitseb (söön leiba, mulle maitseb leib), küsin seda teistelt ja lepin kokku pere lõuna menüü.',
    discover: [
      B.review('026_d_review', [['Mida tähendab silt „Suletud” poe uksel?', 'a2-025'], ['Mis on sinu köögis ja külmkapis?', 'a2-016'], 'Kas sa jood hommikul kohvi või teed?']),
      B.text('026_d_goal', 'Moodul 6: söök, jook ja kohvik', 'Sofia avab Malle köögis külmkapi. Tema riiulil on ainult piim ja natuke juustu. Jaan helistab: „Lähme laupäeval Nõmme turule! Onu Viktor müüb seal õunu ja mune.” Selles moodulis räägid toidust, ostad turul ja poes ning tellid kohvikus. Mooduli lõpus tellid kohvikus lõuna kogu grupile ja kirjutad peo ostunimekirja.'),
      B.listening('026_d_market', 'Laupäev Nõmme turul.', 'Sofia ja Jaan on turul. Kuula kaks korda ja kirjuta lünka üks sõna.', [
        'Jaan: Siin on turg! Väljume bussist. Peatus on otse turu ees.',
        'Sofia: Nii palju inimesi! Mida sa siit ostad?',
        'Jaan: Kohvikule ostan ma köögivilju. Täna on vaja kartuleid ja kapsast.',
        'Viktor: Tere, lapsed! Tulge siia, minu leti juurde!',
        'Sofia: Tere, onu! Sul on ilusad õunad.',
        'Viktor: Need on minu aia õunad. Kas sa sööd õunu?',
        'Sofia: Jah, ma söön iga päev õunu. Mulle meeldivad õunad väga.',
        'Viktor: Mul on ka mune ja mett.',
        'Jaan: Mesi on hea. Ma joon õhtul teed meega.',
        'Sofia: Mina mett ei söö. Mulle ei maitse mesi.',
        'Viktor: Aga leiba sa sööd? Siin kõrval on väga hea leib.',
        'Sofia: Jah! Ma söön hommikul alati leiba juustuga.',
        'Jaan: Ja kala? Kalalett on seal vasakul.',
        'Sofia: Kala ma ei osta. Mulle kala ei maitse.',
        'Viktor: Kahju! Mina söön kala kaks korda nädalas.',
      ], ['Jaan ostab kohvikule [köögivilju].', 'Viktor müüb oma aia [õunu].', 'Sofiale meeldivad väga [õunad].', 'Viktoril on ka mune ja [mett].', 'Jaan joob õhtul teed [meega].', 'Sofiale ei maitse [mesi].', 'Hommikul sööb Sofia [leiba] juustuga.', 'Kalalett on turul [vasakul].']),
      B.notice('026_d_notice', 'Märka: söön leiba, aga mulle meeldib leib', [
        'Ma **söön** leib**a**, juust**u**, kala. Ma **joon** kohv**i**, tee**d**, **vett**. (mida? → osastav)',
        '**Ei söö / ei joo** + osastav: Grete **ei söö** liha. Malle **ei joo** kohvi.',
        'Mulle **meeldib** must leib. Talle **ei maitse** kohv. (mis? → nimetav)',
        'Palju: mulle **meeldivad õunad** — aga ma **söön õunu, porgandeid**. (mitmuse osastav)',
        'Küsi: **Mida** sa sööd? — **Mis** sulle maitseb?',
      ], 'full'),
      B.table('026_d_rule', 'Leia reegel.', 'Kirjuta igale sõnale kaks vormi: mis meeldib ja mida sa sööd või jood.', 'Sõna, Mulle meeldib / meeldivad …, Ma söön / joon …', [
        'leib | [leib] | [leiba]', 'juust | [juust] | [juustu]', 'supp | [supp] | [suppi]', 'salat | [salat] | [salatit]', 'kohv | [kohv] | [kohvi]',
        'tee | [tee] | [teed]', 'vesi | [vesi] | [vett]', 'mesi | [mesi] | [mett]', 'õunad | [õunad] | [õunu]', 'porgandid | [porgandid] | [porgandeid]',
      ], 'g_notice'),
      tag(B.vocab('026_d_vocab', 'Tunni sõnad.', ['leib — хлеб', 'juust — сыр', 'piim — молоко', 'liha — мясо', 'kala — рыба', 'köögiviljad — овощи', 'puuviljad — фрукты', 'magus — сладкий', 'maitsema — нравиться на вкус', 'turg — рынок']), { topic: ['maitsema'] }),
      tag(B.reading('026_d_read', 'Loe Sofia kirja.', 'Enne lugemist arva: mida eestlased palju söövad? Siis loe ja kontrolli.', 'Mida me siin sööme?',
        'Tere, Kati!\n\nKuidas sul läheb? Mul on Tallinnas kõik hästi. Ma elan Malle juures ja õpin eesti keelt. Täna olin Jaaniga Nõmme turul. Seal on väga palju toitu! Onu Viktor müüb seal õunu, mune ja mett.\n\nEestlased söövad palju leiba. Leib on siin must ja natuke magus. Mulle meeldib must leib väga. Hommikul ma söön leiba juustuga ja joon kohvi.\n\nMalle sööb hommikul putru. Ta joob piima ja teed. Kohvi Malle ei joo, sest kohv ei maitse talle. Grete ei söö liha. Ta sööb palju köögivilju ja puuvilju. Talle meeldivad õunad ja porgandid.\n\nÕhtul sööme köögis koos. Malle teeb suppi ja Grete teeb salatit. Mina ostan poest leiba ja juustu. Pood on bussipeatuse kõrval.\n\nEesti toidust meeldib mulle kõige rohkem kartulisalat. Aga hapukapsas mulle ei maitse! Mis sina seal sööd? Kirjuta mulle!\n\nKallistan! Sofia',
        [['Kus oli Sofia täna Jaaniga?', 'Nõmme turul|turul'], ['Milline on eesti leib?', 'must ja natuke magus|must|magus'], ['Mida Sofia hommikul sööb ja joob?', 'leiba juustuga ja kohvi|leiba juustuga|leiba ja kohvi'], ['Miks Malle kohvi ei joo?', 'kohv ei maitse talle|sest kohv ei maitse talle'], ['Mida Grete ei söö?', 'liha'], ['Mis eesti toit Sofiale ei maitse?', 'hapukapsas'], ['Mida Sofia õhtuks poest ostab?', 'leiba ja juustu|leiba|juustu']]), { task: 'R13' }),
      teach(tag(B.speaking('026_d_survey', 'Küsitlus: mida sa sööd?', 'Küsi kolmelt inimeselt samad küsimused. Kes joob kõige rohkem kohvi?', ['Mida sa hommikul sööd ja jood?', 'Mitu tassi kohvi või teed sa päevas jood?', 'Mis sulle väga maitseb?', 'Mida sa ei söö või ei joo? Miks?', 'Kas sa käid turul? Mida sa seal ostad?'], [60, 120], ['Hommikul ma söön …', 'Mulle maitseb …', 'Ma ei söö …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Malle, Grete, Viktor). Lõpus ütleb õpilane, kes joob kõige rohkem kohvi.'),
      teach(tag(B.speaking('026_d_432', 'Minu toidupäev kolm korda.', 'Räägi oma toidupäevast kolm korda: 2 minutit, siis 1,5 ja lõpuks 1 minut.', ['Mida sa hommikul sööd ja jood?', 'Kus ja mida sa lõunal sööd?', 'Mida sa õhtul sööd?', 'Mis sulle kõige rohkem maitseb?', 'Mida sa ei söö ega joo?'], [60, 120], ['Hommikul ma söön … ja joon …', 'Lõunal …', 'Mulle maitseb …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama juttu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda. Iga kord on jutt sujuvam.'),
    ],
    practice: [
      B.choice('026_p_say', 'Mida sa ütled?', 'Mida ütled laua ääres? Vali igasse olukorda üks lause.', [
        ['Sa oled külas. Toit on väga hea.', 'See on väga maitsev!', 'Head isu!', 'Jõudu tööle!'],
        ['Pere hakkab sööma.', 'Head isu!', 'Head aega!', 'Palun vabandust!'],
        ['Sa ei söö liha. Perenaine pakub praadi.', 'Aitäh, aga ma ei söö liha.', 'Aitäh, mulle meeldib liha.', 'Jah, palun kaks tükki.'],
        ['Sa tahad veel suppi.', 'Kas ma võin veel suppi võtta?', 'Supp on otsas.', 'Ma ei taha suppi.'],
        ['Sa oled täis ja ei taha enam süüa.', 'Aitäh, ma olen täis.', 'Palun veel!', 'Mul on kõht tühi.'],
        ['Sõber küsib: „Mis sulle maitseb?”', 'Mulle maitseb kartulisalat.', 'Ma söön homme.', 'Ma olen täis.'],
        ['Sa tahad teada, kas toidus on liha.', 'Kas selles toidus on liha?', 'Kas sa sööd liha?', 'Kus on liha?'],
        ['Söök on läbi. Sa tänad perenaist.', 'Aitäh söögi eest!', 'Head isu!', 'Tere tulemast!'],
      ], 'full', 'g_use'),
      B.examListen('026_p_radio', 'Raadio küsib: mida te sööte?', 'Raadio „Mustamäe hääl” küsib inimestelt. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ülle: Tere! Siin raadio „Mustamäe hääl”. Mida te hommikul sööte ja joote?',
        'Aino: Mina söön alati putru. Ma joon ka tassi kohvi piimaga.',
        'Ülle: Kas teile meeldib eesti toit?',
        'Aino: Jah, väga! Mulle maitseb kõige rohkem verivorst.',
        'Kalju: Mina hommikul ei söö. Ma joon ainult kaks tassi kohvi.',
        'Kalju: Lõunal söön ma tööl suppi ja leiba.',
        'Kalju: Mulle ei meeldi kala, aga liha ma söön iga päev.',
        'Liina: Mina olen taimetoitlane. Ma ei söö liha ega kala.',
        'Liina: Hommikul söön ma jogurtit ja puuvilju.',
        'Liina: Mulle meeldivad banaanid ja maasikad.',
        'Ülle: Ja mida te õhtul joote?',
        'Liina: Õhtul joon ma ainult vett või piparmünditeed.',
        'Kalju: Mina joon õhtul klaasi piima. Siis on uni hea.',
        'Ülle: Aitäh! Head isu kõigile!',
      ], [
        ['Mida sööb Aino hommikul alati?', 'putru', 'leiba', 'jogurtit'],
        ['Millega joob Aino kohvi?', 'piimaga', 'suhkruga', 'meega'],
        ['Mis toit Ainole kõige rohkem maitseb?', 'verivorst', 'kala', 'kartulisalat'],
        ['Mitu tassi kohvi joob Kalju hommikul?', 'kaks', 'ühe', 'kolm'],
        ['Mida sööb Kalju lõunal tööl?', 'suppi ja leiba', 'kala ja kartuleid', 'liha ja salatit'],
        ['Mida Liina üldse ei söö?', 'liha ega kala', 'puuvilju', 'jogurtit'],
        ['Mis puuviljad Liinale meeldivad?', 'banaanid ja maasikad', 'õunad ja pirnid', 'apelsinid'],
        ['Miks joob Kalju õhtul klaasi piima?', 'Siis on tema uni hea.', 'Piim on odav.', 'Kohv on otsas.'],
      ], 'g_vocab'),
      B.wordforms('026_p_forms', 'Mida? Mis?', 'Kas lauses on vaja mida- või mis-vormi? Kirjuta sõna sobivas vormis.', [
        ['puder', 'Aino sööb …', 'putru'], ['kohv', 'Kalju joob …', 'kohvi'], ['verivorst', 'Ainole maitseb …', 'verivorst'], ['jogurt', 'Liina sööb …', 'jogurtit'],
        ['maasikad', 'Liina sööb …', 'maasikaid'], ['banaanid', 'Liinale meeldivad …', 'banaanid'], ['vesi', 'Pärast trenni joon …', 'vett'], ['tee', 'Mulle maitseb roheline …', 'tee'],
      ]),
      B.transformation('026_p_neg', 'Ütle eitavalt.', 'Sõber eksib. Ütle vastupidi ja kirjuta eitav lause.', [
        ['Ma söön hommikul putru.', 'Ma ei …', 'Ma ei söö hommikul putru.'], ['Grete joob õhtul kohvi.', 'Grete ei …', 'Grete ei joo õhtul kohvi.'],
        ['Mulle meeldib hapukapsas.', 'Mulle ei …', 'Mulle ei meeldi hapukapsas.'], ['Viktor sööb turul pirukat.', 'Viktor ei …', 'Viktor ei söö turul pirukat.'],
        ['Kadrile maitseb verivorst.', 'Kadrile ei …', 'Kadrile ei maitse verivorst.'], ['Malle ostab turult kala.', 'Malle ei …', 'Malle ei osta turult kala.'],
        ['Lastele meeldivad porgandid.', 'Lastele ei …', 'Lastele ei meeldi porgandid.'], ['Jaan joob tööl palju vett.', 'Jaan ei …', 'Jaan ei joo tööl palju vett.'],
      ]),
      B.cloze('026_p_cloze', 'Grete sõnum.', 'Grete jättis Sofiale sõnumi. Vali igasse lünka sobiv vorm.', 'Külmkapis on supp', [
        'Tere, Sofia! Ma lähen täna õhtul tööle. Koju tulen alles kell üksteist.',
        '',
        'Külmkapis on Malle {*supp|suppi|supis}. Palun söö! Supis ei ole liha, sest mina ei söö {*liha|lihad|lihal}.',
        '',
        'Laual on värske must {*leib|leiba|leiva}. Mulle meeldib see {*väga|palju|hästi}. See on Nõmme turult.',
        '',
        'Kas sa jood õhtul {*teed|tee|teega}? Kapis on uus pakk. Homme teen ma hommikuks putru. Kas sulle {*maitseb|maitsen|maitsta} puder?',
        '',
        'Pärast tööd ostan ma {*õunu|õunad|õuna} ja porgandeid. Malle tahab teha õunakooki. Mulle {*meeldivad|meeldib|meeldin} Malle koogid väga! Grete',
      ]),
      B.match('026_p_match', 'Millest see toit on?', 'Ühenda toit ja selle põhiline osa.', [
        ['kartulisalat', 'kartulid'], ['õunakook', 'õunad'], ['kalasupp', 'kala'], ['seenesupp', 'seened'],
        ['hapukapsas', 'kapsas'], ['piimapuder', 'piim'], ['juustuvõileib', 'juust'], ['porgandimahl', 'porgandid'],
      ]),
      tag(B.writing('026_p_link', 'Meie köögis.', 'Kirjuta 6–8 lauset Malle köögist. Ühenda mõtted sõnadega ja, aga, sest.', [6, 8], ['ja', 'aga', 'sest', 'ei söö'], 2), { task: 'W09' }),
      teach(tag(B.rolecards('026_p_cards', 'Eksaminurk: küsimuskaart „Toit”.', 'A küsib märksõnade järgi, B vastab. Siis vahetage kaardid.',
        'Sa küsid. Märksõnad: hommikusöök? lemmiktoit? mida ei söö? turg või pood? kohvik? Küsi iga märksõna kohta üks küsimus.',
        'Sa vastad täislausega ja lisad ühe detaili: kus, millal või miks. Siis küsid sina. Märksõnad: lõuna? jook? magus? kodus süüa? külaline?',
        ['Mida sa hommikul sööd?', 'Kas sa …?', 'Kus sa … ostad?'], ['Hommikul ma söön …', 'Mulle maitseb …, sest …', 'Ma ei söö …']),
      { harno: 'S2' }),
        'Üks-ühele: nagu Harno A2 rääkimise 2. osas. Õpetaja küsib viis küsimust, õpilane vastab ja lisab detaili; siis küsib õpilane õpetajalt teise kaardi järgi. Kokku 5–6 minutit, hinda nagu eksamil.'),
    ],
    transfer: [
      B.text('026_t_sit', 'Pühapäeva lõuna', 'Kadri kirjutab pere vestlusesse: „Pühapäeval kell kaks on meil pere lõuna! Sofia ja onu Viktor, tulge kindlasti. Mida te sööte ja joote? Mia ei söö kala ja Oskar ei tohi pähkleid süüa.” Laupäeval läheb Jaan poodi. Seal töötab tema vana tuttav Anna. Vaata pilti. Onu Viktor vastab Kadrile häälsõnumiga.'),
      tag(B.listening('026_t_viktor', 'Viktori häälsõnum.', 'Viktor jätab Kadrile häälsõnumi. Kuula kaks korda ja tee märkmed lünkadesse.', [
        'Viktor: Tere, Kadri! Siin onu Viktor. Aitäh kutse eest!',
        'Viktor: Pühapäeval tulen ma hea meelega. Ma tulen trammiga ja siis jalgsi.',
        'Viktor: Kana ma söön, see on hea. Ka küüslauk mulle maitseb.',
        'Viktor: Aga piima ma ei joo. Ma joon parem teed.',
        'Viktor: Ma toon turult kaks purki mett ja kümme muna.',
        'Viktor: Ja ma toon leiba. Nõmme turul on kõige parem must leib.',
        'Viktor: Mukile toon ma suure kondi!',
        'Viktor: Kas ma pean kaasa võtma ka midagi magusat? Helista mulle õhtul.',
        'Viktor: Kohtumiseni pühapäeval!',
      ], ['Viktor tuleb [trammiga] ja siis jalgsi.', 'Viktor sööb [kana].', 'Viktorile maitseb ka [küüslauk].', 'Viktor ei joo [piima].', 'Ta joob parem [teed].', 'Viktor toob kaks purki [mett].', 'Viktor toob ka kümme [muna].', 'Mukile toob Viktor suure [kondi].']), { task: 'L07' }),
      teach(tag(B.rolecards('026_t_roles', 'Kadri helistab.', 'A on Kadri, B on külaline. Rääkige telefonis pühapäeva lõunast.',
        'Sa oled Kadri. Helista külalisele. Küsi: mida ta sööb ja joob, mida ei söö, mis talle maitseb. Ütle, mis on laual.',
        'Sa oled külaline ja räägid enda eest. Vasta Kadrile ausalt: mida sa sööd ja jood, mida mitte. Küsi, mida sa võid kaasa tuua.',
        ['Kas sa sööd …?', 'Mis sulle maitseb?', 'Laual on …'], ['Ma söön …, aga ma ei söö …', 'Mulle maitseb …', 'Kas ma võin tuua …?']), { task: 'S04' }),
        'Üks-ühele: õpetaja on Kadri ja helistab, õpilane vastab enda nimel. Siis on õpilane Kadri ja küsib õpetajalt.'),
      teach(tag(B.ideaCard('026_t_menu', 'Pühapäeva menüü.', 'Te teete Kadriga koos lõuna kuuele inimesele. Leppige kokku, mis on laual.',
        'Külalised: Sofia ei söö mett, Viktor ei joo piima, Mia ei söö kala, Oskar ei tohi pähkleid süüa. Raha on 40 eurot.',
        ['supp', 'kala või kana', 'kartulid', 'salat', 'magustoit', 'joogid'], 'Mis on teie menüüs ja miks see sobib kõigile?', [90, 120]), { main: true }),
        'Üks-ühele: õpetaja on Kadri ja teeb vahel valeettepaneku („Teeme kalasuppi!”); õpilane põhjendab, miks see ei sobi, ja lõpus kordab menüü.'),
      tag(B.speaking('026_t_picture', 'Salvesta: pilt poest.', 'Vaata pilti ja salvesta kodus 30–60 sekundit: mida Jaan ja Anna poes teevad?', ['Kus Jaan ja Anna on?', 'Mida Anna korvi paneb?', 'Mida Jaan pühapäeva lõunaks vajab?', 'Mida sina poest kõige sagedamini ostad?'], [30, 60], ['Pildil on …', 'Anna paneb korvi …', 'Ma ostan tavaliselt …']), { task: 'S06' }),
      tag(B.letter('026_t_letter', 'Vastus Kadrile.', 'Vasta Kadrile 40–50 sõnaga: mida sa sööd ja jood, mida mitte, mida tood.', 'Tere, Kadri!', 'Kohtumiseni pühapäeval!', [40, 50]), { task: 'W08' }),
      B.rubric('026_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Menüü on kokku lepitud ja sobib kõigile külalistele.', 'Vormid on õiged: söön leiba, ei joo piima, mulle maitseb kala.', 'Telefonis küsib ja vastab õpilane toidu kohta täislausega.', 'Kirjas on vastused Kadri küsimustele (40–50 sõna).']),
      B.selfcheck('026_t_self', ['Ma räägin, mida ma söön ja joon.', 'Ma ütlen: söön leiba, aga mulle meeldib leib.', 'Ma küsin teistelt, mis neile maitseb.', 'Ma lepin kokku lõuna menüü.'], 'Lõuna on planeeritud'),
    ],
  },

  'a2-027': {
    title: 'Kui palju? Partitiiv',
    canDo: 'Ma loen retsepti ja poe pakkumist, ütlen koguseid osastavaga (kaks liitrit vett, kilo kartuleid) ja lepin kokku, mida ja kui palju toidupäevaks ostame.',
    discover: [
      B.review('027_d_review', [['Mis sulle maitseb ja mida sa ei söö?', 'a2-026'], ['Mis kell sa tavaliselt hommikust sööd?', 'a2-011'], 'Ütle õigesti: ma söön … (õunad), mulle meeldivad … (õunad).']),
      B.text('027_d_hook', 'Malle supitund', 'Pühapäeval küsib Malle: „Sofia, kas sa oskad suppi teha?” Sofia ei oska. Malle naerab: „Siis teeme täna koos minu köögiviljasuppi!” Aga külmkapis ei ole porgandeid ega kapsast. Sofia peab poodi minema.'),
      tag(B.reading('027_d_recipe', 'Malle retsept.', 'Malle kirjutas Sofiale retsepti. Vasta igale küsimusele 1–3 sõnaga.', 'Malle köögiviljasupp kuuele inimesele',
        'Vaja on kaks liitrit vett, kilo kartuleid ja kolm porgandit. Veel on vaja üks suur sibul ja pool kilo kapsast. Supi sisse läheb ka kaks lusikat võid. Lisaks on vaja natuke soola ja pipart. Lõpuks on vaja purk hapukoort ja natuke tilli. Supp on valmis umbes ühe tunniga. See on lihtne ja odav toit. Malle teeb seda suppi juba nelikümmend aastat!\n\nPane pott pliidile ja vala sinna vesi. Koori kartulid ja porgandid. Lõika köögiviljad väikesteks tükkideks. Kui vesi keeb, pane kartulid, porgandid ja sibul potti. Keeda kakskümmend minutit. Siis lisa kapsas ja keeda veel kümme minutit. Lõpuks pane potti või, sool ja pipar. Söö suppi hapukoore ja tilliga. Kõrvale sobib hästi must leib.\n\nMalle märkus Sofiale: Kartulid ja sibul on kapis. Palun osta poest porgandeid, kapsast, hapukoort ja tilli. Pood on bussipeatuse kõrval. Mine otse kuni ristmikuni ja siis vasakule. Ära osta suurt kapsast, pool kilo on küllalt! Raha on laual, köögi akna all.',
        [['Mitmele inimesele on supp?', 'kuuele|kuuele inimesele|6'], ['Kui palju vett on vaja?', 'kaks liitrit|2 liitrit'], ['Mitu porgandit on vaja?', 'kolm|3|kolm porgandit'], ['Mitu minutit keeb supp enne kapsast?', 'kakskümmend|20|kakskümmend minutit'], ['Millega suppi süüakse?', 'hapukoore ja tilliga|hapukoorega|tilliga'], ['Mida Sofia peab poest ostma?', 'porgandeid, kapsast, hapukoort ja tilli|porgandeid ja kapsast|porgandeid, kapsast, hapukoort, tilli'], ['Kus on raha?', 'laual|laual, köögi akna all|köögi akna all']]), { task: 'R15' }),
      tag(B.listening('027_d_kitchen', 'Malle köögis.', 'Malle ja Sofia keedavad suppi. Kuula kaks korda ja vasta 1–2 sõnaga.', [
        'Malle: Nii, Sofia. Kõigepealt vala potti kaks liitrit vett.',
        'Sofia: Kaks liitrit? See on palju vett!',
        'Malle: Supp on kuuele inimesele. Grete ja tema kaks sõpra tulevad ka.',
        'Sofia: Mitu kartulit ma koorin?',
        'Malle: Kümme suurt kartulit. See on umbes kilo.',
        'Sofia: Ja porgandeid?',
        'Malle: Kolm porgandit ja üks sibul. Lõika need väikesteks tükkideks.',
        'Sofia: Kas soola on vaja palju?',
        'Malle: Ei, ainult natuke soola. Üks väike lusikas.',
        'Sofia: Mmm, supp lõhnab hästi! Kas hapukoort paneme ka potti?',
        'Malle: Ei, mitte potti. Igaüks paneb hapukoore oma taldrikule.',
        'Sofia: Ja leiba ma lõikan kaksteist viilu. Kaks viilu igale inimesele!',
        'Malle: Väga hea! Sinust saab veel hea kokk, nagu su vend.',
        'Sofia: Jaan on kokk, mina olen ainult abiline. Aga supp on minu oma!',
      ], ['Malle valab potti kaks liitrit [vett].', 'Supp on [kuuele] inimesele.', 'Sofia koorib kümme suurt [kartulit].', 'Kümme kartulit on umbes [kilo].', 'Supi sisse läheb kolm [porgandit].', 'Soola on vaja ainult [natuke].', 'Igaüks paneb hapukoore oma [taldrikule].', 'Sofia lõikab kaksteist viilu [leiba].']), { task: 'L03' }),
      B.notice('027_d_notice', 'Märka: kui palju? → osastav', [
        '**kaks** liitrit vett, **kolm** porgandi**t**, **kümme** kartulit (arv 2, 3 … + ainsuse osastav)',
        '**üks** sibul, **üks** liiter (üks + nimetav)',
        'liiter **piima**, pakk **võid**, purk **hapukoort** (vedelik või aine: ainsuse osastav)',
        'kilo **kartuleid**, kilo **õunu**, pool kilo **porgandeid** (tükid: mitmuse osastav)',
        '**palju** vett, **vähe** soola, **natuke** tilli',
      ], 'full'),
      B.categorize('027_d_sort', 'Leia reegel.', 'Kuidas me ütleme? Sorteeri kolme rühma.', [
        ['arv + ainsuse osastav', ['kolm porgandit', 'kaks muna', 'kümme kartulit', 'viis tomatit', 'neli õuna']],
        ['mõõt + ainsuse osastav', ['liiter piima', 'pakk võid', 'purk hapukoort', 'natuke soola', 'klaas vett']],
        ['mõõt + mitmuse osastav', ['kilo kartuleid', 'pool kilo õunu', 'kilo porgandeid', 'palju marju', 'kilo tomateid']],
      ], 'full', 'g_notice'),
      B.choice('027_d_choice', 'Vali õige sõna.', 'Vali lünka sobiv sõna.', [
        ['Supi jaoks on vaja kaks … vett.', 'liitrit', 'kilo', 'tükki'],
        ['Sofia ostab poest pool … kapsast.', 'kilo', 'liitrit', 'pudelit'],
        ['Hommikul joon ma tassi …', 'kohvi', 'kohv', 'kohvid'],
        ['Pannkookide jaoks on vaja kolm …', 'muna', 'munad', 'mune'],
        ['Palun üks pakk …', 'võid', 'või', 'võisid'],
        ['Turul ostab Jaan kilo …', 'õunu', 'õun', 'õuna'],
        ['Supi sisse pane natuke …', 'soola', 'sool', 'soolad'],
        ['Laual on üks suur …', 'sibul', 'sibulat', 'sibulaid'],
      ], 'full', 'g_vocab'),
      B.vocab('027_d_vocab', 'Tunni sõnad.', ['kilo — килограмм', 'liiter — литр', 'pool — половина', 'pakk — пачка', 'pudel — бутылка', 'tükk — кусок / штука', 'lusikas — ложка', 'natuke — немного', 'tass — чашка', 'pott — кастрюля']),
      teach(B.speaking('027_d_say', 'Minu lemmiktoit.', 'Räägi paarilisele oma lemmiktoidust. Paariline küsib kogused.', ['Mis toitu sa oskad teha?', 'Mida on selle jaoks vaja?', 'Kui palju on vaja: mitu tükki, mitu kilo?', 'Kui kaua see aega võtab?', 'Kes sinu peres kõige paremini süüa teeb?'], [60, 120], ['Vaja on kaks …', 'kilo …, liiter …', 'natuke …']),
        'Üks-ühele: õpilane räägib õpetajale oma lemmiktoidust, õpetaja küsib „Mitu? Kui palju?”. Siis räägib õpetaja ja õpilane küsib.'),
      teach(tag(B.speaking('027_d_retell', 'Malle supitund kaks korda.', 'Jutusta Malle supitunnist kaks korda. Teine kord räägi kiiremini ja ilma paberita.', ['Mida on supi jaoks vaja?', 'Mida Sofia poest ostab?', 'Mida Sofia köögis teeb?', 'Millega nad suppi söövad?', 'Kes tulevad suppi sööma?'], [60, 120], ['Supi jaoks on vaja …', 'Kõigepealt …, siis …', 'Lõpuks …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda; esimene kord 2 minutit märksõnadega, teine kord 1,5 minutit ilma paberita. Õpetaja ei paranda.'),
    ],
    practice: [
      B.reading('027_p_flyer', 'Poe pakkumised.', 'Sofia loeb bussipeatuses poe reklaami. Loe ja vasta lühidalt.', 'Pood „Pihlakas”: nädala pakkumised',
        'Pood „Pihlakas” on bussipeatuse kõrval, apteegi vastas. Oleme avatud iga päev kell 8–22.\n\nSel nädalal on meil head hinnad! Eesti kartulid: kilo maksab 0,79 eurot. Porgandid: kilo maksab 0,99 eurot. Värske kapsas: kilo maksab 0,69 eurot. Piim: liiter maksab 1,09 eurot. Hapukoor: purk maksab 1,29 eurot. Või: pakk maksab 2,49 eurot. Munad: kümme muna maksavad 2,90 eurot. Must leib: üks päts maksab 1,59 eurot.\n\nKui ostad kaks pakki võid, saad kolmanda tasuta. Kliendikaardiga on kõik puuviljad kümme protsenti odavamad. Pühapäeval kell 10–12 saab poes proovida uut juustu. Pakkumised kehtivad esmaspäevast pühapäevani.',
        [['Kus pood asub?', 'bussipeatuse kõrval|bussipeatuse kõrval, apteegi vastas|apteegi vastas'], ['Kui palju maksab kilo porgandeid?', '0,99 eurot|0,99'], ['Kui palju maksab purk hapukoort?', '1,29 eurot|1,29'], ['Mitu pakki võid peab ostma, et üks tasuta saada?', 'kaks|kaks pakki|2'], ['Mis on kliendikaardiga odavam?', 'puuviljad|kõik puuviljad'], ['Millal saab proovida uut juustu?', 'pühapäeval kell 10–12|pühapäeval']]),
      B.formtext('027_p_form', 'Sofia sõnum Jaanile.', 'Sofia kirjutab vennale. Pane sulgudes sõna kogusega sobivasse vormi.', 'Minu esimene supp', [
        'Tere, Jaan! Täna teen ma Mallega oma esimest suppi!',
        '',
        'Poest on vaja kolm [porgandit] (porgand), pool kilo [kapsast] (kapsas) ja purk [hapukoort] (hapukoor). Kartuleid on kodus palju. Malle ütleb, et supp vajab kümme [kartulit] (kartul).',
        '',
        'Vett läheb potti kaks [liitrit] (liiter). Soola panen ainult natuke, sest Malle ei söö palju [soola] (sool).',
        '',
        'Pärast sööme köögis koos. Mina söön kindlasti kaks [taldrikut] (taldrik) suppi! Kas sa tuled homme? Suppi on veel neli [portsjonit] (portsjon). Sofia',
      ]),
      B.dictation('027_p_dict', 'Malle helistab.', 'Malle ütleb telefonis ostunimekirja. Kuula ja kirjuta laused.', [
        'Osta palun kilo porgandeid ja pool kilo kapsast.', 'Mul on vaja ka purki hapukoort.', 'Leiba ära osta, meil on veel pool pätsi.', 'Võta kümme muna ja pakk võid.', 'Piima on vaja kaks liitrit.', 'Ja palun too mulle natuke tilli.', 'Raha on köögis laual, akna all.',
      ], 7),
      tag(B.adsmatch('027_p_signs', 'Eksaminurk: sildid ja pakendid.', 'Loe silte ja pakendeid. Milline tekst aitab igas olukorras? Kirjuta täht.', [
        ['A. Piimapakk', 'Piim 2,5 %, üks liiter. Eesti talu piim. Hoia külmkapis. Kui pakk on lahti, joo piim ära kolme päevaga.'],
        ['B. Silt puuviljade juures', 'Puu- ja köögiviljad kaalu ise! Pane kott kaalule ja vajuta õiget numbrit. Kleebi hinnasilt kotile. Kui kaal ei tööta, küsi abi müüjalt.'],
        ['C. Hapukoore purk', 'Hapukoor 20 %, 400 grammi. Toode on tehtud Eesti piimast. Hoia külmkapis. See ei sobi inimesele, kellel on piimaallergia.'],
        ['D. Silt kassa kohal', 'Kiirkassa: kuni kümme toodet. Siin saab maksta ainult kaardiga. Kui maksad sularahas, mine teise kassasse. Teised kassad on avatud kella kaheksast kümneni.'],
        ['E. Silt kohviku uksel', 'Täna on päevasupp kahjuks otsas. Pirukad, kook ja kohv on olemas. Oleme avatud kella neljani. Homme on supp jälle olemas.'],
        ['F. Küpsiste pakk', 'Kaeraküpsised, 200 grammi. Küpsetatud Tartus. Võib sisaldada pähkleid ja mett. Hoia kuivas kohas. Parim enne 30. novembrit. Pakis on kakskümmend küpsist.'],
        ['G. Silt leiva riiulil', 'Eilne leib on poole hinnaga. Värske leib tuleb riiulile iga päev kell kaheksa. Saia on ka poole hinnaga.'],
      ], [
        ['Sofia tahab maksta sularahas. Mis silt ütleb, kuhu ta ei lähe?', 'D'],
        ['Oskar ei tohi pähkleid süüa. Mida peab Kadri hoolega lugema?', 'F'],
        ['Tom tahab hapukoort, aga tal on piimaallergia.', 'C'],
        ['Malle tahab osta odavat leiba ja värske leib ei ole tähtis.', 'G'],
        ['Jaan avas piima esmaspäeval. Kas ta võib seda neljapäeval juua?', 'A'],
        ['Sofia ostab õunu ja ei tea, kust saada hinnasilti.', 'B'],
        ['Grete tahab kell kolm kohvikus suppi süüa.', 'E'],
        ['Viktoril on korvis ainult leib ja piim ning tal on kiire.', 'D'],
      ]), { harno: 'R3' }),
      B.match('027_p_match', 'Poes.', 'Ühenda müüja küsimus ja ostja vastus.', [
        ['Mida te soovite?', 'Kilo kartuleid, palun.'], ['Kas veel midagi?', 'Ei, aitäh, see on kõik.'], ['Kas kapsast on pool kilo?', 'Jah, täpselt pool kilo.'], ['Kas teil on värsket tilli?', 'Kahjuks ei ole, till on otsas.'],
        ['Kas maksate kaardiga?', 'Ei, sularahas.'], ['Kas te soovite kotti?', 'Jah, palun üks kott.'], ['Kus on munad?', 'Seal, piima kõrval.'], ['Mitu muna teile?', 'Kümme tükki, palun.'],
      ], 'full', 'g_vocab'),
      B.errorfix('027_p_fix', 'Koguste vead.', 'Sofia ostunimekirjas on vead. Paranda kogus ja kirjuta lause õigesti.', [
        ['Palun kaks liitrid piima.', 'Palun kaks liitrit piima.'], ['Mul on vaja kilo kartulid.', 'Mul on vaja kilo kartuleid.'],
        ['Supi sisse läheb kolm porgandid.', 'Supi sisse läheb kolm porgandit.'], ['Palun üks pakk või ja leib.', 'Palun üks pakk võid ja leib.'],
        ['Pane potti natuke sool.', 'Pane potti natuke soola.'], ['Ma joon iga päev palju vesi.', 'Ma joon iga päev palju vett.'],
        ['Jaan ostab turult viis kilo õunad.', 'Jaan ostab turult viis kilo õunu.'], ['Laual on kaks pudel mahla.', 'Laual on kaks pudelit mahla.'],
      ]),
      teach(tag(B.speaking('027_p_opinion', 'Turg või pood?', 'Ütle järjest kolmele inimesele oma arvamus: kus on parem toitu osta?', ['Kus sa tavaliselt toitu ostad: turul, poes või internetis?', 'Mis on turul hea? Mis ei ole hea?', 'Kas poes on odavam? Miks?', 'Mida sa ostad alati poest ja mida turult?', 'Kust sa ostad leiba ja puuvilju?'], [60, 120], ['Mina ostan …, sest …', 'Turul on hea, et …', 'Poes on …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane ütleb oma arvamuse õpetajale kolm korda, iga kord natuke kiiremini; õpetaja on vahel teisel arvamusel („Turg on kallis!”) ja õpilane põhjendab.'),
    ],
    transfer: [
      B.text('027_t_sit', 'Keelekooli toidupäev', 'Järgmisel reedel on Keelekoolis Sõna toidupäev. Iga õpilane toob ühe toidu oma maalt ja retsepti eesti keeles. Toitu on vaja kümnele inimesele, aga raha on ainult 30 eurot. Pärast tundi läheb Sofia kohvikusse Pann ja küsib Jaanilt nõu: kui palju on vaja? Vaata pilti.'),
      B.profiles('027_t_cards', 'Neli toitu.', 'Loe õpilaste toidukaarte. Kirjuta lünka, mida ja kui palju on vaja.', [
        ['Lucía: Hispaania tortilla', ['kümnele inimesele', 'kilo kartuleid', 'kümme muna', 'kaks sibulat', 'Lucía ei söö liha', 'hind umbes 8 eurot'], ['Tortilla jaoks ostab Lucía kilo [kartuleid].', 'Kodus on kaheksa muna, Lucía ostab veel [kaks|2] muna.', 'Tortillas ei ole liha, sest Lucía on [taimetoitlane].']],
        ['Tom: Iiri leib', ['kaks pätsi', 'pool kilo jahu ühe pätsi jaoks', 'kaks klaasi vett', 'natuke soola', 'Tomil on piimaallergia', 'hind umbes 4 eurot'], ['Kahe pätsi jaoks on vaja üks [kilo] jahu.', 'Tom ei pane leiva sisse [piima], sest tal on allergia.', 'Tomi leib maksab umbes [neli|4] eurot.']],
        ['Dmitri: pelmeenid', ['sada tükki', 'teeb tema naine', 'kilo hakkliha', 'kilo jahu', 'purk hapukoort', 'hind umbes 12 eurot'], ['Iga inimene saab [kümme|10] pelmeeni.', 'Pelmeenide kõrvale on vaja [hapukoort].', 'Lucía ei söö pelmeene, sest neis on [liha].']],
        ['Sofia: Malle köögiviljasupp', ['kaks potti', 'neli liitrit vett', 'kaks kilo kartuleid', 'kuus porgandit', 'üks kapsas', 'hind umbes 9 eurot'], ['Kahe poti jaoks on vaja [neli|4] liitrit vett.', 'Supi sisse läheb kuus [porgandit].', 'Kõige kallim toit on Dmitri [pelmeenid].']],
      ]),
      tag(B.listening('027_t_maret', 'Maret räägib toidupäevast.', 'Kuula Mareti ja õpilaste juttu kaks korda. Kirjuta, mida igaüks tegema peab.', [
        'Maret: Head õpilased! Reedel on meie toidupäev.',
        'Maret: Me alustame kell kaksteist ja sööme koos meie klassiruumis.',
        'Maret: Meid on kümme inimest. Iga toitu on vaja kümnele.',
        'Lucía: Mina teen Hispaania tortillat. Selleks on vaja kümme muna ja kilo kartuleid.',
        'Tom: Mina toon Iiri leiba. Ma küpsetan kaks pätsi.',
        'Dmitri: Minu naine teeb pelmeene. Neid tuleb sada tükki!',
        'Maret: Väga hea! Ene toob kohvi ja teed.',
        'Maret: Sofia, mida sina teed?',
        'Sofia: Mina teen Malle köögiviljasuppi. See supp on nüüd ka minu toit!',
        'Maret: Suurepärane! Palun tooge kõik ka retsept paberil.',
      ], ['Toit peab valmis olema enne kella [kaksteist|12].', 'Iga toitu tuleb teha [kümnele|10] inimesele.', 'Lucía peab ostma kümme [muna].', 'Tom peab küpsetama kaks [pätsi].', 'Kohvi ja teed ei osta õpilased, sest need toob [Ene].', 'Sofia teeb Malle [köögiviljasuppi|suppi].', 'Retsepti peab igaüks tooma [paberil].']), { task: 'L06', level: 3 }),
      teach(tag(B.ideaCard('027_t_choose', 'Valige toidupäeva menüü.', 'Raha on 30 eurot. Valige kolm toitu ja leppige kokku, kes mida ostab.',
        'Toidupäeval on kümme inimest. Neli toitu maksavad kokku 33 eurot, aga raha on ainult 30. Lucía ei söö liha, Tomil on piimaallergia.',
        ['tortilla', 'Iiri leib', 'pelmeenid', 'köögiviljasupp', 'kes ostab?', 'kui palju?'], 'Mis kolm toitu te valite, kes mida ostab ja miks?', [90, 120]), { task: 'S12', main: true }),
        'Üks-ühele: õpetaja on klassikaaslane ja tahab kõiki nelja toitu; õpilane arvutab, põhjendab ja valib kolm. Lõpus kordab õpilane, kes mida ja kui palju ostab.'),
      B.examWriting('027_t_note', 'Sõnum grupile.', 'Kirjuta grupi vestlusesse 40–60 sõna: mida ja kui palju sa tood.', 'teade', {
        situation: 'Reedel on keelekoolis toidupäev kümnele inimesele.',
        points: ['Mis toidu sa tood?', 'Mida ja kui palju sa poest ostad?', 'Kui palju see umbes maksab?', 'Mida sa küsid teistelt?'],
        words: [40, 60], opening: 'Tere, kõik!',
      }),
      tag(B.speaking('027_t_record', 'Salvesta: minu maa toit.', 'Salvesta kodus 30–60 sekundit: tutvusta oma maa toitu ja ütle kogused.', ['Mis toit see on ja kust see pärit on?', 'Mida on vaja kümnele inimesele?', 'Kuidas sa seda teed?', 'Millal sinu pere seda sööb?', 'Miks see toit sulle meeldib?'], [30, 60], ['Minu toit on …', 'Vaja on kilo … ja kaks …', 'Kõigepealt …, siis …']), { task: 'S15' }),
      B.rubric('027_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Menüü on valitud ja maksab kuni 30 eurot.', 'Kogused on õiges vormis: kaks liitrit vett, kilo kartuleid, kolm muna.', 'Sõnumis on kõik neli punkti (40–60 sõna).', 'Salvestus on arusaadav ja kestab 30–60 sekundit.']),
      B.selfcheck('027_t_self', ['Ma loen retsepti ja poe pakkumist.', 'Ma ütlen koguseid: liiter piima, kilo õunu.', 'Ma lepin kokku, kes mida ostab.', 'Ma kirjutan grupile sõnumi.'], 'Toidupäev on planeeritud'),
    ],
  },

  'a2-028': {
    title: 'Kohvikus',
    canDo: 'Ma loen kohviku menüüd, tellin kohvikus endale ja sõbrale ning kirjutan kohviku kodulehele 70–90-sõnalise arvustuse.',
    discover: [
      B.review('028_d_review', [['Mida on vaja Malle köögiviljasupi jaoks?', 'a2-027'], ['Mis kellast mis kellani on sinu lemmikkohvik lahti?', 'a2-012'], 'Ütle kogusega: vesi (2 l), kartulid (1 kg), munad (10).']),
      B.text('028_d_hook', 'Reede pärast tundi', 'Reedel pärast tundi lähevad Sofia, Lucía, Dmitri ja Tom kohvikusse Pann. Kohvik ei ole kaugel: viis minutit jalgsi, otse ja siis paremale. Köögis töötab Jaan, leti taga on barista Siim. Kohviku omanik Ants Raud teeb kohvikule uue kodulehe. Ta palub Mareti õpilastel kirjutada lühikese arvustuse. Parima arvustuse autor saab tasuta lõuna!'),
      B.dialogue('028_d_order', 'Leti juures.', 'Lucía tellib. Loe vestlust ja kirjuta lünka sobiv sõna.', 'Siim', 'Lucía', [
        ['A', 'Tere! Mida te [soovite]?'],
        ['B', 'Tere! Palun mulle üks suur [tee].'],
        ['A', 'Kas suhkrut ka?'],
        ['B', 'Ei, aitäh. Kas teil on ka [taimetoitu]? Ma ei söö liha.'],
        ['A', 'Jah, meil on seenesupp ja juustupirukas.'],
        ['B', 'Mis selles [supis] on?'],
        ['A', 'Seened, kartulid, sibul ja natuke koort.'],
        ['B', 'Hästi, siis ma [võtan|soovin] seenesuppi.'],
        ['A', 'Kas magustoitu ka? Täna on väga hea õunakook.'],
        ['B', 'Ei, aitäh. Kui palju see kokku [maksab]?'],
        ['A', 'Kokku on kuus eurot kolmkümmend senti. Kas maksate [kaardiga] või sularahas?'],
        ['B', 'Kaardiga, palun. Kas leib on supi juurde tasuta?'],
        ['A', 'Jah, leib on tasuta. Kas soovite musta või valget leiba?'],
        ['B', 'Musta, palun. Mulle meeldib eesti must leib.'],
        ['A', 'Hea valik! Kuhu te istute?'],
        ['B', 'Akna alla. Mu sõbrad tulevad kohe.'],
        ['A', 'Palun. Supp tuleb kohe. Head isu!'],
      ], 'g_read'),
      tag(B.reading('028_d_menu', 'Kohviku Pann menüü.', 'Loe tahvlit kohviku seinal ja vasta lühidalt.', 'Kohvik Pann',
        'Kohvik Pann on avatud iga päev kell 8–16. Kohvik asub keelekooli lähedal, raamatukogu vastas.\n\nHommikusöök on kell 8–11. Kaerapuder moosiga maksab 3,50 €. Omlett juustuga maksab 4,90 €.\n\nLõuna on kell 11–16. Täna on päevasupp seenesupp, see maksab 4,50 €. Kanasupp maksab 5,00 €. Kala kartulitega maksab 8,90 €. Seapraad kapsaga maksab 8,50 €. Taimetoitlastele on juustupirukas salatiga, 6,00 €. Supi juurde on leib tasuta.\n\nMagustoiduks on õunakook vahukoorega, 3,20 €. Pannkoogid moosiga maksavad 3,50 €.\n\nJoogid: kohv maksab 2,20 €, tee 1,80 €, kakao 2,50 € ja mahl 2,00 €. Vesi on tasuta.\n\nLastele on kõik toidud poole hinnaga. Kas teil on allergia? Küsige toidu koostist meie teenindajalt! Meie kokk on Jaan Mets. Laupäeval ja pühapäeval on meil pikk hommikusöök. Kohvikus on tasuta wifi ja väike lastenurk. Suvel on laudu ka õues, maja ees. Grupid võivad laua broneerida telefonil 5512 3344. Head isu!',
        [['Mis kell saab hommikusööki?', 'kell 8–11|8–11|kella kaheksast üheteistkümneni'], ['Mis on täna päevasupp?', 'seenesupp'], ['Mis toit on taimetoitlastele?', 'juustupirukas salatiga|juustupirukas'], ['Mis on supi juurde tasuta?', 'leib'], ['Kui palju maksab tee?', '1,80 €|1,80 eurot|1,80'], ['Mis jook on tasuta?', 'vesi'], ['Kellelt saab küsida toidu koostist?', 'teenindajalt']]), { task: 'R07' }),
      B.examListen('028_d_listen', 'Mida poisid tellivad?', 'Dmitri ja Tom tellivad. Kuula kaks korda ja ühenda lause algus ja lõpp.', 'match', [
        'Siim: Tere, poisid! Mida teile?',
        'Dmitri: Mulle palun kala kartulitega. Ma armastan kala!',
        'Siim: Kala on kahjuks otsas. Kas soovite seapraadi?',
        'Dmitri: Ei, sealiha mulle ei meeldi. Siis kanasuppi, palun.',
        'Tom: Mina soovin seapraadi kapsaga. Ja suure klaasi vett.',
        'Siim: Kas magustoitu soovite?',
        'Tom: Jah, pannkoogid moosiga. Aga palun ilma vahukooreta. Mul on piimaallergia.',
        'Dmitri: Mulle ei ole magustoitu vaja. Palun tass musta kohvi.',
        'Siim: Hästi. Jaan teeb toidu kümne minutiga valmis.',
        'Dmitri: Kas leib on supi juurde tasuta?',
        'Siim: Jah, leib on tasuta. Võtke nii palju, kui soovite.',
        'Tom: Aitäh! Kas me võime istuda akna all?',
        'Siim: Muidugi. Ma toon toidu teie lauale.',
        'Dmitri: Tom, kas sa tõesti ei joo piima?',
        'Tom: Ei. Ma joon kohvi ilma piimata ja teed sidruniga.',
      ], [
        ['Dmitri tahab alguses', 'kala kartulitega'], ['Kala on täna', 'kahjuks otsas'], ['Lõpuks tellib Dmitri', 'kanasuppi'], ['Tom tellib praeks', 'seapraadi kapsaga'],
        ['Joogiks võtab Tom', 'suure klaasi vett'], ['Tomi pannkoogid on', 'ilma vahukooreta'], ['Dmitri joob', 'tassi musta kohvi'], ['Poisid istuvad', 'akna all'],
      ], 'g_read'),
      B.notice('028_d_notice', 'Märka: kuidas tellida?', [
        '**Ma soovin** suppi / kohvi / taimetoitu. (soovin + osastav)',
        '**Palun mulle üks** kohv / tee / supp. (üks + nimetav)',
        '**Kas teil on** taimetoitu? **Mis** selles supis **on**?',
        'Mulle **ei meeldi** sealiha. Kala on **otsas**. Palun **ilma** vahukooreta.',
        'Teenindaja: **Mida te soovite? Kas veel midagi? Head isu!**',
      ], 'full'),
      B.categorize('028_d_sort', 'Kes seda ütleb?', 'Kes ütleb kohvikus need laused? Sorteeri kahte rühma.', [
        ['klient', ['Ma soovin seenesuppi.', 'Mis selles supis on?', 'Arve, palun!', 'Palun tee ilma suhkruta.', 'Kas leib on tasuta?', 'Palun mulle üks kohv.', 'Kas ma saan maksta sularahas?']],
        ['teenindaja', ['Mida te soovite?', 'Kas veel midagi?', 'Kahjuks on kala otsas.', 'Kas maksate kaardiga?', 'Head isu!', 'Supp tuleb kohe.', 'Kus te istute?']],
      ], 'full', 'g_vocab'),
      tag(B.vocab('028_d_vocab', 'Tunni sõnad.', ['menüü — меню', 'tellima — заказывать', 'soovima — желать', 'magustoit — десерт', 'taimetoitlane — вегетарианец', 'hommikusöök — завтрак', 'tasuta — бесплатно', 'otsas — закончился', 'arve — счёт', 'kaardiga — картой']), { topic: ['menüü', 'taimetoitlane'] }),
      B.examWriting('028_d_form', 'Panni külaliste küsitlus.', 'Ants Raud küsib külalistelt. Vasta igale küsimusele lühidalt.', 'kusimustik', {
        situation: 'Kohvik Pann teeb uue kodulehe ja küsib külalistelt nende soove.',
        questions: ['Kui tihti te kohvikus käite?', 'Mis kell te tavaliselt kohvikusse tulete?', 'Kellega te kohvikus käite?', 'Mida te kohvikus tavaliselt tellite?', 'Kas te sööte liha? Kui ei, siis miks?', 'Mis jook teile kõige rohkem maitseb?', 'Kui palju te lõuna eest tavaliselt maksate?', 'Mis on kohvikus kõige tähtsam? Miks?', 'Mida te tahate Panni menüüsse veel?', 'Kas te soovitate kohvikut oma sõpradele?'],
      }),
      teach(tag(B.speaking('028_d_say', 'Kolm kohvikut.', 'Küsi kolmelt inimeselt samad küsimused. Kelle lemmikkohvik on kõige lähemal?', ['Kas sa käid tihti kohvikus? Kellega?', 'Mida sa kohvikus tavaliselt tellid?', 'Mida sa tellid Panni menüüst? Miks?', 'Mis sulle kohvikus ei meeldi?', 'Mis on sinu lemmikkohvik ja kus see asub?'], [60, 120], ['Ma käin kohvikus …', 'Tavaliselt ma tellin …', 'Mulle ei meeldi …']), { fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Lucía, Dmitri, Tom). Lõpus ütleb õpilane, kelle kohvik on kõige lähemal.'),
    ],
    practice: [
      tag(B.examListen('028_p_calls', 'Kolm kõnet.', 'Siim võtab vastu kolm kõnet. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Siim: Kohvik Pann, tere!',
        'Heino: Tere! Kas ma saan tellida lõunat kaasa?',
        'Siim: Muidugi. Mida te soovite?',
        'Heino: Kaks kanasuppi ja üks seapraad. Ma tulen kell üks.',
        'Siim: Kohvik Pann, tere!',
        'Merike: Tere! Kas teil on täna taimetoitu?',
        'Siim: Jah, juustupirukas salatiga.',
        'Merike: Palun kolm pirukat. Aga salat ilma sibulata, palun!',
        'Siim: Kohvik Pann, kuulan!',
        'Malle: Tere, siin Malle Pärn. Kas Jaan on köögis?',
        'Siim: Jah, aga ta on praegu väga hõivatud.',
        'Malle: Palun öelge talle: Sofia teeb täna ise suppi!',
        'Siim: Väga tore! Ma ütlen talle kohe.',
        'Malle: Aitäh! Ja palun öelge, et ta tuleb õhtul sööma.',
      ], [
        ['Mida Heino tahab?', 'lõunat kaasa', 'lauda kohvikus', 'kohvi ja kooki'],
        ['Mitu kanasuppi Heino tellib?', 'kaks', 'ühe', 'kolm'],
        ['Mis kell Heino kohvikusse tuleb?', 'kell üks', 'kell kaks', 'kell kaksteist'],
        ['Mida Merike kõigepealt küsib?', 'kas on taimetoitu', 'kas on kala', 'kas laud on vaba'],
        ['Mitu pirukat Merike tellib?', 'kolm', 'kaks', 'neli'],
        ['Mida Merike salatis ei taha?', 'sibulat', 'juustu', 'tomatit'],
        ['Kellega tahab Malle rääkida?', 'Jaaniga', 'Siimuga', 'Sofiaga'],
        ['Mida teeb Sofia täna ise?', 'suppi', 'kooki', 'salatit'],
      ]), { task: 'L01' }),
      B.truefalse('028_p_tf', 'Õige või vale?', 'Mõtle kolmele kõnele uuesti. Kas lause on õige või vale?', [
        ['Heino tahab süüa kohvikus laua ääres.', false], ['Heino tellib kaks kanasuppi ja seapraadi.', true], ['Merike tellib kolm pirukat.', true], ['Merike tahab salatit sibulaga.', false],
        ['Malle tahab Jaaniga rääkida.', true], ['Jaan ei ole täna tööl.', false], ['Sofia teeb täna ise suppi.', true], ['Malle kutsub Jaani õhtul sööma.', true],
      ], 'full'),
      B.wordorder('028_p_order', 'Pane lause kokku.', 'Pane kohviku laused kokku. Alusta suure tähega sõnast.', [
        'Palun mulle üks suur tee ilma suhkruta.', 'Kas teil on täna midagi taimetoitlasele?', 'Mis selles seenesupis sees on?', 'Ma soovin kanasuppi ja klaasi vett.',
        'Mulle ei meeldi sealiha ega kala.', 'Kas ma saan siin kaardiga maksta?', 'Kahjuks on õunakook täna otsas.', 'Lucía ja Sofia istuvad akna all.',
      ]),
      B.translation('028_p_tr', 'Tõlgi eesti keelde.', 'Kuidas öelda seda kohvikus eesti keeles? Tõlgi lause.', [
        'Что в этом супе?', 'У вас есть что-нибудь вегетарианское?', 'Я хочу куриный суп и стакан воды.', 'Рыба сегодня закончилась.',
        'Мне не нравится свинина.', 'Пожалуйста, без сливок: у меня аллергия.', 'Можно заплатить картой?', 'Мне, пожалуйста, большой чай без сахара.',
      ], 'full'),
      B.formtext('028_p_form', 'Lucía kirjutab mehele.', 'Lucía kirjutab Mardile. Pane sulgudes sõna lausesse sobivas vormis.', 'Reede kohvikus Pann', [
        'Tere, Mart! Ma olen praegu Sofia, Tomi ja Dmitriga kohvikus Pann.',
        '',
        'Mina soovin [seenesuppi] (seenesupp) ja suurt [teed] (tee). Liha ma ju ei [söö] (sööma).',
        '',
        'Dmitri tahab [kala] (kala), aga see on otsas. Talle ei meeldi [sealiha] (sealiha), seepärast tellib ta kanasuppi.',
        '',
        'Tomil on allergia. Ta sööb pannkooke ilma [vahukooreta] (vahukoor). Jaan toob meile tasuta neli [pirukat] (pirukas)!',
        '',
        'Kõik maksavad [kaardiga] (kaart). Ma tulen koju kell neli. Kallistan! Lucía',
      ]),
      tag(B.examWriting('028_p_invite', 'Eksaminurk: kutse Katile.', 'Kutsu Kati laupäeval kohvikusse Pann. Kirjuta 40–60 sõna.', 'kutse', {
        situation: 'Sinu sõbranna Kati tuleb laupäeval Tallinna. Ta on taimetoitlane ja ei joo kohvi.',
        points: ['Kuhu ja mis kell te lähete?', 'Kuidas kohvikusse saab?', 'Mida seal süüa ja juua saab?', 'Mida te pärast teete?'],
        words: [40, 60], opening: 'Tere, Kati!', closing: 'Kallistan!',
      }), { harno: 'W2a' }),
      teach(tag(B.speaking('028_p_explain', 'Seleta Katile menüüd.', 'Seleta Katile lihtsate sõnadega Panni menüüd. Räägi kaks korda, teine kord kiiremini.', ['Mis on hommikusöögiks?', 'Mis on täna päevasupp?', 'Mis toit sobib taimetoitlasele?', 'Mis on magustoiduks?', 'Mis jook on tasuta?'], [60, 120], ['Siin on …', 'Sulle sobib …, sest …', 'See maksab …']), { task: 'S13', fluency: true }),
        'Üks-ühele: õpetaja on Kati, kes oskab natuke eesti keelt, ja küsib „Mis see on?”. Õpilane seletab menüüd kaks korda, teine kord kiiremini.'),
    ],
    transfer: [
      B.text('028_t_sit', 'Kati on külas', 'Laupäeval on Sofia sõbranna Kati Tallinnas. Kati on taimetoitlane ja ei joo kohvi. Sofia viib ta kohvikusse Pann. Laupäeval on kohvikus palju inimesi ja Jaan võtab ise tellimusi vastu. Vaata pilti: Jaani tuttav Anna tellib ka! Pärast kirjutab Sofia Panni kodulehele arvustuse, nagu Ants Raud palus.'),
      B.insertion('028_t_guest', 'Kodulehe arvustus.', 'Loe Panni kodulehelt Markuse arvustust. Pane igasse lünka sobiv lause.', 'Minu laupäeva hommik', [
        'Igal laupäeval käin ma kohvikus Pann hommikust söömas. [[Kohvik asub keelekooli lähedal, raamatukogu vastas.]] Nädalavahetusel on seal pikk hommikusöök kell 9–13.',
        '',
        'Mina võtan alati hommikusöögi taldriku. [[Taldrikul on kaks muna, peekon, juust, leib ja salat.]] Minu naine on taimetoitlane. Tema võtab omleti köögiviljadega ja hummusega.',
        '',
        'Kohv on hea ja kuum, mahl on värske. [[Lastele on väike taldrik ja lastenurgas on raamatud.]] Igal laupäeval kell 11 teevad lapsed koos kokk Jaaniga pannkooke. Meie poeg ootab seda terve nädala!',
        '',
        'Üks probleem on ka. [[Laupäeval on kohvikus väga palju inimesi.]] Seepärast helistan ma alati enne ja broneerin laua. [[Kohviku telefon on 5512 3344.]]',
        '',
        'Hinnad on normaalsed: kahe inimese hommikusöök maksab umbes 25 eurot. Teenindajad on sõbralikud ja kiired. Kui toit on otsas, pakuvad nad kohe midagi muud. [[Mina soovitan Panni kõigile, kes armastavad head hommikusööki.]]',
        '',
        'Markus',
      ], ['Supp maksab neli eurot viiskümmend senti.', 'Esmaspäeval on kohvik kinni.']),
      teach(B.ideaCard('028_t_order', 'Mida me Katiga tellime?', 'Te olete Katiga Pannis. Leppige kokku, mida mõlemale tellida.',
        'Raha on 25 eurot. Kati on taimetoitlane ja ei joo kohvi. Hummus on täna otsas. Hommikusöögi taldrik 9,50 €, taimetoitlase taldrik 9 €, pannkoogid 5,50 €, kohupiimakook 3,40 €, kohv 2,20 €, mahl 3,50 €.',
        ['hommikusöögi taldrik', 'taimetoitlase taldrik', 'pannkoogid', 'kohupiimakook', 'apelsinimahl', 'kohv või tee'], 'Mis te tellite ja kui palju see kokku maksab?', [90, 120]),
        'Üks-ühele: õpetaja on Kati ja tahab alguses kohvi ja hummust; õpilane selgitab, mis sobib, arvutab summa ja tellib lõpus Jaanile (õpetajale) mõlemale.'),
      tag(B.examWriting('028_t_review', 'Arvustus kodulehele.', 'Kirjuta Panni kodulehele 70–90-sõnaline arvustus oma laupäevast Katiga.', 'jutt', {
        situation: 'Ants Raud kogub kohviku uuele kodulehele külaliste arvustusi.',
        points: ['Millal ja kellega sa Pannis olid?', 'Mida te tellisite ja kui palju see maksis?', 'Mis oli hea ja mis mitte nii hea?', 'Kas sa soovitad Panni? Kellele?'],
        words: [70, 90],
      }), { main: true }),
      tag(B.speaking('028_t_record', 'Salvesta: soovitus sõbrale.', 'Salvesta kodus 30–60 sekundit: soovita sõbrale üht kohvikut oma linnas.', ['Mis kohvik see on ja kus see asub?', 'Mis kell see on lahti?', 'Mida seal süüa ja juua saab?', 'Kui palju lõuna seal maksab?', 'Miks sa seda kohvikut soovitad?'], [30, 60], ['Ma soovitan kohvikut …', 'Seal saab …', 'See on hea, sest …']), { task: 'S15' }),
      B.rubric('028_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Õpilane lepib kokku ja tellib endale ja sõbrale sobiva toidu ja joogi.', 'Tellimuses on: Ma soovin … / Palun mulle … / Kas teil on …?', 'Arvustuses on kõik neli punkti (70–90 sõna).', 'Salvestus on arusaadav ja kestab 30–60 sekundit.']),
      B.selfcheck('028_t_self', ['Ma loen kohviku menüüd.', 'Ma tellin endale ja sõbrale.', 'Ma kutsun sõbra kohvikusse.', 'Ma kirjutan kohvikust arvustuse.'], 'Kohvikus ilma abita'),
    ],
  },

  'a2-029': {
    title: 'Tellimus ja arve',
    canDo: 'Ma saan kuuldust aru tellimusest, hindadest ja muudatustest, kontrollin arvet ja kirjutan Kadrile 50–70-sõnalise kirja ostunimekirjaga.',
    discover: [
      B.review('029_d_review', [['Mida sa ütled, kui tellid kohvikus ka sõbrale?', 'a2-028'], ['Kust sa tuled ja kuhu sa lähed pärast tundi?', 'a2-017'], 'Mida ütleb teenindaja, kui toit on otsas?']),
      B.text('029_d_hook', 'Kui palju see maksab?', 'Neljapäeval on Pannis palju kliente. Siim on täna üksi leti taga ja kiirustab väga. Sofia, Lucía ja Tom tellivad lõunat. Siim ütleb hinnad kiiresti. Pärast toob ta arve. Kas arvel on kõik õige?'),
      tag(B.listening('029_d_prices', 'Siim ütleb hinnad.', 'Siim ütleb hinnad kiiresti. Kuula kaks korda ja kirjuta hind numbritega.', [
        'Siim: Nii, Sofia. Kanasupp maksab viis eurot.',
        'Sofia: Ja kohv piimaga?',
        'Siim: Kohv piimaga maksab kaks eurot kakskümmend senti.',
        'Lucía: Ja minu juustupirukas?',
        'Siim: Pirukas salatiga maksab kuus eurot.',
        'Lucía: Ja tee sidruniga, palun.',
        'Siim: Tee sidruniga maksab üks euro kaheksakümmend senti.',
        'Tom: Ja minu seapraad?',
        'Siim: Seapraad kapsaga maksab kaheksa eurot viiskümmend senti.',
        'Siim: Pannkoogid moosiga maksavad kolm eurot viiskümmend senti.',
        'Tom: Ainult üks portsjon, palun. Ja ilma vahukooreta!',
        'Sofia: Kas leiba saab supi juurde?',
        'Siim: Jah, leib on supi juurde tasuta.',
        'Tom: Ja kas vett ka saab?',
        'Siim: Muidugi. Vesi on ka tasuta. Kohe toon!',
        'Lucía: Siim, kui palju on meil kõigil kokku?',
        'Siim: Oot, ma arvutan. Kokku on kakskümmend seitse eurot.',
        'Sofia: Aitäh! Me maksame kaardiga, igaüks ise.',
      ], ['Kanasupp maksab [5|5,00] eurot.', 'Kohv piimaga maksab [2,20|2.20] eurot.', 'Pirukas salatiga maksab [6|6,00] eurot.', 'Tee sidruniga maksab [1,80|1.80] eurot.', 'Seapraad maksab [8,50|8.50] eurot.', 'Pannkoogid maksavad [3,50|3.50] eurot.', 'Tom soovib pannkooke ilma [vahukooreta].', 'Vesi on [tasuta].'], 'g_vocab'), { task: 'L10' }),
      tag(B.reading('029_d_bill', 'Loe arvet.', 'Siim toob arve. Loe ja vasta lühidalt.', 'Kohvik Pann. Arve nr 318',
        'Kuupäev: 14. november, kell 12.40. Laud number 5.\n\nKanasupp 5,00 €. Kohv piimaga 2,20 €. Juustupirukas salatiga 6,00 €. Tee sidruniga 1,80 €. Seapraad kapsaga 8,50 €. Pannkoogid moosiga 3,50 €. Pannkoogid moosiga 3,50 €. Vesi, kolm klaasi, 0,00 €.\n\nKokku: 30,50 €.\n\nMaksta saab kaardiga või sularahas. Jootraha ei ole kohustuslik, aga see on meeldiv. Kui arvel on viga, öelge seda palun teenindajale. Sel nädalal on meil pakkumine: kohv ja kook koos maksavad ainult 4,50 €. Kliendikaardiga saate iga kümnenda kohvi tasuta. Aitäh ja tulge jälle!\n\nTom vaatab arvet ja ütleb: „Siin on viga! Mina tellisin ainult ühe portsjoni pannkooke.” Õige summa on 27 eurot. Siim vabandab ja teeb uue arve. Sõbrad maksavad kaardiga ja jätavad kolm eurot jootraha.',
        [['Mis number on nende laud?', '5|viis|laud number 5'], ['Mis kell on arvel?', 'kell 12.40|12.40'], ['Kui palju maksab tee sidruniga?', '1,80 €|1,80 eurot|1,80'], ['Mis on arvel kaks korda?', 'pannkoogid moosiga|pannkoogid'], ['Kui palju on arvel kokku?', '30,50 €|30,50 eurot|30,50'], ['Mis on õige summa?', '27 eurot|27|kakskümmend seitse eurot'], ['Mis on sel nädalal pakkumine?', 'kohv ja kook koos 4,50 €|kohv ja kook|kohv ja kook koos']]), { task: 'R08' }),
      B.notice('029_d_notice', 'Märka: hind, -ga ja ilma …-ta', [
        '2,20 € = **kaks eurot kakskümmend senti** · 1 **euro**, 2 **eurot** · 1 **sent**, 50 **senti**',
        '**Kui palju** see **maksab**? — **Kokku** on 27 eurot.',
        'Millega? Kohv piima**ga**, tee sidruni**ga**, pannkoogid moosi**ga** (omastav + -ga)',
        'Ilma milleta? Pannkoogid **ilma** vahukoore**ta**, tee **ilma** suhkru**ta** (ilma + omastav + -ta)',
        'Palun **veel** üks tee. Palun leiba **juurde**. **Arvel on viga.**',
      ], 'full'),
      B.table('029_d_rule', 'Leia reegel.', 'Millega või ilma milleta? Kirjuta tabelisse mõlemad vormid.', 'Sõna, Millega? (-ga), Ilma milleta? (ilma …-ta)', [
        'piim | [piimaga] | ilma [piimata]', 'suhkur | [suhkruga] | ilma [suhkruta]', 'sidrun | [sidruniga] | ilma [sidrunita]', 'moos | [moosiga] | ilma [moosita]', 'vahukoor | [vahukoorega] | ilma [vahukooreta]',
        'sibul | [sibulaga] | ilma [sibulata]', 'liha | [lihaga] | ilma [lihata]', 'juust | [juustuga] | ilma [juustuta]', 'kapsas | [kapsaga] | ilma [kapsata]', 'jää | [jääga] | ilma [jääta]',
      ], 'g_notice'),
      tag(B.manymatch('029_d_words', 'Hinnad sõnadega.', 'Ühenda hind numbritega ja hind sõnadega.', ['2,20 €', '1,80 €', '8,50 €', '3,50 €', '0,80 €', '12,15 €', '5,05 €', '1,00 €'], ['kaks eurot kakskümmend senti', 'üks euro kaheksakümmend senti', 'kaheksa eurot viiskümmend senti', 'kolm eurot viiskümmend senti', 'kaheksakümmend senti', 'kaksteist eurot viisteist senti', 'viis eurot viis senti', 'üks euro']), { task: 'G11' }),
      tag(B.vocab('029_d_vocab', 'Tunni sõnad.', ['hind — цена', 'euro — евро', 'sent — цент', 'kokku — всего', 'juurde — в добавку', 'ilma — без', 'tellimus — заказ', 'viga — ошибка', 'muutma — изменять', 'allergia — аллергия']), { topic: ['allergia'] }),
      tag(B.writing('029_d_write', 'Kaheksa minutit kirjutamist.', 'Kirjuta 8 minutit järjest ja ära peatu: mida sa lõunaks tellid ja mis see maksab.', [7, 9], ['maksab', 'kokku', 'ilma', 'eurot'], 2), { task: 'W06', fluency: true }),
      teach(tag(B.rolecards('029_d_roles', 'Arvel on viga.', 'A on klient, B on Siim. Lahendage arve viga. Mängige kaks korda.',
        'Sinu tellimus: kanasupp (5 €) ja tee sidruniga (1,80 €). Arvel on 10,30 €. Ütle viisakalt, mis on valesti.',
        'Sa oled Siim. Kontrolli arvet: seal on ka pannkoogid (3,50 €). Vabanda ja ütle õige summa.',
        ['Vabandust, arvel on viga.', 'Ma ei tellinud …', 'Õige summa on …'], ['Vabandust!', 'Teil on õigus.', 'Uus summa on …']), { task: 'S10', fluency: true }),
        'Üks-ühele: õpetaja on Siim ja toob vale arve; õpilane leiab vea ja ütleb õige summa. Teine kord on arvel uus viga (kaks kohvi) ja õpilane räägib kiiremini.'),
    ],
    practice: [
      tag(B.bankText('029_p_letter', 'Tomi kiri kohvikule.', 'Tom kirjutab kohvikule. Pane lünka sõna kastist, kaks sõna jääb üle.', 'Lõuna kümnele', [
        'Tere! Minu nimi on Tom. Ma õpin keelekoolis Sõna. Reedel tuleme me teie kohvikusse [[lõunale]].',
        '',
        'Meid on kümme [[inimest]]. Kas te saate meile laua broneerida? Me tuleme kell üks.',
        '',
        'Mul on piimaallergia. Kas teil on supp ilma [[piimata]]? Ka kook peab olema ilma [[kooreta]]. Lucía on taimetoitlane. Ta ei söö [[liha]] ega kala.',
        '',
        'Me maksame [[kaardiga]], aga igaüks maksab ise. Kas leib on supi juurde [[tasuta]]? Palun vastake [[kolmapäevani]]. Aitäh! Tom',
      ], ['piimaga', 'Kaardi']), { task: 'R04' }),
      tag(B.examListen('029_p_change', 'Eksaminurk: Lucía muudab tellimust.', 'Kuula telefonikõnet kaks korda. Märgi iga lause kohta: õige või vale.', 'truefalse', [
        'Siim: Kohvik Pann, tere! Siin räägib Siim.',
        'Lucía: Tere! Siin Lucía, ma õpin keelekoolis Sõna. Ma soovin tellida lõunat kaasa.',
        'Siim: Palun. Mida te soovite?',
        'Lucía: Kaks seenesuppi ja üks juustupirukas. Ja kaks kohvi piimaga.',
        'Siim: Hästi. Kas veel midagi?',
        'Lucía: Oot, ma muudan tellimust. Minu mees Mart ei joo kohvi.',
        'Lucía: Palun üks kohv piimaga ja üks tee ilma suhkruta.',
        'Siim: Selge. Üks kohv ja üks tee. Kas pirukas on salatiga?',
        'Lucía: Jah, aga palun salat ilma sibulata. Mart ei armasta sibulat.',
        'Siim: Muidugi. Kas te soovite supi juurde ka hapukoort?',
        'Lucía: Ühte suppi palun hapukoorega, teist ilma. Mina söön ilma.',
        'Siim: Kas te soovite ka magustoitu? Täna on väga hea õunakook.',
        'Lucía: Ei, aitäh. Kodus on meil pannkoogid. Kui palju see kõik kokku maksab?',
        'Siim: Kaks suppi on üheksa eurot, pirukas kuus eurot, kohv ja tee neli eurot. Kokku üheksateist eurot.',
        'Lucía: Hästi. Ma tulen kell pool üks. Kas ma saan maksta sularahas?',
        'Siim: Jah, muidugi. Kas te tulete ise või tuleb keegi teine?',
        'Lucía: Tulen ise. Mart on tööl kella kuueni.',
        'Siim: Hästi. Kui te hilinete, helistage palun. Supp peab olema kuum.',
        'Lucía: Ma ei hiline. Keelekool on siit ainult viis minutit jalgsi.',
        'Siim: Kas te soovite ka leiba juurde?',
        'Lucía: Jah, palun kaks viilu musta leiba.',
        'Siim: Kordan tellimust. Kaks seenesuppi, üks hapukoorega. Juustupirukas, salat ilma sibulata. Üks kohv piimaga ja üks tee ilma suhkruta.',
        'Lucía: Jah, kõik on õige.',
        'Siim: Leib on supi juurde tasuta. Supp on kuum, võtke oma kott kaasa.',
        'Lucía: Aitäh! Ja palun öelge Jaanile tere. Tema seenesupp on parim!',
        'Siim: Ma ütlen kindlasti. Ta on täna köögis kella neljani.',
        'Lucía: Väga hea. Siis näeme pool üks. Nägemiseni!',
        'Siim: Nägemiseni!',
      ], [
        ['Lucía tahab lõunat süüa kohvikus laua ääres.', false],
        ['Lucía mees ei joo kohvi.', true],
        ['Tee peab olema ilma suhkruta.', true],
        ['Lucía tellib magustoiduks õunakoogi.', false],
        ['Ühes supis on hapukoor, teises ei ole.', true],
        ['Kogu tellimus maksab üheksateist eurot.', true],
        ['Lucía maksab tellimuse eest kaardiga.', false],
        ['Leiva eest peab Lucía eraldi maksma.', false],
      ]), { harno: 'L2' }),
      B.transformation('029_p_ilma', 'Muuda tellimust.', 'Klient muudab tellimust. Pane -ga asemele ilma …-ta või vastupidi.', [
        ['Palun mulle kohv piimaga.', 'Palun mulle kohv ilma …', 'Palun mulle kohv ilma piimata.'],
        ['Ma soovin teed suhkruga.', 'Ma soovin teed ilma …', 'Ma soovin teed ilma suhkruta.'],
        ['Lucía tahab suppi lihaga.', 'Lucía tahab suppi ilma …', 'Lucía tahab suppi ilma lihata.'],
        ['Mart sööb pannkooke ilma moosita.', 'Mart sööb pannkooke …', 'Mart sööb pannkooke moosiga.'],
        ['Palun mulle salat ilma juustuta.', 'Palun mulle salat …', 'Palun mulle salat juustuga.'],
        ['Dmitri joob vett jääga.', 'Dmitri joob vett ilma …', 'Dmitri joob vett ilma jääta.'],
        ['Tom ei taha kooki vahukoorega.', 'Tom tahab kooki ilma …', 'Tom tahab kooki ilma vahukooreta.'],
        ['Malle joob teed ilma sidrunita.', 'Malle joob teed …', 'Malle joob teed sidruniga.'],
      ]),
      B.errorfix('029_p_fix', 'Paranda viga.', 'Siim kirjutas tellimused kiiresti üles. Leia viga ja kirjuta lause õigesti.', [
        ['Kohv maksab kaks euro.', 'Kohv maksab kaks eurot.'], ['Supp maksab viis eurot kakskümmend sent.', 'Supp maksab viis eurot kakskümmend senti.'],
        ['Palun mulle tee ilma suhkur.', 'Palun mulle tee ilma suhkruta.'], ['Ma soovin pannkooke moos.', 'Ma soovin pannkooke moosiga.'],
        ['Arvel on viga: kaks pannkoogid.', 'Arvel on viga: kaks pannkooki.'], ['Mulle meeldib kohvi piimaga.', 'Mulle meeldib kohv piimaga.'],
        ['Ma soovin tee sidruniga.', 'Ma soovin teed sidruniga.'], ['Tom ei joo piim, tal on allergia.', 'Tom ei joo piima, tal on allergia.'],
      ]),
      tag(B.writing('029_p_rewrite', 'Sõbrale, mitte kohvikule.', 'Kirjuta Tomi kiri ümber sõbrale Dmitrile: 5–7 lauset sina-vormis.', [5, 7], ['reedel', 'kell', 'ilma', 'kaardiga'], 2), { task: 'W12' }),
      tag(B.speaking('029_p_voice', 'Häälsõnum Pannile.', 'Salvesta kodus häälsõnum Pannile 30–60 sekundit: sa muudad oma tellimust.', ['Kes sa oled ja mis on sinu tellimus?', 'Mida sa muudad?', 'Mida sa tahad ilma …-ta?', 'Mis kell sa tuled?', 'Kuidas sa maksad?'], [30, 60], ['Tere, siin …', 'Ma muudan tellimust: …', 'Palun … ilma …-ta.']), { task: 'S15' }),
    ],
    transfer: [
      B.text('029_t_sit', 'Mooduli lõpuülesanne', 'Reedel on mooduli viimane tund. Pärast tundi lähevad Mareti õpilased Panni lõunale ja Sofia tellib kõigile telefonis ette. Lucía on taimetoitlane, Tomil on piimaallergia. Laupäeval on Mia sünnipäev. Kadri palub Sofial peoks toitu osta. Oskar ei tohi pähkleid süüa. Sina oled Sofia.'),
      teach(tag(B.rolecards('029_t_phone', 'Tellimus kuuele.', 'A on Sofia ja helistab Panni, B on Siim. Tellige reedeks lõuna.',
        'Sa oled Sofia. Telli reedeks kella üheks lõuna kuuele: Lucíale juustupirukas ilma sibulata, Tomile kanasupp ilma kooreta, Dmitrile kala kartulitega, Enele, Maretile ja endale seenesupp. Kõigile vesi. Küsi hinda.',
        'Sa oled Siim. Võta tellimus vastu. Kanasupis on koort: paku Tomile midagi muud. Korda tellimust ja ütle summa.',
        ['Meid on kuus.', 'Ühele … ilma …-ta, palun.', 'Kas selles supis on koort?'], ['Mida te soovite?', 'Kahjuks on supis koort.', 'Kokku on … eurot.']), { task: 'S04' }),
        'Üks-ühele: õpetaja on Siim ja kirjutab tellimuse üles; õpilane tellib kuuele. Lõpus loeb õpetaja tellimuse ette ja õpilane kontrollib.'),
      tag(B.insertion('029_t_kadri', 'Kadri sõnum.', 'Kadri kirjutab Sofiale. Pane igasse lünka sobiv lause, üks lause jääb üle.', 'Mia sünnipäev', [
        'Tere, Sofia!',
        '',
        'Laupäeval kell kolm on Mia sünnipäev. [[Külla tulevad kuus last lasteaiast ja vanaema Tiiu.]] Kas sa saad homme poodi minna? Mul on öövahetus.',
        '',
        'Palun osta kaks liitrit piima ja kaks pudelit õunamahla. [[Puuviljadest on vaja kilo banaane ja kilo õunu.]] Võileibade jaoks osta üks päts saia, pakk võid ja pool kilo juustu.',
        '',
        '[[Torti tellin ma ise kondiitrist.]] Väga tähtis: Oskar ei tohi pähkleid süüa. [[Palun vaata, et küpsistes ei ole pähkleid!]] Mia ei söö kala, seepärast ei ole laual kalavõileibu.',
        '',
        '[[Raha annan sulle laupäeval.]] Kirjuta palun, mida sa ostad ja kui palju see umbes maksab.',
        '',
        'Aitäh! Kadri',
      ], ['Supp on täna kahjuks otsas.']), { task: 'R16' }),
      B.planning('029_t_plan', 'Enne kirjutamist: plaan.', 'Kirjuta märksõnad: mida ostad, kui palju ja mis see maksab.', ['Joogid: mida ja kui palju?', 'Puuviljad: mida ja kui palju?', 'Võileibade jaoks: mida?', 'Mis on ilma pähkliteta?', 'Kui palju see umbes maksab?'], 2),
      tag(B.examWriting('029_t_letter', 'Kiri Kadrile.', 'Kirjuta Kadrile 50–70 sõna: mida ja kui palju sa Mia peoks ostad.', 'kiri', {
        situation: 'Kadri palus sul Mia sünnipäevaks toitu osta.',
        points: ['Mida sa ostad joogiks ja kui palju?', 'Mida sa ostad puuviljadest ja võileibade jaoks?', 'Kuidas sa kontrollid, et pähkleid ei ole?', 'Kui palju see umbes maksab?'],
        words: [50, 70], opening: 'Tere, Kadri!', closing: 'Kallistan! Sofia',
      }), { main: true }),
      tag(B.writing('029_t_edit', 'Paranda oma kiri.', 'Loe oma kirja rubriigi järgi. Paranda vead ja kirjuta kiri puhtalt.', [5, 7], ['kilo', 'liitrit', 'ilma', 'kokku'], 2), { task: 'W10' }),
      tag(B.speaking('029_t_record', 'Salvesta: Mia peo ostud.', 'Salvesta kodus 30–60 sekundit: mida sa Mia peoks ostad ja miks.', ['Mida sa ostad joogiks?', 'Mis puuvilju ja kui palju sa ostad?', 'Mida on vaja võileibade jaoks?', 'Kuidas sa kontrollid, et pähkleid ei ole?', 'Kui palju see kokku umbes maksab?'], [30, 60], ['Ma ostan kaks liitrit …', 'Küpsised on ilma …', 'Kokku on umbes …']), { task: 'S15' }),
      B.rubric('029_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Telefonis tellib õpilane kuuele inimesele ja arvestab allergiat (ilma piimata, ilma sibulata).', 'Kirjas on ostunimekiri koos kogustega: kaks liitrit piima, kilo õunu (50–70 sõna).', 'Kirjas on öeldud, et küpsistes ja šokolaadis ei ole pähkleid.', 'Parandatud kirjas on vähem vigu kui esimeses.']),
      B.selfcheck('029_t_self', ['Ma saan aru hindadest ja tellimuse muudatusest.', 'Ma ütlen hinna sõnadega ja kontrollin arvet.', 'Ma kasutan -ga ja ilma …-ta.', 'Ma kirjutan kirja ostunimekirjaga ja parandan selle.'], 'Lõuna ja pidu on korras'),
    ],
  },

  'a2-030': {
    title: 'Kontroll 6 — söök ja kohvik',
    assessment: true,
    canDo: 'Ma näitan kontrollis, et oskan nimetada toite, öelda koguseid osastavaga, tellida kohvikus ja aru saada hindadest (vähemalt 70%).',
    discover: [
      B.text('030_d_situation', 'Kordame', 'Enne kontrolli kordame mooduli tähtsamat: toit ja joogid, kogused ja osastav, tellimine kohvikus, hinnad ja arve.'),
      B.notice('030_d_notice', 'Mooduli kokkuvõte', ['Ma söön leib**a**, joon kohv**i**. Aga: Mulle meeldib **kohv**.', 'Kogus: liiter **piima**, kilo **kartuleid**, kaks **muna**', 'Kohvikus: **Ma soovin** teed. **Kas teil on** taimetoitu? **Arve, palun!**', 'Hind: 3,50 € = **kolm eurot viiskümmend senti**', 'Kohv piima**ga** — kohv **ilma** piima**ta**']),
      B.reading('030_d_read', 'Loe: Jaani kohvik.', 'Loe teksti Jaani kohvikust. Vasta igale küsimusele lühidalt.', 'Jaan ja tema kohvik',
        'Jaan on 38 aastat vana. Tal on Tartus väike kohvik. Kohvik on avatud iga päev, ainult esmaspäeval on see kinni. Hommikul küpsetab Jaan saia ja kooki. Lõunaks teeb ta suppi ja praadi. Kõige rohkem tellivad kliendid kohvi ja õunakooki. Päevas joovad kliendid umbes kakssada tassi kohvi! Jaan ostab iga päev turult köögivilju ja puuvilju. Liha ja kala ostab ta talust. Taimetoitlastele on alati köögiviljasupp. Lapsed armastavad Jaani pannkooke. Üks pannkook maksab üks euro. Jaan ütleb: „Minu lemmiktoit on lihtne: leib, juust ja tass head kohvi.”',
        [['Millal on kohvik kinni?', 'esmaspäeval'], ['Mida Jaan hommikul küpsetab?', 'saia ja kooki|saia, kooki'], ['Mida kliendid kõige rohkem tellivad?', 'kohvi ja õunakooki|kohvi, õunakooki'], ['Kust Jaan ostab köögivilju?', 'turult'], ['Kui palju maksab üks pannkook?', 'üks euro|1 euro'], ['Mis on Jaani lemmiktoit?', 'leib, juust ja kohv|leib, juust ja tass kohvi']]),
      B.truefalse('030_d_tf', 'Õige või vale?', 'Kas Jaani tekstis on nii? Märgi õige või vale.', [
        ['Kohvik on esmaspäeval lahti.', false], ['Jaan teeb lõunaks suppi.', true], ['Kliendid joovad päevas sada tassi kohvi.', false], ['Taimetoitlastele on köögiviljasupp.', true], ['Lastele meeldivad Jaani pannkoogid.', true],
      ]),
      B.crossword('030_d_cross', 'Mooduli sõnad.', 'Lahenda ristsõna: kirjuta kohviku ja toidu sõnad.', [
        ['Selle saad kohvikus lõpus, et maksta', 'arve'], ['Inimene, kes ei söö liha', 'taimetoitlane'], ['Kohvikus toob ta toidu', 'kelner'],
        ['Seda sööd pärast praadi', 'magustoit'], ['Siin on kirjas toidud ja hinnad', 'menüü'], ['Seal hoiad piima ja juustu', 'külmkapp'],
      ]),
      B.wordforms('030_d_forms', 'Osastav.', 'Kirjuta sõna osastavas.', [
        ['leib', 'ma söön …', 'leiba'], ['vesi', 'klaas …', 'vett'], ['kartulid', 'kilo …', 'kartuleid'], ['tee', 'ma soovin …', 'teed'],
        ['muna', 'kolm …', 'muna'], ['suhkur', 'natuke …', 'suhkrut'], ['juust', 'pool kilo …', 'juustu'], ['mahl', 'pudel …', 'mahla'],
      ]),
      B.manymatch('030_d_match', 'Mida öelda kohvikus?', 'Mida kohvikus öelda? Ühenda olukord sobiva lausega.', ['Sa tahad menüüd.', 'Sa ei söö liha.', 'Sa tahad maksta.', 'Arvel on viga.', 'Sa tahad veel teed.'], ['Menüü, palun!', 'Kas teil on taimetoitu?', 'Arve, palun!', 'Vabandust, arvel on vale summa.', 'Palun veel üks tee.'], 'full', 'g_use'),
      B.transformation('030_d_trans', 'Kogus.', 'Kirjuta lause sulgudes oleva kogusega.', [
        ['Palun piima. (1 l)', 'Palun …', 'Palun liiter piima.|Palun üks liiter piima.'], ['Palun kartuleid. (2 kg)', 'Palun …', 'Palun kaks kilo kartuleid.'],
        ['Mul on vaja mune. (6)', 'Mul on vaja …', 'Mul on vaja kuus muna.'], ['Palun teed. (1 tass)', 'Palun …', 'Palun tass teed.|Palun üks tass teed.'], ['Palun mahla. (2 pudelit)', 'Palun …', 'Palun kaks pudelit mahla.'],
      ]),
      B.errorfix('030_d_fix', 'Paranda viga.', 'Kordamine: leia lauses viga ja paranda see.', [
        ['Mulle meeldib kohvi.', 'Mulle meeldib kohv.'], ['Palun kaks kohvid.', 'Palun kaks kohvi.'], ['Tee ilma suhkur.', 'Tee ilma suhkruta.'], ['See maksab kolm euro.', 'See maksab kolm eurot.'], ['Ma soovin tee.', 'Ma soovin teed.'], ['Kohv piim, palun.', 'Kohv piimaga, palun.'],
      ]),
      B.gaps('030_d_gaps', 'Kordame vorme.', 'Kordamine: pane sulgudes sõna lausesse õigesse vormi.', [
        'Sofia ei söö [liha]. (liha)', 'Ma joon kohvi [piimaga]. (piim, -ga)', 'Palun pudel [vett]. (vesi)', 'Mulle maitseb [supp]. (supp)', 'Kokku on viis [eurot]. (euro)', 'Mul on vaja kaks kilo [õunu]. (õunad)',
      ]),
      B.translation('030_d_tr', 'Tõlgi eesti keelde.', 'Kordamine: ütle vene lause eesti keeles.', ['Я не ем рыбу.', 'Литр молока и пачку масла, пожалуйста.', 'У вас есть суп?', 'Кофе без сахара, пожалуйста.', 'Сколько это стоит?', 'Всего десять евро.']),
      B.wordorder('030_d_order', 'Pane lause kokku.', 'Kordamine: tee sõnadest õige lause.', ['Kohvik on esmaspäeval kinni.', 'Kliendid tellivad kohvi ja kooki.', 'Palun veel üks tass teed.', 'Kokku on kaksteist eurot.', 'Jaan ostab turult köögivilju.']),
      B.speaking('030_d_say', 'Proovieksam: toit.', 'Proovieksam: vasta paarilise küsimustele täislausega, nagu Harno eksamil.', ['Mida te tavaliselt hommikul sööte?', 'Mis on teie lemmiktoit?', 'Kas te käite kohvikus? Mida te tellite?', 'Mida te ei söö?'], [45, 90]),
      B.writing('030_d_write', 'Kordame kirjutamist.', 'Kirjuta 6–8 lauset: mida sa sööd ja jood ning mis sulle maitseb.', [6, 8], ['söön', 'joon', 'meeldib'], 2),
    ],
    practice: [
      B.tip('030_p_how', 'Kontroll: lugemine, kuulamine, keel (eksami vormis)', 'See leht on nagu Harno A2 eksami lugemine ja kuulamine. Tee kõik ilma abita. Kuulamisteksti loeb õpetaja kaks korda. Eesmärk on vähemalt 70%.', 'full'),
      tag(B.choice('030_p_polite', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Kelner toob toidu. Mida ta ütleb?', 'Head isu!', 'Jõudu tööle!', 'Head ööd!'], ['Sa tahad maksta. Mida sa ütled?', 'Arve, palun!', 'Menüü, palun!', 'Head isu!'],
        ['Sa ei söö liha. Mida sa küsid?', 'Kas teil on taimetoitu?', 'Kas teil on kana?', 'Kas teil on praadi?'], ['Toit oli väga hea. Mida sa ütled?', 'Aitäh, väga maitsev!', 'Vabandust, see on vale!', 'Palun korrake!'],
        ['Sa tahad veel kohvi. Mida sa ütled?', 'Palun veel üks kohv.', 'Palun arve.', 'Palun menüü.'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      B.reading('030_p_ad', 'Lugemine 2. Kuulutus.', 'Lugege kohviku kuulutust ja vastake lühidalt.', 'Uus kohvik Supipott!',
        'Uus kohvik Supipott avab uksed 1. novembril! Kohvik asub Tartus, Rüütli tänav 5. Oleme avatud tööpäeviti kell 10–18 ja laupäeviti kell 11–16. Pühapäeval on kohvik kinni. Iga päev on menüüs kolm suppi: üks lihaga, üks kalaga ja üks taimetoitlastele. Supp maksab 5 eurot, väike portsjon 3 eurot. Leib ja vesi on supi juurde tasuta. Magustoiduks pakume kooki ja jäätist. Avamispäeval saab iga klient tassi kohvi tasuta. Lastele on hind alati poole odavam. Kohvikus on kakskümmend kohta, suvel on laudu ka õues. Ootame teid!',
        [['Mis kuupäeval kohvik avab uksed?', '1. novembril|esimesel novembril'], ['Mis päeval on kohvik kinni?', 'pühapäeval'], ['Mitu suppi on iga päev menüüs?', 'kolm|3'], ['Mis on supi juurde tasuta?', 'leib ja vesi|leib, vesi'], ['Mida saab klient avamispäeval tasuta?', 'tassi kohvi|kohvi|tass kohvi']]),
      tag(B.cloze('030_p_cloze', 'Lugemine 3. Sõnum.', 'Lugege Olga kirja. Valige igasse lünka sobiv sõna.', 'Tere, Markus!', [
        'Täna käisin uues kohvikus Supipott. Ma sõin {*suppi|supp|supiga} ja jõin tassi {*teed|tee|teega}.', 'Supp oli väga {*maitsev|maitsma|maitse}.',
        'Ma ei söö {*liha|lihaga|lihad}, seepärast võtsin köögiviljasupi.', 'Leib oli supi juurde {*tasuta|tasu|maksab}. Kokku maksin ainult kuus {*eurot|euro|eurod}.',
        'Kas sa tuled homme {*minuga|mina|minul} sinna? Kohvik on lahti kella {*kuueni|kuus|kuuest}. Olga',
      ]), { harno: 'R5' }),
      B.reading('030_p_notice', 'Lugemine 4. Teade köögis.', 'Lugege töökoha teadet ja vastake küsimustele.', 'Head kolleegid!',
        'Meie köögis on uus külmkapp. Palun kirjutage oma nimi toidukarbile. Reedel õhtul teeme külmkapi tühjaks. Kohvi ja teed võib juua tasuta. Piima ostab firma, kaks liitrit päevas. Kui piim saab otsa, kirjutage sellest Olgale. Suhkur ja sool on kapis. Palun peske oma tass ise! Igal kolmapäeval toob kohvik Supipott meile lõunat. Lõunasöök maksab 6 eurot. Tellida saab teisipäeval kella kolmeni. Menüü on köögi seinal. Kui sa ei söö liha, kirjuta seda tellimuse juurde. Palun ärge jätke musti nõusid lauale. Aitäh! Juhataja Kersti',
        [['Mis on köögis uus?', 'külmkapp'], ['Mis päeval tehakse külmkapp tühjaks?', 'reedel|reedel õhtul'], ['Kui palju piima ostab firma päevas?', 'kaks liitrit|2 liitrit'], ['Kellele kirjutada, kui piim saab otsa?', 'Olgale'], ['Kui palju maksab lõunasöök?', '6 eurot|kuus eurot']]),
      B.listening('030_p_listen', 'Kuulamine 1. Tellimus kohvikus.', 'Kuulake vestlust kohvikus kaks korda. Kirjutage lünka 1–2 sõna.', [
        '— Tere! Mida te soovite?', '— Palun üks kanasupp ja klaas õunamahla.', '— Kas leiba ka?', '— Jah, kaks tükki musta leiba, palun.',
        '— Kas magustoitu soovite?', '— Jah, üks tükk šokolaadikooki.', '— Ja kohvi?', '— Ei, kohvi ma ei joo. Palun tee ilma suhkruta.', '— Kokku on üksteist eurot nelikümmend senti.',
      ], [
        'Supp on [kanasupp].', 'Klient joob klaasi [õunamahla].', 'Leiba on vaja kaks [tükki].', 'Magustoiduks on tükk [šokolaadikooki].', 'Tee on ilma [suhkruta].', 'Kokku maksab klient üksteist eurot nelikümmend [senti].',
      ]),
      tag(B.listening('030_p_listen2', 'Kuulamine 2. Kohviku teade.', 'Kuulake Jaani teadet kaks korda. Vastake 1–2 sõnaga.', [
        'Tere! Mina olen Jaan, kohviku omanik.', 'Alates esmaspäevast on meil uus menüü.', 'Iga päev on kaks suppi ja kolm praadi.', 'Lõunapakkumine on kell üksteist kuni kolm.',
        'Supp ja praad koos maksavad üheksa eurot.', 'Kohv on lõunaga tasuta.', 'Laupäeval on lastele pannkoogid poole hinnaga.',
      ], [
        'Jaan on kohviku [omanik].', 'Uus menüü on alates [esmaspäevast].', 'Iga päev on [kaks|2] suppi.', 'Supp ja praad maksavad koos [üheksa|9] eurot.', 'Lõunaga on [kohv] tasuta.', 'Laupäeval on pannkoogid poole [hinnaga].',
      ]), { task: 'L03', harno: 'L3' }),
      B.gaps('030_p_mix', 'Keel. Viis punkti.', 'Kirjutage sulgudes olev sõna lausesse õiges vormis.', [
        'Mulle meeldib [kala]. (kala)', 'Ma joon hommikul [kohvi]. (kohv)', 'Palun liiter [piima]. (piim)', 'Mul on vaja kolm [muna]. (muna)', 'Tee [sidruniga], palun. (sidrun, -ga)',
      ]),
      B.gaps('030_p_mix2', 'Keel. Veel viis punkti.', 'Veel viis lauset: pange sõna sulgudest õigesse vormi.', [
        'Kohv ilma [suhkruta], palun. (suhkur)', 'See maksab kaks [eurot]. (euro)', 'Ma söön [salatit]. (salat)', 'Kilo [kartuleid], palun. (kartulid)', 'Klaas [vett], palun. (vesi)',
      ]),
      B.errorfix('030_p_fix', 'Keel. Paranda viga.', 'Leidke igas lauses üks viga ja kirjutage lause õigesti.', [
        ['Palun kaks kohvid.', 'Palun kaks kohvi.'], ['Mulle meeldib teed.', 'Mulle meeldib tee.'], ['Kokku on viis euro.', 'Kokku on viis eurot.'], ['Ma joon vesi.', 'Ma joon vett.'],
      ]),
      B.wordorder('030_p_order', 'Keel. Pane lause kokku.', 'Pange kohviku sõnad õigesse järjekorda.', ['Kas teil on taimetoitu?', 'Palun veel üks tass kohvi.', 'Kohvik on pühapäeval kinni.', 'Leib on supi juurde tasuta.']),
      B.translation('030_p_tr', 'Keel. Tõlgi eesti keelde.', 'Tõlkige kohviku lause vene keelest eesti keelde.', ['Мне, пожалуйста, суп и чай.', 'Я не пью молоко.', 'Счёт, пожалуйста.', 'Сколько стоит кофе?']),
      B.writing('030_p_write', 'Kirjutamine. Sõnum.', 'Kirjuta sõbrale 4–6 lauset: kutsu ta kohvikusse Supipott.', [4, 6], ['kohvik', 'supp', 'tasuta'], 2),
      B.speaking('030_p_say', 'Rääkimine. Toit.', 'Vasta õpetaja küsimustele täislausega.', ['Mida te tavaliselt lõunaks sööte?', 'Mis on teie lemmikjook?', 'Kas te teete kodus süüa?', 'Mis toitu te ei söö?'], [45, 75]),
    ],
    transfer: [
      B.text('030_t_situation', 'Kontroll: kirjutamine ja rääkimine', 'Sinu kursus teeb reedel ühise lõuna. Täida küsitlus, kirjuta õpetajale oma soovidest ja telli kohvikus. Õpetaja hindab, eesmärk on vähemalt 70%.'),
      B.table('030_t_form', 'Kirjutamine 1. Küsitlus.', 'Täida lõuna küsitlus oma andmetega.', 'Küsimus, Sinu vastus', ['Nimi | ', 'Mida sa ei söö? | ', 'Kas oled taimetoitlane? | ', 'Mis jook sulle meeldib? | ', 'Supp või salat? | ', 'Magustoit: kook või jäätis? | ']),
      tag(B.letter('030_t_letter', 'Kirjutamine 2. Sõnum.', 'Kirjuta õpetajale 40–60 sõna: mida sa sööd, mida mitte, mis on lemmiktoit.', 'Tere, õpetaja!', 'Parimate soovidega', [40, 60]), { harno: 'W2a' }),
      B.listening('030_t_listen', 'Kuulamine. Õpetaja plaan.', 'Kuula Kadri häälsõnumit kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Tere! Siin on Kadri.', 'Reedel läheme kõik koos kohvikusse Supipott.', 'Kohtume kell kaksteist kooli ees.', 'Iga inimene maksab ise, supp maksab viis eurot.',
        'Taimetoitlastele on köögiviljasupp.', 'Pärast lõunat joome kohvi ja räägime eesti keeles.',
      ], ['Reedel läheb grupp [kohvikusse].', 'Kohtumine on kell [kaksteist|12].', 'Kohtumine on kooli [ees].', 'Supp maksab [viis|5] eurot.', 'Taimetoitlastele on [köögiviljasupp].']),
      B.planning('030_t_plan', 'Enne tellimist.', 'Kirjuta märksõnad.', ['Mida sa tellid?', 'Mida sa küsid kelnerilt?', 'Kuidas sa maksad?'], 2),
      B.transformation('030_t_check', 'Kontrolli lauseid.', 'Kontrolli: tee lause kelneri jaoks viisakaks.', [
        ['Too menüü!', 'Menüü, …', 'Menüü, palun!'], ['Anna suppi!', 'Ma soovin …', 'Ma soovin suppi.'], ['Kas on taimetoitu?', 'Kas teil on …?', 'Kas teil on taimetoitu?'],
        ['Too arve!', '… palun!', 'Arve, palun!'], ['Kohv, suhkrut ei taha!', 'Kohv ilma …', 'Kohv ilma suhkruta, palun.|Kohv ilma suhkruta.'],
      ]),
      B.writing('030_t_write', 'Kirjutamine 3. Pärast lõunat.', 'Kirjuta sõbrale 5–7 lauset: kus sa käisid, mida sõid ja mis see maksis.', [5, 7], ['sõin', 'jõin', 'maksis'], 2),
      B.speaking('030_t_say', 'Rääkimine 1. Minu toit.', 'Räägi umbes üks minut oma söögiharjumustest.', ['Mida sa sööd hommikul, lõunal ja õhtul?', 'Mis on sinu lemmiktoit?', 'Mida sa ei söö?', 'Kus sa käid söömas?'], [60, 90]),
      tag(B.rolecards('030_t_roles', 'Rääkimine 2. Kohvikus.', 'Üks on klient, teine kelner. Tellige ja makske.', 'Oled klient. Telli supp, jook ja magustoit. Küsi ühe toidu koostist. Palu arvet ja maksa kaardiga.', 'Oled kelner. Võta tellimus vastu. Üks magustoit on otsas. Ütle hind.', ['Ma soovin…', 'Mis selles on?', 'Arve, palun!'], ['Mida te soovite?', 'Kahjuks on … otsas.', 'Kokku on…']), { harno: 'S2' }),
      B.reading('030_t_reply', 'Lugemine. Kohviku vastus.', 'Loe kohviku kirja ja vasta küsimustele.', 'Tere, Kadri!',
        'Aitäh, et valisite meie kohviku. Reedel kell 12.15 on teie grupile valmis suur laud akna juures. Menüüs on kolm suppi: seljanka, kalasupp ja köögiviljasupp. Iga supi juurde on leib ja vesi tasuta. Supp maksab 5 eurot. Magustoiduks on õunakook, see maksab 3 eurot. Kohv ja tee maksavad 2 eurot. Kui keegi ei söö piima, öelge seda palun ette. Maksta saab kaardiga või sularahas. Iga inimene maksab ise. Kui grupp hilineb, helistage meile. Meie kohvikus on ka lastele väike menüü. Ootame teid! Kohvik Supipott, Mari',
        [['Mis kell on laud valmis?', '12.15|kell 12.15'], ['Kus laud on?', 'akna juures'], ['Mis on supi juurde tasuta?', 'leib ja vesi|leib, vesi'], ['Kui palju maksab õunakook?', '3 eurot|kolm eurot'], ['Kuidas saab maksta?', 'kaardiga või sularahas|kaardiga|sularahas']]),
      B.rubric('030_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Kokku 70% = kontroll on sooritatud.', ['Küsitlus on täidetud.', 'Sõnumis on tervitus, toidusoovid ja lõpp (40–60 sõna).', 'Osastav ja kogused on õiges vormis.', 'Suuline vastus on arusaadav ja kestab umbes minuti.', 'Kohvikus tellib õpilane ise, ilma abita.']),
      B.selfcheck('030_t_self', ['Ma täidan toidu küsitluse.', 'Ma kirjutan 40–60-sõnalise sõnumi oma soovidest.', 'Ma räägin oma toidust umbes minuti.', 'Ma tellin kohvikus ilma abita.'], 'Moodul 6 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P026 = {
  goal: 'õppija ütleb, mida ta sööb ja joob ja mis talle maitseb (sööma / jooma + osastav, maitseb / meeldib + nimetav), ja tutvustab 45–60 sekundiga oma toidupäeva.',
  core: 'Mäletad? (3) → sõnad (4) → raadio 2× (8) → Märka (4) → kolm külmkappi paaris (6) → lüngad (5) → hääldusnurk (5) → eitavad laused (5) → küsimuskaart (6) → minu taldrik (9) → väljumine (2) → kodutöö ja enesekontroll (3).',
  short: 'raadio → Märka → kolm külmkappi → lüngad → minu taldrik → väljumine; eitavad laused ja hääldusnurk koju (Harjuta).',
  alt: 'foto asemel joonistab õppija oma taldriku tahvlile; kaaslased arvavad, mis kell ta seda sööb, ja küsivad kaks küsimust.',
  extra: 'mida süüakse õppija kodumaal hommikul — kolm lauset: seal süüakse …, mulle maitseb …, ma ei joo ….',
  errors: ['„ma söön leib” → ma söön leiba (vene „ем хлеб”)', '„mulle maitseb kohvi” → mulle maitseb kohv', '„ma ei joo piim” → ma ei joo piima (eitus + osastav)', '„mulle meeldib õunad” → mulle meeldivad õunad'],
};
const P027 = {
  goal: 'õppija ütleb koguse osastavaga (kaks liitrit piima, kilo kartuleid, pakk võid), küsib hinda ja ostab turul nii, et raha jätkub.',
  core: 'Mäletad? (3) → sõnad (4) → KÜLM ÜLESANNE „Proovi kohe” ilma abita, õpetaja paneb kirja 3 märget (4) → turu pakkumised (7) → Märka (4) → lüngad (5) → etteütlus ja välted (6) → sildid (5) → minu supp paaris (5) → turuleti juures VARJATUD INFOGA (10) → väljumine (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → turu pakkumised → Märka → lüngad → turuleti juures → väljumine; sildid ja etteütlus koju (Harjuta).',
  alt: 'turuleti asemel päris pood: õppija vaatab telefonis ühe poe e-poodi ja paneb ostukorvi viis asja 10 euro eest, siis ütleb kogused ja summa.',
  extra: 'mis maksab toit õppija kodumaal — kolm lauset: kilo … maksab …, liiter … maksab ….',
  errors: ['„kaks liitrid piima” → kaks liitrit piima (arv + ainsuse osastav)', '„kilo kartulid” → kilo kartuleid', '„pakk või” → pakk võid', '„kaks liitri piima” (vene „два литра”) → kaks liitrit'],
};
const P028 = {
  goal: 'õppija tellib kohvikus endale ja teisele (Ma soovin suppi. Palun mulle üks tee. Palun tass kohvi.) ja kirjutab rühma kohvikujuhti 30–45-sõnalise kaardi.',
  core: 'Mäletad? (3) → sõnad (4) → menüü (7) → Märka (4) → kolm klienti pildi järgi (6) → lüngad (5) → hääldusnurk: intonatsioon (5) → eksaminurk: kutse sõbrale (8) → kohvikus paaris (6) → kohvikujuhi kaart, kaaslane loeb ja küsib (9) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'menüü → Märka → kolm klienti → lüngad → kohvikujuhi kaart → väljumine; kutse ja hääldusnurk koju (Harjuta).',
  alt: 'kaardi asemel suuline soovitus: õppija soovitab kaaslasele 45 sekundiga üht kohvikut ja kaaslane küsib kaks küsimust.',
  extra: 'kohvik õppija kodulinnas — mida seal tellitakse ja mis see maksab; kolm lauset.',
  errors: ['„Ma soovin supp” → Ma soovin suppi (soovima + osastav)', '„Palun mulle üks teed” → Palun mulle üks tee (üks + nimetav)', '„tass kohv” → tass kohvi', '„Anna mulle kohvi!” võõrale → Palun mulle üks kohv.'],
};
const P029 = {
  goal: 'õppija saab aru telefoni tellimusest ja hindadest, kontrollib arvet, ütleb -ga ja ilma …-ta (kohv piimaga, tee ilma suhkruta) ning kirjutab ilma abita rühma lõunatellimuse.',
  core: 'Mäletad? (3) → sõnad (4) → telefonikõne 2× (8) → Märka (4) → arvel on viga, pildi järgi (6) → tabel -ga / ilma …-ta (5) → hääldusnurk: välted (5) → muuda tellimust (6) → rühma tellimus kursuse vestlusesse (10) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'telefonikõne → Märka → arvel on viga → tabel → rühma tellimus → väljumine; muuda tellimust ja hääldusnurk koju (Harjuta).',
  alt: 'kirjaliku tellimuse asemel helistab õppija „kohvikusse” (õpetaja) ja tellib rühmale; õpetaja kordab tellimuse ühe veaga, õppija parandab.',
  extra: 'jootraha õppija kodumaal ja Eestis — kas jäetakse? Kolm lauset.',
  errors: ['„tee ilma suhkur” → tee ilma suhkruta', '„kohv piim” → kohv piimaga (omastav + -ga)', '„kaks euro” → kaks eurot', '„viis eurot kakskümmend sent” → kakskümmend senti'],
};
const P030 = {
  goal: 'kontroll 6: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 5.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (10) → rääkimine üks-ühele (5) → tulemus (4).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimine paaris (üks müüja, teine ostja; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija vaatab oma kahte nõrgemat rida juhendis ja kirjutab, mida ta Harjutas kordab.',
  errors: ['kuulamisel kirjutatakse terve lause — piisab 1–2 sõnast', 'kirjutamisel puudub üks neljast punktist', 'rääkimisel „kaks liitri” → kaks liitrit'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 026 listening: what I eat and drink
  'a2-026': retire(OLD['a2-026'], {
    title: 'Mida sa sööd ja jood?',
    canDo: 'Ma räägin, mida ma söön ja joon ning mis mulle maitseb (söön leiba, mulle maitseb leib), ja tutvustan oma toidupäeva pildi järgi.',
    teacherPage: P026,
    discover: [
      teach(B.review('026_d_review', [['Mis kell on sinu lähim pood avatud?', 'a2-024'], ['Mis on sinu köögis? Mis on külmkapis?', 'a2-016'], 'Mida sa hommikul sööd ja jood?']), planNote(P026)),
      tag(v6(B.vocab('026_d_vocab', 'Tunni sõnad.', ['leib — хлеб', 'juust — сыр', 'piim — молоко', 'liha — мясо', 'kala — рыба', 'puder — каша', 'köögiviljad — овощи', 'puuviljad — фрукты', 'jook — напиток', 'maitsema — нравиться на вкус']),
        { review: ['hommikusöök', 'tavaliselt', 'köök'] }), { topic: ['maitsema', 'taimetoitlane', 'jogurt'] }),
      twice(teach(tag(B.listening('026_d_radio', 'Raadio küsib: mida te sööte?', 'Kuula kaks korda. Kirjuta lünka üks sõna.', [
        'Ülle: Tere! Siin on raadio „Linna hääl”. Täna küsime: mida te hommikusöögiks sööte ja joote?',
        'Aino: Mina söön tavaliselt putru. Ma joon ka tassi kohvi piimaga.',
        'Ülle: Kas teile meeldib eesti toit?',
        'Aino: Jah! Mulle maitseb must leib. Ma söön leiba iga päev.',
        'Kalju: Mina hommikul ei söö. Ma joon ainult kaks tassi kohvi.',
        'Kalju: Lõunal söön ma tööl suppi. Mulle ei maitse kala, aga liha ma söön.',
        'Liina: Mina olen taimetoitlane. Ma ei söö liha ega kala.',
        'Liina: Hommikul söön ma jogurtit ja puuvilju. Mulle meeldivad õunad.',
        'Liina: Õhtul joon ma teed. Kohvi ma ei joo.',
        'Ülle: Ja kus te sööte?',
        'Kalju: Kodus, köögis. Meie köök on väike, aga soe.',
        'Ülle: Aitäh! Head isu kõigile!',
      ], ['Aino sööb hommikul [putru].', 'Ainole maitseb must [leib].', 'Kalju joob hommikul kaks tassi [kohvi].', 'Lõunal sööb Kalju tööl [suppi].', 'Kaljule ei maitse [kala].', 'Liina ei söö liha ega [kala].', 'Liinale meeldivad [õunad].', 'Õhtul joob Liina [teed].'], 'g_listen'), { task: 'L04' }),
      'Kuulamisstrateegia (enne esimest kuulamist): „Ennusta: mida inimesed hommikul söövad?” Esimesel korral kirjutab õpilane ainult toidud, teisel korral kontrollib vormi (putru, kohvi, teed — aga maitseb leib). Vanad sõnad: hommikusöök, tavaliselt, köök.')),
      B.notice('026_d_notice', 'Märka: söön leiba, aga mulle maitseb leib', [
        'Mida? sööma, jooma + osastav: ma söön **leiba**, **juustu**, **putru**',
        'ma joon **kohvi**, **teed**, **vett** · eitus: ma ei joo **piima**',
        'Mis? maitseb, meeldib + nimetav: mulle maitseb **leib**, talle meeldib **kohv**',
        'Mitu: ma söön **õunu**, aga mulle meeldivad **õunad**',
        'Küsi: Mida sa sööd? — Mis sulle maitseb?',
        'Vene keeles „я ем хлеб” — eesti keeles ma söön leiba (osastav, mitte „söön leib”).',
      ], 'full'),
      teach(tag(B.rolecards('026_d_fridge', 'Proovi kohe: kolm külmkappi.', 'Vaata pilti. Ütle, kes mida sööb. Kelle külmkapp see on?',
        'Sina räägid külmkappidest 1 ja 2. Ütle iga külmkapi kohta kaks lauset: Selle inimese külmkapis on … Ta sööb … ja joob … Siis küsi B-lt: kelle külmkapp see on? Kas B arvas õigesti?',
        'Kuula A-d ja vali inimene: Rasmus (sportlane), Leida (70, armastab kooki) või Eva (ei söö liha). Siis räägi sina külmkapist 3: mida see inimene sööb, mida ta ei söö? A arvab, kelle külmkapp see on.',
        ['Külmkapis 1 on …', 'Ta sööb … ja joob …', 'Kelle külmkapp see on?'], ['See on … külmkapp, sest …', 'Ta ei söö …', 'Külmkapis 3 on …']), { task: 'S06', level: 3, fluency: true }),
      'Üks-ühele: õpilane räägib külmkappidest 1 ja 2, õpetaja arvab; siis räägib õpetaja külmkapist 3 ja õpilane arvab. Pildil on toidud algvormis (liha, munad, piim), nii et õpilane teeb ise osastava: 1 = Rasmus (sööb liha ja mune, joob piima ja vett), 2 = Eva (sööb porgandeid, õunu ja juustu, joob mahla, liha ei söö), 3 = Leida (sööb kooki, kala, moosi ja võid). Paranda ainult osastavat.'),
    ],
    practice: [
      tag(B.gaps('026_p_gaps', 'Mida? Mis?', 'Kirjuta sõna õiges vormis.', [
        'Hommikul ma söön [leiba] ja [juustu]. (leib; juust)',
        'Lapsed söövad [putru]. (puder)',
        'Ma joon [kohvi], aga ma ei joo [piima]. (kohv; piim)',
        'Pärast trenni joon ma [vett]. (vesi)',
        'Mulle maitseb must [leib]. (Ma söön leiba.)',
        'Ma söön [õunu]. Mulle meeldivad [õunad]. (õun)',
        'Talle meeldib [kohv]. (Ta joob kohvi.)',
        'Sinu kord: mida sa hommikul sööd ja jood? Ma söön [leiba|putru|juustu|muna|õuna|kooki|salatit|võileiba] ja joon [kohvi|teed|piima|vett|mahla]. (sina ise)',
      ], '', 'half'), { task: 'G03' }),
      teach(tag(v6(B.choice('026_p_pron', 'Hääldusnurk: õ, ä, ö, ü.', 'Kuula sõna ja vali. Siis räägi üks lause kaasa.', [
        ['Sõna 1', 'või', 'vöö'],
        ['Sõna 2', 'söö', 'soo'],
        ['Sõna 3', 'jää', 'jaa'],
        ['Sõna 4', 'küla', 'kõla'],
      ], 'half', 'g_listen'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 5 min. Näita suu kuju: õ — huuled laiad, keel taga; ö ja ü — huuled ümarad; ä — suu lahti. Ütle igast reast võtmes oleva sõna (või, söö, jää, küla); õpilane valib. Siis varjutamine: loe „Ma söön hommikul putru ja joon teed.”, õpilane räägib kohe kaasa, kaks korda. Vene keelt kõnelejal: õ ei ole „ы”, ä on lahtisem kui „э”, öö ja üü on pikad.'),
      teach(why(B.transformation('026_p_neg', 'Ei, ma ei söö!', 'Sõber eksib. Kirjuta eitav lause.', [
        ['Sa sööd hommikul putru.', 'Ei, ma ei …', 'Ei, ma ei söö hommikul putru.'],
        ['Sa jood õhtul kohvi.', 'Ei, ma ei …', 'Ei, ma ei joo õhtul kohvi.'],
        ['Sulle maitseb kala.', 'Ei, mulle ei …', 'Ei, mulle ei maitse kala.'],
        ['Sa sööd liha.', 'Ei, ma ei …', 'Ei, ma ei söö liha.'],
        ['Sulle meeldivad porgandid.', 'Ei, mulle ei …', 'Ei, mulle ei meeldi porgandid.'],
        ['Sa jood piima.', 'Ei, ma ei …', 'Ei, ma ei joo piima.'],
        ['Sa jood hommikul teed.', 'Ei, ma ei …', 'Ei, ma ei joo hommikul teed.'],
        ['Sulle meeldib juust.', 'Ei, mulle ei …', 'Ei, mulle ei meeldi juust.'],
      ]), [
        'ei + söö; putru jääb osastavasse.',
        'ei + joo; kohvi jääb osastavasse.',
        'ei + maitse; kala on nimetav (mis?).',
        'ei + söö; liha (osastav = algvorm).',
        'ei + meeldi (ka mitmuses); porgandid on nimetav.',
        'ei + joo; piima (osastav).',
        'ei + joo; teed jääb osastavasse.',
        'ei + meeldi; juust on nimetav (mis?).',
      ]), 'Üks-ühele: õpilane kirjutab ja loeb lause ette; siis ütleb ta ühe tõese lause enda kohta („Ma ei joo …”).'),
      teach(tag(B.rolecards('026_p_cards', 'Eksaminurk: küsimuskaart „Toit”.', 'A küsib märksõnade järgi, B vastab. Siis vahetage.',
        'Sa küsid. Märksõnad: hommikusöök? lemmiktoit? mida ei söö? turg või pood? kohvik? Küsi iga märksõna kohta üks küsimus.',
        'Sa vastad täislausega ja lisad ühe detaili: kus, millal või miks. Siis küsid sina. Märksõnad: lõuna? jook? magus? kodus süüa? külaline?',
        ['Mida sa … sööd?', 'Kas sa …?'], ['Ma söön …, sest …', 'Mulle maitseb …']), { harno: 'S2', task: 'S03', fluency: true }),
      'Üks-ühele: nagu Harno A2 rääkimise 2. osas. Õpetaja küsib viis küsimust, õpilane vastab ja lisab detaili; siis küsib õpilane õpetajalt teise kaardi järgi. Kokku 5–6 minutit, hinda nagu eksamil.'),
    ],
    transfer: [
      B.text('026_t_sit', 'Olukord: meie rühma toidupäev', 'Teie rühm teeb seinale plakati „Mida me sööme?”. Iga õppija näitab ühte toidupilti oma telefonist või joonistab oma taldriku. Ta räägib 45–60 sekundit: mis see on, millal ta seda sööb ja mis talle maitseb. Kaaslased küsivad kaks küsimust.'),
      teach(tag(v6(B.speaking('026_t_plate', 'Minu taldrik.', 'Näita pilti ja räägi 45–60 sekundit. Siis vasta kahele küsimusele.', [
        'Mis toit see on?',
        'Millal ja kus sa seda sööd?',
        'Mida sa selle kõrvale jood?',
        'Mis sulle maitseb? Mida sa ei söö?',
      ], [45, 60]), {
        taskType: 'presentation', realAddressee: 'rühma kaaslased (plakat „Mida me sööme?”)',
        support: ['See on minu … (hommikusöök, lõuna, õhtusöök).', 'Ma söön seda tavaliselt …, ma joon selle kõrvale …', 'Mulle maitseb …, aga ma ei söö …'],
        stretch: 'Võrdle oma toitu kodumaa toiduga: mis on sama, mis on teistsugune?',
      }), { task: 'S15', main: true, level: 4 }),
      'Üks-ühele: õpilane näitab telefonist pilti (või joonistab taldriku) ja räägib 45–60 sekundit; õpetaja küsib kaks küsimust („Kas sa teed seda ise?”, „Mis see maksab?”). Abikaart: kolm lausealgust, kui õpilane jääb vait (märgi, et seda kasutati). Lisaväljakutse: võrdlus kodumaaga. Rühmas: kaaslased küsivad, õpetaja märgib osastava vead.'),
      exitCheck(tag(B.speaking('026_t_exit', 'Väljumine: minu toidupäev.', 'Ütle 30 sekundiga: mida sa sööd ja jood ühel päeval?', [
        'Mida sa sööd hommikul ja lõunal?',
        'Mida sa jood? Mis sulle ei maitse?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true })),
      homeTask(teach(v6(tag(B.examWriting('026_t_home', 'Kodus: minu eesti keele võrgustik.', 'Vaata üht eestikeelset toidulehte. Kirjuta 25–40 sõna. Harjuta → moodul 6.', 'teade', {
        situation: 'Vaata üht päris eestikeelset toidulehte, nt „Toitumine.ee” (https://toitumine.ee) või oma poe retseptilehte. Kirjuta oma meediapäevikusse.',
        points: ['mida sa vaatasid', 'üks uus toidusõna sellelt lehelt', 'mis toit või retsept sulle meeldis', 'kas sa soovitad seda lehte kaaslasele ja miks'],
        words: [25, 40],
      }), { task: 'W02' }), { mediaLog: true, lines: 15 }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise ühe päris eestikeelse lehe (lehte sisse ei kopeerita) ja kirjutab neli punkti. Järgmisel tunnil loeb ta oma uue sõna ette. Harjuta → moodul 6: sõnad ja vormid (10 min).')),
      teach(selfcheck('026_t_self', ['Ma ütlen osastavas: söön leiba, joon kohvi, ei joo piima.', 'Ma ütlen nimetavas: mulle maitseb leib, meeldivad õunad.', 'Ma räägin oma toidupäevast 45–60 sekundit.'], 'Tund 26 on läbitud'), 'Üks-ühele: õpilane hindab end kolmel real; õpetaja ütleb oma hinde samale reale ja võrdlete. Õpilane kirjutab ühe oma lause tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 027 reading: quantities at the market
  'a2-027': retire(OLD['a2-027'], {
    title: 'Kilo kartuleid, palun!',
    canDo: 'Ma räägin turul müüjaga ja ostan toitu nii, et raha jätkub: ütlen koguseid osastavaga (kaks liitrit piima, kilo kartuleid) ja loen turu pakkumisi.',
    teacherPage: P027,
    discover: [
      teach(B.review('027_d_review', [['Mis sulle maitseb ja mida sa ei söö?', 'a2-026'], ['Mis on sinu kodu lähedal: pood või turg?', 'a2-019'], 'Mida sa sel nädalal poest ostad?']), planNote(P027)),
      tag(v6(B.vocab('027_d_vocab', 'Tunni sõnad.', ['kilo — килограмм', 'liiter — литр', 'pool — половина', 'pakk — пачка', 'pudel — бутылка', 'purk — банка', 'tükk — штука', 'natuke — немного', 'odav — дешёвый', 'kallis — дорогой']),
        { review: ['pood', 'turg', 'maksma'] }), { topic: ['purk', 'päts', 'pakkumine', 'meepurk', 'kilekott', 'pagar'] }),
      teach(tag(B.speaking('027_d_cold', 'Proovi kohe: osta toitu.', 'Osta õpetajalt supi jaoks neli asja. Ilma abita.', [
        'Mida sa tahad osta?',
        'Kui palju: kilo, liiter, mitu tükki?',
        'Mis see maksab? Kuidas sa maksad?',
      ], [45, 60]), { task: 'S01', level: 3 }),
      'MOODULI KÜLM ÜLESANNE (2–3 min, enne lugemist ja reeglit): õpetaja on müüja, õpilane ostab ilma abita; õpetaja ei aita ega paranda. Pane kirja kolm märget: kas kogus + osastav on õige (kilo kartuleid, liiter piima), kas õpilane küsib hinda, kas ta on viisakas (palun, aitäh). Kontrolli 6 rääkimise 1. osa on selle paralleel (teine toit, samad kriteeriumid) — võrdle.'),
      teach(tag(B.reading('027_p_flyer', 'Turu pakkumised.', 'Loe turu pakkumisi. Vasta ühe-kolme sõnaga.', 'Kase turg: nädala pakkumised',
        'Kase turg on avatud teisipäevast pühapäevani kella kaheksast kolmeni. Pood „Pihlakas” on turu kõrval.\n\nSel nädalal on head hinnad! Kilo kartuleid maksab 80 senti. Kilo porgandeid maksab üks euro. Kümme muna maksab kaks eurot ja viiskümmend senti. Liiter piima maksab 1,20 eurot.\n\nMeepurk maksab kuus eurot, aga kaks purki maksavad ainult kümme eurot. Leiba müüb pagar Tiit: päts musta leiba maksab kaks eurot.\n\nKui ostad üle kahekümne euro, saad kilo õunu tasuta. Kotti too ise: turul ei ole kilekotte. Maksta saab sularahas ja kaardiga. Laupäeval kell kümme saab proovida uut juustu.',
        [['Mis päeval on turg kinni?', 'esmaspäeval'], ['Kus on pood „Pihlakas”?', 'turu kõrval'], ['Kui palju maksab kilo kartuleid?', '80 senti|kaheksakümmend senti'], ['Mis maksab kaks eurot ja viiskümmend senti?', 'kümme muna|munad'], ['Kui palju maksavad kaks meepurki?', 'kümme eurot|10 eurot'], ['Millal saad õunu tasuta?', 'üle kahekümne euro|üle 20 euro'], ['Mida pead turule kaasa võtma?', 'koti|kotti|oma koti'], ['Kas turul saab maksta kaardiga?', 'jah|saab'], ['Mida saab laupäeval proovida?', 'uut juustu|juustu']]), { task: 'R15' }),
      'Lugemisstrateegia (üks lause enne lugemist): „Otsi numbreid: mis maksab kui palju?” Üks-ühele: õpilane joonib alla kõik kogused (kilo kartuleid, kümme muna, liiter piima, päts leiba) — need on reegli näited. Vanad sõnad: pood, turg, maksma.'),
      B.notice('027_d_notice', 'Märka: kui palju? → osastav', [
        'Arv + ainsuse osastav: kaks **liitrit**, kolm **porgandit**, viis **tomatit**',
        'Mõõt + aine: liiter **piima**, pakk **võid**, päts **leiba**',
        'Mõõt + mitu tükki: kilo **kartuleid**, kilo **õunu**',
        'Pool kilo, natuke, palju + osastav: pool kilo kapsast, natuke soola',
        'Aga: üks liiter, üks muna (üks + nimetav)',
        'Küsi: Kui palju maksab kilo …? Mitu … on vaja?',
        'Vene keeles „два литра молока” — eesti keeles kaks liitrit piima (osastav).',
      ], 'half'),
    ],
    practice: [
      tag(B.gaps('027_p_gaps', 'Kui palju?', 'Kirjuta kogus ja toode õiges vormis.', [
        'Palun kaks [liitrit] [piima]. (liiter; piim)',
        'Supi jaoks on vaja kolm [porgandit]. (porgand)',
        'Osta ka kilo [kartuleid]. (kartul)',
        'Mul on vaja pakk [võid] ja päts [leiba]. (või; leib)',
        'Turult ostan kilo [õunu] ja viis [tomatit]. (õun; tomat)',
        'Sinu kord: mida sul on poes vaja? Mul on vaja kilo [kartuleid|õunu|tomateid|porgandeid|banaane] ja pakk [võid|juustu|kohvi|teed|piima]. (sina ise)',
      ], '', 'half'), { task: 'G08' }),
      teach(half(v6(tag(B.dictation('027_p_dict', 'Etteütlus ja hääldus: pikk ja lühike.', 'Kuula lauset, korda valjusti ja kirjuta. Märka pikka häälikut.', [
        'Palun kaks liitrit piima.',
        'Osta kilo kartuleid ja pakk võid.',
        'Päts leiba maksab kaks eurot.',
        'Mul on vaja natuke soola.',
        'Kümme muna on kapis.',
      ], 5), { task: 'L08' }), { pronunciation: 'välted' })),
      'Hääldusnurk + etteütlus, 6 min. Enne: ütle paarid liiter – liitrit, pakk – paki, kapis – kapp; õpilane kordab ja ütleb, kumb on pikem. Siis loe iga lause kaks korda; õpilane kordab valjusti ja kirjutab. Kontrolli topelttähti: liitrit, pakk, kapis, natuke (üks t).'),
      teach(tag(B.adsmatch('027_p_signs', 'Eksaminurk: sildid ja pakendid.', 'Loe silte. Mis silt aitab? Kirjuta täht.', [
        ['A. Piimapakk', 'Piim, 1 liiter. Hoia külmkapis. Ava pakk ja joo kolme päevaga.'],
        ['B. Silt puuviljade juures', 'Kaalu ise! Pane kott kaalule ja vajuta numbrit.'],
        ['C. Küpsiste pakk', 'Kaeraküpsised. Selles on pähkleid. Hoia kuivas kohas.'],
        ['D. Silt kassa kohal', 'Kiirkassa: kuni 10 toodet. Ainult kaardiga.'],
        ['E. Silt leiva riiulil', 'Eilne leib: pool hinda!'],
      ], [
        ['Sa tahad maksta sularahas. Kuhu sa ei lähe?', 'D'],
        ['Laps ei tohi pähkleid süüa. Mida peab lugema?', 'C'],
        ['Piim on lahti esmaspäevast. Kas neljapäeval võib juua?', 'A'],
        ['Sa tahad odavat leiba.', 'E'],
        ['Sa ostad õunu. Kust saad hinnasildi?', 'B'],
        ['Sul on korvis ainult kolm asja ja kiire.', 'D'],
        ['Kus küpsiseid hoida?', 'C'],
      ]), { harno: 'R3', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 3. osas (sildid, pakendid). 5 min, ilma abita; siis kontroll: miks just see silt? Õpilane ütleb sildilt ühe sõna, mis aitas.'),
    ],
    transfer: [
      B.text('027_t_sit', 'Olukord: turul', 'Laupäeval teete kaaslasega suppi neljale inimesele. Sul on 10 eurot ja ostunimekiri. Sa lähed turule. Müüja on õpetaja või kaaslane. Vaata pilti: seal on hinnad. Kõik ei lähe nii, nagu plaanisid.'),
      teach(tag(v6(B.rolecards('027_t_market', 'Turuleti juures.', 'Vaata pilti. A ostab, B müüb. Siis vahetage.',
        'Sa ostad. Sinu nimekiri: kilo kartuleid, pool kilo porgandeid, üks kapsas, kümme muna, liiter piima. Raha on 10 eurot. Ütle kogus, küsi hinda ja maksa. Kui midagi ei ole, vali muu.',
        'Sa müüd. Vaata pildilt hindu. Küsi: Mida te soovite? Kui palju? Kas veel midagi? Lõpus ütle summa.',
        [], []), {
        taskType: 'roleplay', hiddenInfo: true,
        support: ['Palun kilo … ja pool kilo …', 'Kui palju maksab …?', 'Kas teil on …? Siis võtan …'],
        stretch: 'Sul on ainult 8 eurot: muuda nimekirja ja ütle müüjale, miks.',
      }), { task: 'S05', main: true, level: 4 }),
      'Üks-ühele: õpetaja on müüja. Varjatud info (ütle alles ostu ajal): munad on täna otsas; piima on ainult pooleliitristes pudelites (0,70 €) — õpilane peab ütlema „kaks pudelit piima”; kapsas maksab täna 1,50 € (pildil 1 €). Õige summa ilma munadeta: 0,80 + 0,50 + 1,50 + 1,40 = 4,20 €. Kui õpilane ei küsi hinda, ütle summa valesti ja vaata, kas ta kontrollib. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: 8 eurot. Siis vahetage: õpilane müüb, õpetaja ostab ja ütleb ühe koguse valesti („kaks kilo kartulid”).'),
      homeTask(teach(tag(v6(B.writing('027_t_home', 'Kodus: minu ostunimekiri.', 'Kirjuta oma toidu ostunimekiri lausetega. Siis Harjuta → moodul 6.', [4, 6], ['kilo', 'liitrit'], 1), { lines: 10 }), { task: 'W06' }),
        'Kodutöö: 4–6 lauset (25–45 sõna): mis toit, mida ja kui palju on vaja, mis see umbes maksab. Harjuta → moodul 6: kogused ja osastav (10 min). Järgmise tunni „Mäletad?” küsib seda.')),
      half(exitCheck(tag(B.speaking('027_t_exit', 'Väljumine: minu ostukorv.', 'Ütle 30 sekundiga: mida sa ostad ja kui palju?', [
        'Mida sa ostad ja kui palju?',
        'Kui palju see maksab? Mis on otsas?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('027_t_self', ['Ma ütlen koguse: kaks liitrit piima, kilo kartuleid.', 'Ma küsin hinda ja ütlen summa.', 'Ma ostan nii, et raha jätkub.'], 'Tund 27 on läbitud'), 'Üks-ühele: õpetaja ütleb, kas „müüja” sai kõigest aru; õpilane hindab kolme rida ja kirjutab ühe koguse lause tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 028 reading: ordering in a café
  'a2-028': retire(OLD['a2-028'], {
    title: 'Mida te soovite?',
    canDo: 'Ma loen kohviku menüüd, tellin endale ja teisele (Ma soovin suppi. Palun mulle üks tee.) ja kirjutan rühma kohvikujuhti lühikese kaardi.',
    teacherPage: P028,
    discover: [
      teach(B.review('028_d_review', [['Mida sa ostad supi jaoks ja kui palju?', 'a2-027'], ['Mis kell sa tavaliselt lõunat sööd?', 'a2-011'], 'Kas sa käid kohvikus? Mida sa seal jood?']), planNote(P028)),
      tag(v6(B.vocab('028_d_vocab', 'Tunni sõnad.', ['menüü — меню', 'soovima — желать', 'tellima — заказывать', 'supp — суп', 'magustoit — десерт', 'kook — пирог', 'klaas — стакан', 'tass — чашка', 'otsas — закончился', 'tasuta — бесплатно']),
        { review: ['avatud', 'kesklinn', 'vastas'] }), { topic: ['menüü', 'taimetoit', 'päevasupp', 'omlett', 'juustupirukas', 'seenesupp', 'kaerapuder', 'teenindaja'] }),
      teach(tag(B.reading('028_d_menu', 'Kohviku menüü.', 'Loe menüüd. Vasta ühe-kolme sõnaga.', 'Kohvik Lumi',
        'Kohvik Lumi on kesklinnas, raamatukogu vastas. Oleme avatud iga päev kella kaheksast neljani. Hommikul on meil vaikne, lõunal on palju inimesi.\n\nHommikusöök kella kaheksast üheteistkümneni: kaerapuder moosiga 3,50 €, omlett juustuga 4,90 €.\n\nLõuna kella üheteistkümnest neljani. Päevasupp on täna seenesupp, see maksab 4,50 €. Kanasupp maksab 5 €. Kala kartulitega maksab 8,90 €. Taimetoit: juustupirukas salatiga 6 €.\n\nMagustoit: õunakook 3 €, pannkoogid moosiga 3,50 €.\n\nJoogid: kohv 2,20 €, tee 1,80 €, mahl 2,50 €. Klaas vett on tasuta. Leib on supi kõrvale tasuta.\n\nKas sul on allergia? Küsi teenindajalt! Meie teenindajad räägivad eesti, vene ja inglise keelt.',
        [['Kus kohvik asub?', 'raamatukogu vastas|kesklinnas'], ['Mis on täna päevasupp?', 'seenesupp'], ['Mis toit sobib taimetoitlasele?', 'juustupirukas salatiga|juustupirukas'], ['Kui palju maksab tee?', '1,80 €|1,80 eurot|1,80'], ['Mis on tasuta?', 'vesi ja leib|klaas vett|vesi|leib'], ['Mis kellani saab hommikusööki?', 'üheteistkümneni|kella üheteistkümneni|11-ni']]), { task: 'R08' }),
      'Lugemisstrateegia (üks lause enne lugemist): „Silmitse kõigepealt pealkirju: hommikusöök, lõuna, joogid.” Üks-ühele: õpilane ütleb enne küsimusi, mida ta ise tellib ja mis see maksab. Vanad sõnad: avatud, kesklinn, vastas.'),
      B.notice('028_d_notice', 'Märka: kuidas tellida?', [
        'Ma soovin + osastav: Ma soovin **suppi**, **teed**, **salatit**.',
        'Palun mulle üks + nimetav: Palun mulle üks **supp**, üks **tee**.',
        'Kogus + osastav: tass **kohvi**, klaas **vett**, tükk **kooki**.',
        'Küsi: Kas teil on taimetoitu? Mis selles supis on?',
        'Vene keeles „мне, пожалуйста, чай” — eesti keeles palun mulle üks tee (nimetav).',
      ], 'half'),
      half(teach(tag(B.rolecards('028_d_three', 'Proovi kohe: kolm klienti.', 'Vaata pilti. A tellib klientide eest, B on teenindaja.',
        'Sa oled kliendid 1, 2 ja 3. Vaata pildilt, mida iga klient tahab. Telli viisakalt ja küsi hinda.',
        'Sa oled teenindaja. Kirjuta tellimused üles ja ütle hind menüü järgi. Küsi: Kas veel midagi? Siis vahetage.',
        ['Ma soovin …', 'Palun mulle üks …'], ['Mida te soovite?', 'See maksab …']), { task: 'S13', level: 3 }),
      'Üks-ühele: õpilane tellib kolme kliendi eest, õpetaja on teenindaja ja kirjutab. Pildil on toidud algvormis (tee, õunakook, seenesupp, leib, kohv, mahl), nii et õpilane valib ise vormi: 1 = Palun mulle üks tee ja tükk õunakooki. 2 = Ma soovin seenesuppi ja leiba (liha ei taha). 3 = Palun kaks tassi kohvi ja üks mahl. Siis vahetage.')),
    ],
    practice: [
      tag(B.gaps('028_p_gaps', 'Telli kohvikus.', 'Telli: kirjuta sõna õiges vormis.', [
        'Ma soovin [suppi] ja [salatit]. (supp; salat)',
        'Palun mulle üks [supp] ja üks [tee]. (Ma soovin suppi ja teed.)',
        'Palun tass [kohvi] ja klaas [vett]. (kohv; vesi)',
        'Palun üks tükk [kooki]. (kook)',
        'Ma soovin ka [teed]. (tee)',
        'Sinu kord: telli kohvikus. Ma soovin [kohvi|teed|suppi|salatit|kooki|vett|mahla|võileiba]. (sina ise)',
      ], '', 'full'), { task: 'G03' }),
      teach(tag(v6(B.choice('028_p_pron', 'Hääldusnurk: küsimus või palve?', 'Kuula õpetajat. Vali: küsimus või palve. Siis korda.', [
        ['Lause 1', 'küsimus', 'palve'],
        ['Lause 2', 'palve', 'küsimus'],
        ['Lause 3', 'küsimus', 'palve'],
        ['Lause 4', 'palve', 'küsimus'],
      ], 'half', 'g_listen'), { pronunciation: 'intonatsioon' }), { task: 'G13' }),
      'Hääldusnurk, 5 min. Loe: 1 „Kas teil on taimetoitu?” 2 „Palun mulle üks tee.” 3 „Mis selles supis on?” 4 „Arve, palun.” Õpilane valib, siis kordab iga lause kaks korda (varjutamine). Eesti küsimus läheb lõpus alla, nagu palvegi — mitte üles nagu vene „У вас есть…?”. Viisakus tuleb sõnast „palun” ja rahulikust häälest.'),
      half(teach(tag(B.rolecards('028_p_cafe', 'Kohvikus Lumi.', 'A on klient, B teenindaja. Kasutage menüüd. Siis vahetage.',
        'Sa oled näljane, aga sul on ainult 8 eurot. Sa ei söö liha. Telli lõuna ja jook. Küsi, mis supis on.',
        'Sa oled teenindaja. Täna on kala otsas. Küsi: Mida te soovite? Kas veel midagi? Ütle hind ja „Head isu!”',
        ['Ma soovin …', 'Mis selles supis on?'], ['Kahjuks on … otsas.', 'Kokku on … eurot.']), { task: 'S12', fluency: true }),
      'Üks-ühele: õpetaja on teenindaja; õpilane tellib 8 euro eest ilma lihata (seenesupp 4,50 + tee 1,80 = 6,30 või juustupirukas 6 € + vesi). Teisel korral kiiremini; siis vahetage.')),
      teach(tag(v6(B.examWriting('028_p_invite', 'Eksaminurk: kutse sõbrale.', 'Kutsu sõber kohvikusse Lumi. Kirjuta 35–50 sõna.', 'kutse', {
        situation: 'Sinu sõber tuleb laupäeval kesklinna. Ta ei söö liha ja ei joo kohvi. Vaata menüüd.',
        points: ['kuhu ja mis kell te lähete', 'kus kohvik asub', 'mida sõber seal süüa ja juua saab', 'kui palju see umbes maksab'],
        words: [35, 50], opening: 'Tere!',
      }), { lines: 16 }), { harno: 'W2a' }),
      'Eksaminurk tunnis (Harno A2 kirjutamise 2. osa: kutse ≥ 30 sõna), 8 min, ilma abita. Kontrolli 6 kirjutamine on selle paralleel (uus kohvik, samad neli punkti). Üks-ühele: õpetaja on sõber ja vastab kutsele ühe küsimusega.'),
    ],
    transfer: [
      B.text('028_t_sit', 'Olukord: meie kohvikujuht', 'Teie rühm teeb uutele õppijatele „Kohvikujuhi”: head kohvikud kooli lähedal. Iga õppija kirjutab ühe kohviku kaardi: kus see on, millal on avatud, mida tellida ja mis see maksab. Kaaslane loeb kaarti ja küsib ühe küsimuse. Kaardid pannakse seinale.'),
      teach(tag(v6(B.examWriting('028_t_review', 'Kohvikujuht: minu kohvik.', 'Kirjuta ühe kohviku kaart, 30–45 sõna.', 'teade', {
        situation: 'Vali kohvik oma linnas või kohvik Lumi. Kaart läheb rühma kohvikujuhti.',
        points: ['kus kohvik asub ja millal on avatud', 'mida seal tellida', 'mis see maksab', 'kellele sa seda soovitad ja miks'],
        words: [30, 45],
      }), {
        taskType: 'project', peerReply: true, realAddressee: 'rühma kaaslased (kohvikujuht seinal)',
        support: ['Kohvik … asub …', 'Seal on avatud kella …st kella …ni.', 'Ma soovitan …, sest …'],
        stretch: 'Lisa üks hoiatus: mis on kallis või mida seal ei ole.',
      }), { task: 'W05', main: true }),
      'Kirjutamine tunnis, 8 min. Siis kaaslase vastus (mooduli kaaslase vahetus): kaardid liiguvad paremale, kaaslane loeb ja kirjutab alla ühe küsimuse või „kaks tärni ja üks soov” (kas kõik neli punkti on olemas?). Üks-ühele: õpetaja on kaaslane ja küsib ühe küsimuse. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: hoiatus.'),
      homeTask(teach(tag(B.speaking('028_t_home', 'Kodus: soovita kohvikut.', 'Salvesta 45 sekundit: soovita oma kohvikut. Siis Harjuta → moodul 6.', [
        'Mis kohvik see on ja kus see asub?',
        'Mida sa seal tellid? Mis see maksab?',
        'Kellele sa seda soovitad ja miks?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: kohvikujuhi kaart suuliselt, ilma kaarti vaatamata. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 6: tellimine (10 min).')),
      exitCheck(tag(v6(B.writing('028_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks lause oma kaardist uuesti, kaaslase küsimuse järgi.', [1, 2]), { lines: 9 }), { task: 'W10', level: 3 })),
      teach(selfcheck('028_t_self', ['Ma tellin: Ma soovin suppi. Palun mulle üks tee.', 'Ma ütlen koguse: tass kohvi, klaas vett.', 'Minu kaardis on kõik neli punkti ja kaaslane saab aru.'], 'Tund 28 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas tema kui kaaslane leidis kaardist kõik neli punkti. Õpilane kirjutab ühe tellimuse lause tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 029 listening: the order and the bill (the module's last teaching lesson)
  'a2-029': retire(OLD['a2-029'], {
    title: 'Arve, palun!',
    canDo: 'Ma saan aru telefoni tellimusest ja hindadest, kontrollin arvet (kohv piimaga, tee ilma suhkruta) ja kirjutan ilma abita rühma lõunatellimuse.',
    teacherPage: P029,
    discover: [
      teach(B.review('029_d_review', [['Mida sa kohvikus tellid? Ütle viisakalt.', 'a2-028'], ['Kas sul on tihti külalisi? Mida sa neile pakud?', 'a2-018'], 'Kuidas sa maksad: kaardiga või sularahas?']), planNote(P029)),
      tag(v6(B.vocab('029_d_vocab', 'Tunni sõnad.', ['euro — евро', 'sent — цент', 'kokku — всего', 'arve — счёт', 'viga — ошибка', 'suhkur — сахар', 'sidrun — лимон', 'koor — сливки', 'ilma — без', 'muutma — изменять']),
        { review: ['kaart', 'kassa', 'külaline'] }), { topic: ['allergia', 'tellimus', 'kliendikaart', 'juustupirukas', 'seenesupp'] }),
      twice(teach(tag(B.examListen('029_p_change', 'Eksaminurk: tellimus telefonis.', 'Kuula telefonikõnet kaks korda. Õige või vale?', 'truefalse', [
        'Teenindaja: Kohvik Lumi, tere!',
        'Tiina: Tere! Siin on Tiina. Ma soovin tellida lõunat kaasa. Meil on täna kolm külalist.',
        'Teenindaja: Palun. Mida te soovite?',
        'Tiina: Kaks seenesuppi ja üks juustupirukas. Ja kaks kohvi piimaga.',
        'Teenindaja: Kas veel midagi?',
        'Tiina: Oot, ma muudan tellimust. Üks külaline ei joo kohvi. Palun üks kohv piimaga ja üks tee ilma suhkruta.',
        'Teenindaja: Selge. Kas pirukas on salatiga?',
        'Tiina: Jah, aga palun salat ilma sibulata.',
        'Teenindaja: Kokku on üheksateist eurot. Kas teil on kliendikaart?',
        'Tiina: Ei ole. Ma maksan kohapeal kassas, sularahas. Ma tulen kell pool üks.',
        'Teenindaja: Hästi. Leib on supi kõrvale tasuta. Nägemiseni!',
      ], [
        ['Tiina tahab süüa kohvikus laua ääres.', false],
        ['Tiinal on täna kolm külalist.', true],
        ['Tiina tellib kaks seenesuppi.', true],
        ['Lõpuks tellib Tiina kaks kohvi.', false],
        ['Tee on ilma suhkruta.', true],
        ['Salat on sibulaga.', false],
        ['Kõik maksab kokku üheksateist eurot.', true],
        ['Tiina maksab kaardiga.', false],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Eksaminurk nagu Harno A2 kuulamise 2. osas (õige / vale). Kuulamisstrateegia: „Loe väited enne läbi ja jooni alla numbrid ja sõnad ilma, kaks, kokku.” Esimesel korral märgib õpilane ainult kindlad vastused, teisel korral ülejäänud. Vanad sõnad: kaart (kliendikaart), kassa, külaline.')),
      B.notice('029_d_notice', 'Märka: -ga, ilma …-ta ja hind', [
        'Millega? kohv **piimaga**, tee **sidruniga**, pannkoogid **moosiga** (-ga)',
        'Ilma milleta? tee ilma **suhkruta**, salat ilma **sibulata**, kook ilma **kooreta**',
        'Hind: 2,20 € = kaks **eurot** kakskümmend **senti** · aga üks euro, üks sent',
        'Arvel on viga. Kokku on 19 eurot.',
        'Vene keeles „без сахара” — eesti keeles ilma suhkruta (lõpus -ta).',
      ], 'half'),
      teach(tag(B.speaking('029_d_bill', 'Proovi kohe: arvel on viga.', 'Vaata pilti. Leia kaks viga ja ütle need teenindajale.', [
        'Mis on arvel valesti?',
        'Mis on õige? Kui palju on kokku?',
        'Mida teenindaja nüüd teeb?',
      ], [45, 60]), { task: 'S10', level: 3 }),
      'Üks-ühele, ilma valmis fraasideta (mooduli viimane tund): õpetaja on teenindaja. Võti: tee on arvel suhkruga (tellitud ilma suhkruta); pannkooke on arvel kaks (tellitud üks); õige summa 9,00 + 2,20 + 1,80 + 3,50 = 16,50 €, mitte 20,00 €. Kui õpilane ütleb ainult „vale”, küsi: „Mis on õige?”'),
    ],
    practice: [
      teach(half(tag(B.table('029_d_rule', 'Millega? Ilma milleta?', 'Kirjuta mõlemad vormid.', 'Sõna, Millega? (-ga), Ilma milleta? (ilma …-ta)', [
        'suhkur | [suhkruga] | ilma [suhkruta]',
        'sidrun | [sidruniga] | ilma [sidrunita]',
        'sibul | [sibulaga] | ilma [sibulata]',
        'koor | [koorega] | ilma [kooreta]',
        'moos | [moosiga] | ilma [moosita]',
      ], 'g_notice'), { task: 'G02', level: 2 })),
      'Üks-ühele: õpilane täidab tabeli ja ütleb reegli ise: omastav (suhkru-, koore-) + -ga või ilma + omastav + -ta. Siis ütleb ta iga rea kohta ühe tellimuse („Palun tee ilma suhkruta.”).'),
      teach(tag(v6(B.choice('029_p_pron', 'Hääldusnurk: pikk ja lühike.', 'Kuula ja vali pikk või lühike sõna. Siis räägi kaasa.', [
        ['Sõna 1', 'kooki', 'koogi'],
        ['Sõna 2', 'tükki', 'tüki'],
        ['Sõna 3', 'kassa', 'kaasa'],
        ['Sõna 4', 'kala', 'kalla'],
      ], 'half', 'g_listen'), { pronunciation: 'välted' }), { task: 'L01' }),
      'Hääldusnurk, 5 min. Ütle igast reast võtmes oleva sõna (kooki, tükki, kassa, kala); õpilane valib. Selgita: topelttäht on pikk ja tugev (kooki, tükki, kassa), g on lühike (koogi); kaasa — pikk aa. Siis varjutamine: „Palun tee ilma suhkruta ja tükk kooki.”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(why(B.transformation('029_p_ilma', 'Muuda tellimust.', 'Klient muudab tellimust. Kirjuta uus lause.', [
        ['Palun kohv. (+ piim)', 'Palun kohv …', 'Palun kohv piimaga.'],
        ['Palun tee suhkruga. (– suhkur)', 'Palun tee …', 'Palun tee ilma suhkruta.'],
        ['Salat sibulaga, palun. (– sibul)', 'Salat …', 'Salat ilma sibulata, palun.'],
        ['Pannkoogid, palun. (+ moos)', 'Pannkoogid …', 'Pannkoogid moosiga, palun.'],
        ['Kohv maksab 2,20 €.', 'Kohv maksab kaks …', 'Kohv maksab kaks eurot kakskümmend senti.'],
        ['Tee maksab 1,80 €.', 'Tee maksab üks …', 'Tee maksab üks euro kaheksakümmend senti.'],
        ['Kook koorega, palun. (– koor)', 'Kook …', 'Kook ilma kooreta, palun.'],
        ['Pirukas maksab 6,50 €.', 'Pirukas maksab kuus …', 'Pirukas maksab kuus eurot viiskümmend senti.'],
        ['Sinu kohv või tee (+ / –)', 'Sinu kord: Palun …', 'Palun kohv piimaga.|Palun tee ilma suhkruta.|Palun kohv ilma suhkruta.'],
      ]), [
        '+ = -ga: piim → piimaga.',
        '– = ilma …-ta: suhkur → ilma suhkruta.',
        'sibul → ilma sibulata.',
        'moos → moosiga.',
        '2 € → kaks eurot, 20 senti → kakskümmend senti.',
        '1 € → üks euro (nimetav), 80 senti.',
        'koor → ilma kooreta.',
        '6 € → kuus eurot, 50 senti → viiskümmend senti.',
        'Sinu kord: sinu oma tellimus, -ga või ilma …-ta.',
      ]), 'Üks-ühele: õpilane kirjutab ja loeb lause ette; õpetaja on teenindaja ja kordab tellimuse.'),
      teach(tag(B.speaking('029_p_talk', 'Paaris: muuda tellimust.', 'Telli kohvikus Lumi ja muuda kaks asja. Paariline kordab.', [
        'Mida sa tellid süüa ja juua?',
        'Mida sa muudad: mis -ga, mis ilma …-ta?',
        'Kui palju see kokku maksab?',
        'Kuidas sa maksad: kaardiga või sularahas?',
        'Mis kell sa tuled?',
      ], [45, 60]), { task: 'S02', fluency: true }),
      'Paaris, ilma valmis fraasideta: A tellib ja muudab kaks asja, B on teenindaja, kordab tellimuse ühe veaga („kohv suhkruga”) ja ütleb summa menüü järgi (tund 28); A parandab. Siis vahetage, teisel korral kiiremini. Üks-ühele: õpetaja on teenindaja.'),
    ],
    transfer: [
      B.text('029_t_sit', 'Olukord: mooduli lõpulõuna', 'Reedel pärast tundi läheb teie rühm kohvikusse Lumi lõunale. Kohvik palub tellimuse ette. Te kirjutate selle kursuse vestlusesse. Üks kaaslane ei söö liha, ühel on piimaallergia. Igaühel on kuni 10 eurot. Kirjuta tellimus ilma abita.'),
      teach(tag(v6(B.examWriting('029_t_order', 'Rühma tellimus.', 'Kirjuta rühma tellimus, 30–45 sõna. Ilma antud alguseta.', 'teade', {
        situation: 'Kirjuta kursuse vestlusesse, mida rühm kohvikust Lumi tellib. Kaaslased kontrollivad ja vastavad.',
        points: ['mitu inimest tuleb ja mis kell', 'mida te tellite ja kui palju', 'mis on ilma lihata või ilma piimata', 'kui palju see umbes maksab'],
        words: [30, 45],
      }), {
        taskType: 'message', realAddressee: 'kursusekaaslased (kursuse vestlus)',
        support: ['Märksõnad: … inimest · kell …', 'supp · pirukas · ilma lihata · ilma piimata', 'kokku · umbes · eurot'],
        stretch: 'Üks kaaslane tuleb hiljem: kirjuta, mida ta soovib ja mis muutub.',
      }), { task: 'W04', main: true }),
      'Mooduli viimane tund: ilma antud alguse ja valmis lauseteta. Kirjutamine tunnis, 8 min; siis loeb kaaslane tellimuse ja küsib ühe küsimuse (kas kõik neli punkti on olemas?). Abikaart on märksõnad, mitte laused (märgi kasutamine). Lisaväljakutse: hiline kaaslane. Võimalik summa: 3 seenesuppi 13,50 + juustupirukas 6 + 4 teed 7,20 …'),
      homeTask(teach(tag(B.speaking('029_t_home', 'Kodus: häälsõnum kohvikule.', 'Salvesta 45 sekundit: muuda tellimust. Siis Harjuta → moodul 6.', [
        'Kes sa oled ja mis on sinu tellimus?',
        'Mida sa muudad? Mida sa tahad ilma …-ta?',
        'Mis kell sa tuled ja kuidas sa maksad?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune häälsõnum ilma valmis fraasideta. Tunnis kuulab õpetaja salvestuse ja kordab tellimuse ühe veaga; õpilane parandab. Harjuta → moodul 6: -ga, ilma …-ta ja hinnad (10 min).')),
      exitCheck(tag(v6(B.writing('029_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks lause tellimusest uuesti, kaaslase märkuse järgi.', [1, 2]), { lines: 9 }), { task: 'W10', level: 3 })),
      teach(selfcheck('029_t_self', ['Ma saan telefonis aru tellimusest ja hinnast.', 'Ma ütlen ja kirjutan: kohv piimaga, tee ilma suhkruta.', 'Ma kirjutan tellimuse ilma abita ja kaaslane saab aru.'], 'Moodul 6: söök, jook ja kohvik'), 'Üks-ühele: õpilane hindab kolme rida, õpetaja ütleb oma hinde; õpilane kirjutab ühe lause oma tellimusest tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 030 control 6: one sheet, four skills
  'a2-030': retire(OLD['a2-030'], {
    title: 'Kontroll 6 — söök, jook ja kohvik',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen kohvikus ja poes vajalikku, saan aru tellimusest ja teadaandest, kirjutan kaaslasele kutse, ostan toitu ja räägin oma toidust; ma tean oma punkte ja lävendeid.',
    teacherPage: P030,
    discover: [
      teach(B.text('030_d_situation', 'Kontroll 6: kuidas punkte loetakse', `Kontrollis on neli osa, igas 10 punkti, kokku 40. Töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 5 (tund 25).`), planNote(P030)),
      teach(tag(B.choice('030_p_polite', 'Lugemine 1. Mida öelda?', 'Loe olukorda. Vali sobiv lause. (5 punkti)', [
        ['Teenindaja toob toidu. Mida ta ütleb?', 'Head isu!', 'Jõudu tööle!', 'Head ööd!'],
        ['Sa tahad kohvikus maksta.', 'Arve, palun!', 'Menüü, palun!', 'Head isu!'],
        ['Sa ei söö liha.', 'Kas teil on taimetoitu?', 'Kas teil on kana?', 'Kas teil on praadi?'],
        ['Toit on väga hea.', 'Aitäh, väga maitsev!', 'Vabandust, see on vale!', 'Palun korrake!'],
        ['Müüja räägib väga kiiresti.', 'Palun rääkige aeglasemalt!', 'Palun rääkige kiiremini!', 'Head aega!'],
      ], 'full', 'g_read'), { harno: 'R1', task: 'R01' }),
      'Varasemast: 5. küsimus (palun rääkige aeglasemalt) on moodulist 5. Iga õige vastus 1 punkt.'),
      teach(tag(B.reading('030_p_ad', 'Lugemine 2. Uus kohvik.', 'Loe kuulutust. Vasta ühe-kolme sõnaga. (5 punkti)', 'Uus kohvik Supipott',
        'Uus kohvik Supipott avab uksed 1. detsembril! Kohvik asub kesklinnas, Rüütli tänaval, bussipeatuse vastas. Me oleme teisel korrusel, lift on ukse kõrval. Kohvikus on kakskümmend lauda ja suur aken, kust näeb vanalinna.\n\nOleme avatud esmaspäevast reedeni kella kümnest kuueni ja laupäeval kella üheteistkümnest neljani. Pühapäeval on kohvik kinni.\n\nIga päev on menüüs kolm suppi: üks lihaga, üks kalaga ja üks taimetoitlastele. Suur supp maksab viis eurot, väike supp kolm eurot. Leib ja vesi on supi kõrvale tasuta. Magustoiduks on kook ja pannkoogid. Kohvi saab piimaga või ilma piimata. Teed on meil kümme sorti.\n\nKui sul on allergia, ütle seda teenindajale. Lastele on väike supp ja mänguasjad. Avamispäeval saab iga klient tassi kohvi tasuta ja lapsed saavad jäätist. Tule ja too sõber kaasa!',
        [['Mis korrusel kohvik on?', 'teisel|teisel korrusel'], ['Mis päeval on kohvik kinni?', 'pühapäeval'], ['Mitu suppi on iga päev menüüs?', 'kolm|3'], ['Mis on supi kõrvale tasuta?', 'leib ja vesi|leib|vesi'], ['Mida saab avamispäeval tasuta?', 'tassi kohvi|kohvi|tass kohvi']]), { task: 'R15', harno: 'R4' }),
      'Varasemast: 1. küsimus (mis korrusel) on moodulist 4. Harno-pikkune tekst (≈ 125 sõna). Iga õige vastus 1 punkt; kirjaviga ei loe, kui sõna on arusaadav.'),
      twice(teach(tag(B.listening('030_p_listen', 'Kuulamine 1. Tellimus kohvikus.', 'Kuula tellimust kaks korda. Kirjuta lünka üks-kaks sõna. (5 punkti)', [
        'Teenindaja: Tere! Mida te soovite?',
        'Klient: Palun üks kanasupp ja klaas õunamahla.',
        'Teenindaja: Kas leiba ka?',
        'Klient: Jah, kaks tükki musta leiba, palun.',
        'Teenindaja: Kas magustoitu soovite?',
        'Klient: Jah, üks tükk šokolaadikooki.',
        'Teenindaja: Ja kohvi?',
        'Klient: Ei, kohvi ma ei joo. Palun tee ilma suhkruta.',
        'Teenindaja: Kokku on üksteist eurot nelikümmend senti. Kas maksate kaardiga?',
        'Klient: Jah, kaardiga, palun.',
      ], ['Klient soovib [kanasuppi|kanasupp].', 'Ta joob klaasi [õunamahla|mahla].', 'Magustoiduks on tükk [šokolaadikooki|kooki].', 'Teed joob ta ilma [suhkruta].', 'Kokku maksab ta üksteist eurot nelikümmend [senti].'], 'g_listen'), { task: 'L03', harno: 'L3' }),
      'Varasemast pole (mooduli 6 tellimus). Iga õige lünk 1 punkt; kirjaviga ei loe, kui sõna on arusaadav.'), true),
      twice(teach(tag(B.examListen('030_p_tf', 'Kuulamine 2. Teadaanne poes.', 'Kuula teadaannet kaks korda. Õige või vale? (5 punkti)', 'truefalse', [
        'Teadaanne: Head kliendid! Meie pood on täna avatud kella kaheksast kümneni.',
        'Teadaanne: Sel nädalal maksab kilo õunu ainult üks euro.',
        'Teadaanne: Kaks liitrit piima maksab kaks eurot.',
        'Teadaanne: Värske leib on teisel korrusel, kohviku kõrval.',
        'Teadaanne: Täna kell neli saab poes proovida uut juustu tasuta. Aitäh!',
      ], [
        ['Pood on täna avatud kella kümneni.', true],
        ['Kilo õunu maksab kaks eurot.', false],
        ['Kaks liitrit piima maksab kaks eurot.', true],
        ['Leib on esimesel korrusel.', false],
        ['Juustu saab proovida tasuta.', true],
      ], 'g_listen'), { task: 'L06', harno: 'L2' }),
      'Varasemast: 1. väide (kella …st …ni) on moodulist 5, 4. väide (mis korrusel) moodulist 4.'), true),
      teach(tag(B.examWriting('030_t_msg', 'Kirjutamine. Kutse kaaslasele.', 'Kirjuta kaaslasele kutse, 25–40 sõna, kõigist neljast punktist. (10 punkti)', 'kutse', {
        situation: 'Reedel lähed kohvikusse Supipott lõunale. Kutsu kaaslane kaasa. Ta ei söö liha.',
        points: ['kuhu ja mis kell te lähete', 'kuidas sinna saab', 'mida seal süüa ja juua saab', 'kui palju see umbes maksab'],
        words: [25, 40],
      }), { task: 'W04', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. See on tunni 28 eksaminurga („Kutse sõbrale”) paralleel: samad neli punkti, uus kohvik. Varasemast: „kuidas sinna saab” (moodul 5). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('030_t_say', 'Rääkimine. Osta ja räägi.', 'Osta õpetajalt toitu ja vasta kahele küsimusele. (10 punkti)', [
        '1. osa: osta turult pannkookide jaoks kolm asja (kogus, hind, maksmine).',
        '2. osa: mida sa sööd hommikul ja mis sulle ei maitse?',
        '2. osa: kus sa käid kohvikus ja mida sa seal tellid?',
      ], [45, 75]), { task: 'S02', harno: 'S2' }),
      'Üks-ühele: õpetaja on müüja, siis eksamineerija. 1. osa on tunni 27 külma ülesande („Proovi kohe: osta toitu”) paralleel — uus toit, samad kriteeriumid; võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('030_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab iga rida: 0, 1 või 2 punkti.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = kõik neli punkti; 1 = kaks-kolm punkti; 0 = üks punkt või vähem. | ',
        'Kirjutamine, pikkus ja sõnum: 2 = 25–40 sõna ja kaaslane saab kõigest aru; 1 = alla 25 sõna või osa on segane; 0 = kutsest ei saa aru. | ',
        'Kirjutamine, vormid: 2 = osastav, -ga ja ilma …-ta peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = toidu ja kohviku sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, algus ja lõpp: 2 = tervitus ja lõpp sobivad; 1 = üks puudub; 0 = mõlemad puuduvad. | ',
        'Rääkimine, ost: 2 = kolm asja koguse ja hinnaga; 1 = üks-kaks asja; 0 = ostu ei toimu. | ',
        'Rääkimine, vormid: 2 = kilo kartuleid, liiter piima, söön leiba peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, vastused: 2 = kaks vastust täislausega ja detailiga; 1 = üks vastus või ainult sõnad; 0 = ei vasta. | ',
        'Rääkimine, sõnavara: 2 = toidu ja ostu sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('030_t_result', 'Minu tulemus: moodul 6.', 'Kirjuta punktid ja Harno skaala. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 5 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 6), kuulamine → tunni 26 või 29 salvestis uuesti ilma tekstita, kirjutamine → sama kutse parandatult, rääkimine → uus salvestus „Minu ostud turul”. Varasemast (moodulid 4–5) on 4 küsimust 20-st (20 %): lugemine 1.5, lugemine 2.1, kuulamine 2.1 ja 2.4.'),
    ],
  }),
}, {
  'a2-026': 'RÄÄK L→S', 'a2-027': 'LUGE R→S', 'a2-028': 'PROJ R→W', 'a2-029': 'KIRJ L→W', 'a2-030': 'EKS',
});
