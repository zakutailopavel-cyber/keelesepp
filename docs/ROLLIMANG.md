# Rollimäng (Maffia, Punker) grupiruumis

Täielik Maffia-mäng Live Classroomi grupiruumis (omanik 20.12.2026, makett `printimiseks/rollimang-makett/makett2.html`).
Õpetaja on juht, ruumi õpilased on mängijad (3–12; grupiruumis kuni 8, alates 20.12.2026). Öö on tume tähistaevaga, päev hele;
värvid sinine / must / valge.

## Failid

- `crm-v2/src/features/live-classroom/rollimang/rollimang.js` — mudel (puhtad funktsioonid): rollide jagamine, öö,
  hommik, kõnelejate järjekord, hääletus, viik, võit, vaimu ülesanded, õpilase vaade.
- `…/rollimang/scenarios.js` — stsenaariumid (rollid et + ru, 6 hommikulugu, fraasid, reeglid et + ru).
- `…/rollimang/useRollimang.js` — hook: tellimused + õpetaja kliendi „mootor”.
- `…/rollimang/Rollimang.jsx`, `rollimang.css` — õpetaja ja õpilase ekraanid (kõik faasid, „Reeglid”).
- `…/rollimang/memoryGameService.js` — mälus olev teenus (ainult testid ja labor).
- `crm-v2/src/services/firebase/liveGames.js` — Firestore.
- `GroupRoom.jsx` — nupp 🎭 „Rollimäng” õpetaja ülaribal (Kiirküsimuse kõrval); õpilasel avaneb mäng ise igas
  uues faasis, „Tahvel” peidab selle faasi lõpuni („Mäng” ribal avab uuesti). „Lõpeta mäng” → `phase: 'off'`.
- Labor: `crm-v2/rollimang-lab.html?view=setup|night|morning|day|vote|end|card|snight|sday|svote|ghost|send`.

## Andmemudel ja ligipääs

| Dokument | Sisu | Loeb | Kirjutab |
|---|---|---|---|
| `liveGames/{roomId}` | faas, voor, mängijad, elus, **väljas olijate** rollid (`revealed`), hääled (avalik) või ainult arv (`voted`, salajane), `tally`, hommiku lugu, kõnelejad, reeglid, rollide arv (`counts`), võitja, `review`, `showRules` | ruumi õpetaja + mängijad | ainult ruumi õpetaja, ruum avatud |
| `…/roles/{uid}` | mängija roll, maffia kaaslased (`mates`) ja nende valikud (`pack`), komissari kontrollid (`checks`), arsti eelmine päästetu (`lastHeal`) | see mängija + õpetaja | õpetaja |
| `…/actions/{uid}` | mängija öine käik või hääl (`game`, `round`, `phase`, `target`, `at`) | see mängija + õpetaja | mängija ise |
| `…/key/state` | kõik rollid, `lastHeal`, `checks`, õpetaja märkmed HEA/VIGA | ainult õpetaja | õpetaja |

Turvalisus: õpilase klient tellib ainult avaliku doki, oma rolli ja oma käigu; kollektsioone ta ei loe (reeglid
keelavad). `firestore.rules` (`match /liveGames/{roomId}`) kontrollib ka, et avalikus dokis ei oleks ühegi elava mängija
rolli (`revealed` ∩ `alive` = ∅, välja arvatud `end`), et mängijad on ruumi liikmed ja et käik on oma, praeguses
mängus/voorus/faasis, elavalt mängijalt elava peale; öösel ainult rollidel maffia/komissar/arst (rolli dokist), hääletusel
mitte enda poolt. Test: `functions/live-games-emulator.integration.js` (on `npm run test:emulator`-is).

## Faasid

`setup` (ainult õpetaja ekraanil, dokki ei kirjutata) → `night` → `morning` → `day` → `vote` (viigi korral reegliga
„uus hääletus” → `revote`) → `night` … → `end`. Võit: linn, kui maffiat pole; maffia, kui maffiat on ≥ teisi elusaid.

