# Банк намерений (intent bank): что ученик хочет сказать и не может

Статус: **шаг 1 сделан (18.12.2026)** — разовый разбор записанных уроков 15.10–17.12.2026, только чтение прод-данных,
частный отчёт с именами лежит вне репозитория (у владельца). Код CRM и транскрибера **не менялся**. Этот файл —
метод, ограничения и план встраивания; примеры ниже синтетические, без имён и реальных фраз учеников.

## Идея

Когда ученик на эстонском уроке говорит по-русски «а как будет…», или говорит по-русски фразу, которую хотел сказать
по-эстонски, — это самый честный источник его **активных** потребностей: не то, что даёт учебник, а то, что ему нужно
сказать сейчас. Сейчас расшифровка урока такие строки сохраняет, но анализ (`analysis.js`) смотрит только эстонские
предложения ученика, и потребность теряется. Ответ учителя (обычно одно слово) тоже нигде не сохраняется.

## Метод (шаг 1)

Источник: `lessonRecordings.transcript` (`[{ speaker, startMs, endMs, text, lang, unsure }]`, см.
[LESSON_RECORDING.md](LESSON_RECORDING.md)), уровень и цель ученика — `students.level`, `students.targetLevel`.

1. **Явные запросы.** Строка ученика содержит «как будет», «как сказать», «как это по-эстонски», «как называется»,
   «что значит», «забыл как», «kuidas öelda», «mida tähendab» и т. п. Контекст: 4 реплики до и до 5 реплик (≤ 20 с)
   после — там обычно ответ учителя.
2. **Неявные.** Реплика ученика по-русски (≥ 3 слов) не позже 15 с после эстонского вопроса учителя (`?` или
   вопросительное слово: kas, mis, miks, kuidas, kus, millal …); в окне ±30 с не меньше 25 % эстонских слов; без
   логистики и техники («не слышно», «повторите», расписание, домашка).
3. Вариант «ученик сказал по-русски, потом сам попробовал по-эстонски» проверен и **отброшен**: почти все случаи —
   чтение текста, перевод задания или русская модель ASR, «услышавшая» эстонскую речь.
4. Соседние кандидаты одного места (≤ 12 с) склеиваются.
5. **Классификация** (модель, без внешних платных сервисов) каждой записи по фиксированной схеме:
   `keep` (настоящее ли намерение), `need` (`productive` — хочет сказать / `receptive` — что значит слово),
   `intent_ru` (что хотел выразить), `function` (назвать, действие, мнение, причина, условие, прошлое, сравнить,
   место, время, количество …), `construction` (один код из списка ниже), `type` (`lexis` / `grammar` / `both`),
   `et_teacher` (что сказал учитель), `et_model` (эстонский вариант **уровня ученика**, не выше уровня + 1),
   `cefr` конструкции, `vs_level` (`in` / `+1` / `+2` от текущего уровня в карточке), `confidence` (`high` /
   `medium` / `low`).

Коды конструкций: `LEX`, `LEX_VERB` (глагол и его формы), `MEELDIMA`, `MUL_ON`, `PEAN_DA`, `MODAL_DA`, `MA_INF`,
`PAST_SIN`, `PERFECT`, `NEG`, `COND_KS`, `COND_UNREAL`, `OLEKS_PIDANUD`, `KUI_REAL`, `SEST_KUNA`, `SEEPARAST`,
`ET_CLAUSE`, `RELATIVE`, `QUESTION`, `OBJECT_CASE`, `NUM_PARTITIVE`, `INNER_CASES`, `OUTER_CASES`, `GA_TA`,
`TRANS_ESS`, `ROLE_FOR` (послелоги eest, kohta, asemel, juurde, taga), `COMPARATIVE`, `TIME_EXPR`, `IMPERS`,
`PARTICIPLE`, `VERB_GOV` (rektsioon), `PHRASAL` (ühendverb), `IMPERATIVE`, `DISCOURSE`, `POLITE`, `NUMBERS`,
`DES_GERUND`, `MODAL_ADV`, `INDIRECT`, `IDIOM`.

