import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import GroupPricePanel from './GroupPricePanel.jsx';

const group = { id: 'g', subject: 'Eesti keel', lessons: [{ id: 'l', day: 'Sun', duration: 120, recurring: true }] };
const members = [{ id: 'a', name: 'Laps A' }, { id: 'b', name: 'Laps B' }, { id: 'c', name: 'Laps C' }, { id: 'd', name: 'Laps D' }];
const gp = (cents) => ({ 'Eesti keel': { lessonPriceCents: cents, lessonMinutes: 120 } });
const plans = [
  { studentId: 'a', lessonPriceCents: 4000, weeklyLessons: 1, lessonMinutes: 120, billingMode: 'package', groupPrices: gp(4000) },
  { studentId: 'b', lessonPriceCents: 4000, weeklyLessons: 1, lessonMinutes: 120, billingMode: 'package', groupPrices: gp(4000) },
  { studentId: 'c', lessonPriceCents: 3000, weeklyLessons: 1, lessonMinutes: 120, billingMode: 'package', groupPrices: gp(3000) },
];
const admin = { uid: 'u', roles: ['admin'] };

describe('GroupPricePanel', () => {
  it('shows the group price, the own price and a missing one; saving writes only the children whose price changes', async () => {
    const save = vi.fn(async () => ({}));
    render(<GroupPricePanel group={group} members={members} user={admin} planRepository={{ list: async () => plans, save }} tokensRepository={{ listCountedPackages: async () => [] }} />);
    expect(await screen.findByLabelText('Hind lapsevanemale (€ ühe tunni eest)')).toHaveValue('40');
    expect(screen.getAllByText('grupi hind')).toHaveLength(2);
    expect(screen.getByText('oma hind')).toBeInTheDocument();
    expect(screen.getByText('hind puudub')).toBeInTheDocument();
    // the own price (C) is not chosen; A and B already have 40 €: only D changes
    expect(screen.getByLabelText('Vali Laps C')).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta hind valitud lastele (1)' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Salvestatud 1 lapse hind.'));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0]).toEqual(members[3]);
    expect(save.mock.calls[0][1]).toMatchObject({ lessonPrice: '40', lessonMinutes: 120, billingMode: 'package', groupPrices: { 'Eesti keel': { lessonPrice: '40', lessonMinutes: 120 } } });
  });

  it('a new price goes to every chosen child, the own price too when ticked', async () => {
    const save = vi.fn(async () => ({}));
    render(<GroupPricePanel group={group} members={members} user={admin} planRepository={{ list: async () => plans, save }} tokensRepository={{ listCountedPackages: async () => [] }} />);
    fireEvent.change(await screen.findByLabelText('Hind lapsevanemale (€ ühe tunni eest)'), { target: { value: '45' } });
    fireEvent.click(screen.getByLabelText('Vali Laps C'));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta hind valitud lastele (4)' }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(4));
    expect(save.mock.calls[2][1].groupPrices['Eesti keel']).toMatchObject({ lessonPrice: '45' });
    expect(save.mock.calls[2][3]).toBe(plans[2]);
  });
});
