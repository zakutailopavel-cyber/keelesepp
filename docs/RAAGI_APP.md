# KeeleSepp · Räägi — AI-õpetaja Liis (piloot)

Eraldi telefonirakendus (PWA) aadressil `crm.epkoolitus.ee/raagi`, õpetaja „Liis” ja viis A2 teemat: „Tutvumine”,
„Pere”, „Minu päev”, „Kodu”, „Kohvikus” (vt „Teemad”).
Omanik kiitis makett 22.12.2026 heaks („Да, очень нравится”); makett: `printimiseks/ai-opetaja-tutvumine/`
(ei ole repos). Rakendus on **peidetud**: näevad ainult omanik/admin ja piloti õpilased; CRM-i menüüs linki ei ole.

## Mis see on

Üks vestlusmootor, kolm vormingut, ühine edenemine („Tänane tulemus”):

| Vorming | Ekraan | Mida teeb |
|---|---|---|
| 1 Vihik | `/raagi/vihik` | käsitsi kirjutatud vihikuleht: selgitus (kus? → -s, kust? → -st, räägin + keelt; töötan, kaks last) + lünkadega kontroll, 2 lehte |
| 2 Kõne | `/raagi/kone` | täisekraani „kõne” Liisiga: hoia ja räägi, subtiitrid, Aeglasemalt, RU tõlge, faaside riba; „Näita suurel ekraanil” = klassivaade |
| 3 Vestlus | `/raagi/vestlus` | Telegrami-laadne kiire kordus häälsõnumitega (5 küsimust), parandus mullis koos reegliga |
| Tulemus | `/raagi/tulemus` | punktid, õnnestumised, „Paranda” (ringitud vale sõna → õige), järgmine kordus ülehomme |

Avaleht näitab eilse tunni ühte õpetaja märgitud viga (`practiceErrors`, ainult `visibleFrom` möödas — sama, mida
õpilane juba oma kabinetis näeb) ja tänaseid tehtud vorminguid.

## Teemad (22.12.2026, haru `agent/raagi-topics`)

A2 kursuse järjekorras (`docs/A2_CURRICULUM_100.md`), igaüks oma sisupakett `content/<id>.js` sama kujuga
(`TOPIC`, `STEPS`, `REVIEW_STEPS`, `NOTEBOOK`, `LIIS_ANSWERS`, `RULES`, `SKILLS`, `SUGGESTIONS`, `FINISH`); register
`content/topics.js` (`TOPICS`, `topicById`, `stepById`, `topicOfStep`, `ALL_RULES`, `rulesOf`, `openTopics`). Sammude id-d
on kõigi teemade peale unikaalsed (Mac saab ainult sammu id). Hindajad: Tutvumine `engine/match.js`, teised
`engine/judges/<id>.js` + ühised plokid `engine/judges/common.js` (arv + osastav, „üks” + nimetav, „ei ole” + osastav,
sihitis osastavas, pöördelõpud) ja sõnatabelid `content/words.js`.

| Teema | Moodul / avaneb tunnist | Kõne sammud | Tüüpvead (vene/ukraina emakeelega) → reegel |
|---|---|---|---|
| Tutvumine | 1 / a2-001 | nimi, päritolu, elukoht, töö, keeled, pere, küsi | kus/kust, ma -n, keelt, kaks last |
| Pere | 2 / a2-006 | õed-vennad, vanus, nimi, välimus, vanemad, küsi | kaks õed → õde, üks venda → vend, ei ole vend → venda, „Mina on” → Mul on, emal on 60 aastat → ema on 60 aastat vana, emal nimi → ema nimi, „on” puudub, vennad on pikk → pikad, vanemad elab → elavad, kas sul on lapsed → lapsi |
| Minu päev | 3 / a2-011 | ärkan, hommikusöök, tööle, õhtu, sport, küsi | ma ärkab → ärkan, ärkan seitse/kella seitse → kell seitse, joon kohv → kohvi, ma minen → lähen, tööl/koolis → tööle/kooli, kaks kord nädal → kaks korda nädalas, mis kella → mis kell, sa ärkab → ärkad |
| Kodu | 4 / a2-016 | korter/maja, toad, köök, korrus, meeldib, küsi | elan korter → korteris, kolm toad → tuba, „Minu korter on kaks tuba” → korteris on, neli toolid → tooli, kaks aken → akent, kolmandas korruses → kolmandal korrusel, ma meeldib → mulle meeldib |
| Kohvikus | 6 / a2-026 | jook, söök, maitse, maksmine, küsi | üks kohvi → kohv, kaks kohv → kohvi, soovin tee → teed, on hästi → on hea, maitseb hea → hästi, maksan kaart → kaardiga, sularaha → sularahas, see maksad → maksab |

