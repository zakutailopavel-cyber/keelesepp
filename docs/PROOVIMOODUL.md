# Proovimoodul — iseseisev proovimoodul ilma õpetajata

Omaniku makett (heaks kiidetud): `printimiseks/proovimoodul-makett/` (väljaspool repot, ekraanid 1–6).
Omaniku otsus 2026-12-22: **õppija vaade (registreerimine, mooduli rada, AI-vestlus, mooduli lõpu aruanne) tuleb
eraldi rakendusse** (oma sissepääs, AI-avatarist juhendaja), mis kasutab **samu kontosid ja sama Firestore'i**, nii et
profiilid on CRM-iga sünkroonis. CRM-is on ainult ühine alus: andmemudel + reeglid, Harjuta iseõppe rada ja
administraatori nimekiri „Proovijad”. Sõnu „tasuta / бесплатно” ei kasutata.

## Lipp (feature flag) ja kuidas sisse lülitada

| Dokument | Väljad | Kes loeb | Kes kirjutab |
| --- | --- | --- | --- |
| `trialConfig/flag` | `open` (bool), `updatedAt` | kõik (ka sisselogimata — tulevane rakendus küsib enne registreerimist) | ainult omanik (super admin e-post) |
| `trialConfig/testers` | `emails` (väikeste tähtedega), `updatedAt` | administraatorid | administraatorid |

- **Vaikimisi peidus**: dokumenti pole või `open: false` → proovikontot (`role: 'trial'`) saab luua ainult testija
  e-postiga. Administraatorid näevad „Proovijad” alati.
- **Testijad**: CRM → Inimesed → „Proovijad” → „Testijad” (üks e-post reale) → „Salvesta testijad”.
- **Avalikuks tegemine („выкатываем”)**: omanik vajutab „Proovijad” lehel „Ava kõigile” (kinnitusega). Tagasi: „Peida”
  (olemasolevad proovijad jätkavad, uusi kontosid luua ei saa).
- CRM-i poolel `features/trial/trialModel.js` `trialVisible(user, flag)`: admin ja proovija ise alati, teised ainult
  `open: true` korral.

## Andmemudel

- `users/{uid}`: `{ role: 'trial', displayName, email (= tokeni e-post), createdAt, termsAcceptedAt, termsVersion }` —
  ilma `approvalStatus`-eta (ei oota kinnitust), ilma `linkedStudentIds`-ita. Reegel `trialUserCreate` lubab ainult
  need väljad ja ainult siis, kui lipp on lahti või e-post on testijate nimekirjas. Proovija ei saa end õpilaseks muuta
  (`role` ei ole `safeSelfUserFields`-is). Server ei saada „uus konto ootab” kirja (see käib ainult `pending` kohta).
- `trialLearners/{uid}` (õppija ise loeb/kirjutab; admin loeb kõiki):
  `{ uid, name, track: 'a2' | 'b1', lang: 'ru' | 'uk' | 'en', goal: 'too' | 'eksam' | 'kodakondsus' | 'igapaev' | 'kool',
  createdAt, lastActiveAt, done: { [lessonId]: { at, pct } }, talksUsed (0–3, ainult kasvab), report? }` +
  administraatori väljad `adminState` (`pakkumine | ootab | seisab | kontakteeritud | loobus`), `adminNote`, `track`.
- `trialLearners/{uid}/sheets/{lessonId}_{phase}`: `{ lessonId, phase, status, answers, score, errorLog, updatedAt,
  completedAt }` — ainult tunnid `a2-001…005` ja `a2b1-001…005` (reeglis regex).
- `trialLearners/{uid}/talks/{1|2|3}`: AI-vestlused — **kõva piir 3** (id ainult 1, 2, 3; suletud vestlus ei muutu).
- Moodulid (`TRIAL_TRACKS`): A2 kursuse moodul 1 „A2 lähtepunkt ja eneseinfo” (`a2-001…005`) ja A2→B1 kursuse
  moodul 1 „A2 lähtepunkt ja igapäevaelu” (`a2b1-001…005`). Moodul 2 on lukus. Proovitunnis on Avasta + Harjuta
  (Kasuta vajab paarilist/õpetajat); tund on tehtud, kui mõlemad on esitatud (`trialLessonResult`).
