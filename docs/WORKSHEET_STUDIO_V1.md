# Worksheet Studio v1 — structured, branded, interactive worksheets

Owner decision (2026-09-28): move Õppevara from generated worksheet *images* (uneditable, answers not checkable)
to *structured* worksheets that keep the approved KeeleSepp look, and let teachers assemble new worksheets
from blocks. The same document must serve Õppevara, homework, Live Classroom and a future printed textbook.
The owner approved the visual level on a prototype of "Minu päev ja kellaaeg".

## Where it lives

- `crm-v2/src/features/worksheet-studio/`
  - `engine/schema.js` — document schema `keelesepp.worksheet/2`, fixed tone palette, image aspect ratios, answer normalisation.
  - `engine/registry.js` — block registry, automatic task numbering, `scoreDocument` (per block and per lesson goal).
  - `engine/blocks/*.jsx` — 21 block types (see below). Each block = `{ type, label, group, task, width, tone, create(), View, Editor, score? }`.
  - `engine/Sheet.jsx` — renders a document as real A4 pages (270 mm design canvas, zoomed to A4 on print), automatic pagination, modes `edit` / `interactive` / `print` (and `review` reserved for teacher review).
  - `engine/legacy.js` — adapter from CRM v1 `worksheetData.blocks` to v2 (every v1 block type).
  - `engine/assets.jsx` — host-provided upload strategy (CRM: Firebase Storage; standalone: inline).
  - `engine/sheet.css` — the fixed design system (approved house style). Named `@page worksheet`, so other CRM pages print as before.
  - `editor/` — inspector and form fields; `WorksheetStudioPage.jsx` — the builder page.
- `crm-v2/src/services/firebase/worksheetDocs.js` — load / save / upload.

Route: `/library/worksheets/new` and `/library/worksheets/:lessonId` (staff). Entry points in Õppevara:
header button "Töölehe konstruktor" and "Ava konstruktoris" in the material dialog.

## Data contract

`curriculumLessons/{id}.worksheetDoc` (new optional field) holds the whole document:

```
{ schema: 'keelesepp.worksheet/2', id, meta: { title, subtitle, level, module, canDo, badge, slogan, footer, goals: { [goalId]: text } },
  blocks: [ { id, type, width: 'half'|'full', tone: 'blue'|'green'|'peach'|'sky'|'cream'|'white', goal?, data } ],
  updatedAt, updatedBy }
```

`tone` (owner 2026-12-13): every card is drawn **white** on screen and in print (`engine/look.js` `PAPER`), and so are
the notice / tip / reading boxes inside it (a thin grey rule). The stored `tone` is kept and only colours the number,
heading and frame (`--ws-badge`). A notice or tip whose title starts „Õpetajale” gets a blue left edge (`.is-teacher`).

`look.bg` (owner bug 2026-12-21, „the colour menu does nothing”): a background the teacher picks by hand in
„Värv → Taust” is stored as `block.look.bg` (a tone key; `look.withBackground`) and the card is painted with
`TONES[bg].card` (`look.cardBackground`, class `.has-bg`, wins over themes that clear cards, prints with
`print-color-adjust: exact`); the swatch also sets `tone` as before. „Valge” or the same swatch again removes it. Only
`look.bg` paints — a block with just a `tone` (every generated / older sheet) stays white, markup unchanged. A plain
non-task block (text, notice …) with `look.bg` becomes a padded card instead of `.plain`. „Pealkiri ja raam”
(`look.accent`) on a non-task block colours its `h4` heading (`.has-accent`) and, without a frame, draws a thin left
edge on the body (`.has-edge`); with a frame it colours the frame. The accent goes through the sheet theme like task
headings (in „Moodne” it is a brand blue). `styleOf` / `withStyle` (Kopeeri / Kleebi stiil, „Kõigile sama tüüpi”)
carry `look.bg`; the presets set none, so their samples show the white card. Lab: `/sheet-lab.html?set=colours`.

Sheet theme (`meta.theme`, 2026-12-21): no stored theme = the house theme **Rahulik** (`engine/look.js` `DEFAULT_THEME`,
`themeClass`; CSS `engine/themeRahulik.css`, imported at the top of `sheet.css`, every rule scoped by `.theme-rahulik`).
The inspector stores the default as „no theme”, so every sheet saved while Moodne was the default is now Rahulik; a
sheet with an explicit theme (`moodne`, `klassika`, `selge`, …) keeps it, all stay selectable. The sheet root also gets
a level class from `meta.level` (`look.js` `levelClass`: `lv-kids` / `lv-a1` / `lv-a2` / `lv-c1`) that sets the type
size; pagination reads the page's own padding (`Sheet.jsx`). Rahulik honours `look.bg` (`.has-bg` tinted card) and the
accent edge (`.has-edge`) when they are present. Design rules: `docs/DESIGN_SYSTEM.md`.

Also written: `worksheetDocSchema`, `worksheetDocUpdatedAt`, `updatedAt`, and an `activityLog` entry
(`worksheet_doc.created|updated`). A new worksheet creates a new `curriculumLessons` document
(`type: 'material'`, title/level/topic from meta). **`worksheetData` (v1) is never modified**, so CRM v1 and existing
assignments keep working. Photos/audio are uploaded to `curriculum/ws_*` (existing Storage rule: staff write,
signed-in read, safe content types, < 20 MB). No Firestore or Storage rule, index, Function or migration change.

Validation before save: known block types only, ≤ 150 blocks, ≤ 800 KB JSON, no inline `data:` media, title required.

## Blocks (21)

- Grammar & vocabulary: gaps (+ word bank, `[a|b]` answers), choice (single/multi, `*` marks correct), true/false,
  match pairs, many-to-many (teacher-reviewed), sort into groups, word order, table (`[answer]` cells).
- Topics: clock (drawn from data; accepts digits and Estonian words), dialogue with speech bubbles and gaps.
- Text & audio: reading + questions (`[answer]` or open), listening + gap sentences (+ transcript for teacher).
- Pictures: photo, picture grid (order numbers / labels / show).
- Picture tasks (2026-10-12, `blocks/picture.jsx`): words ↔ lettered pictures A–L (`picmatch`, pictures mixed by the block id, the right letter computed in scoring), numbered labels on one picture (`scenelabel`, pins in % + word bank), character cards (`profiles`: portrait, facts, sentences with [gaps]), picture + situation + question rows (`picrows`, teacher-checked).
- Sheet density (`meta.density: 'compact'`, inspector „Tihedus”): smaller font, tighter cards and 3 mm row gaps — more tasks on a page.
- Speaking & writing: speaking (voice recording with target duration), writing (lined, live sentence and keyword
  counters), self-check "Kas ma oskan?".
- Layout: text, "Märka!" notice, tip, vocabulary box.
- Text block instruction + „Põhitekst” (2026-12-21, agent/text-instruction-block): the `text` block has an optional
  `data.instruction` („Juhis (algus, valikuline)” in the inspector, first field) drawn at the top as
  `p.ws-text-instr` (the look of a task instruction, Md formatting; edited in place like heading/text), then the
  heading, then the paragraphs. Without `instruction` the output is unchanged. Palette entry „Põhitekst” (group
  „Tekst ja heli”, icon FileText) is an alias def `pohitekst` with `saveAs: 'text'`: `createBlock('pohitekst')` makes a
  plain `text` block, `width: 'half'` (beside a half-width picture), data `{ instruction: 'Loe teksti.', heading:
  'Marko', text: … }`. So pictures-in-text, gates, media bank etc. need no change. `sheetKit` hides aliases from the
  block catalogue/types and rejects a stored `pohitekst` type. A text block stays a non-task (no number).
