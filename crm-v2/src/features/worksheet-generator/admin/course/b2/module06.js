// B2 course (B1 → B2 roadmap), module 6 „Tööelu” (b1b2-026…030), stage B2-.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) AND methodology v6
// (docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) — the v6 retrofit of 2026-12-01 on the pattern of
// b2/module01.js … module05.js. On the v3 station engine with the v4 task formats: one real communicative outcome a
// lesson, ONE input, ≤ 4 / 4 / 5 blocks a sheet and ≤ 14 a lesson, a 75-min core in 4 stations.
// A themed module (MODULE.theme 'work', §7.3): every lesson is about work with its own sub-topic, and a learner without a
// job always has a real alternative (a summer job, volunteering, the course group, a flatmate).
//   Avasta  (4): station 1 — 026 the module's COLD TASK (a 1-minute talk without help; its true parallel is 030_t_cold),
//                027–029 the 5-min „Parandatud versioon” of the previous lesson's draft (data.revisionOf, v6 G16; the
//                warm-up statements 027/028/029_d_talk hidden, the statement is the teacher's opening question); station 2
//                the words (10 + 3 review words, data.review, v6 G18), one scheme and the ONE input — listening ~3.5 min
//                with 2 voices and 10 items (026, 028; data.source „KeeleSepp õppesaade”) or reading 450–550 words with 3
//                inference questions (027 a contract with a law checklist, 029 an article on turning a hobby into a business).
//   Harjuta (4): the rule box (one L1 line „Vene keeles …”; bold only the forms the form task produces, v6 G15), ONE form
//                task in a coherent text without a bank (026 cover letter, 027 corrected contract, 028 letter to the
//                manager, 029 one-page plan; the hint never is the answer), the pronunciation corner („Hääldusnurk”: 026
//                stress on the first syllable, 027 õ ä ö ü, 028 calm intonation, 029 long sounds) and the 10-min DRAFT of
//                the home text in class (v6 G16). The second form task and the register table went to the Harjuta
//                practice engine. The order of the three varies (final shape V1/V2).
//   Kasuta  (5): the main task — four types, one each (v6 G17): 026 interview (a real job ad, hidden news), 027 mediation
//                (plain-language advice to a friend before signing, hidden oral promise), 028 infogap (a worry without
//                blame, hidden reason and counter-claim), 029 presentation (a 2-min pitch to a bank officer, hidden
//                competitor) — each with an „Abikaart” and a „Lisaväljakutse” (data.support / data.stretch, v6 G24); the
//                EXIT 30 s of speech (v6 G14); the self-check with 3 criteria rated 0–1–2 and one own sentence; the home text
//                (finish the draft, „Harjuta → moodul 6”, the 1-min voice message); the analytic Harno B2 rubric.
//   026 quest    „Kellena sa end viie aasta pärast näed?”        job-search    radio „Rääkige endast”, 2 voices   -na / -ks in verb government   interview
//   027 facts    „Kas sa kirjutaksid sellele lepingule alla?”    rights        reading: a contract + law checklist  contract language            mediation
//   028 infogap  „Kolleeg hilineb jälle — kuidas sellest rääkida?”  colleagues  radio „Meeskond”, 2 voices        fact, not blame               infogap
//   029 project  „Kas sinu oskusest saaks väike äri?”             own-business  reading „Hobist äriks”               plan and condition           presentation
//   030 exam     Module control: one sheet, 45 min, reading + speaking, 28 points (R 16 = 8 + 8; S 12 = six descriptor
//                rows × 0–2), „ükski osa ei tohi olla 0 punkti”. v6 G20: part 2 is the gaps block 030_d_parab (the table
//                030_d_para hidden: a table was not scored as 8 items), the warm-up question of 030_d_read went (0 points
//                inside a scored part), the speaking rubric is 030_t_rubricb (030_t_rubric hidden); 030_t_cold is the true
//                parallel of the cold task 026_d_cold (2 minutes to think, 1 minute, no phrases, a new statement).
// Real network (v6 G25): 026_t_cover carries the media log „Minu eesti keele võrgustik” (a job ad or news item read in
// Estonian this month), 029_t_essay the peer exchange (a classmate answers); the link task is in 026_t_interview and
// 026_t_cover (https://www.tootukassa.ee). Texts are adapted learning texts without exact statistics („KeeleSepp
// õppetekst”, owner 2026-11-25); no story cast, no dictation, no „Kas teadsid?”. Module 1 (003, 004) already had the
// four-day week and studying next to work: neither comes back here.
// Kept: lesson ids, the four lesson topics, sub-topics and formats, the goal keys g_read / g_notice / g_use
// (b2/lessonGoals.js). Removed blocks stay in the file as hide(block, why) (blocks.js): off every sheet, ids and learners'
// answers kept; their closed drills still feed the Harjuta practice engine (practice/engine/extract.js), with their old
// explanations (OLD_WHY, the v4 EXPLAIN map). Audio: no mp3 was changed or removed and no recording text changed.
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
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 6. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// the home voice message of v5 (§3): one line at the end of the home writing (a learner who cannot record says it in class)
const VOICE_HOME = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';

// ---- v6 helpers (the same mechanisms as b2/module01.js … module05.js and b2/module11.js … b2/module16.js) -----------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 027–029 (replaces the warm-up statement, not an extra block)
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
// the pronunciation corner („Hääldusnurk”, ≈ 5 min, one focus: välted, vokaalid, rõhk, intonatsioon)
const voiceCorner = (id, title, instruction, lines, focus, note) => {
  const b = B.speaking(id, `Hääldusnurk: ${title}`, instruction, lines, [60, 90], '', 'g_notice');
  return teach(purpose(tag({ ...b, data: { ...b.data, pronunciation: focus } }, { task: 'G01' }), 'Sinu eesti keel kõlab selgemalt ja kuulaja saab sinust kohe aru.'), note);
};
// G25: the module's peer exchange (a classmate reads the product and answers) and media log („Minu eesti keele võrgustik”)
const peerReply = (b) => ({ ...b, data: { ...b.data, peerReply: 'Kursusekaaslane loeb teksti ja vastab: kaks tähte (mis oli hea), üks soov ja üks vastuargument.', realAddressee: 'kursusekaaslane' } });
const mediaLog = (b) => ({ ...b, data: { ...b.data, mediaLog: true } });
// av-know: a learning recording names its source (the transcript and its mp3 stay unchanged)
const withSource = (b, source) => ({ ...b, data: { ...b.data, source } });
// the self-check stays directly under the tasks it rates (courseSheet.js lessonOrder)
const keepPlace = (b) => ({ ...b, data: { ...b.data, keepPlace: true } });
// two blocks side by side on one row (the sheet's page balance)
const half = (b) => ({ ...b, width: 'half', span: 6 });
// the home text with the 1-min voice message (v5 §3, v4Tasks.test.js) and the Harjuta link (v6 G18)
const HOME_REC = 'Salvesta 1-minutiline häälsõnum.';
const HARJUTA = 'Harjuta → moodul 6.';

// why a block left the sheet (v5 §4)
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_DRILL = 'closed drill / exit gaps → Harjuta (v5 §4: drills off the lesson sheet)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home task is the writing on the sheet with its 1-min voice message (v5 §3)';
const CUT_HOOK = 'v5: station 1 is one statement the learner answers at once (5 min); the hook text and the talk merged';
const CUT_STATS = 'exact statistics (owner 2026-11-25: adapted texts, no exact numbers) and a second input';
const CUT_TIP = '„Kas teadsid?” (v5 §4: cut unless the task uses it)';
const CUT_SHORT = 'a short clip or text below B2 as the input (audit 2026-11-25): replaced by the lesson\'s one input';
const CUT_OLDTASK = 'v4 task replaced by the v5 task of the same station (new id, other block type)';
const CUT_CONTROL = 'control is one sheet ≤ 10 blocks, reading + speaking (v5 §5)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 027–029 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds one form task, the pronunciation corner and the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';
const CUT_V6_PARA = 'v6 G20: a table is not scored as 8 closed items; the same statements and keys are the gaps block 030_d_parab (one letter a gap)';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 1–5, 17 and 18)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (käänded, sõnajärg sidendi järel, kuigi-lause, tingiv kõneviis, olev ja saav kääne) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
// short: the one-line descriptors (the same four criteria), where the full ones would leave the self-check alone on a page
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample, short = false) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno B2): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Sama juhendiga kontrollid oma teksti enne saatmist.', criteria: B2_WRITING.map(([name, hint], i) => ({ name, max: 3, hint: short ? B2_WRITING_SHORT[i] : hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// a home text is written at home: fewer lines on the sheet, so the sheet ends on a full page
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// a kept block with a changed field (instruction, title, questions …)
const patch = (b, data) => ({ ...b, data: { ...b.data, ...data } });
// an exam part header carries the goal of its part: b2/lessonGoals.test.js asks every non-text block of a B2 sheet for one
// of the lesson's goals, and the header has none of its own (B.examPart: goal '')
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

// theme: a themed module gives every lesson its theme's topic, each with its own sub-topic (§7.3, v4Tasks.test.js)
export const MODULE = { id: 'b1b2-module-06', course: 'b2', title: 'Tööelu', level: 'B2-', design: 'v3-stations', template: 'v4', theme: 'work' };

// the explanations of the hidden blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  '026_d_read': [
    '1. lõik: töötuse määr oli 2026. aasta kolmandas kvartalis 7,9 protsenti (Statistikaamet).',
    '2. lõik: karjäärinõustamine on tasuta kõigile, „ka pensioniealistele”.',
    '2. lõik: „Paljud töökohad täidetakse aga tuttavate kaudu, enne kui kuulutus üldse ilmub.”',
    '3. lõik: töökogemus kirjutatakse „alates viimasest töökohast”.',
    '3. lõik: ka „kodus lähedase eest hoolitsemine on kogemus, mida võib kirja panna”.',
    '4. lõik: „Pärast vestlust tasub küsida, millal otsus tehakse.”',
  ],
  '026_p_paths': [
    'Oksana: „töötasin poes müüjana” — amet, olev kääne -na.',
    'Oksana: „sain vahetuse vanemaks” — muutus, saav kääne -ks.',
    'Oksana: „tahaksin saada laoplaneerijaks” — eesmärk, -ks.',
    'Kevin: „olin muuseumis giidina” — roll, -na.',
    'Kevin: „tegin vabatahtlikuna toidupangas tööd” — roll, -na.',
    'Valentina: „töötasin raamatupidajana” — amet, -na.',
    'Valentina: „käin … raamatukogus abilisena” — roll, -na.',
  ],
  '026_t_exit': [
    'töötama kellena → olev kääne; kraanajuht → kraanajuhi → kraanajuhina.',
    'saama kelleks → saav kääne: laojuhatajaks.',
    'töötama kellena → õde → õe (omastav) → õena.',
  ],
  '027_d_vote': [
    'Jurist: „Seaduse järgi kestab katseaeg kuni neli kuud.” (töölepingu seadus § 6)',
    'Jurist: „Põhipuhkus on kakskümmend kaheksa kalendripäeva aastas.” (§ 55)',
    'Jurist: „Esimese kolme päeva eest hüvitist ei maksta.”',
    'Jurist: rahas „maksab tööandja poolteist korda tavalise tunnitasu” (§ 44).',
    'Jurist: „Palk tuleb maksta vähemalt kord kuus” (§ 33).',
  ],
  '027_d_radio': [
    'Jurist: „etteteatamise aeg vähemalt viisteist päeva” (§ 96).',
    'Jurist: „Rohkem võib kokku leppida, vähem mitte.”',
    'Jurist: „Neljandast kaheksanda päevani maksab tööandja.”',
    'Jurist: „alates üheksandast päevast tervisekassa”.',
    'Jurist: „Hüvitis on seitsekümmend protsenti keskmisest töötasust.”',
    'Jurist: „Ümbrikupalga pealt ei maksta makse.”',
    'Jurist: „Tööinspektsiooni juristid nõustavad tasuta.”',
  ],
  '027_p_offers': [
    '1200 > 1100 → keskvõrre + kui: suurem kui.',
    '4 < 6 kuud → lühike → lühem; neli kuud vastab seadusele.',
    'Võrdsus: sama + algvorm: sama pikk.',
    '„harva” on vähem kui „iga nädal”: palju → vähe → vähem kui.',
    'eelistama mida millele → alaleütlev, mitmus: öövahetustele.',
    'lähedal → lähemal (kus? keskvõrre).',
    'Kord kuus on tihemini kui kord kahe kuu jooksul: sageli → sagedamini kui.',
    'Kolmest kõige lühem → ülivõrre: kõige lühem (või lühim).',
  ],
  '027_t_check': [
    '40 tundi nädalas on täistööaeg (töölepingu seadus § 43).',
    'Katseaeg on kuni neli kuud; kuus kuud on liiga pikk (§ 6).',
    'Palgapäev on vähemalt kord kuus (§ 33).',
    'Põhipuhkus on 28 kalendripäeva, mitte 21 (§ 55).',
    'Ületunde võib hüvitada vaba ajaga samas ulatuses (§ 44).',
    'Lepinguta sularaha on ümbrikupalk: makse ei maksta, haigushüvitis ja pension kannatavad.',
  ],
  '027_t_exit': [
    'lühike → keskvõrre lühem + kui.',
    'eelistama mida millele → alaleütlev: lisatasule.',
    'pikk → keskvõrre pikem + kui.',
  ],
  '028_d_facts': [
    '„alati” üldistab ja hindab inimest — süüdistus.',
    'Kellaaeg ja päev, mida saab kontrollida — fakt.',
    '„kunagi” üldistab — süüdistus.',
    'Kolm päeva ja kellaaeg — fakt.',
    'Räägib teise inimese mõtetest („sind ei huvita”) — süüdistus.',
    'Bussigraafiku muutus on kontrollitav — fakt.',
  ],
  '028_p_better': [
    'Fakt (sel nädalal, kolm korda) ilma „kunagi” ja hinnanguta.',
    'Fakt: tähtaeg ja kaust, mitte arvamus teise huvidest.',
    'Roll → olev kääne: vahetuse vanemana (mitte -ks ega algvorm).',
    'Mina-sõnum: minu raskus, mitte „sa karjud”.',
    'Ettepanek tingivas kõneviisis: Kas me saaksime …?',
    'Roll → olev kääne: sõbrana, töötajana.',
  ],
  '028_t_exit': [
    'Roll (kellena räägin?) → olev kääne: kolleegina.',
    'Roll (kellena?) → töötajana.',
    'valiti kelleks (muutus) → saav kääne: vanemaks.',
  ],
  '029_d_baker': [
    'Tatjana: „Kuus aastat tagasi olin lapsega kodus ja küpsetasin … torte.”',
    'Vale: „Alguses avasin ettevõtluskonto”, FIE-ks registreeris ta hiljem.',
    'Tatjana: „pank kannab kakskümmend protsenti ise maksuametile”.',
    'Vale: „teiselt poolt ei saa kulusid maha arvata”.',
    'Vale: „kõik käis ühe päevaga”.',
    'Tatjana: „Alustage väikselt … küsige julgelt raha.”',
  ],
  '029_d_who': [
    'Väike tulu, kulusid peaaegu pole → ettevõtluskonto on kõige lihtsam.',
    'Väike tulu ja vähe kulusid → ettevõtluskonto.',
    'Suured kulud tuleb maha arvata → FIE.',
    'Üle 40 000 euro aastas → tuleb end registreerida ettevõtjaks (FIE).',
    'Kulusid ei ole, tulu on väike → ettevõtluskonto.',
    'Kallid materjalid = suured kulud → FIE, et need maha arvata.',
  ],
  '029_p_listen': [
    'Tatjana ütles: „Ühelt poolt jah, teiselt poolt ei saa …” — pärast „teiselt poolt” tegusõna teisel kohal.',
    'Kui-lause järel tuleb tegusõna: „… läks ettevõtluskonto …”.',
    'Kuigi-lause järel ei ole „aga”: „…, kuigi raamatupidamisega on rohkem tööd”.',
    '„Samas tuleb meeles pidada” — pärast „samas” tegusõna teisel kohal.',
    '„Kuigi …, ma siiski ei loobunud” — kuigi + siiski, ilma „aga”-ta.',
    'Tatjana: „Alustage väikselt … küsige julgelt raha.”',
  ],
  '029_t_exit': [
    'Paar: ühelt poolt … teiselt poolt.',
    'kuigi + kõrvallause (vastandus), siis pealause.',
    'siiski = vaatamata sellele; järgneb tegusõna: ei loobunud.',
  ],
  '030_d_cloze': [
    'Kelle ametikohale? → omastav: klienditeenindaja.',
    'töötama kellena → olev kääne: vahetuse vanemana.',
    'Eluaeg (= kui olin noor) → noorena.',
    'Võrdlus „… kui kõrgem palk” → keskvõrre: tähtsam.',
    'eelistama mida → osastav: hommikust (vahetust).',
    'Vastandus kõrvallausega → kuigi (koma, ilma „aga”-ta).',
    'Ülivõrre: kõige suurem.',
    'saama kelleks → saav kääne: osakonna juhiks.',
    'Kaassõna pärast → omastav: kahe nädala pärast.',
    'Kui-lause: leiate (teie, tingimus tulevikus).',
  ],
  '030_d_bank': [
    'Närvis → miks: varem ainult laos, kliente polnud.',
    'Kolleegid → kuidas nad olid ja mis jäi meelde.',
    'Kliendid küsisid → ta ei teadnud vastuseid.',
    'Väike tüli → mida kolleeg ütles.',
    'Rääkis rahulikult → mis selgus.',
    'Kindel tunne → kolleegist sai õpetaja. Üle jääb lahkumine, mis ei sobi loo lõpuga.',
  ],
  '030_p_fix': [
    'töötama kellena → olev kääne: vahetuse vanemana.',
    'saama kelleks → saav kääne: raamatupidajaks.',
    'Keskvõrre + kui, mitte „nagu”.',
    'eelistama mida → osastav: kirjalikku lepingut.',
    'Pärast „ühelt poolt” tegusõna teisel kohal: on see.',
    'kuigi-lause järel pole „aga” vaja.',
  ],
  '030_p_trans': [
    '„Kui ma olin noor” = noorena; tegusõna teisel kohal: töötasin.',
    'Roll → uue töötajana; eitus teisel kohal: ei tea ma.',
    'tähtsam kui: keskvõrre + kui.',
    'Viisakas ettepanek: tingiv kõneviis saaksime.',
    'kuigi + kõrvallause, koma; pealauses tegusõna ees.',
    'eelistama mida (osastav) millele (alaleütlev): paindlikku tööaega kõrgele palgale.',
  ],
  '030_p_notes': [
    'Teade 1: vahetus algab varem, „sest saabub kaks veokit”.',
    'Teade 1: „Lõunapaus on tavalisel ajal kell kaksteist.”',
    'Teade 2: „kaasa võta oma arvuti või telefon”.',
    'Teade 3: „Oma soovid kirjuta juhatajale reedeks.”',
    'Teade 4: telefon töötab „esmaspäevast reedeni kella üheksast kolmeni”.',
    'Teade 4: „nõustamine on tasuta”.',
  ],
  '030_p_listen': [
    'Signe: „Viimasel ajal tuleb rohkem ka pensionäre.”',
    'Signe: „ta planeeris pere eelarvet”.',
    'Signe: „Liiga pikk CV.”',
    'Signe: „Hea CV on üks-kaks lehekülge.”',
    'Signe: „töökogemus algab viimasest kohast”.',
    'Signe: „Vastus võiks kesta umbes kaks minutit.”',
    'Signe: „Rääkige tuttavatele.”',
    'Signe: vabatahtlik töö „annab kogemuse ja uusi tuttavaid”.',
    'Signe: „tasuta kõigile, ka neile, kes praegu töötavad”.',
  ],
  '030_p_tf': [
    'Vale: tuleb ka viiekümneseid ja pensionäre.',
    'Õige: „viiekümneseid, kes on töö kaotanud või tahavad ametit vahetada”.',
    'Vale: ta alustab küsimusest, mida inimene on teinud.',
    'Õige: „Ma olin ainult kodus lastega” — inimene ei pea seda kogemuseks.',
    'Õige: „Tööandja vaatab seda alguses vaid mõne minuti.”',
    'Vale: rääkida tuleb, kellena oled töötanud, mida oskad ja miks see koht huvitab.',
    'Õige: „paljud kohad täidetakse enne, kui kuulutus ilmub”.',
    'Vale: „tasuta kõigile, ka neile, kes praegu töötavad”.',
  ],
};