- Töölehed: proovija **ei loe** `curriculumLessons`-i (kursuse kaitse jääb samaks); rakendus ehitab lehed koodist
  (`admin/course/courseSheet.js buildCourseSheet`), nagu Harjuta laeb kursuse koodist.
- Teenus: `crm-v2/src/services/firebase/trialLearners.js` — admini osa (list, flag, testers, adminState) ja õppija
  leping rakendusele (`register`, `get`, `sheets`, `saveSheet`, `markLessonDone`, `startTalk` tehinguga ≤ 3).

## Eraldatus (arved, kalender, finants)

Proovijal ei ole õpilase kaarti (`students`). Arved, tunnid, kalender, tunnisaldo, finantsaruanded ja õpetaja
nimekirjad käivad kõik kaartide kaudu, seega proovija neisse ei satu. Emulaatoritest kinnitab: proovija ei loe
`students`, `lessons`, `schedule`, `invoices`, `worksheetAssignments`, `curriculumLessons` ega loo kaarti.
Kui proovija ostab kursuse, teeb administraator tavalise õpilase kaardi (eraldi samm, pole veel automaatne).

## Harjuta iseõppe rada

`features/trial/trialPractice.js` (`loadTrialPool`, `loadTrialPractice`): sama praktikamootor
(`practice/studentPractice.js`), sisendiks proovija doc — lõpetatud proovitunnid (`done`) muutuvad „toimunud” tundideks
(`trialHeldLessons`: `topicLessonId`, `status: 'Toimunud'`), õppija = `trialPracticeStudent` (A1→A2 või A2→B1).
Nii kordab Harjuta ainult läbitud tunde (`coveredPool`), mitte kunagi ette ega moodulit 2. `studentPractice.js` ei
muutunud — päris õpilaste Harjuta on sama (test võrdleb). Lipu taga: kui konto ei näe proovimoodulit, tuleb tühi tulemus.

## AI-vestlus ja kulud

Selles PR-is **LLM-kõnet pole** (kulu 0 €). CRM-is ei ole serveripoolset LLM-i (ainult kooli Maci kohalikud mudelid
`aiRequests` kaudu, töötajatele). Vestlus tuleb eraldi rakendusse; vajab serverifunktsiooni (võti saladusena), mis enne
igat vastust kontrollib `talks` dokumentide arvu (≤ 3) ja vestluse pikkust — kliendi loendur üksi ei ole kulupiir.
Kulu tuleb arvestada siis, kui mudel ja vestluse pikkus on valitud.

## Mis on veel tegemata enne avalikku käivitust

1. Eraldi õppija rakendus (registreerimine, rada, töölehed, Harjuta, vestlus, aruanne + pakkumine) selle lepingu peale.
2. AI-vestluse serverifunktsioon kõva piiriga (vt üleval) ja kuluarvestus.
3. Ekraan 1 (www.epkoolitus.ee plokk) — eraldi Vercel CLI sait; ei avaldatud.
4. Reeglite deploy (omaniku „да”), siis testijad, siis omaniku „Ava kõigile”.
5. Proovija → õpilane üleminek (kaardi loomine ostul) ja administraatori sõnumid (ainult omaniku „да” järel).
6. „Uued kontod” ja andmekvaliteedi tööriist näevad proovikontot kui kaardita kontot — vajadusel filtreerida.

## Kontrollid

- `functions/trial-learners-rules-emulator.integration.js` (ka `npm run test:emulator` nimekirjas).
- `crm-v2/src/features/trial/*.test.js(x)`; lab `crm-v2/proovijad-lab.html` (väljamõeldud andmed).
- Reeglite suurus: `tools/rules-compile-probe/probe.sh` (proovi projekt).
