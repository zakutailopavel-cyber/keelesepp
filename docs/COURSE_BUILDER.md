# Kursuse koostaja („Uus kursus”) — veebis loodud kursused

Omanik kinnitas maketi 20.12.2026 („да, начинай с создания курса”). Makett: `printimiseks/kursus-makett/makett.png`
(väljaspool koodi). Eesmärk: omanik ja õpetajad loovad **uue kursuse veebis**, kirjutavad selle tunnid tavalises töölehe
konstruktoris ja paluvad abilisel kursust **nende näidise järgi** jätkata. Seni olid kursused ainult koodis
(`crm-v2/src/features/curriculum/*Curriculum.js`, `worksheet-generator/admin/course/**`); need jäävad alles muutmata.

## Kasutamine (samm-sammult)

1. **Õppevara → ＋ Loo uus → 🎓 Kursus** („moodulid → tunnid → 3 lehte”).
2. Dialoog **„Uus kursus”**: Kursuse nimi, Aine (Eesti keel / Emakeel / Inglise keel / Matemaatika), Tase algus → siht
   (keeled CEFR A1–C2, emakeel ja matemaatika 1.–12. klass), Kellele (Täiskasvanud / Noored 13–18 / Lapsed / Kool (emakeel)),
   Tunni pikkus (min), Tunde kokku (plaan), Tunni kuju (Avasta · Harjuta · Kasuta | Üks leht | Vaba). **„Loo kursus”** →
   kursuse leht. Nimi peab olema Õppevaras uus (nimi = tunni tase-kiip; kaks sama nimega kursust jagaksid üht kiipi).
3. Kursuse leht `/library/courses/<kursuse-id>`: vasakul moodulid (`1. Mina ja minu päev 3/5` = valmis tunnid / kõik tunnid,
   ↑/↓ järjestus), **„＋ Lisa moodul”** (nimi + eesmärk); paremal mooduli pealkiri ja eesmärk, **„Muuda moodulit”**, tunnikaardid
   (number, pealkiri, „teema · grammatika”, lehtede kiibid **Avasta ✓ / Harjuta / Kasuta** — klõps avab selle lehe konstruktoris;
   lehte, mida veel pole, avab konstruktor tühjana ja esimene „Salvesta” loob selle), ✎ muuda tunni nime ja teemat, 🗑 kustuta
   (ainult tund, millel pole ühtegi lehte; kinnitusdialoog), **„＋ Lisa tund”** (pealkiri + lühike teema/grammatika rida).
4. Kirjuta mooduli esimesed tunnid konstruktoris (näidis). Siis **„✦ Jätka minu näidise järgi”** → leht näitab
   „Palutud: abiline teeb järgmised tunnid mustandina”. Nupp avaneb, kui moodulis on vähemalt üks õpetaja tund, millel on leht.
5. Abilise mustandid ilmuvad moodulisse katkendliku raamiga, sildiga **„abiline · mustand”** ja nuppudega **Vaata** (tunni
   lehtede ülevaade), **Kinnita** (`courseDraft: false`), **Paranda** (esimene leht konstruktoris).
6. Õppevaras on kursus oma aine all **oma tase-kiibina** (kursuse nimi) nagu teised kursused; kiibi valides on üleval riba
   „🎓 … Ava kursuse leht →”. Kui kursusel tunde veel pole, on ta Õppevaras riba „Veebis loodud kursused:” lingina.
   Lehed avaldab ja määrab õpilastele tavaline töövoog (konstruktori „Avalda”, Õppevara „Määra”).

## Andmemudel (ilma uute Firestore'i reegliteta)

`firestore.rules` on kompileeritud suuruse piiril; seda **ei muudetud**. Kõik kirjutused on `curriculumLessons`-is, kus juba
kehtib `allow write: if isStaff()` (ja alamkogus `worksheets` sama, v.a `opik`).

### Kursus = üks `curriculumLessons/{courseId}` dokument

`courseId = kursus-<slug>-<6 juhuslikku märki>` (slug: nimi väiketähtedega, õ/ä/ö/ü → o/a/o/u, muu → `-`, ≤ 32 märki).

| väli | tähendus |
|---|---|
| `type: 'course'` | **eristab kursuse tunnist** — iga tunde loetlev lugeja jätab selle vahele |
| `title` | kursuse nimi = tema tundide `level` |
| `subject` (`et`/`ek`/`en`/`ma`), `subjectLabel` | aine (Õppevara „Aine” vahekaart) |
| `levelFrom`, `levelTo` | tase algus → siht (CEFR või „N. klass”) |
| `audience` | `adults` / `teens` / `kids` / `school` |
| `lessonMinutes`, `plannedLessons` | tunni pikkus, plaanitud tundide arv |
| `lessonShape` | `three` (Avasta·Harjuta·Kasuta) / `single` (üks leht = `practice`, nimega „Leht”) / `free` (1–3 lehte) |
| `modules: [{ id, title, goal, order }]` | moodulid; `id = m-<6 märki>`, `order` 1..n |
| `continueRequests: [{ moduleId, at, byUid, byName, status, count }]` | „Jätka minu näidise järgi” palved (vt allpool) |
| `createdBy`, `createdByName`, `createdAt`, `updatedAt` | autor ja ajad (ISO) |

