# Ettepanekud: uued lehed ja plokid otsingu jaoks (vajavad omaniku OK-d)

**21.12.2026: omanik ütles „Да” punktidele 1–5; need on ehitatud samas PR-is (vt AUDIT § 6a).** Lõplikud URL-id:
`/ru/kursused`, `/tasemeeksam` + `/ru/ekzamen-po-estonskomu`, `/ru/kursus-b1`, `/ru/eksam-9`, `/kkk` + `/ru/voprosy`, `/ru/chastnye-uroki`
(ET `/eratunnid` paari ei tehtud). Punktid 6–10 ootavad endiselt otsust.

Mustandid, mitte avaldatud tekst. Hindu, tulemusi ega lubadusi ei lisatud; „tasuta” ainult iseõppe/Harjuta kohta.
Iga uus fail tuleb lisada `.vercelignore` whitelist'i, `vercel.json` rewrite'i, `sitemap.xml`-i ja hreflang-paari.
Enne ehitamist: makett omanikule (reegel „mockup first”). Tähis: T = `<title>`, H1, MD = meta description (≤ 155 märki).

## 1. RU kursuste leht `/ru/kursused` (kõige suurem kasu)
- T: Курсы эстонского языка в Таллинне A1–C1 — KeeleSepp
- H1: Курсы эстонского языка: от нуля до C1
- MD: Эстонский A1–C1 индивидуально или курсом уровня, онлайн или в классе на Laki 11b. В конце уровня — экзамен в формате Harno.
- Sisu = /kursused tõlge; hreflang paar `/kursused` ↔ `/ru/kursused`.

## 2. Tasemeeksami leht `/tasemeeksam` + `/ru/ekzamen-po-estonskomu`
- ET T: Eesti keele tasemeeksam A2, B1, B2 — ettevalmistus | KeeleSepp
- ET H1: Tasemeeksamiks valmistumine
- ET MD: Harno tasemeeksami neli osa: kuulamine, lugemine, kirjutamine, rääkimine. Proovieksam Harno formaadis, tunnid veebis või Laki 11b klassis.
- RU T: Подготовка к экзамену по эстонскому A2, B1, B2 в Таллинне
- RU H1: Подготовка к экзамену на уровень A2, B1, B2
- RU MD: Все четыре части экзамена Harno: аудирование, чтение, письмо, устная часть. Пробный экзамен в формате Harno, онлайн или на Laki 11b.
- Sisu: eksami osad, kuidas registreeruda (link harno.ee), meie ettevalmistuse kulg, KKK.

## 3. RU koopiad: `/ru/kursus-b1`, `/ru/eksam-9`
- `/ru/kursus-b1` — T: Эстонский B1: курс и подготовка к экзамену — KeeleSepp · H1: Курс эстонского языка B1 ·
  MD: Курс B1 с уровня A2: темы, грамматика и подготовка к экзамену B1. Уроки онлайн или на Laki 11b, приложение Harjuta дома.
- `/ru/eksam-9` — T: Экзамен по эстонскому за 9 класс (e-экзамен): подготовка — KeeleSepp · H1: Экзамен 9 класса без страха ·
  MD: Подготовка к e-экзамену по эстонскому за 9 класс: тренируемся как в EIS — на компьютере, на время, все четыре навыка.

## 4. KKK / Вопросы `/kkk` + `/ru/voprosy` (FAQPage JSON-LD)
- ET T: Korduma kippuvad küsimused — KeeleSepp · H1: Küsimused ja vastused
- RU T: Частые вопросы — KeeleSepp · H1: Вопросы и ответы
- Küsimused (vastused ainult kinnitatud faktidega): kuidas tunnid toimuvad (veebis / Laki 11b); kuidas taset määrata (tasemetest
  + esimene tund); kui kaua kestab tase (kalkulaator /kursused); kuidas maksta (arve kord kuus, tähtaeg 10.); tulumaksu tagastus;
  kas Töötukassa/koolituskaart sobib (**omanik peab kinnitama**, kas oleme Töötukassa koolituskaardi partner); Harno eksamikuupäevad (link).

