import { describe, expect, it } from 'vitest';
import { buildCourseSheet } from '../worksheet-generator/admin/course/courseSheet.js';
import * as suuline from '../worksheet-generator/admin/course/b2/suuline.js';
import { adoptSteps, emptyPlan, startPlan } from './lessonPlan.js';
import { assistantHints, MONOLOGUE_MOVES, nowStep, SPEECH_TOPICS } from './liveLayers.js';
import { isSheetPlan, isSpeakingSheet, oneLessonSheets, sheetLessonPlan } from './sheetLessonPlan.js';
import { stepForFocus } from './teacherPlanSteps.js';

const s08 = () => ({ id: 'a1', lessonId: 'lib-s08', phase: 'practice', worksheetDoc: buildCourseSheet(suuline, 'b1b2-s08', 'practice') });
const block = (id, type, data = {}) => ({ id, type, data });
const sheet = (id, phase, blocks, lessonId = 'lib-1') => ({ id, lessonId, phase, worksheetDoc: { id: `ws_x_${phase}`, meta: { phase, level: 'B1' }, blocks } });
const gaps = (n) => block(`g${n}`, 'gaps', { sentences: Array.from({ length: n }, (_, i) => `Lause [${i}]`).join('\n') });

describe('sheetLessonPlan — speaking lesson (b1b2-s08 „Majandus ja tarbimine”, Harjuta)', () => {
  it('builds Soojendus · Skeem ja näidis · Monoloog 1–4 · Tagasiside for a 60-min lesson', () => {
    const plan = sheetLessonPlan([s08()], { lessonMinutes: 60 });
    expect(plan.kind).toBe('speaking');
    expect(plan.fromSheet).toBe(true);
    expect(plan.steps.map((step) => step.label)).toEqual(['Soojendus', 'Skeem ja näidis', 'Monoloog 1', 'Monoloog 2', 'Monoloog 3', 'Monoloog 4', 'Tagasiside']);
    expect(plan.steps.reduce((sum, step) => sum + step.minutes, 0)).toBe(60);
    expect(isSheetPlan(plan.steps)).toBe(true);
  });

  it('fits 3 monologues into 45 minutes (5 · 5 · 10 · 10 · 10 · 5)', () => {
    const plan = sheetLessonPlan([s08()], { lessonMinutes: 45 });
    expect(plan.steps.map((step) => [step.label, step.minutes])).toEqual([
      ['Soojendus', 5], ['Skeem ja näidis', 5], ['Monoloog 1', 10], ['Monoloog 2', 10], ['Monoloog 3', 10], ['Tagasiside', 5],
    ]);
    expect(plan.scaled).toBe(false);
    // the spare claims are named on the last monologue
    expect(plan.details.ls_mono3.then).toMatch(/varus 2/);
  });

  it('gives monologue lines: the claim, do not interrupt, the counter-question from the sheet', () => {
    const plan = sheetLessonPlan([s08()], { lessonMinutes: 45 });
    const mono = plan.details.ls_mono2;
    expect(mono.kind).toBe('monologue');
    expect(mono.say).toBe('Väide 2: Sularaha kaotamine oleks viga. Mõtle 1 minut, siis räägi 2–3 minutit.');
    expect(mono.do).toContain('Ära katkesta');
    expect(mono.do).toContain('„Aga kas sularaha ei soodusta varimajandust?”');
    expect(plan.details.ls_feedback.do).toMatch(/3 viga/);
    expect(plan.details.ls_warmup.do).toContain('Majandus ja tarbimine');
    expect(plan.errors[0]).toMatch(/verb/);
    // nothing of the general plan's lines
    expect(JSON.stringify(plan.details)).not.toMatch(/Mis vorm siia sobib|Mida sa eile tegid/);
  });

  it('„Praegu” shows the monologue line and Abiline does not ask a „same tense” question during it', () => {
    const plan = sheetLessonPlan([s08()], { lessonMinutes: 45 });
    const room = { ...startPlan(emptyPlan(plan.steps), 0), current: 2 };
    const now = nowStep(room, { started: true, index: 2, stepMs: 0 }, plan.details);
    expect(now.step.label).toBe('Monoloog 1');
    expect(now.say).toMatch(/^Väide 1: Väikeettevõtted on kohaliku elu selgroog\./);
    expect(now.do).toContain('Aga kas suurketid ei paku odavamaid hindu?');
    expect(now.following.label).toBe('Monoloog 2');
    expect(now.kind).toBe('monologue');
    // „Eile ma lähen poodi.” twice: lähen → läksin (verbi vorm)
    const live = [1, 2].map((seq) => ({ seq, text: 'Eile ma lähen poodi.', errors: [{ from: 2, to: 3, fix: 'läksin', kind: 'verbi vorm' }] }));
    const hints = assistantHints({ now, live });
    const speech = hints.find((hint) => hint.kind === 'speech');
    expect(speech.text).toBe(MONOLOGUE_MOVES.verb);
    expect(speech.text).not.toContain('Mida sa eile tegid');
    // outside a monologue the general move stays
    const plain = assistantHints({ now: { ...now, kind: '' }, live }).find((hint) => hint.kind === 'speech');
    expect(plain.text).toBe(SPEECH_TOPICS.verb.move);
    expect(hints.find((hint) => hint.kind === 'silent').text).toMatch(/skeemist/);
  });

  it('a highlighted claim moves to its monologue step', () => {
    const room = s08();
    const plan = sheetLessonPlan([room], { lessonMinutes: 60 });
    const claim = room.worksheetDoc.blocks.filter((item) => item.type === 'speaking')[2];
    expect(stepForFocus(plan, null, room, claim.id)).toBe(plan.steps.findIndex((step) => step.label === 'Monoloog 3'));
  });

  it('a sheet of speaking tasks only (with a written homework) is a speaking sheet too', () => {
    const talk = sheet('t', 'transfer', [block('i', 'text'), block('s1', 'speaking', { title: 'Räägi oma tööst' }), block('s2', 'speaking', { title: 'Räägi oma linnast' }), block('w', 'writing')]);
    expect(isSpeakingSheet(talk)).toBe(true);
    expect(sheetLessonPlan([talk]).steps.map((step) => step.label)).toEqual(['Soojendus', 'Skeem ja näidis', 'Monoloog 1', 'Monoloog 2', 'Tagasiside']);
    expect(isSpeakingSheet(sheet('m', 'practice', [block('s1', 'speaking'), gaps(4), block('s2', 'speaking')]))).toBe(false);
  });
});