**Mis teemad õppija näeb** (`openTopics`, omaniku reegel 2026-12-01: iseharjutus kordab ainult tunnis olnut):
admin (ka piloti kaardiga) ja töötaja ilma kaardita → kõik; õppija → tema **toimunud** tunnid (`lessons`, `status`
„Toimunud” või tühi, `topicLessonId`): kõige kaugem `a2-NNN` avab teemad, mille `fromLesson` ≤ see; hilisema kursuse
tund (`a2b1-`, `b1b2-`, `est-c1-`) → kõik; kursuse tunde pole (rakendus ei tea kohta) või lugemine ebaõnnestub → kõik.
„Tutvumine” on alati lahti. Planeeritud tund ei ava midagi.

**Avaleht:** teemavalija „Teemad” (rida kiipe, ✓ = täna tehtud), valik jääb seadmesse (`localStorage
raagi.topic.<uid>`); kõik kolm vormingut, eelvaated (`TOPIC.preview`), „Tänane tulemus” ja tehtud-märgid on teema kaupa.
Vanad kirjed ilma `topicId`-ta loetakse „Tutvumine”-ks. CRM-i vahekaart näitab teemat sessiooni real („Pere: …”) ja
päises kõiki harjutatud teemasid.

**Andmed:** `tutorSessions.topicId` ∈ `tutvumine | pere | paev | kodu | kohvik` (reegel `firestore.rules`; uus teema =
reeglisse lisada + rules deploy). Muud skeemi muutust pole.

**Hääl ja Maci kontroll (22.12.2026 õhtul):** 130 uut Liisi lauset sama häälega (`--instruct "female, middle-aged"`,
samad seemned), tunnivalvur hoidis tööd ~1 h (tund käis), siis 109 lauset 617 s jooksul (mediaan 5,2 s võte,
`nice 15`, Maci teenus samal ajal üleval); 2 lühikest lauset vajasid 5. võtet. Kokku 201 faili, 323 s heli, 2,2 MB.
`pregen.py` ei kuku enam, kui whisper lõikab täpitähe pooleks (`errors="replace"`). Maci suitsutest uutel teemadel
(`smoke.js` + 46 sünteetilist meeshääle klippi, igal sammul õige lause ja tüüpviga, `step` failis `index.json`):
mediaan **2,4 s** käigu kohta (esimene 1,6 s, p90 3,3 s, max 8,9 s; keeletuvastus ~1,1 s, eesti tekst ~1,25 s, reeglid
< 5 ms) — aeglasem kui hommikul (0,56 s), sest paigaldatud teenus töötas samal ajal ja test käis `nice 15`-ga.
**Tulemus:** 23/23 õiget lauset → õige (valehäireid 0); 14/23 tüüpviga → viga õige parandusega; 9/23 kuulis
kõnetuvastus juba õige vormina („Ma elan korter” → „korteris”, „kaks kord” → „korda”, „tööl” → „tööle”) ja need
läksid õigeks — sama mure mis „Tallinna” → „Tallinnas”, kuulub kõnetuvastuse peenhäälestusse (#1918), mitte reeglitesse.
Kohalik mudel (gemma3:12b) oli külm ja jäi 6 s piiri taha → leebe tee „õige” (nagu ette nähtud).

**Uue teema lisamine:** 1) `content/<id>.js` (sammud: `id` unikaalne, `rule`, `key` — subtiitri allajoonitud sõna, `own`
— „Ütlesid oma …”, `kind: 'ask'` küsimussammul, `examples[0]` õige, `examples[1]` tüüpviga); 2) `engine/judges/<id>.js`
(`STEP_JUDGES`, `ASK`) + `judges/index.js`; 3) `topics.js` registrisse; 4) iga reegli jaoks õige + vale lause
`engine/topics.test.js`-is (test kontrollib, et igal reeglil on juhtum ja soovitus); 5) reeglisse `topicId`; 6) hääl
(`lines.mjs` → `pregen.py`, ainult uued laused).

