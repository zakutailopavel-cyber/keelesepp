# V7 — õppetunnid: vea liik → reegel → kuidas püütakse

Iga rida on päris viga, mis 17.12.2026 jõudis retsensenti, omanikuni või tundi. Eesmärk: **ükski liik ei kordu.**
Tööjärjekord: `docs/V7_LESSON_PLAYBOOK.md`; reeglid autorile: `docs/V7_LESSON_CHECKLIST.md` (punktide numbrid allpool).

Staatus: **masin** = test või `tools/v7-review/review.mjs` leiab selle; **käsi** = autor / retsensent kontrollib piltide või
võtme järgi kirjeldatud stsenaariumiga; **avatud** = süsteem ei kaitse veel.

| # | Vea liik (näide) | Reegel (CHECKLIST) | Kuidas püütakse | Staatus |
|---|---|---|---|---|
| 1 | **Visuaali hinnati koodi järgi**; 001 läks tundi segase järjekorraga (kaart → Mari → foto → Artur → Abi → küsimus) | Enne retsensiooni; PLAYBOOK samm 10–11 | `review.mjs` pildid; retsensioon ainult piltidega; „принят: да” enne avaldamist | masin (pildid) + käsi |
| 2 | **Avasta järjekord**: eesmärk puudus enne allikaid; Abi oli teise ülesande kõrval | 15, 17 | `course.test.js` „V7 lesson 001 Avasta order” (001 regressioon); teiste tundide puhul käsi | masin (001) + käsi |
| 3 | **Abi nimetas inimesi, keda kõrvalolevas ülesandes ei ole** | Enne retsensiooni, ✅ Abi | `course.test.js` V7 gates | masin |
| 4 | **Häälsõnumi tekst paistis enne kuulamist** (ka õpetaja ekraanil projektoris) | Enne retsensiooni | `v7.test.jsx` (tekst „Näita teksti” taga); `review.mjs` `leak` (telefon + trükk) | masin |
| 5 | **Uudis tuli enne aega** / kriteeriumid ja Märka reetsid uudise arvud | 6 | `course.test.js` (uudis mitte enne paaritööd); `review.mjs` `leak`; reetmine tekstis — käsi | masin + käsi |
| 6 | **Rolli B numbrid rolli A kaardil** | ✅ infogap | `course.test.js` V7 gates; õpilase koopias ainult oma kaart (`roleCards.js`) | masin |
| 7 | **Massiiv massiivis** → määramine kukkus („Nested arrays are not supported”, 002) | 16 | `firestoreShape.test.js` (kukub vana kuju peal) | masin |
| 8 | **Otsuse haru ei viinud järgmise tunnini** (005 → 006 „ei võta lisatööd”; 014 → 015 SMS vs e-post) | 3 | käsi: harude tabel (PLAYBOOK samm 1) + `v7Keys.branchTable` iga haru kohta | käsi |
| 9 | **Meenutati fakti, mida õpilase loos ei pruugi olla** (009, 011, 015) | 3a | käsi: mooduli tabel „kus fakt luuakse” | käsi |
| 10 | **Vahelejäänud tunniga ei saanud tundi teha** | ✅ 2 | `course.test.js` (`_d_nolesson` / `_d_default`) | masin |
| 11 | **Otsus ei lahkunud paberil** (riba puudus või oli enne uudist) | ✅ 4 | `course.test.js` (`_p_carry` pärast paari ja uudist); järjekord kõigi uudiste suhtes — käsi | masin (osaliselt) |
| 12 | **Kahemõtteline aeg** („hambaarst samal päeval” → 34 h asemel 10 h, 20 € vahe; 008) | 8 | `v7Keys.between` / `before` + käsi tekstis | masin (arvutus) + käsi |
| 13 | **Võti erines kolmes kohas** / üks haru arvutamata (001 tuba 300 €, 005 B allahindlusega) | 7 | uutes tundides `v7Keys.branchTable` → `keyLine` / `calcRows` | masin (uued tunnid) |
| 14 | **Uudis nõudis otsuse muutmist** (009, 015) — õige jäämine sai vähem punkte | 11, 11a | käsi: kriteeriumid iga põhjendatud otsuse eest | käsi |
| 15 | **Kaldkriips sildis „veergudena”**, üks väli neljale vastusele (009, 012) | 10 | käsi + `review.mjs` pildid täidetud lehega | käsi |
| 16 | **Trükis nupud / „Ava” kaardid / tühjad leheküljed** (001 Kodus tühi lk, 005 Vali lk 2 13 %) | 9 (PLAYBOOK) | `review.mjs` `printUi`, `emptyPage` | masin |
| 17 | **Telefonis liiga väike tekst** (kaardi sildid 6 px, „Ava ainult siis …” 10,7 px) | 9 (PLAYBOOK) | `review.mjs` `smallText` | masin (leitud, parandamata — vt audit) |
| 18 | **Märka muster dikteeris lõpu** („…-sse / -le” pärast „kesklinna”) | PLAYBOOK samm 3 | käsi | käsi |
| 19 | **Ebatäpsus meditsiinis / õiguses** („valmis” ≠ „kätte”, tõend ≠ aeg arsti juures) | 12 | käsi | käsi |
| 20 | **Pikk loetelu B1 küsimusena** (012_p_deal, 013_p_demand) | 14 | käsi | käsi |
| 21 | **Retsensendi „otsus” edastati omaniku otsusena** (paus) | — | omaniku otsused ainult omanikult; `CLAUDE_V7.md` kinnitus | käsi |
| 22 | **Pildi- ja printimisskriptid olid repo väljas** (`zz_*.mjs`) — teine agent ei saanud korrata | PLAYBOOK samm 10 | `tools/v7-review/review.mjs` repos | lahendatud |

## Protsess (iga uus vea liik)

1. Kes vea parandab, lisab **samas PR-is** rea siia: liik (konkreetse näitega: tund ja ploki id), reegel, kuidas püütakse,
   staatus.
2. Reegel läheb `V7_LESSON_CHECKLIST.md`-sse (uus number või täiendus) ja vajadusel PLAYBOOKi „Valmis, kui …” tingimusse.
3. Kui masin saab seda leida: test (`course.test.js` V7 gates, `firestoreShape.test.js`, `v7Keys.test.js`) või
   `review.mjs` kontroll. **Test peab kukkuma vana näite peal** ja läbima parandatu peal — kirjuta PR-i, et see on
   kontrollitud.
4. Kui ei saa: konkreetne käsitsi stsenaarium retsensendi palvesse (PLAYBOOK samm 11), nt „mängi läbi õpilane, kes
   valis E”.
5. Kord nädalas (või iga mooduli lõpus): vaata „käsi” ridu — kas mõnest saab teha masina kontrolli.