describe('sheetLessonPlan — an ordinary lesson and nothing known', () => {
  it('a lesson with Avasta + Harjuta + Kasuta on the board → those 3 phases with the frame steps', () => {
    const plan = sheetLessonPlan([sheet('a', 'discover', [gaps(20)]), sheet('b', 'practice', [gaps(60)]), sheet('c', 'transfer', [block('s', 'speaking', { minSec: 120, maxSec: 240 }), gaps(10)])], { lessonMinutes: 60 });
    expect(plan.kind).toBe('phases');
    expect(plan.steps.map((step) => step.label)).toEqual(['Soojendus', 'Avasta', 'Harjuta', 'Kasuta', 'Kokkuvõte']);
    expect(plan.steps.reduce((sum, step) => sum + step.minutes, 0)).toBe(60);
    // Harjuta has the most work on its sheet → the most minutes
    expect(plan.steps[2].minutes).toBeGreaterThan(plan.steps[1].minutes);
    expect(plan.details.practice.say).toBe('Vaata veel kord. Mis vorm siia sobib?');
  });

  it('only Harjuta on the board → Soojendus · Harjuta · Kokkuvõte', () => {
    const plan = sheetLessonPlan([sheet('b', 'practice', [gaps(20)])], { lessonMinutes: 45 });
    expect(plan.steps.map((step) => step.label)).toEqual(['Soojendus', 'Harjuta', 'Kokkuvõte']);
    expect(plan.steps.reduce((sum, step) => sum + step.minutes, 0)).toBe(45);
  });

  it('nothing on the board, sheets of different lessons or no known phase → null (the general plan stays)', () => {
    expect(sheetLessonPlan([])).toBeNull();
    expect(sheetLessonPlan(undefined)).toBeNull();
    expect(sheetLessonPlan([sheet('a', 'discover', [gaps(5)], 'lib-1'), sheet('b', 'practice', [gaps(5)], 'lib-2')])).toBeNull();
    const loose = (id, phase) => ({ id, phase, worksheetDoc: { id: '', meta: { phase }, blocks: [] } });
    expect(oneLessonSheets([loose('a', 'discover'), loose('b', 'practice')])).toEqual([]);
    expect(sheetLessonPlan([{ id: 'x', worksheetDoc: { meta: {}, blocks: [gaps(3)] } }])).toBeNull();
  });

  it('a running plan takes the sheet plan only by the teacher\'s click — adoptSteps keeps the clock', () => {
    const plan = sheetLessonPlan([s08()], { lessonMinutes: 45 });
    const t0 = Date.parse('2026-12-21T10:00:00Z');
    const generic = startPlan(emptyPlan([{ id: 'warmup', label: 'Soojendus', minutes: 5, spentMs: 0 }, { id: 'practice', label: 'Harjuta', minutes: 20, spentMs: 0 }]), t0);
    const taken = adoptSteps(generic, plan.steps, t0 + 12 * 60_000);
    expect(taken.startedAt).toBe(generic.startedAt);
    expect(taken.steps[taken.current].label).toBe('Monoloog 1');
  });
});
