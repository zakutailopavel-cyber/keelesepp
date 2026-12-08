// A2 course (A1 → A2 roadmap), module 14 „Õppimine, kool ja keel” (a2-066…070), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–13:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-14.js); a 4–5-minute pronunciation corner (data.pronunciation: 066 välted — tunni /
//     tundi, koti / kotti, kapi / kappi, panga / panka; 067 intonatsioon — a polite request and a Kas-question go down at
//     the end; 068 vokaalid — õ, ä, ö, ü in õppima, rääkima, töö, ülesanne; 069 varjutamine — habit sentences); the rule
//     box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form task, whose hints
//     are the dictionary form or a question word, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the course notice, the tips page, the friends' talk and the radio tips are in Avasta);
//     every Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 14”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 066 phone (registering for a course at the info desk), 067 message (to a classmate after a
//     missed lesson; the classmate answers: data.peerReply), 068 ranking with HIDDEN INFORMATION (two learners with
//     different shifts agree on a two-week plan; G9), 069 mediation (the learner passes a language café's business card on
//     to a friend — the W1 corner);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 066's home task is the media log („Minu eesti keele võrgustik”: a real Estonian course on
//     https://www.integratsioon.ee or https://www.keeleklikk.ee), 067's message goes to a classmate who answers;
//   - Harno A2 exam corners (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 066 S2 (idea card: one asks, the other
//     answers), 067 R4 (the tips page — the lesson's input), 068 L4 (two friends talk about learning — the input), 069 W1
//     (a text from a business card — the main task); the control tags R3, R5, L2, L3, W2b, S2.
//   066 RÄÄK R→S  „Kus ja millal sa õpid?” — the culture house's course notice (reading): käin kursusel, lähen
//                 kursusele / tundi / kooli, tulen tunnist, esmaspäeviti, õhtuti; the module's COLD TASK („Proovi kohe:
//                 räägi oma õppimisest” without help, its parallel is the control's speaking 1); the S2 corner; main: a
//                 phone call to the info desk (register for a course).
//   067 LUGE R→W  „Palun korrake!” — a tips page „Kui sa tunnis aru ei saa” (reading = the R4 corner): korda / korrake,
//                 räägi / rääkige aeglasemalt, kirjuta / kirjutage, Kas te saate seda korrata / selgitada?, Mida see sõna
//                 tähendab?; main: a message to a classmate after a missed lesson; the classmate reads and answers.
//   068 PROJ L→S  „Ma tahan rohkem rääkida” — two friends talk about how they learn (listening = the L4 corner): tahan /
//                 proovin + da, hakkan / hakkab + ma; main: a two-week plan in pairs, ranked, with hidden information.
//   069 KIRJ L→W  „Iga päev natuke” — a radio talk with a teacher's tips (listening): iga päev, iga nädal, igal hommikul,
//                 igal õhtul, kord nädalas, kaks korda nädalas, kord kuus, esmaspäeviti, hommikuti; the dictation (5
//                 sentences); the module's last teaching lesson: one speech and one text without ready phrases or a given
//                 opening (G9); main: a language café's business card passed on to a friend (W1, 35–50 words).
//   070 EKS       Control 14 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 10–13 (teacher note „Varasemast”); speaking 1 parallel to 066's cold task. Two new
//                 recordings (070_t_l2b, 070_t_l3b); the old 070_t_l1 … l4 files stay. The old 070 was a 3-sheet mock of
//                 about 140 minutes in a 60-minute lesson; METHODOLOGY_A2_V5.md §5 keeps the full mocks for 097, 099, 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 069 (5 sentences). Texts are learning texts; the
// people, the culture house, the language café and the radio show are invented; real pages are named only by title and URL.
// The final-shape module (2026-10-29, one storyline: Sofia's spring course at Keelekool Sõna) is kept below as OLD: every
// old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still draws
// on the old form tasks. The audit points of module 14 (audit-a2/lang-D.md 10–13, 25, 32, 57–78, the term „ajasõna”, the
// sina / teie mix of 070, the exam cards without data) are gone from the sheets with the old blocks; the new texts use
// „Mida see sõna tähendab?”, „Mul on raske”, „esimeses tunnis”, „ajaväljend” and give both cards their data. The old
// recordings are not changed. New recordings (TartuNLP Neurokõne): 068_d_friends, 069_d_tips, 070_t_l2b, 070_t_l3b.
// Pictures: art/visuals/a2-module-14.js (hand-drawn SVG line art).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-14', course: 'a2', title: 'Õppimine, kool ja keel', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// one line for every block taken off the sheets by the v5 / v6 rewrite
const V6_CUT = 'v5+v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased mitte, Harjuta = olukord + konstruktsioon, uus tunni ülesanne';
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
  'a2-066': {
    title: 'Õppimine ja kursus',
    canDo: 'Ma loen kursuse infot ja räägin oma eesti keele kursusest vähemalt kuue lausega: kus ja millal on tunnid, mida me teeme ja miks ma õpin.',
    discover: [
      B.review('066_d_review', [['Mida sa ütled uuele kolleegile, kui ta ei tea, kust töö algab?', 'a2-064'], ['Kuidas Kati sadamast Mustamäele sai?', 'a2-056'], 'Mis päeval sa eesti keelt õpid?']),
      B.text('066_d_goal', 'Moodul 14: õppimine, kool ja keel', 'Mai algus. Kevadkursus Keelekoolis Sõna lõpeb 28. mail. Õpetaja Maret küsib: „Kes tahab suvel edasi õppida?” Sofia, Tom, Lucía, Dmitri ja Olga peavad otsustama. Selles moodulis räägid sina oma kursusest, palud abi, kui sa ei saa aru, ja teed endale õppeplaani. Mooduli lõpus on kontroll: neli osa ja kindel aeg.'),
      tag(B.reading('066_d_tom', 'Tomi lugu keelekooli lehes.', 'Enne lugemist arva: mis Tomile kursusel kõige rohkem meeldib? Siis loe ja vasta lühidalt.', 'Minu kursus Keelekoolis Sõna',
        'Tere! Minu nimi on Tom. Ma olen pärit Inglismaalt ja elan Tallinnas kaks aastat. Septembris tulin Keelekooli Sõna kursusele, sest ma tahan oma naabritega eesti keeles rääkida.\n\nTunnid on teisipäeviti ja reedeti. Üks tund kestab 90 minutit. Meie klass on teisel korrusel, ruumis 12. Õhtul jõuan ma tundi otse töölt, nii et olen tihti väsinud. Aga õpetaja Maret teeb tunni huvitavaks. Kõigepealt räägime, kuidas nädal läks. Siis loeme teksti, kuulame dialoogi ja teeme ülesandeid. Mulle meeldib kõige rohkem see, et me räägime palju.\n\nÕpik on vana, aga pildid on naljakad. Mõnikord toob Maret ka ajalehe või laulu. Kodutöö on iga nädal. Mõnikord ma ei jõua seda õhtul teha, siis teen selle hommikul bussis. Kord kuus on test. Esimesel testil sain ma ainult kuuskümmend protsenti, viimasel juba kaheksakümmend viis!\n\nMeil on väike klass, ainult seitse õpilast: Sofia, Lucía, Dmitri, Olga ja teised. Pärast tundi läheme vahel koos kohvikusse Pann. Seal harjutan ma oma oskusi päris elus. Jaan, kohviku omanik, räägib minuga alati ainult eesti keeles. Kui ma küsin inglise keeles, siis ta lihtsalt naeratab ja ootab. Alguses oli see väga raske. Nüüd ma tellin juba ilma mõtlemata supi ja kohvi. Eile küsis naaber minult teed ja ma sain aru!',
        [['Miks tuli Tom kursusele?', 'tahab naabritega rääkida|ta tahab naabritega eesti keeles rääkida|naabrite pärast'], ['Mis päevadel on tunnid?', 'teisipäeviti ja reedeti|teisipäeval ja reedel'], ['Kus on nende klass?', 'teisel korrusel|ruumis 12|teisel korrusel ruumis 12'], ['Miks on Tom õhtul tihti väsinud?', 'ta tuleb otse töölt|ta jõuab otse töölt|ta tuleb töölt'], ['Mis Tomile kõige rohkem meeldib?', 'nad räägivad palju|et nad räägivad palju|rääkimine'], ['Kus teeb Tom mõnikord kodutööd?', 'bussis|hommikul bussis'], ['Mitu protsenti sai ta viimasel testil?', 'kaheksakümmend viis|85'], ['Kellega räägib Tom kohvikus eesti keeles?', 'Jaaniga|kohviku omanikuga']]), { task: 'R13' }),
      tag(B.vocab('066_d_vocab', 'Tunni sõnad.', ['kursus — курс', 'tund — урок', 'õpetaja — учитель', 'ülesanne — задание', 'test — тест', 'oskus — умение', 'õpik — учебник', 'eksam — экзамен', 'kodutöö — домашняя работа', 'tunniplaan — расписание уроков']), { topic: ['kodutöö', 'tunniplaan'] }),
      B.notice('066_d_notice', 'Märka: kursusel, tundi, esmaspäeviti', [
        'Kus? Ma olen **kursusel**, **tunnis**, **koolis**.',
        'Kuhu? Ma lähen **kursusele**, **tundi**, **kooli**.',
        'Kust? Ma tulen **kursuselt**, **tunnist**, **koolist**.',
        'Kui tihti? **esmaspäeviti** = iga esmaspäev, **õhtuti** = iga õhtu',
        '**kaks korda nädalas**, **kord kuus**, **iga päev**',
        'Miks? Ma õpin eesti keelt, **sest** ma tahan naabritega rääkida.',
      ], 'full'),
      B.table('066_d_rule', 'Kus? Kuhu? Kust?', 'Tom koostab vormide tabelit. Kirjuta iga sõna kolme vormi.', 'Sõna, Kus?, Kuhu?, Kust?', [
        'kursus | [kursusel] | [kursusele] | [kursuselt]', 'eksam | [eksamil] | [eksamile] | [eksamilt]', 'test | [testil] | [testile] | [testilt]', 'töö | [tööl] | [tööle] | [töölt]', 'koosolek | [koosolekul] | [koosolekule] | [koosolekult]', 'kohvik | [kohvikus] | [kohvikusse] | [kohvikust]', 'teater | [teatris] | [teatrisse] | [teatrist]', 'pidu | [peol] | [peole] | [peolt]',
      ], 'g_notice'),
      B.wordforms('066_d_forms', 'Iga esmaspäev = esmaspäeviti.', 'Ütle lühemalt: mis sõna tähendab „iga esmaspäev” ja „iga õhtu”?', [
        ['esmaspäev', 'iga esmaspäev', 'esmaspäeviti'], ['teisipäev', 'iga teisipäev', 'teisipäeviti'], ['kolmapäev', 'iga kolmapäev', 'kolmapäeviti'], ['neljapäev', 'iga neljapäev', 'neljapäeviti'],
        ['reede', 'iga reede', 'reedeti'], ['laupäev', 'iga laupäev', 'laupäeviti'], ['pühapäev', 'iga pühapäev', 'pühapäeviti'], ['õhtu', 'iga õhtu', 'õhtuti'],
      ], 'half', 'g_vocab'),
      tag(B.letter('066_d_letter', 'Kiri sõbrale.', 'Tom kirjutas oma kursusest. Kirjuta sina ka sõbrale oma kursusest 70–90 sõna.', 'Tere!', 'Kallistan', [70, 90]), { task: 'W04' }),
      teach(tag(B.speaking('066_d_survey', 'Küsitlus: kuidas sa õpid?', 'Küsi kolmelt inimeselt samad küsimused. Kes õpib kõige rohkem?', ['Mis päevadel on sinu eesti keele tunnid?', 'Mitu korda nädalas sa õpid?', 'Kus sinu kursus on?', 'Kui kaua sa kodutööd teed?', 'Miks sa eesti keelt õpid?'], [60, 120], ['Tunnid on …-ti.', 'Ma õpin … korda nädalas.', 'Ma õpin, sest …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Tom, Olga, Dmitri). Lõpus ütleb õpilane, kes õpib kõige rohkem.'),
    ],
    practice: [
      B.categorize('066_p_sort', 'Tunnis, kodus või eksamil?', 'Sofia mõtleb oma õppimisele. Kus see tavaliselt juhtub? Pane iga tegevus õigesse rühma.', [
        ['tunnis', ['õpetaja selgitab reeglit', 'kuulame dialoogi', 'küsin õpetajalt', 'loeme koos teksti', 'mängime rolle']],
        ['kodus', ['teen kodutööd', 'kordan uusi sõnu', 'vaatan eesti filmi', 'õpin õpikust', 'kirjutan sõbrale kirja']],
        ['eksamil', ['näitan oma dokumenti', 'kuulan teksti kaks korda', 'kirjutan kindla aja jooksul', 'räägin hindajaga', 'telefon on kotis']],
      ], 'full', 'g_vocab'),
      B.choice('066_p_form', 'Kuhu, kus või kust?', 'Keelekooli õpilased räägivad oma päevast. Vali igasse lausesse õige vorm.', [
        ['Tom jõuab õhtul otse töölt eesti keele ___.', 'tundi', 'tunnis', 'tunnist'], ['Praegu istub Sofia keelekoolis ja on ___.', 'tunnis', 'tundi', 'tunnist'], ['Kell kaheksa tuleb Olga koju ___.', 'kursuselt', 'kursusel', 'kursusele'], ['Dmitri käib eesti keele ___ juba teist aastat.', 'kursusel', 'kursusele', 'kursuselt'],
        ['Kes tahab minna suvel uuele ___?', 'kursusele', 'kursusel', 'kursuselt'], ['Meie tunnid on sel kevadel ___ kell kuus.', 'teisipäeviti', 'teisipäev', 'teisipäevas'], ['Olgal on eesti keel kaks ___ nädalas.', 'korda', 'korra', 'kord'], ['Kodutöö teen ma tavaliselt ___ pärast sööki.', 'õhtuti', 'õhtuks', 'õhtust'],
      ], 'full', 'g_notice'),
      tag(B.reading('066_p_summer', 'Suvekursused.', 'Ene saatis õpilastele suvekursuste info. Leia sellest õige aeg, koht ja hind. Vasta lühidalt.', 'Keelekool Sõna: suvekursused',
        'Hommikukursus: esmaspäeviti, kolmapäeviti ja reedeti kell 9–11. 7. juuni – 2. juuli. Kokku 24 tundi, 190 eurot. Õpetaja Maret, ruum 12.\n\nÕhtukursus: teisipäeviti ja neljapäeviti kell 18–20. 8. juuni – 15. juuli. Kokku 24 tundi, 190 eurot. Õpetaja Kadi, ruum 7.\n\nVeebikursus: laupäeviti kell 10–12 arvutis. 12. juuni – 31. juuli. Kokku 16 tundi, 120 eurot. Iga nädal on ka kodutöö. Õpetaja Kadi.\n\nRääkimisklubi: neljapäeviti kell 17 kohvikus Pann. Õpikut ei ole, kodutööd ei ole. Üks kord maksab 5 eurot, kohv on hinnas.\n\nRegistreerimine: kuni 28. maini, Ene, tel 5566 1122. Kui registreerud enne 14. maid, on kursus 20 eurot odavam. Õpikut ei pea ostma, õpetaja annab koopiad. Esimesel tunnil on väike test, et näha, mis tase sul on.',
        [['Mis päevadel on hommikukursus?', 'esmaspäeviti, kolmapäeviti ja reedeti|esmaspäeval, kolmapäeval ja reedel'], ['Kui kaua kestab üks hommikukursuse tund?', 'kaks tundi|2 tundi'], ['Milline kursus on arvutis?', 'veebikursus'], ['Kui palju maksab veebikursus?', '120 eurot|sada kakskümmend eurot'], ['Kus on rääkimisklubi?', 'kohvikus Pann|Pannis|kohvikus'], ['Kui palju maksab hommikukursus, kui Olga registreerub 10. mail?', '170 eurot|sada seitsekümmend eurot'], ['Kellele tuleb registreerimiseks helistada?', 'Enele'], ['Miks on esimesel tunnil test?', 'et näha taset|et näha, mis tase on|taseme pärast']]), { task: 'R08' }),
      tag(B.listening('066_p_maret', 'Maret räägib tunniplaanist.', 'Maretil on kaks uudist. Kuula kaks korda ja kirjuta lünka 1–2 sõna või number.', [
        'Maret: Head õpilased, palun kuulake. Mul on kaks uudist tunniplaani kohta.',
        'Maret: Esimene uudis. Järgmisel nädalal ei ole meil teisipäeval tundi, sest ma olen Tartus koolitusel. Selle asemel on tund kolmapäeval, samal ajal, kell kuus.',
        'Tom: Kas ruum on sama?',
        'Maret: Ei ole. Kolmapäeviti on ruumis 12 saksa keele tund. Meie läheme ruumi 7, esimesele korrusele.',
        'Lucía: Kas kodutöö jääb samaks?',
        'Maret: Jah. Kodutöö on õpikus, lehekülg nelikümmend kaks, ülesanne viis. Kirjutage see vihikusse ja tooge kolmapäeval kaasa.',
        'Maret: Teine uudis. Viimane test on reedel, 21. mail. Test kestab üks tund. Pärast seda näitab iga õpilane oma õppekaarti. Sellest räägime teile hiljem.',
        'Olga: Mis testil on?',
        'Maret: Lugemine, kuulamine ja natuke kirjutamist. Rääkimise kontroll on eraldi, 28. mail. See on meie viimane tund.',
        'Dmitri: Kas see on raske?',
        'Maret: Ei ole, kui te kordate sõnu ja teete kodutööd. Ja kes tahab suvel edasi õppida, peab Enele kirjutama. Hinnad on teil paberil.',
        'Sofia: Kas õpikud jäävad meile?',
        'Maret: Jah, õpik jääb teile. Aga koopiad tooge palun tagasi, sest teised õpilased vajavad neid.',
      ], ['Järgmisel nädalal on tund [kolmapäeval].', 'Tund algab kell [kuus|6|18].', 'Kolmapäeval on nad ruumis [seitse|7].', 'Kodutöö on leheküljel [nelikümmend kaks|42].', 'Kodutöö tuleb kirjutada [vihikusse].', 'Viimane test kestab [üks tund|tund|ühe tunni].', 'Rääkimise kontroll on [28. mail|mai lõpus].', 'Koopiad tuleb tuua [tagasi].']), { task: 'L04' }),
      B.formtext('066_p_olga', 'Olga kursus.', 'Olga kirjutab oma õele. Kirjuta sulgudes olev sõna vormis, mida lause vajab.', 'Minu keelekursus', [
        'Tere, Irina! Ma käin nüüd eesti keele [kursusel] (kursus). Tunnid on [teisipäeviti] (teisipäev) ja [reedeti] (reede).',
        '',
        'Õhtul viin ma lapsed naabri juurde ja lähen kiiresti [tundi] (tund). Kell kaheksa tulen ma [tunnist] (tund) koju.',
        '',
        'Meie õpetaja on Maret. Ta annab iga nädal [kodutööd] (kodutöö). Kaks [korda] (kord) kuus teeme ka [testi] (test). Mulle meeldib kõige rohkem see, et ma ei karda enam rääkida.',
      ]),
      B.translation('066_p_tr', 'Vene keelest: minu kursus.', 'Kuidas Olga seda eesti keeles ütleb? Kirjuta laused vihikusse.', ['Я хожу на курс эстонского языка.', 'Уроки по вторникам и пятницам.', 'Я иду на урок после работы.', 'В группе семь учеников.', 'Домашнее задание есть каждую неделю.', 'Два раза в месяц у нас тест.', 'Я учу эстонский, потому что хочу говорить с соседями.', 'Мне больше всего нравится говорить.']),
      teach(tag(B.rolecards('066_p_cards', 'Eksaminurk: kursus ja klubi.', 'A küsib kursuse kohta, B vastab. Siis vahetage. Rääkige umbes kaheksa minutit.', 'Sina küsid eesti keele kursuse kohta. Märksõnad: Kus? Millal? Mitu korda nädalas? Hind? Õpetaja? Kodutöö?', 'Sina küsid rääkimisklubi kohta. Märksõnad: Kus? Millal? Kellele? Hind? Mida seal tehakse? Kuidas registreeruda?', ['Kus see kursus on?', 'Mis päevadel on tunnid?', 'Kui palju see maksab?', 'Kas seal on kodutöö?'], ['Tunnid on …-ti.', 'See on … korda nädalas.', 'See maksab …', 'Kodutööd ei ole.']), { task: 'S05', harno: 'S2' }),
        'Nagu Harno A2 rääkimise 2. osas: ideekaart märksõnadega, üks küsib, teine vastab, siis vahetage. Õpetaja on partner ja vastab kursuse kohta oma kaardi järgi. Aeg umbes 8 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      teach(tag(B.speaking('066_p_opinion', 'Mis aitab õppida?', 'Ütle kolmele inimesele, mis aitab sul kõige rohkem ja miks. Räägi iga kord kiiremini.', ['Mis on eesti keeles kõige raskem?', 'Mis aitab sul kõige rohkem?', 'Kas sulle meeldib õppida üksi või koos teistega? Miks?', 'Kas kodutöö on vajalik?'], [60, 120], ['Minu arvates on …', 'Kõige rohkem aitab …, sest …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane ütleb oma arvamuse õpetajale kolm korda, iga kord natuke kiiremini; õpetaja küsib ainult: „Miks?”'),
    ],
    transfer: [
      B.text('066_t_sit', 'Kes kuhu läheb?', 'Täna on keelekoolis palju juttu suvest. Ene saatis Maretile lühikese info: mida iga õpilane tahab. Vaata, mis kursus igaühele sobib. Siis helistad sina ise keelekooli ja räägid oma kursusest.'),
      tag(B.profiles('066_t_people', 'Neli õpilast ja suvi.', 'Loe, mida iga õpilane vajab. Vaata suvekursuste infot ja täida laused.', [
        ['Olga, 41', ['kaks väikest last', 'lapsed on hommikuti lasteaias', 'suvel on naaber õhtuti ära', 'tahab palju rääkida'], ['Olgale sobib [hommikukursus], sest ta on hommikuti [vaba].', 'Õhtul on ta kodus [lastega].']],
        ['Tom, 24', ['töötab kella viieni', 'raha on vähe', 'ei taha rohkem kodutööd', 'tahab inimestega rääkida'], ['Tomile sobib [rääkimisklubi], sest seal ei ole [kodutööd].', 'Üks kord maksab [viis|5] eurot.']],
        ['Lucía, 34', ['sõidab suvel tihti Hispaaniasse', 'arvuti on alati kaasas', 'laupäeva hommikul on vaba'], ['Lucíale sobib [veebikursus], sest seda saab teha [arvutis].', 'Tunnid on [laupäeviti].']],
        ['Dmitri, 30', ['töötab päeval', 'pärast kella kuut on vaba', 'tahab õppida kaks korda nädalas'], ['Dmitrile sobib [õhtukursus], sest tunnid on [õhtul|õhtuti].', 'Kursus lõpeb [15. juulil|juulis].']],
      ], '2'), { level: 3 }),
      teach(B.phoneCards('066_t_call', 'Kõne keelekooli.', 'A on õpilane ja helistab Enele. B on Ene ja annab infot. Siis vahetage.',
        'Sa tahad suvel eesti keelt õppida. Sa pole veel kursust valinud. Kõne on Keelekooli Sõna numbrile.',
        ['A (õpilane)', ['Ütle oma nimi ja mida sa tahad.', 'Küsi, mis kursused suvel on.', 'Küsi, mis päevadel on tunnid.', 'Küsi hinda.', 'Küsi, kuidas registreeruda.']],
        ['B (Ene)', ['Küsi, kas õpilane on hommikuti või õhtuti vaba.', 'Paku üks kursus.', 'Ütle päevad, aeg ja ruum.', 'Ütle hind.', 'Palu saata kiri kuni 28. maini.']], [90, 120]),
        'Üks-ühele: õpetaja on Ene ja räägib alguses natuke kiiresti. Õpilane küsib, kuni kõik on selge. Siis vahetage rollid.'),
      teach(tag(B.speaking('066_t_tell', 'Minu kursus kuue lausega.', 'Räägi õpetajale oma eesti keele kursusest vähemalt kuue lausega. Õpetaja küsib pärast kaks küsimust.', ['Kus ja millal on sinu tunnid?', 'Mida te tunnis teete?', 'Mis kodutöö teil on?', 'Mis sulle kursusel meeldib ja mis ei meeldi?', 'Miks sa eesti keelt õpid?'], [90, 120], ['Ma käin … kursusel.', 'Tunnid on …-ti, … korda nädalas.', 'Ma õpin eesti keelt, sest …']), { task: 'S02', level: 4, main: true }),
        'Üks-ühele: õpilane räägib vabalt, õpetaja ei sega. Siis küsib õpetaja kaks küsimust vormidega kursusel, tundi, esmaspäeviti. Hinda: kas kuus lauset on olemas ja kas „miks” on öeldud.'),
      B.examWriting('066_t_msg', 'Sõnum Igorile.', 'Sinu uus kolleeg Igor tahab ka eesti keelt õppida. Kirjuta talle oma kursusest 30–50 sõna.', 'teade', {
        situation: 'Igor küsib: „Kus sa eesti keelt õpid? Kas see on hea kursus?”',
        points: ['Kus sinu kursus on?', 'Mis päevadel ja mis kell on tunnid?', 'Mida te tunnis teete?', 'Miks see on hea kursus?'],
        words: [30, 50], opening: 'Tere, Igor!', closing: '',
      }),
      tag(B.speaking('066_t_record', 'Salvesta: miks ma õpin.', 'Salvesta kodus 45–60 sekundit: miks sa eesti keelt õpid ja kuidas sinu kursus aitab.', ['Millal sa eesti keelt õppima hakkasid?', 'Miks sa õpid?', 'Kus sa eesti keelt kasutad?', 'Mida sa veel õppida tahad?'], [45, 60], ['Ma õpin eesti keelt, sest …', 'Ma räägin eesti keeles …', 'Ma tahan veel …']), { task: 'S15' }),
      B.rubric('066_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Jutus on kuus lauset: koht, aeg, mida te teete ja miks sa õpid.', 'Vormid on õiged: kursusel, tundi, tunnist, esmaspäeviti.', 'Telefonikõnes said kõik küsimused vastuse.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('066_t_self', ['Ma loen kursuse infot ja leian aja, koha ja hinna.', 'Ma ütlen: kursusel, tundi, tunnist, esmaspäeviti.', 'Ma küsin telefonis kursuse kohta.', 'Ma räägin oma kursusest kuue lausega.'], 'Kursus on tutvustatud'),
    ],
  },

  'a2-067': {
    title: 'Ma ei saa aru',
    canDo: 'Ma loen õpetaja juhiseid ja kirjutan õpetajale 50–70-sõnalise kirja: millest ma aru ei saanud ja mis abi ma palun.',
    discover: [
      B.review('067_d_review', [['Mis päevadel on hommikukursus Keelekoolis Sõna?', 'a2-066'], ['Kuidas sa kassas viisakalt küsid, mis kell buss väljub?', 'a2-058'], 'Mida sa teed, kui sa tunnis midagi aru ei saa?']),
      B.text('067_d_hook', 'Lucía saladus', 'Lucía on tubli õpilane, aga tal on üks probleem. Kui Maret midagi küsib, ütleb Lucía alati: „Jah, jah, selge!” Tegelikult ta ei saanud aru. Kodus ei tea ta, mida teha. Teistel on sama mure, aga keegi ei räägi sellest. Reedel annab Maret kõigile ühe lehe.'),
      B.vocab('067_d_vocab', 'Tunni sõnad.', ['aru saama — понимать', 'kordama — повторять', 'tähendama — значить', 'näide — пример', 'aeglaselt — медленно', 'küsimus — вопрос', 'sõna — слово', 'lause — предложение', 'küsima — спрашивать', 'paluma — просить']),
      tag(B.reading('067_d_tips', 'Mareti leht.', 'Loe Mareti lehte. Mis pealkiri sobib osale? Vasta ka teistele küsimustele lühidalt.', 'Kui sa ei saa aru',
        'Esimene osa. Keelt õppides ei saa keegi kõigest aru. See on täiesti normaalne. Ka mina ei saanud itaalia keele tunnis esimesel kuul peaaegu midagi aru. Halb on ainult see, kui sa ütled „jah”, aga tegelikult ei tea, mida teine tahab. Siis tuleb pärast probleem.\n\nTeine osa. Ära karda küsida! Õpetaja on selleks siin. Ütle siis: „Vabandust, ma ei saanud aru”. Või ütle: „Palun korrake”. Kui õpetaja räägib liiga kiiresti, ütle: „Palun rääkige aeglasemalt”. Kui sa ei kuule, ütle: „Palun rääkige kõvemini”.\n\nKolmas osa. Kas sa ei tea üht sõna? Küsi siis: „Mida see sõna tähendab”. Või sa ei tea, kuidas midagi öelda? Küsi: „Kuidas see on eesti keeles”. Näita kätega või joonista. Võid küsida ka: „Kas te saate näite tuua”. Üks hea näide aitab rohkem kui pikk seletus.\n\nNeljas osa. Väljaspool kooli on sama. Poes, arsti juures ja tööl võid alati paluda: „Kas te saate seda veel kord öelda”. Enamasti inimesed aitavad hea meelega. Kui ka see ei aita, palu: „Palun kirjutage see üles”. Inglise või vene keelt ei ole vaja kohe kasutada. Proovi enne eesti keeles!',
        [['Mis pealkiri sobib esimesele osale: „See on normaalne” või „Näita kätega”?', 'See on normaalne'], ['Mis pealkiri sobib teisele osale: „Küsi õpetajalt” või „Poes ja tööl”?', 'Küsi õpetajalt'], ['Mis pealkiri sobib neljandale osale: „Väljaspool kooli” või „Üks sõna”?', 'Väljaspool kooli'], ['Mis keelt õpib Maret ise?', 'itaalia keelt|itaalia'], ['Mida ütled, kui õpetaja räägib liiga kiiresti?', 'Palun rääkige aeglasemalt|rääkige aeglasemalt'], ['Mida ütled, kui sa ei kuule?', 'Palun rääkige kõvemini|rääkige kõvemini'], ['Mis aitab rohkem kui pikk seletus?', 'üks hea näide|hea näide|näide'], ['Mida palud, kui inimene räägib ja sa ikka ei saa aru?', 'Palun kirjutage see üles|kirjutage see üles']]), { task: 'R09' }),
      B.notice('067_d_notice', 'Märka: sina ja teie', [
        'Sõbrale: **korda**! **räägi**! **kirjuta**! **näita**!',
        'Õpetajale või võõrale: **korrake**! **rääkige**! **kirjutage**! **näidake**!',
        'Viisakas küsimus: **Kas te saate** seda veel kord **öelda**?',
        '**Mida** see sõna **tähendab**? **Kuidas** see on eesti keeles?',
        'Täna: ma ei **saa** aru. Eile: ma ei **saanud** aru.',
        'Millest? Ma ei saa **sellest sõnast** aru.',
      ], 'full'),
      B.table('067_d_rule', 'Sõbrale ja õpetajale.', 'Mida Lucía ütleb Sofiale ja mida Maretile? Täida tabel.', 'Tegusõna, Sõbrale (sina), Õpetajale (teie)', [
        'kordama | [korda] | [korrake]', 'rääkima | [räägi] | [rääkige]', 'kirjutama | [kirjuta] | [kirjutage]', 'näitama | [näita] | [näidake]', 'ütlema | [ütle] | [öelge]', 'vaatama | [vaata] | [vaadake]', 'tulema | [tule] | [tulge]', 'lugema | [loe] | [lugege]',
      ], 'g_notice'),
      tag(B.listening('067_d_call', 'Lucía helistab Maretile.', 'Õhtul julgeb Lucía küsida. Kuula kaks korda, kirjuta lünka üks sõna või number.', [
        'Lucía: Tere, Maret! Siin Lucía. Vabandust, et ma helistan nii hilja.',
        'Maret: Tere, Lucía! Pole midagi. Mis juhtus?',
        'Lucía: Ma vaatan kodutööd ja ma ei saanud tunnis aru. Mida ma pean tegema?',
        'Maret: Aga sa ütlesid tunnis, et kõik on selge!',
        'Lucía: Jah, ma tean. Ma kartsin küsida. Mul oli häbi.',
        'Maret: Ära muretse. Kodutöö on üks kiri. Kirjuta sõbrale oma kursusest.',
        'Lucía: Vabandust, palun rääkige aeglasemalt. Mis sõna see oli? Kursusest?',
        'Maret: Jah, kursusest. Kirjuta, kus ja millal on tunnid ja mida te teete.',
        'Lucía: Kui pikk see peab olema?',
        'Maret: Vähemalt viiskümmend sõna. Mitte rohkem kui seitsekümmend.',
        'Lucía: Ja mida tähendab sõna „tähtaeg”? See on paberil.',
        'Maret: Tähtaeg on päev, mil töö peab valmis olema. Sinu kirja tähtaeg on reede.',
        'Lucía: Aa, nüüd saan aru! Aitäh! Kas ma võin teile kirjutada, kui ma jälle aru ei saa?',
        'Maret: Muidugi. Aga järgmine kord küsi kohe tunnis. Ka teised ei saa alati aru, aga nad ei julge küsida.',
      ], ['Lucía kartis tunnis [küsida].', 'Lucía tundis [häbi].', 'Kodutöö on üks [kiri].', 'Lucía kirjutab oma [kursusest].', 'Kirjas on vähemalt [viiskümmend|50] sõna.', 'Kirja tähtaeg on [reede|reedel].', 'Lucía palub Maretil rääkida [aeglasemalt].', 'Järgmine kord peab Lucía küsima kohe [tunnis].']), { task: 'L03' }),
      B.dialogue('067_d_chat', 'Sofia ja Lucía kirjutavad.', 'Pärast kõnet kirjutab Lucía Sofiale. Kirjuta lünka sobiv sõna.', 'Lucía', 'Sofia', [
        ['A', 'Tere! Ma helistasin Maretile. Lõpuks ma [küsisin]!'], ['B', 'Tubli! Ja mida ta ütles?'], ['A', 'Ta [selgitas] kõik aeglaselt ära. Ta ei olnud üldse pahane.'], ['B', 'Vaata! Ma ütlesin, et ära karda.'],
        ['A', 'Aga ma ei teadnud, mida sõna „tähtaeg” [tähendab].'], ['B', 'Ka mina ei teadnud. Maret tõi mulle ühe hea [näite].'], ['A', 'Järgmine kord ütlen kohe: „Palun [korrake]!”'], ['B', 'Ja kui ta räägib kiiresti?'],
        ['A', 'Siis ütlen: „Palun rääkige [aeglasemalt]!”'], ['B', 'Õige. Ja kui sa ühte [lauset] ei mõista?'], ['A', 'Siis palun, et ta kirjutab selle üles.'], ['B', 'Väga hea. Sa ei pea enam vaikima. Kohtumiseni tunnis!'],
      ], 'g_vocab'),
      teach(tag(B.speaking('067_d_432', 'Minu keelemure kolm korda.', 'Millal sa aru ei saanud? Räägi kolm korda: 2, 1,5 ja 1 minut.', ['Kus see oli?', 'Kes rääkis?', 'Millest sa aru ei saanud?', 'Mida sa ütlesid?', 'Kuidas see lõppes?'], [60, 120], ['Ma olin …', 'Ma ei saanud aru, mida …', 'Lõpuks ma küsisin …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama lugu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda.'),
      tag(B.writing('067_d_nonstop', 'Kaheksa minutit: minu küsimused.', 'Kirjuta 8 minutit järjest: mis on sulle raske ja mida sa küsid. Ära peatu.', [8, 10], ['küsin', 'aru', 'sõna', 'raske'], 2), { task: 'W06', fluency: true }),
    ],
    practice: [
      B.transformation('067_p_teie', 'Ütle õpetajale.', 'Lucía ütles need laused Sofiale. Nüüd räägib ta Maretiga. Kirjuta lause teie-vormis.', [
        ['Korda seda sõna palun veel kord!', 'Teie: …', 'Korrake seda sõna palun veel kord!'],
        ['Räägi palun natuke aeglasemalt!', 'Teie: …', 'Rääkige palun natuke aeglasemalt!'],
        ['Kirjuta see uus sõna tahvlile!', 'Teie: …', 'Kirjutage see uus sõna tahvlile!'],
        ['Näita mulle seda ülesannet õpikus!', 'Teie: …', 'Näidake mulle seda ülesannet õpikus!'],
        ['Ütle mulle veel üks näide!', 'Teie: …', 'Öelge mulle veel üks näide!'],
        ['Vaata palun minu kodutööd!', 'Teie: …', 'Vaadake palun minu kodutööd!'],
        ['Tule palun minu juurde!', 'Teie: …', 'Tulge palun minu juurde!'],
        ['Loe seda lauset veel kord!', 'Teie: …', 'Lugege seda lauset veel kord!'],
      ]),
      teach(tag(B.reading('067_p_maret', 'Eksaminurk: õpetaja on ka õpilane.', 'Keelekooli lehes on lugu Maretist. Loe ilma abita ja vasta igale küsimusele paari sõnaga.', 'Maret õpib itaalia keelt',
        'Õpetaja Maret õpetab eesti keelt juba viisteist aastat. Aga igal kolmapäeval on ta ise õpilane. Kaks aastat tagasi hakkas ta õppima itaalia keelt. Miks? Tema tütar elab Milanos ja on abielus itaallasega. Maret tahab tütre perega rääkida.\n\nEsimene tund oli väga raske. Õpetaja rääkis ainult itaalia keeles ja väga kiiresti. Maret ei saanud peaaegu midagi aru. Aga ta naeratas ja ütles itaalia keeles: „Jah, jah”. Kodus ta ei teadnud, mis kodutöö on. Ta pidi helistama teisele õpilasele. Siis sai ta aru, kuidas tema enda õpilased end tunnevad.\n\nNüüd on kõik teisiti. Maret küsib tunnis kohe, kui ta ei saa aru. Tal on väike vihik, kuhu ta kirjutab kõik uued sõnad. Igal õhtul kordab ta neid kümme minutit, tavaliselt bussis või enne magamaminekut.\n\nEelmisel suvel sõitis Maret Milanosse. Poes ja kohvikus rääkis ta ainult itaalia keeles. Ta tegi palju vigu, aga inimesed said aru. Tütre mees ütles talle: „Sa räägid juba väga hästi!” See rõõmustas teda väga. Maret ise teab, et see ei ole päris tõsi. Aga ta õpib edasi. Oma õpilastele ütleb ta nüüd: „Vigu ei pea kartma. Vead näitavad, et sa räägid.”',
        [['Kui kaua on Maret eesti keelt õpetanud?', 'viisteist aastat|15 aastat'], ['Mis päeval on Maret ise õpilane?', 'kolmapäeval|igal kolmapäeval'], ['Miks ta itaalia keelt õpib?', 'ta tahab tütre perega rääkida|tütre pärast|tütar elab Milanos'], ['Mida ütles Maret esimeses tunnis?', 'jah, jah|jah'], ['Kellele ta kodutöö pärast helistas?', 'teisele õpilasele'], ['Mida ta väikesesse vihikusse kirjutab?', 'uued sõnad|uusi sõnu|kõik uued sõnad'], ['Kui kaua ta igal õhtul sõnu kordab?', 'kümme minutit|10 minutit'], ['Mida vead Mareti arvates näitavad?', 'et sa räägid|et inimene räägib']]), { task: 'R02', harno: 'R4' }),
        'Nagu Harno A2 lugemise 4. osas: üks tekst ja küsimused. Eksamil on tekst lühem, umbes 150 sõna, ja igal küsimusel kolm valikut. Õpilane loeb ise, ilma abita; aeg umbes 10 minutit. Hinda nagu eksamil: üks punkt küsimuse eest.'),
      tag(B.examListen('067_p_clips', 'Mida õpetaja ütles?', 'Maret annab tunnis lühikesi juhiseid. Kuula kaks korda ja vali, mida õpilane peab tegema.', 'choice', [
        'Maret: Avage õpik leheküljelt viiskümmend kaheksa. Ülesannet üks me ei tee, see on liiga lihtne. Tehke ülesanne kaks. Teil on kümme minutit.',
        'Maret: Palun kuulake dialoogi kaks korda. Esimene kord ainult kuulake, ärge kirjutage midagi. Teisel korral kirjutage vihikusse kolm uut sõna.',
        'Maret: Täna tegime palju. Kodus lugege palun teksti lehekülg kuuskümmend. Küsimustele ei pea veel vastama. Küsimused teeme koos teisipäeval.',
        'Maret: Kes ei ole testi veel teinud? Dmitri ja Olga. Palun tulge pärast tundi minu juurde. Test ei ole pikk, ainult viisteist minutit.',
        'Maret: Võtke üks leht ja andke pakk edasi. Kirjutage üles oma nimi. Ärge veel alustage. Ma ütlen, millal võib alata.',
        'Maret: Tom, sa ei olnud reedel siin. Lucía annab sulle koopiad. Kodutöö on sama, mis teistel, aga sa võid selle tuua järgmisel nädalal.',
        'Maret: Kui te ei tea sõna, ärge vaadake kohe telefoni. Kõigepealt lugege lause lõpuni. Tihti saab siis juba aru. Kui ei saa, küsige minult.',
        'Maret: Kell on juba kaheksa. Palun pange toolid laua alla, sest hommikul on siin teine tund. Kes viimasena lahkub, paneb tule kustu.',
      ], [
        ['Mis ülesannet õpilased teevad?', 'ülesannet kaks', 'ülesannet üks', 'ülesannet kümme'], ['Mida õpilased teevad esimesel kuulamisel?', 'ainult kuulavad', 'kirjutavad sõnu', 'vastavad küsimustele'], ['Mida tuleb kodus teha?', 'lugeda teksti', 'vastata küsimustele', 'kirjutada kiri'], ['Millal teevad Dmitri ja Olga testi?', 'pärast tundi', 'enne tundi', 'teisipäeval'],
        ['Mida õpilane peab kõigepealt tegema?', 'kirjutama oma nime', 'alustama tööd', 'lehe tagasi andma'], ['Kellelt saab Tom koopiad?', 'Lucíalt', 'Maretilt', 'Dmitrilt'], ['Mida tuleb teha enne, kui küsid võõra sõna kohta?', 'lugeda lause lõpuni', 'vaadata telefoni', 'minna välja'], ['Kuhu tuleb toolid panna?', 'laua alla', 'akna alla', 'koridori'],
      ]), { task: 'L01' }),
      B.errorfix('067_p_fix', 'Paranda Dmitri laused.', 'Dmitri mõtleb vene keeles. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Ma ei saa aru seda uut sõna.', 'Ma ei saa sellest uuest sõnast aru.'], ['Kuidas öelda see lause eesti keeles?', 'Kuidas seda lauset eesti keeles öelda?|Kuidas öelda seda lauset eesti keeles?'], ['Õpetaja, palun korda seda veel kord!', 'Õpetaja, palun korrake seda veel kord!'], ['Ma ei saanud aru, mis sa ütlesid.', 'Ma ei saanud aru, mida sa ütlesid.'],
        ['Täna ma küsin õpetajat selle kohta.', 'Täna ma küsin õpetajalt selle kohta.'], ['Õpetaja aitab minule iga tunni järel.', 'Õpetaja aitab mind iga tunni järel.'], ['Palun rääkige rohkem aeglaselt minuga.', 'Palun rääkige minuga aeglasemalt.|Palun rääkige aeglasemalt minuga.'], ['Kas te saate selgitada mulle see reegel?', 'Kas te saate mulle seda reeglit selgitada?|Kas te saate selgitada mulle seda reeglit?'],
      ], 'full', 'g_vocab'),
      tag(B.writing('067_p_join', 'Kaks mõtet üheks.', 'Kirjuta kuus lauset õppimisest. Ühenda kaks mõtet sõnaga sest, aga, kui või et.', [6, 8], ['sest', 'aga', 'kui', 'et'], 3), { task: 'W09' }),
      teach(tag(B.rolecards('067_p_help', 'Tunni lõpus.', 'A on õpilane, B on õpetaja. A ei saanud kodutööst aru ja küsib.', 'Oled õpilane. Sa ei saanud kodutööst aru. Küsi: mis lehekülg, mis ülesanne, mis tähendab sõna „tähtaeg”. Palu näidet. Kui õpetaja räägib kiiresti, palu rääkida aeglasemalt.', 'Oled õpetaja. Kodutöö: lehekülg 58, ülesanne 3, tähtaeg on reede. Räägi alguses kiiresti. Selgita sõna „tähtaeg”. Anna üks näide.', ['Vabandust, ma ei saanud aru.', 'Palun korrake.', 'Mida tähendab …?', 'Kas te saate näite tuua?'], ['Kodutöö on …', 'Näiteks …', 'Kas nüüd on selge?']), { task: 'S10' }),
        'Üks-ühele: õpetaja on õpetaja ja räägib meelega kiiresti. Õpilane palub abi vähemalt nelja lausega. Teine kord vahetage rollid.'),
    ],
    transfer: [
      B.text('067_t_sit', 'Tom oli haige', 'Reedel Tom tundi ei tulnud, sest ta oli haige. Õhtul sai ta Maretilt kirja. Ta ei saanud kõigest aru. Lucía on nüüd julgem ja ütleb talle: „Ära vaiki! Kirjuta Maretile!” Loe kirja. Enne seletad sa ühe asja Tomile. Siis kirjutad sina Maretile.'),
      B.insertion('067_t_mail', 'Mareti kiri Tomile.', 'Loe Mareti kirja. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Kodutöö ja test', [
        'Tere, Tom!',
        '',
        'Loodan, et sa oled juba terve. [[Reedel tegime tunnis palju, nii et ma kirjutan sulle kodutööst.]] Kõigepealt õpik: lehekülg 58, ülesanded 3 ja 4. [[Mõlemad ülesanded on teie-vormi kohta.]] Kirjuta need vihikusse.',
        '',
        'Teiseks kirjuta kiri oma naabrile. Teema on „Palun aidake!”. [[Kirjas peab olema viiskümmend kuni seitsekümmend sõna.]] Tähtaeg on järgmine reede, 14. mai. Palun saada kiri mulle meiliga või too see tundi.',
        '',
        'Kolmandaks: 21. mail on viimane test. Testi teemad on tunniplaan, palved ja küsimused. [[Kui sa millestki aru ei saa, kirjuta mulle kohe.]] Ma vastan tavaliselt õhtul. Vead ei ole probleem, probleem on see, kui sa ei küsi.',
        '',
        'Lucía tegi sulle reedest koopiad ja toob need teisipäeval kaasa. Ta võib ka kõike seletada, sest ta sai sel nädalal kõigest väga hästi aru. Palun helista talle, kui sul on aega.',
        '',
        'Saa ruttu terveks! Maret',
      ], ['Kodutööd sel nädalal ei ole.']),
      teach(tag(B.rolecards('067_t_explain', 'Seleta Tomile.', 'A on Tom, B on Lucía ja seletab kirja oma sõnadega. Siis vahetage.', 'Oled Tom. Sa oled haige ja väsinud. Küsi: Mis lehekülg? Mis ülesanded? Mis on „tähtaeg”? Millal on test? Kas ma võin kirja meiliga saata?', 'Oled Lucía. Sul on Mareti kiri ees. Seleta Tomile: kodutöö, kiri naabrile ja test. Ütle kuupäevad. Ära loe kirja ette, räägi ise.', ['Mis see tähendab?', 'Palun korda!', 'Millal ma pean selle tooma?'], ['Maret kirjutab, et …', 'Sa pead …', 'Tähtaeg on …']), { task: 'S13' }),
        'Üks-ühele: õpetaja on Tom ja palub mitu korda: „Palun korda!” Õpilane on Lucía ja seletab oma sõnadega. Siis vahetage rollid.'),
      tag(B.examWriting('067_t_reply', 'Kiri Maretile.', 'Vasta Maretile 50–70 sõnaga ja teie-vormis. Kirjuta kõigist neljast punktist.', 'vastus', {
        situation: 'Sa oled Tom. Sa ei saanud kirjast kõigest aru: ülesanne 4 on liiga raske ja sõna „palved” ei ole selge. Sa oled järgmisel teisipäeval jälle tunnis.',
        points: ['Mille eest sa tänad?', 'Millest sa aru ei saanud?', 'Mida sa Maretilt palud?', 'Millal sa kodutöö tood?'],
        words: [50, 70], opening: 'Tere, Maret!', closing: 'Tervitades',
      }), { level: 4, main: true }),
      tag(B.writing('067_t_lucia', 'Sõnum Lucíale.', 'Sama asi teisele inimesele: kirjuta Lucíale lühike sõnum. Ütle, mida sa Maretile kirjutasid. Kirjuta sina-vormis.', [5, 6], ['kirjutasin', 'küsisin', 'aru', 'sina'], 2), { task: 'W12' }),
      tag(B.speaking('067_t_record', 'Salvesta: kuidas ma abi palun.', 'Salvesta kodus 45–60 sekundit: kus sul on abi vaja ja mida sa siis ütled.', ['Kus sa viimati eesti keeles abi palusid?', 'Mida sa ütlesid?', 'Kas teine sai aru?', 'Mida sa järgmisel korral ütled?'], [45, 60], ['Viimati ma …', 'Ma ütlesin: „Palun …”', 'Järgmisel korral …']), { task: 'S15' }),
      B.rubricW2('067_t_rubric'),
      B.selfcheck('067_t_self', ['Ma loen õpetaja juhiseid ja leian, mida ma pean tegema.', 'Ma ütlen: korrake, rääkige aeglasemalt, kirjutage üles.', 'Ma küsin: Mida see sõna tähendab? Kas te saate näite tuua?', 'Ma kirjutan õpetajale kirja, kui ma aru ei saanud.'], 'Küsimine ei ole enam raske'),
    ],
  },

  'a2-068': {
    title: 'Ma tahan õppida / hakkan õppima',
    canDo: 'Ma saan kuuldust aru, mida teine õppida tahab, ja räägin oma õppimise eesmärgist ja plaanist (tahan õppida, proovin lugeda, hakkan kordama).',
    discover: [
      B.review('068_d_review', [['Mida sa ütled õpetajale, kui ta räägib liiga kiiresti?', 'a2-067'], ['Mis pidi olema Mareti reisiplaanis?', 'a2-057'], 'Mida sa tahad sel suvel õppida?']),
      B.text('068_d_brief', 'Meie projekt: õppekaart', 'Keelekoolis Sõna on uus õpetaja Aune. Ta aitab õpilastel õppimist plaanida. Täna annab ta kõigile uue töö. Iga õpilane teeb oma õppekaardi: mis on tema eesmärk, mida ta hakkab tegema, mida ta proovib ja kes teda aitab. Reedel, 21. mail, pärast testi näitavad kõik oma kaarti teistele.'),
      tag(B.listening('068_d_aune', 'Aune selgitab tööd.', 'Aune ütleb, mis peab õppekaardil olema. Kuula kaks korda ja kirjuta lünka 1–2 sõna või number.', [
        'Aune: Tere, õpilased! Minu nimi on Aune. Ma olen siin uus, aga olen õpetanud juba kakskümmend aastat.',
        'Aune: Täna räägime sellest, kuidas eesti keelt õppida. Kursus lõpeb varsti. Mis siis saab? Kui sa suvel üldse ei õpi, unustad sa sügiseks palju.',
        'Aune: Seepärast teeb iga õpilane õppekaardi. See on üks leht. Kaardil on neli rida.',
        'Aune: Esimene rida on eesmärk. Mida sa tahad osata? Näiteks: ma tahan arsti juures rääkida. Või: ma tahan sooritada A2 eksami.',
        'Aune: Teine rida: mida sa hakkad tegema? Näiteks: ma hakkan iga päev raadiot kuulama. Kolmas rida: mida sa proovid? Midagi uut! Näiteks: ma proovin lugeda lasteraamatut.',
        'Aune: Neljas rida: kes sind aitab? Sõber, naaber või kolleeg. Üksi on raske.',
        'Aune: Kirjutage kaardile ainult kolm eesmärki, mitte kümme. Kümmet eesmärki ei täida keegi.',
        'Aune: Tehke kaart koos teise õpilasega. Reedel, pärast testi, räägib iga õpilane oma kaardist kolm minutit. Teised küsivad ja ütlevad, kelle kaart on kõige parem.',
        'Aune: Ma näitan teile ka kaht vana kaarti. Selle õpilase eesmärk oli: ma tahan palju õppida. Aga mis on „palju”? Seda ei saa kontrollida. Teise õpilase eesmärk oli: ma tahan juunis arstiga eesti keeles rääkida. See on hea, sest juuni lõpus ta teab, kas see õnnestus.',
        'Aune: Kas kõigest saite aru? Kui ei, siis küsige. Nii nagu Maret teile õpetas!',
      ], ['Aune on õpetanud [kakskümmend|20] aastat.', 'Kui sa suvel ei õpi, siis sa [unustad] palju.', 'Õppekaart on üks [leht].', 'Kaardil on [neli|4] rida.', 'Esimene rida on [eesmärk].', 'Kolmandal real on midagi [uut].', 'Kaardil on ainult [kolm|3] eesmärki.', 'Iga õpilane räägib oma kaardist [kolm|3] minutit.']), { task: 'L02' }),
      tag(B.vocab('068_d_vocab', 'Tunni sõnad.', ['eesmärk — цель', 'proovima — пробовать', 'hakkama — начинать', 'unustama — забывать', 'harjutama — упражняться', 'plaan — план', 'kuulama — слушать', 'sooritama — сдавать', 'raadio — радио', 'kaart — карта / карточка']), { topic: ['harjutama', 'sooritama'] }),
      B.notice('068_d_notice', 'Märka: tahan õppida, hakkan õppima', [
        'Ma **tahan õppida**. Ma **proovin lugeda**. (mida teha?)',
        'Ma **hakkan õppima**. Ma **pean lugema**. (mida tegema?)',
        '**tahan** — ma mõtlen, et see on hea. **proovin** — ma ei tea, kas see õnnestub.',
        '**hakkan** — see algab nüüd või varsti.',
        'Sõnaraamatus: **õppima**, **õppida**, ma **õpin**. **lugema**, **lugeda**, ma **loen**.',
      ], 'full'),
      tag(B.table('068_d_rule', 'Mida teha? Mida tegema?', 'Aune paneb tahvlile tabeli. Kirjuta iga tegusõna kaks vormi.', 'Tegusõna, Ma tahan …, Ma hakkan …', [
        'lugema | [lugeda] | [lugema]', 'kuulama | [kuulata] | [kuulama]', 'õppima | [õppida] | [õppima]', 'rääkima | [rääkida] | [rääkima]', 'kirjutama | [kirjutada] | [kirjutama]', 'kordama | [korrata] | [kordama]', 'tegema | [teha] | [tegema]', 'käima | [käia] | [käima]',
      ], 'g_notice'), { task: 'G05' }),
      tag(B.reading('068_d_card', 'Sofia õppekaart.', 'Loe Sofia õppekaarti. Kas nii on? Vasta jah või ei ja ütle, miks.', 'Sofia õppekaart',
        'Minu eesmärk. Järgmisel kevadel tahan ma sooritada A2 eksami. Ma tahan tööl eesti keeles helistada. Ma tahan Malle lugudest aru saada.\n\nMida ma hakkan tegema. Hakkan bussis raadiot kuulama, 15 minutit päevas. Hakkan igal õhtul viis uut sõna kordama. Hakkan igal pühapäeval Maretile kirju kirjutama. Ta lubas neid suvel ka lugeda.\n\nMida ma proovin. Proovin lugeda Mia lasteraamatut. Mia on kuus aastat vana ja see raamat on talle lihtne, aga mulle veel raske. Proovin Mallega ainult eesti keeles rääkida. Malle räägib palju ja kiiresti, nii et see ei ole lihtne. Proovin ka üks kord kuus eesti filmi vaadata.\n\nKes mind aitab. Malle aitab mind kodus. Vend Jaan aitab mind kohvikus. Anna kontrollib minu kirju, kui ta jõuab.',
        [['Kas Sofia tahab järgmisel kevadel eksamile minna?', 'jah'], ['Kas Sofia kuulab raadiot pool tundi päevas?', 'ei|ei, 15 minutit'], ['Kas Sofia kordab õhtuti viis uut sõna?', 'jah'], ['Kas Sofia kirjutab Maretile iga päev?', 'ei|ei, pühapäeval|ei, igal pühapäeval'], ['Kas Mia raamat on Sofiale lihtne?', 'ei|ei, veel raske'], ['Kas Malle räägib aeglaselt?', 'ei|ei, kiiresti'], ['Kas Jaan aitab Sofiat kodus?', 'ei|ei, kohvikus'], ['Kes kontrollib Sofia kirju?', 'Anna']]), { task: 'R06' }),
      B.match('068_d_pairs', 'Mis sobib kokku?', 'Sofia otsib kaardile sõnu. Ühenda sõna ja tegusõna, mida sellega koos öeldakse.', [
        ['raadiot', 'kuulama'], ['uusi sõnu', 'kordama'], ['A2 eksamit', 'sooritama'], ['kodutööd', 'tegema'], ['pikka kirja', 'kirjutama'], ['lasteraamatut', 'lugema'], ['õpetajalt nõu', 'küsima'], ['eesti filmi', 'vaatama'],
      ], 'full', 'g_vocab'),
      tag(B.examWriting('068_d_ask', 'Aune küsimustik.', 'Aune tahab teada, kuidas sa õpid. Vasta igale küsimusele täislausega.', 'kusimustik', {
        situation: 'Keelekooli küsimustik enne õppekaarti. Vastused aitavad sul plaani teha.',
        questions: ['Miks sa eesti keelt õpid?', 'Kus sa eesti keelt kõige rohkem kasutad?', 'Mis on sinu jaoks kõige raskem?', 'Mis on sinu jaoks kõige lihtsam?', 'Mitu minutit päevas sa õpid?', 'Mida sa kuulad või loed eesti keeles?', 'Kes sind eesti keeles aitab?', 'Mida sa tahad järgmise aasta lõpuks osata?'],
      }), { level: 3 }),
      teach(tag(B.speaking('068_d_twice', 'Minu eesmärk kaks korda.', 'Räägi oma eesmärgist kaks korda. Teine kord räägi kiiremini ja vaata vähem paberit.', ['Mis on sinu eesmärk?', 'Mida sa hakkad tegema?', 'Mida sa proovid?', 'Kes sind aitab?', 'Millal sa alustad?'], [60, 120], ['Ma tahan …-da.', 'Ma hakkan …-ma.', 'Ma proovin …-da.']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kaks korda; esimene kord 2 minutit märksõnadega, teine kord 1,5 minutit ilma paberita. Õpetaja ei paranda.'),
    ],
    practice: [
      B.formtext('068_p_olga', 'Olga õppekaart.', 'Olga kirjutab oma kaarti. Kirjuta sulgudes olev tegusõna da-vormis või ma-vormis.', 'Olga plaan', [
        'Minu eesmärk: Ma tahan lastele eesti keeles [lugeda] (lugema) ja lasteaia õpetajaga [rääkida] (rääkima).',
        '',
        'Suvel hakkan ma iga päev lastega eesti laule [kuulama] (kuulama) ja uusi sõnu [kordama] (kordama). Ma pean ka rohkem [harjutama] (harjutama).',
        '',
        'Ma proovin üks kord nädalas kirja [kirjutada] (kirjutama). Ma tahan ka naabriga eesti keeles [rääkida] (rääkima), aga ma unustan seda tihti [teha] (tegema).',
      ]),
      teach(tag(B.examListen('068_p_talk', 'Eksaminurk: kes mida teeb?', 'Sofia ja Tom räägivad teiste kaartidest. Kuula kaks korda ja ühenda inimene ja tegevus.', 'match', [
        'Sofia: Tere, Tom! Kas sa oled oma õppekaardi juba valmis teinud?',
        'Tom: Tere! Peaaegu. Täna vaatasin ma ka teiste kaarte. Aune pani need koridoris seinale.',
        'Sofia: Tõesti? Mida teised tahavad? Räägi! Mul on aega, tund algab alles kell kuus.',
        'Tom: Dmitri eesmärk on väga selge. Tema tahab järgmisel kevadel sooritada A2 eksami. Ta hakkab juba suvel vanu eksamiülesandeid lahendama.',
        'Sofia: Tubli poiss! Ja Lucía? Ta ei räägi sellest mulle midagi.',
        'Tom: Lucía hakkab koos naabriga õppima. Naabrinaine on pensionär ja õpib hispaania keelt. Esmaspäeviti räägivad nad tund aega eesti keeles ja neljapäeviti hispaania keeles.',
        'Sofia: See on väga hea mõte! Aga Olga? Tal on ju kaks last ja väga vähe aega.',
        'Tom: Olga proovib õhtuti lastele eesti raamatuid lugeda. Lapsed parandavad teda ja naeravad, aga nii on kõigil lõbus.',
        'Sofia: Ja mis on sinu kaardil? Sa ei ole mulle veel öelnud.',
        'Tom: Mina hakkan iga neljapäev kohvikus Jaaniga rääkima. Ma käin niikuinii rääkimisklubis. Aga Jaan ei tea seda veel!',
        'Sofia: Küll ta aitab, ta on minu vend. Mina hakkan bussis raadiot kuulama. Alguses ma ei saa kõigest aru, aga Aune ütles, et see ei ole oluline. Oluline on, et ma kuulan iga päev.',
        'Tom: Ja kodus? Kas Malle aitab sind?',
        'Sofia: Malle on rõõmus. Ta ütles, et räägib minuga nüüd ainult eesti keeles. Ka siis, kui ma väga palun!',
        'Tom: Aga kes meie kirju suvel loeb? Kursus on ju siis läbi.',
        'Sofia: Maret lubas. Ta kontrollib kord kuus meie kirju, ka suvel. Ja Ene saadab kõigile kodutööde lingi.',
        'Sofia: Kas sa tuled reedel pärast testi kohvikusse? Jaan teeb meile suppi.',
        'Tom: Tulen küll. Aga enne pean ma oma kaardi ümber kirjutama. Aune ütles, et kümme eesmärki on liiga palju.',
        'Sofia: Mul oli ka alguses seitse. Nüüd on ainult kolm ja kohe on lihtsam.',
        'Tom: Selge. Nüüd on mul küll kiire. Näeme tunnis!',
      ], [
        ['Aune', 'pani kaardid seinale.'], ['Dmitri', 'lahendab vanu eksamiülesandeid.'], ['Lucía', 'õpib koos naabriga.'], ['Olga', 'loeb lastele raamatuid.'],
        ['Tom', 'räägib kohvikus Jaaniga.'], ['Sofia', 'kuulab bussis raadiot.'], ['Malle', 'räägib ainult eesti keeles.'], ['Maret', 'kontrollib kord kuus kirju.'],
      ]), { task: 'L09', harno: 'L4' }),
        'Nagu Harno A2 kuulamise 4. osas: vestlus isiklikust elust (2–2,5 minutit), kuulab kaks korda, ühendamine. Eksamil on 6 väidet. Õpilane töötab ise; aeg umbes 8 minutit. Hinda nagu eksamil: üks punkt iga õige paari eest.'),
      B.cloze('068_p_cloze', 'Dmitri kiri Aunele.', 'Dmitri kirjutab Aunele oma plaanist. Vali igasse lünka üks variant.', 'Tere, Aune!', [
        'Tere, Aune! Aitäh, et te mind eile aitasite. Minu eesmärk on järgmisel kevadel {*sooritada|sooritama|sooritab} A2 eksam.',
        '',
        'Ma hakkan iga päev vanu ülesandeid {*lahendama|lahendada|lahendan}. Hommikul pean ma vara tööle {*minema|minna|lähen}, seepärast õpin ma õhtuti.',
        '',
        'Rääkimine on minu jaoks kõige raskem. Ma tahan tööl rohkem eesti keeles {*rääkida|rääkima|räägin}, aga kolleegid lähevad kohe vene keele peale üle. Ma proovin neile {*öelda|ütlema|ütlen}: „Palun räägime eesti keeles!”',
        '',
        'Kas te võite minu kaarti veel üks kord {*vaadata|vaatama|vaatan}? Ma unustasin sinna oma kolmanda eesmärgi {*kirjutada|kirjutama|kirjutan}. Nüüd hakkan seda {*tegema|teha|teen}.',
        '',
        'Tervitades, Dmitri',
      ], 'g_vocab'),
      tag(B.reading('068_p_signs', 'Keelekooli seinal.', 'Seinal on palju teateid. Loe neid. Mida õpilane peab tegema? Vasta lühidalt.', 'Teated koridoris',
        'Raamatukogu. Avatud esmaspäevast reedeni 14–18. Raamatu võid koju võtta kaheks nädalaks.\n\nÕpik on kadunud? Küsi Enelt, ruum 2. Uus õpik maksab 15 eurot.\n\nKohvimasin töötab ainult kaardiga. Tass tuleb ise pesta!\n\nRuum 12 on 19. mail suletud, sest seal värvitakse seinu. Tund on ruumis 7.\n\nTest 21. mail algab täpselt kell 18. Hiljaks jäänud õpilased ei saa enam sisse. Telefon peab olema väljas.\n\nÕppekaardid: pange kaart koridori seinale 20. maiks. Kirjutage kaardile oma nimi.\n\nTasuta rääkimistund uutele õpilastele: iga kolmapäev kell 17. Registreeruda ei ole vaja.\n\nRattad jätke palun maja taha, mitte ukse ette.',
        [['Kui kauaks saab raamatu koju võtta?', 'kaheks nädalaks|kaks nädalat'], ['Kui palju maksab uus õpik?', '15 eurot|viisteist eurot'], ['Kuidas saab masinast kohvi eest maksta?', 'kaardiga'], ['Miks on ruum 12 suletud?', 'seal värvitakse seinu|värvitakse'], ['Mis kell peab testile tulema?', 'kell 18|kella kuueks|kuueks'], ['Mis peab olema väljas?', 'telefon'], ['Mis peab kaardil olema?', 'nimi|oma nimi'], ['Kuhu tuleb ratas jätta?', 'maja taha']]), { task: 'R07', level: 2 }),
      B.errorfix('068_p_fix', 'Paranda Tomi kaart.', 'Tom kirjutas oma õppekaardi kiiresti. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Suvel tahan ma kuulama raadiot.', 'Suvel tahan ma kuulata raadiot.|Suvel tahan ma raadiot kuulata.'], ['Ma hakkan õppida sõnu igal õhtul.', 'Ma hakkan õppima sõnu igal õhtul.|Ma hakkan igal õhtul sõnu õppima.'], ['Ma proovin lugema lasteraamatut.', 'Ma proovin lugeda lasteraamatut.|Ma proovin lasteraamatut lugeda.'], ['Ma pean kordada neid sõnu tihti.', 'Ma pean kordama neid sõnu tihti.|Ma pean neid sõnu tihti kordama.'],
        ['Järgmisel kevadel tahan ma minna eksam.', 'Järgmisel kevadel tahan ma minna eksamile.'], ['Tom unustas tegema oma kodutöö.', 'Tom unustas teha oma kodutöö.|Tom unustas oma kodutöö teha.'], ['Minu eesmärk on sooritan A2 eksami.', 'Minu eesmärk on sooritada A2 eksam.|Minu eesmärk on A2 eksam sooritada.'], ['Ma tahan õppida eesti keel paremini.', 'Ma tahan õppida eesti keelt paremini.|Ma tahan eesti keelt paremini õppida.'],
      ]),
      B.wordorder('068_p_order', 'Pane lause kokku.', 'Aune lõikas laused paberilt tükkideks. Pane iga lause sõnad õigesse järjekorda.', ['Sofia hakkab bussis raadiot kuulama.', 'Dmitri tahab kevadel eksami sooritada.', 'Olga proovib lastele raamatuid lugeda.', 'Mida sa suvel õppima hakkad?', 'Kas sa tahad minuga koos õppida?', 'Lucía hakkab naabriga eesti keeles rääkima.', 'Ma unustan uusi sõnu väga kiiresti.', 'Õhtuti pean ma kodutööd tegema.']),
      teach(tag(B.rolecards('068_p_new', 'Uus õpilane koridoris.', 'A on uus õpilane, B on vana. Tutvuge ja küsige, mida teine õppida tahab.', 'Oled uus õpilane. Ütle oma nimi ja kust sa tuled. Küsi, mis on selle kooli õppekaart ja mida B tahab õppida.', 'Oled vana õpilane. Ütle oma nimi ja kus sa töötad. Seleta õppekaarti. Küsi, mis on A eesmärk ja mida ta hakkab tegema.', ['Minu nimi on …', 'Mis see kaart on?', 'Mida sa tahad õppida?'], ['Ma olen siin juba …', 'Kaardil on eesmärk ja …', 'Mida sa hakkad tegema?']), { task: 'S01', fluency: true }),
        'Üks-ühele: õpetaja on vana õpilane, õpilane alustab vestlust. Teine kord kiiremini ja õpilane on vana õpilane.'),
    ],
    transfer: [
      B.text('068_t_sit', 'Kaart peab valmis saama', 'Vaata pilti: Sofia ja Aune teevad keelekoolis plaani. Neljapäeva õhtul saadab Tom Sofiale häälsõnumi: tema kaart ei ole hea ja ta tahab nõu. Kuula, mis Tomil viga on. Siis teete sina ja õpetaja oma kaardid valmis ja valite, kelle kaart on kõige parem.'),
      tag(B.listening('068_t_voice', 'Tomi häälsõnum.', 'Tom räägib oma kaardist. Kuula kaks korda. Mis Tomi plaanis ei tööta? Kirjuta lünka.', [
        'Tom: Tere, Sofia! Siin Tom. Ma vaatasin täna veel kord oma õppekaarti ja see ei ole hea.',
        'Tom: Ma kirjutasin kümme eesmärki. Aune ütles, et see on liiga palju, sest kümmet eesmärki ei täida keegi. Seepärast jätan ma alles ainult kolm.',
        'Tom: Ma kirjutasin ka, et hakkan iga hommik kell kuus sõnu kordama. Aga ma magan kella seitsmeni. See ei ole aus. Parem kordan ma bussis, sest bussisõit kestab kakskümmend minutit.',
        'Tom: Siis ma tahtsin iga päev raamatut lugeda. Aga mul ei ole eesti raamatut ja raamatukogu on suvel kinni. Nii et ma võtan raamatu juba enne suve koju.',
        'Tom: Ja kes mind aitab? Ma kirjutasin „Jaan”, aga Jaan on suvel väga hõivatud, sest kohvikus on palju tööd. Mul on naaber Arvo, tema räägib ainult eesti keelt. Ma küsin temalt.',
        'Tom: Palun helista mulle täna õhtul. Ma tahan teada, kas sinu arvates on nüüd hea. Reedel peame ju kaarti näitama ja see on juba homme.',
      ], ['Tom jätab kaardile ainult [kolm|3] eesmärki.', 'Hommikul ei saa Tom sõnu korrata, sest ta [magab].', 'Sõnu saab ta korrata [bussis].', 'Bussisõit kestab [kakskümmend|20] minutit.', 'Raamatu peab ta võtma enne [suve].', 'Jaan ei saa aidata, sest kohvikus on palju [tööd].', 'Tom küsib abi naabrilt, kelle nimi on [Arvo].', 'Kaarti tuleb näidata [reedel|homme].']), { task: 'L06', level: 3 }),
      teach(tag(B.ideaCard('068_t_plan', 'Meie õppekaardid.', 'Tehke kumbki oma õppekaart. Rääkige, mis on teie eesmärk ja mida te hakkate tegema. Leppige kokku, kuidas teineteist aidata.',
        'Kursus lõpeb 28. mail. Suvel on kaks kuud aega. Igaühel on päevas ainult 20 minutit. Üks tahab eksamile minna, teine tööl paremini rääkida.',
        ['raadio bussis', 'uued sõnad õhtul', 'rääkimisklubi', 'kirjad õpetajale', 'eesti film nädalavahetusel', 'naaber või kolleeg'], 'Mis on teie eesmärgid, mida te hakkate tegema ja kuidas te teineteist aitate?', [90, 120]), { task: 'S03', level: 4, main: true }),
        'Üks-ühele: õpetaja teeb oma kaardi õpilase kõrval ja tahab tööl paremini rääkida. Õpilane küsib, selgitab ja leiab kokkuleppe. Lõpus ütleb õpilane mõlema plaani.'),
      teach(tag(B.ideaCard('068_t_rank', 'Kelle kaart on parim?', 'Kuulake kolme õppekaarti. Pange need järjekorda: kõige parem, teine ja kolmas.',
        'Kolm õpilast räägivad oma kaardist. Hinnake: kas eesmärk on selge? Kas plaan on päris elus võimalik? Kas keegi aitab?',
        ['eesmärk', 'mida ta hakkab tegema', 'mida ta proovib', 'kes aitab', 'kui palju aega'], 'Mis kaart on kõige parem ja miks?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja räägib kolm lühikest kaarti (üks kümne eesmärgiga). Õpilane järjestab ja põhjendab.'),
      B.examWriting('068_t_invite', 'Kutse Jaanile.', 'Reedel näitavad õpilased oma kaarte. Kutsu Jaan sinna ja kirjuta talle 30–50 sõna.', 'kutse', {
        situation: 'Kaartide tutvustus on 21. mail kell 19 Keelekoolis Sõna. Jaan on sinu õppekaardil abiline.',
        points: ['Mis üritus see on?', 'Millal ja kus see on?', 'Miks sa teda kutsud?', 'Mida sa temalt palud?'],
        words: [30, 50], opening: 'Tere, Jaan!', closing: '',
      }),
      tag(B.speaking('068_t_record', 'Salvesta: pilt ja minu plaan.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: kirjelda pilti ja räägi oma õppeplaanist.', ['Kes on pildil ja kus nad on?', 'Mida Sofia teeb?', 'Mis asjad on laual?', 'Mis on sinu eesmärk?', 'Mida sina hakkad tegema?'], [45, 60], ['Pildil on …', 'Sofia tahab …', 'Ma hakkan …']), { task: 'S06' }),
      B.rubricSpeaking('068_t_rubric'),
      B.selfcheck('068_t_self', ['Ma saan kuuldust aru, mida teine õppida tahab.', 'Ma ütlen: tahan õppida, proovin lugeda.', 'Ma ütlen: hakkan õppima, pean lugema.', 'Ma räägin oma õppekaardist ja lepin teisega kokku, kuidas aidata.'], 'Õppekaart on valmis'),
    ],
  },

  'a2-069': {
    title: 'Minu keeleõppe plaan',
    canDo: 'Ma saan kuuldust aru, kuidas teine õpib, ja kirjutan oma kahe nädala õppeplaani 60–80 sõnaga ja vähemalt viie ajasõnaga (iga päev, kaks korda nädalas …).',
    discover: [
      B.review('069_d_review', [['Mis on sinu õppekaardil esimesel real?', 'a2-068'], ['Mida sa võtad metsa kaasa, kui väljas on külm?', 'a2-051'], 'Kui tihti sa eesti keeles midagi loed?']),
      B.text('069_d_hook', 'Eesmärk ei ole veel plaan', 'Õppekaardid on seinal. Aune ütleb: „Eesmärk on hea, aga eesmärk ei ole veel plaan. Mis päeval? Mis kell? Kui kaua?” Kursus lõpeb 28. mail ja nüüd kirjutab iga õpilane oma plaani esimeseks kaheks nädalaks: 31. maist 13. juunini. Õhtul räägib Maret raadios, kuidas üksi õppida.'),
      tag(B.examListen('069_d_radio', 'Raadio: Maret ja Ülle.', 'Kuidas õppida ilma kursuseta? Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere! Täna on stuudios keeleõpetaja Maret. Maret, kursus saab läbi ja suvi tuleb. Mida õpilane peab tegema?',
        'Maret: Tere! Kõige tähtsam on õppida natuke, aga iga päev. Kümme minutit iga päev on palju parem kui kaks tundi kord nädalas.',
        'Ülle: Kuidas seda meelde jätta? Mina unustan kõik ära.',
        'Maret: Pane õppimine kindla asja juurde. Näiteks hommikul kohvi kõrvale või bussi. Siis ei pea sa selle peale mõtlema.',
        'Ülle: Ja mida täpselt teha?',
        'Maret: Tee igal nädalal natuke kõike. Kuula raadiot. Loe kaks korda nädalas lühikest teksti. Kirjuta üks kord nädalas kiri. Ja räägi eesti keeles nii palju, kui saad.',
        'Ülle: Aga kui ei ole kellegagi rääkida?',
        'Maret: Siis räägi iseendaga! Ma ei tee nalja. Salvesta oma juttu telefoniga ja kuula seda järgmisel päeval.',
        'Ülle: Kas sõnu tuleb ka õppida?',
        'Maret: Muidugi, aga mitte sada korraga. Viis uut sõna päevas on piisav. Ja vaata neid üle pühapäeviti.',
        'Ülle: Kuidas teada, kas plaan töötab?',
        'Maret: Kontrolli end kord nädalas. Pane kalendrisse märk iga päeva kohta, kui sa õppisid. Kui märke on vähe, tee plaan väiksemaks. Liiga suur plaan ei tööta kunagi.',
        'Ülle: Mis on kõige suurem viga, mida õpilased teevad?',
        'Maret: Nad ootavad, kuni nad oskavad hästi. Alles siis tahavad nad rääkida. Aga nii ei saa keegi rääkima. Mina õpin ise itaalia keelt ja tean seda väga hästi. Alguses tegin igas lauses vea. Inimesed said ikka aru ja olid rõõmsad.',
        'Ülle: Ja kui ei ole üldse aega?',
        'Maret: Aega on alati viis minutit. Bussis, järjekorras, pesu pestes. Pane telefoni eesti raadio ja kuula. Sa ei pea kõigest aru saama.',
        'Ülle: Aitäh, Maret!',
      ], [
        ['Maret ütleb, et kümme minutit iga päev on parem kui kaks tundi kord nädalas.', true], ['Ülle ei unusta kunagi midagi ära.', false], ['Õppimise võib panna kindla asja juurde, näiteks hommikukohvi juurde.', true], ['Maret soovitab lugeda iga päev pikka raamatut.', false],
        ['Maret soovitab kirjutada üks kord nädalas kirja.', true], ['Kui rääkida ei ole kellegagi, tuleb rääkimine ära jätta.', false], ['Maret soovitab õppida päevas viis uut sõna.', true], ['Kui plaan ei tööta, tuleb teha see suuremaks.', false],
      ]), { task: 'L05' }),
      B.notice('069_d_notice', 'Märka: kui tihti?', [
        '**iga päev**, **igal hommikul**, **igal õhtul**',
        '**kaks korda nädalas**, **kord nädalas**, **kord kuus**',
        '**esmaspäeviti**, **pühapäeviti**, **hommikuti**',
        'Mida teha? Ma **tahan õppida**. · Mida tegema? Ma **pean** / **hakkan õppima**.',
        'Kõigepealt aeg, siis tegusõna: **Igal õhtul kordan** ma sõnu. **Kord nädalas kirjutan** ma kirja.',
      ], 'full'),
      tag(B.bankText('069_d_model', 'Olga plaan.', 'See on Olga plaan. Pane igasse lünka õige ajasõna. Kaks sõna jääb üle.', 'Minu plaan: 31. mai – 13. juuni', [
        'Minu eesmärk: ma tahan lasteaia õpetajaga eesti keeles rääkida. Mul on kaks väikest last ja vähe aega, seepärast on minu plaan väike. Ma tean, et suur plaan ei tööta.',
        '',
        '[[Igal õhtul]] loen ma lastele kümme minutit eesti raamatut. [[Igal hommikul]] kuulan ma köögis raadiot, kui ma putru teen.',
        '',
        '[[Kaks korda nädalas]], teisipäeval ja neljapäeval, kordan ma pärast tööd uusi sõnu. [[Kord nädalas]] kirjutan ma Maretile kirja. [[Laupäeviti]] käin ma lastega pargis ja räägin seal teiste emadega.',
        '',
        '[[Pühapäeviti]] kontrollin ma, mida ma tegin. Kui ma midagi ei teinud, siis ma ei pahanda, aga järgmisel nädalal proovin uuesti.',
      ], ['Kord aastas', 'Eelmisel aastal']), { task: 'R04' }),
      B.categorize('069_d_sort', 'Mida ma teen?', 'Sofia teeb nimekirja. Mis sobib millise tegusõnaga? Pane iga asi õigesse rühma.', [
        ['Ma kuulan', ['raadiot', 'laule', 'õpetajat', 'uudiseid']],
        ['Ma loen', ['ajalehte', 'lasteraamatut', 'silte', 'õpikut']],
        ['Ma kirjutan', ['kirja', 'sõnumit', 'nimekirja', 'plaani']],
        ['Ma räägin', ['naabriga', 'kolleegiga', 'müüjaga', 'õpetajaga']],
      ], 'full', 'g_vocab'),
      B.vocab('069_d_vocab', 'Tunni sõnad.', ['kontrollima — проверять', 'nädal — неделя', 'minut — минута', 'ajaleht — газета', 'kalender — календарь', 'iga — каждый', 'kord — раз', 'uudis — новость', 'laul — песня', 'pere — семья']),
      tag(B.reading('069_d_fast', 'Kiiresti lugemine: kolm plaani.', 'Loe kolm plaani nelja minutiga läbi. Vasta igale küsimusele 1–3 sõnaga.', 'Kolm plaani',
        'Dmitri tõuseb iga päev kell kuus. Enne tööd lahendab ta ühe vana eksamiülesande. Bussis kuulab ta uudiseid. Kolmapäeviti teeb ta veebis harjutusi ja neljapäeviti käib ta rääkimisklubis. Reedeti vaatab ta eesti filmi, tavaliselt koos kolleegiga. Pühapäeval ta puhkab, sest ta ütleb, et ka pea vajab puhkust. Tema töökaaslased ei räägi temaga eesti keeles, aga Dmitri ei anna alla.\n\nLucía õpib ainult hommikuti, sest õhtul on ta väsinud. Iga hommik loeb ta kohvi kõrvale ajalehest ühe uudise. Esmaspäeviti räägib ta naabriga tund aega eesti keeles. Kaks korda nädalas teeb ta veebis harjutusi. Laupäeviti kirjutab ta emale kirja eesti keeles, kuigi ema sellest aru ei saa! Ema saadab vastuseks ainult südame ja küsib, kas ta sööb piisavalt.\n\nTomi plaan on kõige lühem, sest tal on palju tööd. Iga päev kordab ta bussis kümme sõna. Kui buss on täis, siis kuulab ta neid telefonist. Neljapäeviti on ta rääkimisklubis. Kord nädalas salvestab ta oma jutu ja saadab selle Maretile. Kord kuus loeb ta ühe lasteraamatu.',
        [['Mis kell Dmitri tõuseb?', 'kell kuus|kuus'], ['Mida Dmitri bussis kuulab?', 'uudiseid'], ['Miks Dmitri pühapäeval puhkab?', 'pea vajab puhkust|pea vajab'], ['Millal Lucía õpib?', 'hommikuti'], ['Kellega räägib Lucía esmaspäeviti?', 'naabriga'], ['Kellele Lucía laupäeviti kirjutab?', 'emale'], ['Kus Tom sõnu kordab?', 'bussis'], ['Mida Tom kord kuus loeb?', 'lasteraamatut|ühe lasteraamatu']]), { task: 'R15', fluency: true }),
      teach(tag(B.speaking('069_d_tell', 'Minu õppimise nädal.', 'Räägi kaks korda, kuidas sa eelmisel nädalal õppisid. Teine kord räägi kiiremini.', ['Mis päeval sa õppisid?', 'Mida sa kuulasid või lugesid?', 'Kellega sa eesti keeles rääkisid?', 'Mis oli kõige toredam?', 'Mis jäi tegemata?'], [60, 120], ['Esmaspäeval ma …', 'Ma rääkisin …-ga.', 'Tegemata jäi …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda; esimene kord 2 minutit, teine kord 1,5 minutit. Õpetaja ei paranda.'),
    ],
    practice: [
      B.choice('069_p_form', 'Õppida või õppima?', 'Õpilased räägivad oma plaanidest. Vali igasse lausesse õige vorm.', [
        ['Lucía tahab hommikuti ajalehte ___.', 'lugeda', 'lugema', 'loeb'], ['Dmitri peab enne tööd eksamiülesandeid ___.', 'lahendama', 'lahendada', 'lahendab'], ['Olga hakkab pärast tööd uusi sõnu ___.', 'kordama', 'korrata', 'kordab'], ['Tom proovib kord kuus raamatut ___.', 'lugeda', 'lugema', 'luges'],
        ['Mitu korda ___ sa eesti keeles kirjutad?', 'nädalas', 'nädala', 'nädalat'], ['___ kordan ma alati uusi sõnu.', 'Igal õhtul', 'Iga õhtu ajal', 'Igas õhtus'], ['Kas sa käid rääkimisklubis ___?', 'neljapäeviti', 'neljapäevast', 'neljapäevani'], ['Kord nädalas ___ ma Maretile kirja.', 'kirjutan', 'kirjutama', 'kirjutada'],
      ], 'full', 'g_notice'),
      tag(B.listening('069_p_numbers', 'Ene loeb numbreid.', 'Ene ütleb telefonis, kui palju õpilased õppisid. Kuula kaks korda ja kirjuta number.', [
        'Ene: Tere, Maret! Siin Ene. Ma vaatasin, kui palju õpilased eelmisel kuul õppisid. Sa küsisid neid numbreid.',
        'Ene: Dmitri oli kuu aega väga tubli. Ta tegi veebis kakskümmend kaks ülesannet ja käis kuus korda rääkimisklubis.',
        'Ene: Sofia kuulas raadiot viisteist minutit päevas ja saatis sulle neli kirja.',
        'Ene: Lucía tegi üksteist ülesannet. Ta käis ainult kaks korda klubis, sest ta oli kaks nädalat Hispaanias.',
        'Ene: Olga ei teinud veebis midagi, aga luges lastele kaheksa raamatut. Tom kordas bussis umbes kolmsada sõna!',
        'Ene: Klubis oli kokku kolmkümmend viis inimest. Kohvi läks sada tassi. Jaan oli väga rõõmus.',
      ], ['Dmitri tegi [kakskümmend kaks|22] ülesannet.', 'Dmitri käis klubis [kuus|6] korda.', 'Sofia kuulas raadiot [viisteist|15] minutit päevas.', 'Sofia saatis [neli|4] kirja.', 'Lucía tegi [üksteist|11] ülesannet.', 'Olga luges [kaheksa|8] raamatut.', 'Tom kordas umbes [kolmsada|300] sõna.', 'Klubis oli [kolmkümmend viis|35] inimest.']), { task: 'L10' }),
      B.adsmatch('069_p_ads', 'Mis sobib sulle?', 'Sofia otsib suveks abi. Mis kuulutus sobib? Kirjuta täht A, B või C.', [
        ['Raadio Keeletund', 'Iga tööpäev kell 7.45 on Raadios Linnahääl 15 minutit lihtsat eesti keelt. Kuula uudiseid aeglaselt ja selgelt. Sõnade nimekirja saad kodulehelt tasuta. Saadet saab kuulata ka hiljem telefonis. Sobib hästi bussisõiduks. Laupäeval ja pühapäeval saadet ei ole.'],
        ['Õpisõber', 'Kas tahad rääkida, aga ei ole kellega? Õpisõber leiab sulle eesti keelt rääkiva inimese sinu linnaosast. Kohtute kord nädalas kohvikus ja räägite üks tund. See on tasuta, aga kohvi eest maksad ise. Palun tule vähemalt neli korda. Registreeri end kuni 31. maini.'],
        ['Veebiharjutused 10+', 'Kümme minutit päevas telefonis! Iga päev uus väike harjutus: sõnad, vormid ja kuulamine. Õpetaja kontrollib sinu vastuseid kord nädalas. Hind on 8 eurot kuus, esimene nädal on tasuta. Internet on vajalik. Kui sa ei õpi kolm päeva, saad sõnumi.'],
      ], [
        ['Siit saab uudiseid kuulata iga tööpäeva hommikul.', 'A'], ['Siin räägid sa päris inimesega näost näkku.', 'B'], ['See maksab iga kuu natuke raha.', 'C'], ['Õpetaja vaatab sinu tööd üle.', 'C'],
        ['Sõnade nimekirja eest ei pea maksma.', 'A'], ['Kohvi eest tuleb ise maksta.', 'B'], ['See meenutab sulle sõnumiga, et sa ei ole õppinud.', 'C'], ['Enne tuleb mai lõpuks registreeruda.', 'B'],
      ]),
      tag(B.gaps('069_p_gaps', 'Tomi nädal.', 'Tom kirjutas oma nädala kohta. Pane igasse lünka üks sõna. Kaks sõna jääb üle.', [
        'Iga päev kordan ma bussis [kümme] uut sõna.', 'Bussisõit kestab [kakskümmend] minutit, sellest piisab.', 'Kord [nädalas] saadan ma Maretile oma salvestuse.', 'Neljapäeviti [käin] ma Pannis rääkimisklubis.',
        'Kord [kuus] loen ma läbi ühe lasteraamatu.', 'Pühapäeviti [kontrollin] ma oma kalendrit.', 'Kõigepealt ma [alustan] väikesest plaanist.', 'Alguses ma [unustan] mõne päeva ära.',
      ], ['kümme', 'kakskümmend', 'nädalas', 'käin', 'kuus', 'kontrollin', 'alustan', 'unustan', 'aastas', 'magan'], 'full', 'g_notice'), { task: 'G08' }),
      B.dictation('069_p_dict', 'Sofia plaan dikteerides.', 'Sofia loeb oma plaani telefonis ette. Kuula ja kirjuta iga lause üles.', ['Iga päev kuulan ma bussis raadiot.', 'Igal õhtul kordan ma viis uut sõna.', 'Kaks korda nädalas teen ma veebis harjutusi.', 'Pühapäeviti kirjutan ma Maretile kirja.', 'Kord nädalas räägin ma Mallega ainult eesti keeles.', 'Laupäeviti loen ma Mia lasteraamatut.', 'Pühapäeva õhtul vaatan ma oma kalendrit.', 'Ma tahan järgmisel kevadel eksami sooritada.'], 8),
      B.crossword('069_p_cross', 'Plaani sõnad.', 'Loe vihjet ja kirjuta sõna, mida õppeplaanis vaja läheb.', [
        ['Seda on nädalas seitse', 'päev'], ['Sellesse paned märgi, kui õppisid', 'kalender'], ['Selles on 60 sekundit', 'minut'], ['Seda loed hommikul kohvi kõrvale', 'ajaleht'],
        ['Sellest saad kuulata uudiseid', 'raadio'], ['Seda õpetaja annab koju', 'kodutöö'], ['Selle tahad lõpuks kätte saada', 'eesmärk'], ['Seda laulad või kuulad', 'laul'],
      ], 'full'),
      teach(tag(B.examWriting('069_p_card', 'Eksaminurk: Aune visiitkaart.', 'Sinu sõber otsib eesti keele õpetajat. Kirjuta kaardi järgi talle 40–60 sõna.', 'teade', {
        situation: 'Visiitkaart: Aune Kuusk · eesti keele õpetaja · Keelekool Sõna · ruum 5 · E–N 12–18 · tel 5533 2211',
        points: ['Kes on Aune Kuusk ja mida ta teeb?', 'Kus ta töötab?', 'Millal teda leida saab?', 'Kuidas temaga ühendust saab?'],
        words: [40, 60], opening: 'Tere!', closing: 'Sinu sõber',
      }), { task: 'W07', harno: 'W1', level: 3 }),
        'Nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli punkti. Eksamil on vähemalt 25 sõna; siin on tekst pikem. Õpilane kirjutab ise, aeg umbes 8 minutit. Hinda nagu eksamil: 8 punkti.'),
      teach(tag(B.ideaCard('069_p_two', 'Õpime kahekesi?', 'A ja B tahavad koos õppida. Leppige kokku, mida ja millal te teete.',
        'Sa oled vaba hommikul või õhtul. Teine on vaba ainult nädalavahetusel. Kummalgi on kuus 10 eurot. Üks tahab rohkem rääkida, teine rohkem kirjutada.',
        ['rääkimisklubi neljapäeviti', 'veebiharjutused', 'õpisõber', 'raamatukogu', 'jalutuskäik pargis eesti keeles'], 'Mida te koos teete, mis päeval ja kui tihti?', [90, 120]), { task: 'S03' }),
        'Üks-ühele: õpetaja on vaba ainult laupäeval ja tahab kirjutada. Õpilane pakub, küsib ja leiab kokkuleppe. Lõpus ütleb õpilane plaani.'),
    ],
    transfer: [
      B.text('069_t_sit', 'Plaan läheb Maretile', 'Reede õhtu. Maret saatis kõigile häälsõnumi. Kõigepealt helistad sina oma õpisõbrale ja lepite kokku, kuidas te koos õpite. Siis kuulad Mareti sõnumit, teed märkmed ja kirjutad oma kahe nädala plaani.'),
      teach(B.phoneCards('069_t_call', 'Kõne õpisõbrale.', 'A helistab ja küsib, kas B tahab olla õpisõber. Leppige kokku aeg ja koht.',
        'Sul on vaja õpisõpra, kellega rääkida. Sa helistad tuttavale õpilasele. Mõlemad saavad kord nädalas kokku tulla.',
        ['A (helistaja)', ['Tervita ja ütle, miks sa helistad.', 'Küsi, kas B tahab koos õppida.', 'Paku üks päev ja kellaaeg.', 'Küsi, kus te kokku saate.', 'Korda kokkulepet.']],
        ['B (õpisõber)', ['Küsi, mida te koos teete.', 'Ütle, et see päev ei sobi.', 'Paku teine päev.', 'Paku koht.', 'Ütle: „Näeme!”']], [90, 120]),
        'Üks-ühele: õpetaja on õpisõber ja esimene aeg ei sobi talle. Õpilane leiab uue aja. Lõpus ütleb õpilane kokkuleppe. Siis vahetage rollid.'),
      tag(B.listening('069_t_voice', 'Mareti häälsõnum.', 'Maret ütleb, mis peab plaanis olema. Kuula kaks korda ja tee plaani jaoks märkmed.', [
        'Maret: Tere, head õpilased! Siin Maret. Ma lugesin täna teie esimesi plaane ja mul on paar mõtet.',
        'Maret: Kõigepealt: plaan on kahe nädala jaoks, 31. maist 13. juunini. Mitte terve suvi! Kaks nädalat on sobiv aeg, sest siis näed kohe, kas plaan töötab.',
        'Maret: Teiseks: kirjuta, mis päeval sa midagi teed. Mitte „ma õpin palju”, vaid „esmaspäeviti kell seitse kuulan ma raadiot”. Kasuta vähemalt viit ajasõna.',
        'Maret: Kolmandaks: igas plaanis peab olema neli asja. Kuulamine, lugemine, kirjutamine ja rääkimine. Rääkimine on tavaliselt kõige väiksem, aga see on kõige tähtsam.',
        'Maret: Neljandaks: kirjuta ka, kuidas sa ennast kontrollid. Näiteks: pühapäeviti vaatan oma kalendrit.',
        'Maret: Plaanis peab olema kuuskümmend kuni kaheksakümmend sõna. Saatke see mulle meiliga järgmiseks teisipäevaks. Teisipäeval tunnis räägime kõigist plaanidest lühidalt.',
        'Maret: Kes ei tea, kuidas alustada, võib küsida Aunelt. Tal on ruumis 5 vanade plaanide näited. Aune on seal esmaspäevast neljapäevani kella kaheteistkümnest kuueni. Minge julgelt.',
        'Maret: Ja palun ärge kirjutage rohkem, kui te teha saate. Parem väike plaan, mis töötab, kui suur plaan, mis jääb paberile. Kohtumiseni!',
      ], ['Plaan on [kahe nädala|kaheks nädalaks|kaks nädalat] jaoks.', 'Plaanis peab kirjas olema, mis [päeval] sa midagi teed.', 'Plaanis on vähemalt [viis|5] ajasõna.', 'Kõige tähtsam osa on [rääkimine].', 'Plaanis on ka, kuidas sa ennast [kontrollid].', 'Plaanis on kuni [kaheksakümmend|80] sõna.', 'Plaan tuleb saata järgmiseks [teisipäevaks].', 'Parem on [väike] plaan, mis töötab.']), { task: 'L07' }),
      tag(B.planning('069_t_plan', 'Enne plaani.', 'Kirjuta iga küsimuse juurde märksõnad. Nii näed, kas plaanis on kõik neli osa.', ['Mis on sinu eesmärk?', 'Mida sa kuulad ja loed? Millal ja kui tihti?', 'Mida sa kirjutad ja kellega räägid? Millal?', 'Kuidas sa ennast kontrollid?'], 2), { task: 'W11' }),
      tag(B.examWriting('069_t_mainplan', 'Minu plaan Maretile.', 'Kirjuta oma kahe nädala õppeplaan 60–80 sõnaga. Kasuta vähemalt viit ajasõna.', 'jutt', {
        situation: 'Maret tahab näha plaani ajaks 31. maist 13. juunini. Plaan peab olema väike ja selge.',
        points: ['Mis on sinu eesmärk?', 'Mida sa kuulad ja loed, millal ja kui tihti?', 'Mida sa kirjutad ja kellega räägid?', 'Kuidas sa ennast kontrollid?'],
        words: [60, 80], opening: 'Minu plaan: 31. mai – 13. juuni', closing: '',
      }), { main: true }),
      tag(B.writing('069_t_edit', 'Paranda oma plaani.', 'Loe oma plaani uuesti. Kontrolli ajasõnu ja vorme. Kirjuta plaan puhtalt.', [5, 7], ['iga', 'korda', 'hakkan', 'tahan'], 2), { task: 'W10' }),
      tag(B.speaking('069_t_record', 'Salvesta: minu kaks nädalat.', 'Salvesta kodus 45–60 sekundit: seleta oma plaani nii, et Maret saab kõigest aru.', ['Mis on sinu eesmärk?', 'Mida sa teed iga päev?', 'Mida sa teed kord või kaks korda nädalas?', 'Kes sind aitab?', 'Kuidas sa ennast kontrollid?'], [45, 60], ['Iga päev ma …', 'Kaks korda nädalas …', 'Pühapäeviti …']), { task: 'S15' }),
      B.rubricW2('069_t_rubric'),
      B.selfcheck('069_t_self', ['Ma saan kuuldust aru, kuidas teine õpib.', 'Ma ütlen: iga päev, kaks korda nädalas, pühapäeviti.', 'Ma lepin õpisõbraga kokku, millal ja kus me õpime.', 'Ma kirjutan oma kahe nädala plaani.'], 'Plaan on saadetud'),
    ],
  },

  'a2-070': {
    title: 'Kontroll 14 — õppimine ja keel',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et saan aru tunniplaanist ja õpetaja juhistest, palun abi, kui ma ei saa aru, ja kirjutan oma õppeplaanist (igas osas vähemalt 80%).',
    discover: [
      B.text('070_d_situation', 'Enne kontrolli', 'Enne kontrolli kordame mooduli tähtsamat: kursus ja tunniplaan, abi palumine, õppekaart ja kahe nädala plaan. Loe ka, kuidas kursuse viimane tund läks. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('070_d_notice', 'Mooduli kokkuvõte', ['Kursus: **kursusel, kursusele, kursuselt**; **tunnis, tundi, tunnist**', 'Kui tihti? **esmaspäeviti, õhtuti, kaks korda nädalas, kord kuus**', 'Abi: **Palun korrake! Rääkige aeglasemalt! Mida see sõna tähendab? Kas te saate näite tuua?**', 'Plaan: **tahan õppida, proovin lugeda; hakkan õppima, pean lugema**', 'Ajasõna ees: **Igal õhtul kordan ma sõnu.**']),
      tag(B.vocab('070_d_vocab', 'Mooduli sõnad.', ['õpilane — ученик', 'vihik — тетрадь', 'lehekülg — страница', 'kool — школа', 'keel — язык', 'kiri — письмо', 'viga — ошибка', 'sõber — друг', 'õppima — учиться', 'ruum — помещение']), {}),
      B.reading('070_d_read', 'Viimane tund.', 'Loe, kuidas kursus lõppes. Vasta küsimustele kahe-kolme sõnaga.', 'Viimane tund Keelekoolis Sõna',
        'Reedel, 28. mail, oli Mareti õpilastel viimane tund. Kõigepealt oli rääkimise kontroll. Dmitri oli väga närvis, aga ta sai kaheksateist punkti kahekümnest. Olga kartis kõige rohkem, aga just tema rääkis kõige kauem.\n\nLucía tegi kontrolli ajal midagi uut. Kui Maret küsis liiga kiiresti, ütles ta: „Vabandust, palun korrake!” Keegi ei naernud. Maret naeratas ja kordas küsimust.\n\nPärast kontrolli tõi Jaan kohvikust koogi. Ta ütles, et Tom on nüüd kohviku parim klient, sest ta räägib ainult eesti keeles ja jätab alati head jootraha. Aune tegi kõigile pilti õppekaartidega. Tom ei olnud kaartidega rahul ja kirjutas oma kaardi kolmandat korda ümber.\n\nLõpus andis Maret igale õpilasele väikese vihiku. „Kirjutage sinna uued sõnad,” ütles ta. „Kohtume sügisel. Ja ärge unustage: vead näitavad, et te räägite!”',
        [['Mis kuupäeval oli viimane tund?', '28. mail|kahekümne kaheksandal mail'], ['Mitu punkti sai Dmitri?', 'kaheksateist|18'], ['Kes rääkis kõige kauem?', 'Olga'], ['Mida Lucía ütles?', 'palun korrake|vabandust, palun korrake'], ['Mida Jaan tõi?', 'koogi|kooki'], ['Mida Maret igale õpilasele andis?', 'väikese vihiku|vihiku']]),
      B.truefalse('070_d_tf', 'Kuidas viimane tund läks?', 'Mõtle loole viimasest tunnist. Kas see lause on õige või vale?', [['Viimasel tunnil oli rääkimise kontroll.', true], ['Dmitri ei olnud kontrolli ajal närvis.', false], ['Lucía palus Maretil küsimust korrata.', true], ['Teised õpilased naersid Lucía üle.', false], ['Jaan tõi tundi koogi.', true], ['Maret ei taha õpilasi enam näha.', false]]),
      B.crossword('070_d_cross', 'Kooli sõnad.', 'Enne kontrolli: loe vihjet ja kirjuta kooli sõna.', [['Selles on tunnid ja õpetajad', 'kursus'], ['See on tund või kaks koolis', 'tund'], ['Sellest loed ja õpid tunnis', 'õpik'], ['Selles kirjutad oma sõnad üles', 'vihik'], ['See on päev, mil töö peab valmis olema', 'tähtaeg'], ['Selle tegid, kui kirjutasid valesti', 'viga']]),
      B.wordforms('070_d_forms', 'Sõna õiges vormis.', 'Enne kontrolli: milline vorm sobib? Kirjuta see.', [['kursus', 'ma lähen …', 'kursusele'], ['tund', 'ma tulen …', 'tunnist'], ['neljapäev', 'iga neljapäev', 'neljapäeviti'], ['kordama', 'õpetajale: …!', 'korrake'], ['lugema', 'ma tahan …', 'lugeda'], ['lugema', 'ma hakkan …', 'lugema']]),
      B.manymatch('070_d_match', 'Mida öelda?', 'Kordamine: mida sa ütled selles olukorras? Ühenda olukord ja lause.', ['Õpetaja räägib väga kiiresti.', 'Sa ei tea ühe sõna tähendust.', 'Sa ei kuulnud, mida õpetaja ütles.', 'Sa tahad näidet.', 'Sa ei tea, kuidas midagi öelda.', 'Nüüd on sul kõik selge.'], ['Palun rääkige aeglasemalt.', 'Mida see sõna tähendab?', 'Palun korrake.', 'Kas te saate näite tuua?', 'Kuidas see on eesti keeles?', 'Aitäh, nüüd saan aru.']),
      B.transformation('070_d_trans', 'Ütle teisiti.', 'Enne kontrolli: ütle sama teiste sõnadega, algus on antud.', [['Ma õpin iga esmaspäev.', 'Ma õpin …', 'Ma õpin esmaspäeviti.'], ['Korda seda, palun!', 'Teie: …', 'Korrake seda, palun!'], ['Tunnid on esmaspäeval ja reedel.', 'Tunnid on kaks …', 'Tunnid on kaks korda nädalas.'], ['Ma õpin suvel eesti keelt. See algab juunis.', 'Juunis hakkan ma …', 'Juunis hakkan ma eesti keelt õppima.'], ['Mul on soov eksam sooritada.', 'Ma tahan …', 'Ma tahan eksami sooritada.|Ma tahan sooritada eksami.'], ['Ma olen tunnis. Kell kuus ma lähen koju.', 'Kell kuus tulen ma …', 'Kell kuus tulen ma tunnist koju.']]),
      B.errorfix('070_d_fix', 'Vead kontrollis.', 'Enne kontrolli: need vead on tavalised. Kirjuta laused õigesti.', [['Minu tunnid on esmaspäevati.', 'Minu tunnid on esmaspäeviti.'], ['Ma lähen kursusel kell kuus.', 'Ma lähen kursusele kell kuus.'], ['Ma ei saa aru see küsimus.', 'Ma ei saa sellest küsimusest aru.'], ['Palun õpetaja, räägi aeglasemalt.', 'Palun õpetaja, rääkige aeglasemalt.'], ['Ma tahan õppima suvel.', 'Ma tahan õppida suvel.|Ma tahan suvel õppida.'], ['Ma hakkan lugeda ajalehte.', 'Ma hakkan lugema ajalehte.|Ma hakkan ajalehte lugema.']]),
      B.gaps('070_d_gaps', 'Pane sõna lausesse.', 'Enne kontrolli: kirjuta lünka sulgudes olev sõna õiges vormis.', ['Kevadel käib Tom igal reedel [kursusel]. (kursus)', 'Suvel tahab Sofia kohvikus rohkem [rääkida]. (rääkima)', 'Dmitri hakkab juunis uuesti [õppima]. (õppima)', 'Maret, palun [kirjutage] see tahvlile! (kirjutama)', 'Veebikursus on sel suvel [laupäeviti]. (laupäev)', 'Olgal on see tund kaks [korda] nädalas. (kord)']),
      B.translation('070_d_tr', 'Vene keelest eesti keelde.', 'Enne kontrolli: kuidas sa seda eesti keeles ütled? Kirjuta vihikusse.', ['Я хожу на курс два раза в неделю.', 'Уроки по средам и пятницам.', 'Я не понял это слово.', 'Говорите, пожалуйста, медленнее.', 'Я хочу сдать экзамен.', 'Каждый вечер я повторяю слова.']),
      B.wordorder('070_d_order', 'Pane lause kokku.', 'Kordamine: pane viimase tunni sõnad lauseks õiges järjekorras.', ['Reedel oli meil viimane tund.', 'Dmitri sai kontrollis kaheksateist punkti.', 'Lucía palus Maretil küsimust korrata.', 'Jaan tõi kohvikust suure koogi.', 'Tom kirjutas oma kaardi ümber.', 'Sügisel kohtume jälle keelekoolis.']),
      B.speaking('070_d_say', 'Soojendus: mina ja õppimine.', 'Enne kontrolli räägime natuke. Vasta õpetajale täislausetega.', ['Kus ja millal sa eesti keelt õpid?', 'Mis on sinu jaoks kõige raskem?', 'Mida sa teed, kui sa ei saa aru?', 'Mida sa suvel õppima hakkad?'], [60, 120]),
      B.writing('070_d_write', 'Soojendus: kirjutamine.', 'Kirjuta 6–7 lauset: kuidas sa sel nädalal õppisid ja mida sa järgmisel nädalal teed.', [6, 7], ['iga', 'korda', 'hakkan', 'tahan'], 2),
    ],
    practice: [
      PART('070_p_rpart', 'R', { minutes: 40, points: 31, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 31 punkti. Kontrolli eesmärk on vähemalt 25 punkti (80 %).' }),
      tag(B.choice('070_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Õpetaja ütleb midagi, aga te ei kuulnud seda.', 'Palun korrake.', 'Head aega!', 'Palun väga!'], ['Kaasõpilane sai testil väga hea tulemuse.', 'Tubli! Palju õnne!', 'Vabandust, ma ei tea.', 'Head isu!'],
        ['Te jõudsite tundi kümme minutit hiljem.', 'Vabandust, et ma hilinesin.', 'Tere tulemast!', 'Pole tänu väärt.'], ['Õpetaja annab teile uue õpiku.', 'Suur aitäh!', 'Pole viga!', 'Kohtumiseni!'],
        ['Te ei tea, mis on sõna „tähtaeg”.', 'Mida see sõna tähendab?', 'Mis kell on?', 'Kes see on?'], ['Tund saab läbi ja te lähete koju.', 'Head aega, kohtumiseni!', 'Tere hommikust!', 'Jõudu tööle!'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('070_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Millise teksti kohta lause käib? Kirjutage A, B või C.', [
        ['Õhtukursus täiskasvanutele', 'Septembris algab Keelekoolis Sõna uus eesti keele kursus. Tunnid on esmaspäeviti ja kolmapäeviti kell 18–20. Kursus kestab kaks kuud. Üks koht maksab 240 eurot, õpik on hinnas. Enne kursust on väike test. Registreeri end kuni 25. augustini.'],
        ['Tasuta raamatukogu tund', 'Raamatukogus on igal laupäeval kell 11 tasuta lugemistund neile, kes õpivad eesti keelt. Loeme koos lühikesi lugusid ja räägime nendest. Õpikut ei ole vaja. Tule kohale, registreeruda ei pea. Pärast tundi saab võtta raamatuid koju. Lapsed võivad kaasa tulla.'],
        ['Tähtis teade õpilastele', 'Reedel, 21. mail, ei ole koolimajas elektrit kella kaheksast kaheni. Hommikused tunnid jäävad ära. Õhtused tunnid toimuvad nagu tavaliselt. Kohvimasin ja lift ei tööta. Kui teil on küsimusi, helistage Enele. Vabandame ebamugavuse pärast.'],
      ], [
        ['Selle eest ei pea üldse maksma.', 'B'],
        ['Siin ei toimu ühel hommikul tunde.', 'C'],
        ['Hinna sees on ka õpik.', 'A'],
        ['Siia võib tulla koos lastega.', 'B'],
        ['Lifti ei saa sel päeval kasutada.', 'C'],
        ['Enne õppimist tuleb teha test.', 'A'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('070_p_r3', 'Lugemine 3. Sildid ja teated.', 'Lugege silte ja teateid. Milline tekst sobib olukorraga? Kirjutage täht.', [
        ['A. Ruumi uks', 'Tund käib! Palun ärge sisenege enne vaheaega.'],
        ['B. Raamatukogu', 'Palun rääkige vaikselt. Söömine ja joomine on keelatud.'],
        ['C. Eksamiruum', 'Telefon välja! Laual võib olla ainult pliiats ja dokument.'],
        ['D. Ruum 2', 'Õpikuid müüme siin, E–R kell 10–16.'],
        ['E. Koridor', 'Kadunud asjad on administraatori juures.'],
        ['F. Kohvinurk', 'Kasutatud tass pane masinasse. Palun aitäh!'],
      ], [
        ['Sa oled kaotanud oma vihiku.', 'E'],
        ['Sa jäid tundi hiljaks ja uks on kinni.', 'A'],
        ['Sa tahad osta uue õpiku.', 'D'],
        ['Sa jõid kohvi ja tass on tühi.', 'F'],
        ['Sa tahad lugemise ajal võileiba süüa.', 'B'],
        ['Su telefon heliseb enne kirjalikku tööd.', 'C'],
      ]), { harno: 'R3' }),
      B.reading('070_p_r4text', 'Lugemine 4. Tekst.', 'Lugege teksti vanemast õpilasest. Küsimused on järgmises ülesandes.', 'Viktor läheb kooli',
        'Viktor on kuuskümmend kolm aastat vana ja elab Mustamäel. Ta parandab jalgrattaid ja tal on maal talu. Eelmisel sügisel läks ta esimest korda elus arvutikursusele. Alguses ta kartis, sest teised õpilased olid palju nooremad. Tema esimene küsimus oli: „Kuidas ma selle hiire tööle saan?” Kõik naersid, ka Viktor ise. Aga pärast tundi aitas üks noor õpilane teda.\n\nKursus oli kolmapäeviti, üks tund pärast lõunat. Õpetaja Kadi oli väga rahulik ja seletas kõike kaks korda. Viktor kirjutas kõik vihikusse. Kodus harjutas ta koos Jaani poja Oskariga. Oskar on alles üheksa, aga arvutit tunneb ta väga hästi.\n\nNüüd on Viktoril oma koduleht, kus ta näitab vanu parandatud rattaid. Tal on juba kolm uut klienti. Kevadel tahab ta minna uuele kursusele ja õppida, kuidas pilte teha. Ta ütleb: „Õppida ei ole kunagi hilja. Aga vihik peab alati kaasas olema.”',
        []),
      tag(B.choice('070_p_r4', 'Lugemine 4. Küsimused.', 'Lugege teksti uuesti. Valige õige vastus (A, B või C).', [
        ['Miks Viktor alguses kartis?', 'Teised õpilased olid nooremad.', 'Kursus oli liiga kallis.', 'Õpetaja oli range.'],
        ['Mille kohta oli Viktori esimene küsimus?', 'hiire kohta', 'rataste kohta', 'kodutöö kohta'],
        ['Mis päeval oli kursus?', 'kolmapäeval', 'esmaspäeval', 'reedel'],
        ['Kellega harjutas Viktor kodus?', 'Oskariga', 'Kadiga', 'Jaaniga'],
        ['Mida Viktor kevadel teha tahab?', 'minna uuele kursusele', 'müüa oma rattad', 'teha uue kodulehe'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('070_p_r5', 'Lugemine 5. Kiri.', 'Lugege Olga kirja. Valige igasse lünka sobiv sõna (A, B või C).', 'Tere, Maret!', [
        'Tere, Maret! Kursus sai läbi ja ma tahan öelda aitäh. Enne seda {*kursust|kursusel|kursuselt} ma kartsin eesti keeles rääkida. Nüüd räägin ma lasteaias õpetajaga ja ta {*saab|saama|saada} minust aru.',
        '',
        'Kevadel oli mul raske, sest tunnid olid {*õhtuti|õhtust|õhtune}. Aga minu naaber aitas mind lastega. Suvel hakkan ma hommikukursusel {*käima|käia|käin}. Ma tahan ka rohkem {*lugeda|lugema|loen}, seepärast võtsin raamatukogust kaks raamatut.',
        '',
        'Mul on üks palve. Kas te {*saate|saama|saada} mulle öelda, mis õpik on kõige parem? Ma käisin {*poes|poodi|poest}, aga seal oli väga palju raamatuid. Müüja rääkis nii kiiresti, et ma palusin: „Palun {*rääkige|rääkima|räägin} aeglasemalt!” Ta naeris ja tegi seda.',
        '',
        'Soovin teile ilusat suve! Kallistan, Olga',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('070_p_how', 'Mis aitas lugemisel?', 'Märgi pärast lugemisosa: mis sind tänases töös aitas?', ['Ma vaatasin kõigepealt küsimusi ja siis teksti.', 'Ma ei jäänud pidama võõra sõna juurde.', 'Ma vaatasin lõpus kõik vastused üle.']),
      PART('070_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja õppeplaani eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('070_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi sõbrale vähemalt 25 sõna: kes, mis koht, millal, kontakt.', 'teade', {
        situation: 'Visiitkaart: Keelekool Sõna · administraator Ene · ruum 2 · E–R 10–18 · tel 5566 1122.',
        points: ['Kes on Ene ja kus ta töötab?', 'Kus teda leida saab?', 'Millal on ta tööl?', 'Kuidas saab küsida?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.planning('070_p_draft', 'Mustand.', 'Enne teise teksti kirjutamist tehke märkmed nelja küsimuse kohta.', ['Mida sa õpid?', 'Mis päeval ja mis kell?', 'Mida sa hakkad tegema?', 'Kes sind aitab?']),
      tag(B.examWriting('070_p_w2', 'Kirjutamine 2. Minu õppimine.', 'Kirjutage teemal „Minu õppimine sel nädalal” vähemalt 30 sõna.', 'jutt', {
        situation: 'Kirjutage nelja küsimuse kohta. Tekst on sõbrale.',
        points: ['Mida sa sel nädalal õppisid?', 'Mis päeval ja mis kell sa õppisid?', 'Mis oli raske?', 'Mida sa järgmisel nädalal teed?'],
        words: [30, 50], opening: '', closing: '',
      }), { harno: 'W2b' }),
    ],
    transfer: [
      B.text('070_t_situation', 'Kontroll: kuulamine ja rääkimine', 'Vaata pilti: Aune näitab Sofiale kaarte. See leht on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner. Eesmärk on igas osas vähemalt 80%.'),
      PART('070_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('070_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Head õpilased! Tänane tund ei ole ruumis 12, vaid ruumis 7. Ruum 7 on esimesel korrusel, trepi kõrval.',
        'Teadustaja: Tähelepanu! Raamatukogu on täna kinni kella kolmeni. Kui tahate raamatut tagasi tuua, pange see uksel olevasse kasti.',
        'Teadustaja: Sügiskursuste registreerimine algab esmaspäeval, 16. augustil. Enne seda ei saa kohti broneerida. Täpsem info on kodulehel.',
        'Teadustaja: Kallid õpilased! Reedel kell viis on kohvikus Pann kursuse lõpupidu. Tooge kaasa midagi süüa. Joogid on tasuta.',
        'Teadustaja: Test algab täpselt kell kuus. Palun olge kohal kümme minutit varem. Võtke kaasa pliiats ja dokument, telefon jätke kotti.',
        'Teadustaja: Õpetaja Kadi on täna haige. Tema tunde täna ei ole. Järgmine tund on neljapäeval, tavalisel ajal. Kodutöö jääb samaks.',
        'Teadustaja: Kes kaotas sinise vihiku? See on administraatori laual. Vihikul on nimi Sergei. Palun tulge ja võtke see ära.',
      ], [
        ['Kus on täna tund?', 'ruumis 7', 'ruumis 12', 'raamatukogus'],
        ['Kuhu saab raamatu panna?', 'kasti', 'lauale', 'trepile'],
        ['Millal algab registreerimine?', '16. augustil', '6. augustil', '16. septembril'],
        ['Mida tuleb peole kaasa võtta?', 'midagi süüa', 'jooke', 'raamatu'],
        ['Mis kell peab kohal olema?', 'kümme minutit enne kuut', 'täpselt kell kuus', 'kell viis'],
        ['Mis päeval on õpetaja Kadi järgmine tund?', 'neljapäeval', 'täna', 'reedel'],
        ['Mis värvi on vihik?', 'sinine', 'punane', 'must'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('070_t_l2', 'Kuulamine 2. Raadiovestlus.', 'Kuulake raadiovestlust kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Stuudios on Aune Kuusk, kes õpetab eesti keelt. Aune, kes on teie õpilased?',
        'Aune: Tere! Õpilased on väga erinevad. Kõige noorem on üheksateist ja kõige vanem seitsekümmend kaks aastat. Enamik töötab ja õpib õhtul.',
        'Ülle: Mis on neile kõige raskem?',
        'Aune: Paljud arvavad, et grammatika. Aga tegelikult on kõige raskem julgus. Nad kardavad teha viga ja vaikivad.',
        'Ülle: Mida te neile soovitate?',
        'Aune: Kõigepealt küsida, kui ei saa aru. See ei ole häbi. Teiseks kuulata iga päev raadiot, kas või kümme minutit.',
        'Ülle: Kas õpik on ka vajalik?',
        'Aune: On küll, aga õpikust üksi ei piisa. Keel elab poes, tööl ja bussis.',
        'Ülle: Kas teil on ka lemmikõpilane?',
        'Aune: Ei tohi olla! Aga üks vanem proua saatis mulle hiljuti eestikeelse kirja. See oli minu parim päev.',
      ], [
        ['Aune õpilased on kõik noored.', false],
        ['Enamik õpilasi töötab päeval.', true],
        ['Aune arvates on kõige raskem grammatika.', false],
        ['Aune soovitab iga päev raadiot kuulata.', true],
        ['Aune ütleb, et õpikut ei ole vaja.', false],
        ['Aune sai ühelt vanemalt proualt kirja.', true],
      ]), { harno: 'L2' }),
      tag(B.listening('070_t_l3', 'Kuulamine 3. Maret räägib.', 'Kuulake Mareti teadet kaks korda. Kirjutage lünka üks või kaks sõna.', [
        'Maret: Tere õhtust! Täna räägin sügiskursusest.',
        'Maret: Kursus algab kuuendal septembril. Tunnid on esmaspäeviti ja neljapäeviti kell seitse.',
        'Maret: Meie klass on nüüd kolmandal korrusel, ruumis 20.',
        'Maret: Õpik on uus ja maksab kakskümmend eurot. Selle saate osta Enelt.',
        'Maret: Esimeseks tunniks kirjutage kiri oma suvest. Kirjas on umbes viiskümmend sõna.',
        'Maret: Kui te ei saa tulla, helistage palun Enele.',
      ], ['Kursus algab [kuuendal septembril|6. septembril].', 'Tunnid on kell [seitse|7|19].', 'Klass on [kolmandal] korrusel.', 'Õpik maksab [kakskümmend|20] eurot.', 'Kirja teema on [suvi|sinu suvi|oma suvi].', 'Kui ei saa tulla, helista [Enele].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('070_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Sofia ja Anna räägivad kursuse lõpust. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Anna: Tere, Sofia! Kuidas kontroll läks? Kas sa said hästi?',
        'Sofia: Tere! Läks hästi, ainult kirjutamine oli raske. Kõik mõtlevad nüüd suvele.',
        'Anna: Mida Tom teeb? Ta rääkis mingist klubist.',
        'Sofia: Tom läheb rääkimisklubisse, igal neljapäeval. Jaan ootab teda juba.',
        'Anna: Ja Dmitri? Ta tahab ju eksamit teha.',
        'Sofia: Dmitri õpib suvel õhtukursusel. Ta käib seal kaks korda nädalas.',
        'Anna: Ja Lucía? Kas ta jääb Eestisse?',
        'Sofia: Ei, Lucía sõidab Hispaaniasse ja teeb veebikursust arvutis.',
        'Anna: Olga rääkis, et ta on hommikuti vaba, kui lapsed on lasteaias.',
        'Sofia: Jah, Olga läheb hommikukursusele. Maret on tema õpetaja.',
        'Anna: Ja Maret? Kas ta üldse puhkab?',
        'Sofia: Maret sõidab juulis Itaaliasse tütre juurde. Aune jääb tema asemele.',
        'Anna: Sina kuulad bussis raadiot, eks ole?',
        'Sofia: Jah, ja õhtuti loen ma Mia raamatut.',
      ], [
        ['Tom', 'käib rääkimisklubis.'], ['Dmitri', 'õpib õhtukursusel.'], ['Lucía', 'teeb veebikursust.'],
        ['Olga', 'läheb hommikukursusele.'], ['Maret', 'sõidab Itaaliasse.'], ['Sofia', 'kuulab bussis raadiot.'],
      ]), { harno: 'L4' }),
      PART('070_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('070_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, kus ja miks te eesti keelt õpite.', ['Mis teie nimi on ja kust te pärit olete?', 'Kus te elate ja mida te teete?', 'Kus te eesti keelt õpite?', 'Miks te eesti keelt õpite?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(tag(B.speaking('070_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti umbes üks minut. Siis vastake õpetaja küsimustele õppimise kohta.', ['Kes on pildil ja kus nad on?', 'Mida Aune Sofiale näitab?', 'Mida Sofia peab tegema?', 'Mis aitab teil eesti keelt õppida?', 'Mida te teete, kui te ei saa aru?'], [60, 120]), { task: 'S06', harno: 'S1' }),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('070_t_s2', 'Rääkimine 2. Õppimine.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Sa tahad minna sügisel uuele eesti keele kursusele. Küsi: Kus on kursus? Mis päevadel on tunnid? Kui palju see maksab? Kas õpikut on vaja osta?', 'Sa käid rääkimisklubis. Teine küsib selle kohta. Küsi ka tema käest: Kui kaua sa oled õppinud? Mis on sinu jaoks raske? Mida sa järgmisena õppida tahad?', ['Kus on …?', 'Mis päevadel …?', 'Kui palju …?'], ['Ma käin …', 'Tunnid on …-ti.', 'Mulle on raske …']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('070_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Õppimise tekstis on vastus neljale küsimusele (vähemalt 30 sõna).', 'Vormid on õiged: kursusel, tundi, korrake, tahan õppida, hakkan õppima.', 'Pildi kirjeldus on umbes minut, küsimused ja vastused on arusaadavad.']),
      B.selfcheck('070_t_self', ['Ma saan tunniplaanist ja teadetest aru.', 'Ma palun abi, kui ma ei saa aru.', 'Ma kirjutan oma õppimisest ja plaanist.', 'Ma kirjeldan pilti ja vastan küsimustele.'], 'Moodul 14 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P066 = {
  goal: 'õppija loeb kultuurimaja kursuste kuulutust, ütleb käin kursusel, lähen tundi, tulen tunnist, esmaspäeviti, kaks korda nädalas ning helistab infolauda ja registreerub kursusele.',
  core: 'Mäletad? suuliselt, ilma vaatamata: kellena sa töötad (tund 61), mis kellast mis kellani sa homme töötad või õpid (tund 63), üks juhis uuele kolleegile (tund 64) (3) → KÜLM ÜLESANNE „Proovi kohe: räägi oma õppimisest” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → kursuste kuulutus: ennusta ja loe (8) → Märka (4) → lüngad (5) → hääldusnurk: tunni / tundi (3) → olukord ↔ kursus (5) → eksaminurk S2: kursus või klubi? (9) → kõne infolauda (10) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → kuulutus → Märka → lüngad → kõne infolauda → väljumine; hääldusnurk ja ideekaart koju (Harjuta).',
  alt: 'kultuurimaja kuulutuse asemel päris kursus: õppija avab oma linna, kooli või töökoha kursuste lehe ja paar mängib kõne selle kursuse kohta.',
  extra: 'õppija ütleb oma õppimisnädalast viis lauset mustriga: …-ti käin ma …-l või …-s, kaks korda nädalas …, pärast tundi …',
  errors: ['„käin kursusele” → käin kursusel (kus?; vene „хожу на курс”)', '„lähen tunnis” → lähen tundi (kuhu?)', '„tulen tunnilt” → tulen tunnist (kust?)', '„iga esmaspäevadel” → esmaspäeviti või igal esmaspäeval'],
};
const P067 = {
  goal: 'õppija loeb nõuandeid (eksaminurk R4), palub tunnis ja tööl abi sina- ja teie-vormis (korda / korrake, räägi / rääkige aeglasemalt, Kas te saate seda korrata?, Mida see sõna tähendab?) ning kirjutab pärast puudumist kursusekaaslasele sõnumi, millele kaaslane vastab.',
  core: 'Mäletad? suuliselt: mis päevadel sa käid kursusel või trennis (tund 66), mida sa pead tööl iga päev tegema (tund 62), mis kellast mis kellani on sinu tööpäev (tund 63) (3) → sõnad (4) → eksaminurk R4: nõuanded, ennusta ja loe (9) → proovi: mida sa ütled? (3) → Märka (4) → lüngad (5) → hääldusnurk: palve hääl (3) → paaris: ma ei saanud aru (5) → sõnum kursusekaaslasele (10) → loe kaaslase sõnumit ja vasta (5) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'nõuanded → Märka → lüngad → sõnum kursusekaaslasele → kaaslase vastus → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'tunni puudumise asemel töö: õppija ei olnud koosolekul ja kirjutab kolleegile — mida koosolekul räägiti, mida ta peab tegema, mida tähendab üks uus sõna.',
  extra: 'paar teeb kaardi „Kui ma ei saa aru” — viis lauset, mida ta tunnis, poes ja arsti juures ütleb (sina- ja teie-vormis), ja paneb selle õpiku vahele.',
  errors: ['„korrage” → korrake (kordama → korrake)', '„rääkite aeglasemalt!” → rääkige aeglasemalt', '„Kas te saate korrake?” → Kas te saate korrata? (saama + da-vorm)', '„Mis see sõna tähendab?” → Mida see sõna tähendab?'],
};
const P068 = {
  goal: 'õppija saab aru kahe sõbra vestlusest, kes kuidas keelt õpib (eksaminurk L4), ütleb tahan rääkida, proovin lugeda, hakkan käima ning lepib kaaslasega varjatud info järgi kokku kahe nädala õppeplaani.',
  core: 'Mäletad? suuliselt: mida sa ütled, kui sa ei saa aru (tund 67), kus ja millal sa õpid (tund 66), mida sa oskad hästi teha (tund 62) (3) → sõnad (4) → sõprade vestlus 2×, eksaminurk L4 (9) → Märka (4) → proovi: mida sa tahad? (3) → lüngad (5) → hääldusnurk: õ, ä, ö, ü (4) → paaris: kuidas sa õpid? (4) → meie kahe nädala plaan, VARJATUD INFOGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'vestlus → Märka → lüngad → kahe nädala plaan → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'kaartide asemel päris elu: kumbki kirjutab paberile oma päris nädala (töö, kool, pere) ja paar otsib kaks aega, millal nad saavad koos eesti keelt harjutada.',
  extra: 'õppija ütleb ühe lause iga pildi kohta: Ma tahan …-da / Ma proovin …-da / Ma hakkan …-ma, ja kaaslane ütleb, mis talle sobib.',
  errors: ['„tahan rääkima” → tahan rääkida (tahtma + da-vorm)', '„hakkan käia” → hakkan käima (hakkama + ma-vorm)', '„ma proovin loen” → ma proovin lugeda', '„ma tahan, et rääkida” → ma tahan rääkida'],
};
const P069 = {
  goal: 'õppija saab aru raadiosaatest, kuidas iga päev natuke õppida, ütleb ja kirjutab iga päev, igal õhtul, kord nädalas, kaks korda nädalas, hommikuti, kirjutab etteütluse ning kirjutab visiitkaardi järgi sõbrale keelekohvikust (eksaminurk W1).',
  core: 'Mäletad? suuliselt: mida sa tahad ja hakkad õppimiseks tegema (tund 68), mida sa ütled, kui keegi räägib kiiresti (tund 67), mis kellast mis kellani on sinu tööpäev (tund 63) (3) → sõnad (4) → raadiosaade 2× (9) → Märka (4) → proovi: kui tihti? (3) → lüngad (5) → hääldusnurk: räägi kaasa (3) → etteütlus (5) → olukord ↔ võimalus (5) → keelekohvik: kiri sõbrale (10) → väljumine: üks lause (2) → kodutöö ja enesekontroll (2).',
  short: 'raadiosaade → Märka → lüngad → kiri sõbrale → väljumine; etteütlus, olukorrad ja hääldusnurk koju (Harjuta).',
  alt: 'keelekohviku asemel päris koht: õppija toob oma linna raamatukogu, spordiklubi või kooli visiitkaardi või kuulutuse ja kirjutab sellest sõbrale samade punktide järgi.',
  extra: 'õppija kirjutab oma kahe nädala plaani viie reaga (iga päev …, igal õhtul …, kord nädalas …) ja kaaslane ütleb, mis on plaanis kõige parem.',
  errors: ['„iga õhtul” → igal õhtul (millal? -l)', '„kaks korda nädal” → kaks korda nädalas', '„kord kuul” → kord kuus', '„esmaspäevati” → esmaspäeviti'],
};
const P070 = {
  goal: 'kontroll 14: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 13; rääkimise 1. osa on tunni 66 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib kaardi järgi, teine vastab; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 66 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse silt ühe sõna järgi, mitte mõtte järgi (ruum 4 ↔ ruum 7)', 'kirjutamisel puudub, kui tihti (iga päev, kord nädalas)', 'rääkimisel „käin kursusele” → kursusel, „tahan rääkima” → rääkida'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 066 reading → speaking: courses (phone call to the info desk)
  'a2-066': retire(OLD['a2-066'], {
    title: 'Kus ja millal sa õpid?',
    canDo: 'Ma räägin, kus, millal ja kui tihti ma õpin, loen kursuse kuulutust ja panen end telefonis kursusele kirja.',
    teacherPage: P066,
    discover: [
      half(teach(tag(B.speaking('066_d_cold', 'Proovi kohe: räägi oma õppimisest.', 'Uus tuttav küsib, kuidas sa õpid. Vasta ilma abita.', [
        'Mida sa õpid? Kus sa õpid?',
        'Mis päevadel ja mis kell on sinu tunnid?',
        'Miks sa õpid? Mis on raske?',
      ], [45, 60]), { task: 'S02', level: 3 }),
      `${planNote(P066)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on uus tuttav, õpilane räägib ilma abita oma õppimisest (eesti keel, kool, kursus, trenn). Õpetaja küsib ainult „Ja siis?” ega aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb koha kus-vormis (käin kursusel, mitte „käin kursusele”), kas ta ütleb liikumise kuhu- või kust-vormis (lähen tundi, tulen tunnist), kas ta ütleb, kui tihti (esmaspäeviti, kaks korda nädalas). Kontrolli 14 rääkimise 1. osa on selle paralleel (uus tuttav küsib; samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('066_d_vocab', 'Tunni sõnad.', ['kursus — курс', 'tund — урок', 'õpik — учебник', 'test — тест', 'algaja — начинающий', 'tase — уровень', 'rühm — группа', 'ruum — помещение', 'registreerima — записываться', 'tasuta — бесплатно']),
        { review: ['tööaeg', 'vahetus', 'kuulutus'] }), { topic: ['kursus', 'kursused', 'kursusel', 'kursusele', 'kursuselt', 'tund', 'tunnis', 'tundi', 'tunnist', 'kodutöö', 'kodutööd', 'õpik', 'õpikut', 'algaja', 'algajatele', 'tase', 'taset', 'rühm', 'rühma', 'registreerima', 'registreerida', 'registreerin', 'ruum', 'ruumis', 'test', 'testi', 'infolaud', 'infolauas', 'infolauda', 'tasuta', 'vestlusklubi', 'klubisse', 'arvutikursus', 'kultuurimaja', 'kultuurimajja', 'esmaspäeviti', 'kolmapäeviti', 'neljapäeviti', 'teisipäeviti', 'reedeti', 'õhtuti'] })),
      teach(tag(B.reading('066_d_info', 'Kultuurimaja kuulutus.', 'Enne ennusta pealkirja järgi. Siis loe ja vasta lühidalt.', 'Kultuurimaja kursused',
        'See kuulutus on kõigile, kes tahavad sügisel midagi uut õppida. Kõik kursused algavad 1. septembril.\n\nEesti keel algajatele: esmaspäeviti ja kolmapäeviti kell 18–19.30, ruumis 4. Kursus sobib inimesele, kes käib päeval tööl. Kui sul on õhtune vahetus, tule laupäeva hommikul rühma B. Esimeses tunnis teeme väikese testi, et leida sulle õige tase.\n\nVestlusklubi: kord nädalas, neljapäeviti kell 17. Õpikut ja kodutööd ei ole. Räägime elust, tööst ja uudistest. Klubisse võid tulla ka otse tunnist.\n\nArvutikursus: kaks korda nädalas, teisipäeviti ja reedeti kell 10–12. Kursusel õpid kirju saatma ja töökuulutusi lugema.\n\nKõik kursused on tasuta. Kursusele tuleb end registreerida telefonil 600 1234 või infolauas. Infolaua tööaeg: esmaspäevast reedeni kella üheksast viieni.',
        [['Mis päevadel on eesti keele tunnid algajatele?', 'esmaspäeviti ja kolmapäeviti|esmaspäeval ja kolmapäeval|E ja K'], ['Kus on eesti keele tunnid?', 'ruumis 4|ruumis neli|kultuurimajas|ruumis 4 kultuurimajas'], ['Kuhu läheb inimene, kellel on õhtune vahetus?', 'rühma B|laupäeva hommikul rühma B|laupäeval rühma B|laupäeva hommikul'], ['Mitu korda nädalas on vestlusklubi?', 'kord nädalas|üks kord|üks kord nädalas|üks kord nädalas neljapäeviti'], ['Mida vestlusklubis ei ole?', 'õpikut ja kodutööd|õpikut|kodutööd'], ['Mida õpid arvutikursusel?', 'kirju saatma|töökuulutusi lugema|kirju saatma ja töökuulutusi lugema'], ['Kui palju kursused maksavad?', 'ei maksa midagi|tasuta|mitte midagi|need on tasuta'], ['Miks on esimeses tunnis test?', 'et leida õige tase|õige tase|et leida sulle õige tase|taseme pärast']], 'g_read'), { task: 'R08', level: 3 }),
      'Tunni sisend, 8 min, ilma abita: kultuurimaja kuulutus ≈ 115 sõna, kaheksa küsimust. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi kolm kursust, mis kuulutuses võiksid olla; siis loeb esimest korda kiiresti (mis kursused?) ja teist korda küsimuste järgi. Siis joonib õpilane alla kõik kursusel / kursusele, tunnis / tunnist ja kõik …-ti (esmaspäeviti, reedeti) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: kuulutus (tund 62), tööaeg ja vahetus (tund 63).'),
      B.notice('066_d_notice', 'Märka: käin kursusel, lähen tundi', [
        'Kus? Ma käin **kursusel**. Ma olen **tunnis**, **koolis**.',
        'Kuhu? Ma lähen **kursusele**, **tundi**, **kooli**.',
        'Kust? Ma tulen **kursuselt**, **tunnist**, **koolist**.',
        'Kui tihti? iga esmaspäev = **esmaspäeviti** · iga õhtu = **õhtuti** · kaks korda nädalas',
        'Vene keeles „хожу на курс” — eesti keeles käin kursusel (kus?), mitte „käin kursusele”.',
      ]),
    ],
    practice: [
      half(tag(B.gaps('066_p_gaps', 'Kus, kuhu või kust?', 'Mis on olukord? Kirjuta kursus, tund või kool õiges vormis.', [
        'Sa õpid eesti keelt. Sa käid [kursusel]. (kursus, kus?)',
        'Ma tahan õppida arvutit. Ma lähen [kursusele]. (kursus, kuhu?)',
        'Kell on kaheksa. Sa tuled [kursuselt] koju. (kursus, kust?)',
        'Telefon heliseb, aga ma olen [tunnis]. (tund, kus?)',
        'Ma hilinen! Ma jooksen [tundi]. (tund, kuhu?)',
        'Sa tuled [tunnist] ja lähed poodi. (tund, kust?)',
        'Sinu laps läheb septembris [kooli]. (kool, kuhu?)',
        'Sinu tunnid on iga esmaspäev. Need on [esmaspäeviti]. (esmaspäev)',
        'Ma kordan sõnu iga õhtu. Ma kordan [õhtuti]. (õhtu)',
        'Sinu kord: Ma käin [kursusel|tunnis|koolis|kursustel|trennis] … (sinu õppimine)',
      ], '', 'half'), { task: 'G08' })),
      half(teach(tag(v6(B.choice('066_p_pron', 'Hääldusnurk: lühem või pikem?', 'Kuula sõna. Mis sõna kõlas? Vali ja ütle järele.', [
        ['Sõna 1', 'tundi', 'tunni'],
        ['Sõna 2', 'koti', 'kotti'],
        ['Sõna 3', 'kappi', 'kapi'],
        ['Sõna 4', 'panga', 'panka'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 4 min, välted. Ütle igast reast võtmes oleva sõna (tundi, koti, kappi, panga); õpilane valib ja kordab. Selgita: tunni (урока) — lühem, II välde; tundi (на урок, kuhu?) — pikk, III välde; sama koti / kotti (сумки / в сумку) ja kapi / kappi (шкафа / в шкаф). ja panga / panka (банка / в банк — kuhu?: panka). Kuhu-vorm on tihti pikem — see aitab Märka-kastis. Siis varjutamine: loe „Ma lähen tundi. Tunni lõpus lähen koju.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.adsmatch('066_p_match', 'Mis kursus sobib?', 'Loe olukorda. Kirjuta sobiva kursuse täht.', [
        ['A. Eesti keel algajatele', 'Esmaspäeviti ja kolmapäeviti kell 18–19.30, ruum 4. Tasuta.'],
        ['B. Eesti keel, laupäeva rühm', 'Laupäeviti kell 10–12. Sobib, kui sul on õhtune vahetus.'],
        ['C. Vestlusklubi', 'Neljapäeviti kell 17. Õpikut ja kodutööd ei ole, ainult räägime.'],
        ['D. Arvutikursus', 'Teisipäeviti ja reedeti kell 10–12. Õpid kirju saatma.'],
        ['E. Ujumine lastele', 'Laupäeviti kell 9. Lapsed 5–8 aastat.'],
      ], [
        ['Sa töötad päeval ja tahad õhtul eesti keelt õppida.', 'A'],
        ['Sul on õhtune vahetus, aga laupäev on vaba.', 'B'],
        ['Ma oskan juba natuke eesti keelt ja tahan ainult rääkida.', 'C'],
        ['Sa tahad õppida, kuidas arvutis kirja saata.', 'D'],
        ['Sinu poeg on kuus aastat vana ja tahab ujuda.', 'E'],
        ['Ma ei taha kodutööd teha, aga tahan neljapäeval rääkida.', 'C'],
      ]), { task: 'R07', level: 3 }),
      'Olukord ↔ kuulutus (Harjuta = olukord + konstruktsioon), 5 min, ilma abita: õpilane loeb olukorra ja otsib kuulutusest mõtte, mitte ühe sõna (õhtune vahetus → laupäeva rühm B). Võti: A, B, C, D, E, C. Siis ütleb õpilane ühe lause: Mulle sobib kursus …, sest … — ja kirjutab selle ka Harjutasse.'),
      teach(tag(B.rolecards('066_p_ask', 'Eksaminurk: kursus või klubi?', 'A küsib klubi kohta, B vastab kaardi järgi. Siis vahetage.',
        'Sinu kaart: ARVUTIKURSUS — kultuurimaja, ruum 2; teisipäeviti ja reedeti kell 10–12; kaks korda nädalas; tasuta; kodutöö iga nädal. Küsi kõigepealt B-lt vestlusklubi kohta: Kus? Millal? Mitu korda nädalas? Hind? Kodutöö? Siis vasta B küsimustele oma kaardi järgi.',
        'Sinu kaart: VESTLUSKLUBI — raamatukogu kohvik; neljapäeviti kell 17; kord nädalas; 3 eurot, kohv on hinnas; kodutööd ei ole. Vasta A küsimustele oma kaardi järgi. Siis küsi A-lt arvutikursuse kohta: Kus? Millal? Mitu korda nädalas? Hind? Kodutöö?',
        [], []), { task: 'S05', harno: 'S2', level: 3, fluency: true }),
      'Eksaminurk nagu Harno A2 rääkimise 2. osas (ideekaart: üks küsib, teine vastab, siis vahetage), 9 min. Pildil on kaks ideekaarti märksõnade ja ikoonidega (kus, millal, kui tihti, hind, kodutöö). Küsija ei näe partneri kaarti. Küsimus ja vastus täislausega (Kus vestlusklubi on? — Vestlusklubi on raamatukogu kohvikus.). Paranda ainult kursusel / klubis ja …-ti. Üks-ühele: õpetaja on kõigepealt B, siis A. „Sinu kord”: õpilane ütleb lõpus, kumb sobib talle ja miks. Kui aega on, vahetage kaardid ja räägite teist korda kiiremini.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('066_t_call', 'Kõne kultuurimajja.', 'A helistab ja paneb end kursusele kirja. B on infolauas. Vahetage.',
        'Sina tahad õppida. Helista kultuurimajja. Ütle oma nimi ja mis kursusele sa tahad tulla. Küsi: Mis päevadel ja mis kell on tunnid? Kus? Kas õpikut on vaja osta? Ütle, millal sa saad tulla.',
        'Sina töötad infolauas. Vaata kultuurimaja kuulutust. Küsi helistaja nimi ja telefon. Küsi: Kas te käite päeval tööl? Kas teil on vahetused? Paku sobiv kursus või rühm ja ütle päevad, kellaaeg ja ruum.',
        [], []), {
        taskType: 'phone',
        support: ['Tere! Ma tahan end registreerida … kursusele.', 'Mis päevadel tunnid on?', 'Ma saan tulla …-ti.'],
        stretch: 'Küsi ka: mis juhtub, kui ma ühte tundi tulla ei saa?',
      }), { task: 'S04', main: true, level: 4 }),
      'Põhiülesanne, 10 min: kõne infolauda. A ja B istuvad seljaga teineteise poole (nagu telefonis). A ütleb, mis kursusele ta tahab, ja küsib päevi, kellaaega, kohta ja õpikut; B küsib nime, telefoni ja tööaega ning pakub kuulutuse järgi sobiva kursuse või rühma (õhtune vahetus → laupäeva rühm B). Siis vahetage. Üks-ühele: õpetaja on infolauas ja räägib alguses natuke kiiresti — õpilane küsib, kuni kõik on selge. Paranda ainult kursusele (kuhu?), tundi ja …-ti. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: küsimus puudumise kohta.'),
      half(homeTask(teach(v6(tag(B.examWriting('066_t_home', 'Kodus: minu eesti keele võrgustik.', 'Leia päris eesti keele kursus. Kirjuta 25–40 sõna. Harjuta → moodul 14.', 'teade', {
        situation: 'Ava Integratsiooni Sihtasutuse leht (https://www.integratsioon.ee) või Keeleklikk (https://www.keeleklikk.ee) ja leia üks eesti keele kursus. Kirjuta meediapäevikusse.',
        points: ['mis lehte sa vaatasid', 'mis kursus see on', 'kus ja millal (või internetis)', 'kas see sobib sulle ja miks'],
        words: [25, 40],
      }), { task: 'W12' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise päris eestikeelse kursuste lehe (lehte sisse ei kopeerita) ja kirjutab neli punkti ühe päris kursuse kohta, kasutades käin kursusel, …-ti, kaks korda nädalas. Järgmise tunni „Mäletad?” küsib, mis kursuse ta leidis. Harjuta → moodul 14: kursusel / kursusele / kursuselt, tunnis / tundi / tunnist, esmaspäeviti, õhtuti (10 min).'))),
      half(exitCheck(tag(B.speaking('066_t_exit', 'Väljumine: minu õppimine.', 'Ütle 30 sekundiga: kus, millal ja miks sa õpid?', [
        'Kus sa käid? Mis päevadel? Kui tihti? Miks?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('066_t_self', ['Leian kuulutusest kursuse aja, koha ja hinna.', 'Ütlen: käin kursusel, lähen tundi, tulen tunnist, esmaspäeviti.', 'Helistan infolauda ja registreerun kursusele.'], 'Tund 66 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („infolaud”) ütleb, kas ta sai kõigest aru. Õpilane kirjutab ühe lause (…-ti käin ma …-l.) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 067 reading → writing: asking for help (message to a classmate who answers)
  'a2-067': retire(OLD['a2-067'], {
    title: 'Palun korrake!',
    canDo: 'Ma loen nõuandeid, palun abi, kui ma ei saa aru, ja kirjutan pärast puudumist kursusekaaslasele sõnumi, millele ta vastab.',
    teacherPage: P067,
    discover: [
      teach(tag(v6(B.vocab('067_d_vocab', 'Tunni sõnad.', ['aru saama — понимать', 'kordama — повторять', 'tähendama — значить', 'selgitama — объяснять', 'näide — пример', 'aeglaselt — медленно', 'paluma — просить', 'puuduma — отсутствовать', 'sõnum — сообщение', 'kursusekaaslane — однокурсник']),
        { review: ['juhis', 'unustama', 'helistama'] }), { topic: ['aru', 'saama', 'saanud', 'kordama', 'korda', 'korrake', 'korrata', 'tähendama', 'tähendab', 'selgitama', 'selgita', 'selgitage', 'selgitada', 'näide', 'näite', 'aeglaselt', 'aeglasemalt', 'tahvel', 'tahvlile', 'kursusekaaslane', 'kursusekaaslasele', 'kursusekaaslast', 'puuduma', 'puudusid', 'sõnum', 'paluma', 'paluda', 'palun', 'nõuanded', 'meelega'] }), planNote(P067)),
      teach(tag(B.reading('067_d_tips', 'Eksaminurk: kui sa ei saa aru.', 'Enne ennusta: mida sina ütled? Siis loe ja vasta lühidalt.', 'Kui sa tunnis aru ei saa',
        'Keelt õppides ei saa keegi kõigest aru. See on normaalne. Halb on ainult üks asi. Sa ütled „jah”, aga ei tea, mida teha.\n\nÕpetaja räägib liiga kiiresti? Ütle siis nii. „Palun rääkige aeglasemalt.” Sa ei kuulnud? Ütle siis nii. „Vabandust, palun korrake.” Sa ei tea sõna? Küsi siis nii. „Mida see sõna tähendab?” Või küsi nii. „Kas te saate näite tuua?”\n\nJuhis on raske? Ära karda. Küsi õpetajalt. „Mida me peame tegema?” Võid paluda ka nii. „Palun kirjutage see tahvlile.” Uued sõnad kirjuta kohe vihikusse. Korda neid õhtul.\n\nSa olid haige ja puudusid tunnist? Ära unusta kursusekaaslast. Helista talle või kirjuta sõnum. Küsi, mida tunnis tehti ja mis on kodutöö.\n\nKa poes ja tööl võid nii öelda. „Ma õpin eesti keelt. Palun rääkige aeglasemalt.” Enamik inimesi aitab hea meelega.',
        [['Mis on keeleõppes normaalne?', 'keegi ei saa kõigest aru|et keegi ei saa kõigest aru|kõigest aru mitte saada'], ['Mis on halb?', 'öelda jah, aga mitte aru saada|kui ütled jah, aga ei tea, mida teha|öelda jah|sa ütled jah, aga ei tea, mida teha|kui sa ütled jah, aga ei tea'], ['Mida öelda, kui õpetaja räägib liiga kiiresti?', 'Palun rääkige aeglasemalt|rääkige aeglasemalt'], ['Mida öelda, kui sa ei kuulnud?', 'Vabandust, palun korrake|palun korrake|korrake'], ['Mida küsida, kui sa ei tea sõna?', 'Mida see sõna tähendab|Kas te saate näite tuua|Mida see sõna tähendab?'], ['Mida võid paluda, kui juhis on raske?', 'kirjutada tahvlile|Palun kirjutage see tahvlile|et õpetaja kirjutab tahvlile'], ['Mida teha uute sõnadega?', 'kirjutada vihikusse ja korrata|kirjuta vihikusse|korda õhtul|kirjutada vihikusse'], ['Kellele kirjutada, kui sa puudusid tunnist?', 'kursusekaaslasele|kaaslasele'], ['Mida teeb enamik inimesi poes ja tööl?', 'aitab|aitavad|aitab hea meelega|aitavad hea meelega']], 'g_read'), { task: 'R13', harno: 'R4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 4. osas, 9 min, ilma abita: nõuannete leht ≈ 140 sõna nagu eksamil, üheksa küsimust (eksamil on samad küsimused valikvastustega A, B, C). Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane kaks lauset, mida tema ütleb, kui ta ei saa aru; siis loeb ja kontrollib, kas tema lause on tekstis. Siis joonib õpilane alla kõik palved (rääkige, korrake, kirjutage) ja küsimused (Mida …? Kas te saate …?) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: juhis, unustama, helistama (tund 64).'),
      half(teach(tag(v6(B.writing('067_d_try', 'Proovi: mida sa ütled?', 'Õpetaja räägib kiiresti. Kirjuta kaks palvet.', [2, 2]), { lines: 2 }), { task: 'W10', level: 3 }),
      'Lugemistund, 1. katse enne Märka-kasti (3 min): õpilane kirjutab kaks palvet ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „korrage”, „Kas te saate korrake?”); pärast lünkade ülesannet parandab õpilane need ise (korrake, Kas te saate korrata?).')),
      half(B.notice('067_d_notice', 'Märka: palun korrake!', [
        'Sõbrale: **korda** · **räägi** aeglasemalt · **kirjuta** · **selgita**',
        'Teie (viisakas): **korrake** · **rääkige** aeglasemalt · **kirjutage** · **selgitage**',
        'Kas te saate + da-vorm: Kas te saate seda **korrata**? … **selgitada**? … **kirjutada**?',
        'Sõna: **Mida** see sõna **tähendab**? Kuidas see on eesti keeles?',
        'Vene keeles „повторите, пожалуйста” — eesti keeles palun korrake (teie-vorm).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('067_p_gaps', 'Palu abi.', 'Loe olukorda. Kirjuta palve õiges vormis.', [
        'Õpetaja räägib kiiresti. Sa ütled: Palun [rääkige] aeglasemalt! (rääkima)',
        'Sa ei kuulnud küsimust. Sa ütled õpetajale: Palun [korrake]! (kordama)',
        'Sõber räägib kiiresti. Sa ütled talle: Palun [räägi] aeglasemalt! (rääkima)',
        'Sa ei kuulnud sõpra. Sa ütled: [Korda] palun! (kordama)',
        'Arst ütleb pika sõna. Sa küsid: Kas te saate seda [korrata]? (kordama)',
        'Sa ei tea sõna „tähtaeg”. Sa küsid: [Mida] see sõna [tähendab]? (mis?, tähendama)',
        'Õpetaja ütles uue reegli. Kas te saate seda [selgitada]? (selgitama)',
        'Ma ei näe hästi. Palun [kirjutage] see tahvlile! (kirjutama)',
        'Kolleeg ütleb numbri kiiresti. Sa ütled: [Kirjuta] see mulle üles! (kirjutama)',
        'Sinu kord: Tunnis ma ütlen: Palun [korrake|rääkige|kirjutage|selgitage] … (sinu palve)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.speaking('067_p_pron', 'Hääldusnurk: viisakas palve.', 'Ütle laused õpetajaga kaasa. Hääl läheb lõpus alla.', [
        'Vabandust, ma ei saanud aru.',
        'Palun korrake.',
        'Kas te saate seda selgitada?',
        'Sinu kord: palu kaaslaselt abi oma lausega.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'intonatsioon' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, intonatsioon ja varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa, kaks korda. Eesti palve ja Kas-küsimus lähevad lõpus alla (mitte üles nagu vene küsimuses); viisakaks teeb sõna (palun, vabandust, Kas te saate …?), mitte kõrge hääl. Rõhk on esimesel silbil (KORrake, SELgitada, VAbandust). Lõpus „Sinu kord”: õpilane palub kaaslaselt abi oma lausega.')),
      teach(tag(B.rolecards('067_p_pair', 'Paaris: ma ei saanud aru.', 'A loeb kiiresti, B palub abi. Siis vahetage.',
        'Loe kiiresti: „Homme on tund ruumis 12, kell 17.45. Võtke kaasa õpik ja vihik. Kodutöö on leheküljel 34.” Korda, kui B palub. Siis kuula B kaarti ja palu abi vähemalt kolm korda.',
        'Palu A-lt abi vähemalt kolm korda (korrake, rääkige aeglasemalt, kirjutage). Siis ütle info tagasi. Siis loe kiiresti: „Reedel tundi ei ole. Kontroll on esmaspäeval kell 18, ruumis 4.”',
        [], []), { task: 'S10', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja loeb kiiresti, siis vahetus). Kuulaja palub abi vähemalt kolm korda ja ütleb info lõpus tagasi (Homme on tund ruumis 12, kell viisteist minutit kuus läbi? — Ei, kolmveerand kuus.). Paranda ainult korrake / rääkige ja Kas te saate + da-vorm. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('067_t_msg', 'Sõnum kursusekaaslasele.', 'Sa puudusid tunnist. Kirjuta kursusekaaslasele 30–50 sõna.', 'teade', {
        situation: 'Sa olid haige ja ei olnud eile eesti keele tunnis. Kirjuta kursusekaaslasele sõnum. Ta loeb selle ja vastab sulle.',
        points: ['miks sa tunnis ei olnud', 'küsi, mida tunnis tehti ja mis on kodutöö', 'küsi ühe sõna tähendust', 'palu tal saata kodutöö pilt'],
        words: [30, 50],
      }), {
        taskType: 'message', peerReply: true, realAddressee: 'kursusekaaslane, kes loeb sõnumi ja vastab sulle',
        support: ['Tere! Ma ei olnud eile tunnis, sest …', 'Mida te tunnis tegite?', 'Mida tähendab sõna …?'],
        stretch: 'Paku ka, kuidas sina saad teda järgmisel nädalal aidata.',
      }), { task: 'W04', main: true, level: 4 }),
      'Põhiülesanne, 10 min, igaüks ise: sõnum kursusekaaslasele (miks ma tunnis ei olnud, mida tehti, mis on kodutöö, ühe sõna tähendus, palve). Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad ja kaaslane vastab nagu tunnis olnud inimene — pildil on tahvel eilse tunniga (tekst, kodutöö, uus sõna tähtaeg). Üks-ühele: õpetaja on kaaslane. Kontrolli: Mida …?, Kas sa saad / te saate + da-vorm, palun + käsk. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: abi pakkumine.'),
      half(teach(tag(v6(B.writing('067_t_reply', 'Vasta kaaslasele.', 'Loe kaaslase sõnumit. Vaata tahvlit. Vasta 2–3 lausega.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R15', level: 3 }),
      'Kaaslase sõnum kui lugemistekst, 5 min: õpilane loeb kaaslase sõnumi tähenduse pärast ja vastab tema küsimustele tahvli pildi järgi (Eile lugesime teksti „Kui sa tunnis aru ei saa”. Kodutöö on leheküljel 34, ülesanne 5. Tähtaeg tähendab …). Kui ta ei leia sõnumist küsimust, on sõnumis punkt puudu — see on kirjutajale tagasiside. Kirjutaja loeb vastuse ja parandab väljumisel ühe lause.')),
      half(homeTask(teach(tag(B.speaking('067_t_home', 'Kodus: kui ma ei saa aru.', 'Salvesta 45 sekundit: kuidas sa palud abi. Harjuta → moodul 14.', [
        'Mida sa ütled tunnis, poes ja arsti juures, kui sa ei saa aru? Ütle viis lauset.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija ütleb viis oma palvet kolmes kohas (tunnis, poes, arsti juures), sina- ja teie-vormis. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 14: korda / korrake, räägi / rääkige, kirjuta / kirjutage, Kas te saate + da-vorm, Mida see sõna tähendab? (10 min).'))),
      half(exitCheck(tag(v6(B.writing('067_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks sõnumi lause uuesti, kaaslase vastuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('067_t_self', ['Leian tekstist, mida öelda, kui ma ei saa aru.', 'Kirjutan ja ütlen: korrake, rääkige aeglasemalt, Kas te saate seda korrata?', 'Kaaslane saab mu sõnumist aru ja vastab.'], 'Tund 67 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas sõnumist sai aru. Õpilane kirjutab ühe lause (Palun …-ge …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 068 listening → speaking: learning plans (ranking, hidden information)
  'a2-068': retire(OLD['a2-068'], {
    title: 'Ma tahan rohkem rääkida',
    canDo: 'Ma saan vestlusest aru, kes kuidas keelt õpib, ütlen, mida ma tahan ja hakkan tegema, ning lepin kaaslasega kokku meie kahe nädala plaani.',
    teacherPage: P068,
    discover: [
      teach(tag(v6(B.vocab('068_d_vocab', 'Tunni sõnad.', ['eesmärk — цель', 'plaan — план', 'proovima — пробовать', 'hakkama — начинать', 'harjutama — упражняться', 'raadio — радио', 'raamatukogu — библиотека', 'keelekohvik — языковое кафе', 'sari — сериал', 'õpisõber — партнёр по учёбе']),
        { review: ['töögraafik', 'kuulutus', 'vahetus'] }), { topic: ['eesmärk', 'eesmärgi', 'plaan', 'plaani', 'harjutama', 'harjutan', 'harjutada', 'proovima', 'proovin', 'proovib', 'hakkama', 'hakkan', 'hakkab', 'hakkate', 'keelekohvik', 'keelekohvikus', 'keelekohvikusse', 'sari', 'sarja', 'raamatukogu', 'raamatukogus', 'õpisõber', 'õpisõbraga', 'subtiitrid', 'subtiitritega', 'lasteraamatuid', 'lasteraamat', 'sõnamängu', 'sõnamäng', 'lugemisring'] }), planNote(P068)),
      twice(teach(tag(B.examListen('068_d_friends', 'Eksaminurk: kuidas sa õpid?', 'Kuula vestlust kaks korda. Ühenda, kes mida teeb.', 'match', [
        'Kärt: Andres, tere! Kas sa käid ikka eesti keele kursusel?',
        'Andres: Ei käi. Minu töögraafik muutus, mul on nüüd õhtune vahetus. Ma ei jõua õhtul tundi.',
        'Kärt: Kahju! Kuidas sa nüüd õpid?',
        'Andres: Ma kuulan igal hommikul bussis raadiot. Ja ma tahan rohkem rääkida, nii et hakkan laupäeviti keelekohvikus käima.',
        'Kärt: Tore! Minu vend õpib teistmoodi. Ta vaatab igal õhtul eesti sarja.',
        'Andres: Kas ta saab aru?',
        'Kärt: Alguses ei saanud. Nüüd vaatab ta eestikeelsete subtiitritega ja kirjutab uued sõnad vihikusse.',
        'Andres: Minu naine proovib lugeda lasteraamatuid. Need on lühikesed ja pildid aitavad.',
        'Kärt: Hea mõte. Ma tahan ka rohkem lugeda. Raamatukogus on lihtsas eesti keeles raamatuid.',
        'Andres: Ja mida sa veel teed?',
        'Kärt: Mul on õpisõber, Liina. Me harjutame kaks korda nädalas telefonis, ainult eesti keeles.',
        'Andres: Ja kui sa ei tea sõna?',
        'Kärt: Siis ma küsin: „Mida see tähendab?” Liina selgitab. Ja ma kirjutan iga päev kolm lauset oma päevast.',
        'Andres: Minu kolleeg Igor mängib telefonis sõnamängu. Kümme minutit päevas.',
        'Kärt: Kas see aitab?',
        'Andres: Tema arvates küll. Aga ta ütleb, et rääkida on ikka raske.',
        'Kärt: Siis tulge koos keelekohvikusse! Mina tulen ka. Ma nägin kuulutust: laupäeval kell kaksteist, raamatukogus.',
        'Andres: Kokku lepitud!',
      ], [
        ['Andres ei jõua enam tundi, sest', 'tal on õhtune vahetus'],
        ['Andres kuulab raadiot', 'igal hommikul bussis'],
        ['Laupäeviti hakkab Andres', 'käima keelekohvikus'],
        ['Kärdi vend', 'vaatab igal õhtul eesti sarja'],
        ['Andrese naine', 'proovib lugeda lasteraamatuid'],
        ['Kärt tahab ka', 'rohkem lugeda'],
        ['Kärt ja Liina', 'harjutavad kaks korda nädalas telefonis'],
        ['Kärt kirjutab iga päev', 'kolm lauset'],
        ['Andrese kolleeg', 'mängib telefonis sõnamängu'],
        ['Keelekohvik on', 'laupäeval raamatukogus'],
        ['Liina', 'selgitab Kärdile sõnu'],
        ['Igori arvates on ikka raske', 'rääkida'],
      ], 'g_listen'), { task: 'L09', harno: 'L4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 4. osas: kahe sõbra vestlus isiklikust elust (≈ 2 min), kaksteist paari ühendada, kaks korda. 9–10 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne vasak tulp. Kuula, kes ja mida teeb.” Esimesel korral ühendab õpilane kindlad paarid, teisel korral ülejäänud. Siis loe stsenaariumist kõik „tahan …”, „proovib …” ja „hakkan …” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: kuulutus (tund 62), töögraafik ja vahetus (tund 63). Uus salvestus (068_d_friends).')),
      half(B.notice('068_d_notice', 'Märka: tahan rääkida, hakkan käima', [
        'Tahan / proovin + da-vorm: ma **tahan** **rääkida** · ma **proovin** **lugeda**',
        'Hakkan + ma-vorm (tulevik): ma **hakkan** **käima** · ta **hakkab** **kuulama**',
        'Eitus: ma ei taha, ma ei hakka',
        'Vene keeles „я буду ходить” — eesti keeles ma hakkan käima (hakkama + ma-vorm).',
      ])),
      half(teach(tag(v6(B.writing('068_d_try', 'Proovi: mida sa tahad?', 'Kirjuta kaks lauset: mida sa tahad ja hakkad tegema.', [2, 2]), { lines: 2 }), { task: 'W11', level: 3 }),
      'Kuulamistund, 1. katse pärast Märka-kasti (3 min): õpilane kirjutab ilma abita kaks lauset. Õpetaja kirjutab tahvlile kaks nähtud vormi (nt „tahan rääkima”, „hakkan käia”); pärast lünkade ülesannet parandab õpilane need ise (tahan rääkida, hakkan käima).')),
    ],
    practice: [
      half(tag(B.gaps('068_p_gaps', 'Tahan, proovin, hakkan.', 'Mida sa tahad või hakkad tegema? Kirjuta tegusõna.', [
        'Rääkimine on sulle raske. Sa tahad rohkem [rääkida]. (rääkima)',
        'Ma ostsin lasteraamatu. Ma [proovin] seda lugeda. (proovima)',
        'Raamat on lihtne. Sa proovid seda [lugeda]. (lugema)',
        'Keelekohvik on laupäeviti. Ma [hakkan] seal käima. (hakkama)',
        'Sinu sõber [hakkab] igal õhtul sarja vaatama. (hakkama)',
        'Bussis on aega. Ma hakkan igal hommikul raadiot [kuulama]. (ma kuulan)',
        'Sinu õde hakkab septembris kursusel [käima]. (ta käib)',
        'Sõnu on palju. Ma tahan iga päev viis sõna [õppida]. (õppima)',
        'Sul on uus õpisõber. Sa [tahad] temaga telefonis rääkida. (tahtma)',
        'Sinu kord: Järgmisel nädalal ma [tahan|proovin|hakkan] … (sinu plaan)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.choice('068_p_pron', 'Hääldusnurk: õ, ä, ö või ü?', 'Kuula. Mis täht on sõnas? Vali ja ütle järele.', [
        ['Sõna 1', 'sõna', 'sona'],
        ['Sõna 2', 'käin', 'kain'],
        ['Sõna 3', 'kööki', 'kooki'],
        ['Sõna 4', 'üks', 'uks'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, täishäälikud. Ütle igast reast võtmes oleva sõna (sõna, käin, kööki, üks); õpilane valib. Näita suu kuju: õ — huuled laiad, keel taga (mitte „ы”, mitte o); ä — suu lahti, nagu vene „э” laiemalt; ö — huuled ümarad nagu o, keel ees nagu e; ü — huuled ümarad nagu u, keel ees. Siis varjutamine: loe „Ma õpin õhtuti ja räägin kaks korda nädalas.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.speaking('068_p_say', 'Paaris: kuidas sa õpid?', 'Vaata pilti. Küsi kolmelt kaaslaselt. Kes tahab kõige rohkem?', [
        'Mida sa tahad eesti keeles paremini osata?',
        'Mida sa proovid lugeda või vaadata?',
        'Mida sa hakkad järgmisel nädalal tegema?',
      ], [45, 75]), { task: 'S06', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpilane küsib õpetajalt kolm korda, õpetaja vastab iga kord teise inimesena). Pildil on kuus õppimise viisi ikoonidega (raadio, sari, raamat, telefon, keelekohvik, sõnamäng): vastaja näitab pildile ja vastab täislausega (Ma hakkan hommikuti raadiot kuulama.). Paranda ainult tahan / proovin + da ja hakkan + ma. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('068_t_plan', 'Meie kahe nädala plaan.', 'Valige koos neli tegevust. Pange need järjekorda: 1 on kõige parem.',
        'Sinu nädal: sa töötad E–R kella seitsmest kolmeni, õhtud on vabad. Sa tahad rohkem rääkida. Sinu kaardil on neli võimalust: keelekohvik laupäeval kell 12; eesti keele klubi kolmapäeval kell 18; eesti sari igal õhtul; raadio igal hommikul bussis. Räägi B-le oma võimalustest ja küsi tema omi.',
        'Sinu nädal: sa töötad E–R kella kolmest üheteistkümneni, hommikud on vabad. Sa tahad rohkem lugeda ja kirjutada. Sinu kaardil on neli võimalust: lasteraamat 15 minutit päevas; kiri õpisõbrale kord nädalas; raamatukogu lugemisring teisipäeval kell 11; sõnamäng telefonis iga päev. Räägi A-le oma võimalustest ja küsi tema omi.',
        [], []), {
        taskType: 'ranking', hiddenInfo: true,
        support: ['Ma tahan …, sest …', 'Kas sa saad …-ti?', 'Me hakkame … kord nädalas.'],
        stretch: 'Ütle, mis on teie plaanis kõige tähtsam ja miks.',
      }), { task: 'S03', main: true, level: 4 }),
      'Kahe nädala plaan varjatud infoga, 12 min. A ja B ei näita kaarti: kumbki räägib oma neljast võimalusest ja tööajast, siis valivad nad koos neli tegevust (kaks sobivad mõlemale, kaks igaühele oma) ja panevad need järjekorda. VARJATUD INFO (ütle alles siis, kui paar on kokku leppinud; kaartidel seda ei ole): „Raamatukogu helistas — järgmisel laupäeval on keelekohvik kinni, aga pühapäeval kell 12 on lugemisring.” Paar muudab plaani ja ütleb, mida nad selle asemel hakkavad tegema. Üks-ühele: õpetaja on B. Paranda ainult tahan + da ja hakkan + ma. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kõige tähtsam ja miks.'),
      half(homeTask(teach(tag(B.examWriting('068_t_home', 'Kodus: minu kahe nädala plaan.', 'Kirjuta oma plaan 30–40 sõna. Harjuta → moodul 14.', 'jutt', {
        situation: 'Kirjuta oma kahe nädala õppeplaan. Tunnis loeb seda kaaslane.',
        points: ['mida sa tahad paremini osata', 'mida sa hakkad tegema ja millal', 'mida sa proovid esimest korda'],
        words: [30, 40],
      }), { task: 'W06' }),
      'Kodune kirjutamine: õppija kirjutab oma päris kahe nädala plaani (tahan …-da, hakkan …-ma, proovin …-da). Tunnis 69 loeb kaaslane plaani ja ütleb, mis on selles kõige parem; tunni 69 kodune salvestus on sama plaan suuliselt. Harjuta → moodul 14: tahan / proovin + da-vorm, hakkan / hakkab + ma-vorm (10 min).'))),
      half(exitCheck(tag(B.speaking('068_t_exit', 'Väljumine: meie plaan.', 'Ütle 30 sekundiga: mida te hakkate tegema ja millal?', [
        'Mida me hakkame tegema? Millal? Mida ma tahan veel proovida?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('068_t_self', ['Saan vestlusest aru, kes kuidas õpib.', 'Ütlen: tahan rääkida, proovin lugeda, hakkan käima.', 'Lepin kaaslasega kokku meie plaani.'], 'Tund 68 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas plaan oli selge. Õpilane kirjutab ühe lause (Ma hakkan …-ma.) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 069 listening → writing: habits (mediation from a business card, W1; the module's last teaching lesson)
  'a2-069': retire(OLD['a2-069'], {
    title: 'Iga päev natuke',
    canDo: 'Ma saan raadiosaatest aru, kuidas iga päev natuke õppida, ütlen, kui tihti ma midagi teen, ja kirjutan visiitkaardi järgi sõbrale keelekohvikust.',
    teacherPage: P069,
    discover: [
      teach(tag(v6(B.vocab('069_d_vocab', 'Tunni sõnad.', ['nõuanne — совет', 'kalender — календарь', 'korraga — за один раз', 'vähemalt — по крайней мере', 'minut — минута', 'laul — песня', 'kord — раз', 'visiitkaart — визитка']),
        { review: ['tööpäev', 'hilinema', 'töögraafik'] }), { topic: ['nõuanne', 'nõuannet', 'harjumus', 'harjumused', 'kalender', 'kalendrisse', 'korraga', 'väsinud', 'vähemalt', 'visiitkaart', 'visiitkaarti', 'visiitkaardi', 'juhendaja', 'keelekohvik', 'keelekohvikus', 'iga', 'igal', 'kord', 'korda', 'nädalas', 'kuus', 'hommikuti', 'esmaspäeviti', 'etteütlus'] }), planNote(P069)),
      twice(teach(tag(B.listening('069_d_tips', 'Raadio: iga päev natuke.', 'Kuula saadet kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Saatejuht: Tere, kuulajad! Täna on saates keeleõpetaja Helen Rand. Helen, kuidas õppida keelt, kui aega on vähe?',
        'Helen: Tere! Paljud ütlevad: mul on pikk tööpäev ja õhtul olen väsinud. Aga keelt ei pea õppima kolm tundi korraga. Parem on iga päev natuke.',
        'Helen: Esimene nõuanne: kuula raadiot igal hommikul, kui sõidad tööle. Kakskümmend minutit bussis on hea aeg. Kui buss hilineb, kuula veel ühte laulu.',
        'Helen: Teine nõuanne: korda sõnu igal õhtul enne magamist. Ainult kümme minutit, aga iga päev.',
        'Helen: Kolmas: räägi eesti keeles vähemalt kord nädalas. Paljudes linnades on keelekohvik. Seal ei pea kartma, sest kõik õpivad.',
        'Helen: Neljas: kirjuta kõik kalendrisse. Telefon ütleb sulle, millal on aeg. Kui sul on vahetustega töö, vaata kõigepealt oma töögraafikut.',
        'Helen: Viies: leia õpisõber. Helista talle kaks korda nädalas ja räägi ainult eesti keeles. Kümme minutit on juba hea.',
        'Helen: Ja viimane: kui ühel päeval ei jõua, ära ole kurb. Järgmisel päeval alusta uuesti. Iga päev natuke on parem kui üks pikk päev.',
        'Saatejuht: Aitäh, Helen! Head õppimist, kuulajad!',
      ], ['Keelt ei pea õppima kolm tundi [korraga].', 'Raadiot kuula igal [hommikul], kui sõidad tööle.', 'Bussis on hea aeg [kakskümmend|20] minutit.', 'Sõnu korda igal [õhtul] enne magamist.', 'Sõnu korda ainult [kümme|10] minutit.', 'Eesti keeles räägi vähemalt kord [nädalas].', 'Paljudes linnades on [keelekohvik].', 'Kõik kirjuta [kalendrisse].', 'Kui sul on vahetustega töö, vaata oma [töögraafikut|graafikut].', 'Õpisõbrale helista kaks korda [nädalas].', 'Kui ühel päeval ei jõua, alusta [järgmisel] päeval uuesti.', 'Iga päev natuke on parem kui üks pikk [päev].'], 'g_listen'), { task: 'L03', level: 3 }),
      'Tunni sisend, 8 min, ilma abita: raadiosaade (≈ 90 s), kaksteist lünka, kaks korda. Kuulamisstrateegia (küsimused enne): „Loe enne lüngad. Kuula, kui tihti ja kui kaua.” Esimesel korral kirjutab õpilane kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kõik ajaväljendid (iga päev, igal hommikul, igal õhtul, kord nädalas) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: tööpäev (tund 64), hilinema (tund 57), töögraafik (tund 63). Uus salvestus (069_d_tips); vana 069_d_radio jääb alles.')),
      B.notice('069_d_notice', 'Märka: iga päev, igal õhtul', [
        'Kui tihti? **iga päev** · **iga nädal**',
        'Millal? **igal hommikul** · **igal õhtul**',
        '**kord nädalas** · **kaks korda nädalas** · **kord kuus**',
        'iga esmaspäev = **esmaspäeviti** · iga hommik = **hommikuti**',
        'Vene keeles „два раза в неделю” — eesti keeles kaks korda nädalas (nädal → nädalas).',
      ], 'half'),
      half(teach(tag(B.speaking('069_d_try', 'Proovi: kui tihti?', 'Ütle kaaslasele kolm lauset: mida sa teed ja kui tihti.', [
        'Mida sa teed iga päev? Mida kord nädalas?',
      ], [30, 45]), { task: 'S12', level: 3, fluency: true }),
      'Mooduli viimane tund, 1. katse pärast Märka-kasti, ilma valmis lauseteta (3 min): õpilane ütleb oma sõnadega kolm lauset. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „iga õhtul”, „kaks korda nädal”); pärast lünkade ülesannet parandab õpilane need ise (igal õhtul, kaks korda nädalas).')),
    ],
    practice: [
      half(tag(B.gaps('069_p_gaps', 'Kui tihti?', 'Loe olukorda. Kirjuta, kui tihti või millal.', [
        'Sa kuulad raadiot, kui sõidad hommikul tööle. Sa kuulad [igal hommikul|hommikuti]. (hommik)',
        'Ma kordan sõnu enne magamist. Ma kordan [igal õhtul|õhtuti]. (õhtu)',
        'Sa õpid seitse päeva nädalas. Sa õpid [iga päev]. (päev)',
        'Keelekohvik on ainult laupäeviti. See on [kord nädalas]. (1 × nädal)',
        'Sinu tunnid on teisipäeval ja reedel. Need on [kaks korda nädalas]. (2 × nädal)',
        'Ma maksan kursuse eest ühe korra igas kuus. Ma maksan [kord kuus]. (kuu)',
        'Sinu vestlusklubi on iga esmaspäev. See on [esmaspäeviti]. (esmaspäev)',
        'Ma loen bussis uudiseid iga hommik. Ma loen [hommikuti|igal hommikul]. (hommik)',
        'Sa saad uue kodutöö igal nädalal. Kodutöö on [iga nädal|igal nädalal]. (nädal)',
        'Sinu kord: Ma õpin eesti keelt [iga päev|igal õhtul|igal hommikul|kord nädalas|kaks korda nädalas|esmaspäeviti|hommikuti|õhtuti] … (sinu harjumus)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.speaking('069_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi õpetajaga samal ajal. Korda iga lauset kaks korda.', [
        'Igal hommikul kuulan ma raadiot.',
        'Kord nädalas käin ma keelekohvikus.',
        'Iga päev kirjutan ma kolm lauset.',
        'Sinu kord: ütle sama mustriga oma harjumus.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (Igal HOmmikul, KEElekohvikus); kui ajaväljend on lause alguses, tuleb tegusõna kohe järgmisena (Igal hommikul kuulan ma …). Lõpus „Sinu kord”: õpilane ütleb sama mustriga oma harjumuse.')),
      teach(tag(B.dictation('069_p_dict', 'Etteütlus: minu harjumused.', 'Kuula iga lauset kaks korda ja kirjuta see vihikusse.', [
        'Igal hommikul kuulan ma raadiot.',
        'Õhtuti kordan ma uusi sõnu.',
        'Kord nädalas käin ma keelekohvikus.',
        'Me räägime kaks korda nädalas telefonis.',
        'Ma tahan rohkem rääkida.',
      ], 5), { task: 'L08' }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: igal (l), hommikul (mm), õhtuti (õ, h), kordan (rd), keelekohvikus (ee, h), nädalas (ä), räägime (ää), rääkida. Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag({ ...B.adsmatch('069_p_match', 'Mis sulle sobib?', 'Loe olukorda. Kirjuta sobiva võimaluse täht.', [
        ['A. Keelekohvik', 'Kord nädalas, laupäeviti kell 12–14, raamatukogus.'],
        ['B. Raadio', 'Uudised lihtsas eesti keeles iga päev kell 8, kümme minutit.'],
        ['C. Õpisõber', 'Kaks korda nädalas telefonis, 20 minutit, ainult eesti keeles.'],
        ['D. Sõnamäng', 'Telefonis iga päev viis uut sõna, kümme minutit.'],
        ['E. Lugemisring', 'Kord kuus raamatukogus. Loeme ühe lühikese raamatu.'],
      ], [
        ['Sa sõidad igal hommikul kell kaheksa bussiga tööle.', 'B'],
        ['Sul on aega ainult kümme minutit õhtul enne magamist.', 'D'],
        ['Ma tahan rääkida, aga vaba on ainult laupäev.', 'A'],
        ['Sa tahad rääkida, aga õhtuti oled lastega kodus.', 'C'],
        ['Ma loen hea meelega, aga mul on aega ainult kord kuus.', 'E'],
        ['Sa tahad uusi sõnu, aga mitte kodust välja minna.', 'D'],
      ]), goal: 'g_use' }, { task: 'R01', level: 3 }),
      'Olukord ↔ võimalus (Harjuta = olukord + konstruktsioon), 5 min, ilma abita: õpilane loeb olukorra ja otsib mõtte, mitte ühe sõna (lapsed õhtul kodus → telefon, C). Võti: B, D, A, C, E, D. Siis ütleb õpilane ilma valmis lauseteta kaks lauset: mis sobib talle ja kui tihti ta seda teeb (Mulle sobib …, sest ma … igal …) — ja kirjutab ühe neist Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('069_t_card', 'Keelekohvik: kiri sõbrale.', 'Loe visiitkaarti. Kirjuta sõbrale 40–60 sõna.', 'kiri', {
        situation: 'Sinu sõber tahab rohkem eesti keelt rääkida. Sa leidsid visiitkaardi: KEELEKOHVIK „RÄÄGIME!” · linnaraamatukogu, 2. korrus · laupäeviti kell 12–14 · kohv 2 €, vesi tasuta · kontakt: Helen Rand, tel 5123 4567. Kirjuta sõbrale sellest kohast.',
        points: ['mis see on ja kus see on', 'millal ja kui tihti', 'kellele helistada', 'millal te koos lähete'],
        words: [40, 60],
      }), {
        taskType: 'mediation', realAddressee: 'sõber, kes tahab rohkem eesti keelt rääkida ja loeb sinu kirja',
        support: ['mis · kus · millal · kui tihti · kontakt · koos'],
        stretch: 'Lisa üks raadio nõuanne: kuidas iga päev natuke õppida.',
      }), { task: 'W07', harno: 'W1', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk nagu Harno A2 kirjutamise 1. osas (tekst visiitkaardi järgi, neli punkti; eksamil vähemalt 25 sõna, siin 40–60), 10 min, igaüks ise, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad. Visiitkaart on pildil ja juhises. Õpilane ei kopeeri kaarti, vaid kirjutab lausetega (Laupäeviti kell kaksteist on raamatukogus keelekohvik.) ja lisab, millal nad koos lähevad. Siis loeb kaaslane kirja nagu sõber ja ütleb, kas ta teab nüüd: kus, millal, kellele helistada. Üks-ühele: õpetaja on sõber. Kontrolli: ajaväljendid (laupäeviti, kord nädalas), kus-vorm (raamatukogus, teisel korrusel), tahan / hakkan. Lisaväljakutse: raadio nõuanne.'),
      half(homeTask(teach(tag(B.speaking('069_t_home', 'Kodus: minu kahe nädala plaan.', 'Salvesta 60 sekundit: mida sa teed ja kui tihti. Harjuta → moodul 14.', [
        'Mida sa hakkad tegema iga päev, igal õhtul ja kord nädalas? Mida sa tahad proovida?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib oma kahe nädala plaanist (tund 68) ilma paberita (iga päev …, igal õhtul …, kord nädalas …, hakkan …-ma). Tunnis kuulab õpetaja salvestuse enne kontrolli 14 ja küsib ühe küsimuse. Harjuta → moodul 14: iga päev, igal hommikul, igal õhtul, kord nädalas, kaks korda nädalas, kord kuus, esmaspäeviti, hommikuti (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('069_t_exit', 'Väljumine: üks lause veel.', 'Kirjuta üks kirja lause paremini, kaaslase märkuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('069_t_self', ['Saan raadiosaatest aru: mida, kui tihti, kui kaua.', 'Kirjutan ja ütlen: iga päev, igal õhtul, kord nädalas, hommikuti.', 'Sõber saab mu kirjast aru: kus, millal, kellele helistada.'], 'Moodul 14: õppimine, kool ja keel'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (sõber) ütleb, kas kirjast sai aru. Õpilane kirjutab ühe lause (Igal … ma …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 070 control 14: one sheet, four skills
  'a2-070': retire(OLD['a2-070'], {
    title: 'Kontroll 14 — õppimine ja keel',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen silte ja kirja, saan aru raadiosaatest ja häälsõnumist, kirjutan oma õppimisest ja räägin oma õppimisest; ma tean oma punkte ja lävendeid.',
    teacherPage: P070,
    discover: [
      teach(PART('070_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 13 (tund 65).` }), planNote(P070)),
      teach(tag(B.adsmatch('070_d_r3', 'Lugemine 1. Sildid ja teated.', 'Loe silte. Kirjuta olukorra juurde sobiv täht. (5 punkti)', [
        ['A. Raamatukogu uksel', 'Lugemissaal on lahti esmaspäevast reedeni kella kümnest seitsmeni, laupäeval kella kümnest kolmeni.'],
        ['B. Ruumi 4 uksel', 'Tänane eesti keele tund on ruumis 7. Ruumis 4 on koosolek.'],
        ['C. Infolauas', 'Registreerimine sügiskursustele kuni 25. augustini. Kursused on tasuta.'],
        ['D. Kohviku uksel', 'Laupäeval, 12. oktoobril keelekohvikut ei ole. Järgmine kord 19. oktoobril.'],
        ['E. Bussipeatuses', 'Buss 5 ei sõida 1.–3. oktoobrini. Kasuta bussi 18.'],
        ['F. Kooli koridoris', 'Kontroll on reedel. Võtke kaasa pastakas, telefon jääb kotti.'],
      ], [
        ['Sa tuled eesti keele tundi, aga ruumis 4 on palju võõraid inimesi.', 'B'],
        ['Sa tahad laupäeval kell neli raamatukogus lugeda.', 'A'],
        ['Sa tahad 2. oktoobril bussiga 5 kultuurimajja sõita.', 'E'],
        ['Sa tahad septembris uuele kursusele minna.', 'C'],
        ['Sa tahad 12. oktoobril keelekohvikus rääkida.', 'D'],
      ]), { harno: 'R3', task: 'R07' }),
      'Sildid ja teated nagu Harno A2 lugemise 3. osas (olukord ↔ silt), lühem (5 olukorda, 6 silti, F jääb üle). Iga õige vastus 1 punkt. Võti: B, A, E, C, D. Vastus tuleb mõttest, mitte ühest sõnast (laupäeval kell neli on lugemissaal juba kinni — A; septembris saab veel registreeruda — C). Varasemast: 3. olukord (buss ei sõida, moodul 12).'),
      teach(tag(B.cloze('070_d_r5', 'Lugemine 2. Kiri sõbrale.', 'Loe kirja. Vali iga lünga jaoks õige sõna. (5 punkti)', 'Tere, Merike!', [
        'Mul on uudis: ma käin nüüd eesti keele {*kursusel|kursusele|kursuselt}.',
        'Tunnid on {*teisipäeviti|teisipäev|teisipäevas} kell kuus.',
        'Õpetaja räägib kiiresti, aga ma ei karda. Ma ütlen: „Palun {*korrake|korda|kordama}!”',
        'Järgmisel kuul hakkan ma ka keelekohvikus {*käima|käia|käin}.',
        'Tööl olen ma {*kella kaheksast viieni|kell kaheksa viis|kella kaheksa viieni}, nii et õhtul on mul aega.',
        'Kirjuta, kuidas sul läheb!',
        'Kallistan, Ira',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Isiklik kiri nagu Harno A2 lugemise 5. osas, lühem (5 lünka, igas kolm valikut). Varasemast: 5. lünk (kella kaheksast viieni, moodul 13). Iga õige vastus 1 punkt. Kallistan — kiri sõbrale.'),
      teach(PART('070_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('070_t_l2b', 'Kuulamine 1. Raadiosaade.', 'Kuula saadet kaks korda. Kas lause on õige või vale? (5 punkti)', 'truefalse', [
        'Saatejuht: Tere! Täna on saates Marko. Ta on pärit Ukrainast ja õpib eesti keelt. Marko, kui kaua sa juba õpid?',
        'Marko: Tere! Ma õpin juba kaks aastat. Alguses käisin kursusel kolm korda nädalas, nüüd ainult kord nädalas.',
        'Saatejuht: Miks ainult kord nädalas?',
        'Marko: Mul on uus töö. Ma töötan bussijuhina ja tööpäev on pikk.',
        'Saatejuht: Kuidas sa veel õpid?',
        'Marko: Igal hommikul kuulan ma raadiot. Ja laupäeval käin ma raamatukogus keelekohvikus.',
        'Saatejuht: Mis on sulle raske?',
        'Marko: Kui inimesed räägivad väga kiiresti. Siis ma ütlen: palun rääkige aeglasemalt. Ja kõik aitavad!',
      ], [
        ['Marko on õppinud eesti keelt kaks aastat.', true],
        ['Praegu käib Marko kursusel kolm korda nädalas.', false],
        ['Marko töötab bussijuhina.', true],
        ['Marko kuulab raadiot igal õhtul.', false],
        ['Kui inimesed räägivad kiiresti, palub Marko neil aeglasemalt rääkida.', true],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Raadiosaade nagu Harno A2 kuulamise 2. osas (dialoog, õige / vale), lühem (5 lauset). Varasemast: 3. lause (töötab bussijuhina — moodul 13). Iga õige vastus 1 punkt. Uus salvestus (070_t_l2b); vana 070_t_l2 jääb alles.'), true),
      twice(teach(tag(B.listening('070_t_l3b', 'Kuulamine 2. Häälsõnum.', 'Kuula infolaua sõnumit kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Administraator: Tere! Siin kultuurimaja infolaud. Teie eesti keele kursus algab esmaspäeval, kolmandal oktoobril.',
        'Administraator: Tunnid on esmaspäeval ja kolmapäeval kella kuuest poole kaheksani.',
        'Administraator: Esimeses tunnis olete ruumis seitse, teisel korrusel. Võtke kaasa vihik ja pastakas, õpiku annab õpetaja.',
        'Administraator: Kui te ei saa tulla, helistage meile numbril kuus null null, üks kaks kolm neli. Nägemist!',
      ], ['Kursus algab [esmaspäeval|kolmandal oktoobril|3. oktoobril].', 'Tunnid on esmaspäeval ja [kolmapäeval|kolmapäeviti].', 'Tund lõpeb kell [pool kaheksa|19.30].', 'Esimeses tunnis on ruum [seitse|7].', 'Tundi tuleb tuua vihik ja [pastakas].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Häälsõnum nagu Harno A2 kuulamise 3. osas (monoloog, lühivastused 1–2 sõna), lühem (5 lünka). Varasemast: 3. lünk (kella kuuest poole kaheksani — kellaaeg, moodul 13). Iga õige vastus 1 punkt. Uus salvestus (070_t_l3b); vana 070_t_l3 jääb alles.'), true),
      teach(tag(B.examWriting('070_t_write', 'Kirjutamine (10 min). Kuidas ma eesti keelt õpin.', 'Kirjuta oma õppimisest 30–40 sõna. (10 punkti)', 'jutt', {
        situation: 'Kirjuta lühike tekst teemal „Kuidas ma eesti keelt õpin”.',
        points: ['kus ja millal sa õpid', 'mida sa teed iga päev või kord nädalas', 'mida sa tahad või hakkad veel tegema'],
        words: [30, 40],
      }), { task: 'W05', harno: 'W2b' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (kirjeldus teemal, kolm punkti, vähemalt 30 sõna). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('070_t_say', 'Rääkimine (5 min). Minu õppimine.', 'Räägi oma õppimisest. Siis küsi klubi kohta. (10 punkti)', [
        '1. osa: uus tuttav küsib — mida ja kus sa õpid, mis päevadel ja kui tihti, miks sa õpid?',
        '2. osa: sõber käib vestlusklubis. Küsi: kus, millal, kui tihti, kui palju see maksab?',
        '2. osa: kas see klubi sobib sulle? Miks?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele: õpetaja on uus tuttav, siis sõber (kaardi võti: vestlusklubi on raamatukogu kohvikus, neljapäeviti kell 17, kord nädalas, 3 eurot, kohv on hinnas), siis eksamineerija. 1. osa on tunni 66 külma ülesande („Proovi kohe: räägi oma õppimisest”) tõeline paralleel — sama olukord (uus inimene küsib sinu õppimise kohta), samad kolm märget (kus-vorm: käin kursusel; kuhu / kust-vorm: lähen tundi, tulen tunnist; kui tihti: …-ti, kaks korda nädalas), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('070_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab ridu: igal real 0, 1 või 2 punkti.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = vastab kõigile kolmele punktile; 1 = kahele; 0 = ühele või mitte ühelegi. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja lugejal on kõik selge; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = kursusel / tundi, iga päev / igal õhtul / kord nädalas, tahan + da, hakkan + ma peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = õppimise sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, algus ja lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, minu õppimine: 2 = ütleb, mida, kus, kui tihti ja miks; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = käin kursusel, lähen tundi, tulen tunnist, esmaspäeviti, kord nädalas peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust kaardi järgi, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, sõnavara: 2 = kursuse, tunni ja aja sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('070_t_result', 'Minu tulemus: kontroll 14.', 'Kirjuta oma punktid. Võrdle kontrolliga 13. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 13 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 14), kuulamine → tunni 68 vestlus või tunni 69 raadiosaade uuesti ilma tekstita, kirjutamine → sama tekst parandatult, rääkimine → uus salvestus „Minu eesmärk”. Varasemast (moodulid 12–13) on 4 küsimust 20-st (20 %): lugemine 1.3 ja 2.5, kuulamine 1.3 ja 2.3.'),
    ],
  }),
}, {
  'a2-066': 'RÄÄK R→S', 'a2-067': 'LUGE R→W', 'a2-068': 'PROJ L→S', 'a2-069': 'KIRJ L→W', 'a2-070': 'EKS',
});