- „Mõttemullid” `thoughts` (2026-12-22, agent/mottemullid; `engine/blocks/thoughts.jsx`, CSS `.ws-thoughts*` in
  `sheet.css`): a character's ideas stacked beside a half-width picture (owner's A2 sheet „Mina”: „Loe juttumullid ja
  aita Martinil otsustada, mida täna teha.”). Task, group „Teemad”, `width: 'half'`, tone white. Data `{ title,
  instruction, who, side: 'left'|'right' (where the picture stands = where the tails point), style: 'thought' (oval
  cloud + two trailing circles) | 'speech' (rounded bubble + pointed tail), letters: bool (A, B, C … before the
  bubbles, default on), bubbles: [{ text, write? }] }` (2–6, `MIN_BUBBLES`/`MAX_BUBBLES`). `write: true` = „Õpilane
  kirjutab”: the bubble keeps its text as a sentence start and gets a writing line; `answerKeys` = the indexes of the
  writing bubbles (open answer, never scored; learner copy rule `open`). On the sheet (edit): double-click a bubble
  edits `bubbles.N.text` (data-edit), „+ Lisa mull” (addItem.js, max 6), per-bubble „✎”/„Tekst” toggles `write`, „×”
  deletes (hidden at 2 bubbles); the tools need `ctx.patch` (constructor only), never print. Phone: the picture goes
  above, bubbles full width; `.ws-narrow` keeps name/letters/tools ≥ 14 px. Lab: `sheet-lab.html?set=mottemullid`
  (`&style=speech`, `&side=right`, `&write=1`, `&view=edit&pick=thoughts`; the lab's edit view now passes `onPatch` /
  `onAddItem`). Adding the type regenerates `functions/generated/sheet-kit.cjs` (`npm run build:sheet-kit`) — the
  server's learner copy only passes on types it knows, so **functions must be deployed** before students see the block
  in assigned homework.

Authors choose tones only from the brand palette; photos are downscaled (1600 px, JPEG) and shown in fixed-aspect
slots with an author-set focal point, so any photo fits the layout.

## Verification (this slice)

`vitest`: engine (every block renders in every mode; scoring of all scorable blocks; legacy adapter for all v1 types;
print never shows learner answers), service (load v2 / convert v1 / new; save merge without touching
`worksheetData`; create; validation; uploads), page (load → add block → save; conversion notice; student view check
per goal; save and load errors). Full suite, ESLint and production build — see PROJECT_STATE.

## Slice 2: homework (assign, student player, teacher review)

- A lesson with `worksheetDoc` is classified as a worksheet in Õppevara (`libraryModel.hasWorksheet`) and assigned with
  the existing flow; `worksheetAssignments/{id}.worksheetDoc` is a snapshot, so later edits do not change handed-out
  work.
- `WorksheetPlayer` dispatches: `worksheetDoc` → `DocWorksheetPlayer` (same Sheet, mode `interactive`, then `review`);
  otherwise the v1 player.
- Answers keep the engine keys `${blockId}:${key}`. Voice answers recorded in the browser are uploaded on save/submit
  (`homeworkService.uploadRecording` → `homework/{studentId}/ws_rec_*`) and the URL replaces the local `blob:` URL.
- `checkDocument(doc, answers)` → `{ results, perGoal, speak, score }`; `score = { correct, total, pct, perGoal }` is
  stored on submit; `errorLog` lists up to 20 wrong fields.
- Teachers see the submitted sheet with marks, recordings and `GoalEvidence` in the Homework review dialog.

## Slice 3: moving image worksheets to the new format

- `/library/worksheets/convert` (staff; button "Üleviimine" in Õppevara): every worksheet-like material with its
  status: only image/PDF, v1 structured (opens converted), done (`worksheetDoc`); progress %, filters by status,
  level and text. Tests, exam parts and lesson plans without images are left out (`conversion.js`).
- In the studio, a material that has original images opens with the "Originaal" tab next to the sheet (tab switch
  back to "Plokid"). The teacher drags a frame over a photo in the original and cuts it into the selected block (if
  that block has a photo slot) or into a new photo block; the cut goes through the normal upload (JPEG ≤ 1600 px,
  `curriculum/ws_*`). Text is retyped into blocks, never kept as an image.
- Cutting needs the Storage bucket to send CORS headers for GET. Without it the studio shows a clear message and
  the teacher can upload the photo as a file instead. One-time setup by the owner (read-only GET, no rule change):
  `gsutil cors set storage.cors.json gs://<VITE_FIREBASE_STORAGE_BUCKET>`.
- No automatic (AI) recognition of the image: that would be a paid external call and needs the owner's decision.

## Slice 4: textbook export

- `/library/worksheets/book` (staff; button "Õpik" in Õppevara): pick structured worksheets (`worksheetDoc`), order
  them, set title / subtitle / level / publisher; the page renders a cover, contents with page numbers and every sheet
  in print mode with running book page numbers in the footer (`Sheet` props `startPage`, `onPageCount`).
- "PDF / Prindi" prints the whole book (A4, one worksheet page per sheet of paper; while the builder or the book is open
  the whole print job is forced to A4 without margins, see `printPage.js`); "Save as PDF" gives the file for a
  printer. The book plan (ids and titles) is kept in the teacher's browser (`localStorage`), nothing is stored in
  Firestore; worksheets stay the single source.
- Print quality depends on uploaded photos (JPEG ≤ 1600 px): enough for A4 at ~150–190 dpi. Offset printing at 300 dpi
  would need larger originals (not changed in this slice).

## Slice 5: live worksheet in a lesson

- A shared workspace for a lesson without a new room or rule change: the student works in the normal player
  (`DocWorksheetPlayer`), which now autosaves answers 1.5 s after each change (`saveWorksheetDraft`; local voice
  recordings are still uploaded only on Salvesta / Esita).
- The teacher opens `/library/worksheets/live/:assignmentId` (staff): a Firestore listener on the assignment shows
  answers, ✓/✗ marks, progress and per-goal evidence as they arrive. Clicking a task sets `liveFocus.blockId` on the
  assignment (staff update, existing rule); the student's sheet highlights that task and scrolls to it.
- Entry point: after assigning a structured worksheet in Õppevara the success notice links "Jälgi tunnis otse" per
  student (`libraryService.assign` now returns `assignments: [{ id, studentId, studentName }]`).
