# course-publish-new — uued kursuse tunnid Õppevarasse (ainult loomine)

Kui kursuse uus moodul on `main`-is (`courseModules.<kurss>.js` + kursuse curriculum-fail), aga Õppevaras tunde pole,
loob see skript puuduvad tunnid: `curriculumLessons/<id>` (kursuse kirje + `worksheetPhases`),
`curriculumLessons/<id>/worksheets/<faas>` (v1, avaldatud) ja `worksheetVersions/<id>_<faas>_studio_v1` — samad kirjed
nagu „Kursuse tootmine” → „Avalda tund” (näidis: `tools/kaanded-publish/publish.mjs`).

- Ainult loomine: üks tund = üks atomaarne `create()`-partii; kui mõni dokument on olemas, ei kirjutata sellest tunnist
  midagi. Tund, mis on juba production'is, jääb puutumata (SKIP). Olemasolevate lehtede uuendamine on eraldi töö
  (järgmise versioonina, nagu „Avalda tund” olemasoleval lehel).
- Vaikimisi kuivkäivitus. Kirjutamine (`--write`) = production'i kirjutamine, ainult omaniku loaga.
- Lehed ehitab rakenduse enda kood (vite SSR), kirjed kursuse curriculum-fail; kui need ei kirjelda samu tunde, skript peatub.
- Kursused: `enb2`. Uus kursus = üks rida `COURSES`-is.

```sh
# värskest origin/main worktree'st (crm-v2 node_modules olemas)
export GOOGLE_APPLICATION_CREDENTIALS=$HOME/KeeleSeppTranscriber/service-account.json
export FIREBASE_ADMIN=$HOME/KeeleSeppTranscriber/app/node_modules/firebase-admin
node tools/course-publish-new/publish-new.mjs enb2 --build-only     # ilma Firestore'ita
node tools/course-publish-new/publish-new.mjs enb2                  # kuivkäivitus: mis luuakse, mis jääb vahele
node tools/course-publish-new/publish-new.mjs enb2 --write          # loo kõik uued tunnid + kontroll
node tools/course-publish-new/publish-new.mjs enb2 en-b2-011 --write   # ainult need tunnid
node tools/course-publish-new/publish-new.mjs enb2 --verify         # ainult lugemine
```
