# Õpetajate seminar „Kooli vara on süsteem” — meetod / Семинар учителей «Система — актив школы» — метод

Esimest korda 19.12.2026 (veebis, ET + RU). Formaat (omanik 18.12): **CRM-i elav näitamine, slaide pole** — 45 min
näitamist + 15 min küsimusi. Stsenaarium, ühe lehe spikker, KKK ja varupildid on kohalikud failid väljaspool repot
(omaniku jagatud kaust `seminar/`). Siin pole isikuandmeid.

## Eesmärk ja toon

- Põhimõte (omanik 17.12.2026): kooli vara on süsteem, mitte üksikud õpetajad
  ([SYSTEM_AS_ASSET_PLAN.md](SYSTEM_AS_ASSET_PLAN.md)).
- Toon: tugi õpetajale, mitte kontroll. Kõik näited räägivad õpilasest.
- Hirm „see on minu hindamine” võetakse maha: ratas, „kuidas öelda…” ja sujuvus kirjeldavad õpilast. Õpetaja tundide
  analüüsist räägitakse ainult omaniku otsuse järgi ([TEACHER_QUALITY.md](TEACHER_QUALITY.md) §7).

## Ekraanide järjekord (45 min)

| Min | Ekraan CRM-is | Allikas |
|---|---|---|
| 0–3 | sissejuhatus ilma ekraanita | — |
| 3–9 | Õppevara: `/library/lessons/<V7 tund>/worksheets/discover · practice · transfer`, „Õpetaja leht” | V7_LESSON_PLAYBOOK.md |
| 9–15 | `/live-classroom` → testõpilane (`testStudent`) → tunni leht → „Kutsu õpilane tundi” → vahekaart „Praegu” (kõnet „Alusta” mitte vajutada: nõusolekuga kaart alustab salvestust) | PROJECT_STATE 18.12 „Tund praegu” |
| 15–20 | õpilase kaart → „Tunnid” → salvestatud tund → „Tunni analüüs” | LESSON_RECORDING.md |
| 20–30 | `/students/<id>?tab=summary` → „Sõnavararatas”, „Raskused”, „Kõne sujuvus” | VOCAB_WHEEL*.md, INTENT_BANK.md, MEASURES_SPEC.md §9 |
| 30–33 | „Profiil” → „Enne tundi” | VOCAB_WHEEL_TEACHER_GUIDE.md |
| 33–37 | `/settings` → „Vanema / õpilase vaade” → testõpilane → „Harjuta” | PRACTICE_ENGINE.md |
| 37–43 | ilma ekraanita: kes mida näeb, öine ümberarvutus, ausad piirangud | LESSON_RECORDING.md, ASR_ACCURACY_AUDIT_2026-12.md, RESEARCH_BASIS.md §4 |
| 43–45 | kolm palvet: salvestus jääb sisse; 2 min enne tundi „Enne tundi” ja ratas; pärast tundi kinnita „kuidas öelda…” ja üks märge | — |

## Näiteõpilane

- Demoõpilast ei looda (omanik 18.12). Näidatakse omaniku enda õpilast, kelle areng on kõige selgem. Valik tehakse
  ainult prodi lugemisega: omaniku õpilane, ≥ 8 salvestatud tundi ~3 kuu jooksul, `learnerVocabWheel` olemas, mitte
  A1. Trend: `fluency.efc`, MATTR, kõrvallausete osa, uued korduvad teemasõnad rattas (viimased 4 nädalat vs eelmised
  4), kavatsuste arv, tase.
- Päris õpilane ekraanil: ▶ (tema hääl) ei mängita, rattanuppe ei vajutata, tunni teksti ette ei loeta.
  Salvestuse nõusolek ei nimeta teistele õpetajatele näitamist → omaniku otsus (õpilase luba või ainult numbrid).
- Prodi testõpilasel (`testStudent`) on nõusolek, kuid ilma õpilase kõneta salvestised, ratast ega profiili pole —
  sobib ainult Live Classroomi ja õpilase kabineti jaoks.

## Varuplaan

- Ekraanide pildid väljamõeldud andmetega (laborid `kokkuvote-lab.html`, `tunni-lab.html`, `harjuta-rada-lab.html`,
  ainult `npm run dev`, prod-buildis neid pole) ja varasemad maketid. Iga makett on märgitud „makett”.
- Ekraani jagamisel ainult brauseri aken. Õpilaste nimekirja ja nimedega valikuid ei näidata; vahekaardid avatakse
  enne jagamist otselingiga.

## KKK teemad

Kas see on minu hindamine · kes salvestisi kuulab · kui süsteem eksib · kui palju lisatööd · salvestamise nõusolek ·
mida näeb lapsevanem · mida näeb õpilane · miks A1/A2 juures palju „kontrolli” · kas Harjuta läheb ette · kui õpilane
salvestamist ei taha · kas „Praegu” on kohustuslik · millele analüüs tugineb. Vastused ainult dokumentidest, muidu
„täpsustada omanikuga”.

## Avatud omaniku otsused (18.12.2026)

1. Õpetaja tundide nädalaaruanne (TEACHER_QUALITY.md): teavitus on saatmata — kas ja millal sellest rääkida.
2. Päris õpilase näitamine teistele õpetajatele: õpilase luba või ainult numbrid ja ratas.
3. „Praegu” / „Enne tundi” kohustuslikkus; mida teha ilma nõusolekuta; õpetaja vihjed on vene keeles.
