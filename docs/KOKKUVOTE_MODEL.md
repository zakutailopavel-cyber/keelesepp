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
| `course.curriculum` | Õppevara (`libraryService.listCurriculum`) | moodulid ja tunnid (buildTopicCatalog), `assessment`/`format: 'exam'` |
| `describe` | valikuline `describeAutoErrors` (errorText.js) | stuudio-töölehe `errorLog {key, answer}` → vale / õige |

## Väljund

- `verdict { sentence, nextStep, tone }` — `studentVerdict.js` (sama ahel mis SkillEstimateCard: skillEstimate + autoSkills).
- `criteria[8] { key, label, pct|null, trend|null, noData, basis }` — kuulamine, lugemine, kirjutamine, rääkimine,
  grammatika, sõnavara, kohalkäimine, kodutöö + Harjuta. `pct` = sama number, mida näitab „Õpilase hinnang”
  (keeleoskused: % teest sihttasemeni; kirjutamine, kohalolek, kodutöö: absoluutne %). Andmeid pole → `noData: true`,
  `pct: null`, mitte 0.
  - `trend`: viimased 30 päeva miinus eelmised 30 (kohalolek, kodutöö + Harjuta, kirjutamine); keeleoskustel
    skillEstimate'i 4 nädala trend (28 päeva). Kui ühes aknas on liiga vähe andmeid → `null`.
  - Kodutöö + Harjuta = kodutööde % ja Harjuta harjumuse % keskmine (kui ainult üks on olemas, siis see).
    Harjuta harjumus: 3 päeva nädalas = 100 % (`HARJUTA_WEEK_GOAL`) — **eeldus, vajab omaniku kinnitust**.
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

1. **Mooduli kontroll** — eraldi „mooduli kontrolli” välja pole; kontroll leitakse Õppevara tunni `assessment` /
   `format: 'exam'` / `type: 'test'` või töölehe `worksheetDoc.meta` või pealkirja „Kontroll …” järgi.
2. **Harjuta harjumuse norm** — 3 päeva nädalas on eeldus.
3. **Sõnavara trend** — kaardi `box` ajalugu ei salvestata, trend ainult töölehtede sõnavaraülesannetest.
4. **Kuulamine** — ainult töölehtede kuulamisülesanded (`g_listen`); tunnisalvestus kuulamist ei mõõda.
5. **Stuudio-töölehe vead** vajavad `describe`'i (errorText.js) — vaade peab selle kaasa andma, muidu jäävad need vead
   välja (vanad `given/correct` kirjed loetakse ka ilma).
6. **Õpetaja tunnimärkus** tuleb ainult päeviku `notes` väljast; „räägib 38 % ajast” (maketis) tuleb `lessonTrend`ist
   ja selle teksti teeb vaade.
7. Maketi alapealkiri („Viimase 5 tunni põhjal · 41 vastust …”) — loendurid on `criteria[].basis` ridades, ühte rida
   mudel veel ei tee.
