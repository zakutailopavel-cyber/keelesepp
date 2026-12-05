// B1 course (A2 → B1 roadmap), module 12 „Ilm, loodus ja keskkond” (a2b1-056…060), stage A2+/B1- (lessons 041–060).
// Rewritten to methodology v5 „lesson budget” (docs/METHODOLOGY_B1_B2_V5.md, 2026-11-25; strictModulesV5.json) on the
// model of modules 1–11: one real communicative outcome a lesson, one input, ≤ 5 / 4 / 5 blocks a sheet and ≤ 15 a
// lesson, a 75-min core in exactly 4 stations (design v4 „task-based” on the v3 station engine,
// docs/COURSE_DESIGN_STATIONS.md §7); the module control is one sheet (≤ 10 blocks, ≈ 45 min). A2+/B1- stage: text
// 150–220 words, audio ≤ 2.5 min, writing 60–90 words, speech 90–120 s. Inputs alternate: listening (056, 058) and
// reading (057, 059). Every lesson has a written pair task right after its input and a second, free attempt of its
// outcome in Kasuta (both are blocks, so the time estimate counts them — module 11's estimate was 39–50 min).
//   056 infogap „Mis ilm nädalavahetusel tuleb?” — the module's COLD TASK first (90–120 s: weather and my plans, no
//               help), a radio forecast for the weekend (new recording, heard twice, 8 gap sentences), the pair's plan
//               from the forecast, and the language of change: läheb jahedamaks, muutub tuuliseks, jääb soojaks, tõuseb
//               kahekümne kraadini, oodatakse äikest; Harno W1a corner (a hiking club questionnaire). Outcome: a phone
//               call to a friend — which day and what time to go to the bog — with the visual „Nädalavahetuse ilm” and a
//               HIDDEN-INFORMATION card; second attempt: the real forecast of the learner's own town on ilmateenistus.ee
//               (the module's LINK TASK, https://www.ilmateenistus.ee).
//   057 project „Äike tuli varem” — ONE text, a hiker's blog post „Kuidas äike meid rabas kätte sai” (≈ 205 words), the
//               pair's timeline in sentences, and the narrative past: kui / enne kui / pärast seda, kui / samal ajal kui
//               with the verb straight after the clause, oli lubanud. Outcome: a 60–90-word post to a hiking group
//               without a given opening, with the six-picture story „Äike rabas”; the partner then asks about it.
//   058 case    „Pärast tormi” — the morning radio news on a storm (new recording, heard twice, 8 true/false, Harno L4
//               form), the pair's cause-and-result table, and cause and result: tugeva tuule tõttu, sest / kuna,
//               seepärast + verb, nii et. Outcome: a phone call to the insurer who refused part of the damage, with the
//               visual „Kahjuteade” and a hidden-information card; second attempt: the learner's own storm or power cut.
//   059 debate  „Mida 300 euroga teha?” — ONE text, a house forum with three neighbours' proposals (≈ 200 words) as the
//               model of opinion + reason + example, and verb government (nõustuma millega, loobuma millest, osalema
//               millel, hoolitsema mille eest). Outcome: the residents' meeting (Harno S1b) with the visual „Kolm
//               ettepanekut” and a hidden-information card; second attempt: the learner's own house or street.
//   060 EKS     Control 12 = the end of the A2+ stage (one sheet, 10 blocks, four skills): reading 8 p (a trail notice,
//               new), listening 6 p (the radio story on ticks — recording kept, locked), speaking 10 p — task 1 is the
//               PARALLEL NEW TASK of 056's cold task, task 2 a Harno-type phone call to a holiday house with hidden
//               information —, writing 8 p (advice to a friend); thresholds named one way. 060 was the first full mock
//               exam (three sheets, 37 blocks); the owner's plan keeps the mock exams for the B1 stage (080 / 089 / 090).
// The continuing story (Viktor's farm, Muki in the bog, Helgi, the insurer Egle, the Valgevase courtyard) is not used in
// this module: the people of the texts are made up and appear in one lesson only. The previous version — the pilot of the
// v3 „stations” design (owner 2026-11-09, docs/review/b1-m12-pilot.md) — is kept below as PILOT: every block of it that
// is not on a sheet any more is retired (hidden, id and learners' answers kept), and the practice engine
// (practice/engine/extract.js) still builds Harjuta items from its form tasks. Module 12 had no „Mäletad?” cards.
// Owner 2026-11-25: texts adapted to the level, facts need not be real or checked; the statistics opener 056_d_open and
// the „Kas teadsid?” card are off the sheets.
// B1 grammar here (METHODOLOGY_STANDARD §7, grammarPlan.js): the translative of change and the impersonal of forecasts
// (056), the narrative past with kui / enne kui / pärast seda, kui (057), cause and result (058, 'cause'), opinion +
// reason + example and verb government (059).
// Methodology v6 retrofit (docs/METHODOLOGY_V6.md, 2026-11-30; strictModulesV6.json), on the model of modules 5–11 (the
// lesson notes above describe the v5 shape; what changed): the exit is a short performance of the lesson's skill
// (056_t_say, 058_t_say, 059_t_say 30 s; 057_t_line one corrected line of the post; the old 05X_t_exit hidden V6_CUT); the
// rule boxes bold only the endings the lesson's form task makes the learner produce, one L1 line each (056: the R3a cloze
// covers -ks, -ni, kraadi, oodatakse and the reply 056_p_reply must use three of läheb / jääb / kraadini / oodatakse; 059:
// -ga, -st, -l); main tasks infogap (056) / narrative with peer reply (057, `peerReply`) / phone (058) / debate (059), each
// with Abikaart + Lisaväljakutse; a pronunciation corner each lesson (056 õ ä ö ü, 057 shadowing, 058 välted, 059
// intonation); review words in every vocabulary box (056 soovitama/kahjuks/eelistama, 057 jõudma/soovitama/õnneks, 058
// õnneks/parandama/kokkulepe, 059 ruum/lahendus/tasub); Harjuta in every home task; self-check 3 criteria 0–1–2 + own
// sentence; media log 059_t_homework (ERR); station rhythm of 057 6/19/15/25; instruction + purpose ≤ 25 words. 057_p_sent
// is off the sheet (V6_PAGE: the pronunciation corner took its place).
// 060 is Mock 1 (docs/B1_ASSESSMENT_SPINE.md §3.1–3.2), no longer the one-sheet control: full Harno B1 size in two
// sittings — in the lesson W 35 (W1b note to a choir leader 8 + W2a story „Ootamatu külaline” 12) → L 35 (L1 7 clips, L2
// radio monologue 6 MC, L3a phone call 8 short answers, L4 interview 9 true / false) → S ≈ 15 (S0, S1a — question 1 is
// the parallel of 056's cold task —, S1b with a hidden card, S2 sets A + B); at home R 50 (R1 9 ↔ 6, R2 article 6 MC,
// R3b letter 10 gaps / bank 12, R4 8 gaps / bank 10); 4 × 25, checkpoint 60 % a part. Unfamiliar material only (hobby
// groups, health, school, home — not weather / nature, money / shops / services, travel or work), no course characters,
// no speaker's name in a synthesised line; review items 19 / 63, marked „(kordamine: moodul N)”. Old ids reused only with
// the same type (060_t_w1, 060_t_w2, 060_t_rw1/rw2, 060_p_r1, 060_p_r2, 060_p_r2text, 060_p_r4, 060_p_rcheck, 060_t_s0,
// 060_t_s1, 060_t_s1b, 060_t_s2, 060_t_rs, 060_t_points); the v5 blocks 060_p_l2, 060_t_w, 060_t_profile are hidden.
// New recordings with new ids (060_p_clips, 060_p_radio, 060_p_call, 060_p_talk); no existing mp3 changed.
import { B, hide, tag, teach, why, withShapes } from '../blocks.js';
import { exitCheck, homeTask, purpose, station } from '../stationBlocks.js';

// the examiner's set with its own instruction (B.examiner's default wording is shared by every module: finalShape V7)
const withInstruction = (b, instruction) => ({ ...b, data: { ...b.data, instruction } });

export const MODULE = { id: 'a2b1-module-12', course: 'b1', title: 'Ilm, loodus ja keskkond', level: 'B1-', design: 'v3-stations', template: 'v4' };

// the lesson's grammar as the small subtitle under the title on every sheet
const grammar = (text) => ({
  discover: { label: '1 Avasta', slot: 1, subtitle: text },
  practice: { label: '2 Harjuta', slot: 2, subtitle: text },
  transfer: { label: '3 Kasuta', slot: 3, subtitle: text },
});
const WORDS_HOME = 'Tunni sõnad: Harjuta → Sõnad (moodul 12). Korda neid seal iga päev paar minutit.';
const NO_RECORDING = 'Kui salvestada ei saa, räägi see järgmise tunni alguses õpetajale.';
// one line for every block taken off the sheets by the v5 rewrite
const V5_CUT = 'v5 (2026-11-25): lehelt maha — tunni eelarve, üks sisend, tegelased, eksamirubriik ainult kontrollis';
const V5_DRILL = 'v5 (2026-11-25): drill Harjutasse — lehelt maha, ülesanded jäävad Harjuta harjutusteks';
const V5_MOCK = 'v5 (2026-11-25): täispikk proovieksam asendati ühe lehe kontrolliga (A2+ astme lõpp); proovieksamid on 080 / 089 / 090';
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// a recording in a lesson: heard twice (G6)
const twice = (block) => ({ ...block, data: { ...block.data, plays: 2 } });
// a recording in the control: heard twice and locked (G6)
const locked = (block) => ({ ...block, data: { ...block.data, plays: 2, lockPlays: true } });
// a writing form of n ruled lines: the picture stands directly above the task and both fit on one page
const rows = (block, n) => ({ ...block, data: { ...block.data, lines: n } });
// a made-up text or recording names its source like the readings („Allikas: KeeleSepa õppetekst”)
const ownText = (block) => ({ ...block, data: { ...block.data, source: 'KeeleSepa õppetekst' } });
// the thresholds, named one way everywhere (§2.9)
const THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi).';
// ---- methodology v6 (docs/METHODOLOGY_V6.md, 2026-11-30 retrofit; strictModulesV6.json) — the helpers of modules 5–11
const V6_CUT = 'v6 (2026-11-30): lehelt maha — väljumine on nüüd tunni oskuse sooritus, vormiküsimused on Harjutas';
const V6_PAGE = 'v6 (2026-11-30): lehe eelarve — vormiülesanne ja hääldusnurk tulid asemele (≤ 5 / 4 / 5 plokki)';
const V6_MOCK = 'v6 + B1_ASSESSMENT_SPINE §3.2 (2026-11-30): 060 on proovieksam 1 — täis-Harno suurus, kaks istumist, tundmatu materjal';
const HARJUTA_HOME = 'Harjuta → moodul 12: tunni sõnad ja vormid (10 min). Kirjuta oma parandatud lause „Minu vigade” alla.';
const homeCard = (id, items) => homeTask(B.phrasebank(id, [['Kodutöö', items]]));
// the main task's support card (Abikaart: 2–3 sentence starters) and stretch line (Lisaväljakutse), printed on the card
const aid = (block, support, stretch, taskType) => ({ ...block, data: { ...block.data, support, stretch, taskType } });
const aidLines = (support, stretch) => `Abikaart: ${support.join(' · ')} · Lisaväljakutse: ${stretch}`;
const pron = (block, focus) => ({ ...block, data: { ...block.data, pronunciation: focus } });
// ≥ 3 old words (3–15 lessons back) that the lesson's input or card uses again
const review = (block, words) => ({ ...block, data: { ...block.data, review: words } });
const selfCheck = (id, criteria, stamp) => {
  const b = B.selfcheck(id, [...criteria.map((c) => `${c} (0 – 1 – 2)`), 'Minu lause tõendiks: …'], stamp, 'Ma oskan …');
  return purpose({ ...b, data: { ...b.data, instruction: 'Hinda iga punkti: 0, 1 või 2. Kirjuta üks oma lause.', criteria, evidence: true } }, 'Näed, mida juba oskad ja mida harjutada.');
};
const networkLog = (block, source) => ({ ...block, data: { ...block.data, mediaLog: true, realAddressee: source } });
const peer = (block) => ({ ...block, data: { ...block.data, peerReply: true } });
// ---- the mock (B1_ASSESSMENT_SPINE §3.1–3.2, §3.7, §4): three sheets in two sittings, 4 × 25, the level lines
const mockSheets = (name) => ({
  discover: { label: '1 Kirjutamine ja kuulamine', slot: 1, subtitle: `${name} · 1. osa tunnis · 35 + 35 minutit` },
  practice: { label: '2 Lugemine', slot: 2, subtitle: `${name} · 2. osa kodus · 50 minutit, ilma sõnaraamatuta` },
  transfer: { label: '3 Rääkimine ja tulemus', slot: 3, subtitle: `${name} · 1. osa tunnis · umbes 15 minutit` },
});
const MOCK_THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi).';
const SCALE = 'Iga osa punktid → 25 palli: punktid ÷ osa maksimum × 25 (üks koht pärast koma). Kokku 100 palli.';
const CONVERSION = 'Teisendus (B1_ASSESSMENT_SPINE §3.7): lugemine 33 → 25 · 30 → 22,7 · 27 → 20,5 · 24 → 18,2 · 20 → 15,2 · 17 → 12,9 · 13 → 9,8; kuulamine 30 → 25 · 27 → 22,5 · 24 → 20 · 21 → 17,5 · 18 → 15 · 15 → 12,5; kirjutamine ja rääkimine 20 → 25 · 18 → 22,5 · 16 → 20 · 14 → 17,5 · 12 → 15 · 10 → 12,5.';
const SPEAKING_B1 = [
  { name: 'Ülesande täitmine ja suhtlus: vastused on arendatud (põhjus, näide); kokkulepe on selgelt tehtud; kõnes on kõik kaardi punktid', max: 5 },
  { name: 'Sujuvus ja sidusus: pausid on mõtlemiseks; mõtted on seotud (sest, aga, kui, siis, seepärast)', max: 5 },
  { name: 'Sõnavara: piisab teemaks; kui sõna puudub, ütleb teisiti', max: 5 },
  { name: 'Grammatika ja hääldus: minevik, käänded, tegusõna teisel kohal; vead ei sega mõistmist', max: 5 },
];
const LEVELS_W1 = 'Kirjutamine 1 (8 p): iga sisupunkt 1 p (olemas ja nii selge, et lugeja saab tegutseda); keel ja vorm 0–4: 4 = õige adressaat ja pöördumine (sina / teie), algus ja lõpp sobivad, vigu vähe, 40–60 sõna; 3 = raam õige, vead ei sega; 2 = vigu palju, aga sõnum selge, või pikkus ±20 % väljas, või sina / teie segamini; 1 = lugeja peab arvama, algus või lõpp puudub; 0 = arusaamatu.';
const LEVELS_W2 = 'Kirjutamine 2 (12 p, 4 × 0–3): sisu (3 = kõik punktid arendatud, jutul on algus, pööre ja lõpp, 90–120 sõna; 2 = 1–2 punkti ainult nimetatud või 70–89 sõna; 1 = kaks punkti puudu või alla 70 sõna; 0 = ei vasta ülesandele või alla 30 sõna → kogu ülesanne 0); ülesehitus ja sidusus (3 = algus, keskosa, lõpp, ≥ 5 eri sidesõna; 2 = 3–4 sidesõna; 1 = eraldi laused); sõnavara (3 = täpne, B1 väljendid; 2 = lihtne ja korduv; 1 = mõte jääb segaseks); grammatika ja õigekiri (3 = lihtsad struktuurid peaaegu vigadeta; 2 = vead ei takista mõistmist; 1 = palju vigu).';
const LEVELS_S = 'Rääkimine (20 p, 4 × 0–5; 4 ja 2 on vahepealsed): ülesanne (5 = vastused arendatud, S1b selge kokkulepe, S2 kõik kaardi punktid; 3 = vastused 1–2 lausega, kokkulepe õpetaja abiga; 1 = sõna või fraas, kokkulepet pole), sujuvus (5 = pausid mõtlemiseks; 3 = sagedased pausid, aga jutt jätkub; 1 = pikad pausid), sõnavara (5 = piisab igaks ülesandeks, ütleb teisiti; 3 = kordab ennast; 1 = väga piiratud), grammatika ja hääldus (5 = põhistruktuurid enamasti õiged; 3 = palju vigu, mõte selge; 1 = vead takistavad). S1b ilma selge kokkuleppeta → ülesanne kuni 2.';

