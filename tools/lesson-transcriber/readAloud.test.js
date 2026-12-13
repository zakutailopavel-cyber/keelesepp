'use strict';
// Fictional data only (the repository is public). The same cases as test_profile.py (WORKSHEET, revision 1).
const test = require('node:test');
const assert = require('node:assert/strict');
const { readMatcher } = require('./readAloud');
const { learnerSentences } = require('./analysis');

const WORKSHEET = 'Tallinna vanalinn on väga vana ja ilus linnaosa. Turistid jalutavad kitsastel tänavatel ja vaatavad '
  + 'kõrgeid kirikutorne, mis on näha juba kaugelt merelt. Raekoja platsil on suvel palju inimesi, kes '
  + 'joovad kohvi ja kuulavad tänavamuusikuid. Talvel seisab platsil suur jõulukuusk ja seal on jõuluturg, '
  + 'kus müüakse sooje sokke, piparkooke ja kuuma jooki.';

test('readMatcher: exact and misheard reading is read, own words about the sheet are not', () => {
  const isRead = readMatcher([WORKSHEET]);
  assert.equal(isRead('Tallinna vanalinn on väga vana ja ilus linnaosa.'), true);
  assert.equal(isRead('Turistit jalutava kitsastes tänavates ja vaatava kõrge kirikutornid, mis näha juba kauge mere.'), true);
  assert.equal(isRead('Talvel seisab platsil suure jõulukuuse ja seal jõuluturu, kus müüakse soojad sokid ja piparkoogid.'), true);
  assert.equal(isRead('Mulle meeldib jõuluturg, sest seal on piparkoogid ja sooja jooki ning Raekoja plats on talvel ilus.'), false);
  assert.equal(isRead('Ma elan Tartus.'), false);
  assert.equal(readMatcher([])('Tallinna vanalinn on väga vana ja ilus linnaosa.'), false);
});

test('learnerSentences: a sentence read from the sheet is not sent to GEC', () => {
  const line = (text, startMs) => ({ speaker: 'student', startMs, text, lang: 'et', unsure: [1] });
  const transcript = [line('Turistit jalutava kitsastes tänavates ja vaatava kõrge kirikutornid, mis näha juba kauge mere.', 0),
    line('Mina eile käisin vanalinnas oma sõbraga.', 60000)];
  assert.equal(learnerSentences(transcript).length, 2);
  assert.deepEqual(learnerSentences(transcript, 'et', null, { isRead: readMatcher([WORKSHEET]) }).map((s) => s.startMs), [60000]);
});
