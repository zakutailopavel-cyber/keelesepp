// „Kuidas õpilane räägib” (owner OK 2026-12-09, docs/review/tunnianaluus-sygav-2026-12.html): the block of the
// „Tunni analüüs” window built from `analysis.profile`, which the school Mac writes (tools/lesson-transcriber/profile.py,
// Vabamorf + 12 rules, no AI). Pure functions only: no Firestore, no React. A lesson without a profile (older lessons,
// not Estonian, too little speech) gives null, and the window shows no block at all.

import { allTimeLines, lessonPoint } from './speechGrowth.js';
import { profileVersion, versionNote } from './profileVersion.js';

const STATES = ['uses', 'errors', 'avoids'];
// the error kinds of profile.py → the construction row (profile.map key) they belong to
const KIND_ROW = { v2: 'v2', agree: 'olevik', form: 'lihtminevik', tense: 'taisminevik', neg: 'eitus', inf: 'infinitiiv',
  obj: 'osastav', num: 'osastav', palju: 'osastav', dir: 'suund', meeldima: 'meeldima' };
const TENSE_LABEL = { olevik: 'olevik', lihtminevik: 'lihtminevik', täisminevik: 'täisminevik', enneminevik: 'enneminevik', tingiv: 'tingiv' };
const ALL_CASES = 14;
const ALL_TENSES = 5;
const TREND_LESSONS = 5;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const fmt = (v) => String(Math.round(num(v) * 10) / 10).replace('.', ',');
const norm = (text) => String(text || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).join(' ');
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} ja ${items[items.length - 1]}` : items[0] || '');

// a profile the block can show: an object with words and the construction map (anything else counts as missing)
export function usableProfile(recording) {
  const p = recording?.analysis?.profile;
  if (!p || typeof p !== 'object' || Array.isArray(p) || recording?.analysis?.error) return null;
  if (!num(p.words) || !Array.isArray(p.map)) return null;
  return p;
}

// the Mac's GEC correction of the same sentence (analysis.errors[].said → corrected), when there is one
export function correctionFor(said, errors = []) {
  const s = norm(said);
  if (!s) return null;
  for (const e of Array.isArray(errors) ? errors : []) {
    const es = norm(e?.said);
    if (!es || !e?.corrected || norm(e.corrected) === es) continue;
    if (s === es || s.includes(es) || (es.includes(s) && s.split(' ').length >= 3)) return { said: String(e.said), corrected: String(e.corrected) };
  }
  return null;
}

const timeLabel = (ms) => {
  if (!Number.isFinite(ms) || ms < 0) return '';
  const total = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};

// the lessons with a profile up to this one (earlier ones with too little speech — speechGrowth MIN_WORDS — left out) (oldest first), at most TREND_LESSONS, this lesson last.
// Only lessons of THIS lesson's profile version are compared (profileVersion.js: v1 and v2 count differently); the
// earlier lessons of another version are only counted → { lessons, older, newer }
function profiledLessons(recording, history = []) {
  const at = String(recording?.startedAt || '');
  const version = profileVersion(usableProfile(recording));
  const seen = new Set();
  const all = (Array.isArray(history) ? history : [])
    .filter((r) => r && r.id !== recording?.id && usableProfile(r) && !lessonPoint(r)?.thin && String(r.startedAt || '') < at)
    .sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')))
    .filter((r) => (seen.has(r.id) ? false : seen.add(r.id)));
  const earlier = all.filter((r) => profileVersion(usableProfile(r)) === version);
  const older = all.filter((r) => profileVersion(usableProfile(r)) < version).length;
  const newer = all.length - earlier.length - older;
  return { lessons: [...earlier.slice(-(TREND_LESSONS - 1)), recording], older, newer };
}

const kindCount = (p, kind) => num((p.errors || []).find((e) => e?.kind === kind)?.count);
const per100 = (count, words) => (words ? Math.round((count / words) * 1000) / 10 : 0);

// one trend row: the values per lesson, the direction now vs the earlier lessons' average and what it means
function trendRow({ key, label, values, unit = '', better = 'up', meaning }) {
  const now = values[values.length - 1];
  const before = values.slice(0, -1);
  const avg = before.reduce((s, v) => s + v, 0) / before.length;
  const delta = now - avg;
  const flat = Math.abs(delta) < Math.max(0.1, Math.abs(avg) * 0.1);
  const word = flat ? 'püsib' : delta > 0 ? 'kasvab' : 'langeb';
  const good = flat ? 'flat' : (delta > 0) === (better === 'up') ? 'good' : 'bad';
  const max = Math.max(...values, 0);
  return { key, label, unit, now, nowLabel: `${fmt(now)}${unit}`, word, tone: good,
    bars: values.map((v, i) => ({ value: v, height: max ? Math.max(4, Math.round((v / max) * 100)) : 4, current: i === values.length - 1 })),
    meaning: meaning(avg, now) };
}

function trendOf(lessons, topKind, topLabel, history) {
  if (lessons.length < 2) return null;
  const ps = lessons.map(usableProfile);
  const pts = lessons.map(lessonPoint);
  const rows = [
    trendRow({ key: 'length', label: 'Lause pikkus', unit: ' sõna', values: ps.map((p) => num(p.sentenceLength?.avg)),
      meaning: (a, n) => `varem keskmiselt ${fmt(a)}, nüüd ${fmt(n)} sõna lauses` }),
    trendRow({ key: 'subordinate', label: 'Kõrvallausetega laused', unit: ' %', values: ps.map((p) => num(p.subordinate?.share)),
      meaning: (a, n) => `et, kui, sest, mis: varem ${fmt(a)} %, nüüd ${fmt(n)} % lausetest` }),
    trendRow({ key: 'cases', label: 'Erinevaid käändeid', values: ps.map((p) => num(p.caseKinds)),
      meaning: (a, n) => `varem ${fmt(a)}, nüüd ${fmt(n)} käänet ${ALL_CASES}-st` }),
  ];
  if (topKind) {
    rows.push(trendRow({ key: `kind:${topKind}`, label: `${topLabel} (100 sõna kohta)`, better: 'down',
      values: pts.map((pt) => per100(num(pt.kinds[topKind]?.count), pt.words)),
      meaning: (a, n) => (ps.slice(0, -1).every((p) => kindCount(p, topKind) > 0) ? 'viga igas tunnis — teema nr 1' : `varem ${fmt(a)}, nüüd ${fmt(n)}`) }));
  }
  rows.push(trendRow({ key: 'per100', label: 'Vead 100 sõna kohta', better: 'down', values: pts.map((pt) => pt.values.per100),
    meaning: (a, n) => `varem ${fmt(a)}, nüüd ${fmt(n)}` }));
  // „kogu aeg” (owner OK 2026-12-09, „Kõne areng”): the learner's first lessons → this lesson, under each row
  const all = allTimeLines({ recording: lessons[lessons.length - 1], history, kinds: topKind ? [topKind] : [] });
  for (const r of rows) if (all[r.key]) r.allTime = all[r.key];
  return { lessons: lessons.map((r) => ({ id: r.id, date: String(r.startedAt || '').slice(0, 10), title: r.title || 'Tund' })), rows,
    allLessons: (Array.isArray(history) ? history : []).filter((r) => { const pt = lessonPoint(r); return pt && !pt.thin && pt.version === pts.at(-1).version; }).length };
}

// → the block's content, or null when the lesson has no usable profile
export function speechProfileView({ recording, history = [], name = '' } = {}) {
  const p = usableProfile(recording);
  if (!p) return null;
  const who = firstName(name);
  const rows = p.map.filter((r) => r && r.key && STATES.includes(r.state));
  const columns = Object.fromEntries(STATES.map((state) => [state, rows.filter((r) => r.state === state)
    .sort((a, b) => num(b.uses) + num(b.errors) - num(a.uses) - num(a.errors))
    .map((r) => ({ key: r.key, name: r.name, uses: num(r.uses), errors: num(r.errors),
      detail: state === 'avoids' ? (num(r.uses) ? `${num(r.uses)}× tunnis` : 'ei kasutanud') : `${num(r.uses)}×${num(r.errors) ? ` · ${num(r.errors)} viga` : ''}` }))]));

  const errors = (Array.isArray(p.errors) ? p.errors : []).filter((e) => e && e.kind && num(e.count));
  const top = errors[0] || null;
  const topRow = top ? rows.find((r) => r.key === KIND_ROW[top.kind]) : null;

  // the conclusion in one or two plain sentences
  const strong = columns.uses.filter((r) => r.uses >= 3).slice(0, 2).map((r) => r.name.toLocaleLowerCase('et'));
  const avoided = columns.avoids.slice(0, 2).map((r) => r.name.toLocaleLowerCase('et'));
  const headline = [
    strong.length ? `${who || 'Õpilane'} kasutab juba ise: ${list(strong)}.` : `${who || 'Õpilane'} rääkis ${num(p.words)} sõna, ${num(p.sentences)} lauset.`,
    top ? `Kõige rohkem kordub ${top.label || top.kind}: ${num(top.count)} korda${topRow && top.kind === 'v2' && num(topRow.uses) ? `, õigesti ${num(topRow.uses)} korda` : ''}.` : 'Reeglid ei leidnud korduvat viga.',
    avoided.length ? `Peaaegu ei kasuta: ${list(avoided)}.` : '',
  ].filter(Boolean);

  // the learner's own sentences: the errors (with the Mac's correction when it has one) and one good example
  const gec = Array.isArray(recording.analysis?.errors) ? recording.analysis.errors : [];
  const sentences = [];
  for (const e of errors) {
    const ex = (e.examples || [])[0];
    if (!ex?.said) continue;
    const fix = correctionFor(ex.said, gec);
    sentences.push({ ok: false, said: ex.said, evidence: ex.evidence || '', corrected: fix?.corrected || '', label: e.label || e.kind, time: timeLabel(ex.startMs), startMs: Number.isFinite(ex.startMs) ? ex.startMs : null });
    if (sentences.length >= 3) break;
  }
  const good = (Array.isArray(p.examples) ? p.examples : []).find((x) => x?.text);
  if (good) sentences.push({ ok: true, said: good.text, evidence: '', corrected: '', label: 'näide, mida kiita', time: timeLabel(good.startMs), startMs: Number.isFinite(good.startMs) ? good.startMs : null });

  const { lessons, older, newer } = profiledLessons(recording, history);
  const earlierProfiles = lessons.slice(0, -1).map(usableProfile);
  const practice = errors.slice(0, 3).map((e) => {
    const inEarlier = earlierProfiles.filter((ep) => kindCount(ep, e.kind) > 0).length;
    return { kind: e.kind, label: e.label || e.kind, count: num(e.count), example: (e.examples || [])[0]?.evidence || '',
      history: earlierProfiles.length ? (inEarlier === earlierProfiles.length ? `ka igas varasemas tunnis (${inEarlier})` : inEarlier ? `ka ${inEarlier} varasemas tunnis ${earlierProfiles.length}-st` : 'varasemates tundides ei olnud') : '' };
  });

  const sub = p.subordinate || {};
  const tenses = Object.entries(p.tenses || {}).filter(([, v]) => num(v) > 0).sort((a, b) => num(b[1]) - num(a[1]));
  // the bars leave out the nominative: every learner uses it, it says nothing (it still counts among the kinds)
  const cases = Object.entries(p.cases || {}).filter(([k, v]) => k !== 'nimetav' && num(v) > 0).sort((a, b) => num(b[1]) - num(a[1]));
  const caseMax = cases.length ? num(cases[0][1]) : 0;
  const levels = p.vocabulary?.levels || {};
  const tiles = [
    { key: 'length', label: 'Lause pikkus', value: `${fmt(p.sentenceLength?.avg)} sõna`, detail: `pikim ${num(p.sentenceLength?.max)} · ${num(p.sentenceLength?.long)} lauset 8+ sõna` },
    { key: 'subordinate', label: 'Kõrvallaused', value: `${num(sub.share)} %`, detail: `et ${num(sub.et)} · kui ${num(sub.kui)} · sest ${num(sub.sest)} · mis/kes ${num(sub.misKes)}` },
    { key: 'tenses', label: 'Ajad', value: `${num(p.tenseKinds)} / ${ALL_TENSES}`, detail: tenses.map(([k, v]) => `${TENSE_LABEL[k] || k} ${num(v)}`).join(' · ') || 'tegusõnu ei leitud' },
    { key: 'words', label: 'Erinevaid sõnu', value: String(num(p.vocabulary?.lemmas)), detail: Object.entries(levels).filter(([k]) => k !== '—').map(([k, v]) => `${k} ${num(v)}`).join(' · ') || `${num(p.words)} sõna kokku` },
  ];

  return {
    title: `Kuidas ${who || 'õpilane'} räägib`,
    meta: `${num(p.words)} sõna · ${num(p.sentences)} lauset · ${num(p.questions)} küsimus${num(p.questions) === 1 ? '' : 't'}`,
    headline, columns, sentences, practice, tiles,
    cases: { kinds: num(p.caseKinds), of: ALL_CASES, rows: cases.slice(0, 8).map(([k, v]) => ({ name: k, count: num(v), width: caseMax ? Math.max(6, Math.round((num(v) / caseMax) * 100)) : 0 })) },
    trend: trendOf(lessons, top?.kind || '', top?.label || '', history),
    // earlier lessons counted with another profile version: named under the comparison, never compared
    versionNote: versionNote(older, newer),
  };
}
