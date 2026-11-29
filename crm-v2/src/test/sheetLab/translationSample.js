// Sheet lab only (not in the app): sample Ukrainian and English for the words of a2-002 „Tere! Kes sa oled?”, so a
// screenshot shows the three languages before the translator fills crm-v2/src/features/curriculum/wordTranslations.json.
const SAMPLE = {
  nimi: { uk: "ім'я", en: 'name' },
  'pärit olema': { uk: 'бути родом (з)', en: 'to come from' },
  elama: { uk: 'жити', en: 'to live' },
  keel: { uk: 'мова', en: 'language' },
  rääkima: { uk: 'говорити', en: 'to speak' },
  õppima: { uk: 'вчитися', en: 'to study' },
  rühm: { uk: 'група', en: 'group' },
  õpetaja: { uk: 'вчитель', en: 'teacher' },
  'sina / teie': { uk: 'ти / ви', en: 'you (one friend) / you (polite or many)' },
  'meeldiv tutvuda': { uk: 'приємно познайомитися', en: 'nice to meet you' },
};

export function withLabTranslations(dictionary) {
  const words = { ...dictionary.words };
  Object.entries(SAMPLE).forEach(([word, add]) => {
    const value = words[word];
    if (!value) return;
    words[word] = Array.isArray(value) ? value.map((sense) => ({ ...sense, ...add })) : { ...value, ...add };
  });
  return { ...dictionary, words };
}
