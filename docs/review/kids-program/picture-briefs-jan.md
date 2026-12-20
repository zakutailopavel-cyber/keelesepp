# Pildibriifid · KeeleSepp lastele, jaanuar 2027 (ks58-001…003, ks811-001…003)

Staatus 19.12.2026: **pilte ei genereeritud** (Astra/Codex ilma krediidita). Lehtedel on nende kohal puhas raam
„Pilt tuleb” + ühe rea briif. Kõik muud pildid on olemasolevad `crm-v2/public/kids-art/*.svg`, mis näitavad täpselt
sõna (rannapall `beachball.svg` — uus, käsitsi; müts, kindad, porgand, lumememm, pall, nukk, kaisukaru, auto, rong, klots (`klots.svg` — uus, üks klots), pliiats, vihik, käärid, koolikott,
lumehelves, õhupallid, maja, film, süda, Kriksu 4 asendit).

Stiil: `docs/TEXTBOOK_ART_BIBLE.md` (must joon `#1E1E1E`, valge, **üks** sinine aktsent `#5B93EE`, helesinine laik
`#E4EEFF`, hall `#D9D9D9`; ilma tekstita pildis) **+ lastepõhi** `docs/KIDS_SPEAKING_PROGRAM.md` § 8.3: lasteraamatu
proportsioonid (mitte chibi, mitte kriipsujukud), ilmekad näod, iga loetav asi eraldi ja täpse arvuga, ülemine veerand
tühi (mullide jaoks), üks hetk = üks stseen.

Püsitegelased (alati sama välimus; enne stseene genereerida tegelaste leht `kids-cast-1`):

| Nimi | Välimus | Roll |
|---|---|---|
| **Kriksu** | ~1-aastane kutsikas, valge, üks must kõrv, sinine sall (= `kids-art/kriksu-*.svg`) | uustulnuk, ajab sõnad segi |
| **Mia** | tüdruk ~7–8, kaks lühikest patsi, sinine jope/kampsun | julge, armastab küsida |
| **Mark** | poiss ~8–9, lokkis juuksed, tedretähnid, hall jope, sinine sall | rõõmus, eksib ja naerab |
| Teised lapsed | hallides riietes, eri soengud | tegevuse täitjad |

## Vajalikud pildid (3 briifi, 4 kohta lehtedel)

| id | Kus | Formaat | Tegelased | Stseen ja kompositsioon | Ülesanne (learningJob) | Aktsent |
|---|---|---|---|---|---|---|
| `ks58-02-scene` | ks58-002 lapse leht (186×84 mm) + ekraan E1 | panoraam ≈ 2:1; ekraanil 16:9 | Kriksu, Mia, Mark | Talvine hoov, kuused, maja. **Vasakul** Mark väriseb, käed risti, sinine sall käes (tema mull „Mul on külm!”). **Keskel** lumememm ilma nina, mütsi ja sallita, **täpselt 3** musta nööpi; kõrval Mia porgandiga. **Paremal** Kriksu, müts hammaste vahel, vaatab Miat (tema mull „Anna palun porgand!”). Ülemine veerand — taevas mullide jaoks. | „Mis on puudu?” — 3 asja; „Mitu nööpi? — Kolm.”; „Kellel on porgand? — Mial.”; „Kus on Kriksu?” | Mia porgand ja Marki sall |
| `ks811-02-scene` | ks811-002 lapse leht (186×55 mm) + ekraan E1 | panoraam ≈ 3:1; ekraanil 16:9 | Mia, Mark, Kriksu + 5 last hallis | Talvine mägi tiigi ääres, 6 kohta vasakult paremale (numbrid 1–6 on lehe allservas, pildis teksti ei ole): **1** Mark ja poiss hallis ühel kelgul · **2** Mia uisutab tiigil · **3** tüdruk suusatab · **4** kaks last ehitavad lumelinna · **5** poiss viskab lumepalli, Kriksu hüppab järele · **6** tüdruk joob termosest kakaod. Tegevused ei kattu; ülemine veerand — taevas. | „Kes mida teeb?” — 6 tegevust; „Mitu last kelgutab? — Kaks.”; „Mida Mia teeb? — Mia uisutab.” | Mia jope (küsimus temast) |
| `ks58-01-tunded` | ks58-001 ekraan E2 (2 kaadrit, kolmas on olemas `kriksu-happy.svg`) | 2 × 1:1 (sama raam kui `kids-art/kriksu-*.svg`, 300×300) | Kriksu | (a) **kurb**: kõrvad all, pisar, suunurgad alla; (b) **väsinud**: haigutab, silmad pooleldi kinni, käpp suu ees. Sama joon ja laik nagu `kriksu-happy.svg`. | „Halvasti. Ma olen kurb.” · „Ma olen väsinud.” | sinine sall (nagu teistel Kriksu piltidel) |

Kuni piltideta: tunnid töötavad (õpetaja leht ütleb, mida teha): ks58-002 — küsimused paberist lumememme kohta vaibal;
ks811-002 — „elav pilt” (6 last tarduvad kohtadel 1–6); ks58-001 — õpetaja teeb näo ise.

## Soovid (ei takista tunde)

| id | Miks | Briif |
|---|---|---|
| `kids-cast-1` | tegelaste ühtne välimus | leht: Kriksu, Mia, Mark, õpetaja Leena täispikkuses eest + Mia ja Mark profiilis; omavaheline pikkus; sama joon |
| ~~`kids-art/ball`~~ | **tehtud käsitsi**: `kids-art/beachball.svg` (rannapall, üks sinine segment); vana `ball.svg` jäi k56/k67 tundidele muutmata | — |
| `kids-art/doll` (ümberjoonistus) | dizainer: loeb kui „tüdruk” | nukk istub, ümarad põsed, lips, liigesekäed — selgelt mänguasi |
| `kids-art/scarf` (uus) | sõna „sall” on tunnis, ikooni pole | sinine triibuline sall, 1:1 |
| `kids-art/notebook` (ümberjoonistus) | vihik ja raamat on liiga sarnased | õhuke spiraalvihik joontega vs paks raamat lehtedega |

Pärast genereerimist: failid `crm-v2/public/kids-art/<id>.svg|webp` (või `textbook-art/kids/…`), `ph: '<id>'`
asendada `img` andmetes (`crm-v2/src/features/worksheet-generator/admin/course/kids/speaking/jan2027.js`), dizaineri
kontroll, siis `node tools/kids-print/speaking-jan.mjs --print …` uuesti.
