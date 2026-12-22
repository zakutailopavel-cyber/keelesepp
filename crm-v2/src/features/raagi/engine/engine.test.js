import { describe, expect, it } from 'vitest';
import { diffSpan, judge, judgeGap, normalize } from './match.js';
import { createConversation, stepOutcomes } from './conversation.js';
import { createScriptedProvider } from './scriptedProvider.js';
import { conversationResult, dayResult, notebookResult, sessionId, sessionRecord } from './session.js';
import { NOTEBOOK, REVIEW_STEPS, STEPS } from '../content/tutvumine.js';
import { staffSummary } from '../staff/staffSummary.js';

describe('match: the topic answers and their typical errors', () => {
  it('normalizes', () => {
    expect(normalize(' Ma  elan „Tallinnas”! ')).toBe('ma elan tallinnas');
  });

  it.each([
    ['nimi', 'Minu nimi on Anna.'], ['nimi', 'Mina olen Oleg'], ['nimi', 'Anna'],
    ['parit', 'Ma olen pärit Ukrainast.'], ['parit', 'Olen pärit Venemaalt'], ['parit', 'Kasahstanist'], ['parit', 'Ma olen pärit Kohtla-Järvelt.'],
    ['elan', 'Ma elan Tallinnas.'], ['elan', 'Elan Narvas'], ['elan', 'Ma elan Kohtla-Järvel.'], ['elan', 'Tartus'],
    ['too', 'Ma töötan poes.'], ['too', 'Ma õpin ülikoolis.'], ['too', 'Ma ei tööta.'], ['too', 'Ma olen õpetaja.'],
    ['keeled', 'Ma räägin vene keelt ja natuke eesti keelt.'], ['keeled', 'Ma räägin vene, ukraina ja eesti keelt.'],
    ['pere', 'Mul on kaks last.'], ['pere', 'Mul ei ole lapsi.'], ['pere', 'Mul on üks laps.'], ['pere', 'Minul on mees ja kolm last.'],
    ['kysi', 'Kust sa pärit oled?'], ['kysi', 'Kus sa elad?'], ['kysi', 'Mis keeli sa räägid?'],
  ])('%s: „%s” is right', (step, text) => {
    expect(judge(step, text).verdict).toBe('ok');
  });

  it.each([
    ['nimi', 'Minu nimi Anna.', 'Minu nimi on Anna.', 'nimi-on'],
    ['nimi', 'Mina nimi on Anna.', 'Minu nimi on Anna.', 'minu'],
    ['parit', 'Ma olen pärit Ukraina.', 'Ma olen pärit Ukrainast.', 'kust-st'],
    ['parit', 'Ma olen pärit Ukrainas.', 'Ma olen pärit Ukrainast.', 'kust-st'],
    ['parit', 'Olen pärit Venemaa', 'Olen pärit Venemaalt.', 'kust-st'],
    ['elan', 'Ma elan Tallinna.', 'Ma elan Tallinnas.', 'kus-s'],
    ['elan', 'Ma elan Tallinn', 'Ma elan Tallinnas.', 'kus-s'],
    ['elan', 'Ma elan Tartust.', 'Ma elan Tartus.', 'kus-s'],
    ['elan', 'Ma elan Kohtla-Järves.', 'Ma elan Kohtla-Järvel.', 'kus-s'],
    ['too', 'Ma töötab poes.', 'Ma töötan poes.', 'ma-n'],
    ['too', 'Ma olen töötan Rimis.', 'Ma töötan Rimis.', 'olen-ei'],
    ['too', 'Mina õpib keelt', 'Mina õpin keelt.', 'ma-n'],
    ['keeled', 'Ma räägin eesti keel.', 'Ma räägin eesti keelt.', 'keelt'],
    ['keeled', 'Ma räägin vene keel ja eesti keel.', 'Ma räägin vene keelt ja eesti keelt.', 'keelt'],
    ['keeled', 'Ma räägin eestikeelt.', 'Ma räägin eesti keelt.', 'keelt-lahku'],
    ['pere', 'Mul on kaks lapsed.', 'Mul on kaks last.', 'arv-last'],
    ['pere', 'Mul on kolm lapsi.', 'Mul on kolm last.', 'arv-last'],
    ['pere', 'Mul ei ole lapsed.', 'Mul ei ole lapsi.', 'ei-ole-lapsi'],
    ['pere', 'Mul on üks last.', 'Mul on üks laps.', 'yks-laps'],
    ['pere', 'Mina on kaks last.', 'Mul on kaks last.', 'mul-on'],
    ['kysi', 'Kus sa pärit oled?', 'Kust sa pärit oled?', 'kust-kysi'],
    ['kysi', 'Kust sa elad?', 'Kus sa elad?', 'kus-kysi'],
  ])('%s: „%s” → „%s” (%s)', (step, said, corrected, rule) => {
    const r = judge(step, said);
    expect(r.verdict).toBe('error');
    expect(r.corrected).toBe(corrected);
    expect(r.rule).toBe(rule);
  });

  it('marks the changed words like practiceErrors spans', () => {
    expect(diffSpan('Ma elan Tallinna.', 'Ma elan Tallinnas.')).toEqual({ said: [2, 3], corrected: [2, 3] });
    expect(judge('keeled', 'Ma räägin eestikeelt').span).toEqual({ said: [2, 3], corrected: [2, 4] });
  });

  it('every example of the offline choice is judged (right one first)', () => {
    STEPS.forEach((step) => {
      expect(judge(step.id, step.examples[0]).verdict).toBe('ok');
      expect(judge(step.id, step.examples[1]).verdict).not.toBe('ok');
    });
  });

  it('a nonsense answer is unclear, not an invented correction', () => {
    expect(judge('elan', 'jah').verdict).toBe('unclear');
    expect(judge('pere', 'ma ei tea').verdict).toBe('unclear');
  });

  it('notebook gaps', () => {
    expect(judgeGap(NOTEBOOK[0].checks[0], 's').verdict).toBe('ok');
    expect(judgeGap(NOTEBOOK[0].checks[0], '-s').verdict).toBe('ok');
    expect(judgeGap(NOTEBOOK[0].checks[2], 'keel')).toEqual({ verdict: 'error', right: 'keelt' });
    expect(judgeGap(NOTEBOOK[1].checks[1], '').verdict).toBe('empty');
  });
});

