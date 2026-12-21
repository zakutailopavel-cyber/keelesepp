# www.epkoolitus.ee — audit: vead, tehniline SEO, sisu otsingu jaoks (21.12.2026)

Omaniku palve: „проверить публичный сайт на наличие багов, содержания, чтобы мы выпадали в поиске”.
Kontrollitud live-sait (curl/node fetch, Playwright 1366 px ja 390 px, Lighthouse mobiil 1×) ja repo `main` `89a5abd`.
Live-failid = repo failid (kõik 16 lehte baidi kaupa samad). Ekraanipildid: `printimiseks/site-seo/live-*.png`.
Parandused: haru `agent/site-seo`, draft-PR (ühendamata, deploy'ta). Ettepanekud tekstiga: [`PROPOSALS.md`](PROPOSALS.md).

## 1. Kokkuvõte

- Sait töötab: 0 katkist sisemist linki ega pilti, 0 konsooli viga, 0 segasisu (http), mobiilis 390 px horisontaalset
  kerimist pole (arvustuste karussell ja tasemekaardid kerivad tahtlikult). http→https ja epkoolitus.ee→www (308) töötavad.
  Aadress Laki 11b on igal pool õige (lehed, jalus, JSON-LD); „Mustamäe” saidil enam pole.
- **Peamine probleem ei ole vead, vaid nähtavus:** Google'is on indekseeritud ainult ~6 URL-i (avaleht, /kursused,
  /kursus-b1, /inglise-keel, /oppematerjalid/, /meist) + **crm.epkoolitus.ee sisselogimisleht**. /eksam-9, /matemaatika,
  /lasteklubi, /ru/lasteklubi, /iseope, /tasemetest, 3 artiklit ja **vene avaleht** puuduvad indeksist.
  Ühelegi 9 põhipäringule (ET + RU, vt § 4) ei ilmu epkoolitus.ee esimesse ~10 tulemusse.
- Sihtrühm otsib suuresti **vene keeles**, aga vene keeles on ainult avaleht ja lasteklubi; kõik kursuselehed on eesti keeles.

## 2. Leiud raskuse järgi

### Kõrge
| # | Leid | Olek |
|---|---|---|
| H1 | Vale `hreflang` 8 lehel (kursused, kursus-b1, eksam-9, matemaatika, inglise-keel, iseope, meist, tasemetest): `et` → avaleht, `ru` → /ru/. Google loeb seda kui „see leht = avaleht”, mis segab nende lehtede indekseerimist. | **Parandatud PR-is** (eemaldatud; neil lehtedel RU-versiooni pole) |
| H2 | Indeksis ~6 lehte; sitemap ei ole tõenäoliselt Search Console'i saadetud, saidil pole Search Console'i kinnitust (ei meta-silti ega teadaolevat DNS-kirjet). | **Omanik** (§ 6) |
| H3 | Vene keeles puuduvad kõik kursuse-, eksami-, matemaatika- ja inglise keele lehed; RU-külastaja satub eestikeelsele lehele. Konkurendid (alterum, vikool, sici) on RU-lehtedega esikohtadel. | **Ettepanek** (PROPOSALS 1–4) |
| H4 | Väljaspool saiti vana info: Facebooki postitus „Адрес: Mustamäe tee 33” ja teine telefon; kataloogid (aadress.eu, eduseek.eu) näitavad vana tegevuskohta / registriaadressi, mis tuleb riiklikest registritest (MTR/EHIS). Google Business Profile'it otsingust ei leitud. | **Omanik** (§ 6) |
| H5 | crm.epkoolitus.ee (sisselogimine) on Google'i indeksis. | **Ettepanek**: eraldi PR CRM-i projekti (`X-Robots-Tag: noindex` või `<meta name="robots">`), ei kuulu avaliku saidi PR-i |

