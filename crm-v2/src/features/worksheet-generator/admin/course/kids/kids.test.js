import { describe, expect, it } from 'vitest';
import { buildCourseSheet, moduleSheets } from '../registry.js';
import { KIDS_MODULES, KIDS_PROGRAMS } from './sheets.js';
import { COLOUR_MAX, PAPER_MAX, clubParts, pictured, youngParts } from './plans.js';
import { keysProblems } from '../../../../worksheet-studio/didactics/gates.js';
import { validateWorksheetDoc } from '../../../../../services/firebase/worksheetDocs.js';
import { BLOCKS, scoreDocument } from '../../../../worksheet-studio/engine/registry.js';
import { COLORING_PICTURES } from '../../../../worksheet-studio/engine/blocks/kidsPictures.js';
import { coloringKey } from '../../../../worksheet-studio/engine/blocks/kids.jsx';
import fs from 'node:fs';
import { KIDS_ILLUSTRATIONS, illSrc } from './illustrations.js';

// the teacher sheet (teacherSheet.js): plan lines „0–7: name [where] — …” between the headers „1. osa” and „2. osa”
const planParts = (plan) => {
  const parts = [];
  plan.forEach((line) => {
    if (/^\d\. osa/.test(line)) parts.push([]);
    const m = line.match(/^(\d+)–(\d+): (.+?)(?: \[[^\]]*\])? — /);
    if (m) parts[parts.length - 1].push({ name: m[3], min: Number(m[2]) - Number(m[1]) });
  });
  return parts;
};
// owner 2026-11-29: the teacher's plan („Õpetajale …”, Russian minute steps) is never on a pupils' sheet
const noPlanOnSheets = (id, docs) => docs.forEach((doc) => {
  expect(JSON.stringify(doc.blocks), `${id} ${doc.meta.displayLabel}`).not.toMatch(/Õpetajale · |-я часть урока|— \d+ мин/);
});

