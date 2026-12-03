import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import TokenInvoiceDialog from './TokenInvoiceDialog.jsx';
import { groupPackageDefault } from './tokenInvoiceRows.js';

// owner 2026-12-02: a child who only goes to the Sunday group gets a package for all Sundays of the month by default
const sundayGroup = { id: 'g', name: 'Pühapäeva grupp', subject: 'Eesti keel', teacherUid: 't', students: ['kid', 'mix'], studentLessonMap: { kid: ['l'], mix: ['l'] }, lessons: [{ id: 'l', day: 'Sun', time: '10:00', startDate: '2026-12-02', duration: 120, recurring: true }] };
const groupOnly = { studentId: 'kid', billingMode: 'package', groupPrices: { 'Eesti keel': { lessonPriceCents: 2400, lessonMinutes: 120 } } };

describe('group package default', () => {
  it('counts the Sundays of the month for a group-only card', () => {
    expect(groupPackageDefault({ groups: [sundayGroup], studentId: 'kid', month: '2026-12' })).toEqual({ lessons: 4, groupName: 'Pühapäeva grupp', month: '2026-12' });
    expect(groupPackageDefault({ groups: [sundayGroup], studentId: 'kid', month: '2027-01' }).lessons).toBe(5);
  });

  it('leaves a child with individual lessons that month and a child off the group to the admin; a cancelled Sunday is not counted', () => {
    const tuesdays = [{ id: 's1', studentId: 'mix', recurring: true, day: 'Tue', time: '17:00', startDate: '2026-11-10', status: 'Planeeritud' }];
    expect(groupPackageDefault({ groups: [sundayGroup], studentId: 'mix', schedule: tuesdays, month: '2026-12' })).toBeNull();
    // an individual series that ended before the month does not count
    expect(groupPackageDefault({ groups: [sundayGroup], studentId: 'mix', schedule: [{ ...tuesdays[0], endDate: '2026-11-30' }], month: '2026-12' }).lessons).toBe(4);
    expect(groupPackageDefault({ groups: [sundayGroup], studentId: 'other', month: '2026-12' })).toBeNull();
    const cancelled = { ...sundayGroup, lessons: [{ ...sundayGroup.lessons[0], excludedDates: ['2026-12-27'] }] };
    expect(groupPackageDefault({ groups: [cancelled], studentId: 'kid', month: '2026-12' }).lessons).toBe(3);
  });

  it('the dialog picks N and the group form when such a card is chosen', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-02T12:00:00'));
    try {
      const card = { id: 'kid', name: 'Mia', subject: 'Eesti keel', enrollments: [{ subject: 'Eesti keel', format: 'group' }], parentName: 'Kati', parentEmail: 'kati@example.com', active: true };
      render(<TokenInvoiceDialog studentCards={[card]} plans={[groupOnly]} api={{ createTokens: vi.fn() }} tokensApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} directionsService={{ list: vi.fn().mockResolvedValue([]) }} groupsApi={{ list: vi.fn().mockResolvedValue([sundayGroup]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} />);
      fireEvent.click(screen.getByRole('button', { name: /Tunnipakett/ }));
      await waitFor(() => expect(screen.getByLabelText('Õpilane')).toBeInTheDocument());
      await act(async () => { await Promise.resolve(); });
      fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'kid' } });
      await waitFor(() => expect(screen.getByLabelText('Tundide arv')).toHaveValue(4));
      expect(screen.getByText(/Grupp „Pühapäeva grupp”: 4 tundi kuus/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
