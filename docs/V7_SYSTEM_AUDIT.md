# V7 süsteemi audit (2026-12-17)

Võrdlus: omaniku „KeeleSepp V7 Methodology Visual Standard” (peatükid 02–05, 09, 11, 12) ja „KeeleSepp Pedagogy” ↔
kood `main` seisuga 69e142e (+ avatud PR 1774). Iga lõhe: kus, risk, kes parandab. Tööjärjekord autorile:
`V7_LESSON_PLAYBOOK.md`.

Kes: **UI** = liidese / arhitektuuri agent (Claude), **sisu** = tunni autor, **omanik** = otsus.

| # | Lõhe | Kus | Risk | Kes |
|---|---|---|---|---|
| 1 | **Otsuse ülekanne ei ole automaatne** — `decision.carry` on silt; järgmine tund ei näita õpilase eelmist valikut | `engine/blocks/v7.jsx`, assignment-andmed | kõrge: V7 tuum („õppija on kangelane”) sõltub õpilase mälust ja paberist | omanik (otsus) → UI |
| 2 | **Telefonis väike tekst**: kaardi sildid ~6 px (SVG `viewBox` 0–100 kahandab), abitekstid 10–11 px („Ava ainult siis …”, „Sõnumid”, „Tekst avaneb pärast kuulamist.”); standard: põhitekst ≥ 16 px, abitekst 14–16 px | `v7.jsx` (`routemap`, `hints`, `chat`) + CSS | kõrge: kaarti ei saa telefonis lugeda | UI (pärast PR 1774 ühendamist, sest see muudab `v7.jsx`-i) |
| 3 | **Peaaegu tühjad A4 leheküljed** (005 Vali lk 2: 13 % ridadest) | trükipaigutus, `printSteps` | keskmine: raisatud paber, õpetaja arvab, et leht on pooleli | UI (paigutus) + sisu (plokkide laius) |
| 4 | **Uudise tekst ja häälsõnumite tekstid on õpilase koopias andmetena alles** (peidetud ainult liideses; `learnerSheet.js` hoiab `twist`, `chat` terviklikult) | `engine/learnerSheet.js` | madal–keskmine: arendajatööriistadega loetav; ei ole vastuste võti, aga uudise „üllatus” kaob | UI |
| 5 | **V7 väravad kontrollivad ainult id lõppu ja esimest leidu** (Astra) | `course.test.js` (PR 1774) | keskmine: teine uudis / riba vales kohas jääb märkamata | UI + sisu |
| 6 | **Võtmed on käsitsi kirjutatud** (moodulid 1–3) | `b1v7/module0*.js` | keskmine: üks haru arvutamata (vt LESSONS_LEARNED 13) | sisu: uued tunnid `v7Keys.js`-iga; vanad ümber, kui neid nagunii parandatakse |
| 7 | **Dokumendid olid omavahel vastuolus** (V7_PILOT „ainult üks näidistund, Õppevara omaniku loaga”, PILOT_PACK / PILOT_RUN „kaart B ainult paberil”, standardi roheline palett vs saidi sinine) | `docs/V7_*.md` | keskmine: uus autor teeb vale asja | lahendatud selles PR-is (märgitud „AEGUNUD”, PLAYBOOK = sissepääs) |
| 8 | **Avaldamise skriptid on omaniku masinas, mitte repos** (`publish-b1-meta.cjs`, `v7-lessons-create*.cjs`, `zz-dump.test.js`) | `~/.keelesepp-helpers/` | keskmine: teine agent ei saa avaldada ega kontrollida | UI: tõsta repo `tools/course-publish-v7/` (ilma võtmeteta) |
| 9 | **Õpilase kabinetis „Järgmine samm” ei tule V7 otsusest** (standard pt 11) | `StudentDashboardPage`, `nextStep.js` | madal (piloot käib õpetajaga) | UI pärast piloodi esimest nädalat |
| 10 | **Hetk / vaatlus V7 kriteeriumide järgi** (0/1/2 + „pole andmeid”) ei jõua õpilase profiili | `learnerObservations`, `criteria` | madal–keskmine: piloodi tulemust ei saa võrrelda | UI + omanik (mida näidata perele) |
| 11 | **Mustvalge trükk**: värviline toon (uudis, märka) kannab tähendust ilma tekstita? | CSS print | madal | UI kontroll `review.mjs` piltidega |
| 12 | **Klaviatuur / 200 % suurendus / ekraanilugeja** V7 plokkides kontrollimata | `v7.jsx` | madal | UI |

## Mis on korras (kontrollitud)

- Rollikaardid: õpilase koopias ainult oma kaart (`engine/roleCards.js`, `learnerSheet.js` `infogap`), õpetaja valib A / B / Mõlemad.
- Häälsõnumi tekst „Näita teksti” taga ekraanil, paberil ei trükita (`v7.test.jsx`); `review.mjs` ei leidnud 001 / 005 lehtedel `leak`.
- Trükis ei ole nuppe (`review.mjs` `printUi` 0 leidu 001 / 005; valikukastid on tahtlikult tühjad kastid).
- Telefonis 390 px horisontaalset kerimist ei ole (001, 005).
- Firestore kuju: massiivi massiivis ei ole (`firestoreShape.test.js`; prod-is kontrollitud 17.12).
- Õppevara järjekord: piloodikursus ei lähe põhikursuse moodulite vahele (PR 1776).

## `review.mjs` esimene jooks (main 69e142e, b1v7-001 ja b1v7-005)

| Leht | A4 lk | Leiud |
|---|---:|---|
| 001 Vali | 3 | kaardi sildid 6 px telefonis (8 silti), „Sõnumid” / „Tekst avaneb …” 10 px, Abi 10,7 px |
| 001 Otsusta | 3 | Abi 10,7–11,3 px |
| 001 Kodus | 2 | „Sõnumid” 10 px, Abi 10,7 px |
| 005 Vali | 2 | **A4 lk 2: 13 % ridadest** (Märka + 3 lauset, ülejäänu tühi); abitekstid 10–10,7 px |
| 005 Otsusta | 3 | Abi 10,7–11,3 px |
| 005 Kodus | 2 | Abi 10,7 px |

Konsoolivigu, horisontaalset kerimist, trükki jäänud nuppe ega enne aega nähtavat teksti ei leitud.
