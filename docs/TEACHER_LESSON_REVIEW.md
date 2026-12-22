# Tunni tagasiside õpetajale

Omaniku otsus 20.12.2026, makett kinnitatud (`printimiseks/opetaja-kokkuvote-makett/makett.html`). Iga salvestatud ja
analüüsitud tunni kohta on järgmisel hommikul lühike tagasiside **ainult selle tunni õpetajale ja omanikule** (mitte teistele
õpetajatele ega administraatoritele, mitte kunagi õpilastele ega vanematele). Keel: eesti. Toon: toetav, konkreetne, ilma
hinnete ja punktideta.

## Kust see tuleb

Kooli Mac (`tools/lesson-transcriber`) teeb tagasiside kohe pärast tunni analüüsi (`index.js` `analyzeNext` →
`teacherReviewWork`), ainult viimase `REVIEW_MAX_AGE_DAYS` (vaikimisi 3) päeva tundidele ja ainult üks kord tunni kohta
(olemasolev fail jääb). Välja: `TEACHER_REVIEW=off`. Mudel: `TEACHER_REVIEW_MODEL` (vaikimisi sama kui kokkuvõttel,
`gemma4:26b-a4b` Ollamas; tasuta, kohalik).

Moodul `tools/lesson-transcriber/teacherReview.js` (testid `teacherReview.test.js`, anonüümitud päris tund
`fixtures/teacher_review_lesson.json` — kõnelejad, keeled ja ajad päris tunnist, iga tekst asendatud):

1. **Numbrid ainult transkriptist** (`reviewNumbers`): õpilase kõne tunni keeles (min), eesmärk ≥ 20 min 60 minuti kohta
   (skaleeritud tunni pikkusele), õpetaja / õpilase kõneaeg, õpetaja kõnest tunni keeles (%), õpilase pikim järjestikune
   vastus (lühike õpetaja „jah/mhm” ≤ 2 s ei katkesta, paus > 5 s katkestab; „pikk” ≥ 30 s), kas õpetaja parandas
   (`analysis.errors` `source: 'teacher'`) 2 min jooksul pärast pikka vastust, keeleriba 30 lõigus (`t` tunni keel, `o` muu,
   `-` vaikus). Klassitund ilma eraldatud häälteta (`room`) → `separated: false`, hall täpp, ainult üldine keeleosa.
2. **„Mis oli hea” 3 + „Mida järgmine kord teisiti” 3**, igaühel aeg (▶). LLM saab numbrid + transkripti + analüüsi
   „jargmiseks” ja peab vastama range JSON-iga (`reviewPrompt`). `parseReviewAnswer` kontrollib: ≥ 2 kehtivat punkti kummaski
   loetelus, ainult eesti keel (kirillitsa / inglise → välja), hinded/punktid/„7/10” → välja, aeg peab jääma tunni sisse
   (muidu ainult aeg kaob), tasemesõnastikust (`levelForms.*.json`) võõraid sõnu jutumärkidest väljaspool ≤ 1 (gemma
   mõtleb vahel sõnu välja), kaks sama teema „teisiti”-punkti → üks. Kehtetu vastus → küsitakse üks kord uuesti → siis
   **reeglid** (`ruleItems`): õpilase kõne tunni keeles < 25 % tunnist või õpetaja kõne tunni keeles < 50 % → „Räägi rohkem
   eesti keeles”; pikk vastus ilma paranduseta → „Paranda 2–3 viga kohe pärast pikka vastust”; pikka vastust pole → „Anna
   üks pikem rääkimisülesanne”; õpetaja kõne > 65 % → „Lase õpilasel rohkem rääkida”; korduv viga lühikese näitega; lõpus
   „Lõpeta tund kokkuvõttega”. Hea: pikk vastus, eesmärk täidetud, õpetaja palju tunni keeles, parandused, õpilase
   küsimused, pikim lause. LLM-i vähem kui 3 punkti → täidetakse reeglitega.
