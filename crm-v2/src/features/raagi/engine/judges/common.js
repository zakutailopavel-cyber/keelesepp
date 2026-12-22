// Building blocks of the topic judges (engine/judges/*.js): the typical errors of Russian / Ukrainian speakers at A2 —
// case after a number (kaks õed → kaks õde), partitive object (joon kohv → joon kohvi), verb person (ma läheb → ma
// lähen, nad elab → nad elavad). Each works on the normalised sentence (lower case, no punctuation) and returns the
// fixed sentence + the rule key, or null when there is nothing to fix.

const NUM_WORD = /^(?:\d+|üks|kaks|kolm|neli|viis|kuus|seitse|kaheksa|üheksa|kümme|\p{L}*teist|\p{L}*kümmend|sada|mitu|mitmeid)$/u;
export const isNum = (t) => NUM_WORD.test(t);
const isOne = (phrase) => phrase.length === 1 && (phrase[0] === 'üks' || phrase[0] === '1');

// token → { entry, form } over a word table (content/words.js); partitive first (kaks teed / kaks kakaod are right)
export function formIndex(tables) {
  const index = new Map();
  const put = (w, entry, form) => { if (w && !index.has(w)) index.set(w, { entry, form }); };
  tables.flat().forEach((e) => put(e.part, e, 'part'));
  tables.flat().forEach((e) => { put(e.nom, e, 'nom'); put(e.gen, e, 'gen'); put(e.pl, e, 'pl'); put(e.ppl, e, 'ppl'); });
  return index;
}

// a number (kaks, 3, kakskümmend …, mitu) + a counted word: partitive singular; „üks” + nominative singular
export function fixCounts(n, index, { many = 'arv-osastav', one = 'yks-nim' } = {}) {
  const t = n.split(' ');
  let rule = '';
  for (let i = 0; i < t.length; i += 1) {
    if (!isNum(t[i])) continue;
    const phrase = [t[i]];
    let j = i + 1;
    while (j < t.length && isNum(t[j])) { phrase.push(t[j]); j += 1; }
    const hit = index.get(t[j]);
    if (!hit) { i = j - 1; continue; }
    const want = isOne(phrase) ? hit.entry.nom : hit.entry.part;
    if (t[j] !== want && !(isOne(phrase) && hit.form === 'nom') && !(!isOne(phrase) && hit.form === 'part')) {
      t[j] = want;
      rule ||= isOne(phrase) ? one : many;
    }
    i = j;
  }
  return rule ? { fixed: t.join(' '), rule } : null;
}

// „ei ole” + the word: partitive (Mul ei ole venda / lapsi)
export function fixNegation(n, index, rule = 'ei-ole-osastav') {
  const t = n.split(' ');
  let changed = false;
  for (let i = 0; i + 2 < t.length; i += 1) {
    if (t[i] !== 'ei' || t[i + 1] !== 'ole') continue;
    const hit = index.get(t[i + 2]);
    if (hit && (hit.form === 'nom' || hit.form === 'pl' || hit.form === 'gen') && t[i + 2] !== hit.entry.part) { t[i + 2] = hit.entry.part; changed = true; }
  }
  return changed ? { fixed: t.join(' '), rule } : null;
}

// the object after a verb of eating / drinking / watching: partitive (joon kohv → joon kohvi); „ja” goes on to the
// next object; a number in between is left to fixCounts
export function fixObjects(n, verbs, index, rule = 'mida-osastav') {
  const t = n.split(' ');
  let changed = false;
  for (let i = 0; i < t.length; i += 1) {
    if (!verbs.includes(t[i])) continue;
    let j = i + 1;
    while (j < t.length && /^(ka|alati|tavaliselt|ainult|natuke|veel|hommikul|õhtul|siis)$/u.test(t[j])) j += 1;
    while (j < t.length) {
      if (isNum(t[j])) break;
      const hit = index.get(t[j]);
      if (!hit) break;
      if (hit.form === 'nom' || hit.form === 'gen' || hit.form === 'pl') { if (t[j] !== hit.entry.part) { t[j] = hit.entry.part; changed = true; } }
      if (t[j + 1] === 'ja' || t[j + 1] === 'või') { j += 2; } else break;
    }
  }
  return changed ? { fixed: t.join(' '), rule } : null;
}

// verb person: the subject's word list + the wrong forms → the right form (ma läheb → ma lähen)
export function fixPerson(n, subjects, wrong, right, rule) {
  const re = new RegExp(`(^| )(${subjects}) (?:\\p{L}+ )?(${wrong})(?= |$)`, 'u');
  const m = n.match(re);
  if (!m) return null;
  return { fixed: n.replace(re, (all, pre, subj, verb) => all.replace(new RegExp(`${verb}$`, 'u'), right)), rule };
}

// the verb at the very start without a subject („läheb tööle”) counts as the learner's „ma”
export function fixBareVerb(n, wrong, right, rule) {
  const re = new RegExp(`^(${wrong})(?= |$)`, 'u');
  return re.test(n) ? { fixed: n.replace(re, right), rule } : null;
}

// apply fixers in turn; the first rule names the error
export function chain(n, fixers) {
  let fixed = n;
  let rule = '';
  for (const fix of fixers) {
    const out = fix(fixed);
    if (out) { fixed = out.fixed; rule ||= out.rule; }
  }
  return rule ? { fixed, rule } : null;
}
