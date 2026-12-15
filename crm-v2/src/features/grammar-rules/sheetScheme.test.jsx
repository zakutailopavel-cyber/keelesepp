/* global process */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { autoSchemeRule, schemeRuleForNotice, sheetLevel } from './sheetScheme.js';
import { BLOCKS } from '../worksheet-studio/engine/registry.js';
import Sheet from '../worksheet-studio/engine/Sheet.jsx';
import { COURSE_MODULES, buildCourseSheet } from '../worksheet-generator/admin/course/registry.js';

const id = (data, level) => schemeRuleForNotice(data, { level })?.id || null;

describe('the scheme of a rule box (sheetScheme.js)', () => {
  it('reads the sheet level', () => {
    expect(sheetLevel('B1-')).toBe('B1');
    expect(sheetLevel('A2+')).toBe('A2');
    expect(sheetLevel('')).toBe('');
    expect(sheetLevel('English B1+')).toBeNull();
    expect(sheetLevel('9. klass emakeel')).toBeNull();
  });

  it('finds the rule a title names', () => {
    expect(id({ title: 'Jaam 3 · Märka: tingiv kõneviis teeb palve pehmeks' }, 'B1')).toBe('tingiv-koneviis');
    expect(id({ title: 'Märka: kelle? — omastav' }, 'A2')).toBe('omastav');
    expect(id({ title: 'Märka: käskiv kõneviis' }, 'A2')).toBe('kaskiv-koneviis');
    expect(id({ title: 'Märka: eitus minevikus' }, 'A2')).toBe('eitus-minevikus');
  });

  it('finds the rule by the forms of a title', () => {
    expect(id({ title: 'Märka: kus? kuhu? kust?' }, 'A2')).toBe('kohakaanded');
    expect(id({ title: 'Märka: pean ootama, võin oodata' }, 'A2')).toBe('modaalverbid');
    expect(id({ title: 'Jaam 3 · Märka: kes tegi? — tehti, söödi' }, 'B1+')).toBe('umbisikuline');
    // a modal word in the middle of another topic is no modal rule
    expect(id({ title: 'Jaam 3 · Märka: kuigi kiri peab olema lühike, ei tohi …' }, 'B2-')).toBeNull();
  });

  it('picks the rule of the sheet level', () => {
    expect(id({ title: 'Märka: tegumood ja vastutus.' }, 'C1')).toBe('isikuline-umbisikuline');
    expect(id({ title: 'Märka: umbisikuline tegumood' }, 'B2')).toBe('umbisikuline');
    expect(id({ title: 'Märka: kuidas võrrelda täpselt?' }, 'B2-')).toBe('vordlemine');
    expect(id({ title: 'Märka: odavam kui …' }, 'A2')).toBe('vordlusaste');
    // a rule two levels away is not offered
    expect(id({ title: 'Märka: nominalisatsioon' }, 'A2')).toBeNull();
    expect(id({ title: 'Märka: nominalisatsioon' }, 'C1')).toBe('nominalisatsioon');
  });

  it('reads a line that starts with the term, not a term inside an example', () => {
    expect(id({ title: 'Märka: mida ja mida teha?', lines: 'Mida? → osastav: Ma joon **kohvi**.' }, 'A2')).toBe('osastav-kogused');
    expect(id({ title: 'Meeldetuletus.', lines: 'Näited\nTäisminevik = **olema + -nud**: ma olen käinud' }, 'B1')).toBe('taisminevik');
    expect(id({ title: 'Märka: mul on … / mul ei ole …', lines: 'Mul on **üks vend**. Mul on **kaks venda**. (2, 3, 4 … + osastav)' }, 'A2')).toBeNull();
  });

  it('shows nothing for a box that is no rule, another subject, or no match', () => {
    expect(id({ title: 'Vaata pilti', lines: 'Mida? → osastav' }, 'A2')).toBeNull();
    expect(id({ title: 'Õpetajale: tingiv kõneviis' }, 'B1')).toBeNull();
    expect(id({ title: 'Notice: tingiv' }, 'English B1')).toBeNull();
    expect(id({ title: 'Märka: sina või teie?' }, 'A2')).toBeNull();
    expect(id(null, 'A2')).toBeNull();
  });

  it('obeys the teacher: hidden, or a rule chosen by hand', () => {
    const data = { title: 'Märka: tingiv kõneviis' };
    expect(id({ ...data, schemeOff: true }, 'B1')).toBeNull();
    expect(id({ ...data, schemeRule: 'lihtminevik' }, 'B1')).toBe('lihtminevik');
    expect(id({ title: 'Märka: sina või teie?', schemeRule: 'asesonad' }, 'A2')).toBe('asesonad');
    expect(id({ ...data, schemeRule: 'no-such-rule' }, 'B1')).toBeNull();
    expect(autoSchemeRule({ ...data, schemeOff: true }, { level: 'B1' })?.id).toBe('tingiv-koneviis');
  });

  it('gives the course sheets their schemes, and every scheme file exists', () => {
    let boxes = 0;
    const sheets = new Set();
    const rules = new Set();
    for (const mod of COURSE_MODULES) {
      for (const lessonId of Object.keys(mod.LESSONS || {})) {
        for (const phase of ['discover', 'practice', 'transfer']) {
          if (!mod.LESSONS[lessonId][phase]) continue;
          const doc = buildCourseSheet(mod, lessonId, phase);
          for (const block of doc.blocks) {
            if (block.type !== 'notice') continue;
            const rule = schemeRuleForNotice(block.data, { level: doc.meta.level });
            if (!rule) continue;
            boxes += 1;
            sheets.add(doc.id);
            rules.add(rule);
          }
        }
      }
    }
    // 2026-12-14: 183 boxes on 179 sheets, 49 rules; a fall means the matching or the course titles changed
    expect(boxes).toBeGreaterThanOrEqual(170);
    expect(sheets.size).toBeGreaterThanOrEqual(165);
    expect(rules.size).toBeGreaterThanOrEqual(45);
    for (const rule of rules) {
      expect(existsSync(resolve(process.cwd(), 'public', rule.scheme.slice(1))), rule.scheme).toBe(true);
    }
  });
});