describe('children’s courses 5–6, 6–7, 8–9 and the speaking club 10–12', () => {
  it('three courses of 12 lessons, each with three sheets', () => {
    expect(KIDS_PROGRAMS.map((p) => p.lessons.length)).toEqual([12, 12, 12, 20]);
    KIDS_MODULES.forEach((mod) => {
      expect(Object.keys(mod.LESSONS)).toHaveLength(mod.MODULE.id.startsWith('k11') ? 20 : 12);
      // a speaking-first home page (`homeOral`, owner 2026-12-20) has two blocks: the parents' note and one drawing to talk about
      Object.values(mod.LESSONS).forEach((lesson) => ['discover', 'practice', 'transfer'].forEach((p) => expect(lesson[p].length, `${lesson.title} ${p}`).toBeGreaterThanOrEqual(p === 'transfer' && lesson.transfer.length === 2 && lesson.transfer[1].id.endsWith('_t_draw') ? 2 : 3)));
    });
  });

  it('every sheet is a valid constructor document with working answer keys', () => {
    KIDS_MODULES.forEach((mod) => Object.entries(moduleSheets(mod)).forEach(([lessonId, phases]) => Object.entries(phases).forEach(([phase, doc]) => {
      expect(() => validateWorksheetDoc(doc), `${lessonId} ${phase}`).not.toThrow();
      expect(doc.blocks.every((b) => BLOCKS[b.type]), `${lessonId} ${phase} block types`).toBe(true);
      expect(keysProblems(doc).filter((p) => p.level === 'error').map((p) => `${lessonId} ${phase}: ${p.text}`)).toEqual([]);
      expect(doc.meta.level).toMatch(/a$/);
      expect(() => scoreDocument(doc, {})).not.toThrow();
    })));
  });

  it('8–9: every sheet is full (owner 2026-11-06)', () => {
    const mod = KIDS_MODULES.find((m) => m.MODULE.id === 'k89-module-01');
    const sheets = moduleSheets(mod);
    const tasks = (doc) => doc.blocks.filter((b) => BLOCKS[b.type]?.task);
    const words = (text) => String(text).split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
    Object.entries(sheets).forEach(([lessonId, { discover, practice, transfer }], i) => {
      expect(discover.meta.displayLabel).toBe('1 Loeme');
      expect(practice.meta.displayLabel).toBe('2 Harjutame keelt');
      expect(transfer.meta.displayLabel).toBe('3 Kirjutame ja räägime');
      const types = (doc) => doc.blocks.map((b) => b.type);
      expect(types(discover), lessonId).toEqual(expect.arrayContaining(['vocab', 'picmatch', 'reading', 'truefalse', 'choice', 'notice']));
      expect(discover.blocks.length, lessonId).toBeGreaterThanOrEqual(8);
      const reading = discover.blocks.find((b) => b.type === 'reading');
      const length = words(reading.data.passage);
      // ~85 words in lesson 1, growing toward ~150 by lesson 10 (the course goal)
      expect(length, `${lessonId} text ${length} words`).toBeGreaterThanOrEqual(i < 3 ? 80 : i < 9 ? 90 : 130);
      expect(reading.data.questions.split('\n').length, lessonId).toBeGreaterThanOrEqual(5);
      const drills = tasks(practice);
      expect(drills.length, `${lessonId} practice tasks`).toBeGreaterThanOrEqual(6);
      expect(drills.length, `${lessonId} practice tasks`).toBeLessThanOrEqual(8);
      expect(new Set(drills.map((b) => b.type)).size, `${lessonId} varied practice`).toBeGreaterThanOrEqual(5);
      expect(types(transfer), lessonId).toEqual(expect.arrayContaining(['text', 'planning', 'writing', 'speaking', 'selfcheck']));
      expect(transfer.blocks.find((b) => b.type === 'writing').data.maxSent, lessonId).toBe(7);
    });
  });

  it('8–9: the answer key scores as right (written tasks)', () => {
    const mod = KIDS_MODULES.find((m) => m.MODULE.id === 'k89-module-01');
    const first = (v) => String(v || '').split('|')[0].trim();
    Object.entries(moduleSheets(mod)).forEach(([lessonId, phases]) => Object.values(phases).forEach((doc) => doc.blocks.forEach((b) => {
      const def = BLOCKS[b.type];
      let key = null;
      // word forms list their variants with commas, sentences with |
      if (b.type === 'wordforms') key = Object.fromEntries(b.data.rows.map((r, i) => [String(i), String(r.answer).split(',')[0].trim()]));
      else if (['transformation', 'errorfix'].includes(b.type)) key = Object.fromEntries(b.data.rows.map((r, i) => [String(i), first(r.answer)]));
      else if (['gaps', 'wordorder', 'reading'].includes(b.type)) key = Object.fromEntries(def.answers(b.data).map(({ key: k, accept }) => [k, accept[0]]));
      if (!key) return;
      const wrong = def.score(b.data, (k) => key[k]).filter((r) => !r.ok);
      expect(wrong.map((r) => r.key), `${lessonId} ${b.id}`).toEqual([]);
    })));
  });

  it('pictures exist; colouring keys fit their pictures; block ids are unique', () => {
    const ids = new Set();
    KIDS_MODULES.forEach((mod) => Object.keys(mod.LESSONS).forEach((lessonId) => ['discover', 'practice', 'transfer'].forEach((phase) => {
      buildCourseSheet(mod, lessonId, phase).blocks.forEach((b) => {
        expect(ids.has(b.id), b.id).toBe(false);
        ids.add(b.id);
        if (b.type === 'coloring') {
          expect(COLORING_PICTURES[b.data.picture], b.id).toBeDefined();
          if (b.data.mode === 'key') expect(b.data.colors.split('\n').length, `${b.id} colours`).toBe(COLORING_PICTURES[b.data.picture].regions.length);
          if (b.data.mode === 'key') expect(coloringKey(b.data).filter(Boolean).length, b.id).toBeGreaterThan(0);
        }
        const images = [b.data.img, ...(Array.isArray(b.data.items) ? b.data.items : []).map((i) => i.img)].filter((img) => img?.src);
        images.forEach((img) => expect(fs.existsSync(`public${img.src}`), img.src).toBe(true));
      });
    })));
  });

  it('5–6 and 6–7: one Sunday = one lesson in two 45-min parts, a second game widens the topic (owner 2026-11-28)', () => {
    KIDS_PROGRAMS.filter((p) => ['k56', 'k67'].includes(p.id)).forEach((program) => {
      const mod = KIDS_MODULES.find((m) => m.MODULE.id === `${program.id}-module-01`);
      const sheets = moduleSheets(mod);
      program.lessons.forEach((lesson, i) => {
        const lessonId = `${program.id}-${String(i + 1).padStart(3, '0')}`;
        const { discover, practice, transfer } = sheets[lessonId];
        expect([discover, practice, transfer].map((d) => d.meta.displayLabel), lessonId).toEqual(['1. osa · 45 min', '2. osa · 45 min', '3 Kodus vanemaga']);
        // the second game and the movement break have a name the plan can print
        expect(lesson.game2, lessonId).toMatch(/^«[^»]+»: .{80,}/);
        expect(lesson.move, lessonId).toBeTruthy();
        // owner 2026-11-29: no teacher's plan on the pupils' sheets — it is the lesson's teacher sheet (meta.teacherPage)
        noPlanOnSheets(lessonId, [discover, practice, transfer]);
        const parts = planParts(discover.meta.teacherPage.plan);
        expect(practice.meta.teacherPage, lessonId).toEqual(discover.meta.teacherPage);
        parts.forEach((steps) => {
          expect(steps.reduce((a, s) => a + s.min, 0), lessonId).toBe(45);
          expect(steps.every((s) => s.min >= 3), `${lessonId} a step under 3 minutes`).toBe(true);
        });
        // the first game is in part 1, the second one on the carpet in the middle of part 2 (review 2026-11-28)
        expect(parts[0].filter((s) => /Игра/.test(s.name)).length, lessonId).toBe(1);
        expect(parts[1].filter((s) => /Игра/.test(s.name)).length, lessonId).toBe(1);
        // part 2 colours and writes — but an oral screen lesson (`screen`, owner 2026-12-20: speak more, print less) has
        // the board game, the big scene picture and the picture cards instead; the home sheet has the parents' note first
        if (lesson.screen) expect(practice.blocks.map((b) => b.type), lessonId).toEqual(['boardgame', 'image', 'text', ...pictured(lesson).map(() => 'image')]);
        else {
          expect(practice.blocks.map((b) => b.type), lessonId).toEqual(expect.arrayContaining(['coloring', 'tracing']));
          expect(practice.blocks.find((b) => b.type === 'tracing').data.rows.length, lessonId).toBeLessThanOrEqual(3);
        }
        expect(transfer.blocks[0].data.heading, lessonId).toMatch(/Vanemale/);
      });
    });
  });

  // methodist's review 2026-11-28
  it('5–6 and 6–7, part 2: at most 10 minutes of paper in a row, colouring at most 8, the second game between the paper', () => {
    KIDS_PROGRAMS.filter((p) => ['k56', 'k67'].includes(p.id)).forEach((program) => program.lessons.forEach((lesson, i) => {
      const id = `${program.id}-${i + 1}`;
      const { part1, part2 } = youngParts(program, lesson, i);
      expect(part1.some((s) => s.paper), id).toBe(false);
      let run = 0;
      let longest = 0;
      part2.forEach((step) => { run = step.paper ? run + step.min : 0; longest = Math.max(longest, run); });
      expect(longest, `${id} paper in a row`).toBeLessThanOrEqual(PAPER_MAX);
      expect(part2.find((s) => s.colour).min, id).toBeLessThanOrEqual(COLOUR_MAX);
      const game = part2.findIndex((s) => /^Игра/.test(s.name));
      expect(part2.slice(0, game).some((s) => s.paper) && part2.slice(game + 1).some((s) => s.paper), `${id} game between the paper`).toBe(true);
      // one game is not stretched over a quarter of an hour in part 1
      expect(part1.find((s) => /^Игра/.test(s.name)).min, `${id} game 1`).toBeLessThanOrEqual(14);
    }));
  });

  it('5–6 and 6–7: a word stands next to a picture only when the picture shows that word', () => {
    const allowed = {
      school: ['kool'], mother: ['ema'], father: ['isa'], girl: ['tüdruk'], boy: ['poiss'], grandmother: ['vanaema'], grandfather: ['vanaisa'], baby: ['beebi'],
      house: ['maja'], tree: ['puu'], flower: ['lill'], sun: ['päike'], star: ['täht'], heart: ['süda'], sock: ['sokk'], shirt: ['särk'], snowflake: ['lumi'], snowman: ['lumememm'],
      bear: ['karu', 'kaisukaru'], bread: ['leib', 'sai'], balloons: ['õhupall'], child: [], toothbrush: ['hambahari'], bed: ['voodi'], ball: ['pall'],
    };
    KIDS_PROGRAMS.filter((p) => ['k56', 'k67'].includes(p.id)).forEach((program) => program.lessons.forEach((lesson, i) => {
      lesson.words.forEach(([word, pic]) => { if (pic && allowed[pic]) expect(allowed[pic], `${program.id}-${i + 1}: ${word} ≠ ${pic}`).toContain(word); });
      // every word of the lesson that has a picture is on the cards (no ninth word left without one)
      expect(lesson.words.filter(([, pic]) => pic).length, `${program.id}-${i + 1}`).toBe(pictured(lesson).length);
    }));
  });

  it('6–7: no wrong syllables, the reading cards use only letters already taught, lessons 1–2 are oral', () => {
    const program = KIDS_PROGRAMS.find((p) => p.id === 'k67');
    const vowels = 'AEIOUÕÄÖÜ';
    const taught = new Set();
    const NEW = { 3: 'AEIOU', 4: 'MLST', 5: 'KPNR', 6: 'ÕÄÖÜ', 8: 'HV', 9: 'DG', 10: 'JB' };
    const sheets = moduleSheets(KIDS_MODULES.find((m) => m.MODULE.id === 'k67-module-01'));
    program.lessons.forEach((lesson, i) => {
      const n = i + 1;
      [...(NEW[n] || '')].forEach((ch) => taught.add(ch));
      const { discover, transfer } = sheets[`k67-${String(n).padStart(3, '0')}`];
      if (n <= 2) {
        expect(lesson.oral, `k67-${n}`).toBe(true);
        expect(discover.blocks.some((b) => ['readcard', 'gaps'].includes(b.type)), `k67-${n} reads`).toBe(false);
      }
      // the word order task at home only when the letters are known
      expect(transfer.blocks.some((b) => b.type === 'wordorder'), `k67-${n} word order at home`).toBe(n >= 8 && !lesson.celebration);
      const text = [...(lesson.read || []), ...lesson.chant].join(' ');
      // a syllable has a vowel: LI-LL, SA-I, TA-SKU are not syllables
      (text.match(/\p{Lu}+(?:-\p{Lu}+)+/gu) || []).forEach((word) => word.split('-').forEach((syllable) => {
        expect([...syllable].some((ch) => vowels.includes(ch)), `k67-${n}: ${word}`).toBe(true);
        expect(/^[^AEIOUÕÄÖÜ]{2,}[AEIOUÕÄÖÜ]/.test(syllable) && word.indexOf(syllable) > 0, `k67-${n}: ${word} — a syllable inside a word starts with one consonant`).toBe(false);
      }));
      if (n >= 3 && n <= 10) (lesson.read || []).join(' ').replace(/[^\p{L}]/gu, '').split('').forEach((ch) => expect(taught.has(ch.toUpperCase()), `k67-${n}: letter ${ch} on the reading card is not taught yet`).toBe(true));
      // a child fills in one letter, a number or a short word from a box — never a long word from memory
      (lesson.gaps || []).forEach((gap) => { const answer = gap.match(/\[([^\]]+)\]/)[1]; expect(answer.length === 1 || /^\d+$/.test(answer) || (lesson.gapsBank || '').includes(answer), `k67-${n}: ${gap}`).toBe(true); });
    });
    expect([...taught].sort().join('')).toBe([...'ABDEGHIJKLMNOPRSTUVÕÄÖÜ'].sort().join(''));
  });

  it('5–6: picture cards instead of a word list, big letters only in the tracing rows', () => {
    const program = KIDS_PROGRAMS.find((p) => p.id === 'k56');
    const sheets = moduleSheets(KIDS_MODULES.find((m) => m.MODULE.id === 'k56-module-01'));
    program.lessons.forEach((lesson, i) => {
      const id = `k56-${String(i + 1).padStart(3, '0')}`;
      const { discover, practice } = sheets[id];
      // (a lesson with fewer than three pictures keeps the list: k56-001, -003, -009)
      if (pictured(lesson).length >= 3) {
        expect(discover.blocks.some((b) => b.type === 'vocab'), `${id} word list`).toBe(false);
        expect(discover.blocks.find((b) => b.id.endsWith('_d_words')).data.people.every((p) => p.img?.src), id).toBe(true);
      }
      lesson.trace.forEach(([text]) => expect(text, `${id} tracing`).toBe(text.toUpperCase()));
      // nothing to read by oneself: no word is traced in lessons 1–4, at most one short word later
      expect(lesson.trace.filter(([text]) => text.length > 1).length, id).toBeLessThanOrEqual(i < 4 ? 0 : 2);
      expect(JSON.stringify(practice.blocks), id).not.toMatch(/Kirjuta sõna kõrvale|MA {2}LA {2}SA/);
      expect(lesson.can, id).not.toMatch(/silp/);
    });
  });

  it('every tracing row has something to trace (a model and at least one dotted copy)', () => {
    KIDS_MODULES.filter((m) => /^k(56|67)/.test(m.MODULE.id)).forEach((mod) => Object.entries(mod.LESSONS).forEach(([lessonId, lesson]) => [...lesson.practice, ...lesson.transfer].filter((b) => b.type === 'tracing').forEach((b) => b.data.rows.forEach((row) => {
      const step = Math.max(row.text.length * 92 * 0.68 + 34, 86);
      expect(Math.min(row.repeat, Math.floor(980 / step)), `${lessonId} „${row.text}”`).toBeGreaterThanOrEqual(2);
    }))));
  });

  it('club: five steps a part with real minutes, the rest „if there is time”; the past tense frame where the pair work needs it', () => {
    const club = KIDS_PROGRAMS.find((p) => p.id === 'k11');
    const sheets = moduleSheets(KIDS_MODULES.find((m) => m.MODULE.id === 'k11-module-01'));
    club.lessons.forEach((lesson, i) => {
      const id = `k11-${String(i + 1).padStart(3, '0')}`;
      const { part1, part2, extra1 } = clubParts(club, lesson, i);
      [part1, part2].forEach((part) => expect(part.length, id).toBeLessThanOrEqual(5));
      expect(part1.find((s) => /^Paaristöö/.test(s.name)).min, id).toBeGreaterThanOrEqual(10);
      expect(part2[part2.length - 1].min, id).toBeGreaterThanOrEqual(13);
      expect(extra1.join(' '), id).toMatch(/диалог/);
      noPlanOnSheets(id, Object.values(sheets[id]));
    });
    const winter = sheets['k11-008'].discover.blocks.find((b) => b.id.endsWith('_p_focus'));
    expect(JSON.stringify(winter.data)).toMatch(/Minevik[^"]*ma \*\*käisin\*\*[^"]*ta oli/);
    expect(JSON.stringify(club.lessons)).not.toMatch(/riietesõna|nagu sina|Aitäh, ei|käib kooli jala|Ületa tänavat valgusfoori|sest seal on vitamiine|liivasel \[rannas|viis Eesti linna/);
  });

  it('the teacher sheet: every 5–6, 6–7 and club lesson has one (meta.teacherPage, staff only); a detailed run says where and what to say', () => {
    KIDS_MODULES.filter((m) => /^k(56|67|11)/.test(m.MODULE.id)).forEach((mod) => Object.entries(moduleSheets(mod)).forEach(([id, phases]) => {
      const page = phases.discover.meta.teacherPage;
      expect(page?.goal, id).toBeTruthy();
      Object.values(phases).forEach((doc) => expect(doc.meta.teacherPage, id).toEqual(page));
      const parts = planParts(page.plan);
      expect(parts.length, id).toBe(2);
      parts.forEach((steps) => expect(steps.reduce((n, st) => n + st.min, 0), id).toBe(45));
      expect(page.plan.some((line) => /^Söögipaus/.test(line)), id).toBe(true);
      // strings and lists of strings only: a stored sheet has no nested arrays
      Object.values(page).forEach((v) => expect(typeof v === 'string' || (Array.isArray(v) && v.every((x) => typeof x === 'string')), id).toBe(true));
    }));
    // the lessons of 20.12.2026 have a detailed run: every step says where it is and (but the movement) what to say in Estonian
    KIDS_PROGRAMS.forEach((program) => program.lessons.forEach((lesson, i) => {
      if (!lesson.run) return;
      const id = `${program.id}-${String(i + 1).padStart(3, '0')}`;
      [lesson.run.part1, lesson.run.part2].forEach((steps) => {
        expect(steps.reduce((n, st) => n + st.min, 0), id).toBe(45);
        steps.forEach((st) => {
          expect(st.where, `${id} ${st.name}`).toBeTruthy();
          expect(st.say?.length, `${id} ${st.name}`).toBeGreaterThan(0);
          st.say.forEach(([et, ru]) => expect(typeof et === 'string' && typeof ru === 'string', `${id} ${st.name}`).toBe(true));
        });
      });
      // a „leht N · lk N · ülesanne N” place exists on that sheet: the task number is not past the sheet's last task
      const sheets = moduleSheets(KIDS_MODULES.find((m) => m.MODULE.id === `${program.id}-module-01`))[id];
      const docs = [sheets.discover, sheets.practice, sheets.transfer];
      [...lesson.run.part1, ...lesson.run.part2].forEach((st) => [...st.where.matchAll(/leht (\d) · lk \d · ülesanne ([\d, ]+)/g)].forEach(([, sheet, tasks]) => {
        const numbered = docs[Number(sheet) - 1].blocks.filter((b) => !['text', 'vocab', 'notice', 'phrasebank', 'boardgame'].includes(b.type)).length;
        tasks.split(/,\s*/).forEach((t) => expect(Number(t), `${id} ${st.name}: leht ${sheet} ülesanne ${t}`).toBeLessThanOrEqual(numbered));
      }));
    }));
  });

  it('speaking club 10–12: sheet 1 = lesson 1, sheet 2 = lesson 2, sheet 3 = cards (owner 2026-11-28)', () => {
    const mod = KIDS_MODULES.find((m) => m.MODULE.id === 'k11-module-01');
    Object.entries(moduleSheets(mod)).forEach(([lessonId, { discover, practice, transfer }]) => {
      expect([discover, practice, transfer].map((d) => d.meta.displayLabel)).toEqual(['1. osa · 45 min', '2. osa · 45 min', '3. Kaardid · prindi enne tundi']);
      const types = (doc) => doc.blocks.map((b) => b.type);
      // the teacher sheet (meta.teacherPage, not printed with the pupils' sheets): both parts add up to 45
      planParts(discover.meta.teacherPage.plan).forEach((steps) => expect(steps.reduce((a, s) => a + s.min, 0), lessonId).toBe(45));
      // the sheet opens with the words: the lesson's words and the harder words side by side
      // (a lesson may open with a story told in pictures first: `pictureStory`, k11-006)
      expect(discover.blocks.filter((b) => !/_p_pstory\d*$/.test(b.id)).slice(0, 2).map((b) => b.id.replace(/^k11_\d+_/, '')), lessonId).toEqual(['p_words', 'p_words2']);
      // the cards to cut: questions, word cards (12 words), harder words, pair cards and role cards
      expect(types(transfer), lessonId).toEqual(expect.arrayContaining(['profiles', 'rolecards']));
      const words = transfer.blocks.find((b) => b.id.endsWith('_d_words'));
      expect(words.data.people.length + (transfer.blocks.find((b) => b.id.endsWith('_d_more'))?.data.people.length || 0), lessonId).toBe(12);
      expect(words.data.people.filter((p) => p.img?.src).length, `${lessonId} pictures`).toBeGreaterThanOrEqual(6);
      expect(transfer.blocks.find((b) => b.id.endsWith('_d_questions')).data.people.length, lessonId).toBe(8);
      expect(transfer.blocks.find((b) => b.id.endsWith('_d_hard')).data.people.length, lessonId).toBe(8);
      expect(transfer.blocks.some((b) => b.id.endsWith('_d_pair') && b.type === 'rolecards'), lessonId).toBe(true);
      // lesson 1: words, phrases with the sentence frames, pair work, dialogue
      expect(types(discover), lessonId).toEqual(expect.arrayContaining(['vocab', 'notice', 'table', 'dialogue']));
      expect(JSON.stringify(discover.blocks.find((b) => b.id.endsWith('_p_focus')).data), lessonId).toContain('Lauseehitaja');
      // lesson 2: the snack, „Leia keegi”, the minute talk, „Ma oskan”
      expect(practice.blocks[0].type, lessonId).toBe('phrasebank');
      expect(types(practice), lessonId).toEqual(expect.arrayContaining(['table', 'planning', 'selfcheck']));
      // page 2 of part 1 is never the dialogue alone: the comic, or two short written tasks read aloud
      expect(types(discover).includes('comic') || (types(discover).includes('gaps') && types(discover).includes('wordorder')), lessonId).toBe(true);
      [discover, practice, transfer].forEach((doc) => expect(doc.free || [], lessonId).toEqual([]));
    });
  });

  it('real illustrations (owner 2026-12-20): every „ill:” picture of a lesson has its brief and its file (WebP ≤ 150 KB)', () => {
    const used = new Set(JSON.stringify(KIDS_PROGRAMS).match(/ill:[\w-]+/g).map((x) => x.slice(4)));
    used.forEach((id) => expect(KIDS_ILLUSTRATIONS[id], `brief ${id}`).toBeDefined());
    Object.entries(KIDS_ILLUSTRATIONS).forEach(([id, brief]) => {
      const file = `public${illSrc(id)}`;
      expect(fs.existsSync(file), file).toBe(true);
      expect(fs.statSync(file).size, file).toBeLessThanOrEqual(150 * 1024);
      ['lesson', 'scene', 'learningJob', 'alt'].forEach((key) => expect(brief[key], `${id} ${key}`).toBeTruthy());
      expect(used.has(id), `${id} is not used by any lesson`).toBe(true);
    });
  });
});
