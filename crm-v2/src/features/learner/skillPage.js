// „Profiil” → a skill page (owner OK 2026-12-16 on docs/review/profiil-maket): the teacher clicks a skill and sees, in
// plain words, what goes well, the errors grouped by rule (the rule, two real examples „ütles → õige”, how often, does
// it fall) and can build a sheet from them. Pure: it only re-groups skillDetail() (skillDetail.js) — no new measure,
// nothing is written. Staff only, like skillDetail.

import { sheetTopics } from './sheetErrors.js';

// the rule of an error topic of the lesson analysis (errorReview.js TOPIC_LABEL keys), said simply
export const TOPIC_RULE = {
  order: 'Kui lause algab muu sõnaga (Minu arvates, Eile, Seal), tuleb tegusõna kohe teisele kohale: Eile läksin ma kinno.',
  cases: 'Kus? -s / -l · Kuhu? -sse / -le · Kust? -st / -lt. Küsimuse annab tegusõna: elan kus?, lähen kuhu?, tulen kust?',
  form: 'Õige kääne ja arv: osastav (palju inimesi, ei ole aega), omastav (minu sõbra auto), mitmus.',
  verb: 'Tegusõna õige vorm: isik (ma teen, nad teevad), aeg (tegin), ma- või da-vorm (pean tegema, tahan teha).',
  missing: 'Lausest jääb sõna puudu — sageli „on” või sihitis.',
  extra: 'Lauses on liigne sõna, sageli vene keele eeskujul.',
  vocab: 'Vale sõna või vene / inglise sõna eesti sõna asemel.',
};

// the rule of a written text's error kind (profile.py KIND_ET keys, skillDetail.js WRITING_KIND)
export const WRITING_RULE = {
  v2: TOPIC_RULE.order,
  agree: 'Omadussõna on samas käändes kui nimisõna: suures majas, uue autoga.',
  neg: 'Eitus: ei + tüvi (ma ei tea), minevikus ei + -nud (ma ei teadnud).',
  inf: 'saab, oskab, tahab, võib → -da (saab aidata); peab, hakkab, läheb → -ma (peab minema).',
  dir: 'Kuhu? -sse / -le: lähen kooli ~ koolisse, tööle.',
  num: 'Arvsõna järel (v.a üks) osastav: kaks raamatut, viis inimest.',
  palju: 'palju, vähe, natuke järel osastav: palju inimesi, vähe aega.',
  obj: 'Sihitis: lõpetatud tegevus → omastav (lugesin raamatu läbi), protsess või eitus → osastav (loen raamatut, ei loe raamatut).',
  meeldima: 'Kellele meeldib? Mulle meeldib muusika (mitte „ma meeldin”).',
  tense: 'Möödunu kohta lihtminevik (tegin, käisin), praeguse kohta olevik.',
  gov: 'Tegusõna nõuab kindlat käänet: huvitun millest?, sõltub millest?, aitan keda?',
  copula: 'Ära jäta „on” välja: Ta on õpetaja. Ilm on ilus.',
  comp: 'väga + algvõrre (väga hea); keskvõrde ees palju (palju parem).',
  conn: 'Põhjus: seepärast / sellepärast, mitte „sellest”.',
};

export const TOPICS_SHOWN = 5;
export const EXAMPLES_SHOWN = 2;
export const GOOD_SHOWN = 3;

const fmt = (v) => (Number.isFinite(v) ? String(Math.round(v * 10) / 10).replace('.', ',') : '—');
// „Sõnajärg: tegusõna on teisel kohal” → „Sõnajärg” (tiles are small)
export const shortTopic = (label) => String(label || '').split(':')[0].trim();

/** a topic trend in words: { text, tone: 'good' | 'bad' | '' } */
export function trendWords(trend) {
  if (!trend) return { text: 'muutuse jaoks vähe tunde', tone: '' };
  const nums = `${fmt(trend.before)} → ${fmt(trend.now)} / 100 sõna`;
  if (trend.dir === 'better') return { text: `↓ väheneb (${nums})`, tone: 'good' };
  if (trend.dir === 'worse') return { text: `↑ kasvab (${nums})`, tone: 'bad' };
  return { text: `→ ei muutu (${nums})`, tone: 'bad' };
}