- New optional field `worksheetAssignments.liveFocus = { blockId, at }` (written by staff only).
- Inside the Live Classroom room (PR #183): `RoomWorksheetPanel` opens a studio worksheet for the invited student
  (`liveRoomKey`, `liveOpenedAt` on the assignment); teacher view `LiveWorksheetView`, student `DocWorksheetPlayer inline`.

## End-to-end check against the real rules

`functions/worksheet-studio-emulator.integration.js` runs in the "Financial Core emulator" workflow (Auth and
Firestore emulators with the repository rules): teacher saves a `worksheetDoc` and assigns it; the owning learner
autosaves and submits with a per-goal score; another learner cannot read or write; learners cannot forge `liveFocus`
or the snapshot; the teacher can point at a task.
Storage (`curriculum/ws_*`, `homework/{studentId}/ws_rec_*`) is not covered: in CI (firebase-tools 15.22.3) the
Storage emulator denied every rules-checked upload, including a super admin whose rule reads no Firestore, while an
owner upload succeeded. These are the same prefixes the CRM already uses in production for material and homework files.

## Browser audit 2026-09-30 (owner: "по такой же схеме протестируй конструктор урока")

Walked through in a real browser (Playwright) on the Firestore/Auth/Storage emulators as teacher, admin and a student
with an own account. Worked: new sheet, all 21 blocks, the three views, save → new URL → reload, inspector fields,
move/copy/width, photo upload to Storage, sample sheet, JSON export/import, student view with "Kontrolli vastuseid" and
per-goal evidence, print view without learner answers, assign with due date, student autosave + reload, submit and
score, teacher review (6 %, 1/18), live view, textbook page, conversion queue, a v1 sheet opening converted, cutting a
photo from an original image into a new block.

Fixed:
- Leaving the builder through an in-app link (the "Õppevara" button or the sidebar) silently dropped unsaved work; only
  reload/close asked. `useUnsavedGuard` (capture-phase link click + `beforeunload`) now asks first.
- No undo: a deleted block was gone. Undo/redo (toolbar buttons, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y; quick typing
  forms one step, 60 steps), Delete/Backspace removes the selected block, deleting shows a notice with the way back.
- In edit mode a click on an answer option of "Valikvastused" (a disabled button) did not select the block
  (`.ws-root.mode-edit :disabled { pointer-events: none }`).
- Opening a JSON file that is not a worksheet crashed the page (blank screen). `parseWorksheetFile` checks schema,
  meta and block types; anything else is refused with a message and the sheet stays.
- "Laadi näidisleht" replaced a non-empty sheet without asking; it asks now (and is undoable). The "Fail" menu closes
  after a choice. The JSON download anchor is attached to the page (name = sheet title).
- A new sheet could be saved as "Uus tööleht"; the first save asks for a title.
- Kodutööd (student): after "Esita tööleht" or "Salvesta" the page reload unmounted the player and reopened it from the
  old copy: the result was hidden, "Esita" showed again and a following autosave could overwrite newer answers with the
  stale ones. The page now keeps its content while reloading. Summary counters include worksheets (total / open /
  late), the student sees "N töölehte" instead of "N õpilast", and a started worksheet shows "Pooleli".

Not an app bug: in headless Chromium a download name with Estonian letters falls back to "download" (ASCII names keep
the title); desktop browsers keep the name.

## Media (2026-11-04, agent/constructor-media)

- **Video block** (`engine/blocks/video.jsx`, model `engine/video.js`, group „Tekst ja heli”, task): `data = { title,
  instruction, url, file, start, end, caption, questions }`. `url` = YouTube (watch / youtu.be / shorts / embed / live,
  `t=` / `start=`) or Vimeo (incl. private hash, `#t=`); `file` = `{ src, storagePath, name, type, size }` uploaded via
  `assets.video` → `uploadVideo` (`curriculum/ws_video_*`, private sheets `student-worksheets/<id>/`, ≤ 19 MB); a file
  wins over a link. `start` / `end` accept „90”, „1:30”, „1m30s”; the start field wins over the link's time.
  Player: YouTube from `www.youtube-nocookie.com/embed` (rel=0, start, end), Vimeo `player.vimeo.com/video/<id>?dnt=1`,
  a file in `<video>` with `#t=start,end`; the iframe sets `referrerPolicy="strict-origin-when-cross-origin"` (the site
  sends no cross-origin referrer and YouTube refuses an embed without one). Student (`interactive`) and live lesson
  (`review`) show the player; builder (`edit`) and paper (`print`, and `@media print` of any screen) show a QR code
  (`engine/qr.js`, own byte-mode / level-M encoder, checked module-for-module against libqrencode) + short watch link +
  caption + part („0:30–1:20”). Questions use the reading block's format and scoring (`reading.answers/score`).
  CSP (`crm-v2/vercel.json` `frame-src`): `https://www.youtube-nocookie.com https://player.vimeo.com` added.
- **Images**: „Lõika / pööra” in every photo picker (`editor/ImageEdit.jsx`): rotate ±90°, crop free or 4:3 / 3:2 /
  1:1 / 16:9 / 3:4 (math in `engine/image.js`: `fitCrop`, `moveCrop`, `resizeCrop`, `cropPixels`, `rotatedSize`). The
  result is a new upload; a free crop sets the slot to `aspect: 'orig'` (the picture's own shape, `aspectRatioOf`), a
  fixed one to its key. Needs Storage CORS (`storage.cors.json`), as the original cut does. Intake
  (`prepareImageFile`): SVG uploaded unchanged; rasters ≤ 1600 px; transparency → PNG (a PNG needing no downscale is
  uploaded unchanged), otherwise JPEG. Image block: „Alt-tekst” (`data.alt`), screen readers get `altText(data)` =
  alt, else the caption without markup.
- **White bands in the picture file** (2026-12-22, agent/image-trim, `engine/imageMargins.js`): the JPEG intake
  (`prepareImageFile`, `trim` on by default) cuts uniform white bands (or same-colour letterbox bars on opposite sides)
  ≥ 2 % of the side, only when the picture starts with a hard edge running end to end; never a PNG with transparency, an
  SVG or a drawing on white (`trimmed` = px cut per side). Every `ImagePick` (blocks, rows, figures, free-layer pictures)
  shows „Eemalda valged ääred” when `findImageMargins(src)` finds bands (by hand also the white space round a drawing,
  1 % air kept; needs Storage CORS): a trimmed copy is uploaded as a new file (old one stays), one `onChange` = one undo
  step; `onChange(img, { trim })` lets „Märgi pildile” move its pins when the slot is `orig`. Lab: `?set=valged-aared`.
- **Teacher voice** (`editor/VoiceRecorder.jsx`): „Salvesta hääl” in `AudioPick` (listening, dialogue, reading,
  examlisten): MediaRecorder (webm/opus, mp4 on Safari), timer, max 10 min, preview, „Salvesta uuesti”, „Kasuta seda” →
  `assets.audio` (the existing `uploadAudio`), stored as `data.audio` with `recorded: true`, file `haal-<ts>.<ext>`.
  Hidden where the browser cannot record.
- **Pank**: tabs Pildid / Heli / Video / Tekstid / Internet (the type filter). `mediaAssets` kinds `audio` and `video`
  (fields `src`, `storagePath`, `title` = file name, `caption`); every uploaded / recorded / TTS sound and uploaded video
  is added automatically (`bankMedia` in `WorksheetStudioPage.jsx`), the curriculum index also collects them
  (`extractAssets(...).media`). From the bank a sound goes into the selected sound block or a new listening block, a
  video into the selected video block or a new one. `firestore.rules` `mediaAssets`: kinds + `src` required for
  image / audio / video (rules deploy needed).
## Reuse: saved sheets in „Kogu”, copy / move to a phase, sheet and lesson templates (2026-11-04)

Pure logic: `crm-v2/src/features/worksheet-studio/sheetReuse.js` (+ `sheetReuse.test.js`); Firestore:
`services/firebase/sheetReuse.js` (reads) and `services/firebase/worksheetSheetTemplates.js` (templates); UI:
`BlockLibraryPanel.jsx` (source switch), `editor/ReuseDialogs.jsx` (`CopyMoveDialog`, `TemplateDialog`),
`WorksheetStudioPage.jsx` (block bar, „Fail” menu, empty-sheet banner).

- **„Kogu” → „Salvestatud lehed”.** Same search as the course library (words and #tags; extra tags `#salvestatud`,
  `#leht` / `#tund`, `#mustand` / `#avaldatud`, `#õpik`). Reads only what staff can read under the existing rules
  (`curriculumLessons` and `curriculumLessons/{id}/worksheets`, `courseReader`): the lesson list once when the source
  is chosen (cached 5 min) — every standalone sheet's tasks are on it; phase sheets (Avasta / Harjuta / Kasuta / Õpik,
  the draft `worksheetDoc`) of the open lesson and of at most 12 lessons whose title / level / module contain the typed
  words, 400 ms after typing stops, each lesson once per session. A broad query (only #tags) does not read phase sheets;
  the course content itself is already searchable under „Kursus”. Focus sheets of a lesson without a phase summary
  (`worksheetPhases`) are not read. An inserted task brings its goal text when the sheet has no goal with that key.
- **„Kopeeri / Teisalda…”** (block bar, folder icon; hidden on a student's private sheet): target = a phase sheet of
  this lesson or of another lesson (search by name / level / module). The copy is appended to the target's draft by
  `copyBlocksToPhase` → `lessonWorksheetsService.saveDraft` with the read's `worksheetDocUpdatedAt` (transaction
  conflict check; on a conflict it reads again once). A missing phase sheet is created with its role / slot (Õpik:
  `focus`, slot 4). Never published: a published target keeps its `publishedWorksheetDoc` until someone presses
  „Avalda” there. „Teisalda” = copy first, then the block is removed here and this sheet's draft saved (undoable
  with Ctrl+Z; a new unsaved sheet only loses it in the editor).
- **Templates** (`worksheetTemplates`, new collection): `{ kind: 'sheet' | 'lesson', title, level, sheets: [{ phase,
  label, doc }], ownerUid, ownerName, createdAt, updatedAt, archived }`; save stamps (`updatedAt`, `version`, `status`)
  are stripped from the docs; ≤ 6 sheets, ≤ 900 kB. „Fail” → „Salvesta leht mallina…”, on a lesson page also
  „Salvesta terve tund mallina…” (the latest draft of each phase sheet with blocks, the open one as in the editor).
  „Fail” → „Uus mallist…” (and the „Leht on tühi” banner) lists the built-in sheets („Kiri linnavalitsusele”,
  „Minu päev”) and saved templates: a sheet template replaces the open sheet in the editor (undoable, not saved by
  itself); a lesson template on a lesson page („Täida tund”) puts its sheet for the open phase into the editor and
  saves drafts only for phases with no sheet or an empty one — a sheet with blocks is never overwritten. The author or
  an admin archives a template („Arhiveeri”); nothing is deleted. Block templates stay in `worksheetBlockTemplates`.
- **Rules** (`firestore.rules` `worksheetTemplates`): staff read; staff create in their own name with exactly those
  keys, `archived == false`; author or admin may change only `title`, `archived`, `archivedAt`, `archivedBy`,
  `updatedAt`; delete denied. Emulator test `functions/worksheet-sheet-templates-emulator.integration.js` (in
  `npm run test:emulator`). Needs `firebase deploy --only firestore:rules` before templates can be saved.

## Tablet editing and the Õpik book (2026-11-11, agent/opik-edit-tablet)

- Touch / pen: the first tap selects a block, a second tap on its text opens the in-place editor (a mouse keeps the
  double click). Table rows are edited as their source line (`data-edit="rows#i"`).
- „Aa” in the top bar (`editor/SheetViewMenu.jsx`, owner 2026-12-21; before, Aa only toggled the column view and read
  as a text-size button) opens one menu with three named parts:
  - **Teksti suurus** Väike / Tavaline / Suur — part of the sheet: `meta.textSize` `'S' | 'L'` (Tavaline = no field;
    `engine/textSize.js` `textSizePatch`). An undoable change like any other; teachers save, the admin publishes. Drawn
    by `Sheet.jsx` as `.ts-s` / `.ts-l` on `.ws-root`, so the editor, the student's view, the live lesson, print and the
    PDF all show it. Rahulik only (`textSizeWorks`): the factor (`--ws-text` .88 / 1.12) multiplies the level's
    `--rh-fs-base`; older themes set every size by hand, there the menu says to switch to Rahulik and a stored size is
    ignored. Also in Leht → „Teksti suurus” (Inspector). Sheet lab: `&textsize=S|L`.
  - **Suurendus** − % + and „Mahuta laiusesse” — the editor canvas only, never the sheet (`editor/editorZoom.js`,
    `localStorage ks-studio-zoom`; 100 % = A4 at real size, steps 50–200 %, 'fit' = the old width-filling scale and the
    default). Off in the column view.
  - **Vaade** A4 leht / Üks veerg (tahvel) — the former „Suur tekst”: the sheet as the `sheetFlow.css` column; default on
    for touch tablets and screens under 1024 px (`editor/touchEditing.js`, `localStorage ks-studio-column`).
  Sheet lab: `sheet-lab.html?set=…&view=studio` draws the whole constructor on a fake repository (screenshots).
- Tablet (`(max-width: 1180px), (pointer: coarse)`): drawer starts closed; block settings are a bottom sheet lifted over
  the on-screen keyboard (`--st-kb`); 44 px targets; inputs 16 px. On the Õpik sheet the generator strip shows only tabs.
- Book (`/library/worksheets/book`): the settings panel folds (`ks-book-side`); „Muuda” opens the sheet on the screen in
  the same tab, „← Õpik” returns to the same place (`bookPlace.js`, `sessionStorage ks-book-return`).

## Picture inside a text, picture frames (2026-11-11, agent/opik-layout)

- Data (optional, backward compatible): text block `data.figure = { mode: 'float', img, caption, alt, side: left |
  right | center, width: 20–100 (% of the text column), at: paragraph index, shape: rect | rounded | circle | oval,
  border: none | ink | lime, locked }`; picture block `data.shape`, `data.border`. Model and checks:
  `engine/figureFloat.js` (`normalizeFigure`, `figureProblem` used by `validateWorksheetDoc`); drawing / tools:
  `engine/FloatFigure.jsx`; inspector: `editor/FigureFields.jsx`.
- Layout is flow, not coordinates: CSS float + `shape-outside` (circle / ellipse / rounded inset; a caption keeps the
  wrap rectangular), frames by `border-radius` and a border. A text block is never split by `pageSplit.js`, so the
  picture stays with its text on one page; print uses the same CSS without the tools. The phone column
  (`sheetFlow.css`) stacks it above its paragraph; a tablet column (≥ 560 px container) wraps again (≥ ⅓ width).
- Editing: inspector „Pilt teksti sees” (picture, caption, alt, side, width, paragraph, shape, border, lock, remove);
  on the sheet ✥ drags it (third of the column → side, height → paragraph), the corner drags its width (snaps to 25 /
  33 / 50 / 100, else 5 %), 🔓 locks it (no move / resize tools; text editing unaffected). Buttons of 36 px (44 px on
  touch) whatever the page's zoom; each change is one undo step (`Sheet onPatch` → `ctx.patch`). The picture block's
  bar has „Teksti sisse” (into the next or previous text block without a picture). Tapping the picture is not a text
  edit; its caption is (`inlineEdit.findEditable` skips `[data-noedit]` and the figure's text).
- Several pictures and the reading text (2026-11-13, agent/figure-everywhere): `data.figures` = up to 3 such objects
  (`MAX_FIGURES`), each before its own paragraph; a block with the older single `data.figure` reads as a list of one
  (`figuresOf`), and the first change writes `figures` and sets `figure: null` (`figuresPatch`). Blocks that take
  pictures: `text` (field `text`) and `reading` (field `passage`, empty paragraphs dropped) — `FIGURE_TEXT`. Both draw
  through `FigureFlow` (`engine/FloatFigure.jsx`, column marked `data-figure-column`). A reading split over two pages
  (`pageSplit.js`) keeps the whole list and gets `figureFrom` / `figureLast`: a part draws only the pictures of its own
  paragraphs and stores a change against the whole text. „Teksti sisse” works into a text or reading text that has
  fewer than 3 pictures (a second picture goes to the left, by the last paragraph when the text is above). Notice / tip /
  dialogue blocks take no picture yet.
- Phase 3 is built as a separate free layer (below), not as `figure.mode: 'free'`; `figureProblem` still refuses
  unknown figure modes.

## „Vaba kiht” — free layer of the Õpik page (2026-11-13, agent/opik-free-layer)

- Data (optional, backward compatible): `doc.free = [{ id, kind: image | shape | text, page, x, y, w, h (mm on the
  270 mm design page), z, rotate, locked, img, alt, shape: rect | rounded | circle | oval, fill: none | lime | cream |
  sky | peach | navy, border: none | ink | lime, text (≤ 600), size (pt), bold }]`, ≤ 40 items. Model and checks:
  `engine/freeLayer.js` (`normalizeFreeItem`, `itemsOnPage`, `flowItems`, `moveItem`, `resizeItem`, `restack`,
  `freeProblem` used by `validateWorksheetDoc`).
- Drawing: `engine/FreeLayer.jsx` — an absolute layer over each `.ws-page` (`Sheet.jsx`), items in mm, so print, zoom
  and the book draw the same; an item of a missing page stands on the last page. The blocks do not move out of its
  way (decoration / illustration on top). Outside the constructor the items take no pointer (answer fields under
  them stay usable). Phone column (`flow`): pictures and text boxes after the blocks in page / top order, shapes left
  out (`FreeFlow`, `.ws-free-flow` order 3).
- Lines and arrows (2026-11-13, agent/opik-free-lines): `kind: 'line'` with two ends `x, y` → `x2, y2` (mm, kept on the
  page) instead of a box, `color: ink | navy | green | lime | red`, `stroke` (mm), `heads: none | end | both`, `dash`.
  Drawn as an 8 mm strip turned around its start with an SVG in mm (`LineItem`); dragging the strip moves both ends,
  the two round handles move one end (`moveEnd`). Lines are left out of the phone column. Palette: „Joon”, „Nool”.
- Text typed on the sheet (2026-11-14, agent/free-text-inline): a double click on a text box, or one more tap on a
  selected one, opens a textarea in the box (`TextEditor` in `engine/FreeLayer.jsx`, same letter size, ≤ 600 marks,
  Markdown kept). Leaving it (tap elsewhere, Ctrl/Cmd+Enter) writes the text as one undo step; Esc gives the old text
  back; keys typed there never reach the constructor's shortcuts. Works on a locked box too (lock = place and size).
- Text box letters (2026-11-14, agent/free-text-style): optional `font: body | head | hand` (Nunito Sans / Nunito /
  Caveat), `align: left | center | right` (missing: left, a circle or oval centres), `color: auto | ink | navy | green |
  red | white` (auto: white on navy, ink elsewhere). One inline style `textStyle(item)` (freeLayer.js) draws the page,
  the typing box and the phone column alike; `freeProblem` refuses unknown values. Settings: Kiri, Joondus, Teksti värv.
- Snapping (2026-11-14, agent/free-snap): while an item or a line is dragged, `snapItem(item, others)` pulls its edge
  or middle (a line: its ends) onto the page edge, margin (9 / 11 mm) or middle, or onto another item's edge or middle
  on the same page, within `SNAP_MM` = 2 mm; a pink guide (`.ws-free-guide`, never printed) shows it during the drag
  only. Alt while dragging = no snapping. Resizing and the arrow keys do not snap. No data change.
- „Lehel”, see-through, shadow (2026-11-14, agent/free-place): settings buttons Vasakule / Keskele ↔ / Paremale /
  Üles / Keskele ↕ / Alla (`placeOnPage`: page middle or margins 9 / 11 / 9 mm; lines move both ends); optional
  `opacity` 0.2…1 („Läbipaistvus”) and `shadow` („Vari”, a soft drop shadow) on every kind, drawn by `lookStyle`
  on the page and in the phone column; `freeProblem` refuses an opacity outside 0.2…1.
- Several items at once (2026-11-14, agent/free-multi): Shift / Ctrl / ⌘ + tap, or the palette toggle „Vali mitu”
  (touch), adds an item to the selection or takes it out (studio state `selectedFreeId` + `extraFreeIds`). Dragging
  one selected item moves all (others follow by CSS `translate`, one undo step `moveMany`); a tap on one of them
  selects it alone. Arrows / Delete / Ctrl+D / Esc act on the whole selection. Panel `FreeGroupFields`: „Joonda
  omavahel” (`alignMany`: edges / middles of the common box), „Võrdsed vahed” for 3+ (`spreadMany`), layer top /
  bottom keeping order (`restackMany`), copy all, delete all, unselect. Locked items stay put. No data change.
- Selection frame (2026-11-14, agent/free-frame): Shift + drag on a page, any drag on a page while „Vali mitu” is on
  (the page then takes the finger instead of scrolling), or a drag that starts on the bare page draws a pink dashed
  frame (`.ws-free-band`, studio `startFrame`, pointerdown capture on the canvas); every free item of that page it
  touches joins the selection (`itemsInFrame`). A tap (< 2 mm) is not a frame. Not in the phone column view.
- Copies to other pages and the clipboard (2026-11-14, agent/free-copy-page): settings „Kopeeri samasse kohta lehele”
  1. / 2. / … / „Kõikidele lehtedele” (`copyToPages`: same place and look, on top, unlocked, new ids, ≤ MAX_ITEMS).
  „Lõikelauale” / Ctrl+C keeps the selection without ids / page / layer / lock in the browser (`localStorage`
  `ks.freeLayerClipboard`, `clipOf`); „Kleebi (N)” in the palette / Ctrl+V pastes it on the page in the middle of the
  screen (`pasteClip`, normalized; shifted 6 mm when the same things already stand there) — also in another lesson's
  Õpik. The clipboard is per browser, not shared between devices.
- Drawn shapes (2026-11-14, agent/free-shapes): `shape` also `bubble | star | burst | ribbon` for shapes and text boxes
  (pictures keep rect / rounded / circle / oval, `IMAGE_SHAPES`); a bubble has `tail: bl | br | tl | tr`. Drawn as an
  SVG outline (`SHAPE_ART`, `ShapeArt`) in the item's fill and frame colours; the text sits in the body (bubble: 80 %,
  star / burst: the middle, ribbon: between the notches). New fill `white`. Palette: „Jutumull”, „Kleeps”, „Lint”.
  The phone column shows drawn text boxes as a plain cream box.
- Cropping a picture (2026-11-14, agent/free-crop): optional `zoom` 1…4 on an image item; the photo is enlarged in
  its frame around `img.focus` (`cropStyle`: object-position + transform-origin + scale, inside `.ws-free-crop` with
  overflow hidden). Double click on the picture → crop mode (`is-cropping`): a drag pans the focus (`panFocus`, one
  undo step), − / + zoom by 25 %, „Valmis” / Esc / Enter ends; the frame itself does not move. Settings: „Suurendus”
  slider, „Tühista kadreerimine”. Nothing is cut from the file. The phone column keeps the frame's proportions.
- „Teksti taha” (2026-11-14, agent/free-behind): optional `behind: true` draws the item in a back layer
  (`.ws-free.is-behind`, z-index −1 inside the page, which is `isolation: isolate`) under the blocks — a coloured
  panel behind tasks, a photo behind a title. Settings checkbox „Teksti taha”; group buttons „Teksti taha / ette”.
  Palette toggle „Muuda tausta” (only when the sheet has back items) lifts the back layer over the blocks
  (`is-lifted`, pink dashed outlines) to move and size it; off again puts it back.
- Ready layouts (2026-11-14, agent/free-behind): palette „Valmis kujundused” — Peatüki avaleht, Dialoog (2 tegelast),
  Sõnapildid 3 × 2, Taustapaneel teksti taha, Pea meeles! (`presetItems(key, page, items)`, ≤ MAX_ITEMS). The set
  lands on the page in view, selected together; pictures are empty frames to fill.
- Constructor (`WorksheetStudioPage.jsx`): only on the Õpik sheet (`worksheetId === 'opik'`, or any sheet that
  already has a layer) the palette shows „Vaba kiht (Õpik)”: Pilt / Kujund / Tekstikast (added on the page in the
  middle of the screen, selected, settings open). On the sheet: tap selects, drag moves, the corner resizes (pictures
  and circles keep proportions); arrows nudge 1 mm (Shift 10), Delete removes, Ctrl+D copies, Esc deselects. Settings
  `editor/FreeFields.jsx` (picture / alt, text / size / bold, shape, colour, frame, page, turn, layer: Kõige peale /
  Üles / Alla / Kõige alla, lock, copy, delete) in the same floating panel as a block's. Each change is one undo step.


## Page filling (2026-11-25, agent/sheet-page-fill)

Owner: printed / A4 pages must not end half empty. `engine/Sheet.jsx` measures every row in a hidden layer and
`engine/pageSplit.js packPages` packs them; the page bottom is „worth filling” from 35 mm and 10 % of the page
(`MIN_FREE_MM`, `MIN_FREE_SHARE`). Nothing below applies in edit mode or on the continuous exam screen.

- **Split tasks** (`SPLITTABLE`, alone in their row): the list tasks, reading, listening, writing / letter (paper only),
  and now `speaking` (its questions; the phrase tip and recorder go with the last part — `noRecorder` on the others; a
  speaking task with a picture beside it is not split) and `selfcheck` (one item = one line of two statements, the
  stamp on the last part, `min: 1`). A part keeps `MIN_ITEMS` (2) items, or one item ≥ `MIN_PART_MM` (25 mm: a
  multiple-choice question with its options, a paragraph). Answer keys of a part are shifted by its start
  (`shiftKey`); a continued part shows „(järg)”. `match` / `manymatch` are not split: their answers are lettered and
  shuffled over the whole list.
- **Stacked pair** (`canStack`): two list tasks side by side (gaps, choice, truefalse, match, writing, speaking without
  picture, …) whose row does not fit while the page has room are drawn one under the other, each over the whole width
  (page entry `{ row, member, from?, to? }`); the first fills the room (split if needed), order is unchanged. Pictures,
  schemes, tips and vocabulary boxes are never stacked (full width would change their size).
- **Smaller picture** (`canShrink`): a row with one `image` block (alone or beside a tip/notice) that misses the page
  by little is drawn with the picture down to 70 % of its width (`MIN_PIC_SCALE`, entry `{ row, scale }`, CSS
  `.ws-row.is-pic-fit`), when the blocks beside it fit as they are.
- **A picture stays with its task** (`engine/examMode.js keepsWithNext`): a row of an `image` (alone or with its tip /
  notice) keeps with the next row when that row has a task — both fit, or the task's first part fits under it, or
  both move to the next page. A smaller picture is used only when its task fits after it as well. A speaking / writing
  task with its own picture is one block (a speaking task with a picture is not split; a writing task's picture stays
  with its first part).
- No block is ever moved past another (no reordering). Known gap: a vocabulary + scheme pair still moves whole.

## Ajaarvestus in written homework (2026-12-10, agent/ajaarvestus)

A learner's homework sheet with a written task gets „Alusta”, a clock (current task / total, suggested time from the
block field „Soovituslik aeg, min”) and paste/drop blocked; the teacher's review shows active time, pauses, minutes and
words per task, speed, paste tries, leaves, a time line and „iseseisev / kontrolli”. The log is a `$` bookkeeping value
in `answers` (`sheet:$time`), no rules change. Details: `docs/AJAARVESTUS.md`.

