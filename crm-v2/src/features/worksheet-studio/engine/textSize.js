import { sheetTheme } from './look.js';

// „Teksti suurus” (owner 2026-12-21: „нужна возможность менять размер шрифта”): the sheet's body size, stored in the
// document as meta.textSize, so the editor, the student's view, the live lesson, print and the PDF all draw it the same.
// 'M' (and no value: every sheet saved before) is the level's own size (themeRahulik.css --rh-fs-base); S and L scale it
// and everything derived from it (titles, numbers, hints, answer lines) through --ws-text on .ws-root. The phone floors
// of themeRahulik.css (max(14px, …), fields ≥ 16 px) stay in force at every size.
export const TEXT_SIZES = [
  { key: 'S', label: 'Väike', factor: 0.88, hint: 'rohkem mahub lehele' },
  { key: 'M', label: 'Tavaline', factor: 1, hint: 'taseme järgi' },
  { key: 'L', label: 'Suur', factor: 1.12, hint: 'suurem ja õhulisem' },
];
export const DEFAULT_TEXT_SIZE = 'M';
const known = (key) => TEXT_SIZES.some((size) => size.key === key);

// the sheet's size key ('S' | 'M' | 'L'); anything unknown is the default
export const textSizeOf = (meta) => (known(meta?.textSize) ? meta.textSize : DEFAULT_TEXT_SIZE);
export const textSizeFactor = (meta) => TEXT_SIZES.find((size) => size.key === textSizeOf(meta)).factor;

// Only the house theme Rahulik draws every size from one variable (--rh-fs); the older themes (sheet.css) set each size
// in pt by hand, so a factor there would change the body and leave the headings — the control is offered for Rahulik only
// and an older theme ignores a stored size.
export const textSizeWorks = (theme) => sheetTheme(theme) === 'rahulik';

// the class on .ws-root (themeRahulik.css): none for the default
export function textSizeClass(meta) {
  if (!textSizeWorks(meta?.theme)) return '';
  const key = textSizeOf(meta);
  return key === DEFAULT_TEXT_SIZE ? '' : `ts-${key.toLowerCase()}`;
}

// the meta patch for a choice: the default is stored as no field (older sheets and new ones look the same in the data)
export const textSizePatch = (key) => ({ textSize: known(key) && key !== DEFAULT_TEXT_SIZE ? key : undefined });
