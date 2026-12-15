# B2 reeglikastid: pidev tekst → read ja sammud (2026-12-14)

Ülesanne: lünkade kaart (PR 1735) — B2 (`b2` = B1→B2) Harjuta „Jaam 3 · Märka” kastid on pidev tekst. Omanik 2026-12-13: „Делай все”.
Haru `agent/b2-reeglid-tabeliks`, roll metoodik. Muudetud ainult `b2/module01.js` … `module18.js` (kõik 18), see kaust ja `PROJECT_STATE.md`; liidest ei muudetud.

## Mis tehtud

- **46 kasti** (kõik B2 nähtavad Märka-kastid ≥ 100 sõna): 6 kasti ≥ 150 sõna, 40 kasti 100–149. Keskmiselt 126 → 76 sõna.
  Pärast: 0 kasti ≥ 100 sõna, suurim 91 (b1b2-049).
- **Vorm**: iga rida = üks reegel kujul `olukord → vorm: näide` (tabelirida ilma tabelita); sihitise kastides (016, 051) ja
  vastuvaidlemise kastis (023) nummerdatud otsustussammud „1. Eitus? → osastav …”; ajateljel (013, 037, 039) üks rida = üks aeg.
  Üks „Kordamine (B1)” rida jääb esimeseks, üks „Vene keeles …” rida viimaseks (L1-rida, mida ruOnly peidab mitte-vene õppijalt).
- **Sisu ei kadunud**: tekstitsitaadid („Artiklist: …”, „Saatest: …”) ja kõrvalmärkused (nt „Reklaami väitel olevat … on topelt”)
  läksid **õpetaja märkusesse** (`data.teacher`, lõpus „Kastist välja (ütle suuliselt): …”). Õpetaja märkust õppija ei näe.
  b1b2-002-l märkust ei olnud — kast on nüüd `teach(…)` sees.
- Rõhutatud vormid (`**…**`) on samad või nende alamhulk → G15 (vormiülesanne katab ≥ 60 %) jääb rohelisena.

## Miks mitte päris tabel

`notice`-plokk joonistab ainult tekstiridu (`worksheet-studio/engine/blocks/content.jsx`, `Md` = paks/kald), tabelit ega skeemi
sees ei ole. Eraldi tabeli- või skeemiplokk (`B.table`, `B.diagram`) teeks Harjuta lehele 5. ploki — v5 lubab ≤ 4 (G1) —
ja on „ülesanne” (task: true), mitte reegel. Päris tabeli jaoks on vaja **liidese muudatust** (arendaja + makett + omaniku OK):
nt `notice` rida `a | b | c` → tabelirida, või lünkade kaardi p 5.1 „skeemi pisipilt reeglikasti kõrval”. Praegune ridade kuju
on selleks valmis: iga rida on juba „veerg → veerg: näide”.

## Ekraanipildid (sheet lab, 1200 px, ainult kast)

| Tund | Enne | Pärast |
|---|---|---|
| b1b2-032 kaudne kõneviis | `enne-b1b2-032.png` | `parast-b1b2-032.png` |
| b1b2-033 tingiv minevik | `enne-b1b2-033.png` | `parast-b1b2-033.png` |
| b1b2-039 enneminevik | `enne-b1b2-039.png` | `parast-b1b2-039.png` |

Skript: `shot.mjs` (käivita `e2e/` kaustast, vite dev pordil 5297).

## Kontrollid

- `node tools/course-audit/method-v6.mjs --course b2 --module N` (N = 1…18): enne 0, pärast 0 igas moodulis (baseline 0).
- `node tools/course-audit/method-v5.mjs --course b2`: enne 0, pärast 0.
- `cd crm-v2 && npx vitest run src/features/worksheet-generator` → 94 faili läbi / 1 vahele, 2041 testi läbi / 13 vahele.

## Sõnad enne → pärast (nähtav kast, ilma pealkirjata)

