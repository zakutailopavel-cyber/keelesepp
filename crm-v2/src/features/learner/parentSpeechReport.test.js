import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { parentSpeechSnapshot, speechAltText, speechChanges, speechChartSvg, speechLead, speechMessage, validSnapshot } from './parentSpeechReport.js';

// FICTIONAL recordings only (public repo): 24 lessons 8 Sept – 8 Dec 2026, profile v2
const recordings = speechGrowthRecordings();
const B1 = { from: 'A2', to: 'B1', title: 'A2→B1' };

describe('parentSpeechSnapshot — the level month by month for the family', () => {
  it('gives one point per finished month up to the report month, plain numbers only', () => {
    const s = parentSpeechSnapshot(recordings, { month: '2026-11', target: B1 });
    expect(s.thin).toBe(false);
    expect(s.target).toBe('B1');
    expect(s.months.map((p) => p.m)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(s.months.map((p) => p.label)).toEqual(['A2', 'A2+', 'B1−']);
    expect(s.now).toBe('B1−');
    for (const p of s.months) expect(Object.keys(p).sort()).toEqual(['err', 'label', 'len', 'lessons', 'm', 'score', 'voc']);
    // never December in the November letter
    expect(JSON.stringify(s)).not.toMatch(/2026-12/);
    expect(validSnapshot(s)).toBe(true);
  });

  it('is thin (no curve, no level) with fewer than 5 lessons', () => {
    const s = parentSpeechSnapshot(speechGrowthRecordings({ count: 3, thin: false }), { month: '2026-12', target: B1 });
    expect(s).toEqual({ v: 1, month: '2026-12', thin: true, lessons: 3 });
    expect(speechChartSvg(s, 'et')).toBe('');
    expect(speechChanges(s, 'et')).toEqual([]);
    expect(speechLead(s, 'ru')).toBe('Оценка развития речи появится, когда уроков будет больше.');
    expect(speechMessage(s, [], 'et')).toEqual({ heading: 'Kuidas kõne areneb', lines: ['Kõne arengu hinnang tuleb, kui tunde on rohkem.'] });
  });

  it('leaves out a month with fewer than 2 lessons with enough speech', () => {
    const few = recordings.filter((r) => !String(r.startedAt).startsWith('2026-10') || r.id === 'kr09');
    const s = parentSpeechSnapshot(few, { month: '2026-11', target: null });
    expect(s.months.map((p) => p.m)).toEqual(['2026-09', '2026-11']);
    expect(s.target).toBeNull();
  });
});

describe('speechChanges — „Mis muutus” in the parent\'s language', () => {
  const s = parentSpeechSnapshot(recordings, { month: '2026-11', target: B1 });
  it('Estonian: improvements first, a change below the noise is „püsib”', () => {
    expect(speechChanges(s, 'et')).toEqual([
      { key: 'len', dir: 'up', text: 'Räägib pikemate lausetega kui oktoobris: keskmiselt 5 → 6 sõna.' },
      { key: 'err', dir: 'up', text: 'Vigu on vähem: septembris 8, novembris 6 saja sõna kohta.' },
      { key: 'voc', dir: 'same', text: 'Sõnavara püsib: erinevaid sõnu umbes sama palju kui oktoobris.' },
    ]);
  });
  it('Russian, and a soft sentence when something got worse', () => {
    expect(speechChanges(s, 'ru')[1].text).toBe('Ошибок меньше: в сентябре 8, в ноябре 6 на 100 слов.');
    const worse = { ...s, months: [s.months[0], { ...s.months[2], err: 10.2 }] };
    expect(speechChanges(worse, 'ru').at(-1)).toEqual({ key: 'err', dir: 'down', text: 'Ошибок чуть больше, чем в сентябре (8 → 10 на 100 слов) — повторяем.' });
  });
});

describe('the chart and its text', () => {
  const s = parentSpeechSnapshot(recordings, { month: '2026-11', target: B1 });
  it('draws one 340 px SVG with the target as a dashed line', () => {
    const svg = speechChartSvg(s, 'ru');
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="340"/);
    expect(svg).toContain('stroke-dasharray');
    expect(svg).toContain('цель B1');
    expect(svg).toContain('Оценка по записям уроков, не экзамен.');
  });
  it('puts every number in the alt text and the message', () => {
    expect(speechAltText(s, 'et')).toBe('Hinnanguline kõnetase: sept A2, okt A2+, nov B1− (siht B1). Lause pikkus: 5 → 6. Vead 100 sõna kohta: 8 → 6. Erinevaid sõnu 100 sõna kohta: 48 → 48. Hinnang tundide salvestuste põhjal, mitte eksam.');
    const msg = speechMessage(s, [{ key: 'len', dir: 'up', text: 'Pikemad laused.' }, { key: 'err', dir: 'up', text: '  ' }], 'et');
    expect(msg.lines).toEqual(['Septembrist: A2 → B1−. Kursuse siht on B1 (katkendjoon).', '• Pikemad laused.', 'Hinnang tundide salvestuste põhjal, mitte eksam.']);
  });
  it('never carries lessons left, prices or invoices', () => {
    const all = JSON.stringify([s, speechChartSvg(s, 'et'), speechChartSvg(s, 'ru'), speechAltText(s, 'ru')]);
    expect(all).not.toMatch(/jääk|остаток|€|arve|счёт|hind/i);
  });
  it('rejects a stored snapshot of the wrong shape', () => {
    expect(validSnapshot(null)).toBe(false);
    expect(validSnapshot({ months: [{ m: 'x', score: 2 }] })).toBe(false);
    expect(speechChartSvg({ months: [] }, 'et')).toBe('');
  });
});

