# Õppijate riigieksamite tunnistused („Tunnistused” ja „Tulemused”)

Omaniku otsus 18.12.2026 (maketid `1-card` ja `3-admin`, „Делай и я хочу именно пдф”): kool kogub oma õppijate
riigieksamite tunnistused (Harno tasemeeksam A2–C1, 9. klassi eksam, gümnaasiumi eksam, muu) **PDF-failina**, et
tõendada õpitulemust tegevusloa taotluses ja Töötukassa (koolituskaart) aruandes.

## Kes näeb

- **Ainult administraator.** Õpilase kaardi vahekaart „Tunnistused” on nähtav ainult rollile `admin`
  (`StudentProfilePage.jsx`, `PROFILE_TABS` `adminOnly`); õpetaja, õpilane, lapsevanem ja raamatupidaja ei näe
  vahekaarti ega loe andmeid (reeglid allpool). „Kursused ja EHIS” (`/taienduskoolitus`) oli juba ainult admin.
- Ekraanil on nimi „Anna K.” kujul (tulemuste loend) ja tunnistuse number varjatud („B1-2026-••••41”).

## Andmed

`studentCertificates/{id}` (kirjutab ainult `services/firebase/studentCertificates.js`, väljad normaliseerib
`features/certificates/certificateModel.js` → `normalizeCertificate` / `recordOf`):

| väli | tähendus |
| --- | --- |
| `studentId`, `studentName` | kaart ja nimi salvestamise hetkel |
| `exam` | `harno` · `grade9` · `gymnasium` · `other` (+ `examLabel`) |
| `level`, `levelBefore` | tunnistuse tase (A2–C1) ja tase enne meie kursust |
| `examDate` | eksami kuupäev `YYYY-MM-DD` |
| `scores.{listening,reading,writing,speaking}` | 0–25 või −1 (teadmata); `total` = summa, kui kõik neli on teada, muidu sisestatud; `maxTotal` 100 |
| `certificateNo` | tunnistuse number |
| `verified`, `verifiedAt`, `verifiedByName` | „Kontrollitud Harno registrist” (admin kontrollib EIS-is käsitsi) |
| `consent.{given,date,source}` | õppija nõusolek: `email` · `whatsapp` · `signature` |
| `file.{path,name,size,uploadedAt}` | PDF Storage'is; `null` pärast „Eemalda” |
| `requestedAt` | „Märgi: palutud” — **päringukirje** on kirje ilma faili ja eksamikuupäevata |
| `archived` | „Eemalda”: kirje jääb (auditijälg), PDF kustutatakse |
| `createdAt`, `createdByUid`, `createdByName`, `updatedAt` | teenus |

**Isikukoodi ei salvestata** — ei välja ega märkmetena: `validateCertificate` keelab 11-kohalise isikukoodi kuju
tunnistuse numbris, nimetuses ja märkmetes. Isikukood on ainult PDF-is endas.

Storage: `student-certificates/{studentId}/{certificateId}-{ms}.pdf`. Ainult `application/pdf`, > 0 ja ≤ 10 MB,
failinimi `[A-Za-z0-9_-]+.pdf`, olemasolevat faili üle ei kirjutata (uus fail = uus nimi, vana kustutatakse).
Teenus kontrollib lisaks faili algust `%PDF-` (foto `.pdf` nimega lükatakse tagasi).

## Reeglid

- `firestore.rules`: `match /studentCertificates/{certId} { allow read, create, update: if isAdmin(); }` —
  kustutamist pole (arhiveeritakse). Väljad valideerib teenus (reeglite 256 000 B piir). Proovi-projektis
  `rules-size-probe-c1939a` 18.12.2026 release õnnestus (= alla piiri) koos selle match'iga main `f2bf5bf` peal.
- `storage.rules`: `match /student-certificates/{studentId}/{fileName}` — `read, delete: accountingAdmin()`,
  `create: accountingAdmin() && resource == null && PDF ≤ 10 MB`, `update: false`.
- PDF avatakse Storage SDK `getBlob`-iga (administraatori enda sisselogimine) → object URL lehes, tühistatakse
  60 s pärast. CRM ei loo ega hoia `getDownloadURL` linki (Storage teeb üleslaadimisel küll oma tokeni, aga seda
  saab küsida ainult admin — sama mis finantsdokumentidel).
