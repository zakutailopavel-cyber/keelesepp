// „Räägi” answer matching (docs/RAAGI_APP.md „Mootor”): the learner's sentence (typed, or chosen after a recording
// while there is no speech recognition) against one step of the topic. Deterministic, no network.
//   judge(stepId, text) → { verdict: 'ok' | 'error' | 'unclear', said, corrected?, span?, rule?, topic? }
// `error` always carries the right sentence and the short rule (content RULES); `span` = the changed words [from, to)
// in `said` and in `corrected` — the same shape as practiceErrors (features/practice/engine/errorLoop.js).
import { HOME_PLACES, ORIGIN_PLACES } from '../content/tutvumine.js';

const PUNCT = /[.,!?;:„”“"«»‚‘’'()[\]…–—]/g;
export function normalize(text) {
  return String(text ?? '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('et');
}
const words = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase('et') + s.slice(1) : s);
const sentence = (s) => { const t = cap(String(s).trim()); return /[.!?]$/.test(t) ? t : `${t}.`; };
const bareWord = (w) => normalize(w);

// the changed words: common start and common end of the two sentences, compared without punctuation and case
export function diffSpan(said, corrected) {
  const a = words(said).map(bareWord);
  const b = words(corrected).map(bareWord);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA -= 1; endB -= 1; }
  return { said: [start, endA], corrected: [start, endB] };
}

// the right sentence keeps the learner's own words (and their capitals) outside the changed part
function restore(said, corrected) {
  const own = words(String(said).replace(PUNCT, ' '));
  const fix = words(corrected);
  const span = diffSpan(own.join(' '), fix.join(' '));
  return [...own.slice(0, span.said[0]), ...fix.slice(span.corrected[0], span.corrected[1]), ...own.slice(span.said[1])].join(' ');
}
function error(said, corrected, rule) {
  const question = /\?\s*$/.test(String(corrected));
  const right = sentence(restore(said, corrected) + (question ? '?' : ''));
  return { verdict: 'error', said: String(said).trim(), corrected: right, span: diffSpan(said, right), rule };
}
const ok = (said, extra = {}) => ({ verdict: 'ok', said: String(said).trim(), ...extra });
const unclear = (said, rule = '') => ({ verdict: 'unclear', said: String(said).trim(), ...(rule ? { rule } : {}) });

// place lookup by any of its forms (lower case) → { place, form }
function placeIndex(list, forms) {
  const index = new Map();
  list.forEach((place) => forms.forEach((form) => { if (place[form]) { const key = place[form].toLocaleLowerCase('et'); if (!index.has(key)) index.set(key, { place, form }); } }));
  return index;
}
const HOME = placeIndex(HOME_PLACES, ['ine', 'nom', 'gen', 'ela']);
// Kohtla-Järves → Kohtla-Järvel: the -s form of the -l places is a wrong form, not an unknown place
HOME_PLACES.filter((p) => p.external).forEach((place) => HOME.set(`${place.nom}s`.toLocaleLowerCase('et'), { place, form: 'bad' }));
const ORIGIN = placeIndex(ORIGIN_PLACES, ['ela', 'nom', 'ine']);

const SUBJECT = '(?:ma |mina )?';

function judgeName(text, n) {
  let m = n.match(/^(?:tere )?(?:minu|mu|minul) nimi on ([\p{L}-]+(?: [\p{L}-]+)?)$/u);
  if (m) return ok(text, { slot: cap(m[1]) });
  m = n.match(/^(?:tere )?(?:mina|ma) olen ([\p{L}-]+)$/u);
  if (m) return ok(text, { slot: cap(m[1]) });
  m = n.match(/^(?:tere )?(?:minu|mu) nimi ([\p{L}-]+)$/u);
  if (m) return error(text, `Minu nimi on ${cap(m[1])}`, 'nimi-on');
  m = n.match(/^(?:tere )?(?:mina|ma|mine|mein) nimi (?:on )?([\p{L}-]+)$/u);
  if (m) return error(text, `Minu nimi on ${cap(m[1])}`, 'minu');
  if (/^[\p{L}-]+$/u.test(n)) return ok(text, { slot: cap(n) }); // just the name is an answer
  return unclear(text);
}

