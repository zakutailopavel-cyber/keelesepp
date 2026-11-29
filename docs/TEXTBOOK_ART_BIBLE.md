# KeeleSepp textbook art bible

Status: active visual contract (owner choice 2026-10-07; accent changed from lime to **blue** by the owner 2026-11-28)
Extends: `docs/TEXTBOOK_VISUAL_STYLE.md` (purpose rules, level progression, visual QA gate stay in force).
Applies to: every illustration in Avasta / Harjuta / Kasuta sheets and in Õpik.

## 1. The style in one sentence

Modern flat line-art: confident black outline, white figures, **one blue accent**, a soft pale-blue blob behind the scene,
simple plants and floating objects (books, papers, icons) around it — friendly, adult, uncluttered.

Reference the owner picked: Pinterest-style "girl reading on a stack of books" line illustration (black line, white
fill, coloured clothing and blob, grey secondary books, leafy plants at the base). The reference is lime; since 2026-11-28
our accent is blue (§2).

## 2. Palette (fixed)

| Role | Colour | Use |
|---|---|---|
| Line | `#1E1E1E` | all outlines, hair, dark trousers, screens |
| Paper | `#FFFFFF` | skin, most surfaces (skin is never coloured) |
| Accent | `#5B93EE` (calm blue, variant B) | ONE focus per image: the key person's clothing, the key object, leaves |
| Blob | `#E4EEFF` (pale blue) | one organic background shape behind the scene |
| Secondary | `#D9D9D9` (light grey) | second-level objects, other people's clothes |

**Blue, not lime (owner 2026-11-28: „чёрный, белый и синий… делаем сразу нормально все”).** The owner chose variant B
„спокойный” on 2026-11-28: accent `#5B93EE`, blob `#E4EEFF` (variant A, `#175CD3` / `#DCE9FF`, was not chosen). Until
2026-11-28 the accent was lime `#C9F03D` with the blob `#E8F9B0`. All 638 lime pictures were recoloured in place by
`tools/art-recolor/recolor.mjs --write --variant B` (SVG by colour value, WebP pixel by pixel; black, white and grey
unchanged; `words/a2/kilo.webp` and `kohv.webp` have no lime and were not touched). Never generate a new lime picture;
the visuals' prompts (`art/visuals/*`) and `crm-v2/scripts/kids-art.mjs` now say blue.

No other colours, no gradients, no shading, no textures, no photographic detail. Text inside the image only when it is
the learning content (a timetable, a sign, a price tag) and then short, Estonian, legible.

## 3. Drawing rules

- Line weight uniform and bold (≈ 3 px at 1600 px width); rounded line caps.
- Adult proportions (not chibi, not children); simple faces: dot or closed-arc eyes, small nose line, short mouth line;
  glasses, beards, hats, headphones as identity marks.
- One clear action per person. The accent colour marks **what the task is about** (who has the problem, which object
  matters).
- Composition: blob centred behind the action; 2–3 small floating objects linked to the topic; a few leafy plants or
  a ground line at the base; generous white margin.
- Landscape 3:2 for scenes, square 1:1 for single objects/people, portrait 2:3 only for full-page openers.
- Background white (no transparent PNG halos); export WebP or PNG.

## 4. Recurring cast (same look in every lesson)

| Name | Age | Look (always) | Typical role |
|---|---|---|---|
| **Anna** | 28 | long dark hair, round glasses, blue top | main learner, new in Tallinn, office job |
| **Markus** | 34 | short hair, beard, work jacket | warehouse worker, practical problems |
| **Liis** | 45 | bob haircut, cardigan, lanyard | teacher / official / service desk |
| **Viktor** | 63 | hat, moustache, coat, walking stick optional | neighbour, older generation, pensioner |
| **Sofia** | 19 | ponytail, hoodie, backpack, headphones | student, young speaker, social media |
| **Jaan** | 38 | curly hair, apron or sweater, dog (Muki) | café owner / neighbour / father |

**Children's speaking club (k11) mascot — Kriksu** (owner 2026-11-21): a one-year-old puppy, white with one black ear,
a blue scarf; new in the club, the children help him. Files `crm-v2/public/kids-art/kriksu-{wave,think,oops,happy}.webp`
(kids-art line style, 800×800; old .svg kept). He opens every meeting in a comic (`comic` block) and marks the surprise squares of the
board game (`boardgame` block); the club children are Mia (kids-art `girl`) and Mark (`boy`), the child is „Sina” (`child`).

