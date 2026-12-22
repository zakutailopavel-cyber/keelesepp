// Estonian personal identification code (isikukood, EVS 585): GYYMMDDSSSC.
// G = sex + century (1/2 → 1800s, 3/4 → 1900s, 5/6 → 2000s, 7/8 → 2100s), YYMMDD = birth date, SSS = serial,
// C = check digit (weights 1…9,1; if the remainder is 10, weights 3…9,1,2,3; if again 10, the digit is 0).
// „Puuduvad andmed” (owner 2026-12-22): the code is stored for EHIS in studentPrivate/{studentId}, admin only.

const W1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1];
const W2 = [3, 4, 5, 6, 7, 8, 9, 1, 2, 3];

export function isikukoodCheckDigit(first10) {
  const digits = String(first10).split('').map(Number);
  const sum = (weights) => digits.reduce((total, digit, index) => total + digit * weights[index], 0) % 11;
  const first = sum(W1);
  if (first < 10) return first;
  const second = sum(W2);
  return second < 10 ? second : 0;
}

// the birth date of a code as 'YYYY-MM-DD', or '' when the date part is not a real date
export function birthDateFromIsikukood(value) {
  const code = String(value ?? '').trim();
  if (!/^[1-8]\d{10}$/.test(code)) return '';
  const century = 1800 + Math.floor((Number(code[0]) - 1) / 2) * 100;
  const year = century + Number(code.slice(1, 3));
  const month = Number(code.slice(3, 5));
  const day = Number(code.slice(5, 7));
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function validIsikukood(value) {
  const code = String(value ?? '').trim();
  if (!/^[1-8]\d{10}$/.test(code)) return false;
  if (!birthDateFromIsikukood(code)) return false;
  return isikukoodCheckDigit(code.slice(0, 10)) === Number(code[10]);
}

// the form's message for a typed code ('' = fine or empty)
export function isikukoodError(value) {
  const code = String(value ?? '').trim();
  if (!code) return '';
  if (!/^\d{11}$/.test(code)) return 'Isikukood on 11 numbrit.';
  if (!/^[1-8]/.test(code) || !birthDateFromIsikukood(code)) return 'Isikukoodi sünnikuupäev ei ole õige.';
  if (!validIsikukood(code)) return 'Isikukoodi kontrollnumber ei klapi — kontrolli numbreid.';
  return '';
}
