// B2 course (B1 → B2 roadmap), module 3 „Minevik ja kogemused” (b1b2-011…015), stage B1+.
// Methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, strictModulesV5.json) AND methodology v6
// (docs/METHODOLOGY_V6.md, gates G14–G25, strictModulesV6.json) — the v6 retrofit of 2026-12-01 on the pattern of
// b2/module01.js, b2/module02.js and b2/module11.js … module16.js. On the v3 station engine with the v4 task formats: one
// real communicative outcome a lesson, ONE input, ≤ 5 / 4 / 5 blocks a sheet and ≤ 15 a lesson, a 75-min core in 4 stations.
//   Avasta  (4): station 1 — 011 the module's COLD TASK (a 5-minute opinion in WRITING without help; module 2 measured
//                speaking, module 3 measures writing; its parallel is 015_t_cold), 012–014 the 5-min „Parandatud versioon”
//                of the previous lesson's draft (data.revisionOf, v6 G16); station 2 the words (10 + 3 review words,
//                data.review, v6 G18), one scheme and the ONE input — reading 450–520 words with ≥ 3 inference questions
//                (011, 013) or listening ≈ 3.5 min, 2 voices, 10 items (012, 014).
//   Harjuta (4): the rule box (one L1 line „Vene keeles …”; bold only the forms the form task produces, v6 G15), ONE form
//                task in a coherent text without a bank (the hint is the dictionary form, never the answer), the
//                pronunciation corner („Hääldusnurk”, 5 min, one focus: 011 vowel length söödi / sõi, 012 õ and ö in nature
//                words, 013 the pause before the kui-clause, 014 shadowing the radio guest) and the 10-min DRAFT of the home
//                text in class (v6 G16). The second form task and the register table went to the Harjuta practice engine.
//   Kasuta  (5): the main task — four types, one each (v6 G17): 011 interview (a radio journalist, hidden information),
//                012 phone (a call to the hike leader, hidden information), 013 mediation (explain 1991 to a child, hidden
//                information), 014 debate (keyword cards) — each with an „Abikaart” and a „Lisaväljakutse” (data.support /
//                data.stretch, v6 G24); the EXIT 30 s of speech (v6 G14); the self-check with 3 criteria rated 0–1–2 and
//                one own sentence; the home text (finish the draft, ~140 / ~180 words, „Harjuta → moodul 3”); the analytic
//                Harno B2 rubric with a borderline sample.
//   011 project „Mis oli sinu lapsepõlve pühadelaual?”   family   reading „Peolaud räägib, kes me oleme”   impersonal past (söödi, tehti)   interview
//   012 infogap „Kas sa oled kunagi rabas käinud?”       nature   radio talk with a hike guide, 2 voices   experience as an argument       phone
//   013 case    „Teletorn, 21. august 1991 …”            culture  reading „Neli päeva, mis muutsid kõike”  order of events (selleks ajaks …) mediation
//   014 debate  „Viga, millest ma õppisin”               money    radio talk on a phone scam, 2 voices     past conditional (oleksin pidanud) debate
//   015 exam    Kontroll 3: one sheet, 45 min, reading + writing (module 2: listening + speaking): reading 18 points (the
//               cloze is the new 015_p_clozeb: 6 gaps from module 3 + 2 from modules 1–2, ≈ 20 % earlier material),
//               writing 18 points = the true parallel of the cold task 015_t_cold (its rubric 015_t_coldrubric, 3 rows ×
//               0–2 = 6) + the letter (12-point rubric); thresholds named one way, „ükski osa ei tohi olla 0 punkti”.
// Real network (v6 G25): the link tasks 012_t_reply (a real trail on loodusegakoos.ee) and 013_t_explain (teletorn.ee, the
// ERR archive; also the media log „Minu eesti keele võrgustik”), the peer exchange 014_t_story (a classmate answers the
// opinion). Texts are adapted learning texts without exact statistics („KeeleSepp õppetekst”, owner 2026-11-25); no story
// cast, no dictation, no „Kas teadsid?”.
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
const WORDS_HOME = 'Tunni sõnad: Sõnavara → Teemad → Moodul 3. Kui teema on läbitud, kordad sõnu „Harjuta” all.';
// a learner who cannot record (no quiet room, no smartphone) says the talk at the start of the next lesson
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// the home voice message of v5 (§3): one line at the end of the home writing (a learner who cannot record says it in class)
const VOICE_HOME = 'Salvesta ka 1-minutiline häälsõnum samal teemal.';

// ---- v6 helpers (the same mechanisms as b2/module01.js, b2/module02.js and b2/module11.js … b2/module16.js) ---------
// the purpose line is the teacher's (data.purpose), not part of the printed instruction (v6 G22: B2 instruction ≤ 25 words)
const purpose = (b, text) => ({ ...b, data: { ...b.data, purpose: String(text || '').trim() } });
// G18: the vocab block brings back three old words; they are named on the sheet and used in the lesson
const withReview = (b, review) => ({ ...b, data: { ...b.data, title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review } });
// G17 / G24: the main task of Kasuta — its type, the „Abikaart” (2–3 sentence starters) and the „Lisaväljakutse” line
const mainTask = (b, taskType, support, stretch, tags = {}) => tag({ ...b, data: { ...b.data, taskType, support, stretch } }, { main: true, level: 4, ...tags });
// G16: the 5-min „Parandatud versioon” that opens lessons 012–014 (replaces the warm-up statement, not an extra block)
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
const HARJUTA = 'Harjuta → moodul 3.';

// why a block left the sheet (v5 §4)
const CUT_INPUT = 'second input of the lesson (v5: one input per lesson)';
const CUT_DRILL = 'closed drill / exit gaps → Harjuta (v5 §4: drills off the lesson sheet)';
const CUT_EXTRA = 'extra task (v5: one product task in Kasuta; „Kui aega jääb” is in the teacher plan)';
const CUT_HOME = 'home card / voice task: the home task is the writing on the sheet with its 1-min voice message (v5 §3)';
const CUT_HOOK = 'v5: station 1 is one statement the learner answers at once (5 min); the hook text and the talk merged';
const CUT_A2 = 'A2–B1 grammar drill or sound game: below B2 (audit 2026-11-25), review line in the rule instead';
const CUT_STATS = 'exact statistics (owner 2026-11-25: adapted texts, no exact numbers) and a second input';
const CUT_TIP = '„Kas teadsid?” (v5 §4: cut unless the task uses it)';
const CUT_CONTROL = 'control is one sheet ≤ 10 blocks, reading + writing (v5 §5)';
const CUT_V6_HOOK = 'v6 G16: station 1 of lessons 012–014 is the 5-min „Parandatud versioon” of the previous draft; the warm-up statement is the teacher\'s opening question (teacher page „hook”)';
const CUT_V6_REGISTER = 'v6: Harjuta holds one form task, the pronunciation corner and the 10-min draft in class (G16); the register table goes to the Harjuta practice engine';
const CUT_V6_FORM = 'v5 B2 budget (Harjuta ≤ 4) + v6: one form task in a coherent text, the pronunciation corner and the 10-min draft; the second form task goes to the Harjuta practice engine';
const CUT_V6_PLAN = 'v6 G24: the planning block became the main task\'s „Abikaart” (data.support) and „Lisaväljakutse” (data.stretch)';
const CUT_V6_CLOZE = 'v6 (control ≈ 20 % earlier material): the cloze is the new block 015_p_clozeb with 2 gaps from modules 1–2; this one, its keys and learners\' answers stay unchanged';

// the analytic Harno B2 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors; the teacher's
// note holds a borderline sample with its scoring (the same rubric as modules 1, 2, 17 and 18)
const B2_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on täidetud, adressaat ja toon sobivad, pikkus on ülesande piires; 2 — üks punkt on nõrk või toon kõigub; 1 — kaks punkti on puudu või toon ei sobi adressaadile; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — lõigud, teemalaused ja mitmekesised sidendid, mõte liigub loogiliselt; 2 — lõigud on olemas, kuid sidendid korduvad; 1 — mõtete loetelu ilma lõikudeta; 0 — järjekorrast ei saa aru'],
  ['Sõnavara', '3 — täpne ja mitmekesine, kordusi väldib; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud, sõnad korduvad, tähendus on kohati segane; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — liitlaused ja vormid (käänded, mineviku ajad, tingiv kõneviis, sõnajärg) on enamasti õiged; 2 — vigu on, kuid need ei takista mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
// short: the one-line descriptors (the same four criteria), where the full ones would leave the self-check alone on a page
const B2_WRITING_SHORT = ['3 kõik punktid, sobiv toon · 2 üks nõrk koht · 1 kaks puudu · 0 ei vasta', '3 lõigud ja mitmekesised sidendid · 2 sidendid korduvad · 1 loetelu · 0 segane', '3 täpne ja mitmekesine · 2 mõni kordus · 1 piiratud · 0 ei kanna sisu', '3 vead ei sega · 2 vead ei takista · 1 takistavad kohati · 0 takistavad pidevalt'];
const writingRubric = (id, title, sample, short = false) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno B2): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Sama juhendiga kontrollid oma teksti enne saatmist.', criteria: B2_WRITING.map(([name, hint], i) => ({ name, max: 3, hint: short ? B2_WRITING_SHORT[i] : hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// a home text is written at home: fewer lines on the sheet, so the sheet ends on a full page
const homeLines = (b, lines) => ({ ...b, data: { ...b.data, lines } });
// an exam part header of the control
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });

export const MODULE = { id: 'b1b2-module-03', course: 'b2', title: 'Minevik ja kogemused', level: 'B1+', design: 'v3-stations', template: 'v4' };

// the explanations of the hidden blocks (the v4 EXPLAIN map), kept for the Harjuta practice engine
const OLD_WHY = {
  // 011
  '011_d_read': [
    '1. lõik: talupojad „ei võtnud seda kohe omaks”, alguses kasvatati kartulit mõisates.',
    '1. lõik: põldudele levis kartul „alles pärast seda, kui tsaarivalitsus oli 1840. aastal andnud käsu”.',
    '2. lõik: „kasvatati Eestis inimese kohta rohkem kartulit kui üheski teises riigis”.',
    '2. lõik: „Kümne aastaga on kartulipõllud … peaaegu poole võrra kahanenud.”',
    '3. lõik: 67,5 % sõi „vähem köögivilju, kui soovitatakse” — enamik ei söö piisavalt.',
    '3. lõik: taimetoitlasi oli „natuke rohkem kui kaks aastat varem”.',
  ],
  '011_p_fix': [
    'minema → läksin: ebareeglipärane vorm, mis tuleb meelde jätta.',
    'tegema → ta tegi: i-lihtminevik, ta-vormil ei ole -s-i.',
    'Eitus: ei + -nud kõigis isikutes: ma ei saanud.',
    'sööma → me sõime: tüvi muutub (söö- → sõi-).',
    'tooma → ta tõi: nagu sõi ja jõi.',
    'tulema → ma tulin: i-lihtminevik, ilma -s-ita.',
  ],
  '011_t_model': [
    'Lugu: „Iga laupäeva hommikul tegi vanaema taigna.”',
    'Lugu: „seda, mis aias parajasti kasvas”.',
    'Lugu: „Ma panin sisse liiga palju täidist.”',
    'Lugu: vanaema ütles, „et kõige maitsvamad on just katkised pirukad”.',
    'Lugu: „tegin … pirukaid ja viisin need naabritele”.',
    'Lugu: „Nüüd teen pirukaid igal laupäeval koos tütrega.”',
  ],
  '011_t_exit': [
    'tegema → ta tegi: lõppenud sündmus kindlal ajal (eelmistel jõuludel).',
    'tulema → ma tulin: esimest korda — üks kord minevikus.',
    'Eitus lihtminevikus: ei + -nud: ei söönud.',
  ],
  // 012
  '012_d_sounds': [
    'tuli (lühike l) = пришёл / огонь; tulli (pikk ll) = в огонь; tuuli (pikk uu) = ветров.',
    'jäi (ä) = остался; jõi (õ) = выпил; käi (k) = ходи!',
    'sõi (õ) = съел; sai (a) = получил; või (v) = масло / или.',
    'oli (o) = был; õli (õ) = масло (машинное); ole (e lõpus) = будь!',
    'tõi = принёс (üks); tõid = принесли / ты принёс (+d); sõi = съел (s).',
    'pani (lühike n) = положил; panni (pikk nn) = сковороду / в сковороду; pane (e lõpus) = положи!',
  ],
  '012_d_radio': [
    'Rein: „Alustage lühikesest rajast.”',
    'Rein: „Mina käisin esimest korda rabas koolipoisina.” (kindel aeg → lihtminevik)',
    'Rein: „Soomaa on rahvuspark aastast 1993.”',
    'Rein: „üleujutust kutsutakse viiendaks aastaajaks”.',
    'Rein: Lahemaa „oli Nõukogude Liidu esimene rahvuspark”.',
    'Rein: „Telkida ja lõket teha tuleb aga selleks tähistatud kohas.”',
    'Rein: „Olen kord ise eksinud … Sellest ajast saadik võtan alati kaasa paberkaardi.”',
    'Rein: „Puukentsefaliidi vastu saab vaktsineerida.”',
  ],
  '012_t_exit': [
    'Kindel aeg (eelmisel talvel) → lihtminevik: nägin.',
    'Kogemus, mida veel ei ole → täismineviku eitus: ei ole / pole … ujunud.',
    'Kogemuse küsimus ilma ajata → täisminevik: olete … käinud.',
  ],
  // 013
  '013_d_radio': [
    'Raadio: 19. augustil „püüti Moskvas võimu haarata”; hääletus oli 20. augusti õhtul.',
    'Raadio: „Selleks ajaks olid kaitsjad end juba … lukustanud.”',
    'Raadio: „Räägitakse, et nad olid pannud lifti uste vahele tikutoosid.”',
    'Raadio: „Õhtuks oli riigipööre Moskvas läbi kukkunud ja sõdurid lahkusid.”',
    'Raadio: otsus 20. augusti õhtul, langevarjurid „järgmise päeva hommikul”.',
    'Raadio: „telerist näidati terve päeva balletti „Luikede järv””.',
    'Raadio: „Nüüd on 20. august Eestis riigipüha, taasiseseisvumispäev.”',
    'Raadio: „22. augustil tunnustas Island esimese riigina Eesti iseseisvust.”',
  ],
  '013_t_exit': [
    'Rong lahkus enne minu jõudmist → enneminevik: oli … lahkunud.',
    'enne kui + lihtminevik: tulin (mitte „olin tulnud”).',
    'Laua katmine oli enne külaliste tulekut → olime … katnud.',
  ],
  // 014
  '014_d_call': [
    'Kõne algab: „Teile on pakk …” — esimene helistaja ütleb, et on kuller.',
    'Helistaja: „Siin on teie panga turvaosakond.” Päris pank ei küsi telefonis koode.',
    'Helistaja: „Kinnitage see oma PIN-koodiga.” Nii saab petis ligipääsu sinu kontole.',
    'Helistaja: „Kohe helistab teile ka politsei.” Petukõne käib sageli mitmes etapis.',
    'Helistaja: „Ei, siis on juba hilja!” Ametlikul numbril tuleks pettus kohe välja.',
    'Klient: „Ma … helistan ise pangale.” See on õige samm.',
  ],
  '014_t_exit': [
    'Kahetsus: tingiva kõneviisi minevik, ma-vorm: oleksin pidanud.',
    'Palk tuli enne kõnet → enneminevik: olin … saanud.',
    'Sellest ajast saadik (kuni praeguseni) → täisminevik: olen … helistanud.',
  ],
  // 015
  '015_d_line': [
    '1869 on kindel aeg → lihtminevik: toimus.',
    '1947 on kindel aeg → lihtminevik: kõlas.',
    'Laul võeti kavast välja enne kontserti → enneminevik (umbisikuline): oli …',
    '… võetud (olema lihtminevikus + -tud).',
    '2003 on kindel aeg → lihtminevik: kuulutas.',
    'Kestab praeguseni (juba üle 150 aasta) → täisminevik: on toimunud.',
  ],
  '015_d_read': [
    '1. lõik: „ei olnud ma kunagi laulupeol käinud”.',
    '1. lõik: „Olin sellest ainult telerist kuulnud.”',
    '2. lõik: „Selleks ajaks oli rongkäik juba linnast läbi läinud.”',
    '3. lõik: „tõusid kõik püsti”.',
    '3. lõik: „Kolleeg ulatas mulle telefoni, kus oli laulu tekst.”',
    '3. lõik: naine „oli sama laulu laulnud juba 1969. aastal”.',
    '4. lõik: „oleksin pidanud kooriga liituma palju varem”.',
    '4. lõik: „Me õpime sõnu pähe ja proovides räägime ainult eesti keelt.”',
  ],
  '015_d_gram': [
    'Kindel aeg (eelmisel suvel) → lihtminevik: käisin.',
    'Kogemus (kunagi) → täisminevik: oled … käinud.',
    'Rongkäik oli enne meie jõudmist → enneminevik: oli … läbi läinud.',
    'Kindel aeg (siis) ja eitus → ei teadnud.',
    'Kestab praeguseni (juba viis aastat) → täisminevik: on laulnud.',
    'Lapsena = kindel aeg minevikus → lihtminevik: sõime.',
    'Kohad said täis enne kontserdi algust → enneminevik: olid … saanud.',
    'Veel mitte (kuni praeguseni) → täismineviku eitus: pole / ei ole … käinud.',
    'Kahetsus minevikus: oleksime pidanud + ma-tegevusnimi.',
    'enne kui + lihtminevik: kolisin (varasem asi pealauses: olin elanud).',
  ],
  '015_d_link': [
    'Varasem kogemus pealauses (olin näinud) → enne kui + lihtminevik: tulin.',
    'Kõrvallauses enneminevik (olime jõudnud) → pärast seda kui.',
    'Väljak sai täis enne kontserdi algust → selleks ajaks, kui.',
    'Täisminevik (olen käinud) kuni praeguseni → sellest ajast saadik.',
    'Enneminevik „oli … möödas” koos kui-lausega → juba.',
    'Kindel aeg ja lihtminevik (hakkasin) → kolm aastat tagasi.',
  ],
  '015_d_fix': [
    'Kindel aeg (eelmisel suvel) → lihtminevik: käisin, mitte täisminevik.',
    'Kontsert algas enne meie jõudmist → enneminevik: oli … alanud.',
    'Eitus: ei + -nud kõigis isikutes: ei teinud.',
    'Kogemus (kunagi) → täisminevik: oled … käinud.',
    'minema → läksin; ajaväljendi järel tegusõna teisel kohal.',
    'Tingiva kõneviisi minevik, ma-vorm: oleksin pidanud.',
    'Ülikool lõpetati enne tulekut → enneminevik: olin … lõpetanud; tegusõna kõrvallause järel kohe.',
    'küsima → ta küsis: i-lihtminevik.',
  ],
  '015_d_trans': [
    'Kindel aeg (eelmisel aastal) → lihtminevik: kolisime.',
    'Kogemus, mida pole olnud → täismineviku eitus: ei ole / pole … näinud.',
    'Laps jäi magama enne töö lõppu → oli … jäänud.',
    'pärast seda kui + enneminevik: olime söönud.',
    'Kahetsus: oleksin pidanud + ma-tegevusnimi: helistama.',
    'Sellest ajast saadik = kuni praeguseni → täisminevik: olen … laulnud.',
    'Kindel aeg (eelmisel nädalal) → lihtminevik: proovisin.',
    'Rong lahkus enne meie jõudmist → enneminevik: oli … lahkunud.',
  ],
  '015_p_para': [
    'A: „kümned tuhanded lauljad ja tantsijad ning veel rohkem kuulajaid”.',
    'B: „Laulis 878 meest.”',
    'C: „näiteks 1950. aastal olid need ülekaalus”.',
    'D: „võõrad inimesed seisid kõrvuti ja tundsid end ühe perena”.',
    'E: „traditsiooni hoidmine ei ole ainult Eesti enda asi”.',
    'F: „laulusõnad jäävad meelde, sest neid korratakse sadu kordi”.',
    'E: „Kooris laulavad koos ehitaja, õpetaja ja pensionär …”',
    'A: „siin lauldi kunagi koos vanavanematega ja siin laulavad nüüd lapsed”.',
  ],
  '015_p_bank': [
    'Pärast „ei osanud keelt” tuleb näide: ta ei saanud poes küsimusest aru.',
    'Pärast vale vastust poes tuleb otsus: pean keele selgeks saama.',
    'Kursuse juurde sobib õpetaja palve kirjutada iga nädal üks lause.',
    'Sada lauset vihikus → neid lugedes nägi ta, kui palju oli õppinud.',
    'Naabri sünnipäeval rääkis ta terve õhtu eesti keelt.',
    'Uutele tulijatele abiks → nõuanne: kirjuta iga päev üks lause.',
  ],
  '015_p_trans': [
    'Kogemus ilma ajata → täisminevik: olen käinud.',
    'Kontsert algas enne meie jõudmist → enneminevik: oli … alanud.',
    'Kindel aeg (eile) → lihtminevik: läksin.',
    'Kindel aeg (eelmisel kevadel) → lihtminevik: sõitis.',
    'pärast seda kui + enneminevik: olime … õppinud.',
    'Kahetsus: oleksin pidanud + ma-tegevusnimi: liituma.',
  ],
  '015_p_fix': [
    'Kindel aeg (eile) → lihtminevik, mitte täisminevik.',
    'Laul lõppes enne minu jõudmist → enneminevik: oli … lõppenud.',
    'Ajaväljendi järel tegusõna teisel kohal: … aastal toimus.',
    'Tegija pole nimetatud → umbisikuline minevik: ehitati.',
    'Sellest ajast saadik = kuni praeguseni → täisminevik (või olevik).',
    'Tingiva kõneviisi minevik, ma-vorm: oleksin pidanud.',
  ],
  '015_p_news': [
    '1. teade: „palutakse end eelnevalt registreerida”.',
    '2. teade: „pange toru ära ja helistage ise panga ametlikul numbril”.',
    '3. teade: „Osa matkaradu on vee all.”',
    '4. teade: „Ajaloonäitusel saab kuulata, mis juhtus tornis 1991. aasta augustis.”',
    '5. teade: korraldajad „otsivad vabatahtlikke”.',
  ],
  '015_p_listen': [
    'Külaline: „Ma tulin Eestisse 1998. aastal.”',
    'Külaline: „… 1998. aastal Pihkvast.”',
    'Külaline: „Töötasin ehitusel.”',
    'Külaline: „Kümme aastat rääkisin tööl ainult vene keelt.”',
    'Külaline: „tütar läks eesti kooli”.',
    'Külaline: „Naaber laulis meeskooris. Ta kutsus mind …”',
    'Külaline: „2015. aasta sügisel läksin lõpuks proovi.”',
    'Külaline: „rääkisime pool tundi”.',
    'Külaline: esimene laulupidu oli „2019. aastal”.',
    'Külaline: „Ma oleksin pidanud kooriga liituma juba esimesel aastal.”',
  ],
  '015_p_tf': [
    'Vale: „eesti keelt ma peaaegu ei osanud”.',
    'Õige: tütar laulis eesti laule ja „Mul oli piinlik, et ma ei saa … aru”.',
    'Õige: naaber „kutsus mind kaks aastat järjest”.',
    'Vale: „Aga keegi ei naernud.”',
    'Õige: „olime kooriga harjutanud peaaegu kaks aastat”.',
    'Vale: tütar oli „rahva hulgas”, mitte laval.',
    'Õige: „Ma oleksin pidanud kooriga liituma juba esimesel aastal.”',
    'Vale: „Laul aitab keelt õppida.”',
  ],
  '015_t_read': [
    '1. lõik: raamatukoguhoidja märkas head lugusid ja „kutsus kümme inimest ühele õhtule kokku”.',
    '1. lõik: „oleme saanud üle kahesaja loo”.',
    '1. lõik: „hetk, kui inimene sai aru, et on hakanud end siin koduselt tundma”.',
    '2. lõik: esineja „räägib oma loost umbes ühe minuti”.',
    '2. lõik: „Kes ei taha esineda, võib saata oma loo kirjalikult.”',
    '2. lõik: „iga autor saab ühe raamatu tasuta”.',
    '3. lõik: vabatahtlikud õpetajad aitavad „igal teisipäeval kell viis”.',
    '4. lõik: „kuulsid esimest korda oma naabri lugu”.',
    '3. lõik: „tähtis on lugu, mitte täiuslik grammatika”.',
  ],
  '015_t_fix': [
    'Arv + osastav ainsus: kümme aastat.',
    'Kõrvallause ees → pealauses tegusõna kohe: ei osanud ma.',
    'Kindel aeg (eelmisel nädalal) → lihtminevik; lõpetatud tegevus → täissihitis: oma loo.',
    'Tingiv kõneviis, ma-vorm: sooviksin.',
    'Ajaväljendi järel tegusõna teisel kohal: olin ma … leidnud.',
    'Kas „esimesel talvel” või „esimese talve ajal”, mitte mõlemat korraga.',
  ],
  '015_t_trans': [
    'tänu sellele → hea tagajärg; tegusõna teisel kohal: teavad lapselapsed.',
    'seetõttu → tegusõna teisel kohal: ei vaata keegi.',
    'kuna-lause ees, siis kohe tegusõna: teame.',
    'samas → vastand; tegusõna teisel kohal: võivad failid.',
    'et + eesmärk tingivas kõneviisis: säiliksid.',
    'kokkuvõttes = järeldus arutluse lõpus.',
  ],
};