**Cast sheets** (owner 2026-11-29, reference only — never placed on a sheet; give them to the image model with every
new picture): adults `crm-v2/public/textbook-art/cast/cast-adult-blue.webp`; children's courses
`crm-v2/public/kids-art/cast/cast-kids.webp` (Kriksu, Mia 11, Mark 11, „Sina”) and `cast-kids-family.webp` (ema, isa,
vanaema, vanaisa, beebi); b1eksp `crm-v2/public/textbook-art/b1eksp/cast-adult.webp` (Markus in the office, Kati 32,
Mia 6, the dog Muri) and `cast-kid.webp` (Markus 13, isa the bus driver, ema, Lisa 7, vanaema). Since 2026-11-29 the
children's word pictures and Kriksu are WebP line art (`engine/blocks/kidsArt.js` lists which; `bread` and `house`
still SVG); palette §2.

Rules: the cast returns across modules (lexical/visual recycling). A new extra person is drawn plainly in grey.
Names, ages and looks never change; clothes may change by situation but keep the identity mark.

## 5. Every image needs a learning job (from TEXTBOOK_VISUAL_STYLE §3)

Each visual brief states the task the image serves: describe, compare, infer, choose, sequence, plan, explain,
argue, solve. "Decorative" is not a job. Comic use (speech bubbles, a humorous twist) is allowed when the task uses it
("write what Viktor says"); empty bubbles are drawn empty.

## 6. Visual brief (written by the content agent)

Every sheet that needs a picture gets a brief in its content pack / production file:

```js
visuals: [{
  id: 'a2-036-avasta-1',            // <lessonId>-<phase>-<n>
  phase: 'discover',                // discover | practice | transfer
  format: 'scene',                  // scene (3:2) | object (1:1) | opener (2:3)
  cast: ['Anna', 'Viktor'],
  scene: 'Bus stop in Tallinn city centre at noon; timetable "Buss 5 · 12:10 · +15 min"; Anna calls work, Viktor checks his watch.',
  accent: "Anna's top and the timetable frame",
  text: ['Buss 5 · 12:10 · +15 min'],  // exact words that appear in the picture, or []
  learningJob: 'infer the problem and say what each person does',
  alt: 'Bussipeatus: buss hilineb 15 minutit, Anna helistab, Viktor vaatab kella.',
  caption: 'Pilt 1. Kesklinna bussipeatus kell 12.10.',
}]
```

## 7. Generation prompt (ChatGPT / Codex built-in image generation — no paid API)

Use the master prompt + the brief. Generate the cast sheet first (§4, one image with all six characters) and attach it
to every later request so faces stay the same.

```
Flat modern line-art illustration for an adult Estonian language textbook.
Style: bold uniform black outlines (#1E1E1E), white fills, white skin, ONE blue accent colour (#5B93EE) used only on
{accent}, one soft pale-blue organic blob (#E4EEFF) behind the scene, light grey (#D9D9D9) for secondary objects,
a few simple leafy plants and 2–3 small floating topic objects, generous white margin, no gradients, no shading,
no texture, no other colours (no green, no lime, no yellow). Adult proportions, simple friendly faces.
Characters (keep exactly as in the attached cast sheet): {cast descriptions}.
Scene: {scene}. Text in the image, exactly and only: {text}.
Format: {3:2 landscape | 1:1 square | 2:3 portrait}, white background.
```

## 8. Files and where they go

- Path: `crm-v2/public/textbook-art/<level>/<lessonId>/<id>.webp` (e.g. `a2/a2-036/a2-036-avasta-1.webp`);
  the sheet's image block uses `src: '/textbook-art/a2/a2-036/a2-036-avasta-1.webp'`, `alt` and `caption` from the brief.
