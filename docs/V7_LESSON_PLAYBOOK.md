# V7 tunni tegemise juhend (PLAYBOOK) — ainus sissepääs

**Kellele:** igale inimesele või agendile, kes kirjutab, parandab või avaldab V7 tunde (kursus `b1v7`, hiljem teised V7
kursused). Kehtib 2026-12-17 seisuga. See fail on **kohustuslik sissepääs** (`AGENTS.md`); teised V7 failid on tema
lisad. Kui mõni teine fail ütleb teisiti, kehtib see fail, ja vastuolu tuleb parandada.

**Miks see fail on:** 17.12 läks tund 001 tundi segase järjekorraga (kaart, foto, häälsõnum ja küsimus olid
segamini), sest visuaali hinnati koodi järgi, mitte piltide järgi. Iga samm siin lõpeb kontrollitava tingimusega
**„Valmis, kui …”**. Kui tingimus ei ole täidetud, järgmise sammu juurde ei minda.

| Samm | Mida teed | Põhjalikum fail |
|---|---|---|
| 0 | Loe, kontrolli seisu, ava haru | see fail, `docs/PROJECT_STATE.md` |
| 1 | Mooduli plaan: otsuste ahel, harud, andmed | `V7_PILOT.md` (moodul 1 näide) |
| 2 | Tunni plaan lõpust alguseni | omaniku standard (allpool) |
| 3 | Leht 1 „Vali” (Meenuta, Avasta, Märka) | `V7_BLOCKS.md` |
| 4 | Leht 2 „Otsusta” (Harjuta, Kasuta, uudis, otsus, Analüüsi) | `V7_BLOCKS.md` |
| 5 | Leht 3 „Kodus” (ülekanne ilma näidiseta) | — |
| 6 | Võti kõigi harude jaoks | — |
| 7 | Eesti keel B1 | `CEFR_A2_B1_LEARNING_STANDARD.md` |
| 8 | Pildid ja heli | `TEXTBOOK_ART_BIBLE.md`, `LESSON_SCENE_STANDARD.md` |
| 9 | Telefon, ekraan, A4, andmekuju | — |
| 10 | Enesekontroll: kontrollnimekiri, testid, `review.mjs` | `V7_LESSON_CHECKLIST.md`, `V7_LESSONS_LEARNED.md` |
| 11 | Retsensioon piltide järgi (didakt + Astra) | — |
| 12 | Ühendamine ja avaldamine Õppevarasse uue kuupäevaga | `PROJECT_STATE.md` |
| 13 | Uus vea liik → reegel + kontroll + näide | `V7_LESSONS_LEARNED.md` |

---

## 0. Enne alustamist

1. Loe: see fail; `docs/V7_LESSON_CHECKLIST.md` (autori kontrollnimekiri, iga punkt on tulnud päris veast);
   `docs/V7_LESSONS_LEARNED.md` (vigade liigid ja kuidas neid püütakse); `docs/V7_BLOCKS.md` (plokkide andmeleping);
   `docs/V7_PILOT.md` (mooduli 1 otsuste ahel). Omaniku metoodika ja visuaalne standard:
   „KeeleSepp V7 Methodology Visual Standard” (omaniku dokument, vene keeles; olulisim on peatükkides 02–05, 09, 12
   ja on selles failis kokku võetud).
2. Kontrolli GitHubis värsket `main`-i ja avatud PR-e (`gh pr list`). Ära muuda faili, mida avatud PR parajasti muudab
   (eriti `admin/course/b1v7/moduleNN.js`, `engine/blocks/v7.jsx`, `course.test.js`).
3. **Mida teha, otsustab omanik / koordinaator.** 17.12 hilisõhtul tühistas omanik uute moodulite pausi („teeme kõik”):
   neli kursust kirjutatakse paralleelselt, Astra kontrollib iga mooduli tervikuna, võtmed arvutab programm
   (`v7Keys.js`), piloot käib samal ajal. Kursuse, mooduli teema ja grammatikatelje saad ülesandest; kui neid ei ole,
   küsi koordinaatorilt (`CLAUDE_V7.md`), ära vali ise. Mitme autori reeglid: jaotis „Paralleelne töö” lõpus.
4. Haru `agent/<lühike-nimi>` värskest `origin/main`-ist, eraldi worktree.
5. **Näidistunnid:** `b1v7/module01.js` (tund 001 pärast PR 1777 — Avasta järjekord; moodul 1 on läbiv lugu),
   `module02.js` ja `module03.js` (iga tund eraldi elu-probleem, läbivat lugu ei ole). Kuni PR 1774 pole ühendatud, on
   kõigi 15 tunni `_d_nolesson`, `_p_carry` ja abifunktsioonid `carry()` / `missed()` harus `origin/agent/v7-quality-8` —
   võta näidis sealt.