Синтетический пример одной записи:

```json
{ "kind": "explicit", "need": "productive", "intent_ru": "сайт сломался",
  "function": "действие (глагол)", "construction": "PHRASAL", "type": "both",
  "et_teacher": "Läks katki.", "et_model": "Koduleht läks katki.",
  "cefr": "B1", "vs_level": "in", "confidence": "high" }
```

## Что показал шаг 1 (без имён)

- 252 урока с расшифровкой → 355 кандидатов → **216 намерений** у 27 учеников (91 урок). 205 «хочу сказать»,
  11 «что значит».
- Лексика 55 %, глагол с формами 16 %; из грамматики чаще всего: местные падежи, rektsioon, ühendverbid, связки
  мнения, выражения времени, послелоги, сравнение. **88 % — в пределах уровня ученика.**
- Учитель дал эстонский вариант в 50 % случаев, обычно одним словом.
- Неявные намерения (переход на русский) ловятся плохо: 24 настоящих из 109 кандидатов. A1 почти нет данных.
- Сверка с курсами: почти всё есть в старых `b1`/`b2` (`grammarPlan.js`) и в картах V7; в V7 пока не видно: глаголы
  изменения (paraneb, halveneb, areneb, tekib, kaob, selgub), бытовые ühendverbid (välja viskama, kokku puutuma),
  послелоги цены и замены (… eest, … kohta, … asemel), сравнение равенства (sama … kui), «selleks, et», связки опыта
  («minu kogemuse põhjal», «enamasti»). Это кандидаты для модулей b1v7 5, 6, 11, 13.

## Ограничения точности

- Опирается на ASR (см. [ASR_ACCURACY_AUDIT_2026-12.md](ASR_ACCURACY_AUDIT_2026-12.md)): у A1/A2 эстонские слова
  ненадёжны; смешанная фраза может уйти в русскую модель и «перевестись»; ответ учителя в тексте может быть искажён.
  Поэтому эстонская речь A1/A2 — не выше `medium`, искажённый русский — `low`.
- Классификация модели не проверена людьми; одна конструкция на запись, хотя во фразе их бывает несколько.
- `et_model` — предложение модели; перед показом ученику его подтверждает учитель.
- Данные почти все из уроков одного учителя; выводы по школе смещены.

## Видимость

**Только сотрудники**: учитель карточки и админ — те же читатели, что у `lessonRecordings` (правила не меняются).
Ученик и родитель не видят русских фраз, меток и счётчиков. В Harjuta ученик видит только **одобренное учителем**
эстонское предложение-карточку. Показывать семьям что-то большее — отдельное решение владельца.

## План встраивания (предложение, кода нет)

1. **Mac (`analysis.js`)**: извлечение только явных запросов + ответ учителя → `lessonRecordings/{id}.analysis.intents[]`
   `{ id, kind, startMs, saidRu, teacherEt, modelEt, function, construction, type, cefr, vsLevel, confidence,
   status: new|approved|rejected, reviewedBy, reviewedAt }`. Локальная модель (как сейчас), без внешних сервисов.
   Без копии аудио: «▶ Kuula» по `startMs`, пока аудио живо (60 дней).
2. **Разбор урока у учителя** (`TranscriptView`): блок «Tahab öelda, aga ei oska» с кнопками «Õige / Muuda / Pole vaja».
   Макет — сначала владельцу.
3. **Разминка** (`live-classroom/warmup.js`): кроме 3–5 ошибок прошлого урока — 1–2 одобренных намерения: учитель
   показывает смысл («ты хотел сказать: …»), ученик говорит по-эстонски, затем ответ. Только `confidence ≠ low`,
   `vsLevel ∈ {in, +1}`.
4. **Harjuta**: карточки-пропуски на одобренных предложениях ученика из **проведённых** уроков (правило «повторяем
   только пройденное» соблюдено), для глагола — «4 формы»; не больше 3 в день.
