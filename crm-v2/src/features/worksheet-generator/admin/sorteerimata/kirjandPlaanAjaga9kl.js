// Kirjand plaani järgi ja ajaga · 9. klass, eesti keel emakeelena (owner 2026-12-21, a 60-minute lesson for one
// 9th-grade pupil preparing for the põhikooli eesti keele lõpueksam; essay ≥ 200 words, docs/NATIVE_ESTONIAN_9_12_PLAN.md).
// Built from the pupil's own essay „Kas internet aitab või takistab mul õppida?”: ideas only named, no explanation or
// example, the end repeats the start, every sentence „Internet saab aitama siis, kui …”, one short paragraph; grammar —
// saama + da, the partitive object, plural forms, „paljudel inimestel”, present negation, the partitive after numerals.
// Sheet 1 for the pupil (warm-up → sentence variety → one paragraph → plan → 40-minute essay + self-check), sheet 2 for the
// teacher (timing, how to run each step, the exam's essay grid, what to note as goals). Right answers only in the tasks'
// own answer fields and in the teacher's notes; open answers (tasks 2–5) have model answers in the key, never a strict one.
import { B } from '../course/blocks.js';
import { box, heading, newPage, note, readTable } from './build.js';

const P = 'srt-kp9';
// the planning block with as many lines per prompt as a handwritten answer needs
const plan = (id, title, instruction, prompts, lines) => B.planning(id, title, instruction, prompts, lines);
// the essay: ruled lines for ≈ 200–250 handwritten words, the word goal (counter on screen) and the exam-practice time
const essay = (block, lines, minutes) => ({ ...block, data: { ...block.data, lines, minutes, minWords: 200, maxWords: 300 } });

