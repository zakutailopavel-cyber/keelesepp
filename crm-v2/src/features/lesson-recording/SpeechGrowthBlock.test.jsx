import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SpeechGrowthView } from './SpeechGrowthBlock.jsx';
import KokkuvoteTab from '../students/KokkuvoteTab.jsx';
import { groupRecordings } from './lessonTimeline.js';
import { kokkuvoteFixture } from '../../test/kokkuvoteLab/fixture.js';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';

// fictional learner only (public repo)
const lessons = groupRecordings(speechGrowthRecordings());

describe('SpeechGrowthBlock („Kõne areng”)', () => {
  it('shows every measure „algus → praegu” with the direction, the thin lessons grey, and opens the picked lesson', () => {
    const onOpen = vi.fn();
    render(<SpeechGrowthView lessons={lessons} studentName="Mari Tamm" onOpen={onOpen} />);
    expect(screen.getByRole('heading', { name: 'Kõne areng' })).toBeInTheDocument();
    expect(screen.getByText(/24 tundi profiiliga · 8\. sept → 8\. dets/)).toBeInTheDocument();
    expect(document.querySelectorAll('.speech-growth__row')).toHaveLength(7);
    expect(document.querySelector('[data-row="length"] .speech-growth__chip').textContent).toBe('kasvab');
    // 24 lesson dots + 2 grey ones per row
    expect(document.querySelectorAll('[data-row="length"] .speech-growth__dot:not(.is-thin)')).toHaveLength(24);
    expect(document.querySelectorAll('[data-row="length"] .speech-growth__dot.is-thin')).toHaveLength(2);
    // the newest lesson is picked first; a click picks another one, the button opens it
    expect(screen.getByText(/Valitud:/).textContent).toMatch(/8\. dets · Tund 24/);
    fireEvent.click(document.querySelectorAll('[data-row="length"] .speech-growth__dot:not(.is-thin)')[0]);
    expect(screen.getByText(/Valitud:/).textContent).toMatch(/8\. sept · Tund 1/);
    fireEvent.click(screen.getByRole('button', { name: /Ava „Tunni analüüs”/ }));
    expect(onOpen).toHaveBeenCalledWith('kr01');
    fireEvent.click(screen.getByRole('button', { name: 'Viimased 10' }));
    expect(screen.getByText(/10 tundi profiiliga/)).toBeInTheDocument();
  });

  it('is in „Kokkuvõte” for an admin only', async () => {
    const fx = kokkuvoteFixture();
    const repository = { ...fx.repository, recordings: async () => speechGrowthRecordings() };
    const user = { uid: 't1', displayName: 'Õpetaja' };
    const { unmount } = render(<MemoryRouter><KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin repository={repository} now={fx.now} /></MemoryRouter>);
    await screen.findByRole('heading', { name: 'Kõne areng' }, { timeout: 4000 });
    // „Kõne tase”: level now, the course target A2→B1 with 6 measures, months, one sentence, „not an exam”
    expect(screen.getByText('Kõne tase praegu · hinnang')).toBeInTheDocument();
    expect(screen.getByText(/usaldus: kindel/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kursuse siht · A2→B1' })).toBeInTheDocument();
    expect(document.querySelectorAll('.speech-level__rows li')).toHaveLength(6);
    expect(document.querySelectorAll('.speech-level__pt')).toHaveLength(4);
    // the same sentence is also in „Õpilase pilt” at the top of the tab: here the one in „Kõne areng”
    const growth = screen.getByRole('heading', { name: 'Kõne areng' }).closest('section');
    expect(within(growth).getByText(/^Taset tõstsid/)).toBeInTheDocument();
    expect(screen.getByText(/mitte eksam/)).toBeInTheDocument();
    unmount();
    render(<MemoryRouter><KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin={false} repository={repository} now={fx.now} /></MemoryRouter>);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    expect(screen.queryByRole('heading', { name: 'Kõne areng' })).toBeNull();
  });
});