// examples of a topic: the ones with a sure correction first (newest first inside), then the rest
function examplesOf(errors, key, limit = EXAMPLES_SHOWN) {
  const own = errors.filter((e) => e.topics.includes(key));
  const seen = new Set();
  // each said sentence once (the same mistake often comes back in several lessons)
  return [...own.filter((e) => e.correct), ...own.filter((e) => !e.correct)]
    .filter((e) => { const k = e.said.toLocaleLowerCase('et'); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, limit);
}

const okRows = (why) => (why?.rows || []).filter((r) => r.ok === true).map((r) => `${r.label}: ${r.value}${r.next ? ` (${r.next.replace(/^✓\s*/, '')} käes)` : ''}`);

/**
 * The page of one skill, from skillDetail(): { key, label, level, source, good: [text], sentences: [good sentence],
 * topics: [{ key, topic, rule, count, where, trend: { text, tone }, examples: [error] }], wrong: [question], counts }.
 */
export function skillPage(detail) {
  if (!detail) return null;
  const why = detail.why || {};
  const good = [];
  const topics = [];
  let wrong = [];
  if (detail.errors) {
    good.push(...okRows(why));
    for (const t of detail.analysis?.improved || []) good.push(`Vähem vigu: ${shortTopic(t.topic)} (${fmt(t.trend.before)} → ${fmt(t.trend.now)} / 100 sõna)`);
    if (detail.harjuta) {
      for (const h of detail.harjuta.filter((x) => x.pct >= 80 && x.asked >= 3).slice(-3)) good.push(`Harjuta · ${h.label}: ${h.pct} % õigesti`);
    }
    if (detail.vocabulary?.learned) good.push(`Kindlalt meeles ${detail.vocabulary.learned} sõnakaarti`);
    for (const t of (detail.analysis?.topics || []).slice(0, TOPICS_SHOWN)) {
      topics.push({ key: t.key, topic: t.topic, rule: TOPIC_RULE[t.key] || '', count: t.count,
        where: `${t.lessons} tunnis ${(detail.rows || []).filter((r) => r.analysed).length}-st`,
        trend: trendWords(t.trend), examples: examplesOf(detail.errors, t.key) });
    }
  }
  if (detail.texts) {
    good.push(...okRows(why));
    const kinds = new Map();
    for (const text of detail.texts) {
      for (const k of text.kinds) {
        const c = kinds.get(k.key) || { key: k.key, topic: k.label, count: 0, texts: 0 };
        c.count += k.count; c.texts += 1;
        kinds.set(k.key, c);
      }
    }
    for (const c of [...kinds.values()].sort((a, b) => b.count - a.count).slice(0, TOPICS_SHOWN)) {
      topics.push({ key: c.key, topic: c.topic, rule: WRITING_RULE[c.key] || '', count: c.count,
        where: `${c.texts} töös ${detail.texts.length}-st`, trend: null, examples: [] });
    }
  }
  // mistakes on worksheets (Kirjutamine: the written ones, Grammatika: all), grouped by grammar rule
  if (detail.sheetErrors?.length) {
    const sheet = sheetTopics(detail.sheetErrors);
    topics.push(...sheet);
    topics.sort((a, b) => b.count - a.count);
    topics.splice(TOPICS_SHOWN);
  }
  if (detail.sheets) {
    const all = detail.sheets.flatMap((s) => s.questions.map((q) => ({ ...q, sheet: s.title, date: s.date, sheetId: s.id })));
    const right = all.filter((q) => q.ok).length;
    if (all.length) good.push(`Õigeid vastuseid ${right} / ${all.length} (${Math.round((right / all.length) * 100)} %)`);
    wrong = all.filter((q) => !q.ok);
  }
  // the best sentences, each text once (the same sentence may come back in several lessons)
  const seen = new Set();
  const sentences = (detail.good || []).slice().sort((a, b) => b.why.length - a.why.length || b.words - a.words)
    .filter((g) => { const k = g.text.toLocaleLowerCase('et'); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, GOOD_SHOWN);
  const freeNote = detail.free?.length ? `Töölehtedel ${detail.free.length} kirjutamisülesannet (${detail.free.reduce((n, t) => n + t.words, 0)} sõna).` : '';
  const sheetNote = detail.sheetErrors?.length ? `Töölehtede vead: ${detail.sheetErrors.length}.` : '';
  return { key: detail.key, label: detail.label, level: why.level || '', source: [why.note || '', freeNote, sheetNote].filter(Boolean).join(' '), good, sentences, topics, wrong,
    counts: { errors: (detail.errors?.length || 0) + (detail.sheetErrors?.length || 0), texts: detail.texts?.length || 0, sheets: detail.sheets?.length || 0, free: detail.free?.length || 0 } };
}

/** one tile line pair: { bad: '✗ …', good: '✓ …' } (either may be '') */
export function skillHeadline(page) {
  if (!page) return { bad: '', good: '' };
  const bad = page.topics.slice(0, 2).map((t) => `${shortTopic(t.topic)} ${t.count}×`).join(' · ')
    || (page.wrong.length ? `${page.wrong.length} vale vastust` : '');
  const good = page.good[0] ? page.good[0].replace(/\s*\(.*\)$/, '') : '';
  return { bad, good };
}
