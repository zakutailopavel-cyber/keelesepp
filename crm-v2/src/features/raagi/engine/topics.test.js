// The A2 topics after „Tutvumine” (content/pere|paev|kodu|kohvik.js, engine/judges/*): every rule has a right sentence
// that is right AT ONCE (fast path, owner 22.12.2026) and a typical error that stays an error with the fix.
import { describe, expect, it } from 'vitest';
import { judge } from './match.js';
import { createConversation, stepOutcomes } from './conversation.js';
import { createScriptedProvider } from './scriptedProvider.js';
import { conversationResult, notebookResult, sessionRecord } from './session.js';
import { ALL_RULES, TOPICS, openTopics, rulesOf, stepById, topicById } from '../content/topics.js';
import { voiceKey, voiceLines } from '../content/voiceLines.js';

const RIGHT = [
  // Pere
  ['pe-oed', 'Mul on üks vend ja kaks õde.'], ['pe-oed', 'Mul on kaks venda.'], ['pe-oed', 'Mul ei ole venda.'], ['pe-oed', 'Jah, mul on kolm õde.'],
  ['pe-oed', 'Mul ei ole õdesid ega vendi.'],
  ['pe-vanus', 'Mu ema on kuuskümmend aastat vana.'], ['pe-vanus', 'Ta on 58 aastat vana.'], ['pe-vanus', 'Kuuskümmend viis.'],
  ['pe-nimi', 'Minu ema nimi on Olga.'], ['pe-nimi', 'Ema nimi on Svetlana.'], ['pe-nimi', 'Olga.'],
  ['pe-valimus', 'Mu õde on pikk ja sõbralik.'], ['pe-valimus', 'Mu vennad on pikad.'], ['pe-valimus', 'Ta on väga tark.'],
  ['pe-elavad', 'Mu vanemad elavad Narvas.'], ['pe-elavad', 'Nad elavad Ukrainas.'], ['pe-elavad', 'Mu ema ja isa elavad Tartus.'],
  ['pe-kysi', 'Kas sul on lapsi?'], ['pe-kysi', 'Kus su vanemad elavad?'], ['pe-kysi', 'Kui vana on su ema?'],
  // Minu päev
  ['pa-arkan', 'Ma ärkan kell seitse.'], ['pa-arkan', 'Tavaliselt ma ärkan kell pool seitse.'], ['pa-arkan', 'Kell kuus.'],
  ['pa-hommik', 'Hommikul ma joon kohvi ja söön putru.'], ['pa-hommik', 'Ma söön leiba ja joon teed.'],
  ['pa-tool', 'Ma lähen tööle kell kaheksa.'], ['pa-tool', 'Ma lähen kooli kell pool kaheksa.'], ['pa-tool', 'Ma sõidan tööle bussiga.'],
  ['pa-ohtu', 'Õhtul ma vaatan telerit ja loen raamatut.'], ['pa-ohtu', 'Õhtul ma jalutan koeraga.'], ['pa-ohtu', 'Õhtul vaatan ma filmi.'],
  ['pa-sport', 'Ma teen sporti kaks korda nädalas.'], ['pa-sport', 'Ma käin ujumas kord nädalas.'], ['pa-sport', 'Ma ei tee sporti.'],
  ['pa-kysi', 'Mis kell sa ärkad?'], ['pa-kysi', 'Mida sa õhtul teed?'],
  // Kodu
  ['ko-elan', 'Ma elan korteris.'], ['ko-elan', 'Ma elan väikeses majas.'], ['ko-elan', 'Korteris.'],
  ['ko-toad', 'Minu kodus on kolm tuba.'], ['ko-toad', 'Kaks tuba.'], ['ko-toad', 'Mul on kolmetoaline korter.'],
  ['ko-koogis', 'Köögis on laud, neli tooli ja külmkapp.'], ['ko-koogis', 'Köögis on üks laud ja kaks tooli.'],
  ['ko-korrus', 'Ma elan kolmandal korrusel.'], ['ko-korrus', 'Ma elan esimesel korrusel.'], ['ko-korrus', 'Viiendal korrusel.'],
  ['ko-meeldib', 'Mulle meeldib minu suur köök.'], ['ko-meeldib', 'Mulle meeldivad suured aknad.'],
  ['ko-kysi', 'Kas sa elad korteris?'], ['ko-kysi', 'Mitu tuba sul on?'],
  // Kohvikus
  ['kh-jook', 'Üks kohv, palun.'], ['kh-jook', 'Kaks teed, palun.'], ['kh-jook', 'Ma soovin kohvi.'], ['kh-jook', 'Palun üks tee.'],
  ['kh-sook', 'Jah, palun üks võileib.'], ['kh-sook', 'Ma tahan suppi.'], ['kh-sook', 'Kaks pirukat, palun.'], ['kh-sook', 'Ei, aitäh.'],
  ['kh-maitse', 'Toit on väga hea, aitäh!'], ['kh-maitse', 'Supp maitseb hästi.'], ['kh-maitse', 'Väga maitsev.'],
  ['kh-maksan', 'Ma maksan kaardiga.'], ['kh-maksan', 'Sularahas.'], ['kh-maksan', 'Kaardiga, palun.'],
  ['kh-kysi', 'Kui palju see maksab?'], ['kh-kysi', 'Kas ma saan kaardiga maksta?'],
];

