// The client copy of the Mac's noise check must agree with tools/lesson-transcriber/gecNoise.js (invented sentences).
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { correctionSize, isSmallRepair, judgeNoise } from './correctionNoise.js';

const require = createRequire(import.meta.url);
const mac = require('../../../../tools/lesson-transcriber/gecNoise.js');

const PAIRS = [
  ['Ma elan Tallinn', 'Ma elan Tallinnas'],
  ['Õhtuti ma teen kodutööd', 'Õhtuti teen ma kodutööd'],
  ['Ta väga tore', 'Ta on väga tore'],
  ['No nii et aitäh.', 'Ida, nii et.'],
  ['Seal on see suur maja, kus lapsed.', 'Seal on selge suur maja, kus lapsed.'],
  ['Minnes, karssad minnes selle.', 'Mine seda vagni.'],
  ['Mul on täna head uja.', 'Mul on täna hea tuju.'],
  ['Eile ma läks pood ja ostis leib', 'Eile läksin ma poodi ja ostsin leiba'],
  ['Me läheme homme koos sõpradega kinno ja pärast sööme', 'Me läheme homme koos sõpradega kinno ja pärast sööme pitsat'],
  ['Ma tahan minna koju sest ma olen väsinud', 'Ma tahan minna koju, sest olen väsinud'],
  ['Enne vaid.', 'Vaatame järgmist.'],
  ['Minu vend töötab haiglas ja ta on arst', 'Minu vend töötab haiglas ja ta on kokk'],
];

// the word rules (gecNoise.judgeWords); the Mac's later put-back of accepted variants (acceptedVariants, 22.12.2026) cleans
// or drops a correction before it is stored, so it is not copied here
describe('correctionNoise = gecNoise.judgeWords', () => {
  it.each(PAIRS)('%s → %s', (said, corrected) => {
    expect(judgeNoise(said, corrected)).toEqual(mac.judgeWords(said, corrected));
  });
});

describe('isSmallRepair', () => {
  it('keeps small plain repairs (a form, word order, one missing word in a longer sentence)', () => {
    expect(isSmallRepair('Ma elan Tallinn', 'Ma elan Tallinnas')).toBe(true);
    expect(isSmallRepair('Õhtuti ma teen kodutööd', 'Õhtuti teen ma kodutööd')).toBe(true);
    expect(isSmallRepair('Ma tahan minna koju sest ma olen väsinud', 'Ma tahan minna koju, sest olen väsinud')).toBe(true);
  });
  it('refuses another sentence, an unsure one, a big rewrite, no change and empty input', () => {
    expect(isSmallRepair('Seal on see suur maja, kus lapsed.', 'Seal on selge suur maja, kus lapsed.')).toBe(false); // drop
    expect(isSmallRepair('Minnes, karssad minnes selle.', 'Mine seda vagni.')).toBe(false); // drop
    expect(isSmallRepair('Mul on täna head uja.', 'Mul on täna hea tuju.')).toBe(false); // unsure (misheard)
    expect(isSmallRepair('Eile ma läks pood ja ostis leib', 'Eile läksin ma poodi ja ostsin leiba')).toBe(false); // 4 words
    expect(isSmallRepair('Ma elan Tallinnas.', 'ma elan Tallinnas')).toBe(false);
    expect(isSmallRepair('', 'Ma elan')).toBe(false);
  });
  it('counts changed words one by one; a moved word is no change', () => {
    expect(correctionSize('Õhtuti ma teen kodutööd', 'Õhtuti teen ma kodutööd')).toMatchObject({ changed: 0, lengthDelta: 0 });
    expect(correctionSize('Eile ma läks pood ja ostis leib', 'Eile läksin ma poodi ja ostsin leiba')).toMatchObject({ changed: 4 });
  });
});
