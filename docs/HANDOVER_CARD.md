# Üleandmiskaart — õpilase üks eesmärk asendusõpetajale

Omanik 18.12.2026: makettidele 1–2 „да, карточка подходит, делай”. Alus: Astra arvustus 18.12 („parim süsteemi
proov — kas teine õpetaja saab ilma suulise briifinguta kontrollida, et õpilane sai uues olukorras ise hakkama”) ja
`docs/PEDAGOGY_PILOT.md` (P1–P5). Maketid ja Astra teine arvamus on väljaspool repot (omaniku kaust `handover-pilot`).

## Mis see on

Asendustunniks üks kaart: **üks eesmärk** (P3), **viimane katse** (kuupäev, mida ütles, õige vorm, tulemus),
**lubatud vihjed** (2 + „ära ütle ette”), **uus olukord** (mida asendaja ütleb, mida ootame) ja **üks vajutus** pärast
tundi: Sai ise / Abiga / Ei saanud veel / Vormi ei kõlanud / Polnud võimalust, kaks linnukest („näidist enne katset ei
olnud”, „olukord oli uus”), valikuline lause ja „Oli kaart piisav?” (jah / küsisin kolleegilt / jäi segaseks).

## Kus see elab

| Koht | Kes | Mis |
|---|---|---|
| Profiil → plokk „Üleandmiskaart” (eesmärkide all) | admin, kaardi õpetaja | Iga tulev asendustund (kalendri kirje `substituteFor`, 42 päeva ette): olek, „Koosta” / „Muuda”. Süsteem täidab mustandi ise (eesmärk, mille kontroll on varaseim; viimane märge; vihjed õige lause algusest; kontrollküsimus `checkQuestion`), õpetaja parandab ja vajutab „Kinnita kaart”. „Vaata, nagu asendaja näeb” = eelvaade. Viimase 14 päeva tulemused real |
| Kalender → tunni paneel (asendustund) | asendaja | Kaart ja vajutused (`HandoverLessonBox`) |
| Kalender → tunni paneel | admin | Olek + link „Koosta / Ava Profiilis” |
| Tunniruum → „Eesmärgid” ja „Tunni lõpp” | asendaja | Kui eesmärke lugeda ei saa (asendaja pole kaardi õpetaja), näitab sama kaarti (kutse `scheduleId` + `occurrenceDate`) |

Asendaja määramine on olemas: admin, kalender → tund → „Asendab” (`planSubstitute`, sarja tunnist tekib eraldi
kirje asendaja `teacherUid`-ga). Uut mehhanismi ei tehtud. Uue Profiili PR-ist (`agent/profiil-next-lesson`) alates on
kaart Profiili ülemises plokis „Järgmine tund” (eesmärkide kõrval).

## Andmed

`handoverCards/{scheduleId}_{date}` (uus kogu, `features/learner/handoverCard.js`, `services/firebase/handoverCards.js`):
`studentId, scheduleId, date, forTeacherUid, forTeacherName, observationId, goal{said, correct, ruleId, ruleTitle},
last{date, said, correct, help}, hints[≤3], situation{prompt, expect}, status (draft|confirmed), expiresAt (timestamp:
tunnipäev + 2 ööpäeva UTC), result{help, reason, noModel, newSituation, said, at, byUid, byName} | null, enough,
syncedAt, createdByUid, createdByName, createdAt, updatedAt`. Salvestise id-d ega aega kaardis **ei ole** (Astra:
Firestore annab dokumendi tervikuna); heli tuleb funktsiooni kaudu, vt „Heli asendajale”.

Tulemus eesmärgile: kui admin või kaardi õpetaja avab Profiili, `handoverCheckPatch` lisab eesmärgi `checks[]`-i ühe
märke `lesson: handover:<id>`, `by: substitute`, **asendaja enda aja ja nimega**; teist korda ei lisa. Järgmine
kontroll ja „Oskab” arvutuvad ainult siis, kui see märge on eesmärgi uusim — hilisem oma õpetaja märge jääb kehtima.
`na` (vormi ei kõlanud / polnud võimalust) jätab eesmärgi „täna kontrolli” olekusse. Seejärel `syncedAt`.

## Reeglid (`firestore.rules`, `match /handoverCards`)

- lugeda, luua, muuta, kustutada: `staffCanAccessStudent(studentId)` (admin + kaardi õpetajad);
- asendaja **loeb** ainult kinnitatud kaarti, kui `forTeacherUid == uid`, `request.time < expiresAt` **ja**
  `schedule/{scheduleId}.teacherUid == uid` — tühistus või teine asendaja sulgeb kohe;
- asendaja **muudab** ainult `result`, `enough`, `updatedAt`; `result.byUid` peab olema tema;
- id = `scheduleId + '_' + date`; väljad loetletud (`hasOnly`);
- õpilane ja vanem ei näe midagi.
- Asendaja avab kaardi ainult id järgi (päring ei tõesta tunni kontrolli — emulaator: päring → 403).

