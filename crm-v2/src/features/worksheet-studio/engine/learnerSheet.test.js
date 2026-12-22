import { afterEach, describe, expect, it } from 'vitest';
import { BLOCKS, answerProgress, checkDocument } from './registry.js';
import { answerKeyOf } from './answerKey.js';
import { LEARNER_RULE_KIND, answersMayLive, learnerAnswers, learnerSheet } from './learnerSheet.js';
import { sampleDocument } from './sample.js';
import { clozeGaps } from './blocks/clozeGaps.js';
import { COURSE_MODULES, moduleSheets } from '../../worksheet-generator/admin/course/registry.js';
import { KIDS_MODULES } from '../../worksheet-generator/admin/course/kids/sheets.js';
import { MATH_MODULES } from '../../worksheet-generator/admin/course/math/sheets.js';

// Every registered type that may hold answers, and what the learner's copy does with it. A new task type fails here
// until learnerSheet.js has a rule for it (without one it is left out of the copy).
const EXPECTED_KINDS = {
  adsmatch: 'blank', ankeet: 'open', calc: 'blank', chat: 'open', criteria: 'open', decision: 'open', infogap: 'blank', categorize: 'blank', choice: 'blank', clock: 'visible', cloze: 'blank', coloring: 'visible',
  comic: 'open', thoughts: 'open', counting: 'visible', crossword: 'blank', dialogue: 'blank', diagram: 'blank', dictation: 'blank', email: 'open',
  errorfix: 'blank', examlisten: 'blank', examrubric: 'open', examwriting: 'open', formtext: 'blank', gaps: 'blank',
  guidedletter: 'open', insertion: 'blank', letterhunt: 'visible', letterparts: 'blank', listening: 'blank',
  manymatch: 'open', match: 'positional', mathtask: 'blank', picmatch: 'positional', picrows: 'open', pictures: 'blank',
  planning: 'open', profiles: 'blank', reading: 'blank', rolecards: 'open', rubric: 'open', scenelabel: 'blank',
  selfcheck: 'open', speakcard: 'open', speaking: 'open', summary: 'open', table: 'blank', tracing: 'open',
  transformation: 'blank', translation: 'open', truefalse: 'blank', video: 'blank', wordforms: 'blank', wordorder: 'blank',
  wordsearch: 'visible', writing: 'open',
};

const SEED = 'test-seed';
const blank = (text) => /^[\s_/·+|—-]*$/.test(String(text ?? ''));
const norm = (text) => String(text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const opts = (text) => String(text || '').split('\n').map((o) => o.trim()).filter(Boolean);

// every course sheet: the adult courses, the children's groups and mathematics
const SHEETS = [...COURSE_MODULES, ...KIDS_MODULES, ...MATH_MODULES].flatMap((mod) => Object.entries(moduleSheets(mod))
  .flatMap(([lessonId, phases]) => Object.entries(phases).map(([phase, doc]) => [`${mod.MODULE.id} ${lessonId}/${phase}`, doc])));
// …and every block's own example (types no course uses yet), on one sheet
const CATALOG = { ...sampleDocument(), id: 'ws_catalog', blocks: Object.values(BLOCKS).flatMap((def) => (def.variants?.length ? def.variants.map((v) => v.variant) : [undefined])
  .map((variant, n) => ({ id: `cat_${def.type}_${n}`, type: def.type, width: def.width, data: variant ? def.create(variant) : def.create() }))) };
const ALL = [...SHEETS, ['catalog', CATALOG], ['sample', sampleDocument()]];

// the answer fields of a sheet: what is scored, what is written, what is recorded
function fieldKeys(doc) {
  const { results, speak } = checkDocument(doc, {});
  const written = doc.blocks.flatMap((b) => (typeof BLOCKS[b.type]?.answerKeys === 'function' ? BLOCKS[b.type].answerKeys(b.data || {}).map((k) => `${b.id}:${k}`) : []));
  return [...new Set([...Object.keys(results), ...written, ...speak.map((s) => `${s.id}:audioUrl`)])].sort();
}

// right answers in the stored form (an option's number, true/false, the key's text)
function rightAnswers(doc) {
  const out = {};
  for (const b of doc.blocks) {
    const def = BLOCKS[b.type];
    const d = b.data || {};
    const mode = b.type === 'examlisten' ? d.mode || 'choice' : b.type;
    if (mode === 'choice') {
      (d.questions || []).forEach((q, qi) => { const right = opts(q.options).map((o, i) => (o.startsWith('*') ? i : -1)).filter((i) => i >= 0); out[`${b.id}:${qi}`] = right.length > 1 ? right : right[0]; });
    } else if (mode === 'truefalse') {
      (d.statements || []).forEach((s, i) => { out[`${b.id}:${i}`] = s.answer; });
    } else if (b.type === 'insertion') {
      [...String(d.passage || '').matchAll(/\[\[([^\]]*)\]\]/g)].forEach((_, gi) => { out[`${b.id}:${gi}`] = gi; });
    } else if (b.type === 'cloze') {
      clozeGaps(d.passage).forEach((options, gi) => { out[`${b.id}:${gi}`] = options.find((o) => o.correct)?.oi; });
    } else {
      (def?.answers?.(d, b) || []).forEach(({ key, accept }) => { out[`${b.id}:${key}`] = accept[0]; });
    }
  }
  return out;
}

