import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Rollimang from './Rollimang.jsx';
import { useRollimang } from './useRollimang.js';
import { memoryGameService } from './memoryGameService.js';

vi.mock('../../../components/ui/ConfirmHost.jsx', () => ({ askConfirm: async () => true }));

const MEMBERS = [['u1', 'Anna'], ['u2', 'Boris'], ['u3', 'Kati'], ['u4', 'Dima']].map(([studentUid, studentName]) => ({ studentUid, studentName, studentId: `s-${studentUid}` }));
const room = { title: 'TNMT', members: MEMBERS, memberUids: MEMBERS.map((member) => member.studentUid) };
const timer = { actions: { start: vi.fn(), stop: vi.fn() }, active: false, remainingMs: 0, countdown: null };

function Seat({ uid, service, teacher = false }) {
  const user = { uid, displayName: uid };
  const rm = useRollimang({ roomId: 'room1', user, teacher, playerUids: room.memberUids, timer, service });
  return <div data-testid={`seat-${uid}`}><Rollimang rm={rm} teacher={teacher} user={user} room={room} timer={timer} onHide={() => {}} /></div>;
}

const seat = (uid) => within(screen.getByTestId(`seat-${uid}`));
const click = async (element) => { await act(async () => { fireEvent.click(element); }); };

