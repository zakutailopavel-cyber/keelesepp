# Sorteerimata — materjalid väljaspool kursusi

Omaniku otsus 2026-12-20: kõik tunnid ja materjalid, mida omanik palub **väljaspool kursusi** (kontrolltöö ühele rühmale,
rollimäng, mõistekaart …), ilmuvad Õppevaras: **Eesti keel → tase „Sorteerimata”** (rühm „Muud materjalid”). Omanik
tõstab need hiljem ise õigesse kohta. Liidest ei muudeta: Õppevara rühmitab kirjeid välja `level` järgi
(`crm-v2/src/features/library/libraryModel.js`).

## Kus see on

| Mis | Kus |
|---|---|
| Ehitaja (leht, kirjed, abifunktsioonid) | `crm-v2/src/features/worksheet-generator/admin/sorteerimata/build.js` |
| Register (järjekord = lisamise järjekord) | `…/admin/sorteerimata/index.js` → `SORTEERIMATA`, `SORTEERIMATA_RECORDS`, `SORTEERIMATA_SHEETS` |
| Üks materjal = üks fail | `…/admin/sorteerimata/<nimi>.js` (nt `kontrolltooKohakaanded.js`) |
| Test | `…/admin/sorteerimata/sorteerimata.test.js` |
| Eelvaade ilma andmebaasita | `crm-v2/sheet-lab.html?set=course:<id>:<discover\|practice\|transfer>`; pildid: `node tools/v7-review/review.mjs <id> --phases discover,practice --out <kaust>` |
| Avaldamine (omaniku masinas, väljaspool repot) | `~/.keelesepp-helpers/sorteerimata-publish.sh` + `zz-sorteerimata-dump.test.js` |

## Andmeleping

- **Kirje** `curriculumLessons/{id}`: `type: 'lesson'`, `subject: 'Eesti keel'`, `level: 'Sorteerimata'`, `levelStage` =
  päris tase (A2–B1, B1, B2 …), `title` (tase pealkirjas: „Nimi · TASE · teema”), `description`, `goal`, `order`,
  `lessonTypeLabel`, `contactMinutes`, `sorteerimataAdded`, `tags: ['sorteerimata']`. Ilma `curriculumId` ja
  `roadmapManaged`-ita: kirje ei kuulu ühtegi kursusesse ega õppekavasse ja kedagi ei määrata.
- **id** algab `srt-` ja on slug (`srt-maffia-rollimang-b2`), mitte number — paralleelsed agendid ei kattu. Avaldatud id-d
  ei muudeta ega kustutata.
- **Lehed**: 1–3 lehte, faasid `discover` (slot 1), `practice` (2), `transfer` (3); igal oma silt (`1 Kontrolltöö`,
  `2 Õpetajale · teooria` …). Leht on tavaline Worksheet Studio dokument (`keelesepp.worksheet/2`) tavaliste plokkidega —
  konstruktoris muudetav nagu iga teine leht.
- **Vastused** on plokkide oma vastuseväljades (`[vastus|variant]`, `*valik`, `rows[].answer`); õpetaja märkused
  `data.teacher` (näha „Õpetaja võtmes”), hindamine `meta.teacherPage` (paneel „Õpetaja leht”, ainult personalile).
  Õpilase koopia (`engine/learnerSheet.js`) ei kanna kumbagi — test kontrollib.
- Eraldi **„teacher only” plokki mootoris ei ole**. Õpetaja teooria / mängu plaan on eraldi leht, mille silt algab
  „Õpetajale” — seda ei saadeta õpilasele, kui õpetaja ise ei saada.
- Testiülesande punktid: `block.points` (lehel „__ / N p”, pealkirjas „Kokku __ / N p”). Uus prinditud lehekülg:
  `block.pageBreakBefore` (`newPage()`).

## Uus materjal 5 minutiga

1. Värske haru `origin/main`-ist (`agent/<nimi>`).
2. Kopeeri lähim näidis: test → `kontrolltooKohakaanded.js`, harjutused → `raskemadKohakaanded.js`, mäng / õpetaja leht →
   `maffiaB2.js`. Muuda `id` (`srt-<slug>`), `title` (tase sisse), `level`, `added`, `description`, `goal`, `sheets`.
