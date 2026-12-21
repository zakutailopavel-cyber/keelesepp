# KeeleSepp design system — sheets and learner UI

Normative since 2026-12-21 (owner chose direction B „Rahulik äpp”, a calm Notion / Linear-like page; reference mockup
`printimiseks/leht-moodne/index.html`, column B). Every worksheet, Õpik sheet, live-lesson sheet and every new learner
screen follows this file. Code: `crm-v2/src/features/worksheet-studio/engine/themeRahulik.css` (theme „Rahulik”,
`engine/look.js` `DEFAULT_THEME`), Geist in `crm-v2/public/fonts/geist/` (SIL OFL 1.1, `OFL.txt`).

## 1. Tokens

### Type

One family: **Geist** (fallback Inter, system-ui). Self-hosted, no font request leaves the app; printed / saved PDFs
embed it. Body weight 400, headings 600, instructions 500. No uppercase task titles — sentence case everywhere.

Sizes on paper follow the British Dyslexia Association *Dyslexia Style Guide* (sans-serif, 12–14 pt, line spacing
≈ 1.5; owner 2026-12-21). The A4 page is a 270 mm canvas printed at × 0.7776, so a canvas size is the paper size
÷ 0.7776 (`--rh-fs-base: 15.4pt` on the canvas = 12 pt on paper).

| Level | Screen (phone column) | Print A4 (paper) | Canvas `--rh-fs-base` | Line height |
|---|---|---|---|---|
| Kids (age / school class in `meta.level`) | 20 px | ≈ 15 pt | 19.3 pt | 1.7 |
| A1 | 18 px | ≈ 14 pt | 18 pt | 1.65 |
| A2 | 17 px | ≈ 13 pt | 16.7 pt | 1.6 |
| B1–B2 (and no level) | 16 px | ≈ 12 pt | 15.4 pt | 1.55 |
| C1 | 16 px | ≈ 11.7 pt | 15.1 pt | 1.5 |

The level class comes from `look.js` `levelClass(meta.level)` (`lv-kids`, `lv-a1`, `lv-a2`, `lv-c1`; B1–B2 = base).
Sheet title ≈ 1.95 × body, task title 1.2 × body, instruction = body size at weight 500, captions 0.875 × body; every
size is a calc() of `--rh-fs`, never under 14 px on a phone (`max(14px, …)`), answer fields ≥ 16 px.

**Teksti suurus (per sheet).** `meta.textSize` S / M / L (`engine/textSize.js`): `--rh-fs = --rh-fs-base × --ws-text`,
`.ts-s` .88, `.ts-l` 1.12; **Tavaline (M) = the table above, the size every sheet had before the control** (Väike B1–B2
≈ 10.6 pt on paper, Suur ≈ 13.4 pt). Chosen with „Aa” in the constructor (docs/WORKSHEET_STUDIO_V1.md); the
phone column scales too but keeps the 14 px floor. Rahulik only.

### Colour

| Token | Value | Use |
|---|---|---|
| ink | `#1B1B1F` | headings, task titles, number squares |
| body | `#33333A` | running text |
| secondary | `#6B6B76` | instructions, captions, meta |
| answer line | `#888890` | writing lines, gap underlines, check boxes (3.5:1) |
| border | `#ECECF0` | card borders, rules (decorative) |
| screen background | `#FAFAFA` | page on screen (white in print) |
| card / paper | `#FFFFFF` | cards |
| chip / well | `#F4F4F6` | word chips, picture placeholders, table head |
| brand blue | `#2F55D4` | actions, links, focus, accents, the learner's own answers |
| blue soft / tint | `#EEF2FF` / `#F2F5FF` (border `#E1E7FF`) | level pill / „Märka!” and tip cards |
| correct | `#1F7A4D` + „✓ Õige” | never colour alone |
| wrong | `#B42318` + „× Proovi uuesti” | never colour alone |