describe('conversation with the scripted provider', () => {
  it('runs the quick review: retry once, then together, Liis answers the own question', async () => {
    let t = 1000;
    const talk = createConversation({ format: 'vestlus', stepIds: REVIEW_STEPS, provider: createScriptedProvider({ speak: async () => false }), now: () => (t += 1000) });
    expect(talk.current().id).toBe('parit');
    expect((await talk.answer('Ma olen pärit Ukrainast.')).advance).toBe(true);
    const miss = await talk.answer('Ma elan Tallinna.');
    expect(miss.advance).toBe(false);
    expect(miss.reply.et).toMatch(/^Peaaegu! Kus sa elad\?/);
    expect((await talk.answer('Ma elan Tallinnas.')).reply.et).toBe('Nüüd on õige!');
    await talk.answer('Ma räägin eesti keel.');
    const together = await talk.answer('Ma räägin eesti keel.');
    expect(together.together).toBe('Ma räägin eesti keelt.');
    await talk.answer('Mul on kaks last.');
    const own = await talk.answer('Kust sa pärit oled?');
    expect(own.reply.et).toMatch(/Tartust/);
    expect(talk.state.done).toBe(true);

    const outcomes = stepOutcomes(talk.state.log);
    expect(outcomes.map((o) => [o.step, o.first, o.fixed])).toEqual([['parit', true, false], ['elan', false, true], ['keeled', false, false], ['pere', true, false], ['kysi', true, false]]);
    const result = conversationResult(talk.state);
    expect(result).toMatchObject({ ok: 4, total: 5, score: 7, summary: 'Kordus: „Ma elan Tallinnas.” — parandas ise' });
    expect(result.skills).toMatchObject({ 'kus-s': [0, 1], keelt: [0, 1], kysi: [1, 1] });
    expect(result.wins).toContain('Küsisid ise: „Kust sa pärit oled?”');

    const record = sessionRecord({ studentId: 's1', studentUid: 'u1', format: 'vestlus', startedAt: talk.state.startedAt, endedAt: talk.state.endedAt, result, now: 99000 });
    expect(Object.keys(record).sort()).toEqual(['createdAt', 'endedAt', 'errors', 'format', 'ok', 'provider', 'score', 'seconds', 'skills', 'startedAt', 'studentId', 'studentUid', 'summary', 'topicId', 'total', 'version', 'wins'].sort());
    expect(record.errors[0]).toEqual({ said: 'Ma elan Tallinna.', corrected: 'Ma elan Tallinnas.', span: { said: [2, 3], corrected: [2, 3] }, rule: 'kus-s', step: 'elan', fixed: true });
    expect(sessionId('s1', 1766390000000)).toBe('s1_1766390000000');
    expect(sessionRecord({ studentId: '', studentUid: 'u', format: 'kone', result })).toBeNull();
  });
});

