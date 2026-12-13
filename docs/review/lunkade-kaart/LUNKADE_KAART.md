# Lünkade kaart: grammatika ja pildid (A2, B1, B2, C1)

Metoodik, 2026-12-13. Omaniku ülesanne: „Делай все” — **ainult analüüs, sisu ei muudetud**. Kursuste ümberkirjutamine on
peatatud (2026-11-26); see kaart on järjekord, millest alustada, kui omanik ütleb „jätka”.

- Allikas: värske `origin/main` `c1b3aad` (2026-12-13), ainult lugemine.
- Kursused: `a2` (25 moodulit, 122 tundi), `b1` = A2→B1 (25 moodulit, 112 tundi), `b2` = B1→B2 (21 moodulit, 108 tundi),
  `c1` (11 moodulit, 104 tundi); kokku **1095 töölehte**, ehitatud samamoodi nagu Õppevara (`registry.js` → `moduleSheets`).
- Grammatika nimekiri: `docs/METHODOLOGY_STANDARD.md` §5 (Harno käsiraamatud: Ilves 2008 „Algaja keelekasutaja” A2;
  Hausenberg jt 2008 „Iseseisev keelekasutaja” B1/B2; Kerge 2008 „Vilunud keelekasutaja” C1; kokkuvõte
  `docs/HARNO_LEVEL_REQUIREMENTS.md` §5) + meie standard (`grammar-rules/catalogue.js`, `docs/A2_CURRICULUM_100.md`).
  Harno teksti ei kopeeritud, ainult teemade nimed.
- Kood, mida võrreldi: `admin/course/grammarPlan.js` (kursuse grammatikakaart), `grammar-rules/catalogue.js` (66 reeglit,
  62 skeemi `public/grammar-schemes/`), `art/textbookArt.js` + `art/visuals/*` (308 pildi lähteülesannet),
  `practice/engine/extract.js` (Harjuta ülesanded tunni ülesannetest).

## Kuidas mõõdeti

**Grammatika.** Iga teema kohta: (a) **seletus** = tunnis on reeglikast (`notice`), skeem (`diagram`) või reegli tabel,
mille tekst näitab teema vorme või nime; (b) **skeem** = `grammar-schemes/*.png` on kataloogis olemas; (c) **kontrollitud
harjutus** = samas tunnis on vormiülesanne (`gaps`, `wordforms`, `transformation`, `errorfix`, `formtext`, `wordorder`,
`cloze` või vormi-eesmärgiga valik), mis harjutab just seda vormi (~ = vormiülesanne on, aga ei ole tõestatud, et see
harjutab seda teemat); (d) **kordamine hiljem** = teema tuleb tagasi **hilisemas moodulis** (reeglikast, vormiülesanne,
„Mäletad?” või tunni „Keel:” rida) — ✓ ≥ 3 tundi, ~ 1–2, ✗ 0; sulgudes ka Harjuta ülesannete arv teema tundidest.
Tuvastus on automaatne (vormide ja nimede mustrid) + käsitsi kontroll kõigile ✗- ja ~-ridadele ning TOP-15-le.
Viga võib olla mõlemas suunas: muster leiab vahel teema, mida tunnis tegelikult ei õpetata (siis on kaart liiga optimistlik),
seepärast on kõik TOP-15 read käsitsi üle vaadatud.

**Pildid.** Iga töölehe `image` plokk: fail olemas (`public/textbook-art/...`), lähteülesandel `learningJob`, pildi kõrval
oma küsimused („Vaata pilti”, mitte üldküsimused), ja kas mõni lehe ülesanne kasutab pilti. Arvestati õppetunde
(kontrolltunnid, eksamid ja tasememõõt eraldi).

**Pidev tekst reeglis.** Reeglikast ≥ 40 sõna; hinnang = sõnad − struktuurimärgid (→ · | = :) × 4 + lauseid × 2;
miinus, kui samal lehel on tabel või skeem.

## Kokkuvõte ühe lõiguna

Kursuste suurim lünk ei ole üksik teema, vaid **süsteem**: 62 grammatikaskeemi on olemas, aga **ükski ei ole töölehel**
(0 / 1095 lehte) — õpilane näeb skeemi ainult siis, kui õpetaja paneb tahvlil „Järjehoidja → Reegel”. Teemadest on
kõige valusamad A2 lüngad, sest neid vajab õpilane iga päev ja Harno A2 eksam eeldab neid: **umbisikuline tegumood ja
tingiv kõneviis puuduvad A2 kursusest täiesti**, kuigi `grammarPlan.js` näitab neid „osaliselt olemas” (tunnid
a2-037/038/072 õpetavad tegelikult muud). Pilte on 294, kõik töötavad ja on eesmärgiga (0 katkist, 0 puhast kaunistust),
aga **41 õppetundi on pildita** (A2 moodulid 15–20, B2 moodulid 14–16) ja B2/C1-s on pildi töö ainult küsimuskaardil,
põhiülesanne pilti ei kasuta (B2 61 / 72, C1 84 / 87). B2 reeglikastid on liiga pikad: 64 kasti ≥ 100 sõna, 21 kasti ≥ 150
sõna, peaaegu ilma tabelita.

---

## 1. Grammatika: TOP-15 lünka (järjestatud)

