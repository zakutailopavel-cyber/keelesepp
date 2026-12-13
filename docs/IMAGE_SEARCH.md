# Nutikas pildiotsing (töölehe koostaja + live-tahvel)

Omanik 2026-12-04: pildid peavad alati sobima. Üks moodul `crm-v2/src/features/media-search/` on kasutusel kahes kohas:
töölehe koostaja (`worksheet-studio/editor/ImageSearch.jsx`: külgpaneel pildiplokil, „Pildipank → Internet”, „Otsi pilti”
pildirea juures `ImagePick`-is) ja live-tahvli „Pildid” (`board/MediaSearchPanel.jsx`, vaheleht „Otsing”).

## Mida otsitakse
- `searchQuery.contextQuery`: ploki sõna (rea `word` / olukorra tekst / allkiri) → muidu allkiri (mitte „Foto: … CC BY”) → muidu lehe teema.
- `searchQuery.toEnglish`: oma loend `imageWords.js` (~410 piltlikku sõna ja fraasi) → ingliskeelne tekst jääb nii → MyMemory (ainult otsingusõnad; vastus brauseri vahemälus `ks.imageSearch.en`).
- Ingliskeelne otsing on näha („Otsin inglise keeles: …”) ja õpetaja saab seda parandada („Paranda”).

## Allikad järjekorras (`smartSearch.js`, `sources.js`)
1. Kooli pank: pildid, mis on selle sõnaga varem valitud (`mediaAssets.tags` sisaldab eesti ja inglise otsingusõnu — reeglid lubavad `tags`-i).
2. Värvilised ikoonid Iconify kaudu: `fluent-emoji-flat` (MIT), `noto` (Apache 2.0) — OpenMoji (CC BY-SA) jäeti välja, sest lehel ikooni alla autorit ei trükita; keelumärgid („no-…”) välja, täpne nimi ette, kuni 6.
3. Openverse (`license_type=commercial,modification` = CC0, PDM, BY, BY-SA; `mature=false`; ilma autori või litsentsita tulemus välja; liik Fotod/Joonistused) + Wikimedia Commons. Openverse'i küsib brauser ise (anonüümne limiit on iga õpetaja oma).
4. Unsplash (+ Pexels, kui võti kunagi tekib) — Cloud Function `stockImageSearch` (`functions/stock-image-search.js`, us-central1, ainult õpetaja/admin Firebase ID tokeniga). Seotud saladus ainult `UNSPLASH_ACCESS_KEY`; `PEXELS_API_KEY` loetakse ainult siis, kui see keskkonnas on (Pexels ei anna 2026-12 uusi võtmeid; puuduva saladuse sidumine murraks deploy). Klient: vaikimisi sees (`VITE_STOCK_IMAGES=0` = väljas), 6 s piir; kui funktsioon ei vasta, panku ei näidata ja vahekaardis enam ei küsita. Unsplashi reeglid: pilt hotlink'itakse (`hotlink: true`, ei laadita oma Storage'isse ega pildipanka), krediit „Photo by X on Unsplash”, lingid `utm_source=keelesepp&utm_medium=referral`, valikul `?track=<download_location>` funktsiooni kaudu. Vastus `{ items: MediaItem[], next }`, pangad vaheldumisi, 10 min vahemälu.

## Puhastus ja järjestus
- `results.cleanResults`: duplikaadid (id ja URL), „Ei sobi” peidetud, alla 400 px lühem külg, täiskasvanute pealkirjad välja; rõht- ja ruutpildid enne püstpilte; oma pildid ja ikoonid ees.
- „Ei sobi” (`hideResult`) jätab pildi meelde selles brauseris (`ks.imageSearch.hidden`, 1000 viimast). Kõigile ühine peitmine vajaks uut välja `mediaAssets` reeglites — tegemata.
- CLIP brauseris (`rank.js` + `clipWorker.js`, `@huggingface/transformers`, `Xenova/clip-vit-base-patch32` q8, ~150 MB üks kord, siis brauseri vahemälus): fotod sorditakse sarnasuse järgi; pilt sobib, kui otsingusõnad võidavad kõik segajad (tekst, logo, dokument, diagramm, udune, alasti) ja sarnasus ≥ `FIT_THRESHOLD` 0.24; ülejäänud „Vähem sobivad” all tuhmimana. Oma pilte ja ikoone ei kontrollita. Kui mudel ei lae (vana brauser, pole WebAssembly't), jäävad tulemused järjestamata — viga ei näidata.
- Testid ei lae mudelit kunagi (`scorer={null}` või võltsitud skoor).

## Labor
`crm-v2/img-search-lab.html?word=<sõna>` — päris Openverse/Wikimedia/Iconify ja päris CLIP, Firebase'ita (pank = tühi loend).
