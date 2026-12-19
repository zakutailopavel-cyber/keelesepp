import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FluencyCard } from './FluencyBlock.jsx';
import { fluencyView } from './fluencyView.js';

const NOW = Date.parse('2026-12-31T12:00:00Z');
const rec = (id, day, f) => ({ id, startedAt: `${day}T10:00:00Z`, analysis: { parts: [id], profile: { fluency: { version: 1, speechSec: 90, syllables: 300, runs: 40, judged: 40, timedLines: 5, ...f } } } });
const P = { artRate: 2.5, mlr: 3, midPer100: 9, efc: 50 };
const N = { artRate: 3.2, mlr: 4, midPer100: 6, efc: 62, clauses: 50 };
const recordings = [rec('a', '2026-11-20', P), rec('a2', '2026-11-24', P), rec('b', '2026-12-20', N), rec('b2', '2026-12-22', N)];

describe('FluencyCard', () => {
  it('teacher: plain words and arrows, no numbers', () => {
    render(<FluencyCard view={fluencyView(recordings, { now: NOW, level: 'B1' })} />);
    expect(screen.getByText('Kõne sujuvus')).toBeTruthy();
    expect(screen.getByText('muutus: räägib kiiremini')).toBeTruthy();
    expect(screen.getByText('muutus: peatub harvem')).toBeTruthy();
    expect(screen.getByText(/hinnatud 80 osalauset 100-st/)).toBeTruthy();
    expect(screen.queryByText(/silpi\/s/)).toBeNull();
    expect(screen.queryByText(/Tehnilised/)).toBeNull();
    expect(screen.queryByText(/A1–A2/)).toBeNull();
  });

  it('admin: the numbers and the technical toggle; A2 gets the warning', () => {
    render(<FluencyCard view={fluencyView(recordings, { now: NOW, level: 'A2' })} isAdmin />);
    expect(screen.getByText(/3,2 silpi\/s/)).toBeTruthy();
    expect(screen.getByText('Tehnilised näitajad (admin)')).toBeTruthy();
    expect(screen.getByText(/A1–A2/)).toBeTruthy();
  });

  it('one lesson per window → „vähe andmeid”, no arrow', () => {
    render(<FluencyCard view={fluencyView([rec('a', '2026-11-20', P), rec('b', '2026-12-20', N)], { now: NOW, level: 'B1' })} />);
    expect(screen.getAllByText('vähe andmeid').length).toBe(4);
    expect(screen.queryByText(/^muutus:/)).toBeNull();
  });

  it('no lesson with fluency yet → one plain line', () => {
    render(<FluencyCard view={fluencyView([], { now: NOW })} />);
    expect(screen.getByText(/pole sujuvust veel arvutatud/)).toBeTruthy();
  });
});