- **Öö:** maffia/komissar/arst valivad oma ekraanil. Mitu maffiat näevad teineteist ja valikuid; ühine valik = enamus,
  viigi korral viimane; õpetaja võib valida ise. Komissari vastus („maffia” / „ei ole maffia”) kirjutatakse kohe tema
  rolli dokki. Arst ei saa sama inimest kaks ööd järjest (vaikimisi; seadistatav). „Hommik” ka siis, kui kõik pole
  valinud (kinnitusega).
- **Hommik:** lugu sobib tulemusega (`victim` / `saved` / `quiet`), „Juhuslik” või õpetaja valik; nimi läheb `{nimi}`
  kohale; ohver on väljas ja tema roll avatakse.
- **Päev:** elusad 1 min (järjekord nihkub igas voorus), siis vaimud 30 s; taimer = ruumi countdown (`label:
  'Rollimäng'`). Õpetaja märkmed HEA/VIGA → lõpus „Näita märkmeid kõigile”.
- **Hääletus:** elusad hääletavad elava teise poolt; õpetaja klient peegeldab hääled avalikku dokki. Viik → keegi ei
  lahku (vaikimisi) või üks uus hääletus liidrite vahel. Väljahääletatu roll avatakse. Ajakirjanik (valikuline roll) ja
  vaimud teevad uudise kaudses kõneviisis („📰 Uudis · 2 min” käivitab taimeri).
- **Vaim:** väljas olija mängib edasi: kommentaar päeval, vihje hääletusel (häälega), uudis pärast hääletust; ei hääleta
  ega tee öiseid käike; elavate rolle ei näe.
- **Reeglid:** „📜 Reeglid” kõigil; õpetaja „Näita reegleid kõigile” avab need kõigi ekraanil (`showRules`).

## Uus stsenaarium / tase

Maffia-tüüpi stsenaarium: lisa `scenarios.js`-i objekt sama kujuga (`id`, `title`, `level`, `roles` — samad rolli-id-d,
`stories` `kind`-iga ja `{nimi}`-ga, `phrases`, `rules`, `voteTask`, `journalistTask`) ja pane `SCENARIOS`-isse.
Teistsuguse mänguga stsenaarium (nagu Punker) saab `kind`-i, oma mudeli ja ekraanid; seadistusekraanil valib õpetaja
„🎭 Maffia” või „🛖 Punker”.

## Punker (teine stsenaarium, 20.12.2026)

Omaniku makett `printimiseks/rollimang-makett/punker-makett.html` (+ `.png`). Katastroof × punker, punkris on kohti
pooltele (`seats = max(1, floor(n / 2))`), 3–12 mängijat. Igal mängijal 6 salajast kaarti (amet, vanus, tervis, hobi,
pagas, fakt; B2 eesti keeles + vene vihje). Ekraanid: õpetajal tume „betoon”, õpilase telefon hele, Välismaailm tume,
„Punkri saatus” hele. Laboriekraanid: `rollimang-lab.html?view=psetup|popen|pspeak|pvote|pend` (õpetaja),
`pcards|psvote|pworld|psend` (õpilane); pildid `printimiseks/rollimang-makett/build-punker/`.

- **Failid:** `rollimang/punkerData.js` (4 katastroofi, 3 punkrit, 78 kaarti `tags`-iga, 10 sündmust, fraasid, reeglid
  et + ru; stsenaarium `punker-b2`), `rollimang/punker.js` (mudel), `rollimang/Punker.jsx` (ekraanid),
  `punker.test.js`; `useRollimang.js` (Punkri mootor), `Rollimang.jsx` (valik seadistuses, teema), `rollimang.css`
  (`.rm--bunker`, `.pk-*`).