## Failid

- `crm-v2/raagi.html` — eraldi Vite'i sisend (oma bundle `raagi-*.js` ~58 KB / 19 KB gzip, CRM-i menüüd ei laadita).
- `crm-v2/public/raagi/` — `manifest.webmanifest` (start_url/scope `/raagi`), ikoonid (`icon-192/512`,
  `icon-maskable-512`, `apple-touch-icon`, joonistatud Liisist `e2e/raagi-shots.cjs`-iga), `liis.svg`, `voice/` (häälepank).
- `crm-v2/public/fonts/raagi/` — Instrument Serif, Caveat, Geist Mono (OFL, oma serverist; Geist on juba `fonts/geist`).
- `crm-v2/src/features/raagi/`
  - `content/tutvumine.js` — tunni skript andmetena: sammud (küsimus, kordus, näidis, Liisi vastus, tüüpvead), reeglid
    (et + ru + „miks”), kohad (Tallinn → Tallinnas/Tallinnast, Kohtla-Järve → -l/-lt), vihik, soovitused õpetajale.
  - `content/voiceLines.js` — kõik Liisi püsilaused (71) + võti (FNV-1a) häälepanga jaoks.
  - `engine/match.js` — lause hindamine (õige / viga + parandus + sõnade vahemik / ebaselge), Unicode-sõnapiir.
  - `engine/conversation.js`, `engine/session.js` — vestluse olek, tulemus, `tutorSessions` kirje.
  - `engine/scriptedProvider.js` — **skriptitud pakkuja** (võrguta): salvestis → õppija valib, mida ütles (või kirjutab).
  - `engine/macProvider.js` — **Maci pakkuja** (vt allpool); kui Mac ei vasta 12 s jooksul → skriptitud pakkuja.
  - `app/*` — ekraanid; `staff/AiTutorTab.jsx` + `staff/staffSummary.js` — CRM-i vahekaart.
- `crm-v2/src/services/firebase/tutorSessions.js` (`tutorPilotService`, `tutorSessionsService`), `tutorTurns.js`.
- `crm-v2/src/features/students/StudentProfilePage.jsx` — vahekaart „AI-õpetaja” (ainult töötajad; õpetaja näeb seda
  ainult piloti kaardil, admin alati, et saaks piloti sisse lülitada).
- `functions/raagi-tutor-core.js` — pilve liidese leping (EI OLE eksporditud, ei käivitu), vt „Pilve liides”.
- `tools/raagi-worker/` — Maci teenus (`index.js`, `core.js`, `engine.js`, `install-mac.sh`, plist, `tts/pregen.py`).
- `vercel.json` — `/raagi` ja `/raagi/<ekraan>` → `raagi.html`; failid (`voice/`, ikoonid, manifest) jäävad failideks;
  `X-Robots-Tag: noindex`. `vite.config.js` teeb sama `vite dev`/`preview`-is.

## Lipp: kes näeb

