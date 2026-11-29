// The parsing of a sheet's word frames and translation tasks, shared by the CRM (translationLanguage.js) and the
// dictionary build (crm-v2/scripts/word-translations.mjs, plain node: no JSON import here).
export const CYRILLIC = /[А-Яа-яЁёІіЇїЄєҐґ]/;
export const DASH = ' — ';

// The items of a word frame, as the sheet shows them (engine/schema.js splitList cuts at , ; and new lines). A Russian
// translation with a comma („lähedal — рядом, близко”) was cut into two items; the Cyrillic tail is joined back to its
// word here, so it is translated as one meaning.
export function vocabItems(words) {
  const parts = String(words || '').split(/[,;\n]/).map((part) => part.trim()).filter(Boolean);
  const items = [];
  parts.forEach((part) => {
    const previous = items[items.length - 1];
    if (!part.includes(DASH) && CYRILLIC.test(part) && previous?.translation) {
      previous.translation = `${previous.translation}, ${part}`;
      return;
    }
    const at = part.indexOf(DASH);
    if (at < 0) items.push({ word: part, translation: '' });
    else items.push({ word: part.slice(0, at).trim(), translation: part.slice(at + DASH.length).trim() });
  });
  return items;
}

