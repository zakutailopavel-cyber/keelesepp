# Design tokens (CRM, `crm-v2`)

All tokens live in **one** `:root` block at the top of `crm-v2/src/styles/index.css`.
Feature CSS should use these variables instead of raw hex / px values. Do not add a second `:root` block
for colours; component-local variables (e.g. `--lr-pad`, `--st-shadow`) are fine in their own scope.

## Tokens

| Group | Tokens | Notes |
|---|---|---|
| Colour | `--navy` `#132238`, `--navy-soft` `#1d314d`, `--green` `#087e6b`, `--green-dark` `#056454`, `--green-soft` `#e8f6f2`, `--amber` `#e7a93f`, `--ink` `#17253a`, `--muted` `#627087`, `--surface` `#fff`, `--surface-soft` `#f6f8fb`, `--border` `#dfe5ec`, `--danger` `#b42318` | `--green` is the only brand green. The old green `#226b5a` is gone. |
| Colour, added for dark (light value = the literal it replaced) | `--app-bg` `#f4f6f8`, `--surface-alt` `#f8fafc`, grey scale `--gray-50/100/200/300/400/500/600/700/900` (`#f9fafb` `#f2f4f7` `#eaecf0` `#d0d5dd` `#98a2b3` `#667085` `#475467` `#344054` `#101828`), `--border-cool` `#e4e7ec`, `--border-faint` `#eef0f3`, text twins `--green-text` `--navy-text` `--danger-text`, status `--success-text/-soft`, `--warning-text/-soft`, `--danger-soft`, `--info-text` | `--green` / `--navy` / `--danger` are **fills** (keep white text readable, same in dark); as a text colour use the `*-text` twin (lighter in dark). Grey tokens 50–300 are backgrounds/borders, 400–900 are text. |
| Tints | `color-mix(in srgb, var(--green) 25%, transparent)` | Use `color-mix` for alpha tints of a token instead of a hand-written `rgba()`. |
| Radius | `--radius-sm` 8px, `--radius-md` 10px, `--radius-lg` 12px, `--radius-xl` 16px, `--radius-pill` 999px | The five most used values (≈ 210 × 12px, 182 × 10px, 149 × 999px, 120 × 8px, 57 × 16px). |
| Elevation | `--shadow-sm`, `--shadow-md`, `--shadow-lg` (`--shadow` = `--shadow-lg`) | `--shadow-md` is new; `--shadow-sm` / `--shadow` keep their old values. |
| Spacing | `--space-1..6` = 4 / 8 / 12 / 16 / 24 / 32 px | For new code. |
| Interaction | `--focus-ring`, `--ease-out` | From „Polish 1” (#1133). |

## Scoped palettes (careful)

- `availabilityPoll.css` (`.poll-page`, `.poll-grid`) defines its own `--ink`, `--muted`, `--g`, `--line`, `--bg`.
  Inside that scope `var(--ink)` / `var(--muted)` are **not** the app values, so literal `#17253a` / `#627087`
  were deliberately not swapped for variables anywhere in pass 1.
- `var()` does not work inside `url("data:image/svg+xml,…")`; keep literal colours there.

## Pass 1 (agent/design-tokens-1, 2026-11-09)

- Merged the two `:root` blocks (and the Polish 1 one) into one; the effective (second-block) values were kept, so nothing changed visually.
- Old green → current green (the only visual change): 9 spots in `index.css`, `fieldHelp.css`, `lessonRecording.css`
  (focus outlines of buttons/inputs/textarea/field help, teacher/conversation avatar gradient, visual worksheet control border).
- 1:1 swaps of `#087e6b`, `#056454`, `#e8f6f2`, `#132238`, `#dfe5ec`, `#f6f8fb` for their variables in feature CSS
  (101 replacements, 15 files). `availabilityPoll.css`, `:root` and `url()` strings were skipped.

## Pass 2 (agent/design-tokens-2, 2026-11-09) — radius and shadow, no visual change

Scope: every `crm-v2/src/**/*.css` except `features/worksheet-generator/`, `features/worksheet-studio/` (sheet / print
styles, checked by the CI `sheet-layout` job) and anything textbook. Only `border-radius` / `border-*-radius`
declarations were touched; the `:root` block and component-local custom properties (`--tb-r`, `--radius`, …) were not.

- **643 radius values in 92 files** → `var(--radius-*)`:
  - exact: 183 × 12px → `lg`, 144 × 10px → `md`, 125 × 999px → `pill`, 74 × 8px → `sm`, 57 × 16px → `xl` (583);
  - ±1px: 19 × 13px → `lg`, 17 × 15px → `xl`, 8 × 7px → `sm`, 3 × 17px → `xl` (47);
  - 13 × 99px → `pill` (all are progress bars / chips under 20px tall, so 99px and 999px draw the same).
  - Multi-corner values are swapped per corner (`var(--radius-lg) var(--radius-lg) 0 0`); values with `/` or `calc()` were skipped.
- **1 shadow** → token: `studentHome.css` `.sh-pet:hover` `0 8px 22px rgba(16,35,57,.08)` → `var(--shadow-md)` (2px blur difference).
- All CSS is loaded after `styles/index.css` (`main.jsx`, the lab entries), so the variables always resolve. No scope redefines `--radius-*`.

Left on purpose (not equal and not ±1px from a step):

- radius: 14px (122, two px from 12 and 16 — needs a screen-by-screen choice), 9px (44) and 11px (26) (exactly between two
  steps), 50% (51, circles), 18/20/22/24/30px (cards and hero blocks), 2–6px (small chips, inputs), `0`, `inherit`.
- shadows: no other hand-written `box-shadow` has the colour and geometry of a token. They use other colours
  (`rgba(15,23,42,…)`, `rgba(16,47,66,…)`, `rgba(36,41,74,…)`, green/amber glows), other offsets, or are focus rings and
  borders-as-shadow. Folding them is a visible change and belongs in a reviewed design pass.

## Next passes

1. Radius: decide 14px (→ 12 or 16) and 9 / 11px per screen; consider `--radius-2xl` 20px for cards.
2. Shadows: pick the 3–4 hand-written shadow families (menus/popovers, cards hover, toasts, modals) and either map them to `--shadow-sm/md/lg` with a visual check or add named tokens.
3. Colour: `rgba(8,126,107,x)` → `color-mix(in srgb, var(--green) x%, transparent)`; `#b42318` → `var(--danger)`; `#17253a` / `#627087` → `--ink` / `--muted` outside the poll scope; greys and tints (`#f1faf7`, `#0b5c4d`, …) into named tokens.
4. ~~Dark mode~~ — done, see „Dark theme” below.

## Dark theme (agent/dark-theme, 2026-11-09)

**Switch.** „Teema: Hele / Tume / Süsteem” — the round button beside „Logi välja” in the side menu (`components/layout/ThemeMenu.jsx`,
`app/theme.js`). Default „Süsteem” (follows `prefers-color-scheme`). Saved in localStorage per user (`keelesepp.theme.<uid>`)
and as the device's last choice (`keelesepp.theme`); `public/theme-boot.js` (loaded in the `<head>` of `index.html` and `ajad.html`)
puts `data-theme="light|dark|system"` on `<html>` before the first paint, so there is no white flash. It is a file, not an inline
script, because the site CSP (`vercel.json`) allows only `script-src 'self'`. In the admin's preview the choice stays the admin's own.

**CSS.** In `styles/index.css` right after `:root`:
`@media screen { @supports (color: light-dark(#000,#fff)) { :root[data-theme="dark"] {…} } }` and the same under
`@media screen and (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`. Both set `color-scheme: dark` and the dark
token values. Consequences: **printouts are always light** (`screen` only), and a browser without `light-dark()` (Safari < 17.5,
Chrome < 123) stays fully light — the menu button is hidden there (`themeSupported()`).

**Feature CSS** (≈ 90 files) was converted by `scripts/dark_theme_colors.py` (property-aware, idempotent):
- a literal equal to a token's light value in the right kind of property → `var(--token)` (≈ 1 300; `color: var(--green)` → `var(--green-text)` etc., ≈ 140);
- any other light background / border / dark text → `prop: #hex; prop: light-dark(#hex, <dark>)` (≈ 1 340). The first line is the
  old-browser fallback. Dark values are computed in OKLCH: light backgrounds → dark surfaces of the same hue (white = card `#1c2127`,
  paler = slightly darker), light borders → `L≈.30–.39`, dark text → light text of the same hue (`L = .985 − .4·L`), saturated fills
  (buttons, badges, navy sidebar, amber) stay as they are; a block that paints such a fill keeps its text colour too. Light veils /
  dark shadows stay. SVG `fill` of chart labels follows the text rule.
- **Light mode is unchanged**: headless before/after screenshots of 8 screens differ only in the new theme button.
- New CSS: use tokens; if a raw colour is really needed, write `prop:#hex;prop:light-dark(#hex,dark)` or run the script on the file.

**Stays light** (`color-scheme: light` + the light token values + dark ink, only inside the dark blocks):
`[data-theme-scope="light"]` (also gets the light page background), `.ws-root` (every worksheet / textbook sheet, in lessons and homework),
`.sb` (the lesson whiteboard and its tools), `.poll-page` (public „Sobivad ajad”). Not converted at all: `worksheet-generator/`,
`worksheet-studio/` (sheet + print, CI `sheet-layout`), `availabilityPoll.css`, `board/board.css`, `board/languageTools.css`, every
`@media print` block, selectors with `.ws-` / `.sb`. Pages wrapped with `data-theme-scope="light"`: the generator pages
(GeneratorCoverage, LessonWorksheetSet, AvastaUpgrade, Module1ThreePhase, CourseProduction, CourseHealth) and ConversionQueue.
The worksheet studio (`.ws-studio`) keeps its own older dark skin, which follows the *system* setting only (unchanged).

**Calendar tones**: `.tone-0…11` get a darker `--tone-soft` in the dark blocks (`L .31`); `--tone-strong` (edge) stays.

**Known gaps**: inline `style={{}}` colours in JSX (a handful; `ArchivedLinkAsk` now uses `--warning-soft`), feature-local colour
variables other than the calendar tones (e.g. pet `--outline`), and pages not looked at (live classroom room, library, accounting,
pet) were converted by the same rule but not checked by eye.

## Brand step 2: live room and dark theme (agent/brand-live-dark, 2026-12-03)

- Dark token values are neutral now (no navy tint): page `#121214`, card `#1c1c1e`, raised `#202023`/`#26262a`, borders `#2e2f35`,
  ink `#ececf0`, muted `#9b9ea8`, accent text `#8fa2ff`, accent soft `#1b2140`; `--navy` as a fill = `#3a3b42` in dark.
- In dark the main button (`.button--primary`) is white with dark text; the side menu is `#0e0e10`. Light-scope pages keep the light look.
- The light-scope token set (`[data-theme-scope="light"]`, `.ws-root`, `.sb`, `.poll-page`) now uses the blue / black / white light palette.
- Board chrome (`board/board.css`): colours via `--sbc-*` variables on `:root` (some menus are portalled out of `.sb`): bars, tabs, dock,
  zoom bar, menus follow the dark theme; active tool / tab / page = soft blue (`--sbc-active-*`). The sheet itself stays paper-white,
  the grey around a worksheet turns `#161618` in dark. The free board canvas stays light (ink colours are drawn for a light page).
- Live room (`liveRoom.css` and friends): flat page background, 12 px radius bars, neutral video tiles, call buttons black,
  „Lõpeta tund” in the top bar black on one line (`.lr-top .lr-text-btn.is-danger`).

## Charts and metric cards (agent/finance-stripe-dashboard, 2026-11-09)

No new `:root` tokens. `components/charts/charts.css` uses only existing tokens, with component-local variables in the chart
scope: `--chart-line` (= `--green-text`, brighter in dark), `--chart-compare` (= `--gray-400`, dashed), `--chart-grid` (= `--border-faint`),
`--chart-axis` (= `--gray-500`). Colour means state only: delta chips use `--success-*` / `--danger-*` (neutral = `--gray-100/600`),
overdue ageing uses `--danger-text` mixed with `--surface`. Numbers: `font-variant-numeric: tabular-nums`; money via
`components/charts/format.js` („1 234,56 €”) and `MoneyValue` (euro sign smaller and lighter). Hero figures use Manrope.
The uPlot headline chart (canvas) cannot use `var()`: `UPlotComparisonChart.jsx` reads these four variables and `--surface`
with `getComputedStyle` and redraws when `<html data-theme>` or the system scheme changes.

## Polish 2 (agent/ui-polish, 2026-12-03)

One block at the very end of `styles/index.css` („Polish 2”), shared layer only, no page layout changed. Accent stays the
existing teal `--green` (`#087e6b`); no lime.

- **New tokens** (for new code): type scale `--text-xs/sm/md/lg/xl/2xl` (.75 / .875 / 1 / 1.125 / 1.375 / 1.75 rem),
  `--space-7` 48px, `--space-8` 64px, `--radius-2xl` 20px, `--control-h` 44px.
- **Focus**: one 2px ring in `var(--green-text)` (lighter in dark), offset 2px, no extra halo; light ring inside the always-dark side menu.
- **Buttons / icon buttons**: same disabled look for every variant (opacity .5, no hover change, no shadow), busy buttons
  (`aria-busy`) stay readable (.8), danger hover border, icons never shrink.
- **Fields**: `.textarea-field textarea` and the confirm dialog's textarea match inputs (border, radius, surface, hover, focus);
  placeholder `--gray-500` (AA on white and on dark); disabled = `--gray-100` fill; invalid = `--danger-text` border + red focus halo.
  Checkboxes / radios / sliders use `accent-color: var(--green)` instead of the browser blue.
- **Badges**: `.badge--warning` added (18 `<Badge tone="warning">` had no colour); hairline inset edge in the badge's own colour; tabular numbers.
- **Phones (≤ 800px)**: page and top bar side gutters 16px (+ safe area); `.profile-grid` / `.content-grid` children may shrink
  (`minmax(0,1fr)`, `min-width:0`); the closed off-screen side menu has no shadow (it drew a grey band on the left edge).
  ≤ 560px: shared inputs are 16px so iOS Safari does not zoom on focus; modal footer clears the home bar.
  Touch: modal close, top bar and row action icon buttons ≥ 44px.
- Before/after screenshots: `docs/review/ui-polish/` (labs with FAKE data; staff names masked).