Järjestus: kõigepealt see, mida õppija vajab kõige sagedamini (●●● iga päev, ●● sageli, ● harvem), siis see, mis on
tasemel varem, siis lünga raskus (teema puudub → seletus puudub → harjutus puudub → kordamine puudub).

| # | Tase / kursus | Teema | Mis puudub | Tõend (tunnid) | Skeem olemas? | Kus parandada |
|---|---|---|---|---|---|---|
| 1 | A2 / `a2` | **Umbisikuline tegumood** (tehakse, tehti, ei tehta) | a, c, d — A2-s 0 tundi | `grammarPlan` a2: a2-037 („Siin ei tohi süüa” = modaalverbid) ja a2-038 („Täitke vorm” = käskiv); esimene seletus alles `b1` a2b1-072 (moodul 15) ja a2b1-081 (moodul 17) — umbes 70 tundi pärast A2 lõppu | ✓ `umbisikuline` (kataloogis tase B2 — lisada A2) | A2 moodul „Teenused / teated” (sildid, teated: „Siin suitsetada ei tohi / Uksed suletakse kell 20”); parandada `grammarPlan.js` |
| 2 | A2 / `a2` | **Tingiv kõneviis + viisakas palve** (sooviksin, kas te saaksite …?) | a, c, d — A2-s 0 vormi -ksi- | `grammarPlan` a2: a2-072 = „Kas te saate aidata?” (kindel kõneviis); Harno A2: tingiva olevik ja „Kas te paneks …?” | ✓ `tingiv-koneviis`, `viisakas-palve` | A2 moodul 15 (a2-072/073) — palve ja keeldumine; kordus kaupluse/arsti moodulites |
| 3 | A2 / `a2` | **Isikulised asesõnad käändes** (mind, minu, mulle, minult, minuga) | a osaline, c, d | ainult alaleütlev meeldima-tunnis (a2-047, a2-082); tabelit pole üheski kursuses | ✓ `asesonad` | A2 moodul 2–3 (pere, tutvumine): üks tabel + vormiülesanne; kordus „Mäletad?” plokkides |
| 4 | A2 / `a2` | **Sõnajärg: verb teisel kohal** (Eile **käisin** ma kinos. Seepärast **jäime** koju.) | c — seletus on 15 tunnis, harjutust 0 | `wordorder` ülesannet pole üheski neljast kursusest; A2-s ei harjuta seda ükski vormiülesanne, B1-s üks (a2b1-022) | ✓ `sonajarg` | A2 Harjuta: üks lauseosade järjestamise ülesanne igas moodulis, kus reegel on |
| 5 | A2→B1 / `a2`, `b1` | **Mitmuse omastav ja osastav** (majade, maju; inimeste, inimesi) | a (seletus 1 kord), c, d | a2-006/056/061 õpetavad ainsuse -ga/-na; `b1` a2b1-026 üks kast, vormiülesannet ei leitud, hiljem 0 korda; korralikult ainult lisapaketis `b1b2-kaanded` (k01–k04) | ✓ `mitmuse-omastav`, `mitmuse-osastav` | `b1` moodul 6 (kogused) — seletus + vormiülesanne; kordus moodulites 8–12 |
| 6 | A2→B1 / `a2`, `b1` | **Põhivormid ja astmevaheldus** (tuba – toa – tuba; jalg – jala) | a, c, d põhikursustes | A2-s 0, `b1` ainult mainitud (a2b1-052); seletus ainult lisapaketis b1b2-k04; Harno B2: astmevaheldus on püsiv viga | ✓ `pohivormid`, `astmevaheldus` | A2 sõnavara-plokid: põhivormid sõna juures; `b1` üks tund „kuidas sõna muutub” |
| 7 | A2 / `a2` | **Omadussõna ühildumine** kohakäänetes (suures linnas, uude korterisse) | a osaline, d | a2-031 ainult osastav (sinist tassi), hiljem 2 tundi | ✓ `uhildumine` | A2 moodul 5 (linn) või 7 (kodu) — üks kast + vormiülesanne |
| 8 | B1 / `b1` | **Täis- ja osasihitis** | c ~ , d nõrk B1 sees | a2b1-028/029 (osaline), hiljem `b1`-s 3 tundi; B2-s 10 tundi (b1b2-016, 051 …); Harno B2/C1: sihitis on püsiv viga | ✓ `sihitis` | `b1` moodulid 10–17: „Mäletad?” + 1 vormiülesanne mooduli kohta |
| 9 | B1 / `b1` | **Rektsioon** (huvituma millest, pöörduma kelle poole) | d nõrk | a2b1-036/039 (osaline), hiljem 3 tundi; B2-s omadussõnade rektsioon ainult 1 tund (b1b2-031), hiljem 1 | ✓ `rektsioon` | Rektsioonitabel töölehele; B2 omadussõnade rektsioon (uhke mille üle) eraldi kasti |
| 10 | B1 / `b1` | **Tuleviku väljendamine** (hakkan tegema, homme lähen, saab olema) | d — hiljem 0 | a2b1-071 ja a2b1-073; `b2`-s 2 seletust | ✓ `tulevik` | `b1` moodulid 16–18 (plaanid, kiri): kordus „Mäletad?” |
| 11 | A2 / `a2`, `b1` | **des-vorm** (minnes, lugedes) | a, c, d A2-s ja B1-s | A2 0, B1 0; esimene seletus `b2` (b1b2-017); Harno A2: sagedaste verbide des-vorm | ✓ `des-vorm` (tase B2–C1) | `b1` moodul 9 (ma-vormid) või 11 (kesksõnad) — äratundmine; A2-s ainult tekstis |
| 12 | A2 / `a2` | **nud-/tud-kesksõna ja enneminevik** (äratundmine) | a, c, d A2-s | A2 0 (ka `grammarPlan` lünk); `b1` katab (a2b1-048/049, 053/054), kordust B1-s 0 | ✓ `kesksonad`, `enneminevik` | A2 moodul 16 (minevik): äratundmine lugemistekstis; `b1`: kordus moodulites 12–17 |
| 13 | B1 / `b1` | **Ühendverbid** (ära minema, alla kirjutama) | c ~, d nõrk | a2b1-018/019; hiljem `b1`-s 2, `b2`-s 0 seletust | ✓ `uhendverbid` | `b2` „Mäletad?” plokid; Harjuta kordus |
| 14 | B1 / `b1` | **Omadussõnaliited** -line, -kas, -lik, -tu, eba- | b, d | a2b1-011/013, hiljem 0; skeemi pole | ✗ | Uus skeem; kordus sõnavaraplokkides |
| 15 | B2 / `b2` | **-ki / -gi** ja **täis- / osaalus** | b, c ~, d | -ki/-gi: b1b2-047/049, hiljem 0, skeemi pole; osaalus: b1b2-006/008, skeemi pole | ✗ | Kaks uut skeemi; kordus C1 moodulites |