**Valmis, kui:** oled lugenud viit faili; tead, millised failid on avatud PR-ides; sul on oma haru; sul on kirjas kursus,
mooduli teema ja grammatikatelg (ülesandest või koordinaatorilt).

## 1. Mooduli plaan: otsused, ülekanded, harud, andmed

V7 põhimõte: **õppija on kangelane.** Tema otsus ühes tunnis on järgmise tunni sisend. Seepärast planeeritakse moodul
enne tundi, mitte tund-tunni järel.

1. Kirjuta mooduli tabel moodulifaili päise kommentaari (ja lühidalt `V7_PILOT.md`-sse mooduli alla); näide
   `V7_PILOT.md` „Viie tunni seosed”. Veerud:

   | Tund | Sisend eelmisest | Kus õpilane loob fakti (ploki id) | Kinnine info (kaart B / uudis) | Väljund järgmisse (ploki id) | Kus järgmine tund seda kasutab (ploki id) |
   |---|---|---|---|---|---|

2. **Kõik harud.** Iga otsuse kõik variandid (päris id-d: A/B/C, K/R/M, E jne, ka „ei tea veel”, loobumine,
   „ei võta lisatööd”) peavad viima tehtava ülesandeni järgmises tunnis. Näide vigast: tund 005 → 006 eeldas, et
   õpilane võttis lisatöö; kes ei võtnud, sel polnud tunnis 006 „vahetust”, millest rääkida. Parandus: 006 küsib
   „Kui sa ei tööta, kirjuta „Mul ei ole vahetust”” ja mõlemad harud annavad punkte.
3. **Vahelejäänud tund.** Igal tunnil peale esimese on plokk `NNN_d_nolesson` („Kui tundi N ei olnud.”, `printSteps: true`)
   valmis algandmetega, millega saab tunni teha.
4. **Fakt, mida õpilasel ei pruugi olla, ei ole meenutamise küsimus.** Kui järgmine tund küsib „Millal on kaart valmis?”,
   peab eelmine tund seda fakti õpilasele andma (kaardil, võtmes, ribal „Minu otsus → järgmine tund”).
5. **Üks andmeallikas.** Hinnad, ajad, minutid, aadressid on moodulifaili alguses konstantides (näide `OFFERS` failis
   `b1v7/module01.js`): kuulutus, kaart, arvutus ja võti loevad samast kohast. Arv ei tohi olla kirjutatud kahte kohta.
6. **Lugu ainult kohati** (omanik ei taha kõike ühe tegelase loona). Moodul 1 on läbiv lugu (kolimine → korter →
   eelarve → töö); moodulid 2 ja 3 on viis eraldi elu-probleemi, õpilane on igaühe kangelane. Uus moodul valib ühe neist
   kahest kujust ja kirjutab selle päisesse.
   **Tegelased ja hääled** (Neurokõne, `tools/v7-audio/clips.mjs`): Kadri — sõber (`liivika`), Artur — nõbu (`meelis`),
   Mari — kursusekaaslane (`mari`), üürileandjad Liis (`vesta`), Margus (`albert`), Helen (`kylli`); ühekordsed:
   perearst, autokool, treener, unearst, kuller, Marta, Helgi — naaber (`kylli`). Kodus-ülekande inimesed: Oleg, Mari,
   Ivan jt. Uus tegelane: nimi + roll + hääl mooduli päisesse. Õpiku kunstipiibli tegelased (Anna, Markus …) V7-s ei
   esine.
8. **Kui fakt tuleb ainult küsimise peale** (partneri kaart B), ei saa järgmine tund eeldada, et õpilasel see on: pane see
   riba „Minu otsus → järgmine tund” juhisesse („Kirjuta üles, mida omanik ütles interneti kohta”) **ja** järgmise tunni
   `nolesson` plokki vaikeväärtusena.
9. **„Ei tea veel” / loobumine / edasilükkamine** on `decision`-i eraldi variant (oma id-ga), kui see on päris valik
   (nt „E · ei võta lisatööd”, „L · lükkan edasi”); kui ei ole, aktsepteerib võti seda põhjenduses.
7. Automaatset otsuste ülekannet platvorm veel ei tee (`decision.carry` on silt, mitte andmete ülekanne). Kuni see on
   nii, algab iga tund „Meenuta” jaamaga peast ja ribaga „Minu otsus → järgmine tund” eelmise tunni lõpus.

