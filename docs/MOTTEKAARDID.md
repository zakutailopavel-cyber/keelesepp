# Mõttekaardid (Õppevara, „Sorteerimata”)

Omaniku otsus 2026-12-20: valmis mõttekaardid kõigile tasemetele. Õpetaja avab kaardi Õppevaras, näitab seda tunnis
ekraanil ja prindib. Iga teema kohta on kaks lehte. See ei ole kursus. Materjalid on üldises „Sorteerimata” registris
(`docs/SORTEERIMATA.md`).

## Sisu

- 30 teemat, failis `crm-v2/src/features/worksheet-generator/admin/sorteerimata/mottekaardidTopics.js`:
  - lapsed A1–A2: 10 teemat;
  - täiskasvanud A2–B1, Harno suulise osa teemad: 12 teemat;
  - B2: 8 teemat.
- Lehed ehitab `…/sorteerimata/mottekaardid.js` (`MOTTEKAARDID`). Register `index.js` lisab need `...MOTTEKAARDID` reaga.
  Kokku on 30 materjali ja 60 lehte.
- **1 Kaart** (`discover`):
  - plokk „Skeem” `kind: 'mind'`: teema keskel, 10 haru valmis fraasidega;
  - „Räägi kaardi järgi”, lauseraamiga kastis „Kasuta:”, nt „Koolivaheajal meeldib mulle …”.
- **2 Täida ise** (`practice`):
  - sama kaart. Igas harus on üks lünk, mille võti on sõna lehelt 1;
  - iga kolmas haru on punktiir (`OPEN_BRANCH`), kuhu õpilane kirjutab oma mõtte. Seda ei hinnata;
  - all on 2–3 küsimust rääkimiseks.
- Tühja haru jaoks ei kasutata `[]`, sest õpilase koopias (`learnerSheet.js`) tähendab `[]` peidetud võtmega lünka.
  Ekraanil ei saa punktiirile kirjutada: õpilane ütleb oma mõtte suuliselt.
- Omaniku näidiskaart „KOOLIVAHEAEG” on sees täpselt tema fraasidega (`srt-mottekaart-a2-koolivaheaeg-lapsed`). Lauseraam
  on V2-sõnajärjega: „Koolivaheajal meeldib mulle …”.
- **id:** `srt-mottekaart-<tase>-<teema slug>`, lasteteemadel lõpus `-lapsed`.
- **Pealkiri:** „Mõttekaart · A2 · Vaba aeg”, lasteteemadel lõpus „(lastele)”.
- Kaart on kaartide võrgustik, sest „Skeem” `mind` näeb nii välja (omaniku otsus 2026-10-13). Kiiri keskelt ei ole.
  Iga leht mahub ühele A4-le.

## Avaldamine

Nagu kogu Sorteerimata: pärast ühendamist `~/.keelesepp-helpers/sorteerimata-publish.sh` (dry-run), siis `APPLY=1 …`.
Skript loob 30 kirjet ja 60 lehte.
