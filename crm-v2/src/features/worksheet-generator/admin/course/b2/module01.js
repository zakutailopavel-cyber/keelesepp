// B2 course (B1 → B2 roadmap), module 1 „Igapäevaelu ja B1 lähtepunkt” (b1b2-001…005), stage B1+ (001: B1).
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) AND methodology v6
// (docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) — the v6 retrofit of 2026-12-01 on the pattern of
// b2/module11.js … module16.js. On the v3 station engine with the v4 task formats: one real communicative outcome a
// lesson, ONE input, ≤ 5 / 4 / 5 blocks a sheet and ≤ 15 a lesson, a 75-min core in 4 stations.
//   Avasta  (5): station 1 — 001 the module's COLD TASK (1 min talk, no phrases; its parallel is 005_t_mono), 002–004 the
//                5-min „Parandatud versioon” of the previous lesson's draft (data.revisionOf, v6 G16); station 2 the
//                words (10, from 003 + 3 review words, data.review, v6 G18), one scheme and the ONE input — reading
//                ≈ 420–530 words with ≥ 2 inference questions (001, 003) or listening ≈ 3–3.5 min, 2 voices, 12 items
//                (002, 004) — and the pronunciation corner („Hääldusnurk”, 5 min, one focus a lesson: 001 kas-question
//                intonation, 002 välted, 003 õ/ä/ö/ü, 004 shadowing a line of the radio).
//   Harjuta (4): the rule box (one L1 line „Vene keeles …”), two form tasks of 8–9 items without a bank that PRODUCE the
//                rule box's bold forms (the hint is the meaning or the dictionary form, never the answer; v6 G15) and the
//                10-min DRAFT of the home text in class (v6 G16). The register tables went to Harjuta.
//   Kasuta  (5): station 4 the main task — four types, one each (v6 G17): 001 phone (a call to a language school, hidden
//                information), 002 mediation (tell a friend what the radio counsellor advised), 003 debate (keyword
//                cards), 004 infogap (a family week plan, the ad on the card, hidden information) — each with an
//                „Abikaart” and a „Lisaväljakutse” (data.support / data.stretch, v6 G24); the EXIT 30–60 s of speech
//                (v6 G14); the self-check with 3 criteria rated 0–1–2 and one own sentence; the home text (finish the
//                draft, ~140 / ~180 words, „Harjuta → moodul 1”); the analytic Harno B2 rubric with a borderline sample.
//   001 quest   „Mitu keelt on sinu päevas?”   languages  reading „Miks me vahetame keelt?”   polite request (conditional)  phone
//   002 facts   „Kes teeb kodus mida?”         home       radio talk, 2 voices, ~3.5 min      linking words in advice       mediation
//   003 debate  „Neli päeva tööd …”            work       reading, opinion article ≈ 530 w    time, frequency, duration     debate
//   004 infogap „Õhtul või laupäeval …”        free time  radio talk, 2 voices, ~3.5 min      comparison                    infogap
//   005 exam    Kontroll 1: one sheet, 45 min, reading (R1 + R2a on one ≈ 520-word article, 16 items = 16 points) +
//               speaking (the true parallel of the cold task + keyword cards, a 6-row rubric = 12 points); thresholds
//               named one way, „ükski osa ei tohi olla 0 punkti” (v6 G20, G21).
// Real network (v6 G25): the link task 001_t_mail (a real language course, integratsioon.ee / keeleklikk.ee), the peer
// exchange 003_t_text (a classmate answers the opinion text), the media log 004_t_letter („Minu eesti keele võrgustik”).
// Texts are adapted learning texts without exact statistics („KeeleSepp õppetekst”, owner 2026-11-25); no story cast, no
// dictation. Removed blocks stay in the file as hide(block, why) (blocks.js): off every sheet, ids and learners' answers
// kept; their closed drills still feed the Harjuta practice engine (practice/engine/extract.js), with their old
// explanations. A kept id keeps its block type (003_t_essay → 003_t_text, 005_p_para → 005_p_parab are new ids). No
// recording was changed (002_d_radio, 004_d_radio keep their transcripts and mp3s).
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
// the home task card at the end of every lesson (v4; hidden in v5: the home task is the letter on the sheet)
const homework = (id, items) => B.phrasebank(id, [['Kodutöö', items]]);
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 1. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// the home voice message of v5 (§3): one line at the end of the home writing (a learner who cannot record says it in class)
const VOICE_HOME = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';

// ---- v6 helpers (the same mechanisms as b2/module11.js … b2/module16.js) -------------------------------------------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line;
// both are printed on the learner's card too
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 002–004 (replaces the warm-up statement, not an extra block)
const revision = (id, of, instruction) => {
  const b = B.writing(id, 'Parandatud versioon.', instruction, [3, 4]);
  return teach(tag({ ...b, data: { ...b.data, revisionOf: of } }, { task: 'W10' }),
    '„Parandatud versioon” (5 minutit, v6): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodukirjas märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe: kas viga on parandatud? Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui õppija kodutööd ei teinud, parandab ta tunni mustandi kolm lauset. Seejärel üks küsimus tunni teemal (vt õpetaja lehe avaküsimust).');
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
const HARJUTA = 'Harjuta → moodul 1.';
// a recording's real source line (the radio talks are KeeleSepp learning texts, the people invented; academic value av-know)
const withSource = (b, source) => ({ ...b, data: { ...b.data, source } });

// why a block left the sheet (v5 §4)
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_DRILL = 'closed drill / exit gaps → Harjuta (v5 §4: drills off the lesson sheet)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home task is the letter on the sheet with its 1-min voice message (v5 §3)';
const CUT_TIP = '„Kas teadsid?” / exact statistics (v5 §4; owner 2026-11-25: no exact numbers)';
const CUT_CONTROL = 'control is one sheet ≤ 10 blocks, reading + speaking (v5 §5)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 002–004 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds two form tasks + the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';
const CUT_V6_AD = 'v5 B2 budget (Kasuta ≤ 5) + v6 exit: the course ad is printed on the learner\'s card A of 004_t_talk';
const CUT_V6_TYPE = 'v6: a kept id keeps its block type — the home text became an argumentative text (examWriting, W2b) with a new id';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 17 and 18)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (tingiv kõneviis, sihitis, sõnajärg) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
// short: the one-line descriptors (the same four criteria), where the full ones would leave the self-check alone on a page
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample, short = false) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno B2): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Sama juhendiga kontrollid oma teksti enne saatmist.', criteria: B2_WRITING.map(([name, hint], i) => ({ name, max: 3, hint: short ? B2_WRITING_SHORT[i] : hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// a home letter is written at home: fewer lines on the sheet, so the sheet ends on a full page
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// the examiner's set with its own instruction (B.examiner's default wording is shared by every module: finalShape V7)
const withInstruction = (b, instruction) => ({ ...b, data: { ...b.data, instruction } });
// an exam part header of the control
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

export const MODULE = { id: 'b1b2-module-01', course: 'b2', title: 'Igapäevaelu ja B1 lähtepunkt', level: 'B1+', design: 'v3-stations', template: 'v4' };

// the explanations of the hidden blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  '001_d_sounds': [
    'saada (pikk aa) = отправь; sada (lühike a) = сто.',
    'linna (pikk nn) = в город; lina (lühike n) = простыня.',
    'kalla (pikk ll) = налей; kala (lühike l) = рыба.',
    'tüli (ü) = ссора; tuli (u) = огонь / пришёл.',
    'süda (ü) = сердце; sõda (õ) = война.'
  ],
  '001_d_read': [
    '1. lõik: 3,3 tundi on keskmine, kuhu lähevad arvesse ka lapsed, pensionärid, nädalavahetused ja puhkused.',
    '2. lõik: naiste aeg majapidamisele on vähenenud „ligi poolteist tundi päevas”.',
    '2. lõik: aitasid „poolvalmistoidud, toidukullerid ja kodutehnika”.',
    '3. lõik: laua taga veedetakse „umbes kümme minutit päevas kauem”.',
    '4. lõik: „Piirkonniti on vahed suured” — Viimsis on osa üle kahe korra suurem kui Narvas.',
    '4. lõik: noortel on vene ja soome keel „asendunud inglise keelega”.'
  ],
  '001_p_call': [
    'Teates: „Uued B2-kursused algavad jaanuari teisel nädalal.”',
    'Teates: diagnostika „teisipäeviti ja neljapäeviti kell kümme hommikul”.',
    'Teates: töötajatele „on neljapäeval lisaaeg kell viis õhtul”.',
    'Teates: „Diagnostika kestab umbes kaks ja pool tundi.”',
    'Teates: tulemuse saadetakse „järgmisel päeval e-postiga”.',
    'Teates: kaasa võtta isikut tõendav dokument ja B1-tunnistus.',
    'Teates: kui maksab tööandja, „saadame arve otse firmale”.'
  ],
  '001_t_exit': [
    'Viisakas küsimus te-vormis: Kas te saaksite …?',
    'soovin → sooviksin (tingiv, ma-vorm -ksin).',
    'on → oleks: „Kas oleks võimalik …?”'
  ],
  '002_d_game': [
    '57 minutit; kakskümmend aastat tagasi 95 (Statistikaamet, 20.12.2022).',
    '7 minutit; varem 32 (Statistikaamet, 20.12.2022).',
    'Umbes kolmandiku võrra rohkem (Statistikaamet, 20.12.2022).',
    'Kauem, umbes kümme minutit päevas (Statistikaamet, 17.01.2023).',
    'Umbes tund ja kümme minutit (Statistikaamet, 17.01.2023).'
  ],
  '002_d_poll': [
    'Õige: ema ütleb: „Kuna mees jõuab koju varem, teeb tema õhtusöögi.”',
    'Vale: „supp ei tule veel nii hea kui naisel”.',
    'Õige: „igaüks koristab köögi kord nädalas”.',
    'Vale: „ei jõua ma kunagi triikida”.',
    'Vale: poes käiakse „koos laupäeval”.',
    'Õige: „Enne kui poodi läheme, kirjutame nimekirja telefoni.”'
  ],
  '002_p_link': [
    'Põhjus lause alguses → kuna (sest ei alusta lauset); siis kohe tegusõna: teevad.',
    'Tunne ja fakt ei klapi → kuigi.',
    'Tagajärg: paremad masinad → vähem aega → seetõttu; siis tegusõna: kulub.',
    'Aeg: üks tegevus enne teist → enne kui.',
    'Aeg: kõigepealt jäävad lapsed magama, siis tuleb minu aeg → pärast seda kui.',
    'Põhjus lause keskel → sest (või kuna).',
    'Kaks vastandlikku fakti → samas.',
    'Tagajärg: töö on jagatud → nii et keegi ei tee kõike üksi.'
  ],
  '002_t_voice': [
    'Sõnumis: „Ma lähen jaanuaris tagasi tööle.”',
    'Sõnumis: „meil on kaks last, kolme- ja seitsmeaastane”.',
    'Sõnumis: „Praegu teen mina kodus peaaegu kõik.”',
    'Sõnumis: mees „ei tea, millest alustada”.',
    'Sõnumis: „Kõige rohkem kardan hommikuid.”',
    'Sõnumis: „vähemalt kaks korda nädalas trenni”.'
  ],
  '002_t_exit': [
    'Põhjus lause alguses → kuna; siis kohe tegusõna: on.',
    'Tagajärg → seetõttu; siis tegusõna teisel kohal: on.',
    'Vastand (pesen, kuigi ei meeldi) → kuigi.'
  ],
  '003_d_radio': [
    'Saatejuht: firma „proovis seda sügisel kolm kuud”.',
    'Merit: „Meil oli kontor reedeti kinni.”',
    'Merit: „Töötasin neljapäeval hilja õhtuni.”',
    'Merit: „koosolek kestab kõige rohkem pool tundi”.',
    'Merit: „Esmaspäeviti tulin tööle puhanuna.”',
    'Merit: „kõik peavad uutest reeglitest kinni pidama, ka juhid”.'
  ],
  '003_t_exit': [
    'Kord nädalas + tegusõna teisel kohal: käin ma.',
    'Kestus: arv + osastav: kaheksa tundi.',
    'Reedeti + tegusõna teisel kohal: lõpetame me.'
  ],
  '004_t_exit': [
    '480 € > 420 € → keskvõrre: kallis → kallim kui.',
    '390 € on kõige väiksem hind → ülivõrre: kõige odavam.',
    '10 nädalat < 14 nädalat → lühike → lühem kui.'
  ],
  '005_d_read': [
    '1. lõik: „me ei pea kogu aeg kiirustama”.',
    '„Kõigepealt kustutas ta telefonist sotsiaalmeedia rakendused.”',
    '2. lõik: „tundis, et jääb millestki ilma”.',
    '2. lõik: „magab sügavamalt”, „suutis paremini keskenduda”.',
    '2. lõik: „Kuu lõpuks oli Anneli lugenud viis raamatut.”',
    '3. lõik: sotsiaalmeedia on „vajalik tööks ja sõpradega suhtlemiseks”.',
    '3. lõik: aeglane elu = „teadlikumaid valikuid”.',
    '4. lõik: „Kui inimene muudab korraga kõike, väsib ta kiiresti ja loobub.”'
  ],
  '005_d_gram': [
    '„Eile” → lihtminevik: sõitsin.',
    'Arv + osastav: kaks korda.',
    'Iga laupäev → laupäeviti (lõpp -ti); lause alguses suur täht.',
    'Kestus: arv + osastav: viis aastat.',
    'kaua → keskvõrre kauem (võrdlus: rattaga kauem kui bussiga).',
    'Ülivõrre: kõige raskem.',
    'Kaudne kõne olevikus: ta ütles, et loeb.',
    'võrreldes + -ga: bussiga.',
    'Tingimus „kui mul oleks” → tingiv kõneviis: loeksin.',
    'Tegija pole oluline → umbisikuline: kasutatakse.'
  ],
  '005_d_order': [
    'Õhtuti (ajaväljend) + loeb (tegusõna teisel kohal) + Anneli.',
    'Esimesel nädalal + haaras + ta.',
    'Kuu lõpuks + oli + ta + lugenud (enneminevik: oli + -nud).',
    'Vihmastel päevadel + sõidab + ta.',
    'Nüüd + kasutab + ta; sihitis osastavas: sotsiaalmeediat.',
    'Pärast kuigi-lauset tuleb kohe tegusõna: ei andnud ta alla.',
    'Võrreldes eelmise kuuga + magab + Anneli.',
    'Hommikuti + joob + ta.',
    'Nädalavahetusel + käib + ta + jalutamas (ma-tegevusnimi -mas).',
    'Seetõttu + on + tal.'
  ],
  '005_d_fix': [
    '„kuigi” ja „aga” koos ei käi; pärast kuigi-lauset tuleb tegusõna: jätkas ta.',
    'Mitu korda ajaühikus: nädalas (seesütlev), mitte „nädalal”.',
    'võrreldes + -ga: bussiga.',
    'Pooleli tegevus / määramata hulk → mitmuse osastav: raamatuid.',
    'Kuu kõige raskem nädal: omastav (kuu) ees.',
    'Pärast ajaväljendit on tegusõna teisel kohal: oli ta.',
    'Kõik konkreetsed rakendused kustutati → täissihitis: rakendused.',
    'Ajaväljend ees → tegusõna teisel kohal: sõidab ta.',
    'Tegusõna teisel kohal (kasutab ta) ja kasutama + osastav: sotsiaalmeediat.',
    'tähendama + osastav: teadlikke valikuid (mitmuse osastav).'
  ],
  '005_p_cloze': [
    'Kellaaeg: kell kuus (põhivorm).',
    'Enne kui + lihtminevik (lugu on minevikus): jõudsin.',
    'Vastand (väsinud, kuigi maganud) → kuigi.',
    'Kuhu? → sisseütlev: kööki.',
    'Arv + osastav: kaks korda.',
    'Millega? → kaasaütlev: rattaga.',
    'Võrdlus (võrreldes …) → keskvõrre: rahulikum.',
    'Iga esmaspäev → esmaspäeviti.',
    'Võrdlus „kui varem” → keskvõrre: värskem.'
  ],
  '005_p_bank': [
    'Kevadel tuli → esimestel nädalatel tekkis probleem (hiljaks jäämine).',
    'Probleem (täis buss) → ta rääkis sellest juhile.',
    '„Juht ei olnud vihane” → ta pakkus lahenduse.',
    'Algus kell kümme → nii väldib ta tipptundi.',
    'Kodus töötamise päevad → neil päevadel jõuab trenni.',
    '„töö on parem” → põhjus: ei kiirusta, teeb vähem vigu. Üleliigne on lause töölt lahkumisest.'
  ],
  '005_p_fix': [
    'jooma + osastav: teed (pooleli / määramata hulk); parem sõnajärg: joon ma.',
    'Mitu korda ajaühikus: nädalas.',
    'Keskvõrre on üks sõna: rahulikum.',
    '„kuigi” ja „aga” koos ei käi.',
    'Kestus kuni praeguseni: kaks aastat (ilma „tagasi”-ta); „tagasi” käib lihtminevikuga.',
    'võrreldes + -ga: (oma) vennaga.',
    'Ajaväljendid koos lause keskel või alguses, tegusõna teisel kohal.',
    'Pärast kuna-lauset tuleb kohe tegusõna: jäin.',
    '„lemmik” on juba ülivõrde tähendusega: lemmikpäev (ilma „kõige”-ta).',
    'Võrdlus lause lõpus: … kui mina; tegusõna ei korrata.'
  ],
  '005_p_trans': [
    'Kuigi-lause ees, siis kohe tegusõna: läksin.',
    'Kuna-lause ees, siis kohe tegusõna: võtsin.',
    'samas ühendab kaks vastandlikku fakti.',
    'esmaspäev + neljapäev = kaks korda nädalas.',
    'võrreldes + -ga: bussiga; tegusõna teisel kohal: on.',
    'Järjekord: kõigepealt …, seejärel …; tegusõna kohe sõna järel.',
    'Õhtuti + tegusõna loen teisel kohal.',
    'Kuigi-lause ees, siis tegusõna: olin.',
    'Keskvõrre + kui: rahulikum kui.',
    'seetõttu + tegusõna teisel kohal: jäin.'
  ],
  '005_p_notes': [
    'Teade 1: „iga kümne minuti järel”.',
    'Teade 2: „tulge kümme minutit varem”.',
    'Teade 2: „et täita ankeet”.',
    'Teade 3: „treener on haige”.',
    'Teade 4: suletud „remondi tõttu”.',
    'Teade 4: tagastada „maja ees olevasse kasti”.'
  ],
  '005_p_listen': [
    'Saatejuht: „Stuudios on unearst Merike Kask.”',
    'Arst: „keskmiselt on meil magamisega üsna hästi”.',
    'Arst: pühapäeviti „tund ja kümme minutit kauem”.',
    'Arst: „on pühapäeva õhtul raske magama jääda”.',
    'Arst: „Kindlasti ekraanid.”',
    'Arst: telefon käest „vähemalt tund aega enne magamaminekut”.',
    'Arst: „vett või taimeteed”.',
    'Arst: „kofeiin mõjub kehas veel mitu tundi”.',
    'Arst: magamistuba „pime ja vaikne”.'
  ],
  '005_p_tf': [
    'Õige: „seitse kuni üheksa tundi”.',
    'Vale: „see ei ole päris nii”.',
    'Õige: „esmaspäev algab jälle väsinult”.',
    'Vale: „Hommikune kohv ei ole” probleem.',
    'Õige: sinine valgus „ütleb ajule, et on veel päev”.',
    'Vale: vahetustega töötajatel „on kõige raskem”.',
    'Vale: arst soovitab ärgata „iga päev samal ajal, ka nädalavahetusel”.',
    'Õige: „järgmisel nädalal räägime sellest, kuidas toit und mõjutab”.',
    'Õige: „kofeiin mõjub kehas veel mitu tundi”.',
    'Vale: pärast kella kolme tasub kohvi asemel juua vett või taimeteed.'
  ],
  '005_t_read': [
    '3. lõik: „nende lugudes tunneb iga kuulaja ennast ära”.',
    '1. lõik: raadio otsib „kolme inimest”.',
    '1. lõik: ootavad inimesi, kes on „kolinud, vahetanud töökohta või muutnud oma elurütmi”.',
    '2. lõik: „järgmise kuu esimesel kolmapäeval kell kaksteist”.',
    '2. lõik: „kaks kinopiletit”.',
    '2. lõik: „hiljemalt järgmise reede õhtuks”.',
    '2. lõik: „on võimalik anda intervjuu ka telefoni teel”.'
  ]
};

