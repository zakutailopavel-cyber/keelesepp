import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LangTag } from './TranscriptView.jsx';
import { studentLanguageTime } from './transcriptLanguage.js';

// Kakskeelne tuvastus (2026-12-21): the student's speaking time per language and the line's language chip
describe('transcript languages', () => {
  it('counts the student\'s speaking time in the learned language, a mixed line not twice', () => {
    const t = studentLanguageTime([
      { speaker: 'student', startMs: 0, endMs: 3000, text: 'Ma lähen koju.', lang: 'et' },
      { speaker: 'student', startMs: 4000, endMs: 5000, text: 'Подождите.', lang: 'ru' },
      { speaker: 'student', startMs: 4001, endMs: 5000, text: 'koju', lang: 'et', mixed: true },
      { speaker: 'teacher', startMs: 0, endMs: 9000, text: 'Tere!', lang: 'et' },
    ], 'et');
    expect(t).toEqual({ inLang: 3000, all: 4000, share: 75, known: true });
    expect(studentLanguageTime([{ speaker: 'student', startMs: 0, endMs: 1000, text: 'vana rida' }]).known).toBe(false);
  });

  it('shows RU as a chip of another language, ET? for a doubtful line, nothing for an old line', () => {
    const { container, rerender } = render(<LangTag line={{ lang: 'ru', text: 'Да' }} learned="et" />);
    expect(screen.getByText('RU').className).toContain('is-other');
    rerender(<LangTag line={{ lang: 'et', text: 'Jah' }} learned="et" />);
    expect(screen.getByText('ET').className).not.toContain('is-other');
    rerender(<LangTag line={{ lang: 'et', langUnsure: true, langP: 0.6, text: 'Ma mõtlen' }} learned="et" />);
    expect(screen.getByText('ET?').className).toContain('is-doubt');
    rerender(<LangTag line={{ text: 'vana' }} learned="et" />);
    expect(container.textContent).toBe('');
  });
});