- `raagiPilot/{studentId}` = `{ on: true, addedAt, addedBy }`. **Kirjutab ainult admin**: õpilase kaart → „AI-õpetaja”
  → „Lisa piloti” / „Lülita välja”. Kaardi õpetaja ja kaardi õpilane võivad lugeda; keegi teine ei näe.
- `/raagi` avaneb õpilasele ainult siis, kui tema konto on seotud aktiivse kaardiga ja selle kaardi `raagiPilot.on`.
  Teistele: „See leht ei ole avatud” (link ei anna midagi).
- **Admin ilma õpilase kaardita** (omanik + teine admin, piloti esimesed õppijad 22.12.2026) õpib päris režiimis
  pseudo-id-ga `staff-<uid>`: sessioonid salvestuvad (`tutorSessions/staff-<uid>_<ms>`), Mac töötab
  (`tutorTurns`, heli `homework/staff-<uid>/…`), rakenduse avalehel „Viimased korrad”. Reegel `raagiAdminLearner`:
  ainult admin ja ainult oma `staff-<uid>`; õpilased/õpetajad seda id-d kasutada ei saa. Lülitit pole vaja.
- Lapsevanemad ei näe ei rakendust ega tulemusi (perekonnad näevad ainult seda, mida omanik avab).

### Kuidas lülitada õpilane piloti

1. CRM → Õpilased → kaart → vahekaart „AI-õpetaja” (admin) → „Lisa piloti”.
2. Saada õpilasele link `https://crm.epkoolitus.ee/raagi` (ta logib sisse oma tavalise kontoga). Telefonis: Jaga →
   „Lisa avaekraanile” — avaneb eraldi rakendusena.

## Andmemudel ja reeglid (`firestore.rules`)

| Kogum | Kes kirjutab | Kes loeb | Väljad |
|---|---|---|---|
| `raagiPilot/{studentId}` | admin (create/update/delete) | kaardi töötajad, kaardi õpilane | `on`, `addedAt`, `addedBy` (= kirjutaja uid) |
| `tutorSessions/{studentId}_{13 numbrit}` | õpilane ise, ainult loob (piloti kaart, oma uid) | kaardi töötajad, õpilane | `studentId, studentUid, topicId ('tutvumine'), format (vihik/kone/vestlus), provider (scripted/mac/server), version 1, startedAt, endedAt, createdAt, seconds ≤ 3600, ok, total ≤ 50, score 0–10, summary ≤ 300, wins ≤ 10, errors ≤ 20, skills ≤ 20`; kustutab ainult admin |
| `tutorTurns/{studentId}_{13 numbrit}` | õpilane loob (`status: 'new'`); Mac vastab admin SDK-ga | kaardi töötajad, õpilane | `studentId, studentUid, session, format (kone/vestlus), step, attempt 0–3, audioPath ('' või homework/<kaart>/raagi_<id>.webm/m4a/ogg/mp4), text ≤ 300, status, createdAt` + Maci vastus |
| `raagiWorker/{id}` | ainult admin SDK (Mac) | iga sisseloginud liige | `at, models, host` (Maci elumärk) |

Vead on samas kujus nagu `practiceErrors`: `{ said, corrected, span: { said: [a,b], corrected: [a,b] }, rule, step, fixed }`
(sõnaindeksid `[algus, lõpp)`). Heli: olemasolev Storage'i tee `homework/{studentId}/…` (kaardi õpilane ja töötajad;
`audio/*`, < 20 MB) — `storage.rules` muutmata. Mac kustutab `raagi_` helid 14 päeva pärast ja käigud 30 päeva pärast.

Emulaatori testid: `functions/raagi-tutor-rules-emulator.integration.js` (õpilane kirjutab oma, kaardi õpetaja loeb,
teine õpetaja / vanem / võõras ei loe ega kirjuta, ainult admin lülitab piloti; vale kuju keeldutakse).

## Mootori liides (pakkujast sõltumatu)

