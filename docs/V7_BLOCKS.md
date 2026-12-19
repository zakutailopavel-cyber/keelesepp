# V7 blocks (pilot) — data contract

> Entry point for V7 authors: `docs/V7_LESSON_PLAYBOOK.md`. Computed keys: `admin/course/v7Keys.js`.

Methodology V7 (owner 2026-12-17): task-based lessons where the learner is the hero and every step feeds the next.
These blocks live in `crm-v2/src/features/worksheet-studio/engine/blocks/v7.jsx`, are registered in
`engine/registry.js` and are `hidden: true` (not in the constructor palette) until the owner approves the model lesson.
They render in every host (homework player, live classroom, print, Õppevara preview) like any other block.

All texts are Estonian (learner-facing). Brand palette: blue / black / white (+ functional colours for grammar,
warnings and feedback only).

| type | task | answer keys | data |
|---|---|---|---|
| `listings` | no | — | `{ title?, tag?, items: [{ id, photo: {src, alt}, price, priceUnit, title, address, facts: [[label, value]], costs: [[label, value]], tags: [string], text, contact, posted }] }` — realistic rental-portal cards; 3 columns ≥ 900 px, 1 column on phone, 3 small columns on A4 |
| `chat` | no | `reply` (only when `replyPrompt`) | `{ title?, app?, people: [{ id, name, initials }], me, messages: [{ from, text, time, audio?: {src, seconds}, transcript? }], replyPrompt?, minWords?, plays? }` — messenger thread; `title` stands above the thread; `plays` (or „üks kord” in `listenFor`) = the learner plays each voice message that many times, no pause (staff freely); a voice message shows a player and its duration; its transcript opens only after it was played (or always for staff / review); print: transcript is not printed (teacher reads) |
| `routemap` | no | — | `{ title?, caption?, places: [{ id, label, x, y, kind: 'home'|'target'|'poi' }], routes: [{ from, to, minutes, mode: 'bus'|'tram'|'walk'|'train'|'bike', note? }] }` — SVG schematic, coordinates 0–100 |
| `decision` | yes | `main`, `backup`, `why` | `{ title, instruction, options: [{ id, label }], askBackup, reasonPrompt, minWords, carry, carryLabel }` — choose one (and a backup), explain; `carry` names the decision for later lessons („Minu otsused”) |
| `hints` | no | `$opened` (bookkeeping: number of steps opened; `$` = never an answer, metaKeys.js) | `{ title, steps: [string] }` — steps open one by one on request; the count is saved so the teacher sees how much help was needed; print: only the title line „Abi: küsi õpetajalt” |
| `twist` | no | `$opened` (bookkeeping: ISO time it was opened) | `{ title, lockText, from, photo?: {src, alt}, audio?, text, transcript? }` — the photo shows at the top only once opened (and for staff / review) — sealed until the learner opens it; sealed and on paper the card says only „Uudis!” (`title` shows once opened: a title may tell the news); print: a stub „Uudis! Õpetaja loeb uudise ette” with lines |
| `calc` | yes | `<askKey>_<col>` | `{ title, instruction, columns: [string], rows: [{ label, values: [number] }], ask: [{ key, label, answers: [number] }], unit }` — numeric answers, scored exactly |
| `criteria` | yes | `c<i>` = '0'|'1'|'2'|'na' | `{ title, instruction, criteria: [{ name, d0, d1, d2 }] }` — 0/1/2 + „pole andmeid” (no evidence), never a score |

Implementation notes:
- `decision`, `criteria` use buttons (`.v7-option`, `.v7-crit-cell`, class `on` when chosen), not radio inputs, so a
  printed sheet stays blank. In `decision` the main choice cannot also be the backup.