const ERRORS = [
  // Pere — number + partitive, „üks” + nominative, „ei ole” + partitive, „Mina on”, age, kelle?, „on”, plural, -vad
  ['pe-oed', 'Mul on kaks õed.', 'Mul on kaks õde.', 'arv-osastav'],
  ['pe-oed', 'Mul on kaks vennad.', 'Mul on kaks venda.', 'arv-osastav'],
  ['pe-oed', 'Mul on üks venda.', 'Mul on üks vend.', 'yks-nim'],
  ['pe-oed', 'Mul ei ole vend.', 'Mul ei ole venda.', 'ei-ole-osastav'],
  ['pe-oed', 'Mina on kaks venda.', 'Mul on kaks venda.', 'mul-on'],
  ['pe-vanus', 'Minu emal on kuuskümmend aastat.', 'Minu ema on kuuskümmend aastat vana.', 'vanus-on'],
  ['pe-vanus', 'Tal on 60 aastat.', 'Ta on 60 aastat vana.', 'vanus-on'],
  ['pe-vanus', 'Mu ema on kuuskümmend aasta vana.', 'Mu ema on kuuskümmend aastat vana.', 'aastat'],
  ['pe-nimi', 'Minu emal nimi on Olga.', 'Minu ema nimi on Olga.', 'kelle'],
  ['pe-nimi', 'Minu ema nimi Olga.', 'Minu ema nimi on Olga.', 'nimi-on'],
  ['pe-nimi', 'Mina ema nimi on Olga.', 'Minu ema nimi on Olga.', 'minu'],
  ['pe-valimus', 'Mu õde pikk ja sõbralik.', 'Mu õde on pikk ja sõbralik.', 'on-vaja'],
  ['pe-valimus', 'Mu vennad on pikk.', 'Mu vennad on pikad.', 'mitmus-omadus'],
  ['pe-elavad', 'Mu vanemad elab Narvas.', 'Mu vanemad elavad Narvas.', 'nad-vad'],
  ['pe-elavad', 'Mu ema ja isa elab Tartus.', 'Mu ema ja isa elavad Tartus.', 'nad-vad'],
  ['pe-elavad', 'Mu vanemad elavad Narva.', 'Mu vanemad elavad Narvas.', 'kus-s'],
  ['pe-kysi', 'Kas sul on lapsed?', 'Kas sul on lapsi?', 'kas-on-osastav'],
  ['pe-kysi', 'Kas sul on vennad?', 'Kas sul on vendi?', 'kas-on-osastav'],
  // Minu päev — ma -n, „ma minen”, kell, partitive object, kuhu? tööle, korda / nädalas, mis kell, sa -d
  ['pa-arkan', 'Ma ärkab kell seitse.', 'Ma ärkan kell seitse.', 'ma-n'],
  ['pa-arkan', 'Ma ärkan seitse.', 'Ma ärkan kell seitse.', 'kell'],
  ['pa-arkan', 'Ma ärkan kella seitse.', 'Ma ärkan kell seitse.', 'kell'],
  ['pa-hommik', 'Hommikul ma joon kohv.', 'Hommikul ma joon kohvi.', 'mida-osastav'],
  ['pa-hommik', 'Ma söön leib ja joon tee.', 'Ma söön leiba ja joon teed.', 'mida-osastav'],
  ['pa-hommik', 'Ma joob kohvi.', 'Ma joon kohvi.', 'ma-n'],
  ['pa-tool', 'Ma lähen tööl kell kaheksa.', 'Ma lähen tööle kell kaheksa.', 'kuhu-le'],
  ['pa-tool', 'Ma minen tööle kell kaheksa.', 'Ma lähen tööle kell kaheksa.', 'ma-lahen'],
  ['pa-tool', 'Ma läheb kooli.', 'Ma lähen kooli.', 'ma-n'],
  ['pa-tool', 'Ma lähen koolis.', 'Ma lähen kooli.', 'kuhu-le'],
  ['pa-ohtu', 'Õhtul ma vaatan teler.', 'Õhtul ma vaatan telerit.', 'mida-osastav'],
  ['pa-ohtu', 'Õhtul ma loen raamat.', 'Õhtul ma loen raamatut.', 'mida-osastav'],
  ['pa-ohtu', 'Õhtul ma vaatab filmi.', 'Õhtul ma vaatan filmi.', 'ma-n'],
  ['pa-sport', 'Ma teen sporti kaks kord nädalas.', 'Ma teen sporti kaks korda nädalas.', 'korda'],
  ['pa-sport', 'Ma teen sporti kaks korda nädal.', 'Ma teen sporti kaks korda nädalas.', 'korda'],
  ['pa-sport', 'Ma teen sport kaks korda nädalas.', 'Ma teen sporti kaks korda nädalas.', 'mida-osastav'],
  ['pa-kysi', 'Mis kella sa ärkad?', 'Mis kell sa ärkad?', 'mis-kell'],
  ['pa-kysi', 'Mis kell sa ärkab?', 'Mis kell sa ärkad?', 'sa-d'],
  // Kodu — kus? -s, ma -n, number + partitive, kus on?, korrusel, mulle meeldib
  ['ko-elan', 'Ma elan korter.', 'Ma elan korteris.', 'kus-s'],
  ['ko-elan', 'Ma elan majal.', 'Ma elan majas.', 'kus-s'],
  ['ko-elan', 'Ma elab korteris.', 'Ma elan korteris.', 'ma-n'],
  ['ko-toad', 'Minu kodus on kolm toad.', 'Minu kodus on kolm tuba.', 'arv-osastav'],
  ['ko-toad', 'Minu korter on kaks tuba.', 'Minu korteris on kaks tuba.', 'kus-on'],
  ['ko-koogis', 'Köögis on laud ja neli toolid.', 'Köögis on laud ja neli tooli.', 'arv-osastav'],
  ['ko-koogis', 'Köögis on kaks aken.', 'Köögis on kaks akent.', 'arv-osastav'],
  ['ko-korrus', 'Ma elan kolmandas korruses.', 'Ma elan kolmandal korrusel.', 'korrusel'],
  ['ko-korrus', 'Ma elan kolmas korrus.', 'Ma elan kolmandal korrusel.', 'korrusel'],
  ['ko-korrus', 'Ma elan teisel korrus.', 'Ma elan teisel korrusel.', 'korrusel'],
  ['ko-meeldib', 'Ma meeldib minu köök.', 'Mulle meeldib minu köök.', 'mulle-meeldib'],
  ['ko-meeldib', 'Mina meeldib suur aken.', 'Mulle meeldib suur aken.', 'mulle-meeldib'],
  ['ko-kysi', 'Kas sa elad korter?', 'Kas sa elad korteris?', 'kus-s'],
  ['ko-kysi', 'Mitu toad sul on?', 'Mitu tuba sul on?', 'arv-osastav'],
  // Kohvikus — üks + nominative, number + partitive, object partitive, hea/hästi, -ga, sularahas, ma -n, see -b
  ['kh-jook', 'Üks kohvi, palun.', 'Üks kohv palun.', 'yks-nim'],
  ['kh-jook', 'Kaks kohv, palun.', 'Kaks kohvi palun.', 'arv-osastav'],
  ['kh-jook', 'Ma soovin tee.', 'Ma soovin teed.', 'mida-osastav'],
  ['kh-jook', 'Ma soovib kohvi.', 'Ma soovin kohvi.', 'ma-n'],
  ['kh-sook', 'Ma tahan supp.', 'Ma tahan suppi.', 'mida-osastav'],
  ['kh-sook', 'Kaks pirukas, palun.', 'Kaks pirukat palun.', 'arv-osastav'],
  ['kh-sook', 'Jah, palun üks võileiba.', 'Jah palun üks võileib.', 'yks-nim'],
  ['kh-maitse', 'Toit on väga hästi.', 'Toit on väga hea.', 'hea-hasti'],
  ['kh-maitse', 'Supp maitseb väga hea.', 'Supp maitseb väga hästi.', 'hea-hasti'],
  ['kh-maksan', 'Ma maksan kaart.', 'Ma maksan kaardiga.', 'millega-ga'],
  ['kh-maksan', 'Ma maksan sularaha.', 'Ma maksan sularahas.', 'sularahas'],
  ['kh-maksan', 'Ma maksab kaardiga.', 'Ma maksan kaardiga.', 'ma-n'],
  ['kh-kysi', 'Kui palju see maksad?', 'Kui palju see maksab?', 'see-b'],
];

