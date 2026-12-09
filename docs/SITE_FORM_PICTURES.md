# Avaliku saidi broneerimisvormi pildid (www.epkoolitus.ee)

Omanik 2026-12-09: vormi „Broneeri esimene tund” pilt vahetub vastavalt valitud teemale (Eesti keel, Inglise keel,
9. kl eksam, Matemaatika, Lasteklubi).

## Kuidas see töötab

- Pildid: `site-art/form/<fail>.webp`, 960 × 640 (3 : 2), WebP q ≈ 78, **≤ 120 KB**. Allikas on õpiku pilt
  `crm-v2/public/textbook-art/**` (sama stiil: must joon, valge, sinine aktsent), vähendatud `cwebp -q 78 -m 6 -resize 960 0`.
- Kaart `PICS` failis `site-form.js` (võti = vormi kiibi `data-a`): fail + `et` / `ru` alt-tekst. Teema ilma oma pildita
  näitab `default` (vana pilt „õpilane broneerib telefoni teel aja”).
- Lehe HTML-is on algne `src` = lehe eelvalitud kiibi pilt (nt `eksam-9.html` → `eksam9.webp`), et laadimisel ei vilguks.
- Vahetus: `opacity` 200 ms välja (`site.css`, klass `.swap`), uus pilt, 200 ms sisse; `prefers-reduced-motion` → kohe.
- Alt-tekst järgib `<html lang>` (ka lehe sisene ET/RU lüliti ja `ru/lasteklubi.html`).
- Teised pildid laaditakse pärast `load`-sündmust (`requestIdleCallback`), et esimene klõps oleks kohe.

| Kiip | Fail | Allikas | Olek |
|---|---|---|---|
| Eesti keel | `eesti.webp` | `a2-002-harjuta-1` (kaks inimest räägivad: „Mis su nimi on?”) | valmis |
| Inglise keel | `inglise.webp` | Codex pildiloome 2026-12-10 (lähteülesanne 1 allpool) | valmis |
| 9. kl eksam | `eksam9.webp` | `a2-038-kasuta-1` (teismeline lahendab testi õpetajaga) | valmis |
| Matemaatika | `mata.webp` | Codex pildiloome 2026-12-10 (lähteülesanne 2) | valmis |
| Lasteklubi | `lapsed.webp` | Codex pildiloome 2026-12-10 (lähteülesanne 3) | valmis |

## Puuduvate piltide lähteülesanded

Genereerimine: `docs/TEXTBOOK_ART_BIBLE.md` §7 (ChatGPT / Codex sisseehitatud pildiloome, **mitte tasuline API**),
formaat 3 : 2, valge taust, üks sinine aktsent `#5B93EE`, helesinine laik `#E4EEFF`. Ilma lipu-, kaubamärgi- ja
logodeta. Pärast genereerimist: `cwebp -q 78 -m 6 -resize 960 0 in.png -o site-art/form/<fail>.webp`, lisa rida
`PICS`-i (`site-form.js`) ja muuda vastava lehe `<img src>` (`inglise-keel.html`, `matemaatika.html`,
`lasteklubi.html`, `ru/lasteklubi.html`).

1. `inglise.webp` — **Inglise keel.** Täiskasvanud õppija istub laua taga, ees lahtine raamat, mille kaanel „English”;
   õpetaja näitab kaarti. Hõljuvad teemaobjektid: kahekordne buss, teetass, kellatorni siluett (Londoni-laadne, ilma
   liputa). Kõnemull „Hello!”. Aktsent: raamatu kaas.
2. `mata.webp` — **Matemaatika 10–12.** Gümnaasiumiõpilane (16–17, seljakott tooli kõrval) lahendab vihikus ülesannet,
   taga valge tahvel parabooli graafiku, kolmnurga ja valemiga „x² − 5x + 6 = 0”; laual kalkulaator ja joonlaud.
   Aktsent: parabool tahvlil.
3. `lapsed.webp` — **Lasteklubi (11-aastased).** Kolm-neli last ümmarguse laua taga räägivad, käes pildikaardid,
   laual mahl ja õunad (vahepala); õpetaja istub nendega. Kõnemull „Tere!”. Rõõmus, rahulik. Aktsent: pildikaardid.
