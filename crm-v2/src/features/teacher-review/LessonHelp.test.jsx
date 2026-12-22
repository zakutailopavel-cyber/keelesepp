import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import LessonHelp from './LessonHelp.jsx';
import TeacherReviewPage from './TeacherReviewPage.jsx';
import { arrowTone, goalChip, helpView, markLabel, shortDay, trendValue, uptakeChip } from './lessonHelpModel.js';
import { fictionalLittleHelp, fictionalReview, fictionalReviewV2 } from './reviewFixture.js';

vi.mock('../../services/firebase/teacherReviews.js', () => ({ teacherReviewsService: {} }));
vi.mock('../../services/firebase/lessonRecordings.js', () => ({ lessonRecordingsService: {}, normalizeRecording: (id, d) => ({ id, ...d }) }));
vi.mock('../../services/firebase/transcriptCorrections.js', () => ({ transcriptCorrectionsService: {} }));

const MIN = 60 * 1000;

describe('„Kas tund aitas?” model', () => {
  it('formats the comparison cells, days and arrows', () => {
    expect(trendValue('speakMs', 15.5 * MIN)).toBe('15,5');
    expect(trendValue('longestMs', 49000)).toBe('49 s');
    expect(trendValue('longestMs', 197000)).toBe('3:17');
    expect(trendValue('errorsPer100', 3)).toBe('3,0');
    expect(trendValue('speakMs', 2 * MIN)).toBe('2,0');
    expect(trendValue('errorsPer100', 6.14)).toBe('6,1');
    expect(trendValue('subordinate', 23)).toBe('23 %');
    expect(trendValue('lemmas', null)).toBe('—');
    expect(shortDay('2026-12-13')).toBe('13.12');
    expect(arrowTone({ better: true })).toBe('up');
    expect(arrowTone({ better: false })).toBe('down');
    expect(arrowTone({ better: null })).toBe('flat');
    expect(markLabel({ title: 'Naabriga kokkuleppel', level: 'B1', number: 40 })).toBe('B1 · tund 40 „Naabriga kokkuleppel”');
    expect(markLabel({ title: 'Vaba teema' })).toBe('„Vaba teema”');
  });
  it('chips: mark, uptake', () => {
    expect(goalChip({ mark: null })).toEqual({ tone: '', text: 'märge puudub' });
    expect(goalChip({ mark: { title: 'x' }, mismatch: true })).toEqual({ tone: 'warn', text: 'tund ≠ märge' });
    expect(goalChip({ mark: { title: 'x' }, words: { total: 10, said: ['a', 'b', 'c', 'd'] } })).toEqual({ tone: 'ok', text: 'märge sobib' });
    expect(uptakeChip({ total: 5, taken: 4 })).toEqual({ tone: 'ok', text: '4 / 5' });
    expect(uptakeChip({ total: 4, taken: 1 })).toEqual({ tone: 'warn', text: '1 / 4' });
    expect(uptakeChip({ total: 0, taken: 0 })).toBeNull();
  });
  it('no block for a v1 review, a broken help or an unknown version', () => {
    expect(helpView(fictionalReview)).toBeNull();
    expect(helpView({ help: { v: 1 } })).toBeNull();
    expect(helpView({ help: { ...fictionalReviewV2.help, v: 9 } })).toBeNull();
    const view = helpView(fictionalReviewV2);
    expect(view.trend.chip).toBe('5 / 6 paremini');
    expect(view.trend.unreliable[0]).toBe('29.11: Mari rääkis vaid 2 min, selle tunni vigade arv ei ole usaldusväärne.');
    expect(view.trend.rows.find((r) => r.key === 'errorsPer100').cells).toEqual(['6,1', '—', '5,6', '4,7']);
    expect(view.trend.rows.find((r) => r.key === 'errorsPer100').todayCell).toBe('3,0');
  });
});

describe('„Kas tund aitas?” block', () => {
  it('shows the verdict, the four boxes and ▶ moments as in the mockup', () => {
    const onPlay = vi.fn();
    render(<LessonHelp review={fictionalReviewV2} play={{ canPlay: true, playingId: null, onPlay }} />);
    const block = screen.getByRole('region', { name: 'Kas tund aitas?' });
    expect(within(block).getByText('Pigem jah')).toBeTruthy();
    expect(within(block).getByText(/ütles 4 parandust 5-st kohe õigesti järele/)).toBeTruthy();
    expect(within(block).getByText('võrdlus: 4 eelmist tundi')).toBeTruthy();
    expect(within(block).getByText('tund ≠ märge')).toBeTruthy();
    expect(within(block).getByText('0 / 15')).toBeTruthy();
    expect(within(block).getByText('struktuur paranes tunni jooksul')).toBeTruthy();
    expect(within(block).getByText('4 / 5')).toBeTruthy();
    expect(within(block).getByText(/Hiljem ise veel 2×/)).toBeTruthy();
    expect(within(block).getByText('5 / 6 paremini')).toBeTruthy();
    expect(within(block).getByText('3 / 15')).toBeTruthy();
    expect(within(block).getByText('Kordub kolmandat tundi:')).toBeTruthy();
    expect(within(block).getByText('täna · 8')).toBeTruthy();
    expect(within(block).getByText(/täna 5 lauset „kontrolli”/)).toBeTruthy();
    fireEvent.click(within(block).getByRole('button', { name: 'Kuula kohta 24:49' }));
    expect(onPlay).toHaveBeenCalledWith('up1', 1489000);
  });
  it('„Andmeid vähe”: the honest short line, empty boxes say why', () => {
    render(<LessonHelp review={{ ...fictionalReviewV2, help: fictionalLittleHelp }} />);
    const block = screen.getByRole('region', { name: 'Kas tund aitas?' });
    expect(within(block).getByText('Andmeid vähe')).toBeTruthy();
    expect(within(block).getByText(/Varasemaid analüüsitud tunde ei ole/)).toBeTruthy();
    expect(within(block).getByText('Eelmist analüüsitud tundi ei ole.')).toBeTruthy();
    expect(within(block).queryByRole('button')).toBeNull();
  });
  it('the review page: the block between the numbers and „Mis oli hea”; a v1 review renders without it', async () => {
    const teacher = { uid: 't-lab', email: 'teacher@example.com', roles: ['teacher'] };
    const page = (review) => render(<AuthContext.Provider value={{ user: teacher }}><MemoryRouter initialEntries={['/tagasiside/lab-rec_0']}><Routes>
      <Route path="/tagasiside/:recordingId" element={<TeacherReviewPage service={{ review: async () => review, response: async () => null, recordingParts: async () => [], audioUrl: async () => 'blob:a' }} />} />
    </Routes></MemoryRouter></AuthContext.Provider>);
    const { unmount } = page(fictionalReviewV2);
    const block = await screen.findByRole('region', { name: 'Kas tund aitas?' });
    const good = screen.getByRole('region', { name: 'Mis oli hea' });
    expect(block.compareDocumentPosition(good) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    unmount();
    page(fictionalReview);
    await waitFor(() => expect(screen.getByRole('region', { name: 'Mis oli hea' })).toBeTruthy());
    expect(screen.queryByRole('region', { name: 'Kas tund aitas?' })).toBeNull();
  });
});
