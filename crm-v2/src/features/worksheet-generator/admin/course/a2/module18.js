// A2 course (A1 → A2 roadmap), module 18 „Teated, juhised ja infost arusaamine” (a2-086…090), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–17:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; a 3–4-minute pronunciation corner
//     (data.pronunciation: 086 välted — kass / kas, linna / lina, kotti / koti, tule / tulle; 087 intonatsioon — a
//     statement falls, a question without „kas” rises, „Tähelepanu!”; 088 varjutamine — an instruction in steps; 089 välted
//     and endings of numbers — kuus / kus, kaheksas / kaheksa, neljandal / neljas); the rule box („Märka”, bold forms, one
//     „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form task, whose hints are the dictionary form, a
//     number or a question word, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the notices, the three texts, the recorded instruction and the phone call are in Avasta);
//     every Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 18”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 086 message (a notice for the neighbours on the stairwell door), 087 roleplay (at the
//     station information desk: the train is cancelled), 088 mediation (the machine's instruction is in the teie-form, the
//     learner explains it to a friend in the sina-form; a classmate follows it and answers: data.peerReply), 089 phone
//     (a call to the library's conversation club, the facts written down and checked; hidden information from the
//     teacher: the first meeting moves and the room changes — G9);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the input);
//   - real network: 087's home task is the media log („Minu eesti keele võrgustik”: a real timetable,
//     https://www.peatus.ee or https://elron.ee), 088's instruction goes to a classmate, who answers;
//   - Harno A2 exam corners, one per lesson: 086 R3 (notices and signs ↔ situations; the input), 087 R2 (three short
//     texts ≈ 60 words, sentences ↔ texts; the input), 088 L3 (a recorded instruction, one-word gaps; the input),
//     089 R5 (a friend's letter with option gaps: ordinal + -l); the control tags R3, R4, L1, L2, W1, S2 (the formats
//     the old control carried, so no Harno format gap opens before module 19).
//   The grammar axis (audit-a2 report: the imperative came back in 023, 043, 064, 072, 088 without growth — here it
//   grows into the register of a notice and an instruction): 086 palume + da-vorm, palume mitte + da-vorm, helistage /
//   tulge, the time span kella kümnest kaheni, esmaspäevast reedeni (audit E-4 / E-160: „kella üheksa kuni kella kuus” is
//   not taught any more); 087 hilineb / väljub / saabub / jääb ära, kust? kuhu? kus? with ordinals (kolmandalt perroonilt,
//   teisele perroonile, neljandas väravas), kümme minutit; 088 the order (esmalt, seejärel, lõpuks) and the teie-form from
//   the da-vorm (valida → valige, panna → pange, võtta → võtke) next to the sina-form (vali, pane), ärge / ära; 089 dates
//   and floors with the ordinal + -l (kaheteistkümnendal novembril, teisel korrusel), „Kas te saate korrata?”, „Kas ma
//   sain õigesti aru: …?”. No tingiv kõneviis (A2).
//   086 LUGE R→W  „Teade trepikojas” — the module's COLD TASK („Proovi kohe: sinu teade” without help, a found key; its
//                 parallel is the control's writing: a found wallet); input = notices and signs (the R3 corner) → main: a
//                 notice for the neighbours (30–40 words).
//   087 RÄÄK R→S  „Rong hilineb” — three short texts (the R2 corner); the board in two halves (pair); main: the
//                 information desk; media log: a real timetable.
//   088 KIRJ L→W  „Kuidas see käib?” — a recorded instruction (the L3 corner); the dictation (5 sentences); main: the
//                 instruction explained to a friend; a classmate answers.
//   089 PROJ L→S  „Kas ma sain õigesti aru?” — a phone call to a sports club; the S2 corner; try first → rule → try again;
//                 main: the call with hidden information, then a message to a friend without help.
//   090 EKS       Control 18 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 15–17 (teacher note „Varasemast”); writing parallel to 086's cold task. Two new
//                 recordings (090_t_l1b, 090_t_l3b); the old 090_t_l1 … l4 files stay. The old 090 was a 3-sheet module
//                 exam of about 136 minutes in a 60-minute lesson (G1); METHODOLOGY_A2_V5.md §5 keeps the full mocks for
//                 097, 099, 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 088 (5 sentences). Texts are learning texts; the people,
// the houses, the club and the notices are invented; a real page is named only by title and URL.
// The final-shape module (2026-10-29, one storyline: Tom's stairwell, the station, Sofia's parcel, Ene's info card) is kept
// below as OLD: every old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key. The
// audit points of module 18 (audit-a2/lang-E.md 4–5, 7, 12–13, 22, 25, 29, 36, 39–46, 67; the 136-minute exam; the
// 32 / 31 points of 090; the pictures named but missing in 087 and 090; „kella üheksa kuni kella kuus” against 086_p_fix)
// are gone from the sheets with the old blocks; the texts and keys of the hidden blocks are corrected where they are still
// wrong (uksekella, pakihoid, sissesõit, üle 30 euro eest, lastejalgratas, hinna kirjutame, nagu tavaliselt, igal ajal,
// administraatori juurde, enda kohta, taha kinni, aega kinni panna, fakte), so Harjuta never draws a wrong key. The old
// recordings are not changed. New recordings (TartuNLP Neurokõne): 088_d_steps, 089_d_callb, 090_t_l1b, 090_t_l3b.
// Pictures: one (art/visuals/a2-module-18.js): 086's stairwell door with four notices in keywords only — the pair task
// 086_p_pair (S06, picture description) builds the notice sentences from it. The board of 087 stays in text (split
// between two role cards, a picture would show both halves); the control has no picture task (S2, keywords in text).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-18', course: 'a2', title: 'Teated, juhised ja infost arusaamine', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// the station picture of lesson a2-022 (art/visuals/a2-module-05.js): only the hidden old blocks use it
const STATION = { src: '/textbook-art/a2/a2-022/a2-022-kasuta-1.webp' };
const withPicture = (block) => ({ ...block, data: { ...block.data, img: STATION } });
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
  'a2-086': {
    title: 'Teade ja kuulutus',
    canDo: 'Ma loen trepikoja, poe või kooli lühikest teadet, leian sealt olulised faktid (mis, kus, millal, kellele, mida teha) ja kirjutan 40–60 sõnaga oma kuulutuse.',
    discover: [
      B.review('086_d_review', [['Kuidas sa kirjutad sõbrale, et kohtumise aeg muutus?', 'a2-084'], ['Mis sõnadega sa räägid järjekorras, mis sinuga eile juhtus?', 'a2-077'], 'Mis teade oli viimati sinu maja uksel?']),
      B.text('086_d_situation', 'Moodul 18: teated, juhised ja info', 'Oktoober. Tom elab Kase tänaval majas number 7. Tema trepikoja uksel on iga nädal uus paber. Alguses ta neid ei lugenud. Siis jäi ta ühel hommikul ilma sooja veeta. Selles moodulis loed sa teateid, räägid sellest, mis muutus, kirjutad juhise ja paned kõnest faktid kirja. Mooduli lõpus on kontroll: neli osa ja kindel aeg.'),
      tag(B.reading('086_d_read', 'Viis paberit uksel.', 'Tom seisab trepikojas ja loeb viit paberit. Vasta igale küsimusele paari sõnaga.', 'Kase 7 trepikoja uksel', [
        'A. Head elanikud! Teisipäeval, 19. oktoobril kella 9–15 ei ole majas sooja vett. Torumees parandab keldris torusid. Palume vett varuda. Pärast kella 15 võib vesi olla alguses pruun. Laske veel natuke joosta. Majaühistu',
        'B. Kadunud kass! Pühapäeva õhtul kadus meie hall kass Nurr. Tal on punane kaelarihm. Kui näete teda, helistage palun numbril 5512 3456. Sandra, korter 4',
        'C. Müüa lapse jalgratas 6–9-aastasele. Ratas on heas korras ja sinist värvi. Minu poeg on nüüd suur ja vajab uut ratast. Hind on 40 eurot. Lisainfo: Arno, korter 9, tel 5678 1122.',
        'D. Eesti keele vestlusring raamatukogus igal neljapäeval kell 18. Osalemine on tasuta. Registreeru eelmisel päeval raamatukogu kodulehel. Tule julgelt!',
        'E. Võti leitud! Täna hommikul leidsin hoovist võtme sinise võtmehoidjaga. Võti on nüüd minu juures. Kui see on teie võti, tulge korterisse 12 pärast kella kuut. Ma olen kodus iga õhtu peale esmaspäeva ja kolmapäeva, sest siis on mul eesti keele kursus. Tom',
      ].join('\n\n'), [
        ['Miks ei ole teisipäeval sooja vett?', 'torumees parandab torusid|torusid parandatakse|keldris parandatakse torusid'],
        ['Mida peavad elanikud enne teisipäeva tegema?', 'vett varuma|vett varuda|vett valmis panema'],
        ['Mille järgi saab Nurri ära tunda?', 'punase kaelarihma järgi|tal on punane kaelarihm|punane kaelarihm'],
        ['Kellele sobib Arno jalgratas?', 'lapsele|6–9-aastasele lapsele|väikesele lapsele'],
        ['Kui palju maksab vestlusring?', 'see on tasuta|tasuta|mitte midagi'],
        ['Millal tuleb vestlusringi registreeruda?', 'kolmapäeval|eelmisel päeval|kolmapäeval kodulehel'],
                ['Millal saab võtme kätte?', 'pärast kella kuut|õhtul pärast kuut'],
      ]), { task: 'R15' }),
      tag(B.listening('086_d_voice', 'Sandra sõnum Tomile.', 'Sandra jättis Tomile häälsõnumi. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Sandra: Tere, Tom! Siin Sandra, sinu naaber korterist neli. Ma nägin, et sa ei tea veel meie maja asju. Teisipäeval, üheksateistkümnendal oktoobril, ei ole sooja vett kella üheksast kolmeni. Võta vesi juba esmaspäeva õhtul valmis.',
        'Sandra: Laupäeval, kolmekümnendal oktoobril, kell kümme on hoovis koristuspäev. Reha saad majahaldurilt, töökindad võta ise kaasa. Pärast on kõigile supp.',
        'Sandra: Ja kui sa näed meie kassi Nurri, helista palun mulle. Number on viis-viis, üks-kaks, kolm-neli, viis-kuus. Aitäh ja head õhtut!',
      ], ['Sandra korteri number on [neli|4].', 'Sooja vett ei ole kella üheksast [kolmeni|15ni].', 'Tom võtab vee valmis [esmaspäeva] õhtul.', 'Koristuspäev on [laupäeval|30. oktoobril].', 'Koristuspäev algab kell [kümme|10].', 'Reha saab [majahaldurilt].', 'Pärast tööd on kõigile [supp].', 'Kui Tom näeb kassi, siis ta [helistab|helistab Sandrale].']), { task: 'L06' }),
      B.table('086_d_grid', 'Viis teadet tabelis.', 'Tom teeb viiest paberist endale tabeli. Kirjuta igasse lahtrisse paar sõna.', 'Teade, Mis?, Kellele?, Millal või kus?, Mida teha?', [
        'A | [sooja vett ei ole/ei ole sooja vett] | [elanikele] | [teisipäeval/19. oktoobril] | [vett varuda/varuda vett]',
        'B | [kass kadus/kadunud kass/kadus kass] | [naabritele/elanikele] | [pühapäeva õhtul/pühapäeval] | [helistada/helistada Sandrale]',
        'C | [müüa jalgratas/lapse jalgratas] | [lapsele/6–9-aastasele lapsele] | [korteris 9/korter 9] | [helistada Arnole/helistada]',
        'D | [vestlusring/eesti keele vestlusring] | [õppijatele/kõigile] | [neljapäeval/raamatukogus] | [registreeruda/registreeruda kodulehel]',
        'E | [võti leitud/leitud võti] | [võtme omanikule/omanikule] | [korteris 12/korter 12] | [tulla korterisse/tulla pärast kuut]',
      ], 'g_read'),
      tag(B.reading('086_d_titles', 'Mis on pealkiri?', 'Kaubahalli ukse juures on neli teadet ilma pealkirjata. Vali pealkiri ja vasta.', 'Neli teadet', [
        '1. Meie apteek on remondi tõttu suletud 1.–7. novembrini. Lähim apteek on Pargi tänaval. Retsepti saab ka sealt. Vabandame ebamugavuse pärast!',
        '2. Otsin kaheks õhtuks nädalas lapsehoidjat. Laps on 6-aastane ja armastab joonistada. Palk kokkuleppel. Sobib ka üliõpilane. Kadri, tel 5345 1100.',
        '3. Leidsin eile õhtul Kase tänava bussipeatusest musta rahakoti. Rahakott on nüüd poe kassas. Palun tulge ja näidake oma dokumenti.',
        '4. Tasuta joogatund kõigile laupäeval kell 10 spordisaalis. Võta kaasa oma matt. Registreeruda ei ole vaja. Kui sajab, oleme saalis, kui paistab päike, siis pargis.',
      ].join('\n\n'), [
        ['Milline pealkiri sobib teatele 1: „Apteek on kinni” või „Uus apteek”?', 'Apteek on kinni'], ['Milline pealkiri sobib teatele 2: „Otsin last” või „Otsin lapsehoidjat”?', 'Otsin lapsehoidjat'], ['Milline pealkiri sobib teatele 3: „Kadunud rahakott” või „Leitud rahakott”?', 'Leitud rahakott'], ['Milline pealkiri sobib teatele 4: „Jooga pargis” või „Tasuta jooga”?', 'Tasuta jooga'],
        ['Kuhu saab minna 3. novembril rohtu ostma?', 'Pargi tänavale|Pargi tänava apteeki'], ['Mitu õhtut nädalas on lapsehoidjat vaja?', 'kaks|kaks õhtut|kahel õhtul'], ['Kus rahakott praegu on?', 'poe kassas|kassas'], ['Mida tuleb joogatundi kaasa võtta?', 'oma matt|matt|mati'],
      ]), { task: 'R09' }),
      B.notice('086_d_rule', 'Hea teade vastab viiele küsimusele.', [
        '**Mis?** sooja vett ei ole · vestlusring · müüa jalgratas',
        '**Kus?** majas · keldris · raamatukogus · korteris 9',
        '**Millal?** teisipäeval kella 9–15 · igal neljapäeval kell 18',
        '**Kellele?** Head elanikud! · 6–9-aastasele lapsele',
        '**Mida peab tegema?** Palume vett **varuda**. **Helistage** palun! **Registreeru** kodulehel!',
        'Teates on palve või käsk: **palume + da-vorm** (palume varuda) või käskiv vorm (helista / **helistage**).',
        'Uued sõnad: varuma — запасать · registreeruma — регистрироваться',
      ], 'full'),
      tag(B.vocab('086_d_vocab', 'Teadete sõnad.', ['teade — объявление, сообщение', 'kuulutus — объявление (частное)', 'elanik — житель', 'tasuta — бесплатно', 'lisainfo — дополнительная информация', 'müüa — продаётся', 'kadunud — пропавший', 'leitud — найденный', 'otsima — искать', 'leidma — находить']), {}),
      B.choice('086_d_do', 'Mida Tom teeb?', 'Tom loeb veel kaheksa lühikest teadet. Mida ta peab igal korral tegema?', [
        ['„Lift ei tööta. Palume kasutada treppi.”', 'minna trepist', 'oodata lifti', 'helistada liftimehele'],
        ['„Raamatukogu on 1.–5. novembrini suletud. Raamatud saab panna kasti ukse kõrval.”', 'panna raamatud kasti', 'tuua raamatud 3. novembril', 'helistada raamatukokku'],
        ['„Pakk ootab teid postkontoris. Võtke kaasa isikutunnistus.”', 'võtta dokument kaasa', 'maksta paki eest', 'oodata kodus kullerit'],
        ['„Kursuse koosolek on kolmapäeval. Kui te ei saa tulla, kirjutage õpetajale.”', 'kirjutada õpetajale, kui ei saa tulla', 'tulla kindlasti kolmapäeval', 'helistada kooli direktorile'],
        ['„Laupäeval on hoovis koristuspäev. Rehad ja kotid saab majahaldurilt.”', 'küsida reha majahaldurilt', 'osta poest reha ja kotid', 'koristada üksi pühapäeval'],
        ['„Prügikast on täis. Palume prügi viia hoovi suurde konteinerisse.”', 'viia prügi hoovi konteinerisse', 'jätta prügi trepikotta', 'helistada majahaldurile'],
        ['„Ujula on esmaspäeval suletud. Ootame teid teisipäevast!”', 'tulla teisipäeval või hiljem', 'tulla esmaspäeval', 'maksta rohkem'],
        ['„Uue võtme saab majahaldurilt. Palume maksta 10 eurot.”', 'maksta võtme eest 10 eurot', 'teha võti ise', 'saada võti tasuta'],
      ], 'full', 'g_vocab'),
      teach(tag(B.speaking('086_d_say', 'Küsi kolmelt: teated minu majas.', 'Küsi kolmelt paariliselt, mis teateid nende majas on. Räägi kõige huvitavam edasi.', [
        'Kus teated on: uksel, liftis või internetis?', 'Mis teade oli viimati?', 'Kellele see oli?', 'Mida pidi tegema?', 'Mis on sinu arvates hea teade?',
      ], [60, 120], ['Meie trepikojas on …', 'Viimati oli teade, et …', 'Palume …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib õpetajalt kolm korda; õpetaja vastab iga kord teise maja elanikuna. Ära paranda, hoia tempot. Siis ütleb õpilane, mis oli kõige huvitavam.'),
    ],
    practice: [
      teach(tag(B.adsmatch('086_p_signs', 'Eksaminurk: sildid ja teated.', 'Tomi linnas on palju silte. Milline silt aitab igas olukorras? Kirjuta täht.', [
        ['A. Apteek', 'Remondi tõttu suletud 18.–22. oktoobrini. Lähim apteek on Pargi tänaval, viis minutit jalgsi. Avatud iga päev kella kaheksani.'],
        ['B. Lift', 'Lift ei tööta. Meister tuleb neljapäeval. Palume seni kasutada treppi. Rasked asjad aitab tuua majahaldur.'],
        ['C. Parkla', 'Ainult elanikele. Külaliste parkla on maja taga. Seal saab parkida tasuta kaks tundi.'],
        ['D. Piimapakk', 'Hoida külmkapis. Avatud pakk juua ära kolme päeva jooksul. Enne joomist raputada.'],
        ['E. Trepikoda', 'Värske värv! Palun ärge puudutage seina enne reedet. Kitsas koht on teisel korrusel, seal minge ükshaaval.'],
        ['F. Raamatukogu', 'Pühapäeval suletud. Tagastage raamatud kasti ukse kõrval. Uusi raamatuid saab esmaspäeval.'],
        ['G. Ujula', 'Basseini ainult ujumismütsiga. Mütse müüb kassa, üks müts maksab 5 eurot. Enne basseini palume minna duši alla.'],
        ['H. Park', 'Koerad peavad olema rihma otsas. Palume koera järelt koristada. Kotid on prügikasti kõrval.'],
        ['I. Pood', 'Kui ostate üle 30 euro eest, saate tasuta koti. Sooduskaarti küsige kassast, see on kõigile tasuta.'],
        ['J. Tabletid', 'Võtta üks tablett hommikul pärast sööki. Mitte anda alla 12-aastasele lapsele.'],
      ], [
        ['Teie korter on kolmandal korrusel ja te seisate maja esimesel korrusel.', 'B'], ['Teie lapsel on palavik, aga apteegi uks on kinni.', 'A'], ['Teie sõber tuleb autoga külla.', 'C'], ['Te jõite eile natuke piima ja pakk on külmkapis.', 'D'],
        ['Trepikojas on väga kitsas ja teil on suur kott.', 'E'], ['On pühapäev ja te tahate raamatu tagasi viia.', 'F'], ['Te unustasite ujumismütsi koju.', 'G'], ['Te jalutate oma koeraga puude all.', 'H'],
      ]), { task: 'R07', harno: 'R3', level: 2 }),
        'Nagu Harno A2 lugemise 3. osas: sildid ja teated, õpilane teeb ise, ilma abita, umbes 9 minutit. Üks punkt õige tähe eest.'),
      tag(B.bankText('086_p_cloze', 'Koristuspäev.', 'Sandra teatest on sõnad puudu. Pane sõnapangast igasse lünka õige sõna.', 'Koristuspäev', [
        'Head [[elanikud]]! Laupäeval, 30. oktoobril, [[toimub]] hoovis koristuspäev.',
        '',
        'Alustame kell kümme ja lõpetame kell kaks. Rehad ja kotid saab [[majahaldurilt]]. Palume kaasa [[võtta]] töökindad.',
        '',
        '[[Osalemine]] on vabatahtlik. Kui teil on küsimusi, [[helistage]] numbril 5612 7788. Lõunaks on hoovis supp ja kohv [[tasuta]]. Majaühistu',
      ], ['elanik', 'võtke'], 'g_vocab'), { task: 'R04' }),
      tag(B.truefalse('086_p_tf', 'Mis koristuspäeval juhtub?', 'Tom loeb teate läbi ja teeb märkmed. Kas tema märge on õige või vale?', [
        ['Koristuspäev on pühapäeval.', false], ['Töö algab kell kümme.', true], ['Reha tuleb ise osta.', false], ['Töökindad peab ise kaasa võtma.', true],
        ['Kõik elanikud peavad tulema.', false], ['Küsimuste korral saab helistada.', true], ['Lõunasupp maksab kolm eurot.', false], ['Koristuspäev on hoovis.', true],
      ], 'full'), { task: 'R14' }),
      tag(B.reading('086_p_order', 'Lõigud on segamini.', 'Sandra teate lõigud läksid segamini. Pane need järjekorda ja vasta küsimustele.', 'Naabrite õhtu', [
        'A. Palun andke teada, kas te tulete. Kirjutage maja sõnumigruppi või helistage mulle numbril 5512 3456. Sandra, korter 4',
        'B. Head naabrid! Reedel, 5. novembril kell 18 on meie majas naabrite õhtu. Ootame kõiki elanikke, ka uusi. Õhtu toimub keldris, kus on nüüd uus suur ruum.',
        'C. Igaüks toob kaasa midagi süüa. Tee ja kohvi teeb majaühistu. Lastele on eraldi laud, seal saab joonistada ja mängida.',
        'D. Kui te õhtu jooksul mõne asja unustate, ärge muretsege. Unustatud asjad on järgmisel päeval minu juures.',
      ].join('\n\n'), [
        ['Milline lõik on esimene?', 'B'], ['Milline lõik tuleb pärast seda?', 'C'], ['Kus naabrite õhtu toimub?', 'keldris|uues ruumis keldris'], ['Mis päeval see on?', 'reedel|5. novembril'],
        ['Mida peab igaüks tooma?', 'midagi süüa|süüa'], ['Mida teeb majaühistu?', 'tee ja kohvi|teed ja kohvi'], ['Mida lapsed saavad teha?', 'joonistada ja mängida'], ['Kuidas saab teada anda?', 'sõnumigrupis või telefoniga|kirjutada või helistada'],
      ]), { task: 'R10' }),
      B.transformation('086_p_polite', 'Ütle viisakamalt.', 'Majaühistu ei taha käske. Ütle sama asi sõnaga „palume”.', [
        ['Pange uks kinni!', 'Palume …', 'Palume uks kinni panna.'],
        ['Võtke kaasa isikutunnistus!', 'Palume …', 'Palume kaasa võtta isikutunnistus.|Palume võtta kaasa isikutunnistus.|Palume isikutunnistus kaasa võtta.'],
        ['Ärge suitsetage trepikojas!', 'Palume …', 'Palume trepikojas mitte suitsetada.|Palume mitte suitsetada trepikojas.'],
        ['Helistage majahaldurile!', 'Palume …', 'Palume helistada majahaldurile.|Palume majahaldurile helistada.'],
        ['Tooge raamatud tagasi!', 'Palume …', 'Palume raamatud tagasi tuua.|Palume tuua raamatud tagasi.'], ['Kirjutage õpetajale!', 'Palume …', 'Palume õpetajale kirjutada.|Palume kirjutada õpetajale.'], ['Tulge koosolekule!', 'Palume …', 'Palume koosolekule tulla.|Palume tulla koosolekule.'], ['Oodake ukse taga!', 'Palume …', 'Palume ukse taga oodata.|Palume oodata ukse taga.'],
      ]),
      B.errorfix('086_p_fix', 'Vead trepikoja paberitel.', 'Nendes teadetes on üks viga. Tom kirjutab iga lause puhtalt ümber.', [
        ['Palume ei suitsetada.', 'Palume mitte suitsetada.'],
        ['Kontsert toimub laupäevas.', 'Kontsert toimub laupäeval.'],
        ['Pood on avatud kella üheksa kuni kella kuus.', 'Pood on avatud kella üheksast kella kuueni.|Pood on avatud kella üheksast kuni kella kuueni.'],
        ['Ärge parkige auto maja ees.', 'Ärge parkige autot maja ees.'],
        ['Kass kadus pühapäev õhtul.', 'Kass kadus pühapäeva õhtul.'], ['Palume helistage majahaldurile.', 'Palume helistada majahaldurile.|Palume majahaldurile helistada.'], ['Müüa lastejalgratast.', 'Müüa lastejalgratas.'], ['Osalemine on tasuta kõigile inimesele.', 'Osalemine on kõigile inimestele tasuta.|Osalemine on tasuta kõigile inimestele.'],
      ]),
      teach(tag(B.speaking('086_p_tell', 'Räägi edasi: mis uksel on?', 'Räägi üks teade paarilisele 1 minutiga edasi. Siis räägi teine teade kiiremini.', [
        'Mis teade see on?', 'Kus ja millal?', 'Kellele see on?', 'Mida peab tegema?', 'Kas see teade on sulle kasulik? Miks?',
      ], [60, 90], ['Uksel on teade, et …', 'See on …', 'Kui sa tahad, pead …']), { task: 'S13', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale teate edasi ilma paberita, õpetaja hoiab aega. Teine teade sama kiiresti.'),
    ],
    transfer: [
      B.text('086_t_situation', 'Kaubahalli teadetetahvel', 'Tom tahab osta kasutatud jalgratast ja müüa oma vana raamaturiiuli. Ta vaatab Kaubahalli ukse juures teadetetahvlit. Tahvlil on kolm kuulutust.\n\nA. Müüa meeste jalgratas, 3 aastat vana, heas korras. Hind 90 eurot. Viktor, tel 5566 7788.\n\nB. Otsin vana raamaturiiulit. Riiul võib olla väike, aga peab olema puidust. Maksan kuni 30 eurot. Saan ise järele tulla. Palun helista õhtuti pärast kella kuut. Olga, tel 5234 7700.\n\nC. Lastele tasuta jalgrattakoolitus! Laupäeval, 6. novembril kooli staadionil. Laps peab olema 8–12-aastane. Kaasa tuleb võtta oma jalgratas ja kiiver. Registreeru kuni 25. oktoobrini. Kohti on ainult 20.'),
      tag(B.profiles('086_t_who', 'Kellele mis kuulutus?', 'Tom räägib tahvlist sõpradele. Loe, mida igaüks vajab, ja täida laused.', [
        ['Tom', ['tahab jalgratast', 'tal on 100 eurot', 'tal on vana riiul'], ['Tom helistab jalgratta pärast [Viktorile].', 'Riiuli pärast helistab ta [Olgale], aga alles [õhtul|õhtuti].']],
        ['Olga', ['otsib riiulit', 'tal on auto', 'päeval on ta tööl'], ['Riiul peab olema [puidust].', 'Olga maksab kuni [30|kolmkümmend] eurot.']],
        ['Jaani pere', ['Oskar on 9-aastane', 'Mia on 6-aastane', 'Oskaril on jalgratas'], ['Koolitusele saab minna [Oskar].', 'Oskar peab kaasa võtma jalgratta ja [kiivri].']],
      ], '3'), { level: 3 }),
      teach(B.phoneCards('086_t_call', 'Kõne kuulutuse peale.', 'A helistab kuulutuse peale. B on Olga ja küsib riiuli kohta. Siis vahetage.',
        'Õhtu. Tom helistab Olgale riiuli pärast. Tema riiul on väike ja puidust.',
        ['A (Tom)', ['Ütle, kes sa oled ja miks sa helistad.', 'Ütle, milline riiul on.', 'Ütle hind.', 'Küsi, millal Olga saab tulla.']],
        ['B (Olga)', ['Küsi, kui suur riiul on.', 'Küsi, mis materjalist see on.', 'Küsi aadressi.', 'Paku aega.']], [90, 120]),
        'Üks-ühele: õpetaja on Olga ja küsib ka hinna kohta üle. Õpilane vastab täislausetega. Siis vahetage rollid.'),
      tag(B.examWriting('086_t_ad', 'Minu kuulutus.', 'Kirjuta poe teadetetahvlile oma kuulutus, 40–60 sõna: mida sa müüd või otsid.', 'teade', {
        situation: 'Sa tahad midagi müüa või otsid midagi: jalgratast, mööblit, õpetajat või lapsehoidjat. Sinu kuulutust loevad võõrad inimesed.',
        points: ['Mis asi see on?', 'Milline see on?', 'Mis on hind või palk?', 'Kuidas ja millal sinuga ühendust saada?'],
        words: [40, 60], opening: '', closing: '',
      }), { level: 4, main: true }),
      teach(tag(B.ideaCard('086_t_best', 'Milline ratas sobib?', 'Tom vaatab internetist veel viit ratast. Võrrelge paarilisega ja valige üks.',
        'Tomil on 100 eurot. Ta sõidab iga päev tööle, ka vihmaga. Tal ei ole autot, et ratas ära tuua.',
        ['Linnaratas, 90 eurot, Viktor, Mustamäe', 'Väga hea ratas, 180 eurot', 'Vana ratas, 40 eurot, vajab parandamist', 'Lapse ratas, 40 eurot', 'Hea ratas, 95 eurot, Pärnus'], 'Millise ratta Tom ostab ja miks?', [90, 120]), { task: 'S12', level: 4 }),
        'Üks-ühele: õpetaja eelistab odavamat ratast. Õpilane põhjendab: hind, koht ja korras ratas. Lõpus ütleb õpilane valiku täislausega.'),
      tag(B.writing('086_t_chat', 'Sama kuulutus naabritele.', 'Sinu kuulutus läheb ka maja sõnumigruppi. Kirjuta naabritele 4–6 sõbralikku lauset.', [4, 6], ['naabrid', 'müün', 'palun', 'korter'], 2), { task: 'W12' }),
      tag(B.speaking('086_t_record', 'Salvesta: teade minu ümber.', 'Salvesta kodus 45–60 sekundit: üks teade, mida sa sel nädalal nägid.', ['Kus sa teadet nägid?', 'Mis seal oli kirjas?', 'Kellele see oli?', 'Mida sa siis tegid?'], [45, 60], ['Sel nädalal nägin ma …', 'Seal oli kirjas, et …', 'Siis ma …']), { task: 'S15' }),
      B.rubric('086_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kuulutuses on mis, milline, hind ja kontakt (40–60 sõna).', 'Palve on õiges vormis: palume + da-vorm või helistage.', 'Kõnes küsitakse ja vastatakse suuruse, hinna ja aja kohta.', 'Kuupäevad ja kellaajad on õiges vormis.']),
      B.selfcheck('086_t_self', ['Ma leian teatest, mis, kus, millal ja kellele.', 'Ma ütlen, mida teade palub teha.', 'Ma kasutan sõnu kuulutus, tasuta, lisainfo, müüa.', 'Ma kirjutan kuulutuse 40–60 sõnaga.'], 'Kuulutus on üleval'),
    ],
  },

  'a2-087': {
    title: 'Avalik teadaanne',
    canDo: 'Ma loen tabloolt ja teadetest, mis muutus, räägin sellest sõbrale ja lepin kokku, mida edasi teha.',
    discover: [
      B.review('087_d_review', [['Mida sa kirjutad kuulutusse, kui sa müüd jalgratast?', 'a2-086'], ['Kuidas sa palud võõralt inimeselt abi?', 'a2-072'], 'Millal sa viimati rongi või bussiga sõitsid?']),
      B.text('087_d_situation', 'Jaamas', 'Laupäeval, 16. oktoobril, sõidab Tom rongiga Tallinnast Tartusse. Sofia on nädalavahetusel oma ema juures ja ootab teda Tartu jaamas. Tom on juba Balti jaamas. Äkki kuuleb ta valjuhääldist teadet ja vaatab tablood.'),
      B.match('087_d_same', 'Mida teadaanne tähendab?', 'Tom seletab Lucíale jaama keelt lihtsalt. Ühenda teadaande lause ja lihtne lause.', [
        ['Rong hilineb.', 'Rong tuleb hiljem.'], ['Buss väljub kell viis.', 'Buss läheb kell viis ära.'], ['Lennuk saabub kell kolm.', 'Lennuk tuleb kell kolm kohale.'], ['Kontsert jääb ära.', 'Täna kontserti ei ole.'],
        ['Pood suletakse kell üheksa.', 'Kell üheksa läheb pood kinni.'], ['Palume reisijatel oodata.', 'Reisijad peavad ootama.'], ['Muutus perroonil!', 'Rong läheb teiselt perroonilt.'], ['Vabandame hilinemise pärast!', 'Meil on kahju, et te peate ootama.'],
      ], 'full', 'g_vocab'),
      tag(B.reading('087_d_read', 'Mis Tomiga juhtub?', 'Vaata pealkirja ja arva, mis Tomiga juhtub. Siis loe lugu ja vasta.', 'Rong hilineb', [
        'Kell on 17.40. Tom seisab Balti jaamas ja vaatab tablood. Tema rong Tartusse peab väljuma kell 17.52. Siis kuuleb ta teadet:',
        '„Tähelepanu! Rong Tallinn–Tartu hilineb kakskümmend minutit. Rong väljub kell 18.12. Tähelepanu! Muutus perroonil! Rong väljub kolmandalt perroonilt, mitte esimeselt. Vabandame!”',
        'Tom helistab Sofiale. Sofia ootab teda Tartu jaamas. „Mu rong hilineb,” ütleb Tom. „Ma jõuan Tartusse umbes poole üheksaks.” Sofia vastab, et see pole probleem. Ta läheb vahepeal poodi.',
        'Siis kuuleb Tom uut teadet: „Palun ärge jätke oma kotte üksi!” Tom võtab oma koti. Ta läheb kohvikusse ja joob tassi kohvi. Kohvikus on soe. Seal istub ka üks vana naine. Ta küsib Tomilt: „Kas rong Tartusse on juba tulnud?” Tom seletab talle kõik ära. Ta räägib eesti keeles ja naine saab aru. Naine on väga rõõmus. Tom on ka rõõmus, sest ta sai ise hakkama. Kell kuus lähevad nad koos kolmandale perroonile.',
      ].join('\n\n'), [
        ['Mis kell pidi rong algul väljuma?', '17.52|kell 17.52'],
        ['Kui palju rong hilineb?', 'kakskümmend minutit|20 minutit'],
        ['Mis muutus peale aja?', 'perroon|perroon muutus|rong väljub kolmandalt perroonilt'],
        ['Miks Tom Sofiale helistab?', 'rong hilineb|ta jõuab hiljem|ta jõuab Tartusse hiljem'],
        ['Mida Sofia vahepeal teeb?', 'läheb poodi|ta läheb poodi'],
        ['Miks võtab Tom oma koti kaasa?', 'kotte ei tohi üksi jätta|teade palub kotte mitte üksi jätta|teade ütles nii'], ['Mis kell läheb Tom perroonile?', 'kell kuus|kuus|18'], ['Kellele Tom kohvikus kõik ära seletab?', 'vanale naisele|ühele vanale naisele'],
      ]), { task: 'R13' }),
      tag(B.reading('087_d_board', 'Tabloo Balti jaamas.', 'Tom vaatab tablood. Leia sealt õige rong. Vasta numbri või paari sõnaga.', 'Balti jaam, laupäev, 16. oktoober', [
        'Tartu — väljub 18.12 — perroon 3 — hilineb 20 minutit',
        'Narva — väljub 18.05 — perroon 2 — õigel ajal',
        'Viljandi — väljub 18.30 — perroon 1 — õigel ajal',
        'Aegviidu — väljub 18.40 — perroon 4 — jääb ära',
        'Keila — väljub 19.02 — perroon 1 — perroon muutus, enne oli 2',
        'Riisipere — väljub 19.15 — perroon 2 — õigel ajal',
        'Rakvere — väljub 19.40 — perroon 3 — hilineb 10 minutit',
        'Palun vaadake enne väljumist tablood veel kord, sest perroon võib muutuda. Infolaud on avatud kella üheksani õhtul. Piletit saab osta kassast, automaadist ja rongist. Vabandame ebamugavuse pärast!',
      ].join('\n'), [
        ['Mis kell väljub rong Narva?', '18.05|kell 18.05'], ['Kust väljub rong Viljandisse?', 'esimeselt perroonilt|perroonilt 1|1'], ['Milline rong täna ei sõida?', 'Aegviidu rong|rong Aegviidusse|Aegviidu'], ['Kui palju hilineb Tartu rong?', '20 minutit|kakskümmend minutit'],
        ['Mis perroonilt väljub Keila rong?', 'esimeselt|1|perroonilt 1'], ['Mis perroonilt läks Keila rong enne?', 'teiselt|2|perroonilt 2'], ['Mis rong väljub kõige hiljem?', 'Rakvere rong|rong Rakverre|Rakvere'], ['Kui palju hilineb Rakvere rong?', 'kümme minutit|10 minutit'], ['Mis kellani töötab infolaud?', 'kella üheksani|üheksani|21ni'],
      ]), { task: 'R08' }),
      tag(B.examListen('087_d_clips', 'Jaamas kostab veel teateid.', 'Tom kuuleb jaamas ja bussis kaheksat teadet. Kuula kaks korda ja vali.', 'choice', [
        'Teadustaja: Tähelepanu! Rong Narva väljub viis minutit hiljem, kell kaheksateist kümme. Palun oodake teisel perroonil.',
        'Teadustaja: Head reisijad! Rong Aegviidusse jääb täna ära. Järgmine rong väljub kell kakskümmend.',
        'Teadustaja: Palun ärge jätke oma kotte üksi! Kui näete võõrast kotti, öelge sellest jaama töötajale.',
        'Teadustaja: Järgmine peatus on Kaubamaja. Palun valmistuge väljumiseks ja hoidke käest kinni.',
        'Teadustaja: Lugupeetud reisijad! Piletikassa suletakse kümne minuti pärast. Pileti saab osta ka automaadist või rongist.',
        'Teadustaja: Tähelepanu! Rong Viljandist saabub kolmandale perroonile, mitte esimesele. Vabandame!',
        'Teadustaja: Head reisijad! Ootesaal on täna avatud kella kaheksani. Kohvik suletakse juba kell seitse.',
        'Teadustaja: Tähelepanu! Buss number seitse sõidab täna ainult Kaubamajani. Edasi palun minge bussiga number kaheksa.',
      ], [
        ['Mis kell väljub rong Narva?', 'kell 18.10', 'kell 18.05', 'kell 18.15'], ['Mis kell läheb järgmine rong Aegviidusse?', 'kell 20', 'kell 18.40', 'kell 19'], ['Mida teha võõra kotiga?', 'öelda töötajale', 'viia kassasse', 'võtta kaasa'],
        ['Kus buss kohe peatub?', 'Kaubamaja juures', 'jaama juures', 'turu juures'], ['Kust saab veel piletit osta?', 'automaadist', 'kohvikust', 'infolauast'], ['Kuhu rong Viljandist saabub?', 'kolmandale perroonile', 'esimesele perroonile', 'teisele perroonile'], ['Mis kell kohvik suletakse?', 'kell seitse', 'kell kaheksa', 'kell kuus'], ['Mis bussiga sõita pärast Kaubamaja?', 'number 8', 'number 7', 'number 3'],
      ]), { task: 'L01' }),
      tag(B.insertion('087_d_msg', 'Tomi sõnum Sofiale.', 'Tomi sõnumist on laused ära võetud. Pane iga lause õigesse kohta. Üks jääb üle.', 'Tere, Sofia!', [
        'Olen Balti jaamas ja mul on halb uudis. [[Minu rong hilineb kakskümmend minutit.]] Uus väljumise aeg on 18.12.',
        '',
        '[[Rong väljub kolmandalt perroonilt, mitte esimeselt.]] Ma ei tea veel, miks. Mul on aega, seega ma lähen vahepeal kohvikusse. Täna on jaamas palju inimesi ja kõik vaatavad tablood.',
        '',
        '[[Ma jõuan Tartusse umbes poole üheksaks.]] Kas sa saad mind jaamas oodata? [[Kui sul on aega, mine vahepeal poodi.]] Kohtumiseni!',
      ], ['Buss Pärnusse jääb täna ära.'], 'g_read'), { task: 'R16' }),
      B.notice('087_d_rule', 'Teadaanne on lühike.', [
        '**1. Tähelepanu!** — loe või kuula nüüd hoolega.',
        '**2. Mis muutus?** Rong **hilineb** 20 minutit. Buss **väljub** kell 18.12. Kontsert **jääb ära**.',
        '**3. Kus?** **kolmandalt** perroonilt (kust?) · **kolmandale** perroonile (kuhu?) · **järgmises** peatuses (kus?)',
        '**4. Mida teha?** **Palume** reisijatel oodata. **Palun ärge jätke** kotte üksi!',
        '**5. Vabandame!** / Aitäh!',
        'Teadaandes on tegusõna ta-vormis: **hilineb, väljub, saabub, algab**.',
        'Uus sõna: reisija — пассажир',
      ], 'full'),
      tag(B.vocab('087_d_vocab', 'Jaama sõnad.', ['teadaanne — объявление (по радио)', 'tähelepanu — внимание', 'hilinema — опаздывать', 'väljuma — отправляться', 'saabuma — прибывать', 'perroon — платформа', 'värav — выход, ворота', 'jääb ära — отменяется', 'kohver — чемодан', 'vabandama — извиняться']), { topic: ['teadaanne', 'perroon'] }),
      teach(tag(B.speaking('087_d_432', 'Üks ootamine, kolm korda.', 'Räägi paarilisele kolm korda, kuidas sa viimati jaamas ootasid: 2, 1,5 ja 1 minut.', [
        'Kus sa olid?', 'Mis muutus?', 'Kui kaua sa ootasid?', 'Mida sa vahepeal tegid?',
      ], [60, 120], ['Ma olin …', 'Tablool oli kirjas, et …', 'Vahepeal ma …']), { task: 'S08', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama lugu; õpetaja hoiab aega ja ei paranda.'),
    ],
    practice: [
      B.choice('087_p_where', 'Kust, kuhu või kus?', 'Tom kuuleb teateid ja paneb need vihikusse. Vali igasse lausesse vorm, mis sobib.', [
        ['Rong väljub … perroonilt.', 'teiselt', 'teisele', 'teisel'],
        ['Rong saabub … perroonile.', 'esimesele', 'esimeselt', 'esimesel'],
        ['Palume oodata … väravas.', 'neljandas', 'neljandasse', 'neljandast'],
        ['Rong hilineb kümme …', 'minutit', 'minut', 'minutiga'],
        ['Me väljume … peatuses.', 'järgmises', 'järgmisesse', 'järgmine'],
        ['Buss sõidab täna … teed.', 'teist', 'teine', 'teisel'], ['Lennuk saabub … väravasse.', 'viiendasse', 'viiendast', 'viiendas'], ['Palun väljuge … uksest.', 'tagumisest', 'tagumisse', 'tagumises'],
      ], 'full', 'g_notice'),
      B.bankText('087_p_cloze', 'Teadaanne bussijaamas.', 'Lucía loeb Pärnu bussi teadet. Pane sõnapangast igasse lünka sobiv sõna.', 'Buss Pärnusse', [
        'Tähelepanu! Buss Tallinn–Pärnu [[hilineb]] kolmkümmend minutit. Buss väljub kell 16.30 viiendalt [[platvormilt]], mitte kolmandalt.',
        '',
        'Järgmine [[peatus]] on Pärnu maantee. [[Palume]] reisijatel oodata ootesaalis. Buss [[saabub]] Pärnusse kell 18.40.',
        '',
        '[[Vabandame]] hilinemise pärast! Kohvikus saab vahepeal kohvi juua. Kassa on avatud kella kuueni. Kui teil on küsimusi, minge palun infolauda. Töötaja räägib eesti, vene ja inglise keelt. Bussis on tasuta internet. Pagas pange palun bussi alla, mitte istmele. Head reisi!',
      ], ['lennuk', 'väljus'], 'g_vocab'),
      teach(tag(B.adsmatch('087_p_news', 'Eksaminurk: kolm lühikest teksti.', 'Enne sõitu loeb Tom kolme teksti. Millisest tekstist lause on? Kirjuta täht.', [
        ['Uudis: rongid', 'Sel nädalavahetusel parandatakse raudteed Tapa ja Tartu vahel. Laupäeval ja pühapäeval hilinevad rongid Tartusse kuni kakskümmend minutit. Õhtused rongid pärast kella üheksat jäävad ära. Nende asemel sõidavad bussid, mis väljuvad Tapa jaamast. Piletid kehtivad ka bussis. Esmaspäeval sõidavad rongid jälle nagu tavaliselt. Täpsem info on raudtee kodulehel ja jaama kassas. Kui teil on väike laps või suur kohver, küsige abi jaama töötajalt. Vabandame ja täname kannatlikkuse eest. Palume vaadata enne sõitu tablood.'],
        ['Reklaam: Reisikohvik', 'Uus kohvik Balti jaamas! Kui rong hilineb, tule meile ootama. Meil on soe supp, kohv ja värsked saiad. Hommikul kella seitsmest kümneni on kohv poole hinnaga. Võta kaasa ka lõuna, see on odav ja kiire. Kohvikus on tasuta internet ja koht telefoni laadimiseks. Jaama teadaandeid kuuled ka meie juures. Oleme avatud iga päev kella seitsmest üheksani õhtul. Kui näitad oma piletit, saad koogi tasuta. Ootame sind ja sinu sõpru!'],
        ['Teade: bussijaam', 'Head reisijad! Tartu bussijaama ootesaal on 18.–29. oktoobrini remondi tõttu suletud. Piletikassa töötab sel ajal väikeses majas jaama kõrval. Bussid väljuvad samadelt platvormidelt nagu alati. Sõiduplaan ei muutu. Kohvreid me remondi ajal ei hoia. Palume tulla jaama kõige rohkem kümme minutit enne väljumist. Bussijuht müüb ka pileteid, aga maksta saab ainult kaardiga. Väikesed lapsed sõidavad tasuta. Kui teil on piletiga probleem, helistage numbril 742 1000. Töötajad aitavad teid hea meelega. Vabandame ebamugavuse pärast!'],
      ], [
        ['Siin saab telefoni laadida.', 'B'], ['Õhtul sõidab rongi asemel buss.', 'A'], ['Siia ei saa kohvrit jätta.', 'C'], ['Hommikul on üks jook odavam.', 'B'],
        ['Piletit saab osta teises kohas.', 'C'], ['Esmaspäeval on kõik jälle korras.', 'A'], ['Siin ei saa kaua oodata, sest ruum on kinni.', 'C'], ['Sama piletiga võib sõita ka bussiga.', 'A'],
      ]), { harno: 'R2' }),
        'Nagu Harno A2 lugemise 2. osas: laused ja kolm umbes 60-sõnalist teksti; õpilane teeb ise, ilma abita, umbes 10 minutit. Üks punkt lause eest.'),
      B.transformation('087_p_trans', 'Teadaande keel.', 'Sofia ütleb asja lihtsalt. Ütle sama mõte nii, nagu valjuhääldist kuuled. Vihje on antud.', [
        ['Rong tuleb kümme minutit hiljem.', 'hilineb', 'Rong hilineb kümme minutit.'],
        ['Buss läheb jaamast kell viis.', 'väljub', 'Buss väljub jaamast kell viis.'],
        ['Lennuk tuleb Tallinna kell kolm.', 'saabub', 'Lennuk saabub Tallinna kell kolm.'],
        ['Täna kontserti ei ole.', 'jääb ära', 'Kontsert jääb täna ära.|Täna jääb kontsert ära.'],
        ['Oodake, palun!', 'palume', 'Palume oodata.|Palume teil oodata.'], ['Pood läheb kinni kell üheksa.', 'suletakse', 'Pood suletakse kell üheksa.'], ['Ma ei tea, mis kell buss läheb.', 'väljub', 'Ma ei tea, mis kell buss väljub.'], ['Vabandust, et rong tuleb hiljem!', 'vabandame', 'Vabandame, et rong hilineb!|Vabandame hilinemise pärast!'],
      ]),
      B.dictation('087_p_dict', 'Valjuhääldi laused.', 'Õpetaja on valjuhääldi. Kuula iga lauset ja kirjuta see vihikusse.', ['Rong väljub teiselt perroonilt.', 'Lennuk saabub kell kolm.', 'Kontsert jääb täna ära.', 'Palume reisijatel oodata.', 'Järgmine peatus on Vabaduse väljak.', 'Vabandame hilinemise pärast!', 'Tähelepanu!', 'Rong hilineb kakskümmend minutit.']),
      B.phrasebank('087_p_phrases', [['Küsi tabloo kohta', ['Mis kell … väljub?', 'Kust see väljub?', 'Kas see hilineb?']], ['Ütle, mis muutus', ['See hilineb … minutit.', 'See väljub … perroonilt, mitte …', 'See jääb täna ära.']]]),
      teach(tag(B.rolecards('087_p_cards', 'Kaks poolt tablood.', 'A ja B näevad tabloo eri poolt. Küsige teineteiselt. Siis vahetage kaardid.',
        'Sinu kaardil: rong Tartusse, väljub 18.12 (enne 17.52), perroon 3, hilineb 20 minutit. Küsi B käest: Mis kell buss Pärnusse väljub? Kust? Kas see hilineb? Mis kell see saabub?',
        'Sinu kaardil: buss Pärnusse, väljub 16.30, platvorm 5, hilineb 30 minutit, saabub 18.40. Küsi A käest: Mis kell rong Tartusse väljub? Kust? Kas see hilineb? Mis kell see enne väljus?',
        ['Mis kell … väljub?', 'Kust see väljub?', 'Kas see hilineb?'], ['See väljub kell …', '… perroonilt', 'Jah, see hilineb … minutit.']), { task: 'S05', level: 3 }),
        'Üks-ühele: õpetaja on B. Õpilane küsib kõik neli küsimust ja kirjutab vastused üles. Siis vahetage rollid.'),
    ],
    transfer: [
      B.text('087_t_situation', 'Lennujaamas', 'Reede, 29. oktoober. Tom lendab Londonisse, sest tema emal on sünnipäev. Õde Emma ootab teda Londoni lennujaamas. Dmitri tõi Tomi autoga Tallinna lennujaama ja joob temaga kohvi. Tablool on kirjas: „Lend Londonisse hilineb 40 minutit. Uus väljumise aeg 14.20. Värav 8, mitte 3. Pardale minek 13.50.” Tom vajab veel kingitust oma emale.'),
      teach(tag(B.rolecards('087_t_desk', 'Infolauas.', 'A on reisija, B töötab infolauas. Rääkige 2 minutit, siis vahetage.',
        'Sa ei saanud teatest aru ja sul on vaja oma õele öelda täpne aeg. Küsi: aeg, värav, mida teha. Ütle, et sa oled mures.', 'Sa töötad infolauas. Lend hilineb 40 minutit, värav on 8. Vasta viisakalt ja rahulikult. Palu näidata pardakaarti.',
        ['Vabandust, ma ei saanud teatest aru.', 'Mis kell lend väljub?', 'Kus on värav number …?'], ['Lend hilineb …', 'Palun minge …', 'Pardale minek algab …']), { task: 'S10', level: 4 }),
        'Üks-ühele: õpetaja töötab infolauas ja räägib alguses liiga kiiresti. Õpilane palub korrata ja kontrollib aega. Siis vahetage rollid.'),
      teach(tag(B.ideaCard('087_t_plan', 'Mida Tom nüüd teeb?', 'Tom ja Dmitri on lennujaamas. Leppige kokku, mida Tom enne lendu teeb.',
        'Lend on 40 minutit hiljem. Praegu on kell 12.50. Pardale minek on kell 13.50. Tom vajab emale kingitust, õde ootab sõnumit ja kott on raske.',
        ['kingitus', 'sõnum Emmale', 'kohv Dmitriga', 'värav 8', 'kott', 'pass ja pardakaart'], 'Mida Tom teeb kõigepealt ja mis kell ta väravas on?', [90, 120]), { level: 4, main: true }),
        'Üks-ühele: õpetaja on Dmitri ja tahab enne kohvi juua. Õpilane ütleb, mis muutus, teeb ettepanekuid ja lepib aja kokku. Lõpus ütleb õpilane plaani täislausetega. Hinda: mis muutus, ettepanek, kas kokkulepe sündis.'),
      teach(tag(B.speaking('087_t_make', 'Sina oled teadustaja.', 'Tee kaubanduskeskuses kaks teadaannet, 1 minut kumbki. Paariline kirjutab muutused üles.', [
        'Pood suletakse varem: miks ja millal?', 'Kohvikus on täna allahindlus.', 'Parkla on suletud: kuhu minna?', 'Lift ei tööta: mida inimesed peavad tegema?',
      ], [45, 75], ['Head kliendid!', 'Tähelepanu!', 'Palume …', 'Aitäh!']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane on teadustaja, õpetaja kirjutab teate üles ja loeb selle tagasi. Õpilane parandab, kui midagi jäi valesti.'),
      tag(B.letter('087_t_sms', 'Sõnum Emmale.', 'Kirjuta Tomi eest Emmale, mis muutus ja millal ta jõuab (30–40 sõna).', 'Tere, Emma!', 'Kohtumiseni!', [30, 40]), { task: 'W08' }),
      withPicture(tag(B.speaking('087_t_record', 'Salvesta: pilt ja muutunud tee.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: pilt ja üks muutus sinu linnas.', ['Kus Viktor ja Anna on?', 'Mida Viktor Annale näitab?', 'Miks nad ei saa otse minna?', 'Mis sinu linnas viimati muutus?', 'Mida sa teed, kui sinu buss ei sõida?'], [45, 60], ['Pildil on …', 'Viktor näitab …', 'Minu linnas …']), { task: 'S06' })),
      B.rubric('087_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Õpilane ütleb selgelt, mis muutus: aeg, värav ja mida teha.', 'Kokkuleppes on ettepanek, vastus ja lõplik plaan.', 'Hilineb, väljub, saabub ja kust / kuhu vormid on õiged.', 'Sõnumis on muutus ja uus aeg (30–40 sõna).']),
      B.selfcheck('087_t_self', ['Ma loen tabloolt aega, väravat ja numbrit.', 'Ma ütlen, mis muutus: hilineb, väljub, jääb ära.', 'Ma küsin infolauast, kui ma aru ei saanud.', 'Ma lepin kokku, mida edasi teha.'], 'Lennujaamas ei eksi'),
    ],
  },

  'a2-088': {
    title: 'Juhis samm-sammult',
    canDo: 'Ma saan kuuldud juhisest aru ja kirjutan 60–80 sõnaga oma juhise: sammud on õiges järjekorras (esmalt, seejärel, lõpuks) ja teie-vormis.',
    discover: [
      B.review('088_d_review', [['Mida sa teed, kui tablool on kirjas, et sinu rong hilineb?', 'a2-087'], ['Mida sa teed oma õppimise plaani järgi iga päev?', 'a2-069'], 'Kas sa loed juhendit enne, kui uut masinat kasutad?']),
      B.text('088_d_situation', 'Pakiautomaadis', 'Esmaspäev, 18. oktoober. Sofia tellis internetist uued kõrvaklapid. Telefoni tuli sõnum: pakk ootab pakiautomaadis. Sofia ei ole automaati varem kasutanud. Ta seisab automaadi juures ja helistab Markusele, sest Markus saab pakke iga nädal.'),
      teach(B.examListen('088_d_call', 'Markus seletab telefonis.', 'Kuula Sofia kõnet kaks korda. Ühenda iga samm ja see, mida ta teeb.', 'match', [
        'Sofia: Tere, Markus! Mul on üks väike mure. Ma olen pakiautomaadi juures ja ei tea, mida teha.',
        'Markus: Tere! See on lihtne. Esmalt vajuta suurt nuppu „Võta pakk”.',
        'Sofia: Hea, vajutasin. Ekraanil on nüüd kolm keelt.',
        'Markus: Seejärel vali eesti keel. Sinu eesti keel on ju juba väga hea!',
        'Sofia: Aitäh! Ja nüüd küsib ta telefoninumbrit.',
        'Markus: Sisesta oma telefoninumber. Siis tuleb kood. Kood on sinu sõnumis, selles on kuus numbrit.',
        'Sofia: Oota, ma otsin sõnumit. Jah, leidsin. Ma sisestan selle. Mida ma nüüd teen?',
        'Markus: Vajuta „OK”. Väike uks läheb lahti.',
        'Sofia: Vau, uks avanes! Mu pakk on seal.',
        'Markus: Võta pakk välja. Ja lõpuks pane uks kinni, muidu automaat piiksub.',
        'Sofia: Selge. Aitäh, Markus! Homme toon sulle kohvi.',
      ], [
        ['1. samm', 'vajutab nuppu „Võta pakk”'], ['2. samm', 'valib eesti keele'], ['3. samm', 'sisestab telefoninumbri'], ['4. samm', 'sisestab koodi'], ['5. samm', 'vajutab „OK”'], ['6. samm', 'võtab paki välja'], ['7. samm', 'paneb ukse kinni'],
      ]), 'Mängi kõnet kaks korda. Õpilane ühendab sammud pärast teist kuulamist.'),
      B.reading('088_d_read', 'Juhis ekraanil.', 'Järgmisel päeval proovib Sofia üksi. Loe juhist ja seda, mis juhtus, ning vasta.', 'Kuidas pakk kätte saada?', [
        'Juhis ekraanil:\n1. Esmalt vajutage nuppu „Võta pakk”.\n2. Seejärel valige keel: eesti, vene või inglise.\n3. Sisestage oma telefoninumber.\n4. Sisestage kood. Koodis on kuus numbrit. Kood on teie sõnumis.\n5. Vajutage „OK”. Uks avaneb.\n6. Lõpuks võtke pakk ja sulgege uks.',
        'Sofia proovib täna ilma Markuseta. Ta vajutab nuppu ja valib eesti keele. Ta sisestab telefoninumbri. Sõnum on vana ja Sofia ei leia seda kohe. Ta proovib vale koodi. Ekraanil on punane kiri: „Vale kood!” Lõpuks leiab Sofia õige sõnumi. Ta sisestab koodi ja vajutab „OK”. Väike uks avaneb. Sofia võtab paki, aga unustab ukse lahti. Automaat piiksub. Üks vanem mees vaatab teda ja naeratab. Ta ütleb: „Minuga juhtus eile sama.” Sofia naerab ja sulgeb ukse. Kõrvaklapid on väga head. Õhtul kuulab ta nendega raadiot. Siis saadab ta Markusele sõnumi: „Ma oskan nüüd ise!”',
      ].join('\n\n'), [
        ['Mida tuleb teha kõigepealt?', 'vajutada nuppu „Võta pakk”|vajutada nuppu|vajutada „Võta pakk”'],
        ['Kust saab koodi?', 'sõnumist|telefonist'],
        ['Mitu numbrit on koodis?', 'kuus|6'],
        ['Miks on ekraanil punane kiri?', 'Sofia sisestas vale koodi|kood oli vale|vale kood'],
        ['Mis juhtub pärast „OK” vajutamist?', 'uks avaneb|väike uks avaneb'],
        ['Miks automaat piiksub?', 'uks on lahti|Sofia unustas ukse lahti|uks ei ole kinni'], ['Mida ütleb vanem mees?', 'Minuga juhtus eile sama|temaga juhtus sama'], ['Kellele saadab Sofia õhtul sõnumi?', 'Markusele'],
      ]),
      teach(tag(B.examListen('088_d_radio', 'Raadio: pakk automaadis.', 'Ülle räägib raadios kulleri Markoga. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ülle: Tere, kuulajad! Stuudios on kuller Marko. Marko, miks inimesed pakiautomaate nii palju kasutavad?',
        'Marko: Tere! Sest automaat on lahti iga päev ja igal ajal. Pole vaja kodus oodata. Kuller paneb paki automaati ja inimene saab sõnumi.',
        'Ülle: Mis on inimestele kõige raskem?',
        'Marko: Vana sõnum! Inimesed otsivad koodi ja ei leia. Teine asi on aeg. Pakk ootab ainult viis päeva. Siis viib kuller selle tagasi.',
        'Ülle: Ja kui automaat ei tööta?',
        'Marko: Siis helistage numbril, mis on ekraani all. Meie töötaja vastab kella kaheksast kaheksani. Ärge lööge ust! Seda juhtub üllatavalt tihti.',
        'Ülle: Kas ka vanemad inimesed oskavad automaati kasutada?',
        'Marko: Oskavad küll. Juhis on ekraanil kolmes keeles ja see on lühike. Minu vanaema on seitsekümmend viis ja võtab pakid ise. Esimesel korral aitas teda naaber, nüüd ta enam abi ei vaja. Ta ütleb, et see on lihtsam kui postkontoris järjekorras seista.',
      ], [
        ['Mis ajal automaat lahti on?', 'iga päev ja igal ajal', 'ainult päeval', 'esmaspäevast reedeni'], ['Mis on inimestele raske?', 'leida vana sõnum', 'lugeda ekraani', 'avada ust'], ['Kui kaua pakk ootab?', 'viis päeva', 'kaks päeva', 'kümme päeva'], ['Mida teha, kui automaat ei tööta?', 'helistada', 'lüüa ust', 'minna postkontorisse'],
        ['Mis ajani töötaja vastab?', 'kella kaheksani', 'kella viieni', 'kella kümneni'], ['Mitmes keeles on juhis?', 'kolmes', 'kahes', 'neljas'], ['Kes aitas Marko vanaema?', 'naaber', 'Marko', 'kuller'], ['Mis on vanaema arvates lihtsam?', 'pakiautomaat', 'postkontor', 'kuller'],
      ]), { task: 'L02' }), 'Mängi vestlust kaks korda. Pärast küsi: kas sina kasutad pakiautomaati?'),
      B.table('088_d_find', 'Leia juhisest tegusõnad.', 'Ekraani juhises on käsud. Kirjuta tabelisse iga käsk, ma-vorm ja sa-vorm.', 'Samm, Juhise sõna, ma-vorm, Sõbrale', [
        '1. samm | [vajutage] | [vajutama] | [vajuta]', '2. samm | [valige] | [valima] | [vali]', '3. samm | [sisestage] | [sisestama] | [sisesta]', '4. samm | [sisestage] | [sisestama] | [sisesta]', '5. samm | [vajutage] | [vajutama] | [vajuta]', '6. samm | [võtke] | [võtma] | [võta]', '6. samm | [sulgege] | [sulgema] | [sulge]',
      ], 'g_notice'),
      B.notice('088_d_rule', 'Juhise keel: teie-vorm.', [
        '**Järjekord:** **Esmalt** … → **Seejärel** … → **Siis** … → **Lõpuks** …',
        '**da-vorm → teie-käsk:** valida → **valige** · sisestada → **sisestage** · panna → **pange** · võtta → **võtke** · osta → **ostke**',
        '**Keeld:** **ärge** + sama vorm: **Ärge unustage** koodi! **Ärge sulgege** akent!',
        '**Mida?** vajutage **nuppu** (osastav) · sisestage **kood** · võtke **pakk** (terve asi)',
        'Sõbrale ütled sa-vormis: **vajuta, vali, sisesta, võta**.',
        'Uued sõnad: vajutama — нажимать · sisestama — вводить · nupp — кнопка',
      ], 'full'),
      tag(B.vocab('088_d_vocab', 'Juhise sõnad.', ['juhis — инструкция', 'esmalt — сначала', 'seejärel — затем', 'lõpuks — в конце', 'valima — выбирать', 'kinnitama — подтверждать', 'ekraan — экран', 'masin — машина, аппарат', 'samm — шаг', 'sulgema — закрывать']), { topic: ['esmalt', 'seejärel'] }),
      B.wordorder('088_d_order', 'Pane juhis kokku.', 'Sofia kirjutab sammud ümber, aga sõnad läksid sassi. Pane iga sammu sõnad järjekorda.', ['Esmalt valige oma keel.', 'Seejärel sisestage telefoninumber.', 'Vajutage rohelist nuppu.', 'Lõpuks võtke pakk välja.', 'Ärge unustage ust sulgeda.', 'Esmalt valige sihtkoht.', 'Seejärel sisestage oma kaart.', 'Ärge öelge PIN-koodi teistele.'], 'half', 'g_vocab'),
      teach(tag(B.speaking('088_d_say', 'Kas juhis aitab?', 'Räägi paarilisele: kas juhis aitab või on parem ise proovida? Too üks näide.', [
        'Mis masinat sa viimati esimest korda kasutasid?', 'Kas sa lugesid juhist?', 'Mis oli raske?', 'Kas parem on lugeda või kuulata?', 'Kes sind tavaliselt aitab?',
      ], [60, 120], ['Minu arvates …', 'Viimati ma …', 'Sest …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale järjest ühe minuti. Õpetaja ei paranda, küsib lõpus ainult „Miks?”.'),
    ],
    practice: [
      B.categorize('088_p_who', 'Sõbrale või võõrale?', 'Sofia kirjutab ühe juhise Annale, teise uuele kolleegile. Pane iga sõna õigesse rühma.', [
        ['Annale (sina)', ['vajuta', 'vali', 'sisesta', 'võta', 'ära unusta']],
        ['Uuele kolleegile (teie)', ['vajutage', 'valige', 'sisestage', 'võtke', 'ärge unustage']],
      ], 'full', 'g_vocab'),
      teach(tag(B.listening('088_p_voice', 'Eksaminurk: Ene sõnum.', 'Ene räägib uuest kodutööde lehest. Kuula kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Ene: Tere, head õppijad! Siin Ene Keelekoolist Sõna. Alates esmaspäevast, 25. oktoobrist, on meil uus kodutööde leht. Vana lehte me enam ei kasuta. Palun tehke kõik sammud selle nädala lõpuks valmis. See võtab ainult viis minutit. Vanad kodutööd jäävad teile alles. Te ei pea neid uuesti saatma.',
        'Ene: Esmalt minge kooli kodulehele. Seal üleval paremal on roheline nupp. Sellel on kirjas „Minu tunnid”. Vajutage seda nuppu. Kui te telefonis nuppu ei näe, kasutage arvutit. Vanad paroolid siin enam ei tööta. Uut parooli ei ole vaja, sest iga kord tuleb uus kood.',
        'Ene: Seejärel sisestage oma e-posti aadress. Siis saate kirja, kus on kood. Koodis on neli numbrit. Kood kehtib ainult kümme minutit, seega ärge oodake kaua. Kui kood ei tule, vaadake ka teisi kaustu.',
        'Ene: Kui te olete koodi sisestanud, valige oma rühm. Teie rühm on „Sügis A2”. Tunnid on ju esmaspäeviti ja kolmapäeviti kell kuus kuni kaheksa. Lehel näete ka oma õpetajat, tunni teemat ja kõiki kodutöid. Telefonis ja arvutis on leht ühesugune. Õpetaja näeb kohe, kes on oma kodutöö saatnud, ja saadab teile lehel oma parandused.',
        'Ene: Kodutööd saab saata lehel kuni kolmapäeva õhtuni. Paberil kodutöid me enam ei võta. Õpetaja vastab teile kahe päeva jooksul. Lõpuks vajutage nuppu „Salvesta”. Ärge unustage seda, muidu teie töö kaob. Kui te olete haige, kirjutage õpetajale samal lehel. Siis saate kodutöö saata ka järgmisel nädalal.',
        'Ene: Kui midagi ei tööta, tulge palun minu juurde. Minu ruum on number kaks, ja ma olen seal iga tööpäev kella kümnest kuueni. Võtke palun oma telefon kaasa, siis saame kohe koos proovida. Aitäh, head õppimist ja kohtumiseni järgmises tunnis!',
      ], ['Uus leht hakkab tööle [25. oktoobril|esmaspäeval].', 'Nupp on [roheline].', 'Koodis on [neli|4] numbrit.', 'Kood kehtib [kümme|10] minutit.', 'Rühma nimi on „[Sügis A2]”.', 'Kodutööd saab saata kuni [kolmapäeva] õhtuni.', 'Õpetaja vastab [kahe] päeva jooksul.', 'Ene ruum on number [kaks|2].']), { task: 'L03', harno: 'L3' }),
        'Nagu Harno A2 kuulamise 3. osas: monoloog, lühivastused, kuuleb kaks korda. Õpilane teeb ise, ilma abita, umbes 8 minutit. Üks punkt lünga eest.'),
      B.formtext('088_p_formtext', 'Pesumasina juhis.', 'Anna paneb pesumasina kõrvale juhise, aga vormid puuduvad. Pane sulgudes olev sõna juhisesse.', 'Pesumasina juhis', [
        'Esmalt [pange] (panema) pesu masinasse. Seejärel [sulgege] (sulgema) uks.',
        '',
        '[Valige] (valima) programm: 40 või 60 kraadi. Pange pesupulber väikesesse [kasti] (kast).',
        '',
        'Vajutage [nuppu] (nupp) „Start”. Ärge [avage] (avama) ust, kui masin töötab.',
        '',
        'Lõpuks [võtke] (võtma) pesu välja ja [riputage] (riputama) see kuivama.',
      ], 'g_notice'),
      tag(B.transformation('088_p_join', 'Kaks sammu üheks.', 'Juhis on Sofia arvates liiga pikk. Ühenda kaks sammu üheks lauseks antud sõnadega.', [
        ['Valige keel. Sisestage kood.', 'esmalt … seejärel', 'Esmalt valige keel, seejärel sisestage kood.'], ['Pange tass masina alla. Vajutage nuppu.', 'esmalt … siis', 'Esmalt pange tass masina alla, siis vajutage nuppu.'], ['Sisestage kaart. Valige pilet.', 'seejärel', 'Sisestage kaart, seejärel valige pilet.'], ['Võtke pakk. Sulgege uks.', 'lõpuks', 'Võtke pakk ja lõpuks sulgege uks.|Lõpuks võtke pakk ja sulgege uks.'],
        ['Avage leht. Vajutage nuppu.', 'esmalt … seejärel', 'Esmalt avage leht, seejärel vajutage nuppu.'], ['Oodake natuke. Võtke tšekk.', 'siis', 'Oodake natuke, siis võtke tšekk.'], ['Ärge unustage kaarti. Ärge unustage tšekki.', 'ega', 'Ärge unustage kaarti ega tšekki.'], ['Kontrollige hinda. Makske kaardiga.', 'siis', 'Kontrollige hinda, siis makske kaardiga.'],
      ]), { task: 'W09' }),
      B.errorfix('088_p_fix', 'Vead juhises.', 'Uus kolleeg kirjutas juhise ise ja tegi vigu. Paranda iga rida.', [
        ['Vajutage roheline nupp.', 'Vajutage rohelist nuppu.'], ['Sisestage teie PIN-kood.', 'Sisestage oma PIN-kood.'],
        ['Ärge unustage kaardi võtta.', 'Ärge unustage kaarti võtta.'], ['Esmalt valige keelt.', 'Esmalt valige keel.'], ['Ärge sulgege ukse!', 'Ärge sulgege ust!'], ['Lõpuks võtke paki.', 'Lõpuks võtke pakk.'], ['Seejärel valime keel.', 'Seejärel valige keel.'], ['Ärge jätage ust lahti!', 'Ärge jätke ust lahti!'],
      ]),
      teach(tag(B.speaking('088_p_retell', 'Jutusta kiiresti.', 'Jutusta paarilisele 1 minutiga, mis Sofiaga juhtus. Siis jutusta sama lugu kiiremini.', [
        'Mida Sofia tellis?', 'Mida ta esmalt tegi?', 'Mis läks valesti?', 'Kuidas lugu lõppes?',
      ], [60, 90], ['Sofia tellis …', 'Esmalt ta …', 'Äkki …', 'Lõpuks …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale kaks korda, õpetaja hoiab aega ja ei paranda.'),
      tag(B.writing('088_p_story', 'Sofia lugu kirjas.', 'Sofia saadab loo oma emale Helgile. Kirjuta tema eest 5–6 lauset.', [5, 6], ['esmalt', 'kood', 'lõpuks', 'uks'], 2), { task: 'W06' }),
      tag(B.planning('088_p_plan', 'Minu juhise plaan.', 'Vali masin või asi, mida sa hästi oskad. Kirjuta iga küsimuse juurde märksõnad.', ['Mis asja kohta juhis on?', 'Mis on esimene samm?', 'Mis on järgmised sammud?', 'Mida ei tohi unustada?'], 2), { task: 'W11' }),
    ],
    transfer: [
      B.text('088_t_situation', 'Uus kolleeg', 'Liis Laan kirjutab Sofiale: „Esmaspäeval, 1. novembril, tuleb meile uus kolleeg. Palun kirjuta talle juhis, kuidas kontori kohvimasinat või printerit kasutada.” Sofia kirjutab juhise ja näitab seda Annale. Samal õhtul helistab Anna naaber Viktor. Tema tahab internetist arsti juurde aega kinni panna, aga ei oska.'),
      teach(B.phoneCards('088_t_call', 'Viktor ja koduleht.', 'A on Viktor ja ei leia nuppu. B on Anna ja seletab. Siis vahetage.',
        'Viktor istub arvuti taga ja vaatab perearstikeskuse kodulehte. Ta tahab reedeks aega.',
        ['A (Viktor)', ['Ütle, mis probleem sul on.', 'Küsi, kus nupp on.', 'Ütle, mida sa ekraanil näed.', 'Küsi, mida sa pärast seda tegema pead.']],
        ['B (Anna)', ['Ütle, mida teha esmalt: nupp „Broneeri aeg”.', 'Ütle, mida teha seejärel: arst, päev ja kell.', 'Palu sisestada nimi ja number.', 'Ütle lõpuks: vajuta „Kinnita”.']], [90, 120]),
        'Üks-ühele: õpetaja on Viktor ja ei leia nuppu. Õpilane seletab sa-vormis, kontrollib, kas Viktor sai aru. Siis vahetage rollid.'),
      tag(B.examWriting('088_t_steps', 'Juhis uuele kolleegile.', 'Kirjuta uuele kolleegile 60–80 sõnaga juhis: kuidas kasutada kohvimasinat või printerit.', 'jutt', {
        situation: 'Sa ei tunne seda kolleegi veel, seega kirjuta teie-vormis. Kolleeg kasutab masinat esimest korda.',
        points: ['Mis masina kohta juhis on?', 'Mida teha esmalt ja seejärel?', 'Mida teha lõpuks?', 'Mida ei tohi unustada?'],
        words: [60, 80], opening: 'Tere!', closing: '',
      }), { main: true }),
      tag(B.writing('088_t_edit', 'Loe juhis üle.', 'Kontrolli oma juhises järjekorda ja teie-vormi. Kirjuta juhis puhtalt ümber.', [6, 8], ['esmalt', 'seejärel', 'lõpuks', 'ärge'], 2), { task: 'W10' }),
      tag(B.letter('088_t_note', 'Kiri Viktorile.', 'Kirjuta Viktorile sa-vormis 40–60 sõna: kuidas arsti juurde aega kinni panna.', 'Tere, Viktor!', 'Anna', [40, 60]), { task: 'W04' }),
      tag(B.speaking('088_t_record', 'Salvesta: kuidas see käib.', 'Salvesta kodus 45–60 sekundit: seleta sõbrale, kuidas sa teed midagi telefonis või kodus.', ['Mida sa seletad?', 'Mida teha esmalt?', 'Mida teha seejärel?', 'Mida teha lõpuks?', 'Mida ei tohi unustada?'], [45, 60], ['Esmalt …', 'Seejärel …', 'Lõpuks …', 'Ära unusta …']), { task: 'S15' }),
      B.rubric('088_t_rubric', 'Hindamine.', 'Õpetaja hindab juhist: iga rida 0–3 punkti, kokku 12 punkti.', ['Sisu: kõik sammud ja üks keeld on olemas (60–80 sõna).', 'Järjekord: esmalt, seejärel, lõpuks on õiges kohas.', 'Vormid: kolleegile teie-vorm, Viktorile sa-vorm.', 'Lõpuks on tekst puhtalt ümber kirjutatud.']),
      B.selfcheck('088_t_self', ['Ma saan kuuldud juhisest aru.', 'Ma ütlen: esmalt, seejärel, lõpuks, ärge unustage.', 'Ma moodustan teie-vormi: vajutage, sisestage, valige.', 'Ma kirjutan juhise 60–80 sõnaga.'], 'Samm-sammult selge'),
    ],
  },

  'a2-089': {
    title: 'Lühivastus kuuldu põhjal',
    canDo: 'Ma saan kuuldust aru ja panen telefonikõnest kirja nime, numbri, kellaaja, kuupäeva ja koha ning tutvustan seda infot uuele õppijale.',
    discover: [
      B.review('089_d_review', [['Mis on sinu juhises esimene samm?', 'a2-088'], ['Mida sa ütled õpetajale, kui sa sõnast aru ei saa?', 'a2-067'], 'Mis kuupäev täna on?']),
      B.text('089_d_situation', 'Ene palub abi', 'Kolmapäev, 20. oktoober. Novembris tuleb Keelekooli Sõna uusi õppijaid ja Enel on väga palju tööd. Telefon heliseb terve päeva. Ene palub rühmal teha infokaardi uuele õppijale: millal ja kus tunnid on, kellele helistada ja mida kaasa võtta. Kolmapäeval, 27. oktoobril, tutvustab iga paar oma kaarti. Kõigepealt kuulavad nad, mida uus õppija telefonis küsib.'),
      tag(B.listening('089_d_call', 'Natalja helistab koolile.', 'Natalja Orlova helistab Enele. Kuula kaks korda. Kirjuta lünka 1–2 sõna või number.', [
        'Ene: Keelekool Sõna, Ene kuulab. Tere!',
        'Natalja: Tere! Minu nimi on Natalja Orlova. Ma tahan eesti keele kursusele tulla. Kas teil on novembris kursus?',
        'Ene: Jah, uus rühm alustab esmaspäeval, kaheksandal novembril. Kas ma tohin teie nime üles kirjutada? Kuidas teie perekonnanimi on?',
        'Natalja: Orlova. O-R-L-O-V-A.',
        'Ene: Aitäh. Tunnid on esmaspäeviti ja kolmapäeviti kell kuus kuni kaheksa.',
        'Natalja: Vabandust, kas te saate korrata? Mis kell?',
        'Ene: Kell kuus kuni kaheksa õhtul. Kursus kestab kümme nädalat ja maksab sada kakskümmend eurot.',
        'Natalja: Hea. Kus kool asub?',
        'Ene: Pärnu maantee kümme, kolmandal korrusel. Klassi number on kolmsada viis.',
        'Natalja: Kas ma pean midagi kaasa võtma?',
        'Ene: Võtke kaasa vihik ja isikutunnistus. Palun öelge oma telefoninumber.',
        'Natalja: Viis-kaks, kolm-neli, üks-üks, kaheksa-kaheksa.',
        'Ene: Kas ma sain õigesti aru: 5234 1188?',
        'Natalja: Jah, õige. Suur aitäh! Head päeva!',
      ], ['Natalja perekonnanimi on [Orlova].', 'Uus rühm alustab [8. novembril|kaheksandal novembril].', 'Tunnid algavad kell [kuus|6|18].', 'Kursus kestab [kümme|10] nädalat.', 'Kursus maksab [sada kakskümmend|120] eurot.', 'Kool on Pärnu maanteel, maja number [kümme|10].', 'Klassi number on [305|kolmsada viis].', 'Natalja number on [5234 1188|52341188].']), { task: 'L07' }),
      B.notice('089_d_rule', 'Kuupäev, kell ja number.', [
        '**Mitmes?** 1. esimene · 2. teine · 3. kolmas · 4. neljas · 5. viies · 10. kümnes · 20. kahekümnes · 23. kahekümne kolmas',
        '**Mis kuupäeval?** -l: **kolmandal mail**, **kahekümnendal märtsil** (kuu nimi ka -l)',
        '**Mis kell?** kell pool kolm = 14.30 · veerand neli = 15.15 · kolmveerand neli = 15.45',
        '**Telefoninumber:** loe paarikaupa: 52 34 11 88 → viis-kaks, kolm-neli…',
        '**Nimi:** ütle tähthaaval: O-R-L-O-V-A',
        '**Kui ei saa aru:** Kas te saate korrata? · Palun aeglasemalt. · Kas ma sain õigesti aru: …?',
        'Uued sõnad: kuupäev — дата · kellaaeg — время · infokaart — информационная карточка',
      ], 'full'),
      tag(B.vocab('089_d_vocab', 'Kõne sõnad.', ['kabinet — кабинет', 'korrus — этаж', 'aadress — адрес', 'perekonnanimi — фамилия', 'tähthaaval — по буквам', 'kordama — повторять', 'aeglaselt — медленно', 'number — номер', 'kaart — карточка', 'kell — часы, время']), {}),
      tag(B.examListen('089_d_numbers', 'Numbrid ja kuupäevad.', 'Ene kuulab automaatvastajat. Kuula iga sõnumit kaks korda ja vali õige number.', 'choice', [
        'Ene: Esimene sõnum. Tere, siin Tom. Minu uus number on viis-kaks, seitse-üks, null-kuus, kolm-kolm.',
        'Ene: Teine sõnum. Tere! Lucía siin. Ma ei tule kaheteistkümnendal novembril tundi, sest ma olen Tartus.',
        'Ene: Kolmas sõnum. Tere, Ene! Olga räägib. Palun saada arve aadressile Kuuse tänav viisteist.',
        'Ene: Neljas sõnum. Tere! Dmitri siin. Mul on arsti juurde aeg kell veerand kuus, nii et ma tulen natuke hiljem.',
        'Ene: Viies sõnum. Tere! Maret räägib. Meie rühm on esmaspäeval klassis kakssada kaksteist, mitte kolmsada viis.',
        'Ene: Kuues sõnum. Tere! Siin Aune. Koosolek on neljandal novembril kell üks.',
        'Ene: Seitsmes sõnum. Tere! Natalja Orlova räägib. Minu kursus maksab sada kakskümmend eurot, kas nii? Palun helistage mulle.',
        'Ene: Kaheksas sõnum. Tere, Ene! Siin Sofia. Uus õpik maksab kakskümmend kaks eurot ja see on täna kohal.',
      ], [
        ['Tomi uus number:', '5271 0633', '5217 0633', '5271 6033'], ['Lucía ei tule:', '12. novembril', '20. novembril', '2. novembril'], ['Olga aadress:', 'Kuuse 15', 'Kuuse 50', 'Kuuse 5'],
        ['Dmitri aeg arsti juures:', '17.15', '17.45', '16.15'], ['Klass esmaspäeval:', '212', '305', '220'], ['Koosolek:', '4. novembril kell 13', '14. novembril kell 13', '4. novembril kell 11'], ['Kursuse hind:', '120 eurot', '112 eurot', '220 eurot'], ['Õpiku hind:', '22 eurot', '20 eurot', '12 eurot'],
      ], 'g_vocab'), { task: 'L10' }),
      tag(B.manymatch('089_d_check', 'Kuidas küsida?', 'Sa ei saanud Enest aru. Ühenda olukord ja küsimus, mida sa siis küsid.', ['Sa ei kuulnud kellaaega.', 'Inimene räägib väga kiiresti.', 'Sa ei tea, kuidas nime kirjutada.', 'Sa tahad numbrit kontrollida.', 'Sa ei kuulnud korrust.', 'Sa ei kuulnud kuupäeva.', 'Sa ei saanud aadressist aru.', 'Sa tahad kella kontrollida.'], ['Vabandust, mis kell?', 'Palun rääkige aeglasemalt.', 'Kas te saate nime tähthaaval öelda?', 'Kas ma sain õigesti aru: 5234 1188?', 'Mitmendal korrusel klass on?', 'Vabandust, mis kuupäeval?', 'Kas te saate aadressi korrata?', 'Kas ma sain õigesti aru: kell pool kolm?'], 'full', 'g_notice'), { task: 'G08' }),
      tag(B.reading('089_p_chat', 'Rühma sõnumid.', 'Rühm kogub infot sõnumigrupis. Loe sõnumid kahe minutiga läbi ja vasta.', 'Sügis A2 sõnumigrupp', [
        'Sofia: Tere kõigile! Mina ja Tom teeme infokaardi. Mis seal kindlasti olema peab?',
        'Lucía: Minu arvates aeg ja koht. Mina ei leidnud esimesel päeval klassi üles.',
        'Dmitri: Ja kellele helistada! Ene telefon on 5566 1122, ta vastab tööpäeviti kella kümnest kuueni.',
        'Olga: Ärge unustage parkimist. Kooli ees saab parkida ainult õhtul pärast kella viit.',
        'Tom: Bussiga on lihtsam. Number kolm ja number kaheksa peatuvad Vabaduse väljaku peatuses.',
        'Sofia: Aitäh! Kas hinna kirjutame ka?',
        'Dmitri: Jah, 120 eurot, õpik on hinna sees. Arve saab Enelt.',
        'Lucía: Kirjutage ka, et tund algab täpselt kell kuus. Maret ei oota kaua. Ma tean seda hästi.',
        'Olga: Ja mida kaasa võtta? Natalja küsis seda minult juba kaks korda.',
        'Tom: Vihik, pastakas ja isikutunnistus. Muud ei ole vaja.',
        'Sofia: Hea küll. Reedel saadan teile kaardi, siis saate seda veel parandada.',
      ].join('\n'), [
        ['Kes teeb infokaardi koos Sofiaga?', 'Tom'], ['Mis oli esimesel päeval Lucía jaoks raske?', 'klassi leida|ta ei leidnud klassi'], ['Mis numbril Ene vastab?', '5566 1122'], ['Mis kellani Ene vastab?', 'kuueni|kella kuueni'],
        ['Millal saab kooli ees parkida?', 'õhtul pärast viit|pärast kella viit'], ['Mis bussid peatuvad kooli lähedal?', 'kolm ja kaheksa|number 3 ja 8'], ['Kui palju kursus maksab?', '120 eurot|sada kakskümmend eurot'], ['Kellelt saab arve?', 'Enelt'],
      ]), { task: 'R12', fluency: true }),
      teach(tag(B.examListen('089_d_radio', 'Raadio: Ene telefonis.', 'Ülle räägib raadios Enega. Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna on stuudios Ene, Keelekooli Sõna administraator. Ene, mitu kõnet teile päevas tuleb?',
        'Ene: Tere! Sügisel umbes kolmkümmend. Inimesed küsivad aega, hinda ja seda, kus kool asub. Paljud on natuke närvis, sest nad räägivad võõras keeles.',
        'Ülle: Mis on kõige raskem?',
        'Ene: Numbrid ja nimed. Kui helistaja ütleb numbri väga kiiresti, ei saa ma seda kirja panna. Palun öelge number paarikaupa ja nimi tähthaaval.',
        'Ülle: Ja kui helistaja ise ei saa aru?',
        'Ene: Siis öelge julgelt: „Kas te saate korrata?” See ei ole viga. Mina kordan hea meelega kaks või kolm korda. Halb on see, kui inimene ütleb „jah”, aga tegelikult ta ei saanud aru.',
        'Ülle: Mida te soovitate teha enne kõnet?',
        'Ene: Kirjutage oma küsimused paberile. Võtke ka pliiats. Ja lõpus korrake faktid üle: „Kas ma sain õigesti aru: esmaspäeval kell kuus?” Siis on kõik selge.',
      ], [
        ['Enele tuleb sügisel päevas umbes kolmkümmend kõnet.', true], ['Helistajad küsivad kõige rohkem ilma kohta.', false], ['Ene jaoks on raske, kui number öeldakse väga kiiresti.', true], ['Nimi tuleb öelda tähthaaval.', true],
        ['Ene ei taha midagi korrata.', false], ['Ene arvates on halb öelda „jah”, kui sa aru ei saanud.', true], ['Küsimused tuleb enne kõnet paberile kirjutada.', true], ['Fakte ei ole vaja lõpus üle korrata.', false],
      ]), { task: 'L05' }), 'Mängi vestlust kaks korda. Pärast küsi: mis on sinu jaoks telefonis kõige raskem?'),
      teach(tag(B.speaking('089_d_say', 'Ütle tähthaaval.', 'Ütle paarilisele oma nimi, väljamõeldud number ja sünnipäev. Paariline kirjutab üles ja kordab üle.', [
        'Kuidas su nimi tähthaaval on?', 'Mis on su telefoninumber?', 'Mis kuupäeval on su sünnipäev?', 'Mis tänaval sa elad?', 'Mis on sinu lemmikkuupäev aastas ja miks?',
      ], [60, 90], ['O-R-L-O-V-A', 'Minu number on …', 'Minu sünnipäev on … -l.']), { task: 'S01', fluency: true }),
        'Üks-ühele: õpetaja kirjutab üles ja kordab meelega ühe numbri valesti. Õpilane parandab. Hoia tempot.'),
    ],
    practice: [
      B.translation('089_p_tr', 'Infokaart vene keeles.', 'Natalja saatis oma küsimused vene keeles. Kirjuta need eesti keeles vihikusse.', ['Курсы начинаются восьмого ноября.', 'Занятия в шесть часов.', 'Класс на третьем этаже.', 'Скажите, пожалуйста, по буквам.', 'Я правильно понял: 5234 1188?', 'Повторите, пожалуйста.', 'Говорите медленнее, пожалуйста.', 'Встреча четвёртого ноября.']),
      B.categorize('089_p_sort', 'Mis info see on?', 'Tom kirjutas märkmed, aga need on segamini. Pane iga märge õigesse rühma.', [
        ['kuupäev', ['8. novembril', 'kahekümne kolmandal mail', 'esimesel juunil']], ['kellaaeg', ['kell pool kolm', 'veerand neli', 'kell 18–20']], ['koht', ['Pärnu mnt 10', 'kolmandal korrusel', 'klass 305']], ['number', ['5234 1188', '120 eurot', 'kood 3511']],
      ], 'full', 'g_notice'),
      teach(tag(B.cloze('089_p_r5', 'Eksaminurk: Olga kiri.', 'Olga kirjutab sõbrannale Nataljale. Loe kirja ja vali igasse lünka üks sõna.', 'Tere, Natalja!', [
        'Kuulsin, et sa {*tuled|tulla|tuleb} meie kursusele! See on väga tore. Meie tunnid on esmaspäeviti ja kolmapäeviti kell kuus {*kuni|enne|pärast} kaheksa. Ma tulen otse töölt. Õhtul olen ma natuke väsinud, aga tunnis on alati lõbus.',
        '',
        'Kool on Pärnu maanteel, kolmandal {*korrusel|korrus|korrusele}. Lifti ei ole, aga trepp on lai. Kui sa tuled bussiga, {*välju|väljub|väljuda} Vabaduse väljaku peatuses. Sealt on kool viie minuti kaugusel. Autoga on raske, sest {*parkimine|parkima|pargib} on päeval kallis. Õhtul pärast kella viit saab kooli ees parkida.',
        '',
        'Esimesse tundi võta {*kaasa|koos|kokku} vihik ja isikutunnistus. Õpetaja {*nimi|nime|nimel} on Maret. Ta räägib aeglaselt, naerab palju ja kordab kõike, kui sa palud. {*Ära|Ärge|Ei} karda küsida! Kõik meie rühmas tegid alguses vigu. Tom eksis esimeses tunnis kümme korda ja nüüd on ta rühma parim.',
        '',
        'Õpikut ei pea poest {*ostma|ostan|ostes}, selle saad Enelt. Pärast tundi läheme me tihti {*kohvikusse|kohvikus|kohvikust} Pann. Seal räägime ainult eesti keeles ja Jaan parandab meie {*vigu|viga|veale}. Jaan teeb ka väga head suppi. Kui sa tahad, võid ka sina tulla. Ma hoian sulle kõrval koha. Ma olen väga rõõmus, et sa tuled!',
        '',
        'Sinu Olga',
      ], 'g_read'), { harno: 'R5', level: 2 }),
        'Nagu Harno A2 lugemise 5. osas: isiklik kiri, lüngad ja kolm valikut. Õpilane teeb ise, ilma abita, umbes 8 minutit. Üks punkt lünga eest.'),
      B.truefalse('089_p_tf', 'Kas see on õige?', 'Sofia kontrollib, kas ta sai sõnumitest aru. Kas lause on õige või vale?', [
        ['Lucía leidis esimesel päeval kohe klassi üles.', false], ['Ene vastab telefonile ka laupäeval.', false], ['Õhtul saab kooli ees parkida.', true], ['Buss number kolm peatub Vabaduse väljaku peatuses.', true],
        ['Õpik maksab eraldi.', false], ['Arve annab Maret.', false], ['Sofia ja Tom teevad kaarti koos.', true], ['Dmitri teab Ene telefoninumbrit.', true],
      ], 'full'),
      B.formtext('089_p_info', 'Infokaardi mustand.', 'Tom kirjutas kaardi mustandi. Pane sulgudes olev sõna õigesse vormi.', 'Info uuele õppijale', [
        'Uus kursus algab [kaheksandal] (8.) novembril. Kursus [kestab] (kestma) kümme nädalat.',
        '',
        'Tunnid on [esmaspäeviti] (esmaspäev) ja kolmapäeviti. Kool on avatud kella kümnest kella [kuueni] (kuus).',
        '',
        'Klass on [kolmandal] (kolmas) korrusel. Palun [helistage] (helistama) meile või [kirjutage] (kirjutama) e-kiri.',
        '',
        'Kui te ei saa aru, paluge õpetajal [korrata] (kordama).',
      ], 'g_notice'),
      B.crossword('089_p_cross', 'Infokaardi sõnad.', 'Tom kordab enne kaarti sõnu. Loe vihjet ja kirjuta sõna.', [['Maja osa: esimene, teine, kolmas …', 'korrus'], ['Tänav ja maja number', 'aadress'], ['Sinu nime teine osa', 'perekonnanimi'], ['Mitte kiiresti', 'aeglaselt'], ['Üks täht korraga', 'tähthaaval'], ['Ütle veel kord', 'korrata']]),
      B.dictation('089_p_dict', 'Ene dikteerib.', 'Ene loeb infokaardi faktid ette. Kuula ja kirjuta. Numbrid kirjuta numbritega.', ['Kursus algab 8. novembril.', 'Tunnid on kell 18–20.', 'Kursus maksab 120 eurot.', 'Helistage numbril 5566 1122.', 'Õpetaja nimi on Maret.', 'Klassi number on 305.', 'Minu telefoninumber on 5234 1188.', 'Kohtume 27. oktoobril.']),
      tag(B.examWriting('089_p_form', 'Registreerimisleht.', 'Täida kuuldud kõne järgi Natalja registreerimisleht lühidalt.', 'kusimustik', {
        situation: 'Ene palub sul Natalja andmed kooli vormile kirjutada.',
        questions: ['Ees- ja perekonnanimi', 'Telefoninumber', 'Kursuse algus (kuupäev)', 'Tundide päevad', 'Tundide aeg', 'Klass ja korrus', 'Mida tuleb kaasa võtta?', 'Hind'],
        words: [15, 40],
      }), { task: 'W07', level: 3 }),
    ],
    transfer: [
      B.text('089_t_situation', 'Infokaardi päev', 'Kolmapäev, 27. oktoober. Tund algab kell kuus. Enne tundi on Ene automaatvastajas veel kolm sõnumit, sest kursuse info muutus. Paar kuulab, parandab oma kaarti ja tutvustab seda siis uuele õppijale Nataljale.'),
      tag(B.listening('089_t_msgs', 'Kolm häälsõnumit.', 'Kaart peab olema täpne. Kuula sõnumeid kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Ene: Sõnum üks. Tere, siin Ene. Uue rühma klass muutus. Tunnid ei ole klassis kolmsada viis, vaid klassis kakssada kaksteist. See on teisel korrusel.',
        'Maret: Sõnum kaks. Tere, siin Maret. Ma olen esimesel nädalal Tartus, seega esimeses tunnis on õpetaja Aune. Tema telefon on viis-viis, kolm-kolm, kaks-kaks, üks-üks.',
        'Ene: Sõnum kolm. Tere veel kord, Ene jälle. Esimene tund on esmaspäeval, kaheksandal novembril. Palun tulge kümme minutit varem, kell kümme minutit enne kuut. Õpiku saab minu käest ruumist number kaks.',
      ], [
        'Uus klass on number [212|kakssada kaksteist].', 'See on [teisel] korrusel.', 'Esimesel nädalal on Maret [Tartus].', 'Esimeses tunnis on õpetaja [Aune].',
        'Aune number on [5533 2211|55332211].', 'Esimene tund on [8. novembril|kaheksandal novembril].', 'Tulla tuleb [kümme|10] minutit varem.', 'Õpiku saab ruumist number [kaks|2].',
      ]), { task: 'L04', level: 3 }),
      teach(tag(B.ideaCard('089_p_choose', 'Mis kaardile tuleb?', 'Kaardile mahub viis asja. Leppige paarilisega kokku, mis sinna tuleb.',
        'Te teete Sofia ja Tomiga infokaarti uuele õppijale. Kaart on väike.',
        ['aeg ja päevad', 'aadress ja klass', 'Ene telefon', 'hind', 'parkimine', 'buss', 'mida kaasa võtta', 'kohvik Pann'], 'Mis viis asja tulevad kaardile ja miks?', [90, 120]), { task: 'S03' }),
        'Üks-ühele: õpetaja on paariline ja tahab meelega kohviku kaardile panna. Õpilane põhjendab ja lepib kokku. Lõpus ütleb ta viis asja.'),
      tag(B.examWriting('089_t_card', 'Meie infokaart.', 'Kirjutage infokaart lõplikult: viis asja, mis te kokku leppisite, ja kõik muudatused (30–40 sõna).', 'kutse', {
        situation: 'Kaart on uuele õppijale, kes tuleb 8. novembril esimest korda. Kõik faktid peavad olema täpsed.',
        points: ['Millal tund on?', 'Kus see on?', 'Kellele helistada?', 'Mida kaasa võtta?'],
        words: [30, 40], opening: 'Tere tulemast!', closing: '',
      }), { task: 'W03' }),
      teach(tag(B.speaking('089_t_show', 'Tutvustage oma kaarti.', 'Tutvustage infokaarti 2 minutit paarilisele. Tema on Natalja ja küsib kaks küsimust.', [
        'Millal ja kus tunnid on?', 'Mis muutus?', 'Kellele tuleb helistada?', 'Mida tuleb kaasa võtta?', 'Mis on teie arvates kõige tähtsam?',
      ], [90, 120], ['Tere, Natalja! Tunnid on …', 'Klass on nüüd …', 'Kui sul on küsimusi, helista …']), { level: 4, main: true }),
        'Üks-ühele: õpetaja on Natalja, õpilane tutvustab kaarti ja vastab kahele küsimusele, näiteks „Mis kell ma pean tulema?” ja „Kas te saate seda korrata?”. Hinda: faktid täpsed, kuupäevad ja kell õiges vormis.'),
      tag(B.examWriting('089_t_quest', 'Sina oled uus õppija.', 'Ene annab igale uuele õppijale küsimustiku. Vasta enda kohta, lühidalt ja täpselt.', 'kusimustik', {
        situation: 'Keelekool Sõna tahab teada, kes uued õppijad on ja mis aeg neile sobib.',
        questions: ['Kuidas teie nimi on?', 'Mis on teie telefoninumber?', 'Mis keelt te kodus räägite?', 'Miks te eesti keelt õpite?', 'Mis päevadel te saate tulla?', 'Mis kell teile sobib?', 'Kuidas te kooli tulete?', 'Mis on teile eesti keeles kõige raskem?'],
        words: [15, 40],
      }), { level: 3 }),
      tag(B.speaking('089_t_record', 'Salvesta: kooli info.', 'Salvesta kodus 45–60 sekundit: sinu kool, töö või trenn. Ütle aeg, koht ja number.', ['Mis koht see on?', 'Mis tänaval ja korrusel see asub?', 'Mis päevadel ja mis kell sa seal oled?', 'Mis numbril saab sinna helistada?'], [45, 60], ['Ma käin …', 'See asub …', 'Mis kell …']), { task: 'S15' }),
      B.rubric('089_t_rubric', 'Hindamine.', 'Õpetaja hindab infokaarti ja tutvustust: iga rida 0–2 punkti.', ['Kaardil on viis asja ja kõik muudatused.', 'Nimed, numbrid ja kuupäevad on täpselt õiged.', 'Kuupäevad ja kellaajad on õiges vormis (8. novembril, kell 18).', 'Tutvustus on selge ja küsimustele vastatakse.']),
      B.selfcheck('089_t_self', ['Ma kirjutan kõnest üles nime, numbri, kuupäeva ja koha.', 'Ma ütlen kuupäeva sõnadega: kaheksandal novembril.', 'Ma palun korrata ja kontrollin infot.', 'Ma tutvustan infot uuele õppijale.'], 'Kõik on kirjas'),
    ],
  },

  'a2-090': {
    title: 'Kontroll 18 — info mõistmine',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et saan teadetest, juhistest ja kuuldud infost aru ja kirjutan lühikese teate (igas osas vähemalt 80%).',
    discover: [
      B.text('090_d_intro', 'Enne kontrolli', 'Selles moodulis lugesid sa teateid, rääkisid sellest, mis muutus, kirjutasid juhise ja panid kõnest faktid kirja. Täna kordame kõike. Järgmistel lehtedel on kontroll Harno A2 vormis. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('090_d_notice', 'Mooduli kokkuvõte', ['Teade: **mis, kus, millal, kellele, mida teha**. Palume **varuda**. **Helistage**!', 'Teadaanne: rong **hilineb**, buss **väljub**, lennuk **saabub**, kontsert **jääb ära**', 'Juhis: **esmalt, seejärel, lõpuks**; **vajutage, sisestage, valige**; **ärge unustage**', 'Kuupäev ja kell: **kaheksandal novembril, kell pool kolm**', 'Kui ei saa aru: **Kas te saate korrata? Kas ma sain õigesti aru: …?**']),
      tag(B.vocab('090_d_vocab', 'Mooduli sõnad.', ['teade — объявление, сообщение', 'kuulutus — объявление (частное)', 'teadaanne — объявление (по радио)', 'juhis — инструкция', 'samm — шаг', 'korrus — этаж', 'hilinema — опаздывать', 'number — номер', 'tasuta — бесплатно', 'kordama — повторять']), { topic: ['teadaanne'] }),
      B.reading('090_d_read', 'Jaani nädal.', 'Jaan märkab, et info on igal pool. Loe tema nädalast ja vasta kahe-kolme sõnaga.', 'Infot on igal pool', [
        'Jaan märkab, et ta loeb ja kuulab iga päev palju infot. Esmaspäeval nägi ta trepikojas teadet. Kolmapäeval ei olnud majas elektrit, sest keldris tehti remonti. Jaan laadis telefoni juba teisipäeval täis.',
        'Kolmapäeva hommikul sõitis ta rongiga Tartusse. Jaamas kuulis ta teadaannet: rong hilineb kümme minutit. Jaan ostis vahepeal automaadist kohvi. Automaadil oli juhis: esmalt valige jook, seejärel makske kaardiga.',
        'Tartus oli tal koosolek. Sekretär helistas ja ütles kabineti numbri. Jaan kirjutas selle kohe üles: kabinet 214, teine korrus.',
        'Õhtul kuulas Jaan häälsõnumit. Ema palus helistada tagasi enne kella üheksat. Jaan helistas kell kaheksa. Ta mõtles: hea, et ma saan eesti keelest nii palju aru!',
      ].join('\n\n'), [
        ['Miks ei olnud kolmapäeval elektrit?', 'keldris tehti remonti|oli remont'],
        ['Miks laadis Jaan telefoni teisipäeval täis?', 'kolmapäeval ei olnud elektrit|elektrit ei olnud'],
        ['Mida ütles teadaanne jaamas?', 'rong hilineb kümme minutit|rong hilineb'],
        ['Kuidas sai automaadist kohvi maksta?', 'kaardiga'],
        ['Mitmendal korrusel oli kabinet?', 'teisel|2.|teisel korrusel'],
        ['Kas Jaan helistas emale õigel ajal?', 'jah, ta helistas kell kaheksa|jah, enne üheksat|jah'],
      ]),
      B.truefalse('090_d_tf', 'Mida ma mäletan?', 'Enne kontrolli: mõtle mooduli peale. Kas see lause on õige või vale?', [
        ['Teates on tavaliselt info: mis, kus, millal, kellele.', true], ['„Palume vett varuda” tähendab, et vett ei ole vaja.', false],
        ['Rong, mis hilineb, tuleb hiljem.', true], ['„Seejärel” tähendab „kõige alguses”.', false], ['„Kahekümne kolmandal mail” on 23. mail.', true], ['Kontsert, mis jääb ära, algab hiljem.', false],
      ]),
      B.categorize('090_d_sort', 'Kuhu see kuulub?', 'Kordamine: mis tekstis sa neid sõnu näed? Sorteeri sõnad ja väljendid.', [
        ['Teade ja kuulutus', ['müüa', 'tasuta', 'lisainfo', 'kadunud']], ['Teadaanne', ['tähelepanu', 'hilineb', 'perroon', 'vabandame']],
        ['Juhis', ['esmalt', 'vajutage', 'sisestage', 'lõpuks']], ['Telefonikõne', ['kuupäev', 'kabinet', 'tähthaaval', 'korrata']],
      ]),
      B.wordforms('090_d_forms', 'Mooduli vormid.', 'Enne kontrolli: kirjuta sõna vormis, mida lause vajab.', [['panema', 'Palume uks kinni …', 'panna'], ['helistama', 'Palun … mulle!', 'helistage'], ['väljuma', 'Buss … kell viis.', 'väljub'], ['kolmas', 'Rong väljub … perroonilt.', 'kolmandalt'], ['unustama', 'Ärge … kaarti!', 'unustage'], ['viies', 'Kohtume … mail.', 'viiendal']]),
      B.transformation('090_d_trans', 'Ütle teisiti.', 'Kordamine: ütle sama mõte teisiti. Vihje on antud.', [['Rong tuleb hiljem.', 'hilineb', 'Rong hilineb.'], ['Kirjuta oma nimi!', 'teie: …', 'Kirjutage oma nimi!'], ['Ärge jätke kotte üksi!', 'palume', 'Palume kotte mitte üksi jätta.|Palume mitte jätta kotte üksi.'], ['Täna tundi ei ole.', 'jääb ära', 'Tund jääb täna ära.|Täna jääb tund ära.'], ['Pood läheb kinni kell kuus.', 'suletakse', 'Pood suletakse kell kuus.'], ['Vali keel. Vajuta nuppu.', 'esmalt … seejärel', 'Esmalt vali keel, seejärel vajuta nuppu.']]),
      B.errorfix('090_d_fix', 'Vead enne kontrolli.', 'Nii eksivad paljud õppijad. Vaata iga lauset ja kirjuta see õigesti.', [['Tunnid algavad viieteistkümnes novembril.', 'Tunnid algavad viieteistkümnendal novembril.'], ['Võtke oma passi kaasa.', 'Võtke oma pass kaasa.'], ['Kas te saate kordama?', 'Kas te saate korrata?'], ['Lennuk hilineb kaks tund.', 'Lennuk hilineb kaks tundi.'], ['Palume kirjutage õpetajale.', 'Palume kirjutada õpetajale.'], ['Rong saabub neljandal perroonil.', 'Rong saabub neljandale perroonile.']]),
      B.translation('090_d_tr', 'Enne kontrolli: vene keelest.', 'Kordamine: kuidas seda eesti keeles öeldakse? Kirjuta vihikusse.', ['Внимание! Поезд опаздывает на пять минут.', 'Просим подождать в зале ожидания.', 'Сначала нажмите кнопку.', 'Не забудьте закрыть дверь.', 'Встреча седьмого декабря.', 'Участие бесплатное для всех.']),
      B.speaking('090_d_say', 'Soojendus: info minu elus.', 'Enne kontrolli harjutame rääkimist. Vasta õpetajale täislausetega.', ['Mis teateid sa sel nädalal lugesid?', 'Mida sa teed, kui sinu buss hilineb?', 'Kuidas sa kasutad pakiautomaati?', 'Mis on sinu tähtsaim kuupäev sel kuul?'], [60, 120]),
      B.writing('090_d_write', 'Soojendus: lühike teade.', 'Sa kaotasid võtmed. Kirjuta trepikotta teade 5–6 lausega.', [5, 6], ['kadusid', 'palun', 'helistage', 'korter'], 2),
    ],
    practice: [
      PART('090_p_rpart', 'R', { minutes: 40, points: 32, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 32 punkti. Kontrolli eesmärk on vähemalt 26 punkti (80 %).' }),
      tag(B.choice('090_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege, mis olukorras te olete. Valige lause, mis sobib (A, B või C).', [
        ['Te ei saanud telefonis kellaajast aru.', 'Vabandust, kas te saate korrata?', 'Head aega ja aitäh!', 'Palju õnne sünnipäevaks!'],
        ['Te helistate kuulutuse peale.', 'Tere, ma helistan kuulutuse pärast.', 'Tere, ma ei tea, kes te olete.', 'Tere, kas te olete haige?'],
        ['Teie buss hilineb ja te jääte kohtumisele hiljaks.', 'Vabandust, ma jään natuke hiljaks.', 'Tere tulemast! Tulge sisse!', 'Aitäh kutse eest!'],
        ['Võõras küsib, kuidas automaadist piletit osta.', 'Esmalt valige sihtkoht.', 'Ma ei ole täna kodus.', 'Palun, võtke veel kooki!'],
        ['Te tahate kontrollida, kas number on õige.', 'Kas ma sain õigesti aru: 5512 3456?', 'Kas teil on number?', 'Kas see on teie auto?'],
        ['Infolaua töötaja annab teile vajaliku info.', 'Suur aitäh abi eest!', 'Kahjuks ma ei saa tulla.', 'Palun oodake mind siin!'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('090_p_r2', 'Lugemine 2. Kolm teksti.', 'Lugege kolme lühikest teksti. Kirjutage iga lause juurde tekst, kust see on (A, B või C).', [
        ['Uudis: uus buss', 'Alates esmaspäevast sõidab Mustamäelt kesklinna uus buss number 30. Buss väljub Sõpruse peatusest iga kahekümne minuti järel kella kuuest kümneni. Uues bussis on tasuta internet. Õhtul pärast kümmet buss ei sõida. Sõiduplaani leiab linna kodulehelt. Pileti saab osta telefoniga või bussijuhilt, aga bussijuhilt on see kallim.'],
        ['Reklaam: pakiautomaat', 'Uus pakiautomaat Kaubahalli ees! Automaat töötab iga päev ja igal ajal. Paki saab tellida kõigist poodidest. Pakk ootab teid automaadis viis päeva. Sisestage oma telefoninumber ja kood ja võtke pakk. Esimene pakk on sel kuul tasuta. Kui vajate abi, helistage numbril 600 1234. Vastame kella üheksast viieni.'],
        ['Teade: maja elanikud', 'Head elanikud! Reedel, 12. novembril tuleb majja korstnapühkija. Ta käib igas korteris kella kümnest neljani. Palun olge sel ajal kodus. Kui te ei saa kodus olla, andke võti naabrile või kirjutage majahaldurile. See töö on tasuta. Palume koerad ja kassid hoida teises toas. Aitäh! Majaühistu'],
      ], [
        ['Õhtul hilja seda kasutada ei saa.', 'A'], ['Telefoniga on odavam.', 'A'], ['Seda saab kasutada igal ajal, ka öösel.', 'B'], ['Kui ei saa ise olla, võib võtme jätta teisele inimesele.', 'C'], ['Lemmikloomad peavad olema eraldi.', 'C'], ['Esimene kord ei maksa midagi.', 'B'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('090_p_r3', 'Lugemine 3. Sildid ja teated.', 'Lugege silte. Milline silt sobib olukorraga? Kirjutage täht.', [
        ['A. Bussijaam', 'Pakihoid: 8–20. Üks päev 3 eurot.'],
        ['B. Apteek', 'Öösel helistage uksekella.'],
        ['C. Rohi', 'Võtta kaks korda päevas pärast sööki.'],
        ['D. Kaubamaja', 'Lifti asemel kasutage täna eskalaatorit.'],
        ['E. Hoov', 'Ainult jalgratastele. Autoga sissesõit keelatud.'],
        ['F. Kino', 'Piletit saab tagastada kuni 30 minutit enne seanssi.'],
      ], [
        ['Te tahate kohvri mõneks tunniks jätta.', 'A'], ['Kell on kaks öösel ja vajate ravimit.', 'B'], ['Arst andis teile tablette.', 'C'], ['Te tahate minna teisele korrusele, aga lift ei tööta.', 'D'], ['Te tahate oma ratta panna maja taha.', 'E'], ['Te ei saa täna filmi vaatama minna.', 'F'],
      ]), { harno: 'R3' }),
      B.reading('090_p_r4text', 'Lugemine 4. Tekst.', 'Lugege Olga lugu tema esimesest päevast. Küsimused on järgmises ülesandes.', 'Olga esimene päev uues kontoris', [
        'Olga alustas esmaspäeval tööd uues kontoris. Hommikul sai ta personalijuhilt e-kirja. Kirjas oli juhis: esmalt tule kell üheksa administraatori juurde, seejärel mine kolmandale korrusele kabinetti 305. Administraatori juures pidi Olga natuke ootama, sest tema kaart ei olnud veel valmis.',
        'Lift oli remondis, seega läks Olga trepist. Kabinetis 305 ootas teda kolleeg Eva. Eva näitas talle kontorit, kööki ja printerit. Printeri kõrval oli juhis: „Sisestage kood ja vajutage rohelist nuppu.” Olga proovis kohe. Esimene kord ei läinud hästi, sest kood oli vale. Eva naeris ja andis talle uue koodi.',
        'Kell kaksteist kuulis Olga teadet: „Tähelepanu! Täna kell kolm on koosolek teisel korrusel.” Olga kirjutas selle üles. Koosolekul sai ta teada, et kontor kolib aprillis uude majja. Õhtul helistas ta emale ja rääkis, et kõik läks hästi.',
      ].join('\n\n'), []),
      tag(B.choice('090_p_r4', 'Lugemine 4. Küsimused.', 'Lugege Olga lugu uuesti. Valige igale küsimusele õige vastus (A, B või C).', [
        ['Kust sai Olga esimese juhise?', 'e-kirjast', 'teadaandest', 'Evalt telefonis'],
        ['Miks pidi Olga administraatori juures ootama?', 'Tema kaart ei olnud veel valmis.', 'Ta tuli liiga vara.', 'Eva ei olnud veel tööl.'],
        ['Kuidas Olga kolmandale korrusele jõudis?', 'trepist', 'liftiga', 'koos Evaga liftiga'],
        ['Miks ei läinud esimene kord printeriga hästi?', 'Kood oli vale.', 'Printer oli katki.', 'Nupp ei töötanud.'],
        ['Mida sai Olga koosolekul teada?', 'Kontor kolib aprillis.', 'Lift on jälle korras.', 'Ta saab uue kolleegi.'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('090_p_r5', 'Lugemine 5. Kiri.', 'Lugege Tomi kirja. Valige igasse lünka sõna, mis sobib (A, B või C).', 'Tere, Emma!', [
        'Aitäh sõnumi {*eest|pärast|järgi}! Ma jõudsin hästi koju. Lend {*hilines|hilineb|hilinema} ainult kümme minutit. Oktoobris oli meie majas palju uudiseid.',
        '',
        'Ühel teisipäeval ei olnud {*sooja|soe|soojas} vett, sest torumees parandas torusid. Ma lugesin teadet uksel ja {*varusin|varuma|varuda} vett. Reedel oli meil naabrite õhtu.',
        '',
        'Keelekoolis on uus rühm. Mina ja Sofia tegime neile infokaardi. Kaardil on aeg, koht ja {*Ene|Enel|Enest} telefon. Me tutvustasime seda klassis ja Maret {*kiitis|kiitma|kiidab} meid väga.',
        '',
        'Palun ütle emale, et ma helistan talle {*pühapäeval|pühapäev|pühapäevast}. Kirjuta {*mulle|mina|minu} varsti!',
        '',
        'Sinu Tom',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('090_p_how', 'Mis mind aitas?', 'Kui lugemine on tehtud, märgi ausalt, mis sul täna õnnestus.', ['Ma vaatasin kõigepealt küsimusi ja alles siis teksti.', 'Ma ei jäänud võõra sõna taha kinni.', 'Ma kontrollisin lõpus iga vastuse üle.']),
      PART('090_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja teate eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('090_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage kuulutuse kaardi järgi sõbrale vähemalt 25 sõna: kes, kus, millal, kuidas ühendust saab.', 'teade', {
        situation: 'Kaart: Joogatunnid algajatele · õpetaja Kati Mägi · Pargi spordisaal, Pargi 3 · T ja N kell 18 · tel 5611 2233.',
        points: ['Kes õpetaja on?', 'Kus tunnid on?', 'Millal tunnid on?', 'Kuidas saab registreeruda?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.rubricW1('090_p_w1rubric', ['Kes õpetaja on?', 'Kus tunnid on?', 'Millal tunnid on?', 'Kuidas saab registreeruda?']),
      B.planning('090_p_draft', 'Mustand enne teadet.', 'Enne teate kirjutamist mõtle läbi. Kirjuta iga punkti juurde paar sõna.', ['Mis juhtus?', 'Millal ja kus?', 'Mida naabrid tegema peavad?', 'Kuidas sinuga ühendust saab?']),
      tag(B.examWriting('090_p_w2', 'Kirjutamine 2. Teade naabritele.', 'Te leidsite hoovist rahakoti. Kirjutage trepikotta teade, 40–60 sõna.', 'teade', {
        situation: 'Eile õhtul leidsite Kase 7 hoovist musta rahakoti. Rahakotis on pangakaart. Te elate korteris 12.',
        points: ['Mida te leidsite?', 'Millal ja kus?', 'Mida omanik peab tegema?', 'Kuidas teiega ühendust saab?'],
        words: [40, 60], opening: 'Head naabrid!', closing: '',
      }), { harno: 'W2a' }),
      B.rubricW2('090_p_w2rubric'),
    ],
    transfer: [
      B.text('090_t_situation', 'Kontroll: kuulamine ja rääkimine', 'See on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner. Eesmärk on igas osas vähemalt 80%.'),
      PART('090_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('090_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Head reisijad! Rong Tartu suunas väljub kell kaheksa nelikümmend viis teiselt perroonilt. Palun minge teisele perroonile.',
        'Teadustaja: Tähelepanu! Buss number kaksteist ei sõida täna kesklinna. Palun kasutage bussi number kolmteist.',
        'Teadustaja: Head kliendid! Täna on kõik puuviljad kolmkümmend protsenti odavamad. Pakkumine kehtib kella kaheksani.',
        'Teadustaja: Tähelepanu! Raamatukogu suletakse kümne minuti pärast. Palume raamatud kohe laenutada.',
        'Teadustaja: Lugupeetud külastajad! Kontsert algab pool tundi hiljem, kell kaheksa. Saali uksed avatakse kell pool kaheksa.',
        'Teadustaja: Järgmine peatus on Vabaduse väljak. Palun väljuge tagumisest uksest.',
        'Teadustaja: Tähelepanu! Lend Helsingisse jääb täna ära. Palume reisijatel minna infolauda.',
      ], [
        ['Kust rong Tartusse väljub?', 'teiselt perroonilt', 'esimeselt perroonilt', 'kaheksandalt perroonilt'], ['Mis bussiga saab kesklinna?', 'number 13', 'number 12', 'number 30'], ['Kui palju odavamad on puuviljad?', '30 %', '13 %', '8 %'], ['Millal raamatukogu suletakse?', '10 minuti pärast', '30 minuti pärast', 'kell kümme'],
        ['Mis kell kontsert algab?', 'kell 20', 'kell 19.30', 'kell 19'], ['Kust bussist väljuda?', 'tagumisest uksest', 'esimesest uksest', 'keskmisest uksest'], ['Kuhu lähevad lennu reisijad?', 'infolauda', 'väravasse', 'koju'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('090_t_l2', 'Kuulamine 2. Raadiovestlus.', 'Ülle räägib Sandra Rauaga. Kuulake kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna räägime teadetest. Stuudios on Sandra Raud, kes juhib oma maja majaühistut. Sandra, kas inimesed loevad teateid?',
        'Sandra: Tere! Paljud ei loe. Kui ma panin uksele paberi, et teisipäeval ei ole sooja vett, tuli hommikul üks noormees minu ukse taha ja küsis, miks vesi on külm.',
        'Ülle: Ja mida te siis tegite?',
        'Sandra: Nüüd teen teated lühemaks. Ainult viis asja: mis, kus, millal, kellele ja mida teha. Pikka teksti keegi ei loe.',
        'Ülle: Kas te saadate info ka telefoni?',
        'Sandra: Jah, meil on maja sõnumigrupp. Selles on juba kakskümmend viis inimest. Vanemad inimesed loevad siiski paberit, seega paber jääb ka.',
        'Ülle: Kas teated on ainult eesti keeles?',
        'Sandra: Ei, olulised teated on ka vene ja inglise keeles. Aga Tom, kes õpib eesti keelt, ütles, et ta loeb ainult eesti keeles. Ta tahab harjutada!',
        'Ülle: Mida te soovitate teiste majade inimestele?',
        'Sandra: Pange suured tähed ja kuupäev kohe esimesele reale. Ja kirjutage alati oma telefoninumber, siis inimesed saavad küsida.',
      ], [
        ['Kõik Sandra maja elanikud loevad teateid.', false], ['Üks noormees küsis, miks vesi on külm.', true], ['Sandra teeb teated nüüd pikemaks.', false], ['Sõnumigrupis on 25 inimest.', true], ['Tom tahab lugeda teateid eesti keeles.', true], ['Sandra soovitab kuupäeva panna teksti lõppu.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('090_t_l3', 'Kuulamine 3. Dmitri häälsõnum.', 'Kuulake Dmitri häälsõnumit Sofiale kaks korda. Kirjutage lünka üks või kaks sõna.', [
        'Dmitri: Tere, Sofia! Dmitri siin. Mul on sulle tähtis info eksami kohta.',
        'Dmitri: Eksamile saab registreeruda kuni reedeni, kahekümne kuuenda novembrini.',
        'Dmitri: Kõigepealt mine kodulehele. Seal vali A2 ja kuupäev. Eksam on kaheksandal detsembril.',
        'Dmitri: Eksam on Pärnu maantee kolmkümmend viis, teisel korrusel.',
        'Dmitri: Kaasa tuleb võtta isikutunnistus ja pastakas.',
        'Dmitri: Kui on küsimusi, helista mulle. Minu uus number lõpeb kolm-kolm.',
      ], ['Registreeruda saab kuni [reedeni|26. novembrini].', 'Eksam on [8. detsembril|kaheksandal detsembril].', 'Eksam on Pärnu maantee [35|kolmkümmend viis].', 'Eksam on [teisel] korrusel.', 'Kaasa tuleb võtta isikutunnistus ja [pastakas|pastaka].', 'Dmitri number lõpeb [33|kolm-kolm].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('090_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Anna ja Markus räägivad reedest. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Anna: Tere, Markus! Mis uudist? Kas sa kuulsid, et reedel ei ole kontoris elektrit?',
        'Markus: Jah, Liis saatis kirja. Kõik töötavad kodus. Mina ei saa, sest mu arvuti on remondis. Ma lähen kohvikusse Pann ja töötan sealt.',
        'Anna: Sofia ütles, et ta läheb Tartusse oma ema juurde ja töötab seal.',
        'Markus: Ja Liis? Tema ei jää kunagi koju.',
        'Anna: Liis läheb reedel laole. Seal on elekter. Ta kontrollib seal uusi pakke.',
        'Markus: Aga uus kolleeg? Kas ta teab?',
        'Anna: Jah, Kristjan tuleb alles esmaspäeval. Mina saatsin talle juhise, kuidas kohvimasinat kasutada.',
        'Markus: Väga hea! Ja mis sina reedel teed?',
        'Anna: Ma lähen hommikul Viktori juurde, sest tema arvuti ei tööta. Siis töötan kodus.',
        'Markus: Kas Viktor sai arsti juurde aja?',
        'Anna: Sai küll. Ta läheb reedel kell neli perearsti juurde, ja mina seletasin, kuidas sinna saada.',
        'Markus: Tore. Aga kas Jaan teab, et ma tulen terveks päevaks kohvikusse?',
        'Anna: Helista talle kohe! Jaan paneb sulle laua akna juurde.',
      ], [
        ['Markus', 'töötab kohvikus.'], ['Sofia', 'sõidab Tartusse.'], ['Liis', 'kontrollib laos pakke.'], ['Kristjan', 'tuleb esmaspäeval.'], ['Viktor', 'läheb arsti juurde.'], ['Jaan', 'paneb laua akna juurde.'],
      ]), { harno: 'L4' }),
      PART('090_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('090_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, kus te elate ja kust te tähtsat infot saate.', ['Mis teie nimi on ja kust te pärit olete?', 'Kus te elate ja kellega?', 'Mis teateid te oma majas näete?', 'Kuidas te tööle või kooli sõidate?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(withPicture(tag(B.speaking('090_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Vaadake pilti. Kirjeldage seda umbes üks minut. Siis vastake õpetaja küsimustele.', ['Kes on pildil ja kus nad on?', 'Mida nad teevad?', 'Mis tee on suletud?', 'Kuidas sina oma kodust jaama saad?', 'Mida sa teed, kui su buss jääb ära?'], [60, 120]), { task: 'S06', harno: 'S1' })),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas. Pilt on 22. tunnist (Anna ja Viktor jaama juures). Õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('090_t_s2', 'Rääkimine 2. Info telefonis.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Sa tahad keelekursusele tulla. Küsi: Millal kursus algab? Mis päevadel ja mis kell? Kus see on? Mis see maksab? Mida kaasa võtta? Palu üks kord korrata.', 'Sa töötad keelekoolis. Kursus algab 22. novembril, esmaspäeviti ja kolmapäeviti kell 18–20, Pärnu mnt 10, 120 eurot. Küsi nime ja telefoninumbrit ning palu öelda nimi tähthaaval.', ['Millal kursus algab?', 'Kas te saate korrata?', 'Kas ma sain õigesti aru: …?'], ['Kursus algab …', 'Kuidas teie nimi on?', 'Palun öelge tähthaaval.']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('090_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Teates on mis, kus, millal ja kontakt (40–60 sõna).', 'Vormid on õiged: palume + da-vorm, helistage, kolmandalt perroonilt, kaheksandal novembril.', 'Pildi kirjeldus on umbes minut, küsimused ja vastused on arusaadavad.']),
      B.selfcheck('090_t_self', ['Ma saan aru teadetest, siltidest ja juhistest.', 'Ma saan aru teadaannetest ja häälsõnumitest.', 'Ma kirjutan lühikese teate.', 'Ma küsin ja annan infot telefonis.'], 'Moodul 18 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P086 = {
  goal: 'õppija loeb trepikoja, poe ja linna teateid ning silte ja leiab, milline teade olukorras aitab (eksaminurk R3), ütleb ja kirjutab teate palve ja keelu (palume + da-vorm, palume mitte + da-vorm, helistage, tulge) ja aja (kella kümnest kaheni, esmaspäevast reedeni) ning kirjutab naabritele trepikoja teate (30–40 sõna).',
  core: 'Mäletad? suuliselt, ilma vaatamata: mis plaan sul muutus (tund 84), mida sa teed, kui laupäeval sajab (tund 83), kas sulle reedel kell kuus sobib (tund 82) (3) → KÜLM ÜLESANNE „Proovi kohe: sinu teade” ilma abita, õpetaja paneb kirja 3 märget (4) → sõnad (4) → eksaminurk R3: teated ja sildid (10) → mida see tähendab? (3) → Märka (4) → lüngad (5) → hääldusnurk: kass või kas? (3) → paaris: teade majale (6) → TEADE NAABRITELE (11) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → teated ja sildid → Märka → lüngad → teade naabritele → väljumine; mõtteküsimused, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'õpiku teadete asemel päris teated: õppija pildistab oma maja, töö või poe teate; paar leiab sealt, mis, millal ja mida teha, ning ütleb, kas teade on selge.',
  extra: 'õppija kirjutab sama teate teist korda lühemalt, nagu silt (kuni 12 sõna): Lift ei tööta 9–15. Palume kasutada treppi.',
  errors: ['„Palume ei parkida” → Palume mitte parkida (mitte + da-vorm)', '„kella üheksa kuni kella kuus” → kella üheksast kella kuueni (-st … -ni)', '„Palume helistage” → Palume helistada / Helistage palun!', '„Palume võtke kaasa” → Palume kaasa võtta'],
};
const P087 = {
  goal: 'õppija loeb kolme lühikest jaama ja reisi teksti ning leiab, millisest tekstist lause on (eksaminurk R2), ütleb, mis muutus (hilineb, väljub, saabub, jääb ära; kolmandalt perroonilt, teisele perroonile, neljandas väravas; kümme minutit), küsib infolauast, mis rong läheb järgmisena, ja ütleb sõbrale, millal ta jõuab.',
  core: 'Mäletad? suuliselt: mis teade on sinu maja uksel (tund 86), mis sinu plaanis muutus (tund 84), kas sulle laupäeval sobib (tund 82) (3) → sõnad (4) → eksaminurk R2: kolm teksti (10) → 1. KATSE: ütle sõbrale, mis muutus (3) → Märka (4) → lüngad (5) → hääldusnurk: küsimus või teade? (3) → paaris: kaks poolt tablood (6) → INFOLAUAS: rong jääb ära (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'kolm teksti → 1. katse → Märka → lüngad → infolauas → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'jaama asemel päris sõit: paar avab telefonis peatus.ee lehe, valib päris bussi ja mängib infolauda selle aja ja peatusega.',
  extra: 'paar teeb infolaua dialoogi teist korda ilma abikaardita: nüüd jääb ära ka buss ja reisija küsib, kas homme hommikul on rong.',
  errors: ['„rong väljub kolmas perroon” → rong väljub kolmandalt perroonilt (kust? -lt)', '„rong tuleb kolmandal perroonile” → kolmandale perroonile (kuhu? -le)', '„hilineb kümme minut” → kümme minutit (osastav)', '„rong jääb ära eile” → eile jäi rong ära'],
};
const P088 = {
  goal: 'õppija saab salvestatud juhisest aru (eksaminurk L3, ühe sõnaga lüngad), ütleb ja kirjutab juhise järjekorras (esmalt, seejärel, lõpuks), teeb da-vormist teie-käsu (valige, sisestage, pange, võtke) ja sina-käsu (vali, pane), keelab (ärge unustage / ära unusta), kirjutab etteütluse ja seletab teie-vormis juhise sõbrale sina-vormis; kaaslane loeb ja vastab.',
  core: 'Mäletad? suuliselt: mis rong läheb järgmisena, kui sinu rong jääb ära (tund 87), mida sa palud naabritel teha (tund 86), mis sinu plaanis muutus (tund 84) (3) → sõnad (4) → eksaminurk L3: juhis 2× (9) → proovi: kirjuta sõbrale kaks sammu (3) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (3) → etteütlus (5) → SELETA SÕBRALE (12) → loe kaaslase juhist ja vasta (4) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'juhis → Märka → lüngad → seleta sõbrale → kaaslase vastus → väljumine; etteütlus ja hääldusnurk koju (Harjuta).',
  alt: 'pakiautomaadi asemel päris masin: õppija valib masina, mida ta hästi oskab (kohvimasin, piletiautomaat, telefon), ja seletab seda sõbrale; kaaslane proovib sammud läbi.',
  extra: 'õppija kirjutab sama juhise teie-vormis võõrale inimesele (uus kolleeg) ja võrdleb: vali → valige, pane → pange.',
  errors: ['„Valide keel” → Valige keel (valida → valige)', '„Panage pakk kasti” → Pange pakk kasti (panna → pange)', '„Ärge unusta” → Ärge unustage (teie) / Ära unusta (sina)', '„Vajutage roheline nupp” → Vajutage rohelist nuppu (osastav)'],
};
const P089 = {
  goal: 'õppija saab telefonikõnest aru ja kirjutab üles kuupäeva, kellaaja, hinna, korruse, nime ja numbri, ütleb kuupäeva ja korruse järgarvuga (kaheteistkümnendal novembril, teisel korrusel), palub korrata ja kontrollib (Kas ma sain õigesti aru: …?), küsib märksõnade järgi (eksaminurk S2) ning helistab vestlusringi, kirjutab faktid üles ja parandab need, kui info muutub (varjatud info).',
  core: 'Mäletad? suuliselt: kuidas sa seletad sõbrale pakiautomaati (tund 88), mis rong läheb järgmisena (tund 87), mis teade on su maja uksel (tund 86) (3) → sõnad (4) → kõne spordiklubisse 2× (9) → 1. KATSE: küsi trenni kohta (3) → Märka (4) → lüngad (5) → hääldusnurk: kuus või kus? (3) → eksaminurk S2: küsi märksõnade järgi (6) → TELEFONIKÕNE VARJATUD INFOGA (12) → sõnum sõbrale (5) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'kõne → 1. katse → Märka → lüngad → telefonikõne → väljumine; eksaminurk S2 ja hääldusnurk koju (Harjuta).',
  alt: 'vestlusringi asemel päris koht: õppija valib päris trenni, kursuse või arsti, õpetaja on administraator; õppija kirjutab faktid üles ja kontrollib need lõpus üle.',
  extra: 'paar teeb kõne teist korda: nüüd ütleb administraator numbrid kiiresti ja helistaja palub kaks korda korrata.',
  errors: ['„kaheteistkümnes novembril” → kaheteistkümnendal novembril (järgarv + -l)', '„teine korrusel” → teisel korrusel', '„Kas te võite korrata?” → Kas te saate korrata?', '„Kas ma sain õige aru?” → Kas ma sain õigesti aru?'],
};
const P090 = {
  goal: 'kontroll 18: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 17; kirjutamine on tunni 86 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimine paaris (üks helistab, teine on administraator kaardiga, siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 86 külma ülesande teadet ja kontrolli teadet ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse silt ühe sõna järgi, mitte olukorra järgi', 'kirjutamisel puudub kontakt või aeg (kella …-st …-ni)', 'rääkimisel „kaheksas detsembril” → kaheksandal detsembril, „teine korrusel” → teisel korrusel'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 086 reading → writing: a notice on the stairwell door (cold task, the R3 corner)
  'a2-086': retire(OLD['a2-086'], {
    title: 'Teade trepikojas',
    canDo: 'Ma loen maja, poe ja linna teateid ja silte, leian, mis teade mind aitab, ja kirjutan naabritele selge teate: mis, millal ja mida teha.',
    teacherPage: P086,
    discover: [
      half(teach(tag(v6(B.writing('086_d_cold', 'Proovi kohe: sinu teade.', 'Sa leidsid hoovist võtme. Kirjuta naabritele lühike teade.', [3, 4]), { lines: 4 }), { task: 'W02', level: 3 }),
      `${planNote(P086)}\n\nMOODULI KÜLM ÜLESANNE (3–4 min, enne sõnu ja reeglit): õpilane kirjutab ilma abita 3–4 lauset trepikoja uksele. Õpetaja ei aita ega paranda. Pane kirja kolm märget: kas teates on mis, millal ja kontakt; kas palve on teate vormis (Palume … + da-vorm või Helistage!); kas aeg on õige (kella kuuest, pärast kella kuut, mitte „kella kuus kuni …”). Kontrolli 18 kirjutamine (leitud rahakott) on selle paralleel (sama olukord, uus asi, samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('086_d_vocab', 'Tunni sõnad.', ['teade — объявление', 'elanik — житель', 'trepp — лестница', 'hoov — двор', 'lift — лифт', 'remont — ремонт', 'suletud — закрыто', 'paluma — просить', 'tasuta — бесплатно', 'parkla — парковка']),
        { review: ['naaber', 'võti', 'muretsema'] }), { topic: ['trepikoda', 'keelatud', 'varuma', 'parkima', 'teade', 'teadet', 'teated', 'teateid', 'elanik', 'elanikud', 'elanikele', 'trepikoda', 'trepikoja', 'trepikojas', 'trepikotta', 'remont', 'remondi', 'suletud', 'keelatud', 'parkima', 'parkida', 'varuma', 'varuda', 'korteriühistu', 'majahaldur', 'majahaldurilt', 'koristuspäev', 'rehad', 'võtmehoidjaga', 'vestlusring', 'osalemine', 'apteek', 'lähim', 'rihma', 'prügikasti', 'kümnest', 'kaheni', 'kolmeni', 'reedeni', 'esmaspäevast'] })),
      teach(tag(B.adsmatch('086_d_signs', 'Eksaminurk: teated ja sildid.', 'Loe teateid. Milline teade aitab? Kirjuta täht.', [
        ['A. Lift', 'Head elanikud! Neljapäeval kella üheksast kolmeni lift ei tööta. Palume kasutada treppi.'],
        ['B. Vesi', 'Teisipäeval kella kümnest kaheni ei ole majas sooja vett. Palume vett varuda. Ärge muretsege, õhtul on vesi jälle olemas. Korteriühistu'],
        ['C. Hoov', 'Laupäeval kella kümnest kaheni on hoovis koristuspäev. Palume sel ajal hoovis mitte parkida.'],
        ['D. Leitud', 'Leidsin hoovist võtme punase võtmehoidjaga. Kas see on teie võti? Helistage palun numbril 5512 3456. Naaber korterist 4'],
        ['E. Apteek', 'Apteek on remondi tõttu suletud esmaspäevast reedeni. Lähim apteek on Pargi tänaval. Vabandame!'],
        ['F. Raamatukogu', 'Eesti keele vestlusring igal neljapäeval kella kuuest seitsmeni. Osalemine on tasuta. Tulge julgelt!'],
        ['G. Park', 'Koer peab pargis olema rihma otsas. Palume koera järelt koristada. Kotid on prügikasti kõrval.'],
        ['H. Pood', 'Pühapäeval on pood avatud kella kümnest kuueni. Esmaspäeval on pood suletud.'],
        ['I. Ujula', 'Ujula on suletud 1.–7. novembrini. Vabandame!'],
        ['J. Kino', 'Uus film igal reedel kell seitse. Pilet maksab kuus eurot.'],
      ], [
        ['Sa elad viiendal korrusel ja tuled neljapäeval kell kaks koju.', 'A'],
        ['Sa tahad teisipäeval kell üksteist duši all käia.', 'B'],
        ['Sinu sõber tahab laupäeva hommikul autoga hoovi parkida.', 'C'],
        ['Sa kaotasid eile oma võtme.', 'D'],
        ['Sinu lapsel on köha ja sa vajad kolmapäeval rohtu.', 'E'],
        ['Sa tahad tasuta eesti keelt rääkida.', 'F'],
        ['On pühapäev, kell on viis ja sa tahad leiba osta.', 'H'],
        ['Sa jalutad oma koeraga pargis.', 'G'],
        ['Sa tahad kolmandal novembril ujuma minna.', 'I'],
      ]), { harno: 'R3', task: 'R07', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 3. osas (teated ja sildid, olukord ↔ teade; üks teade jääb üle), 10 min, ilma abita. Lugemisstrateegia (olukord enne): „Loe enne olukord. Mis päev ja mis kell? Siis otsi teade.” Võti: A, B, C, D, E, F, H, G, I (J jääb üle). Siis joonib õpilane teadetes alla kõik palved (palume kasutada, palume varuda, palume mitte parkida, helistage, tulge) ja ajad (kella üheksast kolmeni, esmaspäevast reedeni) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: naaber (tund 72), võti (tund 72), muretsema (tund 77).'),
      half(teach(tag(B.choice('086_d_signq', 'Mida see tähendab?', 'Mõtle teadetele. Vali õige vastus.', [
        ['„Palume vett varuda.” Mida elanikud teevad?', 'Nad panevad enne vett valmis.', 'Nad ei kasuta vett.', 'Nad helistavad majahaldurile.'],
        ['„Palume hoovis mitte parkida.” Mida autoga teha?', 'Viia auto mujale.', 'Panna auto hoovi.', 'Pesta autot hoovis.'],
        ['Kellele helistab inimene, kes kaotas võtme?', 'naabrile korterist 4', 'majahaldurile', 'apteeki'],
        ['Mitu korda nädalas on vestlusring?', 'üks kord', 'kaks korda', 'iga päev'],
      ], 'half', 'g_read'), { task: 'R13', level: 3 }),
      'Neli küsimust mõtte kohta, 3 min. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Vastus ei ole tekstis sama sõnaga: varuda → panna enne vett valmis; mitte parkida → viia auto mujale; igal neljapäeval → üks kord nädalas.')),
      half(B.notice('086_d_notice', 'Märka: palume varuda', [
        'Palve teates: palume + da-vorm: Palume vett **varuda**. Palume **kasutada** treppi.',
        'Keeld: palume **mitte** + da-vorm: Palume hoovis mitte **parkida**.',
        'Teie-vorm: **Helistage** palun! **Tulge** julgelt!',
        'Aeg: kella **kümnest** **kaheni** · **esmaspäevast** **reedeni** (-st … -ni)',
        'Vene keeles „просим не парковать” — eesti keeles palume mitte parkida (mitte + da-vorm).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('086_p_gaps', 'Mis on teates?', 'Loe olukorda. Kirjuta teate sõna.', [
        'Sinu majas ei ole homme vett. Sa kirjutad: Palume vett [varuda]. (varuma)',
        'Lift on katki. Sa kirjutad naabritele: Palume [kasutada] treppi. (kasutama)',
        'Sa ei taha autosid hoovis. Palume hoovis [mitte] parkida. (keeld)',
        'Remont on kella 10–14. Remont on kella [kümnest] kaheni. (kümme)',
        'Apteek on kinni E–R. Apteek on suletud esmaspäevast [reedeni]. (reede)',
        'Sa leidsid võtme. Sa kirjutad omanikule: Palun [helistage] mulle! (helistama, teie)',
        'Sa kutsud naabreid hoovipeole. [Tulge] julgelt! (tulema, teie)',
        'Koristuspäev on kella 10–14. Palun tulge kella kümnest [kaheni]. (kaks)',
        'Sa kaotasid kassi. Kui näete teda, palume [helistada] numbril 5512 3456. (helistama)',
        'Sinu kord: Minu majas palume [mitte] … (sinu keeld)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.choice('086_p_pron', 'Hääldusnurk: kass või kas?', 'Kas kuulsid lühikest või pikka sõna? Vali ja korda.', [
        ['Sõna 1', 'kass', 'kas', 'kassi'],
        ['Sõna 2', 'linna', 'lina', 'linn'],
        ['Sõna 3', 'kotti', 'koti', 'kott'],
        ['Sõna 4', 'tule', 'tulle', 'tuli'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, välted: ütle igast reast võtmes oleva sõna (kass, linna, kotti, tule); õpilane valib ja kordab. kas (küsimus) on lühike, kass (loom) on pikk; lina (laual) — linna (lähen linna, pikk n); koti (koti sees) — kotti (panen kotti, pikk t); tule (tule siia!) — tulle (tulle = tulesse). Kuhu?-vorm on tihti pikem. Siis varjutamine: loe „Kadunud kass! Palume helistada. Tulge julgelt!”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('086_p_pair', 'Paaris: neli teadet uksel.', 'A räägib, mis teated uksel on. B küsib. Vahetage.',
        'Sina kirjeldad. Pildil on trepikoja uks ja neli teadet. Räägi umbes minut, mis teated need on ja millal (Esimene teade on remondist keldris: esmaspäevast reedeni kella …). Siis vasta B küsimustele lausega „Palume …”.',
        'Sina küsid. Kuula A kirjeldust. Siis küsi kolm küsimust pildi järgi: Mida me peame tegema? Millal see on? Kus see on? Vahetage: nüüd kirjeldad sina ja A küsib.',
        [], []), { task: 'S06', level: 3, fluency: true }),
      'Paaristöö pildi järgi, 6 min (üks-ühele: õpilane kirjeldab, õpetaja küsib; siis vahetus). Pildil on trepikoja uks ja neli teadet ainult märksõnadega (REMONT KELDRIS E–R 9–17, KOER RIHMA OTSA!, HOOVIPIDU REEDE 18–22, PRÜGI HOOVI TAHA): A teeb märksõnadest ise lause (Esmaspäevast reedeni kella üheksast viieni on keldris remont.), B küsib (Mida me peame tegema?) ja A vastab teate vormis (Palume koer rihma otsa panna. Palume prügi viia hoovi taha. Tulge reedel hoovipeole!). Valmis lauseid ei ole. Paranda ainult palume + da-vorm ja -st … -ni. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('086_t_notice', 'Teade naabritele.', 'Kirjuta trepikoja uksele teade, 30–40 sõna.', 'teade', {
        situation: 'Sinu majas on midagi uut: remont, koristuspäev, kadunud kass või leitud asi. Naabrid loevad sinu teadet trepikojas.',
        points: ['mis juhtub ja kus', 'millal (kella …-st …-ni)', 'mida naabrid peavad tegema (palume + da-vorm)', 'kuidas sinuga ühendust saada'],
        words: [30, 40],
      }), {
        taskType: 'message', realAddressee: 'naabrid, kes loevad teadet trepikojas',
        support: ['Head naabrid! …', 'Palume …', 'Kui teil on küsimusi, helistage …'],
        stretch: 'Lisa üks keeld: Palume mitte …',
      }), { task: 'W02', main: true, level: 4 }),
      'Põhiülesanne, 11 min, igaüks ise. Sama vorm kui Harno A2 kirjutamise 2. osa (teade, punktid, vähemalt 30 sõna). Õpilane valib ise, mis tema majas juhtub, ja kirjutab: pöördumine, mis ja kus, aeg (kella kümnest kaheni), palve (Palume …), kontakt. Õpetaja loeb teksti nagu naaber trepikojas ja ütleb, mida ta nüüd teeb — kui naaber ei tea, mida teha, on punkt puudu. Kontrolli: palume + da-vorm, palume mitte + da-vorm, -st … -ni. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks keeld.'),
      half(homeTask(teach(tag(B.speaking('086_t_home', 'Kodus: teade minu ümber.', 'Leia üks päris teade. Salvesta 45 sekundit. Harjuta → moodul 18.', [
        'Kus sa teadet nägid? Mis seal on kirjas? Mida see palub teha?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija leiab maja uksel, poes, töö juures või bussis ühe päris eestikeelse teate ja räägib ilma paberita, mis seal on kirjas (Uksel on teade, et … Palutakse …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 18: palume + da-vorm, palume mitte + da-vorm, -st … -ni (10 min).'))),
      half(exitCheck(tag(v6(B.writing('086_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks teate lause uuesti, õpetaja küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('086_t_self', ['Leian teatest, mis, millal ja mida teha.', 'Kirjutan: Palume vett varuda. Palume mitte parkida.', 'Naaber saab mu teatest aru ja teab, mida teha.'], 'Tund 86 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (naaber) ütleb, kas teade oli selge. Õpilane kirjutab ühe lause (Palume …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 087 reading → speaking: the train is late (the R2 corner, information desk, media log)
  'a2-087': retire(OLD['a2-087'], {
    title: 'Rong hilineb',
    canDo: 'Ma saan jaama teadetest aru, ütlen, mis muutus, küsin infolauast järgmise rongi kohta ja ütlen sõbrale, millal ma jõuan.',
    teacherPage: P087,
    discover: [
      teach(tag(v6(B.vocab('087_d_vocab', 'Tunni sõnad.', ['tähelepanu — внимание', 'väljuma — отправляться', 'saabuma — прибывать', 'platvorm — платформа', 'värav — выход, ворота', 'reisija — пассажир', 'peatus — остановка', 'sõiduplaan — расписание', 'kohver — чемодан', 'lõpuks — в конце']),
        { review: ['jaam', 'hilinema', 'muutus'] }), { topic: ['perroon', 'tabloo', 'ootesaal', 'hilineb', 'hilinevad', 'teadaanne', 'teadaandeid', 'tähelepanu', 'väljuma', 'väljub', 'väljuvad', 'saabuma', 'saabub', 'perroon', 'perroonilt', 'perroonile', 'platvorm', 'platvormilt', 'platvormidelt', 'värav', 'väravas', 'tabloo', 'tablood', 'reisija', 'reisijad', 'ootesaal', 'raudtee', 'raudteed', 'parandatakse', 'Tapa', 'kehtib', 'laadimiseks', 'pakihoid', 'piletikassa', 'sõiduplaanis', 'kolmandalt', 'neljandas', 'järgmises', 'Balti'] }), planNote(P087)),
      teach(tag(B.adsmatch('087_d_texts', 'Eksaminurk: kolm lühikest teksti.', 'Millisest tekstist lause on? Kirjuta täht A, B või C.', [
        ['A. Teade: rongid', 'Sel nädalavahetusel parandatakse raudteed Tapa ja Tartu vahel. Laupäeval ja pühapäeval hilinevad rongid Tartusse kuni kakskümmend minutit. Õhtused rongid pärast kella üheksat jäävad ära. Nende asemel sõidavad bussid, mis väljuvad Tapa jaamast. Buss jõuab Tartusse pool tundi hiljem kui rong. Rongipilet kehtib ka bussis. Esmaspäeval sõidavad rongid jälle nagu tavaliselt.'],
        ['B. Reklaam: jaama kohvik', 'Uus kohvik Balti jaamas! Kui rong hilineb, tule meile ootama. Meil on soe supp, kohv ja värsked saiad. Hommikul kella seitsmest kümneni on kohv poole hinnaga. Kohvikus on tasuta internet ja koht telefoni laadimiseks. Kui näitad oma rongipiletit, saad koogi tasuta. Oleme avatud iga päev kella seitsmest üheksani.'],
        ['C. Teade: bussijaam', 'Head reisijad! Bussijaama ootesaal on 18.–29. oktoobrini remondi tõttu suletud. Piletikassa töötab sel ajal väikeses majas jaama kõrval. Bussid väljuvad samadelt platvormidelt nagu alati, sõiduplaanis muutusi ei ole. Ka pakihoid on suletud, kohvreid me ei hoia. Vabandame!'],
      ], [
        ['Siin saab telefoni laadida.', 'B'], ['Õhtul sõidab rongi asemel buss.', 'A'], ['Siia ei saa kohvrit jätta.', 'C'], ['Hommikul on üks jook odavam.', 'B'],
        ['Piletit saab osta teises kohas.', 'C'], ['Esmaspäeval on kõik jälle korras.', 'A'], ['Sama piletiga võib sõita ka bussiga.', 'A'], ['Siin ei saa kaua oodata, sest ruum on kinni.', 'C'],
        ['Siin saab süüa sooja suppi.', 'B'], ['Bussid sõidavad samast kohast nagu enne.', 'C'],
      ]), { harno: 'R2', task: 'R08', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 2. osas (kolm umbes 60-sõnalist teksti, laused ↔ tekstid), 10 min, ilma abita. Lugemisstrateegia (laused enne): „Loe enne lause. Mõtle: kus see võib olla — rongis, kohvikus või bussijaamas? Siis otsi tekstist.” Lause ei ole tekstis sama sõnaga (laadida — laadimiseks, kinni — suletud). Võti: B, A, C, B, C, A, A, C, B, C. Siis joonib õpilane tekstides alla, mis muutus (hilinevad, jäävad ära, väljuvad, on suletud) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: jaam (tund 78), hilinema (tund 77), muutus (tund 84).'),
      half(teach(tag(B.choice('087_d_textq', 'Mida see tähendab?', 'Mõtle tekstidele. Vali õige vastus.', [
        ['Miks sõidavad õhtul rongi asemel bussid?', 'Raudteed parandatakse.', 'Bussid on odavamad.', 'Rongid on täis.'],
        ['Mida saad kohvikus tasuta, kui näitad piletit?', 'koogi', 'kohvi', 'supi'],
        ['Kui kaua on ootesaal kinni?', 'umbes kaks nädalat', 'üks päev', 'üks kuu'],
        ['Kus saab 20. oktoobril bussipiletit osta?', 'väikeses majas jaama kõrval', 'ootesaalis', 'rongis'],
      ], 'half', 'g_read'), { task: 'R14', level: 3 }),
      'Neli küsimust mõtte kohta, 3 min. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Vastus ei ole tekstis sama sõnaga: parandatakse raudteed → raudteed parandatakse; 18.–29. oktoobrini → umbes kaks nädalat; kassa töötab väikeses majas → seal saab piletit osta.')),
      half(teach(tag(B.speaking('087_d_try', 'Proovi: mis muutus?', 'Sõber ootab sind Tartus. Ütle talle, mis muutus.', [
        'Sinu rong läheb 20 minutit hiljem ja teiselt perroonilt. Helista sõbrale.',
      ], [30, 45]), { task: 'S02', level: 3, fluency: true }),
      '1. KATSE enne Märka-kasti (3 min, test-teach-test): õpetaja on sõber Tartus. Õpilane helistab ilma abita. Õpetaja kirjutab tahvlile kaks asja, mida õpilane ei osanud öelda (nt „rong tuleb hiljem 20 minut”, „teine perroon”). Põhiülesanne (infolaud) on 2. katse — pärast lünki parandab õpilane need ise (rong hilineb kakskümmend minutit, väljub teiselt perroonilt).')),
      half(B.notice('087_d_notice', 'Märka: rong hilineb', [
        'Mis muutus? Rong **hilineb**. Buss **väljub** kell 18.12. Rong **saabub** kell 20. Kontsert **jääb** ära.',
        'Kust? Rong väljub **kolmandalt** perroonilt. Kuhu? Rong saabub **teisele** perroonile.',
        'Kus? Oodake **neljandas** väravas. · **järgmises** peatuses',
        'Kui palju? Rong hilineb kümme **minutit** (mitu? + osastav).',
        'Vene keeles „с третьей платформы” — eesti keeles kolmandalt perroonilt (kust? -lt).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('087_p_gaps', 'Mis muutus?', 'Loe olukorda. Kirjuta tegusõna või järgarv.', [
        'Sa ootad rongi, aga see tuleb hiljem. Rong [hilineb] kümme minutit. (hilinema)',
        'Sa räägid sõbrale bussist: Buss [väljub] kell viis. (väljuma)',
        'Sõber küsib, millal lennuk tuleb. Lennuk [saabub] kell kolm. (saabuma)',
        'Sinu kontserti täna ei ole. Kontsert [jääb] ära. (jääma)',
        'Sa kuulad teadet: Rong väljub [kolmandalt] perroonilt. (kolmas, kust?)',
        'Sa ütled sõbrale: Rong saabub [teisele] perroonile. (teine, kuhu?)',
        'Lennujaamas: Palun oodake [neljandas] väravas. (neljas, kus?)',
        'Bussis ütled sa sõbrale: Me väljume [järgmises] peatuses. (järgmine, kus?)',
        'Sa ootasid jaamas kakskümmend [minutit]. (minut)',
        'Sinu kord: Minu buss tööle [väljub|hilineb|saabub] … (sinu buss või rong)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.choice('087_p_pron', 'Hääldusnurk: küsimus või teade?', 'Kas lause lõpp tõuseb või langeb? Vali ja ütle järele.', [
        ['Lause 1', 'Rong hilineb?', 'Rong hilineb.', 'Rong hilineb!'],
        ['Lause 2', 'Buss väljub kell viis.', 'Buss väljub kell viis?', 'Buss väljub kell viis!'],
        ['Lause 3', 'Tähelepanu!', 'Tähelepanu?', 'Tähelepanu.'],
        ['Lause 4', 'Teiselt perroonilt?', 'Teiselt perroonilt.', 'Teiselt perroonilt!'],
      ], 'half', 'g_notice'), { pronunciation: 'intonatsioon' }), { task: 'L01' }),
      'Hääldusnurk, 3 min, intonatsioon: loe igast reast võtmes oleva lause (esimene variant); õpilane valib ja kordab. Küsimus ilma „kas”-sõnata tõuseb lõpus (Rong hilineb? ↗), teade läheb lõpus alla (Buss väljub kell viis. ↘), „Tähelepanu!” on tugev ja selge, rõhk esimesel silbil (TÄ-he-le-pa-nu). Siis varjutamine: loe „Tähelepanu! Rong Tartusse hilineb kakskümmend minutit. Rong väljub teiselt perroonilt.”, õpilane räägib kohe kaasa, kaks korda — nagu teadustaja.')),
      teach(tag(B.rolecards('087_p_cards', 'Kaks poolt tablood.', 'A ja B näevad tabloo eri poolt. Küsige teineteiselt. Siis vahetage kaardid.',
        'Sinu kaardil: rong Tartusse, väljub 18.12 (enne 17.52), perroon 3, hilineb 20 minutit. Küsi B käest: Mis kell buss Pärnusse väljub? Kust? Kas see hilineb? Mis kell see saabub?',
        'Sinu kaardil: buss Pärnusse, väljub 16.30, platvorm 5, hilineb 30 minutit, saabub 18.40. Küsi A käest: Mis kell rong Tartusse väljub? Kust? Kas see hilineb? Mis kell see enne väljus?',
        ['Mis kell … väljub?', 'Kust see väljub?', 'Kas see hilineb?'], ['See väljub kell …', '… perroonilt', 'Jah, see hilineb … minutit.']), { task: 'S05', level: 3 }),
      'Paaristöö tunnis, 6 min, varjatud infoga (üks-ühele: õpetaja on B). Õpilane küsib kõik neli küsimust ja kirjutab vastused vihikusse. Võti A jaoks: buss väljub 16.30 viiendalt platvormilt, hilineb 30 minutit, saabub 18.40; B jaoks: rong väljub 18.12 kolmandalt perroonilt, hilineb 20 minutit, enne oli aeg 17.52. Paranda ainult kust? -lt (kolmandalt perroonilt) ja hilineb + minutit. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('087_t_info', 'Infolauas: rong jääb ära.', 'A küsib infolauast, B vastab tabloo järgi. Siis vahetage.',
        'Sa oled Balti jaamas. Sinu rong Tartusse kell 17.52 jääb ära. Sõber ootab sind Tartus. Küsi infolauast: mis rong läheb järgmisena, mis kell ja kust see väljub, mis kell see Tartusse saabub. Siis ütle B-le, mida sa sõbrale kirjutad.',
        'Sa töötad infolauas. Sinu tabloo: Tartu 17.52 — jääb ära; Tartu 18.40 — perroon 2, hilineb 10 minutit, saabub Tartusse 21.05; buss Tartusse 18.30 — bussijaamast, saabub 21.00. Vasta viisakalt. Paku kaks võimalust.',
        [], []), {
        taskType: 'roleplay',
        support: ['Vabandust, mu rong jääb ära. Mis rong läheb järgmisena?', 'Kust see väljub?', 'Mis kell see Tartusse saabub?'],
        stretch: 'Lõpus ütle sõbrale telefonis, mis kell sa jõuad ja kus ta sind ootab.',
      }), { task: 'S10', main: true, level: 4 }),
      'Põhiülesanne = 2. KATSE, 12 min, paaris (üks-ühele: õpetaja on infolaua töötaja; siis vahetus). A ei näe B tablood. A küsib (Mis rong läheb järgmisena? Kust see väljub? Mis kell see saabub?), B vastab ja pakub kaks võimalust (rong 18.40 teiselt perroonilt, hilineb kümme minutit, saabub 21.05; buss 18.30 bussijaamast, saabub 21.00). A valib ja ütleb põhjuse (Ma võtan bussi, sest see saabub varem.) ning ütleb sõbrale, mis muutus. Võrdle 1. katsega: kas „hilineb … minutit” ja „teiselt perroonilt” tulevad nüüd ise? Paranda ainult kust? -lt, kuhu? -le, hilineb + minutit ja jääb ära. Abikaart: kolm küsimust (märgi kasutamine). Lisaväljakutse: kõne sõbrale.'),
      half(homeTask(teach(v6(tag(B.speaking('087_t_home', 'Kodus: minu eesti keele võrgustik.', 'Leia päris sõiduplaan. Räägi 45 sekundit. Harjuta → moodul 18.', [
        'Ava peatus.ee (https://www.peatus.ee) või Elroni leht (https://elron.ee).',
        'Leia oma bussi või rongi aeg. Kirjuta üles kaks uut sõna.',
        'Ütle kolm lauset: Minu buss väljub … ja saabub …',
      ], [45, 60]), { task: 'S15' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje, salvestusena): õppija vaatab ise päris eestikeelset sõiduplaani (peatus.ee või Elron; lehte sisse ei kopeerita), kirjutab üles kaks uut sõna ja ütleb kolm lauset oma sõidu kohta (Minu buss väljub kell … ja saabub …). Järgmise tunni „Mäletad?” küsib, mis sõnad ta leidis. Harjuta → moodul 18: hilineb, väljub, saabub, kust? kuhu? kus? järgarvuga (10 min).'))),
      half(exitCheck(tag(B.speaking('087_t_exit', 'Väljumine: mis muutus?', 'Ütle 30 sekundiga: mis rongiga juhtus ja mida sa teed?', [
        'Mis jäi ära? Mis rong või buss läheb järgmisena? Kust see väljub?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('087_t_self', ['Saan jaama teadetest aru, mis muutus.', 'Ütlen: rong hilineb kümme minutit, väljub teiselt perroonilt.', 'Küsin infolauast ja leian uue rongi.'], 'Tund 87 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (infolaud) ütleb, kas küsimused olid selged. Õpilane kirjutab ühe lause (Rong väljub …-lt) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 088 listening → writing: an instruction (the L3 corner, dictation, mediation, a classmate answers)
  'a2-088': retire(OLD['a2-088'], {
    title: 'Kuidas see käib?',
    canDo: 'Ma saan kuuldust aru, kuidas masinat kasutada, ja kirjutan sõbrale lihtsa juhise: esmalt, seejärel, lõpuks.',
    teacherPage: P088,
    discover: [
      teach(tag(v6(B.vocab('088_d_vocab', 'Tunni sõnad.', ['juhis — инструкция', 'esmalt — сначала', 'seejärel — затем', 'vajutama — нажимать', 'nupp — кнопка', 'valima — выбирать', 'ekraan — экран', 'saatma — отправлять', 'kontrollima — проверять', 'aeglaselt — медленно']),
        { review: ['unustama', 'proovima', 'helistama'] }), { topic: ['sisestama', 'saaja', 'lõpuks', 'juhis', 'juhise', 'juhist', 'esmalt', 'seejärel', 'vajutama', 'vajutage', 'vajuta', 'nupp', 'nuppu', 'sisestama', 'sisestage', 'sisesta', 'ekraan', 'ekraani', 'saaja', 'pakiautomaat', 'pakiautomaadiga', 'pakiautomaati', 'automaat', 'automaadi', 'automaadis', 'postitöötaja', 'keskmine', 'suurus', 'saatmist', 'kasti', 'telefoninumber', 'valige', 'pange', 'võtke', 'makske', 'etteütlus'] }), planNote(P088)),
      twice(teach(tag(B.listening('088_d_steps', 'Eksaminurk: kuidas pakki saata?', 'Kuula juhist kaks korda. Kirjuta lünka üks sõna või number.', [
        'Postitöötaja: Tere! Täna räägin, kuidas pakiautomaadiga pakki saata. Paljud inimesed ei ole seda veel proovinud. See on lihtne ja võtab ainult viis minutit. Automaat on lahti iga päev ja igal ajal, ka öösel ja pühapäeval. Postkontorisse ei ole vaja minna.',
        'Postitöötaja: Esmalt pange asi kasti ja pange kast kinni. Seejärel minge automaadi juurde ja vajutage suurt rohelist nuppu „Saada pakk”.',
        'Postitöötaja: Siis valige keel. Automaadis on kolm keelt: eesti, vene ja inglise keel. Seejärel sisestage oma telefoninumber ja saaja telefoninumber.',
        'Postitöötaja: Siis valige paki suurus: väike, keskmine või suur. Väike pakk maksab neli eurot, suur pakk maksab seitse eurot. Üks raamat mahub väikesesse pakki. Makske kaardiga.',
        'Postitöötaja: Väike uks avaneb. Pange pakk sisse ja lõpuks pange uks kinni. Ärge unustage ust kinni panna! Kui uks on lahti, siis automaat piiksub. Saaja saab sõnumi ja koodi. Koodiga saab ta paki teisest automaadist kätte.',
        'Postitöötaja: Kui automaat ei tööta, helistage numbril, mis on ekraani all. Kui te ei leia nuppu, proovige uuesti või küsige abi. Head saatmist!',
      ], ['Paki saatmine võtab ainult [viis|5] minutit.', 'Esmalt pane asi [kasti].', 'Automaadis vajuta suurt [rohelist] nuppu.', 'Automaadis on [kolm|3] keelt.', 'Sisesta oma ja saaja [telefoninumber|telefoninumbri].', 'Suur pakk maksab [seitse|7] eurot.', 'Maksta saab [kaardiga].', 'Lõpuks pane [uks] kinni.', 'Saaja saab sõnumi ja [koodi|kood].', 'Kui automaat ei tööta, siis [helista|helistage].', 'Väike pakk maksab [neli|4] eurot.', 'Automaat on lahti ka [öösel|pühapäeval].', 'Üks raamat mahub [väikesesse|väikesse] pakki.'], 'g_listen'), { harno: 'L3', task: 'L03', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 3. osas (monoloog ≈ 1 min, lühivastused 1 sõna, kaks korda), 9 min, ilma abita. Kuulamisstrateegia (laused enne): „Loe enne laused. Kuula numbreid ja järjekorra sõnu: esmalt, seejärel, lõpuks.” Võti: viis, kasti, rohelist, kolm, telefoninumber, seitse, kaardiga, uks, koodi, helista, neli, öösel (või pühapäeval), väikesesse. Siis loe stsenaariumist kõik käsud (pange, minge, vajutage, valige, sisestage, makske, ärge unustage) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: unustama (tund 78), proovima (tund 79), helistama (tund 84). Uus salvestus (088_d_steps); vanad 088_d_call, 088_d_radio ja 088_p_voice jäävad alles.')),
      half(teach(tag(v6(B.writing('088_d_try', 'Proovi: kirjuta sõbrale.', 'Sõber ei oska pakki saata. Kirjuta talle kaks sammu.', [2, 2]), { lines: 2 }), { task: 'W11', level: 3 }),
      'Kuulamistund, 1. katse enne Märka-kasti (3 min): õpilane kirjutab kaks sammu ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „Esmalt panege asi kasti”, „Valite keel”); pärast lünkade ülesannet parandab õpilane need ise (Esmalt pane asi kasti. Seejärel vali keel.).')),
      half(B.notice('088_d_notice', 'Märka: esmalt valige', [
        'Järjekord: **Esmalt** … → **Seejärel** … → Siis … → **Lõpuks** …',
        'Teie-vorm (võõrale) tuleb da-vormist: valida → **valige**, sisestada → **sisestage**, panna → **pange**, võtta → **võtke**',
        'Sina-vorm (sõbrale): **vali**, **sisesta**, **pane**, **võta**',
        'Keeld: **Ärge** unustage! — sõbrale: **Ära** unusta!',
        'Vene keeles „выберите / выбери” — eesti keeles valige / vali (teie / sina).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('088_p_gaps', 'Kuidas see käib?', 'Loe olukorda. Kirjuta käsk või järjekorra sõna.', [
        'Sa kirjutad juhise uuele kolleegile: Esmalt [valige] keel. (valima, teie)',
        'Sa aitad võõrast automaadi juures: [Sisestage] oma telefoninumber. (sisestama, teie)',
        'Sa kirjutad juhise postkontoris: [Pange] pakk kasti. (panema, teie)',
        'Sa ütled võõrale piletiautomaadi juures: Lõpuks [võtke] oma kaart. (võtma, teie)',
        'Sa seletad sõbrale telefonis: Esmalt [vali] keel. (valima, sina)',
        'Sõber saadab pakki. Sa ütled: [Pane] uks kinni! (panema, sina)',
        'Sõber unustab alati koodi. Sa ütled: [Ära] unusta koodi! (keeld, sina)',
        'Sa kirjutad võõrale: [Ärge] unustage ust kinni panna! (keeld, teie)',
        'Sa seletad sammud: Esmalt vali keel, [seejärel] sisesta number. (järgmine samm)',
        'Sinu kord: Minu juhis sõbrale: Esmalt [vali|sisesta|pane|võta|vajuta|ava|mine] … (sinu masin)',
      ], '', 'half'), { task: 'G04' })),
      half(teach(tag(v6(B.speaking('088_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi koos õpetajaga, mitte pärast. Kaks korda.', [
        'Esmalt valige keel.',
        'Seejärel sisestage oma telefoninumber.',
        'Lõpuks pange uks kinni.',
        'Sinu kord: ütle sõbrale üks samm sina-vormis.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (ESmalt, SEEjärel, LÕpuks, VAlige); käsk läheb lõpus alla, hääl on rahulik ja selge, nagu postitöötaja. Lõpus „Sinu kord”: õpilane ütleb ühe sammu sina-vormis (Vali keel!).')),
      half(teach(tag(B.speaking('088_p_pair', 'Paaris: seleta sammud.', 'A seletab automaati, B teeb žeste. Siis vahetage.', [
        'Seleta paarilisele, kuidas automaadiga pakki saata: neli sammu, sina-vormis.',
      ], [45, 60]), { task: 'S13', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpilane seletab, õpetaja on sõber ja teeb käega iga sammu; siis vahetus). Valmis lauseid ei ole: A ütleb sammud ise (Esmalt pane asi kasti. Seejärel vajuta rohelist nuppu …), B teeb ainult seda, mis kuulis — kui samm on puudu, jääb B seisma ja küsib „Ja siis?”. Paranda ainult sina-vorm ja järjekorra sõnad. „Sinu kord” lause kirjutab õpilane ka Harjutasse.')),
      teach(tag(B.dictation('088_p_dictb', 'Etteütlus: juhis.', 'Kuula juhise lauset kaks korda. Kirjuta see vihikusse.', [
        'Esmalt valige keel.',
        'Seejärel sisestage oma telefoninumber.',
        'Vajutage rohelist nuppu.',
        'Ärge unustage ust kinni panna.',
        'Lõpuks võtke pakk välja.',
      ], 5), { task: 'L08', level: 3 }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: esmalt (s, lt), seejärel (ee, ä), sisestage (s-s-t), rohelist nuppu (osastav, pp), ärge unustage (ä, g), võtke (õ, tk). Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('088_t_explain', 'Seleta sõbrale: kuidas pakki saata?', 'Kirjuta sõbrale lihtne juhis, 30–40 sõna.', 'teade', {
        situation: 'Sõber kirjutab: „Kuidas ma saan pakiautomaadiga pakki saata?” Automaadi juhis on teie-vormis. Kirjuta sõbrale lihtsalt, sina-vormis. Kursusekaaslane loeb ja vastab.',
        points: ['mida teha esmalt', 'mida teha seejärel', 'mida ei tohi unustada (ära …)'],
        words: [30, 40],
      }), {
        taskType: 'mediation', peerReply: true, realAddressee: 'kursusekaaslane, kes loeb sinu juhise ja vastab, kas ta saab iga sammu teha',
        support: ['Esmalt pane …', 'Seejärel vali …', 'Ära unusta …!'],
        stretch: 'Lisa, mida teha, kui automaat ei tööta.',
      }), { task: 'W12', main: true, level: 4 }),
      'Põhiülesanne, 12 min, igaüks ise. Vahendamine: kuuldud juhis oli teie-vormis (Valige keel. Sisestage number.), sõbrale kirjutab õpilane sina-vormis ja lihtsalt (Esmalt pane asi kasti. Seejärel mine automaadi juurde ja vajuta rohelist nuppu …). Sama vorm kui Harno A2 kirjutamise 2. osa (sõnum, kolm punkti, vähemalt 30 sõna). Siis kaaslase vahetus (mooduli kaaslase vastus): lehed liiguvad, kaaslane loeb juhise ja vastab. Üks-ühele: õpetaja on kaaslane ja „teeb” sammud. Kontrolli: sina-vorm (vali, pane, võta), järjekorra sõnad, ära + käsk. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida teha, kui automaat ei tööta.'),
      half(teach(tag(v6(B.writing('088_t_reply', 'Vasta kaaslasele.', 'Loe kaaslase juhist. Kas saad aru? Vasta 2–3 lausega.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R12', level: 3 }),
      'Kaaslase juhis kui lugemistekst, 4 min: õpilane loeb juhise ja vastab ilma valmis lauseteta (Aitäh, nüüd ma oskan! / Ma ei saa aru, mida teha pärast numbrit. Mis nuppu ma vajutan?). Kui ta ei leia mõnda sammu, on juhises samm puudu — see on kirjutajale tagasiside. Kirjutaja loeb vastuse ja parandab väljumisel ühe lause.')),
      half(homeTask(teach(tag(B.speaking('088_t_home', 'Kodus: kuidas see käib?', 'Seleta üht masinat. Salvesta 45 sekundit. Harjuta → moodul 18.', [
        'Mida sa seletad (kohvimasin, pesumasin, telefon)? Mida teha esmalt, seejärel ja lõpuks? Mida ei tohi unustada?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija seletab ilma paberita ühte masinat, mida ta kodus või tööl kasutab (Esmalt pane … Seejärel vajuta … Ära unusta …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 18: teie-vorm ja sina-vorm (valige / vali, pange / pane), esmalt, seejärel, lõpuks (10 min); kirjuta etteütluse üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('088_t_exit', 'Väljumine: parem samm.', 'Kirjuta üks samm uuesti, kaaslase vastuse järgi.', [1, 2]), { lines: 2 }), { task: 'W12', level: 3 }))),
      half(teach(selfcheck('088_t_self', ['Saan kuuldud juhisest aru.', 'Kirjutan: Esmalt pane … Seejärel vali … Ära unusta!', 'Kaaslane saab mu juhise järgi iga sammu teha.'], 'Tund 88 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas juhis oli selge. Õpilane kirjutab ühe lause (Esmalt …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 089 listening → speaking: did I understand right? (the S2 corner, phone, hidden information)
  'a2-089': retire(OLD['a2-089'], {
    title: 'Kas ma sain õigesti aru?',
    canDo: 'Ma helistan, küsin kuupäeva, kellaaja ja koha, panen faktid kirja, palun korrata ja kontrollin, kas ma sain õigesti aru.',
    teacherPage: P089,
    discover: [
      teach(tag(v6(B.vocab('089_d_vocab', 'Tunni sõnad.', ['korrus — этаж', 'perekonnanimi — фамилия', 'tähthaaval — по буквам', 'kordama — повторять', 'trenn — тренировка', 'saal — зал', 'aadress — адрес', 'hind — цена', 'number — номер', 'aeg — время, приём']),
        { review: ['sobima', 'sõnum', 'kinnitama'] }), { topic: ['registreeruma', 'teisipäeviti', 'kellaaeg', 'kuupäev', 'kuupäeval', 'kellaaeg', 'korrus', 'korrusel', 'perekonnanimi', 'tähthaaval', 'kordama', 'korrata', 'trenn', 'trenni', 'joogatrenni', 'saal', 'saali', 'registreeruma', 'registreeruda', 'teisipäeviti', 'neljapäeviti', 'administraator', 'spordiklubi', 'Laine', 'kaheteistkümnendal', 'kahekümnendal', 'viiendal', 'kolmandal', 'neljandal', 'Popova', 'matt', 'vestlusring', 'vestlusringi', 'aeglasemalt', 'õigesti', 'viis-üks', 'kaks-kolm', 'neli-neli', 'seitse-null', 'kinnitan', 'ujumiskursusele', 'ujumiskursus', 'tantsukursus', 'tantsukursuse', 'laupäeviti', 'kolmapäeviti', 'esmaspäeviti', 'ujumismüts', 'kultuurimaja', 'sussid'] }), planNote(P089)),
      twice(teach(tag(B.listening('089_d_callb', 'Kõne spordiklubisse.', 'Kuula kõnet kaks korda. Kirjuta lünka 1–2 sõna või number.', [
        'Administraator: Spordiklubi Laine, tere! Kuidas saan aidata?',
        'Helistaja: Tere! Ma tahan tulla joogatrenni. Kas teil on uus rühm?',
        'Administraator: Jah, uus rühm alustab teisipäeval, kaheteistkümnendal novembril. Trennid on teisipäeviti ja neljapäeviti kell pool seitse.',
        'Helistaja: Vabandust, kas te saate korrata? Mis kell?',
        'Administraator: Kell pool seitse õhtul, see tähendab kaheksateist kolmkümmend. Trenn kestab ühe tunni.',
        'Helistaja: Selge. Kui palju see maksab?',
        'Administraator: Üks kuu maksab nelikümmend viis eurot. Esimene trenn on tasuta.',
        'Helistaja: Väga hea. Kus saal asub?',
        'Administraator: Pargi tänav kaksteist, teisel korrusel. Saali number on kakssada neli.',
        'Helistaja: Kas ma pean midagi kaasa võtma?',
        'Administraator: Võtke kaasa oma matt ja vesi. Kas teisipäev teile sobib? Palun öelge oma nimi ja telefoninumber.',
        'Helistaja: Jah, teisipäev sobib mulle hästi. Minu nimi on Irina Popova. Popova tähthaaval: P-O-P-O-V-A. Number on viis-üks, kaks-kolm, neli-neli, seitse-null.',
        'Administraator: Kas ma sain õigesti aru: viis-üks, kaks-kolm, neli-neli, seitse-null?',
        'Helistaja: Jah, õige.',
        'Administraator: Aitäh! Ma saadan teile täna sõnumi ja kinnitan teie koha. Kui te ei saa tulla, palun helistage meile. Kohtumiseni!',
      ], ['Uus rühm alustab [12. novembril|kaheteistkümnendal novembril].', 'Trennid on teisipäeviti ja [neljapäeviti].', 'Trenn algab kell [pool seitse|18.30].', 'Üks kuu maksab [45|nelikümmend viis] eurot.', 'Esimene trenn on [tasuta].', 'Saal on [teisel] korrusel.', 'Saali number on [204|kakssada neli].', 'Kaasa tuleb võtta matt ja [vesi|vett].', 'Helistaja perekonnanimi on [Popova].', 'Helistaja number on [5123 4470|51234470].', 'Saal asub [Pargi] tänaval.', 'Administraator saadab täna [sõnumi|sõnum].', 'Kui sa ei saa tulla, siis [helista|helistage].'], 'g_listen'), { task: 'L07', level: 3 }),
      'Tunni sisend, 9 min, ilma abita: telefonikõne (≈ 1,5 min, lühivastused 1–2 sõna või number, kaks korda). Kuulamisstrateegia (laused enne): „Loe enne laused. Mis puudub: kuupäev, kell, hind või number? Kirjuta numbrid numbritega.” Võti: 12. novembril, neljapäeviti, pool seitse (18.30), 45, tasuta, teisel, 204, vesi, Popova, 5123 4470, Pargi, sõnumi, helista. Siis loe stsenaariumist laused, kus helistaja palub korrata ja administraator kontrollib (Kas te saate korrata? Kas ma sain õigesti aru: …?), ja kuupäev ja korrus (kaheteistkümnendal novembril, teisel korrusel) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: sobima (tund 82), sõnum (tund 74), kinnitama (tund 82). Uus salvestus (089_d_callb); vanad 089_d_call, 089_d_numbers, 089_d_radio ja 089_t_msgs jäävad alles.')),
      half(teach(tag(B.choice('089_d_callq', 'Mida see tähendab?', 'Mõtle kõnele. Vali õige vastus.', [
        ['„Kas te saate korrata?” Miks helistaja nii ütleb?', 'Ta ei kuulnud hästi.', 'Ta tahab teist aega.', 'Ta ei taha tulla.'],
        ['Kui palju maksab esimene trenn?', 'see on tasuta', '45 eurot', '40 eurot'],
        ['Kuidas administraator numbrit kontrollib?', 'Ta kordab numbri.', 'Ta saadab sõnumi.', 'Ta küsib nime.'],
        ['Mis juhtub pärast kõnet?', 'Helistaja saab sõnumi.', 'Helistaja helistab uuesti.', 'Helistaja läheb kohe trenni.'],
      ], 'half', 'g_listen'), { task: 'L02', level: 3 }),
      'Neli küsimust mõtte kohta, 3 min. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Vastus ei ole kõnes sama sõnaga: „Kas ma sain õigesti aru: viis-üks, kaks-kolm …?” → ta kordab numbri; „Ma saadan teile täna sõnumi” → helistaja saab sõnumi.')),
      half(teach(tag(B.speaking('089_d_try', 'Proovi: küsi trenni kohta.', 'Helista spordiklubisse. Küsi kahte asja ja kontrolli vastust.', [
        'Millal algab? Mis kell? Kus? Kontrolli üks vastus üle.',
      ], [30, 45]), { task: 'S04', level: 3, fluency: true }),
      '1. KATSE enne Märka-kasti (3 min, test-teach-test): õpetaja on administraator ja ütleb ühe kuupäeva ja korruse (kahekümnendal novembril, viiendal korrusel). Õpilane helistab ilma abita. Õpetaja kirjutab tahvlile kaks asja, mida õpilane ei osanud öelda (nt „kahekümnes novembril”, „Kas te võite korrata?”). Põhiülesanne (telefonikõne) on 2. katse — pärast lünki parandab õpilane need ise (kahekümnendal novembril, Kas te saate korrata?, Kas ma sain õigesti aru?).')),
      half(B.notice('089_d_notice', 'Märka: kaheteistkümnendal novembril', [
        'Mis kuupäeval? järgarv + -l: **esimesel** mail · **kolmandal** juunil · **kaheteistkümnendal** novembril',
        'Mitmendal korrusel? **teisel** korrusel · **viiendal** korrusel',
        'Kui ei saa aru: Kas te saate **korrata**? Palun **aeglasemalt**.',
        'Kontrolli: Kas ma sain **õigesti** aru: teisipäeval kell pool seitse?',
        'Vene keeles „двенадцатого ноября” — eesti keeles kaheteistkümnendal novembril (järgarv + -l).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('089_p_gaps', 'Mis kuupäeval?', 'Loe olukorda. Kirjuta järgarv või sõna.', [
        'Sinu kursus algab 1. mail. Kursus algab [esimesel] mail. (1.)',
        'Sa räägid sõbrale: Mu sünnipäev on [kolmandal] juunil. (3.)',
        'Administraator ütleb: Rühm alustab [kaheteistkümnendal] novembril. (12.)',
        'Sa ütled oma aadressi: Ma elan [teisel] korrusel. (2.)',
        'Arsti kabinet on 5. korrusel. Kabinet on [viiendal] korrusel. (5.)',
        'Sa ei kuulnud kellaaega. Kas te saate [korrata]? (kordama)',
        'Inimene räägib telefonis kiiresti. Palun [aeglasemalt]! (aeglane)',
        'Sa kontrollid numbrit: Kas ma sain [õigesti] aru: 5123 4470? (õige)',
        'Sinu koosolek on 20. märtsil. Koosolek on [kahekümnendal] märtsil. (20.)',
        'Sinu kord: Ma elan [esimesel|teisel|kolmandal|neljandal|viiendal|kuuendal|seitsmendal|kaheksandal|üheksandal|kümnendal] korrusel. (sinu korrus)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('089_p_pron', 'Hääldusnurk: kuus või kus?', 'Mis number või sõna kõlas? Vali ja korda.', [
        ['Sõna 1', 'kuus', 'kus', 'kuu'],
        ['Sõna 2', 'kaheksas', 'kaheksa', 'kaheksast'],
        ['Sõna 3', 'neljandal', 'neljal', 'neljas'],
        ['Sõna 4', 'viiendal', 'viiel', 'viies'],
      ], 'half', 'g_notice'), { pronunciation: 'välted ja lõpud' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, välted ja lõpud: ütle igast reast võtmes oleva sõna (kuus, kaheksas, neljandal, viiendal); õpilane valib ja kordab. kus (küsimus) on lühike, kuus (6) pikk uu; kaheksa (8) — kaheksas (8., järgarv, -s lõpus); neljandal (mitmendal?) — neljal; viiendal — viiel. Telefonis kuuleb kuupäeva just lõpust: -ndal. Siis varjutamine: loe „Rühm alustab kaheteistkümnendal novembril, teisel korrusel.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.cloze('089_p_letter', 'Eksaminurk: Olga kiri.', 'Loe kirja. Vali igasse lünka üks sõna.', 'Tere, Natalja!', [
        'Kuulsin, et sa {*tuled|tulla|tuleb} meie eesti keele kursusele! See on väga {*tore|toredat|toreda}. Uus rühm alustab {*kolmandal|kolmas|kolmanda} detsembril. Tunnid on {*teisipäeviti|teisipäev|teisipäeval} ja neljapäeviti kell kuus {*kuni|enne|pärast} kaheksa.',
        '',
        'Kool on Pärnu maanteel, {*teisel|teine|teise} korrusel, ruumis kakssada neli. {*Lifti|Lift|Liftis} ei ole, aga trepp on lai. Kui sa tuled bussiga, {*välju|väljub|väljuda} Vabaduse väljaku peatuses. Sealt on kool viie minuti {*kaugusel|kaugus|kaugusele}.',
        '',
        'Esimesse tundi võta {*kaasa|koos|kokku} vihik ja pastakas. Õpetaja räägib aeglaselt ja kordab kõike, kui sa {*palud|paluma|palu}. {*Ära|Ärge|Ei} karda küsida! Esimene tund on {*tasuta|tasu|tasuks}, pärast maksad kuu eest nelikümmend {*eurot|euro|eurod}.',
        '',
        'Kui sa ei ole kindel, {*helista|helistama|helistab} mulle. Ma saadan sulle kooli {*aadressi|aadress|aadressil} sõnumiga.',
        '',
        'Sinu Olga',
      ], 'g_read'), { harno: 'R5', task: 'R03', level: 3 }),
      'Eksaminurk nagu Harno A2 lugemise 5. osas (isiklik kiri, lüngad, kolm valikut), 8 min, ilma abita. Lugemisstrateegia: „Loe enne kogu kiri. Siis vaata lünga ümber: mis sõna on enne ja pärast?” Võti: tuled, tore, kolmandal, teisipäeviti, kuni, teisel, Lifti, välju, kaugusel, kaasa, palud, Ära, tasuta, eurot, helista, aadressi. Üks punkt lünga eest. Kiri kordab tunni vorme: järgarv + -l (kolmandal detsembril, teisel korrusel).'),
      teach(tag(B.rolecards('089_p_pair', 'Paaris: küsi märksõnade järgi.', 'A küsib märksõnade järgi, B vastab kaardi järgi. Siis vahetage.',
        'Sina küsid. Sa tahad minna ujumiskursusele. Märksõnad: Millal algab? Mis päevadel? Mis kell? Hind? Kus? Mida kaasa võtta? Kirjuta vastused üles ja kontrolli üks: Kas ma sain õigesti aru …? Siis vasta B-le. Sinu tantsukursus: algab 10. jaanuaril, laupäeviti kell 11, 40 eurot kuus, kultuurimaja teisel korrusel, kaasa vesi ja sussid.',
        'Sina vastad. Ujumiskursus: algab 3. detsembril, esmaspäeviti ja kolmapäeviti kell 19, 60 eurot kuus, ujula Kase tänav 5, kaasa ujumismüts ja rätik. Vahetage: nüüd küsid sina A-lt tantsukursuse kohta (märksõnad samad) ja kirjutad vastused üles.',
        [], []), { task: 'S02', level: 3, fluency: true }),
      'Paaristöö nagu Harno A2 rääkimise 2. osas (märksõnad: üks küsib, teine vastab, siis vahetus), 6 min (üks-ühele: õpilane küsib, õpetaja vastab; siis vahetus). Valmis lauseid ei ole: õpilane teeb märksõnast ise küsimuse (Millal kursus algab? Mis päevadel? Kui palju see maksab?) ja vastab ise täislausega (Kursus algab kolmandal detsembril.). Paranda ainult järgarv + -l (kolmandal detsembril, teisel korrusel) ja „Kas ma sain õigesti aru …?”. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('089_t_call', 'Telefonikõne: eesti keele vestlusring.', 'Helista raamatukokku. Kirjuta faktid üles ja kontrolli need üle.',
        'Sa tahad tulla eesti keele vestlusringi. Helista B-le ja küsi: millal see algab, mis päevadel ja mis kell, kus see on ja mida kaasa võtta. Kirjuta faktid üles. Lõpus kontrolli kõik faktid üle.',
        'Sa töötad raamatukogus. Vestlusring: algab 9. jaanuaril, igal neljapäeval kell 18–19.30, raamatukogu kolmandal korrusel, ruum 310, tasuta, kaasa vihik ja pastakas. Ütle numbrid paarikaupa. Küsi helistaja nime ja telefoninumbrit.',
        [], []), {
        taskType: 'phone', hiddenInfo: true,
        support: ['Vabandust, kas te saate korrata?', 'Mis kuupäeval …?', 'Kas ma sain õigesti aru: …?'],
        stretch: 'Küsi lõpus veel: kas registreeruda on vaja?',
      }), { task: 'S04', main: true, level: 4 }),
      'Põhiülesanne = 2. KATSE, 12 min, varjatud infoga. A ja B ei näita kaarti. A helistab, küsib, kirjutab faktid üles ja kontrollib lõpus (Kas ma sain õigesti aru: üheksandal jaanuaril, neljapäeviti kell kuus, kolmandal korrusel, ruum 310?). B ütleb numbrid paarikaupa ja küsib nime tähthaaval. VARJATUD INFO (ütle alles siis, kui paar on lõpetanud; kaartidel seda ei ole): „Raamatukogu helistab tagasi: esimene kord on 9. jaanuari asemel 16. jaanuaril ja ruum on 305!” A parandab märkmed ja kordab uued faktid üle. Üks-ühele: õpetaja on B. Võrdle 1. katsega: kas järgarv + -l ja „Kas ma sain õigesti aru?” tulevad nüüd ise? Paranda ainult kuupäev (-ndal), korrus (-l) ja kontrollküsimus. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: üks küsimus veel. Siis kirjutab A sõbrale (järgmine plokk).'),
      teach(tag(B.examWriting('089_t_invite', 'Kirjuta sõbrale.', 'Kutsu sõber vestlusringi, 30–40 sõna.', 'teade', {
        situation: 'Sa said telefonis kõik faktid. Kirjuta sõbrale sõnum ja kutsu ta kaasa.',
        points: ['mis see on ja kus', 'mis kuupäeval ja mis kell', 'mida kaasa võtta'],
        words: [30, 40],
      }), { task: 'W03', level: 3 }),
      'Kõne järel, 5 min, ilma abikaardi ja antud alguseta (mooduli viimane tund): A kirjutab sõbrale uued faktid (Tule minuga eesti keele vestlusringi! See algab kuueteistkümnendal jaanuaril … ruumis 305. Võta kaasa vihik.). B loeb ja ütleb, kas kuupäev ja ruum on uued ja õiged. Kontrolli: järgarv + -l, korrus, kellaaeg.'),
      half(homeTask(teach(tag(B.speaking('089_t_home', 'Kodus: helista ja küsi.', 'Helista päriselt ühte kohta. Salvesta 45 sekundit. Harjuta → moodul 18.', [
        'Kuhu sa helistasid (trenn, arst, kool, pood)? Mis kuupäeval ja mis kell? Mitmendal korrusel? Mida sa pidid kordama paluma?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija helistab päriselt ühte kohta (või loeb päris lehelt) ja räägib ilma paberita, mis faktid ta sai (Trenn on kolmapäeviti kell seitse, teisel korrusel …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 18: kuupäev ja korrus järgarvuga, Kas te saate korrata?, Kas ma sain õigesti aru? (10 min).'))),
      half(exitCheck(tag(B.speaking('089_t_exit', 'Väljumine: uued faktid.', 'Ütle 30 sekundiga kõik uued faktid vestlusringi kohta.', [
        'Mis kuupäeval? Mis kell? Mitmendal korrusel ja mis ruumis?',
      ], [30, 45], '', 'g_use'), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('089_t_self', ['Kirjutan kõnest üles kuupäeva, kellaaja, korruse ja numbri.', 'Ütlen: kaheteistkümnendal novembril, teisel korrusel.', 'Palun korrata ja kontrollin: Kas ma sain õigesti aru?'], 'Moodul 18: teated, juhised ja info'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (raamatukogu) ütleb, kas faktid olid õiged. Õpilane kirjutab ühe lause (… -ndal …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 090 control 18: one sheet, four skills
  'a2-090': retire(OLD['a2-090'], {
    title: 'Kontroll 18 — teated, juhised ja info',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et saan aru teadetest, siltidest ja kirjast, kuulan teateid ja häälsõnumit, kirjutan naabritele teate ning küsin telefonis infot; ma tean oma punkte ja lävendeid.',
    teacherPage: P090,
    discover: [
      teach(PART('090_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 17 (tund 85).` }), planNote(P090)),
      teach(tag(B.adsmatch('090_d_r3', 'Lugemine 1. Teated ja sildid.', 'Loe olukorda. Milline teade sobib? Kirjuta täht. (5 punkti)', [
        ['A. Lift', 'Lift ei tööta esmaspäevast kolmapäevani. Palume kasutada treppi.'],
        ['B. Ujula', 'Ujula on 1.–7. detsembrini suletud. Ootame teid jälle kaheksandal detsembril!'],
        ['C. Parkla', 'Ainult elanikele. Külalised, palume parkida maja taga.'],
        ['D. Raamatukogu', 'Raamatuid saab tagastada ka öösel: kast on ukse kõrval.'],
        ['E. Pood', 'Kingitused pakime tasuta! Küsige kassast.'],
        ['F. Bussipeatus', 'Buss nr 5 väljub sel nädalal teisest peatusest Pargi tänaval.'],
        ['G. Apteek', 'Laupäeval ja pühapäeval avatud kella kümnest neljani.'],
      ], [
        ['Sa tahad 3. detsembril ujuma minna.', 'B'],
        ['Sinu sõber tuleb sulle autoga külla.', 'C'],
        ['On reede õhtu, raamatukogu on kinni, aga sa tahad raamatu tagasi viia.', 'D'],
        ['Sa elad kuuendal korrusel ja täna on teisipäev.', 'A'],
        ['Sa ostad sõbrale sünnipäevaks kingitust.', 'E'],
      ]), { harno: 'R3', task: 'R07' }),
      'Teated ja sildid nagu Harno A2 lugemise 3. osas (olukord ↔ teade), lühem (5 olukorda, 7 teadet, kaks jäävad üle). Iga õige vastus 1 punkt. Võti: B, C, D, A, E (F ja G jäävad üle). Varasemast: 5. olukord (kingitus — moodul 15).'),
      teach(tag(B.reading('090_d_r4', 'Lugemine 2. Korteriühistu kiri.', 'Loe kirja. Vasta 1–3 sõnaga. (5 punkti)', 'Head elanikud!',
        'Meie majas algab 6. detsembril katuse remont. Remont kestab kaks nädalat. Töömehed töötavad esmaspäevast reedeni kella kaheksast neljani. Laupäeval ja pühapäeval töömehi ei ole. Palume akendel olevad lilled ära võtta, sest töömehed käivad ka rõdudel. Sel ajal on maja ees suur auto, nii et palume maja ees mitte parkida. Külaliste parkla on maja taga.\n\nTeisel nädalal ei ole kolmapäeval kella kümnest kaheni majas elektrit. Palume telefon ja arvuti enne laadida. Lift sel ajal ei tööta, kasutage treppi. Kui teil on kodus väike laps või vana inimene, andke meile teada, siis me aitame. Õhtul kella viiest on elekter jälle olemas.\n\nEelmisel aastal parandasime keldri ja kõik läks hästi. Kui teil on küsimusi, helistage meile numbril 5544 6677 või kirjutage meile. Aitäh ja vabandame!\n\nKorteriühistu',
        [['Millal remont algab?', '6. detsembril|kuuendal detsembril'], ['Mis kellani töömehed töötavad?', 'kella neljani|neljani|kell neli|16'], ['Kus saavad külalised parkida?', 'maja taga|maja taha|külaliste parklas'], ['Mis päeval ei ole elektrit?', 'kolmapäeval'], ['Mida parandati eelmisel aastal?', 'keldrit|keldri|kelder']], 'g_read'), { harno: 'R4', task: 'R15' }),
      'Lühike tekst ja lühivastused nagu Harno A2 lugemise 4. osas, lühem (≈ 120 sõna, 5 küsimust). Iga õige vastus 1 punkt; sisu loeb, väike kirjaviga ei ole viga. Varasemast: 5. küsimus (lihtminevik parandasime — moodul 16).'),
      teach(PART('090_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('090_t_l1b', 'Kuulamine 1. Viis lühikest teadet.', 'Kuula teateid kaks korda. Vali õige vastus. (5 punkti)', 'choice', [
        'Teadustaja: Tähelepanu! Rong Narva hilineb viisteist minutit. Rong väljub kell kaheksateist kakskümmend teiselt perroonilt.',
        'Teadustaja: Head kliendid! Täna suletakse pood juba kell kaheksa. Homme oleme avatud nagu tavaliselt, kella üheksast üheksani.',
        'Administraator: Tere! Siin keelekool. Teie tund on homme mitte klassis kolmsada viis, vaid klassis kakssada kaksteist, teisel korrusel.',
        'Teadustaja: Lugupeetud reisijad! Lend Riiga jääb täna ära. Palun minge infolauda, seal saate uue pileti.',
        'Registraator: Tere! Teie aeg arsti juures on neljapäeval kella kümne asemel kell üksteist. Palun võtke kaasa dokument.',
      ], [
        ['Mis kell väljub rong Narva?', 'kell 18.20', 'kell 18.05', 'kell 18.15'],
        ['Mis kell pood täna suletakse?', 'kell kaheksa', 'kell üheksa', 'kell kümme'],
        ['Kus on homme tund?', 'klassis 212', 'klassis 305', 'klassis 202'],
        ['Mida peavad reisijad tegema?', 'minema infolauda', 'ootama väravas', 'ostma pileti internetist'],
        ['Mis kell on uus aeg arsti juures?', 'kell üksteist', 'kell kümme', 'kell kaksteist'],
      ], 'g_listen'), { harno: 'L1', task: 'L01' }),
      'Lühikesed teated nagu Harno A2 kuulamise 1. osas (iga teade 10–15 s, valik kolmest), lühem (5 teadet). Varasemast: 5. küsimus (kella kümne asemel — moodul 17). Iga õige vastus 1 punkt. Uus salvestus (090_t_l1b); vana 090_t_l1 jääb alles.'), true),
      twice(teach(tag(B.examListen('090_t_l3b', 'Kuulamine 2. Häälsõnum.', 'Kuula treeneri sõnumit kaks korda. Vali õige vastus. (5 punkti)', 'choice', [
        'Kadri: Tere! Siin treener Kadri spordiklubist Laine. Meie uus jooga rühm alustab kolmandal detsembril.',
        'Kadri: Trenn on igal esmaspäeval kell seitse õhtul. Saal on kolmandal korrusel, number kolmsada kaks.',
        'Kadri: Esimene trenn on tasuta. Kui sajab, siis võtke vihmavari kaasa, sest saal on bussipeatusest kaugel.',
        'Kadri: Kui teil on küsimusi, helistage mulle numbril viis viis kuus kuus, üks kaks kolm neli. Kohtumiseni!',
      ], [
        ['Millal rühm alustab?', '3. detsembril', '13. detsembril', '3. novembril'],
        ['Mis päeval on trenn?', 'esmaspäeval', 'teisipäeval', 'laupäeval'],
        ['Kus on saal?', 'kolmandal korrusel', 'teisel korrusel', 'esimesel korrusel'],
        ['Miks võtta vihmavari kaasa?', 'Saal on peatusest kaugel.', 'Saalis on külm.', 'Trenn on õues.'],
        ['Mis on treeneri number?', '5566 1234', '5566 2134', '5656 1234'],
      ], 'g_listen'), { harno: 'L2', task: 'L02' }),
      'Häälsõnum nagu Harno A2 kuulamise 2. osas (raadio- või telefonitekst, valik kolmest), lühem (5 küsimust). Varasemast: 4. lünk (kui sajab, siis … — moodul 17). Iga õige vastus 1 punkt; sisu loeb, väike kirjaviga ei ole viga. Uus salvestus (090_t_l3b); vana 090_t_l3 jääb alles.'), true),
      teach(tag(B.examWriting('090_t_write', 'Kirjutamine (10 min). Leitud rahakott.', 'Kirjuta naabritele teade, 30–40 sõna. (10 punkti)', 'teade', {
        situation: 'Sa leidsid hoovist rahakoti. Kirjuta naabritele teade.',
        points: ['mida sa leidsid, kus ja millal', 'millal sa kodus oled (kella …-st …-ni)', 'kuidas sinuga ühendust saada'],
        words: [30, 40],
      }), { task: 'W02', harno: 'W1' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (teade, kolm punkti, vähemalt 30 sõna). See on tunni 86 külma ülesande („Proovi kohe: sinu teade”, leitud võti) tõeline paralleel — sama olukord (leitud asi hoovis), samad kolm märget (mis, millal ja kontakt; palve teate vormis; aeg -st … -ni), uus asi. Võrdle oma märkmetega. Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('090_t_say', 'Rääkimine (6 min). Info telefonis.', 'Helista õpetajale ja küsi märksõnade järgi. Siis vasta. (10 punkti)', [
        'Sa helistad keelekooli. Küsi: millal kursus algab? Mis päevadel ja mis kell? Kus? Kui palju maksab?',
        'Kontrolli üks fakt: Kas ma sain õigesti aru …?',
        'Nüüd küsib õpetaja: Mis on sinu perekonnanimi tähthaaval? Mis on sinu telefoninumber? Mis kuupäeval sa saad alustada?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele, nagu Harno A2 rääkimise 2. osas (märksõnad: üks küsib, teine vastab, siis vahetus): õpilane küsib märksõnade järgi, õpetaja on administraator (Kursus algab viieteistkümnendal jaanuaril, esmaspäeviti ja kolmapäeviti kell kuus, Pärnu maantee 10, kolmandal korrusel, 120 eurot). Siis küsib õpetaja kolm küsimust ja õpilane vastab. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('090_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab iga rida 0–2 punktiga. Kokku 10.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = mis leitud ja kus, millal kodus, kontakt; 1 = kaks asja kolmest; 0 = üks või mitte ükski. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja naaber teab, mida teha; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = palume + da-vorm või helistage, -st … -ni peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = teate sõnad õiged (leidsin, hoovist, korter, helistage); 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = pöördumine, terved laused ja nimi või korter lõpus; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, küsimused: 2 = küsib märksõnade järgi neli arusaadavat küsimust (Millal …? Mis päevadel …? Kus …? Kui palju …?); 1 = üks-kaks küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, kontroll: 2 = palub korrata või kontrollib (Kas ma sain õigesti aru …?); 1 = proovib, aga vormiga; 0 = ei kontrolli. | ',
        'Rääkimine, kuupäev ja numbrid: 2 = kuupäev järgarvu ja -l-iga, number paarikaupa, nimi tähthaaval õigesti; 1 = mõni viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, vastused: 2 = vastab kolmele küsimusele täislausega; 1 = vastab ühe-kahe sõnaga; 0 = ei vasta. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('090_t_result', 'Minu tulemus: kontroll 18.', 'Kirjuta oma punktid ja võrdle kontrolliga 17. Ükski osa ei tohi olla 0.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 17 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 18), kuulamine → tunni 88 juhis või tunni 89 kõne uuesti ilma tekstita, kirjutamine → sama teade parandatult, rääkimine → uus salvestus „Helista ja küsi”. Varasemast (moodulid 15–17) on 4 küsimust 20-st (20 %): lugemine 1.5 ja 2.5, kuulamine 1.5 ja 2.4.'),
    ],
  }),
}, {
  'a2-086': 'LUGE R→W', 'a2-087': 'RÄÄK R→S', 'a2-088': 'KIRJ L→W', 'a2-089': 'PROJ L→S', 'a2-090': 'EKS',
});