- **Andmed (samad dokumendid, `firestore.rules` ei muutu):** avalik dokk `liveGames/{roomId}`: `scenario:
  'punker-b2'`, `phase` ∈ `open | speak | talk | vote | revote | end`, `world`, `bunker`, `seats`, `alive` (punkri
  kandidaadid), **`opened: { uid: { kind: cardId } }`** (ainult avatud kaardid), `turn` / `bonus` (`{ uid: voor }`),
  `event: { id, round }`, `fate: { jah, ei }`, salajane hääletus (`votes: {}`, ainult `voted`), `revealed` jääb
  tühjaks (reegel keelab sinna elavaid mängijaid). `roles/{uid}.cards` — tema 6 kaarti; `key/state.cards` — kõigi
  kaardid (ainult õpetaja). `actions/{uid}`: `phase: 'open'` (voorus 1 kord, 1. voorus amet) või `'bonus'` (kõne /
  arutelu ajal 1 kord voorus), `target` = kaardi liik; hääl `phase: 'vote' | 'revote'`, `target` = uid, valikuline
  `text` (≤ 200 märki, näeb ainult õpetaja); lõpus `phase: 'fate'`, `target` = `jah | ei` (ainult väljas olijad).
  Õpetaja klient kontrollib (`applyOpens`, `fateCount`) ja kirjutab avalikku dokki.
- **Voor:** „Ava kaart” (igaüks avab telefonis 1 kaardi; „Kõne” avab puuduvatele järgmise kaardi ise, kinnitusega) →
  „Kõne” (kandidaadid 1 min, nihkub igas voorus, siis Välismaailm 30 s: raadiouudis kaudses kõneviisis + raske
  küsimus; ruumi taimer) → „Arutelu” (3 min taimer) → „Hääletus” (salajane: keda EI võeta; viik → üks uus hääletus
  liidrite vahel, teine viik → keegi ei lahku) → tulemus → „Järgmine voor”. Väljahääletatu kõik kaardid avanevad.
  Mäng lõpeb, kui kandidaate = kohti (või õpetaja „Punkri saatus”).
- **Sündmus:** õpetaja „Saada sündmus” (valik / 🎲) → kõigi ekraanil selle vooru lõpuni.
- **Punkri saatus:** kõik kaardid avatud; `bunkerFate` (reeglid, mitte AI): katastroofi `needs` (ravi, toit, elekter,
  parandus, tuju) kaetakse punkri `has` või sees olijate kaartide `tags`-iga → 2–3 lauset („2 aastat hiljem: …”),
  sildid „+ ravib / + elekter …”, väljas olijal „vale valik?”, kui tal oli puuduv oskus. Arutelu „Kui me oleksime
  võtnud …, siis …”, välismaailma hääl, „Näita märkmeid kõigile”, „Uus mäng” (uus juhuslik katastroof ja punker).
- **Märkmed:** HEA / VIGA nagu Maffias (`key/state.notes`).

## Välismaailma käigud ja absurdne pakk (Punker, 20.12.2026)

Omaniku soov 20.12.2026: väljas olijad (Välismaailm) mängivad aktiivselt ja uus naljakas stsenaarium.

- **Käik:** igas voorus valib iga väljas olija telefonis ÜHE käigu (`actions/{uid}`: `phase: 'world'`, `target` = käik,
  `who` = punkri mängija, `item` = sabotaaž). Õpetaja klient loeb valikud (`worldPicks`, kontroll: väljas olija,
  praegune voor, elav sihtmärk, sabotaaž ainult 1× mängus) ja näitab paneelis „🌍 Välismaailma käigud”; õpetaja vajutab
  „▶ Käivita” → avalikku dokki `wm` (`id`, `kind`, `by`, `who`, `item`, `round`, `step`, `answers`, `result`, `out`,
  `hit`, `tally`) ja `wmUsed: { uid: voor }`; kõigil ekraanidel bänner. Käivitada saab „Ava kaart” / „Kõne” /
  „Arutelu” ajal (`wmCanStart`), mitte hääletusel. Valik on enne käivitamist ainult õpetajal (actions on salajane).