**Valmis, kui:** tabel on täidetud iga tunni kohta; iga haru (ka loobumine ja vahelejäänud tund) on läbi mängitud ja
viib tehtava ülesandeni; kõik arvud on konstantides; iga fakt, mida hiljem meenutatakse, on enne loodud.

## 2. Tunni plaan lõpust alguseni

1. **Alusta viimasest iseseisvast repliigist.** Mida õppija peab tunni lõpus ilma näidiseta suutma? Kontrollitav eesmärk
   („soovitab kahest korterist ühe, põhjendab hinna ja sõiduajaga, küsib omanikult puuduvat infot”), mitte „läbida
   tingiv kõneviis”. Keeleline fookus (nt `kust/kuhu/kus`, `kuigi`, `võiksime`) on teenistuses.
2. **Neli küsimust õppija suuga** iga ülesande kohta: Mida ma teen? Millega töötan? Mis peab välja tulema? Kuidas ma
   tean, et olen valmis?
3. **Integratsiooni test:** sulge üks allikas (kuulutus, kaart, häälsõnum, partneri kaart). Kas õppija saab sama täieliku
   vastuse? Kui jah — allikas on ülearune: tee sõltuvus päris või märgi allikas valikuliseks.
4. **Ajaraam (90 min, õpetaja lehe jaamad):** Meenuta 7 · Avasta 15 · Märka 8 · Harjuta 12 · Kasuta 30 ·
   Analüüsi + Kontrolli 18. 45 minuti tee on õpetaja lehel („Если 45 минут”). Ajapuuduse korral vähenda allikaid või
   drilli, mitte iseseisvat katset ega kontrolli.
5. **Kolm lehte:** 1 **Vali** (`discover`) · 2 **Otsusta** (`practice`) · 3 **Kodus** (`transfer`). Õpetaja leht
   (`teacherPage`, vene keeles) on tunni võtmes: `hook`, `sources`, minutid, kaart B, uudis, vastused.

**Valmis, kui:** tunni eesmärk on üks kontrollitav lause; iga ülesande neli vastust on kirjas õpetaja lehel
(`purpose`); iga allika sulgemine muudab lahendust; minutid annavad kokku 90.

## 3. Leht 1 „Vali”: Meenuta → Avasta → Märka

**Meenuta (7 min).** Juhis: „Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni märkmetega.” Eelmise
tunni plaani ei näidata enne vastust. Kõrval `NNN_d_nolesson` (samm 1.3).

**Avasta (15 min) — kindel järjekord** (viga 001, 17.12):
1. **eesmärk** ühe lausega enne esimest allikat („Aita Maril ja Arturil valida elukoht. Kas sama linnaosa võiks sobida
   mõlemale?”);
2. **materjal rühmiti**: kaart + fotod faktidega koos; häälsõnumid kõrvuti, igaühe ees küsimus (`listenFor`);
3. **ülesanne ja selle kõrval Abi** (`hints`); Abi nimetab ainult neid inimesi, kes on kõrvalolevas ülesandes;
4. **suuline arutelu enne tabelit**: „Arutage paaris või õpetajaga …, siis kirjuta.”

| Halb (001 enne 17.12) | Hea (001 pärast PR 1777) |
|---|---|
| kaart → Mari häälsõnum → foto → Artur → Abi → alles siis küsimus, kellele ja miks valime | eesmärk → kaart + fotod → kaks häälsõnumit kõrvuti, küsimused ees → ülesanne, Abi selle all → „Arutage, siis kirjuta” |
| üks õige linnaosa kummalegi | „Mõlemad võivad valida Mustamäe”; võti aktsepteerib põhjendatud tingimuslikku otsust ja küsimust „Kus Mari töötab?” |

**Märka (8 min).** Kõigepealt vaatlusküsimus kahe lausega („Kus on põhjus ja kus tagajärg?”), siis õpilase oma sõnastus;
reegel ja vene keel ainult `hints` all („Reegel, kui vaja”). Ära anna mustrit, mis dikteerib lõpu („…-sse / -le” pärast
näidet „kesklinna” — viga 001). Üks vastandus ploki kohta.

**Valmis, kui:** õpilase ekraanil enne esimest allikat on loetav, kellele ja miks ta otsustab; iga häälsõnumi ees on
küsimus; Abi on oma ülesande all ja räägib samadest inimestest; enne kirjutamist on suuline samm; Märka küsib enne
reeglit.

## 4. Leht 2 „Otsusta”: Harjuta → Kasuta → uudis → otsus → Analüüsi