export const LESSONS = withShapes({
  'b1b2-011': {
    title: 'Mis oli sinu lapsepõlve pühadelaual?',
    phases: grammar('Kordamine: lihtminevik (tulin, tegin, sõin; ei saanud) · B2: umbisikuline minevik kombest rääkides — söödi, tehti, peeti, oli tehtud; vanasti tehti …, nüüd tehakse …'),
    format: 'project',
    topic: 'family',
    canDo: 'Ma saan aru umbes 450-sõnalisest tekstist selle kohta, kuidas Eesti peolaud on muutunud, räägin raadiointervjuus oma pere toidutraditsioonist umbisikulises minevikus ja kirjutan raamatukogu kogumikku umbes 140-sõnalise pere toiduloo.',
    teacherPage: {
      goal: 'Холодная письменная задача (5 мин), текст о праздничном столе (450 слов, выводы), безличное прошедшее (söödi, tehti), радиоинтервью со скрытой информацией; дома история 140 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: холодная задача (5 мин) — обязательно; текст — абзацы 1, 2, 4, 6 и вопросы 1, 2, 4, 7; станция 3 — правило и 4 преобразования; интервью без третьего препятствия.',
      hook: '«Väide: pühad on tänapäeval rohkem poodlemine kui pere traditsioon.» 5 минут, ученик пишет 5–7 предложений сам: позиция, причина с примером, что сказал бы несогласный. Это холодная задача модуля: не помогайте, не давайте фраз и начала, не исправляйте. Листок сохраните до урока 015.',
      plan: [
        '0–5: станция 1 — холодная задача письменно (5–7 предложений, без помощи); листок сохраните до 015 (015_t_cold)',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модулей 1–2 (2 мин), схема «раньше — сейчас» и картинка (3 мин), текст «Peolaud räägib, kes me oleme» (8 мин), 7 вопросов, из них 3 на вывод (7 мин)',
        '25–45: станция 3 — правило: lihtminevik одной строкой, безличное прошедшее для обычая (3 мин), текст сборника с 10 пропусками без банка (5 мин), уголок произношения: долгий и краткий гласный söödi — sõi (3 мин), черновик истории (9–10 мин, обратная связь — только безличное прошедшее, отметьте три предложения)',
        '45–68: станция 4 — радиоинтервью со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — как в семье раньше готовили праздничное блюдо и что теперь иначе; самооценка 0–1–2 + своё предложение; домашнее задание: закончить историю для сборника (140–160 слов), запись 1 мин, Harjuta → moodul 3',
        'Kui aega jääb (75–90): «Kaks tõde ja üks vale» — ученик говорит три предложения о еде своего детства (одно ложное), вы угадываете, потом наоборот',
      ],
      sources: 'Текст — учебный KeeleSepp (адаптирован к B2, без точной статистики; блюда и общая картина советского дефицита — общеизвестные). Радиосаалка «Toit, mis meenutab kodu» и сборник библиотеки — учебный сценарий.',
      groups: 'Холодная задача — каждый сам, молча. Текст — каждый сам, вопросы на вывод сравнивают в паре. Интервью — пары «гость — журналист», карточку журналиста даёте вы; в 1:1 журналист — вы.',
      errors: [
        '«Vanasti me tehti …» → «Vanasti tehti …» или «Vanasti me tegime …» (безличная форма — без подлежащего).',
        '«süüdi» → «söödi», «tegiti» → «tehti», «pidati» → «peeti», «tooti» → «toodi» (форма от da-инфинитива: süüa → söödi).',
        '«Poest ei ostetud midagi» — верно; «ei osteti» → «ei ostetud» (отрицание: ei + -tud / -dud).',
        '«Vanasti tehakse» → «tehti»; «nüüd tehti» → «tehakse» (время в безличной форме тоже меняется).',
      ],
      notes: [
        'Холодная задача — исходная точка модуля по письму (модуль 2 мерил речь). Слова на повтор (kohanema, eelistama, võrreldes) — в карточке интервью и в абикарте. Отметьте: позиция в первом предложении, причина и пример, контраргумент, связки, 2–3 повторяющиеся ошибки. В уроке 015 (015_t_cold) ученик пишет параллельную задачу на новую тему в тех же условиях, вы сравниваете.',
        'Lihtminevik (A2) здесь только повтор одной строкой; цель урока B2 — рассказ об обычае без конкретного деятеля (söödi, tehti) и контраст «vanasti — nüüd». Слабому ученику дайте больше опоры в той же задаче (схема на столе), а не другую задачу.',
        'Обратная связь, 2–3 цели: безличное прошедшее (söödi, tehti, peeti), смена времени vanasti → nüüd, глагол на 2-м месте после «Meie peres …». В интервью не перебивайте, не больше трёх замечаний в конце.',
      ],
    },
    discover: [
      station(teach(tag(purpose(B.writing('011_d_cold', 'Külm algus: viis minutit ilma abita.', 'Väide: „Pühad on tänapäeval rohkem poodlemine kui pere traditsioon.” Kirjuta 5 minutiga 5–7 lauset: seisukoht, põhjus näitega, vastuargument. Abi ei anta.', [5, 7], [], 0, 'g_use'), 'Õpetaja hoiab sinu teksti alles: mooduli lõpus kirjutad samas olukorras uuesti ja näed, kuidas su kirjutamine on muutunud.'), { task: 'W14', level: 3 }),
      'Mooduli külm ülesanne (algtase), 5 minutit, kirjalikult. Ära aita, ära anna fraase ega algust, ära paranda. Märgi üles: kas seisukoht on esimeses lauses, mitu põhjust, kas on näide, kas vastuargument tuleb, mitu sidendit (seetõttu, samas …) ja 2–3 korduvat viga. Hoia leht alles: tunnis b1b2-015 kirjutab õppija paralleelse ülesande samades tingimustes (kontrolli kirjutamise 1. osa) ja te võrdlete.'), 1, 5),
      station(withReview(tag(B.vocab('011_d_vocab', 'Tunni sõnad.', ['traditsioon — традиция', 'peolaud — праздничный стол', 'valmistama — готовить', 'rikkalik — обильный', 'puudus — нехватка, дефицит', 'järjekord — очередь', 'valmistoit — готовая еда', 'harjumus — привычка', 'kaduma minema — пропадать', 'mälestus — воспоминание']), { topic: ['peolaud', 'valmistoit'] }), ['kohanema', 'eelistama', 'võrreldes']), 2, 20),
      purpose(B.diagram('011_d_scheme', 'compare', { title: 'Skeem: peolaud vanasti ja nüüd.', instruction: 'Vaata skeemi. Lugedes lisa kummalegi poolele üks asi tekstist: vanasti söödi, nüüd süüakse.', left: 'Vanasti (umbisikuline minevik)', right: 'Nüüd (umbisikuline olevik)', leftItems: 'söödi seda, mis oli oma talust\ntoitu valmistati mitu päeva\npühade ajal käidi üksteisel külas', rightItems: 'suur osa ostetakse valmis\nise tehakse üks-kaks lemmikrooga\nretseptid pannakse kirja' }, 'full', 'g_read'), 'Skeem näitab, kuidas sama komme kõlab vanasti ja nüüd.'),
      why(teach(tag(purpose(B.reading('011_d_text', 'Loe teksti.', 'Loe teksti (8 minutit) ja vasta. Küsimused 5–7 nõuavad järeldust: näita lauset, millele vastus toetub.', 'Peolaud räägib, kes me oleme', [
        'Kui küsida inimestelt, mida nad lapsepõlve pühadest kõige paremini mäletavad, räägivad paljud mitte kingitustest, vaid toidust. Meenub vanaema köök, kus juba päev enne pühi lõhnas värske leiva ja praetud liha järele, ja suur laud, mille ümber mahtus terve suguvõsa. Toit on mälestus, mida saab maitsta. Seepärast hoitakse mõnda retsepti nagu perekonna aaret, isegi kui keegi seda toitu tavalisel päeval ei sööks.',
        'Eesti talus söödi pühade ajal seda, mis oli oma põllult ja laudast saadud. Jõuludeks tehti verivorsti ja sülti, hapukapsas oli juba sügisel tünni pandud. Toitu valmistati mitu päeva ja see pidi jätkuma ka külalistele, sest pühade ajal käidi üksteisel külas. Rikkalik laud tähendas, et ka tulev aasta tuleb hea. Kes pakkus vähe, selle kohta võidi öelda, et ta on kitsi. Pühade toidul oli ka oma järjekord: jõululaupäeval söödi teisiti kui jõulupühal ja mõni roog tehti ainult kord aastas.',
        'Nõukogude ajal oli pilt teistsugune. Poes ei olnud alati seda, mida taheti, ja peolaua jaoks tuli toiduaineid mitu nädalat koguda. Mõni hea asi saadi tuttava kaudu, teise pärast seisti tunde järjekorras. Paljud mäletavad, kuidas apelsinid ilmusid poodi alles aasta lõpus ja kuidas emad mõtlesid välja uusi retsepte sellest, mis parajasti olemas oli. Nii sündis mitu „traditsioonilist” salatit, mida tegelikult ei olnud keegi varem teinud.',
        'Tänapäeval on poes kõike ja aasta ringi. Keegi ei pea enam ise vorsti tegema, sest valmistoit on mugav ja sageli ka odavam. Paljud noored pered ostavad suurema osa peotoidust valmis kujul ja teevad ise ainult ühe või kaks lemmikrooga. Mõni ütleb, et nii lähevad vanad harjumused ja traditsioon kaduma. Teine vastab, et traditsioon ei ole kunagi paigal seisnud: ka vanaema laud ei olnud täpselt selline nagu tema vanaema oma. Kartul, mida peetakse nüüd igapäevaseks, oli kunagi uus ja kahtlane toit, ja ka piparkoogid ei ole alati Eesti jõulude juurde kuulunud.',
        'Eestis elab palju inimesi, kelle pere on pärit mujalt. Nende laual võivad kõrvuti olla verivorst ja pelmeenid, piparkoogid ja kodumaa koogid. Sageli hakatakse just uues kodus vanu retsepte rohkem hindama: kui oled kaugel, toob tuttav maitse kodu korraks tagasi. Mõnes peres pannakse retseptid kirja alles siis, kui vanaema on juba vana ja keegi taipab, et muidu läheb see teadmine kaduma. Siis selgub sageli, et kõige tähtsam osa retseptist ei olnudki kirjas, sest vanaema tegi seda „silma järgi”.',
        'Võib-olla ongi peolaua juures kõige tähtsam mitte toit, vaid see, kes laua ümber istuvad ja mida seal räägitakse. Lapsed ei mäleta, kas sült oli poest või kodus tehtud. Nad mäletavad, kes nalja tegi, kes laulis ja kes nende taldrikule veel ühe tüki pani. Kes tahab oma pere traditsiooni hoida, ei pea kõike ise tegema. Piisab, kui ta jutustab lastele, kuidas seda toitu tema lapsepõlves tehti ja miks see talle tähtis on.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Mida mäletavad paljud inimesed lapsepõlve pühadest paremini kui kingitusi?', 'toitu|toidust|vanaema kööki ja suurt lauda'],
        ['Miks pidi talus pühade ajal laual palju toitu olema? Nimeta kaks põhjust.', 'käidi külas ja toit pidi jätkuma külalistele; rikkalik laud tähendas head tulevat aastat'],
        ['Kuidas saadi Nõukogude ajal peolaua jaoks toiduaineid?', 'koguti mitu nädalat; tuttava kaudu; seisti järjekorras'],
        ['Mida teevad paljud noored pered tänapäeval peotoiduga?', 'ostavad suurema osa valmis ja teevad ise ühe või kaks lemmikrooga'],
        ['Miks paneb autor 3. lõigus sõna „traditsioonilist” jutumärkidesse? Mida ta sellega vihjab?', 'need salatid ei ole vanad; traditsioon tekkis hiljuti puuduse ajal'],
        ['Miks hakatakse autori arvates just uues kodus vanu retsepte rohkem hindama?', 'tuttav maitse toob kodu tagasi, kui oled kaugel'],
        ['Kas autor arvab, et traditsioon kaob, kui peotoit ostetakse poest? Millest sa seda järeldad?', 'ei arva; tähtsam on, kes laua ümber istuvad ja mida räägitakse; piisab jutustamisest'],
      ]), 'Pärast lugemist oskad rääkida, kuidas peolaud on muutunud, ja võrrelda seda oma perega.'), { task: 'R09', voice: 'article', harno: 'R2b' }),
      'Lugemine, 20 minutit koos sõnade, skeemi ja pildiga. Enne lugemist küsi pildi ja pealkirja järgi: mida pere laud räägib sellest, kes me oleme? Pärast: õpilane täiendab skeemi ja näitab tekstis kolm umbisikulise mineviku vormi (söödi, tehti, käidi). Küsimused 5–7 on järeldusküsimused (autori vihje ja hoiak): nõua põhjendust tekstist („kus seda on näha?”). Tekst on kohandatud õppetekst, mitte faktiallikas; täpseid arve pole.'), [
        '1. lõik: paljud räägivad „mitte kingitustest, vaid toidust”: vanaema köök ja suur laud.',
        '2. lõik: „pidi jätkuma ka külalistele, sest pühade ajal käidi üksteisel külas”; „Rikkalik laud tähendas, et ka tulev aasta tuleb hea.”',
        '3. lõik: „tuli toiduaineid mitu nädalat koguda”, „saadi tuttava kaudu”, „seisti tunde järjekorras”.',
        '4. lõik: „ostavad suurema osa peotoidust valmis kujul ja teevad ise ainult ühe või kaks lemmikrooga”.',
        'Järeldus 3. lõigust: salateid „ei olnud keegi varem teinud” — need on uued, kuigi neid peetakse traditsiooniliseks.',
        'Järeldus 5. lõigust: „kui oled kaugel, toob tuttav maitse kodu korraks tagasi”.',
        'Järeldus 6. lõigust: kõige tähtsam on, „kes laua ümber istuvad”; „Piisab, kui ta jutustab lastele …”.',
      ]),
      hide(station(inLesson(teach(tag(purpose(B.speaking('011_d_talk', 'Sinu esimene eesti toit', 'Vasta kohe, siis räägi oma lapsepõlve laualt.', [
        'Mis oli esimene eesti toit, mida sa proovisid? Kas see maitses?',
        'Mida söödi sinu lapsepõlve kodus pühade ajal ja kes selle tegi?',
      ], [180, 240], ['Esimest korda proovisin …', 'Lapsena sõime …', 'Pühade ajal tegi vanaema …']), 'Sinu enda laud on tunni esimene lugu.'), { task: 'S02', fluency: true }),
      'Konks: vasta ise esimesena ühe-kahe lausega (nt „Esimene oli kama. Ma ei saanud aru, kas see on jook või puder.”). Ära paranda; lõpus ütle üks lihtmineviku vorm, mis kõlas õigesti.')), 1, 15), 'v5: a 3–4-min talk in class (B2: 1 min after 2 min; audit 2026-11-25); the cold task 011_d_cold opens the lesson'),
      hide(teach(tag(purpose(B.table('011_d_game', 'Arva ära!', 'Paku vastus, siis ütleb õpetaja tõe. Lähem pakkumine saab punkti.', 'Küsimus, Minu pakkumine, Õpetaja pakkumine', [
        'Mis sajandil jõudis kartul Eestisse? | |',
        'Mitu korda suurem oli kartulipõld enne Esimest maailmasõda kui 2024. aastal? | |',
        'Mis nime sai Eesti kahe maailmasõja vahel kartuli pärast? | |',
        'Mitu protsenti täiskasvanutest sööb liiga vähe köögivilju? | |',
        'Kumb sööb Eestis sagedamini taimetoitu, naine või mees? | |',
      ]), 'Mäng näitab, mida sa Eesti toidulaua minevikust juba tead.'), { task: 'R13' }),
      'Õpetaja kaart (ütle alles pärast mõlemat pakkumist): 1) 18. sajandi keskel; 2) umbes 25 korda (78 500 hektarit → umbes 3200 hektarit); 3) kartulivabariik; 4) 67,5 % (2024); 5) naine: taimetoitlasi on 7,8 % naistest ja 4,4 % meestest. Allikad: Postimees (2.07.2020), ERR ja Statistikaamet (9.07.2024), Tervise Arengu Instituut (2024. aasta uuring). Pärast iga vastust küsi: „Kuidas oli sinu lapsepõlve kodus?” Vastus tuleb lihtminevikus.'), CUT_STATS),
      hide(B.topicOpener('011_d_open', 'Moodul 3. Kuidas Eesti toidulaud on muutunud?', [
        'Kartulit nimetatakse Eestis teiseks leivaks. Ometi ei olnud see alati nii. Kartul jõudis Eestisse 18. sajandi keskel, aga talupojad ei võtnud seda kohe omaks. Aastatel 1800–1840 kasvatati kartulit peamiselt mõisaaedades. Põldudele levis see alles pärast seda, kui tsaarivalitsus oli 1840. aastal andnud käsu kartulit kasvatada. 1870. ja 1880. aastatel oli kartul juba ka Põhja-Eestis tavaline. Levikule aitasid kaasa raudtee Peterburini, piiritusetööstus ja kartuli väljavedu Soome ning Rootsi.',
        'Enne Esimest maailmasõda kasvas kartul Eestis umbes 78 500 hektaril. Sõja ajal põllud vähenesid, kuid pärast seda kasvatati Eestis inimese kohta rohkem kartulit kui üheski teises riigis. Seepärast kutsuti Eestit tollal kartulivabariigiks. Kartul oli nii igapäevane toit kui ka piirituse tooraine. Tänapäeval on pilt hoopis teine. 2024. aastal kasvatati kartulit ainult umbes 3200 hektaril, mis on väiksem pind kui kunagi varem. Kümne aastaga on kartulipõllud seega peaaegu poole võrra kahanenud.',
        'Muutunud on ka see, mida me iga päev sööme. Tervise Arengu Instituut küsib iga kahe aasta tagant 16–64-aastastelt inimestelt nende eluviiside kohta. 2024. aasta uuringu järgi sõi 67,5 % vastanutest vähem köögivilju, kui soovitatakse: alla 300 grammi päevas. Puuvilju ja marju sõi soovitatust vähem iga teine vastaja. Rohkem kui iga neljas ei söönud tavaliselt rukki- ega teraleiba. Taimetoitlasi oli naiste seas 7,8 % ja meeste seas 4,4 %, natuke rohkem kui kaks aastat varem.',
        'Toit ei ole ainult kõhutäis. See räägib ka ajaloost: millal oli toitu küllalt, millal tuli järjekorras seista ja mida peeti peolauale sobivaks. Mõni retsept on peres püsinud sada aastat, mõni jõudis lauale alles hiljuti poeriiulilt või sotsiaalmeediast. Igal perel on oma mälestus sellest, mida pühade ajal söödi ja kes seda tegi. Sageli mäletame laua juures toimunud jutte ja inimesi isegi paremini kui toite, mida sel päeval pakuti.',
        'Selles moodulis räägid oma minevikust ja kogemustest: mis juhtus, mida oled elus juba proovinud ja mis oli juhtunud enne. Jutustad oma pere toidust, oma kogemustest Eesti looduses, ühest ajaloo päevast ja veast, millest õppisid. Mooduli lõpus on sul valmis oma lugu, mida võid jutustada ka raamatukogu lugude õhtul.',
      ], 'Postimees, „Kartulit keeda ja küpseta koos koorega” (2.07.2020); ERR ja Statistikaamet, „Kartuli kasvupind on Eestis väiksem kui kunagi varem” (9.07.2024); Tervise Arengu Instituut, „Eesti täiskasvanud rahvastiku tervisekäitumise uuring 2024” (2025)', [
        'Milline fakt kinnitas sinu pakkumist mängus ja milline üllatas sind?',
        'Miks kasvatatakse Eestis sinu arvates nüüd palju vähem kartulit kui sada aastat tagasi?',
        'Mida söödi sinu lapsepõlves iga päev ja mida pühadel? Kas sinu kodumaal süüakse neid toite praegu sama palju kui Eestis?',
        'Kas me sööme täna tervislikumalt kui meie vanavanemad? Miks sa nii arvad?',
      ]), CUT_STATS),
      hide(why(tag(purpose(B.table('011_d_read', 'Mida vastab tekst?', 'Vasta igale küsimusele ühe-kahe sõnaga. Mõtle, mida tekst tegelikult ütleb.', 'Küsimus, Vastus', [
        'Vanaema: „Kas talupojad hakkasid kartulit kohe ise kasvatama?” | [ei/ei hakanud/mitte kohe]',
        'Sinu laps: „Kas kartul jõudis talupoegade põldudele enne või pärast tsaari käsku?” | [pärast/pärast käsku]',
        'Naaber: „Kas Eestis kasvatati sada aastat tagasi inimese kohta rohkem või vähem kartulit kui teistes riikides?” | [rohkem]',
        'Sõber: „Kas kartulipõlde on praegu rohkem või vähem kui kümme aastat tagasi?” | [vähem/peaaegu poole vähem]',
        'Kolleeg: „Kas enamik inimesi sööb nii palju köögivilju, kui soovitatakse?” | [ei/ei söö]',
        'Ema: „Kas taimetoitlasi oli 2024. aastal rohkem või vähem kui kaks aastat varem?” | [rohkem/natuke rohkem]',
      ], 'g_read'), 'Su pere ja sõbrad küsivad; sina vastad faktiga tekstist.'), { task: 'R15', harno: 'R2b' }), OLD_WHY['011_d_read']), 'questions of the hidden opener 011_d_open'),
    ],
    practice: [
      station(teach(B.notice('011_p_notice', 'Märka: kes tegi? — tehti, söödi.', [
        'Tekstist: Eesti talus **söödi** seda, mis oli oma põllult saadud. · Jõuludeks tehti verivorsti. · Hapukapsas oli juba sügisel tünni pandud.',
        'Kordamine (B1): lihtminevik — kindel inimene, üks kord: vanaema **tegi**, ma **panin**, ma **tulin** · B2: umbisikuline minevik — tegija ei ole tähtis, räägime kombest: -ti / -di',
        'Vorm tuleb da-tegevusnimest: süüa → söödi, pidada → **peeti**, panna → **pandi**, teha → tehti, tuua → toodi, käia → käidi',
        'Eitus: ei + -tud / -dud: poest **ei ostetud** midagi, pirukaid ära ei **visatud** · varasem tegevus: oli + -tud: retsept oli vihikusse **kirjutatud**',
        'Muutus: vanasti + umbisikuline minevik, nüüd + umbisikuline olevik: Vanasti tehti kõik ise, nüüd ostetakse palju valmis.',
        'Vene keeles „раньше ели, делали” (без подлежащего) — eesti keeles üks vorm ilma tegijata: söödi, tehti; mitte „me söödi”.',
      ], 'full'), 'Kordamine ühe minutiga (lihtminevik: tegi, sõi, tõi). Siis B2 samm: kombest räägime ilma tegijata (söödi, tehti). Küsi iga lause juures: „Kas on tähtis, kes seda tegi?” Kui ei, siis umbisikuline vorm. Rõhutatud on ainult vormid, mida õppija kogumiku loos ise kirjutab. L1 rida: vene „ели” ilma tegijata = eesti „söödi”. Lase õpilasel öelda üks lause oma pere kohta (Meie peres tehti …).'), 3, 20),
      hide(why(purpose(B.transformation('011_p_trans', 'Räägi kombest: tegija ei ole tähtis.', 'Kirjuta lause ümber umbisikulises vormis. Alusta märksõnas antud sõnadega.', [
        ['Minu vanaema küpsetas jõuludeks alati piparkooke ja verivorsti.', 'Meie peres …', 'Meie peres küpsetati jõuludeks alati piparkooke ja verivorsti.'],
        ['Meie külas sõid kõik inimesed jaanipäeval lõkke ääres suitsukala.', 'Meie külas …', 'Meie külas söödi jaanipäeval lõkke ääres suitsukala.'],
        ['Inimesed käisid pühade ajal üksteisel külas ja tõid kaasa kingitusi.', 'Pühade ajal …', 'Pühade ajal käidi üksteisel külas ja toodi kaasa kingitusi.'],
        ['Vanasti tegid inimesed talus vorsti ja sülti alati ise.', 'Vanasti …', 'Vanasti tehti talus vorsti ja sülti alati ise.'],
        ['Keegi ei ostnud tol ajal peotoitu poest, sest raha oli vähe.', 'Tol ajal … (eitus)', 'Tol ajal ei ostetud peotoitu poest, sest raha oli vähe.'],
        ['Isa tõi kuuse metsast alles jõululaupäeva hommikul, kui lapsed veel magasid.', 'Kuusk …', 'Kuusk toodi metsast alles jõululaupäeva hommikul, kui lapsed veel magasid.'],
        ['Ema oli hapukapsa juba sügisel suurde puutünni pannud.', 'Hapukapsas oli …', 'Hapukapsas oli juba sügisel suurde puutünni pandud.'],
        ['Nõukogude ajal seisid inimesed apelsinide pärast tunde järjekorras.', 'Nõukogude ajal …', 'Nõukogude ajal seisti apelsinide pärast tunde järjekorras.'],
      ], 'full', 'g_notice'), 'Umbisikuline vorm teeb sinu jutu kombeks: kuulaja saab aru, et nii tehti alati, mitte ainult üks kord.'), [
        'küpsetama → umbisikuline minevik: küpsetati (tegija pole tähtis).',
        'süüa → söödi: vorm tuleb da-tegevusnimest.',
        'käia → käidi.',
        'teha → tehti.',
        'Eitus: ei + -tud: ei ostetud.',
        'tuua → toodi; kuusk on nüüd lause alguses (nimetav).',
        'Varasem komme: oli + -tud / -dud: oli pandud.',
        'seista → seisti.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('011_p_letter', 'Kogumiku lugu: kes tegi ja mis oli komme?', 'Kirjuta sulgudes olev tegusõna sobivas vormis: üks inimene ja kord (lihtminevik) või komme (umbisikuline minevik)? Panka ei ole.', 'Vanaema pirukad', [
        'Minu lapsepõlve külas [peeti] (pidama) kõiki pühi suure perega. Igal laupäeval [tegi] (tegema) vanaema pirukataigna ja kogu maja lõhnas pärmi järele.',
        'Pirukatesse [pandi] (panema) seda, mis aias parajasti kasvas: kapsast, mune või õunu. Poest [ei ostetud] (ostma) peaaegu midagi, sest kõik vajalik kasvas oma aias.',
        'Kui ma olin kaheksa-aastane, [lubas] (lubama) vanaema mul esimest korda ise pirukaid teha. Ma [panin] (panema) sisse liiga palju täidist ja pooled pirukad läksid ahjus lahti.',
        'Vanaema ei pahandanud, vaid naeris ja ütles, et katkised pirukad on kõige maitsvamad. Tema lapsepõlves katkiseid pirukaid ära ei [visatud] (viskama): need [söödi] (sööma) kohe ära, sest toitu oli vähe.',
        'Kui ma Eestisse [tulin] (tulema), tegin esimestel jõuludel vanaema retsepti järgi pirukaid. Retsept oli õnneks juba ammu vihikusse [kirjutatud] (kirjutama), nii et ma ei pidanud midagi oletama.',
      ]), 'Samamoodi kirjutad kodus oma pere loo kogumikku.'), [
        'Komme külas → umbisikuline minevik: peeti (pidada → peeti).',
        'Kindel inimene (vanaema) → lihtminevik: tegi.',
        'Komme → umbisikuline: pandi (panna → pandi).',
        'Komme, eitus → ei + -tud: ei ostetud.',
        'Kindel inimene ja kord → lihtminevik: lubas.',
        'ma + üks kord → lihtminevik: panin.',
        'Komme, eitus: ei visatud.',
        'Komme → umbisikuline: söödi (süüa → söödi).',
        'ma + üks kord → lihtminevik: tulin.',
        'Varasem tegevus, tegija pole tähtis: oli kirjutatud.',
      ]),
      hide(why(purpose(tag(B.table('011_p_register', 'Pere jutt või kogumiku tekst?', 'Vasakul on lause pere jutust. Paremas veerus on sama mõte kogumiku tekstis, kus tegija ei ole tähtis. Kirjuta lünka puuduv sõna.', 'Pere jutt, Kogumiku tekst', [
        'Vanaema tegi alati sülti. | Meie peres [valmistati] alati sülti.',
        'Me sõime kõik koos. | Pühade ajal [söödi] koos.',
        'Keegi ei ostnud poest midagi. | Poest ei [ostetud] midagi.',
        'Kõik tulid vanaema juurde. | Pühadeks [tuldi] vanaema juurde.',
        'Isa tõi metsast kuuse. | Kuusk [toodi] metsast.',
        'Nüüd ostame kõik valmis. | Nüüd [ostetakse] palju valmis.',
        'Ema rääkis, mida ta sõi. | Lastele [räägiti] vanast toidust.',
        'Seda retsepti ei tea keegi. | Retsept on [kaduma] läinud.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas pere jutt kõlab kirjalikus loos.'), [
        'tegi (kindel inimene) → valmistati (komme, tegija pole tähtis).',
        'sõime → söödi.',
        'ei ostnud → ei ostetud (ei + -tud).',
        'tulid → tuldi (tulla → tuldi).',
        'tõi → toodi.',
        'Nüüd → umbisikuline olevik: ostetakse.',
        'rääkis → räägiti.',
        'ei tea enam keegi → on kaduma läinud.',
      ]), CUT_V6_REGISTER),
      voiceCorner('011_p_voice', 'pikk ja lühike täishäälik.', 'Kuula õpetajat ja loe järele. Pikk täishäälik muudab vormi: söödi — sõi, toodi — tõi.', [
        'Vanasti söödi pühade ajal seda, mida oma talus kasvatati.',
        'Vanaema tõi pirukad lauale, aga kuusk toodi metsast alles hommikul.',
        'Pühade ajal peeti suurt pidu ja käidi üksteisel külas.',
        'Poest ei ostetud midagi, sest kõik tehti kodus ise.',
      ], 'välted', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — täishääliku pikkus. Umbisikulise mineviku vormis on täishäälik sageli pikk ja teistsugune kui lihtminevikus: söödi (pikk öö) — sõi, toodi (pikk oo) — tõi, peeti (pikk ee) — pidi. Kui pikkus kaob, kuuleb kuulaja vale vormi või ei saa aru. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas pikk häälik oli pikk. Sama hääldus aitab jaamas 4 raadiointervjuus.'),
      purpose(draft('011_p_draft', 'pere toidulugu', 'Kirjuta loo algus, vähemalt 8 lauset: mis toitu sinu peres tehti ja kuidas. Kasuta umbisikulist minevikku: tehti, pandi, söödi.', 'grammatika (umbisikuline minevik kombe jaoks: tehti, pandi, söödi; lihtminevik ühe korra jaoks)'), 'Loo algus on valmis ja õpetaja märgib kolm lauset.'),
      hide(why(purpose(B.errorfix('011_p_fix', 'Paranda pere lugu.', 'Naabri tütar kirjutas loo vanaema köögist. Paranda tegusõna vorm ja kirjuta lause õigesti.', [
        ['Lapsena minesin ma igal suvel vanaema juurde maale.', 'Lapsena läksin ma igal suvel vanaema juurde maale.|Lapsena läksin igal suvel vanaema juurde maale.'],
        ['Vanaema tegis jõulude ajal alati verivorsti ja hapukapsast.', 'Vanaema tegi jõulude ajal alati verivorsti ja hapukapsast.'],
        ['Esimesel õhtul ma ei saasin magada, sest külas oli nii vaikne.', 'Esimesel õhtul ma ei saanud magada, sest külas oli nii vaikne.|Esimesel õhtul ei saanud ma magada, sest külas oli nii vaikne.'],
        ['Hommikul me söösime putru ja jõime sooja piima.', 'Hommikul me sõime putru ja jõime sooja piima.|Hommikul sõime me putru ja jõime sooja piima.|Hommikul sõime putru ja jõime sooja piima.'],
        ['Vanaisa toos aiast köögivilju ja metsast seeni.', 'Vanaisa tõi aiast köögivilju ja metsast seeni.'],
        ['Kui ma esimest korda Eestisse tulisin, proovisin kohe kama.', 'Kui ma esimest korda Eestisse tulin, proovisin kohe kama.|Kui ma esimest korda Eestisse tulin, proovisin ma kohe kama.'],
      ], 'full', 'g_notice'), 'Õige vorm teeb loo selgeks: kuulaja teab, et see juhtus ja on läbi.'), OLD_WHY['011_p_fix']), CUT_A2),
    ],
    transfer: [
      hide(station(purpose(B.planning('011_t_plan', 'Raadiointervjuu: plaan (3 minutit).', 'Raadiosaade „Toit, mis meenutab kodu” kogub kuulajate lugusid. Kirjuta märksõnad oma pere ühe pühadetoidu kohta. Edukriteeriumid: 1) ütled, kuidas seda sinu peres tehti (umbisikuline minevik: tehti, pandi, söödi); 2) jutustad ühest korrast, mis jäi meelde (lihtminevik); 3) ütled, mis on nüüd teisiti.', ['Toit ja püha: mis, millal, kelle juures?', 'Kuidas seda tehti? (tehti, pandi, söödi)', 'Üks kord, mis jäi meelde:', 'Mis on nüüd teisiti ja miks see toit on mulle tähtis?'], 1), 'Plaan aitab sul rääkida selgelt ka siis, kui ajakirjanik küsib midagi ootamatut.'), 4, 25, { final: 'present' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('011_t_talk', 'Raadiointervjuu: sinu pere toit (8–10 minutit).', 'Õpetaja on raadioajakirjanik. Vasta küsimustele, jutusta üks kord, mis jäi meelde, ja reageeri ootamatule küsimusele.',
        'Olukord: raadiosaade „Toit, mis meenutab kodu” salvestab lugusid inimestelt, kes on Eestis kohanenud, kuid hoiavad oma pere toidukombeid.\nSinu eesmärk: kuulaja saab teada, mis toit see on, kuidas seda sinu peres tehti ja miks see on sulle tähtis.\nPiirang: saade on lühike; räägi selgelt ja ära loe paberilt.\nAbikaart: Meie peres tehti … · Võrreldes minu lapsepõlvega … · Nüüd eelistame …\nLisaväljakutse: lõpus ütle ühe lausega, mida sa sellest toidust oma lastele edasi annad.',
        'Ajakirjaniku kaart on õpetajal: mida ta peab saates kindlasti küsima ja mis muutub ootamatult.',
        [], []), 'Kuulaja näeb sinu pere lauda sinu sõnade kaudu.'), 'interview',
      ['Meie peres tehti …', 'Võrreldes minu lapsepõlvega …', 'Nüüd eelistame …'],
      'Lõpus ütle ühe lausega, mida sa sellest toidust oma lastele edasi annad.', { task: 'S13', fluency: true }),
      'Raadiointervjuu (v6 §2 d, interview). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (raadioajakirjanik). Varjatud info: sa ei ole seda toitu kunagi söönud ega tea, mis see on; toimetaja palus viimasel hetkel küsida ka, kas seda tehakse veel praegu; saateaega on 3 minutit, mitte 10. Ütle seda ainult siis, kui õpilane küsib, või kasuta takistustena ükshaaval: 1) „Vabandust, ma ei tea seda toitu üldse — kuidas see välja näeb ja mis seal sees on?” (õpilane kirjeldab võõrale); 2) „Toimetaja palus küsida: kas teie lapsed teevad seda ka praegu?” (vanasti tehti …, nüüd tehakse …); 3) „Meil on jäänud ainult üks minut — mis on kõige tähtsam?” (õpilane teeb kokkuvõtte ühe-kahe lausega). Õnnestunud, kui: vähemalt neli umbisikulise mineviku vormi (tehti, pandi, söödi, peeti), üks kord lihtminevikus, toit on võõrale selgitatud, muutus on öeldud ja lõpus on kokkuvõte. Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'present' }),
      exitTalk('011_t_say', 'Ütle 30 sekundiga, kuidas sinu peres üht pühadetoitu vanasti tehti ja mis on nüüd teisiti.', ['Mis toit see on?', 'Kuidas seda tehti?', 'Mis on nüüd teisiti?'], 'Kas õppija kasutab vähemalt kahte umbisikulise mineviku vormi (tehti, söödi) ja ütleb muutuse (nüüd tehakse …)?', 'S02', false),
      keepPlace(purpose(selfCheck('011_t_self', ['Leidsin tekstist, kuidas peolaud on muutunud, ja järeldasin autori hoiaku.', 'Rääkisin kombest umbisikulises minevikus: söödi, tehti, peeti; vanasti tehti …, nüüd tehakse …', 'Jutustasin intervjuus oma pere toidust ka siis, kui ajakirjanik küsis ootamatult.'], 'Pere lugu jutustatud', 'Ma oskan pere kombest jutustada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.examWriting('011_t_story', 'Kodus: minu pere toidulugu kogumikku (umbes 140 sõna).', `Lõpeta tunni mustand: lugu kogumikku „Toit, mis meenutab kodu”, 140–160 sõna. ${HOME_REC} ${HARJUTA}`, 'jutt', {
        situation: 'Lugu raamatukogu kogumikku „Toit, mis meenutab kodu”: sinu pere toit, komme ja üks kord, mis jäi meelde.',
        points: ['mis toitu peres tehti ja kuidas seda valmistati (umbisikuline minevik)', 'üks kord, mis jäi meelde (lihtminevik)', 'mis on nüüd teisiti', 'miks see toit on sulle tähtis'],
        words: [140, 160],
      }), 'Sinu lugu võib jõuda kogumikku ja raadiosse.'), 6)), { task: 'W05', main: true, level: 4 }),
      writingRubric('011_t_rubric', 'Hindamisjuhend: pere toidulugu (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu pere toit on pelmeenid. Vanasti me tehti pelmeenid alati uue aasta ajal. Kõik inimesed tegid koos köögis. Ükskord ma tegin pelmeen ja ta oli väga suur. Kõik naersid. Nüüd me ostame pelmeenid poest, see on kahju. Pelmeenid on mulle tähtis, sest see on minu lapsepõlv.” Hinnang: ülesanne 2 (kõik neli punkti on olemas, kuid valmistamisest ja sellest, miks toit on tähtis, on vaid üks lause), ülesehitus 2 (järjekord on selge, kuid lõike ja sidendeid peaaegu ei ole), sõnavara 2 („inimesed”, „tegid” korduvad, „see on kahju” → kahjuks), grammatika 1 („me tehti” → tehti või me tegime; „tegin pelmeen” → tegin pelmeeni; „Kõik inimesed tegid koos köögis” → kombe jaoks: Kõik tehti koos köögis). Kui õppija parandab umbisikulised vormid, lisab ühe lõigu valmistamisest ja ühe sidendi, saab ta 9/12 (75 %).', true),
      hide(station(B.text('011_t_call', 'Kuulutus: raamatukogu kogub perede toidulugusid', 'Linnaraamatukogu koostab kogumikku „Toit, mis meenutab kodu”. Kirjutage eesti keeles 120–150 sõna: mis toitu teie peres tehti ja kes seda tegi, üks mälestus ühest korrast ja miks see toit on teile tähtis. Lisage lühike retsept.\n\nLugu võib tuua raamatukogu teenindusletti või saata e-postiga. Tähtaeg on 15. detsember. Lugu avaldame ainult teie nõusolekul.'), 4, 15, { final: 'present' }), 'the library advert: its situation is in the plan 011_t_plan and the home task 011_t_story'),
      hide(tag(purpose(B.writing('011_t_start', 'Tunnis: loo algus.', 'Räägi plaan õpetajale, siis kirjuta loo algus: neli kuni viis lauset lihtminevikus.', [4, 5], [], 0, 'g_use'), 'Kui algus on tunnis valmis, on kodus lihtne edasi kirjutada.'), { task: 'W05', level: 3 }), CUT_EXTRA),
      hide(extension(teach(tag(purpose(B.speaking('011_t_more', 'Mäng: kaks tõde ja üks vale', 'Ütle kolm lauset oma lapsepõlve toidust või esimesest päevast Eestis. Üks lause on vale. Õpetaja arvab, milline.', [
        'Mida sa lapsena sõid või jõid ja kes seda tegi?',
        'Mis juhtus sinu esimesel päeval Eestis või uues kodus?',
        'Siis vahetate: õpetaja ütleb kolm lauset ja sina arvad.',
      ], [120, 180], ['Lapsena sõin ma …', 'Kui ma esimest korda …, ei saanud ma …', 'Ükskord …']), 'Mäng paneb sind rääkima lihtminevikus kiiresti ja nii, et teine usuks.'), { task: 'S07', fluency: true }),
      'Kui aega jääb (10 min). Alusta ise kolme lausega, nt „Lapsena ei söönud ma kunagi kala. Esimese palga eest ostsin jalgratta. Esimest korda proovisin kama alles kolmekümneaastaselt.” Punkt õigesti ära arvatud vale eest; lisapunkt iga lause eest, kus lihtmineviku vorm on õige. Kolm vooru.'), 10), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('011_t_exit', 'Kontrolli end: kolm sündmust.', 'Kirjuta sulgudes oleva tegusõna lihtmineviku vorm.', [
        'Eelmistel jõuludel [tegi] vanaema jälle verivorsti. (tegema)',
        'Kui ma esimest korda Eestisse [tulin], oli väljas pime ja külm. (tulema)',
        'Lapsena me ei [söönud] kunagi kama. (sööma)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas lihtminevik on käes.')), {}), OLD_WHY['011_t_exit']), CUT_DRILL),
      hide(why(tag(homeTask(purpose(B.listening('011_t_model', 'Kodus enne kirjutamist: üks pere lugu', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna. Siis kirjuta oma lugu samas järjekorras.', [
        'Minu lugu on vanaema pirukatest.',
        'Ma kasvasin üles Pihkva lähedal väikeses külas. Iga laupäeva hommikul tegi vanaema taigna ja kogu maja lõhnas pärmi järele.',
        'Vanaema maja oli vana mõisa lähedal. Ta kasvatas ise kõik köögiviljad ja vanaisa põllult tõime sügisel kotitäie kartuleid. Pirukatesse pani ta kapsast, mune või õunu — seda, mis aias parajasti kasvas. Vanaema ütles alati, et tainas peab enne ahju minekut pool tundi rahulikult kerkima. Mina olin kannatamatu ja tahtsin kohe süüa.',
        'Kui ma olin kaheksa-aastane, lubas vanaema mul esimest korda ise pirukaid teha. Ma panin sisse liiga palju täidist ja pooled pirukad läksid ahjus lahti.',
        'Vanaema ei pahandanud. Ta naeris ja ütles, et kõige maitsvamad on just katkised pirukad.',
        'Kaksteist aastat tagasi kolisin Tartusse. Esimestel jõuludel olin üksi ja igatsesin väga kodu järele.',
        'Siis tegin vanaema retsepti järgi pirukaid ja viisin need naabritele. Nii sain siin oma esimesed sõbrad.',
        'Nüüd teen pirukaid igal laupäeval koos tütrega. Retsept on lihtne: pool liitrit piima, pakk pärmi, kaks muna, natuke suhkrut ja nii palju jahu, et tainas kätele ei jää. Tütar paneb ka liiga palju täidist.',
        'Minu nõuanne: ära karda, kui esimene pirukas ei tule ilus. Tähtis on see, kellega sa seda sööd.',
      ], [
        'Jutustaja lapsepõlves tegi vanaema pirukataigna alati igal [laupäeval|laupäeva hommikul].',
        'Täidiseks pani vanaema pirukatesse seda, mis tema aias parajasti [kasvas].',
        'Kui jutustaja oli kaheksa-aastane, pani ta pirukatesse liiga palju [täidist].',
        'Vanaema naeris ja ütles, et kõige maitsvamad on just [katkised] pirukad.',
        'Esimestel üksildastel jõuludel Tartus viis jutustaja oma pirukad [naabritele].',
        'Nüüd teeb jutustaja vanaema retsepti järgi pirukaid koos oma [tütrega].',
      ], 'g_read'), 'Eeskujulugu näitab, kuidas üks pere toidulugu on üles ehitatud: taust, üks kord, mis jäi meelde, ja nõuanne.')), { task: 'L03' }), OLD_WHY['011_t_model']), CUT_INPUT),
      hide(tag(homeTask(purpose(B.speaking('011_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: sinu esimene eesti toit või üks pühadelaud sinu lapsepõlvest.', [
        'Mis see oli ja kus see juhtus?',
        'Kes seal oli ja mis jäi meelde?',
      ], [60, 120]), 'Õpetaja kuulab sinu loo enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('011_t_homework', ['1. Kuula eeskujulugu ja täida lüngad (10 min).', '2. Pere toidulugu, 120–150 sõna (ülesanne lehel).', '3. Räägi 1 minut ja salvesta (ülesanne lehel).', `4. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-012': {
    title: 'Kas sa oled kunagi rabas käinud?',
    phases: grammar('Kordamine: olen käinud või käisin? · B2: kogemus argumendiks — täisminevik ajaväljenditega (juba aastaid, seni, viimasel ajal, sellest ajast saadik) + üks tõestav kord lihtminevikus'),
    format: 'infogap',
    topic: 'nature',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest matkamisest Eesti looduses, toetan oma soovitust kogemusega (olen käinud …, eelmisel kevadel …), lepin matkajuhiga kokku, kas ja kuidas matkale tulen, ning kirjutan talle umbes 140-sõnalise vastuse päris matkaraja lingiga.',
    teacherPage: {
      goal: 'Радиобеседа с гидом (2 голоса, 3 мин), опыт как аргумент (seni, sellest ajast saadik + один случай), звонок гиду со скрытой информацией; дома ответ 140 слов с тропой.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: утверждение (3 мин); радио — один раз и вопросы 1–6; станция 3 — правило и 5 реплик чата; звонок без третьего препятствия.',
      hook: '«Väide: Eesti loodust tunneb paremini see, kes on siin sündinud.» Ученик сразу говорит, согласен ли он, и одну причину; потом минуту — о своём опыте в эстонской природе. Вы не спорите и не исправляете.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или истории урока 011, и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модуля 2 (2 мин), формула «опыт = аргумент» и картинка (3 мин), радио дважды (8 мин), 10 вопросов, из них 4 на вывод (7 мин)',
        '25–45: станция 3 — правило: olen käinud / käisin одной строкой, опыт до сегодняшнего дня и один доказательный случай (3 мин), блог с 9 пропусками без банка (5 мин), уголок произношения: õ, ö, ü (3 мин), черновик ответа гиду (9–10 мин, обратная связь — только выбор времени, отметьте три предложения)',
        '45–68: станция 4 — звонок гиду со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — посоветовать тропу и подкрепить совет опытом; самооценка 0–1–2 + своё предложение; домашнее задание: закончить ответ гиду (140–160 слов) с настоящей тропой (loodusegakoos.ee), запись 1 мин, Harjuta → moodul 3',
        'Kui aega jääb (75–90): игра «Mina pole kunagi …» — кто это делал, получает очко и рассказывает один случай (millal, kus, mis juhtus)',
      ],
      sources: 'Радиобеседа и гид — учебный текст KeeleSepp, вымышленный человек; общие правила (право каждого ходить по лесу и собирать ягоды и грибы, костёр только в подготовленном месте и не при пожароопасности, прививка от клещевого энцефалита) — по мотивам RMK loodusegakoos.ee и Terviseamet, без точных цифр. Для домашнего письма — настоящая страница троп: https://loodusegakoos.ee.',
      groups: 'Утверждение — каждый одной фразой. Радио — каждый сам, проверка в паре. Звонок: пары «участник — гид», карточку гида даёте вы; потом смена. В 1:1 гид — вы.',
      errors: [
        '«Ma olen käinud Soomaal eelmisel suvel» → «Eelmisel suvel käisin ma Soomaal» (время названо → lihtminevik).',
        '«Ma käin rabas juba aastaid» верно для привычки; «Seni ma ei eksinud» → «Seni ei ole ma kordagi eksinud» (до сегодняшнего дня → täisminevik).',
        '«Ma ei ole käinud kunagi» → «Ma ei ole kunagi käinud» / «Ma pole kunagi käinud».',
        '«Ma olen näinud põder» → «Ma olen näinud põtra» (после näinud — партитив).',
      ],
      notes: [
        'Формат — информационный пробел: у ученика объявление и свой опыт, у вас (гид) — маршрут, условие и проблема; это только в вашей карточке. Если ученик не любит лес, пенсионер или с маленьким ребёнком: у гида есть короткий семейный маршрут 3 км по laudtee.',
        'Различие olen käinud / käisin (B1) — повтор одной строкой. Цель B2 — опыт как аргумент: «Soovitan …, sest olen ise … käinud. Eelmisel kevadel nägin …» — общий опыт + один доказательный случай.',
        'Обратная связь, 2–3 цели: выбор времени (названо время или нет), seni / juba aastaid / sellest ajast saadik + täisminevik, партитив после olen näinud. В разговоре не перебивайте.',
      ],
    },
    discover: [
      station(half(purpose(revision('012_d_revise', 'b1b2-011', 'Kirjuta ümber kolm lauset, mille õpetaja sinu pere toidulookus märkis. Ütle ühe reaga, mis muutus.'), 'Sinu pere toidulugu kogumikku saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('012_d_talk', 'Väide: loodust tunneb paremini see, kes on siin sündinud.', 'Väide: „Eesti loodust tunneb paremini see, kes on siin sündinud.” Ütle kohe, kas oled nõus, ja üks põhjus. Siis räägi umbes minut oma kogemusest Eesti looduses.', [
        'Kas oled väitega nõus? Miks?',
        'Kus oled Eesti looduses juba käinud ja mis jäi ühest korrast eriti meelde?',
      ], [60, 90]), 'Sinu enda kogemus on tunni esimene argument.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise ühest oma matkast. Ära paranda; lõpus ütle, kas õpilane ütles mõne kogemuse täisminevikus (olen käinud) ja mõne korra lihtminevikus (käisin eelmisel suvel). Pensionärile: „Kus sa lapsena metsas käisid?”; lapsevanemale: „Kuhu sa oma lapsega oled läinud?”')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('012_d_vocab', 'Tunni sõnad.', ['raba — верховое болото', 'laudtee — дощатая тропа', 'vaatetorn — смотровая башня', 'matk — поход', 'eksima — заблудиться', 'lõkkekoht — место для костра', 'keelatud — запрещено', 'puuk — клещ', 'kogemus — опыт', 'seni — до сих пор']), { topic: ['laudtee', 'lõkkekoht', 'vaatetorn'] }), ['täpsustama', 'sobima', 'kinnitama'])), 2, 20),
      purpose(B.diagram('012_d_scheme', 'formula', { title: 'Skeem: kogemus on argument.', instruction: 'Vaata valemit enne kuulamist. Kuulates märgi, millise valemi osa matkajuht oma vastustes kasutab ja mis ajavormis see on.', nodes: 'Soovitus | Soovitan alustada laudteest,\nKogemus (täisminevik) | sest olen ise seal mitu korda käinud.\nTõestav kord (lihtminevik + aeg) | Eelmisel kevadel nägin seal kurgi.\nMis kestab praeguseni | Sellest ajast saadik olen võtnud kaasa paberkaardi.\nJäreldus | Seega sobib see rada ka algajale.', note: 'Soovitan laudteed, sest olen seal mitu korda käinud. Eelmisel kevadel nägin seal kurgi. Seega sobib see ka algajale.' }, 'full', 'g_read'), 'Valem näitab, kuidas kogemusest saab veenev soovitus.'),
      why(teach(tag(purpose(B.examListen('012_d_listen', 'Kuulamine: matkajuht vastab kuulajatele.', 'Raadiosaates vastab matkajuht kuulajate küsimustele. Loe enne küsimused läbi. Kuula saadet kaks korda ja vali igale küsimusele õige vastus.', 'choice', [
        'Saatejuht: Tere õhtust! Saates „Õues” vastab täna kuulajate küsimustele matkajuht Rein, kes on Eesti metsades ja rabades matku juhtinud juba üle kahekümne aasta. Rein, esimene kuulaja kirjutab: „Elan Eestis kümme aastat, aga ma pole kunagi rabas käinud. Kas ma olen midagi kaotanud?”',
        'Rein: Tere! Natuke küll. Raba on Eesti looduse kõige omapärasem osa. Paljud on rabast autoga mööda sõitnud, aga pole kunagi laudteele astunud. Mina käisin esimest korda rabas koolipoisina klassiekskursioonil ja olen sellest ajast saadik peaaegu igal aastal tagasi läinud.',
        'Saatejuht: Kust peaks algaja alustama?',
        'Rein: Lühikesest laudteest. Paljudes rahvusparkides on kahe-kolme kilomeetri pikkused rajad, kus on ka vaatetorn. Võtke aega: rabas ei ole mõtet joosta, seal tuleb vaadata ja kuulata. Olen näinud, kuidas inimesed, kes tulid sinna kiirustades, jäävad vaatetorni pooleks tunniks lihtsalt vaikselt seisma. Laudtee ei ole ainult matkaja mugavuse jaoks: see kaitseb samblavaipa, mis kasvab väga aeglaselt. Kui sellest kord üle trampida, jääb jälg aastateks.',
        'Saatejuht: Teine kuulaja küsib, kas rabas võib ära eksida.',
        'Rein: Laudteel mitte. Aga metsas olen ise kord eksinud. See oli aastaid tagasi, sügisel. Telefon sai tühjaks ja hakkas pimedaks minema. Leidsin tee alles siis, kui kuulsin eemalt autode häält. Sellest ajast saadik on mul seljakotis alati paberkaart ja taskulamp.',
        'Saatejuht: Kas metsas tohib telkida ja lõket teha?',
        'Rein: Eestis tohib igaüks metsas liikuda ning marju ja seeni korjata. Lõket tohib teha aga ainult selleks ettevalmistatud kohas. Viimasel ajal on suved olnud kuivad, ja kui metsas on tuleoht, on lõkke tegemine keelatud ka lõkkekohas.',
        'Saatejuht: Kolmas küsimus on puukide kohta. Kuulaja on kuulnud, et neid on üha rohkem.',
        'Rein: Jah, seda olen märganud ka mina. Kandke heledaid riideid, siis on puuki kergem näha, ja vaadake end pärast matka hoolikalt üle. Puukentsefaliidi vastu saab vaktsineerida; sellest tasub perearstiga rääkida juba talvel.',
        'Saatejuht: Mida soovitate inimesele, kes pole kunagi matkanud ja kardab, et ei jaksa?',
        'Rein: Tulge grupiga. Olen juhtinud matku ka inimestele, kes polnud varem kilomeetritki metsas kõndinud. Kõige tähtsamad on head jalanõud ja piisavalt aega. Kevadel võib rada olla märg, siis on vaja kummikuid. Ja öelge alati kellelegi, kuhu lähete ja millal tagasi tulete. Seni ei ole ükski minu grupi liige metsa kadunud, ja ma tahan, et see nii jääkski.',
        'Saatejuht: Ja viimane küsimus: mis on teie kõige ilusam mälestus?',
        'Rein: Üks varahommik rabas. Olime grupiga tulnud vaatetorni enne päikesetõusu. Udu tõusis rabalt ja kõik olid vait. Üks naine, kes oli kogu tee kurtnud, et jalad on väsinud, ütles siis: „Selle pärast oleksin võinud kaks korda kaugemale kõndida.”',
        'Saatejuht: Aitäh, Rein, ja head matkailma kõigile!',
      ], [
        ['Miks arvab matkajuht, et kuulaja, kes pole kunagi rabas käinud, on natuke kaotanud?', 'raba on Eesti looduse kõige omapärasem osa', 'rabas on kõige rohkem marju', 'rabas on kõige lihtsam matkata'],
        ['Millal käis matkajuht esimest korda rabas?', 'koolipoisina klassiekskursioonil', 'kahekümne aasta eest tööl', 'eelmisel aastal grupiga'],
        ['Miks on laudtee matkajuhi sõnul tähtis ka looduse jaoks?', 'see kaitseb aeglaselt kasvavat samblavaipa', 'see näitab teed vaatetorni', 'see hoiab loomad rajast eemal'],
        ['Mis juhtus siis, kui matkajuht ise metsas eksis?', 'telefon sai tühjaks ja hakkas pimedaks minema', 'ta kukkus laudteelt rappa', 'ta kaotas oma paberkaardi'],
        ['Mida on matkajuht sellest ajast saadik alati kaasas kandnud?', 'paberkaarti ja taskulampi', 'teist telefoni', 'kummikuid ja vihmamantlit'],
        ['Millal on lõkke tegemine keelatud ka ettevalmistatud lõkkekohas?', 'kui metsas on tuleoht', 'kui mets on eramaa', 'kui matkal on üle kümne inimese'],
        ['Miks soovitab matkajuht kanda heledaid riideid?', 'siis on puuki kergem näha', 'siis on rabas vähem palav', 'siis näevad teised matkajad sind'],
        ['Mida võib järeldada sellest, et matkajuht on juhtinud matku ka neile, kes polnud varem metsas kõndinud?', 'grupimatk sobib ka täiesti algajale', 'algajad peavad enne üksi harjutama', 'algajad tohivad käia ainult laudteel'],
        ['Miks jäi matkajuhile see varahommik eriti meelde?', 'udu tõusis rabalt ja kõik olid vait', 'grupp nägi seal põtra', 'päike ei tõusnudki'],
        ['Mida tahtis väsinud naine oma viimase lausega öelda?', 'vaade oli väsimust väärt', 'ta ei taha enam kunagi matkata', 'tee oli liiga lühike'],
      ], 'g_read'), 'Kuuled, kuidas asjatundja oma kogemusega soovitust toetab, ja tead, mida matkajuhilt küsida.'), { voice: 'interview', task: 'L07', harno: 'L3' }),
      'Kuulamine, 20 minutit koos sõnade, valemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane küsimused ja joonib alla võtmesõnad. Pärast: õpilane leiab saatest kaks kogemust täisminevikus (olen märganud, olen juhtinud) ja ühe tõestava korra lihtminevikus (käisin esimest korda …) ning ütleb valemi järgi ühe oma soovituse. Küsimused 1, 8, 9 ja 10 on järeldusküsimused. Saade on õppetekst, matkajuht on välja mõeldud.'), [
        'Rein: „Raba on Eesti looduse kõige omapärasem osa.”',
        'Rein: „käisin esimest korda rabas koolipoisina klassiekskursioonil”.',
        'Rein: laudtee „kaitseb samblavaipa, mis kasvab väga aeglaselt”.',
        'Rein: „Telefon sai tühjaks ja hakkas pimedaks minema.”',
        'Rein: „Sellest ajast saadik on mul seljakotis alati paberkaart ja taskulamp.”',
        'Rein: „kui metsas on tuleoht, on lõkke tegemine keelatud ka lõkkekohas”.',
        'Rein: „Kandke heledaid riideid, siis on puuki kergem näha.”',
        'Järeldus: „Olen juhtinud matku ka inimestele, kes polnud varem kilomeetritki metsas kõndinud.” — „Tulge grupiga.”',
        'Rein: „Udu tõusis rabalt ja kõik olid vait.”',
        'Järeldus: „Selle pärast oleksin võinud kaks korda kaugemale kõndida.” — vaade oli väsimust väärt.',
      ]),
      hide(station(inLesson(teach(tag(purpose(B.table('012_d_list', 'Eesti kogemuste nimekiri', 'Märgi iga rida. Siis ütle iga rea kohta lause „Ma olen …” või „Ma pole kunagi …”. Õpetaja küsib: millal ja kus?', 'Kogemus, Olen teinud, Pole veel', [
        'saunas käinud | |',
        'rabas laudteel kõndinud | |',
        'meres ujunud | |',
        'metsas seeni korjanud | |',
        'laulupeol käinud | |',
        'kama söönud | |',
      ]), 'Nimekiri näitab, mida oled Eestis juba kogenud ja mida veel mitte.'), { fluency: true }),
      'Pärast iga „Ma olen …” küsi: „Millal? Kus?” Vastus tuleb lihtminevikus („Eelmisel suvel käisin …”). Vasta ka ise oma nimekirja järgi. Ära paranda; lõpus ütle, kas aeg oli öeldud ja milline vorm tuli.')), 1, 12), CUT_HOOK),
      hide(why(teach(tag(purpose(B.choice('012_d_sounds', 'Kuula ja vali.', 'Õpetaja ütleb igast reast ühe sõna. Märgi see.', [
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'tuli', 'tulli', 'tuuli'],
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'jäi', 'jõi', 'käi'],
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'sõi', 'sai', 'või'],
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'oli', 'õli', 'ole'],
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'tõi', 'tõid', 'sõi'],
        ['Kuula hoolikalt: millise sõna ütles õpetaja sellest reast valjusti?', 'pani', 'panni', 'pane'],
      ], 'full', 'g_listen'), 'Lihtmineviku lühikesed vormid kõlavad sarnaselt; nii kuuled, mida harjutada.'), { task: 'L01' }),
      'Ütle igast reast võtmesõna (tuli, jäi, sõi, oli, tõi, pani) üks kord tavalises tempos. Iga teine sõna erineb võtmesõnast ainult ühe hääliku poolest (pikkus, täishäälik või kaashäälik). Siis ütleb õpilane rea kõik sõnad ise; kuula pikkust ja õ / ä / ü vahet.'), OLD_WHY['012_d_sounds']), CUT_A2),
      hide(why(tag(purpose(B.listening('012_d_radio', 'Raadio: matkajuht vastab kuulajatele', 'Kuula kaks korda ja kirjuta lünka 1–3 sõna.', [
        'Saatejuht: Tere! Täna vastab kuulajate küsimustele matkajuht Rein. Rein, üks kuulaja kirjutab: elan Eestis kümme aastat, aga ma pole kunagi rabas käinud. Kust alustada?',
        'Rein: Väga hea küsimus! Paljud on rabast mööda sõitnud, aga pole kunagi laudteele astunud. Alustage lühikesest rajast. Mina käisin esimest korda rabas koolipoisina ja olen sellest ajast saadik igal aastal läinud.',
        'Saatejuht: Kuhu te soovitate minna?',
        'Rein: Kui olete Pärnu või Viljandi lähedal, minge Soomaale. Soomaa on rahvuspark aastast 1993. Kevadel tuleb seal suurvesi ja üleujutust kutsutakse viiendaks aastaajaks. Siis saab metsas kanuuga sõita. Põhja-Eestis on Lahemaa, mis loodi 1971. aastal ja oli Nõukogude Liidu esimene rahvuspark.',
        'Saatejuht: Teine kuulaja küsib: kas metsas tohib telkida ja lõket teha?',
        'Rein: Metsas tohib igaüks liikuda ning marju ja seeni korjata. Telkida ja lõket teha tuleb aga selleks tähistatud kohas. RMK kodulehel on kõik lõkkekohad kaardil.',
        'Saatejuht: Mida peab kaasa võtma?',
        'Rein: Head jalanõud, vett ja midagi süüa. Ja öelge kellelegi, kuhu lähete. Olen kord ise eksinud, sest telefon sai tühjaks. Sellest ajast saadik võtan alati kaasa paberkaardi.',
        'Saatejuht: Ja puugid?',
        'Rein: Pärast matka vaadake end hoolikalt üle. Puukentsefaliidi vastu saab vaktsineerida, sellest tasub perearstiga rääkida.',
        'Saatejuht: Aitäh, Rein!',
      ], [
        'Inimesele, kes pole kunagi rabas käinud, soovitab matkajuht alustada [lühikesest rajast|lühikesest].',
        'Matkajuht ise käis esimest korda rabas siis, kui ta oli veel [koolipoiss].',
        'Pärnu ja Viljandi lähedal asuv Soomaa on rahvuspark juba aastast [1993].',
        'Kevadist suurvett ja üleujutust kutsutakse Soomaal rahva seas [viiendaks aastaajaks].',
        'Põhja-Eestis asuv Lahemaa oli Nõukogude Liidu kõige esimene [rahvuspark].',
        'Metsas telkida ja lõket teha tohib matkaja ainult [tähistatud kohas|selleks tähistatud kohas].',
        'Pärast seda, kui ta oli kord eksinud, võtab matkajuht alati kaasa [paberkaardi].',
        'Puukentsefaliidi vastu soovitab matkajuht enne suve end [vaktsineerida|lasta vaktsineerida].',
      ], 'g_listen'), 'Asjatundja nõu aitab sul esimese rabamatka ohutult ette võtta.'), { voice: 'interview', task: 'L04', harno: 'L3' }), OLD_WHY['012_d_radio']), 'a 1.7-min recording (B2: 3–4 min, 2 voices): replaced by the one input 012_d_listen'),
    ],
    practice: [
      station(teach(B.notice('012_p_notice', 'Märka: kogemus on argument.', [
        'Saatest: Olen sellest ajast saadik peaaegu igal aastal tagasi läinud. · Viimasel ajal on suved olnud kuivad. · Mina käisin esimest korda rabas koolipoisina.',
        'Kordamine (B1): kogemus ilma ajata → täisminevik: Ma **olen** rabas **käinud**. · kindel aeg → lihtminevik: Ühel laupäeval sõber **kutsus** mind ja me **kõndisime** viis kilomeetrit.',
        'B2: kogemus, mis kestab praeguseni: juba aastaid, seni, sellest ajast saadik, viimasel ajal + täisminevik: Viimasel ajal olen kaasa **võtnud** ka lapsed.',
        'Tõestav kord: üldine kogemus + üks kindel kord: **Olen näinud** palju järvi; eelmisel sügisel **ronisime** vaatetorni.',
        'Eitus: telkimist **ei ole** / **pole** ma veel proovinud · mitu korda praeguseni: **oleme teinud** lõkkel suppi · üks kord: alguses **kartsin**',
        'Vene keeles „я был на болоте” — eesti keeles kaks vormi: kogemus = olen käinud, kindel kord = käisin (eelmisel kevadel).',
      ], 'full'), 'Kordamine ühe minutiga: olen käinud (kogemus) või käisin (kindel aeg) — B1. Siis B2 samm: kogemus argumendina. Küsi: „Kas see kestab praeguseni? Kas aeg on öeldud?” Rõhutatud on ainult vormid, mida õppija blogis ise kirjutab. L1 rida: vene „был” = eesti kaks vormi. Lase õpilasel öelda valemi järgi üks soovitus: kogemus + üks tõestav kord.'), 3, 20),
      hide(why(purpose(tag(B.gaps('012_p_chat', 'Matkagrupi vestlus: kogemus või kindel kord?', 'Vasta matkagrupi küsimustele. Kirjuta sulgudes oleva tegusõna vorm: kas see on kogemus praeguseni või üks kindel kord? Panka ei ole.', [
        '— Kas oled kunagi rabas matkanud? — Jah, olen rabas [matkanud] juba aastaid. (matkama)',
        '— Millal sa seal viimati olid? — [Käisin] rabas eelmisel kevadel, suurvee ajal. (käima)',
        '— Kas oled kunagi metsas eksinud? — Seni [ei ole|pole] ma kordagi eksinud. (olema, eitus)',
        '— Mida sa eelmisel matkal nägid? — Varahommikul [nägime] laudtee ääres kahte kurge. (nägema)',
        '— Kas sa telkisid ka? — Ei, telkimist [ei ole|pole] ma veel proovinud. (olema, eitus)',
        '— Kas puuk on sind hammustanud? — Jah, üks puuk [hammustas] mind mõni aasta tagasi. (hammustama)',
        '— Mis sellest muutus? — Sellest ajast saadik [olen kandnud] matkal alati heledaid riideid. (kandma)',
        '— Kas lõket saab teha? — Viimasel ajal [on olnud] metsas suur tuleoht. (olema)',
        '— Kas su laps tuleb ka? — Ta [ei ole|pole] veel kunagi nii pikka matka teinud. (olema, eitus)',
        '— Kuidas eelmine matk meeldis? — Väga! Me [kõndisime] kaksteist kilomeetrit ja keegi ei väsinud. (kõndima)',
      ], '', 'full', 'g_notice'), { task: 'G13' }), 'Kui vastad õiges ajas, saab grupp kohe aru, kas räägid kogemusest või ühest kindlast korrast.'), [
        'juba aastaid → kogemus praeguseni: olen matkanud.',
        'Kindel aeg (eelmisel kevadel) → lihtminevik: käisin.',
        'seni → täisminevik, eitus: ei ole / pole eksinud.',
        'Kindel kord (eelmisel matkal) → lihtminevik: nägime.',
        'veel → täisminevik, eitus: ei ole / pole proovinud.',
        'Kindel kord minevikus (mõni aasta tagasi) → lihtminevik: hammustas.',
        'sellest ajast saadik → täisminevik: olen kandnud.',
        'viimasel ajal → täisminevik: on olnud.',
        'veel kunagi → täisminevik, eitus: ei ole / pole teinud.',
        'Kindel kord → lihtminevik: kõndisime.',
      ]), CUT_V6_FORM),
      why(tag(purpose(B.formtext('012_p_post', 'Matkablogi: kuidas ma rappa jõudsin.', 'Kirjuta sulgudes olev tegusõna sobivas vormis: kogemus praeguseni (täisminevik) või kindel kord (lihtminevik)? Panka ei ole.', 'Minu esimene raba', [
        'Elan Eestis juba kaheksa aastat. Selle aja jooksul [olen näinud] (nägema) palju järvi ja randu, aga rappa jõudsin alles eelmisel sügisel.',
        '',
        'Sõber [kutsus] (kutsuma) mind ühel septembri laupäeval rabamatkale. Me [kõndisime] (kõndima) laudteel viis kilomeetrit ja [ronisime] (ronima) vaatetorni.',
        '',
        'Sellest päevast saadik [olen käinud] (käima) rabas juba neli korda. Viimasel ajal [olen võtnud] (võtma) kaasa ka oma lapsed.',
        '',
        'Telkimist [ei ole|pole] (olema, eitus) ma veel proovinud, aga lõkkekohas [oleme teinud] (tegema) mitu korda suppi.',
        '',
        'Kui keegi küsib, kas raba sobib algajale, vastan: jah. Ka mina [kartsin] (kartma) alguses, et ei jaksa.',
      ]), 'Samamoodi kirjutad kodus matkajuhile oma kogemusest.'), { task: 'G13' }), [
        'Selle aja jooksul (praeguseni) → täisminevik: olen näinud.',
        'Kindel päev (ühel laupäeval) → lihtminevik: kutsus.',
        'Sama kord → lihtminevik: kõndisime.',
        'Sama kord → lihtminevik: ronisime.',
        'Sellest päevast saadik → täisminevik: olen käinud.',
        'Viimasel ajal → täisminevik: olen võtnud.',
        'veel → täisminevik, eitus: ei ole / pole (proovinud).',
        'mitu korda praeguseni → täisminevik: oleme teinud.',
        'alguses (kindel kord minevikus) → lihtminevik: kartsin.',
      ]),
      hide(why(purpose(tag(B.table('012_p_register', 'Sõbrale või matkajuhile?', 'Vasakul on lause sõbrale. Paremas veerus on sama mõte kirjas matkajuhile. Kirjuta lünka puuduv sõna.', 'Sõbrale, Kirjas matkajuhile', [
        'Ma olen seal mitu korda käinud. | Mul on sellel rajal matkamise [kogemus].',
        'Pole kunagi telkinud. | Mul [puudub] telkimise kogemus.',
        'Ma jaksan küll kaua käia. | Olen [harjunud] pikkade matkadega.',
        'Tahan tulla! | Soovin matkal [osaleda].',
        'Mul on kummikud olemas. | Mul on vajalik [varustus] olemas.',
        'Kas laps võib ka tulla? | Kas matk [sobib] ka lapsele?',
        'Ütle, kus kokku saame. | Palun [täpsustage] kogunemiskoht.',
        'Kirjuta mulle tagasi! | Ootan teie [vastust].',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama asi kõlab sõbrale ja matkajuhile.'), [
        'käinud mitu korda → kogemus (nimisõna).',
        'pole kunagi → puudub (kellel? mis?).',
        'jaksan → olen harjunud (millega?).',
        'tahan tulla → soovin osaleda (millel?).',
        'kummikud → varustus (üldsõna).',
        'võib tulla → sobib (kellele?).',
        'Ütle → viisakas te-vorm: täpsustage.',
        'Kirjuta tagasi → ootan teie vastust (osastav).',
      ]), CUT_V6_REGISTER),
      voiceCorner('012_p_voice', 'õ, ö ja ü.', 'Kuula õpetajat ja loe järele. Hoia õ, ö ja ü selgelt lahus: kõndisime, öösel, üle.', [
        'Me kõndisime laudteel viis kilomeetrit ja ronisime vaatetorni.',
        'Öösel oli rabas külm, aga hommikul tõusis rabalt udu.',
        'Ma olen näinud põtra, aga ma pole kunagi telgis ööbinud.',
        'Sellest ajast saadik võtan alati kaasa paberkaardi ja taskulambi.',
      ], 'õ/ä/ö/ü', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — õ, ö ja ü. Vene keele harjumusega kõlab õ sageli nagu ы või э ja ö nagu ё; põder, kõndima ja öö muutuvad siis raskesti äratuntavaks. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas õ ja ö olid selged. Sama hääldus aitab jaamas 4 telefonikõnes, kus kuulaja ei näe sinu nägu.'),
      purpose(draft('012_p_draft', 'vastus matkajuhile', 'Kirjuta vastuse algus, vähemalt 8 lauset: sinu kogemus looduses ja üks kindel kord. Kasuta täisminevikku ja lihtminevikku.', 'grammatika (täisminevik kogemuse jaoks, lihtminevik kindla korra jaoks)'), 'Vastuse algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('012_t_plan', 'Kõne matkajuhile: plaan (3 minutit).', 'Matkagrupi postitus: „Laupäeval rabamatkale! 7 km rada, kogunemine kell 9 parklas, lõuna lõkkekohas, tagasi umbes kell 14. Sobib ka algajale. Kohti on 12. — Matkajuht Kaia.” Kirjuta märksõnad. Edukriteeriumid: 1) räägid oma kogemusest (täisminevik) ja ühest kindlast korrast (lihtminevik); 2) küsid vähemalt kolm küsimust; 3) lepite kokku raja, aja ja varustuse.', ['Minu kogemus looduses (olen …, pole kunagi …):', 'Üks kindel kord (millal, kus, mis juhtus):', 'Kolm küsimust matkajuhile:', 'Mida ma pean kaasa võtma?'], 1), 'Plaan aitab sul helistada rahulikult ka siis, kui midagi muutub.'), 4, 25, { final: 'negotiate' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('012_t_talk', 'Kõne matkajuhile (8–10 minutit).', 'Helista matkajuhile ja lepi kokku, kas ja kuidas sa matkale tuled. Räägi ausalt oma kogemusest.',
        'Olukord: nägid matkagrupi postitust: „Laupäeval rabamatkale! 7 km rada, kogunemine kell 9 parklas, lõuna lõkkekohas, tagasi umbes kell 14. Sobib ka algajale. Kohti on 12. — Matkajuht Kaia.”\nSinu eesmärk: saada teada, kas matk sobib sulle, täpsustada rada, aeg ja varustus ning kinnitada oma osalemine.\nPiirang: räägi ausalt oma kogemusest — mida oled teinud ja mida mitte.\nAbikaart: Ma olen … käinud, aga ma pole kunagi … · Kas ma võin täpsustada …? · Kas see rada sobib ka …?\nLisaväljakutse: too üks kindel kord oma kogemusest (millal, kus, mis juhtus) ja küsi, mida see matkal muudab.',
        'Matkajuhi kaart on õpetajal: rada, üks tingimus ja üks probleem.',
        [], []), 'Tulemus: selge kokkulepe — tead, kas matk sobib sulle ja mida kaasa võtta.'), 'phone',
      ['Ma olen … käinud, aga ma pole kunagi …', 'Kas ma võin täpsustada …?', 'Kas see rada sobib ka …?'],
      'Too üks kindel kord oma kogemusest (millal, kus, mis juhtus) ja küsi, mida see matkal muudab.', { task: 'S05', fluency: true }),
      'Kõne matkajuhile (v6 §2 d, phone). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (matkajuht Kaia). Ütle ainult seda, mida küsitakse. Varjatud info: 7 km rada on pärast vihma märg, vaja on kummikuid; perele ja algajale on 3 km laudtee, kus saab ka lapsega; puugid on aktiivsed; bussiga sinna ei saa, autoga saab tulla koos teistega. Küsi õpilaselt: „Kas olete varem rabas käinud? Millal?”, „Kas olete kunagi 7 km järjest kõndinud?” Takistused ükshaaval: 1) „7 km matkale on kohad täis — kas 3 km sobiks?”; 2) „Kas teil on kummikud?”; 3) „Kuidas te parklasse jõuate?” Õnnestunud, kui õpilane räägib oma kogemusest (täisminevik) ja ühest kindlast korrast (lihtminevik), küsib vähemalt kolm küsimust ning lepib kokku raja, aja ja varustuse. Seejärel üks tugevus ja üks parandus.'), 4, 25, { final: 'negotiate' }),
      exitTalk('012_t_say', 'Soovita 30 sekundiga sõbrale üht matkarada ja toeta soovitust oma kogemusega.', ['Mis rada sa soovitad ja miks?', 'Mis kogemus sul on?', 'Üks kindel kord: millal ja mis juhtus?'], 'Kas õppija toetab soovitust kogemusega (olen käinud …, seni ei ole …) ja ühe kindla korraga lihtminevikus?', 'S02', false),
      keepPlace(purpose(selfCheck('012_t_self', ['Sain saatest aru, mida matkajuht soovitab ja millele ta oma soovituse toetab.', 'Toetasin soovitust kogemusega: olen … käinud, seni ei ole …; eelmisel kevadel nägin …', 'Leppisin matkajuhiga kokku raja, aja ja varustuse, kuigi midagi muutus.'], 'Kokkulepe tehtud', 'Ma oskan kogemusega soovitust toetada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(purpose(B.letter('012_t_reply', 'Kodus: vastus matkajuhile (umbes 140 sõna).', `Lõpeta tunni mustand, 140–160 sõna: kokkulepe, kaks küsimust ja üks päris rada lingiga (https://loodusegakoos.ee). ${HOME_REC} ${HARJUTA}`, 'Tere, Kaia!', 'Parimate soovidega\n(sinu nimi)', [140, 160]), 'Matkajuht paneb sinu nime nimekirja ja saab sinu ettepanekust uue matka idee.'), 6)), { task: 'W08', main: true, level: 4 }),
      writingRubric('012_t_rubric', 'Hindamisjuhend: vastus matkajuhile (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Tere, Kaia! Ma tahan tulla matkale. Ma olen käinud rabas eelmisel suvel. See oli väga ilus. Ma pole kunagi telkinud. Mul on kummikud. Kas lapsed võivad tulla? Kus me kohtume? Järgmine matk võiks olla Viru raba. Link: loodusegakoos.ee. Aitäh!” Hinnang: ülesanne 2 (kogemus, küsimused ja ettepanek on olemas, kuid kokkulepe puudub ja link on ilma raja nimeta), ülesehitus 2 (järjekord on selge, kuid laused on loetelu ilma sidenditeta), sõnavara 2 („väga ilus” on üldine, „tahan tulla” → soovin osaleda), grammatika 1 („olen käinud … eelmisel suvel” → Eelmisel suvel käisin …; aeg on öeldud, seega lihtminevik). Kui õppija parandab ajavormid, lisab kokkuleppe ja raja nime koos lingiga, saab ta 9/12 (75 %).', true),
      hide(station(B.text('012_t_post', 'Matkagrupi postitus', '**Laupäeval rabamatkale!** Läheme Soomaa rahvuspargis 7 km matkarajale. Pärast üleujutust võib rada olla märg. Kogunemine kell 9 parklas, lõunat teeme lõkkekohas, tagasi umbes kell 14. Sobib ka algajale. Võta kaasa vahend puukide vastu. Koha broneerimiseks kirjuta mulle: kas oled varem rabas käinud ja mis sul kaasas on. Kohti on 12. — Matkajuht Kaia'), 4, 15, { final: 'negotiate' }), 'the hike post: its facts are in the plan 012_t_plan (v5: Kasuta ≤ 5 blocks)'),
      hide(B.know('012_t_know', 'Looduslikus rabas kasvab turbakiht keskmiselt ainult umbes 0,9 millimeetrit aastas. Meetri paksune turbakiht on seega tekkinud rohkem kui tuhande aasta jooksul. Laudteed ehitatakse selleks, et matkajad ei tallaks õrna samblavaipa katki.', 'Kliimaministeerium, „Turvas pakub huvi ka meditsiinitööstusele” (2021); Tartu Ülikool, õppematerjal „Turvas”', 'Kas teadsid? Raba kasvab aeglaselt'), CUT_TIP),
      hide(tag(purpose(B.writing('012_t_start', 'Tunnis: vastuse algus.', 'Pärast kõnet kirjuta matkajuhile vastuse kaks-kolm esimest lauset: sinu kogemus ja üks kindel kord.', [2, 3], [], 0, 'g_use'), 'Kõne järel on kõik veel meeles: algus on kohe kirjas.'), { task: 'W08', level: 3 }), CUT_EXTRA),
      hide(extension(teach(tag(purpose(B.speaking('012_t_more', 'Mäng: mina pole kunagi …', 'Ütle lause „Mina pole kunagi …”. Kui õpetaja on seda teinud, saab tema punkti ja jutustab, millal see juhtus. Siis vahetate.', [
        'Mina pole kunagi … (saun, raba, meri, seened, virmalised, laulupidu …)',
        'Kes on seda teinud, ütleb: „Mina olen! … aastal ma …”',
      ], [120, 180], ['Mina pole kunagi …', 'Mina olen! … aastal ma …', 'Kas sa oled kunagi …?']), 'Mäng näitab, kas eristad kiiresti kogemust ja kindlat korda.'), { task: 'S11', fluency: true }),
      'Kui aega jääb (10 min). Viis vooru kummalegi. Punkt, kui õpilane jutustab oma korra lihtminevikus (millal, kus, mis juhtus) pärast täismineviku lauset.'), 10), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('012_t_exit', 'Kontrolli end: kogemus või kindel kord?', 'Kirjuta sulgudes oleva tegusõna õige vorm.', [
        'Eelmisel talvel [nägin] ma esimest korda virmalisi. (nägema)',
        'Ma [ei ole|pole] veel kunagi talvel meres ujunud. (olema, eitus)',
        'Kas te [olete] varem rabas käinud? (olema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas kogemuse ja kindla korra vahe on käes.')), {}), OLD_WHY['012_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('012_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: üks Eesti kogemus, mis sul on, ja üks, mida sa pole veel proovinud.', [
        'Mida oled Eestis juba kogenud ja millal see oli?',
        'Mida tahad veel proovida ja miks?',
      ], [60, 120]), 'Õpetaja kuulab sinu sõnumi enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('012_t_homework', ['1. Vastus matkajuhile, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-013': {
    title: 'Teletorn, 21. august 1991: mis oli juhtunud enne?',
    phases: grammar('Kordamine: enneminevik (olin teinud, oli tulnud) · B2: sündmuste järjekord jutustuses — selleks ajaks, kui …; pärast seda, kui … oli …; niipea kui …; alles siis, kui …; enne kui + lihtminevik'),
    format: 'case',
    topic: 'culture',
    canDo: 'Ma loen umbes 500-sõnalist teksti 1991. aasta augustipäevadest, panen sündmused ajajoonele ja järeldan, mis oli juhtunud enne, räägin lapsele ootamatute küsimuste kiuste, miks 20. august on riigipüha, ning kirjutan umbes 140-sõnalise selgituse päris allikaga.',
    teacherPage: {
      goal: 'Текст об августе 1991 (500 слов, выводы), порядок событий (selleks ajaks, kui; niipea kui), объяснение ребёнку со скрытой информацией; дома 140 слов с источником.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: утверждение (3 мин); текст — абзацы 1, 3, 4, 5 и вопросы 1, 2, 4; станция 3 — правило и 4 соединения; объяснение без третьего препятствия.',
      hook: '«Väide: ajalugu tuleb õppida perelugudest, mitte õpikust.» Ученик сразу говорит, согласен ли он, и одну причину; потом минуту — что его семья рассказывала о каком-то важном дне. Без оценок: у учеников разный опыт этого времени. Если тема неприятна, ученик рассказывает о любом важном дне своей семьи.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или ответе гиду (урок 012), и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модуля 2 (2 мин), ajajoon четырёх дней и картинка (3 мин), текст «Neli päeva, mis muutsid kõike» (8 мин), 5 вопросов, из них 3 на вывод (7 мин)',
        '25–48: станция 3 — правило: enneminevik одной строкой, связки порядка событий (4 мин), рассказ деда с 10 пропусками без банка (6 мин), уголок произношения: пауза перед kui-предложением (3 мин), черновик объяснения ребёнку (10 мин, обратная связь — только enneminevik и связки, отметьте три предложения)',
        '48–68: станция 4 — объяснение «ребёнку» со скрытой информацией (8–10 мин; абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — почему 20 августа праздник и что было до этого; самооценка 0–1–2 + своё предложение; домашнее задание: закончить объяснение (140–160 слов) с настоящим источником (teletorn.ee или arhiiv.err.ee), запись 1 мин, Harjuta → moodul 3',
        'Kui aega jääb (75–90): моя ajajoon — пять точек жизни; вы спрашиваете «Mis oli selleks ajaks juba juhtunud, kui …?», потом ученик спрашивает вас',
      ],
      sources: 'Текст — учебный KeeleSepp: порядок событий 19–22 августа 1991 по общеизвестной истории (путч в Москве, решение Верховного Совета 20.08 поздно вечером, утром 21.08 десантники у телебашни, защитники заперлись наверху, вечером путч провалился, Исландия первой признала), упрощено, без точных цифр. Спичечные коробки в дверях лифта — рассказ, который передают («räägitakse»), не документ. Для домашнего задания — настоящие источники: https://www.teletorn.ee (история башни), https://arhiiv.err.ee (архив ERR).',
      groups: 'Утверждение — каждый одной фразой. Текст — каждый сам, вопросы на вывод сравнивают в паре; ajajoon дополняют вместе. Объяснение — пары «взрослый — ребёнок», карточку ребёнка даёте вы; в 1:1 ребёнок — вы.',
      errors: [
        '«Kui me jõudsime, rong lahkus juba» → «Kui me jõudsime, oli rong juba lahkunud» (что было раньше — enneminevik).',
        '«Pärast seda kui ta tuli, …» → «Pärast seda, kui ta oli tulnud, …» (после pärast seda, kui — обычно enneminevik).',
        '«Enne kui ma olin tulnud, …» → «Enne kui ma tulin, …» (после enne kui — lihtminevik).',
        '«Niipea kui selgus, sõdurid lahkusid» → «…, lahkusid sõdurid» (после придаточного глагол сразу).',
      ],
      notes: [
        'Формат — дело (case): по тексту восстановить, что случилось и в каком порядке, и объяснить это другому. Тема — история и память. Не спорьте о политике: задача — хронология и язык. Если ученик приехал в Эстонию позже, домашний текст может быть о том, что было в его жизни до приезда.',
        'Enneminevik (B1) — повтор одной строкой; цель B2 — связный рассказ, где связки показывают порядок (selleks ajaks, kui; niipea kui; alles siis, kui), и безличное enneminevik (otsus oli vastu võetud).',
        'Обратная связь, 2–3 цели: enneminevik для более раннего события; enne kui + lihtminevik; порядок слов после придаточного. На станции 3 сначала подсказка («Mis juhtus enne?»), исправление — только если ученик не нашёл сам.',
      ],
    },
    discover: [
      station(half(purpose(revision('013_d_revise', 'b1b2-012', 'Kirjuta ümber kolm lauset, mille õpetaja sinu vastuses matkajuhile märkis. Ütle ühe reaga, mis muutus.'), 'Sinu vastus matkajuhile saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('013_d_talk', 'Väide: ajalugu tuleb õppida perelugudest.', 'Väide: „Ajalugu tuleb õppida perelugudest, mitte õpikust.” Ütle kohe, kas oled nõus, ja üks põhjus. Siis räägi umbes minut, mida sinu pere on rääkinud ühest tähtsast päevast.', [
        'Kas oled väitega nõus? Miks?',
        'Millisest tähtsast päevast on sinu pere rääkinud ja mis oli selleks ajaks juba juhtunud?',
      ], [60, 90]), 'Sinu pere lugu on ajaloo algus: õiget ega valet mälestust ei ole.'), { task: 'S02', fluency: true }),
      'Üks-ühele: räägi ka ise üks perelugu. Ära hinda ega vaidle; kui teema on õpilasele ebamugav, küsi tema kõige varasemat mälestust. Lõpus ütle, kas õpilane ütles mõne enneminevikuvormi (oli juhtunud, olid tulnud).')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('013_d_vocab', 'Tunni sõnad.', ['iseseisvus — независимость', 'taastama — восстанавливать', 'riigipööre — переворот', 'võimu haarama — захватить власть', 'otsus — решение', 'vabatahtlik — доброволец', 'lukustama — запирать', 'läbi kukkuma — провалиться', 'tunnustama — признавать', 'riigipüha — государственный праздник']), { topic: ['riigipööre', 'riigipüha'] }), ['otsustama', 'teatama', 'julgema'])), 2, 20),
      purpose(B.diagram('013_d_scheme', 'timeline', { title: 'Skeem: neli päeva augustis.', instruction: 'Vaata ajajoont enne lugemist. Lugedes kirjuta iga punkti juurde, mis oli selleks ajaks juba juhtunud (enneminevik).', nodes: '19. august | Moskvas püütakse võimu haarata\n20. august, hilisõhtu | Toompeal võetakse vastu otsus iseseisvuse taastamisest\n21. august, hommik | sõdurid jõuavad teletorni juurde\n21. august, õhtu | riigipööre on läbi kukkunud, sõdurid lahkuvad\n22. august | esimene riik tunnustab Eesti iseseisvust' }, 'full', 'g_read'), 'Ajajoon näitab, mis juhtus enne ja mis pärast.'),
      why(teach(tag(purpose(B.reading('013_d_text', 'Loe teksti.', 'Loe teksti umbes 8 minutit. Pane sündmused ajajoonele; küsimustes 3–5 järelda ja näita lauset tekstist.', 'Neli päeva, mis muutsid kõike', [
        'Kui küsida, mis juhtus 20. augustil 1991, saab sageli lühikese vastuse: „Eesti taastas iseseisvuse.” See on õige, kuid päev ise oli palju segasem, kui ajalooõpikust paista võib. Õhtul, kui otsus lõpuks vastu võeti, ei teadnud keegi, kas järgmine hommik toob vabaduse või sõdurid. Selleks ajaks olid inimesed juba kaks päeva raadiot kuulanud ja oodanud. Paljud ei olnud öösel peaaegu üldse maganud. Need neli päeva tasub seepärast jutustada mitte ühe lausega, vaid samm-sammult, nagu need tol ajal inimeste jaoks kulgesid.',
        'Kõik oli alanud 19. augusti hommikul Moskvas. Grupp Nõukogude Liidu juhte oli püüdnud võimu enda kätte haarata. Telerist näidati terve päeva balletti „Luikede järv” ja uudiseid peaaegu ei olnud. Paljud mäletavad, et just see ballett oli kõige hirmutavam märk: kui teles ei räägita midagi, siis on juhtunud midagi suurt. Eestis kuulati samal ajal raadiot, helistati sugulastele ja küsiti üksteiselt, kas keegi teab rohkem.',
        'Eestis said poliitikud kiiresti aru, et kui nüüd ei tegutseta, võib võimalus kaduda aastateks. Ülemnõukogu kogunes Toompeale ja arutas terve päeva. Kõik ei olnud ühel meelel: mõni kartis, et kiire otsus toob kaasa veel suurema ohu, teine leidis, et ootamine on ohtlikum. Alles hilisõhtul, pärast seda, kui oli leitud piisavalt toetajaid, võeti vastu otsus Eesti riikliku iseseisvuse kohta. Selleks ajaks olid paljud inimesed juba Toompea lossi juurde tulnud, et seda vajaduse korral kaitsta.',
        'Järgmise päeva hommikul jõudsid Nõukogude sõdurid Tallinna teletorni juurde. Teletorn oli tähtis, sest sealt said inimesed teavet: kes valitseb torni, see otsustab, mida inimesed kuulevad ja näevad. Torni töötajad ja vabatahtlikud olid end aga juba ülemistesse ruumidesse lukustanud. Räägitakse, et nad olid pannud lifti ustele tikutoosid, nii et lift ei liikunud, ja treppidest üles ronida oli väga raske. Kas lugu on täpselt nii juhtunud, ei tea keegi kindlalt, kuid seda räägitakse tänapäevani. Selline lugu jääb meelde just sellepärast, et väike ja tavaline asi oli aidanud suure jõu vastu.',
        'Torni all seisid ka tavalised inimesed, kes olid kuulnud raadiost, et tornis on oht. Neil ei olnud relvi, ainult hääled ja julgus, ning mõni oli tulnud kohale otse töölt, isegi tööriided seljas. Mõni oli toonud kaasa võileibu, teine laulis, et hirm ei võtaks võimust. Pärastlõunal hakkas olukord muutuma. Niipea kui selgus, et riigipööre Moskvas oli läbi kukkunud, lahkusid sõdurid. Keegi ei saanud surma. Hiljem on paljud torni all seisnud inimesed öelnud, et nad ei olnud kunagi varem tundnud nii suurt hirmu ja samal ajal nii suurt lootust. Mõni päev hiljem tunnustas Island esimesena Eesti iseseisvust ja peagi järgnesid teised riigid.',
        'Täna on 20. august riigipüha, taasiseseisvumispäev. Noorte jaoks on see sageli lihtsalt vaba päev suve lõpus. Koolis õpitakse kuupäevad selgeks, kuid tunne, mis inimestel tol ajal oli, jääb õpikust sageli välja. Vanemad inimesed aga mäletavad, kus nad tol päeval olid: kes oli maal heinu tegemas, kes istus köögis raadio ees, kes ei saanud üldse aru, mis toimub. Iga pere lugu on erinev ja just seepärast tasub neid kuulata. Kui lapsed küsivad, miks see päev on vaba, on hea, kui keegi oskab vastata rohkemaga kui ühe kuupäevaga. Ajalugu ei ole ainult otsused ja kuupäevad, vaid ka see, mida inimesed tundsid, kui nad veel ei teadnud, kuidas kõik lõpeb.',
        'Allikas: KeeleSepp õppetekst (sündmuste järjekord ajaloo järgi, lihtsustatud).',
      ].join('\n\n'), [
        ['Mis oli juhtunud selleks ajaks, kui Ülemnõukogu otsuse vastu võttis? Nimeta üks asi.', 'paljud inimesed olid tulnud Toompea lossi juurde|oli leitud piisavalt toetajaid'],
        ['Mida olid torni töötajad ja vabatahtlikud teinud enne, kui sõdurid kohale jõudsid?', 'olid end ülemistesse ruumidesse lukustanud|olid pannud lifti ustele tikutoosid'],
        ['Miks oli ballett „Luikede järv” paljude jaoks hirmutav märk?', 'kui teles ei räägita midagi, on juhtunud midagi suurt'],
        ['Miks kirjutab autor tikutoosi loo kohta „räägitakse”? Mida ta sellega vihjab?', 'lugu ei ole kindlalt tõestatud; see on suuline lugu, mida edasi räägitakse'],
        ['Miks tasub autori arvates kuulata perede lugusid sellest ajast? Millest sa seda järeldad?', 'iga lugu on erinev; ajalugu on ka see, mida inimesed tundsid'],
      ]), 'Pärast lugemist oskad rääkida, mis neil päevadel juhtus ja mis oli juhtunud enne.'), { task: 'R10', voice: 'article', harno: 'R1' }),
      'Lugemine, 20 minutit koos sõnade, ajajoone ja pildiga. Enne lugemist küsi pealkirja järgi: mis võis muuta „kõike” nelja päevaga? Pärast: õpilane täiendab ajajoont ja näitab tekstis kolm sidendit, mis näitavad järjekorda (selleks ajaks, pärast seda, kui; niipea kui). Küsimused 3–5 on järeldusküsimused: nõua põhjendust tekstist; küsi suuliselt ka, millal sõdurid lahkusid. Tekst on kohandatud õppetekst, sündmuste järjekord on ajaloo järgi, täpseid arve pole.'), [
        '3. lõik: „pärast seda, kui oli leitud piisavalt toetajaid”; „Selleks ajaks olid paljud inimesed juba Toompea lossi juurde tulnud”.',
        '4. lõik: „olid end aga juba ülemistesse ruumidesse lukustanud”; „olid pannud lifti ustele tikutoosid”.',
        'Järeldus 2. lõigust: „kui teles ei räägita midagi, siis on juhtunud midagi suurt”.',
        'Järeldus 4. lõigust: „Kas lugu on täpselt nii juhtunud, ei tea keegi kindlalt” — „räägitakse” = suuline lugu.',
        'Järeldus 6. lõigust: „Iga pere lugu on erinev”; ajalugu on „ka see, mida inimesed tundsid”.',
      ]),
      hide(station(B.text('013_d_hook', 'Miks on 20. august vaba päev?', '20. august on Eestis riigipüha. Mis sa arvad, mis juhtus sel päeval 1991. aastal? Iga pere mäletab neid aastaid isemoodi. Kus sina või sinu pere sel ajal olite?'), 1, 10), CUT_HOOK),
      hide(purpose(B.profiles('013_d_cards', 'Juhtumi kaardid', 'Kaardid on segamini. Arva, mis juhtus kõigepealt ja mis pärast, ja ütle järjekord (nt D, B, …). Siis kuula raadiot ja kontrolli.', [
        ['A · Teletorn, lift', ['Räägitakse, et kaitsjad olid pannud lifti uste vahele tikutoosid.', 'Lift ei liikunud ja treppe on üle tuhande.'], []],
        ['B · Toompea, hilisõhtu', ['Ülemnõukogu võttis vastu otsuse „Eesti riiklikust iseseisvusest”.', 'Poolt hääletas 69 saadikut.'], []],
        ['C · Õhtu ja järgmine päev', ['Riigipööre Moskvas oli läbi kukkunud ja sõdurid lahkusid.', 'Island tunnustas esimese riigina Eesti iseseisvust.'], []],
        ['D · Moskva', ['Moskvas püüti võimu haarata.', 'Telerist näidati terve päeva balletti „Luikede järv”.'], []],
        ['E · Teletorn, hommik', ['Nõukogude langevarjurid tulid teletorni juurde.', 'Kaitsjad olid end juba torni ülemistesse ruumidesse lukustanud.'], []],
      ], '3'), 'Kaardid aitavad sul teada saada, mis neil päevadel juhtus, ja seda ka teistele rääkida.'), 'case cards as a second input (v5: one input per lesson); their events are in the reading 013_d_text and the time line 013_d_scheme'),
      hide(why(tag(purpose(B.examListen('013_d_radio', 'Raadio ajaloominut: august 1991', 'Kuula üks kord nagu uudiseid ja vali õige vastus. Kaardid aitavad.', 'choice', [
        'Tere! Siin on raadio ajaloominut. Täna räägime sellest, kuidas Eesti 1991. aasta augustis oma iseseisvuse taastas.',
        '19. augustil püüti Moskvas võimu haarata. Nõukogude Liidu telerist näidati terve päeva balletti „Luikede järv”. Keegi ei teadnud, mis järgmisel päeval juhtub.',
        '20. augusti hilisõhtul, kell 23.03, võttis Eesti Ülemnõukogu vastu otsuse Eesti riiklikust iseseisvusest. Poolt hääletas 69 saadikut. Otsuse järgi ei olnud Eesti enam Nõukogude Liidu osa, vaid jälle iseseisev riik.',
        'Järgmise päeva hommikul tulid Nõukogude langevarjurid Tallinna teletorni juurde. Selleks ajaks olid kaitsjad end juba torni ülemistesse ruumidesse lukustanud.',
        'Räägitakse, et nad olid pannud lifti uste vahele tikutoosid, nii et lift ei liikunud. Teletorni juurde tuli ka palju inimesi, kes tahtsid seda kaitsta.',
        'Õhtuks oli riigipööre Moskvas läbi kukkunud ja sõdurid lahkusid. Teletornis ei saanud keegi surma.',
        '22. augustil tunnustas Island esimese riigina Eesti iseseisvust. Nõukogude Liit tegi seda 6. septembril.',
        'Nüüd on 20. august Eestis riigipüha, taasiseseisvumispäev. Teletorni juures meenutab neid päevi mälestuskivi torni kaitsjatele. Iga pere mäletab neid päevi isemoodi.',
      ], [
        ['Kui Ülemnõukogu 20. augusti hilisõhtul hääletas, mis oli selleks ajaks Moskvas juba juhtunud?', 'seal oli püütud võimu haarata', 'riigipööre oli läbi kukkunud', 'Island oli Eestit tunnustanud'],
        ['Kui langevarjurid hommikul teletorni juurde jõudsid, mida olid kaitsjad juba teinud?', 'nad olid end ülemistesse ruumidesse lukustanud', 'nad olid tornist lahkunud', 'nad olid sõdurid ise sisse lasknud'],
        ['Miks ei saanud sõdurid räägitava loo järgi liftiga torni üles sõita?', 'kaitsjad olid pannud lifti uste vahele tikutoosid', 'lift oli juba enne katki läinud', 'teletornis ei olnud elektrit'],
        ['Mis oli juhtunud selleks ajaks, kui sõdurid õhtul teletornist lahkusid?', 'riigipööre Moskvas oli läbi kukkunud', 'Island oli Eestit tunnustanud', 'Ülemnõukogu oli otsuse tühistanud'],
        ['Mis juhtus pärast seda, kui Ülemnõukogu oli otsuse vastu võtnud?', 'järgmisel hommikul tulid langevarjurid teletorni juurde', 'Moskvas püüti võimu haarata', 'telerist näidati balletti'],
        ['Mida näidati 19. augustil terve päeva Nõukogude Liidu telerist?', 'balletti „Luikede järv”', 'uudiseid Moskvast', 'filmi Tallinna teletornist'],
        ['Mis on 20. august tänapäeval Eestis?', 'riigipüha, taasiseseisvumispäev', 'tavaline tööpäev', 'teletorni sünnipäev'],
        ['Mis juhtus 22. augustil 1991 ja kes tegi seda esimesena?', 'Island tunnustas esimese riigina Eesti iseseisvust', 'Nõukogude Liit tunnustas Eesti iseseisvust', 'teletorn avati külastajatele'],
      ], 'g_read', 1), 'Kui tead, mis oli juhtunud enne, saad loost õigesti aru ja oskad seda edasi rääkida.'), { voice: 'news', task: 'L02', harno: 'L1' }), OLD_WHY['013_d_radio']), 'a 1.5-min history minute heard once (audit 2026-11-25: a long text heard once; B2 input = reading 400–600 words): replaced by the one input 013_d_text'),
      hide(B.know('013_d_know', 'Tallinna teletorn avati 11. juulil 1980. See on 314 meetrit kõrge ja oli valmimisel Eesti kõrgeim ehitis. Tornis on ajaloonäitus, kus saab kuulata ka 1991. aasta augustisündmuste lugu.', 'Tallinna Teletorn, teletorn.ee („Ajalugu”)'), CUT_TIP),
    ],
    practice: [
      station(teach(B.notice('013_p_notice', 'Märka: mis oli selleks ajaks juba juhtunud?', [
        'Tekstist: Selleks ajaks olid inimesed juba kaks päeva raadiot kuulanud. · Alles hilisõhtul, pärast seda, kui oli leitud piisavalt toetajaid, võeti otsus vastu. · Niipea kui selgus, et riigipööre oli läbi kukkunud, lahkusid sõdurid.',
        'Kordamine (B1): enneminevik = olema lihtminevikus + -nud: ma olin teinud; eitus: ta **ei olnud** varem näinud · B2: kaks minevikusündmust ühes lauses — varasem enneminevikus, hilisem lihtminevikus: Kui vanaisa koju **jõudis**, **oli** vanaema juba tunde raadiot kuulanud.',
        'Sidendid: selleks ajaks, kui … — naabrid **olid** juba kogunenud · pärast seda, kui … oli + -nud · niipea kui + lihtminevik: niipea kui ta tööle **läks** … · alles siis, kui … — alles siis **said** nad magama minna · enne kui + lihtminevik',
        'Umbisikuline enneminevik: otsus oli juba vastu **võetud** · hilisem sündmus lihtminevikus: raadiost **kuulsid** nad uudist · sõnajärg: Kui ma Eestisse tulin, olin ma juba …',
        'Vene keeles „когда он пришёл, она уже слушала радио” — eesti keeles varasem asi enneminevikus: oli juba kuulanud.',
      ], 'full'), 'Kordamine ühe minutiga (olin teinud, oli tulnud) — B1. Siis B2 samm: sidendid, mis näitavad järjekorda. Joonista tahvlile kaks punkti ajajoonel ja küsi iga lause juures: „Mis juhtus enne?” Rõhutatud on ainult vormid, mida õppija vanaisa loos ise kirjutab. L1 rida: vene keeles üks minevik, eesti keeles varasem asi enneminevikus.'), 3, 23),
      hide(why(teach(purpose(B.transformation('013_p_join', 'Minu ajajoone laused.', 'Need on õppijate ajajoonte märkmed. Tee kahest lausest üks antud sidendiga; varasem sündmus läheb enneminevikku.', [
        ['Ma tulin Eestisse. Enne seda lõpetasin ma ülikooli.', 'kui … juba', 'Kui ma Eestisse tulin, olin ma juba ülikooli lõpetanud.|Kui ma Eestisse tulin, olin juba ülikooli lõpetanud.'],
        ['Ma alustasin kursusega. Enne seda töötasin ma kaks aastat Narvas.', 'enne kui', 'Enne kui ma kursusega alustasin, olin ma kaks aastat Narvas töötanud.|Enne kui ma kursusega alustasin, olin kaks aastat Narvas töötanud.'],
        ['Mu tütar sündis. Me olime juba Tartusse kolinud.', 'selleks ajaks, kui', 'Selleks ajaks, kui mu tütar sündis, olime me juba Tartusse kolinud.|Selleks ajaks, kui mu tütar sündis, olime juba Tartusse kolinud.'],
        ['Ma läksin pensionile. Siis hakkasin ma eesti keelt õppima.', 'pärast seda, kui', 'Pärast seda, kui ma olin pensionile läinud, hakkasin ma eesti keelt õppima.|Pärast seda, kui ma olin pensionile läinud, hakkasin eesti keelt õppima.'],
        ['Ma sain esimese palga. Kohe pärast seda ostsin emale kingituse.', 'niipea kui', 'Niipea kui ma esimese palga sain, ostsin ma emale kingituse.|Niipea kui ma esimese palga sain, ostsin emale kingituse.'],
        ['Ma kuulsin vanaema lugu. Alles siis sain aru, kui tähtis see päev oli.', 'alles siis, kui', 'Alles siis, kui ma olin vanaema lugu kuulnud, sain ma aru, kui tähtis see päev oli.|Ma sain aru, kui tähtis see päev oli, alles siis, kui ma olin vanaema lugu kuulnud.'],
        ['Kaitsjad lukustasid end üles. Hommikul tulid sõdurid teletorni juurde.', 'kui … juba', 'Kui sõdurid hommikul teletorni juurde tulid, olid kaitsjad end juba üles lukustanud.'],
        ['Keegi pani lifti uksed tikutoosidega kinni. Sõdurid ei saanud liftiga üles.', 'kuna … olid … (umbisikuline)', 'Kuna lifti uksed olid tikutoosidega kinni pandud, ei saanud sõdurid liftiga üles.'],
      ], 'full', 'g_notice'), 'Ajajoone märkmetest saab sidus lugu: kuulaja teab kohe, mis juhtus enne ja mis pärast.'),
      'Tee esimene lause koos. Kõigepealt vihje („Mis juhtus enne? Kus on tegusõna?”), parandus alles siis, kui õpilane ise ei leia. Kontrolli sõnajärge: kõrvallause ees → pealauses tegusõna kohe (olin ma). Kahe viimase lause sisu tuleb tekstist.'), [
        'Varasem sündmus (ülikool) → enneminevik: olin lõpetanud.',
        'enne kui + lihtminevik (alustasin); varasem → olin töötanud.',
        'selleks ajaks, kui + lihtminevik; varasem → olime kolinud.',
        'pärast seda, kui + enneminevik: olin läinud; hilisem → hakkasin.',
        'niipea kui = kohe pärast: lihtminevik mõlemas osas (sain, ostsin).',
        'alles siis, kui + enneminevik: olin kuulnud; hilisem → sain aru.',
        'Varasem sündmus (lukustasid) → enneminevik: olid lukustanud.',
        'Tegija pole tähtis → umbisikuline enneminevik: olid kinni pandud.',
      ]), CUT_V6_FORM),
      why(purpose(B.formtext('013_p_story', 'Vanaisa lugu: 20. august meie peres.', 'Loe pere lugu ja kirjuta sulgudes olev tegusõna sobivas vormis. Mõtle: mis juhtus enne (enneminevik) ja mis pärast (lihtminevik)? Panka ei ole.', '20. august meie köögis', [
        'Minu vanaisa töötas 1991. aastal Tartus bussijuhina. Kui ta 20. augusti õhtul koju [jõudis] (jõudma), [oli] (olema) vanaema raadiot kuulanud juba mitu tundi.',
        'Nad ei teadnud, mis homme juhtub. Selleks ajaks [olid] (olema) naabrid juba nende kööki kogunenud, sest kellelgi teisel ei olnud head raadiot.',
        'Hilisõhtul [kuulsid] (kuulma) nad, et otsus iseseisvuse kohta oli vastu [võetud] (võtma). Vanaisa rääkis hiljem, et ta [ei olnud] (olema, eitus) kunagi varem näinud, et vanaema nutab.',
        'Järgmisel hommikul [läks] (minema) ta ikkagi tööle. Niipea kui ta bussijaama [jõudis] (jõudma), küsisid kõik ainult üht: mis teletornis toimub?',
        'Alles õhtul, pärast seda, kui sõdurid [olid] (olema) lahkunud, [said] (saama) nad rahulikult magama minna.',
      ]), 'Samamoodi jutustad lapsele, mis juhtus enne ja mis pärast.'), [
        'Hilisem sündmus (jõudis koju) → lihtminevik: jõudis.',
        'Varasem, juba mitu tundi → enneminevik: oli (kuulanud).',
        'selleks ajaks → enneminevik: olid (kogunenud); naabrid on mitmus.',
        'Sündmus → lihtminevik: kuulsid.',
        'Tegija pole tähtis, varasem → umbisikuline enneminevik: oli vastu võetud.',
        'Eitus enneminevikus: ei olnud (näinud).',
        'Sündmus → lihtminevik: läks.',
        'niipea kui + lihtminevik: jõudis.',
        'pärast seda, kui + enneminevik: olid (lahkunud).',
        'Hilisem sündmus → lihtminevik: said.',
      ]),
      hide(why(purpose(tag(B.table('013_p_register', 'Pere jutt või ajalootekst?', 'Vasakul on lause pere jutust. Paremas veerus on sama mõte ajalootekstis. Kirjuta lünka puuduv sõna.', 'Pere jutt, Ajalootekst', [
        'Moskvas tahtsid mõned juhid võimu endale. | Moskvas püüti võimu [haarata].',
        'Toompeal otsustati, et Eesti on jälle vaba. | Toompeal võeti vastu [otsus] iseseisvuse kohta.',
        'Sõdurid tulid torni juurde. | Nõukogude sõdurid [jõudsid] teletorni juurde.',
        'Inimesed panid ennast tornis luku taha. | Kaitsjad olid end ülemistesse ruumidesse [lukustanud].',
        'Moskva asi ei õnnestunud. | Riigipööre [kukkus] läbi.',
        'Island ütles esimesena, et Eesti on riik. | Island [tunnustas] esimesena Eesti iseseisvust.',
        'Keegi ei saanud surma. | Sündmustes ei [hukkunud] keegi.',
        'Nüüd on see päev vaba. | Täna on 20. august [riigipüha].',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas pere jutt kõlab ajalootekstis.'), [
        'tahtsid võimu endale → püüti võimu haarata (umbisikuline).',
        'otsustati → võeti vastu otsus (nimisõna).',
        'tulid → jõudsid (kohale).',
        'panid luku taha → olid lukustanud (enneminevik).',
        'ei õnnestunud → kukkus läbi.',
        'ütles, et on riik → tunnustas (mida?) iseseisvust.',
        'ei saanud surma → ei hukkunud.',
        'vaba päev → riigipüha.',
      ]), CUT_V6_REGISTER),
      voiceCorner('013_p_voice', 'paus enne kui-lauset.', 'Kuula õpetajat ja loe järele. Pikas lauses tee koma juures väike paus; hääl jääb enne pausi üles.', [
        'Kui vanaisa koju jõudis, oli vanaema raadiot kuulanud juba mitu tundi.',
        'Selleks ajaks, kui sõdurid kohale jõudsid, olid kaitsjad end juba lukustanud.',
        'Niipea kui selgus, et riigipööre oli läbi kukkunud, lahkusid sõdurid.',
        'Alles siis, kui kõik oli läbi, said inimesed rahulikult magama minna.',
      ], 'intonatsioon', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — intonatsioon pikas lauses. Kui-lause või selleks ajaks, kui … lõpus jääb hääl üles ja tuleb väike paus; alles pealause lõpus langeb hääl. Nii kuuleb kuulaja, et lugu jätkub, ja saab aru, mis juhtus enne. Loe iga rida ette, õppija loeb järele, siis üksi; sina ütled, kas paus ja hääle tõus olid õiges kohas. Sama intonatsioon aitab jaamas 4 lapsele selgitades.'),
      purpose(draft('013_p_draft', 'selgitus lapsele', 'Kirjuta selgituse algus, vähemalt 8 lühikest lauset: mis juhtus 1991. aasta augustis ja mis oli juhtunud enne.', 'grammatika (enneminevik varasema sündmuse jaoks; sidendid selleks ajaks, kui … ja pärast seda, kui …)'), 'Selgituse algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('013_t_plan', 'Selgitus lapsele: plaan (3 minutit).', 'Sõbra kümneaastane laps küsib: „Miks me 20. augustil koolis ei käi? Mis siis juhtus?” Kirjuta märksõnad. Edukriteeriumid: 1) sündmused on õiges järjekorras; 2) vähemalt kolm korda ütled, mis oli juhtunud enne (enneminevik); 3) laused on lühikesed ja raske sõna on selgitatud.', ['Mis juhtus Moskvas ja Toompeal?', 'Mis oli juhtunud enne, kui sõdurid teletorni jõudsid?', 'Kuidas kõik lõppes ja miks see päev on riigipüha?', 'Üks pere mälestus (või minu ajajoon):'], 1), 'Plaan aitab sul selgitada lihtsalt ka siis, kui laps küsib midagi ootamatut.'), 4, 25, { final: 'explain' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('013_t_child', 'Laps küsib (8–10 minutit).', 'Õpetaja on kümneaastane laps. Selgita, mis juhtus 1991. aasta augustis ja miks 20. august on riigipüha. Kontrolli, kas laps sai aru.',
        'Olukord: sõbra kümneaastane laps küsib: „Miks me 20. augustil koolis ei käi? Mis siis juhtus?”\nSinu eesmärk: laps saab aru, mis juhtus ja mis oli juhtunud enne, ning kuuleb ühte pere mälestust.\nPiirang: laps on kümneaastane — kasuta lühikesi lauseid ja selgita iga rasket sõna.\nAbikaart: Kõigepealt otsustati Toompeal … · Selleks ajaks olid inimesed … · Raadios teatati, et …\nLisaväljakutse: räägi üks pere mälestus ja ütle, miks inimesed julgesid torni alla minna.',
        'Lapse kaart on õpetajal: mida ta juba „teab” ja mida ta valesti arvab.',
        [], []), 'Laps jutustab sinu loo homme klassis edasi.'), 'mediation',
      ['Kõigepealt otsustati Toompeal …', 'Selleks ajaks olid inimesed …', 'Raadios teatati, et …'],
      'Räägi üks pere mälestus ja ütle, miks inimesed julgesid torni alla minna.', { task: 'S13', fluency: true }),
      'Selgitus lapsele (v6 §2 d, mediation: tekstist saadud teadmine läheb inimesele, kes seda ei tea). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Õpetaja kaart (kümneaastane laps). Varjatud info: oled koolis kuulnud, et „20. augustil sai Eesti esimest korda riigiks” (vale: iseseisvus taastati, riik oli olnud ka enne); sa ei tea, mis on riigipööre ega Ülemnõukogu; vanaisa on rääkinud tikutoosidest, aga sina arvad, et sõdurid tulistasid. Ütle seda ainult siis, kui õpilane küsib, või kasuta takistustena ükshaaval: 1) „Aga õpetaja ütles, et Eesti sündis siis!” (õpilane parandab: taastas iseseisvuse, riik oli olnud ka varem); 2) „Mis on riigipööre?” (õpilane selgitab lihtsalt); 3) „Kas sõdurid tulistasid?” (ei, keegi ei saanud surma; nad lahkusid, kui …). Õnnestunud, kui: sündmused on õiges järjekorras, vähemalt kolm enneminevikuvormi (oli juhtunud, olid lukustanud …), raske sõna on selgitatud ja õpilane kontrollib lõpus, kas laps sai aru. Seejärel üks tugevus ja üks parandus.'), 4, 22, { final: 'explain' }),
      exitTalk('013_t_say', 'Ütle 30 sekundiga lapsele, miks 20. august on riigipüha. Ütle ka, mis oli juhtunud enne.', ['Mis juhtus 20. augustil?', 'Mis oli juhtunud enne?', 'Kuidas kõik lõppes?'], 'Kas sündmused on õiges järjekorras ja kas on vähemalt üks enneminevikuvorm (oli juhtunud, olid lukustanud)?', 'S13', false),
      keepPlace(purpose(selfCheck('013_t_self', ['Panin tekstist sündmused ajajoonele ja järeldasin, mis oli juhtunud enne.', 'Näitasin järjekorda: selleks ajaks, kui …; pärast seda, kui … oli …; niipea kui …; enne kui …', 'Selgitasin lapsele lihtsalt, mis juhtus 1991. aasta augustis, ka siis, kui ta arvas valesti.'], 'Ajajoon valmis', 'Ma oskan sündmuste järjekorda selgitada'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(mediaLog(purpose(B.examWriting('013_t_explain', 'Kodus: selgitus lapsele (umbes 140 sõna) koos päris allikaga.', `Lõpeta tunni mustand: selgitus lapsele, 140–160 sõna, üks fakt päris allikast lingiga (https://www.teletorn.ee või https://arhiiv.err.ee). ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Selgitus kümneaastasele lapsele: miks 20. august on Eestis riigipüha.',
        points: ['mis juhtus 20. ja 21. augustil 1991', 'mis oli juhtunud enne (Moskva)', 'mis juhtus pärast', 'pere mälestus ja fakt allikast koos lingiga'],
        words: [140, 160],
      }), 'Laps saab sinu selgitusest aru ja allikast saab ta ise edasi lugeda.')), 4)), { task: 'W12', main: true, level: 4 }),
      writingRubric('013_t_rubric', 'Hindamisjuhend: selgitus lapsele (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 140 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „1991. aastal Moskvas oli riigipööre. Siis Eesti võttis otsuse, et on vaba. Hommikul sõdurid tulid teletorni, aga inimesed juba lukustasid uksed. Õhtul sõdurid läksid ära. Minu vanaema oli siis Narvas ja ta kartis. Allikas: teletorn.ee.” Hinnang: ülesanne 2 (kõik osad on olemas, kuid raske sõna „riigipööre” on lapsele selgitamata ja allikal pole pealkirja), ülesehitus 2 (järjekord on õige, kuid sidendeid on vähe: siis, hommikul, õhtul), sõnavara 2 („võttis otsuse” → võttis vastu otsuse; „läksid ära” → lahkusid), grammatika 1 („inimesed juba lukustasid” → olid juba lukustanud — varasem sündmus; „Siis Eesti võttis” → Siis võttis Eesti; „Hommikul sõdurid tulid” → Hommikul tulid sõdurid). Kui õppija parandab enneminevikku ja sõnajärge ning selgitab ühe raske sõna, saab ta 9/12 (75 %).', true),
      hide(station(B.text('013_t_ask', 'Laps küsib', 'Sõbra kümneaastasel lapsel (või sinu lapselapsel) on palve: „Räägi mulle, miks me 20. augustil koolis ei käi. Mis siis juhtus?” Ta tahab lühikest ja selget vastust, mis juhtus — ja kuulda ka sinu pere mälestust sellest ajast.'), 4, 15, { final: 'explain' }), 'the child\'s question: it is in the plan 013_t_plan and the role card 013_t_child (v5: Kasuta ≤ 5 blocks)'),
      hide(tag(purpose(B.writing('013_t_start', 'Tunnis: selgituse algus.', 'Räägi plaan õpetajale, siis kirjuta selgituse kaks-kolm esimest lauset lapsele arusaadavalt.', [2, 3], [], 0, 'g_use'), 'Esimesed laused näitavad, kas laps saab aru, mis juhtus enne ja mis pärast.'), { task: 'W12', level: 3 }), CUT_EXTRA),
      hide(extension(teach(tag(purpose(B.speaking('013_t_more', 'Minu ajajoon', 'Joonista oma elu ajajoon viie punktiga. Õpetaja küsib: „Mis oli selleks ajaks juba juhtunud, kui …?”', [
        'Viis punkti: sünd, kool, õpingud või esimene töö, kolimine, eesti keele algus.',
        'Mis oli juba juhtunud, kui sa Eestisse tulid või eesti keelt õppima hakkasid?',
        'Mida sa ei olnud selleks ajaks veel teinud?',
      ], [120, 180], ['Selleks ajaks olin ma juba …', 'Kui ma …, ei olnud ma veel …', 'Enne kui ma …, olin …']), 'Sinu ajajoon on sinu enda lugu — seal muutub enneminevik loomulikuks.'), { task: 'S07', fluency: true }),
      'Kui aega jääb (12 min). Joonista ka ise oma ajajoon ja küsi esimesena õpilaselt. Iga õige enneminevikuga vastus = punkt; siis küsib õpilane sinult.'), 12), CUT_EXTRA),
      hide(why(tag(exitCheck(purpose(B.gaps('013_t_exit', 'Kontrolli end: mis oli enne?', 'Kirjuta sulgudes oleva tegusõna õige vorm.', [
        'Kui me kinno jõudsime, oli film juba [alanud]. (algama)',
        'Enne kui ma Eestisse [tulin], olin ma aasta eesti keelt õppinud. (tulema)',
        'Selleks ajaks, kui külalised tulid, [olime] me laua juba katnud. (olema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas enneminevik on käes.')), {}), OLD_WHY['013_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('013_t_home', 'Kodus: räägi 1 minut.', 'Salvesta 1 minut: mis oli sinu elus juba juhtunud, kui sa Eestisse tulid või eesti keelt õppima hakkasid?', [
        'Mis oli selleks ajaks juba juhtunud?',
        'Mida sa ei olnud veel teinud?',
      ], [60, 120]), 'Õpetaja kuulab sinu ajajoone enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('013_t_homework', ['1. Selgitus lapsele, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-014': {
    title: 'Viga, millest ma õppisin',
    phases: grammar('Kordamine: tingiv kõneviis (peaksin, võiksin) · B2: tingiva kõneviisi minevik kahetsuses ja kriitikas — oleksin pidanud …, poleks tohtinud …, oleks võinud …; kui oleksin …, ei oleks …'),
    format: 'debate',
    topic: 'money',
    canDo: 'Ma saan aru umbes 3,5-minutilisest raadiosaatest telefonipettusest, ütlen tingiva kõneviisi minevikus, mida oleks pidanud tegema teisiti, arutlen väitlusel märksõnakaartidega, kes peaks kahju kandma, ja kirjutan umbes 180-sõnalise arvamuse.',
    teacherPage: {
      goal: 'Радиобеседа о мошенничестве (2 голоса, 3 мин), прошедшее условное (oleksin pidanud, poleks tohtinud), дебаты с ключевыми словами; дома мнение 180 слов.',
      core: [1, 2, 4], alt: 3,
      short: 'План Б: утверждение (3 мин); радио — один раз и утверждения 1–6; станция 3 — правило и 4 преобразования; дебаты по 2 аргумента без нового обстоятельства.',
      hook: '«Väide: inimene õpib ainult oma vigadest, mitte teiste omadest.» Ученик сразу говорит, согласен ли он, и одну причину; потом минуту — об одной своей ошибке, из которой он чему-то научился (деньги, язык, работа, поездка). Вы рассказываете свою последним. Скажите вслух: жертвы мошенников — не «глупые», мошенники работают профессионально.',
      plan: [
        '0–5: станция 1 — «Parandatud versioon»: ученик переписывает три предложения, отмеченные в черновике или объяснении ребёнку (урок 013), и говорит одной строкой, что изменилось; потом утверждение-вопрос урока (см. выше) одной фразой',
        '5–25: станция 2 — 10 слов и 3 слова на повтор из модуля 2 (2 мин), схема мошеннического звонка и картинка (3 мин), радиобеседа дважды (8 мин), 10 утверждений, ложные исправить (7 мин)',
        '25–45: станция 3 — правило: tingiv kõneviis одной строкой, прошедшее условное (oleksin pidanud, poleks tohtinud) (3 мин), история соседа с 10 пропусками без банка (5 мин), уголок произношения: shadowing за гостьей радио (3 мин), черновик мнения (9–10 мин, обратная связь — только прошедшее условное, отметьте три предложения)',
        '45–68: станция 4 — дебаты с карточками (до 4 мин) + новое обстоятельство, общее предложение одной фразой (абикарта — слабому, Lisaväljakutse — сильному), разбор: одна сильная сторона и одна поправка',
        '68–75: выход: 30 секунд — что надо было сделать иначе и кто должен нести ущерб; самооценка 0–1–2 + своё предложение; домашнее задание: закончить мнение (170–190 слов) — его читает и отвечает однокурсник, запись 1 мин, Harjuta → moodul 3',
        'Kui aega jääb (75–90): «Hoiatuslugu» — ученик за 2 минуты рассказывает свою ошибку «члену семьи» пятью шагами (фон, событие, что было до, чему научился, oleksin pidanud), вы задаёте два вопроса',
      ],
      sources: 'Радиобеседа и Tiina — учебный текст KeeleSepp, вымышленный человек; схема звонка (посылка → «отдел безопасности банка» → «полиция», просьба подтвердить Smart-ID, запрет перезванивать и рассказывать) — по общему описанию полиции и банков, без точных сумм. Советы: https://pettuseinfo.ee.',
      groups: 'Утверждение — каждый одной фразой. Радио — каждый сам, проверка в паре. Дебаты: пары A/B, потом общее предложение; вы ведёте время. В 1:1 вы берёте карточку, которую ученик не выбрал.',
      errors: [
        '«Ma oleks pidanud» → «Ma oleksin pidanud» (к «ma» — -ksin; «oleks» — к ta).',
        '«Ma oleksin pidanud kohe toru ära panna» → «… ära panema» (pidama + ma-инфинитив); но «poleks tohtinud vajutada» (tohtima + da).',
        '«Kui ma oleksin helistanud, raha ei kadunud» → «…, ei oleks raha kadunud» (обе части — условное прошедшее; глагол сразу после придаточного).',
        '«Pank oleks võinud peatama» → «… peatada» (võima + da-инфинитив).',
      ],
      notes: [
        'Формат — дебаты: кто должен нести ущерб от мошенничества — банк или клиент. Ученик не обязан рассказывать о своих потерях; не расспрашивайте о суммах.',
        'Tingiv kõneviis (B1) — повтор одной строкой. Цель B2 — прошедшее условное как средство оценки: сожаление (oleksin pidanud), критика (pank oleks võinud), нереальное прошлое (kui oleksin …, ei oleks …).',
        'Карточки содержат только 2–3 ключевых слова на аргумент: ученик сам строит из них предложение и пример. Не подсказывайте готовые фразы. Обратная связь, 2–3 цели: oleksin / oleks + -nud, инфинитив после pidama (-ma) и tohtima / võima (-da), ответ на аргумент партнёра.',
      ],
    },
    discover: [
      station(half(purpose(revision('014_d_revise', 'b1b2-013', 'Kirjuta ümber kolm lauset, mille õpetaja sinu selgituses lapsele märkis. Ütle ühe reaga, mis muutus.'), 'Sinu selgitus lapsele saab paremaks ja sa näed oma vigu.')), 1, 5),
      hide(inLesson(teach(tag(purpose(B.speaking('014_d_talk', 'Väide: inimene õpib ainult oma vigadest.', 'Väide: „Inimene õpib ainult oma vigadest, mitte teiste omadest.” Ütle kohe, kas oled nõus, ja üks põhjus. Siis räägi umbes minut ühest veast, millest sa midagi õppisid.', [
        'Kas oled väitega nõus? Miks?',
        'Mis juhtus, mida sa sellest õppisid ja mida teeksid nüüd teisiti?',
      ], [60, 90]), 'Sinu enda viga on tunni esimene näide.'), { task: 'S07', fluency: true }),
      'Üks-ühele: räägi enne ise lühidalt üks oma viga (näiteks keeleviga, mis tegi kõigile nalja). Ära paranda; lõpus küsi: „Mida sa oleksid pidanud tegema teisiti?” ja kuula, kas tuleb tingiva kõneviisi minevik.')), CUT_V6_HOOK),
      station(half(withReview(tag(B.vocab('014_d_vocab', 'Tunni sõnad.', ['petis — мошенник', 'pettus — обман', 'kahju — ущерб', 'hüvitama — возмещать', 'kaotama — терять', 'kinnitama — подтверждать', 'kahtlane — подозрительный', 'toru ära panema — положить трубку', 'kahetsema — сожалеть', 'vastutama — отвечать (за что)']), { topic: ['hüvitama'] }), ['õiglane', 'nõudma', 'süüdistus'])), 2, 20),
      purpose(B.diagram('014_d_scheme', 'flow', { title: 'Skeem: petukõne viis sammu.', instruction: 'Vaata skeemi enne kuulamist. Kuulates märgi, mis sammus oleks helistatav võinud kõne katkestada.', nodes: 'Hirm: „Teie kontolt tehakse kahtlast makset!”\nKiirustamine: „Iga minut on tähtis.”\nUsaldus: „Me oleme teie poolel. Kohe helistab ka politsei.”\nKinnitus: „Kinnitage päring oma PIN-koodiga.”\nSaladus: „Ärge rääkige sellest kellelegi.”' }, 'full', 'g_read'), 'Skeem näitab, kuidas petukõne on üles ehitatud ja kus seda saab katkestada.'),
      why(teach(tag(purpose(B.examListen('014_d_listen', 'Kuulamine: viga, millest räägitakse harva.', 'Raadiosaates räägib naine, kuidas ta langes telefonipettuse ohvriks. Loe enne väited läbi. Kuula saadet kaks korda ja märgi, kas väide on õige või vale.', 'truefalse', [
        'Saatejuht: Tere! Saates „Rahakott” räägime täna vigadest, mida on teinud paljud, aga millest räägitakse harva. Stuudios on Tiina, kes kaotas eelmisel aastal petturitele oma säästud. Tiina, aitäh, et tulite. Mis juhtus?',
        'Tiina: Tere! See oli tavaline reede õhtu. Olin just palga saanud ja istusin köögis. Kõigepealt helistas keegi, kes ütles, et on kullerfirmast: minu pakil on aadressis viga. Ma ootasin tõesti pakki, nii et see ei tundunud üldse kahtlane.',
        'Saatejuht: Ja siis?',
        'Tiina: Ta saatis lingi ja palus seal oma andmed kinnitada. Ma tegin seda. Kümme minutit hiljem helistas mees, kes ütles, et on panga turvaosakonnast. Ta teadis mu nime ja isegi seda, millises pangas mul konto on. Ta ütles, et minu kontolt tehakse just praegu kahtlast makset välismaale.',
        'Saatejuht: Kuidas te end tundsite?',
        'Tiina: Ma olin paanikas. Tema hääl oli rahulik ja viisakas, täpselt nagu päris pangatöötajal. Ta ütles, et makse tuleb kohe peatada ja selleks pean kinnitama Smart-ID päringu. Ma küsisin, kas võin ise panka tagasi helistada. Ta vastas, et siis on juba hilja.',
        'Saatejuht: Ja te kinnitasite päringu.',
        'Tiina: Jah. Ja siis veel ühe. Alles siis, kui ta ütles, et kohe helistab ka politsei ja ma ei tohi sellest kellelegi rääkida, hakkasin kahtlema. Panin toru ära ja helistasin panga ametlikule numbrile. Selleks ajaks oli raha juba kadunud.',
        'Saatejuht: Mida te praegu mõtlete, kui seda meenutate?',
        'Tiina: Kõige rohkem kahetsen, et ma ei pannud toru kohe ära. Oleksin pidanud aru saama juba siis, kui ta mind kiirustas. Pank ei palu kunagi telefonis PIN-koodi sisestada. Ma teadsin seda, aga hirm oli tugevam kui teadmine. Ja ma poleks tohtinud vajutada kulleri lingile. Hiljem sain aru, et just sealt said nad minu andmed. Kui ma oleksin lingi asemel ise kullerfirma lehe avanud, ei oleks teist kõnet ilmselt tulnudki.',
        'Saatejuht: Paljud kuulajad küsivad: kas pank hüvitas kahju?',
        'Tiina: Ei hüvitanud. Pank ütles, et kinnitasin maksed ise. Alguses olin väga vihane. Praegu saan aru, et ka pangal on oma reeglid, aga ma arvan siiski, et nii suure makse oleks pank võinud vähemalt peatada ja mulle helistada.',
        'Saatejuht: Kas politsei sai petturid kätte?',
        'Tiina: Ei saanud. Politseis öeldi, et raha liigub väga kiiresti mitme konto kaudu välismaale. Aga minu avaldus aitas neil näha, kuidas need petturid töötavad. Seepärast tasub pettusest alati teatada, isegi kui raha tagasi ei saa.',
        'Saatejuht: Mida te teistele soovitate?',
        'Tiina: Kui keegi helistab ja tekitab hirmu, pange toru ära ja helistage ise. Rääkige oma vanematele ja lastele, sest petturid valivad sageli just neid. Ja ärge häbenege: mina häbenesin pikka aega ega rääkinud kellelegi. Lõpuks rääkisin oma loo kõigepealt pere jututoas. Sellest ajast saadik on mu ema kaks korda toru ära pannud.',
        'Saatejuht: Aitäh, Tiina, et julgesite rääkida!',
      ], [
        ['Esimene kõne tuli inimeselt, kes ütles, et ta on kullerfirmast.', true],
        ['Tiina ei oodanud tol ajal ühtegi pakki.', false],
        ['Teine helistaja teadis, millises pangas on Tiina konto.', true],
        ['Helistaja lubas, et Tiina võib ise panka tagasi helistada.', false],
        ['Tiina kinnitas ainult ühe Smart-ID päringu.', false],
        ['Tiina hakkas kahtlema alles siis, kui helistaja keelas tal teistele rääkida.', true],
        ['Kui Tiina panga ametlikule numbrile helistas, oli raha juba kadunud.', true],
        ['Tiina ei teadnud varem, et pank ei palu telefonis PIN-koodi sisestada.', false],
        ['Tiina arvates oleks pank võinud nii suure makse peatada.', true],
        ['Tiina loost on tema perele hiljem kasu olnud.', true],
      ], 'g_read'), 'Kuuled, kuidas petukõne käib ja mida inimene hiljem kahetseb.'), { voice: 'interview', task: 'L05' }),
      'Kuulamine, 20 minutit koos sõnade, skeemi ja pildiga (umbes 3,5 minutit, kaks korda). Enne kuulamist loeb õpilane väited ja joonib alla võtmesõnad. Pärast: õpilane parandab valed väited ja leiab saatest kolm kahetsuse või kriitika lauset (oleksin pidanud, poleks tohtinud, oleks võinud). Väide 10 on järeldus (ema on kaks korda toru ära pannud). Saade on õppetekst, Tiina on välja mõeldud.'), [
        'Õige: „helistas keegi, kes ütles, et on kullerfirmast”.',
        'Vale: „Ma ootasin tõesti pakki.”',
        'Õige: „Ta teadis mu nime ja isegi seda, millises pangas mul konto on.”',
        'Vale: „Ma küsisin, kas võin ise panka tagasi helistada. Ta vastas, et siis on juba hilja.”',
        'Vale: „Jah. Ja siis veel ühe.” — kaks päringut.',
        'Õige: „Alles siis, kui ta ütles, et … ma ei tohi sellest kellelegi rääkida, hakkasin kahtlema.”',
        'Õige: „Selleks ajaks oli raha juba kadunud.”',
        'Vale: „Ma teadsin seda, aga hirm oli tugevam kui teadmine.”',
        'Õige: „nii suure makse oleks pank võinud vähemalt peatada”.',
        'Õige (järeldus): „Sellest ajast saadik on mu ema kaks korda toru ära pannud.”',
      ]),
      hide(station(B.text('014_d_hook', 'Hääleta kohe!', 'Kas sulle või su tuttavale on kunagi helistatud „pangast” või „politseist” ja küsitud koodi? Jah, ei või ei tea? Ütle üks lause.'), 1, 10), CUT_HOOK),
      hide(B.chart('014_d_chart', 'Pettused Eestis 2025: kui palju raha inimesed kaotasid', { kind: 'bar', unit: 'mln €', series: ['2025'], rows: ['Telefonipettused | 11,5', 'Investeerimispettused | 6,3', 'Ettevõtete pettused | 2,7', 'Müügipettused | 1,7'], source: 'Eesti Pangaliit, „Pettuste ennetamine” (pangaliit.ee): 2025. aastal langes pettuse ohvriks 3685 inimest, kahju kokku ligi 31 miljonit eurot' }), CUT_STATS),
      hide(tag(purpose(B.writing('014_d_chartq', 'Sõnum pere jututuppa.', 'Kirjuta graafiku põhjal 2–3 lauset: üks arv, mis sind üllatas, ja üks hoiatus oma perele.', [2, 3], [], 0, 'g_read'), 'Arvud teevad hoiatuse usutavaks: su pere näeb, et pettus on päris oht.'), { task: 'W02', level: 3 }), 'question to the hidden chart 014_d_chart'),
      hide(why(teach(tag(purpose(B.listening('014_d_call', 'Kõne „pangast”: kus on pettus?', 'Kuula kaks korda ja kirjuta lünka 1–2 sõna. Siis ütle, mis oli kahtlane.', [
        'Kuller: Tere! Teile on pakk, aga aadressis on viga. Saatsin teile lingi, palun kinnitage seal oma andmed. Kui te seda täna ei tee, saadetakse pakk tagasi.',
        'Klient: Hästi, ma vaatan.',
        'Helistaja: Tere! Siin on teie panga turvaosakond. Keegi kasutas just teie andmeid. Teie kontolt tehakse praegu kahtlast makset: üheksasada eurot välismaale.',
        'Klient: Mida? Ma ei ole midagi maksnud!',
        'Helistaja: Just seepärast helistangi. Peame makse kohe peatama, muidu on raha kadunud. Iga minut on tähtis. Ärge muretsege, me oleme teie poolel. Tehke lihtsalt täpselt seda, mida ma ütlen.',
        'Klient: Mida ma pean tegema?',
        'Helistaja: Teile tuleb kohe Smart-ID päring. Kinnitage see oma PIN-koodiga, siis tühistame makse. Kohe helistab teile ka politsei, nemad aitavad.',
        'Klient: Aga miks te helistate tavalise mobiilinumbri pealt? Kas ma võin teile panga ametlikul numbril tagasi helistada?',
        'Helistaja: Ei, siis on juba hilja! Ärge pange toru ära. Ja ärge rääkige sellest kellelegi.',
        'Klient: Ma panen nüüd toru ära ja helistan ise pangale. Head aega.',
      ], [
        'Kõigepealt helistas inimene, kes ütles, et ta on [kuller].',
        'Seejärel helistas keegi, kes ütles, et on panga [turvaosakonnast].',
        'Makse peatamiseks pidi klient kinnitama Smart-ID päringu oma [PIN-koodiga].',
        'Helistaja ütles, et kohe helistab kliendile ka [politsei].',
        'Ametlikule numbrile tagasi helistada ei lubatud, sest siis olevat juba [hilja].',
        'Kõne lõpus otsustas klient helistada ise [pangale].',
      ], 'g_read'), 'Kui tunned pettuse märgid ära, kaitsed oma ja oma pere raha.'), { task: 'L07' }),
      'Pärast kuulamist küsi: „Mis oli kahtlane? Nimeta neli märki.” Oodatud: mitu kõnet järjest (kuller → „pank” → „politsei”); hirm ja kiirustamine; PIN-koodi või Smart-ID kinnitamine telefonis; tagasihelistamise keeld ja „ärge rääkige kellelegi”. Pangaliidu ja politsei kirjelduse järgi käivadki paljud petukõned mitmes etapis.'), OLD_WHY['014_d_call']), 'a 1.3-min call (B2: 3–4 min, 2 voices): replaced by the one input 014_d_listen'),
    ],
    practice: [
      station(teach(B.notice('014_p_notice', 'Märka: mida oleks pidanud tegema?', [
        'Saatest: Oleksin pidanud aru saama juba siis, kui ta mind kiirustas. · Ma poleks tohtinud lingile vajutada. · Pank oleks võinud makse vähemalt peatada.',
        'Kordamine (B1): tingiv kõneviis olevikus — ma peaksin, sa võiksid · loos: taust ja sündmus lihtminevikus (naaber **vaatas** telerit, telefon **helises**, ta **kinnitas** päringu), varasem asi enneminevikus (ta **oli** pangast kirja **saanud**; raha oli juba **kadunud**)',
        'B2: tingiva kõneviisi minevik = oleks (+ isikulõpp) + -nud: ma oleksin teinud, ta oleks teinud, me oleksime teinud · eitus: ma ei oleks / poleks teinud',
        'Kahetsus ja kriitika: **oleksin pidanud** + -ma (kohustus, mis jäi täitmata) · **poleks tohtinud** + -da (keeld) · oleks võinud + -da (võimalus, mida ei kasutatud)',
        'Mõeldud minevik: Kui ma **oleksin** kohe ise **helistanud**, oleks raha alles. (kui-lause järel tegusõna kohe) · mis kestab praeguseni: sellest ajast saadik **on** ta kõiki **hoiatanud**',
        'Vene keeles „надо было положить трубку” — eesti keeles: oleksin pidanud toru ära panema (pidama + ma-tegevusnimi).',
      ], 'full'), 'Kordamine ühe minutiga: tingiv kõneviis olevikus (peaksin). Siis B2 samm: minevikus — mida jäi tegemata. Küsi iga lause juures: „Kas see juhtus? Kas see on kahetsus, keeld või kasutamata võimalus?” Pea meeles tegevusnime: pidama + -ma, tohtima ja võima + -da. Rõhutatud on ainult vormid, mida õppija naabri loos ise kirjutab.'), 3, 20),
      hide(why(purpose(B.transformation('014_p_regret', 'Mida oleks pidanud tegema teisiti?', 'Kirjuta lause ümber antud sõnadega tingiva kõneviisi minevikus. Mõtle, kas see on kahetsus, keeld või kasutamata võimalus.', [
        ['Ma ei pannud toru kohe ära. (kahetsus)', 'oleksin pidanud', 'Ma oleksin pidanud toru kohe ära panema.|Oleksin pidanud toru kohe ära panema.'],
        ['Ma vajutasin võõrale lingile. (keeld)', 'poleks tohtinud', 'Ma poleks tohtinud võõrale lingile vajutada.|Ma ei oleks tohtinud võõrale lingile vajutada.'],
        ['Pank ei peatanud suurt makset. (võimalus)', 'oleks võinud', 'Pank oleks võinud suure makse peatada.'],
        ['Me ei rääkinud vanaemale pettustest. (kahetsus)', 'oleksime pidanud', 'Me oleksime pidanud vanaemale pettustest rääkima.|Oleksime pidanud vanaemale pettustest rääkima.'],
        ['Ma ei helistanud ise pangale, seetõttu kadus raha.', 'kui … oleksin …, ei oleks …', 'Kui ma oleksin ise pangale helistanud, ei oleks raha kadunud.|Kui ma oleksin ise pangale helistanud, poleks raha kadunud.'],
        ['Sa andsid helistajale oma koodi. (keeld)', 'poleks tohtinud', 'Sa poleks tohtinud helistajale oma koodi anda.|Sa ei oleks tohtinud helistajale oma koodi anda.'],
        ['Naaber ei kontrollinud helistaja numbrit. (võimalus)', 'oleks võinud', 'Naaber oleks võinud helistaja numbrit kontrollida.'],
        ['Ma ei teadnud, et pank ei küsi PIN-koodi, ja kinnitasin makse.', 'kui … oleksin teadnud …', 'Kui ma oleksin teadnud, et pank ei küsi PIN-koodi, ei oleks ma makset kinnitanud.|Kui ma oleksin teadnud, et pank ei küsi PIN-koodi, poleks ma makset kinnitanud.'],
      ], 'full', 'g_notice'), 'Tingiva kõneviisi minevik ütleb kuulajale, mida sa oled oma veast õppinud.'), [
        'Kahetsus: oleksin pidanud + ma-tegevusnimi: panema.',
        'Keeld: poleks tohtinud + da-tegevusnimi: vajutada.',
        'Kasutamata võimalus: oleks võinud + da-tegevusnimi: peatada (täissihitis: suure makse).',
        'me-vorm: oleksime pidanud + rääkima.',
        'Mõeldud minevik mõlemas osas: kui oleksin helistanud, ei oleks (poleks) kadunud.',
        'sa-vorm: sa poleks(id) tohtinud + anda.',
        'ta-vorm: oleks võinud + kontrollida.',
        'Kui-lause järel tegusõna kohe: ei oleks ma (poleks ma) kinnitanud.',
      ]), CUT_V6_FORM),
      why(purpose(tag(B.gaps('014_p_story', 'Naabri lugu: vali vorm.', 'Kirjuta sulgudes oleva tegusõna vorm: taust, sündmus, varasem asi, kahetsus või see, mis kestab praeguseni? Panka ei ole.', [
        'Oli reede õhtu ja naaber [vaatas] telerit. (vaatama)',
        'Äkki [helises] tema telefon ja ekraanil oli võõras number. (helisema)',
        'Ta [oli saanud] samal päeval pangast kirja uue kaardi kohta. (saama)',
        'Seetõttu [uskus] ta, et helistaja on tõesti panga turvaosakonnast. (uskuma)',
        'Ta [kinnitas] kaks päringut ja kahju oli mitusada eurot. (kinnitama)',
        'Kui ta lõpuks pangale helistas, oli raha juba ammu [kadunud]. (kaduma)',
        'Täna ütleb ta: „Ma [oleksin pidanud] kohe toru ära panema.” (pidama)',
        '„Ma [poleks tohtinud|ei oleks tohtinud] võõrale oma andmeid anda.” (tohtima, eitus)',
        '„Kui ma [oleksin helistanud] kohe ise pangale, oleks raha alles.” (helistama)',
        'Sellest ajast saadik [on ta hoiatanud|on hoiatanud] kõiki oma tuttavaid. (hoiatama)',
      ], '', 'full', 'g_notice'), { task: 'G13' }), 'Iga vorm ütleb kuulajale, kas see on taust, sündmus, varasem asi, kahetsus või õppetund.'), [
        'Taust → lihtminevik: vaatas.',
        'Sündmus → lihtminevik: helises (helisema = heliseb ise; helistama = helistab kellelegi).',
        'Mis oli enne → enneminevik: oli saanud.',
        'Sündmus → lihtminevik: uskus.',
        'Sündmus → lihtminevik: kinnitas.',
        'Varasem kui helistamine → enneminevik: oli … kadunud.',
        'Kahetsus → oleksin pidanud (+ panema).',
        'Keeld minevikus → poleks / ei oleks tohtinud (+ anda).',
        'Mõeldud minevik → kui oleksin helistanud.',
        'sellest ajast saadik → täisminevik: on (ta) hoiatanud.',
      ]),
      hide(why(purpose(tag(B.table('014_p_register', 'Pere jututoas või kirjas pangale?', 'Vasakul on lause pere jututoast. Paremas veerus on sama mõte ametlikus kirjas pangale. Kirjuta lünka puuduv sõna.', 'Pere jututoas, Kirjas pangale', [
        'Mingi tüüp helistas ja ütles, et ta on pangast. | Mulle helistas isik, kes [esitles] end pangatöötajana.',
        'Ma vajutasin lollilt nupule. | Kahjuks [kinnitasin] ma päringu.',
        'Raha on läinud! | Minu kontolt on [kadunud] mitusada eurot.',
        'Miks te seda ei peatanud? | Minu arvates oleks pank võinud makse [peatada].',
        'Andke mu raha tagasi! | Palun [hüvitage] mulle tekkinud kahju.',
        'Ma olin täiesti paanikas. | Olin sel hetkel [ehmunud] ega mõelnud selgelt.',
        'Ma läksin ka politseisse. | Olen pettusest [teatanud] ka politseile.',
        'Kirjutage mulle kiiresti! | Ootan teie [vastust] hiljemalt kahe nädala jooksul.',
      ], 'g_notice'), { task: 'W12' }), 'Tead, kuidas sama asi kõlab pere jututoas ja pangale saadetud kirjas.'), [
        'ütles, et on pangast → esitles end (kellena?) pangatöötajana.',
        'vajutasin nupule → kinnitasin päringu.',
        'raha on läinud → on kadunud.',
        'Miks te ei peatanud? → oleks võinud peatada (kasutamata võimalus).',
        'Andke tagasi → viisakas palve: palun hüvitage kahju.',
        'paanikas → ehmunud.',
        'läksin politseisse → olen teatanud (millest?) pettusest politseile.',
        'Kirjutage kiiresti → ootan teie vastust (osastav).',
      ]), CUT_V6_REGISTER),
      voiceCorner('014_p_voice', 'räägi koos saatega.', 'Kuula õpetajat ja räägi samal ajal kaasa: sama tempo, sama rõhk ja samad pausid.', [
        'Kõige rohkem kahetsen, et ma ei pannud toru kohe ära.',
        'Oleksin pidanud aru saama juba siis, kui ta mind kiirustas.',
        'Ma poleks tohtinud vajutada kulleri lingile.',
        'Kui keegi helistab ja tekitab hirmu, pange toru ära ja helistage ise.',
      ], 'varjutamine', 'Hääldusnurk (v6 §2 l), 5 minutit, üks fookus — varjutamine (shadowing). Loe rida saatekülalise tempos, õppija räägib samal ajal kaasa, mitte pärast; siis loeb ta üksi. Kuula pikki vorme: o-lek-sin pi-da-nud, po-leks toh-ti-nud — need ei tohi kokku sulada. Teine kord võib mängida saate lõiku (014_d_listen) ja peatada iga lause järel. Sama tempo aitab jaamas 4 väitluses.'),
      purpose(draft('014_p_draft', 'arvamus', 'Kirjuta arvamuse algus, vähemalt 8 lauset: seisukoht ja esimene argument näitega. Kasuta tingiva kõneviisi minevikku.', 'grammatika (tingiva kõneviisi minevik: oleks pidanud, poleks tohtinud, oleks võinud)'), 'Arvamuse algus on valmis ja õpetaja märgib kolm lauset.'),
    ],
    transfer: [
      hide(station(purpose(B.planning('014_t_plan', 'Väitluse plaan (4 minutit).', 'Teema: kes peab kandma pettuse kahju — pank või klient? Vali pool ja kirjuta märksõnad; kasuta saadet ja oma kogemust. Edukriteeriumid: 1) seisukoht on esimeses lauses; 2) igal argumendil on näide; 3) vähemalt kaks korda tingiva kõneviisi minevikku (pank oleks võinud …, klient poleks tohtinud …).', ['Minu seisukoht:', 'Kaks argumenti ja nende näited:', 'Vastaspoole tugevaim argument ja minu vastus:', 'Mida peaks pank või klient edaspidi tegema (üks lause):'], 1), 'Hea plaan teeb sinu väitluse selgeks ja veenvaks.'), 4, 25, { final: 'decide' }), CUT_V6_PLAN),
      station(teach(mainTask(purpose(B.rolecards('014_t_more', 'Väitlus märksõnakaartidega (kuni 4 minutit).', 'Kes peab kandma pettuse kahju — pank või klient? Vali pool, õpetaja võtab teise. Vaielge kaartide ja näidetega, lõpus sõnastage ühine ettepanek.',
        'Kaart A (pank hüvitab): märksõnad, ehita neist ise argument ja too näide. 1) suur makse välismaale — süsteem märkab; 2) osav petis — hirm; 3) eakad kliendid — kaitse; 4) ohvri süüdistamine — ei ole õiglane.',
        'Kaart B (klient vastutab): märksõnad, ehita neist ise argument ja too näide. 1) PIN-kood — ise kinnitas; 2) hoiatused — kõikjal; 3) pank maksab alati — petistel lihtsam; 4) pank võib nõuda — ettevaatlikkust.',
        [], []), 'Tulemus: ühine ettepanek, mille saad kohe oma arvamusse kirjutada.'), 'debate',
      ['Minu seisukoht on, et …', 'Pank oleks võinud …', 'Klient poleks tohtinud …'],
      'Vasta õpetaja uuele asjaolule ja paku kompromiss, mis on mõlemale poolele õiglane.', { task: 'S17', harno: 'S2', fluency: true }),
      'Väitlus (v6 §2 d, debate). Abikaarti võib kasutada; märgi, kas õppija vajas seda. Lisaväljakutse on tugevale õppijale. Enne väitlust 2 minutit märksõnu: seisukoht, kaks argumenti näitega, vastaspoole tugevaim argument. Õpetaja kaitseb poolt, mida õpilane ei valinud. Ütle enne kolm edukriteeriumi. Väitluse keskel too uus asjaolu, mida kaardil ei ole: „Pank oli kliendile kaks nädalat varem saatnud sõnumi: meie turvaosakond ei helista teile kunagi ega küsi PIN-koodi.” Õpilane reageerib ja pakub kompromissi (näiteks: pank peatab suure välismakse, kuni klient on ise helistanud). Õnnestunud, kui: seisukoht esimeses lauses, kaks argumenti näitega, vastus vastuargumendile, vähemalt kaks tingiva kõneviisi mineviku vormi, ühine ettepanek ühe lausega. Aeg 4 minutit; siis 1 minut tagasisidet: üks tugevus, üks parandus.'), 4, 25, { final: 'decide' }),
      exitTalk('014_t_say', 'Ütle 30 sekundiga, mida oleks petukõne ajal pidanud tegema teisiti ja kes peaks kahju kandma.', ['Mida oleks pidanud tegema teisiti?', 'Kes peaks kahju kandma?', 'Miks?'], 'Kas õppija kasutab tingiva kõneviisi minevikku (oleks pidanud, poleks tohtinud) ja põhjendab oma seisukohta?', 'S11', false),
      keepPlace(purpose(selfCheck('014_t_self', ['Sain saatest aru, kuidas petukõne käis ja mida ohver hiljem kahetses.', 'Ütlesin tingiva kõneviisi minevikus, mida oleks pidanud tegema teisiti: oleksin pidanud, poleks tohtinud, oleks võinud.', 'Väitlesin märksõnadega, vastasin vastuargumendile ja jõudsin ühise ettepanekuni.'], 'Õppetund kirjas', 'Ma oskan vigadest järeldusi teha'), 'Hindad ise, mida sa tunnis õppisid, ja tõendad seda oma lausega.')),
      tag(homeTask(homeLines(peerReply(purpose(B.examWriting('014_t_story', 'Kodus: arvamus (umbes 180 sõna).', `Lõpeta tunni mustand: arvamus lugejarubriiki, 170–190 sõna, vähemalt kolm tingiva kõneviisi mineviku vormi. ${HOME_REC} ${HARJUTA}`, 'vastus', {
        situation: 'Arvamus kohaliku ajalehe lugejarubriiki: kes peab kandma telefonipettuse kahju?',
        points: ['seisukoht esimeses lõigus', 'kaks argumenti näitega (saatest või oma kogemusest)', 'vastuargument ja sinu vastus', 'ettepanek, mida pank või klient edaspidi teeb'],
        words: [170, 190],
      }), 'Lugejad saavad sinu tekstist hoiatuse ja arutlevad sinu ettepaneku üle.')), 4)), { task: 'W14', main: true }),
      writingRubric('014_t_rubric', 'Hindamisjuhend: arvamus (12 punkti).', 'Piiripealne näidis (lühendatud, terve tekst on umbes 180 sõna; 7/12 ≈ 58 %, veel mitte 60 %): „Minu arvates pank peab maksma. Esiteks, petis on väga osav ja inimene on hirmul. Teiseks, pank näeb kõiki makseid. Mõned ütlevad, et klient kinnitas ise. Jah, see on tõsi. Aga pank oleks pidanud näha, et makse on kahtlane. Kokkuvõttes pank peab maksma.” Hinnang: ülesanne 2 (seisukoht ja kaks argumenti on olemas, kuid vastuargumendile vastatakse nõrgalt ja ettepanek puudub), ülesehitus 2 (esiteks / teiseks, kuid järeldus kordab algust), sõnavara 2 („maksma” → hüvitama kahju; „väga osav” kordub), grammatika 1 („Minu arvates pank peab” → Minu arvates peab pank; „oleks pidanud näha” → oleks pidanud nägema või oleks võinud näha; „Kokkuvõttes pank peab” → Kokkuvõttes peab pank). Kui õppija parandab sõnajärje ja tingiva kõneviisi mineviku ning lisab ettepaneku, saab ta 9/12 (75 %).', true),
      hide(station(B.text('014_t_project', 'Projekt: hoiatuslugu', 'Sinu pere, sõbrad või maja jututuba ootavad lugu, mis aitab neil viga vältida. Jutusta oma viga (raha, keel, töö või reis — vali ise) viie sammuga: 1) taust, 2) mis juhtus, 3) mis oli enne juhtunud, 4) mida oled sellest õppinud, 5) mida oleksid pidanud tegema teisiti. Lõpus ütle lahendus ja õppetund ning anna üks nõuanne. Pea meeles: kui keegi hakkab telefonis PIN-koodi nõudma, on see petis. Kui pettus juba juhtus, helista kohe oma pangale ja pöördu siis politseisse.'), 4, 15, { final: 'advise' }), 'the project card: the five steps are in the teacher plan („Kui aega jääb”) and the debate 014_t_more (v5: Kasuta ≤ 5 blocks)'),
      hide(inLesson(teach(tag(purpose(B.speaking('014_t_tell', 'Hoiatuslugu perele', 'Jutusta oma viga 2 minutiga viie sammuga. Õpetaja on sinu pereliige ja küsib kaks küsimust.', [
        'Mis oli taust ja mis juhtus?',
        'Mis oli juhtunud enne?',
        'Mida oled sellest õppinud ja mida oleksid pidanud tegema teisiti?',
      ], [120, 180], ['Oli tavaline …', 'Ma olin just …', 'Sellest ajast saadik olen …', 'Ma oleksin pidanud …']), 'Sinu lugu võib säästa kellegi raha või närve.'), { task: 'S16', harno: 'S1', main: true, level: 4 }),
      'Õpetaja on pereliige (vanem, laps või naaber). Kuula lõpuni, siis küsi kaks küsimust: „Mis oli enne juhtunud?” ja „Mida ma peaksin tegema, kui mulle nii helistatakse?” Õnnestunud, kui on viis sammu, õiged mineviku vormid (taust, sündmus, enne, õppetund), üks „oleksin pidanud” ja üks selge nõuanne. Ära paranda loo ajal; kolm märkust lõpus.')), 'a 2-min story with phrases: the lesson\'s product is the debate 014_t_more; the warning story is the teacher-plan extension'),
      hide(why(tag(exitCheck(purpose(B.gaps('014_t_exit', 'Kontrolli end: lugu ja kahetsus.', 'Kirjuta sulgudes oleva tegusõna õige vorm.', [
        'Ma [oleksin pidanud] kohe pangale helistama. (pidama)',
        'Kui petis helistas, [olin] ma just palga saanud. (olema)',
        'Sellest ajast saadik [olen] ma alati ise pangale helistanud. (olema)',
      ], '', 'full', 'g_notice'), 'Kolm lauset näitavad, kas loo vormid on käes.')), {}), OLD_WHY['014_t_exit']), CUT_DRILL),
      hide(tag(homeTask(purpose(B.speaking('014_t_home', 'Kodus: hoiatuslugu 1 minutiga.', 'Salvesta 1 minut: sinu viga ja mida oleksid pidanud tegema teisiti.', [
        'Mis juhtus ja mis oli enne?',
        'Mida oled sellest õppinud?',
      ], [60, 120]), 'Õpetaja kuulab sinu loo enne järgmist tundi ja annab ühe nõu.')), { task: 'S15' }), CUT_HOME),
      hide(homework('014_t_homework', ['1. Hoiatuslugu, 120–150 sõna (ülesanne lehel).', '2. Räägi 1 minut ja salvesta (ülesanne lehel).', `3. ${WORDS_HOME}`, NO_RECORDING]), CUT_HOME),
    ],
  },

  'b1b2-015': {
    title: 'Kontroll 3 — minevik ja kogemused',
    format: 'exam',
    assessment: true,
    canDo: 'Ma loen eksami vormis umbes 350-sõnalist artiklit traditsioonist ja mälestustest, valin tekstis õige mineviku vormi ning kirjutan kaks teksti: viie minutiga arvamuse samades tingimustes nagu mooduli alguses ja umbes 140-sõnalise kirja; Harno lävi on 60 %.',
    // Methodology v5 (2026-11-25): one sheet, 45 minutes, two skills — reading + writing (module 1: reading + speaking,
    // module 2: listening + speaking). The writing part opens with the parallel new task of the module's cold task
    // (011_d_cold): the same conditions (5 minutes, 5–7 sentences, no phrases, no opening), a new statement.
    discover: [
      B.text('015_d_intro', 'Kontroll 3: lugemine ja kirjutamine (45 minutit)', 'Kontrollis on kaks osaoskust. Lugemine (umbes 20 minutit): artikkel laulupeost, 2 järeldusküsimust, 8 valikküsimust ja lünktekst — kokku 18 punkti. Kirjutamine (umbes 25 minutit): viie minutiga arvamus (6 punkti) ja kiri raamatukogule umbes 140 sõna (12 punkti) — kokku 18 punkti. Kokku 36 punkti. Harno: sooritatud alates 60 % (vähemalt 22 punkti) ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 % (26 punkti), meie tunnistus alates 80 % (29 punkti) — see on sisemine lävi. Sõnaraamatut ei kasutata.'),
      PART('015_p_rpart', 'R', { minutes: 20, points: 18, tasks: 3, note: 'Artikkel (2 järeldusküsimust, 2 punkti), valikküsimused (8 punkti) ja lünktekst (8 punkti; kaks lünka kordavad mooduleid 1 ja 2). Harno: sooritatud alates 60 %. KeeleSepp: eksamiks valmis alates 70 %, tunnistus alates 80 % (sisemine lävi).' }),
      why(B.reading('015_p_read', 'Lugemine 1: artikkel (2 punkti).', 'Lugege artiklit ja vastake lühidalt kahele küsimusele. Mõlemad nõuavad järeldust. Seejärel tehke osa 2.', 'Laul, mis on kestnud üle 150 aasta', [
        '(A) Kui küsida Eesti inimestelt, milline sündmus neid kõige rohkem ühendab, nimetavad paljud laulupidu. Üldlaulupidu toimub tavaliselt iga viie aasta tagant ja siis tulevad Tallinna lauluväljakule kümned tuhanded lauljad, tantsijad ja kuulajad. Paljude perede jaoks ei ole see lihtsalt kontsert, vaid kohtumine: siin lauldi kunagi koos vanavanematega ja siin laulavad nüüd lapsed. Kuidas sai ühest muusikaüritusest nii tähtis traditsioon?',
        '(B) Esimene üldlaulupidu toimus 1869. aastal Tartus. Laulsid ainult mehed ja kõik laulud olid eesti keeles. Tol ajal elas suurem osa eestlasi maal ning paljud talupojad ei olnud varem nii suurt rahvahulka näinud. Pärast seda, kui pidu oli lõppenud, rääkisid osalejad sellest oma kodukülas veel aastaid. Nii sündis traditsioon, mis kestab tänaseni.',
        '(C) Nõukogude ajal oli peo kavas palju laule, mida võim nõudis. Samas jäi laulupidu kohaks, kus inimesed said laulda oma keeles ja tunda, et nad on üks rahvas. Ühel peol võeti Gustav Ernesaksa laul „Mu isamaa on minu arm” kavast välja, kuid koorid hakkasid seda ise laulma ja dirigent tuli pulti. Sellest ajast saadik on see peo traditsiooniline lõpulaul.',
        '(D) Erilise koha on ajaloos saanud 1988. aasta suveööd. Siis laulsid inimesed lauluväljakul koos tundide kaupa, sageli hommikuni. Neid öid hakati hiljem kutsuma laulvaks revolutsiooniks. Inimesed ei tulnud kaklema, vaid laulma. Paljud mäletavad seda aega kui hetke, mil võõrad seisid kõrvuti ja tundsid end ühe perena.',
        '(E) Ka maailm on traditsiooni märganud: UNESCO on Balti riikide laulu- ja tantsupeod võtnud oma vaimse pärandi nimekirja. Samas ei ela traditsioon dokumentide abil. See elab sellepärast, et tuhanded inimesed käivad pärast tööd kooriproovis ja õpivad uusi laule. Kooris laulavad koos ehitaja, õpetaja ja pensionär, nii eesti keele kui ka mõne muu keele kõnelejad.',
        '(F) Laulupidu on ka omamoodi keelekool. Paljud, kes on Eestisse tulnud täiskasvanuna, räägivad, et õppisid kooris rohkem kui kursusel: laulusõnad jäävad meelde, sest neid korratakse sadu kordi. Laulda võib ka siis, kui hääl ei ole kõige ilusam, sest koori tullakse koos olemise pärast. Kui sa ei ole kunagi laulupeol käinud, tasub seda proovida. Võib-olla ei saa sa esimesel korral kõigist sõnadest aru, aga saad aru millestki muust: miks inimesed tulevad sinna ka vihmaga.',
        'Allikas: KeeleSepp õppetekst.',
      ].join('\n\n'), [
        ['Miks hakkasid koorid laulu ise laulma, kuigi see oli kavast välja võetud? Mida see autori arvates näitab?', 'laul oli neile tähtis; inimesed tahtsid laulda oma keeles ja olla üks rahvas'],
        ['Mida tahab autor öelda viimase lausega, et inimesed tulevad sinna ka vihmaga?', 'kooslaulmine ja ühtekuuluvus on tähtsamad kui ilm ja sõnad'],
      ]), [
        'Järeldus lõigust C: laulupeol said inimesed „laulda oma keeles ja tunda, et nad on üks rahvas”.',
        'Järeldus lõigust F: esimesel korral ei saa kõigist sõnadest aru, „aga saad aru millestki muust” — ühtekuuluvusest.',
      ]),
      why(tag(B.choice('015_p_mc', 'Osa 2: vali õige vastus (8 punkti).', 'Valige artikli põhjal igale küsimusele õige vastus.', [
        ['Mida räägib artikkel esimese üldlaulupeo kohta?', 'See toimus Tartus ja seal laulsid ainult mehed.', 'See toimus Tallinna lauluväljakul.', 'Seal lauldi eesti ja saksa keeles.', 'Sellest ei räägitud hiljem.'],
        ['Miks oli laulupidu Nõukogude ajal inimestele tähtis?', 'Seal sai laulda oma keeles ja tunda end ühe rahvana.', 'Kavas ei olnud ühtegi kohustuslikku laulu.', 'Sinna said tulla ainult lauljad.', 'Seal sai sõita välismaale.'],
        ['Mis on artikli järgi „Mu isamaa on minu arm”?', 'Laul, millest sai peo traditsiooniline lõpulaul.', 'Laul, mida lauldi esimesel peol Tartus.', 'Laul, mille UNESCO võttis oma nimekirja.', 'Laul, mida koorid ei tohtinud kunagi laulda.'],
        ['Mida tähendab artiklis väljend „laulev revolutsioon”?', '1988. aasta öiseid kooslaulmisi ja seda aega.', 'Esimest üldlaulupidu.', 'Pidu, kus lauldi ainult uusi laule.', 'UNESCO otsust.'],
        ['Mis hoiab autori arvates traditsiooni elus?', 'Inimesed, kes käivad pärast tööd kooriproovis.', 'UNESCO dokumendid ja otsused.', 'Riigi kohustus pidu korraldada.', 'Turistid, kes suvel Tallinnasse tulevad.'],
        ['Miks nimetab autor laulupidu ka keelekooliks?', 'Laulusõnu korratakse nii palju, et need jäävad meelde.', 'Enne proovi on kooris keelekursus.', 'Kooris tohib rääkida ainult eesti keelt.', 'Laulupeol antakse keeletunnistus.'],
        ['Miks on laulupidu autori sõnul paljude perede jaoks rohkem kui kontsert?', 'See on kohtumine, kus laulavad koos eri põlvkonnad.', 'Seal antakse parimatele kooridele auhindu.', 'Pilet on odavam kui teistel kontsertidel.', 'See toimub igal aastal samal päeval.'],
        ['Mis juhtus pärast seda, kui esimene pidu oli lõppenud?', 'Osalejad rääkisid sellest oma kodukülas veel aastaid.', 'Pidu keelati mitmeks aastaks ära.', 'Järgmine pidu toimus kohe järgmisel suvel.', 'Talupojad kolisid peo pärast linna.'],
      ], 'full', 'g_read'), { harno: 'R1' }), [
        'Lõik B: „toimus 1869. aastal Tartus. Laulsid ainult mehed.”',
        'Lõik C: „said laulda oma keeles ja tunda, et nad on üks rahvas”.',
        'Lõik C: „Sellest ajast saadik on see peo traditsiooniline lõpulaul.”',
        'Lõik D: 1988. aasta suveöid „hakati hiljem kutsuma laulvaks revolutsiooniks”.',
        'Lõik E: „See elab sellepärast, et tuhanded inimesed käivad pärast tööd kooriproovis.”',
        'Lõik F: „laulusõnad jäävad meelde, sest neid korratakse sadu kordi”.',
        'Lõik A: „ei ole see lihtsalt kontsert, vaid kohtumine: siin lauldi kunagi koos vanavanematega ja siin laulavad nüüd lapsed”.',
        'Lõik B: „Pärast seda, kui pidu oli lõppenud, rääkisid osalejad sellest oma kodukülas veel aastaid.”',
      ]),
      why(tag(B.cloze('015_p_clozeb', 'Osa 3: vali lünka sobiv vorm (8 punkti).', 'Lugege õppija lugu. Valige igasse lünka üks neljast vormist.', 'Minu esimene koor', [
        'Kui ma {*tulin|tulen|olin tulnud|tuldi} Eestisse, ei osanud ma eesti keelt peaaegu üldse. Naaber, kes {*oli|on|oleks|olid} kooris laulnud juba kakskümmend aastat, kutsus mind proovi. Alguses ma ei julgenud.',
        'Teisel aastal läksin siiski kaasa ja pöördusin kohe {*dirigendi poole|dirigendile|dirigendist|dirigendis}: „Kas te {*saaksite|saate|said|saaks} mulle näidata, kus ma seisan?” Selleks ajaks {*olin|olen|oleksin|oli} ma kursusel juba palju sõnu õppinud. Proovis {*harjutati|harjutas|harjutatakse|harjutanud} sama laulu kümme korda ja keegi ei naernud mu häälduse üle.',
        'Nüüd {*olen|olin|oleksin|oli} ma kooris laulnud viis aastat. Ainult üht ma kahetsen: ma {*oleksin pidanud|olin pidanud|pidasin|oleks pidama} kooriga liituma juba esimesel aastal.',
      ].join('\n\n')), { harno: 'R3' }), [
        'Üks kord minevikus → lihtminevik: tulin.',
        'Naabri kogemus enne seda (juba kakskümmend aastat) → enneminevik: oli laulnud.',
        'Moodul 2: pöörduma + omastav + poole → dirigendi poole.',
        'Moodul 1: viisakas küsimus tingivas kõneviisis, te-vorm → saaksite.',
        'selleks ajaks → enneminevik: olin õppinud.',
        'Tegija pole tähtis → umbisikuline minevik: harjutati.',
        'Kestab praeguseni (nüüd … viis aastat) → täisminevik: olen laulnud.',
        'Kahetsus → tingiva kõneviisi minevik: oleksin pidanud (+ liituma).',
      ]),
      hide(why(tag(B.cloze('015_p_cloze', 'Osa 3: vali lünka sobiv vorm (8 punkti).', 'Lugege õppija lugu. Valige igasse lünka üks neljast vormist.', 'Minu esimene koor', [
        'Kui ma {*tulin|tulen|olin tulnud|tuldi} Eestisse, ei osanud ma eesti keelt peaaegu üldse. Naaber, kes {*oli|on|oleks|olid} kooris laulnud juba kakskümmend aastat, kutsus mind proovi. Alguses ma ei {*julgenud|julge|julgema|julgeks}.',
        'Teisel aastal {*läksin|lähen|olin läinud|mindi} siiski kaasa. Selleks ajaks {*olin|olen|oleksin|oli} ma kursusel juba palju sõnu õppinud. Proovis {*harjutati|harjutas|harjutatakse|harjutanud} sama laulu kümme korda ja keegi ei naernud mu häälduse üle.',
        'Nüüd {*olen|olin|oleksin|oli} ma kooris laulnud viis aastat. Ainult üht ma kahetsen: ma {*oleksin pidanud|olin pidanud|pidasin|oleks pidama} kooriga liituma juba esimesel aastal.',
      ].join('\n\n')), { harno: 'R3' }), [
        'Üks kord minevikus → lihtminevik: tulin.',
        'Naabri kogemus enne seda (juba kakskümmend aastat) → enneminevik: oli laulnud.',
        'Eitus lihtminevikus: ei julgenud.',
        'Kindel aeg (teisel aastal) → lihtminevik: läksin.',
        'selleks ajaks → enneminevik: olin õppinud.',
        'Tegija pole tähtis → umbisikuline minevik: harjutati.',
        'Kestab praeguseni (nüüd … viis aastat) → täisminevik: olen laulnud.',
        'Kahetsus → tingiva kõneviisi minevik: oleksin pidanud (+ liituma).',
      ]), CUT_V6_CLOZE),
      PART('015_t_wpart', 'W', { minutes: 25, points: 18, tasks: 2, note: 'Kirjutamine 1 (5 minutit, 6 punkti): hindamisjuhend 3 rida × 0–2 — samad tingimused nagu mooduli külmas alguses. Kirjutamine 2 (umbes 20 minutit, 12 punkti): analüütiline juhend, neli kriteeriumi 0–3. Kontrolli tulemus: lugemine … / 18 + kirjutamine … / 18 = … / 36.' }),
      teach(tag(B.writing('015_t_cold', 'Kirjutamine 1: arvamus viie minutiga (6 punkti).', 'Uus väide: „Mälestusi hoiab paremini foto kui kirjutatud lugu.” Viis minutit, 5–7 lauset: seisukoht, põhjus näitega, vastuargument. Abifraase ei ole.', [5, 7], [], 0, 'g_use'), { task: 'W14', harno: 'W2b' }),
      'Mooduli paralleelne lõpuülesanne: samad tingimused nagu mooduli külmas alguses tunnis b1b2-011 (5 minutit, 5–7 lauset, fraase ega algust ei ole), uus väide, sama juhis. Hinda juhendi 015_t_coldrubric järgi (3 rida × 0–2 = 6). Võrdle külma alguse lehega (011_d_cold): ütle õppijale üks konkreetne areng ja üks järgmine samm.'),
      keepPlace(B.rubric('015_t_coldrubric', 'Hindamine: arvamus viie minutiga (6 punkti).', 'Iga rida 0–2 punkti.', [
        'Seisukoht ja põhjus: 2 — seisukoht on esimeses lauses, põhjusel on näide; 1 — üks neist puudub või on ebaselge; 0 — seisukohta ei ole',
        'Vastuargument: 2 — teise poole mõte ja sinu vastus sellele; 1 — ainult teise poole mõte; 0 — puudub',
        'Keel: 2 — vähemalt kaks sidendit, mineviku vormid enamasti õiged; 1 — üks sidend või palju vigu; 0 — vead takistavad mõistmist',
      ])),
      tag(homeLines(B.letter('015_t_letter', 'Kirjutamine 2: kiri raamatukogule (umbes 140 sõna, 12 punkti).', 'Linnaraamatukogu kogub lugusid kogumikku „Minu esimene aasta Eestis”. Kirjuta raamatukogule 130–150 sõna: tutvusta ennast, jutusta üks kord oma esimesest aastast Eestis (mis juhtus ja mis oli juhtunud enne), mida oled sellest ajast saadik õppinud või mida teeksid nüüd teisiti, ja küsi üks küsimus kogumiku kohta.', 'Lugupeetud raamatukogu töötaja!', 'Lugupidamisega\n(sinu nimi)', [130, 150]), 10), { task: 'W13', harno: 'W1' }),
      writingRubric('015_t_rubric', 'Hindamine: kiri raamatukogule (12 punkti).', 'Hinda kirja nelja kriteeriumi järgi (0–3). Sisupunktid: tutvustus, üks kord esimesest aastast koos sellega, mis oli juhtunud enne, mida on sellest ajast saadik õppinud või teeks teisiti, üks küsimus. Mineviku ajad on grammatika kriteeriumi osa: lihtminevik sündmuse, enneminevik varasema, täisminevik praeguseni kestva ja tingiva kõneviisi minevik kahetsuse jaoks. Kontrolli tulemus = lugemine … / 18 + kirjutamine 1 … / 6 + kirjutamine 2 … / 12.', true),
      hide(B.vocab('015_d_vocab', 'Mooduli 3 põhisõnad', ['mälestus — воспоминание', 'kogemus — опыт', 'sajand — век', 'iseseisvus — независимость', 'tunnustama — признавать', 'selleks ajaks — к тому времени', 'sellest ajast saadik — с тех пор', 'kahetsema — сожалеть', 'järeldus — вывод', 'pühad — праздники'], '2'), CUT_CONTROL),
      hide(why(B.diagram('015_d_line', 'timeline', { title: 'Ajajoon: laulupidu 1869–2019.', instruction: 'Kirjuta sulgudes oleva tegusõna vorm õiges ajas.', nodes: '1869 | Tartus [toimus] (toimuma) esimene üldlaulupidu\n1947 | esimest korda [kõlas] (kõlama) Ernesaksa laul „Mu isamaa on minu arm”\n1960 | laul [oli] kavast välja [võetud] (võtma), aga koorid laulsid seda ikkagi\n2003 | UNESCO [kuulutas] (kuulutama) laulu- ja tantsupeo traditsiooni inimkonna pärandi meistriteoseks\nnüüd | laulupidu [on toimunud] (toimuma) juba üle 150 aasta' }, 'full', 'g_use'), OLD_WHY['015_d_line']), CUT_CONTROL),
      hide(why(B.reading('015_d_read', 'Lugemisosa.', 'Loe õppija lugu ja vasta lühidalt. Mõned küsimused nõuavad järeldust.', 'Minu esimene laulupidu (õppija lugu)',
        'Kui ma kaksteist aastat tagasi Narvast Tallinnasse kolisin, ei olnud ma kunagi laulupeol käinud. Olin sellest ainult telerist kuulnud. Esimesel suvel kutsus kolleeg mind kaasa. Ta ütles, et laulupidu on nagu suur pere, kus keegi ei küsi, mis keeles sa kodus räägid.\n\nMe jõudsime lauluväljakule kell kaks päeval. Selleks ajaks oli rongkäik juba linnast läbi läinud ja väljak oli inimesi täis. Istusime murul, sõime võileibu ja kuulasime koore. Ma ei saanud kõigist sõnadest aru, aga meloodiad tundusid kuidagi tuttavad.\n\nÕhtul, kui hakati laulma „Mu isamaa on minu arm”, tõusid kõik püsti. Ka mina tõusin, kuigi ma ei teadnud veel sõnu. Kolleeg ulatas mulle telefoni, kus oli laulu tekst. Mu kõrval seisis vanem naine, kes laulis ja nuttis. Hiljem ütles ta, et oli sama laulu laulnud juba 1969. aastal, kui oli seitseteist.\n\nSellest ajast saadik olen käinud igal laulupeol. Kolm aastat tagasi hakkasin ise kooris laulma. Nüüd tean, et oleksin pidanud kooriga liituma palju varem: koor on parim keelekursus, mida olen proovinud. Me õpime sõnu pähe ja proovides räägime ainult eesti keelt.\n\nKui keegi küsib minult, mida ta peaks Eestis kindlasti kogema, vastan ma alati: mine laulupeole. Ja võta kaasa vihmakeep, sest eelmisel korral sadas terve päeva vihma ja me ei olnud sellele mõelnud.\n\nKui mu ema mind Eestis külastas, viisin ta ka lauluväljakule. Ta ei olnud kunagi varem nii suurt koori kuulnud. Ta ei saanud sõnadest aru, aga ütles pärast, et tal oli tunne, nagu oleks ta seal juba varem käinud. Nüüd küsib ta igal aastal telefonis, millal on järgmine pidu.',
        [['Kas jutustaja oli enne Tallinnasse kolimist laulupeol käinud?', 'ei|ei olnud'], ['Kust oli ta laulupeost varem kuulnud?', 'telerist'], ['Mis oli juhtunud selleks ajaks, kui nad lauluväljakule jõudsid?', 'rongkäik oli linnast läbi läinud|rongkäik oli juba läbi läinud|väljak oli inimesi täis'], ['Mida tegid kõik, kui hakati laulma „Mu isamaa on minu arm”?', 'tõusid püsti'], ['Kuidas sai jutustaja laulu sõnad?', 'kolleegi telefonist|kolleeg ulatas telefoni'], ['Mis aastal oli vanem naine sama laulu juba laulnud?', '1969|1969. aastal'], ['Mida jutustaja kahetseb?', 'et ei liitunud kooriga varem|oleks pidanud varem kooriga liituma'], ['Miks on koor jutustaja arvates hea keelekursus?', 'õpitakse sõnu pähe ja räägitakse eesti keelt|proovides räägitakse ainult eesti keelt']]), OLD_WHY['015_d_read']), CUT_CONTROL),
      hide(why(B.gaps('015_d_gram', 'Kümme grammatikapunkti.', 'Kirjuta sulgudes oleva tegusõna vorm õiges ajas.', [
        'Eelmisel suvel [käisin] (käima) esimest korda laulupeol.',
        'Kas sa [oled] (olema) kunagi koorikontserdil käinud?',
        'Kui me lauluväljakule jõudsime, oli rongkäik juba [läbi läinud] (läbi minema).',
        'Ma [ei teadnud] (mitte teadma) siis veel ühtegi eesti laulu.',
        'Ta [on laulnud] (laulma) kooris juba viis aastat.',
        'Lapsena [sõime] (sööma) me pühade ajal alati pirukaid.',
        'Selleks ajaks, kui kontsert algas, [olid] (olema) kõik kohad juba täis saanud.',
        'Ma [pole|ei ole] (olema, eitus) Soomaal veel käinud.',
        'Me oleksime [pidanud] (pidama) vihmakeebid kaasa võtma.',
        'Enne kui ma Narvast Tallinnasse [kolisin] (kolima), olin ma seal kümme aastat elanud.',
      ]), OLD_WHY['015_d_gram']), CUT_CONTROL),
      hide(why(B.errorfix('015_d_fix', 'Paranda viga.', 'Leia lausest vale tegusõna vorm ja kirjuta kogu lause uuesti.', [
        ['Ma olen käinud laulupeol eelmisel suvel.', 'Ma käisin laulupeol eelmisel suvel.|Eelmisel suvel käisin ma laulupeol.|Ma käisin eelmisel suvel laulupeol.'],
        ['Kui me jõudsime, kontsert on alanud.', 'Kui me jõudsime, oli kontsert alanud.|Kui me jõudsime, oli kontsert juba alanud.'],
        ['Vanaema ei tegid pühapäeval pirukaid.', 'Vanaema ei teinud pühapäeval pirukaid.'],
        ['Kas sa kunagi käisid rabas?', 'Kas sa oled kunagi rabas käinud?|Kas oled kunagi rabas käinud?'],
        ['Lapsena ma minesin igal suvel maale.', 'Lapsena läksin ma igal suvel maale.|Lapsena ma läksin igal suvel maale.|Lapsena läksin igal suvel maale.'],
        ['Ma oleks pidanud kohe pangale helistama.', 'Ma oleksin pidanud kohe pangale helistama.'],
        ['Kui ma Eestisse tulin, ma olen juba ülikooli lõpetanud.', 'Kui ma Eestisse tulin, olin ma juba ülikooli lõpetanud.|Kui ma Eestisse tulin, olin juba ülikooli lõpetanud.'],
        ['Eile helistas mulle keegi ja küsitas PIN-koodi.', 'Eile helistas mulle keegi ja küsis PIN-koodi.'],
      ]), OLD_WHY['015_d_fix']), CUT_CONTROL),
      hide(why(B.gaps('015_d_link', 'Seo lugu ajasõnadega.', 'Vali igasse lünka sobiv ajasõna. Üks jääb üle.', [
        '[Enne kui] ma Eestisse tulin, olin ma ainult telerist laulupidu näinud.',
        '[Pärast seda kui] olime lauluväljakule jõudnud, otsisime koha murul.',
        '[Selleks ajaks, kui] õhtune kontsert algas, oli väljak inimesi täis.',
        '[Sellest ajast saadik] olen ma käinud igal laulupeol.',
        'Kui me koju jõudsime, oli kesköö [juba] möödas.',
        '[Kolm aastat tagasi] hakkasin ma ise kooris laulma.',
      ], ['enne kui', 'pärast seda kui', 'selleks ajaks, kui', 'sellest ajast saadik', 'juba', 'kolm aastat tagasi', 'homme'], 'full', 'g_notice'), OLD_WHY['015_d_link']), CUT_CONTROL),
      hide(B.writing('015_d_write', 'Kordamise tekst.', 'Kirjuta 6–8 lauset ühest päevast, mis jäi meelde: mis juhtus, mis oli juhtunud enne ja mida oled sellest ajast saadik teinud teisiti.', [6, 8], ['selleks ajaks', 'sellest ajast saadik', 'kahjuks', 'lõpuks'], 2), CUT_CONTROL),
      hide(B.speaking('015_d_mono', 'Monoloog 2–3 minutit.', 'Räägi ühest päevast Eestis, mis jäi meelde. Kasuta kõiki kolme mineviku aega.', ['Mis juhtus ja millal?', 'Mis oli juhtunud enne?', 'Mida oled sellest ajast saadik kogenud?', 'Mida oleksid teinud teisiti?'], [150, 180]), CUT_CONTROL),
      hide(why(B.transformation('015_d_trans', 'Ütle teises ajas.', 'Kirjuta lause antud sõnadega.', [
        ['Me kolime Tallinnasse.', 'eelmisel aastal', 'Eelmisel aastal kolisime me Tallinnasse.|Eelmisel aastal kolisime Tallinnasse.|Me kolisime eelmisel aastal Tallinnasse.'],
        ['Ma näen virmalisi.', 'ei ole kunagi', 'Ma ei ole kunagi virmalisi näinud.|Ma pole kunagi virmalisi näinud.'],
        ['Laps jäi magama. Ma lõpetasin töö.', 'kui … juba', 'Kui ma töö lõpetasin, oli laps juba magama jäänud.'],
        ['Me sõime. Me läksime metsa jalutama.', 'pärast seda kui', 'Pärast seda kui olime söönud, läksime metsa jalutama.|Pärast seda kui me olime söönud, läksime metsa jalutama.'],
        ['Ma ei helistanud kohe pangale. See oli viga.', 'oleksin pidanud', 'Ma oleksin pidanud kohe pangale helistama.'],
        ['Ma hakkasin kolm aastat tagasi kooris laulma.', 'sellest ajast saadik (täisminevik)', 'Sellest ajast saadik olen ma kooris laulnud.|Sellest ajast saadik olen kooris laulnud.'],
        ['Ma proovin kama.', 'eelmisel nädalal (esimest korda)', 'Eelmisel nädalal proovisin ma esimest korda kama.|Eelmisel nädalal proovisin esimest korda kama.'],
        ['Rong lahkus. Me jõudsime jaama.', 'selleks ajaks, kui', 'Selleks ajaks, kui me jaama jõudsime, oli rong juba lahkunud.|Selleks ajaks, kui me jaama jõudsime, oli rong lahkunud.'],
      ]), OLD_WHY['015_d_trans']), CUT_CONTROL),
    ],
    practice: [
      hide(B.tip('015_p_how', 'Kontrolltöö: lugemine ja kuulamine (eksami vormis)', 'See leht on nagu Harno B2 eksami lugemise ja kuulamise osa: iga osa algab ajaga. Teateid kuulad üks kord, intervjuud kaks korda. Tee kõik ilma sõnaraamatuta.', 'full'), CUT_CONTROL),
      hide(why(tag(B.table('015_p_para', 'Osa 2: väide ja lõik (8 punkti).', 'Lugege väiteid 1–8 ja leidke artiklist lõik (A–F), kus see mõte on. Üks lõik võib sobida kahele väitele.', 'Väide, Lõik', [
        '1. Kuulajaid on peol rohkem kui lauljaid ja tantsijaid. | [A]',
        '2. Esimesel peol laulsid ainult mehed. | [B]',
        '3. Ühel nõukogude aja peol olid propagandalaulud ülekaalus. | [C]',
        '4. Öistel kooslaulmistel tundsid võõrad end ühe perena. | [D]',
        '5. Traditsiooni hoidmine on ka teiste riikide ja maailma asi. | [E]',
        '6. Laulusõnad jäävad meelde, sest neid korratakse palju. | [F]',
        '7. Kooris laulavad eri ametite ja keelte inimesed. | [E]',
        '8. Paljudele peredele on pidu kohtumine eri põlvkondadega. | [A]',
      ], 'g_read'), { task: 'R14', harno: 'R2a' }), OLD_WHY['015_p_para']), CUT_CONTROL),
      hide(why(tag(B.gaps('015_p_bank', 'Osa 4: vali lause (6 punkti).', 'Lugege õppija lugu. Valige pangast igasse lünka sobiv lause; üks lause jääb üle.', [
        'Kui ma 2014. aastal Tartusse kolisin, ei osanud ma eesti keelt peaaegu üldse. [Esimesel nädalal ei saanud ma poes isegi kassapidaja küsimusest aru.]',
        'Ta küsis, kas mul on kliendikaart, aga mina vastasin „jah” ja „aitäh”. [Kodus otsustasin, et pean keele selgeks saama.]',
        'Järgmisel kuul hakkasin käima tasuta kursusel raamatukogus. [Õpetaja palus meil igal nädalal ühe lause oma elust kirja panna.]',
        'Selleks ajaks, kui kevad tuli, oli mul vihikus juba sada lauset. [Neid lugedes nägin, kui palju olin õppinud.]',
        'Suvel kutsus naaber mind oma sünnipäevale maale. [Rääkisin terve õhtu ainult eesti keelt.]',
        'Sellest ajast saadik olen ma ise uutele tulijatele abiks olnud. [Ütlen neile alati: kirjuta iga päev üks lause.]',
      ], ['Esimesel nädalal ei saanud ma poes isegi kassapidaja küsimusest aru.', 'Kodus otsustasin, et pean keele selgeks saama.', 'Õpetaja palus meil igal nädalal ühe lause oma elust kirja panna.', 'Neid lugedes nägin, kui palju olin õppinud.', 'Rääkisin terve õhtu ainult eesti keelt.', 'Ütlen neile alati: kirjuta iga päev üks lause.', 'Seepärast lõpetasin kursuse juba esimesel kuul.'], 'full', 'g_read'), { task: 'R16', harno: 'R4' }), OLD_WHY['015_p_bank']), CUT_CONTROL),
      hide(why(B.transformation('015_p_trans', 'Teisenda.', 'Kirjutage lause uuesti, kasutades antud sõna või aega.', [
        ['Ma käisin laulupeol.', 'kogemus (olen)', 'Ma olen käinud laulupeol.|Ma olen laulupeol käinud.'],
        ['Kontsert algas. Me jõudsime lauluväljakule.', 'kui … juba', 'Kui me lauluväljakule jõudsime, oli kontsert juba alanud.'],
        ['Ma lähen kooriproovi.', 'eile', 'Eile läksin ma kooriproovi.|Eile läksin kooriproovi.|Eile ma läksin kooriproovi.'],
        ['Ta on Soomaal kanuuga sõitnud.', 'eelmisel kevadel', 'Eelmisel kevadel sõitis ta Soomaal kanuuga.|Eelmisel kevadel sõitis ta kanuuga Soomaal.'],
        ['Me õppisime laulu sõnad. Me läksime lavale.', 'pärast seda kui', 'Pärast seda kui olime laulu sõnad õppinud, läksime lavale.|Pärast seda kui me olime laulu sõnad õppinud, läksime lavale.'],
        ['Ma ei liitunud kooriga varem. Kahju!', 'oleksin pidanud', 'Ma oleksin pidanud kooriga varem liituma.|Ma oleksin pidanud varem kooriga liituma.'],
      ]), OLD_WHY['015_p_trans']), CUT_CONTROL),
      hide(why(B.errorfix('015_p_fix', 'Leia ja paranda viga.', 'Igas lauses on üks grammatikaviga. Kirjutage lause parandatult.', [
        ['Eile ma olen käinud kooriproovis.', 'Eile käisin ma kooriproovis.|Eile ma käisin kooriproovis.|Eile käisin kooriproovis.'],
        ['Kui ma jõudsin, laul juba lõppes.', 'Kui ma jõudsin, oli laul juba lõppenud.'],
        ['1869. aastal Tartus toimus esimene laulupidu.', '1869. aastal toimus Tartus esimene laulupidu.|1869. aastal toimus esimene laulupidu Tartus.'],
        ['Laululava ehitas 1960. aastal.', 'Laululava ehitati 1960. aastal.'],
        ['Sellest ajast saadik ma laulsin kooris.', 'Sellest ajast saadik olen ma kooris laulnud.|Sellest ajast saadik olen kooris laulnud.'],
        ['Ma oleks pidanud varem alustama.', 'Ma oleksin pidanud varem alustama.'],
      ]), OLD_WHY['015_p_fix']), CUT_CONTROL),
      hide(PART('015_p_lpart', 'L', { minutes: 30, points: 23, tasks: 3, note: 'Kuulamisosa on Harno B2 vormis, lühemana: kolm ülesannet, 23 punkti. Teateid kuulad üks kord, intervjuud kaks korda. Mooduli kontrolli eesmärk on vähemalt 19 punkti (80 %).' }), CUT_CONTROL),
      hide(why(tag(B.examListen('015_p_news', 'Kuulamine 1: viis teadet (5 punkti).', 'Kuulate viit lühikest teadet ainult üks kord. Valige iga teate kohta õige vastus.', 'choice', [
        'Diktor: Esimene teade. Raamatukogu kutsub neljapäeval kell kuus lugude õhtule „Minu esimene aasta Eestis”. Sissepääs on tasuta, aga kohti on vähe, seepärast palutakse end eelnevalt registreerida.',
        'Teadustaja: Teine teade. Pangaliit tuletab meelde: pank ega politsei ei küsi telefonis kunagi teie PIN-koode. Kui teilt koode küsitakse, pange toru ära ja helistage ise panga ametlikul numbril.',
        'Diktor: Kolmas teade. Soomaal on alanud suurvesi, mida kutsutakse viiendaks aastaajaks. Osa matkaradu on vee all, seepärast vaadake enne matka RMK kodulehelt, millised rajad on avatud.',
        'Teadustaja: Neljas teade. Teletorn ootab 20. augustil, taasiseseisvumispäeval, külastajaid perepäevale. Ajaloonäitusel saab kuulata, mis juhtus tornis 1991. aasta augustis.',
        'Diktor: Viies teade. Laulupeo korraldajad otsivad vabatahtlikke, kes aitaksid kuulajatel lauluväljakul kohta leida. Vabatahtlikuks saab registreeruda kuu lõpuni.',
      ], [
        ['Mida peavad lugude õhtu huvilised enne tegema?', 'end registreerima', 'pileti ostma', 'oma loo ette saatma'],
        ['Mida soovitatakse teha, kui helistaja küsib PIN-koode?', 'panna toru ära ja helistada ise pangale', 'öelda koodid ainult politseile', 'saata koodid e-postiga'],
        ['Miks tasub enne Soomaa matka RMK kodulehte vaadata?', 'osa radu on vee all', 'rajad on remondis', 'matkamine on keelatud'],
        ['Mida saab 20. augustil teletornis teha?', 'kuulata ajaloonäitusel 1991. aasta lugu', 'vaadata uut laululava', 'osta odavamalt kontserdipileteid'],
        ['Keda laulupeo korraldajad otsivad?', 'vabatahtlikke', 'uusi koore', 'tantsijaid'],
      ], 'g_read', 1), { task: 'L01', harno: 'L1' }), OLD_WHY['015_p_news']), CUT_CONTROL),
      hide(why(tag(B.listening('015_p_listen', 'Kuulamine 2: intervjuu (10 punkti).', 'Kuulake raadiointervjuud kaks korda ja kirjutage igasse lünka üks-kaks sõna.', [
        'Saatejuht: Tere, kuulajad! Meie saates räägivad inimesed oma esimesest laulupeost. Täna on stuudios mees, kes laulab meeskooris. Kuidas kõik algas?',
        'Külaline: Ma tulin Eestisse 1998. aastal Pihkvast. Töötasin ehitusel ja eesti keelt ma peaaegu ei osanud. Kümme aastat rääkisin tööl ainult vene keelt.',
        'Saatejuht: Ja siis?',
        'Külaline: Siis kolisime perega Tartusse ja tütar läks eesti kooli. Ta tuli koju ja laulis eesti laule. Mul oli piinlik, et ma ei saa tema lauludest aru.',
        'Saatejuht: Kuidas te koori jõudsite?',
        'Külaline: Naaber laulis meeskooris. Ta kutsus mind kaks aastat järjest ja ma ütlesin alati ei. 2015. aasta sügisel läksin lõpuks proovi lihtsalt kuulama.',
        'Saatejuht: Mis seal juhtus?',
        'Külaline: Dirigent andis mulle noodid ja ütles: „Laula!” Ma olin kindel, et kõik naeravad. Aga keegi ei naernud. Pärast proovi jõime koos teed ja rääkisime pool tundi. See oli minu esimene pikk vestlus eesti keeles.',
        'Saatejuht: Millal oli teie esimene laulupidu?',
        'Külaline: 2019. aastal, kui laulupidu sai 150-aastaseks. Selleks ajaks olime kooriga harjutanud peaaegu kaks aastat. Kui laval laulsime „Mu isamaa on minu arm”, nägin rahva hulgas oma tütart. Ta nuttis. Mina ka.',
        'Saatejuht: Mida te teistele soovitate?',
        'Külaline: Ärge oodake nii kaua kui mina. Ma oleksin pidanud kooriga liituma juba esimesel aastal. Laul aitab keelt õppida, sest sõnu korratakse ikka ja jälle.',
        'Saatejuht: Suur aitäh!',
      ], [
        'Külaline tuli Eestisse aastal [1998].',
        'Enne Eestisse tulekut elas ta [Pihkvas].',
        'Alguses töötas ta [ehitusel].',
        'Tööl rääkis ta kümme aastat ainult [vene keelt].',
        'Tartus läks tütar [eesti kooli].',
        'Koori kutsus teda [naaber].',
        'Esimesse proovi läks ta [2015. aasta sügisel|sügisel 2015|2015. aastal].',
        'Pärast proovi rääkisid nad eesti keeles [pool tundi].',
        'Esimene laulupidu oli tal [2019. aastal|2019].',
        'Ta kahetseb, et ei liitunud kooriga juba [esimesel aastal].',
      ]), { harno: 'L3' }), OLD_WHY['015_p_listen']), CUT_CONTROL),
      hide(why(tag(B.truefalse('015_p_tf', 'Kuulamine 3: õige või vale? (8 punkti)', 'Kuulake intervjuud kolmandat korda. Otsustage iga väite kohta, kas see on õige või vale.', [
        ['Külaline oskas Eestisse tulles hästi eesti keelt.', false], ['Tütre eesti laulud olid üks põhjus, miks ta tahtis keelt õppida.', true],
        ['Naaber kutsus teda koori mitu korda.', true], ['Esimeses proovis naersid teised tema üle.', false],
        ['Enne laulupidu oli koor harjutanud umbes kaks aastat.', true], ['Tütar laulis 2019. aasta laulupeol koos isaga laval.', false],
        ['Külaline arvab, et oleks pidanud kooriga varem liituma.', true], ['Külalise arvates ei aita laulmine keelt õppida.', false],
      ], 'full'), { task: 'L05', harno: 'L4' }), OLD_WHY['015_p_tf']), CUT_CONTROL),
      hide(B.examiner('015_p_story', 'toit ja toidukultuur, kuidas on söömine Eestis ja sinu elus muutunud', ['Mida sõid lapsena kõige sagedamini ja kes seda valmistas?', 'Kuidas on sinu toitumine viimase kümne aasta jooksul muutunud?', 'Milline Eesti toit on sulle meeldinud ja milline mitte ning miks?', 'Kas kodus süüa teha on sinu arvates parem kui väljas süüa?', 'Kas ja kuidas peaks riik tervislikku toitu odavamaks tegema?', 'Miks ostavad paljud inimesed meelsasti kohalikku toitu, kuigi see on vahel kallim?', 'Kuidas erineb toidukultuur Eestis ja sinu kodumaal?'], 'B2', [60, 180]), CUT_CONTROL),
      hide(B.rubric('015_p_self', 'Minu punktid.', 'Loe kokku oma punktid.', ['Lugemine: … / 30 punkti (osa 1 – 6, osa 2 – 8, osa 3 – 10, osa 4 – 6).', 'Kuulamine: … / 23 punkti (teated – 5, intervjuu – 10, õige/vale – 8).', 'Mooduli eesmärk: vähemalt 80 % igas osas (lugemine 24 / 30, kuulamine 19 / 23).', 'Ma tean, milline osa vajab veel harjutamist.']), CUT_CONTROL),
    ],
    transfer: [
      hide(B.text('015_t_situation', 'Lõpuülesanne (eksami vormis)', 'See leht on nagu Harno B2 eksami kirjutamise ja rääkimise osa. Linnaraamatukogu korraldab lugude õhtu „Minu esimene aasta Eestis” ja koostab kogumiku. Sa kirjutad raamatukogule, arutled ja esined. Sõnavõtus jutustad mooduli tulemuse: oma loo, mille paned enne kirja kaardile „Minu lugu”.'), CUT_CONTROL),
      hide(why(B.reading('015_t_read', 'Loe raamatukogu kutset.', 'Lugege raamatukogu kutset ja vastake lühidalt.', 'Kutse: lugude õhtu „Minu esimene aasta Eestis”',
        'Hea lugeja! Lugude õhtu algas kolm aastat tagasi väikese ideega. Üks raamatukoguhoidja märkas, et paljud lugejad räägivad infoletis oma elust huvitavamaid lugusid kui raamatud. Ta kutsus kümme inimest ühele õhtule kokku. Nüüd mahub saali ainult osa soovijatest, seepärast salvestame tänavu kõik lood ja paneme need kodulehele kuulamiseks.\n\nNüüd kogume lugusid kõigilt, kes on elanud Eestis vähem või rohkem aega, aga mäletavad oma esimest aastat siin. Kolme aastaga oleme saanud üle kahesaja loo, mõned neist on kirjutatud lastega koos. Mõni lugu on naljakas, mõni kurb, aga peaaegu igas on hetk, kui inimene sai aru, et on hakanud end siin koduselt tundma.\n\nDetsembri esimesel neljapäeval kell kuus toimub raamatukogu saalis lugude õhtu. Iga esineja räägib oma loost umbes ühe minuti ja vastab siis ühele kuulaja küsimusele. Esineda võib igal eesti keele tasemel: tähtis on lugu, mitte täiuslik grammatika. Kes ei taha esineda, võib saata oma loo kirjalikult. Parimad lood ilmuvad kevadel kogumikus ja iga autor saab ühe raamatu tasuta.\n\nLugu võib olla esimesest tööpäevast, esimesest eesti sõnast, esimesest talvest või inimesest, kes aitas. Kirjutage, mis juhtus, mis oli juhtunud enne ja mida olete sellest ajast saadik kogenud. Kirjutamisel aitavad vabatahtlikud eesti keele õpetajad igal teisipäeval kell viis. Registreeruda saab infoletis või raamatukogu kodulehel.\n\nEelmisel aastal tuli lugude õhtule üle saja kuulaja. Paljud ütlesid pärast, et kuulsid esimest korda oma naabri lugu. Kui teil on lugu, mis on seotud mõne esemega, näiteks vana foto, kirja või retseptiga, võtke see õhtule kaasa. Ese aitab kuulajal teie lugu paremini näha ja meelde jätta. Ootame ka teie lugu!',
        [['Kuidas lugude õhtu alguse sai?', 'raamatukoguhoidja kutsus kümme inimest kokku|raamatukoguhoidja märkas, et lugejad räägivad huvitavaid lugusid'], ['Kui palju lugusid on raamatukogu kogunud?', 'üle kahesaja'], ['Mis on peaaegu igas loos?', 'hetk, kui inimene hakkas end koduselt tundma|hetk, kui ta tundis end koduselt'], ['Kui kaua räägib iga esineja?', 'umbes ühe minuti|üks minut|1 minut'], ['Mida võib teha see, kes ei taha esineda?', 'saata loo kirjalikult'], ['Mida saab iga kogumiku autor?', 'ühe raamatu tasuta|tasuta raamatu'], ['Millal aitavad vabatahtlikud õpetajad?', 'igal teisipäeval kell viis|teisipäeviti kell viis'], ['Mida kuulsid paljud eelmise aasta kuulajad esimest korda?', 'oma naabri lugu'], ['Miks võib esineda igal eesti keele tasemel?', 'tähtis on lugu, mitte grammatika|tähtis on lugu']]), OLD_WHY['015_t_read']), CUT_CONTROL),
      hide(why(B.errorfix('015_t_fix', 'Kirja tüüpvead.', 'Need laused on kirja mustandist. Leidke igas lauses viga ja kirjutage lause õigesti.', [
        ['Ma elan Eestis kümme aastad.', 'Ma elan Eestis kümme aastat.|Elan Eestis kümme aastat.'],
        ['Kui ma siia tulin, ma ei osanud eesti keelt.', 'Kui ma siia tulin, ei osanud ma eesti keelt.'],
        ['Ma olen kirjutanud oma lugu eelmisel nädalal.', 'Ma kirjutasin oma loo eelmisel nädalal.|Eelmisel nädalal kirjutasin ma oma loo.|Kirjutasin oma loo eelmisel nädalal.'],
        ['Ma sooviks esineda lugude õhtul.', 'Ma sooviksin esineda lugude õhtul.|Sooviksin esineda lugude õhtul.'],
        ['Selleks ajaks ma olin juba leidnud töö.', 'Selleks ajaks olin ma juba töö leidnud.|Selleks ajaks olin ma töö juba leidnud.|Selleks ajaks olin juba töö leidnud.'],
        ['Minu naaber aitas mind esimesel talvel ajal.', 'Minu naaber aitas mind esimesel talvel.|Minu naaber aitas mind esimese talve ajal.'],
      ]), OLD_WHY['015_t_fix']), CUT_CONTROL),
      hide(why(B.transformation('015_t_trans', 'Arutluse laused.', 'Tehke kahest lausest üks arutluse lause. Kasutage antud sidesõna.', [
        ['Pere lood on kirja pandud. Lapselapsed teavad oma juuri.', 'tänu sellele', 'Pere lood on kirja pandud, tänu sellele teavad lapselapsed oma juuri.|Pere lood on kirja pandud. Tänu sellele teavad lapselapsed oma juuri.'],
        ['Fotosid on telefonis tuhandeid. Keegi ei vaata neid.', 'seetõttu', 'Fotosid on telefonis tuhandeid, seetõttu ei vaata keegi neid.|Fotosid on telefonis tuhandeid. Seetõttu ei vaata keegi neid.'],
        ['Vanaema rääkis oma lugusid. Me teame pere ajalugu.', 'kuna', 'Kuna vanaema rääkis oma lugusid, teame me pere ajalugu.|Kuna vanaema rääkis oma lugusid, teame pere ajalugu.'],
        ['Video on elav. Failid võivad kaduda.', 'samas', 'Video on elav, samas võivad failid kaduda.|Video on elav. Samas võivad failid kaduda.'],
        ['Raamatukogu kogub lugusid. Need säiliksid tulevastele põlvedele.', 'et', 'Raamatukogu kogub lugusid, et need säiliksid tulevastele põlvedele.'],
        ['Minu arvates tuleks pere lood kirja panna.', 'kokkuvõttes', 'Kokkuvõttes tuleks pere lood kirja panna.|Kokkuvõttes arvan, et pere lood tuleks kirja panna.'],
      ]), OLD_WHY['015_t_trans']), CUT_CONTROL),
      hide(B.planning('015_t_product', 'Mooduli tulemus: minu lugu.', 'Pane kirja oma lugu. Kasuta mooduli tundide tulemusi: pere toidulugu (tund 11), kogemused (tund 12), ajajoon (tund 13), hoiatuslugu (tund 14).', ['Minu lugu: millest jutustan (esimene päev Eestis, pühadelaud, matk, viga, millest õppisin)?', 'Mis juhtus ja millal? Mis oli juhtunud enne?', 'Mida olen sellest ajast saadik kogenud või õppinud?', 'Üks lause, mida tahan kuulajale kaasa anda.']), CUT_CONTROL),
      hide(tag(B.writing('015_t_essay', 'Kirjutamine 2: arutlus (umbes 180 sõna).', 'Teema: kas pere mälestused tasub kirja panna või piisab fotodest ja videotest? Kirjutage arutlus: poolt- ja vastuargumendid, näited ja järeldus.', [14, 18], ['ühelt poolt', 'teiselt poolt', 'näiteks', 'kokkuvõttes'], 3), { task: 'W14', harno: 'W2b' }), CUT_CONTROL),
      hide(PART('015_t_spart', 'S', { minutes: 15, points: 25, tasks: 2, note: 'Sõnavõtu eest saab 10 ja arutelu eest 15 punkti; mooduli kontrolli eesmärk on vähemalt 20 punkti (80 %).' }), CUT_CONTROL),
      hide(tag(B.speaking('015_t_evening', 'Rääkimine 1: sõnavõtt lugude õhtul (1 minut).', 'Teemakaart: raamatukogu lugude õhtul tutvustab iga autor oma lugu. Mõtle 2 minutit oma kaardi „Minu lugu” järgi, räägi 1 minut, siis vasta paarilise küsimusele.', ['Mis juhtus ja millal?', 'Mis oli juhtunud enne?', 'Mida oled sellest ajast saadik kogenud või õppinud?', 'Miks on see lugu sulle tähtis?'], [90, 120], ['Kõik algas sellest, et…', 'Selleks ajaks olin ma juba…', 'Sellest ajast saadik…']), { task: 'S16', harno: 'S1' }), CUT_CONTROL),
      hide(tag(B.rolecards('015_t_questions', 'Rääkimine 2: arutelu argumendikaartidega.', 'Kumbki ütleb kõigepealt kaardi põhjal oma arvamuse. Seejärel arutlege umbes neli minutit ja jõudke ühisele seisukohale.',
        'Kaart A (poolt). Teema: kas linn peaks maksma kogumiku „Minu esimene aasta Eestis” trükkimise eest? Argumendid: lood jäävad alles tulevastele põlvedele; uued elanikud tunnevad end oodatuna; raamat toob raamatukokku uusi lugejaid. Lisa oma näide.', 'Kaart B (vastu). Teema: kas linn peaks maksma kogumiku „Minu esimene aasta Eestis” trükkimise eest? Argumendid: trükkimine on kallis; lugusid saab avaldada tasuta internetis; raha on vaja ka uutele raamatutele. Lisa oma näide.',
        ['Minu arvates…', 'Näiteks minu naabri lugu…', 'Ma saan aru, aga…'], ['Ma ei ole päris nõus, sest…', 'Teisalt…', 'Kas võiksime kokku leppida, et…?']), { task: 'S17', harno: 'S2' }), CUT_CONTROL),
      hide(B.selfcheck('015_t_self', ['Kirjutamine: … / 25 punkti (kiri 10, arutlus 15).', 'Rääkimine: … / 25 punkti (sõnavõtt 10, arutelu 15).', 'Läbitud: kokku vähemalt 60% (30 / 50) ja üheski osas mitte 0 punkti.', 'Ma tean, mida järgmises moodulis harjutada.'], 'Moodul 3 tehtud'), CUT_CONTROL),
    ],
  },
}, {
  'b1b2-011': 'LUGU R→W', 'b1b2-012': 'RÄÄK L→S', 'b1b2-013': 'LUGE R→S', 'b1b2-014': 'PROJ L→W', 'b1b2-015': 'EKS',
});

// Why each answer is right (owner 2026-11-16: after hand-in the learner sees the score, the mistakes and why;
// engine/mistakes.js). Since v5 the explanations travel with each block (why(block, lines)); this map is empty and
// kept for courseSheet.js withExplanations.
export const EXPLAIN = {};