### Keskmine
| # | Leid | Olek |
|---|---|---|
| M1 | `privaatsus` ja `tingimused` canonical = `https://epkoolitus.ee/…` (ilma www, suunab ümber). | **Parandatud** |
| M2 | `robots.txt` Sitemap = ilma www URL (308-suunamine). | **Parandatud** |
| M3 | JSON-LD ainult avalehel. Kursuselehtedel pole `Course`, alamlehtedel pole `BreadcrumbList`. | **Parandatud**: `BreadcrumbList` 10 lehel, `Course` 7 lehel (kursused, kursus-b1, eksam-9, matemaatika, inglise-keel, lasteklubi ET/RU), viide organisatsioonile `@id` |
| M4 | Organisatsiooni JSON-LD-s puudusid `@id`, `hasMap`, `areaServed`; puudub `openingHoursSpecification` ja `geo`. | **Parandatud** osaliselt (`@id`, `hasMap`, `areaServed: Tallinn`). Lahtiolekuajad ja koordinaadid — **omanik ütleb** (ei leiutanud) |
| M5 | Kontaktilehel polnud kaardilinki. | **Parandatud**: „Vaata kaardil (Google Maps)” /meist |
| M6 | `.reveal` plokid on `opacity:0`, kuni JS need nähtavaks teeb: ilma JS-ita (ja JS-i mitte käivitava roboti / eelvaate jaoks) on suur osa lehest tühi. | **Parandatud**: peidame ainult `@media (scripting: enabled)` korral; JS-iga kasutaja jaoks muutust pole |
| M7 | 404 = Vercel'i vaikimisi 79-baidine tekst ilma navigatsioonita. | **Parandatud**: `404.html` (ET+RU, brändivärvid, `noindex`), lisatud `.vercelignore` whitelist'i |
| M8 | Õppematerjalide 4 lehel: favicon puudus, OG-sildid puudusid, link `/#registreeru` → nüüd `/#broneeri`, `/tasemetest/` → `/tasemetest` (canonical kuju). Artiklitel polnud `Article`/`BreadcrumbList`. | **Parandatud** |
| M9 | Õppematerjalide artiklid on õhukesed (~250–300 sõna, 2,2–2,5 KB) ja vanas kujunduses (Fraunces/IBM Plex, pruun-roheline), mitte saidi sinine Onest. | **Ettepanek** (PROPOSALS 9) |
| M10 | Jõudlus (Lighthouse mobiil, avaleht): Performance **77**, SEO 100, Accessibility 95, Best practices 100. FCP 2,8 s, **LCP 4,7 s**, CLS 0, TBT 30 ms, kaal 735 KiB. Põhjus: Google Fonts CSS blokeerib renderdamist (~0,8–1,8 s) ja 1600 px pildid näidatakse ~350 px laiuselt (~400 KiB liigset). | **Parandatud** osaliselt: `loading="lazy" decoding="async"` allpool olevatele piltidele (12 faili). Piltide väiksemad variandid (800 px) ja fontide self-host — **ettepanek** |
| M11 | `kutse.html` (õpetaja kutse) oli indekseeritav, ilma description'i ja h1-ta. | **Parandatud**: `noindex, nofollow` |

### Madal
| # | Leid | Olek |
|---|---|---|
| L1 | Kontrast: arvustuse initsiaalid ja jaluse suur „KeeleSepp” (Lighthouse color-contrast). | Ettepanek (disain) |
| L2 | Pealkirjade järjekord (h1 → h3 vahele jääb h2) avalehel. | Ettepanek |
| L3 | Avalehe arvustuste plokk: „98% soovitavad meid · arvustused Facebookis”; Facebook näitab praegu 100% (35 arvustust). | Omanik otsustab, kas uuendada |
| L4 | Mõned meta description'id on lühikesed (inglise-keel 95, tingimused 89 märki); kõik on unikaalsed, pealkirjad 28–60 märki. | Ettepanek (PROPOSALS lõpp) |
| L5 | EN-versiooni pole (`/en` = 404), kuigi JSON-LD ütleb `availableLanguage: en`. | Jätame; EN leht on ettepanek |
| L6 | Analüütikat pole (ei GA, Plausible ega muu) — ei tea, kust külastajad tulevad. | Omanik otsustab (küpsiste bänner vajalik GA puhul; Plausible/Vercel Analytics ilma) |

