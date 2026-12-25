import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import StudentWorksPanel from './StudentWorksPanel.jsx';

vi.mock('../worksheet-studio/LiveWorksheetView.jsx', () => ({ default: () => <div>live view</div> }));
vi.mock('../worksheet-studio/DocWorksheetPlayer.jsx', () => ({ DocWorksheetSubmissionPreview: ({ answers }) => <pre data-testid="preview">{JSON.stringify(answers)}</pre> }));

const E9W = [{ name: 'Sisu', max: 5 }, { name: 'Keel', max: 5 }];
const writingDoc = { meta: { exam: 'E9', level: 'B1' }, blocks: [
  { id: 'h', type: 'exampart', data: { part: 'I osa · Kirjutamine', points: 20, exam: 'E9' } },
  { id: 'w1', type: 'examwriting', data: { title: '1. ülesanne. Vasta kirjale.' } },
  { id: 'r1', type: 'examrubric', data: { criteria: E9W } },
  { id: 'w2', type: 'examwriting', data: { title: '2. ülesanne. Arvamus.' } },
  { id: 'r2', type: 'examrubric', data: { criteria: E9W } },
] };
const listeningDoc = { blocks: [{ id: 'h', type: 'exampart', data: { part: 'II osa · Kuulamine', points: 20 } }] };
const source = (extra) => ({ lessonId: 'exam-1', lessonTitle: 'Proovieksam', assignedAt: '2026-12-20T09:00:00.000Z', studentId: 's1', status: 'done', ...extra });
const submission = (id, worksheetDoc, extra = {}, raw = {}) => ({ id, submissionKind: 'worksheet', studentId: 's1', studentName: 'Õpilane', title: `Proovieksam · ${id}`, status: 'done', answers: {}, score: null, percentage: null, reviewStatus: 'pending', completedAt: '2026-12-20T10:00:00.000Z', annotations: [], skillGrades: {}, ...extra, source: source({ worksheetDoc, ...raw }) });

function renderPanel(items) {
  const homeworkApi = {
    listSubmissionsByStudentIds: vi.fn().mockResolvedValue(items),
    listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue([]),
    saveRubricScores: vi.fn().mockImplementation(async ({ rubricScores }) => ({ rubricScores, rubricPoints: { points: 7, max: 20, complete: false }, rubricScoredAt: 'now', rubricScoredByName: 'Õpetaja' })),
    reviewSubmission: vi.fn(),
    saveSubmissionAnnotations: vi.fn(),
  };
  render(<MemoryRouter><StudentWorksPanel student={{ id: 's1', name: 'Õpilane' }} user={{ uid: 't1', roles: ['teacher'] }} homeworkApi={homeworkApi}
    privateWorksheetApi={{ listDraftsByStudent: vi.fn().mockResolvedValue([]) }} /></MemoryRouter>);
  return homeworkApi;
}

describe('„Eksami tulemus” on the student card (staff)', () => {
  it('groups the exam\'s parts and waits for the writing to be marked', async () => {
    renderPanel([submission('W', writingDoc), submission('L', listeningDoc, { score: { correct: 29, total: 35 }, reviewStatus: 'reviewed' }, { phase: 'practice', assignedAt: '2026-12-20T09:00:05.000Z' })]);
    const card = await screen.findByRole('region', { name: 'Eksami tulemus' });
    expect(card).toHaveTextContent('Proovieksam');
    expect(card).toHaveTextContent('Ootab hindamist');
    expect(card).toHaveTextContent('hinnatud osad: 16,6 / 20 p');
    expect(within(card).getByRole('button', { name: /II osa · Kuulamine/ })).toHaveTextContent('83 %');
  });

  it('shows the total when every part has its points', async () => {
    renderPanel([submission('W', writingDoc, {}, { rubricScores: { r1: [4, 3], r2: [4, 3] } }), submission('L', listeningDoc, { score: { correct: 35, total: 35 } }, { phase: 'practice' })]);
    const card = await screen.findByRole('region', { name: 'Eksami tulemus' });
    expect(card).toHaveTextContent('85 %');
    expect(card).toHaveTextContent('34 / 40 p');
  });

  it('the writing part opens the check window, where the teacher marks the rubric and saves it', async () => {
    const api = renderPanel([submission('W', writingDoc), submission('L', listeningDoc, { score: { correct: 29, total: 35 } }, { phase: 'practice' })]);
    const card = await screen.findByRole('region', { name: 'Eksami tulemus' });
    fireEvent.click(within(card).getByRole('button', { name: /I osa · Kirjutamine/ }));
    const scoring = await screen.findByRole('region', { name: 'Hindamine eksami skaalal' });
    expect(scoring).toHaveTextContent('1. ülesanne. Vasta kirjale');
    fireEvent.click(within(scoring).getAllByRole('button', { name: 'Sisu: 4 punkti' })[0]);
    expect(screen.getByTestId('preview')).toHaveTextContent('"r1:0":4');
    fireEvent.click(within(scoring).getAllByRole('button', { name: 'Keel: 3 punkti' })[0]);
    fireEvent.click(within(scoring).getByRole('button', { name: /Salvesta punktid/ }));
    await waitFor(() => expect(api.saveRubricScores).toHaveBeenCalled());
    expect(api.saveRubricScores.mock.calls[0][0].rubricScores).toEqual({ r1: [4, 3], r2: [null, null] });
    expect(await within(scoring).findByText(/Salvestatud: 7 \/ 20 p/)).toBeInTheDocument();
  });
});
