# Grammar rule schemes (board „Järjehoidja → Reegel”)

Source of every scheme PNG in `crm-v2/public/grammar-schemes/`: `schemes.html` (one `<div class="s" data-id="<rule-or-scheme-id>">` per picture).
Render: `cd docs/grammar-schemes && mkdir -p out && node shot.mjs schemes.html` → `out/<data-id>.png`, copy to `crm-v2/public/grammar-schemes/`,
point the rule's `scheme` in `crm-v2/src/features/grammar-rules/catalogue.js` at it. Playwright comes from `e2e/node_modules`.

## Rules (owner OK 2026-12-06, from the metodist + didakt + dizainer review of the first 14 schemes)

Format and reading
1. **1080×1350 (4:5), phone first.** The card shows it ~370 px wide. Title 72 px, main forms ≥ 56 px, labels ≥ 40 px, nothing under 28 px.
2. **One idea per scheme, ≤ 3–4 blocks, read top → bottom:** question → formula/steps (①②, „JAH ↓ / EI ↓”) → 3–4 examples → one sentence → exceptions → error line. No empty bottom third.
3. **Header:** title · blue line with the pupil's question (kus? kelle?) · ONE grey Russian line (what it means / „в · на”).
4. **Error line at the bottom of every scheme:** „✘ ~~kaks raamatud~~ → ✔ kaks raamatut” (+ optional one-line hint). The most frequent real mistake.

Colour code (the same on every scheme)
5. **Blue #1f4fd8 = only the part that changes or is added** (ending, -si-, -m, kõige). Whole words bold black. On dark: #8fb0ff.
6. Light block (#eaf0ff, blue border) = forms; dark block (#0d1b3e) = use in a sentence / the other branch; **dashed = only „Erandid” / „Ei tea?”**. ✔/✘ only for right/wrong.
7. Footer „KeeleSepp · reegel”, never a grade.

Content (metodist)
8. Every form checked in ÕS/Sõnaveeb, not from memory.
9. **„Erand” only if the form breaks the rule of the same scheme** (laste, uute, tegin, tuli are NOT exceptions).
10. The formula must work for all examples on the scheme; a frequent group that breaks it is shown (vana → vanem).
11. Verbs with the pronoun and both forms where they differ: „ma tahtsin · ta tahtis”.
12. Scheme = rule text: same examples and word groups; no look-alike distractor (külastama → lossi next to lossi(sse)). Never use „mitu” as a plural marker (mitu + ainsuse osastav).
13. One scheme for several rules only if they teach the same thing; otherwise its own scheme (kohanimed).