3. Plokid: `B.*` (`course/blocks.js`: `gaps`, `choice`, `formtext`, `errorfix`, `translation`, `writing`, `phrasebank`,
   `vocab` …) ja `build.js` abid: `box` (märkuste kast, read), `heading`, `readTable` (lugemistabel, tühja lahtrit ei tohi
   olla — kirjuta „—”), `note` (õpetaja märkus võtmes), `points`, `keepOrder` (valikud paberi järjekorras), `finish`
   (avatud lause lõpetamine), `newPage`. Plokkide id-d: lühike eesliide + number (`srt-kk-1`), kogu kaustas unikaalsed.
   `phrasebank` näitab lihtteksti (ilma `*` / `**` märkideta).
4. Lisa rida `index.js` `SORTEERIMATA` loendi lõppu.
5. `cd crm-v2 && npx vitest run src/features/worksheet-generator/admin/sorteerimata` ja eelvaade sheet-labis / `review.mjs`.
6. Draft-PR. Pärast ühendamist omanik: `~/.keelesepp-helpers/sorteerimata-publish.sh` (dry-run), siis
   `APPLY=1 ~/.keelesepp-helpers/sorteerimata-publish.sh` (loob puuduvad kirjed, avaldab muutunud lehed, kontrollib).

## Avaldamine

Skript võtab `origin/main`-i (`/Users/pavel/keelesepp-biz`, detached), teeb vitestiga dumpi (`records`, `sheets`), siis
`ped-records-create.cjs` (ainult loob, olemasolevat kirjet ei puuduta) ja `publish-b1.cjs` (leht avaldatakse ainult siis,
kui plokid erinevad; `worksheetVersions` saab versiooni). Ilma `APPLY=1`-ta ainult loeb. `REF=origin/agent/x` lubab
dry-runi enne ühendamist; `APPLY=1` ainult `origin/main`-ist.

## Materjalid

| Lisatud | id | Pealkiri | Lehed |
|---|---|---|---|
| 2026-12-20 | `srt-kontrolltoo-kohakaanded-ma-da` | Kontrolltöö · A2–B1 · kus/kuhu/kust ja ma/da | 1 Kontrolltöö (50 p) · 2 Õpetajale · teooria |
| 2026-12-20 | `srt-raskemad-kohakaanded-ma-da` | Raskemad ülesanded · B1 · kus/kuhu/kust ja ma/da | 1 Raskemad ülesanded (60 p võtmes) |
| 2026-12-20 | `srt-maffia-rollimang-b2` | Maffia · B2 · rollimäng (paberil) | 1 Mängijale · 2 Õpetajale (plaan, reeglid, rollikaardid, öö lood) |
| 2026-12-20 | `srt-mottekaart-<tase>-<teema>` × 30 | Mõttekaart · A1…B2 · <teema> (`mottekaardid.js`, `docs/MOTTEKAARDID.md`) | 1 Kaart · 2 Täida ise |
| 2026-12-20 | `srt-kaanded-5kl-emakeel` | Käänded · 5. klass emakeel | 1 Käänded (5 ülesannet, vastused võtmes) · 2 Õpetajale · tunni plaan |
| 2026-12-20 | `srt-silbitamine-algustaht-5kl-emakeel` | Silbitamine ja algustäht · 5. klass emakeel | 1 Silbitamine ja algustäht (7 ülesannet, 2 A4, vastused võtmes) |
| 2026-12-20 | `srt-grammatika-b1-koond` | Grammatika kordamine · B1 · kõik 16 teemat ühel lehel | 2 Grammatika kordamine (17 ülesannet: üks iga B1 grammatikateema kohta + vigade parandus + kirjutamine, vastused võtmes) |
| 2026-12-21 | `srt-kirjand-plaan-ajaga-9kl` | Kirjand plaani järgi ja ajaga · 9. klass emakeel | 1 Kirjand plaani järgi (vigade parandus, sõnajärg ja koma, lausete mitmekesisus, üks lõik, plaan, kirjand 40 min ≥ 200 sõna + enesekontroll; vastused ja näidisvastused võtmes) · 2 Õpetajale · tunni plaan ja hindamine (60 min, eksami hindamistabel 40 p, eesmärgid) |

Paberi lähtefailid on omaniku masinas (`printimiseks/…`, väljaspool repot). Kohandused paberist: rühma nimi ja kuupäev
jäeti Maffiast välja; viited „leht 2 / leht 4” → „Mängijale” / „allpool”; vigade paranduse ülesandes juhis „Kui lause on
õige, kirjuta see uuesti või „õige””; testi päisesse rida „Nimi / Kuupäev”.