5. **Карточка «ученик за 30 секунд»**: строка «Tahab öelda» — 3 главные конструкции за 5 последних уроков, 2–3 фразы,
   значок «kordub», если то же всплыло второй урок подряд. Сводка считается в браузере из уроков (как разминка);
   отдельный документ `students/{id}/intentBank/summary` — только если станет медленно.
6. **Во время урока (позже)**: нужна расшифровка в реальном времени; тогда плашка у учителя «а как будет …» с полем
   для эстонского варианта — запись сразу одобрена.
7. Неявные намерения — только после улучшения определения языка в смешанных фразах (аудит, пункт 3).

Связано: [LESSON_RECORDING.md](LESSON_RECORDING.md), [ADAPTIVE_LESSON_SYSTEM.md](ADAPTIVE_LESSON_SYSTEM.md),
[ASR_ACCURACY_AUDIT_2026-12.md](ASR_ACCURACY_AUDIT_2026-12.md), [PRACTICE_ENGINE.md](PRACTICE_ENGINE.md).

## Markersõnad (omaniku nõue 18.12.2026)

Lause läheb panka, kui õpilase repliigis on mõni allolevatest markeritest. Sagedused on panga esimesest proovist: 216 kavatsust, 15.10–17.12.

**1. Otsene küsimus „kuidas öelda” (kõige kindlam):**
- vene: «как будет…» (88), «как сказать…» (62), «как это (по-эстонски)…» (32), «как правильно…», «как называется…», «как переводится…», «как пишется…», «что значит…», «что такое…»
- eesti: «kuidas öelda…», «kuidas on eesti keeles…», «mis see eesti keeles on…», «mis see tähendab…», «mis sõna see on…»

**2. Unustamine või sõna otsimine:**
- vene: «забыл(а) (слово)…» (18), «не знаю, как…», «как там…», «как его…», «ну это… как…», «это когда…», «это слово…», «вот это…»
- eesti: «ma ei mäleta…», «ma unustasin…», «ma ei tea, kuidas…»
- Häälitsused («ээ», «эмм», «ну») lähevad arvesse ainult siis, kui nende järel tuleb vene sõna või fraas.

**3. Kaudne kavatsus (vajab konteksti, usaldus madalam):**
- õpetaja esitab eestikeelse küsimuse või ülesande ja õpilase vastus on täielikult vene keeles, ilma kõrvalteemata;
- õpilane alustab eesti keeles ja vahetab lause keskel vene keele vastu;
- vahetult pärast seda kordab õpetaja või õpilane sama mõtet eesti keeles: see on paar „tahtis öelda → eestikeelne vaste”.

**Välistused (ei lähe panka):**
- kõrvalteemad ja olme (telefon, tehnika, tasu, aeg), õpetaja vene keeles antud seletus;
- „что значит…”, mis küsib tekstis nähtud sõna kohta. See on passiivne sõnavara ja läheb eraldi märkega «понимание», mitte «хочу сказать»;
- ettelugemine ja õpetaja järel kordamine;
- ASR-müra: lühikesed tükid alla 1 s, `unsure`-märgiga sõnad.

**Mida salvestada:** marker, õpilase vene fraas (või selle tähendus), õpetaja eestikeelne vastus 30 s jooksul, aeg, tund. Kõik on nähtav ainult töötajatele.

## Öine täiendus (agent/intent-bank-nightly, 18.12.2026)

Skript `tools/lesson-transcriber/intent-bank-extract.js` täiendab kohalikku panka (`~/KeeleSeppTranscriber/intent-bank.json`,
sama fail, mida loeb ratas `INTENT_BANK`) iga öö enne ratast (`docs/VOCAB_WHEEL.md` §9). Production'it ainult **loeb**
(`lessonRecordings` staatusega `done`, keel `et`; `students.level`), Firestore'i ei kirjuta.