describe('the „Skeem” card on the sheet', () => {
  const notice = (data = {}) => ({ id: 'n1', type: 'notice', width: 'full', tone: 'white', data: { title: 'Märka: tingiv kõneviis', lines: 'Kas te **saaksite** aidata?', ...data } });
  const doc = (block, level = 'B1') => ({ schema: 'keelesepp.worksheet/2', id: 'ws_test', meta: { title: 'Test', level }, blocks: [block] });

  it('shows the scheme by the rule box and opens it large on a tap', () => {
    const { container } = render(<Sheet doc={doc(notice())} mode="interactive" flow />);
    const button = screen.getByRole('button', { name: 'Ava skeem suurelt: Tingiv kõneviis: -ks-' });
    expect(button.querySelector('img').getAttribute('src')).toBe('/grammar-schemes/tingiv-koneviis.png');
    expect(container.querySelector('.ws-notice.has-scheme')).not.toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'Skeem: Tingiv kõneviis: -ks-' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sulge skeem' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the box as it was when there is no scheme or the teacher hid it', () => {
    const plain = render(<Sheet doc={doc(notice({ title: 'Märka: sina või teie?' }))} mode="interactive" flow />);
    expect(plain.container.querySelector('.ws-scheme')).toBeNull();
    expect(plain.container.querySelector('.ws-notice.has-scheme')).toBeNull();
    plain.unmount();
    const hidden = render(<Sheet doc={doc(notice({ schemeOff: true }))} mode="interactive" flow />);
    expect(hidden.container.querySelector('.ws-scheme')).toBeNull();
  });

  it('prints a small picture without a button', () => {
    const View = BLOCKS.notice.View;
    const { container } = render(<View data={notice().data} ctx={{ level: 'B1', print: true }} />);
    expect(container.querySelector('figure.ws-scheme.is-print img')).not.toBeNull();
    expect(container.querySelector('button')).toBeNull();
    expect(container.textContent).not.toContain('Puuduta');
  });

  it('lets the teacher hide the scheme or choose another in the editor', () => {
    const Editor = BLOCKS.notice.Editor;
    const patches = [];
    render(<Editor data={notice().data} set={(patch) => patches.push(patch)} meta={{ level: 'B1' }} />);
    const select = screen.getByLabelText('Skeem');
    expect(select.value).toBe('');
    expect(select.options[0].textContent).toBe('Automaatne: Tingiv kõneviis: -ks-');
    fireEvent.change(select, { target: { value: 'off' } });
    fireEvent.change(select, { target: { value: 'lihtminevik' } });
    fireEvent.change(select, { target: { value: '' } });
    expect(patches).toEqual([{ schemeOff: true, schemeRule: '' }, { schemeOff: false, schemeRule: 'lihtminevik' }, { schemeOff: false, schemeRule: '' }]);
  });
});