### Kontrollitud ja korras
`<html lang>` õige (et/ru); igal lehel üks h1; kõigil piltidel `alt` (dekoratiivsed `alt=""`); viewport olemas;
canonical'id põhilehtedel www kujul; sitemap.xml sisaldab kõiki 18 avalikku lehte (kutse tahtlikult väljas);
OG-pildid 1200×630 (ET + RU); favicon'id 200; HSTS, CSP frame-ancestors, nosniff päised olemas; vormi ei saadetud
(honeypot-väli olemas, tulemuse teated `role=status/alert`). Hinnad saidil vastavad 2027 hinnakirjale (A1–A2 25 €, B1–B2 30 €,
C1/emakeel 35 €, −10 %/−20 %); „tasuta” esineb ainult iseõppe/Harjuta ja õppematerjalide kohta.
Lapsevanemate teadaande nupp viitas crm.epkoolitus.ee-le: **avalikul saidil uudiste/teadaannete lehte ei ole** (`/uudised` = 404).
Kui teadaandeid tahetakse avalikult jagada, on vaja eraldi lehte (ettepanek PROPOSALS 10).

## 3. Mis PR-is muudeti (agent/site-seo)

- `kursused.html`, `kursus-b1.html`, `eksam-9.html`, `matemaatika.html`, `inglise-keel.html`, `iseope.html`, `meist.html`,
  `tasemetest.html`: vale hreflang maha; JSON-LD `BreadcrumbList` (+ `Course` kursuselehtedel).
- `lasteklubi.html`, `ru/lasteklubi.html`: JSON-LD `BreadcrumbList` + `Course` (hreflang paar oli juba õige).
- `index.html`, `ru/index.html`: organisatsiooni JSON-LD `@id`, `hasMap`, `areaServed`; lazy-pildid.
- `privaatsus.html`, `tingimused.html`: canonical www.
- `kutse.html`: `noindex, nofollow`.
- `meist.html`: Google Mapsi link.
- `oppematerjalid/**`: favicon, OG, `Article` + `BreadcrumbList`, parandatud lingid.
- `site.css`: `.reveal` peitmine ainult JS-iga.
- `404.html` (uus) + `.vercelignore` rida `!/404.html`.
- `robots.txt`: Sitemap www; `sitemap.xml`: lastmod 2026-12-21.
- Faktid on võetud ainult lehtedelt endilt (pealkiri, description, aadress). Hindu ega lahtiolekuaegu JSON-LD-sse ei lisatud
  (2027 hinnad kehtivad alates 1.01; vanad allahindlused kuni 31.12).

## 4. Konkurendid ja otsingud (Firecrawl, asukoht Eesti, 21.12.2026)

