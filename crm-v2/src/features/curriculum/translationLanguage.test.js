import {
  hasTranslatableContent, loadTranslationDictionary, lookupWord, normalizeTranslationLanguage, sheetForLanguage, studentTranslationLanguage,
  translationGaps, vocabItems, withTranslationLanguage,
} from './translationLanguage.js';
import DICTIONARY from './wordTranslations.json';
import { collect, gaps, merge } from '../../../scripts/word-translations.mjs';

const dictionary = {
  words: {
    nimi: { ru: 'имя', uk: "ім'я", en: 'name' },
    lähedal: { ru: 'рядом, близко', uk: 'поруч, близько', en: 'near, close' },
    kaart: [{ ru: 'карта', uk: 'мапа', en: 'map' }, { ru: 'карточка', uk: 'картка', en: 'card' }],
    keel: { ru: 'язык', uk: 'мова', en: '' },
  },
  sentences: { 'Я живу в Таллине.': { uk: 'Я живу в Таллінні.', en: 'I live in Tallinn.' }, 'Обед в двенадцать.': { uk: 'Обід о дванадцятій.', en: '' } },
};

const sheet = () => ({
  schema: 'keelesepp.worksheet/2',
  meta: { title: 'Tutvume', level: 'A2' },
  blocks: [
    { id: 'v1', type: 'vocab', data: { title: 'Tunni sõnad.', words: 'nimi — имя, lähedal — рядом, близко, kaart — карточка, keel — язык, uus sõna — новое слово', columns: '2' } },
    { id: 't1', type: 'translation', data: { title: 'Tõlgi eesti keelde.', instruction: 'Tõlgi laused vene keelest eesti keelde.', rows: [{ source: 'Я живу в Таллине.', hint: '' }] } },
    { id: 'x1', type: 'text', data: { text: 'Loe teksti.' } },
  ],
});

