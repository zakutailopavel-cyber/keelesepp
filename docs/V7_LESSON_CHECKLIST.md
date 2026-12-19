# V7 tunni enesekontroll (autor, enne retsensiooni)

Kogutud retsensentide korduvatest märkustest (tunnid 1–5, moodulid 2–3, kaks „8/10” ringi, detsember 2026).
Läbi enne, kui tund läheb retsensiooni. ✅ = kontrollib test `course.test.js` („V7 gates”); ülejäänu kontrollib autor.
Läbi enne, kui tund läheb retsensiooni. ✅ = kontrollib masin (test `course.test.js` „V7 gates”, `firestoreShape.test.js`
või `tools/v7-review/review.mjs`); ülejäänu kontrollib autor. **Tööjärjekord ja „Valmis, kui …” tingimused:**
`docs/V7_LESSON_PLAYBOOK.md`. Iga punkti päritolu (milline viga): `docs/V7_LESSONS_LEARNED.md`.

Masinakontrolli piirid (Astra 17.12): `course.test.js` kontrollib ploki id **lõppu** (`_d_nolesson`, `_p_carry`) ja esimest
leitud paari / uudist; ta ei kontrolli, kas iga uudis on oma paaritöö järel ega kas riba on pärast lõplikku vastust.
✅ tähendab „masin püüab tavalise vea”, mitte „autor ei pea vaatama”.

## Sisend ja seos eelmise tunniga

1. **Meenuta: kõigepealt peast, siis võrdlus.** Juhis: „Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni
   märkmetega.” Ära näita eelmise tunni plaani enne vastust.
2. ✅ **Tund jäi vahele.** Igal tunnil peale 001 on plokk `NNN_d_nolesson` („Mul jäi eelmine tund vahele (tund N).”) või
   `NNN_d_default` selge näitega, millega saab tunni teha.
3. **Iga eelmise otsuse haru viib tehtava ülesandeni**, ka loobumine (näide: „E · ei võta lisatööd” → „Mul ei ole
   vahetust”). Kontrolli kõiki variante A/B/C/E läbi, mitte ainult tugevat vastust.
   vahetust”). Kontrolli **kõiki päris id-sid** (A/B/C, K/R/M, E, „ei tea veel”), mitte ainult tugevat vastust. Iga
   ülemineku kohta kirjuta: kus õpilane fakti loob, kuhu ta selle kannab, kus seda kasutatakse. Kontrolli ka loobumist,
   teist kanalit (SMS / e-post) ja vahelejäänud tundi kuni järgmise kaitseni.
2a. **`nolesson` näide on ühest stsenaariumist** (LESSONS_LEARNED 38): arvud `byBranch(…, { scenario })` kaudu; ära sega kuulutuse ja kaardi B arve.
3a. **Meenutamise küsimus küsib ainult fakti, mis õpilase loos kindlasti on** (viga 009, 011, 015). Kui fakt võis tekkida
   ainult küsimise peale (partneri kaart), on see eelmise tunni ribal või `nolesson` plokis.
4. ✅ **Otsus lahkub paberil.** Otsusta lõpus riba `NNN_p_carry` „Minu otsus → järgmine tund” (pärast paaritööd ja uudist). Riba on Otsusta **viimane ülesanne**: analüüs, uus olukord ja lõplikud tingimused tulevad enne riba, pärast riba ainult „Kontrolli end” (masin: „V7 order”). Riba vihje viitab ülesandele samal lehel, mitte teisele lehele.
   Kui otsus valmib alles kodus, ütle ribal, mida pärast kodutööd lisada.
4a. **Riba ja `nolesson` kannavad kaardi B fakti.** Kui järgmine tund vajab fakti, mida õpilane sai ainult küsides
   (kaart B), on ribal selle jaoks eraldi väli („Mida sain Tiinalt teada?”) ja järgmise tunni `nolesson` annab sama
   fakti koos tõenditega. Proovi: mängi järgmine tund läbi ainult riba ja `nolesson` põhjal. Mooduli päises on ainult
   päris ploki id-d (b2v7: ✅ `b2v7/header.test.js`). Näide: `b2v7/module01.js` päis.
5. Õpilase varasemate otsuste automaatset ülekannet käsitsi ei ehita — see on salvestuskihi etapp (V7 samm 4).

