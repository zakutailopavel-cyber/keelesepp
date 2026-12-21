import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { analyzeText, findUnits, freeWordsMatcher, levelPolicy, markRanges, prepareBase, preparePhrasal, sentenceStats, tokenize } from './wordLevels.js';

// the real EKI data of the repository (etLex A1–C1, CC BY), read once
const dir = 'src/features/worksheet-studio/didactics';
const read = (file) => JSON.parse(fs.readFileSync(`${dir}/${file}`, 'utf8'));
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const raw = Object.fromEntries(LEVELS.map((l) => [l, String(read(`levelForms.${l}.json`).forms)]));
const lex = {
  forms: Object.fromEntries(LEVELS.map((l) => [l, new Set(raw[l].split('\n'))])),
  bases: Object.fromEntries(LEVELS.map((l) => [l, prepareBase(raw[l], read(`levelBase.${l}.json`))])),
  phrasal: read('phrasalVerbs.json'),
};
const phrasal = preparePhrasal(lex.phrasal);
const unitsOf = (text) => findUnits(tokenize(text), phrasal).map((u) => u.unit.lemma);

const MARTIN = 'Minu nimi on Martin. Olen kuusteist aastat vana ja elan Tartus. Iseloomult olen üsna rahulik, uudishimulik ja kohusetundlik. Mulle meeldib ennast proovile panna, näiteks matkata või uusi asju õppida. Mind huvitab, kuidas asjad toimivad. Sõbrad ütlevad, et olen alati tasakaalus, isegi siis, kui midagi läheb valesti. Mõnikord olen siiski liiga põhjalik, natuke perfektsionist ja hajameelne. Pärast kooli sõidan bussiga koju.';

describe('multi-word verbs (ühend- ja väljendverbid)', () => {
  it('recognises the unit next to each other, separated and inflected', () => {
    expect(unitsOf('Ma saan sellega hakkama.')).toEqual(['hakkama saama']);
    expect(unitsOf('Kas sa said eile hakkama?')).toEqual(['hakkama saama']);
    expect(unitsOf('Ta paneb ennast proovile.')).toEqual(['proovile panema']);
    expect(unitsOf('Mulle meeldib ennast proovile panna.')).toEqual(['proovile panema']);
    expect(unitsOf('Ma ei saa aru.')).toEqual(['aru saama']);
    expect(unitsOf('Nad said omavahel hästi läbi.')).toEqual(['läbi saama']);
    expect(unitsOf('Me saame homme kokku.')).toEqual(['kokku saama']);
    expect(unitsOf('Sa näed täna väsinud välja.')).toEqual(['välja nägema']);
    expect(unitsOf('Ta läks ilma sõnata ära.')).toEqual(['ära minema']);
    expect(unitsOf('Me leppisime kokku, et kohtume reedel.')).toEqual(['kokku leppima']);
    expect(unitsOf('Pane see kõrva taha!')).toEqual(['kõrva taha panema']);
  });

  it('does not join words of different clauses or the negative imperative', () => {
    expect(unitsOf('Ära mine!')).toEqual([]);
    expect(unitsOf('Ära mine ära!')).toEqual(['ära minema']);
    expect(unitsOf('Ma saan raha, aga aru ei ole.')).toEqual([]);
    expect(unitsOf('Kokku oli kümme inimest.')).toEqual([]);
  });

  it('gives the unit its own level, meaning and position (one item, two parts)', () => {
    const a = analyzeText('Ma saan sellega hakkama.', lex, { level: 'A2' });
    const unit = a.items.find((x) => x.kind === 'unit');
    expect(unit).toMatchObject({ base: 'hakkama saama', level: 'B1', text: 'saan … hakkama', meaning: expect.stringMatching(/toime tulema/), verdict: 'advice' });
    expect(unit.parts.map((p) => p.text)).toEqual(['saan', 'hakkama']);
    expect(unit.parts[0].start).toBe(3);
    // the two words are not counted again on their own
    expect(a.items.filter((x) => ['saan', 'hakkama'].includes(x.text))).toHaveLength(0);
    expect(analyzeText('Ma saan aru.', lex, { level: 'A2' }).items.find((x) => x.kind === 'unit')).toMatchObject({ base: 'aru saama', level: 'A1', verdict: 'ok' });
  });
});