Brand colours only: blue, black, white and the greys above. Task titles are black; blue is for actions, links, focus and
accents (a block's chosen accent, the 3 px left edge).

### Geometry

Spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 px. Cards: radius 12–14 px, 1 px border, **no shadow**, padding 16–20 px
(phone 12–16 px). Chips and fields: radius 6–8 px. Number square 24–26 px, radius 8 px. Focus ring 2 px brand blue with
2 px offset. Touch targets ≥ 44 px. Pictures rounded 12–16 px.

## 2. Components

- **Card** — one level only: a task, a text, a vocabulary list is a white card; „Märka!” / tip on its own is a tinted
  card. Inside a card nothing draws a second card: a reading text gets a thin left rule, a tip a thin blue rule, groups
  a top rule. Teacher-chosen background (`look.bg`) = tinted card; accent = 3 px brand left edge.
- **Task head** — black rounded number square · sentence-case title · grey instruction under the title.
- **Three different things** — a word to read: grey chip, no border; a word the learner moves or taps: white key with a
  border and a heavier lower edge (`cursor: grab`); an answer field: an underlined writing place (light grey well on
  screen), never a chip.
- **Level pill** — pale blue pill with the level, can-do line grey beside it, small logo on the right.

## 3. Print (A4)

White paper, no fills and no shadows (chips, wells, tints become white with a thin grey border; „Märka!” gets a dark
left rule), gaps as lines, everything readable in black-and-white. Margins ≈ 12 mm (canvas padding 15.5 / 16 / 12 mm).
Handwriting lines ≈ 9 mm apart on paper (canvas `--rh-ruled: 11.6mm`, kids 14 mm). Print rhythm: 3 mm between rows,
4 mm card padding (canvas). A card never breaks across pages (`break-inside: avoid`); a long list task continues with
its title „(järg)” and never leaves its title alone at the bottom; a side-by-side row that does not fit is placed one
block under the other (`pageSplit.js canStack` `loose`, not for pictures, word strips, video, charts, drawings). Fewer
tasks per page rather than smaller type. Pages (s08 Harjuta / a2-012 Harjuta / a2-005 Avasta / block catalogue):
Moodne 2 / 2 / 4 / 18; Rahulik Tavaline 3 / 3 / 6 / 27, Väike 3 / 2 / 5 / 23, Suur 3 / 3 / 6 / 29 (2026-12-21).

## 4. Phone and tablet

One column, 16 px side padding, no horizontal scroll (checked at 320, 390 and 768 px). Body text never under 14 px; fields
16 px (iOS zoom). The sheet stays light paper even in a dark app shell (`color-scheme: light` on the sheet).

## 5. Acceptance checklist (every sheet / UI change)

- [ ] No uppercase task titles; sentence case.
- [ ] No ad-hoc colours, fonts or radii — only the tokens above.
- [ ] No nested cards, no decorative shadows.
- [ ] What to do is clear within 3 seconds (number, title, one instruction line).
- [ ] Answer fields are visible and distinct from word chips and draggable words.
- [ ] Nothing clipped at 200 % zoom; nothing wider than the screen at 320 px.
- [ ] Keyboard navigation works; focus ring visible.
- [ ] Right / wrong never shown by colour alone.
- [ ] Meaning survives a black-and-white print without fills.
- [ ] Screenshots reviewed (screen, phone 390 px, A4 print) before the PR leaves draft.

## 6. Themes

„Rahulik” is the house theme: every sheet without an explicit `meta.theme` is drawn in it. Moodne, Klassika, Selge,
Ajakiri, Pastell, Lastele, Must-valge and Õpik (vana) stay selectable in the inspector; a sheet that stored one keeps
it. The compiled Õpik book (`BookPage.jsx`, `BOOK_THEME`) still uses Klassika — its cover / contents / opener pages
have their own lime design and need their own Rahulik pass.

## 7. App screens in Rahulik

The same tokens and components hold for staff and learner screens, not only sheets. An app screen defines the
`--rh-*` tokens component-locally (DESIGN_TOKENS.md allows scoped variables), with the app's dark-theme values under
`:root[data-theme="dark"]`, and maps its own older variables onto them.

- **„Profiil” tab of the student card** (2026-12-21, `agent/profiil-rahulik`): tokens on `.kokkuvote` / `.pf-goals` in
  `crm-v2/src/features/learner/profiil.css`; `students/kokkuvote.css` maps the app tokens the shared parts read
  (`--green`, `--border`, `--surface-soft`, `--danger-*`, …) and restyles `Card` / `Button` inside the tab (white card,
  1 px `#ECECF0`, 14 px radius, no shadow; primary = brand blue). Restyled: „Järgmine tund” (goals as rows in one card,
  the goal due today with the 3 px blue edge, side notes as grey wells), level + skill tiles, „Kirjandi areng”
  (already Rahulik), „Sõnavararatas” (`vocabWheel.css`, wheel tones on the brand-blue scale), „Kõne sujuvus”
  (`fluency.css`), „Üleandmiskaart” (`handover.css`, also in the lesson room), „Rohkem” (`brain.css`,
  `studentPicture.css`, `difficultyTrend.css`, `kokkuvote.css`), „Kõne areng” (`speechGrowth.css`).
- **Status colours** only as text on a soft tint: correct / better `#1F7A4D` on `#E7F6EE`, watch `#8A5A00` on
  `#FFF4DC`, wrong / worse `#B42318` on `#FDECEC` (the „Kirjandi areng” values), always with a word or sign.
- **Folds** („Rohkem”, „Sõnavararatas”): closed = one white card row with a chevron; open, the fold draws nothing and
  the cards inside are the cards (no nesting).
- **Selected keys / segmented controls:** grey track, the chosen part a white key (period switch), or a blue tint with
  a 1 px blue inner ring (a chosen mark) — never a saturated fill. The one filled blue button is the main action.
- **Phone (≤ 560 px):** every text ≥ 14 px and every control ≥ 44 px, including the wheel panel, „Täpsemalt” and
  „Rohkem”. The wheel's SVG labels stay chart labels (≈ 9–10 px on screen); on a phone the topics are also keys under
  the wheel (`.vw-topics`, the same choice as a tap on a sector).