- **Otsing:** õpilase rida, milles on marker ülaltoodud loendist (rühmad 1 ja 2). Rühm 2 („забыл”, „не знаю, как”) läheb arvesse
  ainult siis, kui lähedal (≤ 12–16 märki) on „как / сказать / будет / слово / называ”; eesti „ma unustasin / ma ei mäleta”
  ainult lühikeses reas (≤ 6 sõna). Välistused: olme ja tehnika, „на русском / по-русски” (otsib vene sõna), „Как это?” ilma
  jätkuta. Kandidaadid ≤ 12 s vahega liidetakse.
- **Kirje:** `intent_ru` = sõnad pärast markerit (täitesõnad maha), kui neid pole — sõnad enne markerit või õpilase naaberrida;
  `et_teacher` = õpetaja esimene eestikeelne rida (≤ 12 sõna) 20 s jooksul, muidu `null`; `et_model`, `construction`, `type`,
  `cefr` — kohalik gemma4 (Ollama, nagu `analysis.js`), mudeli puudumisel `null`; mudeli `keep: false` (müra, olme) jätab kirje
  failis alles, aga ratas seda ei näita. `confidence`: rühm 1 + õpetaja vastus `high` (A1/A2 `medium`), muidu `medium`, ilma
  tähenduseta `low`. Lisaväljad: `source: "auto"`, `marker`, `raw`, `rec`, `t` (sekundid).
- **„Mis see tähendab”** (`что значит / что такое / как переводится / mis tähendab`) → `need: "receptive"`, `keep: false`.
- **Kaudsed** (vene vastus eesti küsimusele) on vaikimisi **väljas** (`--implicit` lülitab sisse): täpsus 21 %.
- **Stabiilne id:** `A` + sha1(`rec|t`) 10 märki. Kirje, mille tund ja aeg (±10 s) on pangas juba olemas, jäetakse vahele.
- **Käsitsi kirjeid ei muudeta:** uued lisatakse lõppu. Tunde kuni viimase käsitsi kirje kuupäevani (praegu 16.12) ei lisata —
  need on käsitsi läbi vaadatud ja tagasi lükatud kandidaate failis pole.
- **Varukoopia:** enne igat kirjutamist `<pank>.bak-<aeg>`, alles 14 viimast; kirjutamine ajutise faili ja ümbernimetamisega.

**Täpsus (kuivkäivitus `--eval --days 30 --until 2026-12-17 --no-model`, 134 tundi 17.11–17.12, 114 käsitsi kirjet):**
otsesed markerid — leitud 144, käsitsi kirjetega kattub 100: **täpsus 69 %**, **saagis 97 %** otseste käsitsi kirjete suhtes
(88 % kõigi, sh kaudsete suhtes). Vale-positiivsed on peamiselt „как сказать” keset juttu ja vene sõna otsimine; osa neist
lõikab ära mudeli `keep: false`. Käsitsi pank sisaldab ainult kinnitatud kirjeid, seega täpsus on alampiir.

## Fraasi allikas ja kvaliteet (agent/bank-brain-1218, 18.12.2026)

Astra ülevaade (18.12): pank leiab kavatsused hästi, aga eestikeelse fraasi `et_model` kvaliteeti keegi ei kontrollinud
(gemma4: «See on hiljem.» sõnale «поздно»). Nüüd valib `tools/lesson-transcriber/intentPhrase.js` fraasi kolmest allikast:

1. **Õpetaja vastus** `et_teacher` — kui see on eestikeelne, ≤ 10 sõna ja **samast asjast**: selle sõnad kohtuvad kavatsuse
   masintõlkega või selle tagasitõlge kohtub kavatsusega (sõnatüvi 4 tähte). Muidu (teine teema, moonutatud) jäetakse vahele.
2. **TartuNLP masintõlge** (`api.tartunlp.ai/translation/v2`, tasuta avalik API, ainult tekst, heli mitte) ru → et,
   kontrollitud kohaliku GEC-iga (`llammas-gec`, ≥ 3 sõna; sõna või kaks GEC ainult nimetavasse paneks) ja **tagasitõlkega**
   et → ru (peab kavatsusega kohtuma).
3. **gemma4 range viibaga** (`strictPrompt`): õpilase tase, sõnapiir (A1 5 … C1 12), kolm näidet, ainult JSON; samad kontrollid.

