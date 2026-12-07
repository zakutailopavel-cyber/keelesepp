// A2 course (A1 → A2 roadmap), module 11 „Ilm, aastaajad ja riided” (a2-051…055), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 6–10:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-11.js); a 5-minute pronunciation corner (data.pronunciation: 051 välted — tuul /
//     tuli, saada / sada, linna / lina, kooli / koli; 052 intonatsioon — Kumb …? / Kas …? goes down, the stress on
//     „palju”; 053 varjutamine — the past-tense weather lines + the module's dictation; 054 vokaalid — käsi / kesi, sõda /
//     söda, pähe / pehme, mõte / möte); the rule box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is
//     produced by the Harjuta form task, whose hints are the dictionary form, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the radio, the portal, the news and the voice message are in Avasta); every Harjuta
//     form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 11”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 051 infogap with HIDDEN INFORMATION (four cities' Saturday weather: each partner knows two;
//     G9), 052 ranking (where the class goes for a day: Otepää or Pärnu, for ten people), 053 narrative (my bad-weather
//     day; a classmate reads it and asks one question: data.peerReply), 054 mediation (a kindergarten notice explained in
//     plain Estonian to a neighbour who did not understand it);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 051's home task is the media log („Minu eesti keele võrgustik”: a real Estonian weather forecast on
//     https://www.ilmateenistus.ee), 053's story goes to a classmate who answers (peerReply), 054's reader is a neighbour;
//   - Harno A2 exam corners (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2), the formats of the old module kept so the
//     course coverage does not drop: 051 W1 (a text from a business card), 052 S2 (idea card: one asks, the other
//     answers), 053 R4 (a news text + five multiple-choice questions — it is the lesson's input), 054 S1 (a picture + topic
//     questions); the control tags R3, R5, L1, L3, W2a, S2;
//   - a teacher page per lesson (lesson.teacherPage); until the A2 sheet renders it, the same plan stands in the teacher
//     note of the lesson's first block.
//   051 KUUL L→S  „Täna sajab vihma” — a radio weather forecast (listening): sajab vihma / lund, puhub tuul, paistab päike,
//                 päikeseline / pilvine / vihmane / tuuline, kaks kraadi sooja, kevadel … talvel; the module's COLD TASK
//                 („Proovi kohe: mis ilm on?” without help, its parallel is the control's speaking 1); the W1 corner;
//                 main: four cities' weather as an information gap with hidden information.
//   052 PROB R→S  „Pärnus on soojem” — a holiday portal compares Otepää and Pärnu in March (reading); first try → rule →
//                 second try (the main task): the comparative
//                 (soojem, odavam, kallim, parem, halvem, väiksem) + kui, kumb; the S2 corner; polite answers on a trip (R1 form);
//                 main: where the class goes.
//   053 LUGU R→W  „Eile sadas lund” — a news text about a snowstorm (reading = the R4 corner): sadas, puhus, paistis,
//                 hakkab / hakkas sadama, temperatuur tõuseb / langeb, pluss / miinus; the dictation (5 sentences); main:
//                 my bad-weather story of 30–50 words that a classmate answers.
//   054 AVAS L→W  „Pane soe jope selga!” — a hiking guide's voice message (listening): pane … selga / pähe / jalga, võta …
//                 kaasa, ära unusta …, pange / võtke / ärge unustage, müts on peas, kindad käes …; the S1 corner; the
//                 module's last teaching lesson: one speech and one text without ready phrases or a given opening (G9);
//                 main: a kindergarten notice explained to a neighbour (mediation, 30–50 words).
//   055 EKS       Control 11 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 7–10 (teacher note „Varasemast”); speaking 1 parallel to 051's cold task, writing
//                 parallel to 054's main task (advice on clothes). Two new recordings (055_t_l1b, 055_t_l3b); the old
//                 055_t_l1 … l4 files stay.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 053 (5 sentences). Texts are learning texts; the
// people, the hiking club and the kindergarten are invented; real pages are named only by title and URL. The final-shape
// module (2026-10-29, one storyline with Sofia, Viktor, Anna, Lucía …) is kept below as OLD: every old block keeps its id
// and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still draws on the old form tasks.
// Language errors of the audit (audit-a2/lang-C.md, module 11) are corrected in the old blocks that have no recording; the
// old recordings are not changed. New recordings (TartuNLP Neurokõne): 051_d_weather, 054_d_voice, 055_t_l1b, 055_t_l3b.

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-11', course: 'a2', title: 'Ilm, aastaajad ja riided', level: 'A2', design: 'v2', template: 'v4' };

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
  'a2-051': {
    title: 'Mis ilm täna on?',
    canDo: 'Ma saan kuuldust aru, mis ilm on (sajab vihma, puhub tuul, on kümme kraadi sooja), ja kirjutan sõbrale 50–70-sõnalise kirja ilmast ja aastaaegadest.',
    discover: [
      B.review('051_d_review', [['Millise ürituse sa uuele õpilasele soovitasid?', 'a2-049'], ['Mida sa ütled registraatorile, kui sa tuled asja ajama?', 'a2-038'], 'Mis ilm täna õues on?']),
      B.text('051_d_goal', 'Moodul 11: ilm ja riided', 'On märtsi algus. Eile paistis päike, täna sajab lund ja vihma korraga. Keelekool Sõna läheb 13. märtsil kevadretkele. Lucía on pärit Hispaaniast ja küsib: „Mis ilm siis on? Mida ma selga panen?” Selles moodulis õpid rääkima ilmast ja aastaaegadest. Sa võrdled kahte kohta, loed ja kuulad ilmateadet ning annad nõu riiete kohta. Mooduli lõpus aitad Lucíat, sest retk on juba käes.'),
      tag(B.listening('051_d_radio', 'Raadio: neli aastaaega.', 'Sofia kuulab hommikul raadiot. Kuula kaks korda ja kirjuta lünka üks või kaks sõna.', [
        'Ülle: Tere hommikust! Stuudios on ilmamees Ragnar Vaher. Ragnar, meile tuli küsimus: millised on Eesti neli aastaaega?',
        'Ragnar: Tere! Kevad algab märtsis. Lumi sulab aeglaselt, aga aprillis on sageli tuuline ja jahe.',
        'Ülle: Ja suvi?',
        'Ragnar: Suvi on juunis, juulis ja augustis. Tavaliselt on umbes kakskümmend kraadi sooja. Mõnikord on väga palav, isegi kolmkümmend kraadi. Päevad on pikad ja ööd on valged.',
        'Ülle: Sügis on vist kõige vihmasem aeg?',
        'Ragnar: Jah. Sügisel on sageli pilvine ja sajab vihma. Puudel on kollased ja punased lehed. November on väga pime.',
        'Ülle: Ja talv?',
        'Ragnar: Talv on detsembris, jaanuaris ja veebruaris. Sajab lund ja mõnikord on kakskümmend kraadi külma. Päevad on lühikesed. Lastele see meeldib, sest nad saavad suusatada ja kelgutada.',
        'Ülle: Aga täna?',
        'Ragnar: Täna on kaks kraadi sooja. Hommikul sajab vihma ja lund korraga, õhtuks tuleb päike välja. Märtsis on ilm tihti selline: hommikul talv ja õhtul kevad. Seepärast ei tea inimesed, mida selga panna. Minu naine ütleb alati, et Eestis on üks päev nagu neli aastaaega.',
        'Ülle: Ja mis on inimestele kõige raskem?',
        'Ragnar: Kõige raskem on pime aeg. Novembris ja detsembris on päev väga lühike. Hommikul lähed tööle ja on pime, õhtul tuled koju ja on jälle pime. Aga juunis ei lähe öö peaaegu üldse pimedaks.',
        'Ülle: Mis on sinu lemmik aastaaeg?',
        'Ragnar: Mulle meeldib sügis. Ilmamehel on siis palju tööd! Telefon heliseb kogu aeg ja inimesed küsivad, kas homme sajab. Aga kõige ilusam ilm on minu arvates septembris. Siis on veel soe, tuult on vähe ja mets on kollane.',
        'Ülle: Kas sa ise vaatad hommikul aknast välja või usud oma ilmateadet?',
        'Ragnar: Muidugi vaatan aknast välja! Ilm muutub kiiresti ja meri on lähedal. Vihmavarju võtan alati kaasa.',
        'Ülle: Aitäh, Ragnar! Homme räägime sellest, mida märtsis selga panna.',
      ], ['Kevad algab [märtsis].', 'Aprillis on sageli tuuline ja [jahe].', 'Suvel on tavaliselt umbes [kakskümmend|20] kraadi sooja.', 'Sügisel on sageli [pilvine].', 'Väga pime kuu on [november].', 'Talvel saavad lapsed suusatada ja [kelgutada].', 'Täna on [kaks|2] kraadi sooja.', 'Ragnari lemmikaastaaeg on [sügis].']), { task: 'L03' }),
      B.examListen('051_d_class', 'Keeletunnis.', 'Maret räägib õpilastega kevadretkest. Kuula kaks korda: kas lause on õige või vale?', 'truefalse', [
        'Maret: Tere hommikust! Kuidas teil täna läheb? Vaadake aknast välja. Mis ilm täna on?',
        'Dmitri: Halb ilm! Sajab lund ja vihma korraga. Ma sain bussipeatuses märjaks.',
        'Maret: Märtsis on Eestis tihti nii. Aga mul on hea uudis. Laupäeval, kolmeteistkümnendal märtsil, läheme kõik koos kevadretkele.',
        'Lucía: Retkele? Õues? Maret, Valencias on praegu kakskümmend kraadi sooja! Mul on siin kogu aeg külm.',
        'Tom: Mulle meeldib külm ilm. Inglismaal sajab ainult vihma, siin on vähemalt lumi.',
        'Maret: Lucía, ära muretse. Me räägime sel nädalal ilmast ja riietest. Õpid kõik selgeks.',
        'Dmitri: Kuhu me läheme? Ja mis siis, kui sajab vihma?',
        'Maret: Koht ei ole veel kindel. Teisipäeval saame teada. Vihma pärast retk ära ei jää.',
        'Sofia: Mu onu Viktoril on Kõrvemaal talu. Ta kutsub meid sinna.',
        'Lucía: Kas seal on soe tuba?',
        'Sofia: Jah, ja väga hea saun!',
      ], [
        ['Täna on väljas ilus päikeseline ilm.', false],
        ['Dmitri sai bussipeatuses märjaks.', true],
        ['Rühm läheb retkele laupäeval.', true],
        ['Valencias on praegu külmem kui Tallinnas.', false],
        ['Tomile meeldib külm ilm.', true],
        ['Retke koht on juba täiesti kindel.', false],
        ['Kui sajab vihma, jääb retk ära.', false],
        ['Viktori talus on saun.', true],
      ]),
      B.notice('051_d_notice', 'Märka: kuidas rääkida ilmast', [
        'Mis ilm täna on? **Sajab** vihma. **Sajab** lund. **Puhub** tuul. **Paistab** päike.',
        'Täna on **päikeseline** ilm. Taevas on **pilvine**. Õues on **tuuline** ja **vihmane**.',
        'Kui soe on? On viis **kraadi sooja**. On viis **kraadi külma**. On **soe**, **jahe**, **külm**, **palav**.',
        'Millal? **kevadel**, **suvel**, **sügisel**, **talvel**, **märtsis**, **juulis**',
      ], 'full'),
      B.wordforms('051_d_forms', 'Sõnast tuleb teine sõna.', 'Tee nimisõnast omadussõna ja kirjuta see lausesse.', [
        ['päike', 'Täna on … ilm.', 'päikeseline'], ['pilv', 'Taevas on …', 'pilvine'], ['vihm', 'Sügis on sageli …', 'vihmane'], ['lumi', 'Jaanuaris on … talv.', 'lumine'],
        ['tuul', 'Mere ääres on …', 'tuuline'], ['udu', 'Hommikul on … ilm.', 'udune'], ['torm', 'Öösel on … ilm.', 'tormine'], ['jää', 'Tee on hommikul …', 'jäine'],
      ], 'half', 'g_vocab'),
      B.formtext('051_p_msg', 'Sõnum Helgile.', 'Sofia kirjutab emale. Pane sulgudes olev sõna sobivasse vormi.', 'Tere, ema!', [
        'Tere, ema! Mis ilm Tartus on? Tallinnas [sajab] (sadama) täna hommikust saadik. [Õues] on kaks kraadi sooja ja [puhub] (puhuma) tugev tuul.',
        '',
        'Eile oli ilus [päikeseline] (päike) päev, täna on jälle [pilvine] (pilv). [Kevadel] (kevad) on Eestis alati nii!',
        '',
        'Lucía ei saa aru, miks meil [märtsis] (märts) veel lund on. [Talvel] (talv) on tal kogu aeg külm. Ta küsib, kas [suvel] (suvi) on siin ka külm.',
        '',
        'Ma ütlesin talle, et suvel on umbes kakskümmend [kraadi] (kraad) sooja. Ja kuidas sul läheb? Kallistan, Sofia',
      ]),
      B.vocab('051_d_vocab', 'Tunni sõnad.', ['ilm — погода', 'päike — солнце', 'vihm — дождь', 'lumi — снег', 'tuul — ветер', 'sadama — идти (о дожде)', 'kevad — весна', 'sügis — осень', 'soe — тёплый', 'külm — холодный']),
      teach(tag(B.speaking('051_d_survey', 'Küsi kolm korda.', 'Küsi kolmelt inimeselt samad küsimused. Iga kord räägi kiiremini ja ütle lõpus, kes mida ütles.', ['Mis ilm täna on?', 'Mis ilm oli eile?', 'Mis on sinu lemmikaastaaeg?', 'Mis ilm on sinu kodumaal märtsis?'], [60, 120], ['Täna sajab …', 'Eile oli …', 'Minu lemmikaastaaeg on …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib õpetajalt ja vastab ise kaks korda: esimest korda kaks minutit, teist korda üks minut. Õpetaja ei paranda. Lõpus ütleb õpilane, mille poolest ilm kodumaal ja Eestis märtsis erineb.'),
      tag(B.writing('051_d_nonstop', 'Kirjuta peatumata.', 'Kirjuta peatumata viis minutit: mis ilm on sinu kodumaal igal aastaajal?', [6, 8], ['kevadel', 'suvel', 'sügisel', 'talvel'], 2), { task: 'W06', fluency: true }),
    ],
    practice: [
      B.choice('051_p_verb', 'Mis sobib ilmaga?', 'Sofia kirjutab hommikul ilma kohta. Vali igasse lausesse sobiv sõna.', [
        ['Täna hommikul ___ Mustamäel lund.', 'sajab', 'puhub', 'paistab'], ['Mere ääres ___ alati tugev tuul.', 'puhub', 'sajab', 'paistab'],
        ['Pärast vihma ___ jälle päike.', 'paistab', 'sajab', 'puhub'], ['Taevas on hall ja päikest ei ole, ilm on ___.', 'pilvine', 'päikeseline', 'palav'],
        ['Juulis on Eestis mõnikord väga ___.', 'palav', 'lumine', 'jäine'], ['Jaanuaris on tihti kümme kraadi ___.', 'külma', 'külm', 'külmas'],
        ['Puudel on kollased lehed, sest on ___.', 'sügis', 'kevad', 'suvi'], ['Lapsed kelgutavad mäel, sest maas on ___.', 'lumi', 'vihm', 'tuul'],
      ], 'full', 'g_notice'),
      tag(B.examListen('051_p_clips', 'Lühikesed teated.', 'Kuula kaheksat lühikest teadet kaks korda. Vali iga teate kohta õige vastus.', 'choice', [
        'Teadustaja: Tere hommikust! Täna on Tallinnas pilvine ja jahe. Päeval on kuni neli kraadi sooja. Õhtul hakkab sadama vihma, nii et võtke vihmavari kaasa. Homme on jälle kuiv ilm ja lõunal paistab natuke päike.',
        'Teadustaja: Tähelepanu, autojuhid! Öösel oli külm ja Tartu teed on libedad. Sõitke täna hommikul aeglaselt. Bussid võivad kümme minutit hilineda. Palun tulge peatusesse varem ja olge ettevaatlikud.',
        'Teadustaja: Head reisijad! Tugeva tuule pärast ei sõida täna praam Saaremaale kell kaheksa. Järgmine praam väljub kell üksteist. Palun oodake sadamahoones. Seal on soe ja kohvik on lahti. Kes tahab sõitu tühistada, saab raha kassast tagasi.',
        'Teadustaja: Kallid lapsevanemad! Täna on väljas kaksteist kraadi külma. Lapsed ei lähe õue. Pärastlõunal mängime lasteaia saalis. Palun pange lapsele kaasa kuivad sokid. Homme on ilm soojem.',
        'Teadustaja: Hea uudis suusatajatele! Otepääl on maas kolmkümmend sentimeetrit lund. Suusarajad on lahti iga päev kella kümnest kella kuueni. Suusad saab laenutada ja kohvikus on kuum tee. Tulge suusatama!',
        'Teadustaja: Spordipood Talveke teatab: kõik talvejoped on sel nädalal kolmkümmend protsenti odavamad. Kindad ja mütsid on poole hinnaga. Müük kestab pühapäevani ja pood on lahti kella kaheksani. Tere tulemast teisele korrusele!',
        'Teadustaja: Täna on kolmas päev järjest tugev tuul. Pärnu rannas on suured lained. Palun ärge minge jää peale. Jää on õhuke ja väga ohtlik. Palun hoidke ka lapsed ja koerad rannast eemal.',
        'Teadustaja: Ilm nädalavahetusel. Laupäeval paistab päike, päeval on üks kraad sooja. Pühapäeval on pilvine, aga vihma ei saja. Öösel on viis kraadi külma. Esmaspäeval hakkab jälle sadama ja kogu nädala on pilvine ning jahe ilm.',
      ], [
        ['Mida on täna õhtul Tallinnas vaja?', 'vihmavarju', 'päikeseprille', 'suuski'],
        ['Mis on Tartus hommikul probleem?', 'libedad teed', 'tugev vihm', 'palav ilm'],
        ['Mis kell väljub järgmine praam?', 'kell 11', 'kell 8', 'kell 10'],
        ['Kus mängivad lapsed pärastlõunal?', 'saalis', 'õues', 'pargis'],
        ['Mis on Otepääl hea?', 'palju lund', 'soe meri', 'odav hotell'],
        ['Mis on poes poole hinnaga?', 'kindad ja mütsid', 'talvejoped', 'suusad'],
        ['Miks ei tohi Pärnus jää peale minna?', 'Jää on õhuke.', 'Vesi on soe.', 'Rand on kinni.'],
        ['Mis ilm on pühapäeval?', 'pilvine', 'vihmane', 'päikeseline'],
      ], 'g_read'), { task: 'L01' }),
      B.categorize('051_p_sort', 'Mis aastaajal?', 'Mis on Eestis tavaliselt millal? Pane iga väljend õigesse rühma.', [
        ['Kevadel', ['lumi sulab', 'märtsis ja aprillis', 'esimesed lilled']],
        ['Suvel', ['valged ööd', 'ujuda meres', 'kakskümmend kraadi sooja']],
        ['Sügisel', ['kollased lehed', 'pime november', 'vihmane ja pilvine']],
        ['Talvel', ['kelgutada mäel', 'külm jaanuar', 'suusatada metsas']],
      ], 'full', 'g_vocab'),
      B.transformation('051_p_say', 'Ütle teisiti.', 'Kirjuta sama mõte uue algusega.', [
        ['Täna on väga vihmane ilm.', 'Täna sajab …', 'Täna sajab vihma.'], ['Hommikul on lumine ilm.', 'Hommikul sajab …', 'Hommikul sajab lund.'],
        ['Mere ääres on tuuline ilm.', 'Mere ääres puhub …', 'Mere ääres puhub tuul.'], ['Lõunal on päikeseline ilm.', 'Lõunal paistab …', 'Lõunal paistab päike.'],
        ['Õhtul sajab Tartus vihma.', 'Õhtul on Tartus …', 'Õhtul on Tartus vihmane ilm.|Õhtul on Tartus vihmane.'], ['Täna sajab jälle lund.', 'Täna on jälle …', 'Täna on jälle lumine ilm.|Täna on jälle lumine.'],
        ['Rannas puhub väga tugev tuul.', 'Rannas on väga …', 'Rannas on väga tuuline.|Rannas on väga tuuline ilm.'], ['Pühapäeval paistab terve päev päike.', 'Pühapäev on …', 'Pühapäev on päikeseline.'],
      ]),
      tag(B.adsmatch('051_p_ads', 'Mis sobib sellise ilmaga?', 'Pühapäeval paistab päike. Kes mida teeb? Kirjuta kuulutuse täht.', [
        ['A. Loomaaed', 'Loomaaed on lahti iga päev kella kümnest viieni. Loomad on õues ka külma ilmaga. Lapsed alla seitsme aasta saavad tasuta sisse. Pane soojad riided selga.'],
        ['B. Suusakool', 'Pirital on veel lund. Suusakool on avatud pühapäeval kella üheteistkümnest kolmeni. Õpetaja aitab algajaid. Suusad saab kohapeal, üks tund maksab viis eurot.'],
        ['C. Kino Ilmarine', 'Vihmase ilma pakkumine: kui õues sajab, on pilet kaks eurot odavam. Pühapäeval on kaks filmi lastele ja üks täiskasvanutele. Kinos on ka väike kohvik.'],
        ['D. Rattamatk', 'Kui ilm on kuiv ja tuul on nõrk, sõidame rattaga mere äärde. Algus on pühapäeval kell kümme Kadriorus. Sõit kestab kolm tundi. Võta kaasa soe jope.'],
        ['E. Turg', 'Nõmme turg on pühapäeval lahti kella üheni. Müüjad toovad kevadlilli, mett ja sooja leiba. Kui sajab, on müük turuhoones.'],
      ], [
        ['Dmitri tahab pühapäeval rattaga sõita.', 'D'], ['Mia on viis ja tahab loomi vaadata.', 'A'], ['Tom tahab õppida suusatama.', 'B'], ['Malle tahab osta mett ja lilli.', 'E'],
        ['Lucía ei taha õue, kui sajab vihma.', 'C'], ['Grete tahab pärast filmi kohvi juua.', 'C'], ['Anna tahab sportida ja mere ääres olla.', 'D'], ['Jaan tahab väikese lapsega odavalt loomi näha.', 'A'],
      ]), { task: 'R01' }),
      B.dictation('051_p_dict', 'Dikteerimine: raadio hommikul.', 'Õpetaja loeb iga lause kaks korda. Kirjuta ilmamehe sõnad täpselt üles.', ['Täna hommikul on Tallinnas pilvine ilm.', 'Lõuna ajal hakkab sadama vihma.', 'Mere ääres puhub tugev tuul.', 'Õhtul on neli kraadi sooja.', 'Öösel sajab lund ja vihma korraga.', 'Homme paistab jälle päike.', 'Sügisel on Eestis palju vihma.', 'Talvel on päevad väga lühikesed.']),
      teach(tag(B.speaking('051_p_fav', 'Minu aastaaeg.', 'Ütle, mis aastaaeg sulle meeldib ja mis ei meeldi. Põhjenda iga vastust.', ['Mis on sinu lemmikaastaaeg ja miks?', 'Mis aastaaeg sulle ei meeldi? Miks?', 'Mida sa siis teed?', 'Mis kuu on Eestis kõige raskem?', 'Kas sinu kodumaal on ka neli aastaaega?'], [60, 120], ['Mulle meeldib …, sest …', 'Mulle ei meeldi …', 'Minu kodumaal …']), { task: 'S11' }),
        'Üks-ühele: õpetaja küsib ja küsib iga vastuse järel „Miks?”. Õpilane põhjendab sõnaga sest. Õpetaja märgib üles kaks viga ja parandab need lõpus.'),
    ],
    transfer: [
      B.text('051_t_sit', 'Reede õhtu', 'Reede õhtul on Sofia Jaani juures. Vaata pilti: nad seisavad akna juures. Väljas on vihmapilv, aga natuke paistab ka päike. Laual on vihmavari ja pall. Jaan tahab pühapäeval Oskari ja Miaga õue minna. Ta jättis Sofiale häälsõnumi. Sõber Kati elab välismaal ja küsib kirjas, mis ilm Eestis on.'),
      tag(B.listening('051_t_voice', 'Jaani häälsõnum.', 'Jaan jättis sõnumi. Kuula kaks korda ja kirjuta märkmed lünka.', [
        'Jaan: Tere, Sofia! Siin Jaan. Vaatasin nädalavahetuse ilma ja helistan sulle plaani pärast.',
        'Jaan: Laupäeval on halb ilm. Hommikust õhtuni sajab vihma ja puhub tugev tuul. Siis oleme kodus. Mia joonistab ja Oskar mängib.',
        'Jaan: Aga pühapäeval paistab päike. Päeval on kuus kraadi sooja ja tuul on nõrk. See on hea päev õues olemiseks.',
        'Jaan: Oskar tahab jalgpalli mängida, Mia tahab parki minna. Võtame palli kaasa ja läheme kell üksteist Kadrioru parki. Pärast parki võime kohvikus suppi süüa, sest õues läheb õhtuks jälle külmemaks.',
        'Jaan: Kas sa tuled meiega? Võta soe jope ja kummikud, sest maa on veel märg. Kirjuta mulle täna õhtul, sest ma pean Kadrile ütlema, mitu võileiba teha. Kui sa ei saa tulla, helista mulle homme hommikul. Mia küsib juba kolm korda, kas tädi Sofia tuleb. Ta tahab sulle näidata, kuidas ta palli viskab, ja ta joonistas sulle pildi päikesest. Oskar ütleb, et sina oled väravas, sest sa ei jookse nii kiiresti kui tema. Tšau!',
      ], ['Laupäeval on pere [kodus].', 'Laupäeval puhub tugev [tuul].', 'Pühapäeval on päeval [kuus|6] kraadi sooja.', 'Pühapäev sobib õues olemiseks, sest paistab [päike].', 'Oskar tahab mängida [jalgpalli].', 'Pere läheb parki kell [üksteist|11].', 'Sofia peab võtma kaasa jope ja [kummikud].', 'Sofia peab Jaanile vastama täna [õhtul].']), { task: 'L07' }),
      teach(B.ideaCard('051_t_plan', 'Mida pühapäeval teha?', 'A on Sofia, B on Jaan. Vaadake ilma ja leppige kokku, mida pühapäeval teha.',
        'Laupäeval sajab vihma. Pühapäeval paistab päike, päeval on kuus kraadi sooja. Mia on viieaastane, Oskar on kaheksa. Maa on märg.',
        ['jalgpall pargis', 'muuseum', 'jalutuskäik mere ääres', 'kohvik', 'kino'], 'Mida te teete ja mis kell? Mida kaasa võtate?', [90, 120]),
        'Üks-ühele: õpetaja on Jaan ja tahab alguses ainult jalgpalli mängida. Õpilane on Sofia, räägib ilmast ja pakub kaks asja. Lõpus ütleb õpilane, milles te kokku leppisite.'),
      teach(tag(B.examWriting('051_t_card', 'Eksaminurk: visiitkaart.', 'Anna otsib pühapäevaks matkajuhti. Kirjuta kaardi järgi talle 40–60 sõna.', 'teade', {
        situation: 'Visiitkaart: Erik Laas · matkajuht · Matkaklubi Kevad · Kadrioru tee 5, Tallinn · L–P 10–17 · tel 5511 2288.',
        points: ['Kes on Erik Laas ja mida ta teeb?', 'Kus klubi asub?', 'Millal klubi on lahti?', 'Kuidas Erikuga ühendust saab?'],
        words: [40, 60], opening: 'Tere, Anna!', closing: 'Sofia',
      }), { task: 'W03', harno: 'W1' }),
        'Nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli punkti. Eksamil on vähemalt 25 sõna; siin on tekst pikem. Õpilane kirjutab ise, aeg umbes 8 minutit. Hinda nagu eksamil: 8 punkti.'),
      tag(B.planning('051_t_outline', 'Enne kirja.', 'Kirjuta iga küsimuse juurde paar märksõna oma kirja jaoks.', ['Mis ilm Eestis praegu on?', 'Mis ilm tuleb nädalavahetusel?', 'Mis on sinu lemmikaastaaeg ja miks?', 'Mida sa pühapäeval teed?'], 2), { task: 'W11' }),
      tag(B.examWriting('051_t_letter', 'Kiri Katile.', 'Kirjuta Katile 50–70 sõna: vasta kõigile neljale küsimusele ja küsi, mis ilm seal on.', 'kiri', {
        situation: 'Kati kirjutab: „Mis ilm Eestis on? Mul on siin nii soe! Kas sul on nädalavahetusel mõni plaan?”',
        points: ['Mis ilm Eestis praegu on?', 'Mis ilm tuleb nädalavahetusel?', 'Mis on sinu lemmikaastaaeg?', 'Mida sa pühapäeval teed?'],
        words: [50, 70], opening: 'Tere, Kati!', closing: 'Kallistan!',
      }), { main: true }),
      tag(B.speaking('051_t_record', 'Salvesta: pilt aknast.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: mis ilm on akna taga ja mis päev see on?', ['Kes on pildil?', 'Mis ilm on akna taga?', 'Mis asjad on laual ja miks?', 'Mida sina teed sellise ilmaga?'], [45, 60], ['Pildil on …', 'Väljas sajab …', 'Sellise ilmaga ma …']), { task: 'S15' }),
      B.rubric('051_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kirjas on vastus kõigile neljale küsimusele (50–70 sõna).', 'Ilmasõnad on õiged: sajab vihma, puhub tuul, paistab päike, kraadi sooja.', 'Häälsõnumi märkmed on täpsed.', 'Õpilane lepib plaani ilma järgi kokku.']),
      B.selfcheck('051_t_self', ['Ma saan raadiost aru, mis ilm on.', 'Ma ütlen: sajab vihma, puhub tuul, paistab päike.', 'Ma nimetan neli aastaaega ja nende ilma.', 'Ma kirjutan sõbrale ilmast ja plaanist.'], 'Ilm on selge'),
    ],
  },

  'a2-052': {
    title: 'Talu või Pärnu?',
    canDo: 'Ma võrdlen kahte kohta (soojem, odavam, parem kui), räägin, kumb on parem ja miks, ning lepin kokku, kuhu minna.',
    discover: [
      B.review('052_d_review', [['Mis ilm on Eestis märtsis?', 'a2-051'], ['Millise kingituse sa Mallele valisid?', 'a2-031'], 'Kumb on sulle parem, suvi või talv?']),
      B.text('052_d_hook', 'Kaks ideed, üks retk', 'Teisipäeval peab Maret ütlema, kuhu retk läheb. Anna tuleb ka kaasa ja Viktor sõidab väikebussiga. Aga nüüd on probleem: Viktor tahab minna oma tallu, Anna tahab minna Pärnusse. Mõlemad helistavad Sofiale. Kuula kõnet. Mida sina soovitad?'),
      B.vocab('052_d_vocab', 'Tunni sõnad.', ['võrdlema — сравнивать', 'parem — лучше', 'halb — плохой', 'odav — дешёвый', 'kallis — дорогой', 'talu — хутор', 'meri — море', 'hind — цена', 'buss — автобус', 'koht — место']),
      tag(B.listening('052_d_call', 'Kõne Sofiale.', 'Viktor ja Anna räägivad Sofiaga. Kuula kaks korda. Vasta igale küsimusele ühe-kahe sõnaga.', [
        'Viktor: Tere, Sofia! Ma kuulsin, et Anna tahab Pärnusse. Ütle talle, et minu talu on parem. Seal on veel lumi. Saab suusatada ja kelgutada.',
        'Sofia: Aga seal on külm, onu. Lucía kardab külma.',
        'Viktor: Kõrvemaal on laupäeval viis kraadi külma, jah. Aga mul on saun ja soe tuba. Ja talu on lähemal, bussiga ainult üks tund. Pärnusse sõidab kaks tundi.',
        'Sofia: Selge. Ma helistan kohe Annale.',
        'Anna: Tere, Sofia! Mina ütlen, et Pärnu on parem. Seal on kaks kraadi sooja, see on palju soojem kui Kõrvemaal. Linnas on spaa ja bassein. Lucía saab ujuda!',
        'Sofia: Aga mere ääres puhub ju tugev tuul.',
        'Anna: Jah, see on tõsi, Pärnus on tuulisem. Aga spaas tuult ei ole!',
        'Sofia: Kui palju see maksab? Dmitril ei ole palju raha.',
        'Anna: Spaa maksab kakskümmend eurot ja buss viis. Kokku kakskümmend viis eurot.',
        'Sofia: Viktori talus maksab buss viis eurot ja supp kolm. See on palju odavam.',
        'Anna: Odavam jah, aga Pärnu on lõbusam. Palun räägi Maretiga!',
      ], ['Kus saab veel suusatada? [talus|Viktori talus]', 'Kui külm on laupäeval Kõrvemaal? [viis kraadi|5 kraadi]', 'Kui kaua sõidab bussiga talu juurde? [üks tund|tund]', 'Kui soe on Pärnus? [kaks kraadi|2 kraadi]', 'Mida saab Lucía Pärnus teha? [ujuda]', 'Kus puhub tugevam tuul? [Pärnus]', 'Kui palju maksab retk Pärnusse? [kakskümmend viis eurot|25 eurot]', 'Kui palju maksab retk tallu? [kaheksa eurot|8 eurot]']), { task: 'L04' }),
      teach(tag(B.speaking('052_d_try', 'Proovi kohe: seleta Maretile.', 'Proovi ilma abita: seleta Maretile kolm korda, mis on probleem ja kumb koht on parem.', ['Mida Viktor tahab ja miks?', 'Mida Anna tahab ja miks?', 'Kus on soojem?', 'Kus on odavam?', 'Mida sa soovitad?'], [60, 120], ['Viktor tahab …', 'Anna ütleb, et …', 'Minu arvates …']), { task: 'S13', fluency: true }),
        'Üks-ühele: õpilane seletab õpetajale (Maret) kolm korda, ilma märkmeteta ja ilma parandamata. Õpetaja märgib üles, mida õpilane ei osanud öelda (soojem, odavam, kui). Reeglit õpib õpilane alles pärast seda.'),
      B.notice('052_d_notice', 'Märka: soojem kui …', [
        'soe → **soojem**, külm → **külmem**, odav → **odavam**, kallis → **kallim**, pikk → **pikem**',
        'Erandid: hea → **parem**, halb → **halvem**, väike → **väiksem**',
        'Võrdlus: Pärnu on soojem **kui** Kõrvemaa. Talu on odavam **kui** spaa.',
        'Sama vorm mõlemal pool: Pärnu**s** on soojem kui Kõrvemaa**l**.',
        'Mitu: Toad on **soojemad**. Hinnad on **odavamad**. Küsimus: **Kumb** on parem?',
      ], 'full'),
      B.table('052_d_rule', 'Leia reegel.', 'Kirjuta tabelisse, kuidas Sofia kaks asja võrdleb. Kasuta sõna keskvõrdes.', 'Sõna, Sofia lause', [
        'soe | Pärnus on [soojem] kui talus.', 'külm | Kõrvemaal on [külmem] kui Pärnus.', 'odav | Talu on [odavam] kui spaa.', 'kallis | Spaa on [kallim] kui saun.', 'hea | Mulle on talu [parem].',
        'halb | Vihmaga on Pärnu [halvem].', 'tuuline | Rannas on [tuulisem] kui metsas.', 'pikk | Sõit Pärnusse on [pikem].', 'lühike | Sõit tallu on [lühem].', 'lõbus | Anna arvates on Pärnu [lõbusam].',
      ], 'g_notice'),
      tag(B.reading('052_d_msgs', 'Kaks sõnumit.', 'Viktor ja Anna kirjutasid õpilastele. Mis pealkiri sobib igale lõigule? Vasta lühidalt.', 'Kaks ideed',
        'Viktor kirjutab: Tere, sõbrad! Tulge minu tallu! Maja on vana, aga tuba on soe. Meil on veel palju lund. Metsas on vaikne ja õhk on puhas. Te saate suusatada ja kelgutada. Pärast teen sauna ja sooja suppi. Minu koer on ka seal, talle meeldivad külalised. Linnas te seda ei näe. Hind on väike, sest ma ei küsi tööraha.\n\nAnna kirjutab: Tere, kõik! Mina soovitan Pärnut. See on väga ilus linn mere ääres. Seal on palju kohvikuid ja väikesi poode. Kui tuul on liiga tugev, läheme kohe spaasse. Vesi on seal soe, nagu Valencias. Pärast saame süüa head toitu. Sõit on pikem, aga bussis saab rääkida ja laulda. Ma tean ühte väga head kohvikut. Seal on odav lõuna.\n\nMaret kirjutab: Aitäh mõlemale! Mõlemad ideed on head. Aga kõigil ei ole sama palju raha ega aega. Palun mõelge, mis sobib kõigile. Teisipäeval räägime tunnis ja kolmapäeval otsustame.',
        [['Mis pealkiri sobib Viktori lõigule?', 'talu|soe tuba ja sügav lumi|lumi ja saun'], ['Mis pealkiri sobib Anna lõigule?', 'Pärnu|linn mere ääres|meri ja spaa'], ['Mis pealkiri sobib Mareti lõigule?', 'otsus|kolmapäeval otsustame|mis sobib kõigile'], ['Mida saab talus pärast suusatamist teha?', 'minna sauna|sauna|süüa suppi'], ['Mida teevad õpilased Pärnus, kui tuul on tugev?', 'lähevad spaasse|lähevad spaasse ujuma'], ['Miks on Viktori hind väike?', 'ta ei küsi tööraha'], ['Millal tuleb otsus?', 'kolmapäeval']]), { task: 'R09' }),
      B.categorize('052_d_sort', 'Talu või Pärnu?', 'Kumma koha kohta see käib? Pane iga väljend õigesse rühma.', [
        ['Viktori talu', ['sügav lumi', 'saun', 'suusad', 'vaikne mets', 'lühem sõit']],
        ['Pärnu', ['spaa', 'meri', 'kohvikud', 'tugev tuul', 'pikem sõit']],
      ], 'full', 'g_vocab'),
      teach(tag(B.speaking('052_d_cities', 'Üks teema, kolm korda.', 'Võrdle oma kodulinna ja Tallinna kolm korda: kaks minutit, siis poolteist, siis üks minut.', ['Kumb linn on suurem?', 'Kus on talvel külmem?', 'Kus on elu odavam?', 'Kus on parem elada ja miks?'], [60, 120], ['Tallinn on suurem kui …', 'Minu kodulinnas on …', 'Mulle on … parem, sest …']), { task: 'S08' }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama juttu, iga kord lühema ajaga. Õpetaja hoiab aega ja ei paranda. Kolmandal korral räägib õpilane kiiremini ja sama täpselt.'),
    ],
    practice: [
      B.match('052_p_pairs', 'Sõna ja vastand.', 'Ühenda lause alguse ja lõpu paarid. Mõlemad räägivad kahest kohast.', [
        ['Pärnu on soojem,', 'Kõrvemaa on külmem.'], ['Spaa on kallim,', 'talu on odavam.'], ['Sõit tallu on lühem,', 'sõit Pärnusse on pikem.'], ['Sauna juures on vaiksem,', 'kesklinnas on rahvast rohkem.'],
        ['Tuba on suurem,', 'köök on väiksem.'], ['Täna on ilm parem,', 'eile oli ilm halvem.'], ['Metsas on tuul nõrgem,', 'rannas on tuul tugevam.'], ['Suvel on päevad pikemad,', 'talvel on päevad lühemad.'],
      ], 'full', 'g_notice'),
      tag(B.reading('052_p_places', 'Kaks kohta tabelis.', 'Ene tegi võrdluse kahe koha kohta. Loe ja vasta paari sõnaga.', 'Kuhu retk läheb?',
        'Viktori talu. Koht on Kõrvemaal, metsa sees. Bussiga sõidab tund aega. Laupäeval on seal viis kraadi külma ja maas on palju lund. Tuul on nõrk. Saab suusatada, kelgutada ja rabas jalutada. Viktoril on üheksa paari suuski, aga kümnes inimene saab kelku proovida. Pärast on saun ja supp. Supi teeb Viktor ise. Hind on kaheksa eurot.\n\nPärnu. Koht on mere ääres, linnas on kohvikud ja poed. Bussiga sõidab kaks tundi. Laupäeval on seal kaks kraadi sooja. Lund on vähe, aga rannas puhub tugev tuul. Saab ujuda spaas, jalutada rannas ja süüa kohvikus. Spaa on lahti kella kümnest kaheksani. Lõuna maksab kaheksa kuni kaksteist eurot. Hind ilma lõunata on kakskümmend viis eurot.\n\nMaret palub: kõik võrdlevad ja räägivad, kumb on parem. Otsus peab olema kolmapäeval kell kaksteist.',
        [['Kumb sõit on lühem?', 'sõit tallu|talu|tallu'], ['Kus on laupäeval külmem?', 'talus|Kõrvemaal|Viktori talus'], ['Kus on tuul tugevam?', 'Pärnus|rannas'], ['Mitu paari suuski on Viktoril?', 'üheksa|9'], ['Kes teeb talus supi?', 'Viktor'], ['Mis kellani on spaa lahti?', 'kella kaheksani|kaheksani|kell kaheksa|kell 20'], ['Kumb retk on kallim?', 'Pärnu|retk Pärnusse'], ['Millal peab otsus olema?', 'kolmapäeval|kolmapäeval kell kaksteist']]), { task: 'R08' }),
      B.choice('052_p_form', 'Vali õige vorm.', 'Lucía võrdleb Valenciat ja Tallinna. Vali igasse lausesse õige sõna.', [
        ['Valencias on märtsis ___ kui Tallinnas.', 'soojem', 'soe', 'sooja'], ['Tallinn on Valenciast palju ___ linn.', 'väiksem', 'väike', 'väikese'],
        ['Mulle on Valencia ilm ___ kui siinne ilm.', 'parem', 'hea', 'hästi'], ['Talvel on Tallinnas päevad ___ kui suvel.', 'lühemad', 'lühem', 'lühike'],
        ['Tallinna korterid on ___ kui Valencia korterid.', 'kallimad', 'kallim', 'kallis'], ['Valencia meri on palju soojem ___ Läänemeri.', 'kui', 'nagu', 'kas'],
        ['Tallinnas on talvel palju ___ kui minu kodulinnas.', 'külmem', 'külm', 'külma'], ['___ linn on sinu arvates ilusam?', 'Kumb', 'Kes', 'Mitu'],
      ], 'full', 'g_notice'),
      B.errorfix('052_p_fix', 'Leia Dmitri vead.', 'Dmitri kirjutas need laused Maretile. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Pärnu on suurem nagu Viktori talu.', 'Pärnu on suurem kui Viktori talu.'], ['Minu arvates on talu heam.', 'Minu arvates on talu parem.'], ['Metsas on külmem kui Pärnu.', 'Metsas on külmem kui Pärnus.'], ['Täna on soem kui eile.', 'Täna on soojem kui eile.'],
        ['Talus on hinnad odavam.', 'Talus on hinnad odavamad.'], ['Spaa on kallisem kui saun.', 'Spaa on kallim kui saun.'], ['Pärnu on rohkem soe kui talu.', 'Pärnu on soojem kui talu.'], ['Kes koht on sulle parem?', 'Kumb koht on sulle parem?'],
      ]),
      B.translation('052_p_tr', 'Vene keelest eesti keelde.', 'Ütle iga lause eesti keeles ja kirjuta see üles.', ['В Пярну теплее, чем на хуторе.', 'Хутор дешевле, чем спа.', 'Дорога на хутор короче.', 'Какое из двух мест лучше?', 'Сегодня погода хуже, чем вчера.', 'У моря ветер сильнее.', 'В лесу тише, чем в городе.', 'По-моему, Таллин красивее.']),
      tag(B.bankText('052_p_note', 'Mareti kiri.', 'Maret kirjutab õpilastele. Pane lünka sõna kastist, kaks sõna jääb üle.', 'Head õpilased!', [
        'Head õpilased! Laupäeval läheme retkele, aga koht on veel lahtine. Viktori talu on [[odavam]] kui Pärnu, see maksab ainult kaheksa eurot. Sõit on ka [[lühem]], ainult üks tund.',
        '',
        'Pärnu ilm on natuke [[soojem]], aga rannas on [[tuulisem]] kui metsas. Pärnus on halva ilmaga rohkem tegevust. Spaas saab ujuda ja kohvikud on lähedal.',
        '',
        'Lucía ütles mulle, et tal on kõikjal külm, aga talu saun on tema arvates [[parem]] kui mitte midagi. Tom tahab väga suusatada ja Dmitri mõtleb raha peale.',
        '',
        'Mina olen õpetaja, mitte ilmamees. Ma ei tea, [[kumb]] koht on parem. Rääkige omavahel ja võrrelge. Kolmapäeval ootan vastust. Teie Maret',
      ], ['kõrgem', 'Tartu']), { task: 'R04' }),
      teach(tag(B.rolecards('052_p_cards', 'Eksaminurk: üks küsib, teine vastab.', 'A küsib kaardi märksõnade järgi, B vastab. Siis vahetage kaardid. Rääkige umbes kaheksa minutit.', 'Sina küsid Viktori talu kohta. Märksõnad: Kus? Kui kaugel? Ilm laupäeval? Mida teha? Hind? Mida kaasa võtta?', 'Sina küsid Pärnu kohta. Märksõnad: Kus? Kui kaugel? Ilm laupäeval? Mida teha? Hind? Kus süüa?', ['Kus see koht on?', 'Kui kaugel see on?', 'Mis ilm seal laupäeval on?', 'Kui palju see maksab?'], ['See on Kõrvemaal, metsa sees.', 'Bussiga sõidab …', 'Seal on … kraadi külma.', 'Seal saab …']), { task: 'S05', harno: 'S2' }),
        'Nagu Harno A2 rääkimise 2. osas: ideekaart märksõnadega, üks küsib, teine vastab, siis vahetage. Õpetaja on partner. Aeg umbes 8 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
    ],
    transfer: [
      B.text('052_t_sit', 'Teine katse', 'Kolmapäeva hommikul istuvad Anna ja Viktor keelekoolis. Vaata pilti: ühel pool on päike, teisel pool tuul ja vihm. Maret ütleb: „Rääkige omavahel. Võrrelge ja otsustage.” Nüüd oskad sa kõike öelda. Enne loe, mida rühma õpilased tahavad.'),
      tag(B.profiles('052_t_people', 'Mida rühm tahab?', 'Ene saatis info rühma õpilaste kohta. Loe ja täida laused.', [
        ['Lucía, 30', ['Hispaaniast', 'kardab külma', 'armastab ujuda', 'ei ole kunagi suusatanud'], ['Lucíale on parem [Pärnu], sest seal on [soojem].', 'Pärnus saab ta [ujuda].']],
        ['Dmitri, 44', ['töötab sadamas', 'vähe raha', 'tahab metsa minna', 'armastab sauna'], ['Dmitrile sobib [talu], sest see on [odavam].', 'Ta tahab minna [sauna].']],
        ['Tom, 26', ['Inglismaalt', 'tahab proovida suuski', 'meeldib külm ilm', 'ei taha kaua bussis istuda'], ['Tomile sobib [talu], sest seal saab [suusatada].', 'Tema jaoks on sõit tallu [lühem].']],
        ['Eeva, 41', ['Soomest', 'töötab õhtuti', 'peab olema kodus kell viis', 'selg valutab'], ['Eeval on vaja [lühemat] sõitu.', 'Tema jaoks on bussis kaks tundi [liiga] pikk.']],
      ], '2'), { level: 3 }),
      teach(tag(B.ideaCard('052_t_decide', 'Kuhu retk läheb?', 'A on Anna, B on Viktor. Võrrelge kohti ja leppige kokku, mis sobib tervele rühmale.',
        'Rühmas on kümme inimest. Lucía kardab külma, Dmitril on vähe raha, Tom tahab suusatada, Eeva peab olema kell viis kodus.',
        ['ilm ja temperatuur', 'sõidu aeg', 'hind', 'mida seal teha', 'kes on rahul', 'kui sajab vihma'], 'Kuhu te lähete ja miks? Mida te Lucíale ütlete?', [90, 120]), { main: true }),
        'Üks-ühele: õpetaja on Viktor ja tahab alguses ainult talu. Õpilane on Anna, võrdleb vähemalt nelja asja ja kuulab teist poolt. Lõpus ütleb õpilane otsuse ja kaks põhjust. Võrdle esimese katsega: nüüd on kui ja keskvõrre õiged.'),
      teach(B.phoneCards('052_t_call', 'Helista Enele.', 'A on Sofia, B on Ene. Sofia ütleb otsuse, Ene küsib täpsustusi.',
        'Rühm otsustas: retk läheb Viktori tallu. Ene peab teadma kõike, sest ta saadab homme kõigile kirja.',
        ['Sofia', ['Tere! Helistan retke pärast.', 'Me läheme tallu, sest see on odavam.', 'Eeva sõidab varem tagasi, sest ta töötab õhtul.', 'Palun saada kõigile kiri.']],
        ['Ene', ['Mis koht see on ja miks?', 'Mis kell buss väljub ja kust?', 'Kui palju see maksab ja kellele?', 'Kes sõidab varem tagasi?']], [90, 120]),
        'Üks-ühele: õpetaja on Ene ja küsib kõik neli asja. Õpilane vastab ja kordab lõpus üle: koht, kellaaeg, hind. Teine katse on kiirem ja ilma märkmeteta.'),
      tag(B.letter('052_t_reply', 'Sõnum Lucíale.', 'Lucía on pettunud. Vasta talle 40–50 sõnaga ja võrdle kahte kohta.', 'Tere, Lucía!', 'Sofia', [40, 50]), { task: 'W08' }),
      tag(B.speaking('052_t_record', 'Salvesta: kaks ilma.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: võrdle mõlemat poolt ja ütle, kumb sulle meeldib.', ['Mis ilm on ühel pool?', 'Mis ilm on teisel pool?', 'Kus on soojem ja kus on külmem?', 'Kumb ilm sulle rohkem meeldib ja miks?'], [45, 60], ['Ühel pool paistab …', 'Teisel pool on …', 'Mulle on parem …']), { task: 'S15' }),
      B.rubric('052_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Õpilane võrdleb vähemalt nelja asja ja lepib kokku.', 'Keskvõrre ja kui on õiged (soojem kui, parem).', 'Kõnes on otsus, põhjus ja kellaaeg selged.', 'Sõnumis Lucíale on kaks võrdlust ja hea sõna.']),
      B.selfcheck('052_t_self', ['Ma ütlen: soojem, külmem, odavam, parem.', 'Ma võrdlen kahte kohta sõnaga kui.', 'Ma küsin: Kumb on parem?', 'Ma lepin kokku ja põhjendan otsust.'], 'Koht on valitud'),
    ],
  },

  'a2-053': {
    title: 'Viktori lumetorm',
    canDo: 'Ma loen lugu ja ilmateadet (hakkab sadama, temperatuur langeb, miinus kümme kraadi) ja kirjutan loo lõpu 60–80 sõnaga.',
    discover: [
      B.review('053_d_review', [['Kuhu rühm lõpuks retkele läheb ja miks?', 'a2-052'], ['Mis juhtus uue veekeetjaga?', 'a2-034'], 'Kas sa vaatad hommikul ilmateadet?']),
      B.text('053_d_hook', 'Miks Viktor raadiot kuulab', 'Retk läheb Viktori tallu. Kolmapäeva õhtul küsib Lucía: „Viktor, kas metsas on ohtlik?” Viktor naerab ja ütleb: „Ainult siis, kui ilmateadet ei kuula. Mina ei kuulanud üks kord.” Ta kirjutab rühmale oma loo. Enne lugemist mõtle: mis juhtub mehega, kes läheb tormi ajal metsa?'),
      tag(B.reading('053_d_story', 'Lugu metsas.', 'Vaata pealkirja ja ütle, mis juhtub. Siis loe ja kontrolli. Vasta paari sõnaga.', 'Lumetorm',
        'See oli kaks aastat tagasi, jaanuaris. Hommikul oli väga ilus ilm. Päike paistis ja tuult ei olnud. Õues oli ainult viis kraadi külma. Viktor jõi kohvi ja kuulas raadiot.\n\nRaadios ütles ilmamees: „Pärastlõunal hakkab sadama lund. Puhub väga tugev tuul. Temperatuur langeb kuni miinus viieteistkümne kraadini.” Viktor vaatas aknast välja ja naeris. Ta pani raadio kinni, võttis suusad ja läks metsa.\n\nMetsas oli vaikne ja ilus. Viktor sõitis kaks tundi. Ta oli juba kaheksa kilomeetri kaugusel. Kell kaks tuli suur pilv. Algul sadas kerget lund. Siis hakkas tuul puhuma. Kell kolm sadas juba nii palju, et Viktor ei näinud oma suuski.\n\nTa otsis teed, aga rada oli lume all. Temperatuur langes kiiresti. Viktori käed olid külmad, sest kindad said märjaks. Ta võttis telefoni, aga aku oli külma pärast tühi.\n\nKell neli läks mets pimedaks. Viktor seisis suure kuuse all ja kuulas. Tuul puhus ja lumi sadas. Siis kuulis ta kaugelt koera. Koer haukus üks kord, siis teine kord. Viktor hakkas minema sinna, kust hääl tuli. Ta kukkus kaks korda. Lumi oli juba põlvini. Ta mõtles oma õe Helgi peale. Miks ta ei kuulanud raadiot? Siis nägi ta puude vahel väikest valgust. Valgus liikus aeglaselt tema poole.',
        [['Mis ilm oli hommikul?', 'ilus|päikeseline|päike paistis'], ['Mida ilmamees raadios ütles?', 'hakkab sadama lund|tuleb lumetorm|tuleb lund ja tuul'], ['Miks Viktor naeris?', 'ilm oli ilus|hommikul oli ilus ilm'], ['Mis kell tuli suur pilv?', 'kell kaks|kaks'], ['Miks ei näinud Viktor oma suuski?', 'sadas palju lund|lund sadas palju'], ['Miks ei saanud ta helistada?', 'aku oli tühi|telefoni aku oli tühi'], ['Mida Viktor kaugelt kuulis?', 'koera|koera haukumist']]), { task: 'R13' }),
      B.notice('053_d_notice', 'Märka: ilmateade ja minevik', [
        'Praegu: **sajab** lund, **puhub** tuul, **paistab** päike. Eile: **sadas** lund, **puhus** tuul, **paistis** päike.',
        'Algus: **hakkab sadama**, **hakkab puhuma**. Eile: **hakkas sadama**.',
        'Temperatuur **tõuseb** ↑ ja **langeb** ↓. Eile **tõusis** ja **langes**.',
        '**Pluss** viis kraadi = viis kraadi sooja. **Miinus** viis kraadi = viis kraadi külma.',
        'Millal? hommiku**l**, päeva**l**, õhtu**l**, **öösel**',
      ], 'full'),
      B.wordorder('053_d_order', 'Pane lause kokku.', 'Viktor räägib oma loo uuesti. Pane sõnad lauseks õiges järjekorras.', ['Hommikul paistis metsa kohal ilus päike.', 'Ilmamees ütles, et hakkab sadama lund.', 'Viktor pani raadio kinni ja läks välja.', 'Kell kaks tuli üks suur pilv.', 'Pärast seda hakkas väga tugev tuul puhuma.', 'Temperatuur langes õhtuks väga kiiresti.', 'Viktori telefoni aku läks külmaga tühjaks.', 'Kaugelt kuulis ta ühe koera häält.'], 'half', 'g_vocab'),
      B.examListen('053_d_forecast', 'Ilmateade raadios.', 'Ragnar räägib laupäeva ilmast. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ülle: Nüüd on käes ilmateade. Ragnar, kuidas nädalavahetus tuleb?',
        'Ragnar: Reedel on veel soe, kuni viis kraadi. Õhtul hakkab põhjast tugev tuul puhuma ja temperatuur langeb kiiresti.',
        'Ülle: Mis saab laupäeval?',
        'Ragnar: Laupäeva hommikul on Tallinnas miinus kaks kraadi, Kõrvemaal miinus viis. Teed on libedad. Olge ettevaatlikud!',
        'Ülle: Kas sajab ka lund?',
        'Ragnar: Hommikul mitte. Taevas on selge ja päike paistab. See on suusatajatele väga hea aeg, sest lumi on veel kõva. Päeval tuleb lääne poolt pilvi ja kella kolme paiku hakkab sadama lund, aga mitte palju. Kaks või kolm sentimeetrit, rohkem mitte. Õhtuks läheb taevas jälle selgeks ja siis on tähed väga hästi näha.',
        'Ülle: Kas tuul on tugev?',
        'Ragnar: Mere ääres jah. Metsas on tuul nõrk.',
        'Ülle: Ja õhtul?',
        'Ragnar: Õhtul on seitse kraadi külma. Öösel langeb temperatuur kuni miinus kümne kraadini. Pühapäeval paistab jälle päike ja läheb soojemaks.',
        'Ülle: Mida sa kuulajatele soovitad?',
        'Ragnar: Pange end soojalt riidesse. Kes läheb metsa, peab võtma kaasa telefoni ja kuuma teed!',
      ], [
        ['Kui soe on reedel?', 'kuni viis kraadi', 'kuni kaks kraadi', 'kuni kümme kraadi'],
        ['Mis juhtub reede õhtul?', 'Temperatuur langeb.', 'Temperatuur tõuseb.', 'Paistab päike.'],
        ['Kui külm on laupäeva hommikul Kõrvemaal?', 'miinus viis', 'miinus kaks', 'miinus kümme'],
        ['Mis on laupäeva hommikul autojuhtidele ohtlik?', 'libedad teed', 'tugev vihm', 'paks udu'],
        ['Mis kell hakkab laupäeval lund sadama?', 'umbes kell kolm', 'hommikul', 'õhtul kell seitse'],
        ['Kus on tuul laupäeval nõrk?', 'metsas', 'mere ääres', 'Tallinnas'],
        ['Kui külm on laupäeva öösel?', 'kuni miinus kümme', 'kuni miinus kaks', 'null kraadi'],
        ['Mida Ragnar soovitab metsa kaasa võtta?', 'telefoni ja kuuma teed', 'raadiot ja suuski', 'vihmavarju ja prille'],
      ], 'g_read'),
      tag(B.letter('053_d_short', 'Lugu Helgile.', 'Viktor räägib loo õele lühemalt. Kirjuta Helgile sõnum 60–70 sõnaga.', 'Tere, Helgi!', 'Sinu vend', [60, 70]), { task: 'W12' }),
      tag(B.vocab('053_d_vocab', 'Tunni sõnad.', ['ilmateade — прогноз погоды', 'temperatuur — температура', 'kraad — градус', 'tõusma — подниматься', 'langema — падать', 'torm — буря', 'libe — скользкий', 'mets — лес', 'kuulama — слушать', 'hääl — голос / звук']), { topic: ['ilmateade', 'libe'] }),
      teach(tag(B.speaking('053_d_retell', 'Jutusta kaks korda.', 'Jutusta lugu kaks korda: esimest korda kaks minutit, teist korda üks minut.', ['Mis ilm oli hommikul?', 'Mida raadio ütles ja mida Viktor tegi?', 'Mis juhtus metsas kell kaks ja kell kolm?', 'Mis oli telefoniga?', 'Mida Viktor lõpus kuulis ja nägi?'], [60, 120], ['Hommikul paistis …', 'Ilmamees ütles, et …', 'Kell kolm sadas …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale loo kaks korda; õpetaja hoiab aega ja ei paranda. Teine kord on lühem, aga kõik tähtsad faktid on alles.'),
    ],
    practice: [
      B.gaps('053_p_past', 'Eile oli teine ilm.', 'Kõik juhtus eile. Pane sulgudes olev tegusõna minevikku.', ['Eile hommikul [sadas] Tallinnas lund. (sadama)', 'Terve päeva [puhus] mere poolt tuul. (puhuma)', 'Lõuna ajal [paistis] natuke päike. (paistma)', 'Õhtul [langes] temperatuur kuni nullini. (langema)', 'Hommikul [tõusis] temperatuur kahe kraadini. (tõusma)', 'Viktor [kuulas] igal hommikul ilmateadet. (kuulama)', 'Sel päeval [läks] ta ilma raadiota metsa. (minema)', 'Kell kolm [hakkas] väga tugevalt sadama. (hakkama)']),
      teach(tag(B.reading('053_p_ragnar', 'Eksaminurk: ilmamees.', 'Loe teksti raadio ilmamehest. Vasta igale küsimusele ühe-kahe sõnaga.', 'Ilmamees Ragnar Vaher',
        'Ragnar Vaher on töötanud ilmamehena kakskümmend üks aastat. Tema päev algab väga vara, kell pool viis. Ta sõidab jalgrattaga tööle, ka talvel. Hommikul vaatab ta arvutist ilmakaarte ja kuulab teiste riikide ilmateateid. Kell kuus räägib ta juba raadios.\n\nRagnar ütleb, et Eesti ilma on raske ennustada. Meri on lähedal ja ilm muutub kiiresti. Hommikul võib paista päike, aga kell kaks sajab juba lund. Seepärast teeb ta iga päev kolm uut ilmateadet. Inimesed helistavad talle tihti ja küsivad: „Miks sa ütlesid, et täna on päike?” Ragnar ei ole kuri. Ta vastab: „Täna hommikul oligi päike.”\n\nKõige raskem oli üks jaanuar, kui Eestis oli nädal aega tugev torm. Ragnar magas siis töö juures, sest teed olid väga libedad. Rahvas kuulas raadiot iga tunni järel.\n\nKodus on Ragnaril väike aed ja vana termomeeter, mille ta sai vanaisalt. Puhkuse ajal ei taha ta ilmast kuulda. Mis on tema lemmikaastaaeg? „Sügis,” ütleb Ragnar. „Siis on palju tööd ja ilm ei ole kunagi igav.”',
        [['Kui kaua on Ragnar seda tööd teinud?', 'kakskümmend üks aastat|21 aastat'], ['Millega ta tööle sõidab?', 'jalgrattaga|rattaga'], ['Mis kell ta raadios räägib?', 'kell kuus|kuus'], ['Miks on Eesti ilma raske ennustada?', 'meri on lähedal|ilm muutub kiiresti'], ['Mitu ilmateadet ta päevas teeb?', 'kolm|3'], ['Kus ta tormi ajal magas?', 'töö juures|tööl'], ['Kellelt sai ta termomeetri?', 'vanaisalt'], ['Miks talle sügis meeldib?', 'palju tööd|ilm ei ole igav']]), { task: 'R02', harno: 'R4' }),
        'Nagu Harno A2 lugemise 4. osas: üks tekst ja küsimused. Eksamil on tekst lühem, umbes 150 sõna, ja igal küsimusel kolm valikut. Õpilane loeb ise, ilma abita; aeg umbes 10 minutit. Hinda nagu eksamil: üks punkt küsimuse eest.'),
      tag(B.listening('053_p_map', 'Kaart ja numbrid.', 'Sofia kirjutab raadiost numbrid üles. Kuula kaks korda ja kirjuta temperatuur lünka.', [
        'Ragnar: Vaatame nüüd kaarti. Homme hommikul on Tallinnas miinus kaks kraadi.',
        'Ragnar: Tartus on külmem, miinus kuus. Narvas on kõige külmem, miinus üheksa.',
        'Ragnar: Pärnus on null kraadi. Saartel on pluss üks ja tuul on seal kõige tugevam, kaksteist meetrit sekundis.',
        'Ragnar: Päeval temperatuur tõuseb. Tallinnas on pluss kolm, Tartus pluss üks. Narvas jääb külmaks, seal on ka päeval null kraadi. Lõunas paistab päike, aga põhjas on kogu päeva pilvine.',
        'Ragnar: Öösel langeb temperatuur jälle, Võrus kuni miinus kaheteistkümne kraadini.',
      ], ['Tallinnas on hommikul miinus [kaks|2].', 'Tartus on hommikul miinus [kuus|6].', 'Narvas on hommikul miinus [üheksa|9].', 'Pärnus on hommikul [null|0] kraadi.', 'Saartel puhub tuul [kaksteist|12] meetrit sekundis.', 'Tallinnas on päeval pluss [kolm|3].', 'Tartus on päeval pluss [üks|1].', 'Võrus on öösel miinus [kaksteist|12].'], 'g_vocab'), { task: 'L10' }),
      B.truefalse('053_p_tf', 'Kas Viktori loos oli nii?', 'Mõtle uuesti Viktori loole. Kas lause on õige või vale?', [
        ['Viktor läks metsa jaanuaris.', true], ['Hommikul oli väga tugev tuul.', false], ['Viktor kuulas hommikul raadiot.', true], ['Viktor jäi pärast raadiot koju.', false],
        ['Kell kaks sadas juba palju lund.', false], ['Viktori kindad said märjaks.', true], ['Viktor helistas metsast Helgile.', false], ['Kell neli oli metsas juba pime.', true],
      ], 'full', 'g_read'),
      B.errorfix('053_p_fix', 'Paranda ilmateade.', 'Tom kirjutas ilmateate, aga igas lauses on viga. Kirjuta lause õigesti.', [
        ['Õhtul hakkab sadab vihma.', 'Õhtul hakkab sadama vihma.'], ['Täna on viis kraad sooja.', 'Täna on viis kraadi sooja.'], ['Ööl on väga külm.', 'Öösel on väga külm.'], ['Temperatuur tõusub kümne kraadini.', 'Temperatuur tõuseb kümne kraadini.'],
        ['Eile sajas Tallinnas lund.', 'Eile sadas Tallinnas lund.'], ['Hommikul sajab lumi ja vihm.', 'Hommikul sajab lund ja vihma.'], ['Eile puhub väga tugev tuul.', 'Eile puhus väga tugev tuul.'], ['Homme ta on külm ilm.', 'Homme on külm ilm.'],
      ]),
      tag(B.writing('053_p_link', 'Ühenda lauseid.', 'Kirjuta 6–8 lauset Viktori päevast. Ühenda lauseid sõnadega aga, sest, seepärast, siis.', [6, 8], ['aga', 'sest', 'seepärast', 'siis'], 2), { task: 'W09' }),
      teach(tag(B.speaking('053_p_tomorrow', 'Ilmateade raadios.', 'Ole ilmamees: räägi homsest ilmast kaks korda, teine kord kiiremini.', ['Mis ilm on homme hommikul?', 'Mis ilm on päeval ja kui soe on?', 'Kas sajab või puhub tuul?', 'Kui külm on öösel?', 'Mida sa kuulajatele soovitad?'], [60, 120], ['Homme hommikul on …', 'Päeval hakkab …', 'Öösel langeb temperatuur …']), { fluency: true }),
        'Üks-ühele: õpilane räägib nagu raadios, õpetaja kuulab ja kirjutab numbrid üles. Pärast kontrollib õpilane, kas õpetaja sai kõigest õigesti aru.'),
    ],
    transfer: [
      B.text('053_t_sit', 'Raadiotund', 'Neljapäeval on keelekoolis raadiotund. Vaata pilti: Sofia seisab ilmakaardi ees ja räägib. Eeva kuulab ja vaatab märke: päike, pilv, vihm ja tuul. Enne on Sofial vaja oma tekst korda saada. Siis kirjutab iga õpilane Viktori loole lõpu, sest Viktor ei ütle, kes metsas oli.'),
      tag(B.bankText('053_t_draft', 'Sofia ilmateade.', 'Sofia kirjutas teksti, aga osa jäi puudu. Pane lünka sobiv lauseosa, kaks jääb üle.', 'Raadio Keeletund', [
        'Tere, head kuulajad! Siin on raadio Keeletund ja mina olen Sofia. Nüüd on käes [[laupäeva ilmateade]]. Kes läheb meiega retkele, kuulake hästi!',
        '',
        'Hommikul on Kõrvemaal viis kraadi külma, aga päike paistab ja [[tuul on nõrk]]. See on hea aeg suusatamiseks. Pange soojad riided selga.',
        '',
        'Lõuna ajal tuleb lääne poolt pilvi. Kella kolme paiku [[hakkab sadama lund]], aga mitte palju. Siis on parem minna sauna.',
        '',
        'Õhtul on seitse kraadi külma ja [[tee on väga libe]]. Viktor sõidab bussiga aeglaselt, sest tal ei ole kiiret.',
        '',
        'Öösel langeb temperatuur [[kuni miinus kümne kraadini]]. Aga meie oleme siis juba kodus. Head nädalalõppu ja aitäh kuulamast!',
      ], ['paistab väga soe', 'kolm uut päeva']), { task: 'R05' }),
      teach(tag(B.ideaCard('053_t_news', 'Mis läheb raadiosse?', 'A on Sofia, B on Eeva. Valige kolm kõige tähtsamat asja, mida kuulaja peab teadma.',
        'Raadiotunnis on ilmateate jaoks ainult üks minut. Kuulajad lähevad laupäeval retkele Viktori tallu.',
        ['hommikune temperatuur', 'tuul', 'lumi kell kolm', 'libe tee õhtul', 'öine külm', 'mida selga panna'], 'Mida te ütlete kõigepealt ja mis jääb välja? Miks?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja on Eeva ja tahab rääkida ainult öisest külmast. Õpilane põhjendab oma valikut. Lõpus ütleb õpilane need kolm asja nagu raadios.'),
      tag(B.examWriting('053_t_end', 'Loo lõpp.', 'Kirjuta Viktori loole lõpp 60–80 sõnaga. Mis valgus see oli ja kuidas ta koju sai?', 'jutt', {
        situation: 'Pealkiri: „Lumetorm”. Viktor kuulis metsas koera ja nägi puude vahel väikest valgust.',
        points: ['Kes või mis oli valguse juures?', 'Mida Viktor tegi ja ütles?', 'Kuidas ta koju sai?', 'Mida ta nüüd igal hommikul teeb?'],
        words: [60, 80],
      }), { main: true }),
      tag(B.writing('053_t_edit', 'Loe ja paranda.', 'Loe oma lugu uuesti. Paranda kolm asja ja kirjuta üles kaks paremat lauset.', [3, 5], ['sadas', 'puhus', 'kraadi'], 1), { task: 'W10' }),
      tag(B.speaking('053_t_record', 'Salvesta: Sofia raadios.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: mida Sofia teeb ja mis on kaardil?', ['Kus Sofia ja Eeva on?', 'Mida Sofia räägib?', 'Mis märgid on ilmakaardil?', 'Mis ilm on homme sinu linnas?'], [45, 60], ['Sofia seisab …', 'Kaardil on …', 'Homme on minu linnas …']), { task: 'S15' }),
      B.rubricW2('053_t_rubric'),
      B.selfcheck('053_t_self', ['Ma loen lugu ja saan aru, mis juhtus.', 'Ma ütlen: sadas lund, puhus tuul, temperatuur langes.', 'Ma saan ilmateatest aru: pluss, miinus, kraadi.', 'Ma kirjutan loole lõpu.'], 'Viktor on metsast väljas'),
    ],
  },

  'a2-054': {
    title: 'Mida selga panna?',
    canDo: 'Ma loen sõbra küsimust ilma ja riiete kohta ning räägin telefonis, mida selga panna ja kaasa võtta (pane jope selga, võta vihmavari kaasa, ära unusta mütsi).',
    discover: [
      B.review('054_d_review', [['Kuidas sinu loos Viktor metsast välja sai?', 'a2-053'], ['Mida arst Annale tema selja jaoks soovitas?', 'a2-043'], 'Mida sa täna selga panid?']),
      B.text('054_d_hook', 'Lucía küsib nõu', 'On neljapäev, retkeni on kaks päeva. Valencias ei ole Lucía kunagi nii külma ilma näinud. Ta kirjutab Sofiale ja küsib, mida selga panna. Loe vestlust. Siis proovi ise: kuidas öelda Lucíale, kuhu midagi panna?'),
      B.match('054_d_try', 'Proovi kõigepealt: kuhu?', 'Proovi ilma abita. Kuhu Lucía selle asja paneb? Ühenda.', [
        ['Lucía paneb mütsi', 'pähe.'], ['Lucía paneb jope', 'selga.'], ['Lucía paneb saapad', 'jalga.'], ['Lucía paneb kindad', 'kätte.'],
        ['Lucía paneb salli', 'kaela.'], ['Lucía paneb taskurätiku', 'taskusse.'], ['Lucía paneb vihmavarju', 'kotti.'], ['Lucía paneb rätiku sauna jaoks', 'seljakotti.'],
      ], 'full', 'g_notice'),
      tag(B.reading('054_d_chat', 'Lucía ja Sofia kirjutavad.', 'Loe sõnumeid ja vasta lühidalt: mis riided Lucía kodus on ja mis puudub?', 'Lucía ja Sofia',
        'Lucía, 18.05: Sofia, palun aita! Laupäeval on metsas viis kraadi külma. Mida ma selga panen?\n\nSofia, 18.07: Mis sul kodus on? Kas sul on soe jope?\n\nLucía, 18.10: Mul on must mantel, ilus, aga väga õhuke. Kevadjope on ka, kuid see ei ole soe.\n\nSofia, 18.12: Mantel ei sobi. Metsas on lumi ja märg. Kas sa saad kelleltki paksu jope laenata?\n\nLucía, 18.15: Küsin Mardilt. Tema jope on mulle suur, aga soe. Ja mütsi mul on, kaks tükki.\n\nSofia, 18.17: Hästi! Aga kindad? Sall? Saapad?\n\nLucía, 18.20: Kindaid ei ole. Sall on õhuke. Saapad on ilusad, aga need saavad kohe märjaks. Ma ei ole kunagi suusatanud. Mida sinna selga panna?\n\nSofia, 18.24: Suusatades läheb soojaks. Võta kaks kampsunit ja kuivad sokid. Sauna jaoks võta rätik. Vihmavarju ei ole vaja.\n\nLucía, 18.26: Kas ka ujumisriided? Valencias me ujume alati.\n\nSofia, 18.28: Ei! Meie saunas ei ole ujumisriideid vaja.\n\nLucía, 18.31: Hästi. Aga mis siis, kui ma hakkan metsas külmetama?\n\nSofia, 18.33: Siis tuled tuppa ja joome kuuma teed. Ära muretse, Viktor on kõik valmis pannud.',
        [['Mis riided on Lucía kodus?', 'must mantel ja kevadjope|mantel ja kevadjope|mantel'], ['Miks mantel ei sobi?', 'see on õhuke|õhuke'], ['Kellelt saab Lucía jope?', 'Mardilt|Mart'], ['Mida Lucíal kodus üldse ei ole?', 'kindad|kindaid ei ole'], ['Miks ei sobi tema saapad?', 'saavad märjaks'], ['Mitu kampsunit võtab ta kaasa?', 'kaks|2'], ['Mida ei ole sauna jaoks vaja?', 'ujumisriideid|ujumisriided']]), { task: 'R12' }),
      B.notice('054_d_notice', 'Märka: anna nõu', [
        'Kuhu? **Pane** jope **selga**! **Pane** müts **pähe**! **Pane** kindad **kätte**! **Pane** saapad **jalga**! **Pane** sall **kaela**!',
        'Kaasa: **Võta** vihmavari **kaasa**! **Võta** kaks kampsunit **kaasa**!',
        'Ära! **Ära unusta** kindaid! **Ära võta** ujumisriideid! **Ära pane** õhukest mantlit selga!',
        'Miks? Pane soe jope selga, **sest** metsas on külm.',
        'Teile, kõigile: **Pange** … **Võtke** … **Ärge unustage** …',
      ], 'full'),
      B.table('054_d_rule', 'Leia reegel.', 'Mida Sofia Lucíale ütleb? Kirjuta nõuanne tabelisse.', 'Probleem, Sofia nõuanne', [
        'õhuke mantel | [Ära pane] õhukest mantlit selga!', 'jope | [Pane] paks jope selga!', 'müts | Pane müts [pähe]!', 'kindad | Pane kindad [kätte]!', 'saapad | Pane soojad saapad [jalga]!',
        'sall | Pane paks sall [kaela]!', 'kampsun | [Võta] kaks kampsunit kaasa!', 'kuivad sokid | Ära unusta [kuivi] sokke!', 'kindad poes | Ära unusta [kindaid] osta!', 'ujumisriided | [Ära võta] neid kaasa!',
      ], 'g_notice'),
      tag(B.examListen('054_d_family', 'Kes mida paneb?', 'Jaani pere läheb hommikul õue. Kuula kaks korda ja ühenda inimene ja riideese.', 'match', [
        'Jaan: Kadri, kas sa nägid minu musta mütsi? Väljas on neli kraadi külma ja mul on müts vaja.',
        'Kadri: Sinu müts on Oskari peas! Ta läks trepile ja võttis selle. Oskar, tule tagasi!',
        'Oskar: Aga mul on oma müts väike. Ma panen isa mütsi pähe, see on soojem.',
        'Kadri: Hea küll. Jaan, pane siis pruun müts pähe. Mina panen oma pika mantli selga, sest mul on täna vaja haiglasse minna.',
        'Jaan: Mia, kus sinu kindad on? Mul on sinu pärast kiire!',
        'Mia: Punased kindad on mul taskus. Ma panen need bussis kätte.',
        'Kadri: Ei, pane kohe kätte. Oskar, mis sul jalas on? Õhukesed kingad? Pane saapad jalga, õues on lumi!',
        'Oskar: Saapad on väikesed. Ma tahan uusi.',
        'Jaan: Laupäeval ostame uued. Täna pane vanad jalga. Muki, tule! Koerale ma panen ka jope selga. Vaata, kui ilus ta on!',
        'Mia: Muki näeb välja nagu väike mees!',
      ], [['Oskari peas on', 'isa must müts.'], ['Jaani peas on', 'pruun müts.'], ['Kadri seljas on', 'pikk mantel.'], ['Mia taskus on', 'punased kindad.'], ['Oskari jalas on', 'vanad saapad.'], ['Muki seljas on', 'koera jope.'], ['Kadri läheb täna', 'haiglasse.'], ['Laupäeval ostab pere', 'uued saapad.']], 'g_read'), { task: 'L09' }),
      tag(B.examWriting('054_d_list', 'Lucía nimekiri.', 'Täida Lucía nimekiri. Vasta igale küsimusele terve lausega.', 'kusimustik', {
        situation: 'Lucía kirjutab paberile, mida ta retkele vajab. Sina aitad tal nimekirja teha.',
        questions: ['Mis tal seljas on?', 'Mis tal peas on?', 'Mis tal käes on?', 'Mis tal kaelas on?', 'Mis tal jalas on?', 'Mis tal seljakotis on?', 'Mida ta peab veel ostma?', 'Kellelt ta saab paksu jope?', 'Mida tal ei ole vaja?', 'Mida ta ei tohi unustada?'],
      }), { task: 'W01' }),
      B.vocab('054_d_vocab', 'Tunni sõnad.', ['jope — куртка', 'müts — шапка', 'kindad — перчатки', 'sall — шарф', 'saapad — сапоги', 'kampsun — свитер', 'vihmavari — зонт', 'panema — класть / надевать', 'võtma — брать', 'unustama — забывать']),
      teach(tag(B.speaking('054_d_advice', 'Kiire nõu.', 'Õpetaja ütleb ilma. Sina annad kohe kaks nõuannet ja ühe põhjuse. Tee nii viis korda.', ['Sajab vihma ja on kümme kraadi sooja.', 'On viisteist kraadi külma.', 'On kakskümmend viis kraadi ja päike.', 'Mere ääres puhub tugev tuul.', 'Hommikul on külm, päeval on soe.'], [60, 120], ['Pane … selga, sest …', 'Võta … kaasa!', 'Ära unusta …!']), { fluency: true }),
        'Üks-ühele: õpetaja ütleb ilma kiiresti ja õpilane vastab kohe. Esimene ring on aeglane, teine ring kiire. Õpetaja ei paranda, ainult märgib üles.'),
    ],
    practice: [
      tag(B.listening('054_p_morning', 'Hommik enne lasteaeda.', 'Kadri räägib hommikul Miaga. Kuula kaks korda ja kirjuta lünka üks-kaks sõna.', [
        'Kadri: Mia, kell on pool kaheksa. Vaata aknast välja! Mis ilm on?',
        'Mia: Sajab vihma! Aga ma tahan oma punast kleiti selga panna.',
        'Kadri: Pane kleit selga, aga pane ka kampsun selga, sest täna on ainult kolm kraadi sooja.',
        'Mia: Kas ma pean mütsi ka pähe panema?',
        'Kadri: Jah, sest tuul puhub tugevalt. Ja pane kummikud jalga, õues on märg.',
        'Mia: Aga minu uued kingad?',
        'Kadri: Võta need kaasa, lasteaias paned need jalga. Võta ka vihmavari!',
        'Mia: Ma ei taha vihmavarju. Mul on vihmajope.',
        'Kadri: Hea küll, pane siis vihmajope selga. Ära unusta kindaid!',
        'Mia: Emme, täna on nii palju riideid!',
      ], ['Õues on täna [kolm|3] kraadi sooja.', 'Mia tahab selga panna punast [kleiti].', 'Kleidi peale paneb Mia [kampsuni].', 'Mütsi on vaja, sest puhub tugev [tuul].', 'Õues paneb Mia jalga [kummikud].', 'Uued kingad on Mial [lasteaias].', 'Vihmavarju asemel on Mial [vihmajope].', 'Lõpus ütleb Kadri: ära unusta [kindaid].'], 'g_vocab'), { task: 'L06' }),
      B.cloze('054_p_list', 'Ene kiri õpilastele.', 'Ene kirjutab, mida retkele kaasa võtta. Vali igasse lünka üks sõna kolmest.', 'Head õpilased!', [
        'Head õpilased! Laupäeval on metsas külm, seepärast {*pange|panen|paneb} soojad riided selga. Müts peab olema {*peas|pähe|pea}, kindad käes.',
        '',
        'Pange saapad {*jalga|jalas|jalg}, sest lumi on veel märg. Kampsun on hea, aga {*võtke|võtan|võtab} kaasa ka teine.',
        '',
        '{*Ärge|Ära|Ei} unustage kuivi sokke! Saunas on vaja {*rätikut|rätik|rätikus}. Toitu ei ole vaja, sest Viktor teeb supi.',
        '',
        'Kes suusatab, paneb {*selga|seljas|selg} kerge kampsuni. Kui sul ei ole sooje kindaid, {*küsi|küsid|küsima} Viktorilt. Kohtume kell üheksa!',
      ], 'g_notice'),
      B.transformation('054_p_again', 'Proovi uuesti: anna nõu.', 'Nüüd tead reeglit. Kirjuta nõuanne sõbrale lühidalt, nagu Sofia.', [
        ['Sa pead paksu jope selga panema.', 'Pane …!', 'Pane paks jope selga!'], ['Sa pead mütsi pähe panema, sest on külm.', 'Pane …, sest on külm!', 'Pane müts pähe, sest on külm!'],
        ['Sa pead vihmavarju kaasa võtma.', 'Võta …!', 'Võta vihmavari kaasa!'], ['Sa ei tohi salli unustada.', 'Ära …!', 'Ära unusta salli!'],
        ['Sa pead kindad kätte panema.', 'Pane …!', 'Pane kindad kätte!'], ['Sa pead kummikud jalga panema.', 'Pane …!', 'Pane kummikud jalga!'],
        ['Sa ei tohi õhukest mantlit selga panna.', 'Ära …!', 'Ära pane õhukest mantlit selga!'], ['Teie peate kuivad sokid kaasa võtma.', 'Võtke …!', 'Võtke kuivad sokid kaasa!'],
      ]),
      B.crossword('054_p_words', 'Riided ristsõnas.', 'Kirjuta vihje järgi riideeseme nimi. Kõik sõnad on tunni jutust.', [['See käib pähe', 'müts'], ['Need panen kätte', 'kindad'], ['See soojendab kaela', 'sall'], ['Paks riie selga, kui on külm', 'jope'], ['Soe villane riie jope alla', 'kampsun'], ['Need käivad jalga, kui on lumi', 'saapad'], ['Sellega ei saa vihmas märjaks', 'vihmavari'], ['Väikesed asjad jalas saapa sees', 'sokid']]),
      B.dictation('054_p_dict', 'Dikteerimine: Ene telefonis.', 'Õpetaja loeb iga lause kaks korda. Kirjuta Ene sõnad täpselt üles.', ['Pange soojad riided selga.', 'Võtke kaasa kaks paari sokke.', 'Metsas on lumi veel märg.', 'Ärge unustage mütsi ja kindaid.', 'Saunas on vaja ainult rätikut.', 'Buss väljub kooli eest kell üheksa.', 'Pange telefon kindlasti kotti.', 'Lucía saab jope oma mehelt.']),
      tag(B.examWriting('054_p_form', 'Tagastusvorm.', 'Lucía täidab Kaubahalli vormi, sest kindad on väikesed. Kirjuta vastused tema eest.', 'kusimustik', {
        situation: 'Lucía ostis eile Kaubahallist mustad kindad. Need on talle väikesed. Ta maksis 15 eurot, hind oli 12 eurot.',
        questions: ['Teie nimi:', 'Mida te ostsite?', 'Millal te selle ostsite?', 'Mis on valesti?', 'Mis suurust te vajate?', 'Kui palju te maksite?', 'Mis hind oli sildil?', 'Mida te soovite?'],
      }), { task: 'W07' }),
      teach(tag(B.rolecards('054_p_shop', 'Poes on probleem.', 'A on Lucía, B on müüja Kaubahallis. Kindad on väikesed ja hind on vale.', 'Oled Lucía. Ostsid eile kindad. Need on väikesed. Hinnasildil oli 12 eurot, sina maksid 15. Küsi suuremaid kindaid ja raha tagasi.', 'Oled müüja. Suuremad kindad on, aga must värv on otsas. Paku punaseid. Kontrolli kviitungit ja anna kolm eurot tagasi.', ['Need kindad on mulle väikesed.', 'Kas on suuremaid?', 'Ma maksin liiga palju.'], ['Kas teil on kviitung?', 'Mustad on otsas, aga …', 'Ma annan teile …']), { task: 'S10', fluency: true }),
        'Üks-ühele: õpetaja on Kaubahalli müüja ja ei saa alguses probleemist aru. Õpilane on Lucía, kordab probleemi rahulikult ja leiab lahenduse. Siis vahetage rollid ja tehke kõik teist korda kiiremini.'),
    ],
    transfer: [
      B.text('054_t_sit', 'Laupäeva hommik', 'Laupäeva hommikul on Sofia oma toas riidekapi ees. Vaata pilti: ta vaatab aknast välja, õues sajab. Anna ulatab talle jope, põrandal on vihmavari. Telefon heliseb. Lucía on juba bussi juures ja kardab, et ta riided ei sobi. Enne loe Viktori viimast sõnumit.'),
      tag(B.reading('054_t_note', 'Viktori sõnum kõigile.', 'Viktor saatis hommikul ilma ja nõuanded. Kas nii sobib? Vasta ja põhjenda lühidalt.', 'Täna talus',
        'Tere hommikust! Siin Viktor. Ilm läks öösel teiseks. Praegu on talus null kraadi ja sajab lund ja vihma korraga. Lõunaks jääb sadu järele ja tuleb päike. Metsas on sügav märg lumi.\n\nSuusatama saab kella üheteistkümnest. Suuski on üheksa paari, kelke on kaks. Suusatajal on vaja kerget jopet ja kindaid. Kes jalutab rabas, peab panema jalga kummikud või kõrged saapad. Madalate kingadega rappa minna ei saa.\n\nKell üks on supp. Kell kaks kütan sauna. Rätikud võtke kaasa. Õues on õhtul jahe, seepärast võtke kuiv kampsun ja soe müts. Kella viieks peab Eeva olema kodus, nii et üks auto sõidab kell neli tagasi.\n\nKoer on sõbralik, aga ärge andke talle suppi!',
        [['Lucía kingad on õhukesed. Kas ta saab rabas jalutada?', 'ei|ei saa'], ['Mis kell saab Tom suusatama minna?', 'kell üksteist|üksteist'], ['Kas Dmitri peab sauna jaoks rätiku kaasa võtma?', 'jah'], ['Kümme inimest tahab suusatada. Kas suuski jätkub kõigile?', 'ei|ei jätku'], ['Mida Sofia võtab õhtuks kaasa?', 'kuiva kampsuni ja mütsi|kampsuni ja mütsi|kuiv kampsun ja soe müts'], ['Eeva peab olema kell viis kodus. Millega ta sõidab?', 'autoga|autoga kell neli']]), { task: 'R07', level: 3 }),
      teach(tag(B.speaking('054_t_picture', 'Eksaminurk: pilt ja küsimused.', 'Kirjelda pilti umbes üks minut. Siis vasta õpetaja küsimustele riiete ja ilma kohta.', ['Kes on pildil ja kus nad on?', 'Mis ilm on akna taga?', 'Mida Anna ulatab ja miks?', 'Mida sa paned selga, kui sajab?', 'Mis riided on sinu lemmikud?', 'Mida sa võtad reisile alati kaasa?'], [60, 120], ['Pildil on …', 'Anna ulatab …', 'Kui sajab, ma panen …']), { task: 'S06', harno: 'S1' }),
        'Nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemaküsimused. Aeg kokku umbes 10 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      teach(tag(B.phoneCards('054_t_call', 'Lucía helistab.', 'A on Sofia, B on Lucía. Lucía küsib, Sofia annab nõu ja põhjused.',
        'Laupäev kell 8.30. Lucía seisab keelekooli ees. Tal on must mantel, õhukesed kingad ja õhuke sall. Mardi jope on kotis. Mets on märg, praegu on null kraadi.',
        ['Sofia', ['Mis sul seljas on?', 'Pane Mardi jope selga, sest …', 'Kas sul kindad on? Ära unusta …', 'Võta … kaasa, sest õhtul on jahe.', 'Ma võtan sulle kummikud.']],
        ['Lucía', ['Kas must mantel sobib?', 'Mul on õhuke sall ja väikesed kindad.', 'Mul ei ole kummikuid. Mul on number 37.', 'Kas ma pean ka rätiku võtma?']], [90, 120]), { main: true }),
        'Üks-ühele: õpetaja on Lucía ja on närvis, küsib kiiresti. Õpilane annab vähemalt neli nõuannet koos põhjusega. Võrdle tunni algusega: nüüd on pane, võta, ära unusta ja selga, pähe, kätte õiged.'),
      tag(B.examWriting('054_t_msg', 'Sõnum Tomile.', 'Tom tuleb autoga hiljem. Kirjuta talle 40–50 sõna: ilm ja neli nõuannet.', 'teade', {
        situation: 'Tom kirjutab: „Tulen kell kaksteist autoga. Mida ma kaasa võtan? Kas mul on suuski vaja?”',
        points: ['Mis ilm talus on?', 'Mida selga panna?', 'Mida kaasa võtta?', 'Mida mitte unustada?'],
        words: [40, 50], opening: 'Tere, Tom!', closing: 'Sofia',
      })),
      tag(B.speaking('054_t_record', 'Salvesta: häälsõnum.', 'Salvesta kodus 45–60 sekundit: sõber tuleb talvel sinu linna. Mis ilm on ja mida kaasa võtta?', ['Mis ilm on sinu linnas talvel?', 'Mida ta peab selga panema?', 'Mida ta peab kaasa võtma?', 'Mida ta ei tohi unustada ja miks?'], [45, 60], ['Tere! Siin …', 'Pane … selga, sest …', 'Ära unusta …']), { task: 'S15' }),
      B.rubric('054_t_rubric', 'Mooduli lõpp: hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kõnes on vähemalt neli nõuannet koos sõnaga sest.', 'Vormid on õiged: pane, võta, ära unusta, selga, pähe, kätte.', 'Viktori sõnumi küsimustele on vastus koos põhjusega.', 'Pildi kirjeldus on umbes minut ja küsimustele on vastus.']),
      B.selfcheck('054_t_self', ['Ma nimetan riideid: jope, müts, kindad, sall, saapad.', 'Ma ütlen: pane jope selga, võta vihmavari kaasa, ära unusta mütsi.', 'Ma annan nõu ja ütlen, miks.', 'Ma kirjeldan pilti ja vastan küsimustele.'], 'Lucía on valmis'),
    ],
  },

  'a2-055': {
    title: 'Kontroll 11 — ilm ja riided',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et saan aru ilmateatest ja tekstidest ilma kohta, kirjutan lühikese sõnumi, võrdlen ja annan nõu riiete kohta (igas osas vähemalt 80%).',
    discover: [
      B.text('055_d_situation', 'Enne kontrolli', 'Enne kontrolli kordame mooduli tähtsamat: ilm ja aastaajad, keskvõrre, ilmateade ning riided ja nõuanded. Loe ka, kuidas retk läks. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('055_d_notice', 'Mooduli kokkuvõte', ['Ilm: **Sajab lund. Puhub tuul. Paistab päike.** Eile: **sadas, puhus, paistis**', 'Aastaajad: **kevadel, suvel, sügisel, talvel**; **päikeseline, pilvine, tuuline**', 'Võrdlus: **Talus on külmem kui Pärnus. Hea → parem.** Kumb on parem?', 'Ilmateade: **pluss / miinus viis kraadi, temperatuur langeb, hakkab sadama**', 'Nõu: **Pane müts pähe! Võta vihmavari kaasa! Ära unusta kindaid!** … **sest** …']),
      tag(B.vocab('055_d_vocab', 'Mooduli sõnad.', ['aastaaeg — время года', 'õues — на улице', 'riided — одежда', 'kuiv — сухой', 'märg — мокрый', 'õhuke — тонкий', 'paks — толстый', 'kevadel — весной', 'tugev — сильный', 'nõrk — слабый']), { topic: ['aastaaeg', 'riided', 'õhuke'] }),
      B.reading('055_d_read', 'Retk talus.', 'Loe, kuidas kevadretk läks. Vasta küsimustele kahe-kolme sõnaga.', 'Laupäev Kõrvemaal',
        'Laupäeval viis Viktor rühma väikebussiga Kõrvemaale. Hommikul sadas lund ja vihma korraga, aga lõunaks tuli päike välja. Maret ütles, et ilmamehel oli õigus.\n\nTom ja Dmitri läksid kohe suusatama. Tom kukkus viis korda, aga naeris. Lucía kartis suuski ja läks Anna ja Sofiaga rabasse. Tal oli seljas Mardi suur jope ja jalas Sofia kummikud. Rabas oli vaikne ja ilus. „See on parem kui Valencia rand,” ütles Lucía ja tegi palju pilte.\n\nKell üks oli supp. Pärast läksid kõik sauna. Lucía oli saunas esimest korda, aga ta tuli kolm korda tagasi. Õhtul oli seitse kraadi külma, taevas oli selge ja tähed paistsid.\n\nBussis ütles Dmitri: „Pärnu on ilus, aga talu oli odavam ja lõbusam.” Anna oli nõus. Ta ütles, et suvel läheme Pärnusse. Lucía küsis, millal jälle lund sajab.',
        [['Mis ilm oli hommikul?', 'sadas lund ja vihma|lund ja vihma'], ['Kes kukkus viis korda?', 'Tom'], ['Kuhu Lucía läks?', 'rabasse'], ['Kelle jope oli Lucía seljas?', 'Mardi|Mardi jope'], ['Mis kell oli supp?', 'kell üks|üks'], ['Mida Lucía lõpus küsis?', 'millal jälle lund sajab']]),
      B.truefalse('055_d_tf', 'Kas retkel oli nii?', 'Mõtle loole retkest. Kas see lause on õige või vale?', [['Hommikul paistis Kõrvemaal kogu aeg päike.', false], ['Dmitri läks kohe pärast sõitu suusatama.', true], ['Lucía suusatas Tomiga terve päeva.', false], ['Lucía jalas olid Sofia kummikud.', true], ['Lucía ei läinud sauna, sest tal oli külm.', false], ['Õhtul oli taevas selge.', true]]),
      B.crossword('055_d_cross', 'Ilmasõnad.', 'Kordamine: kirjuta vihje järgi mooduli sõna.', [['Temperatuuri ühik', 'kraad'], ['Valge ja külm, tuleb taevast talvel', 'lumi'], ['Selle ajal on väga tugev tuul', 'torm'], ['Aasta esimene soe aeg', 'kevad'], ['Käib kaela ümber', 'sall'], ['Väga külm ilm talvel', 'pakane']]),
      B.wordforms('055_d_forms', 'Õige vorm.', 'Kordamine: kirjuta sõna vormis, mida lause küsib.', [['vihm', 'on … ilm', 'vihmane'], ['soe', 'täna on … kui eile', 'soojem'], ['hea', 'see on … kui too', 'parem'], ['talv', 'millal? …', 'talvel'], ['panema', 'sõbrale: …', 'pane'], ['kraad', 'on viis …', 'kraadi']]),
      B.manymatch('055_d_match', 'Ilm ja nõu.', 'Kordamine: mida sa ütled sellise ilmaga? Ühenda ilm ja nõu.', ['Vihma sajab terve päeva.', 'Õues on kõva pakane.', 'Kolmkümmend kraadi sooja.', 'Hommikul on teed libedad.', 'Rannas puhub tugev tuul.', 'Õhtuks läheb jahedaks.'], ['Võta vihmavari kaasa!', 'Pane paksud kindad kätte!', 'Pane kerge kleit selga!', 'Pane head saapad jalga!', 'Pane sall kaela!', 'Võta kampsun kaasa!']),
      B.transformation('055_d_trans', 'Kirjuta teisiti.', 'Kordamine: kirjuta sama mõte antud algusega.', [['Laupäeval on lumine ilm.', 'Laupäeval sajab …', 'Laupäeval sajab lund.'], ['Talus −7 °C, Pärnus +2 °C.', 'Talus on …', 'Talus on külmem kui Pärnus.'], ['Sa pead sooja salli kaela panema.', 'Pane …!', 'Pane soe sall kaela!'], ['öö: −9 °C', 'Öösel on …', 'Öösel on miinus üheksa kraadi.|Öösel on üheksa kraadi külma.'], ['Sa ei tohi kuivi sokke unustada.', 'Ära …!', 'Ära unusta kuivi sokke!'], ['Täna sajab, eile sadas.', 'Eile ka …', 'Eile ka sadas.']]),
      B.errorfix('055_d_fix', 'Kordame: vead.', 'Kordamine: leia igast lausest viga ja kirjuta lause õigesti.', [['Laupäeval sajab lumi.', 'Laupäeval sajab lund.'], ['Talu on odavam nagu Pärnu.', 'Talu on odavam kui Pärnu.'], ['Pane sall pähe!', 'Pane sall kaela!'], ['Talves on päevad lühikesed.', 'Talvel on päevad lühikesed.'], ['Lõunal on kuus kraad sooja.', 'Lõunal on kuus kraadi sooja.'], ['Ära unusta jope kaasa võtta!', 'Ära unusta jopet kaasa võtta!']]),
      B.gaps('055_d_gaps', 'Kordame vorme.', 'Kordamine: pane sulgudes olev sõna lausesse õiges vormis.', ['Täna hommikul [puhub] kerge tuul. (puhuma)', 'Kõrvemaal on [külmem] kui Tallinnas. (külm)', 'Öösel on täna kümme [kraadi] külma. (kraad)', '[Võta] oma müts kaasa! (võtma)', 'Ära unusta oma [kindaid] koju! (kindad)', '[Sügisel] on puudel kollased lehed. (sügis)']),
      B.translation('055_d_tr', 'Vene keelest eesti keelde.', 'Kordamine: tõlgi iga lause eesti keelde ja kirjuta see vihikusse.', ['Вчера шёл снег и дул ветер.', 'Сегодня теплее, чем вчера.', 'Ночью температура падает.', 'Надень шапку, потому что холодно!', 'Моё любимое время года — лето.', 'Эта куртка лучше, чем та.']),
      B.wordorder('055_d_order', 'Pane lause kokku.', 'Kordamine: pane retke loo sõnad lauseks õiges järjekorras.', ['Lõunaks tuli Kõrvemaal päike välja.', 'Tom kukkus metsas viis korda.', 'Lucía läks Anna ja Sofiaga rabasse.', 'Pärast suppi läksid kõik sauna.', 'Õhtul oli taevas väga selge.', 'Bussis oli Anna Dmitriga nõus.']),
      B.speaking('055_d_say', 'Soojendus: ilm ja mina.', 'Soojendus: vasta õpetaja küsimustele terve lausega.', ['Mis ilm täna on?', 'Kus on talvel külmem: Eestis või sinu kodumaal?', 'Mis on sinu lemmikaastaaeg ja miks?', 'Mida sa talvel selga paned?'], [60, 120]),
      B.writing('055_d_write', 'Soojendus: kirjutamine.', 'Kirjuta 6–7 lauset: võrdle suve ja talve Eestis ning ütle, kumb on sulle parem.', [6, 7], ['soojem', 'kui', 'parem', 'sest'], 2),
    ],
    practice: [
      PART('055_p_rpart', 'R', { minutes: 40, points: 31, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 31 punkti. Kontrolli eesmärk on vähemalt 25 punkti (80 %).' }),
      tag(B.choice('055_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Sõber läheb tormi ajal mere äärde.', 'Ole ettevaatlik!', 'Head isu!', 'Palju õnne!'], ['Kolleeg küsib, mis ilm täna on.', 'Väljas sajab vihma.', 'Mul on täna kiire.', 'Ma tulen kell kolm.'],
        ['Müüja küsib, kumb müts teile meeldib.', 'Punane on ilusam.', 'Jah, palun, kaks.', 'Ei, see on odav.'], ['Sõber ulatab teile vihmavarju.', 'Suur aitäh!', 'Pole tänu väärt!', 'Terviseks!'],
        ['Tahate teada, kas homme sajab.', 'Mis ilm homme tuleb?', 'Mis kell homme on?', 'Kes homme tuleb?'], ['Sõber sõidab nädalaks soojale maale.', 'Head reisi!', 'Saa ruttu terveks!', 'Head uut aastat!'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('055_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Millise teksti kohta lause käib? Kirjutage A, B või C.', [
        ['Talvemüük Talvekes', 'Spordipoes Talveke on suur talvemüük. Kõik joped ja saapad on neljakümne protsendi võrra odavamad. Müük kestab pühapäevani. Pood on avatud iga päev kella kümnest kaheksani. Müüjad aitavad teil õiget suurust valida. Kui ostate üle saja euro eest, saate tasuta mütsi.'],
        ['Suusarada Nõmmel', 'Sel laupäeval on Nõmme suusarada lahti kella üheksast viieni. Lund on palju ja rada on hea. Suuski saab laenutada, üks päev maksab kümme eurot. Lapsed alla kümne aasta sõidavad tasuta. Tule koos perega! Kohvikus saab sooja teed ja suppi.'],
        ['Hoiatus: tugev torm', 'Täna õhtul tuleb Lääne-Eestisse tugev torm. Tuul puhub kuni kakskümmend viis meetrit sekundis. Palun ärge minge mere äärde ega metsa. Kõik praamid jäävad täna seisma. Pange aknad kinni ja võtke õuest asjad tuppa. Homme hommikul on ilm jälle parem.'],
      ], [
        ['Siin saab sõita suuskadega.', 'B'],
        ['Täna ei saa praamiga saartele sõita.', 'C'],
        ['See teade räägib odavamatest riietest.', 'A'],
        ['Väikesed lapsed ei pea siin maksma.', 'B'],
        ['Selles tekstis soovitatakse kodus olla.', 'C'],
        ['Suure ostu eest saab siit kingituse.', 'A'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('055_p_r3', 'Lugemine 3. Sildid ja hoiatused.', 'Lugege silte ja teateid. Milline tekst sobib olukorraga? Kirjutage täht.', [
        ['A. Trepp', 'Ettevaatust, libe! Hoidke käsipuust kinni.'],
        ['B. Riidepood', 'Talvejoped alla poole hinna. Ainult selle nädala lõpuni.'],
        ['C. Rand', 'Jää on õhuke. Jää peale minek on keelatud.'],
        ['D. Teater', 'Riidehoid on tasuta. Palun jätke jope ja kott siia.'],
        ['E. Park', 'Tormi ajal on park suletud. Puud võivad kukkuda.'],
        ['F. Kindapakk', 'Pesta külmas vees. Mitte panna soojale radiaatorile.'],
      ], [
        ['Sa tahad jopet odavalt osta.', 'B'],
        ['Sa jõudsid õhtul teatrisse ja sul on suur kott.', 'D'],
        ['Tugev tuul puhub ja sa tahad minna koeraga jalutama.', 'E'],
        ['Kindad on märjad ja sa tahad neid kuivatada.', 'F'],
        ['Talvel on väljas jäine ja sa lähed alla.', 'A'],
        ['Lapsed tahavad külmunud merel mängida.', 'C'],
      ]), { harno: 'R3' }),
      B.reading('055_p_r4text', 'Lugemine 4. Tekst.', 'Lugege teksti lumememmest. Küsimused on järgmises ülesandes.', 'Lumememm Mustamäel',
        'Mustamäel elab Malle Pärn, kes on kuuskümmend kuus aastat vana. Igal talvel teeb ta oma maja ette suure lumememme. Ta on seda teinud kolmkümmend aastat. Alguses tegi ta seda oma lastega, nüüd aitavad teda naabrid.\n\nSel aastal tuli lumi hilja, alles veebruaris. Malle ootas ja vaatas iga päev ilmateadet. Kui lund lõpuks sadas, kutsus ta kõik maja elanikud õue. Tööd tegid ka Sofia ja Grete.\n\nLumememm oli kaks meetrit kõrge. Tal olid peas Malle vana müts ja kaelas punane sall. Lapsed tulid kaugelt seda vaatama. Kaks nädalat seisis ta maja ees.\n\nMärtsi algul läks ilm soojaks ja lumi hakkas sulama. Malle võttis mütsi ja salli tuppa. Ta ei ole kurb. „Järgmisel talvel teeme suurema,” ütleb ta. Sofia lubas, et ta tuleb siis jälle aitama.',
        []),
      tag(B.choice('055_p_r4', 'Lugemine 4. Küsimused.', 'Lugege teksti uuesti. Valige õige vastus (A, B või C).', [
        ['Kui kaua on Malle lumememme teinud?', 'kolmkümmend aastat', 'kuuskümmend kuus aastat', 'kaks nädalat'],
        ['Millal tuli sel aastal lumi?', 'veebruaris', 'jaanuaris', 'detsembris'],
        ['Kes Mallet nüüd aitavad?', 'naabrid', 'tema lapsed', 'tema õpilased'],
        ['Mis oli lumememmel kaelas?', 'punane sall', 'vana müts', 'must jope'],
        ['Miks lumememm kadus?', 'Ilm läks soojaks.', 'Lapsed lõhkusid selle.', 'Malle ei tahtnud seda enam.'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('055_p_r5', 'Lugemine 5. Kiri.', 'Lugege Sofia kirja. Valige igasse lünka sobiv sõna (A, B või C).', 'Tere, Kati!', [
        'Tere, Kati! Aitäh kirja eest. Sinu juures on kindlasti {*soojem|soe|sooja} kui meil. Tallinnas sajab täna jälle {*vihma|vihm|vihmane} ja puhub külm tuul.',
        '',
        'Eelmisel laupäeval olime Viktori talus. Hommikul oli halb ilm, aga lõunal {*paistis|paistab|paistma} päike. Lucía tuli sauna ja talle meeldis väga. Dmitri ütles, et talu oli {*parem|hea|hästi} kui Pärnu.',
        '',
        'Nüüd hakkab kevad. Lumi {*sulab|sulama|sula} ja päevad on pikemad. Malle viib juba talveriided keldrisse.',
        '',
        'Millal sa tuled? Kui tuled aprillis, {*võta|võtad|võtma} kaasa soe jope ja vihmavari. Ära unusta {*kindaid|kindad|kinnas}, sest õhtud on veel jahedad. Suvel on muidugi kõik {*lihtsam|lihtne|lihtsalt}.',
        '',
        'Ma ootan sind väga! Kallistan, Sofia',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('055_p_how', 'Mis aitas lugemisel?', 'Märgi pärast lugemisosa: mis sind aitas?', ['Ma lugesin kõigepealt küsimusi.', 'Ma ei jäänud võõra sõna juurde pidama.', 'Ma kontrollisin vastuseid lõpus.']),
      PART('055_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja sõnumi eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('055_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi sõbrale vähemalt 25 sõna: kes, mis koht, millal, kontakt.', 'teade', {
        situation: 'Visiitkaart: Riidepood Soe Jope · müüja Merle Kask · Akadeemia tee 12, Tallinn · E–L 10–19 · tel 5544 3322.',
        points: ['Kes on Merle Kask ja kus ta töötab?', 'Kus pood asub?', 'Millal see on lahti?', 'Kuidas saab poega ühendust võtta?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.planning('055_p_draft', 'Mustand.', 'Enne teist teksti: kirjutage märksõnad nelja küsimuse kohta.', ['Kuhu sa sõbra kutsud?', 'Mis ilm seal on?', 'Mida ta kaasa võtab?', 'Millal te kohtute?'], 2),
      tag(B.examWriting('055_p_w2', 'Kirjutamine 2. Kutse.', 'Kirjutage sõbrale vähemalt 30 sõna ja kutsuge ta laupäeval suusatama.', 'kutse', {
        situation: 'Laupäeval on metsas palju lund. Teie sõber ei ole kunagi suusatanud.',
        points: ['Kuhu ja mis kell te lähete?', 'Mis ilm laupäeval on?', 'Mida ta peab selga panema ja kaasa võtma?', 'Millal ta peab vastama?'],
        words: [30, 50], opening: 'Tere!', closing: '',
      }), { harno: 'W2a' }),
    ],
    transfer: [
      B.text('055_t_situation', 'Kontroll: kuulamine ja rääkimine', 'See leht on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner. Eesmärk on igas osas vähemalt 80%.'),
      PART('055_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('055_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Tere hommikust, Tallinn! Täna on pilvine ja kolm kraadi sooja. Õhtul hakkab sadama lund.',
        'Teadustaja: Head reisijad! Buss Tartusse väljub täna libeda tee pärast pool tundi hiljem, kell kümme kolmkümmend.',
        'Teadustaja: Tähelepanu! Täna on ujula kinni, sest maja on külm. Homme avame jälle kell seitse.',
        'Teadustaja: Kaubahallis on täna kõik sallid viie euroga. Tulge kolmandale korrusele, kaup lõpeb kiiresti.',
        'Teadustaja: Lastevanemad, täna õhtul on tugev tuul. Palun tulge lastele lasteaeda järele kella neljaks.',
        'Teadustaja: Homme on Pärnus päikeseline ilm. Päeval on kaksteist kraadi sooja, öösel kaks kraadi.',
        'Teadustaja: Lumetöö! Täna öösel ei tohi Sõpruse puiesteel autot parkida, sest teed puhastatakse lumest.',
      ], [
        ['Mis ilm on täna õhtul?', 'sajab lund', 'paistab päike', 'sajab vihma'],
        ['Mis kell väljub buss?', 'kell 10.30', 'kell 10.00', 'kell 11.30'],
        ['Millal saab jälle ujuma minna?', 'homme kell seitse', 'täna kell seitse', 'homme õhtul'],
        ['Mis maksab viis eurot?', 'sall', 'müts', 'kindad'],
        ['Mis kellaks peab lapsele järele tulema?', 'kella neljaks', 'kella viieks', 'kella kaheks'],
        ['Kui soe on homme päeval Pärnus?', '12 kraadi', '2 kraadi', '20 kraadi'],
        ['Mida ei tohi öösel teha?', 'autot parkida', 'jalutada', 'lund sadada'],
      ]), { task: 'L10', harno: 'L1' }),
      tag(B.examListen('055_t_l2', 'Kuulamine 2. Raadiosaade.', 'Kuulake saadet kaks korda. Märkige iga lause juurde, kas see on õige või vale.', 'truefalse', [
        'Ülle: Tere, kuulajad! Stuudios on Ragnar Vaher. Ragnar, kevad ju tuleb, aga täna hommikul oli jälle lumi maas. Miks?',
        'Ragnar: Tere! Märts on Eestis alati selline. Päeval on päike juba soe, aga öösel on veel külm.',
        'Ülle: Paljud inimesed panevad juba kerged jakid selga.',
        'Ragnar: Seda ma ei soovita. Hommikul on null kraadi, aga päeval viisteist. Pane mitu õhukest riiet, nii on kõige parem.',
        'Ülle: Kas sellist ilma oli ka varem?',
        'Ragnar: Oli küll. Minu vanaema rääkis, et aprillis sadas kord nii palju lund, et rongid jäid seisma.',
        'Ülle: Millal siis kevad päriselt tuleb?',
        'Ragnar: Mai alguses. Enne seda ärge viige talveriideid keldrisse!',
        'Ülle: Aitäh, Ragnar!',
      ], [
        ['Täna hommikul oli maas lumi.', true],
        ['Märtsis on Eestis öösel juba väga soe.', false],
        ['Ragnar soovitab juba kerge jakiga käia.', false],
        ['Mitu õhukest riiet on Ragnari arvates hea mõte.', true],
        ['Ragnari vanaema rääkis lumest aprillis.', true],
        ['Ragnari arvates tuleb kevad päriselt märtsi lõpus.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('055_t_l3', 'Kuulamine 3. Ilmateade.', 'Kuulake ilmateadet kaks korda. Kirjutage lünka üks või kaks sõna.', [
        'Ragnar: Tere õhtust! Nüüd on käes ilmateade homseks.',
        'Ragnar: Homme hommikul on Ida-Eestis paks udu. Autojuhid, sõitke aeglaselt!',
        'Ragnar: Päeval on pilvine ja temperatuur tõuseb kuni kuue kraadini.',
        'Ragnar: Õhtul hakkab sadama vihma. Põhjast puhub tugev tuul.',
        'Ragnar: Öösel langeb temperatuur kuni miinus kolme kraadini ja teed on libedad.',
        'Ragnar: Järgmine ilmateade on kell seitse hommikul.',
      ], ['Hommikul on Ida-Eestis [udu|paks udu].', 'Päeval on [pilvine].', 'Päeval on kuni [kuus|6] kraadi sooja.', 'Õhtul sajab [vihma].', 'Tuul tuleb [põhjast].', 'Öösel on teed [libedad].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('055_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Sofia ja Anna räägivad retkest. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Anna: Tere, Sofia! Kas sul on pärast laupäeva kõik hästi? Mina olen ikka väsinud.',
        'Sofia: Tere! Mul on hästi, ainult jalad valutavad veel natuke. Aga mis Tomil viga on? Ta ei tulnud täna tundi.',
        'Anna: Tomil valutab selg, sest ta kukkus viis korda. Ta on kodus ja loeb raamatut.',
        'Sofia: Vaene Tom! Ja mis Dmitri teeb? Ta rääkis, et tahab ka suuski osta.',
        'Anna: Jah, ta käis eile Talvekes ja ostis endale suusad. Ta oli väga rõõmus.',
        'Sofia: Ja Lucía? Ta saatis mulle sada pilti rabast.',
        'Anna: Lucía saatis need pildid ka oma emale Valenciasse. Ema ei uskunud, et see on päris lumi.',
        'Sofia: Mu onu Viktor helistas ka. Ta hoiab Lucía kindaid alles, need jäid sauna.',
        'Anna: Aga Maret? Kas ta on rahul?',
        'Sofia: Maret kirjutab retkest keelekooli lehte. Ene paneb sinna ka pildid.',
        'Anna: Mina tahan nüüd Pärnusse. Kas suvel läheme?',
        'Sofia: Muidugi. Ma helistan juba homme ja küsin hindu.',
      ], [
        ['Tom', 'on selja pärast kodus.'], ['Dmitri', 'ostis endale suusad.'], ['Lucía', 'saatis emale pildid.'],
        ['Viktor', 'hoiab kindaid alles.'], ['Maret', 'kirjutab keelekooli lehte.'], ['Sofia', 'küsib homme hindu.'],
      ]), { harno: 'L4' }),
      PART('055_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('055_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, mis ilm täna teie linnas on.', ['Mis teie nimi on ja kust te pärit olete?', 'Kus te elate ja mida te teete?', 'Mis ilm teie kodumaal praegu on?', 'Kas Eesti ilm meeldib teile?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(tag(B.speaking('055_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti umbes üks minut. Siis vastake õpetaja küsimustele ilma ja aastaaegade kohta.', ['Kes on pildil ja kus nad on?', 'Mida Jaan teeb?', 'Mida Sofia valib ja miks?', 'Kuidas te teada saate, mis ilm tuleb?', 'Mida te teete vihmase ilmaga?', 'Mis aastaaeg on teile kõige parem ja miks?'], [60, 120], ['Pildil on …', 'Sofia valib …']), { task: 'S06', harno: 'S1' }),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('055_t_s2', 'Rääkimine 2. Reis ja ilm.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Sa sõidad nädalavahetuseks sõbra juurde Tartusse. Küsi: Mis ilm seal on? Kas seal on külmem kui Tallinnas? Mida kaasa võtta? Mida seal teha saab?', 'Sa elad Tartus. Tartus sajab lund, on viis kraadi külma. Vasta sõbra küsimustele, anna vähemalt kaks nõuannet ja paku üks plaan.', ['Mis ilm seal on?', 'Kas seal on külmem?', 'Mida ma kaasa võtan?'], ['Siin sajab …', 'Võta … kaasa, sest …', 'Lähme …']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('055_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Kutses on vastus neljale küsimusele (vähemalt 30 sõna).', 'Keskvõrre, käskiv vorm ja ilmasõnad on õiged.', 'Pildi kirjeldus on umbes minut, küsimustele on vastus.', 'Rollimängus antakse nõu ja põhjendatakse.']),
      B.selfcheck('055_t_self', ['Ma saan ilmateatest ja raadiost aru.', 'Ma kirjutan kutse ja teksti visiitkaardi järgi.', 'Ma võrdlen kahte kohta ja annan nõu.', 'Ma kirjeldan pilti ja vastan küsimustele.'], 'Moodul 11 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P051 = {
  goal: 'õppija saab raadio ilmateatest aru (sajab vihma, puhub tuul, paistab päike, kaks kraadi sooja), ütleb, mis ilm on ja mis aastaajal mis ilm on, ning küsib kaaslaselt varjatud info järgi nelja linna ilma.',
  core: 'Mäletad? suuliselt, ilma vaatamata: mis üritust sa soovitad ja kui kaua see kestab (tund 49), mis sul valutab, kui oled haige (tund 41), mida sa eile tegid (3) → KÜLM ÜLESANNE „Proovi kohe: mis ilm on ja mida selga panna?” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → raadio ilmateade 2× (8) → Märka (4) → lüngad (5) → hääldusnurk: tuul / tuli (5) → eksaminurk W1: visiitkaart (7) → paaris: mis ilm sinu linnas on? (4) → nelja linna ilm VARJATUD INFOGA (10) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → ilmateade → Märka → lüngad → nelja linna ilm → väljumine; eksaminurk ja hääldusnurk koju (Harjuta).',
  alt: 'kaartide asemel päris ilm: paar avab telefonis Riigi Ilmateenistuse lehe (https://www.ilmateenistus.ee), A vaatab kahte linna, B kahte teist; nad küsivad teineteiselt ja valivad laupäevaks koha.',
  extra: 'õppija räägib, mis ilm on tema kodumaal praegu ja mis Eestis — kolm lauset: seal paistab …, siin sajab …, mulle meeldib ….',
  errors: ['„vihm sajab” / „läheb vihm” → sajab vihma (vene „идёт дождь”)', '„kaks kraad soe” → kaks kraadi sooja (osastav)', '„päikene ilm” → päikeseline ilm (-line)', '„talvis” → talvel (millal? -l)'],
};
const P052 = {
  goal: 'õppija loeb kahe koha võrdlust, ütleb keskvõrdega ja sõnaga kui, kus on soojem, odavam või parem (Pärnus on soojem kui Otepääl), ja lepib kaaslasega kokku, kuhu rühm sõidab.',
  core: 'Mäletad? suuliselt: mis ilm täna on (tund 51), mida sa poes ütled, kui kampsun on liiga väike — suuremat (tund 33, keskvõrde sild), sinu lemmikaastaaeg (3) → sõnad (4) → puhkuseportaal: ennusta ja loe (8) → 1. katse: kumb on parem? (3) → Märka (4) → lüngad (5) → hääldusnurk: küsimus või vastus (5) → eksaminurk S2: üks küsib, teine vastab (7) → viisakad vastused reisil (5) → 2. katse: kuhu klass sõidab? (9) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'portaal → Märka → lüngad → kuhu klass sõidab → väljumine; eksaminurk, viisakad vastused ja hääldusnurk koju (Harjuta).',
  alt: 'Otepää ja Pärnu asemel õppijate päris kohad: iga paar võrdleb kahte kohta, kus nad on käinud (linn, rand, mets), ja rühm valib ühe ühiseks väljasõiduks.',
  extra: 'õppija võrdleb oma kodulinna ja Tallinna kolme lausega: kus on talvel külmem, kus on elu odavam, kumb linn talle rohkem meeldib ja miks.',
  errors: ['„rohkem soe” → soojem', '„Pärnu on soojem nagu Otepää” → kui', '„Pärnus on soojem kui Otepää” → kui Otepääl (sama vorm mõlemal pool)', '„heam” → parem; „kallisem” → kallim'],
};
const P053 = {
  goal: 'õppija loeb uudist lumetormist (eksaminurk R4), ütleb ilma minevikus (sadas, puhus, paistis, hakkas sadama, temperatuur langes) ja kirjutab loo ühest halva ilmaga päevast, mille kaaslane loeb ja millele ta vastab küsimusega.',
  core: 'Mäletad? suuliselt: kumb koht on parem ja miks (tund 52), millal su haigus algas ja mis sul oli (tund 43, minevik), mida sa eile õhtul tegid (3) → sõnad (4) → uudis: lugemine + 8 küsimust (9) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (4) → etteütlus (5) → paaris: mis ilm eile oli? (4) → minu ilmalugu (10) → kaaslase küsimus + mis meeldis (4) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'uudis → Märka → lüngad → minu ilmalugu → kaaslase küsimus → väljumine; etteütlus, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'oma loo asemel pildilugu: õppija kirjutab kolme pildi järgi (hommik, lõuna, õhtu), mis ilm oli ja mis juhtus; kaaslane küsib ühe küsimuse.',
  extra: 'õppija jutustab suuliselt kõige külmemast või kõige palavamast päevast oma elus, 30 sekundit, minevikus.',
  errors: ['„eile sajab” → eile sadas', '„hakkas sadas” → hakkas sadama (hakkama + ma-vorm)', '„temperatuur kukkus” → temperatuur langes', '„miinus viis kraadi sooja” → miinus viis kraadi = viis kraadi külma'],
};
const P054 = {
  goal: 'õppija saab matkajuhi häälsõnumist aru, mida selga panna ja kaasa võtta, ütleb käsuga (pane jope selga, võta vihmavari kaasa, ära unusta mütsi) ja kus riided on (müts peas, kindad käes), ning seletab ilma valmis lauseteta naabrile lasteaia teadet.',
  core: 'Mäletad? suuliselt: mis ilm eile oli (tund 53), kaks käsku registris: täida …, võta … (tund 38, käskiva sild), mis kell sa kodust läksid (3) → sõnad (4) → matkajuhi häälsõnum 2× (7) → Märka (4) → proovi: mida selga panna? (3) → lüngad (5) → hääldusnurk: ä, õ, ö (4) → eksaminurk S1: pilt ja küsimused (7) → paaris: mida kaasa võtta? (4) → naaber küsib (5) → seleta naabrile kirjas (8) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'häälsõnum → Märka → lüngad → naaber küsib → seleta naabrile → väljumine; eksaminurk, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'lasteaia teate asemel päris teade: õppija toob oma lapse kooli, lasteaia või töökoha eestikeelse teate (ilma nimedeta) ja seletab seda kaaslasele lihtsalt.',
  extra: 'õppija paneb kokku „Talve meelespea uuele õpilasele”: viis nõu, mida Eesti talvel selga panna ja kaasa võtta (moodul 11 kordub).',
  errors: ['„pane jope peale” → pane jope selga', '„pane müts peas” → pane müts pähe (kuhu?); müts on peas (kus?)', '„võta vihmavari endaga” → võta vihmavari kaasa', '„ära unusta kindad” → ära unusta kindaid'],
};
const P055 = {
  goal: 'kontroll 11: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 10; rääkimise 1. osa on tunni 51 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib ideekaardi järgi, teine vastab; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 51 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse silt ühe sõna järgi, mitte mõtte järgi (jää ↔ libe trepp)', 'kirjutamisel puudub üks neljast punktist (mida kaasa võtta)', 'rääkimisel „vihm sajab” → sajab vihma, „pane müts peas” → pähe'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 051 listening: the weather (four cities, hidden information)
  'a2-051': retire(OLD['a2-051'], {
    title: 'Täna sajab vihma',
    canDo: 'Ma saan ilmateatest aru, ütlen, mis ilm on ja mis aastaajal mis ilm on, ning küsin kaaslaselt teiste linnade ilma.',
    teacherPage: P051,
    discover: [
      teach(tag(B.speaking('051_d_cold', 'Proovi kohe: mis ilm on?', 'Kolleeg välismaalt küsib ilma kohta. Vasta ilma abita.', [
        'Mis ilm täna on? Kui soe või külm on?',
        'Mis ilm on Eestis talvel ja suvel?',
        'Mida sa sellise ilmaga selga paned?',
      ], [45, 60]), { task: 'S01', level: 3 }),
      `${planNote(P051)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on uus kolleeg välismaalt, õpilane räägib ilma abita ilmast ja riietest. Õpetaja küsib ainult „Ja talvel?” ega aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb ilma õiges vormis (sajab vihma, puhub tuul, paistab päike), kas ta ütleb temperatuuri (kaks kraadi sooja, viis kraadi külma), kas ta ütleb ühe lause riietest (ma panen jope selga, võtan vihmavarju kaasa). Kontrolli 11 rääkimise 1. osa on selle paralleel (uus naaber küsib; samad kriteeriumid) — võrdle.`),
      tag(v6(B.vocab('051_d_vocab', 'Tunni sõnad.', ['ilm — погода', 'ilmateade — прогноз погоды', 'vihm — дождь', 'lumi — снег', 'tuul — ветер', 'päike — солнце', 'sadama — идти (о дожде)', 'puhuma — дуть', 'paistma — светить', 'pilvine — облачный', 'aastaaeg — время года', 'kevad — весна', 'sügis — осень']),
        { review: ['kraad', 'haige', 'trenn'] }), { topic: ['ilm', 'ilma', 'ilmateade', 'ilmateadet', 'vihm', 'vihma', 'vihmane', 'vihmavari', 'vihmavarju', 'lumi', 'lund', 'tuul', 'tuult', 'tuuline', 'päike', 'päikest', 'päikeseline', 'sajab', 'sadama', 'puhub', 'puhuma', 'paistab', 'paistma', 'pilv', 'pilvine', 'aastaaeg', 'aastaajal', 'kraad', 'kraadi', 'sooja', 'külma', 'pärastlõunal', 'kevadel', 'suvel', 'sügisel', 'talvel', 'jahe', 'saalis', 'nädalavahetusel', 'suusaõpetaja', 'suusakool', 'suusakooli', 'matkaklubi', 'matkajuht', 'visiitkaart', 'visiitkaardi', 'ilmatabel', 'Ilmateenistus', 'Ilmateenistuse', 'ilmateenistus'] }),
      twice(teach(tag(B.listening('051_d_weather', 'Raadio: ilmateade.', 'Kuula ilmateadet kaks korda. Kirjuta lünka üks sõna.', [
        'Juhataja: Tere hommikust! Kell on kaheksa ja nüüd ilmateade. Tere, Kaarel!',
        'Kaarel: Tere! Täna on Tallinnas pilvine ilm. Hommikul sajab vihma ja puhub tugev tuul. Õues on ainult kaks kraadi sooja.',
        'Juhataja: Kas päike ka paistab?',
        'Kaarel: Jah, pärastlõunal paistab natuke päike. Siis on viis kraadi sooja. Aga õhtul sajab jälle, nüüd juba lund.',
        'Juhataja: Ja Tartus?',
        'Kaarel: Tartus on päikeseline ilm, aga külm. Seal on null kraadi ja tuult ei ole.',
        'Juhataja: Mida sa kuulajatele soovitad?',
        'Kaarel: Võtke vihmavari kaasa ja pange soe jope selga. Märtsis on lihtne haigeks jääda. Ja lapsevanemad: täna on jalgpalli trenn saalis, mitte õues.',
        'Juhataja: Ja nädalavahetusel?',
        'Kaarel: Laupäeval paistab päike ja on kuus kraadi sooja. See on hea päev, et metsas või mere ääres jalutada. Pühapäeval on jälle vihmane ja pilvine.',
        'Juhataja: Aitäh, Kaarel!',
      ], ['Täna hommikul sajab Tallinnas [vihma].', 'Hommikul on õues [kaks|2] kraadi sooja.', 'Pärastlõunal [paistab] natuke päike.', 'Õhtul sajab [lund].', 'Tartus on ilm [päikeseline].', 'Tartus on [null|0] kraadi.', 'Täna on jalgpalli trenn [saalis].', 'Pühapäeval on ilm [vihmane].'], 'g_listen'), { task: 'L04', level: 3 }),
      'Tunni sisend (≈ 75 s), kaks korda. Kuulamisstrateegia (üks lause enne): „Ennusta: mis sõnad on ilmateates? Kirjuta tahvlile kolm sõna. Kuula, kas need tulevad.” Esimesel korral kirjutab õpilane ainult kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kõik „sajab …, puhub …, paistab …” ja „… kraadi sooja” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: kraad (tund 42), haige (tund 41), trenn (tund 46).')),
      B.notice('051_d_notice', 'Märka: sajab vihma', [
        'Mis ilm on? **Sajab** vihma. Sajab lund. **Puhub** tuul. **Paistab** päike.',
        'Omadussõna: päike → **päikeseline**, pilv → **pilvine**, vihm → **vihmane**, tuul → **tuuline**',
        'Kui soe? kaks kraadi **sooja** · viis kraadi **külma** · null kraadi',
        'Millal? **kevadel**, **suvel**, **sügisel**, **talvel**',
        'Vene keeles „идёт дождь” — eesti keeles sajab vihma (mitte „vihm läheb”).',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('051_p_gaps', 'Mis ilm täna on?', 'Vaata olukorda. Kirjuta ilmasõna õiges vormis.', [
        'Sa vaatad aknast välja. Väljas [sajab] vihma. (sadama)',
        'Sa oled mere ääres. Seal [puhub] tugev tuul. (puhuma)',
        'Taevas on sinine. Sulle [paistab] päike näkku. (paistma)',
        'Sa paned päikeseprillid ette. Täna on [päikeseline] ilm. (päike)',
        'Sa ei näe päikest. Taevas on [pilvine]. (pilv)',
        'Sa võtad vihmavarju. Täna on [vihmane] päev. (vihm)',
        'Su müts lendab ära. Rannas on väga [tuuline]. (tuul)',
        'Sa ujud meres. Vesi on kakskümmend kraadi [sooja]. (soe)',
        'Sa suusatad metsas. [Talvel] on Eestis lumi. (talv)',
        'Sinu kord: Täna [sajab|puhub|paistab] … Õues on … kraadi. (sinu linna ilm)',
      ], '', 'half'), { task: 'G08' })),
      teach(tag(v6(B.choice('051_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula paari sõna. Vali kuuldud sõna ja korda.', [
        ['Sõna 1', 'tuul', 'tuli'],
        ['Sõna 2', 'saada', 'sada'],
        ['Sõna 3', 'linna', 'lina'],
        ['Sõna 4', 'kooli', 'koli'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13' }),
      'Hääldusnurk, 5 min, neli minimaalpaari. Ütle igast reast võtmes oleva sõna (tuul, saada, linna, kooli); õpilane valib. Selgita: tuul (ветер) on pikk uu, tuli (огонь) lühike; sadama → sajab, aga saada (получить) on pikk aa. Siis varjutamine: loe „Täna sajab vihma ja puhub tugev tuul.”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(tag(B.examWriting('051_p_card', 'Eksaminurk: visiitkaart.', 'Sõber otsib suusaõpetajat. Kirjuta kaardi järgi 25–40 sõna.', 'teade', {
        situation: 'Visiitkaart: Kaarel Tamm · suusaõpetaja · Suusakool Lumi · Pirita tee 12, Tallinn · L–P kell 10–16 · tel 5512 3344.',
        points: ['Kes on Kaarel Tamm?', 'Kus suusakool on?', 'Millal suusakool on lahti?', 'Kuidas saab temaga ühendust võtta?'],
        words: [25, 40], opening: 'Tere!',
      }), { task: 'W03', harno: 'W1', level: 3 }),
      'Eksaminurk nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli küsimust (kes, kus, millal, kontakt), eksamil vähemalt 25 sõna. 7 min, ilma abita. Olukord: sõber tahab talvel suusatama õppida ja küsib nõu. Kontrolli: neli punkti, terved laused, kella kümnest neljani (-st … -ni, moodul 10).'),
      teach(tag(B.rolecards('051_p_pair', 'Paaris: mis ilm sinu linnas on?', 'A küsib ilma kohta, B vastab. Siis vahetage rollid.',
        'Küsi B-lt: Mis ilm täna sinu linnas on? Mis ilm oli eile? Mis aastaaeg sulle meeldib?',
        'Vasta: Täna sajab / puhub / paistab … On … kraadi sooja / külma. Sinu kord: ütle üks lause oma kodumaa talvest.',
        [], []), { task: 'S09', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab). Paranda ainult kahte vormi: sajab vihma (mitte „vihm sajab”) ja kaks kraadi sooja (osastav). Teisel korral räägitakse kiiremini. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('051_t_gap', 'Laupäeva ilm: neli linna.', 'Küsi partnerilt ilma. Kirjuta tabelisse. Valige linn.',
        'Sina tead kahte linna. Tallinn: sajab vihma, puhub tugev tuul, kolm kraadi sooja. Tartu: päikeseline, tuult ei ole, kaks kraadi külma. Küsi B-lt Pärnu ja Narva ilma.',
        'Sina tead kahte linna. Pärnu: pilvine, aga ei saja, neli kraadi sooja. Narva: sajab lund, viis kraadi külma. Küsi A-lt Tallinna ja Tartu ilma.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Mis ilm on laupäeval …-s?', 'Seal sajab … ja on … kraadi …', 'Me valime …, sest seal …'],
        stretch: 'Ütle ka, mida selles linnas selga panna.',
      }), { task: 'S05', main: true, level: 4 }),
      'Infolünk varjatud infoga, 10 min. A ja B ei näita kaarti. Nad küsivad täislausega (Mis ilm on laupäeval Pärnus? Kui soe seal on?), kirjutavad tabelisse ja valivad linna, kus laupäeval looduses jalutada. VARJATUD INFO (ütle alles siis, kui paar on linna valinud; kaartidel seda ei ole): Pärnus hakkab pärastlõunal tugevalt sadama ja Narvas on teed libedad — paar valib uuesti. Hea lahendus: Tartu (päike, tuult ei ole; külm, aga kuiv). Üks-ühele: õpetaja on B. Paranda ainult sajab + osastav (sajab vihma, lund) ja kraadi sooja / külma. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: riided.'),
      tag(B.table('051_t_table', 'Ilmatabel.', 'Kirjuta ilm lühidalt.', 'Linn, Ilm, Kraadi, Tuul', [
        'Tallinn |  |  | ',
        'Tartu |  |  | ',
        'Pärnu |  |  | ',
        'Narva |  |  | ',
      ]), { task: 'W07', level: 3 }),
      homeTask(teach(v6(tag(B.examWriting('051_t_home', 'Kodus: minu eesti keele võrgustik.', 'Ava päris ilmateade. Kirjuta 25–40 sõna. Harjuta → moodul 11.', 'teade', {
        situation: 'Ava päris eestikeelne ilmateade, nt Riigi Ilmateenistus (https://www.ilmateenistus.ee) või raadio ilmateade. Kirjuta meediapäevikusse.',
        points: ['mis lehte või saadet sa vaatasid', 'mis ilm on homme sinu linnas', 'üks uus sõna sealt', 'mida sa homme selga paned'],
        words: [25, 40],
      }), { task: 'W12' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise päris eestikeelse ilmateate (lehte sisse ei kopeerita) ja kirjutab neli punkti. Järgmise tunni „Mäletad?” küsib homset ilma. Harjuta → moodul 11: sajab vihma / lund, puhub, paistab, -line / -ne, kraadi sooja / külma, kevadel … talvel (10 min).')),
      half(exitCheck(tag(B.speaking('051_t_exit', 'Väljumine: homne ilm.', 'Ütle 30 sekundiga: mis ilm on homme sinu linnas?', [
        'Mis ilm on hommikul ja õhtul? Kui soe on?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('051_t_self', ['Saan ilmateatest aru: ilm ja kraadid.', 'Ütlen: sajab vihma, puhub tuul, paistab päike.', 'Küsin kaaslaselt ilma ja valime linna.'], 'Tund 51 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas küsimused olid arusaadavad. Õpilane kirjutab ühe lause (Täna sajab …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 052 reading: two places (comparative; ranking)
  'a2-052': retire(OLD['a2-052'], {
    title: 'Pärnus on soojem',
    canDo: 'Ma loen kahe koha võrdlust, ütlen, kus on soojem, odavam või parem, ja lepin kaaslasega kokku, kuhu sõita.',
    teacherPage: P052,
    discover: [
      teach(tag(v6(B.vocab('052_d_vocab', 'Tunni sõnad.', ['võrdlema — сравнивать', 'kumb — который (из двух)', 'kui — чем (при сравнении)', 'rand — пляж', 'mets — лес', 'spaa — спа', 'matk — поход', 'puhkus — отпуск', 'lähedal — близко', 'kaugel — далеко']),
        { review: ['pilet', 'lõbus', 'meeldima'] }), { topic: ['võrdlema', 'võrdle', 'võrrelge', 'kumb', 'rand', 'rannas', 'spaa', 'spaas', 'spaaga', 'matk', 'matkata', 'puhkus', 'puhkuseportaal', 'portaal', 'portaali', 'lähedal', 'kaugel', 'soojem', 'külmem', 'odavam', 'kallim', 'parem', 'halvem', 'pikem', 'lühem', 'tuulisem', 'väiksem', 'lõbusam', 'Otepää', 'Otepääl', 'Otepääle', 'Otepääd', 'suusatada', 'suusarada', 'suusaraja', 'hotell', 'ööd', 'öösel', 'nõuanne', 'väljasõit', 'valik', 'Lõuna-Eestis'] }), planNote(P052)),
      teach(tag(B.reading('052_d_text', 'Puhkuseportaal: kaks kohta.', 'Vaata pealkirja ja ennusta. Loe, siis vasta ühe-kolme sõnaga.', 'Märtsis Otepääle või Pärnusse?',
        'Otepää on Lõuna-Eestis, Tallinnast umbes kolm tundi bussiga. Märtsis on seal veel lumi ja öösel on kuni kümme kraadi külma. Päeval saab suusatada ja metsas matkata. Hotell maksab kaks ööd 120 eurot. Suusaraja pilet maksab 15 eurot päevas.\n\nPärnu on mere ääres, Tallinnast kaks tundi bussiga. Märtsis on Pärnus kaks-kolm kraadi sooja, aga rannas puhub tugev tuul. Lund ei ole peaaegu üldse. Linnas on spaa ja palju kohvikuid. Hotell koos spaaga maksab kaks ööd 160 eurot.\n\nPortaali nõuanne: kui sulle meeldib talv ja sport, sõida Otepääle. Kui sa tahad puhata ja ujuda, on Pärnu lõbus valik. Mõlemasse kohta sõidab buss iga päev.',
        [['Kumb koht on Tallinnale lähemal?', 'Pärnu|Pärnu on lähemal'], ['Kus on märtsis veel lumi?', 'Otepääl'], ['Kui palju maksab suusaraja pilet?', '15 eurot|viisteist eurot'], ['Kus puhub tugev tuul?', 'rannas|Pärnus|Pärnu rannas'], ['Kumb hotell on kallim?', 'Pärnu hotell|Pärnus|Pärnu'], ['Mida saab Pärnus teha?', 'ujuda|puhata|ujuda spaas'], ['Kellele sobib Otepää?', 'kellele meeldib talv|talve sõpradele|sportlastele']], 'g_read'), { task: 'R08', level: 3 }),
      'Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi, mis on Otepääl ja mis Pärnus teisiti; pärast lugemist kontrollib. 8 min. Siis joonib õpilane alla kõik numbrid (kolm tundi, kaks tundi, 120 ja 160 eurot, kümme kraadi külma, kaks-kolm kraadi sooja) — Märka-kastis võrdleb ta neid keskvõrdega (lähemal, kallim, soojem). Vanad sõnad: pilet (tund 49), lõbus ja meeldima (tund 47).'),
      half(teach(tag(B.rolecards('052_d_first', 'Proovi: kumb on parem?', 'A küsib, B vastab ja võrdleb. Vahetage.',
        'Küsi: Kuhu sa märtsis sõidad, Otepääle või Pärnusse? Miks? Kumb on odavam?',
        'Vasta ja võrdle kolme asja: ilm, hind, sõidu aeg. Pärnus on … kui Otepääl.',
        [], []), { task: 'S11', level: 3, fluency: true }),
      'Probleemitund, 1. katse enne Märka-kasti (3 min): õpilane võrdleb portaali järgi kolme asja ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks kuuldud vormi (nt „rohkem soe”, „soojem nagu Otepää”); pärast Märka-kasti parandab õpilane need ise (soojem kui Otepääl). 2. katse on põhiülesanne „Kuhu rühm sõidab?”.')),
      B.notice('052_d_notice', 'Märka: soojem kui Tallinnas', [
        'soe → **soojem**, külm → **külmem**, odav → **odavam**, kallis → **kallim**',
        'pikk → **pikem**, lühike → **lühem**, tuuline → **tuulisem**',
        'Erandid: hea → **parem**, halb → **halvem**, väike → **väiksem**',
        'Võrdlus: Pärnus on soojem **kui** Otepääl. **Kumb** on odavam?',
        'Vene keeles „теплее, чем в Таллинне” — eesti keeles soojem kui Tallinnas (sama vorm mõlemal pool).',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('052_p_gaps', 'Kumb on parem?', 'Loe olukorda. Kirjuta sulgudes sõna võrdlevas vormis.', [
        'Sul on külm. Sa otsid kohta, kus on [soojem]. (soe)',
        'Sa vaatad hindu. Buss on [odavam] kui rong. (odav)',
        'Sa sõidad taksoga. Takso on [kallim] kui buss. (kallis)',
        'Sul on vähe aega. Sõit Pärnusse on [lühem]. (lühike)',
        'Sõber küsib nõu. Minu arvates on Pärnu [parem]. (hea)',
        'Täna sajab ja on külm. Ilm on [halvem] kui eile. (halb)',
        'Sinu tuba on [väiksem] kui köök. (väike)',
        'Jaanuaris on Narvas [külmem] [kui] Tallinnas. (külm; võrdlus)',
        'Sinu kord: Minu kodulinnas on talvel [soojem|külmem] kui Tallinnas. (soe või külm)',
      ]), { task: 'G02' })),
      half(teach(tag(v6(B.choice('052_p_pron', 'Hääldusnurk: küsimus või vastus?', 'Kas õpetaja küsib või vastab? Vali ja korda lauset.', [
        ['Lause 1', 'küsimus', 'vastus'],
        ['Lause 2', 'vastus', 'küsimus'],
        ['Lause 3', 'küsimus', 'vastus'],
        ['Lause 4', 'vastus', 'küsimus'],
      ], 'half', 'g_listen'), { pronunciation: 'intonatsioon' }), { task: 'G04' }),
      'Hääldusnurk, 5 min. Loe: 1 „Kumb on soojem, Pärnu või Otepää?” 2 „Pärnus on soojem.” 3 „Kas hotell on kallim?” 4 „Hotell on palju kallim!” Õpilane valib, siis kordab iga lause kaks korda (varjutamine). Eesti küsimus Kumb …? ja Kas …? läheb lõpus alla — küsimuse teeb küsisõna, mitte hääl üles. Rõhk on sõnal palju ja keskvõrde esimesel silbil (SOOjem, KALlim).')),
      half(teach(tag(B.cloze('052_p_polite', 'Mida vastata reisil?', 'Loe vestlusi reisil. Vali igasse lünka sobiv lause.', 'Seitse vestlust', [
        'Hotelli administraator: Tere tulemast! Kuidas ma saan aidata?',
        'Sina: {*Tere! Mul on tuba kaheks ööks broneeritud.|Head aega! Mul on tuba kaheks ööks broneeritud.|Palju õnne! Mul on tuba kaheks ööks broneeritud.}',
        '',
        'Sõber telefonis: Pärnus sajab ja puhub tugev tuul!',
        'Sina: {*Kahju! Lähme siis spaasse.|Väga hea! Lähme siis spaasse.|Head isu! Lähme siis spaasse.}',
        '',
        'Bussijuht: Pilet Otepääle maksab kaksteist eurot.',
        'Sina: {*Palun, siin on raha.|Ole lahke, siin on raha.|Jõudu tööle, siin on raha.}',
        '',
        'Suusalaenutus: Mis suuruses saapaid te vajate?',
        'Sina: {*Neljakümmend kaks, palun.|Neljakümmend kaks, head reisi.|Neljakümmend kaks, vabandust.}',
        '',
        'Sõber rajal: Oi, ma kukkusin!',
        'Sina: {*Kas sul on kõik korras?|Palju õnne!|Tere tulemast!}',
        '',
        'Turismiinfo töötaja: Tere! Kas ma saan teid aidata?',
        'Sina: {*Jah, palun. Kus on bussijaam?|Head isu! Kus on bussijaam?|Tere tulemast! Kus on bussijaam?}',
        '',
        'Administraator: Hommikusöök on kella seitsmest kümneni.',
        'Sina: {*Aitäh info eest!|Head ööd!|Pole midagi!}',
      ], 'g_read'), { task: 'R12', level: 3 }),
      'Viisakad vastused reisil (sama vorm kui Harno A2 lugemise 1. osas, kolm valikut; tunni eksaminurk on S2). 5 min. Iga vestlus on olukord: kus sa oled ja kes räägib (hotellis, telefonis, bussis, laenutuses, rajal). Pärast loeb paar vestlused rollis ette ja ütleb ühe vastuse oma sõnadega. Paranda: „Ole lahke” = palun, kui sa midagi pakud; raha andes ütled „Palun”.')),
      half(teach(tag(B.rolecards('052_p_cards', 'Eksaminurk: üks küsib, teine vastab.', 'A küsib märksõnade järgi, B vastab. Siis vahetage kaardid.',
        'Sina küsid Otepää kohta. Märksõnad: Kus? Kui kaugel? Ilm märtsis? Mida teha? Hind?',
        'Sina küsid Pärnu kohta. Märksõnad: Kus? Kui kaugel? Ilm märtsis? Mida teha? Hind?',
        ['Kus see koht on?', 'Kui kaugel see on?', 'Mis ilm seal märtsis on?', 'Kui palju hotell maksab?'], ['See on …', 'Bussiga sõidab …', 'Seal on … kraadi …', 'Seal saab …']), { task: 'S03', harno: 'S2', level: 3 }),
      'Eksaminurk nagu Harno A2 rääkimise 2. osas: ideekaart märksõnadega, üks küsib, teine vastab, siis vahetage. 7 min, ilma tekstita (portaali tekst on kinni). Iga küsimus on olukord: sõber valib puhkuse ja küsib. Üks-ühele: õpetaja on partner. Hinda sisu, sõnavara, grammatikat ja sujuvust.')),
    ],
    transfer: [
      teach(tag(v6(B.ideaCard('052_t_decide', 'Kuhu rühm sõidab?', 'Võrrelge kahte kohta. Leppige kokku, mis sobib kõigile.',
        'Keelekooli rühm sõidab märtsis üheks päevaks välja. Rühmas on kümme inimest. Üks kardab külma, kahel on vähe raha, üks tahab suusatada, üks peab kell kuus kodus olema. Bussi pilet maksab Otepääle 12 ja Pärnusse 9 eurot.',
        ['ilm', 'sõidu aeg', 'hind', 'mida seal teha', 'kellele mis meeldib', 'mis on kõigile lõbus'], 'Kuhu te sõidate ja miks? Mis on plaan B?', [60, 90]), {
        taskType: 'ranking',
        support: ['Otepää on …-m kui Pärnu.', 'Pärnu sobib paremini, sest …', 'Kumb on odavam?'],
        stretch: 'Paku plaan B, kui sajab vihma.',
      }), { task: 'S12', main: true, level: 4 }),
      'Otsus paaris, 9 min. A eelistab alguses Otepääd, B Pärnut; mõlemad võrdlevad vähemalt nelja asja (ilm, sõit, hind, tegevus) ja kuulavad teist. Hea lahendus arvestab kõiki: Pärnu (lühem sõit, odavam pilet, soojem; spaa ka sellele, kes kardab külma), aga Otepää sobib suusatajale. Lõpus ütleb paar rühmale otsuse ja kaks põhjust. Üks-ühele: õpetaja on partner ja tahab alguses ainult Otepääd. Paranda ainult keskvõrre + kui. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: plaan B.'),
      teach(tag(B.writing('052_t_msg', 'Sõnum rühmale.', 'Kirjuta rühma vestlusesse: kuhu sõidame ja miks. 3–4 lauset.', [3, 4]), { task: 'W02', level: 3 }),
      'Kirjalik kokkuvõte otsusest, 4 min, igaüks ise: koht, kaks põhjust keskvõrdega (… on odavam / soojem kui …), plaan B. Näide: „Tere, rühm! Me sõidame Pärnusse. Sõit on lühem ja pilet on odavam kui Otepääle. Kui sajab vihma, läheme spaasse.” Üks-ühele: õpilane kirjutab õpetajale. Paranda ainult keskvõrre + kui.'),
      half(homeTask(teach(tag(B.speaking('052_t_home', 'Kodus: kaks kohta.', 'Salvesta 45 sekundit: võrdle kahte kohta. Harjuta → moodul 11.', [
        'Kaks kohta, kus sa oled käinud: kus on soojem, odavam, ilusam? Kumb sulle rohkem meeldib?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: neli-viis võrdlust (… on soojem kui …, … on odavam, mulle meeldib rohkem …). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 11: keskvõrre (soojem, parem, väiksem) ja kui (10 min).'))),
      half(exitCheck(tag(B.speaking('052_t_exit', 'Väljumine: meie otsus.', 'Ütle 30 sekundiga: kuhu rühm sõidab ja miks?', [
        'Kuhu? Mis on seal parem? Mis on plaan B?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('052_t_self', ['Leian tekstist, kumb koht on soojem ja odavam.', 'Ütlen: soojem, parem, odavam kui …', 'Lepin kaaslasega kokku ja põhjendan.'], 'Tund 52 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja ütleb, kas otsus sobib kõigile kümnele. Õpilane kirjutab ühe lause (… on soojem kui …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 053 reading → writing: a snowstorm (past tense; narrative, a classmate answers)
  'a2-053': retire(OLD['a2-053'], {
    title: 'Eile sadas lund',
    canDo: 'Ma loen uudist halvast ilmast, ütlen, mis ilm eile oli, ja kirjutan oma ilmaloo, millele kaaslane vastab.',
    teacherPage: P053,
    discover: [
      teach(tag(v6(B.vocab('053_d_vocab', 'Tunni sõnad.', ['torm — буря', 'lumetorm — метель', 'libe — скользкий', 'tõusma — подниматься', 'langema — падать', 'pluss — плюс', 'miinus — минус', 'hakkama — начинать', 'elekter — электричество', 'seisma jääma — останавливаться']),
        { review: ['temperatuur', 'algama', 'tagasi'] }), { topic: ['torm', 'tormi', 'lumetorm', 'lumetormist', 'libe', 'libedad', 'tõusma', 'tõuseb', 'tõusis', 'langema', 'langeb', 'langes', 'pluss', 'miinus', 'hakkama', 'hakkab', 'hakkas', 'elekter', 'elektrit', 'seisma', 'sadas', 'puhus', 'paistis', 'sulama', 'sula', 'päästjad', 'sõitjad', 'Võru', 'Võrru', 'Ilmateenistus', 'ilmalugu', 'ilmaloo', 'uudis', 'uudist', 'viieteistkümne', 'kraadini', 'termomeeter', 'termomeetril', 'külades', 'külas'] }), planNote(P053)),
      tag(teach(B.reading('053_d_news', 'Eksaminurk: uudis.', 'Loe uudist kaks korda: kõigepealt kiiresti, siis küsimuste järgi. Vasta paari sõnaga.', 'Lumetorm Lõuna-Eestis',
        'Eile oli Lõuna-Eestis tugev lumetorm. Hommikul oli veel ilus ilm: paistis päike ja oli viis kraadi külma. Lõuna ajal hakkas sadama lund ja puhus tugev tuul. Temperatuur langes õhtuks miinus viieteistkümne kraadini.\n\nTeed olid väga libedad. Võru ja Tartu vahel jäid kaks bussi seisma. Sõitjad ootasid bussis kolm tundi. Päästjad tõid neile sooja teed. Ühe bussi juht ütles: „Ma sõidan seda teed juba kakskümmend aastat, aga nii halba ilma ei ole ma varem näinud.” Hilja õhtul sõitsid bussid tagasi Võrru. Kahes külas ei olnud öösel elektrit. Seal oli kodus külm ja pime.\n\nTäna hommikul on torm läbi, aga lapsed ei läinud kooli, sest bussid ei sõitnud. Paljud inimesed tegid terve päeva lumetööd. Ilmateenistus ütleb, et homme paistab jälle päike, aga on väga külm. Temperatuur tõuseb alles pühapäeval. Siis algab sula ja teed lähevad jälle märjaks. Autojuhid, olge ettevaatlikud!',
        [['Mis ilm oli eile hommikul?', 'paistis päike|päikeseline|ilus ilm|päike ja viis kraadi külma'], ['Millal hakkas sadama lund?', 'lõuna ajal|lõunal'], ['Mis juhtus kahe bussiga?', 'jäid seisma|need jäid seisma|bussid jäid seisma'], ['Kui kaua sõitjad bussis ootasid?', 'kolm tundi|3 tundi'], ['Mida päästjad sõitjatele tõid?', 'sooja teed|teed'], ['Mis oli kahes külas öösel?', 'ei olnud elektrit|elektrit ei olnud|külm ja pime'], ['Miks lapsed täna kooli ei läinud?', 'bussid ei sõitnud|sest bussid ei sõitnud'], ['Millal läheb ilm soojemaks?', 'pühapäeval']]),
        'Eksaminurk nagu Harno A2 lugemise 4. osas (tekst ≈ 150 sõna nagu eksamil, kaheksa küsimust). 9–10 min, ilma abita. Lugemisstrateegia (üldine pilt, siis detail): „Loe esimest korda kiiresti: mis juhtus? Siis loe küsimus ja otsi vastust.” Eksamil on samad küsimused valikvastustega (A, B, C) — kontrollis 11 harjutab õpilane seda vormi. Siis joonib õpilane alla kõik ilma tegusõnad (paistis, hakkas sadama, puhus, langes, tõuseb) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: temperatuur (tund 42), algama ja tagasi (tund 43).'), { harno: 'R4', task: 'R03', level: 3 }),
      B.notice('053_d_notice', 'Märka: eile sadas lund', [
        'Täna **sajab**, eile **sadas**. Täna **puhub**, eile **puhus**. Täna **paistab**, eile **paistis**.',
        'Algus: täna **hakkab** sadama, eile **hakkas** sadama.',
        'Temperatuur **tõuseb** ↑ ja **langeb** ↓ · eile **tõusis** ja **langes**',
        '**miinus** viis kraadi = viis kraadi külma · **pluss** viis = viis kraadi sooja',
        'Vene keeles „пошёл снег” — eesti keeles hakkas sadama lund (hakkama + ma-vorm).',
      ], 'half'),
      half(teach(tag(B.rolecards('053_d_try', 'Proovi: mis eile juhtus?', 'A jutustab uudist minevikus, B küsib.',
        'Jutusta B-le uudist kolme lausega: mis ilm oli hommikul, mis juhtus lõuna ajal, mis oli õhtul.',
        'Kuula A-d. Küsi siis: Mis bussidega juhtus? Mis ilm pühapäeval tuleb?',
        [], []), { task: 'S07', level: 3, fluency: true }),
      'Juhendatud kasutus kohe pärast Märka-kasti: õpilane jutustab uudise kolme lausega (Hommikul paistis päike. Lõuna ajal hakkas sadama lund. Õhtul langes temperatuur.). Õpetaja kordab õiget vormi, kui õpilane ütleb „eile sajab” või „hakkas sadas”.')),
    ],
    practice: [
      half(tag(B.gaps('053_p_gaps', 'Mis ilm eile oli?', 'Täna või eile? Kirjuta sulgudes sõna õiges ajas.', [
        'Sa said eile märjaks. Eile [sadas] vihma. (sadama)',
        'Su müts lendas eile ära. Eile [puhus] tugev tuul. (puhuma)',
        'Sa olid eile rannas. Terve päeva [paistis] päike. (paistma)',
        'Sa vaatad aknast välja. Praegu [sajab] lund. (sadama)',
        'Sa tulid eile poest. Siis [hakkas] vihma sadama. (hakkama)',
        'Ilmateade ütleb sulle: õhtul [hakkab] lund sadama. (hakkama)',
        'Öösel oli väga külm. Temperatuur [langes]. (langema)',
        'Sa võtad jope ära. Temperatuur [tõuseb]. (tõusma)',
        'Termomeetril on –8. See on [miinus] kaheksa kraadi. (– või +)',
        'Sinu kord: Eile [sadas|puhus|paistis] … Täna … (sinu ilm)',
      ], '', 'half'), { task: 'G08' })),
      half(teach(tag(v6(B.speaking('053_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi õpetajaga samal ajal kaasa. Tee seda kaks korda.', [
        'Eile hommikul paistis päike.',
        'Lõuna ajal hakkas sadama lund.',
        'Temperatuur langes miinus viieteistkümne kraadini.',
        'Sinu kord: ütle sama mustriga, mis ilm eile oli.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04' }),
      'Hääldusnurk, 4 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (EIle, PAIStis, TEMperatuur); sadas ja sadama — lühike a, mitte „saadas”. Lõpus „Sinu kord”: õpilane ütleb sama mustriga lause eilsest ilmast.')),
      teach(tag(B.dictation('053_p_dict', 'Etteütlus: eilne ilm.', 'Kuula ilmalauseid kaks korda ja kirjuta need üles.', [
        'Eile hommikul paistis päike.',
        'Lõuna ajal hakkas sadama lund.',
        'Tee oli väga libe.',
        'Õhtul oli kümme kraadi külma.',
        'Homme tõuseb temperatuur.',
      ], 5), { task: 'L08' }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: paistis, hakkas (kk), sadama, libe, kraadi, külma (ll), tõuseb (õ). Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.speaking('053_p_pair', 'Paaris: mis ilm eile oli?', 'Küsige teineteiselt. Vastake minevikus, täislausega.', [
        'Mis ilm eile oli? Mis ilm oli sinu sünnipäeval?',
        'Millal hakkas viimati lund sadama?',
        'Sinu kord: räägi üks lause ühest väga külmast päevast.',
      ], [45, 75]), { task: 'S02', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab). Paranda ainult kahte vormi: eile sadas (mitte „eile sajab”) ja hakkas sadama (ma-vorm). „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('053_t_story', 'Minu ilmalugu.', 'Kirjuta lugu ühest halva ilmaga päevast, 30–50 sõna.', 'jutt', {
        situation: 'Sinu lugu loeb klassikaaslane. Ta kirjutab sulle ühe küsimuse.',
        points: ['millal see oli ja kus sa olid', 'mis ilm hommikul oli', 'mis juhtus, kui ilm muutus', 'kuidas päev lõppes'],
        words: [30, 50],
      }), {
        taskType: 'narrative', peerReply: true, realAddressee: 'klassikaaslane, kes loeb loo ja kirjutab ühe küsimuse',
        support: ['Hommikul paistis …', 'Siis hakkas …', 'Õhtul …'],
        stretch: 'Lisa lõppu üks lause: mida sa nüüd teed teisiti?',
      }), { task: 'W05', main: true, level: 4 }),
      'Kirjutamine tunnis, 10 min: oma lugu (päris või välja mõeldud) ühest halva ilmaga päevast — vihm, lumi, torm või kuumus. Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad, kaaslane loeb ja kirjutab alla ühe küsimuse (Kas buss tuli? Mida sa selga panid?). Üks-ühele: õpetaja on kaaslane. Kontrolli: minevik (sadas, puhus, paistis), hakkas sadama, temperatuur langes / tõusis. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida teen teisiti.'),
      teach(tag(v6(B.writing('053_t_peer', 'Kaaslase küsimus.', 'Loe kaaslase lugu. Kirjuta üks küsimus ja mis sulle meeldis.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'W10', level: 3 }),
      'Kaaslase vastus kirjas, 4 min: küsimus peab olema loo kohta (mitte „Kuidas läheb?”), teine lause ütleb, mis loos meeldis (Mulle meeldis, et …). Kirjutaja loeb küsimuse ja vastab sellele väljumisel ühe lausega.'),
      homeTask(teach(tag(B.speaking('053_t_home', 'Kodus: minu ilmalugu.', 'Loe oma lugu ette ja salvesta. Harjuta → moodul 11.', [
        'Loe oma lugu ette. Lisa lõppu vastus kaaslase küsimusele.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija loeb parandatud loo ette ja vastab kaaslase küsimusele. Tunnis kuulab õpetaja salvestuse. Harjuta → moodul 11: sadas, puhus, paistis, hakkas sadama, temperatuur langes / tõusis (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.')),
      half(exitCheck(tag(v6(B.writing('053_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks loo lause uuesti, kaaslase küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('053_t_self', ['Leian uudisest, mis ilm oli ja mis juhtus.', 'Kirjutan: eile sadas, hakkas sadama, temperatuur langes.', 'Kaaslane saab loost aru ja küsib.'], 'Tund 53 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas loost sai aru. Õpilane kirjutab ühe lause (Eile sadas …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 054 listening → writing: what to wear (mediation; the module's last teaching lesson)
  'a2-054': retire(OLD['a2-054'], {
    title: 'Pane soe jope selga!',
    canDo: 'Ma saan aru, mida selga panna ja kaasa võtta, annan nõu ja kirjutan naabrile lihtsalt, mida lasteaia teade ütleb.',
    teacherPage: P054,
    discover: [
      teach(tag(v6(B.vocab('054_d_vocab', 'Tunni sõnad.', ['riided — одежда', 'jope — куртка', 'müts — шапка', 'sall — шарф', 'kindad — перчатки', 'saapad — сапоги', 'kummikud — резиновые сапоги', 'vihmavari — зонт', 'selga panema — надевать', 'kaasa võtma — брать с собой', 'unustama — забывать']),
        { review: ['soovitama', 'haige', 'kohtuma'] }), { topic: ['riided', 'riideid', 'jope', 'jopet', 'müts', 'mütsi', 'mütsid', 'sall', 'salli', 'kindad', 'kindaid', 'saapad', 'saapaid', 'kummikud', 'kummikuid', 'kummikutega', 'kummikutes', 'vihmavari', 'vihmavarju', 'selga', 'seljas', 'pähe', 'peas', 'jalga', 'jalas', 'käes', 'kaelas', 'kaasa', 'unusta', 'unustage', 'pane', 'pange', 'võta', 'võtke', 'sokke', 'sokid', 'suusapüksid', 'püksid', 'seljakott', 'seljakotti', 'termos', 'termoses', 'matk', 'matkale', 'matkajuht', 'matkaklubi', 'raba', 'rabas', 'rappa', 'laudtee', 'lasteaed', 'lasteaia', 'lasteaias', 'talvepäev', 'naaber', 'naabrile', 'meelespea', 'bussipeatus', 'bussipeatuses'] }), planNote(P054)),
      twice(teach(tag(B.listening('054_d_voice', 'Matkajuhi häälsõnum.', 'Kuula sõnumit kaks korda. Kirjuta lünka üks-kaks sõna.', [
        'Matkajuht: Tere! Siin räägib Liivi, matkaklubi matkajuht. Laupäeval läheme rappa matkale.',
        'Matkajuht: Kohtume kell üheksa Viru bussipeatuses. Matk kestab neli tundi.',
        'Matkajuht: Ilmateade ütleb, et on kümme kraadi külma ja puhub tuul. Pange soe jope ja soojad püksid selga.',
        'Matkajuht: Müts peab olema peas ja sall kaelas. Ärge unustage kindaid! Ma soovitan võtta kaasa ka teised kindad, sest lumes saavad need märjaks.',
        'Matkajuht: Jalga pange soojad saapad, mitte kummikud. Kummikutes on talvel külm.',
        'Matkajuht: Võtke kaasa väike seljakott: termos sooja teega ja üks võileib. Rabas on laudtee ja talvel on see libe. Käige aeglaselt! Võtke kaasa ka telefon, sest raba on talvel väga ilus.',
        'Matkajuht: Kui te olete haige, jääge koju ja helistage mulle. Tagasi oleme kell kaks. Pärast matka võime koos kohvikusse minna ja sooja suppi süüa. Kohtumiseni!',
      ], ['Matk on [laupäeval].', 'Kohtutakse Viru [bussipeatuses].', 'Õues on kümme kraadi [külma].', 'Müts peab olema [peas].', 'Sall peab olema [kaelas].', 'Kaasa tuleb võtta teised [kindad].', 'Jalga ei tohi panna [kummikuid|kummikud].', 'Haige inimene jääb [koju].'], 'g_listen'), { task: 'L07', level: 3 }),
      'Tunni sisend (≈ 65 s), kaks korda. Kuulamisstrateegia (märksõnad): „Kuula ainult riideid ja asju: mida panna selga, mida kaasa võtta.” Esimesel korral kirjutab õpilane kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kõik käsud (pange … selga, võtke … kaasa, ärge unustage …) ja „müts peas, sall kaelas” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: soovitama (tund 43), haige (tund 41), kohtuma (tund 48).')),
      B.notice('054_d_notice', 'Märka: pane jope selga!', [
        'Kuhu? **pane** jope **selga**, müts **pähe**, saapad **jalga**',
        'Kaasa: **võta** vihmavari kaasa · Ära **unusta** mütsi!',
        'Kus? jope on **seljas**, müts on **peas**, kindad on **käes**, saapad on **jalas**, sall on **kaelas**',
        'Mitmele: **pange** selga, **võtke** kaasa, **ärge unustage**',
        'Vene keeles „надеть куртку” — eesti keeles panna jope selga (kuhu? selga, pähe, jalga).',
      ], 'half'),
      half(teach(tag(B.speaking('054_d_advise', 'Proovi: mida selga panna?', 'Vaata aknast välja. Anna sõbrale nõu oma sõnadega.', [
        'Sõber läheb õhtul õue. Mida ta peab selga panema?',
        'Mida ta peab kaasa võtma? Miks?',
      ], [30, 45]), { task: 'S13', level: 3, fluency: true }),
      'Avastamise tund (TTT), 1. katse pärast Märka-kasti, ilma valmis lauseteta (mooduli viimane tund): õpilane annab nõu oma sõnadega. Õpetaja ei paranda kohe, vaid kirjutab tahvlile kaks kuuldud vormi (nt „pane müts peas”, „võta vihmavari endaga”); pärast lünkade ülesannet parandab õpilane need ise (müts pähe, vihmavari kaasa).')),
    ],
    practice: [
      half(teach(tag(B.gaps('054_p_gaps', 'Mida selga panna?', 'Anna nõu. Kirjuta sulgudes sõna õiges vormis.', [
        'Sõber läheb õue, on külm. [Pane] jope [selga]! (panema; selg)',
        'Sul on pea külm. Pane müts [pähe]. (pea)',
        'Maa on märg. Pane kummikud [jalga]. (jalg)',
        'Ilmateade ütleb: hakkab sadama. [Võta] vihmavari kaasa! (võtma)',
        'Sa lähed suusatama. Ära [unusta] kindaid! (unustama)',
        'Sul on uus sall. See on sul [kaelas]. (kael)',
        'Sa oled õues. Kindad on sul [käes]. (käsi)',
        'Sa räägid lastele: [pange] mütsid pähe! (panema)',
        'Sa räägid rühmale: [võtke] tee kaasa! (võtma)',
        'Sinu kord: Täna on mul [seljas|peas|jalas|käes|kaelas] … (mis sul on?)',
      ], '', 'half'), { task: 'G05' }),
      'Vormid, 4 min, igaüks ise. Üks-ühele: õpilane loeb lause ette ja ütleb vormi, õpetaja kontrollib. Read „pange” ja „võtke” on käsk mitmele inimesele (lastele, rühmale) — see ei ole rühmatöö.')),
      teach(tag(v6(B.choice('054_p_pron', 'Hääldusnurk: ä, õ või ö?', 'Mis täishäälik? Vali kuuldud sõna. Ütle siis lause.', [
        ['Sõna 1', 'käsi', 'kesi'],
        ['Sõna 2', 'sõda', 'söda'],
        ['Sõna 3', 'pähe', 'pehme'],
        ['Sõna 4', 'mõte', 'möte'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli paari. Ütle igast reast võtmes oleva sõna (käsi, sõda, pähe, mõte); õpilane valib. Näita suu kuju: ä — suu lai lahti (mitte vene „э”); õ — huuled laiad, keel taga (mitte „ы”); ö — huuled ümarad, keel ees. Siis varjutamine: loe „Pane müts pähe ja kindad kätte!”, õpilane räägib kohe kaasa, kaks korda.'),
      teach(tag(B.speaking('054_p_pic', 'Eksaminurk: pilt ja küsimused.', 'Kirjelda pilti. Siis vasta õpetaja küsimustele.', [
        'Mis ilm pildil on?',
        'Mis inimestel seljas, peas ja jalas on?',
        'Kes on valesti riides? Mida sa talle soovitad?',
        'Mida sina sellise ilmaga selga paned?',
      ], [45, 75]), { task: 'S06', harno: 'S1', level: 3 }),
      'Eksaminurk nagu Harno A2 rääkimise 1. osas: õppija kirjeldab pilti (bussipeatus talvel, kolm inimest) ja vastab teemaküsimustele. 7 min, ilma abita. Olukord: sa oled bussipeatuses ja näed, et ühel inimesel on külm. Pildi võti: vanaemal on pikk mantel, müts ja sall; noormehel on õhuke jope, kummikud ja ei ole mütsi; lapsel on suusapüksid, müts ja soojad kindad; sajab lund, −8 °C. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      teach(tag(B.rolecards('054_p_pair', 'Paaris: spordipoes.', 'A on klient, B on müüja. Siis vahetage.',
        'Sina oled klient. Homme lähed … (matkale, suusatama, randa). Ütle müüjale, mis ilm tuleb, ja küsi: Mida ma vajan?',
        'Sina oled müüja. Anna kliendile kaks nõu: Pange … selga! Võtke … kaasa! Ärge unustage …! Sinu kord: ütle, mis sul praegu seljas on.',
        [], []), { task: 'S10', level: 3, fluency: true }),
      'Paaristöö tunnis ilma valmis lauseteta (mooduli viimane tund), 4 min (üks-ühele: õpetaja on klient, õpilane müüja, siis vastupidi). Müüja räägib kliendiga teie-vormis (pange, võtke, ärge unustage). Paranda ainult kahte vormi: pane … selga / pähe (kuhu?) ja ära unusta + osastav (mütsi, kindaid). „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(B.phoneCards('054_t_tell', 'Suuliselt: naaber helistab.', 'A on naaber ja küsib. B seletab ilma valmis lauseteta.',
        'Naaber ei saanud lasteaia teatest aru. Ta helistab sulle. Loe teadet allpool.',
        ['A (naaber)', ['Ütle, et sa ei saa teatest aru.', 'Küsi: Millal ja kui kaua?', 'Küsi: Mida laps selga paneb?', 'Küsi: Kas kummikud sobivad?']],
        ['B (sina)', ['Seleta oma sõnadega, lühikeste lausetega.', 'Ütle aeg ja ilm.', 'Ütle riided.', 'Ütle, mida kaasa võtta ja mida mitte.']], [45, 75]), { task: 'S04', level: 3 }),
      'Suuline vahendus, 5 min, ilma valmis lauseteta — kirjutamise ettevalmistus. Õpetaja on naaber, kes räägib natuke eesti keelt; õpilane loeb põhiülesande teadet ja seletab seda lihtsalt (lühikesed laused, käsk). Hea vastus: millal ja kui kaua, mis ilm, neli riideeset, mida kaasa ja et kummikud ei sobi.'),
      teach(tag(v6(B.examWriting('054_t_explain', 'Seleta naabrile.', 'Loe teadet. Kirjuta naabrile lihtsalt, mida lapsele selga panna.', 'teade', {
        situation: 'Lasteaia teade: Kolmapäeval, 15. jaanuaril on lastel talvepäev õues kell 10–12. Ilm: −8 °C, tuul. Lapsel peab olema soe jope ja suusapüksid, müts, sall, kahed kindad ja soojad saapad. Seljakotti termos teega. Kummikutega õue ei lähe. — Sinu naaber ei saa teatest hästi aru. Tema laps käib samas lasteaias.',
        points: ['millal talvepäev on ja kui kaua', 'mis ilm tuleb', 'mida laps selga paneb', 'mida kaasa võtta ja mida mitte'],
        words: [30, 50],
      }), {
        taskType: 'mediation', realAddressee: 'naaber, kes ei saanud lasteaia teatest aru',
        support: ['millal · ilm · riided · kaasa'],
        stretch: 'Lisa üks nõu: mida teha, kui laps on haige?',
      }), { task: 'W12', main: true, level: 4 }),
      'Põhiülesanne: vahendus, 8 min, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad. Lihtne keel: lühikesed laused, käsk (Pane lapsele … selga. Võta … kaasa. Ära pane kummikuid!). Kontrolli: kas kõik neli punkti on olemas, kas pane … selga / pähe / jalga, võta kaasa ja ära unusta on õiged. Siis loeb kaaslane teksti naabrina ja ütleb, kas ta sai kõigest aru.'),
      homeTask(teach(tag(B.speaking('054_t_home', 'Kodus: homne ilm ja riided.', 'Vaata homset ilma. Salvesta 45 sekundit nõu. Harjuta → moodul 11.', [
        'Mis ilm on homme? Mida panna selga ja mida kaasa võtta?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus ilma valmis lauseteta: õppija vaatab päris homset ilma ja annab pereliikmele või sõbrale nõu. Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 11: pane … selga / pähe / jalga, võta kaasa, ära unusta, seljas / peas / jalas (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.')),
      half(exitCheck(tag(v6(B.writing('054_t_exit', 'Väljumine: selgem lause.', 'Kirjuta üks lause naabrile uuesti, kaaslase märkuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('054_t_self', ['Saan aru, mida selga panna ja kaasa võtta.', 'Ütlen: pane jope selga, võta kaasa, ära unusta.', 'Naaber saab minu selgitusest aru.'], 'Moodul 11: ilm ja riided'), 'Üks-ühele: õpilane hindab kolme rida, õpetaja („naaber”) ütleb, kas ta sai kõigest aru. Õpilane kirjutab ühe lause selgitusest tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 055 control 11: one sheet, four skills
  'a2-055': retire(OLD['a2-055'], {
    title: 'Kontroll 11 — ilm ja riided',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen talve silte ja sõbra kirja, saan aru teadetest ja ilmateatest, kirjutan sõbrale ilmast ja riietest ning räägin ilmast; ma tean oma punkte ja lävendeid.',
    teacherPage: P055,
    discover: [
      teach(PART('055_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 10 (tund 50).` }), planNote(P055)),
      teach(tag(B.adsmatch('055_d_r3', 'Lugemine 1. Sildid.', 'Loe silte. Kirjuta lause juurde täht. (5 punkti)', [
        ['A', 'Ettevaatust! Trepp on libe.'],
        ['B', 'Katuselt võib kukkuda lund ja jääd. Ära seisa maja all!'],
        ['C', 'Suusarada on avatud iga päev kell 9–21. Õhtul on rajal tuled.'],
        ['D', 'Kindad, mütsid ja sallid −30 %. Ainult sel nädalal!'],
        ['E', 'Jää on õhuke. Jääle minna ei tohi!'],
        ['F', 'Garderoob. Jätke joped ja saapad siia.'],
      ], [
        ['Sa tahad õhtul pärast tööd suusatama minna.', 'C'],
        ['Sa ei taha jopet saali kaasa võtta.', 'F'],
        ['Sa otsid odavat mütsi.', 'D'],
        ['Sa tahad minna üle järve teisele poole.', 'E'],
        ['Sa kõnnid maja ees ja katusel on palju lund.', 'B'],
      ]), { harno: 'R3', task: 'R02' }),
      'Sildid nagu Harno A2 lugemise 3. osas (lühikesed sildid ja teated, viis lauset, üks silt jääb üle). Varasemast: 3. lause (−30 %, hinnad, moodul 7). Iga õige vastus 1 punkt. Võti: C, F, D, E, B (A jääb üle).'),
      teach(tag(B.cloze('055_d_r5', 'Lugemine 2. Sõbra kiri.', 'Loe Olga kirja. Vali igasse lünka sobiv sõna. (5 punkti)', 'Tere, Kati!', [
        'Kuidas sul läheb? Siin Narvas on päris talv. Eile {*sadas|sajab|sadama} terve päeva lund ja täna on kaksteist kraadi {*külma|külm|külmem}.',
        'Tallinnas on kindlasti {*soojem|soe|soojam} kui siin. Kui sa laupäeval tuled, {*võta|võtad|võtma} soojad saapad kaasa. Me läheme parki jalutama.',
        'Õhtul on teatris kontsert. Kas sa tahad minuga teatrisse {*tulla|tulema|tuled}?',
        'Kallistan, Olga',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Kiri nagu Harno A2 lugemise 5. osas, lühem (5 lünka, igas kolm valikut). Varasemast: 5. lünk (tahtma + da, moodul 10). Iga õige vastus 1 punkt.'),
      teach(PART('055_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('055_t_l1b', 'Kuulamine 1. Lühikesed teated.', 'Kuula teateid kaks korda. Vali õige vastus. (5 punkti)', 'choice', [
        'Teadustaja: Tähelepanu! Tee on libe ja buss Tartusse väljub hiljem, kell kümme kolmkümmend.',
        'Teadustaja: Tähelepanu! Täna on ujula kinni, sest maja on külm. Homme oleme jälle avatud kell seitse.',
        'Teadustaja: Spordipoes on sel nädalal kõik kindad ja mütsid kümne euroga. Tulge teisele korrusele!',
        'Teadustaja: Homme on Pärnus päikeseline ilm. Päeval on kaks kraadi sooja, öösel viis kraadi külma.',
        'Teadustaja: Head lapsevanemad! Täna on väga külm ja lapsed ei lähe õue. Nad mängivad saalis.',
      ], [
        ['Mis kell väljub buss Tartusse?', 'kell 10.30', 'kell 10.00', 'kell 11.30'],
        ['Millal saab jälle ujuma minna?', 'homme', 'täna õhtul', 'nädala pärast'],
        ['Mis maksab kümme eurot?', 'kindad', 'joped', 'saapad'],
        ['Mis ilm on homme Pärnus?', 'päikeseline', 'vihmane', 'tuuline'],
        ['Kus lapsed täna mängivad?', 'saalis', 'õues', 'pargis'],
      ], 'g_listen'), { harno: 'L1', task: 'L01' }),
      'Lühikesed teated nagu Harno A2 kuulamise 1. osas (valik kolmest), lühem (5 teadet). Varasemast: 2. teade (ujula, moodul 10) ja 3. teade (hind, moodul 7). Iga õige vastus 1 punkt.'), true),
      twice(teach(tag(B.listening('055_t_l3b', 'Kuulamine 2. Ilmateade.', 'Kuula ilmateadet kaks korda. Vasta ühe-kahe sõnaga. (5 punkti)', [
        'Ilmateadustaja: Tere õhtust! Ja nüüd homne ilm.',
        'Ilmateadustaja: Homme hommikul on Ida-Eestis paks udu. Autojuhid, sõitke aeglaselt!',
        'Ilmateadustaja: Päeval on pilvine ja temperatuur tõuseb kuni kuue kraadini.',
        'Ilmateadustaja: Õhtul hakkab sadama vihma. Põhjast puhub tugev tuul.',
        'Ilmateadustaja: Öösel langeb temperatuur miinus kolme kraadini ja teed on libedad.',
      ], ['Hommikul on Ida-Eestis [udu|paks udu].', 'Päeval on kuni [kuus|6] kraadi sooja.', 'Õhtul hakkab sadama [vihma].', 'Tuul puhub [põhjast].', 'Öösel on teed [libedad|libedad teed].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Ilmateade nagu Harno A2 kuulamise 3. osas (monoloog, vastus ühe-kahe sõnaga). Iga õige vastus 1 punkt; kirjaviga ei loe, kui sõna on arusaadav.'), true),
      teach(tag(B.examWriting('055_t_write', 'Kirjutamine (10 min). Sõnum sõbrale.', 'Kirjuta sõbrale sõnum, 30–40 sõna. (10 punkti)', 'kiri', {
        situation: 'Sõber elab Hispaanias. Ta tuleb jaanuaris sulle Tallinna külla ja küsib: „Mida ma kaasa võtan?”',
        points: ['mis ilm Tallinnas jaanuaris on', 'mida selga panna', 'mida kaasa võtta', 'mida te koos teete'],
        words: [30, 40],
      }), { task: 'W08', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (lühike sõnum, vähemalt 30 sõna). Paralleel tunni 54 põhiülesandega (nõu, mida selga panna). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('055_t_say', 'Rääkimine (5 min). Ilm ja mina.', 'Vasta õpetajale. Siis küsi kaardi järgi. (10 punkti)', [
        '1. osa: uus naaber küsib — mis ilm täna on, mis ilm on Eestis talvel ja suvel, mida sa sellise ilmaga selga paned?',
        '2. osa: sõber sõidab nädalavahetuseks Otepääle. Küsi: kui kaugel, mis ilm, mida teha, mida kaasa võtta?',
        '2. osa: kumb aastaaeg sulle rohkem meeldib, talv või suvi, ja miks?',
      ], [45, 75]), { task: 'S05', harno: 'S2' }),
      'Üks-ühele: õpetaja on uus naaber, siis sõber (kaardi võti: Otepää on kolm tundi bussiga, laupäeval kümme kraadi külma ja päike, saab suusatada ja matkata, kaasa soojad riided ja kahed kindad), siis eksamineerija. 1. osa on tunni 51 külma ülesande („Proovi kohe: mis ilm on?”) tõeline paralleel — sama olukord (uus inimene küsib ilma ja riiete kohta), samad kolm märget (ilm õiges vormis: sajab vihma, puhub tuul; temperatuur: kaks kraadi sooja; üks lause riietest), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('055_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja paneb igale reale 0, 1 või 2 punkti ja liidab need.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = vastab kõigile neljale punktile; 1 = kahele-kolmele; 0 = ühele või mitte ühelegi. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja sõber saab kõigest aru; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = sajab lund, kraadi külma, pane … selga, võta … kaasa peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = ilma ja riiete sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused ja sõnumi algus ning lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, ilm ja riided: 2 = ütleb ilma, temperatuuri ja riided; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = sajab vihma, kaks kraadi sooja, soojem kui, pane … selga peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust kaardi järgi, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, sõnavara: 2 = ilma, aastaaegade ja riiete sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('055_t_result', 'Minu tulemus: kontroll 11.', 'Kirjuta oma punktid kasti ja võrdle neid kontrolliga 10. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 10 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 11), kuulamine → tunni 51 ilmateade või tunni 54 häälsõnum uuesti ilma tekstita, kirjutamine → sama sõnum parandatult ja tunni 54 selgitus uuesti, rääkimine → uus salvestus „Ilm ja mina”. Varasemast (moodulid 7–10) on 4 küsimust 20-st (20 %): lugemine 1.3 ja 2.5, kuulamine 1.2 ja 1.3.'),
    ],
  }),
}, {
  'a2-051': 'KUUL L→S', 'a2-052': 'PROB R→S', 'a2-053': 'LUGU R→W', 'a2-054': 'AVAS L→W', 'a2-055': 'EKS',
});
