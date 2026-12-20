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

describe('Punker — „Välismaailma käigud” and the absurd deck on one shared (fake) Firestore', () => {
  let service;
  beforeEach(() => { service = memoryGameService(); vi.spyOn(Math, 'random').mockReturnValue(0.999); timer.actions.start.mockClear(); });
  afterEach(() => { vi.restoreAllMocks(); });
  const doc = () => service.docs.get('liveGames/room1');
  const cards = () => service.docs.get('liveGames/room1/key/state').cards;
  const update = async (patch) => { await act(async () => { await service.update('room1', patch); }); };

  // a game in the „Arutelu” of round 2: Anna (u1) is out, Boris, Kati and Dima are candidates
  async function annaOutside(extra = {}) {
    render(<><Seat uid="t" teacher service={service} />{MEMBERS.map((member) => <Seat key={member.studentUid} uid={member.studentUid} service={service} />)}</>);
    await click(seat('t').getByRole('button', { name: /Punker/ }));
    await click(seat('t').getByRole('button', { name: /Läänemeri tõusis/ }));
    await click(seat('t').getByRole('button', { name: /Jaga kaardid ja alusta/ }));
    await update({ round: 2, phase: 'talk', alive: ['u2', 'u3', 'u4'], opened: { u1: cards().u1 }, ...extra });
  }
  // Anna picks her move on the phone
  async function annaPicks(move, { who = '', item = '' } = {}) {
    await click(seat('u1').getByRole('button', { name: new RegExp(move) }));
    if (who) await click(within(seat('u1').getByRole('group', { name: 'Kellele?' })).getByRole('button', { name: who }));
    if (item) await click(within(seat('u1').getByRole('group', { name: 'Mida sa tegid?' })).getByRole('button', { name: new RegExp(item) }));
    await click(seat('u1').getByRole('button', { name: new RegExp(`Saada õpetajale: ${move}`) }));
  }

  it('the setup: „Absurdne” deck deals funny cards; „Juhuslik” disaster comes from the same set', async () => {
    render(<><Seat uid="t" teacher service={service} /><Seat uid="u1" service={service} /></>);
    await click(seat('t').getByRole('button', { name: /Punker/ }));
    expect(seat('t').getByRole('group', { name: 'Kaardipakk' })).toBeTruthy();
    expect(seat('t').getByRole('button', { name: /Zombid Tartus/ })).toBeTruthy();
    expect(seat('t').getByRole('button', { name: /IKEA ladu/ })).toBeTruthy();
    await click(seat('t').getByRole('button', { name: /Absurdne/ }));
    await click(seat('t').getByRole('button', { name: /Jaga kaardid ja alusta/ }));
    expect(doc()).toMatchObject({ deck: 'absurdne', world: 'saasked', bunker: 'kaubamaja' });
    expect(Object.values(cards().u1).every((id) => id.includes('-x-'))).toBe(true);
    expect(seat('t').getAllByText(/Hiiglaslikud sääsed/).length).toBeGreaterThan(0);
    // Anna's phone shows her funny profession with the Russian hint
    expect(seat('u1').getByText('Minu kaardid')).toBeTruthy();
    expect(seat('u1').getAllByText(/[а-я]/).length).toBeGreaterThan(0);
  });

  it('„Kuulujutt”: Anna picks Kati → the teacher sees it and starts it → banner for all, Kati must defend herself', async () => {
    await annaOutside();
    expect(seat('u1').getByRole('group', { name: 'Välismaailma käik' })).toBeTruthy();
    expect(seat('t').getByText(/valib …/)).toBeTruthy();
    await annaPicks('Kuulujutt', { who: 'Kati' });
    expect(seat('u1').getByText(/Valitud: 🗣️ Kuulujutt → Kati/)).toBeTruthy();
    // still secret: not in the public doc
    expect(JSON.stringify(doc())).not.toContain('kuulujutt');
    expect(seat('t').getByText(/Kuulujutt → Kati/)).toBeTruthy();
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(doc().wm).toMatchObject({ kind: 'kuulujutt', by: 'u1', who: 'u3' });
    expect(timer.actions.start).toHaveBeenCalledWith(30_000, 'Rollimäng');
    ['t', 'u2', 'u4'].forEach((uid) => expect(seat(uid).getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Ma kuulsin, et Kati olevat/));
    expect(seat('u3').getByText('🗣️ Sinu kohta levib kuulujutt!')).toBeTruthy();
    expect(seat('u3').getAllByText(/See ei ole tõsi, sest/).length).toBeGreaterThan(0);
    expect(seat('u1').getByText(/Sinu käik käib!/)).toBeTruthy();
    expect(seat('u1').getByText(/on käivitatud/)).toBeTruthy();
    await click(seat('t').getByRole('button', { name: 'Sulge' }));
    expect(doc().wm).toBeNull();
    expect(seat('u3').queryByText('🗣️ Sinu kohta levib kuulujutt!')).toBeNull();
  });

  it('„Koputus”: Anna knocks, the bunker votes her back in, then votes Dima out instead — the seats stay', async () => {
    await annaOutside();
    await annaPicks('Koputus');
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(seat('u2').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Anna koputab: „Laske mind sisse! Mul on …”/);
    expect(seat('u1').getByText(/Laske mind sisse! Mul on … Ma oskan/)).toBeTruthy();
    await click(seat('t').getByRole('button', { name: /Hääletus: kas lasta sisse/ }));
    await click(seat('u2').getByRole('button', { name: 'Jah, laseme sisse' }));
    await click(seat('u3').getByRole('button', { name: 'Jah, laseme sisse' }));
    await click(seat('u4').getByRole('button', { name: 'Ei' }));
    expect(doc().wm.answers).toEqual({ u2: 'jah', u3: 'jah', u4: 'ei' });
    expect(seat('t').getByText(/jah 2 · ei 1/)).toBeTruthy();
    await click(seat('t').getByRole('button', { name: 'Lõpeta hääletus' }));
    expect(doc().alive).toEqual(['u2', 'u3', 'u4', 'u1']);
    // the swap vote: Anna votes too (not for herself), Dima not for himself
    expect(seat('u4').queryByRole('button', { name: 'Dima' })).toBeNull();
    for (const voter of ['u1', 'u2', 'u3']) await click(seat(voter).getByRole('button', { name: 'Dima' }));
    await click(seat('u4').getByRole('button', { name: 'Kati' }));
    await click(seat('t').getByRole('button', { name: 'Dima · 3' }));
    expect(doc().alive).toEqual(['u2', 'u3', 'u1']);
    expect(doc().seats).toBe(2);
    expect(doc().opened.u4).toEqual(cards().u4);
    expect(seat('t').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Anna tuli punkrisse tagasi, Dima läks välja/);
    expect(seat('u4').getByText('🌍 Välismaailm')).toBeTruthy();
    expect(seat('u1').getByText('Minu kaardid')).toBeTruthy();
  });

  it('„Saboteerimine”: Anna puts salt into the well; not solved → the teacher breaks Boris\'s open useful card', async () => {
    await annaOutside();
    await update({ opened: { u1: cards().u1, u2: { amet: 'amet-arst' } } });
    await annaPicks('Saboteerimine', { item: 'Panin kaevu soola' });
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(timer.actions.start).toHaveBeenCalledWith(60_000, 'Rollimäng');
    expect(seat('u3').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Panin kaevu soola!” — Lahendage probleem!/);
    expect(doc().sabotaged).toEqual(['u1']);
    await click(seat('t').getByRole('button', { name: '❌ Ei lahendatud' }));
    expect(seat('t').getByRole('button', { name: 'Kati' }).disabled).toBe(true);
    await click(within(seat('t').getByRole('group', { name: 'Kelle kaart?' })).getByRole('button', { name: 'Boris' }));
    await click(seat('t').getByRole('button', { name: /💥 perearst/ }));
    expect(doc().broken).toEqual({ u2: { amet: true } });
    expect(seat('t').getByText('katki')).toBeTruthy();
    expect(seat('u4').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Boris kaart „perearst” on katki/);
  });

  it('„Saboteerimine” solved: nothing breaks', async () => {
    await annaOutside();
    await annaPicks('Saboteerimine', { item: 'Lasin rotid sisse' });
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    await click(seat('t').getByRole('button', { name: '✅ Lahendatud' }));
    expect(doc().broken).toEqual({});
    expect(seat('u2').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Punker lahendas probleemi/);
  });

  it('„Altkäemaks”: only Boris gets Nõus / Ei ole nõus; the teacher sees his answer', async () => {
    await annaOutside();
    await annaPicks('Altkäemaks', { who: 'Boris' });
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(seat('u2').getByText(/Anna pakub sulle altkäemaksu/)).toBeTruthy();
    expect(seat('u3').queryByRole('button', { name: 'Nõus' })).toBeNull();
    expect(seat('u3').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/Kui sa hääletad … vastu, siis ma annan sulle oma …/);
    await click(seat('u2').getByRole('button', { name: 'Nõus' }));
    expect(doc().wm.answers).toEqual({ u2: 'jah' });
    expect(seat('t').getByText('Boris: Nõus')).toBeTruthy();
  });

  it('„Vale uudis”: the bunker believes or not, the teacher reveals „See oli vale!”', async () => {
    await annaOutside();
    await annaPicks('Vale uudis');
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(seat('u2').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/vesi olevat juba taandunud/);
    await click(seat('u2').getByRole('button', { name: 'Usume' }));
    await click(seat('u3').getByRole('button', { name: 'Ei usu' }));
    expect(seat('t').getByText('usume 1 · ei usu 1')).toBeTruthy();
    await click(seat('t').getByRole('button', { name: /See oli vale/ }));
    expect(seat('u4').getByRole('status', { name: 'Välismaailma käik' }).textContent).toMatch(/See oli vale!/);
  });

  it('„Ühine hääl”: in the vote Anna gives the outside world\'s one vote — it decides', async () => {
    await annaOutside();
    await annaPicks('Ühine hääl');
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(doc().joint).toBe(2);
    await click(seat('t').getByRole('button', { name: /Hääletus/ }));
    await click(seat('u2').getByRole('button', { name: /Dima/ }));
    await click(seat('u3').getByRole('button', { name: /Boris/ }));
    await click(seat('u4').getByRole('button', { name: /Kati/ }));
    expect(seat('u1').getByText(/Ühine hääl: keda punkrisse EI võeta/)).toBeTruthy();
    await click(seat('u1').getByRole('button', { name: 'Kati' }));
    expect(seat('t').getByText('🤝 Ühine hääl: Kati')).toBeTruthy();
    await click(seat('t').getByRole('button', { name: 'Lõpeta hääletus' }));
    expect(doc()).toMatchObject({ phase: 'end', alive: ['u2', 'u4'], tally: { u3: 2 } });
  });
});


