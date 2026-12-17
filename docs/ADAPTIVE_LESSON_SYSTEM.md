# KeeleSepp Adaptive Lesson System v1

Status: the first real school curriculum production teaching loop is ACCEPTED through merged #97. Normalized Activity Contract v1 is COMPLETED through merged #98; production Vercel is READY at b23dabc. The next bounded slice is the local Authoring & Validation UI.

## Purpose

KeeleSepp must not treat a curriculum lesson as a static plan. The system should help any qualified teacher deliver the same pedagogical goal while adapting support and challenge to the learner's actual performance.

Core rule:

> lesson attendance is not mastery.

A lesson may be completed for calendar/accounting purposes while one or more learning outcomes still require targeted review.

## Pedagogical contract

Each adaptive lesson has one shared goal and three routes inside the same CEFR/category lesson:

- `support` — more scaffolding, smaller active set, visible models and guided choices;
- `core` — expected route for the lesson category;
- `advanced` — reduced scaffolding, more independence, transfer and justification.

These routes are not CEFR levels. A B1 lesson remains B1 on all routes. The route changes support, independence and transfer demand, not the programme level.

A learner is never permanently labelled by one result. Support may change after every meaningful task and independently by skill. One active Learning Session may therefore hold Vocabulary Advanced, Grammar Core and Speaking Support at the same time.

## Teacher UX contract — Lesson Mode

Lesson Mode is a teaching focus mode, not a CRM dashboard.

The stable shell contains only:

1. essential lesson/student context;
2. elapsed time;
3. current route and persistence status;
4. compact phase navigation;
5. current activity workspace;
6. progressive teacher tools;
7. lesson finish action.

Normal CRM reports/settings do not belong in the live teaching flow.

### One activity at a time

The centre of the screen must answer:

- what should happen now;
- what the learner should produce/do;
- what the teacher needs to do;
- optional support, hidden unless pedagogically appropriate;
- how the learner handled the activity;
- what happens next.

Technical scoring and long analytics must not dominate the live screen.

### Stable shell, variable workspace

Canonical workspace types:

- `diagnostic`;
- `vocabulary`;
- `controlled_practice`;
- `scene`;
- `roleplay`;
- `transfer`;
- `assessment`;
- `summary`.

The shell is shared by the supported blueprints. The lesson blueprint decides which workspace is used for each stable activity slot.

Current mappings include:

- diagnostic -> `diagnostic`;
- vocabulary activation -> `vocabulary`;
- lexical/language formulation -> `controlled_practice`;
- communicative activity -> `roleplay`;
- materially changed context -> `transfer`;
- final evidence task -> `assessment`;
- explicit lesson close -> `summary`.

`scene` is used only when an exact relevant visual materially supports the target output. There is no universal scene fallback.

The workspace implementation details are in `docs/LESSON_WORKSPACES_MVP.md`.

## Workspace semantics

### Diagnostic

Purpose: obtain an initial observation without teaching the answer first.

Rules:

- no answer-bearing image;
- no visible answer model before the learner responds;
- no word bank unless the diagnostic explicitly measures supported performance;
- teacher may reveal the check answer only after the response.

### Vocabulary

Purpose: activate/recall lesson-specific vocabulary.

Rules:

- use word cards or another vocabulary-native representation;
- Support may show translation/example and a smaller active set;
- Core shows the expected active set with limited on-demand scaffolding;
- Advanced uses the broader active set without translations;
- exact difficult/known word marks may be persisted as evidence;
- unmarked words remain unassessed.

### Controlled practice

Purpose: practise language form/function or lexical combinations with controlled scaffolding.

Rules:

- patterns may be visible on Support/Core;
- Advanced removes unnecessary templates;
- the learner must construct/reformulate rather than only recognise an answer.

### Scene

Purpose: use a visual or contextual asset when it materially supports the intended language output.

Rules:

- exact activity/stage asset only;
- no global/default scene fallback;
- scene must not reveal an answer that the phase is intended to diagnose/assess;
- stable `sceneId`/Storage metadata may be used for reusable non-sensitive assets.

### Roleplay

Purpose: conduct a communicative exchange.

Rules:

- student and teacher roles are distinct;
- Support may expose conversational steps;
- Core exposes the goal with minimal structure;
- Advanced may introduce a complication and require negotiation/justification;
- teacher responds in role rather than reading a static answer model.

### Transfer

Purpose: prove that the target skill or vocabulary transfers to a materially changed context.

Rules:

- new situation differs from the practised situation;
- previous answer model is hidden;
- the learner applies the same target without copying the previous response;
- Support may expose process steps, but not the solution itself.

