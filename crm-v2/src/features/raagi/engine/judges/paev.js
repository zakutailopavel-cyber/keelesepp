// Judges of „Minu päev” (content/paev.js).
import { error, hasWord, ok, unclear } from '../judgeKit.js';
import { FOOD, THINGS } from '../../content/words.js';
import { chain, fixBareVerb, fixCounts, fixObjects, fixPerson, formIndex, isNum } from './common.js';

const FOOD_INDEX = formIndex([FOOD]);
const THING_INDEX = formIndex([THINGS]);
const MA = 'ma|mina';
const CLOCK = '(?:\\d+|üks|kaks|kolm|neli|viis|kuus|seitse|kaheksa|üheksa|kümme|üksteist|kaksteist|pool|veerand|kolmveerand)';

// ma + verb: the -n form (ärkab → ärkan), and „ma minen” → „ma lähen”
const person = (verbs) => (s) => {
  for (const [wrong, right] of verbs) {
    const out = fixPerson(s, MA, wrong, right, 'ma-n') || fixBareVerb(s, wrong, right, 'ma-n');
    if (out) return out;
  }
  return null;
};
const minen = (s) => (/(?:^| )(?:minen|minan|mine|minema)(?= |$)/u.test(s) && !/ ei /u.test(s)
  ? { fixed: s.replace(/(^| )(?:minen|minan|mine|minema)(?= |$)/u, '$1lähen'), rule: 'ma-lahen' } : null);

function arkan(text, n) {
  const fixed = chain(n, [
    person([['ärkab|ärkad|ärkama|ärka', 'ärkan'], ['tõuseb|tõused|tõusma|tõuse', 'tõusen']]),
    // „Ma ärkan seitse” → „kell seitse”; „kella seitse” → „kell seitse”
    (s) => (new RegExp(`(?:^| )kella (${CLOCK})`, 'u').test(s) ? { fixed: s.replace(/(^| )kella /u, '$1kell '), rule: 'kell' } : null),
    (s) => (new RegExp(`(?:ärkan|tõusen|ärkab|tõuseb) (${CLOCK})(?: |$)`, 'u').test(s) ? { fixed: s.replace(new RegExp(`(ärkan|tõusen) (${CLOCK})`, 'u'), '$1 kell $2'), rule: 'kell' } : null),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:ärkan|tõusen|ärkame)(?: |$)/u.test(n) && (hasWord(n, 'kell') || /vara|hilja|hommikul|tavaliselt/u.test(n))) return ok(text);
  if (new RegExp(`^(?:kell )?${CLOCK}(?: ${CLOCK})?(?: hommikul)?$`, 'u').test(n)) return ok(text); // „Kell seitse.”
  if (/(?:^| )(?:ärkan|tõusen)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'kell');
}

const EAT = ['joon', 'söön', 'võtan', 'joob', 'sööb', 'jood', 'sööd'];
function hommik(text, n) {
  const fixed = chain(n, [
    person([['joob|jood|jooma', 'joon'], ['sööb|sööd|sööma', 'söön'], ['teeb|teed', 'teen']]),
    (s) => fixObjects(s, EAT, FOOD_INDEX),
    (s) => fixCounts(s, FOOD_INDEX),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:joon|söön|võtan|ei söö|ei joo)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'mida-osastav');
}

const WHERE_TO = [['töö|tööl|tööse|töösse|tööks', 'tööle'], ['kool|koolis|koolile|koolisse', 'kooli'], ['ülikool|ülikoolis|ülikoolile', 'ülikooli'], ['kursused|kursustel', 'kursustele'], ['pood|poes', 'poodi']];
function tool(text, n) {
  const fixed = chain(n, [
    minen,
    person([['läheb|lähed|lähe|minna', 'lähen'], ['sõidab|sõidad|sõitma', 'sõidan'], ['hakkab|hakkad', 'hakkan']]),
    (s) => {
      for (const [wrong, right] of WHERE_TO) {
        const re = new RegExp(`((?:lähen|sõidan|läheb|lähme|ma lähen) )(${wrong})(?= |$)`, 'u');
        if (re.test(s)) return { fixed: s.replace(re, `$1${right}`), rule: 'kuhu-le' };
      }
      return null;
    },
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:lähen|sõidan|hakkan|algab|ei käi|töötan|ei tööta|olen kodus)(?: |$)/u.test(n)) return ok(text);
  if (new RegExp(`^(?:kell )?${CLOCK}`, 'u').test(n)) return ok(text);
  return unclear(text, 'kuhu-le');
}