**Teised lüngad** (harvemad või C1, mitte TOP-15): C1 **kaudsed küsimused** (0 tundi, `grammarPlan` lünk), C1 **nuks-vorm**
(0, lünk), C1 **faasi- ja muutusekonstruktsioonid** (läheb katki, jääb seisma — 0), C1 **ajavormid sidusas tekstis**
(est-c1-028 osaline, kordust 0), C1 **samaaegsus ja eelnevus** (est-c1-039 osaline, kordust 0), C1 **paralleelvormid, i-mitmus**
(est-c1-079, kordus 1), B1 **ära / läbi / valmis** (skeemita, kordust 0), B1 **möönev kõneviis olgu** (skeemita, kordust 0),
A2 **mas/mast/mata** (a2-046 osaline, kordus 2; B1 katab moodulis 9).

### Süsteemsed grammatikalüngad (kehtivad kõigile teemadele)

1. **Skeem ei ole töölehel.** 62 skeemi on kataloogis (`grammar-rules/catalogue.js`), kõik failid olemas, aga ükski
   töölehe plokk ei viita `/grammar-schemes/`-le. Õpilane, kes õpib iseseisvalt või kodus, skeemi ei näe.
2. **11 teemal skeem puudub üldse:** omajalause (mul on), ära/läbi/valmis, möönev kõneviis, omadussõnaliited, täis-/osaalus,
   -ki/-gi, abiverbid (pruugib), faasikonstruktsioonid, paralleelvormid, nuks, kaudsed küsimused (+ A2 umbisikuline ja
   tingiv on skeemis märgitud ainult B1/B2 tasemele).
3. **`grammarPlan.js` näitab rohkem, kui kursus õpetab.** a2 `impersonal` (a2-037/038), a2 `conditional` (a2-072),
   a2 `plural-cases` (a2-006/056/061) ja a2 `agreement` (a2-031) on märgitud tundidele, mis õpetavad teist vormi.
   Test (`course.test.js`) kontrollib ainult, et tunnis on mingi reeglikast — mitte, et see on õige teema kohta.
4. **Kordus käib peamiselt Harjuta kaudu**, mitte järgmistes moodulites: B1/B2 teemadel on Harjuta ülesandeid 20–90,
   aga hilisemas moodulis tuleb teema tagasi 0–3 korda (tulevik, -ki/-gi, omadussõnaliited, ära/läbi/valmis, möönev).

---

## 2. Grammatika: täielik tabel (tase → teema → kursus)

Märgid: ✓ olemas · ~ osaliselt / tõestamata · ✗ puudub. „Sag.” = kui sageli õppija seda vajab. Skeemiveerg näitab
kataloogi skeemi; **töölehel ei ole skeemi üheski reas** (vt süsteemne lünk 1).

### A2 → kursus `a2` (kordamine ka kursuses `b1`)

