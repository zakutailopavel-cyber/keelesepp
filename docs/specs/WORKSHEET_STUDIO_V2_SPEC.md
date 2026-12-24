# Worksheet Studio v2 — specification (draft for owner approval, 2026-09-29)

Status: **implemented 2026-10-01 without section 5** (no external API; word popup remains postponed). Owner's requests: more task types and their modifications
(first: free block size instead of "half / full"), teacher annotations on the student's sheet, double-click a word for
its translation and main forms.

## 1. Free block size
- 12-column sheet grid. Width presets ¼, ⅓, ½, ⅔, ¾, full; set by dragging the block's right edge on the page
  (snaps to presets) or in the inspector. Blocks fill a row until 12 columns are used (⅓+⅓+⅓, ¼+¾ …).
- Height: drag the bottom edge (extra space for writing/drawing), or "auto".
- Stored as `block.span` (1–12) and `block.minHeightMm`; old `width: 'half' | 'full'` read as 6 / 12. Print (A4) and
  pagination use the same rows.

### 1a. Blocks one under the other in one column (`under`, 2026-12-23)

A block with `under: true` takes no columns of its own. It joins the row of the block before it and is drawn in that block's column, under it. Example: a tall picture on the left, and task 1 and task 2 one under the other on the right.
- `layout.js` `rowsOf` and `cellsOf`: the data model.
- `Sheet.jsx`: renders the column as `.ws-cell`. The last block of the column grows to the row's end.
- Editor: block bar „Laius ja paigutus” → „Pane eelmise alla (samasse veergu)”.
- Drag & drop (main way, 2026-12-23): dropped on the lower half of a block narrower than the page → `under` it
  (hint „Pane selle alla”); upper half → before it (in its column when it is stacked); left/right edge → beside it.
  A block moved out of a stack hands the head of the column to the block that was under it.
- Resize: the width handle of a stacked block resizes its column (span kept on the column's first block); growing a
  block narrows the next one in the row (min 2/12) instead of breaking the row.
- If the first block of a sheet is marked `under`, the flag is ignored.
- Splitting a row across pages does not apply to such a row: it has more than one block. A stacked row (canStack) draws each block over the whole width.

### 1b. Numbers on a picture (2026-12-24)

Numbers on a picture come from the task „Märgi pildile (numbrid)” (`scenelabel`, blocks/picture.jsx): its numbers are
dragged with the mouse on the sheet (`ScenePins`, `pins[i].x/y` in %); the % fields in the settings are for fine tuning.
The free mark „Number” in „Joonista” (PR #1953) was removed the same day (#1955) and brought back the same day for
oral picture tasks on a plain „Foto / illustratsioon” block (no answer lines): round badge `{ kind:'number', x, y, size, n, color }`,
counts up 1, 2, 3 …, drag, corner = size, − / + = number; on the phone it stays on an `image` block.
„Märgi tekstis sõnad üle taseme” (editor/LevelMarks.jsx) scrolls to the picked word once per pick, not after every edit.

### 1c. Keeping a picture with its task on one page (2026-12-24)

`examMode.js keepsWithNext` keeps a picture row (and a word strip) on the page of the task under it. `pageSplit.js
packPages` moves such a row to a new page only when it and the next row's first part fit there together; otherwise the
row stays where it is (a picture under its heading is not sent to an empty page for nothing).

### 1d. „Kirjuta (tekst)” with numbered lines (2026-12-24)

Setting „Nummerda read” (`data.numbered: 'yes'`): numbers 1 … `lines` stand left of the ruled lines, at the field's real
line height; the field is at least `lines` lines tall. Used for answers to numbers on a picture.

## 2. Common task modifications (inspector, every task type where it makes sense)
- Items in 1 / 2 / 3 columns inside the block.
- "Näide": first item shown solved as an example.
- Shuffle options / pairs for the student.
- Number of answer lines for written answers.
- Font size: smaller / normal / larger (children).

## 3. New task types (order to be chosen by the owner)
1. Word forms (käänamine / pööramine): base word + requested form → student writes it; auto-check against the answer the teacher enters (no API).
2. Find and fix the mistake in a sentence.
3. Dictation: listen and write (TTS or teacher audio), auto-check per word.
4. Translation RU → ET (teacher-graded).
5. Crossword and word search (printable, children).
6. Role cards A/B for pair speaking.

Implemented together with PDF-derived planning grid, phrase bank, guided long letter and rubric blocks. The registry
now contains 32 structured block types; see `docs/WORKSHEET_STUDIO_PDF_COVERAGE.md`.

## 4. Teacher annotations on the student's sheet
- In homework review and in the live lesson the teacher selects text (in a task, the student's answer or a reading
  text) → highlight colour + short comment ("vaata lõppu", "osastav!").
- Anchored to block + field + text quote, so they survive re-layout; stored per assignment (not in the worksheet).
- The student sees highlights; tapping one shows the comment. Live lesson: appears on the student's screen at once.
- Optional: the student marks "parandatud" (fixed).

## 5. Word popup (double-click / double-tap a word)
- Shows: base form, the three main forms (nouns: nimetav · omastav · osastav; verbs: ma- · da- · present 3rd person),
  translation to Russian / English, a "listen" button.
- Sources: EKI Ekilex API (forms, meanings; needs an API key from the owner's Ekilex profile), TartuNLP Neurotõlge
  (translation), TartuNLP Neurokõne (audio). Called through our Cloud Function (key stays secret, results cached in
  Firestore so repeated words are instant and free).
- Inflected words (e.g. "koeraga") are resolved to the base form ("koer") — verified first against the API.
- Teacher can switch the popup off for a sheet (tests / exams).

## Order proposed
1 (size) + 2 (modifications) → screenshots → 5 (word popup, after the Ekilex key) → 4 (annotations) → 3 (new types one by one).