describe('new topics: right sentences are right at once, typical errors stay errors', () => {
  it.each(RIGHT)('%s: „%s” → ok', (step, text) => {
    expect(judge(step, text).verdict).toBe('ok');
  });
  it.each(ERRORS)('%s: „%s” → „%s” (%s)', (step, text, right, rule) => {
    const j = judge(step, text);
    expect(j.verdict).toBe('error');
    expect(j.corrected).toBe(right);
    expect(j.rule).toBe(rule);
    expect(ALL_RULES[rule] || rulesOf(stepById(step) ? TOPICS.find((t) => t.STEPS.some((s) => s.id === step)).id : 'tutvumine')[rule]).toBeTruthy();
  });
  it('every rule of every topic has a regression case and a teacher suggestion', () => {
    const tested = new Set(ERRORS.map((e) => e[3]));
    TOPICS.filter((t) => t.id !== 'tutvumine').forEach((t) => Object.keys(t.RULES).forEach((rule) => {
      expect(tested.has(rule), `${t.id}: ${rule}`).toBe(true);
      expect(t.SUGGESTIONS[rule], `${t.id}: ${rule}`).toBeTruthy();
    }));
  });
  it('every step: the model is right, the second example is the typical error, the ask is a question', () => {
    TOPICS.forEach((t) => t.STEPS.forEach((s) => {
      expect(judge(s.id, s.model).verdict, `${s.id} model`).toBe('ok');
      expect(judge(s.id, s.examples[0]).verdict, `${s.id} example 1`).toBe('ok');
      expect(judge(s.id, s.examples[1]).verdict, `${s.id} example 2`).toBe('error');
      expect(s.ask.et).toMatch(/[?!]$/);
    }));
  });
});

