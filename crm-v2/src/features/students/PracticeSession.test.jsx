import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { weekOf } from '../practice/progress.js';
import { DayFinale, SessionShell } from './PracticeSession.jsx';

const pet = { kind: 'siil', name: 'Okki' };
const thanks = { text: 'Aitäh! Kõht on täis.', hint: 'Спасибо!', lang: 'et' };

describe('SessionShell — the day practice on the whole screen (owner 2026-11-28, mockup 3)', () => {
  it('one top bar: pause, the day progress, today XP; „N õiget järjest” from two; Esc pauses; the page does not scroll', () => {
    const onClose = vi.fn();
    const { rerender, unmount } = render(<SessionShell label="Harjuta: Sõnad" progress={0.42} xp={7} run={1} onClose={onClose}><p>kaart</p></SessionShell>);
    const box = screen.getByRole('dialog', { name: 'Harjuta: Sõnad' });
    expect(within(box).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    expect(within(box).getByLabelText('Täna 7 XP')).toBeInTheDocument();
    expect(within(box).queryByText(/õiget järjest/)).toBeNull();
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<SessionShell label="Harjuta: Sõnad" progress={0.5} xp={8} run={3} onClose={onClose}><p>kaart</p></SessionShell>);
    expect(within(box).getByText(/3 õiget järjest/)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(within(box).getByRole('button', { name: 'Paus' }));
    expect(onClose).toHaveBeenCalledTimes(2);
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('wide screen (owner 2026-12-01): the pet with the steps left and the day plan beside the card', () => {
    const steps = [{ key: 'words', label: 'Sõnad', state: 'done' }, { key: 'sentences', label: 'Laused', state: 'todo' }, { key: 'course', label: 'Kursus', state: 'todo' }];
    const { container, unmount } = render(<SessionShell label="Harjuta: Laused" pet={pet} steps={steps} current="sentences" onClose={() => {}}><p>kaart</p></SessionShell>);
    const box = screen.getByRole('dialog', { name: 'Harjuta: Laused' });
    expect(within(box).getByText('Tubli! Veel 2 sammu.')).toBeInTheDocument();
    const plan = within(box).getByRole('complementary', { name: 'Täna' });
    expect(within(plan).getAllByRole('listitem').map((li) => li.className)).toEqual(['is-done', 'is-now', '']);
    expect(document.body.querySelector('.hs__stage.has-rails .hs__main')).toHaveTextContent('kaart');
    unmount();
    expect(container).toBeEmptyDOMElement();
  });
});

describe('DayFinale — „Täna on tehtud!” (mockup 4)', () => {
  const week = weekOf(['2026-11-23', '2026-11-28'], '2026-11-28');
  it('three numbers, the week with the new tick, the fed pet, tomorrow, and the reminder file', () => {
    const download = vi.fn();
    const onDone = vi.fn();
    render(<DayFinale pet={pet} stats={{ xp: 12, streak: 4, accuracy: 83, words: 7, sentences: 1 }} week={week} thanks={thanks}
      reward={{ name: 'Müts', pct: 60, ready: false }} tomorrow={5} onDone={onDone} download={download} />);
    const box = screen.getByRole('dialog', { name: 'Täna on tehtud' });
    expect(within(box).getByText('7 sõna ja 1 lause')).toBeInTheDocument();
    expect(within(box).getByText('+12')).toBeInTheDocument();
    expect(within(box).getByText('4')).toBeInTheDocument();
    expect(within(box).getByText('83 %')).toBeInTheDocument();
    expect(within(box).getByText('Nädala eesmärk: 2 / 5 päeva · veel 3 päeva')).toBeInTheDocument();
    expect(within(box).getByRole('meter', { name: 'Kõht' })).toHaveAttribute('aria-valuenow', '100');
    expect(within(box).getByRole('meter', { name: /Müts/ })).toHaveAttribute('aria-valuenow', '60');
    expect(within(box).getByText(/5 sõna tuleb kordamisele/)).toBeInTheDocument();
    fireEvent.click(within(box).getByRole('button', { name: /Tuleta meelde iga päev kell 19:00/ }));
    expect(download).toHaveBeenCalledWith(expect.stringMatching(/\.ics$/), expect.stringContaining('BEGIN:VCALENDAR'));
    expect(within(box).getByRole('status')).toHaveTextContent('Meeldetuletus on alla laaditud');
    fireEvent.click(within(box).getByRole('button', { name: 'Valmis' }));
    expect(onDone).toHaveBeenCalled();
  });

  it('nothing answered in this visit: a tick instead of a %; no pet → no pet card; the staff preview offers no reminder', () => {
    render(<DayFinale pet={null} stats={{ xp: 0, streak: 0, accuracy: null, words: 0, sentences: 0 }} week={week} thanks={thanks} readOnly onDone={() => {}} />);
    const box = screen.getByRole('dialog', { name: 'Täna on tehtud' });
    expect(within(box).getByText('tehtud')).toBeInTheDocument();
    expect(within(box).queryByRole('meter', { name: 'Kõht' })).toBeNull();
    expect(within(box).queryByRole('button', { name: /Tuleta meelde/ })).toBeNull();
    expect(within(box).getByText(/uus lühike harjutus ootab/)).toBeInTheDocument();
  });
});