- `calc` also has `answers(data)` (the right numbers for „Näita vastuseid” and the teacher's error list).
- Staff (`transcripts.role === 'staff'`) and review see every hint step (with „Õpilane avas N / M”), the opened twist
  and every voice-message text. On paper: twist card hidden, hints = one line, voice message = „🎧 häälsõnum (õpetaja mängib)”.
- Answerable V7 blocks (`chat` with `replyPrompt`, `decision`, `calc`, `criteria`) have cases in `src/test/blockAnswerCases.jsx`.
- Teacher key (`engine/answerKey.js` via `def.keyItems`): `calc` lists one line per asked row, e.g. „Esimene makse — A: 960 €,
  B: 780 €, C: 600 €”; `decision` and `criteria` show „avatud vastus”.
- `decision` drops a repeated letter at the start of an option label („A · Korter” → „Korter”, the letter is in the box).

## Rollikaardid (`infogap`): õpilane saab ainult oma rolli kaardi

- `engine/roleCards.js`. Kui määratud lehel on `infogap`, saab õpilane oma koopia (`assignment.learnerCopy: 1`,
  `engine/learnerSheet.js` koos `roles`-iga): ainult oma kaart (`roleA` väljal, `myRole: 'A'|'B'`, kuulamise tekstid ja
  A4 trükk samuti). Täisleht, koopia `seed` ja rollid on eraldi dokumendis `worksheetAssignmentKeys/{assignmentId}`
  (ainult töötajad). Uus määramine: vaikimisi kaart A (`roles: { <blockId>: 'A' }`).
- Õpetaja avab õpilase lehe → plokis „Õpilase kaart: A / B / Mõlemad” (`homeworkService.setAssignmentRole`, tehing:
  koopia tehakse täislehest uuesti, vastused jäävad samaks, sest `seed` ei muutu). Individuaaltund: õpilasele A, õpetaja
  mängib B (B on õpetaja vaates nähtav). Rolli saab muuta kuni lehe esitamiseni; uuesti avamisel näeb õpilane uut kaarti.
- „Õpi ise” (`source: 'self_study'`, täisleht vastavalt reeglitele): mängija näitab enne kaarti A ja märget „Kaart B
  avaneb, kui oled oma vastuse kirjutanud ja salvestanud”; kui `<blockId>:found` on täidetud, näidatakse mõlemat kaarti.
- Esitamine: `POST /worksheet/submit` (staffOperationsApi, `functions/worksheet-assignment.js`) — kontroll serveris
  täislehe järgi, tulemus ja `serverCheck`; täisleht (`reviewDoc`) tagasi ainult siis, kui leht seda lubab (mitte
  kontrolltöö/eksam). Koopiaga lehel ei saa õpilane ise `status: 'done'`, `score`, `errorLog`, `completedAt` kirjutada.
- Vanad avatud määramised: `functions/tools/role-cards-backfill.js` (vaikimisi kuivkäivitus; `--apply --backup` ainult
  omaniku loaga, pärast functions + rules deploy'd).

## Phone layout (2026-12-18)

- `routemap` on a phone: the pins carry big letters (`.v7-map-id`), the place names are a list under the map (`.v7-map-places`), the minutes are only in the route list — no SVG label under 12 px.
- Every `small` inside a V7 block is 13 px on a phone.
- `chart` (bars / line) on a phone is a list of bars with values (`.ws-chart-list`); from 560 px the SVG returns.
- `MODULE.continueNumbers: true`: the practice sheet numbers on from the discover sheet (`meta.taskStart`).

## Engine requests 2026-12-19 (`CLAUDE_V7.md`, agent/v7-engine-requests)

- **V7 gates for every V7 course** (`course.test.js`): modules whose `MODULE.course` ends in `v7` (b1v7, b2v7); the first
  lesson of each course needs no `_d_nolesson`. The role-B-number check ignores numbers the learner already read before
  the pair task (earlier sheets of the lesson, earlier blocks of the sheet) and the shared situation of the role swap
  (a number in the `**Rollivahetus:**` part of both cards).
- **Listening with `lockPlays`** (Harno exam style, `listening` / `examlisten`): the learner's „Näita teksti” comes only
  on the checked sheet (or when the teacher shows it in the lesson) — also when the task has nothing to check; staff
  unchanged (`transcript.js` `transcriptAccess({ locked })`).
- **`infogap`**: a blank line (`\n\n`) in `roleA` / `roleB` starts a new paragraph.
- **`routemap`** in the student column (`.ws-narrow`): the phone form (letters on pins, names listed under the map) only
  when the map itself is under 480 px (`@container v7map`); a half-width map on the teacher's 1000 px screen keeps names
  and minutes on the lines.
- **`table` of text only** (no `[…]`, no empty cell) gets `.is-static`: a normal grid in a column ≥ 700 px, cards per row
  only on a phone.
- **Writing lines** on V7 sheets: `courseSheet.js` `withHandwritingLines` — `examwriting` / `guidedletter` get
  `lines ≥ ceil(maxWords / 6)`; other courses keep `B.examWriting` (a line per 9 words).
- **Genre** `poolametlik` („Poolametlik kiri”, `WRITING_GENRES`) maps to task W13 (`taskCatalogue.js`).
- **A4 packing** (`pageSplit.js` `PRINT_FIT`, every sheet except the constructor): a whole row that misses the page by a
  little stays — the page's gaps go 4 → 1.5 mm (`.ws-page.is-tight`), then the row may be drawn down to 94 %
  (`{ row, zoom }`). Before: b1v7 018 „Harjuta” printed the self-check alone on page 4.
- **Tools**: `courseSheet.js` counts tasks with `engine/taskTypes.js` (plain JS, kept equal to the registry by
  `taskTypes.test.js`), so `tools/listening-audio/{plan,build}.mjs` run on plain node again;
  `tools/v7-audio/build.mjs --only <clip|lesson>[,…] [--list]`.