```js
provider.turn({ stepId, attempt, blob?, text?, format, session }) →
  { heard: string|null, choices?: string[],            // null = ei kuulnud → õppija valib
    judgement: { verdict: 'ok'|'error'|'unclear', said, corrected?, span?, rule? },
    reply: { et, ru }, say: string[],                  // Liisi vastus ja mida ta valjult ütleb
    advance: boolean, together?: string, answer?: true, // edasi / „ütleme koos” / Liisi enda vastus (küsi-samm)
    audioUrl?, via: 'scripted'|'mac'|'scripted-fallback'|'server', ms? }
provider.speak(text, { rate })
```

Reegel: **reeglid otsustavad alati, kui nad teavad** (tüüpvead on skriptis); mudel ainult siis, kui lause on väljaspool
skripti (`unclear`). **Õige lause on õige kohe** (omanik 22.12.2026): sõnad ees („Praegu…”, „Jah, …”, „Nüüd…”) ei
peida vastust; küsimus Liisile mis tahes sammus („Kust sa pärit oled?”) on õige — Liis vastab ja küsib uuesti
(`stay: true`, katset ei kulu, punkte ei mõjuta); lause, mida reeglid ei otsusta ja milles pole teadaolevat viga, on õige
(`lenient`). Mac küsib enne mudelilt (`respond({ lenient: false })`), aga mudel võib leida ainult **vea päris
parandusega**; vastuseta / ebakindel / ainult sisu lisav mudel → õige, mitte kunagi „ebaselge”. Kolm pakkujat: skriptitud (brauseris, võrguta), Mac (`tools/raagi-worker`), pilv (tulevikus,
`functions/raagi-tutor-core.js`). Rakendus valib: Mac, kui `raagiWorker/mac.at` on värskem kui 3 min (või `?pakkuja=mac`);
`?pakkuja=skript` sunnib skriptitud pakkujat.

## Maci pakkuja (`tools/raagi-worker`)

Sama muster nagu tunni elav tekst: brauser laeb õppija käigu heli Storage'i ja kirjutab `tutorTurns` dokumendi →
Mac võtab selle tehinguga (`status: 'working'`) → kuulab → hindab → kirjutab vastuse samasse dokumenti → rakendus kuulab
(`onSnapshot`). Kõik jääb Macile: pilve kõne-, keele- ega häälteenust ei kutsuta.

1. heli → 16 kHz wav (ffmpeg);
2. kõne → tekst: transkribeerija `liveAsr.js` + `whisperServer.js` (vene/eesti tuvastus large-v3-turbo'ga, eesti tekst
   TalTechi eesti mudeliga), **oma** soojad serverid portidel 18435/18436 (transkribeerija omi 18431/18432 ei puututa),
   10 min jõudeolekul seisatakse;
3. hindamine: rakenduse enda reeglid (`crm-v2/src/features/raagi/engine` koopia, `install-mac.sh` kopeerib);
4. ainult `unclear` korral: kohalik Ollama `gemma3:12b` (temperatuur 0, ≤ 80 sõne, 6 s piir; `gemma4:26b-a4b` ei mahtunud
   22.12 whisper-serverite kõrvale mällu — Metal „Insufficient Memory”) —
   „kas lause on õige ja mis on õige lause”; tõrke korral jääb reeglite vastus;
5. vene keeles vastus → „Proovi eesti keeles!”, teisel korral „Ütleme koos: …”.

Prioriteet: tunni salvestus jääb esikohale — Liisi teenus jookseb `Nice 5`-ga ja teeb ainult lühikesi käike;
raske töö (häälepanga tegemine, mõõtmised, mudelite laadimine) ei käi kunagi salvestatava tunni ajal
(`lesson-active.json` värske ≤ 120 s). Kui tunnid käivad samas Macis, pane `RAAGI_HEAVY_FROM=20` — siis ainult
20:00–06:00 (Tallinna aeg). 22.12.2026: tunnid käivad teises arvutis, seega ainult tunnivalvur.

### Maci paigaldus (omanik pärast ühendamist)