## Written tasks, variant B „Ajakiri” (2026-12-10, agent/written-style-b)

On the learner's own sheet (DocWorksheetPlayer: student, not Live/board, not an e-exam, has a written task) the blocks
`writing`, `guidedletter`, `examwriting`, `email` are drawn as white paper: a blue kicker „N · TITLE”, the quoted question
of the instruction in a large serif with a blue bar (`splitPrompt`), the rest grey, ruled lines with black serif text,
and one line of counts instead of the pills: the word target when the task names one (`wordGoal`: `minWords`/`maxWords`,
else „250–300 sõna” in the instruction) — „19 / 250–300 SÕNA · 2 LAUSET · SALVESTATUD hh:mm” — else the sentence target
with its unit „19 SÕNA · 2 / 6–8 LAUSET”. While the clock runs, the phone's top bar number is the clock's task
(`clockPlace`), and cards/fields keep `scroll-margin-top` so the sticky clock never covers a task's start. `engine/writtenStyle.jsx` holds the context
(off by default), the CSS is screen-only and scoped to `.ws-written-b … .is-written`, so print/PDF, the studio and every
teacher view keep their look. The Ajaarvestus clock shows one segment per written task (written white, current blue).

## Joonitud read — ruled writing lines in print (2026-12-21, agent/ruled-lines-print)

