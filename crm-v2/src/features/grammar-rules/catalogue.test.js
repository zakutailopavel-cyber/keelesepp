/* global process */
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { CASES, GRAMMAR_RULES, GRAMMAR_TOPIC_RULES, REKTSIOON } from './catalogue.js';
import { GRAMMAR_INDEX } from '../library/grammarIndex.js';
import { OWN_RULE_ID, resolveRule, ruleById, ruleForTopic, searchRules, suggestVerbs } from './rules.js';

const PUBLIC = resolve(process.cwd(), 'public');
const LEVELS = ['A2', 'B1', 'B2', 'C1', 'kool'];

describe('grammar rule catalogue', () => {
  it('has unique kebab ids, Estonian titles, known levels and 2–5 lines of text', () => {
    const ids = GRAMMAR_RULES.map((rule) => rule.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(GRAMMAR_RULES.length).toBeGreaterThanOrEqual(55);
    expect(ids).not.toContain(OWN_RULE_ID);
    for (const rule of GRAMMAR_RULES) {
      expect(rule.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(rule.title.trim()).toBe(rule.title);
      expect(rule.title.length).toBeGreaterThan(3);
      expect(rule.levels.length).toBeGreaterThan(0);
      rule.levels.forEach((level) => expect(LEVELS).toContain(level));
      expect(rule.keywords.length).toBeGreaterThan(0);
      const lines = rule.text.split('\n');
      expect(lines.length, rule.id).toBeGreaterThanOrEqual(2);
      expect(lines.length, rule.id).toBeLessThanOrEqual(5);
      lines.forEach((line) => expect(line.trim().length, rule.id).toBeGreaterThan(5));
    }
  });

  it('maps every grammarIndex topic to a rule, and every mapping is a real topic', () => {
    const keys = Object.entries(GRAMMAR_INDEX).flatMap(([level, topics]) => topics.map(({ topic }) => `${level}:${topic}`));
    for (const key of keys) expect(ruleById(GRAMMAR_TOPIC_RULES[key]), key).not.toBeNull();
    expect(Object.keys(GRAMMAR_TOPIC_RULES).sort()).toEqual([...keys].sort());
    expect(ruleForTopic('B1', 'Genitiiv: kelle? kelle oma?').id).toBe('omastav');
    expect(ruleForTopic('A2', 'Omastav: kelle? kelle oma?').id).toBe('omastav'); // a true duplicate: one rule
  });

  it('covers the school grammar of grades 7–9', () => {
    ['mitmuse-omastav', 'mitmuse-osastav', 'kohanimed', 'neliteist-kaanet', 'sihitis', 'ma-da-tegevusnimi', 'umbisikuline', 'kesksonad', 'liitlause-koma', 'uhildumine']
      .forEach((id) => expect(ruleById(id)?.levels, id).toContain('kool'));
  });

  it('every scheme is a PNG in public/grammar-schemes (≤ 250 KB)', () => {
    const schemes = GRAMMAR_RULES.filter((rule) => rule.scheme);
    expect(schemes.length).toBeGreaterThanOrEqual(4);
    for (const rule of schemes) {
      expect(rule.scheme).toMatch(/^\/grammar-schemes\/[a-z0-9-]+\.png$/);
      const file = resolve(PUBLIC, `.${rule.scheme}`);
      expect(existsSync(file), rule.scheme).toBe(true);
      expect(statSync(file).size).toBeLessThanOrEqual(250 * 1024);
    }
    // batch 6 (2026-12-08): every catalogue rule has its scheme; a new rule needs one too (docs/grammar-schemes/README.md)
    expect(GRAMMAR_RULES.filter((rule) => !rule.scheme).map((rule) => rule.id)).toEqual([]);
    expect(ruleById('mitmuse-omastav').scheme).toBe('/grammar-schemes/mitmuse-omastav.png');
    expect(ruleById('taisminevik').scheme).toBe('/grammar-schemes/taisminevik.png');
    expect(ruleById('lihtminevik').scheme).toBe('/grammar-schemes/lihtminevik.png');
    expect(ruleById('kohakaanded').scheme).toBe('/grammar-schemes/kohakaanded.png');
  });

  it('REKTSIOON: ≥ 60 verbs (ma-tegevusnimi) with a question and a known case, no duplicate rows', () => {
    const cases = CASES.map((entry) => entry.case);
    expect(new Set(REKTSIOON.map((row) => row.verb)).size).toBeGreaterThanOrEqual(60);
    const seen = new Set();
    for (const row of REKTSIOON) {
      expect(row.verb).toMatch(/ma$/);
      expect(row.question).toMatch(/\?$/);
      expect(cases).toContain(row.case);
      expect(row.example.length).toBeGreaterThan(3);
      const key = `${row.verb}|${row.question}`;
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
    expect(REKTSIOON).toContainEqual(expect.objectContaining({ verb: 'külastama', question: 'mida?', case: 'osastav' }));
    expect(REKTSIOON).toContainEqual(expect.objectContaining({ verb: 'huvituma', question: 'millest?', case: 'seestütlev' }));
  });
});

describe('rule search and look-ups', () => {
  it('finds rules by title, keyword, ending and level', () => {
    expect(searchRules('mitmuse omastav')[0].id).toBe('mitmuse-omastav');
    expect(searchRules('-nud').map((rule) => rule.id)).toEqual(expect.arrayContaining(['taisminevik', 'kesksonad']));
    expect(searchRules('nud').map((rule) => rule.id)).toEqual(searchRules('-nud').map((rule) => rule.id));
    expect(searchRules('-takse')[0].id).toBe('umbisikuline');
    expect(searchRules('rektsioon')[0].id).toBe('rektsioon');
    expect(searchRules('C1').every((rule) => rule.levels.includes('C1') || /c1/i.test(rule.title + rule.keywords.join(' ') + rule.text))).toBe(true);
    expect(searchRules('')).toHaveLength(GRAMMAR_RULES.length);
    expect(searchRules('qqqzzz')).toEqual([]);
  });

  it('resolves stored refs: catalogue, own rule, a rule gone from the catalogue', () => {
    expect(resolveRule({ id: 'lihtminevik', title: 'vana' }).title).toBe('Lihtminevik');
    expect(resolveRule({ id: OWN_RULE_ID, title: 'Minu', text: 'a\nb', image: 'https://x/y.png' })).toMatchObject({ own: true, title: 'Minu', scheme: 'https://x/y.png' });
    expect(resolveRule({ id: 'kadunud-reegel', title: 'Vana reegel' })).toMatchObject({ title: 'Vana reegel', text: '', scheme: null });
    expect(resolveRule(null)).toBeNull();
  });

  it('suggests verbs by their start first', () => {
    const rows = suggestVerbs('rää');
    expect(rows.map((row) => row.question)).toEqual(expect.arrayContaining(['kellega?', 'millest?']));
    expect(suggestVerbs('')).toEqual([]);
    expect(suggestVerbs('ma', 50).length).toBeGreaterThan(8);
  });
});
