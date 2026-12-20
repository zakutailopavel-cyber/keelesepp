import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import TeacherReviewHomeCard from './TeacherReviewHomeCard.jsx';
import TeacherReviewPage from './TeacherReviewPage.jsx';
import TeacherReviewsListPage from './TeacherReviewsListPage.jsx';
import { fictionalIndex, fictionalReview } from './reviewFixture.js';

vi.mock('../../services/firebase/teacherReviews.js', () => ({ teacherReviewsService: {} }));
vi.mock('../../services/firebase/lessonRecordings.js', () => ({ lessonRecordingsService: {}, normalizeRecording: (id, d) => ({ id, ...d }) }));
vi.mock('../../services/firebase/transcriptCorrections.js', () => ({ transcriptCorrectionsService: {} }));

const teacher = { uid: 't-lab', email: 'teacher@example.com', displayName: 'Õpetaja Lab', roles: ['teacher'] };
const owner = { uid: 'owner', email: 'zakutailo.pavel@gmail.com', displayName: 'Omanik', roles: ['admin'] };
const wrap = (ui, user = teacher, path = '/') => render(<AuthContext.Provider value={{ user }}><MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter></AuthContext.Provider>);

const service = (over = {}) => ({
  myIndex: vi.fn(async () => fictionalIndex.filter((x) => x.teacherUid === 't-lab')),
  ownerIndex: vi.fn(async () => fictionalIndex),
  review: vi.fn(async () => fictionalReview),
  response: vi.fn(async () => null),
  saveResponse: vi.fn(async ({ status, text }) => ({ status, text, at: '2026-12-20T07:00:00Z' })),
  recordingParts: vi.fn(async () => []),
  audioUrl: vi.fn(async () => 'blob:audio'),
  ...over,
});