3. **„Järgmiseks tunniks”**: LLM-i `jargmiseks` (eesti keeles) või reeglid: loetud veateemade lühikesed näited
   („Korda: „…” → „…” (sõnajärg: 14 viga tunnis).”). Arv on **teema** arv, mitte selle ühe näite oma (22.12: vana sõnastus
   „(14 korda tunnis)” lühikese näite kõrval loeti nii, nagu oleks see lause öeldud 14 korda). Teemade eestikeelsed nimed:
   `TOPIC_ET`. Töölehe link: EI ole (ei olnud triviaalne — vt „Lõpetamata”).

**Teemad ja õiged variandid (22.12.2026, `reviewFocus`):** tagasiside loeb teemad uuesti `analysis.errors`-ist tänaste
reeglitega (`analysis.js errorTopics` / `pairTopic`: „segavad neil → neid” on kääne, mitte tegusõna vorm), mitte vana
analüüsi salvestatud `focus`-ist. Parandus, mis ütleb õpilase õiget eesti keelt teisiti (vaba sõnajärg „Ma olen nõus
sellega” ↔ „Ma olen sellega nõus” jm `gecNoise.js acceptedVariants`), ei ole viga: ei ole näide, ei lähe teema arvu ega
õpetaja paranduste (`numbers.recasts`) hulka.

**Pärast uut analüüsi (`reanalyze.js --write`):** tagasiside tehakse uuesti (`rebuildReview`) — ainult siis, kui tunnil
tagasiside juba oli; mudeli punktid (`llm-*`, mudeli `next`) jäävad (uut mudelikutset pole), numbrid, reeglipunktid ja
„Järgmiseks tunniks” loetakse uute vigade järgi; `createdAt` jääb, lisandub `rebuiltAt`. Õpetaja vastus
(`teacher-review-response.json`) on eraldi fail ja jääb puutumata. Välja: `--no-review`.

Foor (`light`): punane = õpilane < 35 % eesmärgist ja õpetaja < 50 % tunni keeles, või õpetaja kõneaeg ≥ 80 %; roheline =
õpilane ≥ 80 % eesmärgist ja õpetaja ≥ 60 % tunni keeles; muidu kollane; hall = hääled koos. See on märk õpetajale, mitte
hinne.

## Andmed (ainult Storage — `firestore.rules` on kompileeritud suuruse piiril, seda EI muudetud)

| Fail | Kirjutab | Loeb (`storage.rules`) |
|---|---|---|
| `lessonRecordings/{esimeseOsaId}/teacher-review.json` (custom metadata `teacherUid`) | Mac (Admin SDK) | tunni õpetaja (`resource.metadata.teacherUid`) + omanik (`superAdmin()`) |
| `lessonRecordings/{esimeseOsaId}/teacher-review-response.json` (custom metadata `teacherUid`) | tunni õpetaja (`recordingDoc.teacherUid`, JSON < 8 KB) | sama |
| `teacherReviews/{teacherUid}/index.json` | Mac | see õpetaja + omanik |
| `teacherReviews/index.json` (kõik õpetajad, 90 päeva, ≤ 150 rida) | Mac | ainult omanik |

Üldine `lessonRecordings/{id}/{fileName}` reegel jätab need kaks faili välja (`teacherReviewFile`), nii et admin, kes kuulab
salvestist, tagasisidet EI loe ega kirjuta. Omanik = `superAdmin()` e-post (sama mis CRM-is `isOwnerEmail`). Emulaatoritest:
`functions/storage-rules-emulator.integration.js` „teacher review: only the lesson's teacher and the owner”.

Review JSON: `{ v, recordingId, parts[], teacherUid, teacherName, studentId, studentLabel („Mari T.”), title, mode,
startedAt, lang, numbers{…}, timeline, light, line, good[{key,title,text,atMs}], better[…], next[], source 'llm'|'rules',
help? (v2, vt „Kas tund aitas?”), model?, createdAt, rebuiltAt?, segments[{track,path,startMs,durationMs}] }` (segmendid ühisel ajateljel, ▶ jaoks). Vastus:
`{ v, status 'read'|'disagree', text?, at, byUid, byName }`.

