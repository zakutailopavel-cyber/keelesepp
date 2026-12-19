# Pedagoogika pilot: tund → kodutöö → Harjuta → kontroll nädala pärast

Omanik 2026-12-16: Astra ettepanek („Как связать уроки, домашние задания и Harjuta”) → plaan (P1–P5) → „Делай все,
не надо макетов, потом поправим”. Eesmärk: õpetaja ühe tähelepaneku otsus (viga kinnitatud, ise / vihjega, eesmärk
järgmiseks tunniks, kontroll nädala pärast) salvestub ja seob etapid. Enne seda arvutasid kõik kokkuvõtted („Enne
tundi”, „Õpilase pilt”, „Järgmised 3 sammu”) iga kord uuesti ja õpetaja otsust ei hoitud kuskil.

## Osad

| Samm | Mis | Kood |
|---|---|---|
| P1 | Täpne reegel tunniveale (ainult väike kindel parandus, reegel kuulub vea teemasse); kodutöö harjutused reegli järgi | `lesson-recording/errorReview.js` `errorRuleId`, `errorHomework.js` `topRule` / `RULE_PRACTICE`, `grammar-rules/ruleForFix.js` (PR 1758) |
| P2 | „＋ Tähelepanek” (ilma salvestiseta) ja „＋ Eesmärgiks” osaoskuse lehe veal | `learner/GoalsBlock.jsx`, `learner/SkillPage.jsx`, `learner/observationModel.js` `newObservation` |
| P3 | „Eesmärgid järgmiseks tunniks” Profiili üleval: 1–2 eesmärki, „Täna kontrolli”, küsimus uues olukorras; pärast tundi üks nupp (Ise / Vihjega / Veel vale / Polnud võimalust) | `GoalsBlock.jsx`, `goalsView`, `checkQuestion` |
| P4 | „Koosta tööleht eesmärkidest”: õpilase enda lause + reegli harjutused (sama kodutöö-leht kui tunnivigadest); lehe tulemus näha eesmärgi juures (`sheetIds`) | `goalSheetSource`, `ErrorHomework.jsx` `onSent` |
| P5 | Järgmine kontroll: Ise → 7 päeva, Vihjega → 3, Veel vale → 1, Polnud võimalust → jääb täna; „Oskab” = ise kahel päeval, vahet vähemalt 6 päeva (nädal, üks päev varu, kui tund nihkub; omanik 2026-12-17). Üks märge tunni kohta: korduv vajutus muudab sama tunni märget (`lesson` = kutse id või `day:<kuupäev>` kaardil) | `checkPatch`, `isMastered`, `NEXT_DAYS` |

## Andmed

`learnerObservations/{id}` (uus kogu): `studentId`, `skill`, `said`, `correct`, `ruleId`, `ruleTitle`, `context`,
`source` (teacher / recording / sheet), `recordingId`, `help` (self / hint / wrong / na), `goal`, `status`
(open / mastered), `checks[]` ({at, result, byName}, ≤ 20), `nextCheck` (YYYY-MM-DD), `sheetIds[]`, `createdByUid`,
`createdByName`, `createdAt`, `updatedAt`.

Reeglid (`firestore.rules`, `match /learnerObservations`): lugeda, luua, muuta, kustutada saavad ainult admin ja kaardi
õpetajad (`staffCanAccessStudent`). **Õpilane ja vanem ei näe midagi** (omaniku reegel: pere näeb ainult seda, mille
avame). Õpilane näeb ainult saadetud töölehte, nagu iga kodutöö.

Reeglite suurus: kontrollitud tühjas proovi-projektis `rules-size-probe-c1939a` (vabastus õnnestus, alla 256 000 B).
Production-reeglid vajavad deploy'd enne release'i (DEPLOY_LEDGER).

## Piloot (4 nädalat)

1 õpetaja, 5–8 õpilast B1–B2, teemad sihitis ja ma-/da-tegevusnimi. Mõõdame: tähelepaneku aeg ≤ 1 min, iga õpilane ≥ 2
eesmärki nädalase kontrolliga, „ise” osakaal nädala pärast (algus ja lõpp, ilma lubatud protsendita), tagasi lükatud
reeglite osakaal (> 30 % → reegleid parandada), õpetaja hinnang ettevalmistusele.

Rollid: metoodik — reeglikaardid ja kontrollküsimused (`CHECK_QUESTIONS`), kas „vihjega” on edasiminek; õpetaja — 1–2
tähelepanekut tunni järel, järgmisel tunnil üks nupp; arendus — P1–P5, testid.

## Hiljem

Viis astet (P2/P5 annavad vihjega / ise / hiljem kontrollitud; „spontaanne” = viga ei kordu vabas kõnes kahes tunnis);
minieksam iga 4 nädala järel; olukordade pank („Kogu” eraldi tüüp); õpetaja analüütika ekraan (mitte palga jaoks);
3–4 kokkuvõtte liitmine üheks.

