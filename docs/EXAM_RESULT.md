# Eksami tulemus — proovieksami osade punktid koos (staff)

Omanik 2026-12-25: proovieksam (nt 9. klassi e-eksam) on üks tund, mille lehed on eksami osad („I osa · Kirjutamine”,
„II osa · Kuulamine”, „III osa · Lugemine …”). Kuulamine ja lugemine kontrollitakse automaatselt, kirjutamist hindab
õpetaja hindamisjuhendi (`examrubric`) järgi. Varem liitis õpetaja osad käsitsi.

Makett: `docs/review/eksami-tulemus-mockup-2026-12.html` (+ `.png`); tegelik vaade: `docs/review/eksami-tulemus-*.png`,
lab `crm-v2/exam-lab.html` (vite dev, `?view=done`, `?view=hinda`; võltsandmed, Firebase'i ei puuduta).

## 1. Hindamisjuhendi punktid kontrolliaknas

- `homework/SubmissionReviewModal.jsx` → plokk „Hindamine eksami skaalal” (ainult `staff`, ainult lehel, kus on
  `examrubric`-plokid). Iga kirjutamisülesanne (rubriik saab nime ülemisest `examwriting`-plokist), iga kriteerium 0…max
  nupuna; „Salvesta punktid” või automaatselt „Saada tagasiside” vajutamisel.
- Teenus: `homeworkService.saveRubricScores({ submission, rubricScores, user })` (`services/firebase/homework.js`).
  Kirjutab `worksheetAssignments/{id}`-le:
  - `rubricScores: { [blockId]: [punktid | null] }` — täisarv 0…kriteeriumi max, muu → `null` (`rubricScores.js cleanRubricScores`);
  - `rubricPoints: { points, max, complete }`; `rubricScoredAt`, `rubricScoredBy`, `rubricScoredByName`, `updatedAt`.
  - Sama batch'iga `activityLog` kirje `homework.rubric_scored` (meta: submissionId, studentId, rubricScores, points, max).
  - `reviewStatus`, õpilase `answers` ja hinne ei muutu.
- Varem otse lehel (live) antud punktid (`answers['<blockId>:<i>']`) loetakse algväärtuseks, kui `rubricScores` puudub.
- Õpetaja eelvaates näidatakse valitud punkte lehe rubriigis (`withRubricAnswers`); õpilase vaade neid ei saa.
- `level-measurement/levelMeasurement.js rubricMarks` eelistab `rubricScores` vastustele.

## 2. Kaart „Eksami tulemus” (õpilase kaart → „Tööd”)

- `students/ExamResultCard.jsx`, arvutus `homework/examResult.js` (puhtad funktsioonid, testid `examResult.test.js`).
- Grupp = sama `lessonId` + sama `attempt`, määratud kuni 6 h jooksul esimesest lehest; vähemalt 2 lehte, vähemalt üks
  eksamileht (`exampart` / `examrubric` / `meta.exam`) ja vähemalt üks esitatud.
- Osa max = `exampart.data.points`, kui on; muidu rubriigi max või `score.total`.
  - kirjutamine: rubriigi punktid (+ automaatsed, kui lehel on ka neid) teisendatud osa skaalale; kuni kõik kriteeriumid
    pole hinnatud → „Ootab hindamist”;
  - automaatne osa: `examMode.partScore` (E9 / `convert`), muidu `score.correct / total` osa skaalal;
  - esitamata → „Esitamata”; leht ilma punktideta → „Ei arvestata” (summas ei ole).
- Kokku: % ja punktid ainult siis, kui kõik osad on hinnatud; muidu „Ootab hindamist” ja „hinnatud osad: x / y p”.
  Eksami reegel (`examFor(exam).rule`, nt E9 „B1: vähemalt 60 % kokku ja ükski osa ei tohi olla 0 punkti”) tekstina.
- Klõps osal: esitatud leht → kontrolliaken, esitamata → praeguse seisu vaade.

## 3. Nähtavus

Ainult töötajad: kaart on õpilase kaardil (staff), rubriigi plokk ainult `staff` kontrolliaknas. Õpilase ja vanema
vaated uusi välju ei loe. Piirang: Firestore'i reeglite järgi võib õpilane oma `worksheetAssignments` dokumenti lugeda
(väljad on seal toorandmetena olemas, kasutajaliides neid ei näita); muuta ei saa (õpilase update lubab ainult oma
vastuseid). Pere jaoks avamine = omaniku eraldi otsus.

## 4. Lahtised küsimused

- Kursuse eksam „üks tund = üks osa” (`a2b1-ee1-w/-l/-r`) ei moodusta gruppi (iga osa eraldi tund). Kas grupeerida ka
  sama mooduli eksamitunnid?
- Suuline osa (E9S) on rubriigiga lehel — kaasatakse automaatselt, kui see on sama tunni leht.