## Info ja võti

6. ✅ **Uudis ei tule enne aega.** Twist ei ole esimesel lehel ega enne paaritööd. Uut infot ei avalda ka kaardid,
   pealkirjad, fotoallkirjad, kriteeriumid ega võtme read, mida õpilane näeb enne uudist. Ka **Märka ja Reegli näitelaused** ei
   kasuta kaardi B ega uudise fakte (viga 033, 035 — `V7_LESSONS_LEARNED.md` 30). Repliik, mida partner ütleb
   pealkirjad, fotoallkirjad, kriteeriumid ega võtme read, mida õpilane näeb enne uudist. Ka `decision` variandid (nt kaardi B vabad ajad, uudise pakkumine) ja uudise pealkiri (`twist.title` trükib kohe) on neutraalsed: „Uudis! Uus sõnum.”, „Uus võimalus (kirjuta, kes)” (LESSONS_LEARNED 30). Repliik, mida partner ütleb
   ootamatult, on ainult partneri kaardil või õpetaja märkuses.
   Ka **plokid pärast uudist** (otsuse valikud, uus arvutus) on ekraanil nähtavad enne selle avamist: valikud on neutraalsed,
   uudise arv on õpilase vastus, mitte rida (viga 30, b2v7 008).
   Ka `decision`-i variandid, `instruction`, `reasonPrompt` ja kriteeriumid on lehel nähtavad enne uudise avamist: nimeta
   neis „uus info”, mitte uudise saatjat ega sisu (viga 23, b2v7 014/015).
7. **Üks võti kolmes kohas.** Õpilase leht (`answersAtHome`), õpetaja leht (`sources`, `hook`) ja `EXPLAIN` annavad
   sama tulemuse. Arvuta summad üle kõigi variantide ja harude (A/B/C, allahindlusega ja ilma).
8. **Kuupäevad ja kellaajad on ühemõttelised**: päev + kellaaeg („esmaspäeval kell 18.00”), mitte „samal päeval”.
   Ajavahe arvutus peab tulema ühtemoodi igaühel.
   sama tulemuse. Arvuta summad üle kõigi variantide ja harude (A/B/C, allahindlusega ja ilma). **Uutes tundides tulevad
   kõik võtme arvud `admin/course/v7Keys.js`-ist** (`branchTable` → `keyLine` / `calcRows`), mitte käsitsi. Kontrolli ka
   `help`, kaarte ja skaalat; hinda võtme näidet enne ja pärast uudist, ka siis, kui sobiv otsus jääb samaks.
8. **Kuupäevad ja kellaajad on ühemõttelised**: päev + kellaaeg („esmaspäeval kell 18.00”), mitte „samal päeval”.
   Ajavahe arvutus peab tulema ühtemoodi igaühel. Piirjuht: „enne kella 12” — 11.59 jah, 12.00 ei (`v7Keys.before`).
6a. **Ka otsuse variandid ja rolli A küsimused ei reeda kaarti B ega uudist** (viga 029): `decision`-i sildid on nähtavad enne paaritööd — „Vahetan M-suuruse vastu”, mitte „Vahetan halli M vastu”. Ükski allikas enne uudist ei tee varianti juba võimatuks (030: „nägin sind jopega” = jope kantud). Raha alati kahe kohaga (`euro()`), võtmes „saan tagasi” ja „maksan” eraldi.
6b. **Märka ja Reegli näitelaused ei ole sama tunni drilli ega kirjutamisülesande vastused** ega kaardi B laused
   (LESSONS_LEARNED 37). Ka `planning` küsimused, riba väljad ja „Kodus” ülesanded, mis trükis on enne uudist, ei nimeta
   uudise sisu ega saatjat (38): „Mis muutus uue info pärast?”.
6d. **Kontrolli vastuste read (kuulamine, lugemine, vormid) tulevad ploki andmetest**, mitte käsitsi (LESSONS_LEARNED 41).
6c. **Abi seisab täislaiuses kohe oma ülesande all** ega vasta kõrvaloleva häälsõnumi `listenFor` küsimusele (39).
   Rolli A kaart annab partneri nime, kui väli või riba seda küsib („Rasmus ütles, et …”, 40).
