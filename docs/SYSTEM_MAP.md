# Süsteemi kaart: kes kirjutab → kus on → kes loeb → mida inimene näeb

Audit 2026-12-10, roll kontrollija. Kood: `origin/main` `2b8eba3`. Production: **ainult lugemine** (kogud, väljade
täituvus, koondarvud; nimesid ega tekste siin pole). Midagi ei kustutatud ega muudetud.

Märgid: **töötab** · **surnud** (kirjutatakse, keegi ei loe / loeb, keegi ei kirjuta) · **dubleeritud** ·
**katki** (samm ei jõua järgmiseni) · **seisab** (kood on, andmeid pole või need on vanad).

## 1. Kaart

```mermaid
flowchart LR
  subgraph tund[Tund]
    R[lessonRecordings: heli] --> M((Mac: transkribeerija))
    M --> T[transcript]
    M --> A[analysis: errors, summary, focus, profile]
    M --> P[petLessonStats: kõneosakaal, 6 lauset]
  end
  A --> SL[Kõne tase / areng<br/>arvutatakse brauseris, ainult admin]
  A --> KV[Kokkuvõte / õpilase aju]
  A --> PR[parentReports + parentSpeech] --> V[Vanema kabinet]
  P --> H[Harjuta ja Minu vead]
  P --> PET[Lemmikloom]
  A -. õpetaja parandused ei jõua .-x H

  subgraph lehed[Töölehed]
    WA[worksheetAssignments: answers, score, teacherGrade]
  end
  WA --> AS[autoSkills / skillEstimate / levelCurve]
  AS --> KV
  WA -. teacherGrade, skillMap ei mõjuta .-x KV

  H --> UP[users.practice.learnDays]
  UP --> KAB[Õpilase kabinet, Kokkuvõte]
  UP -. riskiloend ja õpilase pilt ei näe .-x RISK[retention / learnerSnapshot]

  subgraph kursus[Kursus]
    CL[curriculumLessons] --> L[lessons.topicLessonId]
  end
  L --> HC[„Mis kursusel õpilane on”<br/>mitu eri reeglit] --> H
  HC --> KV

  K[schedule: kalender] --> L
  AM((live-auto-mark)) --> L
  L --> BAL[Paketijääk / kuujääk] --> INV[invoices]
  BOT((Paspartu bot)) --> L
  BOT --> TASK[tasks, Telegram]
  A --> BOT
```

## 2. Mehhanism → tarbija → seis

