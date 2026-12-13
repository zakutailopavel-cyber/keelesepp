// A2 course (A1 → A2 roadmap), module 19 „A2 kirjutamine ja rääkimine” (a2-091…095), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–18:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; a 3-minute pronunciation corner
//     (data.pronunciation: 091 õ ja ä — õhtu, sõber / väga, pärast; 092 välted and k / g — kooki / koogi, leiba / leiva;
//     093 the rhythm of a sentence — a pause before sest / seepärast; 094 shadowing and stress — the opening and the end of
//     a talk; 091 and 093 are listen-and-write / choose corners, 092 and 094 choose-and-say); the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form
//     task, whose hints are the dictionary form, a question word or a step, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the radio talk, the call, the story and the three talks are in Avasta); every
//     Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 19”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 091 message (an invitation to a classmate, who answers: data.peerReply), 092 phone (an
//     order at a bakery; hidden information from the teacher: the cake is sold out and the van does not drive — G9),
//     093 narrative (my first day, for the course page), 094 presentation (two minutes about me by five keywords);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the input);
//   - real network: 091's invitation goes to a classmate, who answers; 094's home task is the media log („Minu eesti keele
//     võrgustik”: a real short video, https://www.keeleklikk.ee or https://jupiter.err.ee); 094's letter goes to the
//     classmate whose talk the learner heard;
//   - Harno A2 exam corners, one per lesson: 091 L2 (a radio talk about a yard party ≈ 2 min, true / false; the input),
//     092 R1 (everyday phrases in six short exchanges), 093 W2b (the main task: my own story — A2 writing part 2, the
//     second choice), 094 R1 (polite phrases at a course evening); the course had too few R1, L2 and W2 corners
//     (final-shape V6-corner). The R1 corners are ≈ 5 min, not 8: six gaps is the format and G8 caps a block at 10
//     points (finalShapeBaselineA2.json, a2-092 / a2-094 V12-corner-minutes). The control tags R1, R5, L3, L4, W2a, S1
//     (the formats module 18's control did not use, so the controls 18 + 19 together cover the whole A2 exam).
//   The grammar axis (the module's own, as before the rewrite): 091 millal? / mis ajaks? (laupäeval / neljapäevaks, õhtul /
//   õhtuks), Kas sa saad + da-vorm, Kahjuks ma ei saa, sest …; 092 the object in a question and a negation (Kas teil on
//   kooki? Kooki ei ole.) against one whole thing (Siis võtan ühe koogi), … on otsas, hoopis, Kui kaua see aega võtab?
//   (audit F-8: not „Kui kaua see võtab?”); 093 kõigepealt, siis, pärast seda, lõpuks with the verb second (Kõigepealt
//   sõitsin ma — audit F-29), sest / seepärast, lihtminevik; 094 the topic in the elative (Ma räägin oma tööst), the plan
//   of a talk (kõigepealt, teiseks, näiteks, kokkuvõtteks). No tingiv kõneviis (A2).
//   091 KUUL L→W  „Kutse ja vastus” — the module's COLD TASK („Proovi kohe: sinu kutse” without help, a birthday; its
//                 parallel is the control's writing: a housewarming); input = a radio talk on invitations (the L2 corner); the
//                 dictation (5 sentences) → main: an invitation to a classmate (30–40 words), the classmate answers.
//   092 PROB L→S  „Kook on otsas” — a call to a bakery (≈ 1.5 min); try first → rule → try again; the R1 corner; the
//                 two-shop pair card; main: the order by phone with hidden information.
//   093 LUGU R→W  „Minu esimene päev” — the story „Vale klass” (picture first: guess, then read); main: my own first day,
//                 40–60 words (the W2b corner).
//   094 AVAS R→S  „Kaks minutit minust” — three short talks (the input), the R1 corner, a picture description in pairs; main: a talk of 1.5–2 minutes by five
//                 keywords, questions after it; then a letter to the classmate without phrases and opening (G9); media log.
//   095 EKS       Control 19 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 16–18 (teacher note „Varasemast”); writing parallel to 091's cold task. Two new
//                 recordings (095_t_l3b, 095_t_l4b); the old 095_t_l1 … l4 files stay. The old 095 was a 3-sheet module
//                 exam of about 136 minutes in a 60-minute lesson (G1); METHODOLOGY_A2_V5.md §5 keeps the full mocks for
//                 097, 099, 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 091 (5 sentences). Texts are learning texts; the people,
// the bakery, the bus driver and the town talks are invented; a real page is named only by title and URL.
// The final-shape module (one storyline: Keelekooli õhtu, Jaan's café Pann closed, pagariäri Mesi, Natalja's wrong classroom)
// is kept below as OLD: every old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key.
// The audit points of module 19 (audit-a2/lang-F.md §1 1–24, §2 1–16 and 19–22, §3 3–7; the 136-minute exam; the 31 / 25
// raw points of 095; sina / teie mixed in the exam; the role cards of 095_t_s2 that did not form one dialogue) are gone from
// the sheets with the old blocks; the texts and keys of the hidden blocks are corrected where they are still wrong, so Harjuta
// never draws a wrong key. The old recordings are not changed. New recordings (TartuNLP Neurokõne): 091_d_radio, 092_d_callb,
// 095_t_l3b, 095_t_l4b. Pictures: art/visuals/a2-module-19.js — the wrong classroom of 093 (a2-093-avasta-1, hand-drawn SVG,
// placed at 093_d_storyb); 094's pair task uses the planning picture of a2-068 and the control the café picture of a2-028.

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-19', course: 'a2', title: 'A2 kirjutamine ja rääkimine', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// the picture of another lesson (art/visuals/a2-module-06.js, a2-module-14.js)
const withPicture = (block, lesson) => ({ ...block, data: { ...block.data, img: { src: `/textbook-art/a2/${lesson}/${lesson}-kasuta-1.webp` } } });
const withPictureOf = withPicture;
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

