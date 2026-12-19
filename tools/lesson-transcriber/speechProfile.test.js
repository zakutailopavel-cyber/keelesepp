'use strict';
// Fictional lines only (the repository is public); profile.py itself is tested with pytest (test_profile.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const { speechProfile, profileLines } = require('./speechProfile');

const transcript = [
  { speaker: 'teacher', startMs: 0, text: 'Mida sa eile tegid?' },
  { speaker: 'student', startMs: 2000, text: 'Eile mina koristasin korterit.' },
  { speaker: 'student', startMs: 5000, text: 'Я не знаю, как сказать.' },
  { speaker: 'student', startMs: 7000, text: 'Siis ma läksin turule.', lang: 'et' },
  { speaker: 'student', startMs: 9000, text: '   ' },
];

test('profileLines keeps only the learner\'s Estonian lines with their time and the teacher\'s line before', () => {
  assert.deepEqual(profileLines(transcript, 'et'), [
    { text: 'Eile mina koristasin korterit.', startMs: 2000, prev: 'Mida sa eile tegid?', turn: 1 },
    { text: 'Siis ma läksin turule.', startMs: 7000, prev: 'Mida sa eile tegid?', turn: 1 },
  ]);
  assert.deepEqual(profileLines(transcript.slice(1), 'et')[0], { text: 'Eile mina koristasin korterit.', startMs: 2000, turn: 0 });
});

test('profileLines numbers the turns: a new teacher line starts a new turn, the same prev text does not join them', () => {
  const t = [
    { speaker: 'teacher', text: 'Räägi.' }, { speaker: 'student', text: 'Ma elan Tartus.' }, { speaker: 'student', text: 'Mul on koer.' },
    { speaker: 'teacher', text: 'Räägi.' }, { speaker: 'student', text: 'Ma töötan poes.' },
  ];
  assert.deepEqual(profileLines(t, 'et').map((l) => l.turn), [1, 1, 2]);
});

test('the worksheet texts go to profile.py as sources', async () => {
  let input = null;
  await speechProfile(transcript, 'et', { sources: ['Tallinna vanalinn on vana.', '', null], run: async (_py, stdin) => { input = JSON.parse(stdin); return '{"profile":null}'; } });
  assert.deepEqual(input.sources, ['Tallinna vanalinn on vana.']);
});

test('English lessons get no profile and python is not started', async () => {
  let called = false;
  assert.equal(await speechProfile(transcript, 'en', { run: async () => { called = true; return '{}'; } }), null);
  assert.equal(called, false);
});

test('the profile from profile.py is returned as it is', async () => {
  let input = null;
  const profile = await speechProfile(transcript, 'et', { python: 'py', run: async (python, stdin) => { input = { python, stdin }; return JSON.stringify({ profile: { version: 1, words: 25 } }); } });
  assert.deepEqual(profile, { version: 1, words: 25 });
  assert.equal(input.python, 'py');
  assert.equal(JSON.parse(input.stdin).lines.length, 2);
});

test('too little speech: profile.py answers null → no profile', async () => {
  assert.equal(await speechProfile(transcript, 'et', { run: async () => '{"profile":null}' }), null);
});

test('EstNLTK missing → a warning in the log, no profile, no throw', async () => {
  const logged = [];
  const profile = await speechProfile(transcript, 'et', {
    run: async () => { throw new Error("profile.py exit 1: ModuleNotFoundError: No module named 'estnltk'"); },
    log: (...a) => logged.push(a.join(' ')),
  });
  assert.equal(profile, null);
  assert.match(logged[0], /EstNLTK puudub/);
});

test('python missing or garbage output → no profile, no throw', async () => {
  const logged = [];
  const enoent = Object.assign(new Error('spawn python3 ENOENT'), { code: 'ENOENT' });
  assert.equal(await speechProfile(transcript, 'et', { run: async () => { throw enoent; }, log: (...a) => logged.push(a.join(' ')) }), null);
  assert.equal(await speechProfile(transcript, 'et', { run: async () => 'not json', log: (...a) => logged.push(a.join(' ')) }), null);
  assert.equal(logged.length, 2);
});

test('a real missing interpreter is handled by runPython too', async () => {
  const logged = [];
  assert.equal(await speechProfile(transcript, 'et', { python: '/nonexistent/python-keelesepp', log: (...a) => logged.push(a.join(' ')) }), null);
  assert.equal(logged.length, 1);
});

test('ASR audit 2026-12-18: unsure words go to profile.py as `doubt`; a mixed line is all doubtful', () => {
  const lines = profileLines([
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Ma ei saa küll.', lang: 'et', unsure: [3] },
    { speaker: 'student', startMs: 2000, endMs: 3000, text: 'Ma ei joo piima.', lang: 'et', mixed: true },
    { speaker: 'student', startMs: 4000, endMs: 5000, text: 'Ma elan Tartus.', lang: 'et' },
  ], 'et');
  assert.deepEqual(lines.map((l) => l.doubt || null), [['küll.'], ['Ma', 'ei', 'joo', 'piima.'], null]);
});
