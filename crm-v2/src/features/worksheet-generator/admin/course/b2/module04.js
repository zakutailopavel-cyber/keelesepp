// B2 course (B1 → B2 roadmap), module 4 „Sihitis, ma-/da-infinitiiv ja rektsioon” (b1b2-016…020), stage B1+.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) AND methodology v6
// (docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) — the v6 retrofit of 2026-12-01 on the pattern of
// b2/module01.js … module03.js and b2/module11.js … module16.js. On the v3 station engine with the v4 task formats: one
// real communicative outcome a lesson, ONE input, ≤ 5 / 4 / 5 blocks a sheet and ≤ 15 a lesson, a 75-min core in 4 stations.
//   Avasta  (4): station 1 — 016 the module's COLD TASK (a 1-minute talk without help; module 3 measured writing, module 4
//                measures speaking; its true parallel is 020_t_present), 017–019 the 5-min „Parandatud versioon” of the
//                previous lesson's draft (data.revisionOf, v6 G16); station 2 the words (10 + 3 review words, data.review,
//                v6 G18), one scheme and the ONE input — reading 470–520 words with 3 inference questions (016, 018) or
//                listening ≈ 3.5 min, 2 voices, 10 items (017, 019).
//   Harjuta (4): the rule box (one L1 line „Vene keeles …”; bold only the forms the form task produces, v6 G15), ONE form
//                task in a coherent text without a bank (the hint never is the answer), the pronunciation corner
//                („Hääldusnurk”, 5 min, one focus: 016 the falling tone of a firm request, 017 long vowels in tuua / tooma,
//                018 ö and ü in rektsioon phrases, 019 shadowing the radio adviser) and the 10-min DRAFT of the home text in
//                class (v6 G16). The second form task and the register table went to the Harjuta practice engine.
//   Kasuta  (5): the main task — four types, one each (v6 G17): 016 phone (the landlord, hidden information), 017 mediation
//                (the school notice for a grandmother, hidden information), 018 debate (keyword cards), 019 project (plan B
//                for a grandmother, hidden information) — each with an „Abikaart” and a „Lisaväljakutse” (data.support /
//                data.stretch, v6 G24); the EXIT 30 s of speech (v6 G14); the self-check with 3 criteria rated 0–1–2 and
//                one own sentence; the home text (finish the draft, „Harjuta → moodul 4”, the 1-min voice message); the
//                analytic Harno B2 rubric with a borderline sample.
//   016 case     „Kas tagatisraha tuleb tagasi?”      home      reading „Kes maksab katkise kapiukse eest?”  object in official use   phone
//   017 infogap  „Mida kool täpselt kirjutas?”        family    call with the class teacher, 2 voices        ma/da in official notices mediation
//   018 debate   „Mille vastu sa huvi tunned?”        freetime  reading „Miks täiskasvanu läheb koori?”      government of nouns/verbs debate
//   019 project  „Rong jäi ära — mida teha …?”        town      radio talk with a passenger adviser, 2 voices all three in a complaint project
//   020 exam     Full B2 mock exam point (v5 §5: B2 020/040/060/080/089/090; COURSE_FINAL_SHAPE_B2.md): Harno B2 form
//                shortened, ≤ 10 blocks a sheet, every recording twice and locked, raw points and thresholds per skill,
//                „ükski osa ei tohi olla 0 punkti”; speaking 1 is the TRUE parallel of the cold task 016_d_cold (same
//                conditions: a statement, at once, 1 minute, no phrases, no preparation) with its own rubric
//                020_t_coldrubric (5 rows × 0–2 = 10).
// Real network (v6 G25): the link tasks 018_t_opinion (a real group on vabatahtlikud.ee; also the peer exchange — a
// classmate answers the opinion) and 019_t_letter (the carrier's / TTJA page; also the media log „Minu eesti keele
// võrgustik”). Texts are adapted learning texts without exact statistics („KeeleSepp õppetekst”, owner 2026-11-25); no
// story cast, no dictation, no „Kas teadsid?”. The 53-word clip 016_p_done (audit 2026-11-25: below B2 as the main input)
// and the short voice messages left the sheets.
// Kept for the Õpik sheets of 016 (textbook/sihitis.json) and 018 (textbook/minuEesti.json): lesson ids and the goal
// keys g_vocab / g_notice / g_use / g_read.
// Removed blocks stay in the file as hide(block, why) (blocks.js): off every sheet, ids and learners' answers kept; their
// closed drills still feed the Harjuta practice engine (practice/engine/extract.js), with their old explanations.
// Audio: no mp3 was changed or removed (no listening text changed).
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, extension, homeTask, station } from '../stationBlocks.js';

// a talk with the teacher as the partner, done in the lesson (engine/inLesson.js), not a home recording
const inLesson = (block) => ({ ...block, inLesson: true });
// the lesson's grammar as the small subtitle under the title on every sheet
const grammar = (text) => ({
  discover: { label: '1 Avasta', slot: 1, subtitle: text },
  practice: { label: '2 Harjuta', slot: 2, subtitle: text },
  transfer: { label: '3 Kasuta', slot: 3, subtitle: text },
});
// the home task card at the end of every lesson (v4; hidden in v5: the home task is the writing on the sheet)
const homework = (id, items) => B.phrasebank(id, [['Kodutöö', items]]);
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 4. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// the home voice message of v5 (§3): one line at the end of the home writing (a learner who cannot record says it in class)
const VOICE_HOME = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';

// ---- v6 helpers (the same mechanisms as b2/module01.js … module03.js and b2/module11.js … b2/module16.js) -----------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 017–019 (replaces the warm-up statement, not an extra block)
const revision = (id, of, instruction) => {
  const b = B.writing(id, 'Parandatud versioon.', instruction, [3, 4]);
  return teach(tag({ ...b, data: { ...b.data, revisionOf: of } }, { task: 'W10' }),
    '„Parandatud versioon” (5 minutit, v6): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodutekstis märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe: kas viga on parandatud? Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui õppija kodutööd ei teinud, parandab ta tunni mustandi kolm lauset. Seejärel üks küsimus tunni teemal (vt õpetaja lehe avaküsimust).');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on one rubric criterion)