| Teema | Sag. | Allikas | Esimene tund | Tunde seletusega | (a) seletus | (b) skeem kataloogis | (c) harjutus | (d) kordamine hiljem (tunde / Harjuta ülesandeid) | Järgmises kursuses (`b1`) seletusi | Märkus |
|---|---|---|---|---|---|---|---|---|---|---|
| olema, pööramine olevikus, eitus | ●●● | meie std | a2-003 | 20 | ✓ | ✓ `olema-olevik-eitus` | ✓ | ✓ (36 / 654) | 29 |  |
| küsisõnad ja küsilause | ●●● | meie std | a2-006 | 4 | ✓ | ✓ `kusisonad` | ✓ | ✓ (9 / 118) | 5 |  |
| nimetav mitmus (-d), see/need | ●●● | meie std | a2-008 | 1 | ✓ | ✓ `nimetav-mitmus` | ✗ | ✓ (3 / 28) | 5 | seletus a2-008, edasi B1-s pidevalt |
| omajalause (mul on) ja olemasolulause | ●●● | Harno | a2-006 | 7 | ✓ | ✗ puudub | ✓ | ✓ (23 / 49) | 5 |  |
| omastav (kelle? mille?) | ●●● | Harno | a2-007 | 5 | ✓ | ✓ `omastav` | ✓ | ✓ (7 / 40) | 15 |  |
| osastav ja kogused | ●●● | Harno | a2-026 | 15 | ✓ | ✓ `osastav-kogused` | ✓ | ✓ (17 / 43) | 14 |  |
| kohakäänded (kus? kuhu? kust?) | ●●● | Harno | a2-017 | 17 | ✓ | ✓ `kohakaanded` | ✓ | ✓ (19 / 111) | 11 |  |
| lühike sisseütlev (kooli, koju, pähe) | ●● | Harno | a2-017 | 7 | ✓ | ✓ `lyhike-sisseutlev` | ✓ | ✓ (18 / 82) | 8 |  |
| 14 käänet ainsuses ja mitmuses (mitmuse omastav/osastav) | ●● | Harno | a2-006 | 6 | ~ | ✓ `neliteist-kaanet` | ✓ | ✓ (18 / 71) | 11 | a2-006/056/061 õpetavad ainsuse -ga/-na ja mul on; mitmuse käändeid seletatakse vähe |
| omadussõna ühildumine | ●● | Harno | a2-031 | 2 | ~ | ✓ `uhildumine` | ✓ | ~ (2 / 21) | 3 | a2-031 ainult osastava ühildumine (sinist tassi); kohakäänete ühildumist pole |
| võrdlusaste ja ülivõrre | ●● | Harno | a2-033 | 3 | ✓ | ✓ `vordlusaste` | ✓ | ✓ (10 / 58) | 13 |  |
| arvsõnad, järgarvud, kellaaeg, kuupäev | ●●● | Harno | a2-032 | 23 | ✓ | ✓ `arvsonad` | ✓ | ✓ (32 / 93) | 32 |  |
| lihtminevik (jaatus) | ●●● | Harno | a2-059 | 8 | ✓ | ✓ `lihtminevik` | ✓ | ✓ (9 / 58) | 9 |  |
| eitus minevikus (ei käinud) | ●●● | Harno | a2-059 | 6 | ✓ | ✓ `eitus-minevikus` | ✓ | ✓ (8 / 165) | 14 | eitus „ma ei käinud” on juba a2-059 reeglis |
| täisminevik | ●● | Harno | a2-079 | 2 | ✓ | ✓ `taisminevik` | ✓ | ✓ (5 / 34) | 8 |  |
| enneminevik | ● | Harno | — | 0 | ✗ | ✓ `enneminevik` | ✗ | ✗ (0 / 0) | 5 |  |
| umbisikuline (olevik, lihtminevik) | ●● | Harno | a2-037 | 2 | ✗ | ✓ `umbisikuline` | ✗ | ✗ (0 / —) | 5 | grammarPlan märgib a2-037/038, kuid need õpetavad modaalverbe ja käskivat |
| tingiv kõneviis (olevik) | ●● | Harno | a2-072 | 1 | ✗ | ✓ `tingiv-koneviis` | ✗ | ✗ (0 / —) | 17 | grammarPlan märgib a2-072, kuid see õpetab „Kas te saate …?” (kindel kõneviis) |
| käskiv kõneviis, keeld | ●●● | Harno | a2-023 | 7 | ✓ | ✓ `kaskiv-koneviis` | ✓ | ✓ (9 / 70) | 4 |  |
| viisakas palve (Kas te saaksite…?) | ●●● | Harno | a2-002 | 6 | ✓ | ✓ `viisakas-palve` | ✓ | ✓ (8 / 171) | 14 |  |
| ma-/da-tegevusnimi, pean/võin/saan/tohin/oskan | ●●● | Harno | a2-037 | 20 | ✓ | ✓ `ma-da-tegevusnimi` | ✓ | ✓ (23 / 106) | 15 |  |
| meeldima, maitsma (alalütlev + kogeja) | ●●● | meie std | a2-009 | 4 | ✓ | ✓ `meeldima` | ✓ | ✓ (10 / 125) | 5 |  |
| mas-, mast-, mata-vorm | ● | Harno | a2-046 | 2 | ✓ | ✓ `ma-tegevusnime-vormid` | ~ | ~ (2 / 30) | 6 |  |
| des-vorm (tehes, minnes) | ● | Harno | — | 0 | ✗ | ✓ `des-vorm` | ✗ | ✗ (0 / 0) | 0 |  |
| nud-/tud- ja v-/tav-kesksõna (äratundmine) | ● | Harno | — | 0 | ✗ | ✓ `kesksonad` | ✗ | ✗ (0 / 0) | 2 |  |
| isikulised asesõnad käändes (mind, mulle, minu) | ●●● | meie std | a2-047 | 2 | ~ | ✓ `asesonad` | ✗ | ~ (2 / 58) | 1 | ainult alaleütlev meeldima-tunnis (mulle, sulle); tabelit mind/minu/minult pole |
| kaassõnad (ees, taga, juures, pärast) | ●● | meie std | a2-019 | 1 | ✓ | ✓ `kaassonad-koht` | ✓ | ~ (2 / 23) | 2 |  |
| sõnajärg (verb teisel kohal) | ●● | Harno | a2-011 | 15 | ✓ | ✓ `sonajarg` | ✗ | ✓ (14 / 164) | 16 | seletatakse 15 tunnis; „wordorder” ülesannet pole üheski kursuses |
| põhivormid ja astmevaheldus | ●● | meie std | — | 0 | ✗ | ✓ `pohivormid` | ✗ | ✗ (0 / 0) | 1 |  |
| sidesõnad ja, aga, sest, et; kui…, siis | ●●● | Harno | a2-083 | 19 | ✓ | ✓ `kui-siis` | ✓ | ✓ (30 / 68) | 27 |  |

