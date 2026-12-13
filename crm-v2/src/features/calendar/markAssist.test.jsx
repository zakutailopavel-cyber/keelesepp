import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LessonNoteHost, { askLessonMark, askLessonNote } from './LessonNoteHost.jsx';
import { assistFromRecording, chosenTopicFields, lessonRecording, loadMarkAssist, offeredLesson, searchLessons } from './markAssist.js';
import { practicePlan, withDifficulties } from '../practice/studentPractice.js';
import { markOfRecording, loadPlanCheck } from '../lesson-recording/planCheckLoader.js';

// a fictional course of three lessons and a fictional learner (Mari Tamm); nothing here is a real person
const L = (n, title) => ({ id: `a2b1-0${n}`, title, number: n, level: 'B1', moduleKey: 'm2', moduleTitle: 'Kodu ja linn' });
const lessons = [L(11, 'Teenused'), L(12, 'Kodu ja ümbrus'), L(13, 'Linn ja tee')];
const catalog = { levels: [{ key: 'B1', label: 'B1', modules: [{ key: 'm2', label: 'Kodu ja linn', lessons }] }], byId: new Map(lessons.map((l) => [l.id, l])) };
const words = {
  'a2b1-011': ['juuksur', 'pank', 'postkontor', 'kingsepp', 'broneerima', 'hind', 'arve'].map((et) => ({ et })),
  'a2b1-012': ['korter', 'köök', 'elutuba', 'magamistuba', 'naaber', 'trepikoda', 'rõdu'].map((et) => ({ et })),
  'a2b1-013': ['ristmik', 'foor', 'sild', 'peatus', 'pöörama', 'kaugel', 'väljak'].map((et) => ({ et })),
};
// the learner speaks about half of the lesson's time
const line = (speaker, text) => ({ speaker, text, startMs: 0, endMs: speaker === 'student' ? 6000 : 1000 });
const filler = Array.from({ length: 12 }, () => line('teacher', 'Väga hea, räägi palun veel natuke ja ütle terve lause.'));
const cityText = [line('student', 'Ma lähen otse ja ristmikul pööran vasakule. Foori juures on sild.'), line('student', 'Väljak ei ole kaugel, see on peatuse kõrval.'), ...filler];
const recording = { id: 'r1', studentId: 's1', status: 'done', startedAt: '2026-12-14T14:00:00.000Z', occurrenceDate: '2026-12-14', transcript: cityText, analysis: { errors: [], focus: [{ key: 'cases', topic: 'x', count: 3 }, { key: 'order', topic: 'y', count: 1 }] } };
const history = [{ studentId: 's1', date: '2026-12-07', status: 'Toimunud', topicLessonId: 'a2b1-011' }];
const item = { id: 'sch1', occurrenceId: 'sch1:2026-12-14', occurrenceDate: '2026-12-14', time: '16:00', studentId: 's1', studentName: 'Mari Tamm' };
const user = { uid: 't1', roles: ['teacher'] };

describe('markAssist: the offered course lesson', () => {
  it('offers the lesson after the last one held and remembers the last', () => {
    const { offered, previous, hasCourse } = offeredLesson(catalog, { student: { level: 'B1' }, history });
    expect(offered.id).toBe('a2b1-012');
    expect(previous.id).toBe('a2b1-011');
    expect(hasCourse).toBe(true);
  });
  it('offers nothing to a learner without a course (the row is hidden, no topic is written)', () => {
    expect(offeredLesson(catalog, { student: { level: '' }, history: [] })).toEqual({ offered: null, previous: null, hasCourse: false });
    expect(offeredLesson(null, {})).toEqual({ offered: null, previous: null, hasCourse: false });
    expect(chosenTopicFields(null)).toEqual({});
  });
  it('writes the topic fields with where the lesson came from', () => {
    expect(chosenTopicFields(lessons[2], 'recording')).toEqual({ topic: 'Linn ja tee', topicLevel: 'B1', topicModule: 'Kodu ja linn', topicLessonId: 'a2b1-013', topicSource: 'recording' });
  });
  it('searches the course lessons by number or title', () => {
    expect(searchLessons(catalog, 'linn', { level: 'B1' }).map((l) => l.id)).toEqual(['a2b1-011', 'a2b1-012', 'a2b1-013']); // the module title „Kodu ja linn”
    expect(searchLessons(catalog, '13.', { level: 'B1' }).map((l) => l.id)).toEqual(['a2b1-013']);
    expect(searchLessons(catalog, 'zzz')).toEqual([]);
  });
});