| Mehhanism | Kes tarbib | Seis |
|---|---|---|
| Salvestus → transcript → analysis → profile | analüüsi aken, Kokkuvõte, Kõne areng, vanema kokkuvõte | töötab |
| `analysis.profile.info.*` | mitte keegi (teadlikult informatiivne) | surnud seni, kuni pole vaadet; productionis veel 0 (tuli 12-09) |
| „Kõne tase” | ainult admin, ei salvestata | dubleeritud (vt „Rääkimine” §3) |
| „Pole viga” (`errorReview`) | graafik, Harjutuse valik, boti kokkuvõte seda ei loe | katki (tase `speechLevel.js` ei arvesta), aga **seni 0 kasutust** |
| Õpetaja suulised parandused (262 viga 2954-st) | analüüs, käsitsi „sõnakaardid” | katki Harjutuse suunas — koodis tahtlik (`analysis.js:429`, `errorHomework.js:52`) |
| `petLessonStats.practice` → Harjuta | õpilane | töötab (191 dokumenti) |
| Töölehed: `answers`, `score` | õpilane, õpetaja, autoSkills, skillEstimate, Kokkuvõte | töötab |
| `teacherGrade`, `teacherFeedback` | ainult kuvatakse (kabinet, e-kiri, tööde loend) | katki: ei mõjuta ühtegi taset ega lampi |
| `students.skillMap` (õpetaja oskuste hinded) | ainult „Areng” kaart ja hindamise aken | katki + võtmed segamini (`rääkimine` ja `Rääkimine`) |
| `worksheetAssignments.writingProfile` | `main`-is puudub, ainult PR #1678 | ei ole veel |
| `users.practice.learnDays` | kabinet, Kokkuvõte | katki: `retentionRisk`, `learnerSnapshot`, `activityFeed`, `lastSeenOf` loevad vana `practice.days` |
| Teema märkimine → `lessons.topicLessonId` → kursus | Harjuta, Kokkuvõte, Teekond | katki osaliselt: kiirmärkimise nupud annavad eri tulemuse |
| Kalender → `lessons` → pakett / kuujääk → arve | finantsvaated | töötab (kaks eri jäägimehhanismi, mõlemad algavad `lessons`-ist); finantse ei muudetud |
| Paspartu bot ← `analysis.summary` | õpetaja/omanik Telegramis | katki: loeb `tooleda`/`arendada`, Mac kirjutab `raske`/`jargmiseks` |
| Paspartu boti kood | töötab Macis | **repo koopia on maha jäänud** (bot 1643 vs 2316 rida, crm-worker 439 vs 721) |
| Transkribeerija koopia Macis | töötab | sama mis repo (erinevad ainult testid / abifailid) |
| `activityLog` (3478) | UI-s lugejat ei leitud | surnud ekraanil (jääb auditijäljeks) |
| `assistantAlerts` + `refreshSchoolAssistant` (iga tund) | ainult iseennast | surnud |
| `lessonDraftsApi`, `learningSessionApi`, `learningProfileEvidenceApi` | klienti pole | surnud; `lessonDrafts`, `publishedLessons`, `learningSessions`, `learningEvidence` viimati 2026-09 |
| `interactiveAssignments` | v2 ainult loeb vanu | seisab (1 dokument, 09-10) |
| `whiteboardElements` teenus (`liveLessonWhiteboard.js`) | keegi ei impordi | surnud kood |
| financeApi: `tariffs`, `package-products`, `student-packages(/adjust)`, `line-allocations`, `lessons/journal`, `reset-invoice-payments` | UI-s ega botis kutsujat ei leitud | surnud liides (finantsotsus omanikul) |
| `lessons.newWords/covered/grammar/nextNotes/comment` | vanad vaated | seisab: viimati 2026-09-04 |
| `studentInitialAssessments` | ainult oma paneel | seisab (2, viimati 08-13), taset ei mõjuta |
| `progressPoints` | „keeleoskuse” kõver | seisab (2 dokumenti; viimati 11-04) |
| `lessonMoments`, `livePolls`, `studentFollowups`, `studentMonologueNotes` | on vaated | seisab: 0 dokumenti alates 11-04 |
| `levelMeasurements`, `trainingCourses`, `parentSpeech`, `parentReports` | on vaated | 0 dokumenti; osa uued (11-27 … 12-09), vara hinnata |
| `mediaAssets`, `worksheetBlockTemplates`, `studyDirections`, `plannerBatches`, `teacherPayouts`, `workSessions` | on vaated | seisab: 0 dokumenti |

## 3. Sama asi mitmes kohas eri moodi