Writing areas (`.ws-ruled`, planning / letter / e-mail textareas, `.v7-why`, `.v7-compose-text`, `.v7-twist-lines`) draw
their lines with a `repeating-linear-gradient`. Chromium's PDF (browser „Prindi” and Playwright `page.pdf`) turns a
gradient with **see-through stops** into a page-sized ~72 dpi picture; a 0.31 mm paper line (0.4 mm × .7776 zoom) is
thinner than one of its pixels, so every 4th–5th line vanished (e.g. 13 of 15 lines in an essay box). With **opaque**
stops it stays a vector shading and every line prints at any DPI. Contract: the paper stop is always
`var(--ws-paper, transparent)` (screen: transparent, unchanged), and `@media print` sets `.ws-root { --ws-paper: #fff }`
in `sheet.css` — every printed writing area sits on white paper. A new ruled gradient must use the same paper stop;
`engine/ruledLinesPrint.test.js` guards it. Same PR: Klassika's planning/letter lines had a zero-width stop
(`7mm, … 6.6mm`) and never showed — now `6.6mm → 7mm`. Phone answer fields (`sheetFlow.css`, screen only) and the
screen-only „Ajakiri” style are untouched. Proof (line counts per writing area at 110/200/300/600 dpi):
`printimiseks/ruled-lines/` (`proof.mjs` + `regions.swift`).

