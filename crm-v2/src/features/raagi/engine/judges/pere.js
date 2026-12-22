// Judges of „Pere” (content/pere.js). Each gets the learner's sentence (`text`) and its normalised form (`n`) and
// answers ok / error (with the right sentence and the rule) / unclear (the Mac's model or the lenient path decides).
import { error, hasWord, ok, unclear } from '../judgeKit.js';
import { HOME_PLACES } from '../../content/tutvumine.js';
import { PEOPLE } from '../../content/words.js';
import { chain, fixCounts, fixNegation, fixPerson, formIndex, isNum } from './common.js';

const PEOPLE_INDEX = formIndex([PEOPLE]);
const RELATIVES = '(?:ema|isa|vend|õde|poeg|tütar|mees|naine|vanaema|vanaisa|tädi|onu|laps)';
const OWNER = '(?:minu|mu|tema|ta|meie|me)';

function oed(text, n) {
  const fixed = chain(n, [
    (s) => (/^(?:mina|ma) on /u.test(s) ? { fixed: s.replace(/^(?:mina|ma) on /u, 'mul on '), rule: 'mul-on' } : null),
    (s) => fixCounts(s, PEOPLE_INDEX),
    (s) => fixNegation(s, PEOPLE_INDEX),
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/^(?:mul|minul|meil) (?:on|ei ole)(?: |$)/u.test(n) || /^(?:ei|jah)(?: |$)/u.test(n)) return ok(text);
  if (n.split(' ').every((w) => isNum(w) || PEOPLE_INDEX.has(w) || ['ja', 'ega', 'ka'].includes(w))) return ok(text);
  return unclear(text, 'arv-osastav');
}

const AASTA = /(?:^| )(aasta|aastad|aastaid|aastas)(?= |$)/u;
function vanus(text, n) {
  // „Minu emal on 60 aastat” (у неё 60 лет) → „Minu ema on 60 aastat vana”
  const calque = n.match(new RegExp(`^(?:(${OWNER}) )?(\\p{L}+)l on (.+?) aasta\\p{L}*(?: vana)?$`, 'u'));
  if (calque && (new RegExp(`^${RELATIVES}$`, 'u').test(calque[2]) || ['ta', 'tema'].includes(calque[2]))) {
    return error(text, `${calque[1] ? `${calque[1]} ` : ''}${calque[2]} on ${calque[3]} aastat vana`, 'vanus-on');
  }
  if (/^(?:mul|minul) on .+ aasta/u.test(n)) return error(text, n.replace(/^(?:mul|minul) on (.+?) aasta\p{L}*(?: vana)?$/u, 'ma olen $1 aastat vana'), 'vanus-on');
  const t = n.split(' ');
  const i = t.findIndex((w) => /^aasta(?:d|id|s)?$/u.test(w));
  if (i > 0 && isNum(t[i - 1]) && !(t[i - 1] === 'üks' || t[i - 1] === '1') && t[i] !== 'aastat') {
    t[i] = 'aastat';
    return error(text, t.join(' '), 'aastat');
  }
  if (AASTA.test(n) && !/ aastat(?: |$)/u.test(n) && !/(?:^| )(?:üks|1) aasta(?: |$)/u.test(n)) return unclear(text, 'aastat');
  if (/(?:^| )on /u.test(n) && (hasWord(n, 'aastat') || t.some(isNum))) return ok(text);
  if (t.length <= 3 && t.some(isNum)) return ok(text); // „Kuuskümmend.” / „Kuuskümmend viis aastat.”
  return unclear(text, 'vanus-on');
}

function nimi(text, n) {
  let m = n.match(new RegExp(`^(?:mina|ma) (${RELATIVES}) (nimi .+)$`, 'u'));
  if (m) return error(text, `minu ${m[1]} ${m[2]}`, 'minu');
  m = n.match(new RegExp(`^(?:(${OWNER}) )?(\\p{L}+)l nimi (?:on )?(.+)$`, 'u'));
  if (m && new RegExp(`^${RELATIVES}$`, 'u').test(m[2])) return error(text, `${m[1] ? `${m[1]} ` : ''}${m[2]} nimi on ${m[3]}`, 'kelle');
  m = n.match(new RegExp(`^(?:(${OWNER}) )?(${RELATIVES}) nimi (?!on )([\\p{L}-]+)$`, 'u'));
  if (m) return error(text, `${m[1] ? `${m[1]} ` : ''}${m[2]} nimi on ${m[3]}`, 'nimi-on');
  if (new RegExp(`^(?:(?:${OWNER}) )?(?:${RELATIVES} )?nimi on [\\p{L}-]+`, 'u').test(n)) return ok(text);
  if (/^[\p{L}-]+$/u.test(n)) return ok(text); // just the name
  if (/^(?:tema|ta|ema|isa) on [\p{L}-]+$/u.test(n)) return ok(text);
  return unclear(text, 'kelle');
}

const ADJ = [['pikk', 'pikad'], ['lühike', 'lühikesed'], ['noor', 'noored'], ['vana', 'vanad'], ['ilus', 'ilusad'], ['tark', 'targad'],
  ['sõbralik', 'sõbralikud'], ['rõõmsameelne', 'rõõmsameelsed'], ['lahke', 'lahked'], ['rahulik', 'rahulikud'], ['tore', 'toredad'],
  ['kõhn', 'kõhnad'], ['tugev', 'tugevad'], ['naljakas', 'naljakad'], ['kena', 'kenad'], ['väike', 'väikesed'], ['suur', 'suured'],
  ['range', 'ranged'], ['vaikne', 'vaiksed'], ['aktiivne', 'aktiivsed']];
const ADJ_SG = new Map(ADJ);
const ADJ_ANY = new Set(ADJ.flat());
const PLURAL_SUBJ = /^(?:(?:minu|mu|meie) )?(?:vennad|õed|vanemad|lapsed|pojad|tütred|nad|nemad)(?: |$)|(?:^| )ja /u;

function valimus(text, n) {
  const t = n.split(' ');
  const adjAt = t.findIndex((w) => ADJ_ANY.has(w));
  if (adjAt < 0) return /(?:^| )on /u.test(n) ? ok(text) : unclear(text, 'on-vaja');
  // „Mu õde pikk ja sõbralik” → „Mu õde on pikk …”
  if (!t.slice(0, adjAt).some((w) => w === 'on' || w === 'ei' || w === 'pole') && adjAt > 0) {
    return error(text, [...t.slice(0, adjAt), 'on', ...t.slice(adjAt)].join(' '), 'on-vaja');
  }
  // plural subject + singular adjective: „Mu vennad on pikk” → „pikad”
  if (PLURAL_SUBJ.test(n.split(' on ')[0] || '')) {
    const fixed = t.map((w, i) => (i > adjAt - 1 && ADJ_SG.has(w) ? ADJ_SG.get(w) : w));
    if (fixed.join(' ') !== n) return error(text, fixed.join(' '), 'mitmus-omadus');
  }
  return ok(text);
}

const HOME = new Map(HOME_PLACES.flatMap((p) => [[p.nom.toLocaleLowerCase('et'), p.ine], [p.gen.toLocaleLowerCase('et'), p.ine]]));
const PLACE_OK = new Set(HOME_PLACES.map((p) => p.ine.toLocaleLowerCase('et')));
function elavad(text, n) {
  const fixed = chain(n, [
    (s) => fixPerson(s, '(?:minu |mu |meie )?(?:vanemad|lapsed|vennad|õed)|nad|nemad|(?:minu |mu )?(?:ema ja isa|isa ja ema)', 'elab|elan|elad|elama|elavat|elav', 'elavad', 'nad-vad'),
    (s) => fixPerson(s, '(?:minu |mu |meie )?(?:vanemad|lapsed|vennad|õed)|nad|nemad|(?:minu |mu )?(?:ema ja isa|isa ja ema)', 'töötab|töötan|töötama', 'töötavad', 'nad-vad'),
    (s) => {
      const m = s.match(/(?:^| )(?:elavad|elab|elan|elame) ([\p{L}-]+)$/u);
      if (m && HOME.has(m[1]) && !PLACE_OK.has(m[1])) return { fixed: s.replace(new RegExp(`${m[1]}$`, 'u'), HOME.get(m[1])), rule: 'kus-s' };
      return null;
    },
  ]);
  if (fixed) return error(text, fixed.fixed, fixed.rule);
  if (/(?:^| )(?:elavad|elab|ela|elasid|elavad koos)(?: |$)/u.test(n)) return ok(text);
  if (/^[\p{L}-]+(s|l)$/u.test(n)) return ok(text); // „Narvas.”
  return unclear(text, 'nad-vad');
}

function ask(text, n) {
  const fix = chain(n, [
    (s) => (/^kas (?:sul|sinul|teil) on /u.test(s) ? fixCountsQuestion(s) : null),
  ]);
  if (fix) return error(text, `${fix.fixed}?`, fix.rule);
  const topics = [
    ['lapsed', /^kas (?:sul|sinul|teil) on (?:lapsi|last|poega|tütart|lapselapsi)|^mitu last|^kui palju lapsi/u],
    ['oed', /^kas (?:sul|sinul|teil) on (?:õdesid|vendi|õde|venda|vend|õdesid või vendi)|^mitu (?:õde|venda)/u],
    ['vanemad', /^kus (?:su|sinu|teie) (?:vanemad|ema|isa) ela/u],
    ['vanus', /^kui vana (?:on )?(?:su|sinu|teie) /u],
    ['nimi', /^mis (?:su|sinu|teie) (?:\p{L}+ )?nimi on|^mis on (?:su|sinu) (?:\p{L}+ )?nimi/u],
    ['valimus', /^milline (?:on )?(?:su|sinu) /u],
  ];
  for (const [topic, re] of topics) if (re.test(n)) return ok(text, { topic });
  if (/\?\s*$/.test(String(text).trim()) || /^(kus|kust|kes|kas|mis|mitu|kui|milline)(?: |$)/u.test(n)) return ok(text, { topic: 'other' });
  return unclear(text, 'kysi');
}
// „Kas sul on lapsed / vennad / õed?” → partitive (lapsi, vendi, õdesid)
function fixCountsQuestion(n) {
  const t = n.split(' ');
  const w = t[3];
  const hit = PEOPLE_INDEX.get(w);
  if (hit && hit.form === 'pl') { t[3] = hit.entry.ppl; return { fixed: t.join(' '), rule: 'kas-on-osastav' }; }
  return null;
}

export const STEP_JUDGES = { 'pe-oed': oed, 'pe-vanus': vanus, 'pe-nimi': nimi, 'pe-valimus': valimus, 'pe-elavad': elavad, 'pe-kysi': ask };
export const ASK = ask;