| Suurus | Kohad |
|---|---|
| Õpilase „%” | `levelCurve` (omandatud eesmärgid), `skillEstimate` („tee sihini”), `levelPercent` (#1677, % taseme sees; #1678 toob sama faili teise liidesega), kursuse moodulid X/Y, `AutoSkillsCard`, Harjuta teema %, lemmiklooma % |
| Üks `progressPoints` rida, kaks tähendust | `SkillEstimateCard.jsx:77` salvestab „tee sihini %”, `levelCurve.js` loeb seda kui „% sellest tasemest” (seni 0 sellist punkti) |
| „Rääkimine” | Kõne tase (profiil), kõneosakaal (`autoSkills`, `skillEstimate`), `skillMap`, tasememõõtmine |
| Mis kursusel | `practice/studentPractice.js` (< 2 tundi → uusim toimunud tund), `students/studentSummary.js` (< 2 → kaardi kursus), `selfStudyModel.js`, `skillEstimate.js` (ainult kaardi samm) |
| Kohalkäimine / kodutöö | 60 päeva (`studentVerdict.js`) vs 30 päeva (`studentSummary.js`) |
| „Eesmärk omandatud” | ≥ 2 lehte ja ≥ 70 % (`levelCurve`), ≥ 80 % ühel lehel (`monthSteps`), kõik punktid (`petModel`) |
| Vead / täpsus | `autoSkills` loeb ka õpetaja ja ebakindlad vead, `skillEstimate` ja `studentSummary` filtreerivad kumbki isemoodi |
| Tunni teema | kalendri kiirmärkimine kirjutab **soovitatud** tunni teemaks, „Märkimata tunnid” ainult staatuse, auto-mark tühja |

## 4. Production: kui palju päriselt täitub

Aktiivne õpilane = arhiivimata ja ühendamata kaart, kellel on 2026-11-09 … 12-09 tund või salvestus: **72**
(122 kaardist; 240 dokumenti kokku).

| Andmed | Aktiivsetest |
|---|---|
| tund `lessons`-is | 71 |
| neist kursuse tunniga (`topicLessonId`) | 51 |
| tasemega töölehti kunagi | 49 (määratud viimase 30 p jooksul 39; tulemus 30) |
| õpilase konto / käinud 30 p | 50 / 42 |
| salvestus, transcript, analüüs, profiil | 28 (neist teise masinkontrolliga `review` 20) |
| sõnad / korratud | 36 / 27 |
| Harjutuses vähemalt korra / viimase 7 p | 22 / 9 |
| grammatika Harjutuses | 2 |
| `teacherGrade` / `skillGrades` / `selfAssessment` | 10 / 6 / 5 |
| `skillMap` / `studyPlan` / `progressPoints` | 7 / 2 / 1 |
| `analysis.profile.info`, `writingProfile` | 0 / 0 |

- Harjutuses viimase 14 päeva jooksul aktiivseid 15; vana `practice.days` näeb neist **1** → ülejäänud 14 on riskiloendile
  ja „õpilase pildile” nähtamatud.
- Tunnid 11-09 … 12-09: 315; kursuse tunniga 142, ainult teksti-teemaga 65, teemata 108 (sh 78 „Toimunud”).
- Töölehed: 759 (uued 443, pooleli 159, tehtud 157; tehtutest õpetaja üle vaadatud 26).
- Salvestused: 286 (valmis 277; päringu ajal 12-09 õhtul ootas 5 järjekorras ja 2 olid „recording” — Mac töötab ainult
  tööaknas alates 02:00; 2 `failed` ffmpeg-vigaga, üks 10-19).

## 5. Kümme parandust kasu järjekorras

1. Harjutuse päevad töötajate vaadetesse (`learnDays`): `retention/retentionRisk.js`, `learner/learnerSnapshot.js`, `learner/activityFeed.js`, `services/firebase/presence.js`.
2. Enne #1678 ühendamist üks `levelPercent` ja üks otsus, mis „%” õpilane ja õpetaja näevad: `learner/levelPercent.js`, `students/skillEstimate.js`, `students/SkillEstimateCard.jsx`, `progress-points/levelCurve.js`.
3. Üks „mis kursusel” funktsioon Harjutusele, Kokkuvõttele ja Teekonnale: `practice/studentPractice.js`, `students/studentSummary.js`, `self-study/selfStudyModel.js`.
4. Märkimine annab alati sama tulemuse (kinnitatud teema ühe puudutusega, mitte vaikne oletus ega tühi): `calendar/CalendarPage.jsx`, `calendar/UnmarkedLessonsCard.jsx`, `functions/live-auto-mark-core.js` (functions = omaniku deploy-luba; liides = enne makett).
5. Õpetaja hinne mõjutab pilti: `teacherGrade` ja `skillMap` → `students/autoSkills.js`, `students/brainSummary.js`; ühtlustada `skillMap` võtmed (`homework/skillGrades.js`, andmeid ainult lugemisel).
6. Paspartu: lugeda `raske`/`jargmiseks` ja arvestada „Pole viga”: `tools/paspartu/tools/crm-worker.mjs` **ja** Maci koopia.
7. Boti Maci kood tagasi reposse ilma isikuandmeteta (repo on avalik!): `tools/paspartu/*` ← `~/.keelesepp-helpers/tasks-bot`.
8. Üks aken ja üks „omandatud” reegel: `students/studentVerdict.js`, `students/studentSummary.js`, `learner/monthSteps.js`, `progress-points/levelCurve.js`.
9. Ebaõnnestunud korduv analüüs ei tohi kustutada eelmist `analysis`-t: `tools/lesson-transcriber/index.js:368-376`; samas kaaluda „Pole viga” arvestamist `lesson-recording/speechLevel.js`-is ja õpetaja paranduste Harjutusse laskmist (omaniku otsus).
10. Surnud serveriosad välja (alles omaniku loal, andmeid ei kustutata): `refreshSchoolAssistant` / `assistantAlerts`, kolm klientita API-t (`functions/index.js`, `functions/main.js`), `services/firebase/liveLessonWhiteboard.js`.

## 6. Mida ei kontrollitud

- Koodikaart on staatiline lugemine; ekraane läbi ei klõpsatud, teste ei käivitatud. „Lugejat ei leitud” = ei leitud
  `crm-v2/src`, `functions`, `tools`, juurfailidest ja boti koopiast; enne eemaldamist kontrollida uuesti.
- Kontrollija ise kontrollis koodist või productionist üle: parandused 1, 2 (failide kattumine), 4 (arvud), 6, 7, 9 ning
  `assistantAlerts`. Parandused 3, 5, 8, 10 ja §3 ülejäänud read põhinevad abiagentide koodilugemisel (failiviidetega).
- Finantsloogikat ei hinnatud, ainult seost „märgitud tund → jääk → arve”.
- Storage'i failid, Telegrami sisu ja Cloud Functions'i logid jäid vaatamata.
