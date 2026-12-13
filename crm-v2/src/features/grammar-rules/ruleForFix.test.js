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