const SHEET = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________   Kuupäev: ______________'),

  // (1) 5-minute warm-up: her own error types, one error per sentence, strict key
  note(B.errorfix(`${P}-1`, 'Soojendus (5 min): paranda viga.', 'Igas lauses on **üks** viga. Kirjuta lause õigesti.', [
    ['Internet saab aitama siis, kui ma ei tea, kuidas ülesannet teha.', 'Internet saab aidata siis, kui ma ei tea, kuidas ülesannet teha.'],
    ['Ma otsin internetist mingi informatsioon.', 'Ma otsin internetist mingit informatsiooni.'],
    ['Kui ma teen mingi ülesanne, tulevad telefoni teated.', 'Kui ma teen mingit ülesannet, tulevad telefoni teated.'],
    ['Mul on olnud palju olukorra, kus internet aitas.', 'Mul on olnud palju olukordi, kus internet aitas.'],
    ['Mul olid mingit plaanid, aga ma ei jõudnud neid teha.', 'Mul olid mingid plaanid, aga ma ei jõudnud neid teha.'],
    ['Väga palju inimest tekib küsimus, kas internet on kasulik.', 'Paljudel inimestel tekib küsimus, kas internet on kasulik. | Väga paljudel inimestel tekib küsimus, kas internet on kasulik.'],
    ['Ma ei saab keskenduda, kui telefon on laual.', 'Ma ei saa keskenduda, kui telefon on laual.'],
    ['Kirjandis oli ainult kolm lõik.', 'Kirjandis oli ainult kolm lõiku.'],
  ], 'full', 'g_keel'), [
    '1 saab **aidata** — saama + da-tegevusnimi (saab aidata, saab leida), mitte ma-vorm.',
    '2 **mingit informatsiooni** — otsima nõuab alati osastavat sihitist.',
    '3 **mingit ülesannet** — tegevus kestab (teen parajasti) → osastav sihitis.',
    '4 palju **olukordi** — palju + mitmuse osastav.',
    '5 **mingid** plaanid — alus on mitmuse nimetavas, täiend ühildub: mingid plaanid.',
    '6 **Paljudel inimestel** tekib küsimus — omajalause: kellel? tekib (alalütlev), mitte „palju inimest”.',
    '7 ma ei **saa** — eituses olevikus ilma pöördelõputa: ma ei saa, ta ei saa.',
    '8 kolm **lõiku** — põhiarvsõna (v.a üks) + ainsuse osastav: kolm lõiku, kaks argumenti.',
  ]),

  // (1b) word order after a subordinate clause, „mitu” + partitive, the comma before mis/kes/et/kui (strict key)
  note(B.errorfix(`${P}-1b`, 'Sõnajärg ja koma: paranda viga.', 'Kui lause algab kõrvallausega (kui …, kuna …, kuigi …), tuleb pärast koma **kõigepealt tegusõna**: *Kui sadas, jäime koju.* Igas lauses on üks viga.', [
    ['Kui levi kadus, Marten läks randa.', 'Kui levi kadus, läks Marten randa.'],
    ['Kuna internet oli aeglane, ma ei saanud videot vaadata.', 'Kuna internet oli aeglane, ei saanud ma videot vaadata. | Kuna internet oli aeglane, ei saanud videot vaadata.'],
    ['Kui telefon on teises toas, ma keskendun paremini.', 'Kui telefon on teises toas, keskendun ma paremini. | Kui telefon on teises toas, keskendun paremini.'],
    ['Kuigi ma õppisin kaua, kontrolltöö oli raske.', 'Kuigi ma õppisin kaua, oli kontrolltöö raske.'],
    ['Mul on mitu sõbrad, kes elavad teises linnas.', 'Mul on mitu sõpra, kes elavad teises linnas.'],
    ['Eile vaatasin ma mitu videod.', 'Eile vaatasin ma mitu videot.'],
    ['Ma arvan et internet aitab õppida.', 'Ma arvan, et internet aitab õppida.'],
    ['Õpetaja kes meil eesti keelt annab, on range.', 'Õpetaja, kes meil eesti keelt annab, on range.'],
    ['See on raamat mida ma eile lugesin.', 'See on raamat, mida ma eile lugesin.'],
  ], 'full', 'g_keel'), [
    '1–4 sõnajärg: kõrvallause ees → pealauses tegusõna kohe pärast koma (läks Marten, ei saanud ma, keskendun ma, oli kontrolltöö).',
    '5–6 **mitu** + ainsuse osastav: mitu sõpra, mitu videot (nagu kolm lõiku).',
    '7–9 koma enne *et, kes, mis, kui*; kui kõrvallause on keset lauset, koma ka selle lõppu: Õpetaja, kes …, on range.',
  ]),

  // (2) sentence variety: open answers, model answers in the teacher's key only
  note(B.transformation(`${P}-2`, 'Ära alusta iga lauset ühtemoodi.', 'Iga lause on kirjutatud nagu „Internet … siis, kui …”. Kirjuta lause ümber noole järel antud sõnaga ja lisa oma mõte: miks? mis siis juhtub?', [
    ['Internet saab aidata siis, kui ma ei saa ülesandest aru.  → sest', '', ''],
    ['Internet takistab siis, kui telefon on laual.  → kuigi', '', ''],
    ['Internet saab aidata siis, kui on vaja kiiresti midagi leida.  → näiteks', '', ''],
    ['Internet takistab siis, kui ma vaatan õhtul videoid.  → mistõttu', '', ''],
    ['Internet saab aidata siis, kui ma õpin võõrkeelt.  → teisalt', '', ''],
    ['Internet takistab siis, kui ma kopeerin vastuse.  → seega', '', ''],
  ], 'full', 'g_lause'), [
    'Avatud ülesanne: õige on iga lause, mis kasutab antud sõna, on grammatiliselt korras ja lisab mõtte (põhjus, vastuolu, näide, tagajärg). Näidisvastused:',
    '1 Internet aitab mul õppida, sest kui ma ülesandest aru ei saa, leian sealt selgituse või õppevideo.',
    '2 Kuigi internetis on palju kasulikku, ei suuda ma keskenduda, kui telefon on laual ja teated tulevad.',
    '3 Internetist leiab infot väga kiiresti. Näiteks leidsin eelmisel nädalal viie minutiga ajaloo kontrolltöö jaoks vajalikud aastaarvud.',
    '4 Õhtuti vaatan sageli lühivideoid, mistõttu jääb kodutöö tegemata või teen selle kiirustades.',
    '5 Internet aitab võõrkeelt õppida, sest seal on filmid ja laulud. Teisalt võib tõlkerakendus teha töö minu eest ära.',
    '6 Kui ma kopeerin vastuse internetist, ei pea ma ise mõtlema. Seega ei jää teadmised meelde ja kontrolltöös on raske.',
    'Jälgi: sest/kuigi/mistõttu ees koma; „näiteks”, „teisalt”, „seega” lause alguses — koma järele ei panda.',
  ]),

  // (3) paragraph builder: one claim → explanation, own example, conclusion
  note(plan(`${P}-3`, 'Ehita üks lõik: väide → selgitus → näide → järeldus.', 'Väide: **„Internet aitab mul kodutöid teha.”** Kirjuta selle järele kolm osa, igaüks 1–2 lauset. Koos on see üks hea sisulõik.', [
    'Selgitus: miks see nii on? (sest …, kuna …)',
    'Näide oma elust: millal see juhtus? (Näiteks eelmisel nädalal …)',
    'Järeldus: mida see näitab? (Seega … / Seepärast …)',
  ], 2), [
    'Näidislõik: Internet aitab mul kodutöid teha. Kui ma tunnis ülesandest aru ei saanud, saan kodus vaadata õppevideot, kus teema seletatakse samm-sammult lahti. Näiteks eelmisel nädalal ei osanud ma lahendada protsendiülesandeid, aga pärast kümneminutilist videot sain kõik kodused ülesanded õigesti tehtud. Seega võib internet olla nagu teine õpetaja, kui kasutada seda targalt.',
    'Kontrolli: kas näide on päriselt tema elust (aeg, koht, aine)? Kas järeldus ütleb midagi enamat kui väide?',
  ]),

  // (4) plan grid for a new topic, exam style
  (box(`${P}-4-teemad`, 'Kirjandi teemad: vali üks.', [
    '**A** Kas sotsiaalmeedia teeb noori õnnelikumaks?',
    '**B** Kas nutitelefon peaks koolitunnis keelatud olema?',
    '**C** Kas noortel on tänapäeval lihtsam elada kui nende vanematel?',
    'Kirjuta plaani märksõnad, mitte terveid lauseid. Iga argument: **väide + selgitus + näide** (oma elust, sõbra elust, loetust).',
  ])),
  note(plan(`${P}-4`, 'Tee plaan (5 min).', 'Minu teema: A / B / C (tõmba ring ümber). Plaan on kirjandi 40 minuti sees.', [
    'Sissejuhatus: mis on probleem ja miks see on oluline? Kuidas ma alustan (küsimus, olukord, lugu)?',
    '1. argument — väide · selgitus · näide',
    '2. argument — väide · selgitus · näide',
    '3. argument (võib olla vastuargument: „Teisalt …”) — väide · selgitus · näide',
    'Lõpetus — minu vastus küsimusele + uus mõte (soovitus, järeldus, pilk tulevikku). Mitte sissejuhatuse kordus!',
  ], 3), [
    'Näidisplaan (teema A): Sissejuhatus — peaaegu kõigil klassikaaslastel on telefonis kolm-neli sotsiaalmeediaäppi; küsimus, kas „meeldimised” teevad õnnelikuks. 1. väide: aitab sõpradega ühenduses olla — selgitus: suvel ollakse eri kohtades — näide: klassi vestlusgrupp, kus lepitakse kokku. 2. väide: võrdlemine teeb kurvaks — selgitus: teised näitavad ainult ilusat — näide: puhkusepildid, ise kodus. 3. väide (teisalt): ajaraisk ja uni — selgitus: lõputu kerimine — näide: kell üks öösel veel telefonis. Lõpetus: õnnelikumaks teeb ainult siis, kui ise piire seada — soovitus: äpi taimer, telefon öösel teises toas.',
    'Hea plaan: kolm erinevat argumenti (mitte üks mõte kolm korda), igaühel konkreetne näide, lõpetuses midagi uut.',
  ]),

  // (5) the timed essay on its own page + self-check
  newPage(note(essay(B.writing(`${P}-5`, 'Kirjuta kirjand (40 minutit): vähemalt 200 sõna.', '**Vähemalt 200 sõna (alla 150 sõna = 0 punkti).** Esimesele reale pealkiri. 4–5 lõiku: sissejuhatus, 2–3 sisulõiku, lõpetus — iga lõik uuelt realt. Algus kell ______  Lõpp kell ______  **Vahekontroll 20 minuti pärast: vähemalt 80 sõna** (sõnu: ______). Lõpus: sõnu kokku ______.', [12, 40], [], 0, 'g_kirjand'), 30, 40), [
    'Hinda kirjandit õpetaja lehe tabeli järgi (sisu 20, õigekiri 10, sõnavara ja stiil 5, ülesehitus 5 = 40 p).',
    'Alla 150 sõna või teemast mööda → eksamil 0 punkti. Loe sõnad kokku koos õpilasega.',
  ])),
  // the essay page holds ≈ 20 handwritten lines; the rest of 200+ words goes here (paper only needs it, a screen grows)
  essay(B.writing(`${P}-5b`, 'Kirjandi järg.', 'Kui eelmine leht sai täis, jätka siin.', [0, 40], [], 0, 'g_kirjand'), 10, 0),
  B.rubric(`${P}-kontroll`, 'Kontrolli enne äraandmist (viimased 5 minutit).', 'Märgi linnuke, kui see on tehtud.', [
    'Sõnu on vähemalt 200 (alla 150 = 0 punkti). Loe kokku: ______ sõna.',
    'Kirjandis on 4–5 lõiku, iga lõik algab uuelt realt.',
    'Igas sisulõigus on väide + selgitus + näide.',
    'Kasutasin vähemalt 3 eri lausetüüpi (nt sest …, kuigi …, näiteks …, seega …).',
    'Lõpetus ei korda sissejuhatust: seal on minu vastus ja uus mõte.',
    'saama + da: saab aidata, saab leida (mitte „saab aitama”).',
    'Osastav: otsin mingit infot, palju olukordi, mitu sõpra; eitus: ma ei saa. Pärast kui-lauset tegusõna: Kui …, läks ta …; koma enne et, kes, mis, kui.',
  ]),
];