## 5. Eratunnid / online RU `/ru/chastnye-uroki` (või üks leht „онлайн и индивидуально”)
- T: Частные уроки эстонского языка онлайн и в Таллинне — KeeleSepp
- H1: Индивидуальные уроки эстонского
- MD: Индивидуальные уроки эстонского A1–C1 для взрослых и школьников: онлайн или на Laki 11b, план под вашу цель и приложение Harjuta.
- ET paar `/eratunnid` — T: Eesti keele eratunnid Tallinnas ja veebis | KeeleSepp · H1: Eesti keele eratunnid.

## 6. Tasemelehed `/eesti-keel-a1`, `/eesti-keel-a2`, `/eesti-keel-b2`, `/eesti-keel-c1` (+ RU)
- Mall: T: Eesti keele A2 kursus Tallinnas ja veebis | KeeleSepp · H1: Eesti keel A2 ·
  MD: A2 kursus: teemad, grammatika ja eksamiks valmistumine. Tunnid veebis või Laki 11b klassis, iseõpe ja Harjuta kogu õppeaja tasuta.
- RU mall: T: Курс эстонского A2 в Таллинне и онлайн — KeeleSepp · H1: Эстонский язык A2.
- Sisu tuleb õppekavast (`docs/A2_CURRICULUM_100.md`, B1/B2 õpitee, `docs/C1_CURRICULUM_240.md`), mitte väljamõeldud.

## 7. `/ru/matematika` ja `/ru/anglijskij`
- T: Математика 10–12 класс и госэкзамен — KeeleSepp, Таллинн · H1: Математика для гимназистов ·
  MD: Математика 10–12 класса (узкий и широкий курс) и подготовка к госэкзамену: онлайн или на Laki 11b.
- T: Курсы английского языка в Таллинне A1–B2, IELTS, B2 First — KeeleSepp · H1: Английский для работы и экзамена.

## 8. Lasteleht vanuse järgi
Praegu ainult pühapäevane vestlusklubi. Kui on ka lastegrupid / koolilapsed (lehel /meist mainitud „lastegrupid”),
üks leht „Eesti keel lastele ja kooliõpilastele” ET+RU (T: Eesti keel lastele Tallinnas — KeeleSepp / Эстонский для детей в Таллинне).

## 9. Õppematerjalid: pikemad artiklid ja saidi kujundus
3 artiklit on 250–300 sõna, vanas pruun-rohelises kujunduses. Ettepanek: üle viia `site.css` kujundusse, pikendada
800–1200 sõnani (näited, harjutus vastustega, link kursusele) ja lisada RU versioonid; uued teemad otsingute järgi:
„B1 eksami kirjutamisosa näidised”, „A2 eksam: mis on eksamil”, „eesti keele osastav kääne”, „9. klassi e-eksam: kuidas see välja näeb”.

## 10. Teadaanded / uudised `/uudised` (valikuline)
Avalikul saidil teadaannete lehte pole; lapsevanemate kirja nupp viitas CRM-ile. Kui teadaanded (hinnad 2027, pühad,
uued grupid) peavad olema avalikud, siis lihtne nimekiri ET+RU; muidu jääb kanal CRM + e-kiri.

## Tehnilised ettepanekud (ilma uue sisuta)
- CRM-i projekt: `noindex` crm.epkoolitus.ee-le (eraldi PR, CRM-i tsoon).
- Pildid: 800 px `.webp` variandid + `srcset` (≈ −400 KiB avalehel, LCP paremaks); Onest font self-host või `preload`.
- Analüütika ilma küpsisteta (Vercel Web Analytics / Plausible) — omaniku otsus.
- Meta description'id pikemaks: /inglise-keel (95 → ~140), /tingimused (89 → ~130).
- `openingHoursSpecification` JSON-LD-sse, kui omanik ütleb ajad.
- Google Business Profile'i arvustuste kogumine (link õpilastele pärast kursust).