describe('word levels (EKI etLex)', () => {
  it('finds the level and base form of inflected words', () => {
    const a = analyzeText('Mind huvitab, kuidas asjad toimivad.', lex, { level: 'B1' });
    expect(a.items.find((x) => x.text === 'toimivad')).toMatchObject({ base: 'toimima', level: 'B2', verdict: 'above' });
    expect(a.items.find((x) => x.text === 'asjad')).toMatchObject({ base: 'asi', level: 'A1', verdict: 'ok' });
  });

  it('checks the Martin sample against the A2→B1 course (allowed A1–B1)', () => {
    const a = analyzeText(MARTIN, lex, { level: 'B1' });
    const above = a.above.map((x) => `${x.base}:${x.level}`);
    expect(above).toEqual(expect.arrayContaining(['hajameelne:C1', 'kohusetundlik:B2', 'uudishimulik:B2', 'toimima:B2']));
    expect(a.unknown.map((x) => x.base)).toContain('perfektsionist');
    // names are skipped, the unit „proovile panema” is one item
    expect(a.items.map((x) => x.text)).not.toContain('Martin');
    expect(a.items.filter((x) => x.kind === 'unit').map((x) => x.base)).toContain('proovile panema');
    expect(a.sentences.count).toBe(8);
    expect(a.verdict.vocabularyFits).toBe(false);
    expect(markRanges(a).some((r) => MARTIN.slice(r.start, r.end) === 'hajameelne')).toBe(true);
  });

  it('lets lesson words and words the teacher allowed pass', () => {
    const a = analyzeText(MARTIN, lex, { level: 'B1', free: ['hajameelne — рассеянный', 'kohusetundlik', 'perfektsionist'] });
    expect(a.above.map((x) => x.base)).not.toContain('hajameelne');
    expect(a.free.map((x) => x.base)).toEqual(expect.arrayContaining(['hajameelne', 'kohusetundlik', 'perfektsionist']));
    expect(freeWordsMatcher(['vestluskaaslane'])({ kind: 'word', text: 'vestluskaaslasega', base: 'vestluskaaslasega', level: null })).toBe(true);
    expect(freeWordsMatcher(['proovile panema'])({ kind: 'unit', text: 'proovile panna', base: 'proovile panema', level: 'B2' })).toBe(true);
  });

  it('applies the owner rules: above the ceiling is a warning, one level up on an A2 sheet only advice', () => {
    expect(levelPolicy('A2')).toMatchObject({ allowed: ['A1', 'A2'], advice: 'B1', ceiling: 'B1' });
    expect(levelPolicy('B1')).toMatchObject({ allowed: ['A1', 'A2', 'B1'], advice: null, ceiling: 'B1' });
    const a2 = analyzeText('Ta oli väga uudishimulik ja kohusetundlik õpilane, kes võttis kõike arvesse.', lex, { level: 'A2' });
    expect(a2.advice.map((x) => x.base)).toContain('arvesse võtma');
    expect(a2.above.map((x) => x.base)).toEqual(expect.arrayContaining(['uudishimulik', 'kohusetundlik']));
    // C1 has no ceiling
    expect(analyzeText(MARTIN, lex, { level: 'C1' }).above).toHaveLength(0);
  });
});

describe('text difficulty', () => {
  it('measures sentences, long words and LIX', () => {
    const tokens = tokenize('Ma elan Tartus. Mulle meeldib matkamine väga.');
    const s = sentenceStats(tokens, levelPolicy('B1'));
    expect(s).toMatchObject({ count: 2, words: 7, avg: 3.5, max: 4, fits: true });
    // 2 long words (meeldib, matkamine) of 7 → LIX 3.5 + 28.6 ≈ 32
    expect(s.lix).toBe(32);
  });
});
