// A2 course (A1 → A2 roadmap), module 15 „Suhted, külaskäik ja viisakus” (a2-071…075), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–14:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-15.js); a 4–5-minute pronunciation corner (data.pronunciation: 071 välted — kooki /
//     koogi, tükki / tüki, kinki / kingi, pakki / paki; 072 diftongid — ai, äi, õi in aidata, aitäh, võin; 073 varjutamine —
//     „Hea meelega!” and „Kahjuks ma ei saa, sest …”; 074 vokaalid — õ, ä, ö, ü in tänu, õhtu, söök, külla); the rule box
//     („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form task, whose hints are
//     the dictionary form or a question word, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the visiting tips, the notice board, the voice messages and the neighbours' talk are in
//     Avasta); every Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 15”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 071 roleplay (a visit from the door to the goodbye), 072 message (to a neighbour before a
//     trip; the neighbour answers: data.peerReply), 073 information gap (two learners with hidden calendars agree on a
//     visit; G9 hidden information), 074 mediation (a yard-party invitation passed on to a friend — the W1 corner);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 072's home task is the media log („Minu eesti keele võrgustik”: Sõnaveeb, https://sonaveeb.ee), 072's
//     message goes to a classmate as the neighbour, who answers;
//   - Harno A2 exam corners, one per lesson (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 071 R4 (the magazine page
//     — the input), 072 R3 (seven short notices on a house board — the input), 073 L1 (six voice messages, choice — the input), 074 W1
//     (the invitation card — the main task); the control tags R3, R5, L2, L3, W2a, S1.
//   071 PROB R→S  „Tulge sisse!” — a magazine page „Külas Eesti kodus” (reading = the R4 corner): tule / tulge sisse, võta / võtke istet,
//                 Kas soovite teed / kohvi / kooki? (mida?), lähen sõbrale külla, olen sõbra juures külas, Aitäh kutse eest!;
//                 the module's COLD TASK („Proovi kohe: külaline on sinu ukse taga” without help, its parallel is the
//                 control's speaking 1); set phrases of a visit (R1 form); main: a visit from the door to the goodbye, in pairs.
//   072 LUGE R→W  „Kas te saate aidata?” — three notes on a house notice board (reading = the R2 corner): Kas sa saad / Kas
//                 te saate + da-vorm (aidata, kasta, võtta), Kas ma võin + da-vorm (jätta, tulla); main: a message to a
//                 neighbour before a trip; the classmate answers as the neighbour.
//   073 PROJ L→S  „Hea meelega! Kahjuks ei saa.” — five voice messages answer a birthday invitation (listening = the L3
//                 corner): Hea meelega!, Muidugi!, Kahjuks ma ei saa tulla, sest …, ma pean töötama, Äkki pühapäev sobib?;
//                 main: two hidden calendars, the pair agrees on a visit (information gap, a late change from the teacher).
//   074 KIRJ L→W  „Aitäh kutse eest!” — two neighbours plan a yard party (listening, true / false): Aitäh kutse / abi /
//                 kingituse / toreda õhtu / toidu / lillede eest!, Palun anna / andke teada!; the dictation (5 sentences); the
//                 module's last teaching lesson: one speech and one text without ready phrases or a given opening (G9);
//                 main: the invitation card passed on to a friend (W1, 40–60 words).
//   075 EKS       Control 15 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 12–14 (teacher note „Varasemast”); speaking 1 parallel to 071's cold task. Two new
//                 recordings (075_t_l2b, 075_t_l3b); the old 075_t_l1 … l4 files stay. The old 075 was a 3-sheet mock of
//                 about 115 minutes in a 60-minute lesson; METHODOLOGY_A2_V5.md §5 keeps the full mocks for 097, 099, 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 074 (5 sentences). No tingiv kõneviis (A2): „Kas te
// saate …?”, „Äkki …?”, never „Kas te saaksite …?”. Texts are learning texts; the people, the house, the party and the radio
// show are invented; a real page is named only by title and URL.
// The final-shape module (2026-10-29, one storyline: Tom's visit to Sandra, Anna's trip to Hiiumaa, Viktor's jaanipäev) is
// kept below as OLD: every old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key
// and Harjuta still draws on the old form tasks. The audit points of module 15 (audit-a2/lang-D.md 14–21, 26, 29–31, the
// „Further medium items” of module 15, the sina / teie mix of 071_d_voice and 072_p_eha, the impersonal voice of 071_p_radio,
// „Mulle on raske”, „Keda sa abi palusid?”, „Kell kaheksast kaheni”, „kingad ära võtta”, the 23 June „jaanipäev”) are gone
// from the sheets with the old blocks; the new texts use „Kellelt sa abi palud?”, „kella kaheksast neljani”, „kingad
// jalast”, „Kui sa lähed ära” (no des-form) and give every exam card its data. The old recordings are not changed. New
// recordings (TartuNLP Neurokõne): 073_d_replies, 074_d_party, 075_t_l2b, 075_t_l3b. Pictures: art/visuals/a2-module-15.js
// (hand-drawn SVG line art).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-15', course: 'a2', title: 'Suhted, külaskäik ja viisakus', level: 'A2', design: 'v2', template: 'v4' };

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
  'a2-071': {
    title: 'Külla minek ja vastuvõtt',
    canDo: 'Ma võtan külalise vastu või lähen ise külla ja räägin 2–3 minutit viisakalt: tervitan, pakun või tänan ja lahkun.',
    discover: [
      B.review('071_d_review', [['Mida sa teed oma kahe nädala plaani järgi iga päev?', 'a2-069'], ['Kuidas sa kassas piletit küsid?', 'a2-058'], 'Kes sulle viimati külla tuli?']),
      B.text('071_d_goal', 'Moodul 15: suhted, külaskäik ja viisakus', 'Juuni. Kursus on läbi, aga Tom tahab rohkem eesti keelt rääkida. Täna sai ta telefoni sõnumi oma naabrilt. Selles moodulis lähed sa külla ja võtad külalisi vastu, palud viisakalt abi, ütled „jah” ja „ei” ning kirjutad lühikese sõnumi. Mooduli lõpus on kontroll: neli osa ja kindel aeg.'),
      tag(B.listening('071_d_voice', 'Sandra kutse ja Tomi mure.', 'Tom kuulab naabri sõnumit ja helistab Sofiale. Kuula kaks korda, kirjuta lünka 1–2 sõna.', [
        'Sandra: Tere, Tom! Siin Sandra Raud, sinu naaber korterist neli. Me kohtusime eile trepil.',
        'Sandra: Minu mees Ago ja mina kutsume sind laupäeval, kaheteistkümnendal juunil, meile külla. Tule kell viis. Ma teen kooki ja kohvi. Palun anna teada, kas sa saad tulla.',
        'Tom: Tere, Sofia! Mul on probleem. Naaber kutsus mind külla, aga ma ei ole kunagi Eesti kodus käinud.',
        'Sofia: See ei ole probleem, see on väga tore! Mis sulle muret teeb?',
        'Tom: Kõigepealt: mida ma pean kaasa võtma?',
        'Sofia: Pole palju vaja. Väike kingitus on hea, näiteks lilled või šokolaad.',
        'Tom: Teiseks: Sandra teeb kohvi, aga mina ei joo kohvi. Kas seda võib öelda?',
        'Sofia: Muidugi. Ütle lihtsalt: „Aitäh, ma ei joo kohvi. Kas ma võin teed saada?”',
        'Tom: Ja kolmandaks: kell seitse pean ma minema, sest Dmitri ootab mind kohvikus Pann.',
        'Sofia: Ütle see kohe alguses. Ja kui kell on seitse, ütle: „Mul on aeg minna.”',
      ], ['Sandra elab korteris [neli|4].', 'Tom läheb külla [laupäeval].', 'Sandra kutsub Tomi kell [viis|5|17].', 'Sofia arvates on hea kingitus lilled või [šokolaad].', 'Tom ei joo [kohvi].', 'Tom võib kohvi asemel küsida [teed].', 'Kell seitse ootab Tomi [Dmitri].', 'Lahkudes ütleb ta: „Mul on [aeg] minna.”']), { task: 'L07' }),
      teach(tag(B.speaking('071_d_try', 'Esimene katse.', 'Tom on Sandra ukse taga. Proovi paarilisega ilma abita: mida nad ütlevad?', ['Mida Sandra ütleb, kui ta ukse avab?', 'Mida Tom lilledega teeb?', 'Mida Sandra pakub?', 'Mida Tom ütleb kohvi kohta?', 'Kuidas Tom lahkub?'], [60, 120]), { task: 'S02' }),
        'Üks-ühele: õpetaja on Sandra, õpilane on Tom. Ära paranda. Kirjuta üles, mida õpilane öelda ei osanud, ja kasuta seda märkamise juures.'),
      tag(B.vocab('071_d_vocab', 'Külaskäigu sõnad.', ['külla — в гости (куда)', 'külas — в гостях', 'kutse — приглашение', 'kingitus — подарок', 'külaline — гость', 'pakkuma — предлагать', 'tänama — благодарить', 'kaasa — с собой', 'tükk — кусок', 'võõrustaja — хозяин дома']), { topic: ['võõrustaja'] }),
      B.notice('071_d_notice', 'Märka: külas', [
        'Sõbrale: **Tule** sisse! **Võta** istet!',
        'Võõrale: **Tulge** sisse! **Võtke** istet!',
        'Pakkumine: Kas soovid **teed, kohvi, kooki**? (osastav)',
        'Jah: **Jah, palun.** Ei: **Aitäh, ma ei joo kohvi.** **Aitäh, rohkem ei jaksa.**',
        'Lahkudes: **Mul on aeg minna. Aitäh kutse eest! Oli väga tore.**',
        'Kuhu? Ma lähen **Sandrale külla**. Kus? Ma olen **Sandra juures külas**.',
      ], 'full'),
      B.table('071_d_rule', 'Sõbrale ja võõrale.', 'Sandra on Tomile „teie”, Dmitri on „sina”. Kirjuta tabelisse mõlemad vormid.', 'Tegusõna, Dmitrile (sina), Sandrale (teie)', [
        'tulema | [tule] | [tulge]', 'võtma | [võta] | [võtke]', 'istuma | [istu] | [istuge]', 'sööma | [söö] | [sööge]', 'jooma | [joo] | [jooge]', 'andma | [anna] | [andke]', 'ootama | [oota] | [oodake]', 'vaatama | [vaata] | [vaadake]',
      ], 'g_notice'),
      B.categorize('071_d_sort', 'Millal seda öeldakse?', 'Tom teeb endale väikese nimekirja. Pane iga lause sinna, kus seda külaskäigul öeldakse.', [
        ['uksel', ['Tere tulemast!', 'Need lilled on teile.', 'Kas ma võin kingad ära võtta?', 'Palun tule tuppa.']],
        ['laua ääres', ['Võtke veel kooki!', 'See on väga maitsev.', 'Kas ma võin teed saada?', 'Aitäh, rohkem ei jaksa.']],
        ['lahkudes', ['Mul on aeg minna.', 'Aitäh kutse eest!', 'Tule jälle!', 'Oli väga tore.']],
      ], 'full', 'g_vocab'),
      teach(tag(B.speaking('071_d_432', 'Üks lugu kolm korda.', 'Räägi kolm korda oma viimasest külaskäigust: 2, siis 1,5 ja lõpuks 1 minut.', ['Kellele sa külla läksid?', 'Mida sa kaasa võtsid?', 'Mida sulle pakuti?', 'Millal sa lahkusid?'], [60, 120], ['Ma läksin … külla.', 'Ma võtsin kaasa …', 'Mulle pakuti …']), { task: 'S08', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kolm korda sama lugu; õpetaja hoiab aega ja ei paranda.'),
      B.writing('071_d_story', 'Minu külaskäik.', 'Kirjuta sama lugu üles: 5–6 lauset oma viimasest külaskäigust.', [5, 6], ['külla', 'kaasa', 'pakuti', 'aitäh'], 2),
    ],
    practice: [
      B.match('071_p_pairs', 'Pakkumine ja vastus.', 'Sandra pakub, Tom vastab. Ühenda Sandra lause ja Tomi vastus.', [
        ['Võtke palun istet!', 'Aitäh, kus ma võin istuda?'], ['Kas soovite kohvi?', 'Aitäh, ma ei joo kohvi.'], ['Kas tee sobib?', 'Jah, palun, teed ma joon.'], ['Võtke veel üks tükk!', 'Aitäh, rohkem ei jaksa.'], ['Kas kook maitseb?', 'Jah, see on väga maitsev!'], ['Kas te peate juba minema?', 'Jah, mul on aeg minna.'], ['Aitäh, et tulite!', 'Aitäh kutse eest!'], ['Tulge jälle!', 'Hea meelega, head aega!'],
      ], 'full', 'g_vocab'),
      teach(tag(B.examListen('071_p_radio', 'Eksaminurk: kuidas külla minna?', 'Ülle räägib raadios Priit Rannaga. Kuula kaks korda. Kas lause on õige?', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna on stuudios kultuuriõpetaja Priit Rand. Priit, paljud uued eestimaalased küsivad: kuidas Eestis külla minnakse?',
        'Priit: Tere! Kõigepealt: ilma kutseta ei minda. Eestlane tahab teada, millal külaline tuleb. Tavaliselt lepitakse aeg kokku paar päeva ette.',
        'Ülle: Kas külla võib minna tühjade kätega?',
        'Priit: Võib küll, aga väike kingitus on ilus. Lilled, šokolaad, midagi kodust. Kallist kingitust ei ole vaja. Lilli on tavaliselt kolm või viis, mitte neli.',
        'Ülle: Ja kui külaline tuleb uksest sisse?',
        'Priit: Siis võetakse kingad jalast. Paljudes kodudes antakse sussid. Välismaalastele on see mõnikord üllatus.',
        'Ülle: Mida teha, kui pakutakse midagi, mida sa ei söö?',
        'Priit: Ütle ausalt: aitäh, ma ei söö liha. Keegi ei ole pahane. Aga kui oled kooki proovinud, siis kiida seda natuke. Võõrustaja on selle ise teinud!',
        'Ülle: Mis siis, kui külaline jääb hiljaks?',
        'Priit: Viis või kümme minutit ei ole probleem. Kui jääd rohkem hiljaks, siis helista ja ütle, mis juhtus. Eestlane ootab ja ta tahab teada, mis kell sa tuled. Toit on ju laual ja kohv läheb külmaks. Vabanda ja kõik on jälle hästi.',
        'Ülle: Kas külalisele öeldakse „sina” või „teie”?',
        'Priit: Noored ütlevad kohe „sina”. Vanemale inimesele ütle alguses „teie”. Kui ta ise ütleb sulle „sina”, siis võid ka sina nii öelda. See on Eestis väike rõõm, kui keegi ütleb: „Ütle mulle sina!”',
        'Ülle: Kas eestlased räägivad külas palju?',
        'Priit: Alguses vähe. Eestlane vaikib tihti ja see ei tähenda, et ta on pahane. Küsi tema aia, laste või suvekodu kohta, siis hakkab ta rääkima.',
        'Ülle: Kui kaua külas ollakse?',
        'Priit: Kaks või kolm tundi. Kui võõrustaja hakkab tasse ära viima, on aeg minna. Järgmisel päeval võib saata lühikese sõnumi: aitäh, oli väga tore.',
      ], [
        ['Eestis minnakse sageli külla ilma kutseta.', false], ['Aeg lepitakse tavaliselt kokku mõni päev ette.', true], ['Priit soovitab kinkida kolm või viis lille.', true],
        ['Paljudes kodudes saab külaline sussid.', true], ['Kui sa liha ei söö, on võõrustaja pahane.', false], ['Pärast külaskäiku võib saata tänusõnumi.', true], ['Vanemale inimesele öeldakse alguses „teie”.', true], ['Kui eestlane vaikib, on ta pahane.', false],
      ]), { harno: 'L2' }),
        'Nagu Harno A2 kuulamise 2. osas: dialoog, õige või vale, kuuleb kaks korda; õpilane teeb ise, ilma abita, aeg umbes 9 minutit. Üks punkt lause eest.'),
      tag(B.reading('071_p_tips', 'Sofia saadab Tomile nõu.', 'Sofia kirjutas Tomile kõik üles. Leia, mida Tom peab tegema, vasta paari sõnaga.', 'Tere, Tom! Nüüd kõik korraga',
        'Ära muretse, Sandra ja Ago on kindlasti sõbralikud. Mine natuke hiljem kui kell viis, näiteks viis minutit. Külaline ei tule liiga vara, sest siis ei ole võõrustajad veel valmis.\n\nOsta lilled või šokolaad. Kui sa ei tea, kas nad šokolaadi söövad, osta lilled. Kingitus anna kohe uksel ja ütle: „Need on teile.”\n\nEsikus võta kingad jalast, ka siis, kui Sandra ütleb, et pole vaja. Oota, kuni Sandra ütleb: „Võtke istet!”\n\nKõigepealt ütle, et pead kell seitse minema, nii ei ole Sandra pärast üllatunud. Laua ääres kiida kooki ja küsi nende kodu kohta. Inimestele meeldib rääkida oma lastest ja aiast. Kui sa ei saa millestki aru, ütle seda. Ära ütle ainult „jah, jah”, nagu Lucía!\n\nKui Sandra ütleb sulle „sina”, võid ka sina talle „sina” öelda. Enne seda ütle „teie”. Ja ära unusta tänada! Kallistan, Sofia',
        [['Mis kell peab Tom kohal olema?', 'natuke pärast viit|viis minutit pärast viit|natuke hiljem kui kell viis'], ['Miks ei tohi liiga vara tulla?', 'nad ei ole veel valmis|võõrustajad ei ole valmis'], ['Mis kingitus on kindel valik?', 'lilled'], ['Millal annab Tom kingituse?', 'kohe uksel|uksel'], ['Kus võtab Tom kingad jalast?', 'esikus'], ['Millal ütleb Tom, et peab minema?', 'kõigepealt|kohe alguses'], ['Millest inimestele meeldib rääkida?', 'lastest ja aiast|oma lastest ja aiast'], ['Millal võib Tom öelda „sina”?', 'kui Sandra ütleb talle sina|kui Sandra ütleb sina']]), { task: 'R02' }),
      B.choice('071_p_form', 'Võta kooki või võtke kooki?', 'Tom ja Sandra räägivad. Vali igasse lausesse vorm, mis sobib.', [
        ['Sandra avab ukse: „Tere, Tom! ___ sisse!”', 'Tulge', 'Tulla', 'Tulen'], ['Tom: „Need lilled on ___.”', 'teile', 'teie', 'teid'], ['Sandra: „Kas te soovite ___ või kohvi?”', 'teed', 'tee', 'teega'], ['Ago: „Võtke ka üks tükk ___!”', 'kooki', 'kook', 'koogi'], ['Tom: „Ma ei söö ___, aga kook on väga hea.”', 'liha', 'liha ei', 'lihaga'],
        ['Tom: „Ma lähen laupäeval ___ külla.”', 'Sandrale', 'Sandra', 'Sandras'], ['Sofia: „Eile olin ma Tomi juures ___.”', 'külas', 'külla', 'külast'], ['Tom: „Aitäh ___ eest!”', 'kutse', 'kutset', 'kutsel'],
      ], 'full', 'g_notice'),
      B.transformation('071_p_teie', 'Tom räägib Sandraga.', 'Tom ütles need laused Dmitrile. Nüüd on ta Sandra juures. Muuda lause teie-vormiks.', [
        ['Tule palun tuppa!', 'Teie: …', 'Tulge palun tuppa!'], ['Istu sinna tooli peale!', 'Teie: …', 'Istuge sinna tooli peale!'], ['Kas sa soovid piima?', 'Teie: …', 'Kas te soovite piima?'], ['Kas sul on aed?', 'Teie: …', 'Kas teil on aed?'],
        ['Oota, ma aitan sind!', 'Teie: …', 'Oodake, ma aitan teid!'], ['Sinu kodu on väga ilus.', 'Teie: …', 'Teie kodu on väga ilus.'], ['Tule meile järgmisel laupäeval!', 'Teie: …', 'Tulge meile järgmisel laupäeval!'], ['Aitäh sulle abi eest!', 'Teie: …', 'Aitäh teile abi eest!'],
      ]),
      B.formtext('071_p_visit', 'Tomi päevik.', 'Õhtul kirjutab Tom, kuidas külaskäik läks. Pane sulgudes olev sõna vormi, mida lause vajab.', 'Minu esimene külaskäik', [
        'Täna läksin ma Sandrale [külla] (küla). Ma ostsin poest kolm [lille] (lill) ja [šokolaadi] (šokolaad).',
        '',
        'Sandra ütles: „[Tulge] (tulema) sisse ja võtke [istet] (iste)!” Ta pakkus mulle kohvi, aga ma palusin [teed] (tee).',
        '',
        'Ago näitas mulle pilte oma aiast. Kell seitse ütlesin ma: „Mul on [aeg] (aeg) minna.” Sandra ütles mulle lõpuks „[sina] (sina)”!',
      ], 'g_notice'),
      teach(tag(B.speaking('071_p_survey', 'Küsi kolmelt.', 'Küsi kolmelt inimeselt, kuidas nende kodumaal külla minnakse. Kuula, siis räägi teisele edasi.', ['Kas külla minnakse kutsega või ilma?', 'Mida külaline kaasa toob?', 'Kas kingad võetakse jalast?', 'Mida külalisele pakutakse?'], [60, 120], ['Meil minnakse …', 'Külaline toob …', 'Tema kodumaal …']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib õpetajalt kolm korda; õpetaja vastab iga kord teise maa inimesena. Siis ütleb õpilane, mis oli kõige huvitavam.'),
      teach(B.rolecards('071_p_cards', 'Teine katse: küsi ja vasta.', 'Tom küsib Sofia nõu ja siis vahetate. Kasutage märksõnu. A küsib, B vastab.', 'Oled Tom ja lähed külla. Küsi märksõnade järgi: Kingitus? Mis kell? Kingad? Söök? Kui kaua? Kuidas tänada?', 'Oled Sofia ja tead, kuidas Eestis külas ollakse. Vasta täislausetega. Pärast küsi Tomilt: Kuidas sinu kodumaal on? Mida sulle Eestis meeldib?', ['Mida ma pean kaasa võtma?', 'Mis kell ma võin tulla?', 'Kas ma võtan kingad jalast?'], ['Võta kaasa …', 'Tule natuke pärast …', 'Ütle: „Aitäh kutse eest!”']),
        'Üks-ühele: õpetaja on Sofia. Õpilane küsib kõik kuus märksõna. Võrdle esimese katsega: mida õpilane nüüd oskab? Siis vahetage rollid.'),
    ],
    transfer: [
      B.text('071_t_sit', 'Nüüd oled sina külaline', 'Sinu kolleeg kutsus sind pühapäeval oma vanemate juurde maale. Sa ei tunne neid ja ütled neile „teie”. Sa ei söö liha ja kell viis pead sa lahkuma, sest su buss läheb. Kõigepealt vali kingitus, siis mängid külaskäigu läbi ja lõpuks saadad neile tänukaardi.'),
      tag(B.profiles('071_t_gifts', 'Kellele mis kingitus?', 'Tom aitab sõpradel kingitust valida. Loe, kes on võõrustaja, ja täida laused.', [
        ['Sandra ja Ago', ['neil on suur aed', 'nad armastavad lilli', 'Ago ei söö magusat'], ['Neile sobivad [lilled], sest neile meeldib [aed|nende aed|aiatöö].', 'Šokolaad ei sobi, sest Ago ei söö [magusat].']],
        ['Viktor', ['parandab jalgrattaid', 'tal on maal talu', 'joob ainult teed', 'tal on väga palju tööriistu'], ['Talle sobib hea [tee], sest kohvi ta ei joo.', 'Viktor elab suvel [maal|talus].']],
        ['Jaani pere', ['kaks last', 'Jaanil on kohvik', 'Mia armastab joonistada'], ['Miale sobivad [värvid|pliiatsid], sest ta [joonistab].', 'Jaanile ei ole vaja tuua [kooki], sest ta teeb seda ise.']],
      ], '2'), { level: 3 }),
      teach(tag(B.rolecards('071_t_visit', 'Külaskäik maal.', 'Rääkige 2–3 minutit algusest lõpuni. A on külaline, B on võõrustaja. Siis vahetage rollid.', 'Oled külaline. Ütle „teie”. Anna kingitus. Sa ei söö liha, aga kook sobib. Kiida kodu. Kell viis jäta viisakalt hüvasti.', 'Oled võõrustaja. Võta külaline vastu, kutsu tuppa, paku süüa ja juua. Küsi kaks küsimust: kust ta on ja kuidas talle Eesti meeldib. Palu tal jälle tulla.', ['Need on teile.', 'Aitäh, ma ei söö liha.', 'Teil on väga hubane kodu.', 'Mul on aeg minna.'], ['Tere tulemast! Tulge sisse!', 'Kas te soovite …?', 'Võtke veel!', 'Tulge jälle!']), { task: 'S10', level: 4, main: true }),
        'Üks-ühele: õpetaja on võõrustaja ja pakub meelega liha ja kohvi. Õpilane keeldub viisakalt ja lahkub kell viis. Siis vahetage rollid. Hinda: tervitus, pakkumine, tänu, lahkumine ja teie-vorm.'),
      teach(B.phoneCards('071_t_call', 'Kõne enne külaskäiku.', 'A helistab võõrustajale, sest ta jääb natuke hiljaks. B on võõrustaja. Siis vahetage.',
        'Pühapäeva hommik. Buss jäi ära ja sa jõuad kohale tund aega hiljem.',
        ['A (külaline)', ['Ütle, kes sa oled.', 'Vabanda ja ütle, mis juhtus.', 'Ütle, millal sa jõuad.', 'Küsi, kas midagi on poest vaja.']],
        ['B (võõrustaja)', ['Ütle, et see ei ole probleem.', 'Küsi, kas külaline teab teed.', 'Palu tuua leiba.', 'Ütle, mis kell lõuna on.']], [60, 120]),
        'Üks-ühele: õpetaja on võõrustaja. Õpilane helistab, õpetaja küsib ka üht lisaküsimust.'),
      tag(B.letter('071_t_card', 'Tänukaart maale.', 'Kirjuta kolleegi vanematele kaart, 30–40 sõna, teie-vormis: aitäh, mis meeldis, üks soov.', 'Tere, head võõrustajad!', 'Tervitades', [30, 40]), { task: 'W03' }),
      tag(B.speaking('071_t_record', 'Salvesta: külaline minu kodus.', 'Salvesta kodus 45–60 sekundit: kuidas sina oma külalist vastu võtad.', ['Kes sulle tihti külla tuleb?', 'Mida sa talle ütled uksel?', 'Mida sa pakud?', 'Mida te koos teete?', 'Mida sa ütled, kui külaline lahkub?'], [45, 60], ['Mulle tuleb tihti külla …', 'Ma ütlen: „Tule sisse!”', 'Ma pakun …']), { task: 'S15' }),
      B.rubric('071_t_rubric', 'Hindamine.', 'Õpetaja hindab külaskäiku: iga rida 0–2 punkti.', ['Külaskäigul on algus, pakkumine ja viisakas lõpp.', 'Võõrale kasutatakse teie-vormi: tulge, võtke, kas te soovite.', 'Keeldumine on viisakas: Aitäh, ma ei …', 'Tänukaardil on aitäh, üks detail ja soov.']),
      B.selfcheck('071_t_self', ['Ma saan kuuldust aru kutsest: kes, millal ja kuhu.', 'Ma ütlen: tule sisse, võtke istet, kas soovite teed?', 'Ma keeldun viisakalt ja lahkun viisakalt.', 'Ma räägin külas 2–3 minutit.'], 'Hea külaline'),
    ],
  },

  'a2-072': {
    title: 'Palve ja viisakas soov',
    canDo: 'Ma räägin viisakalt ja palun abi kodus, tööl ja teeninduses (palun + käsk, Kas sa saad …?, Kas te saate …?, Kas ma võin …?), sõbrale ja võõrale erinevalt.',
    discover: [
      B.review('072_d_review', [['Mida sa ütled külas, kui sa kohvi ei joo?', 'a2-071'], ['Mida sa ütled, kui helistad ja ülemust ei ole?', 'a2-062'], 'Keda sa viimati abi palusid?']),
      B.text('072_d_hook', 'Anna sõidab ära', 'Anna sõidab 18. juunil neljaks päevaks oma õe juurde Hiiumaale. Enne seda on tal palju küsida: naaber Viktor peab lilli kastma, Sofia peab laupäeval tööle tulema ja ülemus Eha peab vaba päeva lubama. Kuidas Anna neile räägib? Proovi kõigepealt ise.'),
      tag(B.choice('072_d_test', 'Proovi ise: mis sobib?', 'Anna mõtleb, mida öelda. Reeglit sa veel ei tea. Vali lause, mis sobib.', [
        ['Anna räägib ülemus Ehaga, kellele ta ütleb „teie”.', 'Kas te saate mulle reedel vaba päeva anda?', 'Anna mulle reedel vaba päev!', 'Sa pead mulle vaba päeva andma.'],
        ['Anna räägib sõbranna Sofiaga.', 'Kas sa saad laupäeval minu asemel tööle tulla?', 'Tulge laupäeval tööle, proua!', 'Sa tuled laupäeval tööle.'],
        ['Anna on poes ja ei leia lillekastmise kannu.', 'Vabandust, kas te saate mind aidata?', 'Hei, otsi mulle kann!', 'Kann! Kus?'],
        ['Anna tahab Viktori köögis ühe tooli võtta.', 'Kas ma võin selle tooli võtta?', 'Ma võtan selle tooli.', 'Anna tool siia!'],
        ['Anna on kohvikus ja tahab maksta.', 'Palun arve!', 'Arve siia kohe!', 'Mina pean arvet.'],
        ['Anna ei kuulnud, mida Viktor ütles.', 'Vabandust, palun korrake.', 'Mis? Veel kord!', 'Ma ei taha kuulata.'],
        ['Anna palub bussis võõral inimesel kotti eest ära võtta.', 'Palun võtke oma kott natuke eest.', 'Võta kott ära!', 'Miks su kott siin on?'],
        ['Anna helistab Hiiumaa bussifirmasse.', 'Tere! Ma soovin osta kaks piletit.', 'Andke kaks piletit!', 'Mul on kaks piletit.'],
      ], 'full', 'g_use'), { task: 'G13' }),
      tag(B.reading('072_d_note', 'Anna kirjutab kolm sõnumit.', 'Loe Anna kolm sõnumit kolme minutiga läbi. Vasta igale küsimusele lühidalt.', 'Anna sõnumid',
        'Ehale: Tere, Eha! Mul on üks palve. Mu õel on järgmisel nädalal juubel. Kas te saate mulle reedel, 18. juunil, vaba päeva anda? Laupäeval töötab minu asemel Sofia. Palun andke teada, kas see sobib. Tervitades, Anna\n\nSofiale: Tere, Sofia! Kuidas esimene nädal Kaubahallis läheb? Mul on sulle palve. Kas sa saad laupäeval minu asemel hommikuses vahetuses olla? Kell kaheksast kaheni. Ma aitan sind hea meelega hiljem, kui sul on vaja. Eha on nõus, kui sina oled nõus. Ära ütle kohe „jah”, mõtle enne! Kallistan!\n\nViktorile: Tere, Viktor! Vabandust, et ma kirjutan nii hilja. Ma olen neli päeva ära. Kas te saate mu lilli kasta? Võti on mu postkastis. Palun kastke lilli kaks korda: reedel ja pühapäeval. Suurt lille köögis ärge kastke, see ei taha palju vett. Kas ma võin teile Hiiumaalt midagi tuua? Suur aitäh! Anna',
        [['Mis päeval palub Anna vaba päeva?', 'reedel|18. juunil'], ['Miks ta Hiiumaale sõidab?', 'õel on juubel|õe juubeli pärast'], ['Kellele ütleb Anna „sina”?', 'Sofiale'], ['Mis kell algab hommikune vahetus?', 'kell kaheksa|8'], ['Kus on Anna võti?', 'postkastis'], ['Mitu korda peab Viktor lilli kastma?', 'kaks korda|kaks'], ['Mis lille ei tohi kasta?', 'suurt lille köögis|suurt lille'], ['Mida Anna Viktorilt lõpuks küsib?', 'kas ta võib midagi tuua|kas ta võib talle Hiiumaalt midagi tuua']]), { task: 'R15', fluency: true }),
      tag(B.reading('072_d_ferry', 'Kuidas Hiiumaale saada?', 'Anna vaatab sõiduplaani. Mis buss ja praam talle sobivad? Vasta numbri või kellaajaga.', 'Tallinn – Heltermaa – Kärdla',
        'Buss 1: Tallinn 7.30, praam Rohukülast 9.45, Kärdla 11.20. Hind 17 eurot.\nBuss 2: Tallinn 12.15, praam Rohukülast 14.30, Kärdla 16.05. Hind 17 eurot.\nBuss 3: Tallinn 17.40, praam Rohukülast 20.00, Kärdla 21.30. Hind 19 eurot.\nTagasi esmaspäeval: Kärdla 8.00 ja 15.10.\nPilet tuleb osta ette, bussi juhilt piletit ei saa. Pileti saab osta internetist või bussijaamast. Laps kuni 7 aastat sõidab tasuta. Pensionär maksab pool hinda. Koer võib olla bussis ainult kastis. Rattaga sõit maksab 3 eurot rohkem. Kott peab olema bussi all, suur kott maksab 2 eurot. Rohukülas on sadamas kohvik, praam sõidab poolteist tundi. Tuulega võib praam hilineda, siis ootab buss. Kui sa ei saa sõita, anna teada 24 tundi ette ja saad raha tagasi. Lisainfo telefonil 646 1234.',
        [['Mis kell läheb esimene buss?', '7.30'], ['Mis kell jõuab teine buss Kärdlasse?', '16.05'], ['Kui palju maksab õhtune buss?', '19 eurot|19'], ['Kust praam väljub?', 'Rohukülast'], ['Mis bussiga jõuab Anna enne lõunat?', 'esimesega|buss 1|1'], ['Kuidas Anna saab pileti?', 'ta ostab ette|ostab ette'], ['Kui palju maksab sõit rattaga 1. bussiga?', '20 eurot|20'], ['Mis kell läheb viimane buss esmaspäeval tagasi?', '15.10']]), { task: 'R08' }),
      B.notice('072_d_notice', 'Märka: kuidas paluda?', [
        'Sõbrale: **Palun ava** aken! **Kas sa saad** mind **aidata**?',
        'Võõrale: **Palun avage** aken! **Kas te saate** mind **aidata**?',
        'Luba: **Kas ma võin** siin istuda? **Kas ma tohin** siin pildistada?',
        'Teenindajale: **Palun** üks kohv! **Ma soovin** osta kaks piletit.',
        'Pärast **saad, saate, võin, tohin** tuleb **da**-vorm: aidata, istuda, pildistada.',
        'Vastus: **Hea meelega! Muidugi!** Või: **Kahjuks ei saa, sest …**',
      ], 'full'),
      B.table('072_d_rule', 'Leia reegel.', 'Vaata Anna sõnumeid. Täida tabel: kuidas ütleb Anna seda Sofiale ja kuidas Ehale?', 'Tegusõna, Sofiale, Ehale', [
        'aitama | Kas sa saad mind [aidata]? | Kas te [saate] mind aidata?', 'tulema | Kas sa saad [tulla]? | Kas te saate [tulla]?', 'andma | Palun [anna] teada! | Palun [andke] teada!', 'kastma | Palun [kasta] lilli! | Palun [kastke] lilli!', 'ootama | Palun [oota] mind! | Palun [oodake] mind!', 'ütlema | Palun [ütle] mulle! | Palun [öelge] mulle!', 'tooma | Palun [too] leib! | Palun [tooge] leib!', 'võtma | Palun [võta] post! | Palun [võtke] post!',
      ], 'g_notice'),
      tag(B.vocab('072_d_vocab', 'Palve sõnad.', ['palve — просьба', 'paluma — просить', 'kastma — поливать', 'luba — разрешение', 'tohtima — сметь, иметь право', 'kolleeg — коллега', 'postkast — почтовый ящик', 'aitama — помогать', 'naaber — сосед', 'võti — ключ']), { topic: ['kastma'] }),
      B.transformation('072_d_again', 'Proovi uuesti.', 'Nüüd tead reeglit. Sofia palub otse. Ütle sama viisakalt.', [
        ['Too mulle see kast!', 'Kas sa saad …?', 'Kas sa saad mulle selle kasti tuua?'], ['Oodake siin natuke!', 'Palun …', 'Palun oodake siin natuke!'], ['Ma istun siia.', 'Kas ma võin …?', 'Kas ma võin siia istuda?'], ['Kirjutage mulle homme!', 'Kas te saate …?', 'Kas te saate mulle homme kirjutada?'],
        ['Ma tahan kaks piletit!', 'Ma soovin …', 'Ma soovin kaks piletit.'], ['Aidake mind!', 'Kas te saate …?', 'Kas te saate mind aidata?'], ['Hoia ust lahti!', 'Palun …', 'Palun hoia ust lahti!'], ['Ma pildistan siin.', 'Kas ma tohin …?', 'Kas ma tohin siin pildistada?'],
      ]),
      teach(tag(B.speaking('072_d_tell', 'Keda sa palud?', 'Kelle käest sa abi küsid? Räägi kaks korda, teisel korral kiiremini.', ['Keda sa kodus tihti palud?', 'Keda sa palud tööl?', 'Mis palve on sulle eesti keeles raske?', 'Kas sa ütled võõrale „teie” või „sina”?', 'Kes sind viimati abi palus?'], [60, 120], ['Kodus ma palun …', 'Tööl ma küsin: „Kas te saate …?”', 'Mulle on raske …']), { task: 'S11', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale kaks korda, teisel korral kiiremini. Õpetaja küsib ainult: „Ja siis?”'),
    ],
    practice: [
      B.wordorder('072_p_order', 'Pane palve kokku.', 'Sofia harjutab tööle minnes. Pane sõnad lauseks õiges järjekorras.', ['Kas te saate mulle poe kaarti näidata?', 'Kas ma võin täna veidi varem minna?', 'Palun pange kaup riiulile.', 'Kas sa saad selle kasti lattu viia?', 'Palun helistage mulle pärast lõunat.', 'Ma soovin seda särki proovida.', 'Kas ma tohin siin oma jope jätta?', 'Palun andke mulle üks kott.'], 'half', 'g_vocab'),
      teach(tag(B.adsmatch('072_p_signs', 'Eksaminurk: Kaubahalli sildid.', 'Sofia esimene nädal Kaubahallis. Mis silt sobib inimesele? Kirjuta täht. Silt võib sobida kahele.', [
        ['A. Peauks', 'Jalgrattad palun maja ette, poodi rattaga ei tohi. Rattaparkla on tasuta ja seal on ka kaamera. Koertega palun poodi mitte tulla. Koera võib jätta ukse kõrvale, seal on vesi ja vari.'],
        ['B. Kassa 3', 'Sellest kassast saab maksta ainult kaardiga. Sularahaga saab maksta kassades 1 ja 2. Palun ärge unustage tšekki, ilma selleta ei saa kaupa tagasi tuua.'],
        ['C. Riiete osakond', 'Proovikabiinid on teisel korrusel, lifti kõrval. Kabiini võib võtta korraga viis asja. Palun ärge sööge ega jooge kabiinis. Kui suurus ei sobi, küsige müüjalt.'],
        ['D. Infolaud', 'Kas te kaotasite midagi? Kas teie laps on kadunud? Palun küsige abi meie infolauast. Avatud iga päev kell 9–20. Leitud asjad on meil kuu aega.'],
        ['E. Tagastamine', 'Kauba saab tagasi tuua 14 päeva jooksul. Palun võtke kaasa tšekk ja pakend. Raha saate kohe kätte. Toidu eest raha tagasi ei saa.'],
        ['F. Lao uks', 'Ainult töötajatele! Võõrastel on ladu keelatud. Kui vajate abi, helistage kella. Keegi tuleb teie juurde kahe minuti jooksul.'],
      ], [
        ['Sa tahad oma jalgratta kuhugi panna.', 'A'], ['Sul ei ole sularaha, on ainult kaart.', 'B'], ['Sa tahad proovida kolme särki.', 'C'], ['Sinu laps ei ole enam sinu kõrval.', 'D'],
        ['Sa ostsid lambi, aga see ei meeldi sulle.', 'E'], ['Sa tahad vaadata, mis on lao taga, aga sa ei ole töötaja.', 'F'], ['Sinu koer on kaasas.', 'A'], ['Sa unustasid kuhugi oma kindad.', 'D'], 
      ]), { task: 'R07', harno: 'R3' }),
        'Nagu Harno A2 lugemise 3. osas: sildid ja teated. Õpilane loeb ise, ilma abita; aeg umbes 8 minutit. Üks punkt õige vastuse eest.'),
      tag(B.choice('072_p_phrases', 'Mida öelda Kaubahallis?', 'Sofia esimene nädal. Loe iga olukorda rahulikult ja vali kolmest lausest see, mis sobib.', [
        ['Klient ütleb Sofiale: „Aitäh, te aitasite mind väga!” Mida Sofia vastab?', 'Pole tänu väärt.', 'Head isu!', 'Palun korrake.'],
        ['Sofia astub kliendile kogemata jala peale. Mida ta ütleb?', 'Oi, vabandust!', 'Palju õnne!', 'Tere tulemast!'],
        ['Klient otsib lampe ja näeb töötajat. Mida klient ütleb?', 'Vabandust, kas te saate öelda, kus lambid on?', 'Head aega, lambid!', 'Mulle ei meeldi lambid.'],
        ['Kolleeg Anna sõidab homme puhkusele Hiiumaale. Mida Sofia talle soovib?', 'Head reisi!', 'Jõudu tööle!', 'Terviseks!'],
        ['Kliendil on täna sünnipäev, ta ütleb seda ise. Mida Sofia ütleb?', 'Palju õnne!', 'Kahjuks ei saa.', 'Kohtumiseni!'],
        ['Kell on kaks, Sofia vahetus sai läbi ja kolleegid jäävad tööle. Mida ta ütleb?', 'Head aega, jõudu!', 'Tere hommikust!', 'Head uut aastat!'],
        ['Telefon heliseb, helistaja küsib Ehat. Eha ei ole kohal. Mida Sofia ütleb?', 'Kahjuks ei ole ta praegu siin.', 'Jah, ma olen Eha.', 'Ma ei taha rääkida.'],
        ['Vana proua palub abi, sest kott on raske. Mida Sofia vastab?', 'Hea meelega aitan!', 'Kas te olete haige?', 'See ei ole minu kott.'],
      ], 'full', 'g_vocab'), { task: 'R12' }),
      B.formtext('072_p_chat', 'Viktor vastab Annale.', 'Viktor ja Anna kirjutavad. Pane sulgudes olev tegusõna vormi, mida lause vajab.', 'Lilled ja võti', [
        'Tere, Anna! Muidugi ma [saan] (saama) sinu lilli [kasta] (kastma). Aga ütle mulle palun „sina”, ma ei ole nii vana! Kas ma [võin] (võima) akna ka lahti teha?',
        '',
        'Tere, Viktor! Aitäh! Muidugi, aga palun [pane] (panema) see õhtul kinni. Kas sa [saad] (saama) ka minu posti postkastist [võtta] (võtma)?',
        '',
        'Hea meelega. Ära [muretse] (muretsema)! [Sõida] (sõitma) rahulikult.',
      ], 'g_notice'),
      B.errorfix('072_p_fix', 'Sofia viis viga.', 'Sofia räägib nagu vene keeles. Igas lauses on üks viga. Kirjuta palve õigesti.', [
        ['Kas te saate mind aitama?', 'Kas te saate mind aidata?'], ['Kas ma võin siin istuma?', 'Kas ma võin siin istuda?'], ['Palun tule sisse, proua Eha!', 'Palun tulge sisse, proua Eha!'], ['Mina palun sinu abi kastis.', 'Ma palun sinult abi kastiga.|Ma palun sinu abi kastiga.'],
        ['Kas sa saad mulle võti andma?', 'Kas sa saad mulle võtme anda?'], ['Palun ütle mind, kus on ladu.', 'Palun ütle mulle, kus ladu on.|Palun ütle mulle, kus on ladu.'], ['Kas ma tohin võtan seda tooli?', 'Kas ma tohin seda tooli võtta?'], ['Ma küsin sind aidata.', 'Ma palun sind aidata.|Ma palun, et sa aitad.'],
      ]),
      tag(B.reading('072_p_letter', 'Eha kiri töötajatele.', 'Eha saatis töötajatele kirja. Mis pealkiri sobib osale? Vasta ka teistele küsimustele.', 'Head kolleegid!',
        'Esimene osa. Järgmisel nädalal on meil väga kiire, sest kolmapäeval on jaanipäev ja poes on palju inimesi. Palun tulge tööle kümme minutit varem. Kas te saate lõuna ajal kordamööda süüa? Siis on kassas alati keegi.\n\nTeine osa. Anna on 18. juunist neli päeva puhkusel. Tema asemel töötab Sofia. Ta on meil uus, palun aidake teda. Kui ta küsib, siis vastake aeglaselt. Sofia, palun küsi kohe, kui sa millestki aru ei saa!\n\nKolmas osa. Klientidele öelge alati „teie”. Kui te ei tea vastust, siis ärge öelge „ei tea”. Öelge: „Hetk, palun, ma küsin kolleegilt.” Palun ärge rääkige kolleegidega telefonis, kui klient on teie ees.\n\nNeljas osa. 23. juunil on pood avatud kella kolmeni. Kas keegi saab sel päeval hommikul kella kaheksast töötada? Palun kirjutage mulle reedeks. Suur aitäh kõigile! Eha',
        [['Mis pealkiri sobib esimesele osale: „Kiire nädal” või „Uus kolleeg”?', 'Kiire nädal'], ['Mis pealkiri sobib teisele osale: „Klientidega” või „Uus kolleeg”?', 'Uus kolleeg'], ['Mis pealkiri sobib kolmandale osale: „Klientidega” või „Puhkus”?', 'Klientidega'], ['Mis pealkiri sobib neljandale osale: „Jaanipäeva aeg” või „Lõuna”?', 'Jaanipäeva aeg'], ['Kui palju varem peab tööle tulema?', 'kümme minutit|10 minutit'], ['Kes töötab Anna asemel?', 'Sofia'], ['Mida öelda, kui sa ei tea vastust?', 'Hetk, palun, ma küsin kolleegilt|ma küsin kolleegilt'], ['Mis kell läheb pood 23. juunil kinni?', 'kell kolm|kolm|15']]), { task: 'R09' }),
      tag(B.listening('072_p_eha', 'Eha vastab.', 'Eha helistab Annale ja Sofiale. Kuula kaks korda, kirjuta lünka 1–2 sõna.', [
        'Eha: Tere, Anna! Eha siin. Sain sinu sõnumi. Reede sobib, aga mul on ka sulle üks palve.',
        'Anna: Tere, Eha! Aitäh! Mis palve see on?',
        'Eha: Kas sa saad enne ärasõitu kõik lambid üle lugeda? Mul on neljapäevaks arvu vaja.',
        'Anna: Hea meelega. Kas ma tohin kolmapäeval natuke varem tulla? Siis on poes vaikne.',
        'Eha: Muidugi, tule kell seitse. Kas Sofia on seal? Palun anna talle telefon.',
        'Sofia: Tere, Eha! Sofia kuuleb.',
        'Eha: Tere, Sofia! Kas sa tõesti saad laupäeval hommikul tulla?',
        'Sofia: Jah, saan. Kas te saate mulle öelda, kes kassas on?',
        'Eha: Kassas on Tiit. Palun võtke kaasa oma töösärk, see on vajalik. Võti on minu laua sahtlis.',
        'Sofia: Selge. Aitäh!',
      ], ['Eha lubab Annale vaba päeva [reedel|reede].', 'Anna peab üle lugema [lambid].', 'Eha vajab arvu [neljapäevaks].', 'Anna tuleb varem tööle kell [seitse|7].', 'Laupäeval on kassas [Tiit].', 'Sofia peab kaasa võtma oma [töösärgi|töösärk].', 'Võti on Eha laua [sahtlis].']), { task: 'L04' }),
      teach(tag(B.rolecards('072_p_neighbour', 'Viisakas naaber.', 'A kolib ja palub naabrilt abi. B on naaber ja ütleb ühele palvele „ei”.', 'Sa kolid. Palu naabrilt kolm asja: ukse lahti hoidmine, tool laenuks, abi raske kastiga.', 'Oled naaber ja sa ei tunne teda hästi. Kahele palvele vasta „jah”. Ühele vasta „ei” ja ütle põhjus.', ['Vabandust, kas te saate …?', 'Kas ma võin …?', 'Suur aitäh!'], ['Hea meelega!', 'Kahjuks ei saa, sest …', 'Pole tänu väärt.']), { task: 'S13', level: 3 }),
        'Üks-ühele: õpetaja on naaber ja keeldub ühe palve puhul. Õpilane jätkab viisakalt. Siis vahetage rollid.'),
    ],
    transfer: [
      B.text('072_t_sit', 'Vaata pilti', 'Vaata pilti: Anna ja Viktor on kortermaja koridoris. Anna palub Viktoril lilli kasta. Nüüd on sinu kord. Sa sõidad nädalaks ära. Kes aitab sind kodus, tööl ja õues?'),
      teach(tag(B.ideaCard('072_t_who', 'Kes mida teeb?', 'Te sõidate koos nädalaks ära. Leppige kokku, keda te mida palute.', 'Te olete naabrid ja sõidate koos nädalaks ära. Kodus ja tööl on vaja abi. Teie tuttavad on: naaber Viktor (pensionär), sõbranna Sofia, ülemus Eha, võõras noor naaber.',
        ['lilled', 'kass', 'post', 'vaba päev', 'auto parkla', 'võti'], 'Keda te palute ja mida te talle ütlete?'), { level: 4, main: true }),
        'Üks-ühele: õpetaja on teine naaber. Õpilane teeb ettepanekuid, õpetaja vaidleb natuke vastu („Eha on ülemus, kuidas sa seda ütled?”). Lõpus ütleb õpilane kolm palvet täislausetega. Hinda: sina / teie, palve vorm, kas kokkulepe sündis.'),
      teach(B.phoneCards('072_t_call', 'Kõne korteriomanikule.', 'A elab üürikorteris ja pesumasin ei tööta. B on korteriomanik. Siis vahetage.',
        'Sa elad üürikorteris. Täna hommikul läks pesumasin katki ja köögis on vesi põrandal.',
        ['A (üürnik)', ['Ütle, kes sa oled.', 'Selgita probleemi.', 'Palu saata meister.', 'Küsi, millal ta tuleb.']],
        ['B (korteriomanik)', ['Küsi, mis juhtus.', 'Küsi, kas vesi on kinni pandud.', 'Paku üks aeg.', 'Palu võti jätta naabrile.']], [60, 120]),
        'Üks-ühele: õpetaja on korteriomanik ja räägib alguses kiiresti. Õpilane palub korrata ja küsib aega.'),
      tag(B.writing('072_t_other', 'Sama palve teisele.', 'Sa palud võõralt naabrilt lillede kastmist ja posti. Kirjuta 9–11 lauset teie-vormis.', [9, 11], ['palun', 'kas te saate', 'aitäh', 'võti'], 3), { task: 'W12' }),
      tag(B.speaking('072_t_record', 'Salvesta: pilt ja minu palve.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: pilt ja sinu palve naabrile.', ['Kes on pildil ja kus nad on?', 'Mida Anna Viktorile ulatab?', 'Mida Anna palub?', 'Keda sina tavaliselt palud?', 'Mida sa talle ütled?'], [45, 60], ['Pildil on …', 'Anna palub, et …', 'Mina palun …']), { task: 'S06' }),
      B.rubric('072_t_rubric', 'Hindamine.', 'Õpetaja hindab palveid: iga rida 0–2 punkti.', ['Sina ja teie on õigesti valitud.', 'Palve vorm on õige: kas te saate + da-vorm, palun + käsk.', 'Kokkuleppes on kolm täpset palvet.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('072_t_self', ['Ma loen sõnumist, kes mida palub.', 'Ma ütlen: Kas sa saad …? Kas te saate …? Kas ma võin …?', 'Ma palun sõbrale ja võõrale erinevalt.', 'Ma vastan: Hea meelega! Kahjuks ei saa, sest …'], 'Palve on öeldud'),
    ],
  },

  'a2-073': {
    title: 'Nõustumine ja keeldumine',
    canDo: 'Ma saan kuuldust aru, kes tuleb ja kes ei tule, ja kirjutan 50–70-sõnalise vastuse: nõustun või keeldun viisakalt, ütlen põhjuse sõnaga „sest” ja pakun teist aega.',
    discover: [
      B.review('073_d_review', [['Mida Anna Viktorilt palus?', 'a2-072'], ['Kuidas sa ütled sõbrale, et sa jõudsid eile bussiga hilja koju?', 'a2-059'], 'Millal sa viimati kellelegi „ei” ütlesid?']),
      B.text('073_d_hook', 'Viktori kutse', 'Viktor kutsub kõik sõbrad ja sugulased kolmapäeval, 23. juunil, oma tallu jaanipäevale. Rong Aegviidusse, seal ootab ta auto juures kell 17.30. Tema telefonis on täna hommikul seitse häälsõnumit. Kes tuleb? Kes ei tule? Kes ei tea veel?'),
      teach(tag(B.examListen('073_d_msgs', 'Eksaminurk: seitse häälsõnumit.', 'Viktor kuulab oma telefoni. Kuula iga sõnumit kaks korda ja vali õige vastus.', 'choice', [
        'Sofia: Tere, onu Viktor! Muidugi tulen! Ma lõpetan kolmapäeval töö kell kaks ja siis tulen rongiga. Kas ma võin midagi kaasa võtta? Ma teen hea meelega salatit, kartulisalat on mul alati hästi välja tulnud. Palun kirjuta mulle, kui on vaja midagi muud.',
        'Markus: Tere, Viktor! Aitäh kutse eest, aga kahjuks ma ei saa tulla, sest ma olen sel nädalal vanemate juures Pärnus. Mu isal on seal suur töö ja ma lubasin teda aidata. Äkki saame kokku juuli alguses? Ma tulen siis hea meelega talusse aitama.',
        'Anna: Tere, Viktor! Ma tulen reisilt esmaspäeval tagasi, nii et kolmapäeval olen ma vaba. Tulen hea meelega! Kas ma võin Bruno kaasa võtta? Ta on väga viisakas koer ja ei tee kassile midagi. Kui see ei sobi, jätan ta naabri juurde.',
        'Jaan: Tere, onu! Täna ma veel ei tea. Kolmapäeval on kohvikus palju tööd, võib-olla sulen kell kaheksa. Siis jõuame Kadri ja lastega alles hilja, võib-olla kella kümneks. Kas see sobib sulle? Ma annan esmaspäeval kindlasti teada.',
        'Olga: Tere, Viktor! Suur aitäh! Kahjuks ma ei saa, sest mu lapsed on haiged. Arst ütles, et nad peavad kodus olema veel nädal aega. Mul on väga kahju. Palun tervita kõiki. Järgmisel aastal tuleme kindlasti.',
        'Tom: Tere, Viktor! Siin on Tom, Sofia sõber. Aitäh! Ma tulen hea meelega, aga mul ei ole autot. Sofia ütles, et rong sõidab Aegviidusse, aga kuidas sealt edasi saab? Kas Aegviidu jaamast saab kuidagi talu juurde? Palun helista mulle õhtul pärast kuut, sest päeval olen ma tööl ja ei saa telefoni vaadata. Aitäh juba ette!',
        'Dmitri: Tere! Ma töötan kolmapäeval õhtuni, kella üheksani. Aga neljapäeval on mul vaba päev. Siis saan bussiga tulla. Kas sobib, kui ma tulen neljapäeva hommikul ja aitan koristada? Ma toon ka kala, mu vend käis eile merel.',
      ], [
        ['Mida Sofia kaasa toob?', 'salatit', 'kooki', 'liha'], ['Miks Markus ei tule?', 'Ta on Pärnus.', 'Ta on haige.', 'Ta on tööl.'], ['Keda Anna kaasa võtta tahab?', 'oma koera', 'oma õde', 'oma ülemust'], ['Kas Jaan tuleb?', 'Ta ei tea veel.', 'Jah, kindlasti.', 'Ei, ta ei tule.'],
        ['Miks Olga ei tule?', 'Lapsed on haiged.', 'Tal on töö.', 'Ta on Soomes.'], ['Mis on Tomi probleem?', 'Tal ei ole autot.', 'Ta ei tea kuupäeva.', 'Tal ei ole raha.'], ['Millal Dmitri tulla saab?', 'neljapäeva hommikul', 'kolmapäeva õhtul', 'järgmisel aastal'],
      ]), { task: 'L01', harno: 'L1' }),
        'Nagu Harno A2 kuulamise 1. osas: seitse lühikest sõnumit, kolm valikut, kuuleb kaks korda; õpilane teeb ise, aeg umbes 8 minutit. Üks punkt õige vastuse eest.'),
      B.notice('073_d_notice', 'Märka: jah, ei ja teine aeg', [
        'Jah: **Muidugi! Hea meelega! Sobib!**',
        'Ei: **Kahjuks ma ei saa**, **sest** mul on trenn.',
        'Võib-olla: **Ma ei tea veel. Ma annan homme teada.**',
        'Teine aeg: **Aga kas reede sobib? Äkki saame pühapäeval kokku?**',
        '**ei saa** + da-vorm: ma ei saa **tulla**. Aga: ma **pean** + ma-vorm: ma pean **töötama**.',
        '**sest** + terve lause: …, sest ma **töötan** õhtuni.',
      ], 'full'),
      B.categorize('073_d_sort', 'Jah, ei või ei tea?', 'Viktor kirjutab sõnumid paberile. Pane iga lause õigesse rühma.', [
        ['jah', ['Sobib, olen kohal.', 'Tulen väga hea meelega.', 'Muidugi aitan!', 'Jah, see aeg on mulle hea.']],
        ['ei', ['Kahjuks ma ei jõua.', 'Täna mul kahjuks ei sobi.', 'Mul on kahju, aga ma ei saa.', 'Sel nädalal ma tõesti ei saa.']],
        ['ei tea veel', ['Annan homme teada.', 'Võib-olla, kui ma jõuan.', 'Pean enne Kadrilt küsima.', 'Veel ei tea, vaatan kalendrit.']],
      ], 'full', 'g_vocab'),
      tag(B.vocab('073_d_vocab', 'Vastamise sõnad.', ['nõus — согласен', 'vastus — ответ', 'kahjuks — к сожалению', 'vaba — свободный', 'sobima — подходить', 'jõudma — успевать', 'põhjus — причина', 'kokku saama — встречаться', 'äkki — может быть, вдруг', 'jaanipäev — Иванов день']), { topic: ['jaanipäev'] }),
      tag(B.listening('073_d_call', 'Sofia helistab tagasi.', 'Viktor ja Sofia räägivad telefonis. Kuula kaks korda, vasta 1–2 sõnaga.', [
        'Viktor: Tere, Sofia! Sain sinu sõnumi. Aitäh salati eest juba ette! Aga mul on sulle üks palve.',
        'Sofia: Tere, onu! Mis palve?',
        'Viktor: Kas sa saad teisipäeval juba tulla ja mind aidata? Maja on vaja korda teha.',
        'Sofia: Kahjuks ei saa, sest teisipäeval on mul õhtune vahetus. Aga esmaspäeval olen vaba.',
        'Viktor: Esmaspäeval ei ole mina kodus, olen linnas rattapoes. Äkki kolmapäeva hommikul?',
        'Sofia: Kolmapäeva hommikul olen tööl, ma lõpetan alles kell kaks. Aga ma saan tulla varasema rongiga, kell kolm.',
        'Viktor: Sobib! Siis tuleb Anna ka. Võtke kaasa kummikud, sest maal on märg.',
        'Sofia: Hästi. Ja kas sa saad Tomi ka jaamast peale võtta? Ta ei tea teed.',
        'Viktor: Muidugi. Ütle talle: kell 17.30, jaama ees. Ära unusta oma salatit!',
      ], ['Mida Viktor Sofialt palub? [aidata|tulla aitama|maja korda teha]', 'Miks Sofia teisipäeval ei saa? [õhtune vahetus|tal on õhtune vahetus]', 'Kus on Viktor esmaspäeval? [linnas|rattapoes]', 'Mis kell Sofia kolmapäeval töö lõpetab? [kaks|2|14]', 'Mida peab kaasa võtma? [kummikud]', 'Mis kell võtab Viktor Tomi peale? [17.30|pool kuus]']), { task: 'L03' }),
      B.wordforms('073_d_forms', 'Kahjuks ei.', 'Viktori külalised ütlevad „ei”. Kirjuta tegusõna eitav vorm.', [
        ['ma saan', 'täna: ma …', 'ma ei saa'], ['see sobib', 'täna: see …', 'see ei sobi'], ['ma jõuan', 'täna: ma …', 'ma ei jõua'], ['nad tulevad', 'täna: nad …', 'nad ei tule'], ['ma sain', 'eile: ma …', 'ma ei saanud'], ['see sobis', 'eile: see …', 'see ei sobinud'], ['me tuleme', 'täna: me …', 'me ei tule'], ['ma tahan', 'täna: ma …', 'ma ei taha'],
      ], 'half', 'g_notice'),
      tag(B.writing('073_p_fast', 'Kaheksa minutit: minu „ei”.', 'Kirjuta 8 minutit järjest: millal on „ei” sulle raske? Ära peatu, ära paranda.', [8, 10], ['kahjuks', 'sest', 'raske', 'ütlen'], 2), { task: 'W06', fluency: true }),
      teach(tag(B.speaking('073_d_say', 'Jah, ei, võib-olla.', 'Õpetaja kutsub sind viis korda. Vasta kiiresti: jah, ei koos põhjusega, ei tea veel.', ['Kas tuled laupäeval kinno?', 'Kas aitad mul homme kasti tõsta?', 'Kas tuled minu sünnipäevale?', 'Kas sul on pühapäeval aega jalutada?', 'Kas sa saad mulle oma raamatut laenata?'], [60, 90], ['Hea meelega!', 'Kahjuks ma ei saa, sest …', 'Ma ei tea veel.']), { fluency: true }),
        'Üks-ühele: õpetaja küsib kiiresti, õpilane vastab kohe. Korrake teises järjekorras.'),
    ],
    practice: [
      tag(B.gaps('073_p_ei', 'Tulla või tulema?', 'Viktori külalised räägivad. Pane lünka üks tegusõna. Kolm sõna jääb üle.', ['Kahjuks ma ei saa kolmapäeval [tulla].', 'Ma pean sel õhtul kaua [töötama].', 'Kas sa saad mind jaamas [oodata]?', 'Ma ei jõua nii vara [ärgata].', 'Ma ei saa, sest ma pean last [hoidma].', 'Kas sa tahad meiega kaasa [sõita]?'], ['tulla', 'tulema', 'töötama', 'töötada', 'oodata', 'ootama', 'ärgata', 'hoidma', 'sõita'], 'full', 'g_notice'), { task: 'G08' }),
      B.text('073_p_note', 'Viktori sõnum kõigile', 'Jaanipäev algab kolmapäeval kell kuus. Tooge endale kummikud ja soe jope. Söögi teeb Kadri, jookide eest vastutab Jaan. Lõke läheb põlema kell kümme. Telgi võib panna aeda, sest maja on väike ja magada saab seal ainult neli inimest. Tagasi linna saab neljapäeva hommikul kell üheksa.'),
      tag(B.truefalse('073_p_tf', 'Mida Viktor kirjutas?', 'Viktor saatis kõigile pika sõnumi. Loe seda ja otsusta: õige või vale?', [
        ['Pidu algab kell kuus õhtul.', true], ['Kadri toob joogid.', false], ['Lõke läheb põlema kell kümme.', true], ['Majas saavad kõik magada.', false], ['Telgi saab panna aeda.', true], ['Tagasi saab alles reedel.', false], ['Kaasa tuleb võtta soe jope.', true], ['Viktor teeb kogu söögi ise.', false],
      ], 'full', 'g_read'), { task: 'R06' }),
      B.adsmatch('073_p_ads', 'Mida veel teha jaanipäeval?', 'Tom ja sõbrad vaatavad linna kuulutusi. Mis kellelegi sobib? Kirjuta täht.', [
        ['A. Jaanituli Pirital', 'Kolmapäeval kell 19–24 muusika, tants ja suur lõke. Tasuta. Rongiga ei saa, buss nr 1 sõidab iga 15 minuti järel.'],
        ['B. Vabaõhumuuseum', 'Kolmapäeval kell 15–22 vanad mängud ja rahvatants. Pilet 12 eurot, lapsed tasuta. Oma toit on lubatud.'],
        ['C. Kohvik Pann', 'Neljapäeval kell 12–15 jaanipäeva lõuna. Salat ja kala 14 eurot. Palun broneeri laud ette.'],
      ], [
        ['Tom ei taha raha kulutada.', 'A'], ['Sofia tahab näha, kuidas vanasti tantsiti.', 'B'], ['Jaan tahab kolmapäeval õhtul ainult muusikat kuulata.', 'A'], ['Olga tahab päeval lastega minna.', 'B'], ['Dmitri on neljapäeval vaba ja tahab süüa.', 'C'], ['Markus peab laua enne ära broneerima.', 'C'], ['Lucía tahab oma võileivad kaasa võtta.', 'B'], ['Tom tahab bussiga randa sõita.', 'A'],
      ], 'g_vocab'),
      tag(B.listening('073_p_times', 'Rongid ja ajad.', 'Tom kuulab jaama teadet. Kuula kaks korda ja kirjuta aeg või number.', [
        'Teadustaja: Tähelepanu! Kolmapäeval, kahekümne kolmandal juunil, sõidavad rongid Aegviidusse teistmoodi.',
        'Teadustaja: Hommikune rong väljub kell kaheksa kümme, teiselt platvormilt. Päevane rong väljub kell kolmteist viiskümmend.',
        'Teadustaja: Pärastlõunane rong väljub kell kuusteist kakskümmend, kolmandalt platvormilt, ja jõuab Aegviidusse kell seitseteist viisteist.',
        'Teadustaja: Viimane rong väljub kell kakskümmend üks null viis. Pilet Tallinnast Aegviidusse maksab viis eurot kakskümmend senti. Jalgratas sõidab tasuta.',
      ], ['Hommikune rong väljub kell [8.10|kaheksa kümme].', 'Hommikune rong läheb platvormilt [kaks|2|teiselt].', 'Päevane rong väljub kell [13.50|kolmteist viiskümmend].', 'Pärastlõunane rong väljub kell [16.20|kuusteist kakskümmend].', 'See rong jõuab kohale kell [17.15|seitseteist viisteist].', 'Viimane rong väljub kell [21.05|kakskümmend üks null viis].', 'Pilet maksab [5,20|viis eurot kakskümmend senti|5.20] eurot.', 'Jalgratas sõidab [tasuta].']), { task: 'L10' }),
      B.dictation('073_p_dict', 'Viktor loeb oma märkmed.', 'Viktor loeb oma märkmed telefonis ette. Kuula ja kirjuta iga lause täpselt üles.', ['Markus ei saa tulla, sest ta on Pärnus.', 'Sofia tuleb varasema rongiga.', 'Jaan ei tea veel, millal ta jõuab.', 'Olga lapsed on kahjuks haiged.', 'Dmitri tuleb neljapäeva hommikul.', 'Võtke kaasa kummikud ja soe jope.', 'Anna toob Hiiumaalt leiba.', 'Tom mängib õhtul kitarri.']),
      tag(B.writing('073_p_join', 'Üks lause kahest.', 'Markus ei tule. Ta on Pärnus. Ühenda nii kuus korda kaks lauset: sest, aga.', [9, 10], ['sest', 'aga'], 2), { task: 'W09', level: 2 }),
      teach(tag(B.rolecards('073_p_invite', 'Kutse ja keeldumine.', 'A kutsub kolm korda, B keeldub ja pakub teist aega. Leppige aeg kokku.', 'Sa tahad minna: kinno reedel, ujuma laupäeval, jalutama pühapäeval. Kutsu sõpra. Küsi, millal tal aega on.', 'Reedel oled tööl. Laupäeval sõidad Tartusse. Pühapäeva hommikul oled vaba. Keeldu viisakalt ja ütle põhjus.', ['Kas sa tuled …?', 'Aga kas … sobib?', 'Hästi, siis pühapäeval!'], ['Kahjuks ma ei saa, sest …', 'Äkki …?', 'Sobib!']), { task: 'S12', level: 3 }),
        'Üks-ühele: õpetaja kutsub, õpilane keeldub kaks korda ja pakub ise teist aega. Siis vahetage rollid.'),
    ],
    transfer: [
      B.text('073_t_sit', 'Nüüd vastad sina', 'Viktor kutsus ka sind jaanipäevale. Sa saad tulla alles õhtul, sest sul on tööl vahetus. Kõigepealt kuulad, mida Viktor külalistele ütleb. Siis lepid sõbraga kokku, kes mida toob, ja kirjutad Viktorile vastuse.'),
      tag(B.examListen('073_t_list', 'Viktori plaan.', 'Viktor räägib Kadriga, kes mida toob. Kuula kaks korda, ühenda inimene ja asi.', 'match', [
        'Kadri: Tere, Viktor! Kadri siin. Kas sa tead juba, kes mida toob?',
        'Viktor: Tere, Kadri! Jah, kirjutan kohe. Sofia teeb kartulisalatit, ta ise pakkus seda.',
        'Kadri: Hea. Ja Anna? Ta teeb alati head kooki.',
        'Viktor: Ei, Anna ei jõua kooki teha, sest ta tuleb alles reisilt. Ta toob Hiiumaalt leiba.',
        'Kadri: Kes siis koogi teeb? Mina võin teha.',
        'Viktor: Aitäh, sina teed koogi. Jaan toob joogid, tal on kohvikus palju.',
        'Kadri: Ja Tom? Kas ta teab, mida tuua?',
        'Viktor: Tom küsis ja ma ütlesin: too kitarr, kui sul on! Ta mängib hästi. Dmitri tuleb järgmisel päeval ja toob kala.',
        'Kadri: Väga hea. Kas sa ise midagi ei tee?',
        'Viktor: Mina teen lõkke ja sauna!',
      ], [
        ['Sofia', 'kartulisalat'], ['Anna', 'Hiiumaa leib'], ['Kadri', 'kook'], ['Jaan', 'joogid'], ['Tom', 'kitarr'], ['Dmitri', 'kala'],
      ]), { task: 'L09', level: 3 }),
      teach(tag(B.ideaCard('073_t_agree', 'Mis meie toome?', 'Te lähete koos Viktori juurde. Leppige kokku, mida ja millal te teete.', 'Te lähete koos jaanipäevale. Viktor palus tuua midagi süüa. Üks teist saab tulla ainult õhtul.',
        ['salat', 'kook', 'rong või buss', 'mis kell', 'kummikud', 'kingitus Viktorile'], 'Mida te toote ja mis kell te sõidate?'), { level: 3 }),
        'Üks-ühele: õpetaja on sõber ja keeldub vähemalt ühest ettepanekust põhjusega. Õpilane pakub teist võimalust.'),
      B.planning('073_t_plan', 'Enne kirjutamist.', 'Tee vastuse jaoks märkmed. Kirjuta iga küsimuse juurde paar sõna.', ['Mille eest sa tänad?', 'Kas sa tuled? Millal?', 'Miks sa ei saa varem tulla?', 'Mida sa kaasa võtad?', 'Mida sa Viktorilt küsid?']),
      tag(B.examWriting('073_t_reply', 'Vastus Viktorile.', 'Vasta Viktori kutsele 50–70 sõnaga. Kirjuta kõigist neljast punktist.', 'vastus', {
        situation: 'Viktor kutsub sind 23. juunil jaanipäevale. Tööl on sul vahetus kella kuueni. Rong Aegviidusse läheb kell seitse.',
        points: ['Täna kutse eest.', 'Ütle, et sa tuled hiljem ja miks.', 'Paku, mida sa kaasa võtad.', 'Küsi, kuidas sa jaamast talu juurde saad.'],
        words: [50, 70], opening: 'Tere, Viktor!', closing: 'Kohtumiseni!',
      }), { level: 4, main: true }),
      tag(B.letter('073_t_friend', 'Sama kutse, teine vastus.', 'Sinu sõber ei saa tulla. Kirjuta tema nimel Viktorile keeldumine, 40–60 sõna.', 'Tere, Viktor!', 'Tervitades', [40, 60]), { task: 'W07', level: 3 }),
      tag(B.speaking('073_t_record', 'Salvesta: üks kutse.', 'Salvesta kodus 45–60 sekundit: kes sind viimati kutsus ja mida sa vastasid.', ['Kes sind kutsus ja kuhu?', 'Kas sa said minna?', 'Mida sa vastasid?', 'Kas sa oled tihti nõus või keeldud?'], [45, 60], ['Mind kutsus …', 'Ma ütlesin: „…”', 'Tavaliselt ma …']), { task: 'S15' }),
      B.rubricW2('073_t_rubric'),
      B.selfcheck('073_t_self', ['Ma saan häälsõnumist aru, kes tuleb ja kes ei tule.', 'Ma ütlen: Hea meelega! Kahjuks ma ei saa, sest …', 'Ma pakun teist aega: Aga kas … sobib? Äkki …?', 'Ma kirjutan kutsele viisaka vastuse.'], 'Jah ja ei on selged'),
    ],
  },

  'a2-074': {
    title: 'Sõnum sõbrale või tuttavale',
    canDo: 'Ma loen lugu sõnumites ja kirjutan sõbrale või tuttavale 50–70-sõnalise sõnumi (kutse, tänu või aja muutmine), kus on eesmärk, vajalik info ja sobiv lõpp.',
    discover: [
      B.review('074_d_review', [['Kes ei saanud Viktori juurde tulla ja miks?', 'a2-073'], ['Mida Liis Sofiale proovipäeval ütles?', 'a2-064'], 'Kellele sa täna juba sõnumi kirjutasid?']),
      B.text('074_d_hook', 'Tom läheb maale', 'Kolmapäev, 23. juuni. Tom istub rongis ja sõidab Viktori juurde. Tal on kaasas kitarr ja kolm lille. See on tema esimene jaanipäev Eestis. Mis võib juhtuda? Vaata pealkirja: „Vale jaam”. Ütle enne lugemist, mis juhtub.'),
      tag(B.reading('074_d_story', 'Lugu sõnumites.', 'Enne lugemist arva: kus on Tom kell viis? Siis loe ja kontrolli.', 'Vale jaam',
        '16.42. Tom Viktorile: Tere, Viktor! Olen rongis. Kas ma tulen välja Aegviidus?\n\n16.45. Viktor Tomile: Jah! Kell 17.30 jaama ees, punane auto. Ära muretse.\n\n17.05. Tom Viktorile: Rong peatus ja kõik läksid välja. Ma läksin ka. Aga siin ei ole punast autot. Sildil on „Kehra”.\n\n17.06. Viktor Tomile: Oi! Kehra ei ole Aegviidu. Järgmine rong tuleb kell 18.15. Oota jaamas!\n\n17.20. Tom Sofiale: Mul on probleem. Olen Kehras. Üks vanamees räägib minuga, aga ma ei saa aru.\n\n17.22. Sofia Tomile: Mis ta ütleb? Palu tal aeglasemalt rääkida!\n\n17.40. Tom Sofiale: Tema nimi on Arno ja ta sõidab Aegviidu poole! Ta võtab mu peale. Kas see on normaalne?\n\n17.41. Sofia Tomile: Maal on see normaalne. Mine! Kirjuta auto number mulle.\n\n18.30. Tom Viktorile: Olen kohal! Arno tõi mu otse sinu väravani. Tal on sinu rattapoe silt autos!\n\n18.31. Viktor Tomile: Arno? Minu vana sõber! Ta on sinu pärast tunni aega sõitnud. Tulge mõlemad sööma!\n\nÖösel oli lõke ja Tom mängis kitarri. Hommikul nägi ta rohus midagi väikest ja musta. See oli rahakott. Seal oli raha ja dokument. Kelle see on?',
        [['Mis kell Tom Viktorile esimest korda kirjutas?', '16.42'], ['Miks Tom Kehras rongist välja läks?', 'kõik läksid välja|teised läksid välja'], ['Mis värvi on Viktori auto?', 'punane'], ['Millal tuleb järgmine rong?', 'kell 18.15|18.15'], ['Mida Sofia soovitas, kui Tom aru ei saanud?', 'paluda aeglasemalt rääkida|palu aeglasemalt rääkida'], ['Kes viis Tomi Viktori juurde?', 'Arno|vanamees'], ['Kes on Arno Viktorile?', 'vana sõber|sõber'], ['Mida Tom hommikul rohust leidis?', 'rahakoti|rahakott']]), { task: 'R13' }),
      tag(B.reading('074_d_arno', 'Arno lugu.', 'Loe Arno kiri kolme minutiga läbi. Vasta lühidalt: mida Tom ei teadnud?', 'Arno kiri naisele',
        'Tere, Leida! Täna oli naljakas päev. Ma ootasin Kehras rongi, sest mu auto oli just poest tulnud. Jaamas istus üks noormees kitarriga. Ta vaatas telefoni ja oli väga mures. Ma küsisin, kuhu ta sõidab. Ta rääkis nii vaikselt, et ma ei saanud kohe aru. Lõpuks ütles ta: „Viktor, talu, jaanipäev.” Viktor? Ma tunnen ainult ühte Viktorit Kõrvemaal! Ta on mu vana sõber. Nii ma viisingi poisi otse tema väravani. Õhtul jäin ka ise sinna, sest lõke oli väga ilus. Noormees mängis kitarri ja kõik laulsid. Tule homme järele! Arno',
        [['Kus Arno Tomi nägi?', 'Kehras|Kehra jaamas'], ['Mis Tomil kaasas oli?', 'kitarr'], ['Miks Arno kohe aru ei saanud?', 'Tom rääkis vaikselt|ta rääkis vaikselt'], ['Mis kolm sõna Tom ütles?', 'Viktor, talu, jaanipäev'], ['Kes on Arno Viktorile?', 'vana sõber'], ['Kus Arno õhtul oli?', 'Viktori juures|talus'], ['Mida Arno naiselt palub?', 'homme järele tulla|tulla järele'], ['Mida Tom ei teadnud?', 'et Arno tunneb Viktorit']]), { task: 'R14', fluency: true }),
      B.notice('074_d_notice', 'Märka: sõnumi plaan', [
        '1. **Pöördumine:** Tere, Viktor! / Tere, doktor Kask!',
        '2. **Eesmärk:** Aitäh kutse **eest**! Kutsun sind … Kahjuks ma ei saa …',
        '3. **Info:** millal? kus? mida kaasa võtta?',
        '4. **Palve või küsimus:** Palun anna teada! Kas sa saad …?',
        '5. **Lõpp:** Kallistan! (sõbrale) Tervitades (tuttavale) Lugupidamisega (ametlikult)',
        'Aitäh + omastav + **eest**: aitäh **abi** eest, aitäh **toreda õhtu** eest.',
      ], 'full'),
      tag(B.vocab('074_d_vocab', 'Sõnumi sõnad.', ['sõnum — сообщение', 'rahakott — кошелёк', 'jaam — станция', 'leidma — находить', 'kaotama — терять', 'lõpp — конец', 'tervitama — приветствовать', 'lõke — костёр', 'rohi — трава', 'dokument — документ']), { topic: ['lõke'] }),
      tag(B.examListen('074_d_voice', 'Hommik Viktori talus.', 'Tom kuulab, mida inimesed hommikul ütlevad. Kuula kaks korda. Mida Tom peab tegema?', 'choice', [
        'Viktor: Tom, hommikust! Palun too kaevust vett. Ämber on maja taga, sauna kõrval.',
        'Kadri: Tom, kas sa saad lapsed üles äratada? Nad magavad telgis. Hommikusöök on kell üheksa.',
        'Sofia: Tom, kas sa oled näinud Jaani? Tal on vaja kohe kohvikusse helistada, aga ta ei leia midagi.',
        'Arno: Noormees! Mina sõidan kell kümme Tallinna. Kui tahad, võtan su kaasa. Oota mind värava juures.',
        'Anna: Tom, Bruno viis su saapa aeda. Ma ei tea, kus see on. Vabandust! Palun vaata õunapuude all.',
      ], [
        ['Kust Tom ämbri leiab?', 'maja tagant', 'köögist', 'autost'], ['Kus lapsed magavad?', 'telgis', 'saunas', 'majas'], ['Keda Sofia otsib?', 'Jaani', 'Viktorit', 'Arnot'], ['Kus peab Tom Arnot ootama?', 'värava juures', 'jaamas', 'sauna ees'], ['Kus on Tomi saabas?', 'aias', 'autos', 'rongis'],
      ]), { task: 'L06' }),
      tag(B.transformation('074_d_reg', 'Viktorile või Arnole?', 'Tom ütleb Viktorile „sina”, Arnole „teie”. Kirjuta sama lause Arnole.', [
        ['Aitäh sulle autosõidu eest!', 'Arnole: …', 'Aitäh teile autosõidu eest!'], ['Kas sa oled homme kodus?', 'Arnole: …', 'Kas te olete homme kodus?'], ['Palun anna mulle oma number!', 'Arnole: …', 'Palun andke mulle oma number!'], ['Tule laupäeval minu juurde!', 'Arnole: …', 'Tulge laupäeval minu juurde!'],
        ['Mulle meeldib sinu auto.', 'Arnole: …', 'Mulle meeldib teie auto.'], ['Kuidas sul läheb?', 'Arnole: …', 'Kuidas teil läheb?'], ['Palun tervita oma naist!', 'Arnole: …', 'Palun tervitage oma naist!'], ['Ma ootan sinu sõnumit.', 'Arnole: …', 'Ma ootan teie sõnumit.'],
      ]), { task: 'G14', level: 3 }),
      tag(B.examWriting('074_d_quiz', 'Väike küsimustik: sinu sõnumid.', 'Vasta täislausega. Mida sa sõnumitega teed?', 'kusimustik', {
        situation: 'Keelekooli leht küsib õpilastelt sõnumite kohta.',
        questions: ['Kellele sa kõige rohkem kirjutad?', 'Mis keeles sa kirjutad?', 'Kuidas sinu sõnum algab?', 'Kuidas see lõpeb?', 'Millal sa viimati kedagi tänasid?', 'Miks on häälsõnum hea või halb?'],
      }), { task: 'W01', level: 3 }),
      teach(tag(B.speaking('074_d_retell', 'Räägi Tomi lugu.', 'Räägi Tomi lugu paarilisele kaks korda, teisel korral lühemalt. Ära vaata teksti.', ['Kuhu Tom sõitis?', 'Mis jaamas ta välja läks?', 'Kes teda aitas?', 'Mida ta hommikul leidis?', 'Kelle rahakott see on?'], [60, 120], ['Kõigepealt …', 'Siis …', 'Lõpuks …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane räägib õpetajale; teisel korral on aega poole vähem. Õpetaja ei sega. Lõpus arvab õpilane, kelle rahakott see on.'),
    ],
    practice: [
      tag(B.crossword('074_p_cross', 'Tomi päeva sõnad.', 'Tom kirjutab oma päevikusse. Loe vihjet ja kirjuta sõna.', [['Seal peatub rong', 'jaam'], ['Selles on raha ja dokument', 'rahakott'], ['See põleb jaanipäeva öösel', 'lõke'], ['Selle kirjutad telefonis', 'sõnum'], ['See on maa peal ja roheline', 'rohi'], ['Selle järgi leiad rahakotist inimese nime', 'dokument'], ['Sellega sõidab Tom maale', 'rong'], ['Sellel mängib Tom öösel', 'kitarr']]), {}),
      tag(B.bankText('074_p_mail', 'Tomi kiri emale.', 'Tom kirjutab emale Inglismaale. Pane lünka sobiv sõna. Kaks sõna jääb üle.', 'Tere, ema!', [
        'Aitäh sinu [[kirja]] eest! Mul läheb hästi. Eelmisel nädalal käisin ma naabrite juures [[külas]]. Täna olen ma maal, Viktori talus.',
        '',
        'Ma läksin rongist vales jaamas välja, aga üks vanamees aitas mind. Ta sõitis minu [[pärast]] tund aega! Siin on inimesed väga head.',
        '',
        'Palun anna [[teada]], millal sa Eestisse tuled. Saad ka minu naabritega tuttavaks. Kallistan! Tom',
      ], ['külla', 'teadma'], 'g_vocab'), { task: 'R04', level: 2 }),
      B.errorfix('074_p_fix', 'Tomi vead sõnumites.', 'Need on sõnumid, mida vene emakeelega õpilased sageli valesti kirjutavad. Kirjuta iga lause õigesti.', [
        ['Aitäh sinu kutse.', 'Aitäh sinu kutse eest!|Aitäh kutse eest!'], ['Ma kutsun sind minu sünnipäevale.', 'Ma kutsun sind oma sünnipäevale.'], ['Palun anna teadma, kas sa tuled.', 'Palun anna teada, kas sa tuled.'], ['Ma ootan sinu vastus.', 'Ma ootan sinu vastust.'],
        ['Tere, doktor Kask! Kas sa saad mind aidata?', 'Tere, doktor Kask! Kas te saate mind aidata?'], ['Ma leidsin sinu rahakott.', 'Ma leidsin sinu rahakoti.'], ['Kas me saame kohtumine teisele päevale panna?', 'Kas me saame kohtumise teisele päevale panna?'], ['Tule meile pärast töö.', 'Tule meile pärast tööd.'],
      ]),
      tag(B.reading('074_p_order', 'Segased sõnumid.', 'Sofia sõnumid läksid segamini. Mis järjekorras need on? Vasta küsimustele.', 'Kes kaotas rahakoti?',
        'A. Ma ei leia oma rahakotti! Seal on mu dokument ja pangakaart. Ma otsisin juba autost ja kodust. Kas sa oled seda näinud?\n\nB. Tom leidis täna hommikul rohust musta rahakoti. Ta ei tea, kelle see on, sest ta ei vaadanud kõike. Kas see on sinu oma?\n\nC. Jah, see on minu oma! Oi, kui hea. Kas ta saab selle täna kohvikusse tuua? Ma ootan teda kella viieni.\n\nD. Tere, Jaan! Ma ei ole seda näinud. Aga ma küsin kohe Tomi käest, ta oli hommikul õues.',
        [['Mis on esimene sõnum?', 'A'], ['Mis on teine sõnum?', 'D'], ['Mis on kolmas sõnum?', 'B'], ['Mis on viimane sõnum?', 'C'], ['Kes kaotas rahakoti?', 'Jaan'], ['Mis on rahakotis?', 'dokument ja pangakaart|dokument ja kaart'], ['Kuhu Jaan rahakotti tahab?', 'kohvikusse'], ['Kes oli hommikul õues?', 'Tom']]), { task: 'R10' }),
      tag(B.cloze('074_p_jaan', 'Jaani sõnum Tomile.', 'Jaan sai rahakoti tagasi. Vali igasse lünka üks sõna.', 'Tere, Tom!', [
        'Suur aitäh rahakoti {*eest|pärast|kohta}! Ma olin väga mures, sest seal oli kogu minu raha. Kas sa {*tuled|tule|tulla} homme meie kohvikusse?',
        '',
        'Ma teen sulle hea lõuna, see on minu {*kingitus|kingitust|kingitusega}. Palun anna {*teada|teadma|tead}, mis kell sul sobib. Kui sa ei saa homme, siis {*äkki|kahjuks|aitäh} reedel?',
        '',
        'Võta kaasa ka oma {*kitarr|kitarri|kitarriga}, Mia tahab sinu mängu kuulata. Ta ei {*räägi|räägib|rääkima} muust. Ma ootan sinu {*vastust|vastus|vastusega}. Kallistan! Jaan',
      ], 'g_vocab'), { task: 'R03' }),
      tag(B.adsmatch('074_p_where', 'Kuhu Tom ja Jaan lähevad?', 'Sofia saatis kolm kuulutust. Mis kellelegi sobib? Kirjuta täht.', [
        ['A. Kohvik Pann', 'Lõuna iga päev kell 12–15, supp ja salat 8 eurot. Reedel elav muusika, kitarri võib kaasa võtta. Lastele on väike mängunurk.'],
        ['B. Pirita rand', 'Rannakohvik on avatud, kui ilm on ilus. Söök on lihtne, kala ja friikartulid. Bussiga number üks saab otse randa. Koerad on lubatud.'],
        ['C. Raamatukohvik Sõna', 'Vaikne koht lugemiseks ja rääkimiseks. Muusikat ei ole. Kook ja kohv. Kolmapäeviti räägime eesti keeles, kõik on oodatud.'],
      ], [
        ['Jaan tahab reedel kuulata, kuidas Tom mängib.', 'A'], ['Mia tahab pärast sööki mängida.', 'A'], ['Bruno tahab ka kaasa tulla.', 'B'], ['Dmitri tahab vaikselt raamatut lugeda.', 'C'], ['Sofia tahab bussiga mere äärde.', 'B'], ['Lucía otsib eesti keele rääkimise õhtut.', 'C'],
      ]), { task: 'R16' }),
      B.dictation('074_p_dict', 'Sofia sõnum dikteerides.', 'Sofia ütleb oma sõnumi telefonile ette. Kuula ja kirjuta sõnum vihikusse lause haaval.', ['Tere, Jaan, Tom leidis sinu rahakoti.', 'Ta toob selle täna kohvikusse.', 'Kas sulle sobib kell neli?', 'Palun anna kohe teada.', 'Ära enam midagi kaota!', 'Kallistan, Sofia', 'Rahakott oli rohus maja taga.', 'Kõik on seal alles.']),
      teach(tag(B.examWriting('074_p_wallet', 'Eksaminurk: Tom leidis rahakoti.', 'Sa oled Tom. Kirjuta rahakoti omanikule sõnum, 40–60 sõna. Kirjuta kõigist neljast punktist.', 'teade', {
        situation: 'Sa leidsid Viktori talu aiast oma sõbra Jaani musta rahakoti. Täna õhtul oled sa Tallinnas.',
        points: ['Mida sa leidsid?', 'Kus see oli?', 'Kuhu ja millal sa selle tood?', 'Mida sa Jaanilt palud?'],
        words: [40, 60], opening: 'Tere, Jaan!', closing: '',
      }), { harno: 'W2a' }),
        'Nagu Harno A2 kirjutamise 2. osas (eksamil vähemalt 30 sõna): lühike sõnum, kõik punktid sees; õpilane kirjutab ise, ilma abita, aeg umbes 10 minutit. Hinda sisu ja keelt nagu eksamil.'),
    ],
    transfer: [
      B.text('074_t_sit', 'Tom kirjutab tänu', 'Pärast jaanipäeva tahab Tom kõiki tänada. Ta kutsub Viktori ja Arno laupäeval, 26. juunil, kell kuus enda juurde õhtusöögile. Sina kirjutad Tomi sõnumi. Enne vaata Sofia sõnumit, mis on hea näide.'),
      tag(B.bankText('074_t_model', 'Sofia sõnum Sandrale.', 'Sofia tänab Sandrat. Pane igasse lünka lause, mis sobib. Üks jääb üle.', 'Tere, Sandra!', [
        '[[Aitäh toreda õhtu eest!]] Teie õunakook oli väga maitsev.',
        '',
        '[[Ma kutsun teid järgmisel reedel enda juurde.]] Ma elan Mustamäel, Sõpruse tee 3.',
        '',
        'Õhtusöök algab kell kuus. [[Palun andke teada, kas te tulete.]] Kui reede ei sobi, siis kirjutage mulle.',
        '',
        '[[Tervitades,]] Sofia',
      ], ['Ma ei tea, kas see on hea.']), { task: 'R05', level: 3 }),
      teach(tag(B.rolecards('074_t_tell', 'Kellele ja kuidas?', 'A ja B võrdlevad oma sõnumeid. Mõlemad küsivad ja vastavad. Siis vahetage.', 'Sa kirjutad palju. Küsi: Kellele sa kirjutad? Kas sa ütled „sina” või „teie”? Kuidas sa lõpetad?', 'Sa kirjutad vähe ja helistad rohkem. Ütle miks. Küsi: Kellele oli viimati raske kirjutada? Miks?', ['Kellele sa …?', 'Kuidas sa …?', 'Mina kirjutan …'], ['Ma helistan, sest …', 'Sõnumi lõpus on …', 'Miks?']), { task: 'S01', level: 3 }),
        'Üks-ühele: õpetaja räägib ka enda sõnumitest. Õpilane küsib vähemalt kaks küsimust vastu.'),
      tag(B.letter('074_t_thanks', 'Tomi sõnum Viktorile.', 'Oled Tom. Kirjuta Viktorile 50–70 sõna: tänu, mis meeldis, kutse ja palve vastata.', 'Tere, Viktor!', 'Tervitades', [50, 70]), { task: 'W04', level: 4, main: true }),
      tag(B.writing('074_t_edit', 'Loe oma sõnum üle.', 'Vaata üle: pöördumine, eesmärk, info, palve, lõpp. Paranda ja kirjuta puhtalt.', [6, 8], ['aitäh', 'eest', 'palun', 'teada'], 2, 'g_notice'), { task: 'W10' }),
      tag(B.speaking('074_t_record', 'Salvesta: häälsõnum sõbrale.', 'Salvesta kodus 45–60 sekundit häälsõnum sõbrale: sa muudad kohtumise aega ja ütled miks.', ['Kellele sa helistad?', 'Mis aeg oli kokku lepitud?', 'Miks see ei sobi?', 'Mis aeg sobib?', 'Kuidas sa lõpetad?'], [45, 60], ['Tere, siin …', 'Kahjuks ma ei saa …, sest …', 'Palun anna teada.']), { task: 'S15' }),
      B.rubricW2('074_t_rubric'),
      B.selfcheck('074_t_self', ['Ma loen lugu sõnumites ja saan aru, mis juhtus.', 'Ma ütlen: Aitäh … eest! Palun anna teada!', 'Ma valin sina või teie ja sobiva lõpu.', 'Ma kirjutan 50–70-sõnalise sõnumi.'], 'Sõnum on saadetud'),
    ],
  },

  'a2-075': {
    title: 'Kontroll 15 — suhted ja viisakus',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et oskan külas viisakalt rääkida, palun abi, nõustun või keeldun ja kirjutan lühikese sõnumi (igas osas vähemalt 80%).',
    discover: [
      B.text('075_d_situation', 'Enne kontrolli', 'Enne kontrolli kordame mooduli tähtsamat: külaskäik, palve, jah ja ei, sõnum. Loe ka, kuidas Tom oma külalised vastu võttis. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('075_d_notice', 'Mooduli kokkuvõte', ['Külas: **Tulge sisse! Võtke istet! Kas soovite teed? Mul on aeg minna. Aitäh kutse eest!**', 'Palve: **Palun oodake! Kas sa saad …? Kas te saate …? Kas ma võin …?**', 'Jah ja ei: **Hea meelega! Kahjuks ma ei saa, sest … Aga kas … sobib? Äkki …?**', 'Sõnum: **pöördumine, eesmärk, info, palve, lõpp**', 'Võõrale: **tulge, võtke, andke**. Aitäh **abi eest**.']),
      tag(B.vocab('075_d_vocab', 'Mooduli sõnad.', ['külaline — гость', 'kingitus — подарок', 'kutsuma — приглашать', 'vastama — отвечать', 'õhtu — вечер', 'tervis — здоровье', 'telefon — телефон', 'lill — цветок', 'kook — пирог', 'naabrid — соседи']), {}),
      B.reading('075_d_read', 'Tom võtab külalisi vastu.', 'Loe, kuidas Tomi õhtusöök läks. Vasta küsimustele kahe-kolme sõnaga.', 'Õhtusöök Tomi juures',
        'Laupäeval, 26. juunil, kutsus Tom enda juurde Viktori, Arno, Sandra ja Ago. Ta tegi kartuleid ja kala, nagu tema ema teeb. Kõigepealt tuli Sandra. Ta tõi kaasa koogi ja ütles: „Nüüd oleme juba sina!” Viktor tuli ratta ja kolme lillega. Arno ei saanud tulla, sest tema auto läks katki. Ta helistas: „Kahjuks ma ei jõua. Äkki järgmisel nädalal?”\n\nLaua ääres rääkis Ago oma aiast. Tom pakkus kohvi, aga Viktor tahtis ainult teed. Sandra küsis: „Kas ma võin retsepti saada?” Tom oli väga rõõmus. Ta ütles: „Hea meelega, aga see on inglise keeles.” Kõik naersid.\n\nKell üheksa ütles Viktor: „Oi, kell on palju. Mul on aeg minna. Aitäh kutse eest!” Pärast tuli Tomile sõnum: „Väga tore õhtu! Sinu eesti keel on nüüd palju parem.”',
        [['Mis kuupäeval oli õhtusöök?', '26. juunil|kahekümne kuuendal juunil'], ['Mida Tom tegi?', 'kartuleid ja kala|kala ja kartuleid'], ['Mida Sandra tõi?', 'koogi|kooki'], ['Miks Arno ei tulnud?', 'auto läks katki|tema auto läks katki'], ['Mida Viktor jõi?', 'teed'], ['Mis kell Viktor lahkus?', 'kell üheksa|üheksa|9|21']]),
      B.truefalse('075_d_tf', 'Kuidas õhtu läks?', 'Mõtle Tomi õhtusöögile. Kas see lause on õige või vale?', [['Sandra ja Tom ütlevad nüüd teineteisele „sina”.', true], ['Viktor tuli autoga.', false], ['Arno helistas ja keeldus viisakalt.', true], ['Retsept on eesti keeles.', false], ['Ago rääkis oma aiast.', true], ['Tom sai pärast sõnumi.', true]]),
      B.crossword('075_d_cross', 'Viisaka inimese sõnad.', 'Enne kontrolli: loe vihjet ja kirjuta sõna.', [['Selle annad külla minnes võõrustajale', 'kingitus'], ['Inimene, kes tuleb sulle koju', 'külaline'], ['Seda ütled, kui oled tänulik', 'aitäh'], ['Selle kirjutad telefonis', 'sõnum'], ['See sõna tuleb keeldumisel ette', 'kahjuks'], ['Seda ütled, kui sa ei saa tulla ja tahad põhjust öelda', 'sest']]),
      B.wordforms('075_d_forms', 'Lihtne vorm.', 'Kordamine: pane sõna lause jaoks õigesse vormi.', [['tee', 'Kas soovid …?', 'teed'], ['tulema', 'võõrale: … sisse!', 'tulge'], ['võtma', 'võõrale: … istet!', 'võtke'], ['tulema', 'Ma ei saa …', 'tulla'], ['töötama', 'Ma pean …', 'töötama'], ['abi', 'Aitäh … eest!', 'abi']]),
      B.manymatch('075_d_match', 'Mida öelda külas?', 'Kordamine: mida sa selles olukorras ütled? Ühenda olukord ja lause.', ['Külaline on ukse taga.', 'Sa oled täis ja kook on hea.', 'Sa tahad teada, kas siin võib istuda.', 'Sa pead minema.', 'Sa ei saa tulla.', 'Sa tahad, et võõras aitab.'], ['Tere tulemast!', 'Aitäh, rohkem ei jaksa.', 'Kas ma võin siin istuda?', 'Mul on aeg minna.', 'Kahjuks ma ei saa.', 'Kas te saate mind aidata?']),
      B.transformation('075_d_trans', 'Ütle teisiti.', 'Kordamine: ütle Tomile sama mõte teisiti. Vihje on antud.', [['Tule sisse ja võta istet!', 'Teie: …', 'Tulge sisse ja võtke istet!'], ['Aita mul kasti tõsta!', 'Kas sa saad …?', 'Kas sa saad mul kasti tõsta aidata?|Kas sa saad aidata mul kasti tõsta?'], ['Ma ei saa. Mul on trenn.', 'sest', 'Ma ei saa, sest mul on trenn.'], ['Aitäh, et sa aitasid!', 'Aitäh … eest!', 'Aitäh abi eest!'], ['Ma võtan kooki.', 'eitus', 'Ma ei võta kooki.'], ['Kas sa tuled meile?', 'Teie: …', 'Kas te tulete meile?']]),
      B.errorfix('075_d_fix', 'Vead kontrollis.', 'Nii eksivad paljud õppijad. Paranda iga lause enne kontrolli.', [['Kas soovid tee?', 'Kas soovid teed?'], ['Ma ei saa tulema.', 'Ma ei saa tulla.'], ['Aitäh kutsest!', 'Aitäh kutse eest!'], ['Mul on aega minna.', 'Mul on aeg minna.'], ['Kas te saate meid aitama?', 'Kas te saate meid aidata?'], ['Kas soovite kohv?', 'Kas soovite kohvi?']]),
      B.gaps('075_d_gaps', 'Pane sõna lausesse.', 'Kordamine: Tomi lood. Pane lünka sulgudes olev sõna, muuda vormi.', ['Tom läks laupäeval Sandrale [külla]. (küla)', 'Palun [oodake] siin, proua Raud! (ootama)', 'Sandra pakkus Tomile [kooki]. (kook)', 'Viktor ei saanud kaua [jääda]. (jääma)', 'Sofia tänas Annat [abi] eest. (abi)', 'Kas sa saad mind jaamas [oodata]? (ootama)']),
      B.translation('075_d_tr', 'Vene keelest eesti keelde.', 'Kordamine: kuidas Tom seda eesti keeles ütleb? Kirjuta vihikusse.', ['Заходите, садитесь!', 'Хотите чаю?', 'Вы можете мне помочь?', 'Спасибо за приглашение.', 'К сожалению, я не могу, потому что я работаю.', 'Мне пора идти.']),
      B.wordorder('075_d_order', 'Pane lause kokku.', 'Kordamine: pane Tomi õhtu sõnad lauseks õiges järjekorras.', ['Tom kutsus enda juurde neli külalist.', 'Sandra tõi kaasa suure koogi.', 'Arno ei saanud tulla, sest auto läks katki.', 'Kas ma võin retsepti saada?', 'Kell üheksa läks Viktor koju.', 'Sinu eesti keel on nüüd palju parem.']),
      B.speaking('075_d_say', 'Soojendus: mina ja külalised.', 'Enne kontrolli harjutame rääkimist. Vasta õpetajale pikalt.', ['Kellele sa viimati külla läksid?', 'Mida sa külalisele pakud?', 'Kuidas sa viisakalt keeldud?', 'Keda sa viimati abi palusid?'], [60, 120]),
      B.writing('075_d_write', 'Soojendus: kirjutamine.', 'Kirjuta 6–7 lauset: kes sulle viimati külla tuli ja mida te tegite.', [6, 7], ['külla', 'pakkusin', 'aitäh', 'tegime'], 2),
    ],
    practice: [
      PART('075_p_rpart', 'R', { minutes: 40, points: 31, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 31 punkti. Kontrolli eesmärk on vähemalt 25 punkti (80 %).' }),
      tag(B.choice('075_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Külaline seisab ukse taga ja te avate ukse.', 'Tere tulemast! Tulge sisse!', 'Head aega! Tulge jälle!', 'Head isu! Võtke veel!'],
        ['Võõrustaja pakub kooki, aga te olete täis.', 'Aitäh, aga rohkem ei jaksa.', 'Jah, palun, veel kaks tükki!', 'Ei, see kook ei ole hea.'],
        ['Sõber kutsub kinno, aga teil on trenn.', 'Kahjuks ei saa, mul on trenn.', 'Hea meelega, ma tulen kohe!', 'Palju õnne, see on tore!'],
        ['Te lahkute külast ja räägite võõrustajaga.', 'Aitäh kutse eest! Oli väga tore.', 'Tere tulemast meile!', 'Võtke istet ja tundke end hästi.'],
        ['Naaber aitas teil kappi tuua.', 'Suur aitäh abi eest!', 'Palun, pole tänu väärt!', 'Vabandust, ma ei saanud aru.'],
        ['Te kirjutate e-kirja kooli direktorile. Kuidas lõpetate?', 'Lugupidamisega', 'Kallistan!', 'Musi-musi!'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('075_p_r2', 'Lugemine 2. Kolm sõnumit.', 'Lugege kolme teksti. Millise teksti kohta lause käib? Kirjutage A, B või C.', [
        ['Olga Katile', 'Tere, Kati! Aitäh eilse õhtu eest! Sinu seenesupp oli väga maitsev. Kas sa saad mulle retsepti saata? Järgmine kord tulete teie meile. Mu mees teeb hästi šašlõkki. Kas kahe nädala pärast laupäev sobib? Palun anna teada! Kallistan, Olga'],
        ['Andres Peetrile', 'Tere, Peeter! Kahjuks ma ei saa homme kell kolm tulla. Mu tütar jäi haigeks ja ma pean temaga kodus olema. Kas me saame kohtumise reedele panna? Reedel olen vaba kogu päeva. Kui reede ei sobi, helista mulle. Vabandust! Tervitades, Andres'],
        ['Naabrite teade', 'Head naabrid! Laupäeval kell kaks on meie hoovis lastepidu. Seal on mängud, muusika ja jäätis. Palun tooge üks kook või puuvilju. Andke teada, mitu last teil tuleb. Kirjutage numbrile 5512 3344. Ootame kõiki! Mari ja Toomas, korter 7'],
      ], [
        ['Selle teksti kirjutaja tänab külaskäigu eest.', 'A'], ['Selle teksti kirjutaja laps on haige.', 'B'], ['Siin palutakse tuua midagi süüa.', 'C'], ['Kirjutaja tahab retsepti.', 'A'], ['Kirjutaja tahab aega muuta.', 'B'], ['Siin on kutse lastele.', 'C'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('075_p_r3', 'Lugemine 3. Sildid ja teated.', 'Lugege silte ja teateid. Milline tekst sobib olukorraga? Kirjutage täht.', [
        ['A. Lillepood „Roos”', 'E–P 8–20. Teeme ka kimpe.'],
        ['B. Kohvik „Mesi”', 'Tordid tellimisel: 3 päeva ette.'],
        ['C. Kino „Ekraan”', 'Kinkekaardid kassas.'],
        ['D. Restoran „Laud”', 'Üle 8 inimese: palun broneerige ette!'],
        ['E. Raamatupood', 'Postkaardid ja ümbrikud teisel korrusel.'],
        ['F. Mängutuba „Päike”', 'Sünnipäevapeod lastele, kuni 12 last.'],
      ], [
        ['Te tahate pühapäeva hommikul lilli osta.', 'A'], ['Te tahate sünnipäevaks suurt kooki.', 'B'], ['Te tahate sõbrale filmi kinkida.', 'C'], ['Te lähete kümne inimesega sööma.', 'D'], ['Te tahate kutse paberil saata.', 'E'], ['Teie lapsel on varsti sünnipäev.', 'F'],
      ]), { harno: 'R3' }),
      B.reading('075_p_r4text', 'Lugemine 4. Tekst.', 'Lugege teksti külaskäigust Eestis. Küsimused on järgmises ülesandes.', 'Külas Eesti peres',
        'Kui eestlane kutsub sind külla, on see hea märk. Eestlased ei kutsu koju väga tihti, aga külalisi võetakse vastu soojalt. Tavaliselt lepitakse aeg kokku mõni päev ette. Ilma kutseta ei ole viisakas külla minna. Kaasa võib võtta väikese kingituse: lilled, šokolaadi või veini. Esikus võetakse kingad jalast. Paljudes kodudes antakse külalisele sussid. Laual on tavaliselt kohv või tee ja kook. Kui pakutakse süüa, on viisakas vähemalt natuke proovida. Kui sa rohkem ei taha, ütle lihtsalt aitäh. Eestlased ei räägi külas väga valjusti. Külaskäik ei kesta tavaliselt kaua, umbes kaks-kolm tundi. Lahkudes tänatakse võõrustajat. Järgmisel päeval võib saata ka lühikese tänusõnumi. Nii näitad, et sulle meeldis.',
        []),
      tag(B.choice('075_p_r4', 'Lugemine 4. Küsimused.', 'Lugege teksti uuesti. Valige õige vastus (A, B või C).', [
        ['Millal lepitakse külaskäigu aeg kokku?', 'mõni päev ette', 'samal päeval', 'kuu aega ette'],
        ['Mida võib kaasa võtta?', 'väikese kingituse', 'suure kingituse', 'oma sussid'],
        ['Mida antakse külalisele paljudes kodudes?', 'sussid', 'kingad', 'lilled'],
        ['Mida on viisakas teha, kui pakutakse süüa?', 'natuke proovida', 'kohe ära minna', 'öelda, et ei taha'],
        ['Kui kaua külaskäik tavaliselt kestab?', 'kaks-kolm tundi', 'terve päeva', 'pool tundi'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('075_p_r5', 'Lugemine 5. Kiri.', 'Lugege Jelena kirja. Valige igasse lünka sobiv sõna (A, B või C).', 'Tere, Ira!', [
        'Aitäh {*kutse|kutsest|kutsuma} eest! Ma tulen sinu sünnipäevale {*hea|head|heal} meelega. Kahjuks ma ei {*saa|saan|saanud} tulla kell viis, sest ma töötan kella kuueni.',
        '',
        'Kas {*sobib|sobi|sobivad}, kui ma tulen natuke hiljem, umbes seitsmeks? Ma võtan kaasa {*koogi|kook|koogiga}. Mu mees ei saa tulla, sest ta on {*Soomes|Soome|Soomest} tööl. Ta saadab sulle palju tervisi.',
        '',
        'Kas ma pean veel midagi {*tooma|tuua|toon}? Palun anna mulle {*teada|teadma|tean}!',
        '',
        'Kallistan, Jelena',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('075_p_how', 'Mis aitas lugemisel?', 'Märgi pärast lugemisosa: mis sind tänases kontrollis aitas?', ['Ma lugesin kõigepealt küsimused ja siis teksti.', 'Ma ei peatunud võõra sõna juures.', 'Ma vaatasin lõpus kõik vastused üle.']),
      PART('075_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja sõnumi eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('075_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi sõbrale vähemalt 25 sõna: kes, mis koht, millal, kontakt.', 'teade', {
        situation: 'Visiitkaart: Kohvik „Kodu”, peod ja sünnipäevad · juhataja Marta Põder · Rüütli 8, Tartu · T–P 10–22 · tel 5678 1234.',
        points: ['Kes on Marta ja kus ta töötab?', 'Kus kohvik asub?', 'Millal see on avatud?', 'Kuidas saab peo broneerida?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.rubricW1('075_p_w1rubric', ['Kes on Marta ja kus ta töötab?', 'Kus kohvik asub?', 'Millal see on avatud?', 'Kuidas saab peo broneerida?']),
      B.planning('075_p_draft', 'Mustand.', 'Mõelge enne sõnumit. Kirjutage iga küsimuse juurde paar sõna.', ['Miks sa ei saa tulla?', 'Mida sa sõbrale soovid?', 'Mis aega sa pakud?', 'Kuidas sa lõpetad?']),
      tag(B.examWriting('075_p_w2', 'Kirjutamine 2. Sõnum sõbrale.', 'Te ei saa sõbra sünnipäevale minna. Kirjutage talle sõnum, 40–60 sõna.', 'teade', {
        situation: 'Sõber Kati kutsus teid laupäeval sünnipäevale. Teil on tööl vahetus kella kümneni.',
        points: ['Täna kutse eest.', 'Ütle, miks sa ei saa tulla.', 'Soovi midagi ilusat.', 'Paku teist aega.'],
        words: [40, 60], opening: 'Tere, Kati!', closing: 'Kallistan!',
      }), { harno: 'W2a' }),
      B.rubricW2('075_p_w2rubric'),
    ],
    transfer: [
      B.text('075_t_situation', 'Kontroll: kuulamine ja rääkimine', 'See leht on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner. Eesmärk on igas osas vähemalt 80%.'),
      PART('075_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('075_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Head reisijad! Rong Aegviidusse ei välju täna neljandalt, vaid teiselt platvormilt. Palun minge teisele platvormile.',
        'Teadustaja: Tähelepanu! Täna, 24. juunil, on Kaubahall avatud kella kolmeni. Homme töötame jälle tavaliselt, kella üheksast kaheksani.',
        'Teadustaja: Hea kuulaja! Pirita jaanituli algab täna kell üheksa. Autoga ei saa ranna lähedale sõita. Palun tulge bussiga number üks.',
        'Teadustaja: Kallid külalised! Söök on laual kell kuus. Enne seda on aias mängud lastele. Palun võtke kingad esikus jalast.',
        'Teadustaja: Telefoni teel saab broneerida laua iga päev kell kümme kuni kuus. Õhtuti palun kirjutage meile e-kiri. Vastame järgmisel päeval.',
        'Teadustaja: Maja elanikele! Reedel kell kaheksa kuni kaksteist ei ole köögis vett. Palun võtke vesi enne valmis. Vabandust ebamugavuse pärast.',
        'Teadustaja: Kes kaotas väikese musta rahakoti? See on kassas. Rahakotis on pangakaart. Palun tulge ja näidake oma dokumenti.',
      ], [
        ['Kust rong läheb?', 'teiselt platvormilt', 'neljandalt platvormilt', 'bussijaamast'], ['Mis kell pood täna kinni läheb?', 'kell kolm', 'kell üheksa', 'kell kaheksa'], ['Kuidas Piritale minna?', 'bussiga', 'autoga', 'rongiga'], ['Mis on kell kuus?', 'söök', 'mängud', 'kontsert'],
        ['Mida teha õhtul?', 'kirjutada e-kiri', 'helistada', 'tulla kohale'], ['Mis päeval ei ole vett?', 'reedel', 'täna', 'laupäeval'], ['Kus on rahakott?', 'kassas', 'bussis', 'köögis'],
      ]), { task: 'L01', harno: 'L1' }),
      tag(B.examListen('075_t_l2', 'Kuulamine 2. Raadiovestlus.', 'Kuulake raadiovestlust kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Ülle: Tere, kuulajad! Stuudios on Sandra Raud, kes on oma majas tutvunud kõigi naabritega. Sandra, kuidas see algas?',
        'Sandra: Tere! Me elame siin kolmkümmend aastat, aga mina ei tundnud peaaegu kedagi. Eelmisel aastal kolis meie majja noor inglane. Tom ütles trepil alati tere, ja mitte keegi ei vastanud.',
        'Ülle: Ja siis?',
        'Sandra: Siis mõtlesin: nii ei saa. Kutsusin ta külla. Ta tõi lilled ja ei julgenud alguses midagi öelda, aga pärast rääkisime kaks tundi.',
        'Ülle: Mis siis juhtus?',
        'Sandra: Tom kutsus meid enda juurde. Nüüd on meie majas kord kuus naabrite õhtu. Igaüks toob midagi süüa.',
        'Ülle: Kas kõik tulevad?',
        'Sandra: Ei, mitte kõik. Mõned ütlevad viisakalt: kahjuks ei saa. See on normaalne. Aga kümme inimest tuleb alati.',
        'Ülle: Mida soovitate kuulajatele?',
        'Sandra: Öelge tere! Ja küsige naabrilt, kas ta saab teid aidata. Inimestele meeldib aidata.',
      ], [
        ['Sandra tundis kõiki naabreid juba ammu.', false], ['Tom ütles trepil tere.', true], ['Tom ja Sandra rääkisid kaks tundi.', true], ['Naabrite õhtu on iga nädal.', false], ['Kõik naabrid tulevad alati.', false], ['Sandra soovitab naabrilt abi küsida.', true],
      ]), { harno: 'L2' }),
      tag(B.listening('075_t_l3', 'Kuulamine 3. Markuse häälsõnum.', 'Kuulake Markuse häälsõnumit kaks korda. Kirjutage lünka üks või kaks sõna.', [
        'Markus: Tere, Sofia! Siin Markus. Meie peo kohta on paar asja.',
        'Markus: Pidu algab laupäeval kell seitse, mitte kell kuus.',
        'Markus: Me elame Kuuse tänav viisteist, korter kaksteist.',
        'Markus: Maja uks on lukus. Uksekood on kolm-viis-üks-üks.',
        'Markus: Me oleme neljandal korrusel. Lifti kahjuks ei ole.',
        'Markus: Kaasa ei pea midagi tooma. Aga kui tahad, võta salatit.',
      ], ['Pidu algab kell [seitse|7|19].', 'Markus elab Kuuse tänav [viisteist|15].', 'Uksekood on [3511|kolm viis üks üks].', 'Korter on [neljandal] korrusel.', 'Majas ei ole [lifti].', 'Kaasa võib võtta [salatit|salati].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('075_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Sofia ja Jaan räägivad, kes mida pärast jaanipäeva teeb. Kuulake kaks korda ja ühendage inimene ja tegevus.', 'match', [
        'Sofia: Tere, Jaan! Kas sa said oma rahakoti kätte?',
        'Jaan: Tere! Jah, Tom tõi selle kohvikusse. Ta on nüüd meie kangelane! Ta kutsus kõik laupäeval enda juurde.',
        'Sofia: Kas Viktor läheb?',
        'Jaan: Jah, Viktor sõidab rattaga. Aga Arno ei saa, tema auto läks katki.',
        'Sofia: Ja Markus? Ta oli ju Pärnus.',
        'Jaan: Markus tuli tagasi ja ta aitab nüüd Viktoril talus maja värvida.',
        'Sofia: Anna rääkis, et Hiiumaal oli väga tore.',
        'Jaan: Jah, ta tõi meile kõigile leiba. Ta sõidab augustis uuesti oma õe juurde.',
        'Sofia: Ja Olga lapsed? Kas nad on juba terved?',
        'Jaan: On küll. Olga viib nad nädalaks vanaema juurde. Dmitri jääb Tallinna ja õpib eksamiks.',
        'Sofia: Ja sina? Kas sa üldse puhkad?',
        'Jaan: Mina ei puhka, sest suvel on kohvikus palju tööd.',
        'Sofia: Mina ka. Laupäeval on mul jälle Kaubahallis vahetus.',
      ], [
        ['Viktor', 'sõidab rattaga Tomi juurde.'], ['Arno', 'ei saa tulla.'], ['Markus', 'värvib maja.'], ['Anna', 'läheb augustis Hiiumaale.'], ['Olga', 'viib lapsed vanaema juurde.'], ['Dmitri', 'õpib eksamiks.'],
      ]), { harno: 'L4' }),
      PART('075_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('075_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, kes on teie naabrid ja kas te neid tunnete.', ['Mis teie nimi on ja kust te pärit olete?', 'Kus te elate ja kellega?', 'Kas te tunnete oma naabreid?', 'Kellele te tihti külla lähete?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(tag(B.speaking('075_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Õpetaja näitab pilti: inimesed on külas või peol. Kirjeldage pilti umbes üks minut. Siis vastake õpetaja küsimustele.', ['Kes on pildil ja kus nad on?', 'Mida nad teevad?', 'Mida nad söövad või joovad?', 'Kes sulle viimati külla tuli?', 'Mida sa külla minnes kaasa võtad?'], [60, 120]), { task: 'S06', harno: 'S1' }),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas. Kasuta 72. tunni pilti (Anna ja Viktor) või muud pilti külaskäigust. Õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('075_t_s2', 'Rääkimine 2. Külaskäik ja kutse.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Sa tahad kutsuda sõpra enda juurde. Küsi: Kas sa oled laupäeval vaba? Mis sulle süüa meeldib? Mis kell sa saad tulla? Kas sa saad midagi kaasa võtta?', 'Sa ei saa laupäeval, sest sul on töö. Paku teist aega. Küsi ka: Kus sa elad? Mis buss sinna sõidab? Mida ma võin kaasa võtta?', ['Kas sa oled … vaba?', 'Mis sulle meeldib?', 'Kas sa saad …?'], ['Kahjuks ma ei saa, sest …', 'Aga kas … sobib?', 'Hea meelega!']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('075_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Sõnumis on vastus neljale punktile (40–60 sõna).', 'Vormid on õiged: tulge, võtke, kas te saate, ma ei saa tulla.', 'Pildi kirjeldus on umbes minut, küsimused ja vastused on arusaadavad.']),
      B.selfcheck('075_t_self', ['Ma saan aru kutsetest, sõnumitest ja teadetest.', 'Ma räägin külas ja palun abi viisakalt.', 'Ma nõustun ja keeldun põhjusega.', 'Ma kirjutan lühikese sõnumi.'], 'Moodul 15 on läbitud'),
    ],
  },
};

// ---------------------------------------------------------------- the v6 lessons
const P071 = {
  goal: 'õppija loeb lehte „Külas Eesti kodus”, (eksaminurk R4), valib külaskäigu viisakad väljendid, ütleb sõbrale ja võõrale tule / tulge sisse, võta / võtke istet, pakub Kas soovite teed / kohvi / kooki? ning mängib külaskäigu läbi uksest kuni lahkumiseni.',
  core: 'Mäletad? suuliselt, ilma vaatamata: mida sa ütled, kui sa ei saa aru (tund 67), mida sa tahad ja hakkad õppimiseks tegema (tund 68), mida sa teed iga päev ja kord nädalas (tund 69) (3) → KÜLM ÜLESANNE „Proovi kohe: külaline on sinu ukse taga” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → eksaminurk R4: leht „Külas Eesti kodus”, ennusta ja loe (9) → Märka (4) → mida sa ütled? (3) → lüngad (5) → hääldusnurk: kooki / koogi (4) → paaris: uksel ja laua ääres (5) → külaskäik algusest lõpuni (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → leht → Märka → lüngad → külaskäik → väljumine; viisakad väljendid, hääldusnurk ja paaristöö koju (Harjuta).',
  alt: 'ajakirja lehe asemel päris elu: õppija räägib, kuidas tema kodumaal külla minnakse, ja paar võrdleb seda lehega (mis on sama, mis teisiti).',
  extra: 'paar mängib külaskäigu teist korda kiiremini; võõrustaja pakub nüüd midagi, mida külaline ei söö, ja külaline keeldub viisakalt ja pakub ise midagi.',
  errors: ['„Tule sisse!” võõrale → Tulge sisse! (teie-vorm)', '„Kas soovite tee?” → Kas soovite teed? (mida?)', '„võtke kook” → võtke kooki', '„lähen sõbrale külas” → lähen sõbrale külla (kuhu?), olen sõbra juures külas (kus?)'],
};
const P072 = {
  goal: 'õppija loeb maja teadetetahvlilt kolme naabri palvet (eksaminurk R2), palub abi Kas sa saad / Kas te saate + da-vorm ja küsib luba Kas ma võin + da-vorm ning kirjutab enne ärasõitu naabrile sõnumi, millele kaaslane naabrina vastab.',
  core: 'Mäletad? suuliselt: mida sa ütled külalisele uksel (tund 71), mida sa ütled, kui õpetaja räägib kiiresti (tund 67), mis kursusele sa tahaksid minna (tund 66) (3) → sõnad (4) → eksaminurk R2: teadetetahvel, ennusta ja loe (9) → proovi: palu naabrilt (3) → Märka (4) → lüngad (5) → hääldusnurk: ai, äi, õi (3) → paaris: palu ja vasta (5) → sõnum naabrile (10) → loe kaaslase sõnumit ja vasta (5) → väljumine: üks palve uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'teadetetahvel → Märka → lüngad → sõnum naabrile → kaaslase vastus → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'naabri asemel töö: õppija läheb nädalaks puhkusele ja kirjutab kolleegile, mida tööl teha (Kas sa saad … ? Kas ma võin …?), kolleeg vastab.',
  extra: 'paar kirjutab oma maja teadetetahvlile ühe päris palve (5–6 lauset) ja teine paar vastab sellele.',
  errors: ['„Kas te saate mind aitama?” → Kas te saate mind aidata? (saama + da-vorm)', '„Kas ma võin jätan auto?” → Kas ma võin auto jätta?', '„Palun sõbrale” → palun sõbralt (kellelt?)', '„Kas sa saad kastma lilled?” → Kas sa saad lilli kasta?'],
};
const P073 = {
  goal: 'õppija saab aru kuuest häälsõnumist, kes tuleb ja kes ei tule ning miks (eksaminurk L3), ütleb Hea meelega!, Muidugi!, Kahjuks ma ei saa tulla, sest …, ma pean töötama, Äkki pühapäev sobib? ning lepib kaaslasega varjatud kalendrite järgi kokku külaskäigu aja.',
  core: 'Mäletad? suuliselt: kellelt sa viimati abi palusid (tund 72), mida sa ütled külalisele laua ääres (tund 71), mida sa teed kord nädalas (tund 69) (3) → sõnad (4) → kuus häälsõnumit 2×, eksaminurk L3 (9) → Märka (4) → proovi: jah või ei? (3) → lüngad (5) → hääldusnurk: räägi kaasa (3) → olukord ↔ kutse (5) → millal sa saad? VARJATUD KALENDRIGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'häälsõnumid → Märka → lüngad → millal sa saad? → väljumine; olukord ↔ kutse ja hääldusnurk koju (Harjuta).',
  alt: 'kaartide asemel päris elu: kumbki vaatab oma telefoni kalendrit ja paar otsib järgmisel nädalal ühe aja, millal nad saavad koos kohvi juua.',
  extra: 'õppija vastab kolmele kutsele (kino, sünnipäev, matk) suuliselt: üks kord „jah”, üks kord „ei” põhjusega, üks kord uue ajaga.',
  errors: ['„Ma ei saa tulema” → Ma ei saa tulla (saama + da-vorm)', '„Ma pean töötada” → Ma pean töötama (pidama + ma-vorm)', '„Kahjuks ma ei saa, sellepärast et …” → … sest …', '„Kas pühapäev sobivad?” → Kas pühapäev sobib?'],
};
const P074 = {
  goal: 'õppija saab aru kahe naabri vestlusest hoovipeost (õige / vale), ütleb ja kirjutab Aitäh kutse / abi / kingituse / toreda õhtu / toidu / lillede eest!, Palun anna / andke teada!, kirjutab etteütluse ning kirjutab kutse kaardi järgi sõbrale peost (eksaminurk W1, 45–60 sõna).',
  core: 'Mäletad? suuliselt: kuidas sa ütled „jah” ja kuidas „ei” (tund 73), mida sa palud naabrilt, kui sa ära sõidad (tund 72), mida sa tahad ja hakkad õppimiseks tegema (tund 68) (3) → sõnad (4) → naabrite vestlus 2× (8) → Märka (4) → proovi: kelle eest sa tänad? (3) → lüngad (5) → hääldusnurk: õ, ä, ö, ü (3) → etteütlus (5) → hoovipidu: kiri sõbrale (12) → väljumine: üks lause (2) → kodutöö ja enesekontroll (3).',
  short: 'vestlus → Märka → lüngad → kiri sõbrale → väljumine; etteütlus ja hääldusnurk koju (Harjuta).',
  alt: 'hoovipeo asemel päris kutse: õppija toob oma töö, kooli või maja päris kutse (sünnipäev, jõulupidu, koosolek) ja kirjutab selle järgi sõbrale samade punktide järgi.',
  extra: 'õppija kirjutab kolm lühikest tänu: naabrile, kolleegile ja sõbrale (Aitäh … eest! + üks lause, mis oli tore).',
  errors: ['„Aitäh kutse jaoks” → Aitäh kutse eest', '„Aitäh kingitus eest” → Aitäh kingituse eest (kelle? mille? + eest)', '„Aitäh tore õhtu eest” → Aitäh toreda õhtu eest', '„Palun anna tead” → Palun anna teada'],
};
const P075 = {
  goal: 'kontroll 15: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 14; rääkimise 1. osa on tunni 71 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib kaardi järgi, teine vastab; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 71 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse silt ühe sõna järgi, mitte mõtte järgi (lift ↔ uks)', 'kirjutamisel puudub tänu või uus aeg', 'rääkimisel „Tule sisse!” võõrale → Tulge sisse!, „Kas soovite tee?” → teed'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 071 reading → speaking: a visit (roleplay from the door to the goodbye)
  'a2-071': retire(OLD['a2-071'], {
    title: 'Tulge sisse!',
    canDo: 'Ma loen nõuandeid külaskäigu kohta ja räägin külas viisakalt: kutsun sisse, pakun või keeldun, tänan ja lahkun.',
    teacherPage: P071,
    discover: [
      half(teach(tag(B.speaking('071_d_cold', 'Proovi kohe: külaline on sinu ukse taga.', 'Naabriproua tuleb esimest korda sulle külla. Räägi ilma abita.', [
        'Mida sa ütled uksel?',
        'Mida sa talle pakud?',
        'Mida sa ütled, kui ta läheb ära?',
      ], [45, 60]), { task: 'S02', level: 3 }),
      `${planNote(P071)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on naabriproua, kes tuleb esimest korda külla; õpilane on võõrustaja ja räägib ilma abita. Õpetaja ei aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb võõrale teie-vormis (Tulge sisse! Võtke istet!, mitte „Tule sisse!”), kas pakkumises on mida-vorm (Kas soovite teed / kohvi / kooki?), kas lõpp on viisakas (Aitäh, et tulite! Tulge jälle!). Kontrolli 15 rääkimise 1. osa on selle paralleel (sama olukord, uus küsija, samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('071_d_vocab', 'Tunni sõnad.', ['külaline — гость', 'võõrustaja — хозяин дома', 'kutse — приглашение', 'kingitus — подарок', 'külla — в гости (куда?)', 'külas — в гостях (где?)', 'pakkuma — предлагать', 'sussid — тапочки', 'esik — прихожая', 'tänama — благодарить']),
        { review: ['hilinema', 'plaan', 'vahetus'] }), { topic: ['külaline', 'külalist', 'külalisele', 'külalised', 'külalistele', 'võõrustaja', 'võõrustajale', 'võõrustajat', 'kutse', 'kutsus', 'kutsub', 'kingitus', 'kingitust', 'kingituse', 'külla', 'külas', 'pakkuma', 'pakub', 'pakud', 'sussid', 'susse', 'esik', 'esikus', 'tänama', 'tänan', 'šokolaad', 'kallist', 'jalast', 'pahane', 'kooki', 'koogi', 'tükki', 'tüki', 'kinki', 'kingi', 'pakki', 'paki', 'naabriproua'] })),
      teach(tag(B.reading('071_d_read', 'Eksaminurk: külas Eesti kodus.', 'Vaata pealkirja: mida lehel on? Siis loe ja vasta.', 'Külas Eesti kodus: viis nõuannet',
        'Kolleeg kutsus sind laupäeval külla? Tore! Siin on viis nõuannet.\n\n1. Lepi aeg kokku. Kui sul on laupäeval vahetus, ütle seda kohe. Kui sa hilined, helista võõrustajale.\n\n2. Võta kaasa väike kingitus: lilled, šokolaad või kook. Kallist kingitust ei ole vaja. Kui sa ei tea, mida võõrustajad söövad, osta lilled.\n\n3. Esikus võta kingad jalast. Paljudes kodudes saad sussid. Võõrustaja ütleb: „Tulge sisse! Võtke istet!”\n\n4. Võõrustaja pakub teed, kohvi ja kooki. Kui sa kohvi ei joo, ütle ausalt: „Aitäh, ma ei joo kohvi. Kas ma võin teed saada?” Keegi ei ole pahane. Kui kook on maitsev, kiida seda: võõrustaja tegi selle ise.\n\n5. Tavaliselt oled külas kaks või kolm tundi. Kui sul on õhtuks teine plaan, ütle lõpus: „Mul on aeg minna. Aitäh kutse eest!”',
        [['Mida teha, kui sa hilined?', 'helistada võõrustajale|helista võõrustajale|helistada|helista'], ['Mis kingitus sobib?', 'lilled, šokolaad või kook|lilled|šokolaad|kook|väike kingitus'], ['Mida sa teed esikus?', 'võtan kingad jalast|võtan kingad ära|kingad jalast|võtta kingad jalast'], ['Mida saad paljudes kodudes?', 'sussid|susse'], ['Mida ütleb võõrustaja?', 'Tulge sisse! Võtke istet!|tulge sisse|võtke istet'], ['Mida küsida, kui sa kohvi ei joo?', 'Kas ma võin teed saada?|kas ma võin teed saada|teed'], ['Kui kaua oled tavaliselt külas?', 'kaks või kolm tundi|kaks-kolm tundi|2–3 tundi|2-3 tundi|kolm tundi|kaks tundi'], ['Mida ütled, kui lähed ära?', 'Mul on aeg minna|Aitäh kutse eest|Mul on aeg minna. Aitäh kutse eest!'], ['Miks tasub kooki kiita?', 'võõrustaja tegi selle ise|ta tegi selle ise|see on kodus tehtud']], 'g_read'), { task: 'R13', harno: 'R4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 4. osas (ajakirja tekst ≈ 150 sõna; eksamil samad küsimused valikvastustega A, B, C), 9 min, ilma abita: üheksa küsimust. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi kolm asja, mis lehel võiks olla (kingitus? kingad? kohv?); siis loeb esimest korda kiiresti ja teist korda küsimuste järgi. Siis joonib õpilane alla kõik käsud (tulge, võtke, võta) ja pakkumise (teed, kohvi, kooki) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: hilinema (tund 57), vahetus (tund 63), plaan (tund 68).'),
      B.notice('071_d_notice', 'Märka: tulge sisse, võtke kooki', [
        'Sõbrale: **tule** sisse! **võta** istet! · Võõrale: **tulge** sisse! **võtke** istet!',
        'Pakkumine (mida?): Kas soovite **teed**, **kohvi** või **kooki**?',
        'Kui sa ei taha: Aitäh, ma ei joo kohvi. · Aitäh, rohkem ei jaksa.',
        'Kuhu? Ma lähen **sõbrale külla**. · Kus? Ma olen **sõbra juures külas**. · Aitäh **kutse** eest!',
        'Vene keeles „проходите, садитесь” — eesti keeles tulge sisse, võtke istet (teie-vorm).',
      ], 'half'),
      half(teach(tag(B.choice('071_d_r1', 'Mida sa ütled?', 'Mis sobib? Vali lause, mida sa ütled.', [
        ['Külaline tuleb uksest sisse.', 'Tere tulemast!', 'Head aega!', 'Head isu!'],
        ['Sa paned toidu külaliste ette.', 'Head isu!', 'Palju õnne!', 'Palun korrake!'],
        ['Sa ei jaksa enam kooki süüa.', 'Aitäh, rohkem ei jaksa.', 'Ei, see ei maitse.', 'Andke veel!'],
        ['Sõber tänab sind abi eest.', 'Pole tänu väärt!', 'Palju õnne!', 'Vabandust!'],
        ['Sa lähed külast ära.', 'Aitäh kutse eest! Oli väga tore.', 'Tere tulemast!', 'Võtke istet!'],
        ['Sinu külaline läheb ära.', 'Tulge jälle!', 'Võtke istet!', 'Head isu!'],
      ], 'half', 'g_read'), { task: 'R12', level: 3 }),
      'Viisakad väljendid nagu Harno A2 lugemise 1. osas (kuus olukorda, kolm valikut), 3 min, ilma abita. Võti: Tere tulemast!, Head isu!, Aitäh, rohkem ei jaksa., Pole tänu väärt!, Aitäh kutse eest! Oli väga tore., Tulge jälle! Pärast ütleb õpilane iga õige väljendi valjusti ja märgib, kas seda ütleb külaline või võõrustaja.')),
    ],
    practice: [
      half(tag(B.gaps('071_p_gaps', 'Sõbrale või võõrale?', 'Kes on külas? Kirjuta sõna õiges vormis.', [
        'Sõber on sinu ukse taga. Sa ütled: [Tule] sisse! (tulema)',
        'Naabriproua tuleb esimest korda. Sa ütled: [Tulge] sisse! (tulema)',
        'Ülemus on sinu juures. Sa ütled: [Võtke] istet! (võtma)',
        'Ma pakun naabrile: Kas te soovite [teed]? (tee)',
        'Sa pakud sõbrale: Kas sa soovid [kohvi]? (kohv)',
        'Laual on kook. Sa ütled külalistele: Võtke [kooki]! (kook)',
        'Laupäeval lähen ma sõbrale [külla]. (kuhu?)',
        'Pühapäeval olin ma õe juures [külas]. (kus?)',
        'Sa lähed ära ja ütled: Aitäh [kutse] eest! (kutsuma)',
        'Sinu kord: Minu külalisele ma ütlen: [Tulge|Tule|Võtke|Võta] … (sinu külaline)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('071_p_pron', 'Hääldusnurk: lühem või pikem?', 'Kumb sõna kõlas, lühem või pikem? Vali ja ütle järele.', [
        ['Sõna 1', 'kooki', 'koogi'],
        ['Sõna 2', 'tükki', 'tüki'],
        ['Sõna 3', 'kinki', 'kingi'],
        ['Sõna 4', 'pakki', 'paki'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 4 min, välted. Ütle igast reast võtmes oleva sõna (kooki, tükki, kinki, pakki); õpilane valib ja kordab. Selgita: koogi (торта, kelle? mille?) — lühem, II välde; kooki (торт, mida? — Võtke kooki!) — pikk, III välde; sama tüki / tükki, kingi / kinki (kingitus), paki / pakki. Pakkumise mida-vorm on tihti pikem — see aitab Märka-kastis. Siis varjutamine: loe „Võtke kooki! Ühe koogi tükk on veel laual.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('071_p_pair', 'Paaris: uksel ja laua ääres.', 'Vaata pilti. A on võõrustaja, B on külaline. Siis vahetage.',
        'Sina oled võõrustaja ja ütled külalisele „teie”. Võta külaline uksel vastu ja kutsu tuppa. Paku kolme asja: tee, kohv, kook. Kui külaline läheb ära, palu tal jälle tulla.',
        'Sina oled külaline. Sul on lilled: kingi need võõrustajale. Sa ei joo kohvi: palu teed. Kooki võta, aga teist tükki enam ei jaksa. Lõpus täna ja ütle, et sul on aeg minna.',
        [], []), { task: 'S06', level: 3, fluency: true }),
      'Paaristöö tunnis pildi järgi, 5 min (üks-ühele: õpetaja on kõigepealt võõrustaja, siis külaline). Pildil on külaskäigu neli sammu ainult nimisõnadega (UKS, KINGITUS, LAUD, KELL): paar räägib iga sammu juures. Kumbki kasutab ainult oma kaarti; valmis lauseid ei ole. Paranda ainult teie-käsk (tulge, võtke) ja mida-vorm (teed, kohvi, kooki). „Sinu kord”: õpilane ütleb lõpus ühe lause, mida tema ütleb oma külalisele, ja kirjutab selle ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('071_t_visit', 'Külaskäik algusest lõpuni.', 'Mängige külaskäik läbi: uks, laud, lahkumine. Siis vahetage rollid.',
        'Sina oled külaline. Sa tuled esimest korda kolleegi vanemate juurde maale ja ütled neile „teie”. Sul on kingitus. Sa ei söö liha ja ei joo kohvi. Kell viis läheb sinu buss. Kiida kodu ja toitu, siis jäta viisakalt hüvasti.',
        'Sina oled võõrustaja. Võta külaline uksel vastu ja kutsu tuppa. Paku süüa ja juua: supp lihaga, kohv, kook. Küsi kaks küsimust: kust ta pärit on ja mida ta teeb. Lõpus palu tal jälle tulla.',
        [], []), {
        taskType: 'roleplay',
        support: ['Tere! Need lilled on teile.', 'Aitäh, ma ei söö liha. Kas ma võin …?', 'Mul on aeg minna. Aitäh kutse eest!'],
        stretch: 'Räägi laua ääres ka oma kodumaast: kuidas seal külas käiakse?',
      }), { task: 'S10', main: true, level: 4 }),
      'Põhiülesanne, 12 min: külaskäik algusest lõpuni, nüüd ilma pildita ja uue olukorraga (maal, kolleegi vanemad). A ja B ei loe teise kaarti. Võõrustaja pakub meelega liha ja kohvi; külaline keeldub viisakalt ja palub midagi muud; kell viis lahkub ta. Siis vahetage rollid. Üks-ühele: õpetaja on võõrustaja, siis külaline. Paranda ainult tulge / võtke, mida-vorm ja lõpp. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: kodumaa külaskäigud.'),
      half(homeTask(teach(tag(B.speaking('071_t_home', 'Kodus: külaline minu kodus.', 'Salvesta 45 sekundit: kuidas sa külalise vastu võtad. Harjuta → moodul 15.', [
        'Kes sulle külla tuleb? Mida sa ütled uksel? Mida sa pakud? Mida ütled lõpus?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib ilma paberita, kuidas ta oma külalist vastu võtab (Tule / Tulge sisse!, Kas soovid / soovite …?, Tule / Tulge jälle!). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 15: tule / tulge, võta / võtke, teed / kohvi / kooki, külla / külas (10 min).'))),
      half(exitCheck(tag(B.speaking('071_t_exit', 'Väljumine: uksel ja laua ääres.', 'Ütle 30 sekundiga: mida sa ütled oma külalisele?', [
        'Uksel? Laua ääres? Lõpus?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('071_t_self', ['Leian lehelt, mida külaline ja võõrustaja teevad.', 'Ütlen: tule / tulge sisse, võtke istet, Kas soovite teed?', 'Mängin külaskäigu läbi uksest kuni lahkumiseni.'], 'Tund 71 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (külaline) ütleb, kas ta tundis end oodatuna. Õpilane kirjutab ühe lause (Tulge sisse! Kas soovite …?) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 072 reading → writing: asking a neighbour (message the classmate answers)
  'a2-072': retire(OLD['a2-072'], {
    title: 'Kas te saate aidata?',
    canDo: 'Ma loen naabrite teateid, palun viisakalt abi ja luba ning kirjutan naabrile sõnumi, millele ta vastab.',
    teacherPage: P072,
    discover: [
      teach(tag(v6(B.vocab('072_d_vocab', 'Tunni sõnad.', ['palve — просьба', 'paluma — просить', 'aitama — помогать', 'naaber — сосед', 'kastma — поливать', 'võti — ключ', 'postkast — почтовый ящик', 'kolima — переезжать', 'tooma — приносить', 'ära sõitma — уезжать']),
        { review: ['kuulutus', 'tasuta', 'õhtuti'] }), { topic: ['palve', 'palvet', 'paluma', 'palun', 'aitama', 'aidata', 'aitajad', 'naaber', 'naabrid', 'naabrit', 'naabrile', 'naabrilt', 'naabriga', 'kastma', 'kasta', 'võti', 'võtme', 'postkast', 'postkastist', 'kolima', 'kolime', 'kolid', 'laenama', 'laenata', 'sõitma', 'sõidan', 'teadetetahvel', 'teadetetahvlil', 'majaelanikud', 'trepikoda', 'diivan', 'kapp', 'kapiga', 'pitsa', 'jalgratas', 'jalgratta', 'teler', 'teleri', 'kõrvale'] }), planNote(P072)),
      teach(tag(B.adsmatch('072_d_board', 'Eksaminurk: maja teadetetahvel.', 'Loe teateid. Milline teade sobib olukorda? Kirjuta täht.', [
        ['A. Korter 5', 'Sõidan reedel nädalaks Tartusse. Kas keegi saab minu lilli kasta? Võtme toon neljapäeval. Helistage õhtuti! Laine'],
        ['B. Korter 9', 'Kolime laupäeval. Kas kaks tugevat naabrit saavad meid kella kümnest kaheteistkümneni aidata? Pärast on kõigile pitsa. Martin'],
        ['C. Kuulutus', 'Annan tasuta ära laste jalgratta ja kaks tooli. Tulge vaatama pühapäeval kella ühest kolmeni. Ülle, korter 14'],
        ['D. Majahaldur', 'Teisipäeval kella üheksast üheni ei ole majas vett, sest meister parandab torusid. Palun võtke vett varem.'],
        ['E. Korter 2', 'Kas ma võin laupäeval oma auto kaheks tunniks maja ette jätta? Toon uut mööblit. Kirjutage, kui see segab. Peeter'],
        ['F. Leitud!', 'Trepil olid kellegi võtmed. Need on minu juures, korter 7. Küsige pärast kella kuut.'],
        ['G. Korter 11', 'Kas keegi saab kolmapäeviti kella neljast kuueni minu kuueaastase pojaga olla? Maksan hästi. Tiiu'],
      ], [
        ['Sa oled järgmisel nädalal kodus ja sulle meeldivad taimed.', 'A'],
        ['Sul on laupäeva hommikul aega ja sa oled tugev.', 'B'],
        ['Sinu laps vajab ratast, aga raha on vähe.', 'C'],
        ['Sa tahad teisipäeva hommikul pesu pesta.', 'D'],
        ['Sa ei leia oma võtmeid.', 'F'],
        ['Sul on kolmapäeval pärast tööd vaba aeg ja sulle meeldivad lapsed.', 'G'],
        ['Naaber küsib luba, sest tal on vaja maja ees parkida.', 'E'],
        ['Sa saad naabrit aidata, aga helistada saad ainult õhtul.', 'A'],
        ['Sa tahad uude korterisse toole, aga raha ei ole.', 'C'],
        ['Sa töötad kodus ja tahad teisipäeval kell üksteist suppi keeta.', 'D'],
      ], 'g_read'), { harno: 'R3', task: 'R07', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 3. osas (lühikesed teated ja olukorrad, kümme olukorda, seitse teadet), 9 min, ilma abita. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirjade järgi, kes teate kirjutas; siis loeb ja otsib olukorra juurde mõtte, mitte ühe sõna (raha on vähe → tasuta, C). Võti: A, B, C, D, F, G, E, A, C, D. Siis joonib õpilane alla kõik palved (Kas keegi saab …?, Kas … saavad …?, Kas ma võin …?) — Märka-kastis teeb ta nendest reegli. Vanad sõnad: kuulutus (tund 62), tasuta ja õhtuti (tund 66).'),
      half(teach(tag(v6(B.writing('072_d_try', 'Proovi: palu naabrilt.', 'Sa sõidad ära. Kirjuta naabrile kaks palvet.', [2, 2]), { lines: 2 }), { task: 'W10', level: 3 }),
      'Lugemistund, 1. katse enne Märka-kasti (3 min): õpilane kirjutab kaks palvet ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „Kas te saate kastma?”, „Kas ma võin jätan …?”); pärast lünkade ülesannet parandab õpilane need ise (Kas te saate kasta?, Kas ma võin jätta?).')),
      half(B.notice('072_d_notice', 'Märka: Kas te saate aidata?', [
        'Sõbrale: Kas sa **saad** mind **aidata**? · Kas sa saad lilli **kasta**?',
        'Võõrale: Kas te **saate** mind aidata? · Kas te saate posti **võtta**?',
        'Luba: Kas ma **võin** auto siia **jätta**? · Kas ma võin homme **tulla**?',
        'Pärast saad, saate, võin tuleb da-vorm: aidata, kasta, võtta, jätta, tulla.',
        'Vene keeles „можете помочь?” — eesti keeles Kas te saate aidata? (saama + da-vorm).',
      ])),
    ],
    practice: [
      half(tag(B.gaps('072_p_gaps', 'Palu abi.', 'Mida sa vajad? Kirjuta palve õiges vormis.', [
        'Sa sõidad ära. Sa küsid sõbralt: Kas sa [saad] mu lilli kasta? (saama)',
        'Ma küsin vanalt naabrilt: Kas te [saate] mind aidata? (saama)',
        'Sinu kapp on raske. Kas te saate mind [aidata]? (aitama)',
        'Ma olen nädal aega ära. Kas sa saad lilli [kasta]? (kastma)',
        'Sinu postkast on täis. Kas te saate posti [võtta]? (võtma)',
        'Ma tulen autoga. Kas ma [võin] auto maja ette jätta? (võima)',
        'Sa küsid naabrilt: Kas ma võin auto siia [jätta]? (jätma)',
        'Naaber kutsub sind kohvile. Kas ma võin homme [tulla]? (tulema)',
        'Sinu sõber kolib. Sa küsid: Kas ma võin sind [aidata]? (aitama)',
        'Sinu kord: Ma küsin naabrilt: Kas te saate [aidata|kasta|võtta|tuua|tulla|anda|hoida] …? (sinu palve)',
      ], '', 'half'), { task: 'G08' })),
      half(teach(tag(v6(B.choice('072_p_pron', 'Hääldusnurk: ai, äi, õi.', 'Mis sõna õpetaja ütles? Vali ja ütle järele.', [
        ['Sõna 1', 'saate', 'sate'],
        ['Sõna 2', 'aidata', 'adata'],
        ['Sõna 3', 'võin', 'võn'],
        ['Sõna 4', 'naaber', 'naber'],
      ], 'half', 'g_notice'), { pronunciation: 'diftongid' }), { task: 'G04' }),
      'Hääldusnurk, 3 min, diftongid ja pikk täishäälik: ütle igast reast võtmes oleva sõna (saate, aidata, võin, naaber); õpilane valib ja kordab. ai (aidata, aitäh), äi (näide), õi (võin) on üks silp — häälda mõlemad tähed ilma pausita (mitte „a-i-da-ta”); pikk aa (saate, naaber) on selgelt pikem kui lühike a. Siis varjutamine: loe „Kas te saate mind aidata? Kas ma võin auto siia jätta?”, õpilane räägib kohe kaasa, kaks korda; palve lõpus läheb hääl alla.')),
      teach(tag(B.rolecards('072_p_pair', 'Paaris: palu ja vasta.', 'A kolib ja palub abi. B on naaber. Siis vahetage.',
        'Sina kolid laupäeval. Palu naabrilt kolm asja: hoida ust lahti, laenata tooli, aidata raske kapiga. Ütle naabrile „teie”. Lõpus täna.',
        'Sina oled naaber. Kahele palvele vasta „Hea meelega!”. Ühele palvele vasta: „Kahjuks ei saa, sest …”. Siis palu A-lt ise üht asja.',
        [], []), { task: 'S11', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja on naaber ja keeldub ühe palve puhul; siis vahetus). Valmis lauseid ei ole: õpilane teeb palve ise (Kas te saate …? Kas ma võin …?). Paranda ainult saama / võima + da-vorm ja teie-vorm. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('072_t_msg', 'Sõnum naabrile.', 'Sa sõidad nädalaks ära. Kirjuta naabrile 30–50 sõna.', 'teade', {
        situation: 'Sa sõidad nädalaks ära. Kodus on lilled ja postkast. Sa tunned naabrit vähe ja ütled talle „teie”. Naaber loeb sinu sõnumi ja vastab.',
        points: ['kes sa oled ja miks sa kirjutad', 'mida naaber peab tegema (kaks palvet)', 'kus on võti ja millal sa tagasi tuled', 'kuidas sa tänad'],
        words: [30, 50],
      }), {
        taskType: 'message', peerReply: true, realAddressee: 'naaber (kursusekaaslane), kes loeb sõnumi ja vastab sulle',
        support: ['Tere! Ma elan korteris …', 'Kas te saate … kasta / võtta?', 'Suur aitäh! Ma toon teile …'],
        stretch: 'Paku naabrile ka oma abi: mida sina saad tema heaks teha?',
      }), { task: 'W04', main: true, level: 4 }),
      'Põhiülesanne (sama vorm kui Harno A2 kirjutamise 2. osa: sõnum, vähemalt 30 sõna), 10 min, igaüks ise: sõnum naabrile (kes ma olen, kaks palvet, võti ja tagasituleku päev, tänu). Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad ja kaaslane vastab naabrina. Üks-ühele: õpetaja on naaber. Kontrolli: Kas te saate + da-vorm, Kas ma võin + da-vorm, teie-vorm. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: abi pakkumine.'),
      half(teach(tag(v6(B.writing('072_t_reply', 'Vasta naabrile.', 'Loe kaaslase sõnumit. Vasta 2–3 lausega: jah või ei.', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R15', level: 3 }),
      'Kaaslase sõnum kui lugemistekst, 5 min: õpilane loeb sõnumi nagu naaber ja vastab igale palvele (Hea meelega kastan lilli. Kahjuks ma ei saa posti võtta, sest …). Kui ta ei leia sõnumist, kus võti on või millal naaber tagasi tuleb, on sõnumis punkt puudu — see on kirjutajale tagasiside. Kirjutaja loeb vastuse ja parandab väljumisel ühe palve.')),
      half(homeTask(teach(v6(tag(B.speaking('072_t_home', 'Kodus: minu eesti keele võrgustik.', 'Otsi Sõnaveebist kolm sõna. Salvesta 45 sekundit. Harjuta → moodul 15.', [
        'Ava Sõnaveeb (https://sonaveeb.ee) ja otsi sõnad „palve”, „naaber” ja „külaline”.',
        'Mis näitelause sulle meeldis? Loe see ette.',
        'Mis uue sõna sa leidsid? Kellele sa selle sõnaga palve ütled?',
      ], [45, 60]), { task: 'S15' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje, salvestusena): õppija avab ise päris eestikeelse sõnaraamatu Sõnaveeb (lehte sisse ei kopeerita), otsib kolm mooduli sõna, loeb ette ühe päris näitelause ja ütleb oma palve uue sõnaga. Järgmise tunni „Mäletad?” küsib, mis näitelause ta leidis. Harjuta → moodul 15: Kas sa saad / Kas te saate + da-vorm, Kas ma võin + da-vorm (10 min).'))),
      half(exitCheck(tag(v6(B.writing('072_t_exit', 'Väljumine: parem palve.', 'Kirjuta üks palve uuesti, kaaslase vastuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('072_t_self', ['Leian teadetest, kes mida vajab.', 'Kirjutan: Kas te saate …? Kas ma võin …? + da-vorm.', 'Naaber saab mu sõnumist aru ja vastab.'], 'Tund 72 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (naaber) ütleb, kas sõnumist sai aru. Õpilane kirjutab ühe lause (Kas te saate …?) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 073 listening → speaking: yes or no (information gap, hidden calendars)
  'a2-073': retire(OLD['a2-073'], {
    title: 'Hea meelega! Kahjuks ei saa.',
    canDo: 'Ma saan häälsõnumitest aru, kes tuleb ja kes ei tule, vastan kutsele viisakalt jah või ei ja lepin kaaslasega kokku aja.',
    teacherPage: P073,
    discover: [
      teach(tag(v6(B.vocab('073_d_vocab', 'Tunni sõnad.', ['hea meelega — с удовольствием', 'muidugi — конечно', 'kahjuks — к сожалению', 'kahju — жаль', 'sobima — подходить', 'äkki — может быть', 'juubel — юбилей', 'kokku saama — встречаться', 'teada andma — сообщить', 'aadress — адрес']),
        { review: ['vahetus', 'kursus', 'kordama'] }), { topic: ['meelega', 'muidugi', 'kahjuks', 'kahju', 'sobima', 'sobib', 'äkki', 'juubel', 'kokku', 'saame', 'teada', 'aadress', 'aadressi', 'kartulisalat', 'kartulisalati', 'trenni', 'trenn', 'õhtusöögile', 'kalender', 'kalendrit', 'häälsõnum', 'häälsõnumit'] }), planNote(P073)),
      twice(teach(tag(B.examListen('073_d_replies', 'Eksaminurk: kuus häälsõnumit.', 'Mari kutsus sõbrad sünnipäevale. Kuula kaks korda, vali õige vastus.', 'choice', [
        'Jaanika: Tere, Mari! Aitäh kutse eest! Ma tulen hea meelega. Ma toon kaasa kartulisalati, see on mul alati hea. Kas ma võin ka oma õe kaasa võtta? Ta on just Tartust tulnud ja tunneb siin vähe inimesi.',
        'Peeter: Tere, Mari! Kahjuks ma ei saa tulla, sest mul on laupäeval õhtune vahetus. Ma pean töötama kella kümneni. Äkki saame pühapäeval kohvikus kokku? Mina maksan kohvi eest!',
        'Leena: Mari, tere! Muidugi tulen, aga natuke hiljem, kell seitse. Laupäeval kella viieni olen ma kursusel ja siis pean ma lapse trenni viima. Kas ma võin auto sinu maja ette jätta?',
        'Andrus: Tere! Siin Andrus. Laupäeval on minu ema juubel Pärnus, nii et ma ei saa tulla. Mul on väga kahju! Kas järgmine nädal sobib? Ma tahan sulle kingituse tuua. Palun tervita kõiki!',
        'Rasmus: Tere, Mari! Siin Rasmus, sinu naaber. Aitäh kutse eest, aga ma ei tea veel. Võib-olla pean laupäeval tööle minema. Ma annan homme õhtul teada. Kui ma tulen, toon kitarri.',
        'Kati: Tere, Mari! Hea meelega tulen! Aga mul ei ole autot. Kas sa saad mulle oma aadressi saata? Ja palun korda, mis kell pidu algab. Ma tulen bussiga ja toon kaasa väikese kingituse.',
      ], [
        ['Mida toob Jaanika kaasa?', 'kartulisalati', 'koogi', 'lilled'],
        ['Keda tahab Jaanika kaasa võtta?', 'oma õe', 'oma ema', 'oma kolleegi'],
        ['Miks Peeter ei saa tulla?', 'tal on vahetus', 'ta on haige', 'ta on Pärnus'],
        ['Mida pakub Peeter?', 'kohvi pühapäeval', 'lõunat laupäeval', 'kino reedel'],
        ['Mis kell tuleb Leena?', 'kell seitse', 'kell viis', 'kell kümme'],
        ['Kuhu viib Leena enne pidu lapse?', 'trenni', 'kooli', 'vanaema juurde'],
        ['Miks Andrus ei tule?', 'tema emal on juubel', 'ta peab töötama', 'tal ei ole autot'],
        ['Mida tahab Andrus Marile tuua?', 'kingituse', 'kartulisalati', 'kitarri'],
        ['Millal annab Rasmus teada?', 'homme õhtul', 'täna', 'pühapäeval'],
        ['Mida toob Rasmus, kui ta tuleb?', 'kitarri', 'pitsa', 'salati'],
        ['Kuidas Kati tuleb?', 'bussiga', 'autoga', 'jala'],
        ['Mida palub Kati?', 'aadressi', 'autot', 'telefoninumbrit'],
      ], 'g_listen'), { task: 'L01', harno: 'L1', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 1. osas (lühikesed teated, valik kolmest, kaksteist küsimust, kaks korda), 9 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne küsimused. Kuula, kes tuleb, kes ei tule ja miks.” Esimesel korral märgib õpilane kindlad vastused, teisel korral ülejäänud. Võti: igal real on õige esimene vastus (lehel on järjekord segatud). Siis loe stsenaariumist kõik „jah”-id (Hea meelega!, Muidugi tulen) ja „ei”-d (Kahjuks ma ei saa tulla, sest …) — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: vahetus (tund 63), kursus (tund 66), kordama (tund 67). Uus salvestus (073_d_replies); vana 073_d_msgs jääb alles.')),
      half(B.notice('073_d_notice', 'Märka: hea meelega, kahjuks ei saa', [
        'Jah: **Hea meelega!** · **Muidugi** tulen!',
        'Ei: **Kahjuks** ma **ei saa** **tulla**, **sest** mul on vahetus.',
        'Põhjus: ma **pean** **töötama** · ma pean lapse trenni viima',
        'Uus aeg: **Äkki** pühapäeval? · Kas järgmine nädal **sobib**?',
        'Vene keeles „к сожалению, не могу прийти” — eesti keeles kahjuks ma ei saa tulla (saama + da-vorm).',
      ])),
      half(teach(tag(v6(B.writing('073_d_try', 'Proovi: jah või ei?', 'Sõber kutsub sind laupäeval külla. Kirjuta kaks vastust: jah ja ei.', [4, 4]), { lines: 4 }), { task: 'W11', level: 3 }),
      'Kuulamistund, 1. katse pärast Märka-kasti (3 min): õpilane kirjutab ilma abita kaks vastust. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „ma ei saa tulema”, „ma pean töötada”); pärast lünkade ülesannet parandab õpilane need ise (ei saa tulla, pean töötama).')),
    ],
    practice: [
      half(tag(B.gaps('073_p_gaps', 'Jah või ei?', 'Loe olukorda. Kirjuta vastus õiges vormis.', [
        'Sõber kutsub sind kinno. Sa tahad minna. Hea [meelega]! (meel)',
        'Kolleeg küsib, kas sa tuled peole. [Muidugi] tulen! (kindlasti, jah)',
        'Sul on laupäeval töö. [Kahjuks] ma ei saa. (kahju)',
        'Ma olen haige. Ma ei [saa] tulla. (saama)',
        'Ma ei tule, [sest] mul on õhtune vahetus. (miks?)',
        'Mul on laupäeval vahetus. Ma [pean] töötama. (pidama)',
        'Sa ei saa tulla, sest sa pead [töötama]. (ma töötan)',
        'Sa pakud uut aega: [Äkki] pühapäeval? (võib-olla)',
        'Ma küsin sõbralt: Kas reede [sobib]? (sobima)',
        'Sinu kord: Laupäeval ma [ei saa tulla|saan tulla|pean|tulen|lähen] … (sinu laupäev)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.speaking('073_p_pron', 'Hääldusnurk: räägi kaasa.', 'Räägi õpetajaga koos. Ütle iga lause kaks korda.', [
        'Hea meelega! Ma tulen.',
        'Kahjuks ma ei saa, sest ma pean töötama.',
        'Äkki pühapäeval? Kas see sobib?',
        'Sinu kord: vasta kutsele oma lausega.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 3 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (KAHjuks, MEElega, ÄKki); „Hea meelega!” on rõõmus, hääl läheb lõpus alla; „Kahjuks …” on rahulik, mitte kurb. Kas-küsimus läheb lõpus alla. Lõpus „Sinu kord”: õpilane vastab kutsele oma lausega.')),
      teach(tag(B.adsmatch('073_p_match', 'Mis kutse sobib?', 'Loe kutseid. Kirjuta olukorra juurde sobiv täht.', [
        ['A. Sünnipäev', 'Laupäeval kell 18 Mari juures, Kase tänav 5. Palun anna teada reedeks.'],
        ['B. Kino', 'Reedel kell 21 kinos. Pilet 8 eurot. Kirjuta Peetrile.'],
        ['C. Matk', 'Pühapäeval kell 9 Aegviidus. Võta kaasa vesi ja võileib.'],
        ['D. Lõuna', 'Neljapäeval kell 12 kohvikus kolleegidega. Igaüks maksab ise.'],
        ['E. Lastepidu', 'Laupäeval kell 12–15 mänguväljakul. Lapsed 3–7 aastat.'],
      ], [
        ['Sulle meeldib loodus ja pühapäev on vaba.', 'C'],
        ['Sinu poeg on viis aastat vana ja laupäeval vaba.', 'E'],
        ['Ma tahan reede õhtul filmi vaadata.', 'B'],
        ['Sa tahad tööl kolleegidega koos süüa.', 'D'],
        ['Sinu sõbral on sünnipäev ja sa tahad teda õnnitleda.', 'A'],
        ['Ma olen laupäeval lapsega vaba kella kolmeni.', 'E'],
      ], 'g_use'), { task: 'R02', level: 3 }),
      'Olukord ↔ kutse (Harjuta = olukord + konstruktsioon), 5 min, ilma abita: õpilane loeb olukorra ja otsib kutsest mõtte, mitte ühe sõna (laupäeval lapsega kella kolmeni → lastepidu, E). Võti: C, E, B, D, A, E. Siis vastab õpilane kahele kutsele ilma valmis lauseteta: üks kord „Hea meelega!”, üks kord „Kahjuks ma ei saa, sest …” ja uus aeg (Äkki …?) — ja kirjutab ühe vastuse Harjutasse. Üks-ühele: õpetaja kutsub, õpilane vastab.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('073_t_plan', 'Millal sa saad?', 'Ära näita kalendrit. Leidke koos aeg, millal te kohtute.',
        'Sinu nädal: E–R töö kella kaheksast neljani. Teisipäeva õhtul on trenn kell kuus. Neljapäeva õhtul on keelekursus kella kuuest kaheksani. Laupäeval sõidad hommikul vanemate juurde, tagasi oled kell viis. Pühapäev on vaba. Kutsu B enda juurde õhtusöögile ja leidke aeg.',
        'Sinu nädal: esmaspäeval, kolmapäeval ja reedel on õhtune vahetus kella kahest kümneni. Teisipäev ja neljapäev on vabad. Laupäeval kella kaheteistkümnest kolmeni on lapse sünnipäev. Pühapäeval töötad kella kümnest kuueni. Vasta A kutsele: ütle, millal sa ei saa ja miks, ja paku ise aega.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Kas sa saad … õhtul?', 'Kahjuks ei saa, sest ma pean …', 'Äkki … sobib?'],
        stretch: 'Lepi kokku ka, mida B kaasa toob ja kuidas ta sinu juurde saab.',
      }), { task: 'S05', main: true, level: 4 }),
      'Põhiülesanne, 12 min, varjatud infoga. A ja B ei näita kalendrit: A kutsub, B vastab; kumbki ütleb, millal ta ei saa ja miks (ma pean töötama, mul on trenn), ja pakub ise aega, kuni leitakse sobiv (võti: laupäeval pärast viit või pühapäeva õhtul pärast kuut). VARJATUD INFO (ütle alles siis, kui paar on kokku leppinud; kaartidel seda ei ole): „A-le helistas ema — laupäeval jääd sa maale ööseks.” Paar muudab aega ja ütleb uue kokkuleppe. Üks-ühele: õpetaja on B. Paranda ainult ei saa + da, pean + ma, sest. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida tuua ja kuidas tulla.'),
      half(homeTask(teach(tag(B.speaking('073_t_home', 'Kodus: vasta kutsele.', 'Salvesta kaks vastust: üks „jah”, üks „ei”. Harjuta → moodul 15.', [
        'Sõber kutsub sind reedel kinno ja laupäeval matkale. Ühele ütle „jah”, teisele „ei” põhjusega ja paku uut aega.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija vastab kahele kutsele (Hea meelega! / Kahjuks ma ei saa, sest …, Äkki …?). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 15: hea meelega, kahjuks, ei saa + da-vorm, pean + ma-vorm, sest, sobib (10 min).'))),
      half(exitCheck(tag(B.speaking('073_t_exit', 'Väljumine: meie aeg.', 'Ütle 30 sekundiga: millal te kohtute ja miks just siis?', [
        'Millal? Miks mitte teisel päeval? Mida keegi toob?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('073_t_self', ['Saan häälsõnumitest aru, kes tuleb ja kes ei tule.', 'Ütlen: Hea meelega! Kahjuks ma ei saa tulla, sest …', 'Lepin kaaslasega kokku aja.'], 'Tund 73 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas kokkulepe oli selge. Õpilane kirjutab ühe lause (Kahjuks ma ei saa …, sest …) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 074 listening → writing: thanks and an invitation (mediation from a card, W1; the module's last teaching lesson)
  'a2-074': retire(OLD['a2-074'], {
    title: 'Aitäh kutse eest!',
    canDo: 'Ma saan aru, kuidas naabrid peo plaanivad, tänan õigesti ja kirjutan kutse kaardi järgi sõbrale peost.',
    teacherPage: P074,
    discover: [
      teach(tag(v6(B.vocab('074_d_vocab', 'Tunni sõnad.', ['pidu — праздник, вечеринка', 'hoov — двор', 'kutsuma — приглашать', 'salat — салат', 'laud — стол', 'tool — стул', 'tänu — благодарность', 'tore — приятный', 'maitsev — вкусный', 'lõbus — весёлый']),
        { review: ['vahetus', 'tasuta', 'hilinema'] }), { topic: ['pidu', 'peo', 'peole', 'hoovipidu', 'hoovipeo', 'hoovipeole', 'hoov', 'hoovis', 'korraldama', 'korraldab', 'grill', 'grilli', 'tänu', 'tore', 'toreda', 'maitsev', 'lõbus', 'kartulisalati', 'vorsti', 'majaelanikud', 'lillede', 'kingituse'] }), planNote(P074)),
      twice(teach(tag(B.examListen('074_d_party', 'Eksaminurk: hoovipidu.', 'Kuula naabrite vestlust kaks korda. Kas lause on õige?', 'truefalse', [
        'Tiina: Tere, Marek! Kas sa said minu kutse? Laupäeval on meie maja hoovipidu.',
        'Marek: Tere, Tiina! Jah, aitäh kutse eest! Ma tulen hea meelega, aga natuke hiljem. Mul on laupäeval hommikune vahetus, see lõpeb kell neli. Siis sõidan ma kiiresti koju ja tulen kohe hoovi.',
        'Tiina: Pole probleemi. Pidu algab kell neli ja kestab üheksani. Kas sa saad oma grilli kaasa võtta?',
        'Marek: Muidugi. Mida ma veel toon?',
        'Tiina: Iga pere toob ühe toidu. Mina teen kartulisalati ja Ülle teeb kooki.',
        'Marek: Hea. Siis ma toon vorsti ja leiba. Kas meil on lauad ja toolid?',
        'Tiina: Lauad on hoovis. Toolid palun too ise. Ja kui sa hilined, ära muretse, me ootame sind.',
        'Marek: Aitäh! Kas pidu on tasuta?',
        'Tiina: Jah, tasuta. Aga palun anna reedeks teada, mitu inimest teie perest tuleb.',
        'Marek: Selge. Meid on kolm: mina, mu naine ja meie poeg. Aitäh sulle juba ette! Sa oled väga hea naaber.',
        'Tiina: Pole tänu väärt! Ja kui sul on kitarr, võta see ka kaasa. Õhtul tahame koos laulda. Ülle oskab hästi laulda ja tema mees mängib akordioni.',
        'Marek: Tore! Siis on meil päris kontsert. Kas lastele on ka midagi?',
        'Tiina: Jah, hoovis on mängud ja kell kuus tuleb jäätiseauto. Aga palun pange oma autod tänavale, sest hoovis mängivad lapsed. Kas see sobib?',
        'Marek: Muidugi sobib. Me tuleme jala, me elame ju samas majas. Kohtumiseni laupäeval!',
      ], [
        ['Hoovipidu on laupäeval.', true],
        ['Marek tuleb peole kohe kell neli.', false],
        ['Marek võtab kaasa oma grilli.', true],
        ['Kooki teeb Tiina.', false],
        ['Toolid peab iga inimene ise tooma.', true],
        ['Peo eest peab maksma.', false],
        ['Õhtul tahavad naabrid koos laulda.', true],
        ['Marekiga tuleb peole neli inimest.', false],
        ['Tiina küsib Marekilt kitarri.', true],
        ['Pidu kestab kella kümneni.', false],
        ['Ülle mees mängib akordioni.', true],
        ['Lauad peab iga pere ise tooma.', false],
        ['Peo ajal võib auto hoovi panna.', false],
      ], 'g_listen'), { task: 'L05', level: 3 }),
      'Tunni sisend (sama vorm kui Harno A2 kuulamise 2. osa: dialoog, õige / vale, kaks korda), 8 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne laused. Kuula, kes mida teeb ja toob.” Võti: õige, vale (hiljem, vahetus lõpeb kell neli), õige, vale (Ülle), õige, vale (tasuta), õige, vale (kolm), õige, vale (üheksani), õige, vale (lauad on hoovis), vale (autod tänavale). Siis loe stsenaariumist kõik „Aitäh … eest!” ja „Palun anna teada” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: vahetus (tund 63), tasuta (tund 66), hilinema (tund 57). Uus salvestus (074_d_party); vana 074_d_voice jääb alles.')),
      half(B.notice('074_d_notice', 'Märka: aitäh kutse eest!', [
        'Aitäh + kelle? mille? + eest: Aitäh **kutse** eest! · Aitäh **abi** eest!',
        'kingitus → Aitäh **kingituse** eest! · tore õhtu → Aitäh **toreda** õhtu eest!',
        'toit → Aitäh **toidu** eest! · lilled → Aitäh **lillede** eest!',
        'Sõbrale: Palun anna **teada**! · Võõrale: Palun **andke** teada!',
        'Vene keeles „спасибо за приглашение” — eesti keeles aitäh kutse eest (kelle? mille? + eest).',
      ])),
      half(teach(tag(B.speaking('074_d_try', 'Proovi: kelle eest sa tänad?', 'Ütle kaaslasele kolm lauset: keda ja mille eest sa tänad.', [
        'Keda sa sel nädalal tänad? Mille eest?',
      ], [30, 45]), { task: 'S07', level: 3, fluency: true }),
      'Mooduli viimane tund, 1. katse pärast Märka-kasti, ilma valmis lauseteta (3 min): õpilane ütleb oma sõnadega kolm tänu. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „Aitäh kingitus eest”, „Aitäh kutse jaoks”); pärast lünkade ülesannet parandab õpilane need ise (kingituse eest, kutse eest).')),
    ],
    practice: [
      half(tag(B.gaps('074_p_gaps', 'Aitäh … eest!', 'Mille eest sa tänad? Kirjuta sõna õiges vormis.', [
        'Sõber kutsus sind peole. Aitäh [kutse] eest! (kutsuma)',
        'Naaber aitas sul kappi tõsta. Aitäh [abi] eest! (aitama)',
        'Ma sain sünnipäevaks raamatu. Aitäh [kingituse] eest! (kingitus)',
        'Sa olid sõbra juures külas. Aitäh [toreda] õhtu eest! (tore)',
        'Ema tegi sulle süüa. Aitäh [toidu] eest! (toit)',
        'Ma sain sõbralt lilled. Aitäh [lillede] eest! (lilled)',
        'Sõber saatis sulle peost foto. Aitäh [pildi] eest! (pilt)',
        'Sa kutsud sõbra peole. Palun anna [teada] reedeks! (teadma)',
        'Ma kutsun naabrid peole. Palun [andke] teada! (andma)',
        'Sinu kord: Täna ma ütlen: Aitäh [kutse|abi|kingituse|toidu|õhtu|lillede|toreda|pildi] … eest! (sinu tänu)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.choice('074_p_pron', 'Hääldusnurk: õ, ä, ö või ü?', 'Kuula sõna. Kas õ, ä, ö või ü? Vali ja ütle järele.', [
        ['Sõna 1', 'tänu', 'tanu'],
        ['Sõna 2', 'õhtu', 'ohtu'],
        ['Sõna 3', 'söök', 'sook'],
        ['Sõna 4', 'külla', 'kulla'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13', fluency: true }),
      'Hääldusnurk, 3 min, täishäälikud. Ütle igast reast võtmes oleva sõna (tänu, õhtu, söök, külla); õpilane valib. Näita suu kuju: ä — suu lahti, nagu vene „э” laiemalt; õ — huuled laiad, keel taga (mitte „ы”, mitte o); ö — huuled ümarad nagu o, keel ees nagu e; ü — huuled ümarad nagu u, keel ees. Siis varjutamine: loe „Aitäh toreda õhtu ja maitsva söögi eest!”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.dictation('074_p_dictb', 'Etteütlus: kutse ja vastus.', 'Kuula lauset kaks korda. Kirjuta see vihikusse.', [
        'Aitäh kutse eest!',
        'Ma tulen hea meelega.',
        'Kahjuks ma ei saa tulla, sest ma pean töötama.',
        'Kas te saate mind aidata?',
        'Palun anna reedeks teada.',
      ], 5), { task: 'L08', level: 3 }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks; laused on kogu mooduli kordus): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: aitäh (ä, h), meelega (ee), kahjuks (hj), töötama (ö), aidata (ai, d), teada (ea). Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.rolecards('074_p_pair', 'Paaris: räägi kutsest.', 'A räägib kutsest, B küsib. Siis vahetage.',
        'Sinu kaart: GRILLIÕHTU — reedel kell 18, Mere tänav 4, aias; too kaasa üks salat; info: Rein, tel 5222 3344, anna teada neljapäevaks. Räägi B-le kutsest oma sõnadega. Vasta tema küsimustele.',
        'Küsi A-lt: mis pidu see on, kus ja millal, mida kaasa võtta, kellele teada anda. Siis ütle, kas sa tuled, ja täna A-d kutse eest.',
        [], []), { task: 'S13', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja küsib, siis vahetus): suuline vahendus enne kirjutamist. A ei loe kaarti ette, vaid räägib lausetega (Reedel kell kuus on Mere tänaval grilliõhtu.); B küsib ja lõpetab tänuga (Aitäh kutse eest! Ma tulen hea meelega.). Kaardi võti on A kaardil. Paranda ainult Aitäh … eest ja Palun anna teada. „Sinu kord”: õpilane ütleb, mida tema peole kaasa võtab, ja kirjutab selle Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('074_t_card', 'Hoovipidu: kiri sõbrale.', 'Loe kutset. Kirjuta sõbrale 45–60 sõna.', 'kiri', {
        situation: 'Sinu sõber aitas sul eile kolida. Nüüd kutsud sa teda oma maja hoovipeole. Kutse: HOOVIPIDU · laupäev, 21. juuni, kell 16–21 · Lille tänav 7, hoovis · iga pere toob ühe toidu · toolid too ise · info: Tiina, tel 5345 6789 · palun anna teada reedeks. Kirjuta sõbrale sellest peost.',
        points: ['täna sõpra abi eest', 'mis pidu, kus ja millal', 'mida kaasa võtta', 'kellele ja millal teada anda'],
        words: [45, 60],
      }), {
        taskType: 'mediation', realAddressee: 'sõber, kes loeb sinu kirja ja ütleb, kas ta tuleb',
        support: ['aitäh · pidu · kus · millal · mida kaasa · teada anda'],
        stretch: 'Kirjuta ka, kuidas sõber sinna saab: mis bussiga ja kus maha minna.',
      }), { task: 'W07', harno: 'W1', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk nagu Harno A2 kirjutamise 1. osas (tekst kaardi järgi, neli punkti; eksamil vähemalt 25 sõna, siin 45–60), 12 min, igaüks ise, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad. Kutse kaart on pildil ja juhises. Õpilane ei kopeeri kaarti, vaid kirjutab lausetega (Laupäeval kell neli on meie maja hoovis pidu.) ja alustab tänuga (Aitäh abi eest!). Siis loeb kaaslane kirja nagu sõber ja ütleb, kas ta teab nüüd: kus, millal, mida tuua, kellele teada anda. Üks-ühele: õpetaja on sõber. Kontrolli: Aitäh … eest (omastav), Palun anna teada, kus-vorm (hoovis). Lisaväljakutse: kuidas sinna saab.'),
      half(homeTask(teach(tag(B.speaking('074_t_home', 'Kodus: aitäh!', 'Salvesta 45 sekundit: keda sa tänad ja miks? Harjuta → moodul 15.', [
        'Keda sa sel nädalal tänad? Mille eest? Mis oli tore?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija tänab kolme päris inimest (naaber, kolleeg, sõber) ilma paberita (Aitäh … eest! + üks lause, mis oli tore). Tunnis kuulab õpetaja salvestuse enne kontrolli 15 ja küsib ühe küsimuse. Harjuta → moodul 15: Aitäh kutse / abi / kingituse / toidu / lillede eest, Palun anna / andke teada (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('074_t_exit', 'Väljumine: üks lause veel.', 'Paranda üks lause kirjas. Kasuta kaaslase märkust.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      teach(selfcheck('074_t_self', ['Saan vestlusest aru, kes mida peole toob.', 'Kirjutan ja ütlen: Aitäh kutse / abi / kingituse eest!', 'Sõber saab mu kirjast aru: kus, millal, mida tuua.'], 'Moodul 15: suhted, külaskäik ja viisakus'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (sõber) ütleb, kas kirjast sai aru. Õpilane kirjutab ühe lause (Aitäh … eest!) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 075 control 15: one sheet, four skills
  'a2-075': retire(OLD['a2-075'], {
    title: 'Kontroll 15 — suhted ja viisakus',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen silte ja kirja, saan aru raadiosaatest ja häälsõnumist, vastan kutsele kirjalikult ja räägin külaskäigust; ma tean oma punkte ja lävendeid.',
    teacherPage: P075,
    discover: [
      teach(PART('075_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 14 (tund 70).` }), planNote(P075)),
      teach(tag(B.adsmatch('075_d_r3', 'Lugemine 1. Sildid ja teated.', 'Loe silte. Kirjuta olukorra juurde sobiv täht. (5 punkti)', [
        ['A. Maja välisuksel', 'Palun pange uks kinni! Kell 22 läheb uks lukku.'],
        ['B. Hoovis', 'Laupäeval kell 16–21 hoovipidu. Kõik majaelanikud on oodatud!'],
        ['C. Trepikojas', 'Lift ei tööta 3.–5. juunini. Palun minge trepist.'],
        ['D. Lillepoes', 'Kolm roosi 12 €. Kingituseks pakime tasuta.'],
        ['E. Bussipeatuses', 'Buss 7 sõidab pühapäeviti iga tund, kella üheksast üheksani.'],
        ['F. Kohviku uksel', 'Täna kell 18–22 on kohvik kinni: sünnipäevapidu.'],
      ], [
        ['Sa tahad sõbrale lilled kingituseks osta.', 'D'],
        ['Sa elad viiendal korrusel ja tuled 4. juunil koju.', 'C'],
        ['Sa tahad laupäeval naabritega koos olla.', 'B'],
        ['Sa tuled kell 23 koju ja võtit ei ole kaasas.', 'A'],
        ['Sa lähed pühapäeval bussiga sõbrale külla.', 'E'],
      ]), { harno: 'R3', task: 'R07' }),
      'Sildid ja teated nagu Harno A2 lugemise 3. osas (olukord ↔ silt), lühem (5 olukorda, 6 silti, F jääb üle). Iga õige vastus 1 punkt. Võti: D, C, B, A, E. Vastus tuleb mõttest, mitte ühest sõnast (viies korrus + 4. juuni → lift ei tööta, C; kell 23 ilma võtmeta → uks on lukus, A). Varasemast: 5. olukord (buss pühapäeviti, moodul 12).'),
      teach(tag(B.cloze('075_d_r5', 'Lugemine 2. Kiri sõbrale.', 'Loe kirja. Vali iga lünga jaoks õige sõna. (5 punkti)', 'Tere, Kertu!', [
        'Aitäh {*kutse|kutset|kutsel} eest!',
        'Ma tulen laupäeval hea {*meelega|meel|meele}.',
        'Kas ma võin oma õe kaasa {*võtta|võtma|võtan}?',
        'Kahjuks ma ei {*saa|saan|saada} kell kuus tulla.',
        'Mu vahetus on {*kella kümnest seitsmeni|kell kümme seitse|kella kümne seitsmeni}, siis tulen ma kohe sinu juurde.',
        'Palun anna teada, mida ma kaasa toon.',
        'Kallistan, Ira',
      ], 'g_read'), { harno: 'R5', task: 'R03' }),
      'Isiklik kiri nagu Harno A2 lugemise 5. osas, lühem (5 lünka, igas kolm valikut). Varasemast: 5. lünk (kella kümnest seitsmeni, moodul 13). Iga õige vastus 1 punkt. Kallistan — kiri sõbrale.'),
      teach(PART('075_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('075_t_l2b', 'Kuulamine 1. Raadiosaade.', 'Kuula saadet kaks korda. Kas lause on õige või vale? (5 punkti)', 'truefalse', [
        'Saatejuht: Tere! Täna on stuudios Olena. Ta on pärit Ukrainast ja elab Tartus. Olena, kas eestlased käivad tihti külas?',
        'Olena: Minu arvates mitte väga tihti. Aga kui nad kutsuvad, on see väga soe ja tore.',
        'Saatejuht: Mida sa külla kaasa võtad?',
        'Olena: Tavaliselt lilled või kooki. Kingad võtan ma alati esikus jalast.',
        'Saatejuht: Ja kuidas sa eesti keelt õpid?',
        'Olena: Ma käin kord nädalas keelekursusel. Naabriga räägin ainult eesti keeles. Kui ma ei saa aru, ütlen: palun rääkige aeglasemalt.',
        'Saatejuht: Kas sa kutsud ka ise külalisi?',
        'Olena: Jah, järgmisel laupäeval. Ma teen borši ja ütlen kõigile: tulge sisse, võtke istet!',
      ], [
        ['Olena arvates käivad eestlased väga tihti külas.', false],
        ['Olena võtab külla kaasa lilled või kooki.', true],
        ['Olena käib keelekursusel kaks korda nädalas.', false],
        ['Naabriga räägib Olena eesti keeles.', true],
        ['Olena kutsub külalised pühapäeval.', false],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Raadiosaade nagu Harno A2 kuulamise 2. osas (dialoog, õige / vale), lühem (5 lauset). Varasemast: 3. lause (kord nädalas keelekursusel — moodul 14). Iga õige vastus 1 punkt. Uus salvestus (075_t_l2b); vana 075_t_l2 jääb alles.'), true),
      twice(teach(tag(B.listening('075_t_l3b', 'Kuulamine 2. Häälsõnum.', 'Kuula sõbra sõnumit kaks korda. Kirjuta lünka 1–2 sõna. (5 punkti)', [
        'Kaire: Tere, Leena! Siin Kaire. Aitäh, et sa tuled laupäeval minu sünnipäevale!',
        'Kaire: Pidu algab kell kuus, mitte kell viis. Minu uus aadress on Pärna tänav kaksteist, korter neli.',
        'Kaire: Kingitust ei ole vaja, aga kui sa tahad, too kaasa natuke puuvilju.',
        'Kaire: Sõida bussiga number kolm ja mine maha Pärna peatuses.',
        'Kaire: Palun anna reedeks teada, kas sinu mees ka tuleb. Kohtumiseni!',
      ], ['Pidu algab kell [kuus|6|18].', 'Kaire korter on number [neli|4].', 'Kaasa võib tuua [puuvilju|puuvilja|puuviljad].', 'Sõida bussiga number [kolm|3].', 'Teada tuleb anda [reedeks|reedel].'], 'g_listen'), { harno: 'L3', task: 'L03' }),
      'Häälsõnum nagu Harno A2 kuulamise 3. osas (monoloog, lühivastused 1–2 sõna), lühem (5 lünka). Varasemast: 4. lünk (buss ja peatus, moodul 12). Iga õige vastus 1 punkt. Uus salvestus (075_t_l3b); vana 075_t_l3 jääb alles.'), true),
      teach(tag(B.examWriting('075_t_write', 'Kirjutamine (10 min). Kahjuks ma ei saa tulla.', 'Kirjuta sõbrale 30–40 sõna. (10 punkti)', 'teade', {
        situation: 'Sõber kutsus sind laupäeval oma sünnipäevale. Sa ei saa tulla.',
        points: ['täna kutse eest', 'ütle, miks sa ei saa tulla', 'paku teist aega'],
        words: [30, 40],
      }), { task: 'W08', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (sõnum, kolm punkti, vähemalt 30 sõna). Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('075_t_say', 'Rääkimine (5 min). Pilt ja küsimused.', 'Vaata pilti ja kirjelda seda. Siis vasta kahele küsimusele. (10 punkti)', [
        'Pilt: külaline on ukse taga, võõrustaja avab ukse. Kes nad on? Mida nad ütlevad?',
        'Naabriproua tuleb esimest korda sulle külla. Mida sa ütled uksel, mida pakud, mida ütled lõpus?',
        'Sõber kutsub sind reedel peole. Kas sa saad tulla? Vasta: jah või kahjuks ei, sest …',
      ], [45, 75]), { task: 'S06', harno: 'S1' }),
      'Üks-ühele, nagu Harno A2 rääkimise 1. osas: õpetaja näitab pilti (inimesed uksel: külaline lilledega, võõrustaja; sobib ka tunni 71 pilt), õpilane kirjeldab umbes minut, siis küsib õpetaja kaks küsimust. Teises küsimuses on õpetaja naabriproua. 2. küsimus on tunni 71 külma ülesande („Proovi kohe: külaline on sinu ukse taga”) tõeline paralleel — sama olukord (võõras inimene tuleb esimest korda külla), samad kolm märget (teie-vorm: Tulge sisse! Võtke istet!; mida-vorm: Kas soovite teed / kohvi / kooki?; viisakas lõpp: Aitäh, et tulite! Tulge jälle!), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('075_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Iga rida on 0, 1 või 2 punkti. Hindab õpetaja.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = tänab, ütleb põhjuse ja pakub uue aja; 1 = kaks asja kolmest; 0 = üks või mitte ükski. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja sõbrale on kõik selge; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = Aitäh kutse eest, ei saa tulla, pean …-ma, sest, Äkki … sobib? peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = kutse ja peo sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, pöördumine ja lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, külaskäik: 2 = ütleb uksel, laua ääres ja lõpus midagi sobivat; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = tulge / võtke, Kas soovite teed / kohvi?, Kas te saate …?, ei saa tulla peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust peo kohta, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, viisakus: 2 = teie ja sina õigesti, tänab ja vastab viisakalt; 1 = mõnikord vale vorm; 0 = ei täna ega vasta viisakalt. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('075_t_result', 'Minu tulemus: kontroll 15.', 'Kirjuta punktid ja võrdle kontrolliga 14. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 14 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 15), kuulamine → tunni 73 häälsõnumid või tunni 74 vestlus uuesti ilma tekstita, kirjutamine → sama sõnum parandatult, rääkimine → uus salvestus „Külaline minu kodus”. Varasemast (moodulid 12–14) on 4 küsimust 20-st (20 %): lugemine 1.5 ja 2.5, kuulamine 1.3 ja 2.4.'),
    ],
  }),
}, {
  'a2-071': 'PROB R→S', 'a2-072': 'LUGE R→W', 'a2-073': 'PROJ L→S', 'a2-074': 'KIRJ L→W', 'a2-075': 'EKS',
});