// the sheet's text without anything that is an answer in the source: brackets' contents, marked options, answer fields
const ANSWER_FIELDS = new Set(['answer', 'part', 'solution', 'script', 'transcript', 'explain', 'teacher', 'extra']);
function bareText(block) {
  const walk = (value, key = '') => {
    if (ANSWER_FIELDS.has(key)) return '';
    if (Array.isArray(value)) return value.map((v) => walk(v)).join(' ');
    if (value && typeof value === 'object') return Object.entries(value).map(([k, v]) => walk(v, k)).join(' ');
    // an option is shown (without its mark); a bracket's content is not
    return String(value ?? '').replace(/\[[^\]]*\]/g, ' ').replace(/\{([^}]*)\}/g, (_, inner) => inner.split('|').map((o) => o.replace(/^\s*\*/, '')).join(' ')).replace(/^\s*\*/gm, '');
  };
  return walk(block.data);
}

describe('every task type has a learner rule', () => {
  it('the kinds are decided for every registered type that may hold answers', () => {
    const live = Object.values(BLOCKS).filter(answersMayLive).map((def) => def.type).sort();
    expect(live).toEqual(Object.keys(EXPECTED_KINDS).sort());
    expect(LEARNER_RULE_KIND).toEqual(EXPECTED_KINDS);
  });

  afterEach(() => { delete BLOCKS.zzTaskWithoutRule; });
  it('fail-closed: a type it does not know, or a task type without a rule, is left out', () => {
    BLOCKS.zzTaskWithoutRule = { type: 'zzTaskWithoutRule', task: true, score: () => [] };
    const doc = { id: 'ws_x', meta: { title: 'x', teacherPage: { goal: 'only for the teacher' } }, blocks: [
      { id: 'a', type: 'gaps', data: { sentences: 'Ma [lähen] kooli.', teacher: 'note', explain: 'why' } },
      { id: 'b', type: 'zzTaskWithoutRule', data: { answer: 'secret' } },
      { id: 'c', type: 'noSuchType', data: { answer: 'secret' } },
      { id: 'd', type: 'text', data: { text: 'Tere!', teacher: 'note' } },
    ] };
    const copy = learnerSheet(doc, { seed: SEED });
    expect(copy.blocks.map((b) => b.id)).toEqual(['a', 'd']);
    expect(JSON.stringify(copy)).not.toMatch(/secret|lähen|only for the teacher|"teacher"|"explain"/);
    expect(copy.learnerCopy).toBe(1);
    expect(doc.blocks).toHaveLength(4); // the input is not changed
  });

  it('a long answer keeps its full line, a short one its short field; a several-answer question keeps its checkboxes', () => {
    const doc = { id: 'ws_y', meta: {}, blocks: [
      { id: 'g', type: 'gaps', data: { sentences: 'A [b]. C [see on üks väga pikk vastuse lause siin].' } },
      { id: 'c', type: 'choice', data: { questions: [{ q: 'Q', options: '*a\nb\n*c' }, { q: 'R', options: 'x\n*y' }] } },
      { id: 'w', type: 'wordorder', data: { sentences: 'Ma lähen täna kooli.' } },
    ] };
    const copy = learnerSheet(doc, { seed: SEED });
    expect(copy.blocks[0].data.sentences).toBe(`A []. C [${'_'.repeat(25)}].`);
    const questions = copy.blocks[1].data.questions;
    expect(questions.map((q) => q.multi)).toEqual([true, undefined]);
    expect(questions.map((q) => q.options.split('\n').sort().join(' '))).toEqual(['a b c', 'x y']);
    expect(JSON.stringify(questions)).not.toContain('*');
    expect(copy.blocks[2].data.sentences.split(' ').sort()).toEqual(['Ma', 'kooli', 'lähen', 'täna']);
    expect(copy.blocks[2].data.sentences).not.toBe('Ma lähen täna kooli');
    expect(learnerSheet(doc, { seed: 'other' }).blocks[2].data.sentences).toBeTruthy();
  });

  it('a solved example stays solved', () => {
    const doc = { id: 'ws_z', meta: {}, blocks: [{ id: 'g', type: 'gaps', opts: { example: true }, data: { sentences: 'A [b].\nC [d].' } }] };
    const copy = learnerSheet(doc, { seed: SEED });
    expect(copy.blocks[0].exampleShown).toEqual({ '0.0': 'b' });
    expect(answerProgress(copy, {}).total).toBe(answerProgress(doc, {}).total);
  });
});

