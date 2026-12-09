import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { notesChanges, parentSpeechSnapshot, speechChanges } from '../learner/parentSpeechReport.js';
import ChildProgressCard from './ChildProgressCard.jsx';

// FICTIONAL data only
const snapshot = parentSpeechSnapshot(speechGrowthRecordings(), { month: '2026-11', target: { to: 'B1' } });
const points = { listForStudents: vi.fn().mockResolvedValue([]), list: vi.fn().mockResolvedValue([]) };
const renderCard = (speechService, extra = { speechChart: true }) => render(<ChildProgressCard {...extra} studentIds={['s1']} name="Mari" assignments={[]} targetLevel="B1" service={points} loadGoals={async () => []} wordsService={{ subscribeForStudent: (id, cb) => { cb([]); return () => {}; } }} speechService={speechService} />);

describe('ChildProgressCard — „Keeleoskus · Kõne” in one card (owner 2026-12-09), chart version (speechChart)', () => {
  it('opens on „Keeleoskus” and shows the sent speech summary under „Kõne”, only for this child', async () => {
    const speechService = { latestForStudents: vi.fn().mockResolvedValue({ month: '2026-11', language: 'ru', speech: snapshot, changes: speechChanges(snapshot, 'ru'), sentAt: '2026-12-09T10:42:00Z' }) };
    renderCard(speechService);
    expect(screen.getByRole('tab', { name: /Keeleoskus/ })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByRole('heading', { name: /Kuidas Mari räägib/ })).toBeInTheDocument();
    expect(speechService.latestForStudents).toHaveBeenCalledWith(['s1']);
    expect(screen.getByText('B1−')).toBeInTheDocument();
    expect(screen.getByText('siht B1')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('alt', expect.stringMatching(/^Примерный уровень речи: сен A2, окт A2\+, ноя B1−/));
    expect(screen.getByText('Ошибок меньше: в сентябре 8, в ноябре 6 на 100 слов.')).toBeInTheDocument();
    expect(screen.getAllByText(/не экзамен/).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/jääk|остаток|€/);
  });

  it('says the estimate comes with the monthly summary when nothing was sent (or the read is refused)', async () => {
    renderCard({ latestForStudents: vi.fn().mockRejectedValue(new Error('permission-denied')) });
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByText(/Kõne arengu hinnang tuleb koos kuu kokkuvõttega/)).toBeInTheDocument();
  });

  it('shows only one line for a thin summary', async () => {
    renderCard({ latestForStudents: vi.fn().mockResolvedValue({ month: '2026-11', language: 'et', speech: { v: 1, month: '2026-11', thin: true, lessons: 3 }, changes: [] }) });
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByText(/Kõne arengu hinnang tuleb, kui tunde on rohkem/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('ChildProgressCard — PARENT_SPEECH_CHART = false (owner 2026-12-09): only the teacher\'s comment', () => {
  it('shows „Mis läks paremaks” / „Mida edasi harjutada”, no chart and no level', async () => {
    const changes = notesChanges({ better: 'Räägib julgemalt.', next: 'Tegusõna teisel kohal.' });
    renderCard({ latestForStudents: vi.fn().mockResolvedValue({ month: '2026-11', language: 'ru', speech: snapshot, changes, sentAt: '2026-12-09T10:42:00Z' }) }, {});
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByText('Räägib julgemalt.')).toBeInTheDocument();
    expect(screen.getByText('Tegusõna teisel kohal.')).toBeInTheDocument();
    expect(screen.getByText(/Mis läks paremaks/)).toBeInTheDocument();
    expect(screen.getByText(/Mida edasi harjutada/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByText('B1−')).toBeNull();
    expect(screen.queryByText(/siht B1/)).toBeNull();
    expect(screen.getByText(/Kuu kokkuvõte: november 2026/)).toBeInTheDocument();
  });

  it('an older summary with „Mis muutus” sentences: they become the comment, still no chart or level', async () => {
    renderCard({ latestForStudents: vi.fn().mockResolvedValue({ month: '2026-11', language: 'ru', speech: snapshot, changes: speechChanges(snapshot, 'ru') }) }, {});
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByText(/Ошибок меньше: в сентябре 8, в ноябре 6 на 100 слов\./)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByText('B1−')).toBeNull();
  });

  it('says the comment comes with the monthly summary when nothing was sent', async () => {
    renderCard({ latestForStudents: vi.fn().mockResolvedValue(null) }, {});
    fireEvent.click(screen.getByRole('tab', { name: /Kõne/ }));
    expect(await screen.findByText(/Õpetaja kommentaar kõne kohta tuleb koos kuu kokkuvõttega/)).toBeInTheDocument();
  });
});