// ---------------------------------------------------------------- the final-shape module (one storyline): every block stays
// here with its id; the v6 lessons below take what they reuse and hide the rest (retire).
const OLD = {
  'a2-091': {
    title: 'Teade, sõnum ja kutse',
    canDo: 'Ma kuulan häälsõnumit ja kirjutan selle põhjal 40–70-sõnalise kutse või sõnumi: kes, mida, millal, kus ja miks.',
    discover: [
      B.review('091_d_review', [['Mis kuupäeval alustab Keelekoolis Sõna uus rühm?', 'a2-089'], ['Mida sa ütled, kui sõbra pakutud aeg sulle ei sobi?', 'a2-082'], 'Kellele sa täna sõnumi kirjutasid?']),
      B.text('091_d_goal', 'Moodul 19: sõnum, jutt ja kaks minutit juttu', 'Kolmapäev, 3. november. Keelekooli Sõna sügisrühmal on uus plaan: reedel, 19. novembril, on Keelekooli õhtu. Külla tulevad uued õppijad, sõbrad ja kolleegid ning igaüks räägib natuke endast ja eesti keelest. Selles moodulis kirjutad sina kutse, lahendad telefonis probleemi, kirjutad jutu ja räägid kaks minutit ilma paberita. Mooduli lõpus on kontroll: neli osa ja kindel aeg.'),
      tag(B.listening('091_d_ene', 'Ene jättis sõnumi.', 'Sofia ei saanud telefoni vastu võtta. Kuula Ene häälsõnumit kaks korda ja kirjuta lünka 1–2 sõna või number.', [
        'Ene: Tere, Sofia! Siin Ene Keelekoolist Sõna. Ma helistasin sulle, aga sa ei vastanud, nii et jätan sõnumi.',
        'Ene: Maret rääkis teile täna Keelekooli õhtust. Mul on nüüd täpne info. Õhtu on reedel, üheksateistkümnendal novembril, kohvikus Pann. See algab kell kuus ja lõpeb kell kaheksa.',
        'Ene: Pannis on ruumi neljakümnele inimesele. Seepärast võib iga õpilane kutsuda ainult kaks külalist. Pilet on tasuta, aga kes tahab, võib tuua väikese koogi või mahla.',
        'Ene: Mul on vaja teada, kes tuleb. Palun öelge mulle esmaspäevaks, kaheksandaks novembriks, mitu külalist teil on. Minu number on sama: viis-viis, kuus-kuus, üks-üks, kaks-kaks.',
        'Ene: Ja nüüd minu palve. Sofia, sa kirjutad eesti keeles väga hästi. Kas sa saad teha kutse, mille Maret kõigile saadab? Kutses peab olema kirjas, mis see on, millal ja kus see on ja kellele tuleb vastata.',
        'Ene: Kirjuta palun nelikümmend kuni seitsekümmend sõna, mitte rohkem. Inimesed ei loe pikka sõnumit. Saada see mulle neljapäeva õhtuks. Aitäh ja kohtumiseni!',
      ], ['Keelekooli õhtu on [19. novembril|üheksateistkümnendal novembril].', 'Õhtu on kohvikus [Pann|Pannis].', 'Õhtu lõpeb kell [kaheksa|8|20].', 'Iga õpilane võib kutsuda [kaks|2] külalist.', 'Pilet on [tasuta].', 'Enele tuleb vastata [esmaspäevaks|8. novembriks].', 'Sofia peab tegema [kutse].', 'Ene tahab kutset [neljapäeva õhtuks|neljapäevaks].']), { task: 'L04' }),
      B.vocab('091_d_vocab', 'Tunni sõnad.', ['kutse — приглашение', 'kutsuma — приглашать', 'külaline — гость', 'vastama — отвечать', 'teade — объявление', 'sõnum — сообщение', 'tasuta — бесплатно', 'kohtumiseni — до встречи', 'kahjuks — к сожалению', 'palve — просьба']),
      B.notice('091_d_notice', 'Märka: mis on heas sõnumis?', [
        '**Tervitus:** Tere, Anna! / Hei! / Head kursusekaaslased!',
        '**Mis ja miks?** Kahjuks ma ei saa tulla, **sest** mu poeg on haige.',
        '**Millal ja kus?** **reedel kell kuus**, **kohvikus Pann**',
        '**Mis ajaks?** Palun vasta **esmaspäevaks**. Saada see **neljapäeva õhtuks**.',
        '**Palve:** **Kas sa saad** mulle **helistada**? **Palun kirjuta** Enele.',
        '**Lõpp:** Aitäh! / Kohtumiseni! / Ootan vastust! + nimi',
      ], 'full'),
      B.table('091_d_rule', 'Millal? Mis ajaks?', 'Sofia paneb kutse jaoks ajasõnad tabelisse. Kirjuta iga sõna kaks vormi.', 'Sõna, Millal?, Mis ajaks?', [
        'reede | [reedel] | [reedeks]', 'esmaspäev | [esmaspäeval] | [esmaspäevaks]', 'kolmapäev | [kolmapäeval] | [kolmapäevaks]', 'laupäev | [laupäeval] | [laupäevaks]', 'pühapäev | [pühapäeval] | [pühapäevaks]', 'hommik | [hommikul] | [hommikuks]', 'õhtu | [õhtul] | [õhtuks]', 'november | [novembris] | [novembriks]',
      ], 'g_notice'),
      B.reading('091_d_thread', 'Kolm sõnumit Sofiale.', 'Sofia vaatab, kuidas teised kirjutavad. Mis on kutse, mis on palve? Vasta lühidalt.', 'Sofia telefon', [
        'A. Tere, Sofia! Mul on laupäeval, 6. novembril, sünnipäev. Pidu on minu juures ja algab kell kuus. Aadress on Tamme tee 21, korter 5. Uks on maja taga. Palun kirjuta reedeks, kas sa tuled. Markus',
        '',
        'B. Tere! Kahjuks ma ei saa teisipäeval ujulasse tulla. Bruno on haige ja ma pean temaga loomaarsti juurde minema. Kas sa saad ujulasse helistada? Meie tund on kell pool seitse. Järgmisel nädalal tulen kindlasti. Anna',
        '',
        'C. Tere, hea naaber! Ma sõidan homme nädalaks Tartusse. Kas sa saad vahepeal minu lilli kasta? Piisab, kui kastad neid kaks korda. Võti on naabri Antsu käes. Ta elab kolmandal korrusel, korter 9. Aitäh juba ette! Mari',
      ].join('\n'), [
        ['Miks Markus Sofia külla kutsub?', 'tal on sünnipäev|sünnipäeva pärast'], ['Kus on Markuse korteri uks?', 'maja taga'], ['Mis ajaks peab Sofia Markusele vastama?', 'reedeks'], ['Miks Anna ujulasse ei tule?', 'Bruno on haige|koer on haige'],
        ['Mida peab Sofia Anna jaoks tegema?', 'ujulasse helistama|helistama ujulasse'], ['Kui kauaks Mari ära sõidab?', 'nädalaks|üheks nädalaks'], ['Kelle käes on Mari võti?', 'Antsu käes|naabri Antsu käes|Antsul'], ['Milline sõnum on kutse: A, B või C?', 'A'],
      ]),
      B.wordorder('091_d_order', 'Pane kutse kokku.', 'Sofia sõnad läksid segamini. Kirjuta iga lause õiges järjekorras.', ['Kutsun sind Keelekooli õhtule.', 'See algab reedel kell kuus.', 'Õhtu on kohvikus Pann.', 'Kohtume kell kuus kohviku ees.', 'Võta kaasa oma hea tuju!', 'Palun vasta mulle esmaspäevaks.', 'Kas sa saad koogi tuua?', 'Pilet ei maksa midagi.'], 'half', 'g_vocab'),
      tag(B.examListen('091_d_clips', 'Kes mida ütles?', 'Sofia telefonis on kaheksa lühikest häälsõnumit. Kuula iga sõnumit kaks korda ja vali õige vastus.', 'choice', [
        'Tom: Tere, Sofia! Tom siin. Ma tulen koos naabri Sandraga ja toon kaks pudelit õunamahla.',
        'Lucía: Sofia, Lucía räägib. Minu õde sõidab neljateistkümnendal novembril Hispaaniasse tagasi, nii et ta ei saa tulla. Mina tulen üksi.',
        'Dmitri: Tere! Dmitri siin. Minu töö lõpeb reedel alles kell seitse, nii et ma jõuan umbes veerand kaheksaks.',
        'Olga: Tere, Olga räägib. Minu telefoninumber muutus. Uus number on viis-kuus, üks-null, kaks-kaks, seitse-kolm.',
        'Anna: Tere, Sofia! Anna siin. Reedel on Bruno minuga kaasas. Kas ta võib kohvikusse tulla? Palun helista mulle pärast kella nelja.',
        'Markus: Tere! Markus siin. Mul on reedel koosolek Tartus. Buss jõuab Tallinna kell viis kolmkümmend ja ma tulen otse bussijaamast.',
        'Maret: Tere, Sofia! Maret räägib. Kirjuta kutsesse ka see, et pilet ei maksa midagi. Kohvikus on nelikümmend kohta.',
        'Jaan: Tere, Sofia! Jaan kohvikust. Üks tükk kooki maksab õhtul kaks eurot viiskümmend senti, aga kohv on teile tasuta.',
      ], [
        ['Mida Tom toob?', 'õunamahla', 'kooki', 'kohvi'], ['Millal Lucía õde ära sõidab?', '14. novembril', '4. novembril', '19. novembril'], ['Mis ajaks Dmitri jõuab?', '19.15', '18.15', '19.45'], ['Olga uus number:', '5610 2273', '5601 2273', '5610 2237'],
        ['Millal peab Sofia Annale helistama?', 'pärast kella nelja', 'enne kella nelja', 'kell neli'], ['Mis kell Markuse buss jõuab?', '17.30', '15.30', '17.13'], ['Mitu kohta kohvikus on?', '40', '14', '24'], ['Kui palju tükk kooki maksab?', '2,50 eurot', '2,15 eurot', '5,20 eurot'],
      ], 'g_vocab'), { task: 'L10' }),
      teach(tag(B.speaking('091_d_survey', 'Küsitlus: sõnum või kõne?', 'Küsi kolmelt inimeselt samad küsimused. Kes kirjutab kõige rohkem?', ['Kellele sa kõige sagedamini sõnumeid kirjutad?', 'Kas sa pigem kirjutad või helistad? Miks?', 'Mis keeles sa sõnumeid kirjutad?', 'Millal sa viimati eesti keeles sõnumi saatsid?', 'Mis on sinu arvates hea sõnum?'], [60, 90], ['Ma kirjutan kõige sagedamini …', 'Ma pigem …, sest …', 'Viimati ma …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Tom, Olga, Lucía). Lõpus ütleb õpilane, kes kirjutab kõige rohkem.'),
    ],
    practice: [
      B.choice('091_p_form', 'Mis vorm sobib sõnumisse?', 'Õpilased kirjutavad Sofiale. Vali igasse sõnumisse õige vorm.', [
        ['Keelekooli õhtu on sel kuul ___ kell kuus.', 'reedel', 'reede', 'reedeks'], ['Palun vasta sellele kutsele ___.', 'esmaspäevaks', 'esmaspäev', 'esmaspäeva'], ['Mul on koosolek, nii et kahjuks ___ ma tulla.', 'ei saa', 'ei saan', 'ei saada'], ['Kas sa saad mulle täna õhtul ___?', 'helistada', 'helistama', 'helistad'],
        ['Tule reedel meile ___!', 'külla', 'külas', 'külast'], ['Kohtume kell viis kohviku ___.', 'ees', 'ette', 'eest'], ['Ma jään koju, ___ mul on palavik.', 'sest', 'et', 'aga'], ['Ootan homseks sinu ___!', 'vastust', 'vastus', 'vastuse'],
      ], 'full', 'g_notice'),
      B.transformation('091_p_polite', 'Ütle viisakamalt.', 'Sofia ei taha käskida. Kirjuta iga käsk küsimusena, algus on antud.', [
        ['Helista mulle täna õhtul!', 'Kas sa saad …?', 'Kas sa saad mulle täna õhtul helistada?'], ['Kasta minu lilli kaks korda!', 'Kas sa saad …?', 'Kas sa saad minu lilli kaks korda kasta?'], ['Ütle see ka treenerile!', 'Kas sa saad …?', 'Kas sa saad selle ka treenerile öelda?'], ['Vasta mulle reedeks!', 'Kas sa saad …?', 'Kas sa saad mulle reedeks vastata?'],
        ['Tule juba kell viis!', 'Kas sa saad …?', 'Kas sa saad juba kell viis tulla?'], ['Too poest leiba!', 'Kas sa saad …?', 'Kas sa saad poest leiba tuua?'], ['Võta minu pakk vastu!', 'Kas sa saad …?', 'Kas sa saad minu paki vastu võtta?'], ['Saada mulle aadress!', 'Kas sa saad …?', 'Kas sa saad mulle aadressi saata?'],
      ]),
      teach(tag(B.examListen('091_p_radio', 'Eksaminurk: raadio ja sõnumid.', 'Ülle räägib raadios Maretiga. Kuula saadet kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna on stuudios Maret, Keelekooli Sõna õpetaja. Maret, miks on sõnumi kirjutamine eesti keeles nii raske?',
        'Maret: Tere! Minu õpilased ütlevad, et sõnum on lühike ja lihtne. See ei ole tõsi. Sõnumis ei ole aega pikalt seletada, nii et iga sõna on tähtis.',
        'Ülle: Mida õpilased kõige sagedamini unustavad?',
        'Maret: Aega ja kohta. Eile sain ühe kutse: „Pidu on reedel, tule kindlasti!” Aga kirjas ei olnud, mis kell ja kus. Ma pidin helistama ja küsima.',
        'Ülle: Kas sõnumis võib teha vigu?',
        'Maret: Muidugi võib. Väike viga ei ole probleem, sõber saab ikka aru. Probleem on see, kui kuupäev on vale. Üks õpilane kirjutas kahekümnendal, aga mõtles kaheteistkümnendal. Külalised tulid valel päeval!',
        'Ülle: Kas sõbrale ja õpetajale kirjutatakse erinevalt?',
        'Maret: Jah. Sõbrale võib kirjutada „Hei!” ja „Tule!”. Õpetajale või ülemusele kirjutame „Tere!” ja „Palun tulge!”. See on viisakam.',
        'Ülle: Aga häälsõnumid? Kas need on lihtsamad?',
        'Maret: Paljudele on, sest rääkida on kiirem kui kirjutada. Aga öelge kõigepealt oma nimi ja rääkige aeglaselt, eriti siis, kui ütlete numbreid. Mina kuulan oma sõnumeid tihti bussis ja seal on lärm. Kui number on liiga kiire, pean ma uuesti helistama.',
        'Ülle: Mis on teie parim nõuanne?',
        'Maret: Enne saatmist loe oma sõnum veel üks kord läbi. Küsi endalt neli küsimust: mis, millal, kus ja kellele vastata. Kui kõik neli on olemas, vajuta „saada”. See võtab ainult ühe minuti.',
        'Ülle: Ja kui inimene ei vasta?',
        'Maret: Siis ärge kohe pahandage. Võib-olla on ta tööl või ta telefon on kotis. Oodake üks päev ja kirjutage siis uuesti. Või helistage, see on sageli kõige lihtsam. Ka minu õpilased ei vasta alati kohe, aga tundi nad ikka tulevad.',
        'Ülle: Aitäh, Maret! Head kirjutamist kõigile!',
      ], [
        ['Maret ütleb, et sõnumis on iga sõna tähtis.', true], ['Õpilased unustavad kõige sagedamini oma nime.', false], ['Maret sai eile kutse, kus ei olnud kellaaega.', true], ['Maret arvab, et väike viga on suur probleem.', false],
        ['Üks õpilane kirjutas vale kuupäeva ja külalised tulid valel päeval.', true], ['Ülemusele võib Mareti arvates kirjutada „Hei!”.', false], ['Maret kuulab oma häälsõnumeid tihti bussis.', true], ['Enne saatmist tuleb sõnumit Mareti arvates kaua parandada.', false],
      ]), { harno: 'L2' }),
        'Nagu Harno A2 kuulamise 2. osas: raadiovestlus, õige või vale, kaks kuulamist. Eksamil on 6 lauset. Õpilane teeb ise, ilma abita; aeg umbes 8 minutit. Üks punkt lause eest.'),
      teach(tag(B.reading('091_p_missing', 'Mis on puudu?', 'Neis sõnumites on midagi puudu. Mis? Vasta lühidalt.', 'Kolm lühikest sõnumit', [
        'Sõnum 1. Hei! Mul on väga hea uudis. Pidu on reedel, sest mu õde tuleb Tartust. Tule kindlasti! Toon ka suure koogi kaasa. Mu õde tahab sind näha. Olga',
        '',
        'Sõnum 2. Tere! Homme on meil koosolek, ruum 12, teisel korrusel. Palun tooge oma õpik ja pliiats kaasa. Koosolek kestab umbes üks tund. Kui te ei saa tulla, kirjutage mulle. Aune',
        '',
        'Sõnum 3. Tere! Kohtume kohviku ees kell kuus. Ma tahan sulle näidata oma uut autot. Pärast läheme koos sööma. Palun helista, kui sa ei saa tulla. Dmitri',
      ].join('\n'), [
        ['Mis on esimeses sõnumis puudu?', 'kell ja koht|aeg ja koht|kus ja mis kell'], ['Mida Olga kaasa toob?', 'kooki|koogi|suure koogi|suure kooki'], ['Mis on teises sõnumis puudu?', 'kellaaeg|mis kell|kell'], ['Mis ruumis on koosolek?', '12|ruumis 12'], ['Mida tuleb koosolekule kaasa võtta?', 'õpik|oma õpik|õpik ja pliiats|õpiku ja pliiatsi'],
        ['Mis on kolmandas sõnumis puudu?', 'päev|mis päeval|kuupäev'], ['Kus Dmitri kohtuda tahab?', 'kohviku ees'], ['Mida sa teed, kui sa ei saa tulla?', 'helistan|helistan Dmitrile'],
      ]), { task: 'R14' }), 'Üks-ühele: õpilane loeb ise ja ütleb iga sõnumi kohta, mis on puudu. Õpetaja küsib: mida sa saatjalt küsid?'),
      B.errorfix('091_p_fix', 'Paranda sõnumi viga.', 'Dmitri kirjutab kiiresti. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Pidu on sel nädalal laupäev kell kuus.', 'Pidu on sel nädalal laupäeval kell kuus.'], ['Kahjuks ma ei saan reedel tulla.', 'Kahjuks ma ei saa reedel tulla.'], ['Tule õhtul minu juures!', 'Tule õhtul minu juurde!'], ['Kas sa saad homme mulle helistama?', 'Kas sa saad homme mulle helistada?|Kas sa saad mulle homme helistada?'],
        ['Reedel ma pean kaua töötada.', 'Reedel ma pean kaua töötama.'], ['Ma ootan homseks sinu vastus.', 'Ma ootan homseks sinu vastust.'], ['Kohtume kell viis kohviku ette.', 'Kohtume kell viis kohviku ees.'], ['Palun kirjuta mulle neljapäev.', 'Palun kirjuta mulle neljapäeval.|Palun kirjuta mulle neljapäevaks.'],
      ], 'full', 'g_notice'),
      tag(B.writing('091_p_other', 'Sama asi teisele inimesele.', 'Sofia kutsus sõpra: „Hei! Reedel on pidu, tule!” Kutsu nüüd õpetajat teie-vormis.', [5, 6], ['tere', 'palun', 'tulge', 'reedel'], 2), { task: 'W12' }),
      teach(tag(B.speaking('091_p_voice', 'Jäta häälsõnum kaks korda.', 'Jäta sõbrale häälsõnum: sa ei saa reedel tulla. Siis ütle sama kiiremini.', ['Kes räägib?', 'Mis on sinu uudis ja miks?', 'Millal sa saad tulla?', 'Mida sõber peab tegema?'], [45, 60], ['Tere, siin …', 'Kahjuks ma ei saa …, sest …', 'Kas sa saad …?']), { task: 'S15', fluency: true }),
        'Üks-ühele: õpetaja kuulab kaks korda ja hoiab aega; teine kord on lühem. Ära paranda, kuula, kas nimi, põhjus ja palve on olemas.'),
    ],
    transfer: [
      B.text('091_t_sit', 'Kutse tuleb täna valmis', 'Neljapäev, 4. november. Täna õhtuks peab Sofia kutse Enele saatma. Telefonis on veel kolm sõnumit: kolleeg Anna, ülemus Liis Laan ja Maret. Kuula neid. Siis seleta õhtut uuele õppijale, kirjuta kutse ja sõnum oma ülemusele.'),
      tag(B.listening('091_t_answers', 'Kolm viimast sõnumit.', 'Mis nendest sõnumitest peab kutsesse minema? Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Anna: Tere, Sofia! Mul on sulle üks küsimus. Mina tulen, aga Bruno jääb nüüd koju. Kas külalised peavad midagi kaasa võtma? Palun kirjuta see kutsesse, teised küsivad ka.',
        'Liis: Tere, Sofia! Siin Liis Laan. Sa küsisid reede kohta. Üheksateistkümnendal novembril on meil kontoris koosolek kell neli. See lõpeb kell viis, nii et sa jõuad kohvikusse õigeks ajaks. Hea, et sa eesti keelt nii tõsiselt õpid!',
        'Maret: Tere, Sofia! Maret siin. Kirjuta kutsesse üks asi veel. Iga õpilane räägib õhtul kaks minutit eesti keelest. Külalised võivad küsimusi küsida. Ja Enele tuleb vastata esmaspäevaks, mitte hiljem, sest Jaan peab kooki tellima.',
      ], ['Bruno jääb [koju].', 'Anna tahab teada, kas külalised peavad midagi [kaasa võtma].', 'Liisi koosolek algab kell [neli|4|16].', 'Koosolek lõpeb kell [viis|5|17].', 'Õhtul räägib iga õpilane [kaks|2] minutit.', 'Külalised võivad küsida [küsimusi].', 'Enele tuleb vastata [esmaspäevaks].', 'Jaan peab tellima [kooki].']), { task: 'L06', level: 3 }),
      teach(tag(B.rolecards('091_t_explain', 'Seleta Nataljale.', 'A on Natalja, uus õppija. B on Sofia ja seletab õhtut oma sõnadega. Siis vahetage.', 'Oled Natalja. Sa alustad kursust alles esmaspäeval. Küsi: Mis õhtu see on? Millal ja kus? Kas pilet maksab midagi? Kas ma pean ka rääkima? Kellele ma vastan?', 'Oled Sofia. Seleta Nataljale Keelekooli õhtut: aeg, koht, hind, mida seal tehakse ja kellele vastata. Ära loe paberilt.', ['Mis õhtu see on?', 'Palun korda!', 'Kellele ma pean vastama?'], ['Õhtu on reedel …', 'See ei maksa midagi.', 'Sa pead … vastama.']), { task: 'S13' }),
        'Üks-ühele: õpetaja on Natalja ja palub mitu korda: „Palun korda!” Õpilane seletab oma sõnadega. Siis vahetage rollid.'),
      tag(B.examWriting('091_t_invite', 'Kutse Keelekooli õhtule.', 'Kirjuta kutse, mille Maret kõigile saadab. Kirjuta 40–70 sõna ja vasta kõigile neljale küsimusele.', 'kutse', {
        situation: 'Keelekooli õhtu: reede, 19. november, kell 18–20, kohvik Pann. Pilet on tasuta. Iga õpilane räägib kaks minutit eesti keelest. Vastata tuleb Enele (5566 1122).',
        points: ['Mis õhtu see on ja kes kutsub?', 'Millal ja kus see on?', 'Mis seal toimub ja kas see on tasuta?', 'Millal ja kellele tuleb vastata?'],
        words: [40, 70], opening: 'Head sõbrad!', closing: 'Kohtumiseni!',
      }), { level: 4, main: true }),
      B.examWriting('091_t_note', 'Sõnum Liisile.', 'Sofia peab sel reedel varem ära minema. Kirjuta ülemusele 30–50 sõna.', 'teade', {
        situation: 'Koosolek lõpeb kell viis, aga sa pead Pannis Jaani aitama juba kell pool kuus. Järgmisel esmaspäeval saad kauem tööl olla.',
        points: ['Mille eest sa ütled aitäh?', 'Mis kell sa pead ära minema ja miks?', 'Mida sa palud?', 'Millal sa kauem töötad?'],
        words: [30, 50], opening: 'Tere, Liis!', closing: 'Tervitades',
      }),
      tag(B.speaking('091_t_record', 'Salvesta: kutse häälsõnumina.', 'Salvesta kodus 45–60 sekundit: kutsu sõber oma peole või kodumaa õhtule.', ['Kes räägib ja kellele?', 'Mis üritus see on ja miks see on tore?', 'Millal ja kus see on?', 'Mida sõber peab vastama või kaasa võtma?'], [45, 60], ['Tere, siin …', 'Ma kutsun sind …', 'Palun vasta mulle …']), { task: 'S15' }),
      B.rubricW2('091_t_rubric'),
      B.selfcheck('091_t_self', ['Ma kuulan häälsõnumit ja panen faktid kirja.', 'Ma ütlen: reedel, reedeks, Kas sa saad helistada?', 'Ma seletan teisele, mis õhtu see on.', 'Ma kirjutan kutse: mis, millal, kus ja kellele vastata.'], 'Kutse on saadetud'),
    ],
  },

  'a2-092': {
    title: 'Dialoog ja olukord: kui midagi muutub',
    canDo: 'Ma saan kuuldust aru, mis muutus, ja helistan teenindusse: küsin, täpsustan, pakun teist lahendust ja lõpetan viisakalt.',
    discover: [
      B.review('092_d_review', [['Mis peab olema heas kutses?', 'a2-091'], ['Mille eest sa sõnumis aitäh ütled, kui sõber sind aitas?', 'a2-074'], 'Kuhu sa viimati telefoniga helistasid?']),
      B.text('092_d_problem', 'Probleem Pannis', 'Esmaspäev, 8. november. Kutsed on saadetud ja nimekirjas on juba 31 inimest. Enne tundi saab Sofia Jaanilt sõnumi: „Halb uudis! Pann on kaks nädalat kinni. Õhtu ei saa siin olla. Küsi Enelt suurt klassi. Helistan hiljem.” Proovi kohe ise helistada: ilma abita, nii hästi, kui oskad. Pärast kuula Jaani kõnet.'),
      teach(tag(B.phoneCards('092_d_first', 'Esimene proov: kõne Enele.', 'A on Sofia ja helistab, B on Ene. Proovige ilma abita. Mis oli raske? Pange see kirja.',
        'Pann on kinni, aga Keelekooli õhtu peab toimuma. Sofia helistab Enele ja küsib suurt klassi.',
        ['A (Sofia)', ['Ütle, kes sa oled ja mis juhtus.', 'Küsi, kas klass 305 on reedel vaba.', 'Küsi, mitu tooli seal on.', 'Küsi, kas seal võib süüa.', 'Ütle aitäh ja lõpeta viisakalt.']],
        ['B (Ene)', ['Küsi, mis kuupäeval ja mis kell klassi vaja on.', 'Ütle: klass on vaba kell 18–20.', 'Ütle: toole on 30, teised toome teisest klassist.', 'Ütle: süüa võib, aga pärast tuleb koristada.']], [120, 180]), { level: 3 }),
        'Esimene proov on enne reegleid: ära paranda. Õpetaja on Ene ja räägib tavalises tempos. Pärast küsi: mida sa tahtsid öelda, aga ei osanud? Kirjuta need asjad tahvlile, sama kõne tuleb Kasuta lehel uuesti.'),
      tag(B.listening('092_d_jaan', 'Jaan helistab.', 'Mis Pannis juhtus? Kuula kõnet kaks korda ja kirjuta lünka 1–2 sõna või number.', [
        'Jaan: Tere, Sofia! Siin Jaan. Kas sa said minu sõnumi? Mul on väga halb uudis.',
        'Sofia: Tere, Jaan! Mis juhtus?',
        'Jaan: Eile öösel läks köögis veetoru katki. Kogu põrand on märg ja Pann on kinni.',
        'Sofia: Oi ei! Kui kaua kohvik kinni on?',
        'Jaan: Töömees ütles, et kaks nädalat. Me avame alles kahekümne teisel novembril.',
        'Sofia: Aga meie õhtu on üheksateistkümnendal!',
        'Jaan: Just. Kahjuks ei saa õhtu siin olla. Mul on väga kahju.',
        'Sofia: Kas sa saad ikka koogid teha?',
        'Jaan: Ei saa, köök ei tööta. Helista pagariärisse Mesi, seal töötab Piret. Nad toovad koogid ka kohale.',
        'Sofia: Ja kus me siis oleme?',
        'Jaan: Küsi Enelt. Koolis on kolmandal korrusel suur klass, number kolmsada viis. Sinna mahub nelikümmend inimest.',
        'Sofia: Hea mõte. Ma helistan kohe Enele. Aga külalistel on vana kutse!',
        'Jaan: Jah, sa pead uue sõnumi saatma. Aga mina tulen ikka ja toon oma kohvimasina kaasa.',
        'Sofia: Aitäh, Jaan! Jõudu sulle!',
      ], ['Köögis läks katki [veetoru|toru].', 'Pann on kinni [kaks|2] nädalat.', 'Kohvik avatakse [22. novembril|kahekümne teisel novembril].', 'Koogid tuleb tellida [pagariärist|pagariärist Mesi|Mesist].', 'Pagariäris töötab [Piret].', 'Suure klassi number on [305|kolmsada viis].', 'Külalised vajavad uut [sõnumit|kutset].', 'Jaan toob kaasa [kohvimasina].']), { task: 'L07' }),
      tag(B.vocab('092_d_vocab', 'Tunni sõnad.', ['pagariäri — пекарня', 'tellima — заказывать', 'hind — цена', 'otsas — закончился', 'hoopis — вместо этого', 'kohale tooma — доставлять', 'muutuma — меняться', 'kinni — закрыто', 'aadress — адрес', 'arve — счёт']), { topic: ['pagariäri', 'hoopis'] }),
      B.notice('092_d_notice', 'Märka: kui midagi muutub', [
        'Küsi: **Kas teil on** kringlit? **Mul on vaja** kolm kooki.',
        'Hind ja aeg: **Kui palju** see **maksab**? **Kui kaua** see **aega võtab**?',
        'Muutus: Kringel **on otsas**. Pann **on kinni**. Õhtu **jääb ära**.',
        'Teine lahendus: **Siis võtan hoopis** koogi. **Aga kas** neljapäev **sobib**?',
        'Täpsusta: **Kas ma sain õigesti aru**: reedel kell neli?',
        'Lõpeta: **Aitäh abi eest!** **Head päeva!**',
        'Uued sõnad: tellimus — заказ · kinnitama — подтверждать',
      ], 'full'),
      tag(B.reading('092_d_prices', 'Pagariäri Mesi hinnakiri.', 'Sofia leidis internetist hinnakirja. Leia sealt õige hind ja aeg. Vasta lühidalt.', 'Pagariäri Mesi',
        'Avatud: E–R kell 8–18, L kell 9–15. Pühapäeval on pagariäri kinni.\n\nKringel (1 kg): 16 eurot. Õunakook (12 tükki): 18 eurot. Kohupiimakook (12 tükki): 20 eurot. Šokolaadikook (12 tükki): 24 eurot. Saiake: 1,50 eurot. Lihapirukas: 2 eurot. Kapsapirukas: 1,80 eurot.\n\nTellimused: kook tuleb tellida vähemalt kaks päeva ette, kringel üks päev ette. Kui tellimus on suurem kui 50 eurot, toome selle kohale tasuta. Väiksema tellimuse kohaletoomine maksab 5 eurot. Taimetoitlastele on meil kapsapirukas ja õunakook. Maksta saab sularahas, kaardiga või arvega. Tellimust saab muuta hiljemalt üks päev enne. Telefon 610 2030, Piret.',
        [['Mis päeval on pagariäri kinni?', 'pühapäeval'], ['Kui palju maksab õunakook?', '18 eurot|kaheksateist eurot'], ['Mitu tükki on ühes koogis?', '12|kaksteist'], ['Kui palju maksab kapsapirukas?', '1,80 eurot|üks euro kaheksakümmend'], ['Mitu päeva ette tuleb kook tellida?', 'kaks päeva|2 päeva|kaks'], ['Mis tellimus tuuakse tasuta?', 'üle 50 euro|suurem kui 50 eurot'], ['Mida saab süüa taimetoitlane?', 'kapsapirukat ja õunakooki|kapsapirukas ja õunakook'], ['Kellele tuleb helistada?', 'Piretile']]), { task: 'R08' }),
      B.gaps('092_d_words', 'Mis sõna on puudu?', 'Sofia teeb enne kõnet märkmeid. Kirjuta igasse lausesse sobiv sõna.', ['Kohv [on] täna kahjuks otsas.', 'Pann on kaks nädalat [kinni].', 'Mul on reedeks [vaja] kolm kooki.', 'Kui [kaua] see tellimus aega võtab?', 'Õunakook on otsas, nii et võtan [hoopis] kringli.', 'Kas ma sain õigesti [aru]: kell neli?', 'Kas pagariäri toob koogid ka [kohale]?', 'Aitäh [abi] eest ja head päeva!'], ['on', 'kinni', 'vaja', 'kaua', 'hoopis', 'aru', 'kohale', 'abi', 'lahti']),
      B.categorize('092_d_sort', 'Kes seda ütleb?', 'Sofia ja Piret räägivad telefonis. Pane iga lause õigesse rühma.', [
        ['klient', ['Mul on vaja kolm kooki.', 'Kui palju see kokku maksab?', 'Kas te toote selle kohale?', 'Siis võtan hoopis kringli.', 'Kas ma saan arvega maksta?', 'Palun kella neljaks.', 'Ei, aitäh, see on kõik.']],
        ['teenindaja', ['Kuidas ma saan teid aidata?', 'Kahjuks on see kook otsas.', 'Mis kuupäevaks te seda vajate?', 'Palun öelge oma nimi.', 'Ma saadan teile arve.', 'Kas soovite veel midagi?', 'Mitu tükki teil vaja on?']],
        ['mõlemad', ['Aitäh, head päeva!', 'Kas ma sain õigesti aru?']],
      ], 'full', 'g_vocab'),
      teach(tag(B.speaking('092_d_service', 'Hea ja halb teenindus.', 'Räägi kolmele inimesele, kus sind viimati hästi või halvasti teenindati. Räägi iga kord kiiremini.', ['Kus see oli?', 'Mida sa tahtsid?', 'Mida teenindaja ütles?', 'Kuidas see lõppes?', 'Mis on sinu jaoks hea teenindus?'], [60, 90], ['Ma olin …', 'Ma tahtsin …', 'Minu arvates oli see …, sest …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda, iga kord natuke kiiremini; õpetaja küsib ainult: „Miks?”'),
    ],
    practice: [
      B.wordforms('092_p_forms', 'Kas teil on kooki? Siis võtan koogi.', 'Küsimuses on osastav, otsuses terve asi. Kirjuta sõna lause jaoks õiges vormis.', [
        ['kook', 'Kas teil on …?', 'kooki'], ['kook', 'Siis võtan …', 'koogi'], ['kringel', 'Kas teil on …?', 'kringlit'], ['kringel', 'Siis võtan …', 'kringli'], ['pirukas', 'Kas teil on …?', 'pirukat'], ['pirukas', 'Siis võtan …', 'piruka'], ['saiake', 'Kas teil on …?', 'saiakest'], ['saiake', 'Siis võtan …', 'saiakese'],
      ], 'half', 'g_notice'),
      teach(tag(B.cloze('092_p_r1', 'Eksaminurk: üks päev telefonis.', 'Need on Sofia päeva väikesed vestlused. Loe ja vali igasse lünka sobiv lause.', 'Sofia ja Keelekooli õhtu', [
        'Piret: Tere! Pagariäri Mesi, Piret kuulab. Kuidas ma saan teid aidata? Meil on täna väga palju tellimusi.',
        'Sofia: {*Tere! Mul on vaja kolm kooki.|Head aega! Mul on vaja kolm kooki.|Palju õnne! Mul on vaja kolm kooki.} Meil on järgmisel reedel koolis õhtu ja külalisi tuleb palju.',
        '',
        'Piret: Vabandust, ma ei kuulnud. Siin on väga suur lärm. Ahi töötab ja telefon heliseb kogu aeg.',
        'Sofia: {*Pole viga, ma ütlen veel kord.|Head isu, ma ütlen veel kord.|Terviseks, ma ütlen veel kord.} Õunakook, kohupiimakook ja šokolaadikook, palun. Kas see on võimalik?',
        '',
        'Ene: Sofia, klass 305 on reedel vaba. Ma panin selle sinu nimele ja toolid toome teisest klassist.',
        'Sofia: {*Suur aitäh, Ene! See on väga hea uudis.|Head teed, Ene! See on väga hea uudis.|Vabandust, Ene! See on väga hea uudis.} Ma saadan kõigile kohe uue sõnumi.',
        '',
        'Liis: Sofia, sa näed väsinud välja. Kas sul on kodus mingi mure? Sa oled terve päeva telefonis.',
        'Sofia: {*Ei ole hullu, aitäh küsimast!|Ei ole hullu, jõudu tööle!|Ei ole hullu, head ööd!} Meie kohvik läks kinni ja ma otsin õhtule uut kohta.',
        '',
        'Anna: Ma kuulsin, et sa said lõpuks koha ja koogid! Kõik on nüüd olemas ja külalised teavad ka.',
        'Sofia: {*Jah, õnneks läks kõik hästi!|Jah, kahjuks läks kõik hästi!|Jah, head aega, kõik läks hästi!} Nüüd pean ainult oma kõne selgeks õppima.',
        '',
        'Jaan: Kas sa tahad kohvi? Mina tegin just. See on minu kodune kohvimasin, Pannis ma praegu kohvi ei tee.',
        'Sofia: {*Jah, palun, väga hea meelega!|Jah, palun, pole tänu väärt!|Jah, palun, tere tulemast!} Mul on täna väga pikk päev olnud ja õhtul on veel tund.',
        '',
        'Maret: Sofia, sa lahendasid kõik probleemid üksi. Kuidas sa kõigega nii kiiresti valmis said?',
        'Sofia: {*Aitäh, see oli meeskonnatöö!|Palun, see oli meeskonnatöö!|Vabandust, see oli meeskonnatöö!} Ene andis klassi, Jaan andis nõu ja Tom saatis sõnumi kõigile külalistele.',
        '',
        'Tom: Ma pean juba minema, mu buss väljub kümne minuti pärast. Kas me näeme kolmapäeval tunnis?',
        'Sofia: {*Jah, kohtumiseni kolmapäeval!|Jah, tere hommikust kolmapäeval!|Jah, palju õnne kolmapäeval!} Võta palun oma õpik kaasa, minu oma on Pannis ja seal on kõik märg.',
      ], 'g_vocab'), { task: 'R12', harno: 'R1' }),
        'Nagu Harno A2 lugemise 1. osas: igapäevased väljendid ja viisakus, kolm valikut. Eksamil on 6 küsimust. Õpilane teeb ise, aeg umbes 8 minutit. Küsi pärast: kus ja kellele nii öeldakse?'),
      tag(B.listening('092_p_piret', 'Sofia helistab pagariärisse.', 'Sofia tellib koogid. Kuula kaks korda ja vasta igale küsimusele 1–2 sõnaga.', [
        'Piret: Pagariäri Mesi, tere!',
        'Sofia: Tere! Siin Sofia Keelekoolist Sõna. Mul on vaja kolm kooki järgmiseks reedeks, üheksateistkümnendaks novembriks. Kas teil on õunakooki?',
        'Piret: Õunakook on sel nädalal kahjuks otsas, õunu ei ole. Kas kohupiimakook sobib?',
        'Sofia: Jah, siis võtan hoopis kaks kohupiimakooki ja ühe šokolaadikoogi. Kui palju see kokku maksab?',
        'Piret: Kaks korda kakskümmend ja kakskümmend neli, see on kuuskümmend neli eurot.',
        'Sofia: Kas te toote need kohale?',
        'Piret: Jah, üle viiekümne euro toome tasuta. Mis kell ja kuhu?',
        'Sofia: Pärnu maantee kümme, kolmandale korrusele. Kella viieks, palun.',
        'Piret: Meie auto saab tulla kell pool viis. Kas see sobib?',
        'Sofia: Sobib küll. Kas ma saan arvega maksta?',
        'Piret: Jah, ma saadan arve teie koolile. Palun kinnitage tellimus e-kirjaga kolmapäevaks.',
        'Sofia: Kas ma sain õigesti aru: pool viis, kolm kooki, ja ma kirjutan kolmapäevaks?',
        'Piret: Täpselt nii. Aitäh ja head päeva!',
      ], ['Mis kook on otsas? [Õunakook|õunakook]', 'Mitu kohupiimakooki võtab Sofia? [kaks|2]', 'Kui palju koogid kokku maksavad? [64 eurot|kuuskümmend neli eurot|64]', 'Kas kohaletoomine maksab midagi? [ei|ei maksa]', 'Mis korrusele koogid tuuakse? [kolmandale|kolmas]', 'Mis kell auto tuleb? [pool viis|16.30]', 'Kellele arve saadetakse? [koolile|kooli]', 'Mis päevaks tuleb tellimus kinnitada? [kolmapäevaks]']), { task: 'L03' }),
      tag(B.examWriting('092_p_order', 'Tellimuse vorm.', 'Pireti arvutis on vorm. Täida see Sofia kõne järgi lühidalt.', 'kusimustik', {
        situation: 'Piret paneb Sofia tellimuse kirja. Kõik faktid peavad olema täpsed.',
        questions: ['Kliendi nimi ja kool', 'Mis koogid?', 'Mitu tükki?', 'Kuupäev', 'Kellaaeg', 'Aadress ja korrus', 'Hind kokku', 'Kuidas klient maksab?'],
        words: [15, 40],
      }), { task: 'W07', level: 3 }),
      B.errorfix('092_p_fix', 'Paranda Tomi laused.', 'Tom kirjutas üles, mida ta ütles. Igas lauses on üks viga. Paranda see.', [
        ['Kas teil on täna värske kringlit?', 'Kas teil on täna värsket kringlit?'], ['Mina vajan kolm koogid reedeks.', 'Mul on reedeks vaja kolme kooki.|Mul on reedeks vaja kolm kooki.'], ['Kui palju maksab see koogid kokku?', 'Kui palju need koogid kokku maksavad?|Kui palju see kook maksab?'], ['Kringel on juba otsa.', 'Kringel on juba otsas.'],
        ['Siis ma võtan hoopis õunakooki terve.', 'Siis ma võtan hoopis terve õunakoogi.'], ['Palun tooge see minu kool.', 'Palun tooge see minu kooli.'], ['Kuidas kaua see tellimus võtab?', 'Kui kaua see tellimus aega võtab?'], ['Ma tahan maksta arve abil homme.', 'Ma tahan homme arvega maksta.|Ma tahan maksta homme arvega.'],
      ], 'full', 'g_notice'),
      teach(tag(B.rolecards('092_p_cards', 'Küsi ja vasta: kaks kohta.', 'Teil on eri kaardid. A küsib pagariäri kohta, B kohviku kohta. Kirjutage vastused üles.', 'Küsi B käest pagariäri kohta: Kus? Lahtiolekuaeg? Mida müüakse? Hind? Kas toovad kohale? Sinu kaart B jaoks: kohvik Kuu, Tamme tee 4, iga päev kell 9–21, kohv 2,50 eurot, supp 5 eurot, laud tuleb ette tellida.', 'Küsi A käest kohviku kohta: Kus? Lahtiolekuaeg? Hinnad? Kas lauda peab tellima? Sinu kaart A jaoks: pagariäri Mesi, Pikk tänav 7, E–L, kringel 16 eurot, kook 18–24 eurot, üle 50 euro toome tasuta.', ['Kus see on?', 'Mis kell see avatakse?', 'Kui palju … maksab?', 'Kas ma pean …?'], ['See on …', 'See on avatud …', 'See maksab …', 'Jah, … / Ei, …']), { task: 'S05' }),
        'Infolünk: õpetaja on partner ja hoiab oma kaarti peidus. Õpilane küsib kõik märksõnad ja kirjutab vastused üles. Siis vahetage. Hinda, kas küsimused on täislaused.'),
      teach(tag(B.speaking('092_p_again', 'Sama kõne teisega.', 'Tee Pireti kõne uuesti: üks kord partneriga, siis teisega ja lühema ajaga.', ['Mida sul on vaja ja mis kuupäevaks?', 'Mis siis, kui see kook on otsas?', 'Kui palju see maksab ja kuidas sa maksad?', 'Kuidas sa lõpetad?'], [60, 90], ['Mul on vaja …', 'Siis võtan hoopis …', 'Kas ma sain õigesti aru: …?']), { task: 'S04', fluency: true }),
        'Üks-ühele: õpetaja on Piret, esimene kord 3 minutit, teine kord 2 minutit. Ära paranda; kuula, kas õpilane kordab lõpus faktid üle.'),
    ],
    transfer: [
      B.text('092_t_sit', 'Teine proov', 'Reede, 12. november. Pagariäri Mesi auto läks katki ja Piret ei saa reedel kooke tuua. Sofia tahab nüüd ka küsida, kas teine koht on parem. Kõigepealt loe, mis firmad veel on. Siis valige koos ja helista: see on sama kõne nagu esmaspäeval, aga nüüd sa juba oskad.'),
      tag(B.profiles('092_t_places', 'Neli võimalust.', 'Loe, mida iga firma pakub. Täida laused: mis sobib Keelekooli õhtule?', [
        ['Pagariäri Mesi', ['auto on katki', 'koogid saab kätte Pikal tänaval', 'reedel avatud kella kuueni', 'kolm kooki maksab 64 eurot'], ['Mesi ei saa kooke [kohale] tuua.', 'Tom saab koogid [ise] ära tuua.']],
        ['Lepa Kohvik', ['toob ainult Mustamäele', 'kook 15 eurot, väike', 'reedeks rohkem tellimusi vastu ei võeta'], ['Lepa Kohvik on odav, aga reedeks ei võta see [tellimusi] vastu.', 'Koogid on seal [väikesed|väike].']],
        ['Kodupood', ['müüb valmis kooke', 'kook 12 eurot, ainult 8 tükki', 'kohaletoomine 7 eurot', 'tellida ei pea'], ['Kodupoe kook on [odav], aga seal on ainult 8 tükki.', 'Kohaletoomine maksab [seitse|7] eurot.']],
        ['Viktori sõber Arno', ['teeb kodus väga head kringlit', 'kringel 14 eurot', 'toob ise autoga', 'peab teadma kolmapäevaks'], ['Arno kringel maksab [neliteist|14] eurot.', 'Arno peab teadma [kolmapäevaks].']],
      ], '2'), { level: 3 }),
      teach(B.ideaCard('092_t_choose', 'Mille me valime?', 'Külalisi on 40, raha 70 eurot. Leppige kokku, kust koogid tulevad.', 'Pann on kinni, Mesi auto on katki, õhtu on reedel kell kuus.', ['Mesi ja Tom autoga', 'Lepa Kohvik', 'Kodupood', 'Arno kringel', 'kaks kohta korraga', 'külalised toovad ise'], 'Mis on teie otsus ja kes kellele helistab?', [90, 120]),
        'Üks-ühele: õpetaja on Tom ja tahab meelega odavat kooki. Õpilane põhjendab oma valikut ja lepib kokku. Lõpus ütleb ta otsuse kahe lausega.'),
      teach(tag(B.rolecards('092_t_call', 'Teine proov: kõne Piretile.', 'A on Sofia, B on Piret. Lahendage probleem telefonis. Siis vahetage.', 'Oled Sofia. Täna on reede ja õhtu on järgmisel reedel. Piret ütles, et auto on katki. Sul on vaja kolme kooki. Küsi: Mis siis saab? Kas te saate kella viieks kuskilt teise auto leida? Kas hind jääb samaks? Kui ei saa, paku oma lahendust. Korda lõpus kõik faktid üle.', 'Oled Piret. Auto on katki ja remont võtab kaks nädalat. Paku: koogid saab kätte Pikalt tänavalt reedel kella kuueni. Õunakook on nüüd jälle olemas. Kui Sofia on pahane, paku üks kringel tasuta. Küsi, kes koogid ära toob.', ['Mis siis saab?', 'Kas te saate …?', 'Siis võtan hoopis …', 'Kas ma sain õigesti aru: …?'], ['Mul on väga kahju.', 'Kahjuks …', 'Aga kas … sobib?', 'Aitäh abi eest!']), { task: 'S10', level: 4, main: true }),
        'Üks-ühele: õpetaja on Piret. Õpilane helistab ja räägib vähemalt 3 minutit. Võrdle esmaspäevase kõnega: kas nüüd on küsimused, teine lahendus ja kordamine olemas? Siis vahetage rollid.'),
      B.examWriting('092_t_confirm', 'Tellimuse kinnitus.', 'Kirjuta Piretile lühike kiri. Kinnita, milles te kokku leppisite (40–60 sõna).', 'vastus', {
        situation: 'Te leppisite telefonis kokku. Piret palus kõik faktid e-kirjaga üle kinnitada.',
        points: ['Mida sa tellid?', 'Mis päeval ja mis kell?', 'Kes koogid ära toob?', 'Kuidas sa maksad?'],
        words: [40, 60], opening: 'Tere, Piret!', closing: 'Tervitades',
      }),
      withPicture(tag(B.speaking('092_t_record', 'Salvesta: pilt kohvikust.', 'Vaata pilti. Salvesta kodus 45–60 sekundit: kes on pildil ja mis juhtub.', ['Kes on pildil ja kus nad on?', 'Mida Anna tellib?', 'Mida Jaan ütleb, kui see on otsas?', 'Mida Anna siis teeb?'], [45, 60], ['Pildil on …', 'Anna vaatab …', 'Kui … on otsas, siis …']), { task: 'S06' }), 'a2-028'),
      B.rubricSpeaking('092_t_rubric'),
      B.selfcheck('092_t_self', ['Ma saan kõnest aru, mis muutus.', 'Ma ütlen: Kas teil on kooki? Siis võtan hoopis koogi.', 'Ma täpsustan: Kas ma sain õigesti aru?', 'Ma lahendan telefonis probleemi ja lõpetan viisakalt.'], 'Probleem on lahendatud'),
    ],
  },

  'a2-093': {
    title: 'Lihtne kirjeldus ja lugu',
    canDo: 'Ma loen lugu ja kirjutan plaani järgi 60–80-sõnalise jutu või kirjelduse, kus on vähemalt kuus seos- või ajasõna.',
    discover: [
      B.review('093_d_review', [['Mida sa ütled, kui kook on poes otsas?', 'a2-092'], ['Mis juhtus Sofia sinise kaustaga?', 'a2-077'], 'Kuidas sinu esimene eesti keele tund läks?']),
      B.text('093_d_hook', 'Natalja lugu', 'Kolmapäev, 10. november. Keelekooli õhtuks teeb Ene väikese lehe: uued õppijad kirjutavad oma esimesest tunnist. Natalja Orlova saatis oma loo esimesena. Ene luges seda ja naeris kaua. Mis Nataljaga juhtus? Vaata pealkirja ja arva, enne kui loed.'),
      teach(tag(B.reading('093_d_story', 'Natalja lugu keelekooli lehes.', 'Enne lugemist arva: miks oli esimene tund nii raske? Siis loe ja vasta.', 'Minu esimene tund',
        'Tere! Minu nimi on Natalja Orlova. Ma olen pärit Narvast. Tallinnas elan ma alates augustist ja töötan poes.\n\nEsmaspäeval, 8. novembril, oli minu esimene eesti keele tund. Ma olin väga närvis. Kodus vaatasin ma kaks korda oma kaarti: kolmas korrus, klass 305. Kõigepealt sõitsin ma bussiga Vabaduse väljakule. Siis kõndisin ma kooli ja läksin trepist üles. Klassi uks oli lahti. Seal istus seitse inimest. Õpetaja naeratas ja ütles midagi. Ma ei saanud aru, aga istusin kiiresti viimase laua taha.\n\nTund algas. Õpetaja rääkis väga kiiresti ja ma ei saanud ühestki sõnast aru. Kõik teised kirjutasid ja naersid. Ma mõtlesin: „Eesti keel on võimatu! Miks ma tulin?” Pärast seda küsis õpetaja minult midagi. Ma ütlesin, et ma ei saa aru. Ta vaatas mind üllatunult ja küsis: „Sprechen Sie Deutsch?” Nüüd sain ma aru. See oli saksa keele tund! Kõik naersid, ka mina. Minu kaart oli vana, sest meie klass oli muutunud. Meie rühm oli teisel korrusel, klassis 212.\n\nLõpuks jõudsin ma õigesse klassi. Õpetaja Aune ütles: „Tere tulemast!” Olga hoidis mulle kohta. Aga kui ma koju jõudsin ja koti avasin, ehmatasin. Minu vihikut ei olnud. Kotis oli hoopis võõras saksa keele õpik ja selle sees oli väike kiri.',
        [['Kust on Natalja pärit?', 'Narvast'], ['Miks ta enne tundi närvis oli?', 'see oli esimene tund|esimese tunni pärast'], ['Mis klassi ta läks?', '305|klassi 305'], ['Kuhu ta klassis istus?', 'viimase laua taha'], ['Mida Natalja õpetajale ütles?', 'et ta ei saa aru|ma ei saa aru'], ['Mis tund seal tegelikult oli?', 'saksa keele tund|saksa keel'], ['Miks läks Natalja valesse klassi?', 'tema kaart oli vana|kaart oli vana|klass oli muutunud'], ['Mis oli õpiku sees?', 'väike kiri|kiri']]), { task: 'R13' }), 'Üks-ühele: õpilane ütleb kõigepealt oma arvamuse, siis loeb ise. Õpetaja küsib lõpus: mida sa arvasid ja mis oli tegelikult?'),
      tag(B.vocab('093_d_vocab', 'Tunni sõnad.', ['närvis — нервничает', 'trepp — лестница', 'naerma — смеяться', 'võõras — чужой', 'kaart — карточка', 'kõigepealt — сначала', 'pärast seda — после этого', 'lõpuks — наконец', 'viga — ошибка', 'tavaliselt — обычно']), { topic: ['närvis'] }),
      B.notice('093_d_notice', 'Märka: sõnad, mis seovad lauseid', [
        'Järjekord: **kõigepealt** → **siis** → **pärast seda** → **lõpuks**',
        'Põhjus: Ma läksin valesse klassi, **sest** mu kaart oli vana.',
        'Tulemus: Mu kaart oli vana, **seepärast** läksin ma valesse klassi.',
        'Vastand: Ma ei saanud aru, **aga** istusin maha.',
        'Sõnajärg: **Kõigepealt sõitsin ma** bussiga. **Lõpuks jõudsin ma** klassi.',
        'Plaan: **algus** (kes, kus) · **kaks asja** (mis juhtus) · **lõpp** (kuidas läks)',
        'Uued sõnad: seepärast — поэтому · võimatu — невозможно · üllatunult — удивлённо · ehmatama — испугаться',
      ], 'full'),
      teach(tag(B.reading('093_d_fast', 'Olga kiri õele.', 'Loe Olga kirja kahe minutiga. Ära jää võõra sõna juurde pidama. Vasta 1–2 sõnaga.', 'Tere, Irina!',
        'Tere, Irina! Meie rühmas on uus õpilane, minu sõbranna Natalja. Ta tuli esmaspäeval, aga alguses teda ei olnud. Ma hoidsin talle kohta ja vaatasin kogu aeg ust. Kakskümmend minutit hiljem tuli ta sisse, väga punase näoga. Ta oli olnud saksa keele tunnis! Tavaliselt on Aune väga rahulik, aga ka tema naeris. Pärast tundi läksime koos bussi peale. Natalja rääkis kogu tee oma tööst poes. Seal on palju eesti kliente, seepärast ta õpibki. Täna hommikul kirjutas ta mulle, et tal on uus mure. Mis see on, seda ma veel ei tea. Kirjutan sulle, kui midagi kuulen. Kallistan! Olga',
        [['Kes Natalja on Olgale?', 'sõbranna'], ['Mis päeval Natalja tuli?', 'esmaspäeval'], ['Mida Olga talle hoidis?', 'kohta'], ['Mitu minutit hiljem ta tuli?', 'kakskümmend|20'], ['Kes naeris, kuigi ta on tavaliselt rahulik?', 'Aune'], ['Kuhu nad pärast tundi läksid?', 'bussi peale|bussi'], ['Kus Natalja töötab?', 'poes'], ['Mis Nataljal täna hommikul oli?', 'uus mure|mure']]), { task: 'R15', fluency: true }), 'Üks-ühele: õpetaja hoiab aega: kaks minutit lugemiseks, siis küsimused ilma tekstita.'),
      tag(B.bankText('093_d_bank', 'Natalja sõnum emale.', 'Natalja kirjutab emale. Vali igasse lünka sobiv sõna. Kaks sõna jääb üle.', 'Tere, ema!', [
        'Tere, ema! Eile oli minu esimene tund. [[Kõigepealt]] läksin ma valesse klassi, [[sest]] minu kaart oli vana. Seal oli saksa keele tund, [[seepärast]] ma ei saanud millestki aru. Ma istusin seal kakskümmend minutit, [[aga]] keegi ei öelnud midagi.',
        '',
        '[[Pärast seda]] läksin ma teisele korrusele. [[Lõpuks]] leidsin ma õige klassi ja Olga. [[Tavaliselt]] ma nii ei eksi, aga nüüd on mul hea lugu. Kolmapäeval lähen ma [[jälle]] tundi. Kallistan! Natalja',
      ], ['kunagi', 'kas'], 'g_notice'), { task: 'R04' }),
      tag(B.examListen('093_d_voice', 'Natalja kuuleb koolis.', 'Natalja kuuleb koolis kaheksat lühikest lauset. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ene: Uus rühm! Teie klass on nüüd number kakssada kaksteist.',
        'Ene: Õpiku saate minu käest, ruumist number kaks.',
        'Ene: Täna on teie õpetaja Aune, sest Maret on sel nädalal Tartus.',
        'Olga: Natalja, siin on koht! Ma hoidsin seda sulle kakskümmend minutit.',
        'Olga: Aune ütles, et kirjuta see vihikusse. Lehekülg on kaheksa.',
        'Olga: Kodus loeme teksti ja õpime kümme uut sõna.',
        'Ene: Vaheaeg on kell seitse. Kohvi saab koridorist.',
        'Olga: Pärast tundi läheme koos bussi peale. Number kaheksa väljub kell kaheksa kümme.',
      ], [
        ['Mis number on uus klass?', '212', '305', '221'], ['Kust saab õpiku?', 'ruumist 2', 'klassist 212', 'kohvikust'], ['Kes on täna õpetaja?', 'Aune', 'Maret', 'Ene'], ['Kui kaua Olga kohta hoidis?', '20 minutit', '10 minutit', '2 minutit'],
        ['Mis lehekülg on?', '8', '18', '80'], ['Mitu sõna tuleb õppida?', '10', '12', '20'], ['Mis kell on vaheaeg?', 'kell 19', 'kell 18', 'kell 20'], ['Mis kell buss väljub?', '20.10', '18.20', '20.20'],
      ]), { task: 'L01' }),
      B.match('093_d_ways', 'Mis sobib?', 'Ühenda lause algus ja lõpp. Lugu peab olema loogiline.', [
        ['Natalja kaart oli vana,', 'seepärast läks ta valesse klassi.'], ['Ta ei saanud sõnadest aru,', 'sest see oli saksa keele tund.'], ['Kõigepealt sõitis ta bussiga,', 'siis kõndis ta kooli.'], ['Õpetaja rääkis kiiresti,', 'aga Natalja jäi istuma.'],
        ['Tund oli läbi', 'ja nad läksid koos bussi peale.'], ['Pärast seda sai Natalja aru,', 'et ta on valel korrusel.'], ['Lõpuks jõudis ta õigesse klassi', 'ja Aune ütles: „Tere tulemast!”'], ['Tavaliselt ei hiline Natalja,', 'aga sel päeval jäi ta hiljaks.'],
      ], 'full', 'g_notice'),
      teach(tag(B.speaking('093_d_retell', 'Jutusta Natalja lugu.', 'Jutusta lugu ilma tekstita: esimesel korral 2 minutit, teisel korral teisele inimesele 1,5 minutit.', ['Kes on Natalja ja kuhu ta läks?', 'Mis klassis juhtus?', 'Kuidas ta aru sai, et see on vale tund?', 'Mis kodus juhtus?'], [60, 120], ['Kõigepealt …', 'Siis …', 'Pärast seda …', 'Lõpuks …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda; õpetaja hoiab aega ja ei paranda. Teine kord on lühem ja sujuvam.'),
    ],
    practice: [
      B.crossword('093_p_cross', 'Loo sõnad.', 'Natalja kordab loo sõnu. Loe vihjet ja kirjuta sõna.', [['Teine inimene, keda sa ei tunne', 'võõras'], ['Enne kõike muud', 'kõigepealt'], ['Väga pika aja järel', 'lõpuks'], ['See on õpiku kõrval kotis ja sinna kirjutad', 'vihik'], ['Maja osa: esimene, teine, kolmas', 'korrus'], ['Sellest saad teada, kuhu minna', 'kaart']]),
      B.truefalse('093_p_tf', 'Kas Natalja kirjutas nii?', 'Mõtle Natalja loole. Kas lause on õige või vale?', [['Natalja vaatas kodus kaarti kaks korda.', true], ['Klassis 305 oli kaheksa õpilast.', false], ['Natalja istus esimese laua taha.', false], ['Teised õpilased naersid ja kirjutasid.', true], ['Õpetaja küsis Nataljalt midagi saksa keeles.', true], ['Natalja läks kohe koju.', false], ['Rühm oli teisel korrusel.', true], ['Natalja vihik oli kotis.', false]], 'full'),
      tag(B.examListen('093_p_call', 'Olga ja Irina telefonis.', 'Olga räägib õega. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Irina: Tere, Olga! Sain sinu kirja. Mis Natalja uus mure on?',
        'Olga: Tere! Ta võttis kogemata saksa keele õpiku koju. Ta oli kiirustanud ja võttis laualt vale raamatu. Tema vihik jäi sinna.',
        'Irina: Oi! Aga kas see on suur probleem?',
        'Olga: Jah, sest vihikus on kõik tema sõnad ja kodutöö. Ta kirjutas sinna ka oma töö telefoninumbrid.',
        'Irina: Kelle õpik see on?',
        'Olga: Ühe Hannese oma. Õpiku sees on kiri ja telefoninumber. Natalja kardab helistada. Ta ütleb, et ei tunne seda meest.',
        'Irina: Aga miks ta ei lähe lihtsalt tagasi?',
        'Olga: Saksa keele tund on ainult esmaspäeviti. Õpikut on Hannesel homme vaja, tal on kodus eksam.',
        'Irina: Mida sa talle ütlesid?',
        'Olga: Ütlesin, et helista kohe. Ta on väga viisakas, kirjutab kogu aeg vabandust. Lõpuks lubas ta täna pärast tundi, kell üheksa, helistada ja mina istun tema kõrval.',
        'Irina: Tubli! Kirjuta mulle, kuidas läks. Mina tahan selle loo lõppu teada!',
      ], [
        ['Mis Nataljal kaasas oli?', 'saksa keele õpik', 'Hannese kott', 'Olga vihik'], ['Miks ta võttis vale raamatu?', 'Ta kiirustas.', 'Õpetaja andis selle.', 'Olga palus.'], ['Mis on vihikus?', 'sõnad ja kodutöö', 'ainult pildid', 'saksa keele kodutöö'], ['Miks ta ei taha helistada?', 'Ta ei tunne seda meest.', 'Tal ei ole telefoni.', 'Ta ei tea numbrit.'],
        ['Mis päeviti on saksa keele tund?', 'esmaspäeviti', 'kolmapäeviti', 'reedeti'], ['Miks on Hannesel õpikut vaja?', 'Tal on eksam.', 'Ta müüb selle.', 'Ta sõidab ära.'], ['Mis kell Natalja helistab?', 'kell üheksa', 'kell seitse', 'kell kaheksa'], ['Kes istub Natalja kõrval?', 'Olga', 'Irina', 'Aune'],
      ]), { task: 'L02' }),
      tag(B.writing('093_p_join', 'Kaks mõtet üheks.', 'Kirjuta kuus lauset oma päevast. Ühenda kaks mõtet sõnaga sest, seepärast, aga või siis.', [6, 8], ['sest', 'seepärast', 'aga', 'siis'], 3), { task: 'W09' }),
      B.formtext('093_p_note', 'Natalja kolmas lõik.', 'Natalja kirjutab lugu edasi. Kirjuta sulgudes olev sõna vormis, mida lause vajab.', 'Kõne Hannesele', [
        'Õhtul, pärast tundi, [helistasin] (helistama) ma Hannesele. Olga [istus] (istuma) minu kõrval ja ma olin väga närvis. Telefon helises kaua.',
        '',
        'Kõigepealt [ütlesin] (ütlema) ma: „Vabandust, mul on teie [õpik] (õpik).” Hannes [naeris] (naerma) ja ütles, et tal on minu [vihik] (vihik).',
        '',
        'Ta [luges] (lugema) mu sõnad läbi ja õppis ise ka natuke eesti keelt! Lõpuks [leppisime] (leppima) me kokku, et kohtume homme [kohvikus] (kohvik).',
      ]),
      B.translation('093_p_tr', 'Vene keelest: Natalja sõnum.', 'Natalja kirjutas kõigepealt vene keeles. Kuidas see on eesti keeles? Kirjuta vihikusse.', ['Сначала я поехала на автобусе.', 'Я не поняла ни одного слова.', 'Я очень нервничала, потому что это был первый урок.', 'Моя карта была старая, поэтому я пошла не в тот класс.', 'После этого все засмеялись.', 'Наконец я пришла в нужный класс.', 'Дома я очень испугалась.', 'Обычно я не опаздываю.']),
      B.planning('093_p_plan', 'Plaan enne kirjutamist.', 'Enne kirjutamist tee märkmed neljale reale. Kirjuta ainult märksõnad, mitte laused.', ['Kes ja kus? (algus)', 'Mis juhtus kõigepealt?', 'Mis juhtus pärast seda?', 'Kuidas see lõppes?']),
      teach(tag(B.examWriting('093_p_w2b', 'Eksaminurk: minu esimene tund.', 'Kirjuta teemal „Minu esimene eesti keele tund” 40–60 sõna. Vasta kõigile kolmele küsimusele.', 'jutt', {
        situation: 'Ene palub kõigil õpilastel lehte kirjutada. Kirjuta oma esimesest tunnist.',
        points: ['Kus ja millal see oli?', 'Mis juhtus tunnis?', 'Kuidas sa ennast pärast tundi tundsid?'],
        words: [40, 60], opening: '', closing: '',
      }), { task: 'W06', harno: 'W2b' }),
        'Nagu Harno A2 kirjutamise 2. osas (variant b): teema ja kolm küsimust, vähemalt 30 sõna. Õpilane kirjutab ise, sõnaraamatuta, aeg umbes 8 minutit. Hinda sisu, sõnavara, grammatikat ja vormi.'),
    ],
    transfer: [
      B.text('093_t_sit', 'Mis edasi sai?', 'Neljapäev, 11. november. Natalja sai Hannesega kokku. Tema järgmine sõnum on juba Olga telefonis, aga mõni lause on puudu. Lõpp on veel kirjutamata. Ene ootab lehte reedeks. Täna kirjutad sina Natalja loole lõpu.'),
      tag(B.insertion('093_t_msg', 'Natalja sõnum Olgale.', 'Loe sõnumit. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Tere, Olga!', [
        'Tere, Olga! Tänan sind eilse õhtu eest. [[Üksi ma ei julgenud helistada, nii et sa aitasid mind väga.]] Täna kohtusin ma Hannesega kohvikus Kuu. Kõigepealt andsin talle tema õpiku tagasi.',
        '',
        '[[Ta andis mulle minu vihiku ja ühe väikese lille.]] Ta on umbes viiekümneaastane ja töötab bussijuhina. Saksa keelt õpib ta, sest tema tütar elab Berliinis. Tal oli minu vihikust palju rõõmu. Ta luges kõik minu sõnad ja tahab nüüd ka eesti keelt paremini õppida.',
        '',
        'Me rääkisime kaua. [[Tema rääkis aeglaselt ja ma sain peaaegu kõigest aru.]] Pärast seda küsisin ma, kas ta tahab tulla Keelekooli õhtule. Ta ütles, et ta tuleb hea meelega ja toob oma tütre pildid kaasa.',
        '',
        '[[Nüüd pean ma Enele kiiresti ütlema, et tuleb veel üks inimene.]] Reedel näeme! Natalja',
      ], ['Saksa keele õpik jäi jälle kooli.'], 'g_read'), { task: 'R16' }),
      teach(tag(B.ideaCard('093_t_choose', 'Mis on kõige parem lõpp?', 'Natalja lool võib olla mitu lõppu. Pange lõpud järjekorda ja valige kaks parimat. Põhjendage.', 'Ene lehes on ruumi ainult ühele lõpule.', ['Hannes tuleb eesti keele kursusele.', 'Natalja läheb saksa keele kursusele.', 'Hannes ja Natalja saavad sõpradeks.', 'Natalja kirjutab Hannesele iga päev eesti keeles.', 'Vihik kaob uuesti.', 'Hannes räägib õhtul oma loo.'], 'Mis lõpp on kõige parem ja miks?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja eelistab meelega kõige naljakamat lõppu, õpilane põhjendab oma valikut ja lõpuks lepite kokku.'),
      tag(B.examWriting('093_t_story', 'Natalja loo lõpp.', 'Kirjuta Natalja loole lõpp või oma lugu 60–80 sõnaga. Kasuta vähemalt kuut sõna: kõigepealt, siis, pärast seda, lõpuks, sest, seepärast, aga.', 'jutt', {
        situation: 'Ene lehes on pealkiri „Vale klass”. Kirjuta, mis juhtus pärast seda, kui Natalja Hannesega rääkis, või kirjuta oma lugu, kus sa läksid valesse kohta.',
        points: ['Kes ja kus?', 'Mis juhtus kõigepealt?', 'Mis juhtus pärast seda?', 'Kuidas see lõppes?'],
        words: [60, 80], opening: '', closing: '',
      }), { level: 4, main: true }),
      tag(B.writing('093_t_edit', 'Loe oma jutt läbi.', 'Loe oma juttu uuesti ja paranda seda. Siis kirjuta neli lauset: mis oli hästi ja mida sa muutsid.', [4, 5], ['parandasin', 'sõna', 'lause', 'järgmine'], 2), { task: 'W10' }),
      tag(B.speaking('093_t_record', 'Salvesta: minu vale koht.', 'Salvesta kodus 45–60 sekundit: millal sa läksid valesse kohta või võtsid vale asja.', ['Kus see oli ja millal?', 'Mis juhtus kõigepealt?', 'Kuidas sa aru said?', 'Kuidas see lõppes?'], [45, 60], ['See oli …', 'Kõigepealt …', 'Lõpuks …']), { task: 'S15' }),
      B.rubricW2('093_t_rubric'),
      B.selfcheck('093_t_self', ['Ma loen lugu ja leian, mis juhtus ja miks.', 'Ma kasutan sõnu kõigepealt, pärast seda, seepärast, lõpuks.', 'Ma teen enne kirjutamist plaani.', 'Ma kirjutan 60–80-sõnalise jutu ja parandan seda.'], 'Jutt on valmis'),
    ],
  },

  'a2-094': {
    title: 'Monoloog: kaks minutit ilma paberita',
    canDo: 'Ma loen näidist ja räägin tuttaval teemal 1,5–2 minutit märksõnade järgi, ilma paberilt lugemata, ning vastan kolmele lisaküsimusele.',
    discover: [
      B.review('094_d_review', [['Mis oli Natalja kotis saksa keele õpiku sees?', 'a2-093'], ['Mis sõnad aitavad lugu õiges järjekorras rääkida?', 'a2-078'], 'Kaua sa eesti keeles järjest rääkida saad?']),
      B.text('094_d_try', 'Proovi kohe!', 'Esmaspäev, 15. november. Keelekooli õhtuni on neli päeva. Maret ütleb: „Reedel räägib igaüks kaks minutit ilma paberita. Kas keegi oskab? Proovime kohe.” Enne reegleid räägid sina. Pärast loed Olga kõnet ja vaatad, mis tal on teisiti.'),
      teach(B.speaking('094_d_first', 'Esimene proov: mina ja eesti keel.', 'Räägi õpetajale ilma ettevalmistuseta umbes üks minut. Küsimused aitavad.', ['Kes sa oled ja kus sa elad?', 'Miks sa eesti keelt õpid?', 'Mis on eesti keeles raske?', 'Kus sa eesti keelt kasutad?'], [60, 90]),
        'Esimene proov on enne reegleid. Ära paranda ja ära aita. Võta aeg ja märgi: kas õpilane jäi vait, kas tal oli algus ja lõpp? Ütle aeg õpilasele. Sama kõne tuleb Kasuta lehel uuesti.'),
      tag(B.reading('094_d_olga', 'Olga kõne.', 'Olga kirjutas kõne paberile. Mis pealkiri sobib osale? Vasta lühidalt ka teistele küsimustele.', 'Mina ja eesti keel',
        'Esimene osa. Tere õhtust! Minu nimi on Olga. Täna räägin ma sellest, kuidas ma eesti keelt õpin. Ma olen nelikümmend üks aastat vana ja mul on kaks väikest last. Eestis elan ma kaheksa aastat, aga kaua aega rääkisin ma ainult vene keeles.\n\nTeine osa. Kõigepealt räägin ma sellest, miks ma õppima hakkasin. Minu lapsed käivad eesti lasteaias. Ühel päeval küsis õpetaja minult midagi ja ma ei saanud aru. Mu tütar seletas mulle. Ta on viis aastat vana! Siis ma mõtlesin: nii ei saa edasi minna.\n\nKolmas osa. Teiseks räägin ma sellest, mis on raske. Näiteks kardan ma telefonis rääkida, sest ma ei näe inimese nägu. Ka numbrid on rasked. Mõnikord harjutan ma kodus peegli ees. Lapsed naeravad, aga nad aitavad ka.\n\nNeljas osa. Kolmandaks räägin ma sellest, mis on nüüd teisiti. Eile küsisin ma poes, kus piim on, ja müüja sai aru. Lasteaias räägin ma nüüd õpetajaga ise. Kokkuvõtteks: ma teen veel palju vigu, aga ma ei karda enam. Aitäh kuulamast! Kas teil on küsimusi?',
        [['Mis pealkiri sobib esimesele osale: „Olga tutvustab ennast” või „Eile poes”?', 'Olga tutvustab ennast'], ['Mis pealkiri sobib teisele osale: „Miks ma õppima hakkasin” või „Mis on raske”?', 'Miks ma õppima hakkasin'], ['Mis pealkiri sobib neljandale osale: „Numbrid” või „Mis on nüüd teisiti”?', 'Mis on nüüd teisiti'], ['Kui kaua Olga Eestis elab?', 'kaheksa aastat|8 aastat'], ['Kes seletas Olgale, mida õpetaja küsis?', 'tütar|tema tütar'], ['Miks Olga telefonis rääkida kardab?', 'ta ei näe inimese nägu|ei näe nägu'], ['Kus Olga kodus harjutab?', 'peegli ees'], ['Mida Olga lõpus küsib?', 'Kas teil on küsimusi']]), { task: 'R09' }),
      B.notice('094_d_notice', 'Märka: kõne plaan', [
        'Algus: Tere õhtust! Minu nimi on … **Täna räägin ma sellest, kuidas** …',
        'Järjekord: **Kõigepealt** … **Teiseks** … **Kolmandaks** …',
        'Lisa näide: **Näiteks** kardan ma telefonis rääkida.',
        'Lõpp: **Kokkuvõtteks:** … **Aitäh kuulamast! Kas teil on küsimusi?**',
        'Millest? töö → **tööst**, pere → **perest**, reis → **reisist**, vaba aeg → **vabast ajast**',
        'Kui sõna ei tule: **Kuidas ma ütlen …?** **Nii, ja edasi …** Ära jää vait.',
        'Uus sõna: märksõna — ключевое слово',
      ], 'full'),
      B.table('094_d_rule', 'Mida? Millest?', 'Maret paneb tahvlile tabeli. Kirjuta iga sõna kaks vormi.', 'Sõna, Ma armastan oma …, Ma räägin oma …', [
        'töö | [tööd] | [tööst]', 'pere | [peret] | [perest]', 'kodu | [kodu] | [kodust]', 'reis | [reisi] | [reisist]', 'sõber | [sõpra] | [sõbrast]', 'linn | [linna] | [linnast]', 'õpetaja | [õpetajat] | [õpetajast]', 'vaba aeg | [vaba aega] | [vabast ajast]',
      ], 'g_notice'),
      tag(B.vocab('094_d_vocab', 'Kõne sõnad.', ['kõne — речь', 'teema — тема', 'kokkuvõtteks — в заключение', 'teiseks — во-вторых', 'kolmandaks — в-третьих', 'näiteks — например', 'tähtis — важный', 'peegel — зеркало', 'julgema — осмеливаться', 'küsimus — вопрос']), { topic: ['kokkuvõtteks'] }),
      B.manymatch('094_d_parts', 'Kus see kõnes on?', 'Olga pani laused segamini. Ühenda lause ja kõne koht.', ['Tere õhtust! Minu nimi on Olga.', 'Täna räägin ma oma tööst.', 'Kõigepealt räägin, miks ma tulin.', 'Teiseks räägin, mis on raske.', 'Näiteks kardan ma numbreid.', 'Kokkuvõtteks: ma ei karda enam.', 'Aitäh kuulamast!', 'Kas teil on küsimusi?'], ['tervitus ja nimi', 'teema', 'esimene punkt', 'teine punkt', 'näide', 'kokkuvõte', 'tänu', 'küsimuste aeg'], 'full', 'g_vocab'),
      B.adsmatch('094_d_topics', 'Kolm kõnet.', 'Ene kirjutas lehte, kes millest räägib. Millist kõnet sa kuulad? Kirjuta A, B või C.', [
        ['Tom', 'Tom räägib oma naabritest Kase tänaval ja oma lemmiksõnast. Ta on pärit Inglismaalt ja elab Tallinnas. Tema kõne on naljakas. Kodus on tal seina peal suur tabel.'],
        ['Lucía', 'Lucía räägib oma kodust Hispaanias ja õest. Ta näitab pilte ja võrdleb Eesti ja Hispaania ilma. Kõne lõpus õpetab ta külalistele ühe hispaania laulu.'],
        ['Dmitri', 'Dmitri räägib oma tööst ja ülemusest. Tema kõne on sellest, kuidas ta tööl esimest korda eesti keeles koosolekul rääkis. Ta on väga närvis, sest ülemus tuleb kuulama.'],
      ], [
        ['Selles kõnes saad laulda.', 'B'], ['Selles kõnes kuuled, kuidas keegi koosolekul rääkis.', 'C'], ['Selles kõnes kuuled ühest pikast sõnast.', 'A'], ['Selles kõnes on juttu ilmast.', 'B'],
        ['Kõnet kuulab ka inimese ülemus.', 'C'], ['Selle inimese naabrid on eestlased.', 'A'], ['Selles kõnes näed fotosid.', 'B'], ['See inimene kardab oma kõnet.', 'C'],
      ]),
      teach(tag(B.speaking('094_d_432', 'Sama kõne kolm korda.', 'Räägi sama juttu kolm korda: 2, 1,5 ja 1 minut.', ['Kes sa oled?', 'Miks sa eesti keelt õpid?', 'Mis on raske? Too näide.', 'Mis on nüüd teisiti?'], [60, 120], ['Täna räägin ma …', 'Kõigepealt …', 'Näiteks …', 'Kokkuvõtteks …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama juttu; õpetaja hoiab aega (2 / 1,5 / 1 minut) ja ei paranda.'),
    ],
    practice: [
      B.choice('094_p_form', 'Millest see kõne on?', 'Õpilased ütlevad oma teema. Vali igasse lausesse õige vorm.', [
        ['Täna räägin ma oma ___.', 'tööst', 'töö', 'tööd'], ['Tom räägib kõnes oma ___ Inglismaal.', 'perest', 'pere', 'perele'], ['Lucía räägib sellest, ___ ta Eestisse tuli.', 'kuidas', 'kuhu', 'kelle'], ['Dmitri räägib oma uuest ___.', 'autost', 'auto', 'autot'],
        ['___ tutvustan ma ennast, siis räägin tööst.', 'Kõigepealt', 'Lõpuks', 'Kokkuvõtteks'], ['Mul on palju hobisid. ___ meeldib mulle kala püüda.', 'Näiteks', 'Teiseks', 'Lõpuks'], ['___: see õhtu oli väga tore.', 'Kokkuvõtteks', 'Kõigepealt', 'Näiteks'], ['Aitäh ___! Kas teil on küsimusi?', 'kuulamast', 'kuulama', 'kuulab'],
      ], 'full', 'g_notice'),
      tag(B.examListen('094_p_tom', 'Tomi kõne.', 'Tom harjutab oma kõnet. Kuula kaks korda. Mida Tom igas kõne osas teeb? Ühenda.', 'match', [
        'Tom: Tere õhtust! Minu nimi on Tom. Ma olen pärit Inglismaalt, aga juba kaks aastat elan ma Tallinnas, Kase tänaval.',
        'Tom: Täna räägin ma sellest, miks ma eesti keelt õpin.',
        'Tom: Kõigepealt on põhjus minu majas. Minu naabrid on eestlased. Sandra ja Ago on väga toredad, aga alguses ma ütlesin neile ainult „tere”.',
        'Tom: Teiseks on eesti keel väga huvitav. Näiteks on sõna „jäääär” minu lemmik. Inglise keeles ei ole midagi sellist. Sõbrad kodus ei usu, et see sõna on olemas.',
        'Tom: Aga mis on raske? Kõige raskem on see, et sõnad muutuvad. „Maja”, „majas”, „majja”. Mul on seina peal suur tabel.',
        'Tom: Sel suvel sõitsin ma rongiga Kehrasse ja läksin kogemata maha valel kohal. Üks mees aitas mind ja rääkis ainult eesti keeles. Ma sain aru! See oli minu parim päev.',
        'Tom: Kokkuvõtteks: ma teen palju vigu, aga inimesed naeratavad ja aitavad.',
        'Tom: Aitäh kuulamast! Kas teil on küsimusi? Palun küsige aeglaselt.',
      ], [
        ['Algus', 'Tom ütleb, kes ta on ja kust ta tuli.'], ['Teema', 'Tom ütleb, millest ta räägib.'], ['Esimene põhjus', 'Tom räägib oma naabritest.'], ['Teine põhjus', 'Tom räägib oma lemmiksõnast.'],
        ['Raskus', 'Tom räägib sõnade muutumisest.'], ['Lugu', 'Tom räägib oma sõidust Kehrasse.'], ['Kokkuvõte', 'Tom ütleb, et vead ei ole hullud.'], ['Lõpp', 'Tom palub küsimusi.'],
      ]), { task: 'L09' }),
      teach(tag(B.cloze('094_p_r1', 'Eksaminurk: enne ja pärast kõnet.', 'Keelekooli õhtu proovis räägivad kõik omavahel. Loe ja vali igasse lünka sobiv lause.', 'Keelekooli õhtu proov', [
        'Maret: Täna proovime kõik kõned läbi. Olga, sina oled esimene. Kas sa oled valmis? Aeg on ainult kaks minutit.',
        'Olga: {*Jah, olen küll. Soovi mulle edu!|Jah, olen küll. Head isu mulle!|Jah, olen küll. Head aega mulle!} Ma olen natuke närvis, aga ma ei loe paberilt.',
        '',
        'Tom: Olga, sinu kõne oli väga hea! Sa ei vaadanud kordagi paberit ja rääkisid väga selgelt.',
        'Olga: {*Aitäh, see on väga armas!|Palju õnne, see on väga armas!|Vabandust, see on väga armas!} Mina harjutasin nädal aega peegli ees ja lapsed olid mu kuulajad.',
        '',
        'Lucía: Vabandust, ma jäin hiljaks. Mu buss seisis pool tundi teel, sest liiklus oli väga halb.',
        'Maret: {*Pole hullu, istu palun maha.|Terviseks, istu palun maha.|Head reisi, istu palun maha.} Sa saad kohe rääkida, pärast Dmitrit. Kas sa said kodus harjutada?',
        '',
        'Dmitri: Ma unustasin kõne keskel ühe sõna. Mis see oli? Tahtsin öelda, et minu töö on kõige tähtsam.',
        'Sofia: {*Ära muretse, see juhtub kõigiga.|Ära muretse, jõudu tööle.|Ära muretse, nägemiseni.} Sa rääkisid edasi ja see oli kõige tähtsam. Keegi ei saanud aru, et sa eksisid.',
        '',
        'Aune: Natalja, kas sa tahad täna ka proovida? Sa oled uus õppija ja sa ei pea reedel rääkima.',
        'Natalja: {*Jah, väga hea meelega!|Jah, pole tänu väärt!|Jah, head õhtut!} Ma räägin ainult ühe minuti. Minu teema on vale klass, see on kõigile juba tuttav.',
        '',
        'Tom: Ma olen väga näljane. Kas keegi tahab pärast proovi minuga kuhugi sööma minna?',
        'Sofia: {*See on hea mõte, ma tulen kaasa!|See on hea mõte, palun vabandust!|See on hea mõte, tere tulemast!} Pann on veel kinni, aga kohvik Kuu on kooli lähedal ja seal on hea supp.',
        '',
        'Maret: Tänaseks on kõik. Kõik rääkisid väga hästi. Reedel tulge palun pool tundi varem, siis paneme toolid valmis.',
        'Õpilased: {*Aitäh, Maret! Kohtumiseni reedel!|Aitäh, Maret! Tere hommikust reedel!|Aitäh, Maret! Palju õnne reedel!} Me toome koogid ja mahla kaasa ning Tom tuleb varem, et Jaani aidata.',
      ], 'g_vocab'), { task: 'R03', harno: 'R1' }),
        'Nagu Harno A2 lugemise 1. osas: igapäevased väljendid ja viisakus, kolm valikut. Eksamil on 6 küsimust. Õpilane teeb ise, aeg umbes 8 minutit. Üks punkt lünga eest.'),
      tag(B.manymatch('094_p_lines', 'Dmitri kõne järjekord.', 'Dmitri laused läksid segamini. Mis koht sobib lausele? Ühenda.', ['1. koht', '2. koht', '3. koht', '4. koht', '5. koht', '6. koht', '7. koht', '8. koht'], ['Tere õhtust! Minu nimi on Dmitri.', 'Täna räägin ma oma tööst.', 'Kõigepealt räägin, mis tööd ma teen.', 'Teiseks räägin, miks eesti keel mulle tööl tähtis on.', 'Näiteks oli eelmisel nädalal koosolek eesti keeles.', 'Kokkuvõtteks: ma ei karda enam koosolekuid.', 'Aitäh kuulamast!', 'Kas teil on küsimusi?'], 'full', 'g_read'), { task: 'R10', level: 3 }),
      B.transformation('094_p_plan', 'Tee lausest kõne lause.', 'Maret parandab kõnesid. Ütle sama kõne sõnadega, algus on antud.', [
        ['Minu teema on minu pere.', 'Täna räägin ma …', 'Täna räägin ma oma perest.'], ['Minu teema on minu kodulinn.', 'Täna räägin ma …', 'Täna räägin ma oma kodulinnast.'], ['Esimene asi on minu töö.', 'Kõigepealt räägin …', 'Kõigepealt räägin ma oma tööst.|Kõigepealt räägin oma tööst.'], ['Teine asi on minu hobi.', 'Teiseks räägin …', 'Teiseks räägin ma oma hobist.|Teiseks räägin oma hobist.'],
        ['Mulle meeldib sport, nagu jalgpall.', 'Näiteks …', 'Näiteks meeldib mulle jalgpall.'], ['Mis on minu mõte lõpus? Elu Eestis on hea.', 'Kokkuvõtteks: …', 'Kokkuvõtteks: elu Eestis on hea.'], ['Ma lõpetan. Kas te tahate midagi küsida?', 'Aitäh kuulamast! Kas …', 'Aitäh kuulamast! Kas teil on küsimusi?'], ['Sõna ei tule meelde.', 'Kuidas ma …?', 'Kuidas ma ütlen?|Kuidas ma seda ütlen?'],
      ]),
      tag(B.examWriting('094_p_keys', 'Minu märksõnad.', 'Sa ei loe kõnet paberilt. Kirjuta igale küsimusele 1–3 märksõna, mitte terveid lauseid.', 'kusimustik', {
        situation: 'Reedel räägid sa kaks minutit teemal „Mina ja eesti keel”.',
        questions: ['Kes ma olen?', 'Kus ma elan ja töötan?', 'Miks ma õppima hakkasin?', 'Mis on raske?', 'Üks näide: millal oli raske?', 'Mis on nüüd teisiti?', 'Mis on minu kokkuvõte?', 'Mis küsimust ma kardan?'],
        words: [15, 40],
      }), { task: 'W01', level: 3 }),
      teach(tag(B.speaking('094_p_questions', 'Kolm küsimust kolmele.', 'Küsi kolmelt inimeselt samad lisaküsimused ja vasta ka ise. Iga kord vasta kiiremini.', ['Kui kaua sa eesti keelt õpid?', 'Kes sind kõige rohkem aitab?', 'Mis on sinu lemmiksõna ja miks?', 'Mida sa järgmisel aastal teha tahad?'], [60, 90], ['Ma õpin eesti keelt …', 'Mind aitab kõige rohkem …', 'Minu lemmiksõna on …, sest …']), { task: 'S01', fluency: true }),
        'Üks-ühele: õpilane küsib õpetajalt ja õpetaja temalt. Korrake kolm korda, iga kord natuke kiiremini; õpetaja vastab iga kord teise inimesena.'),
    ],
    transfer: [
      B.text('094_t_sit', 'Keelekooli õhtu kava', 'Kolmapäev, 17. november, viimane proov. Klass 305 on valmis, Mesi koogid on tellitud ja Tom toob need reedel ära. Pange kõigepealt koos õhtu kava kokku. Siis loe Mareti lühikest nõuannet. Lõpuks pead sina oma kõne: sama nagu esmaspäeval, aga nüüd plaaniga.'),
      teach(B.ideaCard('094_t_order', 'Pange kava kokku.', 'Õhtul on kaks tundi ja kuus asja. Mis on esimene ja mis viimane?', 'Keelekooli õhtu: reede kell 18–20, klass 305, umbes 40 inimest.', ['kohv ja koogid', 'Mareti tervitus', 'õpilaste kõned', 'Natalja lugu', 'Hannese pildid', 'küsimused külalistelt'], 'Mis on teie kava ja miks just nii?', [90, 120]),
        'Üks-ühele: õpetaja tahab meelega koogid kõige lõppu panna. Õpilane põhjendab oma järjekorda ja lõpus ütleb kava kolme lausega.'),
      B.insertion('094_t_tips', 'Mareti viimane nõuanne.', 'Maret saatis kõigile kirja. Loe. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Enne reedet', [
        'Head õpilased! Reedel räägib igaüks umbes kaks minutit. [[Ärge õppige kõnet pähe, sest siis unustate kõik, kui üks sõna kaob.]] Kirjutage paberile ainult viis märksõna ja hoidke paberit käes, aga ärge lugege.',
        '',
        'Rääkige aeglaselt ja vaadake inimesi. [[Kui te ei mäleta sõna, öelge lihtsamalt või andke näide.]] Teie külalised ei tule eksamile. Nad on teie sõbrad ja tahavad teid kuulata.',
        '',
        'Pärast kõnet küsib kaks või kolm inimest midagi. [[Kui te küsimusest aru ei saa, paluge seda korrata.]] See ei ole viga, see on hea eesti keel. Õhtu lõpus teeme klassi korda ja kohvimasin läheb Jaanile tagasi.',
        '',
        '[[Harjutage kodus kolm korda, siis on reedel juba lihtne.]] Kohtumiseni! Maret',
      ], ['Kõne peab olema vähemalt kümme minutit pikk.']),
      teach(tag(B.speaking('094_t_talk', 'Teine proov: minu kaks minutit.', 'Räägi 1,5–2 minutit märksõnade järgi, ära loe paberilt. Pärast vasta kolmele küsimusele.', ['Kes sa oled?', 'Millest sa räägid ja miks see sulle tähtis on?', 'Mis on raske? Too näide.', 'Mis on nüüd teisiti?', 'Mis on sinu kokkuvõte?'], [90, 120], ['Täna räägin ma …', 'Kõigepealt … Teiseks …', 'Näiteks …', 'Kokkuvõtteks … Aitäh kuulamast!']), { level: 4, main: true }),
        'Üks-ühele: õpilane räägib, õpetaja ei sega ja võtab aega. Võrdle esimese prooviga: kas nüüd on algus, kaks punkti, näide ja lõpp? Siis küsi kolm küsimust. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      tag(B.letter('094_t_letter', 'Kiri Nataljale.', 'Natalja kardab reedel rääkida. Kirjuta talle 70–90 sõna: mis sind aitas ja miks proovida.', 'Tere, Natalja!', 'Kohtumiseni reedel!', [70, 90]), { task: 'W04', level: 3 }),
      tag(B.speaking('094_t_record', 'Salvesta: minu kõne.', 'Salvesta kodus oma kõne lühike versioon, 45–60 sekundit. Kuula see ise üle.', ['Mis on sinu teema?', 'Mis on sinu kaks punkti?', 'Mis näide sul on?', 'Mis on sinu kokkuvõte?'], [45, 60], ['Täna räägin ma …', 'Näiteks …', 'Kokkuvõtteks …']), { task: 'S15' }),
      B.rubricSpeaking('094_t_rubric'),
      B.selfcheck('094_t_self', ['Ma tean kõne plaani: algus, punktid, näide, lõpp.', 'Ma ütlen: Täna räägin ma oma tööst, kõigepealt, teiseks, kokkuvõtteks.', 'Ma räägin kaks minutit ilma paberilt lugemata.', 'Ma vastan pärast kõnet kolmele küsimusele.'], 'Kaks minutit on olemas'),
    ],
  },

  'a2-095': {
    title: 'Kontroll 19 — kirjutamine ja rääkimine',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et kirjutan sõnumi ja kirjelduse, saan aru kuuldust ja loetust, räägin teemal 1,5–2 minutit ja lahendan dialoogis olukorra (igas osas vähemalt 80%).',
    discover: [
      B.text('095_d_situation', 'Enne kontrolli', 'Enne kontrolli kordame mooduli tähtsamat: kutse ja sõnum, kõne teeninduses, jutt plaani järgi ja kaks minutit juttu. Loe ka, kuidas Keelekooli õhtu läks. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('095_d_notice', 'Mooduli kokkuvõte', ['Sõnum: **reedel, reedeks, Kas sa saad helistada? Kahjuks ma ei saa …, sest …**', 'Teenindus: **Kas teil on kooki? Siis võtan hoopis koogi. … on otsas.**', 'Täpsusta: **Kas ma sain õigesti aru?**', 'Jutt: **kõigepealt, siis, pärast seda, lõpuks; sest, seepärast, aga**', 'Kõne: **Täna räägin ma oma tööst. Teiseks … Näiteks … Kokkuvõtteks …**']),
      B.vocab('095_d_vocab', 'Mooduli sõnad.', ['õhtu — вечер', 'klass — класс', 'kook — пирог', 'õpik — учебник', 'vihik — тетрадь', 'küsimus — вопрос', 'sõnum — сообщение', 'tool — стул', 'kõne — речь', 'telefon — телефон']),
      B.reading('095_d_read', 'Keelekooli õhtu.', 'Loe, kuidas õhtu läks. Vasta igale küsimusele kahe-kolme sõnaga.', 'Reede, 19. november',
        'Reedel, 19. novembril, oli klassis 305 väga palju inimesi. Kokku tuli nelikümmend kaks külalist, nii et Tom tõi veel kaks tooli. Kõigepealt tervitas Maret kõiki. Siis rääkis Olga ilma paberita kaks minutit. Tema lapsed istusid esimeses reas ja plaksutasid kõige kõvemini.\n\nDmitri kartis kõige rohkem, sest tema ülemus tuli ka. Ta unustas ühe sõna, aga ütles: „Nii, ja edasi!” Kõik naeratasid. Lucía rääkis oma õest Hispaanias ja näitas pilte. Tom ütles oma lemmiksõna „jäääär” ja Sandra õpetas seda kõigile.\n\nViimasena tõusis püsti Natalja. Ta rääkis oma loo valest klassist ja kõik naersid. Siis tuli Hannes klassi ette ja andis Nataljale tagasi veel ühe tema vihiku lehe. Hannes ütles eesti keeles: „Aitäh, et sa võtsid minu õpiku!” Pärast seda ütles ta, et ta tuleb jaanuaris eesti keele kursusele.\n\nKoogid olid väga head. Kella kaheksaks oli kõik söödud. Jaan võttis oma kohvimasina ja ütles: „Esmaspäeval on Pann jälle lahti. Tulge kõik!”',
        [['Mis klassis oli õhtu?', '305|klassis 305'], ['Mitu külalist tuli?', 'nelikümmend kaks|42'], ['Kes tõi veel toole?', 'Tom'], ['Kes kartis kõige rohkem?', 'Dmitri'], ['Mis päeval on Pann jälle lahti?', 'esmaspäeval'], ['Millal Hannes kursusele tuleb?', 'jaanuaris']]),
      B.truefalse('095_d_tf', 'Kuidas õhtu läks?', 'Mõtle Keelekooli õhtu loole. Kas see lause on õige või vale?', [['Õhtu oli kohvikus Pann.', false], ['Olga rääkis ilma paberita.', true], ['Dmitri unustas ühe sõna ära.', true], ['Lucía rääkis oma tööst poes.', false], ['Natalja rääkis õhtul viimasena.', true], ['Hannes rääkis saksa keeles.', false]]),
      B.crossword('095_d_cross', 'Mooduli sõnad ristsõnas.', 'Kas sa mäletad neid sõnu? Loe vihjet ja kirjuta sõna ristsõnasse.', [['Selle saad, kui keegi sind peole tahab', 'kutse'], ['Inimene, kes tuleb sulle külla', 'külaline'], ['Kooki enam ei ole: see on …', 'otsas'], ['See ei maksa midagi', 'tasuta'], ['Selle kirjutad, kui sa ei taha lugeda terveid lauseid', 'märksõna'], ['Sa pead seda rahva ees', 'kõne']]),
      B.wordforms('095_d_forms', 'Õige vorm kontrolliks.', 'Enne kontrolli: milline vorm lausesse sobib? Kirjuta see.', [['esmaspäev', 'Palun vasta …', 'esmaspäevaks'], ['reede', 'Pidu on …', 'reedel'], ['kook', 'Kas teil on …?', 'kooki'], ['kook', 'Siis võtan …', 'koogi'], ['töö', 'Täna räägin oma …', 'tööst'], ['helistama', 'Kas sa saad …?', 'helistada']]),
      B.manymatch('095_d_match', 'Mida sa ütled?', 'Sul on selline olukord. Mis lause sobib? Ühenda need enne kontrolli.', ['Sa ei saa peole tulla.', 'Kook on poes otsas.', 'Sa tahad faktid üle kontrollida.', 'Sa alustad kõnet.', 'Sa lõpetad kõnet.', 'Sa unustasid kõnes sõna.'], ['Kahjuks ma ei saa tulla, sest olen haige.', 'Siis võtan hoopis kringli.', 'Kas ma sain õigesti aru: kell neli?', 'Täna räägin ma oma perest.', 'Aitäh kuulamast!', 'Nii, ja edasi!']),
      B.transformation('095_d_trans', 'Ütle sama teisiti.', 'Sama mõte, teine algus: kirjuta lause lõpuni, nagu mooduli tundides.', [['Tule esmaspäeval minu juurde!', 'Kas sa saad …?', 'Kas sa saad esmaspäeval minu juurde tulla?'], ['Ma ei tule. Ma olen haige.', 'Ma ei tule, sest …', 'Ma ei tule, sest ma olen haige.'], ['Mu auto on katki. Ma tulen bussiga.', 'Mu auto on katki, seepärast …', 'Mu auto on katki, seepärast tulen ma bussiga.'], ['Mul on vaja õunakooki. Seda ei ole enam.', 'Õunakook on …', 'Õunakook on otsas.'], ['Minu kõne teema on minu kodu.', 'Täna räägin …', 'Täna räägin ma oma kodust.|Täna räägin oma kodust.'], ['Viimane asi: elu on hea.', 'Kokkuvõtteks: …', 'Kokkuvõtteks: elu on hea.']]),
      B.errorfix('095_d_fix', 'Tavalised vead.', 'Neid vigu teevad paljud. Vaata iga lauset ja kirjuta see õigesti.', [['Palun vasta mulle reedel õhtuks.', 'Palun vasta mulle reede õhtuks.'], ['Kas sa saad mind aitama?', 'Kas sa saad mind aidata?'], ['Kas teil on kook?', 'Kas teil on kooki?'], ['Ma olin haige, seepärast ma ei tulin.', 'Ma olin haige, seepärast ma ei tulnud.'], ['Lõpuks ma jõudsin õiges klassis.', 'Lõpuks jõudsin ma õigesse klassi.'], ['Täna ma räägin minu töö kohta.', 'Täna räägin ma oma tööst.|Täna ma räägin oma tööst.']]),
      B.gaps('095_d_gaps', 'Pane sõna oma kohale.', 'Kordame vorme: mis sõna lünka läheb? Vaata sulge ja kirjuta see.', ['Natalja saatis mulle eile õhtul uue [sõnumi]. (sõnum)', 'Sofia tellis Pireti käest kolm [kooki]. (kook)', 'Palun öelge mulle [neljapäevaks], kas te tulete. (neljapäev)', 'Tom räägib oma kõnes oma [naabritest]. (naabrid)', 'Õhtul tõi Hannes vihiku [tagasi]. (kus? kuhu? — jälle omanikule)', 'Kas sa saad Enele täna [helistada]? (helistama)']),
      B.wordorder('095_d_order', 'Õhtu lõpp õiges järjekorras.', 'Kordamine: pane sõnad lauseks õiges järjekorras.', ['Reedel oli klassis palju inimesi.', 'Kõigepealt tervitas Maret kõiki külalisi.', 'Olga rääkis kaks minutit ilma paberita.', 'Viimasena rääkis Natalja oma loo.', 'Lõpuks võttis Jaan kohvimasina kaasa.', 'Esmaspäeval on Pann jälle lahti.']),
      B.speaking('095_d_say', 'Soojendus: Keelekooli õhtu.', 'Õhtu ja kontroll: vasta õpetajale täislausetega, ära kiirusta.', ['Mis sulle Keelekooli õhtu loos kõige rohkem meeldis?', 'Kes sind kõige rohkem aitab?', 'Mis on sinu jaoks kõige raskem: sõnum, kõne või jutt?', 'Mida sa teed, kui sa ei tea, mida öelda?'], [60, 120]),
      B.writing('095_d_write', 'Soojendus: kaks lõiku.', 'Kirjuta 6–7 lauset: kuidas sa sellel nädalal harjutasid ja mida sa kontrollis kardad.', [6, 7], ['kõigepealt', 'sest', 'seepärast', 'lõpuks'], 2),
    ],
    practice: [
      PART('095_p_rpart', 'R', { minutes: 40, points: 31, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 31 punkti. Kontrolli eesmärk on vähemalt 25 punkti (80 %).' }),
      tag(B.choice('095_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Sõber kutsub teid peole, aga te olete sel päeval Tartus.', 'Kahju, ma ei saa tulla.', 'Head reisi!', 'Tere tulemast!'], ['Teenindaja ütleb, et kringel on otsas.', 'Siis võtan hoopis koogi.', 'Palju õnne!', 'Pole tänu väärt.'],
        ['Kolleeg ütleb, et tal on täna sünnipäev.', 'Palju õnne sünnipäevaks!', 'Head isu!', 'Jõudu tööle!'], ['Te tahate telefonis kuupäeva üle kontrollida.', 'Kas ma sain õigesti aru: reedel?', 'Mis teie nimi on?', 'Kohtumiseni!'],
        ['Inimene räägib väga kiiresti ja te ei saa aru.', 'Palun rääkige aeglasemalt.', 'Palun väga.', 'Tubli!'], ['Õpetaja annab teile kirja ja te lähete uksest välja.', 'Aitäh ja head õhtut!', 'Tere õhtust!', 'Vabandust, kes te olete?'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('095_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Millise teksti kohta lause käib? Kirjutage A, B või C.', [
        ['Kohvik Pann on jälle lahti', 'Alates esmaspäevast, 22. novembrist, on kohvik Pann jälle avatud. Köök on täiesti uus. Esimesel nädalal maksab iga supp ainult kolm eurot. Avame iga päev kell üheksa ja sulgeme kell üheksa õhtul. Pühapäeval on kohvik lahti ainult kella neljani.'],
        ['Pagariäri Mesi otsib abilist', 'Otsime detsembriks abilist, kes aitab kooke pakkida ja kliente teenindada. Töö on nädalavahetusel, kell 9–15. Eesti keele tase A2 on piisav. Meil ei ole vaja kogemust, sest õpetame kõik ise. Helistage Piretile. Palun helistage kuni 30. novembrini.'],
        ['Raamatukogu lugemisõhtu', 'Igal teisel kolmapäeval kell 18 on raamatukogus lugemisõhtu neile, kes õpivad eesti keelt. Loeme lühikesi lugusid ja joome teed. Pilet ei maksa midagi, aga kohti on ainult 15. Registreerige ennast e-kirjaga. Oma raamatut ei ole vaja kaasa võtta.'],
      ], [
        ['Siin on esimesel nädalal odav supp.', 'A'],
        ['Selleks tööks ei ole varasemat kogemust vaja.', 'B'],
        ['Sinna peab ennast enne kirjaga registreerima.', 'C'],
        ['See suletakse pühapäeval varem.', 'A'],
        ['See töö on laupäeviti ja pühapäeviti.', 'B'],
        ['Seal saab koos teistega lugusid lugeda.', 'C'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('095_p_r3', 'Lugemine 3. Sildid ja teated.', 'Lugege silte ja teateid. Milline tekst sobib olukorraga? Kirjutage täht.', [
        ['A. Klassi uks', 'Saksa keele tund. Palun ärge sisenege, kui te ei ole sellest rühmast.'],
        ['B. Poe uks', 'Tellimused võtame vastu kuni kella 16-ni. Valmis tellimused kassast.'],
        ['C. Koridor', 'Toolid viia pärast õhtut tagasi klassi 212.'],
        ['D. Kohviku laud', 'Reserveeritud! See laud on täna kell 19 kinni.'],
        ['E. Köögi uks', 'Märg põrand! Palun ära tule sisse.'],
        ['F. Kooli sein', 'Uued õppijad: õpiku saab ruumist number 2.'],
      ], [
        ['Sa oled eesti keele rühmas ja otsid oma klassi.', 'A'],
        ['Sa tahad oma tellitud kooki kätte saada.', 'B'],
        ['Õhtu on läbi ja sa aitad toole ära viia.', 'C'],
        ['Sa tahad kell 19 selle laua taha istuda.', 'D'],
        ['Sa tahad minna kööki, aga seal on vesi.', 'E'],
        ['Sa alustasid kursust ja sul ei ole õpikut.', 'F'],
      ]), { harno: 'R3' }),
      B.reading('095_p_r4text', 'Lugemine 4. Tekst.', 'Lugege teksti Jaani kohvikust. Küsimused on järgmises ülesandes.', 'Pann avab uuesti',
        'Kaks nädalat oli kohvik Pann kinni. Kõik algas ühel pühapäeva ööl, kui köögis läks veetoru katki. Jaan tuli hommikul tööle ja nägi, et põrand on täiesti märg. Ta oli väga kurb, sest kohvik on tema elu. Esimene mõte oli: mis nüüd saab? Töömees ütles, et parandamine võtab kaks nädalat ja maksab palju.\n\nJaan ei jäänud koju istuma. Hommikuti aitas ta töömeest ja õhtuti küpsetas ta kodus kooke oma sõpradele. Sel ajal oli tal rohkem aega ka oma lastele. Mia joonistas kohvikule uue menüü, kus on kõik toidud pildil. Keelekooli õpilased aitasid ka: nad kirjutasid Jaanile kirju ja Tom pesi põrandat.\n\nEsmaspäeval, 22. novembril, avas Pann uuesti. Hommikul seisis ukse taga juba kümme inimest. Kõigepealt tuli Viktor, kes istub alati akna all. Jaan oli väga õnnelik. Ta ütles: „Kui midagi läheb katki, siis saad sa teada, kes on su sõbrad.”',
        []),
      tag(B.choice('095_p_r4', 'Lugemine 4. Küsimused.', 'Lugege teksti uuesti. Valige õige vastus (A, B või C).', [
        ['Mis Pannis juhtus?', 'Veetoru läks katki.', 'Köök põles.', 'Jaan jäi haigeks.'],
        ['Mida tegi Jaan hommikuti?', 'Ta aitas töömeest.', 'Ta küpsetas kooke.', 'Ta oli lastega.'],
        ['Mida tegi Mia?', 'Ta joonistas menüü.', 'Ta pesi põrandat.', 'Ta kirjutas kirja.'],
        ['Kes tuli esimesena kohvikusse?', 'Viktor', 'Tom', 'Mia'],
        ['Mida Jaan oma sõnadega ütleb?', 'Mure näitab, kes on sõbrad.', 'Kohvikut ei ole enam vaja.', 'Parandamine oli odav.'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('095_p_r5', 'Lugemine 5. Kiri.', 'Lugege Natalja kirja. Valige igasse lünka sobiv sõna (A, B või C).', 'Tere, Maria!', [
        'Tere, Maria! Sa küsisid, kuidas mul Tallinnas läheb. Ma käin nüüd eesti keele {*kursusel|kursust|kursuse} ja mul on palju uusi sõpru. Esimesel õhtul {*läksin|lähen|minema} ma valesse klassi ja kuulasin saksa keele tundi. See oli väga naljakas!',
        '',
        'Eelmisel reedel {*oli|on|olema} meil Keelekooli õhtu. Ma pidin rääkima, {*sest|aga|kuid} õpetaja palus mind. Ma olin väga närvis, {*aga|sest|kui} kõik kuulasid mind hästi ja naersid. Sinu kingitud kleit oli mul seljas.',
        '',
        'Kas sa saad jõuludeks Tallinna {*tulla|tulema|tuleb}? Meil on väike korter, aga sulle on ruumi. Kui tuled, siis näitan sulle oma {*kooli|koolis|koolist} ja me läheme kohvikusse Pann. Palun vasta mulle {*nädala|nädal|nädalaga} lõpuks, sest ma pean pileteid vaatama.',
        '',
        'Kallistan sind väga! Sinu Natalja',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('095_p_how', 'Mis aitas lugemisel?', 'Märgi pärast lugemisosa: mis sind tänases kontrollis aitas?', ['Ma vaatasin kõigepealt küsimusi ja siis teksti.', 'Ma ei jäänud pidama võõra sõna juurde.', 'Ma vaatasin lõpus kõik vastused üle.']),
      PART('095_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja kirjelduse eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('095_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi sõbrale vähemalt 25 sõna: kes, mis koht, millal, kontakt.', 'teade', {
        situation: 'Visiitkaart: Pagariäri Mesi · Piret Sepp, juhataja · Pikk tänav 7 · E–R 8–18, L 9–15 · tel 610 2030.',
        points: ['Kes on Piret ja kus ta töötab?', 'Kus pagariäri asub?', 'Millal on see avatud?', 'Kuidas saab tellida?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.planning('095_p_draft', 'Mustand.', 'Enne teise teksti kirjutamist tehke kolme küsimuse kohta lühikesed märkmed.', ['Mis koht see on?', 'Mida seal tehakse?', 'Miks see sulle meeldib?']),
      tag(B.examWriting('095_p_w2', 'Kirjutamine 2. Minu lemmikkoht.', 'Kirjutage teemal „Minu lemmikkoht” vähemalt 30 sõna.', 'jutt', {
        situation: 'Kirjutage kolme küsimuse kohta. Tekst on keelekooli lehele.',
        points: ['Mis koht see on ja kus see asub?', 'Mida sa seal tavaliselt teed?', 'Miks see sulle meeldib?'],
        words: [30, 50], opening: '', closing: '',
      }), { harno: 'W2b' }),
    ],
    transfer: [
      B.text('095_t_situation', 'Kontroll: kuulamine ja rääkimine', 'See leht on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner ja pildil näete Sofiat ja Aunet. Eesmärk on igas osas vähemalt 80%.'),
      PART('095_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('095_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Head õpilased! Tänane tund ei ole klassis 212, vaid klassis 305. Klass 305 on kolmandal korrusel, lifti kõrval.',
        'Teadustaja: Tähelepanu! Pagariäri Mesi on sel laupäeval avatud ainult kella kaheteistkümneni. Tellitud koogid saab kätte kassast.',
        'Teadustaja: Kohvik Pann avatakse uuesti esmaspäeval, kahekümne teisel novembril. Esimesel nädalal maksab supp kolm eurot.',
        'Teadustaja: Kallid külalised! Palun võtke oma tool kaasa, kui lähete koridori. Kohvi ja kooki saab koridori laualt.',
        'Teadustaja: Buss number kolm ei sõida täna Vabaduse väljakule. Palun kasutage bussi number kaheksa. See väljub iga viieteistkümne minuti tagant.',
        'Teadustaja: Õpetaja Aune on täna koolitusel. Tema tund on homme kell kuus, samas klassis. Kodutöö jääb samaks.',
        'Teadustaja: Kes kaotas pruuni vihiku? See on administraatori laual. Vihikul on nimi Natalja. Palun tulge ja võtke see ära.',
      ], [
        ['Kus on tänane tund?', 'klassis 305', 'klassis 212', 'koridoris'],
        ['Mis kellani on pagariäri laupäeval avatud?', 'kella 12-ni', 'kella 15-ni', 'kella 2-ni'],
        ['Kui palju maksab supp esimesel nädalal?', 'kolm eurot', 'kaks eurot', 'viis eurot'],
        ['Mida tuleb koridori kaasa võtta?', 'tool', 'kook', 'kohv'],
        ['Mis buss sõidab täna kooli juurde?', 'number 8', 'number 3', 'number 15'],
        ['Millal on Aune tund?', 'homme kell kuus', 'täna kell kuus', 'homme kell viis'],
        ['Mis värvi on kadunud vihik?', 'pruun', 'sinine', 'punane'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('095_t_l2', 'Kuulamine 2. Raadiovestlus.', 'Kuulake raadiovestlust kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna on minuga Jaan, kohviku Pann omanik. Jaan, teie kohvik oli kaks nädalat kinni. Mis juhtus?',
        'Jaan: Tere! Köögis läks öösel veetoru katki. Hommikul oli kõik vee all. Mõtlesin, et kõik on läbi.',
        'Ülle: Kas see oli kallis?',
        'Jaan: Väga kallis. Aga kindlustus maksis suure osa. Uut ahju ei olnud vaja, ainult põrand ja seinad.',
        'Ülle: Mida te sel ajal tegite?',
        'Jaan: Hommikul aitasin töömeest. Õhtul olin lastega. Oskar õpetas mulle jalgpalli, nii et nüüd ma tean rohkem.',
        'Ülle: Teie kliendid olid ka abiks?',
        'Jaan: Jah! Keelekooli õpilased saatsid mulle kirju eesti keeles. Üks õpilane tuli põrandat pesema. Mia joonistas uue menüü.',
        'Ülle: Mis nüüd on teisiti?',
        'Jaan: Köök on suurem ja seal on uus aken. Ja menüü on piltidega, nii et ka uued õppijad saavad kõigest aru.',
      ], [
        ['Veetoru läks katki päeval.', false],
        ['Kindlustus maksis suure osa.', true],
        ['Jaan pidi ostma uue ahju.', false],
        ['Õhtul oli Jaan oma lastega.', true],
        ['Õpilased kirjutasid Jaanile eesti keeles.', true],
        ['Uus menüü on ainult sõnadega.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('095_t_l3', 'Kuulamine 3. Maret räägib.', 'Kuulake Mareti teadet kaks korda. Kirjutage lünka üks või kaks sõna.', [
        'Maret: Tere õhtust! Täna räägin ma sellest, mis saab edasi.',
        'Maret: Kordamise tunnid algavad esmaspäeval, kahekümne teisel novembril. Tunnid on nagu tavaliselt, kell kuus.',
        'Maret: Meie klass on nüüd jälle teisel korrusel, ruumis 212.',
        'Maret: Harjutuste kaust maksab kaheksa eurot. Selle saate osta Enelt.',
        'Maret: Esimeseks tunniks kirjutage kiri oma Keelekooli õhtust. Kirjas on umbes kuuskümmend sõna.',
        'Maret: Kui te ei saa tulla, kirjutage palun Enele.',
      ], ['Kordamise tunnid algavad [22. novembril|kahekümne teisel novembril].', 'Tunnid on kell [kuus|6|18].', 'Klass on [teisel] korrusel.', 'Kaust maksab [kaheksa|8] eurot.', 'Kirja teema on [Keelekooli õhtu|õhtu].', 'Kui ei saa tulla, kirjuta [Enele].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('095_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Sofia ja Anna räägivad Keelekooli õhtust. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Anna: Tere, Sofia! Kahju, et ma lõpuks reedel ei saanud tulla. Bruno oli jälle haige. Kuidas õhtu läks?',
        'Sofia: Tere! Väga hästi. Kõik tegid midagi ja mina ainult jooksin ringi.',
        'Anna: Mida Tom tegi? Tema pidi ju koogid tooma.',
        'Sofia: Jah, Tom tõi koogid Pikalt tänavalt. Kaks korda, sest kõik ei mahtunud autosse.',
        'Anna: Ja Dmitri? Ta oli ju nii närvis.',
        'Sofia: Dmitri rääkis esimesena pärast Olgat. Ta unustas ühe sõna, aga rääkis edasi.',
        'Anna: Ja Jaan? Kas ta tuli kohvimasinaga?',
        'Sofia: Jah, Jaan tegi kõigile kohvi. Ta oli väga rõõmus, et tal on jälle tööd.',
        'Anna: Aga Lucía? Tema õde oli juba ära sõitnud.',
        'Sofia: Lucía näitas pilte oma õest. Keegi ei teadnud, et Hispaanias on nii palju mägesid.',
        'Anna: Kuidas Natalja? Kas ta julges rääkida?',
        'Sofia: Natalja rääkis oma loo ja Hannes tuli talle appi. Kõik naersid.',
        'Anna: Ja Maret? Ta on kindlasti väsinud.',
        'Sofia: Maret tervitas kõiki ja koristas lõpus klassi meiega koos.',
      ], [
        ['Tom', 'tõi koogid.'], ['Dmitri', 'unustas ühe sõna.'], ['Jaan', 'tegi kohvi.'],
        ['Lucía', 'näitas pilte.'], ['Natalja', 'rääkis oma loo.'], ['Maret', 'koristas klassi.'],
      ]), { harno: 'L4' }),
      PART('095_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('095_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, mida te vabal ajal teete.', ['Mis teie nimi on ja kus te elate?', 'Mida te teete?', 'Mida te vabal ajal teete?', 'Kellega te eesti keeles räägite?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(withPicture(tag(B.speaking('095_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti umbes üks minut. Siis vastake õpetaja küsimustele oma õppimise kohta.', ['Kes on pildil ja kus nad on?', 'Mis on laual?', 'Mida Sofia teeb?', 'Kes on sinu parim õpetaja ja miks?', 'Millest sa kõne pidada oskad?'], [60, 120]), { task: 'S06', harno: 'S1' }), 'a2-068'),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('095_t_s2', 'Rääkimine 2. Tellimus.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Te tellite koogi sõbra sünnipäevaks. Küsige: Mis koogid on? Kui palju see maksab? Kui kaua see võtab? Kas te toote kohale? Kui kook on otsas, valige teine.', 'Te töötate kohvikus ja võtate vastu lauatellimusi. Klient tahab laupäevaks lauda broneerida. Vastake: mis kell on vaba, mitu inimest mahub, kas on menüü, kuidas maksta. Küsige ka nime.', ['Kas teil on …?', 'Kui palju … maksab?', 'Kas te saate …?'], ['Kahjuks …', 'Aga kas … sobib?', 'Palun öelge oma nimi.']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('095_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Kirjelduses on vastus kolmele küsimusele (vähemalt 30 sõna).', 'Vormid on õiged: reedeks, kooki / koogi, tööst, kõigepealt … lõpuks.', 'Pildi kirjeldus on umbes minut, küsimused ja vastused on arusaadavad.']),
      B.selfcheck('095_t_self', ['Ma saan teadetest ja kirjadest aru.', 'Ma kirjutan sõnumi ja kirjelduse.', 'Ma lahendan dialoogis olukorra.', 'Ma räägin kaks minutit ja vastan küsimustele.'], 'Moodul 19 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P091 = {
  goal: 'õppija saab aru raadiovestlusest hoovipeo kutsest (eksaminurk L2: õige või vale — mis ajaks vastata, mida tuua, miks keegi ei tule), ütleb ja kirjutab „millal?” ja „mis ajaks?” (laupäeval / neljapäevaks), palub (Kas sa saad tuua? Kas sa saad vastata?), keeldub viisakalt (Kahjuks ma ei saa tulla, sest …), kirjutab etteütluse ja kursusekaaslasele kutse (30–40 sõna); kaaslane vastab.',
  core: 'Mäletad? suuliselt, ilma vaatamata: kuidas sa küsid telefonis üle (tund 89), mida sa seletad sõbrale masina juures (tund 88), mis teade on sinu maja uksel (tund 86) (3) → KÜLM ÜLESANNE „Proovi kohe: sinu kutse” ilma abita, õpetaja paneb kirja 3 märget (4) → sõnad (3) → eksaminurk L2: raadiovestlus 2× (9) → etteütlus (4) → Märka (4) → lüngad (5) → hääldusnurk: õ ja ä (3) → paaris: kutse telefonis (5) → KUTSE KAASLASELE (10) → kaaslase kutsele vastus (3) → väljumine ja enesekontroll (3).',
  short: 'Proovi kohe → raadiovestlus → Märka → lüngad → kutse kaaslasele → vastus → väljumine; etteütlus, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'väljamõeldud peo asemel päris sündmus: õppija kutsub kursusekaaslased päriselt (kohvik pärast tundi, jalutuskäik, raamatukogu vestlusring); kaaslane vastab päriselt jah või ei.',
  extra: 'õppija kirjutab sama kutse teie-vormis kolleegile või ülemusele (Palun vastake reedeks. Kas te saate …?) ja võrdleb kahte kutset.',
  errors: ['„Palun vasta neljapäeval” (kui mõeldakse tähtaega) → vasta neljapäevaks (mis ajaks? -ks)', '„Kas sa saad tooma?” → Kas sa saad tuua? (saama + da-vorm)', '„Kahjuks ma ei saan tulla” → ma ei saa tulla', '„Pidu on laupäev” → Pidu on laupäeval'],
};
const P092 = {
  goal: 'õppija saab telefonikõnest pagariärisse aru (mis on otsas, mida võetakse hoopis, hind, aeg, kohaletoomine), küsib osastavaga (Kas teil on kooki? leiba? kringlit?) ja võtab terve asja (ühe koogi, ühe leiva, ühe kringli), vastab igapäevastele viisakatele lausetele (eksaminurk R1) ning tellib telefonis, kui tellimus muutub (varjatud info).',
  core: 'Mäletad? suuliselt: kelle sa kutsusid ja mis ajaks ta vastab (tund 91), kuidas sa palud telefonis korrata (tund 89), mis rong läheb järgmisena (tund 87) (3) → sõnad (3) → kõne pagariärisse 2× (9) → mõtteküsimused (3) → 1. KATSE: telli kook (3) → Märka (4) → lüngad (5) → hääldusnurk: kooki või koogi? (3) → eksaminurk R1 (5) → paaris: kaks poodi (5) → TELLIMUS TELEFONIS VARJATUD INFOGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'kõne → 1. katse → Märka → lüngad → tellimus telefonis → väljumine; eksaminurk R1, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'pagariäri asemel päris koht: õppija valib päris poe, apteegi või kohviku, mida ta tunneb; õpetaja on müüja ja ütleb, mis on täna otsas.',
  extra: 'paar teeb tellimuse teist korda, nüüd e-kirjana: kolm lauset, mis on tellitud, millal ja kuidas klient maksab.',
  errors: ['„Kas teil on kook?” → Kas teil on kooki? (küsimus: osastav)', '„Siis ma võtan ühe kooki” → ühe koogi (terve asi)', '„Kook on otsa” → Kook on otsas', '„Kui kaua see võtab?” → Kui kaua see aega võtab?'],
};
const P093 = {
  goal: 'õppija loeb lühikest lugu ja vastab küsimustele, seob lauseid ajasõnadega (kõigepealt, siis, pärast seda, lõpuks) ja paneb nende järel tegusõna kohe teiseks (Kõigepealt sõitsin ma …), ütleb põhjuse ja tulemuse (sest, seepärast) ning kirjutab loo oma esimesest päevast (40–60 sõna, eksaminurk W2b).',
  core: 'Mäletad? suuliselt: mis oli poes otsas ja mida sa võtsid hoopis (tund 92), kelle sa kutsusid (tund 91), mida sa küsisid telefonis üle (tund 89) (3) → sõnad (3) → pilt: mis läks valesti? (1) → lugu „Vale klass” (10) → mõtteküsimused (4) → 1. KATSE: kaks lauset (3) → Märka (4) → lüngad (5) → hääldusnurk: kus on paus? (3) → paaris: minu esimene päev (5) → EKSAMINURK W2b: MINU LUGU (12) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'lugu → 1. katse → Märka → lüngad → minu lugu → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'esimese päeva asemel üks naljakas või raske päev Eestis (pood, arst, buss); õppija toob pildi telefonist ja jutustab selle järgi.',
  extra: 'õppija kirjutab sama loo teise inimese silmade läbi (õpetaja, kolleeg, naaber) — kolm lauset, kus on kõigepealt, seepärast ja lõpuks.',
  errors: ['„Kõigepealt ma sõitsin” → Kõigepealt sõitsin ma (tegusõna teiseks)', '„Lõpuks ma jõudsin õiges klassis” → Lõpuks jõudsin ma õigesse klassi (kuhu?)', '„sest seepärast” ühes lauses → üks neist', '„Ma ei saanud midagi aru” → Ma ei saanud millestki aru / Ma ei saanud aru'],
};
const P094 = {
  goal: 'õppija loeb kolme lühikest kõnet ja leiab, millisest kõnest lause on, vastab viisakatele lausetele kursuse õhtul (eksaminurk R1), ütleb kõne teema seestütlevas (oma tööst, perest, linnast, vabast ajast), teeb kõne plaani (kõigepealt, teiseks, näiteks, kokkuvõtteks), räägib 1,5–2 minutit märksõnade järgi ilma paberilt lugemata ja kirjutab kaaslasele tema kõnest ilma antud alguseta.',
  core: 'Mäletad? suuliselt: mis juhtus sinu esimesel päeval (tund 93), mis oli poes otsas (tund 92), kelle sa kutsusid külla (tund 91) (2) → sõnad (3) → kolm kõnet (8) → mõtteküsimused (3) → 1. KATSE: 30 s endast (2) → Märka (4) → lüngad (4) → hääldusnurk: kus on rõhk? (3) → eksaminurk R1: laused õhtul (5) → paaris: pilt ja küsimused (5) → KAKS MINUTIT MINUST (12) → kiri kaaslasele (4) → väljumine: 30 s (2) → kodutöö ja enesekontroll (2).',
  short: 'kolm kõnet → 1. katse → Märka → lüngad → kaks minutit minust → väljumine; eksaminurk R1, kiri kaaslasele, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'rühmas „kõnede ring”: igaüks räägib kaks minutit, kaks kuulajat küsivad, kolmas paneb aja kirja; üks-ühele salvestab õppija kõne telefoni ja kuulab koos õpetajaga üle.',
  extra: 'õppija räägib sama kõne teist korda 30 sekundit lühemalt — ainult kolm märksõna, üks näide ja kokkuvõte.',
  errors: ['„Ma räägin minu töö” → Ma räägin oma tööst (millest? -st)', '„Teiseks ma töötan” → Teiseks töötan ma', '„Kokkuvõttes” → Kokkuvõtteks', 'kõne loetakse paberilt → ainult viis märksõna'],
};
const P095 = {
  goal: 'kontroll 19: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 18; kirjutamine on tunni 91 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimine paaris (kaks pilti, igaüks kirjeldab oma pilti, siis küsib õpetaja), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 91 külma ülesande kutset ja kontrolli kutset ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse vastus ühe sõna järgi, mitte olukorra järgi', 'kirjutamisel puudub „mis ajaks vastata” või aeg on vales vormis (laupäev → laupäeval)', 'rääkimisel „Kõigepealt ma …” → Kõigepealt … ma (tegusõna teiseks), „Kas teil on kook?” → kooki'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 091 listening → writing: an invitation (cold task, the L2 corner, dictation, a classmate answers)
  'a2-091': retire(OLD['a2-091'], {
    title: 'Kutse ja vastus',
    canDo: 'Ma saan raadiovestlusest aru, kuidas kutsuda, kirjutan sõbrale kutse (mis, millal, kus ja mis ajaks vastata) ja vastan kutsele viisakalt.',
    teacherPage: P091,
    discover: [
      half(teach(tag(v6(B.writing('091_d_cold', 'Proovi kohe: sinu kutse.', 'Sul on laupäeval sünnipäev. Kutsu kolleeg külla.', [3, 4]), { lines: 4 }), { task: 'W03', level: 3 }),
      `${planNote(P091)}\n\nMOODULI KÜLM ÜLESANNE (3–4 min, enne sõnu ja reeglit): õpilane kirjutab ilma abita 3–4 lauset. Õpetaja ei aita ega paranda. Pane kirja kolm märget: kas kutses on mis, millal ja kus; kas on öeldud, mis ajaks vastata (neljapäevaks, mitte „neljapäeval”); kas palve on vormis Kas sa saad + da-vorm (Kas sa saad tuua …?). Kontrolli 19 kirjutamine (soolaleivapidu uues korteris) on selle paralleel (sama žanr, uus pidu, samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('091_d_vocab', 'Tunni sõnad.', ['kutse — приглашение', 'kutsuma — приглашать', 'külaline — гость', 'pidu — праздник', 'vastama — отвечать', 'kahjuks — к сожалению', 'kindlasti — обязательно', 'kaasa võtma — брать с собой', 'tooma — приносить', 'kohtumiseni — до встречи']),
        { review: ['sobima', 'unustama', 'tasuta'] }), { topic: ['kutse', 'kutset', 'kutsuma', 'kutsun', 'kutsu', 'külaline', 'külalist', 'külla', 'pidu', 'peole', 'sünnipäev', 'vastama', 'vasta', 'vastata', 'kahjuks', 'kindlasti', 'tooma', 'tuua', 'kohtumiseni', 'neljapäevaks', 'reedeks', 'õhtuks', 'soolaleivapidu', 'hoovipidu', 'hoovipeo', 'vestlusgruppi', 'piisavalt', 'kolis'] })),
      twice(teach(tag(B.examListen('091_d_radio', 'Eksaminurk: raadio ja hoovipidu.', 'Kuula raadiovestlust kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Kristi: Tere, kuulajad! Täna räägime pidudest ja kutsetest. Stuudios on Martin, kes teeb igal suvel oma maja hoovipeo. Tere, Martin!',
        'Martin: Tere! Jah, meie majas elab nelikümmend peret ja juba viis aastat on meil augustis hoovipidu.',
        'Kristi: Kuidas sa naabreid kutsud?',
        'Martin: Kõigepealt panen trepikojas uksele kutse. Siis kirjutan ka maja vestlusgruppi. Kutses on alati kirjas, mis päeval ja mis kell pidu on ja mis ajaks tuleb vastata. Kui kellelegi kuupäev ei sobi, siis ta kirjutab mulle.',
        'Kristi: Miks on vastus nii tähtis?',
        'Martin: Sest ma pean teadma, mitu inimest tuleb. Ma palun vastata neljapäevaks, siis jõuan reedel toitu osta. Eelmisel aastal vastas ainult pool maja, aga tulid kõik! Toitu ei olnud piisavalt.',
        'Kristi: Oi! Kas pidu maksab midagi?',
        'Martin: Ei, pidu on tasuta. Aga igaüks toob midagi kaasa: salatit, kooki või mahla. Ma kirjutan kutsesse ka palve: kas sa saad tuua oma tooli? Hoovis ei ole nii palju toole.',
        'Kristi: Kas kõik naabrid tulevad hea meelega?',
        'Martin: Mitte kõik. Mõni ütleb: kahjuks ma ei saa tulla, sest ma olen maal või tööl. See on täiesti normaalne. Aga tihti tulevad ka need, kes alguses ütlesid ei.',
        'Kristi: Mis on sinu nõuanne kuulajatele, kes tahavad oma peo teha?',
        'Martin: Kirjuta lühike kutse ja ära unusta kellaaega. Ja kutsu ka uued naabrid! Eelmisel aastal tuli peole üks pere, kes kolis majja alles nädal enne pidu. Nüüd on nad meie head sõbrad.',
        'Kristi: Ja kui naaber tahab tulla, aga ta ei saa kohe vastata?',
        'Martin: Siis ta kirjutab lihtsalt: ma ei tea veel, ma kinnitan reedeks. See sobib mulle. Peaasi, et ma tean enne laupäeva, mitu inimest tuleb.',
        'Kristi: Aitäh, Martin! Head pidu!',
      ], [
        ['Martini majas on hoovipidu igal suvel.', true],
        ['Martin kutsub naabreid ainult telefoniga.', false],
        ['Martin tahab vastust neljapäevaks.', true],
        ['Eelmisel aastal oli peol liiga palju toitu.', false],
        ['Martin palub naabritel oma tool kaasa võtta.', true],
        ['Kõik naabrid tulevad alati peole.', false],
        ['Martini arvates ei tohi kutses kellaaeg puududa.', true],
        ['Uus pere ei tulnud eelmisel aastal peole.', false],
        ['Naaber võib oma vastuse kinnitada ka reedeks.', true],
      ], 'g_listen'), { harno: 'L2', task: 'L05', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 2. osas (raadiovestlus ≈ 2 min, õige või vale, kaks korda), 9 min, ilma abita. Kuulamisstrateegia (laused enne): „Loe enne laused. Kuula, kas see on nii või mitte. Pane tähele sõnu ei, mitte, ainult, kõik.” Võti: õige, vale, õige, vale, õige, vale, õige, vale, õige. Neli lauset ei ole vestluses samade sõnadega (toitu ei olnud piisavalt → ei olnud liiga palju; ära unusta kellaaega → kellaaeg ei tohi puududa). Siis loe stsenaariumist laused „vastata neljapäevaks”, „kas sa saad tuua oma tooli?”, „kahjuks ma ei saa tulla, sest …” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: sobima (tund 82), unustama (tund 78), tasuta (tund 86). Uus salvestus (091_d_radio); vanad 091_d_ene, 091_d_clips, 091_p_radio ja 091_t_answers jäävad alles.'), true),
      half(teach(tag(B.dictation('091_p_dict', 'Etteütlus: kutse.', 'Kuula kutse lauseid kaks korda. Kirjuta need vihikusse.', [
        'Mul on laupäeval sünnipäev.',
        'Pidu algab kell seitse õhtul.',
        'Palun vasta mulle neljapäevaks.',
        'Kas sa saad salatit tuua?',
        'Kahjuks ma ei saa tulla, sest olen haige.',
      ], 5), { task: 'L08', level: 3 }),
      'Etteütlus, 4 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: laupäeval (ä, -l), sünnipäev (ü, ä), neljapäevaks (-ks), salatit tuua (osastav, ua), kahjuks (hj). Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.')),
      half(B.notice('091_d_notice', 'Märka: laupäeval või neljapäevaks?', [
        'Millal? Pidu on **laupäeval** kell seitse. **Õhtul** tulen ma.',
        'Mis ajaks? Palun vasta **neljapäevaks**. Kook on valmis **õhtuks**.',
        'Palve: Kas sa saad **tuua** salatit? Kas sa saad **vastata**? (saama + da-vorm)',
        'Ei saa: Kahjuks ma **ei saa** tulla, **sest** ma sõidan Tartusse.',
        'Vene keeles „ответь до четверга” — eesti keeles vasta neljapäevaks (mis ajaks? -ks).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('091_p_gaps', 'Millal? Mis ajaks?', 'Mõtle olukorrale. Kirjuta päev, palve või põhjus.', [
        'Sa kutsud sõpra sünnipäevale. Pidu on [laupäeval] kell seitse. (laupäev)',
        'Sa tahad teada, kes tuleb. Palun vasta [neljapäevaks]! (neljapäev, mis ajaks?)',
        'Sa küpsetad kooki. Kook peab olema valmis [õhtuks]. (õhtu, mis ajaks?)',
        'Sa tuled peole hilja. Ma tulen [õhtul] pärast tööd. (õhtu, millal?)',
        'Sul on vaja abi. Kas sa saad salatit [tuua]? (tooma)',
        'Sa kirjutad sõbrale. Kas sa saad mulle reedeks [vastata]? (vastama)',
        'Sinu sõber ei leia maja. Kas sa saad mulle [helistada]? (helistama)',
        'Sa ei saa peole minna. Kahjuks ma [ei saa] tulla. (saama, eitus)',
        'Sa ütled põhjuse: Ma ei tule, [sest] ma olen haige. (miks?)',
        'Sinu kord: Ma kutsun sõbra külla [esmaspäeval|teisipäeval|kolmapäeval|neljapäeval|reedel|laupäeval|pühapäeval] … (sinu päev)',
      ], '', 'half'), { task: 'G08' })),
      half(teach(tag(v6(B.gaps('091_p_pron', 'Hääldusnurk: õ või ä?', 'Kuula sõna. Kirjuta puuduv täht ja korda.', [
        'Sõber kutsub: s[õ]ber',
        'Pidu on p[ä]rast tööd.',
        'Tule [õ]htul!',
        'See on v[ä]ga tore.',
        'K[õ]ik on oodatud.',
        'Vastus on t[ä]htis.',
        'Sinu kord: ütle ja kirjuta üks oma sõna, kus on õ või ä: [õ|ä]',
      ], '', 'half', 'g_notice'), { pronunciation: 'õ ja ä' }), { task: 'L04', fluency: true }),
      'Hääldusnurk, 3 min, õ ja ä: ütle iga sõna (sõber, pärast, õhtul, väga, kõik, tähtis); õpilane kirjutab puuduva tähe ja kordab sõna. Võti: õ, ä, õ, ä, õ, ä. õ on suu keskel, huuled ei ole ümarad (õhtu, sõber); ä on suu lahti, keel all (väga, pärast). Siis varjutamine: loe „Õhtul pärast tööd sõidan ma sõbra juurde.”, õpilane räägib kohe kaasa, kaks korda. Lõpus „Sinu kord”: õpilane ütleb ühe oma sõna õ või ä-ga ja kutsub õpetaja õhtul külla (Tule õhtul meile!).')),
      teach(tag(B.rolecards('091_p_pair', 'Paaris: kutse telefonis.', 'A kutsub, B ei saa. Leidke teine päev. Vahetage.',
        'Sina kutsud. Sul on reedel kell kuus väike pidu. Helista B-le ja kutsu ta. Kui B ei saa, paku teine päev. Ütle, mis ajaks ta peab vastama.',
        'Sina vastad. Reedel sa ei saa: sul on trenn. Ütle põhjus (Kahjuks ma ei saa, sest …). Laupäeval sobib. Küsi, mida kaasa võtta. Vahetage: nüüd kutsud sina.',
        [], []), { task: 'S04', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja on B; siis vahetus). Valmis lauseid ei ole: A kutsub ise (Tule reedel kell kuus meile!), B keeldub põhjusega ja pakub teise päeva (Kahjuks ma ei saa, sest mul on trenn. Aga laupäeval sobib.), A ütleb tähtaja (Palun vasta neljapäevaks.). Paranda ainult -l / -ks (reedel, neljapäevaks) ja ei saa. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('091_t_party', 'Kutse kursusekaaslasele.', 'Kirjuta kaaslasele kutse, 30–40 sõna.', 'kutse', {
        situation: 'Sul on pidu: sünnipäev, uus korter või õhtu sõpradega. Kutsu kursusekaaslane. Kaaslane loeb kutset ja vastab sulle.',
        points: ['mis pidu ja miks', 'millal ja kus', 'mis ajaks vastata (…-ks)', 'üks palve (Kas sa saad …?)'],
        words: [30, 40],
      }), {
        taskType: 'message', peerReply: true, realAddressee: 'kursusekaaslane, kes loeb kutset ja vastab',
        support: ['Tere, …! Mul on … pidu.', 'Pidu on …-l kell …', 'Palun vasta mulle …-ks!'],
        stretch: 'Lisa, mida külaline võib kaasa võtta.',
      }), { task: 'W02', main: true, level: 4 }),
      'Põhiülesanne, 10 min, igaüks ise. Sama vorm kui Harno A2 kirjutamise 2. osa (kutse, punktid, vähemalt 30 sõna). Õpilane valib ise oma peo ja kirjutab: pöördumine, mis ja miks, millal ja kus (laupäeval kell kuus, minu kodus), mis ajaks vastata (neljapäevaks), üks palve (Kas sa saad … tuua?), lõpp (Kohtumiseni!). Siis kaaslase vahetus (mooduli kaaslase vastus): lehed liiguvad, kaaslane loeb kutset ja vastab järgmises plokis. Üks-ühele: õpetaja on kaaslane ja vastab päriselt. Kontrolli: -l / -ks, saama + da-vorm. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida kaasa võtta.'),
      half(teach(tag(v6(B.writing('091_t_reply', 'Vasta kaaslase kutsele.', 'Loe kaaslase kutset. Vasta 2–3 lausega.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R14', level: 3 }),
      'Kaaslase kutse kui lugemistekst, 3 min: õpilane loeb kutse ja vastab ilma valmis lauseteta — kas ta tuleb (Aitäh! Ma tulen hea meelega.) või mitte (Kahjuks ma ei saa, sest …), ja küsib ühe asja, mis kutsest puudu on (Mis kell pidu algab?). Kui küsimus tekib, on kutses punkt puudu — see on kirjutajale tagasiside.')),
      half(homeTask(teach(tag(B.speaking('091_t_home', 'Kodus: kutse häälsõnumina.', 'Kutsu üks sõber päriselt. Salvesta 45 sekundit. Harjuta → moodul 19.', [
        'Kes räägib? Mis pidu, millal ja kus? Mis ajaks vastata? Mida kaasa võtta?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija jätab ühele päris sõbrale või pereliikmele eestikeelse häälsõnumi (Tere, siin … Mul on … Palun vasta …-ks!) ja salvestab selle ka endale. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 19: laupäeval / neljapäevaks, Kas sa saad + da-vorm, ei saa, sest (10 min); kirjuta etteütluse üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('091_t_exit', 'Väljumine: parem lause.', 'Paranda üks lause oma kutses. Mida kaaslane küsis?', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('091_t_self', ['Saan raadiovestlusest aru, mis ajaks vastata ja mida tuua.', 'Kirjutan: Pidu on laupäeval. Palun vasta neljapäevaks.', 'Kaaslane saab mu kutsest kõigest aru ja vastab.'], 'Tund 91 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas kutses oli kõik olemas. Õpilane kirjutab ühe lause (… -ks) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 092 listening → speaking: an order changes (the R1 corner, phone, hidden information)
  'a2-092': retire(OLD['a2-092'], {
    title: 'Kook on otsas',
    canDo: 'Ma helistan poodi või pagariärisse, tellin, saan aru, mis on otsas, võtan hoopis teise asja ja kontrollin tellimuse üle.',
    teacherPage: P092,
    discover: [
      teach(tag(v6(B.vocab('092_d_vocab', 'Tunni sõnad.', ['müüja — продавец', 'tellima — заказывать', 'tellimus — заказ', 'otsas — закончился', 'tükk — кусок', 'värske — свежий', 'järele tulema — прийти за', 'kohale tooma — доставлять', 'kokku — всего', 'valmis — готов']),
        { review: ['helistama', 'aeglaselt', 'kordama'] }), { topic: ['pagariäri', 'pagariärisse', 'tellima', 'tellimus', 'tellimuse', 'tellimust', 'otsas', 'hoopis', 'kohupiimakook', 'kohupiimakoogi', 'õunakook', 'õunakooki', 'kringel', 'kringlit', 'kringli', 'kooki', 'koogi', 'leiba', 'leiva', 'kohaletoomine', 'järele', 'värsket', 'Kask', 'Mesi'] }), planNote(P092)),
      twice(teach(tag(B.listening('092_d_callb', 'Kõne pagariärisse.', 'Kuula kõnet pagariärisse kaks korda. Kirjuta lünka sõna või number.', [
        'Müüja: Pagariäri Mesi, tere! Kuidas saan aidata?',
        'Andres: Tere! Mul on laupäeval töö juures väike pidu. Kas teil on õunakooki?',
        'Müüja: Kahjuks on õunakook sel nädalal otsas. Meil on kohupiimakook ja kringel.',
        'Andres: Siis võtan hoopis ühe kohupiimakoogi. Kas teil on ka värsket kringlit?',
        'Müüja: Jah, on. Kringel maksab kuusteist eurot.',
        'Andres: Hästi, siis ma võtan ühe kringli ka. Kui palju see kokku maksab?',
        'Müüja: Kohupiimakook on kakskümmend eurot, kokku kolmkümmend kuus eurot.',
        'Andres: Kui kaua tellimus aega võtab?',
        'Müüja: Kooki tuleb tellida kaks päeva ette. Laupäevaks on kõik valmis. Kas te tulete ise järele?',
        'Andres: Kas te toote ka kohale?',
        'Müüja: Kohaletoomine maksab viis eurot. Üle viiekümne euro toome tasuta.',
        'Andres: Siis tulen ise. Vabandust, kas te saate korrata, mis kell te laupäeval avate?',
        'Müüja: Laupäeval oleme avatud kella üheksast kolmeni. Palun öelge aeglaselt oma nimi ja telefoninumber.',
        'Andres: Andres Kask. Viis-üks, neli-neli, kaks-kaks, null-üheksa.',
        'Müüja: Kas ma sain õigesti aru: üks kohupiimakook ja üks kringel, laupäeval kella üheksast kolmeni? Kui teil on küsimusi, helistage meile.',
        'Andres: Jah, täpselt. Aitäh abi eest!',
      ], ['Õunakook on sel nädalal [otsas].', 'Andres võtab hoopis [kohupiimakoogi|kohupiimakook|ühe kohupiimakoogi].', 'Kringel maksab [16|kuusteist] eurot.', 'Tellimus maksab kokku [36|kolmkümmend kuus] eurot.', 'Kooki tuleb tellida [kaks|2] päeva ette.', 'Kohaletoomine maksab [5|viis] eurot.', 'Andres tuleb tellimusele ise [järele].', 'Laupäeval on pagariäri lahti kella [kolmeni|15].', 'Andrese perekonnanimi on [Kask].', 'Andrese number on [5144 2209|51442209].'], 'g_listen'), { task: 'L07', level: 3 }),
      'Tunni sisend, 9 min, ilma abita: telefonikõne (≈ 1,5 min, lühivastused 1–2 sõna või number, kaks korda). Kuulamisstrateegia (laused enne): „Loe enne laused. Mis puudub: hind, aeg, nimi või number? Kirjuta numbrid numbritega.” Võti: otsas, kohupiimakoogi, 16, 36, kaks, 5, järele, kolmeni, Kask, 5144 2209. Siis loe stsenaariumist küsimused ja otsused (Kas teil on õunakooki? — Siis võtan hoopis ühe kohupiimakoogi. Kas teil on värsket kringlit? — Siis ma võtan ühe kringli.) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: helistama (tund 84), aeglaselt (tund 88), kordama (tund 89). Uus salvestus (092_d_callb); vanad 092_d_jaan ja 092_p_piret jäävad alles.'), true),
      teach(tag(B.truefalse('092_d_callq', 'Kas see on õige?', 'Mõtle kõnele. Kas lause on õige või vale?', [
        ['Andres võtab kohupiimakoogi, sest õunakooki ei ole.', true],
        ['Kohaletoomine on Andrese tellimusele tasuta.', false],
        ['Andres ei kuulnud kellaaega ja palus korrata.', true],
        ['Lõpus saadab müüja Andresele arve.', false],
      ], 'full', 'g_listen'), { task: 'R06', level: 3 }),
      'Neli väidet mõtte kohta, 3 min. Võti: õige, vale, õige, vale. Vastus ei ole kõnes sama sõnaga: tellimus on 36 eurot, alla viiekümne toomine maksab → kohaletoomine ei ole tasuta; lõpus kordab müüja tellimuse, arvest ei räägita.'),
      half(teach(tag(B.speaking('092_d_try', 'Proovi: telli kook.', 'Helista pagariärisse. Telli kook pühapäevaks.', [
        'Õpetaja on müüja. Sinu kook võib olla otsas. Mida sa siis teed?',
      ], [30, 45]), { task: 'S04', level: 3, fluency: true }),
      '1. KATSE enne Märka-kasti (3 min, test-teach-test): õpetaja on müüja ja ütleb kohe, et šokolaadikook on otsas. Õpilane tellib ilma abita. Õpetaja kirjutab tahvlile kaks asja, mida õpilane ei osanud öelda (nt „Kas teil on kook?”, „Siis ma võtan kringel”). Põhiülesanne (tellimus telefonis) on 2. katse — pärast lünki parandab õpilane need ise (Kas teil on kooki? Siis võtan hoopis ühe kringli.).')),
      half(B.notice('092_d_notice', 'Märka: kooki või koogi?', [
        'Küsimus ja eitus: Kas teil on **kooki**? **leiba**? **kringlit**? — Kooki **ei ole**.',
        'Üks terve asi: Siis ma võtan ühe **koogi**, ühe **leiva**, ühe **kringli**.',
        'Otsas: Õunakook on **otsas**. Siis võtan **hoopis** kringli.',
        'Hind ja aeg: Kui palju see **maksab**? Kui kaua see aega **võtab**?',
        'Vene keeles „возьму один торт” — eesti keeles võtan ühe koogi (terve asi).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('092_p_gaps', 'Kooki või koogi?', 'Sa oled poes. Kirjuta sõna õiges vormis.', [
        'Sa oled pagariäris. Kas teil on täna [kooki]? (kook)',
        'Sa tahad võileibu teha. Kas teil on värsket [leiba]? (leib)',
        'Sa küsid kohvikus magusat saia: Kas teil on [kringlit]? (kringel)',
        'Müüja ütleb sulle: Kahjuks õunakooki täna [ei ole]. (olema, eitus)',
        'Kook on olemas, sa võtad terve. Siis ma võtan ühe [koogi]. (kook)',
        'Sa ostad hommikuks ühe pätsi. Ma võtan ühe [leiva]. (leib)',
        'Poes ei ole enam piima. Piim on [otsas]. (lõppenud)',
        'Õunakooki ei ole. Siis võtan [hoopis] kohupiimakoogi. (teine valik)',
        'Sa tahad teada hinda. Kui palju see [maksab]? (maksma)',
        'Sinu kord: Poes küsin ma: Kas teil on [leiba|kooki|kringlit|piima|saia|kohvi|teed|juustu|õunu|pirukat] …? (sinu ost)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.choice('092_p_pron', 'Hääldusnurk: kooki või koogi?', 'Kuula: kas küsimus või terve asi? Vali ja korda.', [
        ['Sõna 1', 'kooki', 'koogi', 'kook'],
        ['Sõna 2', 'leiba', 'leiva', 'leib'],
        ['Sõna 3', 'kringlit', 'kringli', 'kringel'],
        ['Sõna 4', 'tükki', 'tüki', 'tükk'],
      ], 'half', 'g_notice'), { pronunciation: 'välted ja k / g' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, välted ja k / g: ütle igast reast võtmes oleva sõna (kooki, leiba, kringlit, tükki); õpilane valib ja kordab. kooki on pikk ja tugev (kk), koogi on lühem ja pehme (g); leiba — leiva (b → v); tükki (pikk kk) — tüki. Poes kuuleb müüja just sellest, kas sa küsid (kooki?) või võtad (koogi). Siis varjutamine: loe „Kas teil on kooki? Siis võtan ühe koogi.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.cloze('092_p_r1b', 'Eksaminurk: mida öelda?', 'Loe lühikesi vestlusi. Vali igasse lünka sobiv lause.', 'Kuus lühikest vestlust', [
        'Müüja: Kas soovite veel midagi?',
        'Sina: {*Ei, aitäh, see on kõik.|Jah, palun, see on kõik.|Palun väga, see on kõik.}',
        '',
        'Kolleeg: Aitäh, et sa mind aitasid!',
        'Sina: {*Pole tänu väärt!|Pole viga!|Palun vabandust!}',
        '',
        'Naaber: Vabandust, ma tulin hiljaks.',
        'Sina: {*Pole hullu!|Pole tänu väärt!|Head isu!}',
        '',
        'Müüja: Kahjuks on õunakook otsas.',
        'Sina: {*Mis teil veel on?|Kus teil veel on?|Kes teil veel on?}',
        '',
        'Telefonis: Vabandust, ma ei kuulnud hästi.',
        'Sina: {*Ma ütlen veel kord.|Ma kuulan veel kord.|Ma vastan homme.}',
        '',
        'Sõber: Head nädalavahetust!',
        'Sina: {*Aitäh, sulle ka!|Palun, sulle ka!|Tere, sulle ka!}',
      ], 'g_read'), { harno: 'R1', task: 'R01', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 1. osas (igapäevased väljendid ja viisakus, kuus lünka, kolm valikut), 5 min, ilma abita. Lugemisstrateegia: „Loe enne, kes räägib ja kus. Siis mõtle: mida sina päriselt ütleksid?” Võti: Ei, aitäh, see on kõik · Pole tänu väärt! · Pole hullu! · Mis teil veel on? · Ma ütlen veel kord · Aitäh, sulle ka! Valed vastused on samuti viisakad laused, aga teise olukorra jaoks (Pole viga! — vabandusele; Pole tänu väärt! — tänule). Küsi pärast: kus ja kellele nii öeldakse?'),
      teach(tag(B.rolecards('092_p_cards', 'Paaris: kaks kohta.', 'Küsige teineteiselt. Kirjutage vastused üles. Vahetage.',
        'Sina küsid pagariäri kohta: Mis kell see on avatud? Kas neil on kringlit? Kui palju kook maksab? Kas nad toovad kohale? Sinu kaart B jaoks: kohvik Kuu, Tamme tee 4, avatud iga päev kell 9–21, kook 4 eurot tükk, supp 5 eurot, kohale ei too.',
        'Sina küsid kohviku kohta: Kus see on? Mis kell see on avatud? Kui palju supp maksab? Kas nad toovad kohale? Sinu kaart A jaoks: pagariäri Mesi, avatud E–L kell 8–18, kringel 16 eurot, kook 20 eurot, üle 50 euro toovad tasuta, täna on õunakook otsas.',
        [], []), { task: 'S05', level: 3 }),
      'Paaristöö tunnis, 5 min, varjatud infoga (üks-ühele: õpetaja on B). Õpilane küsib kõik küsimused ja kirjutab vastused vihikusse. Võti A jaoks: kohvik Kuu on Tamme tee 4, avatud iga päev 9–21, kook 4 eurot tükk, supp 5 eurot, kohale ei too; B jaoks: pagariäri on avatud E–L 8–18, kringel 16 eurot (Jah, neil on kringlit.), kook 20 eurot, üle 50 euro toovad tasuta, õunakook on täna otsas. Paranda ainult küsimus osastavaga (Kas neil on kringlit?) ja otsas. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('092_t_call', 'Telefonis: tellimus muutub.', 'A tellib telefonis, B on müüja. Siis vahetage.',
        'Sul on pühapäeval sünnipäev ja 12 külalist. Helista pagariärisse ja telli üks suur kook ja kaks kringlit pühapäevaks kella kaheteistkümneks. Küsi hinda ja kas nad toovad kohale. Lõpus korda tellimus üle.',
        'Sa töötad pagariäris. Šokolaadikook 24 eurot, kohupiimakook 20 eurot, kringel 16 eurot. Pühapäeval on pood avatud kella kümnest kaheni. Üle 50 euro tood tasuta. Küsi kliendi nime ja telefoninumbrit.',
        [], []), {
        taskType: 'phone', hiddenInfo: true,
        support: ['Kas teil on …?', 'Siis ma võtan hoopis …', 'Kas ma sain õigesti aru: …?'],
        stretch: 'Küsi lõpus, kas saad kaardiga või arvega maksta.',
      }), { task: 'S10', main: true, level: 4 }),
      'Põhiülesanne = 2. KATSE, 12 min, paaris (üks-ühele: õpetaja on müüja; siis vahetus). A ja B ei näita kaarti. A küsib (Kas teil on šokolaadikooki? Kui palju see maksab? Kas te toote kohale?), B vastab kaardi järgi ja küsib nime ja numbri. A kordab lõpus tellimuse üle (Kas ma sain õigesti aru: üks šokolaadikook ja kaks kringlit, pühapäeval kell kaksteist?). VARJATUD INFO (ütle alles siis, kui paar on lõpetanud; kaartidel seda ei ole): „Pagariäri müüja helistab tagasi: šokolaadikook on otsas ja pühapäeval auto ei sõida!” A valib hoopis teise koogi (Siis võtan hoopis ühe kohupiimakoogi.) ja ütleb, kuidas ta koogi kätte saab (Siis tulen ise järele.). Võrdle 1. katsega: kas „Kas teil on kooki?” ja „ühe koogi” tulevad nüüd ise? Paranda ainult osastav küsimuses, terve asi otsuses ja hoopis. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: maksmise küsimus.'),
      half(homeTask(teach(tag(B.speaking('092_t_home', 'Kodus: minu ost.', 'Küsi poes üks asi eesti keeles. Harjuta → moodul 19.', [
        'Mida sa küsisid? Mis oli olemas või otsas? Mida sa võtsid? Räägi 45 sekundit.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija küsib päris poes, apteegis või kohvikus ühe asja eesti keeles (Kas teil on …? Siis ma võtan …) ja räägib salvestuses, mis juhtus. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 19: kooki / koogi, leiba / leiva, otsas, hoopis (10 min).'))),
      half(exitCheck(tag(B.speaking('092_t_exit', 'Väljumine: mis muutus?', 'Ütle 30 sekundiga: mis oli otsas ja mida sa võtsid?', [
        'Mis oli otsas? Mida sa võtsid hoopis? Kuidas sa koogi kätte saad?',
      ], [30, 45], '', 'g_use'), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('092_t_self', ['Saan kõnest aru, mis on otsas, hind ja aeg.', 'Ütlen: Kas teil on kooki? Siis võtan ühe koogi.', 'Tellin telefonis ja kontrollin tellimuse üle.'], 'Tund 92 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (müüja) ütleb, kas tellimus oli selge. Õpilane kirjutab ühe lause (Siis võtan hoopis …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 093 reading → writing: my first day (the R4 corner, a story)
  'a2-093': retire(OLD['a2-093'], {
    title: 'Minu esimene päev',
    canDo: 'Ma loen lühikest lugu ja kirjutan oma loo: kõigepealt, siis, pärast seda, lõpuks — ja miks see oli raske või naljakas.',
    teacherPage: P093,
    discover: [
      teach(tag(v6(B.vocab('093_d_vocab', 'Tunni sõnad.', ['kartma — бояться', 'tunne — чувство', 'naerma — смеяться', 'juhtuma — случаться', 'vale — неправильный', 'õige — правильный', 'kõigepealt — сначала', 'pärast seda — после этого', 'lõpuks — наконец', 'seepärast — поэтому']),
        { review: ['unustama', 'korrus', 'proovima'] }), { topic: ['närvis', 'hirm', 'hirmu', 'naerma', 'naersid', 'juhtuma', 'juhtus', 'vale', 'valesse', 'õige', 'õigesse', 'kõigepealt', 'pärast seda', 'lõpuks', 'seepärast', 'naeratas', 'saksa', 'sõitsin', 'jõudsin', 'proovisin', 'unustasin'] }), planNote(P093)),
      teach(tag(B.reading('093_d_storyb', 'Lugu „Vale klass”.', 'Loe lugu. Vasta 1–3 sõnaga.', 'Vale klass', 'Esmaspäeval oli minu esimene eesti keele tund. Ma olin väga närvis. Kõigepealt sõitsin ma bussiga kesklinna. Siis läksin ma trepist kolmandale korrusele, klassi 305. Seal istus kaheksa inimest. Õpetaja naeratas ja rääkis midagi väga kiiresti. Ma proovisin aru saada, aga ma ei saanud ühestki sõnast aru. Ma istusin vaikselt viimase laua taha.\n\nPärast seda küsis õpetaja minult midagi. Ma ütlesin: „Vabandust, ma ei saa aru.” Ta vaatas mind ja küsis: „Sprechen Sie Deutsch?” See oli saksa keele tund! Kõik naersid, ka mina. Eesti keele rühm oli tol päeval teisel korrusel, sest klassis 305 oli saksa keel.\n\nLõpuks jõudsin ma õigesse klassi. Ma jäin kümme minutit hiljaks, aga keegi ei olnud pahane. Õpetaja ütles: „Tere tulemast!” Ma unustasin kogu hirmu. Nüüd vaatan ma alati klassi numbrit kaks korda.', [
        ['Mis päeval oli esimene tund?', 'esmaspäeval'],
        ['Kuidas kirjutaja kesklinna sõitis?', 'bussiga'],
        ['Mitu inimest istus klassis 305?', 'kaheksa|8'],
        ['Kuhu kirjutaja istus?', 'viimase laua taha|viimase laua juurde'],
        ['Mis keele tund oli klassis 305?', 'saksa keele|saksa keel|saksa'],
        ['Mis korrusel oli eesti keele rühm?', 'teisel|teisel korrusel'],
        ['Mida kirjutaja nüüd kaks korda vaatab?', 'klassi numbrit|numbrit|klassi number'],
      ], 'g_read'), { task: 'R15', level: 3 }),
      'Tunni sisend nagu Harno A2 lugemise 4. osas (tekst ≈ 150 sõna, küsimused teksti kohta), 10 min, ilma abita: siin lühivastused, kõrval viis valikküsimust mõtte kohta. Lugemisstrateegia (küsimused enne): „Loe enne küsimused. Siis loe lugu ja otsi vastust: mis juhtus ja miks?” Võti: esmaspäeval, bussiga, kaheksa, viimase laua taha, saksa keele, teisel, klassi numbrit. Siis joonib õpilane loos alla ajasõnad ja nende järel tegusõna (Kõigepealt sõitsin ma, Lõpuks jõudsin ma) ning sest ja seepärast — Märka-kastis teeb ta nendest reegli. Vanad sõnad: unustama (tund 78), korrus (tund 89), proovima (tund 79). Vana lugu (093_d_story, Natalja ja võõras õpik) jääb peidetuna alles.'),
      half(teach(tag(B.choice('093_d_storyq', 'Miks see juhtus?', 'Mõtle loole. Vali õige vastus.', [
        ['Miks oli kirjutaja enne tundi närvis?', 'See oli tema esimene tund.', 'Ta ei maganud öösel.', 'Ta ei leidnud kooli.'],
        ['Mida tegi kirjutaja, kui õpetaja rääkis kiiresti?', 'Ta istus maha ja kuulas.', 'Ta läks klassist välja.', 'Ta küsis kohe abi.'],
        ['Miks küsis õpetaja „Sprechen Sie Deutsch?”', 'See oli saksa keele tund.', 'Õpetaja ei rääkinud eesti keelt.', 'Kirjutaja rääkis saksa keelt.'],
        ['Miks ei olnud keegi pahane?', 'Viga oli naljakas ja kõik naersid.', 'Tund ei olnud veel alanud.', 'Õpetaja ei näinud teda.'],
      ], 'half', 'g_read'), { task: 'R02', level: 3 }),
      'Neli küsimust mõtte kohta, 4 min. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Vastus ei ole tekstis sama sõnaga (istusin vaikselt viimase laua taha → istus maha ja kuulas; vaatan alati kaks korda → vaatab klassi numbrit kaks korda).')),
      half(teach(tag(v6(B.writing('093_d_try', 'Proovi: kaks lauset.', 'Kirjuta kaks lauset oma esimesest päevast tööl või Eestis.', [2, 2]), { lines: 2 }), { task: 'W11', level: 3 }),
      '1. KATSE enne Märka-kasti (3 min, test-teach-test): õpilane kirjutab ilma abita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „Kõigepealt ma läksin …”, „ja siis ja siis”). Põhiülesanne (minu lugu) on 2. katse — pärast lünki parandab õpilane need ise (Kõigepealt läksin ma … Pärast seda … Lõpuks …).')),
      half(B.notice('093_d_notice', 'Märka: kõigepealt sõitsin ma', [
        'Järjekord: **Kõigepealt** … → **Siis** … → **Pärast seda** … → **Lõpuks** …',
        'Nende järel tuleb tegusõna kohe: Kõigepealt **sõitsin** ma bussiga. Lõpuks **jõudsin** ma klassi.',
        'Põhjus: Ma olin närvis, **sest** see oli esimene tund.',
        'Tulemus: Tund oli saksa keeles, **seepärast** ma ei saanud aru.',
        'Vene keeles „сначала я поехал” — eesti keeles kõigepealt sõitsin ma (tegusõna enne „ma”).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('093_p_gaps', 'Mis juhtus?', 'Mis järjekorras? Kirjuta ajasõna, seossõna või tegusõna.', [
        'Sa räägid oma hommikust. [Kõigepealt] jõin ma kohvi. (esimene samm)',
        'Teine samm on buss. [Siis] sõitsin ma tööle. (järgmine samm)',
        'Sa sõid lõunat. [Pärast seda] läksin ma koosolekule. (pärast lõunat)',
        'Sa jõudsid õhtul koju. [Lõpuks] jõudsin ma koju. (viimane samm)',
        'Sa sõitsid eile rongiga. Kõigepealt [sõitsin] ma Tartusse. (sõitma, eile)',
        'Sa jäid kooli hiljaks. Lõpuks [jõudsin] ma kooli. (jõudma, eile)',
        'Sa olid närvis. Ma olin närvis, [sest] see oli esimene päev. (miks?)',
        'Buss ei tulnud. Buss ei tulnud, [seepärast] läksin ma jala. (mis siis?)',
        'Õpetaja rääkis kiiresti, [seepärast] ma ei saanud aru. (mis siis?)',
        'Sinu kord: Eile hommikul [kõigepealt|siis|pärast seda|lõpuks] … ma … (sinu päev)',
      ], '', 'half'), { task: 'G07' })),
      half(teach(tag(v6(B.choice('093_p_pron', 'Hääldusnurk: kus on paus?', 'Kuula lauset. Kus õpetaja peatub? Vali ja loe kaasa.', [
        ['Lause 1', 'Ma olin närvis, | sest see oli esimene tund.', 'Ma olin | närvis, sest see oli esimene tund.', 'Ma olin närvis, sest see | oli esimene tund.'],
        ['Lause 2', 'Õpetaja rääkis kiiresti, | seepärast ma ei saanud aru.', 'Õpetaja | rääkis kiiresti, seepärast ma ei saanud aru.', 'Õpetaja rääkis kiiresti, seepärast ma | ei saanud aru.'],
        ['Lause 3', 'Kõigepealt sõitsin ma bussiga, | siis läksin trepist üles.', 'Kõigepealt | sõitsin ma bussiga, siis läksin trepist üles.', 'Kõigepealt sõitsin ma bussiga, siis läksin | trepist üles.'],
      ], 'half', 'g_notice'), { pronunciation: 'rütm ja paus' }), { task: 'L09', fluency: true }),
      'Hääldusnurk, 3 min, rütm ja paus (varjutamine): loe iga lause rahulikult, paus on enne sest, seepärast ja siis (võti: igal real esimene; lehel on järjekord segatud). Õpilane valib ja räägib siis kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (KÕIgepealt, SEEpärast, LÕpuks). Lõpus „Sinu kord”: õpilane ütleb ühe lause oma esimesest päevast pausiga enne sest.')),
      teach(tag(B.rolecards('093_p_pair', 'Paaris: minu esimene päev.', 'A jutustab oma päevast. B küsib kolm küsimust. Vahetage.',
        'Sina jutustad. Räägi umbes minut oma esimesest päevast tööl, kursusel või Eestis: kõigepealt, siis, lõpuks. Ütle, miks see oli raske või naljakas.',
        'Sina küsid. Kuula A lugu. Siis küsi kolm küsimust: Miks …? Mis siis juhtus? Kuidas sa end tundsid? Kirjuta üles üks huvitav fakt. Vahetage.',
        [], []), { task: 'S07', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpilane räägib, õpetaja küsib; siis vahetus). Valmis lauseid ei ole: A jutustab ise, B küsib kolm küsimust ja kirjutab üles ühe huvitava fakti. Paranda ainult tegusõna koht pärast ajasõna (Siis läksin ma …) ja sest / seepärast. Sellest jutust saab põhiülesande plaan. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('093_t_storyb', 'Eksaminurk: minu esimene päev.', 'Kirjuta oma lugu, 40–60 sõna.', 'jutt', {
        situation: 'Kirjuta lugu oma esimesest päevast: uues töökohas, kursusel, koolis või Eestis. Lugu läheb kursuse lehte, kursusekaaslased loevad seda.',
        points: ['mis päev see oli ja kus', 'mis juhtus (kõigepealt, siis, lõpuks)', 'miks see oli raske või naljakas (sest, seepärast)'],
        words: [40, 60],
      }), {
        taskType: 'narrative', realAddressee: 'kursusekaaslased, kes loevad lugu kursuse lehes',
        support: ['Minu esimene päev … oli …', 'Kõigepealt … ma …', 'Lõpuks … ma …'],
        stretch: 'Lõpeta lugu ühe lausega: Nüüd ma tean, et …',
      }), { harno: 'W2b', task: 'W05', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk = 2. KATSE, 12 min, igaüks ise. Sama vorm kui Harno A2 kirjutamise 2. osa teine valik (kirjeldus kolme punktiga, vähemalt 30 sõna). Õpilane kasutab paaristöö plaani: mis päev ja kus, mis juhtus järjekorras (Kõigepealt … ma, Siis … ma, Lõpuks … ma), miks (sest, seepärast). Õpetaja loeb loo ja küsib ühe küsimuse (Mis siis juhtus?). Võrdle 1. katsega: kas tegusõna tuleb nüüd ajasõna järel ise? Kontrolli: lihtminevik, tegusõna koht, sest / seepärast. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: lõpulause „Nüüd ma tean, et …”.'),
      half(homeTask(teach(tag(B.speaking('093_t_home', 'Kodus: jutusta oma lugu.', 'Jutusta lugu ilma paberita. Salvesta minut. Harjuta → moodul 19.', [
        'Kõigepealt … Siis … Pärast seda … Lõpuks … Miks see oli raske või naljakas?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija loeb parandatud loo ühe korra läbi ja jutustab siis ilma paberita, pausiga enne sest ja seepärast. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 19: kõigepealt / siis / pärast seda / lõpuks + tegusõna, sest / seepärast (10 min).'))),
      half(exitCheck(tag(v6(B.writing('093_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks lause uuesti: tegusõna pärast „kõigepealt”.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      teach(selfcheck('093_t_self', ['Saan loost aru: mis juhtus ja miks.', 'Kirjutan: Kõigepealt sõitsin ma … Lõpuks jõudsin ma …', 'Minu lugu on järjekorras ja kaaslane saab aru, miks.'], 'Tund 93 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas lugu oli selge. Õpilane kirjutab ühe lause (Lõpuks … ma …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 094 reading → speaking: two minutes about me (the R2 corner, a short talk, media log)
  'a2-094': retire(OLD['a2-094'], {
    title: 'Kaks minutit minust',
    canDo: 'Ma räägin 1,5–2 minutit oma tööst, perest, linnast või vabast ajast märksõnade järgi, ilma paberilt lugemata, ja vastan küsimustele.',
    teacherPage: P094,
    discover: [
      teach(tag(v6(B.vocab('094_d_vocab', 'Tunni sõnad.', ['kõne — речь', 'teema — тема', 'kuulama — слушать', 'paber — бумага', 'teiseks — во-вторых', 'näiteks — например', 'kokkuvõtteks — в итоге', 'huvitav — интересный', 'rääkima (millest?) — рассказывать (о чём?)', 'küsimus — вопрос']),
        { review: ['trenn', 'sõiduplaan', 'kutsuma'] }), { topic: ['kõne', 'kõnet', 'teema', 'kuulaja', 'kuulajad', 'märksõna', 'märksõnad', 'teiseks', 'näiteks', 'kokkuvõtteks', 'huvitav', 'kuulamast', 'tööst', 'perest', 'linnast', 'vabast', 'ajast', 'bussijuht', 'libedad', 'unine', 'seenesuppi', 'kindlus', 'kolledž', 'piiri', 'Narva', 'Narvas'] }), planNote(P094)),
      teach(tag(B.adsmatch('094_d_talks', 'Kolm lühikest kõnet.', 'Kelle kõnest see lause on? Kirjuta A, B või C.', [
        ['A. Minu töö', 'Tere! Täna räägin ma oma tööst. Ma olen bussijuht. Kõigepealt: minu tööpäev algab kell viis hommikul. Teiseks: töö on raske, sest teel on palju autosid ja ma pean sõitma sõiduplaani järgi. Näiteks talvel on teed libedad. Mulle meeldivad inimesed, kes ütlevad „aitäh”. Kokkuvõtteks: see on hea töö. Aitäh kuulamast!'],
        ['B. Minu vaba aeg', 'Tere! Ma räägin oma vabast ajast. Kõigepealt: kaks korda nädalas käin ma trennis, ujumas. Teiseks: laupäeviti teen ma süüa ja kutsun sõbrad külla. Näiteks eelmisel laupäeval tegin ma seenesuppi. Pühapäeval ma puhkan ja loen. Kokkuvõtteks: mu vaba aeg on lühike, aga rõõmus. Aitäh kuulamast!'],
        ['C. Minu linn', 'Tere! Täna räägin ma oma linnast. Ma elan Narvas. Kõigepealt: Narva on piiri ääres ja seal on vana kindlus. Teiseks: linnas on palju noori, sest seal on kolledž. Näiteks suvel on jõe ääres kontserdid. Talvel on linnas vaikne. Kokkuvõtteks: Narva on väike, aga huvitav linn. Tulge külla!'],
      ], [
        ['See inimene alustab tööd väga vara.', 'A'], ['Selles linnas õpib palju noori.', 'C'], ['See inimene teeb nädalavahetusel süüa.', 'B'], ['Talvel on sellel inimesel tööl raskem.', 'A'],
        ['See inimene kutsub kuulajad oma linna.', 'C'], ['See inimene käib vees sportimas.', 'B'], ['Suvel saab seal õues muusikat kuulata.', 'C'], ['See inimene loeb puhkepäeval.', 'B'],
        ['Seda inimest teevad rõõmsaks viisakad sõitjad.', 'A'],
      ]), { task: 'R08', level: 3 }),
      'Tunni sisend nagu Harno A2 lugemise 2. osas (kolm umbes 60-sõnalist teksti, laused ↔ tekstid), 10 min, ilma abita. Lugemisstrateegia (laused enne): „Loe enne lause. Mõtle: kas see on töö, vaba aeg või linn? Siis otsi tekstist.” Lause ei ole tekstis sama sõnaga (kell viis hommikul → väga vara; ujumas → vees sportimas; kontserdid jõe ääres → õues muusikat). Võti: A, C, B, A, C, B, C, B, A. Siis joonib õpilane kõnedes alla plaani sõnad (Täna räägin ma oma …-st, Kõigepealt, Teiseks, Näiteks, Kokkuvõtteks, Aitäh kuulamast!) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: trenn (tund 89), sõiduplaan (tund 87), kutsuma (tund 91).'),
      half(teach(tag(B.choice('094_d_talksq', 'Mida see tähendab?', 'Mõtle kõnedele. Vali õige vastus.', [
        ['Miks on bussijuhi töö raske?', 'Teel on palju autosid.', 'Tööpäev on lühike.', 'Sõitjad on pahased.'],
        ['Mida teeb B laupäeviti?', 'teeb süüa ja kutsub sõbrad', 'käib ujumas', 'loeb ja puhkab'],
        ['Miks on Narvas palju noori?', 'Seal on kolledž.', 'Seal on kindlus.', 'Seal on kontserdid.'],
        ['Mis on kõigis kolmes kõnes lõpus?', 'kokkuvõte', 'küsimus', 'näide'],
      ], 'half', 'g_read'), { task: 'R09', level: 3 }),
      'Neli küsimust mõtte kohta, 3 min. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Viimane küsimus on kõne plaani kohta: igal kõnel on lõpus „Kokkuvõtteks: …”.')),
      half(teach(tag(B.speaking('094_d_try', 'Proovi: räägi endast.', 'Räägi 30 sekundit oma tööst või vabast ajast.', [
        'Mis on sinu teema? Mida sa sellest ütled?',
      ], [30, 45]), { task: 'S01', level: 3, fluency: true }),
      '1. KATSE enne Märka-kasti (3 min, test-teach-test): õpilane räägib ilma abita, õpetaja hoiab aega. Õpetaja kirjutab tahvlile kaks asja, mida õpilane ei osanud (nt „Ma räägin minu töö”, ainult „ja … ja …”). Põhiülesanne (kaks minutit minust) on 2. katse — pärast lünki parandab õpilane need ise (Täna räägin ma oma tööst. Kõigepealt … Teiseks …).')),
      half(B.notice('094_d_notice', 'Märka: täna räägin ma oma tööst', [
        'Teema (millest?): Ma räägin oma **tööst**, oma **perest**, oma **linnast**, oma **vabast ajast**.',
        'Plaan: **Kõigepealt** … **Teiseks** … **Näiteks** … **Kokkuvõtteks** …',
        'Lõpp: Aitäh **kuulamast**! Kas teil on küsimusi?',
        'Vene keeles „я расскажу о своей работе” — eesti keeles ma räägin oma tööst (millest? -st).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('094_p_gaps', 'Millest sa räägid?', 'Sa pead kõnet. Kirjuta teema või plaani sõna.', [
        'Sa räägid kolleegidele oma ametist. Täna räägin ma oma [tööst]. (töö)',
        'Sa näitad pilte oma lastest. Ma räägin oma [perest]. (pere)',
        'Sa elad Tartus. Ma räägin oma [linnast]. (linn)',
        'Sa räägid hobidest. Ma räägin oma [vabast ajast]. (vaba aeg)',
        'Sa alustad kõne plaani. [Kõigepealt] räägin ma oma tööst. (1.)',
        'Sa räägid teisest asjast. [Teiseks] on mul kaks last. (2.)',
        'Sa annad näite. [Näiteks] eile käisin ma ujumas. (näide)',
        'Sa lõpetad kõne. [Kokkuvõtteks]: mulle meeldib minu töö. (lõpp)',
        'Sa ütled kuulajatele viimase lause. Aitäh [kuulamast]! (kuulama)',
        'Sinu kord: Täna räägin ma oma [tööst|perest|linnast|kodust|koolist|vabast ajast|hobist|sõbrast|reisist] … (sinu teema)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.choice('094_p_pron', 'Hääldusnurk: kus on rõhk?', 'Kuula sõna. Kus on rõhk? Vali ja ütle järele.', [
        ['kõi-ge-pealt', '1. silp', '2. silp', '3. silp'],
        ['kok-ku-võt-teks', '1. silp', '2. silp', '3. silp'],
        ['näi-teks', '1. silp', '2. silp', 'mõlemad'],
        ['kuu-la-mast', '1. silp', '2. silp', '3. silp'],
      ], 'half', 'g_notice'), { pronunciation: 'rõhk ja varjutamine' }), { task: 'G11', fluency: true }),
      'Hääldusnurk, 3 min, rõhk ja varjutamine: ütle iga sõna, õpilane valib silbi ja kordab (võti: igal real 1. silp — eesti sõnas on rõhk esimesel silbil: KÕIgepealt, KOKkuvõtteks, NÄIteks, KUUlamast). Siis varjutamine: loe „Tere! | Täna räägin ma | oma tööst. Kokkuvõtteks: | mulle meeldib minu töö. | Aitäh kuulamast!”, kriipsu kohal on paus; õpilane räägib kohe kaasa, kaks korda. Lõpus „Sinu kord”: õpilane ütleb oma kõne esimese lause.')),
      teach(tag(B.cloze('094_p_r1', 'Eksaminurk: mida öelda õhtul?', 'Loe vestlusi kursuse õhtul. Vali sobiv lause.', 'Kursuse õhtu', [
        'Õpetaja: Tere tulemast! Palun võtke istet.',
        'Sina: {*Aitäh!|Palun!|Terviseks!}',
        '',
        'Kaaslane: Täna on minu sünnipäev.',
        'Sina: {*Palju õnne!|Head teed!|Pole hullu!}',
        '',
        'Kõneleja: Kokkuvõtteks: mulle meeldib minu töö. Aitäh kuulamast!',
        'Kuulajad: {*Aitäh, see oli huvitav!|Head isu, see oli huvitav!|Vabandust, see oli huvitav!}',
        '',
        'Kaaslane: Kas ma võin sinult midagi küsida?',
        'Sina: {*Jah, muidugi!|Jah, head aega!|Jah, pole tänu väärt!}',
        '',
        'Kaaslane: Vabandust, ma astusin su jala peale.',
        'Sina: {*Pole midagi!|Pole tänu väärt!|Palju õnne!}',
        '',
        'Õpetaja: Õhtu on läbi. Head ööd!',
        'Sina: {*Head ööd, homseni!|Tere, homseni!|Aitäh, homseni!}',
      ], 'g_read'), { harno: 'R1', task: 'R03', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 1. osas (viisakad laused kursuse õhtul, kuus lünka, kolm valikut), 5 min, ilma abita. Lugemisstrateegia: „Loe, kes räägib ja mida. Mis on viisakas vastus?” Võti: Aitäh! · Palju õnne! · Aitäh, see oli huvitav! · Jah, muidugi! · Pole midagi! · Head ööd, homseni! Tund 92 harjutas poe ja telefoni lauseid, siin on õhtu ja kõne laused. Küsi pärast: kus sina nii ütled?'),
      withPicture(teach(tag(B.speaking('094_p_pair', 'Paaris: pilt ja küsimused.', 'A kirjeldab pilti üks minut. B küsib kaks küsimust.', [
        'A: Kes on pildil? Kus nad on? Mida nad teevad? Mis on laual?',
        'B: küsi kaks küsimust: Kas sina …? Miks …? Siis vahetage.',
      ], [60, 90]), { task: 'S06', level: 3, fluency: true }),
      'Paaristöö nagu Harno A2 rääkimise 1. osas (pildi kirjeldus, siis küsimused), 5 min (üks-ühele: õpilane kirjeldab, õpetaja küsib; siis vahetus). Pildil on õppija ja õpetaja laua taga, vihik on lahti, õpilane kirjutab, õpetaja näitab vihikus, laual on raamatud, kõrvaklapid ja kalender. Valmis lauseid ei ole: A kirjeldab plaaniga (Kõigepealt: pildil on … Teiseks … Näiteks …), B küsib (Kas sina kirjutad ka plaani? Miks on õpilasel kõrvaklapid?). Paranda ainult tegusõna koht pärast plaani sõna ja teema -st. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'), 'a2-068'),
    ],
    transfer: [
      teach(tag(v6(B.speaking('094_t_present', 'Kaks minutit minust.', 'Räägi 1,5–2 minutit märksõnade järgi. Siis vasta küsimustele.', [
        'Vali teema: minu töö, minu pere, minu linn või minu vaba aeg.',
        'Kirjuta paberile ainult viis märksõna.',
        'Kõigepealt … Teiseks … Näiteks … Kokkuvõtteks …',
      ], [90, 120]), {
        taskType: 'presentation',
        support: ['Tere! Täna räägin ma oma …-st.', 'Kõigepealt … Teiseks …', 'Kokkuvõtteks … Aitäh kuulamast!'],
        stretch: 'Lisa üks näide oma elust: Näiteks eelmisel nädalal …',
      }), { task: 'S02', main: true, level: 4 }),
      'Põhiülesanne = 2. KATSE, 12 min. Õpilane valib teema ja kirjutab ainult viis märksõna (2 min), siis räägib 1,5–2 minutit paberilt lugemata; kuulajad (üks-ühele: õpetaja) küsivad lõpus kaks küsimust. Võrdle 1. katsega: kas kõnes on nüüd teema -st, plaan (kõigepealt, teiseks, näiteks, kokkuvõtteks) ja selge lõpp? Paranda ainult teema vorm ja tegusõna koht. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks näide oma elust.'),
      half(teach(tag(v6(B.examWriting('094_t_note', 'Kirjuta kaaslasele.', 'Kirjuta kaaslasele tema kõnest, 30–40 sõna.', 'vastus', {
        situation: 'Sa kuulasid kaaslase kõnet. Kirjuta talle lühike kiri.',
        points: ['mis oli kõnes huvitav', 'mida sa said teada', 'üks küsimus kõne kohta'],
        words: [30, 40],
      }), { realAddressee: 'kursusekaaslane, kelle kõnet sa kuulasid' }), { task: 'W04', level: 3 }),
      'Kõne järel, 5 min, ilma abikaardi ja antud alguseta (mooduli viimane tund): õpilane kirjutab kaaslasele ise (Sinu kõne oli väga huvitav, sest … Ma ei teadnud, et … Kas sa …?). Kaaslane loeb ja vastab küsimusele suuliselt. Kontrolli: sest, teema -st, küsimus.')),
      half(homeTask(teach(v6(tag(B.speaking('094_t_home', 'Kodus: minu eesti keele võrgustik.', 'Vaata üht lühikest videot. Räägi 45 sekundit. Harjuta → moodul 19.', [
        'Ava Keeleklikk (https://www.keeleklikk.ee) või ERR-i Jupiter (https://jupiter.err.ee).',
        'Vaata üht lühikest videot. Kirjuta üles kaks uut sõna.',
        'Ütle kolm lauset: Ma vaatasin … Kõigepealt … Kokkuvõtteks …',
      ], [45, 60]), { task: 'S15' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje, salvestusena): õppija vaatab ise ühe päris eestikeelse lühikese video (Keeleklikk või ERR-i Jupiter; lehte sisse ei kopeerita), kirjutab üles kaks uut sõna ja räägib sellest nagu väike kõne (Ma vaatasin … Kõigepealt … Kokkuvõtteks …). Järgmise tunni „Mäletad?” küsib, mis sõnad ta leidis. Harjuta → moodul 19: teema -st, kõne plaan, kooki / koogi, laupäeval / neljapäevaks (10 min).'))),
      half(exitCheck(tag(B.speaking('094_t_exit', 'Väljumine: 30 sekundit.', 'Ütle ilma paberita: mis oli sinu kõne teema? Üks näide?', [
        'Millest sa rääkisid? Mis on üks näide?',
      ], [30, 45], '', 'g_use'), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('094_t_self', ['Leian kõnest teema, plaani ja näite.', 'Ütlen: Täna räägin ma oma tööst. Kõigepealt … Kokkuvõtteks …', 'Räägin kaks minutit märksõnade järgi ja vastan küsimustele.'], 'Moodul 19: kutse, tellimus, lugu ja kõne'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kuulaja) ütleb, kas kõne oli selge. Õpilane kirjutab ühe lause (Ma räägin oma …-st) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 095 control 19: one sheet, four skills
  'a2-095': retire(OLD['a2-095'], {
    title: 'Kontroll 19 — kutse, tellimus, lugu ja kõne',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et saan aru igapäevastest viisakatest lausetest ja sõbra kirjast, kuulan häälsõnumit ja vestlust, kirjutan sõbrale kutse ning kirjeldan pilti ja räägin endast; ma tean oma punkte ja lävendeid.',
    teacherPage: P095,
    discover: [
      teach(PART('095_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 18 (tund 90).` }), planNote(P095)),
      teach(tag(B.choice('095_d_r1', 'Lugemine 1. Mida öelda?', 'Loe olukorda. Vali sobiv vastus. (5 punkti)', [
        ['Sõber kutsub sind laupäeval külla, aga sa ei saa tulla. Mida sa ütled?', 'Aitäh, aga kahjuks ma ei saa.', 'Aitäh, ma tulen kindlasti.', 'Palun, pole tänu väärt.'],
        ['Müüja ütleb: „Kahjuks on leib otsas.” Mida sa ütled?', 'Siis võtan hoopis saia.', 'Siis võtan hoopis leiva.', 'Head isu!'],
        ['Kolleeg ütleb: „Aitäh abi eest!” Mida sa vastad?', 'Pole tänu väärt!', 'Pole hullu!', 'Jõudu!'],
        ['Sa ei kuulnud telefonis numbrit. Mida sa ütled?', 'Vabandust, kas te saate korrata?', 'Vabandust, ma ei tule.', 'Aitäh, kõik on selge.'],
        ['Sa lõpetad oma kõne. Mida sa ütled?', 'Aitäh kuulamast!', 'Head aega, kuulajad!', 'Tere tulemast!'],
      ], 'full', 'g_read'), { harno: 'R1', task: 'R12' }),
      'Igapäevased laused nagu Harno A2 lugemise 1. osas (olukord, kolm valikut), lühem (5 küsimust). Iga õige vastus 1 punkt. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Varasemast: 4. küsimus (Kas te saate korrata? — moodul 18).'),
      teach(tag(B.cloze('095_d_r5', 'Lugemine 2. Sõbra kiri.', 'Loe Liina kirja. Vali igasse lünka sobiv sõna. (5 punkti)', 'Tere, Mari!', [
        'Mul on {*laupäeval|laupäev|laupäevaks} sünnipäev ja ma kutsun sind külla! Pidu algab kell kuus minu uues korteris, Pargi tänav 5, teisel korrusel. Palun vasta mulle {*neljapäevaks|neljapäeval|neljapäev}, sest ma pean toitu ostma.',
        '',
        'Kas sa saad {*tuua|tooma|tood} oma kitarri? Kõigepealt sööme, siis {*laulame|laulma|laulda} ja mängime. Eelmisel aastal {*käisime|käime|käima} me kõik koos saunas ja see oli väga tore.',
        '',
        'Kingitust ei ole vaja. Kui sa maja ei leia, helista mulle!',
        '',
        'Sinu Liina',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Isiklik kiri nagu Harno A2 lugemise 5. osas (kiri, lüngad, kolm valikut), lühem (5 lünka). Iga õige vastus 1 punkt. Võti: laupäeval, neljapäevaks, tuua, laulame, käisime. Varasemast: 5. lünk (lihtminevik käisime — moodul 16).'),
      teach(PART('095_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.listening('095_t_l3b', 'Kuulamine 1. Häälsõnum.', 'Kuula sõnumit kaks korda. Kirjuta lünka 1–2 sõna või number. (5 punkti)', [
        'Kertu: Tere, Siim! Siin Kertu. Mul on sulle uudis meie klassiõhtu kohta.',
        'Kertu: Õhtu ei ole reedel, vaid laupäeval, kahekümne seitsmendal novembril. Kohvik on kahjuks kinni, seepärast oleme kooli saalis, esimesel korrusel.',
        'Kertu: Algus on kell kuus. Pilet maksab kümme eurot, raha võid tuua kaasa.',
        'Kertu: Palun vasta mulle kolmapäevaks, kas sa tuled. Ja kas sa saad tuua kaks pudelit mahla? Kohtumiseni!',
      ], ['Klassiõhtu on [laupäeval|27. novembril].', 'Õhtu on kooli [saalis].', 'Saal on [esimesel] korrusel.', 'Pilet maksab [10|kümme] eurot.', 'Kertule tuleb vastata [kolmapäevaks].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Häälsõnum nagu Harno A2 kuulamise 3. osas (monoloog, lühivastused 1–2 sõna, kaks korda), lühem (5 lünka). Iga õige vastus 1 punkt; sisu loeb, väike kirjaviga ei ole viga. Varasemast: 3. lünk (esimesel korrusel — moodul 18). Uus salvestus (095_t_l3b); vanad 095_t_l1 … l4 jäävad alles.'), true),
      twice(teach(tag(B.examListen('095_t_l4b', 'Kuulamine 2. Kaks sõpra räägivad.', 'Kuula vestlust kaks korda. Kes mida teeb? (5 punkti)', 'match', [
        'Kati: Rasmus, kas sa tuled pühapäeval piknikule?',
        'Rasmus: Jah, tulen. Mida ma pean tooma?',
        'Kati: Sina tood palli ja mängud. Mina teen võileibu.',
        'Rasmus: Aga Margus?',
        'Kati: Margus tuleb autoga ja toob grilli. Liina küpsetab kooki, aga ta tuleb alles kell kolm, sest hommikul on tal trenn.',
        'Rasmus: Ja Toomas?',
        'Kati: Toomas kahjuks ei tule, ta on haige. Ta helistas mulle eile.',
        'Rasmus: Kahju. Kus me kohtume?',
        'Kati: Kell kaksteist pargi värava juures. Kui sajab vihma, siis oleme minu juures.',
      ], [
        ['Kati', 'teeb võileibu'],
        ['Rasmus', 'toob palli'],
        ['Margus', 'toob grilli'],
        ['Liina', 'tuleb hiljem'],
        ['Toomas', 'ei tule'],
      ], 'g_listen'), { harno: 'L4', task: 'L05' }),
      'Vestlus nagu Harno A2 kuulamise 4. osas (sõprade vestlus, inimene ↔ tegevus), lühem (5 paari). Iga õige paar 1 punkt. Varasemast: kui sajab vihma, siis … (moodul 17). Uus salvestus (095_t_l4b).'), true),
      teach(tag(B.examWriting('095_t_write', 'Kirjutamine (10 min). Kutse.', 'Kirjuta sõbrale kutse, 30–40 sõna. (10 punkti)', 'kutse', {
        situation: 'Sa kolisid uude korterisse ja teed laupäeval soolaleivapeo. Kirjuta sõbrale kutse.',
        points: ['mis pidu, millal ja kus', 'mis ajaks vastata', 'üks palve (Kas sa saad …?)'],
        words: [30, 40],
      }), { task: 'W03', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (kutse, kolm punkti, vähemalt 30 sõna). See on tunni 91 külma ülesande („Proovi kohe: sinu kutse”, sünnipäev) tõeline paralleel — sama žanr, samad kolm märget (mis, millal ja kus; mis ajaks vastata -ks; palve Kas sa saad + da-vorm), uus pidu. Võrdle oma märkmetega. Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      withPictureOf(teach(tag(B.speaking('095_t_say', 'Rääkimine (6 min). Pilt ja küsimused.', 'Räägi pildist ja vasta õpetajale. (10 punkti)', [
        'Kes on pildil? Kus nad on? Mida nad teevad?',
        'Õpetaja küsib: Mida sa ise kohvikus tellid? Mida sa teed, kui see on otsas?',
        'Räägi üks minut: minu esimene päev tööl või kursusel.',
      ], [90, 120]), { task: 'S06', harno: 'S1' }),
      'Üks-ühele, nagu Harno A2 rääkimise 1. osas (pildi kirjeldus, siis küsimused): õpilane kirjeldab pilti (kohvik, klient tellib, teenindaja vastab), siis küsib õpetaja kaks küsimust ja palub rääkida ühe minuti oma esimesest päevast (tund 93). Ära aita. Hinda allpool oleva juhendi järgi.'), 'a2-028'),
      teach(B.table('095_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Iga rida 0, 1 või 2 punkti. Kirjutamine 10, rääkimine 10.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = mis pidu, millal ja kus, mis ajaks vastata, palve; 1 = kaks asja kolmest; 0 = üks või mitte ükski. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja sõber teab, mida teha; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = laupäeval / neljapäevaks ja Kas sa saad + da-vorm peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = kutse sõnad õiged (kutsun, pidu, külla, vasta, kohtumiseni); 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = pöördumine, terved laused ja nimi lõpus; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, pilt: 2 = ütleb, kes, kus ja mida teevad, kolm või rohkem lauset; 1 = üks-kaks lauset või ainult sõnad; 0 = ei kirjelda. | ',
        'Rääkimine, vastused: 2 = vastab mõlemale küsimusele täislausega (Kas teil on …? Siis võtan …); 1 = vastab ühe-kahe sõnaga; 0 = ei vasta. | ',
        'Rääkimine, lugu: 2 = räägib minuti järjekorras (kõigepealt, siis, lõpuks); 1 = lühem või ilma järjekorrata; 0 = ei räägi. | ',
        'Rääkimine, vormid: 2 = lihtminevik ja tegusõna koht pärast ajasõna peaaegu alati õiged; 1 = mõni viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('095_t_result', 'Minu tulemus: kontroll 19.', 'Kirjuta punktid. Võrdle kontrolliga 18. Null punkti ei tohi olla.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 18 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 19), kuulamine → tunni 92 kõne uuesti ilma tekstita, kirjutamine → sama kutse parandatult, rääkimine → uus salvestus „Kaks minutit minust”. Varasemast (moodulid 16–18) on 4 küsimust 20-st (20 %): lugemine 1.4 ja 2.5, kuulamine 1.3 ja 2 (kui sajab, siis).'),
    ],
  }),
}, {
  'a2-091': 'KUUL L→W', 'a2-092': 'PROB L→S', 'a2-093': 'LUGU R→W', 'a2-094': 'AVAS R→S', 'a2-095': 'EKS',
});