describe('markAssist: a recorded lesson', () => {
  it('pre-selects the chips, drafts the note and points to the recording\'s course lesson', () => {
    const assist = assistFromRecording({ recording, catalog, offered: lessons[1], words });
    expect(assist.difficulties).toEqual(['cases']);
    expect(assist.suggestion).toEqual(expect.objectContaining({ id: 'a2b1-013', line: 'Salvestuse järgi: 13. Linn ja tee?', lesson: lessons[2] }));
    expect(assist.draft).toBe('Tegime: Linn ja tee — sõnad: ristmik, foor, sild, peatus. Kodus harjuta: käänded; korda tunni sõnu.');
  });
  it('gives nothing without a finished recording', () => {
    expect(lessonRecording([{ ...recording, status: 'transcribing' }])).toBeNull();
    expect(assistFromRecording({ recording: null })).toEqual({ recorded: false, difficulties: [], draft: '', suggestion: null });
  });
  it('does not call a classroom recording (voices not separated) a quiet learner', () => {
    const room = { ...recording, transcript: cityText.map((l) => ({ ...l, speaker: 'room' })), analysis: { errors: [], focus: [] } };
    expect(assistFromRecording({ recording: room, catalog, offered: lessons[1], words }).difficulties).toEqual([]);
  });
  it('loadMarkAssist survives every failed read', async () => {
    const boom = () => { throw new Error('offline'); };
    expect(await loadMarkAssist(item, user, { catalog: boom, student: boom, history: boom, recordings: boom, words: boom })).toEqual(expect.objectContaining({ offered: null, recorded: false, draft: '' }));
    const full = await loadMarkAssist(item, user, { catalog: () => catalog, student: () => ({ level: 'B1' }), history: () => history, recordings: () => [recording], words: () => words });
    expect(full.offered.id).toBe('a2b1-012');
    expect(full.suggestion.id).toBe('a2b1-013');
  });
});

describe('the mark window (LessonNoteHost)', () => {
  const assist = vi.fn(async () => ({ catalog, offered: lessons[1], previous: lessons[0], hasCourse: true, ...assistFromRecording({ recording, catalog, offered: lessons[1], words }) }));
  const open = async (options = {}) => {
    render(<LessonNoteHost />);
    let result;
    act(() => { result = askLessonMark(item, { user, assist, ...options }); });
    await screen.findByText('B1 · 12. Kodu ja ümbrus');
    return { result }; // an object: an async function would otherwise wait for the dialog itself
  };

  it('shows the offered course lesson, the draft and the pre-selected chips; one tap confirms the draft', async () => {
    const { result } = await open();
    expect(screen.getByText('eelmine kord: 11. Teenused')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Käänded' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Sõnajärg' }).getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: /Kinnita mustand/ }));
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    expect(await result).toEqual({
      notes: 'Tegime: Linn ja tee — sõnad: ristmik, foor, sild, peatus. Kodus harjuta: käänded; korda tunni sõnu.',
      fields: { topic: 'Kodu ja ümbrus', topicLevel: 'B1', topicModule: 'Kodu ja linn', topicLessonId: 'a2b1-012', topicSource: 'suggested', difficulties: ['cases'], noteSource: 'draft' },
    });
  });

  it('takes the recording\'s course lesson and the teacher\'s own chips; an edited draft is the teacher\'s note', async () => {
    const { result } = await open();
    fireEvent.click(screen.getByRole('button', { name: /Salvestuse järgi: 13\. Linn ja tee\?/ }));
    expect(screen.getByText('B1 · 13. Linn ja tee')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Käänded' }));
    fireEvent.click(screen.getByRole('button', { name: 'Julgus rääkida' }));
    fireEvent.click(screen.getByRole('button', { name: /Kinnita mustand/ }));
    fireEvent.change(screen.getByRole('textbox', { name: /Märkus/ }), { target: { value: 'Tegime: tee juhatamine linnas. Kodus harjuta: sõnad.' } });
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    const mark = await result;
    expect(mark.fields).toEqual(expect.objectContaining({ topicLessonId: 'a2b1-013', topicSource: 'recording', difficulties: ['speaking'] }));
    expect(mark.fields.noteSource).toBeUndefined();
  });

  it('„Muuda” finds another course lesson (source teacher); the note stays required', async () => {
    const { result } = await open();
    fireEvent.click(screen.getByRole('button', { name: 'Muuda' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Otsi kursuse tundi' }), { target: { value: 'teenused' } });
    fireEvent.click(screen.getByRole('button', { name: /11\. Teenused/ }));
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    expect(await screen.findByRole('alert')).toBeTruthy(); // no note yet: nothing is saved
    fireEvent.change(screen.getByRole('textbox', { name: /Märkus/ }), { target: { value: 'Tegime: teenused ja aja broneerimine.' } });
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    expect((await result).fields).toEqual(expect.objectContaining({ topicLessonId: 'a2b1-011', topicSource: 'teacher', difficulties: ['cases'] }));
  });

  it('hides the course row for a learner without a course and writes an empty topic', async () => {
    render(<LessonNoteHost />);
    let result;
    act(() => { result = askLessonMark(item, { user, assist: async () => ({ catalog, offered: null, previous: null, hasCourse: false, difficulties: [], draft: '', suggestion: null }) }); });
    await waitFor(() => expect(screen.getByRole('button', { name: /Salvesta · Toimus/ }).disabled).toBe(false));
    expect(screen.queryByText(/Kursuse tund/)).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: /Märkus/ }), { target: { value: 'Tegime: kooli kodutöö matemaatikas.' } });
    fireEvent.click(screen.getByRole('button', { name: /Salvesta · Toimus/ }));
    expect(await result).toEqual({ notes: 'Tegime: kooli kodutöö matemaatikas.', fields: { topic: '', topicLevel: '', topicModule: '', topicLessonId: '', difficulties: [] } });
  });

  it('„Loobu” marks nothing; without the host the browser prompt gives the note alone', async () => {
    const { result } = await open();
    fireEvent.click(screen.getByRole('button', { name: 'Loobu' }));
    expect(await result).toBeNull();
  });
  it('falls back to the prompt without a host', async () => {
    globalThis.prompt = () => 'Tegime: partitiiv ja lugemine.';
    expect(await askLessonMark(item, { user })).toEqual({ notes: 'Tegime: partitiiv ja lugemine.', fields: {} });
    expect(await askLessonNote(item)).toBe('Tegime: partitiiv ja lugemine.');
    globalThis.prompt = () => null;
    expect(await askLessonMark(item, { user })).toBeNull();
  });
});