describe('Rollimäng — a whole game on one shared (fake) Firestore', () => {
  let service;
  beforeEach(() => {
    service = memoryGameService();
    // the deck [maffia, komissar, arst, linlane] stays in order: u1 maffia, u2 komissar, u3 arst, u4 linlane
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it('deals secret roles, plays a night, a day and a vote to the town\'s win', async () => {
    render(<><Seat uid="t" teacher service={service} />{MEMBERS.map((member) => <Seat key={member.studentUid} uid={member.studentUid} service={service} />)}</>);
    // before the start the students see nothing
    expect(screen.queryAllByRole('region', { name: 'Rollimäng' })).toHaveLength(1);
    await click(seat('t').getByRole('button', { name: /Jaga rollid ja alusta/ }));
    const roles = service.docs.get('liveGames/room1/key/state').roles;
    expect(roles).toEqual({ u1: 'maffia', u2: 'komissar', u3: 'arst', u4: 'linlane' });
    // the public doc has no living role in it
    expect(JSON.stringify(service.docs.get('liveGames/room1'))).not.toMatch(/"u[1-4]":"(maffia|komissar|arst|linlane)"/);

    // each student sees his own card only (and the Russian hint)
    expect(seat('u1').getByText('MAFFIA')).toBeTruthy();
    expect(seat('u1').getByText(/Мафия/)).toBeTruthy();
    expect(seat('u4').getByText('LINLANE')).toBeTruthy();
    expect(seat('u4').queryByText('MAFFIA')).toBeNull();
    // the teacher sees every role
    expect(seat('t').getByText('MAFFIA')).toBeTruthy();
    expect(seat('t').getByText('KOMISSAR')).toBeTruthy();

    // night: maffia → Dima, the doctor saves Kati, the komissar checks Anna
    await click(seat('u1').getByRole('button', { name: /Dima/ }));
    await click(seat('u3').getByRole('button', { name: /Sina/ }));
    await click(seat('u2').getByRole('button', { name: /Anna/ }));
    expect(seat('u2').getByRole('status').textContent).toMatch(/Anna: MAFFIA/);
    expect(seat('u4').queryByRole('button', { name: /Anna/ })).toBeNull();
    expect(seat('t').getByText('„maffia”')).toBeTruthy();
    expect(seat('t').getByText(/valikut tehtud/)).toBeTruthy();

    // morning: Dima is gone, his role is shown; he becomes a ghost
    await click(seat('t').getByRole('button', { name: /Hommik/ }));
    expect(service.docs.get('liveGames/room1').alive).toEqual(['u1', 'u2', 'u3']);
    expect(seat('u1').getByText('Dima on kadunud')).toBeTruthy();
    expect(seat('u4').getByText('Sa oled vaim')).toBeTruthy();

    // day: the queue, the ghost speaks last; the teacher's note
    await click(seat('t').getByRole('button', { name: /Päev/ }));
    expect(service.docs.get('liveGames/room1').queue).toEqual(['u1', 'u2', 'u3', 'u4']);
    expect(seat('u1').getByText('Sinu kord!')).toBeTruthy();
    fireEvent.change(seat('t').getByLabelText('Märge'), { target: { value: '„ta olevad” → olevat' } });
    await click(seat('t').getByRole('button', { name: '+ Märge' }));
    expect(service.docs.get('liveGames/room1/key/state').notes).toHaveLength(1);

    // vote: the ghost cannot vote; Anna goes out → the town wins
    await click(seat('t').getByRole('button', { name: /Hääletus/ }));
    expect(seat('u4').queryByRole('button', { name: /Anna/ })).toBeNull();
    await click(seat('u2').getByRole('button', { name: /Anna/ }));
    await click(seat('u3').getByRole('button', { name: /Anna/ }));
    await click(seat('u1').getByRole('button', { name: /Kati/ }));
    expect(service.docs.get('liveGames/room1').votes).toEqual({ u2: 'u1', u3: 'u1', u1: 'u3' });
    await click(seat('t').getByRole('button', { name: 'Lõpeta hääletus' }));
    const end = service.docs.get('liveGames/room1');
    expect(end).toMatchObject({ phase: 'end', winner: 'linn' });
    expect(seat('u4').getAllByText('Linn võitis!').length).toBeGreaterThan(0);
    await click(seat('t').getByRole('button', { name: 'Näita märkmeid kõigile' }));
    expect(seat('u2').getByText('„ta olevad” → olevat')).toBeTruthy();

    // „Lõpeta mäng” after the end closes the game for everyone (2026-12-20: the rules refused it — the end doc shows
    // the living players' roles — and the students kept the end screen)
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    try { await click(seat('t').getByRole('button', { name: 'Lõpeta mäng' })); } finally { confirm.mockRestore(); }
    expect(service.docs.get('liveGames/room1')).toMatchObject({ phase: 'off', revealed: {} });
    expect(seat('u2').queryByText('Linn võitis!')).toBeNull();
  });

  it('the rules: everyone can open them, the teacher shows them to all', async () => {
    render(<><Seat uid="t" teacher service={service} /><Seat uid="u1" service={service} /></>);
    await click(seat('t').getByRole('button', { name: /Jaga rollid ja alusta/ }));
    expect(seat('u1').queryByRole('dialog', { name: 'Reeglid' })).toBeNull();
    await click(seat('t').getByRole('button', { name: 'Näita reegleid kõigile' }));
    expect(seat('u1').getByRole('dialog', { name: 'Reeglid' })).toBeTruthy();
    expect(seat('u1').getByText(/Город побеждает/)).toBeTruthy();
  });

  it('the card hides itself after 5 s and shows again on a tap', async () => {
    vi.useFakeTimers();
    try {
      render(<><Seat uid="t" teacher service={service} /><Seat uid="u1" service={service} /></>);
      await click(seat('t').getByRole('button', { name: /Jaga rollid ja alusta/ }));
      expect(seat('u1').getByText('MAFFIA')).toBeTruthy();
      act(() => { vi.advanceTimersByTime(5100); });
      expect(seat('u1').queryByText('MAFFIA')).toBeNull();
      await click(seat('u1').getByRole('button', { name: /puuduta, et näha/ }));
      expect(seat('u1').getByText('MAFFIA')).toBeTruthy();
    } finally { vi.useRealTimers(); }
  });
});

describe('Punker — a whole game on one shared (fake) Firestore', () => {
  let service;
  beforeEach(() => { service = memoryGameService(); vi.spyOn(Math, 'random').mockReturnValue(0.999); });
  afterEach(() => { vi.restoreAllMocks(); });
  const doc = () => service.docs.get('liveGames/room1');

  it('cards in the private docs, open → speak → talk → secret vote → the outside world → the fate of the bunker', async () => {
    render(<><Seat uid="t" teacher service={service} />{MEMBERS.map((member) => <Seat key={member.studentUid} uid={member.studentUid} service={service} />)}</>);
    await click(seat('t').getByRole('button', { name: /Punker/ }));
    await click(seat('t').getByRole('button', { name: /Läänemeri tõusis/ }));
    await click(seat('t').getByRole('button', { name: /Jaga kaardid ja alusta/ }));
    expect(doc()).toMatchObject({ scenario: 'punker-b2', phase: 'open', seats: 2, world: 'meri', revealed: {}, opened: {} });
    const cards = service.docs.get('liveGames/room1/key/state').cards;
    expect(Object.keys(cards.u1)).toHaveLength(6);
    expect(service.docs.get('liveGames/room1/roles/u1').cards).toEqual(cards.u1);
    // no hidden card in the public doc
    Object.values(cards.u2).forEach((id) => expect(JSON.stringify(doc())).not.toContain(id));

    // round 1: only the profession can be opened
    expect(seat('u1').getByText('Minu kaardid')).toBeTruthy();
    expect(seat('u1').queryByRole('button', { name: /Fakt/ })).toBeNull();
    await click(seat('u1').getByRole('button', { name: /Amet/ }));
    await click(seat('u1').getByRole('button', { name: /Ava kaart: Amet/ }));
    expect(Object.keys(doc().opened.u1)).toEqual(['amet']);
    expect(doc().turn.u1).toBe(1);

    // „Kõne”: the others' professions are opened by the teacher; the queue
    await click(seat('t').getByRole('button', { name: /Kõne/ }));
    expect(doc()).toMatchObject({ phase: 'speak', queue: ['u1', 'u2', 'u3', 'u4'] });
    expect(Object.keys(doc().opened)).toHaveLength(4);
    expect(seat('u1').getByText('sinu kord')).toBeTruthy();
    expect(seat('u1').getByText('Kuna ma oskan …, siis …')).toBeTruthy();
    // a bonus card while speaking
    await click(seat('u1').getByRole('button', { name: /Hobi/ }));
    await click(seat('u1').getByRole('button', { name: /Boonus/ }));
    expect(Object.keys(doc().opened.u1).sort()).toEqual(['amet', 'hobi']);
    // the teacher's event and note
    await click(seat('t').getByRole('button', { name: 'Saada sündmus' }));
    expect(doc().event.round).toBe(1);
    expect(seat('u3').getAllByText(/Sündmus:/).length).toBeGreaterThan(0);
    fireEvent.change(seat('t').getByLabelText('Märge'), { target: { value: '∗ma olen kasulik punkris → punkrile' } });
    await click(seat('t').getByRole('button', { name: '+ VIGA' }));
    expect(service.docs.get('liveGames/room1/key/state').notes).toHaveLength(1);

    // talk → secret vote (+ a sentence)
    await click(seat('t').getByRole('button', { name: /Arutelu/ }));
    await click(seat('t').getByRole('button', { name: /Hääletus/ }));
    expect(seat('u2').getByText('Keda punkrisse EI võeta?')).toBeTruthy();
    for (const voter of ['u2', 'u3', 'u4']) await click(seat(voter).getByRole('button', { name: /Anna/ }));
    await click(seat('u1').getByRole('button', { name: /Kati/ }));
    fireEvent.change(seat('u2').getByLabelText('Põhjendus'), { target: { value: 'Ma hääletan Anna vastu, sest ta norskab.' } });
    await click(seat('u2').getByRole('button', { name: 'Saada' }));
    expect(doc().votes).toEqual({});
    expect(doc().voted).toBe(4);
    expect(seat('t').getByText(/ta norskab/)).toBeTruthy();
    await click(seat('t').getByRole('button', { name: 'Lõpeta hääletus' }));
    expect(doc().alive).toEqual(['u2', 'u3', 'u4']);
    expect(doc().opened.u1).toEqual(cards.u1);

    // round 2: Anna is the outside world
    await click(seat('t').getByRole('button', { name: /Järgmine voor/ }));
    expect(seat('u1').getByText('🌍 Välismaailm')).toBeTruthy();
    expect(seat('u1').getByText(/Raadiouudis/)).toBeTruthy();
    await click(seat('u2').getByRole('button', { name: /Vanus/ }));
    await click(seat('u2').getByRole('button', { name: /Ava kaart: Vanus/ }));
    await click(seat('t').getByRole('button', { name: /Kõne/ }));
    expect(doc().queue).toEqual(['u3', 'u4', 'u2', 'u1']);
    await click(seat('t').getByRole('button', { name: /Arutelu/ }));
    await click(seat('t').getByRole('button', { name: /Hääletus/ }));
    for (const voter of ['u3', 'u4']) await click(seat(voter).getByRole('button', { name: /Boris/ }));
    await click(seat('u2').getByRole('button', { name: /Kati/ }));
    await click(seat('t').getByRole('button', { name: 'Lõpeta hääletus' }));

    // 2 seats → the end: all cards open, the story, the outside world's vote
    expect(doc()).toMatchObject({ phase: 'end', alive: ['u3', 'u4'] });
    expect(doc().opened).toEqual(cards);
    expect(seat('t').getByText('Punkri saatus')).toBeTruthy();
    expect(seat('t').getByText(/hiljem:/)).toBeTruthy();
    await click(seat('u1').getByRole('button', { name: 'Ei, vale' }));
    expect(doc().fate).toEqual({ jah: 0, ei: 1 });
    await click(seat('t').getByRole('button', { name: 'Näita märkmeid kõigile' }));
    expect(seat('u4').getByText('∗ma olen kasulik punkris → punkrile')).toBeTruthy();
  });

  it('the Punker rules in Estonian and Russian', async () => {
    render(<><Seat uid="t" teacher service={service} /><Seat uid="u1" service={service} /></>);
    await click(seat('t').getByRole('button', { name: /Punker/ }));
    await click(seat('t').getByRole('button', { name: /Jaga kaardid ja alusta/ }));
    await click(seat('t').getByRole('button', { name: 'Näita reegleid kõigile' }));
    expect(seat('u1').getByRole('dialog', { name: 'Reeglid' })).toBeTruthy();
    expect(seat('u1').getByText(/Внешний мир/)).toBeTruthy();
  });
});