Eeldus: tunni transkribeerija on paigaldatud (`~/KeeleSeppTranscriber`: mudelid, võti, `app/`).

```sh
cd <repo> && git pull
bash tools/raagi-worker/install-mac.sh          # kopeerib ~/KeeleSeppRaagi/app, launchd ee.keelesepp.raagi
tail -f ~/KeeleSeppRaagi/raagi.log              # „raagi worker started”, iga käik: samm, otsus, ajad
```

Peatada: `launchctl unload ~/Library/LaunchAgents/ee.keelesepp.raagi.plist`. Eemaldada: lisaks `rm -rf ~/KeeleSeppRaagi`.
Transkribeerija faile ei muudeta. Kontroll ilma Firebase'ita: `cd tools/raagi-worker && npm test` ja
`node smoke.js <klippide kaust>`; kogu tee emulaatoriga: `smoke-emulator.js` (päis failis).

### Hääl (Liisi häälepank)

Liisi püsilaused (71 → 22.12 õhtul 201, kõik viis teemat) tehakse **üks kord** Macis avatud mudeliga OmniVoice (k2-fsa, Apache-2.0, töötab võrguta Apple
Siliconil): `tools/raagi-worker/tts/pregen.py`. Iga võte kuulatakse eesti whisperiga üle; kui sõnad ei klapi, tehakse
uus (teine seeme). Tulemus `crm-v2/public/raagi/voice/<võti>.m4a` + `index.json`; rakendus mängib neid, muidu seadme
eesti häält (kui on), muidu ainult subtiitrid. Mõõdetud 22.12: vaba Maci peal 2–3 s lause kohta (tunni
transkribeerimise ajal 17–39 s); 71 lauset, 89 s heli, 780 KB, kõik üle kuulatud (5 lauset vajasid teist võtet). Elavat
kõnesünteesi iga käigu kohta veel ei ole — dünaamilised laused (parandus õppija enda sõnadega) on subtiitrid + seadme
hääl; 2–3 s teeb selle hiljem võimalikuks. **Häält ei ole inimene veel kuulanud** — omanik kuulab enne piloti algust.

```sh
python3 -m venv ~/KeeleSeppRaagi/tts-venv && ~/KeeleSeppRaagi/tts-venv/bin/pip install omnivoice soundfile
cd tools/raagi-worker && node lines.mjs > /tmp/lines.json
~/KeeleSeppRaagi/tts-venv/bin/python tts/pregen.py --lines /tmp/lines.json --out ../../crm-v2/public/raagi/voice
```

### Mõõdetud kiirus (22.12.2026, kooli Mac M5 Pro 24 GB, sünteetilised eesti klipid + üks vene)

| Tee | Aeg |
|---|---|
| üks käik emulaatoriga: üleslaadimine → `tutorTurns` → Mac → vastus nähtav | mediaan **0,56 s**, esimene 2,0 s (whisper-serverite käivitus) |
| sellest: keele tuvastus / eesti tekst / reeglid | ~0,25 s / ~0,27 s / < 5 ms |
| vene keeles vastus (tuvastus + vene tekst) | 0,8–1,3 s |
| väljaspool reegleid: + kohalik mudel `gemma3:12b` | + 0,6–1,3 s (soe), + 3,5 s (külm) |
| õige lause, mida reeglid enne ei tundnud („Praegu ma olen kodus lastega.”, küsimus „Kust sa pärit oled?” päritolu sammus) | enne: „ebaselge” pärast 6 s mudeli ootamist; nüüd: **õige kiirteel, < 5 ms, mudelit ei küsita** |