1. **Harjuta (12 min)** — arvutus (`calc`) või küsimused, mis valmistavad ette Kasuta. Juhis ütleb valemi ja mida arvesse
   ei võeta („Arvesta praegu ainult üüri ja kõrvalkuludega”). Kui õpilane valib summa vahemikust, ütle, millise
   („Vali hinnavahemikust üks üürisumma … Kasuta võrdluseks sama üürisummat.”).
2. **Kasuta (30 min) — infolünk** (`infogap`): kaart A õpilasel, kaart B partneril või õpetajal. **Rolli B numbrid ei ole
   rolli A kaardil.** Rolli kaart annab vastuse ainult küsimise peale; võti ütleb, mida arvestada, kui ei küsitud.
   Paaritöö juurde `teach(...)` märkus individuaaltunniks (õpetaja mängib B-d).
3. **Uudis** (`twist`) **ei tule enne aega**: mitte esimesel lehel, mitte enne paaritööd. Uut infot ei reeda ka pealkirjad,
   fotoallkirjad, kriteeriumid ega võtme read, mida õpilane näeb enne uudist. Uudis ei **nõua** otsuse muutmist:
   kontrollitakse, kas õpilane mõistis tagajärge; põhjendatud „jään oma otsuse juurde” saab täispunktid (viga 009, 015).
4. **Otsus** (`decision`): põhi- ja varuvalik + põhjendus; `reasonPrompt` küsib asju, mis on igal harul olemas.
5. **Riba „Minu otsus → järgmine tund”** (`NNN_p_carry`) pärast paaritööd ja uudist: mida õpilane kirjutab üles ja mida
   järgmine tund küsib. Kui otsus valmib kodus, ütle ribal, mida pärast kodutööd lisada.
6. **Analüüsi + Kontrolli (18 min)**: kaks lahendust teisel teemal võrdlemiseks; uus inimene 2 min ilma paberita;
   kriteeriumid (`criteria`) 0/1/2 + „pole andmeid” (ei ole null). Kriteerium annab punkti **iga põhjendatud otsuse**
   eest (ka ootamine, loobumine, edasilükkamine); 1 punkt osalise tulemuse eest, kui on vähemalt üks tehtav samm.
7. Kõnelemise ajad: lühike vahetus 30–60 s; lühendatud kõne ~90 s (taimer sama vahemikuga); kaitse 120–240 s.

**Valmis, kui:** A kaardil ei ole ühtegi B numbrit; uudis on pärast paaritööd ja seda ei reeda miski enne; iga haru
saab kriteeriumides maksimumi, kui see on põhjendatud; riba on pärast paaritööd ja uudist.

## 5. Leht 3 „Kodus”: ülekanne ilma näidiseta

- Uus olukord, sama oskus. Näidist ei ole. Inimene võib olla uus (Oleg, Ivan …) või tuttav (Helgi, Kadri), kui
  **olukord** on uus.
- Info, mida tunnis andis partner, on kodus `printSteps: true` abis („iseseisvaks õppimiseks ja kontrolliks”) — kasutada
  pärast oma katset.
- Kirjutamisülesanne: adressaat, eesmärk, sõnade arv (`chat` `replyPrompt` + `minWords`; `B.writing` loeb lauseid —
  siis kirjuta lausete arv), mida lisada (näide 001: „Vasta Kadrile 40–60 sõnaga. Kirjuta,
  kuhu tahaksid kolida ja miks. Kui sa pole veel otsustanud, selgita, mille vahel valid …”). Ka „ei tea veel” peab olema
  võimalik vastus.
- Harjuta (äpp) kordab **ainult toimunud tundide** sõnu ja grammatikat, mitte ette (mälu „harjuta-review-only”).

**Valmis, kui:** ülesanne on uues olukorras; seda saab teha ilma tunni partnerita; iga harust tulnud õpilane saab
kirjutada ausa vastuse.

## 6. Võti: üks tulemus kolmes kohas, kõik harud läbi arvutatud

1. Võti on kolmes kohas ja annab sama tulemuse: õpilase leht (`answersAtHome` — ka `calc` tulemused, kui lehel on
   arvutus), õpetaja leht (`sources`, `hook`) ja `EXPLAIN` (on ainult `calc` plokkidel). Arvud tulevad konstantidest
   (samm 1.5).
