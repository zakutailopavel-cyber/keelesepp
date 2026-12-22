// „Puuduvad andmed” (owner 2026-12-22): is the card a child's (the parent is the contact) or an adult's (own phone and
// e-mail count)? Pure and import-free: the one-time migration tools/parent-phone-migration/migrate.mjs uses it too.
//   child   — a school class („5. klass”, „7. kl”, „1.–3. klass”), Eelkool / lasteaed / „Kooliks valmis”, a birth year
//             under 18 years ago, or `adult: false`
//   adult   — „Täiskasvanu”, a birth year 18+ years ago, or `adult: true`
//   unknown — nothing on the card says it (empty grade, free text)

const clean = (value) => String(value ?? '').trim();

export function familyKind(student = {}, year = new Date().getFullYear()) {
  const grade = clean(student.grade).toLocaleLowerCase('et');
  if (/täiskasv|adult|взросл/.test(grade)) return 'adult';
  if (/^\d{1,2}\s*\.?\s*(–|-|\.\.)?\s*(\d{1,2}\.?\s*)?(klass|kl\b|kl\.|класс)/.test(grade)) return 'child';
  if (/eelkool|lasteaed|kooliks valmis|koolieel|mudil|preschool/.test(grade)) return 'child';
  if (/^\d{1,2}\.?$/.test(grade) && Number.parseInt(grade, 10) >= 1 && Number.parseInt(grade, 10) <= 12) return 'child';
  const born = Number(student.birthYear || (/^\d{4}$/.test(grade) ? grade : 0));
  if (born > 1900 && born <= year) return year - born >= 18 ? 'adult' : 'child';
  if (student.adult === true) return 'adult';
  if (student.adult === false) return 'child';
  return 'unknown';
}

export const isChildCard = (student, year) => familyKind(student, year) === 'child';