Päris telefonis lisandub üleslaadimine üle võrgu (sõltub ühendusest). Eesmärk ≤ 3–4 s on täidetud.
Testlausetest (8 eesti + 1 vene) tunti ära kõik; 4 seemnevigast 3 jäid vigadeks, **„Ma elan Tallinna.” kuuldi kui
„Tallinnas”** (whisper „parandas” vea) — see kuulub kõnetuvastuse treenimisse (#1918), mitte mootori reeglitesse.

## Pilve liides (tulevikus, praegu välja lülitatud)

`functions/raagi-tutor-core.js` — callable'i tuum, mida **ei ekspordita** ja mis ei kutsu ühtegi tasulist teenust;
võtmeid ei ole. Kontrollib: sisselogitud, piloti õppija, sisendi kuju; piirid enne iga käiku:
`userTurnsPerDay 120`, `userSecondsPerDay 1200`, `userEurPerDay 0.5`, `userEurPerMonth 5`, `schoolEurPerDay 10`
(Tallinna päev). Pilve pakkuja peab tagastama sama kuju nagu ülal; rakenduse poolel lisandub `provider: 'server'`.
Sisse lülitamine vajab omaniku eraldi luba (tasuline teenus, võtmed, deploy).

## Elav Liis (omanik 22.12.2026 „аватар более живой”)

Liis ei ole enam staatiline pilt avalehel, „Kõnes” (portree + klassivaade) ja „Vestluse” päises: sama must joon,
valge, üks sinine aktsent (`docs/TEXTBOOK_ART_BIBLE.md`), aga kihtidena, mida CSS liigutab.

- **Failid:** `app/liis/Liis.jsx` (joonis kihtidena), `app/liis/hooks.js` (`useLiisReaction`, `useLiisSpeaking`, `useHello`, `useReducedMotion`),
  `app/liis/liisState.js` (puhas olekumasin + heli abifunktsioonid), `app/liis/liis.css`, testid
  `liisState.test.js` / `Liis.test.jsx`. `public/raagi/liis.svg` jääb (ikoonid, eelvaated, vihik, väravaleht).
- **Olekud (`liisState`, prioriteet ülevalt alla):** `listening` (õppija hoiab mikrofoni) → `thinking` (vastust
  hinnatakse) → `correct` / `error` (otsus, `REACTION_MS` = 1,6 s) → `goodbye` (sessioon läbi) → `speaking` (Liisi
  hääl mängib) → `hello` (avalehe esimesed 2,8 s) → `idle`.
- **Pilt (`liisView`):** idle = hingamine, juhuslik pilgutus 2,5–6 s (vahel topelt), aeg-ajalt väike pea kallutus;
  speaking = suu avaneb hääle tugevuse järgi (4 astet, müravärav), kulmud liiguvad veidi, pea õõtsub vaevumärgatavalt;
  listening = kummardub lähemale, noogutab aeglaselt, pea ümber ring, mis kasvab õppija hääle järgi; thinking = silmad
  üles-kõrvale, üks kulm üles, „…”; correct = naeratus + üks noogutus + ✓; error = sõbralik „hmm” (kulm, kallutus),
  **650 ms paus** (`ERROR_BEAT_MS`, ainult Kõnes), siis ütleb parandust; goodbye / hello = lehvitab üks kord.
- **Hääl → suu:** `media.js` saadab siini (`onLiisSignal`) `{ speaking }`, `{ voice: 0..1 | null }`, `{ mic: 0..1 |
  null }`. Liisi hääl mängib **tavalise `<audio>`-ga**; sama väike `.m4a` dekodeeritakse üks kord Web Audio
  `decodeAudioData`-ga ümbrikuks (30 väärtust/s), mida loetakse `audio.currentTime` järgi — heli ise ei käi kunagi läbi
  Web Audio (iPhone'is ei saa see Liisi vaigistada). Üks rAF ainult heli mängimise ajal. Maci vastuse heli
  (`playUrl(url, { voice: true })`) liigutab samuti suud; õppija enda salvestis mitte. Seadme hääl (speechSynthesis)
  või dekodeerimata klipp → `voice: null` → pehme üldine suurütm (CSS).
- **Mikrofon → ring:** `useRecorder` paneb salvestamise ajal voole `AnalyserNode`'i (kõlaritega ühendamata), üks rAF
  (30/s). AudioContext äratatakse vajutuse sees (iPhone'i reegel); kui ei tööta → ring pulseerib ise.
- **Jõudlus:** liigub ainult `transform`/`opacity`; käsitsi joone filter (feTurbulence) on ainult paigal kihtidel
  (keha, pea joonis), muutuvad osad (kulmud, silmad, suu) on väikesel filtrita kihil (`will-change`), nii et pea
  liikumine on komposiitor, mitte ümberjoonistus. Pilgutus = taimer, mitte tsükkel. Reacti renderdust kaadri kohta ei ole
  (tasemed kirjutatakse CSS-muutujatesse `--m`, `--mic`).
- **Vähendatud liikumine (`prefers-reduced-motion`):** samad näod ja märgid (✓, „…”), aga paigal: ei hingamist,
  kallutust, noogutust, lehvitust, pilgutust ega suu lõksumist; rääkides poolavatud suu.
- **Kontroll:** `npx vitest run src/features/raagi` (olekumasin: milline olek millise sündmuse peale, vähendatud
  liikumine, ümbrik, suu astmed, pilgutus). Demo video: `printimiseks/liis-elav/` (omaniku Macis, mitte repos).
- **Käsitsi värav:** päris vana iPhone'iga üle vaadata (sujuvus, heli valjus mikrofoni ajal), enne kui piloodile laiemalt.

## Mis on praegu „päris” ja mis mitte

- Päris: rakendus, kolm vormingut, salvestamine `tutorSessions`-isse, õpetaja vahekaart, piloti lüliti, reeglid,
  Maci kõnetuvastus + reeglid + kohalik mudel (Maci pakkuja), häälepanga generaator.
- Skriptitud: ilma Macita valib õppija pärast salvestust, mida ta ütles (salvestist ei kuulata). Liisi vastused on
  skripti laused; vabu vestlusi ei ole.
- Ei ole: pilve AI (teadlikult), elav kõnesüntees, õpetaja vahekaardi „Lisa tunniplaani” (asemel „Kopeeri tunniplaani
  jaoks”), teised teemad.

## Kontroll

- `cd crm-v2 && npx vitest run src/features/raagi` (mootor, hindamine, tulemused, kokkuvõte õpetajale).
- `cd functions && node --test raagi-tutor-core.test.js`; emulaator: `npm run test:emulator` (sh `raagi-tutor-rules`).
- `cd tools/raagi-worker && npm test`.
- Pildid: `npx --yes firebase-tools@15.22.3 emulators:exec --project demo-keelesepp-e2e --only auth,firestore,storage
  "node e2e/raagi-shots.cjs printimiseks/raagi-built"` (telefon 390×844 iga vorming, CRM 1200 px, suletud leht).

## Riskid

- Mac on üks: kui ta on kinni / magab, langeb rakendus 12 s järel skriptitud režiimi (õppija valib).
- Mälu: `gemma3:12b` (8 GB) + kaks Liisi whisper-serverit (~1,6 GB kumbki) + transkribeerija omad 24 GB Macis; mudel
  laaditakse ainult `unclear` korral (`keep_alive 15m`). gemma4 26b ei mahu samal ajal.
- Kõnetuvastus võib õppija vea ära „parandada” (lõpu -s): greedy-dekodeerimine ilma `-sns`-ita, aga 22.12 testis
  jäi 1 viga 4-st märkamata — Liis ütleb siis „Õige!” vale lause peale.
- Kõnetuvastus lisab mõnikord lõppu sõnu või kuuleb valesti (whisper) — vale „viga” või vale „õige” on võimalik;
  pilootis vaatab õpetaja „AI-õpetaja” vahekaardil, mida Liis märkis.
- Õppija heli on isikuandmed: hoitakse 14 päeva kaardi Storage'is, näevad ainult kaardi töötajad ja õppija.