const TEACHER = [
  heading(`${P}-t1`, '', '**Eesmärk:** õpilane kirjutab 40 minutiga plaani järgi vähemalt 200-sõnalise jutustava-arutleva kirjandi, kus iga argument on selgitatud ja näitega, lauseehitus on mitmekesine ning lõpetus ei korda sissejuhatust. Tund on ehitatud õpilase enda kirjandi „Kas internet aitab või takistab mul õppida?” vigadele. **Lähtetase:** peamised nõrkused on arendamata mõtted (ainult nimetatud, ilma selgituse ja näiteta), ühesugused laused ning õigekiri/grammatika (umbes 18–20 viga 100 sõna kohta). Toona jäi kirjand lühikeseks, sest kirjutamine katkestati — täna **kontrollime**, kas ta jõuab ajaga kirjutada üle 200 sõna.'),
  box(`${P}-t2`, 'Tunni käik (60 min)', [
    '**0–8 · Soojendus: vigade parandus (ül 1–2).** Õpilane parandab laused üksi, siis loete koos. Iga vea juures küsi reeglit: *miks saab aidata? miks mingit? miks läks Marten?* Need on tema enda kirjandi vead. Kui aega jääb väheks, ül 2 lõpp koju.',
    '**8–12 · Lausete mitmekesisus (ül 3).** Näita tema kirjandist 2–3 lauset „Internet saab … siis, kui …”. Ül 3 suuliselt, 1–2 lauset kirjalikult; ülejäänud koju. Rõhuta koma enne *sest, kuigi, mistõttu*.',
    '**12–15 · Üks lõik (ül 4).** Õpilane ütleb selgituse, näite ja järelduse suuliselt, kirjutab ühe neist. Küsi: „Millal see sinuga juhtus?” — näide peab olema konkreetne (aeg, aine, olukord). Näidislõigu (võtmes) loe ette alles pärast tema oma.',
    '**15–55 · Kirjand ajaga (ül 5–6, 40 min).** Kontrollime, kas ta jõuab 40 minutiga üle 200 sõna — seepärast kirjutamist ei katkesta. 5 min plaan (teema A/B/C, märksõnad) → 30 min kirjutamine → 5 min kontroll lehe lõpu nimekirja järgi. Plaani kontrolli kiirelt (3 eri argumenti? näide igal? lõpus uus mõte?), aga ära kirjuta seda tema eest. Kirjuta algus- ja lõpuaeg üles. 20 minuti pärast vahekontroll: õpilane loeb sõnad (vähemalt 80) — kui vähem, ütle: „Lisa igale argumendile näide.” Ütle „jäänud 10 minutit” ja „5 minutit — kontrolli”. Kirjutamise ajal ei aita ega paranda.',
    '**55–60 · Kokkuvõte.** Loete koos sõnad kokku. Õpilane ütleb, mida ta seekord teisiti tegi kui interneti-kirjandis. Hindamine pärast tundi allpool oleva tabeli järgi.',
  ]),
  box(`${P}-t3`, 'Õpetajale: eksami raam', [
    'Põhikooli eesti keele lõpueksamil on kirjand jutustav-arutlev, vähemalt 200 sõna, 40 punkti, aega kuni 90 minutit. Tunnis kirjutame 40 minutiga — lühem aeg harjutab plaani järgi kirjutamist.',
    'Alla 150 sõna või teemast kõrvale → 0 punkti. Õigekeelsussõnaraamatut eksamil kasutada ei saa.',
  ]),
  readTable(`${P}-t4`, 'Kirjandi hindamine (40 p)', 'Osa, Max, Punktid', [
    'Sisu | 20 | 20 · 15 · 10 · 5 · 1',
    'Õigekiri | 10 | vigu 0–2 → 10 · 3–4 → 8 · 5–8 → 6 · 9–11 → 3 · 12+ → 1',
    'Sõnavara ja stiil | 5 | 5 · 4 · 3 · 2 · 1',
    'Ülesehitus | 5 | 5 · 4 · 3 · 2 · 1',
    'Kokku | 40 | alla 150 sõna või teemast mööda = 0 p',
  ]),
  box(`${P}-t4b`, 'Mida hinnates vaatan', [
    '**Pikkus (kontroll enne hindamist):** loe sõnad kokku. Alla 150 sõna → 0 p, olgu sisu kui hea tahes. Eksami nõue: vähemalt 200 sõna.',
    '**Sisu:** teema avatud, oma seisukoht selge; argumendid **selgitatud ja näidetega** (oma kogemus); jutustav osa toetab arutlust; lõpetus annab vastuse ega korda algust.',
    '**Õigekiri:** loe kokku õigekirja-, kirjavahemärgi- ja grammatikavead (saama + ma, sihitise kääne, mitmus, eitus, sõnajärg pärast kõrvallauset, koma). Realistlik lähiaja eesmärk: **9–11 viga** (3 p), mitte kohe 5–8 — praegu on umbes 18–20 viga 100 sõna kohta.',
    '**Sõnavara ja stiil:** täpne ja mitmekesine sõnavara; laused ei alga kõik ühtemoodi; kõnekeelt ega kordusi („internet saab … siis, kui …”) pole.',
    '**Ülesehitus:** pealkiri; sissejuhatus, 2–3 sisulõiku, lõpetus; lõigud loogilises järjekorras, sidesõnad lõikude vahel.',
  ]),
  readTable(`${P}-t5`, 'Hindamisleht', 'Osa, Punktid, Märkus', [
    'Sisu | ____ / 20 | ______________________________',
    'Õigekiri (vigu: ____) | ____ / 10 | ______________________________',
    'Sõnavara ja stiil | ____ / 5 | ______________________________',
    'Ülesehitus | ____ / 5 | ______________________________',
    'Kokku (sõnu: ____) | ____ / 40 | ______________________________',
  ]),
  box(`${P}-t6`, 'Pärast tundi: mida märkida eesmärkideks', [
    '**Sisu:** mitu argumenti on selgitatud ja näitega (0–3)? Kas lõpetus kordab algust? → eesmärk nt „Iga argument: väide + selgitus + näide”.',
    '**Ülesehitus:** mitu lõiku? kas pealkiri on olemas?',
    '**Lausete mitmekesisus:** mitu korda algab lause sama mudeliga? kas kasutas sest / kuigi / seega / näiteks?',
    '**Grammatika:** vigu kokku (eesmärk 9–11)? Kas saama + ma, sihitise kääne (mingi → mingit), mitmus (olukorra → olukordi), eitus, arvsõna / mitu + osastav, sõnajärg pärast kui-lauset ja koma tulevad uuesti? Iga korduv viga → üks eesmärk ja 3 lauset järgmise tunni soojenduseks.',
    '**Pikkus (kontroll):** kas jõudis 40 minutiga üle 200 sõna? Kas vahekontrollis oli 80? Kui jah, pikkus pole eesmärk; kui ei, lisa eesmärk „Vähemalt 200 sõna 40 minutiga”.',
    '**Aeg:** kas jõudis 40 minutiga lõpuni ja jäi aega kontrolliks? Kui ei, järgmine kord plaan 5 min, kirjutamine 30 min — kell laual.',
  ]),
];