### Assessment

Purpose: collect explicit final evidence.

Rules:

- no answer model before performance;
- criteria may be visible if they do not expose the answer;
- only actually assessed skills receive values;
- missing evidence stays absent/null, never `0`.

### Summary

Purpose: finish the pedagogical session and create a teacher handoff.

Rules:

- detailed mastery entry belongs here, not in the live task workspace;
- summary fields are derived from skills actually targeted by the selected lesson;
- blank skill fields remain absent;
- teacher note/handoff is explicit;
- session completion does not itself mean mastery.

## Teacher judgement

The primary live adaptive input remains deliberately simple:

- **Vajab abi / Needs help** -> increase scaffolding;
- **Sai hakkama / Managed** -> keep the current support level;
- **Liiga kerge / Too easy** -> reduce scaffolding and increase independence/transfer.

Canonical persisted values:

- `needs_help`;
- `managed`;
- `too_easy`.

A route change is a teaching decision, not a CEFR change.

## Required lesson blueprint

Every mature adaptive lesson should contain:

- immutable lesson id;
- subject, CEFR/category and duration;
- stable curriculum goal IDs;
- teacher-facing goal and measurable success criteria;
- prerequisites;
- lesson-specific vocabulary;
- language/lexical/grammar focus where relevant;
- diagnostic items with evidence skill mapping;
- teaching stages;
- all route variants;
- stable activity/task slots;
- explicit workspace type for each activity/phase;
- checkpoint/scoring rule where appropriate;
- homework variants;
- mastery policy;
- handoff requirements.

The lesson must be autonomous enough for a qualified teacher who did not author it.

## Supported blueprints in PR #93

### `est-b1-city-vocabulary-01`

Curriculum target: `EST_B1_CITY_VOCAB` — `Linnaprobleemide põhisõnavara aktiveerimine`.

Purpose: activate the core city/service/problem vocabulary before the learner is expected to explain and solve a full city problem.

It contains:

- answer-safe vocabulary diagnostic;
- vocabulary-native activation workspace;
- lexical/collocation controlled practice;
- roleplay plus a genuinely changed transfer situation;
- final vocabulary-only assessment;
- Support/Core/Advanced variants with the same stable task-slot count;
- vocabulary-only summary score field plus handoff.

### `est-b1-city-problem-solving-01`

Curriculum target: `EST_B1_CITY_SOLVE_PROBLEM`.

Purpose: combine problem explanation, help-seeking and solution proposal into one B1 communication task.

This remains the broader reference lesson and continues to target vocabulary, grammar and speaking evidence where explicitly assessed.

## Vocabulary and mastery

Vocabulary belongs to the concrete lesson, not only the broad topic.

Supported foundation mastery dimensions are vocabulary, grammar, reading, listening, speaking and writing. Transfer may be tracked as a lesson-defined cross-skill evidence dimension later.

Only skills actually assessed should receive mastery values. Missing evidence is not failure.

`students.skillMap` remains the canonical current mastery projection. Adaptive sessions add evidence and adaptive route state first; Learning Profile displays evidence without silently rewriting `skillMap`.

A separately validated projection boundary is required before adaptive evidence may update canonical mastery.

Learner-voiced needs (2026-12-18): what the learner tried to say in Russian during recorded lessons („как будет…”) is a
staff-only evidence source for vocabulary and grammar review, never a mastery value — see [INTENT_BANK.md](INTENT_BANK.md).

## Per-skill route recommendation

`learningSessions.routeBySkill` is adaptive runtime state, not mastery.

A skill with no route yet uses Core as a bounded fallback. Missing route state does not mean Support and is not a zero score.

Teacher judgement moves each affected skill one bounded step from that skill's own current route:

- `needs_help`: Advanced -> Core -> Support;
- `managed`: keep the current skill route;
- `too_easy`: Support -> Core -> Advanced.

Unrelated skill routes stay unchanged.

For a multi-skill activity, the visible workspace uses the most supportive route required by the affected skills. Navigation may change which route is visible because the next activity targets different skills, but navigation is not evidence and must not mutate `routeBySkill`.

Word-level vocabulary marks remain evidence but do not automatically change the whole vocabulary route. Teacher judgement remains the explicit adaptive route signal in v1.

The complete deterministic contract is in `docs/PER_SKILL_ADAPTIVE_ENGINE_V1.md`.

## Curriculum goal recommendation

Curriculum Engine and Adaptive Engine have separate jobs:

- Curriculum Engine chooses **what goal should be learned next**;
- Adaptive Engine chooses **how much support/challenge the current activity needs**.