| Tund | Moodul | Kast | Enne | Pärast |
|---|---|---|---|---|
| b1b2-032 | 07 | Märka: kes seda ütleb ja kui kindel see on? | 189 | 79 |
| b1b2-033 | 07 | Märka: mis oleks olnud, kui …? | 166 | 82 |
| b1b2-027 | 06 | Märka: kuidas leping räägib? | 164 | 89 |
| b1b2-039 | 08 | Märka: mis juhtus enne mida? | 160 | 85 |
| b1b2-031 | 07 | Märka: millest see sõltub? | 155 | 74 |
| b1b2-026 | 06 | Märka: kellena? milleks? | 152 | 76 |
| b1b2-028 | 06 | Märka: kuidas öelda fakt ilma süüdistuseta? | 149 | 77 |
| b1b2-034 | 07 | Märka: kuidas räägib ametlik tekst? | 148 | 74 |
| b1b2-017 | 04 | Märka: kuidas kirjutab ametlik teade? | 148 | 86 |
| b1b2-022 | 05 | Märka: kuidas arutluse lõik koos püsib? | 147 | 80 |
| b1b2-029 | 06 | Märka: kuidas plaan räägib? | 144 | 85 |
| b1b2-037 | 08 | Märka: mis tehti ja mis oli juba tehtud? | 143 | 75 |
| b1b2-014 | 03 | Märka: mida oleks pidanud tegema? | 139 | 88 |
| b1b2-013 | 03 | Märka: mis oli selleks ajaks juba juhtunud? | 138 | 85 |
| b1b2-049 | 10 | Märka: kuidas pakkuda nii, et teine kuulab? | 132 | 91 |
| b1b2-021 | 05 | Märka: kust ma tean ja kui kindel ma olen? | 131 | 79 |
| b1b2-051 | 11 | Märka: tühistasin tellimuse — ei tühistanud tellimust | 130 | 88 |
| b1b2-024 | 05 | Märka: kuidas võrrelda täpselt? | 130 | 82 |
| b1b2-008 | 02 | Märka: põhjus ja tagajärg ametlikus kirjas | 130 | 83 |
| b1b2-023 | 05 | Märka: kuidas tunnistada ja siiski vastu vaielda? | 126 | 78 |
| b1b2-009 | 02 | Märka: kui …, juhul kui, kui oleks … | 125 | 83 |
| b1b2-036 | 08 | Märka: mis tähendab, et …; mille järel … | 120 | 60 |
| b1b2-016 | 04 | Märka: sihitis ametlikus tekstis | 120 | 76 |
| b1b2-038 | 08 | Märka: kui kindlalt ma seda ütlen? | 119 | 74 |
| b1b2-012 | 03 | Märka: kogemus on argument | 118 | 79 |
| b1b2-082 | 17 | Märka: ametlik kiri ja viisakas palve. | 116 | 85 |
| b1b2-048 | 10 | Märka: ta ütles, et …; ta palus, et … | 116 | 79 |
| b1b2-047 | 10 | Märka: pettusin temas, solvus minu peale, ei vastanudki | 116 | 76 |
| b1b2-087 | 18 | Märka: läbirääkimise sammud ja tingiv kõneviis. | 111 | 85 |
| b1b2-058 | 12 | Märka: pilt avaldati, väidet ei ole kinnitatud | 111 | 70 |
| b1b2-052 | 11 | Märka: kehtiv pakkumine, allahinnatud jope | 111 | 67 |
| b1b2-043 | 09 | Märka: kuidas kaaluda kahte poolt? | 111 | 60 |
| b1b2-011 | 03 | Märka: kes tegi? — tehti, söödi | 111 | 70 |
| b1b2-064 | 13 | Märka: vaatamata kuumusele | 109 | 63 |
| b1b2-007 | 02 | Märka: kuidas teise sõnu edasi anda? | 109 | 79 |
| b1b2-001 | 01 | Märka: viisakas palve ja register | 108 | 69 |
| b1b2-002 | 01 | Märka: kuidas mõtteid siduda? | 107 | 81 |
| b1b2-086 | 18 | Märka: suulise kõne sillad ja sõnajärg. | 105 | 77 |
| b1b2-044 | 09 | Märka: milleks, et mitte ja mis sellest välja tuleb? | 105 | 71 |
| b1b2-071 | 15 | Märka: väidetavalt suletakse — koguni 50 senti | 103 | 60 |
| b1b2-066 | 14 | Märka: üksi elav ema — valla pakutav teenus | 103 | 72 |
| b1b2-068 | 14 | Märka: seadus nõuab, et taotleja oskaks | 102 | 67 |
| b1b2-076 | 16 | Märka: kuigi kiri peab olema lühike, ei tohi … | 101 | 61 |
| b1b2-042 | 09 | Märka: kuidas nõu anda nii, et keegi ei solvu? | 101 | 67 |
| b1b2-019 | 04 | Märka: kaebuses töötavad kõik kolm koos | 101 | 70 |
| b1b2-077 | 16 | Märka: alles seal said nad aru | 100 | 67 |