Tõlgitakse gemma `meaning_ru` (mida õpilane tahtis öelda, ≤ 8 sõna), kui see jääb õpilase rea lähedale (jagab sõnatüve
repliigiga) ega ole ise küsimus „как сказать”; muidu markeri järel olevad sõnad. Mudel näeb ka 20 s enne olnut (`ctx`).

**Uued väljad:** `et_source` (`teacher | tartunlp | gemma4 | manual`), `quality` (`ok | check`), `quality_why` (`gec` — GEC
muutis, `meaning` — tähendus ei tulnud tagasi, `long`, `meta` — fraas on ise küsimus, `no-back`, `none`), `ctx`,
`intent_ru_rule` (reegli leitud sõnad). `ok` = kontrollid läbitud; `check` = õpetaja vaatab enne. Käsitsi kirjete teksti ei
muudeta, neile lisatakse ainult `quality` samade kontrollidega. Ratas (`vocab-wheel.js intentsFor`) saab `quality`; kui
automaatkirje fraas ei tulnud õpetaja vastusest, ei näita ratas seda (kõrvalist) õpetaja vastust.

**Parandus:** täitesõnad («ну», «типа», «нет нет», «как бы») ei kadunud kunagi, sest `\b` ei tööta JS-is kirillitsaga;
nüüd töötavad, ja saba «… или», «можно так сказать» lõigatakse ära.

**Käsud:** öine täiendus nagu enne (`--write`, gemma4 + GEC + TartuNLP); `--refresh --write` arvutab panga fraasid ja
`quality` uuesti (varukoopia enne); `--no-translator` ilma TartuNLP-ta. Ollama hoiab mälus ühte suurt mudelit, seega käib
gemma4 kõigile kirjetele enne ja GEC pärast (vahetamine iga kirje järel võttis ~2 min kirje kohta).

**Mõõtmine (50 viimast kirjet 09.–17.12, hinnang metoodikuna, käsitsi):**

| | enne | pärast |
|---|---|---|
| pank nagu failis (49 käsitsi + 1 automaatne): fraas kasutatav | 49/50 (98 %) | — (käsitsi teksti ei muudeta) |
| automaatne tee (ASR-reast): kavatsus õigesti mõistetud / osaliselt / vale / leidmata | 17 / 18 / 11 / 4 | 22 / 12 / 12 / 4 |
| automaatne tee: fraas kasutatav (õige tähendus, grammatika, tase) | 11/50 (22 %) | 17/50 (34 %) |
| õige kavatsuse korral (käsitsi `intent_ru`): fraas kasutatav | 22/50 (44 %) | 35/50 (70 %) |
| õige kavatsuse korral: `ok` → kasutatav / `check` → kasutatav | — | 33/43 (77 %) / 2/7 |
| automaatne tee: `ok` → kasutatav / `check` → kasutatav | — | 13/27 (48 %) / 5/19 |

**Ausalt:** fraasi tegemine paranes selgelt (44 → 70 %), aga automaatse kirje pudelikael on kavatsus ise: moonutatud vene
ASR-rida («после парас кахском и таста эля мисс») ei anna ükski mudel õigeks. Automaatse kirje `ok` ei tähenda „õpilasele
valmis” — enne „Kinnista” vaatab õpetaja (Astra soovitus: „Kinnista” ainult kinnitatud kirjetest, oletused „Kontrolli” alla,
`vocabWheelCare.js`, teise agendi töö). gemma4 vastused kõiguvad jooksust jooksu (temperatuur 0,2): sama 50 peal ±2 kirjet.

**Pank pärast `--refresh` (18.12):** 217 kirjet, `quality: ok` 169, `check` 48. 216 käsitsi kirjest sai `check` 47, kuigi
käsitsi fraasid on hinnangu järgi 98 % kasutatavad: tähenduse kontroll (4-täheline tüvi tagasitõlkes) ei tunne sünonüüme
(„ehitis” → „здание”, intent „строение”). `check` = „vaata üle”, mitte „vale”.