// ======================================================================== the pilot (design v3 „stations”, 2026-11-09)
// Kept for its ids: the blocks that are not on the v5 sheets are retired from here (retire(id, why) below).
const PILOT = {
  'a2b1-056': {
    title: 'Ilm muudab plaani',
    canDo: 'Ma kuulan raadio ilmateadet ja kirjutan pere vestlusesse 50–70-sõnalise teate, millal me ilma tõttu matkale läheme ja miks.',
    teacherPage: {
      goal: 'Ученик понимает на слух прогноз погоды (цифры, время, изменения) и письменно принимает решение, когда идти в поход, с обоснованием.',
      core: [2, 4, 5], alt: 3,
      short: 'Станция 2 (10 мин: прослушать один раз, заполнить пропуски) → станция 5 (15 мин). Станции 1, 3 и 4 — дома или на следующем уроке.',
      errors: [
        '«läheb jahe» вместо «läheb jahedaks» / «läheb jahedamaks» (изменение = транслатив -ks).',
        '«tõuseb kakskümmend kraadi» вместо «tõuseb kahekümne kraadini» (до какого градуса = терминатив -ni от родительного падежа).',
        '«oodatakse äike» вместо «oodatakse äikest» (безличная форма с партитивом).',
        '«kakskümmend kraadi soe» вместо «kakskümmend kraadi sooja».',
      ],
      notes: ['Станции независимы: каждая начинается со своего входного материала, порядок можно менять.', 'Финальное решение должно опираться на график (гроза 15–18, тени нет), а не на «мне так нравится».'],
    },
    discover: [
      station(B.topicOpener('056_d_open', 'Teema avaleht: ilm ja loodus Eestis', [
        'Eestis on neli aastaaega, aga ilm võib muutuda väga kiiresti. Meri teeb talve pehmemaks ja suve jahedamaks kui kaugel mandri sees. Ilmateateid ja ohuhoiatusi annab Keskkonnaagentuur, nende leht on ilmateenistus.ee.',
        'Keskkonnaagentuuri kliimanormi järgi on kõige soojem kuu juuli ja kõige külmem veebruar. Kliima on läinud soojemaks: viimase kolmekümne aasta keskmine temperatuur on üle ühe kraadi kõrgem kui varasemal ajal. Aastas sajab kõige rohkem augustis. Eesti soojarekord on Võrust: 11. augustil 1992 oli seal 35,6 kraadi sooja.',
        'Suvel on päevad väga pikad. Jaanipäeva paiku on Tallinnas valge üle 18 tunni ja ööd jäävad hämaraks: need on valged ööd. Detsembris kestab päev ainult umbes kuus tundi. Suvel tuleb tihti äikest, kõige rohkem juulis ja augustis, ja kõige sagedamini müristab Kagu-Eestis.',
        'Metsa all on üle poole Eesti maast. Eesti looduse eriline osa on sood ja rabad. Soomaa rahvuspargis tuleb igal kevadel suur üleujutus, mida nimetatakse viiendaks aastaajaks: siis liiguvad kohalikud paadiga. Rabades kasvavad jõhvikad ja murakad ning laudteed viivad matkaja üle märja sambla. Paljud matkarajad ja laudteed on rajanud riigimetsa haldaja RMK, nende kaardid leiab lehelt loodusegakoos.ee.',
        'Selles moodulis otsustad ilmateate järgi, millal matkale minna, jutustad äikesest rabas, seletad, mida torm kaasa tõi, ja lepid naabritega kokku ühe rohelise hooviprojekti. Mooduli lõpus teed esimese täispika proovieksami ja näed, milline eksami osa vajab veel kõige rohkem harjutamist.',
      ], 'Keskkonnaagentuur, ilmateenistus.ee: kliimanormid 1991–2020 ja kliimarekordid; R. Parg, „Tähelepanekuid uutest kliimanormidest” (Keskkonnaagentuur, 2021); Timeanddate, Tallinna päikesetõusu ja -loojangu tabel (2026); ERR, „Metsainventuur: Eesti metsa juurdekasv on aeglustunud” (10.6.2024); Keskkonnaagentuur, M. Kivisild, „Äikeseanalüüs 2023”; Wikipedia, „Soomaa National Park”; RMK', [
        'Mis sind Eesti ilmas kõige rohkem üllatas või võiks üllatada?',
        'Kuidas valged ööd ja pimedad talvepäevad sinu und või tuju mõjutavad?',
        'Kas sinu arvates on kliima muutumist Eestis juba näha? Mille järgi?',
        'Kuidas erineb suvi riigis, mida sa hästi tead, Eesti suvest?',
      ]), 1, 12),
      purpose(B.truefalse('056_d_notes', 'Kolleegi märkmed.', 'Loe avalehte. Kas kolleegi märge on õige või vale?', [
        ['Eestis on kõige külmem kuu jaanuar, sest siis on päevad kõige lühemad.', false],
        ['Meri teeb Eesti suve jahedamaks kui kaugel mandri sees.', true],
        ['Jaanipäeva ajal on Tallinnas valge rohkem kui kaheksateist tundi.', true],
        ['Detsembris on Tallinnas valge ainult umbes kuus tundi päevas.', true],
        ['Viimase kolmekümne aasta jooksul on Eesti kliima läinud külmemaks.', false],
        ['Kõige rohkem äikest on Eestis tavaliselt kevadel ja sügisel.', false],
        ['Ohuhoiatusi ja ilmateateid leiab Keskkonnaagentuuri lehelt ilmateenistus.ee.', true],
      ], 'full'), 'Sinu uus kolleeg kolis Tallinnasse ja kirjutas üles, mida ta Eesti ilmast kuulis. Kontrolli tema märkmeid, et ta ei valmistuks valeks ilmaks.'),
      teach(tag(purpose(B.speaking('056_d_colleague', 'Mida uus kolleeg peab teadma?', 'Õpetaja on uus kolleeg. Vasta tema küsimustele kolm minutit järjest ilma pikkade pausideta, ütle oma arvamus ja põhjenda seda.', [
        'Milline aastaaeg on Eestis kõige ilusam ja miks?',
        'Mida peaks uus inimene esimeseks talveks ostma?',
        'Kas valged ööd on sinu arvates pigem pluss või miinus?',
        'Kuhu tasub suvel minna, kui linnas on liiga palav?',
        'Mis on Eesti ilmas sinu meelest kõige raskem?',
      ], [180, 240], ['Minu arvates…, sest…', 'Talvel läheb vara pimedaks, seepärast…', 'Kindlasti osta…']), 'Sinu uus kolleeg kolis Tallinnasse soojemast riigist ja küsib lõunapausil nõu. Tulemus: ta teab, mida osta ja mida oodata.'), { task: 'S13', fluency: true }),
        'Üks-ühele: õpetaja on uus kolleeg (näiteks Hispaaniast) ja küsib päriselt edasi: „Aga miks?”, „Kas see on kallis?”, „Kus seda osta?”. Lõpus ütleb õpetaja, mida ta otsustas osta, ja õpilane kontrollib, kas see on mõistlik.'),
      station(tag(purpose(B.listening('056_d_radio', 'Ilmateade enne jaanipäeva.', 'Kuula ilmateadet kaks korda ja kirjuta igasse lünka number või kellaaeg.', [
        'Sünoptik: Tere hommikust! Jaanilaupäeva hommik on kogu Eestis veel palav ja päikeseline, sooja on kakskümmend kuus kraadi.',
        'Sünoptik: Keskpäeval jõuab läänest jahedam õhk. Kesk-Eestis algavad hoovihmad ja äike umbes kell kolm pärastlõunal ja kestavad kella kuueni.',
        'Sünoptik: Äikese ajal tugevneb tuul puhanguti kaheksateistkümne meetrini sekundis ja kohati sajab rahet.',
        'Sünoptik: Õhtuks läheb märgatavalt jahedamaks: kella kümne paiku on sooja ainult viisteist kraadi. Jaanitule ääres kulub ära soe kampsun.',
        'Sünoptik: Metsades on endiselt suur tuleoht, sest kolm nädalat ei ole korralikult sadanud. Grillida võib ainult selleks ette nähtud kohtades.',
        'Sünoptik: Jaanipäeval on vahelduva pilvisusega ja tuuline ilm, sooja kuni kaheksateist kraadi. Järgmine ilmateade tuleb kell kaksteist.',
      ], [
        'Jaanilaupäeva hommikul on sooja [26|kakskümmend kuus] kraadi.',
        'Kesk-Eestis algab äike umbes kell [kolm|3|15] pärastlõunal.',
        'Hoovihmad ja äike lõpevad umbes kell [kuus|6|18].',
        'Tuulepuhangud on äikese ajal kuni [18|kaheksateist] meetrit sekundis.',
        'Õhtul kell kümme on sooja ainult [15|viisteist] kraadi.',
        'Grillida võib ainult selleks ette nähtud kohtades, sest metsas on suur [tuleoht].',
        'Järgmine ilmateade tuleb kell [12|kaksteist].',
      ]), 'Pere sõidab jaanipäevaks maale ja küsib sinult, mis ilm tuleb. Kirjuta raadiost üles numbrid ja kellaajad, et saaksid neile täpselt vastata.'), { task: 'L10' }), 2, 12),
      tag(B.vocab('056_d_vocab', 'Tunni sõnad.', ['ilmateade — прогноз погоды', 'palav — жаркий', 'jahe — прохладный', 'äike — гроза', 'välk — молния', 'pilvine — облачный', 'tuul — ветер', 'niiske — влажный', 'kraad — градус', 'temperatuur — температура', 'hoiatus — предупреждение', 'muutuma — меняться']), {}),
      B.notice('056_d_notice', 'Märka: kuidas ilm muutub', [
        'Ilm **läheb** **jahedamaks** / **soojemaks** · taevas **läheb** **pilviseks** · õhtuks **läheb** **pimedaks**.',
        'Ilm **muutub** **tuuliseks** · ilm **jääb** **soojaks** · lõpus on **-ks** (saav kääne, moodul 7: jäin haigeks).',
        'Ilmateates: **oodatakse** äikest · **soovitatakse** võtta vihmajope · temperatuur **tõuseb** / **langeb** **viieteistkümne kraadini**.',
        'Kakskümmend kraadi **sooja** · kaks kraadi **külma** · tuul **kümme meetrit sekundis**.',
      ], 'full'),
    ],
    practice: [
      station(purpose(B.transformation('056_p_notes', 'Meteoroloogi märkmetest raadiolauseks.', 'Kirjuta iga märge täislauseks antud sõnaga, nii nagu raadios öeldakse.', [
        ['hommikul kaksteist kraadi, õhtuks juba kakskümmend kraadi', 'tõuseb', 'Õhtuks tõuseb temperatuur kahekümne kraadini.|Temperatuur tõuseb õhtuks kahekümne kraadini.'],
        ['pärastlõunal tuleb palju pilvi, päikest enam ei näe', 'läheb', 'Pärastlõunal läheb taevas pilviseks.|Pärastlõunaks läheb taevas pilviseks.'],
        ['õhtul on õhk palju jahedam kui päeval', 'läheb', 'Õhtul läheb jahedamaks.|Õhtuks läheb jahedamaks.|Õhtul läheb palju jahedamaks.|Õhtuks läheb palju jahedamaks.'],
        ['öösel tugev tuul saartel, meteoroloogid ootavad seda', 'oodatakse', 'Öösel oodatakse saartel tugevat tuult.|Saartel oodatakse öösel tugevat tuult.'],
        ['ilmateenistus: autojuhid peavad sõitma aeglasemalt', 'soovitatakse', 'Autojuhtidel soovitatakse sõita aeglasemalt.'],
        ['homme tugevneb tuul ja ilm ei ole enam vaikne', 'muutub', 'Homme muutub ilm tuuliseks.|Ilm muutub homme tuuliseks.'],
      ]), 'Sa oled kohaliku raadio suvepraktikant. Meteoroloog jättis lühikesed märkmed, sina kirjutad neist laused, mida diktor kell kaksteist ette loeb.'), 3, 10),
      tag(purpose(B.writing('056_p_reply', 'Vastus kuulaja kirjale.', 'Kuulaja küsib: „Kas laupäeval saab lastega Pirita rannas olla?” Vasta märkmete põhjal 5–7 lausega ja anna üks nõuanne. Kasuta vähemalt kahte muutuse vormi (läheb …-ks, muutub …-ks).', [5, 7], ['läheb', 'muutub', 'soovitan'], 2), 'Raadio veebilehele tuli kuulaja kiri. Praktikandina vastad sina, et pere saaks oma laupäeva plaanida.'), { task: 'W08', level: 3 }),
      station(teach(tag(purpose(B.examListen('056_p_radio', 'Eksaminurk: raadiosaade kuumusest ja äikesest (Harno B1 kuulamine 2)', 'Kuula saadet kaks korda. Vali igale küsimusele kolmest vastusest üks.', 'choice', [
        'Saatejuht: Tere, head kuulajad! Stuudios on päästja Kristi Laur. Kristi, nädala lõpuks lubatakse jälle palavat ilma ja äikest. Mida peaks inimene kõigepealt meeles pidama?',
        'Kristi: Palava ilmaga tuleb juua palju vett, ka siis, kui janu ei ole. Kella kaheteistkümne ja nelja vahel on päike kõige tugevam. Siis tasub olla varjus ja poes käia hommikul või õhtul.',
        'Saatejuht: Igal suvel räägitakse ka autodest.',
        'Kristi: Jah. Ärge jätke last ega koera palava ilmaga autosse, ka mitte viieks minutiks. Päikese käes läheb auto sees väga kiiresti kuumaks.',
        'Saatejuht: Aga äike? Kuidas aru saada, kui lähedal see on?',
        'Kristi: Kui välk lööb, lugege sekundeid kuni müristamiseni. Kolm sekundit on umbes üks kilomeeter. Kui vahe on alla kolmekümne sekundi, minge kohe varju.',
        'Saatejuht: Kus on kõige ohutum olla?',
        'Kristi: Majas või autos. Looduses ärge seiske üksiku puu all ega lagedal väljal. Veest tuleb kohe välja tulla, sest vesi juhib elektrit.',
        'Saatejuht: Ja millal võib jälle õue minna?',
        'Kristi: Oodake pool tundi pärast viimast müristamist. Äike võib tunduda möödas olevat, aga see võib tagasi tulla.',
        'Saatejuht: Aitäh, Kristi! Järgmises saates räägime sellest, kuidas valmistuda pikaks elektrikatkestuseks.',
      ], [
        ['Millal tuleb Kristi sõnul palava ilmaga vett juua?', 'ka siis, kui janu ei ole', 'ainult siis, kui on janu', 'ainult õhtul'],
        ['Millal on päike kõige tugevam?', 'kella kaheteistkümne ja nelja vahel', 'hommikul enne kümmet', 'õhtul pärast kuut'],
        ['Mida ei tohi palava ilmaga teha?', 'jätta koera autosse', 'käia õhtul poes', 'olla varjus'],
        ['Välgu ja müristamise vahe on üheksa sekundit. Kui kaugel on äike?', 'umbes kolme kilomeetri kaugusel', 'umbes üheksa kilomeetri kaugusel', 'äike on juba möödas'],
        ['Miks tuleb äikese ajal veest välja tulla?', 'vesi juhib elektrit', 'vesi läheb külmaks', 'vihm teeb vee mudaseks'],
        ['Millest räägitakse järgmises saates?', 'pikast elektrikatkestusest', 'kuumast ilmast linnas', 'äikesest mägedes'],
      ]), 'Harjutad Harno B1 kuulamise 2. osa: kuulad raadiosaadet nagu eksamil. Tulemus näitab, kas saad kuuest küsimusest vähemalt viis õigesti.'), { harno: 'L2' }),
      'Eksaminurk (Harno B1 kuulamine 2). Eksamil on üks raadiolugu ja kuus küsimust kolme vastusega. Strateegia: 1) loe enne kuulamist küsimused ja jooni alla võtmesõnad; 2) esimesel kuulamisel märgi, teisel kontrolli; 3) õige vastus ütleb sama mõtte teiste sõnadega. Küsimus 4 nõuab arvutamist (9 : 3 = 3 km) — see on eksamil tavaline lõks.'), 4, 12),
    ],
    transfer: [
      station(B.text('056_t_sit', 'Otsus: millal rappa?', 'Pere on jaanipäeval onu Viktori talus Kõrvemaal. Viktor tahab kõik viia rabamatkale: laudtee on neli kilomeetrit pikk ja matk kestab umbes kolm tundi. Rabas ei ole katust ega varju. Kaasa tulevad ka seitsmeaastane Mia ja vanaema Helgi. Viktor küsib sinult: mis kell minna? Vaata ilmaäppi, arutage Viktoriga ja kirjuta pere vestlusesse otsus.'), 5, 15, { final: 'decide' }),
      B.chart('056_t_app', 'Viktori ilmaäpp: Kõrvemaa, jaanipäev', { kind: 'bar', series: ['Temperatuur (kraadi)', 'Vihma võimalus (protsenti)'], rows: ['6–9 | 14 | 10', '9–12 | 18 | 10', '12–15 | 21 | 40', '15–18 | 19 | 80', '18–21 | 16 | 30'] }),
      teach(purpose(B.rolecards('056_t_talk', 'Viktor tahab minna pärastlõunal.', 'Sina vaatad äppi, õpetaja on onu Viktor. Mida ja kuidas öelda, otsusta ise.',
        'Olukord: matk kestab umbes kolm tundi, rabas ei ole katust ega varju, kaasas on Mia ja vanaema Helgi.\nSinu eesmärk: leppida Viktoriga kokku matka aeg, mil keegi ei jää rabas äikese kätte.\nPiirang: sina tead ainult seda, mida näitab äpp; Viktori plaane sa ei tea.',
        'Viktori kaart on õpetajal: Viktoril on oma plaanid ja oma põhjused. Kuula, küsi ja leia kompromiss.',
        ['Äpi järgi läheb pärastlõunal…', 'Kella kolme paiku oodatakse…', 'Aga kui me läheme…?'], ['Hommikul ma niidan…', 'Hea küll, kui…', 'Lepime kokku, et…']), 'Viktor tahab minna pärastlõunal ja küsib sinu arvamust. Sina tead, mida äpp näitab, ja pead leidma aja, mil keegi ei jää rabas äikese kätte.'),
      'Üks-ühele, õpetaja kaart (Viktor). Varjatud info: hommikul kella kümneni niidad heina ja tahad minna kell üks; kahe kilomeetri pärast on vaatetorn, aga katust seal ei ole; Helgi kõnnib aeglaselt. Takistused (ükshaaval, oota õpilase reaktsiooni): 1) „Hommikul ma ei saa, hein on vaja enne vihma ära niita!”; 2) „Need äpid eksivad niikuinii.”; 3) kui õpilane pakub kella 10.30: „Helgiga ei jõua me kolme tunniga tagasi.” Õnnestunud, kui: lepitakse kokku aeg (või lühem ring), mis lõpeb enne kella kolme, õpilane põhjendab seda äpi andmetega (äike 15–18, vihma võimalus 80) ja ütleb otsuse ühe lausega.'),
      tag(purpose(B.examWriting('056_t_message', 'Teade pere vestlusesse.', 'Kirjuta 50–70 sõnaga. Kirjuta kõigist neljast punktist.', 'teade', {
        situation: 'Pere vestlusgrupp „Jaanipäev Viktori juures”. Kõik ootavad otsust.',
        points: ['mis kell matk algab ja kus kohtutakse', 'miks just siis (ilm)', 'mida kaasa võtta', 'mis saab, kui ilm muutub'],
        words: [50, 70],
      }), 'Pere ootab otsust. Kirjuta vestlusesse teade, mille järgi igaüks teab, mis kell minna, miks just siis ja mida kaasa võtta.'), { main: true, level: 4 }),
    ],
  },

  'a2b1-057': {
    title: 'Äike rabas',
    canDo: 'Ma loen lühikesi tekste rabast, jutustan kui-lausetega, mis juhtus, ja kirjutan küla gruppi 70–90-sõnalise postituse, kuidas Muki kadus.',
    teacherPage: {
      goal: 'Ученик рассказывает о событиях в правильном порядке (kui, enne kui, pärast seda, kui; прошедшее время) и пишет понятное объявление о пропавшей собаке.',
      core: [2, 4, 5], alt: 1,
      short: 'Станция 2 (только задание с хронологией и 1 мин рассказа) → станция 5 (сразу пост, без обсуждения мест поиска).',
      errors: [
        '«Kui välk lõi, Viktor hakkas lugema» вместо «Kui välk lõi, hakkas Viktor lugema» (после придаточного глагол главного предложения сразу).',
        '«enne kui äike tuli» путают с «enne äikest» — оба верны, но после «enne kui» нужен глагол.',
        'Плюсквамперфект: «äike tuli varem, kui raadio lubas» → лучше «oli lubanud» (то, что было раньше).',
        '«läksime rabas» вместо «läksime rappa» (куда? — rappa).',
      ],
      notes: ['Таймлайн Виктора (станция 2) и пост (станция 5) независимы: на карточке станции 5 есть все факты.', 'Ранжирование мест поиска — настоящая задача: на всё есть два часа до темноты, успеть можно три места.'],
    },
    discover: [
      station(teach(tag(purpose(B.reading('057_d_bog', 'Eksaminurk: mis on raba? (Harno B1 lugemine 2)', 'Loe teksti ja vasta küsimustele lühidalt oma sõnadega.', 'Raba — looduse aeglane mälu', [
        'Raba on soo, mis saab vett ainult vihmast ja lumest. Seepärast on rabas vähe toitaineid ja seal kasvavad vaid vähesed taimed: turbasammal, väikesed männid, kanarbik, jõhvikad ja murakad. Turbasammal hoiab vett nagu suur käsn. Rabas pesitseb ka sookurg.',
        '',
        'Kui sammal sureb, ei lagune see märjas rabas lõpuni. Nii tekib turvas. Turbakiht kasvab umbes ühe millimeetri aastas, nii et meetri paksune kiht tekib umbes tuhande aastaga. Turbas säilib ka väga vana õietolm, mille järgi teadlased uurivad, milline oli kliima tuhandeid aastaid tagasi.',
        '',
        'Rabas tasub liikuda laudteel: see kaitseb pehmet sammalt ja ka matkajat, kelle jalg võib märga turbasse vajuda. Raba on täiesti lage. Kui tuleb äike, on inimene seal kõige kõrgem koht, seepärast tuleb taevast jälgida ja õigel ajal tagasi pöörduda.',
        '',
        'Allikas: Vikipeedia („Raba”, „Turvas”, „Eesti sood”); Päästeamet, äikese ohutusnõuanded.',
      ], [
        ['Kust saab raba vett?', 'ainult vihmast ja lumest|vihmast ja lumest|sademetest'],
        ['Miks kasvab rabas vähe taimi?', 'rabas on vähe toitaineid|vähe toitaineid'],
        ['Turbakiht on 30 sentimeetrit paks. Umbes kui vana see on?', 'umbes 300 aastat|300 aastat|kolmsada aastat|umbes kolmsada aastat'],
        ['Keda ja mida laudtee kaitseb?', 'sammalt ja matkajat|pehmet sammalt ja matkajat|matkajat ja sammalt'],
        ['Miks on äikese ajal rabas ohtlik?', 'raba on lage ja inimene on seal kõige kõrgem koht|inimene on kõige kõrgem koht|rabas ei ole varju'],
      ]), 'Sinu sõber tahab lastega esimest korda rappa minna ja küsib, mida seal teadma peab. Leia vastused, et saaksid talle selgitada — nii nagu eksami lugemisosas.'), { voice: 'popsci', harno: 'R2' }),
      'Eksaminurk (Harno B1 lugemine 2, artikkel). Eksamil on tekst pikem ja küsimustel kolm vastusevarianti; siin vastad oma sõnadega, sest nii on näha, kas said mõttest aru. Strateegia: loe kõigepealt küsimused, leia lõik, kus vastus on, ja ütle see oma sõnadega. Küsimus 3 nõuab arvutamist (30 cm ≈ 300 aastat).'), 1, 12),
      tag(B.vocab('057_d_vocab', 'Tunni sõnad.', ['raba — болото (верховое)', 'laudtee — деревянный настил', 'vaatetorn — смотровая башня', 'äike — гроза', 'kartma — бояться', 'leidma — находить', 'müristama — греметь', 'kiirustama — спешить', 'kukkuma — падать', 'märg — мокрый', 'kaduma — пропадать', 'otsima — искать']), { topic: ['laudtee', 'vaatetorn'] }),
      teach(tag(purpose(B.speaking('057_d_opinion', 'Raba: kaitsta või kasutada?', 'Õpetaja on ajakirjanik. Vasta tema küsimustele ja põhjenda oma arvamust.', [
        'Kas rabasid tuleks pigem kaitsta või kasutada, näiteks turba jaoks? Miks?',
        'Kas sa oled kunagi rabas või metsas matkal käinud? Mis sulle meeldis või ei meeldinud?',
        'Kas marjade korjamine kaitsealal peaks olema lubatud?',
        'Mis on sinu arvates parem: laudtee või metsik loodus ilma radadeta?',
      ], [90, 150], ['Minu arvates tuleks…, sest…', 'Teisest küljest…', 'Näiteks…']), 'Kohalik ajaleht kirjutab, kas lubada rabas turba kaevandamist, ja küsib elanike arvamust. Ajakirjanik paneb sinu vastuse lehte.'), { task: 'S02' }),
        'Üks-ühele: õpetaja on ajakirjanik, kirjutab vastuse üles ja loeb lõpus ette ühe lause „tsitaadina”. Õpilane kontrollib, kas see on täpne, ja parandab, kui ajakirjanik sai valesti aru.'),
      station(purpose(B.diagram('057_d_time', 'timeline', {
        title: 'Viktori märkmed: jaanipäev rabas',
        instruction: 'Kirjuta sulgudes olev tegusõna lihtminevikku.',
        nodes: '10.00 | Pere [lahkus] talust. (lahkuma)\n12.30 | Me [jõudsime] laudteele. (jõudma)\n13.00 | Oskar [ronis] vaatetorni. (ronima)\n13.05 | Välk [lõi], müristas 12 sekundi pärast. (lööma)\n13.10 | Hakkas sadama, me [kiirustasime] tagasi. (kiirustama)\n13.20 | Mia kummik [kukkus] sambla sisse. (kukkuma)\n13.40 | Metsa servas me [märkasime], et Muki on kadunud. (märkama)',
      }, 'full', 'g_notice'), 'Viktor kirjutas telefoni märkmed, et hiljem metsavahile täpselt öelda, mis juhtus. Tee märkmed korda: pane tegusõnad minevikku.'), 2, 12),
      B.notice('057_d_notice', 'Märka: kuidas lugu edasi viia', [
        '**Kui** välk lõi, **hakkas** Viktor sekundeid lugema. (pärast kui-lauset tuleb pealauses kohe tegusõna)',
        '**Enne kui** äike tuli, **jõudsid** nad vaatetorni juurde. · **Pärast seda, kui** hakkas sadama, **kiirustasid** nad tagasi.',
        '**Samal ajal kui** ema Miat aitas, **kukkus** kummik sambla sisse.',
        'Mis oli juba enne juhtunud? Äike tuli varem, kui raadio **oli lubanud**. (enneminevik, moodul 10)',
      ], 'full'),
      teach(tag(purpose(B.speaking('057_d_helgi', 'Vanaema helistab.', 'Õpetaja on vanaema Helgi. Jutusta märkmete järgi kolm minutit, mis juhtus. Kasuta vähemalt kolme lauset sõnadega kui, enne kui või pärast seda, kui.', [
        'Kuhu te läksite ja millal?',
        'Mis juhtus, kui välk lõi?',
        'Kas keegi sai viga?',
        'Mis Mukiga juhtus?',
      ], [180, 240], ['Kõigepealt…', 'Kui välk lõi, …', 'Pärast seda, kui…']), 'Vanaema Helgi ei olnud rabas ja on mures. Jutusta talle nii, et ta saab aru, kas keegi on viga saanud ja mis on Mukist teada.'), { task: 'S07', fluency: true }),
        'Üks-ühele: õpetaja on Helgi, katkestab vahel ja küsib „Oota, kas see oli enne või pärast vihma?”. Õpetaja loeb kokku kui-, enne kui- ja pärast seda, kui -laused ning ütleb lõpus, mitu oli õiges sõnajärjes.'),
    ],
    practice: [
      station(teach(purpose(B.adsmatch('057_p_board', 'Matkaraja infotahvel', 'Loe teateid A–F ja olukordi. Kirjuta iga olukorra juurde sobiva teate täht. Üks teade jääb üle.', [
        ['Laudtee remont', 'Raba laudtee teine kilomeeter on 1.–20. juulini remondis. Ringi saab minna metsarada pidi, see on 800 meetrit pikem.'],
        ['Lõkkekoht', 'Lõket võib teha ainult järve ääres lõkkekohas. Suure tuleohu ajal on lõkke tegemine keelatud kõikjal.'],
        ['Koeraga matkajale', 'Koer peab kogu rajal olema rihma otsas. Rabas pesitsevad linnud ja koer võib neid häirida.'],
        ['Vaatetorn', 'Äikese ajal ei tohi vaatetorni ronida. Tornis võib korraga olla kuni kümme inimest.'],
        ['Matk giidiga', 'Laupäeviti kell 10 algab parklast kahetunnine matk giidiga. Osalemine on tasuta, registreeru ette.'],
        ['Joogivesi', 'Rajal joogivett ei ole. Lähim pood on Aegviidus, seitsme kilomeetri kaugusel.'],
      ], [
        ['Marju tahab õhtul järve ääres vorste grillida, aga raadio ütles, et metsas on suur tuleoht.', 'B'],
        ['Toomas tahab minna rappa koos oma koeraga.', 'C'],
        ['Lapsed tahavad raba ülevalt näha, aga läänest tuleb tume pilv.', 'D'],
        ['Pille tahab rabast rohkem teada ja ei taha üksi minna.', 'E'],
        ['Kaks sõpra tahavad 10. juulil kogu laudtee läbi käia.', 'A'],
      ]), 'Matkajad küsivad infopunktis, mida nad oma plaaniga tegema peavad. Leia igale matkajale teade, mis tema küsimusele vastab (Harno B1 lugemise 1. osa vorm).'),
      'Harno B1 lugemise 1. osa vormis harjutus. Eksamil on teateid rohkem kui olukordi. Strateegia: loe kõigepealt olukorrad ja jooni alla, mida inimene tahab; siis otsi teatest sama mõtet teiste sõnadega. Üks-ühele: pärast vastamist küsib õpetaja iga vastuse kohta „Mis sõna teates sind aitas?”.'), 3, 10),
      station(purpose(B.transformation('057_p_join', 'Oskari häälsõnum tekstiks.', 'Ühenda kaks lauset üheks antud sõnaga. Pane tähele, kus on tegusõna.', [
        ['Välk lõi. Viktor hakkas kohe sekundeid lugema.', 'kui', 'Kui välk lõi, hakkas Viktor kohe sekundeid lugema.'],
        ['Me jõudsime vaatetorni juurde. Siis tuli äike.', 'enne kui', 'Me jõudsime vaatetorni juurde, enne kui äike tuli.|Enne kui äike tuli, jõudsime me vaatetorni juurde.|Enne kui äike tuli, jõudsime vaatetorni juurde.'],
        ['Hakkas tugevasti sadama. Me kiirustasime metsa poole.', 'pärast seda, kui', 'Pärast seda, kui hakkas tugevasti sadama, kiirustasime me metsa poole.|Pärast seda, kui hakkas tugevasti sadama, kiirustasime metsa poole.'],
        ['Ema aitas Miat. Samal ajal kukkus kummik sambla sisse.', 'samal ajal kui', 'Samal ajal kui ema Miat aitas, kukkus kummik sambla sisse.'],
        ['Me jõudsime metsa servale. Me märkasime, et Muki on kadunud.', 'kui', 'Kui me metsa servale jõudsime, märkasime, et Muki on kadunud.|Kui jõudsime metsa servale, märkasime, et Muki on kadunud.|Kui me jõudsime metsa servale, märkasime, et Muki on kadunud.'],
        ['Raadio lubas äikest alles kella kolme paiku. Äike tuli kaks tundi varem.', 'oli lubanud', 'Äike tuli kaks tundi varem, kui raadio oli lubanud.'],
      ]), 'Oskar dikteeris telefonile sõnumi klassi vestlusesse, aga telefon tegi sellest lühikesed katkised laused. Aita tal teha kahest lausest üks selge lause.'), 4, 8),
    ],
    transfer: [
      station(B.text('057_t_sit', 'Muki on kadunud', 'On jaanipäeva pärastlõuna. Äikese ajal kadus rabas Muki: väike pruun koer, punane kaelarihm, sildil omaniku number. Viimati nähti teda kell 13.20 Kõrve raba laudtee teise kilomeetri juures, kui hakkas tugevasti sadama. Muki kardab äikest ja ilutulestikku. Pere on otsinud kaks tundi. Naaber Ülo elab raba ääres ja tuli appi. Pärast arutelu kirjutab Oskar küla gruppi „Kõrvemaa elanikud”.'), 5, 15, { final: 'explain' }),
      teach(tag(purpose(B.ideaCard('057_t_search', 'Kust Mukit otsida?', 'Õpetaja on naaber Ülo. Arutage kuut kohta ja pange need järjekorda: kust kõigepealt, kust hiljem. Põhjendage.', 'Pimedani on kaks tundi. Selle ajaga jõuab läbi käia ainult kolm kohta.', [
        'laudtee teine kilomeeter, kus Muki kadus',
        'vana heinaküün metsa servas, kus on kuiv',
        'Kõrve järve rand',
        'Viktori talu: koer võib ise koju joosta',
        'maantee bussipeatus',
        'Ülo koera kuut naabritalus',
      ], 'kolm kohta õiges järjekorras ja kes kuhu läheb'), 'Naaber Ülo tunneb raba ümbrust ja tuli appi. Enne pimedat jõuab läbi käia ainult kolm kohta, seega peate otsustama, kust kõigepealt otsida.'), { task: 'S12', level: 4 }),
        'Üks-ühele, õpetaja kaart (Ülo). Varjatud info: äikest kartev koer otsib kuiva ja varjulist kohta; kell pool kolm nägi Ülo naine väikest pruuni koera heinaküüni juures (ütle ainult siis, kui õpilane küsib, kas keegi on Mukit näinud). Takistused: 1) Ülo tahab kõigepealt minna järve äärde („koerad armastavad vett”); 2) „Bussipeatus on mõttetu, sinna koer ei lähe.”; 3) „Mul on aega ainult tund.” Õnnestunud, kui: kolm kohta on järjekorras, heinaküün on esimeste seas, iga valik on põhjendatud ja on selge, kes kuhu läheb; õpilane ütleb plaani kolme lausega (kõigepealt…, siis…, kui…).'),
      tag(purpose(B.examWriting('057_t_post', 'Postitus küla gruppi.', 'Kirjuta 70–90 sõnaga. Kirjuta kõigist neljast punktist ja kasuta vähemalt kahte lauset sõnadega kui, enne kui või pärast seda, kui.', 'jutt', {
        situation: 'Küla grupp „Kõrvemaa elanikud”. Pealkiri: „Muki kadus äikese ajal rabas”.',
        points: ['mis juhtus ja millal', 'kus Mukit viimati nähti', 'milline Muki välja näeb ja mida ta kardab', 'mida teha, kui keegi ta leiab'],
        words: [70, 90], opening: 'Tere, head naabrid!', closing: 'Aitäh! Oskar',
      }), 'Küla inimesed ei tea Mukist midagi. Kirjuta postitus, mille järgi igaüks tunneb Muki ära, teab, kus ja millal ta kadus, ja oskab teada anda.'), { main: true, task: 'W05' }),
    ],
  },

  'a2b1-058': {
    title: 'Torm: miks ja mis siis?',
    canDo: 'Ma loen tormiuudist ja helistan kindlustusse: selgitan põhjuse ja tagajärjega (tormi tõttu, seepärast, nii et), miks kahju tuleb hüvitada.',
    teacherPage: {
      goal: 'Ученик связывает причину и следствие (sest, kuna, … tõttu, seepärast + глагол, nii et) и по телефону отстаивает своё требование к страховой.',
      core: [1, 5, 6], alt: 4,
      short: 'Станция 1 (правило и 6 предложений, 8 мин) → станция 6 с карточкой-заменой (станцию 5 пропустить).',
      errors: [
        '«seepärast me jäime koju» вместо «seepärast jäime me koju» (после seepärast / seetõttu глагол сразу).',
        '«Kuna elekter oli ära, sügavkülmik ei töötanud» вместо «…, ei töötanud sügavkülmik» (после придаточного — сразу глагол).',
        '«tugev tuule tõttu» вместо «tugeva tuule tõttu» (перед tõttu / pärast — родительный падеж с согласованием).',
        '«sest et» — это НЕ ошибка в эстонском, не исправлять.',
      ],
      notes: ['Единственная зависимость модуля: станция 6 (звонок) использует список убытков из станции 5 — обе на листе Kasuta; на карточке станции 6 список напечатан для тех, кто станцию 5 пропустил.', 'Станция 1 — сначала попытка (исправить письмо), правило уже на карточке «Märka».'],
    },
    discover: [
      station(B.notice('058_d_notice', 'Märka: põhjus ja tagajärg', [
        'Põhjus + lause: Puud murdusid, **sest** / **kuna** tuul oli väga tugev. **Kuna** tee oli kinni, **jäi** buss hiljaks. (pärast kuna-lauset tegusõna kohe)',
        'Põhjus + omastav: **tugeva tuule tõttu** · **tormi pärast** — omastav + tõttu / pärast.',
        'Tagajärg: Tee oli kinni, **seepärast** / **seetõttu** **jäi** buss hiljaks. (pärast seepärast tegusõna kohe)',
        'Tagajärg: Tuul murdis liini, **nii et** elektrit ei olnud.',
      ], 'full'), 1, 10),
      purpose(B.errorfix('058_d_fix', 'Viktori e-kiri vajab parandamist.', 'Igas lauses on üks viga sõnajärjes või vormis. Kirjuta lause õigesti.', [
        ['Tormi pärast et kukkus kask sauna katusele.', 'Tormi pärast kukkus kask sauna katusele.|Tormi tõttu kukkus kask sauna katusele.'],
        ['Kuna elekter oli ära, sügavkülmik ei töötanud.', 'Kuna elekter oli ära, ei töötanud sügavkülmik.'],
        ['Tee oli kinni, seepärast elektrimehed tulid alles õhtul.', 'Tee oli kinni, seepärast tulid elektrimehed alles õhtul.'],
        ['Tugev tuule tõttu murdus ka aed.', 'Tugeva tuule tõttu murdus ka aed.'],
        ['Pump ei töötanud, seetõttu majas ei olnud vett.', 'Pump ei töötanud, seetõttu ei olnud majas vett.'],
        ['Elektrikatkestuse pärast läks toit sügavkülmikus halb.', 'Elektrikatkestuse pärast läks toit sügavkülmikus halvaks.|Elektrikatkestuse tõttu läks toit sügavkülmikus halvaks.'],
      ]), 'Onu Viktor kirjutab kindlustusele ja palub sul enne saatmist vead parandada, et kiri oleks selge ja keegi ei saaks valesti aru.'),
      station(tag(purpose(B.reading('058_d_news', 'Öine torm uudistes.', 'Loe uudist ja vasta küsimustele lühidalt.', 'Öine torm murdis puid ja katkestas elektri', [
        'Jaanipäevale järgnenud ööl jõudis Läänemerelt Eestisse torm. Rannikul ulatusid tuulepuhangud kahekümne viie meetrini sekundis. Tugeva tuule tõttu murdusid paljudes kohtades puud, mis kukkusid teedele ja elektriliinidele. Tallinnas kukkus puu bussipeatuse katusele, aga keegi viga ei saanud. Rannikul tõusis meri ja mitu väikest sadamat suleti hommikuni. Paljud liinibussid sõitsid hilinemisega.',
        '',
        'Hommikuks oli ilma elektrita mitu tuhat kodu, kõige rohkem maapiirkondades. Võrguettevõtte sõnul kulub kõigi rikete parandamiseks vähemalt ööpäev, sest paljud teed on veel kinni.',
        '',
        'Päästjad said öö jooksul üle saja väljakutse. Kuna maanteel Aegviidu lähedal lebas suur kuusk, oli liiklus kaks tundi suletud.',
        '',
        'Päästjad soovitavad tormi järel mitte minna metsa ja mitte puudutada mahakukkunud elektrijuhtmeid. Kui elektrit ei ole, tasub külmiku ust võimalikult harva avada, et toit püsiks kauem külm.',
      ], [
        ['Miks murdusid puud?', 'tugeva tuule tõttu|tuul oli väga tugev|tormi tõttu'],
        ['Miks kulub rikete parandamiseks vähemalt ööpäev?', 'paljud teed on veel kinni|teed on kinni'],
        ['Miks oli maantee Aegviidu lähedal kaks tundi suletud?', 'maanteel lebas suur kuusk|teel oli kuusk|tee peal oli suur kuusk'],
        ['Mida ei tohi tormi järel teha?', 'minna metsa ja puudutada elektrijuhtmeid|minna metsa|puudutada mahakukkunud elektrijuhtmeid'],
        ['Miks tasub külmiku ust harva avada?', 'et toit püsiks kauem külm|nii püsib toit kauem külm'],
      ]), 'Sinu naaber ei loe eesti keeles uudiseid ja küsib hommikul, mis öösel juhtus ja kas täna saab tööle sõita. Leia vastused, et saaksid talle selgitada.'), { voice: 'news', task: 'R19' }), 2, 12),
      tag(B.vocab('058_d_vocab', 'Tunni sõnad.', ['torm — буря / шторм', 'kask — берёза', 'katus — крыша', 'elekter — электричество', 'rike — неисправность / поломка', 'sügavkülmik — морозильник', 'kahju — ущерб', 'kindlustus — страховка', 'põhjus — причина', 'tagajärg — последствие', 'tõttu — из-за', 'seepärast — поэтому']), { topic: ['sügavkülmik'] }),
      teach(tag(purpose(B.speaking('058_d_ready', 'Kas oled elektrikatkestuseks valmis?', 'Õpetaja on kolleeg, kes kolis maale. Vasta tema küsimustele kolm minutit järjest, ütle oma arvamus ja põhjenda.', [
        'Mida peaks iga pere elektrikatkestuseks kodus hoidma? Miks?',
        'Kas küünlad või taskulamp? Mis on sinu arvates parem?',
        'Kas sinu kodus on kunagi elekter pikalt ära olnud? Mis siis juhtus?',
        'Kes peaks pärast tormi aitama vanu inimesi: riik, vald või naabrid?',
      ], [180, 300], ['Minu arvates…, sest…', '… tõttu…', 'Seepärast soovitan…']), 'Sinu kolleeg kolis maale ja küsib, mida ta peaks tormideks koju varuma. Tulemus: ta teab, mida esimesena osta ja miks.'), { task: 'S02', fluency: true }),
        'Üks-ühele: õpetaja on kolleeg, kes kolis maale, ja kirjutab õpilase soovitused nimekirjana üles. Kui põhjus jääb ütlemata, küsib „Miks just see?”. Lõpus loeb õpetaja nimekirja ette ja õpilane paneb selle tähtsuse järjekorda.'),
    ],
    practice: [
      station(teach(tag(purpose(B.cloze('058_p_cloze', 'Eksaminurk: kuidas elektrita hakkama saada (Harno B1 lugemine 3)', 'Loe teksti ja vali igasse lünka sobiv sõna.', 'Kui elekter kaob', [
        'Pikk elektrikatkestus võib tulla igal aastaajal, {*näiteks|nagu|siis} tormi või tugeva lumesaju tõttu. Päästeamet soovitab hoida kodus vähemalt {*seitsmeks|seitsmes|seitse} päevaks joogivett, toitu ja vajalikke ravimeid.',
        '',
        'Valguseks on parem taskulamp kui küünal, {*sest|kuid|nii et} küünal võib põhjustada tulekahju. Kasulik on ka patareidega raadio: {*kui|kuigi|sest} mobiilivõrk ei tööta, saab raadiost kuulata olulisi teateid.',
        '',
        'Toit püsib külmikus kauem külm, kui ust {*avatakse|avada|avab} võimalikult harva. Enne tormi tasub telefonid täis laadida, {*nii et|sest|kuigi} need töötavad ka siis, kui voolu ei ole. Kui naabris elab vanem inimene, {*küsi|küsib|küsida}, kas ta vajab abi.',
        '',
        'Allikas: ERR, „Päästeamet soovitab valmistuda elektrita hakkama saamiseks” (16.12.2023); Päästeamet.',
      ]), 'Harjutad Harno B1 lugemise 3. osa: valid igasse lünka ühe sõna kolmest. Tekst on päriselt kasulik: nii soovitab Päästeamet pikaks elektrikatkestuseks valmistuda.'), { harno: 'R3a' }),
      'Eksaminurk (Harno B1 lugemine 3, valikutega lünktekst). Strateegia: loe kõigepealt kogu lause; mõtle, kas lünka on vaja sidesõna (sest, kui, nii et) või vormi (seitsmeks, avatakse); vali alles siis. Üks-ühele: õpetaja küsib kahe lünga juures, miks teised variandid ei sobi.'), 3, 10),
      station(teach(tag(purpose(B.ideaCard('058_p_fence', 'Kes parandab aia?', 'Õpetaja on naaber Ülo. Arutage võimalusi ja leppige kokku, kes mida teeb ja millal.', 'Ülo kuusk kukkus tormis Viktori aiale. Aed on kahe meetri pikkuselt katki ja Viktori lambad võivad välja pääseda.', [
        'Ülo parandab aia ise järgmisel nädalal',
        'Viktor parandab, Ülo maksab materjali eest',
        'kutsutakse meister, kulud jagatakse pooleks',
        'Viktor küsib kindlustusest',
        'ajutine võrk kohe, korralik aed hiljem',
      ], 'kes parandab, kes maksab ja millal aed on korras'), 'Naabri kuusk kukkus Viktori aiale ja lambad võivad välja pääseda. Te peate täna kokku leppima, kes aia parandab ja kes maksab, et naabrid tülli ei läheks.'), { task: 'S03', level: 4 }),
      'Üks-ühele, õpetaja kaart (Ülo). Varjatud info: Ülol on selg haige, ta võib maksta materjali eest, aga ise tööd teha ei saa; tal on kuurist võtta vana võrk. Takistused: 1) „Kuusk kukkus tormi tõttu, see ei ole minu süü.”; 2) meister saab tulla alles kahe nädala pärast; 3) „Miks ma pean kõik kinni maksma?” Õnnestunud, kui: on kokku lepitud ajutine lahendus täna (lambad ei pääse välja), kes parandab aia, kes mida maksab ja millal; õpilane kasutab vähemalt kaks põhjust ja ühe tagajärje (… tõttu, seepärast, nii et) ja kordab kokkulepet.'), 4, 10),
    ],
    transfer: [
      station(tag(purpose(B.listening('058_t_damage', 'Viktori häälsõnum: kahjude nimekiri.', 'Kuula Viktori sõnumit kaks korda ja kirjuta nimekirja igasse lünka üks või kaks sõna või number.', [
        'Viktor: Tere, Jaan! Siin Viktor. Kindlustus küsib kahjude nimekirja, palun pane see kirja.',
        'Viktor: Esiteks kukkus tormis vana kask sauna katusele. Katus on katki, seepärast sajab nüüd sauna sisse.',
        'Viktor: Teiseks ei olnud meil elektrit kolmkümmend tundi. Elektri puudumise tõttu läks sügavkülmikus kogu liha halvaks.',
        'Viktor: Kolmandaks ei töötanud pump, nii et majas ei olnud vett. Pärast elektri tulekut pump enam ei käivitunud, ilmselt läks see katki.',
        'Viktor: Ja naabri Ülo kuusk kukkus meie aiale, aga selle eest maksab Ülo ise, me juba leppisime kokku.',
        'Viktor: Kindlustuse omavastutus on sada eurot. Nad paluvad saata pildid ja nimekirja nädala jooksul. Aitäh!',
      ], [
        'Tormis kukkus vana kask Viktori [sauna] katusele.',
        'Katus on katki, seepärast sajab nüüd vihma [sauna sisse|sisse|sauna].',
        'Viktori talus ei olnud pärast tormi elektrit [30|kolmkümmend] tundi.',
        'Elektri puudumise tõttu läks sügavkülmikus [liha] halvaks.',
        'Pump ei töötanud, nii et kogu majas ei olnud [vett].',
        'Viktori kodukindlustuse omavastutus on [100|sada] eurot.',
        'Pildid ja kahjude nimekiri tuleb kindlustusele saata [nädala] jooksul.',
      ]), 'Viktor jättis häälsõnumi ja palus kahjud koos põhjustega kirja panna, sest kindlustus küsib nimekirja.'), { task: 'L04' }), 5, 12),
      tag(purpose(B.writing('058_t_helgi', 'Lühike sõnum Helgile.', 'Kirjuta Helgile 5–7 lauset: mis juhtus ja miks. Igas lauses on põhjus või tagajärg (sest, kuna, tõttu, seepärast, nii et).', [5, 7], ['tõttu', 'seepärast', 'kuna', 'nii et'], 2), 'Helgi on Viktori õde. Tal ei ole aega pikka häälsõnumit kuulata. Kirjuta talle lühike sõnum, et ta teaks, mis juhtus, ja ei muretseks.'), { task: 'W12', level: 3 }),
      station(B.text('058_t_sit', 'Kindlustus ütles „ei”', 'Viktor saatis kindlustusele kahjuteate. Täna tuli vastus: sauna katus hüvitatakse, aga sügavkülmiku toitu ja pumpa mitte, sest „need ei ole tormikahjud”. Lepingus on kirjas: „Hüvitame kahju, mis tekkis tormi otsesel mõjul. Elektrikatkestusest tingitud kahju hüvitame, kui katkestus kestis üle 24 tunni.” Viktor on pahane ja palub sinul kindlustusse helistada.'), 6, 15, { final: 'complain', needs: { from: 5, card: 'kask kukkus sauna katusele, katus on katki · elektrit ei olnud 30 tundi · sügavkülmikus läks liha halvaks · pump ei töötanud ja läks katki, majas ei olnud vett · omavastutus 100 eurot.' } }),
      B.phrasebank('058_t_phrases', [
        ['Kaebus', ['Ma ei ole teie otsusega nõus, sest…', 'Lepingu järgi …', 'Palun vaadake otsus uuesti üle.']],
        ['Põhjus ja tagajärg', ['Tormi tõttu kadus elekter 30 tundi.', 'Elekter oli ära, seepärast läks toit halvaks.', 'Kuna vool tuli tagasi, …, nii et …']],
        ['Kokkulepe', ['Mul ei ole praegu …, aga ma saan saata …', 'Kas te saate otsuse üle vaadata enne …?', 'Mida ma pean veel saatma?', 'Kas ma sain õigesti aru, et …?']],
      ]),
      teach(tag(purpose(B.phoneCards('058_t_call', 'Helista kindlustusse.', 'Sina oled Viktor, õpetaja on klienditeenindaja Egle. Sinu kaardil on olukord, eesmärk ja piirangud — mida ja kuidas öelda, otsusta ise. Väljendid leiad kastist.', 'Kodukaitse keeldus hüvitamast sügavkülmiku toitu ja pumpa: „need ei ole tormikahjud”. Kahjuteate number on KK-2318.', ['Viktor', [
        'Olukord: torm murdis liini, elektrit ei olnud 30 tundi; sügavkülmikus läks liha halvaks ja pump läks katki. Lepingu järgi hüvitatakse elektrikatkestuse kahju, kui katkestus kestis üle 24 tunni.',
        'Eesmärk: kindlustus hüvitab ka toidu ja pumba — või lubab vähemalt otsuse kindlaks päevaks üle vaadata.',
        'Piirang: sul on fotod ja kahjude nimekiri, aga elektriku kirjalikku hinnangut pumba kohta ei ole.',
        'Piirang: vastust on vaja enne reedet, sest siis pead uue pumba ostma.',
      ]], ['Klienditeenindaja Egle (õpetaja)', [
        'Egle teab asju, mida sina ei tea. Tema kaart on õpetajal. Kuula hoolikalt ja reageeri.',
      ]]), 'Sina oled Viktor. Kindlustus keeldus osa kahju hüvitamast. Helista ja selgita põhjuse ja tagajärjega, miks toit ja pump on tormikahju; tulemus on uus otsus või selge kokkulepe, mida saata.'), { main: true }),
      'Üks-ühele, õpetaja kaart (Egle). Varjatud info: otsuse tegi kahjukäsitleja ainult tormi kirjelduse põhjal; ülevaatamiseks on vaja tõendit katkestuse pikkuse kohta (võrguettevõtte katkestusteade sobib) ja pumba kohta elektriku hinnangut; tavaline ülevaatus võtab 10 tööpäeva, kiiremini ainult siis, kui klient põhjendab. Takistused (ükshaaval, oota reaktsiooni): 1) „Kas teil on elektriku kirjalik hinnang pumba kohta?” — õpilasel seda pole; 2) „Toidu eest võime maksta, pumba eest mitte.” (osaline hüvitis); 3) „Kahjuteade tuli liiga hilja, tähtaeg oli 3 päeva.” — tegelikult saatis Viktor teate järgmisel hommikul, õpilane peab vastu vaidlema. Õnnestunud, kui: Egle lubab otsuse kirjalikult üle vaadata kindlaks päevaks (enne reedet) või lepitakse kokku osaline hüvitis ja mida, kuhu ja mis ajaks saata; õpilane seletab põhjuse ja tagajärje (vähemalt kolm sidet), vaidleb viisakalt vastu ja kordab kokkulepet. Ära loe õpilasele seda kaarti ette.'),
    ],
  },

  'a2b1-059': {
    title: 'Roheline hoov: lepime kokku',
    canDo: 'Ma ütlen oma arvamuse koos põhjuse ja näitega ning lepin naabritega koosolekul kokku, mida meie hoovis 300 euroga ära teeme.',
    teacherPage: {
      goal: 'Ученик высказывает мнение по модели «мнение + причина + пример», вежливо соглашается и спорит и договаривается с соседями о плане в рамках бюджета.',
      core: [1, 2, 6], alt: 5,
      short: 'Станция 2 (только опрос председателя, 5 мин) → станция 6 (карточки предложений + договорённость).',
      errors: [
        '«Ma olen nõus sinu ettepanekust» вместо «… ettepanekuga» (nõus olema millega).',
        '«loobuma ühekordsed kotid» вместо «loobuma ühekordsetest kottidest» (loobuma millest).',
        '«osalema talgupäevale» вместо «osalema talgupäeval» (osalema millel).',
        '«Minu arvamus on, et…» — правильно, но звучит тяжело; лучше «Minu arvates…» / «Ma arvan, et…».',
      ],
      notes: ['Никого не нужно «опрашивать по трое»: на всех станциях партнёр — учитель с настоящей причиной (председатель, сосед с другим мнением).', 'Финал — экзаменационный формат Harno S1b, но с настоящим бюджетом: план должен уложиться в 300 евро.'],
    },
    discover: [
      station(tag(purpose(B.examListen('059_d_radio', 'Raadiointervjuu: prügi ja biojäätmed.', 'Kuula intervjuud kaks korda. Märgi, kas väide on õige või vale.', 'truefalse', [
        'Saatejuht: Tere! Täna räägime prügist. Stuudios on jäätmenõustaja Mailis Raudsepp. Mailis, paljud kuulajad küsivad, kas biojäätmeid peab tõesti eraldi koguma.',
        'Mailis: Jah. Alates 2024. aasta algusest on biojäätmete sorteerimine kohustuslik nii korter- kui ka eramajades.',
        'Saatejuht: Mis on biojäätmed?',
        'Mailis: Köögi- ja toidujäätmed: köögiviljade koored, toidujäägid, kohvipaks ja teekotid. Neid ei tohi panna kilekotti. Sobib paberkott või lihtsalt ämber, mille sisu kallatakse konteinerisse.',
        'Saatejuht: Aga kui majal on oma hoov?',
        'Mailis: Siis võib teha kompostikasti. Korteriühistu peab selle üle koos otsustama, sest hoov on ühine.',
        'Saatejuht: Kas sorteerimine aitab ka raha säästa?',
        'Mailis: Aitab küll. Kui inimesed sorteerivad, läheb segaprügi konteiner harvem täis ja seda tuleb harvem tühjendada. Prügiveo arve sõltub sellest, kui tihti konteinerit tühjendatakse.',
        'Saatejuht: Mis on kõige sagedasem viga?',
        'Mailis: Paljud panevad biojäätmed konteinerisse kilekotis. Kilekott ei lagune, seepärast rikub see kogu komposti. Teine viga on see, et pakendid visatakse segaprügisse, kuigi nende jaoks on oma konteiner.',
        'Saatejuht: Ja vanad riided?',
        'Mailis: Terved riided võib viia taaskasutuskeskusesse või panna jagamisriiulile. Segaprügisse lähevad ainult katkised ja määrdunud asjad.',
      ], [
        ['Biojäätmete sorteerimine on Eestis kohustuslik ainult eramajades, mitte korterites.', false],
        ['Kohvipaks ja kasutatud teekotid käivad samuti biojäätmete hulka.', true],
        ['Biojäätmeid võib viia konteinerisse ka tavalises kilekotis.', false],
        ['Kompostikasti tegemise üle ühisesse hoovi otsustavad naabrid koos.', true],
        ['Kui inimesed sorteerivad, tuleb segaprügi konteinerit harvem tühjendada.', true],
        ['Biojäätmete jaoks sobib ka paberkott või lihtsalt ämber.', true],
        ['Kilekott rikub kogu komposti, sest see ei lagune.', true],
        ['Ka terved ja puhtad vanad riided tuleb visata segaprügisse.', false],
      ]), 'Sinu majas vaieldakse, kas biojäätmeid peab eraldi koguma. Kuula, mida ütleb jäätmenõustaja, et saaksid naabritele õiget infot anda.'), { voice: 'interview' }), 1, 10),
      tag(B.vocab('059_d_vocab', 'Tunni sõnad.', ['keskkond — окружающая среда', 'keskkonnasõbralik — экологичный', 'prügi — мусор', 'sorteerima — сортировать', 'konteiner — контейнер', 'ettepanek — предложение', 'arvamus — мнение', 'kokkulepe — договорённость', 'hoolima millest — дорожить чем, быть неравнодушным к чему', 'loobuma millest — отказываться от чего', 'osalema millel — участвовать в чём', 'nõustuma millega — соглашаться с чем']), { topic: ['sorteerima', 'konteiner'] }),
      station(B.notice('059_d_notice', 'Märka: arvamus, põhjus, näide', [
        'Arvamus: **Minu arvates** … · **Ma arvan, et** … · **Mulle tundub, et** …',
        'Põhjus ja näide: …, **sest** … · **Näiteks** meie majas …',
        'Nõustu ja kahtle viisakalt: **Olen sinuga nõus.** · **Jah, aga** … · **Ma ei ole päris kindel, kas** …',
        'Rektsioon: **hoolima** hoovi**st** · **loobuma** kottide**st** · **osalema** talgupäeva**l** · **nõustuma** ettepaneku**ga**.',
      ], 'full'), 2, 12),
      tag(purpose(B.wordforms('059_d_verbs', 'Laused koosolekuks.', 'Pane sõna sulgudes oleva küsimuse järgi õigesse vormi.', [
        ['see ettepanek', 'Ma ei ole päris nõus … (millega?)', 'selle ettepanekuga'],
        ['ühekordsed kotid', 'Paljud naabrid on juba loobunud … (millest?)', 'ühekordsetest kottidest'],
        ['laupäevane talgupäev', 'Kas sa osaled ka … (millel?)', 'laupäevasel talgupäeval'],
        ['meie ühine hoov', 'Me kõik peaksime rohkem hoolima … (millest?)', 'meie ühisest hoovist'],
        ['kompostikast', 'Kes hakkab hoolitsema … eest? (mille eest?)', 'kompostikasti'],
        ['prügikastide lõhn', 'Naabrid kaebasid juba kevadel … üle. (mille üle?)', 'prügikastide lõhna'],
      ], 'full', 'g_notice'), 'Enne koosolekut paned kirja oma laused. Kontrolli, et iga sõna saaks õige lõpu, siis saavad naabrid sinust kohe aru.'), { task: 'G08' }),
      teach(tag(purpose(B.speaking('059_d_board', 'Juhatuse liige küsib sinu arvamust.', 'Õpetaja on juhatuse liige Tiina. Ütle iga väite kohta oma arvamus, põhjus ja näide. Räägi kokku kolm minutit.', [
        'Hoovi peaks tegema kompostikasti.',
        'Iga korter peaks maksma prügi eest selle järgi, kui palju ta ära viskab.',
        'Hoovis ei tohiks autosid parkida, seal peaks olema ainult rohelus.',
        'Talgupäev on kohustuslik kõigile elanikele.',
        'Jagamisriiul trepikojas toob ainult rämpsu juurde.',
      ], [180, 240], ['Minu arvates…, sest…', 'Näiteks meie majas…', 'Jah, aga…']), 'Korteriühistu juhatuse liige Tiina valmistab koosolekut ette ja küsib iga elaniku arvamust. Tema märkmete järgi pannakse kokku koosoleku päevakord.'), { task: 'S11', fluency: true }),
        'Üks-ühele, õpetaja kaart (Tiina). Tiina kirjutab vastused päevakorra jaoks üles. Takistused: 1) „Aga kompost haiseb!”; 2) „Kes selle eest maksab?”; 3) „Eelmine jagamisriiul oli kuu ajaga rämpsu täis.” Õnnestunud, kui: iga väite kohta on arvamus, põhjus ja näide ning õpilane reageerib vastuväitele viisakalt (nõustub osaliselt või vaidleb põhjendusega).'),
    ],
    practice: [
      station(purpose(B.categorize('059_p_sort', 'Mis kuhu käib?', 'Pane iga asi õigesse konteinerisse.', [
        ['pakend', ['piimapakk', 'jogurtitops', 'klaaspurk']],
        ['biojäätmed', ['kartulikoored', 'kohvipaks']],
        ['paber ja papp', ['vana ajaleht']],
        ['segaprügi', ['katkine kruus']],
        ['ohtlikud jäätmed', ['vanad patareid']],
      ], 'full', 'g_vocab'), 'Uus naaber Joosep kolis just majja ega tea veel, mis kuhu käib. Aita tal asjad õigetesse konteineritesse panna.'), 3, 8),
      B.know('059_p_know', [
        '3. mail 2008 läks Eestis umbes 50 000 inimest ühel päeval metsadest ja teede äärest prügi koristama. Talgupäevast „Teeme ära!” kasvas hiljem ülemaailmne liikumine „Let’s Do It! World”.',
        'Alates 1. jaanuarist 2024 on biojäätmete sorteerimine kohustuslik nii korter- kui ka eramajades.',
      ], 'ERR, „Kadi Kenk: jäätmereform kui „Teeme Ära!” talgud 2.0” (14.12.2025); ERR, „Paljud ühistud ei täida biojäätmete sorteerimise kohustust” (2.3.2024)', 'Kas teadsid? Talgud ja prügi'),
      station(purpose(B.formtext('059_p_rules', 'Tiina teade trepikotta.', 'Pane sulgudes olev sõna sobivasse vormi.', 'Meie hoovi uued prügireeglid', [
        'Head naabrid, alates septembrist [pannakse] (panema) kõik biojäätmed maja taga olevasse pruuni konteinerisse.',
        'Kilekotte biokonteinerisse [ei panda] (mitte panema), sest need ei lagune kompostis.',
        'Pakendid [loputatakse] (loputama) enne äraviskamist veega üle ja suured pappkastid [murtakse] (murdma) kokku.',
        'Vanad riided ja raamatud võib viia trepikoja [jagamisriiulile] (jagamisriiul), kus naabrid saavad neid tasuta võtta.',
        'Patareisid prügikasti [ei visata] (mitte viskama), need viiakse lähima poe kogumiskasti.',
        'Täname kõiki, kes oma kodu ümbrusest [hoolivad] (hoolima) ja aitavad hoovi puhtana hoida!',
      ]), 'Juhatuse liige Tiina kirjutab trepikotta teate uute prügireeglite kohta. Ta palub sul vormid üle vaadata, enne kui teate välja paneb.'), 4, 8),
      station(tag(purpose(B.examWriting('059_p_invite', 'Kutse talgupäevale.', 'Kirjuta 60–80 sõnaga. Kirjuta kõigist neljast punktist.', 'kutse', {
        situation: 'Valgevase 7 ja 3 ühine hoov pärast tormi: oksad maas, aed katki, liivakast vana.',
        points: ['millal ja kus talgupäev toimub', 'mida koos tehakse', 'mida kaasa võtta', 'kuidas ennast kirja panna'],
        words: [60, 80], opening: 'Head naabrid!', closing: 'Kohtumiseni hoovis!',
      }), 'Talgupäevale tulevad ainult need, kes teavad, millal ja milleks. Kirjuta trepikoja uksele kutse, mille järgi igaüks oskab tulla ja kaasa aidata.'), { task: 'W03' }), 5, 10),
    ],
    transfer: [
      station(tag(purpose(B.profiles('059_t_ideas', 'Kolm ettepanekut.', 'Loe naabrite ettepanekuid. Mõtle, mis on iga ettepaneku pluss ja miinus.', [
        ['Leida, 3. korter', ['kompostikast ja kaks peenart', 'maksab 120 eurot', 'Leida hoolitseb peenarde eest', 'miinus: kompost võib suvel lõhnata']],
        ['Joosep, 12. korter', ['jagamisriiul trepikotta ja rattahoidja', 'maksab 250 eurot', 'riiuli teeb Joosep ise', 'miinus: rattahoidja on kallis']],
        ['Tiina, juhatus', ['uued pingid ja lilled maja ette', 'maksab 180 eurot', 'pingid toob pood kohale', 'miinus: lilli peab kogu suve kastma']],
      ], '3'), 'Koosolekul tuleb valida, mida 300 euroga teha. Loe enne kolme ettepanekut, et sinu arvamusel oleks põhjus.'), { task: 'R11' }), 6, 15, { final: 'negotiate' }),
      teach(tag(purpose(B.ideaCard('059_t_meeting', 'Eksaminurk ja koosolek: leppige kokku (Harno B1 rääkimine 1b)', 'Õpetaja on naaber, kes eelistab teist ettepanekut. Ütle arvamus, põhjus ja näide ning leppige kokku üks plaan.', 'Valgevase 7 ja 3 ühistul on suveprojekti jaoks 300 eurot ja üks talgupäev. Kõike korraga osta ei saa.', [
        'kompostikast ja peenrad (120 €)',
        'jagamisriiul ja rattahoidja (250 €)',
        'pingid ja lilled (180 €)',
        'ainult jagamisriiul ilma rattahoidjata (40 €)',
        'talgupäeval kõik ise: oksad, aed, liivakast (0 €)',
      ], 'üks plaan, mis mahub 300 eurosse, ja kes mida teeb'), 'Valgevase 7 ja 3 elanikud peavad täna otsustama, mida 300 euro ja ühe talgupäevaga hoovis teha. Tulemus: üks plaan, mis mahub eelarvesse, ja kes mida teeb.'), { harno: 'S1b', main: true }),
      'Eksaminurk (Harno B1 rääkimine 1b, kokkulepe ideekaardiga, ~4 min). Eksamil arutavad kaks õpilast ja jõuavad ühe otsuseni; hinnatakse, kas mõlemad ütlevad arvamuse, põhjendavad ja jõuavad kokkuleppele. Üks-ühele, õpetaja kaart (naaber). Varjatud info: sul on raske kõndida ja sa tahad õues istuda, seepärast eelistad pinke; talgupäeval saad aidata ainult lillede istutamisega. Takistused: 1) „Kompost toob rotid hoovi.”; 2) kui õpilase plaan ületab 300 eurot: „Aga see on ju rohkem kui meie raha!”; 3) „Kes peenraid suvel kastab?” Õnnestunud, kui: üks plaan mahub 300 eurosse, mõlema soov on arvesse võetud ja õpilane kordab kokkulepet (mida, kui palju maksab, kes teeb). Hinda rääkimise skaala järgi (20 punkti).'),
    ],
  },

  'a2b1-060': {
    title: 'Proovieksam 1 — Harno B1',
    assessment: true,
    canDo: 'Ma sooritan esimese täispika proovieksami Harno B1 vormis ajapiiranguga: loen, kuulan, kirjutan ja räägin; vahekontrolli lävi on 60 % ja eesmärk 80 % igas osas.',
    discover: [
      B.text('060_d_intro', 'Proovieksam 1', 'Täna teed esimese täispika proovieksami Harno B1 vormis: lugemine (50 min, 33 punkti), kuulamine (umbes 30 min, 30 punkti), kirjutamine (35 min, 20 punkti) ja rääkimine (umbes 15 min, 20 punkti). See on kursuse vahekontroll. Kui mõnes osas jääb tulemus alla 60 % (lugemine alla 20, kuulamine alla 18, kirjutamine või rääkimine alla 12 punkti), teeb õpetaja sinuga moodulites 13–15 selle osa järeleaitamise plaani. Lõppeesmärk on vähemalt 80 % igas osas. Kõigepealt kordad mooduli sõnu ja vorme ning loed, kuidas pere suvi lõppes.'),
      tag(B.vocab('060_d_vocab', 'Mooduli võtmesõnad.', ['ilmateade — прогноз погоды', 'äike — гроза', 'jahe — прохладный', 'raba — болото', 'laudtee — деревянный настил', 'torm — буря / шторм', 'tõttu — из-за', 'seepärast — поэтому', 'keskkond — окружающая среда', 'sorteerima — сортировать', 'ettepanek — предложение', 'kokkulepe — договорённость']), { topic: ['laudtee', 'sorteerima'] }),
      B.choice('060_d_quiz', 'Mida sa moodulist mäletad?', 'Küsimused kordavad mooduli 12 lugusid ja vorme. Märgi igale küsimusele üks õige vastus kolmest.', [
        ['Mitu kraadi sooja oli jaanilaupäeva õhtul ilmateate järgi?', 'viisteist', 'kakskümmend kaheksa', 'kolmkümmend üks'],
        ['Miks grillis pere Viktori talus maja ees, mitte metsa ääres?', 'metsas oli suur tuleoht', 'metsas oli liiga palju sääski', 'maja ees oli parem vaade'],
        ['Kui kaugel oli äike, kui Viktor luges kaksteist sekundit?', 'umbes nelja kilomeetri kaugusel', 'umbes kaheteistkümne kilomeetri kaugusel', 'umbes kahe kilomeetri kaugusel'],
        ['Mis juhtus tormiööl Viktori saunaga?', 'kask kukkus katusele', 'saun põles maha', 'saun jäi vee alla'],
        ['Mitu tundi oli Viktori talu tormi järel ilma elektrita?', 'kolmkümmend', 'kaksteist', 'kaheksakümmend'],
        ['Kui suur on Viktori kodukindlustuse omavastutus?', 'sada eurot', 'tuhat eurot', 'null eurot'],
        ['Kui palju raha oli Valgevase maja ühistul suveprojekti jaoks?', 'kolmsada eurot', 'sada eurot', 'kolm tuhat eurot'],
        ['Mis sobib lausesse: Pärast äikest läheb õhtul palju …', 'jahedamaks', 'jahedam', 'jahedalt'],
        ['Mis sobib lausesse: Metsatee oli kinni, … sõitis Viktor rattaga.', 'seepärast', 'sest', 'tõttu'],
        ['Mis sobib lausesse: Kui välk lõi, … pere kohe tornist alla.', 'tuli', 'tulema', 'tulnud'],
      ], 'full', 'g_notice'),
      B.reading('060_d_story', 'Kuidas suvi lõppes.', 'Loe, mis sai Viktori saunast, Mukist ja Kalamaja hoovist. Vasta küsimustele lühidalt oma sõnadega.', 'Suvi pärast tormi', [
        'Juuli alguses sõitis kogu pere jälle Viktori tallu. Seekord ei tuldud puhkama, vaid tööle. Jaan ja naaber Ülo võtsid kase sauna katuselt maha ning Oskar korjas oksad kokku. Kindlustus maksis katuse eest ja kahe nädala pärast oli saunal uus plekk-katus. Viktor ostis pärast tormi väikese generaatori ja ütles naerdes, et järgmine torm teda enam ei üllata. Helgi kinkis talle ilmajaama, mis näitab temperatuuri ja tuule kiirust. Nüüd vaatab Viktor seda igal hommikul enne kohvi.',
        '',
        'Muki ei tahtnud alguses enam rappa minna. Kui Viktor talle laudteed näitas, istus koer maha ja vaatas kaua taevasse. Mia kuulutas, et Muki on nüüd pere kõige targem ilmateadustaja.',
        '',
        'Kalamajas peeti talgupäev juuli esimesel laupäeval. Kohale tuli kakskümmend kaks naabrit kahest majast. Hommikul koristati tormi oksad ja parandati aed, pärastlõunal ehitati Leida juhendamisel kompostikast. Joosep pani trepikotta jagamisriiuli ja juba esimesel nädalal leidis sealt uue kodu kolmkümmend raamatut.',
        '',
        'Kõige suurem üllatus oli see, et segaprügi konteiner ei olnud enam igal reedel täis. Tiina arvutas, et kui see nii jätkub, maksab maja prügiveo eest aastas umbes sada eurot vähem.',
        '',
        'Augusti alguses kuulas Sofia ilmateadet ja naeris. Raadio lubas jälle äikest. Seekord pani ta lihtsalt aknad kinni, keetis teed ja kordas eksamisõnu, sest kursuse proovieksam oli kahe nädala pärast.',
      ], [
        ['Miks pere juuli alguses tallu sõitis?', 'tööle|et sauna katust parandada|kaske katuselt maha võtta'],
        ['Kes võtsid kase sauna katuselt maha?', 'Jaan ja naaber Ülo|Jaan ja Ülo'],
        ['Mis on saunal nüüd?', 'uus plekk-katus|uus katus'],
        ['Mida tegi Muki, kui Viktor talle laudteed näitas?', 'istus maha ja vaatas kaua taevasse|istus maha ja vaatas taevasse'],
        ['Mida tehti talgupäeval pärastlõunal?', 'ehitati kompostikast'],
        ['Miks maksab maja nüüd prügiveo eest vähem?', 'segaprügi konteiner ei ole enam iga reede täis|segaprügi on vähem'],
        ['Mida teed sina, kui raadio lubab äikest? Miks?', ''],
      ]),
      B.categorize('060_d_sort', 'Mooduli sõnad neljas rühmas.', 'Kuhu sõna kõige paremini sobib: ilmateade, matk rabas, torm või roheline hoov? Pane iga sõna ühte veergu.', [
        ['ilmateade', ['temperatuur', 'pilvisus', 'hoovihm', 'kraad']],
        ['matk rabas', ['laudtee', 'vaatetorn', 'sammal', 'kummik']],
        ['torm', ['murdunud puu', 'elektrikatkestus', 'kahjuteade', 'omavastutus']],
        ['roheline hoov', ['kompostikast', 'jagamisriiul', 'talgud', 'peenar']],
      ], 'full', 'g_vocab'),
      B.crossword('060_d_cross', 'Ristsõna: ilm ja loodus.', 'Lahenda ristsõna vihjete abil. Iga vastus on üks sõna moodulist 12.', [
        ['Välk ja müristamine koos.', 'äike'], ['Väga soe, nagu juuli keskpäeval.', 'palav'], ['Märg ja pehme koht, kus kasvab turbasammal.', 'raba'], ['Puust tee üle märja raba.', 'laudtee'], ['Väga tugev tuul, mis murrab puid.', 'torm'],
        ['See on maja peal ja kaitseb vihma eest.', 'katus'], ['Koht, kust maal pumbaga vett saadakse.', 'kaev'], ['Osa kahjust, mida klient maksab ise.', 'omavastutus'], ['Päev, mil naabrid koos hoovi korda teevad.', 'talgud'], ['Kõik see, mis meid ümbritseb: õhk, vesi, loodus.', 'keskkond'],
      ], 'half', 'g_vocab'),
      B.transformation('060_d_trans', 'Muutus, aeg või põhjus.', 'Kirjuta lause ümber antud sõnaga. Mõtle, kas vaja on -ks-vormi, kui-lauset või põhjuse ja tagajärje sõna.', [
        ['Hommikul oli soe, aga õhtuks oli külm.', 'läks', 'Õhtuks läks külmaks.|Õhtul läks külmaks.'],
        ['Pärast vihma oli taevas jälle selge.', 'läks', 'Pärast vihma läks taevas jälle selgeks.'],
        ['Välk lõi. Muki jooksis kohe metsa.', 'kui', 'Kui välk lõi, jooksis Muki kohe metsa.'],
        ['Pere jõudis koju. Siis algas torm.', 'enne kui', 'Pere jõudis koju, enne kui torm algas.'],
        ['Puhus tugev tuul. Elekter kadus.', 'tõttu', 'Tugeva tuule tõttu kadus elekter.'],
        ['Pump ei töötanud. Majas ei olnud vett.', 'seepärast', 'Pump ei töötanud, seepärast ei olnud majas vett.'],
        ['Teed olid kinni. Elektrimehed tulid hilja.', 'kuna', 'Kuna teed olid kinni, tulid elektrimehed hilja.'],
        ['Naabrid koristasid hoovi. Hoov on nüüd puhas.', 'nii et', 'Naabrid koristasid hoovi, nii et hoov on nüüd puhas.'],
        ['Meteoroloogid ootavad homseks tugevat äikest.', 'oodatakse', 'Homseks oodatakse tugevat äikest.'],
        ['Inimesed teevad küla jaanituld järve ääres.', 'tehakse', 'Küla jaanituld tehakse järve ääres.'],
      ], 'full', 'g_notice'),
      B.errorfix('060_d_fix', 'Proovikirjade vead.', 'Need laused on õpilaste proovikirjadest. Igas lauses on üks viga; kirjuta lause õigesti.', [
        ['Eile oli väga palav, aga õhtul läks jahe.', 'Eile oli väga palav, aga õhtul läks jahedaks.'],
        ['Kui äike algas, me jooksime kiiresti tuppa.', 'Kui äike algas, jooksime me kiiresti tuppa.'],
        ['Tormi pärast et jäi meie maja ilma elektrita.', 'Tormi pärast jäi meie maja ilma elektrita.'],
        ['Tuul oli tugev, seepärast me jäime koju.', 'Tuul oli tugev, seepärast jäime me koju.'],
        ['Me läksime laupäeval rabas matkama.', 'Me läksime laupäeval rappa matkama.'],
        ['Ma olen nõus sinu ettepanekust.', 'Ma olen nõus sinu ettepanekuga.'],
        ['Temperatuur tõuseb homme kakskümmend viis kraadi.', 'Temperatuur tõuseb homme kahekümne viie kraadini.'],
        ['Pärast talgupäeva meie hoov on palju ilusam.', 'Pärast talgupäeva on meie hoov palju ilusam.'],
        ['Ma loobusin ühekordsed kotid juba eelmisel aastal.', 'Ma loobusin ühekordsetest kottidest juba eelmisel aastal.'],
        ['Äikese ajal ei tohi seista üksik puu all.', 'Äikese ajal ei tohi seista üksiku puu all.'],
      ], 'full', 'g_notice'),
      B.writing('060_d_write', 'Minu suvepäev looduses.', 'Kirjuta 8–10 lauset: milline oli sinu kõige meeldejäävam suvepäev looduses, milline oli ilm ja mis juhtus.', [8, 10], ['kui', 'seepärast', 'läks', 'ilm'], 3),
      // own instruction: B.examiner's fixed wording would repeat another module's instruction (final shape V7)
      teach(withInstruction(B.examiner('060_d_warm', 'ilm, loodus ja keskkond', [
        'Millist ilma sa kõige rohkem armastad ja millist üldse ei talu?',
        'Kuidas ilm sinu tuju ja nädalavahetuse plaane mõjutab?',
        'Kus sa Eestis looduses kõige meelsamini käid? Miks just seal?',
        'Mille poolest erineb kliima sinu kodumaal Eesti kliimast?',
        'Kas sinu arvates on talved ja suved viimastel aastatel muutunud? Mille järgi sa seda märkad?',
        'Kas linnas peaks olema rohkem parke ja vähem parklaid? Põhjenda.',
        'Mida saab üks pere teha, et keskkonda vähem koormata?',
      ]), 'Enne proovieksamit harjuta rääkimise esimest osa: eksamineerija küsib ilmast, loodusest ja keskkonnast. Igale küsimusele vasta paari-kolme lausega ning põhjenda oma mõtet näitega.'),
      'Üks-ühele: õpetaja on eksamineerija ega aita; mõnele vastusele küsib ta lisaks „Miks?” või ütleb vastupidise arvamuse. Lõpus küsib õpilane õpetajalt kaks küsimust samast teemast.'),
    ],
    practice: [
      B.examPart('060_p_rpart', 'R', { minutes: 50, points: 33, tasks: 4, note: 'Lugemisosa on Harno B1 vormis ja täispikkuses: neli ülesannet, 33 punkti. Vahekontrolli lävi on 20 punkti (60 %), eesmärk vähemalt 27 punkti (80 %).' }),
      tag(B.adsmatch('060_p_r1', 'Lugemine 1. Suvised tegevused.', 'Lugege olukordi ja kuulutusi. Kirjutage iga olukorra juurde sobiva kuulutuse täht; sama kuulutust võib kasutada mitu korda.', [
        ['Kanuumatk Soomaal', 'Juhendatud kanuumatk Raudna jõel kestab neli tundi. Sobib ka lastele alates kaheksandast eluaastast. Päästevestid ja veekindlad kotid on hinnas. Hind 35 € inimese kohta.'],
        ['Rabaretk koos giidiga', 'Õhtune retk Kõrve rabas algab kell 20 ja lõpeb päikeseloojangul vaatetornis. Giid räägib rabataimedest ja lindudest. Võtke kaasa kummikud ja sääsetõrjevahend. Osalemine on tasuta, registreerimine vajalik.'],
        ['Telkimisplats järve ääres', 'Telgiplats koos lõkkekoha ja välikäimlaga. Plats on tasuta, aga lõket tohib teha ainult siis, kui tuleoht ei ole suur. Koerad on rihma otsas teretulnud.'],
        ['Seenekursus algajatele', 'Kahepäevane kursus augusti lõpus: hommikul metsas seenel, pärastlõunal õpime seeni tundma ja neist süüa tegema. Hind 60 €, lõunasöök on hinnas.'],
        ['Rattamatk mööda rannikut', 'Kolmepäevane rattamatk Lahemaa rannikul, iga päev umbes 40 km. Pagas sõidab bussiga, teie sõidate kergelt. Rendirattad on olemas. Hind koos ööbimisega 220 €.'],
        ['Kalapüük paadilt', 'Peipsi järvel kalale koos kogenud kaluriga. Vajalikud load ja püügivahendid on hinnas. Paati mahub kuni viis inimest, hind 90 € paadi kohta.'],
      ], [
        ['Pere tahab koos kaheksa- ja kümneaastase lapsega veematkale minna.', 'A'],
        ['Õpetaja otsib tasuta õhtust retke, kus räägitakse lindudest.', 'B'],
        ['Noored tahavad nädalavahetusel järve ääres telgis ööbida.', 'C'],
        ['Pensionär tahab õppida metsas seeni tundma.', 'D'],
        ['Sõbrad tahavad mitu päeva rattaga sõita, aga ei taha kotte kaasas vedada.', 'E'],
        ['Viis kolleegi tahavad koos kala püüda.', 'F'],
        ['Mees tahab oma koeraga looduses telkida.', 'C'],
        ['Turist tahab näha päikeseloojangut vaatetornist.', 'B'],
        ['Naisel ei ole oma ratast, aga ta tahab rannikul rattamatkale minna.', 'E'],
      ]), { harno: 'R1' }),
      B.reading('060_p_r2text', 'Lugemine 2. Artikkel.', 'Lugege ajakirja artiklit mesilastest linnas. Valikküsimused on kohe artikli järel.', 'Mesilased Tallinna katustel', [
        'Mesilasi peetakse tavaliselt maal, kus on palju põlde ja aedu. Viimastel aastatel on aga mesitarud ilmunud ka Tallinna katustele ja hoovidesse. Linnamesinikke on Eestis veel vähe, kuid nende arv kasvab igal aastal.',
        '',
        'Miks just linnas? Linnas on sageli rohkem erinevaid õitsvaid taimi kui maal, sest parkides, aedades ja rõdudel kasvab palju lilli ja puid. Pärnad, vahtrad ja kastanid õitsevad eri ajal, nii et mesilastel on toitu terve suve. Maal on põldudel aga tihti ainult üks taim. Linnas on ka talv veidi soojem, mis aitab mesilastel külma üle elada.',
        '',
        'Mesinik Ain peab kolme mesitaru oma kontorihoone katusel. Tema sõnul ei sega mesilased inimesi, sest katusel lendavad nad kõrgel. Kõige rohkem kardavad mesilasi naabrid, kes ei ole neid kunagi lähedalt näinud.',
        '',
        'Aini sõnul on tema mett laboris kontrollitud ja see on sama puhas kui maamesi. Mesilased korjavad nektarit õitest, mitte tänavatolmust.',
        '',
        'Mesilased on looduses väga tähtsad, sest nad tolmeldavad taimi. Kui mesilasi ei ole, kasvab vähem õunu, marju ja köögivilju.',
        '',
        'Kes tahab ise mesinikuks hakata, peab kõigepealt õppima. Algajal on vaja kaitseriietust, tarusid ja natuke julgust. Mesinike seltsid korraldavad kursusi ja annavad nõu. Ain soovitab alustada ühest tarust ja enne seda naabritega rääkida. Tema sõnul on kõige parem viis naabreid veenda anda neile purk oma mett.',
      ], [['Pärast eksamit: kas mesitaru maja katusel on sinu arvates hea mõte? Miks?', '']]),
      tag(B.choice('060_p_r2', 'Lugemine 2. Valige õige vastus.', 'Märkige artikli põhjal igale küsimusele üks õige vastus kolmest.', [
        ['Kuhu on viimastel aastatel hakatud mesitarusid panema?', 'Tallinna katustele ja hoovidesse', 'ainult maale põldude äärde', 'ainult linnaparkidesse'],
        ['Miks on mesilastel linnas toitu terve suve?', 'linna taimed õitsevad eri ajal', 'linnas on alati soojem', 'linnas on suured põllud'],
        ['Miks ei sega Aini mesilased inimesi?', 'nad lendavad katusel kõrgel', 'neid on väga vähe', 'nad lendavad ainult öösel'],
        ['Kes kardavad mesilasi artikli järgi kõige rohkem?', 'naabrid, kes ei ole neid lähedalt näinud', 'kontori töötajad', 'teised mesinikud'],
        ['Mida ütleb Ain oma linnamee kohta?', 'see on sama puhas kui maamesi', 'see on kallim kui maamesi', 'see on magusam kui maamesi'],
        ['Mida soovitab Ain algajale mesinikule?', 'alustada ühest tarust ja rääkida naabritega', 'osta kohe palju tarusid', 'pidada mesilasi ainult maal'],
      ]), { harno: 'R2' }),
      tag(B.gaps('060_p_r3', 'Lugemine 3. Olena kiri.', 'Lugege Olena kirja sõbrannale. Kirjutage igasse lünka sobiv sõna pangast; kaks sõna jääb üle.', [
        'Tere, Irina! Meie esimene suvi Eestis on olnud väga [huvitav].',
        'Jaanipäeval kutsus Daria klassiõe pere meid oma [tallu] Saaremaale.',
        'Õhtul tehti mere ääres suur lõke, mille ümber kõik laulsid ja [tantsisid].',
        'Daria hüppas koos teiste lastega üle väikese [lõkke].',
        'Järgmisel päeval läksime rappa, kuigi ilmateade lubas [äikest].',
        'Rabas kõndisime pikal laudteel ja ronisime ka [vaatetorni].',
        'Äike tuli varem, nii et pidime kiiresti metsa [poole] jooksma.',
        'Kõik said märjaks, aga keegi ei [kartnud], sest pereisa rääkis naljakaid lugusid.',
        'Nüüd tean, et Eesti suvi on lühike, aga [valge] ja ilus.',
        'Kirjuta mulle, kuidas teie suvi on [läinud]! Kallistustega, Olena',
      ], ['lumine', 'tallu', 'kartnud', 'tantsisid', 'Kuigi', 'äikest', 'valge', 'huvitav', 'poole', 'lõkke', 'läinud', 'vaatetorni'], 'full', 'g_read'), { task: 'R04', harno: 'R3b' }),
      tag(B.gaps('060_p_r4', 'Lugemine 4. Teade matkajatele.', 'Tekstist on välja jäetud kaheksa lauseosa. Kirjutage iga lünga kohale sobiv osa pangast; kaks osa jääb üle.', [
        'Head külastajad! Kõrve raba matkarada on taas avatud, [sest tormis kahjustatud laudtee on parandatud].',
        'Rajal tuleb liikuda ainult laudteel, [kuna raba pinnas on pehme ja märg].',
        'Vaatetorni võib korraga ronida kuni kümme inimest, [nii et oodake vajadusel oma järjekorda].',
        'Lõket tohib teha ainult parkla juures, [kui tuleoht ei ole suur].',
        'Prügikaste rajal ei ole, [seega võtke oma prügi koju kaasa].',
        'Koerad peavad olema rihma otsas, [sest rabas pesitsevad linnud].',
        'Äikese ajal ärge ronige vaatetorni, [vaid minge kiiresti metsa alla].',
        'Kui leiate katkise laua, [teatage sellest külastuskeskusele].',
      ], ['vaid minge kiiresti metsa alla', 'kuigi rada on veel suletud', 'kui tuleoht ei ole suur', 'sest tormis kahjustatud laudtee on parandatud', 'teatage sellest külastuskeskusele', 'nii et koerad võivad vabalt joosta', 'kuna raba pinnas on pehme ja märg', 'seega võtke oma prügi koju kaasa', 'nii et oodake vajadusel oma järjekorda', 'sest rabas pesitsevad linnud'], 'full', 'g_read'), { harno: 'R4' }),
      B.examPart('060_p_lpart', 'L', { minutes: 30, points: 30, tasks: 4, note: 'Kuulamisosa: neli ülesannet, 30 punkti. Iga tekst kõlab kaks korda; enne kuulamist lugege küsimused läbi. Vahekontrolli lävi on 18 punkti (60 %), eesmärk vähemalt 24 punkti (80 %).' }),
      tag(B.examListen('060_p_l1', 'Kuulamine 1. Lühikesed tekstid.', 'Kuulake seitset lühikest teksti. Iga tekst kõlab kaks korda. Valige igale küsimusele õige vastus.', 'choice', [
        'Esimene tekst. Head reisijad! Tormi tõttu ei sõida täna praam Virtsust Kuivastusse. Järgmine praam väljub homme kell kuus hommikul.',
        'Teine tekst. Tere, siin Kõrve külastuskeskus. Teie broneeritud rabaretk toimub ilmast hoolimata. Võtke kaasa vihmajope.',
        'Kolmas tekst. Kallid kliendid! Täna on kõik grillid ja telgid aiapoes kakskümmend protsenti odavamad. Pakkumine kehtib pühapäevani.',
        'Neljas tekst. Ema, siin Oskar. Ma jäin bussist maha, sest trenn lõppes hiljem. Tulen järgmise bussiga, mis väljub kell seitse.',
        'Viies tekst. Tähelepanu! Kalarannas on täna ujumine keelatud, sest vees on leitud liiga palju baktereid.',
        'Kuues tekst. Tere, Leida! Siin Tiina. Talgupäev algab laupäeval kell kümme. Palun too kaasa reha, kindaid on meil piisavalt.',
        'Seitsmes tekst. Homme on Ida-Virumaal oodata kuni kolmkümmend kaks kraadi sooja. Päästeamet soovitab juua palju vett ja vältida keskpäeval päikest.',
      ], [
        ['Miks ei sõida täna praam Kuivastusse?', 'tormi tõttu', 'remondi tõttu', 'udu tõttu'],
        ['Mida peab rabaretkele kaasa võtma?', 'vihmajope', 'kummikud', 'toidu'],
        ['Mis on aiapoes täna odavam?', 'grillid ja telgid', 'lilled ja muld', 'jalgrattad'],
        ['Mis kell väljub buss, millega Oskar tuleb?', 'kell seitse', 'kell kuus', 'kell kaheksa'],
        ['Miks on Kalarannas täna ujumine keelatud?', 'vees on liiga palju baktereid', 'vesi on liiga külm', 'lained on liiga kõrged'],
        ['Mida peab Leida talgupäevale kaasa võtma?', 'reha', 'kindad', 'saia'],
        ['Mida soovitab päästeamet palava ilmaga?', 'juua palju vett', 'ujuda keskpäeval', 'sõita maale'],
      ]), { harno: 'L1', task: 'L01' }),
      tag(B.examListen('060_p_l2', 'Kuulamine 2. Raadiolugu.', 'Kuulake raadiolugu puukidest ja valige igale küsimusele üks õige vastus.', 'choice', [
        'Diktor: Head kuulajad! Suvel käivad paljud metsas, rabas ja aias. Koos sooja ilmaga on aktiivsed ka puugid. Eestis võib puuke kohata varakevadest hilissügiseni.',
        'Diktor: Puugid ei kuku puu otsast, nagu paljud arvavad. Nad ootavad kõrges rohus ja põõsastes ning haakuvad inimese riiete külge, kui ta mööda kõnnib.',
        'Diktor: Puugid võivad levitada kaht haigust: puukentsefaliiti ja borrelioosi. Puukentsefaliidi vastu saab end vaktsineerida, borrelioosi vastu vaktsiini ei ole.',
        'Diktor: Arstid soovitavad metsas kanda heledaid riideid, sest nendel on puuke kergem märgata. Püksid tasub panna sokkide sisse.',
        'Diktor: Pärast metsast tulekut tuleb kogu keha hoolikalt üle vaadata. Eriti tähelepanelik peab olema laste ja koertega.',
        'Diktor: Kui leiate puugi, eemaldage see pintsetiga aeglaselt ja ettevaatlikult. Seda kohta tasub järgmised nädalad jälgida. Kui nahale tekib suur punane laik või tõuseb palavik, minge perearsti juurde.',
        'Diktor: Puukide pärast ei tasu loodusest loobuda. Tähelepanu ja natuke ettevaatust aitavad terveks jääda.',
      ], [
        ['Millal võib Eestis puuke kohata?', 'varakevadest hilissügiseni', 'ainult juulis', 'kogu aasta läbi'],
        ['Kus puugid inimest ootavad?', 'kõrges rohus ja põõsastes', 'puude otsas', 'järvede vees'],
        ['Mille vastu saab end vaktsineerida?', 'puukentsefaliidi vastu', 'borrelioosi vastu', 'mõlema haiguse vastu'],
        ['Miks soovitatakse metsas kanda heledaid riideid?', 'nendel on puuke kergem märgata', 'need on palava ilmaga jahedamad', 'puugid kardavad heledat värvi'],
        ['Mida tuleb teha pärast metsast tulekut?', 'kogu keha hoolikalt üle vaadata', 'kohe arsti juurde minna', 'riided ära visata'],
        ['Millal tuleb pärast puugi eemaldamist arsti juurde minna?', 'kui tekib suur punane laik või palavik', 'kohe järgmisel päeval', 'ainult siis, kui puuk oli suur'],
      ]), { harno: 'L2' }),
      tag(B.listening('060_p_l3', 'Kuulamine 3. Telefonikõne.', 'Kuulake, kuidas Sofia broneerib telefonis puhkemaja. Täiendage lauseid ühe sõna või numbriga.', [
        'Kerttu: Tere, puhkemaja Kännu, Kerttu kuuleb.',
        'Sofia: Tere! Mina olen Sofia. Soovin broneerida maja augusti teiseks nädalavahetuseks.',
        'Kerttu: Mitmele inimesele?',
        'Sofia: Meid on neli: mina ja kolm kolleegi. Kas teil on vaba maja?',
        'Kerttu: Jah, Järvemaja on vaba. Seal on kuus voodikohta, saun ja paat. Üks öö maksab sada kakskümmend eurot.',
        'Sofia: Kas saun on hinna sees?',
        'Kerttu: Saun maksab lisaks kakskümmend eurot õhtu kohta. Puud on olemas.',
        'Sofia: Kas lõket tohib teha?',
        'Kerttu: Maja juures on lõkkeplats, aga kui päästeamet kuulutab välja suure tuleohu, on lõkke tegemine keelatud. Siis saate kasutada grilli.',
        'Sofia: Selge. Kuidas me kohale saame?',
        'Kerttu: Kõige parem on autoga. Viimased kolm kilomeetrit on kruusatee. Bussiga saab sõita Aegviiduni, sealt on maja juurde seitse kilomeetrit.',
        'Sofia: Kas meil on vaja midagi kaasa võtta?',
        'Kerttu: Voodipesu on hinnas, aga rätikud võtke kaasa. Ja kindlasti sääsetõrjevahend, sest maja on järve ääres.',
        'Sofia: Kuidas saab maksta?',
        'Kerttu: Saadan teile arve e-postiga. Pool summast tuleb maksta nädala jooksul, ülejäänu kohapeal.',
        'Sofia: Väga hea. Saadan teile oma e-posti aadressi sõnumiga.',
        'Kerttu: Sobib. Ootame teid!',
      ], [
        'Järvemajas on kokku [kuus|6] voodikohta.',
        'Üks öö Järvemajas maksab [120|sada kakskümmend] eurot.',
        'Saun maksab lisaks [20|kakskümmend] eurot õhtu kohta.',
        'Suure tuleohu ajal saab lõkke asemel kasutada [grilli].',
        'Viimased kolm kilomeetrit maja juurde on [kruusatee].',
        'Bussiga saab sõita kuni [Aegviiduni|Aegviidu].',
        'Rätikud tuleb kaasa võtta, voodipesu on [hinnas].',
        'Pool summast tuleb maksta ühe [nädala] jooksul.',
      ]), { harno: 'L3b' }),
      tag(B.examListen('060_p_l4', 'Kuulamine 4. Intervjuu.', 'Kuulake intervjuud metsavahiga ja otsustage iga väite kohta, kas see on õige või vale.', 'truefalse', [
        'Ülle: Tere! Täna on stuudios metsavaht Kalju, kes on Kõrvemaa metsades töötanud kakskümmend viis aastat. Kalju, milline on metsavahi tööpäev?',
        'Kalju: Tere! Igal hommikul sõidan autoga mööda metsateid ja vaatan, kas kõik on korras. Suvel kontrollin eriti lõkkeplatse, sest tuleoht on suur.',
        'Ülle: Kas inimesed teevad metsas ka keelatud lõkkeid?',
        'Kalju: Kahjuks küll. Enamik inimesi on mõistlikud, aga igal suvel leian paar lõket, mis on jäetud põlema. Ühest sellisest lõkkest võib alata suur metsatulekahju.',
        'Ülle: Mis on viimastel aastatel muutunud?',
        'Kalju: Tormid on tugevamad. Pärast jaanipäeva tormi koristasime kaks nädalat murdunud puid. Mõned matkarajad olid suletud kuu aega.',
        'Ülle: Kas inimesi käib metsas rohkem kui varem?',
        'Kalju: Palju rohkem. Eriti pärast seda, kui paljud hakkasid kodust tööd tegema. Metsas käiakse nüüd ka talvel.',
        'Ülle: Mis teile kõige rohkem meelehärmi teeb?',
        'Kalju: Prügi. Inimesed toovad metsa toitu ja jooke, aga tühje pakendeid koju ei vii. Iga kuu korjan metsateede äärest kümneid prügikotte.',
        'Ülle: Ja mis teeb rõõmu?',
        'Kalju: Lapsed. Kui koolid tulevad metsa õppima, küsivad lapsed nii palju, et päev saab läbi väga kiiresti. Ma usun, et laps, kes metsa tunneb, ei viska sinna prügi.',
        'Ülle: Mida soovitate matkajatele?',
        'Kalju: Vaadake enne minekut ilmateadet ja tuleohu infot. Ja jätke mets selliseks, nagu see oli enne teie tulekut.',
      ], [
        ['Kalju on metsavahina töötanud kakskümmend viis aastat.', true],
        ['Suvel kontrollib Kalju eriti hoolikalt lõkkeplatse.', true],
        ['Kalju arvates teeb enamik inimesi metsas keelatud lõkkeid.', false],
        ['Pärast jaanipäeva tormi olid mõned matkarajad kuu aega suletud.', true],
        ['Kalju sõnul käivad inimesed metsas nüüd vähem kui varem.', false],
        ['Talvel ei käi Kalju sõnul metsas enam keegi.', false],
        ['Kalju korjab iga kuu metsateede äärest palju prügi.', true],
        ['Kalju ei armasta, kui koolid tulevad metsa õppima.', false],
        ['Kalju soovitab enne metsa minekut vaadata ilmateadet ja tuleohu infot.', true],
      ]), { harno: 'L4' }),
      B.rubric('060_p_rcheck', 'Lugemisosa pärast: mis aitas?', 'Märgi pärast lugemisosa, mida sa tegid, ja kirjuta üks asi, mida järgmisel proovieksamil muudad.', ['Lugesin enne teksti küsimused või olukorrad ja jooni alla võtmesõnad.', 'Leidsin tekstist sama mõtte teiste sõnadega.', 'Jagasin aja: igale ülesandele umbes 12 minutit ja lõpus kontroll.', 'Raske lünga jätsin vahele ja tulin selle juurde hiljem tagasi.']),
      B.rubric('060_p_lcheck', 'Kuulamisosa pärast: mis aitas?', 'Märgi pärast kuulamisosa, mida sa tegid, ja kirjuta üks asi, mida järgmisel proovieksamil muudad.', ['Lugesin enne igat teksti küsimused ja valikud läbi.', 'Esimesel kuulamisel märkisin vastuse, teisel kontrollisin.', 'Numbrid, nimed ja hinnad kirjutasin kohe üles.', 'Kui vastus jäi kuulmata, läksin rahulikult edasi.']),
      B.rubric('060_p_points', 'Minu punktid: lugemine ja kuulamine.', 'Kirjuta oma punktid osade kaupa ja võrdle neid vahekontrolli ja eesmärgiga.', ['Lugemine: … / 33 (vahekontroll 20, eesmärk 27)', 'Kuulamine: … / 30 (vahekontroll 18, eesmärk 24)', 'Osa, kus jäin alla 60 %: …', 'Mida kordan moodulites 13–15: …']),
    ],
    transfer: [
      B.examPart('060_t_wpart', 'W', { minutes: 35, points: 20, tasks: 2, note: 'Kirjutage ilma sõnaraamatuta. Esimese ülesande eest saab 8 ja teise eest 12 punkti; vahekontrolli lävi on 12 punkti, eesmärk vähemalt 16 punkti.' }),
      tag(B.examWriting('060_t_w1', 'Kirjutamine 1. Küsimustik.', 'Linnavalitsus uurib, kuidas elanikud kasutavad parke ja rohealasid. Vastake küsimustikule; miks-küsimustele andke põhjus.', 'kusimustik', {
        situation: 'Te täidate linnavalitsuse küsimustikku rohealade kohta.',
        questions: ['Kui tihti te käite pargis või metsas?', 'Milline park või roheala on teie kodule kõige lähemal?', 'Mida te seal tavaliselt teete?', 'Mis teile selles kohas kõige rohkem meeldib? Miks?', 'Mis teile seal ei meeldi? Miks?', 'Kas te sorteerite oma prügi? Miks?', 'Kas te olete osalenud talgutel? Kus?', 'Mida tuleb teie arvates parkides muuta?', 'Kas te kasutate jalgratast või ühistransporti? Miks?', 'Kuidas te ise loodust hoiate?'],
      }), { harno: 'W1a' }),
      B.rubricW1('060_t_rw1', ['küsimused 1–3', 'küsimused 4–6', 'küsimused 7–8', 'küsimused 9–10']),
      tag(B.examWriting('060_t_w2', 'Kirjutamine 2. Isiklik kiri.', 'Kirjutage sõbrale umbes 100-sõnaline isiklik kiri ja käsitlege kõiki viit punkti.', 'kiri', {
        situation: 'Teie sõber Marko kirjutas, et läheb järgmisel nädalal esimest korda Eestis matkama, ja küsis teilt nõu.',
        points: ['kuhu Markol tasub minna ja miks', 'milline ilm võib Eestis suvel olla', 'mida kaasa võtta', 'millega looduses arvestada (prügi, lõke, äike)', 'üks lugu teie enda matkalt'],
        words: [90, 110], opening: 'Tere, Marko!',
      }), { harno: 'W2b' }),
      B.rubricW2('060_t_rw2'),
      B.examPart('060_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimine on kahekesi: sissejuhatus, esimene ülesanne (teemaküsimused ja kokkulepe) ning teine ülesanne (telefonikõne). Vahekontrolli lävi on 12 punkti, eesmärk 16.' }),
      tag(B.speaking('060_t_s0', 'Rääkimine. Sissejuhatus.', 'Eksamineerija esitab kolm lühikest küsimust teie enda kohta. Vastake igaühele kahe-kolme lausega.', ['Palun öelge oma nimi ja kus te elate.', 'Mis teile oma kodukoha juures meeldib?', 'Mida te eelmisel nädalavahetusel tegite?'], [120, 150]), { harno: 'S0' }),
      tag(B.speaking('060_t_s1', 'Rääkimine 1. Teemaküsimused „Ilm ja loodus”', 'Eksamineerija küsib ilma ja looduse kohta. Vastake põhjalikult: öelge oma mõte, põhjus ja näide.', ['Milline aastaaeg teile kõige rohkem meeldib? Miks?', 'Kuidas ilm teie tuju mõjutab?', 'Kus te looduses kõige meelsamini aega veedate?', 'Kas kliima on teie arvates muutunud? Kuidas te seda märkate?', 'Mida iga inimene saab teha, et loodust hoida?'], [120, 180]), { harno: 'S1a' }),
      teach(tag(B.ideaCard('060_t_s1b', 'Rääkimine 1. Kokkulepe.', 'Arutage ja leppige kokku, kuhu teie kursus suve lõpus ühepäevasele väljasõidule läheb. Lõpus peab olema üks ühine otsus.', 'Teie keelekursus teeb augusti lõpus ühe päeva väljasõidu. Bussi ja giidi jaoks on raha olemas, aga sõit ei tohi kesta üle kahe tunni.', ['rabamatk ja vaatetorn', 'saare külastus praamiga', 'muuseum ja vanalinn', 'kanuumatk jõel', 'talukülastus ja saun', 'rannapäev ja piknik'], 'Kuhu te lähete, mida seal teete ja miks just sinna?'), { harno: 'S1b' }),
      'Üks-ühele: õpetaja on teine eksaminand, kes eelistab alguses teist kohta; õpilane põhjendab ja jõuab kokkuleppele. Hinda: kas lõpus oli selge ühine otsus.'),
      teach(tag(B.phoneCards('060_t_s2', 'Rääkimine 2. Telefonikõne.', 'A helistab puhkemajja ja küsib infot, B on puhkemaja töötaja. Seejärel vahetage kaardid.', 'Te tahate oma perega veeta nädalavahetuse metsa ääres puhkemajas.', ['Helistaja', [
        'Tervitage ja öelge, miks helistate.', 'Küsige, kas maja on augusti viimasel nädalavahetusel vaba.', 'Küsige, kui palju maksab üks öö ja mis on hinnas.', 'Küsige, kas koera võib kaasa võtta.', 'Küsige, kuidas maja juurde saab.',
      ]], ['Puhkemaja töötaja', [
        'Maja on vaba, aga ainult laupäevast pühapäevani.', 'Üks öö maksab 90 eurot, saun ja voodipesu on hinnas.', 'Koer on lubatud, kui ta on rihma otsas.', 'Autoga saab maja ette, bussipeatus on kahe kilomeetri kaugusel.', 'Küsige helistaja nime ja telefoninumbrit.',
      ]]), { harno: 'S2' }),
      'Üks-ühele: õpetaja on puhkemaja töötaja (eksamineerija roll), siis vahetage. Hinda: kas kõik kaardi küsimused said küsitud ja vastatud.'),
      B.rubricSpeaking('060_t_rs', 'Hindamine: rääkimine (20 punkti).'),
      B.rubric('060_t_points', 'Minu punktid: kirjutamine ja rääkimine.', 'Kirjuta kirjutamise ja rääkimise punktid ning võrdle neid vahekontrolli ja eesmärgiga.', ['Kirjutamine: … / 20 (vahekontroll 12, eesmärk 16)', 'Rääkimine: … / 20 (vahekontroll 12, eesmärk 16)', 'Osa, kus jäin alla 60 %: …', 'Minu järeleaitamise plaan moodulites 13–15: …']),
      B.selfcheck('060_t_self', ['Ma tegin kõik neli eksamiosa ajapiiranguga.', 'Ma tean oma punkte igas osas ja võrdlen neid 60 % ja 80 % piiriga.', 'Ma tean, millist osa pean moodulites 13–15 kõige rohkem harjutama.', 'Ma kasutan eksamil mooduli vorme: -ks, kui-laused, põhjus ja tagajärg.'], 'Proovieksam 1 tehtud'),
    ],
  },
};