describe('the teacher\'s comment (PARENT_SPEECH_CHART = false)', () => {
  it('is off by default; prefill sorts „Mis muutus” by direction, keeps whole sentences within 240 characters', async () => {
    const { PARENT_SPEECH_CHART, teacherNotes, notesChanges, notesMessage, NOTE_MAX } = await import('./parentSpeechReport.js');
    expect(PARENT_SPEECH_CHART).toBe(false);
    const notes = teacherNotes([{ key: 'len', dir: 'up', text: 'Pikemad laused.' }, { key: 'err', dir: 'same', text: 'Vigu sama palju.' }, { key: 'voc', dir: 'down', text: 'Sõnu vähem.' }]);
    expect(notes).toEqual({ better: 'Pikemad laused. Vigu sama palju.', next: 'Sõnu vähem.' });
    const long = 'x'.repeat(200);
    expect(teacherNotes([{ dir: 'up', text: long }, { dir: 'up', text: 'Teine lause on liiga pikk, et mahtuda veel kahesaja neljakümne märgi sisse.' }]).better).toBe(long);
    expect(teacherNotes([{ key: 'better', dir: 'up', text: 'Oma tekst.' }, { key: 'len', dir: 'down', text: 'x' }])).toEqual({ better: 'Oma tekst.', next: '' });
    expect(notesChanges({ better: ' A ', next: '' })).toEqual([{ key: 'better', dir: 'up', text: 'A' }]);
    expect(notesChanges({ better: 'y'.repeat(300) })[0].text).toHaveLength(NOTE_MAX);
    expect(notesMessage({ better: '', next: '' }, 'ru')).toBeNull();
    expect(notesMessage({ better: 'Смелее.', next: 'Порядок слов.' }, 'ru')).toEqual({ heading: 'Речь: комментарий преподавателя', lines: ['Что стало лучше: Смелее.', 'Над чем работать дальше: Порядок слов.'] });
    expect(notesMessage({ next: 'Sõnajärg.' }, 'et')).toEqual({ heading: 'Kõne: õpetaja kommentaar', lines: ['Mida edasi harjutada: Sõnajärg.'] });
  });
});