The B1 `Linn ja teenused` graph has stable IDs, prerequisite edges, next-goal edges, success criteria and canonical skill references.

PR #93 binds the first goal `EST_B1_CITY_VOCAB` to `est-b1-city-vocabulary-01`, while `EST_B1_CITY_SOLVE_PROBLEM` remains bound to `est-b1-city-problem-solving-01`.

Critical distinction:

- active/completed Adaptive Learning Session goal IDs are session **targets**;
- session completion alone does not mark a goal achieved;
- only explicit structured achieved-goal evidence may satisfy a curriculum prerequisite.

Legacy lesson/topic mapping exists only to bridge existing records into stable goal context. It must not be interpreted as mastery evidence.

The full contract is in `docs/CURRICULUM_GOAL_GRAPH_V1.md`.

## Learning Session and evidence

A dedicated Learning Session is the persisted runtime boundary for supported adaptive lessons.

It connects:

- student and teacher identity;
- lesson blueprint identity;
- stable curriculum target IDs;
- current phase/activity/index;
- current effective route and `routeBySkill` context;
- evidence count and assessed skill IDs;
- final teacher note/handoff;
- active/completed state.

It is pedagogical runtime state and remains separate from schedule/accounting lesson status.

### Evidence semantics

Current append-only evidence kinds:

- `teacher_judgement`;
- `vocabulary_mark`;
- `summary_score`.

Each event keeps session/student/teacher/lesson identity, phase/activity, relevant skills, optional vocabulary IDs, route, evidence payload and timestamp.

Navigation/progress is not evidence. Once a session is completed, new evidence additions are rejected.

### Trusted persistence boundary

Browser Lesson Mode does not receive direct Firestore write permission for `learningSessions` or `learningEvidence`.

`learning-session-store.js` authenticates to `learningSessionApi`. The Cloud Function validates:

- Firebase ID token;
- teacher/admin role;
- teacher/student scope;
- supported lesson allowlist;
- route/index/input bounds;
- request-id idempotency;
- active session state.

PR #93 makes the server authoritative for supported lesson identity. For each allowed blueprint the Function owns:

- canonical lesson title;
- canonical CEFR level;
- canonical curriculum goal IDs.

Browser-supplied title, CEFR or curriculum goal metadata cannot forge a persisted lesson target.

For per-skill adaptation, the Function remains authoritative: it computes the expected transition from persisted `routeBySkill`, affected skill IDs and canonical teacher judgement. A browser-supplied `nextRouteBySkill` is only a consistency check.

Summary evidence now records the active session's actual final phase rather than assuming one hard-coded reference-lesson exit phase.

Firebase Admin SDK performs writes. The browser cannot use a route patch to change unrelated skills or skip multiple route steps.

The Firestore student document path is authoritative for identity; a stored `id` field cannot redirect session ownership.

## Learning Profile projection

`learningProfileEvidenceApi` is the trusted read boundary for adaptive evidence.

Learning Profile combines:

- canonical `students.skillMap`;
- structured Live Classroom summaries;
- append-only Adaptive Lesson evidence/session context;
- read-only Curriculum Goal graph recommendation where that graph exists.

It may surface recent exact words needing review, but evidence does not automatically become mastery.

The profile keeps achieved goals separate from Adaptive session target goals before passing prerequisite evidence to Curriculum Engine.

Direct browser reads of the private adaptive evidence/session collections remain denied.

## Start / resume from Teacher Home

Teacher Home maps only explicitly supported Curriculum Goals to explicitly supported Lesson Mode blueprints.

Current mapping:

- `EST_B1_CITY_VOCAB` -> `est-b1-city-vocabulary-01`;
- `EST_B1_CITY_SOLVE_PROBLEM` -> `est-b1-city-problem-solving-01`.

Lesson Mode opens as:

`/haldus-adaptive-lesson/?studentId=<id>&lessonId=<lessonBlueprintId>`

The page loads the bounded blueprint registry and selects the requested `lessonId`. An unknown `lessonId` shows a controlled unsupported-lesson screen instead of silently running the wrong lesson.

For backward compatibility, opening Lesson Mode without `lessonId` still selects `est-b1-city-problem-solving-01`. Without `studentId`, Lesson Mode stays in Preview and remains non-persistent.

A resumed session restores persisted `routeBySkill`. Existing sessions that have only some skill keys remain valid; missing skills use Core until teacher evidence changes them.

## Lesson close and handoff

`Lõpeta tund` opens Summary; it does not mark mastery or complete persistence by itself.

