# Kokkuvõte — õpilase kokkuvõtte andmemudel (samm 1/2, ilma liideseta)

Omanik 2026-12-08: üks „Kokkuvõte” vaade õpilase kohta. Liides ootab maketi `docs/review/kokkuvote-mockup-2026-12.html`
kinnitust. See dokument kirjeldab ainult andmekihti, mida vaade loeb.

Fail: `crm-v2/src/features/students/studentSummary.js` (puhas: ei loe Firestore'i, ei kirjuta midagi, Reacti pole).
Testid: `studentSummary.test.js` (ainult väljamõeldud õppijad).

## Sisend

```
buildStudentSummary({ student, lessons, assignments, recordings, harjuta, course, now, describe? })
```

| väli | allikas (Firestore / teenus) | mida loetakse |
|---|---|---|
| `student` | `students/{id}` | `level`, `targetLevel`, `enrollments` (estimateLevels) |
| `lessons` | tunnipäevik (normalizeLesson) | `id`, `date`, `status` ('Toimunud', 'Puudus…', 'Tühistatud'), `topic`, `notes`, `topicLessonId` |
| `assignments` | `worksheetAssignments` (normalized) | `status`, `completedAt`, `dueDate`, `score {correct,total,pct,perGoal}`, `errorLog`, `worksheetDoc`, `lessonId`, `phase`, `title` |
| `recordings` | `lessonRecordings` (toores; siin `groupRecordings`) | `startedAt`, `status`, `transcript`, `analysis {checked, errors[{said,corrected,kind,unsure,source}], speech}` |
| `harjuta.stats` | `petLessonStats` | rääkimise hinnang (skillEstimate) |
| `harjuta.words` | `studentWords` | `box`, `reviews`, `reviewedAt` (sõnavara, unustatud sõnad) |
| `harjuta.grammar` | `users/{uid}.practice.grammar` | `points`, `wrong` (grammarStats.js) |
| `harjuta.days` | `users/{uid}.practice.days` | Harjuta päevad (harjumus) |
| `harjuta.items` | Harjuta kursuse laused (`practice/engine/extract.js`) | `lessonId`, `grammar`, `id` |
| `course.curriculum` | Õppevara (`libraryService.listCurriculum`) | moodulid ja tunnid (buildTopicCatalog), `roadmapKind`, `roadmapTag` |
| `describe` | valikuline `describeAutoErrors` (errorText.js) | stuudio-töölehe `errorLog {key, answer}` → vale / õige |

## Väljund

- `verdict { sentence, nextStep, tone }` — numbrid `studentVerdict.js` ahelast (skillEstimate + autoSkills), lause teeb
  `verdictSentence()` 8 kriteeriumist, ilma protsentideta ja ainult mõõdetud kriteeriumidest:
  - tugevad (≥ 75 %, kuni 2) ainult keeleoskustest (maketi järgi kohalkäimist ei kiideta); nõrk (< 60 %, madalaim)
    võib olla ka kohalkäimine või kodune töö;
  - „Kõik oskused on ühtlased …” / „… vajavad veel tööd” ainult siis, kui mõõdetud on vähemalt 3 keeleoskust;
  - andmeid vähe: alla 3 toimunud tunni „pärast 3 tundi …”, muidu „vaja töölehti ja salvestatud tunde”.
  `nextStep`, `tone` ja `parentText` räägivad sellest, mida lause nimetab. `studentVerdict` tekst jääb muutmata
  (SkillEstimateCard).
- `criteria[8] { key, label, pct|null, trend|null, noData, basis }` — kuulamine, lugemine, kirjutamine, rääkimine,
  grammatika, sõnavara, kohalkäimine, kodutöö + Harjuta. `pct` = sama number, mida näitab „Õpilase hinnang”
  (keeleoskused: % teest sihttasemeni; kirjutamine, kohalolek, kodutöö: absoluutne %). Andmeid pole → `noData: true`,
  `pct: null`, mitte 0.
  - `trend`: viimased 30 päeva miinus eelmised 30 (kohalolek, kodutöö + Harjuta, kirjutamine); keeleoskustel
    skillEstimate'i 4 nädala trend (28 päeva). Kui ühes aknas on liiga vähe andmeid → `null`.
  - Kodutöö + Harjuta = kodutööde % ja Harjuta harjumuse % keskmine (kui ainult üks on olemas, siis see).
    Harjuta harjumus: 3 päeva nädalas = 100 % (`HARJUTA_WEEK_GOAL`) — **eeldus, vajab omaniku kinnitust**.
  - **Rääkimine salvestustest (ainult admin, 2026-12-09):** kui töölehtedel rääkimise andmeid pole (`noData`), lisab
    vaade (`speakingFromSpeech`, `kokkuvoteView.js`) reale `speech { text, note, trend, basis }` „Kõne taseme” järgi
    (`lesson-recording/speechLevel.js` v2, samad salvestused): `text` = tase või vahemik („A2+ … B1”), `note` =
    „tundide salvestustest” (usaldus keskmine / kindel) või „esialgne”; `trend` = astmete vahe 30 päeva tagusega (siis
    taset polnud → `null`). `buildStudentSummary`, otsuse lause ja `parentText` jäävad töölehtede andmetele; õpetaja
    näeb rida nagu enne (nagu „Kõne areng” — ainult admin).
- `mistakes[≤4] { key, label, ruleId, count, sources, example {wrong, right} }` — viimase 5 toimunud tunni ajast
  (päevik + salvestused; tunde pole → 30 päeva): salvestuste `analysis.errors` (ilma `unsure`) ja töölehtede
  `errorLog`. Rühmitus: grammatikareegel `ruleForFix(said, corrected)`; kui reeglit ei leia, analüsaatori vealiik
  (`kind`), töölehel ülesande nimi.
- `lessons[≤4] { date, lessonId, title, note, tag }` — `tag`: 'puudus' (puudumine), 'hästi' / 'kordame'
  (sama päeva salvestatud tunni `lessonVerdict` toon; salvestuseta tunni teema töölehtede % ≥ 75 / < 50), muidu `null`.
- `course { courseTitle, modulesTotal, modulesDone, currentModule {key,title}, lastModuleCheck {pct, grade, title, date}, noData }`
  — moodul on läbitud, kui kõik tema tunnid on toimunud õpetajaga või kolm lehte tehtud; hinne `gradeSuggestion.js`.
- `review[≤5] { kind: 'grammar'|'sentence'|'word', id, label, why }` — **ainult juba toimunud tundidest**
  (`coveredPool`, omanik 2026-12-01), grammatika enne: nõrgad grammatikateemad, siis „Minu vead” laused, siis unustatud
  sõnad (`box 0` pärast kordamist).
- `beforeLesson { sentence, twoMistakes, review }` — õpetajale / Paspartule enne tundi.
- `parentText` — sama otsus lihtsate sõnadega, ilma protsentide ja numbriteta (inimene saadab).
- `noData` — ükski kriteerium ei ole mõõdetud.

## Lüngad (allikat veel pole või on nõrk)

1. **Mooduli kontroll** — leitakse tunni liigi järgi (tabel allpool). `a2-097`, `a2-099` ja `b1b2-089` (proovieksamid)
   on õppekavafailides nüüd `assessment` (agent/check-kinds). Piirangud: baasi `curriculumLessons` kirjed ei muutu ise
   — kuni `roadmapKind` pole seal uuendatud (omaniku loal), Kokkuvõte neid kolme kontrolliks ei loe; production'i
   väärtusi pole päris baasist kontrollitud (ainult repositooriumi koodist). `b1noor` 1. tund (sisenemistest) on `check`
   ja loetakse: õppekavaandmetes eraldi diagnostika liiki pole. `a2-001` ja `a2b1-001` (lähtediagnostika) ei loeta.
2. **Harjuta harjumuse norm** — 3 päeva nädalas on eeldus.
3. **Sõnavara trend** — kaardi `box` ajalugu ei salvestata, trend ainult töölehtede sõnavaraülesannetest.
4. **Kuulamine** — ainult töölehtede kuulamisülesanded (`g_listen`); tunnisalvestus kuulamist ei mõõda.
5. **Stuudio-töölehe vead** vajavad `describe`'i (errorText.js) — vaade peab selle kaasa andma, muidu jäävad need vead
   välja (vanad `given/correct` kirjed loetakse ka ilma).
6. **Õpetaja tunnimärkus** tuleb ainult päeviku `notes` väljast; „räägib 38 % ajast” (maketis) tuleb `lessonTrend`ist
   ja selle teksti teeb vaade.
7. Maketi alapealkiri („Viimase 5 tunni põhjal · 41 vastust …”) — loendurid on `criteria[].basis` ridades, ühte rida
   mudel veel ei tee.

## Tunni liik (`curriculumLessons.roadmapKind`, andmefailides `kind`)

Allikad: `data/keelesepp-*.json`, `crm-v2/src/features/curriculum/*Curriculum.js` ja vanad paigalduslehed (git ajalugu:
`haldus-*-roadmap`, C1 paigaldus), mis kirjutasid `roadmapKind: lesson.kind`.

| kursus (tunni id) | väärtused | kontroll |
|---|---|---|
| Eesti keel A2 (`a2-`) | `grammar`, `vocabulary`, `communication`, `reading`, `listening`, `writing`, `integrated`, `assessment` | `assessment` |
| Eesti keel B1 (`a2b1-`), B2 (`b1b2-`) | `lesson`, `assessment` (sh vahe- ja lõpphindamine) | `assessment` |
| C1 (`est-c1-`) | `theme`, `grammar`, `assessment` | `assessment` |
| Eesti keel 9. ja 12. klass (`ek9`, `ek12`), B1 noortele, käänded | `theme`, `check` | `check` |
| English A2, B1, B2 | `theme`, `check` | `check` |
| Matemaatika | `theme`, `check` (Kontrolltöö, Proovieksam) | `check` |
| Lastele (`kidsCurriculum.js`) | `theme`, `project`, `check` (= „Pidu”) | **mitte ükski**: `check` + `roadmapTag: 'Pidu'` on pidu |
| B1 eksamiks (`b1ekspCurriculum.js`), kooli ainekavad (`tools/school-plans`) | `theme` | — |

Väärtusi `exam` ja `moduleCheck` andmetes ei ole.

Reegel (`checkByKind`): liik `assessment` või `check` → kontroll; muu liik → **ei ole** kontroll (pealkiri ega lehe
märge seda ei muuda). Ainult liigita tunni või õppekavavälise lehe puhul kehtivad vanad tunnused: tunni `assessment` /
`format: 'exam'` / `type: 'test'`, `worksheetDoc.meta.assessment` / `format: 'exam'`, pealkiri „Kontroll …”.
