// A2 course (A1 → A2 roadmap), module 12 „Reisimine ja transport” (a2-056…060), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 6–11:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-12.js); a 5-minute pronunciation corner (data.pronunciation: 056 välted — jaama /
//     jama, minna / mina, sõita / sõida, kassa / kasa; 057 varjutamine — the timetable sentences; 058 intonatsioon — Kas …?
//     and Mis kell …? go down; 059 vokaalid — käisin, jõudsin, nägin, sõitsin); the rule box („Märka”, bold forms, one
//     „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form task, whose hints are the dictionary form or a
//     meaning, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the voice message, the timetable, the station announcements and the radio story are in
//     Avasta); every Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 12”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 056 infogap with HIDDEN INFORMATION (a Saturday in town: each partner knows the way to two
//     places; G9), 057 message (a friend in Tartu: when my train leaves and arrives), 058 roleplay (the train is cancelled:
//     the ticket office finds a solution), 059 narrative (my trip; a classmate reads it and asks one question:
//     data.peerReply);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 056's home task is the media log („Minu eesti keele võrgustik”: a real route on
//     https://web.peatus.ee), 059's story goes to a classmate who answers (peerReply);
//   - Harno A2 exam corners (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 056 W1 (a text from a business card),
//     057 R1 (polite answers at the station), 058 L1 (five station announcements — it is the lesson's input), 059 S2 (an
//     idea card „Minu reis”); the control tags R1, R2, L2, L4, W2b, S2;
//   - a teacher page per lesson (lesson.teacherPage); until the A2 sheet renders it, the same plan stands in the teacher
//     note of the lesson's first block.
//   056 RÄÄK R→S  „Millega sa sõidad?” — the school's web page „Kuidas meile saab?” (reading): bussiga,
//                 trammiga, rongiga, laevaga, jalgsi, peatuses / peatusesse / peatusest; the module's COLD TASK („Proovi
//                 kohe: kuidas sa siia said?” without help, its parallel is the control's speaking 1); the W1 corner;
//                 main: a Saturday in town as an information gap with hidden information (bus 5 does not run).
//   057 LUGE R→W  „Rong väljub kell 9.15” — a timetable and a message (reading): väljub Tallinnast, saabub Tartusse,
//                 teiselt platvormilt, hilineb kümme minutit, ümber istuma; the R1 corner; the departure board the
//                 pair describes; main: a message to a friend in Tartu (30–50 words); home: a voice message on a real
//                 timetable.
//   058 KUUL L→S  „Üks pilet Tartusse, palun” — five station announcements (listening = the L1 corner): kaks piletit,
//                 sooduspiletit, Kas …? Mis kell …? Kust …? Kui palju …?, üks ots, edasi-tagasi; main: the train is
//                 cancelled — a roleplay at the ticket office.
//   059 LUGU L→W  „Eelmisel suvel käisin Saaremaal” — a radio story about a trip (listening): käisin, sõitsin, jõudsin,
//                 läksin, tulin, nägin, ei käinud; the dictation (5 sentences); the S2 corner (idea card „Minu reis”); the
//                 module's last teaching lesson: one speech and one text without ready phrases or a given opening (G9);
//                 main: my trip in 30–50 words that a classmate answers.
//   060 EKS       Control 12 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 9–11 (teacher note „Varasemast”); speaking 1 parallel to 056's cold task, writing
//                 parallel to 059's main task (my trip, Harno W2b). Two new recordings (060_t_l2b, 060_t_l4b); the old
//                 060_t_l1 … l4 files stay. The old 060 was a full 125-minute mock in a 60-minute lesson (audit-a2
//                 report: „125 minutes of exam”); METHODOLOGY_A2_V5.md §5 keeps the full mocks for 097, 099 and 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 059 (5 sentences). Texts are learning texts; the
// people, the school, the bike rental and the taxi firm are invented; real pages are named only by title and URL. The
// final-shape module (2026-10-29, one storyline with Sofia, Kati, Helgi, Dmitri …) is kept below as OLD: every old block
// keeps its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still draws on the
// old form tasks. The audit points of module 12 (audit-a2/report.md: the manymatch „Sildid” with answers in order in
// 060_p_r3, the question that only the storyline answers, the translation from Russian 059_p_tr, the overloaded 059) are
// gone from the sheets with the old blocks; the old recordings are not changed. New recordings (TartuNLP Neurokõne):
// 058_d_clips, 059_d_story, 060_t_l2b, 060_t_l4b. Pictures: art/visuals/a2-module-12.js (hand-drawn SVG line art).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-12', course: 'a2', title: 'Reisimine ja transport', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// one line for every block taken off the sheets by the v5 / v6 rewrite
const V6_CUT = 'v5+v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased mitte, Harjuta = olukord + konstruktsioon, uus tunni ülesanne';
// a recording is heard twice (methodV5.js G6); in the control the player is locked
const twice = (block, lock = false) => ({ ...block, data: { ...block.data, plays: 2, ...(lock ? { lockPlays: true } : {}) } });
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// L1 as on the e-exam: every short announcement is its own recording (tools/listening-audio, `questions[i].script`, one
// play button a clip); the block's transcript stays the whole text the teacher reads (as b2/module10.js)
const perClip = (block) => {
  const clips = String(block.data.transcript).split('\n').map((line) => line.replace(/^[^:]{1,20}:\s*/, '').trim()).filter(Boolean);
  return { ...block, data: { ...block.data, questions: block.data.questions.map((q, i) => ({ ...q, script: clips[i] })) } };
};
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
  'a2-056': {
    title: 'Transport ja pilet',
    canDo: 'Ma saan kuuldust aru, kuidas kuhugi saab, ja kirjutan sõbrale 50–70-sõnalise kirja: millega sõita, kust pilet osta ja kus maha tulla.',
    discover: [
      B.review('056_d_review', [['Mida sa paned selga, kui väljas sajab vihma?', 'a2-054'], ['Mis sulle vabal ajal kõige rohkem meeldib?', 'a2-047'], 'Kuidas sa täna siia said?']),
      B.text('056_d_goal', 'Moodul 12: reisimine ja transport', 'Aprill. Sofia sõbranna Kati elab Soomes. Reedel, 16. aprillil tuleb ta laevaga Tallinna ja siis sõidavad nad koos Tartusse. Selles moodulis räägid sina, millega sa sõidad. Sa loed sõiduplaani, ostad pileti ja räägid oma reisist. Mooduli lõpus teed proovieksami: kõik neli osa ja kindel aeg.'),
      tag(B.listening('056_d_call', 'Kati helistab Sofiale.', 'Kati küsib, kuidas sadamast Mustamäele saab. Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Kati: Tere, Sofia! Siin Kati. Ma ostsin juba laevapileti. Reedel olen ma Tallinnas!',
        'Sofia: Väga tore! Mis kell laev sadamasse jõuab?',
        'Kati: Laev väljub Helsingist kell pool üks ja saabub Tallinna kell pool kolm. Reis kestab kaks tundi.',
        'Sofia: Kahjuks on mul reedel kella neljani keeletund. Ma ei saa sind sadamas oodata.',
        'Kati: Pole viga. Aga kuidas ma sadamast sinu juurde saan? Kas ma võtan takso?',
        'Sofia: Takso on kallis, umbes viisteist eurot. Sõida parem bussiga.',
        'Kati: Hästi. Mis buss sadamast läheb?',
        'Sofia: Buss number kaks. Peatus on otse sadama ees. Sellega sõidad kesklinna.',
        'Kati: Ja kesklinnast edasi?',
        'Sofia: Kesklinnas lähed teise peatusesse ja sõidad bussiga number viis Mustamäele. Tule maha Sõpruse peatuses.',
        'Kati: Kust ma pileti ostan?',
        'Sofia: Telefoniga või automaadist peatuses. Üks sõit maksab kaks eurot.',
        'Kati: Aga minu kohver on suur. Kas see on probleem?',
        'Sofia: Ei ole. Bussis on kohvrile ruumi. Malle on kodus ja teeb sulle ukse lahti.',
        'Kati: Aitäh! Ja laupäeval sõidame Tartusse. Millega me läheme?',
        'Sofia: Rongiga. Rong väljub hommikul kell üheksa viisteist. Ema juba ootab meid. Ta teeb pannkooke!',
        'Kati: Väga hea! Kas ma pean ka Tartusse pileti ette ostma?',
        'Sofia: Ei pea. Me ostame need hommikul jaamast. Mina ostan endale ühe otsa ja sulle ka, sest tagasi tuleme bussiga.',
      ], ['Laev saabub Tallinna kell [pool kolm|14.30].', 'Sofial on reedel kella neljani [keeletund].', 'Takso maksab umbes [viisteist|15] eurot.', 'Sadamast sõidab Kati bussiga number [kaks|2].', 'Mustamäel tuleb Kati maha [Sõpruse] peatuses.', 'Üks sõit bussiga maksab [kaks|2] eurot.', 'Kati kohver on väga [suur].', 'Laupäeval sõidavad nad Tartusse [rongiga].']), { task: 'L03' }),
      B.notice('056_d_notice', 'Märka: millega? kus? kuhu? kust?', [
        'Millega? buss → **bussiga**, rong → **rongiga**, laev → **laevaga**, jalgratas → **jalgrattaga**',
        'Aga ilma -ga: ma lähen **jalgsi** või **jala**.',
        'Kus? Ma ootan **peatuses**. · Kuhu? Ma lähen **peatusesse**. · Kust? Ma tulen **peatusest**.',
        'Mitu asja: üks pilet, kaks **piletit**; mitmus: **piletid** on kotis, **bussid** sõidavad kesklinna.',
        'Pilet **Tartusse**: **üks ots** või **edasi-tagasi**?',
      ], 'full'),
      B.wordforms('056_d_forms', 'Millega sa sõidad?', 'Kirjuta sõna vormis, mis vastab küsimusele „millega?”.', [
        ['buss', 'millega?', 'bussiga'], ['tramm', 'millega?', 'trammiga'], ['rong', 'millega?', 'rongiga'], ['lennuk', 'millega?', 'lennukiga'],
        ['takso', 'millega?', 'taksoga'], ['jalgratas', 'millega?', 'jalgrattaga'], ['auto', 'millega?', 'autoga'], ['laev', 'millega?', 'laevaga'],
      ], 'half', 'g_vocab'),
      tag(B.reading('056_d_model', 'Jaani kiri Katile.', 'Enne lugemist arva: millega sõidab Kati Panni? Siis loe kirja ja vasta lühidalt.', 'Kuidas Panni saab',
        'Tere, Kati!\n\nSofia ütles, et sa tuled reedel Tallinna. See on väga hea uudis! Kas sa tahad õhtul meie kohvikusse Pann tulla? Ma kirjutan sulle, kuidas sinna saab.\n\nKõigepealt mine jalgsi Sõpruse peatusesse. See on Malle maja lähedal. Sõida bussiga number viis kesklinna. See võtab umbes kakskümmend viis minutit. Kesklinnas istu trammile ümber. Sõida trammiga kolm peatust ja tule maha. Kohvik on peatuse lähedal, ainult viis minutit jala.\n\nPileti saad osta telefoniga. Üks pilet maksab kaks eurot. Sama piletiga võid üks tund sõita nii bussiga kui ka trammiga. Kui sajab vihma, võta kesklinnast takso. See maksab umbes kuus eurot.\n\nKell seitse on köök veel lahti. Ma teen sulle suppi. Ka Kadri ja lapsed tulevad. Mia tahab sulle oma joonistusi näidata. Kui sa meid ei leia, helista mulle.\n\nKohtumiseni!\nJaan',
        [['Miks Jaan Katile kirjutab?', 'ta kutsub Kati kohvikusse|ta kutsub ta Panni|selgitab, kuidas Panni saab'], ['Kuidas läheb Kati Sõpruse peatusesse?', 'jalgsi|jala'], ['Millega sõidab Kati kesklinna?', 'bussiga|bussiga number viis'], ['Kus istub Kati trammile ümber?', 'kesklinnas'], ['Kui kaua saab sama piletiga sõita?', 'üks tund|ühe tunni|tund aega'], ['Mida teeb Kati, kui sajab vihma?', 'võtab takso|ta võtab takso|sõidab taksoga'], ['Mis kell on köök veel lahti?', 'kell seitse|seitse|19'], ['Mida Mia tahab teha?', 'näidata joonistusi|näidata oma joonistusi|joonistusi näidata']]), { task: 'R13' }),
      tag(B.vocab('056_d_vocab', 'Tunni sõnad.', ['laev — корабль', 'sadam — порт', 'peatus — остановка', 'tramm — трамвай', 'rong — поезд', 'jalgsi — пешком', 'sõit — поездка', 'kohver — чемодан', 'kesklinn — центр города', 'takso — такси']), { topic: ['kohver'] }),
      teach(tag(B.speaking('056_d_survey', 'Küsitlus: millega sa sõidad?', 'Küsi kolmelt inimeselt samad küsimused. Kes sõidab kõige rohkem?', ['Millega sa tööle või kooli sõidad?', 'Kui kaua sõit kestab?', 'Kus sa bussi või trammi ootad?', 'Kust sa pileti ostad?', 'Mis on sinu lemmik transport ja miks?'], [60, 120], ['Ma sõidan …-ga.', 'Sõit kestab … minutit.', 'Mulle meeldib …, sest …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Jaan, Anna, Viktor). Lõpus ütleb õpilane, kes sõidab kõige rohkem.'),
      tag(B.writing('056_d_nonstop', 'Kaheksa minutit: minu teekonnad.', 'Kirjuta 8 minutit järjest: kuidas sa tööle, poodi ja sõbra juurde saad. Ära peatu.', [8, 10], ['sõidan', 'bussiga', 'jalgsi', 'pilet'], 2), { task: 'W06', fluency: true }),
    ],
    practice: [
      B.choice('056_p_form', 'Mis vorm sobib?', 'Kati kirjutab plaani. Vali igasse lausesse õige vorm.', [
        ['Kati sõidab Soomest Tallinna ___.', 'laevaga', 'laeval', 'laevast'], ['Sadama ees ootab Kati bussi ___.', 'peatuses', 'peatusesse', 'peatusega'], ['Laupäeva hommikul ostab ta rongipileti ___.', 'Tartusse', 'Tartus', 'Tartuga'], ['Rong väljub hommikul kell üheksa ___.', 'jaamast', 'jaama', 'jaamaga'],
        ['Oma sõbra juurde läheb Sofia täna ___.', 'jalgsi', 'jalgsiga', 'jalast'], ['Sofia ostab ka emale ühe ___ automaadist.', 'pileti', 'pilet', 'piletiga'], ['Sa sõidad Tartusse ja tuled samal õhtul tagasi. Mis pilet sobib?', 'edasi-tagasi', 'üks ots', 'trammipilet'], ['Sa kolid Pärnusse ja jääd sinna elama. Mis pilet sobib?', 'üks ots', 'edasi-tagasi', 'lennukipilet'],
      ], 'full', 'g_notice'),
      tag(B.examListen('056_p_radio', 'Raadio: bussijuht Toivo.', 'Ülle räägib raadios bussijuht Toivoga. Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere! Täna on saates bussijuht Toivo. Toivo, kui kaua te olete bussiga sõitnud?',
        'Toivo: Tere! Ma olen bussijuht juba kakskümmend aastat. Praegu sõidan ma kesklinna ja Mustamäe vahel, bussiga number viis.',
        'Ülle: Mis kell teie tööpäev algab?',
        'Toivo: Hommikul väga vara, kell viis. Esimesed reisijad on haiglate ja poodide töötajad.',
        'Ülle: Kas bussis saab veel piletit osta?',
        'Toivo: Jah, kaardiga saab maksta. Aga kõige lihtsam on osta pilet telefoniga. See on ka odavam.',
        'Ülle: Mis teile selles töös meeldib?',
        'Toivo: Mulle meeldivad inimesed. Üks vanaema toob mulle igal reedel õuna.',
        'Ülle: Ja mis ei meeldi?',
        'Toivo: Talvel on tee libe ja bussid hilinevad. Siis on reisijad pahased, aga mina ei saa teed ise puhtaks teha.',
        'Ülle: Kas teie ise sõidate vabal ajal ka bussiga?',
        'Toivo: Ei! Vabal päeval sõidan ma jalgrattaga või lähen jalgsi metsa.',
      ], [
        ['Toivo on olnud bussijuht kakskümmend aastat.', true], ['Toivo sõidab Tallinnast Tartusse.', false], ['Toivo tööpäev algab hommikul kell viis.', true], ['Bussis ei saa enam kaardiga maksta.', false],
        ['Telefoniga ostetud pilet on odavam.', true], ['Üks vanaema toob talle igal reedel kooki.', false], ['Talvel hilinevad bussid libeda tee pärast.', true], ['Vabal päeval sõidab Toivo ka bussiga.', false],
      ]), { task: 'L05' }),
      B.categorize('056_p_sort', 'Kus? Kuhu? Kust?', 'Kati otsib õiget vormi. Pane iga sõna rühma, millise küsimuse vastus see on.', [
        ['kus?', ['peatuses', 'jaamas', 'sadamas', 'kesklinnas', 'bussis', 'lennujaamas']],
        ['kuhu?', ['peatusesse', 'jaama', 'sadamasse', 'kesklinna', 'bussi', 'lennujaama']],
        ['kust?', ['peatusest', 'jaamast', 'sadamast', 'kesklinnast', 'bussist', 'lennujaamast']],
      ], 'full', 'g_vocab'),
      B.transformation('056_p_trans', 'Ütle ühe lausega.', 'Sofia tahab öelda lühemalt. Tee kahest lausest üks. Algus on antud.', [
        ['Ma sõidan tööle. Ma kasutan bussi.', 'Ma sõidan …', 'Ma sõidan tööle bussiga.|Ma sõidan bussiga tööle.'],
        ['Ma lähen poodi. Ma ei kasuta autot ega bussi.', 'Ma lähen …', 'Ma lähen poodi jalgsi.|Ma lähen jalgsi poodi.|Ma lähen poodi jala.|Ma lähen jala poodi.'],
        ['Ma sõidan Tartusse ja tulen samal päeval tagasi.', 'Palun …', 'Palun edasi-tagasi pilet Tartusse.|Palun üks edasi-tagasi pilet Tartusse.'],
        ['Ma sõidan Pärnusse ja jään sinna.', 'Palun …', 'Palun üks ots Pärnusse.|Palun üks pilet Pärnusse, üks ots.'],
        ['Malle sõidab Riiga. Ta kasutab lennukit.', 'Malle lendab …', 'Malle lendab Riiga lennukiga.|Malle lendab lennukiga Riiga.'],
        ['Grete sõidab kesklinna. Ta kasutab trammi.', 'Grete sõidab …', 'Grete sõidab kesklinna trammiga.|Grete sõidab trammiga kesklinna.'],
        ['Kati sõidab Tallinna. Ta kasutab laeva.', 'Kati sõidab …', 'Kati sõidab Tallinna laevaga.|Kati sõidab laevaga Tallinna.'],
        ['Ma lähen kooli. Ma kasutan jalgratast.', 'Ma lähen …', 'Ma lähen kooli jalgrattaga.|Ma lähen jalgrattaga kooli.|Ma lähen kooli rattaga.'],
      ]),
      B.adsmatch('056_p_ads', 'Kuidas sõita?', 'Sofia otsib Katile head võimalust. Mis kuulutus sobib? Kirjuta täht A, B või C.', [
        ['Laevaga Soome', 'Laev sõidab Tallinnast Helsingisse viis korda päevas. Sõit kestab kaks tundi. Internetis on pilet odavam, üks ots maksab alates 25 eurost. Üliõpilasele on pilet veel odavam. Kohvri eest ei pea maksma. Palun olge sadamas tund aega enne väljumist.'],
        ['Sadama Takso', 'Sõidame sadamast igale poole Tallinnas, päeval ja öösel. Sõit kesklinna maksab umbes kuus eurot ja Mustamäele viisteist eurot. Suur kohver ei maksa midagi. Maksta saab kaardiga. Helista numbril 5500 1234 ja auto on kümne minuti pärast sadama ees.'],
        ['Rattalaenutus Kesklinnas', 'Tahad linna rattaga näha? Meie juures saab jalgratta laenutada kella kümnest kuueni. Üks tund maksab viis eurot, terve päev kakskümmend eurot. Lastele on väikesed rattad. Võta kaasa pass või ID-kaart. Me oleme bussijaama lähedal, aprillist oktoobrini.'],
      ], [
        ['Siin on sõit odavam, kui ostad pileti internetist.', 'A'], ['Siin ei pea suure kohvri eest raha maksma.', 'A|B'], ['Siia tuleb tuua kaasa dokument.', 'C'], ['See töötab ka öösel.', 'B'],
        ['Sellega saab linnas sõita ilma bussita.', 'C'], ['Enne sõitu tuleb tund aega sadamas oodata.', 'A'], ['Sellega saab sadamast otse Mustamäele.', 'B'], ['See töötab ainult kevadest sügiseni.', 'C'],
      ]),
      B.dictation('056_p_dict', 'Sofia sõnum dikteerides.', 'Sofia ütleb Katile teekonna telefonis. Kuula ja kirjuta iga lause üles.', ['Sadama ees on bussipeatus.', 'Mustamäele sõidad bussiga number viis.', 'Telefoniga on pilet kõige lihtsam.', 'Mul on väga suur kohver.', 'Kas see buss sõidab kesklinna?', 'Tartusse sõidame laupäeval rongiga.', 'Palun helista mulle sadamast.', 'Poodi lähen ma alati jalgsi.'], 8),
      teach(tag(B.speaking('056_p_route', 'Kuidas sinna saab?', 'Sõber tuleb esimest korda sinu juurde. Seleta talle teed bussijaamast sinu koju.', ['Mis peatusest ta väljub?', 'Millega ta sõidab?', 'Kas ta peab ümber istuma?', 'Kui kaua sõit kestab?', 'Kust saab pileti osta?'], [60, 120], ['Kõigepealt mine …', 'Siis sõida …-ga …', 'Pileti saad osta …']), { task: 'S13' }),
        'Üks-ühele: õpetaja on sõber, kes kordab ja küsib: „Kuhu ma lähen? Kust ma maha tulen?” Õpilane seletab kaks korda.'),
      teach(tag(B.examWriting('056_p_card', 'Eksaminurk: visiitkaart.', 'Kati otsib Tallinnas giidi. Kirjuta kaardi järgi talle 40–60 sõna.', 'teade', {
        situation: 'Visiitkaart: Reet Kask · linnagiid · Tallinna Reisikeskus · Kuninga 4, Tallinn · E–R 9–17 · tel 5522 7788 · info@reisikeskus.ee',
        points: ['Kes on Reet Kask ja mida ta teeb?', 'Kus reisikeskus asub?', 'Millal see on lahti?', 'Kuidas temaga ühendust saab?'],
        words: [40, 60], opening: 'Tere, Kati!', closing: 'Sofia',
      }), { task: 'W03', harno: 'W1' }),
        'Nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli punkti. Eksamil on vähemalt 25 sõna; siin on tekst pikem. Õpilane kirjutab ise, aeg umbes 8 minutit. Hinda nagu eksamil: 8 punkti.'),
    ],
    transfer: [
      B.text('056_t_sit', 'Plaan muutub', 'Neljapäeval jätab Kati Sofiale häälsõnumi. Tema plaan muutus: ta ei tule laevaga kell pool kolm. Sofia peab talle kirjutama, kuidas ta nüüd Mustamäele saab. Sofial on reedel kella kaheksani tantsutund, aga Malle on kodus. Nüüd kirjutad sina sama kirja.'),
      tag(B.listening('056_t_voice', 'Kati häälsõnum.', 'Kati räägib, mis muutus. Kuula kaks korda ja tee kirja jaoks märkmed.', [
        'Kati: Tere, Sofia! Siin Kati. Kuula, minu plaan on muutunud. Mul on reedel hommikul veel üks tähtis koosolek.',
        'Kati: Ma ei saa tulla laevaga kell pool üks. Ma ostsin uue pileti. Nüüd väljub laev Helsingist kell neli ja saabub Tallinna kell kuus.',
        'Kati: Vana pilet maksis kakskümmend viis eurot ja uus maksis kolmkümmend. Vahet ei ole, ma olen rõõmus, et kohti veel oli.',
        'Kati: Mul on nüüd kaks kotti ja üks suur kohver, sest ma toon Helgile ja Mallele Soomest kingitusi. Ma ei taha kohvriga kaua kõndida.',
        'Kati: Kas buss number kaks sõidab õhtul ka? Kui kaua ma pean ootama? Ja kas õhtul on bussis palju rahvast?',
        'Kati: Palun kirjuta mulle täna õhtul. Kirjuta, millega ma sõidan, kust ma pileti ostan ja kus ma maha tulen. Sul on ju reedel tantsutund, eks ole? Kes mulle ukse lahti teeb?',
        'Kati: Mul on selleks ajaks ka väga kõht tühi. Kui sa tead, kus saab süüa, kirjuta ka see. Aitäh sulle! Kohtumiseni reedel!',
      ], ['Kati ei saa hommikul tulla, sest tal on [koosolek].', 'Uus laev saabub Tallinna kell [kuus|6|18].', 'Uus pilet maksab [kolmkümmend|30] eurot.', 'Kati kohver on raske, sest seal on [kingitused|kingitusi].', 'Kati ei taha kohvriga kaua [kõndida].', 'Sofia peab vastama täna [õhtul].', 'Kati tahab teada, kes teeb lahti [ukse].', 'Kati tahab õhtul ka [süüa].']), { task: 'L07' }),
      teach(B.phoneCards('056_t_call', 'Kati helistab.', 'A on Kati ja küsib teed, B on Sofia ja selgitab. Siis vahetage.',
        'Kati on sadamas. Kell on kuus õhtul. Tal on suur kohver. Sofia on trennis ja räägib telefonis.',
        ['A (Kati)', ['Ütle, kus sa oled.', 'Küsi, kus on bussipeatus.', 'Küsi, kust pilet osta.', 'Küsi, kus maha tulla.', 'Ütle aitäh.']],
        ['B (Sofia)', ['Küsi, kuidas reis oli.', 'Ütle, kus on peatus.', 'Selgita: telefon või automaat.', 'Ütle bussi number ja peatus.', 'Ütle, kes on kodus.']], [90, 120]),
        'Üks-ühele: õpetaja on Kati ja ei saa kohe aru („Mis peatuses?”). Õpilane selgitab. Siis vahetage rollid.'),
      tag(B.planning('056_t_plan', 'Enne kirja.', 'Kirjuta iga küsimuse juurde märksõnad. Nii näed, mis sinu kirjas on.', ['Kuidas sa alustad? (tervitus)', 'Millega Kati sõidab ja kus ta ümber istub?', 'Kust ta pileti ostab ja kus ta maha tuleb?', 'Kes on kodus ja kus saab süüa?'], 2), { task: 'W11' }),
      tag(B.examWriting('056_t_letter', 'Kiri Katile.', 'Kirjuta Katile 50–70 sõna: kuidas ta õhtul sadamast sinu juurde saab.', 'kiri', {
        situation: 'Kati tuleb reedel kell kuus laevaga Tallinna. Tal on suur kohver. Sul on õhtul trenn, aga Malle on kodus.',
        points: ['Millega ta sõidab?', 'Kust ta pileti ostab?', 'Kus ta maha tuleb?', 'Kes teda ootab?'],
        words: [50, 70], opening: 'Tere, Kati!', closing: 'Kohtumiseni!',
      }), { main: true }),
      tag(B.writing('056_t_edit', 'Paranda oma kirja.', 'Loe oma kirja veel üks kord. Kontrolli vorme bussiga, peatuses, peatusesse ja kirjuta see puhtalt.', [5, 7], ['bussiga', 'peatuses', 'pilet', 'sadamast'], 2), { task: 'W10' }),
      tag(B.speaking('056_t_record', 'Salvesta: minu tee.', 'Salvesta kodus 45–60 sekundit: kuidas sinu koju saab bussijaamast või jaamast.', ['Kust sõit algab?', 'Millega sõidetakse?', 'Kust saab pileti osta?', 'Kus tuleb maha tulla?', 'Kui kaua see kõik kestab?'], [45, 60], ['Kõigepealt …', 'Sõit kestab …', 'Pileti saab …']), { task: 'S15' }),
      B.rubric('056_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kirjas on kõik neli punkti (50–70 sõna).', 'Vormid on õiged: bussiga, peatuses, peatusesse, sadamast.', 'Telefonikõnes saab teine aru, kuhu minna.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('056_t_self', ['Ma saan kuuldust aru, kuidas kuhugi saab.', 'Ma ütlen, millega ma sõidan: bussiga, rongiga, jalgsi.', 'Ma ostan õige pileti: üks ots või edasi-tagasi.', 'Ma kirjutan sõbrale kirja, kuidas minu juurde saab.'], 'Tee on selge'),
    ],
  },

  'a2-057': {
    title: 'Sõiduplaan ja väljumine',
    canDo: 'Ma saan kuuldust aru jaama teadetest, leian sõiduplaanist aja ja platvormi ning lepin teisega kokku reisiplaani.',
    discover: [
      B.review('057_d_review', [['Kuidas sai Kati sadamast Mustamäele?', 'a2-056'], ['Mis üritus oli veebruaris kultuurimajas Sild?', 'a2-049'], 'Kuhu sa tahad sel aastal sõita?']),
      B.text('057_d_brief', 'Meie projekt: reisiplaan', 'Õpetaja Maret annab keelekoolis uue töö. Iga õpilane teeb koos teisega ühe nädalavahetuse reisiplaani: kuhu, millega, mis kell, kui palju see maksab ja kas tuleb ümber istuda. Reedel näitavad kõik oma plaani teistele. Sofia plaan on lihtne: Tartu ja ema. Dmitri sõidab tädi juurde Valka ja see on palju keerulisem.'),
      tag(B.vocab('057_d_vocab', 'Tunni sõnad.', ['väljuma — отправляться', 'saabuma — прибывать', 'hilinema — опаздывать', 'platvorm — платформа', 'sõiduplaan — расписание', 'reis — поездка / рейс', 'plaan — план', 'jaam — станция', 'hiljem — позже', 'varem — раньше']), { topic: ['hilinema', 'platvorm', 'sõiduplaan'] }),
      B.listening('057_d_maret', 'Maret selgitab tööd.', 'Õpetaja Maret ütleb, mis peab reisiplaanis olema. Kuula kaks korda ja täida laused.', [
        'Maret: Head õpilased, kuulake, palun. Täna algab meil väike projekt. Teema on reisimine.',
        'Maret: Õpikust üksi ei piisa. Te peate päris sõiduplaani vaatama ja päris reisi plaanima.',
        'Maret: Töötage kahekesi. Valige üks koht Eestis, kuhu saab sõita nädalavahetusel. See võib olla Tartu, Pärnu, Narva või mõni väike koht.',
        'Maret: Plaanis peab olema viis asja. Esimene: kuhu te sõidate ja millega. Teine: mis kell buss või rong väljub ja mis kell see saabub.',
        'Maret: Kolmas: kust see väljub, mis platvormilt. Neljas: kas tuleb ümber istuda. Viies: kui palju pilet maksab.',
        'Maret: Vaadake ka sõiduplaani hommikul ja õhtul. Viimane buss tagasi on väga tähtis! Eelmisel aastal jäi üks õpilane Viljandisse, sest ta ei vaadanud õhtust aega.',
        'Maret: Plaan peab mahtuma ühele lehele. Reedel, kell kümme, räägib iga paar oma plaanist kolm minutit. Teised küsivad küsimusi ja ütlevad, kelle plaan on kõige parem.',
        'Maret: Kõige parema plaani autorid saavad minult raamatu. Küsimused? Ei? Väga hea, alustame.',
      ], ['Projekti teema on [reisimine].', 'Õpilased töötavad [kahekesi].', 'Plaanis peab olema [viis|5] asja.', 'Plaanis on kirjas, kui palju maksab [pilet].', 'Väga tähtis on viimane [buss].', 'Üks õpilane jäi eelmisel aastal [Viljandisse].', 'Plaan peab mahtuma ühele [lehele].', 'Iga paar räägib [kolm|3] minutit.']),
      tag(B.reading('057_d_read', 'Dmitri plaan.', 'Dmitri kirjutab tädile ja lisab sõiduplaani. Loe mõlemat ja vasta lühidalt.', 'Dmitri reis tädi juurde',
        'Rong Tallinn – Tartu: väljub 9.15, platvorm 2. Saabub Tartusse 11.20.\nBuss Tartu – Valga: väljub Tartu bussijaamast 11.50. Saabub Valka 13.15.\nJärgmine buss Tartu – Valga: väljub 14.00. Saabub Valka 15.25.\n\nKallis tädi Nina!\n\nMa tulen laupäeval sinu juurde. Rong väljub Tallinnast veerand kümme. Tartusse jõuan kakskümmend minutit üle üheteistkümne. Tartus pean ma ümber istuma. Rongijaamast lähen bussijaama jalgsi. See võtab umbes viisteist minutit. Buss Valka väljub kell 11.50. Valka saabub buss veerand kaks. Palun ära tule bussijaama liiga vara!\n\nKui rong hilineb, kirjutan sulle kohe. Siis sõidan järgmise bussiga. Järgmine buss väljub Tartust kell kaks. Pileti ostsin juba internetist, nii on odavam. Rong maksab üksteist eurot ja buss seitse.\n\nKallistan! Dmitri',
        [['Mis kell väljub rong Tallinnast?', '9.15|veerand kümme|kell 9.15'], ['Kus peab Dmitri ümber istuma?', 'Tartus'], ['Kui palju aega on tal Tartus rongi ja bussi vahel?', 'pool tundi|30 minutit|kolmkümmend minutit'], ['Kuidas läheb ta rongijaamast bussijaama?', 'jalgsi|jala'], ['Mis kell peab Nina Valga bussijaamas olema?', 'veerand kaks|13.15|kell 13.15'], ['Mida teeb Dmitri, kui rong hilineb?', 'kirjutab tädile|ta kirjutab tädile|sõidab järgmise bussiga'], ['Mis kell saabub järgmine buss Valka?', '15.25|kell 15.25'], ['Kui palju maksab kogu reis?', 'kaheksateist eurot|18 eurot|18']]), { task: 'R08' }),
      B.notice('057_d_notice', 'Märka: väljub, saabub, hilineb', ['Rong **väljub Tallinnast** kell 9.15.', 'Rong **saabub Tartusse** kell 11.20.', 'Rong **hilineb** kümme **minutit**.', 'Rong väljub **teiselt platvormilt**. (mis platvormilt?)', 'Tartus pean ma **ümber istuma**.', 'Buss väljub **kümme minutit enne** kahte.'], 'full'),
      B.table('057_d_rule', 'Kust? Kuhu?', 'Dmitri ja Sofia vaatavad kaarti. Täida tabel: kust rong väljub ja kuhu see saabub.', 'Linn, Kust?, Kuhu?', [
        'Tallinn | [Tallinnast] | [Tallinnasse]', 'Tartu | [Tartust] | [Tartusse]', 'Pärnu | [Pärnust] | [Pärnusse]', 'Viljandi | [Viljandist] | [Viljandisse]', 'Helsingi | [Helsingist] | [Helsingisse]', 'Paide | [Paidest] | [Paidesse]', 'Riia | [Riiast] | [Riiga]',
      ], 'g_notice'),
      B.match('057_d_pairs', 'Mida tabloo ütleb?', 'Ühenda tabloo sõna ja selle mõte. Mõtle, mida reisija peab siis tegema.', [
        ['hilineb 15 min', 'Rong tuleb hiljem kui sõiduplaanis.'], ['tühistatud', 'Täna see rong ei sõida.'], ['väljunud', 'Rong on juba läinud.'], ['platvorm 3', 'Sealt saab rongi peale.'],
        ['ümberistumine Tapal', 'Tapal pead minema teise rongi.'], ['otsesõit', 'Ümber ei pea istuma.'], ['saabub', 'Rong tuleb siia jaama.'], ['kassa', 'Seal müüakse pileteid.'],
      ], 'full', 'g_vocab'),
      tag(B.examWriting('057_d_ask', 'Reisija küsimustik.', 'Maret tahab teada, kuidas õpilased reisivad. Vasta iga küsimuse kohta täislausega.', 'kusimustik', {
        situation: 'Keelekooli küsimustik enne projekti. Vastused aitavad reisi plaanida.',
        questions: ['Kuhu sa viimati sõitsid?', 'Millega sa sinna sõitsid?', 'Kui kaua sõit kestis?', 'Kust sa pileti ostsid?', 'Miks sa selle transpordi valisid?', 'Mis on bussis või rongis kõige parem?', 'Mis on reisil kõige halvem?', 'Kuhu sa tahad järgmisena sõita ja miks?'],
      }), { level: 3 }),
      teach(tag(B.speaking('057_d_twice', 'Minu reis kaks korda.', 'Räägi oma plaanist kaks korda. Teine kord räägi kiiremini ja vaata vähem paberit.', ['Kuhu sa tahad sõita?', 'Millega sa sõidad ja mis kell?', 'Kust sa pileti saad?', 'Kas sa pead ümber istuma?', 'Mis kell sa tagasi tuled?'], [60, 120], ['Ma sõidan … -sse.', 'Buss väljub …', 'Tagasi tulen …']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kaks korda; esimene kord 2 minutit märksõnadega, teine kord 1,5 minutit ilma paberita. Õpetaja ei paranda.'),
    ],
    practice: [
      teach(tag(B.examListen('057_p_clips', 'Eksaminurk: kaheksa teadet.', 'Sofia ja Dmitri kuulevad jaamas ja bussis teateid. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Tähelepanu! Rong Tartusse väljub täna kell üheksa viisteist teiselt platvormilt, mitte esimeselt. Esimesel platvormil on remont. Palun minge tunneli kaudu teisele platvormile. Rongis on kuus vagunit. Pileteid saab osta ka rongis, aga see on kallim.',
        'Head reisijad! Buss Tartu – Valga hilineb täna kakskümmend minutit, sest teel on avarii. Buss väljub kell kaksteist kümme. Vanad piletid kehtivad. Vabandame ja täname, et te ootate. Kohvik bussijaamas on avatud kella kuueni.',
        'Tähelepanu, Pärnu sõitjad! Buss kell neliteist on täna tühistatud. Järgmine buss väljub kell viisteist kolmekümne. Teie pilet kehtib ka selles bussis. Kui see aeg ei sobi, saate raha tagasi kassast. Kassa on avatud kella kaheksani.',
        'Kallid reisijad! Selles rongis ei ole täna kohvikut, aga viimases vagunis on müügiautomaat. Seal saab osta kohvi ja võileibu. Maksta saab ainult kaardiga. Rong jõuab Tartusse kell üksteist kakskümmend. Soovime teile head reisi.',
        'Buss number viis ei sõida sel nädalavahetusel Sõpruse peatusesse, sest teel on remont. Palun kasutage peatust Turu. See on sealt ainult viis minutit jalgsi. Esmaspäeva hommikust sõidab buss jälle tavaliselt. Vabandame väga.',
        'Tere tulemast Tallinna sadamasse! Helsingi laeva reisijad, palun olge terminalis kolmkümmend minutit enne väljumist. Laev väljub täna kell neli. Terminal asub sadama vasakus osas. Bussid kesklinna sõidavad terminali eest iga viieteistkümne minuti tagant.',
        'Tähelepanu! Bussijaamas leiti must seljakott. See oli kolmanda platvormi juures pingil. Kott on nüüd kassas. Kui see on sinu kott, tule palun kassasse ja ütle, mis kotis on. Kassa on bussijaama esimesel korrusel.',
        'Narva reisijad! Tapal on täna ümberistumine. Rong sõidab Tapani, sealt edasi Narva sõidab teine rong. Teine rong ootab samas jaamas teisel platvormil. Ümberistumine võtab kümme minutit. Uut piletit ei ole vaja osta.',
      ], [
        ['Mis platvormilt väljub rong Tartusse?', 'teiselt', 'esimeselt', 'kuuendalt'], ['Mis kell väljub täna buss Valka?', 'kell 12.10', 'kell 12.00', 'kell 12.20'], ['Mida saab teha, kui uus aeg ei sobi?', 'saada raha tagasi', 'sõita rongiga', 'oodata homseni'], ['Kuidas saab rongis kohvi eest maksta?', 'kaardiga', 'sularahas', 'telefoniga'],
        ['Mis peatust peab reisija nädalavahetusel kasutama?', 'Turu', 'Sõpruse', 'Kesklinna'], ['Millal peab olema laeva terminalis?', '30 minutit enne', 'üks tund enne', '15 minutit enne'], ['Kus on leitud seljakott praegu?', 'kassas', 'pingil', 'bussis'], ['Mida peab Narva sõitja Tapal tegema?', 'minema teise rongi', 'ostma uue pileti', 'ootama homseni'],
      ]), { task: 'L01', harno: 'L1' }),
        'Nagu Harno A2 kuulamise 1. osas: lühikesed teated (20–30 s), kolm valikut, iga tekst kõlab kaks korda. Eksamil on 7 teadet. Aeg umbes 8 minutit.'),
      tag(B.reading('057_p_signs', 'Sildid jaamas.', 'Sofia vaatab jaamas silte ja teateid. Loe neid. Mida reisija peab tegema? Vasta lühidalt.', 'Balti jaamas',
        'Kassa. Avatud iga päev 6.30–21.00. Internetis ostetud piletit ei pea siin näitama.\n\nPiletiautomaat. Maksa ainult kaardiga. Automaat ei anna raha tagasi.\n\nPlatvormid 1–4: mine läbi tunneli. Rööbaste üle minna on keelatud!\n\nRongi peale tuleb minna vähemalt kaks minutit enne väljumist. Pärast seda uksed suletakse.\n\nJalgrattaga rongi: ainult viimasesse vagunisse. Rattapilet maksab üks euro.\n\nPagas. Kotti võib jätta kella kaheksast kuueni. Üks kott maksab päevas kolm eurot.\n\nKadunud asjad: küsi kassast. Asju hoitakse kolm kuud.\n\nLastele kuni seitse aastat on sõit tasuta. Laps peab sõitma koos täiskasvanuga.\n\nTualett on teisel korrusel. Kasutamine maksab viiskümmend senti.',
        [['Kas internetist ostetud pilet tuleb kassas ette näidata?', 'ei|ei pea|ei tule'], ['Mida automaadis ei saa kasutada?', 'sularaha|raha'], ['Kuidas tuleb platvormile minna?', 'läbi tunneli|tunneli kaudu|tunnelist'], ['Millal tuleb hiljemalt rongi peale minna?', 'kaks minutit enne väljumist|kaks minutit enne'], ['Kuhu saab jalgratta panna?', 'viimasesse vagunisse'], ['Kui palju maksab kaks kotti päevas?', 'kuus eurot|6 eurot'], ['Mitu kuud kadunud asju hoitakse?', 'kolm kuud|3 kuud|kolm'], ['Kes ei pea sõidu eest maksma?', 'lapsed kuni seitse aastat|väikesed lapsed|lapsed']]), { task: 'R07', level: 2 }),
      B.cloze('057_p_cloze', 'Sofia kiri emale.', 'Sofia kirjutab Helgile, mis kell ta tuleb. Vali igasse lünka üks variant.', 'Tere, ema!', [
        'Tere, ema! Me tuleme laupäeval Katiga {*rongiga|rongi|rongis}. Rong väljub Tallinnast kell üheksa viisteist.',
        '',
        'Tartusse {*saabub|saabuma|saabus} see kell üksteist kakskümmend. Palun ära tule meid {*jaama|jaamas|jaamast} ootama, me leiame ise tee.',
        '',
        'Kui rong {*hilineb|hilinema|hilineda}, saadan sulle sõnumi. Tagasi sõidame pühapäeval bussiga, sest see on odavam ja ei pea {*ümber istuma|ümber istuda|ümber istun}.',
        '',
        'Buss väljub kell neli {*kolmandalt|kolmandale|kolmandal} platvormilt. Bussipileti {*ostsin|ostis|ostma} juba internetist. Kati tahab sulle Soomest midagi tuua. Kas sul on veel seda mustikamoosi, mis Katile {*meeldib|meeldivad|meeldima}?',
      ], 'g_vocab'),
      B.errorfix('057_p_fix', 'Paranda Tomi plaan.', 'Tom kirjutas reisiplaani. Igas lauses on üks viga. Kirjuta iga lause õigesti.', [
        ['Rong väljub kell üheksa kolmandal platvormilt.', 'Rong väljub kell üheksa kolmandalt platvormilt.'], ['Buss saabub Pärnus kell kaksteist.', 'Buss saabub Pärnusse kell kaksteist.'], ['Rong hilineb täna kümme minutid.', 'Rong hilineb täna kümme minutit.'], ['Tartus ma pean bussile ümber istuda.', 'Tartus pean ma bussile ümber istuma.|Tartus ma pean bussile ümber istuma.'],
        ['Buss väljub Tallinna kell kaks.', 'Buss väljub Tallinnast kell kaks.'], ['Laupäeval sõidame Pärnu rongil.', 'Laupäeval sõidame Pärnusse rongiga.'], ['Mis kella rong Tartust väljub?', 'Mis kell rong Tartust väljub?'], ['Meie rong väljub teine platvormilt.', 'Meie rong väljub teiselt platvormilt.'],
      ]),
      B.formtext('057_p_viktor', 'Viktori reis.', 'Viktor sõidab venna juurde. Kirjuta sulgudes olev sõna vormis, mida lause vajab.', 'Viktor sõidab Rakverre', [
        'Viktor sõidab laupäeval [Rakverre] (Rakvere). Rong [väljub] (väljuma) [Tallinnast] (Tallinn) kell seitse.',
        '',
        'Täna hilineb rong kümme [minutit] (minut). [Rakveres] (Rakvere) [istub] (istuma) Viktor bussile ümber.',
        '',
        'Buss [saabub] (saabuma) Haljalasse kell üksteist. [Bussijaamast] (bussijaam) läheb Viktor venna juurde jalgsi.',
      ]),
      B.wordorder('057_p_order', 'Pane küsimus kokku.', 'Tom küsib kassas. Pane iga lause sõnad õigesse järjekorda.', ['Mis kell buss Pärnusse väljub?', 'Kust rong Tartusse täna väljub?', 'Kas ma pean Tartus ümber istuma?', 'Mitu minutit rong täna hilineb?', 'Mis kell buss Valka saabub?', 'Rong Tartusse väljub esimeselt platvormilt.', 'Buss hilineb täna kakskümmend minutit.', 'Viimane buss Tartust väljub kell üheksa.']),
      teach(tag(B.rolecards('057_p_cancel', 'Rong on tühistatud.', 'A on reisija, B on kassapidaja. Tehke vestlus kaks korda, teine kord kiiremini.', 'Oled reisija. Sinu rong kell 10 Tartusse on tühistatud. Küsi, mis rong järgmisena väljub, kust ja kas pilet kehtib. Küsi, kas saad raha tagasi.', 'Oled kassapidaja. Järgmine rong väljub kell 12 teiselt platvormilt. Vana pilet kehtib. Raha saab tagasi kuni kella üheksani õhtul.', ['Minu rong on tühistatud.', 'Mis kell järgmine rong väljub?', 'Kas pilet kehtib?'], ['Vabandust! Järgmine rong …', 'Teie pilet …', 'Raha saab tagasi …']), { task: 'S10', fluency: true }),
        'Üks-ühele: õpetaja on kassapidaja, õpilane reisija. Teine kord kiiremini ja õpilane on kassapidaja.'),
    ],
    transfer: [
      B.text('057_t_sit', 'Plaan ühele lehele', 'Neljapäeva õhtu. Reedel tuleb plaan teistele näidata. Sofia ja Dmitri aitavad kolme keelekooli õpilast, kes ei tea, mis reis neile sobib. Loe, mida nad tahavad. Siis teed sina koos teisega oma plaani.'),
      tag(B.profiles('057_t_people', 'Kolm reisijat.', 'Ene saatis info. Loe ja täida laused: mis reis igale inimesele sobib?', [
        ['Lucía, 34', ['ei taha ümber istuda', 'tahab näha merd', 'vaba laupäeval', 'buss sobib'], ['Lucíale sobib [Pärnu], sest seal on [meri].', 'Ta sõidab sinna [bussiga].']],
        ['Tom, 24', ['vähe raha', 'tahab näha vana ülikooli', 'õpilase soodushind', 'rong meeldib'], ['Tomile sobib [Tartu], sest seal on [ülikool].', 'Ta sõidab sinna [rongiga].']],
        ['Grete, 23', ['tahab näha linna piiri ääres', 'vaba pühapäeval', 'tagasi samal päeval', 'pilet edasi-tagasi'], ['Gretele sobib [Narva], sest see on [Venemaa] piiri ääres.', 'Ta ostab [edasi-tagasi] pileti.']],
        ['Olga, 41', ['kaks väikest last', 'ei taha kaua sõita', 'tahab olla looduses ja metsas', 'autot ei ole', 'tagasi samal õhtul'], ['Olgale sobib [Haapsalu], sest sõit on [lühike].', 'Ta sõidab sinna ja tagasi [bussiga].']],
      ], '2'), { level: 3 }),
      teach(tag(B.ideaCard('057_t_plan', 'Meie reisiplaan.', 'Leppige kokku üks nädalavahetuse reis. Kasutage sõiduplaani. Kirjutage plaan üles.',
        'Laupäeva hommikul on kõik vabad. Pühapäeva õhtuks peab olema kodus. Raha on kummalgi 30 eurot. Üks tahab rongiga, teine bussiga.',
        ['Tartu: rong 9.15–11.20, 11 €', 'Pärnu: buss 8.00–10.10, 9 €', 'Narva: rong 7.50–10.30, 10 €', 'Valga: rong + buss, 18 €', 'ööbimine 25 €'], 'Kuhu te sõidate, millega, mis kell ja kui palju see maksab?', [90, 120]), { task: 'S03', main: true }),
        'Üks-ühele: õpetaja tahab bussiga Pärnusse, õpilane valib ise teise koha. Õpilane küsib, selgitab ja leiab kokkuleppe. Lõpus ütleb õpilane plaani ja hinna.'),
      teach(tag(B.ideaCard('057_t_rank', 'Kelle plaan on parim?', 'Kuulake kolme plaani. Pange need järjekorda: kõige parem, teine ja kolmas.',
        'Kolm õpilast räägivad oma plaanist. Hinnake: kas plaan on selge? Kas raha jätkub? Kas viimane buss on plaanis?',
        ['koht ja transport', 'väljumine ja saabumine', 'ümberistumine', 'hind', 'tagasisõit'], 'Mis plaan on kõige parem ja miks?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja räägib kolm lühikest plaani (üks ilma tagasisõiduta). Õpilane järjestab ja põhjendab.'),
      B.examWriting('057_t_note', 'Plaan keelekooli lehele.', 'Kirjuta teistele õpilastele oma reisiplaanist 40–60 sõna. Kõik punktid peavad olema kirjas.', 'teade', {
        situation: 'Plaan peab mahtuma ühele lehele. Kirjuta lühidalt ja selgelt.',
        points: ['Kuhu ja millega te sõidate?', 'Mis kell väljub ja saabub?', 'Kas tuleb ümber istuda?', 'Kui palju see maksab?'],
        words: [40, 60], opening: 'Meie reisiplaan', closing: '',
      }),
      tag(B.speaking('057_t_record', 'Salvesta: minu plaan.', 'Salvesta kodus 45–60 sekundit: tutvusta oma reisiplaani nii, et teised saavad kõigest aru.', ['Kuhu sa sõidad?', 'Mis kell väljub transport?', 'Kas sa pead ümber istuma?', 'Kui palju see maksab?', 'Miks see koht on hea?'], [45, 60], ['Ma sõidan …', 'Buss väljub …', 'See on hea, sest …']), { task: 'S15' }),
      B.rubric('057_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Plaanis on koht, transport, aeg, ümberistumine ja hind.', 'Vormid on õiged: väljub Tallinnast, saabub Tartusse, teiselt platvormilt.', 'Kokkulepe on selge ja mõlemad ütlesid oma mõtte.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('057_t_self', ['Ma saan kuuldust aru jaama teadetest.', 'Ma leian sõiduplaanist aja ja platvormi.', 'Ma ütlen: väljub, saabub, hilineb.', 'Ma lepin teisega reisiplaani kokku.'], 'Reisiplaan on valmis'),
    ],
  },

  'a2-058': {
    title: 'Pileti ostmine ja küsimused',
    canDo: 'Ma loen piletireegleid, ostan kassas pileti ja kirjutan bussifirmale 60–80-sõnalise vastuse: mis juhtus ja mida ma palun.',
    discover: [
      B.review('058_d_review', [['Mis kell väljub rong Tartusse ja mis platvormilt?', 'a2-057'], ['Mida sa ütled, kui sa ei saa kontserdile tulla?', 'a2-048'], 'Kust sa viimati pileti ostsid?']),
      B.text('058_d_hook', 'Laupäeva hommik jaamas', 'Laupäeva hommikul on Sofia ja Kati Balti jaamas. Piletiautomaat ei tööta. Kassa ees on järjekord. Rong väljub poole tunni pärast. Kati ei ole Eestis kaua rongiga sõitnud ja küsib, kuidas nüüd pileti saab. Sofia näitab talle bussifirma reegleid telefonis.'),
      B.reading('058_d_rules', 'Kuidas pileti saab?', 'Sofia loeb Katile bussifirma reegleid. Loe neid ja vasta iga küsimuse kohta lühidalt.', 'Bussifirma Teekaaslane: piletid',
        'Pileteid saab osta internetist, bussijaama kassast ja bussijuhilt. Internetis on pilet kõige odavam. Bussijuhilt saab osta ainult siis, kui bussis on vabu kohti.\n\nSooduspileti saavad lapsed, õpilased ja pensionärid. Pensionäril peab olema kaasas pensionitunnistus. Õpilasel peab olema õpilaspilet. Sooduspilet on poole odavam kui täispilet.\n\nKui buss hilineb üle tunni, saad raha tagasi. Kirjuta selleks meie klienditeenindusele. Kui buss on tühistatud, saad sõita järgmise bussiga või raha tagasi küsida.\n\nKui tahad piletit teisele ajale vahetada, tee seda vähemalt tund enne väljumist. Pileti vahetamine maksab üks euro. Suure koti eest ei pea maksma, aga jalgratta eest tuleb maksta kolm eurot. Bussis on tasuta internet. Bussis ei tohi suitsetada ja süüa.',
        [['Kus on pilet kõige odavam?', 'internetis'], ['Millal saab pileti osta bussijuhilt?', 'kui bussis on vabu kohti|kui on vabu kohti'], ['Mida peab õpilane kaasa võtma?', 'õpilaspileti|õpilaspilet'], ['Täispilet maksab 14 eurot. Kui palju maksab sooduspilet?', 'seitse eurot|7 eurot|7'], ['Millal saab raha tagasi?', 'kui buss hilineb üle tunni|kui buss on tühistatud'], ['Mida saab teha, kui buss on tühistatud?', 'sõita järgmise bussiga|küsida raha tagasi|sõita järgmise bussiga või küsida raha tagasi'], ['Kui palju maksab pileti vahetamine?', 'üks euro|1 euro|ühe euro'], ['Mille eest tuleb bussis lisaks maksta?', 'jalgratta eest|jalgratta']]),
      tag(B.listening('058_d_desk', 'Vestlus kassas.', 'Sofia ostab kassas piletid. Kuula kaks korda. Mida ta peab nüüd tegema? Kirjuta lünka.', [
        'Sofia: Tere! Palun kaks piletit Tartusse.',
        'Urve: Tere! Kas rongile kell üheksa viisteist? Kas täispiletid?',
        'Sofia: Üks täispilet ja üks sooduspilet. Mina olen õpilane, siin on minu õpilaspilet.',
        'Urve: Selge. Kas üks ots või edasi-tagasi?',
        'Sofia: Üks ots, palun. Tagasi tuleme pühapäeval bussiga.',
        'Urve: Hästi. Kokku teeb see kuusteist eurot viiskümmend senti. Kuidas te maksate?',
        'Sofia: Kas ma saan kaardiga maksta?',
        'Urve: Jah, muidugi. Pange kaart siia. Rong väljub teiselt platvormilt.',
        'Sofia: Kas see rong sõidab otse Tartusse? Kas me peame kuskil ümber istuma?',
        'Urve: Rong sõidab otse. Ümberistumist ei ole. Aga minge kohe, sest teine platvorm on tunneli taga.',
        'Sofia: Kas rongis saab midagi süüa?',
        'Urve: Täna kahjuks kohvikut ei ole. Vee ja võileiva saate osta automaadist viimases vagunis.',
        'Sofia: Suur aitäh! Head päeva!',
        'Urve: Head reisi!',
      ], ['Sofia näitab kassas oma [õpilaspiletit|õpilaspileti].', 'Tagasi sõidavad nad pühapäeval [bussiga].', 'Piletid maksavad kokku kuusteist eurot ja viiskümmend [senti].', 'Sofia maksab [kaardiga].', 'Nad peavad minema [teisele] platvormile.', 'Rong sõidab Tartusse [otse].', 'Platvormile saab läbi [tunneli].', 'Süüa saab osta [automaadist].']), { task: 'L06' }),
      B.notice('058_d_notice', 'Märka: viisakad küsimused kassas', ['**Palun** kaks **piletit** Tartusse. (2, 3, 4 … + osastav)', '**Mis kell** järgmine buss väljub?', '**Kust** rong väljub? — **Teiselt** platvormilt.', '**Kui palju** üks pilet maksab?', '**Kas** bussis on veel kohti? **Kas ma saan** kaardiga maksta?', '**Üks ots** või **edasi-tagasi**? — Üks ots, palun.'], 'full'),
      B.transformation('058_d_ask', 'Mis on küsimus?', 'Kassapidaja annab vastuse. Mis küsimuse esitas reisija? Algus on antud.', [
        ['Buss väljub kell 14.20.', 'Mis kell …?', 'Mis kell buss väljub?'], ['Buss läheb viiendalt platvormilt.', 'Kust …?', 'Kust buss läheb?|Kust buss väljub?'],
        ['Pilet maksab kaheksa eurot.', 'Kui palju …?', 'Kui palju pilet maksab?'], ['Rong saabub Viljandisse kell 11.40.', 'Mis kell …?', 'Mis kell rong Viljandisse saabub?|Mis kell rong saabub Viljandisse?'],
        ['Jah, bussis on veel vabu kohti.', 'Kas …?', 'Kas bussis on veel vabu kohti?|Kas bussis on veel kohti?|Kas bussis on vabu kohti?'], ['Ei, Viljandis on ümberistumine.', 'Kas …?', 'Kas buss sõidab otse?|Kas see buss sõidab otse?'], ['Rong väljub täna kuuendalt platvormilt.', 'Kust …?', 'Kust rong täna väljub?|Kust rong väljub?'], ['Õpilase pilet maksab neli eurot.', 'Kui palju …?', 'Kui palju õpilase pilet maksab?'],
      ]),
      B.crossword('058_d_cross', 'Kassa sõnad.', 'Loe vihjet ja kirjuta sõna, mida kassa juures vaja läheb.', [
        ['Seda ostad enne sõitu', 'pilet'], ['Sealt ostad pileti, kui automaat ei tööta', 'kassa'], ['Sealt väljub rong', 'platvorm'], ['Pilet õpilasele ja pensionärile', 'sooduspilet'],
        ['Kui ei pea ümber istuma, sõidab buss …', 'otse'], ['Inimesed seisavad kassa ees ja ootavad: see on …', 'järjekord'], ['Bussi või rongi vaba …', 'koht'], ['Tema juhib bussi', 'bussijuht'],
      ], 'full'),
      B.vocab('058_d_vocab', 'Tunni sõnad.', ['sooduspilet — льготный билет', 'kassa — касса', 'järjekord — очередь', 'otse — прямо', 'maksma — платить', 'vahetama — менять', 'õpilane — ученик', 'kiri — письмо', 'raha — деньги', 'palun — пожалуйста']),
      tag(B.reading('058_d_fast', 'Kiiresti lugemine: kolm reisi.', 'Sul on 4 minutit. Loe kiiresti ja kirjuta vastused 1–3 sõnaga.', 'Kolm reisi',
        'Tom sõitis eelmisel aastal Riiga. Buss oli odav, üksteist eurot, aga sõit kestis neli ja pool tundi. Bussis oli külm. Tom ostis pileti internetist. Ta tuli tagasi sama bussiga ja ei maganud terve öö.\n\nLucía sõitis oma perega Pärnusse. Nad läksid autoga, sest neil oli palju kotte ja väike koer. Sõit kestis kaks tundi. Autos oli soe ja hea. Aga bensiin maksis rohkem kui kolm bussipiletit.\n\nGrete sõitis kaks aastat tagasi rongiga Narva. Rong oli uus ja väga puhas. Sõit kestis kolm tundi ja rongis oli tasuta internet. Pilet maksis üksteist eurot. Grete istus akna all ja vaatas metsi.',
        [['Kui palju Tomi pilet maksis?', 'üksteist eurot|11 eurot'], ['Kuhu Tom sõitis?', 'Riiga'], ['Kuidas Tom magas?', 'ei maganud|ta ei maganud'], ['Miks Lucía autoga läks?', 'palju kotte|neil oli palju kotte|kotid ja koer'], ['Kui kaua sõit Pärnusse kestis?', 'kaks tundi'], ['Milline oli rong Narva?', 'uus ja puhas|uus|puhas'], ['Kus Grete istus?', 'akna all'], ['Mida Grete vaatas?', 'metsi']]), { task: 'R15', fluency: true }),
      teach(tag(B.speaking('058_d_ask3', 'Kolm küsimust kassas.', 'Küsi kassas kolm korda sama asja kolme reisi kohta. Iga kord on kiirem ja selgem.', ['Kuhu sa sõidad: Pärnu, Narva või Viljandi?', 'Mis kell järgmine buss väljub?', 'Kust see väljub?', 'Kui palju pilet maksab?', 'Kas pead ümber istuma?'], [60, 120], ['Palun üks pilet …', 'Mis kell … väljub?', 'Kas ma saan …?']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpetaja on kassapidaja ja vastab; õpilane küsib kolm korda, iga kord kiiremini.'),
    ],
    practice: [
      B.choice('058_p_form', 'Mis sobib kassas?', 'Reisija räägib kassapidajaga. Vali lausesse õige sõna.', [
        ['Palun üks täispilet ___ kell kaksteist.', 'Tallinnasse', 'Tallinnas', 'Tallinnast'], ['Mis kell ___ täna järgmine buss?', 'väljub', 'väljuma', 'väljuda'], ['Kas ma saan siin ___ maksta?', 'kaardiga', 'kaart', 'kaardil'], ['Kas ma võin istuda sel korral ___ all?', 'akna', 'aken', 'aknas'],
        ['Palun kaks ___ Viljandisse ja tagasi.', 'piletit', 'pilet', 'piletid'], ['Kas ma saan siit õpilaspileti ___?', 'osta', 'ostma', 'ostan'], ['Ma olen pensionär, palun ___ pilet.', 'soodus', 'odav', 'täis'], ['Viljandi buss läheb täna ___ platvormilt.', 'kuuendalt', 'kuuendale', 'kuuendal'],
      ], 'full', 'g_notice'),
      teach(tag(B.cloze('058_p_phrases', 'Eksaminurk: mida öelda?', 'Reisijad räägivad kaheksas lühikeses vestluses. Vali igasse lünka kõige sobivam lause.', 'Kaheksa vestlust teel', [
        'Sofia: Vabandust, ma astusin teile rongis kogemata jalale. Seal on nii vähe ruumi ja mul on suur kott kaasas.',
        'Vanem mees: {*Pole midagi, juhtub!|Head isu, juhtub!|Palju õnne, juhtub!} Pange oma kott ülemise riiuli peale, seal on veel ruumi.',
        '',
        'Kati: Kas see koht akna all on vaba? Mul on pikk reis ees ja ma tahan natuke magada.',
        'Noor naine: {*Jah, palun istuge!|Jah, head aega!|Jah, jõudu tööle!} Mina tulen Tapal maha, nii et ka minu koht jääb varsti vabaks.',
        '',
        'Urve: Teie piletid on siin. Kaks piletit Tartusse, rong väljub teiselt platvormilt kell üheksa viisteist.',
        'Sofia: {*Suur aitäh!|Palun väga!|Tere tulemast!} Kas platvormile saab läbi tunneli või tuleb minna ümber maja?',
        '',
        'Helgi: Tere tulemast Tartusse, tüdrukud! Kuidas teil reis läks? Kas rong tuli õigel ajal või hilines jälle?',
        'Kati: {*Aitäh, reis läks hästi!|Palun, reis läks hästi!|Vabandust, reis läks hästi!} Rong tuli täpselt õigel ajal ja meil oli väga head kohad.',
        '',
        'Helgi: Te lähete juba? Kui kiiresti see aeg läks! Kas te võtsite kõik oma asjad kaasa?',
        'Sofia: {*Jah, ema. Head aega!|Jah, ema. Tere hommikust!|Jah, ema. Head isu!} Ma helistan sulle täna õhtul, kui me Tallinnasse jõuame.',
        '',
        'Sofia: Kati sõidab pühapäeva õhtul oma laevaga tagasi Helsingisse. Ta tuli siia ainult kolmeks päevaks.',
        'Malle: {*Head reisi, Kati!|Head ööd, Kati!|Pole tänu väärt, Kati!} Tule varsti jälle meile külla. Ma panin sulle kotti kaks moosipurki.',
        '',
        'Toivo: Ma vabandan, et buss jäi hiljaks. Eelmine buss läks katki ja me ei saanud kuidagi varem tulla.',
        'Kati: {*Pole viga, aga mul on kiire.|Palju õnne, aga mul on kiire.|Head reisi, aga mul on kiire.} Minu laev väljub kell üheksa kolmkümmend. Kas me jõuame õigel ajal sadamasse?',
        '',
        'Malle: Kas sa oled näljane? Sa oled terve päeva teel olnud ja kell on juba peaaegu kümme.',
        'Sofia: {*Jah, väga. Aitäh küsimast!|Jah, väga. Kohtumiseni!|Jah, väga. Terviseks!} Me sõime viimati Tartus, ema pannkooke. Kas sul on veel seda head suppi?',
      ], 'g_vocab'), { task: 'R12', harno: 'R1' }),
        'Nagu Harno A2 lugemise 1. osas: igapäevased väljendid ja viisakus, kolm valikut. Eksamil on 6 küsimust. Aeg umbes 8 minutit. Küsi õpilaselt: kus ja kellele nii öeldakse?'),
      tag(B.examListen('058_p_order', 'Kes mida ostis?', 'Viktor räägib telefonis, mida tema pere reisiks ostis. Kuula kaks korda ja ühenda.', 'match', [
        'Viktor: Tere, Helgi! Siin Viktor. Sa küsisid, kuidas meie pere suvel sinu juurde tuleb. Kuula nüüd, kes mida ostis.',
        'Viktor: Mina ostsin endale sooduspileti, sest ma olen pensionär. Mina tulen rongiga, kella üheksa viisteist rongiga.',
        'Viktor: Jaan ei tule rongiga. Tema ostis autosse uued rehvid. Ta sõidab autoga, sest tal on palju asju.',
        'Viktor: Kadri ostis lastele õhtused bussipiletid, sest Oskaril on enne veel jalgpall. Lastel on poole odavam.',
        'Viktor: Mia ei taha bussiga sõita, ta tahab koeraga koos olla. Muki ei saa bussi, nii et Mia ja Muki sõidavad Jaaniga.',
        'Viktor: Sofia ostis internetist ühe otsa pileti. Tal on õpilaspilet. Ta tuleb bussiga ja läheb pärast Pärnusse.',
        'Viktor: Anna ei tule. Ta ostis laevapileti Helsingisse, ta sõidab Kati juurde.',
        'Viktor: Markus sõidab jalgrattaga. Ta sõidab iga päev viiskümmend kilomeetrit. Kujuta ette! Tartu ei ole tema jaoks kaugel.',
        'Viktor: Ja Malle? Tema ei taha kuhugi sõita. Ta ütleb, et jääb koju raamatuid lugema.',
      ], [['Viktor ostis endale', 'sooduspileti rongile'], ['Jaan ostis autosse', 'uued rehvid'], ['Kadri ostis lastele', 'õhtused bussipiletid'], ['Mia ja Muki sõidavad', 'autoga koos Jaaniga'], ['Sofia ostis internetist', 'ühe otsa pileti'], ['Anna ostis', 'laevapileti Helsingisse'], ['Markus sõidab Tartusse', 'jalgrattaga'], ['Malle jääb', 'koju raamatuid lugema']]), { task: 'L09' }),
      B.errorfix('058_p_fix', 'Paranda Kati sõnum.', 'Kati õpib eesti keelt ja kirjutas vigadega. Igas lauses on üks viga. Kirjuta õigesti.', [
        ['Palun üks pilet Viljandi täna.', 'Palun üks pilet Viljandisse täna.'], ['Kus kell buss Tallinnast väljub?', 'Mis kell buss Tallinnast väljub?'], ['Palun kaks pilet Tartusse täna.', 'Palun kaks piletit Tartusse täna.'], ['Kas ma saan maksma kaardiga kassas?', 'Kas ma saan kaardiga kassas maksta?|Kas ma saan kassas kaardiga maksta?'],
        ['Kus buss Tartusse läheb? Viiendalt platvormilt.', 'Kust buss Tartusse läheb? Viiendalt platvormilt.'], ['Ma olen õpilane, palun soodus pilet.', 'Ma olen õpilane, palun sooduspilet.'], ['Kui palju maksab need kaks piletit?', 'Kui palju need kaks piletit maksavad?'], ['Kas bussis on veel vaba kohad?', 'Kas bussis on veel vabu kohti?'],
      ]),
      B.truefalse('058_p_tf', 'Õige või vale?', 'Mõtle Viktori kõnele ja kassa vestlusele. Kas lause on õige või vale?', [
        ['Viktor ostis sooduspileti, sest ta on pensionär.', true], ['Jaan sõidab rongiga, sest tal on vähe asju.', false], ['Lapsed maksavad bussis vähem kui täiskasvanud.', true], ['Muki saab koos Miaga bussi peale.', false],
        ['Sofia ostis kassas kaks piletit Tartusse.', true], ['Sofia ja Kati sõidavad Tartusse lennukiga.', false], ['Rongis ei ole täna kohvikut.', true], ['Sofia maksis piletite eest sularahaga.', false],
      ], 'full'),
      tag(B.writing('058_p_join', 'Ühenda laused.', 'Kirjuta kuus lauset kassast. Ühenda iga kaks mõtet sõnadega sest, aga, kui või ja.', [6, 8], ['sest', 'aga', 'kui', 'pilet'], 3), { task: 'W09' }),
      teach(tag(B.rolecards('058_p_train', 'Rongis.', 'A ja B istuvad rongis kõrvuti. Tutvuge ja küsige, kuhu teine sõidab. Tehke kaks korda.', 'Oled A. Sa sõidad Tartusse ema juurde. Ütle oma nimi ja kust sa tuled. Küsi, kuhu B sõidab, kas ta sõidab tihti ja kus ta maha tuleb.', 'Oled B. Sa sõidad Elvasse sõbra juurde. Ütle oma nimi ja kus sa töötad. Küsi, millal A tagasi tuleb ja mis kell ta jõuab.', ['Kas siin on vaba koht?', 'Kuhu te sõidate?', 'Kas te sõidate tihti?'], ['Minu nimi on …', 'Ma sõidan …', 'Ma tulen maha …']), { task: 'S01', fluency: true }),
        'Üks-ühele: õpetaja on kaasreisija, õpilane alustab vestlust. Teine kord kiiremini ja õpilane on B.'),
    ],
    transfer: [
      B.text('058_t_sit', 'Buss ei tulnud', 'Pühapäeval, 18. aprillil pidid Sofia ja Kati sõitma Tartust Tallinna bussiga kell 16.00. See buss jäi ära. Nad ootasid kaks tundi ja sõitsid bussiga kell 18.00. Kati jõudis laevale kell 21.25, viis minutit enne väljumist. Enne mängite läbi kassa olukorra. Siis loed kirja: esmaspäeval kirjutas Sofia bussifirmale ja sai vastuse. Vasta firmale.'),
      teach(tag(B.rolecards('058_t_desk', 'Kassas: buss on täis.', 'A on reisija, B on kassapidaja. Buss on täis. Leidke koos uus lahendus.', 'Oled reisija. Sa tahad kaks piletit Narva kell 10: üks täispilet ja üks pensionärile. Buss on täis. Küsi, mis kell järgmine väljub ja kas uus pilet maksab rohkem. Leia uus lahendus.', 'Oled kassapidaja. Buss kell 10 on täis. Paku bussi kell 12 või rongi kell 11. Küsi piletite tüüpi ja kuidas reisija maksab. Pensionäril peab olema pensionitunnistus.', ['Palun kaks piletit Narva.', 'Kas … on veel kohti?', 'Mis kell järgmine buss väljub?'], ['Kahjuks on buss täis.', 'Järgmine buss väljub …', 'Kas te soovite sooduspiletit?']), { task: 'S04' }),
        'Üks-ühele: õpetaja on kassapidaja ja ütleb kõigepealt „Kõik on täis”. Õpilane küsib, võrdleb ja otsustab. Siis vahetage rollid.'),
      B.insertion('058_t_mail', 'Teekaaslase kiri.', 'Loe klienditeeninduse kirja. Pane igasse lünka sobiv lause, üks lause jääb üle.', 'Teie reis 18. aprillil', [
        'Tere, Sofia!',
        '',
        'Aitäh, et te meile kirjutasite. [[Meil on väga kahju, et buss jäi ära.]] Bussil oli Tartus tehniline probleem ja teist bussi ei olnud kohe võtta. Bussijuht helistas meile, aga meil ei olnud kedagi teist saata.',
        '',
        'Te sõitsite kell 18.00 väljunud bussiga. [[Teie pilet kehtis ka selles bussis.]] Meie reeglite järgi saate raha tagasi, kui buss hilineb üle tunni. Teie buss hilines kaks tundi.',
        '',
        '[[Raha saamiseks vajame teilt natuke infot.]] Palun kirjutage, mis numbriga pilet teil oli ja kui palju te selle eest maksite. Kirjutage ka, mis teie reisil veel juhtus. Meie töötajad loevad kõiki kirju ja tahavad oma tööd paremini teha.',
        '',
        'Kui teil oli reisi tõttu lisakulusid, palun kirjutage ka need. [[Taksoarve võite saata pildina.]] Me vastame teile viie tööpäeva jooksul ja saadame raha teie pangakontole.',
        '',
        'Lugupidamisega, Eve Ross, Teekaaslane',
      ], ['Meie bussid ei hiline kunagi.']),
      tag(B.examWriting('058_t_reply', 'Vastus Teekaaslasele.', 'Vasta Eve Rossi kirjale 60–80 sõnaga. Kirjuta kõigist neljast punktist.', 'vastus', {
        situation: 'Sa oled Sofia. Buss kell 16.00 jäi ära. Pilet maksis 8 eurot, selle number on 4471. Kati jõudis sadamasse ainult taksoga, takso maksis 12 eurot.',
        points: ['Mis numbriga pilet sul oli ja kui palju see maksis?', 'Mis reisil juhtus?', 'Kui palju sa taksole raha kulutasid?', 'Mida sa bussifirmalt palud?'],
        words: [60, 80], opening: 'Tere, Eve Ross!', closing: 'Lugupidamisega',
      }), { level: 4, main: true }),
      tag(B.writing('058_t_kati', 'Sõnum Katile.', 'Sama asi teisele inimesele: kirjuta Katile lühike sõnum ja kirjelda, mida firma vastas.', [5, 6], ['raha', 'buss', 'kiri', 'pilet'], 2), { task: 'W12' }),
      tag(B.speaking('058_t_record', 'Salvesta: kui midagi läks valesti.', 'Salvesta kodus 45–60 sekundit: üks reis, kus midagi läks valesti.', ['Kuhu sa sõitsid?', 'Mis juhtus?', 'Kellega sa rääkisid?', 'Kuidas see lõppes?', 'Mida sa nüüd teistmoodi teed?'], [45, 60], ['Ma sõitsin …', 'Siis juhtus nii, et …', 'Lõpuks …']), { task: 'S15' }),
      B.rubricW2('058_t_rubric'),
      B.selfcheck('058_t_self', ['Ma loen piletireegleid ja leian, mis mulle kehtib.', 'Ma küsin kassas aega, platvormi, hinda ja ümberistumist.', 'Ma ostan pileti ja leian lahenduse, kui buss on täis.', 'Ma vastan bussifirma kirjale ja ütlen, mida ma palun.'], 'Kiri on saadetud'),
    ],
  },

  'a2-059': {
    title: 'Lihtminevik — teekond',
    canDo: 'Ma loen reisijuttu ja räägin 6–8 lausega oma reisist minevikus: kuhu ja millega ma sõitsin, mida nägin ja millal tagasi tulin.',
    discover: [
      B.review('059_d_review', [['Mida kirjutas Sofia bussifirmale?', 'a2-058'], ['Mida sa ütled arstile, kui sul valutab selg?', 'a2-043'], 'Mida sa eile pärast tööd või kooli tegid?']),
      B.vocab('059_d_vocab', 'Tunni sõnad.', ['jõudma — добираться', 'ootama — ждать', 'tagasi — обратно', 'eelmine — прошлый', 'nägema — видеть', 'lugema — читать', 'jalutama — гулять', 'eile — вчера', 'sõitma — ехать', 'tulema — приходить']),
      B.text('059_d_hook', 'Esmaspäeva hommik', 'Esmaspäeva hommikul küsib õpetaja Maret keelekoolis: „Kuidas nädalavahetus läks?” Sofial on palju rääkida. Ta kirjutas sellest ka oma blogisse. Mis Tartus juhtus? Miks Kati peaaegu laevast maha jäi?'),
      tag(B.reading('059_d_blog', 'Sofia blogi.', 'Loe Sofia blogi kolme osa. Mis pealkiri sobib igale osale? Vasta ka küsimustele.', 'Minu nädalavahetus Tartus',
        'Esimene osa. Reedel õhtul tuli Kati Soomest Tallinna. Laev jõudis sadamasse kell kuus. Ta sõitis bussiga kesklinna ja siis Mustamäele. Mina olin trennis, aga Malle tegi talle ukse lahti. Õhtul sõime Malle suppi ja rääkisime kaua. Me nägime viimati kaks aastat tagasi!\n\nTeine osa. Laupäeval läksime hommikul vara jaama. Automaat ei töötanud, nii et ostsin piletid kassast. Rong väljus täpselt õigel ajal. Sõit kestis kaks tundi. Rongis lugesin raamatut ja Kati magas. Tartus ootas ema meid juba koju. Ta tegi pannkooke. Pärastlõunal käisime Toomemäel ja nägime vana ülikooli. Õhtul jalutasime jõe ääres.\n\nKolmas osa. Pühapäeval pidime sõitma kell neli bussiga. Me olime õigel ajal bussijaamas, aga bussi ei tulnud. Ootasime kaks tundi! Järgmine buss väljus alles kell kuus ja Tallinnasse jõudsime pool üheksa. Kati laev väljus üheksa kolmkümmend. Sõitsime taksoga sadamasse ja Kati jooksis laevale. Ta jõudis viis minutit enne väljumist. Nüüd me naerame selle üle, aga tol hetkel ei olnud naljakas.',
        [['Mis pealkiri sobib esimesele osale: „Pikk ootamine” või „Kati tuleb”?', 'Kati tuleb'], ['Mis pealkiri sobib kolmandale osale: „Pikk ootamine” või „Pannkoogid”?', 'Pikk ootamine'], ['Kes tegi Katile ukse lahti?', 'Malle'], ['Miks ostis Sofia piletid kassast?', 'automaat ei töötanud|sest automaat ei töötanud'], ['Mida Sofia rongis tegi?', 'luges raamatut|ta luges raamatut'], ['Mis kell jõudsid nad pühapäeval Tallinnasse?', 'pool üheksa|20.30|kell 20.30'], ['Millega sõitsid nad sadamasse?', 'taksoga'], ['Kas Kati jõudis laevale?', 'jah|jõudis|jah, viis minutit enne väljumist']]), { task: 'R09' }),
      B.notice('059_d_notice', 'Märka: lihtminevik', ['ma **käisin**, sa **käisid**, ta **käis**, me **käisime**, te **käisite**, nad **käisid**', 'Teistmoodi: minema → ma **läksin**, ta **läks** · tulema → ma **tulin**, ta **tuli**', 'olema → ma **olin**, ta **oli** · nägema → ma **nägin**, ta **nägi** · sööma → ma **sõin**, ta **sõi**', 'Küsimus: **Kuhu** sa **sõitsid**? **Kas** sa **käisid** Tartus?', 'Eitus: Ma **ei käinud**. Buss **ei tulnud**.', 'Aeg: **eile**, **eelmisel laupäeval**, **aasta tagasi**'], 'full'),
      B.table('059_d_rule', 'Leia vorm blogist.', 'Sofia blogis on need tegusõnad. Täida tabel: mis on minevikus vorm „ma” ja „ta”.', 'Tegusõna, ma (eile), ta (eile)', [
        'minema | [läksin] | [läks]', 'tulema | [tulin] | [tuli]', 'nägema | [nägin] | [nägi]', 'olema | [olin] | [oli]', 'sõitma | [sõitsin] | [sõitis]', 'jõudma | [jõudsin] | [jõudis]', 'sööma | [sõin] | [sõi]', 'ootama | [ootasin] | [ootas]',
      ], 'g_notice'),
      tag(B.listening('059_d_numbers', 'Kati ajad.', 'Kati räägib oma reisi aegu ja hindu. Kuula kaks korda ja kirjuta number lünka.', [
        'Kati: Tere, Jaan! Ma jõudsin koju. Reis oli väga pikk.',
        'Kati: Reedel väljus laev kell neli. Pilet maksis kolmkümmend eurot.',
        'Kati: Rong Tartusse väljus laupäeval kell üheksa viisteist. Minu pilet maksis üksteist eurot.',
        'Kati: Tartus olime kaks ööd ja tegime kolm jalutuskäiku. Ema Helgi tegi kakskümmend pannkooki!',
        'Kati: Buss tagasi väljus alles kell kuus. See maksis kaheksa eurot.',
        'Kati: Tallinna jõudsime alles pool üheksa. Takso sadamasse maksis kaksteist eurot.',
        'Kati: Laeval olin ma juba viis minutit enne väljumist.',
      ], ['Laev väljus reedel kell [neli|4|16].', 'Laevapilet maksis [kolmkümmend|30] eurot.', 'Rongipilet maksis [üksteist|11] eurot.', 'Helgi tegi [kakskümmend|20] pannkooki.', 'Buss väljus kell [kuus|6|18].', 'Bussipilet maksis [kaheksa|8] eurot.', 'Takso maksis [kaksteist|12] eurot.', 'Kati oli laeval [viis|5] minutit enne väljumist.']), { task: 'L10' }),
      B.formtext('059_d_form', 'Viktori reis Riiga.', 'Viktor käis eelmisel nädalal Riias. Kirjuta tegusõna minevikus.', 'Viktor Riias', [
        'Eelmisel nädalal [käis] (käima) Viktor Riias. Ta [sõitis] (sõitma) sinna bussiga, sest bussipilet oli odav.',
        '',
        'Teekond [kestis] (kestma) neli tundi. Bussis [luges] (lugema) Viktor ajalehte ja [magas] (magama) natuke.',
        '',
        'Riias [nägi] (nägema) ta vanalinna ja mitmeid kirikuid. Õhtul [sõi] (sööma) ta väikeses restoranis kala ja [tuli] (tulema) pühapäeval koju tagasi.',
      ]),
      teach(tag(B.speaking('059_d_432', 'Minu nädalavahetus kolm korda.', 'Räägi oma viimasest nädalavahetusest kolm korda: 2 minutit, siis 1,5 ja lõpuks 1 minut.', ['Kuhu sa läksid?', 'Millega sa sõitsid?', 'Keda sa nägid?', 'Mida sa sõid?', 'Mis kell sa koju jõudsid?'], [60, 120], ['Ma käisin …', 'Ma sõitsin …', 'Koju jõudsin …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama juttu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda.'),
      teach(tag(B.speaking('059_d_best', 'Parim reis, halvim reis.', 'Ütle kolmele inimesele: mis oli sinu kõige parem ja kõige halvem reis? Miks?', ['Mis oli sinu kõige parem reis?', 'Miks see oli hea?', 'Mis oli kõige halvem reis?', 'Mis siis juhtus?'], [60, 120], ['Minu parim reis oli …, sest …', 'Halb oli see, et …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane ütleb oma arvamuse õpetajale kolm korda, iga kord natuke kiiremini; õpetaja küsib: „Miks?”'),
    ],
    practice: [
      B.match('059_p_pairs', 'Täna ja eile.', 'Ühenda olevikus lause ja sama mõte minevikus. Vaata tegusõna ja aja sõna.', [
        ['Täna sõidan ma bussiga.', 'Eile sõitsin ma bussiga.'], ['Täna läheb Kati jaama.', 'Eile läks Kati jaama.'], ['Täna tuleme hilja koju.', 'Eile tulime hilja koju.'], ['Täna olen ma Pärnus.', 'Eile olin ma Pärnus.'],
        ['Täna näevad nad merd.', 'Eile nägid nad merd.'], ['Täna ööbib ta hotellis.', 'Eile ööbis ta hotellis.'], ['Täna sööme kohvikus.', 'Eile sõime kohvikus.'], ['Täna jõuab buss hilja.', 'Eile jõudis buss hilja.'],
      ], 'full', 'g_notice'),
      tag(B.examListen('059_p_radio', 'Raadio: Tomi reis.', 'Ülle räägib raadios Tomiga tema jalgrattareisist. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ülle: Tere! Täna on stuudios Tom. Ta tuli eelmisel suvel jalgrattaga Inglismaalt Eestisse. Tom, kui kaua see kestis?',
        'Tom: Tere! Reis kestis viis nädalat. Ma alustasin juunis ja jõudsin Tallinna juuli lõpus.',
        'Ülle: Miks te rattaga sõitsite, mitte lennukiga?',
        'Tom: Ma tahtsin näha, kuidas maa ja inimesed muutuvad. Lennukist seda ei näe. Ja lennuk ei ole loodusele hea.',
        'Ülle: Mis oli kõige raskem?',
        'Tom: Saksamaal sadas kaks nädalat vihma. Ma olin märg ja väsinud. Ühel õhtul tahtsin juba koju minna.',
        'Ülle: Kus te ööbisite?',
        'Tom: Tavaliselt telgis. Mõnikord kutsusid inimesed mind oma koju. Poolas andis üks pere mulle süüa ja magamiskoha.',
        'Ülle: Mis oli kõige ilusam?',
        'Tom: Läti rand. Seal ei olnud kedagi. Ma jäin kaheks päevaks ja ujusin igal hommikul.',
        'Ülle: Ja mis teile esimesena Eestis meeldis?',
        'Tom: Mustikad! Ma ostsin neid tee ääres ühelt vanaemalt. Ta rääkis minuga eesti keeles ja ma ei saanud midagi aru. Siis ma otsustasin eesti keelt õppida.',
      ], [
        ['Kui kaua Tomi reis kestis?', 'viis nädalat', 'kaks nädalat', 'üks aasta'], ['Miks Tom lennukiga ei tulnud?', 'ta tahtis maad näha', 'tal ei olnud raha', 'ta kardab lennata'], ['Kus sadas kaks nädalat vihma?', 'Saksamaal', 'Poolas', 'Lätis'], ['Kus Tom tavaliselt ööbis?', 'telgis', 'hotellis', 'sõprade juures'],
        ['Kes andis talle süüa?', 'üks pere Poolas', 'üks koolipoiss Lätis', 'Ülle'], ['Mis oli kõige ilusam?', 'Läti rand', 'Saksa mets', 'Poola linn'], ['Mida Tom Eestis esimesena ostis?', 'mustikaid', 'piletit', 'pannkooke'], ['Miks Tom hakkas eesti keelt õppima?', 'ta ei saanud vanaemast aru', 'tal oli vaja tööd', 'nii ütles Ülle'],
      ]), { task: 'L02' }),
      B.categorize('059_p_sort', 'Lihtne või teistmoodi?', 'Tomi ja Sofia jutus on palju tegusõnu. Mis vormid tuleb eraldi meelde jätta?', [
        ['tavaline vorm', ['käisin', 'sõitsin', 'ootasin', 'jõudsin', 'magasin', 'ostsin']],
        ['jäta meelde', ['läksin', 'tulin', 'nägin', 'sõin', 'jõin', 'tõin']],
      ], 'full', 'g_vocab'),
      B.translation('059_p_tr', 'Kuidas öelda eesti keeles?', 'Sofia räägib vene keeles sõbrale. Ütle kõik sama eesti keeles ja kirjuta üles.', ['Вчера я была в Тарту.', 'На прошлой неделе мы ездили в Ригу.', 'Дорога заняла два часа.', 'Мы ночевали в гостинице.', 'Домой я приехала поздно вечером.', 'В прошлую субботу я была в Пярну.', 'Автобус отправился в семь часов.', 'Мы не успели на последний автобус.'], 'full', 'g_vocab'),
      B.dictation('059_p_dict', 'Sofia räägib edasi.', 'Sofia räägib Annale, mis pühapäeval juhtus. Kirjuta iga lause üles.', ['Eile käisin ma Tartus ema juures.', 'Meie buss ei tulnud õigel ajal.', 'Me ootasime kaks tundi bussijaamas.', 'Tallinna jõudsime alles õhtul.', 'Kati jooksis kiiresti laevale.', 'Rong väljus täpselt õigel ajal.', 'Pärastlõunal nägime vana ülikooli.', 'Ema tegi meile palju pannkooke.'], 8),
      tag(B.bankText('059_p_bank', 'Jaani vastus Katile.', 'Jaan vastab Kati sõnumile. Pane igasse lünka sõna kastist. Kaks sõna jääb üle.', 'Tere, Kati!', [
        'Tere, Kati! Aitäh sõnumi eest! Kuidas sa koju [[jõudsid]]? Sofia rääkis mulle teie reisist. Ma [[naersin]] kaua, aga see ei olnud tegelikult naljakas.',
        '',
        'Kui mina olin noor, [[sõitsin]] ma ükskord Pärnusse, aga viimane buss läks minu nina eest ära. Ma [[ootasin]] terve öö bussijaamas, sest raha ei olnud. Hommikul oli mul kõht väga tühi.',
        '',
        'Mia [[joonistas]] sulle pildi. Pildil on väike laev ja sina jooksed selle peale. Ta tahab, et sa [[tuled]] suvel jälle. Oskar küsib, kas Soomes on ka häid jalgpallureid.',
        '',
        '[[Tule]] järgmine kord kauemaks! Siis lähme maale, Viktori juurde. Kadri saadab sulle tervisi. Jaan',
      ], ['lähme', 'Ostsin']), { task: 'R04' }),
      teach(tag(B.rolecards('059_p_cards', 'Eksaminurk: üks küsib, teine vastab.', 'A küsib kaardi märksõnade järgi, B vastab. Siis vahetage kaardid.', 'Oled A. Küsi B käest tema reisi kohta: kuhu, millal, millega, kui kaua, kellega, mis oli kõige toredam, mis kell tagasi. Kasuta minevikku.', 'Oled B. Sinu reis: Pärnu, eelmisel laupäeval, bussiga, 2 tundi, õega, rand ja jäätis, tagasi kell 8 õhtul. Vasta täislausega.', ['Kuhu sa sõitsid?', 'Millal sa käisid?', 'Kellega sa läksid?'], ['Ma sõitsin …', 'Me käisime …', 'Tagasi tulime …']), { harno: 'S2' }),
        'Nagu Harno A2 rääkimise 2. osas: ideekaart märksõnadega, üks küsib, teine vastab, siis vahetatakse. Aeg umbes 8 minutit (eksamil 5–6). Üks-ühele: õpetaja vastab, siis küsib tema.'),
    ],
    transfer: [
      B.text('059_t_sit', 'Pildid laual', 'Vaata pilti: Anna vaatab kodus oma eilse teekonna pilte. Ka eelmisel nädalavahetusel oli Anna ära. Ta kirjutab Sofiale oma reisist Viljandisse. Loe seda kirja ja mõtle oma reisile. Täna räägid sina oma reisist.'),
      tag(B.insertion('059_t_anna', 'Anna reis Viljandisse.', 'Loe Anna kirja. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Sõit Viljandisse', [
        'Tere, Sofia! Sina käisid Tartus, aga ka mina olin ära. Eelmisel nädalavahetusel käisin Viljandis. [[Minu sõbranna Tiiu elab seal.]] Ta kutsus mind juba talvel.',
        '',
        'Reedel õhtul sõitsin bussiga. Bussis oli külm ja sõit kestis kaks ja pool tundi. Ma ostsin pileti internetist, sest see on odavam. [[Viljandisse jõudsin alles kell üheksa.]] Tiiu ootas mind bussijaamas ja me läksime kohe tema koju.',
        '',
        'Laupäeval oli ilus ilm. Hommikul läksime järve äärde. [[Seal nägime palju inimesi jalgratastega.]] Pärast lõunat käisime lossimägedel ja ma tegin palju pilte. Õhtul tegi Tiiu kala ja me rääkisime kaua. Viljandi on väike linn, aga mulle meeldis seal väga.',
        '',
        '[[Pühapäeval tulin bussiga tagasi.]] Buss väljus kell neli. Sellel korral oli kõik hästi ja Tallinna jõudsin õigel ajal. Bruno ootas mind kodus väga, ta oli naabri juures.',
        '',
        'Järgmine kord tule ka! Tiiu ütles, et tal on kaks voodit. Kallistan! Anna',
      ], ['Laev Helsingisse väljus varahommikul.']), { task: 'R16' }),
      teach(tag(B.speaking('059_t_tell', 'Minu reis.', 'Räägi 6–8 lausega ühest oma reisist. Teised küsivad pärast kaks küsimust.', ['Kuhu sa sõitsid ja millal?', 'Millega sa sõitsid ja kui kaua teekond kestis?', 'Mida sa seal nägid ja tegid?', 'Mis oli kõige toredam või raskem?', 'Millal sa tagasi tulid?'], [90, 120], ['Eelmisel … käisin ma …', 'Ma sõitsin …', 'Tagasi tulin …']), { task: 'S07', level: 4, main: true }),
        'Üks-ühele: õpilane räägib õpetajale oma reisist. Õpetaja küsib pärast kaks küsimust minevikus. Hinda: kas on 6–8 lauset, kas vormid on minevikus.'),
      teach(tag(B.ideaCard('059_t_next', 'Kuhu järgmine kord?', 'Te räägite oma reisidest. Nüüd leppige kokku üks ühine reis järgmisel kuul.',
        'Teie eelmised reisid olid erinevad. Üks käis Tartus ja teine Pärnus. Järgmisel kuul on üks vaba nädalavahetus. Mõlemal on vähe raha.',
        ['Viljandi', 'Haapsalu', 'Narva', 'rong', 'buss', 'ööbimine sõbra juures'], 'Kuhu te sõidate, millega ja miks mitte sinna, kus te juba käisite?', [90, 120]), { task: 'S03' }),
        'Üks-ühele: õpetaja räägib oma eelmisest reisist ja tahab minna ainult sinna tagasi; õpilane pakub uue koha. Lõpus ütleb õpilane, milles te kokku leppisite.'),
      B.examWriting('059_t_story', 'Lugu keelekooli lehte.', 'Kirjuta oma reisist 60–80 sõna. Kõik on juba juhtunud, kirjuta minevikus.', 'jutt', {
        situation: 'Keelekooli lehe teema on „Minu kõige toredam või kõige raskem reis”.',
        points: ['Kuhu ja millal sa sõitsid?', 'Kellega ja millega?', 'Mis juhtus?', 'Millal sa tagasi tulid?'],
        words: [60, 80],
      }),
      tag(B.speaking('059_t_record', 'Salvesta: pilt ja minu teekond.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: kirjelda pilti ja räägi, kuhu sina eile läksid.', ['Kes on pildil ja mida ta teeb?', 'Mis pilte ta vaatab?', 'Kuhu ta eile läks ja millega?', 'Kuhu sina eile läksid?', 'Mis eile kõige rohkem meeldis?'], [45, 60], ['Pildil on …', 'Anna vaatab …', 'Eile ma …']), { task: 'S06' }),
      B.rubricSpeaking('059_t_rubric'),
      B.selfcheck('059_t_self', ['Ma loen reisijuttu ja leian, kuhu ja millega inimene sõitis.', 'Ma ütlen lihtminevikus: käisin, läksin, tulin, nägin.', 'Ma räägin oma reisist 6–8 lausega.', 'Ma küsin teiselt inimeselt tema reisi kohta.'], 'Reis on räägitud'),
    ],
  },

  'a2-060': {
    title: 'Proovieksam 1: reisimine',
    assessment: true,
    canDo: 'Ma näitan proovieksamis, et loen silte ja kirja, saan kuuldust aru, kirjutan sõnumi ja räägin reisimisest (eesmärk on vähemalt 80% igas osas).',
    discover: [
      B.text('060_d_intro', 'Proovieksam Harno A2 vormis', 'Täna teed esimese proovieksami Harno A2 vormis. Eksamil on neli osa: kirjutamine, lugemine, kuulamine ja rääkimine. Igal osal on oma aeg. See leht on soojendus enne eksamit: korda mooduli tähtsamat. Eesmärk on vähemalt 80% igas osas.'),
      B.notice('060_d_notice', 'Mooduli kokkuvõte', ['Millega? **bussiga**, **rongiga**, **laevaga**, aga **jalgsi**', 'Kus? **peatuses** · Kuhu? **peatusesse** · Kust? **peatusest**', 'Sõiduplaan: **väljub Tallinnast**, **saabub Tartusse**, **hilineb** kümme **minutit**, **teiselt platvormilt**', 'Kassas: **Palun kaks piletit.** **Mis kell …?** **Kust …?** **Kui palju …?** **Kas …?**', 'Minevik: **käisin**, **läksin**, **tulin**, **nägin**, **sõitsin**; buss **ei tulnud**'], 'full'),
      B.vocab('060_d_vocab', 'Mooduli võtmesõnad.', ['rahakott — кошелёк', 'lennujaam — аэропорт', 'sadam — порт', 'platvorm — платформа', 'väljuma — отправляться', 'saabuma — прибывать', 'pilet — билет', 'kassa — касса', 'kaotama — терять', 'tagasi — обратно']),
      B.reading('060_d_letter', 'Kati kiri.', 'Korda: Kati kirjutab Sofiale pärast reisi. Loe ja kirjuta vastused lühidalt.', 'Tere, Sofia!',
        'Tere, Sofia! Ma olen jälle Helsingis. Laev jõudis kohale pool kaksteist öösel. Bussid enam ei sõitnud, nii et läksin koju jalgsi. Tee kestis nelikümmend minutit, sest kohver oli raske. Hommikul olin väga väsinud, aga tööle jõudsin õigel ajal. Sinu ema moos jäi terveks! Aitäh sulle ja Mallele kõige eest. Tartu oli väga ilus ja mulle meeldisid Toomemäe vanad puud. Bussifirma kirjutas sulle ka? Kas sa said raha tagasi? Mina sain ainult vabanduse. Järgmisel korral tule sina minu juurde. Laevapilet on odav, kui ostad selle internetist. Helsingis on suvel palju toredaid kohti. Me võime sõita ka saartele. Kirjuta mulle, millal sul aega on.',
        [['Mis kell laev Helsingisse jõudis?', 'pool kaksteist|kell 23.30|23.30'], ['Kuidas Kati koju läks?', 'jalgsi|jala'], ['Miks tee kestis kaua?', 'kohver oli raske|sest kohver oli raske'], ['Mis jäi terveks?', 'moos|ema moos'], ['Mis Katile Tartus meeldis?', 'Toomemäe vanad puud|vanad puud'], ['Mida sai Kati bussifirmalt?', 'vabanduse|ainult vabanduse']]),
      B.choice('060_d_quiz', 'Mooduli viktoriin.', 'Mida sa selle mooduli reisist mäletad? Vali iga lause kohta õige vastus.', [
        ['Millega tuli Kati Soomest Tallinna?', 'laevaga', 'lennukiga', 'bussiga'], ['Kes tegi Katile Mustamäel ukse lahti?', 'Malle', 'Anna', 'Maret'], ['Mis kell väljus rong Tartusse?', 'veerand kümme', 'pool kaheksa', 'kell kaksteist'], ['Kus pidi Dmitri ümber istuma?', 'Tartus', 'Viljandis', 'Narvas'],
        ['Mis juhtus pühapäeval bussiga?', 'see jäi ära', 'see läks Pärnusse', 'see tuli varem'], ['Millega jõudis Kati sadamasse?', 'taksoga', 'bussiga', 'rattaga'],
      ], 'full', 'g_read'),
      B.transformation('060_d_change', 'Teisiti öeldud.', 'Ütle sama mõte reisimise sõnadega. Alusta sõnadest, mis on antud.', [
        ['Ma kasutan tööle minekuks trammi.', 'Ma sõidan tööle …', 'Ma sõidan tööle trammiga.'], ['Täna tulen ma kell neli tagasi.', 'Eile tulin …', 'Eile tulin ma kell neli tagasi.|Eile tulin kell neli tagasi.'], ['Rong läheb Narvast ära kell kaks.', 'Rong väljub …', 'Rong väljub Narvast kell kaks.'], ['Laev tuleb Helsingisse kell üks.', 'Laev saabub …', 'Laev saabub Helsingisse kell üks.'], ['Bussiga ei saa täna sõita.', 'Buss on täna …', 'Buss on täna tühistatud.'], ['Lennuk tuleb tund aega hiljem.', 'Lennuk hilineb …', 'Lennuk hilineb üks tund.|Lennuk hilineb tund aega.|Lennuk hilineb ühe tunni.'],
      ]),
      B.categorize('060_d_sort', 'Kuhu see kuulub?', 'Pane reisi sõnad rühma, kus neid kõige sagedamini kasutad.', [
        ['transport', ['laev', 'tramm', 'lennuk', 'jalgratas']], ['jaam', ['platvorm', 'tabloo', 'tunnel', 'ootesaal']], ['pilet', ['täispilet', 'üks ots', 'edasi-tagasi', 'automaat']],
      ], 'full', 'g_vocab'),
      B.match('060_d_pairs', 'Küsimus ja vastus.', 'Ühenda reisija küsimus ja kassapidaja vastus. Mõtle, kus see vestlus toimub.', [
        ['Kas laevale saab jalgrattaga?', 'Jah, ratta pilet maksab viis eurot.'], ['Mis kell lennuk Riiga väljub?', 'Täna õhtul kell seitse.'], ['Kas Paide buss sõidab otse?', 'Ei, Türil on ümberistumine.'], ['Kust tramm kesklinna läheb?', 'Teiselt poolt teed.'], ['Kui kaua sõit Haapsallu kestab?', 'Umbes kaks tundi.'], ['Kas pilet kehtib ka homme?', 'Ei, ainult täna.'],
      ], 'full', 'g_vocab'),
      B.gaps('060_d_gaps', 'Reisija päevik.', 'Reisija kirjutab päevikut. Kirjuta sulgudes olev sõna vormis, mis lausesse sobib.', ['Hommikul ootasin kaua trammi [peatuses]. (peatus)', 'Linna sõitsin ma suure [laevaga]. (laev)', 'Lõuna ajal [käisin] ma vanalinnas. (käima)', 'Õhtul ostsin kassast kaks [piletit]. (pilet)', 'Meie buss väljus täpselt [Pärnust]. (Pärnu)', 'Hilisõhtul [jõudsime] me jälle koju. (jõudma)']),
      B.wordorder('060_d_order', 'Pane lause kokku.', 'Pane reisija laused kokku. Alusta suure tähega sõnast.', ['Lennuk väljub täna kell kuus.', 'Kas see tramm sõidab sadamasse?', 'Sõbranna tuli Soomest laevaga.', 'Eelmisel nädalal käisin ma Narvas.', 'Palun üks täispilet Haapsallu.', 'Meie rong hilines terve tunni.']),
      B.dictation('060_d_dict', 'Etteütlus enne eksamit.', 'Õpetaja loeb kuus lauset reisist kaks korda. Kirjuta need üles.', ['Lennujaam on kesklinna lähedal.', 'Kassa on täna kella kaheksani lahti.', 'Eile sõitsin ma rongiga Narva.', 'Laev saabub sadamasse kell kolm.', 'Kas pilet maksab rohkem kui viis eurot?', 'Me jõudsime Tartusse õigel ajal.'], 6),
      B.errorfix('060_d_fix', 'Leia viga.', 'Igas lauses on üks viga. Kirjuta terve lause õigesti.', [['Ma sõidan laupäeval Pärnusse bussis.', 'Ma sõidan laupäeval Pärnusse bussiga.'], ['Eile ma lähen rongiga Tartusse.', 'Eile läksin ma rongiga Tartusse.|Eile ma läksin rongiga Tartusse.'], ['Laev väljub Helsingi kell viis.', 'Laev väljub Helsingist kell viis.'], ['Ma ostsin kassast kolm pilet.', 'Ma ostsin kassast kolm piletit.'], ['Meie buss hilines kakskümmend minutid.', 'Meie buss hilines kakskümmend minutit.'], ['Tema tulis Soomest eile õhtul.', 'Tema tuli Soomest eile õhtul.']]),
      teach(B.speaking('060_d_warm', 'Enne rääkimisosa.', 'Vasta nagu proovieksami alguses: igale küsimusele kaks-kolm lauset.', ['Kuidas sinu nimi on ja kus sa elad?', 'Millega sa tavaliselt sõidad?', 'Kuhu sa viimati sõitsid?', 'Kuhu sa tahad suvel minna?'], [60, 90]),
        'Õpetaja küsib nagu eksamineerija. Ära paranda, pane tähele ainult vormid bussiga ja käisin.'),
    ],
    practice: [
      PART('060_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Kirjutage ilma sõnaraamatuta. Kirjutage kõigist punktidest. Teises ülesandes valige üks kahest teemast. Proovieksami eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('060_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi tekst vähemalt 25 sõnaga. Vastake neljale küsimusele.', 'teade', {
        situation: 'Visiitkaart: Toivo Rand, bussijuht · bussifirma Teekaaslane, Lastekodu 46, Tallinn · E–R 8–16 · tel 5533 8120 · info@teekaaslane.ee',
        points: ['Kes on Toivo Rand?', 'Kus ta töötab?', 'Millal ta tööl on?', 'Kuidas saab temaga ühendust võtta?'],
        words: [25, 40],
      }), { harno: 'W1' }),
      B.rubricW1('060_p_rw1', ['kes ta on', 'kus ta töötab', 'millal ta tööl on', 'kuidas ühendust võtta']),
      tag(B.examWriting('060_p_w2a', 'Kirjutamine 2, teema A. Sõnum.', 'Kirjutage sõbrale sõnum vähemalt 30 sõnaga. Vastake kõigile küsimustele.', 'teade', {
        situation: 'Sa leidsid rongist oma sõbra rahakoti. Kirjuta talle.',
        points: ['Kus sa rahakoti leidsid?', 'Mis rahakotis on?', 'Kus ja millal te kohtute?'],
        words: [30, 50], opening: 'Tere!',
      }), { task: 'W08', harno: 'W2a' }),
      tag(B.examWriting('060_p_w2b', 'Kirjutamine 2, teema B. Kirjeldus.', 'Kirjutage teemal „Minu kõige parem reis” vähemalt 30 sõna. Vastake kõigile küsimustele.', 'jutt', {
        situation: 'Teema: „Minu kõige parem reis”.',
        points: ['Kuhu ja millega sa sõitsid?', 'Mida sa seal tegid?', 'Miks see reis oli hea?'],
        words: [30, 50],
      }), { harno: 'W2b' }),
      B.rubricW2('060_p_rw2'),
      PART('060_p_rpart', 'R', { minutes: 45, points: 29, tasks: 5, note: 'Viis ülesannet nagu eksamil. Lugege iga ülesande juhist hoolikalt. Proovieksami eesmärk on vähemalt 24 punkti (80 %).' }),
      tag(B.choice('060_p_r1', 'Lugemine 1. Viisakad väljendid.', 'Lugege olukorda. Valige sobiv vastus.', [
        ['Sõber sõidab homme suvepuhkusele. Mida ütled?', 'Head puhkust!', 'Head ööd!', 'Tere tulemast!'], ['Võõras inimene aitas sul kohvri rongi tõsta. Mida ütled?', 'Suur aitäh!', 'Palju õnne!', 'Head isu!'], ['Sa tahad bussis mööda minna. Mida ütled?', 'Vabandust, kas ma saan mööda?', 'Tere hommikust!', 'Kohtumiseni homme!'],
        ['Sinu sõber jõudis pikalt reisilt koju. Mida ütled?', 'Tere tulemast koju!', 'Head reisi!', 'Jõudu tööle!'], ['Kassapidaja annab sulle piletid ja ütleb „Palun!”. Mida vastad?', 'Aitäh!', 'Pole viga!', 'Tervist!'], ['Bussis aevastab sinu kõrval inimene. Mida ütled?', 'Terviseks!', 'Head reisi!', 'Vabandust, ei saa!'],
      ], 'full', 'g_read'), { harno: 'R1' }),
      tag(B.adsmatch('060_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Mis tekstis on see info? Kirjutage täht.', [
        ['Saarte buss', 'Suvel sõidab buss Tallinnast Saaremaale kaks korda päevas. Buss sõidab ka laevale, nii et te ei pea väljuma. Reis kestab neli tundi. Pilet maksab kaksteist eurot, lastele kuus. Pilet tuleb osta ette internetist. Bussis on tasuta internet, aga süüa ei saa. Võtke võileivad kaasa.'],
        ['Rattaga rongis', 'Sellest kevadest saab rattaga rongi viimasesse vagunisse. Vagunis on ruumi kümnele rattale. Ratta pilet maksab üks euro ja selle saab osta rongist. Laste rattad on tasuta. Nädalavahetusel on palju reisijaid, nii et tulge varem. Elektrirattaga rongi ei saa.'],
        ['Reisiinfo jaamas', 'Uus reisiinfo on avatud Balti jaama teisel korrusel iga päev kella kaheksast kuueni. Meilt saate küsida sõiduplaani ja kaarte. Tasuta kohvi saab hommikul kella kümneni. Töötajad räägivad eesti, vene ja inglise keelt. Pileteid me ei müü, need saate kassast esimesel korrusel.'],
      ], [['Siin saab ka hommikul tasuta juua.', 'C'], ['Seda piletit ei saa jaamas osta.', 'A'], ['See ei ole kõigile ratastele.', 'B'], ['Selle reisi ajal tuleb ise toit kaasa võtta.', 'A'], ['Siit ei saa piletit, ainult infot.', 'C']]), { harno: 'R2' }),
      tag(B.manymatch('060_p_r3', 'Lugemine 3. Sildid.', 'Lugege silte. Ühendage iga silt selle tähendusega.', ['Väljapääs linna', 'Suitsetamine keelatud', 'Ooteruum on avatud kella 22-ni', 'Rongiuksed sulguvad 2 minutit enne väljumist', 'Pagas kuni 20 kg'], ['Siit saab jaamast välja.', 'Siin ei tohi sigaretti tõmmata.', 'Hilisõhtul ei saa seal enam oodata.', 'Tule rongile natuke varem.', 'Suurem kott maksab rohkem.'], 'full', 'g_read'), { harno: 'R3' }),
      B.reading('060_p_text', 'Lugemine 4. Tekst.', 'Lugege lehe artiklit väikesest saarest. Küsimused tulevad pärast teksti.', 'Saar, kus ei ole autosid', 'Aegna on väike saar Tallinna lähedal. Tallinnast sõidab sinna suvel väike laev. Sõit kestab ainult tund aega. Saarel elab aasta läbi vähem kui kümme inimest, aga suvel tuleb palju külalisi.\n\nSaarel ei ole autosid ja poodi. Inimesed lähevad igale poole jalgsi või jalgrattaga. Laev toob toidu ja posti. Kui sa tahad Aegnal süüa, võta toit kaasa.\n\nMart Saar käib saarel igal suvel. „Mulle meeldib, et siin on vaikne. Telefoniga ei pea kogu aeg rääkima,” ütleb ta. Saarel on rannad, mets ja vanad majad. Ööbida saab telgis, aga ainult selleks mõeldud kohas. Tuld ei tohi metsas teha. Viimane laev Tallinna väljub õhtul kell seitse. Kes jääb sellest maha, peab saarele ööseks jääma. Sellepärast vaadake enne sõiduplaani hoolega. Talvel laev ei sõida ja saarele saab ainult siis, kui meri on jääs. Aegnale minnakse tavaliselt ainult üheks päevaks. Paljud inimesed võtavad kaasa jalgratta, sest saarel on head teed. Ratas sõidab laeval tasuta. Laste jaoks on see väike seiklus.', [], 'g_read'),
      tag(B.choice('060_p_r4', 'Lugemine 4. Valige õige vastus.', 'Valige artikli põhjal igale küsimusele üks vastus.', [
        ['Kui kaua kestab sõit Aegnale?', 'üks tund', 'kaks tundi', 'pool päeva'], ['Kuidas inimesed saarel liiguvad?', 'jalgsi või rattaga', 'autoga', 'bussiga'], ['Miks tuleb toit kaasa võtta?', 'saarel ei ole poodi', 'see on odavam', 'laev ei too toitu'],
        ['Mida Mart Saarel eriti armastab?', 'vaikust', 'poode', 'autosid'], ['Mis juhtub, kui jääd viimasest laevast maha?', 'pead jääma ööseks saarele', 'laev tuleb tagasi', 'saad raha tagasi'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('060_p_r5', 'Lugemine 5. Kiri.', 'Lugege Lucía kirja. Valige igasse lünka üks sõna.', 'Tere, ema!', [
        'Tere, ema! Sa küsisid, kuidas sa meie juurde {*saad|saama|saan}. Lennuk {*saabub|saabus|saabuma} Tallinna kell kuus.',
        '',
        'Lennujaamast on kesklinna väga lihtne sõita. Tramm {*väljub|väljus|väljuma} otse terminali eest. Pilet maksab kaks eurot ja selle saad osta {*automaadist|automaat|automaadiga}. Trammis on suurele kohvrile ka ruumi.',
        '',
        'Kesklinnas istu {*bussile|bussis|bussist} ümber. Mina tulen sind Turu peatusesse {*ootama|ootan|ootas}. Eile {*käisin|käin|käima} ma poes ja ostsin sulle head kala.',
        '',
        'Kui lennuk hilineb, saada mulle {*sõnum|sõnumit|sõnumiga}. Mart tuleb samal ajal Soomest. Ta ütles, et ta ootab sind väga. Tema tahab sulle Tallinna näidata ja mina olen nädalavahetusel vaba. Võta kaasa soe jope, sest aprillis on Eestis õhtuti veel külm. Kallistan! Lucía',
      ], 'g_read'), { harno: 'R5' }),
    ],
    transfer: [
      PART('060_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Iga teksti kuulete kaks korda. Enne iga ülesannet on aega küsimusi lugeda. Proovieksami eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('060_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet. Iga teade kõlab kaks korda. Valige õige vastus.', 'choice', [
        'Tähelepanu! Lennuk Riiast hilineb täna nelikümmend minutit. See saabub kell viis kakskümmend, mitte kell neli nelikümmend. Palun oodake teisel korrusel, seal on ka kohvik. Suure kohvri saate hiljem esimeselt korruselt. Vabandame ja täname, et te ootate.',
        'Head reisijad! Sel nädalal ei sõida tramm Lasnamäele, sest teel on remont. Palun kasutage bussi number kaheksa. See buss sõidab iga kümne minuti tagant ja peatub trammipeatuse juures. Teie trammipilet kehtib ka bussis. Uut piletit ei ole vaja osta.',
        'Tähelepanu! Saaremaa laev väljub täna kell kümme, mitte kell üheksa. Põhjus on tugev tuul. Autod sõidavad laevale pool tundi enne väljumist. Jalgsi reisijad võivad oodata sadama ootesaalis. Kohvik on seal avatud ja kõik saavad tasuta kuuma teed.',
        'Kallid reisijad! Bussis number seitse leiti väike must kott. Kotis on rahakott ja võtmed. Kott on nüüd bussijaama kassas. Kui see on teie kott, tulge kassasse ja näidake dokumenti. Kassa on avatud kella seitsmeni õhtul.',
        'Täna on bussijaama ooteruum kinni, sest seal pestakse põrandaid. Palun oodake kohvikus. Kohvik asub uksest paremal ja seal on palju istekohti. Ooteruum avatakse jälle homme hommikul kell kuus. Täname teid mõistmise eest ja soovime head reisi.',
        'Head uudised peredele! Sel laupäeval on rongipilet lastele tasuta. See kehtib kõigis Eesti rongides. Täiskasvanu pilet maksab tavaliselt. Lapsed peavad sõitma koos ema või isaga. Kui soovite rongis koos istuda, ostke piletid varem internetist.',
        'Tähelepanu! Rong Viljandisse väljub täna neljandalt platvormilt, mitte teiselt. Rongi peale minge tunneli kaudu. Rong väljub kümne minuti pärast, nii et palun ärge oodake kohvikus. Piletit saab osta ka rongis, aga kassast on see odavam.',
      ], [
        ['Mis kell lennuk Riiast saabub?', 'kell 17.20', 'kell 16.40', 'kell 15.20'], ['Millega saab sel nädalal Lasnamäele?', 'bussiga number kaheksa', 'trammiga', 'taksoga'], ['Miks laev väljub hiljem?', 'on tugev tuul', 'laev on katki', 'autosid on palju'], ['Kus on must kott praegu?', 'kassas', 'bussis', 'kohvikus'],
        ['Kus tuleb täna oodata?', 'kohvikus', 'ooteruumis', 'õues'], ['Kes sõidab laupäeval tasuta?', 'lapsed', 'pensionärid', 'õpilased'], ['Mis platvormilt väljub rong Viljandisse?', 'neljandalt', 'teiselt', 'kümnendalt'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('060_t_l2', 'Kuulamine 2. Raadiosaade.', 'Kuulake raadiosaadet kaks korda. Märkige, kas lause on õige või vale.', 'truefalse', [
        'Ülle: Tere! Täna räägime reisimisest vanemas eas. Stuudios on Viktor, kes sõitis eelmisel suvel üksi Lätti. Viktor, miks te üksi läksite?',
        'Viktor: Tere! Mu sõbrad ei taha enam pikki reise teha. Aga mina ei taha kodus istuda. Ma võtsin jalgratta ja sõitsin bussiga Valka.',
        'Ülle: Kas jalgratas sai bussi peale?',
        'Viktor: Jah, see maksis kolm eurot. Bussijuht aitas mul selle bussi alla panna. Väga kena mees oli.',
        'Ülle: Ja sealt edasi?',
        'Viktor: Valgast läksin edasi rattaga. Ma sõitsin iga päev umbes nelikümmend kilomeetrit. Rohkem mu põlv ei taha. Õhtuks olin ma alati väsinud, aga väga rõõmus.',
        'Ülle: Kus te ööbisite?',
        'Viktor: Väikestes külalistemajades. Üks öö maksis kakskümmend eurot. Telki ma enam ei võta, sest maas on külm magada. Hommikul sain alati ka head putru.',
        'Ülle: Kas keel oli probleem?',
        'Viktor: Ei olnud. Vanemad inimesed räägivad vene keelt ja noored inglise keelt. Mõned sõnad läti keeles õppisin ka ära. Ma oskan nüüd öelda „tere” ja „aitäh”.',
        'Ülle: Mis teile kõige rohkem meeldis?',
        'Viktor: Väikesed teed metsade vahel. Seal ei ole autosid ja on vaikne. Ühel päeval nägin ma isegi põtra.',
        'Ülle: Mida te järgmisel suvel teete?',
        'Viktor: Sõidan Leetu. Aga seekord tuleb minuga kaasa mu vana sõber Arvo. Ta ostis endale just uue ratta.',
      ], [
        ['Viktor sõitis Lätti üksi.', true], ['Viktori sõbrad armastavad väga pikki reise.', false], ['Valka sõitis ta bussiga.', true], ['Ta sõitis iga päev sada kilomeetrit.', false], ['Üks öö külalistemajas maksis kakskümmend eurot.', true], ['Järgmisel suvel sõidab ta jälle üksi.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('060_t_l3', 'Kuulamine 3. Teade.', 'Kuulake jaama teadet kaks korda. Vastake ühe-kahe sõnaga.', [
        'Teadustaja: Head reisijad! Kuulake palun Balti jaama nädalavahetuse uudiseid. See info on tähtis kõigile, kes sõidavad laupäeval või pühapäeval rongiga.',
        'Teadustaja: Laupäeval ja pühapäeval on esimene platvorm kinni, sest seal on remont. Kõik rongid väljuvad teiselt ja kolmandalt platvormilt. Tartu ja Viljandi rongid väljuvad kolmandalt platvormilt.',
        'Teadustaja: Tartu rong väljub laupäeval kell kaheksa, mitte kell seitse. Pühapäeval on rongi aeg tavaline. Pärnu suunas sel nädalavahetusel ronge ei ole. Sõitke bussiga, sest bussipilet on sel ajal odavam.',
        'Teadustaja: Pileti saab osta kassast või internetist. Automaat on katki. Palun tulge kassasse varem, sest hommikul on järjekord pikk. Kassa on avatud kella seitsmest kuni üheksani õhtul.',
        'Teadustaja: Jaama kohvik on pühapäeval kinni. Vett ja võileibu saab osta teise korruse poest. Aitäh, et te kuulasite, ja head reisi!',
      ], ['Esimesel platvormil on [remont].', 'Tartu rong väljub [kolmandalt] platvormilt.', 'Tartu rong väljub laupäeval kell [kaheksa|8].', 'Pärnusse saab sel nädalavahetusel [bussiga].', 'Kassas on hommikul pikk [järjekord].', 'Pühapäeval on kinni jaama [kohvik].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('060_t_l4', 'Kuulamine 4. Vestlus.', 'Sofia ja Anna räägivad suveplaanidest. Kuulake kaks korda ja ühendage inimene ja reis.', 'match', [
        'Anna: Sofia, kas sa oled suveks juba midagi plaaninud? Mul on juulis kaks nädalat puhkust.',
        'Sofia: Jah! Ma sõidan juulis laevaga Helsingisse, Kati juurde. Pilet on juba olemas, ostsin selle internetist. Ja sina?',
        'Anna: Mina lähen koos Brunoga Viljandisse. Tiiu ootab mind juba. Ta ütles, et koer võib ka tulla, kui ta on öösel vaikne.',
        'Sofia: Bruno on ju väga hea koer. Jaan ütles, et tema pere läheb autoga Saaremaale. Oskar tahab seal mere ääres jalgpalli mängida ja Mia tahab näha tuletorni.',
        'Anna: Tore. Aga Viktor? Kas ta jääb talle?',
        'Sofia: Ei, Viktor sõidab jalgrattaga Leetu. Ta ei ole enam noor, aga teda ei saa keegi peatada. Ema ütleb, et ta on natuke hull.',
        'Anna: Ja Malle? Ta ei armasta ju sõita. Ta ütleb alati, et kodus on kõige parem.',
        'Sofia: Malle sõidab sel suvel rongiga Tartusse, ainult üheks päevaks. Ta käib seal raamatupoes ja minu ema juures kohvil.',
        'Anna: Aga Tom? Ta sõitis eelmisel aastal rattaga Inglismaalt siia. Kas ta läheb jälle rattaga tagasi?',
        'Sofia: Ei. Tom lendab lennukiga koju Inglismaale. Tema ema saab kuuskümmend ja ta peab õigel ajal kohal olema.',
        'Anna: Ja Lucía? Tema ema tuli ju kevadel siia.',
        'Sofia: Jah. Lucía jääb suvel Eestisse, sest ta töötab. Mul on hea meel, et meil kõigil on plaan!',
      ], [['Sofia sõidab laevaga', 'Helsingisse'], ['Anna läheb koos koeraga', 'Viljandisse'], ['Jaani pere sõidab autoga', 'Saaremaale'], ['Viktor sõidab rattaga', 'Leetu'], ['Malle läheb rongiga', 'Tartusse'], ['Tom lendab', 'Inglismaale']]), { harno: 'L4' }),
      PART('060_t_spart', 'S', { minutes: 15, points: 20, tasks: 2, note: 'Rääkimine on paaris või õpetajaga: kõigepealt tutvumine, siis pilt ja küsimused, lõpuks ideekaart. Proovieksami eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('060_t_s0', 'Rääkimine. Tutvumine.', 'Eksamineerija küsib kaks-kolm küsimust. Vastake lühidalt.', ['Kuidas teie nimi on?', 'Kus te elate?', 'Millega te siia tulite?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja on eksamineerija. Umbes üks minut, hinne ei sõltu sellest osast.'),
      teach(tag(B.speaking('060_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti. Siis vastake eksamineerija küsimustele reisimise kohta.', ['Kes on pildil ja kus nad on?', 'Mida nad teevad?', 'Kuidas sina linnas tee üles leiad?', 'Kuhu sa viimati sõitsid ja millega?', 'Mis transport sulle kõige rohkem meeldib ja miks?'], [60, 120]), { task: 'S06', harno: 'S1' }),
        'Üks-ühele: õpilane kirjeldab pilti umbes minut, õpetaja küsib siis kaks-kolm teemaküsimust. Hinda rubriigi järgi.'),
      teach(tag(B.phoneCards('060_t_s2', 'Rääkimine 2. Ideekaart.', 'A küsib bussireisi kohta, B vastab oma kaardi järgi. Siis vahetage.',
        'Bussijaamas. A tahab sõita homme Haapsallu ja ei tea midagi.',
        ['A (küsimused)', ['Kuhu buss sõidab?', 'Mis kell väljub?', 'Kui palju pilet maksab?', 'Mis platvormilt see läheb?', 'Mis kell jõuab?']],
        ['B (vastused)', ['Haapsallu', 'Kell 10.15', '9 eurot, õpilasele 4,50', 'Viiendalt platvormilt', 'Kell 12.00']], [90, 120]), { task: 'S05', harno: 'S2' }),
        'Üks-ühele: õpilane küsib ja õpetaja vastab kaardi järgi, siis vahetage ja õpetaja küsib.'),
      B.rubricSpeaking('060_t_rs'),
      B.selfcheck('060_t_self', ['Ma loen silte, teateid ja kirja.', 'Ma saan kuuldust aru teadetest ja vestlusest.', 'Ma kirjutan teksti visiitkaardi järgi ja sõnumi.', 'Ma räägin reisimisest ja küsin kaardi järgi.'], 'Proovieksam on tehtud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P056 = {
  goal: 'õppija loeb kooli kodulehelt, kuidas kooli saab (trammiga, bussiga, peatusest, peatuses), ütleb, millega ta sõidab ja kus ta maha tuleb, ning küsib kaaslaselt varjatud info järgi teed nelja kohta.',
  core: 'Mäletad? suuliselt, ilma vaatamata: mida sa paned selga, kui sajab vihma (tund 54), mis üritust sa soovitad ja kui palju see maksab (tund 49), kuidas sa eile koju said (3) → KÜLM ÜLESANNE „Proovi kohe: kuidas sa siia said?” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → eksaminurk R4: kooli koduleht, ennusta ja loe (9) → Märka (4) → sildid peatuses (4) → lüngad (5) → hääldusnurk: jaama / jama (4) → paaris: kuidas sa koju sõidad? (4) → laupäev linnas VARJATUD INFOGA (10) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → koduleht (eksaminurk) → Märka → lüngad → laupäev linnas → väljumine; sildid ja hääldusnurk koju (Harjuta).',
  alt: 'kaardi asemel päris linn: paar avab telefonis Peatus.ee (https://web.peatus.ee), A otsib tee kahte kohta, B kahte teise kohta; nad küsivad teineteiselt ja teevad laupäeva plaani.',
  extra: 'õppija räägib, millega sõidetakse tema kodulinnas ja millega Tallinnas — kolm lauset: seal sõidan …-ga, siin sõidan …-ga, mulle meeldib rohkem …, sest ….',
  errors: ['„sõidan bussil” / „bussis” → sõidan bussiga (vene „на автобусе”)', '„ootan peatusesse” → ootan peatuses (kus?)', '„lähen jalgsiga” → lähen jalgsi (ilma -ga)', '„tulen maha peatusest” → tulen maha peatuses'],
};
const P057 = {
  goal: 'õppija leiab sõiduplaanist aja, platvormi ja hinna, ütleb ja kirjutab väljub Tallinnast, saabub Tartusse, teiselt platvormilt, hilineb kümme minutit ning kirjutab sõbrale, millal ta tuleb.',
  core: 'Mäletad? suuliselt: millega sa kooli sõidad ja kus maha tuled (tund 56), mis ilm eile oli (tund 53), kuhu sa tahad sel aastal sõita (3) → sõnad (4) → sõiduplaan ja sõnum: ennusta ja loe (8) → proovi: mis kell rong läheb? (3) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (4) → eksaminurk R1: viisakad vastused jaamas (6) → paaris: infolaud tabloo järgi (5) → sõnum sõbrale (10) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'sõiduplaan → Märka → lüngad → sõnum sõbrale → väljumine; eksaminurk, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'tunni sõiduplaani asemel päris sõiduplaan: paar avab Elroni lehe (https://elron.ee) ja valib päris rongi linna, kus elab keegi nende tuttav; sõnum läheb päris inimesele.',
  extra: 'õppija loeb tabloolt (pilt) kõik neli rongi ette ja ütleb iga kohta ühe lause: väljub …, saabub …, hilineb …, on tühistatud.',
  errors: ['„väljub Tallinnas” → väljub Tallinnast (kust? -st)', '„saabub Tartus” → saabub Tartusse (kuhu?)', '„teisel platvormilt” → teiselt platvormilt', '„hilineb kümme minutid” → kümme minutit (osastav)'],
};
const P058 = {
  goal: 'õppija saab aru seitsmest jaama teatest (eksaminurk L1 nagu eksamil), küsib kassas Kas …? Mis kell …? Kust …? Kui palju …?, ostab kaks piletit, üks ots või edasi-tagasi, ning leiab rollimängus lahenduse, kui rong on tühistatud.',
  core: 'Mäletad? suuliselt: mis kell sinu rong väljub ja kuhu see saabub (tund 57), mis sul valutab, kui oled haige (tund 41), kuidas sa siia said (3) → sõnad (4) → tabloo enne kuulamist (5) → seitse jaama teadet 2×, eksaminurk L1 (10) → Märka (4) → proovi: kassas (3) → lüngad (4) → hääldusnurk: küsimus või vastus (3) → mis pilet sobib? (4) → paaris: kaardi järgi kassas (7) → rong on tühistatud (8) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'teated → Märka → lüngad → rong on tühistatud → väljumine; paaristöö, piletid ja hääldusnurk koju (Harjuta).',
  alt: 'kassa asemel päris automaat või äpp: paar vaatab telefonis Elroni piletit (https://elron.ee) ja ütleb, mis pilet on odavam: üks ots või edasi-tagasi, täispilet või sooduspilet.',
  extra: 'õppija kirjutab kassa hinnatahvli (pilt) järgi kolm küsimust ja kaaslane vastab: Kui palju maksab …? Kas on sooduspilet? Mis kell väljub …?',
  errors: ['„kaks pilet” → kaks piletit (pärast numbrit osastav)', '„Kas pilet kehtib?” hääl üles → Kas-küsimus läheb lõpus alla', '„üks ots pilet” → üks ots või pilet üks ots', '„Kui palju pilet maksab?” ✓, aga „Kui palju maksma?” → maksab'],
};
const P059 = {
  goal: 'õppija saab raadio reisijutust aru, ütleb ja kirjutab lihtminevikus (käisin, sõitsin, jõudsin, läksin, tulin, nägin, ei käinud), küsib ja vastab ideekaardi järgi (eksaminurk S2) ja kirjutab loo oma reisist, millele kaaslane vastab küsimusega.',
  core: 'Mäletad? suuliselt: kaks piletit Tartusse ja kui palju need maksavad (tund 58), mis ilm eile oli (tund 53, minevik), mida sa eelmisel nädalavahetusel tegid (3) → sõnad (4) → raadio: minu reis 2× (8) → Märka (4) → proovi: kuhu sa käisid? (3) → lüngad (5) → hääldusnurk: ä, õ, ü (4) → etteütlus (5) → eksaminurk S2: ideekaart „Minu reis” (6) → minu reis (9) → loe kaaslase lugu ja küsi (4) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'raadio → Märka → lüngad → minu reis → loe kaaslase lugu → väljumine; etteütlus, eksaminurk ja hääldusnurk koju (Harjuta).',
  alt: 'oma reisi asemel fotoreis: õppija toob telefonist kolm fotot ühest reisist (ilma inimeste nimedeta) ja kirjutab nende järgi; kaaslane vaatab fotosid ja küsib ühe küsimuse.',
  extra: 'õppija jutustab suuliselt oma kõige pikemast või kõige halvemast sõidust, 30 sekundit, minevikus.',
  errors: ['„ma olin Tartusse” → ma käisin Tartus (vene „я был в Тарту”)', '„ma sõidin” → ma sõitsin', '„ma ei käisin” → ma ei käinud', '„ma jõudsin Tartus” → jõudsin Tartusse (kuhu?)'],
};
const P060 = {
  goal: 'kontroll 12: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 11; rääkimise 1. osa on tunni 56 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib ideekaardi järgi, teine vastab; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 56 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse kuulutus ühe sõna järgi, mitte mõtte järgi (kohver ↔ praam)', 'kirjutamisel puudub üks kolmest punktist (millega sõitsid)', 'rääkimisel „sõidan bussil” → bussiga, „ootan peatusesse” → peatuses'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 056 listening → speaking: how to get there (infogap, hidden information)
  'a2-056': retire(OLD['a2-056'], {
    title: 'Millega sa sõidad?',
    canDo: 'Ma loen, kuidas kuhugi saab, ütlen, millega ma sõidan ja kus maha tulen, ning küsin kaaslaselt teed.',
    teacherPage: P056,
    discover: [
      half(teach(tag(B.speaking('056_d_cold', 'Proovi kohe: kuidas sa siia said?', 'Uus kolleeg küsib sinu tee kohta. Vasta ilma abita.', [
        'Kuidas sa täna siia said? Millega sa sõitsid?',
        'Kus sa bussi või trammi ootad? Kus sa maha tuled?',
        'Kust sa pileti ostad?',
      ], [45, 60]), { task: 'S01', level: 3 }),
      `${planNote(P056)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on uus kolleeg, õpilane räägib ilma abita, kuidas ta siia sai. Õpetaja küsib ainult „Ja siis?” ega aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb transpordi -ga vormis (bussiga, trammiga; jalgsi ilma -ga), kas ta ütleb koha õiges vormis (ootan peatuses, tulen maha … peatuses), kas ta ütleb ühe lause piletist (ostan pileti telefoniga). Kontrolli 12 rääkimise 1. osa on selle paralleel (uus kolleeg küsib; samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('056_d_vocab', 'Tunni sõnad.', ['buss — автобус', 'tramm — трамвай', 'rong — поезд', 'laev — корабль', 'peatus — остановка', 'jaam — станция', 'pilet — билет', 'sõit — поездка', 'jalgsi — пешком', 'kohver — чемодан', 'maha tulema — выходить (из транспорта)', 'ümber istuma — пересаживаться']),
        { review: ['vihm', 'kohtuma', 'tasuta'] }), { topic: ['kohver', 'kohvriga', 'ruumi', 'koduleht', 'sekretärile', 'parklat', 'parkla', 'hoovis', 'katust', 'elanikele', 'tagant', 'buss', 'bussi', 'bussiga', 'tramm', 'trammi', 'trammiga', 'trammile', 'rong', 'rongiga', 'laev', 'laevaga', 'peatus', 'peatuses', 'peatusesse', 'peatusest', 'jaam', 'jaama', 'jaamast', 'pilet', 'pileti', 'sõit', 'sõitma', 'sõida', 'sõidad', 'jalgsi', 'maha', 'ümber', 'istu', 'jalgrattaga', 'rattalaenutus', 'Rattalaenutus', 'visiitkaart', 'visiitkaardi', 'sekretär', 'kursus', 'kursusel', 'Kalamaja', 'Telliskivi', 'Viru', 'Kalda', 'Turu', 'Mustamäe', 'Mustamäel', 'Balti', 'ujula', 'ujulasse', 'raamatukokku', 'turule', 'kinno', 'remont'] })),
      teach(tag(B.reading('056_d_web', 'Eksaminurk: kooli koduleht.', 'Loe kooli kodulehte. Enne ennusta pealkirja järgi. Vasta paari sõnaga, ilma abita.', 'Kuidas meile saab?',
        'Keelekool asub Kalamajas, Telliskivi tänaval. Kesklinnast sõida trammiga number üks. Tramm väljub Viru peatusest iga kümne minuti tagant, laupäeval ja pühapäeval iga kahekümne minuti tagant. Sõit kestab kümme minutit. Tule maha Telliskivi peatuses. Peatusest on kool viis minutit jalgsi.\n\nKui sa elad Mustamäel, sõida bussiga number viis Balti jaama. Seal istu trammile ümber. Rongiga saad tulla ka Balti jaama, sest jaam on kooli lähedal. Kui sul on suur kohver, sõida bussiga: trammis on vähe ruumi.\n\nPileti saad osta telefoniga või kaardiga trammis. Õhtul pärast kella kümmet sõidab tramm ainult iga poole tunni tagant. Üks sõit maksab kaks eurot. Tallinna elanikele on sõit tasuta.\n\nAutoga ei ole mõtet tulla, sest kooli juures ei ole parklat. Kui sajab vihma, ära tule jalgrattaga: hoovis ei ole katust.\n\nEsimesel päeval kohtume kell üheksa kooli ukse ees. Kui sa kooli ei leia, helista sekretärile.',
        [['Millega sõidad kesklinnast kooli?', 'trammiga|trammiga number üks|tramm 1'], ['Mis peatusest tramm väljub?', 'Viru peatusest|Virust|Viru'], ['Kus tuled trammist maha?', 'Telliskivi peatuses|Telliskivil|Telliskivi'], ['Kus istub Mustamäe elanik ümber?', 'Balti jaamas'], ['Kui tihti sõidab tramm pühapäeval?', 'iga kahekümne minuti tagant|iga 20 minuti tagant|20 minuti tagant|kahekümne minuti tagant'], ['Kui tihti sõidab tramm hilja õhtul?', 'iga poole tunni tagant|poole tunni tagant|pool tundi|iga 30 minuti tagant'], ['Kui palju maksab üks sõit?', 'kaks eurot|2 eurot|2'], ['Miks ei ole mõtet autoga tulla?', 'kooli juures ei ole parklat|ei ole parklat|parklat ei ole'], ['Kus kohtutakse esimesel päeval?', 'kooli ukse ees|ukse ees']], 'g_read'), { task: 'R13', harno: 'R4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 4. osas: tekst ≈ 140 sõna nagu eksamil, kaheksa küsimust (eksamil on samad küsimused valikvastustega A, B, C; kontrollis harjutab õpilane seda vormi). 9 min, ilma abita. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi kolm sõna, mis tekstis on (tramm, peatus, pilet …); siis loeb esimest korda kiiresti (mis on tähtis?) ja teist korda küsimuste järgi. Siis joonib õpilane alla kõik „…-ga” ja „peatusest, peatuses” — Märka-kastis teeb ta nendest reegli. Vanad sõnad: vihm (tund 51), kohtuma (tund 48), tasuta (tund 49).'),
      B.notice('056_d_notice', 'Märka: sõidan bussiga', [
        'Millega? buss → **bussiga**, tramm → **trammiga**, rong → **rongiga**, laev → **laevaga**',
        'Ilma -ga: ma lähen **jalgsi**.',
        'Kus? ootan **peatuses** · Kuhu? lähen **peatusesse** · Kust? tulen **peatusest**',
        'Tule maha Telliskivi peatuses. Balti jaamas istu trammile ümber.',
        'Vene keeles „ехать на автобусе” — eesti keeles sõita bussiga (mitte „bussil”).',
      ]),
    ],
    practice: [
      teach(tag(B.adsmatch('056_p_signs', 'Sildid peatuses ja jaamas.', 'Loe silte. Mis silt sobib? Kirjuta lause juurde täht.', [
        ['Peatus Telliskivi', 'Tramm 1: Viru → Telliskivi iga kümne minuti tagant. Pileti saad osta trammis kaardiga või telefoniga.'],
        ['Tähelepanu!', 'Öösel kella ühest viieni tramm 1 ei sõida. Siis sõida bussiga 5 Balti jaama.'],
        ['Balti jaam', 'Rongid ja bussid. Suur kohver on tasuta. Piletikassa on avatud iga päev kell 7–21.'],
        ['Rattaparkla', 'Jalgrattad ainult siia. Parklal on katus. Öösel on parkla kinni.'],
      ], [
        ['Sa tuled peolt koju kell kaks öösel.', 'B'],
        ['Sa tahad trammis pileti osta, aga sul ei ole sularaha.', 'A'],
        ['Sul on suur kohver ja sa sõidad rongiga.', 'C'],
        ['Sa tulid jalgrattaga ja väljas sajab vihma.', 'D'],
      ]), { task: 'R07', level: 2 }),
      'Harjuta algab lugemisega, 4 min: neli silti nagu linnas (peatus, teade, jaam, parkla), neli olukorda. Õpilane loeb olukorra ja otsib sildist mõtte, mitte ühe sõna (vihm → „Parklal on katus”, sularaha ei ole → „kaardiga või telefoniga”). Võti: B, A, C, D. Siis ütleb õpilane ühe lause oma peatuse sildist: Minu peatuses on kirjas …'),
      half(tag(B.gaps('056_p_gaps', 'Millega ja kus?', 'Vaata olukorda. Kirjuta sõna õiges vormis.', [
        'Sa ootad hommikul bussi. Sa seisad [peatuses]. (peatus)',
        'Sinu buss tuleb. Sa jooksed kiiresti [peatusesse]. (peatus)',
        'Sa tulid bussist välja. Sa kõnnid [peatusest] koju. (peatus)',
        'Sinu töö on kaugel. Sa sõidad tööle [bussiga]. (buss)',
        'Sõber tuleb Helsingist. Ta sõidab [laevaga]. (laev)',
        'Pood on maja kõrval. Ma lähen sinna [jalgsi]. (ilma bussita)',
        'Sinu kord: Ma sõidan tööle või kooli [bussiga|trammiga|rongiga|autoga|jalgrattaga] … (sinu tee)',
      ], '', 'half'), { task: 'G08' })),
      teach(tag(v6(B.choice('056_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula sõnapaari. Vali sõna, mida kuulsid, ja korda.', [
        ['Sõna 1', 'jaama', 'jama'],
        ['Sõna 2', 'minna', 'mina'],
        ['Sõna 3', 'sõita', 'sõida'],
        ['Sõna 4', 'kassa', 'kasa'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli minimaalpaari. Ütle igast reast võtmes oleva sõna (jaama, minna, sõita, kassa); õpilane valib. Selgita: lähen jaama (на станцию) — pikk aa; jama (чепуха) — lühike a; minna (идти) — pikk nn, mina (я) — lühike n; sõita — pikk t, sõida — lühem d. Siis varjutamine: loe „Ma lähen jaama ja sõidan rongiga.”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(tag(B.speaking('056_p_pair', 'Paaris: kuidas sa koju sõidad?', 'Küsige teineteiselt. Vastake täislausega.', [
        'Kuidas sa koju sõidad? Kus sa bussi või trammi ootad?',
        'Kus sa maha tuled? Kui kaua sõit kestab?',
        'Sinu kord: ütle üks lause, kuidas sa poodi lähed.',
      ], [45, 75]), { task: 'S09', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab). Paranda ainult kahte vormi: bussiga (mitte „bussil”) ja peatuses / peatusesse / peatusest. Teisel korral räägitakse kiiremini. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('056_t_gap', 'Laupäev linnas: kuidas sinna saab?', 'Küsi partnerilt teed. Kirjuta tabelisse. Tehke plaan.',
        'Sina tead teed ujulasse ja kinno. Ujula: buss 5 Viru peatusest, maha Kalda peatuses, 15 minutit. Kino: kesklinnast jalgsi, 10 minutit. Küsi B-lt teed raamatukokku ja turule.',
        'Sina tead teed raamatukokku ja turule. Raamatukogu: tramm 1 Viru peatusest, maha Telliskivi peatuses, 10 minutit. Turg: buss 17 Balti jaamast, maha Turu peatuses, 5 minutit. Küsi A-lt teed ujulasse ja kinno.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Kuidas ma … saan?', 'Sõida …-ga. Tule maha … peatuses.', 'Kõigepealt läheme …, siis …'],
        stretch: 'Ütle ka, kui palju sõit maksab ja kust pileti saab.',
      }), { task: 'S05', main: true, level: 4 }),
      'Infolünk varjatud infoga, 10 min. A ja B ei näita kaarti. Nad küsivad täislausega (Kuidas ma raamatukokku saan? Kus ma maha tulen?), kirjutavad tabelisse ja teevad laupäeva plaani: neli kohta ühe päevaga. VARJATUD INFO (ütle alles siis, kui paar on plaani teinud; kaartidel seda ei ole): laupäeval buss 5 ei sõida, sest teel on remont — paar leiab ujulasse uue tee (tramm 1 Telliskivi peatusesse ja sealt jalgsi või takso). Pildil (linnakaart) on peatused, aga mitte vastused. Üks-ühele: õpetaja on B. Paranda ainult -ga ja peatuses / peatusest. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: hind ja pilet.'),
      tag(B.table('056_t_table', 'Meie laupäev.', 'Kirjuta lühidalt: kuhu, millega ja kus maha.', 'Kuhu?, Millega?, Mis peatusest?, Kus maha?', [
        'ujulasse |  |  | ',
        'kinno |  |  | ',
        'raamatukokku |  |  | ',
        'turule |  |  | ',
      ]), { task: 'W07', level: 3 }),
      homeTask(teach(v6(tag(B.examWriting('056_t_home', 'Kodus: minu eesti keele võrgustik.', 'Otsi päris teekond. Kirjuta 25–40 sõna. Harjuta → moodul 12.', 'teade', {
        situation: 'Ava Peatus.ee (https://web.peatus.ee) ja otsi tee oma kodust kooli või tööle. Kirjuta meediapäevikusse.',
        points: ['mis lehte sa vaatasid', 'millega ja mis peatusest sa sõidad', 'kus sa maha tuled või ümber istud', 'kui kaua sõit kestab'],
        words: [25, 40],
      }), { task: 'W12' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise päris eestikeelse teekonnaplaneerija (lehte sisse ei kopeerita) ja kirjutab neli punkti oma päris tee kohta. Järgmise tunni „Mäletad?” küsib, mis peatusest ta sõidab. Harjuta → moodul 12: bussiga / trammiga / rongiga / jalgsi, peatuses / peatusesse / peatusest (10 min).')),
      half(exitCheck(tag(B.speaking('056_t_exit', 'Väljumine: minu tee kooli.', 'Ütle 30 sekundiga: kuidas sa homme kooli või tööle saad?', [
        'Millega? Mis peatusest? Kus sa maha tuled?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('056_t_self', ['Leian tekstist transpordi ja peatuse.', 'Ütlen: bussiga, peatuses, peatusesse, peatusest.', 'Küsin kaaslaselt teed ja teeme plaani.'], 'Tund 56 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas küsimused olid arusaadavad. Õpilane kirjutab ühe lause (Ma sõidan …-ga …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 057 reading → writing: the timetable (message)
  'a2-057': retire(OLD['a2-057'], {
    title: 'Rong väljub kell 9.15',
    canDo: 'Ma loen sõiduplaani, leian aja ja platvormi ning kirjutan sõbrale, millal ma tulen.',
    teacherPage: P057,
    discover: [
      teach(tag(v6(B.vocab('057_d_vocab', 'Tunni sõnad.', ['sõiduplaan — расписание', 'väljuma — отправляться', 'saabuma — прибывать', 'hilinema — опаздывать', 'platvorm — платформа', 'otse — прямо, без пересадки', 'ümberistumine — пересадка', 'üks ots — в одну сторону', 'edasi-tagasi — туда и обратно', 'vastu tulema — встречать']),
        { review: ['libe', 'vihmavari', 'ilmateade'] }), { topic: ['sõiduplaan', 'sõiduplaani', 'väljuma', 'väljub', 'saabuma', 'saabub', 'saabun', 'hilinema', 'hilineb', 'platvorm', 'platvormilt', 'platvormil', 'otse', 'ümberistumine', 'ümber', 'istuma', 'ots', 'edasi-tagasi', 'vastu', 'rong', 'rongi', 'Tallinnast', 'Tartusse', 'Tartust', 'Tapal', 'tabloo', 'tablool', 'tühistatud', 'infolaud', 'internetist', 'Peatus.ee', 'Elron', 'Elroni', 'meediapäevik', 'meediapäevikusse'] }), planNote(P057)),
      teach(tag(B.reading('057_d_timetable', 'Sõiduplaan ja sõnum.', 'Vaata sõiduplaani ja loe sõnumit. Vasta ühe-kolme sõnaga.', 'Laupäeval Tartusse',
        'Rong Tallinn – Tartu, laupäev\n9.15 → 11.20 · platvorm 2 · otse\n13.05 → 15.10 · platvorm 1 · otse\n17.40 → 20.05 · platvorm 3 · ümberistumine Tapal\nPilet: üks ots 11 €, edasi-tagasi 20 €\n\nTere, Eva!\nMa tulen laupäeval sinu juurde Tartusse. Rong väljub Tallinnast kell 9.15 teiselt platvormilt ja saabub Tartusse kell 11.20. Ümber ei pea istuma. Kui rong hilineb, saadan sõnumi. Pileti ostsin juba internetist, sest edasi-tagasi pilet on odavam. See on hea. Tagasi sõidan pühapäeval kell 13.05. Ilmateade ütleb, et sajab vihma ja tee on libe, nii et võtan vihmavarju kaasa. Kas sa tuled mulle jaama vastu? Õhtul tahan sinuga kinno minna, sinu linnas on uus kino.\nToomas',
        [['Mis kell väljub hommikune rong?', '9.15|kell 9.15|veerand kümme'], ['Mis platvormilt see väljub?', 'teiselt|teiselt platvormilt|2|platvorm 2'], ['Mis kell saabub see Tartusse?', '11.20|kell 11.20'], ['Mis rongiga tuleb ümber istuda?', '17.40|õhtuse rongiga|kell 17.40'], ['Kus tuleb ümber istuda?', 'Tapal'], ['Kui palju maksab edasi-tagasi pilet?', '20 eurot|kakskümmend eurot|20'], ['Mida Toomas teeb, kui rong hilineb?', 'saadab sõnumi|ta saadab sõnumi'], ['Mida Toomas kaasa võtab?', 'vihmavarju|vihmavari']], 'g_read'), { task: 'R08', level: 3 }),
      'Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja ja tabeli järgi, mis kell rongid lähevad; pärast lugemist kontrollib. 8 min. Siis joonib õpilane alla kõik „väljub …, saabub …, platvormilt” — Märka-kastis teeb ta nendest reegli. Vanad sõnad: libe (tund 53), vihmavari (tund 54), ilmateade (tund 51).'),
      half(teach(tag(B.rolecards('057_d_try', 'Proovi: mis kell rong läheb?', 'A küsib sõiduplaani järgi, B vastab. Vahetage.',
        'Küsi: Mis kell rong Tartusse väljub? Mis platvormilt? Mis kell see saabub?',
        'Vasta sõiduplaani järgi täislausega: Rong väljub … Rong saabub …',
        [], []), { task: 'S02', level: 3, fluency: true }),
      'Lugemistund, juhendatud kasutus enne Märka-kasti (3 min): õpilane ütleb sõiduplaani järgi kolm rongi ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks kuuldud vormi (nt „väljub Tallinnas”, „saabub Tartus”); pärast Märka-kasti parandab õpilane need ise (väljub Tallinnast, saabub Tartusse).')),
      B.notice('057_d_notice', 'Märka: väljub Tallinnast', [
        'Kust? Rong **väljub** **Tallinnast**. · Kuhu? Rong **saabub** **Tartusse**.',
        'Mis platvormilt? **esimeselt**, **teiselt**, **kolmandalt** platvormilt',
        'Rong **hilineb** kümme **minutit**.',
        'Otse ei saa: Tapal pead ümber istuma.',
        'Vene keeles „поезд отправляется из Таллинна” — eesti keeles rong väljub Tallinnast (kust? -st).',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('057_p_gaps', 'Mis kell ja kust?', 'Loe olukorda. Kirjuta sõna õiges vormis.', [
        'Sa sõidad koju. Sinu rong [väljub] kell viis. (väljuma)',
        'Sa elad Tallinnas. Sinu buss väljub [Tallinnast] kell kaheksa. (Tallinn)',
        'Sinu ema ootab jaamas. Rong [saabub] kell üksteist. (saabuma)',
        'Sa sõidad ema juurde. Rong saabub [Tartusse] õigel ajal. (Tartu)',
        'Sa vaatad tablood: platvorm 2. Rong väljub [teiselt] platvormilt. (teine)',
        'Ma ootan platvormil 3. Minu rong väljub [kolmandalt] platvormilt. (kolmas)',
        'Tee on libe. Minu buss [hilineb] täna. (hilinema)',
        'Ma ootan kaua. Rong hilineb kakskümmend [minutit]. (minut)',
        'Sa sõidad rongiga Tartusse. Rong väljub [esimeselt] platvormilt. (esimene)',
        'Sinu kord: Minu buss või rong [väljub|saabub] … kell … (sinu sõit)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.speaking('057_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi õpetajaga koos, samal ajal. Kaks korda.', [
        'Rong Tartusse väljub kell üheksa viisteist.',
        'Rong väljub teiselt platvormilt.',
        'Buss hilineb täna kümme minutit.',
        'Sinu kord: ütle sama mustriga, mis kell sinu buss väljub.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04' }),
      'Hääldusnurk, 4 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (VÄLjub, PLATvormilt, HIlineb); väljub — ä, mitte „e”; platvormilt — r on selge. Lõpus „Sinu kord”: õpilane ütleb sama mustriga lause oma bussist.')),
      half(teach(tag(B.cloze('057_p_polite', 'Eksaminurk: mida vastata jaamas?', 'Loe jaama vestlusi. Vali lünka sobiv vastus.', 'Kuus vestlust', [
        'Kassapidaja: Tere! Kuidas ma saan aidata?',
        'Sina: {*Tere! Üks pilet Tartusse, palun.|Head aega! Üks pilet Tartusse.|Palju õnne! Üks pilet Tartusse.}',
        '',
        'Reisija rongis: Vabandust, kas see koht on vaba?',
        'Sina: {*Jah, palun istuge.|Head isu!|Head aega!}',
        '',
        'Kontrolör: Teie pilet, palun.',
        'Sina: {*Palun, siin see on.|Aitäh, ma ei taha.|Tere tulemast!}',
        '',
        'Sõber telefonis: Minu rong hilineb pool tundi!',
        'Sina: {*Pole hullu, ma ootan.|Palju õnne!|Head reisi!}',
        '',
        'Infolaud: Teie rong väljub teiselt platvormilt.',
        'Sina: {*Aitäh info eest!|Vabandust!|Head ööd!}',
        '',
        'Reisija: Oi, ma astusin teile jalale!',
        'Sina: {*Pole midagi.|Aitäh!|Tere hommikust!}',
      ], 'g_read'), { task: 'R12', harno: 'R1', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 1. osas: igapäevased viisakad vastused, kolm valikut. 6 min, ilma abita. Iga vestlus on olukord jaamas või rongis: kes räägib ja mida sa vastad. Pärast loeb paar vestlused rollis ette ja ütleb ühe vastuse oma sõnadega. Paranda: „Pole hullu / Pole midagi” = ничего страшного; „Palun” raha või pileti andes.')),
      teach(tag(B.rolecards('057_p_pair', 'Paaris: mida tabloo näitab?', 'A on reisija, B vaatab pilti ja vastab. Siis vahetage.',
        'Sina oled reisija. Küsi: Mis kell väljub rong Tartusse? Mis platvormilt? Kas pean ümber istuma? Kas rong hilineb?',
        'Sina oled infolaud. Vaata tablood ja vasta: Rong väljub … platvormilt. Sinu kord: küsi, kuhu reisija sõidab.',
        [], []), { task: 'S06', level: 3 }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja on reisija, siis infolaud): päris infovahetus, reisija ei näe tablood ja peab vastuse järgi otsustama, mis rongiga ta sõidab. B kirjeldab pilti (tabloo) ja vastab selle järgi: neli rongi, üks hilineb, üks on tühistatud, ühega tuleb Tapal ümber istuda. Paranda ainult kahte vormi: väljub Tallinnast / saabub Tartusse ja teiselt platvormilt. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('057_t_msg', 'Sõnum sõbrale: ma tulen rongiga.', 'Kirjuta sõbrale sõiduplaani järgi 30–50 sõna.', 'kiri', {
        situation: 'Sõber elab Tartus. Sa sõidad laupäeval tema juurde ja tuled pühapäeval tagasi. Vaata tunni sõiduplaani.',
        points: ['mis kell rong väljub ja saabub', 'mis platvormilt rong väljub', 'mis pileti sa ostad', 'mis kell sa tagasi sõidad'],
        words: [30, 50],
      }), {
        taskType: 'message', realAddressee: 'sõber Tartus, kes peab teadma, millal sind jaamas oodata',
        support: ['Rong väljub Tallinnast …', 'Tartusse saabun …', 'Tagasi sõidan …'],
        stretch: 'Kirjuta ka, mida sa teed, kui rong hilineb.',
      }), { task: 'W04', main: true, level: 4 }),
      'Põhiülesanne, 10 min, igaüks ise: sõnum sõbrale tunni sõiduplaani järgi (rong 9.15 või 13.05, platvorm, pilet, tagasisõit). Siis loeb kaaslane sõnumit nagu sõber Tartus ja ütleb, mis kell ta jaamas ootab — kui ta ei tea, on sõnumis midagi puudu. Üks-ühele: õpetaja on sõber. Kontrolli: väljub Tallinnast, saabub Tartusse, teiselt platvormilt, edasi-tagasi. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kui rong hilineb.'),
      homeTask(teach(tag(B.speaking('057_t_home', 'Kodus: minu sõit.', 'Vaata päris sõiduplaani. Salvesta 45 sekundit. Harjuta → moodul 12.', [
        'Kuhu sa tahad sõita? Mis kell buss või rong väljub ja saabub? Kui palju pilet maksab?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus päris sõiduplaani järgi (nt Elron, https://elron.ee, või Peatus.ee): õppija valib päris sõidu ja räägib selle 45 sekundiga (väljub …-st, saabub …-sse, platvorm, hind). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 12: väljub Tallinnast, saabub Tartusse, teiselt platvormilt, hilineb kümme minutit (10 min).')),
      half(exitCheck(tag(v6(B.writing('057_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks sõnumi lause uuesti, kaaslase märkuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('057_t_self', ['Leian sõiduplaanist aja, platvormi ja hinna.', 'Kirjutan: väljub Tallinnast, saabub Tartusse.', 'Sõber saab sõnumist aru, millal ma tulen.'], 'Tund 57 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („sõber”) ütleb, kas ta teab, mis kell jaama minna. Õpilane kirjutab ühe lause (Rong saabub Tartusse …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 058 listening → speaking: at the ticket office (roleplay)
  'a2-058': retire(OLD['a2-058'], {
    title: 'Üks pilet Tartusse, palun',
    canDo: 'Ma saan kuuldust aru jaama teadetest, ostan kassas pileti ja räägin kassapidajaga, kui rong ei sõida.',
    teacherPage: P058,
    discover: [
      teach(tag(v6(B.vocab('058_d_vocab', 'Tunni sõnad.', ['teade — объявление', 'reisija — пассажир', 'kassa — касса', 'täispilet — полный билет', 'sooduspilet — льготный билет', 'kehtima — быть действительным', 'tühistama — отменять', 'järgmine — следующий', 'vagun — вагон', 'raha tagasi saama — получить деньги обратно']),
        { review: ['tuul', 'libe', 'kohvik'] }), { topic: ['teade', 'teadet', 'teated', 'reisija', 'reisijad', 'kassa', 'kassas', 'kassast', 'kassapidaja', 'täispilet', 'sooduspilet', 'sooduspiletit', 'piletit', 'pileti', 'kehtima', 'kehtib', 'kehtivad', 'tühistama', 'tühistatud', 'järgmine', 'vagun', 'vagunis', 'vagunit', 'tagasi', 'platvormilt', 'platvormil', 'remont', 'automaat', 'sularahas', 'kaardiga', 'praam', 'sadamahoones', 'Helsingisse', 'Pärnusse', 'Narva', 'hinnatahvel', 'hinnatahvli'] }), planNote(P058)),
      teach(tag(B.reading('058_d_board', 'Enne kuulamist: tabloo.', 'Enne kuulamist loe tablood. Vasta lühidalt.', 'Väljuvad rongid ja bussid, laupäev',
        '8.45 · rong · Viljandi · platvorm 1 · õigel ajal\n\n9.10 · buss · Rakvere · platvorm 4 · hilineb 15 minutit\n\n9.30 · rong · Paldiski · platvorm 3 · tühistatud\n\n10.00 · buss · Kuressaare · platvorm 6 · õigel ajal\n\n10.45 · rong · Tapa · platvorm 2 · hilineb 5 minutit\n\nRongipileti saad osta kassast, automaadist või rongis. Kassa on avatud kell 7–20. Laupäeval on jaama kohvik kinni, aga kohvi saad osta automaadist teisel platvormil. Paldiski rongi asemel sõidab buss, see väljub kell 9.40 platvormilt 5. Kui sinu rong hilineb rohkem kui tund, saad kassast raha tagasi. Head reisi!',
        [['Mis kell väljub rong Viljandisse?', '8.45|kell 8.45'], ['Mis platvormilt väljub buss Rakverre?', 'neljandalt|neljandalt platvormilt|4|platvorm 4'], ['Mis kell väljub buss Rakverre tegelikult?', '9.25|kell 9.25|veerand kümme'], ['Mis rong täna ei sõida?', 'Paldiski rong|rong Paldiskisse|Paldiski|9.30'], ['Millega saad täna Paldiskisse sõita?', 'bussiga|buss|bussiga kell 9.40'], ['Kust saad osta rongipileti?', 'kassast|automaadist|rongis|kassast, automaadist või rongis']], 'g_notice'), { task: 'R19', level: 2 }),
      'Kuulamiseelne lugemine, 5 min: tabloo toob meelde sõnad väljub, platvorm, hilineb, tühistatud ja kellaajad (tund 57). Tablool on teised rongid kui teadetes, nii et vastuseid ette ei anta. Pärast ütleb õpilane: „Teates kuulan aega, platvormi ja põhjust.” — see on eksaminurga strateegia.'),
      twice(teach(perClip(tag(B.examListen('058_d_clipsb', 'Eksaminurk: seitse teadet.', 'Kuula jaama teateid. Iga teade kõlab kaks korda. Vali õige vastus.', 'choice', [
        'Teadustaja: Tähelepanu! Rong Tartusse väljub täna kell üheksa viisteist teiselt platvormilt, mitte esimeselt. Esimesel platvormil on remont. Palun minge teisele platvormile tunneli kaudu. Rongis on kuus vagunit. Esimeses vagunis on koht jalgratastele. Rong saabub Tartusse kell üksteist kakskümmend. Palun ärge unustage oma asju. Head reisi!',
        'Teadustaja: Head reisijad! Buss Pärnusse hilineb täna kakskümmend minutit, sest tee on libe. Buss ei välju kell kaksteist, vaid kell kaksteist kakskümmend. Vanad piletid kehtivad. Palun oodake ootesaalis, seal on soe. Järgmine buss Pärnusse väljub kell neliteist. Sõit kestab kaks tundi. Vabandame!',
        'Teadustaja: Tähelepanu! Rong Narva kell neliteist on täna tühistatud. Järgmine rong väljub kell kuusteist. Teie pilet kehtib ka selles rongis. Kui te ei taha oodata, saate raha tagasi kassast. Kassas saab osta ka bussipileti. Buss Narva väljub kell viisteist. Kassa on avatud kella kaheksani.',
        'Teadustaja: Kallid reisijad! Selles rongis ei ole täna kohvikut. Viimases vagunis on automaat. Seal saab osta kohvi, teed ja võileibu. Tass kohvi maksab kaks eurot. Maksta saab ainult kaardiga, sularaha automaat ei võta. Automaat töötab hommikul kella seitsmest õhtul kella kümneni. Vabandame!',
        'Teadustaja: Tähelepanu! Tugeva tuule pärast ei sõida täna laev Helsingisse kell kaheksa. Järgmine laev väljub kell üksteist. Palun oodake sadamahoones. Seal on soe ja kohvik on lahti. Kohvikus saab osta sooja suppi ja võileibu. Teie pilet kehtib ka selles laevas.',
        'Teadustaja: Head reisijad! Keegi unustas kolmandale platvormile, Tartu bussi juurde, sinise kohvri. Kelle kohver see on? Kohver on nüüd infolauas. Kohvril on silt, aga nime ei ole. Infolaud on avatud kella kümneni õhtul. Palun võtke kaasa ID-kaart.',
        'Teadustaja: Tähelepanu! Esmaspäeval on püha. Linnabussid sõidavad siis nagu pühapäeval. Esimene buss väljub kell seitse, mitte kell kuus. Sõiduplaani leiate peatusest ja internetist. Pileti saate osta telefoniga või bussijuhilt. Viimane buss väljub kell kümme õhtul. Head püha!',
      ], [
        ['Mis platvormilt väljub rong Tartusse?', 'teiselt', 'esimeselt', 'kuuendalt'],
        ['Mis kell väljub buss Pärnusse?', 'kell 12.20', 'kell 12.00', 'kell 12.40'],
        ['Mida saab kassas teha?', 'saada raha tagasi', 'osta kohvi', 'oodata rongi'],
        ['Kuidas saab rongis kohvi eest maksta?', 'kaardiga', 'sularahas', 'telefoniga'],
        ['Miks laev kell kaheksa ei sõida?', 'tugev tuul', 'remont', 'libe tee'],
        ['Kus on sinine kohver nüüd?', 'infolauas', 'kolmandal platvormil', 'Tartu bussis'],
        ['Mis kell väljub esmaspäeval esimene buss?', 'kell 7.00', 'kell 6.00', 'kell 8.00'],
      ], 'g_listen'), { task: 'L01', harno: 'L1', level: 3 })),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 1. osas, täies vormis: seitse lühikest teadet (igaüks ≈ 20–25 s), kolm valikut, iga teade kõlab kaks korda; igal teatel on oma mängimisnupp nagu e-eksamil. 10 min, ilma abita. Kuulamisstrateegia: „Loe enne küsimus ja kolm vastust. Kuula ainult seda infot.” Siis loe stsenaariumist kõik „kehtib, tühistatud, järgmine rong, raha tagasi” — Märka-kastis harjutab õpilane kassa küsimusi. Vanad sõnad: tuul (tund 51), libe (tund 53), kohvik (tund 46). Uus salvestus (058_d_clipsb, seitse klippi).'), true),
      hide(twice(B.examListen('058_d_clips', 'Eksaminurk: viis teadet.', 'Kuula jaama teateid kaks korda. Vali õige vastus.', 'choice', [
        'Teadustaja: Tähelepanu! Rong Tartusse väljub täna kell üheksa viisteist teiselt platvormilt, mitte esimeselt. Esimesel platvormil on remont. Palun minge teisele platvormile tunneli kaudu. Rongis on kuus vagunit.',
        'Teadustaja: Head reisijad! Buss Pärnusse hilineb täna kakskümmend minutit, sest tee on libe. Buss väljub kell kaksteist kakskümmend. Vanad piletid kehtivad. Vabandame!',
        'Teadustaja: Tähelepanu! Rong Narva kell neliteist on täna tühistatud. Järgmine rong väljub kell kuusteist. Teie pilet kehtib ka selles rongis. Raha saab tagasi kassast. Kassa on avatud kella kaheksani.',
        'Teadustaja: Kallid reisijad! Selles rongis ei ole täna kohvikut. Viimases vagunis on automaat. Seal saab osta kohvi ja võileibu. Maksta saab ainult kaardiga.',
        'Teadustaja: Tähelepanu! Tugeva tuule pärast ei sõida täna laev Helsingisse kell kaheksa. Järgmine laev väljub kell üksteist. Palun oodake sadamahoones. Seal on soe ja kohvik on lahti.',
      ], [
        ['Mis platvormilt väljub rong Tartusse?', 'teiselt', 'esimeselt', 'kuuendalt'],
        ['Mis kell väljub buss Pärnusse?', 'kell 12.20', 'kell 12.00', 'kell 12.40'],
        ['Mida saab kassas teha?', 'saada raha tagasi', 'osta kohvi', 'oodata rongi'],
        ['Kuidas saab rongis kohvi eest maksta?', 'kaardiga', 'sularahas', 'telefoniga'],
        ['Miks laev kell kaheksa ei sõida?', 'tugev tuul', 'remont', 'libe tee'],
      ], 'g_listen')), 'v6 (2026-12-08): viis teadet → seitse teadet nagu eksamil, igal teatel oma salvestus (058_d_clipsb); vana salvestus jääb alles'),
      B.notice('058_d_notice', 'Märka: kaks piletit', [
        'Üks **pilet** · kaks **piletit** · kolm **sooduspiletit**',
        'Küsimus: **Kas** pilet kehtib? **Mis kell** rong väljub? **Kust** see väljub? **Kui palju** pilet maksab?',
        'Palun **üks ots** Tartusse. · Palun **edasi-tagasi** pilet Pärnusse.',
        'Vene keeles „два билета” — eesti keeles kaks piletit (pärast numbrit osastav).',
      ], 'half'),
      half(teach(tag(B.speaking('058_d_try', 'Proovi: kassas.', 'Ütle kassapidajale, mis pileti sa tahad.', [
        'Kuhu sa sõidad? Mitu piletit? Üks ots või edasi-tagasi?',
      ], [30, 45]), { task: 'S13', level: 3, fluency: true }),
      'Kuulamistund, 1. katse pärast Märka-kasti (3 min): õpilane ostab ilma abita pileti. Õpetaja on kassapidaja ja kirjutab tahvlile kaks kuuldud vormi (nt „kaks pilet”, „üks ots pilet”); pärast lünkade ülesannet parandab õpilane need ise (kaks piletit, üks ots).')),
    ],
    practice: [
      half(tag(B.gaps('058_p_gaps', 'Kassas.', 'Loe olukorda. Kirjuta küsisõna või pileti vorm.', [
        'Sa sõidad emaga. Palun kaks [piletit]! (pilet)',
        'Te olete kolm õpilast. Palun kolm [sooduspiletit]! (sooduspilet)',
        'Sa ei tea aega. [Mis kell] rong väljub? (aeg)',
        'Sa ei tea platvormi. [Kust] rong väljub? (koht)',
        'Sa ei tea hinda. [Kui palju] pilet maksab? (hind)',
        'Sinu rong on tühistatud. [Kas] sinu pilet kehtib? (jah või ei)',
        'Ma kolin Pärnusse. Palun [üks ots] Pärnusse. (ainult sinna)',
        'Ma tulen õhtul tagasi. Palun [edasi-tagasi] pilet Tartusse. (sinna ja tagasi)',
        'Sinu kord: [Mis kell|Kust|Kui palju|Kas] … ? (küsi kassas oma sõidu kohta)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.choice('058_p_pron', 'Hääldusnurk: küsimus või vastus?', 'Kas õpetaja küsib või vastab? Vali ja korda.', [
        ['Lause 1', 'küsimus', 'vastus'],
        ['Lause 2', 'vastus', 'küsimus'],
        ['Lause 3', 'küsimus', 'vastus'],
        ['Lause 4', 'vastus', 'küsimus'],
      ], 'half', 'g_listen'), { pronunciation: 'intonatsioon' }), { task: 'G04' }),
      'Hääldusnurk, 4 min. Loe: 1 „Kas pilet kehtib?” 2 „Pilet kehtib.” 3 „Mis kell rong väljub?” 4 „Rong väljub kell kaks.” Õpilane valib, siis kordab iga lause kaks korda (varjutamine). Eesti küsimus Kas …? ja Mis kell …? läheb lõpus alla — küsimuse teeb küsisõna, mitte hääl üles (vene keeles läheb hääl üles). Rõhk on küsisõnal (KAS, MIS kell).')),
      tag(B.adsmatch('058_p_ads', 'Mis pilet sobib?', 'Mis pilet sobib? Kirjuta lause juurde A, B või C.', [
        ['Linnakaart 30 päeva', 'Bussid ja trammid 30 päeva: 30 eurot. Sõida nii palju, kui tahad, ka õhtul ja nädalavahetusel. Kaardi saad osta kioskist või telefoniga. Kaart kehtib ainult linnas, mitte rongis. Lastele maksab kaart 15 eurot.'],
        ['Sooduspilet', 'Õpilasele ja pensionärile on rongipilet poole odavam. Võta kaasa õpilaspilet või pensionäri kaart, sest kontrolör küsib seda rongis. Kui kaarti ei ole, pead maksma täispileti. Sooduspileti saad osta kassast või internetist.'],
        ['Perepilet', 'Laupäeval ja pühapäeval sõidavad kaks täiskasvanut ja nende lapsed rongiga ühe hinnaga: 25 eurot. Alla seitsmeaastased lapsed sõidavad alati tasuta. Perepilet kehtib ainult rongis, mitte bussis. Perepileti saad osta kassast või internetist.'],
      ], [
        ['Sa sõidad iga päev trammiga tööle.', 'A'],
        ['Sa oled õpilane ja sõidad rongiga Tartusse.', 'B'],
        ['Sa sõidad laupäeval perega Pärnusse.', 'C'],
        ['Sinu vanaema on pensionär ja sõidab rongiga.', 'B'],
        ['Sa sõidad kuu aega bussiga kooli.', 'A'],
        ['Sa sõidad pühapäeval emaga ja oma viieaastase pojaga Tartusse.', 'C'],
      ]), { task: 'R01', level: 2 }),
      teach(tag(B.rolecards('058_p_pair', 'Paaris: kaardi järgi kassas.', 'A küsib kaardi märksõnadega, B vastab. Siis vahetage.',
        'Sina küsid bussi kohta Pärnusse. Märksõnad: Mis kell? Kust? Kui palju? Sooduspilet? Tagasi?',
        'Sina küsid rongi kohta Tartusse. Märksõnad: Mis kell? Mis platvormilt? Kui palju? Ümber istuda? Tagasi?',
        ['Mis kell buss väljub?', 'Kust see väljub?', 'Kui palju pilet maksab?', 'Kas on sooduspilet?'], ['Buss väljub kell …', 'See väljub … platvormilt.', 'Täispilet maksab …, sooduspilet …']), { task: 'S03', level: 3 }),
      'Paaristöö tunnis, 7 min, ideekaardi moodi (päris infovahetus: küsija ei näe hinnatahvlit ja otsustab vastuse järgi, mis sõit talle sobib): üks küsib märksõnade järgi, teine vastab, siis vahetage. Vastaja vaatab kassa hinnatahvlit (pilt): Pärnu buss 10.30, platvorm 3, 9 € / sooduspilet 6 €, viimane buss tagasi 19.00; Tartu rong 9.15, platvorm 2, 11 € / 6 €, otse, viimane rong tagasi 20.10. Üks-ühele: õpetaja on partner. Paranda ainult kaks piletit ja Kas …? küsimus. „Sinu kord”: õpilane küsib sama kaardiga oma päris sõidu kohta.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('058_t_desk', 'Rong on tühistatud.', 'A on reisija, B on kassapidaja. Leidke lahendus.',
        'Sina oled reisija. Sa pead kell 13 Tartus olema. Sinu rong kell 10 on tühistatud. Küsi järgmist rongi, platvormi ja kas pilet kehtib. Kui rong on liiga hilja, küsi bussi.',
        'Sina oled kassapidaja. Järgmine rong väljub kell 12.05, saabub Tartusse 14.10. Buss väljub kell 10.30, saabub 13.00. Rongipilet kehtib ainult rongis. Raha saab tagasi.',
        [], []), {
        taskType: 'roleplay',
        support: ['Minu rong on tühistatud. Mis kell …?', 'Kas minu pilet kehtib?', 'Siis ma sõidan …-ga.'],
        stretch: 'Küsi rongipileti raha tagasi ja ütle, miks.',
      }), { task: 'S10', main: true, level: 4 }),
      'Rollimäng, 8 min. A peab kell 13 Tartus olema, nii et järgmine rong (14.10) on liiga hilja. Hea lahendus: buss kell 10.30 (saabub 13.00), rongipileti raha tagasi, bussipilet 9 €. B ütleb kõik info alles siis, kui A küsib. Siis vahetage rollid. Üks-ühele: õpetaja on kassapidaja ja vastab lühidalt. Paranda ainult kahte vormi: kaks piletit ja Kas …? küsimus. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: raha tagasi.'),
      homeTask(teach(tag(B.speaking('058_t_home', 'Kodus: häälsõnum sõbrale.', 'Salvesta 45 sekundit: sinu rong on tühistatud. Harjuta → moodul 12.', [
        'Ütle sõbrale: mis juhtus, mis kell sa nüüd tuled ja millega?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija jätab sõbrale häälsõnumi (rong on tühistatud, ta tuleb bussiga, saabub kell …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 12: kaks piletit, sooduspiletit, Kas …? Mis kell …? Kust …? Kui palju …?, üks ots, edasi-tagasi (10 min).')),
      half(exitCheck(tag(B.speaking('058_t_exit', 'Väljumine: kassas.', 'Ütle 30 sekundiga: mis pileti sa ostad ja miks?', [
        'Kuhu? Mitu piletit? Üks ots või edasi-tagasi?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('058_t_self', ['Saan jaama teadetest aru.', 'Ostan pileti: kaks piletit, üks ots, edasi-tagasi.', 'Leian kassas lahenduse, kui rong ei sõida.'], 'Tund 58 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („kassapidaja”) ütleb, kas küsimused olid selged. Õpilane kirjutab ühe lause (Palun kaks piletit …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 059 listening → writing: my trip (past tense; narrative, a classmate answers; the module's last teaching lesson)
  'a2-059': retire(OLD['a2-059'], {
    title: 'Eelmisel suvel käisin Saaremaal',
    canDo: 'Ma saan aru reisijutust, räägin oma reisist minevikus ja kirjutan loo, millele kaaslane vastab.',
    teacherPage: P059,
    discover: [
      teach(tag(v6(B.vocab('059_d_vocab', 'Tunni sõnad.', ['reis — поездка', 'saar — остров', 'praam — паром', 'järjekord — очередь', 'käima — бывать, ходить', 'jõudma — добираться', 'nägema — видеть', 'eelmisel suvel — прошлым летом', 'järgmisel päeval — на следующий день', 'tagasi tulema — возвращаться']),
        { review: ['tuul', 'rand', 'jope'] }), { topic: ['reis', 'reisist', 'reisi', 'saar', 'saarele', 'Saaremaa', 'Saaremaal', 'Saaremaale', 'praam', 'praamiga', 'praamil', 'praamile', 'järjekord', 'käima', 'käisin', 'käisid', 'käis', 'käinud', 'jõudma', 'jõudsin', 'jõudis', 'nägema', 'nägin', 'nägid', 'eelmisel', 'järgmisel', 'tagasi', 'tulin', 'tulid', 'tuli', 'läksin', 'läks', 'sõitsin', 'sõitsid', 'sõitis', 'hilines', 'Virtsu', 'Virtsust', 'Kuressaarde', 'Kuressaare', 'linnus', 'linnust', 'platvorm', 'platvormil', 'kohvriga', 'kohver', 'etteütlus', 'ajaleht'] }), planNote(P059)),
      twice(teach(tag(B.listening('059_d_story', 'Raadio: minu reis.', 'Kuula lugu kaks korda. Kirjuta lünka üks sõna.', [
        'Juhataja: Tere! Saates „Minu reis” räägib täna Kristi. Kristi, kuhu sa suvel sõitsid?',
        'Kristi: Eelmisel suvel käisin ma Saaremaal. Ma sõitsin Tallinnast bussiga Virtsu ja sealt praamiga saarele.',
        'Kristi: Praamil oli väga tugev tuul, aga päike paistis. Ma ei võtnud jopet kaasa ja mul oli külm!',
        'Juhataja: Mis kell sa Kuressaarde jõudsid?',
        'Kristi: Buss hilines pool tundi, sest praamile oli pikk järjekord. Kuressaarde jõudsin ma alles kell kuus õhtul.',
        'Kristi: Järgmisel päeval nägin ma vana linnust ja läksin randa. Rannas oli vesi soe.',
        'Juhataja: Mis sulle Saaremaal kõige rohkem meeldis?',
        'Kristi: Mulle meeldis vaikus. Seal ei ole palju autosid ja inimesed ei kiirusta.',
        'Juhataja: Ja millal sa tagasi tulid?',
        'Kristi: Pühapäeval. Tagasi tulin ma juba hommikul, sest õhtul oli praamile jälle järjekord. Aga järgmisel suvel lähen ma jälle!',
      ], ['Kristi käis suvel [Saaremaal].', 'Virtsust sõitis ta saarele [praamiga].', 'Praamil oli tugev [tuul].', 'Kristil oli külm, sest tal ei olnud [jopet|jope].', 'Buss hilines pool [tundi].', 'Kuressaarde jõudis Kristi kell [kuus|6].', 'Järgmisel päeval läks ta [randa].', 'Tagasi tuli ta [pühapäeval].'], 'g_listen'), { task: 'L03', level: 3 }),
      'Tunni sisend (≈ 65 s), kaks korda. Kuulamisstrateegia (küsimused enne): „Kuula, kuhu, millega ja millal Kristi sõitis.” Esimesel korral kirjutab õpilane kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kõik tegusõnad minevikus (käisin, sõitsin, jõudsin, nägin, läksin, tulin, ei võtnud) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: tuul (tund 51), rand (tund 52), jope (tund 54).')),
      B.notice('059_d_notice', 'Märka: ma käisin, ma sõitsin', [
        'käima → ma **käisin** · sõitma → ma **sõitsin** · jõudma → ma **jõudsin**',
        'minema → ma **läksin** · tulema → ma **tulin** · nägema → ma **nägin**',
        'Eitus: ma ei **käinud**, ma ei sõitnud',
        'Küsimus: Kuhu sa **sõitsid**? Millal sa tagasi **tulid**?',
        'Vene keeles „я был в Тарту” — eesti keeles ma käisin Tartus (käima + kus?).',
      ], 'half'),
      half(teach(tag(B.speaking('059_d_try', 'Proovi: kuhu sa käisid?', 'Räägi kaaslasele ühest oma reisist.', [
        'Kuhu sa viimati sõitsid? Millega?',
        'Mida sa seal nägid? Millal sa tagasi tulid?',
      ], [30, 45]), { task: 'S07', level: 3, fluency: true }),
      'Avastamise tund, 1. katse pärast Märka-kasti, ilma valmis lauseteta (mooduli viimane tund): õpilane räägib oma sõnadega ühest reisist. Õpetaja ei paranda kohe, vaid kirjutab tahvlile kaks kuuldud vormi (nt „ma olin Tartusse”, „ma sõidin”); pärast lünkade ülesannet parandab õpilane need ise (käisin Tartus, sõitsin).')),
    ],
    practice: [
      half(tag(B.gaps('059_p_gaps', 'Mida sa tegid?', 'Loe olukorda. Kirjuta tegusõna minevikus.', [
        'Ma olin eelmisel nädalal Pärnus. Ma [käisin] seal rannas. (käima)',
        'Ma ei võtnud autot. Ma [sõitsin] Tartusse rongiga. (sõitma)',
        'Buss hilines. Ma [jõudsin] koju alles kell kümme. (jõudma)',
        'Ma olin väga väsinud. Ma [läksin] kohe magama. (minema)',
        'Ma olin nädal Soomes. Eile [tulin] ma koju tagasi. (tulema)',
        'Ma olin loomaaias. Seal ma [nägin] karu. (nägema)',
        'Sa küsid sõbralt: Kuhu sa suvel [sõitsid]? (sõitma)',
        'Sa küsid sõbralt: Millal sa tagasi [tulid]? (tulema)',
        'Ma olin haige. Ma ei [käinud] eile tööl. (käima)',
        'Sinu kord: Eelmisel nädalal ma [käisin|sõitsin|läksin] … (sinu sõit)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('059_p_pron', 'Hääldusnurk: ä, õ või ü?', 'Kuula sõna. Mis täishäälik seal on? Vali ja korda.', [
        ['Sõna 1', 'käisin', 'keisin'],
        ['Sõna 2', 'jõudsin', 'joudsin'],
        ['Sõna 3', 'nägin', 'negin'],
        ['Sõna 4', 'sõitsin', 'süitsin'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli paari. Ütle igast reast võtmes oleva sõna (käisin, jõudsin, nägin, sõitsin); õpilane valib. Näita suu kuju: ä — suu lai lahti (mitte vene „э”); õ — huuled laiad, keel taga (mitte „ы”, mitte o); ü — huuled ümarad nagu u, keel ees. Siis varjutamine: loe „Eelmisel suvel käisin ma Saaremaal.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.dictation('059_p_dict', 'Etteütlus: minu reis.', 'Kuula lauseid kaks korda ja kirjuta need üles.', [
        'Eelmisel suvel käisin ma Saaremaal.',
        'Ma sõitsin sinna bussi ja praamiga.',
        'Praamil oli väga tugev tuul.',
        'Buss hilines pool tundi.',
        'Pühapäeval tulin ma koju tagasi.',
      ], 5), { task: 'L08' }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: käisin (ä, i), sõitsin (õ, ts), Saaremaal (aa), praamiga (aa), hilines (üks l), tulin. Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.rolecards('059_p_card', 'Eksaminurk: ideekaart „Minu reis”.', 'A küsib kaardi järgi B reisi kohta. Siis vahetage.',
        'Sina küsid. Märksõnad: Kuhu? Millal? Millega? Kellega? Mida nägid? Mis oli kõige parem?',
        'Sina vastad oma päris reisi järgi. Siis küsid sina sama kaardiga.',
        [], []), { task: 'S03', harno: 'S2', level: 3 }),
      'Eksaminurk nagu Harno A2 rääkimise 2. osas: ideekaart märksõnade ja piltidega (pilt), üks küsib, teine vastab, siis vahetage. 6 min, ilma valmis lauseteta (mooduli viimane tund). Küsija teeb märksõnast terve küsimuse minevikus (Kuhu sa sõitsid? Mida sa nägid?), vastaja vastab täislausega (Ma käisin …, ma sõitsin …-ga). Üks-ühele: õpetaja küsib, siis vastab. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('059_t_story', 'Minu reis.', 'Kirjuta lugu ühest oma reisist, 30–50 sõna.', 'jutt', {
        situation: 'Sinu lugu loeb klassikaaslane. Ta kirjutab sulle ühe küsimuse.',
        points: ['kuhu ja millal sa sõitsid', 'millega sa sõitsid', 'mida sa seal nägid või tegid', 'millal ja kuidas sa tagasi tulid'],
        words: [30, 50],
      }), {
        taskType: 'narrative', peerReply: true, realAddressee: 'klassikaaslane, kes loeb loo ja kirjutab ühe küsimuse',
        support: ['kuhu · millal · millega · mida nägin · tagasi'],
        stretch: 'Lisa üks lause: mis läks valesti?',
      }), { task: 'W05', main: true, level: 4 }),
      'Põhiülesanne, 9 min, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad: oma lugu (päris või välja mõeldud) ühest reisist. Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad, kaaslane loeb ja kirjutab alla ühe küsimuse (Kas praamil oli külm? Kellega sa sõitsid?). Üks-ühele: õpetaja on kaaslane. Kontrolli: minevik (käisin, sõitsin, jõudsin, tulin), käisin + kus? (Tartus), jõudsin + kuhu? (Tartusse). Lisaväljakutse: mis läks valesti.'),
      half(teach(tag(v6(B.writing('059_t_peer', 'Loe kaaslase lugu.', 'Loe kaaslase lugu. Vasta: kuhu, millega, millal? Kirjuta üks küsimus.', [3, 4], [], 0, 'g_read'), { lines: 4 }), { task: 'R15', level: 3 }),
      'Kaaslase lugu kui lugemistekst, 4 min: lehed liiguvad, õpilane loeb kaaslase loo tähenduse pärast ja kirjutab kolm lühivastust (kuhu? millega? millal tagasi?) — kui vastust ei leia, on loos punkt puudu ja see on kirjutajale tagasiside. Siis üks küsimus loo kohta (mitte „Kuidas läheb?”). Kirjutaja loeb vastused ja küsimuse ning vastab väljumisel ühe lausega.')),
      half(homeTask(teach(tag(B.speaking('059_t_home', 'Kodus: minu reis.', 'Salvesta oma reisilugu ja vastus kaaslasele. Harjuta → moodul 12.', [
        'Loe oma lugu ette. Lisa lõppu vastus kaaslase küsimusele.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija loeb parandatud loo ette ja vastab kaaslase küsimusele. Tunnis kuulab õpetaja salvestuse. Harjuta → moodul 12: käisin, sõitsin, jõudsin, läksin, tulin, nägin, ei käinud (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('059_t_exit', 'Väljumine: parem lause.', 'Paranda üks loo lause kaaslase küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('059_t_self', ['Saan reisijutust aru: kuhu, millega, millal.', 'Kirjutan: käisin, sõitsin, jõudsin, tulin.', 'Kaaslane saab loost aru ja küsib.'], 'Moodul 12: reisimine ja transport'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas loost sai aru. Õpilane kirjutab ühe lause (Eelmisel suvel käisin …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 060 control 12: one sheet, four skills
  'a2-060': retire(OLD['a2-060'], {
    title: 'Kontroll 12 — reisimine ja transport',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen kuulutusi ja vestlusi, saan aru raadiosaatest ja vestlusest, kirjutan oma reisist ja räägin oma teest; ma tean oma punkte ja lävendeid.',
    teacherPage: P060,
    discover: [
      teach(PART('060_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 11 (tund 55).` }), planNote(P060)),
      teach(tag(B.adsmatch('060_d_r2', 'Lugemine 1. Kolm kuulutust.', 'Loe kuulutusi. Kirjuta lause juurde täht A, B või C. (5 punkti)', [
        ['Rattalaenutus Ratas', 'Tahad linna rattaga näha? Meil saab jalgratta laenutada iga päev kell 10–20. Üks tund maksab neli eurot, terve päev viisteist eurot. Lastele on väikesed rattad ja kiivrid. Võta kaasa ID-kaart. Me oleme bussijaama lähedal. Talvel oleme kinni.'],
        ['Linnatakso', 'Sõidame igale poole linnas, päeval ja öösel. Sõit kesklinnast lennujaama maksab umbes kümme eurot. Suur kohver ei maksa midagi. Maksta saab kaardiga ja telefoniga. Helista numbril 5500 1234 ja auto on kümne minuti pärast sinu ukse ees.'],
        ['Saarte praamid', 'Praam sõidab Virtsust Saaremaale iga tunni tagant. Sõit kestab 30 minutit. Pilet on internetis odavam. Autoga reisija peab olema sadamas pool tundi enne väljumist. Suvel on järjekord pikk, nii et osta pilet varem. Praamil on kohvik.'],
      ], [
        ['Sa tahad öösel lennujaama sõita.', 'B'],
        ['Sa tahad üheks päevaks ratta võtta.', 'A'],
        ['Sa sõidad autoga saarele.', 'C'],
        ['Sul on suur kohver ja sa ei taha selle eest maksta.', 'B'],
        ['Sinu laps tahab ka sõita, aga ta on väike.', 'A'],
      ]), { harno: 'R2', task: 'R02' }),
      'Kuulutused nagu Harno A2 lugemise 2. osas (laused ühendatakse kolme ≈ 50-sõnalise tekstiga). Iga õige vastus 1 punkt. Võti: B, A, C, B, A. Vastus tuleb mõttest, mitte ühest sõnast (kohver on nii taksos kui ka mujal; „suur kohver ei maksa midagi” on ainult taksos).'),
      teach(tag(B.cloze('060_d_r1', 'Lugemine 2. Mida vastata?', 'Loe vestlusi. Vali iga lünga jaoks õige vastus. (5 punkti)', 'Viis vestlust', [
        'Kassapidaja: Kuhu te sõidate?',
        'Sina: {*Tartusse, palun. Üks ots.|Tartust, aitäh.|Tartus, head aega.}',
        '',
        'Kontrolör: Teie pilet, palun.',
        'Sina: {*Palun, siin see on.|Tere tulemast!|Head isu!}',
        '',
        'Arst: Kuidas te ennast täna tunnete?',
        'Sina: {*Mul on juba parem, aitäh.|Ma olen juba parem, aitäh.|Palju õnne, aitäh.}',
        '',
        'Sõber: Vaata, väljas sajab vihma!',
        'Sina: {*Siis võtan vihmavarju kaasa.|Siis panen päikeseprillid ette.|Siis lähen randa ujuma.}',
        '',
        'Reisija bussis: Vabandust, kas see koht on vaba?',
        'Sina: {*Jah, palun.|Pole viga, nägemist.|Ei, aitäh, ma ei taha.}',
      ], 'g_read'), { harno: 'R1', task: 'R12' }),
      'Viisakad vastused nagu Harno A2 lugemise 1. osas, lühem (5 vestlust, igas kolm valikut). Varasemast: 3. vestlus (arsti juures, moodul 9; „Mul on parem”, mitte „Ma olen parem”) ja 4. vestlus (ilm ja vihmavari, moodul 11). Iga õige vastus 1 punkt.'),
      teach(PART('060_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('060_t_l2b', 'Kuulamine 1. Raadiosaade.', 'Kuula saadet kaks korda. Kas lause on õige või vale? (5 punkti)', 'truefalse', [
        'Juhataja: Tere! Täna on saates rongi konduktor Marko. Marko, kui kaua sa rongis töötad?',
        'Marko: Tere! Ma olen konduktor juba kümme aastat. Praegu sõidan ma Tallinna ja Tartu vahel.',
        'Juhataja: Mis kell sinu tööpäev algab?',
        'Marko: Hommikul kell kuus. Esimene rong väljub Tallinnast kell seitse.',
        'Juhataja: Kas rongis saab piletit osta?',
        'Marko: Jah, aga rongis on pilet kallim. Internetis on pilet odavam.',
        'Juhataja: Mis sulle selles töös meeldib?',
        'Marko: Mulle meeldivad reisijad. Suvel sõidab palju turiste ja nad küsivad palju.',
        'Juhataja: Ja mis ei meeldi?',
        'Marko: Talvel on palju lund ja rongid hilinevad. Siis on inimesed pahased.',
        'Juhataja: Mida sa vabal ajal teed?',
        'Marko: Vabal ajal käin ma ujumas ja mängin sõpradega korvpalli. Rongiga ma vabal päeval ei sõida!',
      ], [
        ['Marko on olnud konduktor kümme aastat.', true],
        ['Esimene rong väljub Tallinnast kell kuus.', false],
        ['Rongis on pilet kallim kui internetis.', true],
        ['Talvel hilinevad rongid lume pärast.', true],
        ['Vabal päeval sõidab Marko rongiga.', false],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Raadiosaade nagu Harno A2 kuulamise 2. osas (dialoog, õige / vale), lühem (5 lauset). Varasemast: 5. lause (vaba aeg: käin ujumas, mängin korvpalli, moodul 10). Iga õige vastus 1 punkt. Uus salvestus (060_t_l2b); vana 060_t_l2 jääb alles.'), true),
      twice(teach(tag(B.examListen('060_t_l4b', 'Kuulamine 2. Vestlus.', 'Kuula vestlust kaks korda. Ühenda inimene ja koht. (5 punkti)', 'match', [
        'Piret: Mart, kas sa oled suveks juba plaani teinud?',
        'Mart: Jah! Ma sõidan juulis laevaga Helsingisse. Pilet on juba olemas.',
        'Piret: Tore! Mina sõidan koos koeraga rongiga Viljandisse, vanaema juurde.',
        'Mart: Ja sinu õde? Ta armastab ju merd.',
        'Piret: Õde sõidab autoga Saaremaale. Ta tahab rannas olla, kui ilm on soe.',
        'Mart: Minu isa ei taha üldse sõita. Ta ütleb, et kodus on kõige parem. Aga augustis sõidab ta jalgrattaga Pärnusse.',
        'Piret: Ja sinu vend? Ta elab ju Inglismaal.',
        'Mart: Jah. Ta lendab juunis lennukiga Tallinna. Ema on väga rõõmus.',
      ], [
        ['Mart sõidab laevaga', 'Helsingisse'],
        ['Piret sõidab rongiga', 'Viljandisse'],
        ['Pireti õde sõidab autoga', 'Saaremaale'],
        ['Mardi isa sõidab rattaga', 'Pärnusse'],
        ['Mardi vend lendab', 'Tallinna'],
      ], 'g_listen'), { harno: 'L4', task: 'L06' }),
      'Vestlus nagu Harno A2 kuulamise 4. osas (sõprade vestlus, ühendamine), lühem (5 paari). Varasemast: 3. paar (ilm: kui ilm on soe, moodul 11). Iga õige vastus 1 punkt. Uus salvestus (060_t_l4b); vana 060_t_l4 jääb alles.'), true),
      teach(tag(B.examWriting('060_t_write', 'Kirjutamine (10 min). Minu viimane reis.', 'Kirjuta oma viimasest reisist, 30–40 sõna. (10 punkti)', 'jutt', {
        situation: 'Keelekooli ajaleht kogub lugusid „Minu viimane reis”.',
        points: ['kuhu ja millal sa sõitsid', 'millega sa sõitsid', 'mida sa seal tegid'],
        words: [30, 40],
      }), { task: 'W08', harno: 'W2b' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (kirjeldus antud teemal, kolm punkti, vähemalt 30 sõna). Paralleel tunni 59 põhiülesandega (minu reis). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('060_t_say', 'Rääkimine (5 min). Minu teed.', 'Vasta õpetajale. Siis küsi kaardi järgi. (10 punkti)', [
        '1. osa: uus kolleeg küsib — kuidas sa täna siia said, millega sa tööle või kooli sõidad, kust sa pileti ostad?',
        '2. osa: sõber sõidab laupäeval Tartusse. Küsi: millega, mis kell, kui palju pilet maksab, kas tuleb ümber istuda?',
        '2. osa: kumb sulle rohkem meeldib, rong või buss, ja miks?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele: õpetaja on uus kolleeg, siis sõber (kaardi võti: rong väljub 9.15 teiselt platvormilt, saabub 11.20, edasi-tagasi 20 €, otse — ümber ei pea istuma), siis eksamineerija. 1. osa on tunni 56 külma ülesande („Proovi kohe: kuidas sa siia said?”) tõeline paralleel — sama olukord (uus inimene küsib sinu tee kohta), samad kolm märget (transport -ga vormis; koht õiges vormis: peatuses, peatusest; üks lause piletist), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('060_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja paneb igale reale 0–2 punkti. Punktid liidetakse kokku.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = vastab kõigile kolmele punktile; 1 = kahele; 0 = ühele või mitte ühelegi. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja lugejal on kõik selge; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = käisin, sõitsin, jõudsin, bussiga, Tartusse peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = reisi ja transpordi sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, algus ja lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, minu tee: 2 = ütleb transpordi, peatuse ja pileti; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = bussiga, peatuses, väljub Tallinnast, kaks piletit peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust kaardi järgi, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, sõnavara: 2 = transpordi, sõiduplaani ja pileti sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('060_t_result', 'Minu tulemus: kontroll 12.', 'Kirjuta oma punktid tabelisse ja võrdle kontrolliga 11. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 11 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 12), kuulamine → tunni 58 teated või tunni 59 raadiolugu uuesti ilma tekstita, kirjutamine → sama lugu parandatult, rääkimine → uus salvestus „Minu tee”. Varasemast (moodulid 9–11) on 4 küsimust 20-st (20 %): lugemine 2.3 ja 2.4, kuulamine 1.5 ja 2.3.'),
    ],
  }),
}, {
  'a2-056': 'RÄÄK R→S', 'a2-057': 'LUGE R→W', 'a2-058': 'KUUL L→S', 'a2-059': 'LUGU L→W', 'a2-060': 'EKS',
});