const WATCH = ['vaatan', 'loen', 'kuulan', 'vaatab', 'loeb', 'kuulab', 'teen'];
function ohtu(text, n) {
  const fixed = chain(n, [
    person([['vaatab|vaatad|vaatama', 'vaatan'], ['loeb|loed|lugema', 'loen'], ['kuulab|kuulad|kuulama', 'kuulan'], ['teeb|teed|tegema', 'teen'], ['puhkab|puhkad', 'puhkan'], ['jalutab|jalutad', 'jalutan']]),
    (s) => fixObjects(s, WATCH, THING_INDEX),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:vaatan|loen|kuulan|teen|puhkan|jalutan|lähen|mängin|käin|olen|söön|magan|õpin|koristan|valmistan)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'mida-osastav');
}

function sport(text, n) {
  const fixed = chain(n, [
    person([['teeb|teed|tegema', 'teen'], ['käib|käid|käima', 'käin']]),
    (s) => fixObjects(s, ['teen', 'teeb'], THING_INDEX),
    // kaks kord / korrad → kaks korda; üks korda → üks kord
    (s) => {
      const t = s.split(' ');
      const i = t.findIndex((w, k) => k > 0 && /^(?:kord|korda|korrad|korda)$/u.test(w) && isNum(t[k - 1]));
      if (i < 0) return null;
      const one = t[i - 1] === 'üks' || t[i - 1] === '1';
      const want = one ? 'kord' : 'korda';
      if (t[i] === want) return null;
      t[i] = want;
      return { fixed: t.join(' '), rule: 'korda' };
    },
    // korda nädal / nädalal → nädalas; kuu → kuus
    (s) => (/(?:kord|korda) (?:nädal|nädalal|nädalasse)(?= |$)/u.test(s) ? { fixed: s.replace(/((?:kord|korda) )(?:nädal|nädalal|nädalasse)(?= |$)/u, '$1nädalas'), rule: 'korda' } : null),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:korda|kord) (?:nädalas|kuus|päevas|aastas)|iga (?:päev|nädal|hommik|õhtu)|mitte kunagi|harva|tihti|ei tee|vahel|alati|ei käi/u.test(n)) return ok(text);
  if (/(?:^| )(?:teen|käin|jooksen|ujun|mängin)(?: |$)/u.test(n)) return ok(text);
  return unclear(text, 'korda');
}

function ask(text, n) {
  const fixed = chain(n, [
    (s) => (/^mis kella /u.test(s) ? { fixed: s.replace(/^mis kella /u, 'mis kell '), rule: 'mis-kell' } : null),
    fixSa,
  ]);
  if (fixed) return error(text, `${fixed.fixed}?`, fixed.rule);
  const topics = [
    ['arkan', /(?:ärkad|tõused)/u],
    ['hommik', /hommikul|hommikusöök|(?:sööd|jood)/u],
    ['tool', /(?:tööle|kooli|lähed|tööpäev|töö algab)/u],
    ['ohtu', /õhtul/u],
    ['sport', /(?:sporti|trenni|trennis|ujumas|jooksmas)/u],
  ];
  if (/\?\s*$/.test(String(text).trim()) || /^(mis|mida|kas|kui|millal|kus|kuhu|kes)(?: |$)/u.test(n)) {
    for (const [topic, re] of topics) if (re.test(n)) return ok(text, { topic });
    return ok(text, { topic: 'other' });
  }
  return unclear(text, 'kysi');
}
const SA_FORMS = { ärkab: 'ärkad', ärkan: 'ärkad', läheb: 'lähed', lähen: 'lähed', sööb: 'sööd', söön: 'sööd', joob: 'jood', joon: 'jood', teeb: 'teed', teen: 'teed', tõuseb: 'tõused', tõusen: 'tõused' };
function fixSa(s) {
  const re = /((?:^| )(?:sa|sina) (?:\p{L}+ )?)(ärkab|ärkan|läheb|lähen|sööb|söön|joob|joon|teeb|teen|tõuseb|tõusen)(?= |$)/u;
  const m = s.match(re);
  return m ? { fixed: s.replace(re, `$1${SA_FORMS[m[2]]}`), rule: 'sa-d' } : null;
}

export const STEP_JUDGES = { 'pa-arkan': arkan, 'pa-hommik': hommik, 'pa-tool': tool, 'pa-ohtu': ohtu, 'pa-sport': sport, 'pa-kysi': ask };
export const ASK = ask;
