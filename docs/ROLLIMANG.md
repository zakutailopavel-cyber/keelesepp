# Rollimäng (Maffia) grupiruumis

Täielik Maffia-mäng Live Classroomi grupiruumis (omanik 20.12.2026, makett `printimiseks/rollimang-makett/makett2.html`).
Õpetaja on juht, ruumi õpilased on mängijad (3–12; grupiruumis praegu kuni 4). Öö on tume tähistaevaga, päev hele;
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

Lisa `scenarios.js`-i objekt sama kujuga (`id`, `title`, `level`, `roles` — samad rolli-id-d, `stories` `kind`-iga ja
`{nimi}`-ga, `phrases`, `rules`, `voteTask`, `journalistTask`) ja pane `SCENARIOS`-isse. Mudel ja reeglid ei muutu;
seadistusekraanile lisa valik (praegu alati vaikimisi stsenaarium).

## Piirangud

- Õpetaja klient on mootor: komissari vastus, maffia ühised valikud ja avalikud hääled tekivad, kui õpetaja ekraan on
  avatud (nagu Kiirküsimusel).
- Käsitsi rollide jagamine on mudelis (`dealRoles(..., { manual })`), aga mitte veel seadistusekraanil.
- Märkmed ei lähe tunni raporti; need jäävad mängu `key/state` dokki.


## Reeglite piirang (2026-12-20)

Kompileeritud `firestore.rules` on 256 000 B piiri lähedal (main ≈ 253 500 B). Seetõttu on `liveGames` reeglid kompaktsed: õpilane kirjutab ainult oma `actions/{uid}` (uid = tema), loeb ainult avalikku dokumenti, oma `roles/{uid}` ja oma käiku; `key/state` ja teiste rollid loeb ainult toa õpetaja. Mängu, vooru, faasi, rolli, elusoleku ja „mitte enda poolt” kontrollib **õpetaja klient** (`currentMoves`, `nightActors`, `maffiaChoice`, `tallyVotes`), mis jätab sobimatu käigu arvestamata. Avalikku dokumenti saab kirjutada ainult avatud toa õpetaja ja elava mängija roll ei tohi seal olla avalik.
