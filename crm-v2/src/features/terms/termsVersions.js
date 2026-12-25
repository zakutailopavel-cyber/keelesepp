// Versions of the public terms (tingimused.html), one source for the CRM (docs/TERMS_VERSIONS.md). The full texts and
// hashes live in functions/terms-versions.json (tools/terms/snapshot.cjs); termsVersions.test.js checks that this list
// matches it, and functions/terms-core.test.js that the newest one is the text on the public page. Registration writes
// CURRENT_TERMS_VERSION to users.termsVersion.
export const TERMS_VERSIONS = [
  { id: '2025-08-10', effectiveFrom: '2025-08-10', summary: 'Esimene versioon (24 tunni reeglita).' },
  { id: '2026-12-22', effectiveFrom: '2026-12-22', summary: 'Lisati 24 tunni reegel tunnist teatamiseks (punkt 5).' },
  { id: '2026-12-25', effectiveFrom: '2026-12-25', summary: 'Õppeleping = kontol kinnitatud tingimused; õppimise lõpetamine ja raha tagastamine (punkt 6); versioonirida.' },
];

export const CURRENT_TERMS_VERSION = TERMS_VERSIONS[TERMS_VERSIONS.length - 1].id;
export const TERMS_URL = 'https://www.epkoolitus.ee/tingimused/';

export const termsVersionById = (id) => TERMS_VERSIONS.find((item) => item.id === id) || null;

// „2026-12-22” → „22.12.2026”
export const estDate = (id) => (/^\d{4}-\d{2}-\d{2}$/.test(id || '') ? `${id.slice(8, 10)}.${id.slice(5, 7)}.${id.slice(0, 4)}` : '');

export function when(iso) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('et-EE', { timeZone: 'Europe/Tallinn', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date).replace(',', '');
}

// what an older version lacks: the summaries of every later version
export function missingSince(version) {
  if (!termsVersionById(version)) return [];
  return TERMS_VERSIONS.filter((item) => item.id > version).map((item) => `${estDate(item.effectiveFrom)}: ${item.summary.replace(/\.$/, '')}`);
}