export const LESSONS = withShapes({
  'b1b2-026': {
    title: 'Kellena sa end viie aasta pärast näed?',
    phases: grammar('Kordamine: olev ja saav kääne (töötan müüjana, tahan saada meistriks) · B2: -na ja -ks tegusõna rektsioonis — pidama mida milleks (pean seda oluliseks), osutuma / kujunema milleks, valima kelleks; nägema end kellena, võtma tööle kellena, tunduma millisena; viiekümneselt, esimesena'),
    format: 'quest',
    topic: 'work',
    subtopic: 'job-search',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest töövestlusest ja järeldan nõustaja hoiaku, vastan töövestlusel küsimusele „Rääkige endast” konkreetse näitega ja kirjutan päris kuulutusele umbes 140-sõnalise kaaskirja.',
    teacherPage: {
      goal: 'Холодная задача устно, радио о собеседовании, -na / -ks при глаголах (pidama milleks, nägema end kellena), собеседование со скрытой информацией; дома письмо 140 слов к настоящей вакансии.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; радио — один раз и вопросы 1–7; станция 3 — правило и письмо с пропусками, черновик 5 мин; собеседование без вашего второго вопроса.',
      hook: '«Väide: hea töö on see, mis maksab hästi.» Ученик думает 2 минуты (можно заметки) и говорит 1 минуту: согласен ли, причина, пример из жизни, что ответил бы несогласный. Это холодная задача модуля (речь; модуль 5 мерил письмо): не помогайте, фраз не давайте, не исправляйте. Запишите заметки — в уроке 030 ученик говорит параллельную задачу в тех же условиях.',
      plan: [
        '0–5: станция 1 — холодная задача: 2 минуты подумать, 1 минута речи без помощи; ваши заметки сохраните до 030',
        '5–25: станция 2 — 10 слов + 3 слова повторения: kogemus, vastutama, vabatahtlik (2 мин), схема «Rääkige endast» в 4 шага и картинка (3 мин), радио дважды (8 мин), 10 вопросов, из них 3 на вывод (7 мин)',
        '25–49: станция 3 — -na / -ks одной строкой и B2-шаг: pidama milleks, osutuma, nägema end kellena (4 мин); сопроводительное письмо с 8 пропусками без банка (5 мин); уголок произношения: ударение на первом слоге (5 мин); черновик сопроводительного письма в классе (10 мин)',
        '49–70: станция 4 — собеседование по настоящему объявлению (Töötukassa): 3 мин заметки, 1–2 минуты + ваши вопросы и скрытая информация (8–10 мин), карточка поддержки по желанию; выход: 30 секунд о себе в 4 шага (3 мин); самопроверка (3 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить сопроводительное письмо (130–150 слов) + 3 строки «Minu eesti keele võrgustik», голосовое 1 мин, Harjuta → moodul 6',
        'Kui aega jääb (75–90): игра «три трудных вопроса» (почему ушли с прошлой работы, ваша слабая сторона, почему именно вы) — 30 секунд подумать, 1 минута ответа',
      ],
      sources: 'Радио «Tööelu tund» — учебный текст KeeleSepp (ведущий Toomas и консультант Kristi вымышлены), без статистики. Факт: карьерное консультирование Töötukassa бесплатно для всех (работающих, ищущих, учащихся, пенсионеров). Задание со ссылкой: портал вакансий Töötukassa (https://www.tootukassa.ee) или любой другой настоящий портал.',
      groups: 'Холодная задача — каждый сам. Радио — каждый сам, вопросы на вывод сравнивают в паре. Собеседование: пары «кандидат — работодатель», карточку работодателя даёте вы; в 1:1 работодатель — вы.',
      errors: [
        '«Ma pean seda oluline» → «Ma pean seda oluliseks» (pidama mida milleks — saav kääne).',
        '«Näen end juhiks» → «Näen end juhina» (nägema end kellena — olev kääne); но «tahan saada juhiks».',
        '«Mind võeti tööle praktikantina» → «praktikandina» (-na от родительного: praktikant → praktikandi).',
        '«Kui ma olin viiskümmend …» → короче по-B2: «Viiekümneselt …», «Lapsena …».',
      ],
      notes: [
        'Холодная задача — исходная точка модуля по речи. Отметьте: позиция в первом предложении, причина с примером, контраргумент, связки, 2–3 повторяющиеся ошибки. В 030 ученик говорит параллельную задачу (030_t_cold) в тех же условиях, вы сравниваете.',
        '-na / -ks (B1) — повтор одной строкой. Цель B2 — управление глаголов, на котором держится язык CV и собеседования: pean seda oluliseks, kursus osutus kasulikuks, vabatahtlik töö kujunes ametiks, näen end juhina, mind võeti tööle praktikandina; прилагательное согласуется (pean seda heaks mõtteks).',
        'Ученик без работы: летняя работа, волонтёрство, уход за близкими, учёба — тоже опыт («Kodus lapsevanemana korraldasin …»). Обратная связь, 2–3 цели: конкретный пример вместо общих слов; -na / -ks после глагола; спокойный ответ на сомнение работодателя.',
      ],
    },
    discover: [
      station(inLesson(teach(tag(purpose(B.speaking('026_d_cold', 'Külm algus: üks minut ilma abita.', 'Kas oled nõus? „Hea töö on see, mis maksab hästi.” Mõtle kaks minutit, märkmeid võib teha. Siis räägi üks minut ilma valmis fraasideta.', [
        'Kas oled väitega nõus, osaliselt nõus või ei ole nõus?',
        'Mis on sinu peamine põhjus? Too üks näide oma elust.',
        'Mida ütleks keegi, kes arvab teisiti, ja mida sina talle vastaksid?',
      ], [60, 90]), 'Õpetaja paneb kirja, kuidas sa praegu räägid; mooduli kontrollis räägid samadel tingimustel uuest väitest ja võrdlete.'), { task: 'S16', fluency: true }),
      'Mooduli külm ülesanne (algtase), 5 minutit, suuliselt (moodul 5 mõõtis kirjutamist, moodul 6 mõõdab rääkimist). Ära aita, ära anna fraase ega paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu sidendit (seetõttu, samas …) ja 2–3 korduvat viga. Hoia märkmed alles: tunnis b1b2-030 räägib õppija paralleelse ülesande samades tingimustes (kontrolli rääkimise 1. osa) ja te võrdlete. Üks-ühele: sina oled kuulaja; pärast kõnet küsi ainult „Miks?”.')), 1, 5),
      station(withReview(tag(B.vocab('026_d_vocab', 'Tunni sõnad.', ['kandideerima — подавать заявку на должность', 'ametikoht — должность', 'tööandja — работодатель', 'töökogemus — опыт работы', 'karjäärinõustaja — карьерный консультант', 'kaaskiri — сопроводительное письмо', 'töövestlus — собеседование', 'konkreetne — конкретный', 'pidama (milleks) — считать (чем)', 'osutuma (milleks) — оказаться (чем)']), { topic: ['kaaskiri', 'karjäärinõustaja', 'töökogemus', 'töövestlus'] }), ['kogemus', 'vastutama', 'vabatahtlik']), 2, 20),
      purpose(B.diagram('026_d_scheme', 'flow', { title: 'Skeem: „Rääkige endast” nelja sammuga.', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, millist sammu nõustaja kõige rohkem rõhutab ja millise näite ta iga sammu kohta toob.', nodes: 'Kes ma praegu olen (üks lause): Töötan viiendat aastat laos vahetuse vanemana.\nKonkreetne näide (-na): Vahetuse vanemana vastutasin selle eest, et kaup läks õigel ajal välja.\nMiks just see koht: Pean klienditeenindust oluliseks ja teie meeskond on mulle tuttav.\nKelleks tahan saada (-ks): Viie aasta pärast tahaksin saada laoplaneerijaks.' }, 'full', 'g_read'), 'Skeem aitab sul kahe minutiga öelda endast just seda, mida tööandja kuulda tahab.'),
      why(teach(tag(withSource(purpose(B.examListen('026_d_listen', 'Kuulamine: raadiosaade „Rääkige endast”.', 'Raadiosaates „Tööelu tund” räägib saatejuht karjäärinõustajaga, kuidas töövestlusel endast rääkida. Loe enne küsimused läbi. Kuula saadet kaks korda ja vali igale küsimusele õige vastus.', 'choice', [
        'Toomas: Tere! Saates „Tööelu tund” räägime täna küsimusest, mida kardavad paljud tööotsijad: „Rääkige endast.” Stuudios on karjäärinõustaja Kristi. Kristi, miks see lihtne küsimus nii raske on?',
        'Kristi: Tere! Sellepärast, et see ei ole tegelikult küsimus, vaid kutse. Tööandja ei taha kuulda kogu elulugu sünnist alates. Ta tahab teada, kas sa sobid just sellele ametikohale. Paljud hakkavad aga rääkima koolist, kus nad kakskümmend aastat tagasi õppisid, ja kahe minuti pärast ei ole nad veel jõudnud praeguse ajani.',
        'Toomas: Kuidas siis paremini?',
        'Kristi: Ma soovitan nelja sammu. Kõigepealt ütle ühe lausega, kes sa praegu oled, näiteks: „Töötan viiendat aastat laos vahetuse vanemana.” Teiseks too üks konkreetne näide sellest, mida sa oskad. Mitte „ma olen täpne”, vaid „vahetuse vanemana vastutasin selle eest, et kaup läks iga päev õigel ajal välja”. Kolmandaks ütle, miks sind huvitab just see koht. Ja neljandaks, kelleks sa tahad saada. Kui see kõik mahub kahte minutisse, jääd tööandjale meelde.',
        'Toomas: Aga kui inimesel ei ole palju töökogemust? Näiteks ema, kes on mitu aastat lastega kodus olnud.',
        'Kristi: Siis tuleb küsida, mida ta nende aastate jooksul tegi. Tihti selgub, et ta planeeris pere eelarvet, korraldas lasteaias üritusi või aitas naabreid. Seda kõike võib pidada kogemuseks, ja tööandjad hindavad seda rohkem, kui arvatakse. Halvem on see, kui inimene ise peab oma kodus oldud aastaid kaotatud ajaks ja vabandab nende pärast.',
        'Toomas: Meile kirjutas kuulaja, kes on viiekümnene ja tahab ametit vahetada. Ta kardab, et teda ei võeta enam tööle.',
        'Kristi: Ma mõistan seda hirmu. Kuid kogemus ei ole koorem. Viiekümnene töötaja on sageli rahulikum ja tal on kogemusi, mida noorel ei ole. Oluline on näidata, et ta tahab õppida. Kui ta käib kursusel või õpib uut programmi, tasub seda kindlasti mainida. Mõni minu klient on just viiekümneselt leidnud töö, mida ta on terve elu teha tahtnud.',
        'Toomas: Kas töövestlusel võib ka ise küsida?',
        'Kristi: Peab isegi! Kui küsimusi ei ole, võib tööandja arvata, et see koht sind eriti ei huvita. Hea küsimus on näiteks: „Kuidas näeb välja teie meeskonna tavaline päev?” või „Mida peaks uus töötaja esimese kolme kuu jooksul selgeks saama?” Palga kohta võib samuti viisakalt küsida, kui kuulutuses seda ei ole.',
        'Toomas: Ja mis on kõige sagedasem viga?',
        'Kristi: Liiga üldised laused. „Mulle meeldib inimestega suhelda” ütlevad kõik. Kuid keegi ei unusta lauset „Laagrikasvatajana rahustasin kord maha kolmkümmend last, kui äike katkestas elektri.” Ja veel üks asi: ära räägi oma eelmisest tööandjast halvasti. See jätab mulje, et räägid kunagi samamoodi ka uuest.',
        'Toomas: Viimane küsimus: kuidas valmistuda?',
        'Kristi: Räägi oma vastus kodus valjusti läbi ja salvesta see telefoni. Kuula, kas seal on vähemalt üks konkreetne näide. Kui ei ole, lisa. Ja ära õpi teksti pähe: tööandja tahab vestelda inimesega, mitte kuulata ettekannet.',
        'Toomas: Aitäh, Kristi!',
      ], [
        ['Mida tahab tööandja Kristi sõnul küsimusega „Rääkige endast” tegelikult teada?', 'kas inimene sobib just sellele ametikohale', 'milline on inimese kogu elulugu', 'kus inimene koolis õppis'],
        ['Mis on Kristi nelja sammu esimene samm?', 'öelda ühe lausega, kes sa praegu oled', 'rääkida oma koolist ja haridusest', 'küsida kohe palga kohta'],
        ['Miks on lause „vahetuse vanemana vastutasin …” parem kui „ma olen täpne”?', 'see on konkreetne näide', 'see on lühem ja lihtsam', 'see kõlab ametlikumalt'],
        ['Mida soovitab Kristi emale, kes on mitu aastat lastega kodus olnud?', 'mõelda, mida ta tegi, ja pidada seda kogemuseks', 'neid aastaid vestlusel mitte mainida', 'vabandada pika pausi pärast'],
        ['Mis on Kristi sõnul viiekümnese tööotsija eelis?', 'ta on sageli rahulikum ja tal on rohkem kogemusi', 'ta võib küsida suuremat palka', 'tal ei ole enam vaja midagi õppida'],
        ['Miks peab kandideerija töövestlusel ka ise küsima?', 'muidu võib tööandja arvata, et koht teda ei huvita', 'muidu ei saa ta palka teada', 'tööandja nõuab alati kolme küsimust'],
        ['Millise küsimuse toob Kristi näiteks?', '„Kuidas näeb välja teie meeskonna tavaline päev?”', '„Kas ma võin kodus töötada?”', '„Kui pikk on teie puhkus?”'],
        ['Mida tahab Kristi öelda looga laagrikasvatajast ja äikesest?', 'konkreetne lugu jääb meelde paremini kui üldine lause', 'laagritöö on parem kogemus kui kontoritöö', 'tööandjad otsivad inimesi, kes ei karda äikest'],
        ['Mida vihjab Kristi, kui ta ütleb, et eelmisest tööandjast ei tasu halvasti rääkida?', 'uus tööandja võib karta, et temast räägitakse kunagi samamoodi', 'eelmine tööandja võib vestlusel kohal olla', 'halvasti rääkimine on seadusega keelatud'],
        ['Miks ei soovita Kristi vastust pähe õppida? Mida see ütleb tema hoiaku kohta?', 'talle on tähtis loomulik vestlus, mitte ettekanne', 'ta arvab, et ettevalmistus on mõttetu', 'ta usub, et tööandja vastust ei kuula'],
      ], 'g_read'), 'Kuuled, mida tööandja tegelikult küsib; kohe vastad sama küsimusele ise.'), 'KeeleSepp õppesaade „Tööelu tund” (raadiosaate vormis, kohandatud B2 tasemele)'), { voice: 'interview', task: 'L02', harno: 'L3' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist küsi pildi järgi: mis on selle mehe teekonna neli sammu ja kellena ta enne töötas? Õpilane loeb küsimused ja joonib alla võtmesõnad. Pärast: õpilane täidab suuliselt skeemi oma andmetega (kes olen, näide, miks see koht, kelleks tahan saada). Küsimused 8–10 on järeldusküsimused (nõustaja vihje ja hoiak): nõua põhjendust kuuldust. Saade on õppetekst, inimesed on välja mõeldud.'), [
        'Kristi: tööandja „tahab teada, kas sa sobid just sellele ametikohale”.',
        'Kristi: „Kõigepealt ütle ühe lausega, kes sa praegu oled.”',
        'Kristi: „Mitte „ma olen täpne”, vaid …” — konkreetne näide.',
        'Kristi: „Seda kõike võib pidada kogemuseks.”',
        'Kristi: viiekümnene töötaja „on sageli rahulikum ja tal on kogemusi, mida noorel ei ole”.',
        'Kristi: „Kui küsimusi ei ole, võib tööandja arvata, et see koht sind eriti ei huvita.”',
        'Kristi: „Kuidas näeb välja teie meeskonna tavaline päev?”',
        'Järeldus: üldist lauset „ütlevad kõik”, aga konkreetset lugu „keegi ei unusta”.',
        'Järeldus: halb jutt „jätab mulje, et räägid kunagi samamoodi ka uuest”.',
        'Järeldus: „tööandja tahab vestelda inimesega, mitte kuulata ettekannet”.',
      ]),
      hide(station(B.text('026_d_hook', 'Esimene töö', 'Mis oli sinu esimene töö või ülesanne, mille eest said palka või kiitust? Kellena sa siis töötasid? Ja kellena tahaksid töötada viie aasta pärast?'), 1, 15), CUT_HOOK),
      hide(inLesson(teach(tag(purpose(B.speaking('026_d_talk', 'Minu tee tööni.', 'Vasta ja too näide oma elust.', [
        'Kuidas sa oma praeguse töö, kooli või tegevuse leidsid?',
        'Mis on sinu jaoks hea töö ja miks?',
      ], [150, 210], ['Praegu töötan …na', 'Leidsin selle …']), 'Sinu kogemus on tunni esimene näide ja sinu CV algus.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt oma esimesest tööst. Ära paranda; lõpus ütle üks sõna, mida õpilane vajas. Kui õpilane ei tööta: „Kellena sa oled vabatahtlikult, suvel või kodus tegutsenud?” (lapsehoidja, abiline, vabatahtlik, hooldaja).')), 'v5: a 2.5–3.5-min talk with phrases; the cold task 026_d_cold (1 min, no help) opens the lesson'),
      hide(B.topicOpener('026_d_open', 'Moodul 6. Töö Eestis: kuidas leida ja kuidas hoida?', [
        'Töö ei ole ainult palk. Töö annab päevale rütmi, toob uusi tuttavaid ja aitab keelt harjutada. Samas ei ole töö leidmine alati lihtne. Statistikaameti andmetel oli 2026. aasta kolmandas kvartalis Eestis töötuse määr 7,9 protsenti. Tõenäoliselt on kõige raskem neil, kes otsivad esimest tööd, kes on pärast pikka pausi tööle naasmas või kes tahavad ametit vahetada. Seepärast on tööotsijal kasulik teada, mida ta juba oskab ja kuidas seda teistele näidata.',
        'Kuidas tööd leida? Enamik töökuulutusi on internetis: tööportaalides, firmade kodulehtedel ja töötukassa iseteeninduses. Paljud töökohad täidetakse aga tuttavate kaudu, enne kui kuulutus üldse ilmub. Seepärast tasub oma soovist rääkida sõpradele, endistele kolleegidele ja naabritele. Töökuulutuses on tavaliselt kirjas ametikoht, ülesanded, nõuded, tööaeg ja palk. Kui palka ei ole kirjas, võib seda töövestlusel julgelt küsida. Kes ei tea, kust alustada, võib pöörduda töötukassa poole. Töötukassa karjäärinõustamine on tasuta kõigile: töötutele ja töötavatele, õppijatele ja ka pensioniealistele.',
        'Kandideerimiseks on tavaliselt vaja CV-d ja kaaskirja. CV on lühike, enamasti üks või kaks lehekülge. Töökogemus kirjutatakse alates viimasest töökohast: aeg, ametikoht, tööandja ja peamised ülesanded. Kaaskirjas selgitad, miks just see töö sind huvitab ja mida sa tööandjale pakud. Ka vabatahtlik töö, suvetöö, praktika ja kodus lähedase eest hoolitsemine on kogemus, mida võib kirja panna. Kes on kasvatanud lapsi või hooldanud vanemaid, oskab sageli planeerida ja rahulikuks jääda. Hea CV on lühike ja aus: ära kirjuta oskust, mida sul ei ole, aga ära unusta ka seda, mida sa tõesti oskad.',
        'Kui kuulutus sobib, kutsutakse sind töövestlusele. Sageli on esimene küsimus „Rääkige endast”. Hea vastus kestab üks-kaks minutit: kes sa oled, kellena oled töötanud, mida oskad ja miks soovid just seda tööd. Vaevalt jääb tööandjale meelde lause „ma olen täpne”, seepärast tasub rääkida konkreetsete näidetega: mitte üldiselt, vaid „vahetuse vanemana vastutasin selle eest, et kaup läks õigel ajal välja”. Pärast vestlust tasub küsida, millal otsus tehakse, ja mõni päev hiljem viisakalt meelde tuletada, kui vastust ei ole tulnud.',
        'Selles moodulis käid tööelu tee algusest lõpuni: räägid oma kogemusest, kontrollid töölepingut, lahendad tüli kolleegiga ja kaalud, kas sinu oskusest saaks väike äri.',
      ], 'Statistikaamet, „Töötuse määr oli kolmandas kvartalis 7,9%” (2026); Eesti Töötukassa, karjäärinõustamine', [
        'Kas sa oled kunagi CV-d või kaaskirja kirjutanud? Mis oli kõige raskem?',
        'Kuidas otsitakse tööd sinu kodumaal teisiti kui Eestis?',
        'Mida peaks tegema inimene, kes on pool aastat tööd otsinud ja midagi ei leia?',
        'Millised ametid on sinu arvates kümne aasta pärast Eestis kõige otsitumad?',
      ]), CUT_STATS),
      hide(why(tag(purpose(B.table('026_d_read', 'Kontrollpunkt 1: kus ja kuidas tööd otsida?', 'Vasta igale küsimusele ühe-kahe sõnaga, nagu tekst ütleb.', 'Küsimus, Vastus', [
        'Naaber: „Kui suur oli Eestis töötuse määr 2026. aasta kolmandas kvartalis?” | [7,9 protsenti/7,9%/7,9 %/7,9]',
        'Pensionärist tuttav: „Kas töötukassa karjäärinõustamine on ka mulle tasuta?” | [jah/jah, kõigile/on]',
        'Õde: „Kuidas leida töökoht, mille kuulutust veel ei ole?” | [tuttavate kaudu/tuttavatelt/sõprade kaudu]',
        'Üliõpilane: „Millisest töökohast ma CV-s alustan?” | [viimasest/viimasest töökohast]',
        'Sõbranna: „Ma hoolitsesin kolm aastat kodus lapse eest. Kas võin selle CV-sse kirjutada?” | [jah/võib/jah, see on kogemus]',
        'Kolleeg: „Mida tasub pärast töövestlust küsida?” | [millal otsus tehakse/otsuse aega/millal otsustatakse]',
      ], 'g_read'), 'Inimesed sinu ümber küsivad töö otsimise kohta; nüüd vastad neile teksti järgi.'), { task: 'R15' }), OLD_WHY['026_d_read']), CUT_STATS),
    ],
    practice: [
      station(teach(B.notice('026_p_notice', 'Märka: kellena? milleks?', [
        'Saatest: vahetuse **vanemana** vastutasin … · Seda kõike võib pidada kogemuseks. · inimene peab oma aastaid kaotatud ajaks · viiekümneselt leidnud töö · laagrikasvatajana rahustasin …',
        'Kordamine (B1): kellena? olev kääne **-na** — roll, amet, eluaeg (töötan **müüjana**, lapsena) · kelleks? saav kääne **-ks** — muutus, eesmärk (tahan saada meistriks). Mõlemad omastavast: õde → õe → õena, praktikant → praktikandi → praktikandina.',
        'B2: tegusõna nõuab -ks — pidama mida milleks (pean seda **oluliseks**) · osutuma milleks (oskus osutus kõige **kasulikumaks**) · kujunema milleks (vabatahtlik töö kujunes ametiks) · saama kelleks (tahan saada **infospetsialistiks**).',
        'B2: tegusõna nõuab -na — nägema end kellena (näen end raamatukogu **töötajana**) · käima / tegutsema kellena (käisin raamatukogus **vabatahtlikuna**) · võtma tööle kellena (mind võeti tööle praktikandina) · tunduma millisena (töö tundus **võõrana**).',
        'B2: vanus ja järjekord — viiekümneselt = viiekümneaastasena · tulin tööle esimesena · omadussõna ühildub: pean seda heaks mõtteks, töötasin noore õpetajana.',
        'Vene keeles on mõlemal juhul творительный падеж („работал продавцом”, „считаю важным”), eesti keeles kaks käänet: roll -na (töötasin müüjana), muutus ja hinnang -ks (pean seda oluliseks, tahan saada juhiks).',
      ], 'full'), 'Kordamine ühe minutiga (töötan müüjana, tahan saada meistriks). Siis B2 samm: CV ja töövestluse keel seisab tegusõnade peal, mis nõuavad -na või -ks. Lase õpilasel leida saatest kolm lauset (pidada kogemuseks, peab kaotatud ajaks, vahetuse vanemana) ja öelda, mis tegusõna käänet nõuab. Rõhutatud on ainult vormid, mida õppija kohe kaaskirjas ise teeb.'), 3, 20),
      hide(why(purpose(B.gaps('026_p_forms', 'Kellena või milleks?', 'Kirjuta lünka sulgudes oleva sõna õige vorm. Mõtle, mida nõuab tegusõna: -na või -ks. Panka ei ole.', [
        'Pean meeskonnatööd oma töös kõige [olulisemaks]. (oluline, ülivõrre)',
        'Suvetöö muuseumis osutus lõpuks väga [kasulikuks]. (kasulik)',
        'Viie aasta pärast näen end oma meeskonna [juhina]. (juht)',
        'Mind võeti sellesse firmasse kaks aastat tagasi tööle [praktikandina]. (praktikant)',
        'Vabatahtlik töö toidupangas kujunes lõpuks minu [ametiks]. (amet)',
        'Kolleegid valisid ta eelmisel kuul ametiühingu [usaldusisikuks]. (usaldusisik)',
        'Uues kohas tundsin end esimestel nädalatel [külalisena]. (külaline)',
        'Ülesanne tundus alguses [keerulisena|keeruline], kuid nädala pärast sain sellega hakkama. (keeruline)',
        'Ta alustas uut ametit alles [viiekümneselt]. (viiskümmend aastat vana)',
        'Ma ei pea oma kodus oldud aastaid [kaotatud ajaks]. (kaotatud aeg)',
      ], '', 'full', 'g_notice'), 'Õige vorm teeb sinu CV ja töövestluse lause täpseks.'), [
        'pidama mida milleks → saav kääne, ülivõrre: kõige olulisemaks.',
        'osutuma milleks → saav kääne: kasulikuks.',
        'nägema end kellena → olev kääne: juhina (juht → juhi → juhina).',
        'võtma tööle kellena → olev kääne: praktikant → praktikandi → praktikandina.',
        'kujunema milleks → saav kääne: ametiks.',
        'valima kelleks → saav kääne: usaldusisik → usaldusisiku → usaldusisikuks.',
        'tundma end kellena → olev kääne: külaline → külalise → külalisena.',
        'tunduma millisena → olev kääne keerulisena (ka algvorm keeruline on õige).',
        'Vanus: viiekümneaastasena = viiekümneselt.',
        'pidama mida milleks → mõlemad sõnad saavas käändes: kaotatud ajaks.',
      ]), CUT_V6_FORM),
      voiceCorner('026_p_voice', 'rõhk esimesel silbil.', 'Kuula õpetajat ja loe järele. Rõhk jääb esimesele silbile ka pikas sõnas: müüjana, praktikandina.', [
        'Töötasin kaks aastat poes müüjana.',
        'Mind võeti tööle praktikandina.',
        'Pean klienditeenindust väga oluliseks.',
        'Viie aasta pärast tahaksin saada infospetsialistiks.',
      ], 'rõhk', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — rõhk. Eesti sõnas on rõhk esimesel silbil, ka siis, kui lõpp (-na, -ks, -kse) teeb sõna pikaks. Vene keele harjumusega liigub rõhk lõppu („praktiKANdina”, „infospetsiaLIStiks”) ja töövestlusel on sõna raske ära tunda. Loe iga rida ette, õppija loeb järele, siis üksi; plaksutage esimesel silbil. Sama rütm aitab jaamas 4 töövestlusel.'),
      why(tag(purpose(B.formtext('026_p_cover', 'Kaaskiri: raamatukogu klienditeenindaja.', 'Kirjuta lünka sulgudes oleva sõna õige vorm. Mõtle: kellena või milleks? Panka ei ole.', 'Kandideerin klienditeenindaja ametikohale', [
        'Lugupeetud värbamisjuht!',
        '',
        'Kandideerin teie raamatukogu klienditeenindaja ametikohale. Viimased neli aastat olen töötanud Narva laos vahetuse [vanemana] (vanem), enne seda tegutsesin kaks aastat poes [müüjana] (müüja).',
        '',
        'Pean klienditeenindust väga [oluliseks] (oluline), sest hea teenindus toob inimese tagasi. Vahetuse vanemana osutus kõige [kasulikumaks] (kasulik, ülivõrre) oskuseks rääkida rahulikult ka siis, kui midagi läks valesti.',
        '',
        'Kolm aastat tagasi käisin raamatukogus [vabatahtlikuna] (vabatahtlik) ja aitasin eakaid inimesi arvutiga. Alguses tundus see töö mulle [võõrana|võõras] (võõras), kuid peagi kujunes see minu lemmiktegevuseks. Seetõttu näen end tulevikus just raamatukogu [töötajana] (töötaja).',
        '',
        'Viie aasta pärast tahaksin saada [infospetsialistiks] (infospetsialist). Saan tööle asuda kahe nädala pärast ja olen tänulik, kui leiate aega vestluseks.',
      ]), 'Samamoodi kirjutad kodus oma kaaskirja: iga lause näitab, kellena oled töötanud ja kelleks tahad saada.'), { task: 'G08' }), [
        'töötama kellena → olev kääne: vanemana.',
        'tegutsema kellena → olev kääne: müüjana.',
        'pidama mida milleks → saav kääne: oluliseks.',
        'osutuma milleks → saav kääne, ülivõrre: kõige kasulikumaks.',
        'käima kellena (roll) → olev kääne: vabatahtlikuna.',
        'tunduma millisena → olev kääne võõrana (ka algvorm võõras on õige).',
        'nägema end kellena → olev kääne: töötajana.',
        'saama kelleks → saav kääne: infospetsialistiks.',
      ]),
      purpose(draft('026_p_draft', 'kaaskiri', 'Kirjuta kaaskirja algus, vähemalt 5 lauset: miks see koht sind huvitab ja kellena oled töötanud (üks konkreetne näide).', 'ülesande täitmine ja register (konkreetne näide, sobiv toon värbajale, -na / -ks tegusõna järel)', [], [5, 10]), 'Kaaskirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('026_p_register', 'Jutus või CV-s?', 'Vasakul on lause sõbraga rääkides. Paremas veerus on sama mõte CV-s või kaaskirjas. Kirjuta lünka puuduv sõna.', 'Sõbrale, CV-s või kaaskirjas', [
        'Ma olin seal nagu vanem, kes vaatab, et kõik töötaks. | Töötasin vahetuse [vanemana] ja vastutasin töö korralduse eest.',
        'Kui ma olin noor, õppisin kokaks. | [Noorena] õppisin kokaks.',
        'Mulle tundub, et see kogemus on väga tähtis. | Pean seda kogemust väga [oluliseks/tähtsaks].',
        'Ma tahan, et minust saaks kunagi juht. | Tulevikus soovin saada meeskonna [juhiks].',
        'Ma läksin sinna praktikale ja siis nad võtsid mu tööle. | Mind võeti tööle [praktikandina], hiljem sain püsiva koha.',
        'See kursus oli lõpuks päris kasulik. | Kursus [osutus] väga kasulikuks.',
        'Ma olin kodus lastega, tööd polnud. | Kodus [lapsevanemana] korraldasin pere eelarvet ja lasteaia üritusi.',
        'Ma olen hästi täpne inimene. | Vahetuse vanemana [vastutasin/vastutan] selle eest, et kaup läks õigel ajal välja.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas kõlab sama mõte nii, et tööandja sind meelde jätab.'), [
        'Nagu vanem → amet, olev kääne: vahetuse vanemana.',
        'Kui ma olin noor → noorena.',
        'Mulle tundub tähtis → pean seda oluliseks (pidama milleks).',
        'Minust saaks juht → saada juhiks (saav kääne).',
        'Võtsid mu tööle → mind võeti tööle praktikandina (olev kääne).',
        'Oli kasulik → osutus kasulikuks.',
        'Kodus lastega → roll: lapsevanemana; tööd polnud → näita, mida tegid.',
        'Olen täpne → konkreetne näide: vastutasin selle eest, et …',
      ]), CUT_V6_REGISTER),
      hide(why(station(tag(purpose(B.listening('026_p_paths', 'Kontrollpunkt 2: kolm teed tööle.', 'Kuula kaks korda ja kirjuta lünka üks sõna.', [
        'Oksana: Ma tulin Narva kakskümmend aastat tagasi. Alguses töötasin poes müüjana ja õhtuti õppisin eesti keelt. Viis aastat tagasi sain vahetuse vanemaks. Nüüd tahaksin saada laoplaneerijaks, sest lapsena armastasin ma matemaatikat ja plaane.',
        'Kevin: Mina olen üliõpilane. Eelmisel suvel olin muuseumis giidina ja talvel tegin vabatahtlikuna toidupangas tööd. Pärast ülikooli tahaksin saada õpetajaks. Praegu otsin osalise tööajaga kohta, sest õppimine on mulle tähtsam kui raha.',
        'Valentina: Mina olen pensionär. Kolmkümmend aastat töötasin raamatupidajana. Nüüd käin kaks korda nädalas raamatukogus abilisena ja aitan vanemaid inimesi arvutiga. Lapselapsed ütlevad naljaga, et vanaduses töötan ma IT-spetsialistina.',
      ], [
        'Kui Oksana kakskümmend aastat tagasi Narva tuli, töötas ta alguses poes [müüjana].',
        'Viis aastat tagasi sai Oksana oma laos vahetuse [vanemaks].',
        'Nüüd tahaks Oksana saada [laoplaneerijaks], sest ta armastab plaane.',
        'Eelmisel suvel töötas üliõpilane Kevin linna muuseumis [giidina].',
        'Talvel tegi Kevin toidupangas tööd [vabatahtlikuna] ja sai sealt kogemuse.',
        'Enne pensionile minekut töötas Valentina kolmkümmend aastat [raamatupidajana].',
        'Raamatukogus käib Valentina kaks korda nädalas [abilisena] ja aitab vanemaid inimesi.',
      ], 'g_notice'), 'Kolm päris teed tööle näitavad, kuidas oma kogemusest räägitakse.'), { task: 'L03' }), 3, 15), OLD_WHY['026_p_paths']), CUT_SHORT),
      hide(teach(tag(purpose(B.writing('026_p_mycv', 'Minu CV neli rida.', 'Kirjuta oma CV jaoks 4 lauset: kaks kogemust (-na), üks eluaeg (lapsena …) ja üks eesmärk (-ks). Kogemus võib olla ka vabatahtlik töö või kodus hoolitsemine.', [4, 4], ['töötasin', 'saada'], 1, 'g_notice'), 'Need neli lauset lähevad otse sinu CV-sse ja töövestlusele.'), { task: 'W07', level: 3 }),
      'Kontrolli iga lauset küsimusega „Kellena? Kelleks?”. Kui vorm on vale, ütle ainult: „Mis on omastav?” (õde → õe → õena, tõlk → tõlgi → tõlgina, abiline → abilise → abiliseks). Hääldus: loe üks lause ette, õpilane kordab oma lause; rõhk on alati esimesel silbil, ka pikas vormis nagu müüjana või praktikandina.'), 'a 4-sentence writing with keywords: the form tasks 026_p_forms / 026_p_cover and the home cover letter take its place'),
    ],
    transfer: [
      hide(station(purpose(B.planning('026_t_plan', 'Töövestlus päris kuulutuse järgi: plaan (5 minutit).', 'Ava Töötukassa tööpakkumiste portaal (https://www.tootukassa.ee) või mõni muu päris tööportaal ja vali üks kuulutus, mis sobiks sulle praegu või viie aasta pärast. Kirjuta märksõnad. Edukriteeriumid: 1) vastus „Rääkige endast” kestab 1–2 minutit ja järgib nelja sammu; 2) vähemalt üks konkreetne näide (kellena …, vastutasin …), mitte üldine lause; 3) vastad tööandja kahtlusele rahulikult ja küsid ise ühe küsimuse.', ['Kuulutus (ametikoht, tööandja) ja miks see mind huvitab:', 'Kes ma praegu olen ja kellena olen töötanud:', 'Minu konkreetne näide:', 'Kelleks tahan saada ja mida küsin tööandjalt:'], 3), 'Päris kuulutus teeb vestluse päris harjutuseks: sama plaaniga võid homme kandideerida.'), 4, 25, { final: 'present' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('026_t_interview', 'Töövestlus: „Rääkige endast” (1–2 minutit + küsimused).', 'Vali Töötukassa portaalist (https://www.tootukassa.ee) päris kuulutus. Räägi 1–2 minutit endast, vasta tööandja küsimustele ja küsi ise üks küsimus.',
        'Sina: kandidaat valitud kuulutusele.\nSinu eesmärk: tööandja jätab sind meelde — kes sa oled, üks konkreetne näide, miks just see koht ja kelleks tahad saada.\nPiirang: ühte kuulutuses nõutud asja sul ei ole; ütle, mis sul selle asemel on.',
        'Tööandja kaart on õpetajal: kaks küsimust ja üks uudis, mida sa veel ei tea.',
        ['Vahetuse vanemana vastutasin …', 'Pean seda oluliseks, sest …'], ['Kas võin ka ise küsida …?', 'Näen end viie aasta pärast …']), 'Tulemus: sinu esimene töövestlus eesti keeles on tehtud ja sa tead, mida enne päris vestlust parandada.'), 'interview',
      ['Töötan … -na. Näiteks vastutasin …', 'Pean seda oluliseks, sest …', 'Viie aasta pärast näen end … -na.'],
      'Kui tööandja toob uudise, paku ise tingimus või kompromiss ja küsi üks täpsustav küsimus palga või tööaja kohta.', { task: 'S16' }),
      'Õpetaja kaart: sina oled tööandja (kuulutus, mille õpilane valis Töötukassa portaalist või mõnest muust päris tööportaalist). Kuula 1–2 minutit vahele segamata. Siis küsi: 1) „Kellena olete varem töötanud ja mis oli seal kõige raskem?” 2) „Teil ei ole ju … kogemust?” (kahtlus: õpilane ütleb rahulikult, mis tal on selle asemel). Varjatud info (ütle pärast teist küsimust): „Pean ausalt ütlema, et see töö on vahetustega ja kaks laupäeva kuus. Kas see sobib teile?” Õpilane peab uue asjaolu läbi mõtlema: küsima täpsustust, pakkuma tingimuse või ütlema viisakalt, mis talle ei sobi. Õnnestunud, kui vastus kestab vähemalt minuti, on üks konkreetne näide, vähemalt kolm õiget -na / -ks vormi tegusõna järel (töötasin …na, pean …ks, näen end …na) ja õpilane küsib ise ühe küsimuse. Plaani 5 minutit (kuulutus, neli sammu, üks näide) teeb õppija märkmetena enne kõnet; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 21, { final: 'present' }),
      exitTalk('026_t_say', 'Ütle 30 sekundiga endast nelja sammuga: kes oled, üks näide, miks see koht ja kelleks tahad saada.', ['Kes sa praegu oled?', 'Üks konkreetne näide: kellena sa midagi tegid?', 'Kelleks tahad viie aasta pärast saada?'], 'Kas on üks konkreetne näide (mitte „olen täpne”) ja kas -na / -ks on tegusõna järel õige (töötan …na, pean …ks, tahan saada …ks)?', 'S02'),
      keepPlace(purpose(selfCheck('026_t_self', ['Sain saatest aru ja järeldasin nõustaja hoiaku.', 'Kasutasin -na ja -ks tegusõna järel: pean …ks, näen end …na, osutus …ks.', 'Rääkisin endast 1–2 minutit konkreetse näitega ja reageerisin ootamatule.'], 'Vestlus tehtud', 'Ma oskan endast töövestlusel rääkida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.examWriting('026_t_cover', 'Kodus: kaaskiri päris kuulutusele (umbes 140 sõna).', `Lõpeta tunni mustand: kaaskiri, 130–150 sõna. Lõppu kolm rida „Minu eesti keele võrgustik”. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Kirjuta kaaskiri kuulutusele, mille leidsid tunnis tööportaalist (näiteks https://www.tootukassa.ee). Tööandja loeb kaaskirja enne CV-d ja otsustab selle järgi, kas kutsuda sind vestlusele. Lõppu „Minu eesti keele võrgustik”: üks tööpakkumine või uudis, mida sel kuul eesti keeles lugesid, üks uus sõna sealt ja üks lause selle kohta.',
        points: ['miks see koht sind huvitab', 'kellena oled töötanud või mida teinud (üks konkreetne näide)', 'mida pakud tööandjale ja kelleks tahad saada', 'millal saad alustada ja palve vestluseks'],
        words: [130, 150],
      }), 'Hea kaaskiri toob sind vestlusele; konkreetne näide jääb värbajale meelde.')), 5)), { task: 'W13', main: true, level: 4 }),
      writingRubric('026_t_rubric', 'Hindamisjuhend: kaaskiri (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma tahan teie juurde tööle. Ma olen väga täpne ja mulle meeldib inimestega suhelda. Ma töötasin laos vahetuse vanemaks viis aastat. Ma pean see töö oluline. Tulevikus ma tahan saada juhina. Ma saan kohe alustada. Aitäh.” Hinnang: ülesanne 2 (kõik punktid on olemas, kuid näide on üldine — „olen täpne” — ja pöördumine „Tere!” on värbajale liiga lihtne), ülesehitus 2 (järjekord on selge, kuid laused algavad kõik sõnaga „Ma” ja sidendeid ei ole), sõnavara 2 („mulle meeldib inimestega suhelda” ütlevad kõik; konkreetne ülesanne puudub), grammatika 1 („vahetuse vanemaks” → vanemana; „pean see töö oluline” → pean seda tööd oluliseks; „saada juhina” → juhiks; „Tulevikus ma tahan” → tulevikus tahan ma). Kui õppija lisab ühe konkreetse näite (vastutasin selle eest, et …), parandab -na / -ks vormid ja sõnajärje, saab ta 9/12 (75 %).', true),
      hide(station(tag(purpose(B.profiles('026_t_ads', 'Kontrollpunkt 3: neli kuulutust.', 'Loe kuulutusi ja vali endale üks. Tõmba alla, mis sobib sulle ja mis mitte.', [
        ['Laoplaneerija, Narva', ['Täistööaeg, E–R kell 8–16.', 'Ootame inimest, kes on töötanud laos vähemalt kaks aastat, näiteks vahetuse vanemana.', 'Eesti keel suhtlustasemel, vene keel on eelis.', 'Pakume koolitust ja tasuta parkimist.'], []],
        ['Raamatukogu klienditeenindaja, Tartu', ['Osaline tööaeg, 20 tundi nädalas, ka laupäeviti.', 'Sobib ka pensionärile või üliõpilasele.', 'Aitad lugejaid arvutis ja e-teenustes.', 'Kogemus klienditeenindajana on eelis.'], []],
        ['Suvetöö: muuseumi giid, Tallinn', ['Juuni–august, graafik kokkuleppel.', 'Juhatad gruppe eesti, vene ja inglise keeles.', 'Enne tööd on kahenädalane koolitus.', 'Sobib tudengile, kogemust ei ole vaja.'], []],
        ['E-poe klienditugi, kaugtöö', ['25–30 tundi nädalas, paindlik tööaeg.', 'Vastad klientide kirjadele ja kõnedele.', 'Sobib ka lapsevanemale.', 'Vajalik on arvuti, rahulik meel ja hea kirjalik eesti keel.'], []],
      ], '2'), 'Valid kuulutuse, mis sobib sinu eluga; selle järgi räägid kohe töövestlusel.'), { task: 'R11' }), 4, 15, { final: 'present' }), 'four invented ads: the learner now finds a real ad on a job portal (026_t_plan, the module\'s link task)'),
      hide(extension(teach(tag(purpose(B.speaking('026_t_more', 'Mäng: kolm rasket küsimust.', 'Õpetaja esitab kolm ootamatut küsimust. Sul on igaühe jaoks 30 sekundit mõtlemiseks ja 1 minut vastuseks.', [
        'Miks te oma eelmisest töökohast lahkusite?',
        'Mis on teie suurim nõrkus?',
        'Miks peaksime valima just teid, mitte kogenumat kandidaati?',
      ], [120, 180], ['Ausalt öeldes …', 'Õpin praegu …', 'Minu eelis on …']), 'Kui oled rasked küsimused ette läbi mõelnud, ei ehmata need sind päris vestlusel.'), { task: 'S14', fluency: true }),
      'Kui aega jääb (12 min). Küsi üks küsimus korraga ja hoia aega. Pärast iga vastust üks nõuanne: kuidas öelda sama positiivsemalt (nõrkus → „Õpin …”, lahkumine → „Tahtsin areneda …”). Vastus ei pea olema õpilase päris lugu — see on harjutus.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('026_t_exit', 'Kontrolli end: kellena või kelleks?', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Enne seda töötasin kaks aastat Sillamäe sadamas [kraanajuhina]. (kraanajuht)',
        'Viie aasta pärast tahaksin saada [laojuhatajaks]. (laojuhataja)',
        'Enne lapse sündi töötasin viis aastat Jõhvi haiglas [õena]. (õde)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas olev ja saav kääne on käes.')), {}), OLD_WHY['026_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.letter('026_t_letter', 'Kodus: kaaskiri.', 'Tunnis: plaan suuliselt. Kodus: kaaskiri valitud kuulutusele, 120–150 sõna — miks see töö sind huvitab, kellena oled töötanud või mida teinud, mida tööandjale pakud ja millal saad alustada.', 'Lugupeetud värbamisjuht!', 'Lugupidamisega\n(sinu nimi)', [120, 150]), 'Tööandja loeb kaaskirja enne CV-d; hea kiri toob sind vestlusele.')), { task: 'W08', level: 3 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('026_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: milline töö sobiks sulle viie aasta pärast ja miks.', [
        'Kellena tahaksid viie aasta pärast töötada?',
        'Mida pead selleks õppima või tegema?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('026_t_homework', ['1. Kaaskiri, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-027': {
    title: 'Kas sa kirjutaksid sellele lepingule alla?',
    phases: grammar('Kordamine: võrdlemine (lühem kui, kõige olulisem) · B2: lepingu keel — piirid (kuni, vähemalt, hiljemalt, mitte rohkem kui), tegevus nimisõnana (haigestumise korral, lepingu lõpetamisel, ületunnitöö tegemise eest), on kohustatud + ma, on õigus + da / -le, vastavalt + -le; ametlik lause → lihtne nõu'),
    format: 'facts',
    topic: 'work',
    subtopic: 'rights',
    canDo: 'Ma loen umbes 500-sõnalist töölepingut koos seaduse meelespeaga ja järeldan, millised punktid on töötajale ohtlikud, seletan sõbrale lihtsas keeles, mida enne allkirja muuta, ning kirjutan tööandjale umbes 140-sõnalise kirja.',
    teacherPage: {
      goal: 'Трудовой договор с памяткой закона (≈ 500 слов, вывод), язык договора (kuni, vähemalt, -mise korral, on kohustatud), совет другу со скрытой информацией; дома письмо работодателю 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); договор — пункты 1–8 и вопросы 1–5; станция 3 — правило и исправленный договор, черновик 5 мин; совет другу без третьего возражения.',
      hook: '«Väide: suuline kokkulepe on sama hea kui kirjalik leping.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — подписывал ли он сам договор не читая (работа, аренда, телефон). Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три отмеченных предложения из сопроводительного письма (026) и одной строкой говорит, что изменилось; затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: kahtlane, hüvitis, kokkulepe (2 мин), схема «как читать пункт договора» и картинка (3 мин), договор с памяткой (8 мин), 7 вопросов, из них 3 на вывод (5 мин)',
        '23–48: станция 3 — сравнение одной строкой, язык договора: пределы, -mise korral, õigus (5 мин); уголок произношения: õ, ä, ö, ü (5 мин); исправленный договор с 10 пропусками без банка (5 мин); черновик письма работодателю в классе (10 мин)',
        '48–70: станция 4 — совет другу со скрытой информацией: 3 мин заметки + 6–8 мин, карточка поддержки по желанию; выход: 30 секунд — один пункт договора простыми словами (3 мин); самопроверка (3 мин); рубрика (3 мин)',
        '70–75: домашнее задание: закончить письмо работодателю (130–150 слов), голосовое 1 мин, Harjuta → moodul 6',
        'Kui aega jääb (75–90): звонок юристу Tööinspektsioon — ученик за 1–2 предложения формулирует проблему и проверяет, правильно ли понял («Kas ma saan õigesti aru, et …?»)',
      ],
      sources: 'Договор ООО «Põhjalaod» и сообщение друга — учебный текст KeeleSepp (выдуман). Памятка упрощена по töölepingu seadus: испытательный срок до 4 месяцев, зарплата минимум раз в месяц, основной отпуск 28 календарных дней, сверхурочные по договорённости (деньгами — 1,5-кратно), зарплата «в конверте» без пособий и пенсии; бесплатная консультация юриста Tööinspektsioon. Пункт 10 (возврат расходов на обучение) законен только в определённых случаях — это вопрос «спросить юриста», а не «точно незаконно». Это не юридическая консультация.',
      groups: 'Утверждение — каждый сам. Договор — каждый сам, вопросы на вывод сравнивают в паре. Совет: пары «советчик — друг», карточку друга даёте вы; в 1:1 друг — вы.',
      errors: [
        '«Katseaeg on kuni neli kuud pikem» → «Katseaeg on kuni neli kuud» (kuni = верхний предел, без сравнения).',
        '«Haigestumisel korral» → «Haigestumise korral» (-mise + kaassõna: haigestumise korral, lepingu lõpetamisel).',
        '«Tööandja on kohustatud maksta» → «on kohustatud maksma» (kohustatud + ma); но «töötajal on õigus saada» (+ da).',
        '«Vastavalt seadusest» → «vastavalt seadusele» (vastavalt + -le).',
      ],
      notes: [
        'Формат — анализ фактов: сначала мнение (утверждение), потом документ и памятка, потом совет. Ученик без работы: договор друга, сына или внука на летнюю работу; тема «конверта» деликатна — спрашивайте про «знакомых».',
        'Сравнение (B1) — повтор одной строкой. Цель B2 — понимать язык договора и пересказать его просто (медиация, CEFR CV 2020): пределы, номинализация -mise korral / eest, kohustus и õigus. Ученик не должен знать закон наизусть: памятка в тексте даёт всё, что нужно.',
        'Обратная связь, 2–3 цели: точный предел (kuni / vähemalt / hiljemalt); официальная фраза → простая; ясный совет (что спросить и у кого). Во время совета не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('027_d_revise', 'b1b2-026', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kaaskirjas märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kaaskiri saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('027_d_talk', 'Väide: suuline kokkulepe on sama hea kui kirjalik leping.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: kas oled kunagi lepingule alla kirjutanud seda läbi lugemata (töö, üür, telefon) ja mis juhtus.', [
        'Väide: „Suuline kokkulepe on sama hea kui kirjalik leping.” Kas oled nõus? Miks?',
        'Kas oled kunagi lepingu läbi lugemata alla kirjutanud? Mis juhtus?',
      ], [60, 90]), 'Sinu kogemus näitab, miks tasub lepingut enne allkirja lugeda.'), { task: 'S11', fluency: true }),
      'Üks-ühele: vasta ka ise. Leping võib olla töö-, üüri- või telefonileping. Ära paranda; kirjuta tahvlile õpilase põhjus — see tuleb jaamas 4 tagasi. Kui õpilasel pole kunagi lepingut olnud: „Mida sa küsiksid, kui sinu laps või sõber saaks esimese töölepingu?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('027_d_vocab', 'Tunni sõnad.', ['tööleping — трудовой договор', 'katseaeg — испытательный срок', 'töötasu — заработная плата', 'põhipuhkus — основной отпуск', 'ületunnitöö — сверхурочная работа', 'allkirjastama — подписывать', 'ümbrikupalk — зарплата в конверте', 'kohustus — обязанность', 'õigus — право', 'tingimus — условие']), { topic: ['ümbrikupalk', 'põhipuhkus', 'ületunnitöö'] }), ['kahtlane', 'hüvitis', 'kokkulepe'])), 2, 18),
      purpose(B.diagram('027_d_scheme', 'formula', { title: 'Skeem: kuidas lugeda lepingu punkti?', instruction: 'Vaata valemit enne lugemist. Lugedes vali lepingust kaks punkti ja täida nende kohta valemi neli rida.', nodes: 'Mida lepingus kirjas on? | Töötajal on kuuekuuline katseaeg.\nMida see lihtsalt tähendab? | Kuus kuud võib sind lihtsamalt vallandada.\nMida ütleb meelespea? | Katseaeg on kuni neli kuud.\nMida küsin enne allkirja? | Kas katseaja saab muuta neljaks kuuks?', note: 'Lepingu punkt → lihtne lause → seaduse piir (kuni, vähemalt, hiljemalt) → küsimus tööandjale.' }, 'full', 'g_read'), 'Valem aitab sul ametlikust lausest aru saada ja selle sõbrale lihtsalt ära seletada.'),
      why(teach(tag(purpose(B.reading('027_d_contract', 'Loe lepingut.', 'Loe sõbra sõnumit, lepingut ja meelespead (8 minutit). Küsimustele 5–7 vastust tekstis sõna-sõnalt ei ole: järelda ja näita lepingu punkti.', 'Leping, mis tuleb homme allkirjastada', [
        'Sõber kirjutab: „Tere! Sain lõpuks töö laos. Homme kell üheksa pean lepingule alla kirjutama. Juhataja ütles, et see on täiesti tavaline leping, aga palun vaata ka sina üle. Panen siia lepingu teksti ja Tööinspektsiooni meelespea, mille leidsin internetist. Ma ei taha olla tüütu, sest seda tööd on mulle väga vaja. Palk tundub ka päris hea, eriti koos lisatasuga. Mida sina arvad: kas kõik on korras või peaksin enne allkirja midagi küsima? Vasta palun täna õhtul, kui saad.”',
        'TÖÖLEPING',
        '1. Pooled. Tööandja on OÜ Põhjalaod (edaspidi tööandja). Töötaja on lepingu lõpus nimetatud isik (edaspidi töötaja).',
        '2. Ametikoht. Töötaja töötab laotöötajana. Tema ülesanne on kaupu vastu võtta, komplekteerida ja väljastada. Tööandjal on õigus anda töötajale vajaduse korral ka muid ülesandeid.',
        '3. Tööaeg. Töötaja tööaeg on 40 tundi nädalas, vahetustega. Vahetuste graafik tehakse töötajale teatavaks hiljemalt kaks päeva enne vahetuse algust. Töötaja töökoht on tööandja ladu Tallinnas, kuid tööandjal on õigus saata töötaja vajaduse korral tööle ka teise linna lattu.',
        '4. Katseaeg. Töötajal on kuuekuuline katseaeg, mille jooksul võib kumbki pool lepingu lõpetada.',
        '5. Töötasu. Töötasu on 1100 eurot kuus enne maksude mahaarvamist. Töötasu makstakse välja üks kord kahe kuu jooksul, järgmise kuu viieteistkümnendal kuupäeval.',
        '6. Lisatasu. Hea töö korral võib tööandja maksta lisatasu kuni 300 eurot kuus. Lisatasu makstakse sularahas ja seda ei kanta palgalehele.',
        '7. Ületunnitöö. Töötaja on kohustatud vajaduse korral tegema ületunnitööd. Ületunnitöö hüvitatakse vaba ajaga samas ulatuses.',
        '8. Puhkus. Töötaja põhipuhkus on 21 kalendripäeva aastas. Puhkuse aja määrab tööandja.',
        '9. Haigestumine. Haigestumise korral teatab töötaja sellest tööandjale samal päeval enne vahetuse algust.',
        '10. Lepingu lõpetamine. Kui töötaja lahkub töölt omal soovil esimese aasta jooksul, maksab ta tööandjale tagasi kõik koolituse kulud.',
        '11. Konfidentsiaalsus. Töötaja ei avalda kolmandatele isikutele tööandja ärisaladusi ka pärast lepingu lõppemist.',
        '12. Muud tingimused. Kõik muud kokkulepped tehakse suuliselt.',
        '13. Lepingu jõustumine. Leping jõustub allkirjastamise päeval. Lepingu allkirjastamisega kinnitab töötaja, et on lepingu läbi lugenud, sellest aru saanud ja on kõigi tingimustega nõus. Leping on koostatud kahes eksemplaris, millest üks jääb tööandjale ja teine töötajale.',
        'Tööinspektsiooni meelespea (lihtsustatud): Katseaeg on kuni neli kuud. Töötasu makstakse vähemalt kord kuus. Põhipuhkus on vähemalt 28 kalendripäeva aastas ja puhkuste ajakava tehakse igal aastal teatavaks. Ületunnitöö tehakse poolte kokkuleppel; kui on kokku lepitud raha, makstakse poolteist korda tavalisest tunnitasust. Ametlikult makstud palgalt makstakse makse; ümbrikupalgalt ei saa haigushüvitist ega pensioni. Kõik olulised tingimused, ka tööaeg, töökoht ja lisatasud, peavad olema lepingus kirjas. Kui mõni punkt tundub kahtlane, küsi enne allkirja: Tööinspektsiooni juristid nõustavad tasuta.',
        'Allikas: KeeleSepp õppetekst (leping on välja mõeldud, meelespea on lihtsustatud).',
      ].join('\n\n'), [
        ['Millal tahab sõber lepingule alla kirjutada ja mida ta sinult palub?', 'homme kell üheksa; ta palub lepingu üle vaadata'],
        ['Kui pikk on lepingu järgi katseaeg ja kui pikk tohib see meelespea järgi olla?', 'kuus kuud; kuni neli kuud'],
        ['Kui tihti makstakse lepingu järgi palka ja kui tihti peaks?', 'kord kahe kuu jooksul; vähemalt kord kuus'],
        ['Mitu päeva puhkust lubab leping ja mitu nõuab meelespea?', '21 päeva; vähemalt 28 kalendripäeva'],
        ['Miks on punkt 6 sõbrale ohtlik, kuigi lisaraha kõlab hästi?', 'see on ümbrikupalk: makse ei maksta, haigushüvitist ega pensioni ei tule'],
        ['Mida võib järeldada punktist 12 „Kõik muud kokkulepped tehakse suuliselt”?', 'suulist kokkulepet on hiljem raske tõestada; tähtis asi peab olema kirjas'],
        ['Mida vihjab sõbra lause „Ma ei taha olla tüütu”? Miks on see ohtlik?', 'ta kardab küsida ja võib alla kirjutada lepingule, mis on tema kahjuks'],
      ]), 'Pärast lugemist leiad lepingust punktid, mis on töötaja kahjuks, ja oskad öelda, mida enne allkirja küsida.'), { task: 'R09', voice: 'expert' }),
      'Lugemine, 20 minutit koos sõnade, valemi ja pildiga. Enne lugemist küsi pildi järgi: mis on lepingus kõige olulisem ja miks? Pärast: õpilane täidab valemi kahe punkti kohta (leping → lihtsalt → meelespea → küsimus). Küsimused 5–7 on järeldusküsimused: nõua lepingu punkti numbrit. Punktid 2 („muud ülesanded”) ja 10 (koolituskulud) ei ole meelespeas: arutage, miks need on „küsitavad”, mitte kindlasti keelatud. Tekst on õppetekst, leping on välja mõeldud.'), [
        'Sõnum: „Homme kell üheksa pean lepingule alla kirjutama … palun vaata ka sina üle.”',
        'Punkt 4: „kuuekuuline katseaeg”; meelespea: „Katseaeg on kuni neli kuud.”',
        'Punkt 5: „üks kord kahe kuu jooksul”; meelespea: „vähemalt kord kuus”.',
        'Punkt 8: „21 kalendripäeva”; meelespea: „vähemalt 28 kalendripäeva”.',
        'Järeldus punktist 6: „sularahas … ei kanta palgalehele” = ümbrikupalk; meelespea: sellelt „ei saa haigushüvitist ega pensioni”.',
        'Järeldus punktist 12: suuliselt lubatut ei ole hiljem paberil — vaidluses on seda raske tõestada.',
        'Järeldus sõnumist: „seda tööd on mulle väga vaja” — sõber kardab küsida ja võib alla kirjutada halvale lepingule.',
      ]),
      hide(why(station(tag(purpose(B.choice('027_d_vote', 'Arva ära: mida seadus lubab?', 'Vali kohe vastus, mida sa arvad. Pärast raadiot kontrolli ja paranda.', [
        ['Kui kaua võib Eestis kesta uue töötaja katseaeg?', 'kuni neli kuud', 'kuni kuus kuud', 'kuni aasta'],
        ['Mitu päeva põhipuhkust on töötajal õigus aastas saada?', '28 kalendripäeva', '21 kalendripäeva', '14 kalendripäeva'],
        ['Kes maksab haiguse esimese kolme päeva eest?', 'keegi ei maksa', 'tööandja', 'tervisekassa'],
        ['Kuidas makstakse ületunnitöö eest, kui on kokku lepitud raha?', '1,5-kordse tasuga', 'tavalise tasuga', 'kahekordse tasuga'],
        ['Kui tihti peab tööandja palka maksma?', 'vähemalt kord kuus', 'kord kahe kuu jooksul', 'kord kvartalis'],
      ], 'full', 'g_listen'), 'Sinu arvamus enne fakte: pärast raadiot näed, kus sa eksisid.'), { task: 'L10' }), 1, 15), OLD_WHY['027_d_vote']), CUT_HOOK),
      hide(why(tag(purpose(B.listening('027_d_radio', 'Raadio: küsi juristilt.', 'Kuula kaks korda. Kontrolli oma vastuseid jaamas 1 ja kirjuta lünka 1–2 sõna või arv.', [
        'Saatejuht: Tere! Täna vastab kuulajate küsimustele töösuhete jurist Merike Pärn. Esimene kuulaja kirjutab: tööandja pakub lepingut, kus katseaeg on kuus kuud. Kas see on lubatud?',
        'Merike: Ei ole. Seaduse järgi kestab katseaeg kuni neli kuud. Lühemas ajas võib kokku leppida, pikemas mitte. Katseajal on lepingu lõpetamine lihtsam, aga ka siis on etteteatamise aeg vähemalt viisteist päeva.',
        'Saatejuht: Teine küsimus: kui palju puhkust töötajal on?',
        'Merike: Põhipuhkus on kakskümmend kaheksa kalendripäeva aastas. Rohkem võib kokku leppida, vähem mitte.',
        'Saatejuht: Kolmas kuulaja jäi haigeks. Kes maksab haiguspäevade eest?',
        'Merike: Esimese kolme päeva eest hüvitist ei maksta. Neljandast kaheksanda päevani maksab tööandja ja alates üheksandast päevast tervisekassa. Hüvitis on seitsekümmend protsenti keskmisest töötasust.',
        'Saatejuht: Ja ületunnid?',
        'Merike: Ületunnitöö eest saab vaba aega sama palju, kui tööd tehti. Kui on kokku lepitud raha, maksab tööandja poolteist korda tavalise tunnitasu.',
        'Saatejuht: Üks kuulaja küsib palgapäeva kohta.',
        'Merike: Palk tuleb maksta vähemalt kord kuus, kui ei ole kokku lepitud, et sagedamini.',
        'Saatejuht: Viimane kuulaja küsib, kas ümbrikupalk on nii halb, kui raha on kohe käes.',
        'Merike: Kirjalik leping ja ametlik palk on alati kindlamad kui ümbrikupalk. Ümbrikupalga pealt ei maksta makse, seega on haigushüvitis ja tulevane pension väiksemad või puuduvad sootuks. Kõige olulisem nõuanne: lugege leping enne allkirja läbi ja küsige julgelt. Tööinspektsiooni juristid nõustavad tasuta telefoni ja e-kirja teel.',
      ], [
        'Kui leping lõpetatakse katseajal, on etteteatamise aeg vähemalt [viisteist|15] päeva.',
        'Põhipuhkust võib kokku leppida rohkem, aga seaduse järgi mitte [vähem].',
        'Neljandast kaheksanda haiguspäevani maksab haigushüvitist [tööandja].',
        'Kui haigusleht kestab kauem, maksab hüvitist alates üheksandast päevast [tervisekassa].',
        'Haigushüvitis on juristi sõnul [seitsekümmend|70] protsenti keskmisest töötasust.',
        'Ümbrikupalga pealt ei maksta [makse|maksusid], seega kannatavad hüvitis ja pension.',
        'Tööinspektsiooni juristid nõustavad töötajaid telefoni ja e-kirja teel [tasuta].',
      ], 'g_listen'), 'Raadio kontrollib sinu oletusi ja annab faktid, mida vajad sõbrale nõu andes.'), { voice: 'interview', task: 'L04' }), OLD_WHY['027_d_radio']), CUT_SHORT),
    ],
    practice: [
      station(teach(B.notice('027_p_notice', 'Märka: kuidas leping räägib?', [
        'Lepingust: töötajal on kuuekuuline katseaeg · makstakse üks kord kahe kuu jooksul · Haigestumise korral teatab töötaja … · Töötaja on kohustatud tegema ületunnitööd · graafik tehakse teatavaks hiljemalt kaks päeva enne · Tööandjal on õigus anda …',
        'Kordamine (B1): võrdlus — kuus kuud on pikem kui neli · kõige olulisem on palgapäev · puhkus ei ole nii pikk, kui seadus nõuab.',
        'B2: piirid — **kuni** neli kuud (rohkem ei tohi) · **vähemalt** 28 päeva (vähem ei tohi) · **hiljemalt** 10. kuupäeval (hiljem ei tohi) · **mitte rohkem kui** · katseaja **jooksul** (aja sees).',
        'B2: tegevus nimisõnana — haigestuma → **haigestumise** korral (kui jääd haigeks) · lõpetama → lepingu lõpetamisel · tegema → ületunnitöö **tegemise** eest · -mine → -mise + kaassõna (korral, eest, tõttu, järel).',
        'B2: kohustus ja õigus — töötaja on kohustatud teatama (+ ma) · töötajal on **õigus** keelduda (+ da) · töötajal on õigus puhkusele (+ -le) · **vastavalt** seadusele (+ -le) · poolte **kokkuleppel** · lisatasu märgitakse **palgalehele** (kuhu?).',
        'Vahendus: ametlik lause → lihtne nõu. „Haigestumise korral teatab töötaja …” → „Kui jääd haigeks, pead sellest ütlema …”',
        'Vene keeles „в случае болезни” on eesti keeles -mise + korral (haigestumise korral); „не позднее” = hiljemalt, „не менее” = vähemalt, „не более” = kuni.',
      ], 'full'), 'Kordamine ühe minutiga (pikem kui, kõige olulisem). Siis B2 samm: lepingus on vähe tegusõnu ja palju piire ning nimisõnu. Lase õpilasel leida lepingust üks piir (hiljemalt), üks -mise korral ja üks „on kohustatud” ning öelda iga lause sõbrale lihtsalt. Rõhutatud on ainult vormid, mida õppija parandatud lepingus ise kirjutab.'), 3, 25),
      hide(why(purpose(B.gaps('027_p_forms', 'Lepingu keel: piir, kohustus ja õigus.', 'Kirjuta lünka üks sõna või vorm. Sulgudes on vihje. Panka ei ole.', [
        'Seaduse järgi võib katseaeg kesta [kuni] neli kuud. (rohkem ei tohi)',
        'Põhipuhkus on [vähemalt] 28 kalendripäeva aastas. (vähem ei tohi)',
        'Töötasu makstakse [hiljemalt] järgmise kuu kümnendal kuupäeval. (hiljem ei tohi)',
        '[Haigestumise] korral teatab töötaja sellest tööandjale esimesel võimalusel. (haigestuma)',
        'Lepingu [lõpetamisel] makstakse töötajale välja kasutamata puhkuse hüvitis. (lõpetama)',
        'Ületunnitöö [tegemise] eest makstakse poolteist korda tavalist tunnitasu. (tegema)',
        'Tööandja on kohustatud palga õigel ajal välja [maksma]. (maksma; kohustus)',
        'Töötajal on õigus [keelduda] ületunnitööst, kui seda ei ole kokku lepitud. (keelduma; õigus)',
        'Kuuekuuline katseaeg on kaks kuud [pikem], kui seadus lubab. (pikk)',
        'Puhkuste ajakava tehakse [vastavalt] seadusele igal aastal teatavaks. (seaduse järgi, ametlikult)',
      ], '', 'full', 'g_notice'), 'Piir ja vorm näitavad täpselt, mida tööandja tohib ja mida mitte.'), [
        'Ülemine piir (rohkem ei tohi) → kuni.',
        'Alumine piir (vähem ei tohi) → vähemalt.',
        'Ajapiir (hiljem ei tohi) → hiljemalt.',
        '-mise korral: haigestuma → haigestumise korral.',
        'lõpetama → lõpetamine → lepingu lõpetamisel (millal?).',
        '-mise eest: tegema → tegemise eest.',
        'on kohustatud + ma-tegevusnimi: maksma.',
        'on õigus + da-tegevusnimi: keelduda.',
        'Võrdlus: pikk → pikem, kui …',
        'vastavalt + alaleütlev: vastavalt seadusele.',
      ]), CUT_V6_FORM),
      voiceCorner('027_p_voice', 'õ, ä, ö, ü.', 'Kuula õpetajat ja loe järele. Hoia täishäälikud selged: õigus, tööleping, ületunnitöö, ära.', [
        'Töötajal on õigus põhipuhkusele, mis kestab vähemalt kakskümmend kaheksa päeva aastas.',
        'Ületunnitöö tehakse ainult poolte kokkuleppel ja selle eest makstakse tavalisest rohkem.',
        'Töötasu makstakse hiljemalt järgmise kuu kümnendal päeval ja ainult pangaülekandega.',
        'Kõik olulised tingimused, ka tööaeg ja töökoht, peavad olema lepingus kirjas.',
      ], 'vokaalid', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — õ, ä, ö, ü. Vene keele harjumusega kõlab õ nagu ы või о, ö nagu ё, ü nagu ю: „tööleping” ja „ületunnitöö” on lepingu tähtsamad sõnad. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, milline täishäälik jäi ebaselgeks. Selged sõnad aitavad jaamas 4 sõbrale nõu anda.'),
      why(tag(purpose(B.formtext('027_p_clause', 'Parandatud leping: neli punkti.', 'Tööandja saatis parandatud lepingu. Kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'TÖÖLEPING (parandatud punktid)', [
        '4. Katseaeg. Töötajal on katseaeg, mis kestab [kuni|mitte rohkem kui] (ülemine piir) neli kuud. Katseaja [jooksul] (millal? aja sees) võib kumbki pool lepingu lõpetada, teatades sellest [vähemalt] (alumine piir) 15 kalendripäeva ette.',
        '',
        '5. Töötasu. Töötasu on 1100 eurot kuus enne maksude mahaarvamist. Töötasu makstakse välja üks kord kuus, [hiljemalt] (ajapiir) järgmise kuu kümnendal kuupäeval. Lisatasu makstakse ainult pangaülekandega ja see märgitakse [palgalehele] (palgaleht; kuhu?).',
        '',
        '7. Ületunnitöö. Ületunnitöö tehakse ainult poolte [kokkuleppel] (kokkulepe; kuidas?) ja see märgitakse tööaja tabelisse. Ületunnitöö [tegemise] (tegema) eest maksab tööandja poolteist korda tavalist tunnitasu.',
        '',
        '8. Puhkus. Töötajal on [õigus] (töötaja võib, aga ei pea) põhipuhkusele 28 kalendripäeva aastas. Puhkuste ajakava tehakse [vastavalt] (+ seadusele) seadusele teatavaks iga aasta alguses.',
        '',
        '9. Haigestumine. [Haigestumise] (haigestuma) korral teatab töötaja sellest tööandjale esimesel võimalusel.',
      ]), 'Nüüd näed, kuidas õiglane leping kõlab: sama keel, aga töötaja kasuks.'), { harno: 'R3' }), [
        'Ülemine piir → kuni (või mitte rohkem kui).',
        'Aja sees → katseaja jooksul.',
        'Alumine piir → vähemalt.',
        'Ajapiir → hiljemalt.',
        'Kuhu? → alaleütlev: palgalehele.',
        'Kuidas? → poolte kokkuleppel (alalütlev).',
        '-mise eest: tegema → tegemise eest.',
        'Puhkus on töötaja õigus: on õigus puhkusele.',
        'vastavalt + alaleütlev: vastavalt seadusele.',
        '-mise korral: haigestumise korral.',
      ]),
      purpose(draft('027_p_draft', 'kiri tööandjale', 'Kirjuta kirja algus, vähemalt 5 lauset: tänu pakkumise eest ja kaks punkti, mis ei vasta seadusele (kuni, vähemalt).', 'grammatika (piirid kuni / vähemalt / hiljemalt, -mise korral, vastavalt + -le)', [], [5, 10]), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('027_p_register', 'Lepingus või sõbrale?', 'Vasakul on lepingu lause. Paremas veerus ütled sama mõtte sõbrale lihtsalt. Kirjuta lünka puuduv sõna.', 'Lepingus, Sõbrale lihtsalt', [
        'Haigestumise korral teatab töötaja sellest tööandjale. | Kui jääd [haigeks], pead sellest tööandjale ütlema.',
        'Katseaeg kestab kuni neli kuud. | Katseaeg ei tohi olla [pikem] kui neli kuud.',
        'Töötajal on õigus põhipuhkusele vähemalt 28 kalendripäeva. | Sul on aastas vähemalt 28 päeva [puhkust].',
        'Töötasu makstakse hiljemalt järgmise kuu kümnendal kuupäeval. | Palk tuleb sulle maksta [mitte] hiljem kui järgmise kuu kümnendaks.',
        'Ületunnitöö tehakse poolte kokkuleppel. | Ületunde tohib sinult nõuda ainult siis, kui sa [nõustud/oled nõus].',
        'Lepingu lõpetamisel makstakse välja kasutamata puhkuse hüvitis. | Kui sa [lahkud], saad raha puhkuse eest, mida sa ei kasutanud.',
        'Lisatasu makstakse sularahas ja seda ei kanta palgalehele. | See on tegelikult [ümbrikupalk]: sellelt ei maksta makse.',
      ], 'g_notice'), { task: 'W12' }), 'Sõber saab aru, mida leping tähendab, ja teab, mida küsida.'), [
        'Haigestumise korral → kui jääd haigeks.',
        'Kuni neli kuud → ei tohi olla pikem kui neli kuud.',
        'On õigus põhipuhkusele → sul on … päeva puhkust.',
        'Hiljemalt → mitte hiljem kui.',
        'Poolte kokkuleppel → ainult siis, kui sa nõustud.',
        'Lepingu lõpetamisel → kui sa lahkud.',
        'Sularahas, palgalehel pole → ümbrikupalk.',
      ]), CUT_V6_REGISTER),
      hide(why(teach(tag(purpose(B.gaps('027_p_offers', 'Kaks pakkumist: võrdle.', 'Sõber sai kaks tööpakkumist. Kirjuta lünka võrdlus, mis sobib andmetega.', [
        'Palk: A 1200 €, B 1100 €. Pakkumises A on palk [suurem|kõrgem] kui pakkumises B.',
        'Katseaeg: A kuus kuud, B neli kuud. B katseaeg on [lühem] ja vastab seadusele.',
        'Põhipuhkus: mõlemas 28 päeva. Põhipuhkus on mõlemas pakkumises [sama] pikk.',
        'Ületunnitöö: A-s iga nädal, B-s harva. B-s on ületunnitööd [vähem] kui A-s.',
        'Vahetused: A pakub öövahetusi, B päevavahetusi. Ma eelistan päevavahetusi [öövahetustele].',
        'Asukoht: A on 3 km, B 12 km kaugusel. A on kodule [lähemal] kui B.',
        'Palgapäev: A-s kord kahe kuu jooksul, B-s kord kuus. B-s makstakse palka [sagedamini|tihedamini] kui A-s.',
        'Kolmas sõber sai pakkumise C, kus katseaeg on kaks kuud. Kolmest pakkumisest on C katseaeg [kõige lühem|lühim].',
      ], '', 'full', 'g_notice'), 'Kui võrdlus on täpne, näeb sõber kohe, kumb pakkumine on tema jaoks parem.'), { task: 'G13', harno: 'R3' }),
      'Pärast lünki küsi: „Kumma lepingu allkirjastaksid sina ja miks?” Õpilane vastab kahe võrdlusega (… on lühem kui …, kõige olulisem on …). Kui ta ütleb „parem nagu”, küsi: „Parem kui … või parem nagu …?”'), OLD_WHY['027_p_offers']), 'comparison is the B1 review line of 027_p_notice (module 1 and module 5 trained it); the form tasks 027_p_forms / 027_p_clause take its place'),
      hide(B.know('027_p_know', ['Puhkust ei planeerita viimasel minutil: tööandja koostab iga aasta kohta puhkuste ajakava ja teeb selle töötajatele teatavaks aasta esimese kvartali jooksul. Kes tahab suvel puhata, räägib sellest juba talvel. Töösuhete küsimustele leiab vastuseid ka Tööinspektsiooni portaalist Tööelu.'], 'töölepingu seadus § 69 (Riigi Teataja); Tööinspektsioon, Tööelu portaal, „Puhkuse ajakava”', 'Kas teadsid? Puhkuste ajakava'), CUT_TIP),
    ],
    transfer: [
      hide(station(purpose(B.planning('027_t_plan', 'Nõu sõbrale: plaan (3 minutit).', 'Sõber kirjutab homme alla. Kirjuta märksõnad. Edukriteeriumid: 1) nimetad vähemalt kolm punkti, mis ei vasta meelespeale, ja ütled, mida seadus lubab (kuni, vähemalt); 2) seletad ühe ametliku lause lihtsalt; 3) aitad sõnastada kaks küsimust tööandjale.', ['Kolm punkti, mis ei vasta meelespeale (punkti number):', 'Kuidas ma seletan ühte punkti lihtsalt:', 'Mida vastan, kui sõber kardab küsida:', 'Kaks küsimust tööandjale:'], 1), 'Plaan aitab sul anda nõu, mis on täpne, aga ei hirmuta sõpra.'), 4, 25, { final: 'advise' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('027_t_advise', 'Nõu sõbrale enne allkirja (6–8 minutit).', 'Seleta sõbrale lihtsalt, mis lepingus on valesti. Leppige kokku kaks küsimust tööandjale. Reageeri, kui sõber ütleb midagi uut.',
        'Olukord: sõber tahab homme lepingule alla kirjutada ja küsib sinu arvamust.\nSinu eesmärk: sõber teab, millised punktid ei vasta seadusele, ja kirjutab üles kaks küsimust tööandjale.\nPiirang: sõber vajab tööd väga ja kardab küsida.',
        'Sõbra kaart on õpetajal: tema hirmud ja üks asi, mida sa veel ei tea.',
        ['Seaduse järgi on katseaeg kuni …', 'Lihtsalt öeldes tähendab see, et …'], ['Aga kõik teevad nii!', 'Mis siis, kui nad mind ei võta?']), 'Tulemus: sõber teab, mida ta enne allkirja küsib, ega kirjuta alla lepingule, mis on tema kahjuks.'), 'mediation',
      ['Punktis … on kirjas …, aga seaduse järgi on katseaeg kuni …', 'Lihtsalt öeldes tähendab see, et …', 'Ma soovitaksin küsida, kas …'],
      'Seleta sõbrale ka punkti 10 (koolituse kulud): miks see on küsitav, mitte kindlasti keelatud, ja kellelt ta täpse vastuse saab.', { task: 'S13' }),
      'Õpetaja kaart: sina oled sõber. Takistused ükshaaval: 1) „Aga kõik teevad nii!” 2) „Kui ma küsin, ei võta nad mind tööle.” Varjatud info (ütle pärast teist takistust): „Ah jaa, juhataja ütles veel suuliselt, et esimesel kuul tuleb ka pühapäeviti tööl käia, aga seda ei kirjutata lepingusse.” Õpilane peab seostama selle punktiga 12 (suulised kokkulepped) ja punktiga 7 (ületunnid) ning soovitama nõuda, et see oleks kirjas või et sõber küsiks Tööinspektsioonist. Õnnestunud, kui õpilane nimetab vähemalt kolm punkti koos meelespea piiriga (kuni, vähemalt), seletab ühe ametliku lause lihtsalt, vastab ümbrikupalga kohta (haigushüvitis, pension) ja aitab sõnastada kaks küsimust tööandjale. Enne vestlust märgib õppija 3 minutiga kolm punkti, mis meelespeale ei vasta; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 22, { final: 'advise' }),
      exitTalk('027_t_say', 'Ütle 30 sekundiga sõbrale lihtsalt, mida üks lepingu punkt tähendab ja mida enne allkirja küsida.', ['Mis punktis on kirjas?', 'Mida see lihtsalt tähendab ja mida seadus lubab?', 'Mida sõber tööandjalt küsib?'], 'Kas õppija ütleb piiri täpselt (kuni, vähemalt, hiljemalt), kas ametlik lause sai lihtsaks ja kas nõu on selge (mida küsida ja kellelt)?', 'S13'),
      keepPlace(purpose(selfCheck('027_t_self', ['Lugesin lepingut ja järeldasin, millised punktid on töötaja kahjuks.', 'Kasutasin lepingu keelt: kuni, vähemalt, hiljemalt, -mise korral, on õigus, vastavalt + -le.', 'Seletasin ametliku lause sõbrale lihtsalt ja andsin selge nõu.'], 'Leping kontrollitud', 'Ma oskan lepingut enne allkirja kontrollida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('027_t_mail', 'Kodus: kiri tööandjale enne allkirja (umbes 140 sõna).', `Lõpeta tunni mustand: kiri, 130–150 sõna, sõbra või enda nimel. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Kirjuta OÜ Põhjalaod personalijuhile enne lepingu allkirjastamist. Toon on viisakas ja kindel: sa tahad seda tööd, aga lepingus peab kõik olema korras.',
        points: ['tänu pakkumise eest ja kes sa oled', 'kaks punkti, mis ei vasta seadusele, ja mida seadus lubab', 'üks küsitav punkt (muud ülesanded või koolituskulud) ja sinu küsimus', 'palve parandada leping enne allkirja ja millal sa vastust ootad'],
        words: [130, 150],
      }), 'Tööandja parandab lepingu enne, kui keegi sellele alla kirjutab — ja näeb, et sa tead oma õigusi.'), 6)), { task: 'W13', main: true, level: 4 }),
      writingRubric('027_t_rubric', 'Hindamisjuhend: kiri tööandjale (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Teie leping on vale. Katseaeg on liiga pikk, seadus ütleb neli kuud. Ka palk peab olema iga kuu. Puhkus on vähe. Ma ei kirjuta sellele alla. Haigestumisel korral ma teatan. Tehke uus leping homseks.” Hinnang: ülesanne 2 (kaks punkti koos seadusega on olemas, kuid tänu ja küsitav punkt puuduvad), ülesehitus 2 (lühikesed laused, lõike ja sidendeid peaaegu pole), sõnavara 2 („on vale”, „on vähe” on ebatäpsed → ei vasta seadusele, on lühem kui seadus nõuab; „Tere!” ja käsk „Tehke” ei sobi personalijuhile), grammatika 1 („Haigestumisel korral” → haigestumise korral; „palk peab olema iga kuu” → palka tuleb maksta vähemalt kord kuus; sõnajärg). Kui õppija lisab tänu, ühe küsimuse ja viisaka palve (Palun parandada lepingu punktid 4 ja 5 enne allkirjastamist) ning parandab vormid, saab ta 9/12 (75 %).', true),
      hide(station(tag(purpose(B.reading('027_t_contract', 'Sõbra tööleping', 'Loe sõbra lepingu väljavõtet ja vasta oma sõnadega.', 'Denise tööleping', 'Sõber Denis saatis sulle pildi oma töölepingust ja küsib: „Kirjutan homme alla. Kas kõik on korras?”\n\nTÖÖLEPING (väljavõte)\n\n1. Töötaja töötab laotöötajana ja tema tööaeg on 40 tundi nädalas.\n\n2. Töötajal on tööle asumise päevast alates kuuekuuline katseaeg.\n\n3. Töötasu on 1100 eurot kuus ja see makstakse välja iga kahe kuu tagant.\n\n4. Töötaja põhipuhkus on 21 kalendripäeva iga töötatud aasta eest.\n\n5. Ületunnitöö hüvitatakse töötajale samas ulatuses vaba ajaga.\n\n6. Lisatasu kuni 300 eurot kuus makstakse sularahas ja seda lepingusse ei kirjutata.', [
        ['Mida Denis sinult palub ja millal ta tahab lepingule alla kirjutada?'],
        ['Milline lepingu punkt teeb sulle esimese lugemise järel kõige rohkem muret ja miks?'],
      ], 'g_read'), 'Sõber usaldab sind; enne nõu andmist pead lepingu ise läbi lugema.'), { task: 'R13' }), 4, 15, { final: 'advise' }), 'a 73-word extract (audit 2026-11-25: a Harno contract is 300–400 words): now the full contract 027_d_contract, the lesson\'s one input'),
      hide(why(tag(purpose(B.table('027_t_check', 'Mis lepingus on valesti?', 'Otsusta iga punkti kohta raadio ja seaduse järgi: kas see on korras?', 'Lepingu punkt, Kas see on korras? (jah / ei)', [
        '1. Laotöötaja tööaeg on lepingu järgi 40 tundi nädalas. | [jah/on]',
        '2. Uue töötaja katseaeg kestab lepingu järgi kuus kuud. | [ei/ei ole]',
        '3. Palgapäev on lepingu järgi ainult iga kahe kuu tagant. | [ei/ei ole]',
        '4. Põhipuhkust on lepingu järgi 21 kalendripäeva aastas. | [ei/ei ole]',
        '5. Ületunnitöö hüvitatakse samas ulatuses vaba ajaga. | [jah/on]',
        '6. Lisatasu makstakse sularahas ja seda lepingusse ei kirjutata. | [ei/ei ole]',
      ], 'g_read'), 'Denis kirjutab homme alla; sinu kontroll näitab, milliseid punkte enne muuta.'), { task: 'R08' }), OLD_WHY['027_t_check']), CUT_DRILL),
      hide(extension(teach(tag(purpose(B.rolecards('027_t_more', 'Rollimäng: helista Tööinspektsiooni.', 'Helista Tööinspektsiooni nõustamistelefonile ja küsi oma küsimus.',
        'Olukord: vali üks — oled haiguslehel ja tööandja ei maksa hüvitist; tegid ületunde ja ei saanud midagi; tööandja tahab lepingu katseajal ilma etteteatamiseta lõpetada.\nSinu eesmärk: saada selge vastus ja teada, mida edasi teha.\nPiirang: küsi üks küsimus korraga, nagu Tööinspektsioon ise soovitab. Sul on õigus küsida.',
        'Juristi kaart on õpetajal.',
        ['Mul on küsimus …', 'Kas ma saan õigesti aru, et …?', 'Mida ma peaksin edasi tegema?'], ['Kas teil on kirjalik leping?', 'Mis kuupäeval …?', 'Seaduse järgi …']), 'Telefonis pead küsimuse selgelt sõnastama, muidu ei saa sa vastust.'), { task: 'S04', level: 4 }),
      'Kui aega jääb (12 min). Sina oled Tööinspektsiooni jurist (päriselt: 640 6000, E–R 9–15, jurist@ti.ee, tasuta). Küsi täpsustavaid küsimusi: kas leping on kirjalik, millal, kui palju. Vasta raadio faktide järgi; keerulisema küsimuse korral ütle: „Võite pöörduda töövaidluskomisjoni, see on riigilõivuta.” Õnnestunud, kui õpilane ütleb oma mure ühe-kahe lausega, kontrollib („Kas ma saan õigesti aru, et …?”) ja võtab kokku järgmise sammu.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('027_t_exit', 'Kontrolli end: võrdle.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Neli kuud katseaega on [lühem] kui pool aastat. (lühike)',
        'Ma eelistan kindlat palka suurele [lisatasule]. (lisatasu)',
        'Selles firmas on puhkus [pikem] kui seadus nõuab: kolmkümmend päeva. (pikk)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas võrdlemine on käes.')), {}), OLD_WHY['027_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.letter('027_t_letter', 'Kodus: kiri tööandjale enne allkirja.', 'Kirjuta kodus 120–150 sõna Denise või enda nimel: täna pakkumise eest, nimeta kaks punkti, mis ei vasta seadusele, ja palu need enne allkirjastamist parandada. Toon on viisakas ja kindel.', 'Lugupeetud personalijuht!', 'Lugupidamisega\n(sinu nimi)', [120, 150]), 'Tööandja loeb kirja ja parandab lepingu enne, kui keegi sellele alla kirjutab.')), { task: 'W13' }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('027_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mis on töölepingus sinu jaoks kõige olulisem ja miks.', [
        'Mis on sulle kõige olulisem: palk, aeg, puhkus või kindlus?',
        'Mida sa enne allkirja kindlasti küsiksid?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi ja ütleb, kas võrdlused on õiged.')), { task: 'S15' }), CUT_HOME),
      hide(homework('027_t_homework', ['1. Kiri tööandjale, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-028': {
    title: 'Kolleeg hilineb jälle — kuidas sellest rääkida?',
    phases: grammar('Kordamine: palve tingivas kõneviisis (kas me saaksime …?) · B2: fakt, mitte süüdistus — tegija jääb varju (uks jäi lahti, aruanne jäi tegemata, kokku lepiti), nimisõna tegevuse asemel (hilinemise tõttu, müra pärast), palve et-lausega (paluksin, et annaksid ette teada; oleks hea, kui …)'),
    format: 'infogap',
    topic: 'work',
    subtopic: 'colleagues',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest tülidest tööl ja järeldan lepitaja hoiaku, räägin kolleegiga murest faktidega ilma süüdistuseta ja lepin kokku lahenduse ning kirjutan juhile umbes 180-sõnalise kirja.',
    teacherPage: {
      goal: 'Радио с медиатором о конфликтах (3,5 мин), факт вместо обвинения (jäi tegemata, hilinemise tõttu, paluksin, et …), разговор со скрытой причиной; дома письмо руководителю 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); радио — один раз и утверждения 1–7; станция 3 — правило и письмо с пропусками, черновик 5 мин; разговор без встречного требования.',
      hook: '«Väide: parem on vaikida kui kolleegiga tülli minna.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — случай, когда кто-то не делал свою часть (работа, учёба, дом). Не исправляйте; отметьте, сказал ли он «alati» или «kunagi» — это тема урока.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: три отмеченных предложения из письма работодателю (027) и одна строка, что изменилось; затем утверждение (hook) устно',
        '5–25: станция 2 — 10 слов + 3 слова повторения: vaidlus, lahendus, kahetsema (2 мин), схема-круг «четыре шага» и картинка (3 мин), радио дважды (8 мин), 10 утверждений «верно / неверно», из них 2 на вывод (7 мин)',
        '25–49: станция 3 — просьба в условном наклонении одной строкой, B2: деятель в тени, -mise tõttu, et + условное (4 мин); письмо руководителю с 8 пропусками без банка (5 мин); черновик письма руководителю в классе (10 мин); уголок произношения: спокойная интонация (5 мин)',
        '49–70: станция 4 — разговор с информационным пробелом: ситуация A, B или C и 3 мин заметки, разговор 6–8 мин (у вас скрытая причина и встречное требование), карточка поддержки по желанию; выход: 30 секунд — забота без обвинения (3 мин); самопроверка (3 мин); рубрика (2 мин)',
        '70–75: домашнее задание: закончить письмо руководителю (170–190 слов), голосовое 1 мин, Harjuta → moodul 6',
        'Kui aega jääb (75–90): разговор с руководителем — договорённость не выполняется две недели; ученик называет факты, не обвиняет и соглашается с решением или предлагает своё',
      ],
      sources: 'Подкаст «Meeskond» — учебный текст KeeleSepp (ведущий Tarmo и медиатор Piret вымышлены). Общие факты: при споре с работодателем сначала бесплатная консультация юриста Tööinspektsioon, затем töövaidluskomisjon.',
      groups: 'Утверждение — каждый сам. Радио — каждый сам, утверждения на вывод сравнивают в паре. Разговор: один говорит о своей ситуации, другой получает вашу карточку (скрытая причина); потом меняются. В 1:1 вторая сторона — вы.',
      errors: [
        '«Sa jätsid jälle ukse lahti!» → «Eile jäi laouks lahti.» (факт без деятеля, jääma + lahti / -mata).',
        '«Hilinemisest tõttu» → «Hilinemise tõttu» (-mise + tõttu: родительный).',
        '«Ma paluksin, et sa annad …» → «Ma paluksin, et sa annaksid …» (после вежливой просьбы — условное наклонение и в et-предложении).',
        '«Kokku leppisime, et sa …» как упрёк → «Kokku lepiti, et …» (безлично звучит как факт).',
      ],
      notes: [
        'Формат — информационный пробел: у ученика факты (даты, последствия), у вас — скрытая причина другого человека и встречное требование. Ученику без работы: однокурсник, который не делает свою часть, или сосед по квартире (ситуации B и C в плане).',
        'Условная просьба (B1) — повтор одной строкой. Цель B2 — убрать обвинение из грамматики: безличный пассив и jääma + -mata делают факт фактом, номинализация (hilinemise tõttu) убирает «ты», просьба через et + условное звучит мягко. Это язык письма руководителю и протокола договорённости.',
        'Обратная связь, 2–3 цели: факт вместо alati / kunagi; просьба с et + -ksid; вопрос о причине. Во время разговора не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('028_d_revise', 'b1b2-027', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kirjas tööandjale märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kiri saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('028_d_talk', 'Väide: parem on vaikida kui kolleegiga tülli minna.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: millal pidid sina kellegi teise töö ära tegema (tööl, koolis või kodus) ja mida sa tegid.', [
        'Väide: „Parem on vaikida kui kolleegiga tülli minna.” Kas oled nõus? Miks?',
        'Millal pidid sina kellegi teise töö ära tegema? Mida sa tegid?',
      ], [60, 90]), 'Sinu kogemus näitab, millised sõnad tülis aitavad ja millised teevad asja hullemaks.'), { task: 'S07', fluency: true }),
      'Üks-ühele: räägi ka ise üks lugu. Ära paranda; lõpus ütle, kas õpilane ütles mõne „alati” või „kunagi” — see on tunni teema.')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('028_d_vocab', 'Tunni sõnad.', ['vahetus — смена', 'hilinema — опаздывать', 'süüdistama — обвинять', 'süüdistus — обвинение', 'mõju — последствие', 'ettepanek — предложение', 'kompromiss — компромисс', 'pinge — напряжение', 'lepitaja — медиатор', 'kokkulepe — договорённость']), { topic: ['süüdistama', 'lepitaja'] }), ['vaidlus', 'lahendus', 'kahetsema'])), 2, 20),
      purpose(B.diagram('028_d_scheme', 'cycle', { title: 'Skeem: mure ilma süüdistuseta on ring.', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, millise sammu kohta lepitaja näite toob ja mis juhtub, kui üks samm jääb vahele.', center: 'Rahulik vestlus', nodes: 'Fakt: millal ja mitu korda — mitte „alati”\nMõju: mis sellest juhtus\nMina-sõnum: mul on raske, kui …\nKüsimus ja ettepanek: mis juhtus? kas me saaksime …?\nKokkulepe kirja: kes mida teeb ja millal räägime uuesti' }, 'full', 'g_read'), 'Skeem näitab, kuidas väike mure ei kasva tüliks.'),
      why(teach(tag(withSource(purpose(B.examListen('028_d_listen', 'Kuulamine: raadiosaade „Meeskond”.', 'Raadiosaates „Meeskond” räägib saatejuht lepitajaga tülidest tööl. Loe enne väited läbi. Kuula saadet kaks korda ja otsusta iga väite kohta: õige või vale.', 'truefalse', [
        'Tarmo: Tere tulemast saatesse „Meeskond”! Täna räägime tülidest tööl. Minu külaline on lepitaja Piret, kes aitab meeskondadel vaidlusi lahendada. Piret, millest tülid tööl tavaliselt algavad?',
        'Piret: Harva suurtest asjadest. Tavaliselt algab kõik väikesest murest, millest keegi ei räägi. Kolleeg jääb paar korda hiljaks, keegi jätab nõud kraanikaussi, keegi räägib telefonis liiga valjusti. Inimesed vaikivad nädal, kaks, kuu. Ja siis ühel hommikul plahvatab keegi ning ütleb lause, mida ta hiljem kahetseb.',
        'Tarmo: Mis lause see tavaliselt on?',
        'Piret: Väga sageli on selles sõna „alati” või „mitte kunagi”. „Sa jääd alati hiljaks!” „Sa ei aita mitte kunagi!” Need sõnad teevad murest süüdistuse. Teine inimene ei kuule enam probleemi, vaid rünnakut, ja hakkab end kaitsma. Tavaliselt leiab ta kohe ühe päeva, kui ta tuli õigel ajal, ja vestlus läheb hoopis selle üle, kes on õigem.',
        'Tarmo: Kuidas siis rääkida?',
        'Piret: Ma õpetan nelja sammu. Esiteks fakt: mis juhtus, millal ja mitu korda. „Sel nädalal algas vahetus kolm korda veerand tundi hiljem.” Teiseks mõju: mis sellest juhtus. „Seetõttu pidid kaks inimest veokid kahekesi tühjaks laadima.” Kolmandaks mina-sõnum: „Mul on raske, kui ma ei tea, kas saan sinu peale loota.” Ja neljandaks küsimus või ettepanek: „Mis juhtus? Kas me saaksime midagi koos muuta?”',
        'Tarmo: Miks just küsimus?',
        'Piret: Sest me ei tea kunagi kogu lugu. Mul oli hiljuti juhtum, kus kolleegid olid ühe mehe peale pool aastat pahased, sest ta lahkus iga päev kell neli. Kõik arvasid, et ta on laisk. Kui lõpuks küsiti, selgus, et ta hoolitseb pärast tööd haige ema eest ja oli juhiga ammu kokku leppinud, et teeb oma tunnid hommikul ära. Keegi lihtsalt ei olnud seda meeskonnale öelnud.',
        'Tarmo: Kas murest tuleks kohe juhile rääkida?',
        'Piret: Minu soovitus on kõigepealt rääkida inimesega endaga, rahulikult ja nelja silma all. Kui kokkulepe ei pea, alles siis juhiga. Ja juhiga räägi samuti faktidega, mitte kuulujuttudega. Juht ei saa aidata, kui ta kuuleb ainult, et „kõik on pahased”.',
        'Tarmo: Kas kirjalikult on lihtsam?',
        'Piret: Lihtsam küll, aga mitte parem. Sõnumis puudub hääletoon ja lühike lause tundub kiiresti teravana. Raskest asjast tasub rääkida silmast silma. Kirjalikult võiks pärast vestlust kokkuleppe kokku võtta: kes mida teeb ja millal te uuesti räägite. Siis ei vaidle keegi kuu aja pärast, mida täpselt lubati.',
        'Tarmo: Ja kui tüli ei ole kolleegiga, vaid tööandjaga, näiteks palga pärast?',
        'Piret: Siis on see juba töövaidlus. Esmalt tasub küsida tasuta nõu Tööinspektsiooni juristilt. Kui kokkulepet ei tule, saab pöörduda töövaidluskomisjoni. Kuid kolleegide vahel lahendatakse enamik muresid ühe ausa vestlusega. Ja kui vestlus läks hästi, ärge unustage pärast nädalat uuesti küsida, kas kokkulepe töötab. Väike tänu teeb järgmise raske jutu palju kergemaks.',
        'Tarmo: Aitäh, Piret!',
      ], [
        ['Piret sõnul algavad tülid tööl tavaliselt suurtest probleemidest.', false],
        ['Enne tüli vaikivad inimesed sageli mitu nädalat.', true],
        ['Sõnad „alati” ja „mitte kunagi” muudavad mure süüdistuseks.', true],
        ['Süüdistuse peale hakkab teine inimene tavaliselt probleemi lahendama.', false],
        ['Piret nelja sammu esimene samm on mina-sõnum.', false],
        ['Kolleeg, kes lahkus iga päev kell neli, oli juhiga kokku leppinud.', true],
        ['Piret lugu näitab, et teise inimese käitumise põhjus võib teistele teadmata olla.', true],
        ['Piret soovitab murest kõigepealt juhile rääkida.', false],
        ['Piret arvates on raske jutu jaoks sõnum parem kui vestlus, sest see on lihtsam.', false],
        ['Kirjalik kokkuvõte aitab hiljem meeles pidada, mida kokku lepiti.', true],
      ], 'g_read'), 'Kuuled, kuidas lepitaja tülist räägib; kohe räägid sama rahulikult oma murest.'), 'KeeleSepp õppesaade „Meeskond” (raadiosaate vormis, kohandatud B2 tasemele)'), { voice: 'interview', task: 'L05', harno: 'L4' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist küsi pildi järgi: mida näitavad kell ja töökaust ning mida mees mõtleb? Õpilane loeb väited ja joonib alla võtmesõnad. Pärast: õpilane ütleb iga skeemi sammu kohta Piret näite ja paneb tähele, et Piret ei ütle kordagi „sa oled laisk”. Väited 7 ja 9 on järeldusväited (lepitaja hoiak): nõua põhjendust kuuldust. Saade on õppetekst, inimesed on välja mõeldud.'), [
        'Vale: „Harva suurtest asjadest. Tavaliselt algab kõik väikesest murest.”',
        'Õige: „Inimesed vaikivad nädal, kaks, kuu.”',
        'Õige: „Need sõnad teevad murest süüdistuse.”',
        'Vale: teine inimene „hakkab end kaitsma”.',
        'Vale: esimene samm on fakt — „mis juhtus, millal ja mitu korda”.',
        'Õige: ta „oli juhiga ammu kokku leppinud, et teeb oma tunnid hommikul ära”.',
        'Õige (järeldus): „Keegi lihtsalt ei olnud seda meeskonnale öelnud” — teised ei teadnud põhjust.',
        'Vale: „kõigepealt rääkida inimesega endaga”.',
        'Vale (järeldus): sõnum on „lihtsam küll, aga mitte parem” — raskest asjast tasub rääkida silmast silma.',
        'Õige: „Siis ei vaidle keegi kuu aja pärast, mida täpselt lubati.”',
      ]),
      hide(station(B.text('028_d_hook', 'Kas oled nõus?', '„Parem on vaikida kui kolleegiga tülli minna.” Kas oled nõus, osaliselt nõus või ei ole nõus? Ütle üks põhjus oma elust.'), 1, 12), CUT_HOOK),
      hide(purpose(B.dialogue('028_d_chat', 'Laovahetuse vestlus', 'Loe vahetuse vanema ja kolleegi sõnumeid.', 'Olga (vahetuse vanem)', 'Rauno (kolleeg)', [
        ['A', 'Rauno, kas sa saad täna lõpuks õigel ajal tulla? Sa jääd alati hiljaks ja kogu vahetus kannatab.'],
        ['B', 'Alati? Eile olin ma kohal kell 7.55. Ja sina ei ütle kunagi aitäh, kui ma pärast kella kuut kaste laon.'],
        ['A', 'Esmaspäeval, teisipäeval ja neljapäeval tulid sa alles kell 8.15. Sel ajal pidid Aivar ja Natalja kahekesi kolm veokit tühjaks laadima.'],
        ['B', 'Sind ei huvita üldse, miks ma hilinen. Sa mõtled ainult graafikule.'],
        ['A', 'Mind huvitab, aga ma ei tea põhjust. Vahetuse vanemana pean ma vastutama, et kaup läheb kella üheksaks välja.'],
        ['B', 'Bussigraafik muutus. Varem tuli buss 7.35, nüüd tuleb 7.55 ja ma jõuan alles 8.15.'],
        ['A', 'Seda ma ei teadnud. Kas me saaksime homme pärast vahetust viis minutit rääkida? Võib-olla leiame lahenduse.'],
        ['B', 'Olgu. Ja vabandust, see „sind ei huvita” oli liiga palju.'],
      ]), 'Päris tüli algab sageli sõnumist; siin näed, mis teeb asja hullemaks ja mis aitab.'), CUT_SHORT),
      hide(why(tag(purpose(B.table('028_d_facts', 'Fakt või süüdistus?', 'Otsusta iga lause kohta: fakt (saab kontrollida) või süüdistus (üldistab ja hindab inimest).', 'Lause vestlusest, Fakt või süüdistus?', [
        '„Sa jääd alati hiljaks.” | [süüdistus]',
        '„Eile olin ma kohal kell 7.55.” | [fakt]',
        '„Sina ei ütle kunagi aitäh.” | [süüdistus]',
        '„Esmaspäeval, teisipäeval ja neljapäeval tulid sa alles kell 8.15.” | [fakt]',
        '„Sind ei huvita üldse, miks ma hilinen.” | [süüdistus]',
        '„Varem tuli buss 7.35, nüüd tuleb 7.55.” | [fakt]',
      ], 'g_read'), 'Kui näed vahet, tead, millega vestlust alustada ja millega mitte.'), { task: 'R06' }), OLD_WHY['028_d_facts']), CUT_DRILL),
      hide(B.know('028_d_know', ['Kui tüli ei ole kolleegiga, vaid tööandjaga — näiteks palga, puhkuse või lepingu lõpetamise pärast —, võib pöörduda töövaidluskomisjoni. Avaldus on riigilõivuta ja see vaadatakse läbi 45 kalendripäeva jooksul. Enne seda tasub küsida tasuta nõu Tööinspektsiooni juristilt (telefon 640 6000).'], 'eesti.ee, „Töövaidlus”; Tööinspektsioon, nõustamisteenus (ti.ee)', 'Kas teadsid? Töövaidluskomisjon'), CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('028_p_notice', 'Märka: kuidas öelda fakt ilma süüdistuseta?', [
        'Saatest: Sel nädalal algas vahetus kolm korda veerand tundi hiljem · Seetõttu pidid kaks inimest … · Mul on raske, kui … · Kas me saaksime …? · süüdistus: „Sa jääd alati hiljaks!”',
        'Kordamine (B1): ettepanek tingivas kõneviisis — Kas me saaksime …? · Võib-olla **võiksime** …',
        'B2: tegija jääb varju — „Sa jätsid ukse lahti.” → Laouks jäi lahti. · „Sa ei saatnud kaupa välja.” → Kaup jäi **väljastamata** (jääma + -mata) · „Sa lubasid …” → Me **leppisime** kokku, et … / Kokku lepiti, et … (fakt, mitte etteheide).',
        'B2: nimisõna tegevuse asemel — „Kuna sa hilinesid, …” → Hilinemise tõttu … · vahetus algas **hilinemisega** · bussigraafiku **muutmise** tõttu · -mine → -mise **tõttu** / -mise **pärast**.',
        'B2: palve et-lausega — Ma **paluksin**, et sa annaksid ette teada. · **Oleks** hea, kui me lepiksime kokku … · Kas oleks võimalik, et me muudaksime …? (tingiv kõneviis ka kõrvallauses).',
        'Kirjas juhile: faktid (kuupäev, mitu korda) → mõju → mida on juba proovitud → ettepanek — mitte „kõik on pahased”.',
        'Vene keeles „из-за опоздания” on eesti keeles -mise tõttu (hilinemise tõttu); „осталось несделанным” = jäi tegemata — tegija jääb varju.',
      ], 'full'), 'Kordamine ühe minutiga (kas me saaksime, võib-olla võiksime). Siis B2 samm: süüdistus elab grammatikas („sa jätsid”, „sa ei teinud”). Lase õpilasel öelda saatest üks fakt ja üks süüdistus ning muuta süüdistus faktiks kahel viisil (laouks jäi lahti; hilinemise tõttu …). Rõhutatud on ainult vormid, mida õppija kirjas juhile ise kirjutab.'), 3, 24),
      hide(why(purpose(B.transformation('028_p_forms', 'Süüdistusest faktiks.', 'Kirjuta lause uuesti nii, et see ütleb fakti või palub viisakalt. Alusta antud sõnadega. Panka ei ole.', [
        ['Sa jätsid jälle laoukse lahti.', 'Laouks …', 'Laouks jäi lahti.|Laouks jäi jälle lahti.'],
        ['Sa ei teinud nädala aruannet valmis.', 'Nädala aruanne …', 'Nädala aruanne jäi tegemata.|Nädala aruanne jäi valmis tegemata.'],
        ['Sa lubasid koosolekul, et saadad tabeli reedeks.', 'Koosolekul lepiti kokku, et …', 'Koosolekul lepiti kokku, et tabel saadetakse reedeks.|Koosolekul lepiti kokku, et tabel saadetakse ära reedeks.'],
        ['Kuna sa hilinesid, pidid teised kahekesi laadima.', 'Hilinemise tõttu …', 'Hilinemise tõttu pidid teised kahekesi laadima.'],
        ['Sa räägid nii valjusti, et ma ei kuule klienti.', 'Müra tõttu …', 'Müra tõttu ei kuule ma klienti.|Müra tõttu ma ei kuule klienti.'],
        ['Anna mulle ette teada, kui hiljaks jääd!', 'Ma paluksin, et …', 'Ma paluksin, et annaksid mulle ette teada, kui hiljaks jääd.|Ma paluksin, et sa annaksid mulle ette teada, kui hiljaks jääd.|Ma paluksin, et sa annaksid mulle ette teada, kui sa hiljaks jääd.'],
        ['Me peame selle asja kohe ära lahendama.', 'Oleks hea, kui …', 'Oleks hea, kui me lahendaksime selle asja kohe ära.|Oleks hea, kui lahendaksime selle asja kohe ära.|Oleks hea, kui me selle asja kohe ära lahendaksime.'],
        ['Sa unustad alati kassa korrastada.', 'Eile ja täna …', 'Eile ja täna jäi kassa korrastamata.'],
        ['Muuda graafikut, muidu lähen juhi juurde!', 'Kas oleks võimalik, et …', 'Kas oleks võimalik, et muudaksime graafikut?|Kas oleks võimalik, et me muudaksime graafikut?|Kas oleks võimalik, et sa muudaksid graafikut?'],
      ], 'full', 'g_notice'), 'Sama mure kõlab nüüd nii, et teine kuulab, mitte ei kaitse end.'), [
        'Tegija varju: jääma + lahti — laouks jäi lahti.',
        'Tegemata töö: jääma + -mata — aruanne jäi tegemata.',
        'Lubadus → umbisikuline: kokku lepiti, et tabel saadetakse …',
        'Kuna sa hilinesid → hilinemise tõttu; tegusõna kohe järel: pidid.',
        'Sa räägid valjusti → müra tõttu; tegusõna kohe järel: ei kuule ma.',
        'Käsk → ma paluksin, et + tingiv kõneviis: annaksid.',
        'Peame → oleks hea, kui + tingiv kõneviis: lahendaksime.',
        '„Alati” → fakt kuupäevaga ja -mata: eile ja täna jäi kassa korrastamata.',
        'Ähvardus → kas oleks võimalik, et + tingiv kõneviis: muudaksime.',
      ]), CUT_V6_FORM),
      voiceCorner('028_p_voice', 'rahulik intonatsioon.', 'Kuula õpetajat ja loe järele. Fakt ja küsimus kõlavad rahulikult, hääl ei tõuse etteheiteks.', [
        'Sel nädalal algas vahetus kolmel päeval veerand tundi hiljem.',
        'Mul on raske, kui ma ei tea, kas saan sinu peale loota.',
        'Mis juhtus?',
        'Kas me saaksime midagi koos muuta?',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — intonatsioon. Eesti küsimus küsisõnaga (Mis juhtus?) langeb lõpus; kõrge ja terav hääl teeb rahulikust faktist süüdistuse. Loe iga rida esmalt ärritunult, siis rahulikult; õppija kordab rahulikku varianti. Sama toon aitab jaamas 4 vestluses.'),
      why(purpose(B.formtext('028_p_mail', 'Kiri juhile: palun abi.', 'Vahetuse vanem kirjutab juhile. Kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Teema: hommikuse vahetuse algus', [
        'Tere!',
        '',
        'Pöördun teie poole hommikuse vahetuse töökorralduse [pärast|tõttu] (põhjus). Tahan kohe öelda, et suhe kolleegiga on hea ja ma ei soovi kedagi süüdistada.',
        '',
        'Faktid on järgmised. Novembris algas hommikune vahetus kuuel päeval [hilinemisega] (hilinemine; kuidas?), keskmiselt viisteist minutit hiljem. Kahel päeval jäi kaup õigel ajal [väljastamata] (väljastama; jääma + -mata).',
        '',
        'Rääkisime kolleegiga kaks nädalat tagasi ja [leppisime] (kokku leppima; meie) kokku, et ta annab hilinemisest ette teada. Selgus, et bussigraafiku [muutmise] (muutma) tõttu jõuab ta tööle alles pärast vahetuse algust.',
        '',
        'Kokkulepe on kahjuks pidanud ainult osaliselt. Seetõttu [paluksin] (paluma; viisakalt), et arutaksime koos, kas vahetuse algust saaks nihutada. Ise pakun, et me [võiksime] (võima; ettepanek, meie) proovida uut algusaega kaks nädalat. [Oleks] (olema; viisakalt) hea, kui leiaksime aega järgmisel nädalal.',
        '',
        'Lugupidamisega\nhommikuse vahetuse vanem',
      ]), 'Selline kiri annab juhile faktid ja lahenduse, mitte kaebuse.'), [
        'Põhjus → -e pärast või -e tõttu: töökorralduse pärast.',
        'Kuidas algas? → kaasaütlev: hilinemisega.',
        'jääma + -mata: väljastamata.',
        'kokku leppima, meie, minevik: leppisime (kokku).',
        '-mise tõttu: muutma → muutmise tõttu.',
        'Viisakas palve → tingiv kõneviis: paluksin.',
        'Ettepanek → tingiv kõneviis: võiksime.',
        'Viisakas soov → oleks hea, kui …',
      ]),
      purpose(draft('028_p_draft', 'kiri juhile', 'Kirjuta kirja algus, vähemalt 6 lauset: mure, kaks fakti kuupäevadega ja mõju, ilma „alati” ja „kunagi”.', 'ülesande täitmine ja register (faktid, mitte süüdistus; viisakas toon juhile)', [], [6, 9]), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(tag(B.table('028_p_register', 'Vestlusgrupis või kirjas juhile?', 'Vasakul on lause töö vestlusgrupist. Paremas veerus on sama mõte kirjas juhile. Kirjuta lünka puuduv sõna.', 'Vestlusgrupis, Kirjas juhile', [
        'Jälle on keegi hiljaks jäänud!!! | Sel nädalal algas vahetus kolm korda [hilinemisega].',
        'Kõik on pahased. | Meeskonnas on tekkinud [pinge].',
        'Kaup jäi jälle välja saatmata, sest keegi ei teinud oma tööd. | Kaup jäi kahel päeval õigel ajal [väljastamata].',
        'Ma ei jaksa enam teiste eest töötada! | Mul on [raske], kui pean pidevalt teise inimese ülesandeid tegema.',
        'Tehke midagi! | [Paluksin] teie abi, et leida lahendus.',
        'Ta lubas, aga ei teinud. | Eelmisel kuul lepiti [kokku], et ta annab hilinemisest ette teada.',
        'Muutke graafikut ära! | Kas [oleks] võimalik vahetuse algust veerand tundi nihutada?',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas vihane sõnum muutub kirjaks, millele juht vastab.'), [
        'Hüüe → fakt: algas hilinemisega (mitu korda, millal).',
        '„Kõik on pahased” → meeskonnas on tekkinud pinge.',
        'Keegi ei teinud → tegija varju: jäi väljastamata.',
        'Ma ei jaksa → mina-sõnum: mul on raske, kui …',
        'Käsk → viisakas palve: paluksin.',
        'Ta lubas → umbisikuline: lepiti kokku.',
        'Käsk → küsimus: kas oleks võimalik …?',
      ]), CUT_V6_REGISTER),
      hide(why(tag(purpose(B.choice('028_p_better', 'Mis lause aitab?', 'Vali iga olukorra jaoks lause, mis ütleb fakti või ettepaneku, ei süüdista ja on keeleliselt õige.', [
        ['Kolleeg jättis nädal aega oma tassid köögilauale.', 'Sel nädalal jäid köögis kolm korda sinu tassid lauale.', 'Sa ei pese kunagi oma tasse!', 'Sina oled meie köögis kõige laisem.'],
        ['Kursusekaaslane ei saatnud ühise esitluse oma osa tähtajaks.', 'Tähtaeg oli eile ja sinu osa ei ole veel kaustas.', 'Sind see esitlus üldse ei huvita.', 'Sa jätad alati kõik viimasele minutile.'],
        ['Sa oled vahetuse vanem ja pead kolleegile pausidest ütlema.', 'Vahetuse vanemana pean ütlema, et pause on päevas kaks.', 'Vahetuse vanemaks pean ütlema, et pause on päevas kaks.', 'Vahetuse vanem pean ütlema, et pause on päevas kaks.'],
        ['Kolleeg räägib telefonis nii valjusti, et sa ei kuule klienti.', 'Mul on raske klienti kuulda, kui kõrval räägitakse valjusti telefonis.', 'Sa karjud kogu aeg telefoni!', 'Kas sa saad lõpuks vait olla?'],
        ['Sa tahad pakkuda lahendust.', 'Kas me saaksime vahetuse algust veerand tundi hilisemaks nihutada?', 'Sa pead lihtsalt varem ärkama.', 'Las juht otsustab, mina ei tea.'],
        ['Sa räägid sõbraga, kes töötab samas firmas sinu ülemusena.', 'Ütlen seda sõbrana, mitte töötajana: sa näed väsinud välja.', 'Ütlen seda sõbraks, mitte töötajaks: sa näed väsinud välja.', 'Ütlen seda sõber, mitte töötaja: sa näed väsinud välja.'],
      ], 'full', 'g_notice'), 'Õige lause hoiab tööl head suhet; vale lause teeb väikesest murest tüli.'), { task: 'G14' }), OLD_WHY['028_p_better']), CUT_DRILL),
    ],
    transfer: [
      hide(station(purpose(B.planning('028_t_plan', 'Vestlus: olukord ja plaan (3 minutit).', 'Vali üks olukord. A) Töö: kolleeg tuli sel kuul viis korda hiljem ja sina tegid tema töö; kahel päeval jäi sul lõunapaus vahele. B) Kool: kursusekaaslane, kellega teete koos esitlust, ei ole kahe nädala jooksul vastanud ja esitlus on reedel. C) Kodu: korterikaaslane ei vii prügi välja, kuigi lepiti kokku, et teeb seda esmaspäeviti ja neljapäeviti. Kirjuta märksõnad. Edukriteeriumid: 1) vähemalt kaks fakti ilma „alati / kunagi”-ta; 2) mina-sõnum ja küsimus põhjuse kohta; 3) kokkulepe: kes, mida ja millest alates.', ['Minu olukord (A, B või C):', 'Kaks fakti ja mõju:', 'Mina-sõnum ja küsimus:', 'Minu ettepanek (kompromiss):'], 1), 'Kui faktid on enne kirjas, ei lähe vestlus süüdistusteks.'), 4, 25, { final: 'negotiate' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('028_t_talk', 'Räägi temaga (6–8 minutit).', 'Vali olukord A, B või C. Räägi murest faktidega ja leppige kokku lahendus. Reageeri, kui ta ütleb midagi uut.',
        'Olukord (vali üks): A) Töö: kolleeg tuli sel kuul viis korda hiljem, sina tegid tema töö ja kahel päeval jäi lõunapaus vahele. B) Kool: kursusekaaslane, kellega teete reedeks esitlust, ei ole kaks nädalat vastanud. C) Kodu: korterikaaslane ei vii prügi välja, kuigi lepiti kokku, et teeb seda esmaspäeviti ja neljapäeviti. Teine inimene ei tea veel, et see sind häirib.\nSinu eesmärk: rahulik kokkulepe — kes teeb mida ja millest alates.\nPiirang: sa ei tea, miks ta nii teeb; küsi temalt.',
        'Teise inimese kaart on õpetajal: tema põhjus ja üks vastunõue.',
        ['Sel nädalal algas … Seetõttu …', 'Ma paluksin, et …'], ['Aga sina ka …!', 'Mul on põhjus: …']), 'Tulemus: kokkulepe, mille te mõlemad päriselt täidate.'), 'infogap',
      ['Sel nädalal juhtus … mitu korda. Seetõttu …', 'Mul on raske, kui … Mis juhtus?', 'Ma paluksin, et … Kas leppime kokku, et …?'],
      'Pane kokkulepe lõpus ühe lausega kirja: kes teeb mida, millest alates ja millal te seda koos kontrollite.', { task: 'S05' }),
      'Õpetaja kaart (A: kolleeg, B: kursusekaaslane, C: korterikaaslane). Varjatud info: A — lasteaed avab alles kell 7.45 ja sa ei saa last varem viia; B — sinu vanaema on haiglas, telefon oli mitu päeva kinni; C — sa arvasid, et prügi viib see, kes viimasena köögist lahkub. Üks vastunõue: „Aga sina jätad ka …” (nõud, vahetuse kaardi, esitluse failid). Takistused ükshaaval: 1) alguses kaitse end („Kes sulle seda ütles?”); 2) kui õpilane ütleb „alati” või „kunagi”, solvu; 3) kui ta küsib põhjust, räägi. Õnnestunud, kui õpilane ütleb vähemalt kaks fakti ilma „alati / kunagi”-ta, ühe mina-sõnumi, küsib põhjust, reageerib vastunõudele ja te jõuate kokkuleppele (kes, mida, millest alates). Enne vestlust valib õppija olukorra ja märgib 3 minutiga kaks fakti; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 21, { final: 'negotiate' }),
      exitTalk('028_t_say', 'Ütle 30 sekundiga oma mure ilma süüdistuseta: fakt, mõju, mina-sõnum ja ettepanek.', ['Mis juhtus, millal ja mitu korda?', 'Mis sellest juhtus?', 'Mida sa palud või pakud?'], 'Kas õppija ütleb fakti ilma „alati / kunagi”-ta, kas mina-sõnum on olemas ja kas palve on tingivas kõneviisis (paluksin, et …)?', 'S05'),
      keepPlace(purpose(selfCheck('028_t_self', ['Sain saatest aru ja järeldasin lepitaja hoiaku.', 'Ütlesin fakti ilma süüdistuseta: jäi tegemata, hilinemise tõttu, paluksin, et …', 'Küsisin põhjust, reageerisin vastunõudele ja leppisin kokku lahenduse.'], 'Kokkulepe tehtud', 'Ma oskan tülist rahulikult rääkida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      teach(tag(homeTask(homeLines(purpose(B.examWriting('028_t_boss', 'Kodus: kiri juhile (umbes 180 sõna).', `Lõpeta tunni mustand: kiri juhile, 170–190 sõna. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Kokkulepe, mille tunnis vestluses tegid, ei ole kaks nädalat pidanud. Kirjuta juhile (koolis õppejõule, kodus korteriühistu esimehele) ja palu abi. Ära süüdista: kasuta fakte.',
        points: ['mis on mure ja et sa ei soovi kedagi süüdistada', 'faktid (kuupäevad, mitu korda) ja mõju', 'mida olete juba proovinud ja mis selgus', 'sinu ettepanek ja palve kohtumiseks'],
        words: [170, 190],
      }), 'Juht saab aidata, sest ta näeb fakte ja lahendust, mitte kuulujutte.'), 3)), { task: 'W13', main: true, level: 4 }),
      'Kodus kirjutab iga õppija oma kirja üksi. Järgmise tunni alguses oled sina juht: loe kiri, küsi üks täpsustav küsimus („Mis kuupäevadel see juhtus?”) ja ütle, kas kirjas on fakt, mõju, proovitud lahendus ja ettepanek.'),
      writingRubric('028_t_rubric', 'Hindamisjuhend: kiri juhile (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere! Mul on probleem. Minu kolleeg jääb alati hiljaks ja ma pean tema tööd tegema. Ta ei hooli üldse. Me rääkisime ja ta lubas, aga ei teinud. Kõik on pahased. Palun tehke midagi, et ta tuleks õigel ajal. Ma paluksin, et te räägite temaga.” Hinnang: ülesanne 2 (mure ja proovitud lahendus on olemas, kuid faktid ja oma ettepanek puuduvad), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 1 („alati”, „ei hooli üldse”, „kõik on pahased” on süüdistused, mitte faktid; „Tehke midagi” ei sobi juhile), grammatika 2 („Ma paluksin, et te räägite” → et te räägiksite; muidu vormid on enamasti õiged). Kui õppija asendab süüdistused kuupäevade ja mõjuga (Novembris algas vahetus kuuel päeval hilinemisega …), lisab ettepaneku ja parandab et-lause, saab ta 9/12 (75 %).', true),
      hide(station(tag(purpose(B.reading('028_t_card', 'Sinu olukord', 'Vali üks olukord ja kirjuta enne rääkimist üles.', 'Kolm olukorda', 'Vali üks olukord:\n\nA) Töö: kolleeg tuli sel kuul viis korda hiljem ja sina tegid tema töö. Kahel päeval jäi sul lõunapaus vahele.\n\nB) Kool: kursusekaaslane, kellega teete koos esitlust, ei ole kahe nädala jooksul vastanud ja esitlus on reedel.\n\nC) Kodu: korterikaaslane ei vii prügi välja, kuigi lepiti kokku, et teeb seda esmaspäeviti ja neljapäeviti.', [
        ['Kaks fakti: millal ja mitu korda?'],
        ['Üks mõju: mis juhtus sinuga või teistega?'],
        ['Üks ettepanek: mida sa pakud?'],
      ], 'g_read'), 'Kui faktid on enne kirjas, ei lähe vestlus süüdistusteks.'), { task: 'R07' }), 4, 15, { final: 'negotiate' }), 'a 56-word „reading” (audit 2026-11-25): the three situations are now in the plan 028_t_plan'),
      hide(extension(teach(tag(purpose(B.rolecards('028_t_more', 'Rollimäng: juhi juures.', 'Kokkulepe ei pidanud. Räägi juhiga ja palu abi, ilma kolleegi süüdistamata.',
        'Olukord: kolleegiga tehtud kokkulepe ei ole kaks nädalat pidanud ja meeskonnas on pinge.\nSinu eesmärk: juht teab fakte ja te lepite kokku järgmise sammu.\nPiirang: sa ei taha, et kolleeg saaks karistuse.',
        'Juhi kaart on õpetajal.',
        ['Kolleegina pöördun teie poole, sest …', 'Faktid on sellised: …', 'Ma ei taha vaielda ega kedagi süüdistada, aga …'], ['Miks te kohe ei tulnud?', 'Mida te ise ette paneksite?']), 'Juht saab aidata ainult siis, kui ta teab fakte, mitte kuulujutte.'), { task: 'S10', level: 4 }),
      'Kui aega jääb (12 min). Sina oled juht. Varjatud info: sa tead, et bussigraafik muutus; vahetuse algust saab nihutada 15 minutit, aga ainult kogu vahetusel. Takistused: 1) „Miks te kohe ei tulnud?” 2) „Kas te tahate, et ma annan talle hoiatuse?” Õnnestunud, kui õpilane ütleb faktid, ei süüdista ja nõustub lahendusega või pakub oma.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('028_t_exit', 'Kontrolli end: roll ja muutus.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Ütlen seda sulle praegu [kolleegina], mitte ülemusena, sest tahan aidata. (kolleeg)',
        'Uue [töötajana] ei teadnud ma esimesel nädalal veel kõiki maja reegleid. (töötaja)',
        'Pärast kolmekuulist koolitust valiti Natalja eelmisel kuul vahetuse [vanemaks]. (vanem)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas roll ja muutus on käes.')), {}), OLD_WHY['028_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.letter('028_t_summary', 'Kodus: kokkuleppe kokkuvõte.', 'Kirjuta kodus 120–150 sõna: e-kiri inimesele, kellega täna rääkisid (kolleeg, kursusekaaslane või korterikaaslane). Võta kokku, mis juhtus (faktid), mida kumbki nüüd teeb ja millal te uuesti räägite. Ära süüdista.', 'Tere!', 'Parimat\n(sinu nimi)', [120, 150]), 'Kirjalik kokkuvõte hoiab kokkuleppe meeles ka siis, kui tuju on halb.')), { task: 'W12', main: true, level: 4 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('028_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: olukord, kus lahendasid tüli rahulikult (tööl, koolis või kodus).', [
        'Mis juhtus ja millised faktid sa teisele inimesele ütlesid?',
        'Kuidas te lõpuks kokku leppisite ja kas kokkulepe pidas?',
      ], [60, 120]), 'Õpetaja kuulab sinu loo ja ütleb, kas räägid faktidega.')), { task: 'S15' }), CUT_HOME),
      hide(homework('028_t_homework', ['1. Kokkuleppe kokkuvõte, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-029': {
    title: 'Kas sinu oskusest saaks väike äri?',
    phases: grammar('Kordamine: plussid ja miinused ühes lauses (ühelt poolt … teiselt poolt, kuigi) · B2: plaan ja tingimus — kavatsen / plaanin + da, hakkan + ma, selleks et + da, et + tingiv kõneviis; eeldusel / tingimusel, et …; seni kuni …; kuidas? -des (alustades väikselt, arvestades hinda)'),
    format: 'project',
    topic: 'work',
    subtopic: 'own-business',
    canDo: 'Ma saan aru umbes 500-sõnalisest artiklist hobist äriks ja järeldan autori hoiaku, esitlen oma idee plaani pangatöötajale ka siis, kui ta toob ootamatu takistuse, ning kirjutan umbes 180-sõnalise arutluse, kas ja millistel tingimustel ma prooviksin.',
    teacherPage: {
      goal: 'Статья «Hobist äriks» (≈ 500 слов, вывод), язык плана и условия (kavatsen + da, selleks et, eeldusel, et, -des), презентация идеи банку со скрытой информацией; дома рассуждение 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: «Parandatud versioon» (3 мин); статья — абзацы 1–4 и вопросы 1–5; станция 3 — правило и план с пропусками, черновик 5 мин; презентация без вашей новости.',
      hook: '«Väide: hobist ei tohiks teha tööd.» Ученик сразу говорит, согласен ли, и одну причину, потом минуту — что он умеет так хорошо, что его просят о помощи, и брал ли он за это деньги. Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: три отмеченных предложения из письма руководителю (028) и одна строка, что изменилось; затем утверждение (hook) устно',
        '5–23: станция 2 — 10 слов + 3 слова повторения: loobuma, hobi, kahetsema (2 мин), схема ettevõtluskonto / FIE и картинка (3 мин), статья (8 мин), 7 вопросов, из них 3 на вывод (5 мин)',
        '23–48: станция 3 — «за и против» одной строкой, B2: план и условие (5 мин); уголок произношения: долгие звуки (5 мин); план на одну страницу с 9 пропусками без банка (5 мин); черновик рассуждения в классе (10 мин)',
        '48–70: станция 4 — 3 мин заметки (идея, клиент, цена, условие), презентация 2 минуты «работнику банка» с вопросами и скрытой информацией (6–8 мин), карточка поддержки по желанию; выход: 30 секунд — план и первый шаг (3 мин); самопроверка (3 мин); рубрика (3 мин)',
        '70–75: домашнее задание: закончить рассуждение (170–190 слов), одногруппник отвечает (две звезды, пожелание, контраргумент), голосовое 1 мин, Harjuta → moodul 6',
        'Kui aega jääb (75–90): мини-дебаты «должно ли хобби остаться хобби?» — каждый 1 минута, потом 3 минуты свободно, голосование',
      ],
      sources: 'Статья — учебный текст KeeleSepp, без статистики. Общие факты (Maksu- ja Tolliamet, eesti.ee): ettevõtluskonto — банк сам перечисляет налог, расходы не вычитаются; FIE ведёт учёт и подаёт декларации, может вычитать расходы, отвечает всем личным имуществом. Налоговых советов сверх этого не давайте: точные вопросы — в Maksu- ja Tolliamet.',
      groups: 'Утверждение — каждый сам. Статья — каждый сам, вопросы на вывод сравнивают в паре. Презентация: каждый делает свою карточку, второй — «работник банка» с вашими вопросами; в 1:1 банк — вы.',
      errors: [
        '«Ma kavatsen alustama» → «Ma kavatsen alustada» (kavatsema / plaanima + da); но «hakkan küpsetama» (+ ma).',
        '«Selleks et leian kliente» → «Selleks et leida kliente» или «et leiaksin kliente».',
        '«Kui tellimusi tuleb rohkem, ma registreerin …» → «…, registreerin ma …» (после придаточного глагол первым).',
        '«eeldusel, kui …» → «eeldusel, et …».',
      ],
      notes: [
        'Формат — мини-проект: продукт — карточка идеи (что, кому, цена, ettevõtluskonto или FIE, плюс и минус, условие, первый шаг). Ученику, который не хочет своё дело: идея друга или подработка (частные уроки, вязание для ярмарки, ремонт велосипедов). Пенсионеру — носки на ярмарку, маме — торты, студенту — репетиторство.',
        '«За и против» (B1, модуль 5) — повтор одной строкой. Цель B2 — язык плана: намерение (kavatsen + da), цель (selleks et), условие (eeldusel, et; seni kuni) и способ (-des). Это язык бизнес-плана и заявки на стартовую поддержку.',
        'Обратная связь, 2–3 цели: da / ma после глагола плана; глагол первым после придаточного; конкретное условие и первый шаг. Во время презентации не перебивать, 3 замечания в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('029_d_revise', 'b1b2-028', 'Kirjuta ümber kolm lauset, mille õpetaja sinu kirjas juhile märkis. Ütle ühe reaga, mis muutus.'), 'Sinu kiri saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('029_d_talk', 'Väide: hobist ei tohiks teha tööd.', 'Ütle kohe, kas oled väitega nõus, ja üks põhjus. Siis räägi umbes minut: mida sa oskad nii hästi, et teised küsivad sinult abi, ja kas oled selle eest kunagi raha saanud.', [
        'Väide: „Hobist ei tohiks teha tööd.” Kas oled nõus? Miks?',
        'Mida sa oskad nii hästi, et teised küsivad sinult abi? Kas oled selle eest raha saanud?',
      ], [60, 90]), 'Sinu oskus on selle tunni projekti algus.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise, mida oskad ja kas oled selle eest raha saanud. Ära paranda; kirjuta tahvlile õpilase oskus — sellest saab jaamas 4 idee kaart. Kui õpilane ütleb „ma ei oska midagi”, küsi: „Mida su sõbrad või pere sinult kõige sagedamini paluvad?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('029_d_vocab', 'Tunni sõnad.', ['ettevõtja — предприниматель', 'ettevõtluskonto — предпринимательский счёт', 'FIE (füüsilisest isikust ettevõtja) — ИП', 'tellimus — заказ', 'tulu — доход', 'kulu — расход', 'maha arvama — вычитать', 'vastutama — отвечать', 'tagasiside — обратная связь', 'kavatsema — намереваться']), { topic: ['ettevõtluskonto', 'FIE (füüsilisest isikust ettevõtja)'] }), ['loobuma', 'hobi', 'kahetsema'])), 2, 18),
      purpose(B.diagram('029_d_scheme', 'compare', { title: 'Skeem: ettevõtluskonto või FIE?', instruction: 'Vaata skeemi enne lugemist. Lugedes lisa kummalegi poolele üks näide tekstist: kellele see tee sobib?', left: 'Ettevõtluskonto', right: 'FIE (füüsilisest isikust ettevõtja)', leftItems: 'klient maksab kontole, pank kannab maksu ise edasi\narvestust pidada ei ole vaja\nkulusid maha arvata ei saa', rightItems: 'arvestus ja deklaratsioonid on sinu töö\nkulud (materjal, tööriistad) saab maha arvata\nvastutad kogu oma varaga' }, 'full', 'g_read'), 'Skeem aitab sul tekstist leida, kumb tee sobib just sinu ideele.'),
      why(teach(tag(purpose(B.reading('029_d_text', 'Loe artiklit.', 'Loe artiklit (8 minutit) ja vasta küsimustele. Küsimustele 5–7 vastust tekstis sõna-sõnalt ei ole: järelda ja näita lauset.', 'Hobist äriks: kolm küsimust enne esimest arvet', [
        'Paljud meist oskavad midagi nii hästi, et sõbrad küsivad: „Miks sa seda raha eest ei tee?” Üks küpsetab torte, mida tuttavad tellivad igaks sünnipäevaks, teine parandab jalgrattaid, kolmas annab lastele matemaatika eratunde. Ühel hetkel tekib küsimus, kas hobist võiks saada väike äri. Enne esimest arvet tasub endale ausalt vastata kolmele küsimusele.',
        'Esimene küsimus on, kas keegi on päriselt valmis maksma. Sõprade kiitus on meeldiv, kuid see ei tähenda veel, et võõras inimene ostaks. Seepärast soovitavad nõustajad alustada väikselt: pakkuda teenust kõigepealt tuttavate tuttavatele, küsida neilt ausat tagasisidet ja vaadata, kas tellimusi tuleb ka siis, kui sa ise ei küsi. Mõni kuu proovimist näitab rohkem kui pikk äriplaan, mis jääb sahtlisse.',
        'Teine küsimus on, kuidas tulu ametlikult deklareerida. Eestis on alustajal kaks lihtsamat teed. Ettevõtluskonto on pangakonto, kuhu klient maksab ja kust pank kannab maksu ise maksuametile. Midagi ei pea raamatupidamises arvestama, kuid kulusid ei saa maha arvata: maks tuleb maksta kogu summalt, isegi kui suure osa rahast kulutasid materjalile. Füüsilisest isikust ettevõtja ehk FIE peab ise arvestust pidama ja deklaratsioone esitama, see-eest saab ta kulud maha arvata. Teisalt vastutab FIE oma kohustuste eest kogu oma varaga. Seega sobib ettevõtluskonto pigem neile, kellel kulusid peaaegu ei ole, näiteks eratundide andjale, FIE aga neile, kes ostavad palju materjali või tööriistu.',
        'Kolmas küsimus on kõige raskem: mis juhtub sinu ajaga? Hobi on rõõm, sest sa teed seda siis, kui tahad. Äri tähendab tähtaegu, kliente, kes muudavad meelt, ja õhtuid, mil tuleb kirjadele vastata. Paljud alahindavad ka seda, kui palju aega võtavad kirjavahetus, arved ja sõit kliendi juurde. Mitu väikeettevõtjat on rääkinud, et nende lemmiktegevus muutus esimesel aastal kohustuseks ja rõõm kadus. Teised ütlevad vastupidi, et alles siis, kui nende tööd hakati hindama ka rahas, said nad aru, et nende oskus on väärtuslik.',
        'Kuidas siis otsustada? Nõustajad soovitavad panna plaani kirja ühe lehekülje pikkusena: mida ma pakun ja kellele, mis hinnaga, kui palju aega see võtab ja mis on minu esimene samm. Hinna tasub arvutada ausalt. Paljud alustajad küsivad liiga vähe, sest neil on piinlik raha küsida. Kui tordi tegemine võtab viis tundi ja materjal maksab kakskümmend eurot, ei ole kolmkümmend eurot äri, vaid heategevus.',
        'Lõpuks ei pea äri olema kõik või mitte midagi. Paljud jätkavad palgatööd ja teevad oma äri esialgu paar õhtut nädalas. Kui tellimusi tuleb järjest rohkem, saab otsustada, kas võtta riski ja anda oma ideele rohkem aega. Kui ei tule, on alles jäänud hobi, kogemus ja teadmine, et proovisid. Ka see on tulemus, mida kahetseda ei tule.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Milliseid kolme hobi toob autor esimeses lõigus näiteks?', 'tordid, jalgrataste parandamine, eratunnid'],
        ['Miks soovitavad nõustajad alustada väikselt?', 'et näha, kas võõrad on päriselt valmis maksma'],
        ['Mis on ettevõtluskonto peamine puudus?', 'kulusid ei saa maha arvata; maks tuleb kogu summalt'],
        ['Kellele sobib autori sõnul pigem FIE?', 'neile, kes ostavad palju materjali või tööriistu'],
        ['Mida tahab autor öelda lausega „ei ole kolmkümmend eurot äri, vaid heategevus”?', 'hind on liiga madal: töö ja materjal ei tasu end ära'],
        ['Miks toob autor kolmandas lõigus kaks vastupidist kogemust? Mida ta sellega vihjab?', 'üht õiget vastust ei ole; äri mõju oleneb inimesest'],
        ['Milline on autori hoiak inimese suhtes, kes proovis ja loobus? Millest sa seda järeldad?', 'positiivne: „Ka see on tulemus, mida kahetseda ei tule”'],
      ]), 'Pärast lugemist tead, millele mõelda enne, kui oma oskuse eest raha küsid.'), { task: 'R09', voice: 'article' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi järgi: kes töötab iseendale ja mida võiks paremal olev inimene nõustajalt küsida? Pärast: õpilane lisab skeemi kummalegi poolele ühe näite tekstist ja ütleb, kumb sobiks tema oskusele. Küsimused 5–7 on järeldusküsimused (autori vihje ja hoiak): nõua põhjendust tekstist. Tekst on kohandatud õppetekst, täpseid arve ega maksumäärasid pole; maksuküsimustes viita Maksu- ja Tolliametile.'), [
        '1. lõik: „Üks küpsetab torte …, teine parandab jalgrattaid, kolmas annab … eratunde.”',
        '2. lõik: „kas tellimusi tuleb ka siis, kui sa ise ei küsi” — kiitus ei tähenda, et võõras ostaks.',
        '3. lõik: „kulusid ei saa maha arvata: maks tuleb maksta kogu summalt”.',
        '3. lõik: FIE sobib neile, „kes ostavad palju materjali või tööriistu”.',
        'Järeldus 5. lõigust: viis tundi tööd ja kakskümmend eurot materjali — kolmkümmend eurot ei tasu end ära.',
        'Järeldus 4. lõigust: ühtede rõõm kadus, teised said aru oma oskuse väärtusest — vastus oleneb inimesest.',
        'Järeldus 6. lõigust: „Ka see on tulemus, mida kahetseda ei tule.”',
      ]),
      hide(station(B.text('029_d_hook', 'Kolmkümmend eurot', 'Sõber pakub sulle 30 eurot, et teeksid seda, mida oskad hästi: küpsetaksid tordi, parandaksid jalgratta, tõlgiksid kirja või hoiaksid last. Kas võtaksid raha? Miks?'), 1, 12), CUT_HOOK),
      hide(why(tag(purpose(B.examListen('029_d_baker', 'Raadio: tordid kodu köögist.', 'Kuula kaks korda: õige või vale?', 'truefalse', [
        'Saatejuht: Tere! Stuudios on Jõhvist pärit Tatjana, kes küpsetab torte oma kodus. Tatjana, kuidas see algas?',
        'Tatjana: Kuus aastat tagasi olin lapsega kodus ja küpsetasin sõbrannade sünnipäevadeks torte. Ühel päeval küsis tuttav, kas võiksin talle raha eest tordi teha. Nii see algas.',
        'Saatejuht: Kas pidite kohe ettevõtte looma?',
        'Tatjana: Ei. Alguses avasin ettevõtluskonto. See oli lihtne: klient maksab kontole ja pank kannab kakskümmend protsenti ise maksuametile. Muud pole vaja teha.',
        'Saatejuht: Kõlab ideaalselt.',
        'Tatjana: Ühelt poolt jah, teiselt poolt ei saa kulusid maha arvata. Ma ostan palju võid, koort ja šokolaadi, aga maksu maksin kogu summalt. Kui tellimusi tuli rohkem, läks ettevõtluskonto minu jaoks liiga kalliks.',
        'Saatejuht: Mis siis edasi sai?',
        'Tatjana: Registreerisin end FIE-ks. Riigilõiv oli kakskümmend eurot ja kõik käis ühe päevaga. Nüüd saan kulud maha arvata, kuigi raamatupidamisega on rohkem tööd. Samas tuleb meeles pidada, et FIE vastutab kogu oma varaga.',
        'Saatejuht: Mida soovitaksite neile, kes alles mõtlevad?',
        'Tatjana: Alustage väikselt. Kuigi alguses oli mul kuus vaid kolm-neli tellimust, ma siiski ei loobunud. Ja küsige julgelt raha: hea töö ei ole tasuta.',
        'Saatejuht: Aitäh, Tatjana!',
      ], [
        ['Tatjana hakkas raha eest torte küpsetama, kui ta oli lapsega kodus.', true],
        ['Ettevõtluskonto avamiseks pidi Tatjana end kõigepealt FIE-ks registreerima.', false],
        ['Ettevõtluskonto puhul kannab pank maksu ise maksuametile.', true],
        ['Ettevõtluskontol sai Tatjana või ja šokolaadi kulud maksust maha arvata.', false],
        ['FIE-ks registreerimine võttis Tatjanal mitu nädalat.', false],
        ['Tatjana soovitab alustada väikselt ja hea töö eest raha küsida.', true],
      ], 'g_listen'), 'Ühe päris tee lugu näitab, mida alustaja peab enne teadma.'), { voice: 'interview', task: 'L05', harno: 'L4' }), OLD_WHY['029_d_baker']), CUT_SHORT),
      hide(station(tag(purpose(B.profiles('029_d_cards', 'Kaks teed: ettevõtluskonto või FIE?', 'Loe kaarte. Siis otsusta tabelis, kumb tee sobib igale inimesele.', [
        ['Ettevõtluskonto', ['Avad pangas (praegu ainult LHV-s).', 'Maks on 20 % igast summast, mis kontole laekub; pank kannab selle ise maksuametile.', 'Kulusid maha arvata ei saa.', 'Kui aastas laekub üle 40 000 euro, tuleb end registreerida ettevõtjaks.', 'Allikas: Maksu- ja Tolliamet, „Ettevõtluskonto”.'], []],
        ['FIE (füüsilisest isikust ettevõtja)', ['Registreerid end e-äriregistris; riigilõiv on 20 eurot, kiirmenetlus kestab ühe tööpäeva.', 'Kulud (materjal, tööriistad) saab maha arvata.', 'Pead pidama arvestust ja esitama deklaratsioone.', 'Vastutad kohustuste eest kogu oma isikliku varaga.', 'Allikas: eesti.ee, „FIE-ks registreerimine”.'], []],
      ], '2'), 'Kaks lühikest kaarti annavad faktid, mille järgi otsustad oma idee kohta.'), { task: 'R19' }), 4, 15, { final: 'plan' }), CUT_STATS),
      hide(why(tag(purpose(B.table('029_d_who', 'Kellele mis sobib?', 'Vali iga inimese jaoks: ettevõtluskonto või FIE.', 'Inimene, Ettevõtluskonto või FIE?', [
        'Üliõpilane annab kaks korda kuus matemaatika eratunde; kulusid tal peaaegu ei ole. | [ettevõtluskonto]',
        'Pensionär koob talvel sokke ja müüb neid jõululaadal umbes 500 euro eest. | [ettevõtluskonto]',
        'Rattameister ostab igal kuul tööriistu ja varuosi tuhandete eurode eest. | [FIE]',
        'Fotograaf teenib aastas umbes 50 000 eurot. | [FIE]',
        'Tõlk tõlgib paar korda kuus naabritele kirju ega osta midagi juurde. | [ettevõtluskonto]',
        'Elektrik ostab kõik juhtmed ja lülitid ise ja need on kallid. | [FIE]',
      ], 'g_read'), 'Kui oskad teistele valida, oskad valida ka endale.'), { task: 'R01' }), OLD_WHY['029_d_who']), CUT_DRILL),
    ],
    practice: [
      station(teach(B.notice('029_p_notice', 'Märka: kuidas plaan räägib?', [
        'Tekstist: soovitavad nõustajad alustada väikselt · Kui tellimusi tuleb järjest rohkem, saab otsustada … · Paljud jätkavad palgatööd · tasub arvutada ausalt.',
        'Kordamine (B1): plussid ja miinused — Ühelt poolt on see lihtne, teiselt poolt … · Kuigi tulu on väike, proovin (ilma „aga”-ta).',
        'B2: kavatsus — kavatsen / plaanin / otsustasin + da (kavatsen **pakkuda** remonti) · hakkan + ma (hakkan **töötama** laupäeviti) · eesmärk: **selleks** et + da (selleks et leida kliente) või **et** + tingiv kõneviis (et saaksin kulud maha arvata).',
        'B2: tingimus — **eeldusel**, et … / **tingimusel**, et … (teen sellest äri, eeldusel, et tellimusi on piisavalt) · **seni** kuni … (jätkan palgatööd, seni kuni äri ei kasva) · juhul kui …',
        'B2: kuidas? -des — alustades väikselt · **küsides** tagasisidet · **arvestades** materjali hinda (sel moel, samal ajal).',
        'Sõnajärg: pärast kõrvallauset tuleb tegusõna kohe: Kui kliendid on rahul, **palun** neil mind soovitada.',
        'Vene keeles „чтобы найти” on eesti keeles selleks et + da (selleks et leida); „при условии, что” = tingimusel, et / eeldusel, et; „учитывая” = arvestades (-des).',
      ], 'full'), 'Kordamine ühe minutiga (ühelt poolt … teiselt poolt, kuigi). Siis B2 samm: plaan ei ole ainult „ma tahan”, vaid kavatsus, eesmärk, tingimus ja viis. Lase õpilasel leida tekstist üks kavatsus või soovitus (+ da), üks kui-lause ja öelda oma idee kohta üks lause eeldusel, et … Rõhutatud on ainult vormid, mida õppija ühe lehekülje plaanis ise kirjutab.'), 3, 25),
      hide(why(purpose(B.gaps('029_p_forms', 'Minu plaan: kavatsus ja tingimus.', 'Kirjuta lünka üks sõna või vorm. Sulgudes on vihje. Panka ei ole.', [
        'Ma kavatsen järgmisel kuul [alustada] eratundidega. (alustama)',
        'Esimese kuu jooksul hakkan teenust [pakkuma] ainult tuttavatele. (pakkuma)',
        'Selleks et kliente [leida], loon lihtsa kodulehe. (leidma)',
        'Panen kuulutuse maja infotahvlile, et naabrid minu teenusest [teaksid|teavad]. (teadma; eesmärk)',
        'Jätkan palgatööd, [seni] kuni tellimusi on vähem kui kümme kuus. (mis ajani?)',
        'Registreerin end FIE-ks [eeldusel|tingimusel], et materjali kulud on suured. (tingimus)',
        '[Alustades] väikselt, ei pea ma kohe suurt riski võtma. (alustama; kuidas?)',
        'Hinna arvutan, [arvestades] ka oma tööaega. (arvestama; kuidas?)',
        'Kui tellimusi tuleb rohkem, [registreerin] end ettevõtjaks. (registreerima; mina)',
        'Pärast pikka mõtlemist otsustasin ettevõtluskonto [avada]. (avama)',
      ], '', 'full', 'g_notice'), 'Õige vorm teeb sinu plaani selgeks ka pangatöötajale.'), [
        'kavatsema + da: alustada.',
        'hakkama + ma: pakkuma.',
        'selleks et + da: leida.',
        'et-lause eesmärk: tingiv kõneviis teaksid (ka teavad on õige).',
        'Mis ajani? → seni, kuni …',
        'Tingimus → eeldusel (tingimusel), et …',
        'Kuidas? → -des: alustades.',
        'Kuidas? → -des: arvestades.',
        'Pärast kui-lauset tegusõna kohe: registreerin.',
        'otsustama + da: avada.',
      ]), CUT_V6_FORM),
      why(tag(purpose(B.formtext('029_p_plan', 'Ühe lehekülje plaan: rattaremont.', 'Loe plaani ja kirjuta lünka sobiv sõna või vorm. Sulgudes on vihje. Panka ei ole.', 'Minu plaan: jalgrataste remont laupäeviti', [
        'Mida ja kellele: kavatsen [pakkuda] (pakkuma) jalgrataste remonti oma linnaosa elanikele. Alguses hakkan [töötama] (tööd tegema; hakkan + ma) ainult laupäeviti, sest jätkan palgatööd, [seni] (mis ajani?) kuni tellimusi on vähe.',
        '',
        'Hind ja aeg: hinna arvutasin, [arvestades] (arvestama; kuidas?) varuosade hinda ja oma aega: lihtne remont maksab 25 eurot.',
        '',
        'Ettevõtluskonto või FIE: kuna ostan palju varuosi, registreerin end FIE-ks, [et] (eesmärk) saaksin kulud maha arvata.',
        '',
        'Risk: teen sellest päris äri ainult [tingimusel|eeldusel] (tingimus), et kuus tuleb vähemalt viisteist tellimust. [Küsides] (küsima; kuidas?) klientidelt tagasisidet, saan teenust parandada.',
        '',
        'Esimene samm: [selleks|Selleks] (eesmärk), et inimesed minust teada saaksid, panen kuulutuse maja infotahvlile. Kui esimesed kliendid on rahul, [palun] (paluma; mina) neil soovitada mind sõpradele.',
      ]), 'Samamoodi paned kirja oma idee: kavatsus, hind, tee, tingimus ja esimene samm.'), { task: 'G08' }), [
        'kavatsema + da: pakkuda.',
        'hakkama + ma: töötama.',
        'Mis ajani? → seni, kuni …',
        'Kuidas? → -des: arvestades.',
        'Eesmärk kõrvallausega → et + tingiv kõneviis (saaksin).',
        'Tingimus → tingimusel (eeldusel), et …',
        'Kuidas? → -des: küsides.',
        'Eesmärk → selleks, et …',
        'Pärast kui-lauset tegusõna kohe: palun.',
      ]),
      purpose(draft('029_p_draft', 'arutlus', 'Kirjuta arutluse algus, vähemalt 6 lauset: sinu idee, kellele see sobib, ettevõtluskonto või FIE ja miks.', 'ülesehitus ja sidusus (teemalause, plaani vormid: kavatsen + da, selleks et, eeldusel, et …)', [], [6, 20]), 'Arutluse algus on valmis ja õpetaja märgib kolm lauset.'),
      voiceCorner('029_p_voice', 'pikad häälikud.', 'Kuula õpetajat ja loe järele. Hoia topelttähed pikad: pakkuda, tellimusi, piisavalt, laupäeviti.', [
        'Kavatsen pakkuda jalgrataste remonti oma linnaosa elanikele juba järgmisel kevadel.',
        'Alguses töötan ainult laupäeviti, sest jätkan samal ajal oma palgatööd.',
        'Teen sellest päris äri ainult eeldusel, et tellimusi on piisavalt.',
        'Hinna arvutan ausalt, arvestades ka varuosade hinda ja oma aega.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — välted (pikk häälik). Vene keele harjumusega jäävad kk, ll, ii ja ää lühikeseks: „pakuda” ja „telimusi” on vead, „piisavalt” kõlab siis nagu „pisavalt”. Loe iga rida ette, õppija loeb järele, siis üksi; ütle, kas pikk häälik oli pikk. Sama rütm aitab jaamas 4 esitlusel.'),
      hide(why(purpose(tag(B.table('029_p_register', 'Sõbrale või plaanis?', 'Vasakul on lause sõbrale vestlusgrupis. Paremas veerus on sama mõte plaanis, mida loeb pangatöötaja. Kirjuta lünka puuduv sõna.', 'Sõbrale, Plaanis või pangale', [
        'Tahaks vist torte teha. | [Kavatsen] hakata torte tellimise peale küpsetama.',
        'Kui inimesi on, siis vaatame. | Teen sellest äri [eeldusel/tingimusel], et tellimusi on piisavalt.',
        'Teen tööl edasi, kuni on vaja. | Jätkan palgatööd, [seni] kuni äri ei kasva.',
        'Teen alguses natuke, pole hullu. | [Alustades] väikselt, ei võta ma suurt riski.',
        'Panen kuulutuse, et inimesed näeks. | Panen kuulutuse, [et] võimalikud kliendid minust teada saaksid.',
        'Mingi maks vist ka. | Avan ettevõtluskonto, kust pank kannab [maksu] ise maksuametile.',
        'Võtan nii palju, nagu viitsin. | Hinna arvutan, [arvestades] materjali ja tööaega.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas kõlab plaan, mida pangatöötaja tõsiselt võtab.'), [
        'Tahaks vist → kavatsen + da.',
        'Kui inimesi on → eeldusel (tingimusel), et …',
        'Kuni on vaja → seni, kuni …',
        'Teen alguses natuke → alustades väikselt.',
        'Et inimesed näeks → et + tingiv kõneviis: teada saaksid.',
        'Mingi maks → täpselt: pank kannab maksu ise maksuametile.',
        'Nii palju, nagu viitsin → arvestades materjali ja tööaega.',
      ]), CUT_V6_REGISTER),
      hide(why(station(tag(purpose(B.choice('029_p_listen', 'Kuula veel kord: kuidas Tatjana ütles?', 'Kuula intervjuud veel kord ja vali lause, mille Tatjana tegelikult ütles.', [
        ['Mida ütles Tatjana ettevõtluskonto kohta?', 'Ühelt poolt jah, teiselt poolt ei saa kulusid maha arvata.', 'Ühelt poolt jah, teiselt poolt kulusid ei saa maha arvata.', 'Ühest küljest jah, aga kulusid maha ei arvata.'],
        ['Mis juhtus, kui tellimusi tuli rohkem?', 'Kui tellimusi tuli rohkem, läks ettevõtluskonto minu jaoks liiga kalliks.', 'Kui tellimusi tuli rohkem, ettevõtluskonto läks minu jaoks liiga kalliks.', 'Kuigi tellimusi tuli rohkem, läks ettevõtluskonto liiga kalliks.'],
        ['Mida ütles Tatjana FIE kohta?', 'Nüüd saan kulud maha arvata, kuigi raamatupidamisega on rohkem tööd.', 'Nüüd saan kulud maha arvata, aga kuigi raamatupidamisega on rohkem tööd.', 'Kuigi nüüd saan kulud maha arvata, aga raamatupidamisega on rohkem tööd.'],
        ['Mida tuleb FIE vastutuse kohta meeles pidada?', 'Samas tuleb meeles pidada, et FIE vastutab kogu oma varaga.', 'Samas meeles tuleb pidada, et FIE vastutab kogu oma varaga.', 'Siiski FIE ei vastuta oma varaga.'],
        ['Mis oli Tatjanal alguses?', 'Kuigi alguses oli mul kuus vaid kolm-neli tellimust, ma siiski ei loobunud.', 'Kuigi alguses oli mul kuus vaid kolm-neli tellimust, aga ma ei loobunud.', 'Alguses oli mul vähe tellimusi, siiski ma loobusin.'],
        ['Mida soovitab Tatjana alustajale?', 'Alustage väikselt ja küsige julgelt raha.', 'Alustage kohe suurelt ja ärge küsige raha.', 'Alustage väikselt, kuigi raha ei tasu küsida.'],
      ], 'full', 'g_listen'), 'Kuulates märkad, kuhu sidend ja tegusõna lauses lähevad; see on reegli võti.'), { task: 'G02' }), 3, 12), OLD_WHY['029_p_listen']), CUT_DRILL),
    ],
    transfer: [
      hide(station(purpose(B.planning('029_t_idea', 'Minu idee kaart (5 minutit).', 'Täida kaart oma idee kohta. Kui sa ei taha oma äri, vali sõbra idee või kõrvalteenistus (eratunnid, käsitöö laadal, remont). Edukriteeriumid: 1) idee, klient ja aus hind (arvestades aega ja materjali); 2) valid ettevõtluskonto või FIE ja põhjendad tekstiga; 3) ütled tingimuse (eeldusel, et …) ja konkreetse esimese sammu.', [
        'Mida ma pakun ja kellele?',
        'Mis hinnaga ja kui tihti (arvestades …)?',
        'Ettevõtluskonto või FIE — ja miks?',
        'Tingimus: teen seda, eeldusel, et …',
        'Minu esimene samm järgmisel nädalal:',
      ], 2), 'Kaardist saab sinu plaan: esitled selle kohe ja kirjutad kodus lõpuni.'), 4, 25, { final: 'plan' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('029_t_pitch', 'Esitle oma plaani pangatöötajale (6–8 minutit).', 'Räägi umbes 2 minutit oma ideest: mida pakud, kellele, hind ja tingimus. Siis vasta pangatöötaja küsimustele ja reageeri uudisele.',
        'Sina: alustaja oma ideega (või sõbra idee: eratunnid, käsitöö laadal, remont).\nSinu eesmärk: pangatöötaja saab aru, mida sa pakud, ja usub, et plaan töötab.\nPiirang: sul on alguses vähe raha.',
        'Pangatöötaja kaart on õpetajal: kaks küsimust ja üks uudis, mida sa veel ei tea.',
        ['Kavatsen alustada …', 'Teen seda, eeldusel, et …'], ['Kui palju sa kuus teenida loodad?', 'Miks just ettevõtluskonto või FIE?']), 'Tulemus: plaan, mida keegi teine on kuulnud ja mille esimene samm on selge — ka plaan B.'), 'presentation',
      ['Kavatsen pakkuda … -le. Hind on …, arvestades …', 'Valin ettevõtluskonto / FIE, sest …', 'Teen seda, eeldusel, et … Minu esimene samm on …'],
      'Kui pangatöötaja toob uudise konkurendist, nimeta kaks erinevust ja ütle plaan B ühe lausega (Juhul kui …, siis …).', { task: 'S18', harno: 'S1' }),
      'Õpetaja kaart: sina oled pangatöötaja. Kuula segamata. Küsi: 1) „Kui palju sa kuus teenida loodad ja kui palju kulub materjalile?” 2) „Miks just ettevõtluskonto või FIE?” Varjatud info (ütle pärast teist küsimust): „Ma pean ütlema, et teie linnaosas avas just eelmisel kuul samasugune teenus — ja nende hind on viiendiku võrra madalam.” Õpilane peab uue asjaolu läbi mõtlema: mille poolest tema teenus erineb, kas ta muudab hinda või klienti, mis on plaan B. Õnnestunud, kui õpilane räägib umbes 2 minutit, kasutab vähemalt kolm plaani vormi õigesti (kavatsen + da, selleks et, eeldusel, et …, -des), reageerib uudisele ja nimetab konkreetse esimese sammu. Enne esitlust märgib õppija 3 minutiga idee, kliendi, hinna ja tingimuse; abikaarti võib kasutada, märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Seejärel üks tugevus ja üks parandus.'), 4, 22, { final: 'plan' }),
      exitTalk('029_t_say', 'Ütle 30 sekundiga oma plaan: mida pakud, millisel tingimusel ja mis on esimene samm.', ['Mida ja kellele sa pakud?', 'Millisel tingimusel sa seda teed?', 'Mis on sinu esimene samm?'], 'Kas õppija ütleb kavatsuse õige vormiga (kavatsen + da), kas tingimus on konkreetne (eeldusel, et …) ja kas esimene samm on päris tegevus?', 'S18'),
      keepPlace(purpose(selfCheck('029_t_self', ['Sain artiklist aru ja järeldasin autori hoiaku.', 'Rääkisin plaanist: kavatsen + da, selleks et, eeldusel, et …, seni kuni, -des.', 'Esitlesin oma idee ja reageerisin ootamatule takistusele plaaniga B.'], 'Plaan valmis', 'Ma oskan oma ideed plaanina esitleda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('029_t_essay', 'Kodus: minu idee — kas proovida? (umbes 180 sõna).', `Lõpeta tunni mustand: arutlus, 170–190 sõna. Kursusekaaslane vastab. ${HOME_REC} ${HARJUTA}`, 'arutlus', {
        situation: 'Kursuse kogumik „Minu idee” avaldab lugejate arutlusi teemal „Kas proovida oma oskusest väikest äri teha?”. Kirjuta oma idee põhjal; kasuta artikli mõtteid ja pangatöötaja küsimusi.',
        points: ['mis on idee ja kellele see sobib', 'ettevõtluskonto või FIE ja miks', 'kaks plussi ja kaks miinust (ka sinu aeg)', 'otsus, tingimus (eeldusel, et …) ja esimene samm'],
        words: [170, 190],
      }), 'Kirjutatud plaan näitab, kas idee peab vastu ka paberil.')), 3)), { task: 'W14', main: true, level: 4 }),
      writingRubric('029_t_rubric', 'Hindamisjuhend: arutlus oma ideest (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu idee on torte teha. Ma kavatsen alustama kohe. Torte ostavad kõik. Ettevõtluskonto on lihtne, sest pank teeb kõik. Plussid on raha ja rõõm. Miinus on aeg. Kui tellimusi on palju, ma teen FIE. Ma arvan, et see on hea idee.” Hinnang: ülesanne 2 (idee, tee ja plussid on olemas, kuid tingimus ja esimene samm puuduvad, hind ja kulud jäävad kaalumata — „pank teeb kõik”), ülesehitus 2 (järjekord on selge, kuid lõike pole ja järeldus ei tule argumentidest), sõnavara 2 („torte ostavad kõik” — liiga üldine; „teen FIE” → registreerin end FIE-ks), grammatika 1 („kavatsen alustama” → kavatsen alustada; „Kui tellimusi on palju, ma teen” → …, registreerin ma; „Minu idee on torte teha” → minu idee on küpsetada torte tellimise peale). Kui õppija lisab tingimuse (eeldusel, et …), arvutab hinna (arvestades materjali) ja parandab vormid, saab ta 9/12 (75 %).', true),
      hide(extension(teach(tag(purpose(B.speaking('029_t_more', 'Minidebatt: kas hobi peaks jääma hobiks?', 'Õpetaja võtab ühe poole, sina teise. Kumbki ütleb kaks argumenti, siis hääletate.', [
        'Poolt: hobi rõõm kaob, kui sellest saab kohustus.',
        'Vastu: hea töö eest on aus raha küsida.',
        'Sinu enda näide: …',
      ], [120, 180], ['Ühelt poolt …', 'Kuigi …', 'Siiski arvan …']), 'Kiire väitlus harjutab vastandlikke mõtteid ühes lauses.'), { task: 'S17' }),
      'Kui aega jääb (11 min). Võta pool, mida õpilane ei valinud. Iga õige sidend (ühelt poolt … teiselt poolt, kuigi, siiski, samas) on punkt. Lõpus hääletate; häält võib muuta, kui ütled, mis sind veenis.'), 11), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('029_t_exit', 'Kontrolli end: plussid ja miinused.', 'Kirjuta lünka sobiv sõna: kuigi, siiski või teiselt.', [
        'Ühelt poolt on FIE-l rohkem vabadust, [teiselt] poolt vastutab ta kogu oma varaga.',
        '[Kuigi] maks on 20 protsenti, on ettevõtluskonto alustajale mugav.',
        'Kulud olid suured. [Siiski] ei loobunud ta oma ideest.',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas vastandlikud mõtted lähevad ühte lausesse.')), {}), OLD_WHY['029_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.writing('029_t_text', 'Kodus: minu idee.', 'Kirjuta kodus 120–150 sõna: mis on sinu idee, kellele see sobib, ettevõtluskonto või FIE ja miks, kaks plussi ja kaks miinust ning sinu otsus. Kasuta vähemalt kolme sidendit.', [10, 14], ['ühelt poolt', 'teiselt poolt', 'kuigi', 'siiski'], 3, 'g_use'), 'Kirjutatud plaan näitab, kas idee peab vastu ka paberil.')), { task: 'W14', main: true, level: 4 }), CUT_OLDTASK),
      hide(tag(homeTask(purpose(B.speaking('029_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: kas sa tahaksid olla ise oma ülemus? Miks?', [
        'Mis meeldiks sulle oma äri juures?',
        'Mis teeb sulle muret?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi ja ütleb, kas sidendid ja sõnajärg on õiged.')), { task: 'S15' }), CUT_HOME),
      hide(homework('029_t_homework', ['1. Minu idee, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-030': {
    title: 'Kontroll 6 — tööelu',
    format: 'exam',
    assessment: true,
    canDo: 'Ma loen eksami vormis umbes 500-sõnalist arvamusartiklit tööelust ja lahendan selle ülesanded ning räägin pärast kahte minutit ettevalmistust ühe minuti ja arutlen märksõnakaartidega; Harno lävi on 60 %.',
    // Methodology v5 (2026-11-25): one sheet, 45 minutes, two skills — reading + speaking (module 1: reading + speaking,
    // module 2: listening + speaking, module 3: reading + writing, module 4: the B2 mock, module 5: listening + writing).
    // The reading part keeps the v4 control's opinion article and its parts 1 (now 8 questions) and 2. The speaking part
    // opens with the parallel new task of the module's cold task (026_d_cold): the same conditions (2 minutes to think,
    // 1 minute, no phrases), a new statement; then a discussion with keyword cards (2–3 keywords an argument) and a new
    // circumstance from the examiner. The old three sheets (35 blocks) stay hidden below.
    discover: [
      B.text('030_d_intro', 'Kontroll 6: lugemine ja rääkimine (45 minutit)', 'Kontrollis on kaks osaoskust. Lugemine (25 minutit): üks arvamusartikkel ja kaks ülesannet ilma sõnaraamatuta, 16 punkti. Rääkimine (umbes 15 minutit): üheminutiline sõnavõtt pärast kahte minutit ettevalmistust ja arutelu märksõnakaartidega, 12 punkti. Kokku 28 punkti. Harno: sooritatud alates 60 % (vähemalt 17 punkti) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20 punkti), meie tunnistus alates 80 % (23 punkti) — see on sisemine lävi.'),
      PART('030_d_rpart', 'R', { minutes: 25, points: 16, tasks: 2, note: 'Artikkel umbes 500 sõna: osa 1 valikvastused (8 punkti), osa 2 väide ja lõik (8 punkti). Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      B.reading('030_d_read', 'Lugemine: arvamusartikkel.', 'Loe arvamusartiklit (umbes 10 minutit). Seejärel tee osad 1 ja 2. Sõnaraamatut ei kasutata.', 'Üks elu, mitu ametit', [
        '(A) Minu vanaisa töötas nelikümmend aastat samas tehases. Ta alustas noorena õpipoisina, sai hiljem meistriks ja läks pensionile osakonna juhatajana. Tema jaoks oli see uhkuse asi: üks elu, üks töökoht. Minu põlvkonnas on teisiti. Paljud mu tuttavad on kolmekümnendaks eluaastaks töökohta neli-viis korda vahetanud ja mõni ka ametit. Kas see on hea või halb? Minu arvates mõlemat, aga rohkem siiski head.',
        '(B) Esimene põhjus on lihtne: maailm muutub kiiremini kui inimese karjäär. Ametid, mida vanaisa ajal ei olnud, on täna tavalised, ja mõni amet, mida ta tundis, on kadunud. Kes tahab töö kaotamise korral kiiresti uue leida, peab olema valmis õppima. Seepärast pakub töötukassa tasuta karjäärinõustamist kõigile: töötutele ja töötavatele, õppijatele ja ka pensioniealistele. Nõustaja ei otsi sulle tööd, vaid aitab aru saada, mida sa juba oskad ja mida tasub juurde õppida.',
        '(C) Teine põhjus on see, et töö peab sobima elu eri aegadega. Tudengina on hea töötada osalise tööajaga, lapsevanemana on paindlik tööaeg sageli tähtsam kui kõrgem palk ja vanemas eas tahab inimene teha midagi, mida ta päriselt naudib. Töökoha vahetamine ei tähenda alati, et inimene ei pea vastu. Mõnikord tähendab see lihtsalt, et tema elu on muutunud ja töö peab muutuma koos sellega. Minu ema näiteks läks pärast kolmeaastast lapsepuhkust tagasi tööle, aga mitte samasse kohta, sest vahetustega töö ei sobinud enam pere eluga.',
        '(D) Muutustel on siiski oma hind. Iga uus töökoht algab katseajaga, mis kestab seaduse järgi kuni neli kuud. Sel ajal on lepingu lõpetamine mõlemale poolele lihtsam, etteteatamise aeg on lühem ja paljud tunnevad end ebakindlalt. Uues kohas tuleb õppida tundma reegleid, kolleege ja seda, mida kunagi kirja ei panda. Näiteks tuleb teada, kes keedab hommikul kohvi ja keda ei tohi pärast kella viit enam segada. Kes vahetab töökohta liiga tihti, peab seda kõike ikka ja jälle uuesti õppima, ja see väsitab.',
        '(E) Kõige raskem ei ole minu kogemuse järgi töö ise, vaid suhted. Peaaegu igas meeskonnas tuleb ette tüli: keegi hilineb, keegi jätab oma osa tegemata, keegi räägib liiga valjusti. Vana töötaja teab, kellega ja kuidas rääkida. Uue töötajana kardad aga tihti midagi öelda ja vaikid. See on viga. Kui mure on väike, tasub sellest rahulikult rääkida, nimetada fakte ja mitte süüdistada. Väike mure, millest ei räägita, kasvab sageli suureks tüliks.',
        '(F) Paljud vahetavad töökohta ka sellepärast, et tahavad olla ise oma ülemus. Mõni alustab töö kõrvalt: küpsetab torte, annab eratunde või parandab naabrite jalgrattaid. Eestis on selleks lihtne võimalus, ettevõtluskonto, mille puhul pank kannab maksu ise maksuametile. Kui äri kasvab, saab end registreerida füüsilisest isikust ettevõtjaks. Ühelt poolt annab oma äri vabaduse, teiselt poolt ei maksa keegi puhkuse ajal palka ja kõik vead on sinu enda omad.',
        '(G) Kas ma soovitaksin oma lastel teha nagu vanaisa? Ei, aga ka mitte vastupidi. Ma soovitaksin neil lugeda enne iga allkirja leping läbi, sest neil on õigus küsida. Tülist tasub rääkida enne, kui see kasvab. Ja iga paari aasta tagant võiks endalt küsida: kellena ma praegu töötan ja kelleks ma tahan saada? Kui need kaks vastust on väga erinevad, on aeg midagi muuta. Kui need on sarnased, võib rahulikult jääda. Vanaisa oli õnnelik ühe töökohaga, sest see sobis tema eluga. Meie põlvkonnal on rohkem valikuid, ja see on suur eelis, kui me oskame neid kasutada.',
        'Allikas: KeeleSepp õppetekst (autori arvamus).',
      ].join('\n\n'), []),
      why(tag(B.choice('030_d_mc', 'Osa 1: vali õige vastus (8 punkti).', 'Vali iga küsimuse juurde artikli põhjal üks õige vastus neljast.', [
        ['Kuidas suhtus autori vanaisa sellesse, et ta töötas kogu elu ühes kohas?', 'Ta oli selle üle uhke.', 'Ta kahetses seda.', 'Ta ei mõelnud sellele.', 'Ta tahtis ise ametit vahetada.'],
        ['Mida teeb autori sõnul töötukassa karjäärinõustaja?', 'Aitab mõista, mida inimene oskab ja mida juurde õppida.', 'Otsib inimesele uue töökoha.', 'Annab nõu ainult töötutele.', 'Õpetab uue ameti tasuta selgeks.'],
        ['Mis on lapsevanemale autori sõnul sageli tähtsam kui kõrgem palk?', 'paindlik tööaeg', 'osaline tööaeg', 'kodu lähedus', 'pikk puhkus'],
        ['Miks tunnevad paljud end katseajal ebakindlalt?', 'Lepingu lõpetamine on siis lihtsam.', 'Katseajal ei maksta palka.', 'Katseaeg kestab terve aasta.', 'Katseajal ei tohi kolleegidega rääkida.'],
        ['Miks kirjutab autor, et uues kohas tuleb õppida ka seda, „mida kunagi kirja ei panda”?', 'Igal töökohal on kirjutamata reeglid, mida uus töötaja ei tea.', 'Töölepingus on alati liiga vähe punkte.', 'Uus töötaja peab kõik reeglid ise kirja panema.', 'Kolleegid ei taha uuele töötajale midagi öelda.'],
        ['Mida peab autor uues töökohas kõige raskemaks?', 'suhteid kolleegidega', 'tööülesandeid', 'pikki tööpäevi', 'uusi programme'],
        ['Mida soovitaks autor oma lastele?', 'lugeda leping enne allkirja läbi ja rääkida tülist enne, kui see kasvab', 'töötada terve elu ühes kohas', 'alustada kohe oma äri', 'vahetada töökohta iga paari aasta tagant'],
        ['Mida tahab autor artikliga kõige rohkem öelda?', 'Töökoha vahetamine võib olla hea, kui seda tehakse teadlikult.', 'Kõik peaksid terve elu ühes kohas töötama.', 'Oma äri on alati parem kui palgatöö.', 'Noored vahetavad tööd, sest nad ei pea vastu.'],
      ], 'full', 'g_read'), { task: 'R02', harno: 'R1' }), [
        '(A) lõik: „Tema jaoks oli see uhkuse asi.”',
        '(B) lõik: nõustaja „aitab aru saada, mida sa juba oskad ja mida tasub juurde õppida”.',
        '(C) lõik: „lapsevanemana on paindlik tööaeg sageli tähtsam kui kõrgem palk”.',
        '(D) lõik: „Sel ajal on lepingu lõpetamine mõlemale poolele lihtsam.”',
        '(D) lõik: näited „kes keedab hommikul kohvi ja keda ei tohi pärast kella viit enam segada” on kirjutamata reeglid.',
        '(E) lõik: „Kõige raskem ei ole … töö ise, vaid suhted.”',
        '(G) lõik: „lugeda enne iga allkirja leping läbi … Tülist tasub rääkida enne, kui see kasvab.”',
        '(A) ja (G): vahetamine on „rohkem siiski head”, kui oskame valikuid kasutada.',
      ]),
      why(tag(B.gaps('030_d_parab', 'Osa 2: väide ja lõik (8 punkti).', 'Loe väiteid 1–8. Kirjuta lünka artikli lõigu täht (A–G). Ühte lõiku sobib kaks väidet.', [
        '1. Autori arvates on töökoha vahetamisel rohkem häid kui halbu külgi. — lõik [A]',
        '2. Ametid tekivad ja kaovad kiiremini, kui inimene jõuab karjääri teha. — lõik [B]',
        '3. Töökoha vahetus võib tähendada, et inimese elu on muutunud. — lõik [C]',
        '4. Uues kohas on reegleid, mida keegi kirja ei pane. — lõik [D]',
        '5. Vaikimine võib väikese mure suureks teha. — lõik [E]',
        '6. Oma ettevõtjale ei maksa keegi puhkuse ajal palka. — lõik [F]',
        '7. Paljud alustavad oma äri praeguse töö kõrvalt. — lõik [F]',
        '8. Kui praegune ja soovitud roll erinevad palju, tasub midagi muuta. — lõik [G]',
      ], '', 'full', 'g_read'), { task: 'R14', harno: 'R2a' }), [

        '(A): „Minu arvates mõlemat, aga rohkem siiski head.”',
        '(B): „maailm muutub kiiremini kui inimese karjäär”.',
        '(C): „tähendab see lihtsalt, et tema elu on muutunud”.',
        '(D): „mida kunagi kirja ei panda”.',
        '(E): „Väike mure, millest ei räägita, kasvab sageli suureks tüliks.”',
        '(F): „ei maksa keegi puhkuse ajal palka”.',
        '(F): „Mõni alustab töö kõrvalt.”',
        '(G): „Kui need kaks vastust on väga erinevad, on aeg midagi muuta.”',
      ]),
      hide(why(tag(B.table('030_d_para', 'Osa 2: väide ja lõik (8 punkti).', 'Leia iga väite 1–8 jaoks artikli lõik (A–G), kus see mõte on. Ühte lõiku sobib kaks väidet.', 'Väide, Lõik', [
        '1. Autori arvates on töökoha vahetamisel rohkem häid kui halbu külgi. | [A]',
        '2. Ametid tekivad ja kaovad kiiremini, kui inimene jõuab karjääri teha. | [B]',
        '3. Töökoha vahetus võib tähendada, et inimese elu on muutunud. | [C]',
        '4. Uues kohas on reegleid, mida keegi kirja ei pane. | [D]',
        '5. Vaikimine võib väikese mure suureks teha. | [E]',
        '6. Oma ettevõtjale ei maksa keegi puhkuse ajal palka. | [F]',
        '7. Paljud alustavad oma äri praeguse töö kõrvalt. | [F]',
        '8. Kui praegune ja soovitud roll erinevad palju, tasub midagi muuta. | [G]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }), [
        '(A): „Minu arvates mõlemat, aga rohkem siiski head.”',
        '(B): „maailm muutub kiiremini kui inimese karjäär”.',
        '(C): „tähendab see lihtsalt, et tema elu on muutunud”.',
        '(D): „mida kunagi kirja ei panda”.',
        '(E): „Väike mure, millest ei räägita, kasvab sageli suureks tüliks.”',
        '(F): „ei maksa keegi puhkuse ajal palka”.',
        '(F): „Mõni alustab töö kõrvalt.”',
        '(G): „Kui need kaks vastust on väga erinevad, on aeg midagi muuta.”',
      ]), CUT_V6_PARA),
      PART('030_t_spart', 'S', { minutes: 15, points: 12, tasks: 2, note: 'Sõnavõtt (2 minutit ettevalmistust, 1 minut kõnet) ja arutelu märksõnakaartidega (kuni 4 minutit): hindamisjuhendi 6 rida × 0–2 = 12 toorpunkti. Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      teach(patch(B.examiner('030_t_cold', 'töö, aeg ja kodu', [
        'Kas sinu töö või õppimine sobiks koju ja miks?',
        'Mida peaks tööandja tegema, et kodus töötaja ei jääks üksi?',
        'Kas tööandja tohib õhtul helistada ja millal on see mõistlik?',
        'Mis on sinu jaoks olulisem: kõrgem palk või paindlik tööaeg?',
        'Millistel tingimustel prooviksid sa kunagi oma väikest äri?',
        'Kuidas räägiksid kolleegiga, kes jätab oma osa tegemata?',
      ], 'B2', [60, 180]), { instruction: 'Väide: „Kodus töötades teeb inimene rohkem tööd kui kontoris.” Mõtle 2 minutit, siis räägi 1 minut: kas oled nõus? Fraase ei anta. Seejärel vasta eksamineerijale.' }),
      'Mooduli paralleelne lõpuülesanne: samad tingimused nagu mooduli külmas alguses tunnis b1b2-026 (2 minutit mõtlemiseks, 1 minut kõneks, fraase ei ole), uus väide. Võrdle külma alguse märkmetega: seisukoht esimeses lauses, põhjus ja näide, vastuargument, sidendid, korduvad vead. Ütle õppijale üks konkreetne areng ja üks järgmine samm. Pärast kõnet küsi 2–3 küsimust nimekirjast (kuni 4 minutit) ja esita ühele vastusele vastuargument, millele õpilane viisakalt vastab.'),
      teach(tag(B.rolecards('030_t_debate', 'Rääkimine 2: arutelu märksõnakaartidega (kuni 4 minutit).', 'Teema: kas töötaja peaks saama ise valida, mis kell tema tööpäev algab? Öelge kõigepealt kumbki 30 sekundiga oma arvamus. Siis arutage kaartide ja oma näidetega ning jõudke ühise seisukohani.',
        'Kaart A (poolt): märksõnad, ehita neist ise argument ja too näide. 1) puhanud töötaja — vead; 2) lapsevanem — lasteaed, buss; 3) hilinemine — tüli.',
        'Kaart B (vastu): märksõnad, ehita neist ise argument ja too näide. 1) ladu, haigla — vahetus koos; 2) klient — kindel aeg; 3) juht — planeerimine.',
        ['Minu arvates …', 'Näiteks minu töökohas …'], ['Teisalt …', 'Kas võiksime kokku leppida, et …?']), { task: 'S17', harno: 'S2' }),
      'Eksamineerija võtab poole, mida õppija ei valinud. Arutelu keskel too uus asjaolu: „Meie firmas proovisid seda juba üks kuu — hommikune vahetus jäi kaks korda ilma inimeseta.” Õppija reageerib (tunnistab, siis vastab) ja pakub kompromissi. Hinda: põhjendab näitega, reageerib partnerile, jõuab kokkuleppele. Varasem materjal (≈ 20 % kontrollist): tööaja ja vaba aja tasakaal (moodul 1) artikli lõigus C ja selles arutelus, arvamuse põhjendamine (moodul 5) sõnavõtus.'),
      B.rubric('030_t_rubricb', 'Rääkimise punktid ja kontrolli tulemus.', 'Eksamineerija hindab iga rida 0–2 punkti, kokku 12. Tulemus: lugemine … / 16 + rääkimine … / 12 = … / 28. Harno: sooritatud alates 60 % (17/28) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20/28), tunnistus alates 80 % (23/28) — sisemine lävi.', [
        'Sõnavõtt: seisukoht esimeses lauses, põhjus ja näide (0–2)',
        'Sõnavõtt: vastuargument ja vastus sellele (0–2)',
        'Arutelu: põhjendab näitega ja reageerib uuele asjaolule (0–2)',
        'Arutelu: pakub kompromissi ja jõuab ühise seisukohani (0–2)',
        'Sõnavara: täpsed tööelu sõnad ja sidendid (seetõttu, samas, kuigi, eeldusel, et) (0–2)',
        'Grammatika ja ladusus: -na / -ks, tingiv kõneviis; vead ei sega mõistmist, tempo on ühtlane (0–2)',
      ]),
      hide(B.rubric('030_t_rubric', 'Rääkimise punktid ja kontrolli tulemus.', 'Eksamineerija hindab rääkimist neljas osas, igaüks 0–3 punkti; seejärel liidetakse kõik punktid kokku.', [
        'Sõnavõtt (seisukoht, põhjus näitega, vastuargument) … / 3 · arutelu (põhjendab, reageerib partnerile, kokkulepe) … / 3',
        'Sõnavara (täpne, tööelu sõnad, sidendid) … / 3 · grammatika ja ladusus (vead ei sega mõistmist) … / 3',
        'Lugemine … / 16 · rääkimine … / 12 · kokku … / 28. Harno: sooritatud alates 60 % (17/28) ja ükski osa ei ole 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20/28), tunnistus alates 80 % (23/28) — sisemine lävi.',
      ]), 'v6 G20: four parts × 0–3 on three lines scored as 6; the same four areas as six descriptor rows × 0–2 = 12 are 030_t_rubricb (new id, so a scored sheet keeps its old rows)'),
      hide(B.tip('030_d_how', 'Kontroll 6: lugemine (eksami vormis, 45 minutit)', 'Kontroll kestab kaks tundi. Esimeses tunnis on lugemine ning keeleosa koos kuulamisega, teises kirjutamine ja rääkimine. Lugemises on neli osa nagu Harno B2 eksamil, ainult lühemad. Tee kõik ilma sõnaraamatuta.', 'full'), CUT_CONTROL),
      hide(B.vocab('030_d_vocab', 'Tunnid 26–29: sõnad, mis aitavad', ['kuulutus — объявление', 'kandideerima — подавать заявку', 'kogemus — опыт', 'tööleping — трудовой договор', 'katseaeg — испытательный срок', 'ületunnid — сверхурочные часы', 'süüdistama — обвинять', 'kokku leppima — договориться', 'ettevõtja — предприниматель', 'tulu — доход'], '2'), CUT_CONTROL),
      hide(why(tag(B.cloze('030_d_cloze', 'Osa 3: vali lünka sobiv vorm (10 punkti).', 'Svetlana kirjutab kaaskirja. Vali iga lünga neljast valikust see, mis sobib.', 'Kaaskiri', [
        'Lugupeetud värbamisjuht!',
        'Kandideerin teie poe {*klienditeenindaja|klienditeenindajana|klienditeenindajaks|klienditeenindajat} ametikohale. Viimased neli aastat olen töötanud Narva laos {*vahetuse vanemana|vahetuse vanemaks|vahetuse vanem|vahetuse vanemat}, enne seda kaks aastat müüjana.',
        '{*Noorena|Nooreks|Noor|Noore} õppisin kokaks, aga mulle meeldib rohkem inimestega suhelda kui köögis olla. Teie kuulutuses on kirjas, et tööaeg on paindlik. See on mulle {*tähtsam|tähtis|kõige tähtsam|tähtsamat} kui kõrgem palk, sest mul on kaks last.',
        'Eelistan {*hommikust|hommikune|hommikuse|hommikusele} vahetust õhtusele, kuid vajaduse korral saan töötada ka nädalavahetusel. {*Kuigi|Siiski|Samas|Teiselt poolt} mul ei ole kosmeetika müügi kogemust, õpin kiiresti.',
        'Laos oli minu {*kõige|kõik|kõigi|kõigist} suurem ülesanne hoida meeskonnas rahu ja lahendada tülid ilma süüdistusteta. Mõne aasta pärast tahaksin saada poes {*osakonna juhiks|osakonna juhina|osakonna juht|osakonna juhti}.',
        'Saan tööle asuda {*kahe nädala|kaks nädalat|kahe nädalaga|kahte nädalat} pärast. Olen tänulik, kui {*leiate|leidma|leida|leidke} aega töövestluseks.',
        'Lugupidamisega\nSvetlana Ivanova',
      ].join('\n\n'), 'g_notice'), { task: 'R03', harno: 'R3' }), OLD_WHY['030_d_cloze']), CUT_CONTROL),
      hide(why(tag(B.gaps('030_d_bank', 'Osa 4: vali lause (6 punkti).', 'Loe Andrei lugu „Minu esimene nädal apteegis”. Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Kui ma eelmisel kevadel apteeki tööle läksin, olin väga närvis. [Varem olin töötanud ainult laos ja kliente polnud ma kunagi teenindanud.]',
        'Esimesel päeval tutvustas juhataja mulle kolleege. [Kõik olid sõbralikud, kuid nimesid ei jäänud mulle meelde.]',
        'Kõige raskem oli see, et kliendid küsisid ravimite kohta väga palju. [Ma ei teadnud vastuseid ja pidin pidevalt kolleegidelt abi paluma.]',
        'Kolmandal päeval tekkis väike tüli. [Vanem kolleeg ütles, et ma jätan alati kassa korrastamata.]',
        'Ma ei vaikinud, vaid rääkisin temaga pärast tööd rahulikult. [Selgus, et keegi polnud mulle seda reeglit öelnudki.]',
        'Nüüd on mu katseaeg läbi ja ma tunnen end kindlalt. [Sellest kolleegist on saanud minu parim õpetaja.]',
      ], ['Varem olin töötanud ainult laos ja kliente polnud ma kunagi teenindanud.', 'Kõik olid sõbralikud, kuid nimesid ei jäänud mulle meelde.', 'Ma ei teadnud vastuseid ja pidin pidevalt kolleegidelt abi paluma.', 'Vanem kolleeg ütles, et ma jätan alati kassa korrastamata.', 'Selgus, et keegi polnud mulle seda reeglit öelnudki.', 'Sellest kolleegist on saanud minu parim õpetaja.', 'Seepärast otsustasin juba teisel päeval töölt lahkuda.'], 'full', 'g_read'), { task: 'R16', harno: 'R4' }), OLD_WHY['030_d_bank']), CUT_CONTROL),
      hide(B.tip('030_p_how', 'Kontroll 6: keeleosa ja kuulamine (50 minutit)', 'Kuulamine on nagu Harno B2 eksamil, ainult lühem: teateid kuuled üks kord, intervjuud kaks korda ja kolmandat korda õige-vale väidete jaoks. Enne kuulamist on keeleosa: parandad päris sõnumeid ja ütled mõtte teisiti.', 'full'), CUT_CONTROL),
      hide(B.tip('030_p_kpart', 'Keeleosa (15 minutit, 12 punkti)', 'Need on laused tundidest 26–29: CV, leping, tüli ja oma äri. Paranda ja ütle teisiti nii, et adressaat saab sinust aru.', 'full'), CUT_CONTROL),
    ],
    practice: [
      hide(why(B.errorfix('030_p_fix', 'Keeleosa A: paranda enne saatmist (6 punkti).', 'Sõber palus sul oma sõnumid ja CV read üle vaadata. Igas reas on üks viga: kirjuta rida õigesti.', [
        ['Viis aastat töötasin ma laos vahetuse vanemaks.', 'Viis aastat töötasin ma laos vahetuse vanemana.|Viis aastat töötasin laos vahetuse vanemana.'],
        ['Pärast kursust tahan saada raamatupidajana.', 'Pärast kursust tahan saada raamatupidajaks.|Pärast kursust tahan ma saada raamatupidajaks.'],
        ['Neli kuud on lühem nagu kuus kuud.', 'Neli kuud on lühem kui kuus kuud.'],
        ['Ma eelistan kirjalik leping.', 'Ma eelistan kirjalikku lepingut.|Eelistan kirjalikku lepingut.'],
        ['Ühelt poolt see on lihtne, teiselt poolt kallis.', 'Ühelt poolt on see lihtne, teiselt poolt kallis.'],
        ['Kuigi tellimusi oli vähe, aga ta ei loobunud.', 'Kuigi tellimusi oli vähe, ta ei loobunud.|Kuigi tellimusi oli vähe, ei loobunud ta.'],
      ]), OLD_WHY['030_p_fix']), CUT_CONTROL),
      hide(why(B.transformation('030_p_trans', 'Keeleosa B: ütle teisiti (6 punkti).', 'Ütle sama mõte teisiti, kasutades antud sõnu.', [
        ['Kui ma olin noor, töötasin ma Narvas müüjana.', 'noorena', 'Noorena töötasin Narvas müüjana.|Noorena töötasin ma Narvas müüjana.'],
        ['Ma olen uus töötaja ja ei tea veel reegleid.', 'uue töötajana', 'Uue töötajana ei tea ma veel reegleid.|Uue töötajana ei tea ma reegleid veel.'],
        ['Minu jaoks on palk tähtis, aga aeg on veel tähtsam.', 'tähtsam kui', 'Minu jaoks on aeg tähtsam kui palk.|Aeg on minu jaoks tähtsam kui palk.'],
        ['Kas sa saad homme minuga rääkida?', 'kas me saaksime', 'Kas me saaksime homme rääkida?|Kas me saaksime homme omavahel rääkida?'],
        ['Ettevõtluskonto on lihtne. Kulusid ei saa maha arvata.', 'kuigi', 'Kuigi ettevõtluskonto on lihtne, ei saa kulusid maha arvata.|Ettevõtluskonto on lihtne, kuigi kulusid ei saa maha arvata.|Kuigi ettevõtluskonto on lihtne, kulusid ei saa maha arvata.'],
        ['Mulle meeldib paindlik tööaeg rohkem kui kõrge palk.', 'eelistan', 'Ma eelistan paindlikku tööaega kõrgele palgale.|Eelistan paindlikku tööaega kõrgele palgale.'],
      ]), OLD_WHY['030_p_trans']), CUT_CONTROL),
      hide(PART('030_p_lpart', 'L', { minutes: 35, points: 23, tasks: 3, note: 'Kuulamisosa on Harno B2 vormis, lühemana (eksamil 35–40 minutit, siin kolm ülesannet neljast): 23 punkti. Kontrolli eesmärk on vähemalt 19 punkti (80 %).' }), CUT_CONTROL),
      hide(why(tag(B.examListen('030_p_notes', 'Kuulamine 1: lühikesed teated (6 punkti).', 'Kuula nelja lühikest teadet; igaüht kuuled ainult üks kord. Vali igale küsimusele õige vastus kolmest.', 'choice', [
        '1. Tähelepanu, laotöötajad! Homme algab hommikune vahetus erandkorras kell seitse, mitte kaheksa, sest saabub kaks veokit. Lõunapaus on tavalisel ajal kell kaksteist.',
        '2. Linna raamatukogu kutsub: laupäeval kell kümme on raamatukogus CV-töötuba. Osalemine on tasuta, kaasa võta oma arvuti või telefon.',
        '3. Kaupluse teade: alates järgmisest kuust on kassas kaks vahetust, hommikune ja õhtune. Oma soovid kirjuta juhatajale reedeks.',
        '4. Tööinspektsioon tuletab meelde: nõustamistelefon töötab esmaspäevast reedeni kella üheksast kolmeni ja nõustamine on tasuta.',
      ], [
        ['Miks algab homne hommikune vahetus laos tavalisest varem?', 'saabub kaks veokit', 'lõunapaus jääb ära', 'laos on remont'],
        ['Mis kell on laotöötajatel homme lõunapaus?', 'kell kaksteist', 'kell üksteist', 'kell üks'],
        ['Mida tuleb raamatukogu CV-töötuppa kaasa võtta?', 'oma arvuti või telefon', 'paberil CV', 'osalustasu'],
        ['Mida peavad kaupluse töötajad reedeks tegema?', 'kirjutama juhatajale oma soovid', 'valima endale kassa', 'tulema koosolekule'],
        ['Millal töötab Tööinspektsiooni nõustamistelefon?', 'esmaspäevast reedeni kella 9–15', 'iga päev kella 9–15', 'ainult reedeti'],
        ['Kui palju maksab Tööinspektsiooni nõustamine?', 'see on tasuta', 'kümme eurot', 'esimene kord on tasuta'],
      ], 'g_read', 1), { task: 'L01', harno: 'L1' }), OLD_WHY['030_p_notes']), CUT_CONTROL),
      hide(why(tag(B.listening('030_p_listen', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Kuula intervjuud kaks korda. Täida lausete lüngad 1–2 sõnaga.', [
        'Saatejuht: Tere! Stuudios on karjäärinõustaja Signe Kask. Signe, kes teie juurde tulevad?',
        'Signe: Väga erinevad inimesed. Tuleb noori, kes ei tea, kelleks saada, aga ka viiekümneseid, kes on töö kaotanud või tahavad ametit vahetada. Viimasel ajal tuleb rohkem ka pensionäre.',
        'Saatejuht: Millega te alustate?',
        'Signe: Küsin, mida inimene on teinud. Tihti ütleb ta: „Ma olin ainult kodus lastega.” Siis küsin edasi ja selgub, et ta planeeris pere eelarvet, korraldas sünnipäevi ja aitas lastel õppida. See kõik on kogemus.',
        'Saatejuht: Mis on CV-s kõige sagedasem viga?',
        'Signe: Liiga pikk CV. Tööandja vaatab seda alguses vaid mõne minuti. Hea CV on üks-kaks lehekülge ja töökogemus algab viimasest kohast.',
        'Saatejuht: Ja töövestlus?',
        'Signe: Valmistuge küsimuseks „Rääkige endast”. Vastus võiks kesta umbes kaks minutit. Rääkige, kellena olete töötanud, mida oskate ja miks just see koht teid huvitab.',
        'Saatejuht: Mida teha, kui tööd ei leia kaua?',
        'Signe: Ärge jääge üksi. Rääkige tuttavatele, sest paljud kohad täidetakse enne, kui kuulutus ilmub. Ja kaaluge vabatahtlikku tööd: see annab kogemuse ja uusi tuttavaid.',
        'Saatejuht: Kas nõustamine maksab?',
        'Signe: Töötukassa karjäärinõustamine on tasuta kõigile, ka neile, kes praegu töötavad.',
        'Saatejuht: Aitäh, Signe!',
      ], [
        'Viimasel ajal tuleb nõustaja juurde rohkem [pensionäre].',
        'Kodus lastega olnud inimene planeeris näiteks pere [eelarvet].',
        'Nõustaja sõnul on CV-s kõige sagedasem viga liiga [pikk] CV.',
        'Hea CV on üks kuni [kaks|2] lehekülge.',
        'Töökogemus algab CV-s [viimasest] kohast.',
        'Vastus küsimusele „Rääkige endast” võiks kesta umbes [kaks minutit|2 minutit].',
        'Kui tööd kaua ei leia, tasub sellest rääkida [tuttavatele].',
        'Vabatahtlik töö annab [kogemuse|kogemust] ja uusi tuttavaid.',
        'Töötukassa karjäärinõustamine on tasuta [kõigile].',
      ]), { voice: 'interview', task: 'L04', harno: 'L3' }), OLD_WHY['030_p_listen']), CUT_CONTROL),
      hide(why(tag(B.truefalse('030_p_tf', 'Kuulamine 3: õige või vale? (8 punkti)', 'Kuula intervjuud kolmandat korda. Otsusta iga väite kohta: õige või vale.', [
        ['Nõustaja juurde tulevad ainult noored, kes otsivad esimest tööd.', false],
        ['Viiekümneaastased tulevad sageli siis, kui on töö kaotanud või tahavad ametit vahetada.', true],
        ['Nõustaja alustab sellest, et otsib inimesele sobiva kuulutuse.', false],
        ['Paljud ei pea oma kodust kogemust alguses päris kogemuseks.', true],
        ['Tööandja vaatab CV-d alguses vaid lühidalt.', true],
        ['Töövestlusel tasub rääkida ainult oma haridusest.', false],
        ['Paljud töökohad täidetakse enne, kui kuulutus ilmub.', true],
        ['Töötavad inimesed peavad nõustamise eest maksma.', false],
      ], 'full'), { task: 'L05', harno: 'L4' }), OLD_WHY['030_p_tf']), CUT_CONTROL),
      hide(B.rubric('030_p_self', 'Minu punktid.', 'Loe kokku oma punktid.', ['Lugemine: … / 30 punkti (osa 1 – 6, osa 2 – 8, osa 3 – 10, osa 4 – 6).', 'Kuulamine: … / 23 punkti (teated – 6, intervjuu – 9, õige/vale – 8).', 'Keeleosa: … / 12 punkti (paranda – 6, ütle teisiti – 6).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.']), CUT_CONTROL),
    ],
    transfer: [
      hide(B.text('030_t_situation', 'Kontroll 6: kirjutamine ja rääkimine (eksami vormis)', 'See leht on nagu Harno B2 eksami kirjutamise ja rääkimise osa, ainult lühem. Kirjutad tööandjale kirja ja arutled palgatöö ja oma äri üle. Sõnavõtus esitled mooduli tulemust: oma tööelu kaarti, mille paned enne kirja.'), CUT_CONTROL),
      hide(B.planning('030_t_product', 'Mooduli tulemus: minu tööelu kaart.', 'Pane kirja oma tööelu kaart. Kasuta mooduli tundide tulemusi.', ['Kellena olen töötanud või mida teinud ja kelleks tahan saada? (tund 26: olev ja saav kääne)', 'Mis on lepingus minu jaoks kõige olulisem ja mida kindlasti küsin? (tund 27: võrdlemine)', 'Kuidas räägin tüli korral faktidega? Üks näide. (tund 28)', 'Kas ja millise kõrvalteenistuse või äri prooviksin — üks pluss ja üks miinus? (tund 29: ühelt poolt … teiselt poolt)']), 'the module product: the parallel speaking task 030_t_cold (v5 §5: one sheet, reading + speaking); the lessons\' products are the interview, the advice, the talk and the pitch'),
      hide(PART('030_t_wpart', 'W', { minutes: 60, points: 25, tasks: 2, note: 'Kirjutamine on Harno B2 vormis, lühemana (eksamil 80 minutit). Kirja eest saab 10 ja arutluse eest 15 punkti; kontrolli eesmärk on vähemalt 20 punkti (80 %).' }), CUT_CONTROL),
      hide(tag(B.letter('030_t_letter', 'Kirjutamine 1: kiri tööandjale (umbes 140 sõna).', 'Olid kaks nädalat haiguslehel ja said palgalehelt teada, et tööandja ei maksnud sulle haigushüvitist. Kirjuta tööandjale: mis juhtus, mida seadus ütleb, mida sa palud ja mida kirjale lisad.', 'Lugupeetud personalijuht!', 'Lugupidamisega', [125, 144]), { task: 'W13', harno: 'W1' }), CUT_CONTROL),
      hide(tag(B.writing('030_t_essay', 'Kirjutamine 2: arutlus (umbes 180 sõna).', 'Teema: kas palgatöö on kindlam kui oma väike äri? Kirjuta arutlus: poolt- ja vastuargumendid, igaühele näide, ja lõpus oma järeldus.', [14, 18], ['ühelt poolt', 'teiselt poolt', 'näiteks', 'kokkuvõttes'], 4), { task: 'W14', harno: 'W2b' }), CUT_CONTROL),
      hide(tag(B.speaking('030_t_present', 'Rääkimine 1: sõnavõtt koosolekul (1 minut).', 'Teemakaart: kursuse koosolekul räägib igaüks oma tööelust. Mõtle 2 minutit oma kaardi „Minu tööelu kaart” järgi, räägi 1 minut, siis vasta paarilise küsimusele.', ['Kellena oled töötanud ja kelleks tahad saada?', 'Mis on lepingus sinu jaoks kõige olulisem?', 'Kuidas sa tüli korral räägid?', 'Kas prooviksid kunagi oma äri? Miks?', 'Mis on sinu arvates parem: üks töökoht terveks eluks või mitu ametit?', 'Mis teeb tööotsimise eesti keeles kõige raskemaks?'], [90, 120], ['Tahaksin rääkida oma tööteest …', 'Olen töötanud …na …', 'Kõige olulisem on mulle …']), { task: 'S16', harno: 'S1' }), 'speaking 1 is now the parallel new task 030_t_cold (same conditions as the cold task 026_d_cold, no phrases)'),
      hide(B.selfcheck('030_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, arutlus 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 60 % ja üheski osas mitte 0 punkti.', 'Ma tean, mida enne järgmist moodulit korrata.'], 'Tööelu moodul tehtud'), CUT_CONTROL),
    ],
  },
}, {
  'b1b2-026': 'RÄÄK L→S', 'b1b2-027': 'LUGE R→W', 'b1b2-028': 'KUUL L→W', 'b1b2-029': 'PROJ R→S', 'b1b2-030': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
