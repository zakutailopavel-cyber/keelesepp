# V7 tunni enesekontroll (autor, enne retsensiooni)

Kogutud retsensentide korduvatest märkustest (tunnid 1–5, moodulid 2–3, kaks „8/10” ringi, detsember 2026).
Läbi enne, kui tund läheb retsensiooni. ✅ = kontrollib test `course.test.js` („V7 gates”); ülejäänu kontrollib autor.

## Sisend ja seos eelmise tunniga

1. **Meenuta: kõigepealt peast, siis võrdlus.** Juhis: „Vasta kõigepealt peast. Seejärel võrdle oma vastust eelmise tunni
   märkmetega.” Ära näita eelmise tunni plaani enne vastust.
2. ✅ **Tund jäi vahele.** Igal tunnil peale 001 on plokk `NNN_d_nolesson` („Mul jäi eelmine tund vahele (tund N).”) või
   `NNN_d_default` selge näitega, millega saab tunni teha.
3. **Iga eelmise otsuse haru viib tehtava ülesandeni**, ka loobumine (näide: „E · ei võta lisatööd” → „Mul ei ole
   vahetust”). Kontrolli kõiki variante A/B/C/E läbi, mitte ainult tugevat vastust.
4. ✅ **Otsus lahkub paberil.** Otsusta lõpus riba `NNN_p_carry` „Minu otsus → järgmine tund” (pärast paaritööd ja uudist).
   Kui otsus valmib alles kodus, ütle ribal, mida pärast kodutööd lisada.
5. Õpilase varasemate otsuste automaatset ülekannet käsitsi ei ehita — see on salvestuskihi etapp (V7 samm 4).

## Info ja võti

6. ✅ **Uudis ei tule enne aega.** Twist ei ole esimesel lehel ega enne paaritööd. Uut infot ei avalda ka kaardid,
   pealkirjad, fotoallkirjad, kriteeriumid ega võtme read, mida õpilane näeb enne uudist. Repliik, mida partner ütleb
   ootamatult, on ainult partneri kaardil või õpetaja märkuses.
7. **Üks võti kolmes kohas.** Õpilase leht (`answersAtHome`), õpetaja leht (`sources`, `hook`) ja `EXPLAIN` annavad
   sama tulemuse. Arvuta summad üle kõigi variantide ja harude (A/B/C, allahindlusega ja ilma).
8. **Kuupäevad ja kellaajad on ühemõttelised**: päev + kellaaeg („esmaspäeval kell 18.00”), mitte „samal päeval”.
   Ajavahe arvutus peab tulema ühtemoodi igaühel.
9. **Rolli kaart annab vastuse ainult küsimise peale** (nt number LT-42 ainult, kui küsiti kirjalikku kinnitust); võti
   ütleb, mida arvestada, kui ei küsitud.

## Tööväljad ja hindamine

10. **`planning` = üks tekstiväli rea kohta.** Kaldkriips sildis ei tee veerge. Iga eraldi vastus („enne” / „pärast”,
    jah / ei, iga päev) on eraldi rida.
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

## Enne retsensiooni (kohustuslik, omanik 2026-12-17)

- **Ekraanipildid igast lehest** (discover / practice / transfer) kolmes vaates: ekraan 1000 px (õpetaja), telefon 390 px
  (õpilane), A4 — `node e2e/zz_v7shots.mjs <port> <kaust> b1v7-NNN …` (A4 teeb `zz_pdf5`). Autor vaatab iga pildi ise läbi
  enne saatmist.
- Pildid lähevad retsensendile (`astra.sh -i`). Palve: läbi leht õpetajana tunni järjekorras — kas kõik ülesandeks vajalik
  on selle kõrval, kas vastused või häälsõnumi tekst ei paista ette, kas sildid ei kattu, kas tund viib rääkimiseni.
  „Visuaali” hinnet ilma piltideta ei arvestata.
- Õppevarasse avaldatakse ainult pärast piltidega retsensiooni „принят: да”.
- ✅ Abi (`hints`) nimetab ainult neid inimesi, kes on kõrvalolevas ülesandes; ✅ infogap'i rolli B numbrid ei ole rolli A
  kaardil; häälsõnumi tekst on ekraanil peidus nupu „Näita teksti” taga (ka õpetajal; `engine/blocks/v7.test.jsx`).

- `cd crm-v2 && npx vitest run src/features/worksheet-generator` — roheline (V7 väravad, kvaliteedibaas, st-opening).
- Lehelabor 390 px ja A4: horisontaalset kerimist ei ole, konsoolivigu ei ole.