- **Vastus:** punkri mängija vastab käigule `reply: { id: '<wm.id>:<wm.step>', answer }`, mis **liidetakse** (merge) tema
  oma `actions/{uid}` dokki — tema hääl või kaardikäik jääb alles. Õpetaja klient kontrollib (`wmAnswers`) ja kirjutab
  `wm.answers`-i.
- **Käigud:**
  - 🗣️ **Kuulujutt** — väljas olija valib punkri mängija; bänner „Ma kuulsin, et [nimi] olevat …”, süüdistatul
    „Kaitse end 30 sekundit: See ei ole tõsi, sest …” (taimer 30 s); „Sulge”.
  - 🚪 **Koputus** — `speak` (1 min „Laske mind sisse! Mul on …”) → õpetaja „Hääletus: kas lasta sisse?” (`vote`,
    elavad jah/ei) → „Lõpeta hääletus”: rohkem jah kui ei → ta on tagasi `alive`-s ja `swap`: punker hääletab, kes läheb
    tema asemel välja (mitte iseenda ega tagasitulija poolt); õpetaja vajutab nimele (enamus on esile tõstetud, viigi
    korral valib õpetaja) → väljaminija kõik kaardid avatakse. Kohti on sama palju. Ei / viik → jääb välja.
  - 💣 **Saboteerimine** (1× mängus, `sabotaged`) — valik loendist `SABOTAGES` (8 tk); bänner + taimer 1 min
    „Lahendage probleem!”; „✅ Lahendatud” või „❌ Ei lahendatud” → õpetaja valib elava mängija ja tema AVATUD kasuliku
    kaardi (`USEFUL_TAGS`) → `broken: { uid: { kind: true } }`: kaart on läbi kriipsutatud, silt „katki”, „Punkri
    saatuses” ei loe (`bunkerFate` jätab katkised välja; `cardLine` lisab „(katki)”).
  - 💰 **Altkäemaks** — sihtmärk saab „Nõus” / „Ei ole nõus” + „põhjenda”; vastab ainult tema; õpetaja näeb vastust.
  - 📻 **Vale uudis** — bänner katastroofi `fake` tekstiga; elavad „Usume” / „Ei usu”; õpetaja „❗ See oli vale!”.
  - 🤝 **Ühine hääl** — `joint: voor`; selle vooru hääletusel näevad väljas olijad nuppe ja saadavad `phase: 'joint'`,
    `item` = `vote` | `revote`; viimane vajutus = ÜKS hääl lisaks (`jointVote`, `closePunkerVote(…, joint)`).
- **Absurdne pakk:** `ABSURD_DECK` (48 kaarti, 8 igat liiki, B2 + vene vihje, samad `tags`), id `<liik>-x-<nimi>`.
  Seadistuses „Kaardipakk”: Tavaline / Absurdne / 🎲 Juhuslik pakk; avalikus dokis `deck`. Üle 8 mängija korral täidab
  tavaline pakk (`dealCards(uids, random, 'absurdne')`), kaart ei kordu. Uued katastroofid (`set: 'absurdne'`): Zombid
  Tartus, Tulnukad maandusid Lasnamäel, Kõik internetid kadusid igaveseks, Hiiglaslikud sääsed; punkrid: IKEA ladu
  Ülemistel, Vana Nõukogude kosmoselaev, Kaubamaja kelder. „🎲 Juhuslik” katastroof/punker tuleb sama paki komplektist
  (`pickSetting`). Uus vajadus `strong` (kaitse) zombide/sääskede jaoks; `water` ja `strong` said ka halva lause.
- **Reeglid:** `firestore.rules` EI muutunud. `functions/live-games-emulator.integration.js` kontrollib: väljas olija
  kirjutab oma käigu (`who`, `item`) ja ühise hääle, punkri mängija liidab `reply` oma dokki (hääl jääb), teise dokki
  mitte; õpetaja kirjutab `wm`, `broken` jne, õpilane avalikku dokki mitte.