The teacher explicitly creates the handoff. Only entered summary scores become `summary_score` evidence. Blank skills stay absent.

The completed session retains the teacher note/handoff for later read-side use. Session completion does not automatically satisfy a Curriculum Goal prerequisite.

## Reference implementation

- `adaptive-lessons/est-b1-city-vocabulary.js` — vocabulary activation blueprint for `EST_B1_CITY_VOCAB`.
- `adaptive-lessons/est-b1-city-problem-solving.js` — broader B1 problem-solving blueprint for `EST_B1_CITY_SOLVE_PROBLEM`.
- `adaptive-lesson-core.js` — original pure diagnostic/mastery/handoff logic.
- `adaptive-skill-engine.js` — pure deterministic per-skill route engine.
- `curriculum-goal-core.js` — pure deterministic goal-graph validation and recommendation engine.
- `curriculum-goals/b1-city.js` — stable B1 city/services goal/prerequisite graph and blueprint bindings.
- `lesson-workspace-core.js` — pure phase/workspace projection and route-aware view-model logic.
- `learning-session-core.js` — pure Learning Session/evidence normalization helpers.
- `learning-session-store.js` — authenticated browser client for persistence.
- `functions/learning-session-api.js` — trusted supported-lesson/session/evidence and per-skill-route writer.
- `learning-profile-evidence-store.js` + `functions/learning-profile-evidence-api.js` — trusted adaptive-evidence read projection.
- `haldus-learning-profile/index.html` — read-only Learning Profile including Curriculum Engine projection.
- `haldus-teacher-home/index.html` + `teacher-home-core.js` — daily teacher flow and bounded start/resume routing.
- `haldus-adaptive-lesson/index.html` — focused live teaching shell selecting a supported blueprint by stable `lessonId`.
- `adaptive-lessons/scenes.js` — exact scene metadata registry; no universal Lesson Mode background.

## Integration boundary

Do not replace curriculum, accounting/calendar status or Live Classroom in one change.

Safe evolution:

1. blueprint/decision model — done;
2. focused Lesson Mode shell — done;
3. Learning Profile read-only — done;
4. Learning Session/evidence persistence — done;
5. adaptive evidence projection — done;
6. phase-specific workspaces — done;
7. deterministic per-skill Adaptive Engine — done;
8. curriculum goal/prerequisite graph — done;
9. Teacher Home vertical flow — done through #92;
10. first next-goal -> dedicated Lesson Mode launch — PR #93;
11. normalize Lesson Builder/Content Engine around stable activity IDs only after this E2E flow is verified;
12. AI-assisted generation only after the deterministic loop is stable.

## Acceptance criteria before broad curriculum migration

- teacher can open Teacher Home and start the curriculum-recommended supported lesson;
- supported Lesson Mode is selected by stable blueprint ID rather than an arbitrary browser payload;
- teacher can run each supported lesson without author context;
- current activity is visually dominant;
- unrelated CRM navigation is absent;
- workspace changes with pedagogical purpose;
- diagnostic and assessment do not leak answers;
- images appear only when they materially support the activity;
- Support/Core/Advanced change scaffolding without changing CEFR;
- vocabulary, grammar and speaking may hold different adaptive routes where a lesson targets them;
- navigation does not invent or overwrite adaptive skill routes;
- teacher judgements and exact vocabulary marks persist for a real student;
- repeated evidence requests are idempotent;
- completed sessions reject new evidence;
- missing skill scores are not converted to zero;
- `students.skillMap` is not silently changed;
- stable Curriculum Goals use explicit prerequisite/next-goal edges;
- Adaptive session completion does not silently mark Curriculum Goal mastery;
- existing curriculum lessons remain working;
- automated tests cover decision, workspace, persistence, curriculum, Teacher Home routing and read-side boundaries;
- project state is updated after each substantial slice.

## Known current limitation

The Curriculum Goal graph covers only the first B1 city/services vertical slice. Dedicated Lesson Mode blueprints now exist for `EST_B1_CITY_VOCAB` and `EST_B1_CITY_SOLVE_PROBLEM`; the intermediate explain/help goals and final transfer goal still fall back to Learning Profile. Blueprints still use Core task positions as stable activity slots, so all route variants in the new vocabulary lesson deliberately keep equal task counts. The later Content Engine normalization slice must introduce route-independent stable activity IDs before broad authoring/migration.
## Real curriculum slice after #94 (2026-09-05)