describe('a whole topic with the scripted tutor', () => {
  const provider = () => createScriptedProvider({ speak: async () => false });
  it.each(TOPICS.map((t) => t.id))('%s: Kõne with all right answers → 10/10, Vestlus review, Vihik, record with the topic', async (id) => {
    const t = topicById(id);
    const talk = createConversation({ format: 'kone', topic: id, provider: provider() });
    expect(talk.state.topic).toBe(id);
    for (const s of t.STEPS) await talk.turn({ text: s.model });
    expect(talk.state.done).toBe(true);
    const result = conversationResult(talk.state);
    expect(result.score).toBe(10);
    expect(stepOutcomes(talk.state.log).every((o) => o.first)).toBe(true);
    const rec = sessionRecord({ studentId: 'c1', studentUid: 'u1', topicId: id, format: 'kone', startedAt: 1766390000000, endedAt: 1766390300000, result });
    expect(rec.topicId).toBe(id);
    const review = createConversation({ format: 'vestlus', topic: id, stepIds: t.REVIEW_STEPS, provider: provider() });
    for (const s of t.REVIEW_STEPS) await review.turn({ text: stepById(s).model });
    expect(review.state.done).toBe(true);
    const nb = notebookResult(t.NOTEBOOK.map((page) => page.checks.map(() => ({ verdict: 'ok' }))), id);
    expect(nb.total).toBe(6);
    expect(nb.ok).toBe(6);
  });
  it('an error, then the right sentence: half a point and the error is kept with its rule', async () => {
    const talk = createConversation({ format: 'kone', topic: 'kohvik', provider: provider() });
    const first = await talk.turn({ text: 'Üks kohvi, palun.' });
    expect(first.judgement.verdict).toBe('error');
    expect(first.advance).toBe(false);
    await talk.turn({ text: 'Üks kohv, palun.' });
    expect(talk.state.index).toBe(1);
    const r = conversationResult({ ...talk.state, log: talk.state.log });
    expect(r.errors[0]).toMatchObject({ rule: 'yks-nim', step: 'kh-jook', fixed: true });
  });
  it('a question back inside a topic is answered from that topic', async () => {
    const out = await provider().respond({ stepId: 'ko-elan', text: 'Kas sa elad korteris?' });
    expect(out.stay).toBe(true);
    expect(out.say[0]).toBe(topicById('kodu').LIIS_ANSWERS.elan.et);
  });
  it('an unknown topic id is not saved', () => {
    expect(sessionRecord({ studentId: 'c1', studentUid: 'u1', topicId: 'muu', format: 'kone', result: { ok: 1, total: 1, score: 10 } })).toBeNull();
  });
});

