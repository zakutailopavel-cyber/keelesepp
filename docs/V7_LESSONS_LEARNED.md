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
| 16 | **Trükis nupud / „Ava” kaardid / tühjad leheküljed** (001 Kodus tühi lk, 005 Vali lk 2 13 %). Põhjus 1: peidetud mõõtekoopia (`.ws-measure`, kogu lehe kõrgune) venitas trükitud dokumenti → tühi viimane leht (001, 002, 005, 010; 18.12 parandatud `sheet.css` print). Põhjus 2: ühe ploki üleminek järgmisele lehele (010 Avasta, dekoratiivne foto eemaldatud) või sunnitud lehevahetus (vastused „Kodus” eraldi lehel, 002 kuulutused) | 9 (PLAYBOOK); CHECKLIST 13 | `review.mjs` `printUi`, `emptyPage` — **ka viimane leht** (enne loeti tühja viimast lehte labori omaks) | masin |
| 17 | **Telefonis liiga väike tekst** (kaardi sildid 6–9,8 px, „Ava ainult siis …” 10,7 px, „Sõnumid” 10 px, „Lisatud eile” 10 px) ja **lõigatud graafik** (b2v7 viimane tulp) | 9 (PLAYBOOK) | `review.mjs` `smallText`, uus `clipped`; mootor: telefonis kaardil suured tähed + kohtade loend (`.v7-map-places`), minutid ainult marsruudiloendis, V7 plokkide `small` 13 px; graafik telefonis tulpade loendina (`.ws-chart-list`, `chart.test.jsx`) | masin (parandatud 18.12) |
| 18 | **Märka muster dikteeris lõpu** („…-sse / -le” pärast „kesklinna”) | PLAYBOOK samm 3 | käsi | käsi |
| 19 | **Ebatäpsus meditsiinis / õiguses** („valmis” ≠ „kätte”, tõend ≠ aeg arsti juures) | 12 | käsi | käsi |
| 20 | **Pikk loetelu B1 küsimusena** (012_p_deal, 013_p_demand) | 14 | käsi | käsi |
| 21 | **Retsensendi „otsus” edastati omaniku otsusena** (paus) | — | omaniku otsused ainult omanikult; `CLAUDE_V7.md` kinnitus | käsi |
| 22 | **Pildi- ja printimisskriptid olid repo väljas** (`zz_*.mjs`) — teine agent ei saanud korrata | PLAYBOOK samm 10 | `tools/v7-review/review.mjs` repos | lahendatud |
| 23 | **Otsuse variandid, juhis ja kriteerium reetsid uudise enne selle avamist** (b2v7 014_p_olga: „Olga asendab …” enne uudist „Olga asendab telefonil”; 015_p_keep; „Arvesta … juhataja otsusega”) — `decision` on lehel nähtav enne `twist`-i avamist | 6 (variandid ja `instruction` enne uudist on neutraalsed: „uue infoga”, „Mis muutub …”) | käsi: didakt / Astra stsenaarium „loe otsuse variandid enne uudise avamist” | käsi |
| 23 | **„Kuulad üks kord” sai telefonis uuesti kuulata** (b2v7 diagnostika: `B.examListen` ilma `lockPlays`-ita andis vaba mängija) | juhis „Kuula üks kord” = õppija kuulab üks kord | mootor: `chat` (`data.plays` või „üks kord” `listenFor`-is) loeb kordi (`$playsN`), pausi ei ole; `examlisten`, mille juhises on „Kuula/Kuulad … üks kord”, saab piiratud mängija (`plays: 1, lockPlays`); õpetajal piiranguta (`v7.test.jsx`, `examMode.test.jsx`); `review.mjs` `replay` | masin |
| 24 | **Sisu ja mootori tööjaotus**: kursuse autorid (b1v7 m4+, b2v7) ei muuda `v7.jsx` / CSS-i; mootori soovid → `CLAUDE_V7.md` „запросы к движку” → üks mootori PR | — | käsi | käsi |
| 25 | **Teise lehe ülesanded algavad jälle 1-st** (b2v7 „Otsusta”, kui klass käib „Vali” ja „Otsusta” ühe jaamareana) | moodul valib: `MODULE.continueNumbers: true` → „Otsusta” jätkab „Vali” viimasest numbrist (`meta.taskStart`), ka vastuste võti ja vigade loend | `continueNumbers.test.js`; b1v7 jääb vaikimisi (tekstid viitavad oma lehe numbritele) | masin |
| 26 | **Ringid / kastid trükis „nagu nupud”** (b2v7 `choice`, `truefalse`) | paberil on ring või kast märkimiseks — see on õige; robot luges neid nuppudeks | mootor: valikuvastused kannavad `aria-pressed` (ka ekraanilugeja jaoks), `printUi` jätab märkimiskastid vahele | masin |
| 27 | **Vestluse pealkiri puudus** (`chat.title` ei olnud nähtav) | pealkiri seisab kasti kohal (`.v7-chat-title`) | `v7.test.jsx` | masin |
| 28 | **Õpetaja ekraanil (1000 px, seinal) olid uudis ja kaart B kohe lahti** (b1v7 016–020) | õpetaja ekraan = klassi ekraan: uudis ja kaart B on kinni, kuni õpetaja need avab; õpetaja klõps ei ole õpilase vastus; kontrollitud lehel ja paberil (võti) on need nähtaval | `v7.test.jsx` (teacher screen); lukutekst telefonis 13 px (rida 17) | masin |
| 29 | **Otsuse variantide sildid reetsid kaardi B** (b1v7 029_p_choice enne parandust: „Vahetan **halli** M-suuruse vastu”, „Ootan musta M (**tuleb teisest poest**)” — nähtavad enne paaritööd); ka rolli A küsimus nimetas lahenduse („kas ostu saab leida Kadri kliendikaardi järgi”) | 6a | käsi: retsensendi stsenaarium „loe `decision` variante ja rolli A küsimusi enne kaarti B — kas mõni kaardi B fakt on juba näha?”; masinkontroll vajaks `course.test.js` üldosa (taotlus `CLAUDE_V7.md`) | käsi |
| 30 | **Tunni materjal lõi loogika enne uudist katki / raha kirjutati valesti** (030 Kadri: „nägin, et sul on uus jope” = jope oli kantud → tagastus võimatu juba enne uudist; 028 võtmes „saan tagasi 77,90, maksan 4,99” — sama 4,99 kaks korda; „79,9 €” ilma sendita) | 7, 6a | käsi: iga uudise eel kontrolli, et ükski allikas ei tee varianti juba võimatuks; võtmes eraldi „saan tagasi” ja „maksan” + üks „tulemus”; rahasummad ainult `euro()` või kahe kohaga | käsi |
| 31 | **Mooduli päis nimetas olematut plokki ja riba kaotas kaardi B fakti** (b2v7 m1: `002_p_calc` päises, `001_p_carry` ei küsinud Tiina infot, `004_d_nolesson` ilma tõenditeta, millega läbirääkimisel 560 € saab) | päise tabelis ainult päris ploki id-d; riba küsib eraldi väljaga, mida partner (kaart B) ütles; `nolesson` annab samad tõendid, mida järgmine paaritöö nõuab | `b2v7/header.test.js` (iga päises nimetatud id on moodulis; kukub `002_p_calc` peal); riba ja `nolesson` — käsi (Astra stsenaarium: „mängi järgmine tund läbi ainult riba ja `nolesson` põhjal”) | masin (päis) / käsi |
| 32 | **Otsuse valikud või pealkiri reetsid kinnise info enne kõnet / uudist** (b1v7 m5 WIP: 021 `choice` näitas registratuuri vabu aegu = kaardi B fakte; 023 variant „P · Helgi poeg” = uudis; 021/022 uudise pealkiri „Ülemus kirjutas” / „Pank saatis SMS-i”; 024 foto allkirjaga „Kus see kott jäi?” enne intervjuud) | 6 (CHECKLIST): ka `decision` variandid ja `twist.title` on paberil kohe nähtaval | käsi: loe trükitud lehte (`review.mjs` A4) ülevalt alla ja küsi iga sildi juures „kas see on kaardil B või uudises?”; variandid neutraalsed („Veel täna / Sel nädalal”, „Uus võimalus (kirjuta, kes)”), uudise pealkiri „Uudis! Uus sõnum.” | käsi |
| 33 | **Häälsõnum kordas trükitud allikat** (021 WIP: SMS ja kliiniku hääl ütlesid sama reegli „15 min, 25 €”) — integratsiooni test (PLAYBOOK samm 2.3) ei läbinud; ka `listenFor` küsimus ütles vastuse („Mis juhtub, kui hilined üle 15 minuti?”) | PLAYBOOK 2.3, CHECKLIST 15 | käsi: sulge iga allikas ükshaaval; `listenFor` küsib, mitte ei ütle | käsi |
| 34 | **Otsuse riba oli Otsusta keskel** (b1v7-001 pilootunnis: riba enne „Analüüsi”, „Uus olukord” ja „Minu kolm tingimust”, vihje saatis lehele „Kodus”; b2v7 001–005, 011–015: riba enne analüüsi ja uut olukorda) | 4 | `course.test.js` „V7 order”: pärast `_p_carry` tuleb ainult `_p_criteria` (kõik V7 kursused) | masin |
| 34 | **Kaardi B fakt Märka või Reegli näitelauses** (b1v7 033_d_notice „Kadri … Põltsamaal pool tundi”, 035_d_notice / 035_d_rule „Anu on laadal müümas, kell 13 bussijaamas” — Vali lehel enne kõnet) | 6 (ka Märka ja Reegel) | käsi: retsensendi palves „võrdle Märka ja Reegli lauseid kaardi B ja uudise faktidega”; `course.test.js` kontrollib ainult `roleA` numbreid (üldosa, muudab UI agent) | käsi |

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