describe('Minu eilsed tunnid · tagasiside (home card)', () => {
  it('one line per lesson of yesterday with the dot, the line and „uus”', async () => {
    const svc = service({ response: vi.fn(async (id) => (id === 'lab-rec_1' ? { status: 'read' } : null)) });
    wrap(<TeacherReviewHomeCard uid="t-lab" service={svc} now={() => new Date('2026-12-20T07:00:00Z')} />);
    const card = await screen.findByRole('region', { name: 'Minu eilsed tunnid · tagasiside' });
    const links = within(card).getAllByRole('link').filter((a) => a.getAttribute('href').startsWith('/tagasiside/'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/tagasiside/lab-rec_1', '/tagasiside/lab-rec_0']);
    expect(links[1].textContent).toMatch(/Mari T\. · \d\d:\d\d · B1 eksam/);
    expect(links[1].textContent).toMatch(/uus/);
    expect(links[0].textContent).not.toMatch(/uus/);
    expect(within(card).getByText('🔒 Näed ainult sina (ja juhataja)')).toBeTruthy();
    expect(svc.myIndex).toHaveBeenCalledWith('t-lab');
  });

  it('nothing for a teacher without reviews or when the file cannot be read', async () => {
    const empty = service({ myIndex: vi.fn(async () => []) });
    const { container } = wrap(<TeacherReviewHomeCard uid="t-lab" service={empty} now={() => new Date('2026-12-20T07:00:00Z')} />);
    await waitFor(() => expect(empty.myIndex).toHaveBeenCalled());
    expect(container.textContent).toBe('');
    const broken = service({ myIndex: vi.fn(async () => { throw Object.assign(new Error('no'), { code: 'storage/unauthorized' }); }) });
    const second = wrap(<TeacherReviewHomeCard uid="t-lab" service={broken} now={() => new Date('2026-12-20T07:00:00Z')} />);
    await waitFor(() => expect(broken.myIndex).toHaveBeenCalled());
    expect(second.container.textContent).toBe('');
  });
});

describe('Tunni tagasiside page', () => {
  const page = (svc, user = teacher) => wrap(<Routes><Route path="/tagasiside/:recordingId" element={<TeacherReviewPage service={svc} />} /></Routes>, user, '/tagasiside/lab-rec_0');

  it('numbers, 3 + 3 items with ▶, next lesson; the teacher marks it read', async () => {
    const svc = service();
    page(svc);
    expect(await screen.findByRole('heading', { name: /Mari T\./ })).toBeTruthy();
    expect(screen.getByText('4 min')).toBeTruthy();
    expect(screen.getByText('27 / 12')).toBeTruthy();
    expect(screen.getByText('🔒 ainult sinule')).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Mis oli hea' })).getAllByRole('listitem')).toHaveLength(3);
    expect(within(screen.getByRole('region', { name: 'Mida järgmine kord teisiti' })).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: /Kuula kohta/ })).toHaveLength(4);
    expect(screen.getByText(/Järgmiseks tunniks/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Kuula kohta 23:40' }));
    await waitFor(() => expect(svc.audioUrl).toHaveBeenCalledWith('lessonRecordings/lab-rec_0/student_000.webm'));
    fireEvent.click(screen.getByRole('button', { name: '✓ Loetud' }));
    await waitFor(() => expect(svc.saveResponse).toHaveBeenCalledWith({ recordingId: 'lab-rec_0', status: 'read', text: '', user: teacher }));
    expect(await screen.findByText(/^Loetud/)).toBeTruthy();
  });

  it('„Ei ole nõus” needs the teacher\'s words', async () => {
    const svc = service();
    page(svc);
    fireEvent.click(await screen.findByRole('button', { name: 'Ei ole nõus — kirjuta miks' }));
    const send = screen.getByRole('button', { name: 'Saada juhatajale' });
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Miks sa ei ole nõus/), { target: { value: 'Õpilane palus seletada vene keeles.' } });
    fireEvent.click(send);
    await waitFor(() => expect(svc.saveResponse).toHaveBeenCalledWith(expect.objectContaining({ status: 'disagree', text: 'Õpilane palus seletada vene keeles.' })));
    expect(await screen.findByText(/Ei ole nõus .*„Õpilane palus seletada vene keeles\.”/)).toBeTruthy();
  });

  it('the owner reads another teacher\'s review without the answer buttons and sees the answer', async () => {
    const svc = service({ response: vi.fn(async () => ({ status: 'disagree', text: 'Teine põhjus.', at: '2026-12-20T07:00:00Z' })) });
    page(svc, owner);
    expect(await screen.findByText('🔒 õpetajale ja juhatajale')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '✓ Loetud' })).toBe(null);
    expect(screen.getByText(/„Teine põhjus\.”/)).toBeTruthy();
  });

  it('no right to read → a plain message', async () => {
    const svc = service({ review: vi.fn(async () => { throw Object.assign(new Error('x'), { code: 'storage/unauthorized' }); }) });
    page(svc);
    expect(await screen.findByText('Seda tagasisidet näevad ainult tunni õpetaja ja juhataja.')).toBeTruthy();
  });
});

describe('Tunni tagasiside list', () => {
  it('the owner sees every teacher with read / disagree status', async () => {
    const svc = service({ response: vi.fn(async (id) => (id === 'lab-rec_2' ? { status: 'disagree', text: 'Grupp oli väsinud.' } : id === 'lab-rec_1' ? { status: 'read' } : null)) });
    wrap(<TeacherReviewsListPage service={svc} now={() => new Date('2026-12-20T07:00:00Z')} />, owner);
    const rows = await screen.findAllByRole('row');
    expect(rows).toHaveLength(4);
    expect(svc.ownerIndex).toHaveBeenCalled();
    expect(screen.getByText('Õpetaja Kaks')).toBeTruthy();
    expect(screen.getByText('„Grupp oli väsinud.”')).toBeTruthy();
    expect(screen.getByText(/Lugemata: 1 · Loetud: 1 · Ei ole nõus: 1/)).toBeTruthy();
  });

  it('a teacher sees only the own list (no teacher column)', async () => {
    const svc = service();
    wrap(<TeacherReviewsListPage service={svc} now={() => new Date('2026-12-20T07:00:00Z')} />);
    await screen.findAllByRole('row');
    expect(svc.ownerIndex).not.toHaveBeenCalled();
    expect(svc.myIndex).toHaveBeenCalledWith('t-lab');
    expect(screen.queryByRole('columnheader', { name: 'Õpetaja' })).toBe(null);
  });
});