6b. **Ka tööväljade sildid ei reeda uudist** (LESSONS_LEARNED 37): `reasonPrompt`, „Uus info” kriteerium, riba väljad ja uudise järel olev ülesanne on paberil nähtavad enne uudise avamist — „mida uus info muudab”, mitte uudise arv või nimi. Analüüsi ja „Uus olukord” näide ei anna sama lehe ülesande vastust (38).
9. **Rolli kaart annab vastuse ainult küsimise peale** (nt number LT-42 ainult, kui küsiti kirjalikku kinnitust); võti
   ütleb, mida arvestada, kui ei küsitud.
9b. **Rollivahetuse faktid ei ole kaardil A** (viga 69): paberil näevad kaarti A mõlemad. Rollivahetuses vastaja faktid on
    õpetaja väikesel kaardil (`teach(...)` märkus), kaardil A ainult „Õpetaja annab sulle väikese kaardi”.

## Tööväljad ja hindamine

10. **`planning` = üks tekstiväli rea kohta.** Kaldkriips sildis ei tee veerge. Iga eraldi vastus („enne” / „pärast”,
    jah / ei, iga päev) on eraldi rida.
    jah / ei, iga päev) on eraldi rida. Eristada iseseisvat vastust ja mitme arvu kirjutamist etteantud vormis (anna
    näidis „päevi / rent / kokku”). Kontrolli **täidetud** lehte telefonis ja A4-l.
11a. **Uudis ei pea otsust muutma.** Kontrollitakse, kas õpilane mõistis tagajärge; põhjendatud „jään oma otsuse juurde”
    saab täispunktid (viga 009, 015). Kui uudis teeb ühe variandi võimatuks, ütleb võti, mida siis arvestada.
11. **Kriteeriumid annavad punkte iga põhjendatud otsuse eest** (ka ootamine, loobumine, edasilükkamine). 1 punkt
    osalise tulemuse eest, kui on vähemalt üks tehtav samm.
12. **Meditsiinis ja õiguses ei ole ebatäpsusi**: ravimi toimeaine, tõendi andja, tähtajad, riigilõiv — õppenäide
    märgitud kui õppenäide; tõend ei ole sama mis aeg arsti juures.
13. **Foto ainult funktsiooniga** (sellest loetakse midagi välja). Muul juhul tabel, ajajoon või skeem.
15. **Avasta järjekord**: eesmärk → materjal rühmiti (kaart + linnaosade fotod faktidega, siis häälsõnumid kõrvuti) →
    ülesanne ja selle kõrval Abi → suuline arutelu enne tabelit („Arutage paaris või õpetajaga …, siis kirjuta”).
14. B1 juhis ≤ ~25 sõna; kõne 120–240 s; paaritööl `teach(...)` märkus üks-ühele tunniks.
16. **Esialgne valik enne uudist on paberil eraldi väljal** (nupud või „Valin: … / Sest: …”), et pärast uudist oleks
    näha, mis muutus. Uudis (`twist`) on paberil alati „Õpetaja loeb uudise ette. Kirjuta see siia:” — uudise teksti
    trükis ei ole (ka brauseri printimisel; `v7.css` peidab `.v7-twist-screen`).
17. **Ühised parandused käivad `b1v7/finish.js`-is** (`finishV7`): vastuste plokk „Kodus” lehe lõpus, Abi trükis, riba
    enne kriteeriume, „Uus info” kriteerium ilma uudist nimetamata, ≥ 2 rida, „Mida kuulsid?” väli häälsõnumi juurde.
14. B1 juhis ≤ ~25 sõna; pikk loetelu → mitu lühikest küsimust. Kõne: lühike vahetus 30–60 s, lühendatud kõne ~90 s
    (taimer sama vahemikuga), kaitse 120–240 s. Paaritööl `teach(...)` märkus üks-ühele tunniks.
16. ✅ **Andmekuju:** massiivi massiivis ei ole (paar = `{ label, value }`) — `firestoreShape.test.js`.
17. **Avasta algus:** enne esimest allikat on lühike juhis õpilase keeles (kellele ja miks). Avastamisega tunnis algab
    vaatlusküsimusega, mis reeglit ette ei ütle.