## Picture fills its block, free picture size (2026-12-21, agent/image-fill-block)

Owner (Rahulik, „Foto / illustratsioon”, full width, aspect `orig`): a picture block made taller with the resize handle
(`block.minHeightMm`) showed white bands under / around the picture. Contract now:

- **Fill.** A picture block with extra height (`.ws-card.is-tall[data-type="image"]`, i.e. `minHeightMm` and not the
  phone flow) draws its `.ws-figure` as a flex column; the `.ws-photo` grows (`flex: 1 0 auto`, its aspect stays the
  minimum height) and the `img` is absolutely placed with `object-fit: cover` and `object-position` from `img.focus`
  (`image.js objectPosition`) — the author's chosen point stays visible, the caption stays under the picture, the
  bubble (`data.bubble`) stays in the picture's top-right corner. A circle / oval picture keeps its shape (no fill).
  Without extra height nothing changes. Editor, student view, print / PDF share it (`sheet.css`). Phone flow: no
  `.is-tall`, no min height (unchanged rule) — the picture stays full width at its own aspect.
- **Row stretch is not fill.** A picture that is only stretched by a taller neighbour in its row keeps its aspect
  (filling would crop every picture beside a text on existing course sheets); give the picture a height to fill.
- **Free marks** (`block.marks`, callouts / rings / stickers) are stored in % of the card. The card keeps its size, so
  they stay where they were on the block; a mark that pointed at a detail of a picture *that had white bands* may need
  a nudge, because the picture now covers the bands.
