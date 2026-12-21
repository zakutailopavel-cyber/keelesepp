import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import LessonDetailModal from './LessonDetailModal.jsx';

const none = { subscribeForStudent: vi.fn((_id, onData) => { onData([]); return () => {}; }) };

function renderLesson(recordings, { lesson = {}, sheets = [] } = {}) {
  return render(<MemoryRouter><LessonDetailModal
    lesson={{ date: '2026-10-09', time: '18:00', ...lesson }}
    student={{ id: 's1', name: 'Jaan Kask' }}
    user={{ uid: 't1' }}
    markLabel="Toimunud"
    onClose={vi.fn()}
    homeworkApi={{ listByStudentIds: vi.fn().mockResolvedValue([]), listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue(sheets) }}
    summaryApi={none}
    wordsApi={none}
    boardApi={{ subscribePages: vi.fn((_id, onData) => { onData([]); return () => {}; }) }}
    recordingApi={{ listForStudent: vi.fn().mockResolvedValue(recordings) }}
  /></MemoryRouter>);
}

describe('LessonDetailModal: the lesson text', () => {
  it('shows the transcript of the day right away, without another window', async () => {
    renderLesson([{ id: 'r1', status: 'done', startedAt: '2026-10-09T15:00:00Z', title: 'Eesti keel', teacherName: 'Pavel', segments: [{}], transcript: [
      { speaker: 'teacher', startMs: 0, text: 'Tere, Ilja!' },
      { speaker: 'student', startMs: 2000, text: 'Tere! Mul läheb hästi.' },
    ] }]);
    expect(await screen.findByText('Tere! Mul läheb hästi.')).toBeInTheDocument();
    expect(screen.getByText('Õpilase osa kõnest', { selector: 'dt' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Tunni hinnang' })).toHaveTextContent(/Järgmises tunnis:/);
    expect(screen.queryByRole('button', { name: /Tunni analüüs/ })).toBeNull();
  });

  it('says what the text is waiting for, and when a recording had no speech', async () => {
    renderLesson([
      { id: 'r2', status: 'transcribing', startedAt: '2026-10-09T15:00:00Z', title: 'Tund', segments: [], transcript: [] },
      { id: 'r3', status: 'done', startedAt: '2026-10-09T16:00:00Z', title: 'Tund', segments: [], transcript: [] },
    ]);
    expect(await screen.findByText(/Tekst ilmub siia mõne minuti jooksul/)).toBeInTheDocument();
    expect(screen.getByText(/ei leitud kõnet/)).toBeInTheDocument();
  });

  it('filters the lesson text by language and counts the student\'s Estonian', async () => {
    renderLesson([{ id: 'r4', status: 'done', language: 'et', startedAt: '2026-10-09T15:00:00Z', title: 'Eesti keel', segments: [{}], transcript: [
      { speaker: 'teacher', startMs: 0, text: 'Объясню по-русски.', lang: 'ru' },
      { speaker: 'student', startMs: 2000, text: 'Ma elan Tallinnas.', lang: 'et' },
      { speaker: 'student', startMs: 4000, text: 'Не понял.', lang: 'ru' },
    ] }]);
    expect(await screen.findByText(/neist eesti keeles 3 \(60%\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Vene keel' }));
    expect(screen.queryByText('Ma elan Tallinnas.')).toBeNull();
    expect(screen.getByText('Не понял.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Eesti keel' }));
    expect(screen.getByText('Ma elan Tallinnas.')).toBeInTheDocument();
  });

  it('compares the lesson with the learner\'s earlier lessons, not only with the same day („tavaliselt”)', async () => {
    const lesson = (id, day, studentText) => ({ id, status: 'done', startedAt: `${day}T15:00:00Z`, title: 'Eesti keel', segments: [{}], transcript: [
      { speaker: 'teacher', startMs: 0, text: 'Räägi, mida sa eile tegid?' },
      { speaker: 'student', startMs: 2000, text: studentText },
    ] });
    renderLesson([
      lesson('old1', '2026-10-01', 'Jah.'),
      lesson('old2', '2026-10-05', 'Ei tea.'),
      lesson('r9', '2026-10-09', 'Eile ma käisin poes ja ostsin leiba, piima ning natuke juustu.'),
    ]);
    const verdict = await screen.findByRole('region', { name: 'Tunni hinnang' });
    // the two earlier lessons (23 % and 1,5 words on average) are the learner's usual
    expect(verdict.querySelector('[data-criterion="share"]')).toHaveTextContent('tavalisest parem (tavaliselt 23%)');
    expect(verdict.querySelector('[data-criterion="utterance"]')).toHaveTextContent('tavaliselt 1,5 sõna');
    expect(verdict).toHaveTextContent('Tavalisest parem:');
    // only this day's lesson is shown in the window
    expect(screen.queryByText('Jah.')).toBeNull();
  });

  it('„Tunni analüüs”: plain sentence, five lights with the lesson sheet, the way to „Kokkuvõte”, old blocks folded', async () => {
    const sheets = [
      { id: 'w1', lessonId: 'b1-12', status: 'done', lessonTitle: 'Tervis 2', completedAt: '2026-10-09T18:00:00Z', score: { pct: 86, correct: 43, total: 50, perGoal: { g1: { ok: 5, total: 5 } } }, worksheetDoc: { meta: { goals: { g1: 'lugemine' } } } },
      { id: 'w2', lessonId: 'other', status: 'done', score: { pct: 10 } },
    ];
    renderLesson([{ id: 'r5', studentId: 's1', status: 'done', startedAt: '2026-10-09T15:00:00Z', title: 'Tervis 2', segments: [{}], transcript: [
      { speaker: 'teacher', startMs: 0, endMs: 2000, text: 'Räägi!' },
      { speaker: 'student', startMs: 2000, endMs: 20000, text: 'Eile ma käisin arsti juures ja ostsin apteegist rohtu. Kas see on kallis?' },
    ], analysis: { errors: [{ said: 'ma pean juua', corrected: 'ma pean jooma' }], focus: [{ key: 'inf', topic: 'pean + ma-vorm', count: 1, examples: [{ said: 'ma pean juua', corrected: 'ma pean jooma' }] }] } }], { lesson: { topicLessonId: 'b1-12' }, sheets });
    const top = await screen.findByRole('region', { name: 'Tunni kokkuvõte' });
    expect(top).toHaveTextContent(/^.*Jaan .*Veel tuleb harjutada: „pean \+ ma-vorm”/);
    expect(top.querySelectorAll('[data-light]')).toHaveLength(5);
    await waitFor(() => expect(top.querySelector('[data-light="sheet"]')).toHaveTextContent('86 %'));
    expect(top.querySelector('[data-light="sheet"]')).toHaveClass('is-green');
    expect(top.querySelector('[data-light="goal"]')).toHaveTextContent('1 / 1');
    expect(screen.getByRole('region', { name: 'Korda järgmiseks tunniks' })).toHaveTextContent('pean + ma-vorm');
    expect(screen.getByRole('link', { name: /Ava Profiil/ })).toHaveAttribute('href', '/students/s1?tab=summary');
    // nothing is lost: the old blocks are folded below
    const folds = [...document.querySelectorAll('details.lesson-fold > summary b')].map((b) => b.textContent);
    expect(folds).toEqual(['Õpilase vead (1)', 'Arvud ja võrdlus', 'Tunni tekst']);
    expect(document.querySelector('details.lesson-fold[open]')).toBeNull();
  });
});

describe('LessonDetailModal: „Kirjandi tulemus” (mother-tongue learners)', () => {
  const props = (student, user, essayApi) => ({
    lesson: { id: 'l9', date: '2026-12-16', time: '18:00', topic: 'Kirjand', status: 'Toimunud' }, student, user, essayApi, markLabel: 'Toimunud', onClose: vi.fn(),
    homeworkApi: { listByStudentIds: vi.fn().mockResolvedValue([]) }, summaryApi: none, wordsApi: none,
    boardApi: { subscribePages: vi.fn((_id, onData) => { onData([]); return () => {}; }) }, recordingApi: { listForStudent: vi.fn().mockResolvedValue([]) },
  });
  it('a teacher records the essay of this lesson inline', async () => {
    const essayApi = { add: vi.fn().mockResolvedValue('e1') };
    render(<MemoryRouter><LessonDetailModal {...props({ id: 's9', subject: 'Emakeel', level: '9. klass' }, { uid: 't1', roles: ['teacher'] }, essayApi)} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: '＋ Kirjandi tulemus' }));
    fireEvent.change(screen.getByLabelText('Kirjandi pealkiri'), { target: { value: 'Minu lemmikkoht' } });
    fireEvent.change(screen.getByLabelText('Sõnu'), { target: { value: '205' } });
    fireEvent.change(screen.getByLabelText('Õigekirjavigu'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(essayApi.add).toHaveBeenCalled());
    expect(essayApi.add.mock.calls[0][0]).toMatchObject({ studentId: 's9', lessonId: 'l9', date: '2026-12-16', errors: 4, scores: { oigekiri: 8 }, createdByUid: 't1' });
    expect(await screen.findByText(/Salvestatud/)).toBeInTheDocument();
  });
  it('no essay button for an L2 learner or for a non-staff viewer', () => {
    const { unmount } = render(<MemoryRouter><LessonDetailModal {...props({ id: 's1', subject: 'Eesti keel', level: 'B1' }, { uid: 't1', roles: ['teacher'] }, {})} /></MemoryRouter>);
    expect(screen.queryByRole('button', { name: '＋ Kirjandi tulemus' })).toBeNull();
    unmount();
    render(<MemoryRouter><LessonDetailModal {...props({ id: 's9', subject: 'Emakeel', level: '9. klass' }, { uid: 'p1', roles: ['parent'] }, {})} /></MemoryRouter>);
    expect(screen.queryByRole('button', { name: '＋ Kirjandi tulemus' })).toBeNull();
  });
});
