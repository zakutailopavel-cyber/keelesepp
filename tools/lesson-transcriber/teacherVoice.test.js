'use strict';
// The teacher's voice profile (teacherVoice.js) with made-up recordings and vectors; no Firebase, no audio.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const v = require('./teacherVoice');
const { meanVector } = require('./diarize');

const seg = (track, i) => ({ track, seq: i, path: `lessonRecordings/r/${track}_00${i}.webm`, startMs: i * 300000 });
const web = (id, startedAt, n = 4, extra = {}) => ({ id, status: 'done', startedAt, segments: [...Array(n)].flatMap((_, i) => [seg('teacher', i), seg('student', i)]), ...extra });

test('sources: the newest finished web lessons, teacher track only, from the middle', () => {
  const list = [
    web('old', '2026-11-01T10:00:00Z'),
    web('new', '2026-12-01T10:00:00Z'),
    web('room', '2026-12-05T10:00:00Z', 4, { mode: 'classroom' }),
    web('gone', '2026-12-06T10:00:00Z', 4, { audioDeletedAt: '2026-12-07' }),
    web('busy', '2026-12-07T10:00:00Z', 4, { status: 'transcribing' }),
    web('self', '2026-12-08T10:00:00Z'),
  ];
  const picked = v.pickProfileSources(list, { exclude: ['self'], maxRecordings: 2, perRecording: 2 });
  assert.deepEqual(picked.map((p) => p.recordingId), ['new', 'new', 'old', 'old']);
  assert.ok(picked.every((p) => /teacher_/.test(p.path)));
  assert.equal(picked[0].path, 'lessonRecordings/r/teacher_002.webm');
  assert.deepEqual(v.pickProfileSources([web('one', '2026-12-01', 1)]).map((p) => p.path), ['lessonRecordings/r/teacher_000.webm']);
});

test('cache freshness: same model, same version, younger than 30 days', () => {
  const now = Date.parse('2026-12-11T00:00:00Z');
  const ok = { version: v.PROFILE_VERSION, model: 'm.onnx', createdAt: '2026-12-01T00:00:00Z', embedding: [1] };
  assert.equal(v.profileFresh(ok, { model: 'm.onnx', now }), true);
  assert.equal(v.profileFresh({ ...ok, model: 'other.onnx' }, { model: 'm.onnx', now }), false);
  assert.equal(v.profileFresh({ ...ok, createdAt: '2026-10-01T00:00:00Z' }, { model: 'm.onnx', now }), false);
  assert.equal(v.profileFresh({ ...ok, embedding: [] }, { model: 'm.onnx', now }), false);
  assert.equal(v.profileFresh(null, { now }), false);
});

test('profile: built from the web lessons, cached, and read from the cache next time', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-voice-test-'));
  try {
    let listed = 0;
    const args = {
      teacherUid: 'teacher/1', cacheDir: dir, model: 'm.onnx', now: Date.parse('2026-12-11T00:00:00Z'), mean: meanVector,
      listRecordings: async () => { listed += 1; return [web('a', '2026-12-01'), web('b', '2026-12-02')]; },
      voiceOf: async (p) => (p.includes('teacher_003') ? null : [1, 0]), // one file without a clear voice
    };
    const made = await v.teacherProfile(args);
    assert.equal(made.pieces, 2);
    assert.deepEqual(made.embedding, [1, 0]);
    assert.deepEqual(made.recordings.sort(), ['a', 'b']);
    assert.ok(fs.existsSync(v.cacheFile(dir, 'teacher/1')), 'the file name is made safe');
    const again = await v.teacherProfile(args);
    assert.equal(listed, 1, 'second time from the cache, no Firestore read');
    assert.deepEqual(again.embedding, [1, 0]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('profile: no web lessons or too little voice → null; a failing file is skipped', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-voice-test-'));
  try {
    const none = await v.teacherProfile({ teacherUid: 't2', cacheDir: dir, model: 'm', mean: meanVector, listRecordings: async () => [], voiceOf: async () => [1] });
    assert.equal(none, null);
    const logs = [];
    const broken = await v.teacherProfile({
      teacherUid: 't3', cacheDir: dir, model: 'm', mean: meanVector, log: (...a) => logs.push(a.join(' ')),
      listRecordings: async () => [web('a', '2026-12-01')], voiceOf: async (p) => { if (p.includes('002')) throw new Error('bad audio'); return [0, 1]; },
    });
    assert.equal(broken, null, 'one piece is too little');
    assert.match(logs[0], /skipped/);
    assert.equal(await v.teacherProfile({ teacherUid: '', cacheDir: dir }), null);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