## Eesmärgid tunniruumis (2026-12-17, ülevaate samm 2)

- Õpetaja paneelis on vaheleht „Eesmärgid” (`learner/RoomGoals.jsx`, `live-classroom/teacherPanelState.js`): täna kontrollitavad eesmärgid, küsimus uues olukorras, neli nuppu ja „＋ Tähelepanek”. Tunniruumist lahkuma ei pea.
- „Tunni lõpp” näitab samu eesmärke ja nuppe (`LessonEndPanel.jsx`).
- Märge salvestub `checks[]` kirjena `lesson: <kutse id>` — topeltvajutus või uuesti saatmine pärast võrgukatkestust ei lisa teist märget (`checkPatch(…, { lesson })`, `lessonMark`).
- Ainult individuaaltund (kutse `studentId`); grupiruum veel mitte. Õpilane eesmärke ei näe. Reegleid ei muudetud (`checks` on vaba loend).

## Eesmärgi lause Harjutas (2026-12-17, ülevaate samm 3)

- Kui õpetaja teeb parandusest eesmärgi („＋ Eesmärgiks”, „＋ Tähelepanek” eesmärgina, tunniruumis), saab õpilane oma parandatud lause „Sinu lause:” kaardina (`learner/goalPractice.js` `addGoal` → `studentWordsService.addSheetErrors` → `practice/engine/ownSentences.js`). Topelt ei tule.
- Õpilasele läheb ainult tema lause ja õige lause — mitte õpetaja märkus, reegli valik, samm ega kontrollid (omaniku „Делай” 2026-12-17 ülevaate „Решения” p 2 peale).
- Eesmärgi kaardil: „Harjutas: N korda, viimati PP.KK · suuline kontroll otsustab” (`practiceOf`). Harjuta tulemus ei tee eesmärki omandatuks — ainult õpetaja hilisem suuline kontroll.


## Üleandmiskaart (2026-12-18)

- Asendustunniks üks eesmärk asendajale: viimane katse, vihjed, uus olukord, üks vajutus. Asendaja loeb ainult seda kaarti; tulemus tuleb eesmärgile märkena `handover:<id>` (asendaja aja ja nimega). Täielikult: `docs/HANDOVER_CARD.md`.

## Piloot ja pimehindamine CRM-is (2026-12-18)

- **`/piloot`** (ainult admin, `features/pilot/PilotPage.jsx`): piloot `pilots/{id}` (õpilased ≤ 8, eesmärgid ≤ 2 õpilase kohta). Üks hilisem proov eesmärgi kohta: esimene märge 6.–9. päeval pärast eesmärgi seadmist (`pilotSummary.js` `WINDOW`). Kokkuvõte: „Sai ise” kontrollitutest, vahele jäänud planeeritutest, „vormi ei kõlanud” eraldi, asendustund vs oma õpetaja, kas üleandmiskaart piisas, kinnitamata kaardid. Protsendid alles alates 10 proovist.
- **Kaks linnukest** (Profiil ja tunniruum, ainult „Täna kontrolli” eesmärgil): „näidist enne katset ei olnud”, „olukord oli uus” → märkel `noModel` / `newSituation` (`checkPatch(…, { conditions })`).
- **Pimehindamine**: admin teeb komplekti ≤ 10 kontrollitud vastusest, lisab igale ≤ 30 s heliklipi (laeb ise üles; hoitakse Firestore'is `ratingSets/{id}/clips/{code}`), valib kaks hindajat. Hindaja avab `/pimehindamine`: koodid, olukord, eesmärk, klipp; Sai ise / Abiga / Ei saanud veel / Ei saa hinnata. Võti (õpilane, eesmärk, tunni õpetaja märge) `ratingKeys/{id}` — ainult admin. Pärast mõlema „Valmis” admin avab: kokkulangevus A–B ja tunni õpetaja vs kumbki hindaja (% ja κ), lahknevuste tabel.
- **Reeglid:** `pilots`, `ratingKeys` — admin; `ratingSets` — admin kirjutab, kaks hindajat loevad; `ratings/{uid}` — hindaja oma, kuni komplekt on avatud; teise oma alles pärast avamist. Emulaator `functions/pilot-rating-rules-emulator.integration.js`. Õpilane ja vanem ei näe midagi. Kellelegi ei saadeta midagi: admin ütleb hindajatele lehe aadressi ise.
- **Menüü ja klipid (omanik 2026-12-18):** „Piloot” admini menüüs (Õppetöö); „Pimehindamine” adminile ja õpetajale, kes on mõne komplekti hindaja (`raterUids`, AppShell `onlyWith: 'rater'`). Klipid kustutatakse pärast pilooti: „Lõpeta piloot” (kõigi komplektide klipid, küsimus „Kustutan N klippi jäädavalt”) või komplekti „Kustuta klipid” pärast avamist; hinnangud ja kokkuvõte jäävad.
