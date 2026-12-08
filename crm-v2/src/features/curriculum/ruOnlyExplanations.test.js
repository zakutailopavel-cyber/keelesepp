// Russian-only explanations (owner 2026-11-29, docs/TRANSLATION_LANGUAGE.md „Только для русскоязычных”): hidden for
// uk / en / „ilma tõlketa”, shown only for ru; marked by data (ruOnlyExplanations.json), the block ids unchanged.
import RU_ONLY from './ruOnlyExplanations.json';
import { hasTranslatableContent, sheetForLanguage, withTranslationLanguage, withoutRuOnlyExplanations } from './translationLanguage.js';
import { MODULES } from '../worksheet-generator/admin/course/courseModules.a2.js';
import { buildCourseSheet } from '../worksheet-generator/admin/course/courseSheet.js';
import { BLOCKS } from '../worksheet-studio/engine/registry.js';

const PHASES = ['discover', 'practice', 'transfer'];
const L1_LINE = 'Vene keeles „иду купить” — eesti keeles lähen ostma (-ma, mitte -da).';

const sheet = () => ({
  schema: 'keelesepp.worksheet/2',
  meta: { title: 'Linnas', level: 'A2' },
  blocks: [
    { id: '021_d_notice', type: 'notice', data: { title: 'Märka: kuhu ja mida tegema?', lines: `lähen apteeki rohtu ostma\nAga: ma tahan osta.\n${L1_LINE}` } },
    { id: 'kt01_d_t5', type: 'table', data: { title: 'Tabel: küsisõnad.', instruction: 'Loe.', headers: 'Küsisõna, По-русски, Näide', rows: 'kes? | кто? | Kes [käis] Teletornis?\nkus? | где? | Kus sa eile [käisid]?' } },
    // a block with the same text but another id is not marked: the data decides, not the text
    { id: 'own_notice', type: 'notice', data: { title: 'Minu märkus', lines: `Üks rida\n${L1_LINE}` } },
  ],
});

describe('Russian-only explanations', () => {
  it('ru: the very same sheet', () => {
    const doc = sheet();
    expect(withTranslationLanguage(doc, 'ru')).toBe(doc);
    expect(withoutRuOnlyExplanations(doc, 'ru')).toBe(doc);
  });

  it.each(['uk', 'en', 'none'])('%s: the line and the column go, the rest of the block stays, the answer keys still work', (language) => {
    const doc = sheet();
    const out = withTranslationLanguage(doc, language, { dictionary: { words: {}, sentences: {} } });
    expect(withoutRuOnlyExplanations(doc, language).blocks).toEqual(out.blocks);
    const [notice, table, own] = out.blocks;
    expect(notice.data.lines).toBe('lähen apteeki rohtu ostma\nAga: ma tahan osta.');
    expect(notice.data.title).toBe('Märka: kuhu ja mida tegema?');
    expect(notice.id).toBe('021_d_notice');
    expect(table.data.headers).toBe('Küsisõna, Näide');
    expect(table.data.rows).toBe('kes? | Kes [käis] Teletornis?\nkus? | Kus sa eile [käisid]?');
    expect(table.data.title).toBe('Tabel: küsisõnad.');
    // the gaps of the kept column are the answers of the new sheet, keyed by their new column
    expect(BLOCKS.table.answers(table.data)).toEqual([
      { key: '0.1.0', accept: ['käis'] }, { key: '1.1.0', accept: ['käisid'] },
    ]);
    expect(own).toBe(doc.blocks[2]);
    expect(out.meta.translationLanguage).toBe(language);
    // the original sheet is not touched
    expect(doc.blocks[0].data.lines).toContain(L1_LINE);
    expect(doc.blocks[1].data.headers).toContain('По-русски');
  });

  it('a notice of nothing but the Russian line goes whole; a column with a task stays; an edited line stays', () => {
    const doc = {
      meta: {},
      blocks: [
        { id: '021_d_notice', type: 'notice', data: { title: 'Märka', lines: L1_LINE } },
        { id: 'kt01_d_t5', type: 'table', data: { headers: 'Küsisõna, По-русски, Näide', rows: 'kes? | [кто] | Kes käis?' } },
        { id: '022_d_notice', type: 'notice', data: { title: 'Suund', lines: 'otse\nVene keeles „до перекрёстка” — eesti keeles ristmikuni (muudetud).' } },
      ],
    };
    const out = withTranslationLanguage(doc, 'en', { dictionary: {} });
    expect(out.blocks.map((block) => block.id)).toEqual(['kt01_d_t5', '022_d_notice']);
    expect(out.blocks[0]).toBe(doc.blocks[1]);
    expect(out.blocks[1]).toBe(doc.blocks[2]);
  });

  it('a sheet with only such explanations asks the language when printed; the dictionary is not needed to hide them', async () => {
    const doc = { meta: {}, blocks: [sheet().blocks[1]] };
    expect(hasTranslatableContent(doc)).toBe(true);
    expect(hasTranslatableContent({ meta: {}, blocks: [sheet().blocks[2]] })).toBe(false);
    const out = await sheetForLanguage(doc, 'uk');
    expect(out.blocks[0].data.headers).toBe('Küsisõna, Näide');
    expect(await sheetForLanguage(doc, 'ru')).toBe(doc);
    expect((await sheetForLanguage(doc, 'none')).blocks[0].data.headers).toBe('Küsisõna, Näide');
    // the dictionary did not download (uk / en): the explanations still go
    expect(withoutRuOnlyExplanations(doc, 'en').blocks[0].data.headers).toBe('Küsisõna, Näide');
  });

  it('a table whose rows do not match its headers stays whole', () => {
    const doc = { meta: {}, blocks: [{ id: 'kt01_d_t5', type: 'table', data: { headers: 'Küsisõna, По-русски, Näide', rows: 'kes? | кто?\nkus? | где? | Kus?' } }] };
    expect(hasTranslatableContent(doc)).toBe(false);
    expect(withTranslationLanguage(doc, 'uk').blocks).toEqual(doc.blocks);
  });
});