- Emulaatoritest: `functions/student-certificates-rules-emulator.integration.js` (auth + firestore + storage;
  CI-s `financial-core-emulator.yml`).

## Õpilase kaart → „Tunnistused”

`features/certificates/CertificatesTab.jsx`: kolm arvu (tunnistusi, kõrgeim tase, aruandes kasutada + nõusoleku
kuupäev), tunnistuste loend (punktid, kontroll, nõusolek, „Ava fail”, allalaadimine, „Kontrolli Harno registrist”
→ eis.ekk.edu.ee, „Muuda”, „Eemalda”) ja vorm „Lisa tunnistus” (PDF lohistamine/valik, eksam, tase, kuupäev, number,
tase enne, 4 osaoskust, „Kontrollitud”, nõusolek + kuupäev + allikas). Kui kaardil on päringukirje, saab sellest
„Lisa tunnistus” salvestamisel päris tunnistus (sama dokument).

## „Kursused ja EHIS” → „Tulemused”

`features/certificates/ResultsTab.jsx` (laetakse ainult vahekaardi avamisel):

- filtrid aasta / tase / kursus (`trainingCourses`, „Ilma kursuseta”) / kontroll;
- arvud: sooritatud, kontrollitud, nõusolekuga (eksportis), puuduvad;
- tabel aasta × tase (+ „neist kooli eksam” = 9. klass ja gümnaasium);
- „Sooritanud õppijad”: nimi varjatult, meie kursus (viimane `trainingCourses` kursus, kus õppija oli, alanud enne
  eksamit), **ak t meiega** = `lessons` märked staatusega „Toimunud” kuni eksami päevani (minutid / 45; loeb
  `trainingCoursesService.lessonsOf`), tase enne → tunnistus, punktid, seis;
- „Puuduvad tunnistused”: lõppenud kursuse osalejad ja viimase 2 aasta jooksul sihttasemega (`targetLevel`)
  arhiveeritud õpilased, kellel tunnistust pole. „Palu tunnistust” näitab täpset eesti- ja venekeelset teksti
  (`requestMessage`: ainult PDF, mitte foto; eis.ekk.edu.ee / eesti.ee; info@epkoolitus.ee või WhatsApp
  +372 5434 4155; „Nõustun” / «Согласен»), „Kopeeri tekst”, „Märgi: palutud <kuupäev>”. **CRM ise midagi ei saada.**

## Ekspordid

„Ekspordi Töötukassale” ja „Ekspordi tegevusloa lisa” (`certificateReport.js`): valitud filtrite järgi, **ainult
nõusoleku ja failiga** tunnistused.

1. **Kokkuvõte (PDF)** — kooli nimi, filtrid, kuupäev, arvud (sooritatud, kontrollitud, ak t), aasta × tase ja
   tabel (nr, õppija, kursus, ak t, tase, eksam, punktid, kuupäev, tunnistuse nr). Töötukassa aruandes täisnimi,
   tegevusloa lisas varjatud nimi. Isikukoodi pole.
2. **Tunnistused (ZIP)** — sama kokkuvõte `00_…pdf` + tunnistuste PDF-id `01_Nimi_B1_2026-11-14.pdf` …

Mõlemad tehakse administraatori brauseris (`simplePdf.js` — väike PDF-kirjutaja, Helvetica + WinAnsi, eesti tähed
sees; `simpleZip.js` — pakkimata ZIP). Arved tehakse Cloud Functionsis pdfkitiga; siin seda teed ei kasutatud, sest
siis oleks vaja functions deploy'd ja gen1 HTTP vastuse 10 MB piir ei mahutaks tunnistuste ZIP-i.

## Õpilase juhend

Ühe lehe juhend (ET + RU), kuidas tunnistuse PDF eis.ekk.edu.ee-st (või eesti.ee kaudu) alla laadida ja saata
koos „Nõustun”/«Согласен»: omaniku kaustas `Documents/Codex/2026-12-14/new-chat/student-certs/JUHEND_TUNNISTUS.pdf`
(repos pole).

## Deploy

Pärast liitmist ja **enne release'i**: `firestore.rules` ja `storage.rules` deploy (koordinaator/omanik) →
`DEPLOY_LEDGER.md`. Functions'it ei muudetud. Kuni reeglite deploy'ni annab vahekaart „Tunnistused” lugemisvea.