- Size: longest side 1600 px, WebP quality ≈ 80, **≤ 150 KB** (line art compresses well).
- The briefs of a module go to `crm-v2/src/features/worksheet-generator/art/visuals/<level>-module-<NN>.js`
  (`export default [ …briefs ]`, see `a2-module-01.js`) and the file is added to `MODULES` in `art/textbookArt.js`.
  Then the generator puts each picture on its sheet automatically (where the sheet uses it, once: §10), the constructor
  offers „Lisa tunni pilt” on existing sheets, and the test `art/textbookArt.test.js` checks that every brief has
  its file (≤ 150 KB), caption, alt and learning job.
- When a file cannot be committed (image made in a chat), upload it in the CRM constructor image block instead
  (Firebase Storage) and note the brief id in the caption field until the repo copy exists.
- Never commit stock photos, watermarked images or images of real identifiable people.

## 9. Acceptance (visual QA, extends TEXTBOOK_VISUAL_STYLE §8)

An image is accepted only if: palette matches §2 exactly (one accent), cast identity matches §4, the brief's text is
spelled exactly, the learning job is visible, no extra text/watermark/signature, line weight consistent with the
module's other images, size/path per §8. The owner approves the first image of every module before the rest.

## 10. Pictures through the whole sheet (owner 2026-10-30)

„Иллюстрации должны быть не только в начале листа, а эргономично дополнять рабочие листы на протяжении всего урока.”
Both rules are automatic when a course sheet is built (`admin/course/registry.js`); no module file changes.

**Scene picture and its „Vaata pilti” card** (`scenePlace` in `art/textbookArt.js`):

1. a brief may name its place: `place: '<blockId>'` — the picture stands directly before that block;
2. otherwise directly before the first `speaking`, `rolecards`, `speakcard`, `writing` or `guidedletter`, or earlier when a
   block before it talks about the picture (a task that says „Vaata pilti” always comes after the picture; so a sheet whose
   opening text says „Vaata pilti” keeps the picture right after that text);
3. a sheet with no such task keeps it after the opening text. A hint in front of the task stays with the task, a half-width
   row is never split, and an exam part header stays above the picture. Task blocks are never reordered.

**Word strips** (`art/wordStrips.js`, block type `wordstrip`): a compact row of 3–4 square word pictures (`art/words/<level>.js`:
`{ id, word, src, alt, lessonIds, forms? }`) with the word under each, full width, no frame, no number, no answers, 0 minutes.
It is not in the block picker; a teacher can edit or delete it. `data.artFor: 'words'` keeps it out of the gates.

- Density: about one strip every two tasks. A sheet is cut into thirds (6+ tasks: 3 strips; 3–5 tasks: 2; fewer: 1), each third gets
  one before its task with the most words of its own, so the first strip is in the first third. At least one task between strips.
- Words: first those the task's **visible** text uses, then the lesson's words used on other tasks of the sheet, then the lesson's
  other words, then the words of the same module (`moduleLessons`). A task with no word of its own can carry a strip, so a sheet
  with at least 3 usable words is never without one.
- Forms: stem + a closed list of Estonian endings, never a bare prefix (`kohv` does not hit `kohvik`). Irregular stems are in
  `STEMS` / `VERB_STEMS`, or the entry's own `forms`; homonyms need context (`NEEDS_CONTEXT`, `NOT_THIS_WORD`); a capital inside
  a sentence is a name.
- A picture never gives an answer away: keys `[answer]`, `{*right|wrong}`, `[[sentence]]`, options, transcripts and teacher notes
  do not count as visible, and a word that is an answer anywhere on the sheet stays out. Only when a strip cannot reach three words
  otherwise, it may take a word whose task is at least two tasks above it; never one asked in the task right above or below. All words of
  a meaning task (match, crossword, translation, dictation, sort, picture tasks…) count as answers.
- Each word (and each picture: `SAME_PICTURE`) once a sheet; never on exam or diagnostic sheets (`assessment`, `diagnostic`,
  `exampart`), as the first block of a Kasuta sheet or before a sheet's opening text, right under a picture, between a hint and its task, between a
  plan and its speech, between a text and its comprehension task, or inside a row.
- Deterministic ids `wordstrip_<lessonId>_<phase>_<n>`. On a page the strip stays with the task below it; in the teacher's
  step mode it appears together with that task.

A new level: add `art/words/<level>.js` and spread it into `ALL_WORDS`. Sheets already in Õppevara change only when they are
published again.
