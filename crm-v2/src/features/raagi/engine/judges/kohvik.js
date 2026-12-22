// Judges of „Kohvikus” (content/kohvik.js).
import { error, ok, unclear } from '../judgeKit.js';
import { FOOD } from '../../content/words.js';
import { chain, fixBareVerb, fixCounts, fixObjects, formIndex } from './common.js';

const FOOD_INDEX = formIndex([FOOD]);
const ORDER_VERBS = ['soovin', 'tahan', 'võtan', 'joon', 'söön', 'tellin', 'sooviksin', 'tahaksin', 'võtaksin', 'soovib', 'tahab', 'võtab'];
const MA_N = { soovib: 'soovin', soovid: 'soovin', soovima: 'soovin', tahab: 'tahan', tahad: 'tahan', tahtma: 'tahan', võtab: 'võtan', võtad: 'võtan', võtma: 'võtan', maksab: 'maksan', maksad: 'maksan', maksma: 'maksan' };
function fixMaN(s) {
  const re = /((?:^| )(?:ma|mina) (?:\p{L}+ )?)(soovib|soovid|soovima|tahab|tahad|tahtma|võtab|võtad|võtma|maksab|maksad|maksma)(?= |$)/u;
  const m = s.match(re);
  return m ? { fixed: s.replace(re, `$1${MA_N[m[2]]}`), rule: 'ma-n' } : null;
}

function order(text, n) {
  const fixed = chain(n, [
    (s) => fixMaN(s),
    (s) => fixCounts(s, FOOD_INDEX),
    (s) => fixObjects(s, ORDER_VERBS, FOOD_INDEX),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  const t = n.split(' ');
  if (t.some((w) => FOOD_INDEX.has(w)) || /(?:^| )(?:soovin|tahan|võtan|tellin|sooviksin|tahaksin|ei soovi|ei taha|ei aitäh|aitäh)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'mida-osastav');
}

function maitse(text, n) {
  const fixed = chain(n, [
    (s) => (/(?:^| )on (?:väga |nii |päris )?hästi(?= |$)/u.test(s) ? { fixed: s.replace(/((?:^| )on (?:väga |nii |päris )?)hästi/u, '$1hea'), rule: 'hea-hasti' } : null),
    (s) => (/(?:^| )maitseb (?:väga |nii |päris )?hea(?= |$)/u.test(s) ? { fixed: s.replace(/((?:^| )maitseb (?:väga |nii |päris )?)hea/u, '$1hästi'), rule: 'hea-hasti' } : null),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:hea|hästi|maitsev|maitseb|suurepärane|väga|super|aitäh|halb|soolane|magus|kuum|külm)/u.test(n)) return ok(text);
  return unclear(text, 'hea-hasti');
}

function maksan(text, n) {
  const fixed = chain(n, [
    fixMaN,
    (s) => fixBareVerb(s, 'maksab|maksad', 'maksan', 'ma-n'),
    (s) => (/(?:^| )(?:kaart|kaardi|kaardis|kaardil|kaardaga|kaardig|kaarti)(?= |$)/u.test(s) ? { fixed: s.replace(/(^| )(?:kaart|kaardi|kaardis|kaardil|kaardaga|kaardig|kaarti)(?= |$)/u, '$1kaardiga'), rule: 'millega-ga' } : null),
    (s) => (/(?:^| )(?:sularaha|sularahaga|sularahal|sularahta)(?= |$)/u.test(s) ? { fixed: s.replace(/(^| )(?:sularaha|sularahaga|sularahal|sularahta)(?= |$)/u, '$1sularahas'), rule: 'sularahas' } : null),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:kaardiga|sularahas|telefoniga|mobiiliga|ülekandega)/u.test(n)) return ok(text);
  return unclear(text, 'millega-ga');
}

function ask(text, n) {
  const fixed = chain(n, [
    (s) => (/^(kui palju (?:see|kohv|tee|supp|\p{L}+) )(maksad|maksan|maksma|maksate|maksavad)$/u.test(s)
      ? { fixed: s.replace(/(maksad|maksan|maksma|maksate|maksavad)$/u, 'maksab'), rule: 'see-b' } : null),
    (s) => (/^(?:kas )?(?:ma |mina )?(?:saan|saab) (?:maksta )?(?:kaart|kaardi|kaardil)(?: maksta)?$/u.test(s)
      ? { fixed: s.replace(/(?:kaart|kaardi|kaardil)/u, 'kaardiga'), rule: 'millega-ga' } : null),
  ]);
  if (fixed) return error(text, `${fixed.fixed}?`, fixed.rule);
  const topics = [
    ['hind', /maksab|hind|kui palju|mis see maksab/u],
    ['kaart', /kaardiga|kaart/u],
    ['menuu', /menüü|soovitate|mis on täna|supp|mida (?:teil )?on/u],
    ['wc', /tualett|wc|vetsu/u],
  ];
  if (/\?\s*$/.test(String(text).trim()) || /^(kui|kas|mis|mida|kus|milline)(?: |$)/u.test(n)) {
    for (const [topic, re] of topics) if (re.test(n)) return ok(text, { topic });
    return ok(text, { topic: 'other' });
  }
  return unclear(text, 'kysi');
}

export const STEP_JUDGES = { 'kh-jook': order, 'kh-sook': order, 'kh-maitse': maitse, 'kh-maksan': maksan, 'kh-kysi': ask };
export const ASK = ask;
