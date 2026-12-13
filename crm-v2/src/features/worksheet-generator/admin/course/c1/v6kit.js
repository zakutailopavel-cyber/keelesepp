// The C1 methodology-v6 kit (docs/METHODOLOGY_V6.md, docs/C1_V6_PLAN.md §3–§4): the helpers a rewritten C1 lesson is
// built from, shared by the module files (first used by c1/module01b.js, lessons est-c1-006…010; module01.js still has
// its own copies of the same helpers). Pure data helpers — no React, no registry.
//
//   oldKit(OLD, why)   → { O(lessonId, blockId), retire(lessonId, lesson) }: the v3 lesson stays in OLD with every id;
//                        the v6 lesson takes the blocks it reuses (O) and retire() hides the rest in their old phase
//   revision / draft   v6 G16: the 5-min „Parandatud versioon” and the 10-min draft of the home text in class
//   exitTalk           v6 G14: the 30–60 s exit in the main task's skill
//   selfCheck          v6 G24: three criteria 0–1–2 + one own sentence
//   mainTask           v6 G17 / G24: the main task with its type, „Abikaart” and „Lisaväljakutse”
//   withReview         v6 G18: three old words named on the vocabulary block
//   writingRubric      v5 G10: the analytic Harno C1 writing rubric (4 × 0–3)
//   planNote           the teacher's 90-minute plan in the first block's teacher note
import { B, hide, tag, teach } from '../blocks.js';
import { exitCheck } from '../stationBlocks.js';

export const PHASE_KEYS = ['discover', 'practice', 'transfer'];

export function oldKit(OLD, why) {
  const O = (lessonId, id) => {
    const found = PHASE_KEYS.flatMap((p) => OLD[lessonId][p] || []).find((b) => b.id === id);
    if (!found) throw new Error(`${lessonId}: vana plokki ${id} ei ole`);
    return found;
  };
  const retire = (lessonId, lesson) => {
    const old = OLD[lessonId];
    const used = new Set(PHASE_KEYS.flatMap((p) => (lesson[p] || []).map((b) => b.id)));
    const out = { ...old, ...lesson };
    PHASE_KEYS.forEach((p) => { out[p] = [...(lesson[p] || []), ...(old[p] || []).filter((b) => !used.has(b.id)).map((b) => hide(b, why))]; });
    return out;
  };
  return { O, retire };
}

export const withData = (b, data) => ({ ...b, data: { ...b.data, ...data } });
export const withInstruction = (b, instruction) => withData(b, { instruction });
// a talk done in the lesson with the teacher or a classmate as the partner (engine/inLesson.js), not a home recording
export const inLesson = (b) => ({ ...b, inLesson: true });
// the teacher's purpose line (data.purpose), not printed in the instruction (G22: C1 instruction ≤ 25 words)
export const purpose = (b, text) => withData(b, { purpose: String(text || '').trim() });
// G18: the vocab block brings back three old words, named on the sheet and used again in the lesson
export const withReview = (b, review) => withData(b, { title: `${b.data.title} Kordamiseks: ${review.join(', ')}.`, review });
// G17 / G24: the main task with its type, „Abikaart” and „Lisaväljakutse”
export const mainTask = (b, taskType, support, stretch, tags = {}) => tag(withData(b, { taskType, support, stretch }), { main: true, level: 4, ...tags });
// the questions of a reading as lines „question [key|variant]” (replaces the old ones)
export const questions = (b, rows) => withData(b, { questions: rows.join('\n') });
// a home text is written at home: fewer lines on the sheet
export const homeLines = (b, lines) => withData(b, { lines });
export const harjuta = (moduleNo) => `Harjuta → moodul ${moduleNo}.`;
// the old transcript (lines) with new lines inserted before the line that starts with `before`: the text of a NEW
// recording „…b” (Neurokõne); the old block and its mp3 are not changed (docs/C1_V6_PLAN.md §4)
export const longer = (b, before, extra) => {
  const lines = String(b.data.transcript).split('\n');
  const at = lines.findIndex((l) => l.startsWith(before));
  if (at < 0) throw new Error(`${b.id}: rida „${before}” puudub`);
  return [...lines.slice(0, at), ...extra, ...lines.slice(at)];
};

// G16: the 5-min „Parandatud versioon” that opens lessons 2–9 of a module
export const revision = (id, of, what, task = 'W10') => {
  const b = B.writing(id, 'Parandatud versioon (5 minutit).', `Kirjuta ümber kolm lauset, mille õpetaja sinu ${what} märkis. Lisa üks rida: mis muutus?`, [3, 4]);
  return teach(tag({ ...b, goal: 'g_use', data: { ...b.data, revisionOf: of } }, { task, level: 3 }),
    '„Parandatud versioon”, 5 minutit (v6 G16): õppija kirjutab ümber kolm lauset, mille sa eelmise tunni mustandis või kodutekstis märkisid (ainult märgi, ära paranda ise), ja ütleb ühe reaga, mis muutus. Kontrolli kohe. Korduv viga läheb õppija „Minu vead” nimekirja Harjutas. Kui kodutöö jäi tegemata, parandab õppija tunni mustandi kolm lauset.');
};
// G16: the in-class draft of the home text's first paragraph (≈ 10 min, feedback on ONE rubric criterion)
export const draft = (id, title, instruction, criterion, keywords, range, goal = 'g_use') => teach(tag(B.writing(id, `Mustand tunnis: ${title} (10 minutit).`, instruction, range, keywords, 2, goal), { task: 'W05', level: 3 }),
  `Mustand tunnis, 10 minutit (v6 G16): see on kodutöö esimene lõik. Tagasiside ainult ühele kriteeriumile — ${criterion}. Märgi kolm lauset (ära paranda): järgmise tunni alguses kirjutab õppija need ümber („Parandatud versioon”). Paaris loeb kaaslane mustandi ja ütleb hindamisjuhendi selle rea järgi ühe tugevuse ja ühe paranduse.`);