describe(`the learner's copy of every course sheet (${ALL.length} sheets)`, () => {
  it('keeps the same answer fields, gives no answers, and the full sheet still checks the same', () => {
    const problems = [];
    let items = 0;
    for (const [name, doc] of ALL) {
      const before = JSON.stringify(doc);
      const right = rightAnswers(doc);
      const fullCheck = checkDocument(doc, right);
      const copy = learnerSheet(doc, { seed: SEED });
      if (JSON.stringify(doc) !== before) problems.push(`${name}: the full sheet changed`);
      // (a) the same answer fields, the same progress count
      const keys = fieldKeys(doc);
      if (JSON.stringify(fieldKeys(copy)) !== JSON.stringify(keys)) problems.push(`${name}: answer fields differ`);
      const progressFull = answerProgress(doc, right);
      const progressCopy = answerProgress(copy, right);
      if (progressFull.total !== progressCopy.total || progressFull.answered !== progressCopy.answered) problems.push(`${name}: progress ${JSON.stringify(progressFull)} vs ${JSON.stringify(progressCopy)}`);
      // (c) the server's check of the full sheet is unchanged
      if (JSON.stringify(checkDocument(doc, right)) !== JSON.stringify(fullCheck)) problems.push(`${name}: the full check changed`);
      const copyCheck = checkDocument(copy, right);
      // (b) the copy's own key holds no right answers (only the visible / positional kinds keep theirs)
      const fullKey = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t]));
      for (const task of answerKeyOf(copy)) {
        const block = copy.blocks.find((b) => b.id === task.id);
        const kind = LEARNER_RULE_KIND[block.type];
        const positional = kind === 'positional' || (block.type === 'examlisten' && block.data.mode === 'match');
        if (task.note) problems.push(`${name} ${task.id}: teacher note in the copy`);
        if (task.transcript) problems.push(`${name} ${task.id}: script in the copy`);
        // (insertion: every sentence is an option of every gap; the copy deals them anew — its own test below)
        if (kind !== 'blank' || positional || block.type === 'insertion') continue;
        task.items.forEach((item, i) => {
          items += 1;
          const full = fullKey[task.id]?.items?.[i]?.answer;
          if (item.why) problems.push(`${name} ${task.id} #${i}: explanation in the copy`);
          if (blank(item.answer)) return;
          if (block.type === 'wordorder' || block.type === 'categorize') { if (norm(item.answer) === norm(full) && block.type === 'wordorder' && norm(full).includes(' ')) problems.push(`${name} ${task.id} #${i}: word order kept`); return; }
          // a table keys a plain cell by its text (shown anyway); its gaps are checked by text below
          if (block.type !== 'table' && norm(item.answer) === norm(full)) problems.push(`${name} ${task.id} #${i} (${block.type}): answer „${item.answer}”`);
        });
        // checking the copy by itself does not give the right answers' result
        const okOf = (check) => Object.entries(check.results).filter(([k, v]) => k.startsWith(`${block.id}:`) && v === 'ok').length;
        const okFull = okOf(fullCheck);
        if (block.type !== 'categorize' && okFull > 0 && okOf(copyCheck) >= okFull) problems.push(`${name} ${block.id} (${block.type}): the copy checks itself (${okOf(copyCheck)}/${okFull})`);
      }
      // (d) the right answers' text is nowhere in the copy unless the task shows it anyway (a bank, an option)
      for (const block of doc.blocks) {
        const kind = LEARNER_RULE_KIND[block.type];
        if (kind !== 'blank' || ['wordorder', 'categorize', 'insertion'].includes(block.type)) continue;
        const learner = copy.blocks.find((b) => b.id === block.id);
        const text = JSON.stringify(learner?.data || {});
        const shown = bareText(block);
        for (const item of fullKey[block.id]?.items || []) {
          for (const answer of String(item.answer || '').split(/ \/ | · | \+ /).map((x) => x.trim()).filter((x) => x.length >= 4)) {
            if (text.includes(JSON.stringify(answer).slice(1, -1)) && !shown.includes(answer)) problems.push(`${name} ${block.id} (${block.type}): „${answer}” in the copy`);
          }
        }
      }
      // no teacher-only fields anywhere
      if (copy.meta?.teacherPage) problems.push(`${name}: teacher page in the copy`);
      if (copy.blocks.some((b) => ['teacher', 'explain', 'purpose'].some((k) => k in (b.data || {})))) problems.push(`${name}: teacher fields in the copy`);
    }
    expect(problems.slice(0, 40)).toEqual([]);
    expect(items).toBeGreaterThan(10000);
  }, 120000);

  it('an option task lists its options in the copy\'s own order; the answers translate there and back', () => {
    const problems = [];
    let questions = 0;
    let rightFirst = 0;
    // the option texts as the player lists them (numbered in the stored form)
    const optionTexts = (block) => {
      const d = block.data || {};
      if (block.type === 'choice' || (block.type === 'examlisten' && (d.mode || 'choice') === 'choice')) return (d.questions || []).map((q) => opts(q.options).map((o) => o.replace(/^\*/, '').trim()));
      if (block.type === 'cloze') return clozeGaps(d.passage).map((g) => g.map((o) => o.text));
      if (block.type === 'insertion') {
        const gapsList = [...String(d.passage || '').matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1].trim());
        return gapsList.map(() => [...gapsList, ...opts(d.extra)]);
      }
      return [];
    };
    for (const [name, doc] of ALL) {
      const copy = learnerSheet(doc, { seed: SEED });
      const map = learnerAnswers(doc, { seed: SEED });
      const right = rightAnswers(doc);
      for (const block of doc.blocks) {
        const full = optionTexts(block);
        if (!full.length) continue;
        const learner = optionTexts(copy.blocks.find((b) => b.id === block.id));
        full.forEach((list, qi) => {
          const key = `${block.id}:${qi}`;
          if (learner[qi]?.length !== list.length) { problems.push(`${name} ${key}: ${list.length} options, copy ${learner[qi]?.length}`); return; }
          // the option the learner picks in the copy is the same option of the full sheet
          list.forEach((text, i) => {
            const there = map.toLearner({ [key]: i })[key];
            if (learner[qi][there] !== text.replace(/\[/g, '(').replace(/\]/g, ')')) problems.push(`${name} ${key}: option ${i} „${text}” is „${learner[qi][there]}” in the copy`);
            if (map.fromLearner({ [key]: there })[key] !== i) problems.push(`${name} ${key}: option ${i} does not come back`);
          });
          if (block.type !== 'insertion' && list.length > 1) {
            questions += 1;
            const r = right[key];
            const there = map.toLearner({ [key]: Array.isArray(r) ? r[0] : r })[key];
            if (there === 0) rightFirst += 1;
          }
        });
      }
      // the right answers through the copy check the same as on the full sheet
      const back = map.fromLearner(map.toLearner(right));
      if (JSON.stringify(checkDocument(doc, back)) !== JSON.stringify(checkDocument(doc, right))) problems.push(`${name}: the answers do not translate back`);
    }
    expect(problems.slice(0, 20)).toEqual([]);
    expect(questions).toBeGreaterThan(3000);
    // the courses list the right option first; in the copy it is first about as often as chance
    expect(rightFirst / questions).toBeLessThan(0.45);
  }, 120000);

  it('a number that fits no option is dropped; other answers pass unchanged', () => {
    const doc = { id: 'd', blocks: [{ id: 'c', type: 'choice', data: { questions: [{ q: 'Kus?', options: '*siin\nseal\ntäna' }] } }, { id: 'g', type: 'gaps', data: { sentences: 'Ta [läheb].' } }] };
    const map = learnerAnswers(doc, { seed: 'x' });
    expect(map.fromLearner({ 'c:0': 7, 'g:0': 'läheb', 'c:audioUrl': 'u' })).toEqual({ 'g:0': 'läheb', 'c:audioUrl': 'u' });
    const there = map.toLearner({ 'c:0': 0 })['c:0'];
    expect(map.fromLearner({ 'c:0': String(there) })).toEqual({ 'c:0': '0' });
    expect(map.fromLearner({ 'c:0': [there] })).toEqual({ 'c:0': [0] });
  });

  it('right-or-false statements carry true / false in the course files (the key reads only those)', () => {
    const odd = ALL.flatMap(([name, doc]) => doc.blocks.flatMap((b) => (b.type === 'truefalse' || (b.type === 'examlisten' && b.data.mode === 'truefalse') ? (b.data.statements || []) : [])
      .filter((s) => s.answer !== 'true' && s.answer !== 'false').map(() => name)));
    expect(odd).toEqual([]);
  });
});