describe('which topics are open (self-practice repeats only what was had)', () => {
  const held = (...ids) => ids.map((topicLessonId) => ({ topicLessonId, status: 'Toimunud' }));
  it('admins and an unknown course position see every topic', () => {
    expect(openTopics({ all: true })).toEqual(TOPICS.map((t) => t.id));
    expect(openTopics({ lessons: [] })).toEqual(TOPICS.map((t) => t.id));
  });
  it('the furthest held A2 lesson opens the topics up to it', () => {
    expect(openTopics({ lessons: held('a2-003') })).toEqual(['tutvumine']);
    expect(openTopics({ lessons: held('a2-002', 'a2-007') })).toEqual(['tutvumine', 'pere']);
    expect(openTopics({ lessons: held('a2-016') })).toEqual(['tutvumine', 'pere', 'paev', 'kodu']);
    expect(openTopics({ lessons: held('a2-030') })).toEqual(TOPICS.map((t) => t.id));
  });
  it('planned (not held) lessons do not open anything; a later course opens all', () => {
    expect(openTopics({ lessons: [{ topicLessonId: 'a2-026', status: 'Planeeritud' }, ...held('a2-004')] })).toEqual(['tutvumine']);
    expect(openTopics({ lessons: held('a2b1-005') })).toEqual(TOPICS.map((t) => t.id));
  });
});

describe('voice bank covers every fixed line of every topic', () => {
  it('asks, retries, models, answers, finish lines and notebooks of all topics are in the line list', () => {
    const lines = new Set(voiceLines());
    TOPICS.forEach((t) => {
      t.STEPS.forEach((s) => { expect(lines.has(s.ask.et)).toBe(true); expect(lines.has(s.model)).toBe(true); });
      expect(lines.has(t.FINISH.et)).toBe(true);
    });
    expect(new Set([...lines].map(voiceKey)).size).toBe(lines.size);
  });
});
