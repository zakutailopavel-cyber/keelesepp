import { act, render } from '@testing-library/react';
import Sheet from './Sheet.jsx';
import { liveRole, liveTitle } from './liveSheet.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

// The live lesson sheet (owner OK on the mockup 2026-12-20, printimiseks/tund-labikaik/makett.png): in the room one
// continuous page without the A4 footer, logo, „Jaam N ·”, „(N min)”, „Teeme tunnis koos õpetajaga” and the pair task's
// recorder. Print, homework and the constructor (no `live`) keep all of it.
const notice = { id: 'n', type: 'notice', data: { title: 'Jaam 3 · Märka: tingiv kõneviis', lines: 'Kas te saaksite …?' } };
const tip = { id: 't', type: 'tip', data: { title: 'Hääldusnurk: -ks- ja viisakas toon (5 min)', text: 'Kuula ja ütle järele.' } };
const gaps = { id: 'g', type: 'gaps', data: { title: 'Jaam 4 · Käsust viisakaks palveks', instruction: 'Kirjuta.', sentences: 'Ma [saaksin] tulla.' } };
const pair = { id: 'p', type: 'speaking', data: { title: 'Paaris: mida sa teeksid?', instruction: 'Küsi paariliselt ja vasta ise.', questions: 'Sinu toas ei ole sooja vett.' } };
const doc = { schema: 'keelesepp.worksheet/2', id: 'd', meta: { title: 'Kas te saaksite mind aidata?', level: 'B1', canDo: 'Ma saan aru viisakatest palvetest.', slogan: 'Targem suhtlus.', footer: { tagline: 'Targem suhtlus.', url: 'www.epkoolitus.ee' }, goals: {} }, blocks: [notice, tip, gaps, pair] };

const text = (container) => container.textContent;

describe('liveSheet helpers', () => {
  it('liveTitle drops the station prefix and the step minutes, nothing else', () => {
    expect(liveTitle('Jaam 3 · Märka: tingiv kõneviis')).toBe('Märka: tingiv kõneviis');
    expect(liveTitle('Hääldusnurk: -ks- ja viisakas toon (5 min)')).toBe('Hääldusnurk: -ks- ja viisakas toon');
    expect(liveTitle('Lugemine (10–15 min)')).toBe('Lugemine');
    expect(liveTitle('Jaamas on 5 rongi')).toBe('Jaamas on 5 rongi');
    expect(liveTitle('Jaam 2')).toBe('Jaam 2');
    expect(liveTitle(undefined)).toBe(undefined);
  });
  it('liveRole accepts only the two roles', () => {
    expect(liveRole('teacher')).toBe('teacher');
    expect(liveRole('student')).toBe('student');
    expect(liveRole('print')).toBe('');
    expect(liveRole(true)).toBe('');
  });
});

describe('the sheet in the live lesson room', () => {
  it('teacher: one continuous page, no footer, logo, station prefix, minutes, „Teeme tunnis” or „Salvestus puudub”', () => {
    const { container } = render(<Sheet doc={doc} mode="review" live="teacher" />);
    expect(container.querySelector('.ws-root.is-live.is-live-teacher')).not.toBeNull();
    expect(container.querySelectorAll('.ws-page')).toHaveLength(1);
    expect(container.querySelector('.ws-page.is-continuous')).not.toBeNull();
    expect(container.querySelector('.ws-ftr')).toBeNull();
    expect(container.querySelector('.ws-runhead')).toBeNull();
    expect(container.querySelector('.ws-logo')).toBeNull();
    expect(container.querySelector('.ws-measure')).toBeNull();
    expect(text(container)).not.toMatch(/Jaam \d/);
    expect(text(container)).not.toMatch(/\(5 min\)/);
    expect(text(container)).toContain('Märka: tingiv kõneviis');
    expect(text(container)).toContain('Hääldusnurk: -ks- ja viisakas toon');
    expect(text(container)).toContain('Käsust viisakaks palveks');
    expect(text(container)).not.toContain('Teeme tunnis koos õpetajaga');
    expect(text(container)).not.toContain('Salvestus puudub');
    // the goal row keeps its place (both copies lie at the same height under the board's drawings) but is not shown
    expect(container.querySelector('.ws-cando')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('learner: the pair task has no recorder in the lesson; the goal row stays', () => {
    const { container } = render(<Sheet doc={doc} mode="interactive" live="student" />);
    expect(container.querySelector('.ws-root.is-live-student')).not.toBeNull();
    expect(container.querySelector('.ws-recbtn')).toBeNull();
    expect(container.querySelector('.ws-ftr')).toBeNull();
    expect(container.querySelector('.ws-cando')?.getAttribute('aria-hidden')).toBeNull();
  });

  it('the phone column (flow) leaves out the logo too', () => {
    const { container } = render(<Sheet doc={doc} mode="interactive" live="student" flow />);
    expect(container.querySelector('.ws-root.is-flow.is-live')).not.toBeNull();
    expect(container.querySelector('.ws-logo')).toBeNull();
  });
});

describe('print, homework and the constructor are unchanged (no `live`)', () => {
  it('homework (interactive): A4 page with the footer, logo, station prefix, minutes, „Teeme tunnis” and the recorder', () => {
    const { container } = render(<Sheet doc={doc} mode="interactive" />);
    expect(container.querySelector('.is-live')).toBeNull();
    expect(container.querySelector('.ws-page.is-continuous')).toBeNull();
    expect(container.querySelector('.ws-measure')).not.toBeNull();
    expect(container.querySelectorAll('.ws-ftr').length).toBeGreaterThan(0);
    expect(container.querySelector('.ws-logo')).not.toBeNull();
    expect(text(container)).toContain('Jaam 3 · Märka');
    expect(text(container)).toContain('(5 min)');
    expect(text(container)).toContain('Teeme tunnis koos õpetajaga');
    expect(container.querySelector('.ws-recbtn')).not.toBeNull();
  });

  it('print ignores `live`: footer, logo and A4 pagination stay', () => {
    const { container } = render(<Sheet doc={doc} mode="print" live="teacher" />);
    expect(container.querySelector('.is-live')).toBeNull();
    expect(container.querySelectorAll('.ws-ftr').length).toBeGreaterThan(0);
    expect(container.querySelector('.ws-logo')).not.toBeNull();
    expect(container.querySelector('.ws-measure')).not.toBeNull();
    expect(text(container)).toContain('(5 min)');
  });

  it('the teacher review outside the room (no live) keeps „Salvestus puudub”', () => {
    const { container } = render(<Sheet doc={doc} mode="review" />);
    expect(text(container)).toContain('Salvestus puudub');
  });

  it('printing from the lesson room redraws A4 pages with the footer and logo, then returns to the live page', () => {
    const { container } = render(<Sheet doc={doc} mode="interactive" live="student" />);
    expect(container.querySelector('.ws-ftr')).toBeNull();
    act(() => { globalThis.dispatchEvent(new globalThis.Event('beforeprint')); });
    expect(container.querySelector('.ws-page.is-continuous')).toBeNull();
    expect(container.querySelectorAll('.ws-ftr').length).toBeGreaterThan(0);
    expect(container.querySelector('.ws-logo')).not.toBeNull();
    expect(text(container)).toContain('Teeme tunnis koos õpetajaga');
    act(() => { globalThis.dispatchEvent(new globalThis.Event('afterprint')); });
    expect(container.querySelector('.ws-page.is-continuous')).not.toBeNull();
    expect(container.querySelector('.ws-ftr')).toBeNull();
  });
});