The current workstream supersedes the generic goal-based Teacher Home start mapping described
above. The exact legacy item `est-b1-01:0` (`Образование и учёба / Урок 1`) now maps explicitly
to `est-b1-school-learning-01`, with separate vocabulary, grammar and speaking route/assessment
slots. The shared binding and server allowlist own this identity; B1 alone is insufficient.
Teacher Home still resumes trusted supported active sessions first and keeps other items on
Learning Profile fallback. Profile also requires explicit city context for city recommendations.

Completed handoffs are exposed even without scores, and completion offers explicit return links.
An additive school `curriculumLessonKey` is preserved in trusted sessions and evidence. Neither
completion nor this identity grants curriculum credit or writes canonical mastery. Both learning
Functions require reviewed selective deployment; no rules deployment or migration is introduced.
See `docs/REAL_CURRICULUM_LESSON_MODE_V1.md` and `docs/PROJECT_STATE.md` for verified status and gate.

## Normalized Activity Contract v1

`activity-contract-core.js` is the pure adaptation/validation boundary before workspace projection.
The exact shape and compatibility rules are in [NORMALIZED_ACTIVITY_CONTRACT_V1.md](NORMALIZED_ACTIVITY_CONTRACT_V1.md).
It keeps the existing activityId/phaseId contract rather than introducing another evidence identity.
School route tasks now declare pinned `{id,prompt}` objects; legacy city strings remain supported
with their historical IDs. All structured routes share one ID set and are matched by ID.

Lesson Mode restores an existing currentActivityId before considering legacy index-only records.
Missing recorded IDs fail visibly rather than directing new evidence at another task. Workspace
semantics, answer visibility, skill routes, evidence kinds, explicit handoff and mastery boundaries
are unchanged. Response/media/progression/collaboration/evaluation metadata is reserved and inert.
No Functions deployment or persistence migration is required for this client-side boundary.


## Lesson Builder v1 — Authoring & Validation UI

The local editor at `/haldus-lesson-builder/` uses `lesson-authoring-core.js` to validate activities
through the existing activity contract. IDs are allocated once and cannot be edited; copying the
reference school lesson pins the existing IDs before reorder. Editing route text does not change ID.

Draft storage is explicitly browser-local, with validated JSON import/export. `lesson-authoring-preview.js`
reads a temporary same-tab snapshot and creates a preview-only lesson; source indices are regenerated
from stable IDs. `lesson-workspace-core` projects its normalized activities into the existing Lesson Mode.
Any preview studentId is ignored. Invalid snapshots fail closed, without falling back to a real lesson.
No LearningSession, evidence, handoff, skillMap or curriculum credit is persisted by this preview.

The existing trusted lesson registry and persistent teaching flow are unchanged. This slice adds no
cloud publication, teacher authorization API, migration or Firebase deployment. See
[LESSON_BUILDER_AUTHORING_UI_V1.md](LESSON_BUILDER_AUTHORING_UI_V1.md) for the draft envelope,
validation rules, storage limitations and review checks.


## Ultimate Teacher UX extension (after merged #99)

The local Builder now offers 46 block templates, 10 lesson structures, stable-ID pointer/keyboard
reorder, duplicate/delete/history, autosave, human phase names and lesson settings.
`lesson-builder-ux-core.js` owns these authoring operations; `lesson-block-templates.js` is data.
Optional `draft.authoring` holds presentation and lesson settings keyed by existing activity ID.
It is not a replacement activity or evidence contract. Older drafts remain readable.

A debounced snapshot uses the existing Lesson Mode item/model pipeline, with selected activity,
route and student/teacher view. `lesson-authoring-presentation.js` adds 13 escaped, noninteractive
visual presets only for authored previews. Native registered lessons retain their exact models.
Preview ignores studentId and never persists session/evidence/handoff; no cloud publication exists.
Readiness is a local UX checklist and cannot affect student mastery or curriculum credit.
See [LESSON_BUILDER_UX_V2.md](LESSON_BUILDER_UX_V2.md) for safety, validation and manual QA scope.

Cloud authoring now has a separate trusted draft/publication contract described in
[LESSON_BUILDER_CLOUD_DRAFTS_V1.md](LESSON_BUILDER_CLOUD_DRAFTS_V1.md). It does not extend the
LearningSession lesson allowlist or change evidence, skillMap, mastery or credit. Published content
is immutable and staff-only; future teaching references must pin lessonVersionId.

## Ready fillable templates

Five Builder templates now create the existing Interactive Lesson response contract directly:
short text, long text, single choice, multiple choice and gaps. A complete 35-minute fillable
worksheet combines all five. Option and gap IDs are declarative stable values; each inserted block
still receives its own immutable activity ID. Legacy templates remain unchanged and noninteractive
until a teacher explicitly configures a response. See
[LESSON_BUILDER_INTERACTIVE_TEMPLATES_V1.md](LESSON_BUILDER_INTERACTIVE_TEMPLATES_V1.md).