1a. **Uutes tundides arvutab kõik võtme arvud `admin/course/v7Keys.js`** — käsitsi kirjutatud summat ei ole:
   ```js
   import { branchTable, keyLine, calcRows, byBranch, firstPayment, monthCost, budget, between, hours, euro } from '../v7Keys.js';
   const ROWS = branchTable(OFFERS, { enne: { money: 1500 }, parast: { money: 1200 } },
     (o, s) => ({ first: firstPayment(o), month: monthCost(o), left: s.money - firstPayment(o) }));
   // calc ploki read ja vastused:   calcRows(ROWS, ['first', 'month'], { scenario: 'enne' })
   // õpetaja leht / answersAtHome:  `Esimene makse — ${keyLine(ROWS, 'first', { scenario: 'enne' })}`
   // aeg (008): hours(between({ day: 'esmaspäev', time: '8.00' }, { day: 'esmaspäev', time: '18.00' })) === 10
   ```
   `branchTable` arvutab **iga haru × iga stsenaariumi** (enne / pärast uudist, allahindlusega / ilma, vahelejäänud tund)
   ja kukub, kui mõni arv puudub. `calc` hindab ainult arve: aeg kirjuta minutites või tundides (`hours()`), mitte
   „7.30”. Olemasolevaid mooduleid 1–3 parandab teine agent; neisse `v7Keys` ei ehitata enne, kui neid nagunii muudetakse.
2. **Arvuta iga haru ja iga variant läbi** (A/B/C, allahindlusega ja ilma, enne ja pärast uudist, vahelejäänud tunniga).
   Kirjuta `sources`-i valem ja tulemus („A 480 + 100 + 15 = 595 €”).
3. **Piirjuhud**: „enne kella 12” — kas 11.59 ja 12.00; kuupäeva arvestus esmaspäeva kell 8.00-st jne. (viga 008:
   „hambaarst samal päeval” lubas 34 h asemel 10 h ja 20 € võis põhjendatult maha võtta).
4. **Kui uudis teeb ühe variandi võimatuks**, ütleb võti, mida see haru teeb (uus plaan = täispunktid „Uus info”
   kriteeriumis); kui uudis teeb **kõik** variandid võimatuks, on tund vale — muuda andmeid.
5. Avatud ülesandel ei ole üht õiget vastust: kriteeriumid, mitu lubatud lahendust ja üks vaieldav näide õpetajale.
   Ära esita vaba vastust kui ühe võtmega küsimust.

**Valmis, kui:** iga arv võtmes on tuletatav konstantidest; iga haru tulemus on `sources`-is kirjas; kolm kohta ütlevad
sama; piirjuhud on lahendatud juhises endas.

## 7. Eesti keel B1

- Juhis ≤ ~25 sõna. Pikk loetelu → mitu lühikest küsimust (viga 012, 013).
- **Kuupäev ja kellaaeg on ühemõttelised**: päev + kellaaeg („esmaspäeval kell 18.00”), mitte „samal päeval”, „hiljem”.
- Sõnade täpsus: „valmis” ≠ „kätte” (015); tõend ≠ aeg arsti juures; ravimi toimeaine, tõendi andja, tähtajad, riigilõiv —
  õppenäide märgitud kui õppenäide (`Õppematerjal`).
- Tekstid on taseme jaoks kohandatud; fakte ei pea päriselt kontrollima (mälu „adapted-texts-no-fact-check”), aga
  mooduli sees peavad nad olema järjekindlad.
- Õpilase tekst eesti keeles; õpetaja leht vene keeles.

**Valmis, kui:** ükski juhis ei ületa ~25 sõna ilma põhjuseta; igal ajal on päev ja kellaaeg; arvud ja nimed on kõigis
plokkides samad.

## 8. Pildid ja heli

- Igal pildil on vastus küsimusele „Mida õpilane selle detaili tõttu teeb?” (tramm akna all = müra; ühisköök = jagamine).
  Kui pildi võib ära võtta ilma tööd muutmata — võta ära või asenda tabeli, ajajoone või skeemiga.
- Kontrollitavad arvud (hind, kellaaeg, number) on tekstina, mitte pildis. Väljamõeldud kuulutusel silt
  „Õppematerjal: kuulutused on väljamõeldud.”
- **V7 pildid on fotolaadsed genereeritud pildid** (omaniku V7 otsus; päris inimesi ei ole, nägusid ei ole teksti all,
  arve pildis ei ole) — `TEXTBOOK_ART_BIBLE.md` joonistiil ja `LESSON_SCENE_STANDARD.md` palett kehtivad õpiku
  illustratsioonidele, mitte V7 fotodele. Kaardid, skeemid, tabelid joonistab mootor (`routemap`, `calc`, `listings`)
  saidi värvides **sinine / must / valge** (omaniku standardi roheline proovipalett `#135C55` V7-s ei kehti).
  Failid `crm-v2/public/textbook-art/b1v7/<lessonId>/*.webp`.
- **Pildi lähteülesanne** (AGENTS.md nõue) V7-s: moodulifailis pildi juures `alt` (mis on pildil, faktid ilma järelduseta)
  + kommentaar `// brief: <kaader, detail, funktsioon>`; funktsioon ka õpetaja lehel (`purpose`).
