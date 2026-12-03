import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GrammarOverview, GrammarTopic } from './GrammarPanel.jsx';
import GrammarRun from './GrammarRun.jsx';

const strength = (tone, bars, pct, label) => ({ tone, bars, pct, label });
const path = [
  { id: 'connectors', label: 'Sidesõnad', lessons: [2], count: 20, rule: null, state: 'done', test: 90, strength: strength('green', 4, 95, 'tugev') },
  { id: 'partitive', label: 'Osastav', lessons: [7, 9, 12], count: 30, rule: { title: 'Mida? Keda?', lines: ['Ma joon kohvi.'] }, state: 'current', test: null, strength: strength('red', 1, 58, 'vajab kordamist') },
  { id: 'past-simple', label: 'Lihtminevik', lessons: [10], count: 20, rule: null, state: 'locked', after: 'Osastav', test: null, strength: strength('new', 0, null, '') },
];

describe('GrammarOverview — „Minu vead” and the topics in course order (owner 2026-12-01)', () => {
  it('shows the mistakes tile, ✓ / ▶ / 🔒 rows with strength, and the next module line; a locked topic does not open', () => {
    const onOpen = vi.fn();
    const onMistakes = vi.fn();
    render(<GrammarOverview overview={{ path, mistakes: 7, modules: 18, covered: 4 }} onOpen={onOpen} onMistakes={onMistakes} />);
    fireEvent.click(screen.getByRole('button', { name: /Minu vead/ }));
    expect(onMistakes).toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Grammatika · kursuse moodulid 1–4' })).toBeInTheDocument();
    expect(screen.getByText('selge · kordame vahel')).toBeInTheDocument();
    expect(screen.getByText(/praegu õpid · kontrolltöö 80 %/)).toBeInTheDocument();
    expect(screen.getByText('avaneb pärast teemat „Osastav”')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'vajab kordamist' }).querySelectorAll('i.is-on')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /^Osastav/ }));
    expect(onOpen).toHaveBeenCalledWith('partitive');
    expect(screen.queryByRole('button', { name: /^Lihtminevik/ })).toBeNull();
    expect(screen.getByText('Moodul 5 avaneb pärast tundi õpetajaga')).toBeInTheDocument();
  });

  it('no mistakes: the tile cannot be pressed; no course: nothing', () => {
    const { container, rerender } = render(<GrammarOverview overview={{ path, mistakes: 0, modules: 4, covered: 4 }} onOpen={vi.fn()} onMistakes={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Minu vead/ })).toBeDisabled();
    expect(screen.queryByText(/avaneb pärast tundi/)).toBeNull();
    rerender(<GrammarOverview overview={null} onOpen={vi.fn()} onMistakes={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('GrammarTopic — one topic (mockup screen 2)', () => {
  it('name, lessons, the course rule, % of the last answers, mistakes and both practices', () => {
    const onPractice = vi.fn();
    const onTest = vi.fn();
    const onBack = vi.fn();
    render(<GrammarTopic topic={path[1]} point={{ recent: Array(20).fill(true) }} wrong={4} onBack={onBack} onPractice={onPractice} onTest={onTest} />);
    expect(screen.getByRole('heading', { name: 'Osastav' })).toBeInTheDocument();
    expect(screen.getByText('Õppisid tundides 7, 9 ja 12')).toBeInTheDocument();
    expect(screen.getByText('Mida? Keda?')).toBeInTheDocument();
    expect(screen.getByText('58 %')).toBeInTheDocument();
    expect(screen.getByText('viimased 20')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Harjuta seda teemat · 8 lauset' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolltöö: 10 lauset ilma vihjeta' }));
    fireEvent.click(screen.getByRole('button', { name: /Grammatika/ }));
    expect([onPractice, onTest, onBack].every((fn) => fn.mock.calls.length === 1)).toBe(true);
  });

  it('a topic without a course rule shows no rule box', () => {
    render(<GrammarTopic topic={path[0]} point={null} onBack={vi.fn()} onPractice={vi.fn()} onTest={vi.fn()} />);
    expect(screen.queryByText('Reegel lühidalt')).toBeNull();
    expect(screen.getByText(/viimane kontrolltöö 90 %/)).toBeInTheDocument();
  });
});

describe('GrammarRun — a Kontrolltöö on the whole screen', () => {
  const items = Array.from({ length: 2 }, (_, i) => ({
    id: `b1-01/b/${i}`, course: 'b1', lessonId: 'b1-01', type: 'form', before: `Ma joon ${i}`, after: '.', answers: ['kohvi'], options: ['kohvi', 'kohv'],
    grammar: ['partitive'], explain: { et: 'joon + osastav' }, phase: 'practice',
  }));
  it('no hint after an answer, no retry round; the result says whether the topic is learned', async () => {
    const onFinish = vi.fn();
    render(<GrammarRun run={{ mode: 'test', topicId: 'partitive', label: 'Osastav', items }} onFinish={onFinish} onClose={vi.fn()} />);
    const box = await screen.findByRole('dialog', { name: 'Kontrolltöö: Osastav' });
    for (const answer of ['kohvi', 'kohv']) {
      fireEvent.click(await within(box).findByRole('radio', { name: answer }));
      fireEvent.click(within(box).getByRole('button', { name: 'Kontrolli' }));
      expect(within(box).queryByText(/Märka/)).toBeNull();
      fireEvent.click(within(box).getByRole('button', { name: 'Edasi' }));
    }
    await waitFor(() => expect(onFinish).toHaveBeenCalledTimes(1));
    expect(onFinish.mock.calls[0][0].map((r) => r.verdict)).toEqual(['correct', 'wrong']);
    expect(await within(box).findByText(/Kontrolltöö 50 % — vaja 80 %/)).toBeInTheDocument();
  });
});

describe('GrammarOverview — a long list of locked topics', () => {
  it('shows the next two locked topics and the rest as one line', () => {
    const locked = Array.from({ length: 5 }, (_, i) => ({ ...path[2], id: `l${i}`, label: `Teema ${i}` }));
    render(<GrammarOverview overview={{ path: [...path.slice(0, 2), ...locked], mistakes: 0, modules: 4, covered: 4 }} onOpen={vi.fn()} onMistakes={vi.fn()} />);
    expect(screen.getByText('Teema 1')).toBeInTheDocument();
    expect(screen.queryByText('Teema 2')).toBeNull();
    expect(screen.getByText('+ 3 teemat ootavad järjekorras')).toBeInTheDocument();
  });
});