// G14: the exit — 30–60 s of speech performing the lesson's can-do, done in class
export const exitTalk = (id, instruction, prompts, note, task = 'S11') => teach(purpose(tag(exitCheck(inLesson(B.speaking(id, 'Väljumine: 30–60 sekundit.', instruction, prompts, [30, 60]))), { task, fluency: true }), 'Näitad lühidalt, mida sa tunnis õppisid.'),
  `Väljumiskontroll (v6 G14), 3–4 minutit: üks sooritus tunni oskusest, mitte vormiküsimused. Kuula, ära sega vahele. ${note} Lõpus üks tugevus ja üks parandus.`);
// G24: the self-check — three success criteria rated 0–1–2 and one own sentence as evidence
export const selfCheck = (id, criteria, stamp, titleMore) => {
  const b = B.selfcheck(id, criteria, stamp, titleMore);
  return withData(b, { instruction: 'Hinda iga rida: 0 — veel mitte, 1 — osaliselt, 2 — jah. Kirjuta alla üks oma lause, mis seda tõendab.', criteria, evidence: true, keepPlace: true });
};
// the teacher's plan in minutes, in the teacher note of the lesson's first block (design v2 sheets do not render
// lesson.teacherPage yet; the same object is kept on the lesson for the teacher page)
export const planNote = (p) => [
  `Õpetaja plaan (90 min). Eesmärk: ${p.goal}`,
  ...p.plan,
  `Lühike tee (60 min): ${p.short}`,
  `Kui aega jääb: ${p.extra}`,
  `Tüüpvead: ${p.errors.join(' · ')}`,
].join('\n');

// the analytic Harno C1 writing rubric (v5 G10): four criteria, 0–3 points each, with level descriptors
export const C1_WRITING = [
  ['Ülesande täitmine ja register', '3 — kõik sisupunktid on arendatud ja põhjendatud, adressaat ja toon sobivad, pikkus on piires; 2 — üks punkt on pinnapealne või toon kõigub; 1 — mitu punkti on puudu või toon ei sobi; 0 — tekst ei vasta ülesandele'],
  ['Ülesehitus ja sidusus', '3 — sissejuhatus, teemaarendus ja kokkuvõte, lõigud on loogiliselt seotud, sidendid on mitmekesised; 2 — ülesehitus on selge, kuid sidendid korduvad; 1 — mõtted on loetelu; 0 — mõttekäiku ei saa jälgida'],
  ['Sõnavara ja stiil', '3 — täpne, nüansirikas ja mitmekesine, klišeesid ei ole; 2 — piisav, mõni kordus või ebatäpne sõna; 1 — piiratud ja korduv; 0 — sõnavara ei kanna sisu'],
  ['Grammatika ja õigekiri', '3 — keerukad laused ja vormid on peaaegu veatud; 2 — vigu on, kuid need ei sega mõistmist; 1 — vead takistavad kohati mõistmist; 0 — vead takistavad mõistmist pidevalt'],
];
export const writingRubric = (id, title, sample) => {
  const b = B.rubricW2(id, title);
  return teach(purpose({ ...b, goal: 'g_use', data: { ...b.data, instruction: 'Analüütiline hindamisjuhend (Harno C1): neli kriteeriumi, igaüks 0–3 punkti, kokku 12. Kontrolli oma teksti enne saatmist.', criteria: C1_WRITING.map(([name, hint]) => ({ name, max: 3, hint })) } }, 'Enne saatmist näed, mille eest hindaja punkte annab.'), sample);
};
// Harno C1 speaking 1 in class: a 2-min talk after 3 min preparation (an old v3 talk with a short instruction and one
// topic card instead of its phrase list)
export const talk2 = (b, instruction, card, note) => teach(purpose(tag(withData(b, { title: 'Ettekanne: 2 minutit.', instruction, questions: card, tipTitle: '', tipText: '', minSec: 120, maxSec: 150 }), { task: 'S02', fluency: true, harno: 'S1' }), 'Harno C1 rääkimise 1. osa: 2 minutit pärast 3-minutilist ettevalmistust.'),
  `Ettekanne, 8 minutit (Harno C1 S1): 3 min ettevalmistust märksõnadega, 2 min rääkimist, kaaslane esitab ühe küsimuse. ${note} Ära sega vahele; lõpus üks tugevus ja üks parandus.`);
