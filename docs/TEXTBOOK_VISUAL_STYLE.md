# KeeleSepp textbook visual style

Status: active visual contract  
Applies to: Worksheet Studio, Õpik export, Student Book / Workbook projections, future generator-produced visuals.  
Concrete house style, cast and generation rules: `docs/TEXTBOOK_ART_BIBLE.md` (owner choice 2026-10-07: flat line-art with one lime accent).

## 1. One system, three visual modes

The textbook does not force photos and illustrations to imitate one another. Consistency comes from one art direction and one page treatment.

### Photo
Use for:
- real people and social interaction;
- city, home, transport, shops and services;
- workplace and education;
- practical situations and functional documents.

Photo direction:
- natural light;
- contemporary Estonia / European everyday context;
- calm colour;
- natural expressions;
- one clear action;
- low visual clutter;
- no staged stock-photo smile;
- enough clean space for textbook composition.

### Editorial illustration
Use for:
- grammar and abstract meaning;
- emotions;
- comparison;
- dilemmas;
- humour;
- situations where simplification helps learning.

Illustration direction:
- clean adult editorial illustration;
- restrained outlines;
- soft texture;
- simple background;
- adult proportions;
- KeeleSepp-compatible restrained palette;
- no childish clipart;
- no glossy Pixar-like 3D.

### Infographic / schematic
Use for:
- grammar systems;
- timelines;
- processes;
- comparison;
- maps and routes;
- data and charts;
- functional information.

Direction:
- information first;
- minimal decoration;
- clear hierarchy;
- print-safe labels;
- same type hierarchy as worksheet pages.

## 2. Shared KeeleSepp treatment

Regardless of source mode:
- large rounded image frame;
- subtle border;
- minimal or no shadow;
- consistent crop behaviour;
- compact caption;
- navy / green / sand / soft blue / warm neutral visual family;
- adult and modern tone.

A photo, editorial illustration and infographic may look different in medium while still looking like one textbook because the framing, colour discipline, typography and didactic purpose stay consistent.

### Block page system (2026-11-02)

Every block of a sheet in the house theme Klassika follows one system (`engine/sheet.css`, section „Textbook page
system”, tokens `--tb-*`): navy ink on white, light grey rules, **one lime accent** that marks where the eye goes —
the task number, the „Märka!” box and „Vihje” rule, the bar under a text heading or reading title, the word-bank tray,
the caption edge, the exam-part title. Task head = number + title in small caps + italic instruction under it, then a
rule. Inner boxes have a 1 mm radius; cards are square. 4 mm between blocks, 3 mm under a task head. A new block uses
these tokens and classes instead of its own colours.

### House theme „Rahulik” (2026-12-21)

Since 2026-12-21 every sheet without its own theme is drawn in **Rahulik** (owner's direction B „Rahulik äpp”,
mockup `printimiseks/leht-moodne/index.html` column B; `engine/look.js` `DEFAULT_THEME`, CSS
`engine/themeRahulik.css`). Tokens, type sizes by level, print and phone rules and the acceptance checklist are in
`docs/DESIGN_SYSTEM.md` (normative). In short: Geist; light grey page on screen, white on paper; one level of white
cards (1 px `#ECECF0`, ~13 px radius, no shadow); black rounded number square + sentence-case title + grey instruction;
pale-blue level pill; „Märka!” / tip = tinted card `#F2F5FF`, never pastel yellow; grey word chips, white draggable
keys, underlined answer fields; brand blue only for accents, focus and the learner's answers. Moodne (below), Klassika
and the other themes stay selectable; the compiled Õpik book keeps Klassika for now.

### Former house theme „Moodne” (2026-12-03, selectable)

From 2026-12-03 to 2026-12-20 a sheet without its own theme was drawn in **Moodne** (`engine/look.js` `DEFAULT_THEME`,
`engine/sheet.css` section `.ws-root.theme-moodne`, phone column in `sheetFlow.css`); Klassika, Õpik (vana) and the
other themes stay selectable in the inspector, and the Õpik book keeps Klassika. Approved mockup:
`docs/review/maket-rabochij-list-zhurnal.html`. Site palette only: blue #3859FF, deep blue #2A3FC0, soft blue #EEF1FF,
cream #FFF7EC, ink #1C1C1E. Page white like paper (also in dark mode); title centred in capitals with a blue subtitle;
task head = blue numbered circle + uppercase blue title + short grey instruction; models / Märka / Vihje in soft blue
boxes, reading texts in cream; word bank as soft-blue pills; tables with a soft-blue header; picture tiles rounded with
a caption; photos rounded. Optional display-only meta `lesson` and `minutes` show „Tund N · 🕐 N min” under the
title when a sheet has them (no stored content changes). Works in one and two columns; the phone column is one column.

## 3. Every image needs a learning job

