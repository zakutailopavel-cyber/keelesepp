# Grammatikaskeem töölehe reeglikastis

Omanik 2026-12-13 (metodisti lünkade kaart, `docs/review/lunkade-kaart/LUNKADE_KAART.md`): 62 grammatikaskeemi olid
kataloogis, aga ühelgi töölehel neid ei olnud. Nüüd näitab plokk „Märka!” (`notice`) oma reegli skeemi ise.

## Kuidas see töötab

- Skeemi **ei salvestata lehele**. Renderdamise ajal leiab `crm-v2/src/features/grammar-rules/sheetScheme.js`
  (`schemeRuleForNotice`) kasti enda sõnadest kataloogi reegli (`catalogue.js`) ja näitab selle `scheme` pilti. Seepärast
  saavad skeemi ka ammu avaldatud Õppevara lehed (Firestore) — uuesti avaldada ei ole vaja, andmeid ei muudeta.
- Sobitamise järjekord: (1) grammatikatermin pealkirjas (`TERMS`: „tingiv”, „omastav”, „kaudne kõne” …); (2) kursuse
  pealkirjamustrid ilma terminita (`FORMS`: „kus? kuhu? kust?”, „pean …, võin …”, „tehti”); (3) kasti rida, mis **algab**
  terminiga („Mida? → osastav: …”, „Täisminevik = …”). Näitelause sees olev termin ei loe.
- Tase (`meta.level`): eelistatakse lehe taseme reeglit, lubatud on kuni ühe astme kaugune; „kool” = lubatud igal tasemel.
  Inglise keele, emakeele ja matemaatika lehtedel skeemi ei otsita.
- Ei sobitata: „Vaata pilti”, „NB!”, „Skeem”, „Õpetajale …”, õpetaja oma reegel (`ownRule`).
- **Vale skeem on halvem kui skeemi puudumine** — kui kindlat vastet ei ole, jääb kast täpselt endiseks.

## Väljad plokil (mõlemad valikulised)

| Väli | Tähendus |
| --- | --- |
| `data.schemeOff: true` | õpetaja peitis skeemi |
| `data.schemeRule: '<reegli id>'` | õpetaja (või sisu autor koodis) valis reegli käsitsi; võidab automaatse |

Redaktoris: ploki „Märka!” seadetes väli „Skeem” (Automaatne / Ära näita skeemi / kõik kataloogi skeemid).

## Vaated

- Õpilane (arvuti): väike kaart „Skeem” kasti paremas servas; puudutus → suur vaade (`SchemeViewer`, sama mis tahvli
  reeglikaardil). Telefon (`is-flow`): kaart kasti all, pilt vasakul.
- Trükk (`mode="print"`): ainult väike pilt ja reegli nimi, ilma nupu ja vihjeta.
- Labor: `/sheet-lab.html?set=course:a2b1-062:practice` (õpilane), `&view=edit` (redaktor), `&view=print` (trükk).

## Katvus (2026-12-14)

Kursuste koodis on 740 plokki „Märka!”, neist umbes 400 on päris reeglikastid (ülejäänud „Vaata pilti”, „NB!”, „Skeem”,
inglise keel jm). Skeemi saab **183 kasti 179 lehel, 49 eri reeglit**. Test `sheetScheme.test.jsx` hoiab alampiiri.

Skeemita jäävad kastid, mille pealkiri ja read reeglit ei nimeta (nt „Märka: sina või teie?”) või mille teemal skeemi ei
ole. Katvuse tõstmine on sisutöö: lisada kastile `schemeRule` või uus muster tabelisse `FORMS`.

## Uue skeemi või mustri lisamine

1. Uus skeem: PNG `crm-v2/public/grammar-schemes/` + reegel `catalogue.js`-is (vt `docs/grammar-schemes/README.md`).
2. Uus muster: rida `TERMS`-is (termin) või `FORMS`-is (pealkirjavorm) failis `sheetScheme.js` + test.