function judgeOrigin(text, n) {
  const m = n.match(new RegExp(`^${SUBJECT}(?:olen )?(?:pärit )?([\\p{L}-]+(?: [\\p{L}-]+)?)$`, 'u'));
  if (!m || (!/pärit/.test(n) && !ORIGIN.has(m[1]))) return unclear(text, 'kust-st');
  const found = ORIGIN.get(m[1]);
  if (found) {
    if (found.form === 'ela') return ok(text, { slot: found.place.ela });
    const lead = n.slice(0, n.length - m[1].length).trim();
    const base = lead ? cap(lead) : 'Ma olen pärit';
    return error(text, `${base} ${found.place.ela}`, 'kust-st');
  }
  // a place we do not know: the ending decides (-st / -lt is kust?)
  if (/(st|lt)$/.test(m[1])) return ok(text, { slot: cap(m[1]) });
  return unclear(text, 'kust-st');
}

function judgeHome(text, n) {
  const m = n.match(new RegExp(`^${SUBJECT}(?:elan )?([\\p{L}-]+(?: [\\p{L}-]+)?)(?: linnas)?$`, 'u'));
  if (!m || (!/elan/.test(n) && !HOME.has(m[1]))) return unclear(text, 'kus-s');
  const found = HOME.get(m[1]);
  if (found) {
    if (found.form === 'ine') return ok(text, { slot: found.place.ine });
    const lead = n.slice(0, n.indexOf(m[1])).trim();
    return error(text, `${lead ? cap(lead) : 'Ma elan'} ${found.place.ine}`, 'kus-s');
  }
  if (/(s|l)$/.test(m[1]) && !/(st|lt)$/.test(m[1])) return ok(text, { slot: cap(m[1]) });
  return unclear(text, 'kus-s');
}

function judgeWork(text, n) {
  const who = (m) => cap((m || 'ma ').trim());
  let m = n.match(/^(ma |mina )?olen (töötan|õpin)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))(.*)$/u);
  if (m) return error(text, `${who(m[1])} ${m[2]}${m[3]}`, 'olen-ei');
  m = n.match(/^(ma |mina )?(töötab|töötad|tööta|töötama|töötanud)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))(.*)$/u);
  if (m) return error(text, `${who(m[1])} töötan${m[3]}`, 'ma-n');
  m = n.match(/^(ma |mina )?(õpib|õpid|õpi|õppima|õpivad)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))(.*)$/u);
  if (m) return error(text, `${who(m[1])} õpin${m[3]}`, 'ma-n');
  if (/^(?:ma |mina )?(?:töötan|õpin|olen|käin|ei tööta|ei õpi|teen|juhin|müün|ehitan|õpetan)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return ok(text);
  return unclear(text, 'ma-n');
}