Kursuse dokumendil **ei ole** `level`, `roadmapManaged` ega `curriculumId` välju: `functions/sheet-builder-api.js`
(`where level ==` ja filter `roadmapManaged || curriculumId`) ning `tools/speech-calibration` ei loe seda tunniks.

### Tund = tavaline `curriculumLessons/{lessonId}` tund

`lessonId = <courseId>-t<6 märki>`. Väljad: `type: 'lesson'`, `title`, `languageFocus` ja `goal` (= „teema · grammatika” rida),
`subject` (aine nimi), `courseSubject` (aine võti), `curriculumId` = kursuse id, `curriculumTitle` = kursuse nimi,
`level` = kursuse nimi, `levelStage` = `levelTo`, `topic` = `roadmapModuleTitle` = mooduli nimi, `roadmapModuleId`,
`roadmapModuleNumber` = mooduli `order`, `roadmapModuleGoal`, `order` = `roadmapLessonNumber` = järjekord moodulis (1..n),
`roadmapManaged: true` (Õppevara näitab lehtede kiipe ja Õpik võtab tunni), `contactMinutes`, `courseDraft` (abilise mustand),
`phaseLabels: { practice: 'Leht' }` ainult `single` kursusel, `authorUid/authorName/createdBy/createdAt/updatedAt`.
Lehed: tavaline alamkogu `curriculumLessons/{lessonId}/worksheets/{discover|practice|transfer}` (konstruktor
`lessonWorksheets.js`), mille salvestus kirjutab tunnile kokkuvõtte `worksheetPhases` — kursuse leht loeb olekud sealt.

Mooduli ümbernimetamine või liigutamine kirjutab ühe `writeBatch`-iga kursuse `modules` **ja** mooduli kõigi tundide
`topic / roadmapModule*` väljad (Õppevara rühmitab nende järgi).

### Lugejad, mis jätavad `type: 'course'` vahele

Ühine abifunktsioon `crm-v2/src/features/course-builder/courseModel.js`: `isCourseDoc`, `withoutCourseDocs`, `courseDocsOf`.

- `services/firebase/library.js` `list()` → `{ curriculumLessons (ilma kursusteta), courses, exercises }`; `listCurriculum()` ilma
  kursusteta (õpilaste kabinet, iseõpe). Kõik, mis kasutab `library.list()` (Õppevara, kalender, sõnavara, Õpik/BookPage,
  ConversionQueue, RoomWorksheetPanel, Live Classroomi MaterialsPanel, mediaBank), saab tunnid ilma kursuse dokumendita.
- `features/library/libraryModel.js` `buildLibraryItems` (ka `calendar/lessonTopic.js buildTopicCatalog` → kalendri teema,
  õpilase õppeplaan, sõnavara, `self-study/selfStudyNext.js courseCatalog`).
- `services/firebase/lessonWorksheets.js` `listGeneratorLessons`; `services/firebase/sheetReuse.js` `listLessons`.
- `worksheet-studio/bookProgram.js programLessons` võtab ainult `roadmapManaged` kirjeid — kursuse dokument ei ole selline.
- Testid: `course-builder/courseModel.test.js` („readers that list lessons skip the course document”), `library.test.js`.

**Uus lugeja**, mis loeb kogu `curriculumLessons` kogu, peab kasutama `withoutCourseDocs` (või `isCourseDoc`).
Väljaspool `crm-v2/src` (tööriistad `tools/*`, `functions/*`) ei muudetud midagi: `tools/course-audit/export.cjs` loeb kõik
dokumendid ja võib kursuse dokumendi kirja panna kui lehtedeta „tunni” — see on audit, mitte avaldamine.

## Rollid ja marsruut

- Marsruut `/library/courses/:courseId` (`crm-v2/src/app/routes.jsx`, `accessPolicy.js`: `ACCESS.STAFF`) — admin ja õpetajad.
- Kursust saavad luua ja muuta kõik töötajad (sama mis Õppevara „Loo uus”); õpilased loevad kursuse dokumenti reeglite järgi
  (`courseReader`), aga ükski õpilase vaade seda ei näita.
- Lehtede avaldamine ja määramine: tavalised õigused (konstruktor, Õppevara).

## „✦ Jätka minu näidise järgi” — leping AI-koordinaatorile (v1: võrguühenduseta)

Brauser **ei kutsu ühtegi AI API-t**. Nupp lisab kursuse dokumendile palve:

```js
continueRequests: arrayUnion({ moduleId: 'm-abc123', at: '2026-12-20T10:00:00.000Z', byUid: '<uid>', byName: '<nimi>', status: 'pending', count: 2 })
```

