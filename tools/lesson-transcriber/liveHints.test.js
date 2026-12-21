'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isForeign, lineFilter, glueWindow, danglingEnd, hintKind, selfCorrected, buildHints, HINT_GAP_MS } = require('./liveHints');

const w = (s) => s.split(' ');

test('isForeign: Russian in Latin letters and Cyrillic are not Estonian; Estonian with „no”, „ta”, „on” is', () => {
  assert.equal(isForeign('Nii zda, što kohan de kusest.'), true);
  assert.equal(isForeign('Ahah, nõrg tak.'), true);
  assert.equal(isForeign('Kui bensiin, takõ bõli k bensiin.'), true);
  assert.equal(isForeign('Ну да, хотел сделать.'), true);
  assert.equal(isForeign('No ta on väga tore ja ma tahan minna.'), false);
  assert.equal(isForeign('Mhmh, mhmh.'), false);
  // mostly words the lexicon does not know → misheard noise
  const known = (x) => ['ja', 'on', 'see'].includes(x);
  assert.equal(isForeign('Galazaba lätus leia glasnovõ', known), true);
});

test('lineFilter: foreign, reading (the sheet matcher), fragment, speech', () => {
  const isRead = (t) => t.includes('noortel oodatakse');
  assert.equal(lineFilter('No vot, prosto tak.'), 'foreign');
  assert.equal(lineFilter('Tänapäeva noortel oodatakse üha enam iseseisvust.', { isRead }), 'reading');
  assert.equal(lineFilter('Palju korda.'), 'fragment');
  assert.equal(lineFilter('No ja.'), 'fragment');
  assert.equal(lineFilter('Nad ei tahavad töötada.'), '');
  // a broken matcher is not reading
  assert.equal(lineFilter('Nad ei tahavad töötada.', { isRead: () => { throw new Error('x'); } }), '');
});

test('glueWindow: next file within 1.5 s is one utterance; a question, a gap, a skipped seq or Russian break it', () => {
  const prev = { seq: 4, startMs: 1000, endMs: 3000, text: 'Meil ei ole vaba aega või.' };
  assert.deepEqual(glueWindow(prev, { seq: 5, startMs: 3800, text: '. Väga vähe vaba aega.' }),
    { text: 'Meil ei ole vaba aega või väga vähe vaba aega.', offset: 6, prevWords: 6 });
  assert.equal(glueWindow(prev, { seq: 5, startMs: 5000, text: 'Väga.' }), null);
  assert.equal(glueWindow(prev, { seq: 6, startMs: 3500, text: 'Väga.' }), null);
  assert.equal(glueWindow({ ...prev, text: 'Kas sa tuled?' }, { seq: 5, startMs: 3500, text: 'Jah.' }), null);
  assert.equal(glueWindow({ ...prev, filter: 'foreign' }, { seq: 5, startMs: 3500, text: 'Jah.' }), null);
});

test('danglingEnd: an extra or a missing word at the cut of a file', () => {
  assert.equal(danglingEnd({ from: 5, to: 6, fix: '' }, 6), true);
  assert.equal(danglingEnd({ from: 6, to: 6, fix: 'on' }, 6), true);
  assert.equal(danglingEnd({ from: 2, to: 3, fix: 'taha' }, 4), false);
  assert.equal(danglingEnd({ from: 5, to: 6, fix: 'kordi' }, 6), false);
});

test('hintKind: strong patterns with a ready question, repeated-only forms, rewrites and known wrong fixes left out', () => {
  const neg = hintKind(w('Nad ei tahavad töötada.'), { from: 2, to: 3, fix: 'taha', kind: 'vorm' });
  assert.equal(neg.kind, 'eitus');
  assert.equal(neg.strong, true);
  assert.equal(neg.context, 'ei');
  assert.equal(neg.prompt, '„Nad tahavad töötada”. Aga eitavalt?');
  const palju = hintKind(w('Palju korda, aga sõpradega.'), { from: 1, to: 2, fix: 'kordi', kind: 'vorm' });
  assert.equal(palju.kind, 'palju');
  assert.match(palju.prompt, /palju \+ mitmuse osastav/);
  const on = hintKind(w('Ja see väga raske.'), { from: 2, to: 2, fix: 'on', kind: 'sõna puudu' });
  assert.equal(on.kind, 'olema');
  assert.equal(on.prompt, '„Ja see … väga raske.” — mis sõna puudub?');
  const v2 = hintKind(w('Pärast valmistumist ma lei, leian aega puhkamiseks.'), { from: 2, to: 5, fix: 'leian ma', kind: 'sõnajärg, liigne sõna' });
  assert.equal(v2.kind, 'sonajarg');
  assert.match(v2.prompt, /^„Pärast valmistumist …” — kus on tegusõna/);
  const inf = hintKind(w('Ma tahan õppima eesti keelt.'), { from: 2, to: 3, fix: 'õppida', kind: 'vorm' });
  assert.equal(inf.kind, 'infinitiiv');
  // not a verb form after „võib” (misheard): no hint
  assert.equal(hintKind(w('Siis nii kolmas soovib andme võib lõppu.'), { from: 6, to: 7, fix: 'lõpetada', kind: 'vorm' })?.kind === 'infinitiiv', false);
  const form = hintKind(w('Pärast koolivaheajal.'), { from: 1, to: 2, fix: 'koolivaheaega', kind: 'vorm' });
  assert.equal(form.kind, 'vorm');
  assert.equal(form.strong, false);
  // unsure, a rewrite, a known wrong fix (numeral, „koos …-ga”, valmistuma), a vocabulary swap
  assert.equal(hintKind(w('Nad ei tahavad töötada.'), { from: 2, to: 3, fix: 'taha', unsure: true }), null);
  assert.equal(hintKind(w('Need on palju, kui on.'), { from: 0, to: 5, fix: 'Neid on palju.' }), null);
  assert.equal(hintKind(w('Ma näen pildil neli noort.'), { from: 3, to: 4, fix: 'nelja' }), null);
  assert.equal(hintKind(w('Aega veeta koos vanematega.'), { from: 3, to: 4, fix: 'vanemate' }), null);
  assert.equal(hintKind(w('Ma valmistun eksamiks hästi.'), { from: 1, to: 2, fix: 'valmistan' }), null);
  assert.equal(hintKind(w('Ma näen tegevused siin.'), { from: 2, to: 3, fix: 'tugevused' }), null);
});

