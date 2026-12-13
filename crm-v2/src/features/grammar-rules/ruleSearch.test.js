import { describe, expect, it } from 'vitest';
import { ownRuleRef, ownRules, ownRuleTemplate, searchEverything } from './ruleSearch.js';
import { REKTSIOON } from './catalogue.js';

describe('searchEverything', () => {
  it('finds catalogue rules by title and ending', () => {
    expect(searchEverything('osastav').rules.length).toBeGreaterThan(0);
    expect(searchEverything('-nud').rules[0].title).toMatch(/nud|minevik/i);
  });

  it('a verb opens the rule of its case with „Mis mõjutab?”', () => {
    const { verbs } = searchEverything('külastama');
    expect(verbs[0].gov).toEqual({ verb: 'külastama', question: 'mida?', case: 'osastav' });
    expect(verbs[0].rule.title.toLowerCase()).toContain('osastav');
  });

  it('every verb row of the catalogue leads to a rule', () => {
    const missing = REKTSIOON.filter((row) => !searchEverything(row.verb).verbs.some((hit) => hit.verb === row.verb));
    expect(missing.map((row) => `${row.verb} → ${row.case}`)).toEqual([]);
  });

  it('searches the teacher’s own rules too, all words', () => {
    const own = [{ templateId: 't1', title: 'Kellaajad', text: 'kell kolm = 15.00' }, { templateId: 't2', title: 'Mina ja sina', text: 'ma — sa' }];
    expect(searchEverything('kell kolm', { own }).own.map((item) => item.templateId)).toEqual(['t1']);
    expect(searchEverything('', { own }).own).toHaveLength(2);
    expect(searchEverything('', { own }).verbs).toEqual([]);
  });
});

describe('Minu reeglid', () => {
  it('a rule is saved as a „Märka!” block template', () => {
    expect(ownRuleTemplate({ title: '  Kellaajad ', text: 'kell kolm\nkell pool neli' })).toEqual({
      title: 'Kellaajad', block: { type: 'notice', data: { title: 'Kellaajad', lines: 'kell kolm\nkell pool neli', ownRule: true } },
    });
    expect(() => ownRuleTemplate({ title: '', text: 'x' })).toThrow(/pealkiri/);
    expect(() => ownRuleTemplate({ title: 'x', text: ' ' })).toThrow(/lahti/);
  });

  it('lists only one’s own rule templates, not other blocks or colleagues’ rules', () => {
    const list = [
      { id: 'a', ownerUid: 'u1', title: 'Kellaajad', block: { type: 'notice', data: { title: 'Kellaajad', lines: 'kell kolm', ownRule: true } } },
      { id: 'b', ownerUid: 'u1', title: 'Märka', block: { type: 'notice', data: { title: 'Märka!', lines: 'x' } } },
      { id: 'c', ownerUid: 'u2', title: 'Teise oma', block: { type: 'notice', data: { title: 'T', lines: 'y', ownRule: true } } },
      { id: 'd', ownerUid: 'u1', title: 'Lünk', block: { type: 'gaps', data: {} } },
    ];
    expect(ownRules(list, 'u1')).toEqual([{ templateId: 'a', title: 'Kellaajad', text: 'kell kolm' }]);
    expect(ownRuleRef(ownRules(list, 'u1')[0])).toEqual({ id: 'oma', title: 'Kellaajad', text: 'kell kolm' });
  });
});