export const LESSONS = withShapes({
  'b1b2-001': {
    title: 'Mitu keelt on sinu päevas?',
    phases: grammar('Lähtepunkt B1 → B2 · keel: viisakas palve tingivas kõneviisis (Kas te saaksite …? Ma sooviksin …) ja register'),
    format: 'quest',
    topic: 'languages',
    canDo: 'Ma räägin ühe minuti ilma abita, saan aru arvamusloost keelevahetuse kohta ning kirjutan keelekoolile umbes 140-sõnalise viisaka kirja, kus palun tingivas kõneviisis.',
    // entry diagnostic: measured at B1 (the course itself starts at B1+)
    level: 'B1',
    teacherPage: {
      goal: 'Холодная задача, статья о смене языка, вежливая просьба, интонация kas-вопроса, черновик и звонок в школу; дома письмо в реальную школу.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин); чтение — только абзацы 1, 4, 5 и вопросы 1, 5, 6; станция 3 — правило и письмо с пропусками, черновик 3 предложения; звонок без второго препятствия.',
      hook: '«Mõtle tänasele päevale: mis keeles sa ütlesid esimese lause? Kas keegi vahetas sinuga täna keelt?» Затем утверждение холодной задачи: 2 минуты подумать, 1 минута говорить. Вы не помогаете и не исправляете.',
      plan: [
        '0–5: станция 1 — холодная задача: утверждение, 2 мин подготовки, 1 мин речи; вы записываете (заметки храните до урока 005)',
        '5–25: станция 2 — 10 слов (2 мин), схема регистра (2 мин), статья „Miks me vahetame keelt?” (8 мин), 7 вопросов, из них 4 на вывод (8 мин)',
        '25–45: станция 3 — правило (2 мин), письмо в школу с 9 пропусками без банка (5 мин), уголок произношения: интонация kas-вопроса (4 мин), черновик начала письма (9–10 мин, обратная связь — только грамматика, отметьте три предложения)',
        '45–68: станция 4 — звонок в школу со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — просьба администратору; самооценка 0–1–2 + своё предложение; домашнее задание: закончить письмо в реальную школу (140–160 слов), запись 1 мин, Harjuta → moodul 1',
        'Kui aega jääb (75–90): ученик повторяет звонок с другой целью (курс для коллеги) или читает вслух первый абзац письма, вы отвечаете как администратор',
      ],
      sources: 'Статья — учебный текст KeeleSepp (адаптирован к B2, без точной статистики). Школа «Keelekool Sõna» и её условия — учебный сценарий. Для домашнего письма — реальные страницы: https://www.integratsioon.ee, https://www.keeleklikk.ee.',
      groups: 'Холодная задача — по одному, остальные слушают и задают один вопрос «Miks?». Чтение — сам, вопросы на вывод сравнивают в паре. Звонок — пары «ученик — администратор», карточку администратора даёте вы; в 1:1 администратор — вы.',
      errors: [
        '«Kas te saaks…?» вместо «Kas te saaksite…?» (к «вы» — форма на -ksite).',
        '«Ma tahan / Ma tahaks» в письме звучит слишком прямо или разговорно → «Ma sooviksin…», «Kas oleks võimalik…?».',
        '«Kas te saaksite mulle saata info» → «… mulle info saata?» (инфинитив в конце вопроса).',
        '«Hei!» в письме в школу слишком неформально → «Lugupeetud …!» … «Lugupidamisega».',
      ],
      notes: [
        'Холодная задача — исходная точка модуля. Отметьте: позиция в первом предложении, причина и пример, контраргумент, связки, 2–3 повторяющиеся ошибки. В уроке 005 (005_t_mono) ученик делает параллельную задачу на новую тему, вы сравниваете.',
        'Обратная связь, 2–3 цели: условное наклонение в просьбе; регистр (sa → te); вывод из текста с опорой на фразу из текста. На звонке не перебивайте, не больше трёх замечаний в конце.',
      ],
    },
    discover: [
      station(inLesson(teach(tag(purpose(B.speaking('001_d_cold', 'Külm algus: üks minut ilma abita.', 'Väide: „Täiskasvanul on uut keelt raskem õppida kui lapsel.” Mõtle 2 minutit ja räägi 1 minut: kas oled nõus? Valmis fraase ei ole.', [
        'Kas oled väitega nõus, osaliselt nõus või ei ole nõus?',
        'Mis on sinu peamine põhjus? Too üks näide oma elust.',
        'Mida ütleks keegi, kes arvab teisiti, ja mida sina talle vastaksid?',
      ], [60, 90]), 'Õpetaja paneb kirja, kust sinu B2-tee algab; mooduli lõpus võrdlete.'), { task: 'S16', fluency: true }),
      'Mooduli külm ülesanne (algtase), 5 minutit; mõtlemise ajal võib teha märkmeid. Ära aita, ära anna fraase ega paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu silda (seetõttu, samas …) ja 2–3 korduvat viga. Hoia märkmed alles: tunnis b1b2-005 teeb õppija paralleelse ülesande (005_t_mono) ja te võrdlete. Üks-ühele: sina oled kuulaja; pärast kõnet küsi ainult „Miks?”.')), 1, 5),
      station(tag(B.vocab('001_d_vocab', 'Tunni sõnad.', ['keelt vahetama — переходить на другой язык', 'vestluskaaslane — собеседник', 'emakeelne kõneleja — носитель языка', 'kohanema — приспосабливаться', 'solvama — обижать', 'reageerima — реагировать', 'julgema — осмеливаться', 'etteheide — упрёк', 'palve — просьба', 'võimalust andma — давать возможность']), { topic: ['vestluskaaslane', 'etteheide', 'emakeelne kõneleja'] }), 2, 20),
      purpose(B.diagram('001_d_scheme', 'flow', { title: 'Skeem: üks palve, viis registrit.', instruction: 'Vaata skeemi: sama palve liigub käsust ametliku kirjani. Lugedes leia tekstist kaks palvet ja ütle, mis astmel need on.', nodes: 'Käsk sõbrale: Räägi minuga eesti keeles!\nPalve sõbrale: Kas sa saaksid minuga eesti keeles rääkida?\nViisakas palve võõrale: Kas me võiksime rääkida eesti keeles?\nAmetlik palve: Kas te saaksite mulle kursuse info saata?\nVäga viisakas kiri: Oleksin tänulik, kui saadaksite mulle kursuse info.' }, 'full', 'g_read'), 'Skeem näitab, kuidas sama palve kõlab sõbrale ja asutusele.'),
      why(teach(tag(purpose(B.reading('001_d_text', 'Loe arvamuslugu.', 'Loe arvamuslugu (umbes 8 minutit) ja vasta küsimustele. Küsimustele 4–7 ei ole vastust tekstis sõna-sõnalt: järelda ja näita lauset, millele vastus toetub.', 'Miks me vahetame keelt?', [
        'Olukord on paljudele tuttav. Sa astud kohvikusse, ütled eesti keeles „Tere! Üks kohv, palun” ja müüja vastab sulle kohe inglise või vene keeles. Ta ei taha sind solvata, vastupidi: ta tahab aidata ja säästa sinu aega. Sinu jaoks on see aga kaotatud võimalus. Sa olid valmis rääkima, kuid vestlus lõppes enne, kui see jõudis alata. Kui see juhtub iga päev, hakkab inimene arvama, et tema eesti keel ei ole piisavalt hea, ja jääb vait.',
        'Miks eestlased keelt vahetavad? Põhjusi on mitu. Esiteks on paljud harjunud, et väikese keele kõnelejana peavad just nemad teistega kohanema. Teiseks kardetakse, et vestlus muutub aeglaseks ja piinlikuks, eriti tööl, kus järjekord on pikk ja klient ootab. Kolmandaks peavad mõned keelevahetust lihtsalt viisakuseks: kui vestluskaaslane räägib aktsendiga, pakutakse talle keelt, mis on talle ilmselt lihtsam. Harva on põhjus selles, et keegi ei taha eesti keeles rääkida. Sageli ei märka inimene isegi, et ta keelt vahetas: see juhtub automaatselt, nagu ukse avamine teisele.',
        'Täiskasvanud õppija vajab aga just neid lühikesi igapäevaseid vestlusi. Keelt ei õpita ainult tunnis ja õpikust. Kõige rohkem areneb kõne siis, kui tuleb kiiresti reageerida. Näiteks tuleb poes küsida, kas kaup on soodushinnaga, arstile selgitada, kus valutab, või naabriga kokku leppida, millal prügi välja viia. Iga selline vestlus on väike eksam, mille järel inimene tunneb, et ta saab hakkama. Pealegi ei ole tunnis kunagi nii palju üllatusi kui päris elus: õpetaja räägib selgelt ja ootab, müüja ja naaber aga mitte. Kui vestlusi ei tule, jääb keel passiivseks: inimene saab tekstist aru, kuid ei julge rääkida.',
        'Mida siis teha? Minu arvates ei ole lahendus selles, et kedagi süüdistada. Õppija võib viisakalt ja lühidalt öelda, mida ta vajab: „Kas me võiksime rääkida eesti keeles? Ma õpin ja tahaksin harjutada.” Enamik inimesi on sellise palve üle pigem rõõmus. Oluline on toon: palve, mitte etteheide. Lause „Miks te minuga eesti keeles ei räägi?” võib kõlada rünnakuna, kuigi küsija mõtles sama asja.',
        'Ka emakeelsed kõnelejad saavad aidata. Piisab sellest, kui nad räägivad veidi aeglasemalt, kasutavad lihtsamaid sõnu ja ootavad paar sekundit, enne kui appi tõttavad. Mõnes töökohas on kokku lepitud, et koosolekul räägitakse eesti keeles ka siis, kui see võtab rohkem aega. Mõni kolleeg pakub ise, et räägib õppijaga lõunapausil ainult eesti keeles, kuigi muidu suheldakse vene või inglise keeles. Selline kokkulepe näitab, et keelt peetakse ühiseks väärtuseks, mitte ainult eksami nõudeks.',
        'Kokkuvõttes ei sõltu õppija edu ainult tema enda tööst, vaid ka sellest, kas teised annavad talle võimaluse rääkida. Kõige kiiremini areneb aga see, kes julgeb oma vajadusest viisakalt rääkida. Üks hästi sõnastatud palve avab sageli rohkem uksi kui kümme tundi grammatikat.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Mida teeb müüja esimeses lõigus ja miks on see õppijale kaotatud võimalus?', 'vastab inglise või vene keeles; õppija ei saa rääkida|vestlus lõpeb enne, kui algab'],
        ['Nimeta kaks põhjust, miks eestlased autori sõnul keelt vahetavad.', 'on harjunud kohanema; kardavad aeglast või piinlikku vestlust; peavad seda viisakuseks'],
        ['Mida tähendab teksti põhjal, et keel jääb passiivseks?', 'inimene saab tekstist aru, kuid ei julge rääkida'],
        ['Miks nimetab autor igapäevast vestlust väikeseks eksamiks?', 'tuleb kiiresti reageerida ja pärast tunneb inimene, et saab hakkama'],
        ['Kuidas suhtub autor neisse, kes keelt vahetavad? Millest sa seda järeldad?', 'ei süüdista neid; nad tahavad aidata ja harva ei taha nad eesti keeles rääkida'],
        ['Miks võib küsimus „Miks te minuga eesti keeles ei räägi?” kõlada rünnakuna? Mida autor selle asemel soovitab?', 'see on etteheide, mitte palve; soovitab viisakat palvet tingivas kõneviisis'],
        ['Mida tahab autor öelda viimase lausega, et üks palve avab rohkem uksi kui kümme tundi grammatikat?', 'julgus ja viisakas palve annavad rohkem harjutust kui ainult õppimine|tuleb ise rääkimisvõimalust küsida'],
      ]), 'Pärast lugemist tead, miks vestlus katkeb ja kuidas seda viisakalt muuta.'), { task: 'R13', voice: 'opinion' }),
      'Lugemine, 20 minutit koos sõnade ja skeemiga. Enne lugemist küsi pealkirja järgi: mida autor ilmselt arvab? Pärast: õpilane näitab tekstis kaks palvet ja ütleb skeemi järgi nende astme. Küsimused 4–7 on järeldusküsimused (autori hoiak, vihje): nõua põhjendust tekstist („kus seda on näha?”). Arvamuslugu on kohandatud õppetekst (B2 sõnavara ja lauseehitus), mitte faktiallikas.'), [
        '1. lõik: müüja „vastab sulle kohe inglise või vene keeles”; „vestlus lõppes enne, kui see jõudis alata”.',
        '2. lõik: „harjunud … kohanema”, „kardetakse, et vestlus muutub aeglaseks”, „peavad … viisakuseks” — kaks neist.',
        '3. lõik: „inimene saab tekstist aru, kuid ei julge rääkida”.',
        '3. lõik: „Iga selline vestlus on väike eksam, mille järel inimene tunneb, et ta saab hakkama.”',
        'Järeldus 4. lõigust: „ei ole lahendus selles, et kedagi süüdistada”; 2. lõik: „Harva on põhjus selles, et keegi ei taha …”.',
        'Järeldus 4. lõigust: lause on „etteheide”, autor soovitab „palve, mitte etteheide” (Kas me võiksime …?).',
        'Järeldus 6. lõigust: edu sõltub sellest, kas „julgeb oma vajadusest viisakalt rääkida” — palve annab harjutust.',
      ]),
      hide(station(B.text('001_d_hook', 'Sinu keeled', 'Mõtle tänasele päevale. Mis keeles sa ütlesid esimese lause? Mis keeles poes või bussis? Kas keegi vahetas sinuga keelt?'), 1, 15), 'v5: the hook is the cold task 001_d_cold (station 1)'),
      hide(inLesson(teach(tag(purpose(B.speaking('001_d_talk', 'Räägi endast.', 'Vasta igale küsimusele: mis, miks ja üks näide.', [
        'Kus ja kellega sa eesti keelt räägid?',
        'Mis on sinu eesti keele tugevus ja mis nõrkus?',
        'Kas täiskasvanul on keelt raskem õppida? Miks?',
      ], [180, 240], ['Minu arvates…', 'Näiteks…']), 'Pärast vestlust tead, mida sinu kõnes harjutada.'), { task: 'S01', fluency: true }),
      'Üks-ühele: küsi päriselt edasi („Miks?”, „Too näide.”), ära paranda. Lõpus ütle üks tugevus ja üks asi, mida harjutada. Pensionärile või kodusele: „Kus sa eesti keelt kuuled — poes, arsti juures, teles?”')), 'v5: a 3–4 min monologue in class is above the B2 format (1 min after 2 min preparation); replaced by 001_d_cold'),
      hide(why(teach(tag(purpose(B.choice('001_d_sounds', 'Kuula ja vali.', 'Õpetaja ütleb igast reast ühe sõna. Märgi see.', [
        ['Kuula õpetajat: millise sõna ta sellest reast ütles?', 'saada', 'sada', 'saata'],
        ['Kuula õpetajat: millise sõna ta sellest reast ütles?', 'linna', 'lina', 'linnu'],
        ['Kuula õpetajat: millise sõna ta sellest reast ütles?', 'kala', 'kõla', 'küla'],
        ['Kuula õpetajat: millise sõna ta sellest reast ütles?', 'süda', 'sõda', 'seda'],
        ['Kuula õpetajat: millise sõna ta sellest reast ütles?', 'tuli', 'tüli', 'tule'],
      ], 'full', 'g_listen'), 'Üks häälik muudab sõna tähendust; nii kuuled, mida harjutada.'), { task: 'L01' }),
      'Ütle igast reast võtmesõna (saada, linna, kala, süda, tuli) üks kord tavalises tempos. Iga teine sõna erineb võtmesõnast ainult ühe hääliku poolest (pikkus või täishäälik). Siis ütleb õpilane rea kõik sõnad ise; kuula pikkust ja õ / ü vahet.'), OLD_WHY['001_d_sounds']), CUT_DRILL),
      hide(B.topicOpener('001_d_open', 'Moodul 1. Elu rütm: mida näitavad uuringud?', [
        'Kuhu kaob meie aeg? Sellele küsimusele otsib Statistikaamet vastust iga kümne aasta tagant. Viimases ajakasutuse uuringus aastatel 2019–2021 pidasid tuhanded vähemalt kümneaastased inimesed päevikut ja märkisid sinna kõik oma tegevused. Päevikut täitsid eri vanuse, hariduse ja elukorraldusega inimesed. Seejärel arvutati iga tegevuse keskmine aeg kõigi inimeste ja kõigi päevade kohta. Sellepärast on tasulise töö keskmine aeg ainult 3,3 tundi ööpäevas: arvesse lähevad ka lapsed, pensionärid ja töötud ning nädalavahetused ja puhkused.',
        'Kõige suurem muutus on toimunud kodus. Kahekümne aastaga on naiste aeg majapidamisele ja perele vähenenud ligi poolteist tundi päevas, meestel veidi vähem kui pool tundi. Eriti palju aega on vabanenud köögis: naised teevad süüa üle poole tunni vähem kui varem. Pesemine, triikimine ja riiete parandamine võtavad nüüd alla kümne minuti päevas. Statistikaameti analüütiku arvates aitasid sellele kaasa poolvalmistoidud, toidukullerid ja kodutehnika. Ainult ehitamine ja remont on jäänud peamiselt meeste tööks. Tasulist ja tasuta tööd kokku teevad naised ja mehed nüüd peaaegu võrdselt, kuid kodutöödele ja perele kulutavad naised endiselt umbes kolmandiku võrra rohkem aega kui mehed.',
        'Toidu valmistamine võtab vähem aega, söömine aga rohkem: laua taga veedetakse nüüd umbes kümme minutit päevas kauem kui kakskümmend aastat tagasi. Nädalavahetusel istutakse laua taga veidi kauem kui nädala sees. Kõige rahulikumalt söövad vanemaealised, kes kulutavad söömisele keskmiselt poolteist tundi päevas.',
        'Muutunud on ka keeled, mida igapäevaelus kasutatakse. 2021. aasta rahvaloenduse järgi oskab 76 % Eesti elanikest vähemalt üht võõrkeelt ja üle kolmandiku võõrkeeleoskajatest räägib kahte võõrkeelt. Noorte seas on pilt eriti selge: mõnda võõrkeelt valdab neist 90 %. Piirkonniti on vahed suured: Viimsi vallas on võõrkeeleoskajate osa üle kahe korra suurem kui Narvas. Vanemate inimeste seas on rohkem vene ja soome keele oskajaid, noorte seas on need keeled asendunud inglise keelega.',
        'Selles moodulis paned käima oma tee järgmisele tasemele. Näitad, mida juba oskad, võrdled oma kodu andmetega, võtad väitluses seisukoha ja lepid oma õppimise aja kokku. Mooduli lõpus on sul valmis oma õppeplaan ja kontroll B2-eksami vormis.',
      ], 'Statistikaamet, ajakasutuse uuring 2019–2021: „Mehe kodu on maailm, naise maailm on kodu?” (20.12.2022) ja „Andmed paljastavad. Suur ülevaade Eesti inimeste tervislikust ajakasutusest” (17.01.2023); Statistikaamet, „Rahvaloendus. 76% Eesti rahvastikust oskab mõnda võõrkeelt” (16.11.2022).', [
        'Milline arv sind kõige rohkem üllatas ja miks?',
        'Kuidas muutub kodutööde jagamine sinu arvates järgmise kahekümne aasta pärast?',
        'Kuidas jagatakse kodutöid riigis, mida sa hästi tead: kas samamoodi nagu Eestis?',
        'Mitut keelt sa igapäevaelus kasutad ja millal sa keelt vahetad?',
      ]), 'topic opener with exact statistics: replaced by the one input 001_d_text (v5: one input, owner: no exact numbers)'),
      hide(why(tag(purpose(B.table('001_d_read', 'Mida vastab uuring?', 'Vasta igale küsimusele ühe-kahe sõnaga, nagu tekst ütleb.', 'Küsimus, Vastus', [
        'Sõber: „Kas 3,3 tundi on ühe töötaja tööpäev või kõigi inimeste keskmine?” | [keskmine/kõigi keskmine/kõigi inimeste keskmine]',
        'Naaber: „Kas naised teevad kodus nüüd rohkem või vähem tööd kui vanasti?” | [vähem]',
        'Kolleeg: „Kes teeb Eestis kodus remonti, mehed või naised?” | [mehed/peamiselt mehed]',
        'Ema: „Kas laua taga istutakse nüüd kauem või vähem kui varem?” | [kauem]',
        'Sõber: „Kus oskab suurem osa inimesi võõrkeeli, Viimsis või Narvas?” | [Viimsis/Viimsi vallas]',
        'Sinu laps: „Mis keel on noortel vene ja soome keele asemel?” | [inglise keel/inglise/inglise keelt]',
      ], 'g_read'), 'Inimesed sinu ümber küsivad Eesti elu kohta; nüüd vastad faktiga.'), { task: 'R15' }), OLD_WHY['001_d_read']), 'questions of the hidden opener 001_d_open'),
      hide(tag(purpose(B.writing('001_d_think', 'Mõtle kaasa.', 'Kirjuta 2–3 lauset: üks fakt, mis sind üllatas, ja kas sinu elus on samamoodi.', [2, 3], [], 0, 'g_read'), 'Võrdled teksti oma eluga ja jätad fakti meelde.'), { task: 'W02', level: 3 }), CUT_EXTRA),
    ],
    practice: [
      station(teach(B.notice('001_p_notice', 'Märka: viisakas palve ja register.', [
        'Tingiv = tüvi + -ksi- + isikulõpp: ma **sooviksin**, me **võiksime**, te **saaksite** · ta-vorm lühike: see **oleks**, firma **maksaks**',
        'palve → Kas te saaksite …? · Ma sooviksin …',
        'võimalus → Kas **oleks** võimalik kahes osas maksta?',
        'tänu ette → **Oleksin** tänulik, kui te **vastaksite** …',
        'tingimus, pakkumine → Kui tund algab kell 17.30, **jõuaksin** ma hiljem. · **Tuleksin** hea meelega.',
        'register → sõbrale: sa, „Tere!” · asutusele: te, „Lugupeetud …!”, „Lugupidamisega”',
        'Vene keeles „Вы не могли бы …?” → Kas te saaksite …? (mitte „Kas te saate …?”)',
      ], 'full'), 'Kordamine (B1): tingiva kõneviisi tunnus -ksi-. B2 samm: register ja sõnajärg viisakas küsimuses. L1 rida: vene „не могли бы” = eesti tingiv te-vorm. Rõhutatud on vormid, mida õppija kirjutab kirjas keelekoolile. Kastist välja (ütle suuliselt): teksti lause — Kas me võiksime rääkida eesti keeles?; sõnajärg: viisakas küsimus lõpeb tegevusnimega (Kas te saaksite mulle arve saata?); eitus: see ei oleks võimalik; tuleksin hea meelega ka laupäeval.'), 3, 20),
      hide(why(purpose(B.transformation('001_p_polite', 'Ütle viisakamalt.', 'Tee käsust viisakas palve märksõnas antud algusega. Pane tähele: tegevusnimi on küsimuse lõpus.', [
        ['Saada mulle kursuse arve e-postiga.', 'kas te saaksite', 'Kas te saaksite mulle kursuse arve e-postiga saata?|Kas te saaksite mulle e-postiga kursuse arve saata?'],
        ['Helista mulle homme pärast kella viit tagasi.', 'kas te võiksite', 'Kas te võiksite mulle homme pärast kella viit tagasi helistada?'],
        ['Ma tahan õhtukursusele registreeruda.', 'ma sooviksin', 'Ma sooviksin õhtukursusele registreeruda.|Ma sooviksin registreeruda õhtukursusele.'],
        ['Keera öösel muusika vaiksemaks!', 'kas te saaksite', 'Kas te saaksite öösel muusika vaiksemaks keerata?|Kas te saaksite muusika öösel vaiksemaks keerata?'],
        ['Anna mulle perearsti juurde uus aeg.', 'kas ma saaksin', 'Kas ma saaksin perearsti juurde uue aja?|Kas ma saaksin uue aja perearsti juurde?'],
        ['Ma tahan kursuse eest maksta kahes osas.', 'kas oleks võimalik', 'Kas oleks võimalik kursuse eest maksta kahes osas?|Kas oleks võimalik kursuse eest kahes osas maksta?|Kas oleks võimalik maksta kursuse eest kahes osas?'],
        ['Diagnostika on neljapäeval pärast tööd.', 'oleks tore, kui', 'Oleks tore, kui diagnostika oleks neljapäeval pärast tööd.|Oleks tore, kui diagnostika toimuks neljapäeval pärast tööd.'],
        ['Räägi minuga eesti keeles.', 'kas me võiksime', 'Kas me võiksime rääkida eesti keeles?|Kas me võiksime eesti keeles rääkida?'],
      ], 'full', 'g_use'), 'Viisakas palve avab uksi koolis, arsti juures ja naabri juures.'), [
        'te-vorm tingivas kõneviisis: saaksite; saatma läheb lause lõppu: … saata?',
        'võiksite + da-tegevusnimi: helistada; „te” on viisakam kui „sa”.',
        'tahan → sooviksin (tingiv) + da-tegevusnimi: registreeruda.',
        'Käsk → küsimus: Kas te saaksite … keerata?',
        'saama + täissihitis: uue aja (omastav), mitte „uus aeg”.',
        '„Kas oleks võimalik” + da-tegevusnimi: maksta.',
        '„Oleks tore, kui” + tingiv: on → oleks (või toimuks).',
        'me-vorm tingivas kõneviisis: võiksime + rääkida (tekstist: „Kas me võiksime rääkida eesti keeles?”).',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('001_p_letter', 'Kiri keelekoolile: tingiv kõneviis tekstis.', 'Loe kirja ja kirjuta sulgudes olev tegusõna tingivas kõneviisis (sooviksin, saaksite …). Panka ei ole; vaata, kes teeb.', 'B2-kursuse kohta', [
        'Lugupeetud keelekooli administraator!',
        '',
        'Olen B1-tasemel õppija ja [sooviksin] (soovima) jaanuaris alustada B2-kursusega. Kodulehel on kirjas, et kursus toimub teisipäeviti ja neljapäeviti kell 17.30. Kahjuks lõpeb mu tööpäev alles kell 17, nii et ma [jõuaksin] (jõudma) tundi umbes kümme minutit hiljem.',
        '',
        'Seetõttu on mul kaks palvet. Esiteks, kas te [saaksite] (saama) mulle öelda, kas sama kursus on ka hilisemal ajal? Teiseks, kas [oleks] (olema) võimalik maksta kahes osas? Mu tööandja [maksaks] (maksma) pool summat, kui ta saab arve otse firmale.',
        '',
        'Kui see ei ole võimalik, [tuleksin] (tulema) hea meelega ka laupäevasele kursusele. Me [võiksime] (võima) selle üle ka telefonis rääkida; neljapäeval pärast tööd [helistaksin] (helistama) teile ise. [Oleksin] (olema) tänulik, kui te [vastaksite] (vastama) mulle selle nädala jooksul.',
        '',
        'Lugupidamisega',
        'Sinu nimi',
      ]), 'Sama kirja saad kodus kirjutada oma päris keelekoolile.'), [
        'ma-vorm: soovima → sooviksin.',
        'ma-vorm: jõudma → jõuaksin (tingimus: kui tunnid algavad kell 17.30).',
        'te-vorm: saama → saaksite; viisakas küsimus asutusele.',
        '„Kas oleks võimalik …?” — olema → oleks (ta-vorm on lühike).',
        'ta-vorm: maksma → maksaks (tingimus: kui ta saab arve).',
        'ma-vorm: tulema → tuleksin.',
        'me-vorm: võima → võiksime.',
        'ma-vorm: helistama → helistaksin (pakkumine, mitte kindel plaan).',
        'ma-vorm: olema → oleksin; „Oleksin tänulik, kui …” on väga viisakas.',
        'te-vorm kui-lauses: vastama → vastaksite.',
      ]),
      hide(why(purpose(tag(B.table('001_p_register', 'Sõbrale või keelekoolile?', 'Vasakul on sõnum sõbrale. Paremas veerus on sama mõte kirjas keelekoolile. Kirjuta lünka puuduv sõna.', 'Sõbrale, Keelekoolile', [
        'Hei! Kirjutan seoses kursusega. | [Lugupeetud] administraator! Kirjutan seoses B2-kursusega.',
        'Tahan kursusele tulla. | [Sooviksin] registreeruda jaanuaris algavale kursusele.',
        'Saada mulle info! | Kas te [saaksite] mulle kursuse info saata?',
        'Kas sa tead, palju see maksab? | Kas te [oskaksite/võiksite] öelda, kui palju kursus maksab?',
        'Ma ei saa teisipäeval tulla. | Kahjuks ei ole mul teisipäeviti [võimalik] tulla.',
        'Kas saab kahes osas maksta? | Kas [oleks] võimalik maksta kahes osas?',
        'Vasta kiiresti! | Oleksin [tänulik], kui vastaksite selle nädala jooksul.',
        'Tšau! | [Lugupidamisega/Parimate soovidega]',
      ], 'g_notice'), { task: 'W12' }), 'Tead, millal sobib „sa” ja millal „te”, ja kirjutad asutusele õiges toonis.'), [
        'Ametlik pöördumine: Lugupeetud …!',
        'tahan → sooviksin (tingiv, viisakam).',
        'Käsk → viisakas küsimus te-vormis: Kas te saaksite …?',
        '„Kas te oskaksite / võiksite öelda …?” on viisakas küsimus.',
        '„ei saa” → „ei ole võimalik” (ametlikum).',
        '„Kas saab …?” → „Kas oleks võimalik …?”',
        '„Vasta kiiresti!” → „Oleksin tänulik, kui vastaksite …”.',
        'Ametlik lõpetus: Lugupidamisega (või Parimate soovidega).',
      ]), CUT_V6_REGISTER),
      voiceCorner('001_p_voice', 'kas-küsimuse intonatsioon.', 'Kuula õpetajat ja loe iga palve järele. Kas-küsimuses langeb hääl lõpus.', [
        'Kas me võiksime rääkida eesti keeles?',
        'Kas te saaksite mulle kursuse info saata?',
        'Kas oleks võimalik kahes osas maksta?',
        'Oleksin tänulik, kui vastaksite selle nädala jooksul.',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — intonatsioon. Eesti kas-küsimuses langeb hääl lõpus nagu jutustavas lauses; vene keeles tõuseb hääl küsimuses rõhulisel sõnal ja eesti kõrvale võib selline palve kõlada nõudlikult. Loe iga rida ette, õppija loeb järele (varjutamine), siis loeb ta rea üksi ja sina ütled, kas hääl langes. Sama intonatsioon aitab jaamas 4 kõnes ja tunni mustandis loetud palvetes.'),
      purpose(draft('001_p_draft', 'kiri keelekoolile', 'Kirjuta kirja algus, vähemalt 8 lauset: kes oled, mida soovid ja üks viisakas palve tingivas kõneviisis.', 'Grammatika (tingiv kõneviis ja sõnajärg palves)', ['sooviksin', 'kas te saaksite', 'kas oleks võimalik', 'oleksin tänulik']), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('001_t_plan', 'Kõne ja kirja plaan (3 minutit).', 'Kirjuta märksõnad: tahad jaanuarist B2-kursusele, päeval oled tööl, maksta saaksid kahes osas. Edukriteeriumid: 1) ütled kohe, miks helistad; 2) palud tingivas kõneviisis; 3) lõpus kordad kokkulepet.', ['Miks ma helistan / kirjutan:', 'Minu kaks palvet (tingiv kõneviis):', 'Mida ma kindlasti küsin:', 'Kokkulepe lõpus:'], 1), 'Plaan aitab sul kõnes ja kirjas oma eesmärgini jõuda.'), 4, 25, { final: 'plan' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('001_t_more', 'Kõne keelekooli (8–10 minutit).', 'Helista administraatorile ja registreeru B2-kursusele. Ütle kohe, miks helistad; lõpus korda kokkulepet. Õpetaja on administraator.',
        'Olukord: kirja asemel helistad keelekooli.\nSinu eesmärk: saada koht B2-kursusel ja sobiv diagnostika aeg.\nPiirang: päeval oled tööl või kodus ametis; raha maksad kahes osas.\nAbikaart: Helistan, sest … · Kas te saaksite …? · Kas oleks võimalik …?\nLisaväljakutse: lõpus korda kokkulepet ühe kui-lausega (Kui …, siis …).',
        'Administraatori kaart on õpetajal: vabad ajad ja üks probleem.',
        [], []), 'Telefonis ei näe sa teise nägu: viisakus on ainult sinu sõnades.'), 'phone',
      ['Helistan, sest …', 'Kas te saaksite …?', 'Kas oleks võimalik …?'],
      'Lõpus korda kokkulepet ühe kui-lausega (Kui …, siis …).', { task: 'S04', fluency: true }),
      'Kõne keelekooli (v6 §2 d, phone). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja on administraator. Varjatud info: neljapäeva kella viie aeg on täis, vaba on teisipäeval kell 17.30; kahes osas maksmine on lubatud ainult siis, kui esimene osa tuleb enne kursuse algust. Takistused ükshaaval: 1) „Neljapäev on kahjuks täis.”; 2) „Kahes osas saab maksta ainult ühel tingimusel …” — ütle tingimus alles siis, kui õpilane küsib. Õnnestunud, kui õpilane kasutab vähemalt kolme viisakat vormi, küsib tingimuse üle ja kordab lõpus kokkulepet (aeg ja makse). Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'plan' }),
      exitTalk('001_t_say', 'Ütle 30 sekundiga administraatorile, mida sa soovid, ja esita üks palve tingivas kõneviisis.', ['Mida sa soovid?', 'Mis on sinu palve?', 'Mis aeg sulle sobib?'], 'Kas õppija ütleb soovi kohe ja palub te-vormis tingivas kõneviisis (Kas te saaksite …? Ma sooviksin …)?', 'S02', false),
      keepPlace(purpose(selfCheck('001_t_self', ['Ütlesin kohe, miks ma helistan või kirjutan.', 'Palusin tingivas kõneviisis: saaksite, sooviksin, oleks võimalik.', 'Valisin adressaadi järgi „sa” või „te” ning sobiva alguse ja lõpu.'], 'Tee algab', 'Ma oskan viisakalt paluda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.letter('001_t_mail', 'Kodus: kiri päris keelekoolile (umbes 140 sõna).', `Vali päris kursus: https://www.integratsioon.ee või https://www.keeleklikk.ee. Lõpeta tunni mustand: 140–160 sõna, kaks palvet, üks küsimus. ${HOME_REC} ${HARJUTA}`, 'Lugupeetud …!', 'Lugupidamisega\n(sinu nimi)', [140, 160]), 'Päris kool vastab sinu kirjale: nii algab sinu B2-tee.'), 8)), { task: 'W13', main: true, harno: 'W1' }),
      writingRubric('001_t_rubric', 'Hindamisjuhend: kiri keelekoolile (12 punkti).', 'Piiripealne näidis (7/12 ≈ 58 %, veel mitte 60 %): „Tere! Ma tahan tulla teie kursusele. Ma olen B1. Ma töötan päeval, seetõttu ma saan tulla ainult õhtul. Kas te saaks saata mulle info? Ja kas on võimalik maksta kaks korda? Ma ootan vastust. Aitäh. Tšau, Olga.” Hinnang: ülesanne 2 (palved on olemas, küsimus puudub, lõpp on liiga mitteametlik), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 2 (lihtne, „tahan” ja „tšau” ei sobi asutusele), grammatika 1 („te saaks” → saaksite, „seetõttu ma saan” → seetõttu saan ma, „saata mulle info” → mulle info saata). Kui õppija parandab kolm vormi ja lõpu, saab ta 9/12 (75 %).'),
      hide(why(station(tag(purpose(B.listening('001_p_call', 'Keelekooli infotelefon.', 'Kuula kaks korda ja kirjuta lünka sõna või number.', [
        'Tere! Olete helistanud keelekooli Sõna infotelefonile. Kõik administraatorid on praegu hõivatud, seepärast kuulake palun meie uusimat infot.',
        'Uued B2-kursused algavad jaanuari teisel nädalal. Enne kursust teeb iga õppija lähtediagnostika.',
        'Diagnostika toimub teisipäeviti ja neljapäeviti kell kümme hommikul. Neile, kes töötavad päeval, on neljapäeval lisaaeg kell viis õhtul.',
        'Diagnostika kestab umbes kaks ja pool tundi. Kirjalik osa tehakse arvutis, suulises osas räägite õpetajaga oma tööst ja plaanidest.',
        'Tulemuse ja oskuste kaardi saadame teile järgmisel päeval e-postiga.',
        'Palun võtke kaasa isikut tõendav dokument ja oma B1-tunnistus, kui see teil on.',
        'Diagnostika maksab nelikümmend eurot. Kui kursuse eest maksab tööandja, saadame arve otse firmale.',
        'Kursusele saab registreeruda meie kodulehel. Kui soovite rääkida administraatoriga, jääge liinile või helistage uuesti pärast kella kahte.',
        'Aitäh ja kohtumiseni keelekoolis!',
      ], [
        'Uued B2-kursused algavad jaanuari [teisel] nädalal.',
        'Tavaliselt toimub diagnostika teisipäeviti ja neljapäeviti kell [kümme|10].',
        'Päeval töötavatele inimestele on lisaaeg neljapäeval kell [viis|5] õhtul.',
        'Diagnostika kestab umbes [kaks ja pool tundi|2,5 tundi].',
        'Tulemuse ja oskuste kaardi saadab kool [järgmisel päeval].',
        'Kaasa tuleb võtta isikut tõendav dokument ja [B1-tunnistus].',
        'Kui kursuse eest maksab tööandja, saadetakse arve [firmale|otse firmale].',
      ]), 'Märkmed lähevad sinu kalendrisse: aeg, hind ja mida kaasa võtta.'), { task: 'L10' }), 4, 15, { final: 'plan' }), OLD_WHY['001_p_call']), CUT_INPUT),
      hide(why(tag(exitCheck(purpose(B.gaps('001_t_exit', 'Kontrolli end: kolm palvet.', 'Kirjuta sulgudes olev sõna viisakas vormis.', [
        '[Kas te saaksite] mulle diagnostika aja ka e-postiga saata? (kas te saate)',
        'Ma [sooviksin] registreeruda jaanuaris algavale B2-kursusele. (soovin)',
        'Kas [oleks] võimalik tulla diagnostikale neljapäeval pärast tööd? (on)',
      ], '', 'full', 'g_use'), 'Kolm lauset näitavad, kas viisakas palve on käes.')), {}), OLD_WHY['001_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('001_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: kus sa eesti keelt kasutad ja milleks sul B2 vaja on.', [
        'Kus ja kellega sa eesti keelt räägid?',
        'Milleks sul B2-taset vaja on?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('001_t_homework', ['1. Kiri keelekoolile, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-002': {
    title: 'Kes teeb kodus mida?',
    phases: grammar('Keel: sidesõnad nõuandes — kuna, kuigi, seetõttu, samas, nii et, enne kui; tegusõna koht pärast sidesõna'),
    format: 'facts',
    topic: 'home',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest kodutööde jagamisest, räägin sõbrannale, mida nõustaja soovitas, ja kirjutan umbes 140-sõnalise vastuse, kus seon mõtted sidesõnadega.',
    teacherPage: {
      goal: 'Исправленная версия, радио о домашних делах, союзы, долготы, черновик и посредничество: передать подруге советы консультанта; дома ответ.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); радио — один раз и утверждения 1–6; станция 3 — правило и текст с пропусками, черновик 3 предложения; посредничество без скрытой информации.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в письме в школу (001), и одной строкой говорит, что изменил. Затем вопрос: «Väide: kodutööd tuleb jagada täpselt pooleks» — согласен ли он и почему (одна фраза).',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (001) и одна фраза к утверждению',
        '5–25: станция 2 — 10 слов (2 мин), схема-круг договорённости (2 мин), радиобеседа дважды (8 мин), 12 утверждений «õige / vale» и исправление неверных (8 мин)',
        '25–48: станция 3 — союзы из радио (3 мин), ответ-совет с 9 пропусками без банка (5 мин), уголок произношения: välted (5 мин), черновик ответа подруге (10 мин, обратная связь — связность)',
        '48–70: станция 4 — посредничество: подруга (вы) не слышала передачу; ученик пересказывает советы консультанта и выбирает два для её семьи, отвечает на скрытый вопрос (8–10 мин)',
        '70–75: выход: 30 секунд — один совет с причиной; самооценка; домашнее задание: закончить ответ подруге (140–160 слов), запись 1 мин, Harjuta → moodul 1',
        'Kui aega jääb (75–90): мини-дебаты «Tabel külmkapil: aitab või tekitab tüli?» — вы берёте противоположную сторону',
      ],
      sources: 'Радиобеседа и подруга — учебные тексты KeeleSepp, вымышленные люди; цифр нет, есть общий вывод исследований времени («женщины всё ещё делают больше, разрыв меньше, чем 20 лет назад»).',
      groups: 'Исправленная версия — каждый сам. Радио — каждый сам, проверка в паре. Посредничество: один пересказывает, другой — «подруга» с вашей карточкой задаёт скрытый вопрос; потом смена. В 1:1 подруга — вы.',
      errors: [
        '«Kuna mees jõuab varem, ta teeb süüa» → «…, teeb ta süüa» (после придаточного глагол сразу).',
        '«Kuigi supp ei ole hea, aga ta kiidab» → без «aga» («хотя… но» не сочетаются).',
        '«Seetõttu ma ei jõua» → «Seetõttu ei jõua ma» (глагол на втором месте).',
        '«Sa pead tegema!» в совете звучит как приказ → «Sa võiksid …», «Ma soovitaksin …», «Kui ma oleksin sinu asemel, …».',
      ],
      notes: [
        'Формат — анализ фактов: радиобеседа с общим выводом исследований, без точных чисел. Если ученик живёт один: «Kuidas jagati kodutöid sinu lapsepõlve kodus?» или соседи по квартире.',
        'Обратная связь, 2–3 цели: порядок слов после союза; разные союзы; ясный совет без приказа; точная передача того, что сказал консультант (не своё мнение вместо его). Не перебивайте; потом — одна сильная сторона и одна поправка.',
      ],
    },
    discover: [
      station(half(purpose(revision('002_d_revise', 'b1b2-001', 'Õpetaja märkis sinu kirjas keelekoolile kolm lauset. Kirjuta need õigesti ja lisa rida: mis muutus?'), 'Sinu kiri keelekoolile saab paremaks ja sa näed oma vigu.')), 1, 5),
      station(half(tag(B.vocab('002_d_vocab', 'Tunni sõnad.', ['kodutööd — домашние дела', 'jagama — делить', 'nähtamatu töö — невидимая работа', 'koormus — нагрузка', 'vastutama — отвечать (за что-то)', 'meelde tuletama — напоминать', 'piisavalt hea — достаточно хорошо', 'süüdistus — обвинение', 'usaldama — доверять', 'kokku leppima — договориться']), { topic: ['kodutööd', 'nähtamatu töö'] })), 2, 20),
      purpose(B.diagram('002_d_scheme', 'cycle', { title: 'Skeem: kodutööde kokkulepe on ring.', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, millist sammu nõustaja kõige rohkem rõhutab.', center: 'Meie kodu, meie töö', nodes: 'Märka ka nähtamatut tööd\nJaga terveid ülesandeid\nLeppige kokku, mis on piisavalt hea\nVaadake kord kuus koos üle' }, 'full', 'g_read'), 'Skeem näitab, kuidas kodutööde kokkulepe ei jää paberile.'),
      why(teach(tag(withSource(purpose(B.examListen('002_d_radio', 'Kuulamine: kes teeb kodus mida?', 'Raadiosaade „Kodu ja pere”: perenõustaja räägib kodutööde jagamisest. Loe väited enne läbi, kuula kaks korda ja märgi: õige või vale.', 'truefalse', [
        'Piret: Tere õhtust, siin „Kodu ja pere”. Täna räägime teemal, mis tekitab peaaegu igas kodus aeg-ajalt tüli: kes teeb kodus mida. Stuudios on perenõustaja Toomas Raud. Toomas, kas kodutöid jagatakse Eestis tänapäeval võrdselt?',
        'Toomas: Päris võrdselt mitte. Uuringud näitavad, et naised teevad kodus endiselt rohkem tööd, kuigi vahe on palju väiksem kui kakskümmend aastat tagasi. Mehed teevad nüüd sagedamini süüa ja käivad poes. Samas on üks töö, mida peaaegu keegi ei märka.',
        'Piret: Milline töö?',
        'Toomas: Mina nimetan seda nähtamatuks tööks. See on kõik, mida tuleb meeles pidada ja planeerida: millal on lapse arstiaeg, mis külmkapist puudu on, kellele tuleb sünnipäevaks kingitus osta. Seda tööd ei näe keegi, kuid see väsitab. Kui üks pereliige kannab kogu seda koormat, tunneb ta end üksi, isegi kui teine aitab nõusid pesta.',
        'Piret: Sõna „aitab” kõlab teie suust nagu probleem.',
        'Toomas: Just nii. Kui mees ütleb, et ta aitab naisel koristada, tähendab see, et koristamine on ikkagi naise töö. Parem oleks öelda: meie kodu, meie töö. See võib tunduda väike vahe, kuid see muudab vastutust.',
        'Piret: Paljud pered teevad külmkapi ukse peale tabeli. Kas see aitab?',
        'Toomas: Tabel aitab siis, kui see on koos tehtud ja kui seda aeg-ajalt muudetakse. Kui üks pereliige kirjutab tabeli üksi ja riputab seinale, tundub see teistele käsuna. Minu kogemuse järgi on kõige parem jagada terveid ülesandeid, mitte tükke. Näiteks vastutab üks kogu pesu eest, alates pesumasina täitmisest kuni riiete kappi panemiseni. Siis ei pea keegi teisele meelde tuletama.',
        'Piret: Aga kui teine teeb tööd halvemini? Kuulajad kirjutavad, et mees küll koristab, aga mitte nii, nagu naine tahaks.',
        'Toomas: Siis tuleb kokku leppida, mis on piisavalt hea. Kui iga töö järel tuleb kriitika, kaob teisel varsti tahtmine. Kas vannituba peab särama või piisab sellest, et see on puhas? Selle üle tasub rääkida enne, mitte pärast.',
        'Piret: Ja lapsed? Mis vanuses peaks laps kodus kaasa aitama?',
        'Toomas: Mida varem, seda parem. Kolmeaastane saab mänguasjad kokku korjata, kooliealine katab laua ja viib prügi välja. Teismeline võib kord nädalas terve õhtusöögi valmistada. Laps, kes teeb kodus midagi päriselt, tunneb, et teda usaldatakse.',
        'Piret: Mida soovitate perele, kus kodutööde pärast juba tülitsetakse?',
        'Toomas: Leppige kord kuus kokku lühike pereõhtu, umbes pool tundi, kus vaatate üle, mis töötab ja mis mitte. Rääkige rahulikult ja ilma süüdistusteta. Ja ärge unustage nähtamatut tööd: kirjutage ka see paberile. Sageli selgub, et pool tööst oli seni lihtsalt nähtamatu.',
        'Piret: Aitäh, Toomas! Järgmises saates räägime sellest, kuidas pere raha planeerida.',
      ], [
        ['Nõustaja sõnul jagatakse kodutöid Eestis nüüd täpselt pooleks.', false],
        ['Mehed teevad nüüd sagedamini süüa ja käivad poes kui varem.', true],
        ['Nähtamatu töö on kõik, mida tuleb meeles pidada ja planeerida.', true],
        ['Nõustaja arvates ei väsita nähtamatu töö, sest seda ei näe keegi.', false],
        ['Lause „Ma aitan sind koristada” näitab, et koristamine jääb ikkagi teise inimese tööks.', true],
        ['Kodutööde tabel aitab alati, ka siis, kui üks pereliige kirjutab selle üksi.', false],
        ['Nõustaja soovitab jagada terveid ülesandeid, mitte tükke.', true],
        ['Kui teine teeb tööd teisiti, tuleks teda iga kord kohe kritiseerida.', false],
        ['Selle üle, mis on piisavalt hea, tasub rääkida enne, mitte pärast.', true],
        ['Kolmeaastane laps võib nõustaja sõnul valmistada terve õhtusöögi.', false],
        ['Laps, kes teeb kodus midagi päriselt, tunneb, et teda usaldatakse.', true],
        ['Tülitsevale perele soovitab nõustaja iga päev pikka pereõhtut.', false],
      ], 'g_read'), 'Kuuled, kuidas pered tööd jagavad, ja saad ideid nõuandeks sõbrale.'), 'KeeleSepp õppetekst (raadiosaade; inimesed on välja mõeldud).'), { voice: 'interview', task: 'L02', harno: 'L2' }),
      'Kuulamine, 20 minutit koos sõnade ja skeemiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane väited ja joonib alla võtmesõnad; pärast parandab ta iga vale väite õigeks lauseks. Pärast: õpilane näitab skeemil, millist sammu Toomas kõige rohkem rõhutas (nähtamatu töö), ja ütleb, millise nõuande ta annaks oma sõbrale. Saade on õppetekst, inimesed on välja mõeldud.'), [
        'Vale: „Päris võrdselt mitte. … naised teevad kodus endiselt rohkem tööd.”',
        'Õige: „Mehed teevad nüüd sagedamini süüa ja käivad poes.”',
        'Õige: „See on kõik, mida tuleb meeles pidada ja planeerida.”',
        'Vale: „Seda tööd ei näe keegi, kuid see väsitab.”',
        'Õige: „… tähendab see, et koristamine on ikkagi naise töö.”',
        'Vale: „Kui üks pereliige kirjutab tabeli üksi …, tundub see teistele käsuna.”',
        'Õige: „kõige parem on jagada terveid ülesandeid, mitte tükke”.',
        'Vale: „Kui iga töö järel tuleb kriitika, kaob teisel varsti tahtmine.”',
        'Õige: „Selle üle tasub rääkida enne, mitte pärast.”',
        'Vale: kolmeaastane korjab mänguasjad kokku; õhtusöögi teeb teismeline.',
        'Õige: „Laps, kes teeb kodus midagi päriselt, tunneb, et teda usaldatakse.”',
        'Vale: „Leppige kord kuus kokku lühike pereõhtu, umbes pool tundi.”',
      ]),
      hide(station(inLesson(teach(tag(purpose(B.speaking('002_d_talk', 'Väide: kodutööd tuleb jagada täpselt pooleks.', 'Kas oled väitega nõus? Ütle kohe oma seisukoht ja üks põhjus, siis räägi umbes minut oma kodust.', [
        'Kas kodutööd peaksid olema jagatud täpselt pooleks? Miks?',
        'Kes teeb teie kodus süüa, koristab ja käib poes?',
      ], [60, 90]), 'Sinu enda kodu on vastuse kõige parem näide.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise lühidalt oma kodust. Ära paranda; lõpus ütle üks sidesõna, mida õpilane juba kasutas. Kui õpilane elab üksi: „Kuidas oli sinu lapsepõlve kodus?”')), 1, 5), CUT_V6_HOOK),
      hide(why(station(teach(purpose(B.table('002_d_game', 'Arva ära!', 'Paku arv, siis ütleb õpetaja tõe. Lähem pakkumine saab punkti.', 'Küsimus, Minu pakkumine, Õpetaja pakkumine', [
        'Mitu minutit päevas teevad Eesti naised süüa? | |',
        'Mitu minutit kulub naistel pesule ja triikimisele? | |',
        'Kui palju rohkem aega kulutavad naised kodutöödele kui mehed? | |',
        'Kas laua taga istutakse nüüd kauem või vähem kui 20 aastat tagasi? | |',
        'Kui palju kauem magatakse pühapäeval kui tööpäeval? | |',
      ]), 'Mäng näitab, kas sinu kodu on Eesti keskmisest erinev.'),
      'Õpetaja kaart (ütle alles pärast mõlemat pakkumist): 1) 57 minutit, kakskümmend aastat tagasi 95; 2) 7 minutit, varem 32; 3) umbes kolmandiku võrra rohkem; 4) kauem, umbes kümme minutit päevas; 5) umbes tund ja kümme minutit. Allikas: Statistikaamet, ajakasutuse uuring 2019–2021 („Mehe kodu on maailm, naise maailm on kodu?”, 20.12.2022; „Andmed paljastavad …”, 17.01.2023). Pärast iga vastust küsi: „Kas sinu kodus on teisiti?”'), 1, 10), OLD_WHY['002_d_game']), CUT_TIP),
      hide(why(station(tag(purpose(B.examListen('002_d_poll', 'Raadio küsis: kes teie peres süüa teeb?', 'Kuula kaks korda: õige või vale?', 'truefalse', [
        'Reporter: Tere! Täna küsime Tartu turul: kes teie peres süüa teeb ja kes koristab?',
        'Ema: Meil on kaks last ja mõlemad töötame. Kuna mees jõuab koju varem, teeb tema õhtusöögi. Mina pesen nõud ja aitan lastel koolitöid teha.',
        'Vanaisa: Meie ajal tegi naine kõik. Nüüd, kui olen pensionil, õppisin ise süüa tegema. Kuigi minu supp ei tule veel nii hea kui naisel, kiidab ta mind.',
        'Üliõpilane: Elan ühiselamus kolme sõbraga. Meil on seinal tabel: igaüks koristab köögi kord nädalas. Seetõttu ei ole meil enam tülisid.',
        'Reporter: Kas see tabel päriselt töötab?',
        'Üliõpilane: Alguses mitte. Nüüd vaatame seda igal esmaspäeval ja kes oma korra vahele jätab, ostab kõigile kooki.',
        'Noor isa: Mina olen praegu vanemapuhkusel. Hommikul viin poja lasteaeda, pärast seda teen süüa ja pesen pesu. Samas ei jõua ma kunagi triikida.',
        'Noor isa: Minu naine töötab praegu kauem, seetõttu teen mina kodus rohkem. Varem oli just vastupidi.',
        'Reporter: Ja kes teie peres poes käib?',
        'Ema: Seda teeme koos laupäeval. Enne kui poodi läheme, kirjutame nimekirja telefoni.',
        'Reporter: Aitäh kõigile!',
      ], [
        ['Ema peres teeb õhtusöögi tavaliselt mees, sest tema jõuab töölt koju varem.', true],
        ['Vanaisa ütleb, et tema supp on juba sama hea kui tema naise oma.', false],
        ['Üliõpilase ühiselamus koristab iga elanik ühist kööki kord nädalas.', true],
        ['Vanemapuhkusel olev isa jõuab peale söögitegemise ja pesu ka triikida.', false],
        ['Ema pere käib poes iga päev pärast tööd ja lasteaeda.', false],
        ['Enne poodi minekut kirjutab ema pere ostunimekirja telefoni.', true],
      ], 'g_listen'), 'Kuuled, kuidas teised pered tööd jagavad, ja saad ideid oma kodu jaoks.'), { voice: 'interview', task: 'L05' }), 2, 12), OLD_WHY['002_d_poll']), 'a 1-min radio poll with 5 voices: replaced by the 3.5-min radio talk 002_d_radio (v5 G4: B2 listening 3–4 min, 2 voices)'),
    ],
    practice: [
      station(teach(B.notice('002_p_notice', 'Märka: kuidas mõtteid siduda?', [
        'Sidesõna lause alguses → tegusõna kohe järele.',
        'põhjus → **kuna** (alguses), **sest** (keskel): **Kuna** tabel on koos tehtud, **ei tundu** see käsuna.',
        'vastand → **kuigi** (ilma „aga”-ta) · **samas** · **teisest küljest**: **Samas on** üks töö, mida keegi ei märka.',
        'tagajärg → **seetõttu** · **nii et** · **mistõttu**: **Seetõttu ei pea** keegi meelde tuletama.',
        'aeg → **enne kui** · **pärast seda kui**: Rääkige sellest **enne, kui** tüli tekib.',
        'nõuanne ilma käsuta → sa võiksid … · ma soovitaksin … · tasuks proovida …',
        'Vene keeles „Хотя …, но …” → **Kuigi** vahe on väiksem, **teevad** naised endiselt rohkem. (ilma „aga”-ta)',
      ], 'full'), 'Kastist välja (ütle suuliselt): raadio lause — Kuigi vahe on väiksem, teevad naised endiselt rohkem (kuigi-lause järel tegusõna kohe); tagajärje sõnade järel tegusõna teisel kohal; nõuanne: kui ma oleksin sinu asemel, … (vt Abikaart jaamas 4).'), 3, 23),
      hide(why(purpose(B.transformation('002_p_join', 'Kaks lauset, üks sidesõna.', 'Ühenda kaks lauset märksõnas antud sidesõnaga. Pärast sidesõna või kõrvallauset tuleb tegusõna kohe.', [
        ['Mees jõuab koju varem. Tema teeb õhtusöögi.', 'kuna', 'Kuna mees jõuab koju varem, teeb tema õhtusöögi.|Kuna mees jõuab koju varem, teeb ta õhtusöögi.'],
        ['Supp ei tule veel nii hea. Naine kiidab teda.', 'kuigi', 'Kuigi supp ei tule veel nii hea, kiidab naine teda.'],
        ['Tabel on seinal. Meil ei ole enam tülisid.', 'seetõttu', 'Tabel on seinal, seetõttu ei ole meil enam tülisid.|Tabel on seinal. Seetõttu ei ole meil enam tülisid.'],
        ['Mees aitaks küll. Ta ei tea, millest alustada.', 'samas', 'Mees aitaks küll, samas ei tea ta, millest alustada.|Mees aitaks küll. Samas ei tea ta, millest alustada.'],
        ['Üks vastutab kogu pesu eest. Keegi ei pea teisele meelde tuletama.', 'nii et', 'Üks vastutab kogu pesu eest, nii et keegi ei pea teisele meelde tuletama.|Üks vastutab kogu pesu eest, nii et kellelgi ei ole vaja teisele meelde tuletada.'],
        ['Külalised tulevad. Me koristame korteri ära.', 'enne kui', 'Enne kui külalised tulevad, koristame me korteri ära.|Enne kui külalised tulevad, koristame korteri ära.'],
        ['Lapsed jäävad magama. Mul on lõpuks oma aeg.', 'pärast seda kui', 'Pärast seda kui lapsed magama jäävad, on mul lõpuks oma aeg.|Pärast seda, kui lapsed magama jäävad, on mul lõpuks oma aeg.'],
        ['Kriitika tuleb iga töö järel. Teisel kaob tahtmine.', 'kui', 'Kui kriitika tuleb iga töö järel, kaob teisel tahtmine.'],
      ], 'full', 'g_notice'), 'Sidesõnad teevad sinu nõuandest ühe loogilise mõttekäigu.'), [
        'Põhjus lause alguses → kuna; kõrvallause järel tegusõna kohe: teeb.',
        'Vastand → kuigi, ilma „aga”-ta; siis tegusõna: kiidab.',
        'Tagajärg → seetõttu; tegusõna teisel kohal: ei ole meil.',
        'samas + tegusõna teisel kohal: ei tea ta.',
        'nii et ühendab tagajärje; sõnajärg jääb tavaliseks.',
        'Aeg: enne kui-lause ees, siis tegusõna: koristame.',
        'pärast seda kui-lause ees, siis tegusõna: on mul.',
        'Tingimus: kui-lause ees, siis tegusõna: kaob.',
      ]), CUT_V6_FORM),
      why(tag(purpose(B.formtext('002_p_bridges', 'Nõuanne sõbrale: sidesõnad tekstis.', 'Loe sõbra vastust ja kirjuta igasse lünka sobiv sidesõna. Sulgudes on sidesõna ülesanne, panka ei ole.', 'Kuidas meil kodutööd käivad', [
        'Tere! Sain su kirja kätte. [Kuna|Et] (põhjus) sa lähed jaanuaris tööle tagasi, peaksite kõigepealt koos läbi rääkima, kes mida teeb. Meil oli alguses samamoodi: mina tegin kõike, [kuigi|ehkki] (vastand) mees oli kodus sama palju kui mina.',
        '',
        '[Seetõttu|Seepärast|Sellepärast] (tagajärg) tegime ühel õhtul nimekirja kõigest, mida kodus tuleb teha. Selgus, et pool tööst oli nähtamatu. [Samas|Teisest küljest] (vastand) ei tahtnud me tabelit, mis ripub seinal nagu käsk.',
        '',
        'Nüüd vastutab mees hommikute eest: ta paneb lapsed riidesse ja viib nad lasteaeda, [nii et|mistõttu] (tagajärg) mina jõuan rahulikult tööle. [Enne kui|Kui] (aeg) ma õhtul koju jõuan, on ta juba poes käinud. Mina teen õhtusöögi, [samal ajal kui|kuni] (kaks tegevust korraga) tema vaatab üle laste koolitööd.',
        '',
        '[Kui] (tingimus) sa tahad kaks korda nädalas trenni minna, lepi need õhtud kohe kokku. [Muidu|Vastasel juhul] (tagajärg ilma kokkuleppeta) jääb trenn alati viimaseks. Ma soovitaksin ka kord kuus pool tundi koos üle vaadata, mis töötab, [sest|kuna] (põhjus) plaan muutub koos lastega.',
      ]), 'Sama teksti mudel aitab sul kodus oma vastuse kirjutada.'), { task: 'W09' }), [
        'Põhjus lause alguses → kuna (või et); siis tegusõna: peaksite.',
        'Vastand kõrvallausega → kuigi / ehkki, ilma „aga”-ta.',
        'Tagajärg lause alguses → seetõttu; tegusõna teisel kohal: tegime.',
        'Vastand uue lause alguses → samas / teisest küljest; tegusõna teisel kohal: ei tahtnud.',
        'Tagajärg lause keskel → nii et / mistõttu.',
        'Aeg: enne kui (üks tegevus enne teist); siis tegusõna: on.',
        'Kaks tegevust korraga → samal ajal kui (või kuni).',
        'Tingimus → kui; pärast kui-lauset tegusõna: lepi.',
        'Tagajärg, kui kokkulepet ei ole → muidu; siis tegusõna: jääb.',
        'Põhjus lause keskel → sest (või kuna).',
      ]),
      hide(why(purpose(tag(B.table('002_p_register', 'Käsust nõuandeks.', 'Vasakul on järsk käsk. Paremas veerus on sama mõte sõbralikus nõuandes. Kirjuta lünka puuduv sõna.', 'Järsk käsk, Sõbralik nõuanne', [
        'Tee tabel! | Te [võiksite] koos ühe tabeli teha.',
        'Ära tee kõike ise! | Ma [soovitaksin] sul mitte kõike ise teha.',
        'Mees peab hommikuti lapsed lasteaeda viima. | Võib-olla [võiks/saaks] mees hommikuti lapsed lasteaeda viia?',
        'Lõpeta virisemine! | Ma saan aru, et sul on [raske].',
        'Mine trenni! | [Kui] ma oleksin sinu asemel, läheksin kaks korda nädalas trenni.',
        'Räägi mehega! | [Tasuks/Tasub] mehega rahulikult läbi rääkida.',
        'Ära karju lastega! | Proovi lastega [rahulikult] rääkida.',
        'Sa teed valesti. | Mul on üks [mõte/idee/ettepanek]: …',
      ], 'g_notice'), { task: 'W12' }), 'Nõuanne mõjub paremini, kui see ei kõla käsuna.'), [
        'Käsk → tingiv „te võiksite” (pakkumine, mitte käsk).',
        'Ma soovitaksin + sul + da-tegevusnimi.',
        'Küsimus tingivas kõneviisis: võiks / saaks … viia?',
        'Mõistmine enne nõuannet: Ma saan aru, et sul on raske.',
        '„Kui ma oleksin sinu asemel, …” + tingiv: läheksin.',
        '„Tasuks / tasub + da-tegevusnimi” on pehme nõuanne.',
        'Käsu asemel „proovi” + viisi määrsõna: rahulikult.',
        'Kriitika asemel ettepanek: Mul on üks mõte / idee.',
      ]), CUT_V6_REGISTER),
      voiceCorner('002_p_voice', 'välted.', 'Kuula õpetajat ja korda. Kolmandat väldet hoia kauem. Viimase lause ütle koos raadioga.', [
        'linna (II: linna maja) — linna (III: lähen linna)',
        'saada (II: tahan aru saada) — saada (III: saada mulle sõnum!)',
        'jagada — jagame — jaga terveid ülesandeid',
        'Leppige kord kuus kokku lühike pereõhtu.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — välted. Ütle paar aeglaselt, siis tavalises tempos: II välde on lühem, III välde pikem ja tugevam (linna — „lähen linna”, saada — „saada mulle sõnum!”). Vene keeles pikkus tähendust ei muuda, seepärast kuuleb õppija vahet alguses halvasti. Viimane rida: mängi saatest Toomase viimane nõuanne ja õppija ütleb selle koos salvestusega (varjutamine).'),
      purpose(draft('002_p_draft', 'vastus sõbrannale', 'Kirjuta vastuse algus, vähemalt 8 lauset: kuidas teie kodus tööd jagatakse ja üks nõuanne põhjusega. Kasuta kolme eri sidesõna.', 'Ülesehitus ja sidusus (eri sidesõnad, tegusõna koht)', ['kuna', 'kuigi', 'seetõttu', 'samas', 'nii et']), 'Vastuse algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('002_t_plan', 'Sinu nõu sõbrannale: plaan (4 minutit).', 'Loe sõbranna sõnumit rollikaardilt ja kirjuta märksõnad. Edukriteeriumid: 1) alguses näitad, et said murest aru; 2) kaks nõuannet põhjusega; 3) vähemalt kolm eri sidesõna.', ['Mida ma tema murest mõistan:', 'Nõuanne 1 ja põhjus:', 'Nõuanne 2 ja põhjus:', 'Üks näide minu kodust:'], 1), 'Plaan aitab sul anda nõu, mis sobib just sinu sõbrale.'), 4, 25, { final: 'advise' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('002_t_advice', 'Sõbranna ei kuulnud saadet: anna nõu edasi (8–10 minutit).', 'Sõbranna (õpetaja) ei kuulnud raadiosaadet. Räägi talle 1–2 minutit, mida nõustaja soovitas, ja vali kaks nõuannet just tema perele.',
        'Sõbranna mure: „Lähen jaanuaris pärast vanemapuhkust tööle tagasi. Meil on kaks last, kolme- ja seitsmeaastane. Praegu teen kodus peaaegu kõik. Mees aitaks küll, aga ta ei tea, millest alustada. Kõige raskemad on hommikud. Tahaksin ka teisipäeviti ja neljapäeviti trenni minna.”\nSinu eesmärk: anna edasi, mida nõustaja raadios ütles (nähtamatu töö, terved ülesanded, mis on piisavalt hea, pereõhtu kord kuus), ja vali kaks nõuannet, mis sobivad just tema perele.\nAbikaart: Nõustaja ütles, et … · Kuna teil …, võiksite … · Ma soovitaksin …, sest …\nLisaväljakutse: lisa üks nõuanne, mida raadios ei olnud, ja ütle, miks see just neile sobib.',
        'Sõbranna kaart on õpetajal: üks küsimus, mida sinu plaanis ei ole.',
        [], []), 'Sõbranna saab kaks nõuannet, mida proovida, ja teab, mida asjatundja soovitas.'), 'mediation',
      ['Nõustaja ütles, et …', 'Kuna teil …, võiksite …', 'Ma soovitaksin …, sest …'],
      'Lisa üks nõuanne, mida raadios ei olnud, ja ütle, miks see just neile sobib.', { task: 'S13', fluency: true }),
      'Vahendus (v6 §2 d, mediation): õppija annab edasi, mida ta raadiost kuulis, ja kohandab selle sõbranna perele. Õpetaja on sõbranna. Varjatud info: mees töötab õhtuti vahetustega, nii et õhtuti on ta kodus ainult kaks korda nädalas. Ütle see alles pärast esimest nõuannet küsimusena: „Aga kui mees töötab õhtuti vahetustega?” Õppija vastab ilma ettevalmistuseta. Õnnestunud, kui: alguses mõistmine, nõustaja kaks mõtet õigesti edasi antud, kaks nõuannet põhjusega, vähemalt kolm eri sidesõna ja tegusõna õigel kohal, vastus küsimusele. Abikaarti võib kasutada; märgi, kas õppija vajas seda. Seejärel üks tugevus ja üks parandus.'), 4, 22, { final: 'advise' }),
      exitTalk('002_t_say', 'Ütle 30 sekundiga sõbrannale üks nõuanne ja selle põhjus. Kasuta sidesõna kuna, kuigi või seetõttu.', ['Mis on sinu nõuanne?', 'Miks see aitab?', 'Mis võib segada?'], 'Kas õppija annab nõu ilma käsuta (võiksid, soovitaksin) ja paneb tegusõna pärast sidesõna õigesse kohta (Kuna …, võiksite …; Seetõttu tasuks …)?'),
      keepPlace(purpose(selfCheck('002_t_self', ['Andsin edasi, mida nõustaja raadios soovitas.', 'Sidusin mõtted eri sidesõnadega ja panin tegusõna õigesse kohta.', 'Andsin nõu ilma käsuta: võiksid, soovitaksin, tasuks.'], 'Nõu antud', 'Ma oskan nõu edasi anda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('002_t_guide', 'Kodus: vastus sõbrannale (umbes 140 sõna).', `Lõpeta tunni mustand: vastus sõbrannale, 140–160 sõna. Pöördumise ja lõpu vali ise. ${HOME_REC} ${HARJUTA}`, 'kiri', {
        situation: 'Vastus sõbrannale, kes läheb pärast vanemapuhkust tööle tagasi: kuidas teie kodus tööd jagatakse ja mida sa talle soovitad.',
        points: ['kuidas teie kodus tööd jagatakse', 'mis aitab kiirel hommikul', 'kuidas mehega kokku leppida', 'kaks nõuannet koos põhjusega'],
        words: [140, 160],
      }), 'Sõbranna proovib sinu nõuandeid järgmisel nädalal oma peres.'), 5)), { main: true, task: 'W05', harno: 'W1' }),
      writingRubric('002_t_rubric', 'Hindamisjuhend: vastus sõbrannale (12 punkti).', 'Piiripealne näidis (7/12 ≈ 58 %, veel mitte 60 %): „Tere! Kuidas läheb? Meil kodus mina teen süüa ja mees koristab. Hommikul on kiire ja lapsed ei taha minna. Sa pead rääkima mehega. Mees peab hommikul lapsed viima. Ja sa pead minema trenni, see on tähtis. Kuigi see on raske, aga sa saad hakkama. Kirjuta mulle! Kallistan.” Hinnang: ülesanne 2 (punktid on olemas, kuid nõuandeid ei põhjendata), ülesehitus 2 (lõike ei ole, sidendeid on vähe), sõnavara 2 („pead” kolm korda kõlab käsuna, mitte nõuandena), grammatika 1 („Meil kodus mina teen” → Meie kodus teen mina; „Kuigi …, aga” → ilma „aga”-ta). Kui õppija muudab käsud nõuanneteks (sa võiksid, ma soovitaksin) ja parandab sõnajärje, saab ta 9/12 (75 %).', true),
      hide(B.chart('002_p_chart', 'Naiste ajakulu kodutöödele (minutit päevas)', { kind: 'bar', unit: 'min', series: ['1999–2000', '2019–2021'], rows: ['Söögitegemine | 95 | 57', 'Pesu ja triikimine | 32 | 7'], source: 'Statistikaamet, „Mehe kodu on maailm, naise maailm on kodu?” (20.12.2022)' }), CUT_TIP),
      hide(why(purpose(B.gaps('002_p_link', 'Kodu ja numbrid.', 'Vali igasse lünka sidesõna. Üks jääb üle.', [
        '[Kuna] poodides on palju valmistoitu, teevad pered kodus vähem süüa.',
        'Paljud tunnevad, et aega ei ole, [kuigi] vaba aega on kahekümne aastaga juurde tulnud.',
        'Pesumasinad on varasemast paremad, [seetõttu] kulub pesule vaid mõni minut päevas.',
        '[Enne kui] külalised tulevad, koristame kogu perega korteri ära.',
        '[Pärast seda kui] lapsed magama jäävad, on mul lõpuks oma aeg.',
        'Meie peres teeb isa süüa, [sest|kuna] tema töö lõpeb kõige varem.',
        'Toiduvalmistamine võtab vähem aega, [samas] laua taga istutakse kauem.',
        'Mina pesen nõud ja mees viib prügi välja, [nii et] keegi ei pea kõike üksi tegema.',
      ], ['sest', 'kuna', 'kuigi', 'seetõttu', 'samas', 'enne kui', 'pärast seda kui', 'nii et', 'samal ajal kui'], 'full', 'g_notice'), 'Sidesõnad teevad faktidest ja oma kogemusest ühe loogilise loo.'), OLD_WHY['002_p_link']), 'single-sentence gaps with a bank = B1 format (HARNO_LEVEL_REQUIREMENTS); replaced by 002_p_bridges (gaps in a coherent text, no bank) and 002_p_join'),
      hide(why(station(tag(purpose(B.listening('002_t_voice', 'Sõbranna häälsõnum.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Tere, siin Kristiina! Mul on sinult üks nõu vaja.',
        'Ma lähen jaanuaris tagasi tööle ja meil on kaks last, kolme- ja seitsmeaastane.',
        'Praegu teen mina kodus peaaegu kõik: süüa, pesu, koristamise ja poes käimise.',
        'Mees aitaks küll, aga ta ütleb, et ei tea, millest alustada.',
        'Kõige rohkem kardan hommikuid, sest siis peab lapsed riidesse panema ja lasteaeda viima.',
        'Õhtuti tahaksin vähemalt kaks korda nädalas trenni minna.',
        'Sa oled ju oma peres tööd kuidagi ära jaganud. Kirjuta mulle, kuidas teil see käib ja mida sa soovitaksid!',
      ], [
        'Pärast vanemapuhkust läheb Kristiina tagasi tööle [jaanuaris].',
        'Kristiina peres on kolme- ja seitsmeaastane laps, kokku [kaks last|2 last].',
        'Praegu teeb kodus peaaegu kõik tööd [Kristiina|ta ise|tema ise].',
        'Mees aitaks küll, aga ta ei tea, millest [alustada].',
        'Kõige rohkem kardab Kristiina kiireid [hommikuid].',
        'Õhtuti tahaks ta vähemalt [kaks korda|2 korda] nädalas trenni minna.',
      ], 'g_listen'), 'Sõbranna palub nõu; märkmed näitavad, millele vastata.'), { task: 'L03' }), 4, 15, { final: 'advise' }), OLD_WHY['002_t_voice']), CUT_INPUT),
      hide(extension(teach(tag(purpose(B.speaking('002_t_more', 'Mini-väitlus: kodutööde tabel külmkapil', 'Vali pool: tabel aitab või tabel tekitab tüli. Too kaks põhjust ja üks näide.', [
        'Miks tabel aitab või ei aita?',
        'Mis juhtub, kui keegi oma korra vahele jätab?',
        'Mida teeksid sina oma kodus teisiti?',
      ], [120, 180], ['Kuna …, siis …', 'Kuigi …', 'Seetõttu …']), 'Mini-väitlus näitab, kas oskad oma seisukohta sidesõnadega põhjendada.'), { task: 'S11', fluency: true }),
      'Kui aega jääb (10 min). Õpetaja võtab vastupidise poole ja ütleb ühe vastuargumendi („Tabel on nagu kontoris, kodu ei ole firma!”). Lõpus ütleb kumbki, mis teise argumendis oli kõige tugevam.'), 10), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('002_t_exit', 'Kontrolli end: kolm sidesõna.', 'Vali igasse lünka sidesõna. Üks jääb üle.', [
        '[Kuna] meil on kaks väikest last, on meie hommikud alati kiired.',
        'Mees teeb õhtul kogu perele süüa, [seetõttu] on mul aega trenniks.',
        'Ma pesen pärast õhtusööki nõud ära, [kuigi] see mulle üldse ei meeldi.',
      ], ['kuna', 'seetõttu', 'kuigi', 'enne kui'], 'full', 'g_notice'), 'Kolm lauset näitavad, kas sidesõnad on käes.')), {}), OLD_WHY['002_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('002_t_home', 'Kodus: räägi Kristiinale 1 minut.', 'Salvesta 1 minut: üks nõu sinu enda kodust.', [
        'Mis teie kodus hästi töötab?',
        'Kas kodutööd peaksid peres jagunema võrdselt? Miks?',
      ], [60, 120]), 'Sõbranna kuuleb su häält ja õpetaja annab ühe nõu.')), { task: 'S15', fluency: true }), CUT_HOME),
      hide(homework('002_t_homework', ['1. Vastus Kristiinale, 110–140 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-003': {
    title: 'Neli päeva tööd — kas see sobiks Eestile?',
    phases: grammar('Keel: aeg, sagedus ja kestus — ajaväljendi järel tegusõna teisel kohal (Reedeti on kontor kinni …)'),
    format: 'debate',
    topic: 'work',
    canDo: 'Ma loen arvamusartiklit neljapäevasest töönädalast, järeldan autori seisukoha, arutlen väitlusel märksõnakaardi abil oma poole eest ja kirjutan umbes 180-sõnalise arvamusteksti; ajaväljendi järel panen tegusõna teisele kohale.',
    teacherPage: {
      goal: 'Исправленная версия, статья о 4-дневной неделе, время и порядок слов, õ/ä/ö/ü, черновик и дебаты; дома текст-мнение, однокурсник отвечает.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); чтение — абзацы 2, 3, 5 и вопросы 2, 4, 6; станция 3 — правило и блог с пропусками, черновик 3 предложения; дебаты 3 минуты.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в ответе подруге (002). Затем голосование: «С января ты работаешь четыре дня в неделю, зарплата та же. За, против или не знаешь? Одна причина!»',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (002) и голосование одной фразой',
        '5–25: станция 2 — 10 слов + 3 на повтор (kohanema, vastutama, usaldama; 2 мин), схема «за / против» (2 мин), статья ≈ 530 слов (9 мин), 7 вопросов, из них 4 на вывод (7 мин)',
        '25–47: станция 3 — время и частота: правило (3 мин), блог «Kolm kuud ilma reedeta» с 9 пропусками (5 мин), уголок произношения: õ, ä, ö, ü (5 мин), черновик текста-мнения (10 мин, обратная связь — порядок слов)',
        '47–70: станция 4 — дебаты по карточкам ≤ 4 мин (абикарта — слабому, Lisaväljakutse — сильному), голосование, обратная связь',
        '70–75: выход: 30 секунд — позиция и аргумент с примером; самооценка; домашнее задание: текст-мнение 170–190 слов в рассылку фирмы, однокурсник отвечает (две звезды, пожелание, контраргумент), запись 1 мин, Harjuta → moodul 1',
        'Kui aega jääb (75–90): игра «Mis muutuks?» — вы называете профессию, ученик за 30 секунд говорит, как работала бы четырёхдневная неделя',
      ],
      sources: 'Статья — учебный текст KeeleSepp (адаптирован, без точных чисел): в Европе проводились опыты с сокращённой неделей, в т. ч. в Исландии (сократили часы) и в Великобритании (часть фирм продолжила). Подробности — для учителя, ученику не нужны.',
      groups: 'Голосование — все сразу. Дебаты: две стороны, каждый выбирает сам; вы ведёте время. В 1:1 вы берёте сторону, которую ученик не выбрал.',
      errors: [
        '«Reedeti ma töötan kodus» → «Reedeti töötan ma kodus» (после выражения времени глагол на втором месте).',
        '«kaheksa tunnid» → «kaheksa tundi» (после числа — партитив ед. ч.).',
        '«kaks korda nädalal» → «kaks korda nädalas».',
        '«Minu arvates neli päeva on parem» → «Minu arvates on neli päeva parem» (после вводной фразы глагол тоже второй).',
      ],
      notes: [
        'Формат — дебаты с голосованием. Карточки дают 2–3 ключевых слова; аргумент и пример ученик строит сам. Не работающему ученику (пенсионер, мама в отпуске): «Mida see muudaks sinu pere või sõprade nädalas?»',
        'Обратная связь: глагол на втором месте; партитив после числа; аргумент + пример + ответ на контраргумент. В дебатах не перебивайте, не больше трёх замечаний в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('003_d_revise', 'b1b2-002', 'Õpetaja märkis sinu vastuses sõbrannale kolm lauset. Kirjuta need õigesti ja lisa rida: mis muutus?'), 'Sinu vastus sõbrannale saab paremaks ja sa näed oma vigu.')), 1, 5),
      station(half(withReview(tag(B.vocab('003_d_vocab', 'Tunni sõnad.', ['tööaeg — рабочее время', 'katse — эксперимент', 'keskenduma — сосредоточиться', 'vahetus — смена', 'asendamatu — незаменимый', 'pingeline — напряжённый', 'valves olema — дежурить', 'kehtestama — вводить (правило)', 'harjumus — привычка', 'tingimus — условие']), { topic: ['tööaeg', 'katse'] }), ['kohanema', 'vastutama', 'usaldama'])), 2, 20),
      purpose(B.diagram('003_d_scheme', 'compare', { title: 'Skeem: poolt ja vastu.', instruction: 'Vaata skeemi. Lugedes leia iga märksõna kohta tekstist üks lause ja ütle, kumba poolde autor lõpuks kaldub.', left: 'Poolt', right: 'Vastu', leftItems: 'tervis: kolm päeva puhkust\nkeskendumine: lühemad koosolekud\npere, trenn, õppimine', rightItems: 'haigla, pood, buss: keegi peab tööl olema\nväike firma: asendajat ei ole\nneli pikka päeva: väsimus kolib' }, 'full', 'g_read'), 'Skeem aitab sul tekstis argumendid ja vastuargumendid üles leida.'),
      why(teach(tag(purpose(B.reading('003_d_read', 'Loe arvamusartiklit.', 'Loe artiklit (umbes 9 minutit) ja vasta. Küsimustele 4–7 järelda ja näita lauset, millele vastus toetub.', 'Neli päeva tööd: unistus või uus kord?', [
        'Kujuta ette, et sinu töönädal lõpeb neljapäeva õhtul ja palk jääb samaks. Mõne aasta eest tundus see unistusena, kuid nüüd proovivad seda mitmes Euroopa riigis nii väikesed firmad kui ka suured asutused. Katsetes ei vähendata tavaliselt palka, vaid tööaega: kaheksa tunni asemel töötatakse kas neli pikemat päeva või viis lühemat. Idee ei ole uus: juba sada aastat tagasi arvati, et masinad teevad inimeste tööpäeva lühemaks. Ka Eestis on mõned ettevõtted proovinud reedeti kontori kinni panna. Kas see sobiks ka meile?',
        'Pooldajate peamine argument on tervis. Kes puhkab kolm päeva järjest, tuleb esmaspäeviti tööle värskemana ja jääb harvemini haigeks. Katsetes osalenud töötajad ütlevad sageli, et nad magavad paremini ja neil on rohkem aega lastele, trennile ja õppimisele. Teine argument on keskendumine. Kui aega on vähem, lõpetatakse pikad koosolekud ja tühi jutt. Üks projektijuht rääkis, et tema meeskond lubas koosolekuks kõige rohkem pool tundi ja hommikuti kaks tundi järjest vaikset tööd, kui keegi ei sega. Töö tulemus jäi samaks, kuid inimesed olid vähem väsinud. Mõnes firmas märgati ka, et töötajad ei vahetanud enam nii sageli töökohta, sest nad ei tahtnud paindlikust korrast loobuda. Kui juht oma meeskonda usaldab, ei pea ta kontrollima, kes mitu tundi arvuti taga istub.',
        'Kriitikud vastavad, et kontoritöö ei ole kogu majandus. Haiglas, poes ja ühistranspordis peab keegi tööl olema ka viiendal päeval. Kui töötajaid juurde ei võeta, peavad teised tegema pikemaid vahetusi või töötama nädalavahetusel. Väikeses firmas, kus iga inimene on asendamatu, ei leidu reedeks kedagi, kes kliendile vastaks. Ka klient ei pruugi rõõmustada, kui tema küsimusele vastatakse alles esmaspäeval. Pealegi võib neli pikka päeva muutuda nii pingeliseks, et väsimus ei vähene, vaid lihtsalt kolib teise kohta.',
        'Need, kes on katse läbi teinud, rõhutavad tingimusi. Kõigepealt tuleb kokku leppida, mida tähendab tulemus, sest muidu hakatakse lihtsalt kiiremini tegema sama tööd. Teiseks peavad reeglitest kinni pidama ka juhid: kui ülemus saadab reedel kirju, tunnevad teised, et nad peavad vastama. Kolmandaks on vaja valvesüsteemi, et klient ei jääks hätta: iga töötaja peab teadma, mille eest ta vastutab ka siis, kui kolleeg on vabal päeval. Mõnes firmas valivad töötajad vaba päeva ise, nii et kontor on avatud kõigil viiel päeval. Mõni firma loobus katsest juba paari kuu pärast, teised jätkasid ja ütlevad nüüd, et tagasi viiepäevasele nädalale nad ei läheks.',
        'Huvitav on ka see, kuidas inimesed vaba päeva kasutasid. Paljud arvasid, et pikk nädalavahetus tähendab lihtsalt rohkem aega diivanil. Tegelikult tegid inimesed reedeti asju, mis muidu jäid tegemata: nad käisid arsti juures, tegid kodus remonti, õppisid uut keelt või viisid oma vanemaid poodi. Mõni lapsevanem ütles, et jõudis esimest korda aastate jooksul lapse kooli lahtiste uste päevale. Seega ei ole vaba päev ainult puhkus, vaid ka aeg, mis teeb ülejäänud nädala rahulikumaks. Uue rütmiga kohanemine võtab siiski mitu nädalat, sest vanad harjumused on tugevad.',
        'Minu arvates tuleks küsida teisiti: mitte seda, kas neljapäevane nädal on hea või halb, vaid seda, millisele tööle see sobib. Programmeerijale või raamatupidajale võib see olla suur võit, bussijuhile või õele aga mitte, kui tööandja ei leia lisatöötajaid. Seetõttu ei peaks seda kehtestama kõigile korraga seadusega. Parem on lubada firmadel katsetada ja tulemusi ausalt võrrelda. Kui töö saab tehtud ja inimesed on tervemad, ei ole põhjust kinni hoida harjumusest, mis pärineb ajast, kui tehastes töötati kuus päeva nädalas.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Mida vähendatakse katsetes tavaliselt: palka või tööaega?', 'tööaega'],
        ['Milliseid kahte argumenti toovad pooldajad?', 'tervis (puhkus, harvem haige) ja keskendumine (lühemad koosolekud)'],
        ['Miks ei leidu väikeses firmas reedeks asendajat?', 'iga inimene on asendamatu|töötajaid on vähe'],
        ['Mida tähendab lause, et väsimus „kolib teise kohta”?', 'neli pikka päeva väsitavad sama palju, ainult teistmoodi|väsimus ei kao'],
        ['Miks peavad autori sõnul reeglitest kinni pidama ka juhid?', 'kui ülemus saadab reedel kirju, tunnevad teised, et peavad vastama'],
        ['Kuidas suhtub autor seadusesse, mis kehtestaks neljapäevase nädala kõigile? Millest sa seda järeldad?', 'on vastu; parem lubada firmadel katsetada ja tulemusi võrrelda'],
        ['Miks mainib autor viimases lauses tehaseid ja kuuepäevast nädalat? Mida ta sellega kaudselt ütleb?', 'töönädal on varem muutunud; ka viiepäevane nädal on ainult harjumus'],
      ]), 'Artikkel annab väitluseks argumendid, vastuargumendid ja näited.'), { task: 'R09', voice: 'opinion' }),
      'Lugemine, 20 minutit koos sõnade ja skeemiga. Enne lugemist: pealkirja järgi pakub õpilane, kas autor on poolt või vastu. Pärast: õpilane leiab skeemi iga märksõna kohta lause ja näitab autori seisukoha viimases lõigus. Küsimused 4–7 on järeldusküsimused: nõua tõestust tekstist. Kordamise sõnad (kohanema, vastutama, usaldama tundidest 001–002) on tekstis: palu õppijal need üles leida. Artikkel (umbes 530 sõna) on kohandatud õppetekst ilma täpsete arvudeta; Islandi ja Suurbritannia katsete üksikasjad on õpetaja lehel.'), [
        '1. lõik: „Katsetes ei vähendata tavaliselt palka, vaid tööaega.”',
        '2. lõik: „Pooldajate peamine argument on tervis.” · „Teine argument on keskendumine.”',
        '3. lõik: „Väikeses firmas, kus iga inimene on asendamatu, ei leidu reedeks kedagi …”',
        'Järeldus 3. lõigust: „neli pikka päeva võib muutuda nii pingeliseks, et väsimus ei vähene”.',
        '4. lõik: „kui ülemus saadab reedel kirju, tunnevad teised, et nad peavad vastama”.',
        'Järeldus 5. lõigust: „ei peaks seda kehtestama kõigile korraga seadusega. Parem on lubada firmadel katsetada”.',
        'Järeldus 5. lõigust: kuuepäevane nädal tehastes näitab, et töönädal on varem muutunud — ka praegune kord on „harjumus”.',
      ]),
      hide(station(inLesson(teach(tag(purpose(B.speaking('003_d_talk', 'Hääleta kohe: neli päeva tööd sama palgaga?', 'Kujuta ette: alates jaanuarist töötad neli päeva nädalas ja palk jääb samaks. Kas oled poolt, vastu või ei tea? Ütle üks põhjus ja räägi siis umbes minut oma nädalast. Alusta vastuseid ajaväljendiga.', [
        'Kas oled poolt või vastu? Miks?',
        'Mida sa teed iga päev ja mida harva? Mitu päeva nädalas sa töötad, õpid või oled kodus ametis?',
      ], [60, 90]), 'Sinu nädal annab väitluseks esimese näite.'), { task: 'S02', fluency: true }),
      'Üks-ühele: hääletage mõlemad korraga, sina ütle ka lühike põhjus. Ära paranda; lõpus ütle, mitu vastust algas ajaväljendiga ja kas tegusõna oli teisel kohal.')), 1, 5), CUT_V6_HOOK),
      hide(station(B.text('003_d_hook', 'Hääleta kohe!', 'Kujuta ette: alates jaanuarist töötad neli päeva nädalas ja palk jääb samaks. Kas oled poolt, vastu või ei tea? Ütle üks põhjus.'), 1, 10), 'v5: the hook is the vote in 003_d_talk (station 1)'),
      hide(why(station(tag(purpose(B.listening('003_d_radio', 'Raadio: kolm kuud ilma reedeta.', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Saatejuht: Tere! Kas neli tööpäeva nädalas sama palga eest on unistus või tulevik? Stuudios on projektijuht Merit Laan, kelle firma proovis seda sügisel kolm kuud.',
        'Merit: Tere! Meil oli kontor reedeti kinni, aga palk jäi samaks. Alguses kartsin, et ma ei jõua nelja päevaga kõike teha.',
        'Saatejuht: Ja kas jõudsite?',
        'Merit: Esimesel nädalal ei jõudnud. Töötasin neljapäeval hilja õhtuni. Siis leppisime kokku, et koosolek kestab kõige rohkem pool tundi.',
        'Saatejuht: Mis muutus teisel kuul?',
        'Merit: Hommikuti tegin kaks tundi järjest ainult ühte asja ja keegi ei seganud. Esmaspäeviti tulin tööle puhanuna, sest pikk nädalavahetus andis aega perele ja trennile.',
        'Saatejuht: Kas kõik oli ideaalne?',
        'Merit: Ei olnud. Ühel reedel helistas klient, kes vajas kiiresti abi. Aitasin teda, aga sain aru, et ka vabal päeval peab keegi valves olema.',
        'Saatejuht: Kas soovitate seda teistele?',
        'Merit: Jah, aga ühe tingimusega: kõik peavad uutest reeglitest kinni pidama, ka juhid. Ja haiglas või poes see nii lihtsalt ei käi.',
        'Saatejuht: Aitäh, Merit!',
      ], [
        'Meriti firma proovis neljapäevast töönädalat [kolm kuud|3 kuud].',
        'Katse ajal oli firma kontor nädala viimasel päeval, [reedeti|reedel], kinni.',
        'Esimesel nädalal töötas Merit neljapäeval hilja [õhtuni].',
        'Pärast kokkulepet kestab koosolek kõige rohkem [pool tundi].',
        'Pärast pikka nädalavahetust tuli Merit esmaspäeviti tööle [puhanuna].',
        'Meriti tingimus: uutest reeglitest peavad kinni pidama ka [juhid].',
      ]), 'Ühe töötaja päris kogemus annab väitluseks näite ja fakti.'), { voice: 'interview', task: 'L04' }), 2, 15), OLD_WHY['003_d_radio']), 'a 1-min radio clip as the main input: replaced by the reading 003_d_read (v5 G4: B2 input)'),
    ],
    practice: [
      station(teach(B.notice('003_p_notice', 'Märka: kui tihti, millal, kui kaua?', [
        'Tekstist: Esmaspäeviti tuleb puhanud inimene tööle värskemana. · Hommikuti oli kaks tundi vaikset tööd.',
        'Kui tihti? iga päev, kaks korda nädalas, **kord kuus**, aeg-ajalt, harva, **mitte kunagi** (ei … kunagi)',
        'Millal? iga neljapäev → **neljapäeviti**, iga hommik → **hommikuti** (-ti) · nädalavahetusel · neljapäeva õhtul',
        'Kui kaua? arv + osastav ainsus: **kolm kuud**, **pool tundi**, **kolmkümmend kaks tundi**',
        'Sõnajärg: ajaväljend või „minu arvates” lause alguses → tegusõna teisel kohal: Reedeti **oli** kontor kinni. · Nädalavahetusel **jõudsin** ma trenni.',
        'Vene keeles „По пятницам я работаю дома” — eesti keeles tuleb pärast ajaväljendit kohe tegusõna: Reedeti töötan ma kodus.',
      ], 'full'), 'Kordamine (B1): tegusõna teisel kohal. B2 samm: sagedus (-ti, kord kuus), kestus (arv + osastav) ja sõnajärg pärast ajaväljendit. L1 rida: vene keeles sõnajärg on vaba. Rõhutatud on vormid, mida õppija blogis toodab.'), 3, 23),
      hide(why(teach(purpose(B.errorfix('003_p_fix', 'Paranda väitleja märkmed.', 'Igas lauses on üks viga: sõnajärg või vorm. Kirjuta lause õigesti.', [
        ['Kolmapäeviti ma töötan kodus, sest kontoris on liiga lärmakas.', 'Kolmapäeviti töötan ma kodus, sest kontoris on liiga lärmakas.|Kolmapäeviti töötan kodus, sest kontoris on liiga lärmakas.'],
        ['Kord nädalas meie meeskond peab pika koosoleku kogu nädala plaanidest.', 'Kord nädalas peab meie meeskond pika koosoleku kogu nädala plaanidest.'],
        ['Reedeti meie kontor lõpetab juba kell kolm pärastlõunal.', 'Reedeti lõpetab meie kontor juba kell kolm pärastlõunal.'],
        ['Ma töötan laos kaheksa tunnid päevas ja vahel kauem.', 'Ma töötan laos kaheksa tundi päevas ja vahel kauem.'],
        ['Minu õde teeb haiglas öövahetust kaks korda nädalal.', 'Minu õde teeb haiglas öövahetust kaks korda nädalas.'],
        ['Nädalavahetusel ma ei loe kunagi oma töökirju.', 'Nädalavahetusel ei loe ma kunagi oma töökirju.|Nädalavahetusel ei loe ma oma töökirju kunagi.'],
        ['Katse ajal palk ei muutunud ja töö jäi samaks.', 'Katse ajal ei muutunud palk ja töö jäi samaks.'],
        ['Minu arvates neli pikka päeva on liiga pingelised.', 'Minu arvates on neli pikka päeva liiga pingelised.'],
      ], 'full', 'g_notice'), 'Väitluses kõlad kindlamalt, kui tegusõna on õiges kohas.'),
      'Hääldus, 3 minutit: loe üks parandatud lause ise ette, siis loeb õpilane kõik. Kuula rõhku esimesel silbil (KOLmapäeviti, NÄdalavahetusel). Paranda vihjega („Kus on tegusõna?”).'), [
        'Ajaväljend kolmapäeviti on esimene, siis tegusõna töötan, siis ma.',
        'Kord nädalas + tegusõna peab + alus meie meeskond.',
        'Reedeti + tegusõna lõpetab + alus kontor.',
        'Arv + osastav ainsus: kaheksa tundi.',
        'Mitu korda ajaühikus: nädalas (seesütlev), mitte „nädalal”.',
        'Nädalavahetusel + ei loe + ma: eitus ja tegusõna on koos teisel kohal.',
        'Katse ajal (ajaväljend lause alguses) + ei muutunud + palk.',
        '„Minu arvates” lause alguses → tegusõna teisel kohal: on neli pikka päeva.',
      ]), CUT_V6_FORM),
      why(tag(purpose(B.formtext('003_p_week', 'Minu töönädal: aeg ja sõnajärg tekstis.', 'Loe blogi ja kirjuta lünka sulgudes olev sõna õiges vormis. Kui lünk on lause alguses, tuleb järgmisena tegusõna.', 'Kolm kuud ilma reedeta', [
        'Meie firma proovis neljapäevast nädalat [kolm kuud] (kolm kuu). Esimesel nädalal ei jõudnud ma kõike teha ja töötasin [neljapäeviti] (neljapäev, iga nädal) hilja õhtuni.',
        '',
        'Siis leppisime kokku, et koosolek kestab kõige rohkem [pool tundi] (pool tund). [Hommikuti] (hommik, iga päev) tegin kaks tundi järjest ainult ühte asja ja keegi ei seganud.',
        '',
        'Reedeti [oli] (olema, minevik) kontor kinni, kuid üks inimene pidi alati valves olema. Mina olin valves [kord kuus] (üks kord, kuu), tavaliselt siis, kui kolleegid olid puhkusel. Nädalavahetusel [jõudsin] (jõudma, minevik) lõpuks ka trenni ja lastega metsa. Esmaspäeviti [tulin] (tulema, minevik) tööle puhanuna, sest pikk nädalavahetus andis aega perele ja trennile.',
        '',
        'Kokku töötasin nädalas [kolmkümmend kaks tundi] (32 tund, sõnadega). Kas ma tahaksin tagasi viiepäevasele nädalale, kus reede õhtul on kõik väsinud? Sinna ei läheks ma tagasi [mitte kunagi] (eitus, aeg: null korda).',
      ]), 'Ajaväljendid teevad sinu väitluse näite täpseks ja selgeks.'), { task: 'G07' }), [
        'Kestus: arv + osastav ainsus: kolm kuud.',
        'Iga neljapäev → neljapäeviti (-ti); lause keskel väike täht.',
        'Kestus: pool + osastav: pool tundi.',
        'Iga hommik → hommikuti; järgmisena tegusõna: tegin.',
        'Reedeti + tegusõna teisel kohal, minevik: oli.',
        'Sagedus: kord + kuus (seesütlev): kord kuus.',
        'Nädalavahetusel + tegusõna teisel kohal, minevik: jõudsin.',
        'Esmaspäeviti + tegusõna teisel kohal, minevik: tulin.',
        'Arv + osastav ainsus: kolmkümmend kaks tundi.',
        'Eitus ja aeg (null korda): mitte kunagi; tegusõna ees on juba eitus „ei läheks”.',
      ]),
      hide(why(purpose(tag(B.table('003_p_register', 'Vaidlusest koosoleku sõnavõtuks.', 'Vasakul on kõnekeelne lause sõprade vaidlusest. Paremas veerus on sama mõte töökoha koosolekul. Kirjuta lünka puuduv sõna.', 'Vaidlus sõpradega, Sõnavõtt koosolekul', [
        'See on täiesti jama! | Ma ei ole selle ideega päris [nõus].',
        'Ma arvan, et see on super. | Minu [arvates] oleks see meie meeskonnale kasulik.',
        'Aga mis siis haiglas saab? | Samas tuleb [arvestada], et haiglas peab keegi ka reedel tööl olema.',
        'Kõik on ju nii väsinud! | Paljud töötajad on [väsinud] ja vajavad rohkem puhkust.',
        'Ülemus ei luba nagunii. | Ma [kahtlen], kas juhtkond selle heaks kiidab.',
        'Proovime ja vaatame! | Ma teen [ettepaneku] proovida seda kolm kuud.',
        'No okei, sul on õigus. | Sinu argument [veenis] mind.',
        'Lõpuks on kõik sama. | [Kokkuvõttes] ei muutu töö tulemus.',
      ], 'g_notice'), { task: 'W12' }), 'Koosolekul kõlab sama mõte viisakalt ja veenvalt.'), [
        '„jama” → viisakas eitus: ei ole päris nõus.',
        '„Ma arvan, et super” → Minu arvates + tingiv: oleks kasulik.',
        'Vastuargument: Samas tuleb arvestada, et …',
        'Üldistus ilma emotsioonita: paljud töötajad on väsinud.',
        '„nagunii ei luba” → Ma kahtlen, kas …',
        '„Proovime!” → Ma teen ettepaneku + da-tegevusnimi.',
        'Nõustumine: Sinu argument veenis mind.',
        'Järeldus: Kokkuvõttes …; tegusõna teisel kohal.',
      ]), CUT_V6_REGISTER),
      voiceCorner('003_p_voice', 'õ, ä, ö, ü.', 'Kuula õpetajat ja loe järele. Õ ja ö, ä ja e, ü ja i on eri häälikud.', [
        'töö — tee — tõe · süda — sõda · küla — kala',
        'Meie töönädal lõpeb neljapäeva õhtul ja reedel on kõik töötajad vabad.',
        'Pühapäeval on ka ülemus vaba ega saada töökirju, sest ta usaldab oma meeskonda.',
        'Tõesti, nelja päevaga jõudsime sama tööga lõpule ja keegi ei jäänud hätta.',
      ], 'vokaalid', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — täishäälikud õ, ä, ö, ü. Vene keeles neid häälikuid ei ole: õppija ütleb sageli ö asemel „jo” ja ü asemel „ju”. Näita: ö ja ü puhul on huuled ümarad, õ puhul mitte. Loe iga rida ette, õppija loeb järele; ridadel 3–4 kuula ka sõna „töönädal” esimest silpi (rõhk ja pikk öö). Kui aega jääb, loeb õppija ühe parandatud lause oma mustandist.'),
      purpose(draft('003_p_draft', 'arvamustekst', 'Kirjuta arvamusteksti algus, vähemalt 8 lauset: seisukoht esimeses lauses ja üks argument näitega. Alusta kahte lauset ajaväljendiga.', 'Grammatika (tegusõna teisel kohal pärast ajaväljendit)', ['minu arvates', 'reedeti', 'kord nädalas', 'samas']), 'Arvamusteksti algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('003_t_plan', 'Argumendi plaan (4 minutit).', 'Vali pool ja kirjuta märksõnad; kasuta artikli argumente ja oma nädalat. Edukriteeriumid: 1) seisukoht on esimeses lauses; 2) igal argumendil on näide; 3) vastad vastuargumendile.', ['Minu seisukoht:', 'Kaks argumenti ja nende näited:', 'Vastaspoole tugevaim argument ja minu vastus:', 'Mille poolt ma lõpus hääletan:'], 1), 'Hea plaan teeb sinu väitluse selgeks ja veenvaks.'), 4, 25, { final: 'decide' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('003_t_debate', 'Väitlus märksõnakaartidega (kuni 4 minutit).', 'Neli päeva tööd sama palgaga — kas see sobiks Eestile? Vali pool, õpetaja võtab teise. Lõpus hääleta ja põhjenda häält.',
        'Kaart A (poolt): märksõnad, ehita neist ise argument ja too näide. 1) tervis — puhkus, harvem haige; 2) keskendumine — lühike koosolek; 3) pere — trenn, õppimine.\nAlguses ütle 30 sekundiga oma seisukoht.\nAbikaart: Minu arvates …, sest … · Näiteks reedeti … · Samas tuleb arvestada, et …\nLisaväljakutse: too vastaspoole tugevaim argument ise välja ja vasta sellele.',
        'Kaart B (vastu): märksõnad, ehita neist ise argument ja too näide. 1) haigla, pood — viies päev; 2) väike firma — asendaja; 3) neli pikka päeva — väsimus.\nAlguses ütle 30 sekundiga oma seisukoht.\nAbikaart: Minu arvates …, sest … · Näiteks reedeti … · Samas tuleb arvestada, et …\nLisaväljakutse: too vastaspoole tugevaim argument ise välja ja vasta sellele.',
        [], []), 'Tulemus: sinu selge hääl ja lause, mis seda põhjendab.'), 'debate',
      ['Minu arvates …, sest …', 'Näiteks reedeti …', 'Samas tuleb arvestada, et …'],
      'Too vastaspoole tugevaim argument ise välja ja vasta sellele.', { task: 'S17', fluency: true }),
            'Väitlus (v6 §2 d, debate). Õpetaja kaitseb poolt, mida õpilane ei valinud. Ütle enne kolm edukriteeriumi. Väitluse keskel too vastuargument, mida kaardil ei ole: „Islandil lühendati ainult tunde, vaba reedet ei antud — kas see on sama asi?” Õpilane vastab näitega. Õnnestunud, kui: seisukoht esimeses lauses, kaks argumenti näitega, vastus vastuargumendile, vähemalt kolm ajaväljendit tegusõnaga teisel kohal, hääl ühe lausega. Aeg 4 minutit; siis 1 minut tagasisidet: üks tugevus, üks parandus. Hääleta lõpus ka ise. Abikaarti võib kasutada; märgi, kas õppija vajas seda.'), 4, 23, { final: 'decide' }),
      exitTalk('003_t_say', 'Ütle 30 sekundiga oma seisukoht neljapäevase nädala kohta ja üks argument näitega. Alusta ajaväljendiga.', ['Mis on sinu seisukoht?', 'Milline on sinu näide?', 'Mida vastad kriitikule?'], 'Kas seisukoht on esimeses lauses ja tegusõna on pärast ajaväljendit teisel kohal (Reedeti saaksin ma …; Minu arvates on …)?', 'S02'),
      keepPlace(purpose(selfCheck('003_t_self', ['Leidsin artiklist argumendid ja järeldasin autori seisukoha.', 'Panin ajaväljendi või sillaga lause alguses tegusõna teisele kohale.', 'Kaitsesin oma poolt näitega ja vastasin vastuargumendile.'], 'Hääl antud', 'Ma oskan väidelda'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('003_t_text', 'Kodus: arvamustekst uudiskirja (umbes 180 sõna).', `Lõpeta tunni mustand: arvamustekst 170–190 sõna. Kursusekaaslane loeb ja vastab. ${HOME_REC} ${HARJUTA}`, 'arvamustekst', {
        situation: 'Firma uudiskiri küsib töötajatelt: „Neli päeva tööd sama palgaga — kas see sobiks meile?” Kirjuta oma arvamus. Kursusekaaslane loeb sinu teksti ja vastab: kaks tähte (mis oli hea), üks soov ja üks vastuargument.',
        points: ['seisukoht esimeses lõigus', 'kaks argumenti, igaühel näide', 'vastuargument ja sinu vastus sellele', 'järeldus; vähemalt neli ajaväljendit (reedeti, kord nädalas …)'],
        words: [170, 190],
      }), 'Uudiskirja lugejad ja kursusekaaslane loevad sinu arvamust.')), 6)), { task: 'W14', harno: 'W2b' }),
      hide(tag(homeTask(homeLines(purpose(B.letter('003_t_essay', 'Kodus: arvamustekst (umbes 180 sõna).', `Kirjuta firma uudiskirja arvamustekst (170–190 sõna): seisukoht, kaks argumenti näitega, vastuargument koos vastusega, järeldus ja vähemalt neli ajaväljendit. ${VOICE_HOME}`, 'Pealkiri:', 'Sinu nimi, ametikoht', [170, 190]), 'Uudiskirja lugejad hääletavad pärast sinu teksti lugemist.'), 8)), { task: 'W14', main: true, harno: 'W2b' }), CUT_V6_TYPE),
      writingRubric('003_t_rubric', 'Hindamisjuhend: arvamustekst (12 punkti).', 'Piiripealne näidis (7/12 ≈ 58 %, veel mitte 60 %): „Minu arvates neli päeva tööd on hea. Esiteks inimesed on vähem väsinud. Näiteks reedeti ma saan minna lastega metsa. Teiseks koosolekud on lühemad. Mõned inimesed ütlevad, et haiglas see ei tööta. See on õige. Kokkuvõttes neli päeva on hea, sest see on parem.” Hinnang: ülesanne 2 (seisukoht ja kaks argumenti on olemas, vastuargumendile ei vastata), ülesehitus 2 (esiteks / teiseks, kuid järeldus kordab algust), sõnavara 2 („hea” ja „parem” on üldised), grammatika 1 (sõnajärg pärast ajaväljendit ja silda on vale neli korda: „Minu arvates neli päeva on”, „Esiteks inimesed on”, „reedeti ma saan”, „Kokkuvõttes neli päeva on”). Kui õppija parandab sõnajärje, saab ta 8/12 (67 %).'),
      hide(station(B.text('003_t_sit', 'Väitlus ja hääletus', 'Teema: „Neli päeva tööd sama palga eest — kas see sobiks Eestile?” Vali pool. Kumbki ütleb kolm argumenti, igaühe juurde näite või fakti. Siis küsite teineteiselt ühe küsimuse. Lõpus hääletate ja põhjendate häält ühe lausega; häält võib muuta, kui ütled, mis sind veenis.'), 4, 15, { final: 'decide' }), 'v5: the situation is in the debate card 003_t_debate'),
      hide(purpose(B.profiles('003_t_cards', 'Argumendikaardid.', 'Vali oma poolele kolm argumenti ja tõmba neile joon alla.', [
        ['Poolt', ['Islandil prooviti aastatel 2015–2019 lühemat töönädalat (35–36 tundi 40 asemel) sama palgaga; katses osales umbes 2500 inimest.', 'Uurijate sõnul jäi töö tulemus enamasti samaks või paranes ja inimesed olid vähem väsinud.', 'Suurbritannias proovis 2022. aastal kuus kuud neljapäevast nädalat 61 firmat; 56 neist jätkas ka pärast katset.', 'rohkem aega perele, trennile ja õppimisele', 'Allikas: Autonomy ja Alda, Islandi katsete aruanne (2021); Autonomy, Suurbritannia katse tulemused (2023).'], []],
        ['Vastu', ['haiglas, poes ja ühistranspordis peab keegi ka viiendal päeval tööl olema', 'kui tööd jääb sama palju, võivad neli päeva olla pikemad ja pingelisemad', 'väikeses firmas leidub asendaja harva', 'projektijuhil ja kliendil on kiireid asju ka reedel', 'sinu enda näide: …'], []],
      ], '2'), 'Faktiga argument veenab rohkem kui tunne.'), 'argument cards with full facts: replaced by keyword cards in 003_t_debate (owner: 2–3 keywords a card)'),
      hide(extension(teach(tag(purpose(B.speaking('003_t_more', 'Mäng: mis muutuks?', 'Õpetaja ütleb ameti. Sul on 30 sekundit: kuidas see töö neljapäevase nädalaga käiks?', [
        'õde, bussijuht, õpetaja, kokk, programmeerija, müüja',
        'Alusta ajaväljendiga: Reedeti …, Kord nädalas …, Esmaspäeviti …',
      ], [120, 180], ['Reedeti …', 'Kord nädalas …', 'Siis peaks …']), 'Kiire mäng harjutab ajaväljendit ja tegusõna teisel kohal ilma ettevalmistuseta.'), { task: 'S14', fluency: true }),
      'Kui aega jääb (10–12 min). Ütle üks amet korraga, hoia aega (30 s). Iga õige ajaväljend + tegusõna teisel kohal = punkt; pärast kuut ametit vahetage: õpilane ütleb ameti, õpetaja räägib.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('003_t_exit', 'Kontrolli end: aeg ja sõnajärg.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Kolmapäeviti [käin] ma pärast tööd alati ujumas. (käima)',
        'Mu vend töötab ehitusel [kaheksa tundi] päevas, vahel rohkem. (kaheksa tund)',
        'Aeg-ajalt [lõpetame] me reedel tööd juba lõuna ajal. (lõpetama)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas ajaväljend ja sõnajärg on käes.')), {}), OLD_WHY['003_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('003_t_home', 'Kodus: sõnavõtt koosolekul (1 minut).', 'Salvesta 1 minut nagu koosolekul: sinu seisukoht ja kaks põhjust.', [
        'Mis on sinu seisukoht?',
        'Millised kaks argumenti on kõige tugevamad?',
        'Mis muutuks sinu nädalas?',
      ], [60, 120]), 'See on B2-eksami sõnavõtu harjutus; õpetaja annab ühe nõu.')), { task: 'S16' }), CUT_HOME),
      hide(homework('003_t_homework', ['1. Sõnavõtt 1 minut (ülesanne lehel).', '2. Kirjuta 5 lauset oma nädalast; alusta iga lauset ajaväljendiga.', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-004': {
    title: 'Õhtul või laupäeval — millal sina jõuad õppida?',
    phases: grammar('Keel: võrdlemine — keskvõrre + kui, kõige, võrreldes …-ga, erinevalt …-st, mida … seda'),
    format: 'infogap',
    topic: 'freetime',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest töö kõrvalt õppimisest, võrdlen kursusi aja, raha ja väsimuse järgi, lepin pereliikmega kokku nädalaplaani ja kirjutan tööandjale umbes 140-sõnalise palve.',
    teacherPage: {
      goal: 'Исправленная версия, радио об учёбе при работе, сравнение, повтор за записью, черновик и договорённость с семьёй; дома письмо и медиадневник.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: исправленная версия (5 мин); радио — один раз и утверждения 1–6; станция 3 — правило и блог с пропусками, черновик 3 предложения; разговор — только выбор курса и один день недели.',
      hook: 'Станция 1 — «Parandatud versioon»: ученик переписывает три предложения, которые вы отметили в тексте-мнении (003). Затем утверждение «Täiskasvanul ei ole aega õppida — see on ainult vabandus»: согласен ли он, одна причина.',
      plan: [
        '0–5: станция 1 — исправленная версия трёх отмеченных предложений (003) и одна фраза к утверждению',
        '5–25: станция 2 — 10 слов + 3 на повтор (julgema, koormus, reageerima; 2 мин), формула сравнения (2 мин), радиобеседа дважды (8 мин), 12 утверждений (8 мин)',
        '25–45: станция 3 — сравнение: правило (3 мин), блог «Kuidas ma kursuse valisin» с 10 пропусками (5 мин), уголок произношения: повтор за записью (4 мин), черновик письма работодателю (8–10 мин, обратная связь — грамматика)',
        '45–70: станция 4 — объявление на карточке ученика, договорённость с «членом семьи» (вы) со скрытой информацией (10 мин), итог в трёх строках, обратная связь',
        '70–75: выход: 30 секунд — какой курс и почему он лучше; самооценка; домашнее задание: письмо руководителю 140–160 слов и запись «Minu eesti keele võrgustik» (одна передача на эстонском за неделю), Harjuta → moodul 1',
        'Kui aega jääb (75–90): игра «Kumb on parem?» — вы называете две возможности, ученик за 20 секунд сравнивает в трёх пунктах',
      ],
      sources: 'Радио: учебное интервью с консультантом по образованию взрослых (вымышленное лицо, советы общие). Объявление школы — учебный сценарий. Право на учебный отпуск — закон об обучении взрослых (для учителя; на листе не нужно).',
      groups: 'Утверждение — в парах. Радио — каждый сам, проверка в паре. Разговор: пары «ученик — член семьи» с карточкой, которую вы дадите второму; вы ходите и слушаете. В 1:1 член семьи — вы.',
      errors: [
        '«rohkem paindlik» → «paindlikum» (сравнительная степень одним словом).',
        '«võrreldes eelmise aastale» → «võrreldes eelmise aastaga» (võrreldes + -ga).',
        '«kasulikum nagu …» → «kasulikum kui …».',
        '«kõige parim» → «parim» или «kõige parem».',
      ],
      notes: [
        'Формат — информационный пробел: ученик знает курсы и свои дела, вы (член семьи) — планы семьи и бюджет; это есть только в вашей карточке. Отвечайте только на вопросы. Если ученик живёт один — вы сосед по квартире или друг, с которым вместе ездите.',
        'Обратная связь, 2–3 цели: формы сравнения; три пункта сравнения (время, цена, усталость); договорённость в трёх строках. В разговоре не перебивайте, не больше трёх замечаний в конце.',
      ],
    },
    discover: [
      station(half(purpose(revision('004_d_revise', 'b1b2-003', 'Õpetaja märkis sinu arvamustekstis kolm lauset. Kirjuta need õigesti ja lisa rida: mis muutus?'), 'Sinu arvamustekst saab paremaks ja sa näed oma vigu.')), 1, 5),
      station(half(withReview(tag(B.vocab('004_d_vocab', 'Tunni sõnad.', ['argipäev — будний день', 'nädalavahetus — выходные', 'paindlik — гибкий', 'kohustus — обязанность', 'eelistama — предпочитать', 'loobuma — отказываться', 'võrreldes — по сравнению', 'erinevalt — в отличие от', 'eelarve — бюджет', 'kinni pidama — придерживаться']), {}), ['julgema', 'koormus', 'reageerima'])), 2, 20),
      purpose(B.diagram('004_d_scheme', 'formula', { title: 'Skeem: võrdluse valem.', instruction: 'Vaata valemit enne kuulamist. Kuulates märgi, mida nõustaja võrdleb ja millise järelduse ta teeb.', nodes: 'Mida võrdled? | Õhtune kursus\nMillest erineb? (keskvõrre) | on lühem ja sagedasem\nMillega? (kui / võrreldes …-ga) | kui laupäevane kursus\nMis on kõige …? (ülivõrre) | kõige paindlikum on veebikursus\nJäreldus (seetõttu) | Seetõttu sobib mulle …', note: 'Õhtune kursus on lühem ja sagedasem kui laupäevane kursus. Seetõttu sobib see mulle paremini.' }, 'full', 'g_read'), 'Valem aitab sul kaht võimalust selgelt ja lühidalt võrrelda.'),
      why(teach(tag(withSource(purpose(B.examListen('004_d_radio', 'Kuulamine: kuidas töö kõrvalt õppida?', 'Raadiosaade: täiskasvanuhariduse nõustaja räägib, kuidas töö kõrvalt õppida. Loe väited enne läbi, kuula kaks korda ja märgi: õige või vale.', 'truefalse', [
        'Saatejuht: Tere! Paljud täiskasvanud tahavad õppida, aga ei tea, kuidas seda töö kõrvalt teha. Stuudios on täiskasvanuhariduse nõustaja Tiiu Saar. Tiiu, mis on kõige levinum viga?',
        'Tiiu: Inimesed teevad liiga suure plaani. Jaanuaris lubatakse õppida iga päev kaks tundi, aga veebruaris on plaan unustatud, sest töö ja pere kohustused ei kao kuhugi. Parem on väike plaan, mida jaksad ka väsinuna täita. Siis muutub õppimine harjumuseks.',
        'Saatejuht: Kumb on parem, õhtune või nädalavahetuse kursus?',
        'Tiiu: Ühte õiget vastust ei ole. Õhtune kursus on sagedasem ja lühem, see aitab mälu. Nädalavahetusel on inimene värskem, aga nädal on pikk ja vahepeal ununeb palju.',
        'Saatejuht: Mida teha, et ei ununeks?',
        'Tiiu: Korrata lühidalt, aga tihti: kümme-viisteist minutit päevas on kasulikum kui kaks tundi pühapäeval. Ja korrata tasub nii, et ennast kontrollid, mitte ainult ei loe teksti uuesti läbi.',
        'Saatejuht: Kuidas töö ja õppimine kokku sobitada?',
        'Tiiu: Rääkige oma juhiga. Paljud tööandjad toetavad õppimist, kui töötaja oskab selgitada, kuidas uus oskus tööd aitab. Kirjutage kokkulepe üles: eesmärk, aeg ja kuidas tulemust kontrollite.',
        'Saatejuht: Ja kui midagi läheb valesti?',
        'Tiiu: Siis ärge loobuge, vaid muutke plaani. Haigus või kiire kuu ei ole ebaõnnestumine. Tähtis on see, et kolme kuu pärast õpite ikka veel.',
        'Saatejuht: Paljud valivad nüüd veebikursuse. Kas see on sama hea kui klassiruum?',
        'Tiiu: Veebikursus on paindlikum, sest tunni ajal ei pea kuhugi sõitma. Samas on veebis lihtsam end ära peita: kaamera on kinni ja keegi ei märka, et sa ei räägi. Kui valite veebikursuse, lülitage kaamera sisse ja rääkige igas tunnis vähemalt korra. Rääkimist ei saa õppida ainult kuulates.',
        'Saatejuht: Aga pere? Õhtune kursus tähendab, et keegi teine peab kodus rohkem tegema.',
        'Tiiu: Just. Rääkige perega enne kursuse algust läbi, kes mida teeb ja millal. Kui pere teab, miks see teile oluline on, toetab ta teid palju meelsamini. Mõni pere paneb kursuse päevad ühisesse kalendrisse, nii et keegi ei planeeri samale õhtule midagi muud.',
        'Saatejuht: Kas õppida tasub üksi või koos sõbraga?',
        'Tiiu: Koos on lihtsam. Kui lepite sõbraga kokku, et räägite kord nädalas pool tundi ainult eesti keeles, ei jäta te harjutamist nii kergesti vahele. Sõber ootab teid ja see aitab ka siis, kui olete väsinud.',
        'Saatejuht: Ja kuidas hoida motivatsiooni, kui esimene vaimustus on möödas?',
        'Tiiu: Seadke väike ja nähtav eesmärk, näiteks: kolme kuu pärast räägin arsti juures ainult eesti keeles. Suur eesmärk, näiteks eksam, on samuti oluline, kuid see on kaugel. Väike eesmärk annab tunde, et liigute edasi.',
        'Saatejuht: Aitäh, Tiiu!',
      ], [
        ['Nõustaja sõnul teevad täiskasvanud õppijad alguses sageli liiga suure plaani.', true],
        ['Tema arvates on parem plaan, mida jaksab täita ka väsinuna.', true],
        ['Nõustaja sõnul on nädalavahetuse kursus mälule alati parem kui õhtune.', false],
        ['Kümme-viisteist minutit päevas on nõustaja arvates kasulikum kui kaks tundi pühapäeval.', true],
        ['Korrata tasub peamiselt nii, et loed sama teksti mitu korda läbi.', false],
        ['Tööandja toetab õppimist meelsamini, kui töötaja selgitab, kuidas uus oskus tööd aitab.', true],
        ['Kui plaan haiguse tõttu ei tööta, soovitab nõustaja kursuse pooleli jätta.', false],
        ['Veebikursusel on nõustaja sõnul lihtsam end ära peita ja mitte rääkida.', true],
        ['Nõustaja arvates saab rääkimist õppida ka ainult kuulates.', false],
        ['Kui õpid koos sõbraga, jätad harjutamise nõustaja sõnul kergemini vahele.', false],
        ['Mõni pere paneb kursuse päevad ühisesse kalendrisse.', true],
        ['Nõustaja arvates ei ole suur eesmärk, näiteks eksam, üldse oluline.', false],
      ], 'g_read'), 'Asjatundja nõu aitab teha plaani, mida jaksad ka väsinuna täita.'), 'KeeleSepp õppetekst (raadiosaade; nõustaja on välja mõeldud).'), { voice: 'interview', task: 'L04', harno: 'L4' }),
      'Kuulamine, 20 minutit koos sõnade ja valemiga (umbes 3 minutit, kaks korda). Enne kuulamist loeb õpilane väited ja joonib alla võtmesõnad; pärast parandab ta iga vale väite õigeks lauseks ja ütleb valemi järgi kaks võrdlust saatest („Õhtune kursus on sagedasem kui …”, „Võrreldes klassiruumiga on veebikursus …”). Saade on õppetekst, nõustaja on välja mõeldud.'), [
        'Õige: „Inimesed teevad liiga suure plaani.”',
        'Õige: „Parem on väike plaan, mida jaksad ka väsinuna täita.”',
        'Vale: „Ühte õiget vastust ei ole”; õhtune kursus „aitab mälu”.',
        'Õige: „kümme-viisteist minutit päevas on kasulikum kui kaks tundi pühapäeval”.',
        'Vale: korrata tasub nii, „et ennast kontrollid, mitte ainult ei loe teksti uuesti läbi”.',
        'Õige: „kui töötaja oskab selgitada, kuidas uus oskus tööd aitab”.',
        'Vale: „ärge loobuge, vaid muutke plaani”.',
        'Õige: „veebis on lihtsam end ära peita”.',
        'Vale: „Rääkimist ei saa õppida ainult kuulates.”',
        'Vale: koos sõbraga „ei jäta te harjutamist nii kergesti vahele”.',
        'Õige: „Mõni pere paneb kursuse päevad ühisesse kalendrisse.”',
        'Vale: suur eesmärk „on samuti oluline, kuid see on kaugel”.',
      ]),
      hide(why(teach(tag(purpose(B.examListen('004_p_expert', 'Raadiosaade: kuidas töö kõrvalt õppida?', 'Loe enne küsimused läbi. Kuula saadet kaks korda ja vali igale küsimusele õige vastus.', 'choice', [
        'Saatejuht: Tere! Paljud täiskasvanud tahavad õppida, aga ei tea, kuidas seda töö kõrvalt teha. Stuudios on täiskasvanuhariduse nõustaja Tiiu Saar. Tiiu, mis on kõige levinum viga?',
        'Tiiu: Inimesed teevad liiga suure plaani. Jaanuaris lubatakse õppida iga päev kaks tundi, aga veebruaris on plaan unustatud, sest töö ja pere kohustused ei kao kuhugi. Parem on väike plaan, mida jaksad ka väsinuna täita. Siis muutub õppimine harjumuseks.',
        'Saatejuht: Kumb on parem, õhtune või nädalavahetuse kursus?',
        'Tiiu: Ühte õiget vastust ei ole. Õhtune kursus on sagedasem ja lühem, see aitab mälu. Nädalavahetusel on inimene värskem, aga nädal on pikk ja vahepeal ununeb palju.',
        'Saatejuht: Mida teha, et ei ununeks?',
        'Tiiu: Korrata lühidalt, aga tihti: kümme-viisteist minutit päevas on kasulikum kui kaks tundi pühapäeval. Ja korrata tasub nii, et ennast kontrollid, mitte ainult ei loe teksti uuesti läbi.',
        'Saatejuht: Kuidas töö ja õppimine kokku sobitada?',
        'Tiiu: Rääkige oma juhiga. Paljud tööandjad toetavad õppimist, kui töötaja oskab selgitada, kuidas uus oskus tööd aitab. Kirjutage kokkulepe üles: eesmärk, aeg ja kuidas tulemust kontrollite.',
        'Saatejuht: Ja kui midagi läheb valesti?',
        'Tiiu: Siis ärge loobuge, vaid muutke plaani. Haigus või kiire kuu ei ole ebaõnnestumine. Tähtis on see, et kolme kuu pärast õpite ikka veel.',
        'Saatejuht: Paljud valivad nüüd veebikursuse. Kas see on sama hea kui klassiruum?',
        'Tiiu: Veebikursus on paindlikum, sest tunni ajal ei pea kuhugi sõitma. Samas on veebis lihtsam end ära peita: kaamera on kinni ja keegi ei märka, et sa ei räägi. Kui valite veebikursuse, lülitage kaamera sisse ja rääkige igas tunnis vähemalt korra. Rääkimist ei saa õppida ainult kuulates.',
        'Saatejuht: Aga pere? Õhtune kursus tähendab, et keegi teine peab kodus rohkem tegema.',
        'Tiiu: Just. Rääkige perega enne kursuse algust läbi, kes mida teeb ja millal. Kui pere teab, miks see teile oluline on, toetab ta teid palju meelsamini. Mõni pere paneb kursuse päevad ühisesse kalendrisse, nii et keegi ei planeeri samale õhtule midagi muud.',
        'Saatejuht: Kas õppida tasub üksi või koos sõbraga?',
        'Tiiu: Koos on lihtsam. Kui lepite sõbraga kokku, et räägite kord nädalas pool tundi ainult eesti keeles, ei jäta te harjutamist nii kergesti vahele. Sõber ootab teid ja see aitab ka siis, kui olete väsinud.',
        'Saatejuht: Ja kuidas hoida motivatsiooni, kui esimene vaimustus on möödas?',
        'Tiiu: Seadke väike ja nähtav eesmärk, näiteks: kolme kuu pärast räägin arsti juures ainult eesti keeles. Suur eesmärk, näiteks eksam, on samuti oluline, kuid see on kaugel. Väike eesmärk annab tunde, et liigute edasi.',
        'Saatejuht: Aitäh, Tiiu!',
      ], [
        ['Mis on nõustaja sõnul kõige levinum viga, mida täiskasvanud õppijad töö kõrvalt teevad?', 'ta teeb alguses liiga suure plaani', 'ta teeb alguses liiga väikese plaani', 'ta valib liiga kalli kursuse'],
        ['Miks aitab õhtune keelekursus nõustaja sõnul paremini meelde jätta kui nädalavahetuse kursus?', 'tunnid on lühemad ja neid on nädalas sagedamini', 'õhtul on inimene pärast tööd kõige värskem', 'õhtusel kursusel on vähem õppijaid ja rohkem aega'],
        ['Mis on nõustaja arvates nädalavahetuse kursuse kõige suurem puudus võrreldes õhtuse kursusega?', 'pika nädala jooksul ununeb tundide vahel palju', 'nädalavahetusel on inimene alati väsinud', 'laupäevased tunnid on liiga lühikesed'],
        ['Kuidas tasub nõustaja arvates uusi sõnu ja grammatikat korrata, et need ei ununeks?', 'lühidalt ja tihti, nii et ennast ise kontrollid', 'kord nädalas kaks tundi järjest pühapäeval', 'õpikut ja vanu tekste mitu korda läbi lugedes'],
        ['Millal toetab tööandja nõustaja sõnul töötaja õppimist kõige meelsamini ja kõige paremini?', 'kui töötaja oskab selgitada, kuidas uus oskus tööd aitab', 'kui töötaja õpib ainult tööajal ja kontoris', 'kui kursus on töötajale täiesti tasuta'],
        ['Mida soovitab nõustaja teha siis, kui õppimise plaan haiguse või kiire kuu tõttu ei tööta?', 'plaani muuta, aga mitte õppimisest loobuda', 'kursus pooleli jätta ja puhata', 'oodata uue plaaniga järgmise aastani'],
        ['Mis on nõustaja sõnul veebikursuse peamine oht võrreldes klassiruumiga?', 'veebis on lihtne end ära peita ja mitte rääkida', 'veebis katkeb internet liiga tihti', 'veebikursus on klassiruumist kallim'],
        ['Mida soovitab nõustaja teha neile, kes valivad veebikursuse?', 'lülitada kaamera sisse ja rääkida igas tunnis vähemalt korra', 'kuulata tunde hiljem salvestusena', 'kirjutada õpetajale iga päev'],
        ['Miks tasub nõustaja arvates perega enne kursuse algust läbi rääkida?', 'pere toetab meelsamini, kui teab, miks õppimine on oluline', 'pere saab siis kursuse eest maksta', 'pere saab tulla samale kursusele'],
        ['Miks soovitab nõustaja seada lisaks suurele eesmärgile ka väikese eesmärgi?', 'väike eesmärk annab tunde, et liigud edasi', 'eksam ei ole täiskasvanule oluline', 'väikest eesmärki ei pea perega arutama'],
      ], 'g_read'), 'Asjatundja nõu aitab teha plaani, mida jaksad ka väsinuna täita.'), { voice: 'interview', task: 'L02', harno: 'L2' }),
      'Kuulamine, 20 minutit koos sõnade ja valemiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane küsimused ja joonib alla võtmesõnad. Pärast: õpilane ütleb kaks võrdlust saatest („Õhtune kursus on sagedasem kui …”, „Võrreldes klassiruumiga on veebikursus …”) ja ühe nõuande, mida ta ise kasutab. Saade on õppetekst, nõustaja on välja mõeldud.'), [
        'Tiiu: „Inimesed teevad liiga suure plaani.”',
        'Tiiu: õhtune kursus „on sagedasem ja lühem, see aitab mälu”.',
        'Tiiu: „nädal on pikk ja vahepeal ununeb palju”.',
        'Tiiu: „korrata lühidalt, aga tihti”, „nii, et ennast kontrollid”.',
        'Tiiu: tööandja toetab, „kui töötaja oskab selgitada, kuidas uus oskus tööd aitab”.',
        'Tiiu: „ärge loobuge, vaid muutke plaani”.',
        'Tiiu: „veebis on lihtsam end ära peita: kaamera on kinni”.',
        'Tiiu: „lülitage kaamera sisse ja rääkige igas tunnis vähemalt korra”.',
        'Tiiu: „Kui pere teab, miks see teile oluline on, toetab ta teid palju meelsamini.”',
        'Tiiu: „Väike eesmärk annab tunde, et liigute edasi.”',
      ]), '10-item choice version of the same recording: the sheet uses the compact true / false 004_d_radio so the scheme and the recording fit one page (owner: no near-empty pages)'),
      hide(station(inLesson(teach(tag(purpose(B.speaking('004_d_week', 'Väide: täiskasvanul ei ole aega õppida.', 'Väide: „Täiskasvanul ei ole aega õppida — see on ainult vabandus.” Kas oled nõus? Ütle seisukoht ja põhjus, siis võrdle umbes minut: mis aeg sobib sulle õppimiseks paremini?', [
        'Kas oled väitega nõus? Miks?',
        'Mis on sinu nädala kõige vabam aeg ja kas lühike tund mitu korda nädalas on parem kui üks pikk tund?',
      ], [60, 90]), 'Pärast vestlust tead, millal sul õppimiseks tegelikult aega on.'), { task: 'S11', fluency: true }),
      'Üks-ühele: kirjelda lühidalt ka oma nädalat. Ära paranda; lõpus ütle, mitu võrdlust õpilane tegi, ja palu tal nimetada oma kaks vaba aega.')), 1, 5), CUT_V6_HOOK),
      hide(station(B.text('004_d_hook', 'Õhtu või hommik?', 'Sul on nädalas üks vaba argipäeva õhtu ja üks vaba hommik. Kumma annaksid eesti keelele või mõnele teisele võõrkeelele? Mida jätaksid selle eest ära?'), 1, 10), 'v5: the hook is the statement in 004_d_week (station 1)'),
    ],
    practice: [
      station(teach(B.notice('004_p_notice', 'Märka: kuidas võrrelda?', [
        'Raadiost: õhtune kursus on sagedasem ja lühem; veebikursus on paindlikum; kümme minutit päevas on kasulikum kui kaks tundi pühapäeval.',
        'Keskvõrre + kui: lühike → **lühemad** tunnid · kaua → **kauem**, kui ma jaksan · vähe → **vähem** kui klassis (hea → parem, palju → **rohkem**)',
        'Ülivõrre: kõige + keskvõrre: **kõige kallim** kursus; lühike vorm: **odavaim**, **parim**',
        'Võrreldes + -ga: võrreldes **klassiruumiga** · Erinevalt + -st: erinevalt **laupäevasest** kursusest',
        'Mida + keskvõrre …, seda + keskvõrre: mida **sagedamini** ma õpin, seda rohkem ma mäletan.',
        'Vene keeles „чем” ja „по сравнению с” — eesti keeles „kui” ja „võrreldes …-ga”; „rohkem hea” ei ütle: parem.',
      ], 'full'), 'Kordamine (B1): keskvõrre + kui. B2 samm: ülivõrde lühivorm (odavaim, parim), võrreldes …-ga, erinevalt …-st, mida … seda. L1 rida: vene „чем” = kui. Rõhutatud on vormid, mida õppija blogis toodab.'), 3, 20),
      hide(why(purpose(B.transformation('004_p_trans', 'Võrdle ühe lausega.', 'Tee kahest faktist üks võrdlus märksõnas antud sõnadega.', [
        ['Õhtukursus maksab 480 eurot. Laupäevane kursus maksab 420 eurot.', 'kallis … kui', 'Õhtukursus on kallim kui laupäevane kursus.|Õhtukursus on kallim kui laupäevane.|Õhtukursus on laupäevasest kursusest kallim.'],
        ['Õhtune tund kestab kaks tundi. Laupäevane tund kestab neli tundi.', 'lühike … kui', 'Õhtune tund on lühem kui laupäevane tund.|Õhtune tund on lühem kui laupäevane.|Õhtune tund on laupäevasest lühem.'],
        ['Veebikursus on paindlik. Laupäevane kursus ei ole nii paindlik.', 'võrreldes …-ga', 'Võrreldes laupäevase kursusega on veebikursus paindlikum.|Veebikursus on võrreldes laupäevase kursusega paindlikum.'],
        ['Minu vend õpib õhtuti. Mina õpin hommikuti.', 'erinevalt …-st', 'Erinevalt vennast õpin mina hommikuti.|Erinevalt vennast õpin ma hommikuti.|Erinevalt oma vennast õpin mina hommikuti.|Erinevalt oma vennast õpin ma hommikuti.|Erinevalt minu vennast õpin mina hommikuti.|Erinevalt minu vennast õpin ma hommikuti.'],
        ['Laupäeva hommik on minu nädalas rahulikum kui kõik teised ajad.', 'kõige', 'Laupäeva hommik on minu nädala kõige rahulikum aeg.|Laupäeva hommik on mu nädala kõige rahulikum aeg.'],
        ['Ma kordan sõnu sageli. Ma mäletan neid hästi.', 'mida … seda', 'Mida sagedamini ma sõnu kordan, seda paremini ma neid mäletan.|Mida sagedamini ma sõnu kordan, seda paremini neid mäletan.|Mida sagedamini kordan sõnu, seda paremini neid mäletan.'],
        ['Lühike tund mitu korda nädalas on kasulik. Üks pikk tund on vähem kasulik.', 'kasulik … kui', 'Lühike tund mitu korda nädalas on kasulikum kui üks pikk tund.'],
        ['Klassiruumis räägin palju. Veebis räägin vähe.', 'rohkem … kui', 'Klassiruumis räägin rohkem kui veebis.|Klassiruumis räägin ma rohkem kui veebis.'],
      ], 'full', 'g_notice'), 'Pere vestluses kaalud eelarvet ja kohustusi; selge võrdlus aitab otsustada.'), [
        'kallis → kallim (keskvõrre) + kui; või: laupäevasest kursusest kallim.',
        'lühike → lühem (keskvõrre) + kui.',
        'võrreldes + kaasaütlev (-ga): laupäevase kursusega; siis keskvõrre paindlikum.',
        'erinevalt + seestütlev (-st): vennast.',
        'Ülivõrre: kõige + keskvõrre: kõige rahulikum aeg.',
        'Paar „mida + keskvõrre …, seda + keskvõrre …”: sagedamini … paremini.',
        'kasulik → kasulikum (keskvõrre) + kui, mitte „nagu”.',
        'palju → rohkem (keskvõrre) + kui; „rohkem palju” ei ütle.',
      ]), CUT_V6_FORM),
      why(teach(purpose(B.formtext('004_p_text', 'Kolm kursust: võrdlus tekstis.', 'Loe õppija blogi ja kirjuta lünka sulgudes oleva sõna õige vorm: keskvõrre, ülivõrre või käändevorm. Panka ei ole.', 'Kuidas ma kursuse valisin', [
        'Jaanuaris pidin valima kolme B2-kursuse vahel. Õhtune kursus oli kõige [kallim] (kallis), kuid tunnid olid [lühemad] (lühike) ja toimusid kaks korda nädalas. Laupäevane kursus oli odavam, aga neli tundi järjest on [kauem] (kaua), kui ma jaksan keskenduda.',
        '',
        'Võrreldes [klassiruumiga] (klassiruum) on veebikursus palju paindlikum: hommikul kell pool kaheksa ei pea kuhugi sõitma. Erinevalt [laupäevasest] (laupäevane) kursusest kestab see 14 nädalat, nii et kordamiseks jääb rohkem aega.',
        '',
        'Proovisin kaks nädalat veebis ja märkasin, et räägin seal [vähem] (vähe) kui klassis. Seetõttu valisin lõpuks õhtuse kursuse. See ei olnud [odavaim|kõige odavam] (odav), aga minu jaoks oli see [parim|kõige parem] (hea).',
        '',
        'Nüüd tean: mida [sagedamini] (sageli) ma õpin, seda [rohkem] (palju) ma mäletan.',
      ]), 'Sama mudeli järgi võrdled kursusi pereliikmega rääkides.'), 'Üks-ühele: õpilane täidab lüngad üksi, siis loeb blogi valjusti ette; sina küsid pärast iga lõiku „Miks just see vorm?”.'), [
        'Kolmest kõige suurem hind → ülivõrre: kõige kallim.',
        'Mitmus (tunnid) → keskvõrre mitmuses: lühemad.',
        'Võrdlus „…, kui ma jaksan” → keskvõrre: kaua → kauem.',
        'võrreldes + kaasaütlev: klassiruumiga.',
        'erinevalt + seestütlev: laupäevasest (kursusest).',
        'vähe → keskvõrre vähem + kui.',
        'Ülivõrre lühivormis: odavaim (või kõige odavam).',
        'hea → parim (või kõige parem).',
        'mida + keskvõrre: sageli → sagedamini.',
        'seda + keskvõrre: palju → rohkem.',
      ]),
      hide(why(purpose(tag(B.table('004_p_register', 'Perele või tööandjale?', 'Vasakul on sama mõte pereliikmele. Paremas veerus on see kirjas tööandjale. Kirjuta lünka puuduv sõna.', 'Pereliikmele, Tööandjale', [
        'Ma tahan kursusele minna. | [Sooviksin] osaleda jaanuaris algaval B2-kursusel.',
        'Teisipäeviti pean varem ära minema. | Kas oleks [võimalik] teisipäeviti lahkuda kell 17?',
        'Maksa mu kursus kinni! | Kas firma [saaks/võiks] kursuse eest osaliselt tasuda?',
        'Siis räägin klientidega paremini. | B2-tase [aitaks] mul klientidega paremini suhelda.',
        'Ma teen töö hiljem ära. | Puuduva aja [teeksin] tasa neljapäeviti.',
        'See kursus on lihtsalt parem. | [Võrreldes] teiste kursustega sobib see mulle kõige paremini.',
        'Ütle kiiresti, jah või ei. | Oleksin tänulik, kui [annaksite] mulle reedeks teada.',
        'Aitäh, kallis! | [Tänan/Aitäh] teid toetuse eest.',
      ], 'g_notice'), { task: 'W12' }), 'Kirjutad tööandjale sama palve viisakalt ja veenvalt.'), [
        'tahan → sooviksin (tingiv, ametlik).',
        '„pean ära minema” → „Kas oleks võimalik …?”',
        'Käsk → küsimus tingivas kõneviisis: saaks / võiks.',
        'Kasu tööle tingivas kõneviisis: aitaks.',
        'Pakkumine: teeksin tasa (tingiv).',
        'võrreldes + -ga: teiste kursustega.',
        '„Oleksin tänulik, kui …” + te-vorm tingivas: annaksite.',
        'Ametlik tänu: Tänan teid … eest.',
      ]), CUT_V6_REGISTER),
      voiceCorner('004_p_voice', 'varjutamine.', 'Kuula saatest kolm lauset. Ütle iga lause koos salvestusega, samas tempos.', [
        'Parem on väike plaan, mida jaksad ka väsinuna täita.',
        'Kümme-viisteist minutit päevas on kasulikum kui kaks tundi pühapäeval.',
        'Rääkimist ei saa õppida ainult kuulates.',
      ], 'varjutamine', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — varjutamine: mängi saatest üks lause, õppija kuulab, siis mängi uuesti ja õppija räägib koos salvestusega samas tempos ja samade pausidega. Kaks korda iga lause. Kuula keskvõrde lõppu (-em: kasulikum, lühem) ja rõhku esimesel silbil. Kui salvestust ei saa mängida, loe ise.'),
      purpose(draft('004_p_draft', 'kiri tööandjale', 'Kirjuta kirja algus, vähemalt 8 lauset: milline kursus ja miks see sobib sulle paremini kui teised. Kasuta kahte võrdlust.', 'Grammatika (keskvõrre + kui, võrreldes …-ga)', ['paremini kui', 'võrreldes', 'kõige', 'erinevalt']), 'Kirja algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(B.text('004_t_ad', 'Kuulutus: B2-kursused jaanuarist', 'Keelekool Sõna avab jaanuaris uued B2-kursused täiskasvanutele.\n\nA) Õhtukursus argipäeva õhtul: teisipäeval ja neljapäeval kell 17.30–19.30, 12 nädalat, 480 eurot.\nB) Laupäevane kursus: kell 10–14, 10 nädalat, 420 eurot.\nC) Veebikursus: esmaspäeval ja kolmapäeval kell 7.30–8.30, 14 nädalat, 390 eurot, lisaks iseseisev töö.\n\nIgal kursusel on kuni kümme õppijat. Arve võib saata ka tööandjale.'), 4, 25, { final: 'negotiate' }), CUT_V6_AD),
      station(teach(mainTask(purpose(B.rolecards('004_t_talk', 'Pere nädalaplaan (8–10 minutit).', 'Vali kuulutusest kursus ja lepi pereliikmega nädal kokku. Võrdle kursusi vähemalt kolmes punktis.',
        'Kuulutus. Keelekool Sõna avab jaanuaris B2-kursused täiskasvanutele: A) õhtukursus teisipäeval ja neljapäeval kell 17.30–19.30, 12 nädalat, 480 eurot; B) laupäevane kursus kell 10–14, 10 nädalat, 420 eurot; C) veebikursus esmaspäeval ja kolmapäeval kell 7.30–8.30, 14 nädalat, 390 eurot ja iseseisev töö. Igal kursusel on kuni kümme õppijat; arve võib saata ka tööandjale.\nOlukord: tahad jaanuarist B2-kursusele minna, aga pere nädal on niigi täis ja koormus kodus suur.\nSinu eesmärk: valida kursus ja leppida kokku nädalaplaan, kus sul on aega õppida. Pere plaane ja eelarvet tead ainult pereliige: julge küsida ja reageeri tema takistustele.\nAbikaart: Võrreldes laupäevase kursusega … · Kas oleks võimalik, et sina …? · Mida sagedamini …, seda …\nLisaväljakutse: sõnasta lõpus kokkulepe kolme reaga: kursus, kes mida teeb, millal kontrollime.',
        'Pereliikme kaart on õpetajal: pere plaanid, eelarve ja üks mure.',
        [], []), 'Tulemus: kursus ja kolmerealine kokkulepe, mida sinu pere toetab.'), 'infogap',
      ['Võrreldes laupäevase kursusega …', 'Kas oleks võimalik, et sina …?', 'Mida sagedamini …, seda …'],
      'Sõnasta lõpus kokkulepe kolme reaga: kursus, kes mida teeb, millal kontrollime.', { task: 'S05', fluency: true }),
            'Infolünk (v6 §2 d, infogap): kuulutus on õppija kaardil, pere plaanid ainult sinu kaardil. Õpetaja kaart (pereliige; kui õpilane elab üksi, siis korterikaaslane või sõber). Ütle ainult seda, mida küsitakse. Varjatud info: teisipäeviti on sul õhtune vahetus ja auto on sinuga; neljapäeval kell 18 peab keegi lapse trenni viima; talvel on kursuse eelarve kuni 450 eurot, kui tööandja ei maksa; laupäeva hommikul tuleb vanaema külla. Takistused ükshaaval: 1) „Teisipäeval on auto minuga — kuidas sa linna saad?”; 2) „Laupäeval tuleb vanaema!”; 3) „480 eurot on meile praegu palju.” Õnnestunud, kui: õpilane küsib vähemalt neli küsimust, võrdleb kursusi vähemalt kolmes punktis (aeg, hind, väsimus), pakub kompromissi ja sõnastab kokkuleppe kolme reaga (kursus, kes mida teeb, millal kontrollime). Abikaarti võib kasutada; märgi, kas õppija vajas seda.'), 4, 25, { final: 'negotiate' }),
      exitTalk('004_t_say', 'Ütle 30 sekundiga, millise kursuse valisid ja miks see sobib sulle paremini kui teised.', ['Millise kursuse valisid?', 'Miks see on parem kui teised?', 'Kes sind kodus aitab?'], 'Kas õppija võrdleb vähemalt kahes punktis ja kasutab keskvõrret õigesti (lühem kui, võrreldes …-ga, kõige paindlikum)?', 'S12'),
      keepPlace(purpose(selfCheck('004_t_self', ['Sain raadiosaatest aru ja kasutasin üht nõustaja nõuannet.', 'Võrdlesin kursusi: kallim kui, kõige paindlikum, võrreldes …-ga.', 'Leppisin pereliikmega kokku ja ütlesin kokkuleppe kolme reaga.'], 'Plaan kokku lepitud', 'Ma oskan võrrelda ja kokku leppida'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.letter('004_t_letter', 'Kodus: kiri tööandjale (umbes 140 sõna).', `Lõpeta tunni mustand: kiri juhile, 140–160 sõna. ${HOME_REC} Lisa „Minu eesti keele võrgustik”: üks saade, mida kuulasid. ${HARJUTA}`, 'Lugupeetud …!', 'Lugupidamisega\n(sinu nimi)', [140, 160]), 'Juht saab sinu palvega nõustuda ainult siis, kui põhjendus on selge.')), 8)), { task: 'W13', main: true, harno: 'W1' }),
      writingRubric('004_t_rubric', 'Hindamisjuhend: kiri tööandjale (12 punkti).', 'Piiripealne näidis (7/12 ≈ 58 %, veel mitte 60 %): „Tere, Peeter! Ma tahan minna kursusele. Õhtukursus on rohkem hea kui laupäeva kursus, sest see on lühem. Mina pean teisipäeval ära minema kell viis. Firma peab maksma pool. Siis ma räägin klientidega paremini. Aitäh!” Hinnang: ülesanne 2 (kursus, põhjus ja palve on olemas, kasu tööle on ainult üks lause), ülesehitus 2 (lõike ja sidendeid peaaegu ei ole), sõnavara 1 („pean”, „peab” kõlavad nõudmisena, mitte palvena), grammatika 2 („rohkem hea” → parem; „laupäeva kursus” → laupäevane kursus). Kui õppija kirjutab palved tingivas kõneviisis (kas oleks võimalik, kas firma saaks) ja parandab võrdluse, saab ta 9/12 (75 %).'),
      hide(B.know('004_t_know', ['Eesti seaduse järgi võib töötaja koolituses osalemiseks saada tööandjalt õppepuhkust 30 kalendripäeva aastas. Kui koolitus on tasemeõpe või tööga seotud, maksab tööandja 20 kalendripäeva eest keskmist töötasu.'], 'Euroopa Komisjon, Eurydice „Eesti: täiskasvanuharidus” (Eurypedia, 8. peatükk); täiskasvanute koolituse seadus (Riigi Teataja)', 'Kas teadsid? Õppepuhkus'), CUT_TIP),
      hide(extension(teach(tag(purpose(B.speaking('004_t_more', 'Mäng: kumb on parem?', 'Õpetaja nimetab kaks võimalust. Võrdle 20 sekundiga kolmes punktis ja vali.', [
        'buss või jalgratas; raamat või äpp; hommik või õhtu',
        'veebikursus või klassiruum; üksi või paaris; kallis või odav kursus',
      ], [120, 180], ['… on … kui …', 'Võrreldes …-ga …', 'Kõige parem on …']), 'Kiire võrdlemine teeb vormid kallim kui, kõige parem ja võrreldes …-ga automaatseks.'), { task: 'S12', fluency: true }),
      'Kui aega jääb (10 min). Üks paar korraga, hoia aega (20 s). Iga õige võrdlusvorm = punkt. Lõpus võrdleb õpilane sinu kahte paari ja sina tema omi.'), 10), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('004_t_exit', 'Kontrolli end: kolm võrdlust.', 'Vaata kuulutust ja kirjuta sulgudes olev sõna õiges vormis.', [
        'Kuulutuse järgi on argipäeva õhtukursus [kallim] kui laupäevane kursus. (kallis)',
        'Kolmest kursusest on hinna poolest veebikursus kõige [odavam]. (odav)',
        'Nädalate arvu järgi on laupäevane kursus [lühem] kui veebikursus. (lühike)',
      ], '', 'full', 'g_read'), 'Kolm lauset näitavad, kas võrdlemine on käes.')), { task: 'R08' }), OLD_WHY['004_t_exit']), CUT_DRILL),
      hide(tag(purpose(B.writing('004_t_reply', 'Kodus: kiri keelekoolile.', 'Kirjuta kodus 5–6 lauset: millisele kursusele registreerud, miks see on sulle parem kui teised ja üks küsimus.', [5, 6], ['kui', 'kõige', 'võrreldes', 'erinevalt'], 2, 'g_notice'), 'Koht kursusel kinnitub alles sinu kirjaga.'), { task: 'W08', level: 3 }), '5–6 sentences with given words (B1): replaced by the B2 letter 004_t_letter (~140 words, analytic rubric)'),
      hide(tag(homeTask(purpose(B.speaking('004_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: sinu nädalaplaan ja miks see kursus sobib sulle kõige paremini.', [
        'Millal ja kui tihti sa õpid?',
        'Miks on see kursus sulle parem kui teised?',
      ], [60, 120]), 'Õpetaja kuuleb sinu plaani ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('004_t_homework', ['1. Kiri keelekoolile, 5–6 lauset (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-005': {
    title: 'Kontroll 1 — igapäevaelu',
    format: 'exam',
    assessment: true,
    canDo: 'Ma loen eksami vormis umbes 550-sõnalist arvamusartiklit ja lahendan selle ülesanded ning räägin pärast kahte minutit ettevalmistust ühe minuti ja arutlen; Harno lävi on 60 %.',
    // module control (v5 §5): ONE sheet, 45 min, ≤ 10 blocks, two skills — reading (Harno B2 reading parts 1–2 on one long
    // article) and speaking (the parallel new task of the cold task 001_d_cold + a discussion with keyword cards); raw
    // points and the thresholds named one way. The old three sheets (37 blocks) stay hidden below.
    discover: [
      B.text('005_d_intro', 'Kontroll 1: lugemine ja rääkimine (45 minutit)', 'Kontrollis on kaks osaoskust. Lugemine (25 minutit): üks arvamusartikkel ja kaks ülesannet ilma sõnaraamatuta, 16 punkti. Rääkimine (umbes 15 minutit): üheminutiline sõnavõtt pärast kahte minutit ettevalmistust ja arutelu märksõnakaartidega, 12 punkti. Kokku 28 punkti. Harno: sooritatud alates 60 % (vähemalt 17 punkti) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20 punkti), meie tunnistus alates 80 % (23 punkti) — see on sisemine lävi.'),
      PART('005_p_rpart', 'R', { minutes: 25, points: 16, tasks: 2, note: 'Artikkel umbes 520 sõna: osa 1 valikvastused (8 punkti), osa 2 väide ja lõik (8 punkti). Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      B.reading('005_p_read', 'Lugemine: arvamusartikkel.', 'Loe artiklit (umbes 10 minutit). Seejärel tee osad 1 ja 2. Sõnaraamatut ei kasutata.', 'Ajapuudus – meie aja haigus?', [
        '(A) Kui küsida inimestelt, mis on nende igapäevaelu suurim mure, vastavad paljud lühidalt: aega ei ole. Kuhu see aeg siis kaob? Statistikaamet uurib seda iga kümne aasta tagant: tuhanded inimesed peavad päevikut, kuhu nad märgivad kõik oma tegevused. Uuringu keskmine tööaeg tundub üllatavalt lühike, kuid selles on arvestatud kõiki päevi ja kõiki inimesi alates kümnendast eluaastast, ka õpilasi, pensionäre, nädalavahetusi ja puhkusi. Täiskohaga töötaja tööpäev on muidugi palju pikem. Seepärast ei tasu keskmist oma nädalaga otse võrrelda: see näitab pigem, kuidas muutub kogu ühiskond, kui seda, kuidas elab üks konkreetne inimene.',
        '(B) Huvitav on see, et kodus kulub meil praegu vähem aega kui varem. Kakskümmend aastat tagasi kulus söögitegemisele peaaegu poole rohkem aega kui praegu, ning pesu pesemine ja triikimine võtavad nüüd vaid mõne minuti päevas. Abiks on olnud poolvalmistoidud, toidukullerid ja kodutehnika. Ka vaba aega on kahekümne aastaga juurde tulnud. Probleem ei ole seega ainult aja hulgas, vaid selles, kuidas me oma aega kasutame ja tajume.',
        '(C) Üks põhjus on ekraanid. Teadlased on aastaid mõõtnud, kui kaua inimesed ühele aknale või rakendusele keskenduvad. Selgus, et see aeg on järjest lühenenud: varem mõni minut, nüüd sageli alla minuti. Iga hüpe võtab vaid hetke, kuid päeva peale kogunevad need tundideks. Paljud ei märkagi seda, sest telefon on alati käepärast. Ka töö juures katkestavad meid pidevalt uued teated, nii et keskendumiseks jääb vähe aega. Õhtul tundub, et vaba aega ei olnudki, sest see kadus märkamatult väikeste tükkidena.',
        '(D) Teine põhjus on see, et me tahame liiga palju korraga. Lapsed käivad kolmes trennis, täiskasvanud õpivad keeli ja jõusaalis tuleb käia vähemalt kolm korda nädalas. Paljud planeerivad oma nädalavahetuse sama tihedaks kui tööpäeva: laupäeva hommikul turg, päeval remont, õhtul külalised. Nii muutub puhkus järjekordseks ülesandeks, mille saab nimekirjast maha tõmmata. Ka lastel on nädal sageli nii täis, et nad ei teagi enam, mis tunne on igavleda. Keegi ei plaani seda meelega: iga trenn ja kursus tundub eraldi võttes mõistlik. Täiskasvanud ei julge sageli öelda „ei”, kui neid kutsutakse veel ühte kohta, sest nad kardavad kedagi solvata. Alles nädala lõpus selgub, et kõik need head asjad kokku ei jäta enam ruumi puhkusele.',
        '(E) Mida siis teha? Minu arvates tasub alustada väikestest muudatustest. Esiteks võiks iga nädal jätta ühe õhtu täiesti tühjaks. Teiseks tasub telefon õhtul teise tuppa jätta. Kolmandaks on kasulik paar korda aastas üle vaadata, millised kohustused on päriselt olulised ja millest võiks loobuda. Abiks on ka see, kui pere lepib kokku, kes mille eest vastutab, nii et kõik kohustused ei jää ühe inimese kanda. Töökohtades võiks kokku leppida, et õhtul saadetud kiri võib oodata hommikuni. Seadus on siin töötaja poolel: töötajal peab iga päev jääma piisavalt pikk järjestikune puhkeaeg.',
        '(F) Aeglasem elu ei tähenda laiskust. Vastupidi, puhanud inimene teeb tööl vähem vigu ja suudab paremini keskenduda. Puhkus ei ole tasu, mille peab enne välja teenima, vaid töö ja elu loomulik osa, nagu toit või uni. Kõige raskem on minu kogemuse järgi esimene samm: lubada endale, et mõnikord ei pea midagi tegema. Kes on seda korra proovinud, ütleb sageli, et tühi õhtu ei ole kaotatud aeg. Ajapuudus ei ole haigus, mis tuleb väljastpoolt. Suure osa sellest loome ise ja seepärast saame selle ka ise ravida.',
        'Allikas: KeeleSepp õppetekst (Statistikaameti ajakasutuse uuringu põhjal, arvud üldistatud).',
      ].join('\n\n'), []),
      why(B.choice('005_p_mc', 'Osa 1: vali õige vastus (8 punkti).', 'Vali artikli põhjal õige vastus.', [
        ['Mis on artikli järgi paljude inimeste suurim mure?', 'et neil ei jätku aega', 'et töönädal on liiga pikk', 'et poodides on pikad järjekorrad', 'et lapsed käivad liiga paljudes trennides'],
        ['Mida näitab ajakasutuse uuring kodutööde kohta?', 'Neile kulub vähem aega kui kakskümmend aastat tagasi.', 'Neile kulub rohkem aega kui kakskümmend aastat tagasi.', 'Kodutööde aeg ei ole kahekümne aastaga muutunud.', 'Kodutöid teevad nüüd peamiselt mehed.'],
        ['Miks tundub ekraani kasutajale õhtul, et vaba aega ei olnud?', 'Lühikesed hetked ekraani ees kogunevad tundideks.', 'Ta peab õhtul töökirjadele vastama.', 'Iga rakendus võtab umbes tunni.', 'Ta kasutab ekraane ainult õhtuti.'],
        ['Mida tähendab lause „Puhkus muutub järjekordseks ülesandeks”?', 'Ka vaba aeg planeeritakse liiga täis.', 'Inimesed töötavad ka puhkuse ajal.', 'Puhkusel tuleb teha palju kodutöid.', 'Puhkus tundub inimestele liiga igav.'],
        ['Milline järgmistest EI OLE autori soovitus?', 'loobuda trennidest täielikult', 'jätta üks õhtu nädalas tühjaks', 'jätta telefon õhtul teise tuppa', 'vaadata kohustused aeg-ajalt üle'],
        ['Miks ei tasu autori arvates uuringu keskmist tööaega oma nädalaga otse võrrelda?', 'Keskmine näitab kogu ühiskonda, mitte üht inimest.', 'Uuringus osalesid ainult pensionärid.', 'Uuring tehti liiga ammu.', 'Täiskohaga töötajad ei pidanud päevikut.'],
        ['Kuidas suhtub autor puhkusesse?', 'Puhkus on elu loomulik osa, mitte tasu.', 'Puhkuse peab enne välja teenima.', 'Puhkus on laiskuse märk.', 'Puhkust vajavad eelkõige lapsed.'],
        ['Mis on artikli peamine mõte?', 'Ajapuudus sõltub sellest, kuidas me aega kasutame.', 'Eesti inimesed töötavad teistest rohkem.', 'Telefoni ei tohiks üldse kasutada.', 'Laiskus on tänapäeval suur probleem.'],
      ], 'full', 'g_read'), [
        'Lõik A: paljud vastavad „aega ei ole”.',
        'Lõik B: kodus kulub „vähem aega kui varem”.',
        'Lõik C: „Iga hüpe võtab vaid hetke, kuid päeva peale kogunevad need tundideks.”',
        'Lõik D: nädalavahetus planeeritakse „sama tihedaks kui tööpäev”.',
        'Lõik E soovitab tühja õhtut, telefoni teise tuppa ja kohustuste ülevaatust; trennidest täielikult loobuda ei soovita.',
        'Lõik A: keskmine „näitab pigem, kuidas muutub kogu ühiskond, kui seda, kuidas elab üks konkreetne inimene”.',
        'Lõik F: „Puhkus ei ole tasu, mille peab enne välja teenima, vaid töö ja elu loomulik osa.”',
        'Lõigud B ja F: probleem on selles, „kuidas me oma aega kasutame”; „suure osa sellest loome ise”.',
      ]),
      why(B.gaps('005_p_parab', 'Osa 2: väide ja lõik (8 punkti).', 'Loe väiteid 1–8. Kirjuta lünka artikli lõigu täht (A–F). Ühte lõiku võib sobida kaks väidet.', [
        '1. Varem võttis igapäevane majapidamine rohkem aega. — lõik [B]',
        '2. Vaba aeg kaob väikeste tükkidena. — lõik [C]',
        '3. Puhanud töötaja teeb oma tööd paremini. — lõik [F]',
        '4. Uuringu keskmine tööaeg on lühike, sest arvestatud on kõiki päevi ja inimesi. — lõik [A]',
        '5. Inimesed tahavad vabal ajal liiga palju jõuda. — lõik [D]',
        '6. Muutusi tasub alustada väikestest sammudest. — lõik [E]',
        '7. Kõige raskem on lubada endale tegevusetust. — lõik [F]',
        '8. Tihe graafik on ka lastel. — lõik [D]',
      ], '', 'full', 'g_read'), [
        'Lõik B: söögitegemisele kulus varem „peaaegu poole rohkem aega”, pesule kulub nüüd „vaid mõne minuti”.',
        'Lõik C: aeg „kadus märkamatult väikeste tükkidena”.',
        'Lõik F: „puhanud inimene teeb tööl vähem vigu”.',
        'Lõik A: arvestatud on „kõiki päevi ja kõiki inimesi”.',
        'Lõik D: „me tahame liiga palju korraga”.',
        'Lõik E: „tasub alustada väikestest muudatustest”.',
        'Lõik F: „Kõige raskem … on esimene samm: lubada endale, et mõnikord ei pea midagi tegema.”',
        'Lõik D: „Ka lastel on nädal sageli nii täis …”',
      ]),
      PART('005_t_spart', 'S', { minutes: 15, points: 12, tasks: 2, note: 'Sõnavõtt (2 minutit ettevalmistust, 1 minut kõnet) ja arutelu märksõnakaartidega (kuni 4 minutit): hindamisjuhendi 6 rida × 0–2 = 12 toorpunkti.' }),
      teach(withInstruction(B.examiner('005_t_mono', 'aeg, töö, kodu ja õppimine', [
        'Mis võtab sinu nädalas kõige rohkem aega ja miks?',
        'Kas töökirjadele peaks vastama ka õhtul ja nädalavahetusel?',
        'Kumb on sinu arvates parem: viis lühemat või neli pikemat tööpäeva nädalas?',
        'Kuidas jagatakse kodutöid sinu peres ja kas see on õiglane?',
        'Millal on sul aega eesti keelt õppida ja mis seda takistab?',
        'Mida peaks tööandja tegema, et töötajatel oleks rohkem aega perele?',
      ], 'B2', [60, 180]), 'Väide: „Ajapuudus on meie enda valik.” Mõtle 2 minutit (märkmeid võib teha) ja räägi 1 minut: kas oled nõus? Valmis fraase ei ole. Siis vastad eksamineerija küsimustele.'),
      'Mooduli paralleelne lõpuülesanne: samad tingimused nagu mooduli külmas alguses tunnis b1b2-001 (2 minutit mõtlemiseks, 1 minut kõneks, fraase ei ole), uus teema. Võrdle külma alguse märkmetega: seisukoht esimeses lauses, põhjus ja näide, vastuargument, sillad, korduvad vead. Ütle õppijale üks konkreetne areng ja üks järgmine samm. Pärast kõnet küsi 2–3 küsimust nimekirjast (kuni 4 minutit) ja esita ühele vastusele vastuargument, millele õpilane viisakalt vastab. Varasemast (≈ 20 %): moodul 1 on kursuse esimene, varasemaid B2-mooduleid ei ole — kordamine tuleb B1 lõpust ja tundidest 001–004: lugemisartiklis on mooduli sõnad (julgema, solvama, vastutama, kokku leppima), kaartidel tingiv kõneviis ja sidesõnad; küsimused 4–5 kordavad tunde 002 ja 004.'),
      teach(B.rolecards('005_t_cards', 'Rääkimine 2: arutelu märksõnakaartidega (kuni 4 minutit).', 'Teema: kas meie töökohas peaks koosolekul olema telefonid keelatud? Öelge kõigepealt kumbki 30 sekundiga oma arvamus. Siis arutage kaartide ja oma näidetega ning leppige kokku ühine reegel.',
        'Kaart A (poolt): märksõnad, ehita neist ise argument ja too näide. 1) lühem koosolek — keskendumine; 2) kuulamine — austus; 3) vähem vigu — otsused.',
        'Kaart B (vastu): märksõnad, ehita neist ise argument ja too näide. 1) kiire kõne — klient, laps; 2) täiskasvanu — usaldus; 3) kalender — märkmed.',
        ['Minu arvates …', 'Näiteks meie meeskonnas …'], ['Teisalt …', 'Kas võiksime kokku leppida, et …?']),
      'Eksamineerija võtab poole, mida õppija ei valinud. Arutelu keskel too uus asjaolu: „Juht ise kasutab koosolekul telefoni kõige rohkem.” Õppija reageerib ja pakub kompromissi. Hinda: põhjendab näitega, reageerib partnerile, jõuab kokkuleppele.'),
      B.rubric('005_t_rubric', 'Rääkimise punktid ja kontrolli tulemus.', 'Eksamineerija hindab iga rida 0–2 punkti, kokku 12. Tulemus: lugemine … / 16 + rääkimine … / 12 = … / 28. Harno: sooritatud alates 60 % (17/28) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (20/28), tunnistus alates 80 % (23/28) — sisemine lävi.', [
        'Sõnavõtt: seisukoht esimeses lauses, põhjus ja näide (0–2)',
        'Sõnavõtt: vastuargument ja vastus sellele (0–2)',
        'Arutelu: põhjendab näitega ja reageerib partnerile (0–2)',
        'Arutelu: pakub kompromissi ja jõuab ühise reeglini (0–2)',
        'Sõnavara: täpne ja mitmekesine, sillad (seetõttu, samas, kuigi) (0–2)',
        'Grammatika ja ladusus: vead ei sega mõistmist, tempo on ühtlane (0–2)',
      ]),
      hide(why(B.table('005_p_para', 'Osa 2: väide ja lõik (8 punkti).', 'Loe väiteid 1–8. Kirjuta, millises artikli lõigus (A–F) see mõte on. Ühte lõiku võib sobida kaks väidet.', 'Väide, Lõik', [
        '1. Varem võttis igapäevane majapidamine rohkem aega. | [B]',
        '2. Vaba aeg kaob väikeste tükkidena. | [C]',
        '3. Puhanud töötaja teeb oma tööd paremini. | [F]',
        '4. Uuringu keskmine tööaeg on lühike, sest arvestatud on kõiki päevi ja inimesi. | [A]',
        '5. Inimesed tahavad vabal ajal liiga palju jõuda. | [D]',
        '6. Muutusi tasub alustada väikestest sammudest. | [E]',
        '7. Kõige raskem on lubada endale tegevusetust. | [F]',
        '8. Tihe graafik on ka lastel. | [D]',
      ], 'g_read'), [
        'Lõik B: söögitegemisele kulus varem „peaaegu poole rohkem aega”, pesule kulub nüüd „vaid mõne minuti”.',
        'Lõik C: aeg „kadus märkamatult väikeste tükkidena”.',
        'Lõik F: „puhanud inimene teeb tööl vähem vigu”.',
        'Lõik A: arvestatud on „kõiki päevi ja kõiki inimesi”.',
        'Lõik D: „me tahame liiga palju korraga”.',
        'Lõik E: „tasub alustada väikestest muudatustest”.',
        'Lõik F: „Kõige raskem … on esimene samm: lubada endale, et mõnikord ei pea midagi tegema.”',
        'Lõik D: „Ka lastel on nädal sageli nii täis …”',
      ]), 'v6 G20: a part\'s points equal its items and a table is not counted — the same 8 statements are the gaps 005_p_parab'),
      hide(B.vocab('005_d_vocab', 'Mooduli 1 põhisõnad', ['kõigepealt — сначала', 'seejärel — затем', 'kuigi — хотя', 'kuna — так как', 'võrreldes — по сравнению', 'samas — однако, в то же время', 'seetõttu — поэтому', 'korda nädalas — раз в неделю', 'aeg-ajalt — время от времени', 'pingeline — напряжённый'], '2'), CUT_CONTROL),
      hide(why(B.reading('005_d_read', 'Lugemisosa.', 'Loe tekst ja vasta. Mõned küsimused nõuavad järeldust.', 'Aeglane elu linnas',
        'Viimastel aastatel räägitakse üha sagedamini aeglasest elust. Selle liikumise mõte on lihtne: me ei pea kogu aeg kiirustama. Aeglase elu pooldajad soovitavad teha korraga ainult üht asja, süüa rahulikult laua taga ja veeta rohkem aega looduses. Tallinnas elav Anneli otsustas proovida aeglast elu terve kuu. Kõigepealt kustutas ta telefonist sotsiaalmeedia rakendused. Seejärel hakkas ta tööle sõitma jalgrattaga, kuigi see võttis bussiga võrreldes kümme minutit kauem aega. Õhtuti ei vaadanud ta enam telerit, vaid luges raamatuid või kohtus sõpradega.\n\nEsimene nädal oli raske. Anneli tundis, et jääb millestki ilma, ja haaras harjumusest pidevalt telefoni järele. Teisel nädalal muutus olukord paremaks. Ta märkas, et magab sügavamalt ja ärkab puhanumana. Tööl suutis ta paremini keskenduda, sest ei vaadanud iga paari minuti tagant teateid. Kuu lõpuks oli Anneli lugenud viis raamatut, kuigi varem luges ta aastas vaid kaks-kolm.\n\nSamas ütleb Anneli, et kõike ta ei jätka. Sotsiaalmeedia on talle vajalik tööks ja sõpradega suhtlemiseks. Nüüd kasutab ta seda aga ainult kaks korda päevas kindlal ajal. Jalgrattaga sõidab ta edasi, välja arvatud vihmaste päevadel. Anneli arvates ei tähenda aeglane elu vähem tööd, vaid teadlikumaid valikuid. Tema eeskujul proovis aeglast elu ka kaks kolleegi. Üks neist loobus juba teisel päeval, teine aga jätkab siiani ja on sellega väga rahul.\n\nPsühholoogid kiidavad selliseid katseid, kuid hoiatavad liiga suurte lubaduste eest. Kui inimene muudab korraga kõike, väsib ta kiiresti ja loobub. Palju targem on alustada ühest väikesest harjumusest, näiteks õhtusest jalutuskäigust ilma telefonita, ja lisada uusi alles siis, kui esimene on muutunud loomulikuks. Nii jääb muutus püsima ka pärast katse lõppu.',
        [['Mis on aeglase elu põhimõte?', 'me ei pea kogu aeg kiirustama'], ['Mida tegi Anneli kõigepealt?', 'kustutas sotsiaalmeedia rakendused'], ['Miks oli esimene nädal raske?', 'tundis, et jääb millestki ilma'], ['Mis muutus teisel nädalal?', 'magas sügavamalt, keskendus paremini'], ['Mitu raamatut luges ta kuu jooksul?', 'viis|5'], ['Miks ta sotsiaalmeediat täiesti ei jäta?', 'see on vajalik tööks ja suhtlemiseks'], ['Mida tähendab Anneli arvates aeglane elu?', 'teadlikumaid valikuid'], ['Miks hoiatavad psühholoogid liiga suurte lubaduste eest?', 'inimene väsib kiiresti ja loobub|kui muuta kõike korraga, ei jaksa']]), OLD_WHY['005_d_read']), CUT_CONTROL),
      hide(why(B.gaps('005_d_gram', 'Kümme grammatikapunkti.', 'Kirjuta sulgudes olev sõna õiges vormis.', ['Eile [sõitsin] (sõitma) tööle rattaga.', 'Ma käin [kaks korda] (kaks kord) nädalas ujumas.', '[Laupäeviti] (laupäev) magan kauem.', 'Ma olen Tallinnas elanud [viis aastat] (viis aasta).', 'Rattaga võtab tee [kauem] (kaua) aega.', 'See oli kuu [kõige raskem] (raske) nädal.', 'Ta ütles, et [loeb] (lugema) nüüd rohkem.', 'Võrreldes [bussiga] (buss) on ratas tervislikum.', 'Kui mul oleks aega, [loeksin] (lugema) rohkem.', 'Telefoni [kasutatakse] (kasutama) liiga palju.']), OLD_WHY['005_d_gram']), CUT_CONTROL),
      hide(why(B.wordorder('005_d_order', 'Sõnajärg.', 'Pane laused kokku.', ['Õhtuti loeb Anneli nüüd raamatuid.', 'Esimesel nädalal haaras ta sageli telefoni järele.', 'Kuu lõpuks oli ta lugenud viis raamatut.', 'Vihmastel päevadel sõidab ta bussiga.', 'Nüüd kasutab ta sotsiaalmeediat kaks korda päevas.', 'Kuigi esimene nädal oli raske, ei andnud ta alla.', 'Võrreldes eelmise kuuga magab Anneli nüüd paremini.', 'Hommikuti joob ta kohvi ilma telefonita.', 'Nädalavahetusel käib ta perega metsas jalutamas.', 'Seetõttu on tal rohkem aega iseendale.']), OLD_WHY['005_d_order']), CUT_CONTROL),
      hide(B.translation('005_d_tr', 'Tõlgi eesti keelde.', 'Kirjuta loomulik eestikeelne lause.', ['Сначала она удалила приложения.', 'Хотя первая неделя была трудной, она не сдалась.', 'По сравнению с автобусом велосипед медленнее.', 'Теперь она пользуется соцсетями два раза в день.', 'Если бы у меня было время, я бы читал больше.', 'По выходным она гуляет в лесу.', 'Самое трудное — не брать телефон по утрам.', 'Так как она ездит на велосипеде, она реже болеет.', 'Через месяц она прочитала пять книг.', 'Медленная жизнь означает осознанный выбор.']), CUT_CONTROL),
      hide(B.speaking('005_d_mono', 'Monoloog 2–3 minutit.', 'Kas sina tahaksid elada aeglasemalt? Räägi ilma tekstita.', ['Milline on sinu elutempo praegu?', 'Mida muudaksid ja miks?', 'Mis takistab?'], [120, 180]), CUT_CONTROL),
      hide(B.writing('005_d_write', 'Kordamise tekst.', 'Kirjuta 6–8 lauset: üks kuu ilma millegita (telefon, auto, kohv…). Mis muutuks?', [6, 8], ['kõigepealt', 'kuigi', 'võrreldes', 'seetõttu'], 3), CUT_CONTROL),
      hide(why(B.errorfix('005_d_fix', 'Paranda viga.', 'Kirjuta lause õigesti.', [['Kuigi oli raske, aga ta jätkas.', 'Kuigi oli raske, jätkas ta. | Kuigi oli raske, ta jätkas.'], ['Ta sõidab rattaga kolm korda nädalal.', 'Ta sõidab rattaga kolm korda nädalas.'], ['Võrreldes buss on ratas aeglasem.', 'Võrreldes bussiga on ratas aeglasem.'], ['Õhtuti loeb ta raamatud.', 'Õhtuti loeb ta raamatuid.'], ['See oli kõige raskem nädal kuus.', 'See oli kuu kõige raskem nädal.'], ['Kuu lõpuks ta oli lugenud viis raamatut.', 'Kuu lõpuks oli ta lugenud viis raamatut.'], ['Ta kustutas telefonist kõik rakendusi.', 'Ta kustutas telefonist kõik rakendused.'], ['Vihmasel päeval ta sõidab bussiga tööle.', 'Vihmasel päeval sõidab ta bussiga tööle.'], ['Nüüd ta kasutab sotsiaalmeedia ainult õhtul.', 'Nüüd kasutab ta sotsiaalmeediat ainult õhtul.'], ['Aeglane elu tähendab teadlikud valikud.', 'Aeglane elu tähendab teadlikke valikuid.']]), OLD_WHY['005_d_fix']), CUT_CONTROL),
    ],
    practice: [
      hide(B.tip('005_p_how', 'Kontrolltöö: lugemine ja kuulamine (eksami vormis)', 'See leht on nagu Harno eksami lugemise ja kuulamise osa. Lugemises on neli osa, kuulamises kolm. Teateid loeb õpetaja üks kord, intervjuud kaks korda. Tee kõik ilma sõnaraamatuta.', 'full'), CUT_CONTROL),
      hide(why(B.cloze('005_p_cloze', 'Osa 3: vali lünka sobiv vorm (9 punkti).', 'Igas lüngas on neli valikut. Vali õige.', 'Minu uus hommik', [
        'Veel aasta tagasi algas minu hommik alati ühtemoodi. Äratuskell helises {*kell kuus|kell kuuel|kella kuus|kuus kell} ja ma haarasin kohe telefoni. Enne kui ma {*jõudsin|jõuan|jõudma|jõudnud} hambad pesta, olin lugenud kõik uudised. Tööle jõudsin tavaliselt väsinuna, {*kuigi|sest|nii et|kuna} olin maganud kaheksa tundi.',
        'Ühel päeval otsustasin midagi muuta. Nüüd jätan telefoni õhtul {*kööki|köögis|köögist|köök} ja loen enne magamaminekut raamatut. Hommikuti käin {*kaks korda|kaks kord|kahte korda|kahe korra} nädalas jooksmas. Tööle sõidan {*rattaga|ratas|rattas|rattale}, kui ilm lubab.',
        'Võrreldes eelmise aastaga olen palju {*rahulikum|rahulik|rahulikem|kõige rahulikum}. {*Esmaspäeviti|Esmaspäev|Esmaspäeva|Esmaspäevani} on mul endiselt kiire, aga isegi siis leian hommikul viisteist minutit kohvi jaoks. Kolleeg ütles hiljuti, et ma näen nüüd {*värskem|värske|värskeim|värskemalt} välja kui varem.',
      ].join('\n\n')), OLD_WHY['005_p_cloze']), CUT_CONTROL),
      hide(why(B.gaps('005_p_bank', 'Osa 4: vali lause (6 punkti).', 'Vali igasse lünka sobiv lause. Üks lause jääb üle.', [
        'Uus kolleeg Marek tuli meie meeskonda kevadel. [Esimestel nädalatel jäi ta iga päev tööle hiljaks.]',
        'Ta elas linnast väljas ja sõitis bussiga, mis oli tihti täis. [Ühel hommikul rääkis ta oma murest juhile.]',
        'Juht ei olnud vihane. [Ta pakkus Marekule paindlikku tööaega.]',
        'Nüüd alustab Marek tööd kell kümme ja lõpetab kell kuus. [Nii väldib ta hommikust tipptundi.]',
        'Kaks päeva nädalas töötab ta kodus. [Neil päevadel jõuab ta ka lapsega trenni minna.]',
        'Marek ütleb, et tema töö on nüüd parem kui varem. [Ta ei pea enam kiirustama ja teeb vähem vigu.]',
      ], ['Esimestel nädalatel jäi ta iga päev tööle hiljaks.', 'Ühel hommikul rääkis ta oma murest juhile.', 'Ta pakkus Marekule paindlikku tööaega.', 'Nii väldib ta hommikust tipptundi.', 'Neil päevadel jõuab ta ka lapsega trenni minna.', 'Ta ei pea enam kiirustama ja teeb vähem vigu.', 'Seepärast otsustas ta töölt lahkuda.'], 'full', 'g_read'), OLD_WHY['005_p_bank']), CUT_CONTROL),
      hide(why(B.errorfix('005_p_fix', 'Leia ja paranda viga.', 'Kirjuta lause õigesti.', [['Pärast ujumist ma joon alati kuuma tee.', 'Pärast ujumist ma joon alati kuuma teed. | Pärast ujumist joon ma alati kuuma teed.'], ['Ma käin kolm korda nädalal ujumas.', 'Ma käin kolm korda nädalas ujumas.'], ['Laupäev on rohkem rahulik kui reede.', 'Laupäev on rahulikum kui reede.'], ['Kuigi sadas vihma, aga ma läksin jalgsi.', 'Kuigi sadas vihma, läksin jalgsi. | Kuigi sadas vihma, läksin ma jalgsi. | Kuigi sadas vihma, ma läksin jalgsi.'], ['Ma olen siin elanud kaks aastat tagasi.', 'Ma olen siin elanud kaks aastat. | Ma olen siin elanud juba kaks aastat.'], ['Võrreldes minu vend olen ma pikem.', 'Võrreldes oma vennaga olen ma pikem. | Võrreldes minu vennaga olen ma pikem.'], ['Me kohtume aeg-ajalt kohvikus nädalavahetusel ja räägime palju.', 'Me kohtume nädalavahetusel aeg-ajalt kohvikus ja räägime palju. | Aeg-ajalt kohtume me nädalavahetusel kohvikus ja räägime palju.'], ['Kuna rong hilines, ma jäin koosolekule hiljaks.', 'Kuna rong hilines, jäin ma koosolekule hiljaks. | Kuna rong hilines, jäin koosolekule hiljaks.'], ['See on minu kõige lemmik päev.', 'See on minu lemmikpäev. | See on minu kõige armsam päev.'], ['Ta töötab rohkem tunde kui mina töötan nädalas.', 'Ta töötab nädalas rohkem tunde kui mina.']]), OLD_WHY['005_p_fix']), CUT_CONTROL),
      hide(why(B.transformation('005_p_trans', 'Teisenda.', 'Kirjuta lause antud sõnaga.', [['Ma olin väsinud. Ma läksin trenni.', 'kuigi', 'Kuigi olin väsinud, läksin trenni. | Kuigi ma olin väsinud, läksin trenni. | Kuigi ma olin väsinud, läksin ma trenni.'], ['Buss ei sõitnud. Ma võtsin takso.', 'kuna', 'Kuna buss ei sõitnud, võtsin takso.'], ['Tööpäev on pingeline. Pühapäev on rahulik.', 'samas', 'Tööpäev on pingeline, samas pühapäev on rahulik.'], ['Ma ujun esmaspäeval ja neljapäeval.', 'korda nädalas', 'Ma ujun kaks korda nädalas.'], ['Ratas on aeglasem. Buss on kiirem.', 'võrreldes', 'Võrreldes bussiga on ratas aeglasem.'], ['Ma lõpetan töö. Ma lähen jooksma.', 'kõigepealt … seejärel', 'Kõigepealt lõpetan töö, seejärel lähen jooksma. | Kõigepealt lõpetan ma töö, seejärel lähen jooksma.'], ['Ma loen raamatut.', 'alusta: Õhtuti', 'Õhtuti loen raamatut. | Õhtuti loen ma raamatut.'], ['Päev oli pikk. Ma olin rahul.', 'kuigi', 'Kuigi päev oli pikk, olin rahul. | Kuigi päev oli pikk, olin ma rahul.'], ['Tööpäevad on pingelised. Nädalavahetus on rahulik.', 'keskvõrre + kui', 'Nädalavahetus on rahulikum kui tööpäevad.'], ['Rong hilines. Ma jäin hiljaks.', 'seetõttu', 'Rong hilines, seetõttu jäin hiljaks. | Rong hilines, seetõttu jäin ma hiljaks.']]), OLD_WHY['005_p_trans']), CUT_CONTROL),
      hide(why(B.listening('005_p_notes', 'Kuulamine 1: lühikesed teated (6 punkti).', 'Õpetaja loeb iga teate üks kord. Kirjuta lünka 1–2 sõna.', [
        '1. Head reisijad! Homsest sõidab buss number kaheksa hommikuti iga kümne minuti järel, mitte enam iga veerand tunni järel.',
        '2. Tere, siin hambaarst Mets. Teie aeg on homme kell üheksa, aga palun tulge kümme minutit varem, et täita ankeet.',
        '3. Spordiklubi teatab: laupäevane joogatund jääb ära, sest treener on haige. Pühapäeval toimub tund tavapäraselt.',
        '4. Tähelepanu! Raamatukogu on remondi tõttu kogu järgmise nädala suletud. Raamatuid saab tagastada maja ees olevasse kasti.',
      ], [
        'Buss number kaheksa sõidab hommikuti iga [kümne minuti|10 minuti] järel.',
        'Hambaarsti juurde tuleks tulla kümme minutit [varem].',
        'Enne vastuvõttu tuleb täita [ankeet|ankeeti].',
        'Laupäevane joogatund jääb ära, sest treener on [haige].',
        'Raamatukogu on järgmisel nädalal suletud [remondi] tõttu.',
        'Raamatuid saab tagastada maja ees olevasse [kasti].',
      ]), OLD_WHY['005_p_notes']), CUT_CONTROL),
      hide(why(B.listening('005_p_listen', 'Kuulamine 2: raadiointervjuu (9 punkti).', 'Õpetaja loeb intervjuu kaks korda. Kirjuta lünka 1–2 sõna. Allikas: Statistikaamet, „Andmed paljastavad. Suur ülevaade Eesti inimeste tervislikust ajakasutusest” (17.01.2023).', [
        'Saatejuht: Tere, kuulajad! Täna räägime unest. Stuudios on unearst Merike Kask. Merike, kui palju me tegelikult magame?',
        'Merike: Statistikaameti ajakasutuse uuringu järgi magavad kahekümne viie kuni kuuekümne nelja aastased keskmiselt umbes kaheksa ja pool tundi ööpäevas. Selles on ka uinumise aeg ja päevased uinakud. Uneeksperdid soovitavad täiskasvanule seitse kuni üheksa tundi, nii et keskmiselt on meil magamisega üsna hästi.',
        'Saatejuht: Ja nädalavahetusel?',
        'Merike: Nädalavahetusel aga rütm muutub. Pühapäeviti magatakse uuringu järgi keskmiselt tund ja kümme minutit kauem kui tööpäevadel. Paljud arvavad, et nii saab une tagasi teha, aga see ei ole päris nii. Kui laupäeval ärkad kell kümme, on pühapäeva õhtul raske magama jääda ja esmaspäev algab jälle väsinult.',
        'Saatejuht: Mis on kõige suurem unevaras?',
        'Merike: Kindlasti ekraanid. Telefoni sinine valgus ütleb ajule, et on veel päev. Soovitan panna telefoni käest vähemalt tund aega enne magamaminekut. Ka õhtune töö arvutis on probleem, sest aju ei saa puhata.',
        'Saatejuht: Kas lõunauinak on hea mõte?',
        'Merike: Lühike uinak, umbes kakskümmend minutit, on täiesti normaalne. Pikem uinak võib aga öist und segada.',
        'Saatejuht: Kas kohv on ka probleem?',
        'Merike: Hommikune kohv ei ole. Aga pärast kella kolme tasub kohvi asemel juua vett või taimeteed, sest kofeiin mõjub kehas veel mitu tundi.',
        'Saatejuht: Mida soovitate inimestele, kes töötavad vahetustega?',
        'Merike: Neil on kõige raskem. Oluline on, et magamistuba oleks pime ja vaikne. Pärast öövahetust aitab ka see, kui koduteel kanda päikeseprille. Kui võimalik, ei tohiks vahetused muutuda iga nädal.',
        'Saatejuht: Ja lõpuks üks lihtne nõuanne kõigile?',
        'Merike: Minge magama ja ärgake iga päev samal ajal, ka nädalavahetusel. Juba kahe nädalaga on vahe tunda.',
        'Saatejuht: Suur aitäh, Merike! Järgmisel nädalal räägime sellest, kuidas toit und mõjutab.',
      ], [
        'Saate külaline on [unearst|arst].',
        'Keskmiselt on Eesti inimestel magamisega arsti sõnul üsna [hästi].',
        'Pühapäeviti magatakse keskmiselt tund ja [kümme minutit|10 minutit] kauem kui tööpäevadel.',
        'Pärast pikka und laupäeval on pühapäeva õhtul raske [magama jääda|uinuda].',
        'Kõige suurem unevaras on arsti arvates [ekraanid|telefon].',
        'Telefon tuleks käest panna vähemalt [tund aega|tund] enne magamaminekut.',
        'Pärast kella kolme võiks kohvi asemel juua [vett|taimeteed].',
        'Kofeiin mõjub kehas veel [mitu tundi].',
        'Vahetustega töötaja magamistuba peaks olema pime ja [vaikne].',
      ]), OLD_WHY['005_p_listen']), CUT_CONTROL),
      hide(why(B.truefalse('005_p_tf', 'Kuulamine 3: õige või vale? (10 punkti)', 'Õpetaja loeb intervjuu veel kord. Märgi, kas väide on õige või vale.', [
        ['Soovituslik uneaeg on seitse kuni üheksa tundi.', true], ['Nädalavahetusel saab arsti sõnul une täiesti tagasi teha.', false],
        ['Pikk uni laupäeval võib muuta esmaspäeva raskeks.', true], ['Hommikune kohv segab arsti arvates und.', false],
        ['Telefoni valgus paneb aju arvama, et on päev.', true], ['Vahetustega töötajatel on uneprobleeme vähem kui teistel.', false],
        ['Arst soovitab nädalavahetusel ärgata hiljem kui tööpäeval.', false], ['Järgmine saade räägib toidu mõjust unele.', true],
        ['Kofeiini mõju kestab mitu tundi.', true], ['Arsti meelest aitab une heaks ka kohv enne magamaminekut.', false],
      ], 'full'), OLD_WHY['005_p_tf']), CUT_CONTROL),
      hide(B.examiner('005_p_say', 'minu igapäevaelu, ajakasutus ja keeled', ['Milline on sinu tavaline tööpäev või koolipäev?', 'Mis võtab sinu nädalas kõige rohkem aega ja miks?', 'Kuidas jagatakse kodutöid sinu peres?', 'Mitut keelt sa igapäevaelus kasutad ja kus?', 'Kas töökirjadele peaks vastama ka õhtul ja nädalavahetusel?', 'Kumb on sinu arvates parem: viis lühemat või neli pikemat tööpäeva nädalas?', 'Kuidas erineb elurütm Eestis ja sinu kodumaal?'], 'B2', [60, 180]), CUT_CONTROL),
    ],
    transfer: [
      hide(B.text('005_t_situation', 'Lõpuülesanne (eksami vormis)', 'See leht on nagu Harno eksami kirjutamise ja rääkimise osa. Kohalik raadio teeb saadet „Kuidas me elame?”. Sa kirjutad raadiole ja arutled. Sõnavõtus esitled mooduli tulemust: oma B2-plaani, mille paned enne kirja kaardile „Minu B2-plaan”.'), CUT_CONTROL),
      hide(why(B.reading('005_t_read', 'Loe raadio kutset.', 'Loe ja vasta.', 'Raadio otsib saatekülalisi',
        'Raadio Kodu otsib järgmisesse saatesse kolme inimest, kes on valmis rääkima oma igapäevaelust. Saate teema on „Kuidas me elame 2026. aastal?”. Meid huvitab, milline on teie tavaline nädal, kuidas veedate nädalavahetusi ja mis on viimastel aastatel teie elus muutunud. Eriti ootame inimesi, kes on hiljuti kolinud, vahetanud töökohta või muutnud oma elurütmi.\n\nSaade salvestatakse järgmise kuu esimesel kolmapäeval kell kaksteist meie stuudios Pärnu maanteel. Salvestus kestab umbes nelikümmend minutit ja saade läheb eetrisse sama nädala laupäeval. Kõik saatekülalised saavad tänutäheks kaks kinopiletit. Kui soovite osaleda, kirjutage meile hiljemalt järgmise reede õhtuks. Kirjutage lühidalt, kes te olete, milline on teie elu praegu ja miks olete just teie hea saatekülaline. Valime külalised välja kirjade põhjal ja võtame teiega ühendust telefoni teel. Kui te ei saa stuudiosse tulla, on võimalik anda intervjuu ka telefoni teel.\n\nEelmistes saadetes rääkisid oma elust näiteks noor ema, kes kolis Tartust maale, ja pensionär, kes õppis seitsmekümneaastaselt ujuma. Kuulajad kirjutasid pärast saadet, et just sellised lood annavad julgust ka teistele. Saatejuht ütleb, et kõige huvitavamad on tavalised inimesed, sest nende lugudes tunneb iga kuulaja ennast ära. Seetõttu ei pea te olema kuulus, et saatesse tulla. Piisab sellest, et teil on lugu, mida jagada, ja natuke julgust. Ootame teie kirju!\n\nSaate toimetaja lisab, et kirja võib kirjutada ka lihtsas keeles. Tähtis ei ole täiuslik grammatika, vaid huvitav ja aus lugu. Kui teie emakeel ei ole eesti keel, on see meie jaoks pigem pluss, sest kuulajad tahavad teada, kuidas eri taustaga inimesed Eestis elavad. Kõik kirjad loeb läbi saatejuht ise.',
        [['Miks on saatejuhi arvates tavalised inimesed kõige huvitavamad?', 'nende lugudes tunneb iga kuulaja ennast ära'], ['Mitut inimest raadio otsib?', 'kolme|kolm|3'], ['Keda ootavad nad eriti?', 'inimesi, kes on kolinud, vahetanud tööd või muutnud elurütmi'], ['Millal salvestatakse saade?', 'järgmise kuu esimesel kolmapäeval kell kaksteist'], ['Mida saavad külalised?', 'kaks kinopiletit'], ['Mis on kirja tähtaeg?', 'järgmise reede õhtu'], ['Mida teha, kui ei saa stuudiosse tulla?', 'anda intervjuu telefoni teel']]), OLD_WHY['005_t_read']), CUT_CONTROL),
      hide(B.planning('005_t_plan', 'Enne kirjutamist.', 'Kirjuta märksõnad.', ['Kiri: kes ma olen, mis minu elus muutus, miks see kuulajaid huvitab?', 'Arutlus: kaks argumenti poolt, kaks vastu, näited ja minu seisukoht.']), CUT_CONTROL),
      hide(B.planning('005_t_product', 'Mooduli tulemus: minu B2-plaan.', 'Pane kirja oma plaan. Kasuta mooduli tundide tulemusi: keeleprofiil (tund 1), kursus ja kokkulepe (tund 4).', ['Minu eesmärk: milleks mul B2-taset vaja on ja mis ajaks?', 'Minu tugevus ja nõrkus: mida pean kõige rohkem harjutama?', 'Minu kursus: kus, millal ja kui tihti?', 'Kokkulepe tööandja või perega: aeg, raha, kes mind toetab?', 'Kuidas ma tulemust kontrollin (näiteks proovieksam) ja millal?'], 2), 'module product „Minu B2-plaan”: the plan is written in 001 (cold task notes) and 004 (week plan); the control keeps two skills (v5 §5)'),
      hide(B.letter('005_t_letter', 'Kirjutamine 1: kiri raadiole (umbes 140 sõna).', 'Kirjuta saate toimetajale: kes sa oled, mis sinu igapäevaelus viimasel ajal muutus ja miks see kuulajaid huvitaks.', 'Lugupeetud saate toimetaja!', 'Lugupidamisega', [125, 144]), CUT_CONTROL),
      hide(B.letter('005_t_essay', 'Kirjutamine 2: arutlus (umbes 180 sõna).', 'Kirjuta raadio veebilehele arutlus. Too kaks argumenti poolt ja kaks vastu, igaühele näide, ning lõpus oma seisukoht.', 'Kas nutitelefon võtab meie vaba aja?', 'Kokkuvõttes…', [170, 190]), CUT_CONTROL),
      hide(B.selfcheck('005_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, arutlus 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 60% (30 / 50) ja üheski osas mitte 0 punkti.', 'Ma tean, mida järgmises moodulis harjutada.'], 'Moodul 1 tehtud'), CUT_CONTROL),
    ],
  },
}, {
  'b1b2-001': 'LUGU R→W', 'b1b2-002': 'KUUL L→W', 'b1b2-003': 'AVAS R→S', 'b1b2-004': 'PROB L→S', 'b1b2-005': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
