# Kasutustingimuste versioonid ja nõustumised

Eesmärk: iga konto kohta on teada, **millise tingimuste teksti** ta kinnitas ja **millal**, ning konto saab
kinnituse e-postiga (VÕS § 55: lepingutingimused püsival andmekandjal). Põhjus (2026-12-25): perekond nõustus
registreerimisel 04.11.2026, 24 tunni reegel lisati `tingimused.html`-i alles 22.12.2026, aga kõigil kontodel oli
`users.termsVersion = '2025-08-10'` (konstant), kuigi tekst muutus.

## Versioonid — üks allikas

| Fail | Sisu |
| --- | --- |
| `tingimused.html` | avalik tekst; üleval rida „Kehtib alates … · versioon …” (`#versioon`), all varasemate versioonide loend |
| `functions/terms-versions.json` | iga versioon: `id` (= jõustumise kuupäev), `effectiveFrom`, `summary`, `sha256`, `text` (lehe `<main>` tekst) |
| `crm-v2/src/features/terms/termsVersions.js` | sama loend ilma tekstita; `CURRENT_TERMS_VERSION` → `auth.js TERMS_VERSION` (registreerimine) |
| `functions/terms-text-core.js` | `termsTextFromHtml` (HTML → tekst) ja `sha256`, sama funktsioon teeb ja kontrollib hetktõmmise |
| `tools/terms/snapshot.cjs` | lisab / värskendab versiooni JSON-is |

Testid hoiavad need koos: `functions/terms-core.test.js` — avaliku lehe tekst = uusima versiooni tekst ja hash;
`crm-v2/src/features/terms/termsVersions.test.js` — CRM-i loend = serveri loend, `TERMS_VERSION` = uusim.
**Kui `tingimused.html` tekst muutub ja uut versiooni pole lisatud, CI kukub.**

Varasemad versioonid on taastatud gitist: `2025-08-10` = leht enne commit'i `d2de03d` (sisaldab hilisemat telefoninumbrit
ja SEO muudatusi, sisu sama), `2026-12-22` = `d2de03d` (24 tunni reegel), `2026-12-27` = PR „Kasutustingimused:
õppeleping, raha tagastamine, versioonirida”.

### Kui tekst muutub

1. Muuda `tingimused.html`, pane versioonireale ja allmärkusesse uus kuupäev (= avaldamise päev).
2. `node tools/terms/snapshot.cjs YYYY-MM-DD "mis muutus"`.
3. Kopeeri `id / effectiveFrom / summary` `termsVersions.js`-i.
4. Vajadusel avalda CRM-is teade (Suhtlus → Teated, „Nõusolek”), et olemasolevad kontod vajutaksid „Nõustun”.
5. **Avalda www (vercel CLI) enne CRM-i**, muidu kirjutab registreerimine versiooni, mida lehel veel pole.

## Mis on „kinnitatud versioon”

`terms-core.js acceptedVersion(profile)`: `users.termsVersion`; vana konstant `'2025-08-10'` loetakse
nõustumise päeval (Tallinna aeg) kehtinud versiooniks — 22.12.2026 kuni selle PR-i release'ini registreerunud said tegelikult teksti
`2026-12-22` (märge „tuletatud kuupäevast”). 04.11.2026 registreerunud konto = `2025-08-10` (24 tunni reeglita).

## Nõustumiste logi

`termsAcceptances/{uid}__{versioon}__{allikas}` (ainult server; reegleid ei muudetud — kehtib lõpu `deny`):
`{ uid, version, source: 'registration' | 'trial' | 'announcement', acceptedAt, announcementId, announcementTitle,
sha256, email, emailStatus: 'pending' | 'off' | 'sent' | 'skipped' | 'no-email' | 'failed', createdAt, emailAt }`.
Kirjutatakse üks kord (transaction `create`).

- **Registreerimine:** `recordTermsOnRegistration` (users onCreate, kui on `termsVersion` / `termsAcceptedAt`).
- **„Nõustun” teates:** `staffOperationsApi /announcements/respond` — kui teade on nõusolekuga (`consent: true`) ja
  vastus `agree`, logitakse **kehtiv** versioon ja users-doc saab `termsVersion` + `termsAcceptedAt` (server). Logi
  või e-kirja viga vastust ei nurjata.
- Enne seda funktsiooni registreerunud kontodel logi pole; personali vaade näitab registreerimist users-doc'ist.

## Kinnituskiri

`terms-core.js composeConfirmationEmail`: teema „KeeleSepp: kinnitus — kasutustingimused (versioon X)”, eesti ja vene
tekst (kuupäev, kellaaeg Tallinna aja järgi, versioon, jõustumise kuupäev, „osa õppelepingust”, link
`https://www.epkoolitus.ee/tingimused/`), lõpus kogu kinnitatud versiooni tekst. Läbi `deliverEmail`
(`emailQueue` logi, `kind: terms-confirmation`), ainult konto enda aadressile. **Vaikimisi väljas:**
`emailSettings/terms.confirmationEnabled` (dokumenti pole = väljas), lüliti Seaded → Kool → „Tingimuste kinnituskiri”
(kirjutab ainult `staffOperationsApi /terms/settings`), „Saada mulle proovikiri” → `/terms/test` (`[PROOV]`).
Nõustumine logitakse ka siis, kui kiri on väljas (`emailStatus: 'off'`).

## Personali vaade

`TermsAcceptanceCard` (administraator): õpilase kaardil (kaardi õpilase- ja vanemakontod) ja lapsevanema kaardil
(„Konto” avatud). Andmed `staffOperationsApi /terms/status` `{ studentId }` või `{ uid }` → read: nimi, roll, viimane
kinnitatud versioon, kehtiv / vana, ajalugu (aeg, allikas, versioon, kinnituskirja olek) ja vana versiooni puhul, mida
hiljem lisati. Makett: `docs/mockups/terms-versions/mockup.png`.

## Deploy (omaniku loal)

1. www (vercel CLI) — `tingimused.html` versioon 2026-12-27.
2. `firebase deploy --only functions:recordTermsOnRegistration,functions:staffOperationsApi` (reegleid ei muudetud).
3. CRM release.
4. Seaded → „Saada mulle proovikiri”, omanik loeb, siis lülitab kinnituskirja sisse.

## Lahtised küsimused

- Kas „Nõustun” teates „Tingimused 2027” (hinnad 2027) loeb nõustumiseks ka `tingimused.html` kehtiva versiooniga?
  Praegu jah (logitakse kehtiv versioon + teate pealkiri).
- Avalikke arhiivilehti varasematele versioonidele pole (tekst on JSON-is ja kinnituskirjas); vajadusel
  `tingimused-arhiiv/<id>.html` + `.vercelignore`.
- Kas vanadele kontodele saata kinnituskiri tagantjärele (praegu ei).