const LANG = '(?:eesti|vene|ukraina|inglise|saksa|soome|läti|leedu|poola|prantsuse|hispaania|itaalia|valgevene|armeenia|gruusia|aserbaidžaani|usbeki|kasahhi|rumeenia|moldova|türgi|heebrea|araabia)';
function judgeLanguages(text, n) {
  const spoken = /^(?:ma |mina )?räägin(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n) || new RegExp(`^${LANG}(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))`, 'u').test(n);
  if (!spoken) return unclear(text, 'keelt');
  // eestikeelt / venekeel — one word
  const glued = new RegExp(`(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))(${LANG})(keelt|keel)(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))`, 'u');
  if (glued.test(n)) {
    const fixed = n.replace(new RegExp(`(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))(${LANG})(keelt|keel)(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))`, 'gu'), '$1 keelt').replace(/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keel(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/gu, 'keelt');
    return error(text, fixed, 'keelt-lahku');
  }
  if (/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keel(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return error(text, n.replace(/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keel(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/gu, 'keelt'), 'keelt');
  if (/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keeles(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return error(text, n.replace(/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keeles(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/gu, 'keelt'), 'keelt');
  if (/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))keelt(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return ok(text);
  if (new RegExp(`(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))${LANG}(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))`, 'u').test(n)) return error(text, `${n.replace(/\s*$/, '')} keelt`, 'keelt');
  return unclear(text, 'keelt');
}

const NUMBERS = '(kaks|kolm|neli|viis|kuus|seitse)';
function judgeFamily(text, n) {
  let fixed = n;
  let rule = '';
  const fix = (re, to, key) => { if (re.test(fixed)) { fixed = fixed.replace(re, to); rule ||= key; } };
  fix(/^(?:mina|ma) on(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u, 'mul on', 'mul-on');
  fix(new RegExp(`(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))${NUMBERS} (lapsed|lapsi|laps|lapse)(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))`, 'u'), '$1 last', 'arv-last');
  fix(/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))üks (last|lapsed|lapsi)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u, 'üks laps', 'yks-laps');
  fix(/(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))ei ole (lapsed|last|laps)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u, 'ei ole lapsi', 'ei-ole-lapsi');
  if (rule) return error(text, fixed, rule);
  if (/^(?:mul|minul) (?:on|ei ole)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return ok(text);
  if (/^(?:jah|ei)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n) && /(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))(?:on|ole|last|laps|lapsi)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n)) return ok(text);
  if (new RegExp(`^(?:üks laps|${NUMBERS} last)$`, 'u').test(n)) return ok(text);
  return unclear(text, 'arv-last');
}

// the learner asks Liis: which topic, or the kus/kust mix-up
function judgeAsk(text, n) {
  if (/^kus (sa|sina|te) pärit (oled|olete)$/u.test(n)) return error(text, n.replace(/^kus/u, 'kust').replace(/$/, '?'), 'kust-kysi');
  if (/^kust (sa|sina|te) (elad|elate)$/u.test(n)) return error(text, n.replace(/^kust/u, 'kus').replace(/$/, '?'), 'kus-kysi');
  const topics = [
    ['parit', /^kust (sa|sina|te) (pärit )?(oled|olete)( pärit)?$/u],
    ['elan', /^kus (sa|sina|te) (elad|elate)$/u],
    ['nimi', /^(mis|kuidas) (su|sinu|teie|on su|on sinu|on teie) (nimi|nimi on)$|^mis on (su|sinu|teie) nimi$|^kes (sa|te) (oled|olete)$/u],
    ['keeled', /^mis keeli (sa|sina|te) (räägid|räägite)$|^kas (sa|te) (räägid|räägite) /u],
    ['pere', /^kas (sul|sinul|teil) on (lapsi|lapsed|last|pere|mees|naine)|^(mitu|kui palju) (last|lapsi) (sul|teil) on$/u],
    ['too', /^(mida|mis tööd) (sa|te) (teed|teete)|^kus (sa|te) (töötad|töötate)|^kas (sa|te) (töötad|töötate|õpid|õpite)/u],
  ];
  for (const [topic, re] of topics) if (re.test(n)) return ok(text, { topic });
  const question = /\?\s*$/.test(String(text).trim()) || /^(kus|kust|kuhu|mis|mida|kes|kas|kuidas|millal|miks|mitu)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n);
  if (question) return ok(text, { topic: 'other' });
  return unclear(text, 'kysi');
}

const JUDGES = { nimi: judgeName, parit: judgeOrigin, elan: judgeHome, too: judgeWork, keeled: judgeLanguages, pere: judgeFamily, kysi: judgeAsk };

// words in front that do not change the answer: „Praegu ma olen kodus.”, „Jah, mul on kaks last.”
const LEAD = /^((?:praegu|nüüd|hetkel|tegelikult|jah|jaa|noh|nojah|ok|aga|muidu|üldiselt|täna|siin)(?: |$))+/u;

// a question back to Liis inside any step („Kust sa pärit oled?” while she asks the same): right, not an answer yet
export function askedBack(text) {
  const n = normalize(text);
  if (!n || !(/\?\s*$/.test(String(text).trim()) || /^(kus|kust|mis|mida|kes|kas|kuidas|mitu)(?:(?<!\p{L})(?=\p{L})|(?<=\p{L})(?!\p{L}))/u.test(n))) return null;
  const j = judgeAsk(text, n);
  return j.verdict === 'ok' && j.topic !== 'other' ? j : null;
}

export function judge(stepId, text) {
  const n = normalize(text);
  if (!n) return unclear(text);
  const fn = JUDGES[stepId];
  if (!fn) return unclear(text);
  const lead = stepId === 'kysi' || stepId === 'nimi' ? '' : (n.match(LEAD)?.[0] || '');
  const rest = lead ? n.slice(lead.length).trim() : n;
  if (!rest) return unclear(text);
  const out = fn(lead ? rest : text, rest);
  if (!lead) return out;
  // the judges saw the sentence without its first words: give them back (and the learner's own spelling)
  if (out.verdict === 'error') {
    const fixed = `${lead.trim()} ${out.corrected.charAt(0).toLocaleLowerCase('et')}${out.corrected.slice(1)}`;
    return error(text, fixed, out.rule);
  }
  return { ...out, said: String(text).trim() };
}

// the notebook gap: the learner's ending / word against the accepted answers
export function judgeGap(check, value) {
  const v = normalize(value).replace(/^-/, '');
  if (!v) return { verdict: 'empty' };
  return check.answer.some((a) => normalize(a) === v) ? { verdict: 'ok' } : { verdict: 'error', right: check.answer[0] };
}
