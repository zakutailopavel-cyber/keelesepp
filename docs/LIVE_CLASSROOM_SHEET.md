# Tööleht veebitunnis („live leht”) — leping

Omanik kinnitas makett'i 20.12.2026 („Делай по макету”): `printimiseks/tund-labikaik/makett.html` / `makett.png`,
leiud `printimiseks/tund-labikaik/LEIUD.md`. See dokument kirjeldab, mis on tunniruumi töölehel teisiti kui trükis ja
kodutöös. Kood: `crm-v2/src/features/worksheet-studio/engine/liveSheet.js` (+ `Sheet.jsx` prop `live`).

## Kus kehtib

- Ainult tunniruumi tahvlil: `LiveWorksheetView board` → `live="teacher"`, `DocWorksheetPlayer board` → `live="student"`.
- Ainult ekraanirežiimides `interactive` ja `review`. Režiimid `print` ja `edit` ignoreerivad `live`-i.
- Trükk tunniruumist (`beforeprint`) joonistab ajutiselt A4 lehed koos jaluse, logo ja kõigega; pärast `afterprint`
  tuleb live leht tagasi (sama mehhanism mis eksamilehe `onScreenContinuous`).
- Kodutöö, Õppevara eelvaade, konstruktor, PDF ja õpetaja kontrollaken (`SubmissionReviewModal`) EI muutu.

## Mis live lehel puudub

| Asi | Live lehel | Trükis / kodutöös |
|---|---|---|
| A4 jalus „KeeleSepp · Targem suhtlus · 1/2”, 2. lehe päis, lehevahed, tühi A4 lõpp | puudub — üks pidev leht | alles |
| Logo „KeeleSepp by EP Koolitus” + loosung päises | puudub | alles |
| „Ma saan aru …” (meta.canDo) | õpetajal peidetud (`visibility: hidden`, koht jääb, et õpetaja ja õpilase leht oleksid tahvlijoonistuste all samal kõrgusel); õpilasel üks rida | alles |
| „Jaam N ·” pealkirja ees, „(N min)” pealkirjas | eemaldatud (`liveTitle`) kõigil plokkidel, ka „Märka!” ja nõuannetel | alles |
| „👥 Teeme tunnis koos õpetajaga” | puudub | alles |
| Paarisülesande (`isInLesson`) salvesti „● Salvesta” / „Salvestus puudub” | puudub (`ctx.liveLesson`; speaking, rolecards, speakcard) | alles |
| „Tunni eesmärgid praegu”, „Õpetaja leht”, „Otse tunnis”, ülesannete nimekiri lehe all | ei ole kunagi lehe all: paneeli olemasolul paneeli „Plaan” vahekaardil, telefonis üldse mitte | — |

## Tahvlil

- Üks paber: tahvli kaart (`.sb-underlay`) loobub live lehe puhul oma servadest, valgest ja varjust; leht katab tahvli
  1000 px laiuse (`BOARD_LIVE_SHEET_SCALE` ≈ 0,98, varem 0,925 + kaardi servad).
- Lehe kohal üks rida „Lisatud tunnis · <pealkiri>” (`BoardSheetLabel.jsx`), õpetajal ja õpilasel sama kõrgusega.
- Õpilase riba „Aa · 0/8 vastust · Salvesta” jääb tahvli tööriistariba kohale (`padding-bottom: 96px`).
- Õpetaja telefonis (tahvli lugemisvaade, `SheetFlowContext`) on õpetaja leht sama veerg mis õpilasel (`flow`);
  reegli skeem on kitsal ekraanil teksti all, mitte ~70 px veeru kõrval (`.ws-narrow .ws-notice.has-scheme`).
- NB: tahvlijoonistused, mis tehti varasemates tundides vana A4 lehe peale, võivad uue pideva lehe peal nihkuda
  (lehevahed ja jalused kadusid). Tekstiga seotud märked (`SheetAnnotations`) ei nihku.

## Õpetaja paneel

- Kiht 1 „Tund”: Praegu → Abiline → **Tunni eesmärgid** (`live-classroom/LessonGoalsCard.jsx`, `lessonGoals.js`:
  eesmärk + edenemine „3/8” / „—” tahvli uusima lehe vastustest) → Õpilane räägib. Sama kaart on ka „⋯ Rohkem →
  Eesmärgid” õpilase isiklike eesmärkide kohal.