const draft = (id, title, instruction, criterion, keywords = [], range = [8, 12]) => teach(tag(B.writing(id, `Mustand tunnis: ${title} (10 minutit).`, instruction, range, keywords, keywords.length ? 2 : 0), { task: 'W11', level: 3 }),
  `Mustand tunnis, 10 minutit (v6): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — ${criterion}. Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris: kaaslane loeb ja ütleb hindamisjuhendi selle rea järgi üht head ja üht parandust. Kui aega jääb vähe, piisab kolmest lausest.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do (the main task's skill), done in class
const exitTalk = (id, instruction, questions, note, task = 'S11', fluency = true) => teach(purpose(tag(exitCheck(inLesson(B.speaking(id, 'Väljumine: 30 sekundit.', instruction, questions, [30, 60]))), { task, fluency }), 'Näitad 30 sekundiga õpetajale, mida sa tunnis õppisid.'),
  `Väljumiskontroll (v6 G14), 3 minutit: üks sooritus tunni oskusest, mitte vormiküsimused. Kuula, ära sega vahele. ${note} Lõpus üks tugevus ja üks parandus.`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
const selfCheck = (id, criteria, stamp, titleMore) => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0 — veel mitte, 1 — osaliselt, 2 — jah. Kirjuta alla üks oma lause, mis seda tõendab.', criteria, evidence: true } };
};
// the pronunciation corner („Hääldusnurk”, ≈ 5 min, one focus: välted, vokaalid, varjutamine, intonatsioon)
const voiceCorner = (id, title, instruction, lines, focus, note) => {
  const b = B.speaking(id, `Hääldusnurk: ${title}`, instruction, lines, [60, 90], '', 'g_notice');
  return teach(purpose(tag({ ...b, data: { ...b.data, pronunciation: focus } }, { task: 'G01' }), 'Sinu eesti keel kõlab selgemalt ja kuulaja saab sinust kohe aru.'), note);
};
// G25: the module's peer exchange (a classmate reads the product and answers) and media log („Minu eesti keele võrgustik”)
const peerReply = (b) => ({ ...b, data: { ...b.data, peerReply: 'Kursusekaaslane loeb teksti ja vastab: kaks tähte (mis oli hea), üks soov ja üks vastuargument.', realAddressee: 'kursusekaaslane' } });
const mediaLog = (b) => ({ ...b, data: { ...b.data, mediaLog: true } });
// the self-check stays directly under the tasks it rates (courseSheet.js lessonOrder)
const keepPlace = (b) => ({ ...b, data: { ...b.data, keepPlace: true } });
// two blocks side by side on one row (the sheet's page balance)
const half = (b) => ({ ...b, width: 'half', span: 6 });
// the home text with the 1-min voice message (v5 §3, v4Tasks.test.js) and the Harjuta link (v6 G18)
const HOME_REC = 'Salvesta 1-minutiline häälsõnum.';
const HARJUTA = 'Harjuta → moodul 4.';

// why a block left the sheet (v5 §4)
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_DRILL = 'closed drill / exit gaps → Harjuta (v5 §4: drills off the lesson sheet)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home task is the writing on the sheet with its 1-min voice message (v5 §3)';
const CUT_HOOK = 'v5: station 1 is one statement the learner answers at once (5 min); the hook text and the talk merged';
const CUT_STATS = 'exact statistics (owner 2026-11-25: adapted texts, no exact numbers)';
const CUT_TIP = '„Kas teadsid?” (v5 §4: cut unless the task uses it)';
const CUT_SHORT = 'a short clip or text below B2 as the input (audit 2026-11-25): replaced by the lesson\'s one input';
const CUT_OLDTASK = 'v4 task replaced by the v5 task of the same station (new id, other block type)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 017–019 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds one form task, the pronunciation corner and the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';
const CUT_V6_PRODUCT = 'v6: speaking 1 of the mock is the true parallel of the cold task 016_d_cold (no preparation, no card, no phrases); the plan card would change the conditions';
const CUT_V6_PLAIN = 'v6 (variety, academic value av-kasuta2): the home product of 017 is the school notice in plain language for the family chat (mediation, 017_t_plain), not a third letter in the module; this letter, its learners\' answers stay unchanged';
const CUT_MOCKLANG = 'Harno B2 has no language part (as in b2/module18.js 089/090): the module\'s grammar is scored in reading part 3; the drill goes to Harjuta';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 1, 2, 3, 17 and 18)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (käänded, sihitis, tegevusnimed, rektsioon, sõnajärg) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
// short: the one-line descriptors (the same four criteria), where the full ones would leave the self-check alone on a page
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample, short = false) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno B2): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Sama juhendiga kontrollid oma teksti enne saatmist.', criteria: B2_WRITING.map(([name, hint], i) => ({ name, max: 3, hint: short ? B2_WRITING_SHORT[i] : hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// a home text is written at home: fewer lines on the sheet, so the sheet ends on a full page
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// a kept block with a changed field (instruction, title …)
const patch = (b, data) => ({ ...b, data: { ...b.data, ...data } });
// the mock exam's recordings: heard twice and locked, as at Harno (b2/module18.js mockPlays)
const mockPlays = (b) => ({ ...b, data: { ...b.data, plays: 2, lockPlays: true } });
// an exam part header carries the goal of its part: b2/lessonGoals.test.js asks every non-text block of a B2 sheet for one
// of the lesson's goals, and the header has none of its own (B.examPart: goal '')
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

export const MODULE = { id: 'b1b2-module-04', course: 'b2', title: 'Sihitis, ma-/da-infinitiiv ja rektsioon', level: 'B1+', design: 'v3-stations', template: 'v4' };

// the explanations of the hidden blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  // 016
  '016_d_read': [
    '1. lõik: oma kodus elab „peaaegu 80 protsenti” elanikest, turuhinnaga üüril vaid iga kaheteistkümnes.',
    '2. lõik: „Kogu kuupalga eest ei saaks pealinnas osta isegi ühte ruutmeetrit” (2871 € > 2451 €).',
    '3. lõik: tagatisraha võib olla „kuni kolme kuu üür” (võlaõigusseadus § 308).',
    '3. lõik: üürnik „võib selle maksta kolmes osas”.',
    '4. lõik: tuhmunud seinavärv on harilik kulumine — üürnik selle eest ei vastuta (§ 334).',
    '4. lõik: vaidluse võib viia „üürikomisjoni, kui see sinu omavalitsuses on, või kohtusse”.',
  ],
  '016_p_done': [
    '„pesime … aknad ära” — mitmuse nimetav + ära: töö on lõpuni tehtud.',
    '„värvisime … seinu” — osastav ja „värv sai otsa”: töö jäi pooleli.',
    '„Kapiukse parandasin … ära” — omastav + ära: valmis.',
    '„vuuke me veel ei puhastanud” — eitus, osastav: tegemata.',
    '„viisime vana diivani prügimäele” — omastav: diivan on ära viidud.',
    '„pesin parajasti põrandat, kui …” — osastav ja „parajasti”: töö käis veel.',
    '„Võtmed otsisime … üles” — üles + nimetav: võtmed on leitud.',
  ],
  '016_t_voice': [
    'Sõnumis: „Köök ja aknad on väga puhtad.”',
    'Sõnumis: „tuleb kogu tuba üle värvida” — tuleb + da-tegevusnimi.',
    'Sõnumis: värvimine „maksab umbes sada viiskümmend eurot”.',
    'Sõnumis: „Uus uks maksab kaheksakümmend eurot.”',
    'Sõnumis: „vannitoa vuugid on tumedad”.',
    'Sõnumis: „jätan tagatisrahast endale kolmsada eurot”.',
  ],
  '016_t_exit': [
    'Töö on lõpuni tehtud (ära) → ainsuse omastav: kapiukse.',
    'Eitus (ei värvinud) → osastav, mitmus: seinu.',
    'ootama tahab alati osastavat: vastust.',
  ],
  // 017
  '017_d_call': [
    'Õpetaja: „Järgmisel neljapäeval sõidab meie klass Tartusse teaduskeskusesse.”',
    'Õpetaja: „Buss väljub kooli eest täpselt kell kaheksa.”',
    'Õpetaja: „Õppekäik maksab kaksteist eurot.”',
    'Õpetaja: „Selle tuleb tasuda esmaspäevaks.”',
    'Õpetaja: „Lapsel peab olema kaasas vanema allkirjaga nõusolek.”',
    'Õpetaja: telefoni „bussis … kasutada ei tohi”.',
    'Õpetaja: „tuleb sellest hommikul e-päevikus teatada”.',
  ],
  '017_p_note': [
    'ei tohi + da-tegevusnimi: jääda (hiljaks jääma).',
    'pidama + ma-tegevusnimi: peab olema; nõusolek on olema-lause alus, seepärast nimetav.',
    'võima + da-tegevusnimi: võtta.',
    'tuleb + da-tegevusnimi: maksta.',
    'tasub + da-tegevusnimi: võtta; osa veest → osastav vett.',
    'pidama + ma-tegevusnimi: alla kirjutama.',
    'on vaja + da-tegevusnimi: teatada.',
  ],
  '017_t_mom': [
    'Teates: lapse võib viia „ainult see täiskasvanu, kes on lapsevanema avalduses kirjas”.',
    'Teates: detsembris on lasteaed avatud „kella 7.00–18.00”.',
    'Teates: „Haiget last (palavik, köha, kõhuvalu) ei tohi lasteaeda tuua.”',
    'Teates: „Jõulupidu on 19. detsembril kell 16.”',
    'Teates: „Lapsel peavad kaasas olema soojad vahetusriided.”',
    'Teates: sellest „tuleb lasteaiaõpetajale teatada 10. detsembriks”.',
  ],
  '017_t_exit': [
    'hakkama + ma-tegevusnimi: hakkab tooma.',
    'võima + da-tegevusnimi: võib olla.',
    'tasub + da-tegevusnimi: tasub teha.',
  ],
  // 018
  '018_d_radio': [
    'Margit: „Kui hobi sõltub ainult tahtejõust, jääb see kiiresti soiku.”',
    'Vale: ta soovitab alustada „millestki, mida teete koos teistega”.',
    'Margit: „Sest siis ootab keegi teid … ei jää te õhtul diivanile.”',
    'Vale: „Keegi ei nõua, et tuleksite iga nädal.”',
    'Margit: „Muidugi! Paljud meie vabatahtlikud alles õpivad keelt.”',
    'Vale: „Hobi ei pea kestma terve elu.”',
  ],
  '018_t_match': [
    'Rita: „Harjutame neljapäeviti raamatukogus.”',
    'Rita Olegile: noote lugeda ei pea oskama — „Üldse mitte.”',
    'Kaia: „Tahaksin õppida sokke kuduma.”',
    'Aivar: „kogemust pole vaja”.',
    'Aivar: „Aitan seal juba kolm aastat.”',
    'Liina: „pühapäeviti oleks tore”.',
  ],
  '018_t_exit': [
    'huvi tundma mille vastu → omastav + vastu: kalapüügi vastu.',
    'rahul millega → kaasaütlev: võistkonnaga.',
    'tegelema millega → kaasaütlev: spordiga.',
  ],
  // 019
  '019_d_voice': [
    'Ema: „Vedaja pani asemele bussi.”',
    'Ema: „sama piletiga saab bussiga edasi sõita”.',
    'Sõber: „Mu rong jõudis Riiga kaks ja pool tundi hiljem.”',
    'Sõber: „panin juurde pileti pildi”.',
    'Naaber: „Vedaja maksis hotelli ja õhtusöögi eest.”',
    'Naaber: „tšekid tuli alles hoida”.',
    'Naaber: „Kas sa saaksid … meie kassi eest hoolitseda?” — hoolitsema kelle eest.',
    'Mihkel: „pean talle e-kirja kirjutama ja selgitama, mis juhtus”.',
  ],
  '019_t_exit': [
    'Kaebus sai valmis → täissihitis omastavas: kaebuse.',
    'pidama + ma-tegevusnimi: pean hoidma.',
    'rahul millega → kaasaütlev: vastusega.',
  ],
  // 020
  '018_p_fix': [
    'huvitatud millest → seestütlev: koorilaulust.',
    'osalema + üritus alalütlevas (nagu koosolekul, talgutel): laulupeol.',
    'tegelema millega → kaasaütlev: jalgrattaga.',
    'harjunud millega → kaasaütlev: varajase ärkamisega.',
    'uhke kelle üle → omastav + üle: tütre üle.',
    'sõltuma millest → seestütlev, mitmus: kontsertidest.',
    'ootama tahab alati osastavat: vastust.',
  ],
  '019_p_steps': [
    'kehtima: pilet on alus (nimetav), mitte sihitis; ja küsimus on päriselt vajalik.',
    'tuleb + da: esitada; tuleb-lause täissihitis on nimetavas: kaebus.',
    'pöörduma kelle poole → omastav + poole: tarbijakaitse poole.',
    'pakkuma kellele → alaleütlev reisijatele; pakkuma + mida: süüa ja juua (da-tegevusnimi).',
    'Tšekid on tõend: ilma nendeta kulusid tagasi ei saa.',
    'vabandama mille pärast → omastav + pärast: hilinemise pärast.',
    'tänulik mille eest → omastav + eest: abi eest.',
  ],
  '020_d_read': [
    '(E) lõik: „mida pean tegema, mida ei tohi teha ja mis kuupäevaks”.',
    'Sinu oma vastus: õpetaja vaatab, kas räägid päris juhtumist.',
  ],
  '020_d_mc': [
    '(A) lõik: „Me loeme pealkirja, otsime üles hinna ja vajutame nuppu „nõustun”.”',
    '(B) lõik: tingimused on „kirjutatud juristidelt juristidele”, keerulise teksti puhul loobume.',
    '(C) lõik: üks on kohustus ja teine võimalus, kuigi vahe on „vaid ühe sõna poolest”.',
    '(D) lõik: „aga mitte see, et lapsel peab olema kaasas nõusolek”.',
    '(C) lõik ütleb, et tõlkeprogramm ei anna alati tähendust edasi; autor seda ei soovita.',
    '(G) lõik: raha, kodu ja last puudutavad tekstid „tasub lugeda rahulikult ja lõpuni”.',
  ],
  '020_d_para': [
    '(A): „Selle harjumuse eest maksame aga tihti rohkem, kui arvame.”',
    '(B): „probleemi korral selgub, et kõik oli kirjas”.',
    '(C): tõlkeprogramm „tõlgib küll sõnad, kuid mitte alati tähendust”.',
    '(D): „me loeme sellest ainult kaks esimest rida”.',
    '(E): kohustused ja keelud „peituvad tavaliselt sõnades „peab”, „tuleb” ja „ei tohi””.',
    '(F): „ei sõltu tulemus sellest, kes räägib valjemini, vaid sellest, kellel on tõend”.',
    '(E): „üks küsimus on palju odavam kui hilisem vaidlus”.',
    '(G): „Kõike ei peagi lugema.”',
  ],
  '020_d_cloze': [
    'tänama mille eest → omastav + eest: kiire vastuse eest.',
    'rahul millega: teie abiga olime rahul (omadussõna).',
    'nõustuma millega → kaasaütlev: sellega.',
    'Eitus lihtminevikus: ei värvinud.',
    'vastutama mille eest → omastav + eest: hariliku kulumise eest.',
    'Töö sai valmis (ära) → täissihitis omastavas: kapiukse.',
    'nõus olema + ma-tegevusnimi: maksma.',
    'Käsk (kandke üle) → täissihitis nimetavas: raha.',
    'huvitatud millest: sellest, et … → huvitatud.',
    'ootama tahab osastavat: vastust.',
  ],
  '020_d_bank': [
    'Üksi uues linnas → õhtud telefoni ja teleri ees.',
    'Kuulutus → mida see kuulutas: koor otsis lauljaid.',
    'Hirm keele pärast → koorijuht rahustas: tähtis on tahtmine.',
    'Alguses vaevu → nüüd tean peast: võrdlus enne ja pärast.',
    'Uhke kontserdi üle → kontserdi kirjeldus.',
    'Mitte ainult hobi → sõbrad ka väljaspool koori. Üle jääb lause lahkumisest, mis ei sobi loo mõttega.',
  ],
  '020_p_notes': [
    'Teade 1: buss „väljub jaama eest kell üheksa kolmkümmend”.',
    'Teade 1: „Rongipiletid kehtivad ka bussis.”',
    'Teade 2: „ei ole majas sooja vett”.',
    'Teade 3: „Kohtume teisipäeviti kell kuus.”',
    'Teade 3: „Osalemine on tasuta.”',
    'Teade 4: „pange toru ära ja teatage meile”.',
  ],
  '020_p_listen': [
    'Kai: „Kõige rohkem küsitakse tagatisraha kohta.”',
    'Kai: „Kõige tähtsam on üleandmisakt.”',
    'Kai: „pildistage iga tuba”.',
    'Kai: vana sein on „harilik kulumine”.',
    'Kai: lapse joonistus seinal „on see juba kahju”.',
    'Kai: „Seaduse järgi kuni kolme kuu üür.”',
    'Kai: „selle võib maksta ka kolmes osas”.',
    'Kai: „Kõigepealt kirjutage üürileandjale rahulik kiri.”',
    'Kai: „Aega saab broneerida meie kodulehel.”',
  ],
  '020_p_tf': [
    'Õige: „Kõige rohkem küsitakse tagatisraha kohta.”',
    'Vale: tuleb koostada üleandmisakt ja pildistada iga tuba.',
    'Vale: vana sein on harilik kulumine, selle eest üürnik ei vastuta.',
    'Vale: lapse joonistus seinal „on see juba kahju”, selle eest võib üürileandja raha nõuda.',
    'Vale: „selle võib maksta ka kolmes osas”.',
    'Õige: „Enamasti aitab see.”',
    'Vale: „Meie nõustamine on tasuta.”',
    'Õige: „me räägime eesti, vene ja inglise keeles”.',
  ],
  '020_p_fix': [
    'pidama + ma-tegevusnimi: peab olema.',
    'Eitus → osastav: võtmeid.',
    'huvitatud millest → seestütlev: koorist.',
    'pöörduma kelle poole → omastav + poole: vedaja poole.',
    'tuleb + da-tegevusnimi: maksta.',
    'rahul millega → kaasaütlev: uue lasteaiaõpetajaga.',
  ],
  '020_p_trans': [
    'ei tohi + da-tegevusnimi: tuua; eituses osastav last.',
    'huvitatud millest → seestütlev: koorilaulust.',
    'pidama + ma: parandama; käsu nimetav kapiuks → tulemus omastavas kapiukse.',
    'sõltuma millest → seestütlev: ilmast.',
    'minema + eesmärk → ma-tegevusnimi: lähen ostma; osastav piletit (tegevus).',
    'teatama kellele millest: vedajale hilinemisest.',
  ],
};
export const LESSONS = withShapes({
  'b1b2-016': {
    title: 'Kas tagatisraha tuleb tagasi?',
    phases: grammar('Kordamine: täis- ja osasihitis (pesin aknad ära / pesin aknaid / ei pesnud aknaid) · B2: sihitis ametlikus tekstis — käsu, „tuleb / on vaja + da” ja umbisikulise järel nimetav (Korteris vahetati lukk. Palun saatke hinnapakkumine.), eitus osastavaga (Akti ei koostatud.)'),
    format: 'case',
    topic: 'home',
    canDo: 'Ma saan aru umbes 500-sõnalisest tekstist üürniku ja üürileandja vastutusest, vaidlen telefonis rahulikult tagatisraha kinnipidamise vastu ja kirjutan üürileandjale umbes 140-sõnalise kirja, kus sihitis on õige ka ametlikus lauses.',
    teacherPage: {
      goal: 'Холодная задача модуля (1 мин без опор), текст о залоге и износе (выводы), объект в официальном тексте, звонок арендодателю со скрытой информацией; дома письмо 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; текст — абзацы 1–4 и вопросы 1–5; станция 3 — правило и акт с пропусками, черновик 5 мин; звонок без третьего препятствия.',
      hook: '«Väide: Eestis on asju lihtne ajada, kui tead oma õigusi.» Ученик сразу говорит, согласен ли он, потом 1 минуту рассказывает об одной проблеме, которую ему пришлось решать (арендодатель, школа, врач, перевозчик, учреждение). Это холодная задача модуля: не помогайте, фраз и начала не давайте, не исправляйте. Запишите заметки до урока 020 (020_t_present).',
      plan: [
        '0–5: станция 1 — холодная задача: утверждение и 1 минута о своей проблеме, без помощи; заметки сохраните до 020 (020_t_present)',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модулей 1–2 (2 мин), схема «износ — ущерб» и картинка (3 мин), текст «Kes maksab katkise kapiukse eest?» (8 мин), 9 вопросов, из них 3 на вывод (7 мин)',
        '25–45: станция 3 — правило: täis/osa одной строкой, объект в официальном тексте (3 мин), акт передачи с 12 пропусками без банка (5 мин), уголок произношения: твёрдая вежливая интонация просьбы (3 мин), черновик письма (9–10 мин, обратная связь — только объект, отметьте три предложения)',
        '45–68: станция 4 — звонок арендодателю со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд арендодателю — что сделано, что нет и о чём просишь; самооценка 0–1–2 + своё предложение; домашнее задание: закончить письмо (130–150 слов), запись 1 мин, Harjuta → moodul 4',
        'Kui aega jääb (75–90): ролевая игра наоборот — ученик арендодатель, вы жилец без фотографий',
      ],
      sources: 'Текст — учебный KeeleSepp (адаптирован к B2, без точной статистики). Общие правила аренды (залог до трёх месячных плат, обычный износ — не ответственность жильца, üürikomisjon) — по мотивам võlaõigusseadus §§ 308, 334; не юридическая консультация. Сообщение арендодателя — учебный сценарий.',
      groups: 'Холодная задача — каждый сам. Текст — каждый сам, вопросы на вывод сравнивают в паре. Звонок: пары «жилец — арендодатель», карточку арендодателя даёте вы; в 1:1 арендодатель — вы.',
      errors: [
        '«Me ei pesnud aknad» → «Me ei pesnud aknaid» (отрицание — всегда частичный объект, и в безличном: «Aknaid ei pestud»).',
        '«Korteris vahetati luku» → «Korteris vahetati lukk» (безличная форма + результат → номинатив).',
        '«Palun saatke hinnapakkumise» → «Palun saatke hinnapakkumine» (после повелительного — номинатив).',
        '«Ma ootan teie vastuse» → «Ma ootan teie vastust» (ootama, otsima, vajama — всегда партитив).',
      ],
      notes: [
        'Холодная задача — исходная точка модуля по речи (модуль 3 мерил письмо). Отметьте: ясна ли проблема, есть ли шаги (что сделано, что нет), к кому обратился, связки, 2–3 повторяющиеся ошибки. В уроке 020 ученик говорит параллельную задачу (020_t_present) в тех же условиях — новое утверждение, сразу, 1 минута, без фраз и подготовки — и вы оцениваете её по той же шкале (020_t_coldrubric), сравниваете с этими заметками. Слова на повтор (nõudma, õiglane, usaldama) — в абикарте звонка.',
        'Täis- / osasihitis (B1) здесь только повтор одной строкой. Цель B2 — объект в официальном тексте: акт передачи и письмо, где результат передаётся безличной формой (vahetati lukk, pesti aknad) и после «palun + повелительное».',
        'Обратная связь, 2–3 цели: объект после отрицания и безличной формы, ясная просьба (сумма и срок), вежливый, но твёрдый тон. Во время звонка не перебивайте, три замечания в конце.',
      ],
    },
    discover: [
      station(inLesson(teach(tag(purpose(B.speaking('016_d_cold', 'Külm algus: üks minut ilma abita.', 'Ütle kohe, kas oled väitega nõus. Siis räägi umbes minut ühest murest, mille pidid ise lahendama (üürileandja, kool, arst, vedaja või amet). Abifraase ei anta.', [
        'Väide: „Eestis on asju lihtne ajada, kui tead oma õigusi.” Kas oled nõus? Miks?',
        'Mis juhtus, mida sa tegid, mis jäi tegemata ja kelle poole pöördusid?',
      ], [60, 90]), 'Õpetaja märgib üles, kuidas sa praegu räägid: mooduli lõpus räägid samades tingimustes teisest murest ja näed oma kasvu.'), { task: 'S02', fluency: true }),
      'Mooduli külm ülesanne (algtase), 5 minutit, suuliselt. Ära aita, ära anna fraase, ära paranda. Märgi üles: kas mure on selge, mitu sammu on (mis tehti, mis jäi tegemata), kas õppija ütleb, kelle poole pöördus, mitu sidendit (kõigepealt, siis, kuid …) ja 2–3 korduvat viga (sihitis, tegevusnimi, rektsioon). Hoia märkmed alles: tunnis b1b2-020 räägib õppija paralleelse ülesande samades tingimustes (rääkimise 1. osa, 020_t_present) ja te võrdlete.')), 1, 5),
      station(withReview(tag(B.vocab('016_d_vocab', 'Tunni sõnad.', ['üürnik — квартиросъёмщик', 'üürileandja — арендодатель', 'tagatisraha — залог', 'harilik kulumine — обычный износ', 'kahju hüvitama — возмещать ущерб', 'kinni pidama — удерживать', 'üleandmisakt — акт передачи', 'tõend — доказательство', 'vaidlus — спор', 'kokkulepe — договорённость']), { topic: ['üürileandja', 'tagatisraha', 'harilik kulumine', 'üleandmisakt'] }), ['nõudma', 'õiglane', 'usaldama']), 2, 20),
      purpose(B.diagram('016_d_scheme', 'compare', { title: 'Skeem: harilik kulumine või kahju?', instruction: 'Vaata skeemi enne lugemist. Lugedes lisa kummalegi poolele üks näide tekstist ja ütle, kas lauses on täis- või osasihitis.', left: 'Harilik kulumine (üürnik ei vastuta)', right: 'Kahju (üürnik hüvitab)', leftItems: 'seinavärv on aastatega tuhmunud\npõrandale on tekkinud kriimustusi\nkapiuks ei sulgu enam nii hästi', rightItems: 'seina on löödud auk\npesumasin lekkis, rikkest ei teatatud\nkoer näris ukse katki' }, 'full', 'g_read'), 'Skeem aitab sul vaidluses öelda, mille eest sa vastutad ja mille eest mitte.'),
      why(teach(tag(purpose(B.reading('016_d_text', 'Loe teksti.', 'Loe teksti umbes 8 minutit. Vasta küsimustele; 5–7 on järeldusküsimused: näita tekstist lauset, mis vastust toetab.', 'Kes maksab katkise kapiukse eest?', [
        'Kolimine on üks elu suuremaid pingeid. Kastid tuleb pakkida, uus kodu leida ja vana korter üle anda. Üürnikul on sageli veel üks mure: kas tagatisraha tuleb tagasi? Paljud maksavad lepingu alguses üürileandjale summa, mis võrdub ühe või kahe kuu üüriga, ega mõtle sellele enam kuni väljakolimise päevani. Siis selgub, et mõlemad pooled on korterit vaadanud täiesti erinevate silmadega. Mõni üürileandja on kindel, et korter peab olema sama hea kui uuena, üürnik aga arvab, et viis aastat elu jätab paratamatult jälje.',
        'Tagatisraha ei ole üürileandja tasu ega kingitus. See on raha, mis kaitseb teda juhuks, kui üürnik jätab üüri maksmata või teeb korteris kahju. Seaduse järgi võib tagatisraha olla kuni kolme kuu üür ja üürnik võib selle maksta ka osade kaupa. Kui leping lõpeb ja üürileandjal ei ole üürniku vastu õigustatud nõudeid, tuleb raha tagasi maksta. Probleem algab sõnast „õigustatud”.',
        'Iga kodu kulub. Kui inimene elab korteris viis aastat, tuhmub seinavärv, põrandale tekib kriimustusi ja köögikapi uks ei sulgu enam nii hästi kui esimesel päeval. Seda nimetatakse harilikuks kulumiseks ja selle eest üürnik ei vastuta. Teine asi on kahju: kui seina on löödud auk, kui pesumasin on lekkinud, sest üürnik ei teatanud rikkest õigel ajal, või kui koer on ukse katki närinud. Sellisel juhul võib üürileandja nõuda, et üürnik kahju hüvitaks, ja pidada selleks osa tagatisrahast kinni.',
        'Piir kulumise ja kahju vahel ei ole alati selge. Üürileandja näeb tuhma seina ja arvutab, kui palju maksab värvimine. Üürnik mäletab, et sein oli juba sissekolimisel samasugune. Kumb on õige? Sageli ei tea seda kumbki, sest keegi ei kirjutanud viis aastat tagasi üles, milline korter oli. Seepärast soovitavad nõustajad koostada üleandmisakti nii sisse kui ka välja kolides. Aktis kirjeldatakse iga tuba, vead märgitakse üles ja mõlemad pooled kirjutavad sellele alla. Kõige lihtsam tõend on aga telefon: kümme fotot sissekolimise päevast võivad hiljem säästa sadu eurosid.',
        'Kui üürileandja tahab tagatisraha kinni pidada, peaks ta ütlema, mille eest ja kui palju. Üürnikul on õigus küsida arveid või hinnapakkumist ja vaielda vastu, kui nõue on liiga suur. Tasub meeles pidada, et vana asja parandamine ei tee seda uueks: kümme aastat vana vaiba eest ei saa nõuda uue vaiba hinda. Enamasti lahendatakse vaidlus kirjavahetuses. Kui see ei aita, võib pöörduda üürikomisjoni, kui see sinu linnas on, või kohtusse. Kohtusse jõuab siiski vähe lugusid, sest see võtab aega ja närve.',
        'Kogenud üürileandjad ütlevad, et parim üürnik ei ole see, kes kunagi midagi katki ei tee, vaid see, kes ütleb sellest kohe. Kui kapiuks läheb katki ja üürnik teatab sellest samal nädalal, saab selle sageli väikese rahaga korda. Kui ta peidab rikke kuni väljakolimiseni, muutub väike mure suureks tüliks. Sama kehtib ka teistpidi: üürileandja, kes vastab kirjale kiiresti ja laseb katkise kraani samal nädalal parandada, saab vastu üürniku, kes hoiab korterit nagu oma kodu. Usaldus ei teki lepingust, vaid sellest, kuidas inimesed teineteisega räägivad.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Milleks on tagatisraha? Keda see kaitseb?', 'kaitseb üürileandjat, kui üürnik ei maksa üüri või teeb kahju'],
        ['Mida nimetatakse harilikuks kulumiseks? Too kaks näidet tekstist.', 'tuhm seinavärv; kriimustused põrandal; kapiuks ei sulgu hästi'],
        ['Millal võib üürileandja osa tagatisrahast kinni pidada?', 'kui üürnik on teinud kahju (auk seinas, lekkinud pesumasin, katkine uks)'],
        ['Mida soovitavad nõustajad teha nii sisse kui ka välja kolides?', 'koostada üleandmisakt ja teha fotod'],
        ['Miks kirjutab autor 2. lõigu lõpus, et probleem algab sõnast „õigustatud”? Mida ta sellega vihjab?', 'pooled vaidlevad selle üle, mis nõue on õigustatud; kulumise ja kahju piir ei ole selge'],
        ['Mida tahab autor öelda näitega kümme aastat vanast vaibast?', 'kahju eest ei saa nõuda uue asja hinda; arvestada tuleb asja vanust'],
        ['Milline üürnik on autori arvates kõige parem? Millest sa seda järeldad?', 'see, kes teatab rikkest kohe; usaldus tekib sellest, kuidas räägitakse'],
        ['Kas sina oled autoriga nõus, et usaldus tekib suhtlusest, mitte lepingust? Too näide oma elust.'],
        ['Mida teeksid sina järgmisel sissekolimisel teisiti? Nimeta kaks sammu.'],
      ]), 'Pärast lugemist tead, mille eest üürnik vastutab ja mille eest mitte, ning saad sellega oma tagatisraha kaitsta.'), { task: 'R09', voice: 'article', harno: 'R2b' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi järgi: mis on laual ja miks on foto tähtis? Pärast: õpilane täiendab skeemi kummagi poole ühe näitega ja leiab tekstist kolm sihitist (summa, aktiks, tõend …) ning ütleb, miks see on täis või osa. Küsimused 5–7 on järeldusküsimused (autori vihje ja hoiak): nõua põhjendust tekstist. Tekst on kohandatud õppetekst, mitte juriidiline nõuanne; täpseid arve pole.'), [
        '2. lõik: raha „kaitseb teda juhuks, kui üürnik jätab üüri maksmata või teeb korteris kahju”.',
        '3. lõik: „tuhmub seinavärv, põrandale tekib kriimustusi ja köögikapi uks ei sulgu enam nii hästi”.',
        '3. lõik: kahju — „seina on löödud auk”, pesumasin on lekkinud, koer on ukse katki närinud.',
        '4. lõik: „koostada üleandmisakti nii sisse kui ka välja kolides”; tõend on ka telefoni fotod.',
        'Järeldus 2.–4. lõigust: „Piir kulumise ja kahju vahel ei ole alati selge” — vaidlus käib selle üle, mis on õigustatud.',
        'Järeldus 5. lõigust: „vana asja parandamine ei tee seda uueks” — uue asja hinda ei saa nõuda.',
        'Järeldus 6. lõigust: parim on see, „kes ütleb sellest kohe”; „Usaldus ei teki lepingust, vaid sellest, kuidas inimesed teineteisega räägivad.”',
        'Sinu oma arvamus: õpetaja vaatab, kas põhjendad näitega.',
        'Sinu oma plaan: näiteks üleandmisakt ja fotod sissekolimise päeval.',
      ]),
      hide(station(B.text('016_d_hook', 'Võtmed homme ära', 'Kujuta ette: kolid üürikorterist välja ja annad homme võtmed üle. Mida sa enne kindlasti ära teed? Mida jätad tegemata? Ütle kaks asja.'), 1, 15), CUT_HOOK),
      hide(inLesson(teach(tag(purpose(B.speaking('016_d_talk', 'Minu kodu ja kolimised.', 'Vasta igale küsimusele ja too üks näide oma elust.', [
        'Kas sa elad üürikorteris, oma kodus või kellegi juures? Miks just nii?',
        'Kui tihti oled sa elus kolinud? Mis oli kolimisel kõige raskem?',
        'Mis on sinu arvates parem: kodu üürida või osta? Miks?',
      ], [150, 210], ['Ma elan …', 'Kõige raskem oli …', 'Minu arvates …']), 'Sinu enda kogemus annab tunni juhtumile esimese näite.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt oma kolimisest. Ära paranda; lõpus ütle üks sõna, mida õpilane vajas ja ei teadnud. Kui õpilane elab oma kodus: „Kas sa oled kunagi korterit välja üürinud või sõbral kolida aidanud?”')), 'v5: a 2.5–3.5-min talk with phrases (B2: 1 min, no phrases); the cold task 016_d_cold opens the lesson'),
      hide(B.topicOpener('016_d_open', 'Moodul 4. Kodu Eestis: oma või üüritud?', [
        'Eesti on omanike maa. Euroopa Liidu statistikaameti Eurostati andmetel elas 2025. aastal oma kodus peaaegu 80 protsenti Eesti elanikest, Euroopa Liidus keskmiselt aga umbes kaks kolmandikku. Turuhinnaga üürikorteris elas Eestis vaid iga kaheteistkümnes inimene. Paljud ostavad kodu laenuga ja maksavad seda pangale tagasi kakskümmend või kolmkümmend aastat. Oma kodu tähendab paljudele kindlust: keegi ei saa üüri tõsta ega lepingut lõpetada.',
        'Üürikorterit vajavad siiski paljud: noored, üliõpilased, uued töötajad ja need, kes on alles Eestisse kolinud. Kodu ostmine on kalliks läinud. Maa- ja Ruumiameti andmetel maksis kasutatud korteri ruutmeeter Tallinnas 2025. aastal keskmiselt 2871 eurot, Tallinna keskmine brutopalk oli Statistikaameti andmetel 2451 eurot kuus. Kogu kuupalga eest ei saaks pealinnas osta isegi ühte ruutmeetrit. Seepärast üüritakse sageli mitu aastat, enne kui on kogutud raha sissemakseks.',
        'Üürimisel on oma reeglid ja need on kirjas võlaõigusseaduses. Lepingu sõlmimisel võib üürileandja küsida tagatisraha. See on raha, mis tagab, et üürnik maksab üüri ja hoiab korteri korras. Seaduse järgi võib tagatisraha olla kuni kolme kuu üür ja üürnik võib selle maksta kolmes osas. Kui üürileping lõpeb, annab üürnik korteri tagasi ja üürileandja maksab tagatisraha tagasi, kui tal ei ole üürniku vastu nõudeid.',
        'Kõige rohkem vaieldakse selle üle, mida tohib tagatisrahast kinni pidada. Seadus ütleb selgelt: üürnik ei vastuta hariliku kulumise eest, mis kaasneb tavalise elamisega. Kui seinavärv on viie aastaga tuhmunud või põrand veidi kulunud, ei pea üürnik seda kinni maksma. Kui aga üürnik on kapiukse katki teinud või seina sisse augu löönud, võib üürileandja nõuda kahju hüvitamist. Seepärast tasub nii sisse kolides kui ka välja kolides koostada üleandmisakt, lasta üürileandjal see allkirjaga kinnitada ja pildistada iga tuba. Kui kokkuleppele ei jõuta, võib vaidluse viia üürikomisjoni, kui see sinu omavalitsuses on, või kohtusse. Enamasti aitab aga juba see, kui üürnik kirjutab rahulikult ja selgelt, mis on tehtud, mis on harilik kulumine ja mida ta palub.',
        'Selles moodulis ajad oma asju üürileandja, arsti, klubi ja ametiga. Ütled, mis on tehtud ja mis mitte, mida pead ja tahad teha ning kelle poole pöörduda.',
      ], 'Eurostat, EU-SILC andmed eluaseme omandi kohta (2025); Maa- ja Ruumiamet, korteriturg 2025 (ERR, 25.07.2025); Statistikaamet, keskmine palk 2025 (05.03.2026); võlaõigusseadus § 308 ja § 334 (Riigi Teataja)', [
        'Kas sinu kodumaal on tavalisem kodu üürida või osta? Miks?',
        'Mis sa arvad, miks ostavad Eesti inimesed kodu nii sageli laenuga?',
        'Kas sul on kunagi olnud üürileandja või üürnikuga vaidlust? Kuidas see lõppes?',
        'Mida sa teeksid, kui üürileandja ei taha tagatisraha tagasi maksta?',
      ]), CUT_STATS),
      hide(why(tag(purpose(B.table('016_d_read', 'Mida ütleb tekst?', 'Vasta igale küsimusele ühe-kahe sõnaga, nagu tekst ütleb.', 'Küsimus, Vastus', [
        'Sõber: „Kas Eestis elab rohkem inimesi oma kodus või üürikorteris?” | [oma kodus/omas kodus]',
        'Kolleeg: „Kas Tallinnas saab kuupalga eest osta ühe ruutmeetri kasutatud korterit?” | [ei/ei saa]',
        'Õde: „Kui suur võib tagatisraha seaduse järgi kõige rohkem olla?” | [kolme kuu üür/kuni kolme kuu üür/kolm kuud/kolme kuu üüri suurune]',
        'Naaber: „Kas tagatisraha tuleb maksta korraga?” | [ei/ei pea/kolmes osas/võib maksta kolmes osas]',
        'Sõbranna: „Seinavärv on viie aastaga tuhmunud. Kas pean selle kinni maksma?” | [ei/ei pea]',
        'Poeg: „Kuhu saab viia vaidluse, kui üürileandjaga kokkuleppele ei jõua?” | [üürikomisjoni/kohtusse/üürikomisjoni või kohtusse]',
      ], 'g_read'), 'Inimesed sinu ümber küsivad üürimise kohta; nüüd vastad seaduse ja arvudega.'), { task: 'R15' }), OLD_WHY['016_d_read']), 'questions of the hidden opener 016_d_open'),
      hide(tag(purpose(B.writing('016_d_friend', 'Sõber küsib nõu.', 'Sõber kolib homme välja ja kirjutab sulle: „Mida ma pean enne võtmete üleandmist tegema, et tagatisraha tagasi saada?” Vasta talle 3 lausega teksti põhjal.', [3, 3], ['kulumine', 'tuba'], 1, 'g_read'), 'Sõber saab sinu vastusest kolm selget sammu ja hoiab oma raha alles.'), { task: 'W02', level: 3 }), 'a 3-sentence writing on the input sheet: the lesson\'s writing is the home letter 016_t_letter'),
    ],
    practice: [
      station(teach(B.notice('016_p_notice', 'Märka: sihitis ametlikus tekstis.', [
        'Tekstist: üürnik jätab üüri maksmata · keegi ei kirjutanud üles, milline korter oli · seina on löödud auk · aktis vead märgitakse üles',
        'Kordamine (B1): täissihitis — töö jõuab lõpuni: Parandasin **kapiukse** ära. · osasihitis — eitus, pooleli, osa: Elutoa **seinu** me ei värvinud. Pesen alles põrandat.',
        'B2: nimetav täissihitis käsu, „tuleb / on vaja + da” ja umbisikulise järel: Saatke mulle **arved**! Tuleb puhastada kõik **vuugid**. Köögis pesti **aknad** ära. Üle anti mõlemad **puldid**.',
        'Eitus jääb osastavasse ka ametlikus lauses: **Üleandmisakti** ei koostatud. Seinu ei värvitud.',
        'Arvsõna järel osastav ainsus: üle anti kolm **võtit**, kinni peeti viiskümmend **eurot**. · Alati osastav: ootama, otsima, vajama — ootame teie **kinnitust**.',
        'Vene keeles „помыли окна” ja „окна не помыли” — eesti keeles kaks käänet: tulemus → aknad (pesti aknad), eitus → aknaid (aknaid ei pestud).',
      ], 'full'), 'Kordamine ühe minutiga (pesin aknad ära / pesin aknaid / ei pesnud aknaid). Siis B2 samm: ametlik tekst ütleb tulemuse sageli ilma tegijata (pesti aknad, anti üle puldid) ja palub käskivas kõneviisis (saatke arved) — mõlemal juhul nimetav. Rõhutatud on ainult vormid, mida õppija aktis ise kirjutab. L1 rida: vene keeles ei muutu „окна”, eesti keeles muutub. Lase õpilasel öelda üks lause oma kodu kohta (Minu korteris vahetati …).'), 3, 20),
      hide(why(purpose(B.gaps('016_p_forms', 'Kiri ja akt: mis vormis on sihitis?', 'Kirjuta sulgudes olev sõna sihitise õiges vormis. Mõtle: kas töö on lõpuni tehtud, kas lause on eitav, kas ees on käsk, „tuleb + da” või umbisikuline vorm? Panka ei ole.', [
        'Üürnik parandas magamistoa katkise [kapiukse] märtsis ise ära. (kapiuks)',
        'Elutoa [seinu] me viie aasta jooksul kordagi üle ei värvinud. (seinad)',
        'Enne võtmete üleandmist tuleb köögis kõik [aknad] ära pesta. (aknad)',
        'Palun saatke mulle elutoa värvimise kohta kirjalik [hinnapakkumine]. (hinnapakkumine)',
        'Sissekolimise päeval ei koostatud kahjuks [üleandmisakti]. (üleandmisakt)',
        'Väljakolimise päeval pildistati hoolikalt ka [vannituba]. (vannituba)',
        'Üürileandja ootab endiselt minu kirjalikku [vastust]. (vastus)',
        'Ma lugesin [lepingu] enne allkirjastamist rahulikult läbi. (leping)',
        'Kui seina on löödud suur [auk], tuleb kahju hüvitada. (auk)',
        'Me otsisime kadunud [võtit] terve õhtu, aga ei leidnud. (võti)',
      ], '', 'full', 'g_notice'), 'Õige sihitis näitab üürileandjale selgelt, mis on tehtud ja mis mitte.'), [
        'Töö on lõpuni tehtud (ära) → täissihitis ainsuses omastavas: kapiukse.',
        'Eitus → osasihitis: seinu.',
        'tuleb + da → täissihitis nimetavas: aknad.',
        'Käskiv kõneviis (saatke) → nimetav: hinnapakkumine.',
        'Eitus (ei koostatud) → osastav: üleandmisakti.',
        'Umbisikuline tegumood + tulemus → nimetav: vannituba.',
        'ootama → alati osastav: vastust.',
        'Lõpuni (läbi) → omastav: lepingu.',
        'Umbisikuline (on löödud) + tulemus → nimetav: auk.',
        'otsima → alati osastav: võtit.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('016_p_act', 'Korteri üleandmisakt.', 'Kirjuta sulgudes olev sõna sihitise või arvsõnaga sobivas vormis. Akt on ametlik: tegija ei ole tähtis. Panka ei ole.', 'Üleandmisakt, Tamme tn 5–12', [
        'Täna anti üürileandjale üle kolm [võtit] (võti) ja mõlemad garaaži [puldid] (pult). Pooled vaatasid kõik toad koos üle.',
        '',
        'Köögis on kõik [aknad] (aken) ära pestud ja pliit puhastatud. Sissekolimisel [üleandmisakti] (üleandmisakt) kahjuks ei koostatud, seepärast on tõendiks fotod.',
        '',
        'Elutoa [seinu] (sein) ei ole üle värvitud: värv on viie aastaga tuhmunud, mis on harilik kulumine. Magamistoa katkise [kapiukse] (kapiuks) parandas üürnik märtsis ise ära.',
        '',
        'Vannitoas tuleb kõik [vuugid] (vuuk) uuesti puhastada. Selleks peab üürileandja tagatisrahast kinni viiskümmend [eurot] (euro).',
        '',
        'Üürnik palub: „Saatke mulle puhastusfirma [arved] (arve) ja vuukide [fotod] (foto).”',
        '',
        'Ülejäänud tagatisraha kantakse üürnikule üle seitsme päeva jooksul pärast seda, kui ta on saatnud oma uue [pangakonto numbri] (pangakonto number). Pooled ootavad teineteiselt [kinnitust] (kinnitus) e-posti teel.',
      ]), 'Samasuguse akti koostad päriselt, kui kolid sisse või välja.'), [
        'Arvsõna (kolm) järel osastav ainsus: võtit.',
        'Umbisikuline (anti üle) + mõlemad → nimetav mitmus: puldid.',
        'Umbisikuline (on … pestud) + kõik → nimetav mitmus: aknad.',
        'Eitus (ei koostatud) → osastav: üleandmisakti.',
        'Eitus (ei ole üle värvitud) → osastav mitmus: seinu.',
        'Töö lõpuni (ära parandas) → omastav: kapiukse.',
        'tuleb + da (puhastada) → nimetav mitmus: vuugid.',
        'Arvsõna (viiskümmend) järel osastav: eurot.',
        'Käskiv kõneviis (saatke) → nimetav mitmus: arved.',
        'Käskiv kõneviis (saatke) → nimetav mitmus: fotod.',
        'Tegevus lõpuni (on saatnud) → omastav: pangakonto numbri.',
        'ootama → osastav: kinnitust.',
      ]),
      hide(why(purpose(tag(B.table('016_p_register', 'Sõbrale või üürileandjale?', 'Vasakul on lause sõbrale. Paremas veerus on sama mõte kirjas üürileandjale. Kirjuta lünka puuduv sõna.', 'Sõbrale, Kirjas üürileandjale', [
        'Ma ei maksa seda! | Ma ei ole selle [nõudega] nõus.',
        'Sein oli juba enne selline. | Sein oli samas seisukorras juba [sissekolimisel].',
        'Mul on pildid olemas. | Lisan kirjale sissekolimise päeva [fotod].',
        'See on lihtsalt vana. | Tegemist on hariliku [kulumisega].',
        'Saada mulle raha tagasi. | Palun [kandke] ülejäänud tagatisraha minu kontole.',
        'Ütle, kui palju see maksab. | Palun saatke mulle kirjalik [hinnapakkumine].',
        'Ukse ma parandasin ära. | Kapiuks [parandati] juba märtsis ära.',
        'Kirjuta mulle kiiresti! | Ootan teie [vastust] hiljemalt reedeks.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama asi kõlab sõbrale ja kirjas üürileandjale.'), [
        'Ma ei maksa → nõustuma millega: nõudega.',
        'juba enne → ajaväljend: sissekolimisel.',
        'pildid → kirjalik sõna: fotod (lisan — nimetav mitmus).',
        'vana → mõiste: harilik kulumine (kaasaütlev: kulumisega).',
        'Saada → viisakas käsk: kandke (nimetav: tagatisraha).',
        'Ütle hinda → hinnapakkumine (käsu järel nimetav).',
        'ma parandasin → umbisikuline: parandati (nimetav: kapiuks).',
        'Kirjuta → ootama: vastust (osastav).',
      ]), CUT_V6_REGISTER),
      voiceCorner('016_p_voice', 'kindel ja viisakas toon.', 'Kuula õpetajat ja loe järele. Tavalise lause lõpus hääl langeb: sa ei küsi, vaid ütled kindlalt.', [
        'Ma ei ole selle nõudega nõus.',
        'Elutoa seinu me üle ei värvinud, sest see on harilik kulumine.',
        'Kapiukse parandasin juba märtsis ära.',
        'Palun saatke mulle vuukide puhastamise arve.',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — kindel, viisakas intonatsioon. Vene keele harjumusega tõuseb hääl lause lõpus sageli üles ja palve kõlab nagu küsimus või vabandus; eesti keeles langeb tavalise lause lõpus hääl. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas lõpp langes. Sama toon aitab jaamas 4 telefonikõnes, kus üürileandja ei näe sinu nägu.'),
      purpose(draft('016_p_draft', 'kiri üürileandjale', 'Kirjuta kirja algus, vähemalt 8 lauset: mis on tehtud, mis mitte ja millega sa ei nõustu. Jälgi sihitise vormi.', 'grammatika (sihitis ametlikus lauses: käsu, „tuleb + da” ja umbisikulise järel nimetav, eituses osastav)', [], [8, 20]), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(teach(tag(purpose(B.examListen('016_p_done', 'Kuula: kas töö on tehtud?', 'Kuula üürniku juttu ja vali iga töö kohta õige vastus.', 'choice', [
        'Esmaspäeval pesime köögis kõik aknad ära.',
        'Teisipäeval värvisime magamistoa seinu, aga värv sai otsa.',
        'Kapiukse parandasin kolmapäeval ära, nüüd sulgub see jälle hästi.',
        'Vannitoa vuuke me veel ei puhastanud, sest puhastusvahend oli poes otsas.',
        'Neljapäeval viisime vana diivani prügimäele.',
        'Reedel pesin parajasti põrandat, kui üürileandja uksele koputas.',
        'Võtmed otsisime lõpuks diivani alt üles.',
      ], [
        ['Kas üürnik on köögi aknad enne üleandmist juba puhtaks pesnud?', 'jah, lõpuni', 'alles pooleli', 'ei ole tehtud'],
        ['Kas magamistoa seinad on enne võtmete üleandmist üle värvitud?', 'alles pooleli', 'jah, lõpuni', 'ei ole tehtud'],
        ['Kas magamistoa katkine kapiuks on nüüd lõpuni ära parandatud?', 'jah, lõpuni', 'alles pooleli', 'ei ole tehtud'],
        ['Kas vannitoa tumedad vuugid on enne üleandmist puhtaks tehtud?', 'ei ole tehtud', 'jah, lõpuni', 'alles pooleli'],
        ['Kas vana katkine diivan on korterist juba ära viidud?', 'jah, lõpuni', 'alles pooleli', 'ei ole tehtud'],
        ['Kas põrand oli juba pestud, kui üürileandja uksele koputas?', 'alles pooleli', 'jah, lõpuni', 'ei ole tehtud'],
        ['Kas kadunud võtmed on lõpuks diivani alt üles leitud?', 'jah, lõpuni', 'alles pooleli', 'ei ole tehtud'],
      ], 'g_listen'), 'Üürileandja küsib, mis on valmis; sina kuuled vormist, kas töö on lõpetatud.'), { task: 'L01' }),
      'Pärast kuulamist küsi iga vastuse juurde: „Mis sõna sulle seda ütles?” (ära, üles, ei, alles, osastav -t / -id / -u). Nii tuleb reegel õpilaselt, mitte sinult.'), OLD_WHY['016_p_done']), CUT_SHORT),
      hide(tag(purpose(B.writing('016_p_list', 'Minu nimekiri enne võtmete üleandmist.', 'Kirjuta 6 lauset: neli tööd, mille teed lõpuni, ja kaks, mida sa ei tee. Kasuta sõnu ära, üle, puhtaks või ei ja märgi iga lause järele, miks sihitis on täis või osa (lõpp, eitus, pooleli).', [6, 6], ['ära', 'üle', 'ei'], 2, 'g_notice'), 'Nimekirja järgi näed homme, et midagi ei jäänud kogemata tegemata.'), { task: 'W07', level: 3 }), 'a 6-sentence list with keywords: the form tasks 016_p_forms / 016_p_act and the home letter take its place'),
    ],
    transfer: [
      hide(station(purpose(B.planning('016_t_plan', 'Kõne üürileandjale: plaan (4 minutit).', 'Üürileandja sõnum: „Köök ja aknad on puhtad, aitäh. Tagatisrahast (600 €) pean aga kinni 300 €: elutoa seinte värvimine 150 €, magamistoa kapiuks 80 €, vannitoa vuukide puhastus 70 €. Ülejäänud kannan üle järgmisel nädalal.” Kirjuta märksõnad. Edukriteeriumid: 1) ütled, mis on tehtud ja mis mitte (sihitis õiges vormis); 2) eristad harilikku kulumist kahjust; 3) lepite kokku summa ja tähtaja.', ['Mis on tehtud (pesime …, parandasime … ära):', 'Mis on harilik kulumine, mis kahju — ja miks:', 'Millega olen nõus ja mida pakun:', 'Summa ja tähtaeg, mida palun:'], 1), 'Plaan aitab sul rääkida rahulikult ka siis, kui üürileandja ei ole nõus.'), 4, 25, { final: 'complain' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('016_t_talk', 'Kõne üürileandjale (8–10 minutit).', 'Helista üürileandjale ja saa tagatisrahast tagasi nii palju kui võimalik. Ütle, mis on tehtud, millega sa ei nõustu, ja reageeri ootamatule.',
        'Olukord: üürileandja sõnum: „Köök ja aknad on puhtad, aitäh. Tagatisrahast (600 €) pean aga kinni 300 €: elutoa seinte värvimine 150 €, magamistoa kapiuks 80 €, vannitoa vuukide puhastus 70 €. Ülejäänud kannan üle järgmisel nädalal.”\nSinu eesmärk: saada tagasi vähemalt 500 eurot ja leppida kokku tähtaeg.\nPiirang: sul on sissekolimise päeva fotod, aga üleandmisakti te tol ajal ei koostanud.\nAbikaart: See ei ole õiglane, sest … · Te ei saa nõuda uue seina hinda, sest … · Ma usaldan teid, aga palun saatke …\nLisaväljakutse: paku ise kompromiss ja nõua, et kokkulepe tuleks kirjalikult.',
        'Üürileandja kaart on õpetajal: tema arvamus, üks asi, mida ta ei tea, ja üks pakkumine.',
        [], []), 'Tulemus: kokkulepe summa ja tähtaja kohta, mille kinnitad hiljem kirjas.'), 'phone',
      ['See ei ole õiglane, sest …', 'Te ei saa nõuda uue seina hinda, sest …', 'Ma usaldan teid, aga palun saatke …'],
      'Paku ise kompromiss ja nõua, et kokkulepe tuleks kirjalikult.', { task: 'S10', fluency: true }),
      'Kõne üürileandjale (v6 §2 d, phone). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (üürileandja). Ütle ainult seda, mida küsitakse. Varjatud info: korteris elati viis aastat; sein on sinu arvates „liiga tuhm uutele üürnikele”; sa ei tea, et üürnik parandas kapiukse märtsis ise ära ja saatis sulle pildi (see on su e-postis); vuugid on tõesti tumedad; uued üürnikud kolivad sisse juba kuu alguses. Takistused ükshaaval: 1) „Seina tuleb värvida, muidu ei saa korterit näidata.” 2) „Üleandmisakti ei ole — kuidas te tõestate?” 3) „Hea küll, ma võin seina osas järele anda, aga siis maksate vuukide eest kõik.” Õnnestunud, kui õpilane nimetab hariliku kulumise reegli, kasutab vähemalt neli sihitist õigesti (parandasin kapiukse ära, seinu ei värvinud, saatke arved …), küsib vähemalt ühe täpsustava küsimuse ja lepib kokku summa ning tähtaja. Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'complain' }),
      exitTalk('016_t_say', 'Ütle 30 sekundiga üürileandjale, mis on tehtud, mis jäi tegemata ja mida sa palud.', ['Mis on tehtud?', 'Mida te ei teinud ja miks?', 'Mida sa palud ja mis tähtajaks?'], 'Kas õppija kasutab vähemalt kolme sihitist õigesti (parandasin kapiukse ära, seinu ei värvinud, saatke arved) ja ütleb summa ning tähtaja?', 'S02', false),
      keepPlace(purpose(selfCheck('016_t_self', ['Leidsin tekstist, mille eest üürnik vastutab, ja järeldasin autori hoiaku.', 'Kasutasin sihitist ametlikus lauses: saatke arved; pesti aknad; seinu ei värvitud.', 'Vaidlesin telefonis rahulikult ja leppisin kokku summa ja tähtaja.'], 'Juhtum lahendatud', 'Ma oskan oma tagatisraha kaitsta'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('016_t_letter', 'Kodus: kiri üürileandjale (umbes 140 sõna).', `Lõpeta tunni mustand: kiri üürileandjale pärast kõnet, 130–150 sõna. Pöördumist ja algust ei anta. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Üürileandja tahab 600 eurost tagatisrahast kinni pidada 300 eurot (sein 150 €, kapiuks 80 €, vuugid 70 €). Kirjuta talle pärast telefonikõnet kiri, mis jääb tõendiks.',
        points: ['mis on enne üleandmist tehtud', 'miks tuhm sein on harilik kulumine, mitte kahju', 'millega oled nõus ja millega mitte', 'mida palud (summa ja tähtaeg) ja mida lisad kirjale'],
        words: [130, 150],
      }), 'Kiri on tõend: kui vaidlus jätkub, näitab see, mida sa palusid ja miks.'), 6)), { task: 'W13', main: true, harno: 'W1', level: 4 }),
      writingRubric('016_t_rubric', 'Hindamisjuhend: kiri üürileandjale (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma ei ole nõus, et te võtate 300 eurot. Me pesime aknad ja köök oli puhas. Sein on vana, see ei ole minu süü. Ma parandasin kapiust ära märtsis. Vuugid on tumedad, ma võin maksta 50 eurot. Palun saatke raha tagasi. Ootan teie vastuse.” Hinnang: ülesanne 2 (kõik punktid on olemas, kuid summa ja tähtaeg puuduvad ning lisatud fotodest ei räägita), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 2 („võtate” → peate kinni; „see ei ole minu süü” → tegemist on hariliku kulumisega), grammatika 1 („parandasin kapiust ära” → kapiukse; „Ootan teie vastuse” → vastust; „võtate 300 eurot” — vorm õige, kuid register ei sobi). Kui õppija parandab sihitised, lisab summa ja tähtaja ning ühe sidendi (seetõttu, kuid), saab ta 9/12 (75 %).', true),
      hide(why(station(tag(purpose(B.listening('016_t_voice', 'Üürileandja häälsõnum.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna või arv.', [
        'Tere, siin teie üürileandja Kask. Loodan, et kolimine läks hästi ja uues kodus on kõik korras. Käisin eile korteris ja vaatasin kõik toad koos üleandmise nimekirjaga üle.',
        'Köök ja aknad on väga puhtad, aitäh selle eest. Ka võtmed olid kõik alles. Aga mul on kolm muret, millest pean teile rääkima, enne kui tagatisraha tagasi kannan.',
        'Esiteks on elutoa sein kulunud ja tuhm, seepärast tuleb kogu tuba üle värvida. See maksab umbes sada viiskümmend eurot.',
        'Teiseks on magamistoa kapiuks katki ja ei sulgu korralikult. Uus uks maksab koos paigaldamisega kaheksakümmend eurot.',
        'Kolmandaks on vannitoa vuugid tumedad, eriti duši juures. Puhastusfirma küsib selle eest seitsekümmend eurot.',
        'Kokku jätan tagatisrahast endale kolmsada eurot ja ülejäänud kolmsada kannan teile järgmisel nädalal üle. Uued üürnikud kolivad sisse juba kuu alguses, seepärast tahan remondiga kiiresti valmis saada.',
        'Kui teil on küsimusi või te ei ole millegagi nõus, kirjutage mulle sel nädalal. Pilte saan vajaduse korral ka saata. Head päeva!',
      ], [
        'Üürileandja kiidab sõnumis, et köök ja [aknad] on väga puhtad.',
        'Üürileandja arvates tuleb kogu elutuba enne uusi üürnikke üle [värvida].',
        'Elutoa seinte värvimine maksab tema sõnul umbes [150|sada viiskümmend] eurot.',
        'Magamistoa uus kapiuks maksab üürileandja sõnul [80|kaheksakümmend] eurot.',
        'Vannitoa [vuugid] on tema sõnul nii tumedad, et vaja on puhastusfirmat.',
        'Kokku tahab üürileandja tagatisrahast endale kinni pidada [300|kolmsada] eurot.',
      ], 'g_listen'), 'Märkmed näitavad, mille eest üürileandja tahab raha kinni pidada; neid vajad vastuseks.'), { task: 'L03' }), 4, 15, { final: 'complain' }), OLD_WHY['016_t_voice']), CUT_INPUT),
      hide(teach(tag(homeTask(purpose(B.letter('016_t_reply', 'Vastus üürileandjale: tunnis algus, kodus lõpp.', 'Tunnis: plaan suuliselt ja kaks esimest lauset. Kodus: kiri lõpuni — mida te enne üleandmist tegite, miks tuhm sein on harilik kulumine, mitte kahju, millega sa ei nõustu ja mida nõuad (summa ja tähtaeg).', 'Lugupeetud üürileandja!', 'Lugupidamisega\n(sinu nimi)', [120, 150]), 'Üürileandja loeb sinu kirja ja otsustab, kui suure osa tagatisrahast ta tagasi maksab.')), { task: 'W13', main: true, harno: 'W1' }),
      'Kodutöö. Järgmises tunnis loe kiri kui üürileandja ja vasta suuliselt („Aga kapiuks oli ju katki …”). Tagasiside: täis- ja osasihitis (parandasime kapiukse ära, seina me katki ei teinud), harilik kulumine kui argument, selge palve (summa ja tähtaeg), viisakas, kuid kindel toon.'), CUT_OLDTASK),
      hide(extension(teach(tag(purpose(B.rolecards('016_t_more', 'Rollimäng: lepi üürileandjaga kokku', 'Räägi üürileandjaga ja saa tagasi nii suur osa tagatisrahast kui võimalik.',
        'Olukord: üürileandja tahab tagatisrahast 300 eurot endale jätta.\nSinu eesmärk: saada 600 eurost tagasi vähemalt 500.\nPiirang: sul on sissekolimise päeva pildid, aga üleandmisakti te ei koostanud.',
        'Üürileandja kaart on õpetajal: tema arvamus ja üks pakkumine.',
        ['Me parandasime … ära.', 'Ma ei ole nõus, sest …', 'See on harilik kulumine.', 'Kas oleks võimalik …?'], ['Kahjuks …', 'Ma võin pakkuda …', 'Pildid näitavad …']), 'Kokkulepe säästab sind pikast vaidlusest ja üürikomisjonist.'), { task: 'S10', level: 4 }),
      'Kui aega jääb (12 min). Sina oled üürileandja. Varjatud info: korteris elati neli aastat; sein on sinu arvates „liiga tuhm uutele üürnikele”; sa ei tea, et üürnik parandas kapiukse; vuugid on tõesti tumedad. Takistused ükshaaval: 1) „Seina tuleb värvida, muidu ei saa korterit näidata.” 2) „Üleandmisakti ei ole — kuidas te tõestate?” 3) Paku vuukide eest 50 eurot kinni pidada. Õnnestunud, kui õpilane nimetab hariliku kulumise reegli, kasutab vähemalt kolm sihitist õigesti ja lepib kokku summa ning tähtaja.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('016_t_exit', 'Kontrolli end: kolm sihitist.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Me parandasime eelmisel nädalal magamistoa katkise [kapiukse] ise ära. (kapiuks)',
        'Elutoa [seinu] me üle ei värvinud, sest tuhm värv on harilik kulumine. (seinad)',
        'Ootan teie [vastust] ja ülejäänud tagatisraha hiljemalt järgmiseks reedeks. (vastus)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas täis- ja osasihitis on käes.')), {}), OLD_WHY['016_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('016_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa enne kolimist kindlasti ära teed ja mida mitte.', [
        'Mida sa enne võtmete üleandmist lõpuni teed?',
        'Millest sa üürileandjaga kindlasti räägid?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('016_t_homework', ['1. Kiri üürileandjale, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-017': {
    title: 'Mida kool täpselt kirjutas?',
    phases: grammar('Kordamine: ma- ja da-tegevusnimi (peab olema, tuleb tasuda, ei tohi tuua) · B2: ametliku teate vormid — on kohustatud + ma; palutakse / on lubatud / on keelatud + da; ilma … -mata; … -des (samal ajal)'),
    format: 'infogap',
    topic: 'family',
    canDo: 'Ma saan aru umbes 3,5-minutilisest kõnest klassijuhatajaga õppekäigu reeglitest, tõlgin ametliku teate pereliikmele lihtsasse keelde (ka siis, kui ta ütleb midagi ootamatut) ja kirjutan pere jututuppa umbes 140-sõnalise teate lihtsas keeles.',
    teacherPage: {
      goal: 'Разговор с учителем (2 голоса), формулы объявления (ma/da, -mata, -des), объяснение бабушке со скрытой информацией; дома объявление простым языком для семейного чата, 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); разговор — один раз и вопросы 1–6; станция 3 — правило, объявление детсада, черновик 5 мин; объяснение бабушке без третьего препятствия.',
      hook: '«Väide: kooli teadet peab lugema lapsevanem ise, mitte laps.» Ученик сразу говорит, согласен ли он, и одну причину, потом минуту — о сообщении школы, детского сада или учреждения, которое он не понял сразу. Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или письме урока 016, и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модулей 1–3 (2 мин), формула «официально → просто» и картинка (3 мин), разговор дважды (8 мин), 10 вопросов, из них 3 на вывод (7 мин)',
        '25–45: станция 3 — правило: ma/da одной строкой, формулы объявления (3 мин), объявление детского сада с 10 пропусками без банка (5 мин), уголок произношения: долгие гласные tuua — tooma (3 мин), черновик объявления для семьи (9–10 мин, обратная связь — только «официально → просто», отметьте три предложения)',
        '45–68: станция 4 — объяснение бабушке со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — что школа требует и запрещает, сказать бабушке просто; самооценка 0–1–2 + своё предложение; домашнее задание: закончить объявление для семейного чата (130–150 слов), запись 1 мин, Harjuta → moodul 4',
        'Kui aega jääb (75–90): звонок воспитательнице детского сада — ребёнок заболел в день праздника',
      ],
      sources: 'Разговор и учительница — учебный текст KeeleSepp (вымышленные люди, школа не названа). Общая практика: сообщения школы в e-päevik (eKool, Stuudium), письменное согласие родителей на выезд, сообщение об аллергии — без точных правил конкретной школы.',
      groups: 'Утверждение — каждый одной фразой. Разговор — каждый сам, проверка в паре. Объяснение: пары «родитель — бабушка», карточку бабушки даёте вы; в 1:1 бабушка — вы.',
      errors: [
        '«Vanemad on kohustatud teatada» → «… on kohustatud teatama» (kohustatud + ma).',
        '«Palutakse tasuma» → «Palutakse tasuda» (palutakse, on lubatud, on keelatud, tuleb + da).',
        '«Ilma nõusolekuta esitamata» → «Nõusolekut esitamata» или «Ilma nõusolekuta» (-mata уже значит «без»).',
        '«Bussis sõitmas ei tohi …» → «Bussis sõites ei tohi …» (одновременность — -des).',
      ],
      notes: [
        'Формат — информационный пробел: у ученика разговор и заметки, у вас (бабушка) — её планы и одна опасная идея (орехи при аллергии). Отвечайте только на вопросы. Ученику без детей: он объясняет объявление соседке, чьего ребёнка забирает; пенсионеру — роли наоборот.',
        'ma/da (B1) — повтор одной строкой. Цель B2 — понять официальную формулу и пересказать её простыми словами: «Vanematel palutakse tasuda» → «Esmaspäevaks tuleb maksta». Это медиация, как на экзамене B2.',
        'Обратная связь, 2–3 цели: ma/da после формул, -mata / -des, проверка «Kas sa said aru?». В объяснении не перебивайте. Слова на повтор (kinnitama, täpsustama, julgema) — в разговоре и в абикарте.',
        'Домашний продукт — не третье письмо в модуле, а медиация: объявление школы простым языком для семейного чата (кто, когда, что взять, что нельзя, до какого числа). Письмо классному руководителю осталось в файле (017_t_letter, скрыто).',
      ],
    },
    discover: [
      station(purpose(revision('017_d_revise', 'b1b2-016', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kirjas üürileandjale märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kiri üürileandjale saab paremaks ja sa näed oma vigu.'), 1, 5),
      hide(station(inLesson(teach(tag(purpose(B.speaking('017_d_talk', 'Väide: kooli teadet peab lugema lapsevanem ise.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut ühest teatest (kool, lasteaed, amet), millest sa kohe aru ei saanud.', [
        'Väide: „Kooli teadet peab lugema lapsevanem ise, mitte laps.” Kas oled nõus? Miks?',
        'Milline teade see oli, mida sa pidid tegema ja kuidas sa asja selgeks said?',
      ], [60, 90]), 'Sinu kogemus näitab, milliseid ametlikke sõnu sa juba tead.'), { task: 'S11', fluency: true }),
      'Üks-ühele: räägi ka ise ühest teatest. Ära paranda; lõpus ütle üks ametlik väljend, mida õpilane kasutas või vajas (tuleb tasuda, on keelatud …). Õpilasele ilma lasteta: „Milline ameti või tööandja teade oli sulle raske?”')), 1, 5), CUT_V6_HOOK),
      station((withReview(tag(B.vocab('017_d_vocab', 'Tunni sõnad.', ['klassijuhataja — классный руководитель', 'õppekäik — учебная экскурсия', 'nõusolek — согласие', 'tasuma — оплачивать', 'kohustatud olema — быть обязанным', 'keelatud — запрещено', 'reegel — правило', 'teavitama — уведомлять', 'allergia — аллергия', 'järele tulema — забирать']), { topic: ['õppekäik', 'nõusolek'] }), ['kinnitama', 'täpsustama', 'julgema'])), 2, 20),
      purpose(B.diagram('017_d_scheme', 'formula', { title: 'Skeem: ametlik teade lihtsas keeles.', instruction: 'Vaata valemit enne kuulamist. Kuulates märgi, millise ametliku vormi õpetaja ütleb, ja ütle sama mõte vanaemale lihtsalt.', nodes: 'palutakse / tuleb + da | Vanematel palutakse tasuda esmaspäevaks. → Esmaspäevaks tuleb maksta.\non kohustatud / peab + ma | Õpilane on kohustatud olema kohal 7.45. → Paul peab olema seal veerand kaheksa.\non lubatud / on keelatud + da | Bussis on keelatud süüa. → Bussis ei tohi süüa.\nilma … -mata | Nõusolekut esitamata ei saa sõita. → Kui paberit pole, ei saa ta minna.\n… -des (samal ajal) | Teaduskeskuses ringi liikudes … → Kui nad seal käivad, …', note: 'Ametlik vorm → lihtne lause: palutakse tasuda → tuleb maksta; on kohustatud olema → peab olema.' }, 'full', 'g_read'), 'Valem aitab sul ametliku teate kohe pereliikmele lihtsalt edasi öelda.'),
      why(teach(tag(purpose(B.examListen('017_d_listen', 'Kuulamine: isa helistab klassijuhatajale.', 'Isa ei saanud kooli teatest aru ja helistab klassijuhatajale. Loe küsimused läbi, kuula kõnet kaks korda ja vali õige vastus.', 'choice', [
        'Kersti: Tere, siin Kersti, Pauli klassijuhataja. Saite mu sõnumi kätte?',
        'Isa: Tere! Jah, aitäh, et tagasi helistasite. Lugesin e-päevikust teadet õppekäigu kohta, aga ausalt öeldes jäi mul pool arusaamatuks. Seal oli nii palju ametlikke sõnu.',
        'Kersti: Saan aru, need teated on tõesti pikad. Küsige julgelt. Õppekäik on järgmisel neljapäeval, sõidame bussiga Tartusse teaduskeskusesse.',
        'Isa: Teates oli kirjas, et buss väljub kell kaheksa. Kas piisab, kui Paul on kooli ees kell kaheksa?',
        'Kersti: Kahjuks mitte. Õpilased on kohustatud olema bussi juures veerand tundi varem, sest me loeme kõik lapsed üle. Kell kaheksa sõidab buss ära ja kedagi oodata me ei saa.',
        'Isa: Selge. Ja maksmine? Kirjas oli, et vanematel palutakse tasuda esmaspäevaks.',
        'Kersti: Jah, kaksteist eurot, arve on e-päevikus. Kui see on perele raske, kirjutage mulle, siis leiame lahenduse. Ükski laps ei pea raha pärast koju jääma.',
        'Isa: Hea teada. Aga see nõusolek — kas ma pean selle välja printima?',
        'Kersti: Ei pea. Nõusoleku võite kinnitada ka e-päevikus, see on kõige lihtsam. Aga ilma nõusolekut andmata ei saa laps bussi tulla. See on kooli reegel, mitte minu soov.',
        'Isa: Ja telefon? Paul tahab kindlasti oma telefoni kaasa võtta.',
        'Kersti: Telefoni võib kaasa võtta, aga bussis sõites palume seda mitte kasutada. Tahame, et lapsed räägiksid omavahel ja vaataksid aknast välja.',
        'Isa: Kas lapsele tuleb kaasa panna ka raha? Paul tahab kindlasti teaduskeskusest midagi osta.',
        'Kersti: Seda ei ole vaja, aga väike summa ei tee halba. Palun ärge andke rohkem kui viis eurot. Kui kõigil on väga erinev summa, tekib laste vahel kergesti kadedus.',
        'Isa: Veel üks asi. Neljapäeval olen tööl ja Pauli toob ja viib vanaema. Kas sellest piisab, kui ma teile praegu ütlen?',
        'Kersti: Palun kirjutage see e-päevikusse, et oleks kirjas, kes last ära viib. Tagasi oleme umbes kell neli. Kui keegi tuleb lapsele järele, peab tema nimi olema minul kirjas. Muidu ma last ära anda ei tohi.',
        'Isa: Arusaadav. Ja lõuna?',
        'Kersti: Lõuna sööme Tartus, selle eest on juba makstud. Vett tasub kaasa võtta. Kas Paulil on mõni allergia? Vanemad on kohustatud sellest kirjalikult teatama.',
        'Isa: Jah, tal on pähkliallergia. Ma arvasin, et kool teab seda juba.',
        'Kersti: Teab küll, aga toitlustaja ei tea. Kirjutage see palun ka nõusoleku juurde. Parem kaks korda kui mitte kordagi.',
        'Isa: Ja kui Paul neljapäeva hommikul köhib? Ta ei ole päris haige, aga mine tea.',
        'Kersti: Kui lapsel on palavik või ta tunneb end halvasti, jätke ta koju ja teatage sellest hommikul e-päevikus. Väike köha ei ole probleem, aga otsuse peate tegema teie, mitte vanaema bussi juures.',
        'Isa: Aitäh! Nüüd on kõik palju selgem.',
      ], [
        ['Miks helistab isa klassijuhatajale, kuigi teade on e-päevikus olemas?', 'teatest jäi talle pool arusaamatuks', 'ta tahab õppekäigu ära jätta', 'Paul on juba haige'],
        ['Mis kellaks peab Paul neljapäeva hommikul kindlasti bussi juures olema?', 'veerand tundi enne kaheksat', 'täpselt kell kaheksa', 'pool üheksa'],
        ['Miks peavad õpilased õpetaja sõnul bussi juures varem kohal olema?', 'õpetaja loeb kõik lapsed üle', 'buss väljub vahel varem', 'enne sõitu on veel üks tund'],
        ['Mida ütleb õpetaja pere kohta, kellel on õppekäigu eest raske maksta?', 'kirjutage mulle, siis leiame lahenduse', 'laps peab sel päeval koju jääma', 'maksta võib alles pärast õppekäiku'],
        ['Kuidas saab isa õpetaja sõnul nõusoleku kõige lihtsamini anda?', 'e-päevikus kinnitades', 'ainult paberil allkirjaga', 'telefonis õpetajale öeldes'],
        ['Mida palub õpetaja lastel telefoniga teha, kui nad bussis sõidavad?', 'seda mitte kasutada', 'jätta see üldse koju', 'anda see õpetajale hoiule'],
        ['Miks ei piisa sellest, et isa ütleb vanaema tulekust ainult telefonis?', 'õpetaja võib anda lapse ainult sellele, kes on kirjas', 'vanaema ei tohi kooli juurde tulla', 'õpetaja ei mäleta seda neljapäevaks'],
        ['Mida ütleb õpetaja õppekäigu lõunasöögi ja kaasavõetava kohta?', 'lõuna on juba makstud, kaasa tasub võtta vett', 'iga laps võtab lõuna ise kaasa', 'lõunat ei ole, sest sõit on lühike'],
        ['Mida võib järeldada õpetaja vastusest „Teab küll, aga toitlustaja ei tea”?', 'kooli teave ei jõua alati kõigini, seega tuleb uuesti kirjutada', 'kool on Pauli allergia unustanud', 'toitlustaja ei taha allergiast teada'],
        ['Milline on õpetaja suhtumine lapsevanemasse kogu selle kõne jooksul?', 'kannatlik ja abivalmis, kuid reeglites kindel', 'kiirustav ja tüdinud', 'range ja ebasõbralik'],
      ], 'g_read'), 'Kuuled, mida kool päriselt nõuab, ja saad selle pereliikmele täpselt edasi öelda.'), { voice: 'interview', task: 'L07', harno: 'L3' }),
      'Kuulamine, 20 minutit koos sõnade, valemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane küsimused ja joonib alla võtmesõnad. Pärast: õpilane leiab kõnest kolm ametlikku vormi (on kohustatud olema, palutakse tasuda, ilma … andmata, bussis sõites) ja ütleb igaühe valemi järgi lihtsalt. Küsimused 7, 9 ja 10 on järeldusküsimused. Kõne on õppetekst, inimesed on välja mõeldud.'), [
        'Isa: „ausalt öeldes jäi mul pool arusaamatuks”.',
        'Kersti: „bussi juures veerand tundi varem”.',
        'Kersti: „sest me loeme kõik lapsed üle”.',
        'Kersti: „kirjutage mulle, siis leiame lahenduse”.',
        'Kersti: „Nõusoleku võite kinnitada ka e-päevikus.”',
        'Kersti: „bussis sõites palume seda mitte kasutada”.',
        'Järeldus: „Kui keegi tuleb lapsele järele, peab tema nimi olema minul kirjas. Muidu ma last ära anda ei tohi.”',
        'Kersti: „Lõuna sööme Tartus, selle eest on juba makstud. Vett tasub kaasa võtta.”',
        'Järeldus: kool teab, „aga toitlustaja ei tea” — „Parem kaks korda kui mitte kordagi.”',
        'Järeldus: õpetaja ütleb „Küsige julgelt”, pakub lahendust, kuid kordab: „See on kooli reegel.”',
      ]),
      hide(station(B.text('017_d_hook', 'Kas said kõigest aru?', 'Mõtle viimasele korrale, kui said kooli, lasteaia või mõne ameti teate. Kas said kõigest aru? Mis oli kõige raskem: sõnad, pikad laused või see, mida pärast tegema pidid?'), 1, 10), CUT_HOOK),
      hide(why(tag(purpose(B.listening('017_d_call', 'Klassijuhataja häälsõnum.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna või arv.', [
        'Õpetaja: Tere! Siin on Pauli klassijuhataja. Helistan õppekäigu pärast, sest kõik vanemad ei ole e-päevikut veel lugenud ja mõni küsimus on mitu korda tulnud.',
        'Õpetaja: Järgmisel neljapäeval sõidab meie klass Tartusse teaduskeskusesse. Buss väljub kooli eest täpselt kell kaheksa, nii et hiljaks jääda ei tohi. Tagasi oleme umbes kell neli, lapsed võivad siis ise koju minna või neile tullakse järele.',
        'Õpetaja: Õppekäik maksab kaksteist eurot. Selle tuleb tasuda esmaspäevaks, arve on e-päevikus.',
        'Õpetaja: Lapsel peab olema kaasas vanema allkirjaga nõusolek, ilma selleta ei saa ta bussi tulla. Nõusoleku leiate samuti e-päevikust, selle võib välja printida või käsitsi kirjutada.',
        'Õpetaja: Lõuna sööme Tartus, aga vett tasub kaasa võtta. Telefoni võib kaasa võtta, aga bussis seda kasutada ei tohi.',
        'Õpetaja: Kui laps jääb haigeks, tuleb sellest hommikul e-päevikus teatada. Haiget last palun õppekäigule ei saata.',
        'Õpetaja: Kui teil on küsimusi, võite mulle e-päevikus kirjutada või homme pärast tunde helistada. Aitäh ja head päeva!',
      ], [
        'Pauli klass sõidab õppekäigule Tartu teaduskeskusesse järgmisel [neljapäeval].',
        'Buss väljub kooli eest täpselt kell [kaheksa|8], nii et hiljaks jääda ei tohi.',
        'Õppekäik maksab iga lapse kohta [kaksteist|12] eurot ja arve on e-päevikus.',
        'Õppekäigu eest tuleb vanematel tasuda hiljemalt [esmaspäevaks].',
        'Bussi pääsemiseks peab lapsel olema kaasas vanema allkirjaga [nõusolek].',
        'Telefoni võib kaasa võtta, aga [bussis] ei tohi lapsed seda kasutada.',
        'Kui laps jääb haigeks, tuleb sellest hommikul teatada [e-päevikus].',
      ]), 'Märkmed näitavad, mida laps peab kaasa võtma ja mida ta ei tohi teha.'), { voice: 'interview', task: 'L04', harno: 'L3' }), OLD_WHY['017_d_call']), CUT_SHORT),
      hide(B.know('017_d_know', ['Eesti koolid suhtlevad vanematega e-päeviku kaudu, näiteks eKoolis või Stuudiumis. Seal näeb lapsevanem hindeid, puudumisi, kodutöid ja kooli teateid ning saab õpetajale kirjutada. Teate saab tavaliselt ka telefoni, aga lugeda tuleb see ikka ise.'], 'e-päevikud eKool ja Stuudium, kasutusjuhendid vanematele', 'Kas teadsid? E-päevik'), CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('017_p_notice', 'Märka: kuidas kirjutab ametlik teade?', [
        'Kõnest: õpilased on kohustatud olema bussi juures · vanematel palutakse tasuda esmaspäevaks · ilma nõusolekut andmata ei saa laps bussi tulla · bussis sõites palume telefoni mitte kasutada',
        'Kordamine (B1): ma: pean, hakkan, lähen + -ma (Lapsed hakkavad laule **õppima**.) · da: võin, tohin, tuleb, tasub + -da (Last tohib koju **viia**. Tasub õpetajaga **rääkida**.)',
        'B2: ametlik kohustus ja luba: on kohustatud + ma (Olete kohustatud **teatama**. Lapsel peavad kaasas **olema** vahetusriided.) · palutakse / palume / on lubatud / on keelatud + da (Palume **teatada**. Haiget last ei ole lubatud **tuua**. Palume kindad koju **võtta**.)',
        '-mata = ilma, et teeks: Avaldust **muutmata** ei anta last kellelegi teisele. (Mitte „ilma nõusolekuta andmata”: kas ilma nõusolekuta või nõusolekut andmata.)',
        '-des = samal ajal, kui: Õues **mängides** peavad lastel olema kindad. Bussis sõites ei tohi telefoni kasutada.',
        'Lihtsas keeles: palutakse tasuda → tuleb maksta · on kohustatud olema → peab olema · on keelatud → ei tohi. Vene keeles „родителей просят оплатить” — eesti keeles: vanematel palutakse tasuda (kellel? + da).',
      ], 'full'), 'Kordamine ühe minutiga (pean minema, tuleb maksta). Siis B2 samm: ametlik teade kasutab vorme, mida igapäevases jutus on vähe. Rõhutatud on ainult vormid, mida õppija lasteaia teates ise kirjutab. Lase õpilasel öelda iga valemi juurde üks lause teatest ja sama lause vanaemale.'), 3, 20),
      hide(why(purpose(B.gaps('017_p_forms', 'Ametlik teade: ma, da, -mata või -des?', 'Kirjuta sulgudes oleva tegusõna sobiv vorm: -ma, -da, -mata või -des. Panka ei ole.', [
        'Vanematel palutakse õppekäigu eest [tasuda] hiljemalt esmaspäevaks. (tasuma)',
        'Iga õpilane on kohustatud bussi juures [olema] veerand tundi enne väljumist. (olema)',
        'Bussis on keelatud [süüa] ja juua. (sööma)',
        'Nõusolekut [andmata] ei saa õpilane õppekäigule tulla. (andma)',
        'Teaduskeskuses ringi [liikudes] peavad kõik lapsed jääma oma õpetaja lähedale. (liikuma)',
        'Haigusest on vaja hommikul e-päevikus [teatada]. (teatama)',
        'Vanemad on kohustatud toiduallergiast kirjalikult [teatama]. (teatama)',
        'Vanaema lubas neljapäeval Pauli bussi juurde [tuua]. (tooma)',
        'Paul läks hommikul kiiresti kooli, isegi hommikust [söömata]. (sööma)',
        'Kui keegi tuleb lapsele järele, on soovitatav sellest õpetajale ette [öelda]. (ütlema)',
      ], '', 'full', 'g_notice'), 'Õige vorm näitab, kas see on kohustus, luba, keeld või viis, kuidas midagi tehakse.'), [
        'palutakse + da: tasuda.',
        'on kohustatud + ma: olema.',
        'on keelatud + da: süüa.',
        '-mata = ilma andmata: andmata.',
        'Samal ajal (ringi liikudes) → -des: liikudes.',
        'on vaja + da: teatada.',
        'on kohustatud + ma: teatama.',
        'lubama + da: tuua.',
        '-mata = ilma söömata.',
        'on soovitatav + da: öelda.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('017_p_notice2', 'Lasteaia teade detsembriks.', 'Sulgudes on tegusõna olevikus. Kirjuta vorm, mida nõuab sõna lünga ees: -ma, -da, -mata või -des. Panka ei ole.', 'Lasteaia teade vanematele', [
        'Detsembris on lasteaed avatud tööpäeviti kella seitsmest hommikul kuni kuueni õhtul. 23.–31. detsembrini on lahti ainult üks lasteaia maja, seepärast palume hiljemalt 10. detsembriks [teatada] (teatab), kas teie laps tuleb.',
        '',
        'Haiget last ei ole lubatud lasteaeda [tuua] (toob). Kui laps jääb haigeks, olete kohustatud sellest hommikul enne kella üheksat õpetajale [teatama] (teatab).',
        '',
        'Lapsel peavad kaasas [olema] (on) soojad vahetusriided. Õues [mängides] (mängib) saavad kindad kiiresti märjaks, seepärast palume need igal õhtul koju [võtta] (võtab).',
        '',
        'Lapsed hakkavad jõulupeoks laule [õppima] (õpib) juba novembris. Jõulupidu on 19. detsembril kell neli ja sinna on oodatud ka kõik vanavanemad.',
        '',
        'Last tohib koju [viia] (viib) ainult see täiskasvanu, kes on lapsevanema avalduses kirjas. Avaldust [muutmata] (muudab) ei saa me last kellelegi teisele anda.',
        '',
        'Kui teil on küsimusi või muresid, tasub lapse õpetajaga kohe hommikul või õhtul [rääkida] (räägib).',
      ]), 'Sellise teate saad ka päriselt; nüüd tead, mida iga vorm sinult nõuab.'), [
        'palume + da: teatada.',
        'ei ole lubatud + da: tuua.',
        'olete kohustatud + ma: teatama.',
        'peavad (pidama) + ma: olema.',
        'Samal ajal (õues mängides) → -des: mängides.',
        'palume + da: võtta.',
        'hakkama + ma: õppima.',
        'tohib + da: viia.',
        '-mata = ilma muutmata: muutmata.',
        'tasub + da: rääkida.',
      ]),
      hide(why(purpose(tag(B.table('017_p_register', 'Ametlik teade või vanaema keel?', 'Vasakul on lause kooli teatest. Paremas veerus ütled sama asja vanaemale lihtsalt. Kirjuta lünka puuduv sõna.', 'Kooli teade, Vanaemale', [
        'Vanematel palutakse tasuda esmaspäevaks. | Esmaspäevaks tuleb [maksta] kaksteist eurot.',
        'Nõusolekut andmata õpilane bussi ei pääse. | Kui nõusolekut ei ole, ei [saa] Paul bussi minna.',
        'Õpilane on kohustatud olema kohal kell 7.45. | Paul [peab] olema bussi juures veerand kaheksa.',
        'Bussis sõites ei ole lubatud telefoni kasutada. | Bussis ei [tohi] telefoniga mängida.',
        'Vanemad on kohustatud allergiast teavitama. | Sa pead õpetajale [ütlema], et Paulil on pähkliallergia.',
        'Toitlustus on korraldatud. | Lõunasöök on juba [makstud], toitu pole vaja kaasa panna.',
        'Lapse võib üle anda ainult kirjas olevale isikule. | Last võib ära [viia] ainult see, kelle nimi on kirjas.',
        'Täiendava info saamiseks pöörduge klassijuhataja poole. | Kui midagi on [segane], küsi õpetajalt.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas ametliku teate lihtsalt edasi ütled, nii et pereliige saab kohe aru.'), [
        'palutakse tasuda → tuleb maksta.',
        'ei pääse → ei saa minna.',
        'on kohustatud olema → peab olema.',
        'ei ole lubatud → ei tohi.',
        'teavitama → ütlema (pead + ma).',
        'toitlustus on korraldatud → lõuna on makstud.',
        'üle anda → ära viia (võib + da).',
        'täiendava info saamiseks → kui midagi on segane.',
      ]), CUT_V6_REGISTER),
      voiceCorner('017_p_voice', 'pikk täishäälik da- ja ma-vormis.', 'Kuula õpetajat ja loe järele. Hoia pikk täishäälik pikk: tuua — tooma, viia — viima, süüa — sööma.', [
        'Haiget last ei ole lubatud lasteaeda tuua.',
        'Vanaema hakkab Pauli kooli juurde tooma.',
        'Last tohib koju viia ainult see, kelle nimi on kirjas.',
        'Bussis ei tohi süüa, aga lõunat sööma läheme Tartus.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — täishääliku pikkus. da-vormis on täishäälik sageli teistsugune ja pikk (tuua, viia, süüa), ma-vormis teine (tooma, viima, sööma). Kui pikkus kaob, ei kuule vanaema, kas „tuleb tuua” või „hakkab tooma”. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas pikk häälik oli pikk. Sama hääldus aitab jaamas 4, kui seletad vanaemale.'),
      purpose(draft('017_p_draft', 'teade pere jututuppa', 'Kirjuta teate algus pere jututuppa, vähemalt 8 lauset: mida kool nõuab, lubab ja keelab. Ütle ametlik vorm lihtsalt.', 'register (ametlik vorm lihtsaks: palutakse tasuda → tuleb maksta; on kohustatud olema → peab olema) ja ma- / da-vorm', [], [8, 20]), 'Teate algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.transformation('017_p_note', 'Vanaema küsib telefonis.', 'Vanaema viib Pauli neljapäeval kooli. Vasta talle õpetaja teate järgi täislausega; kasuta antud sõna.', [
        ['Vanaema: „Kas Paul võib bussi juurde hiljem tulla?” (Õpetaja: hiljaks jääda ei tohi.)', 'ei tohi', 'Ei, ta ei tohi hiljaks jääda.|Ei, hiljaks jääda ei tohi.'],
        ['Vanaema: „Mis paber tal kaasas olema peab?” (Õpetaja: vanema allkirjaga nõusolek.)', 'peab', 'Tal peab olema kaasas vanema allkirjaga nõusolek.|Kaasas peab olema vanema allkirjaga nõusolek.'],
        ['Vanaema: „Kas telefoni tohib kaasa võtta?” (Õpetaja: jah, aga bussis mitte kasutada.)', 'võib', 'Jah, telefoni võib kaasa võtta.|Jah, ta võib telefoni kaasa võtta.'],
        ['Vanaema: „Kui palju ja millal tuleb maksta?” (Õpetaja: 12 eurot esmaspäevaks.)', 'tuleb', 'Esmaspäevaks tuleb maksta kaksteist eurot.|Kaksteist eurot tuleb maksta esmaspäevaks.'],
        ['Vanaema: „Kas talle on vaja süüa kaasa panna?” (Õpetaja: lõuna Tartus, vesi kaasa.)', 'tasub', 'Vett tasub kaasa võtta.|Talle tasub vett kaasa panna.'],
        ['Vanaema: „Kes nõusolekule alla kirjutab?” (Sina: mina, täna õhtul.)', 'pean', 'Mina pean täna õhtul nõusolekule alla kirjutama.|Täna õhtul pean mina nõusolekule alla kirjutama.'],
        ['Vanaema: „Mis siis, kui Paul jääb haigeks?” (Õpetaja: hommikul e-päevikus teatada.)', 'on vaja', 'Siis on vaja hommikul e-päevikus teatada.|Siis on vaja sellest hommikul e-päevikus teatada.'],
      ], 'full', 'g_notice'), 'Vanaema tahab kõike täpselt teada; sinu vastus peab olema lühike ja selge.'), OLD_WHY['017_p_note']), 'v4 task: answers to the grandmother after the short voice message; the register task 017_p_register takes its place'),
    ],
    transfer: [
      hide(station(purpose(B.planning('017_t_plan', 'Vanaema neljapäev: plaan (3 minutit).', 'Vanaema viib neljapäeval Pauli õppekäigule ja toob ta tagasi. Kirjuta kõne põhjal märksõnad. Edukriteeriumid: 1) ütled lihtsalt, mida vanaema peab, võib ja ei tohi teha (vähemalt neli tegevusnime õigesti); 2) küsid vanaemalt, mis tal plaanis on; 3) kontrollid lõpus, kas ta sai aru.', ['Mis kell ja kus (peab olema …):', 'Mida võtta kaasa ja mida mitte (tasub võtta …, ei tohi …):', 'Paber ja nimi e-päevikus (ilma … ei saa …):', 'Mida küsin vanaemalt ja kuidas kontrollin, et ta sai aru:'], 1), 'Plaan aitab sul seletada lühidalt ja midagi unustamata.'), 4, 25, { final: 'explain' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('017_t_talk', 'Seleta vanaemale (8–10 minutit).', 'Seleta vanaemale lihtsalt, mida ta neljapäeval peab, võib ja ei tohi teha. Küsi tema plaane ja kontrolli lõpus, kas ta sai aru.',
        'Olukord: neljapäeval oled tööl; Pauli viib bussi juurde ja toob tagasi vanaema, kes ei loe eesti keelt hästi. Kooli teade on sinu käes.\nSinu eesmärk: vanaema teab kellaaegu, mida kaasa võtta ja mida mitte, ning teie kokkulepe on valmis.\nPiirang: vanaema plaanidest tead vähe; küsi temalt.\nAbikaart: Kas ma võin täpsustada, mis kell sa tuled? · Õpetaja palus kinnitada, kes Pauli ära viib. · Küsi julgelt, kui midagi on segane.\nLisaväljakutse: lõpus palu vanaemal plaan oma sõnadega kokku võtta ja paranda üks viga.',
        'Vanaema kaart on õpetajal: tema plaanid ja üks mure.',
        [], []), 'Tulemus: vanaema teab oma neljapäeva ja Paul jõuab õppekäigule.'), 'mediation',
      ['Kas ma võin täpsustada, mis kell sa tuled?', 'Õpetaja palus kinnitada, kes Pauli ära viib.', 'Küsi julgelt, kui midagi on segane.'],
      'Lõpus palu vanaemal plaan oma sõnadega kokku võtta ja paranda üks viga.', { task: 'S13', fluency: true }),
      'Seletamine vanaemale (v6 §2 d, mediation). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (vanaema; kui õpilasel pole last, siis naaber, kelle lapse ta kooli viib). Ütle ainult seda, mida küsitakse. Varjatud info: sa plaanid tulla kooli juurde täpselt kell kaheksa; sinu nime ei ole e-päevikus; tahad Paulile teele kaasa panna oma kuulsad pähkliküpsised; Paulil oli eile õhtul natuke köha. Takistused ükshaaval: 1) „Kell kaheksa on ju aeg, ma olen täpne!” 2) „Ma panen talle küpsiseid kaasa, ta armastab neid.” 3) „Õpetaja tunneb mind, ta annab Pauli mulle niisama.” Õnnestunud, kui õpilane küsib vähemalt kolm küsimust, kasutab vähemalt neli tegevusnime õigesti (pead olema, ei tohi panna, tuleb kirjutada …), selgitab allergia ohtu ja nime e-päevikus, pakub lahenduse ja kontrollib, kas vanaema sai aru. Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'explain' }),
      exitTalk('017_t_say', 'Ütle 30 sekundiga vanaemale lihtsalt, mida kooli teade nõuab ja mida ei tohi teha. Lõpus ütle oma arvamus.', ['Mida kool nõuab ja mis kuupäevaks?', 'Mida ei tohi teha?', 'Kas kool peaks teateid lihtsamas keeles kirjutama? Miks?'], 'Kas õppija teeb ametlikust vormist lihtsa lause (palutakse tasuda → tuleb maksta), kasutab ma- ja da-vormi õigesti ja põhjendab oma arvamust?', 'S11', false),
      keepPlace(purpose(selfCheck('017_t_self', ['Sain kõnest aru, mida kool nõuab, lubab ja keelab.', 'Kasutasin ametlikke vorme: on kohustatud teatama, palume teatada, õues mängides, avaldust muutmata.', 'Seletasin ametliku teate pereliikmele lihtsalt ja kontrollisin, kas ta sai aru.'], 'Teade selge', 'Ma oskan ametlikku teadet edasi anda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('017_t_plain', 'Kodus: kooli teade lihtsas keeles (umbes 140 sõna).', `Lõpeta tunni mustand: kooli teade pere jututuppa lihtsas keeles, 130–150 sõna. ${HOME_REC} ${HARJUTA}`, 'teade', {
        situation: 'Kool kirjutas e-päevikusse pika ametliku teate õppekäigu kohta. Sinu pere (vanaema, teine lapsevanem, vanem laps) loeb pere jututuba. Kirjuta neile sama info lihtsas keeles.',
        points: ['kuhu ja millal (kellaaeg, kus olla)', 'mida tuleb teha ja mis kuupäevaks (maksmine, nõusolek, nimi e-päevikus)', 'mida ei tohi teha ja miks (telefon bussis, pähklid)', 'kes mida teeb ja kellele helistada, kui midagi on segane'],
        words: [130, 150],
      }), 'Pere loeb sinu teate ja keegi ei unusta neljapäeval midagi.'), 6)), { task: 'W12', main: true, level: 4 }),
      writingRubric('017_t_rubric', 'Hindamisjuhend: kooli teade lihtsas keeles (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere kõik! Kool kirjutas, et Paul on kohustatud olla bussi juures 7.45. Vanematel palutakse tasuda 12 eurot. Ilma nõusolekuta andmata ei saa minna. Bussis telefoni ei tohi. Vanaema toob Pauli. Pähklid ei tohi!” Hinnang: ülesanne 2 (kellaaeg, maksmine ja nõusolek on olemas, kuid tähtaeg ja allergia põhjus puuduvad), ülesehitus 2 (lühikesed laused ilma sidenditeta), sõnavara 2 („palutakse tasuda” jäi ametlikuks — perele: tuleb maksta), grammatika 1 („kohustatud olla” → peab olema; „ilma nõusolekuta andmata” → nõusolekut andmata; „Pähklid ei tohi” → pähkleid ei tohi kaasa panna). Kui õppija lisab tähtaja ja allergia põhjuse, ütleb ametlikud vormid lihtsalt ja parandab tegevusnimed, saab ta 9/12 (75 %).', true),
      hide(tag(homeTask(homeLines(purpose(B.letter('017_t_letter', 'Kodus: kiri klassijuhatajale (umbes 140 sõna).', `Kirjuta klassijuhatajale 130–150 sõna: kinnita nõusolek ja maksmine, teata, et neljapäeval toob ja viib Pauli vanaema (tema nimi ja telefon), kirjuta pähkliallergiast ja palu, et toitlustaja seda teaks, ning küsi üks küsimus. ${VOICE_HOME}`, 'Lugupeetud klassijuhataja!', 'Lugupidamisega\n(sinu nimi), Pauli isa / ema', [130, 150]), 'Õpetaja paneb vanaema nime nimekirja ja toitlustaja teab allergiast.'), 6)), { task: 'W08', main: true, level: 4 }), CUT_V6_PLAIN),
      hide(station(B.text('017_t_note', 'Lasteaia teade', 'Lasteaia teade lapsevanematele:\n\n• Detsembris on lasteaed avatud kella 7.00–18.00. 23.–31. detsembrini töötab ainult üks rühm; kas teie laps tuleb, sellest tuleb lasteaiaõpetajale teatada 10. detsembriks.\n\n• Haiget last (palavik, köha, kõhuvalu) ei tohi lasteaeda tuua.\n\n• Lapsel peavad kaasas olema soojad vahetusriided. Märjad kindad tuleb õhtul koju viia.\n\n• Jõulupidu on 19. detsembril kell 16. Vanemad ja vanavanemad on oodatud.\n\n• Lapse võib koju viia ainult see täiskasvanu, kes on lapsevanema avalduses kirjas.'), 4, 15, { final: 'explain' }), 'the kindergarten notice: now the coherent form text 017_p_notice2 (v5: one input)'),
      hide(why(tag(purpose(B.table('017_t_mom', 'Vanaema küsib lasteaia kohta.', 'Vasta vanaema küsimustele lasteaia teate järgi lühidalt.', 'Vanaema küsimus, Sinu vastus', [
        '„Kas ma võin Eva ära viia, kui mind ei ole avalduses?” | [ei/ei tohi/ei, ainult avalduses olev täiskasvanu]',
        '„Mis kell lasteaed detsembris kinni läheb?” | [kell 18/18/kell kuus]',
        '„Kas Eva võib köhaga lasteaeda minna?” | [ei/ei tohi/ei, haiget last ei tohi tuua]',
        '„Millal on jõulupidu?” | [19. detsembril/19. detsembril kell 16/kell 16]',
        '„Mida peab Eval lasteaias kaasas olema?” | [soojad vahetusriided/vahetusriided]',
        '„Mis kuupäevaks tuleb teatada, kas Eva käib jõulude vahel lasteaias?” | [10. detsembriks/10. detsembriks lasteaiaõpetajale]',
      ], 'g_read'), 'Vanaema küsib just seda, millest teates aru ei saanud; sina vastad teate järgi.'), { task: 'R07' }), OLD_WHY['017_t_mom']), CUT_DRILL),
      hide(extension(teach(tag(purpose(B.rolecards('017_t_more', 'Rollimäng: helista lasteaiaõpetajale', 'Helista lasteaiaõpetajale ja lepi kokku, mida teha.',
        'Olukord: Eva on hommikul palavikus, aga täna on lasteaia jõulupidu.\nSinu eesmärk: teatada, et Eva ei tule, ja saada teada, mida ta peost ilma jääb.\nPiirang: sa ei tea, kas pidu filmitakse.',
        'Lasteaiaõpetaja kaart on õpetajal: tema küsimused ja üks pakkumine.',
        ['Mul on vaja teatada, et …', 'Kas Eva võib …?', 'Mida ma pean tegema, et …?'], ['Kas tal on palavik?', 'Ta peab …', 'Tuleb …']), 'Telefonis pead ise küsima, sest õpetaja ei näe last.'), { task: 'S04', level: 4 }),
      'Kui aega jääb (12 min). Sina oled lasteaiaõpetaja. Küsi: mis Eval on, kaua ta kodus on, kas ta võtab ravimit. Pakkumine: pildid peost saadetakse e-päevikusse; kingituse võib hiljem ära viia. Õnnestunud, kui õpilane teatab puudumisest viisakalt, küsib kaks küsimust ja võtab kokku, mida ta peab tegema („Ma pean …, tuleb …”).'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('017_t_exit', 'Kontrolli end: kolm tegevusnime.', 'Kirjuta sulgudes olev tegusõna õiges vormis.', [
        'Detsembris hakkab vanaema Evat teisipäeviti lasteaiast koju [tooma]. (tooma)',
        'Kui Eval on köha, võib vanaema temaga päeva kodus [olla]. (olema)',
        'Enne jõulupidu tasub Evale väike kingitus valmis [teha]. (tegema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas ma- ja da-tegevusnimi on käes.')), {}), OLD_WHY['017_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.letter('017_t_msg', 'Kodus: sõnum vanaemale.', 'Kirjuta kodus 120–150 sõna: lasteaia teade sinu enda sõnadega, nii et vanaema saab aru. Kasuta vorme pead, ei tohi ja tuleb.', 'Kallis vanaema!', 'Kallistan\n(sinu nimi)', [120, 150]), 'Vanaema loeb sinu sõnumit ja teab, mida ta detsembris teeb.')), { task: 'W12', level: 3 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('017_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mida sa lapsena koolis pidid tegema ja mida ei tohtinud.', [
        'Mida pidid sa koolis alati kaasas kandma või tegema?',
        'Mida ei tohtinud koolis teha ja kas see reegel oli õige?',
      ], [60, 120]), 'Õpetaja kuulab sinu loo ja ütleb, kas tegevusnimed on õiged.')), { task: 'S15' }), CUT_HOME),
      hide(homework('017_t_homework', ['1. Sõnum vanaemale, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-018': {
    title: 'Mille vastu sa huvi tunned?',
    phases: grammar('Kordamine: huvi tundma mille vastu, osalema milles, tegelema millega, uhke mille üle · B2: nimisõna ja harvemate tegusõnade rektsioon — osalemine milles, kokkupuude millega, vastutus mille eest; suhtuma millesse, loobuma millest, pühenduma millele, põhinema millel'),
    format: 'debate',
    topic: 'freetime',
    canDo: 'Ma saan aru umbes 500-sõnalisest tekstist täiskasvanute hobidest ja ühistegevusest, väitlen märksõnakaartidega, kas omavalitsus peaks täiskasvanute huviringe toetama, ja kirjutan umbes 180-sõnalise arvamuse päris näitega.',
    teacherPage: {
      goal: 'Текст о хобби взрослых, управление существительных и редких глаголов, дебаты с карточками ключевых слов; дома мнение 180 слов с настоящим примером.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); текст — абзацы 1–4 и вопросы 1–5; станция 3 — правило и письмо в хор, черновик 5 мин; дебаты без нового факта.',
      hook: '«Väide: täiskasvanul ei ole aega hobide jaoks.» Ученик сразу говорит, согласен ли он, и одну причину, потом минуту — о своём занятии в свободное время или о том, которое он бросил. Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или объявлении урока 017, и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модулей 1–3 (2 мин), карта управления и картинка (3 мин), текст «Miks täiskasvanu läheb koori?» (8 мин), 9 вопросов, из них 3 на вывод (7 мин)',
        '25–48: станция 3 — правило: управление одной строкой, существительные и редкие глаголы (3 мин), письмо руководителю хора с 12 пропусками без банка (6 мин), уголок произношения: ö и ü (3 мин), черновик мнения (10–11 мин, обратная связь — только управление, отметьте три предложения)',
        '48–70: станция 4 — дебаты с карточками (до 4 мин) и новый факт, разбор, общее предложение (абикарта — слабому, Lisaväljakutse — сильному)',
        '70–75: выход: 30 секунд — позиция и один пример; самооценка 0–1–2 + своё предложение; домашнее задание: закончить мнение (170–190 слов) с настоящим кружком и ссылкой, однокурсник отвечает (peer), запись 1 мин, Harjuta → moodul 4',
        'Kui aega jääb (75–90): игра «Arva ära mu hobi» — вопросы только с управлением (Kas sa tegeled sellega õues? Kas see sõltub ilmast?)',
      ],
      sources: 'Текст — учебный KeeleSepp (без статистики; хоры, певческий праздник, талоки, рахвамая — общеизвестные). Для домашнего мнения — настоящий портал волонтёрства https://www.vabatahtlikud.ee или страница кружков своего города.',
      groups: 'Утверждение — каждый одной фразой. Текст — каждый сам, вопросы на вывод в паре. Дебаты: ученик выбирает сторону, вы — другую; в группе 2 × 2.',
      errors: [
        '«Ma tunnen huvi ajaloost» → «Ma tunnen huvi ajaloo vastu» (huvi tundma mille vastu; но huvituma millest).',
        '«Ma suhtun seda tõsiselt» → «Ma suhtun sellesse tõsiselt» (suhtuma millesse).',
        '«Ta loobus hobi» → «Ta loobus hobist» (loobuma millest).',
        '«Minu osalemine kooriga» → «Minu osalemine kooris» (существительное сохраняет управление глагола: osalema milles → osalemine milles).',
      ],
      notes: [
        'Формат — дебаты: ученик сам выбирает сторону, на карточке только 2–3 ключевых слова, аргумент он строит сам. В середине вы даёте новый факт (см. карточку).',
        'Управление глаголов (B1) — повтор одной строкой. Цель B2 — то же управление в существительных и в более редких глаголах официального языка (osalemine, vastutus, kokkupuude; suhtuma, pühenduma, põhinema).',
        'Обратная связь, 2–3 цели: падеж после глагола и существительного; аргумент + пример; ответ на контраргумент. Подсказка вопросом («Millesse? Millest? Millele?»). Слова на повтор (harjumus, keskenduma, eelistama) — в абикарте дебатов.',
        'Обмен с однокурсником (v6): домашнее мнение читает другой ученик группы и отвечает — две звезды, одно пожелание и один контраргумент; в 1:1 — ученик другой группы или вы.',
      ],
    },
    discover: [
      station(half(purpose(revision('018_d_revise', 'b1b2-017', 'Kirjuta ümber kolm lauset, mille õpetaja sinu teates perele märkis. Ütle ühe reaga, mis muutus.'), 'Sinu teade perele saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(station(inLesson(teach(tag(purpose(B.speaking('018_d_talk', 'Väide: täiskasvanul ei ole aega hobide jaoks.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut sellest, millega sa vabal ajal tegeled või millest oled loobunud.', [
        'Väide: „Täiskasvanul ei ole aega hobide jaoks.” Kas oled nõus? Miks?',
        'Millega sa tegeled või tahaksid tegeleda ja miks?',
      ], [60, 90]), 'Sinu enda vaba aeg on tunni esimene näide.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise oma hobist. Ära paranda; lõpus ütle üks rektsioon, mis kõlas õigesti (tegelen millega, huvi mille vastu). Väsinud õpilasele: „Mis teeb sul pärast tööd tuju heaks?”')), 1, 5), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('018_d_vocab', 'Tunni sõnad.', ['huvitegevus — досуговая деятельность', 'proov — репетиция', 'liituma — присоединяться', 'loobuma — отказываться', 'suhtuma — относиться', 'pühenduma — посвящать себя', 'kogemus — опыт', 'talgud — толока', 'argument — аргумент', 'seisukoht — позиция']), { topic: ['huvitegevus', 'talgud'] }), ['harjumus', 'keskenduma', 'eelistama'])), 2, 20),
      purpose(B.diagram('018_d_scheme', 'mind', { title: 'Skeem: mis küsimus käib tegusõna juurde?', instruction: 'Vaata skeemi enne lugemist. Lugedes leia igale harule üks lause tekstist ja ütle, mis küsimusele sõna vastab.', center: 'Hobi ja ühistegevus', nodes: 'millest? (-st)\n- loobuma hobist\nmillesse? (-sse)\n- suhtuma töösse\nmillele? (-le)\n- pühenduma laulmisele\nmillel? (-l)\n- põhinema vabatahtlikel\nmillega? (-ga)\n- arvestama ajakuluga' }, 'full', 'g_read'), 'Skeem näitab, et iga tegusõna tuleb koos oma küsimusega.'),
      why(teach(tag(purpose(B.reading('018_d_text', 'Loe teksti.', 'Loe artiklit umbes 8 minutit. Küsimustes 5–7 otsi autori vihjet ja hoiakut ning tsiteeri lauset, millele toetud.', 'Miks täiskasvanu läheb koori?', [
        'Lapsena oli hobiga lihtne: vanemad viisid trenni, muusikakooli või kunstiringi ja küsimus oli ainult selles, kas laps viitsib minna. Täiskasvanul on teisiti. Pärast tööd on väsimus, kodus ootavad lapsed ja majapidamine ning nädalavahetus kulub sageli poeskäigule. Ometi otsivad paljud täiskasvanud endale uut tegevust — ja leiavad selle sageli just koos teistega.',
        'Eestis on täiskasvanute huvitegevus väga mitmekesine. Rahvamajades ja raamatukogudes tegutsevad koorid, tantsurühmad ja keeleklubid, spordiklubides on algajate trennid ka neljakümneaastastele ning vabatahtlikke otsitakse nii loomade varjupaika kui ka talgutele. Mõnes linnas on täiskasvanute ringid tasuta või odavad, sest neid toetab omavalitsus; teistes tuleb maksta liikmemaksu, mis võib olla sama suur kui spordiklubi kuutasu. Paljud ringid ei nõua varasemat kogemust. Koorijuhid ütlevad, et nooti ei pea oskama: tähtsam on, et inimene käiks proovis regulaarselt ja suhtuks ühisesse töösse tõsiselt.',
        'Miks inimesed sellest kinni hoiavad? Esimene põhjus on lihtne: kui keegi sind ootab, on raskem loobuda. Üksi kodus võimlemisest loobub enamik paari nädala pärast, aga koos teistega on sul kohustus nende ees. Teine põhjus on vaheldus. Inimene, kes istub terve päeva arvuti taga, vajab midagi, kus saab teha midagi kätega või kasutada oma häält. Kolmas põhjus on tunne, et oled osa millestki suuremast. Laulupeol seisavad laval tuhanded lauljad, kes on terve aasta harjutanud, ja see traditsioon põhinebki vabatahtlikel.',
        'Uustulnukale annab ühine tegevus veel midagi. Keelekursusel õpitakse sõnu, aga kooris või talgutel räägitakse eesti keelt päriselt — pausi ajal, teed juues ja koos koju sõites. Mitu keeleõppijat on öelnud, et nende esimene pikk vestlus eesti keeles ei toimunud tunnis, vaid ühe vana mehe kõrval, kes ootas samuti proovi algust. Vigade pärast keegi ei pahanda, sest kõigil on sama eesmärk. Mõni leiab sealt isegi uue töökoha: tuttav kooris teab, et tema firma otsib inimest, ja soovitab just sind.',
        'Kõik ei ole siiski nii ilus. Mõnes seltsis on oma kindel ring ja uus liige võib alguses tunda end võõrana. Mõni ring nõuab rohkem aega, kui alguses tundus: esinemised, laagrid, nädalavahetuse proovid. Seepärast soovitavad kogenud harrastajad enne liitumist küsida, kui suur on ajakulu ja millega liige peab arvestama. Ja kui midagi ei sobi, ei ole häbi loobuda ja proovida midagi muud.',
        'Ühistegevusel on ka laiem mõju. Kui naabrid korraldavad koos talgud, et park korda teha, tunnevad nad pärast teineteist nimepidi ja aitavad hädas kergemini. Rahvamaja koor võib olla ainus koht, kus noor pere, pensionär ja hiljuti Eestisse kolinud inimene istuvad ühe laua taga. Seepärast nimetatakse huvitegevust vahel kogukonna liimiks, mis hoiab inimesi koos ka siis, kui elus läheb raskeks.',
        'Kas hobi peab olema kasulik? Paljud vastavad, et ei pea. Inimene ei laula kooris selleks, et saada paremaks töötajaks, ega istuta talgutel puid selleks, et oma CV-d täiendada. Ometi märkavad paljud, et pärast aastat ühises tegevuses on neil rohkem tuttavaid, parem tuju ja julgem eesti keel. Võib-olla ongi hobi suurim kasu see, et me ei otsi sellest kasu.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Miks on täiskasvanul hobi leidmine raskem kui lapsel?', 'väsimus pärast tööd, lapsed ja majapidamine, nädalavahetus kulub poeskäigule'],
        ['Mida ütlevad koorijuhid uute lauljate kohta?', 'nooti ei pea oskama; tähtis on käia regulaarselt ja suhtuda töösse tõsiselt'],
        ['Nimeta kaks põhjust, miks inimesed koos teistega kauem jätkavad.', 'keegi ootab — kohustus teiste ees; vaheldus; tunne, et oled osa millestki suuremast'],
        ['Mida soovitavad kogenud harrastajad enne liitumist küsida?', 'kui suur on ajakulu ja millega liige peab arvestama'],
        ['Mida tahab autor öelda looga vanast mehest, kes ootas proovi algust?', 'päris keelekasutus juhtub väljaspool tundi; ühine tegevus annab vestluse'],
        ['Miks alustab autor 5. lõiku sõnadega „Kõik ei ole siiski nii ilus”? Mis on selle lõigu eesmärk?', 'näidata ka raskusi, et pilt oleks aus ja lugeja teaks, mida küsida'],
        ['Kuidas suhtub autor mõttesse, et hobi peab olema kasulik? Millest sa seda järeldad?', 'ta ei arva nii; kasu tuleb ise, kui seda ei otsita (viimane lause)'],
        ['Milline tekstis nimetatud tegevus sobiks sulle? Mida sa enne liitumist küsiksid?'],
        ['Kas sinu kodumaal käivad täiskasvanud sama palju koorides ja seltsides? Miks sa nii arvad?'],
      ]), 'Pärast lugemist oskad põhjendada, miks ühistegevus on täiskasvanule tähtis, ja tead, mida enne liitumist küsida.'), { task: 'R09', voice: 'article', harno: 'R2b' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi järgi: millega inimene kolmes kohas tegeleb ja mida ta sellest saab? Pärast: õpilane leiab tekstist viis rektsiooni (suhtuks töösse, loobub võimlemisest, põhineb vabatahtlikel, kohustus teiste ees, arvestama millega) ja paneb need skeemile. Küsimused 5–7 on järeldusküsimused. Tekst on kohandatud õppetekst; täpseid arve pole.'), [
        '1. lõik: „Pärast tööd on väsimus, kodus ootavad lapsed ja majapidamine ning nädalavahetus kulub sageli poeskäigule.”',
        '2. lõik: „nooti ei pea oskama: tähtsam on, et inimene käiks proovis regulaarselt ja suhtuks ühisesse töösse tõsiselt”.',
        '3. lõik: „kui keegi sind ootab, on raskem loobuda”; vaheldus; „osa millestki suuremast”.',
        '5. lõik: „küsida, kui suur on ajakulu ja millega liige peab arvestama”.',
        'Järeldus 4. lõigust: esimene pikk vestlus „ei toimunud tunnis, vaid ühe vana mehe kõrval”.',
        'Järeldus 5. lõigust: autor näitab ka raskusi (võõras ring, ajakulu) ja annab nõu.',
        'Järeldus 7. lõigust: „Võib-olla ongi hobi suurim kasu see, et me ei otsi sellest kasu.”',
        'Sinu oma valik: tekstist (koor, tantsuring, talgud, varjupaik) ja küsimus ajakulu kohta.',
        'Sinu oma arvamus: õpetaja vaatab, kas põhjendad näitega.',
      ]),
      hide(station(B.text('018_d_hook', 'Arva ära!', 'Õpetaja mõtles ühe hobi välja. Sul on kümme küsimust, millele ta vastab ainult „jah” või „ei”. Näiteks: Kas sa tegeled sellega õues? Kas see sõltub ilmast? Kas selleks on vaja teisi inimesi? Siis mõtled sina ühe hobi välja.'), 1, 10), CUT_HOOK),
      hide(teach(tag(purpose(B.table('018_d_game', 'Mäng: arva hobi ära.', 'Kirjuta oma küsimused ja õpetaja vastused. Siis vahetate rollid ja lõpuks räägid oma päris hobist.', 'Minu küsimus, Jah / ei', [
        'Kas sa tegeled sellega õues? | ',
        'Kas see sõltub ilmast? | ',
        'Kas selleks on vaja teisi inimesi? | ',
        'Kas sa osaled selles hobis võistlustel? | ',
        'Minu küsimus: … | ',
        'Minu küsimus: … | ',
      ]), 'Mäng näitab, kui palju sa juba ütled õige käändega.'), { task: 'S01', fluency: true }),
      'Mõtle välja hobi (näiteks koorilaul, kalapüük, kudumine). Vasta ainult „jah” või „ei”. Punkt läheb küsijale iga õige rektsiooni eest (Kas sa tegeled sellega …? Kas see sõltub ilmast?). Pärast kahte vooru räägi 2–3 minutit oma päris hobist ja küsi õpilase oma kohta: „Millega sa vabal ajal kõige meelsamini tegeled? Mis sind selle juures huvitab?”'), CUT_HOOK),
      hide(why(tag(purpose(B.examListen('018_d_radio', 'Raadio: kuidas leida hobi ja seltskonda?', 'Kuula kaks korda: õige või vale?', 'truefalse', [
        'Saatejuht: Tere! Paljud ütlevad, et pärast tööd pole jõudu millegagi tegeleda. Stuudios on vabatahtlike koordinaator Margit Lepp. Margit, kust alustada?',
        'Margit: Kõigepealt mõelge, mille vastu te päriselt huvi tunnete. Kui hobi sõltub ainult tahtejõust, jääb see kiiresti soiku. Parem on alustada millestki, mida teete koos teistega.',
        'Saatejuht: Miks just koos teistega?',
        'Margit: Sest siis ootab keegi teid. Kui osalete kooris või matkaringis, ei jää te õhtul diivanile. Uued tuttavad aitavad ka keelt harjutada.',
        'Saatejuht: Aga kui aega on väga vähe?',
        'Margit: Siis sobib ühekordne vabatahtlik töö. Näiteks saab kaks tundi aidata toidu kogumisel või raamatukogus lastele ette lugeda. Keegi ei nõua, et tuleksite iga nädal.',
        'Saatejuht: Kas vabatahtlikuks võib tulla ka inimene, kes räägib eesti keelt veel vigadega?',
        'Margit: Muidugi! Paljud meie vabatahtlikud alles õpivad keelt. Nad on uhked iga eestikeelse vestluse üle. Tähtis on tahtmine, mitte täiuslik grammatika.',
        'Saatejuht: Ja kui hobi enam ei meeldi?',
        'Margit: Siis proovige midagi muud. Hobi ei pea kestma terve elu. Andke aga igale asjale vähemalt kuu aega, sest alguses on kõik võõras.',
        'Saatejuht: Aitäh, Margit!',
      ], [
        ['Koordinaatori sõnul jääb hobi kiiresti soiku, kui see sõltub ainult tahtejõust.', true],
        ['Koordinaator soovitab alustada hobist, mida saab teha täiesti üksi kodus.', false],
        ['Koos teistega on lihtsam jätkata, sest keegi ootab sind ja sa ei jää diivanile.', true],
        ['Ühekordne vabatahtlik töö tähendab, et pead tulema kohale iga nädal.', false],
        ['Vabatahtlikuks võib tulla ka inimene, kes räägib eesti keelt veel vigadega.', true],
        ['Koordinaatori arvates peab hobi kestma terve elu, muidu pole sellel mõtet.', false],
      ], 'g_read'), 'Asjatundja nõu aitab valida hobi, mida jaksad ka väsinuna jätkata.'), { voice: 'interview', task: 'L05' }), OLD_WHY['018_d_radio']), CUT_SHORT),
      hide(B.know('018_d_know', ['Eesti esimene üldlaulupidu peeti 1869. aastal Tartus. Üldlaulupidu peetakse tavaliselt iga viie aasta järel ja selleks harjutavad koorid ja tantsurühmad üle kogu Eesti terve aasta. Paljud neist ootavad uusi liikmeid ka täiskasvanute seast.'], 'Eesti Laulu- ja Tantsupeo SA, laulupidude ajalugu', 'Kas teadsid? Laulupidu'), CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('018_p_notice', 'Märka: tegusõna ja nimisõna tahavad oma käänet.', [
        'Tekstist: suhtuks ühisesse töösse tõsiselt · enamik loobub võimlemisest · kohustus teiste ees · traditsioon põhineb vabatahtlikel · millega liige peab arvestama',
        'Kordamine (B1): huvi tundma mille vastu (huvi **koori** vastu) · osalema millel / milles (**konkursil**) · tegelema millega (**jooksmisega**) · harjunud millega (**pikkade proovidega**)',
        'B2: harvemad tegusõnad: suhtuma millesse (**ühisesse töösse**) · puudust tundma millest (**laulmisest**) · keskenduma millele (**õppimisele**) · sõltuma millest (**graafikust**)',
        'Nimisõna hoiab tegusõna rektsiooni: osalema → osalemine **proovides** · kokku puutuma → kokkupuude **rahvatantsuga** · tänulik mille eest (**vastuse** eest)',
        'Kontrolli küsimusega: Millesse? Millest? Millele? Millega? Mille eest?',
        'Vene keeles „интерес к хору”, „отказаться от хобби” — eesti keeles teine kääne: huvi koori vastu, loobuma hobist.',
      ], 'full'), 'Kordamine ühe minutiga (tegelen millega, osalen milles). Siis B2 samm: samad küsimused harvemate tegusõnade ja nimisõnade juures. Rõhutatud on ainult vormid, mida õppija kirjas koorijuhile ise kirjutab. L1 rida: vene eessõna ei vasta eesti käändele. Mäng: ütle tegusõna, õpilane ütleb küsimuse ja ühe lause oma elust.'), 3, 23),
      hide(why(purpose(B.gaps('018_p_forms', 'Hobi ja seltskond: mis käänet on vaja?', 'Kirjuta sulgudes olev sõna õiges käändevormis. Mõtle, mis küsimus käib tegusõna või nimisõna juurde. Panka ei ole.', [
        'Ma tunnen juba lapsepõlvest saadik suurt huvi [koorilaulu] vastu. (koorilaul)',
        'Uutelt liikmetelt oodatakse regulaarset osalemist [proovides]. (proovid)',
        'Ära loobu uuest [hobist] juba esimese raske ja väsitava nädala järel. (hobi)',
        'Meie koorijuht suhtub proovist [hilinemisse] väga rangelt ja ütleb sellest kohe. (hilinemine)',
        'Talgute korraldaja vastutab kõigi osalejate [ohutuse] eest. (ohutus)',
        'Kas kõik seltsi liikmed on proovide uue [ajakavaga] juba nõus? (ajakava)',
        'Mul ei ole varem [tantsimisega] mingit kokkupuudet olnud. (tantsimine)',
        'Pärast pensionile jäämist pühendus ta täielikult [vabatahtlikule tööle]. (vabatahtlik töö)',
        'Laulupeo traditsioon põhineb tuhandetel [vabatahtlikel]. (vabatahtlikud)',
        'Tantsuringiga liitudes tuleb arvestada ka nädalavahetuse [proovidega]. (proovid)',
      ], '', 'full', 'g_notice'), 'Õige kääne teeb sinu jutu hobist ja seltsist ametlikult korrektseks.'), [
        'huvi tundma mille vastu → omastav: koorilaulu.',
        'osalemine (osalema) milles → seesütlev: proovides.',
        'loobuma millest → seestütlev: hobist.',
        'suhtuma millesse → sisseütlev: hilinemisse.',
        'vastutama mille eest → omastav + eest: ohutuse.',
        'nõus olema millega → kaasaütlev: ajakavaga.',
        'kokkupuude millega → kaasaütlev: tantsimisega.',
        'pühenduma millele → alaleütlev: vabatahtlikule tööle.',
        'põhinema millel → alalütlev: vabatahtlikel.',
        'arvestama millega → kaasaütlev: proovidega.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('018_p_letter', 'Kiri koorijuhile.', 'Loe kirja ja kirjuta sulgudes olev sõna õiges käändevormis. Mõtle, mis küsimus käib tegusõna või nimisõna juurde. Panka ei ole.', 'Soovin liituda teie kooriga', [
        'Lugupeetud koorijuht! Nägin raamatukogu teadet ja tunnen suurt huvi teie [koori] (koor) vastu.',
        '',
        'Laulsin kümme aastat tagasi kodulinna segakooris ja osalesin mitmel [konkursil] (konkurss). Koolis oli mul kokkupuude ka [rahvatantsuga] (rahvatants). Viimastel aastatel olen tegelenud rohkem [jooksmisega] (jooksmine), kuid [laulmisest] (laulmine) olen kogu aeg puudust tundnud.',
        '',
        'Nooti ma ei oska, aga olen harjunud [pikkade proovidega] (pikad proovid). Minu regulaarne osalemine [proovides] (proovid) on mulle tähtis. Minu tööaeg sõltub siiski [graafikust] (graafik), seepärast küsin, kas proovist võib vahel puududa.',
        '',
        'Olen valmis keskenduma [õppimisele] (õppimine) ja suhtun [ühisesse töösse] (ühine töö) tõsiselt. Kodus on pere minu [laulmisega] (laulmine) juba ammu harjunud.',
        '',
        'Oleksin väga tänulik teie [vastuse] (vastus) eest.',
      ]), 'Samasuguse kirja võid kohe saata päris koorile või klubile.'), [
        'huvi tundma mille vastu → omastav: koori.',
        'osalema millel (konkurss) → alalütlev: konkursil.',
        'kokkupuude (kokku puutuma) millega → kaasaütlev: rahvatantsuga.',
        'tegelema millega → kaasaütlev: jooksmisega.',
        'puudust tundma millest → seestütlev: laulmisest.',
        'harjunud millega → kaasaütlev mitmus: pikkade proovidega.',
        'osalemine (osalema) milles → seesütlev mitmus: proovides.',
        'sõltuma millest → seestütlev: graafikust.',
        'keskenduma millele → alaleütlev: õppimisele.',
        'suhtuma millesse → sisseütlev: ühisesse töösse.',
        'harjunud millega → kaasaütlev: laulmisega.',
        'tänulik mille eest → omastav: vastuse.',
      ]),
      hide(why(purpose(tag(B.table('018_p_register', 'Vestlus või avaldus?', 'Vasakul on lause naabrite vestlusest. Paremas veerus on sama mõte avalduses seltsile. Kirjuta lünka puuduv sõna.', 'Vestluses, Avalduses', [
        'Mind huvitab laulmine. | Tunnen suurt [huvi] laulmise vastu.',
        'Tahan tulla laulma. | Soovin teie kooriga [liituda].',
        'Olen varem ka kooris laulnud. | Mul on koorilaulu [kogemus].',
        'Ma ei saa iga kord tulla. | Ma ei saa kahjuks igas proovis [osaleda].',
        'See oleneb mu tööst. | See [sõltub] minu tööajast.',
        'Aitäh, et kutsusite! | Olen kutse eest väga [tänulik].',
        'Kas peab maksma ka? | Kas liikmetel tuleb tasuda [liikmemaksu]?',
        'Kirjuta, kui tohin tulla. | Ootan teie [vastust].',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama asi kõlab naabritele ja seltsi juhile.'), [
        'huvitab → huvi tundma (mille vastu).',
        'tahan tulla → soovin liituda (millega).',
        'olen laulnud → kogemus (nimisõna).',
        'ei saa tulla → osaleda (milles).',
        'oleneb → sõltub (millest).',
        'aitäh → tänulik (mille eest).',
        'maksma → tasuma liikmemaksu (osastav).',
        'kirjuta → ootan vastust (osastav).',
      ]), CUT_V6_REGISTER),
      voiceCorner('018_p_voice', 'ö ja ü.', 'Kuula õpetajat ja loe järele. Hoia ö ja ü selgelt: töösse, ühisesse, pühenduma.', [
        'Ma suhtun ühisesse töösse tõsiselt.',
        'Pärast pensionile jäämist pühendus ta vabatahtlikule tööle.',
        'Õhtul on pärast tööd raske õppimisele keskenduda.',
        'Ühine laulmine tõi mulle palju uusi tuttavaid.',
      ], 'õ/ä/ö/ü', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — ö ja ü. Vene keele harjumusega kõlab ö nagu ё ja ü nagu ю; „töösse” ja „ühisesse” muutuvad siis raskesti äratuntavaks ja rektsiooni lõpp kaob. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas ö ja ü olid selged. Sama hääldus aitab jaamas 4 väitluses.'),
      purpose(draft('018_p_draft', 'arvamus', 'Kirjuta arvamuse algus, vähemalt 8 lauset: seisukoht ja esimene argument näitega. Jälgi rektsiooni.', 'grammatika (rektsioon: osalemine milles, suhtuma millesse, loobuma millest, keskenduma millele)', [], [8, 20]), 'Arvamuse algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(teach(tag(purpose(B.errorfix('018_p_fix', 'Oleg kirjutab koorijuhile.', 'Enne saatmist palub naaber Oleg sinult abi. Igas reas on üks viga: kirjuta rida õigesti.', [
        ['Olen juba ammu huvitatud koorilaul.', 'Olen juba ammu huvitatud koorilaulust.|Ma olen juba ammu huvitatud koorilaulust.'],
        ['Koolis osalesin igal aastal laulupidu.', 'Koolis osalesin igal aastal laulupeol.|Koolis osalesin ma igal aastal laulupeol.'],
        ['Praegu tegelen rohkem jalgratas.', 'Praegu tegelen rohkem jalgrattaga.|Praegu tegelen ma rohkem jalgrattaga.'],
        ['Olen harjunud varajane ärkamine, seega sobib mulle ka hommikune proov.', 'Olen harjunud varajase ärkamisega, seega sobib mulle ka hommikune proov.'],
        ['Olen väga uhke oma tütar, kes laulab lastekooris.', 'Olen väga uhke oma tütre üle, kes laulab lastekooris.'],
        ['Kas proovide aeg sõltub kontserdid?', 'Kas proovide aeg sõltub kontsertidest?'],
        ['Olen tänulik teie kutse eest ja ootan teie vastus.', 'Olen tänulik teie kutse eest ja ootan teie vastust.'],
      ], 'full', 'g_notice'), 'Oleg saadab kirja juba täna; ilma vigadeta võetakse ta kohe koori.'), { task: 'G08' }),
      'Mäng: kumb leiab vea kiiremini ja ütleb õige küsimuse („Millest? Milles? Mille üle? Millega?”). Iga õige parandus on punkt; omadussõna rida (huvitatud, harjunud, uhke, tänulik) on kaks punkti.'), OLD_WHY['018_p_fix']), 'v4 error-fix drill (7 single lines): the coherent letter 018_p_letter takes its place; the drill goes to Harjuta'),
    ],
    transfer: [
      hide(station(purpose(B.planning('018_t_plan', 'Väitluse plaan (4 minutit).', 'Kas linn peaks täiskasvanute huviringe toetama nagu laste omi? Vali pool, kirjuta märksõnad. Edukriteeriumid: 1) seisukoht esimeses lauses; 2) argumendil on näide; 3) neli rektsiooni õigesti.', ['Minu seisukoht:', 'Kaks argumenti ja nende näited:', 'Vastaspoole tugevaim argument ja minu vastus:', 'Ühine ettepanek (üks lause):'], 1), 'Hea plaan teeb sinu väitluse selgeks ja veenvaks.'), 4, 25, { final: 'decide' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('018_t_debate', 'Väitlus märksõnakaartidega (kuni 4 minutit).', 'Kas linn peaks täiskasvanute huviringe toetama nagu laste omi? Vali pool, õpetaja võtab teise. Lõpus sõnastage ühine ettepanek.',
        'Kaart A (jah, toetada): märksõnad, ehita neist ise argument ja too näide. 1) üksindus — kogukond; 2) keel — uustulnuk; 3) tervis — vähem kulusid.',
        'Kaart B (ei, lapsed ennekõike): märksõnad, ehita neist ise argument ja too näide. 1) eelarve — lapsed; 2) täiskasvanu — ise vastutab; 3) maksumaksja — kõik ei osale.',
        ['Kui hobi muutub harjumuseks, …', 'Võrreldes lastega eelistavad täiskasvanud …'], ['Õhtul on raske keskenduda, aga …', 'Kas võiksime kokku leppida, et …?']), 'Tulemus: ühine ettepanek, mille saad kohe oma arvamusse kirjutada.'), 'debate',
      ['Kui hobi muutub harjumuseks, …', 'Võrreldes lastega eelistavad täiskasvanud …', 'Õhtul on raske keskenduda, aga …'],
      'Kasuta vähemalt kahte nimisõna rektsiooni (osalemine milles, vastutus mille eest).', { task: 'S17', harno: 'S2', fluency: true }),
      'Väitlus (v6 §2 d, debate). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaitseb poolt, mida õpilane ei valinud. Kumbki ütleb 30 sekundiga oma seisukoha, siis vaielge. Väitluse keskel too uus asjaolu, mida kaardil ei ole: „Linn tegi küsitluse: pooled üksi elavad pensionärid ei käi kuskil, sest ringid on kallid.” Õpilane reageerib ja pakub kompromissi (näiteks: toetus ainult pensionäridele ja uustulnukatele või tasuta ruumid, mitte raha). Õnnestunud, kui: seisukoht esimeses lauses, kaks argumenti näitega, vastus vastuargumendile, vähemalt neli rektsiooni õigesti, ühine ettepanek ühe lausega. Aeg 4 minutit; siis 1 minut tagasisidet: üks tugevus, üks parandus.'), 4, 22, { final: 'decide' }),
      exitTalk('018_t_say', 'Ütle 30 sekundiga: kas linn peaks täiskasvanute huviringe toetama? Too üks näide.', ['Mis on sinu seisukoht?', 'Mis on sinu parim argument?', 'Üks näide: ring või vabatahtlik töö.'], 'Kas seisukoht on esimeses lauses, kas on näide ja kas rektsioon on õige (osalemine kooris, huvi mille vastu)?', 'S16', false),
      keepPlace(purpose(selfCheck('018_t_self', ['Järeldasin tekstist autori hoiaku hobi kasu kohta.', 'Kasutasin rektsiooni: osalemine proovides, suhtun ühisesse töösse, puudust tundma laulmisest.', 'Väitlesin ja jõudsime ühise ettepanekuni ka pärast uut asjaolu.'], 'Väitlus peetud', 'Ma oskan oma huvidest veenvalt rääkida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('018_t_opinion', 'Kodus: arvamus (umbes 180 sõna) päris näitega.', `Lõpeta tunni mustand: arvamus lugejarubriiki, 170–190 sõna, üks päris ring lingiga (https://www.vabatahtlikud.ee). Kursusekaaslane vastab. ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Arvamus kohaliku ajalehe lugejarubriiki: kas linn või vald peaks täiskasvanute huviringe toetama samamoodi nagu laste omi?',
        points: ['seisukoht esimeses lõigus', 'kaks argumenti, üks neist päris näitega (ring või vabatahtlik töö + link)', 'vastuargument ja sinu vastus', 'ettepanek, mida linn või vald võiks teha'],
        words: [170, 190],
      }), 'Lugejad saavad sinu tekstist idee ja päris koha, kuhu minna.')), 3)), { task: 'W14', main: true }),
      writingRubric('018_t_rubric', 'Hindamisjuhend: arvamus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu arvates linn peab maksma ka täiskasvanute ringide eest. Esiteks, paljud inimesed on üksi. Teiseks, ringis saab keelt rääkida. Näiteks koor. Mõned ütlevad, et lapsed on tähtsamad. See on tõsi. Aga täiskasvanud maksavad ka makse. Ma osalen kooriga ja olen rahul.” Hinnang: ülesanne 2 (seisukoht ja argumendid on olemas, kuid päris näide ja link puuduvad, ettepanekut ei ole), ülesehitus 2 (esiteks / teiseks, kuid lõike pole), sõnavara 2 („maksma” → toetama; „inimesed” kordub), grammatika 1 („Minu arvates linn peab” → Minu arvates peab linn; „osalen kooriga” → osalen kooris). Kui õppija lisab päris näite koos lingiga, ettepaneku ja parandab sõnajärje ning rektsiooni, saab ta 9/12 (75 %).', true),
      hide(station(B.text('018_t_chat', 'Naabrite vestlus: kes otsib seltsi?', '**Rita:** Tere, naabrid! Meie koor otsib uusi lauljaid, eriti mehi. Harjutame neljapäeviti raamatukogus. Kas keegi tunneb huvi koorilaulu vastu?\n\n**Oleg:** Laulsin koolis kooris, aga nooti ei oska. Kas see on probleem?\n\n**Rita:** Üldse mitte. Peaasi, et osaled proovides regulaarselt.\n\n**Kaia:** Kas keegi tegeleb kudumisega? Tahaksin õppida sokke kuduma, aga üksi ei viitsi.\n\n**Aivar:** Laupäeval kogume poodides toiduabi peredele, kellel on raske. Kaks tundi, kogemust pole vaja. Aitan seal juba kolm aastat ja olen selle üle uhke.\n\n**Liina:** Olen ekraanidest väsinud. Kas keegi käib metsas matkamas? Sõltub ilmast, aga pühapäeviti oleks tore.\n\n**Oleg:** Liina, mina tulen! Olen rahul iga jalutuskäiguga.'), 4, 15, { final: 'present' }), CUT_INPUT),
      hide(why(tag(purpose(B.table('018_t_match', 'Pere küsib.', 'Vasta vestluse põhjal 1–3 sõnaga.', 'Küsimus, Vastus', [
        'Sinu ema: „Mis päeval koor harjutab?” | [neljapäeviti/neljapäeval]',
        'Sinu vend: „Kas koori minekuks peab oskama noote lugeda?” | [ei/ei pea]',
        'Sinu sõbranna: „Mida tahab Kaia õppida?” | [sokke kuduma/kuduma/kudumist]',
        'Sinu poeg: „Kas toiduabi kogumiseks on vaja kogemust?” | [ei/ei ole/ei ole vaja]',
        'Sinu naaber: „Kui kaua Aivar on seal juba aidanud?” | [kolm aastat/3 aastat]',
        'Sinu kolleeg: „Millal tahaks Liina metsa matkama minna?” | [pühapäeviti/pühapäeval]',
      ], 'g_read'), 'Sinu pere küsib, kas mõni pakkumine sobib ka neile; sina vastad faktiga.'), { task: 'R11' }), OLD_WHY['018_t_match']), CUT_DRILL),
      hide(inLesson(teach(tag(purpose(B.speaking('018_t_intro', 'Tutvusta end korraldajale.', 'Vali vestlusest üks pakkumine ja räägi selle korraldajale 2–3 minutit: kes sa oled, millega tegeled, mille vastu tunned huvi ja milles tahaksid osaleda. Siis vasta tema kahele küsimusele.', [
        'Kes sa oled ja millega sa vabal ajal tegeled?',
        'Mille vastu sa tunned huvi ja miks just see pakkumine?',
        'Milles sa oled varem osalenud ja mille üle oled uhke?',
        'Millega oled harjunud ja millega oled oma vabas ajas rahul?',
      ], [180, 240], ['Ma tegelen …', 'Olen huvitatud …-st', 'Olen harjunud …-ga', 'Olen uhke … üle']), 'Tulemus: korraldaja teab, kes sa oled, ja kutsub sind esimesele kohtumisele.'), { task: 'S16', main: true, level: 4, harno: 'S1' }),
      'Õpetaja on korraldaja (Rita, Aivar või Liina). Kuula segamata, siis küsi kaks küsimust: 1) „Millega sa saaksid meid aidata peale selle?” 2) „Kas sa saad tulla ka siis, kui …?” (aeg, mis õpilasele ei sobi). Mäng: iga õige rektsioon on punkt; loe punktid kokku ja ütle lõpus. Õnnestunud, kui tutvustuses on vähemalt neli rektsiooni, neist vähemalt kaks omadussõnaga (uhke, rahul, huvitatud, harjunud), ja õpilane vastab mõlemale küsimusele.')), 'a 3–4-min talk with phrases (B2: 1 min after 2 min or a debate ≤ 4 min): the debate 018_t_debate is the product'),
      hide(extension(teach(tag(purpose(B.speaking('018_t_more', 'Mini-väitlus: kas laps peab huviringis käima?', 'Vali pool: laps peab käima huviringis või laps otsustab ise. Too kaks põhjust ja üks näide.', [
        'Millest sõltub, kas laps tahab trennis käia?',
        'Kas vanemad peaksid lapse eest otsustama? Miks?',
        'Millega sina lapsena tegelesid ja mille üle oled täna rõõmus?',
      ], [120, 180], ['Minu arvates sõltub see …', 'Laps peaks ise osalema …', 'Ma olen tänulik … eest']), 'Mini-väitlus näitab, kas rektsioon püsib ka siis, kui mõtled sisule.'), { task: 'S17', fluency: true }),
      'Kui aega jääb (10 min). Võta vastupidine pool. Üks vastuargument: „Kui laps ise valib, istub ta ainult ekraani ees.” Lõpus ütleb kumbki, mis teise argumendis oli kõige tugevam. Õpilasele, kellel lapsi ei ole: „Kas täiskasvanu peab hobi juurde jääma, kui see enam ei meeldi?”'), 10), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('018_t_exit', 'Kontrolli end: kolm rektsiooni.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Isa tunneb juba noorusest saadik [kalapüügi] vastu suurt huvi. (kalapüük)',
        'Treener on meie uue [võistkonnaga] väga rahul ja kiidab meid. (võistkond)',
        'Kas sa tegeled [spordiga] ka talvel, kui väljas on pime ja külm? (sport)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas rektsioon on käes.')), {}), OLD_WHY['018_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.letter('018_t_mail', 'Kodus: kiri korraldajale.', 'Kirjuta kodus 120–150 sõna: kes sa oled, millest oled huvitatud, milles oled varem osalenud, millega oled harjunud ja üks küsimus.', 'Tere!', 'Parimate soovidega\n(sinu nimi)', [120, 150]), 'Korraldaja vastab ja kutsub sind esimesele kohtumisele.')), { task: 'W08', level: 3 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('018_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mille vastu sa tunned huvi ja millega tahaksid järgmisel aastal tegeleda.', [
        'Mille vastu sa tunned huvi?',
        'Millega tahaksid järgmisel aastal tegeleda ja miks?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi ja ütleb, kas rektsioonid on õiged.')), { task: 'S15' }), CUT_HOME),
      hide(homework('018_t_homework', ['1. Kiri korraldajale, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-019': {
    title: 'Rong jäi ära — mida teha esimese tunni jooksul?',
    phases: grammar('Kordamine: sihitis, ma-/da-tegevusnimi ja rektsioon (Pean vedajale kaebuse esitama.) · B2: kõik koos ametlikus kaebuses — Pöördun teie poole seoses …-ga; Palun hüvitada kulud; Nõuan pileti hinna tagastamist; Lisan kirjale tšeki; Reisijaid ei teavitatud …'),
    format: 'project',
    topic: 'town',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest reisija õigustest, kui rong või buss jääb ära, seletan oma plaani B pereliikmele ka siis, kui ta ei taha seda kuulda, ja kirjutan talle umbes 140-sõnalise juhendi päris lingiga.',
    teacherPage: {
      goal: 'Радио о правах пассажира (2 голоса, 3,5 мин), всё вместе в официальной жалобе, план Б для бабушки со скрытой информацией; дома инструкция 140 слов со ссылкой.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и утверждения 1–6; станция 3 — правило и жалоба с пропусками, черновик 5 мин; объяснение без третьего препятствия.',
      hook: '«Väide: kui rong jääb ära, on mõttetu kaevata — keegi ei maksa nagunii.» Ученик сразу говорит, согласен ли он, и одну причину, потом минуту — о поездке, которая пошла не так. Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или мнении урока 018, и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модулей 2–4 (2 мин), схема «первый час» и картинка (3 мин), радио дважды (8 мин), 10 утверждений, из них 3 на вывод (7 мин)',
        '25–45: станция 3 — правило: три темы модуля одной строкой, фразы жалобы (3 мин), жалоба перевозчику с 11 пропусками без банка (5 мин), уголок произношения: говорить вместе с консультантом (3 мин), черновик инструкции бабушке (9–10 мин, обратная связь — только три формы в одном предложении, отметьте три предложения)',
        '45–68: станция 4 — мини-проект «Minu plaan B»: объяснение бабушке со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор',
        '68–75: выход: 30 секунд — три первых шага плана Б; самооценка 0–1–2 + своё предложение; домашнее задание: закончить инструкцию бабушке (130–150 слов) с настоящей ссылкой — запись в «Minu eesti keele võrgustik», запись 1 мин, Harjuta → moodul 4',
        'Kui aega jääb (75–90): игра «Üks probleem, kaks sammu» — вы называете проблему, у ученика 30 секунд на два шага',
      ],
      sources: 'Радиопередача — учебный текст KeeleSepp, консультант вымышлен. Общие правила ЕС о правах пассажиров поезда (опоздание больше часа: возврат или другой маршрут, частичная компенсация, еда и при необходимости ночлег; жалоба перевозчику, затем надзор — в Эстонии Tarbijakaitse ja Tehnilise Järelevalve Amet) без точных сумм; для автобусов правила свои. Для домашнего задания — настоящие страницы https://www.ttja.ee и перевозчика (например https://elron.ee).',
      groups: 'Утверждение — каждый одной фразой. Радио — каждый сам, проверка в паре. План Б — каждый свой; объясняют в паре, второй играет бабушку с вашей карточкой. В 1:1 бабушка — вы.',
      errors: [
        '«Palun hüvitada kulusid» → «Palun hüvitada kulud» (palun + da: результат — номинатив).',
        '«Nõuan pileti hinna tagastamise» → «Nõuan pileti hinna tagastamist» (nõudma — партитив).',
        '«Pöördun teie poole seoses hilinemist» → «… seoses hilinemisega» (seoses millega).',
        '«Teavitasin tööandjale» → «Teavitasin tööandjat» (teavitama keda millest; но teatama kellele).',
      ],
      notes: [
        'Формат — мини-проект: продукт — карточка «Minu plaan B» и инструкция для близкого. Пенсионеру — план для себя; маме — поездка с ребёнком; студенту — автобус домой на выходные.',
        'Это синтез модуля: в одной фразе жалобы объект, инфинитив и управление. Не обещайте ученику точных сумм компенсации — пусть проверит условия перевозчика по ссылке.',
        'Обратная связь, 2–3 цели: три формы в одном предложении; teavitama keda / teatama kellele; подсказка вопросом («Mida? Kelle poole? Millega seoses?»). Слова на повтор (hüvitama, seoses, kaotama) — в правиле и в абикарте.',
        '«Minu eesti keele võrgustik» (v6): страница перевозчика или TTJA, которую ученик открыл для домашнего задания, — его запись в журнале настоящих эстонских источников (название, ссылка, одна новая вещь).',
      ],
    },
    discover: [
      station(half(purpose(revision('019_d_revise', 'b1b2-018', 'Kirjuta ümber kolm lauset, mille õpetaja sinu arvamuses märkis. Ütle ühe reaga, mis muutus.'), 'Sinu arvamus saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(station(inLesson(teach(tag(purpose(B.speaking('019_d_talk', 'Väide: kaevata on mõttetu.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut ühest reisist, mis läks teisiti.', [
        'Väide: „Kui rong või buss jääb ära, on mõttetu kaevata — keegi ei maksa nagunii.” Kas oled nõus? Miks?',
        'Mis sinu reisil juhtus, mida sa esimesena tegid ja kelle poole pöördusid?',
      ], [60, 90]), 'Sinu lugu näitab, mida sa juba tead ja mis sinu plaanist veel puudub.'), { task: 'S07', fluency: true }),
      'Üks-ühele: räägi ka ise üks lugu. Ära paranda; lõpus ütle, mida õpilane tegi oma loos kõige targemini ja kas ta ütles „pöördusin … poole”.')), 1, 5), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('019_d_vocab', 'Tunni sõnad.', ['hilinema — опаздывать', 'ära jääma — отменяться', 'vedaja — перевозчик', 'asendusbuss — заменяющий автобус', 'pilet — билет', 'hüvitis — компенсация', 'majutus — проживание', 'kaebus — жалоба', 'järelevalve — надзор', 'lahendus — решение']), { topic: ['vedaja', 'hüvitis', 'asendusbuss'] }), ['hüvitama', 'seoses', 'kaotama'])), 2, 20),
      purpose(B.diagram('019_d_scheme', 'flow', { title: 'Skeem: esimene tund pärast teadet „rong jäi ära”.', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, mida nõustaja iga sammu juures soovitab ja mis vormis ta seda ütleb.', nodes: 'Tõend: tee pilt tablool olevast teatest ja hoia pilet alles.\nKüsimus: küsi teenindajalt, kas pilet kehtib asendusbussis.\nTeade: teavita kodu või tööd, et jääd hiljaks.\nKulud: hoia alles söögi, takso ja hotelli tšekid.\nKaebus: pärast reisi pöördu vedaja poole, vastuse puudumisel järelevalve poole.' }, 'full', 'g_read'), 'Skeem näitab, mida teha kõigepealt, et sinu õigused ei jääks paberile.'),
      why(teach(tag(purpose(B.examListen('019_d_listen', 'Kuulamine: reisija õigused.', 'Reisijate nõustaja vastab raadios kuulajatele. Loe väited läbi, kuula saadet kaks korda ja märgi: õige või vale.', 'truefalse', [
        'Saatejuht: Tere õhtust! Saates „Teel” räägime täna sellest, mida teha, kui rong või buss jääb ära või hilineb. Stuudios on reisijate nõustaja Kristiina. Kristiina, alustame lihtsalt: rong jäi ära, inimene seisab jaamas. Mida ta peaks esimesena tegema?',
        'Kristiina: Kõigepealt mitte paanikasse sattuma. Teiseks tasub teha telefoniga pilt tablool olevast teatest või kellaajast. See tundub väike asi, aga hiljem on see tõend. Ja pilet tuleb kindlasti alles hoida, ka siis, kui see on ainult telefonis.',
        'Saatejuht: Sageli pannakse rongi asemel asendusbuss. Kas siis on vaja uut piletit osta?',
        'Kristiina: Enamasti mitte. Kui vedaja on ise asendusbussi pannud, kehtib sama pilet. Aga küsige seda teenindajalt või bussijuhilt üle, sest kõik vedajad ei tee seda ühtemoodi.',
        'Saatejuht: Mis siis, kui inimene jääb hilinenud rongi pärast järgmisest sõidust maha? Näiteks peab ta Tartus bussi peale minema.',
        'Kristiina: Kui mõlemad sõidud on ühel piletil, vastutab vedaja ka ühenduse eest. Kui piletid on eraldi ostetud, on asi keerulisem. Seepärast soovitan pikemal reisil jätta ümberistumiseks rohkem aega, kui sõiduplaan näitab, ja vaadata, kas saab osta ühe pileti kogu teekonna jaoks.',
        'Saatejuht: Kuulaja kirjutab: „Mu rong jõudis Tartusse üle kahe tunni hiljem ja jaamas ei pakutud midagi. Kas mul on õigus millelegi?”',
        'Kristiina: Rongireisijal on Euroopa Liidus kindlad õigused. Kui hilinemine on pikk, võib reisija sageli valida, kas ta saab raha tagasi või sõidab edasi teise ühendusega. Pika hilinemise eest makstakse ka osa pileti hinnast tagasi. Ja kui ootamine venib, peab vedaja pakkuma süüa ja juua, vajaduse korral isegi ööbimist. Täpsed tingimused on vedaja kodulehel, need tasub enne kaebamist läbi lugeda.',
        'Saatejuht: Kuidas kaebus kirjutada?',
        'Kristiina: Lühidalt ja faktidega. Kirjutage, mis rongiga sõitsite, kui palju see hilines ja mida see teile tähendas. Lisage kirjale pilet ja tšekid. Ja öelge selgelt, mida te nõuate: kas pileti hinna tagastamist, osa hinnast või kulude hüvitamist. Vihane kiri ei aita, aga täpne kiri aitab peaaegu alati.',
        'Saatejuht: Aga kui vedaja ei vasta?',
        'Kristiina: Vedajal on vastamiseks aega umbes kuu. Kui vastust ei tule või see ei rahulda teid, võite pöörduda Tarbijakaitse ja Tehnilise Järelevalve Ameti poole. Seal vaadatakse asi tasuta üle. Paljud ei tea seda ega kaeba üldse, ja vedaja jaoks on see muidugi mugav.',
        'Saatejuht: Kas bussireisijal on samad õigused?',
        'Kristiina: Mitte päris. Bussi- ja lennureisidel on oma reeglid ning lühikestel liinidel on õigusi vähem. Seepärast soovitan alati vaadata selle vedaja tingimusi, kellega sõidate.',
        'Saatejuht: Ja viimane nõuanne?',
        'Kristiina: Teavitage kohe neid, kes teid ootavad: tööandjat, last, kedagi, kes peab teid jaamas vastu võtma. Pikk hilinemine on ebameeldiv, aga kõige rohkem pinget tekitab see, kui keegi ei tea, kus sa oled.',
        'Saatejuht: Aitäh, Kristiina!',
      ], [
        ['Nõustaja soovitab ärajäänud rongi korral esimesena helistada vedaja klienditeenindusse.', false],
        ['Pilt tablool olevast teatest võib hiljem olla tõend.', true],
        ['Asendusbussis tuleb alati osta uus pilet.', false],
        ['Pika hilinemise korral võib rongireisija sageli valida raha tagasi või teise ühenduse.', true],
        ['Kui ootamine venib, peab vedaja pakkuma süüa ja juua.', true],
        ['Nõustaja arvates aitab vihane kiri kõige paremini.', false],
        ['Kaebusele tasub lisada pilet ja tšekid.', true],
        ['Kui vedaja ei vasta, maksab ameti poole pöördumine raha.', false],
        ['Nõustaja vihjab, et vedajal on kasu sellest, kui reisijad ei kaeba.', true],
        ['Bussireisijal on täpselt samad õigused nagu rongireisijal.', false],
      ], 'g_read'), 'Kuuled, millised õigused sul on ja mida pead tegema, et neid kasutada.'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane väited ja joonib alla võtmesõnad. Pärast: õpilane parandab valed väited ja leiab saatest kolm vormi (pilet tuleb alles hoida, lisage kirjale pilet, pöörduda … poole). Väited 6, 9 ja 10 nõuavad järeldust. Saade on õppetekst, nõustaja on välja mõeldud; täpseid summasid ei anta.'), [
        'Vale: „Kõigepealt mitte paanikasse sattuma. Teiseks tasub teha … pilt”.',
        'Õige: pilt tablool olevast teatest — „hiljem on see tõend”.',
        'Vale: „Kui vedaja on ise asendusbussi pannud, kehtib sama pilet.”',
        'Õige: „võib reisija sageli valida, kas ta saab raha tagasi või sõidab edasi teise ühendusega”.',
        'Õige: „kui ootamine venib, peab vedaja pakkuma süüa ja juua”.',
        'Vale: „Vihane kiri ei aita, aga täpne kiri aitab peaaegu alati.”',
        'Õige: „Lisage kirjale pilet ja tšekid.”',
        'Vale: ametis „vaadatakse asi tasuta üle”.',
        'Õige (järeldus): „Paljud ei tea seda ega kaeba üldse, ja vedaja jaoks on see muidugi mugav.”',
        'Vale: „Mitte päris. Bussi- ja lennureisidel on oma reeglid.”',
      ]),
      hide(station(B.text('019_d_hook', 'Hääleta kohe!', 'Sinu rong või buss teise linna jäi ära. Mida teed esimesena: helistad koju, otsid teist bussi, kirjutad vedajale või ootad jaamas? Vali üks ja ütle üks põhjus.'), 1, 10), CUT_HOOK),
      hide(why(tag(purpose(B.examListen('019_d_voice', 'Neli häälsõnumit.', 'Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Ema: Tere, kallis! Isa rong Riiga jäi täna ära. Vedaja pani asemele bussi, aga see väljub alles kahe tunni pärast. Isa küsis, kas ta peab uue pileti ostma. Ei pea! Jaamas öeldi, et sama piletiga saab bussiga edasi sõita.',
        'Sõber: Tere! Mu rong jõudis Riiga kaks ja pool tundi hiljem. Lugesin, et hilinemise korral saab osa pileti hinnast tagasi. Kirjutasin vedajale juba kaebuse ja panin juurde pileti pildi. Vastus peaks tulema ühe kuu jooksul.',
        'Naaber: Tere, siin naaber! Meie öörong jäi ära ja pidime jaama lähedal hotellis ööbima. Vedaja maksis hotelli ja õhtusöögi eest, aga tšekid tuli alles hoida. Kas sa saaksid homme hommikul meie kassi eest hoolitseda? Varuvõti on ju sinu käes.',
        'Üliõpilane: Tere, siin Mihkel! Mu buss jäi ära ja ma jäin eksamile hiljaks. Õppejõud ütles, et pean talle e-kirja kirjutama ja selgitama, mis juhtus. Hea, et tegin piletist ja jaama teatest pildi, nüüd on mul tõend olemas! Õpetaja oli õnneks mõistev.',
      ], [
        ['Mida pani vedaja ärajäänud rongi asemele, et isa saaks Riiga sõita?', 'asendusbussi', 'järgmise päeva rongi', 'tasuta takso'],
        ['Kas isa peab asendusbussi jaoks uue pileti ostma?', 'ei, sama piletiga saab edasi sõita', 'jah, bussijuhi käest', 'jah, jaama kassast'],
        ['Kui palju hiljem jõudis sõbra rong lõpuks Riiga?', 'kaks ja pool tundi', 'pool tundi', 'täpselt ühe tunni'],
        ['Mida pani sõber vedajale saadetud kaebusele juurde?', 'pileti pildi', 'hotelli tšeki', 'jaama teate'],
        ['Mille eest maksis vedaja naabri perele pärast öörongi ärajäämist?', 'hotelli ja õhtusöögi eest', 'ainult pileti eest', 'takso eest koju'],
        ['Mida pidid naabrid hotelli ja söögi eest raha saamiseks alles hoidma?', 'tšekid', 'piletid', 'hotelli võtmed'],
        ['Mida palub naaber sinult homme hommikul teha, sest varuvõti on sinu käes?', 'kassi eest hoolitseda', 'neile jaama vastu tulla', 'hotelli helistada'],
        ['Mida peab üliõpilane pärast ärajäänud bussi õppejõu jaoks tegema?', 'kirjutama e-kirja ja selgitama, mis juhtus', 'tooma arsti tõendi', 'tulema järgmisel päeval uuesti'],
      ]), 'Vastused näitavad, mida inimesed esimesena tegid; see on sinu plaani alus.'), { task: 'L07', harno: 'L2' }), OLD_WHY['019_d_voice']), CUT_SHORT),
      hide(tag(purpose(B.profiles('019_d_cards', 'Kolm kaarti: mis on esimene samm?', 'Loe kaarte ja tõmba iga kaardi juures alla kõige tähtsam samm.', [
        ['Jaamas', ['Lase teenindajal kinnitada, kas sama pilet kehtib asendusbussis või järgmises rongis.', 'Tee pilt teatest või tablool olevast ajast.', 'Pika ootamise korral küsi süüa ja juua.'], []],
        ['Pärast reisi', ['Kirjuta vedajale kaebus kolme kuu jooksul.', 'Lisa pilet, kellaajad ja tšekid.', 'Vedaja peaks vastama ühe kuu jooksul.'], []],
        ['Kui vastust ei tule', ['Pöördu Tarbijakaitse ja Tehnilise Järelevalve Ameti poole.', 'Hoia kõik kirjad ja tšekid alles.', 'Kontrolli vedaja tingimusi: siseliinidel võivad reeglid olla teised.'], []],
      ], '3'), 'Kaardid näitavad, mida tehakse kõigepealt; sinu plaan tugineb neile.'), { task: 'R01' }), CUT_INPUT),
      hide(B.know('019_d_know', ['Euroopa Liidus on rongireisijal õigused. Kui jõuad sihtkohta üle 60 minuti hiljem, võid valida raha tagasi või edasisõidu teise ühendusega. Hilinemise eest on hüvitis: tund kuni kaks 25 % ja kaks tundi või rohkem 50 % pileti hinnast. Pika ootamise ajal peab vedaja pakkuma süüa ja juua, vajadusel ka majutust. Riik võib siseliinidele teha erandeid, rahvusvahelistele rongidele mitte.'], 'Euroopa Liit, Your Europe, „Rongireisijate õigused”', 'Kas teadsid? Rongireisija õigused'), CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('019_p_notice', 'Märka: kaebuses töötavad kõik kolm koos.', [
        'Saatest: pilet tuleb kindlasti alles hoida · lisage kirjale pilet ja tšekid · võite pöörduda ameti poole · teavitage kohe tööandjat · kulude hüvitamist',
        'Kordamine (tunnid 16–18): sihitis — Lisan kirjale **tšeki**. Ootan teie **vastust**. · tegevusnimi — teenindaja soovitas **oodata**, pidime ootama · rektsioon — rahul **teenusega**',
        'B2: kaebuse laused: Pöördun teie **poole** seoses rongi **hilinemisega**. · Palun hüvitada takso **kulud**. (palun + da + nimetav) · Nõuan osa pileti **hinnast** tagasi.',
        'teavitama keda millest (Teavitasin **tööandjat** hilinemisest) — aga teatama kellele millest (Teatasin tööandjale hilinemisest).',
        'Ametlik eitus: Reisijaid ei **teavitatud**. Jaamas ei pakutud **vett** ega süüa.',
        'Vene keeles „обратиться к перевозчику” ja „сообщить работодателю” — eesti keeles: pöörduma vedaja poole (omastav + poole), teavitama tööandjat (osastav).',
      ], 'full'), 'Kordamine ühe minutiga: kolm mooduli teemat ühes lauses (Pean vedajale kohe kaebuse esitama). Siis B2 samm: ametliku kaebuse laused. Rõhutatud on ainult vormid, mida õppija kaebuses ise kirjutab. Küsi iga lause juures kolm küsimust: Mida? Mis vormis tegusõna? Kelle poole / millega seoses?'), 3, 20),
      hide(why(purpose(B.gaps('019_p_forms', 'Kaebuse laused: sihitis, tegevusnimi või rektsioon?', 'Kirjuta sulgudes olev sõna õiges vormis. Igas lauses on üks otsus: sihitis, tegevusnimi või rektsioon. Panka ei ole.', [
        'Pöördun teie poole seoses 12. märtsi rongi [hilinemisega]. (hilinemine)',
        'Palun hüvitada mulle ärajäänud rongi tõttu tekkinud hotelli ja takso [kulud]. (kulud)',
        'Kolme tunni jooksul ei pakutud jaamas ootavatele reisijatele [vett] ega süüa. (vesi)',
        'Tõendiks lisan kirjale pileti koopia ja hotelli [tšeki]. (tšekk)',
        'Jaama teenindaja soovitas mul rahulikult asendusbussi [oodata]. (ootama)',
        'Pidime külmas ja pimedas jaamas peaaegu kolm tundi [ootama]. (ootama)',
        'Teavitasin [tööandjat] hilinemisest kohe hommikul. (tööandja)',
        'Pika hilinemise tõttu nõuan pileti hinna [tagastamist]. (tagastamine)',
        'Vabandasin koosolekul oma [puudumise] pärast. (puudumine)',
        'Tšekke [esitamata] ei saa vedaja kulusid hüvitada. (esitama)',
      ], '', 'full', 'g_notice'), 'Iga õige vorm teeb sinu kaebuse selgeks ja raskesti tagasi lükatavaks.'), [
        'seoses millega → kaasaütlev: hilinemisega.',
        'palun + da (hüvitada) → täissihitis nimetavas: kulud.',
        'Eitus → osastav: vett.',
        'Lisan (tulemus) → omastav: tšeki.',
        'soovitama + da: oodata.',
        'pidama + ma: ootama.',
        'teavitama keda → osastav: tööandjat.',
        'nõudma → osastav: tagastamist.',
        'vabandama mille pärast → omastav: puudumise.',
        '-mata = ilma esitamata.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('019_p_letter', 'Kaebus vedajale.', 'Loe kaebust ja kirjuta sulgudes olev sõna õiges vormis: sihitis, tegevusnimi või rektsioon. Panka ei ole.', 'Kaebus: rongi hilinemine 14. novembril', [
        'Lugupeetud klienditeenindus! Pöördun teie [poole] (pool) seoses 14. novembri õhtuse Tallinna–Tartu rongi [hilinemisega] (hilinemine).',
        '',
        'Rong jäi Tapa jaamas tehnilise rikke tõttu peaaegu kolmeks tunniks seisma. Teenindaja soovitas meil asendusbussi [oodata] (ootama), kuid seda ei tulnud. Üle kahe tunni reisijaid ei [teavitatud] (teavitama) hilinemise põhjusest ja jaamas ei pakutud [vett] (vesi) ega süüa.',
        '',
        'Jõudsin Tartusse alles pärast keskööd, kui viimane linnaliinibuss oli juba ammu läinud. Teavitasin kohe [tööandjat] (tööandja), et jään hommikul tööle hiljaks, ja pidin koju sõitma taksoga. Lisan kirjale pileti ja takso [tšeki] (tšekk).',
        '',
        'Palun hüvitada mulle selle öise sõidu tõttu tekkinud takso [kulud] (kulu). Pika hilinemise tõttu nõuan ka osa pileti [hinnast] (hind) tagasi.',
        '',
        'Olen seni teie [teenusega] (teenus) alati rahul olnud ja loodan, et lahendate asja kiiresti. Ootan teie [vastust] (vastus) ühe kuu jooksul.',
      ]), 'Sellise kaebuse saad saata päriselt, kui su rong hilineb.'), [
        'pöörduma kelle poole → omastav + poole: teie poole.',
        'seoses millega → kaasaütlev: hilinemisega.',
        'soovitama + da: oodata.',
        'Umbisikuline eitus: ei teavitatud.',
        'Eitus (ei pakutud) → osastav: vett.',
        'teavitama keda → osastav: tööandjat.',
        'Lisan (tulemus) → omastav: tšeki.',
        'palun hüvitada (da) → nimetav mitmus: kulud.',
        'osa millest → seestütlev: hinnast.',
        'rahul millega → kaasaütlev: teenusega.',
        'ootama → osastav: vastust.',
      ]),
      hide(why(purpose(tag(B.table('019_p_register', 'Sõbrale või kaebuses?', 'Vasakul on lause sõbrale. Paremas veerus on sama mõte kaebuses vedajale. Kirjuta lünka puuduv sõna.', 'Sõbrale, Kaebuses', [
        'Rong jäi kaks tundi hiljaks. | Rong [hilines] üle kahe tunni.',
        'Keegi ei öelnud meile midagi. | Reisijaid ei [teavitatud] hilinemise põhjusest.',
        'Ma tahan oma raha tagasi. | Nõuan pileti hinna [tagastamist].',
        'Taksoarve tuleb ka ära maksta. | Palun [hüvitada] ka takso kulu.',
        'Panin pileti pildi ka juurde. | [Lisan] kirjale pileti koopia.',
        'Kirjutage mulle ruttu! | Ootan teie [vastust] ühe kuu jooksul.',
        'Kui te ei vasta, lähen edasi. | Vastuse puudumisel [pöördun] Tarbijakaitse ja Tehnilise Järelevalve Ameti poole.',
        'See oli ikka täitsa jama. | Olukord tekitas mulle suurt [ebamugavust].',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama lugu kõlab sõbrale ja ametlikus kaebuses.'), [
        'jäi hiljaks → hilines.',
        'keegi ei öelnud → ei teavitatud (umbisikuline eitus).',
        'tahan raha tagasi → nõuan tagastamist (osastav).',
        'tuleb maksta → palun hüvitada.',
        'panin juurde → lisan.',
        'kirjutage → ootan vastust (osastav).',
        'lähen edasi → pöördun … poole.',
        'jama → tekitas ebamugavust (osastav).',
      ]), CUT_V6_REGISTER),
      voiceCorner('019_p_voice', 'räägi koos saatega.', 'Õpetaja loeb nõustaja lauseid. Räägi temaga üheaegselt kaasa, hoia sama kiirust ja pause.', [
        'Pilet tuleb kindlasti alles hoida, ka siis, kui see on ainult sinu telefonis ja tundub täiesti tavaline.',
        'Kirjutage lühidalt ja faktidega, mis rongiga sõitsite ja kui palju see hilines, ning lisage kirjale pilet ja tšekid.',
        'Vihane kiri ei aita teid kuidagi edasi, aga täpne ja rahulik kiri aitab peaaegu alati.',
        'Kui vedaja ei vasta kuu aja jooksul, võite pöörduda Tarbijakaitse ja Tehnilise Järelevalve Ameti poole.',
      ], 'varjutamine', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — varjutamine (shadowing). Loe rida nõustaja tempos ette, õppija räägib samal ajal kaasa, mitte pärast sind. Kaks korda koos, siis üksi. Pikk ametlik lause kõlab nii loomulikult ja õppija harjub rõhuga esimesel silbil (lisage, pöörduda). Sama tempo aitab jaamas 4, kui seletad vanaemale.'),
      purpose(draft('019_p_draft', 'juhend vanaemale', 'Kirjuta juhendi algus, vähemalt 8 lauset: mida teha, kui rong jääb ära. Kasuta pead, tuleb ja pöördu … poole.', 'grammatika (sihitis, tegevusnimi ja rektsioon samas lauses: pead pileti alles hoidma, pöördu vedaja poole)', [], [8, 20]), 'Juhendi algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(teach(tag(purpose(B.choice('019_p_steps', 'Õige samm, õige lause.', 'Vali iga olukorra juurde lause, mis on sisult ja vormilt õige.', [
        ['Rong jäi ära ja jaamas pakutakse asendusbussi. Mida küsid?', 'Kas sama pilet kehtib ka bussis?', 'Kas sama piletit kehtib ka bussis?', 'Kas pean bussis uut piletit ostma, kuigi kõik tasuta sõidavad?'],
        ['Jõudsid sihtkohta kaks tundi hiljem. Mis on järgmine samm?', 'Tuleb vedajale kaebus esitada.', 'Tuleb vedajale kaebuse esitada.', 'Tuleb vedajale kaebus esitama.'],
        ['Vedaja ei vasta kuu aega. Kelle poole pöördud?', 'Pöördun tarbijakaitse poole.', 'Pöördun tarbijakaitsele.', 'Pöördun tarbijakaitsest.'],
        ['Ootad jaamas juba kolm tundi. Mida küsid teenindajalt?', 'Kas reisijatele pakutakse süüa ja juua?', 'Kas reisijaid pakutakse süüa ja juua?', 'Kas reisijatele pakutakse sööma ja jooma?'],
        ['Pead vedaja kulul hotellis ööbima. Mida teed tšekkidega?', 'Hoian tšekid alles, et kulud tagasi nõuda.', 'Viskan tšekid ära, sest vedaja maksab niikuinii.', 'Annan tšekid kohe hotelli tagasi.'],
        ['Jäid ärajäänud bussi tõttu tööle hiljaks. Mida kirjutad juhile?', 'Vabandan hilinemise pärast ja selgitan, mis juhtus.', 'Vabandan hilinemist ja selgitan, mis juhtus.', 'Vabandan hilinemisega ja selgitan, mis juhtus.'],
        ['Naaber hoidis sinu varuvõtit ja toitis kassi. Mida ütled?', 'Olen sulle abi eest väga tänulik.', 'Olen sulle abiga väga tänulik.', 'Olen sinu abist väga tänulik.'],
      ], 'full', 'g_notice'), 'Hädas pole aega mõelda; õige samm ja õige lause peavad tulema kohe.'), { task: 'G02' }),
      'Pärast iga vastust küsi: „Miks teised kaks ei sobi?” Üks on vale sisult, teine vormilt (sihitis, tegevusnimi või rektsioon). Õpilane leiab reegli ise.'), OLD_WHY['019_p_steps']), 'v4 choice drill (pick the right sentence): the form tasks 019_p_forms / 019_p_letter take its place; the drill goes to Harjuta'),
    ],
    transfer: [
      hide(station(purpose(B.planning('019_t_plan', 'Minu plaan B: plaan (3 minutit).', 'Sinu vanaema sõidab järgmisel nädalal rongiga Riiga. Kirjuta saate ja skeemi põhjal tema plaan B. Edukriteeriumid: 1) kolm esimest sammu õiges järjekorras; 2) igas sammus õige vorm (tuleb hoida alles, pead teavitama, pöördu … poole); 3) lepite kokku, kes temaga sel päeval ühendust hoiab.', ['Kui rong jääb ära: mida pead jaamas kohe tegema?', 'Mida tuleb alles hoida ja millest pilti teha?', 'Keda teavitad ja kelle poole pöördud hiljem?', 'Kes hoiab sel päeval ühendust ja mis on lahendus, kui telefon ei tööta?'], 1), 'Plaan jääb sulle ja vanaemale: tee sellest pilt.'), 4, 25, { final: 'plan' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('019_t_explain', 'Minu plaan B: seleta vanaemale (8–10 minutit).', 'Vanaema sõidab rongiga Riiga. Seleta talle plaan B: kolm esimest sammu, kui rong jääb ära. Leppige kokku, kes temaga ühendust hoiab.',
        'Olukord: sinu vanaema sõidab järgmisel nädalal rongiga Riiga ega ole kunagi üksi välismaal reisinud.\nSinu eesmärk: ta teab kolme esimest sammu, kui rong jääb ära, ja te olete kokku leppinud, kes temaga sel päeval ühendust hoiab. Lõpuks on plaan B kaardil kolmel real.\nPiirang: tal on paberpilet ja vana mobiil ilma internetita.\nAbikaart: Kõigepealt pead pileti alles hoidma. · Kui sa pileti kaotad, … · Vedaja peab kulud hüvitama, kui …\nLisaväljakutse: kirjutage koos plaan B kaardile kolmel real ja lisa, kelle poole vanaema pärast reisi pöördub.',
        'Vanaema kaart on õpetajal: tema küsimused ja üks mure.',
        [], []), 'Tulemus: vanaema teab sinu plaani ja oskab seda ise kasutada.'), 'project',
      ['Kõigepealt pead pileti alles hoidma.', 'Kui sa pileti kaotad, …', 'Vedaja peab kulud hüvitama, kui …'],
      'Kirjutage koos plaan B kaardile kolmel real ja lisa, kelle poole vanaema pärast reisi pöördub.', { task: 'S03', fluency: true }),
      'Mini-projekt „Minu plaan B” (v6 §2 d, project). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (vanaema; kui õpilasel pole vanaema, siis naaber või ema). Ütle ainult seda, mida küsitakse. Varjatud info: sa ei loe eesti ega läti keelt; sul on kohver ja haige põlv; sa ei taha kellelegi tüli teha ega küsida. Takistused ükshaaval: 1) „Ma lihtsalt ootan jaamas, küll keegi aitab.” 2) „Mobiilis mul internetti ei ole.” 3) „Kas ma pean siis ise ka kaebuse kirjutama?” Õnnestunud, kui õpilane seletab kolm sammu, kasutab sihitist, tegevusnime ja rektsiooni õigesti vähemalt neljas lauses, te lepite kokku, kes vanaemaga sel päeval ühendust hoiab, ja plaan B on kaardil. Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'plan' }),
      exitTalk('019_t_say', 'Ütle 30 sekundiga oma plaani B kolm esimest sammu, kui rong jääb ära.', ['Mida teed jaamas kohe?', 'Mida hoiad alles ja kelle poole pöördud?', 'Kas sinu arvates tasub kaevata ka väikese summa pärast? Miks?'], 'Kas sammud on õiges järjekorras ja kas sihitis, tegevusnimi ja rektsioon on samas lauses õiged (pead pileti alles hoidma, pöördun vedaja poole)?', 'S14', false),
      keepPlace(purpose(selfCheck('019_t_self', ['Sain saatest aru, millised õigused reisijal on ja mida ta peab esimesena tegema.', 'Kirjutasin kaebuse lauseid: pöördun teie poole seoses hilinemisega; palun hüvitada kulud.', 'Seletasin plaani B ka siis, kui vanaema ei tahtnud kuulata, ja plaan jäi kaardile.'], 'Plaan valmis', 'Ma oskan reisil oma õigusi kasutada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.letter('019_t_letter', 'Kodus: juhend vanaemale e-kirjas (umbes 140 sõna).', `Lõpeta tunni mustand: juhend vanaemale, 130–150 sõna. Lisa ühe päris lehe nimi ja link (https://www.ttja.ee või https://elron.ee). ${HOME_REC} ${HARJUTA}`, 'Kallis vanaema!', 'Kallistan\n(sinu nimi)', [130, 150]), 'Vanaema prindib juhendi välja ja võtab selle reisile kaasa.')), 4)), { task: 'W05', main: true, level: 4 }),
      writingRubric('019_t_rubric', 'Hindamisjuhend: juhend vanaemale (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Kallis vanaema! Kui rong jääb ära, sa pead teha pilt. Sa pead pileti alles hoida. Küsi, kas pilet kehtib bussis. Pärast reisi kirjuta vedaja kaebus. Kui nad ei vasta, pöördu ametile. Link: ttja.ee. Kallistan!” Hinnang: ülesanne 2 (sammud on olemas, kuid see, kes ühendust hoiab, ja leheküljelt saadud teave puuduvad), ülesehitus 2 (järjekord on selge, sidendeid on vähe: kõigepealt, siis, pärast seda), sõnavara 2 („kirjuta vedaja kaebus” → kirjuta vedajale kaebus), grammatika 1 („sa pead teha pilt” → sa pead tegema pildi; „pead … hoida” → hoidma; „pöördu ametile” → ameti poole; sõnajärg „Kui …, pead sa …”). Kui õppija parandab tegevusnimed ja rektsiooni ning lisab ühe asja lingilt, saab ta 9/12 (75 %).', true),
      hide(extension(teach(tag(purpose(B.speaking('019_t_more', 'Mäng: üks probleem, kaks sammu', 'Õpetaja ütleb ühe probleemi. Sul on 30 sekundit: millised on kaks esimest sammu?', [
        'Öörong jäi ära. Asendusbuss on täis. Kohver jäi rongi peale.',
        'Kasuta vorme: pean …, tuleb …, pöördun … poole.',
      ], [120, 180], ['Kõigepealt pean …', 'Siis tuleb …', 'Ma pöördun … poole']), 'Kiire mäng harjutab kolme vormi korraga ilma ettevalmistuseta.'), { task: 'S14', fluency: true }),
      'Kui aega jääb (10–12 min). Probleemid: öörong jäi ära; asendusbuss on täis; kohver jäi rongi peale; ühendus läks kaotsi, sest esimene rong hilines; lennuk hilineb kolm tundi; laps jäi teel haigeks. Iga õige vorm (sihitis, tegevusnimi, rektsioon) on punkt. Pärast kuut probleemi vahetage rollid.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('019_t_exit', 'Kontrolli end: kolm otsust.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Rongi hilinemise järel kirjutasin vedajale samal õhtul [kaebuse]. (kaebus)',
        'Hotellis ööbides pean ma kõik tšekid hoolikalt alles [hoidma]. (hoidma)',
        'Olen vedaja kiire [vastusega] väga rahul: raha tuli nädalaga. (vastus)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas sihitis, tegevusnimi ja rektsioon töötavad koos.')), {}), OLD_WHY['019_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.writing('019_t_guide', 'Kodus: juhend lähedasele.', 'Kirjuta kodus 120–150 sõna: mida teha, kui rong või buss jääb ära või hilineb. Kasuta vorme pead, tuleb ja pöördu … poole.', [10, 14], ['pead', 'tuleb', 'poole'], 3, 'g_use'), 'Lähedane hoiab juhendit alles ja teab reisil, mida teha.')), { task: 'W05', level: 3 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('019_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: sinu kolm esimest sammu, kui reis jääb ära.', [
        'Mida pead kõigepealt tegema?',
        'Kelle poole pöördud ja mida hoiad alles?',
      ], [60, 120]), 'Õpetaja kuulab sinu plaani ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('019_t_homework', ['1. Juhend lähedasele, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-020': {
    title: 'Vahehindamine 1 — B2 proovieksam (tunnid 1–20)',
    phases: {
      discover: { label: '1 Lugemine', slot: 1, subtitle: 'Proovieksam, 1. tund: lugemine (45 min).' },
      practice: { label: '2 Kuulamine', slot: 2, subtitle: 'Proovieksam, 1. tund: kuulamine (35 min).' },
      transfer: { label: '3 Kirjutamine ja rääkimine', slot: 3, subtitle: 'Proovieksam, 2. tund: kirjutamine ja rääkimine (75 min).' },
    },
    format: 'exam',
    assessment: true,
    // v4: the exam sheets are timed by their Harno part headers (timeEstimate.js harnoTimedMinutes, §7.3), not by the
    // block estimate
    canDo: 'Ma lahendan Harno B2 vormis lugemis- ja kuulamisülesandeid elu teemadel (lepingud ja teated, üürimine, huviring, reisimine), kirjutan umbes 140-sõnalise kaebuse ja 180-sõnalise arutluse ning räägin 1 minuti oma lahendatud murest; sihitis, tegevusnimi ja rektsioon on õiged.',
    // The first full B2 mock point (v5 §5: B2 020/040/060/080/089/090), Harno B2 form shortened over two lessons: reading
    // (45 min, R1 R2a R3 R4), listening (35 min, L3 notes, L3 interview gaps, L4 true / false on the same interview; every
    // recording twice and locked, as in b2/module18.js), writing (W1 complaint, W2b discussion) and speaking (S1 the TRUE
    // parallel of the cold task 016_d_cold — a new statement, at once, 1 minute, no phrases, no preparation, scored by
    // 020_t_coldrubric 5 × 0–2 = 10; S2 keyword cards 15). Raw points and the three thresholds per skill (G11), „ükski
    // osa ei tohi olla 0 punkti”; the language part of v4 is hidden (Harno B2 has none; the grammar is scored in R3).
    // Earlier material (≈ 20 %): notice 4 of 020_p_notes (phone scam, module 3), the R3 cloze 020_d_cloze (past negative
    // „ei värvinud”, module 3; rektsioon „sellega nõustuda”, module 2), the S2 cards (vabatahtlik töö, koormus — modules 1–2).
    discover: [
      patch(B.tip('020_d_how', 'Vahehindamine: lugemine (eksami vormis, 45 minutit)', 'Vahehindamine kestab kaks tundi. Esimeses tunnis on lugemine ning kuulamine koos keeleosaga, teises kirjutamine ja rääkimine. Lugemises on neli osa nagu Harno B2 eksamil, ainult lühemad. Tee kõik ilma sõnaraamatuta.', 'full'), { text: 'Proovieksam kestab kaks tundi. Esimeses tunnis on lugemine ja kuulamine, teises kirjutamine ja rääkimine. Iga osa on Harno B2 eksami vormis, ainult lühem. Tee kõik ilma sõnaraamatuta. Iga osa lävendid on kirjas osa päises; ükski osa ei tohi olla 0 punkti.' }),
      B.vocab('020_d_vocab', 'Tunnid 16–19: sõnad, mis aitavad', ['leping — договор', 'pilet — билет', 'hüvitis — компенсация', 'nõusolek — согласие', 'teade — объявление', 'hobi — хобби', 'vabatahtlik — доброволец', 'kaotama — терять', 'teatama — сообщать', 'pöörduma — обращаться'], '2'),
      PART('020_d_rpart', 'R', { minutes: 45, points: 34, tasks: 4, note: 'Lugemisosa on Harno B2 vormis, lühemana (eksamil 70 minutit): neli ülesannet, 34 punkti. Harno: sooritatud alates 60 % (21 punkti). KeeleSepp: eksamiks valmis alates 70 % (24), tunnistus alates 80 % (28) — sisemine lävi.' }),
      why(patch(B.reading('020_d_read', 'Lugemine 1: arvamusartikkel.', 'Loe artiklit. Vasta kahele küsimusele, siis lahenda osad 1 ja 2.', 'Miks me ei loe peenikest kirja?', [
        '(A) Enamik meist on kirjutanud alla lepingule, mida ta lõpuni ei lugenud. Üürileping, panga tingimused, rongipileti reeglid, kooli teade — kõik on pikad ja tunduvad igavad. Me loeme pealkirja, otsime üles hinna ja vajutame nuppu „nõustun”. Minu arvates ei ole see laiskus, vaid harjumus, mille oleme endale ise kasvatanud. Selle harjumuse eest maksame aga tihti rohkem, kui arvame: kas raha, aja või närvidega.',
        '(B) Esimene põhjus on tekstide pikkus. Paljud tingimused on kirjutatud juristidelt juristidele ja tavaline inimene ei saa neist kiiresti aru. Kui tekst on keeruline, loobume ja usaldame teist poolt. Enamasti läheb kõik hästi, aga probleemi korral selgub, et kõik oli kirjas. Lihtsalt meie ei lugenud seda ja nüüd ei saa enam midagi muuta. Teine pool ei ole meid petnud, ta on lihtsalt kirjutanud reeglid, mida me ei vaevunud läbi lugema. Allkiri tähendab, et oleme kõigega nõus, ka sellega, mida me ei lugenud.',
        '(C) Teine põhjus on keel. Kes alles õpib eesti keelt, sellele on ametlik tekst kaks korda raskem. Pikad laused, võõrad sõnad ja lühendid väsitavad juba esimesel leheküljel. Paljud kasutavad tõlkeprogrammi, mis tõlgib küll sõnad, kuid mitte alati tähendust. „Tuleb tasuda” ja „võib tasuda” erinevad vaid ühe sõna poolest, ometi on üks kohustus ja teine võimalus. Seepärast tasub just tegusõnu lugeda eriti tähelepanelikult. Sama kehtib eituse kohta: „ei ole vaja” ja „ei tohi” kõlavad sarnaselt, kuid tähendavad hoopis eri asju. Üks lubab sul midagi tegemata jätta, teine keelab selle.',
        '(D) Kolmas põhjus on kiirus. Teade tuleb telefoni, kui oleme bussis või poe järjekorras, ja me loeme sellest ainult kaks esimest rida. Kooli teatest jääb meelde kuupäev, aga mitte see, et lapsel peab olema kaasas nõusolek. Lasteaia teatest jääb meelde jõulupidu, aga mitte see, et haiget last ei tohi tuua. Hiljem imestame, miks keegi meile midagi ei öelnud. Tegelikult öeldi, aga me ei jõudnud lugemisega lõpuni. Tähtsad teated tasub seepärast avada alles siis, kui on paar rahulikku minutit, mitte poolel teel bussist välja.',
        '(E) Mida siis teha? Kõigepealt tasub igast tähtsast tekstist üles otsida kolm asja: mida pean tegema, mida ei tohi teha ja mis kuupäevaks. Need peituvad tavaliselt sõnades „peab”, „tuleb” ja „ei tohi” ning kuupäevades. Teiseks tasub julgelt küsida. Üürileandja, vedaja ja kool peavad oma tingimusi selgitama ning üks küsimus on palju odavam kui hilisem vaidlus.',
        '(F) Kolmandaks tasub alles hoida kõik, mis on paberil või ekraanil: lepingud, piletid, tšekid ja kirjad. Kui midagi läheb valesti, ei sõltu tulemus sellest, kes räägib valjemini, vaid sellest, kellel on tõend. Paljud on sellele lihtsale harjumusele hiljem väga tänulikud, sest üks foto või paberileht võib säästa sadu eurosid. Telefonis on selleks eraldi kaust kõige lihtsam lahendus: pilet, tšekk ja leping on alati käepärast ka siis, kui oled teel.',
        '(G) Mõni ütleb, et kõike ei jõua lugeda ja elu on selleks liiga lühike. Ma olen sellega osaliselt nõus. Kõike ei peagi lugema. Minu järeldus on lihtne. Kuid need tekstid, mis puudutavad sinu raha, sinu kodu ja sinu last, tasub lugeda rahulikult ja lõpuni, vajaduse korral ka sõnaraamatuga. Ülejäänud elu jaoks jääb siis aega küllalt ja ebameeldivaid üllatusi tuleb palju vähem. Ja kui midagi jääb segaseks, on alati õigus küsida, mida tekst täpselt tähendab, enne kui sellele oma nime alla kirjutad. Siis ei pea sa hiljem oma allkirja kahetsema.',
        'Allikas: autori arvamus.',
      ].join('\n\n'), [['Millised kolm asja tasub autori sõnul igast tähtsast tekstist üles otsida?', 'mida pean tegema, mida ei tohi teha ja mis kuupäevaks|kohustused, keelud ja tähtajad'], ['Millise teksti oled sina viimati lugemata alla kirjutanud? Mis juhtus?']]), { instruction: 'Loe artiklit. Vasta kolmele küsimusele, siis lahenda osad 1 ja 2.', questions: ['Millised kolm asja tasub autori sõnul igast tähtsast tekstist üles otsida? [mida pean tegema, mida ei tohi teha ja mis kuupäevaks|kohustused, keelud ja tähtajad]', 'Miks on autori arvates tõend vaidluses tähtsam kui vali hääl? [tulemus sõltub sellest, kellel on tõend|paber või foto näitab, mis oli kokku lepitud]', 'Millise teksti oled sina viimati lugemata alla kirjutanud? Mis juhtus?'].join('\n') }), ['(E) lõik: „mida pean tegema, mida ei tohi teha ja mis kuupäevaks”.', '(F) lõik: „ei sõltu tulemus sellest, kes räägib valjemini, vaid sellest, kellel on tõend”.', 'Sinu oma vastus: õpetaja vaatab, kas räägid päris juhtumist.']),
      why(tag(B.choice('020_d_mc', 'Osa 1: vali õige vastus (8 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Mida teeb artikli alguse järgi enamik inimesi pika lepinguga?', 'Loeb pealkirja ja hinna ning nõustub.', 'Loeb selle kaks korda läbi.', 'Annab selle juristile lugeda.', 'Ei kirjuta sellele kunagi alla.'],
        ['Miks loobuvad paljud autori sõnul tingimuste lugemisest?', 'Tekst on keeruline ja kirjutatud juristidele.', 'Tingimused on alati inglise keeles.', 'Teine pool keelab neid lugeda.', 'Tingimusi ei ole kuskil näha.'],
        ['Mida tahab autor öelda näitega „tuleb tasuda” ja „võib tasuda”?', 'Üks sõna võib muuta kohustuse võimaluseks.', 'Tõlkeprogrammid tõlgivad alati õigesti.', 'Tasumine on alati kohustuslik.', 'Tegusõnu ei ole vaja lugeda.'],
        ['Mis jääb kiirel lugemisel kooli teatest sageli tähele panemata?', 'et lapsel peab olema kaasas nõusolek', 'õppekäigu kuupäev', 'kooli nimi', 'õpetaja telefoninumber'],
        ['Mida autor oma lugejatele EI soovita?', 'lasta tõlkeprogrammil kõik tekstid ära lugeda', 'otsida üles kohustused, keelud ja kuupäevad', 'küsida tingimuste kohta', 'hoida alles lepingud ja tšekid'],
        ['Miks soovitab autor tähtsad teated avada alles rahulikul hetkel?', 'Kiirustades loetakse ainult kaks esimest rida.', 'Bussis on internet aeglane.', 'Teated kaovad telefonist kiiresti.', 'Rahulikul hetkel on teated lühemad.'],
        ['Kuidas suhtub autor väitesse, et kõike ei jõua lugeda?', 'Ta on sellega osaliselt nõus.', 'Ta ei ole sellega üldse nõus.', 'Ta peab seda laiskuse vabanduseks.', 'Ta arvab, et lugeda tuleb ainult lepinguid.'],
        ['Mida tahab autor artikliga lugejale kõige rohkem öelda?', 'Raha, kodu ja last puudutavad tekstid tasub lugeda lõpuni.', 'Kõik tekstid tuleb alati lõpuni lugeda.', 'Lepinguid ei tohi kunagi allkirjastada.', 'Ametlikest tekstidest ei saa keeleõppija aru.'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }), [
        '(A) lõik: „Me loeme pealkirja, otsime üles hinna ja vajutame nuppu „nõustun”.”',
        '(B) lõik: tingimused on „kirjutatud juristidelt juristidele”, keerulise teksti puhul loobume.',
        '(C) lõik: üks on kohustus ja teine võimalus, kuigi vahe on „vaid ühe sõna poolest”.',
        '(D) lõik: „aga mitte see, et lapsel peab olema kaasas nõusolek”.',
        '(C) lõik ütleb, et tõlkeprogramm ei anna alati tähendust edasi; autor seda ei soovita.',
        '(D) lõik: „me loeme sellest ainult kaks esimest rida”; avada siis, „kui on paar rahulikku minutit”.',
        '(G) lõik: „Ma olen sellega osaliselt nõus.”',
        '(G) lõik: raha, kodu ja last puudutavad tekstid „tasub lugeda rahulikult ja lõpuni”.',
      ]),
      why(tag(B.table('020_d_para', 'Osa 2: lühivastused (8 punkti).', 'Vasta artikli põhjal igale küsimusele 1–4 sõnaga. Näita endale, mis lõigus (A–G) vastus on.', 'Küsimus, Vastus', [
        '1. Millega maksame autori sõnul selle eest, et tekste ei loe? Nimeta üks. | [raha/aja/närvidega/rahaga/ajaga/närvide]',
        '2. Kellele on paljud tingimused autori sõnul tegelikult kirjutatud? | [juristidele/juristidelt juristidele]',
        '3. Mida ei anna tõlkeprogramm autori sõnul alati edasi? | [tähendust/tähendus/sõnade tähendust]',
        '4. Mitu rida loeme telefoni tulnud teatest sageli? | [kaks/kaks esimest/kaks esimest rida/kaks rida]',
        '5. Millistes sõnades peituvad tavaliselt kohustused ja keelud? Nimeta üks. | [peab/tuleb/ei tohi]',
        '6. Mis on autori sõnul palju odavam kui hilisem vaidlus? | [küsimus/üks küsimus/küsimine]',
        '7. Millest sõltub vaidluse tulemus autori sõnul tegelikult? | [tõendist/sellest, kellel on tõend/tõend]',
        '8. Mis on telefonis tõendite hoidmiseks kõige lihtsam lahendus? | [eraldi kaust/kaust]',
      ], 'g_read'), { task: 'R15', harno: 'R2b' }), [
        '(A) lõik: „kas raha, aja või närvidega”.',
        '(B) lõik: tingimused on „kirjutatud juristidelt juristidele”.',
        '(C) lõik: tõlkeprogramm „tõlgib küll sõnad, kuid mitte alati tähendust”.',
        '(D) lõik: „me loeme sellest ainult kaks esimest rida”.',
        '(E) lõik: need „peituvad tavaliselt sõnades „peab”, „tuleb” ja „ei tohi””.',
        '(E) lõik: „üks küsimus on palju odavam kui hilisem vaidlus”.',
        '(F) lõik: tulemus sõltub sellest, „kellel on tõend”.',
        '(F) lõik: „Telefonis on selleks eraldi kaust kõige lihtsam lahendus.”',
      ]),
      why(tag(B.cloze('020_d_cloze', 'Osa 3: vali lünka sobiv vorm (10 punkti).', 'Üürnik vastab üürileandjale tagatisraha asjus. Vali iga lünga neljast valikust see, mis sobib.', 'Kiri üürileandjale', [
        'Lugupeetud üürileandja!',
        'Tänan teid {*kiire vastuse|kiiret vastust|kiire vastusega|kiirele vastusele} eest. Andsime korteri eelmisel reedel üle ja olime kogu üürilepingu ajal teie abiga väga {*rahul|rahuldav|rahulikult|rahulolu}.',
        'Teie sõnumis on kirjas, et soovite tagatisrahast kinni pidada kakssada eurot. Kahjuks ma ei saa {*sellega|seda|selle|sellest} nõustuda. Elutoa seina me üle ei {*värvinud|värvisime|värvima|värvida}, sest värv oli viie aastaga lihtsalt tuhmunud. Seaduse järgi ei vastuta üürnik hariliku {*kulumise|kulumist|kulumisega|kulumine} eest.',
        'Magamistoa {*kapiukse|kapiust|kapiuksega|kapiuksest} parandasime juba märtsis ise ära ja saatsime teile ka pildi. Vannitoa vuugid on tõesti tumedad. Selle eest olen nõus {*maksma|maksmine|maksan|makstes} viiskümmend eurot.',
        'Palun kandke ülejäänud {*raha|rahast|rahaga|rahal} üle hiljemalt järgmisel reedel. Olen väga {*huvitatud|huvitav|huvitatult|huvitus} sellest, et lahendaksime asja rahulikult.',
        'Ootan teie {*vastust|vastuse|vastus|vastusega}.',
        'Lugupidamisega\nüürnik Anton Mägi',
      ].join('\n\n'), 'g_notice'), { task: 'R03', harno: 'R3' }), OLD_WHY['020_d_cloze']),
      why(tag(B.gaps('020_d_bank', 'Osa 4: vali lause (8 punkti).', 'Loe lugu „Kuidas ma koori leidsin”. Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Kui ma kolm aastat tagasi Tartusse kolisin, ei tundnud ma siin peaaegu kedagi. [Õhtud möödusid enamasti telefoni ja teleri ees.]',
        'Ühel päeval nägin raamatukogu seinal kuulutust. [Segakoor otsis uusi lauljaid, eriti mehi.]',
        'Alguses kartsin, et minu eesti keel ei ole piisavalt hea. [Koorijuht ütles aga, et tähtis on tahtmine, mitte grammatika.]',
        'Esimesel proovil istusin kõige tagumises reas ja liigutasin ainult huuli. [Vaheajal pakkus naaber mulle teed ja küsis, kust ma pärit olen.]',
        'Esimestes proovides sain laulusõnadest vaevu aru. [Nüüd tean neid peast ja oskan paljude sõnade tähendust seletada.]',
        'Vahel oli raske leida aega, sest töö ja proovid langesid samale õhtule. [Siis rääkisin juhatajaga ja sain oma vahetused ümber tõsta.]',
        'Kõige rohkem olen uhke meie suvise kontserdi üle. [Laulsime vabaõhulaval ja publikus istus ka minu pere.]',
        'Koor ei ole mulle ainult hobi. [Sealt olen leidnud sõbrad, kellega käin ka matkamas ja teatris.]',
      ], ['Õhtud möödusid enamasti telefoni ja teleri ees.', 'Segakoor otsis uusi lauljaid, eriti mehi.', 'Koorijuht ütles aga, et tähtis on tahtmine, mitte grammatika.', 'Vaheajal pakkus naaber mulle teed ja küsis, kust ma pärit olen.', 'Nüüd tean neid peast ja oskan paljude sõnade tähendust seletada.', 'Siis rääkisin juhatajaga ja sain oma vahetused ümber tõsta.', 'Laulsime vabaõhulaval ja publikus istus ka minu pere.', 'Sealt olen leidnud sõbrad, kellega käin ka matkamas ja teatris.', 'Seepärast otsustasin koorist lahkuda ja hakata üksi laulma.'], 'full', 'g_read'), { task: 'R16', harno: 'R4' }), [
        'Üksi uues linnas → õhtud telefoni ja teleri ees.',
        'Kuulutus → mida see kuulutas: koor otsis lauljaid.',
        'Hirm keele pärast → koorijuht rahustas: tähtis on tahtmine.',
        'Tagumises reas vaikselt → vaheajal tuli esimene vestlus.',
        'Alguses vaevu → nüüd tean peast: võrdlus enne ja pärast.',
        'Probleem: aega pole → lahendus: vahetused ümber.',
        'Uhke kontserdi üle → kontserdi kirjeldus.',
        'Mitte ainult hobi → sõbrad ka väljaspool koori. Üle jääb lause lahkumisest, mis ei sobi loo mõttega.',
      ]),
      teach(B.speaking('020_d_say', 'Pärast lugemist: kas oled autoriga nõus? (1 minut)', 'Harjutus, punkte ei anna. Ütle 1 minutiga, kas oled artikli autoriga nõus, too üks näide oma elust ja ütle, mida sa nüüd teisiti teed.', ['Kas oled autoriga nõus? Miks?', 'Milline tekst on sulle olnud kõige raskem ja mis juhtus?'], [60, 90], '', 'g_read'), 'Üks-ühele: kuula lõpuni, siis küsi üks küsimus („Mida sa järgmine kord enne allkirjastamist teed?”). Punkte ei anna; see on rääkimise soojendus ja tähendab, et lugemise ajal oli mõte sisul, mitte ainult vormil.'),
    ],
    practice: [
      patch(B.tip('020_p_how', 'Vahehindamine: keeleosa ja kuulamine (50 minutit)', 'Kuulamine on nagu Harno B2 eksamil, ainult lühem: teateid kuuled üks kord, intervjuud kaks korda ja kolmandat korda õige-vale väidete jaoks. Enne kuulamist on keeleosa: parandad päris sõnumeid ja ütled mõtte teisiti.', 'full'), { title: 'Proovieksam: kuulamine (35 minutit)', text: 'Kuulamine on nagu Harno B2 eksamil, ainult lühem: kolm ülesannet. Iga salvestust kuuled kaks korda; kolmanda ülesande väited märgid sama intervjuu ajal. Loe enne kuulamist kõik küsimused läbi.' }),
      PART('020_p_lpart', 'L', { minutes: 35, points: 23, tasks: 3, note: 'Kuulamisosa on Harno B2 vormis, lühemana (eksamil 35–40 minutit, siin kolm ülesannet neljast): 23 punkti. Iga salvestust kuulete kaks korda. Harno: sooritatud alates 60 % (14 punkti). KeeleSepp: eksamiks valmis alates 70 % (17), tunnistus alates 80 % (19) — sisemine lävi.' }),
      mockPlays(patch(why(B.listening('020_p_notes', 'Kuulamine 1: lühikesed teated (6 punkti).', 'Kuula nelja teadet, igaüht ainult üks kord. Kirjuta lünka 1–2 sõna.', [
        '1. Tähelepanu, reisijad! Kell üheksa väljuv rong Tartusse jääb tehnilise rikke tõttu ära. Reisijad saavad sõita asendusbussiga, mis väljub jaama eest kell üheksa kolmkümmend. Rongipiletid kehtivad ka bussis.',
        '2. Tähelepanu, maja elanikud! Kolmapäeval kella kümnest kolmeni ei ole majas sooja vett, sest keldris vahetatakse torusid.',
        '3. Raamatukogu vestlusring alustab uuesti oktoobris. Kohtume teisipäeviti kell kuus teise korruse saalis. Osalemine on tasuta.',
        '4. Pank hoiatab: petised helistavad pangatöötaja nimel. Meie töötaja ei küsi teilt kunagi telefoni teel PIN-koodi ega paroole. Kui kõne on kahtlane, pange toru ära ja teatage meile.',
      ], [
        'Ärajäänud rongi asemel väljub asendusbuss jaama eest kell [üheksa kolmkümmend|9.30|pool kümme].',
        'Reisijad võivad asendusbussis sõita samade [rongipiletitega|piletitega].',
        'Kolmapäeval kella kümnest kolmeni ei ole majas [sooja vett].',
        'Raamatukogu vestlusring kohtub alates oktoobrist [teisipäeviti|teisipäeval] kell kuus.',
        'Raamatukogu vestlusringis osalemine on kõigile [tasuta].',
        'Kui kõne tundub kahtlane, tuleb kohe toru [ära panna|ära panema].',
      ]), OLD_WHY['020_p_notes']), { instruction: 'Kuula nelja teadet kaks korda. Kirjuta lünka 1–2 sõna.' })),
      mockPlays(patch(why(tag(B.listening('020_p_listen', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Kuula intervjuud kaks korda. Täida lausete lüngad 1–2 sõnaga.', [
        'Saatejuht: Tere! Täna räägime üürimisest. Stuudios on üürnike nõustaja Kai Rand. Kai, millega inimesed teie poole kõige sagedamini pöörduvad?',
        'Kai: Kõige rohkem küsitakse tagatisraha kohta. Inimesed kolivad välja ja üürileandja ei taha raha tagasi maksta või peab suure osa kinni.',
        'Saatejuht: Mida peaks üürnik tegema juba sisse kolides?',
        'Kai: Kõige tähtsam on üleandmisakt. Kirjutage üles, mis on katki, ja pildistage iga tuba. Ilma piltideta on hiljem väga raske midagi tõestada.',
        'Saatejuht: Ja kui sein on lihtsalt vana?',
        'Kai: Siis on see harilik kulumine ja selle eest üürnik ei vastuta. Aga kui laps on seina peale joonistanud, on see juba kahju.',
        'Saatejuht: Kui suur võib tagatisraha olla?',
        'Kai: Seaduse järgi kuni kolme kuu üür. Paljud ei tea, et selle võib maksta ka kolmes osas.',
        'Saatejuht: Mida teha, kui kokkuleppele ei jõuta?',
        'Kai: Kõigepealt kirjutage üürileandjale rahulik kiri: mida tegite, millega ei nõustu ja mida palute. Enamasti aitab see. Kui ei aita, võib pöörduda üürikomisjoni või kohtusse.',
        'Saatejuht: Kas teie juurde võib tulla ka vene keelt rääkiv üürnik?',
        'Kai: Muidugi. Meie nõustamine on tasuta ja me räägime eesti, vene ja inglise keeles. Aega saab broneerida meie kodulehel.',
        'Saatejuht: Aitäh, Kai!',
      ], [
        'Nõustajalt küsitakse kõige rohkem [tagatisraha] kohta.',
        'Sisse kolides on kõige tähtsam [üleandmisakt].',
        'Nõustaja sõnul tuleb iga tuba [pildistada].',
        'Vana sein on [harilik kulumine], selle eest üürnik ei vastuta.',
        'Kui laps on seina peale joonistanud, on see [kahju].',
        'Tagatisraha võib olla kuni [kolme kuu|3 kuu] üür.',
        'Tagatisraha võib maksta ka kolmes [osas].',
        'Esimene samm vaidluses on üürileandjale [rahulik] kiri.',
        'Nõustaja juurde saab aja broneerida [kodulehel].',
      ]), { voice: 'interview', task: 'L04', harno: 'L3' }), OLD_WHY['020_p_listen']), { sentences: [
        'Nõustaja sõnul küsitakse temalt kõige rohkem just [tagatisraha] kohta.',
        'Juba sisse kolides on nõustaja arvates kõige tähtsam koostada [üleandmisakt].',
        'Et hiljem midagi tõestada, tuleb nõustaja sõnul iga tuba [pildistada].',
        'Lihtsalt vana ja tuhm sein on [harilik kulumine], selle eest üürnik ei vastuta.',
        'Kui laps on seina peale joonistanud, on see nõustaja sõnul juba [kahju].',
        'Seaduse järgi võib tagatisraha olla kõige rohkem [kolme kuu|3 kuu] üür.',
        'Paljud ei tea, et tagatisraha võib maksta ka kolmes [osas].',
        'Kui tekib vaidlus, on esimene samm üürileandjale saadetud [rahulik] kiri.',
        'Tasuta nõustamisele saab endale aja broneerida nõustajate [kodulehel].',
      ].join('\n') })),
      patch(why(tag(B.truefalse('020_p_tf', 'Kuulamine 3: õige või vale? (8 punkti)', 'Kuula intervjuud kolmandat korda. Otsusta iga väite kohta: õige või vale.', [
        ['Kõige sagedamini pöördutakse nõustaja poole tagatisraha pärast.', true],
        ['Nõustaja arvates piisab korteri üleandmisel suulisest kokkuleppest.', false],
        ['Vana tuhm sein on üürniku süü ja ta peab selle kinni maksma.', false],
        ['Kui laps on seina peale joonistanud, ei pea üürnik midagi maksma.', false],
        ['Tagatisraha tuleb maksta korraga lepingu sõlmimise päeval.', false],
        ['Enamasti aitab juba rahulik kiri üürileandjale.', true],
        ['Nõustamise eest tuleb maksta tunnitasu.', false],
        ['Nõustaja räägib klientidega mitmes keeles.', true],
      ], 'full'), { task: 'L05', harno: 'L4' }), OLD_WHY['020_p_tf']), { statements: [
        ['Kõige sagedamini pöördutakse üürnike nõustaja poole tagatisraha pärast.', true],
        ['Nõustaja arvates piisab korteri üleandmisel üürileandjaga tehtud suulisest kokkuleppest.', false],
        ['Vana tuhm sein on nõustaja sõnul üürniku süü ja ta peab selle kinni maksma.', false],
        ['Kui laps on seina peale joonistanud, ei pea üürnik nõustaja sõnul midagi maksma.', false],
        ['Tagatisraha tuleb seaduse järgi maksta korraga, juba lepingu sõlmimise päeval.', false],
        ['Nõustaja sõnul aitab vaidluses enamasti juba rahulik kiri üürileandjale.', true],
        ['Nõustamise eest tuleb üürnikul maksta tunnitasu, mis sõltub vaidluse summast.', false],
        ['Nõustaja räägib klientidega eesti keele kõrval ka teistes keeltes.', true],
      ].map(([text, ok]) => ({ text, answer: ok ? 'true' : 'false' })), title: 'Kuulamine 3: õige või vale? (8 punkti)', instruction: 'Sama intervjuu: märgi väited kuulamise ajal (kaks korda) ja kontrolli teisel kuulamisel. Otsusta iga väite kohta: õige või vale.' }),
      patch(B.rubric('020_p_self', 'Minu punktid.', 'Loe kokku oma punktid.', ['Lugemine: … / 30 punkti (osa 1 – 6, osa 2 – 8, osa 3 – 10, osa 4 – 6).', 'Kuulamine: … / 23 punkti (teated – 6, intervjuu – 9, õige/vale – 8).', 'Keeleosa: … / 12 punkti (sõnumid – 6, ütle teisiti – 6).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.']), { items: ['Lugemine: … / 34 punkti (osa 1 – 8, osa 2 – 8, osa 3 – 10, osa 4 – 8) → … %', 'Kuulamine: … / 23 punkti (teated – 6, intervjuu – 9, õige/vale – 8) → … %', 'Harno: sooritatud alates 60 % (lugemine 21, kuulamine 14). KeeleSepp: eksamiks valmis alates 70 % (24 / 17), tunnistus alates 80 % (28 / 19) — sisemine lävi. Ükski osa ei tohi olla 0 punkti.', 'Kõige raskem osa ja mida harjutan enne järgmist moodulit: …'].join('\n') }),
      hide(B.tip('020_p_kpart', 'Keeleosa (15 minutit, 12 punkti)', 'Need on päris sõnumid ja laused tundidest 16–19. Paranda ja ütle teisiti nii, et adressaat saab sinust aru.', 'full'), CUT_MOCKLANG),
      hide(why(B.errorfix('020_p_fix', 'Keeleosa A: paranda sõnum enne saatmist (6 punkti).', 'Sõber palus sul sõnumid üle vaadata. Igas reas on üks viga: kirjuta rida õigesti.', [
        ['Õpetaja kirjutas, et lapsel peab olla kaasas nõusolek.', 'Õpetaja kirjutas, et lapsel peab olema kaasas nõusolek.'],
        ['Me ei leidnud võtmed ja pidime lukusepa kutsuma.', 'Me ei leidnud võtmeid ja pidime lukusepa kutsuma.'],
        ['Olen väga huvitatud teie koor.', 'Olen väga huvitatud teie koorist.'],
        ['Pöördusin vedaja, sest rong jäi ära.', 'Pöördusin vedaja poole, sest rong jäi ära.'],
        ['Tagatisraha tuleb tagasi maksma kahe nädala jooksul.', 'Tagatisraha tuleb tagasi maksta kahe nädala jooksul.'],
        ['Vanaema on väga rahul uus lasteaiaõpetaja.', 'Vanaema on väga rahul uue lasteaiaõpetajaga.|Vanaema on uue lasteaiaõpetajaga väga rahul.'],
      ]), OLD_WHY['020_p_fix']), CUT_MOCKLANG),
      hide(why(B.transformation('020_p_trans', 'Keeleosa B: ütle teisiti (6 punkti).', 'Ütle sama mõte antud sõnadega.', [
        ['Lasteaias on keelatud haiget last tuua.', 'ei tohi', 'Haiget last ei tohi lasteaeda tuua.|Lasteaeda ei tohi haiget last tuua.'],
        ['Koorilaul huvitab mind väga.', 'olen huvitatud', 'Ma olen koorilaulust väga huvitatud.|Olen koorilaulust väga huvitatud.|Ma olen väga huvitatud koorilaulust.|Olen väga huvitatud koorilaulust.'],
        ['Üürileandja ütles: „Parandage kapiuks ära!”', 'pidin', 'Ma pidin kapiukse ära parandama.|Pidin kapiukse ära parandama.'],
        ['Kas matk toimub? See oleneb ilmast.', 'sõltub', 'Matk sõltub ilmast.|See sõltub ilmast.'],
        ['Mul on vaja minna jaama, sest tahan piletit osta.', 'lähen … ostma', 'Ma lähen jaama piletit ostma.|Lähen jaama piletit ostma.'],
        ['Ma pean vedajale hilinemisest rääkima.', 'teatama', 'Ma pean vedajale hilinemisest teatama.|Pean vedajale hilinemisest teatama.|Ma pean hilinemisest vedajale teatama.|Pean hilinemisest vedajale teatama.'],
      ]), OLD_WHY['020_p_trans']), CUT_MOCKLANG),
    ],
    transfer: [
      hide(B.text('020_t_situation', 'Vahehindamine: kirjutamine ja rääkimine (eksami vormis)', 'See leht on nagu Harno B2 eksami kirjutamise ja rääkimise osa, ainult lühem. Kirjutad vedajale kaebuse ja arutled kodu üle. Sõnavõtus esitled mooduli tulemust: üht oma päris muret, mille plaani paned enne kirja kaardile „Minu lahendatud mure”.'), 'the situation text: each part header and task card says it (v5: mock sheet ≤ 10 blocks, no empty page)'),
      PART('020_t_wpart', 'W', { minutes: 60, points: 25, tasks: 2, note: 'Kirjutamine on Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja arutluse eest 15 punkti. Harno: sooritatud alates 60 % (15 punkti). KeeleSepp: eksamiks valmis alates 70 % (18), tunnistus alates 80 % (20) — sisemine lävi.' }),
      homeLines(tag(B.letter('020_t_letter', 'Kirjutamine 1: kaebus vedajale (umbes 140 sõna).', 'Sinu rong jõudis sihtkohta kaks ja pool tundi hiljem ja ooteajal ei pakutud midagi. Kirjuta vedajale: mis juhtus, mida see sulle tähendas, mida sa nõuad ja mida kirjale lisad.', 'Lugupeetud klienditeenindus!', 'Lugupidamisega', [125, 144]), { task: 'W13', harno: 'W1' }), 9),
      homeLines(tag(B.writing('020_t_essay', 'Kirjutamine 2: arutlus (umbes 180 sõna).', 'Teema: kas noorel inimesel on Eestis mõistlikum kodu üürida või osta? Kirjuta arutlus: poolt- ja vastuargumendid, igaühele näide, ja lõpus oma järeldus.', [14, 18], ['ühelt poolt', 'teiselt poolt', 'näiteks', 'kokkuvõttes'], 4), { task: 'W14', harno: 'W2b' }), 10),
      hide(B.planning('020_t_product', 'Mooduli tulemus: minu lahendatud mure.', 'Vali üks päris mure oma elust (üürileandja, kooli või lasteaia teade, klubi, ärajäänud reis) ja pane kirja oma plaan. Kasuta mooduli tundide tulemusi.', ['Mis juhtus ja mis on juba tehtud? (tund 16: täis- ja osasihitis)', 'Mida pead, tahad või ei tohi veel teha? (tund 17: ma- ja da-tegevusnimi)', 'Kelle poole pöördud, kes vastutab mille eest ja millega oled rahul? (tunnid 18–19: rektsioon)', 'Mis on sinu esimene samm sel nädalal ja kellele sa sellest räägid?']), CUT_V6_PRODUCT),
      PART('020_t_spart', 'S', { minutes: 15, points: 25, tasks: 2, note: 'Rääkimine on Harno B2 vormis, lühemana (eksamil 20 minutit). Sõnavõtt ilma ettevalmistuseta (nagu tunni 16 algus) annab 10 ja arutelu 15 punkti. Harno: sooritatud alates 60 % (15 punkti). KeeleSepp: eksamiks valmis alates 70 % (18), tunnistus alates 80 % (20) — sisemine lävi.' }),
      teach(tag(B.speaking('020_t_present', 'Rääkimine 1: sõnavõtt ilma ettevalmistuseta (1 minut).', 'Ütle kohe, kas oled väitega nõus. Siis räägi 1 minut teisest murest, mille pidid ise lahendama. Abifraase ei anta. Siis vasta küsimustele.', [
        'Väide: „Asju saab Eestis ajada ainult siis, kui oskad hästi kirjutada.” Kas oled nõus? Miks?',
        'Mis juhtus, mida sa tegid, mis jäi tegemata ja kelle poole pöördusid?',
        'Pärast minutit: kas asja ajades on parem helistada või kirjutada?',
        'Mis on sinu arvates asjaajamisel kõige raskem?',
        'Kas Eestis on asju lihtsam ajada kui riigis, mida sa hästi tead? Miks?',
        'Mida soovitaksid inimesele, kes on alles Eestisse kolinud?',
      ], [60, 90]), { task: 'S02', harno: 'S1', fluency: true }),
      'Mooduli külma ülesande (tunni b1b2-016 algus, 016_d_cold) päris paralleel: samad tingimused — väide, vastus kohe, 1 minut, ilma ettevalmistuse, kaardi ja abifraasideta —, uus väide ja teine mure (mitte sama, millest õppija rääkis tunnis 016). Ära aita ega paranda. Küsimused 3–6 esita alles pärast minutit (eksamineerija küsimusteringi kordamine, nagu Harno S1); hinnatakse minutit. Hinda kohe juhendiga 020_t_coldrubric (samad read nagu tunni 016 märkmetes). Võta välja tunni 016 märkmed ja võrdle: kas mure on selge, kas on tehtud ja tegemata sammud, kas õppija ütleb, kelle poole pöördus, mitu sidendit ja kas 016 korduvad vead (sihitis, tegevusnimi, rektsioon) on kadunud. Ütle õppijale üks asi, mis on kasvanud, ja üks, mida järgmises moodulis harjutada.'),
      teach(B.rubric('020_t_coldrubric', 'Sõnavõtu hindamine (10 punkti).', 'Iga rida 0–2 punkti: 0 — ei ole, 1 — osaliselt, 2 — jah.', [
        'Seisukoht väitele kohe ja mure on kuulajale selge (0–2).',
        'Sammud: mis on tehtud ja mis jäi tegemata, sihitis õiges vormis (0–2).',
        'Kelle poole pöördus ja mida peab veel tegema: rektsioon ja tegevusnimi (0–2).',
        'Sidusus: sidendid (kõigepealt, siis, kuid, seepärast), jutt kestab umbes minuti (0–2).',
        'Keel: tunni 016 korduvad vead on kadunud või harvemad (0–2).',
      ]), 'Sõnavõtu juhend (5 rida × 0–2 = 10 punkti) — samad tunnused, mida märkisid tunni 016 külmas ülesandes; nii on algus ja lõpp võrreldavad. Kanna summa üldjuhendisse 020_t_rubric (Sõnavõtt … / 10).'),
      teach(patch(tag(B.rolecards('020_t_feedback', 'Rääkimine 2: arutelu argumendikaartidega.', 'Lugege oma kaarti ja öelge alguses oma arvamus. Arutage siis 4 minutit ja jõudke ühise seisukohani.',
        'Kaart A (poolt). Teema: kas gümnaasiumis peaks olema kohustuslik vabatahtlik töö? Argumendid: noored saavad päris kogemuse; paljud leiavad endale hobi; kogukond saab abi. Lisa oma näide.', 'Kaart B (vastu). Teema: kas gümnaasiumis peaks olema kohustuslik vabatahtlik töö? Argumendid: vabatahtlik töö ei saa olla kohustuslik; noortel on niigi palju koormust; kasu on ainult siis, kui huvi on päris. Lisa oma näide.',
        ['Minu arvates…', 'Näiteks minu tuttav…', 'Ma saan aru, aga…'], ['Ma ei ole päris nõus, sest…', 'Teisalt…', 'Kas võiksime kokku leppida, et…?']), { task: 'S17', harno: 'S2' }), {
        roleA: 'Kaart A (poolt). Teema: kas gümnaasiumis peaks olema kohustuslik vabatahtlik töö? Märksõnad, ehita neist ise argument ja too näide: 1) päris kogemus — töö; 2) hobi — uus huvi; 3) kogukond — abi.',
        roleB: 'Kaart B (vastu). Teema: kas gümnaasiumis peaks olema kohustuslik vabatahtlik töö? Märksõnad, ehita neist ise argument ja too näide: 1) kohustus — mitte vabatahtlik; 2) koormus — eksamid; 3) huvi — ainult päris.',
      }), 'Üks-ühele: õpetaja on paariline ja võtab poole, mida õpilane ei valinud. Arutelu kestab kuni 4 minutit; õpetaja reageerib argumentidele, esitab ühe vastuargumendi ja aitab jõuda ühise seisukohani. Hinda pärast arutelu 15 punkti skaalal.'),
      teach(patch(B.rubric('020_t_rubric', 'Hindamine (Harno B2 vorm).', 'Märgi, mis on täidetud.', ['Kaebus: mis juhtus, nõue ja lisad, sobiv pöördumine ja toon, umbes 140 sõna (10 punkti).', 'Arutlus: poolt- ja vastuargumendid, näited ja järeldus, umbes 180 sõna (15 punkti).', 'Sõnavõtt: mure, tehtud ja tegemata sammud ning abi 1 minutiga, vastus küsimusele (10 punkti).', 'Arutelu: põhjendasin, reageerisin paarilisele, jõudsime kokkuleppele (15 punkti).']), { items: ['Kaebus: mis juhtus, nõue, lisad, sobiv toon … / 10', 'Arutlus: argumendid, näited, järeldus … / 15', 'Sõnavõtt (juhend 020_t_coldrubric) … / 10', 'Arutelu: põhjendused, reageerimine, kokkulepe … / 15', 'Kirjutamine … / 25, rääkimine … / 25 · Harno: sooritatud alates 60 % (15). KeeleSepp: eksamiks valmis 70 % (18), tunnistus 80 % (20). Ükski osa ei tohi olla 0 punkti.', 'Võrdle oma sõnavõttu tunni 16 külma algusega: mis on kasvanud?'].join('\n') }), 'Üks-ühele: õpetaja täidab hindamise kohe pärast kirjutamist ja rääkimist ning arutab punktid õpilasega läbi: üks tugevus ja üks asi, mida harjutada.'),
      hide(B.selfcheck('020_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, arutlus 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.', 'Ma tean, mida enne B1+ mooduleid korrata.'], 'B1 alus valmis'), 'the mock\'s points and thresholds are in the rubric 020_t_rubric (one score block, no near-empty last page)'),
    ],
  },
}, {
  'b1b2-016': 'KIRJ R→W', 'b1b2-017': 'PROB L→S', 'b1b2-018': 'RÄÄK R→S', 'b1b2-019': 'PROJ L→W', 'b1b2-020': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