### B1 → kursus `b1` (kordamine ka kursuses `b2`)

| Teema | Sag. | Allikas | Esimene tund | Tunde seletusega | (a) seletus | (b) skeem kataloogis | (c) harjutus | (d) kordamine hiljem (tunde / Harjuta ülesandeid) | Järgmises kursuses (`b2`) seletusi | Märkus |
|---|---|---|---|---|---|---|---|---|---|---|
| tuleviku väljendamine (hakkan, saab olema, homme lähen) | ●● | Harno | a2b1-071 | 2 | ✓ | ✓ `tulevik` | ✓ | ✗ (0 / 23) | 2 |  |
| kes/mis-kõrvallaused (relatiivlause) | ●●● | Harno | a2b1-007 | 12 | ✓ | ✓ `relatiivlaused` | ✓ | ✓ (24 / 40) | 45 |  |
| täis- ja osasihitis | ●●● | Harno | a2b1-028 | 4 | ✓ | ✓ `sihitis` | ~ | ✓ (3 / 78) | 10 |  |
| rektsioon (tegusõna + kääne / kaassõna) | ●●● | Harno | a2b1-036 | 5 | ✓ | ✓ `rektsioon` | ✓ | ✓ (3 / 83) | 8 |  |
| saav kääne (muutumine: -ks) ja olev (-na) | ●● | Harno | a2b1-031 | 8 | ✓ | ✓ `olev-saav` | ~ | ✓ (5 / 50) | 3 |  |
| ühendverbid (ära minema, alla kirjutama) | ●● | Harno | a2b1-018 | 4 | ✓ | ✓ `uhendverbid` | ~ | ~ (2 / 50) | 0 |  |
| ära / läbi / valmis (tegevuse lõpetatus) | ● | Harno | a2b1-066 | 2 | ✓ | ✗ puudub | ✓ | ✗ (0 / 75) | 0 |  |
| kaudne kõneviis (-vat) ja kaudne kõne | ●● | Harno | a2b1-063 | 5 | ✓ | ✓ `kaudne-kone` | ✓ | ✓ (8 / 88) | 13 |  |
| möönev kõneviis (olgu) — äratundmine | ● | Harno | a2b1-072 | 2 | ✓ | ✗ puudub | ~ | ✗ (0 / 40) | 1 |  |
| omadussõnaliited -line, -kas, -lik, -tu, eba- | ●● | Harno | a2b1-011 | 2 | ✓ | ✗ puudub | ✓ | ✗ (0 / 21) | 1 |  |
| kogus + osastav (ainsus / mitmus), enamik, pooled | ●● | Harno | a2b1-026 | 4 | ✓ | ✓ `mitmuse-osastav` | ✓ | ✓ (3 / 88) | 9 |  |
| mitmuse omastav ja osastav (vormi moodustamine) | ●● | meie std | a2b1-026 | 1 | ✓ | ✓ `mitmuse-omastav` | ✗ | ✗ (0 / 31) | 3 |  |
| viitamine eelnevale (see, too, tema) ja sidusus | ●● | Harno | a2b1-022 | 4 | ✓ | ✓ `viiteselgus` | ✓ | ✓ (4 / 160) | 4 |  |

### B2 → kursus `b2` (kordamine ka kursuses `c1`)