- **Framed picture card** (a frame or background, not `.plain`): the same padding on all four sides (base 4.6 mm,
  Rahulik 4.6 mm, Moodne 3.8 mm, Selge 1 mm, compact 3.2 mm) — no taller white band on top or bottom.
- **Free size while dragging** (owner: smooth, stops where released). Picture blocks only: the right edge / corner
  stores `block.widthPct` (20–100 %, one decimal; `layout.js withWidthPct`, ≥ 99.5 % = plain full width). `span` /
  `width` are kept in step for older readers. Rows are packed by the exact width (`unitsOf`) and a row holding a free
  width is drawn with proportional tracks plus an empty rest track (`rowTemplate`; cards `grid-column: auto`). The ¼ ⅓ ½
  ⅔ ¾ presets (block bar) clear `widthPct`; the bar shows „41,5 %”. Other block types keep the snapped presets. Height:
  bottom edge / corner store `minHeightMm` with one decimal (`withHeight`). The corner now saves width **and** height
  (before only the width was saved — `WorksheetStudioPage.resizeBlock`).
- **Shrink / reset.** Dragging the height up to the block's own height (`Sheet.jsx naturalHeightMm`: measured without
  min height, row stretch and `.is-tall`; `isNaturalHeight` ±1 mm) shows „Algne kõrgus” and clears `minHeightMm`.
  A double click on the bottom edge or the corner does the same. The fill look is shown live while dragging.
- Lab: `/sheet-lab.html?set=imagefill&theme=rahulik` (`&view=print` | `&view=studio`). Tests:
  `engine/imageFill.test.jsx`. Before / after: `printimiseks/image-fill/` (outside the repo).

## Sõnade tase — level checker of words and multi-word verbs (2026-12-21)

Owner request 2026-12-21 (mockup `printimiseks/sona-tase-makett/`, outside the repo). **A sign, never a block:** nothing
here is an `error`; it never stops „Salvesta” or „Avalda” and stays out of every publish gate.

**Engine** — `didactics/wordLevels.js` (pure, runs in the browser, sends nothing):
- `analyzeText(text, lex, { level, free })` → `items[]` (each word or multi-word unit: `text`, `base`, `level` A1–C1 or
  `null`, `start`/`end`, `parts[]` positions, `verdict` ok · target · advice · above · unknown · free, for units also
  `meaning` (et), `ru`, `simpler`), `counts` per level, `sentences` (count, avg, max, long-word share 7+ letters, LIX
  and band, the level norm from `levels.js`, `fits`), the lists `above` / `advice` / `target` / `unknown` / `free`
  (unique by base form) and a `verdict` in Estonian. `markRanges(analysis)` gives the positions to underline.
- **Policy** (`levelPolicy`, owner default 2026-12-21, may change): the allowed levels are `VOCABULARY_FOR` of the sheet
  level (A2 → A1–A2, B1 → A1–B1, B2 → A1–B2, C1 → all). On A1 / A2 / A2+ sheets one level up (B1 on an A2 sheet) is
  **advice**; anything beyond the course ceiling (B2 and C1 in the A2→B1 course) is **above** = a warning listing the
  words. C1 sheets have no ceiling. Words not in etLex are **unknown** („loendis pole”): shown, the teacher decides.
- **Free words:** the sheet's „Tunni sõnad” boxes (`vocab` blocks, `sõna — tõlge`, plus `data.review`) and the words the
  teacher marked „Jäta lubatuks” (`meta.allowedWords`, an array of base forms) never count (`didacticCheck.js
  sheetFreeWords`). A listed word of 5+ letters also frees unknown inflections that start with its stem.
- **Names and numbers:** a capital inside a sentence, a capital word unknown to the lists, numbers, hyphenated words and
  words of ≤ 2 letters are not counted (as before in the vocabulary check).
- **Multi-word verbs** (ühendverbid „aru saama”, väljendverbid „proovile panema”) are one item with their own level and
  meaning, also separated and inflected: „Ma saan sellega hakkama”, „Ta paneb ennast proovile”, „Nad said hästi läbi”.
  Rule: the fixed part as written („hakkama”, „proovile”, „kõrva taha”), the verb in any Vabamorf form in the same
  clause (split at . ! ? ; : , and brackets) at most 8 words away, the nearest verb wins, a token belongs to one unit.
  A clause-initial „ära”/„ärge” right before its verb is the negative imperative („Ära mine!”), unless another „ära”
  follows („Ära mine ära!”). Known misses: a unit split by a comma („Ma saan, kui tahan, hakkama”), a reflexive part
  („end kokku võtma” is not in the list), postposition „läbi” with a „saama” in the same clause can be over-joined.
- **Data** (`didactics/`, built by `tools/lexicon/build_level_forms.py`, see `docs/GENERATOR_LEXICON.md`):
  `levelForms.<L>.json` (forms, unchanged), `levelBase.<L>.json` (base form of every form, ≈ 70 kB gz all levels),
  `phrasalVerbs.json` (300 units: 280 from etLex, 20 curated; every form of their 109 verbs).
  `levelVocabulary.js loadLevelLexicon()` loads all five levels + bases + units (≈ 750 kB gz once per session — a B1
  sheet must know that a word is B2 or C1); `loadPhrasal()` alone ≈ 15 kB gz.
- **Vocabulary check** (`didacticCheck.js`, „Sõnavara vastab tasemele”, tip > 10 %, warning > 20 %) now counts through
  `analyzeText`: a multi-word verb is one word, „Tunni sõnad” and `meta.allowedWords` do not count. The constructor
  passes the units (`WorksheetStudioPage` → `analyzeWorksheet(doc, { forms, phrasal })`).