- **Labor:** `rollimang-lab.html?view=pwpick|pwsab|pwknock` (õpetaja), `pwphone|pwacc|pwbribe` (telefon), 6 mängijat;
  pildid `printimiseks/rollimang-makett/build-punker2/` (väljaspool repot).

## Dünaamika (Punker, 20.12.2026)

Omanik 20.12.2026: „mäng peab olema dünaamiline”. Eesmärk: voor ≤ 10–12 min, õpetajal võimalikult vähe klikke, igal
mängijal on alati midagi teha. Kood: `rollimang/punkerTempo.js` (puhtad funktsioonid + testid `punkerTempo.test.js`),
mootor `useRollimang.js`, ekraanid `Punker.jsx`, stiil `rollimang.css` (`.pk-auto`, `.pk-prep`). Uusi ekraane ega
andmevälju pole; `firestore.rules` ja `functions/` ei muutunud (taimer on sama ruumi `countdown`, silt `Rollimäng`).

**Taimerid (vaikimisi, `punkerTempo.js`):** Ava kaart 60 s · kõne 1. voorus 60 s, alates 2. voorust 45 s · välismaailm
30 s · Arutelu 3 min · Hääletus 60 s · uus hääletus 45 s · „+30 s”.

**⚡ Automaatne (vaikimisi sees, õpetaja paneelis; valik jääb brauserisse `localStorage` `rollimang-punker-auto`):**

| Samm | Läheb edasi ise, kui … |
|---|---|
| Ava kaart → Kõne | kõik kandidaadid on avanud (3 s paus) või 60 s on täis (puuduja kaardi avab „Kõne” ise). Kandidaat, kelle kõik kaardid on juba avatud (nt „Koputus” tõi ta tagasi), on valmis. |
| Kõneleja → järgmine | tema aeg on täis; pärast viimast algab kohe Arutelu. |
| Arutelu → Hääletus | 3 min on täis. |
| Hääletus → tulemus | kõik on hääletanud (3 s paus, häält saab muuta) või aeg on täis ja vähemalt üks hääl on antud. „Ühise hääle” voorus ainult aja lõpus (välismaailm lepib kokku). |
| Tulemus → järgmine voor | **ei** — õpetaja vajutab „🃏 Järgmine voor” (hetk arutamiseks). |

Välismaailma käik peatab automaatika: käigu taimer asendab faasi taimerit, faasi järelejäänud aeg (≥ 15 s) tuleb tagasi,
kui käik lõpeb või suletakse. Kuulujutt ja Altkäemaks sulguvad ise oma 30 s lõpus, Koputuse 1 min kõne lõpus algab
hääletus „kas lasta sisse?”; Saboteerimise, vahetuse ja Vale uudise otsustab õpetaja. Iga taimeri lõppu kasutatakse ainult
üks kord (`updatedAt`), käsitsi klikk kasutab selle samuti ära — vana taimeri hiline hetktõmmis ei vii mängu kaks sammu edasi.

**Telefonil:** lühike vibratsioon + piiks (`navigator.vibrate`, WebAudio), kui on sinu kord rääkida või ekraanile tuleb uus
välismaailma käik / selle uus samm. Ootaval kandidaadil „⏳ Valmistu: järgmisena räägib X, siis sina” (või „sina räägid
järgmisena” / „Sinu kord tuleb N kõneleja pärast”) + valmis algus „„Ma olen <amet>. Kuna ma oskan …, siis …””;
välismaailmal raadiouudise algus. Olekureas ja õpetaja paneelis „voor 2/3 · ~8 min” (vooru järelejäänud aeg
vaikimisi taimeritega, `roundLeftMs`).

**Arvutus 6 mängijale (3 kohta, 3 vooru):**