| Teema | Sag. | Allikas | Esimene tund | Tunde seletusega | (a) seletus | (b) skeem kataloogis | (c) harjutus | (d) kordamine hiljem (tunde / Harjuta ülesandeid) | Järgmises kursuses (`c1`) seletusi | Märkus |
|---|---|---|---|---|---|---|---|---|---|---|
| lauselühendid (des-, mata-, kesksõna-) aja ja koha väljendamiseks | ●● | Harno | b1b2-078 | 6 | ✓ | ✓ `lyhendatud-tarindid` | ✓ | ✓ (10 / 21) | 9 |  |
| nominalisatsioon -mine / -ja | ●● | Harno | b1b2-057 | 8 | ✓ | ✓ `nominalisatsioon` | ✓ | ✓ (7 / 41) | 3 |  |
| omadussõnade rektsioon (uhke mille üle, huvitatud millest) | ●● | Harno | b1b2-018 | 3 | ✓ | ✓ `rektsioon` | ✓ | ~ (1 / 56) | 0 |  |
| tingiv pehmendamiseks (Kas oleks võimalik…?) | ●●● | Harno | b1b2-007 | 21 | ✓ | ✓ `tingiv-koneviis` | ✓ | ✓ (23 / 50) | 22 |  |
| hakkama / muutuma / jääma / minema + saav kääne | ●● | Harno | b1b2-041 | 14 | ✓ | ✓ `olev-saav` | ✓ | ✓ (18 / 39) | 13 |  |
| täis- ja osaalus (olemasolulauses) | ●● | Harno | b1b2-006 | 4 | ✓ | ✗ puudub | ✓ | ✓ (3 / 57) | 4 |  |
| -ki / -gi | ●● | Harno | b1b2-047 | 2 | ✓ | ✗ puudub | ~ | ✗ (0 / 43) | 0 |  |
| liitlaused, sõnajärg ja infostruktuur, koma | ●●● | Harno | b1b2-062 | 15 | ✓ | ✓ `sonajarg-infostruktuur` | ✓ | ✓ (13 / 58) | 3 |  |
| kõneviisid funktsiooni järgi (tingiv, kaudne, umbisikuline) | ●● | Harno | b1b2-079 | 16 | ✓ | ✓ `koneviisid` | ✓ | ✓ (18 / 20) | 12 |  |
| sidendid ja arutluse sidusus (seega, järelikult, kuigi) | ●●● | meie std | b1b2-002 | 26 | ✓ | ✓ `sidendid` | ✓ | ✓ (42 / 398) | 9 |  |

### C1 → kursus `c1`

| Teema | Sag. | Allikas | Esimene tund | Tunde seletusega | (a) seletus | (b) skeem kataloogis | (c) harjutus | (d) kordamine hiljem (tunde / Harjuta ülesandeid) |  | Märkus |
|---|---|---|---|---|---|---|---|---|---|---|
| abiverbid (ei pruugi, juhtusin nägema, kipub) | ● | Harno | est-c1-022 | 2 | ✓ | ✗ puudub | ✓ | ✓ (3 / 83) |  |  |
| faasi- ja muutusekonstruktsioonid (läheb katki, jääb seisma) | ● | Harno | — | 0 | ✗ | ✗ puudub | ✗ | ✗ (0 / 0) |  |  |
| samaaegsus ja eelnevus (minu saabudes, töö tehtud) | ● | Harno | est-c1-039 | 2 | ✓ | ✓ `lyhendatud-tarindid` | ~ | ✗ (0 / 71) |  |  |
| ajavormid sidusas tekstis | ●● | Harno | est-c1-028 | 1 | ✓ | ✓ `ajavormid-tekstis` | ~ | ✗ (0 / 59) |  |  |
| käänete keerukam kasutus, arv- ja asesõnad kõigis käänetes | ●● | Harno | est-c1-019 | 5 | ✓ | ✓ `kaanete-kasutus` | ~ | ✓ (3 / 73) |  |  |
| paralleelvormid, i-mitmus | ● | Harno | est-c1-079 | 1 | ✓ | ✗ puudub | ~ | ~ (1 / 50) |  |  |
| nuks-vorm (äratundmine) | ● | Harno | — | 0 | ✗ | ✗ puudub | ✗ | ✗ (0 / 0) |  |  |
| kaudsed küsimused (Ma ei tea, kas / kus …) | ●● | Harno | — | 0 | ✗ | ✗ puudub | ✗ | ✗ (0 / 0) |  |  |
| isikuline ja umbisikuline väljendus (stiil) | ●● | Harno | est-c1-048 | 13 | ✓ | ✓ `isikuline-umbisikuline` | ✓ | ✓ (14 / 74) |  |  |
| stiilivariandid ja register | ●● | meie std | est-c1-006 | 4 | ✓ | ✓ `stiilivariandid` | ✗ | ✓ (5 / 231) |  |  |
---

## 3. Pildid tundides

### 3.1 Kokkuvõte kursuste kaupa

| Kursus | Õppetunde | Pildiga tunde | **Pildita tunde** | Pilte lehtedel | Eesmärgiga (lähteülesanne + oma küsimused) | Kaunistus | Katkine fail | Pilt ainult küsimuskaardiga (ülesanne pilti ei kasuta) |
|---|---|---|---|---|---|---|---|---|
| `a2` | 82 | 62 | **20** | 64 | 64 | 0 | 0 | 21 |
| `b1` | 70 | 69 | **1** | 71 | 71 | 0 | 0 | 21 |
| `b2` | 75 | 59 | **16** | 72 | 72 | 0 | 0 | **61** |
| `c1` | 89 | 85 | **4** | 87 | 87 | 0 | 0 | **84** |
| **kokku** | 316 | 275 | **41** | 294 | 294 | 0 | 0 | 187 |

- **Katkiseid viiteid ei ole:** kõik 308 lähteülesannet (`art/visuals/*`) on failiga olemas.
- **Kaunistust ei ole:** igal pildil on `learningJob` ja oma küsimused (värav `quality.js` ei lase üldküsimusi läbi).
- **Nõrk koht on seos ülesandega:** B2-s 61 / 72 ja C1-s 84 / 87 pildil on pildi töö ainult kõrvalkaardil „Vaata pilti”;
  põhiülesanne (rääkimine, kiri) pilti ei kasuta. LESSON_SCENE_STANDARD: pilt peab olema „seotud konkreetse tegevusega”.
  Need pildid pole kaunistus, aga õpetaja võib kaardi vahele jätta ja siis on pilt kaunistus. A2-s ja B1-s on seos
  tugevam (B1-s 32 skeemipilti = info-lünga tabelid, teated, mis on otse ülesande sees).
