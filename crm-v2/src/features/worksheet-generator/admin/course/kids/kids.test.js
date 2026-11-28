import { describe, expect, it } from 'vitest';
import { buildCourseSheet, moduleSheets } from '../registry.js';
import { KIDS_MODULES, KIDS_PROGRAMS } from './sheets.js';
import { keysProblems } from '../../../../worksheet-studio/didactics/gates.js';
import { validateWorksheetDoc } from '../../../../../services/firebase/worksheetDocs.js';
import { BLOCKS, scoreDocument } from '../../../../worksheet-studio/engine/registry.js';
import { COLORING_PICTURES } from '../../../../worksheet-studio/engine/blocks/kidsPictures.js';
import { coloringKey } from '../../../../worksheet-studio/engine/blocks/kids.jsx';
import fs from 'node:fs';

describe('children’s courses 5–6, 6–7, 8–9 and the speaking club 10–12', () => {
  it('three courses of 12 lessons, each with three sheets', () => {
    expect(KIDS_PROGRAMS.map((p) => p.lessons.length)).toEqual([12, 12, 12, 20]);
    KIDS_MODULES.forEach((mod) => {
      expect(Object.keys(mod.LESSONS)).toHaveLength(mod.MODULE.id.startsWith('k11') ? 20 : 12);
      Object.values(mod.LESSONS).forEach((lesson) => ['discover', 'practice', 'transfer'].forEach((p) => expect(lesson[p].length, `${lesson.title} ${p}`).toBeGreaterThanOrEqual(3)));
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
        [discover, practice].forEach((doc) => {
          const plan = doc.blocks[0];
          expect(plan.type, lessonId).toBe('notice');
          const minutes = plan.data.lines.match(/— (\d+) мин/g).map((m) => Number(m.match(/\d+/)[0]));
          expect(minutes.reduce((a, b) => a + b, 0), lessonId).toBe(45);
          expect(minutes.every((m) => m >= 4), `${lessonId} a step under 4 minutes`).toBe(true);
        });
        expect(discover.blocks[0].data.lines.match(/Игра/g).length, lessonId).toBe(2);
        // part 2 always colours and writes; the home sheet has the parents' note first
        expect(practice.blocks.map((b) => b.type), lessonId).toEqual(expect.arrayContaining(['coloring', 'tracing']));
        expect(practice.blocks.find((b) => b.type === 'tracing').data.rows.length, lessonId).toBeLessThanOrEqual(3);
        expect(transfer.blocks[0].data.heading, lessonId).toMatch(/Vanemale/);
      });
    });
  });

  it('speaking club 10–12: sheet 1 = lesson 1, sheet 2 = lesson 2, sheet 3 = cards (owner 2026-11-28)', () => {
    const mod = KIDS_MODULES.find((m) => m.MODULE.id === 'k11-module-01');
    Object.entries(moduleSheets(mod)).forEach(([lessonId, { discover, practice, transfer }]) => {
      expect([discover, practice, transfer].map((d) => d.meta.displayLabel)).toEqual(['1. osa · 45 min', '2. osa · 45 min', '3. Kaardid · prindi enne tundi']);
      const types = (doc) => doc.blocks.map((b) => b.type);
      // each lesson sheet opens with the teacher's plan, and its minutes add up to 45
      [discover, practice].forEach((doc) => {
        const plan = doc.blocks[0];
        expect(plan.type, lessonId).toBe('notice');
        const minutes = JSON.stringify(plan.data).match(/— (\d+) мин/g).map((m) => Number(m.match(/\d+/)[0]));
        expect(minutes.reduce((a, b) => a + b, 0), lessonId).toBe(45);
      });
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
      expect(practice.blocks[1].type, lessonId).toBe('phrasebank');
      expect(types(practice), lessonId).toEqual(expect.arrayContaining(['table', 'planning', 'selfcheck']));
      // page 2 of part 1 is never the dialogue alone: the comic, or two short written tasks read aloud
      expect(types(discover).includes('comic') || (types(discover).includes('gaps') && types(discover).includes('wordorder')), lessonId).toBe(true);
      [discover, practice, transfer].forEach((doc) => expect(doc.free || [], lessonId).toEqual([]));
    });
  });
});