No decorative image-only blocks.

Every image must support at least one action:
- describe;
- compare;
- infer;
- choose;
- sequence;
- plan;
- explain;
- mediate;
- argue;
- solve a problem.

Bad:
> generic bus photo beside a transport text.

Good:
> bus-stop scene with timetable, delayed bus and three travellers; learner must infer the problem, choose an action and explain it.

## 4. Visual progression by level

### A2
Prefer:
- clear literal situations;
- one action;
- simple functional documents;
- obvious visual relationships.

Avoid:
- dense visual information;
- irony that is required for task success.

### B1
Add:
- multiple details;
- cause/effect;
- competing options;
- practical problem situations.

### B2
Add:
- visual argument;
- graph/data reading;
- conflicting sources;
- ambiguity;
- social/professional situations.

### C1
Add:
- complex infographics;
- source comparison;
- editorial/cartoon interpretation;
- nuance, stance and implicit meaning;
- professional and academic visual material.

## 5. Reuse and continuity

Within one module:
- recurring characters or locations may return;
- the same visual source may be revisited with a harder task;
- visual repetition should support lexical/grammar recycling.

Do not repeat the exact same page composition mechanically.

## 6. Õpik is the existing textbook surface

KeeleSepp already has the textbook assembler at:

`/library/worksheets/book`

This remains the textbook output surface.

It already:
- selects structured worksheets;
- orders them;
- creates a cover;
- creates a table of contents with page numbers;
- renders worksheet pages with running book page numbers;
- exports through PDF / print;
- keeps worksheets as the single source, so edits flow into the assembled book.

The A2→C1 textbook project must **extend this existing Õpik feature**, not create a separate book application.

## 7. Planned Õpik evolution

The existing book assembler should gradually gain:

1. curriculum / level / module filters;
2. one-click add whole module;
3. phase selection:
   - Student Book: Avasta + selected Kasuta;
   - Workbook: Harjuta + writing/retrieval;
   - Complete: all three phases;
4. module opener pages;
5. Korda / Kontroll / Projekt pages;
6. visual-style metadata and QA;
7. optional Teacher Book projection;
8. automatic contents grouping by module;
9. cover preset per level while staying in one KeeleSepp family.

The underlying worksheet documents remain authoritative.

Done (2026-11-02, `agent/textbook-book-structure`): 1, 4, 8, 9 and part of 5 — one course per book; cover with
„A2 → B1”; contents by module; per module an opener (goal, lessons with „Ma …” goals, key words), lesson heads over the
first sheet of each lesson, the 4th sheet „Õpik”, a word page „Sõnad” and a review page „Korda” (goal checklist,
language focus, word self-check). Built only from existing data (`bookProgram.js` `assembleTextbook`,
`BookPages.jsx`, words from `vocabulary/lessonWords`, goals from the course `lessonGoals.js`). All sheets are drawn in
the house theme „Klassika” with the lime accent; every page carries the book running head and footer. Kontroll and
Projekt pages wait for their content.

## 8. Visual QA gate

Before a module is accepted into a textbook:
- no low-resolution visual;
- no visible watermark;
- no unrelated decorative image;
- no mixed random illustration style;
- no childish clipart;
- visual has a language-learning purpose;
- captions/labels print clearly;
- page remains balanced with no large accidental empty zone;
- recurring visuals are stylistically consistent.

### Ajakirja plokid (2026-12-04, `engine/blocks/magazine.jsx`)
Omaniku Miro näidistest: **E-kiri (aken)** `email` (Saaja / Teema / tekst / „Saada”, sõnaloendur; teema võib kirjutada õpilane), **Ankeet** `ankeet` (väljad reahaaval, jooned ühes veerus), **Kokkuvõte (näod)** `summary` (N rida + 🙂 😐 🙁, tuju läheb tõendiks `evidence.mood`), **Kirja osad** `letterparts` (lõik + valik osade pangast, hinnatakse). **Rollikaardid** said valikulise kolmanda rolli (`roleC`, `phrasesC`). Kitsas kaardis (≤120 mm) lähevad rollid, näod ja kirja osad üksteise alla. Avatud plokke ei hinnata.

### Kontrolltöö punktid (2026-12-04, `engine/points.js`)
Ülesandel võib olla `block.points` (Inspector „Punktid”). Lehel: ülesande pealkirja kõrval „___ / N p”, pealkirja all „Kokku ____ / summa p” (koma: 12,5). Õpetaja ülevaatusel täidab süsteem automaatselt hinnatud ülesannete punktid (õigete osakaal, ümardus 0,5); avatud ülesanded (kirjutamine, kõne, e-kiri…) jäävad õpetajale: „Kokku 42 + ? / 100 p”. Hinne ja salvestatud tulemus (`checkDocument`) ei muutu.