## „Kas tund aitas?” (review v2, omanik 22.12.2026, makett `printimiseks/kas-tund-aitas`)

Plokk tagasiside lehel pärast nelja numbrit ja keeleriba, enne „Mis oli hea”. Arvutab kooli Mac
(`tools/lesson-transcriber/lessonHelp.js`, puhtad funktsioonid, testid `lessonHelp.test.js`; lugemised
`lessonHelpSources.js`), salvestab `teacher-review.json` välja `help` (faili `v: 2`). Vana v1-fail (ilma `help`-ita)
näidatakse nagu varem, plokita. Ainult reeglid: mudelit, võrku ega tasulisi kutseid pole.

- **Tunni eesmärk:** tunni märge (`lessons`: sama päeva toimunud tund, `scheduleId` enne — nagu CRM-i `markOfRecording`)
  → kursuse tunni võtmesõnad (`crm-v2/src/features/vocabulary/lessonWords/*.json`, Macis `./lessonWords`), mitu neist ütles
  õpilane ise (`learnerSentences`: kordamine õpetaja järel ja töölehelt ette lugemine ei loe). Tegelik eesmärk = kõige
  sagedasem struktuur `STRUCTURES`-ist (arvamus + põhjendus, tingiv kõneviis, võrdlus, kaudne kõne, minevik, palve) ≥ 5
  lausega; vead selles (kindlad, mitte õige variant) vs õiged laused pärast viimast viga → `improved` / `clean` / `not-yet`.
  „tund ≠ märge”: ≥ 5 sõna ja < 20 % neist kõlas.
- **Kas parandus jäi külge:** õpetaja parandused (`analysis.errors` `source: 'teacher'`), muudetud sõnad; õpetaja rida
  parandusega (≤ 25 s), õpilase kordus ≤ 15 s pärast seda (✓), „hiljem ise” = sama vorm ≥ 2 min hiljem ilma vale vormita.
  Kuni 6 rida, arv `taken / total`. Ainult sõnajärje parandus (uut sõna pole) jääb välja.
- **Võrreldes eelmiste tundidega:** sama õpilase viimased `MAX_PREVIOUS` (4) analüüsitud tundi **samas keeles** enne
  seda (kõik osad liidetud): kõne tunni keeles (min), pikim vastus, pikad vastused (≥ 30 s), eri sõnad
  (`profile.vocabulary.lemmas`), vigu 100 sõna kohta (`profile.errorsPer100`; tund < 3 min kõnet ei loe), kõrvallaused
  (`profile.subordinate.share`). Täna vs eelmiste mediaan, tolerantsi sees „≈”; roheline = õige suund.
- **Mis jäi eelmisest tunnist:** eelmise tunni märke sõnad tänases kõnes, eelmise tunni parandatud vormid (≤ 3) täna,
  veateema, mis on täna ja kahes eelmises tunnis („Kordub kolmandat tundi”).
- **Otsus:** „Andmeid vähe” (hääled koos, õpilane < 3 min või midagi võrrelda pole) või plussid/miinused (kõne, pikim
  vastus, vead, parandused ≥ 60 % / ≤ 30 %, struktuur) → „Pigem jah” / „Osaliselt” / „Pigem ei” + üks lause.

