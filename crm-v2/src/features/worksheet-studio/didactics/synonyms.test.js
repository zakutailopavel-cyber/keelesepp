import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeParadigm, inflectLike, prepareSynonyms, simplerSynonyms } from './synonyms.js';
import { levelPolicy } from './wordLevels.js';

// the real file of the repository (Eesti Wordnet 2.7.0, CC BY-SA 4.0; built by tools/lexicon/build_synonyms.py)
const dir = 'src/features/worksheet-studio/didactics/synonyms';
const json = JSON.parse(fs.readFileSync(`${dir}/synonyms.json`, 'utf8'));
const data = prepareSynonyms(json);
const word = (text, base, level) => ({ kind: 'word', text, base, level });
const words = (list) => list.map((x) => `${x.form}/${x.level}${x.near ? '~' : ''}${x.sure ? '' : '?'}`);

describe('synonyms file (Eesti Wordnet)', () => {
  it('carries its source and the share-alike licence, and stays small', () => {
    expect(json.license).toBe('CC BY-SA 4.0');
    expect(json.source).toMatch(/Eesti Wordnet.*2\.7\.0.*CC BY-SA 4\.0/);
    expect(fs.readFileSync(`${dir}/LICENSE.md`, 'utf8')).toMatch(/CC BY-SA 4\.0/);
    expect(fs.statSync(`${dir}/synonyms.json`).size).toBeLessThan(1_200_000);
    expect(data.byLemma.size).toBeGreaterThan(2500);
  });

  it('every synonym is a single word, simpler than its word and of the same part of speech', () => {
    const rank = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
    for (const row of data.rows.filter((r) => r.synonyms)) {
      for (const token of row.synonyms.split(',')) {
        const syn = data.rows[parseInt(token, 10)];
        expect(syn.lemma).not.toMatch(/\s/);
        expect(rank[syn.level]).toBeLessThan(rank[row.level]);
        expect(syn.pos).toBe(row.pos);
      }
    }
  });
});

describe('simpler synonyms for the panel', () => {
  const B1 = levelPolicy('B1');
  it('the Martin sample on a B1 sheet: only candidates at or below B1, at most three', () => {
    expect(words(simplerSynonyms(word('hajameelne', 'hajameelne', 'C1'), data, B1))).toEqual(['segane/B1~', 'unine/B1~', 'väsinud/B1~']);
    // a C1 sheet has no ceiling: the B2 synonym „uimane” (EstWN sense 2) comes first there
    expect(words(simplerSynonyms(word('hajameelne', 'hajameelne', 'C1'), data, levelPolicy('C1')))).toContain('uimane/B2');
    // EstWN knows only „uuriv” (not in etLex) and „kohusetruu” (B2, not simpler): no candidate rather than a guess
    expect(simplerSynonyms(word('uudishimulik', 'uudishimulik', 'B2'), data, B1)).toEqual([]);
    expect(simplerSynonyms(word('kohusetundlik', 'kohusetundlik', 'B2'), data, B1)).toEqual([]);
  });

  it('puts the synonym in the form of the word in the text', () => {
    const A2 = levelPolicy('A2');
    expect(words(simplerSynonyms(word('hoolikat', 'hoolikas', 'B2'), data, A2)).slice(0, 2)).toEqual(['ettevaatlikku/A2', 'puhast/A1']);
    expect(words(simplerSynonyms(word('hajameelsetele', 'hajameelne', 'C1'), data, B1))[2]).toBe('väsinutele/B1~');
    expect(words(simplerSynonyms(word('omandas', 'omandama', 'B1'), data, A2))).toEqual(['õppis/A1', 'sai/A1']);
    expect(words(simplerSynonyms(word('soostus', 'soostuma', 'C1'), data, B1))).toEqual(['leppis/A2', 'nõustus/B1']);
    expect(words(simplerSynonyms(word('vapustust', 'vapustus', 'B2'), data, B1))).toEqual(['šokki/B1']);
  });

  it('gives nothing for unknown words, multi-word units and without data', () => {
    expect(simplerSynonyms(word('hajevil', 'hajevil', null), data, B1)).toEqual([]);
    expect(simplerSynonyms({ kind: 'unit', text: 'saan hakkama', base: 'hakkama saama', level: 'B1' }, data, B1)).toEqual([]);
    expect(simplerSynonyms(word('hajameelne', 'hajameelne', 'C1'), null, B1)).toEqual([]);
  });
});

describe('forms', () => {
  const src = { lemma: 'kiire', paradigm: '0,0,0t,1esse/0sse,0s', synonyms: '1' };
  const syn = { lemma: 'ruttu', paradigm: '0,0,0t,0sse,0s' };
  it('decodes a paradigm against its lemma', () => {
    expect(decodeParadigm('kiire', src.paradigm)).toEqual([['kiire'], ['kiire'], ['kiiret'], ['kiiresse', 'kiiresse'], ['kiires']]);
    expect(decodeParadigm('x', '=abc,')).toEqual([['abc'], []]);
    expect(decodeParadigm('x', '')).toEqual([]);
  });
  it('is sure only when every matching slot gives one form; otherwise the base form, marked', () => {
    expect(inflectLike('kiiret', src, syn)).toEqual({ form: 'ruttut', sure: true });
    expect(inflectLike('Kiire', src, syn)).toEqual({ form: 'ruttu', sure: true });
    expect(inflectLike('kiirem', src, syn)).toEqual({ form: 'ruttu', sure: false });
    // the same form in two slots that give the synonym different forms: the first one, not sure
    const two = { lemma: 'aa', paradigm: '0,0b' };
    expect(inflectLike('aab', { lemma: 'aa', paradigm: '0b,0b' }, { lemma: 'cc', paradigm: '0x,0y' })).toEqual({ form: 'ccx', sure: false });
    expect(inflectLike('aab', two, { lemma: 'cc', paradigm: '0,0d' })).toEqual({ form: 'ccd', sure: true });
  });
});
