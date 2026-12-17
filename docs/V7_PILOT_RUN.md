# V7 piloot — läbimäng testandmetega (2026-12-17)

> **V7 sissepääs on `docs/V7_LESSON_PLAYBOOK.md`.** See fail on lisa; kui see ütleb midagi muud kui PLAYBOOK, kehtib PLAYBOOK.
> Ajalooline aruanne (tunnid 001–005, enne ringe 8/10). Praegune kontrollitööriist: `tools/v7-review/review.mjs`.

Moodul „Iseseisev elu” (`b1v7-001` … `b1v7-005`), 3 lehte tunnis. Ainult sheet-lab (kohalik arendusserver), **ilma tootmisandmebaasita**.
Skript: `e2e/v7-pilot-run.mjs` (`node v7-pilot-run.mjs <port>` kaustas `e2e`) (5 tundi × 3 lehte; õpetaja vaade + kaks õpilast eraldi brauserikontekstides, erinevad valikud ja tekstid), ekraanipildid ja A4 tegi kohalik ülevaateskript (sama sheet-lab, 1280/820/390 px + PDF).

## Tulemused

| Kontroll | Tulemus |
|---|---|
| Konsooli- ja lehevead (45 lehe avamist) | **0** |
| Õpetaja vaates on kaart B (tunnid 2–5, leht „Otsusta”) | jah, kõigis neljas |
| Õpilase vaates kaardi B tekst | ei ole üheski lehes (mõlemad õpilased) |
| Õpilane saab täita valikud, tekstiväljad, arvutuse | jah (otsuseplokid 4–18 valikut lehel, arvutus 12–18 lahtrit) |
| Telefon 390 px (kõik 5 tundi, 3 lehte) | `scrollWidth` 390 — horisontaalset kerimist ei ole |
| A4 õpilasele (lehekülgi Vali / Otsusta / Kodus) | 1: 3/3/2 · 2: 3/3/2 · 3: 2/2/2 · 4: 2/3/1 · 5: 2/3/2 |
| A4 õpetajale (leht + võti) | 3–4 lk tunni kohta |
| Otsuse ülekanne järgmisse tundi | **süsteemis ei kandu** — tund algab „Meenuta” jaamaga (õpilane kirjutab peast); lehel on riba „Minu otsus → järgmine tund” ja näide „Mul jäi eelmine tund vahele” |

## Piirangud (mida see läbimäng ei tõesta)

1. **AEGUNUD (rollikaardid ühendatud):** ~~Kaart B on õpilase dokumendis andmetena alles~~ — peidetud ainult kasutajaliideses. Kuni rollide serveripõhine jagamine (leak-plaani PR-B…C) pole avaldatud, anda kaart B paberil või õpetaja ekraanilt; õpilastele V7 lehti veebis mitte määrata.
2. **Vastuste salvestamine ja uuesti sisenemine** käib CRM-is (`studentWorksheetDrafts`, ülesande koopia); sheet-lab ei salvesta pärast lehe uuesti laadimist. Kontrollida esimesel testõpilasel pärast avaldamist (test-konto, mitte päris õpilane).
3. **`carry`** on otsuseploki silt („↪ Minu valik → tund 3”), mitte andmete ülekanne. Kui piloot näitab, et peast meenutamine ei tööta, on vaja eraldi funktsiooni (otsus salvestub ja näidatakse järgmises tunnis).
4. **Tühjad A4 leheküljed**: tund 4 „Otsusta” lk 3 ja tund 5 „Kodus” lk 2 on peaaegu tühjad (Astra märkus) — parandada lehe paigutuses enne printimist.
5. **Rollide vahetus, individuaal- ja iseseisev režiim** on praegu sisuline (õpetaja juhend, `printSteps` abi), mitte tehniline: õpetaja ei saa süsteemis rolle määrata. See tuleb rollide jagamise PR-iga.
6. Heli mängib sheet-labis; telefoni kõlarit ja koolivõrku ei kontrollitud.