describe('notebook and the day', () => {
  it('scores the gaps and keeps the wrong sentence', () => {
    const r = notebookResult([[{ value: 's', verdict: 'ok' }, { value: 'st', verdict: 'ok' }, { value: 'keel', verdict: 'error' }]]);
    expect(r).toMatchObject({ ok: 2, total: 3, score: 7 });
    expect(r.errors[0]).toMatchObject({ said: 'Ma räägin eesti keel', corrected: 'Ma räägin eesti keelt.', rule: 'keelt' });
  });

  it('adds the formats of a day', () => {
    const day = dayResult([
      { format: 'vihik', ok: 2, total: 3, seconds: 360, skills: { keelt: [0, 1] }, wins: ['Kontroll: 2 / 3 õigesti.'], errors: [{ said: 'a', corrected: 'b', rule: 'keelt' }] },
      { format: 'kone', ok: 6, total: 7, seconds: 300, skills: { keelt: [1, 1] }, wins: ['Ütlesid oma nime, töö ja pere.', '„eesti keelt” — õigesti.'], errors: [{ said: 'a', corrected: 'b', rule: 'keelt' }] },
    ]);
    expect(day).toMatchObject({ formats: ['vihik', 'kone'], ok: 8, total: 10, score: 8, minutes: 11 });
    expect(day.wins[1]).toBe('„eesti keelt” — 1 kord õigesti.');
    expect(day.errors).toHaveLength(1);
  });
});

describe('staff summary', () => {
  it('week numbers, improvement, errors and the suggestion', () => {
    const now = new Date(2026, 11, 22, 21, 0).getTime();
    const at = (d, h) => new Date(2026, 11, d, h, 0).toISOString();
    const sessions = [
      { id: 'a', format: 'vestlus', startedAt: at(22, 20), seconds: 120, ok: 5, total: 5, score: 10, summary: 'Kordus', skills: { keelt: [1, 1], kysi: [1, 1] }, errors: [{ said: 'Ma elan Tallinna.', corrected: 'Ma elan Tallinnas.', span: { said: [2, 3], corrected: [2, 3] }, rule: 'kus-s', fixed: true }] },
      { id: 'b', format: 'kone', startedAt: at(22, 19), seconds: 300, ok: 6, total: 7, score: 7, skills: { keelt: [3, 4] }, errors: [{ said: 'Ma elan Tallinna.', corrected: 'Ma elan Tallinnas.', span: { said: [2, 3], corrected: [2, 3] }, rule: 'kus-s', fixed: false }, { said: 'Mul on kaks lapsed.', corrected: 'Mul on kaks last.', span: { said: [3, 4], corrected: [3, 4] }, rule: 'arv-last', fixed: false }] },
      { id: 'c', format: 'kone', startedAt: at(12, 19), seconds: 600, ok: 3, total: 7, score: 4, skills: { keelt: [1, 3] } },
    ];
    const s = staffSummary(sessions, now);
    expect(s).toMatchObject({ minutes: 7, sessions: 2, formats: 2, lastScore: 10, days: 1 });
    expect(s.perDay).toHaveLength(7);
    expect(s.perDay[6]).toMatchObject({ letter: 'T', today: true, minutes: 7 });
    expect(s.rows[0]).toMatchObject({ when: '22.12 20:00', formatName: 'Vestlus', result: '5/5' });
    expect(s.rows[1].result).toBe('7/10');
    expect(s.improved.map((x) => x.rule)).toEqual(expect.arrayContaining(['keelt', 'kysi']));
    expect(s.errors[0]).toMatchObject({ corrected: 'Ma elan Tallinnas.', count: 2, fixedCount: 1 });
    expect(s.suggestion[0]).toMatch(/Kus\? \/ Kust\?/);
  });
});