describe('Harjuta reads the marks', () => {
  it('adds the teacher\'s difficulty topics to the learner\'s weak points', () => {
    expect(withDifficulties({ wrong: { locatives: 2 }, recent: ['x'] }, { locatives: 1, partitive: 2 })).toEqual({ wrong: { locatives: 5, partitive: 6 }, recent: ['x'] });
  });
  it('says what today\'s practice is made of, each sentence once', () => {
    const it2 = (lessonId, grammar, extra = {}) => ({ course: 'b1', lessonId, lessonTitle: 'Kodu ja ümbrus', grammar, type: 'build', ...extra });
    const items = [{ type: 'own' }, it2('a2b1-012', ['locatives']), it2('a2b1-012', []), it2('a2b1-004', ['partitive']), it2('a2b1-005', ['past-simple']), it2('a2b1-003', ['connectors']), { type: 'picture' }];
    expect(practicePlan(items, { lessonId: 'a2b1-012', hardKeys: ['cases', 'verb', 'listening'] })).toEqual([
      { key: 'lesson', label: 'Viimane tund: Kodu ja ümbrus', count: 2 },
      { key: 'hard:cases', label: 'Käänded (sinu raskus)', count: 1 },
      { key: 'hard:verb', label: 'Verbivormid (sinu raskus)', count: 1 },
      { key: 'own', label: 'Sinu laused tunnist', count: 1 },
      { key: 'pictures', label: 'Sõnad piltidega', count: 1 },
      { key: 'review', label: 'Kordamine: varasemad tunnid', count: 1 },
    ]);
  });
});

describe('planCheckLoader', () => {
  const marks = [{ id: 'm1', studentId: 's1', date: '2026-12-14', status: 'Toimunud', topicLessonId: 'a2b1-012', scheduleId: 'sch1' }, ...history];
  it('finds the mark of the recording\'s day and compares the recording with its course lesson', async () => {
    expect(markOfRecording(recording, marks).id).toBe('m1');
    const { check, mark, other } = await loadPlanCheck(recording, { lessons: () => marks, catalog: () => catalog, words: () => words });
    expect(mark.id).toBe('m1');
    expect(check.light).toBe('red');
    expect(check.sentence).toBe('Tunni „12. Kodu ja ümbrus” võtmesõnu oli kuulda vähe (0 / 7). Salvestuse järgi: 13. Linn ja tee?');
    expect(other.lesson.id).toBe('a2b1-013');
  });
  it('is grey when the lesson is not marked or the reads fail', async () => {
    const boom = () => { throw new Error('offline'); };
    expect((await loadPlanCheck(recording, { lessons: boom, catalog: boom, words: boom })).check.light).toBe('gray');
    const unmarked = await loadPlanCheck(recording, { lessons: () => history, catalog: () => catalog, words: () => words });
    expect(unmarked.mark).toBeNull();
    expect(unmarked.check.sentence).toBe('Tunni märkel ei ole kursuse tundi. Salvestuse järgi: 13. Linn ja tee?');
  });
});
