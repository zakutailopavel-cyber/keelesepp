import { useState } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { BLOCKS, checkDocument, createBlock, paletteEntries, scoreDocument, answerProgress } from '../registry.js';
import Sheet from '../Sheet.jsx';
import { sampleDocument } from '../sample.js';
import { rightAnswers } from '../liveLesson.js';
import { answerKeyOf } from '../answerKey.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const doc = (blocks) => ({ ...sampleDocument(), blocks });
const TYPES = ['listings', 'chat', 'routemap', 'decision', 'hints', 'twist', 'calc', 'criteria'];
const card = (root, b) => root.querySelector(`.ws-page [data-block="${b.id}"]`);

function mount(block, { transcripts = null } = {}) {
  const store = { answers: {} };
  function Student() {
    const [answers, setAnswers] = useState({});
    const setAnswer = (k, v) => setAnswers((a) => { const next = { ...a, [k]: v }; store.answers = next; return next; });
    return <Sheet doc={doc([block])} mode="interactive" answers={answers} setAnswer={setAnswer} transcripts={transcripts} />;
  }
  const utils = render(<Student />);
  return { ...utils, store, card: () => card(utils.container, block) };
}

describe('V7 blocks (docs/V7_BLOCKS.md)', () => {
  it('are registered, hidden from the palette, and render interactive and on paper', () => {
    const keys = paletteEntries().map((e) => e.key);
    TYPES.forEach((type) => {
      expect(BLOCKS[type], type).toBeDefined();
      expect(keys, type).not.toContain(type);
      const b = createBlock(type);
      ['interactive', 'print', 'review'].forEach((mode) => {
        const { container, unmount } = render(<Sheet doc={doc([b])} mode={mode} />);
        expect(card(container, b), `${type}/${mode}`).not.toBeNull();
        unmount();
      });
    });
  });

  it('listings draw portal cards with price, facts, costs and contact', () => {
    const b = createBlock('listings');
    const { container } = render(<Sheet doc={doc([b])} mode="print" />);
    const c = card(container, b);
    expect(c.querySelectorAll('.v7-listing')).toHaveLength(1);
    expect(c.querySelector('.v7-price').textContent).toContain('580');
    expect(c.querySelectorAll('.v7-facts > div')).toHaveLength(3);
    expect(c.querySelector('.v7-contact-name').textContent).toContain('Maria');
  });

  it('calc: exact numbers are right, a comma and € are accepted, the key lists every answer', () => {
    const b = createBlock('calc');
    const d = doc([b]);
    const answers = { [`${b.id}:first_0`]: '960 €', [`${b.id}:first_1`]: '780,0', [`${b.id}:first_2`]: '610' };
    const items = scoreDocument(d, answers).perBlock[b.id];
    expect(items.map((i) => [i.key, i.ok])).toEqual([['first_0', true], ['first_1', true], ['first_2', false]]);
    expect(checkDocument(d, answers).score.pct).toBe(67);
    expect(rightAnswers(b)).toEqual(['960', '780', '600']);
  });

  it('decision asks main, backup and why; without a backup only main and why', () => {
    const b = createBlock('decision');
    expect(BLOCKS.decision.answerKeys(b.data)).toEqual(['main', 'backup', 'why']);
    expect(BLOCKS.decision.answerKeys({ ...b.data, askBackup: false })).toEqual(['main', 'why']);
    const h = mount(b);
    fireEvent.click(h.card().querySelectorAll('.v7-options')[0].querySelectorAll('.v7-option')[0]);
    // the main choice cannot also be the backup
    expect(h.card().querySelectorAll('.v7-options')[1].querySelectorAll('.v7-option')[0]).toBeDisabled();
    expect(h.store.answers[`${b.id}:main`]).toBe('A');
    expect(scoreDocument(doc([b]), h.store.answers).perBlock[b.id]).toBeUndefined();
    expect(answerProgress(doc([b]), h.store.answers)).toEqual({ answered: 1, total: 3 });
  });

  it('hints open one step at a time and keep the count as bookkeeping, not an answer', () => {
    const b = createBlock('hints');
    const h = mount(b);
    expect(h.card().querySelectorAll('.v7-hints-list li')).toHaveLength(0);
    fireEvent.click(h.card().querySelector('.v7-hint-btn'));
    expect(h.card().querySelectorAll('.v7-hints-list li')).toHaveLength(1);
    fireEvent.click(h.card().querySelector('.v7-hint-btn'));
    expect(h.card().querySelectorAll('.v7-hints-list li')).toHaveLength(2);
    expect(h.store.answers[`${b.id}:$opened`]).toBe(2);
    expect(answerProgress(doc([b]), h.store.answers).total).toBe(0);
    const paper = render(<Sheet doc={doc([b])} mode="print" />).container;
    expect(card(paper, b).querySelector('.v7-hints.is-print').textContent).toContain('küsi õpetajalt');
    expect(card(paper, b).querySelectorAll('.v7-hints-list li')).toHaveLength(0);
  });

  it('twist is sealed until opened, stamps the time, and is not printed', () => {
    // the title may tell the news (b1v7 module 5: „Uudis! Pank saatis SMS-i.”): sealed and on paper only „Uudis!”
    const b = { ...createBlock('twist') };
    b.data = { ...b.data, title: 'Uudis! Pank saatis SMS-i.' };
    const h = mount(b);
    expect(h.card().textContent).not.toContain('remont');
    expect(h.card().textContent).not.toContain('Pank saatis');
    fireEvent.click(h.card().querySelector('.v7-twist.is-sealed'));
    expect(h.card().textContent).toContain('remont');
    expect(h.card().querySelector('.v7-twist.is-open').textContent).toContain('Pank saatis');
    expect(String(h.store.answers[`${b.id}:$opened`])).toMatch(/^\d{4}-\d\d-\d\dT/);
    const paper = render(<Sheet doc={doc([b])} mode="print" />).container;
    expect(card(paper, b).textContent).not.toContain('remont');
    expect(card(paper, b).textContent).not.toContain('Pank saatis');
    expect(card(paper, b).querySelector('.v7-twist-print')).not.toBeNull();
  });

  it('chat: a voice message text opens on „Näita teksti” — for a learner only after playing; paper never prints it', () => {
    const b = { ...createBlock('chat') };
    b.data = { ...b.data, messages: [{ from: 'm', time: '10.15', audio: { src: '/audio/x.mp3', seconds: 18 }, transcript: 'Üür tuleb maksta viiendaks.' }] };
    const h = mount(b);
    expect(h.card().textContent).not.toContain('viiendaks');
    expect(h.card().querySelector('.v7-script-lock')).not.toBeNull();
    fireEvent(h.card().querySelector('audio'), new globalThis.Event('ended'));
    expect(h.card().textContent).not.toContain('viiendaks');
    fireEvent.click(h.card().querySelector('.v7-script-toggle'));
    expect(h.card().textContent).toContain('viiendaks');
    h.unmount();
    // the teacher too sees the text only on request, so „Kuula ja leia” keeps its point in a live lesson
    const staff = mount(b, { transcripts: { role: 'staff' } });
    expect(staff.card().textContent).not.toContain('viiendaks');
    fireEvent.click(staff.card().querySelector('.v7-script-toggle'));
    expect(staff.card().textContent).toContain('viiendaks');
    staff.unmount();
    const paper = render(<Sheet doc={doc([b])} mode="print" />).container;
    expect(card(paper, b).textContent).not.toContain('viiendaks');
    expect(card(paper, b).querySelector('.v7-voice.is-print').textContent).toContain('õpetaja mängib');
  });

  it('chat asks for a reply only when it has a reply prompt', () => {
    const b = createBlock('chat');
    expect(BLOCKS.chat.answerKeys(b.data)).toEqual([]);
    expect(BLOCKS.chat.answerKeys({ ...b.data, replyPrompt: 'Vasta.' })).toEqual(['reply']);
  });

  it('criteria: 0 / 1 / 2 / pole andmeid per row, never scored', () => {
    const b = createBlock('criteria');
    const h = mount(b);
    const rows = [...h.card().querySelectorAll('.v7-crit-row:not(.is-head)')];
    expect(rows[0].querySelectorAll('.v7-crit-cell')).toHaveLength(4);
    fireEvent.click(rows[0].querySelectorAll('.v7-crit-cell')[3]);
    fireEvent.click(rows[1].querySelectorAll('.v7-crit-cell')[2]);
    expect(h.store.answers[`${b.id}:c0`]).toBe('na');
    expect(h.store.answers[`${b.id}:c1`]).toBe('2');
    expect(scoreDocument(doc([b]), h.store.answers).perBlock[b.id]).toBeUndefined();
  });

  it('routemap draws a pin per place and a legend line per route', () => {
    const b = createBlock('routemap');
    const { container } = render(<Sheet doc={doc([b])} mode="print" />);
    const c = card(container, b);
    expect(c.querySelectorAll('.v7-pin')).toHaveLength(2);
    expect(c.querySelector('.v7-map-legend li').textContent).toContain('25 min');
  });
  it('twist photo shows only once opened, never on paper', () => {
    const b = createBlock('twist');
    b.data = { ...b.data, photo: { src: '/x.webp', alt: 'Remont' } };
    const h = mount(b);
    expect(h.card().querySelector('.v7-twist-photo')).toBeNull();
    fireEvent.click(h.card().querySelector('.v7-twist.is-sealed'));
    expect(h.card().querySelector('.v7-twist-photo').getAttribute('src')).toBe('/x.webp');
    h.unmount();
    const paper = render(<Sheet doc={doc([b])} mode="print" />).container;
    expect(card(paper, b).querySelector('.v7-twist-photo')).toBeNull();
  });

  it('teacher key: calc per asked row and column, decision and criteria an open answer', () => {
    const c = createBlock('calc');
    const key = answerKeyOf(doc([c, createBlock('decision'), createBlock('criteria')]));
    expect(key[0].items.map((it) => [it.prompt, it.answer])).toEqual([['Esimene makse', 'A: 960 €, B: 780 €, C: 600 €']]);
    expect(key[1].items.map((it) => it.answer)).toEqual(['avatud vastus']);
    expect(key[2].items.map((it) => it.answer)).toEqual(['avatud vastus']);
  });

  it('„Kuulad üks kord”: the learner plays the voice message once, no pause; the teacher freely (V7 lessons 23)', () => {
    const b = createBlock('chat');
    b.data = { ...b.data, listenFor: 'Kuulad üks kord. Mida Liina tegi?', messages: [{ from: 'm', text: '', time: '10.15', audio: { src: '/a.mp3', seconds: 18 } }] };
    globalThis.HTMLMediaElement.prototype.play = function play() { return Promise.resolve(); };
    globalThis.HTMLMediaElement.prototype.pause = function pause() {};
    const h = mount(b);
    const btn = () => h.card().querySelector('.v7-voice-btn');
    expect(h.card().querySelector('.v7-voice-left').textContent).toMatch(/1 kord/);
    fireEvent.click(btn());
    expect(btn().disabled).toBe(true);
    fireEvent.ended(h.card().querySelector('audio'));
    expect(btn().disabled).toBe(true);
    expect(h.card().querySelector('.v7-voice-left').textContent).toBe('Kuulatud');
    h.unmount();
    const staff = render(<Sheet doc={doc([b])} mode="interactive" transcripts={{ role: 'staff' }} />).container;
    expect(card(staff, b).querySelector('.v7-voice-left')).toBeNull();
  });

  it('chat shows its title; the phone map lists the places and draws big letters (V7 lessons 17)', () => {
    const c = createBlock('chat');
    c.data = { ...c.data, title: 'Kadri saatis häälsõnumi.' };
    const m = createBlock('routemap');
    const { container } = render(<Sheet doc={doc([c, m])} mode="interactive" />);
    expect(card(container, c).querySelector('.v7-head h4').textContent).toBe('Kadri saatis häälsõnumi.');
    const places = [...card(container, m).querySelectorAll('.v7-map-places li')].map((li) => li.textContent);
    expect(places).toEqual(['A Mustamäe', '★ Keelekool']);
    expect(card(container, m).querySelectorAll('.v7-map-id')).toHaveLength(2);
  });

  it('teacher screen: the news and card B stay closed until the teacher opens them; her click is no learner answer (V7 lessons 28)', () => {
    const t = createBlock('twist');
    const g = createBlock('infogap');
    const answers = {};
    const setAnswer = (k, v) => { answers[k] = v; };
    const { container } = render(<Sheet doc={doc([t, g])} mode="interactive" answers={{}} setAnswer={setAnswer} transcripts={{ role: 'staff' }} />);
    expect(card(container, t).querySelector('.v7-twist.is-sealed')).not.toBeNull();
    expect(card(container, t).textContent).toMatch(/Õpilane pole veel avanud/);
    expect(card(container, g).textContent).not.toContain(g.data.roleB);
    fireEvent.click(card(container, t).querySelector('.v7-twist.is-sealed'));
    expect(card(container, t).querySelector('.v7-twist.is-open')).not.toBeNull();
    fireEvent.click(card(container, g).querySelector('.v7-gap-card.is-closed'));
    expect(card(container, g).textContent).toContain(g.data.roleB);
    expect(Object.keys(answers)).toEqual([]);
  });

  it('infogap: a blank line in a card starts a new paragraph (the role swap stands apart)', () => {
    const g = { ...createBlock('infogap') };
    g.data = { ...g.data, roleA: 'Sa oled üürnik.\n\n**Rollivahetus:** nüüd oled sina omanik.' };
    const { container } = render(<Sheet doc={doc([g])} mode="print" />);
    const paras = card(container, g).querySelectorAll('.v7-gap-card.is-a p');
    expect([...paras].map((p) => p.textContent)).toEqual(['Sa oled üürnik.', 'Rollivahetus: nüüd oled sina omanik.']);
  });
});