// The blocks of PILOT that are off the sheets: retire(id, why) takes one out of PILOT without its station marker (the
// „Jaam n · … · m min” heading belongs to the pilot's sheet) and hides it — its id and the learners' answers stay.
const PILOT_BLOCKS = Object.fromEntries(Object.values(PILOT).flatMap((l) => ['discover', 'practice', 'transfer'].flatMap((p) => l[p] || [])).map((b) => [b.id, b]));
const TITLE_FIELD = { text: 'heading', chart: 'chartTitle' };
function unstation(b) {
  if (!b.data?.station) return b;
  const { station: st, ...data } = b.data;
  const field = TITLE_FIELD[b.type] || 'title';
  data[field] = st.title;
  ['text', 'instruction'].forEach((k) => {
    if (typeof data[k] === 'string') data[k] = data[k].replace(/\n\n\*\*Kui jätsid jaama \d+ vahele, kasuta seda kaarti:\*\*[\s\S]*$/, '');
  });
  return { ...b, data };
}
const retire = (id, reason) => {
  const b = PILOT_BLOCKS[id];
  if (!b) throw new Error(`moodul 12: vana plokk ${id} puudub`);
  return hide(unstation(b), reason);
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 056 infogap: the weekend forecast (change -ks, impersonal)
  'a2b1-056': {
    title: 'Mis ilm nädalavahetusel tuleb?',
    phases: grammar('Keel: läheb jahedamaks · jääb soojaks · tõuseb 22 kraadini · oodatakse äikest'),
    format: 'infogap',
    topic: 'nature',
    canDo: 'Ma saan aru ilmateatest, räägin, kuidas ilm muutub, ja lepin sõbraga kokku, millal matkale minna.',
    teacherPage: {
      goal: 'Ученик понимает радиопрогноз на выходные (цифры, время, изменения) и по прогнозу договаривается с другом, когда идти в поход: läheb jahedamaks, oodatakse äikest.',
      core: [1, 2, 4], alt: 3,
      short: 'Пункт 1 (холодный старт, 90–120 секунд) → радиопрогноз (2 раза, 8 предложений с пропусками) и план в паре → пункт 4: звонок другу по картинке «Nädalavahetuse ilm» со скрытой информацией. Пункт 3 — дома в «Harjuta».',
      hook: 'Пункт 1 — ХОЛОДНАЯ задача модуля 12: ученик 90–120 секунд без помощи рассказывает, какая погода ему нравится и как погода меняла его планы. Не помогайте и не исправляйте; запишите три заметки (сколько предложений, связки ja / aga / sest / kui, формы: läheb …-ks, kraadi sooja, oodatakse). Контроль (урок 60) начнётся параллельной задачей — сравните.',
      plan: [
        '0–8: пункт 1 — холодный старт «Ilm ja minu plaanid» 90–120 с без помощи; три заметки учителя',
        '8–25: пункт 2 — слова (2 мин), радиопрогноз на выходные (2 раза; изменение погоды в контексте), 8 предложений с пропусками (Harno L3b), в паре письменно план «Aeg — Ilm — Mida teha?» и устно 3 вопроса: что меняется в воскресенье, когда гроза, какой день выбрать; уголок произношения õ ä ö ü (5 мин)',
        '25–40: пункт 3 — заметить → правило (läheb / muutub / jääb + -ks; tõuseb kahekümne kraadini; kümme kraadi sooja; oodatakse äikest) → Eksaminurk R3a (штормовое предупреждение, 8 пропусков с выбором) → письмо другу 8–10 предложений, в нём сам 3 формы из четырёх (läheb …-ks, jääb …-ks, kraadini, oodatakse)',
        '40–65: пункт 4 — звонок другу по картинке «Nädalavahetuse ilm»: день и время похода в болото; у друга скрытая информация; вторая попытка без фраз — настоящий прогноз своего города на ilmateenistus.ee',
        '65–72: выход (v6): 30 секунд без карточки — когда идём и почему; самопроверка по трём критериям; домашнее задание (сообщение другу + Harjuta)',
        'Kui aega jääb (10 мин, только в плане учителя): ученик сравнивает погоду в Эстонии и у себя на родине (когда жарко, когда темно, сколько градусов)',
        '72–90: запас',
      ],
      sources: 'Радиопрогноз (пункт 2) и картинка «Nädalavahetuse ilm» — учебные, синоптик и цифры выдуманы; проверять не нужно (владелец 2026-11-25). Вторая попытка — настоящий сайт ilmateenistus.ee (https://www.ilmateenistus.ee).',
      groups: 'Пункт 4 в паре: A звонит и предлагает время, у B своя карточка с планами (A её не видит); потом смена ролей. Один на один вы — друг со скрытой информацией.',
      errors: [
        '«läheb jahe» вместо «läheb jahedaks» / «läheb jahedamaks» (изменение = saav kääne -ks).',
        '«tõuseb kakskümmend kraadi» вместо «tõuseb kahekümne kraadini» (до какого градуса — родительный падеж + -ni).',
        '«oodatakse äike» вместо «oodatakse äikest» (безличная форма + osastav).',
        '«kakskümmend kraadi soe» вместо «kakskümmend kraadi sooja».',
      ],
      notes: [
        'Холодный старт и урок 60 — пара «до / после»: те же три заметки, похожая тема. Сохраните заметки в карточке ученика.',
        'Обратная связь, 2 цели: -ks для изменения погоды и kraadini / kraadi sooja. Сначала подсказка, рекаст только если не исправил сам.',
      ],
    },
    discover: [
      station(teach(tag(purpose(half(B.speaking('056_d_colleague', 'Külm start: ilm ja minu plaanid', 'Räägi 90–120 sekundit ilma abita ja ilma märkmeteta. Vead on lubatud.', [
        'Milline ilm sulle meeldib? Kuidas ilm sinu nädalavahetuse plaane muudab? Kas ilm on sinu plaani kunagi rikkunud?',
      ], [90, 120])), 'Tunnis 60 on sarnane ülesanne: siis näed, kui palju rohkem sa oskad.'), { task: 'S02', level: 4, fluency: true }),
      'Külm ülesanne (mooduli 12 algus, ilma toeta). Ära aita, ära paranda, ära küsi lisaküsimusi. Märgi õpilase kaardile kolm asja: 1) mitu lauset ta ütles; 2) kas laused on seotud (ja, aga, sest, kui); 3) vormid: muutus (läheb soojaks, läks külmaks), temperatuur (kakskümmend kraadi sooja), umbisikuline (oodatakse). Hoia märkmed alles: tunnis 60 on paralleelne uus ülesanne ja te võrdlete.'), 1, 8),
      station(review(tag(half(B.vocab('056_d_vocab', 'Tunni sõnad.', ['ilmateade — прогноз погоды', 'äike — гроза', 'tuul — ветер', 'kraad — градус', 'pilvine — облачный', 'jahe — прохладный', 'hoiatus — предупреждение', 'muutuma — меняться'], '2')), {}), ['soovitama', 'kahjuks', 'eelistama']), 2, 17),
      tag(purpose(why(ownText(twice(B.listening('056_d_radio', 'Raadio: nädalavahetuse ilm.', 'Loe enne laused läbi. Siis kuula kaks korda ja kirjuta igasse lünka üks sõna või number.', [
        'Saatejuht: Tere hommikust! On reede, kell on kaheksa ja nüüd räägime nädalavahetuse ilmast. Stuudios on sünoptik Marko Lepp. Marko, kas laupäeval saab looduses olla?',
        'Sünoptik: Saab küll. Laupäeva hommik on päikeseline, aga jahe, ainult kümme kraadi sooja. Päeval läheb kiiresti soojemaks ja pärastlõunal tõuseb temperatuur kahekümne kahe kraadini. Tuul on nõrk.',
        'Saatejuht: Kõlab hästi. Aga pühapäev?',
        'Sünoptik: Pühapäeval ilm muutub. Hommik on veel soe ja vaikne, aga lõuna paiku läheb taevas läänest pilviseks. Kella kahe ja viie vahel oodatakse hoovihmu ja äikest. Äikese ajal tugevneb tuul puhanguti viieteistkümne meetrini sekundis.',
        'Saatejuht: Kas see on ohtlik?',
        'Sünoptik: Keskkonnaagentuur annab pühapäevaks kollase hoiatuse. Kes tahab metsa või rappa minna, peaks minema hommikul ja olema tagasi enne kella kahte. Lagedal kohal ei tasu äikese ajal olla.',
        'Saatejuht: Ja õhtu?',
        'Sünoptik: Pärast äikest läheb märgatavalt jahedamaks. Õhtul on sooja ainult kaksteist kraadi ja öö jääb vihmaseks. Esmaspäeval sajab terve päeva.',
        'Saatejuht: Mida sa kuulajatele soovitad?',
        'Sünoptik: Laupäev on nädalavahetuse parim päev. Kui plaanite pühapäevaks matka, vaadake enne minekut veel kord ilmateadet, sest äikese aeg võib muutuda.',
        'Saatejuht: Aitäh, Marko! Järgmine ilmateade tuleb kell kaksteist.',
      ], [
        'Laupäeva hommikul on sooja ainult [kümme|10] kraadi.',
        'Laupäeva pärastlõunal tõuseb temperatuur [22|kahekümne kahe|kakskümmend kaks] kraadini.',
        'Pühapäeval lõuna paiku läheb taevas läänest [pilviseks].',
        'Hoovihmu ja äikest oodatakse kella kahe ja [viie|5] vahel.',
        'Äikese ajal on tuulepuhangud kuni [15|viisteist] meetrit sekundis.',
        'Pühapäevaks annab Keskkonnaagentuur kollase [hoiatuse].',
        'Pärast äikest läheb õhtul märgatavalt [jahedamaks].',
      ], 'g_read'))), [
        'Sünoptik: „ainult kümme kraadi sooja”.',
        'Sünoptik: „tõuseb temperatuur kahekümne kahe kraadini”.',
        'Sünoptik: „lõuna paiku läheb taevas läänest pilviseks”.',
        'Sünoptik: „Kella kahe ja viie vahel oodatakse hoovihmu ja äikest.”',
        'Sünoptik: „viieteistkümne meetrini sekundis”.',
        'Sünoptik: „annab pühapäevaks kollase hoiatuse”.',
        'Sünoptik: „Pärast äikest läheb märgatavalt jahedamaks.”',
      ]), 'Pere saab teada, milline ilm tuleb.'), { task: 'L04' }),
      teach(tag(purpose(B.table('056_d_plan', 'Paaris: plaan ilmateate järgi.', 'Kirjutage koos igasse ritta terve lause. Siis öelge, kumma päeva valite.', 'Aeg, Mis ilm siis on?, Mida on hea teha?', [
        'Laupäeva hommik |  | ',
        'Laupäeva pärastlõuna |  | ',
        'Pühapäeval kell 14–17 |  | ',
        'Pühapäeva õhtu |  | ',
      ], 'g_read'), 'Seda plaani kasutad tunni lõpus kõnes.'), { task: 'L06' }),
      'Paarid kirjutavad koos 6–8 minutit, üks kirjutab, teine dikteerib, poole pealt vahetavad. Siis küsivad teineteiselt suuliselt: „Mis pühapäeval muutub? Millal oodatakse äikest? Kumba päeva sina valid ja miks?”. Kontrolli, et ilma lahtris on muutuse vorm (läheb soojemaks, läheb pilviseks, jääb vihmaseks). Üks-ühele: õpilane kirjutab, sina küsid iga rea juures „Miks?”.'),
      retire('056_d_open', V5_CUT),
      retire('056_d_notes', V5_CUT),
    ],
    practice: [
      station(B.notice('056_d_notice', 'Märka: kuidas ilm muutub', [
        'Raadiost: päeval läheb kiiresti soojemaks · taevas läheb pilviseks · pärast äikest läheb jahedamaks · öö jääb vihmaseks · pühapäeval ilm muutub',
        'Muutus: läheb / muutub / jääb + **-ks** (saav kääne): jahe → läheb jahedaks · tuul → muutub tuuliseks · päike → jääb päikeseliseks',
        'Kuhu temperatuur tõuseb või langeb? omastav + **-ni**: kümne kraadini · aga kui soe on? arv + osastav: kümme **kraadi** sooja, kaks kraadi külma',
        'Ilmateates umbisikuline tegumood: **oodatakse** äikest (+ osastav) · soovitatakse minna hommikul · antakse hoiatus',
        'Vene keeles: становится прохладнее → läheb jahedamaks · до двадцати градусов → kahekümne kraadini.',
      ], 'full'), 3, 15),
      teach(tag(purpose(why(ownText(B.cloze('056_p_cloze', 'Eksaminurk: ilmahoiatus (Harno B1 lugemine 3a)', 'Loe hoiatust ja vali igasse lünka sobiv sõna.', 'Kollane hoiatus: äike pühapäeval', [
        'Pühapäeval {*oodatakse|ootab|oodata} Kesk-Eestis äikest ja hoovihmu. Hommik on veel soe, aga lõuna paiku läheb taevas {*pilviseks|pilvine|pilvisena}. Äikese ajal tugevneb tuul viieteistkümne {*meetrini|meetrit|meetriks} sekundis.',
        '',
        'Kui plaanite matka, minge {*hommikul|hommik|hommikuks} ja olge tagasi enne kella kahte. Äikese ajal ärge seiske üksiku puu all, {*sest|kuigi|nii et} välk lööb sageli kõrgesse kohta.',
        '',
        'Pärast äikest läheb õhk palju {*jahedamaks|jahedam|jahedalt}: õhtul on sooja ainult kaksteist {*kraadi|kraad|kraadini}. Öö {*jääb|jäävad|jääma} vihmaseks, seepärast võtke kaasa soe jope.',
      ])), [
        'umbisikuline: oodatakse äikest.',
        'läheb + -ks: pilviseks.',
        'tugevneb + omastav + -ni: meetrini.',
        'Millal? → hommikul.',
        'Põhjus: sest.',
        'läheb + -ks: jahedamaks.',
        'arv + osastav: kaksteist kraadi.',
        'öö (ainsus) jääb + -ks: jääb vihmaseks.',
      ]), 'Harjutad Harno B1 lugemise 3. osa.'), { task: 'R03', harno: 'R3a' }),
      'Eksaminurk (Harno B1 lugemine 3a, valikutega lünktekst, ~8 min). Strateegia: 1) loe kõigepealt kogu lause; 2) mõtle, kas lünka on vaja vormi (pilviseks, meetrini, kraadi) või sidesõna (sest); 3) vali alles siis. Üks-ühele: õpetaja küsib kahe lünga juures, miks teised variandid ei sobi.'),
      teach(tag(purpose(half(rows(B.writing('056_p_reply', 'Kirjuta ise: ilm ja plaan.', 'Kirjuta sõbrale 8–10 lauset: mis ilm sinu linnas on, kuidas see muutub ja mida koos teha.', [8, 10], ['läheb', 'jääb', 'kraadini', 'oodatakse'], 3), 6)), 'Neid lauseid kasutad tunni lõpus kõnes.'), { task: 'W04' }),
        'Vormide tootmine oma tekstis (v6): õpilane kasutab vähemalt kolme sõna neljast — muutus (läheb …-ks / jääb …-ks), temperatuur (tõuseb … kraadini) ja umbisikuline (oodatakse). Kontrolli just neid vorme; vali kast „Märka” abiks, mitte vastuseks. Üks-ühele: õpilane loeb kolm lauset ette, sina küsid „Ja õhtul?”, õpilane vastab uue muutuse vormiga.'),
      teach(pron(B.tip('056_d_pron', 'Hääldusnurk: õ, ä, ö, ü (5 min)', [
        'Kuula õpetajat ja ütle järele: äike – öö – lõuna – tõuseb – pühapäev – jääb.',
        '„Pühapäeval lõuna paiku tõuseb tuul ja öösel tuleb äike.”',
        '„Õhtul läheb jahedamaks, aga öö jääb soojaks.”',
        'Paaris: A loeb lause, B ütleb, kas õ, ä, ö ja ü olid selged. Siis vahetage.',
      ], 'half'), 'vokaalid'),
      'Hääldusnurk (≈ 5 min), õ ä ö ü. Vene keelt rääkijal kipuvad õ → ы / э, ä → э, ö → ё, ü → ю. 1) Ütle iga sõna kaks korda, õpilane kordab; 2) laused aeglaselt, siis tavalise kiirusega; 3) paaris kontrollivad nad teineteist. Märgi üks sõna, mida õpilane hääldas valesti, ja korda seda tunni lõpus.'),
      retire('056_p_notes', V5_DRILL),
      retire('056_p_radio', V5_CUT),
    ],
    transfer: [
      station(teach(tag(purpose(aid(B.phoneCards('056_t_plan', 'Kõne sõbrale: millal rappa?', 'A helistab ja teeb ettepaneku, B vaatab oma kaarti. Leppige kokku päev ja kellaaeg. Siis vahetage.',
        `Te tahate nädalavahetusel minna Kõrve rappa. Matk kestab umbes kolm tundi ja rabas ei ole varju.\n${aidLines(['Äpi järgi läheb pühapäeval …, seepärast ma eelistan …', 'Kahjuks ma … ei saa, aga …', 'Lepime kokku: … kell …'], 'soovita sõbrale, mida kaasa võtta, ja ütle, mis saab, kui ilm muutub.')}`,
        ['Helistaja', [
          'Sina tead ilmaäpi järgi, mis ilm laupäeval ja pühapäeval tuleb.',
          'Sinu eesmärk: matk, mille ajal ei tule äikest ega tugevat vihma.',
          'Sul on laupäeval kella 12-ni töö.',
        ]], ['Sõber', [
          'Sul on pühapäeval kell 16 sünnipäev.',
          'Sa ei taha minna väga vara, enne kella 9.',
          'Sinu auto on laupäeval kella 13-ni hoolduses.',
        ]], [120, 240]), ['Äpi järgi läheb pühapäeval …, seepärast ma eelistan …', 'Kahjuks ma … ei saa, aga …', 'Lepime kokku: … kell …'], 'soovita sõbrale, mida kaasa võtta, ja ütle, mis saab, kui ilm muutub.', 'infogap'), 'Teate, millal ja miks te lähete.'), { task: 'S05', main: true, level: 4 }),
      'Infolünk telefonis nagu Harno B1 rääkimise 2. osas. Üks-ühele: sina oled sõber. Varjatud info: pühapäeval kell 16 on sul sünnipäev ja enne seda tahad sa veel koju jõuda; laupäeval saad sa auto alles kell 13; sa ei ole kunagi rabas käinud ja kardad äikest. Takistused (ükshaaval, oota õpilase reaktsiooni): 1) „Läheme pühapäeval kell üksteist, siis saab kaua magada!”; 2) „Laupäeva hommikul ei saa, auto on hoolduses.”; 3) „Kas laupäeva õhtul ei ole liiga hilja?” Õnnestunud, kui õpilane ütleb ilmaäpi järgi, mis ilm millal tuleb (pühapäeval kella kahe ja viie vahel oodatakse äikest, laupäeva pärastlõunal on soe ja vaikne), pakub sobiva aja (laupäeval kell 13.30–16.30) ja kordab kokkuleppe üle. Teine katse ilma fraasideta (järgmine ülesanne): õpilane vaatab päris ilmateadet. Abikaart on kaardi lõpus: kata see alguses kinni. Edukriteeriumid (samad mis enesekontrollis): 1) sõber teab päeva, kellaaega ja põhjust; 2) ilm on öeldud muutusena (läheb …-ks, oodatakse); 3) kokkulepe on üle korratud.'), 4, 25, { final: 'decide' }),
      teach(tag(purpose(B.speaking('056_t_real', 'Päris ilm: minu homne päev', 'Ava ilmateenistus.ee (https://www.ilmateenistus.ee) ja vaata oma linna homset ilma. Räägi paarilisele 90–120 sekundit ilma fraasideta.', [
        'Mis ilm on homme hommikul ja õhtul?',
        'Kas oodatakse vihma, tuult või äikest? Millal?',
        'Mida sa homme teed ja mida sa ilma tõttu muudad?',
      ], [90, 120]), 'Loed päris ilmateadet ja plaanid päeva.'), { task: 'S13', level: 4, fluency: true }),
      'Seosülesanne (päris allikas). Õpilane avab lehe ise; kui telefoni ei ole, näita lehte oma ekraanilt. Üks-ühele: sina vaatad oma linna ilma ja räägid kõigepealt kolm lauset, siis õpilane; küsi üks lisaküsimus („Kas sa võtad vihmavarju kaasa?”). Ära paranda kõne ajal, märgi üks vorm, mida pärast koos parandate.'),
      teach(exitCheck(tag(purpose(B.speaking('056_t_say', 'Väljumine: meie plaan', 'Ütle 30 sekundiga: mis päeval ja mis kell te lähete ning mis ilm siis on.', [
        'Millal te matkale lähete ja miks just siis?',
      ], [20, 40]), 'Õpetaja kuuleb, kas ilm ja plaan on selged.'), { task: 'S02', level: 3 })),
      'Väljumine (v6, ≈ 3 min): 30 sekundit ilma kaardita. Õnnestunud, kui õpilane ütleb päeva ja kellaaja, ühe muutuse vormi (läheb …-ks / jääb …-ks) või oodatakse ning ühe põhjuse (sest …).'),
      hide(tag(exitCheck(why(purpose(B.gaps('056_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Pühapäeval lõuna paiku läheb taevas [pilviseks] (pilvine).',
        'Laupäeva pärastlõunal tõuseb temperatuur kahekümne kahe [kraadini] (kraad).',
        'Pühapäeval kella kahe ja viie vahel [oodatakse] äikest (ootama).',
      ], '', 'full', 'g_vocab'), 'Kolm lauset näitavad, kas ilmateate vormid on käes.'), ['läheb + -ks: pilviseks.', 'tõuseb + -ni: kraadini.', 'umbisikuline: oodatakse.'])), {}), V6_CUT),
      teach(selfCheck('056_t_self', ['Sõber teab päeva, kellaaega ja põhjust.', 'Ütlen ilma muutusena: läheb jahedamaks, jääb soojaks, oodatakse äikest.', 'Kordan kokkuleppe üle: Lepime kokku, et …'], 'Matkapäev valitud'),
        'Enesekontroll (v6): samad kolm kriteeriumi mis põhiülesandel, igaüks 0–1–2; õpilane kirjutab ühe oma lause kõnest tõendiks.'),
      tag(homeTask(purpose(B.writing('056_t_home', 'Kodus: sõnum sõbrale.', 'Kirjuta sõbrale 5–7 lauset ja saada 1-minutiline häälsõnum. Siis Harjuta → moodul 12 (10 min).', [5, 7]), 'Sõber teab, millal ja miks te lähete.')), { task: 'W02' }),
      retire('056_t_sit', V5_CUT),
      retire('056_t_app', V5_CUT),
      retire('056_t_talk', V5_CUT),
      retire('056_t_message', V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 057 project: the storm came early (narrative past, kui-clauses)
  'a2b1-057': {
    title: 'Äike tuli varem',
    phases: grammar('Keel: Kui välk lõi, pöörasime tagasi · enne kui · pärast seda, kui'),
    format: 'project',
    topic: 'freetime',
    canDo: 'Ma loen matkaloo, jutustan sündmused õiges järjekorras (kui, enne kui, pärast seda, kui) ja kirjutan matkagrupile postituse, mis juhtus ja mida ma sellest õppisin.',
    teacherPage: {
      goal: 'Ученик читает рассказ о походе, пересказывает события по порядку (kui, enne kui, pärast seda, kui — глагол сразу после придаточного) и пишет пост группе туристов.',
      core: [1, 2, 4], alt: 3,
      short: 'Пункт 1 → текст «Kuidas äike meid rabas kätte sai» и 8 вопросов, в паре — события по порядку → пункт 4: пост 60–90 слов по картинке «Äike rabas» без данного начала, партнёр задаёт вопросы. Пункт 3 — дома в «Harjuta».',
      hook: '«Kas sind on kunagi looduses vihm, torm või äike üllatanud?» Сначала ответьте сами (2–3 предложения), потом ученик. Вопрос из урока 56 без записей: как меняется погода в воскресенье (läheb pilviseks, oodatakse äikest).',
      plan: [
        '0–8: пункт 1 — погода, которая удивила; одно предложение с -ks (повторение урока 56)',
        '8–25: пункт 2 — слова, блог «Kuidas äike meid rabas kätte sai» (≈ 205 слов), 8 вопросов, в паре письменно: события по порядку (Kui …, Pärast seda, kui …), потом пересказ по очереди',
        '25–40: пункт 3 — заметить → правило (kui / enne kui / pärast seda, kui / samal ajal kui + глагол сразу в главном предложении; enne + omastav; oli lubanud) → 8 соединений → план своей истории в паре (рассказать вслух) → уголок произношения: varjutamine (5 мин)',
        '40–65: пункт 4 — пост в группу туристов 60–90 слов без данного начала по картинке «Äike rabas» или о своей прогулке (15 мин); чтение вслух, партнёр — другой турист, задаёт два вопроса; вторая попытка — дописать недостающее',
        '65–72: выход (v6): одна подчёркнутая фраза поста переписана правильно; самопроверка по трём критериям; домашнее задание (пост начисто + запись истории 60–90 с + Harjuta)',
        'Kui aega jääb (10 мин, только в плане учителя): ученик рассказывает, какая природа и погода опасны у него на родине и что там делают',
        '72–90: запас',
      ],
      sources: 'Блог (пункт 2) и картинка «Äike rabas» — учебные, автор и события выдуманы; проверять не нужно (владелец 2026-11-25).',
      groups: 'Пункт 2 в паре: A пишет первые три строки таблицы, B — последние три, потом рассказывают по очереди. Пункт 4: каждый пишет сам, потом читает партнёру. Один на один вы — турист из группы, который задаёт вопросы.',
      errors: [
        '«Kui välk lõi, me pöörasime tagasi» вместо «Kui välk lõi, pöörasime me tagasi» (после придаточного глагол главного предложения сразу).',
        '«enne kui äikest» вместо «enne äikest» или «enne kui äike tuli» (после enne kui нужен глагол).',
        '«Äike tuli varem, kui ilmateade lubas» → лучше «oli lubanud» (то, что было раньше).',
        '«läksime rabas» вместо «läksime rappa» (куда? — rappa).',
      ],
      notes: [
        'Пост — продукт урока: в нём место и время, три события по порядку (два kui-предложения), как вернулись и один совет.',
        'Обратная связь, 2 цели: порядок слов после kui-предложения и прошедшее время. Сначала подсказка, рекаст только если не исправил сам.',
      ],
    },
    discover: [
      station(teach(tag(purpose(half(B.speaking('057_d_opinion', 'Kas ilm on sind looduses üllatanud?', 'Vasta paarilisele kahe-kolme lausega. Siis vahetage: paariline räägib, sina küsid.', [
        'Kas sind on kunagi looduses vihm, torm või äike üllatanud? Mis juhtus?',
        'Ütle ilma märkmeteta üks lause eelmisest tunnist: kuidas ilm pühapäeval muutub?',
      ], [70, 90])), 'Sinu kogemus on tänase tunni algus: lõpus kirjutad oma matkaloo.'), { task: 'S01', fluency: true }),
      'Üks-ühele: räägi kõigepealt oma lugu ilmast looduses (2–3 lauset), siis küsi õpilaselt üks lisaküsimus („Mis sa siis tegid?”). Ära paranda.'), 1, 6),
      station(review(tag(half(B.vocab('057_d_vocab', 'Tunni sõnad.', ['matk — поход', 'laudtee — деревянный настил', 'vaatetorn — смотровая башня', 'raba — болото', 'välk — молния', 'müristama — греметь', 'tagasi pöörama — повернуть назад', 'kiirustama — спешить', 'kukkuma — падать', 'märg — мокрый'], '2')), { topic: ['laudtee', 'vaatetorn'] }), ['jõudma', 'soovitama', 'õnneks']), 2, 19),
      tag(purpose(why(ownText(B.reading('057_d_bog', 'Matkaja blogi.', 'Loe teksti. Vasta igale küsimusele 1–5 sõnaga.', 'Kuidas äike meid rabas kätte sai', [
        'Eelmisel laupäeval läksime sõbranna Katiga Kõrve rappa. Ilmateade lubas äikest alles õhtul, nii et me ei kiirustanud. Kui me kell kümme parklasse jõudsime, paistis päike ja oli palav. Võtsime kaasa võileivad, vee ja fotoaparaadi, aga vihmajoped jäid autosse.',
        '',
        'Kõigepealt kõndisime mööda laudteed vaatetornini. See on umbes kaks kilomeetrit. Tornist paistis kogu raba: väikesed järved, männid ja kaugel mets. Samal ajal kui ma tornis pilte tegin, märkas Kati läänes tumedat pilve. Me arvasime, et see läheb mööda.',
        '',
        'Pärast seda, kui me tornist alla tulime, lõi esimene välk. Ma lugesin sekundeid: müristas alles kaheteistkümne sekundi pärast. Äike oli umbes nelja kilomeetri kaugusel. Raba on lage koht, seal ei ole ühtegi suurt puud ega maja. Me pöörasime kohe tagasi. Kati kartis väga, aga ma ütlesin, et peame lihtsalt rahulikult ja kiiresti kõndima.',
        '',
        'Enne kui me metsa servale jõudsime, hakkas tugevasti sadama. Laudtee läks libedaks ja me pidime aeglaselt kõndima. Tee peal nägime teisi matkajaid, kes jooksid samuti parkla poole. Kui me lõpuks autosse istusime, olime täiesti märjad, aga terved.',
        '',
        'Hiljem kodus lugesin, et äike tuli kolm tundi varem, kui ilmateade oli lubanud. Nüüd vaatan alati enne matka ilmaradarit ja võtan kaasa vihmajope. Ja kui taevas läheb tumedaks, ei oota ma enam, vaid pööran kohe tagasi.',
        '',
        'Kristel, blogi „Matkasaapad”',
      ], [
        ['Miks nad hommikul ei kiirustanud?', 'ilmateade lubas äikest alles õhtul|äike pidi tulema õhtul|äikest lubati õhtul'],
        ['Mis ilm oli, kui nad parklasse jõudsid?', 'paistis päike ja oli palav|päikeseline ja palav|palav'],
        ['Mida märkas Kati, samal ajal kui kirjutaja tornis pilte tegi?', 'tumedat pilve läänes|tumedat pilve|tumeda pilve'],
        ['Kui kaugel oli äike esimese välgu ajal?', 'umbes nelja kilomeetri kaugusel|neli kilomeetrit|4 km|nelja kilomeetri kaugusel'],
        ['Miks on äike rabas ohtlik?', 'raba on lage koht|raba on lage|seal ei ole puid ega maja'],
        ['Mis juhtus, enne kui nad metsa servale jõudsid?', 'hakkas tugevasti sadama|hakkas sadama'],
        ['Miks pidid nad aeglaselt kõndima?', 'laudtee läks libedaks|laudtee oli libe'],
        ['Mida teeb kirjutaja nüüd enne matka?', 'vaatab ilmaradarit ja võtab vihmajope|vaatab ilmaradarit|vaatab ilmaradarit ja võtab kaasa vihmajope'],
      ])), [
        'Esimene lõik: „Ilmateade lubas äikest alles õhtul, nii et me ei kiirustanud.”',
        'Esimene lõik: „paistis päike ja oli palav”.',
        'Teine lõik: „märkas Kati läänes tumedat pilve”.',
        'Kolmas lõik: „Äike oli umbes nelja kilomeetri kaugusel.”',
        'Kolmas lõik: „Raba on lage koht, seal ei ole ühtegi suurt puud ega maja.”',
        'Neljas lõik: „Enne kui me metsa servale jõudsime, hakkas tugevasti sadama.”',
        'Neljas lõik: „Laudtee läks libedaks”.',
        'Viies lõik: „Nüüd vaatan alati enne matka ilmaradarit ja võtan kaasa vihmajope.”',
      ]), 'Loed, kuidas teine matkaja oma loo jutustab.'), { task: 'R15', harno: 'R2', voice: 'forum' }),
      teach(tag(purpose(B.table('057_d_order', 'Paaris: mis juhtus ja mis siis?', 'Kirjutage koos teksti järgi iga rea lõppu, mis juhtus. Kirjutage terve lause minevikus.', 'Algus, Mis juhtus?', [
        'Kui nad parklasse jõudsid, | ',
        'Samal ajal kui kirjutaja tornis pilte tegi, | ',
        'Pärast seda, kui nad tornist alla tulid, | ',
        'Kui müristas kaheteistkümne sekundi pärast, | ',
        'Enne kui nad metsa servale jõudsid, | ',
        'Kui nad lõpuks autosse istusid, | ',
      ], 'g_notice'), 'Selle järjekorra järgi jutustad hiljem oma loo.'), { task: 'G02' }),
      'Paarid kirjutavad koos 6–8 minutit: A kirjutab kolm esimest rida, B kolm viimast, siis loevad kordamööda kogu loo ette. Kontrolli sõnajärge: pärast kui-lauset tuleb tegusõna kohe (Kui nad parklasse jõudsid, paistis päike). Üks-ühele: õpilane kirjutab, sina loed kaks rida valesti („… , me pöörasime tagasi”) ja õpilane parandab.'),
      teach(tag(purpose(B.speaking('057_d_retell', 'Jutustage kordamööda.', 'Jutustage tabeli järgi, mis matkal juhtus. A alustab, B jätkab pärast esimest välku. Siis öelge oma arvamus.', [
        'Mis juhtus enne esimest välku?',
        'Mis juhtus pärast seda, kui välk lõi?',
        'Mida tegid Kristel ja Kati õigesti ja mida valesti?',
      ], [90, 120], '', 'g_read'), 'Teine matkaja kuuleb loo õiges järjekorras.'), { task: 'S07', fluency: true }),
      'Üks-ühele: õpilane jutustab kogu loo, sina küsid vahel „Oota, kas see oli enne või pärast vihma?”. Lõpus ütleb kumbki, mida Kristel ja Kati oleksid võinud teisiti teha.'),
      retire('057_d_time', V5_CUT),
    ],
    practice: [
      station(B.notice('057_d_notice', 'Märka: kuidas lugu edasi viia', [
        'Tekstist: **Kui** me parklasse jõudsime, **paistis** päike. · **Samal ajal kui** ma pilte tegin, **märkas** Kati pilve. · **Pärast seda, kui** me alla tulime, **lõi** välk. · **Enne kui** me metsa jõudsime, **hakkas** sadama.',
        'Kõrvallause on ees → pealauses tuleb **tegusõna kohe**: Kui välk lõi, **pöörasime** me tagasi. (mitte: …, me pöörasime)',
        '**enne kui** + tegusõna (enne kui äike tuli) · **enne** + omastav (enne äikest) · **pärast seda, kui** + tegusõna · **pärast** + omastav (pärast vihma)',
        'Mis oli juba varem juhtunud? Äike tuli varem, kui ilmateade **oli lubanud**. (enneminevik, moodul 10)',
      ], 'full'), 3, 15),
      tag(purpose(why(B.transformation('057_p_join', 'Üks lause kahest.', 'Ühenda kaks lauset üheks antud sõnaga. Pane tähele, kus on tegusõna.', [
        ['Välk lõi. Me hakkasime kohe sekundeid lugema.', 'kui', 'Kui välk lõi, hakkasime kohe sekundeid lugema.'],
        ['Me jõudsime torni juurde. Siis tuli äike.', 'enne kui', 'Me jõudsime torni juurde, enne kui äike tuli.'],
        ['Hakkas sadama. Me kiirustasime metsa poole.', 'pärast seda, kui', 'Pärast seda, kui hakkas sadama, kiirustasime metsa poole.'],
        ['Isa tegi pilte. Samal ajal märkas laps pilve.', 'samal ajal kui', 'Samal ajal kui isa pilte tegi, märkas laps pilve.'],
        ['Me jõudsime metsa. Rada oli vee all.', 'kui', 'Kui me metsa jõudsime, oli rada vee all.'],
        ['Raadio lubas äikest õhtul. Äike tuli varem.', 'oli lubanud', 'Äike tuli varem, kui raadio oli lubanud.'],
        ['Me istusime autosse. Vihm lõppes.', 'kui', 'Kui me autosse istusime, lõppes vihm.'],
        ['Me jõime teed. Siis sõitsime koju.', 'pärast seda, kui', 'Pärast seda, kui me teed jõime, sõitsime koju.'],
      ]), [
        'Kui-lause ees → tegusõna kohe: hakkasime.',
        'enne kui + tegusõna lõpus: tuli.',
        'Pärast seda, kui … → tegusõna kohe: kiirustasime.',
        'Samal ajal kui … → tegusõna kohe: märkas.',
        'Kui-lause ees → tegusõna kohe: oli.',
        'Varasem asi: oli lubanud.',
        'Kui-lause ees → lõppes.',
        'Pärast seda, kui … → sõitsime.',
      ]), 'Kaheksa lauset näitavad, kas loo sõnajärg on käes.'), { task: 'G05' }),
      teach(tag(purpose(B.planning('057_p_plan', 'Paaris: minu loo plaan.', 'Kirjuta igale küsimusele paar märksõna. Siis jutusta paarilisele ja paariline küsib ühe küsimuse.', [
        'Kus ja millal see oli?',
        'Mis oli plaan?',
        'Mis juhtus, kui ilm muutus?',
        'Mis juhtus pärast seda?',
        'Kuidas see lõppes ja mida sa õppisid?',
      ], 7), 'Plaan aitab sul oma lugu õiges järjekorras jutustada ja kirjutada.'), { task: 'W11' }),
      'Paarid kirjutavad märksõnad (3 min) ja jutustavad siis oma loo plaani järgi (1–2 min igaüks); kuulaja küsib: „Ja mis siis juhtus?”. Üks-ühele: õpilane jutustab, sina küsid ühe lisaküsimuse ja märgid ühe kui-lause, kus tegusõna oli valel kohal.'),
      teach(pron(B.tip('057_p_pron', 'Hääldusnurk: varjutamine (5 min)', [
        'Kuula õpetajat ja räägi kohe kaasa, natuke tema järel. Ära peatu.',
        '„Kui välk lõi, pöörasime kohe tagasi.” (väike paus pärast koma, hääl tõuseb sõnal „lõi”)',
        '„Enne kui me metsa jõudsime, hakkas tugevasti sadama.”',
        '„Õnneks olime märjad, aga terved.” (hääl langeb lause lõpus)',
        'Kolmandal korral ütle laused üksi, sama kiirelt.',
      ], 'full'), 'varjutamine'),
      'Hääldusnurk (≈ 5 min), varjutamine. Loe iga lause tavalise kiirusega; õpilane räägib kohe kaasa, poole sõna võrra hiljem. Kolm korda: koos, koos, üksi. Jälgi, et kui-lause järel tuleb väike paus ja siis kohe tegusõna (pöörasime, hakkas). Märgi üks sõna, mille rõhk oli vale (rõhk on alati esimesel silbil: KIIrustasime).'),
      hide(tag(purpose(rows(B.writing('057_p_sent', 'Kirjuta terved laused.', 'Kirjuta 8–10 lauset ühest oma matkast või jalutuskäigust, kus ilm muutus: mis juhtus kõigepealt, mis siis ja mis lõpuks.', [8, 10]), 11), 'Neid lauseid kasutad hiljem oma postituses.'), { task: 'W05' }), V6_PAGE),
      retire('057_d_helgi', V5_CUT),
      retire('057_p_board', V5_CUT),
    ],
    transfer: [
      station(teach(tag(purpose(peer(aid(rows(B.writing('057_t_blog', 'Postitus matkagrupile „Matkame Eestis”.', 'Kirjuta 60–90 sõna: kus, millal, mis juhtus, mida soovitad. Lisaväljakutse: lause sõnadega samal ajal kui.', [8, 11], ['Kui me … jõudsime, …', 'Enne kui …, hakkas …', 'Õnneks … Nüüd soovitan …'], 0), 8), ['Kui me … jõudsime, …', 'Enne kui …, hakkas …', 'Õnneks … Nüüd soovitan …'], 'üks lause sõnadega samal ajal kui ja üks enneminevikus (oli lubanud).', 'narrative')), 'Teised matkajad saavad sinu loost õppida.'), { task: 'W06', main: true, level: 4 }),
      'Mooduli vaba kirjutamine (ilma antud alguse ja fraasideta). Õpilane kirjutab 15 minutit ilma abita (pildiloo „Äike rabas” järgi — kell 10 parklas, kell 11 vaatetornis, kell 11.20 tume pilv, kell 11.30 välk ja 12 sekundit, kell 11.50 vihm ja libe laudtee, kell 12.30 märjad autos — või oma matka järgi). Kaaslase vastus (v6 peerReply): paariline loeb postituse ja vastab kahe küsimusega, millele postituses vastust ei ole („Kas te kartsite?”, „Mida sa järgmisel korral teisiti teed?”), ning ütleb, kas kolm edukriteeriumi on täidetud; kirjutaja vastab ilma postituseta. Teine katse: õpilane lisab postitusse ühe puuduva asja (kellaaeg, nõuanne). Edukriteeriumid (samad mis enesekontrollis): 1) lugeja teab, kus, millal ja mis juhtus; 2) kaks kui- / enne kui -lauset õige sõnajärjega; 3) üks nõuanne. Abikaart = kolm lausealgust ülesande all (Kui me … jõudsime, …; Enne kui …, hakkas …; Õnneks …): kasutada ei pea. Parandatud versioon on kodutöö.'), 4, 25, { final: 'explain' }),
      teach(exitCheck(tag(purpose(half(rows(B.writing('057_t_line', 'Väljumine: üks parem lause', 'Kirjuta alla joonitud lause uuesti: kui-lause järel tegusõna kohe või õige minevik.', [1, 2]), 2)), 'Parandad oma postituses ühe vea ise.'), { task: 'G06', level: 3 })),
      'Väljumine (v6, ≈ 3 min): üks rida tootest, ümber kirjutatud tagasiside järgi. Joonista postituses alla lause, kus sõnajärg või minevik on vale (Kui välk lõi, me pöörasime → Kui välk lõi, pöörasime me; enne kui äikest → enne äikest / enne kui äike tuli; läksime rabas → läksime rappa). Õnnestunud, kui parandatud lauses on õige vorm.'),
      hide(tag(exitCheck(why(purpose(B.gaps('057_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta sulgudes olev tegusõna õiges vormis.', [
        'Kui välk lõi, [pöörasime] me kohe tagasi (pöörama).',
        'Enne kui me metsa jõudsime, [hakkas] tugevasti sadama (hakkama).',
        'Äike tuli varem, kui ilmateade oli [lubanud] (lubama).',
      ], '', 'full', 'g_vocab'), 'Kolm lauset näitavad, kas loo vormid on käes.'), ['Kui-lause ees → tegusõna kohe: pöörasime.', 'Enne kui … → hakkas.', 'enneminevik: oli lubanud.'])), {}), V6_CUT),
      teach(selfCheck('057_t_self', ['Lugeja teab, kus, millal ja mis juhtus.', 'Kirjutan kaks kui- või enne kui -lauset õige sõnajärjega.', 'Annan teistele ühe nõuande.'], 'Lugu jutustatud'),
        'Enesekontroll (v6): samad kolm kriteeriumi mis põhiülesandel, igaüks 0–1–2; õpilane kirjutab ühe oma lause postitusest tõendiks.'),
      tag(homeTask(purpose(B.speaking('057_t_rec', 'Kodus: minu matkalugu.', 'Jutusta oma lugu ilma postitust vaatamata ja salvesta 60–90 sekundit.', [
        'Kus ja millal see oli?',
        'Mis juhtus, kui ilm muutus?',
        'Mis juhtus pärast seda?',
        'Mida sa sellest õppisid?',
      ], [60, 90]), 'Õpetaja kuulab, kas tegusõna on pärast kui-lauset õiges kohas.')), { task: 'S15', fluency: true }),
      homeCard('057_t_homework', ['1. Paranda postitus õpetaja ja paarilise märkuste järgi ja kirjuta puhtalt.', '2. Salvesta oma matkalugu (ülesanne üleval).', `3. ${HARJUTA_HOME}`, NO_RECORDING]),
      retire('057_t_post', 'v5 (2026-11-25): postitus on nüüd kirjutamisplokk 057_t_blog (pilt ja ülesanne samal lehel)'),
      retire('057_t_sit', V5_CUT),
      retire('057_t_search', V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 058 case: after the storm (cause and result)
  'a2b1-058': {
    title: 'Pärast tormi',
    phases: grammar('Keel: tugeva tuule tõttu · kuna · seepärast jäid bussid hiljaks · nii et'),
    format: 'case',
    topic: 'home',
    canDo: 'Ma saan aru tormiuudisest, seletan põhjust ja tagajärge ja helistan kindlustusse, kui osa kahjust jäi hüvitamata.',
    teacherPage: {
      goal: 'Ученик понимает радионовость о буре и по телефону со страховой объясняет причину и следствие (tormi tõttu, kuna, seepärast, nii et), чтобы ущерб возместили.',
      core: [1, 2, 4], alt: 3,
      short: 'Пункт 1 → новости по радио (2 раза, 8 вопросов с выбором) и таблица «причина — следствие» в паре → пункт 4: звонок в страховую по картинке «Kahjuteade» со скрытой информацией. Пункт 3 — дома в «Harjuta».',
      hook: '«Kas sinu kodus on kunagi elekter või vesi pikalt ära olnud?» Сначала ответьте сами (2–3 предложения), потом ученик. Вопрос из урока 57 без записей: одно предложение с kui (Kui välk lõi, …).',
      plan: [
        '0–8: пункт 1 — отключение света или воды; одно предложение с kui (повторение урока 57)',
        '8–25: пункт 2 — слова, утренние новости о буре (2 раза, 8 утверждений верно / неверно, Harno L4), в паре письменно таблица «причина — следствие» и устно 3 вопроса',
        '25–40: пункт 3 — заметить → правило (tõttu / pärast + omastav; sest, kuna; seepärast / seetõttu + глагол сразу; nii et) → 8 предложений: выбрать связку → 6–8 своих предложений → уголок произношения: välted (5 мин)',
        '40–65: пункт 4 — звонок в страховую по картинке «Kahjuteade»: крышу сарая возмещают, еду и насос нет; у сотрудника скрытая информация; вторая попытка без фраз — своя буря или отключение света',
        '65–72: выход (v6): 30 секунд без карточки — причина, следствие, просьба; самопроверка по трём критериям; домашнее задание (письмо в страховую + Harjuta)',
        'Kui aega jääb (10 мин, только в плане учителя): ученик рассказывает, к какой непогоде готовятся у него на родине и что держат дома',
        '72–90: запас',
      ],
      sources: 'Новости (пункт 2) и картинка «Kahjuteade» — учебные, страховая, договор и суммы выдуманы; проверять не нужно (владелец 2026-11-25).',
      groups: 'Пункт 4 в паре: A — клиент, B — сотрудник страховой (карточки на листе); потом смена ролей и своя история. Один на один вы — сотрудник со скрытой информацией.',
      errors: [
        '«seepärast me jäime koju» вместо «seepärast jäime me koju» (после seepärast / seetõttu глагол сразу).',
        '«Kuna elekter oli ära, sügavkülmik ei töötanud» вместо «…, ei töötanud sügavkülmik» (после придаточного — сразу глагол).',
        '«tugev tuule tõttu» вместо «tugeva tuule tõttu» (перед tõttu / pärast — родительный падеж с согласованием).',
        '«sest et» — это НЕ ошибка в эстонском, не исправлять.',
      ],
      notes: [
        'Звонок — продукт урока: в нём что случилось, причина и следствие (минимум три связи), одно ясное требование и договорённость.',
        'Обратная связь, 2 цели: tõttu с родительным падежом и порядок слов после seepärast / kuna. Сначала подсказка, рекаст только если не исправил сам.',
      ],
    },
    discover: [
      station(teach(tag(purpose(half(B.speaking('058_d_ready', 'Mida sa teed, kui elekter kaob?', 'Vasta paarilisele kahe-kolme lausega. Siis vahetage: paariline räägib, sina küsid.', [
        'Mida sa teed, kui elekter on terve päeva ära?',
        'Üks lause eelmisest tunnist: mis juhtus, kui välk lõi?',
      ], [70, 90])), 'Sinu kogemus on tunni algus: lõpus helistad kindlustusse.'), { task: 'S14', fluency: true }),
      'Üks-ühele: räägi kõigepealt oma kogemusest elektrikatkestusega (2–3 lauset), siis küsi õpilaselt üks lisaküsimus („Mida sa siis tegid?”). Ära paranda.'), 1, 8),
      station(review(tag(half(B.vocab('058_d_vocab', 'Tunni sõnad.', ['torm — буря', 'elekter — электричество', 'rike — неисправность', 'kahju — ущерб', 'kindlustus — страховка', 'hüvitama — возмещать', 'põhjus — причина', 'tagajärg — последствие'], '2')), { topic: ['hüvitama', 'rike', 'reporter', 'ulatuma', 'rannik', 'murduma', 'lebama', 'päästja', 'nõrgenema'] }), ['õnneks', 'parandama', 'kokkulepe']), 2, 17),
      tag(purpose(why(ownText(B.examListen('058_d_radio', 'Raadiouudised: öine torm.', 'Kuula kaks korda. Märgi, kas väide on õige või vale.', 'truefalse', [
        'Diktor: Head kuulajad, kell on seitse ja algavad uudised. Öösel jõudis Läänemerelt Eestisse tugev torm. Meie reporter Kaarel Mänd on Lääne-Virumaal.',
        'Reporter: Tere! Siin oli öösel väga tuuline. Tuulepuhangud ulatusid rannikul kahekümne viie meetrini sekundis. Tugeva tuule tõttu murdusid paljud puud ja kukkusid teedele ning elektriliinidele.',
        'Diktor: Kui paljudel inimestel ei ole praegu elektrit?',
        'Reporter: Hommikul oli ilma elektrita umbes kaheksa tuhat kodu, enamasti maal. Võrguettevõtte sõnul võtab parandamine aega vähemalt ööpäeva, sest paljud teed on veel kinni.',
        'Diktor: Kas keegi sai viga?',
        'Reporter: Õnneks mitte. Päästjad said öö jooksul üle saja väljakutse. Ühes külas kukkus suur kask maja katusele, aga pere magas teises toas.',
        'Diktor: Kuidas on lood liiklusega?',
        'Reporter: Maanteel Rakvere lähedal lebas suur kuusk, seepärast oli tee kaks tundi suletud. Mitu bussi jäi hiljaks. Ka praamid ei sõitnud öösel tormi tõttu.',
        'Diktor: Mida päästjad soovitavad?',
        'Reporter: Täna ei tasu metsa minna, sest puud võivad veel kukkuda. Mahakukkunud elektrijuhtmeid ei tohi puudutada. Kui elektrit ei ole, avage külmiku ust võimalikult harva, et toit püsiks kauem külm.',
        'Diktor: Aitäh, Kaarel! Õhtuks tuul nõrgeneb.',
      ], [
        ['Tugev torm jõudis Eestisse öösel.', true],
        ['Paljud puud murdusid tugeva vihma tõttu.', false],
        ['Hommikul oli ilma elektrita umbes kaheksa tuhat kodu.', true],
        ['Elektri parandamine võtab aega ainult paar tundi.', false],
        ['Tormis sai üks pere raskelt viga.', false],
        ['Maantee oli suletud, sest teel lebas suur kuusk.', true],
        ['Päästjad soovitavad täna metsa mitte minna.', true],
        ['Külmiku ust tasub avada tihti, et toit jahtuks.', false],
      ])), [
        'Diktor: „Öösel jõudis Läänemerelt Eestisse tugev torm.”',
        'Reporter: „Tugeva tuule tõttu murdusid paljud puud”.',
        'Reporter: „umbes kaheksa tuhat kodu”.',
        'Reporter: „sest paljud teed on veel kinni”.',
        'Reporter: „Õnneks mitte.”',
        'Reporter: „lebas suur kuusk, seepärast oli tee kaks tundi suletud”.',
        'Reporter: „Täna ei tasu metsa minna”.',
        'Reporter: „Kui elektrit ei ole, avage külmiku ust võimalikult harva”.',
      ]), 'Kuuled, mis tormis juhtus ja miks (Harno B1 kuulamine 4).'), { task: 'L05', harno: 'L4', voice: 'news' }),
      teach(tag(purpose(B.table('058_d_why', 'Paaris: põhjus ja tagajärg.', 'Kirjutage põhjus (tõttu, sest) või tagajärg (seepärast, nii et).', 'Mis juhtus?, Põhjus või tagajärg', [
        'Puud kukkusid elektriliinidele. | ',
        'Teel lebas suur kuusk. | ',
        'Elektrit ei ole. | ',
      ], 'g_read'), 'Tabelist on abi, kui hiljem helistad.'), { task: 'L11' }),
      'Paarid kirjutavad koos 6–8 minutit, iga rida terve lausega; siis küsivad suuliselt: „Mis juhtus öösel ja miks? Milline tagajärg oli kõige suurem?” (… , seepärast murdusid puud. Tugeva tuule tõttu … Teel lebas kuusk, seepärast oli tee suletud.). Üks-ühele: õpilane kirjutab, sina loed iga rea põhjuse ja õpilane ütleb tagajärje suuliselt enne kirjutamist.'),
      retire('058_d_news', V5_CUT),
    ],
    practice: [
      station(B.notice('058_d_notice', 'Märka: põhjus ja tagajärg', [
        'Uudisest: **tugeva tuule tõttu** murdusid puud · tee oli suletud, **seepärast** jäid bussid hiljaks · parandamine võtab aega, **sest** teed on kinni · avage ust harva, **et** toit püsiks külm (eesmärk → **et**)',
        'Põhjus + lause: **sest** / **kuna**: **Kuna** tee oli kinni, **jäi** buss hiljaks. (pärast kuna-lauset tegusõna kohe)',
        'Põhjus + omastav: **tugeva tuule tõttu** · **tormi pärast** (omastav + tõttu / pärast)',
        'Tagajärg: **seepärast** / **seetõttu** + tegusõna kohe: …, seepärast **jäid** bussid hiljaks. · **nii et** + tavaline sõnajärg: …, nii et toit läks halvaks.',
      ], 'full'), 3, 15),
      tag(purpose(why(B.gaps('058_p_forms', 'Põhjus või tagajärg?', 'Kirjuta lünka: tõttu, sest, kuna, seepärast või nii et. Sõna sulgudes pane omastavasse.', [
        'Puud murdusid [tugeva tuule] [tõttu|pärast] (tugev tuul).',
        '[Kuna] tee oli kinni, jäid bussid hiljaks.',
        'Teel lebas kuusk, [seepärast|seetõttu] oli tee kaks tundi suletud.',
        'Elektrit ei olnud 30 tundi, [nii et] toit läks halvaks.',
        'Parandamine võtab aega, [sest|kuna] paljud teed on veel kinni.',
        'Praamid ei sõitnud öösel [tormi] [tõttu|pärast] (torm).',
        'Pump läks katki, [seepärast|seetõttu] ostsime uue.',
        'Avasime külmiku ust harva, [nii et] toit püsis kauem külm.',
      ], '', 'full', 'g_notice'), [
        'Põhjus on nimisõna → omastav + tõttu: tugeva tuule tõttu.',
        'Põhjus lause alguses → kuna (sest ei alusta lauset); pärast kuna-lauset tegusõna kohe: jäid.',
        'Tagajärg ja tegusõna kohe (oli tee) → seepärast / seetõttu.',
        'Tagajärg ja tavaline sõnajärg (toit läks) → nii et.',
        'Põhjus on terve lause (teed on kinni) → sest või kuna.',
        'Põhjus on nimisõna → omastav + tõttu: tormi tõttu.',
        'Tagajärg ja tegusõna kohe (ostsime) → seepärast / seetõttu.',
        'Tagajärg, tavaline sõnajärg (toit püsis) → nii et.',
      ]), 'Kaheksa lauset näitavad, kas sa valid õige sidesõna.'), { task: 'G13' }),
      tag(purpose(half(rows(B.writing('058_t_helgi', 'Kirjuta terved laused.', 'Sõber ei olnud öösel Eestis. Kirjuta talle 6–8 lauset: mis tormis juhtus ja miks. Igas lauses põhjus või tagajärg.', [6, 8]), 8)), 'Neid lauseid kasutad tunni lõpus kõnes.'), { task: 'W12' }),
      teach(pron(B.tip('058_p_pron', 'Hääldusnurk: välted (5 min)', [
        'Kuula ja ütle järele. Kolm pikkust muudavad tähendust: sada (100) – saada (получить) – saada! (отправь!).',
        'Teine ja kolmas välde: linna (города) – linna (в город) · kooli (школы) – kooli (в школу).',
        '„Tugeva tuule tõttu murdusid puud.” · „Õnneks keegi viga ei saanud.”',
        'Paaris: A ütleb ühe sõna, B näitab, kas see oli lühike, pikk või ülipikk. Siis vahetage.',
      ], 'half'), 'välted'),
      'Hääldusnurk (≈ 5 min), välted. Eesti keeles on kolm pikkust ja need muudavad tähendust; vene keelt rääkija teeb täishääliku sageli liiga lühikeseks (tule tuule asemel). 1) Ütle iga paar kaks korda, õpilane kordab; 2) laused aeglaselt, siis tavalise kiirusega; 3) paaris näitab B käega lühike / pikk / ülipikk. Märgi üks sõna, mida õpilane hääldas valesti.'),
      retire('058_d_fix', V5_DRILL),
      retire('058_p_cloze', V5_CUT),
      retire('058_p_fence', V5_CUT),
    ],
    transfer: [
      station(teach(tag(purpose(aid(B.phoneCards('058_t_call', 'Kõne kindlustusse: toit ja pump', 'Vaata kahjuteadet. A on klient ja helistab, B on klienditeenindaja. Siis vahetage rollid.',
        `Torm murdis teie suvekodu juures elektriliini. Kindlustus maksab kuuri katuse eest, aga toidu ja pumba eest mitte: „see ei ole tormi kahju”.\n${aidLines(['Tormi tõttu ei olnud elektrit 30 tundi, seepärast …', 'Lepingus on kirjas, et …, nii et …', 'Kas me saame kokku leppida, et …?'], 'paku ise lahendus ja tähtaeg (Ma saadan … kuni …) ning küsi, kuidas otsusest teada saad.')}`,
        ['Klient', [
          'Kahju number KK-2318: elektrit ei olnud 30 tundi.',
          'Lepingus on kirjas: kui elektrit ei ole üle 24 tunni, hüvitab kindlustus kahju.',
          'Sinu eesmärk: kindlustus hüvitab ka toidu ja pumba või teeb uue otsuse. Lepi kokku kuupäev.',
          'Sul on fotod, aga elektriku kirja ei ole.',
        ]], ['Klienditeenindaja', [
          'Otsus tehti ainult tormi kirjelduse järgi.',
          'Uue otsuse jaoks on vaja elektrifirma teadet: kui kaua elektrit ei olnud.',
          'Pumba kohta on vaja elektriku kirja.',
          'Tavaliselt võtab see 10 tööpäeva.',
        ]], [120, 240]), ['Tormi tõttu ei olnud elektrit 30 tundi, seepärast …', 'Lepingus on kirjas, et …, nii et …', 'Kas me saame kokku leppida, et …?'], 'paku ise lahendus ja tähtaeg (Ma saadan … kuni …) ning küsi, kuidas otsusest teada saad.', 'phone'), 'Kindlustus ja klient lepivad lõpus kokku.'), { task: 'S04', main: true, level: 4 }),
      'Telefonikõne nagu Harno B1 rääkimise 2. osas. Üks-ühele: sina oled klienditeenindaja. Varjatud info: otsuse tegi kindlustuse töötaja ainult tormi kirjelduse järgi; elektrifirma teade on internetis olemas ja sobib tõendiks; kui klient põhjendab, saab otsuse üle vaadata 3 tööpäevaga. Takistused (ükshaaval, oota õpilase reaktsiooni): 1) „Kas teil on elektriku kiri pumba kohta?” — õpilasel seda ei ole; 2) „Toidu eest võime maksta, pumba eest mitte.”; 3) „Kahjuteade tuli liiga hilja, tähtaeg oli 3 päeva.” — teade saadeti järgmisel hommikul, õpilane peab viisakalt vastu vaidlema. Õnnestunud, kui õpilane seletab põhjuse ja tagajärje (vähemalt kolm sidet: tormi tõttu, kuna, seepärast, nii et), vaidleb viisakalt vastu ja kordab kokkuleppe üle (mida, kuhu ja mis päevaks saata). Teine katse ilma fraasideta: järgmine ülesanne. Abikaart on kaardi lõpus: kata see alguses kinni. Edukriteeriumid (samad mis enesekontrollis): 1) teenindaja teab, mis juhtus ja mida klient soovib; 2) vähemalt kolm põhjuse ja tagajärje sidet; 3) kokkulepe on üle korratud (mida, kuhu, mis päevaks).'), 4, 25, { final: 'complain' }),
      teach(tag(purpose(B.speaking('058_t_own', 'Sinu lugu: torm või elektrikatkestus.', 'Räägi paarilisele 90–120 sekundit ilma fraasideta. Paariline küsib lõpus ühe küsimuse.', [
        'Millal ilm või elektrikatkestus sinu plaane muutis?',
        'Mis oli põhjus ja millised olid tagajärjed? Kas see oli sarnane uudise tormiga?',
        'Kes aitas ja mida sa järgmisel korral teisiti teed?',
      ], [90, 120]), 'Räägid oma loo põhjuse ja tagajärjega: nii saab kuulaja aru, mis juhtus ja miks.'), { task: 'S06', level: 4, fluency: true }),
      'Üks-ühele: õpilane räägib, sina küsid ühe lisaküsimuse („Kas sa olid selleks valmis?”). Õnnestunud, kui loos on vähemalt kaks põhjuse ja tagajärje sidet ja selge järjekord.'),
      teach(exitCheck(tag(purpose(B.speaking('058_t_say', 'Väljumine: miks kahju tuleb hüvitada?', 'Ütle 30 sekundiga kindlustusele: mis juhtus, miks ja mida sa palud.', [
        'Mis tormi tõttu juhtus ja mida kindlustus peaks hüvitama?',
      ], [20, 40]), 'Õpetaja kuuleb, kas põhjus ja tagajärg on selged.'), { task: 'S02', level: 3 })),
      'Väljumine (v6, ≈ 3 min): 30 sekundit ilma kaardita. Õnnestunud, kui õpilane ütleb ühe põhjuse (tormi tõttu / kuna …, tegusõna kohe), ühe tagajärje (seepärast + tegusõna / nii et) ja ühe selge palve.'),
      hide(tag(exitCheck(why(purpose(B.gaps('058_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta lünka sobiv sõna: tõttu, sest, kuna, seepärast või nii et. Kui sulgudes on sõna, pane see omastavasse.', [
        'Tugeva [vihma] [tõttu|pärast] jäi õuekontsert ära (vihm).',
        'Praam ei sõitnud, [seepärast|seetõttu] jäime saarele veel üheks ööks.',
        'Pump ei töötanud, [nii et] keldris oli hommikul vesi.',
      ], '', 'full', 'g_vocab'), 'Kolm lauset näitavad, kas põhjus ja tagajärg on käes.'), ['Põhjus on nimisõna → omastav + tõttu: vihma tõttu.', 'Tagajärg ja tegusõna kohe (jäime) → seepärast.', 'Tagajärg ja tavaline sõnajärg (keldris oli) → nii et.'])), {}), V6_CUT),
      teach(selfCheck('058_t_self', ['Teenindaja teab, mis juhtus ja mida ma soovin.', 'Ütlen põhjuse ja tagajärje: tormi tõttu, kuna, seepärast, nii et.', 'Kordan kokkuleppe üle: mida, kuhu, mis päevaks.'], 'Kahju selgitatud'),
        'Enesekontroll (v6): samad kolm kriteeriumi mis põhiülesandel, igaüks 0–1–2; õpilane kirjutab ühe oma lause kõnest tõendiks.'),
      tag(homeTask(purpose(B.writing('058_t_home', 'Kodus: e-kiri kindlustusele.', 'Kirjuta kindlustusele 7–9 lauset ja saada 1-minutiline häälsõnum. Siis Harjuta → moodul 12.', [7, 9]), 'Kindlustus näeb kirjast põhjust ja soovi.')), { task: 'W13' }),
      retire('058_t_damage', V5_CUT),
      retire('058_t_sit', V5_CUT),
      retire('058_t_phrases', V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 059 debate: 300 euros for the courtyard (opinion, verb government)
  'a2b1-059': {
    title: 'Mida 300 euroga teha?',
    phases: grammar('Keel: Minu arvates … , sest … Näiteks … · nõustun ettepanekuga · loobume lilledest · osalen talgupäeval'),
    format: 'debate',
    topic: 'neighbours',
    canDo: 'Ma loen naabrite arvamusi, ütlen oma arvamuse koos põhjuse ja näitega (nõustun, loobume, osalen) ja lepin koosolekul kokku, mida meie hoovis 300 euroga teha.',
    teacherPage: {
      goal: 'Ученик читает мнения соседей и сам высказывает мнение по модели «мнение + причина + пример» (nõustuma millega, loobuma millest), договаривается о плане на 300 евро.',
      core: [1, 2, 4], alt: 3,
      short: 'Пункт 1 → форум дома (3 предложения соседей, 8 вопросов), в паре таблица «мнение — причина — пример» → пункт 4: собрание по картинке «Kolm ettepanekut» (Harno S1b) со скрытой информацией. Пункт 3 — дома в «Harjuta».',
      hook: '«Mis sulle sinu maja hoovis või tänaval meeldib ja mis mitte?» Сначала ответьте сами (2–3 предложения), потом ученик. Вопрос из урока 58 без записей: одно предложение с tõttu или seepärast.',
      plan: [
        '0–8: пункт 1 — что нравится и не нравится у дома; одно предложение с tõttu / seepärast (повторение урока 58)',
        '8–25: пункт 2 — слова, форум дома «Kase 12: 300 eurot hoovi jaoks» (≈ 200 слов), 8 вопросов, в паре письменно таблица «Arvamus — Põhjus — Näide», устно 3 вопроса',
        '25–40: пункт 3 — заметить → правило (Minu arvates / Ma arvan, et / Mulle tundub, et + sest + Näiteks; nõustuma millega, loobuma millest, osalema millel, hoolitsema mille eest) → 8 форм → своё предложение для форума 8–11 предложений → уголок произношения: интонация (5 мин)',
        '40–65: пункт 4 — собрание жильцов по картинке «Kolm ettepanekut» (Harno S1b): один план в пределах 300 евро; у соседа скрытая информация; вторая попытка без фраз — свой дом, улица или работа (в той же карточке)',
        '65–72: выход (v6): 30 секунд — что решили и почему; самопроверка по трём критериям; домашнее задание (ответы как на экзамене, запись 90–120 с, «Minu eesti keele võrgustik» — ERR, Harjuta)',
        'Kui aega jääb (10 мин, только в плане учителя): ученик рассказывает, как соседи договариваются у него на родине и есть ли там talgud',
        '72–90: запас',
      ],
      sources: 'Форум (пункт 2) и картинка «Kolm ettepanekut» — учебные, дом, соседи и цены выдуманы; проверять не нужно (владелец 2026-11-25).',
      groups: 'Пункт 4 в паре: A и B — соседи, каждый сначала выбирает своё предложение (не показывает), потом договариваются; потом своя тема. Один на один вы — сосед со скрытой информацией.',
      errors: [
        '«Ma olen nõus sinu ettepanekust» вместо «… ettepanekuga» (nõus olema / nõustuma millega).',
        '«loobuma ühekordsed kotid» вместо «loobuma ühekordsetest kottidest» (loobuma millest).',
        '«osalema talgupäevale» вместо «osalema talgupäeval» (osalema millel).',
        '«Minu arvamus on, et …» — правильно, но тяжело; лучше «Minu arvates …» / «Ma arvan, et …».',
      ],
      notes: [
        'Собрание — продукт урока: у каждого мнение, причина и пример, реакция на чужое мнение и один план в пределах бюджета.',
        'Обратная связь, 2 цели: падеж после nõustuma / loobuma / osalema и модель «мнение + причина + пример». Сначала подсказка, рекаст только если не исправил сам.',
      ],
    },
    discover: [
      station(teach(tag(purpose(half(B.speaking('059_d_board', 'Mis sinu kodu ümber on hästi?', 'Vasta paarilisele kahe-kolme lausega. Siis vahetage: paariline räägib, sina küsid.', [
        'Mis sulle sinu maja hoovis või tänaval meeldib ja mis mitte?',
        'Ütle ilma märkmeteta üks lause eelmisest tunnist: mis juhtus tormi tõttu?',
      ], [70, 90])), 'Sinu kodu on tänase tunni algus: lõpus lepid naabritega kokku, mida hoovis teha.'), { task: 'S11', fluency: true }),
      'Üks-ühele: räägi kõigepealt oma kodu ümbrusest (2–3 lauset), siis küsi õpilaselt üks lisaküsimus („Mida sa muudaksid?”). Ära paranda.'), 1, 8),
      station(review(tag(half(B.vocab('059_d_vocab', 'Tunni sõnad.', ['ettepanek — предложение', 'arvamus — мнение', 'kokkulepe — договорённость', 'eelarve — бюджет', 'keskkond — окружающая среда', 'talgud — толока', 'nõustuma millega — соглашаться с чем', 'loobuma millest — отказываться от чего', 'osalema millel — участвовать в чём', 'hoolima millest — дорожить чем, быть неравнодушным к чему'], '2')), { topic: ['talgud', 'korteriühistu', 'hoov', 'kompost', 'rattahoidja', 'jagamisriiul'] }), ['ruum', 'lahendus', 'tasub']), 2, 17),
      tag(purpose(why(ownText(B.reading('059_d_forum', 'Maja foorum.', 'Loe teksti. Vasta igale küsimusele 1–5 sõnaga.', 'Kase 12: 300 eurot hoovi jaoks', [
        'Juhatus: Head naabrid! Meie korteriühistul on suveks 300 eurot hoovi jaoks ja üks talgupäev. Kirjutage oma ettepanek siia reedeni.',
        '',
        'Leida, 3. korter: Minu arvates on kõige parem kompostikast ja kaks peenart. See maksab umbes 120 eurot. Biojäätmeid peab nüüd niikuinii eraldi koguma ja kompostist saame peenardele mulda. Näiteks naabermajas kasvatavad lapsed juba tomateid ja maasikaid. Mina hoolitsen peenarde eest.',
        '',
        'Joosep, 12. korter: Ma ei ole päris nõus. Kompost võib suvel haiseda. Ma arvan, et vaja on rattahoidjat, sest praegu seisavad rattad trepikojas, seal ei ole ruumi ja keegi ei pääse mööda. Näiteks eile kukkus üks laps trepikojas ratta otsa. Rattahoidja maksab 250 eurot. Kui raha jääb puudu, võiksime loobuda uutest lilledest.',
        '',
        'Tiina, 7. korter: Mulle tundub, et me unustame vanemad naabrid. Hoovis ei ole pinke. Kaks pinki maksavad 180 eurot ja neile tasub raha kulutada. Näiteks proua Kask on 85-aastane ega saa kaua seista. Talgupäeval osalen hea meelega, aga raskeid asju ma tõsta ei saa.',
        '',
        'Juhatus: Aitäh! Arutame kõiki ettepanekuid koosolekul neljapäeval kell 18.',
      ], [
        ['Kui palju raha on korteriühistul hoovi jaoks?', '300 eurot|kolmsada eurot|300'],
        ['Miks tahab Leida kompostikasti?', 'biojäätmeid peab eraldi koguma|kompostist saab peenardele mulda|kompostist saab mulda'],
        ['Millise näite toob Leida naabermajast?', 'lapsed kasvatavad tomateid ja maasikaid|lapsed kasvatavad tomateid|seal kasvatatakse tomateid ja maasikaid'],
        ['Miks ei ole Joosep Leidaga päris nõus?', 'kompost võib suvel haiseda|kompost haiseb'],
        ['Miks on Joosepi arvates vaja rattahoidjat?', 'rattad seisavad trepikojas|keegi ei pääse mööda|rattad on trepikojas'],
        ['Millest võiks Joosepi arvates loobuda?', 'uutest lilledest|lilledest'],
        ['Kelle peale mõtleb Tiina?', 'vanemate naabrite peale|vanemad naabrid|vanemate naabrite'],
        ['Kui palju maksavad kompostikast ja pingid kokku?', '300 eurot|kolmsada eurot|300'],
      ])), [
        'Juhatus: „Meie korteriühistul on suveks 300 eurot hoovi jaoks”.',
        'Leida: „Biojäätmeid peab nüüd niikuinii eraldi koguma ja kompostist saame peenardele mulda.”',
        'Leida: „Näiteks naabermajas kasvatavad lapsed juba tomateid ja maasikaid.”',
        'Joosep: „Kompost võib suvel haiseda.”',
        'Joosep: „praegu seisavad rattad trepikojas, seal ei ole ruumi ja keegi ei pääse mööda”.',
        'Joosep: „võiksime loobuda uutest lilledest”.',
        'Tiina: „me unustame vanemad naabrid”.',
        '120 eurot + 180 eurot = 300 eurot.',
      ]), 'Enne kui sa koosolekul räägid, loed, mida naabrid pakuvad, miks ja milliste näidetega.'), { task: 'R12', voice: 'forum' }),
      teach(tag(purpose(B.table('059_d_find', 'Paaris: arvamus, põhjus, näide.', 'Kirjutage iga naabri kohta: mida ta tahab, miks ja mis näite ta toob. Viimasesse ritta teie ettepanek.', 'Kes?, Arvamus, Põhjus, Näide', [
        'Leida |  |  | ',
        'Joosep |  |  | ',
        'Tiina |  |  | ',
        'Meie |  |  | ',
      ], 'g_read'), 'Nii on hea arvamus üles ehitatud.'), { task: 'R11' }),
      'Paarid kirjutavad koos 6–8 minutit. Viimases reas peavad nad ise kokku leppima ühe ettepaneku koos põhjuse ja näitega. Üks-ühele: õpilane kirjutab kolm rida, viimase rea mõtlete koos välja.'),
      teach(tag(purpose(B.speaking('059_d_ask', 'Kellega sa nõustud? Küsi paariliselt.', 'Küsi paariliselt foorumi järgi. B vastab terve lausega: arvamus, põhjus ja näide. Siis vahetage.', [
        'Kelle ettepanekuga sa nõustud ja miks?',
        'Millest võiks teie hoovis loobuda?',
        'Mis on sinu oma ettepanek? Too üks näide.',
      ], [90, 120], '', 'g_read'), 'Ütled foorumi järgi, kellega nõustud ja miks, ning tood näite.'), { task: 'S03', fluency: true }),
      'Üks-ühele: sina küsid kaks küsimust, siis küsib õpilane sinult kaks. Teisel ringil ütled sa ühe vea („Joosep tahab kompostikasti”) ja õpilane parandab sind foorumi järgi.'),
      retire('059_d_radio', V5_CUT),
    ],
    practice: [
      station(B.notice('059_d_notice', 'Märka: arvamus, põhjus, näide', [
        'Arvamus + põhjus + näide: Minu arvates … , sest … Näiteks … · Mulle tundub, et … · Ma ei ole päris kindel, kas …',
        'Tegusõna küsib käänet: nõustuma millega? → **-ga** · loobuma millest? → **-st** · osalema millel? → **-l** · hoolima millest? → **-st** · hoolitsema mille eest? → omastav + eest',
        'Vene keeles: согласиться с предложением → nõustuma ettepanekuga · отказаться от цветов → loobuma lilledest · участвовать в толоке → osalema talgutel.',
      ], 'full'), 3, 15),
      tag(purpose(why(B.wordforms('059_d_verbs', 'Laused koosolekuks.', 'Pane sõna sulgudes oleva küsimuse järgi õigesse vormi.', [
        ['see ettepanek', 'Ma ei ole päris nõus … (millega?)', 'selle ettepanekuga'],
        ['uued lilled', 'Kui raha jääb puudu, võiksime loobuda … (millest?)', 'uutest lilledest'],
        ['laupäevane talgupäev', 'Kas sa osaled ka … (millel?)', 'laupäevasel talgupäeval'],
        ['meie ühine hoov', 'Me kõik peaksime rohkem hoolima … (millest?)', 'meie ühisest hoovist'],
        ['peenrad', 'Leida hoolitseb … eest. (mille eest?)', 'peenarde'],
        ['prügikastide lõhn', 'Naabrid kaebasid juba kevadel … üle. (mille üle?)', 'prügikastide lõhna'],
        ['Joosepi mõte', 'Kas sa nõustud … ? (millega?)', 'Joosepi mõttega'],
        ['ühekordsed kotid', 'Meie maja on juba loobunud … (millest?)', 'ühekordsetest kottidest'],
      ], 'full', 'g_notice'), [
        'nõus olema millega → -ga: selle ettepanekuga.',
        'loobuma millest → -st: uutest lilledest.',
        'osalema millel → -l: laupäevasel talgupäeval.',
        'hoolima millest → -st: meie ühisest hoovist.',
        'hoolitsema mille eest → omastav: peenarde.',
        'kaebama mille üle → omastav: lõhna.',
        'nõustuma millega → -ga: Joosepi mõttega.',
        'loobuma millest → -st: ühekordsetest kottidest.',
      ]), 'Kontrolli, et iga sõna saaks õige lõpu, siis saavad naabrid sinust kohe aru.'), { task: 'G08' }),
      tag(purpose(half(rows(B.writing('059_p_sent', 'Kirjuta terved laused: minu ettepanek.', 'Kirjuta foorumisse 8–11 lauset: mida pakud, miks, üks näide, mida ise teed. Kasuta kahte tegusõna kastist.', [8, 11]), 5)), 'Naabrid loevad sinu ettepanekut enne koosolekut.'), { task: 'W08' }),
      teach(pron(B.tip('059_p_pron', 'Hääldusnurk: intonatsioon (5 min)', [
        'Kuula õpetajat ja ütle järele. Arvamus: hääl langeb lõpus. „Minu arvates on pingid kõige tähtsamad.”',
        'Kahtlus: hääl jääb üles ja on pehme. „Ma ei ole päris kindel, kas kompost on hea mõte …”',
        'Küsimus küsisõnaga: hääl langeb. „Kes peenraid suvel kastab?” · Jah-ei-küsimus: „Kas sa oled nõus?”',
        'Paaris: A ütleb lause kolmel viisil (kindel, kahtlev, küsiv), B arvab, milline see oli.',
      ], 'half'), 'intonatsioon'),
      'Hääldusnurk (≈ 5 min), intonatsioon. Eesti lause lõpus hääl tavaliselt langeb, ka küsimuses küsisõnaga ja kas-küsimuses (vene keeles tõuseb). 1) Loe laused, õpilane kordab; 2) sama lause kolm moodi: kindel, kahtlev, küsiv; 3) paaris arvavad nad teineteise tooni. Märgi, kas õpilane tõstis häält kas-küsimuse lõpus (ei pea).'),
      retire('059_p_sort', V5_DRILL),
      retire('059_p_know', V5_CUT),
      retire('059_p_rules', V5_DRILL),
      retire('059_p_invite', V5_CUT),
    ],
    transfer: [
      station(teach(tag(purpose(aid(B.ideaCard('059_t_meeting', 'Koosolek: mida 300 euroga teha?', 'Vaata pilti. A ja B on naabrid: arvamus, põhjus, näide. Lõpus üks plaan 300 euro piires.',
        'Kase 12 korteriühistul on hoovi jaoks 300 eurot ja üks talgupäev. Kõike korraga osta ei saa.',
        ['kompostikast ja kaks peenart (120 €)', 'rattahoidja (250 €)', 'kaks pinki (180 €)', 'jagamisriiul trepikotta (40 €)', 'talgupäeval kõik ise: oksad, aed, liivakast (0 €)'],
        `üks lahendus, mis mahub 300 eurosse, ja kes mida teeb. Teine ring ilma fraasideta: teie oma maja, tänav või töökoht.\n${aidLines(['Minu arvates on kõige tähtsam …, sest … Näiteks …', 'Ma ei ole päris kindel, kas …', 'Lepime kokku, et … ja … hoolitseb … eest.'], 'arvuta, kui palju raha jääb üle, ja paku, mida sellega teha.')}`, [120, 240]), ['Minu arvates on kõige tähtsam …, sest … Näiteks …', 'Ma ei ole päris kindel, kas …', 'Lepime kokku, et … ja … hoolitseb … eest.'], 'arvuta, kui palju raha jääb üle, ja paku, mida sellega teha.', 'debate'), 'Naabrid lepivad koosolekul kokku ühe plaani.'), { task: 'S03', harno: 'S1b', main: true, level: 4 }),
      'Kokkulepe ideekaardiga nagu Harno B1 rääkimise 1b osas (~4 min). Üks-ühele: sina oled naaber. Varjatud info: sul on raske kõndida ja sa tahad õues istuda, seepärast eelistad pinke; sinu lapselaps sõidab iga päev rattaga kooli; talgupäeval saad aidata ainult lillede istutamisega. Takistused (ükshaaval, oota õpilase reaktsiooni): 1) „Kompost toob rotid hoovi.”; 2) kui õpilase plaan ületab 300 eurot: „Aga see on ju rohkem kui meie raha!”; 3) „Kes peenraid suvel kastab?” Õnnestunud, kui üks plaan mahub 300 eurosse, mõlema soov on arvesse võetud, õpilane ütleb arvamuse, põhjuse ja näite ning kordab kokkuleppe üle (mida, kui palju maksab, kes teeb). Teine katse ilma fraasideta (lehel „Siis teie oma maja”): kumbki pakub midagi oma maja, tänava või töökoha jaoks; teine kahtleb ühe korra („Ma ei ole päris kindel, kas see on vajalik.”) ja te lepite kokku. Abikaart on kaardi lõpus: kata see alguses kinni. Edukriteeriumid (samad mis enesekontrollis): 1) arvamus + põhjus + näide; 2) õige kääne tegusõna järel (nõustun ettepanekuga, loobume …-st, osalen …-l); 3) üks plaan, mis mahub eelarvesse, ja kes mida teeb.'), 4, 25, { final: 'negotiate' }),
      teach(exitCheck(tag(purpose(B.speaking('059_t_say', 'Väljumine: meie otsus', 'Ütle 30 sekundiga naabrile, kes koosolekul ei olnud: mida te otsustasite ja miks.', [
        'Mida te 300 euroga teete ja miks just seda?',
      ], [20, 40]), 'Õpetaja kuuleb arvamust, põhjust ja näidet.'), { task: 'S02', level: 3 })),
      'Väljumine (v6, ≈ 3 min): 30 sekundit ilma kaardita. Õnnestunud, kui õpilane ütleb otsuse (Lepime kokku, et …), ühe põhjuse (sest …), ühe näite (Näiteks …) ja ühe tegusõna õige käändega (loobusime …-st, nõustusime …-ga).'),
      hide(tag(exitCheck(why(purpose(B.gaps('059_t_exit', 'Kontrolli end: kolm lauset.', 'Kirjuta sulgudes olev sõna õiges vormis.', [
        'Ma olen sinu [ettepanekuga] nõus, sest pingid on vajalikud (ettepanek).',
        'Kui raha jääb puudu, loobume [rattahoidjast] (rattahoidja).',
        'Laupäeval osalen ka mina [talgupäeval] (talgupäev).',
      ], '', 'full', 'g_vocab'), 'Kolm lauset koosolekult: kas tegusõna ja õige lõpp on käes?'), ['nõus millega → -ga: ettepanekuga.', 'loobuma millest → -st: rattahoidjast.', 'osalema millel → -l: talgupäeval.'])), {}), V6_CUT),
      teach(selfCheck('059_t_self', ['Ütlen arvamuse, põhjuse ja näite: Minu arvates …, sest … Näiteks …', 'Kasutan õiget käänet: nõustun ettepanekuga, loobume lilledest, osalen talgupäeval.', 'Meil on üks plaan, mis mahub eelarvesse, ja kes mida teeb.'], 'Plaan kokku lepitud'),
        'Enesekontroll (v6): samad kolm kriteeriumi mis põhiülesandel, igaüks 0–1–2; õpilane kirjutab ühe oma lause koosolekult tõendiks.'),
      tag(homeTask(purpose(B.speaking('059_t_rec', 'Kodus: vasta nagu eksamil.', 'Vasta igale küsimusele 2–3 lausega. Salvesta kokku 90–120 sekundit.', [
        'Mida võiks muuta sinu maja hoovis, tänaval või töökohas?',
        'Miks see on sinu arvates vajalik?',
        'Too üks näide: keda see aitab?',
        'Kas su naabrid on sellega nõus? Miks?',
        'Kas talgud on sinu arvates hea mõte? Miks?',
        'Mida saab üks pere teha, et keskkonda hoida?',
      ], [90, 120]), 'Nii küsib eksamineerija: arvamus, põhjus, näide.')), { task: 'S15', fluency: true }),
      networkLog(homeCard('059_t_homework', ['1. Kirjuta koosoleku kokkulepe üles: mida ostate, kui palju see maksab ja kes mida teeb.', `2. Vasta eksami küsimustele ja salvesta (ülesanne üleval). ${NO_RECORDING}`, '3. Minu eesti keele võrgustik: loe ERR-i uudistest (https://www.err.ee) üks lugu ilmast, loodusest või oma linnast. Kirjuta kolm rida: pealkiri, üks uus sõna, sinu arvamus ühe lausega.', `4. ${HARJUTA_HOME}`]), 'ERR uudised, https://www.err.ee'),
      retire('059_t_ideas', V5_CUT),
    ],
  },

  // ---------------------------------------------------------------- 060 Mock 1 (B1_ASSESSMENT_SPINE §3.1–3.2): two sittings, 4 × 25
  'a2b1-060': {
    title: 'Proovieksam 1: Harno B1',
    phases: mockSheets('Proovieksam 1'),
    format: 'exam',
    assessment: true,
    canDo: 'Ma sooritan esimese täispika proovieksami Harno B1 vormis ajapiiranguga: kirjutan, kuulan ja räägin tunnis ning loen kodus; kontrollpunkt on 60 % igas osas.',
    discover: [
      // ---- Kirjutamine (35 min, 20 p): W1b a note ≈ 50 words + W2a a story on a title ≈ 100 words
      teach(B.examPart('060_t_wpart', 'W', { part: 'Kirjutamine', minutes: 35, points: 20, tasks: 2, target: 60, note: `Proovieksam 1, 1. osa tunnis: kirjutamine 35 min, kuulamine 35 min, rääkimine umbes 15 min. Lugemise (50 min) teed kodus. Kirjutage ilma sõnaraamatuta: esimene ülesanne 8, teine 12 punkti. Ükski osa ei tohi olla 0 punkti. ${MOCK_THRESHOLDS}` }),
        `Proovieksam 1 (B1_ASSESSMENT_SPINE §3.1–3.2): kursuse esimene täispikk proov, Harno B1 suurus. Kaks istumist. 1. istumine tunnis: kirjutamine 35 → kuulamine 35 → rääkimine ≈ 15 = 85 min. 2. istumine kodus: lugemine 50 min kolme päeva jooksul ja enne järgmist tundi, ilma sõnaraamatuta (suletud vastused hinnatakse automaatselt). Hindamine 4 × 25: ${SCALE} Kontrollpunkt 60 % igas osas (COURSE_FINAL_SHAPE_B1 §6.5); igas osas ≥ 70 % → võib registreeruda Harno eksamile. Tundmatu materjal: ükski tekst ei olnud tunnis; teemad ei ole ilm, loodus ega keskkond (moodul 12), raha, poed ja teenused (moodul 11), reisimine (moodul 10) ega töö (moodul 9) — siin on huviringid, tervis, kool, kodu ja vaba aeg; kursuse tegelasi ei ole; kõneleja nime ei ole sünteesitud lauses. Kordamine: küsimused, mille selgituses on „(kordamine: moodul N)”, kokku 19 / 63 suletud küsimusest ≈ 30 %. Rühmas: paarid räägivad õpetajaga, teised kirjutavad samal ajal.`),
      teach(tag(B.examWriting('060_t_w1', 'Kirjutamine 1. Teade koorijuhile.', 'Kirjutage koorijuhile teade umbes 50 sõnaga. Käsitlege kõiki nelja punkti.', 'teade', {
        situation: 'Te laulate kultuurimaja kooris. Järgmisel neljapäeval te proovi tulla ei saa.',
        points: ['miks te proovi ei tule', 'kes toob teie asemel noodid', 'mida te kodus ise harjutate', 'kuidas teiega ühendust saab'],
        words: [40, 60],
      }), { harno: 'W1b', task: 'W02' }),
        `Kirjutamine 1 (Harno W1b, teade, ≈ 12 min). ${LEVELS_W1} Pöördumine: koorijuhile teie või sina — mõlemad sobivad, aga ühtemoodi. Piiripealne näide (5/8): „Tere Anne! Neljapäeval ma ei saa tulla proovis, sest mul on haige laps. Noodid toob Marina. Minu telefon on 5123 4567. Aitäh, Olga” (≈ 30 sõna): punkt „mida kodus harjutate” puudub (sisu 3/4); keel ja vorm 2/4 — vead: tulla proovis → proovi tulla, Tere Anne → Tere, Anne; pikkus alla 40 sõna.`),
      B.rubricW1('060_t_rw1', ['miks proovi ei tule', 'kes toob noodid', 'mida kodus harjutate', 'kuidas ühendust saab']),
      teach(tag(B.examWriting('060_t_w2', 'Kirjutamine 2. Jutt.', 'Kirjutage jutt umbes 100 sõnaga. Pealkiri on antud. Käsitlege kõiki nelja punkti.', 'jutt', {
        situation: 'Pealkiri: „Ootamatu külaline”. Jutustage lugu oma elust või mõelge lugu välja.',
        points: ['kes tuli, kuhu ja millal', 'mida te just siis tegite ja kuidas te end tundsite', 'mis edasi juhtus', 'kuidas lugu lõppes ja mida te sellest arvate'],
        words: [90, 110],
      }), { harno: 'W2a', task: 'W05' }),
        `Kirjutamine 2 (Harno W2a, jutt pealkirja järgi, ≈ 23 min). See on spine §5.2 W2a näidiskomplekti ülesanne (sama komplekt sobib kontrollile 25). ${LEVELS_W2} Piiripealne näide (7/12): kõik punktid olemas, aga lõpp ainult nimetatud (2); laused eraldi, sidesõnad ainult ja, aga, siis (2); sõnavara lihtne ja korduv (2); vead käändes ja sõnajärjes, üks lause ilma tegusõnata (1). Kindel (9/12): algus, pööre ja lõpp (3); neli eri sidesõna (2); „väga, hea” korduvad (2); kaks käändeviga (2). Väga hea (11–12/12): lisaks ≥ 5 eri sidesõna ja B1 väljendid (olin täiesti üllatunud, lõpuks läks kõik hästi). Näidiseid kontrollib veel emakeelne toimetaja (spine §9).`),
      B.rubricW2('060_t_rw2'),
      // ---- Kuulamine (35 min, 30 p): L1 7 clips · L2 radio monologue · L3a phone dialogue · L4 interview; each text twice
      teach(B.examPart('060_p_lpart', 'L', { part: 'Kuulamine', minutes: 35, points: 30, tasks: 4, target: 60, note: 'Neli ülesannet, 30 punkti. Iga tekst kõlab kaks korda; enne kuulamist lugege küsimused läbi. Kontrollpunkt 60 %: vähemalt 18 punkti. Ükski osa ei tohi olla 0 punkti.' }),
        'Kuulamine (≈ 35 min): L1 7 lühiteksti (7 p), L2 raadiolugu (6 p), L3a telefonikõne (8 p), L4 intervjuu (9 p). Kõik helifailid on lukus: kaks korda, mitte rohkem. Enne iga ülesannet 30–60 sekundit küsimuste lugemiseks.'),
      teach(tag(why(ownText(locked(B.examListen('060_p_clips', 'Kuulamine 1. Lühikesed tekstid.', 'Kuulake seitset lühikest teksti. Iga tekst kõlab kaks korda. Märkige iga teksti juurde õige vastus.', 'choice', [
        'Esimene tekst. Head lugejad! Linnaraamatukogu on järgmisel nädalal remondi tõttu esmaspäevast kolmapäevani suletud. Alates neljapäevast töötame nagu tavaliselt. Laenatud raamatud võite sel ajal jätta tagastuskasti maja ees.',
        'Teine tekst. Tere! Siin perearstikeskus. Teie gripivaktsiini aeg on reedel kell kümme, mitte kell üheksa, nagu varem kokku leppisime. Palun tulge kümme minutit varem ja võtke kaasa ID-kaart või pass. Kui see aeg ei sobi, helistage meile tagasi.',
        'Kolmas tekst. Tere! Siin jalgpalliklubi treener. Laupäevane trenn jääb ära, sest staadionil on võistlused. Selle asemel saame kokku pühapäeval kell neli spordihallis. Võtke kaasa saalijalatsid, sest välisjalatsitega saali ei lubata.',
        'Neljas tekst. Head lapsevanemad! Kooli kevadkontsert on kolmapäeval kell kuus aulas. Lapsed peavad olema koolis juba kell viis, et enne kontserti veel harjutada. Kontsert kestab umbes tund. Pärast kontserti on kohvik, mille tulu läheb klassiekskursiooni jaoks.',
        'Viies tekst. Tähelepanu, ujula külastajad! Suur bassein on täna kella kolmest kuueni suletud, sest seal on laste ujumisvõistlus. Väike bassein ja saun on avatud nagu tavaliselt. Kella kuuest on ka suur bassein jälle kõigile avatud.',
        'Kuues tekst. Tere! Helistan keelekursuselt. Teie kursus algab esmaspäeval, aga ruum on muutunud. Me ei ole enam teisel korrusel ruumis kakskümmend üks, vaid kolmandal korrusel ruumis kolmkümmend neli. Õpiku saate esimeses tunnis õpetajalt.',
        'Seitsmes tekst. Teatri teadaanne. Laupäevane etendus algab kell seitse, aga uksed avatakse juba pool seitse. Etenduse ajal ei tohi pildistada. Vaheajal on kohvik avatud. Pileti saab tagasi anda kuni reede õhtuni.',
      ], [
        ['Mis päeval on raamatukogu jälle avatud?', 'neljapäeval', 'esmaspäeval', 'kolmapäeval'],
        ['Mis kell on vaktsineerimise uus aeg?', 'reedel kell kümme', 'reedel kell üheksa', 'reedel kümme minutit enne kümmet'],
        ['Mida peavad mängijad pühapäevaks kaasa võtma?', 'saalijalatsid', 'välisjalatsid', 'võistluse pileti'],
        ['Mis kell peavad lapsed kontserdipäeval koolis olema?', 'kell viis', 'kell kuus', 'kell seitse'],
        ['Mis on ujulas täna kella kolmest kuueni suletud?', 'suur bassein', 'väike bassein', 'saun'],
        ['Kus on kursus nüüd?', 'kolmandal korrusel', 'teisel korrusel', 'ruumis kakskümmend üks'],
        ['Mida ei tohi etenduse ajal teha?', 'pildistada', 'kohvikus käia', 'piletit tagasi anda'],
      ]))), [
        'Esimene tekst: „Alates neljapäevast töötame nagu tavaliselt.”',
        'Teine tekst: „reedel kell kümme, mitte kell üheksa” (kordamine: moodul 7, aeg perearsti juurde).',
        'Kolmas tekst: „Võtke kaasa saalijalatsid” (kordamine: moodul 8, huviring).',
        'Neljas tekst: „Lapsed peavad olema koolis juba kell viis” (kordamine: moodul 8, kool).',
        'Viies tekst: „Suur bassein on täna kella kolmest kuueni suletud”.',
        'Kuues tekst: „kolmandal korrusel ruumis kolmkümmend neli” (kordamine: moodul 4, muudatus kokkuleppes).',
        'Seitsmes tekst: „Etenduse ajal ei tohi pildistada”; kohvik on vaheajal avatud.',
      ]), { harno: 'L1', task: 'L01' }),
        'Kuulamine 1 (7 p, ≈ 7 min, Harno L1, ühehäälsed lühitekstid 15–20 s, kokku 130 s). Iga õige vastus 1 p. Valed variandid on tekstis olemas (teine päev, vana kellaaeg, teine korrus). Kordamine: tekstid 2, 3, 4, 6 (moodulid 4, 7, 8).'),
      teach(tag(why(ownText(locked(B.examListen('060_p_radio', 'Kuulamine 2. Raadiolugu.', 'Kuulake raadiolugu ühest kõndimisrühmast. Valige igale küsimusele kolmest vastusest üks.', 'choice', [
        'Diktor: Head kuulajad! Saates „Inimesed meie ümber” räägime täna ühest kõndimisrühmast. Meile kirjutas Rakverest üks mees, kes kolm aastat tagasi tundis, et tervis ei ole enam endine.',
        'Diktor: Ta istus kogu päeva arvuti taga ja õhtul diivanil. Perearst ütles talle, et vererõhk on liiga kõrge ja ta peaks rohkem liikuma. Jõusaali ta minna ei tahtnud, sest see tundus kallis ja igav. Jooksmine oli tema põlvede jaoks liiga raske.',
        'Diktor: Siis tuli tal lihtne mõte: kõndida. Alguses käis ta üksi jalutamas, kolmkümmend minutit päevas. Aga üksi oli raske: kui ta oli väsinud, jäi ta lihtsalt koju.',
        'Diktor: Seepärast pani ta linna kodulehele väikese kuulutuse: otsin kaaslasi, kes tahavad koos kõndida, kolm korda nädalas, kell kuus õhtul, keskväljakult. Ta arvas, et tuleb võib-olla kaks või kolm inimest. Esimesel õhtul tuli kaksteist.',
        'Diktor: Nüüd on rühmas üle neljakümne inimese. Kõige noorem on üliõpilane, kõige vanem on kaheksakümneaastane endine õpetaja. Nad kõnnivad tund aega ja räägivad samal ajal. Mõned on rühmas leidnud uued sõbrad.',
        'Diktor: Rühm on tasuta ja keegi ei pea registreeruma. Ainus reegel on see, et kõnnitakse nii kiiresti, et saab veel rääkida. Kui keegi jääb maha, ootavad teised.',
        'Diktor: Kuidas on tervisega? Aasta pärast oli tema vererõhk normaalne ja ta oli kaotanud kaheksa kilo. Aga ta kirjutab, et kõige tähtsam muutus ei olnud kaal. Varem ei tundnud ta oma linnas peaaegu kedagi. Nüüd tervitab teda poes ja tänaval alati keegi.',
        'Diktor: Oma kirja lõpus soovitab ta kõigile: ärge oodake, kuni arst teid saadab. Alustage väikesest, näiteks kümnest minutist, ja võtke kaasa naaber.',
      ], [
        ['Miks hakkas mees rohkem liikuma?', 'arst ütles, et vererõhk on liiga kõrge', 'tema põlved valutasid', 'ta tahtis kaheksa kilo kaotada'],
        ['Miks ei tahtnud ta jõusaali minna?', 'see tundus kallis ja igav', 'jooksmine oli seal liiga raske', 'arst ei soovitanud seda'],
        ['Mitu inimest tuli esimesel õhtul kõndima?', 'kaksteist', 'kaks või kolm', 'üle neljakümne'],
        ['Mis on rühma ainus reegel?', 'kõnnitakse nii, et saab rääkida', 'igaüks peab end registreerima', 'kõik kõnnivad nii kiiresti kui saavad'],
        ['Mis oli mehe arvates kõige tähtsam muutus?', 'ta tunneb nüüd oma linnas palju inimesi', 'ta kaotas kaheksa kilo', 'tema vererõhk on normaalne'],
        ['Mida tahab mees kuulajatele öelda?', 'liikuma võib hakata väikesest ja koos teistega', 'enne kõndimist tuleb arsti juurde minna', 'kõndida tasub ainult suures rühmas'],
      ]))), [
        '„Perearst ütles talle, et vererõhk on liiga kõrge” (kordamine: moodul 7, tervis); põlved olid jooksmise, mitte liikumise põhjus.',
        '„see tundus kallis ja igav” — jooksmine oli raske põlvede pärast.',
        '„Esimesel õhtul tuli kaksteist.”',
        '„kõnnitakse nii kiiresti, et saab veel rääkida”.',
        'Suhtumine: „kõige tähtsam muutus ei olnud kaal … Nüüd tervitab teda … alati keegi.”',
        'Peamõte: „Alustage väikesest … ja võtke kaasa naaber.”',
      ]), { harno: 'L2', task: 'L02' }),
        'Kuulamine 2 (6 p, ≈ 7 min, Harno L2, üks hääl, 110 s). Küsimus 5 küsib suhtumist, küsimus 6 peamõtet (spine §1.5 reegel 2). Iga õige vastus 1 p.'),
      teach(tag(why(ownText(locked(B.listening('060_p_call', 'Kuulamine 3. Telefonikõne.', 'Kuulake, kuidas üks ema helistab muusikakooli. Vastake igale küsimusele ühe kuni kolme sõnaga.', [
        'Administraator: Muusikakool, tere! Kuidas saan aidata?',
        'Ema: Tere! Minu poeg on kümneaastane ja tahaks õppida kitarri. Kas teil on veel vabu kohti?',
        'Administraator: Kitarritunnid on sel aastal peaaegu täis, aga teisipäeviti kell neli on üks koht vaba. Tund kestab nelikümmend viis minutit.',
        'Ema: Teisipäev sobib hästi. Kui palju see maksab?',
        'Administraator: Kuus maksab kuuskümmend eurot. Kui peres õpib kaks last, saab teine laps kümme protsenti soodustust.',
        'Ema: Tema õde tahab ka tulla, aga klaverisse. Kas klaveritunnid on samal päeval?',
        'Administraator: Klaver on kolmapäeviti ja reedeti. Kahjuks samal päeval ei saa.',
        'Ema: Hea küll. Meil ei ole kodus kitarri. Kas peame kohe ostma?',
        'Administraator: Ei pea. Esimeseks pooleks aastaks saab kooli kitarri laenutada. See maksab viis eurot kuus. Kui poiss jätkab, soovitame osta oma pilli.',
        'Ema: Väga hea. Kas enne saab proovida, kas see talle meeldib?',
        'Administraator: Jah, meil on tasuta proovitund. Järgmine on laupäeval kell üksteist. Palun tulge kümme minutit varem, siis jõuab õpetaja teiega rääkida.',
        'Ema: Mida ta peab proovitundi kaasa võtma?',
        'Administraator: Ainult vihiku ja pliiatsi. Kitarri saab ta tunnis.',
        'Ema: Kuidas me end registreerime?',
        'Administraator: Täitke meie kodulehel avaldus. Selleks on aega kuni kahekümnenda septembrini. Vastuse saate umbes nädala pärast.',
        'Ema: Kas tunnid on ka koolivaheajal?',
        'Administraator: Ei, koolivaheajal tunde ei ole. Aga detsembris on kõigil õpilastel jõulukontsert ja sinna on kogu pere oodatud.',
        'Ema: Suur aitäh! Me tuleme laupäeval.',
        'Administraator: Ootame teid. Head päeva!',
      ], [
        'Mis päeval on kitarritunnis vaba koht? [teisipäeval|teisipäeviti|teisipäev]',
        'Kui palju maksab kitarritund kuus? [kuuskümmend eurot|60 eurot|60|kuuskümmend]',
        'Mis päevadel on klaveritunnid? [kolmapäeviti ja reedeti|kolmapäeval ja reedel|kolmapäev ja reede]',
        'Kui palju maksab kooli kitarri laenutus kuus? [viis eurot|5 eurot|5|viis]',
        'Mis päeval on tasuta proovitund? [laupäeval|laupäev|laupäeval kell üksteist|laupäeval kell 11]',
        'Mida peab poiss proovitundi kaasa võtma? [vihiku ja pliiatsi|vihik ja pliiats|vihiku, pliiatsi]',
        'Mis kuupäevani saab avalduse esitada? [kahekümnenda septembrini|20. septembrini|20. september|kahekümnes september]',
        'Mis on detsembris? [jõulukontsert|kontsert|jõulukontsert õpilastele]',
      ]))), [
        '„teisipäeviti kell neli on üks koht vaba” (kordamine: moodul 4, aeg ja kokkulepe).',
        '„Kuus maksab kuuskümmend eurot.” — 10 % soodustus on teisele lapsele.',
        '„Klaver on kolmapäeviti ja reedeti.”',
        '„See maksab viis eurot kuus.”',
        '„Järgmine on laupäeval kell üksteist.”',
        '„Ainult vihiku ja pliiatsi.”',
        '„kuni kahekümnenda septembrini” (kordamine: moodul 4, kuupäev ja -ni).',
        '„detsembris on kõigil õpilastel jõulukontsert”.',
      ]), { harno: 'L3a', task: 'L03' }),
        'Kuulamine 3 (8 p, ≈ 9 min, Harno L3a, dialoog 122 s, kaks häält). Vastus 1–3 sõnaga; vorm ei loe, kui sisu on õige (teisipäeval = teisipäeviti, 60 = kuuskümmend). Iga õige vastus 1 p. Kordamine: küsimused 1 ja 7 (moodul 4).'),
      teach(tag(why(ownText(locked(B.examListen('060_p_talk', 'Kuulamine 4. Intervjuu.', 'Kuulake intervjuud maleringi juhendajaga. Märkige iga väite juurde, kas see on õige või vale.', 'truefalse', [
        'Saatejuht: Tere! Saates „Pärastlõuna” räägime täna lastest ja malest. Stuudios on mees, kes juhib ühes Narva koolis maleringi juba kümme aastat. Tere tulemast!',
        'Juhendaja: Tere! Aitäh kutsumast.',
        'Saatejuht: Kuidas teist sai maletreener? Te olete ju ise inseneri haridusega.',
        'Juhendaja: Jah, malet mängisin ainult hobi korras. Kümme aastat tagasi küsis minu poja õpetaja, kas ma saaksin kord nädalas lastega mängida. Ma arvasin, et teen seda üks kuu. Nüüd on ringis kolmkümmend last.',
        'Saatejuht: Mis vanuses lapsed käivad?',
        'Juhendaja: Kõige nooremad on seitsmeaastased, vanemad viieteistaastased. Tunnid on kaks korda nädalas pärast koolitunde, teisipäeval ja reedel.',
        'Saatejuht: Kas ringis räägitakse eesti või vene keeles?',
        'Juhendaja: Mõlemas. Alguses rääkisin ainult vene keeles, sest enamik lapsi on venekeelsest perest. Aga kolm aastat tagasi hakkasime malenuppe nimetama eesti keeles: kuningas, lipp, vanker, ratsu. Nüüd teavad kõik lapsed neid sõnu ja mõned räägivad ringis ainult eesti keeles.',
        'Saatejuht: Mida male lastele annab?',
        'Juhendaja: Kõige rohkem kannatlikkust. Laps tahab kohe käia, aga ta peab enne mõtlema. Ja ta õpib kaotama. Esimesel aastal nutsid mõned lapsed pärast kaotust. Nüüd ütlevad nad vastasele „hea mäng” ja annavad kätt.',
        'Saatejuht: Kas teie õpilased käivad ka võistlustel?',
        'Juhendaja: Käivad küll, aga see ei ole meie peamine eesmärk. Eelmisel aastal sai üks tüdruk noorte meistrivõistlustel kolmanda koha. Olime kõik väga uhked. Aga minu jaoks on tähtsam, et ka nõrgemad mängijad tulevad hea meelega.',
        'Saatejuht: Kas lapsevanemad peavad ringi eest maksma?',
        'Juhendaja: Ei, ring on tasuta. Linn maksab ruumi eest ja malelauad kinkis meile üks kohalik firma.',
        'Saatejuht: Mida soovitate vanematele, kes tahavad lapsega kodus malet mängida?',
        'Juhendaja: Ärge laske lapsel alati võita. Laps saab aru, kui te mängite meelega halvasti. Parem mängige ise ilma liputa, siis on mäng ausam.',
        'Saatejuht: Aitäh!',
      ], [
        ['Juhendaja on maleringi juhtinud kümme aastat.', true],
        ['Juhendaja õppis ülikoolis maletreeneriks.', false],
        ['Alguses arvas juhendaja, et juhib ringi ainult lühikest aega.', true],
        ['Ringi tunnid on teisipäeviti ja reedeti.', true],
        ['Ringis räägitakse ainult vene keeles.', false],
        ['Juhendaja jaoks on kõige tähtsam võistlustel võita.', false],
        ['Lapsed oskavad nüüd paremini kaotada.', true],
        ['Malelaudade eest maksid lapsevanemad.', false],
        ['Juhendaja arvates ei peaks vanemad meelega halvasti mängima.', true],
      ]))), [
        '„juhib … maleringi juba kümme aastat”.',
        '„Te olete ju ise inseneri haridusega.”',
        '„Ma arvasin, et teen seda üks kuu.”',
        '„teisipäeval ja reedel” (kordamine: moodul 8, kool ja huviring).',
        '„Mõlemas.” — alguses vene keeles, nüüd ka eesti keeles (kordamine: moodul 8).',
        'Suhtumine: „see ei ole meie peamine eesmärk … tähtsam, et ka nõrgemad … tulevad hea meelega”.',
        '„ütlevad nad vastasele „hea mäng” ja annavad kätt”.',
        '„malelauad kinkis meile üks kohalik firma”.',
        'Suhtumine: „Laps saab aru, kui te mängite meelega halvasti.”',
      ]), { harno: 'L4', task: 'L05' }),
        'Kuulamine 4 (9 p, ≈ 8 min, Harno L4, intervjuu 135 s, kaks häält). Võti Õ V Õ Õ V V Õ V Õ: 5 õiget, 4 valet, järjest kuni 2 sama (spine §1.5 reegel 4). Väited 6 ja 9 küsivad suhtumist. Iga õige vastus 1 p.'),
      retire('060_d_intro', V5_MOCK),
      retire('060_d_vocab', V5_MOCK),
      retire('060_d_write', V5_MOCK),
      retire('060_d_warm', V5_MOCK),
      retire('060_d_quiz', V5_DRILL),
      retire('060_d_sort', V5_DRILL),
      retire('060_d_cross', V5_DRILL),
      retire('060_d_trans', V5_DRILL),
      retire('060_d_fix', V5_DRILL),
      retire('060_d_story', V5_CUT),
      hide(tag(why(locked(B.examListen('060_p_l2', 'Kuulamine. Raadiolugu puukidest.', 'Kuula kaks korda. Märgi, kas väide on õige või vale.', 'truefalse', PILOT_BLOCKS['060_p_l2'].data.transcript, [
        ['Eestis võib puuke kohata varakevadest hilissügiseni.', true],
        ['Puugid kukuvad inimese peale puu otsast.', false],
        ['Puukentsefaliidi vastu saab end vaktsineerida.', true],
        ['Ka borrelioosi vastu on vaktsiin olemas.', false],
        ['Metsas soovitatakse kanda tumedaid riideid.', false],
        ['Püksid tasub metsas panna sokkide sisse.', true],
        ['Pärast metsast tulekut tuleb kogu keha üle vaadata.', true],
        ['Puukide pärast tasub loodusest loobuda.', false],
      ])), [
        'Diktor: „Eestis võib puuke kohata varakevadest hilissügiseni.”',
        'Diktor: „Puugid ei kuku puu otsast, nagu paljud arvavad.”',
        'Diktor: „Puukentsefaliidi vastu saab end vaktsineerida”.',
        'Diktor: „borrelioosi vastu vaktsiini ei ole”.',
        'Diktor: „soovitavad metsas kanda heledaid riideid”.',
        'Diktor: „Püksid tasub panna sokkide sisse.”',
        'Diktor: „tuleb kogu keha hoolikalt üle vaadata”.',
        'Diktor: „Puukide pärast ei tasu loodusest loobuda.”',
      ]), { harno: 'L4', task: 'L05' }), V6_MOCK),
      hide(tag(teach(half(rows(B.writing('060_t_w', 'Kirjutamine. Nõuanne sõbrale.', 'Sõber tuleb Eestisse matkama. Kirjuta talle 60–90 sõna: kuhu minna, mis ilma oodata, üks lugu oma matkalt, millega arvestada.', [8, 11]), 8)), 'Punktid: iga sisupunkt 1 (kokku 4: koht ja põhjus, ilm ja mida kaasa võtta, oma lugu kui- või enne kui -lausega, äike / prügi / lõke), keel ja vorm 0–4 (muutus -ks, kui-lause õige sõnajärjega, põhjus ja tagajärg, selge kiri).'), { harno: 'W2b', task: 'W04' }), V6_MOCK),
      hide(teach(half(B.table('060_t_profile', 'Minu tulemus.', 'Kirjuta punktid ja protsent. Rääkimise reas võrdle tunniga 56.', 'Osa, Minu punktid, Minu %, Mis paranes?', [
        'Lugemine (8 p) |  |  | ',
        'Kuulamine (8 p) |  |  | ',
        'Kirjutamine (8 p) |  |  | ',
        'Rääkimine (10 p) |  |  | ',
      ])), 'Õpetajale: rääkimise rea viimases lahtris on tunni 56 külma stardi ja selle tunni rääkimise 1 võrdlus (kolm märget). Kokku 34 punkti: 60 % ≈ 20,4, 70 % ≈ 23,8, 80 % ≈ 27,2 punkti. See on A2+ astme lõpp: kui mõni osa jääb alla 60 %, anna selle osa tund kodutööks uuesti (lugemine → tunnid 57 ja 59, kuulamine → tunnid 56 ja 58, rääkimine → tunnid 56, 58 ja 59, kirjutamine → tunnid 57 ja 58).'), V6_MOCK),
    ],
    practice: [
      // ---- Lugemine (2. istumine kodus, 50 min, 33 p): R1 9 ↔ 6 · R2 article 6 MC · R3b 10 gaps, bank 12 · R4 8 gaps, bank 10
      teach(B.examPart('060_p_rpart', 'R', { part: 'Lugemine', minutes: 50, points: 33, tasks: 4, target: 60, note: 'Kodus, 50 minutit, ilma sõnaraamatuta, ühe korraga — kolme päeva jooksul ja enne järgmist tundi. Neli ülesannet, 33 punkti. Kontrollpunkt 60 %: vähemalt 20 punkti. Ükski osa ei tohi olla 0 punkti.' }),
        'Lugemine kodus (B1_ASSESSMENT_SPINE §3.1): 50 min, ilma sõnaraamatuta, suletud vastused kontrollitakse automaatselt. Pealkiri ütleb õppijale tingimused. Kui õppija ei tee lugemist enne järgmist tundi, tehakse see järgmise tunni alguses (50 min) ja tund lüheneb. Iga õige vastus 1 p.'),
      teach(tag(why(ownText(B.adsmatch('060_p_r1', 'Lugemine 1. Huviringid täiskasvanutele.', 'Lugege üheksat olukorda ja kuut kuulutust. Kirjutage iga olukorra juurde sobiva kuulutuse täht; sama kuulutus võib sobida mitmele olukorrale.', [
        ['Joonistamine algajatele', 'Kümme õhtut kultuurimajas, teisipäeviti kell 18–20. Paber ja pliiatsid on kohapeal. Sobib ka neile, kes ei ole kunagi joonistanud. Hind 90 eurot.'],
        ['Perejooga', 'Pühapäeva hommikuti kell 10 spordisaalis. Tulla võib koos lastega alates neljandast eluaastast. Esimene tund on tasuta, edasi 6 eurot korraga.'],
        ['Eesti keele vestlusring', 'Raamatukogus igal neljapäeval kell 17. Räägime lihtsatest teemadest, juhendaja on vabatahtlik. Tasuta, registreeruda ei ole vaja.'],
        ['Fotograafia veebikursus', 'Kuus videotundi, mida saab vaadata endale sobival ajal. Kodutööd saadad õpetajale ja saad tagasisidet. Hind 60 eurot.'],
        ['Rahvatants', 'Segarühm otsib uusi tantsijaid, eriti mehi. Proovid esmaspäeviti ja kolmapäeviti kell 19. Varasem kogemus ei ole vajalik. Kuumaks 15 eurot.'],
        ['Kokakursus „Kiire õhtusöök”', 'Neli laupäeva kell 12–15. Õpid tegema lihtsaid ja odavaid toite. Toiduained on hinnas. Hind 120 eurot.'],
      ], [
        ['Olga tahab õppida midagi uut, aga saab seda teha ainult õhtul hilja, kui lapsed magavad.', 'D'],
        ['Igor on pensionil, tahab eesti keelt rääkida ega taha selle eest maksta.', 'C'],
        ['Maria otsib pühapäevaks tegevust, kus ta saab olla koos oma viieaastase pojaga.', 'B'],
        ['Peeter on noorena tantsinud ja tahab jälle nädala sees õhtuti koos teistega liikuda.', 'E'],
        ['Anna tahab õppida häid fotosid tegema ja soovib, et keegi tema pilte kommenteeriks.', 'D'],
        ['Liisa töötab nädala sees hilja ja tahab nädalavahetusel õppida süüa tegema.', 'F'],
        ['Toomas tahab enne maksmist tasuta proovida, kas uus spordiala talle sobib.', 'B'],
        ['Kati tahab teisipäeva õhtuti teha midagi loovat, kus ei pea arvutit kasutama.', 'A'],
        ['Sergei tahab kord nädalas kohtuda uute inimestega ja nendega eesti keeles rääkida.', 'C'],
      ])), [
        'D: „saab vaadata endale sobival ajal” (A on õhtul kell 18–20, mitte hilja).',
        'C: „Tasuta” (kordamine: moodul 1, keeleõpe); B on ka esimesel korral tasuta, aga ei ole keel.',
        'B: „Tulla võib koos lastega alates neljandast eluaastast”; F on laupäeval ja ilma lasteta.',
        'E: „Varasem kogemus ei ole vajalik”, esmaspäeviti ja kolmapäeviti kell 19.',
        'D: „Kodutööd saadad õpetajale ja saad tagasisidet”; A on joonistamine, mitte fotod.',
        'F: „Neli laupäeva”; B on ka nädalavahetusel, aga see on jooga.',
        'B: „Esimene tund on tasuta”; C on tasuta, aga ei ole spordiala.',
        'A: „teisipäeviti kell 18–20 … Paber ja pliiatsid”; D on loov, aga arvutis.',
        'C: kohtumine raamatukogus; D on samuti kord nädalas võimalik, aga kodus arvuti taga.',
      ]), { harno: 'R1', task: 'R01' }),
        'Lugemine 1 (9 p, ≈ 12 min, Harno R1). Kuulutusi B, C ja D kasutatakse kaks korda. Lähedased valed vastused (spine §1.5 reegel 3): olukorrad 1, 3, 5, 6, 7, 8, 9 — teine kuulutus täidab ühe tingimuse kahest. Kordamine: olukord 2 (moodul 1).'),
      tag(ownText(B.reading('060_p_r2text', 'Lugemine 2. Artikkel.', 'Lugege artiklit unest. Vastake pärast artiklit valikküsimustele.', 'Uni ei ole laiskus', [
        'Peaaegu iga kolmas täiskasvanu ütleb, et ta ei maga piisavalt. Arstide sõnul vajab täiskasvanu seitse kuni üheksa tundi und, aga paljud magavad tööpäeviti ainult kuus. Nädalavahetusel püütakse puudu jäänud und tagasi saada. See aitab aga vähe: une rütm läheb segamini ja esmaspäeva hommik on veel raskem.',
        '',
        'Miks me magame nii vähe? Üks Tartu unearst nimetab kolm põhjust. Esiteks peetakse und sageli raisatud ajaks. „Paljud arvavad, et tugev inimene saab hakkama vähese unega,” ütleb arst. „Tegelikult on see vastupidi.” Teiseks võtab õhtuti aega telefon: inimene läheb voodisse kell üksteist, aga jääb magama alles pärast keskööd. Kolmandaks juuakse kohvi liiga hilja. Kohvi mõju kestab kuni kuus tundi, nii et pärastlõunane tass võib une rikkuda.',
        '',
        'Unepuudus ei tähenda ainult väsimust. Kui inimene magab pikka aega liiga vähe, jääb ta sagedamini haigeks. Tal on ka raskem õppida ja ta teeb liikluses rohkem vigu.',
        '',
        'Arsti nõuanded on lihtsad. Mine magama ja ärka igal päeval umbes samal ajal, ka nädalavahetusel. Jäta telefon õhtul kööki laadima. Hoia magamistuba jahe ja pime. Kui uni ei tule kahekümne minutiga, tõuse üles ja loe paberraamatut, kuni silmad hakkavad kinni vajuma.',
        '',
        '„Uni ei ole laiskus,” ütleb arst. „See on töö, mida keha teeb meie heaks.”',
      ], [['Pärast eksamit (ei hinnata): mis aitab sinul hästi magada? Miks?', '']])), { voice: 'popsci' }),
      teach(tag(why(B.choice('060_p_r2', 'Lugemine 2. Valige õige vastus.', 'Valige artikli põhjal igale küsimusele kolmest vastusest üks õige.', [
        ['Mis juhtub, kui nädalavahetusel kaua magada?', 'une rütm läheb segamini', 'puudu jäänud uni tuleb tagasi', 'esmaspäeva hommik on kergem'],
        ['Miks magavad paljud arsti sõnul liiga vähe? Esimene põhjus on, et …', 'und peetakse raisatud ajaks', 'tugeval inimesel on vähem und vaja', 'magamistuba on liiga soe'],
        ['Mida teeb telefon õhtuti?', 'inimene jääb magama hiljem', 'inimene läheb hiljem voodisse', 'inimene joob rohkem kohvi'],
        ['Inimene joob kohvi kell neli pärastlõunal. Mida võib artikli põhjal arvata?', 'kohv võib mõjutada tema und veel kella kümne paiku', 'kohvi mõju lõpeb enne õhtusööki', 'kohv ei mõjuta und, sest see on joodud päeval'],
        ['Mida soovitab arst teha, kui uni ei tule?', 'tõusta üles ja lugeda paberraamatut', 'jääda voodisse ja oodata', 'jätta telefon kööki laadima'],
        ['Mida tahab arst lugejale kõige rohkem öelda?', 'uni on keha töö ja seda tasub hoida', 'nädalavahetusel saab kogu nädala une tagasi', 'telefon on unepuuduse ainus põhjus'],
      ]), [
        'Esimene lõik: „une rütm läheb segamini ja esmaspäeva hommik on veel raskem”.',
        'Teine lõik: „Esiteks peetakse und sageli raisatud ajaks.” Tugeva inimese mõte on arsti sõnul vale.',
        'Teine lõik: „läheb voodisse kell üksteist, aga jääb magama alles pärast keskööd”.',
        'Järeldus: „Kohvi mõju kestab kuni kuus tundi” → 16 + 6 = 22.',
        'Neljas lõik: „tõuse üles ja loe paberraamatut” (kordamine: moodul 7, arsti nõuanne). Telefon kööki on teine nõuanne.',
        'Peamõte: viimane lõik „See on töö, mida keha teeb meie heaks.”',
      ]), { harno: 'R2', task: 'R02' }),
        'Lugemine 2 (6 p, ≈ 12 min, Harno R2, artikkel ≈ 235 sõna). Küsimused 4 (järeldus) ja 6 (peamõte) nõuavad mõistmist, mitte sõna leidmist (spine §1.5 reegel 2). Kordamine: küsimus 5 (moodul 7).'),
      teach(tag(why(ownText(B.bankText('060_p_r3b', 'Lugemine 3. Kiri sõbrale.', 'Lugege kirja. Kirjutage igasse lünka sobiv sõna pangast; kaks sõna jääb üle.', 'Tere, Kaja!', [
        'Vabandust, et ma nii kaua ei kirjutanud. Nagu sa tead, kolisime augustis uude [[korterisse]]. See on kahetoaline ja asub viiendal korrusel. Lifti majas ei ole, nii et olen nüüd harjunud iga päev trepist üles [[ronima]]!',
        '',
        'Uus korter on vanast kaks [[korda]] suurem, aga üür on ainult viiekümne euro [[võrra]] kõrgem. Köök on väike, kuid elutoas on suur aken ja hommikul paistab päike otse [[tuppa]].',
        '',
        'Esimesel nädalal läks kraan katki. Helistasin [[omanikule]] ja ta saatis meistri. Meister tuli juba järgmisel päeval ja [[parandas]] kõik kahe tunniga. Naabritega olen ka tuttavaks saanud. Kõrval elab vanem proua, kes töötas kunagi [[õpetajana]]. Ta küsis, kas ma saaksin teda vahel poes käimisel aidata, ja ma [[lubasin]].',
        '',
        'Kui sa järgmisel kuul Tallinnasse tuled, oled meil kindlasti [[oodatud]]! Diivan on mugav ja saad oma võtme. Kirjuta, millal sa tuled. Kallistades, Nele',
      ], ['ronida', 'korteris'], 'g_read')), [
        'kuhu? → -sse: korterisse („korteris” on kus?) (kordamine: moodul 3, kolimine).',
        'olema harjunud + ma-vorm: ronima („ronida” on vale) (kordamine: moodul 9).',
        'kaks korda suurem (kordamine: moodul 11, võrdlus).',
        'omastav + võrra: viiekümne euro võrra (kordamine: moodul 11, võrdlus).',
        'kuhu? → tuppa (lühike sisseütlev).',
        'helistama kellele? → -le: omanikule (kordamine: moodul 3, üürileandja).',
        'lihtminevik: parandas (kordamine: moodul 5).',
        'töötama kellena? → -na: õpetajana (kordamine: moodul 9).',
        'lihtminevik: lubasin.',
        'oled oodatud: kesksõna -tud.',
      ]), { harno: 'R3b', task: 'R04' }),
        'Lugemine 3 (10 p, ≈ 13 min, Harno R3b, sidus kiri ≈ 160 sõna, pangas 12 sõna, kaks jääb üle). Iga õige sõna 1 p. Kordamine: lüngad 1, 2, 3, 4, 6, 7, 8 (moodulid 3, 5, 9, 11 — vormid, mitte teema).'),
      teach(tag(why(ownText(B.gaps('060_p_r4', 'Lugemine 4. Kooli spordipäev.', 'Kooli teatest on välja jäetud kaheksa lauseosa. Kirjutage iga lünga kohale sobiv osa pangast; kaks osa jääb üle.', [
        'Reedel on kooli spordipäev, [nii et tavalisi tunde sel päeval ei ole].',
        'Õpilased kogunevad kell üheksa staadionil, [kus klassijuhataja neid ootab].',
        'Palun pange lapsele selga spordiriided, [mis võivad mustaks saada].',
        'Kaasa tuleb võtta joogipudel, [sest päeva jooksul joob laps palju vett].',
        'Lõunasöök on koolis kell kaksteist, [nagu tavalisel koolipäeval].',
        'Kui laps ei saa tervise tõttu joosta, [kirjutage sellest klassijuhatajale].',
        'Ka need lapsed on staadionile oodatud, [sest nad saavad aidata kohtunikke].',
        'Spordipäev lõpeb kell kolm [ja pärast seda võivad lapsed koju minna].',
      ], ['nii et tavalisi tunde sel päeval ei ole', 'kus klassijuhataja neid ootab', 'mis võivad mustaks saada', 'sest päeva jooksul joob laps palju vett', 'nagu tavalisel koolipäeval', 'kirjutage sellest klassijuhatajale', 'sest nad saavad aidata kohtunikke', 'ja pärast seda võivad lapsed koju minna', 'kuigi staadion on täna suletud', 'mida õpetaja kingib parimatele'], 'full', 'g_read')), [
        'Tagajärg: nii et tunde ei ole.',
        'Kus? → kus klassijuhataja ootab (staadionil).',
        'Riided, mis võivad mustaks saada.',
        'Põhjus: sest laps joob palju vett.',
        'Võrdlus: nagu tavalisel koolipäeval.',
        'Palve vanemale: kirjutage klassijuhatajale (kordamine: moodul 8, sõnum klassijuhatajale).',
        'Põhjus: sest nad saavad aidata.',
        'Lõpp: ja pärast seda võivad koju minna.',
      ]), { harno: 'R4', task: 'R05' }),
        'Lugemine 4 (8 p, ≈ 13 min, Harno R4, kooli teade ≈ 140 sõna, pangas 10 lauseosa, kaks jääb üle). Iga õige osa 1 p. Kordamine: lünk 6 (moodul 8).'),
      B.rubric('060_p_rcheck', 'Pärast lugemist: mis töötas? (ei hinnata)', 'Märgi, mida sa tegid. Need nipid aitavad päris eksamil.', ['Lugesin enne teksti küsimused ja leidsin võtmesõnad.', 'Esimeses ülesandes kasutasin sama tähte mitu korda.', 'Artikli küsimustes otsisin sama mõtet teiste sõnadega.', 'Lünkade järel lugesin terve teksti veel kord läbi.']),
      retire('060_p_r3', V5_MOCK),
      retire('060_p_l1', V5_CUT),
      retire('060_p_l3', V5_CUT),
      retire('060_p_l4', V5_MOCK),
      retire('060_p_lcheck', V5_MOCK),
      retire('060_p_points', V5_MOCK),
    ],
    transfer: [
      // ---- Rääkimine (≈ 15 min, 20 p): S0 · S1a (6 questions, the parallel of 056's cold task first) · S1b · S2 sets A + B
      teach(B.examPart('060_t_spart', 'S', { part: 'Rääkimine', minutes: 15, points: 20, tasks: 3, target: 60, note: 'Rääkimine kahekesi või õpetajaga, umbes 15 minutit: sissejuhatus, esimene ülesanne (teemaküsimused ja kokkulepe) ja teine ülesanne (kaks telefonikõnet). Neli kriteeriumi × 0–5 = 20 punkti. Ükski osa ei tohi olla 0 punkti.' }),
        'Rääkimine (B1_ASSESSMENT_SPINE §3.6, ≈ 15 min): S0 1–2 min, S1a 3–4 min (4 küsimust kuuest), S1b 3–4 min, S2 4–5 min (A + B). Salvesta rääkimine (lessonRecordings) kalibreerimiseks. Rühmas: paarid kordamööda, õpetaja ainult mõõdab aega S1b ajal.'),
      teach(tag(B.speaking('060_t_s0', 'Rääkimine. Sissejuhatus.', 'Eksamineerija küsib teilt kolm lühikest küsimust. Vastake igaühele kahe-kolme lausega.', ['Palun öelge oma nimi ja kus te elate.', 'Mida te tavaliselt pärast tööd või kooli teete?', 'Miks te eesti keelt õpite?'], [60, 90]), { harno: 'S0', task: 'S01' }),
        'Sissejuhatus (S0, 1–2 min): ei hinnata eraldi, aga see kuulub nelja kriteeriumi hulka (sujuvus). Ära paranda.'),
      teach(tag(B.speaking('060_t_s1', 'Rääkimine 1. Teemaküsimused: vaba aeg ja harjumused.', 'Vastake ilma abita ja ilma märkmeteta. Eksamineerija küsib, teie räägite.', [
        'Rääkige ühest päevast, kui teie plaan äkki muutus. Mis oli plaan, mis juhtus ja mida te tegite?',
        'Mida te teete kõige meelsamini vabal ajal ja miks?',
        'Kas te puhkate pigem üksi või koos teistega? Miks?',
        'Milline huviring või kursus võiks teile sobida? Miks?',
        'Kas lapsed peaksid käima mitmes huviringis? Miks?',
        'Mida te teeksite, kui teil oleks nädalas üks vaba päev rohkem?',
      ], [120, 180]), { harno: 'S1a', task: 'S02', level: 4 }),
        'S1a (3–4 min): küsi 4 küsimust kuuest, igaühele lisaküsimus „Miks?”. Küsimus 1 on tunni 56 külma ülesande PARALLEEL: sama vorm (90–120 s, kuidas plaan muutus), ilma abita, samad kolm märget (mitu lauset; seotud laused ja, aga, sest, kui; vormid: minevik, kui-lause sõnajärg, põhjus ja tagajärg). Teema ei ole ilm (spine §3.2: tundmatu materjal), aga ülesanne on sama raske. Ära aita ega paranda. Kirjuta õpilase kaardile võrdlus tunni 56 märkmetega.'),
      teach(tag(B.ideaCard('060_t_s1b', 'Rääkimine 1. Kokkulepe.', 'Arutage ja leppige kokku, mida teie kursus kursusekaaslase sünnipäevaks teeb. Lõpuks peab olema üks ühine otsus.', 'Teie kursusekaaslane saab järgmisel nädalal neljakümneaastaseks. Kursusel on kümme inimest ja kingituse jaoks on kokku sada eurot. Tund kestab 90 minutit ja pärast seda on mõnel kiire.', ['tort ja kohv tunni lõpus', 'kinkekaart raamatupoodi', 'ühine õhtusöök kohvikus', 'lilled ja kaart kõigi allkirjadega', 'piletid kontserdile', 'video, kus igaüks ütleb eesti keeles ühe soovi'], 'mida te teete, kui palju see maksab ja kes mida teeb'), { harno: 'S1b', task: 'S03' }),
        'Kokkulepe (Harno B1 rääkimise 1b, ≈ 4 min). Varjatud kaart (üks-ühele, õpetaja on teine eksaminand): sul on kaks soovi ja üks piirang, ütle neid ainult küsimise peale, mitte kõiki korraga — 1) sa tahad, et kingitus oleks midagi, mida kõik koos teevad, mitte ainult raha; 2) kursusekaaslane armastab muusikat; piirang: pärast tundi saad jääda ainult 15 minutiks. Ülesanne on täidetud ainult siis, kui lõpus on selge ühine otsus (mis, kui palju raha, kes mida teeb); ilma selleta on ülesande täitmine kuni 2. Paaris lepivad kaks õppijat kokku, õpetaja mõõdab aega.'),
      teach(tag(B.phoneCards('060_t_s2', 'Rääkimine 2. Telefonikõne A: teie helistate.', 'Teie helistate spordikeskusesse. Eksamineerija on administraator ja vastab oma kaardi järgi.', 'Te tahate registreeruda täiskasvanute ujumiskursusele.', ['Helistaja (teie)', [
        'Tervitage ja öelge, miks helistate.', 'Küsige, millal kursus algab ja mis päevadel see on.', 'Küsige, kui palju kursus maksab.', 'Öelge, et te ei oska üldse ujuda, ja küsige, kas kursus sobib.', 'Küsige, mida peab kaasa võtma.',
      ]], ['Administraator (eksamineerija)', [
        'Küsige helistaja nime ja telefoninumbrit.', 'Kursus algab 3. oktoobril, teisipäeviti ja neljapäeviti kell 19.', 'Kümme korda maksab 85 eurot.', 'Algajatele on eraldi rühm, vees on alati treener.', 'Kaasa ujumismüts ja rätik; pääse saab kassast.',
      ]], [120, 180]), { harno: 'S2', task: 'S04' }),
        'Telefonikõne A (Harno B1 rääkimise 2. osa, ≈ 2–3 min). Õpetaja on administraator ja vastab ainult kaardi järgi. Hinda: kas kõik viis punkti said küsitud, kas õpilane kordas aja üle ning kas kõne algus ja lõpp olid viisakad.'),
      teach(tag(B.phoneCards('060_t_s2b', 'Rääkimine 2. Telefonikõne B: teile helistatakse.', 'Eksamineerija helistab raamatukokku. Teie olete raamatukoguhoidja ja vastate oma kaardi järgi.', 'Lugeja helistab, sest tema raamat on kadunud ja tähtaeg on möödas.', ['Lugeja (eksamineerija)', [
        'Tervitage ja öelge, miks helistate.', 'Öelge, et raamatu tähtaeg oli eile ja raamat on kadunud.', 'Küsige, mida nüüd teha.', 'Küsige, kas tähtaega saab pikendada, kui raamat leitakse.', 'Küsige, kui palju maksab uus raamat.',
      ]], ['Raamatukoguhoidja (teie)', [
        'Küsige lugeja nime ja lugejapileti numbrit.', 'Hilinemise eest on trahv 10 senti päevas.', 'Tähtaega saab pikendada kaks nädalat, telefoni teel või kodulehel.', 'Kui raamat on kadunud, tuleb maksta raamatu hind: 18 eurot.', 'Soovitage kodus veel otsida ja reedeni tagasi helistada.',
      ]], [120, 180]), { harno: 'S2', task: 'S04' }),
        'Telefonikõne B (≈ 2 min): teine olukord, mitte kaartide vahetus (B1_ASSESSMENT_SPINE §3.1). Õpetaja on lugeja ja helistab; õpilane vastab raamatukoguhoidjana oma kaardi järgi. Hinda: kas õpilane küsis nime ja lugejapileti numbrit, andis kõik vastused ja oli viisakas.'),
      teach({ ...B.rubricSpeaking('060_t_rs'), data: { ...B.rubricSpeaking('060_t_rs').data, title: 'Hindamine: rääkimine (20 punkti, kõik ülesanded kokku).', instruction: 'Neli kriteeriumi, igaüks 0–5 punkti.', criteria: SPEAKING_B1 } },
        `${LEVELS_S} Piiripealne näide (12/20): vastab kõigile küsimustele, põhjendused on lühikesed (3), mõtted on seotud sõnadega sest ja aga (3), sõnavara kordub (3), minevikuvormides ja sõnajärjes on vigu, mis ei sega (3). Sama juhend hindas tunni 56 külma ülesannet: kirjuta õpilase kaardile rääkimise 1 ja külma ülesande võrdlus (kolm märget).`),
      teach(B.rubric('060_t_points', 'Minu tulemus: neli osa × 25.', 'Kirjuta iga osa punktid ja teisenda: punktid ÷ maksimum × 25. Ükski osa ei tohi olla 0 punkti.', [
        'Kirjutamine: … / 20 → … / 25',
        'Kuulamine: … / 30 → … / 25',
        'Lugemine (kodus): … / 33 → … / 25',
        'Rääkimine: … / 20 → … / 25',
        'Kokku: … / 100 (Harno 60 · KeeleSepp 70 · sertifikaat 80)',
        'Kontrollpunkt on 60 % igas osas. Igas osas vähemalt 70 % → võin registreeruda Harno B1 eksamile.',
        'Osa alla 60 %: harjutan seda moodulites 13–15 ja õpetajaga: …',
      ]), `${SCALE} ${CONVERSION} ${MOCK_THRESHOLDS} Harno teine tingimus: kui mõni osa on 0 punkti, ei ole eksam sooritatud. Kontrollpunkt (COURSE_FINAL_SHAPE_B1 §6.5): 60 % igas osas = kirjutamine 12, kuulamine 18, lugemine 20, rääkimine 12. Eksamiks valmis (≥ 70 % igas osas) = 14 / 21 / 24 / 14. Alla 60 % osas → selle osaoskuse järeleaitamise plaan: üks Harjuta ülesanne + selle osa nõrgim ülesanne järgmise tunni esimeses jaamas (kirjutamine → tunnid 57 ja 58; kuulamine → 56 ja 58; lugemine → 57 ja 59; rääkimine → 56, 58 ja 59). Moodulit ei korrata.`),
      retire('060_t_self', V5_MOCK),
    ],
  },
}, {
  'a2b1-056': 'KUUL L→S', 'a2b1-057': 'LUGU R→W', 'a2b1-058': 'AVAS L→S', 'a2b1-059': 'RÄÄK R→S', 'a2b1-060': 'PROOV',
});