- Häälsõnumid: `tools/v7-audio/clips.mjs` + `build.mjs` (TartuNLP Neurokõne) → `crm-v2/public/audio/<lessonId>/`. Tekst
  moodulifailis (`transcript`) ja `clips.mjs`-is on sõna-sõnalt sama. **Häälsõnumis on arvud sõnadega** („kell kuus
  õhtul”, „viieteistkümnendal septembril”), sest nii loeb hääl; trükitud allikates (kuulutus, kaart, SMS) numbritega.
  Mõlemad peavad olema ühemõttelised (päev + kellaaeg). Ekraanil on tekst nupu „Näita teksti” taga (ka õpetajal),
  paberil ei trükita (õpetaja loeb).
- Ainult uued klipid: `node tools/v7-audio/build.mjs --only <klipi id | tunni id>[,…]` (nt `--only b1v7-034,kadri-6`);
  enne `--list` — kuivkäivitus, näitab klippe ja TTS-päringute arvu, võrku ei kasuta. Eksami kuulamine:
  `node tools/listening-audio/plan.mjs` / `build.mjs --only <lessonId>` — käivituvad tavalise `node`-iga (ilma
  laadijata; `courseSheet.js` ei impordi enam JSX-plokke, vt `engine/taskTypes.js`).
- Eksami kuulamine `lockPlays`-iga (Harno L3/L4): õpilane näeb „Näita teksti” alles kontrollitud lehel (või kui õpetaja
  tunnis näitab), mitte pärast kuulamist; õpetajal nagu varem.

**Valmis, kui:** igal pildil on funktsioon kirjas (`alt` + õpetaja lehel); arvud on tekstina; heli tekst = moodulifaili
tekst.

## 9. Telefon, ekraan, A4 ja andmekuju

- `planning`: **üks tekstiväli rea kohta.** Kaldkriips sildis ei tee veerge; iga eraldi vastus (enne/pärast, jah/ei, iga
  päev) on eraldi rida (viga 009, 012).
- Paberil: nupud, mängijad, XP, „Ava” kaardid ei trüki; Abi = üks rida; uudis on õpetaja kaart (paberil ja suletuna
  ainult „Uudis!”, `twist.title` näidatakse alles avatult). Kirjutamiseks piisavalt ridu (100–120 sõna ≈ 16–20 rida):
  V7 kursustel annab mootor `examwriting` / `guidedletter` plokile ise rea ~6 sõna kohta (`courseSheet.js`
  `withHandwritingLines`; 110 sõna → 19 rida), `data.lines` käsitsi pole vaja. Ei ole peaaegu tühje lehekülgi ega
  pooltühje ridu (001 Kodus, 005 Vali lk 2). Rida, mis jääb lehest veidi puudu, jääb trükis samale lehele (väiksemad
  vahed, vajadusel kuni 6 % väiksem — `pageSplit.js` `PRINT_FIT`); enesekontroll ei jää üksi viimasele lehele
  (`review.mjs` `aloneSelfCheck`).
- Infogap kaardis algab tühja reaga (`\n\n`) uus lõik („**Rollivahetus:** …” eraldi).
- Kus asub mis plokk: eesmärgi lause = `text` plokk `NNN_d_goal` (näide 001); suuline arutelu = juhis ülesande lõpus
  („Arutage paaris …, siis kirjuta”) + `teach(...)` märkus; esimene kiire otsus = `decision` Vali lehel enne Märkat.
- „Rolli B numbrid ei ole rolli A kaardil” tähendab: **kogu õpilase leht** enne paaritööd (A kaart, Abi, kriteeriumid,
  pealkirjad) ei sisalda B kaardi arve; `course.test.js` kontrollib ainult `roleA` teksti.
- Telefonis 390 px: horisontaalset kerimist ei ole; tekst ≥ 12 px (standard: põhitekst ≥ 16 px); kaardi sildid peavad
  olema loetavad (kaart joonistub `viewBox` 0–100 — sildid kahanevad, kontrolli pildilt).
- **Firestore ei salvesta massiivi massiivis.** Paar = `{ label, value }`, mitte `[label, value]` (viga 002: „Nested
  arrays are not supported” määramisel). Test `admin/course/firestoreShape.test.js`.

**Valmis, kui:** `review.mjs` (samm 10) ei leia `hscroll`, `printUi`, `leak`, `emptyPage`, `aloneSelfCheck` ega `console` vigu ning oled iga
`smallText` / `overlap` leiu pildilt üle vaadanud; `firestoreShape.test.js` on roheline.