describe('Punker — „Dünaamika”: the teacher\'s client moves the round on by itself (owner 2026-12-20)', () => {
  let service;
  let stamp = 100;
  beforeEach(() => { service = memoryGameService(); vi.spyOn(Math, 'random').mockReturnValue(0.999); });
  afterEach(() => { vi.restoreAllMocks(); });
  const doc = () => service.docs.get('liveGames/room1');
  const cards = () => service.docs.get('liveGames/room1/key/state').cards;
  const update = async (patch) => { await act(async () => { await service.update('room1', patch); }); };
  const start = vi.fn();
  // the room's countdown as useCountdown gives it: running with time left, or just ended (a new timer each time)
  const running = (ms = 20_000) => ({ actions: { start, stop: vi.fn() }, active: true, running: true, expired: false, remainingMs: ms, countdown: { label: 'Rollimäng', running: true, updatedAt: stamp } });
  const ended = () => { stamp += 1; return { ...running(0), expired: true, countdown: { label: 'Rollimäng', running: true, updatedAt: stamp } }; };
  function Clocked({ uid, clock, teacher = false }) {
    const user = { uid, displayName: uid };
    const rm = useRollimang({ roomId: 'room1', user, teacher, playerUids: room.memberUids, timer: clock, service });
    return <div data-testid={`seat-${uid}`}><Rollimang rm={rm} teacher={teacher} user={user} room={room} timer={clock} onHide={() => {}} /></div>;
  }
  const table = (clock) => <><Clocked uid="t" teacher clock={clock} />{MEMBERS.map((member) => <Clocked key={member.studentUid} uid={member.studentUid} clock={clock} />)}</>;
  async function begin(clock = running()) {
    start.mockClear();
    const view = render(table(clock));
    await click(seat('t').getByRole('button', { name: /Punker/ }));
    await click(seat('t').getByRole('button', { name: /Läänemeri tõusis/ }));
    await click(seat('t').getByRole('button', { name: /Jaga kaardid ja alusta/ }));
    return { tick: async (next) => { await act(async () => { view.rerender(table(next)); }); } };
  }
  const wait = (ms) => act(() => new Promise((resolve) => { globalThis.setTimeout(resolve, ms); }));

  it('„Ava kaart” starts with a 1-minute timer and closes itself 3 s after everyone has opened', async () => {
    await begin();
    expect(start).toHaveBeenCalledWith(60_000, 'Rollimäng');
    expect(seat('t').getByRole('button', { name: /Automaatne · sees/ })).toBeTruthy();
    // 4 players: 20 s of „Ava kaart” left + 4 speeches + „Arutelu” + the vote ≈ 8 min
    expect(seat('t').getByText(/Ava kaart · voor 1\/2 · ~8 min/)).toBeTruthy();
    for (const member of MEMBERS) {
      await click(seat(member.studentUid).getByRole('button', { name: /Amet/ }));
      await click(seat(member.studentUid).getByRole('button', { name: /Ava kaart: Amet/ }));
    }
    expect(doc().phase).toBe('open');
    await wait(3300);
    expect(doc()).toMatchObject({ phase: 'speak', speaker: 0 });
    expect(start).toHaveBeenLastCalledWith(60_000, 'Rollimäng');
  }, 10_000);

  it('the speaker\'s time ends → the next one; after the last → „Arutelu”; its end → „Hääletus”; all voted → closed', async () => {
    const { tick } = await begin();
    await update({ ...doc(), phase: 'speak', queue: ['u1', 'u2', 'u3', 'u4'], speaker: 0, opened: Object.fromEntries(MEMBERS.map((m) => [m.studentUid, { amet: cards()[m.studentUid].amet }])) });
    // Boris waits: who speaks before him, and a ready start from his profession
    expect(seat('u3').getByText(/Valmistu: järgmisena räägib Boris, siis sina\./)).toBeTruthy();
    expect(seat('u2').getByText('⏳ Valmistu: sina räägid järgmisena!')).toBeTruthy();
    expect(seat('u2').getByText(/Valmis algus: „Ma olen /)).toBeTruthy();
    // a still running timer does nothing; „+30 s” adds to it
    await tick(running(12_000));
    expect(doc().speaker).toBe(0);
    await click(seat('t').getByRole('button', { name: '+30 s' }));
    expect(start).toHaveBeenLastCalledWith(42_000, 'Rollimäng');
    // the time is over: the next speaker, once (the same ended timer never moves it twice)
    await tick(ended());
    expect(doc().speaker).toBe(1);
    await tick({ ...running(0), expired: true, countdown: { label: 'Rollimäng', running: true, updatedAt: stamp } });
    expect(doc().speaker).toBe(1);
    await tick(ended());
    await tick(ended());
    expect(doc().speaker).toBe(3);
    await tick(ended());
    expect(doc().phase).toBe('talk');
    expect(start).toHaveBeenLastCalledWith(180_000, 'Rollimäng');
    await tick(ended());
    expect(doc().phase).toBe('vote');
    expect(start).toHaveBeenLastCalledWith(60_000, 'Rollimäng');
    await tick(running(40_000));
    for (const [uid, name] of [['u1', 'Dima'], ['u2', 'Dima'], ['u3', 'Dima'], ['u4', 'Anna']]) await click(seat(uid).getAllByRole('button', { name: new RegExp(name) })[0]);
    expect(doc().result).toBeNull();
    await wait(3300);
    expect(doc().result).toMatchObject({ outUid: 'u4' });
  }, 10_000);

  it('„⚡ Automaatne · väljas”: an ended timer moves nothing (the teacher clicks himself)', async () => {
    const { tick } = await begin();
    await click(seat('t').getByRole('button', { name: /Automaatne · sees/ }));
    expect(seat('t').getByRole('button', { name: /Automaatne · väljas/ })).toBeTruthy();
    await update({ ...doc(), phase: 'talk' });
    await tick(ended());
    expect(doc().phase).toBe('talk');
    await click(seat('t').getByRole('button', { name: /Automaatne · väljas/ }));
  });

  it('a world move holds the round; its end closes it and the speaker\'s paused time comes back', async () => {
    const { tick } = await begin();
    await update({ round: 2, phase: 'speak', alive: ['u2', 'u3', 'u4'], opened: { u1: cards().u1 }, queue: ['u2', 'u3', 'u4', 'u1'], speaker: 0 });
    await tick(running(25_000));
    await click(seat('u1').getByRole('button', { name: /Kuulujutt/ }));
    await click(within(seat('u1').getByRole('group', { name: 'Kellele?' })).getByRole('button', { name: 'Kati' }));
    await click(seat('u1').getByRole('button', { name: /Saada õpetajale: Kuulujutt/ }));
    await click(seat('t').getByRole('button', { name: '▶ Käivita' }));
    expect(start).toHaveBeenLastCalledWith(30_000, 'Rollimäng');
    expect(seat('t').getByText(/Ootab, kuni välismaailma käik lõpeb/)).toBeTruthy();
    // the rumour's 30 s are over: it closes itself, Boris still speaks with his 25 s back
    await tick(ended());
    expect(doc().wm).toBeNull();
    expect(doc().speaker).toBe(0);
    expect(start).toHaveBeenLastCalledWith(25_000, 'Rollimäng');
  });

  it('a phone buzzes when it is his turn and when a world move appears', async () => {
    const vibrate = vi.fn();
    Object.defineProperty(globalThis.navigator, 'vibrate', { value: vibrate, configurable: true });
    await begin();
    expect(vibrate).not.toHaveBeenCalled();
    await update({ ...doc(), phase: 'speak', queue: ['u1', 'u2', 'u3', 'u4'], speaker: 0 });
    // u1 (his turn) — and nobody else
    expect(vibrate).toHaveBeenCalledTimes(1);
    await update({ speaker: 1 });
    expect(vibrate).toHaveBeenCalledTimes(2);
    delete globalThis.navigator.vibrate;
  });

  it('a player back in the bunker with every card open is done in „Ava kaart” (nobody waits for him)', async () => {
    await begin();
    await update({ round: 2, phase: 'open', opened: { u1: cards().u1 }, turn: { u2: 2, u3: 2 } });
    expect(seat('u1').getByText(/Kõik sinu kaardid on avatud/)).toBeTruthy();
    expect(seat('t').getByText(/Ootan: Dima/)).toBeTruthy();
    expect(seat('t').queryByText(/Ootan: Anna/)).toBeNull();
  });
});
