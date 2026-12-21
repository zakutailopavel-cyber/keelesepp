import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { analyzeWorksheet } from '../quality.js';
import { levelRanges } from './levelRanges.js';
import LevelWordsIssue from './LevelWordsIssue.jsx';

const LEX = {
  forms: {
    A1: new Set(['olen', 'ja', 'elan', 'ma', 'saan', 'sellega', 'loe', 'teksti', 'tekst']),
    A2: new Set(['rahulik', 'hakkama']),
    B1: new Set(['üsna']),
    B2: new Set(['uudishimulik']),
    C1: new Set(['hajameelne']),
  },
  bases: {},
  phrasal: { columns: ['lemma', 'level', 'pos', 'src', 'et', 'ru', 'simpler'], units: [['hakkama saama', 'B1', 'V', 'etlex', '', '', '']], verbs: { saama: 'saan saama' } },
};
const sheet = (level, extra = {}) => ({
  meta: { level, title: 'Martin', goals: { g: 'x' }, ...extra },
  blocks: [{ id: 'r1', type: 'reading', data: { title: 'Loe', instruction: 'Loe teksti.', passage: 'Olen üsna rahulik, uudishimulik ja hajameelne. Ma saan sellega hakkama.', questions: 'Milline ta on?' } }],
});

describe('sheet-wide warning „N sõna üle kursuse taseme”', () => {
  it('lists the words above the ceiling as a warning that never blocks publishing', () => {
    const q = analyzeWorksheet(sheet('B1'), { lex: LEX });
    const issue = q.issues.find((i) => i.code === 'level-words');
    expect(issue.level).toBe('warning');
    expect(issue.words.map((w) => `${w.text}:${w.level}`)).toEqual(['uudishimulik:B2', 'hajameelne:C1']);
    expect(issue.text).toMatch(/^2 sõna üle kursuse taseme \(tase B1, lubatud A1–B1\)/);
    expect(q.errors.map((e) => e.code)).not.toContain('level-words');
    expect(q.levelWords.byBlock.r1).toHaveLength(2);
  });

  it('gives B1 words on an A2 sheet as a tip, and nothing for lesson words, allowed words, C1 or exam sheets', () => {
    const a2 = analyzeWorksheet(sheet('A2'), { lex: LEX });
    expect(a2.issues.find((i) => i.code === 'level-advice')).toMatchObject({ level: 'tip' });
    expect(a2.issues.find((i) => i.code === 'level-advice').words.map((w) => w.base)).toEqual(['üsna', 'hakkama saama']);
    const allowed = analyzeWorksheet(sheet('B1', { allowedWords: ['uudishimulik', 'hajameelne'] }), { lex: LEX });
    expect(allowed.issues.find((i) => i.code === 'level-words')).toBeUndefined();
    expect(analyzeWorksheet(sheet('C1'), { lex: LEX }).issues.find((i) => i.code === 'level-words')).toBeUndefined();
    expect(analyzeWorksheet(sheet('B1', { exam: { kind: 'e9' } }), { lex: LEX }).issues.find((i) => i.code === 'level-words')).toBeUndefined();
    expect(analyzeWorksheet(sheet('B1')).issues.find((i) => i.code === 'level-words')).toBeUndefined();
  });
});

describe('underline places on the drawn sheet', () => {
  it('finds every whole-word place in the block, not inside fields or other words', () => {
    const root = globalThis.document.createElement('div');
    root.innerHTML = '<div class="ws-page"><div data-block="r1"><p>Olen <b>uudishimulik</b> ja hajameelne. Uudishimulik!</p><p>hajameelnest</p><textarea>hajameelne</textarea></div><div data-block="x"><p>hajameelne</p></div></div>';
    const items = [{ text: 'uudishimulik', base: 'uudishimulik', level: 'B2', parts: [{ text: 'uudishimulik' }] }, { text: 'hajameelne', base: 'hajameelne', level: 'C1', parts: [{ text: 'hajameelne' }] }];
    const found = levelRanges(root, { r1: items });
    expect(found.map((x) => `${x.range.toString()}:${x.cls}`)).toEqual(['uudishimulik:b2', 'hajameelne:c1', 'Uudishimulik:b2']);
  });
});

describe('the warning in the quality list', () => {
  it('jumps to a word, opens „Täpsemalt”, leaves the picked word allowed and switches the underline', () => {
    const issue = analyzeWorksheet(sheet('B1'), { lex: LEX }).issues.find((i) => i.code === 'level-words');
    const onFocus = vi.fn(); const onOpen = vi.fn(); const onAllow = vi.fn(); const onMark = vi.fn();
    const { rerender } = render(<LevelWordsIssue issue={issue} focus={null} onFocus={onFocus} onOpen={onOpen} onAllow={onAllow} mark onMark={onMark} />);
    expect(screen.getByRole('button', { name: /Jäta see sõna lubatuks/ }).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /hajameelne/ }));
    expect(onFocus).toHaveBeenCalledWith({ base: 'hajameelne', blockId: 'r1' });
    rerender(<LevelWordsIssue issue={issue} focus={{ base: 'hajameelne', blockId: 'r1' }} onFocus={onFocus} onOpen={onOpen} onAllow={onAllow} mark onMark={onMark} />);
    fireEvent.click(screen.getByRole('button', { name: /Jäta see sõna lubatuks/ }));
    expect(onAllow).toHaveBeenCalledWith('hajameelne');
    fireEvent.click(screen.getByRole('button', { name: 'Ava „Täpsemalt”' }));
    expect(onOpen.mock.calls[0][0].base).toBe('hajameelne');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Märgi tekstis' }));
    expect(onMark).toHaveBeenCalledWith(false);
  });
});
