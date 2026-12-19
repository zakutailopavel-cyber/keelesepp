# KeeleSepp lastele: pühapäevased grupid 5–6, 6–7 ja 8–9 a

Owner 2026-10-28: three Sunday groups (up to 5 children) with a full lesson plan, colouring pages, tracing and home tasks.
Source of truth in code: `crm-v2/src/features/worksheet-generator/admin/course/kids/program56.js`, `program67.js`, `program89.js` (content), `kids/sheets.js` (three sheets a lesson), `crm-v2/src/features/curriculum/kidsCurriculum.js` (Õppevara records and the teacher's plan minute by minute). Campaigns: `features/campaigns/kidsCampaigns.js`.
Owner 2026-11-28 (5–6, 6–7 and the club): one Sunday = ONE lesson of ONE topic in two parts of 45 minutes with a snack between them, the topic taken wider (every lesson has a second game `game2` on the same topic); no half-empty pages. The plan's steps and minutes are written once, in `kids/plans.js` (`youngParts`, `clubParts`): `kids/sheets.js` prints the short form on top of „1. osa” and „2. osa”, `kidsCurriculum.js` writes the long form into the CRM lesson — the two always agree (test in `kidsCurriculum.test.js`).
Sheets per lesson (5–6, 6–7): „1. osa · 45 min” (the teacher's plan next to the chant, the Kriksu comic in k56 lessons 1–4, the words, picture cards; 6–7: the reading card next to the phrases), „2. osa · 45 min” (the plan, board game in k56 1–4, picture matching, counting + a letter hunt side by side, colouring by numbers, tracing — at most three rows; lessons without pictures to match get a framed drawing box), „3 Kodus vanemaga” (parents' note in Russian, colouring, tracing; 6–7: tracing next to a word-order task; the party lesson: the certificate). Optional lesson fields for the layout: `letter`, `count2`, `single`, `introIn`, `wordColumns`, `orderCount`, `draw`, `drawMm`. Page fill is measured in the sheet lab (`/sheet-lab.html?set=course:<id>:<phase>`); the rule is ≥ ~75 % a page, ≥ ~60 % the last page of a part. For 8–9: 1 „Loeme”, 2 „Harjutame keelt”, 3 „Kirjutame ja räägime” — full sheets since 2026-11-06 (content `kids/school89.js`): 1 = before reading, words with forms + Russian, words with pictures, text (~85 words in lesson 1 → ~145 by lesson 10–12) with 5 short-answer questions, true/false, choice, „Keelekast” (the lesson's focus with a Russian hint), a first use; 2 = rule, „Mäletad?”, 7–8 auto-checked exercises (easy → harder); 3 = model text, sentence starters, plan, writing 5–7 sentences, one-minute talk with prompts, parents' note, „Ma oskan”.
Blocks used: `coloring`, `tracing`, `counting`, `letterhunt`, `readcard` (engine/blocks/kids.jsx); pictures `public/kids-art/*.svg` (`node scripts/kids-art.mjs`).

**Teacher sheet apart from the pupils' sheets (owner 2026-11-29, built 2026-12-20).** No „Õpetajale” plan on any pupils'
sheet of k56 / k67 / k11 any more (test `noPlanOnSheets` in `kids.test.js`). The plan is the lesson's teacher sheet
(`kids/teacherSheet.js`): it rides as `meta.teacherPage` on every sheet of the lesson (`courseSheet.js`, staff only,
„Õpetaja leht” next to the sheet, hidden in print) and prints on its own with
`node tools/kids-print/teacher-sheet.mjs <id…> --out <dir> [--date d]` (A4 PDF + PNG, local, no database).
Two sources: a lesson's own detailed `run` — `{ hook, prepare, part1: [step], snack: [[et, ru]], part2: [step], after }`,
step = `{ min, name, where: 'leht N · lk N · ülesanne N', do (Russian), say: [[Estonian, Russian]] }`, 45 + 45 minutes
(test) — or, without a run, the steps of `plans.js`. The CRM plan (`kidsCurriculum.js`) uses the same run, so the CRM
and the teacher sheet agree. Lessons with a run: k11-006, k56-003, k56-004 (20.12.2026). Every new Sunday lesson that is
prepared for a real Sunday gets a run; the page numbers („lk”) are checked on the rendered A4 pages.
Club sheet 1 now opens with „Tunni sõnad” and „Raskemad sõnad” side by side. New optional lesson fields: club `story` +
`storyAndTasks` (the comic and the two written tasks), `homeLetter` (a home letter on sheet 2; „Ma oskan” then comes
before the home part), `planLines`; 5–6 / 6–7 `wordList`, `homeCount`, `homeDraw`, `draw1` + `drawInGame` (the drawing is
the first half of the game, no step of its own), `second` (the second small task even with a board game),
`practiceDraw` („if there is time, or at home”, no minutes), `color2How`, `homeOral` (the home page = the parents' note + one drawing to talk about), run `home` (the home line of the teacher sheet).
Owner 2026-12-20 (evening): speaking first, print as little as possible — at most one printed page per child a lesson (plus a short speaking home page for the preschool), shared card sets for the teacher, everything else shown on the screen; the run says per step what is on the screen („экран: leht N · lk N · ülesanne N”). New kids picture `gingerbread` (piparkook);
the butterfly colouring has five numbered regions.

## Eelkool pühapäeviti (5–6-aastased) — 2 × 45 min söögipausiga, Eelkool 5–6 a

Goal: Laps saab aru lihtsatest korraldustest, ütleb enda kohta lihtsa lause, teab umbes 120 sõna, loeb kümneni ja tunneb tähti.

| # | Teema | Laps oskab | Sõnad |
|---|---|---|---|
| 1 | Tere! Mina olen … | Laps tervitab, ütleb oma nime ja jätab hüvasti. | tere, head aega, mina, poiss, tüdruk, ema, isa |
| 2 | Värvid | Laps nimetab kuus värvi ja leiab õige värvi pildilt. | punane, sinine, kollane, roheline, must, valge, õun, pall, banaan, päike, puu |
| 3 | Numbrid 1–10 | Laps loeb kümneni ja ütleb, mitu asja on pildil. | üks, kaks, kolm, neli, viis, kuus, seitse, kaheksa, üheksa, kümme |
| 4 | Minu pere | Laps nimetab pereliikmeid ja ütleb: „See on minu ema.” | ema, isa, vend, õde, vanaema, vanaisa, beebi |
| 5 | Mänguasjad | Laps nimetab mänguasju ja ütleb, mis talle meeldib. | pall, nukk, kaisukaru, auto, klotsid, rong, õhupall |
| 6 | Loomad | Laps nimetab koduloomi ja metsloomi ning ütleb, mis häält nad teevad. | koer, kass, kala, lind, jänes, karu, hiir, siga, kana |
| 7 | Toit | Laps nimetab toite ja ütleb, mis talle maitseb. | õun, banaan, pirn, leib, piim, juust, porgand, maasikas, muna, küpsis |
| 8 | Riided ja ilm | Laps nimetab riideid ja ütleb, mis ilm on. | müts, kindad, saapad, jope, püksid, kleit, sokid, vihm, päike, lumi |
| 9 | Minu keha | Laps nimetab kehaosi ja täidab korraldusi („Puuduta nina!”). | pea, silmad, nina, suu, kõrvad, käed, jalad, kõht, hambahari |
| 10 | Tähed ja häälikud: A, E, I, O, U | Laps tunneb täishäälikuid, leiab need sõna algusest ja kirjutab järele. | auto, ema, isa, õun, uks, orav, ilus |
| 11 | Tähed ja häälikud: Õ, Ä, Ö, Ü ja M, L, S | Laps tunneb eesti tähti Õ, Ä, Ö, Ü, loeb esimesi silpe (MA, LA, SA) ja kirjutab järele. | õun, jänes, öö, üks, maja, lill, sokk |
| 12 | Pidu: näitame, mida oskame | Laps esineb vanematele: tervitab, ütleb luuletuse ja nimetab sõnu piltide järgi. | tere, pere, loomad, toit, mänguasjad, värvid, täht, süda |

## Kooliks valmis pühapäeviti (6–7-aastased) — 2 × 45 min söögipausiga, Kooliks valmis 6–7 a

Goal: Laps loeb silpe ja lühikesi sõnu, kirjutab oma nime ja trükitähti, saab aru vähemalt 20 klassi korraldusest ja vastab tervete lausetega.

| # | Teema | Laps oskab | Sõnad |
|---|---|---|---|
| 1 | Kool ja klass | Laps nimetab klassi asju ja täidab korraldusi: istu, tõuse, kuula, vaata, kirjuta. | kool, õpetaja, laud, tool, pliiats, vihik, raamat, käärid, seljakott |
| 2 | Minu päev | Laps räägib oma päevast: hommikul ärkan, päeval mängin, õhtul magan. | hommik, päev, õhtu, öö, ärkan, söön, mängin, magan, pesen |
| 3 | Häälikud ja tähed: A, E, I, O, U | Laps eristab täishäälikuid, kuuleb neid sõna alguses ja kirjutab trükitähti. | auto, ema, isa, onu, uks, orav, ilus |
| 4 | M, L, S, T ja esimesed silbid | Laps loeb silpe MA, LA, SA, TA ja lühikesi sõnu: ema, isa, sai, maja, lill. | maja, lill, sai, sokk, tool, tasku |
| 5 | K, P, N, R ja sõnad | Laps loeb ja kirjutab kahesilbilisi sõnu: kala, pall, nukk, rong, karu. | kala, pall, nukk, rong, karu, kass, porgand |
| 6 | Eesti tähed Õ, Ä, Ö, Ü | Laps hääldab ja kirjutab õigesti Õ, Ä, Ö, Ü ning loeb sõnu õun, jänes, öö, üks. | õun, jänes, öö, üks, käärid, müts, sõber |
| 7 | Numbrid 1–20, pluss ja miinus | Laps loeb kahekümneni, ütleb „rohkem” ja „vähem” ning lahendab lihtsa ülesande. | üksteist, kaksteist, viisteist, kakskümmend, pluss, miinus, rohkem, vähem |
| 8 | Nädalapäevad: täna, homme, eile | Laps nimetab nädalapäevi ja ütleb, mis päev on täna. | esmaspäev, teisipäev, kolmapäev, neljapäev, reede, laupäev, pühapäev, täna, homme, eile |
| 9 | Aastaajad ja ilm | Laps nimetab aastaaegu ja kirjeldab ilma: talvel sajab lund, suvel on soe. | talv, kevad, suvi, sügis, lumi, vihm, soe, külm |
| 10 | Muinasjutt: Jänes ja porgand | Laps kuulab lühikest muinasjuttu, paneb pildid õigesse järjekorda ja jutustab lihtsate lausetega. | jänes, porgand, aed, karu, hiir, tõmbab, suur, väike |
| 11 | Pildi kirjeldamine | Laps kirjeldab pilti: pildil on maja, puu ja päike; maja on punane. | pildil on, maja, puu, päike, lill, koer, suur, väike |
| 12 | Minu esimene raamat | Laps teeb oma väikese raamatu (pilt + lause igal lehel) ja loeb selle vanematele ette. | raamat, pilt, lause, mina, minu pere, mulle meeldib |

## Eesti keel 2.–3. klassile pühapäeviti (8–9-aastased) — 60 min, 2.–3. klass 8–9 a

Goal: Laps loeb umbes 150-sõnalist teksti ja vastab küsimustele, kirjutab 5–7-lauselise jutu, kasutab küsisõnu ja lihtminevikku ning räägib minuti oma teemal.

| # | Teema | Laps oskab | Sõnad |
|---|---|---|---|
| 1 | Minu kool | Laps räägib oma koolist, klassist ja lemmikainest. | klass, õpetaja, klassivend, klassiõde, tund, vahetund, lemmikaine, matemaatika, kehaline kasvatus, söökla |
| 2 | Sõbrad ja mängud | Laps kirjeldab sõpra ja räägib, mida nad koos mängivad. | sõber, sõbrad, mängima, peitust, palli, lauamäng, õues, koos, naljakas, abivalmis |
| 3 | Minu hobid | Laps räägib oma hobidest: mulle meeldib …, ma käin … trennis. | hobi, trenn, ujuma, joonistama, tantsima, laulma, lugema, jalgpall, malet, harjutama |
| 4 | Linn ja tee kooli | Laps kirjeldab teed kooli ja küsib teed: kus? kuhu? kust? | tänav, ristmik, foor, buss, pood, park, otse, paremale, vasakule, lähedal |
| 5 | Loodus ja loomad | Laps kirjeldab metsaloomi: kus nad elavad ja mida nad söövad. | mets, orav, rebane, siil, põder, karu, pesa, urg, talveuni, pähklid |
| 6 | Jõulud ja talvepühad | Laps räägib, kuidas tema pere jõule tähistab, ja kirjutab lühikese jõulukaardi. | jõulud, kuusk, kingitus, jõuluvana, piparkook, küünal, ehtima, laulma, jõululaupäev, häid jõule |
| 7 | Raamatud ja lood | Laps jutustab loetud loo ümber: algus, keskpaik, lõpp. | raamat, muinasjutt, tegelane, algus, lõpp, kõigepealt, siis, lõpuks, raamatukogu, lugema |
| 8 | Söök ja tervis | Laps räägib tervislikust toidust ja oma päevamenüüst. | hommikusöök, lõuna, õhtusöök, puder, köögiviljad, puuviljad, tervislik, magus, vesi, trenn |
| 9 | Ilm ja aastaajad | Laps kirjeldab ilma ja räägib, mida ta eri aastaaegadel teeb. | ilm, temperatuur, kraadi, sajab, paistab, tuul, pilvine, libe, lumememm, kelgutama |
| 10 | Minu pere ja kodu | Laps kirjeldab oma peret ja kodu: mitu tuba, kus mis asub. | korter, maja, tuba, köök, elutuba, magamistuba, vannituba, rõdu, naabrid, kodu |
| 11 | Projekt: minu lemmikloom või hobi | Laps koostab plakati ja valmistab ette 1-minutilise esitluse. | projekt, plakat, esitlus, pilt, pealkiri, fakt, sest, aga, huvitav, tutvustama |
| 12 | Esitlus vanematele | Laps esitleb oma projekti vanematele, vastab küsimustele ja hindab oma edusamme. | esitlus, küsimus, vastus, publik, aplaus, tubli, õppisin, oskan, tänan, tunnistus |

## Vestlusklubi 10–12-aastastele (A1–A2) — 20 kohtumist, 2 × 45 min söögipausiga, Klubi 10–12 a

Owner 2026-11-15: a speaking club for ~11-year-olds (start 16.11); then „5 модулей по 4 урока, урок = одна встреча 2 по 45”,
each meeting checked separately three times (methodology + visual). Content: `kids/club/module1…5.js` (composed by
`kids/club11.js`, field reference there); sheets `kids/sheets.js` clubLesson; teacher's plan: steps in `kids/plans.js`
clubParts, CRM text `kidsCurriculum.js` clubPlan (part 1 · snack · part 2, Russian, minute by minute; a 3-minute movement
break in each part; project meetings: 12 min talks).
Records `k11-001…020`, level „Klubi 10–12 a”, modules `k11-module-01…05`; meeting 4 of a module = Projekt
(roadmapTag „Projekt”), meeting 20 = Pidu with parents.
Sheets per meeting since 2026-11-28 (no free-layer openers any more; sheet numbers in all texts: 1 = part 1, 2 = part 2,
3 = cards):
„1. osa · 45 min” — the plan next to the words with Russian, „Räägime nii” with the sentence frames, the pair-work
table; page 2: the dialogue with gaps and the Kriksu comic (meetings 1–4) or „Kirjuta lünka” + „Pane sõnad järjekorda”
(meetings 5–20);
„2. osa · 45 min” — the plan, the snack box, „Leia keegi, kes / kellel …”, the board game (meetings 1–3), the plan of
the one-minute talk, „Ma oskan”, the parents' note and — without a board game — the home crossword; certificate on 020;
„3. Kaardid · prindi enne tundi” — question cards, „Raskemad sõnad”, extra cards, „Veel sõnu”, word cards with
pictures, pair cards and role cards A/B; a meeting may set `cardOrder` so that the pages fill up.
Pictures: kids-art (new: cake, gift, glasses, school, newspaper, film, money) and A2 word pictures (`a2:kook` is köök!).

Teacher feedback after meeting 1 (2026-11-16): the pair speaking tasks worked best and took the most time; building a
sentence was hard at first, then better; the picture words were too easy; the written tasks of sheet 2 went very fast.
Changes in every meeting: `words2` — 8 harder words („Raskemad sõnad”: explain-it cards on sheet 1, list on sheet 2,
used in the gaps and the crossword); `frames` — 4 sentence builders with sest / aga / siis („Lauseehitaja”, said in
pairs); `pair` — an information-gap pair task (A/B cards on sheet 1, answer table on sheet 2); question ↔ answer
matching removed; the last 2 question cards need an answer with „sest”; the teacher's plan has new lesson-1 timings
and 4 backup speaking games without writing (Seleta sõna, Kuum tool, Lauseahel, 20 küsimust).

| # | Moodul | Kohtumine | Laps oskab |
|---|---|---|---|
| 1 | 1 Mina ja minu inimesed | Tere! Mina olen … | Laps tutvustab ennast (nimi, vanus, kool, klass, elukoht, mis talle meeldib) ja küsib samu küsimusi teiselt. |
| 2 | 1 Mina ja minu inimesed | Minu pere ja lemmikloom | Laps räägib oma perest ja lemmikloomast ning küsib teiselt: Kas sul on …? |
| 3 | 1 Mina ja minu inimesed | Minu sõber | Laps kirjeldab sõbra välimust ja iseloomu ning arvab ära, kellest teine räägib. |
| 4 | 1 Mina ja minu inimesed | Projekt: See olen mina | Laps teeb plakati „See olen mina” ja esitleb seda: nimi, pere, lemmikloom, sõber, hobi; vastab teiste küsimustele. |
| 5 | 2 Talv ja pühad | Riided ja ilm | Laps kirjeldab ilma ja oma riideid ning ütleb, mida ta paneb selga. |
| 6 | 2 Talv ja pühad | Talv ja jõulud | Laps räägib talvest, jõuludest ja uuest aastast oma peres, soovib häid pühi ja ütleb, mida ta soovib. |
| 7 | 2 Talv ja pühad | Sünnipäev ja kingitused | Laps kutsub sõbra sünnipäevale, soovib õnne, räägib kingitustest ja ütleb, mis kuus on tema sünnipäev. |
| 8 | 2 Talv ja pühad | Projekt: Klubi talvepidu | Laps valmistab koos teistega klubi talvepeo (kutse, menüü, mäng, esinemine), kordab mooduli sõnu ja esineb peol. |
| 9 | 3 Minu päev | Kool ja koolipäev | Laps räägib oma koolipäevast ja lemmikainest ning palub klassis asja. |
| 10 | 3 Minu päev | Minu päev ja kell | Laps räägib oma päevast kellaaegadega ja küsib: Mis kell sa ärkad? |
| 11 | 3 Minu päev | Hobid ja vaba aeg | Laps räägib oma hobidest ja trennist, küsib teiselt ja kutsub sõbra kaasa. |
| 12 | 3 Minu päev | Projekt: Klubi ajaleht | Laps teeb klubikaaslasega intervjuu, räägib temast (ta ärkab, ta käib …) ja kirjutab loo klubi ajalehte. |
| 13 | 4 Söök ja linn | Toit ja kohvik | Laps räägib, mis talle maitseb, tellib kohvikus süüa ja küsib hinda. |
| 14 | 4 Söök ja linn | Poes: hinnad ja raha | Laps ostab poes või turul, küsib hinda, ütleb, kui palju ta tahab (kilo, karp), ja ütleb hindu eurodes. |
| 15 | 4 Söök ja linn | Minu linn ja tee | Laps räägib oma linnast ja kodu ümbrusest, küsib ja juhatab teed. |
| 16 | 4 Söök ja linn | Projekt: Linnamäng | Laps mängib klassis linnamängu: küsib ja juhatab teed, ostab ja tellib eesti keeles ning räägib, mida meeskond tegi. |
| 17 | 5 Tervis, meedia ja reisid | Sport ja tervis | Laps nimetab kehaosi, räägib spordist ja ütleb, mis tal valutab. |
| 18 | 5 Tervis, meedia ja reisid | Filmid, mängud ja telefon | Laps räägib filmidest, mängudest ja telefonist, ütleb oma arvamuse ja räägib, mida ta eile vaatas või mängis. |
| 19 | 5 Tervis, meedia ja reisid | Reisime Eestis | Laps räägib, kus ta on käinud ja kuhu ta tahab sõita, ostab pileti ja küsib, mis kell rong või buss läheb. |
| 20 | 5 Tervis, meedia ja reisid | Klubi pidu ja viktoriin | Laps esitleb ennast ja oma teemat vanematele, vastab küsimustele ja mängib viktoriini kõigil klubi teemadel. |

## Production

- `curriculumLessons/k56-001…012, k67-001…012, k89-001…012` and their three sheets (published) — installed 2026-10-28 with create-only records.
- `curriculumLessons/k11-001…020` and their three sheets (published) — 001…012 installed 2026-11-15 (create-only), rewritten the same day to the 5-module order before any use (no assignments, no teacher edits); 013…020 created.

## Rules after the methodist's review (2026-11-28)

- A word stands next to a picture only when the picture shows exactly that word. No picture — the word is shown by gesture or a real thing and is listed in the teacher's plan („Слова без картинки”). The test `kids.test.js` keeps an allow-list.
- 5–6: the lesson's words are picture cards (not a word list) when the lesson has at least three pictures; tracing rows are big letters and strokes only (no word in lessons 1–4, later one short word in capitals); no syllables, no small letters; lessons 10–11 are sounds and big letters, lesson 11 also reviews lessons 1–9 by stations.
- 6–7: lessons 1–2 are oral (`oral`); letters are taught in the order 3 vowels → 4 M L S T → 5 K P N R → 6 Õ Ä Ö Ü → 8 H V → 9 D G → 10 J B (`newLetters`); a reading card has only letters already taught; a one-syllable word is never split (LILL, SAI, PALL; two syllables: TAS-KU, KE-VAD); the child fills in one letter, a number, or a short word from a box (lessons 11–12); the home word order task starts in lesson 8. Three new classroom commands a lesson (`COMMANDS_67` in `kids/plans.js`).
- Part 2 of 5–6 and 6–7: movement → paper (≤ 10 min) → the second game on the carpet → paper (≤ 10 min) → round-up; colouring at most 8 minutes (the rest at home). Part 1 has the first game only.
- Club 10–12: five steps a part with real minutes; what is printed under the plan as „Если останется время (или домой)” has no minutes. A meeting whose pair work needs the past tense has the line „Minevik” in the phrase frame (`lesson.past`, k11-008).
- New optional lesson fields: `oral`, `newLetters`, `letters` (a row of big letters to point at), `traceTitle`, `gapsTitle`, `gapsHow`, `gapsBank`, `draw1` (a drawing box in part 1), `ask`, `past` (club).

## Real illustrations and lessons that vary (owner 2026-12-20)

Owner: „Картинки хочу нормальные и чтобы уроки были не шаблонные”. Rules for every new or reworked kids lesson:

- **Pictures the children look at are real children's-book illustrations**, not the line icons: friendly characters with
  faces and emotions, scenes, black-white-blue (`TEXTBOOK_ART_BIBLE.md` §2), no text in the picture. The same cast
  everywhere: Mia (dark pigtails with blue ties, fringe, freckles, blue dress with a white collar; in winter a blue coat and a
  white hat with a blue pom-pom), Kriksu (white puppy, one black ear on the picture's right, blue scarf) and Mia's family
  (ema, isa, vanaema, vanaisa, vend ~9, õde ~3, beebi). The line icons of `kidsPictures.js` stay only for colouring.
- Files `crm-v2/public/kids-art/ill/<id>.webp` (≤ 150 KB), one brief per picture in `admin/course/kids/illustrations.js`
  (`KIDS_ILLUSTRATIONS`: lesson, format, word, scene, learning job, alt). A lesson uses a picture as `'ill:<id>'` in
  `words`, comic panels, `pictureStory` and `screen`; `kids.test.js` checks brief + file + size and that every brief is used.
- Generation: Codex image generation (`~/.keelesepp-helpers/astra.sh -w … -i cast.png -- "$(cat prompt)"`), a cast sheet
  first and attached to every request, one picture per word/scene; every picture checked (exact word, same cast, no text,
  hands and faces) — the dizainer agent did the strict QA of the 2026-12-20 set (26 pictures, all accepted).
- **A lesson does not follow the weekly skeleton.** Each lesson gets its own opening (a surprise box with the Kriksu puppet,
  a story told in pictures with „Mis edasi?”, a puppet scene) and activities that fit the topic (show-and-tell, „Kes
  puudub?”, a finger song, a role play, a scene acted in threes, a guessing game, a speaking challenge). Still oral, ≤ 1
  printed page per child, shared game sets printed once, 2 × 45 min + snack, one topic, the teacher sheet minute by
  minute (Estonian to say + Russian to do + which sheet/picture to show).
- New optional fields: `screen` (5–6: part 2 = board game + big scene picture + big picture cards, no paper tasks;
  `screen.mascot` puts the illustrated Kriksu on the board's surprise squares, boardgame `data.mascot`), `subtitles`
  (the lesson's own sheet subtitles), `chantTitle`, `cardColumns`, `pictureStory` (club: [title, instruction,
  [[picture, sentence]]] at the top of sheet 1). Examples: k56-004 „Minu pere”, k11-006 „Talv ja jõulud”.
