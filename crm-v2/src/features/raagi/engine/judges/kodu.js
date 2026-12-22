// Judges of „Kodu” (content/kodu.js).
import { error, ok, unclear } from '../judgeKit.js';
import { HOME_THINGS, ORDINALS } from '../../content/words.js';
import { chain, fixBareVerb, fixCounts, fixPerson, formIndex } from './common.js';

const THING_INDEX = formIndex([HOME_THINGS]);
const PLACES = [['korter|korterit|korterisse|korteri', 'korteris'], ['maja|majal|majja|majasse', 'majas'], ['ühiselamu|ühiselamul', 'ühiselamus'], ['eramaja|eramajal', 'eramajas']];
const elanN = (s) => fixPerson(s, 'ma|mina', 'elab|elad|elama', 'elan', 'ma-n') || fixBareVerb(s, 'elab|elad', 'elan', 'ma-n');

function elan(text, n) {
  const fixed = chain(n, [
    elanN,
    (s) => {
      for (const [wrong, right] of PLACES) {
        const re = new RegExp(`((?:^| )(?:elan|elame|elab) (?:\\p{L}+ )?)(${wrong})(?= |$)`, 'u');
        if (re.test(s)) return { fixed: s.replace(re, `$1${right}`), rule: 'kus-s' };
      }
      return null;
    },
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:elan|elame)(?: |$)/u.test(n) && /(s|l)(?: |$)/u.test(n.split(' ').pop())) return ok(text);
  if (/^(?:korteris|majas|ühiselamus|eramajas)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'kus-s');
}

const homeIn = (s) => {
  // „Minu korter on kolm tuba” → „Minu korteris on kolm tuba”; „Minu köök on laud …” → „Minu köögis on …”
  const m = s.match(/^((?:minu |mu |meie )?)(korter|kodu|maja|köök|tuba) on (?=.*(?:tuba|toad|tube|tooli|tool|laud|kapp|aken|voodi|diivan|kapp|külmkapp|pliit|riiul|lamp))/u);
  if (!m) return null;
  const ine = { korter: 'korteris', kodu: 'kodus', maja: 'majas', köök: 'köögis', tuba: 'toas' }[m[2]];
  return { fixed: s.replace(m[0], `${m[1]}${ine} on `), rule: 'kus-on' };
};

function toad(text, n) {
  const fixed = chain(n, [homeIn, (s) => fixCounts(s, THING_INDEX)]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:tuba|toaline|toaga|tube)(?: |$)|toaline|toaga/u.test(n)) return ok(text);
  return unclear(text, 'arv-osastav');
}

function koogis(text, n) {
  const fixed = chain(n, [homeIn, (s) => fixCounts(s, THING_INDEX)]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )on(?: |$)/u.test(n) || n.split(' ').some((w) => THING_INDEX.has(w) || /kapp|pliit|ahi|kraanikauss|nõudepesumasin/u.test(w))) return ok(text);
  return unclear(text, 'arv-osastav');
}

const ORD_ADE = new Map(ORDINALS);
const ADE_OK = new Set(ORDINALS.map(([, a]) => a));
function korrus(text, n) {
  const t = n.split(' ');
  const k = t.findIndex((w) => /^korrus/u.test(w));
  if (k >= 0) {
    const out = [...t];
    let rule = '';
    if (out[k] !== 'korrusel') { out[k] = 'korrusel'; rule = 'korrusel'; }
    const o = out[k - 1];
    if (o && !ADE_OK.has(o) && !/^\d+$/u.test(o)) {
      const base = ORDINALS.find(([nom, ade]) => o === nom || o.startsWith(ade.slice(0, -1)) || o.startsWith(nom.slice(0, -1)));
      if (base) { out[k - 1] = base[1]; rule = 'korrusel'; }
    }
    if (rule) return error(text, out.join(' '), rule);
    return ok(text);
  }
  if (t.some((w) => ADE_OK.has(w)) || /ühekorruseline|majas|eramajas|esimesel|katusekorrusel/u.test(n)) return ok(text);
  if (t.length === 1 && ORD_ADE.has(t[0])) return error(text, `${ORD_ADE.get(t[0])} korrusel`, 'korrusel');
  return unclear(text, 'korrusel');
}

function meeldib(text, n) {
  const m = n.match(/^(?:ma|mina|minu|mind|minule)(?= meeldi)/u);
  if (m) return error(text, n.replace(/^(?:ma|mina|minu|mind|minule)(?= meeldi)/u, 'mulle'), 'mulle-meeldib');
  if (/^(?:mulle|minule|meile) (?:väga )?(?:meeldib|meeldivad|ei meeldi)/u.test(n) || /(?:^| )meeldi/u.test(n)) return ok(text);
  return unclear(text, 'mulle-meeldib');
}

function ask(text, n) {
  const fixed = chain(n, [
    (s) => {
      for (const [wrong, right] of PLACES) {
        const re = new RegExp(`^(kas (?:sa|sina|te) elad?(?:e)? )(${wrong})$`, 'u');
        if (re.test(s)) return { fixed: s.replace(re, `$1${right}`), rule: 'kus-s' };
      }
      return null;
    },
    (s) => (/^mitu (?:toad|tube|toa)(?= |$)/u.test(s) ? { fixed: s.replace(/^mitu (?:toad|tube|toa)/u, 'mitu tuba'), rule: 'arv-osastav' } : null),
  ]);
  if (fixed) return error(text, `${fixed.fixed}?`, fixed.rule);
  const topics = [
    ['elan', /korteris|majas|kus (?:sa|sina|te) ela/u],
    ['toad', /mitu tuba|tube|tuba/u],
    ['korrus', /korrusel/u],
    ['meeldib', /meeldib/u],
    ['koogis', /köögis|köök/u],
  ];
  if (/\?\s*$/.test(String(text).trim()) || /^(kas|mitu|mis|kus|milline|mitmendal|kui)(?: |$)/u.test(n)) {
    for (const [topic, re] of topics) if (re.test(n)) return ok(text, { topic });
    return ok(text, { topic: 'other' });
  }
  return unclear(text, 'kysi');
}

export const STEP_JUDGES = { 'ko-elan': elan, 'ko-toad': toad, 'ko-koogis': koogis, 'ko-korrus': korrus, 'ko-meeldib': meeldib, 'ko-kysi': ask };
export const ASK = ask;
