// A2 course (A1 → A2 roadmap), module 16 „Minevik ja kogemused” (a2-076…080), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–15:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-16.js); a 3–4-minute pronunciation corner (data.pronunciation: 076 diftongid —
//     saan / sain, joon / jõin, söön / sõin, käin / käisin (present or past?); 077 varjutamine — a story with kõigepealt,
//     siis, lõpuks; 078 välted — koti / kotti, pildi / pilti, luku / lukku, lina / linna; 079 vokaalid — käinud, proovinud,
//     söönud, näinud); the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is produced by the
//     Harjuta form task, whose hints are the dictionary form or a question word, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the colleagues' talk, the voice message, the readers' story and the forum posts are in
//     Avasta); every Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 16”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 076 information gap (two weekend cards, a late change from the teacher; G9 hidden
//     information), 077 narrative (a story „Minu eelmine nädalavahetus” for the class paper, W2b; a classmate reads it
//     and asks two questions: data.peerReply), 078 interview (one tells what happened, the other asks on an idea card,
//     S2), 079 message (to a classmate: what I have tried in Estonia, come along!);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the input);
//   - real network: 079's home task is the media log („Minu eesti keele võrgustik”: the forms table of Sõnaveeb,
//     https://sonaveeb.ee), 077's story goes to a classmate, who asks back;
//   - Harno A2 exam corners, one per lesson (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 076 L4 (two colleagues
//     on Monday morning, matching — the input), 077 W2b (the story — the main task), 078 S2 (the idea card — the main
//     task), 079 R2 (three forum posts ↔ sentences — the input); the control tags R2, R5, L1, L3, W2a, S1.
//   The grammar axis (audit-a2 report, C): the simple past was taught in 059, so 076 repeats it and makes it speech;
//   077 adds the order words and the verb in second place after them (Siis jõin ma kohvi. — every text and key of the
//   module keeps this order); 078 adds the time phrases of a story (eelmisel reedel, järgmisel hommikul, kaks päeva
//   tagasi); 079 brings the perfect (olen käinud / ei ole käinud, Kas sa oled kunagi …?) against the simple past with a
//   fixed time. No pluperfect, no impersonal, no des-form, no tingiv kõneviis (A2).
//   076 PROJ L→S  „Mida sa nädalavahetusel tegid?” — two colleagues on Monday morning (listening = the L4 corner): käisin,
//                 käis, käisime, käisid, olin, läksin, tegin, tuli, ei käinud, ei näinud; the module's COLD TASK
//                 („Proovi kohe: sinu eelmine nädalavahetus” without help, its parallel is the control's speaking 2);
//                 main: two hidden weekend cards, the pair finds what both did (information gap).
//   077 KIRJ L→W  „Kõigepealt, siis, lõpuks” — a voice message about a bad morning (listening, 1–2 words): kõigepealt,
//                 siis, pärast seda, lõpuks, õnneks, kahjuks + the verb in second place; the dictation (5 sentences);
//                 main: „Minu eelmine nädalavahetus” 30–50 words (W2b), a classmate reads and asks.
//   078 RÄÄK R→S  „Mis juhtus?” — a readers' story „Telefon jäi rongi” (reading, kes / kus / millal / mis / miks):
//                 eelmisel, järgmisel, ühel päeval, … tagasi, Mis juhtus? Kus sa olid? Mida sa tegid? Kes sind aitas?;
//                 main: one tells a story, the other asks on an idea card (S2), then swap.
//   079 LUGE R→W  „Kas sa oled kunagi …?” — three forum posts „Mida ma olen Eestis proovinud?” (reading = the R2 corner):
//                 olen käinud, oled proovinud, on näinud, oleme söönud, ei ole käinud, ei ole proovinud vs. talvel
//                 suusatasin; the module's last teaching lesson: one speech and one text without ready phrases or a given
//                 opening (G9); main: a message to a classmate (30–50 words).
//   080 EKS       Control 16 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 13–15 (teacher note „Varasemast”); speaking 2 parallel to 076's cold task. Two new
//                 recordings (080_t_l1b, 080_t_l3b); the old 080_t_l1 … l4 files stay. The old 080 was „Proovieksam 2”, a
//                 3-sheet mock of about 140 minutes in a 60-minute lesson; METHODOLOGY_A2_V5.md §5 keeps the full mocks for
//                 097, 099, 100 (as module 12 did with 060).
// No lesson uses the continuing story's cast (G7). Dictation: one, in 077 (5 sentences). Texts are learning texts; the people,
// the forum and the stories are invented; a real page is named only by title and URL.
// The final-shape module (2026-10-29, one storyline: Sofia's bad Tuesday, the story evening in Jaan's café Pann) is kept below
// as OLD: every old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta
// still draws on the old form tasks. The audit points of module 16 (audit-a2/lang-E.md 6, 8–11, 20–21, 26–27, 31, 34, 37–38,
// 48–63, 68; the keys 6, 9–14, 16, 18–22; the pluperfect in 079–080, the perfect tested in 078 before 079, „äkki” as
// „вдруг”, „Pärast seda ma helistasin” against the verb-second rule, the 60–80-word letters, the 140-minute mock) are gone
// from the sheets with the old blocks; the new texts keep the verb second after a time or order word, teach the perfect only
// in 079, use „taliujumine”, „Ainult …” nowhere, „Ma saan aru, kes mida tegi” (no double complement) and give every exam card
// its data. The old recordings are not changed. New recordings (TartuNLP Neurokõne): 076_d_monday, 077_d_morning,
// 080_t_l1b, 080_t_l3b. Pictures: art/visuals/a2-module-16.js (hand-drawn SVG line art).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-16', course: 'a2', title: 'Minevik ja kogemused', level: 'A2', design: 'v2', template: 'v4' };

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
  'a2-076': {
    title: 'Lihtminevik — põhivormid',
    canDo: 'Ma saan kuuldust aru, mida teine eile tegi, ja räägin oma eilsest päevast ja suvest lihtminevikus (olin, tulin, läksin, tegin, sain, nägin; ei olnud).',
    discover: [
      B.review('076_d_review', [['Mida sa kirjutad sõbrale, kui kohtumise aeg muutub?', 'a2-074'], ['Mis päevadel olid kevadel Tomi eesti keele tunnid?', 'a2-066'], 'Mida sa eile õhtul tegid?']),
      B.text('076_d_brief', 'Moodul 16. Meie projekt: Lugude õhtu', 'Esmaspäev, 6. september. Keelekoolis Sõna algab sügiskursus. Suvi on läbi ja kõigil on palju rääkida. Täna ütleb õpetaja Maret, et neil on uus projekt: Lugude õhtu kohvikus Pann. Selles moodulis räägid sina, mida sa tegid ja mis juhtus, kirjutad oma loo ja küsid teistelt, kus nad on käinud. Mooduli lõpus on proovieksam: neli osa ja kindel aeg.'),
      tag(B.listening('076_d_maret', 'Maret räägib projektist.', 'Mida õpilased peavad tegema? Kuula kaks korda ja kirjuta lünka 1–2 sõna või number.', [
        'Maret: Tere tulemast tagasi! Ma olen väga rõõmus, et te kõik tulite. Kuidas teie suvi läks? Tom, sina?',
        'Tom: Hästi! Ma töötasin palju, aga käisin ka kaks korda Saaremaal.',
        'Maret: Tubli, sa ütlesid seda juba minevikus! Ka mina sõitsin juulis Itaaliasse. Ma rääkisin seal ainult itaalia keeles. Ma tegin palju vigu, aga keegi ei naernud.',
        'Maret: Nüüd meie uus projekt. See on Lugude õhtu. See on reedel, 24. septembril, kell kuus, kohvikus Pann. Jaan lubas meile terve kohviku.',
        'Maret: Iga õpilane räägib ühe päris loo, mis juhtus temaga. Üks lugu kestab kõige rohkem kolm minutit. Lugu on minevikus: ma läksin, ma nägin, ma ei teadnud.',
        'Lucía: Kas me peame loo üles kirjutama?',
        'Maret: Ei pea. Aga tehke kolm väikest kaarti. Ühel kaardil on see, mida sa tegid, teisel see, mis juhtus, ja kolmandal see, mida sa ei teinud.',
        'Olga: Mul on kaks väikest last. Mina ei tee midagi huvitavat!',
        'Maret: Olga, eile sa kindlasti tegid midagi. Kus sa olid? Mida sa nägid? Hea lugu on tihti väike lugu.',
        'Dmitri: Aga kes meid kuulab?',
        'Maret: Teie pered, sõbrad ja kolleegid. Ene saadab neile kutsed. Aga kõigepealt räägite oma loo siin, järgmisel esmaspäeval, 13. septembril. Aune kuulab ja aitab teid.',
        'Maret: Alustame lihtsalt. Täna küsite kõigepealt teineteiselt: mida sa eile tegid?',
      ], ['Juulis sõitis Maret [Itaaliasse].', 'Lugude õhtu on [reedel|24. septembril].', 'Õhtu algab kell [kuus|6|18].', 'Üks lugu kestab kõige rohkem [kolm|3] minutit.', 'Iga õpilane teeb kolm väikest [kaarti].', 'Olga arvab, et ta ei tee midagi [huvitavat].', 'Kutsed saadab [Ene].', 'Lugu räägitakse esimest korda [13. septembril|järgmisel esmaspäeval|esmaspäeval].']), { task: 'L02' }),
      B.vocab('076_d_vocab', 'Tunni sõnad.', ['ärkama — просыпаться', 'koristama — убирать', 'jõudma — добираться / успевать', 'õhtu — вечер', 'puhkus — отпуск', 'pilt — картинка', 'lugu — история', 'eelmine — прошлый', 'kaotama — терять', 'helistama — звонить']),
      B.notice('076_d_notice', 'Märka: ma tegin, ma ei teinud', [
        'Tavaline: ma **ärkasin**, sa **ärkasid**, ta **ärkas**, me **ärkasime**, te **ärkasite**, nad **ärkasid**',
        'Mõnel sõnal: ma **ostsin**, ta **ostis**; ma **jõudsin**, ta **jõudis**',
        'Jäta meelde: ma **olin**, **tulin**, **läksin**, **tegin**, **sain**, **nägin**, **sõin**, **jõin**',
        'Ta-vorm: ta **oli**, **tuli**, **läks**, **tegi**, **sai**, **nägi**, **sõi**, **jõi**',
        'Eitus: ma **ei olnud**, **ei tulnud**, **ei läinud**, **ei teinud**, **ei saanud**, **ei näinud**',
        'Eitusel on kõigil isikutel sama vorm: ma, sa, ta, me, te, nad **ei tulnud**.',
      ], 'full'),
      tag(B.table('076_d_rule', 'Olin, oli, ei olnud.', 'Maret paneb tahvlile tähtsad tegusõnad. Kirjuta iga sõna kolm vormi.', 'Tegusõna, Ma eile …, Ta eile …, Eitus', [
        'olema | [olin] | [oli] | [ei olnud]', 'tulema | [tulin] | [tuli] | [ei tulnud]', 'minema | [läksin] | [läks] | [ei läinud]', 'tegema | [tegin] | [tegi] | [ei teinud]', 'saama | [sain] | [sai] | [ei saanud]', 'nägema | [nägin] | [nägi] | [ei näinud]', 'sööma | [sõin] | [sõi] | [ei söönud]', 'jooma | [jõin] | [jõi] | [ei joonud]',
      ], 'g_notice'), { task: 'G05' }),
      tag(B.reading('076_d_tom', 'Tomi kolm kaarti.', 'Tom kirjutas oma pühapäevast. Loe ja vasta jah või ei. Viimased kaks vasta sõnaga.', 'Minu eilne päev',
        'Esimene kaart. Eile oli pühapäev. Ma ärkasin alles kell kümme, sest laupäeval töötasin ma hilja. Hommikul jõin kohvi ja lugesin ajalehte. Siis tuli naaber Arvo ja küsis, kas ma tahan temaga kalale minna. Ma ütlesin „jah”, kuigi ma ei osanud kala püüda.\n\nTeine kaart. Me sõitsime Arvo autoga jõe äärde ja istusime seal kolm tundi. Arvo sai kaks kala. Mina ei saanud midagi. Äkki hakkas vihma sadama ja me saime väga märjaks. Arvo naeris ja ütles, et see on päris Eesti sügis.\n\nKolmas kaart. Õhtul läksime Arvo juurde. Tema naine tegi kalasuppi ja me sõime kolm taldrikut. Ma rääkisin terve õhtu eesti keeles ja keegi ei läinud inglise keele peale üle. Ma ei teinud kodutööd, ma ei koristanud ja ma ei helistanud emale. Aga ma olin väga õnnelik. Täna hommikul kirjutasin kodutöö bussis ja helistasin emale lõuna ajal.',
        [['Kas Tom ärkas pühapäeval vara?', 'ei|ei, kell kümme'], ['Kas Tom läks Arvoga kalale?', 'jah'], ['Kas Arvo sai kala?', 'jah|jah, kaks kala'], ['Kas Tom sai ka kala?', 'ei'], ['Kas ilm oli terve päeva ilus?', 'ei|ei, hakkas vihma sadama'], ['Kas Tom koristas õhtul kodus?', 'ei'], ['Kes tegi kalasuppi?', 'Arvo naine|tema naine'], ['Kus kirjutas Tom oma kodutöö?', 'bussis']]), { task: 'R06' }),
      B.match('076_d_pairs', 'Mida ma tegin?', 'Olga otsib oma pühapäevale sõnu. Ühenda asi ja sobiv tegusõna lihtminevikus.', [
        ['hommikul kohvi', 'jõin'], ['poest leiba', 'ostsin'], ['lastele raamatut', 'lugesin'], ['terve korteri', 'koristasin'], ['õhtul eesti filmi', 'vaatasin'], ['lõunal suppi', 'sõin'], ['pargis naabrit', 'nägin'], ['õele kirja', 'kirjutasin'],
      ], 'full', 'g_vocab'),
      tag(B.examWriting('076_d_ask', 'Aune küsimustik.', 'Aune tahab teada, mida sa suvel tegid. Vasta igale küsimusele täislausega.', 'kusimustik', {
        situation: 'Keelekooli küsimustik sügiskursuse alguses. Vastused aitavad sul loo leida.',
        questions: ['Kus sa suvel olid?', 'Kas sa töötasid või käisid puhkusel?', 'Kellega sa kõige rohkem aega koos olid?', 'Mida sa suvel õppisid?', 'Mis raamatut sa lugesid või mis filmi sa nägid?', 'Mida sa suvel ei teinud?', 'Mis oli kõige toredam päev?', 'Mis ei läinud hästi?'],
      }), { level: 3 }),
      teach(tag(B.speaking('076_d_twice', 'Minu eile kaks korda.', 'Räägi oma eilsest päevast kaks korda. Teine kord räägi kiiremini.', ['Mis kell sa ärkasid?', 'Mida sa hommikul tegid?', 'Kus sa päeval olid?', 'Mida sa õhtul tegid?', 'Mida sa eile ei teinud?'], [60, 120], ['Ma ärkasin kell …', 'Siis ma läksin …', 'Ma ei teinud …']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kaks korda; esimene kord 2 minutit, teine kord 1,5 minutit. Õpetaja ei paranda, kuulab ainult.'),
    ],
    practice: [
      B.formtext('076_p_olga', 'Olga pühapäev.', 'Olga kirjutab õele, mida ta tegi. Kirjuta sulgudes olev tegusõna minevikus.', 'Tere, Irina!', [
        'Eile [oli] (olema) pühapäev, aga ma [ärkasin] (ärkama) kell seitse, sest lapsed [tulid] (tulema) minu voodisse.',
        '',
        'Hommikul me [sõime] (sööma) putru ja siis [läksime] (minema) parki. Seal ma [nägin] (nägema) oma uut õpetajat Aunet. Ma [ei teadnud] (teadma, eitus), mida öelda, aga ta [rääkis] (rääkima) ise.',
        '',
        'Õhtul ma ei koristanud, sest ma olin väga väsinud. Maret ütles, et see on juba lugu. Võib-olla räägin sellest Lugude õhtul!',
      ]),
      teach(tag(B.examListen('076_p_clips', 'Eksaminurk: lühikesed teated.', 'Kuulad kaheksat lühikest teadet. Kuula kaks korda ja vali igaühe kohta õige vastus.', 'choice', [
        'Ene: Tere, õpilased! Eile läks kolmandal korrusel veetoru katki ja ruum 20 sai märjaks. Täna on teie tund ruumis 7, esimesel korrusel. Ruumi 20 saame tagasi järgmisel nädalal. Palun öelge seda ka teistele.',
        'Teadustaja: Tähelepanu! Eile õhtul leiti bussist number kaheksa must kott. Kotis olid õpikud ja vihik. Kott on nüüd bussijaama kassas. Omanik saab selle kätte, kui ta näitab dokumenti. Kassa on lahti kella seitsmeni.',
        'Maret: Head õpilased! Eile sain ma teie kirjad suvest ja lugesin need kõik läbi. Väga head kirjad! Ainult Dmitri kiri ei jõudnud minuni. Dmitri, palun saada see homme uuesti. Teised ei pea midagi tegema.',
        'Jaan: Tere! Siin kohvik Pann. Te küsisite eile, kui palju kohti on Lugude õhtul. Meie kohvikusse mahub nelikümmend inimest. Eile oli nimekirjas juba kakskümmend viis. Kui te kutsute veel külalisi, helistage mulle.',
        'Teadustaja: Head raamatukogu külastajad! Suvel sai meie maja uue ukse. Nüüd tuleb sisse minna maja tagant, mitte Pikalt tänavalt. Raamatuid saab tagasi tuua ka ukse juures olevasse kasti. Täname, et te ootasite.',
        'Ene: Tere, Olga! Siin Ene. Sa maksid kursuse eest liiga palju: 190 eurot, aga sinu hind on 170. Kakskümmend eurot saad sa tagasi. Tule palun kolmapäeval minu juurde, ruum 2. Võta dokument kaasa.',
        'Maret: Kes jättis eile tundi sinise vihmavarju? See oli akna juures. Varju panin ma Ene tuppa, teisele korrusele. Palun võtke see sealt ära. Ene on seal iga päev kella kuueni, reedel ainult kella neljani.',
        'Teadustaja: Hea uudis kõigile jalgratturitele! Suvel tegi linn kesklinnast randa uue rattatee. See avati eile. Tee on kuus kilomeetrit pikk ja autoga seal sõita ei tohi. Homme kell kaksteist on pidu ja kõik saavad tasuta jäätist.',
      ], [
        ['Kus on täna eesti keele tund?', 'ruumis 7', 'ruumis 20', 'ruumis 2'], ['Mis oli mustas kotis?', 'õpikud ja vihik', 'rahakott ja võtmed', 'arvuti'], ['Kes peab kirja uuesti saatma?', 'Dmitri', 'Tom', 'Lucía'], ['Mitu inimest kohvikusse mahub?', 'nelikümmend', 'kakskümmend viis', 'viiskümmend'],
        ['Kust saab nüüd raamatukogusse sisse?', 'maja tagant', 'Pikalt tänavalt', 'teiselt korruselt'], ['Kui palju raha saab Olga tagasi?', 'kakskümmend eurot', 'sada seitsekümmend eurot', 'sada üheksakümmend eurot'], ['Kus on vihmavari praegu?', 'Ene toas', 'akna juures', 'ruumis 20'], ['Mida saab homme tasuta?', 'jäätist', 'jalgratta', 'kohvi'],
      ]), { task: 'L01', harno: 'L1' }),
        'Nagu Harno A2 kuulamise 1. osas: lühikesed teated, iga teadet kuuleb kaks korda, üks küsimus teate kohta. Eksamil on 7 teadet. Õpilane töötab ise; aeg umbes 9 minutit. Hinda nagu eksamil: üks punkt iga õige vastuse eest.'),
      B.cloze('076_p_cloze', 'Sofia kiri Katile.', 'Sofia kirjutab Katile oma suvest. Vali igasse lünka üks variant.', 'Tere, Kati!', [
        'Tere, Kati! Minu suvi on läbi. Juunist augustini {*töötasin|töötan|töötama} ma Kaubahallis. Vahetused olid pikad ja ma {*ei saanud|ei saa|ei sain} palju puhata.',
        '',
        'Eha oli hea ülemus ja Mirjam {*aitas|aitab|aitama} mind iga päev. Augustis {*tuli|tuleb|tulema} poodi üks vana mees ja küsis raamatuid. Ma {*ütlesin|ütlen|ütles}, et siin on ainult toit. Tema naeris ja ostis siiski saia.',
        '',
        'Eelmisel nädalal {*läksin|lähen|läks} ma uuele tööle. Nüüd olen Tuul Logistikas. Esimesel päeval ma {*ei teadnud|ei tea|ei teadma}, kus on köök. Liis näitas mulle kõike ja Markus {*tõi|toob|tooma} mulle kohvi.',
        '',
        'Kas sa tuled 24. septembril Tallinna? Kallistan, Sofia',
      ], 'g_vocab'),
      tag(B.reading('076_p_signs', 'Kohviku Pann seinal.', 'Jaan pani Lugude õhtu jaoks seinale teated. Mida külaline teeb? Vasta lühidalt.', 'Teated kohvikus',
        'Lugude õhtu: reedel, 24. septembril. Uks on lahti kell 17.30, esimene lugu algab kell 18.\n\nKöök on sel õhtul lahti kella kaheksani. Suppi ja kooki tuleb küsida leti juurest.\n\nKohti on 40. Kui tuled, kirjuta oma nimi nimekirja või helista Jaanile, tel 5512 7788.\n\nLoo ajal palun ärge rääkige ja pange telefon hääletuks.\n\nPilet ei maksa midagi. Laual on karp: kes tahab, võib sinna raha panna. See raha läheb keelekooli raamatukogule.\n\nJalgratta võib jätta maja taha. Auto parkla on üle tee.\n\nKoeraga võib tulla ainult terrassile.\n\nKas sa tahad ka ise rääkida? Ütle seda Maretile või Enele enne 20. septembrit.',
        [['Mis kell võib kohvikusse tulla?', 'kell 17.30|pool kuus'], ['Kust saab suppi küsida?', 'leti juurest|leti juures'], ['Kellele saab oma tulekust helistada?', 'Jaanile'], ['Mida tuleb telefoniga teha?', 'panna hääletuks|hääletuks panna'], ['Kui palju pilet maksab?', 'ei maksa midagi|tasuta'], ['Kellele läheb karbi raha?', 'keelekooli raamatukogule|raamatukogule'], ['Kuhu saab jätta jalgratta?', 'maja taha'], ['Kui kaua saab veel öelda, et tahad ise rääkida?', '20. septembrini|enne 20. septembrit']]), { task: 'R07', level: 2 }),
      B.errorfix('076_p_fix', 'Paranda Dmitri kaardid.', 'Dmitri kirjutas kaardid kiiresti. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Eile ma ei tegin oma kodutööd.', 'Eile ma ei teinud oma kodutööd.|Eile ei teinud ma oma kodutööd.'], ['Eile ma olen terve päeva tööl.', 'Eile olin ma terve päeva tööl.|Eile ma olin terve päeva tööl.'], ['Kolleegid ei tulid eile koosolekule.', 'Kolleegid ei tulnud eile koosolekule.'], ['Laupäeval me läksime kinos.', 'Laupäeval me läksime kinno.|Laupäeval läksime me kinno.'],
        ['Pühapäeval ma ostsin uus telefon.', 'Pühapäeval ma ostsin uue telefoni.|Pühapäeval ostsin ma uue telefoni.'], ['Kas sa nägid eile see film?', 'Kas sa nägid eile seda filmi?'], ['Ma ei olin eile üldse väsinud.', 'Ma ei olnud eile üldse väsinud.'], ['Suvel elas minu ema minuga koos Tartus ja me sööme palju kala.', 'Suvel elas minu ema minuga koos Tartus ja me sõime palju kala.'],
      ]),
      B.wordorder('076_p_order', 'Pane lause kokku.', 'Dmitri kaardid läksid segamini. Pane iga lause sõnad õigesse järjekorda.', ['Eile ärkasin ma kell seitse.', 'Hommikul sõitsin ma bussiga tööle.', 'Lõuna ajal ei jõudnud ma süüa.', 'Pärast tööd läksin ma poodi.', 'Õhtul tuli minu vend külla.', 'Kas sa nägid eile minu kirja?', 'Eelmisel nädalal ei olnud ma kodus.', 'Me vaatasime õhtul koos jalgpalli.']),
      teach(tag(B.rolecards('076_p_new', 'Uus kaaslane klassis.', 'A on kursusel uus, B on vana õpilane. Küsige, mida teine suvel tegi.', 'Oled kursusel uus. Ütle oma nimi ja kust sa tulid. Küsi, mis on Lugude õhtu ja mida B suvel tegi.', 'Oled siin juba teist aastat. Ütle oma nimi ja kus sa töötad. Seleta Lugude õhtut. Küsi, mida A eile ja suvel tegi.', ['Minu nimi on …', 'Mis see õhtu on?', 'Mida sa suvel tegid?'], ['Ma olin suvel …', 'Õhtu on …', 'Kas sa käisid …?']), { task: 'S01', fluency: true }),
        'Üks-ühele: õpetaja on vana õpilane, õpilane alustab vestlust. Teine kord kiiremini ja õpilane on vana õpilane.'),
    ],
    transfer: [
      B.text('076_t_sit', 'Jaani kolm kaarti', 'Vaata pilti: Jaan paneb köögilauale eilse päeva kaarte. Õhtul saadab ta Sofiale häälsõnumi. Ta ei tea, mis lugu Pannis rääkida. Kuula, mis Jaanil eile juhtus. Siis valite sina ja õpetaja oma lood.'),
      tag(B.listening('076_t_voice', 'Jaani häälsõnum.', 'Miks läks Jaani päev nii? Kuula kaks korda ja kirjuta lünka põhjus või tagajärg.', [
        'Jaan: Tere, Sofia! Siin Jaan. Sa küsisid, kas ma räägin ka Lugude õhtul. Ma tegin eile päevast kolm kaarti ja nüüd vaatan neid köögilaual.',
        'Jaan: Esimene kaart on jalutuskäik Mukiga. Hommikul läksin Mukiga välja, aga võti jäi koju. Kadri oli lastega turul, nii et ma pidin pool tundi ukse taga ootama. Muki magas, mina külmetasin.',
        'Jaan: Teine kaart on kohvik. Kell kaksteist hakkas väga tugevasti sadama ja kõik inimesed tulid sisse. Kohvikus oli korraga nelikümmend inimest. Kell üks sai supp otsa. Ma tegin kiiresti võileibu ja keegi ei olnud pahane.',
        'Jaan: Kolmas kaart on spordikott. Õhtul tahtsin ma trenni minna. Kott oli juba valmis, aga ma ei läinud, sest Oskar palus mind appi matemaatikaga. Kott on siiani ukse juures.',
        'Jaan: Nii et mis on minu lugu? Mina arvan, et võti on kõige naljakam. Kadri ütleb, et supp on parem, sest siis tuleb kohvik ka jutu sisse. Palun helista mulle täna õhtul ja ütle, mida sina arvad.',
      ], ['Jaan ei saanud koju, sest [võti] jäi koju.', 'Ta ootas pool tundi, sest Kadri oli [turul].', 'Kohvikus oli palju inimesi, sest väljas [sadas|sadas vihma].', 'Kell üks ei olnud kohvikus enam [suppi].', 'Inimesed said supi asemel [võileibu|võileiva].', 'Jaan ei läinud [trenni].', 'Jaan aitas Oskarit [matemaatikaga].', 'Kadri arvates on parem lugu [supp].']), { task: 'L06', level: 3 }),
      teach(tag(B.ideaCard('076_t_plan', 'Meie lood Lugude õhtule.', 'Räägi, mida sa tegid eile, eelmisel nädalal ja suvel. Valige kummalegi üks lugu.',
        'Lugude õhtu on 24. septembril. Üks lugu kestab kuni kolm minutit. Lugu peab olema päris lugu ja kuulajatele huvitav.',
        ['eile', 'eelmine nädal', 'suvi', 'töö', 'pere', 'mis ei läinud hästi'], 'Mis lugu kumbki räägib ja miks just see lugu?', [90, 120]), { task: 'S03', level: 4, main: true }),
        'Üks-ühele: õpetaja räägib ka oma kolm võimalikku lugu. Õpilane küsib, millal ja kus see juhtus, ja soovitab ühe. Lõpus ütleb õpilane mõlema loo. Vormid: olin, läksin, tegin, ei teinud.'),
      teach(tag(B.ideaCard('076_t_rank', 'Mis lugu enne?', 'Kuulake kolme väikest lugu. Pange need järjekorda: mis tuleb õhtul esimesena?',
        'Õhtu alguses peab lugu olema lühike ja naljakas. Viimane lugu võib olla pikem. Te kuulete Jaani, Olga ja Tomi lugu.',
        ['võti ja ootamine', 'lapsed voodis', 'kala ja vihm', 'kui pikk', 'kui naljakas'], 'Mis lugu tuleb esimesena, teisena ja kolmandana ja miks?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja räägib kolm lugu lühidalt lihtminevikus. Õpilane järjestab ja põhjendab, õpetaja küsib: „Miks mitte esimesena?”'),
      B.examWriting('076_t_invite', 'Kutse Annale.', 'Sofia kutsub kolleegi Lugude õhtule. Kirjuta Sofia eest Annale 30–50 sõna.', 'kutse', {
        situation: 'Anna on Sofia uus kolleeg Tuul Logistikas. Ta ei ole Pannis käinud.',
        points: ['Mis üritus see on?', 'Millal ja kus see on?', 'Miks sa teda kutsud?', 'Kuidas ta peab sulle vastama?'],
        words: [30, 50], opening: 'Tere, Anna!', closing: '',
      }),
      tag(B.speaking('076_t_record', 'Salvesta: minu eilne päev.', 'Salvesta kodus 45–60 sekundit: mida sa eile tegid ja mida sa ei teinud.', ['Mis kell sa ärkasid?', 'Kus sa päeval olid?', 'Mis eile juhtus?', 'Mida sa ei jõudnud teha?'], [45, 60], ['Eile ma …', 'Päeval ma olin …', 'Ma ei jõudnud …']), { task: 'S15' }),
      B.rubricSpeaking('076_t_rubric'),
      B.selfcheck('076_t_self', ['Ma saan kuuldust aru, mida teine eile tegi.', 'Ma ütlen: olin, tulin, läksin, tegin, sain, nägin.', 'Ma ütlen eituses: ei olnud, ei tulnud, ei teinud.', 'Ma räägin oma eilsest päevast ja valin loo Lugude õhtule.'], 'Lugu on valitud'),
    ],
  },

  'a2-077': {
    title: 'Mis eile juhtus?',
    canDo: 'Ma saan kuuldust aru, mis teisega juhtus, ja kirjutan 60–80 sõnaga, mis minuga eile juhtus: õiges järjekorras (kõigepealt, siis, pärast seda, äkki, lõpuks).',
    discover: [
      B.review('077_d_review', [['Mis jäi Jaanil hommikul koju, kui ta Mukiga välja läks?', 'a2-076'], ['Kuidas sa ütled uuele kolleegile, mida ta peab kõigepealt tegema?', 'a2-064'], 'Mis sinuga eile juhtus?']),
      B.text('077_d_hook', 'Halb teisipäev', 'Kolmapäeva hommik, 8. september. Sofia on Tuul Logistikas alles teist nädalat. Ta ei ole täna väga rõõmus. Eile oli raske päev ja ta tahab sellest Annale rääkida. Maret ütles tunnis, et hea lugu vajab järjekorda: mis oli enne ja mis pärast. Õhtul räägib Maret sellest ka raadios.'),
      tag(B.examListen('077_d_radio', 'Raadio: Ülle ja Maret.', 'Kuidas lugu hästi rääkida? Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Stuudios on jälle õpetaja Maret. Maret, teie õpilased räägivad 24. septembril oma lugusid kohvikus Pann. Miks te selle õhtu tegite?',
        'Maret: Tere! Sest õpilased ütlevad tihti: mul ei ole midagi rääkida. See ei ole õige. Igaühel on lugu. Eile juhtus sinuga kindlasti midagi.',
        'Ülle: Aga kuidas lugu alustada?',
        'Maret: Väga lihtsalt. Ütle kõigepealt, millal ja kus see oli. Näiteks: eile hommikul bussipeatuses. Siis saab kuulaja kohe aru.',
        'Ülle: Ja mis saab edasi?',
        'Maret: Siis räägi sündmused järjekorras. Selleks on väikesed sõnad: kõigepealt, siis, pärast seda. Nendega on kuulajal lihtne.',
        'Ülle: Aga kui inimene unustab ühe sõna ära? See juhtub ju kõigiga.',
        'Maret: Siis ta ütleb selle teiste sõnadega või näitab kätega. Oma kaardid võib ka kaasa võtta. Kaardil on ainult kolm märksõna, mitte terve lugu. Lugu ei pea pähe õppima.',
        'Ülle: Mis teeb loo huvitavaks?',
        'Maret: Üks väike sõna: äkki! Kõik läheb tavaliselt ja äkki juhtub midagi. Kuulaja tahab kohe teada, mis edasi saab.',
        'Ülle: Kas lugu peab olema pikk?',
        'Maret: Ei, üks lugu võib olla väga lühike. Kümme lauset on täiesti piisav. Pikk lugu on õppijale raske ja kuulaja väsib.',
        'Ülle: Kas õpilased ei karda vigu?',
        'Maret: Kardavad küll! Aga kohvikus ei ole eksam. Kui sa ütled vale vormi, saavad inimesed ikka aru. Tähtis on see, et lugu on päris.',
        'Ülle: Ja kuidas lõpetada?',
        'Maret: Ütle lõpuks, kuidas see kõik läks ja mida sa sellest arvad. Õnneks lõpeb enamik lugusid hästi. Ka halb päev on hiljem naljakas.',
        'Ülle: Aitäh, Maret! Kes tahab kuulata, võib tulla 24. septembril kell kuus Panni.',
        'Maret: Tulge julgelt. Pilet ei maksa midagi, ainult supi eest tuleb maksta.',
      ], [
        ['Maret arvab, et igal inimesel on oma lugu.', true], ['Maret soovitab kõigepealt öelda, millal ja kus see oli.', true], ['Maret ütleb, et sõnad „siis” ja „pärast seda” teevad kuulamise raskeks.', false], ['Sõna „äkki” teeb kuulaja uudishimulikuks.', true],
        ['Üks lugu peab olema väga pikk.', false], ['Kohvikus hinnatakse õpilasi nagu eksamil.', false], ['Maret soovitab loo lõpus öelda, kuidas kõik läks.', true], ['Sissepääs Lugude õhtule maksab raha.', false],
      ]), { task: 'L05' }),
      B.notice('077_d_notice', 'Märka: mis enne, mis pärast?', [
        'Alguses: **kõigepealt**, **alguses**, **hommikul**',
        'Edasi: **siis**, **pärast seda**, **natuke hiljem**',
        'Ootamatu: **äkki** · Hea: **õnneks** · Halb: **kahjuks**',
        'Lõpus: **lõpuks**',
        'Tegusõna on teisel kohal: **Kõigepealt läksin** ma bussipeatusesse. **Siis tuli** buss.',
        'Sõna „pärast”: **Pärast seda** ma helistasin Annale. **Pärast tööd** ma käisin poes.',
      ], 'full'),
      tag(B.bankText('077_d_model', 'Dmitri lugu.', 'Dmitri kirjutas kaardi järgi loo. Pane lünka sobiv sõna. Kaks sõna jääb üle.', 'Lift ei tööta', [
        'Eelmisel reedel töötasin ma hilja. Kolleegid läksid juba kell viis koju, aga mul oli veel palju tööd. Kell kaheksa olin ma lõpuks valmis ja tahtsin koju minna. Meie kontor on üheksandal korrusel.',
        '',
        '[[Kõigepealt]] panin ma arvuti kinni ja võtsin koti. [[Siis]] läksin ma lifti. Lift sõitis natuke alla ja [[äkki]] jäi seisma. Tuli läks ka ära! Ma vajutasin nuppu, aga midagi ei juhtunud.',
        '',
        '[[Kahjuks]] oli telefonil ainult viis protsenti akut. [[Õnneks]] jõudsin ma valvurile helistada. Ta ütles: „Oodake, ma tulen.” Ma ootasin nelikümmend minutit ja rääkisin liftiga eesti keeles.',
        '',
        '[[Pärast seda]] kuulsin ma hääli. Valvur tegi ukse lahti ja küsis vene keeles, kas kõik on korras. Ma vastasin talle eesti keeles! Ta naeris ja ütles, et selline lift on neil juba teist korda katki. Ma ei teadnud seda. [[Lõpuks]] jõudsin ma koju alles kell kümme.',
      ], ['Homme', 'Eelmisel aastal']), { task: 'R04' }),
      B.categorize('077_d_sort', 'Õnneks või kahjuks?', 'Sofia mõtleb eilsele päevale. Mis oli hästi, mis halvasti? Pane iga lause õigesse rühma.', [
        ['Õnneks', ['Anna hoidis mulle kohta.', 'kolleeg tõi mulle kuiva salli.', 'koosolek algas hiljem.', 'bussijuht leidis kausta üles.', 'Liis ei olnud pahane.']],
        ['Kahjuks', ['buss jäi hiljaks.', 'mul ei olnud vihmavarju.', 'kott kukkus porisse.', 'kaust jäi bussi.', 'telefon oli peaaegu tühi.']],
      ], 'full', 'g_vocab'),
      tag(B.vocab('077_d_vocab', 'Tunni sõnad.', ['juhtuma — случаться', 'äkki — вдруг', 'õnneks — к счастью', 'kahjuks — к сожалению', 'lõpuks — наконец', 'hilinema — опаздывать', 'leidma — находить', 'kukkuma — падать', 'koosolek — совещание', 'kiire — срочный / быстрый']), { topic: ['koosolek'] }),
      tag(B.reading('077_d_fast', 'Kiiresti lugemine: kolm väikest lugu.', 'Loe kolm lugu nelja minutiga läbi. Vasta igale küsimusele 1–3 sõnaga.', 'Mis juhtus?',
        'Lucía läks eile hommikul turule. Ta ostis kala ja õunu. Siis tuli talle meelde, et rahakott jäi leti peale. Ta jooksis tagasi, aga rahakotti enam ei olnud. Õnneks tuli müüja ise tema juurde. Ta hoidis rahakotti kassa all. Lucía ostis tänuks veel ühe kala, kuigi tal ei olnud rohkem kala vaja.\n\nOlga sõitis laupäeval lastega maale. Kõigepealt läks kõik hästi. Lapsed laulsid ja õues paistis päike. Äkki hakkas auto imelikult sõitma. Rehv oli katki. Olga ei teadnud, mida teha. Lõpuks peatus üks vana mees traktoriga ja parandas rehvi. Raha ta ei tahtnud, aga võttis lastelt kommi.\n\nTom läks pühapäeva õhtul poodi ja nägi seal õpetaja Maretit. Ta tahtis eesti keeles rääkida, aga ütles „tere” asemel „head aega”. Maret naeris. Tom sai punaseks, ostis kiiresti piima ja läks koju. Kodus nägi ta, et tema kotis oli koorepiim, mitte tavaline piim. Tagasi ta enam ei läinud.',
        [['Mida Lucía peale kala veel ostis?', 'õunu'], ['Kuhu jäi Lucía rahakott?', 'leti peale'], ['Kes hoidis rahakotti?', 'müüja'], ['Mis oli Olga autol katki?', 'rehv'], ['Kes parandas rehvi?', 'vana mees|üks vana mees'], ['Mida mees lastelt võttis?', 'kommi'], ['Keda Tom poes nägi?', 'Maretit|õpetaja Maretit|Maret'], ['Mida Tom „tere” asemel ütles?', 'head aega']]), { task: 'R15', fluency: true }),
      teach(tag(B.speaking('077_d_tell', 'Üks väike lugu kaks korda.', 'Räägi kaks korda, mis sinuga sel nädalal juhtus. Teine kord räägi kiiremini.', ['Millal ja kus see oli?', 'Mis oli kõigepealt?', 'Mis juhtus äkki?', 'Mida sa siis tegid?', 'Kuidas see lõppes?'], [60, 120], ['Esmaspäeval ma …', 'Äkki …', 'Lõpuks …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda; esimene kord 2 minutit, teine kord 1,5 minutit. Õpetaja ei paranda, küsib lõpus ainult: „Ja mis siis sai?”'),
    ],
    practice: [
      B.choice('077_p_form', 'Mis juhtus enne?', 'Sofia räägib oma teisipäevast. Vali igasse lausesse õige sõna.', [
        ['Hommikul ___ ma bussipeatuses kakskümmend minutit.', 'ootasin', 'ootan', 'ootas'], ['Äkki ___ tugevasti vihma sadama.', 'hakkas', 'hakkan', 'hakkama'], ['Kott ___ mul käest porisse.', 'kukkus', 'kukub', 'kukkuma'], ['Bussijuht ___ mind eile peatuses.', 'ei näinud', 'ei näe', 'ei nägin'],
        ['___ ma ei leidnud oma sinist kausta.', 'Kahjuks', 'Õnneks', 'Lõpuks'], ['Pärast seda ___ ma kiiresti tööle.', 'jooksin', 'jooksen', 'jooksma'], ['Tööl ___ ma kohe Liisi juurde.', 'läksin', 'lähen', 'läksid'], ['___ jõudsin ma koosolekule, aga alles kell kümme.', 'Lõpuks', 'Kõigepealt', 'Hommikul'],
      ], 'full', 'g_notice'),
      tag(B.listening('077_p_numbers', 'Sofia ajad.', 'Liis tahab teada, millal mis juhtus. Kuula kaks korda, kirjuta aeg või number.', [
        'Liis: Sofia, mis täna hommikul juhtus? Palun räägi mulle kõik täpselt, sest ma pean kliendile vastama.',
        'Sofia: Vabandust, Liis. Ma olin peatuses kell kaheksa, nagu tavaliselt. Buss number kuus pidi tulema kaheksa kümme.',
        'Liis: Ja see ei tulnud?',
        'Sofia: Tuli alles kaheksa nelikümmend, sest teel oli õnnetus. Ma ootasin kolmkümmend minutit vihma käes.',
        'Liis: Sõit kestab ju ainult kakskümmend viis minutit.',
        'Sofia: Tavaliselt küll. Täna kestis see nelikümmend viis minutit. Ma jõudsin Peterburi teele kell üheksa kakskümmend viis.',
        'Liis: Ja koosolek algas kell üheksa. Klient ootas tund aega ja sõitis kell kümme ära.',
        'Sofia: Ma tean. Mul on väga kahju. Mul jäi ka kaust bussi. Seal oli kaheksa lehte.',
        'Liis: Ära muretse. Uus koosolek Lepikuga on neljapäeval kell kaks. Helista praegu bussifirmale.',
      ], ['Sofia oli peatuses kell [kaheksa|8].', 'Buss pidi tulema [kaheksa kümme|8.10].', 'Sofia ootas vihma käes [kolmkümmend|30] minutit.', 'Täna kestis sõit [nelikümmend viis|45] minutit.', 'Sofia jõudis tööle [üheksa kakskümmend viis|9.25].', 'Klient sõitis ära kell [kümme|10].', 'Kaustas oli [kaheksa|8] lehte.', 'Uus koosolek on neljapäeval kell [kaks|2|14].']), { task: 'L10' }),
      B.reading('077_p_office', 'Lehelugu: kadunud asjad.', 'Sofia leidis internetist loo. Loe ja kirjuta, kuidas kadunud asja tagasi saada.', 'Mis jääb bussi?',
        'Iga päev jääb Tallinna bussidesse palju asju. Eelmisel aastal leidsid bussijuhid üle kuue tuhande asja. Kõige rohkem oli vihmavarje, kindaid ja mütse. Telefone oli üle viiesaja. Rahakotte leiti kolmsada.\n\nKadunud asjade büroos töötab Helju Tamm. Ta on seal töötanud üle kümne aasta. Ta räägib, et inimesed helistavad tavaliselt kohe, sama päeva õhtul. Kõigepealt küsib ta, mis bussiga ja mis kell nad sõitsid. Siis küsib ta, kuidas asi välja näeb. Kui asi on olemas, tuleb omanik büroosse ja näitab dokumenti.\n\nKahjuks ei tule kõik oma asjadele järele. Kolme kuu pärast viiakse asjad ära. Soojad riided saab lastekodu. Mõni asi on Helju meelest väga imelik. Ühel päeval tõi bussijuht talle suure kala. Teisel päeval leidis keegi väikese koera. Koer sai hiljem uue kodu ja bussijuht käib teda vaatamas.\n\nHelju soovib ainult üht: kirjutage oma nimi asjade peale.',
        [['Mitu asja leidsid bussijuhid eelmisel aastal?', 'üle kuue tuhande|üle 6000'], ['Mida oli kõige rohkem?', 'vihmavarje, kindaid ja mütse|vihmavarje'], ['Kes töötab kadunud asjade büroos?', 'Helju Tamm|Helju'], ['Mida Helju kõigepealt küsib?', 'mis bussiga ja mis kell|mis bussiga'], ['Mida omanik büroos näitab?', 'dokumenti'], ['Kui kaua asju hoitakse?', 'kolm kuud'], ['Kuhu lähevad soojad riided?', 'lastekodule|lastekodu'], ['Mida Helju inimestelt palub?', 'kirjutada nimi asjade peale|nimi asjade peale|kirjutada oma nimi']]),
      tag(B.gaps('077_p_gaps', 'Sofia kirjutab Annale.', 'Sofia saadab Annale sõnumi. Pane igasse lünka üks sõna. Kaks sõna jääb üle.', [
        'Eile hommikul ootasin ma [bussi] väga kaua.', 'Vihma tõttu ma ei jõudnud [koosolekule] õigel ajal.', 'Kaust kukkus koos kotiga [porisse].', 'Pärast sõitu ma ei leidnud [kausta] enam üles.', 'Bussifirma küsis, [mis] kell ma sõitsin.', 'Ma helistasin kõigepealt [Liisile] ja ütlesin kohe tõtt.', 'Täna saan ma oma kausta [tagasi].', 'Õhtul räägin sulle [kohvikus] kõike.',
      ], ['bussi', 'koosolekule', 'porisse', 'kausta', 'mis', 'Liisile', 'tagasi', 'kohvikus', 'bussiga', 'koosolekust'], 'full', 'g_notice'), { task: 'G08' }),
      B.dictation('077_p_dict', 'Sofia räägib telefonis.', 'Sofia räägib emale, mis juhtus. Kuula ja kirjuta iga lause üles.', ['Eile oli väga halb hommik.', 'Kõigepealt ei tulnud buss õigel ajal.', 'Äkki hakkas väga tugevasti sadama.', 'Minu kott kukkus porisse.', 'Siis ma jooksin bussi peale.', 'Kahjuks jäi minu kaust bussi.', 'Pärast seda ma helistasin Liisile.', 'Õnneks leidis bussijuht kausta üles.'], 8),
      B.crossword('077_p_cross', 'Halva päeva sõnad.', 'Loe vihjet ja kirjuta sõna, mis Sofia loos oli.', [
        ['Sellega sõidab Sofia tööle', 'buss'], ['Selle sees on paberid', 'kaust'], ['See langeb taevast ja teeb märjaks', 'vihm'], ['Seda on tee peal pärast vihma', 'pori'],
        ['Siin räägivad töötajad koos tööst', 'koosolek'], ['Liis on Sofia …', 'ülemus'], ['Sõna: see tuli ootamatult', 'äkki'], ['Sõna loo viimase sündmuse ees', 'lõpuks'],
      ], 'full'),
      tag(B.examWriting('077_p_form2', 'Kadunud asja blankett.', 'Bussifirma tahab teada, mis juhtus. Täida blankett Sofia eest täislausetega.', 'kusimustik', {
        situation: 'Kadunud asjade büroo. Sofia sõitis teisipäeval, 7. septembril, bussiga number 6. Sinine kaust jäi bussi.',
        questions: ['Mis on teie nimi ja telefoninumber?', 'Mis asi kadus?', 'Kuidas see välja näeb?', 'Mis kuupäeval see juhtus?', 'Mis bussiga ja mis kell te sõitsite?', 'Kus te bussist välja tulite?', 'Mis asja sees oli?', 'Millal te saate büroosse tulla?'],
      }), { task: 'W07', level: 3 }),
      tag(B.planning('077_p_plan', 'Minu loo märksõnad.', 'Sinu lugu on juba peas? Kirjuta märksõnad: kas lool on algus, keskel ja lõpp?', ['Millal ja kus see oli?', 'Mis oli kõigepealt?', 'Mis juhtus äkki?', 'Kuidas see lõppes?'], 2), { task: 'W11' }),
      teach(tag(B.ideaCard('077_p_two', 'Mis nüüd saab?', 'Sofia ja Anna arutavad, mida järgmine kord teha. Leppige kokku kolm reeglit.',
        'Sofia jäi hiljaks ja kaotas kausta. Liis ei ole pahane, aga järgmisel korral on koosolek jälle kell üheksa. Buss hilineb sügisel tihti.',
        ['varasem buss', 'kolleeg sõidab autoga', 'kaust telefonis', 'helistada kohe', 'vihmavari kotis'], 'Mida Sofia järgmine kord teeb?', [90, 120]), { task: 'S03' }),
        'Üks-ühele: õpetaja on Anna ja arvab, et varasem buss on liiga vara. Õpilane pakub ja põhjendab. Lõpus ütleb õpilane kolm reeglit.'),
    ],
    transfer: [
      B.text('077_t_sit', 'Sofia näitab pilte', 'Vaata pilti: Sofia näitab Annale telefonist eilse päeva pilte. Ta helistab kadunud asjade büroosse ja saab sealt hiljem häälsõnumi. Lõpuks kirjutab iga õpilane oma loo: mis temaga eile juhtus. Maret tahab seda lugu näha enne 13. septembrit.'),
      teach(B.phoneCards('077_t_call', 'Kõne büroosse.', 'A kaotas asja ja helistab büroosse. B töötab seal ja küsib. Siis vahetage.',
        'A sõitis eile bussiga ja midagi jäi bussi. B töötab kadunud asjade büroos.',
        ['A (kaotas asja)', ['Tervita ja ütle, mis juhtus.', 'Ütle, mis asi kadus.', 'Ütle, mis bussiga ja mis kell sa sõitsid.', 'Küsi, kas see on leitud.', 'Küsi, millal saad selle kätte.']],
        ['B (büroo)', ['Küsi nime.', 'Küsi, kuidas asi välja näeb.', 'Küsi aega ja bussi numbrit.', 'Ütle, et asi on olemas.', 'Ütle, et dokument tuleb kaasa võtta.']], [90, 120]),
        'Üks-ühele: õpetaja töötab büroos ja räägib alguses kiiresti. Õpilane küsib üle ja ütleb lihtminevikus, mis juhtus. Siis vahetage rollid.'),
      teach(tag(B.speaking('077_t_pic', 'Eksaminurk: pilt ja küsimused.', 'Kirjelda pilti umbes minut. Siis vasta õpetaja küsimustele eilse päeva kohta.', ['Kes on pildil ja kus nad on?', 'Mida Sofia Annale näitab?', 'Mis Sofiaga eile juhtus?', 'Mis sinuga viimati tööl või koolis juhtus?', 'Mida sa teed, kui sa jääd hiljaks?'], [60, 120], ['Pildil on …', 'Sofia näitab …', 'Eile juhtus …']), { task: 'S06', harno: 'S1', level: 4 }),
        'Nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemaküsimused; kokku umbes 10 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      tag(B.listening('077_t_voice', 'Büroo häälsõnum.', 'Helju jättis Sofiale sõnumi. Kuula kaks korda ja tee kausta kohta märkmed.', [
        'Helju: Tere, Sofia! Siin Helju Tamm kadunud asjade büroost. Te helistasite täna hommikul sinise kausta pärast. Mul on teile hea uudis.',
        'Helju: Bussijuht leidis kausta eile õhtul, kui ta bussi pesi. Kaust oli viimase istme all. See on natuke märg, aga paberid on terved. Ma panin need kuivama.',
        'Helju: Kaust on nüüd meie büroos. Büroo on Masina tänaval, maja number kaksteist, teisel korrusel. Me oleme avatud esmaspäevast reedeni kella üheksast viieni.',
        'Helju: Palun võtke kaasa dokument. Ilma dokumendita ma kausta anda ei saa. Maksma ei pea midagi.',
        'Helju: Kui te ei saa ise tulla, võib tulla ka teine inimene. Siis peab tal olema teie kiri. Kirjas on teie nimi ja allkiri.',
        'Helju: Teisipäeval ja neljapäeval on meil väga palju inimesi, aga kolmapäeval on tavaliselt vaikne. Parkida saab maja ees, aga ainult pool tundi. Bussiga on ka lihtne: kuue peatus on otse ukse juures.',
        'Helju: Ma hoian kausta kolm kuud, aga palun tulge varem, sest meil on väga vähe ruumi. Kui on küsimusi, helistage numbril 640 3322. Kena päeva!',
      ], ['Kausta leidis [bussijuht].', 'Kaust oli viimase [istme] all.', 'Paberid on [terved].', 'Büroo asub [Masina] tänaval.', 'Sofia peab kaasa võtma [dokumendi|dokument].', 'Kausta eest ei pea [maksma].', 'Teisel inimesel peab olema Sofia [kiri].', 'Kaust on büroos kuni [kolm|3] kuud.']), { task: 'L07' }),
      tag(B.examWriting('077_t_story', 'Mis eile juhtus?', 'Kirjuta 60–80 sõnaga, mis sinuga eile või sel nädalal juhtus. Kasuta järjekorra sõnu.', 'jutt', {
        situation: 'Maret kogub lugusid Lugude õhtu jaoks. Lugu on päris ja lihtminevikus.',
        points: ['Millal ja kus see oli?', 'Mis kõigepealt juhtus?', 'Mis juhtus äkki?', 'Kuidas see lõppes?'],
        words: [60, 80], opening: '', closing: '',
      }), { main: true }),
      tag(B.writing('077_t_edit', 'Paranda oma lugu.', 'Loe oma lugu uuesti. Kontrolli järjekorra sõnu ja mineviku vorme. Kirjuta lugu puhtalt.', [5, 7], ['kõigepealt', 'siis', 'äkki', 'lõpuks'], 2), { task: 'W10' }),
      tag(B.speaking('077_t_record', 'Salvesta: mis juhtus.', 'Salvesta kodus 45–60 sekundit: räägi oma lugu nii, et Maret saab järjekorrast aru.', ['Millal ja kus see oli?', 'Mis oli kõigepealt?', 'Mis juhtus siis?', 'Kuidas see lõppes?'], [45, 60], ['Eile ma …', 'Pärast seda …', 'Õnneks …']), { task: 'S15' }),
      B.rubric('077_t_rubric', 'Hindamine.', 'Õpetaja hindab sinu lugu: iga rida 0–3 punkti, kokku 12 punkti.', ['Sisu: lool on aeg, koht, ootamatu sündmus ja lõpp.', 'Järjekord: kõigepealt, siis, pärast seda, lõpuks on õiges kohas.', 'Vormid: tegusõnad on minevikus, ka eitus.', 'Pikkus: tekstis on 60–80 sõna.']),
      B.selfcheck('077_t_self', ['Ma saan kuuldust aru, mis teisega juhtus.', 'Ma ütlen järjekorras: kõigepealt, siis, pärast seda, lõpuks.', 'Ma helistan büroosse ja ütlen, mis kadus.', 'Ma kirjutan, mis minuga eile juhtus.'], 'Lugu on kirjas'),
    ],
  },

  'a2-078': {
    title: 'Lühike lugu minevikus',
    canDo: 'Ma loen lühikest lugu minevikus, vastan küsimustele kes, kus, millal ja miks ning räägin oma loo algusest lõpuni vähemalt kaheksa lausega.',
    discover: [
      B.review('078_d_review', [['Mis jäi Sofial teisipäeval bussi?', 'a2-077'], ['Mitu nädalat kestis sinu õppeplaan kevadel?', 'a2-069'], 'Mis on sinu kõige vanem mälestus Eestist?']),
      B.text('078_d_goal', 'Sofia lugu', 'Esmaspäev, 13. september. Täna on keelekoolis esimene proov: õpilased räägivad oma lugusid Aunele. Sofia ei taha rääkida ainult halvast teisipäevast. Tal on üks parem lugu ajast, kui ta töötas Tartus raamatupoes. Selles tunnis loed sa seda lugu ja räägid pärast oma loo.'),
      tag(B.reading('078_d_story', 'Sofia lugu keelekooli lehes.', 'Vaata pealkirja ja arva: mis oli kirjas? Siis loe ja vasta lühidalt.', 'Kiri raamatus',
        'Enne Tallinna töötasin ma kaks aastat Tartus ühes väikeses raamatupoes. Meil olid ka vanad raamatud. Ühel külmal jaanuari hommikul tuli poodi vana mees, härra Ilves. Ta tõi kaks kasti raamatuid ja ütles, et kolib väikesesse korterisse. Raamatutele ei olnud seal enam ruumi. Ta sai oma raha ja läks ära.\n\nÕhtul hakkasin ma raamatuid vaatama. Ühe vana luuleraamatu vahel oli ümbrik. Ma ei tahtnud seda lugeda, aga ümbrik oli lahti. Kiri oli aastast 1965. Üks noor mees, Ants, kirjutas Leidale: „Ma ootan sind laupäeval raudteejaamas. Kui sa ei tule, sõidan ma üksi Tallinna.”\n\nÄkki sain ma aru, et härra Ilvese nimi on Ants! Aga kes oli Leida? Kas ta tuli jaama? Järgmisel päeval helistasin ma härra Ilvesele, aga ta ei võtnud telefoni. Kolmandal päeval läksin ma tema juurde.\n\nUkse tegi lahti väike vana naine. „Mina olen Leida,” ütles ta. Ma andsin talle kirja. Ta luges seda ja hakkas nutma, siis naerma. „Ma tulin jaama,” ütles ta. „Me oleme juba viiskümmend viis aastat abielus. Ma unustasin selle kirja täiesti ära.” Siis tegi ta mulle kohvi. Raamatu viisin ma järgmisel päeval tagasi ja raha ma selle eest ei võtnud.',
        [['Kus Sofia enne Tallinna töötas?', 'Tartus raamatupoes|raamatupoes|Tartus'], ['Millal härra Ilves poodi tuli?', 'jaanuaris|ühel külmal jaanuari hommikul|jaanuari hommikul'], ['Miks ta oma raamatud ära andis?', 'ta kolis väikesesse korterisse|korteris ei olnud ruumi|ruumi ei olnud'], ['Kust Sofia kirja leidis?', 'luuleraamatu vahelt|raamatu vahelt|vanast raamatust'], ['Kes kirjutas kirja?', 'Ants|härra Ilves'], ['Kus Ants Leidat ootas?', 'raudteejaamas|jaamas'], ['Miks Sofia härra Ilvese juurde läks?', 'ta ei võtnud telefoni|telefoni ei võetud'], ['Mis Leida ja Antsiga pärast kirja juhtus?', 'nad abiellusid|nad on abielus|Leida tuli jaama']]), { task: 'R13' }),
      tag(B.vocab('078_d_vocab', 'Tunni sõnad.', ['mälestus — воспоминание', 'raamat — книга', 'kiri — письмо', 'unustama — забывать', 'naerma — смеяться', 'tagasi — обратно', 'pood — магазин', 'vana — старый', 'jaam — станция', 'aasta — год']), { topic: ['mälestus'] }),
      B.notice('078_d_notice', 'Märka: kes, kus, millal, miks?', [
        'Kes? **Vana mees** tuli poodi. Keda? Ma nägin **vana meest**.',
        'Kus? **Raamatupoes**, **Tartus**, **jaamas**.',
        'Millal? **Ühel hommikul**, **järgmisel päeval**, **kaks aastat tagasi**.',
        'Miks? Ma läksin tema juurde, **sest** ta ei võtnud telefoni.',
        'Aeg on ees, tegusõna on teine: **Järgmisel päeval helistasin** ma talle.',
        'Eitus on ikka sama: ma, ta ja nad **ei võtnud**, **ei tahtnud**, **ei teadnud**.',
      ], 'full'),
      B.table('078_d_rule', 'Ma, ta, nad.', 'Lugu räägib Sofia, siis Leida. Kirjuta iga tegusõna kolm mineviku vormi.', 'Tegusõna, Ma …, Ta …, Nad …', [
        'helistama | [helistasin] | [helistas] | [helistasid]', 'võtma | [võtsin] | [võttis] | [võtsid]', 'tahtma | [tahtsin] | [tahtis] | [tahtsid]', 'teadma | [teadsin] | [teadis] | [teadsid]', 'leidma | [leidsin] | [leidis] | [leidsid]', 'naerma | [naersin] | [naeris] | [naersid]', 'ütlema | [ütlesin] | [ütles] | [ütlesid]', 'lugema | [lugesin] | [luges] | [lugesid]',
      ], 'g_notice'),
      B.wordforms('078_d_forms', 'Kes seda teeb?', 'Tegusõnast saab inimene: kes loeb, on lugeja. Kirjuta sõna.', [
        ['lugema', 'kes loeb?', 'lugeja'], ['kuulama', 'kes kuulab?', 'kuulaja'], ['müüma', 'kes müüb?', 'müüja'], ['õpetama', 'kes õpetab?', 'õpetaja'],
        ['jutustama', 'kes jutustab?', 'jutustaja'], ['ostma', 'kes ostab?', 'ostja'], ['sõitma', 'kes sõidab?', 'sõitja'], ['kirjutama', 'kes kirjutab?', 'kirjutaja'],
      ], 'half', 'g_vocab'),
      tag(B.letter('078_d_letter', 'Kiri ühest vanast asjast.', 'Sofia kirjutas oma loost. Kirjuta sina sõbrale ühest vanast asjast 70–90 sõna.', 'Tere!', 'Kallistan', [70, 90]), { task: 'W04' }),
      teach(tag(B.speaking('078_d_survey', 'Küsitlus: kas sa mäletad?', 'Küsi kolmelt inimeselt samad küsimused. Kellel on kõige parem mälestus?', ['Millal sa esimest korda Tallinnas olid?', 'Mis oli sinu esimene töö?', 'Mis raamatut sa lapsena lugesid?', 'Mis oli sinu esimene eesti sõna?', 'Mis on sinu kõige ilusam mälestus?'], [60, 120], ['Esimest korda olin ma …', 'Ma töötasin …', 'Ma mäletan, et …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Sofia, Tom, Leida). Lõpus ütleb õpilane, kellel oli kõige parem mälestus.'),
    ],
    practice: [
      B.categorize('078_p_sort', 'Kes, kus või millal?', 'Aune teeb tahvlile kolm tulpa. Pane iga loo osa õigesse tulpa.', [
        ['Kes?', ['vana mees', 'noor õpetaja', 'Sofia ülemus', 'minu naaber', 'väike poiss']],
        ['Kus?', ['raudteejaamas', 'vanaema juures', 'Saaremaal', 'metsas', 'bussipeatuses']],
        ['Millal?', ['kaks aastat tagasi', 'ühel hommikul', 'jaanuaris', 'järgmisel päeval', 'eelmisel suvel']],
      ], 'full', 'g_vocab'),
      B.choice('078_p_form', 'Õige vorm loos.', 'Leida räägib, mis juhtus 1965. aastal. Vali igasse lausesse õige vorm.', [
        ['Sel laupäeval ___ ma kell seitse raudteejaama.', 'läksin', 'lähen', 'minema'], ['Ants ei ___ mind esimesena, sest seal oli palju inimesi.', 'näinud', 'nägi', 'näe'], ['Mul oli suur kohver, aga ma ___ seda ise.', 'kandsin', 'kannan', 'kandma'], ['Minu ema ei ___, et ma Tallinna lähen.', 'teadnud', 'teadis', 'tea'],
        ['Rong ___ täpselt kell kaheksa.', 'väljus', 'väljub', 'väljuma'], ['Tallinnas me ___ esimese korteri Kalamajas.', 'leidsime', 'leiame', 'leidsid'], ['___ aasta pärast me abiellusime.', 'Ühe', 'Üks', 'Ühel'], ['Seda kirja ma ei ___ enam kunagi vaadanud.', 'ole', 'olen', 'oli'],
      ], 'full', 'g_notice'),
      tag(B.reading('078_p_programme', 'Õhtu kava.', 'Ene tegi õhtu kava. Leia sealt õige aeg ja jutustaja. Vasta lühidalt.', 'Lugude õhtu 24. septembril',
        'Kell 18.00. Tervitus. Maret ütleb, kuidas õhtu läheb.\n\nKell 18.10. Tom: „Kala ja vihm”. 5 minutit.\n\nKell 18.20. Olga: „Lapsed minu voodis”. 3 minutit.\n\nKell 18.30. Dmitri: „Lift ei tööta”. 5 minutit.\n\nKell 18.40. Paus. Jaan pakub suppi ja kooki. Supp maksab 4 eurot, kook 3 eurot, kohv ja tee on tasuta.\n\nKell 19.10. Lucía: „Rahakott ja kala”. 3 minutit.\n\nKell 19.20. Jaan: „Võti”. 5 minutit. Jaan ei ole õpilane, aga ta tahab ka rääkida.\n\nKell 19.30. Sofia: „Kiri raamatus”. 5 minutit.\n\nKell 19.45. Mäng „Kas sa oled kunagi?”. Kõik mängivad, ka külalised.\n\nKell 20.15. Lõpp. Aune teeb kõigist pilti.',
        [['Kes räägib õhtul esimesena?', 'Tom'], ['Mitu minutit kestab Olga lugu?', 'kolm|3|3 minutit'], ['Mis kell algab paus?', 'kell 18.40|18.40'], ['Kui palju maksavad supp ja kook kokku?', 'seitse eurot|7 eurot'], ['Kelle lugu on pärast pausi esimene?', 'Lucía|Lucía lugu'], ['Miks on Jaani nimi kavas eriline?', 'ta ei ole õpilane'], ['Kes mängivad kell 19.45?', 'kõik|kõik, ka külalised'], ['Mida Aune lõpus teeb?', 'pilti|teeb kõigist pilti']]), { task: 'R08' }),
      B.listening('078_p_rehearsal', 'Proov keelekoolis.', 'Maret räägib, mida Aune proovil märkas. Kuula kaks korda, kirjuta lünka 1–2 sõna.', [
        'Maret: Head õpilased, aitäh! Täna oli meie esimene proov. Aune kuulas kõiki ja kirjutas mulle väikese nimekirja. Ma loen selle teile ette.',
        'Maret: Kõigepealt Tom. Sinu lugu on väga naljakas, aga sa räägid liiga kiiresti. Kala ei jookse ära, ütles Aune. Palun räägi aeglasemalt ja vaata inimesi.',
        'Maret: Olga, sinu lugu oli täna kõige parem. Sa rääkisid ainult kolm minutit, aga kõik said aru. Sa kartsid enne väga, aga pole vaja karta.',
        'Maret: Dmitri, sa kasutad palju olevikku. Sa ütled: lift jääb seisma, ma helistan. Aga see oli eelmisel reedel! Palun ütle: lift jäi seisma, ma helistasin.',
        'Maret: Lucía, sinu lõpp on väga hea, aga algus oli liiga pikk. Ütle kohe, millal ja kus see oli. Kuulajad ei pea teadma, mis ilm sel päeval oli.',
        'Maret: Sofia, sinu lugu on kõige pikem. Aune soovitab ära jätta raamatute kastid. Alusta kohe kirjast. Siis tahavad kõik kohe teada, mis edasi juhtub.',
        'Maret: Viimane asi. Kõik peavad kaasa võtma oma kolm kaarti. Kes kaarti ei vaja, paneb selle taskusse. Järgmine proov on esmaspäeval, 20. septembril, seekord kohvikus Pann.',
        'Maret: Jaan andis meile selleks tunniks oma väikese saali. Ta tahab ka ise harjutada, sest tema lugu ei ole veel valmis. Nii et palun olge tema vastu head!',
      ], ['Tom räägib liiga [kiiresti].', 'Täna oli kõige parem [Olga] lugu.', 'Dmitri kasutab liiga palju [olevikku].', 'Lucía loo algus oli liiga [pikk].', 'Sofia peab loo alustama [kirjast].', 'Kõik peavad kaasa võtma oma [kaardid|kolm kaarti].', 'Järgmine proov on kohvikus [Pann].', 'Jaani lugu ei ole veel [valmis].']),
      B.translation('078_p_tr', 'Vene keelest: Sofia lugu.', 'Sofia räägib emale vene keeles. Kuidas ta ütleb eesti keeles? Kirjuta vihikusse.', ['Я работала в книжном магазине в Тарту.', 'Однажды утром в магазин пришёл старый мужчина.', 'Он принёс две коробки книг.', 'Вечером я нашла в книге письмо.', 'На следующий день я позвонила ему.', 'Он не взял телефон.', 'Его жена начала смеяться.', 'Я не взяла за книгу деньги.']),
      teach(tag(B.rolecards('078_p_cards', 'Kaks lugu.', 'A teab ühte lugu, B teist. Küsi märksõnade järgi ja kirjuta vastused üles.', 'Sinu lugu: Tom läks 5. septembril Arvoga jõe äärde, istus kolm tundi, kala ei saanud, sai märjaks. Küsi B-lt Dmitri loo kohta: Kes? Kus? Millal? Mis juhtus? Miks? Kuidas lõppes?', 'Sinu lugu: Dmitri jäi eelmisel reedel kontoris lifti, telefonis oli viis protsenti akut, ootas 40 minutit. Küsi A-lt Tomi loo kohta: Kes? Kus? Millal? Mis juhtus? Miks? Kuidas lõppes?', ['Kes see oli?', 'Kus see juhtus?', 'Millal see oli?'], ['Ta läks …', 'See oli …', 'Lõpuks …']), { task: 'S05' }),
        'Üks-ühele: õpetaja ja õpilane on mõlemad küsijad: kumbki ei näe teise kaarti. Lõpus jutustab õpilane õpetaja loo. Kasuta lihtminevikku.'),
      teach(tag(B.examWriting('078_p_note', 'Eksaminurk: sõnum sõbrale.', 'Sa leidsid kohvikust sõbra telefoni. Kirjuta talle 40–60 sõna ja vasta kõigile punktidele.', 'teade', {
        situation: 'Eile õhtul olite kohvikus Pann koos. Pärast seda leidsid sa toolilt sõbra telefoni. Sõber saab lugeda sinu kirja arvutist.',
        points: ['Kus ja millal sa telefoni leidsid?', 'Kuidas sa teadsid, et see on tema telefon?', 'Kus telefon praegu on?', 'Kus ja millal te kohtute?'],
        words: [40, 60], opening: 'Tere!', closing: '',
      }), { task: 'W02', harno: 'W2a' }),
        'Nagu Harno A2 kirjutamise 2. osas: lühike sõnum sõbrale. Eksamil on vähemalt 30 sõna; siin on tekst pikem. Õpilane kirjutab ise, aeg umbes 8 minutit. Hinda nagu eksamil: 12 punkti.'),
      teach(tag(B.speaking('078_p_opinion', 'Mis teeb loo heaks?', 'Ütle kolmele inimesele, milline lugu sulle meeldis ja miks. Räägi iga kord kiiremini.', ['Mis lugu sulle kõige rohkem meeldis?', 'Miks see lugu oli hea?', 'Kas sulle meeldivad naljakad või kurvad lood?', 'Kes sinu peres räägib kõige paremini?'], [60, 120], ['Mulle meeldis …, sest …', 'Minu arvates on hea lugu …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane ütleb oma arvamuse õpetajale kolm korda, iga kord natuke kiiremini; õpetaja küsib ainult: „Miks?”'),
    ],
    transfer: [
      B.text('078_t_sit', 'Kes kellega räägib?', 'Aune kirjutas igast jutustajast lühikese märkme. Vaata, mis kellelegi sobib. Siis helistad sina Jaanile ja räägid pärast oma loo lõpuni. Kuulaja peab kõigest aru saama: kes, kus, millal, mis juhtus ja miks.'),
      tag(B.profiles('078_t_people', 'Neli jutustajat.', 'Loe Aune märkmeid iga jutustaja kohta ja täida laused.', [
        ['Tom', ['räägib kiiresti', 'lugu on naljakas', 'tahab olla esimene', 'kardab, et unustab sõnad', 'töötas eile hilja', 'tuleb koos Arvoga'], ['Tom peab rääkima [aeglasemalt].', 'Ta võib kaasa võtta oma [kaardid|kolm kaarti].']],
        ['Olga', ['lugu on lühike', 'kardab palju inimesi', 'lapsed tulevad ka kuulama', 'rääkis proovis hästi', 'ei taha mikrofoni', 'istub ukse lähedal'], ['Olgal ei ole vaja [karta].', 'Tema lugu kestab ainult [kolm|3] minutit.']],
        ['Dmitri', ['kasutab olevikku', 'lugu on eelmisest reedest', 'lõpp on hea', 'räägib selgelt', 'tuleb otse töölt', 'tahab rääkida enne pausi'], ['Dmitri peab rääkima [minevikus].', 'Õige vorm on „lift jäi [seisma]”.']],
        ['Sofia', ['lugu on pikk', 'kastid ei ole tähtsad', 'kiri on kõige huvitavam', 'kolleegid tulevad kuulama', 'räägib pärast pausi', 'kardab Liisi ees rääkida'], ['Sofia alustab loo [kirjast].', 'Lugu peab olema [lühem].']],
      ], '2'), { level: 3 }),
      teach(B.phoneCards('078_t_call', 'Kõne Jaanile.', 'A helistab kohvikusse ja küsib järgmise proovi kohta. B on Jaan. Siis vahetage.',
        'Järgmine proov on 20. septembril kohvikus Pann. A tahab ka oma sõbra kaasa võtta ja ei tea, kas seal on ruumi.',
        ['A (õpilane)', ['Ütle, kes sa oled.', 'Ütle, et Aune kuulas täna sinu lugu.', 'Küsi, mis kell proov algab.', 'Küsi, kas sõber võib ka tulla.', 'Küsi, kas seal saab süüa.']],
        ['B (Jaan)', ['Küsi, kuidas proov läks.', 'Ütle aeg.', 'Ütle, et kohti on piisavalt.', 'Ütle, mida köök pakub.', 'Küsi, mis lugu A räägib.']], [90, 120]),
        'Üks-ühele: õpetaja on Jaan ja küsib lõpus: „Mis sinu lugu on?” Õpilane räägib selle lühidalt lihtminevikus. Siis vahetage rollid.'),
      teach(tag(B.speaking('078_t_tell', 'Minu lugu.', 'Räägi õpetajale oma lugu vähemalt kaheksa lausega. Pärast küsib õpetaja kaks küsimust.', ['Kes selles loos on?', 'Kus ja millal see oli?', 'Mis juhtus kõigepealt?', 'Mis juhtus äkki ja miks?', 'Kuidas lugu lõppes?'], [90, 120], ['See juhtus …', 'Kõigepealt ma …', 'Äkki …', 'Lõpuks …']), { task: 'S02', level: 4, main: true }),
        'Üks-ühele: õpilane räägib vabalt, õpetaja ei sega. Siis küsib õpetaja: „Miks see juhtus?” ja „Mida sa siis tundsid?” Hinda: kas kaheksa lauset on olemas ja kas vormid on minevikus.'),
      tag(B.writing('078_t_write', 'Minu lugu paberil.', 'Kirjuta oma lugu 6–8 lausega oma kolme kaardi järgi. Pane lugu ka Mareti kausta.', [6, 8], ['kus', 'millal', 'sest', 'lõpuks'], 2), { task: 'W06' }),
      tag(B.speaking('078_t_record', 'Salvesta: minu lugu.', 'Salvesta kodus 45–60 sekundit: räägi oma lugu ilma paberita, vaata ainult kaarte.', ['Kus ja millal see oli?', 'Mis juhtus?', 'Miks see juhtus?', 'Kuidas lugu lõppes?'], [45, 60], ['See oli …', 'Äkki …', 'Sest …']), { task: 'S15' }),
      B.rubric('078_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Loos on kaheksa lauset: kes, kus, millal, mis juhtus ja miks.', 'Vormid on minevikus, ka eitus: ei võtnud, ei teadnud.', 'Telefonikõnes said kõik küsimused vastuse.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('078_t_self', ['Ma loen lugu ja vastan: kes, kus, millal, miks.', 'Ma ütlen: ühel hommikul, järgmisel päeval, kaks aastat tagasi.', 'Ma küsin teise loo kohta märksõnade järgi.', 'Ma räägin oma loo kaheksa lausega.'], 'Lugu on räägitud'),
    ],
  },

  'a2-079': {
    title: 'Kogemus: olen käinud',
    canDo: 'Ma loen teiste kogemustest ja kirjutan 50–70-sõnalise kirja: kus ma olen käinud, mida ma olen proovinud ja mida ma ei ole veel teinud.',
    discover: [
      B.review('079_d_review', [['Mis oli vana raamatu vahel?', 'a2-078'], ['Kuhu sa viimati sõitsid ja millega?', 'a2-059'], 'Kas sa oled kunagi Tartus käinud?']),
      B.text('079_d_hook', 'Mäng lõpus', 'Esmaspäev, 27. september. Reedel oli kohvik Pann inimesi täis. Kõigepealt räägiti lood ja lõpus alustas Maret mängu „Kas sa oled kunagi …?”. Ene salvestas mängu telefoniga. Nüüd teeb ta keelekooli lehte ja küsib sama: „Kas sa oled kunagi midagi päris uut proovinud?” Neli õpilast vastasid kohe.'),
      tag(B.vocab('079_d_vocab', 'Tunni sõnad.', ['kunagi — когда-нибудь', 'juba — уже', 'veel — ещё', 'kogemus — опыт', 'proovima — пробовать', 'käima — ходить / бывать', 'ujuma — плавать', 'lendama — летать', 'kord — раз', 'reis — поездка']), { topic: ['kogemus'] }),
      tag(B.reading('079_d_paper', 'Keelekooli leht.', 'Loe nelja vastust. Mis pealkiri sobib? Vasta ka teistele küsimustele lühidalt.', 'Kas sa oled kunagi …?',
        'Tom. Ma olen palju reisinud, aga kala ei olnud ma varem püüdnud. Sel sügisel läksin esimest korda Arvoga kalale. Ma ei saanud ühtegi kala, aga Arvo kalasupp oli väga hea. Ma tahan veel proovida.\n\nLucía. Hispaanias ei olnud ma kunagi sauna näinud. Eelmisel talvel kutsus naaber mind oma sauna. Kõigepealt arvasin, et ma ei jaksa, seal oli väga kuum. Siis jooksime lumme. Pärast seda oli mul väga hea olla. Nüüd olen ma saunas käinud juba kümme korda. Ma ei ole ainult veel talveujumist proovinud.\n\nDmitri. Olen elus palju töötanud, aga ma ei ole kunagi laval olnud. Lugude õhtu oli minu esimene kord. Mul olid väga külmad käed ja mu hääl oli alguses vaikne. Jutt läks siiski hästi ja inimesed naersid õiges kohas. Pärast tuli üks vana mees minu juurde. Ka tema oli liftis kinni olnud. Nüüd ma enam nii väga ei karda.\n\nOlga. Mina ei ole kunagi lennukiga lennanud. Rongiga ja bussiga olen ma sõitnud väga palju, ka Moskvasse. Järgmisel kevadel lendame lastega Barcelonasse. Lucía lubas meile kõike näidata. Lapsed on juba õnnelikud ja räägivad sellest iga päev, aga mina kardan natuke. Sõbrad ütlevad, et see on väga lihtne.',
        [['Mis pealkiri sobib Tomile: „Kala ja supp” või „Saun ja lumi”?', 'Kala ja supp'], ['Mis pealkiri sobib Lucíale: „Esimene lend” või „Saun ja lumi”?', 'Saun ja lumi'], ['Mis pealkiri sobib Dmitrile: „Esimene kord laval” või „Kala ja supp”?', 'Esimene kord laval'], ['Mis pealkiri sobib Olgale: „Esimene lend” või „Esimene kord laval”?', 'Esimene lend'], ['Kes kutsus Lucía sauna?', 'naaber'], ['Mida Lucía ei ole veel proovinud?', 'talveujumist|talveujumine'], ['Millised olid Dmitri käed?', 'külmad|väga külmad'], ['Kuhu Olga lastega lendab?', 'Barcelonasse']]), { task: 'R09' }),
      tag(B.truefalse('079_d_true', 'Kes mida on proovinud?', 'Mõtle nelja vastuse peale. Kas see lause on õige või vale?', [['Tom on elus palju reisinud.', true], ['Tom on juba palju kala püüdnud.', false], ['Lucía on saunas käinud kümme korda.', true], ['Lucía on talvel meres ujunud.', false], ['Dmitri on palju töötanud.', true], ['Dmitri on tihti laval olnud.', false], ['Olga on rongiga Moskvasse sõitnud.', true], ['Olga on lennukiga välismaal käinud.', false]], 'full', 'g_vocab'), { task: 'R14' }),
      B.notice('079_d_notice', 'Märka: olen käinud, käisin eile', [
        'Kogemus, kindel aeg ei ole tähtis: Ma **olen käinud** Tartus. Ta **on näinud** merd.',
        'Kindel aeg: **Eile käisin** ma Tartus. **Suvel nägi** ta merd.',
        'Küsimus: **Kas sa oled kunagi** Saaremaal **käinud**?',
        'Vastus: **Jah, olen küll.** · **Ei, ei ole.** · **Ei, veel ei ole.**',
        'Isikud: ma **olen**, sa **oled**, ta **on**, me **oleme**, te **olete**, nad **on** + **käinud**',
        'Sama vorm kui eituses: ma ei **käinud**, ma olen **käinud**.',
      ], 'full'),
      B.table('079_d_rule', 'Olen käinud, ei ole käinud.', 'Ene koostab mängu jaoks tabelit. Kirjuta iga tegusõna kaks vormi.', 'Tegusõna, Jah: ma olen …, Ei: ma ei ole …', [
        'käima | [käinud] | [käinud]', 'nägema | [näinud] | [näinud]', 'proovima | [proovinud] | [proovinud]', 'sööma | [söönud] | [söönud]', 'lugema | [lugenud] | [lugenud]', 'elama | [elanud] | [elanud]', 'sõitma | [sõitnud] | [sõitnud]', 'töötama | [töötanud] | [töötanud]',
      ], 'g_notice'),
      tag(B.listening('079_d_game', 'Mäng kohvikus.', 'Maret küsib ja külalised vastavad. Kuula kaks korda, kirjuta lünka üks sõna või number.', [
        'Maret: Head külalised, nüüd mängime! Mina küsin ja kes on seda teinud, tõuseb püsti. Esimene küsimus: kas te olete kunagi hobusega sõitnud?',
        'Jaan: Mina olen! Viktori talus, kui olin kaheksa aastat vana. Hobune läks metsa ja mina kukkusin maha.',
        'Maret: Kas sa said haiget, Jaan?',
        'Jaan: Natuke. Hobune tuli ise koju, aga mina tulin jalgsi. Ema ei teadnud sellest midagi, sest Viktor ei rääkinud talle. Nüüd ma räägin esimest korda.',
        'Maret: Väga hea, Jaan. Teine küsimus: kas te olete kunagi Lätis käinud? Oo, kaksteist inimest! Anna, sina tõusid ka. Millal sa seal käisid?',
        'Anna: Käisin eelmisel kevadel Riias, töö pärast. Aga linna ei jõudnud ma üldse vaadata.',
        'Maret: Kolmas küsimus on raskem. Kas te olete kunagi eesti keeles naabriga tülli läinud? Tom, ainult sina?',
        'Tom: Jah. Naaber ütles, et minu ratas on tema ukse ees. Ma tahtsin talle vastata, aga ma ei leidnud sõnu. Lõpuks ütlesin ma: „Head aega!” ja läksin ära.',
        'Lucía: Ja mis pärast sai? Kas te olete naabriga nüüd sõbrad?',
        'Tom: Jah, oleme küll. Ta tõi mulle järgmisel päeval kooki. Sellest ajast peale olen ma temaga ainult eesti keeles rääkinud.',
        'Maret: Oi, see on hea! Neljas küsimus: kas te olete kunagi kohtus olnud? Mitte keegi? Õnneks. Viies küsimus: kas keegi on kunagi lennukist alla hüpanud?',
        'Markus: Mina olen. Kümme aastat tagasi, langevarjuga, ainult üks kord. Kartsin väga, aga rohkem ma seda ei proovi. Sellest ma räägin ainult pärast kooki.',
        'Anna: Markus, sa oled seda juba kolm korda rääkinud. Iga kord on lennuk kõrgemal!',
        'Maret: Veel üks küsimus. Kas keegi on kunagi õpetajat keelekoolis parandanud? Olga, ma nägin, et sina tõusid!',
        'Olga: Jah, üks kord. Maret, sa kirjutasid kevadel tahvlile ühe sõna valesti. Ma tahtsin seda kohe öelda, aga ma ei julgenud. Ma kirjutasin sulle pärast tundi kirja.',
        'Maret: Õige! Ja sellest ajast peale ma tean, et minu õpilased oskavad juba väga hästi. Kes veel? Viktor, sina ka?',
        'Viktor: Ei, mina olen ainult jalgrattaid parandanud. Ma olen elus kolm tuhat ratast parandanud, aga õpetajat veel mitte.',
        'Maret: Viimane küsimus Sofiale. Sofia, kas sa oled kunagi Tuul Logistikas koosolekule hiljaks jäänud?',
        'Sofia: Jah, ainult üks kord! Ja Liis istub täna seal, nii et ma ei räägi rohkem.',
        'Maret: Aitäh kõigile! Kohv on veel kuum ja koogi saab ka kaasa võtta.',
      ], ['Jaan sõitis hobusega [Viktori] talus.', 'Lätis oli käinud [kaksteist|12] inimest.', 'Anna käis Riias [eelmisel] kevadel.', 'Anna ei jõudnud [linna] vaadata.', 'Tom ütles naabrile lõpuks: „Head [aega]!”', 'Kohtus ei ole olnud [keegi].', 'Markus hüppas lennukist alla [kümme|10] aastat tagasi.', 'Täna on kohvikus ka [Liis].']), { task: 'L03' }),
      B.dialogue('079_d_chat', 'Sofia ja Lucía kirjutavad.', 'Pärast õhtut kirjutavad sõbrannad teineteisele. Kirjuta lünka sobiv vorm.', 'Lucía', 'Sofia', [
        ['A', 'Tere! Kas sa oled juba koju [jõudnud]?'], ['B', 'Jah, ma jõudsin alles kell üksteist.'], ['A', 'Mina olen nii väsinud! Ma ei ole kunagi nii palju [rääkinud].'], ['B', 'Sa rääkisid väga hästi. Kas sa [oled] Anna ja Markusega varem kohtunud?'],
        ['A', 'Ei, täna [nägin] ma neid esimest korda. Nad on toredad!'], ['B', 'Markus on palju reisinud. Ta ütles, et ta on [käinud] viiekümnes riigis.'], ['A', 'Oi! Aga kas ta on kunagi Hispaanias [elanud]?'], ['B', 'Ei ole. Ta käis seal ainult kaks korda puhkusel.'],
        ['A', 'Siis ta peab minu ema juurde sõitma! Kas sina oled paellat [proovinud]?'], ['B', 'Ei, veel ei ole.'], ['A', 'Järgmisel nädalal teen ma seda. Tule ka!'],
      ], 'g_vocab'),
      teach(tag(B.speaking('079_d_432', 'Minu kogemus kolm korda.', 'Mida sa oled proovinud? Räägi kolm korda: 2, 1,5 ja 1 minut.', ['Mida huvitavat sa oled proovinud?', 'Millal ja kus see oli?', 'Kes oli sinuga koos?', 'Mida sa ei ole veel proovinud?', 'Mida sa tahad proovida?'], [60, 120], ['Ma olen proovinud …', 'See oli …', 'Ma ei ole veel …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama lugu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda.'),
    ],
    practice: [
      B.transformation('079_p_change', 'Kogemus või kindel aeg?', 'Ene muudab laused. Kirjuta lause etteantud alguse järgi uue ajavormiga.', [
        ['Ma käisin eile Pärnus.', 'Ma olen …', 'Ma olen Pärnus käinud.'],
        ['Ta nägi eelmisel aastal Soome lahte.', 'Ta on …', 'Ta on Soome lahte näinud.'],
        ['Me sõime eile õhtul Pannis kala.', 'Me oleme …', 'Me oleme Pannis kala söönud.'],
        ['Kas sa proovisid suvel paellat?', 'Kas sa oled kunagi …', 'Kas sa oled kunagi paellat proovinud?'],
        ['Ma olen Riias käinud.', 'Eelmisel kevadel …', 'Eelmisel kevadel käisin ma Riias.|Eelmisel kevadel ma käisin Riias.'],
        ['Tom on Arvoga kalal käinud.', 'Sel sügisel …', 'Sel sügisel käis Tom Arvoga kalal.'],
        ['Ma ei lennanud lennukiga.', 'Ma ei ole kunagi …', 'Ma ei ole kunagi lennukiga lennanud.'],
        ['Ta ei ole seda raamatut lugenud.', 'Eile ta …', 'Eile ta ei lugenud seda raamatut.'],
      ]),
      teach(tag(B.adsmatch('079_p_ads', 'Eksaminurk: kolm kuulutust.', 'Ene pani lehte kolm kuulutust. Mis tekstis on see info? Kirjuta täht.', [
        ['Esimene lend', 'Kas sa ei ole kunagi lennanud? Lennujaamas on igal laupäeval tasuta kursus neile, kes kardavad. Lennuk ei tõuse õhku, aga sa saad kõike näha ja proovida. Piloot räägib ja vastab küsimustele. Kursus kestab kaks tundi. Registreeri end vähemalt nädal enne. Võta kaasa dokument ja hea tuju. Parkimine on sel päeval tasuta.'],
        ['Talvine ujumine', 'Kas sa oled proovinud talvel ujuda? See on tervisele hea! Meie klubi kohtub detsembrist märtsini pühapäeviti kell üheksa Pirita rannas. Esimene kord maksab viis eurot, järgmised on tasuta. Ujumisriided võta ise kaasa. Sauna ja kuuma teed saad meilt. Alla kaheksateistaastased ei tohi tulla. Kes on haige, peab enne arstilt küsima. Rätiku saad vajaduse korral klubist laenata.'],
        ['Teatrimaja lavakursus', 'Oled sa kunagi laval olnud? Kursusel õpid sa rääkima suure saali ees. Õpetaja on näitleja Kaja Lepp. Tunnid on kolmapäeviti kell 18 ja kursus kestab kuus nädalat. Hind on 90 eurot. Eesti keel peab olema vähemalt A2. Viimasel õhtul tulevad sõbrad kuulama. Esimene tund on tasuta, siis saad otsustada. Raha võib maksta ka kahes osas.'],
      ], [
        ['Seda saab teha ainult talvel.', 'B'], ['Selle kursuse eest ei pea maksma.', 'A'], ['Siin peab eesti keelt natuke oskama.', 'C'], ['Selle jaoks peab ette registreeruma.', 'A'],
        ['Lapsed sinna tulla ei tohi.', 'B'], ['Lõpus tulevad külalised.', 'C'], ['Seal saab pärast sooja jooki.', 'B'], ['See sobib inimesele, kellel on lennuki ees hirm.', 'A'],
      ]), { harno: 'R2' }),
        'Nagu Harno A2 lugemise 2. osas: kolm lühikest teksti ja laused. Õpilane loeb ise, ilma abita; aeg umbes 9 minutit. Eksamil on tekstid umbes 60 sõna. Hinda nagu eksamil: üks punkt lause eest.'),
      tag(B.examListen('079_p_match', 'Kes on mida proovinud?', 'Sofia ja Ene räägivad külalistest. Kuula kaks korda ja ühenda inimene ja kogemus.', 'match', [
        'Ene: Sofia, ma kirjutan oma lehte õhtust. Kas sa aitad mind natuke? Ma ei jõudnud kõiki mänge kuulata, sest ma tegin kohvi.',
        'Sofia: Muidugi. Mida sa tahad teada? Ma mäletan peaaegu kõike, sest see oli väga naljakas.',
        'Ene: Kes on elus kõige rohkem reisinud?',
        'Sofia: Kindlasti Markus. Ta on käinud viiekümnes riigis ja kümme aastat tagasi hüppas ta ka langevarjuga. Kõik naersid, sest tema ei armasta enam isegi kõrget treppi.',
        'Ene: Ja Anna? Ta oli täna väga vaikne.',
        'Sofia: Anna on Riias käinud, aga ainult töö pärast. Ta rääkis ka, et ta õpib soome keelt. Ta ei ole seda veel kellelegi öelnud.',
        'Ene: Hästi. Ja kes tegi seda hobuse juttu? See oli väga tore.',
        'Sofia: See oli minu vend Jaan. Viktori talus sõitis ta hobusega metsa. Ta oli kaheksa-aastane ja kukkus maha. Ema ei teadnud sellest pikka aega midagi.',
        'Ene: Aga see prantsuse juust? Keegi rääkis, et ta on selle üksi ära söönud.',
        'Sofia: See oli Viktor. Ta sõi Prantsusmaal terve juustu ja oli siis kaks päeva haige. Nüüd ei taha ta juustu enam nähagi.',
        'Ene: Ja mida Tom rääkis? Ta oli täna väga punane.',
        'Sofia: Tom läks oma naabriga tülli, eesti keeles. Lõpuks ütles ta talle: „Head aega!” Naaber tuli hiljem isegi kooki tooma.',
        'Ene: Kas Olga ka midagi rääkis? Ma nägin, et lapsed magasid tema süles.',
        'Sofia: Jah, Olga ei ole kunagi lennanud. Ta ütles, et kevadel lendab ta esimest korda. Kõik lubasid talle aidata. Sinu lehe jaoks on seda palju, eks?',
        'Ene: Ja Lucía ja Dmitri? Nende vastused on mul juba olemas, aga tuleta meelde.',
        'Sofia: Lucía jooksis talvel saunast otse lumme, tema oli väga uhke. Dmitri seisis Pannis esimest korda laval ja tema käed olid külmad.',
        'Ene: Väga palju. Aitäh! Nüüd ma kirjutan selle kohe ära.',
      ], [
        ['Markus', 'hüppas langevarjuga.'], ['Anna', 'käis töö pärast Riias.'], ['Jaan', 'kukkus hobuse seljast maha.'], ['Viktor', 'sõi ära terve juustu.'],
        ['Tom', 'läks naabriga tülli.'], ['Olga', 'lendab kevadel esimest korda.'], ['Lucía', 'jooksis saunast lumme.'], ['Dmitri', 'seisis esimest korda laval.'],
      ]), { task: 'L09' }),
      B.formtext('079_p_lucia', 'Lucía kiri emale.', 'Lucía kirjutab emale, mida ta Eestis teinud on. Kirjuta tegusõna sulgudes antud vormis.', 'Tere, ema!', [
        'Ma elan Eestis juba kolm aastat ja ma olen palju uut [proovinud] (proovima). Ma olen [käinud] (käima) Saaremaal ja Tartus. Ma olen ka metsas seeni [korjanud] (korjama).',
        '',
        'Eelmisel talvel [käisin] (käima, minevik) esimest korda saunas. Ma olen seal ka [söönud] (sööma) väga head suitsukala. Sina ei ole Eestis veel [olnud] (olema).',
        '',
        'Sel reedel [rääkisin] (rääkima, minevik) ma kohvikus oma loo ja kõik naersid. Tule kevadel siia, ma näitan sulle kõike, mida ma olen [näinud] (nägema). Kallistan!',
      ]),
      B.errorfix('079_p_fix', 'Paranda Lucía laused.', 'Lucía kirjutas lehe jaoks kiiresti. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Ma olen käisin Saaremaal kaks korda.', 'Ma olen Saaremaal kaks korda käinud.|Ma olen käinud Saaremaal kaks korda.'], ['Eile ma olen käinud saunas.', 'Eile käisin ma saunas.|Eile ma käisin saunas.'], ['Kas sa oli kunagi Tartus elanud?', 'Kas sa oled kunagi Tartus elanud?'], ['Ma ei ole proovisin talvel ujuda.', 'Ma ei ole proovinud talvel ujuda.'],
        ['Ma ei olen kunagi lennanud.', 'Ma ei ole kunagi lennanud.'], ['Meie oleme näinud see film.', 'Meie oleme seda filmi näinud.|Meie oleme näinud seda filmi.'], ['Kas sa oled käinud Soomes eelmisel aastal?', 'Kas sa käisid Soomes eelmisel aastal?|Kas sa käisid eelmisel aastal Soomes?'], ['Mu vanemad on käinud Eestis juba 2015. aastal.', 'Mu vanemad käisid Eestis juba 2015. aastal.'],
      ]),
      tag(B.writing('079_p_join', 'Kaks mõtet üheks.', 'Kirjuta kuus lauset oma kogemustest. Ühenda kaks mõtet sõnaga aga, sest, kui või et.', [6, 8], ['aga', 'sest', 'kui', 'et'], 3), { task: 'W09' }),
      teach(tag(B.rolecards('079_p_problem', 'Klubis on mure.', 'A on ujumisklubi uus liige ja tal on mure. B töötab klubis ja aitab.', 'Sa oled talvise ujumise klubile kaks korda helistanud ja kirjutanud, aga keegi ei ole vastanud. Sa maksid viis eurot, aga pühapäeval oli uks kinni. Ütle, mis juhtus, ja küsi raha tagasi või uut aega.', 'Sa töötad klubis. Vabanda. Küsi, millal ta käis ja kellele ta kirjutas. Sel pühapäeval oli saun katki. Paku uut aega ja kuuma teed.', ['Ma olen juba kaks korda helistanud.', 'Keegi ei ole vastanud.', 'Ma tahan raha tagasi.'], ['Vabandust!', 'Millal te käisite?', 'Kas sobib järgmine pühapäev?']), { task: 'S10' }),
        'Üks-ühele: õpetaja töötab klubis ja ei tea alguses midagi. Õpilane kasutab: olen helistanud, ei ole vastanud, käisin pühapäeval. Teine kord vahetage rollid.'),
    ],
    transfer: [
      B.text('079_t_sit', 'Ene palub vastust', 'Lugude õhtu oli väga hea ja keelekooli leht tuleb välja reedel. Uus õpilane Sergei oli õhtul kodus haige ja ei kuulnud, mida kõik rääkisid. Ene kirjutas õpilastele kirja. Loe seda. Enne seletad sa Sergeile, mida Ene tahab. Siis kirjutad sina ise lehele.'),
      B.insertion('079_t_mail', 'Ene kiri õpilastele.', 'Ene kirjutas kõigile õpilastele. Pane tema kirja igasse lünka sobiv lause. Üks jääb üle.', 'Kirjuta meie lehte!', [
        'Tere, head õpilased!',
        '',
        'Aitäh teile Lugude õhtu eest! Me saime kokku nelikümmend külalist. [[Nii palju inimesi ei ole meie üritusel varem käinud.]] Jaan ütles, et kohvik oli nii täis, et ta ei jõudnud ise kohvi juua.',
        '',
        'Nüüd teen keelekooli lehte. Teema on sama, mis mängus. Kas sa oled kunagi midagi päris uut proovinud? [[Palun kirjutage mulle sellest väike kiri.]] Kirjas on kolm asja. Kus sa oled käinud? Mida sa oled proovinud? Mida sa ei ole veel teinud?',
        '',
        'Kiri peab olema viiskümmend kuni seitsekümmend sõna. [[Ärge kartke vigu, mina neid ei paranda.]] Saatke kiri kolmapäeva õhtuks, sest neljapäeval viin ma lehe trükikotta. Kui te ei taha oma nime lehes näha, kirjutage seda kirja lõppu.',
        '',
        'Pilte võib ka saata. [[Kõige paremale kirjale annab Jaan tasuta supi.]] Maret tahab kõiki kirju ka tunnis lugeda, kui te ei ole selle vastu. Ta on väga rõõmus, et te julgesite rääkida.',
        '',
        'Tervitades, Ene',
      ], ['Lugude õhtu jääb kahjuks ära.']),
      teach(tag(B.rolecards('079_t_explain', 'Seleta Sergeile.', 'A on Sergei, B on õpilane ja seletab Ene kirja oma sõnadega. Siis vahetage.', 'Oled Sergei. Sa olid reedel haige. Küsi: Mis õhtul juhtus? Mida Ene tahab? Mis on kirja teema? Kui pikk kiri? Mis ajaks? Kas pilt on vajalik?', 'Oled õpilane. Sul on Ene kiri ees. Seleta Sergeile: kirja teema, pikkus ja tähtaeg. Ära loe kirja ette, räägi ise. Ütle ka, mis õhtul juhtus.', ['Mis Ene kirjutas?', 'Palun korda!', 'Mis ajaks ma pean saatma?'], ['Ene kirjutab, et …', 'Sa pead …', 'Õhtul oli …']), { task: 'S13', fluency: true }),
        'Üks-ühele: õpetaja on Sergei ja küsib mitu korda üle. Õpilane seletab oma sõnadega. Teine kord kiiremini ja vahetage rollid.'),
      tag(B.examWriting('079_t_reply', 'Kiri lehele.', 'Vasta Enele 50–70 sõnaga. Kirjuta kõigist neljast punktist ja kasuta vormi „olen käinud”.', 'vastus', {
        situation: 'Ene küsib keelekooli lehe jaoks: „Kas sa oled kunagi midagi päris uut proovinud?”',
        points: ['Kus sa oled käinud?', 'Mida uut sa oled proovinud ja millal see oli?', 'Mida sa ei ole veel teinud?', 'Mida sa tahad järgmisena proovida?'],
        words: [50, 70], opening: 'Tere, Ene!', closing: 'Tervitades',
      }), { level: 4, main: true }),
      tag(B.writing('079_t_friend', 'Sõnum sõbrale.', 'Sama asi teisele inimesele: kirjuta sõbrale lühike sõnum, mida sa Enele kirjutasid. Kirjuta sina-vormis.', [5, 6], ['kirjutasin', 'olen', 'proovinud', 'käinud'], 2), { task: 'W12' }),
      tag(B.speaking('079_t_record', 'Salvesta: minu kogemused.', 'Salvesta kodus 45–60 sekundit: kus sa oled käinud, mida sa ei ole veel teinud.', ['Kus sa oled käinud?', 'Mida uut sa oled proovinud?', 'Millal see oli?', 'Mida sa ei ole veel proovinud?'], [45, 60], ['Ma olen käinud …', 'Eelmisel aastal ma …', 'Ma ei ole veel …']), { task: 'S15' }),
      B.rubricW2('079_t_rubric'),
      B.selfcheck('079_t_self', ['Ma loen, mida teised on proovinud.', 'Ma ütlen: olen käinud, ei ole käinud, Kas sa oled kunagi …?', 'Ma tean: eile käisin, aga kunagi olen käinud.', 'Ma kirjutan kirja oma kogemustest.'], 'Kiri on saadetud'),
    ],
  },

  'a2-080': {
    title: 'Proovieksam 2: minevik ja kogemused',
    assessment: true,
    canDo: 'Ma näitan proovieksamis, et loen kirju ja teateid, saan kuuldust aru, kirjutan sõnumi ja jutustan, mis juhtus (eesmärk on vähemalt 80% igas osas).',
    discover: [
      B.text('080_d_intro', 'Proovieksam 2 Harno A2 vormis', 'Täna teed teise proovieksami Harno A2 vormis. Eksamil on neli osa: kirjutamine, lugemine, kuulamine ja rääkimine. Igal osal on oma aeg. See leht on soojendus enne eksamit: korda mooduli tähtsamat ja loe, kuidas Lugude õhtu lõppes. Eesmärk on vähemalt 80% igas osas.'),
      B.notice('080_d_notice', 'Mooduli kokkuvõte', ['Minevik: ma **olin**, **tulin**, **läksin**, **tegin**, **sain**, **nägin**; ta **oli**, **tuli**, **läks**, **tegi**, **sai**, **nägi**', 'Eitus: ma **ei olnud**, **ei tulnud**, **ei läinud**, **ei teinud**', 'Järjekord: **kõigepealt**, **siis**, **pärast seda**, **äkki**, **õnneks**, **kahjuks**, **lõpuks**', 'Lugu: **ühel hommikul**, **järgmisel päeval**, **kaks aastat tagasi**; ma läksin, **sest** …', 'Kogemus: ma **olen käinud**, ma **ei ole käinud**; **Kas sa oled kunagi** … **käinud**?'], 'full'),
      tag(B.vocab('080_d_vocab', 'Mooduli võtmesõnad.', ['kolleeg — коллега', 'kaust — папка', 'vihmavari — зонт', 'saal — зал', 'külaline — гость', 'jutustama — рассказывать', 'vanaema — бабушка', 'mäletama — помнить', 'naaber — сосед', 'sünnipäev — день рождения']), { topic: ['kaust'] }),
      B.reading('080_d_letter', 'Sofia kiri emale.', 'Korda: Sofia kirjutab emale pärast Lugude õhtut. Loe ja kirjuta vastused lühidalt.', 'Tere, ema!',
        'Tere, ema! Nüüd on Lugude õhtu läbi ja ma saan lõpuks magada. Kohvikus oli nelikümmend inimest. Kõigepealt rääkis Tom oma kala loo. Inimesed naersid nii palju, et ta unustas lõpu ära. Olga rääkis väga vaikselt, aga kõik kuulasid. Pärast pausi tuli minu kord. Mul olid käed külmad, aga jutt läks hästi. Liis tuli pärast minu juurde. Ta ei teadnud, et ma Tartus raamatupoes töötasin. Kõige rohkem üllatas mind Jaan. Ta rääkis oma võtme loo ja Muki magas tema jalgade juures. Maret oli väga rõõmus ja ütles, et järgmisel aastal teeme seda jälle. Kas sa tuled siis ka? Kallistan!',
        [['Mitu inimest oli kohvikus?', 'nelikümmend|40'], ['Kes rääkis esimesena?', 'Tom'], ['Miks Tom lõpu unustas?', 'inimesed naersid|inimesed naersid palju'], ['Millal Sofia rääkis?', 'pärast pausi'], ['Mida Liis ei teadnud?', 'et Sofia töötas raamatupoes|raamatupoest'], ['Kes magas Jaani jalgade juures?', 'Muki']]),
      B.choice('080_d_quiz', 'Mooduli viktoriin.', 'Mida sa selle mooduli lugudest mäletad? Vali iga lause kohta õige vastus.', [
        ['Mis päeval oli Sofial halb hommik?', 'teisipäeval', 'reedel', 'esmaspäeval'], ['Mis kaust jäi Sofial bussi?', 'sinine', 'punane', 'must'], ['Kellega läks Tom kalale?', 'Arvoga', 'Jaaniga', 'Dmitriga'], ['Mis linnas oli Sofia raamatupood?', 'Tartus', 'Pärnus', 'Narvas'],
        ['Kus ootas Ants Leidat?', 'raudteejaamas', 'bussijaamas', 'sadamas'], ['Mida Lucía kunagi Hispaanias ei näinud?', 'sauna', 'merd', 'raamatupoodi'],
      ], 'full', 'g_read'),
      B.transformation('080_d_change', 'Teisiti öeldud.', 'Enne eksamit: ütle sama mõte teise ajaga. Alusta sõnadest, mis on antud.', [
        ['Täna ma lähen tööle bussiga.', 'Eile …', 'Eile läksin ma tööle bussiga.|Eile ma läksin tööle bussiga.'], ['Ma nägin eile õhtul filmi.', 'Täna õhtul …', 'Täna õhtul näen ma filmi.|Täna õhtul ma näen filmi.'], ['Ta tuli koju.', 'Ta ei …', 'Ta ei tulnud koju.'], ['Ma käisin Soomes.', 'Ma olen …', 'Ma olen Soomes käinud.'], ['Me ei teinud seda.', 'Me ei ole …', 'Me ei ole seda teinud.'], ['Kas sa nägid eile merd?', 'Kas sa oled kunagi …', 'Kas sa oled kunagi merd näinud?'],
      ]),
      B.categorize('080_d_sort', 'Kuhu see kuulub?', 'Mooduli sõnad on segamini. Pane need rühma, kus neid kõige sagedamini kasutad.', [
        ['töö', ['ülemus', 'koosolek', 'kaust', 'kolleeg']], ['kohvik', ['supp', 'kook', 'saal', 'külaline']], ['lugu', ['jutustaja', 'kuulaja', 'algus', 'lõpp']],
      ], 'full', 'g_vocab'),
      B.match('080_d_pairs', 'Küsimus ja vastus.', 'Ühenda küsimus ja vastus. Mõtle, kas räägitakse kogemusest või kindlast ajast.', [
        ['Kas sa oled Haapsalus käinud?', 'Jah, kaks korda.'], ['Millal sa Haapsalus käisid?', 'Eelmisel suvel.'], ['Mida sa eile õhtul tegid?', 'Vaatasin filmi.'], ['Kas sa oled seda filmi näinud?', 'Ei, veel ei ole.'], ['Miks sa hiljaks jäid?', 'Sest buss ei tulnud.'], ['Mis lõpuks juhtus?', 'Õnneks läks kõik hästi.'],
      ], 'full', 'g_vocab'),
      B.gaps('080_d_gaps', 'Jutustaja märkmed.', 'Enne eksamit: mis vorm sobib? Kirjuta sulgudes olev sõna lausesse.', ['Kaks aastat tagasi [elasin] ma Narvas. (elama)', 'Minu naaber [ei tahtnud] mulle seda öelda. (tahtma, eitus)', 'Me [oleme] Narvas ka koos käinud. (olema)', 'Kas sa oled kunagi hobusega [sõitnud]? (sõitma)', 'Eelmisel nädalal [kukkus] minu telefon vette. (kukkuma)', 'Ta ei ole minu kirja veel [lugenud]. (lugema)']),
      B.wordorder('080_d_order', 'Pane lause kokku.', 'Pane jutustaja laused kokku. Alusta suure tähega sõnast.', ['Eelmisel suvel töötasin ma poes.', 'Siis tuli minu juurde vana mees.', 'Kas te olete kunagi Pärnus elanud?', 'Õnneks leidsin ma võtme üles.', 'Ma ei ole seda raamatut lugenud.', 'Lõpuks jõudsime me õhtuks koju.']),
      B.dictation('080_d_dict', 'Etteütlus enne eksamit.', 'Õpetaja loeb kuus lauset mineviku kohta kaks korda. Kirjuta need üles.', ['Eelmisel nädalal oli meil külaline.', 'Kõigepealt jõime me köögis kohvi.', 'Siis ta rääkis oma lapsepõlvest.', 'Äkki helises minu telefon.', 'Ta ei ole varem Eestis käinud.', 'Lõpuks viisin ma ta jaama.'], 6),
      B.errorfix('080_d_fix', 'Leia viga.', 'Need vead on eksamil tavalised. Kirjuta iga lause õigesti ja tervelt.', [['Eile õhtul ma ei läksin kinno.', 'Eile õhtul ma ei läinud kinno.|Eile õhtul ei läinud ma kinno.'], ['Eile hommikul ma olen väga väsinud.', 'Eile hommikul olin ma väga väsinud.|Eile hommikul ma olin väga väsinud.'], ['Kas sa oled kunagi Riias käisid?', 'Kas sa oled kunagi Riias käinud?'], ['Pärast tööd ma läksin poes.', 'Pärast tööd ma läksin poodi.|Pärast tööd läksin ma poodi.'], ['Minu ema ei olen kunagi lennukiga lennanud.', 'Minu ema ei ole kunagi lennukiga lennanud.'], ['Ta ei tulid eile tööle.', 'Ta ei tulnud eile tööle.']]),
      teach(B.speaking('080_d_warm', 'Enne rääkimisosa.', 'Vasta nagu eksami alguses: igale küsimusele kaks-kolm lauset minevikus.', ['Kuidas sinu nimi on ja kus sa elad?', 'Mida sa eile õhtul tegid?', 'Kus sa oled Eestis käinud?', 'Mis huvitavat sinuga sel nädalal juhtus?'], [60, 90]),
        'Õpetaja küsib nagu eksamineerija. Ära paranda, pane tähele ainult mineviku vorme ja eitust.'),
    ],
    practice: [
      PART('080_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Kirjutage ilma sõnaraamatuta. Kirjutage kõigist punktidest. Teises ülesandes valige üks kahest teemast. Proovieksami eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('080_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi tekst vähemalt 25 sõnaga. Vastake neljale küsimusele.', 'teade', {
        situation: 'Visiitkaart: Helju Tamm, kadunud asjade büroo juhataja · Masina 12, Tallinn · E–R 9–17 · tel 640 3322 · helju@leitud.ee',
        points: ['Kes on Helju Tamm?', 'Kus ta töötab?', 'Millal ta tööl on?', 'Kuidas saab temaga ühendust võtta?'],
        words: [25, 40],
      }), { harno: 'W1' }),
      B.rubricW1('080_p_rw1', ['kes ta on', 'kus ta töötab', 'millal ta tööl on', 'kuidas ühendust võtta']),
      tag(B.examWriting('080_p_w2a', 'Kirjutamine 2, teema A. Sõnum.', 'Kirjutage sõbrale sõnum vähemalt 30 sõnaga. Vastake kõigile küsimustele.', 'teade', {
        situation: 'Eile oli sinu sõbra sünnipäev, aga sa ei saanud tulla. Kirjuta talle.',
        points: ['Miks sa eile ei tulnud?', 'Mida sa selle asemel tegid?', 'Millal ja kus te kohtute?'],
        words: [30, 50], opening: 'Tere!',
      }), { task: 'W08', harno: 'W2a' }),
      tag(B.examWriting('080_p_w2b', 'Kirjutamine 2, teema B. Kirjeldus.', 'Kirjutage teemal „Minu viimane nädalavahetus” vähemalt 30 sõna. Vastake kõigile küsimustele.', 'jutt', {
        situation: 'Teema: „Minu viimane nädalavahetus”.',
        points: ['Kus sa olid ja kellega?', 'Mida sa tegid?', 'Mis oli kõige toredam ja miks?'],
        words: [30, 50],
      }), { harno: 'W2b' }),
      B.rubricW2('080_p_rw2'),
      PART('080_p_rpart', 'R', { minutes: 45, points: 29, tasks: 5, note: 'Viis ülesannet nagu eksamil. Lugege iga ülesande juhist hoolikalt. Proovieksami eesmärk on vähemalt 24 punkti (80 %).' }),
      tag(B.choice('080_p_r1', 'Lugemine 1. Viisakad väljendid.', 'Lugege olukorda. Valige sobiv vastus.', [
        ['Sõber kukkus ja tal on valus jalg. Mida ütled?', 'Oi, kas sa said haiget?', 'Head isu!', 'Palju õnne!'], ['Sa astusid poes võõrale inimesele varba peale. Mida ütled?', 'Vabandust!', 'Tere tulemast!', 'Pole tänu väärt.'], ['Kolleeg läheb nädalaks haiglasse. Mida ütled?', 'Saa ruttu terveks!', 'Head reisi!', 'Head uut aastat!'],
        ['Külaline lahkub sinu juurest hilja õhtul. Mida ütled?', 'Head ööd, jõudke hästi koju!', 'Tere hommikust!', 'Jõudu tööle!'], ['Naaber ütleb sulle: „Aitäh abi eest!” Mida vastad?', 'Pole tänu väärt.', 'Vabandust, ei saa.', 'Terviseks!'], ['Telefonis küsitakse Annat, aga Anna ei ole kodus. Mida ütled?', 'Kahjuks ei ole ta praegu kodus.', 'Mina olen Anna vend.', 'Head aega, Anna!'],
      ], 'full', 'g_read'), { harno: 'R1' }),
      tag(B.adsmatch('080_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Mis tekstis on see info? Kirjutage täht.', [
        ['Vanad fotod', 'Linnamuuseumis on oktoobris näitus vanadest fotodest. Pildid on Tallinnast aastatest 1950–1970. Kui sul on kodus vanu pilte, too need muuseumi. Me teeme neist koopia ja anname originaali samal päeval tagasi. Näitus on avatud iga päev kell 11–18, esmaspäeval kinni. Pilet maksab kolm eurot.'],
        ['Mälestuste õhtu', 'Pensionäride klubis räägivad kolmapäeval, 6. oktoobril, kaks vanaema oma lapsepõlvest maal. Õhtu algab kell viis ja on kõigile tasuta. Kes tahab, võib ise ka rääkida. Klubi on Pärnu maanteel, maja number kümme, teisel korrusel. Kohvi ja küpsiseid saab kohapeal.'],
        ['Kadunud koer', 'Eelmisel nädalal kadus Nõmmel väike pruun koer Pontu. Ta jooksis kevadel ka korra ära, aga tuli siis ise tagasi. Pontu on kaheksa aastat vana ja kardab lapsi. Kui sa näed teda, siis ära jookse tema järele. Helista Maiele, tel 5533 1100. Hea leidja saab tasu.'],
      ], [['Sellest kohast saab kõik oma asjad samal päeval tagasi.', 'A'], ['Siia võib tulla oma juttu rääkima.', 'B'], ['Selle eest saab raha.', 'C'], ['Esmaspäeval sinna minna ei saa.', 'A'], ['Siin ei ole üldse piletit vaja.', 'B']]), { harno: 'R2' }),
      tag(B.manymatch('080_p_r3', 'Lugemine 3. Sildid.', 'Lugege silte. Ühendage iga silt selle tähendusega.', ['Leitud asjad: büroo teisel korrusel', 'Tagasimakse ainult kassatšekiga', 'Täna suletud, avame homme kell 9', 'Märg põrand!', 'Koerad jäävad ukse taha'], ['Kui sa midagi kaotasid, mine trepist üles.', 'Raha saad tagasi, kui sul on paber kaasas.', 'Sel päeval sa sisse ei saa.', 'Kõnni siin aeglaselt.', 'Loom ei tohi siia tulla.'], 'full', 'g_read'), { harno: 'R3' }),
      B.reading('080_p_text', 'Lugemine 4. Tekst.', 'Lugege lehe artiklit ühest kirjast. Küsimused tulevad pärast teksti.', 'Kiri tuli 40 aastat hiljem', 'Eelmisel kuul sai Maie Oja Paidest väga imeliku kirja. Ümbrik oli vana ja kollane. Kirja saatis tema koolivend Peeter 1981. aastal. Siis olid nad mõlemad seitseteist aastat vanad.\n\nKiri oli olnud nelikümmend aastat postkontori seina taga. Töömehed leidsid selle, kui nad suvel maja remontisid. Postkontori töötaja Ülle tahtis kirja kohe ära viia, aga aadress oli vana. Kõigepealt helistas ta vallamajja. Seal ei teadnud keegi Maiet. Siis kirjutas ta internetti ja kahe päevaga leidis Maie tütar selle üles.\n\nKirjas kutsus Peeter Maiet kooli peole. „Ma ootasin teda terve õhtu ukse juures,” mäletab Peeter nüüd naerdes. Ta arvas, et Maie ei tahtnud tulla. Maie ei teadnud kutsest midagi. Peeter elab nüüd Soomes ja tal on suur pere. Ka Maiel on kolm last ja viis lapselast. Nad ei ole neljakümne aasta jooksul kordagi kohtunud. Aga kevadel tuleb Peeter Paidesse. Siis lähevad nad lõpuks koos tantsima.',
        []),
      tag(B.choice('080_p_r4', 'Lugemine 4. Valige õige vastus.', 'Valige artikli põhjal igale küsimusele üks vastus.', [
        ['Kui kaua oli kiri teel?', 'nelikümmend aastat', 'seitseteist aastat', 'kaks päeva'], ['Kus kiri kogu aeg oli?', 'postkontori seina taga', 'vallamajas', 'Soomes'], ['Kes kirja omaniku leidis?', 'Maie tütar', 'töömehed', 'Peeter'],
        ['Miks Peeter arvas, et Maie ei tahtnud tulla?', 'Maie ei tulnud peole', 'Maie vastas talle', 'Maie kolis ära'], ['Mida Maie ja Peeter kevadel teevad?', 'lähevad tantsima', 'sõidavad Soome', 'remondivad maja'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('080_p_r5', 'Lugemine 5. Kiri.', 'Lugege Viktori kirja. Valige igasse lünka üks sõna.', 'Tere, Jaan!', [
        'Tere, Jaan! Kohvik oli reedel väga tore ja sinu võtmelugu {*meeldis|meeldib|meeldima} mulle. Oma lapsepõlves ei olnud meil üldse ukse {*võtit|võti|võtmega}, uks oli alati lahti.',
        '',
        'Pärast õhtut {*sõitsin|sõidan|sõitma} ma bussiga koju. Talus ootas mind halb uudis: hobune {*oli|on|olema} jälle aiast välja läinud. Kõigepealt otsisin ma teda {*metsast|metsa|metsas} ja siis küsisin naabrilt.',
        '',
        'Õnneks nägi Henri teda maantee ääres. Kui hobune mind {*nägi|näeb|näha}, tuli ta ise koju. Ma {*ei ole|ei olin|ei oli} sellist asja varem näinud. Hobune on vana, aga väga tark.',
        '',
        'Kas sa oled kunagi Mukiga {*talus|talu|talule} käinud? Ei? Too ta järgmine kord kaasa! Mets on sügisel väga ilus. Kadri võib kaasa võtta ka lapsed. Tervita neid minu poolt. Sinu Viktor',
      ], 'g_read'), { harno: 'R5' }),
    ],
    transfer: [
      B.text('080_t_intro', 'Proovieksam: kuulamine ja rääkimine', 'Vaata pilti: Anna ja Markus panevad laual nädalavahetuse pilte järjekorda. See pilt on rääkimisosas. Kõigepealt on kuulamine, siis rääkimine. Rääkimisosas on õpetaja sinu partner.'),
      PART('080_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Iga teksti kuulete kaks korda. Enne iga ülesannet on aega küsimusi lugeda. Proovieksami eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('080_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet. Iga teade kõlab kaks korda. Valige õige vastus.', 'choice', [
        'Tähelepanu! Eile õhtul sai trepikoda uue värvi. Palun ärge seinu puudutage. Sel nädalal kasutage maja teist ust, mis on hoovi poolt. Lift töötab tavaliselt. Vabandame ja täname, et te ootate.',
        'Head kliendid! Meie pood sai suvel uue kassa. Nüüd saab tšeki ka telefoni. Ütle kassas oma telefoninumber ja tšekk tuleb kohe. Kui sa tahad paberit, siis ütle seda enne maksmist. Aitäh!',
        'Tähelepanu! Eile hilisõhtul jäi Tallinna rongi üks väike punane kohver. Kohvris olid lapse riided ja mänguasjad. Kohver on Balti jaama infos, esimesel korrusel. Kui see on teie kohver, tulge palun kella viieks.',
        'Kallid vanemad! Eelmisel nädalal käis lasteaias arst. Mõni laps on haige ja meil on täna ainult kolm rühma. Palun tooge lapsed kella üheksaks. Kui teie laps köhib, jääge koju. Lõunasöök on täna kell üksteist.',
        'Raadiokuulajad, tähelepanu! Eile sadas Lõuna-Eestis väga palju vihma ja Valga tee on suletud. Autod sõidavad täna läbi Võru. See tee on kakskümmend kilomeetrit pikem. Homme on tee võib-olla jälle lahti, aga vaadake enne sõitu meie kodulehte.',
        'Tere, siin perearstikeskus. Te käisite eile õhtul vereproovis. Vastus on käes ja kõik on korras. Te ei pea enam tulema. Uue retsepti saate alates esmaspäevast apteegist. Kui on küsimusi, helistage hommikul kella kümneni.',
        'Tähelepanu, ujula külastajad! Esmaspäeval oli suures basseinis remont ja vesi on veel külm. Sel nädalal saab ujuda ainult väikeses basseinis. Saun on avatud tavalisel ajal. Pilet on sel nädalal kaks eurot odavam.',
      ], [
        ['Mis ust tuleb sel nädalal kasutada?', 'hoovipoolset ust', 'lifti ust', 'esimest ust'], ['Mida tuleb teha, kui tahad paberil tšekki?', 'öelda seda enne maksmist', 'anda telefoninumber', 'minna teise kassasse'], ['Mis oli punases kohvris?', 'lapse riided ja mänguasjad', 'raamatud', 'toit ja jook'], ['Mitu rühma on täna lasteaias?', 'kolm', 'üheksa', 'üksteist'],
        ['Kuidas saab täna Valka?', 'läbi Võru', 'rongiga', 'läbi Tartu'], ['Mida inimene enam tegema ei pea?', 'arsti juurde tulema', 'apteeki minema', 'helistama'], ['Kus saab sel nädalal ujuda?', 'väikeses basseinis', 'suures basseinis', 'saunas'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('080_t_l2', 'Kuulamine 2. Raadiosaade.', 'Kuulake raadiosaadet kaks korda. Märkige, kas lause on õige või vale.', 'truefalse', [
        'Ülle: Tere! Täna räägime vanadest asjadest. Stuudios on Sofia, kes töötas kaks aastat Tartus raamatupoes. Sofia, mis teile raamatupoes kõige rohkem meeldis?',
        'Sofia: Tere! Kõige rohkem meeldisid mulle inimesed. Vanad inimesed tõid raamatuid ja rääkisid nendest. Tihti ma kuulasin neid rohkem, kui ma müüsin.',
        'Ülle: Kas te leidsite raamatutest ka midagi huvitavat?',
        'Sofia: Jah, väga palju! Fotosid, pileteid, poe tšekke. Ühest vanast kokaraamatust leidsin ma kord kakskümmend rubla. Need ei maksa enam midagi, aga panin need seinale.',
        'Ülle: Teie kuulus lugu on aga kiri.',
        'Sofia: Jah. Ühes luuleraamatus oli väga vana kiri ja ma viisin selle omanikule tagasi. See on minu parim mälestus sellest tööst. Omanikud on nüüd minu sõbrad.',
        'Ülle: Miks te sealt ära tulite?',
        'Sofia: Poodi ei olnud enam nii palju vaja, inimesed ostavad internetist. Pood jäi väiksemaks ja ma sõitsin Tallinna. Siin olin suvel kolm kuud Kaubahallis, nüüd töötan kontoris.',
        'Ülle: Kas te igatsete raamatuid?',
        'Sofia: Muidugi. Mul on kodus väga palju raamatuid ja ma lähen igal kuul raamatukogusse. Ma loen praegu eesti lasteraamatuid, sest need on minu jaoks parajad.',
        'Ülle: Mis on teie kõige armsam raamat?',
        'Sofia: Üks väike vana punane raamat, mis on mu vanaemalt. Selle sees on tema nimi ja aasta. Seda ma ei müü kunagi.',
        'Ülle: Aitäh, Sofia! Kuulajad, vaadake ka teie oma raamatud läbi, võib-olla on seal midagi väga huvitavat.',
      ], [
        ['Sofia töötas raamatupoes kaks aastat.', true], ['Raamatupoes meeldisid Sofiale kõige rohkem hinnad.', false], ['Sofia leidis ühest kokaraamatust vana raha.', true], ['Sofia ei tea, kellele see kiri kuulus.', false], ['Sofia loeb praegu eesti lasteraamatuid.', true], ['Sofia tahab oma vanaema raamatu ära müüa.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('080_t_l3', 'Kuulamine 3. Teade.', 'Kuulake Mareti teadet kaks korda. Vastake ühe-kahe sõnaga.', [
        'Maret: Head õpilased! Aitäh, et te tulite. Lugude õhtu läks väga hästi. Täna räägin teile, mis meil järgmisel kuul juhtub.',
        'Maret: Kõigepealt: leht on valmis. Ene viis selle eile trükikotta ja reedel saab seda keelekoolist kätte. Üks leht on tasuta, teine maksab ühe euro. Kirju tuli kokku üheksa. Kõige parema kirja kirjutas Olga.',
        'Maret: Teiseks: oktoobris on meil üks vaba nädal. See on 18.–22. oktoobril, sest kool saab uued aknad. Ka Ene ei ole sel nädalal tööl. Ta sõidab Soome oma õe juurde.',
        'Maret: Kolmandaks: 8. novembril on väike test. Test on selle kohta, mida me sügisel õppisime: minevik ja kogemused. Testi eest ei pea keegi kartma. See kestab ainult pool tundi.',
        'Maret: Ja viimane asi: Aune tahab teha uut rühma. See on neile, kes sooritavad kevadel A2 eksami. Tunnid on laupäeviti, kell kümme. Kui te tahate sinna tulla, kirjutage talle järgmise reedeni.',
      ], ['Leht tuleb keelekooli [reedel].', 'Teine leht maksab [ühe|üks|1] euro.', 'Kõige parema kirja kirjutas [Olga].', 'Oktoobris saab kool uued [aknad].', 'Test kestab [pool tundi|30 minutit].', 'Aune uus rühm on [laupäeviti].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('080_t_l4', 'Kuulamine 4. Vestlus.', 'Anna ja Markus räägivad kolleegidest. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Anna: Markus, sa jõudsid täna hiljem. Kuidas su nädalavahetus läks? Ma ei näinud sind pärast reedet üldse.',
        'Markus: Väga hästi! Ma käisin isaga mere ääres kalal. Kala me ei saanud, aga me olime terve päeva väljas. Tuul oli külm, aga ilm oli ilus. Ja sina?',
        'Anna: Ma käisin Brunoga koerte trennis. Bruno oli kõige halvem, ta jooksis teiste koerte järele. Ja ma nägin, et ka Liis käib nüüd väljas jooksmas. Ta ütles, et ta jookseb hommikuti pargis.',
        'Markus: Tõesti? Liis on väga tubli. Ma kuulsin, et Sofia oli ka pühapäeval hõivatud. Ta käis Tartus oma ema vaatamas ja viis talle kooki. Ta sõitis rongiga, sest ta ei taha enam bussiga sõita.',
        'Anna: Jah, ma tean, miks! See sinine kaust. Ja Rein? Tema ütles reedel, et sõidab kuhugi kaugele.',
        'Markus: Rein sõitis autoga Riiga, sest tema tütar elab seal. Ta tõi meile sealt šokolaadi, see on köögis laua peal. Võta kohe, muidu sööb Kristjan selle ära.',
        'Anna: Hea, et sa ütlesid! Kas Eha on sulle ka helistanud? See Kaubahalli Eha, Sofia vana ülemus.',
        'Markus: Jah, helistas. Ta ostis uue auto ja küsis, kas me võime tema kaupa ka vedada. Liis räägib temaga homme.',
        'Anna: Tore. Ja mis Viktoriga on? Sofia ütles, et ta käis reedel kohvikus.',
        'Markus: Viktor parandas nädalavahetusel Oskari jalgratast. Oskar sai ratta täna hommikul kätte ja sõitis sellega kooli. Viktor on ise väga rahul. Ta ütleb, et ratas on nüüd parem kui uus.',
      ], [['Markus', 'käis isaga kalal.'], ['Liis', 'jookseb hommikuti pargis.'], ['Sofia', 'sõitis Tartusse ema juurde.'], ['Rein', 'tõi Riiast šokolaadi.'], ['Eha', 'ostis uue auto.'], ['Viktor', 'parandas Oskari ratta.']]), { harno: 'L4' }),
      PART('080_t_spart', 'S', { minutes: 15, points: 20, tasks: 2, note: 'Rääkimine on paaris või õpetajaga: kõigepealt tutvumine, siis pilt ja küsimused, lõpuks ideekaart. Proovieksami eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('080_t_s0', 'Rääkimine. Tutvumine.', 'Eksamineerija küsib kaks-kolm küsimust. Vastake lühidalt.', ['Kuidas teie nimi on?', 'Kus te töötate või õpite?', 'Kaua te olete Eestis elanud?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja on eksamineerija. Umbes üks minut, hinne ei sõltu sellest osast.'),
      teach(tag(B.speaking('080_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti. Siis vastake eksamineerija küsimustele mineviku ja kogemuste kohta.', ['Kes on pildil ja mida nad teevad?', 'Mis pildid on laual?', 'Mida te eelmisel nädalavahetusel tegite?', 'Mida te viimati esimest korda proovisite?', 'Kus te ei ole Eestis veel käinud?'], [60, 120]), { task: 'S06', harno: 'S1' }),
        'Üks-ühele: õpilane kirjeldab pilti umbes minut, õpetaja küsib siis kaks-kolm teemaküsimust. Hinda rubriigi järgi.'),
      teach(tag(B.phoneCards('080_t_s2', 'Rääkimine 2. Ideekaart.', 'A küsib B nädalavahetuse kohta, B vastab oma kaardi järgi. Siis vahetage.',
        'Esmaspäeva hommik tööl. A ei ole B-d nädal aega näinud ja küsib, kuidas nädalavahetus läks.',
        ['A (küsimused)', ['Kuhu sa sõitsid?', 'Kellega sa koos olid?', 'Mida sa seal tegid?', 'Mis ei läinud hästi?', 'Kas sa oled seal varem käinud?']],
        ['B (vastused)', ['Viljandisse', 'Õe ja tema lastega', 'Käisime lossimägedel, jalutasime ja sõime kohvikus', 'Auto läks katki', 'Jah, üks kord lapsena']], [90, 120]), { task: 'S05', harno: 'S2' }),
        'Üks-ühele: õpilane küsib ja õpetaja vastab kaardi järgi, siis vahetage ja õpetaja küsib.'),
      B.rubricSpeaking('080_t_rs'),
      B.selfcheck('080_t_self', ['Ma loen kirju, teateid ja silte.', 'Ma saan kuuldust aru teadetest ja vestlusest.', 'Ma kirjutan visiitkaardi järgi ja kirjutan, mis juhtus.', 'Ma räägin minevikust ja küsin kaardi järgi.'], 'Proovieksam 2 on tehtud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P076 = {
  goal: 'õppija saab kahe kolleegi esmaspäevasest vestlusest aru, kes mida nädalavahetusel tegi (eksaminurk L4), ütleb lihtminevikus käisin / käis / käisime / käisid, olin, läksin, tegin, tuli ja eitusega ei käinud, ei näinud ning leiab paaris varjatud kaartide järgi, mida kaks inimest mõlemad tegid.',
  core: 'Mäletad? suuliselt, ilma vaatamata: mida sa ütled külalisele uksel (tund 71), mida sa palud naabrilt (tund 72), kelle eest sa viimati aitäh ütlesid (tund 74) (3) → KÜLM ÜLESANNE „Proovi kohe: sinu eelmine nädalavahetus” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → eksaminurk L4: kolleegide vestlus 2× (9) → Märka (4) → lüngad (5) → hääldusnurk: täna või eile? (4) → paaris: esmaspäeva hommikul (5) → kes mida tegi? VARJATUD KAARTIDEGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → vestlus → Märka → lüngad → kes mida tegi? → väljumine; hääldusnurk ja paaristöö koju (Harjuta).',
  alt: 'kaartide asemel päris elu: kumbki näitab telefonist kolm pilti oma nädalavahetusest (ilma tekstita) ja teine küsib iga pildi kohta kaks küsimust minevikus.',
  extra: 'õppija räägib oma nädalavahetusest teist korda kiiremini ja lisab ühe asja, mida ta ei teinud, ning põhjuse (sest …).',
  errors: ['„ma ei käisin” → ma ei käinud (ei + nud)', '„me käisid” → me käisime', '„ta tulis” → ta tuli', '„Laupäeval ma käisin kinos” → kirjas: Laupäeval käisin ma kinos (tegusõna teisel kohal)'],
};
const P077 = {
  goal: 'õppija saab häälsõnumist aru, mis halval hommikul juhtus ja mis järjekorras, ütleb ja kirjutab kõigepealt, siis, pärast seda, lõpuks, õnneks, kahjuks nii, et tegusõna on teisel kohal (Siis jõin ma kohvi.), kirjutab etteütluse ning kirjutab kooli lehe jaoks loo „Minu eelmine nädalavahetus” (eksaminurk W2b, 30–50 sõna), mida kaaslane loeb ja küsib.',
  core: 'Mäletad? suuliselt: mida sa laupäeval tegid ja mida ei teinud (tund 76), mida sa ütled, kui sa ei saa kutsele tulla (tund 73), kellele sa viimati abi pakkusid (tund 72) (3) → sõnad (4) → häälsõnum 2× (8) → proovi: minu eilne hommik (3) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (3) → etteütlus (5) → paaris: pildilugu (5) → minu eelmine nädalavahetus (10) → loe kaaslase lugu ja küsi (4) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'häälsõnum → Märka → lüngad → minu eelmine nädalavahetus → kaaslase küsimused → väljumine; etteütlus, pildilugu ja hääldusnurk koju (Harjuta).',
  alt: 'nädalavahetuse asemel päris päev: õppija kirjutab oma eilsest päevast (tööpäev, kool, kursus) samade kolme punkti järgi.',
  extra: 'õppija räägib pildiloo teist korda nii, et iga lause algab järjekorrasõnaga, ja lisab ühe „õnneks” ja ühe „kahjuks”.',
  errors: ['„Siis ma jõin kohvi” → kirjas: Siis jõin ma kohvi (tegusõna teisel kohal)', '„Kõigepealt ma ärkasin” → Kõigepealt ärkasin ma', '„pärast see” → pärast seda', '„lõpus” (в конце чего-то) ↔ lõpuks (наконец)'],
};
const P078 = {
  goal: 'õppija loeb lugejate lugu „Telefon jäi rongi” ja vastab küsimustele kes, kus, millal, mis juhtus ja miks, ütleb loo ajad (eelmisel reedel, järgmisel hommikul, ühel päeval, kaks päeva tagasi), küsib Mis juhtus? Kus sa olid? Mida sa tegid? Kes sind aitas? ning räägib paaris oma päris loo, mida kaaslane ideekaardi järgi küsib (eksaminurk S2).',
  core: 'Mäletad? suuliselt: mida sa eile hommikul kõigepealt ja siis tegid (tund 77), mida sa nädalavahetusel ei teinud (tund 76), mida sa külalisele pakud (tund 71) (3) → sõnad (4) → lugu: kes, kus, millal, mis, miks (9) → Märka (4) → proovi: üks lugu kolme lausega (3) → lüngad (5) → hääldusnurk: koti või kotti? (3) → paaris: kolm küsimust (5) → mis sinuga juhtus? IDEEKAARDIGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'lugu → Märka → lüngad → mis sinuga juhtus? → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'lugejate loo asemel päris uudis: õpetaja toob ühe lühikese päris leiu- või abiloo kohalikust lehest ja õppija leiab sellest samad viis vastust (kes, kus, millal, mis, miks).',
  extra: 'paar räägib loo teist korda nii, et kuulaja ütleb selle kolme lausega edasi (Tal juhtus … Siis … Lõpuks …).',
  errors: ['„eelmine reedel” → eelmisel reedel', '„kaks päeva tagasi” ↔ „kahe päeva pärast” (tulevik)', '„Kus sa oli?” → Kus sa olid?', '„Mida sa siis tegin?” → Mida sa siis tegid?'],
};
const P079 = {
  goal: 'õppija loeb kolme foorumi postitust „Mida ma olen Eestis proovinud?” ja ühendab laused tekstidega (eksaminurk R2), ütleb ja kirjutab olen käinud, oled proovinud, on näinud, oleme söönud, ei ole käinud, ei ole proovinud, küsib Kas sa oled kunagi …? ning eristab kogemust kindla ajaga lihtminevikust (talvel suusatasin); kirjutab kaaslasele sõnumi oma kogemustest ja kutsub ta kaasa.',
  core: 'Mäletad? suuliselt: mis sinuga eelmisel nädalal juhtus (tund 78), mida sa kõigepealt ja lõpuks tegid (tund 77), kus sa laupäeval käisid (tund 76) (3) → sõnad (4) → eksaminurk R2: kolm postitust, ennusta ja loe (9) → Märka (4) → proovi: mida sa oled Eestis proovinud? (3) → lüngad (5) → hääldusnurk: käinud, proovinud (3) → paaris: Kas sa oled kunagi …? (5) → sõnum kaaslasele (10) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'postitused → Märka → lüngad → sõnum kaaslasele → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'foorumi asemel päris elu: õppija kirjutab nimekirja „Eestis olen ma …” (viis rida) ja paar võrdleb nimekirju: mis on mõlemal, mis ainult ühel.',
  extra: 'õppija kirjutab kolm asja, mida ta ei ole veel proovinud, ja ühe, mida ta sel aastal kindlasti proovib (Ma tahan …).',
  errors: ['„Ma olen käisin” → Ma olen käinud', '„ma ei ole käisin” → ma ei ole käinud', '„Ma olen eelmisel aastal Tartus käinud” → kindla ajaga lihtminevik: Eelmisel aastal käisin ma Tartus', '„Kas sa oled kunagi eile …?” → Kas sa käisid eile …?'],
};
const P080 = {
  goal: 'kontroll 16: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 15; rääkimise ideekaardi 1. küsimus on tunni 76 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: ideekaart paaris (üks küsib, teine vastab, siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 76 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse tekst ühe sõna järgi, mitte mõtte järgi', 'kirjutamisel puudub küsimus tunni kohta', 'rääkimisel „ma ei tegin” → ma ei teinud, „ma olen käisin” → ma olen käinud'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 076 listening → speaking: the weekend (information gap, hidden cards)
  'a2-076': retire(OLD['a2-076'], {
    title: 'Mida sa nädalavahetusel tegid?',
    canDo: 'Ma saan kolleegide vestlusest aru, kes mida nädalavahetusel tegi, räägin oma nädalavahetusest lihtminevikus ja küsin teise kohta.',
    teacherPage: P076,
    discover: [
      half(teach(tag(B.speaking('076_d_cold', 'Proovi kohe: sinu eelmine nädalavahetus.', 'Kolleeg küsib esmaspäeva hommikul. Räägi ilma abita.', [
        'Kus sa laupäeval ja pühapäeval olid? Mida sa tegid? Mida sa ei teinud?',
      ], [45, 60]), { task: 'S02', level: 3 }),
      `${planNote(P076)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on kolleeg, kes küsib esmaspäeva hommikul nädalavahetuse kohta; õpilane räägib ilma abita. Õpetaja ei aita ega paranda. Pane kirja kolm märget: kas lihtmineviku vormid on õiged (olin, käisin, tegin, läksin), kas eitus on ei + nud (ei teinud, mitte „ei tegin”), kas aja järel on tegusõna teisel kohal (Laupäeval käisin ma …). Kontrolli 16 rääkimise ideekaardi 1. küsimus on selle paralleel (sama olukord, uus küsija, samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('076_d_vocab', 'Tunni sõnad.', ['eelmine — прошлый', 'puhkama — отдыхать', 'koristama — убирать', 'jalutama — гулять', 'õues — на улице', 'maale / maal — в деревню / в деревне', 'kalal käima — ходить на рыбалку', 'parandama — чинить', 'väsinud — уставший', 'kontsert — концерт']),
        { review: ['nädalavahetus', 'külla', 'naaber'] }), { topic: ['eelmine', 'eelmisel', 'puhkama', 'puhkasid', 'koristama', 'koristasin', 'koristas', 'koristasid', 'jalutama', 'jalutasin', 'matkama', 'matkas', 'maale', 'maal', 'kalal', 'kala', 'kalu', 'parandama', 'parandas', 'katust', 'katus', 'väsinud', 'kontsert', 'kontserdil', 'raamatukogus', 'Lahemaal', 'eksam', 'turul', 'ujulas', 'sain', 'saan', 'jõin', 'joon', 'sõin', 'söön', 'käin', 'käisin', 'mõlemad'] })),
      teach(tag(B.reading('076_d_post', 'Enne kuulamist: raadio küsib.', 'Loe postitust ja kommentaare. Vasta 1–3 sõnaga.', 'Raadio Hommik · esmaspäeva küsimus',
        'Tere, kuulajad! Esmaspäeva hommikul räägime alati nädalavahetusest. Mida te tegite? Kus te käisite? Helistage esmaspäeval kell 8 otse eetrisse! Või kirjutage oma lugu siia kommentaari. Parimad lood loeme eetris ette!\n\nTiiu: Laupäeval käisin ma turul ja ostsin palju õunu. Pühapäeval tegin õunakooki ja naabrid tulid külla.\n\nPeeter: Mina ei teinud midagi. Ma olin terve nädalavahetuse haige ja vaatasin telekat. Kahjuks ei käinud ma ka trennis.\n\nMaie: Me käisime perega ujulas. Lapsed ujusid kolm tundi! Õhtul olime kõik väga väsinud ja läksime vara magama.',
        [['Millal saab raadiosse helistada?', 'esmaspäeval kell 8|kell 8|esmaspäeval kell kaheksa|kell kaheksa'], ['Kus käis Tiiu laupäeval?', 'turul'], ['Miks Peeter midagi ei teinud?', 'ta oli haige|oli haige|haige'], ['Kus käis Maie pere?', 'ujulas']], 'g_read'), { task: 'R13', level: 3 }),
      'Enne kuulamist, 4 min: õpilane loeb raadio postituse ja kolm kommentaari ning vastab 1–3 sõnaga. Siis ennustab: mida räägivad raadiosse helistajad? Õpetaja kirjutab tahvlile kaks ennustust; pärast kuulamist kontrollitakse. Võti: esmaspäeval kell 8, turul, ta oli haige, ujulas. Tekstis on juba minevikuvormid (käisin, ostsin, tegin, ei teinud, olin, käisime) — Märka-kastis tullakse nende juurde tagasi.'),
      half(twice(teach(tag(B.examListen('076_d_calls', 'Eksaminurk: raadio esmaspäeva hommikul.', 'Kuulajad helistavad raadiosse. Kuula kaks korda, vali õige vastus.', 'choice', [
        'Saatejuht: Tere hommikust! On esmaspäev, kell on kaheksa ja meie küsimus on: mida te nädalavahetusel tegite? Helistage!',
        'Piret: Tere, tere! Laupäeval olin ma kodus ja koristasin terve päeva. Õhtul tuli minu õde külla ja me vaatasime koos filmi. Pühapäeval ei teinud ma midagi, ainult puhkasin.',
        'Toomas: Tere! Laupäeval käisin ma naabriga kalal. Naaber sai kolm kala, mina ei saanud midagi! Aga ilm oli ilus ja me jõime termosest kohvi.',
        'Kaja: Tere! Pühapäeval sõitsime me terve perega maale, vanaema juurde. Minu mees parandas katust ja lapsed mängisid õues. Ma tegin kõigile süüa ja õhtul jõime aias teed. Koju jõudsime alles kell kümme. Ma olen nüüd väga väsinud.',
        'Margus: Tere! Laupäeval töötasin ma, mul oli vahetus. Aga pühapäeval käisin ma naisega kontserdil. Kontsert oli väga hea, me laulsime kaasa. Pärast kontserti käisime veel kohvikus ja rääkisime kaua.',
        'Helen: Tere! Minu poeg õpib Tartus. Sel nädalavahetusel ei tulnud ta koju, sest tal on täna eksam. Nii et laupäeval sõitsin mina tema juurde ja tegin talle süüa. Pühapäeval sõitsin ma rongiga koju tagasi.',
        'Rasmus: Tere! Me käisime sõpradega Lahemaal matkamas. Me kõndisime kakskümmend kilomeetrit ja magasime telgis. Hommikul oli väga külm, aga päike paistis. Õhtul tegime lõket ja rääkisime kaua. Kahjuks ei näinud me ühtegi põtra!',
        'Eeva: Tere! Mina ei käinud kuskil. Laupäeval lugesin ma terve päeva raamatut ja pühapäeval jalutasin koeraga pargis. See oli hea nädalavahetus.',
      ], [
        ['Mida Piret laupäeval tegi?', 'koristas', 'töötas', 'käis kalal'],
        ['Kes tuli Piretile külla?', 'tema õde', 'tema ema', 'tema naaber'],
        ['Kellega Toomas kalal käis?', 'naabriga', 'pojaga', 'kolleegiga'],
        ['Kuhu sõitis Kaja pere pühapäeval?', 'maale vanaema juurde', 'Tartusse', 'mere äärde'],
        ['Mida Kaja mees tegi?', 'parandas katust', 'mängis lastega', 'tegi süüa'],
        ['Mida Margus laupäeval tegi?', 'töötas', 'käis kontserdil', 'koristas'],
        ['Kellega Margus kontserdil käis?', 'naisega', 'sõbraga', 'üksi'],
        ['Miks Heleni poeg koju ei tulnud?', 'tal on eksam', 'ta oli haige', 'ta töötas'],
        ['Mida Rasmus ei näinud?', 'põtra', 'metsa', 'merd'],
        ['Kus Eeva pühapäeval jalutas?', 'pargis', 'metsas', 'linnas'],
      ], 'g_listen'), { task: 'L06', harno: 'L1', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 1. osas (seitse lühikest monoloogi, valik kolmest, kaks korda), 9 min, ilma abita: kümme küsimust. Kuulamisstrateegia (küsimused enne): „Loe enne küsimused. Kuula, kes mida tegi.” Esimesel korral märgib õpilane kindlad vastused, teisel korral ülejäänud. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Siis loe stsenaariumist kõik minevikuvormid (koristasin, tuli, käisin, käisime, ei tulnud, ei näinud …) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: nädalavahetus (tund 62), külla (tund 71), naaber (tund 72). Uus salvestus (076_d_calls); vanad 076_d_maret, 076_p_clips ja 076_t_voice jäävad alles.'))),
      half(B.notice('076_d_notice', 'Märka: käisin, ei käinud', [
        'käima → ma **käisin**, ta käis, me **käisime**, nad **käisid**',
        'Jäta meelde: ma **olin**, ma **läksin**, ma **tegin**, ta **tuli**',
        'Eitus on ei + nud: ma **ei käinud**, ma **ei näinud** (kõigil isikutel sama vorm)',
        'Aeg lause alguses → tegusõna teisel kohal: Laupäeval käisin ma kinos.',
        'Vene keeles „я не ходил” — eesti keeles ma ei käinud (mitte „ei käisin”).',
      ], 'full')),
    ],
    practice: [
      half(tag(B.gaps('076_p_gaps', 'Mida sa tegid?', 'Kes räägib? Kirjuta tegusõna minevikus.', [
        'Kolleeg küsib: Kus sa laupäeval olid? Ma [olin] maal. (olema)',
        'Sa räägid sõbrale: Laupäeval [käisin] ma kinos. (käima)',
        'Sa räägid oma perest: Pühapäeval [käisime] me vanaema juures. (käima)',
        'Ma räägin sõpradest: Reedel [käisid] nad kontserdil. (käima)',
        'Sõber küsib, mida sa eile tegid. Ma [läksin] poodi. (minema)',
        'Kolleeg küsib: Mida sa pühapäeval tegid? Ma [tegin] süüa. (tegema)',
        'Sa räägid kolleegile: Õhtul [tuli] mu õde külla. (tulema)',
        'Sa olid kodus, mitte trennis. Ma [ei käinud] trennis. (käima, eitus)',
        'Sõber küsib uue filmi kohta. Ma [ei näinud] seda. (nägema, eitus)',
        'Sinu kord: Eelmisel nädalavahetusel [käisin|olin|tegin|läksin|sõitsin|ei käinud] ma … (sinu nädalavahetus)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('076_p_pron', 'Hääldusnurk: täna või eile?', 'Kas kuulsid olevikku või minevikku? Vali ja korda.', [
        ['Sõna 1', 'sain', 'saan'],
        ['Sõna 2', 'joon', 'jõin'],
        ['Sõna 3', 'sõin', 'söön'],
        ['Sõna 4', 'käin', 'käisin'],
      ], 'half', 'g_notice'), { pronunciation: 'diftongid' }), { task: 'L01' }),
      'Hääldusnurk, 4 min, diftongid ja pikk täishäälik: ütle igast reast võtmes oleva sõna (sain, joon, sõin, käin); õpilane valib ja kordab. Olevik ja minevik kõlavad lähedalt: saan (pikk aa, täna) — sain (ai, eile); joon (oo) — jõin (õi); söön (öö) — sõin (õi); käin — käisin (üks silp rohkem). Diftong on üks silp: häälda mõlemad tähed ilma pausita. Siis varjutamine: loe „Eile sõin ma suppi ja jõin teed. Täna söön ma kala.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('076_p_pair', 'Paaris: esmaspäeva hommikul.', 'A ja B on kolleegid. Küsige nädalavahetuse kohta. Siis vahetage.',
        'Sina oled kolleeg. Küsi B-lt kolm asja: kus ta laupäeval oli, mida ta pühapäeval tegi ja mida ta ei teinud. Siis räägi oma nädalavahetusest.',
        'Sina oled kolleeg. Vasta A küsimustele: ütle kaks asja, mida sa tegid, ja üks asi, mida sa ei teinud. Siis küsi A-lt: Ja sina?',
        [], []), { task: 'S01', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja küsib, siis vastab). Valmis lauseid ei ole: õpilane teeb küsimused ise (Kus sa laupäeval olid? Mida sa pühapäeval tegid?) ja vastab lihtminevikus. Paranda ainult minevikuvorm (käisin, olin, tegin), eitus ei + nud ja tegusõna teine koht. „Sinu kord”: õpilane ütleb lõpus ühe lause oma nädalavahetusest ja kirjutab selle ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('076_t_gap', 'Kes mida tegi?', 'Ära näita kaarti. Küsige minevikus ja leidke, mida mõlemad tegid.',
        'Sinu kaart: REINU NÄDALAVAHETUS. Laupäev: hommikul turul, päeval koristamine, õhtul kino. Pühapäev: maal ema juures, õhtul mitte midagi. Küsi B-lt, mida Liina tegi. Räägi, mida Rein tegi. Leidke kolm asja, mida mõlemad tegid.',
        'Sinu kaart: LIINA NÄDALAVAHETUS. Laupäev: hommikul ujulas, päeval koristamine, õhtul kino. Pühapäev: Kati sünnipäeval, õhtul mitte midagi. Küsi A-lt, mida Rein tegi. Räägi, mida Liina tegi. Leidke kolm asja, mida mõlemad tegid.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Mida Rein laupäeval tegi?', 'Ta käis … / Ta ei teinud …', 'Mõlemad käisid …'],
        stretch: 'Kumb nädalavahetus oli parem? Ütle kaks põhjust (sest …).',
      }), { task: 'S05', main: true, level: 4 }),
      'Põhiülesanne, 12 min, varjatud infoga. A ja B ei näita kaarti: kumbki küsib minevikus (Mida Liina laupäeval tegi? Kus ta pühapäeval oli?) ja räägib oma kaardi inimesest lausetega (Rein käis turul. Õhtul ei teinud ta midagi.); paar leiab kolm ühist asja (võti: mõlemad koristasid laupäeval, käisid õhtul kinos ja ei teinud pühapäeva õhtul midagi). VARJATUD INFO (ütle alles siis, kui paar on kolm asja leidnud; kaartidel seda ei ole): „Rein helistas: pühapäeval ei sõitnud ta maale, sest auto läks katki. Ta käis hoopis Kati sünnipäeval!” Paar muudab Reinu pühapäeva ja ütleb neljanda ühise asja (mõlemad olid Kati sünnipäeval). Üks-ühele: õpetaja on B. Paranda ainult minevikuvorm (käis, oli, tegi), eitus ei + nud ja tegusõna teine koht. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kumb nädalavahetus oli parem.'),
      half(homeTask(teach(tag(B.speaking('076_t_home', 'Kodus: minu nädalavahetus.', 'Salvesta 45 sekundit oma nädalavahetusest. Harjuta → moodul 16.', [
        'Kus sa laupäeval olid? Mida sa pühapäeval tegid? Mida sa ei teinud?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib ilma paberita oma eelmisest nädalavahetusest (käisin, olin, tegin, ei teinud). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 16: käisin / käis / käisime / käisid, olin, läksin, tegin, tuli, ei + nud (10 min).'))),
      half(exitCheck(tag(B.speaking('076_t_exit', 'Väljumine: kes mida tegi?', 'Ütle 30 sekundiga: mida Rein ja Liina tegid?', [
        'Mida mõlemad tegid? Mis oli teisiti?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('076_t_self', ['Saan vestlusest aru, kes mida nädalavahetusel tegi.', 'Ütlen: käisin, olin, tegin, ei käinud, ei teinud.', 'Küsin ja räägin minevikus, kuni leiame ühised asjad.'], 'Tund 76 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kolleeg) ütleb, kas küsimused olid selged. Õpilane kirjutab ühe lause (Laupäeval käisin ma …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 077 listening → writing: in order (narrative, W2b, a classmate asks back)
  'a2-077': retire(OLD['a2-077'], {
    title: 'Kõigepealt, siis, lõpuks',
    canDo: 'Ma saan häälsõnumist aru, mis juhtus ja mis järjekorras, ning kirjutan oma nädalavahetusest loo, mida kaaslane loeb ja küsib.',
    teacherPage: P077,
    discover: [
      teach(tag(v6(B.vocab('077_d_vocab', 'Tunni sõnad.', ['äratuskell — будильник', 'kiiresti — быстро', 'ärkama — просыпаться', 'jooksma — бегать', 'jõudma — добираться / успевать', 'külmkapp — холодильник', 'mööda sõitma — проезжать мимо', 'peatus — остановка', 'muretsema — волноваться', 'õnneks — к счастью']),
        { review: ['unustama', 'võti', 'kolleeg'] }), { topic: ['äratuskell', 'äratuskella', 'helisema', 'helisenud', 'ärkama', 'ärkasin', 'jooksma', 'jooksin', 'jõudma', 'jõudsin', 'jõudnud', 'külmkapp', 'külmkapi', 'mööda', 'pahane', 'muretsema', 'muretse', 'õnneks', 'kõigepealt', 'lõpuks', 'bussipeatusse', 'vihmavari', 'vihmavarju', 'kino', 'kinos', 'kohvik', 'kohvikus'] }), planNote(P077)),
      twice(teach(tag(B.listening('077_d_morning', 'Halb hommik.', 'Kertu saatis sõbrale häälsõnumi. Kuula kaks korda, kirjuta lünka 1–2 sõna.', [
        'Kertu: Tere, Merike! Siin Kertu. Sa küsisid, miks ma eile tööle hiljaks jäin. Kuula, see on päris lugu!',
        'Kertu: Kõigepealt ei helisenud minu äratuskell. Ma ärkasin kell kaheksa, aga minu töö algas kell üheksa.',
        'Kertu: Siis jõin ma kiiresti kohvi. Ma ei jõudnud midagi süüa.',
        'Kertu: Pärast seda otsisin ma kümme minutit võtit. See oli külmkapi peal!',
        'Kertu: Siis jooksin ma bussipeatusse, aga buss sõitis just minema.',
        'Kertu: Kahjuks unustasin ma ka telefoni koju. Ma ei saanud tööle helistada.',
        'Kertu: Õnneks sõitis mööda minu naaber. Ta viis mind autoga tööle.',
        'Kertu: Lõpuks jõudsin ma tööle kell üheksa ja kakskümmend minutit.',
        'Kertu: Koosolek algas kell üheksa ja kõik kolleegid istusid juba laua taga. Kõik vaatasid mind, kui ma uksest sisse tulin.',
        'Kertu: Ülemus ei olnud pahane. Ta ütles: „Ära muretse, nii juhtub!” Aga täna panin ma kaks äratuskella.',
      ], ['Eile jäi Kertu [tööle] hiljaks.', 'Kõigepealt ei helisenud [äratuskell].', 'Kertu ärkas kell [kaheksa|8].', 'Tema töö algas kell [üheksa|9].', 'Hommikul jõi Kertu ainult [kohvi].', 'Võtit otsis Kertu [kümme|10] minutit.', 'Võti oli [külmkapi peal|külmkapil].', 'Kertu ei saanud helistada, sest telefon jäi [koju].', 'Kertu sõitis tööle naabri [autoga].', 'Tööle jõudis Kertu kell üheksa ja [kakskümmend|20] minutit.', 'Ülemus ei olnud [pahane].', 'Täna pani Kertu [kaks|2] äratuskella.'], 'g_listen'), { task: 'L03', level: 3 }),
      'Tunni sisend (häälsõnum, monoloog, lühivastused 1–2 sõna, kaks korda), 8 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne laused. Kuula, mis juhtus ja mis järjekorras.” Võti: tööle, äratuskell, kaheksa, üheksa, kohvi, kümme, külmkapi peal, koju, autoga, kakskümmend, pahane, kaks. Siis loe stsenaariumist kõik järjekorrasõnad (kõigepealt, siis, pärast seda, lõpuks) ja „õnneks”, „kahjuks” ning vaata, mis tuleb kohe nende järel (tegusõna) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: unustama (tund 64), kolleeg (tund 61), võti (tund 72). Uus salvestus (077_d_morning); vanad 077_d_radio, 077_p_numbers ja 077_t_voice jäävad alles.')),
      half(teach(tag(v6(B.writing('077_d_try', 'Proovi: minu eilne hommik.', 'Kirjuta kaks lauset: mida sa eile hommikul tegid?', [2, 2]), { lines: 2 }), { task: 'W10', level: 3 }),
      'Kuulamistund, 1. katse enne Märka-kasti (3 min): õpilane kirjutab kaks lauset ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „Siis ma jõin kohvi”, „Pärast see ma läksin”); pärast lünkade ülesannet parandab õpilane need ise (Siis jõin ma kohvi. Pärast seda läksin ma …).')),
      half(B.notice('077_d_notice', 'Märka: kõigepealt, siis, lõpuks', [
        'Järjekord: **Kõigepealt** … → **Siis** … → **Pärast seda** … → **Lõpuks** …',
        'Nende järel tuleb kohe tegusõna: Siis **jõin** ma kohvi. Lõpuks **jõudsin** ma tööle.',
        'Hea või halb üllatus: **Õnneks** oli naaber kodus. · **Kahjuks** jäi telefon koju.',
        'Kirjas pane tegusõna teisele kohale; kõnes kuuled ka „Siis ma jõin …”.',
        'Vene keeles „сначала …, потом …, наконец …” — eesti keeles kõigepealt …, siis …, lõpuks … (+ tegusõna).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('077_p_gaps', 'Mis järjekorras?', 'Loe olukorda. Kirjuta puuduv sõna.', [
        'Sa räägid oma hommikust: [Kõigepealt] ärkasin ma kell seitse. (esimene samm)',
        'Sinu hommik edasi: Siis [jõin] ma kohvi. (jooma)',
        'Ma räägin edasi: [Siis] läksin ma bussipeatusse. (järgmine samm)',
        'Kolleeg kuulab sinu lugu: [Pärast seda] helistasin ma ülemusele. (järgmine samm, kaks sõna)',
        'Sa räägid sõbrale loo lõpu: [Lõpuks] tulin ma koju. (viimane samm)',
        'Buss hilines, aga kell üheksa olid sa tööl. Lõpuks [jõudsin] ma tööle. (jõudma)',
        'Naaber aitas sind. [Õnneks] oli naaber kodus. (hea üllatus)',
        'Sinu telefon jäi koju. [Kahjuks] ei saanud ma helistada. (halb üllatus)',
        'Sa kirjutad sõbrale: Pärast tööd [läksin] ma poodi. (minema)',
        'Sinu kord: Eile hommikul [ärkasin|jõin|sõin|läksin|tegin|käisin|helistasin|sõitsin] ma kõigepealt … (sinu hommik)',
      ], '', 'half'), { task: 'G07' })),
      half(teach(tag(v6(B.speaking('077_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi koos õpetajaga, mitte pärast teda. Kaks korda.', [
        'Kõigepealt ärkasin ma kell seitse.',
        'Siis jõin ma kiiresti kohvi.',
        'Lõpuks jõudsin ma tööle.',
        'Sinu kord: ütle oma hommikust kolm lauset.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (KÕIgepealt, LÕPuks, ÄRkasin); järjekorrasõna järel on väike paus ja hääl jätkab ilma peatumata tegusõnaga (Siis | jõin ma …). Jutustav lause läheb lõpus alla. Lõpus „Sinu kord”: õpilane ütleb oma hommikust kolm lauset.')),
      teach(tag(B.dictation('077_p_dictb', 'Etteütlus: minu hommik.', 'Õpetaja loeb iga lauset kaks korda. Kirjuta vihikusse.', [
        'Kõigepealt ärkasin ma kell seitse.',
        'Siis jõin ma kiiresti kohvi.',
        'Pärast seda otsisin ma võtit.',
        'Kahjuks jäi telefon koju.',
        'Lõpuks jõudsin ma tööle.',
      ], 5), { task: 'L08', level: 3 }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: kõigepealt (õ, pealt kokku), jõin (õi), otsisin (ts), kahjuks (hj), jõudsin (õu, ds), tegusõna teine koht. Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.speaking('077_p_pair', 'Paaris: pildilugu.', 'Vaata pilti. A räägib laupäeva loo, B küsib. Siis vahetage.', [
        'A: räägi kuue pildi järgi järjekorras (kõigepealt, siis, pärast seda, lõpuks); lisa üks „õnneks” ja üks „kahjuks”.',
        'B: küsi iga pildi juures üks küsimus (Mis siis juhtus? Kellega? Kus?) ja ütle lõpus lugu kolme lausega tagasi.',
      ], [60, 90]), { task: 'S06', level: 3, fluency: true }),
      'Paaristöö pildi järgi, 5 min (üks-ühele: õpetaja küsib, siis räägib ise). Pildil on kuus kaarti ainult nimisõnadega (VIHM, VIHMAVARI, KOHVIK, SÕBER, KINO, KODU): A teeb loo ise (Kõigepealt hakkas sadama. Siis läks vihmavari katki. Õnneks oli lähedal kohvik …); valmis lauseid ei ole. Paranda ainult järjekorrasõna ja tegusõna teine koht. „Sinu kord”: õpilane ütleb ühe lause oma laupäevast ja kirjutab selle ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('077_t_story', 'Minu eelmine nädalavahetus.', 'Kirjuta 40–60 sõna. Kasuta: kõigepealt, siis, lõpuks.', 'jutt', {
        situation: 'Keelekooli leht kogub lugusid „Minu eelmine nädalavahetus”. Kirjuta oma lugu. Kaaslane loeb selle ja küsib sinult kaks küsimust.',
        points: ['kus sa olid ja kellega', 'mida sa tegid (järjekorras)', 'mis oli tore või mis ei läinud hästi'],
        words: [40, 60],
      }), {
        taskType: 'narrative', peerReply: true, realAddressee: 'kursusekaaslane, kes loeb sinu loo ja küsib kaks küsimust',
        support: ['Laupäeval olin ma …', 'Kõigepealt … Siis … Lõpuks …', 'Kõige toredam oli …'],
        stretch: 'Kirjuta ka üks asi, mida sa ei teinud, ja miks.',
      }), { task: 'W05', harno: 'W2b', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk nagu Harno A2 kirjutamise 2. osas (variant b: kirjeldus teemal „Minu nädalavahetus”, kolm punkti, vähemalt 30 sõna; siin 40–60), 12 min, igaüks ise. Õpilane kirjutab järjekorras (kõigepealt, siis, pärast seda, lõpuks) ja paneb tegusõna nende järel teisele kohale. Siis kaaslase vahetus (mooduli kaaslase vastus): lehed liiguvad, kaaslane loeb loo ja kirjutab kaks küsimust. Üks-ühele: õpetaja on kaaslane. Kontrolli: minevikuvormid, järjekorra sõnad, tegusõna teine koht. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks asi, mida sa ei teinud.'),
      half(teach(tag(v6(B.writing('077_t_reply', 'Loe kaaslase lugu.', 'Loe kaaslase lugu. Kirjuta talle 2–3 küsimust.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R15', level: 3 }),
      'Kaaslase lugu kui lugemistekst, 4 min: õpilane loeb loo ja kirjutab kaks küsimust minevikus (Kellega sa kinos käisid? Mis filmi te nägite?). Kui lugemisel jääb segaseks, mis enne ja mis pärast juhtus, on loos järjekorrasõna puudu — see on kirjutajale tagasiside. Kirjutaja vastab suuliselt ja parandab väljumisel ühe lause.')),
      half(homeTask(teach(tag(B.speaking('077_t_home', 'Kodus: üks päev järjekorras.', 'Salvesta 45 sekundit: üks hea või halb päev. Harjuta → moodul 16.', [
        'Mis päev see oli? Mis kõigepealt juhtus? Mis siis? Kuidas see lõppes?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib ilma paberita ühest päris päevast järjekorras (kõigepealt, siis, pärast seda, lõpuks; õnneks, kahjuks). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 16: järjekorrasõnad ja tegusõna teine koht (10 min); kirjuta etteütluse üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('077_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks lause uuesti, kaaslase küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('077_t_self', ['Saan häälsõnumist aru, mis juhtus ja mis järjekorras.', 'Kirjutan: kõigepealt, siis, lõpuks + tegusõna teisel kohal.', 'Kaaslane saab mu loost aru ja küsib.'], 'Tund 77 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas loo järjekord oli selge. Õpilane kirjutab ühe lause (Siis … ma …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 078 reading → speaking: what happened? (interview on an idea card, S2)
  'a2-078': retire(OLD['a2-078'], {
    title: 'Mis juhtus?',
    canDo: 'Ma loen lühikest lugu ja leian, kes, kus, millal, mis juhtus ja miks, ning räägin oma loo, kui kaaslane küsib.',
    teacherPage: P078,
    discover: [
      teach(tag(v6(B.vocab('078_d_vocab', 'Tunni sõnad.', ['juhtuma — случаться', 'jääma — оставаться', 'rong — поезд', 'jaam — станция', 'tasku — карман', 'vastama — отвечать', 'tagasi saama — получить обратно', 'mure — забота', 'tagasi — назад', 'järgmine — следующий']),
        { review: ['helistama', 'kingitus', 'kahjuks'] }), { topic: ['juhtuma', 'juhtus', 'jäi', 'rong', 'rongi', 'rongiga', 'jaam', 'jaama', 'jaamas', 'tasku', 'taskutest', 'vastas', 'mure', 'klienditeenindaja', 'koti', 'kotti', 'kotist', 'pildi', 'pilti', 'luku', 'lukku', 'lina', 'linna', 'kindad', 'eelmisel', 'järgmisel', 'ühel', 'hilinemine', 'üllatus'] }), planNote(P078)),
      teach(tag(B.reading('078_d_read', 'Lugejate lood.', 'Enne lugemist: mis võis juhtuda? Siis loe ja vasta.', 'Lugejate lood: telefon jäi rongi',
        'Eelmisel reedel sõitsin ma rongiga Tartust Tallinna. Ma olin väga väsinud ja magasin peaaegu terve tee. Tallinnas võtsin ma koti ja läksin kiiresti bussi peale. Bussis tahtsin ma emale helistada, aga telefoni ei olnud! Kõigepealt otsisin ma kotist, siis taskutest. Telefon jäi rongi.\n\nKahjuks ei teadnud ma, mida teha. Õnneks istus minu kõrval üks vanem naine. Ta andis mulle oma telefoni ja ma helistasin oma numbrile. Keegi vastas: „Tere! Siin rongi klienditeenindaja. Teie telefon on meie juures, jaamas.”\n\nJärgmisel hommikul läksin ma jaama ja sain telefoni tagasi. Klienditeenindaja ütles, et telefonid jäävad rongi peaaegu iga päev, aga kõik ei helista. Ma olin väga õnnelik. Ma tahtsin naisele kingituse osta, aga ma ei küsinud tema nime. Nüüd aitan ma ise alati, kui kellelgi on mure.',
        [['Millal sõitis kirjutaja rongiga?', 'eelmisel reedel|reedel'], ['Mida ta rongis tegi?', 'magas|ta magas'], ['Kus ta nägi, et telefoni ei ole?', 'bussis'], ['Kust ta kõigepealt otsis?', 'kotist'], ['Kes teda aitas?', 'vanem naine|üks vanem naine|naine'], ['Kellele ta helistas?', 'oma numbrile|oma telefonile'], ['Kes vastas?', 'rongi klienditeenindaja|klienditeenindaja'], ['Millal sai ta telefoni tagasi?', 'järgmisel hommikul|laupäeva hommikul|hommikul'], ['Miks ta ei saanud naisele kingitust viia?', 'ta ei küsinud tema nime|ta ei teadnud tema nime|ta ei tea naise nime'], ['Mida teeb kirjutaja nüüd teisiti?', 'aitab ise alati|aitab teisi|ta aitab ise alati, kui kellelgi on mure']], 'g_read'), { task: 'R06', level: 3 }),
      'Tunni sisend, 9 min, ilma abita (lugu ≈ 125 sõna). Lugemisstrateegia (viis küsimust): enne lugemist joonistab õpilane tabeli KES · KUS · MILLAL · MIS JUHTUS · MIKS ja ennustab pealkirja järgi kaks asja; siis loeb esimest korda ja täidab tabeli; teist korda vastab kümnele küsimusele. Siis joonib õpilane alla kõik ajad (eelmisel reedel, järgmisel hommikul) ja küsimused, mida ta loo kohta küsiks — Märka-kastis teeb ta nendest reegli. Vanad sõnad: helistama (tund 64), kingitus (tund 71), kahjuks (tund 73).'),
      half(B.notice('078_d_notice', 'Märka: eelmisel reedel, kaks päeva tagasi', [
        'Millal? **eelmisel** reedel · **järgmisel** hommikul · **ühel** päeval',
        'Kui kaua aega tagasi? kaks päeva **tagasi** · aasta tagasi',
        'Küsi loo kohta: Mis **juhtus**? Kus sa **olid**? Mida sa **tegid**? Kes sind **aitas**?',
        'Vene keeles „в прошлую пятницу, два дня назад” — eesti keeles eelmisel reedel, kaks päeva tagasi.',
      ])),
      half(teach(tag(B.speaking('078_d_try', 'Proovi: üks lugu kolme lausega.', 'Räägi kaaslasele: mis sinuga eelmisel nädalal juhtus?', [
        'Millal? Kus? Mis juhtus?',
      ], [30, 45]), { task: 'S13', level: 3, fluency: true }),
      'Lugemistund, 1. katse pärast Märka-kasti (3 min): õpilane räägib kolm lauset ilma valmis lauseteta. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „eelmine nädal”, „kaks päeva enne”); pärast lünkade ülesannet parandab õpilane need ise (eelmisel nädalal, kaks päeva tagasi).')),
    ],
    practice: [
      half(tag(B.gaps('078_p_gaps', 'Millal? Mis juhtus?', 'Mis on õige vorm? Kirjuta sõna lünka.', [
        'Sõber küsib, millal sa Tartus olid. [Eelmisel] reedel. (eelmine)',
        'Sa räägid loo lõpust: [Järgmisel] hommikul sain ma telefoni. (järgmine)',
        'Sa alustad lugu: [Ühel] päeval juhtus minuga imelik asi. (üks)',
        'Sa tulid Eestisse 2020. aastal. Ma tulin mitu aastat [tagasi]. (millal?)',
        'Sõbral on kurb nägu. Sa küsid: Mis [juhtus]? (juhtuma)',
        'Kolleeg kaotas koti. Sa küsid: Kus sa siis [olid]? (olema)',
        'Sõber jäi bussist maha. Sa küsid: Mida sa siis [tegid]? (tegema)',
        'Sõber sai koti tagasi. Sa küsid: Kes sind [aitas]? (aitama)',
        'Sa räägid kolleegile: Eelmisel nädalal [kaotasin] ma võtme. (kaotama)',
        'Sinu kord: [Eelmisel|Ühel|Järgmisel] … juhtus minuga üks lugu. (millal?)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.choice('078_p_pron', 'Hääldusnurk: lühem või pikem?', 'Kas sõna oli lühike või pikk? Vali ja korda.', [
        ['Sõna 1', 'koti', 'kotti'],
        ['Sõna 2', 'pilti', 'pildi'],
        ['Sõna 3', 'lukku', 'luku'],
        ['Sõna 4', 'linna', 'lina'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, välted: ütle igast reast võtmes oleva sõna (koti, pilti, lukku, linna); õpilane valib ja kordab. koti (kelle? mille? — koti sees) on lühem, kotti (kuhu? — panen kotti) on pikk, III välde; samuti pildi / pilti, luku / lukku (uks läks lukku), lina / linna (lähen linna). Siis varjutamine: loe „Panin telefoni kotti, aga see jäi rongi.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('078_p_pair', 'Paaris: kolm küsimust.', 'A räägib väikese loo, B küsib kolm küsimust. Siis vahetage.',
        'Sinu lugu: eile kaotasid sa bussis kindad. Räägi see kahe lausega. Vasta B küsimustele: kus, millal, mis siis juhtus.',
        'Sinu lugu: üleeile leidsid sa pargist võtmed. Räägi see kahe lausega. Kuula A lugu ja küsi kolm küsimust: millal, kus, mida ta tegi.',
        [], []), { task: 'S11', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja räägib oma loo, õpilane küsib; siis vahetus). Valmis lauseid ei ole: õpilane teeb küsimused ise (Mis juhtus? Kus sa olid? Mida sa siis tegid? Kes sind aitas?). Paranda ainult ajaväljend (eelmisel …, … tagasi) ja küsimuse tegusõna (olid, tegid). „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('078_t_story', 'Mis sinuga juhtus?', 'Vali üks lugu. Kaaslane küsib kaardi järgi, sina vastad. Siis vahetage.',
        'Sina räägid. Vali pildilt üks teema: kadunud asi, hilinemine, esimene päev Eestis või tore üllatus. Räägi päris lugu. Ära kirjuta seda üles. Vasta B küsimustele lausetega.',
        'Sina küsid kaardi järgi. Märksõnad: MILLAL? KUS? KES? MIS JUHTUS? MIDA SA SIIS TEGID? KUIDAS SEE LÕPPES? Lõpus ütle loo kolme lausega tagasi.',
        [], []), {
        taskType: 'interview',
        support: ['Eelmisel … juhtus minuga …', 'Kõigepealt … Siis …', 'Lõpuks … / Õnneks …'],
        stretch: 'Ütle lõpus, mida sa nüüd teisiti teed.',
      }), { task: 'S07', harno: 'S1', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk nagu Harno A2 rääkimise 1. osas (teemaküsimused: õppija jutustab, kaaslane küsib kaardi märksõnade järgi; siis vahetus), 12 min. A valib pildilt ühe teema ja räägib päris loo; B küsib ainult märksõnade järgi ja ütleb lõpus loo kolme lausega tagasi (Sinuga juhtus … Siis … Lõpuks …). Siis vahetage — B räägib teise teema. Kumbki lugu on teisele uus (päris infolünk). Üks-ühele: õpetaja küsib, siis räägib ise ühe loo. Paranda ainult ajaväljend, minevikuvorm ja küsimuse tegusõna. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida sa nüüd teisiti teed.'),
      half(homeTask(teach(tag(B.speaking('078_t_home', 'Kodus: minu lugu.', 'Salvesta 60 sekundit oma lugu algusest lõpuni. Harjuta → moodul 16.', [
        'Millal ja kus see juhtus? Mis juhtus? Kes aitas? Kuidas see lõppes?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib ilma paberita tunni loo uuesti, nüüd algusest lõpuni (eelmisel …, kõigepealt, siis, lõpuks). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 16: eelmisel / järgmisel / ühel päeval, … tagasi, Mis juhtus? Kus sa olid? Mida sa tegid? (10 min).'))),
      half(exitCheck(tag(B.speaking('078_t_exit', 'Väljumine: kaaslase lugu.', 'Ütle 30 sekundiga: mis sinu kaaslasega juhtus?', [
        'Millal? Kus? Mis juhtus? Kuidas see lõppes?',
      ], [30, 45], '', 'g_read'), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('078_t_self', ['Leian loost: kes, kus, millal, mis juhtus ja miks.', 'Ütlen: eelmisel reedel, järgmisel hommikul, kaks päeva tagasi.', 'Räägin oma loo ja küsin kaaslase loo kohta.'], 'Tund 78 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas lugu oli algusest lõpuni selge. Õpilane kirjutab ühe lause (Eelmisel … juhtus minuga …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 079 reading → writing: experience (message to a classmate; the module's last teaching lesson)
  'a2-079': retire(OLD['a2-079'], {
    title: 'Kas sa oled kunagi …?',
    canDo: 'Ma loen, mida inimesed on Eestis proovinud, küsin Kas sa oled kunagi …? ja kirjutan kaaslasele, mida ma olen teinud ja mida veel mitte.',
    teacherPage: P079,
    discover: [
      teach(tag(v6(B.vocab('079_d_vocab', 'Tunni sõnad.', ['kunagi — когда-нибудь', 'juba — уже', 'veel — ещё', 'esimest korda — впервые', 'saun — сауна', 'taliujumine — зимнее плавание', 'talv — зима', 'laulupidu — праздник песни', 'meri — море', 'verivorst — кровяная колбаса']),
        { review: ['kursus', 'proovima', 'keelekohvik'] }), { topic: ['taliujumine', 'taliujumist', 'suusatama', 'suusatasin', 'laulupidu', 'laulupeol', 'raba', 'rabas', 'rabamatk', 'verivorst', 'verivorsti', 'sääski', 'saun', 'saunas', 'sauna', 'foorum', 'postitus', 'postitust', 'Saaremaal', 'Hiiumaal', 'Lõuna-Eestis', 'matkasin', 'ujusin', 'kama', 'käinud', 'proovinud', 'söönud', 'näinud', 'eestlased'] }), planNote(P079)),
      teach(tag(B.adsmatch('079_d_forum', 'Eksaminurk: mida ma olen Eestis proovinud?', 'Loe postitusi. Kes see on? Kirjuta lause juurde A, B või C.', [
        ['A. Olena, Eestis 3 aastat', 'Ma käin eesti keele kursusel ja õpin palju. Ma olen käinud saunas ja olen proovinud verivorsti — see oli maitsev! Talvel suusatasin ma esimest korda. See oli raske, aga lõbus. Taliujumist ei ole ma veel proovinud. Sõbrad kutsuvad, aga mul hakkab külm juba vaatamisest.'],
        ['B. Raul, Eestis 2 aastat', 'Ma olen käinud Saaremaal ja Hiiumaal, aga Lõuna-Eestis ei ole ma kunagi käinud. Eelmisel suvel matkasin ma rabas. Seal oli palju sääski! Ma olen käinud ka laulupeol. Seal laulsid koos tuhanded inimesed ja ma sain aru, miks eestlased laulupidu armastavad.'],
        ['C. Lucas, Eestis 1 aasta', 'Ma olen proovinud taliujumist! Jaanuaris ujusin ma meres, vesi oli väga külm. Ma olen käinud ka keelekohvikus: seal rääkisin ma terve õhtu eesti keeles. Aga saunas ei ole ma veel käinud. Kas see on imelik? Kes tuleb minuga esimest korda sauna?'],
      ], [
        ['See inimene on proovinud verivorsti.', 'A'],
        ['See inimene on ujunud talvel meres.', 'C'],
        ['See inimene ei ole veel saunas käinud.', 'C'],
        ['See inimene ei ole Lõuna-Eestis käinud.', 'B'],
        ['See inimene suusatas talvel esimest korda.', 'A'],
        ['See inimene on käinud laulupeol.', 'B'],
        ['See inimene rääkis terve õhtu eesti keelt.', 'C'],
        ['See inimene ei ole taliujumist proovinud.', 'A'],
        ['See inimene nägi rabas palju sääski.', 'B'],
        ['See inimene käib eesti keele kursusel.', 'A'],
        ['See inimene ei ole veel saunas käinud.', 'C'],
      ], 'g_read'), { harno: 'R2', task: 'R01', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 2. osas (laused ↔ kolm lühikest teksti ≈ 55 sõna), 9 min, ilma abita. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi, mida inimesed Eestis proovivad (saun? laulupidu?); siis loeb ja otsib lause juurde mõtte, mitte ühe sõna (taliujumine on A ja C tekstis — kes on seda proovinud ja kes mitte?). Võti: A, C, C, B, A, B, C, A, B, A, C. Siis joonib õpilane alla kõik olen / on / ei ole + nud ja kõik kindlad ajad (talvel, eelmisel suvel, jaanuaris) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: kursus (tund 66), proovima ja keelekohvik (tund 68).'),
      half(B.notice('079_d_notice', 'Märka: olen käinud, ei ole käinud', [
        'Kogemus: ma **olen käinud**, sa **oled proovinud**, ta **on näinud**, me **oleme söönud**',
        'Eitus: ma **ei ole käinud**, ta **ei ole proovinud** (kõigil: ei ole + nud)',
        'Küsimus: Kas sa oled kunagi saunas käinud? — Jah, olen. / Ei, ei ole.',
        'Kindel aeg (eile, talvel, eelmisel suvel) → lihtminevik: Talvel **suusatasin** ma.',
        'Vene keeles „я бывал в Тарту” — eesti keeles ma olen Tartus käinud (olema + nud).',
      ])),
      half(teach(tag(B.speaking('079_d_try', 'Proovi: mida sa oled Eestis proovinud?', 'Ütle kaaslasele kolm asja: mida sa oled Eestis teinud?', [
        'Kus sa oled käinud? Mida sa oled proovinud? Mida mitte?',
      ], [30, 45]), { task: 'S02', level: 3, fluency: true }),
      'Mooduli viimane tund, 1. katse pärast Märka-kasti, ilma valmis lauseteta (3 min): õpilane ütleb oma sõnadega kolm kogemust. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „ma olen käisin”, „ma ei ole proovisin”); pärast lünkade ülesannet parandab õpilane need ise (olen käinud, ei ole proovinud).')),
    ],
    practice: [
      half(tag(B.gaps('079_p_gaps', 'Kas sa oled kunagi …?', 'Kogemus või kindel aeg? Kirjuta tegusõna lünka.', [
        'Sõber küsib Tartu kohta. Ma [olen käinud] Tartus kaks korda. (käima)',
        'Sa küsid uuelt kolleegilt: Kas sa [oled proovinud] verivorsti? (proovima)',
        'Sõber räägib oma emast: Ta [on näinud] laulupidu kaks korda. (nägema)',
        'Sa räägid oma perest: Me [oleme söönud] kama juba mitu korda. (sööma)',
        'Sa ei ole Hiiumaal olnud. Ma [ei ole käinud] Hiiumaal. (käima, eitus)',
        'Sõber pakub taliujumist. Ma [ei ole proovinud] taliujumist. (proovima, eitus)',
        'Sa räägid eelmisest talvest: Talvel [suusatasin] ma esimest korda. (suusatama)',
        'Sa olid eile kinos. Eile [käisin] ma kinos. (käima)',
        'Kolleeg küsib sinult: Kas sa [oled] kunagi Lätis käinud? (olema)',
        'Sinu kord: Eestis [olen käinud|olen proovinud|olen näinud|olen söönud|ei ole käinud|ei ole proovinud] … (sinu kogemus)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('079_p_pron', 'Hääldusnurk: käinud, proovinud.', 'Kuula hästi: mis sõna kõlas? Vali ja korda.', [
        ['Sõna 1', 'käinud', 'kainud'],
        ['Sõna 2', 'proovinud', 'provinud'],
        ['Sõna 3', 'söönud', 'sönud'],
        ['Sõna 4', 'näinud', 'nainud'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, täishäälikud: ütle igast reast võtmes oleva sõna (käinud, proovinud, söönud, näinud); õpilane valib ja kordab. äi on üks silp (suu lahti nagu ä, siis i, ilma pausita) — mitte „ai”; proovinud ja söönud on pika oo / öö-ga (pikem kui lühike o / ö). Siis varjutamine: loe „Ma olen käinud saunas ja proovinud verivorsti.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('079_p_pair', 'Paaris: Kas sa oled kunagi …?', 'Küsige kordamööda. Kui vastus on „jah”, küsi: millal?',
        'Küsi B-lt viis asja: saun, laulupidu, rabamatk, verivorst, Saaremaa. Kui B ütleb „jah”, küsi: Millal? Kuidas oli? Siis vasta B küsimustele.',
        'Küsi A-lt viis asja: taliujumine, keelekohvik, Tartu, kontsert, kama. Kui A ütleb „jah”, küsi: Millal? Kuidas oli? Siis vasta A küsimustele.',
        [], []), { task: 'S09', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min, ilma valmis lauseteta (mooduli viimane tund): küsimus kogemuse vormis (Kas sa oled kunagi saunas käinud?), vastus „Jah, olen.” / „Ei, ei ole.”, siis kindla aja küsimus lihtminevikus (Millal sa seal käisid? — Eelmisel talvel käisin ma …). Üks-ühele: õpetaja vastab, siis küsib. Paranda ainult olen / ei ole + nud ja üleminek lihtminevikku kindla ajaga. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('079_t_msg', 'Sõnum kaaslasele: tule kaasa!', 'Kirjuta kaaslasele 30–50 sõna.', 'teade', {
        situation: 'Sa tahad proovida midagi uut, aga mitte üksi. Kirjuta kursusekaaslasele: mida sa oled Eestis juba teinud, mida sa ei ole veel proovinud ja millal te saate koos minna.',
        points: ['mida sa oled Eestis juba teinud (kaks asja)', 'mida sa ei ole veel proovinud', 'kutsu kaaslane kaasa: kuhu ja millal'],
        words: [30, 50],
      }), {
        taskType: 'message', realAddressee: 'kursusekaaslane, kes loeb sinu sõnumi ja ütleb, kas ta tuleb kaasa',
        support: ['olen käinud · olen proovinud · ei ole veel · Kas sa tuled …?'],
        stretch: 'Küsi ka kaaslase kogemuse kohta: Kas sina oled …?',
      }), { task: 'W04', main: true, level: 4 }),
      'Põhiülesanne, 10 min, igaüks ise, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad. Õpilane kirjutab oma päris kogemustest (olen käinud / proovinud, ei ole veel …) ja kutsub kaaslase kaasa (kuhu, millal). Siis loeb kaaslane sõnumi ja vastab kirjalikult (Vasta kaaslasele). Üks-ühele: õpetaja on kaaslane. Kontrolli: olen / ei ole + nud, kindla ajaga lihtminevik, küsimus. Lisaväljakutse: küsimus kaaslase kogemuse kohta.'),
      half(teach(tag(v6(B.writing('079_t_reply', 'Vasta kaaslasele.', 'Loe kaaslase sõnumit. Vasta 2–3 lausega: kas sa tuled?', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R12', level: 3 }),
      'Kaaslase sõnum kui lugemistekst, 4 min: õpilane loeb sõnumi ja vastab ilma valmis lauseteta (Jah, ma tulen hea meelega! Ma ei ole ka … proovinud. / Kahjuks ma ei saa, sest …). Kui ta ei leia sõnumist, kuhu ja millal minna, on sõnumis punkt puudu — see on kirjutajale tagasiside. Kirjutaja loeb vastuse ja parandab väljumisel ühe lause.')),
      half(homeTask(teach(v6(tag(B.speaking('079_t_home', 'Kodus: minu eesti keele võrgustik.', 'Otsi Sõnaveebist kolm tegusõna. Salvesta 45 sekundit. Harjuta → moodul 16.', [
        'Ava Sõnaveeb (https://sonaveeb.ee) ja otsi sõnad „käima”, „proovima” ja „nägema”.',
        'Vaata iga sõna vormide tabelit. Mis vormi sa juba tead?',
        'Ütle iga sõnaga üks lause: mida sa oled Eestis teinud?',
      ], [45, 60]), { task: 'S15' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje, salvestusena): õppija avab ise päris eestikeelse sõnaraamatu Sõnaveeb (lehte sisse ei kopeerita), otsib kolm mooduli tegusõna, vaatab nende vormide tabelit ja ütleb iga sõnaga ühe lause oma kogemusest (Ma olen käinud …). Järgmise tunni „Mäletad?” küsib, mis vormi ta tabelist leidis. Harjuta → moodul 16: olen käinud / ei ole käinud, Kas sa oled kunagi …?, kindla ajaga lihtminevik (10 min).'))),
      half(exitCheck(tag(v6(B.writing('079_t_exit', 'Väljumine: üks lause veel.', 'Paranda üks lause sõnumis. Kasuta kaaslase vastust.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('079_t_self', ['Leian postitustest, kes mida on proovinud.', 'Kirjutan ja ütlen: olen käinud, ei ole proovinud, Kas sa oled kunagi …?', 'Kaaslane saab mu sõnumist aru ja vastab.'], 'Moodul 16: minevik ja kogemused'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas ta tuleb kaasa. Õpilane kirjutab ühe lause (Ma olen … / Ma ei ole veel …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 080 control 16: one sheet, four skills
  'a2-080': retire(OLD['a2-080'], {
    title: 'Kontroll 16 — minevik ja kogemused',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et valin viisaka vastuse, loen kirja, saan aru teadetest ja häälsõnumist, kirjutan, mida ma tegin, ning vastan ja küsin kaardi järgi nädalavahetuse ja kogemuste kohta; ma tean oma punkte ja lävendeid.',
    teacherPage: P080,
    discover: [
      teach(PART('080_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 15 (tund 75).` }), planNote(P080)),
      teach(tag(B.choice('080_d_r1', 'Lugemine 1. Mida sa ütled?', 'Loe olukorda. Vali, mida sa ütled. (5 punkti)', [
        ['Kolleeg küsib esmaspäeval: „Kuidas nädalavahetus läks?”', 'Hästi, aitäh! Ma käisin maal.', 'Head nädalavahetust!', 'Ma lähen homme maale.'],
        ['Sõber räägib: „Ma kaotasin eile telefoni.”', 'Oi, kahju! Mis juhtus?', 'Palju õnne!', 'Head isu!'],
        ['Sõber ütleb: „Ma sain telefoni tagasi!”', 'Väga hea! Õnneks!', 'Kahjuks.', 'Vabandust!'],
        ['Naaber aitas sul eile kappi tõsta.', 'Aitäh abi eest!', 'Pole tänu väärt!', 'Tere tulemast!'],
        ['Sa tuled tundi kümme minutit hiljem.', 'Vabandust, et ma hilinesin!', 'Aitäh kutse eest!', 'Head aega!'],
      ], 'full', 'g_read'), { harno: 'R1', task: 'R01' }),
      'Viisakad väljendid nagu Harno A2 lugemise 1. osas (olukord ja kolm valikut), lühem (5 olukorda). Iga õige vastus 1 punkt. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Varasemast: 4. olukord (Aitäh abi eest! — moodul 15).'),
      teach(tag(B.cloze('080_d_r5', 'Lugemine 2. Kiri sõbrale.', 'Loe kirja. Vali iga lünga jaoks õige sõna. (5 punkti)', 'Tere, Maarja!', [
        'Eelmisel nädalavahetusel {*käisin|käin|käima} ma esimest korda Tartus.',
        'Kõigepealt {*läksin|lähen|minna} ma vanalinna.',
        'Ma {*ei ole|ei oli|ei olen} kunagi nii ilusat linna näinud!',
        'Õhtul sõime me {*sõbraga|sõber|sõbrale} kohvikus.',
        'Kahjuks ma {*ei saanud|ei sain|ei saama} kauem jääda, sest esmaspäeval oli mul vahetus.',
        'Kas sina oled Tartus käinud?',
        'Kallistan, Nadja',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Isiklik kiri nagu Harno A2 lugemise 5. osas, lühem (5 lünka, igas kolm valikut). Varasemast: 4. lünk (kellega? -ga, moodul 13). Iga õige vastus 1 punkt. Kallistan — kiri sõbrale.'),
      teach(PART('080_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('080_t_l1b', 'Kuulamine 1. Viis lühikest teadet.', 'Kuula teateid kaks korda. Vali igaühe kohta õige vastus. (5 punkti)', 'choice', [
        'Bussijuht: Tere! Eile õhtul leidsin ma bussist number viis sinise vihmavarju. Vihmavari on nüüd bussijaama kassas. Kassa on lahti kella kaheksani.',
        'Raamatukoguhoidja: Tere! Te võtsite kolm nädalat tagasi kaks raamatut. Palun tooge need reedeks tagasi. Kui te ei jõua, helistage meile.',
        'Treener: Tere, lapsevanemad! Eilne trenn jäi ära, sest saal oli kinni. Me teeme selle trenni laupäeval kell kümme. Võtke kaasa vesi.',
        'Õpetaja: Head lapsevanemad! Eelmisel nädalal käisid meie lapsed muuseumis. Kõik pildid on nüüd kooli kodulehel. Aitäh, et te aitasite!',
        'Müüja: Head kliendid! Eile oli meie poe sünnipäev ja kõik said tasuta kohvi. Täna on kõik puuviljad kakskümmend protsenti odavamad.',
      ], [
        ['Kus on vihmavari praegu?', 'bussijaama kassas', 'bussis number viis', 'bussijuhi kodus'],
        ['Millal tuleb raamatud tagasi tuua?', 'reedeks', 'kolme nädala pärast', 'homme'],
        ['Millal on uus trenn?', 'laupäeval kell kümme', 'täna kell kümme', 'eile õhtul'],
        ['Kus on muuseumi pildid?', 'kooli kodulehel', 'muuseumis', 'klassi seinal'],
        ['Mis on täna odavam?', 'puuviljad', 'kohv', 'leib'],
      ], 'g_listen'), { harno: 'L1', task: 'L01' }),
      'Lühikesed teated nagu Harno A2 kuulamise 1. osas (iga teade 15–20 s, valik kolmest), lühem (5 teadet). Varasemast: 3. küsimus (uus aeg, kell — moodul 13). Iga õige vastus 1 punkt. Uus salvestus (080_t_l1b); vana 080_t_l1 jääb alles.'), true),
      twice(teach(tag(B.listening('080_t_l3b', 'Kuulamine 2. Häälsõnum.', 'Kuula sõbra sõnumit kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Rein: Tere, Kaido! Siin Rein. Ma tulin eile Lätist tagasi.',
        'Rein: Me sõitsime Riiga bussiga, sõit kestis neli tundi.',
        'Rein: Riias käisime me vanalinnas ja turul. Turult ostsin ma sulle kingituse.',
        'Rein: Kahjuks unustasin ma oma mütsi hotelli.',
        'Rein: Tule laupäeval meile, siis näitan sulle pilte. Kohtumiseni!',
      ], ['Rein tuli Lätist tagasi [eile].', 'Sõit kestis [neli|4] tundi.', 'Turult ostis Rein sõbrale [kingituse].', 'Rein unustas hotelli oma [mütsi].', 'Kaido võib tulla [laupäeval].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Häälsõnum nagu Harno A2 kuulamise 3. osas (monoloog, lühivastused 1–2 sõna), lühem (5 lünka). Varasemast: 3. lünk (kingitus — moodul 15). Iga õige vastus 1 punkt. Uus salvestus (080_t_l3b); vana 080_t_l3 jääb alles.'), true),
      teach(tag(B.examWriting('080_t_write', 'Kirjutamine (10 min). Miks ma ei tulnud?', 'Kirjuta kursusekaaslasele sõnum, 30–40 sõna. (10 punkti)', 'teade', {
        situation: 'Eile oli eesti keele tund, aga sa ei tulnud. Kursusekaaslane küsib, kus sa olid.',
        points: ['ütle, miks sa ei tulnud', 'ütle, mida sa eile tegid', 'küsi, mida nad tunnis tegid'],
        words: [30, 40],
      }), { task: 'W08', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (sõnum, kolm punkti, vähemalt 30 sõna). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('080_t_say', 'Rääkimine (6 min). Ideekaart: minu nädalavahetus.', 'Vasta õpetaja küsimustele kaardi järgi. Siis küsi ise kolm küsimust. (10 punkti)', [
        'Kolleeg küsib esmaspäeval: mida sa nädalavahetusel tegid? Mida sa ei teinud?',
        'Kas sa oled kunagi Eestis matkal käinud? Kus ja millal?',
        'Nüüd küsi sina õpetajalt kolm küsimust kaardi järgi: kus, kellega, mida?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele, nagu Harno A2 rääkimise 2. osas (ideekaart märksõnade ja piltidega: üks küsib, teine vastab, siis vahetus): õpetaja näitab kaarti (pildid: matk rabas, kino, kodu, pood; märksõnad KUS? KELLEGA? MIDA TEGID? MIDA EI TEINUD?) ja küsib; siis küsib õpilane õpetajalt kolm küsimust kaardi järgi ja õpetaja vastab lühidalt. 1. küsimus on tunni 76 külma ülesande („Proovi kohe: sinu eelmine nädalavahetus”) tõeline paralleel — sama olukord (kolleeg küsib esmaspäeval), samad kolm märget (lihtmineviku vormid: olin, käisin, tegin; eitus ei + nud; tegusõna teine koht aja järel), uus küsija. Võrdle oma märkmetega. 2. küsimus kontrollib kogemuse vormi (Jah, ma olen … käinud. / Ei, ma ei ole …). Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('080_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Hindamisjuhend: igal real 0, 1 või 2 punkti.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = ütleb, miks ei tulnud, mida tegi, ja küsib tunni kohta; 1 = kaks asja kolmest; 0 = üks või mitte ükski. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja kaaslasele on kõik selge; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = lihtminevik (käisin, olin, tegin), eitus ei + nud ja tegusõna teine koht peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = päeva ja tunni sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, pöördumine ja lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, küsimused: 2 = küsib kaardi järgi kolm arusaadavat küsimust (Kus sa …? Kellega sa …? Mida sa …?); 1 = üks-kaks küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, minevik: 2 = käisin, olin, tegin, ei teinud peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, kogemus: 2 = Jah, olen … käinud / Ei, ei ole … õigesti ja ütleb, millal; 1 = vorm on vale, aga vastus on arusaadav; 0 = ei vasta. | ',
        'Rääkimine, järjekord: 2 = räägib järjekorras (kõigepealt, siis, lõpuks); 1 = laused on, aga järjekord on segane; 0 = ainult üksikud sõnad. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('080_t_result', 'Minu tulemus: kontroll 16.', 'Kirjuta punktid, võrdle kontrolliga 15. Ükski osa ei tohi olla null.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 15 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 16), kuulamine → tunni 76 vestlus või tunni 77 häälsõnum uuesti ilma tekstita, kirjutamine → sama sõnum parandatult, rääkimine → uus salvestus „Minu nädalavahetus”. Varasemast (moodulid 13–15) on 4 küsimust 20-st (20 %): lugemine 1.4 ja 2.4, kuulamine 1.3 ja 2.3.'),
    ],
  }),
}, {
  'a2-076': 'PROJ L→S', 'a2-077': 'KIRJ L→W', 'a2-078': 'RÄÄK R→S', 'a2-079': 'LUGE R→W', 'a2-080': 'EKS',
});