describe('translation language', () => {
  it('a card without the setting is Russian; unknown values too', () => {
    expect(normalizeTranslationLanguage('')).toBe('ru');
    expect(normalizeTranslationLanguage('UK')).toBe('uk');
    expect(normalizeTranslationLanguage('de')).toBe('ru');
    expect(studentTranslationLanguage({})).toBe('ru');
    expect(studentTranslationLanguage({ translationLanguage: 'none' })).toBe('none');
  });

  it('reads a word frame the way the sheet shows it, a Russian comma kept with its word', () => {
    expect(vocabItems('nimi — имя, lähedal — рядом, близко\nkodu')).toEqual([
      { word: 'nimi', translation: 'имя' }, { word: 'lähedal', translation: 'рядом, близко' }, { word: 'kodu', translation: '' },
    ]);
  });

  it('Russian returns the very same sheet (published sheets stay byte for byte)', () => {
    const doc = sheet();
    expect(withTranslationLanguage(doc, 'ru', { dictionary })).toBe(doc);
    expect(withTranslationLanguage(doc, '', { dictionary })).toBe(doc);
  });

  it('Ukrainian: words and sentences from the dictionary, the sense the sheet means, the instruction names the language', () => {
    const doc = sheet();
    const out = withTranslationLanguage(doc, 'uk', { dictionary });
    expect(out.blocks[0].data.words.split('\n')).toEqual([
      "nimi — ім'я", 'lähedal — поруч / близько', 'kaart — картка', 'keel — мова', 'uus sõna — новое слово',
    ]);
    expect(out.blocks[1].data.rows[0].source).toBe('Я живу в Таллінні.');
    expect(out.blocks[1].data.instruction).toBe('Tõlgi laused ukraina keelest eesti keelde.');
    expect(out.blocks[2]).toBe(doc.blocks[2]);
    expect(out.meta.translationLanguage).toBe('uk');
    // the original is not touched
    expect(doc.blocks[0].data.words).toContain('nimi — имя');
  });

  it('a missing translation falls back to Russian and is listed for the developer', () => {
    const out = withTranslationLanguage(sheet(), 'en', { dictionary });
    expect(out.blocks[0].data.words.split('\n')).toEqual(['nimi — name', 'lähedal — near / close', 'kaart — card', 'keel — язык', 'uus sõna — новое слово']);
    expect(translationGaps(sheet(), 'en', { dictionary }).map((gap) => gap.text)).toEqual(['keel', 'uus sõna']);
  });

  it('a translation task with a missing sentence keeps that row Russian and the instruction unchanged', () => {
    const doc = { blocks: [{ id: 't', type: 'translation', data: { instruction: 'Tõlgi laused vene keelest eesti keelde.', rows: [{ source: 'Я живу в Таллине.' }, { source: 'Обед в двенадцать.' }] } }] };
    const out = withTranslationLanguage(doc, 'en', { dictionary });
    expect(out.blocks[0].data.rows.map((row) => row.source)).toEqual(['I live in Tallinn.', 'Обед в двенадцать.']);
    expect(out.blocks[0].data.instruction).toBe('Tõlgi laused vene keelest eesti keelde.');
  });

  it('„ilma tõlketa”: words without translation, the translation task off the sheet', () => {
    const out = withTranslationLanguage(sheet(), 'none');
    expect(out.blocks.map((block) => block.id)).toEqual(['v1', 'x1']);
    expect(out.blocks[0].data.words).toBe('nimi\nlähedal\nkaart\nkeel\nuus sõna');
  });

  it('a sheet without translations is never changed', () => {
    const doc = { blocks: [{ id: 'v', type: 'vocab', data: { words: 'kodu, töö' } }, { id: 't', type: 'translation', data: { rows: [{ source: 'Hello' }] } }] };
    expect(hasTranslatableContent(doc)).toBe(false);
    expect(withTranslationLanguage(doc, 'none')).toBe(doc);
    expect(hasTranslatableContent(sheet())).toBe(true);
  });

  it('a word with two meanings: the sense whose Russian is on the sheet', () => {
    expect(lookupWord('kaart', 'карта', 'en', dictionary)).toBe('map');
    expect(lookupWord('Kaart', 'карточка', 'en', dictionary)).toBe('card');
    expect(lookupWord('kaart', 'план', 'en', dictionary)).toBe('');
    expect(lookupWord('nimi', 'другое', 'en', dictionary)).toBe('name');
  });

  it('sheetForLanguage loads the real dictionary only when it is needed', async () => {
    const doc = sheet();
    expect(await sheetForLanguage(doc, 'ru')).toBe(doc);
    const loaded = await loadTranslationDictionary();
    expect(loaded.schema).toBe('keelesepp.word-translations/1');
    const uk = await sheetForLanguage(doc, 'uk');
    expect(uk.meta.translationLanguage).toBe('uk');
    expect(uk.blocks[0].data.words.split('\n')).toHaveLength(5);
  });
});

describe('the dictionary wordTranslations.json', () => {
  it('has every word and translation sentence of the A2 sheets (rebuild: node crm-v2/scripts/word-translations.mjs)', () => {
    expect(merge(DICTIONARY, collect())).toEqual(DICTIONARY);
  });

  it('every entry has its Russian; uk / en are strings (empty = not translated yet)', () => {
    Object.entries(DICTIONARY.words).forEach(([word, value]) => (Array.isArray(value) ? value : [value]).forEach((sense) => {
      expect(sense.ru, word).toBeTruthy();
      expect(typeof sense.uk, word).toBe('string');
      expect(typeof sense.en, word).toBe('string');
    }));
    Object.entries(DICTIONARY.sentences).forEach(([source, value]) => {
      expect(typeof value.uk, source).toBe('string');
      expect(typeof value.en, source).toBe('string');
    });
    const report = gaps(DICTIONARY);
    expect(report.words).toBeGreaterThan(600);
    expect(report.sentences).toBeGreaterThan(100);
  });
});
