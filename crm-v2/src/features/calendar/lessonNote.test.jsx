import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import LessonNoteField from './LessonNoteField.jsx';
import LessonNoteHost, { askLessonNote } from './LessonNoteHost.jsx';
import { LESSON_NOTE_HINT, LESSON_NOTE_STARTERS, addNoteStarter, isLessonNoteReady, lessonNoteProblem, noteRequiredFor } from './lessonNote.js';

describe('the teacher note of a held lesson (owner 2026-12-13)', () => {
  it('needs one sentence: at least 15 characters, not only blanks or bare starters', () => {
    expect(isLessonNoteReady('')).toBe(false);
    expect(isLessonNoteReady('                    ')).toBe(false);
    expect(isLessonNoteReady('Tegime asju.')).toBe(false);
    expect(isLessonNoteReady('Tegime: \nKodus harjuta: \nHästi läks: ')).toBe(false);
    expect(isLessonNoteReady('Tegime: partitiiv ja lugemine.')).toBe(true);
    expect(isLessonNoteReady('Harjutasime partitiivi.')).toBe(true);
    expect(lessonNoteProblem('Harjutasime partitiivi.')).toBe('');
    expect(lessonNoteProblem('')).toContain(LESSON_NOTE_HINT);
  });

  it('only „Toimunud” asks for it; a starter goes on its own line', () => {
    expect(noteRequiredFor('Toimunud')).toBe(true);
    expect(['Puudus_p', 'Puudus_eta', 'Tühistatud'].some(noteRequiredFor)).toBe(false);
    expect(addNoteStarter('', 'Tegime: ')).toBe('Tegime: ');
    expect(addNoteStarter('Tegime: partitiiv  ', 'Kodus harjuta: ')).toBe('Tegime: partitiiv\nKodus harjuta: ');
    expect(LESSON_NOTE_STARTERS.length).toBeGreaterThanOrEqual(3);
  });

  it('the field: starters add the start of a sentence, the hint turns into the error after a try', () => {
    const onChange = vi.fn();
    const { rerender } = render(<LessonNoteField value="" onChange={onChange} />);
    expect(screen.getByText(LESSON_NOTE_HINT)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Kodus harjuta: …' }));
    expect(onChange).toHaveBeenCalledWith('Kodus harjuta: ');
    rerender(<LessonNoteField value="lühike" onChange={onChange} showError />);
    expect(screen.getByRole('alert')).toHaveTextContent('Märkus on kohustuslik.');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('the quick-mark dialog: the cursor in the field, „Salvesta · Toimus” only with the note, „Loobu” = null', async () => {
    render(<LessonNoteHost />);
    let answer;
    askLessonNote({ studentName: 'Mari Tamm', occurrenceDate: '2026-12-10', time: '15:00' }).then((value) => { answer = value; });
    const field = await screen.findByRole('textbox');
    await waitFor(() => expect(field).toHaveFocus());
    expect(screen.getByText('Mari Tamm')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Märkus on kohustuslik.');
    fireEvent.change(field, { target: { value: 'Tegime: partitiiv ja lugemine.' } });
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    await waitFor(() => expect(answer).toBe('Tegime: partitiiv ja lugemine.'));
    let cancelled = 'x';
    askLessonNote({ studentName: 'Jaan Kask' }).then((value) => { cancelled = value; });
    fireEvent.click(await screen.findByRole('button', { name: 'Loobu' }));
    await waitFor(() => expect(cancelled).toBeNull());
  });
});