| | Enne (PR #1860) | Pärast |
|---|---|---|
| Õpetaja klikid voorus (ilma käikudeta) | 11–12: Kõne (+ kinnitus), 6 × Järgmine kõneleja, Arutelu, Hääletus, Lõpeta hääletus, Järgmine voor | 1: Järgmine voor (+ soovi korral „+30 s”) |
| 1. voor | ≈ 12–13 min: Ava kaart ilma piirita (1–2 min), kõned 6 × 1 min, Arutelu 3, hääletus ilma piirita (1–2 min), + õpetaja viivitus igal üleminekul | ≤ 11 min: 1 + 6 + 3 + 1 |
| 2. voor (5 + 1 väljas) | ≈ 13–14 min koos käikudega | ≈ 9¼ min + käigud (~1½) ≈ 10¾ |
| 3. voor (4 + 2 väljas) | ≈ 13–14 min | ≈ 9 min + käigud ≈ 10½ |
| Ootamine ilma tegevuseta | kuulajad kõnede ajal (5 inimest × 5–6 min), avanud ootavad aeglaseimat, kõik ootavad hääletuse sulgemist | kuulajal järjekord + valmis lause, oma kord piiksuga; Ava kaart ≤ 60 s; hääletus sulgub ise |

Lülita välja: „⚡ Automaatne · sees” → „väljas” (siis kõik nagu enne: iga samm klikiga).

## Piirangud

- Õpetaja klient on mootor: komissari vastus, maffia ühised valikud ja avalikud hääled tekivad, kui õpetaja ekraan on
  avatud (nagu Kiirküsimusel).
- Käsitsi rollide jagamine on mudelis (`dealRoles(..., { manual })`), aga mitte veel seadistusekraanil.
- Märkmed ei lähe tunni raporti; need jäävad mängu `key/state` dokki.
- Välismaailma käigud: valik, ühine hääl ja `reply` on samas `actions/{uid}` dokis. Kui õpetaja ekraan pole lahti, võib
  hilisem käik (nt hääl ilma merge'ita) varasema vastuse üle kirjutada enne, kui õpetaja klient selle avalikku dokki
  kopeeris. Õpetaja ekraan peab olema avatud (nagu kogu mootoril).
- Dünaamika: automaatika jookseb õpetaja kliendis — kui õpetaja ekraan on kinni või taust-vahelehel aeglane, ei lähe
  mäng ise edasi. Kahe avatud õpetaja-vahelehe korral teevad mõlemad sama sammu (kirjutavad sama väärtuse). Piiks võib
  telefonis vaikida, kuni õpilane pole lehel midagi puudutanud (brauseri heli reegel); vibratsiooni iPhone ei toeta.
- Punker: avamise käik ja boonus kasutavad sama `actions/{uid}` dokki — kui õpetaja ekraan pole lahti, võib boonus
  avamise üle kirjutada (siis avab „Kõne” kaardi ise). Grupiruumis on kuni 8 õpilast (Punker 3–12 mudelis).


## Reeglite piirang (2026-12-20)

Kompileeritud `firestore.rules` on 256 000 B piiri lähedal (main ≈ 253 500 B). Seetõttu on `liveGames` reeglid kompaktsed: õpilane kirjutab ainult oma `actions/{uid}` (uid = tema), loeb ainult avalikku dokumenti, oma `roles/{uid}` ja oma käiku; `key/state` ja teiste rollid loeb ainult toa õpetaja. Mängu, vooru, faasi, rolli, elusoleku ja „mitte enda poolt” kontrollib **õpetaja klient** (`currentMoves`, `nightActors`, `maffiaChoice`, `tallyVotes`), mis jätab sobimatu käigu arvestamata. Avalikku dokumenti saab kirjutada ainult avatud toa õpetaja ja elava mängija roll ei tohi seal olla avalik.

## Mitme brauseri test: õpetaja + 6 õpilast (2026-12-20)

`e2e/tests/rollimang-group.spec.cjs` — üks Chromium, 7 eraldi konteksti korraga (õpetaja + 6 väljamõeldud õpilast,
kaks telefoni laiusega). Ainult emulaatorid (Auth + Firestore päris `firestore.rules`-iga), production'it ei puudutata
(`guard()` blokeerib Google'i hostid).

Mida kontrollib: õpetaja teeb 6-liikmelise grupitunni (`Vali kuni 8`, „Kutsu grupp tundi (6/8)”), kõik liituvad; kõne 7
osalejaga (võltskaamera) — videoaknas on kõik 7 pilti ekraanil (5+ osalejat → kaks pilti kõrvuti); Kiirküsimus jõuab
kõigi 6-ni ja õpetaja näeb „Vastanud 6/6”; **terve Maffia** (öö → hommik → päev → hääletus kaks vooru: ohver, päästetu,
komissari vastus, vaimud, avalik hääletus, taimer jookseb õpilase ekraanil, „Näita reegleid kõigile”, märge →
„Näita märkmeid kõigile”, „Lõpeta mäng” sulgeb mängu kõigil); **terve Punker** (Ava kaart, puuduja kaardi avab „Kõne”,
boonuskaart, kõne, arutelu, salajane hääletus põhjendusega, viik → uus hääletus, Välismaailm räägib, sündmus,
välismaailma käigud: kuulujutt, altkäemaks (vastab ainult sihtmärk), saboteerimine → katkine kaart,
3 vooru → Punkri saatus, välismaailma hääl jah/ei, märkmed kõigile). **Teine Punkri mäng** (20.12.2026, „Absurdne” pakk, ⚡ Automaatne
sees): 1. voor ilma õpetaja klikita (kõik avavad → Kõne ise; iga kõneleja aeg lõpeb — test lõpetab ruumi taimeri admin-SDK-ga
— → järgmine; viimase järel Arutelu, siis Hääletus; kõik hääletasid → tulemus ise), „+30 s”, „Valmistu …” vihje, telefoni
vibratsioon (loendur `window.__buzz`); Koputus → tagasi (3 : 2) → vahetus, väljaminija näeb kohe oma käigunuppe; Vale uudis;
tagasitulija (kõik kaardid avatud) ei blokeeri „Ava kaart”; Ühine hääl teeb viigi → uus hääletus; sabotaaž lahendatud.
Esimene Punkri mäng mängitakse automaatikata (iga samm klikiga). Iga faasi järel vaadatakse kõigi 6 õpilase
faasiriba. Saladus: iga õpilane loeb oma ID-tokeniga REST-i kaudu — oma `roles/{uid}` 200, teise `roles`, `key/state`
ja teise `actions` 403; avalikus dokis pole ühtki avamata kaarti; õpilase ekraanil pole rollisilte.

Käivitamine (Java 21, `functions/node_modules` on vaja seemne jaoks):

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21 PATH=/opt/homebrew/opt/openjdk@21/bin:$PATH
npx --yes firebase-tools@15.22.3 emulators:exec --project demo-keelesepp-e2e --only auth,firestore,storage \
  "cd e2e && ROLLIMANG_SHOTS=$PWD/printimiseks/rollimang-test npx playwright test rollimang-group"
```

(`bash e2e/run.sh rollimang-group` teeb sama, aga käivitab ka Functions emulaatori.) `ROLLIMANG_CALL=0` jätab kõne
vahele (kiirem, nõrgal masinal). Pildid: `ROLLIMANG_SHOTS` (vaikimisi `e2e/test-results/rollimang`), vea korral
`fail-0…6.png` (0 = õpetaja). Kestus ≈ 1 min (`ROLLIMANG_CALL=0`).

Teadaolev: 7 võltsvideoga brauserit ühes nõrgas Macis ujutavad **Firestore emulaatori** kuulamiskanalid üle
(`firestore-debug.log`: „too many pending messagings in the back channel”), pärast seda ei saa ükski leht enam
uuendusi. Test laeb pärast kõnet kõik 7 lehte uuesti. Päris Firestore'is ja päris seadmetega pole seda kontrollitud —
vaata esimeses päris grupitunnis, kas mäng jõuab videokõne ajal kõigi ekraanile.
