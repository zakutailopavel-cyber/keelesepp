# art-recolor — lime → blue for the lesson art

Owner's decision 2026-11-28: the art style is black · white · **blue** (was lime). This tool recolours the existing
pictures instead of generating them again. Palette and rules: `docs/TEXTBOOK_ART_BIBLE.md` §2.

```
cd tools/art-recolor && npm install        # once: installs sharp (not a dependency of crm-v2)
node recolor.mjs --dry-run                 # list + count; writes nothing
node recolor.mjs --sample 12 --out <dir>   # „было / A / B” files, sample-grid.png, sample-zoom-edges.png
node recolor.mjs --write --variant A       # recolour in place — stage 2, only after the owner's OK
npm test
```

Options: `--variant A|B`, `--root <folder>` (repeatable; default `crm-v2/public/kids-art` and
`crm-v2/public/textbook-art`), `--only <part of path>`, `--pick a.svg,b.webp` (exact sample), `--quality <n>` (WebP,
default 90), `--json` (dry-run).

## What it does

- **SVG**: every hex colour of the lime family is replaced in the text (`#C9F03D` → accent, `#E8F9B0` → blob, the
  shades `#B7E33B`, `#97C459` by the same maths). Nothing else in the file changes.
- **WebP / PNG**: every pixel is read as „how much accent, how much black line” and rebuilt on the blue ramp
  white → blob → accent (`palette.mjs`). Anti-aliased edges stay smooth; black, white and grey come out identical; other
  hues (yellow, green, red, sky blue) are outside the lime gate (hue 50–125°) and are not touched.
- A raster with no lime is not re-encoded. A second run finds no lime and changes nothing.

## Variants

| | accent | blob |
| --- | --- | --- |
| A „насыщенный” | `#175CD3` (the site's `--info-text`) | `#DCE9FF` |
| B „спокойный” | `#5B93EE` | `#E4EEFF` |

## Known limits

- (Stage 2 done 2026-11-28, variant B.) WebP is lossy: `--write` encodes the picture a second time (q90, files ≈ +25 % against the q80 originals).
- Things that were lime because they are green in life (leaves, an apple leaf, a sprout) become blue too.
- Pictures uploaded to Storage or pasted into a sheet by hand are not in the repo and are not touched.
- The lime of the page design (CSS: `--tb-lime`, `--book-lime`, the kids board) is a separate change.