- Üks plaan: kui lehel on oma minutiplaan (`teacherPlanSteps`) ja toa salvestatud plaan on veel toa vaikeplaan
  (`isDefaultPlan`: sammud Soojendus / Avasta / Harjuta / Kasuta / Kokkuvõte, nimed muutmata), võtab tuba tunni plaani
  üle (`useAdoptTeacherPlan`, `adoptSteps`): käivitamata plaan algab 1. sammust, käiv plaan säilitab kella (kulunud aeg
  jaotub uutele sammudele, samm, kuhu aeg jõudis, jookseb edasi). Käsitsi kirjutatud või muudetud plaani ei asendata
  („Toas on teine plaan” jääb). Kirjutatakse olemasolevasse `liveLessonPlans/{roomKey}` dokumenti, skeem ei muutu.
- Plaan lehe järgi (2026-12-21, `live-classroom/sheetLessonPlan.js`): kui lehel pole oma minutiplaani, aga tahvli
  lehed on ühest tunnist (üks leht või kõigil sama `lessonId` / `ws_<tund>_<etapp>`), ehitab tuba plaani lehtedest:
  - **suuline tund** (`meta.oral` — „Suuline osa” b1b2-s01…s10 jt —, või leht, mille ülesanded on kõik `speaking`
    peale lõpu kirjaliku kodutöö): Soojendus 5 · Skeem ja näidis 5 · Monoloog 1…n (üks samm lehe väite kohta, 10 min;
    nii mitu, kui tunni pikkusse mahub — 45 min → 3, 60 min → 4, ülejäänud jäävad „varuks”) · Tagasiside 5. Read:
    „Ütle” = väide + „Mõtle 1 minut, siis räägi 2–3 minutit”; „Tee” = ära katkesta, märgi vead, pärast lehe
    vastuküsimus (`data.teacher` „küsi: „…””); Tagasiside = 3 viga õigesti uuesti. Abiline: tunni tüüpviga = lehe NB
    (verb teisele kohale), „Kui õpilane vaikib” = skeemi järgmine samm; otse-kõne vihjed monoloogi ajal
    (`liveLayers.js MONOLOGUE_MOVES`) ei küsi „Mida sa eile tegid?”, vaid „ära katkesta, märgi, küsi pärast”.
  - **muu tund**: Soojendus · ainult tahvlil olevad etapid (Avasta / Harjuta / Kasuta, minutid lehtede ajahinnangu
    `timeEstimate.sheetMinutes` järgi) · Kokkuvõte, read nagu vaikeplaanil.
  - Lehed mitmest tunnist või etapita → endine vaikeplaan.
  - Minutid skaleeritakse kalendri tunni pikkusele. Lehe plaan võetakse ise üle ainult siis, kui toa plaan on toa enda
    tehtud (vaikeplaan või varasem lehe plaan, id `ls_…`) ja kell **ei käi**; käivas tunnis näitab „Praegu” rida
    „Plaan ei vasta lehele · **Kohanda plaan lehe järgi**” — üks klõps, kell jookseb edasi (`adoptSteps`). Lehe esile
    tõstetud väide viib oma „Monoloog n” sammule (`blockSteps`). Grupiruum jääb vaikeplaanile.
- „⋯ Rohkem” mahub 900 px ekraanile ja sulgub Esc-ga; paneeli vahekaardid murduvad teisele reale, mitte ei lõigu.

## Testid

`engine/liveSheet.test.jsx` (live vs kodutöö vs trükk vs trükk tunniruumist), `live-classroom/lessonPlanAdopt.test.js`,
`live-classroom/sheetLessonPlan.test.js` + `sheetLessonPlan.now.test.jsx` (plaan lehe järgi),
`live-classroom/lessonGoals.test.js`, `TeacherPagePanel.test.jsx` (õpetaja leht läheb paneeli, mitte lehe alla).

## Grupitunnis (2026-12-21)

- Grupiruumi leht on iga liikme oma koopia (`worksheetAssignments`, `liveRoomKey` = grupiruumi id; „⋯ Rohkem → Tööleht
  kõigile”). Grupi tahvlil on üks leht pealkirja järgi; õpilane näeb ja täidab oma koopiat (`live="student"`), õpetaja
  näeb maatriksis valitud õpilase koopiat (`live="teacher"`). Kõik live lehe reeglid ülal kehtivad samamoodi.
- Õpetaja Kiht 1 grupis: rühma maatriks ja ühised vead (`groupMatrix.js`), vt `ARCHITECTURE.md` → „Layered GROUP lesson”.

## Laps ilma oma kontota (2026-12-22)

Vanem liitub lapse nimel (kutse `viaParent`, `/live/parent-join`); tunnis töötavad töölehed ja tahvel lapse kaardil
(`studentId`), sest vanem on kaardi omanik (`ownsStudent`). Vt `ARCHITECTURE.md` → Live Classroom.