Ühes moodulis on korraga üks `pending` palve (teine klõps ei lisa uut). Koordinaator (skript värske `origin/main` koodiga,
`docs/PROJECT_STATE.md` reeglid production-skriptide kohta, omaniku luba kirjutamiseks):

1. **Leia palved:** `curriculumLessons` `where('type','==','course')`, igas `continueRequests[*].status == 'pending'`.
2. **Loe näidis:** mooduli tunnid `where('curriculumId','==', courseId)` + `roadmapModuleId == moduleId`, järjestus `order`;
   ainult `courseDraft != true` tunnid; iga tunni lehed `curriculumLessons/{lessonId}/worksheets/{discover|practice|transfer}`
   — **avaldatud** versioon `publishedWorksheetDoc`, puudumisel mustand `worksheetDoc`. Kursuse `lessonShape`, `levelFrom/To`,
   `audience`, `lessonMinutes`, mooduli `goal` ja järgmiste moodulite nimed on kontekst.
3. **Analüüsi näidist:** plokkide järjekord ja tüübid, ülesannete arv ja liik, seletuse viis, tekstide pikkus, sõnavara.
   Pedagoogilised väravad nagu sisuagendil (`docs/CEFR_A2_B1_LEARNING_STANDARD.md` jm), kuid kursuse **õpetaja näidis on etalon**.
4. **Kirjuta `count` (vaikimisi 2) mustandtundi** samasse moodulisse, iga tund nagu `buildLessonDoc` (`courseModel.js`):
   `id = <courseId>-t<6 märki>`, kõik ülaltoodud tunniväljad, `order` = mooduli suurim + 1…, **`courseDraft: true`**,
   `createdBy: 'assistant'`, `authorName: 'Abiline'`, valikuline `courseDraftNote` (nt „tehtud sinu tundide 1–3 järgi”).
   Lehed `worksheets/{phase}` **ainult mustandina**: `worksheetDocStatus: 'draft'`, `worksheetDocVersion: 1`, `worksheetDoc`,
   `role/slot/displayLabel` nagu `lessonGeneration.coreSheetMeta`, `source: 'course-assistant'`, ja tunnile
   `worksheetPhases.{phase}` = `phaseSummary(record)` (`lessonWorksheets.js`). Mitte kunagi `publishedWorksheetDoc`.
5. **Sulge palve:** asenda massiivis see kirje `{ ...palve, status: 'done', doneAt, lessonIds: [...] }` (või
   `status: 'failed', error`). Kursuse leht näitab seejärel mustandeid; õpetaja Kinnitab / Parandab / kustutab.
6. Iga õpetaja parandus mustandis = uus reegel järgmistele mustanditele (koordinaatori enda märkmed, mitte rakenduses v1).

## Piirangud (v1)

- Kursuse nime, aine ja taseme muutmist pärast loomist ei ole (nimi on tundide `level`; muutmine vajaks kõigi tundide
  ümberkirjutust) — vajadusel tee seda skriptiga või järgmises versioonis.
- Mooduli kustutamist ei ole; tühja mooduli võib ümber nimetada. Moodulite lohistamist ei ole (↑/↓ nupud).
- Tunni kustutamine: ainult kui tunnil pole ühtegi lehte (kontrollitakse ka alamkogust). Kalendri märgitud tund, mille teema
  (`topicLessonId`) oli see tund, jääb vana id-ga.
- Tundide järjekorda moodulis muuta ei saa (lisamise järjekord).
- „Vaba” kuju näitab kolme kiipi; kasutamata lehed jäävad halliks.
- `LessonWorksheetSet` („Vaata”) näitab ka ühelehelisel kursusel kolme kaarti; tühja kaardi all on nüüd „Loo tühi leht konstruktoris”.
- Abiline töötab v1-s võrguühenduseta (koordinaatori skript); rakendus ainult salvestab palve.

## Failid

- `crm-v2/src/features/course-builder/courseModel.js` — puhtad abifunktsioonid (id-d, valideerimine, dokumendid, moodulid,
  lehtede olek, palved, filtrid).
- `crm-v2/src/features/course-builder/NewCourseDialog.jsx`, `CoursePage.jsx`, `courseBuilder.css`, testid
  `courseModel.test.js`, `CourseBuilder.test.jsx`.
- `crm-v2/src/services/firebase/courseBuilder.js` — Firestore'i kirjutused/lugemised.
- Muudetud: `library/LibraryPage.jsx` (menüü, riba, dialoog; „Valmista moodul ette” peidetud veebikursuse moodulitel),
  `library/libraryModel.js` (`subjectOfItem`, filter), `services/firebase/{library,lessonWorksheets,sheetReuse}.js` (filter),
  `worksheet-generator/ui/LessonWorksheetSet.jsx` („Loo tühi leht konstruktoris”), `app/routes.jsx`, `app/accessPolicy.js`.