18. **Fakt ülesande kõrval, mitte ainult Abis** (LESSONS_LEARNED 39): iga arv / kuupäev, mida ülesanne nõuab, on allikas või eesmärgis; Abi ainult juhatab.
19. **Kaitse ja proovieksami R/L võti ainult õpetaja lehel** (LESSONS_LEARNED 40): mitte `answersAtHome`-is samal lehel, kus on „Tee ilma abita”.
20. **Näitelaused on tõesed tunni allika suhtes** (LESSONS_LEARNED 41): Märka ei ütle „kasvanud”, kui joonisel on üks aeg.

18. **Abi ei anna vastust ega vale skeemi.** `calc` Abi näide arvutab veergu, mida ülesanne ei küsi (või näitab ainult valemit); Märka pealkiri ja read ei sisalda teise grammatikateema vorme (nt -takse rõhu teemas), sest mootor lisab nende järgi skeemi (LESSONS_LEARNED 37–38). Analüüsi `decision` `reasonPrompt` ei nimeta õiget varianti („teise”), vaid küsib „Miks valisid just selle?” (39).
18. **Haru vaikeväärtus ei lähe hiljem vastuollu** (LESSONS_LEARNED 37): kui tund ütleb „kui sa ei valinud, siis …” või
    `nolesson` annab näite, kontrolli mooduli järgmisi tunde — sama inimene või fakt ei tohi seal olla teistsugune.
19. **Uudis, mis nõuab arvutust, saab kirjutamise koha** (`reasonPrompt`: „pärast uudist: … €”); „Uus info” kriteeriumi
    read ütlevad „uus info”, mitte uudise sisu (LESSONS_LEARNED 38).

## Enne retsensiooni (kohustuslik, omanik 2026-12-17)

- **Ekraanipildid igast lehest** (discover / practice / transfer) kolmes vaates: ekraan 1000 px (õpetaja), telefon 390 px
  (õpilane), A4 — `node e2e/zz_v7shots.mjs <port> <kaust> b1v7-NNN …` (A4 teeb `zz_pdf5`). Autor vaatab iga pildi ise läbi
  enne saatmist.
  (õpilane), päris A4 trükk — `node tools/v7-review/review.mjs b1v7-NNN …` (✅ leiab horisontaalse kerimise, < 12 px
  teksti, kattuvad sildid, trükki jäänud nupud, enne aega nähtava häälsõnumi teksti / uudise, peaaegu tühjad A4
  leheküljed, üksi viimasele lehele jäänud enesekontrolli (`aloneSelfCheck`), konsoolivead). Autor vaatab iga pildi ise läbi enne saatmist.
- Pildid lähevad retsensendile (`astra.sh -i`). Palve: läbi leht õpetajana tunni järjekorras — kas kõik ülesandeks vajalik
  on selle kõrval, kas vastused või häälsõnumi tekst ei paista ette, kas sildid ei kattu, kas tund viib rääkimiseni.
  „Visuaali” hinnet ilma piltideta ei arvestata.
- Õppevarasse avaldatakse ainult pärast piltidega retsensiooni „принят: да”.
- ✅ Abi (`hints`) nimetab ainult neid inimesi, kes on kõrvalolevas ülesandes; ✅ infogap'i rolli B numbrid ei ole rolli A
  kaardil; häälsõnumi tekst on ekraanil peidus nupu „Näita teksti” taga (ka õpetajal; `engine/blocks/v7.test.jsx`).

- `cd crm-v2 && npx vitest run src/features/worksheet-generator` — roheline (V7 väravad, kvaliteedibaas, st-opening).
- Lehelabor 390 px ja A4: horisontaalset kerimist ei ole, konsoolivigu ei ole.
- `review.mjs` aruandes ei ole parandamata leide (või on iga leid PR-is põhjendatud).
- **Hinnatava kodutöö võti ei ole õpilase lehel** (viga 71): kaitse- ja proovitunni R/L/W/S vastused ainult õpetaja lehel.
- **L1 klipp 35–45 s** (viga 72): kontrolli `listeningAudio.json` `seconds` pärast ehitust; ~80–95 sõna klipi kohta.
- **Allmärkus ülaindeksiga (¹)**, mitte `\*` (viga 70): tekstiplokk trükib kaldkriipsu.