## 10. Enesekontroll

1. Käi läbi `docs/V7_LESSON_CHECKLIST.md` (iga punkt; ✅ punktid kontrollib test, ülejäänud sina).
2. Testid: `cd crm-v2 && npx vitest run src/features/worksheet-generator` — roheline (V7 väravad `course.test.js`-is,
   kvaliteedibaas, `firestoreShape.test.js`). Uue V7 vea liigi puhul vt samm 13.
3. **Pildid:** `node tools/v7-review/review.mjs b1v7-NNN [b1v7-MMM …]` (kaustas repo juur; vajab `cd e2e && npm ci` ja
   Playwrighti Chromiumi; macOS-is teeb A4 piltideks `swift`). Ilma `--out`-ita saab iga käivitus oma kausta
   (`.v7-review/<aeg>-<tund>-<pid>`); `--out` puhul pane kausta nimesse mooduli id (nt `…/b1v7-m07-rev1`), mitte
   ühist „rev1” — paralleelsed agendid kirjutasid muidu üksteise `report.md` üle. Tühja esimese A4 lehe korral trükib
   robot lehe teist korda. Teeb igast lehest: õpetaja ekraan 1000 px, õpilase
   telefon 390 px, päris A4 trükk (PDF + iga lehekülg PNG-na), lõigud ≤ 2400 px, ja `report.md` / `report.json`.
4. **Vaata iga pilt ise läbi** õpetajana tunni järjekorras: kas kõik vajalik on ülesande kõrval; kas vastused või
   häälsõnumi tekst ei paista ette; kas sildid ei kattu; kas tund viib rääkimiseni.

**Valmis, kui:** kontrollnimekiri on läbitud; testid rohelised; `review.mjs` aruandes ei ole parandamata leide (või iga
leid on põhjendatud PR-i kirjelduses); oled iga pildi ise läbi vaadanud.

## 11. Retsensioon piltide järgi

- Retsensendid: **didakt** (agent) ja **Astra** (`~/.keelesepp-helpers/astra.sh -w --skip-git-repo-check -C <kaust>
  --add-dir <repo> -i <pildid> -- "<palve>" < /dev/null` — `< /dev/null` on kohustuslik). Kui Astra ei ole 30 min
  kättesaadav, piisab didaktist.
- Saada **pildid** `review.mjs` kaustast, mitte ainult kood. „Visuaali” hinnet ilma piltideta ei arvestata.
- Palve: „Läbi leht õpetajana tunni järjekorras. Hinda 0–10: metoodika, visuaal, eesti keel, V7, seotus. Iga hinde < 8
  kohta täpne parandus. Kontrolli: kõik ülesandeks vajalik on kõrval; vastused / häälsõnumi tekst ei paista ette;
  sildid ei kattu; tund viib rääkimiseni; iga haru on tehtav. Lõpus rida „принят: да/нет”.”
- Lävi: iga kriteerium ≥ 8/10 ja „принят: да”. Iga parandus → uued pildid → uus ring.
- **Kes mida:** didakt vaatab iga tunni pildid kohe pärast tunni valmimist; **Astra kontrollib mooduli tervikuna** (kõik
  5 tundi, sh harude ahel tunnist tundi), kui mooduli kõik tunnid on didaktilt „принят: да” (omanik 17.12).

**Valmis, kui:** viimases ringis on iga kriteerium ≥ 8 ja „принят: да” vähemalt didaktilt (ja Astralt, kui ta oli
kättesaadav); pildid ja otsus on PR-i kirjelduses või `CLAUDE_V7.md`-s viidatud.

## 12. Ühendamine ja avaldamine

1. PR (draft → valmis), lühike eestikeelne kirje `docs/PROJECT_STATE.md`-sse. Roheline CI → ühendamine ja release
   (omaniku masinas `~/.keelesepp-helpers/chain/chain3.sh "PR:worktree"`).
2. **Avaldamine Õppevarasse** (omaniku masinas, teenusvõti ainult `GOOGLE_APPLICATION_CREDENTIALS` kaudu, mitte kunagi
   välja trükkida): värske `origin/main` → kursuse dump (`zz-dump.test.js` ajutiselt `crm-v2/src/`-is,
   `COURSE=<kursus> OUT=<json> npx vitest run src/zz-dump.test.js`, siis kustutada) → `publish-b1-meta.cjs <json>` kuivkäivitus
   → `APPLY=1` → uus kuivkäivitus näitab „same”. **Viimase muudatuse kuupäev uueneb** — õpetajad näevad, kus on uus
   materjal. Uued tunnid: `v7-lessons-create*.cjs` (ainult loob, ei kirjuta üle). Need skriptid on omaniku masinas
   (`~/.keelesepp-helpers/`), mitte repos; agent ilma selle masinata avaldada ei saa — kirjuta PR-i, mida avaldada.