test('selfCorrected: the right form said in a next short line, or with a neighbour word', () => {
  assert.equal(selfCorrected(w('Palju korda.'), { from: 1, to: 2, fix: 'kordi' }, [{ text: 'Palju kordi.' }]), true);
  assert.equal(selfCorrected(w('Nad ei tahavad töötada.'), { from: 2, to: 3, fix: 'taha' }, [{ text: 'Aa, nad ei taha töötada.' }]), true);
  assert.equal(selfCorrected(w('Nad ei tahavad töötada.'), { from: 2, to: 3, fix: 'taha' }, [{ text: 'Ma tahan seda kunagi teha.' }]), false);
  assert.equal(selfCorrected(w('Ja see väga raske.'), { from: 2, to: 2, fix: 'on' }, [{ text: 'Väga raske neile.' }]), false);
});

const line = (seq, startMs, text, errors = [], extra = {}) => ({ seq, startMs, endMs: startMs + 2000, text, errors, status: 'done', ...extra });

test('buildHints: strong at once, a form only when repeated, self-corrected and filtered lines left out, one hint per 2.5 min', () => {
  const lines = [
    line(1, 10000, 'Nad ei tahavad töötada.', [{ from: 2, to: 3, fix: 'taha', kind: 'vorm' }]),
    line(2, 20000, 'Pärast koolivaheajal me sõitsime.', [{ from: 1, to: 2, fix: 'koolivaheaega', kind: 'vorm' }]),
    line(3, 30000, 'Palju korda.', [{ from: 1, to: 2, fix: 'kordi', kind: 'vorm' }], { glued: true }),
    line(4, 33000, 'Palju kordi.'),
    line(5, 40000, 'No vot, što tak.', [{ from: 0, to: 1, fix: 'Noh' }], { filter: 'foreign' }),
    line(6, 50000, 'Ja see väga raske.', [{ from: 2, to: 2, fix: 'on', kind: 'sõna puudu', unsure: true }]),
    line(7, 200000, 'Pärast koolivaheajal ma puhkan kodus.', [{ from: 1, to: 2, fix: 'koolivaheaega', kind: 'vorm' }]),
    line(8, 400000, 'Ma ei saa sellest aru.'),
  ];
  const { hints, summary } = buildHints(lines);
  assert.deepEqual(hints.map((h) => [h.kind, h.count, h.lineSeq]), [['eitus', 1, 1], ['vorm', 2, 7]]);
  const [first, second] = hints;
  assert.equal(first.sentence, 'Nad ei tahavad töötada.');
  assert.deepEqual([first.from, first.to, first.said, first.fix, first.context], [2, 3, 'tahavad', 'taha', 'ei']);
  assert.ok(second.atMs - first.atMs >= HINT_GAP_MS);
  assert.equal(summary.selfCorrected, 1);
  assert.equal(summary.total, 8);
  assert.equal(summary.reading, false);
  // its turn has not come yet: released only when a line at least 2.5 min after the first hint is there
  assert.deepEqual(buildHints(lines.slice(0, 7)).hints.map((h) => h.kind), ['eitus', 'vorm']);
  assert.deepEqual(buildHints([...lines.slice(0, 6), line(7, 100000, 'Pärast koolivaheajal ma puhkan kodus.', [{ from: 1, to: 2, fix: 'koolivaheaega', kind: 'vorm' }])]).hints.map((h) => h.kind), ['eitus']);
  // stable: the same lines give the same queue (a Mac restart rebuilds it)
  assert.deepEqual(buildHints(lines), buildHints(lines));
});

test('buildHints: reading now, lag and waiting files in the summary; old files without filters still work', () => {
  const lines = [
    line(1, 1000, 'Tänapäeva noortel oodatakse üha enam.', [], { filter: 'reading' }),
    line(2, 6000, 'Samal ajal puutuvad nad kokku infoga.', [], { filter: 'reading' }),
    line(3, 9000, 'Mis see on?'),
  ];
  const { summary } = buildHints(lines, { lagMs: 25300.4, waiting: 6 });
  assert.deepEqual(summary, { total: 3, selfCorrected: 0, reading: true, lagMs: 25300, waiting: 6 });
  assert.deepEqual(buildHints([{ seq: 1, text: 'Tere', status: 'done' }, { seq: 2, status: 'skipped' }]).hints, []);
});