| Päring | Kes on eespool | Meie |
|---|---|---|
| eesti keele kursused Tallinn | integratsioon.ee, folkuniversitetet.ee, keeltekeskuskaja.ee, abckeeltekool.ee, sici.ee, citykeeltekool.ee, superprof.ee | ei |
| курсы эстонского языка Таллин | integratsioon.ee/ru, alterum.ee (RU A1–C1), vikool.ee/ru/estonian-a1 (tasemeleht), eestikeelekursused.ee, töötukassa | ei |
| eesti keele B1 eksami ettevalmistus | tootukassa.ee (kursuste kuulutused ×3), alguskeskus.ee, aekeeltekool.ee, keeletreeningud.ee | ei |
| подготовка к экзамену B1 эстонский | keeleavastus.ee, linguae.ee, vikool.ee, myedu.ee (blogi), buseduc.com | ei |
| eesti keele eratunnid / частные уроки | superprof.ee, getapro.ee (vahendusplatvormid), eestikeelekursused.ee | ei |
| онлайн уроки эстонского | YouTube, makeel.ee, ERR Raadio 4, stena.ee | ei |
| eesti keel lastele / эстонский для детей | gamekeskus.ee, dialoog.ee, linguabella.ee, izum.ee, lastekursused.ee | ei |
| matemaatika riigieksam / репетитор математика | ülikoolid, edumus.ee, tarkoppija.ee, superprof, getapro | ei |
| inglise keele kursused Tallinn | tallinnlc.ee, tallinnakeeltekool.ee, citykeeltekool.ee, folkuniversitetet.ee | ei |

Mis konkurentidel on ja meil pole: **eraldi leht igale tasemele** (A1…C1, ET ja RU), **eraldi tasemeeksami leht**
(„Подготовка к госэкзамену A2 и B1 в Таллинне и онлайн”), **RU kursuselehed hreflang-paaridega**, grupi alguskuupäevad
(`CourseInstance`), KKK koos `FAQPage`-ga, Töötukassa/koolituskaardi ja tulumaksu tagastuse selgitus, õpetajate plokk,
laste lehed vanuse järgi. Töötukassa kuulutused ja superprof/getapro on omaette kanal (esilehel mitme päringu peal).

## 5. Ettepanekud, mis vajavad omaniku OK-d

Vt [`PROPOSALS.md`](PROPOSALS.md) — 10 lehte/plokki koos ET+RU pealkirja, H1 ja meta description'i mustanditega.
Top 5 (**ehitatud, vt § 6a**): (1) RU kursuste leht, (2) tasemeeksami leht ET+RU, (3) RU koopiad /kursus-b1 ja /eksam-9, (4) KKK ET+RU,
(5) eratundide/online leht RU. Lisaks: CRM-i noindex, piltide 800 px variandid, analüütika.

## 6a. Uued lehed (omanik „Да” kõigile 5 ettepanekule, 21.12.2026) — samas PR-is

| Leht | Paar (hreflang) | JSON-LD |
|---|---|---|
| `/ru/kursused` (`ru/kursused.html`, koos kalkulaatoriga) | `/kursused` | BreadcrumbList, Course |
| `/ru/kursus-b1` | `/kursus-b1` | BreadcrumbList, Course |
| `/ru/eksam-9` (EIS-näidis: ülesanded eesti keeles, juhised RU) | `/eksam-9` | BreadcrumbList, Course |
| `/tasemeeksam` (`tasemeeksam.html`) | `/ru/ekzamen-po-estonskomu` | BreadcrumbList, Course, FAQPage |
| `/kkk` (`kkk.html`, 16 küsimust 5 rühmas) | `/ru/voprosy` | BreadcrumbList, FAQPage |
| `/ru/chastnye-uroki` (individuaal- ja veebitunnid) | — (ainult RU) | BreadcrumbList, Course, FAQPage |

- Faktid ainult saidilt ja hinnamärkmest (2027 hinnad, −10/−20 %, esimene tund nagu tavaline tund, kui ei meeldinud ja ei jätka —
  ei maksa; märkus pärast iga tundi). „Tasuta/бесплатно” ainult iseõppe/Harjuta kohta.
- Harno faktid on võetud harno.ee/eesti-keele-tasemeeksamid (loetud 21.12.2026): neli osa, kultuuri/ajaloo teadmisi ei kontrollita,
  kodakondsuseks vähemalt B1, eksamid kord kvartalis Tallinnas/Tartus/Narvas/Jõhvis, 2027 kuupäevad ja registreerimise tähtajad,
  tulemused ≤ 40 päeva, < 45 % → uuesti ≥ 6 kuu pärast, alates 1.01.2027 riigilõiv 3. ja järgmisel korral. **Kuupäevade tabel
  vajab uuendamist, kui Harno need muudab** (lehel on „seisuga 21.12.2026” + link).