Emulaatori test: `functions/handover-cards-rules-emulator.integration.js` (`npm run test:emulator` nimekirjas).
Reeglid vajavad **deploy'd enne release'i** (omanik / koordinaator), kirje `DEPLOY_LEDGER.md`-sse. Kuni deploy'ni:
Profiilis plokk näitab „Kaarti pole” ja salvestamine annab vea; asendaja ei näe midagi.

## Heli asendajale — „▶ Kuula viimast katset (20 s)” (omanik 18.12.2026)

- **Mis:** õpilase **viimased ~20 s kõnet** tema viimases salvestatud tunnis, **ainult õpilase hääl** (Live/Meet: õpilase
  rada; klassitund: `room` rada, ainult read, mille kõnelejaks eraldus `student`; kui `speakerConfidence` on `low`/`none`,
  klippi ei tehta). Read lõpust tagasi: õpilase rida,
  tunni keel (mitte `ru`/`english`), ≥ 3 sõna; sõnade ajad (`wordMs`) kitsendavad tükki; tükid liidetakse üheks failiks
  (16 kHz mono AAC, ~60–90 KB). See on viimane kõnekatse, **mitte** tingimata eesmärgi lause (eesmärgil pole ajatemplit).
- **Kus lõigatakse:** kooli Mac, `tools/lesson-transcriber/studentClip.js` (+ `clipWork` `index.js`-is): pärast tunni
  transkriptsiooni ja kord tunnis, iga õpilase uuemad tunnid ilma klipita, ≤ 3 korraga. Fail
  `lessonRecordings/{recordingId}/student-clip.m4a`, salvestisel `studentClip { path, ms, fromMs, toMs, pieces, at, version }`
  või `{ none: true }` (õpilase kõnet liiga vähe / viga). Vanad tunnid (≤ 60 päeva) lõigatakse samamoodi tagantjärele.
- **Kuidas jõuab kaardile:** `functions/handover-clip-api.js` (`handoverClipApi`, POST `{ cardId }` + ID-token). Funktsioon
  kontrollib **iga kord** (`handover-clip-core.js mayHear`, sama mis `firestore.rules hcSub`): admin / kaardi õpetajad
  alati; asendaja ainult siis, kui kaart on `confirmed`, `forTeacherUid == uid`, `now < expiresAt` ja
  `schedule/{scheduleId}.teacherUid == uid`. Siis võtab õpilase uusima salvestise, millel on `studentClip.path` ja heli pole
  kustutatud, ning **saadab faili ise** (`audio/mp4`, `Cache-Control: private, no-store`); püsilinki ega signed URL-i ei
  anta, `storage.rules`-i ei muudetud. Klipi puudumisel 204 → kaardil „Salvestust pole”.
- **Kaardil:** `HandoverClip.jsx` samm 2 „Viimati” all; heli laaditakse alles nupule vajutades (blob, vabastatakse lehelt
  lahkudes). Ka admin/oma õpetaja eelvaates („Vaata, nagu asendaja näeb”, salvestatud kaart). Õpilane ja vanem ei näe
  (funktsioon lubab ainult admin/õpetaja kontosid).
- **Säilitamine:** klipp on tunni heli kaustas. Alates 2026-12-20 jääb see lühikese nimeta kõnelõiguna alles kuni 5 aastat
  (`CLIP_KEEP_DAYS`, docs/LESSON_RECORDING.md „Säilitamine”), täielik heli kustub 60 päevaga (`audioDeletedAt`);
  funktsioon ei anna ikka üle 60 päeva vana ega kustutatud heli (klipp on kõnetuvastuse parandamiseks, mitte kuulamiseks).
- **Deploy enne release'i:** functions (`handoverClipApi`) ja Maci transkribeerija taaskäivitus uue koodiga
  (`install-mac.sh` pärast `git pull`). Enne seda nupp annab vea / „Salvestust pole”. Reegleid ei muudetud.

## Piirangud

- Kaardi õpetaja näeb asendustundi Profiilis ainult siis, kui ta loeb seda kalendri kirjet; tavaliselt koostab kaardi admin.
- Banki „как будет…” ja ratta teemat kaart veel ei pane (bank pole CRM-is; ratas: lisada pärast uue Profiili PR-i).
- Grupitund: ei.
- Sünkroon käib kliendis (funktsiooni pole): kuni admin / õpetaja Profiili ei ava, on tulemus ainult kaardil.

## Seos piloodiga

Asendustunni tulemus läheb piloodi kokkuvõttesse (`/piloot`, „Asendustunnis”, „kaart piisas”). Pimehindamise klipid
(õpilase hääl) kustutatakse pärast pilooti — vt `docs/PEDAGOGY_PILOT.md` ja `docs/PILOT_EVALUATION_PROTOCOL.md` §7a.
Üleandmiskaardi heli (20 s) on eraldi klipp tunni heli kaustas; kaardil kuuldav 60 päeva, failina säilib kuni 5 aastat (vt „Heli asendajale”).