- **Grammatikat ei seleta ükski pilt.** Pildid toetavad suhtlusülesandeid; reegli visuaal on ainult B2 `diagram` plokid
  (68 tk: flow, compare, formula) ja A2 tabelid.
- 14 lähteülesannet ei ole üheski lehes (kontrolltundide Kasuta: b1b2-055/060/065/085, est-c1-010…090 ja
  a2b1-001-avasta-1) — mitte lünk, vaid ülejääk. Kettal on 130 vana illustratsioonifaili, millele lähteülesanne ei viita
  (+ 156 sõnaikooni `words/`, mida kasutavad sõnaribad) — koristus, mitte lünk.

### 3.2 Pildita õppetunnid mooduli kaupa

| Kursus | Moodul | Pildita tunnid |
|---|---|---|
| `a2` | 15 | a2-072, a2-073 |
| `a2` | 16 | a2-076, a2-079 |
| `a2` | 17 | a2-081, a2-082, a2-084 |
| `a2` | 18 | a2-087, a2-088, a2-089 |
| `a2` | 19 | a2-091, a2-092, a2-094 |
| `a2` | 20 | a2-096, a2-098 (kõik moodulid 15–20: 1 pilt 4 tunni peale) |
| `a2` | lisapakett „Lihtminevik” | a2-l01 … a2-l05 (5 / 5) |
| `b1` | 18 | a2b1-087 |
| `b2` | 5, 8, 10, 13 | b1b2-022, b1b2-037, b1b2-047, b1b2-062 |
| `b2` | 14 | b1b2-066, b1b2-067, b1b2-069 |
| `b2` | 15 | b1b2-072, b1b2-073, b1b2-074 |
| `b2` | 16 | b1b2-077, b1b2-078 |
| `b2` | lisapakett „Käänded” | b1b2-k01 … b1b2-k04 (4 / 4) |
| `c1` | 2 | est-c1-016, est-c1-017, est-c1-018 |
| `c1` | 3 | est-c1-021 |

Moodulid, kus kõik õppetunnid on pildiga ja pilt on otse ülesandes: `a2` 1–14, `b1` 1–17, `b2` 1–4, 6–7, 9, 11–12, 17–18,
`c1` 1, 4–10 (C1-s seos ainult küsimuskaardil).

---

## 4. Visuaal seletuses: TOP-10 kohta, kus reegel on pidev tekst ja vaja on tabelit või skeemi

Pikki reeglikaste (≥ 100 sõna): `b2` **64** (neist 21 ≥ 150 sõna), `b1` 23, `a2` 7, `c1` 0 (C1-s on 109 tabelit).
B2 „Jaam 3 · Märka” kast paneb ühte kasti kolm asja: tsitaadid tekstist + „Kordamine (B1)” + uus B2 reegel, 6–7 rida
järjest. Õpilane ei näe, kus on reegel.

| # | Tund, leht | Kast | Sõnu | Mis teha (tabel / skeem) | Valmis skeem |
|---|---|---|---|---|---|
| 1 | b1b2-033 Harjuta | „Mis oleks olnud, kui …?” (tingiv minevik) | 188 | 2 × 2 tabel: kui-lause olevik / minevik × jaatus / eitus (Kui ma oleksin teadnud, … oleksin …) | `tingiv-koneviis` (lisada minevik) |
| 2 | b1b2-032 Harjuta | „Kes seda ütleb ja kui kindel see on?” (kaudne kõneviis) | 225 | kindluse skaala: on → olevat → väidetakse → vaevalt; vorm -vat | `kaudne-kone` |
| 3 | b1b2-039 + b1b2-013 Harjuta | „Mis juhtus enne mida?” (enneminevik, selleks ajaks, niipea kui) | 188 / 161 | ajatelg kahe sündmusega | `enneminevik` |
| 4 | b1b2-031 Harjuta | „Millest see sõltub?” (rektsioon, kaudne küsimus) | 186 | rektsioonitabel: tegusõna → küsimus → kääne | `rektsioon` |
| 5 | b1b2-037 Harjuta | „Mis tehti ja mis oli juba tehtud?” (umbisikuline aeg) | 162 | tabel: tehakse / tehti / on tehtud / oli tehtud | `umbisikuline` |
| 6 | b1b2-016 + b1b2-051 Harjuta | „Sihitis ametlikus tekstis”, „tühistasin — ei tühistanud” | 133 / 147 | otsustuspuu: eitus? → osastav; tervik ja lõpuni? → täissihitis | `sihitis` |
| 7 | b1b2-022 Harjuta | „Kuidas arutluse lõik koos püsib?” (sidendid) | 196 | lõigu skeem: väide → põhjus → näide → järeldus (+ sidend) | `sidendid` |
| 8 | b1b2-026 Harjuta | „Kellena? milleks?” (olev ja saav) | 178 | kahe veeru tabel -na / -ks | `olev-saav` |
| 9 | b1b2-017 Harjuta | „Kuidas kirjutab ametlik teade?” (kohustatud + ma, palutakse + da, -des) | 169 | tabel: väljend → vorm → näide | `lyhendatud-tarindid` |
| 10 | a2b1-018 Harjuta | „Ühendverbil on kaks osa” | 112 | lauseskeem: verb 2. kohal, osake lõpus; kõrvallauses koos | `uhendverbid` |