describe('V7 pair task: the learner gets her own card only', () => {
  const doc = { id: 'ws_v7', meta: {}, blocks: [{ id: 'gap', type: 'infogap', data: { title: 'Paaristöö', roleA: 'Küsi hinda.', roleB: 'Hind on 500 €.', foundPrompt: 'Mida said teada?', noteB: 'B: jäta tühjaks.' } }] };
  const data = (roles) => learnerSheet(doc, { seed: SEED, roles }).blocks[0].data;
  it('role A (default): card A only', () => {
    expect(data()).toMatchObject({ roleA: 'Küsi hinda.', myRole: 'A' });
    expect(JSON.stringify(data())).not.toContain('500');
  });
  it('role B: card B only, shown as her card', () => {
    expect(data({ gap: 'B' })).toMatchObject({ roleA: 'Hind on 500 €.', myRole: 'B' });
    expect(JSON.stringify(data({ gap: 'B' }))).not.toContain('Küsi hinda');
  });
  it('both (teacher opened it, or self-study after her attempt): both cards', () => {
    expect(data({ gap: 'both' })).toMatchObject({ roleA: 'Küsi hinda.', roleB: 'Hind on 500 €.', myRole: 'both' });
  });
  it('a role change is a fresh copy from the full sheet; the answer field stays', () => {
    const a = learnerSheet(doc, { seed: SEED, roles: { gap: 'A' } });
    const b = learnerSheet(doc, { seed: SEED, roles: { gap: 'B' } });
    expect(b.roles).toEqual({ gap: 'B' });
    expect(fieldKeys(a)).toEqual(fieldKeys(b));
    expect(fieldKeys(a)).toEqual(fieldKeys(doc));
  });
  it('an unknown role falls back to A', () => {
    expect(data({ gap: 'Z' }).myRole).toBe('A');
  });
});