3. Avalda ainult pärast sammu 11 „принят: да”.

**Valmis, kui:** PR on ühendatud ja release läbi; Õppevara kuivkäivitus näitab „same”; kuupäev on uus;
`PROJECT_STATE.md`-s on kirje.

## 13. Õppimise ring: iga uus vea liik saab reegli, kontrolli ja näite

Kui retsensent, õpetaja või omanik leiab vea, mis **ei ole** veel `V7_LESSONS_LEARNED.md`-s:
1. lisa rida `V7_LESSONS_LEARNED.md`-sse (liik → reegel → kuidas püütakse → staatus);
2. lisa reegel `V7_LESSON_CHECKLIST.md`-sse (ja vajadusel siia samm);
3. kui viga on masinaga leitav — test (`course.test.js` V7 väravad, `firestoreShape.test.js`) või `review.mjs` kontroll;
   test peab **vana näite peal kukkuma** ja parandatu peal läbima;
4. kui ei ole masinaga leitav — konkreetne käsitsi stsenaarium retsensendi palvesse (samm 11).

Teeb see, kes vea parandab, samas PR-is.

**Valmis, kui:** uuel vea liigil on rida, reegel ja kas test (kukub vana näite peal) või kirjutatud käsitsi stsenaarium.

## Moodul tehniliselt

- Fail `crm-v2/src/features/worksheet-generator/admin/course/<kursus>/moduleNN.js`; registreerimine
  `courseModules.<kursus>.js` (`MODULES` massiivi lõppu). `MODULE` väljad: `id` (`<kursus>-module-NN`), `course`,
  `title`, `level`, `design: 'v3-stations'` (mootori jaamade paigutus, V7 kasutab seda), `phaseLabels` / `phases`
  (Vali / Otsusta / Kodus) — kopeeri `b1v7/module03.js`-ist. `LESSONS` (iga tund: kolm lehte + `teacherPage`), `EXPLAIN`.
- Abifunktsioonid faili alguses (`purpose`, `block`, `stage`, `carry`, `missed`) — kopeeri näidismoodulist, ära muuda.
- Tase: `b1v7` on A2 → B1 kursus, sihttase B1 kõigis moodulites; `CEFR_A2_B1_LEARNING_STANDARD.md` tundide numbrid
  (A2 kursuse 100 tundi) `b1v7` numbritega ei kattu — kasuta selle B1 nõudeid. Grammatikatelg: üks mooduli kohta, mooduli
  päises (näide `module02.js`: „Grammar axis of the module …”); Harjuta kordab ainult toimunud tundide sõnu.
- `qualityBaseline.json`: vana disaini väravate teadaolevad kõrvalekalded V7 moodulitele; uus moodul lisab oma rea
  ainult siis, kui test seda nõuab, ja kirjutab PR-i miks.

## Paralleelne töö (mitu autorit korraga, omanik 17.12)

1. **Igal kursusel omad failid:** `admin/course/<kursus>/`, oma `courseModules.<kursus>.js`, oma pildikaust
   `crm-v2/public/textbook-art/<kursus>/` ja helikaust `crm-v2/public/audio/<lessonId>/`. Teise kursuse faile ei muudeta.
2. **Ühiseid plokke tootmise ajal ei muudeta:** `engine/blocks/v7.jsx`, `engine/learnerSheet.js`, `engine/registry.js`,
   CSS, `blocks.js`, `v7Keys.js`, `course.test.js` üldosa. Kui on vaja parandust või uut võimalust, kirjuta taotlus
   `CLAUDE_V7.md`-sse (mis, miks, millises tunnis, näide) — UI agent teeb selle eraldi PR-is.
3. **`qualityBaseline.json` ja `docs/PROJECT_STATE.md`** uuendatakse enne ühendamist värskelt `main`-ilt
   (`git merge origin/main`); konflikti korral jäetakse **mõlemad** kirjed.
4. **Ühendamine ainult `chain3`-ga, üks PR korraga** (CI → merge → release); järgmine PR teeb enne `git merge origin/main`.
5. Õppevarasse avaldab iga autor ainult oma kursuse (`COURSE=<kursus>`), pärast oma PR-i release'i.

**Valmis, kui:** PR muudab ainult oma kursuse faile (+ `PROJECT_STATE.md`, vajadusel `qualityBaseline.json`); ühiste failide
vajadus on `CLAUDE_V7.md`-s taotlusena.
