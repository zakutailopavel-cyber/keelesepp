import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RecordingText } from './TranscriptView.jsx';
import { fictionalProfile } from '../../test/tunniLab/speechProfileFixture.js';

// fictional learner Mari Tamm; the service is never called in these renders
const recording = (profile) => ({
  id: 'r1', studentId: 's1', status: 'done', startedAt: '2026-12-05T15:00:00Z', title: 'Nädalavahetus', segments: [{}],
  transcript: [{ speaker: 'teacher', startMs: 0, endMs: 2000, text: 'Mida sa laupäeval tegid?' }, { speaker: 'student', startMs: 2000, endMs: 6000, text: 'Laupäeval me sõitsime Tartu.' }],
  analysis: { errors: [], ...(profile ? { profile } : {}) },
});
const show = (rec, isAdmin) => render(<MemoryRouter><RecordingText recording={rec} history={[rec]} studentName="Mari Tamm" studentId="s1" isAdmin={isAdmin} reviewService={{}} /></MemoryRouter>);

describe('„Kuidas õpilane räägib” in the „Tunni analüüs” window', () => {
  it('admin sees the block with the map, own sentences and tiles', () => {
    show(recording(fictionalProfile()), true);
    const block = screen.getByRole('region', { name: 'Kuidas Mari räägib' });
    expect(block).toHaveTextContent('Kasutab ise');
    expect(block).toHaveTextContent('Kasutab, aga vigadega');
    expect(block).toHaveTextContent('Väldib');
    expect(block).toHaveTextContent('Kõige rohkem kordub sõnajärg (V2): 16 korda');
    expect(block).toHaveTextContent('Laupäeval me sõitsime Tartu.');
    expect(block).toHaveTextContent('6,2 sõna');
    expect(block).toHaveTextContent('8 / 14');
    // the first lesson with a profile has nothing to compare with
    expect(block).not.toHaveTextContent(/Viimased \d tundi/);
  });

  it('a teacher (not admin) does not see it during the pilot', () => {
    show(recording(fictionalProfile()), false);
    expect(screen.queryByRole('region', { name: /Kuidas .* räägib/ })).toBeNull();
  });

  it('an older lesson without a profile shows no block, not an empty box', () => {
    const { container } = show(recording(null), true);
    expect(screen.queryByRole('region', { name: /Kuidas .* räägib/ })).toBeNull();
    expect(container.querySelector('.speech-profile')).toBeNull();
  });
});