export const KIRJAND_PLAAN_AJAGA_9KL = {
  id: 'srt-kirjand-plaan-ajaga-9kl',
  title: 'Kirjand plaani järgi ja ajaga · 9. klass emakeel',
  level: '9. klass',
  added: '2026-12-21',
  lessonTypeLabel: 'Tund',
  minutes: 60,
  description: [
    'Kirjand plaani järgi ja ajaga, 9. klass, eesti keel emakeelena (60 min): põhikooli lõpueksami jutustav-arutlev kirjand (≥ 200 sõna).',
    'Leht 1 „Kirjand plaani järgi” — õpilasele: vigade parandus, sõnajärg ja koma, lausete mitmekesisus, üks lõik (väide → selgitus → näide → järeldus), plaan uuel teemal, kirjand 40 minutiga + enesekontroll.',
    'Leht 2 „Õpetajale · tunni plaan ja hindamine” — tunni käik minutite kaupa, eksami hindamistabel (sisu 20, õigekiri 10, sõnavara ja stiil 5, ülesehitus 5) ja mida pärast tundi eesmärkideks märkida.',
  ].join('\n'),
  goal: 'Õpilane kirjutab 40 minutiga plaani järgi vähemalt 200-sõnalise kirjandi, kus iga argument on selgitatud ja näitega ning lõpetus ei korda sissejuhatust.',
  goals: {
    g_keel: 'Parandab oma kirjandi grammatikavead: saama + da, osastav sihitis, mitmus, eitus, arvsõna / mitu + osastav, sõnajärg pärast kõrvallauset, koma.',
    g_lause: 'Kirjutab mitmekesiseid lauseid: sest, kuigi, näiteks, mistõttu, teisalt, seega.',
    g_loik: 'Ehitab sisulõigu: väide, selgitus, näide oma elust, järeldus.',
    g_kirjand: 'Kirjutab plaani järgi 40 minutiga vähemalt 200-sõnalise kirjandi (alla 150 sõna = 0 punkti).',
    g_use: 'Kasutab õpitut oma tekstis.',
  },
  sheets: {
    discover: {
      label: '1 Kirjand plaani järgi',
      title: 'Kirjand plaani järgi ja ajaga',
      subtitle: '9. klass · eesti keel emakeelena · lõpueksami kirjand',
      blocks: SHEET,
      teacherPage: {
        goal: 'Kirjand plaani järgi ja ajaga (60 min). Tunni käik ja hindamistabel: leht „Õpetajale · tunni plaan ja hindamine”.',
        notes: ['Ül 1–2 vastused on võtmes; ül 3–5 on avatud, näidisvastused võtmes. Kirjandit hinda 40 punkti skaalal; kontrolli enne sõnade arvu (≥ 200, alla 150 = 0 p).'],
      },
    },
    practice: {
      label: '2 Õpetajale · tunni plaan ja hindamine',
      title: 'Kirjand plaani järgi ja ajaga',
      subtitle: 'Õpetajale · 9. klass · eesti keel emakeelena · 60 min',
      blocks: TEACHER,
    },
  },
};