describe('ruOnlyExplanations.json and the A2 course', () => {
  const visible = new Map();
  MODULES.forEach((mod) => Object.entries(mod.LESSONS || {}).forEach(([lessonId, lesson]) => PHASES.forEach((phase) => (lesson?.[phase] || [])
    .forEach((block) => { if (block && !block.hidden) visible.set(block.id, { block, lessonId, phase, mod }); }))));

  it('every mark is on a shown A2 block, line for line, column for column', () => {
    const entries = Object.entries(RU_ONLY.blocks);
    expect(entries.length).toBe(42);
    entries.forEach(([id, mark]) => {
      const found = visible.get(id);
      expect(found, id).toBeTruthy();
      expect(mark.lessons).toContain(found.lessonId);
      const lines = String(found.block.data.lines || '').split('\n');
      (mark.lines || []).forEach((line) => expect(lines, id).toContain(line));
      const headers = String(found.block.data.headers || '').split(/[,;]/).map((head) => head.trim());
      (mark.columns || []).forEach((column) => expect(headers, id).toContain(column));
    });
    const lines = entries.flatMap(([, mark]) => mark.lines || []);
    expect(lines.filter((line) => line.startsWith('Vene keeles „'))).toHaveLength(36);
    expect(lines.filter((line) => line.startsWith('По-русски:'))).toHaveLength(5);
    expect(entries.flatMap(([, mark]) => mark.columns || [])).toEqual(['По-русски']);
  });

  it('no new L1-contrast line or „По-русски” note on an A2 sheet is left unmarked', () => {
    const missing = [];
    visible.forEach(({ block }, id) => {
      const mark = RU_ONLY.blocks[id] || {};
      if (block.type === 'notice') String(block.data.lines || '').split('\n')
        .filter((line) => /^(Vene keeles „|По-русски)/.test(line.trim()) && !(mark.lines || []).includes(line)).forEach((line) => missing.push(`${id}: ${line}`));
      if (block.type === 'table' && /По-русски/.test(block.data.headers || '') && !(mark.columns || []).length) missing.push(`${id}: column`);
    });
    expect(missing).toEqual([]);
  });

  it('the real sheets a2-021 and a2-kt01: gone for uk / en / none, unchanged for ru', () => {
    const real = (lessonId) => buildCourseSheet(visible.get(lessonId === 'a2-021' ? '021_d_notice' : 'kt01_d_t5').mod, lessonId, 'discover');
    ['a2-021', 'a2-kt01'].forEach((lessonId) => {
      const doc = real(lessonId);
      const text = (d) => JSON.stringify(d.blocks.map((block) => [block.data?.lines, block.data?.headers]));
      expect(text(doc)).toMatch(/Vene keeles „|По-русски/);
      expect(withTranslationLanguage(doc, 'ru')).toBe(doc);
      ['uk', 'en', 'none'].forEach((language) => {
        const out = withTranslationLanguage(doc, language, { dictionary: {} });
        expect(text(out)).not.toMatch(/Vene keeles „|По-русски/);
        // the same blocks by id (nothing but the explanations went), no empty notice
        expect(out.blocks.map((block) => block.id)).toEqual(doc.blocks.map((block) => block.id));
        out.blocks.filter((block) => block.type === 'notice').forEach((block) => expect(String(block.data.lines).trim()).not.toBe(''));
      });
    });
  });
});