Andmekuju: `help = { v: 1, name, compared, goal{mark, words{total,said[]}, structure, mismatch}, uptake{total, taken,
items[{atMs, wrong, teacher, learner, ok, later, laterExamples}]}, trend{days[], rows[{key,label,values[],today,arrow,
better,min,max}], better, unreliable[]} | null, today, retention{day, mark, words{total,used[]}, forms[], formsUsed[],
recurring{key,label,example,counts[],today} | null, little} | null, verdict{tone,label,text}, unsure }`.
CRM: `LessonHelp.jsx` + `lessonHelpModel.js` (vormindus), lab `/opetaja-tagasiside-lab.html?only` (`?vahe`, `?v1`).
Privaatsus: eelmised tunnid võivad olla teise õpetajaga (sama keel) — plokk näitab ainult õpilase numbreid, sõnu ja vorme.
Macis vajab `./lessonWords` kausta (ilma selleta sõnade osa jääb tühjaks, muu töötab).

## CRM

- `/tagasiside/:recordingId` — `features/teacher-review/TeacherReviewPage.jsx`: makett 1:1 (4 numbrit, keeleriba, 3 + 3 punkti
  ▶-ga — `useClipPlayer`, sama mis „Tunni analüüs”; 25 s alates 2 s enne hetke; õpetaja hääl punktides tema enda kõne kohta),
  „Järgmiseks tunniks”, „✓ Loetud”, „Ei ole nõus — kirjuta miks” (tekst läheb omanikule), „Ava tunni tekst” (sama `Transcript`
  mis õpilase kaardil, laeb tunni osad Firestore'ist). Omanik näeb teise õpetaja tagasisidet ilma nuppudeta + õpetaja vastust.
- Avaleht: ÜKS kaart „Minu eilsed tunnid · tagasiside” (`TeacherReviewHomeCard.jsx`): viimase tunnipäeva (tavaliselt eile,
  max 7 päeva tagasi) tunnid, täpp + üks rida + „uus”. Muu avaleht ei muutunud. Õpetaja (teacherOnly) ja omanik (admin, kes
  ka õpetab — tema kaardil link „Kõigi õpetajate tagasiside →”). „Vaheta roll” vaates kaarti pole.
- `/tagasiside` — `TeacherReviewsListPage.jsx`: omanikule kõigi õpetajate 30 päeva (õpetaja, õpilane, täpp, olek Lugemata /
  Loetud / Ei ole nõus + põhjus, rida); õpetajale ainult tema enda.
- Teenus: `services/firebase/teacherReviews.js`. Lab (ainult vite dev): `/opetaja-tagasiside-lab.html` (`?owner` = omaniku
  nimekiri), väljamõeldud andmed `features/teacher-review/reviewFixture.js`.

## Käsitsi väravad (järjekord)

1. PR ühendatakse (omanik).
2. **Storage reeglid deploy enne saiti:** `firebase deploy --only storage` → „Deploy complete” → rida `docs/DEPLOY_LEDGER.md`-sse.
   Ilma selleta: õpetaja „✓ Loetud” = 403 ja (vanade reeglitega) admin näeks faile.
3. **Kooli Maci töötaja:** kopeeri `tools/lesson-transcriber` → `~/KeeleSeppTranscriber/app` (nagu varasemad uuendused), siis
   `launchctl kickstart -k gui/$(id -u)/ee.keelesepp.transcriber`; logis `teacher review <id> llm|rules <light>`.
4. Saidi release.
5. Valikuline: ühe tunni tagasiside käsitsi — `node teacher-review-backfill.js <invitationId>` (kuiv proov, prindib) →
   omaniku „jah” korral `--write` (kirjutab tootmise Storage'isse).

## Lõpetamata / teadaolevad piirangud

- gemma4 eesti keel on kohati kohmakas (proov 20.12: „Kiidu julguse eest”, „õpilise”); sõnastikukontroll püüab
  väljamõeldud sõnad, aga mitte kõiki vormivigu. Kui kvaliteet ei rahulda: `TEACHER_REVIEW_MODEL` vahetada või LLM välja
  lülitada (siis ainult reeglid — `ask = null` kui mudelit pole).
- „Järgmiseks tunniks” töölehe link puudub.
- Omaniku nimekiri loeb iga rea vastuse eraldi (≤ 80 väikest Storage'i lugemist avamisel).