Lisaks: B1 a2b1-038 „sest, kuna, seepärast” (101 sõna → kolme veeru tabel, `sest-kuna`), a2b1-061 „palun, soovitan,
olen nõus” (129 → tabel tegusõna + da), A2 a2-087 „rong hilineb” (53 sõna, 16 lühilauset → kus/kuhu/kust tabel).

---

## 5. Soovitatud järjekord (mis esimesena ja miks)

1. **Skeem töölehele (süsteem, 1 PR, arendaja + metoodik).** Üks muudatus parandab kõik 52 teemat (63-st), millel skeem on:
   reeglikasti kõrvale skeemi pisipilt (`grammar-rules` kataloogist, reegli `id` järgi). Kõige suurem kasu ühe sammuga,
   eriti iseõppijale. Vaja maketti (omaniku OK) — see on liides.
2. **`grammarPlan.js` aus (metoodik, 1 väike PR).** Tõsta a2 `impersonal` ja `conditional` lünkadeks, märkida
   `plural-cases` ja `agreement` täpselt. Siis näitab kood õiget pilti ja test ei peida lünka.
3. **A2 grammatika, TOP-15 nr 1–4 ja 7** (umbisikuline, tingiv + viisakas palve, asesõnad, sõnajärje harjutus, ühildumine).
   Põhjus: A2 on kõige suurem ja kõige varasem kursus; neid vorme vajab õpilane igas tunnis ja Harno A2 eksamil
   (teated lugemises, palve rääkimises). Need lähevad olemasolevatesse moodulitesse (METHODOLOGY_STANDARD §7), mitte uue
   moodulina.
4. **B2 reeglikastid tabeliteks (§4 TOP-10).** Sisu ei muutu, ainult kuju — kiire ja ohutu; lõhub kõige suurema
   lugemistõkke B2-s.
5. **Pildita tunnid A2 moodulid 15–20 ja B2 moodulid 14–16** (26 tundi) — üks eesmärgiga pilt tunni kohta, otse
   põhiülesandes (`place`). Lisapaketid („Lihtminevik”, „Käänded”) võivad jääda pildita (teooria lehed).
6. **Mitmuse käänded + põhivormid/astmevaheldus põhikursusesse** (TOP-15 nr 5–6): praegu on need ainult lisapaketis.
7. **B1 kordus** (sihitis, rektsioon, tulevik, ühendverbid): „Mäletad?” plokk + üks vormiülesanne hilisemates moodulites.
8. **B2/C1 pildi seos** (145 pilti ainult küsimuskaardiga): põhiülesande juhisesse üks lause „vaata pilti …”. Odav, aga
   palju lehti — teha koos iga mooduli ümberkirjutusega, mitte eraldi.
9. **C1 puuduvad teemad** (kaudsed küsimused, nuks, faasikonstruktsioonid) ja 11 uut skeemi — viimasena: harvem vaja,
   C1 kursus on veel v6 plaanis (`docs/C1_V6_PLAN.md`).

Kõik sisutööd (3–9) ootavad omaniku „jätka” (ümberkirjutus peatatud 2026-11-26). Punkt 1 on liides — makett enne.

## 6. Ülesanded aineõpetajatele (kui omanik lubab jätkata)

`opetaja-eesti`:
- A2 moodul 15 (a2-072/073): tingiv kõneviis — reeglikast „sooviksin, kas te saaksite”, vormiülesanne, kordus moodulites 17–19.
- A2 teadete/teenuste tund: umbisikuline olevik ja lihtminevik (äratundmine + lihtne vorm), Harno A2 lugemise teated.
- A2 moodul 2–3: asesõnade käändetabel (mina — minu — mind — mulle — minult — minuga) + vormiülesanne.
- A2: lauseosade järjestamise ülesanne (`wordorder`) moodulites, kus on sõnajärje reegel (a2-011, a2-013, a2-076 …).
- `b1` moodul 6: mitmuse omastav ja osastav — seletus, vormiülesanne, kordus moodulites 8–12.
- B2 §4 TOP-10: reeglikast → tabel + 2–3 näidet (tsitaadid eraldi kasti).
- A2 moodulid 15–20, B2 moodulid 14–16: pildi lähteülesanne (`art/visuals/*`) igale pildita õppetunnile.

`opetaja-inglise`, `opetaja-matemaatika`: selles kaardis ülesandeid ei ole (kaart käsitleb eesti keele kursusi).

---

## Lisa: kuidas kaarti uuendada

Analüüs tehti ühekordse Node-skriptiga, mis loeb `registry.js` (`moduleSheets`), `grammarPlan.js`,
`grammar-rules/catalogue.js`, `art/textbookArt.js` (`ALL_VISUALS`) ja `practice/engine/extract.js`
(`extractCourseItems`). Skripti selles PR-is ei ole (ülesanne: ainult see fail). Kui kaarti on vaja korrata, on mõistlik
teha sellest `tools/course-audit/gap-map.mjs` (ainult lugemine) eraldi PR-is.