- Lingid: ET jalusesse „Tasemeeksam A2–C1” ja „Küsimused ja vastused” (10 lehte), avalehe KKK-ploki lõppu „Kõik küsimused →”;
  RU menüü „Эстонский” → `/ru/kursused`, RU jalus (Учёба: курсы, индивидуальные уроки, экзамен A2–C1, экзамен 9 класса;
  Школа: вопросы и ответы), RU avalehe lingid kursustele/eksamile → RU lehed. ET lehtede RU-nupp viib paarilehele.
- `vercel.json` rewrite'id + Content-Type 8 uuele teele (ilma ja kaldkriipsuga), `.vercelignore` `!/tasemeeksam.html`,
  `!/kkk.html` (`/ru` kaust oli juba lubatud), `sitemap.xml` +8 URL-i.
- Kontroll lokaalselt (node-server `vercel.json` rewrite'idega): 21 lehte, 32 linki/ankrut — 0 katkist, hreflang paarid
  vastastikused; Playwright 1366 px ja 390 px: 0 konsooli viga, 0 horisontaalset ülevoolu (RU eratundide H1 lühendatud, sest
  `h1 em` on `nowrap`); kõik JSON-LD parsivad. Ekraanipildid `printimiseks/site-seo/new-*.png`.
- Kalkulaator (`kursused.html`, `ru/kursused.html`; teistel lehtedel seda pole) arvestab nüüd tunni hinna taseme lõigu järgi
  (omaniku 2027 hinnad): 0→A2 25 €, A2→B1 ja B1→B2 30 €, B2→C1 35 € (`EUR=[25,30,30,35]` lõikude `LES=[40,25,35,50]` kõrval).
  Tundide arv ja ±15 % ajavahemik samad; silt „Hind · 25–35 € tund taseme järgi”. Kontroll Playwrightiga (ET 1366 px, RU 390 px):
  0→A2 1000 €, A2→B1 750 €, B1→B2 1050 €, B2→C1 1750 €, 0→C1 4550 €; tulumaksu tagastus arvutub uuest summast; 0 konsooli viga.
  Ühtlasi parandatud ET „1 tundi nädalas” → „1 tund nädalas”.

## 6. Mida omanik peab ise tegema

1. **Google Search Console**: lisa omand `epkoolitus.ee` (Domain-tüüp, DNS TXT kirje domeeni registripidaja juures) →
   Sitemaps → `https://www.epkoolitus.ee/sitemap.xml` → „URL inspection” → „Request indexing” avalehele, /ru/, /eksam-9,
   /matemaatika, /lasteklubi, /ru/lasteklubi. Sama Bing Webmaster Tools'is (impordib GSC-st).
2. **Google Business Profile**: kontrolli, kas profiil on olemas; aadress **Laki 11b, 12915 Tallinn**, telefon +372 5434 4155,
   veebileht https://www.epkoolitus.ee/, kategooria „Keelekool”, lahtiolekuajad, fotod klassist; palu õpilastelt arvustusi
   Google'isse (praegu on arvustused ainult Facebookis).
3. **Registrid**: uuenda tegevuskoha aadress äriregistris / MTR-is ja EHIS-es (sealt kopeerivad aadress.eu, eduseek.eu jt).
4. **Facebook**: paranda/arhiveeri postitus vana aadressiga (Mustamäe tee 33) ja ühtlusta telefon lehe päises.
5. Ütle **lahtiolekuajad** (või „ainult kokkuleppel”) — lisame JSON-LD-sse ja /meist lehele.
6. Pärast PR-i ühendamist: avalik sait läheb üles ainult Vercel CLI-ga värskest `origin/main`-ist (vt `docs/PROJECT_STATE.md`).