## Õpilase pilt — loogika (andmeleping, 2026-12-11)

Puhas moodul `crm-v2/src/features/learner/studentPicture.js` (ilma Firestore'i ja Reactita, midagi ei kirjutata). Liides
(omaniku OK maketile 2026-12-11): `learner/StudentPictureCard.jsx` õpilase kaardi „Kokkuvõte” vahekaardil esimesena, ainult
töötajatele (admin + õpetaja); „Koosta tund nendest” = `ErrorHomework` sisendiga `learner/studentPictureCompose.js`.

Sisend: `studentPicture({ recordings, lessons, assignments, practice, speechLevel?, target? | student?, hasAccount?, now })`
— `recordings` = tunnisalvestused nagu salvestatud (osad + `errorReview` märgid), `lessons` = tunnipäevik
(`date`, `status`: Toimunud / Puudus* / Tühistatud), `assignments` = worksheetAssignments (`status`, `score`, `dueDate`,
`completedAt`), `practice` = `users/{uid}.practice` (`learnDays` = Harjuta päevad), `speechLevel` = valmis
`speechLevelView()` tulemus (muidu arvutatakse `recordings`-ist), `target` = `{ from, to }` või `student` →
`courseTarget()`.

Väljund: `{ level: { now, target, pace, sentence, source: 'speech'|'card'|null, confidence }, criteria: [{ key, label,
score1to5, basis, trend: 'up'|'down'|'same'|null, confidence }], nextFocus: [{ key, topic, count, lessons, examples:
[{ said, correct, recordingId, startMs, audio, date }] }], confidence, basis }`.

- Uut mõõdikut pole; iga arv tuleb olemasolevast funktsioonist. Uus on ainult üleminek 1–5 skaalale:
  - **Rääkimine** — Kõne tase (`speechLevelView`, v2 profiilid, 120 päeva) sammudes sihini: siht käes = 5, iga samm
    (⅓ taset) allpool −1, vähemalt 1. Siht teadmata (inglise, C1, tühi kaart) → `score1to5: null`.
  - **Grammatika** — vead 100 sõna kohta (`lessonTrend`, `countableErrors`: „Pole viga” ja ebakindlad välja,
    kinnitatud „Viga” loeb) viimases 5 analüüsitud tunnis, „Tunni hinnangu” ribad (`lessonVerdict` per100 ≤ 3 / 6 / 10 / 15)
    → 5 … 1. Loeb kõiki vealiike (ka sõnavalik).
  - **Sõnavara** — kõneprofiili `vocabulary.aboveA1` mõõdu skoor (`speechLevel` `voc`) sammudes sihini nagu Rääkimine.
  - **Kodutööd ja Harjuta** — `homeworkOf` + `harjutaOf` → `combineHomework`, 30 päeva; **Kohalkäimine** — `attendanceOf`,
    30 päeva (≥ 3 märgitud tundi). Protsent → 1–5: ≥ 90 = 5, ≥ 75 = 4, ≥ 60 = 3, ≥ 40 = 2, muidu 1 (75 / 60 = „Kokkuvõtte” piirid).
- `trend`: sama mõõt 30 päeva tagasi (tase ± 0,1; protsent ± 5 p); grammatika: 3 uuemat analüüsitud tundi vs 3 eelmist.
- `confidence` iga kriteeriumi juures (`confidenceOf` / Kõne taseme oma); kogu pilt = madalaim, alla 3 hinnatud
  kriteeriumi → `esialgne`.
- `nextFocus`: 5 uusima analüüsitud tunni loetavad vead teemadeks (`errorTopicKeys`, sildid `TOPIC_LABEL`), 3 sagedamat;
  näited (≤ 2, õpetaja parandused ja uuemad ees, sama lause üks kord) koos `recordingId` (liidetud tunni = esimese osa
  id) ja `startMs` (tunni ajateljel) „▶ Kuula” jaoks; `audio: false`, kui heli on 60 päeva järel kustutatud
  (`audioDeletedAt`) või faile pole — tekst jääb.
- Näidete usaldusväärsus (omanik 2026-12-11, pärast prügiparandusi pärisandmetel): `correct` ainult siis, kui parandus
  on väike ja selge (`lesson-recording/correctionNoise.js` `isSmallRepair` = Maci `gecNoise.judgeNoise` koopia: mitte
  drop/unsure, 1–2 sõna muutunud, pikkus ± 2 sõna); muidu `correct: null` (näita „ütles” + „▶ Kuula”, mitte „õige”).
  Üks lause ainult ühes näidatud teemas — kõige täpsemas (`TOPIC_PRECISION`).
- Grammatika `basis` näitab sõnade arvu; hinne 4–5 ja „Järgmises tunnis” ≥ `MANY_ERRORS` (30) viga → selgitus, et
  hinne on 100 sõna kohta („Tunni hinnangu” piirid, nt 2,9 → 5 = „Väga hea”).
- Nähtavus on kutsuja asi: Kõne tasemest tulev (tase, Rääkimine, Sõnavara) ainult töötajatele nagu „Kõne tase”;
  õpilasele ja vanemale mitte ilma omaniku otsuseta.

## Tunni märge — kursuse tund, raskused, salvestuse automaatika (andmeleping, 2026-12-13)

Allikas: `crm-v2/src/features/calendar/lessonDifficulty.js`, `markAssist.js`, `lessonTopic.js`,
`lesson-recording/lessonPlanMatch.js`. Kõik arvutatakse brauseris; uut funktsiooni ega välist teenust ei ole.

### `lessons/{id}` väljad, mida märkimise aken kirjutab

| Väli | Väärtus | Kes loeb |
| --- | --- | --- |
| `topicLessonId` (+ `topic`, `topicLevel`, `topicModule`) | kursuse tund (`curriculumLessons` id). **See ongi „kursuse tund”** — eraldi `courseLessonId` välja ei ole. | Harjuta (`coveredPool`, `currentModule`), „Teekond”, „Kokkuvõte”, õppeplaan, järgmise tunni pakkumine |
| `topicSource` | `suggested` (pakutud, õpetaja ei muutnud) · `teacher` („Muuda” aknas) · `recording` (võetud „Salvestuse järgi …”) · `panel` (tunni paneeli valija) · `room` (Live'i tööleht) | analüüs: kui usaldusväärne on kursuse koht |
| `notes` | õpetaja märkus, kohustuslik uuel „Toimunud” märkel (`lessonNote.js`) | õpilane, lapsevanem, töötajad |

`difficulties` ja `noteSource` **EI OLE tunni kirjel** (omanik 2026-12-14: pere näeb ainult seda, mida me avame —
`lessons/{id}` on õpilase ja lapsevanema kontole loetav). Need on eraldi kohas:

### `lessonStaffMarks/{tunni id}` — ainult töötajad

Sama id mis `lessons` kirjel. Teenus `crm-v2/src/services/firebase/lessonStaffMarks.js`.

| Väli | Väärtus |
| --- | --- |
| `studentId`, `teacherUid`, `date`, `time` | tunni kirjelt (reeglid kontrollivad, et `studentId` ja `teacherUid` on samad mis tunnil) |
| `difficulties` | `[võti]`, ainult „Toimunud”; `[]` = õpetaja nägi kiipe ja midagi polnud raske; dokumenti pole = aknas kiipe polnud (vana, serveri või rühma märge) |
| `noteSource` | `'draft'` ainult siis, kui märkus on muutmata kinnitatud salvestuse mustand |
| `updatedAt`, `updatedByUid` | kirjutaja |

Reeglid: loeb ja kirjutab admin, tunni õpetaja ja kaardi õpetaja; õpilane, lapsevanem, teine õpetaja ja finants ei loe
(ei `get` ega päringuga) ega kirjuta. Vaba teksti võtmeid ei ole. Kirjutatakse **pärast** tunni märget, eraldi
(`saveQuiet`): kui see kirjutus ebaõnnestub (nt reeglid pole veel deploy'tud), jääb tunni märge alles ja kiibid jäävad
salvestamata. Märke eemaldamisel või puudumiseks muutmisel kustutatakse (`removeQuiet`). Töötajate ekraanid liidavad
märgid tundidele mälus (`withStaffMarks`).

### `practiceFocus/{õpilase kaardi id}` — ainus, mis jõuab õpilase brauserisse

`{ topics: { cases?, order?, verb? }, updatedAt, updatedByUid }` — viimase 4 märgitud tunni kaalud **ainult kolme
grammatikateema** kohta (`practiceFocusTopics`; uuem tund kaalub rohkem), täisarvud. Ei tundi, kuupäeva, teksti ega
kiipe „Julgus rääkida”, „Hääldus”, „Kuulamine”, „Sõnavara”. Kirjutab kaardi töötaja pärast iga märget
(`refreshFocus`), loeb õpilane / lapsevanem (ainult oma kaart) ja kaardi töötajad. Harjuta: `loadStudentPractice({ focusTopics })`
→ `focusFromTopics` → mootori nõrgad punktid ja rida „Käänded (sinu raskus)”.

### Raskuste võtmed (üks loend kogu CRM-is)

| Võti | Kiip | Kooli Maci veateema (`analysis.focus[].key`) | Harjuta grammatikapunktid |
| --- | --- | --- | --- |
| `cases` | Käänded | `cases`, `form` | locatives, partitive, genitive, government, object, subject, plural, translative, essive, comitative, agreement |
| `order` | Sõnajärg | `order` | word-order, questions, negation, connectors |
| `verb` | Verbivormid | `verb` | past-simple, perfect, pluperfect, tenses, infinitives, ma-cases, conditional, imperative, impersonal, participles, future |
| `pronunciation` | Hääldus | — | — |
| `vocab` | Sõnavara | `vocab` | — |
| `listening` | Kuulamine | — | — |
| `speaking` | Julgus rääkida | — (õpilase kõne osa < 20 %) | — |

Uus võti lisatakse ainult `DIFFICULTIES` loendisse; salvestatud tundmatu võti jäetakse lugemisel välja (`cleanDifficulties`).

### Nähtavus

Kiibid ja kaart „Raskused” on liideses ainult töötajatele. Õpilane näeb Harjutas rida „Käänded (sinu raskus)” (omaniku
makett 2026-12-13); lapsevanem ei näe midagi peale märkuse. Ka andmebaasis on kiibid pere eest peidus
(`lessonStaffMarks`, reeglid + emulaatori test `functions/lesson-staff-marks-emulator.integration.js`); pere konto loeb
ainult `practiceFocus` kolme grammatikateema kaalu.

### Automaatika salvestatud tunnist

- Salvestis leitakse tunni päeva järgi: `lessonRecordings.occurrenceDate` (klassisalvestis alates 2026-12-11, Live alates 2026-12-13), `status: 'done'`, osad liidetud, „Pole viga” arvestatud.
- Kiipide eelvalik: teema ≥ 2 loetud viga (`countableErrors` — ebakindlad vead ei loe); `speaking`, kui õpilase osa kõnest < 20 % ja hääled on eraldatud.
- Kursuse tunni vaste: iga taseme tunni võtmesõnad (`vocabulary/lessonWords`) tunni eestikeelses tekstis, tüve järgi; sõna kaal = 1 / tundide arv, kus see esineb. Kindlus `high` (≥ 0,50 ja vahe teisega ≥ 0,15), `medium` (≥ 0,35 ja ≥ 0,08), muidu `low` — siis midagi ei pakuta. Alla 80 sõna teksti ja alla 6 võtmesõnaga tundi ei võrrelda.
- „Kas tund läks plaani järgi?”: märke kursuse tunni võtmesõnad tekstis. Roheline ≥ 60 % kõlas ja õpilane ütles ise ≥ 30 %; kollane ≥ 30 %; punane alla selle; hall, kui märkel pole kursuse tundi või tunnil pole sõnavara.
- Märkuse mustand: „Tegime: <kursuse tund> — sõnad: <kuni 4 õpilase öeldud võtmesõna>. Kodus harjuta: <raskused>; korda tunni sõnu.” Vigade arve mustandis ei ole (seda loeb pere).

### Harjuta

Viimase 4 märgitud tunni grammatikaraskuste kaalud (`practiceFocus.topics`, uuem tund kaalub rohkem) lisatakse õpilase enda valede vastuste kõrvale mootori nõrkadeks
punktideks (`studentPractice.withDifficulties`). Laused tulevad ainult läbitud kursuse tundidest (`coveredPool`): raskus
ei ava ühtegi teemat ette.


## Teaduslik alus, mõõdikud ja piloodi hindamine (2026-12-18)

Tunnisalvestuse analüüsi (kõneprofiil, „Kõne tase”, eesmärgid) teaduslik alus kontrollitud viidetega:
`docs/RESEARCH_BASIS.md`. Standardsed sujuvuse, keerukuse ja korrektsuse mõõdikud (valem, andmed, miinimummaht, ASR-i
mõju, näitamine) ja võrdlus sellega, mida `profile.py` juba arvutab: `docs/MEASURES_SPEC.md`. Ausa võrdluse protokoll
„süsteem vs tavaline tund” (pimehindamine, eelregistreeritud lävendid, nõusolekud, valimi piirid):
`docs/PILOT_EVALUATION_PROTOCOL.md`.
