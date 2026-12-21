// tools/speech-labels/export.mjs with invented labels (public repo): node --test tools/speech-labels/export.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clipOf, lessonSegments, parseArgs, pseudonyms, rows, toCsv, toJsonl } from './export.mjs';

test('--out must be outside the repository; --write is refused', () => {
  assert.throws(() => parseArgs(['--out', '/repo/x.jsonl'], { repo: '/repo' }), /outside/);
  assert.throws(() => parseArgs([], { repo: '/repo' }), /--out/);
  assert.throws(() => parseArgs(['--out', '/tmp/x', '--write'], { repo: '/repo' }), /read-only/);
  assert.deepEqual(parseArgs(['--out', '~/x.csv', '--csv'], { repo: '/repo', home: '/home/u' }), { out: '/home/u/x.csv', csv: true, since: '' });
});

test('joined parts: the second part is shifted by its start; deleted audio gives no clip', () => {
  const segs = lessonSegments([
    { startedAt: '2026-12-20T10:10:00.000Z', segments: [{ path: 'b/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 }] },
    { startedAt: '2026-12-20T10:00:00.000Z', segments: [{ path: 'a/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 }, { path: 'a/teacher-0.webm', track: 'teacher', startMs: 0, durationMs: 300000 }] },
  ]);
  assert.deepEqual(clipOf({ src: 'analysis', atMs: 61000 }, segs), { audio: 'a/student-0.webm', fromMs: 60000, toMs: 66000 });
  assert.deepEqual(clipOf({ src: 'analysis', atMs: 601000 }, segs), { audio: 'b/student-0.webm', fromMs: 0, toMs: 6000 });
  assert.equal(clipOf({ src: 'analysis', atMs: 400000 }, segs), null);
  assert.equal(clipOf({ src: 'analysis', atMs: 1000 }, lessonSegments([{ startedAt: 'x', audioDeletedAt: 'y', segments: [{ path: 'p', track: 'student', startMs: 0, durationMs: 9e5 }] }])), null);
  assert.deepEqual(clipOf({ src: 'live', audio: 'lessonRecordings/r/live-000007-90000.webm', audioFromMs: 400 }, []), { audio: 'lessonRecordings/r/live-000007-90000.webm', fromMs: 100, toMs: 6100 });
});

test('rows: pseudonyms, CSV quoting, JSONL', () => {
  const labels = [{ id: 'r_e1', recordingId: 'r', errorKey: 'e1', src: 'analysis', label: 'wrongFix', asrText: 'Ma lähen pood, eks.', said: 'Ma lähen pood, eks.', fix: 'Ma lähen poodi, eks.', fixText: 'Ma "lähen" poodi', audioCheck: 'kontrolli', teacherUid: 'uid-b', atMs: 2000, at: '2026-12-21T09:00:00Z' }];
  const list = rows(labels, { r: [{ path: 'r/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 }] }, pseudonyms(['uid-b', 'uid-a']));
  assert.equal(list[0].teacher, 'T-B');
  assert.equal(list[0].audio, 'r/student-0.webm');
  assert.equal(list[0].clipFromMs, 1000);
  const csv = toCsv(list).split('\n');
  assert.match(csv[0], /^id,recordingId,errorKey,src,label,asrText/);
  assert.match(csv[1], /"Ma lähen pood, eks\."/);
  assert.match(csv[1], /"Ma ""lähen"" poodi"/);
  assert.equal(JSON.parse(toJsonl(list).trim()).label, 'wrongFix');
  assert.equal(toJsonl([]), '');
});
