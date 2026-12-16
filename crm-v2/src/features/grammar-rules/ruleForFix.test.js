import { describe, expect, it } from 'vitest';
import { ruleForFix } from './ruleForFix.js';

const id = (said, corrected) => ruleForFix(said, corrected)?.id || null;

describe('ruleForFix', () => {
  it.each([
    ['Eile ma ei läksin kooli.', 'Eile ma ei läinud kooli.', 'eitus-minevikus'],
    ['Nad ei tulid tundi.', 'Nad ei tulnud tundi.', 'eitus-minevikus'],
    ['Ma ei loen.', 'Ma ei loe.', 'olema-olevik-eitus'],
    ['Ma hakkan õppida eesti keelt.', 'Ma hakkan õppima eesti keelt.', 'tahan-hakkan'],
    ['Ma tahan ujuma.', 'Ma tahan ujuda.', 'tahan-hakkan'],
    ['Ma pean minna.', 'Ma pean minema.', 'modaalverbid'],
    ['Ostsin kaks raamatud.', 'Ostsin kaks raamatut.', 'osastav-kogused'],
    ['Palun tass tee.', 'Palun tass teed.', 'osastav-kogused'],
    ['Ma tulen homme kui saan.', 'Ma tulen homme, kui saan.', 'kui-siis'],
    ['Mees kes seal seisab on mu isa.', 'Mees, kes seal seisab, on mu isa.', 'relatiivlaused'],
    ['Ta tuli koju, ja isa läks.', 'Ta tuli koju ja isa läks.', 'liitlause-koma'],
    ['Homme ema tuleb.', 'Homme tuleb ema.', 'sonajarg'],
    ['Kas kus sa elad?', 'Kus sa elad?', 'kusisonad'],
    ['Ma meeldib kohv.', 'Mulle meeldib kohv.', 'meeldima'],
    ['Ta olevat käis Pariisis.', 'Ta olevat käinud Pariisis.', 'kaudne-kone'],
    ['Ma lähen kool.', 'Ma lähen kooli.', null],
    ['Ma lähen poe.', 'Ma lähen poodi.', null],
    ['Ma elan Tallinn.', 'Ma elan Tallinnas.', 'kohanimed'],
    ['Ma sõidan bussi.', 'Ma sõidan bussiga.', 'ilmautlev-kaasautlev'],
    ['Ma töötan arst.', 'Ma töötan arstina.', 'olev-saav'],
    ['Kui mul on aega, ma läheksin.', 'Kui mul on aega, ma lähen.', 'tingiv-koneviis'],
    ['Ma tahan kohvi.', 'Ma tahaksin kohvi.', 'viisakas-palve'],
    ['Kui mul oleks aega, ma lähen kinno.', 'Kui mul oleks aega, ma läheksin kinno.', 'tingiv-koneviis'],
    ['Maja ehitas 1920. aastal.', 'Maja ehitati 1920. aastal.', 'umbisikuline'],
    ['Kui jõudsime, rong on läinud.', 'Kui jõudsime, rong oli läinud.', null],
    ['Eile ta elab maal.', 'Eile ta elas maal.', 'lihtminevik'],
    ['Ma kirjutan kiri.', 'Ma kirjutasin kirja.', 'lihtminevik'],
    ['Ma võtsin otsuse.', 'Ma tegin otsuse.', null],
    ['See on väga huvitav.', 'See on väga huvitav.', null],
    ['', 'Midagi', null],
  ])('%s → %s', (said, corrected, expected) => {
    expect(id(said, corrected)).toBe(expected);
  });

  it('returns a catalogue rule with its scheme', () => {
    const rule = ruleForFix('Ma ei loen.', 'Ma ei loe.');
    expect(rule.title).toMatch(/Olema/);
    expect(rule.scheme).toMatch(/\.png$/);
  });
});

describe('ruleForFix — false rules seen on lesson recordings (prod check 2026-12-16)', () => {
  const id = (a, b) => ruleForFix(a, b)?.id || '';
  it('another word or form is not a case', () => {
    expect(id('Aga see on nii tähtega.', 'Aga see on nii tähtis.')).toBe('');
    expect(id('Päris on.', 'Päriselt on.')).toBe('');
    expect(id('Väga ammu töötada.', 'Väga ammu töötas.')).toBe('');
    expect(id('Lillede uur lõhn.', 'Lille uur lõhn.')).toBe('');
  });
  it('a case swap on the same base still is one', () => {
    expect(id('Ma olen siin Aafrikasse.', 'Ma olen siin Aafrikas.')).toMatch(/kohanimed|kohakaanded/);
    expect(id('Muuseumi ei ole ainult vanu.', 'Muuseumis ei ole ainult vanu.')).toBe('kohakaanded');
    expect(id('Ma elan linn.', 'Ma elan linnas.')).toBe('kohakaanded');
    expect(id('Ma lähen sõbrale külla ema.', 'Ma lähen sõbrale külla emale.')).toBe('kohakaanded-peal');
  });
  it('a plural noun or a participle is not a verb person; a pronoun makes it one', () => {
    expect(id('Eesti probleeme.', 'Eesti probleemid.')).toBe('');
    expect(id('Te praegu olete suunud.', 'Te olete praegu suunatud.')).not.toBe('poorded');
    expect(id('Sa saan aru.', 'Sa saad aru.')).toBe('poorded');
    expect(id('Nad kasvab siin.', 'Nad kasvavad siin.')).toBe('poorded');
  });
  it('a negative sentence: the verb after „ei” is not the object; a partitive adding -a is not -ga/-ta', () => {
    expect(id('Ei liiku.', 'Ei liigu.')).not.toBe('sihitis');
    expect(id('Planeerida oma vaba aeg.', 'Planeerida oma vaba aega.')).not.toBe('ilmautlev-kaasautlev');
  });
});