- Tests: `didactics/wordLevels.test.js` (real etLex data, Martin sample, separated units), `didacticCheck.test.js`.

**Editor (2/3)** — `editor/WordLevelTools.jsx` (+ `wordLevelEdit.js`, `useLevelLexicon.js`, `wordLevel.css`), mounted
once in `WorksheetStudioPage` (state `levelPanel`):
- **Right click on selected sheet text** (edit mode, not inside an open text field — there the browser's menu with
  paste and spelling stays) opens the constructor's menu: header „Valitud: N sõna, M lauset” · **Täpsemalt: sõnade
  tase** · **Lisa „Tunni sõnadesse”** (one word / unit → its base form; a longer piece → its words above the level or
  unknown) · **Tõlgi (vene k.)** (TartuNLP via `speech.translate`, shown in the menu) · **Loe ette (Neurokõne)**
  (`speech.speak`, first 600 characters) · **Kopeeri**. Translate / read aloud appear only where the host gives
  `speech` (the CRM constructor). „Lihtsusta lõiku” is not in the menu: there is no per-selection simplifier yet
  (`AiReading` simplifies a whole generated text on the school Mac). The menu loads the lexicon in the background.
- **„Täpsemalt” panel** (fixed on the right, bottom sheet ≤ 560 px; hidden in print): level bar A1–C1 + „loendis
  pole”, **Üle kursuse taseme · N** (word, base form, „ühendverb” tag, level badge, meaning et/ru for units, simpler
  wording, „Asenda lihtsamaga”, „Lisa „Tunni sõnadesse”", „Jäta lubatuks”), the advice level (A2 sheets), the course's
  target level words, the free words, „Teksti raskus” (sentences, average, longest, long words, LIX + band, verdict),
  source line. `panel.focus` (a base form) highlights and scrolls to that row (used by 3/3).
- **„Asenda lihtsamaga”** (synonyms since 2026-12-21, owner approved the Estonian Wordnet): a word above the level
  shows **up to 3 candidates** as buttons with their etLex level chip — simpler than the word *and* at or below the
  sheet's ceiling (`policy.ceiling`: A2 sheet → A2/B1, B1 sheet → ≤ B1, C1 sheet → anything simpler); „lähedane” marks a
  near synonym (EstWN `similar`, adjectives/adverbs only). **Only a teacher's click replaces**; nothing is automatic.
  The click replaces every whole-word occurrence of that word form in the block (`replaceWord`, keeps a capital; the
  sheet-wide panel = all blocks) and the row shows „✓ Asendatud: …”. The synonym is **put in the word's form**
  (`didactics/synonyms.js inflectLike`: the word's slot in its Vabamorf paradigm → the synonym's form in the same slot,
  „hoolikat” → „ettevaatlikku”, „soostus” → „leppis”, „hajameelsetele” → „väsinutele”). When the form is not in the
  paradigm (or two readings disagree) the candidate carries „*” and the hint „Vormi ei leitud: sõna läheb teksti
  algvormis ja jääb lehel valituks — muuda vorm ise”; after the click the inserted word is **selected on the sheet**
  (`wordLevelEdit.js findWordRange`) so the teacher fixes the form with a double click. No candidate → „sünonüüme pole”
  and the disabled button (as before). The curated multi-word units keep their own simpler wording (base form only).
  Data: `didactics/synonyms/synonyms.json` (Eesti Wordnet 2.7.0, CC BY-SA 4.0, licence in `synonyms/LICENSE.md`),
  lazy chunk ≈ 870 kB / **≈ 92 kB gz**, loaded only when the panel lists a word above the level. Built by
  `tools/lexicon/build_synonyms.py` (see `docs/GENERATOR_LEXICON.md`). Source line in the panel: „Sünonüümid — allikas:
  Eesti Wordnet 2.7, Tartu Ülikool (CC BY-SA 4.0)”. Known limits: polysemy (EstWN gives every sense's synonyms, e.g.
  „toimima” → „mõjuma”; the teacher judges), a word whose base form the lists do not know (comparatives such as
  „hajameelsemaid”) gets no candidates, multi-word synonyms („aru saama”) are left out. Lab:
  `sheet-lab.html?set=sonatase&view=studio` and `set=sonatase-vormid` (inflected forms). Tests:
  `didactics/synonyms.test.js`, `editor/wordLevelTools.test.jsx`.
- **Jäta lubatuks** writes the base form into `meta.allowedWords` (this sheet only, the learner sees nothing);
  **Lisa „Tunni sõnadesse”** appends to the first `vocab` box, or opens the sheet with a new „Tunni sõnad” box.
- Lab: `sheet-lab.html?set=sonatase&view=studio` (the Martin text, B1). Tests: `editor/wordLevelTools.test.jsx`.

**Sheet-wide warning (3/3)** — `quality.js` (`analyzeWorksheet(doc, { lex })`), `editor/LevelWordsIssue.jsx`,
`editor/LevelMarks.jsx`, `editor/levelRanges.js`, `didactics/sheetText.js sheetTextParts`, `wordLevels.js sheetLevelWords`:
- The constructor loads all five levels while editing (`useLevelLexicon(mode === 'edit')`) and the quality list gets
  **`level-words`** (level `warning`, never `error`): „N sõna üle kursuse taseme (tase B1, lubatud A1–B1): …” with
  `words[]` (text, base, level, first `blockId`), and on A1/A2 sheets **`level-advice`** (a tip). Counted over the
  learner's text of every block (`sheetTextParts`: reading title + passage, text blocks, solved task sentences; not
  the „Tunni sõnad” boxes). Skipped on English sheets and exam sheets (as the vocabulary check). `quality.ready` and
  „Avalda” are never affected.
- In the popover the warning shows the words as chips with their level: a chip **brings the word into view** on the sheet
  and marks it (light blue), „Ava „Täpsemalt”" opens the panel for the whole sheet (at the picked word), „Jäta see sõna
  lubatuks (sellel lehel)” writes it to `meta.allowedWords`, „Märgi tekstis” switches the underline.
- **Underline** („Märgi tekstis sõnad üle taseme”, top bar from 1500 px wide and in the warning; on by default, kept per
  browser in `localStorage` `ws-mark-level`): dotted blue = above the ceiling (B2), solid blue = C1, grey dotted = not
  in the EKI lists. Drawn with the CSS Custom Highlight API (`CSS.highlights`, `::highlight(ws-level-*)` in
  `@media screen`) — the sheet's DOM is never changed, so the **student view, print, PDF and saved sheets never show it**
  (checked: 0 highlights in „Õpilase vaade” and „Trükivaade”). Redrawn on every sheet change (MutationObserver, 150 ms).
  A click on an underlined word opens „Täpsemalt” for that block at the word. Browsers without the API show no
  underline (the warning list still works).
- Tests: `editor/levelWarning.test.jsx`. Screenshots: `printimiseks/sona-tase-built/c-hoiatus.png`,
  `c0-allajoonimine.png`, `c2-klops-sonal.png`, `d-opilase-vaade.png`, `d-trukivaade.png`, `phone-hoiatus.png`
  (outside the repo).

## Not in this slice

1. (done in slice 2)
2. (live worksheet done in slice 5 as a stand-alone view; embedding it into the v2 lesson room belongs to the Live Classroom track)
3. (manual conversion queue done in slice 3; automatic recognition is not planned without the owner's decision)
4. (textbook export done in slice 4; 300 dpi illustrations need larger photo uploads)