// owner 22.12.2026: „исправь чтобы правильные фразы засчитывались сразу” — right sentences are right at once (fast
// path, no language model); the known errors stay errors
describe('right sentences count at once, errors stay errors', () => {
  const provider = () => createScriptedProvider({ speak: async () => false });
  it.each([
    ['too', 'Praegu ma olen kodus lastega.'],
    ['too', 'Praegu olen ma kodus lastega.'],
    ['too', 'Nüüd ma töötan poes.'],
    ['pere', 'Jah, mul on kaks last.'],
    ['elan', 'Praegu ma elan Narvas.'],
    ['parit', 'Ma olen pärit Ukrainast.'],
    ['keeled', 'Ma räägin vene keelt ja natuke eesti keelt.'],
    ['kysi', 'Kust sa pärit oled?'],
  ])('%s: „%s” → ok by the rules', (step, text) => {
    expect(judge(step, text).verdict).toBe('ok');
  });
  it.each([
    ['parit', 'Ma olen pärit Ukraina.', 'Ma olen pärit Ukrainast.'],
    ['pere', 'Mul on kaks lapsed.', 'Mul on kaks last.'],
    ['too', 'Ma töötab poes.', 'Ma töötan poes.'],
    ['too', 'Praegu ma töötab poes.', 'Praegu ma töötan poes.'],
    ['elan', 'Praegu ma elan Tallinna.', 'Praegu ma elan Tallinnas.'],
  ])('%s: „%s” stays an error → „%s”', (step, text, right) => {
    const j = judge(step, text);
    expect(j.verdict).toBe('error');
    expect(j.corrected).toBe(right);
  });
  it('a question back to Liis inside an answer step is right; she answers and the step stays open', async () => {
    const talk = createConversation({ format: 'kone', stepIds: ['parit', 'elan'], provider: provider() });
    const back = await talk.turn({ text: 'Kust sa pärit oled?' });
    expect(back.judgement.verdict).toBe('ok');
    expect(back.stay).toBe(true);
    expect(back.say[back.say.length - 1]).toBe('Kust sa pärit oled?');
    expect(talk.state.index).toBe(0);
    expect(talk.state.attempt).toBe(0);
    await talk.turn({ text: 'Ma olen pärit Ukrainast.' });
    expect(talk.state.index).toBe(1);
    expect(stepOutcomes(talk.state.log)).toEqual([expect.objectContaining({ step: 'parit', first: true })]);
  });
  it('a right sentence outside the patterns is not „Peaaegu!” (lenient); the Mac asks its model first', async () => {
    const p = provider();
    const out = await p.respond({ stepId: 'too', text: 'Mul on oma väike firma.', attempt: 0 });
    expect(out.judgement.verdict).toBe('ok');
    expect(out.advance).toBe(true);
    const strict = await p.respond({ stepId: 'too', text: 'Mul on oma väike firma.', attempt: 0, lenient: false });
    expect(strict.judgement.verdict).toBe('unclear');
    const russian = await p.respond({ stepId: 'too', text: 'Я работаю в магазине', attempt: 0 });
    expect(russian.judgement.verdict).toBe('unclear');
  });
});
