import { describe, expect, it } from 'vitest';
import { SORTEERIMATA, SORTEERIMATA_RECORDS, SORTEERIMATA_SHEETS } from './index.js';
import { SORTEERIMATA_LEVEL, SORTEERIMATA_PREFIX } from './build.js';
import { validateWorksheetDoc } from '../../../../services/firebase/worksheetDocs.js';
import { learnerSheet } from '../../../worksheet-studio/engine/learnerSheet.js';
import { answerKeyOf } from '../../../worksheet-studio/engine/answerKey.js';
import { BLOCKS, scoreDocument } from '../../../worksheet-studio/engine/registry.js';
import { pointsTotal } from '../../../worksheet-studio/engine/points.js';
import { buildLibraryItems, levelFacets, subjectOfLevel } from '../../../library/libraryModel.js';

const sheet = (lessonId, phase) => SORTEERIMATA_SHEETS.find((s) => s.lessonId === lessonId && s.phase === phase).doc;

describe('Sorteerimata materials', () => {
  it('every material has a stable srt- id, a level in its title and at least one sheet', () => {
    const ids = SORTEERIMATA.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const lesson of SORTEERIMATA) {
      expect(lesson.id.startsWith(SORTEERIMATA_PREFIX)).toBe(true);
      expect(lesson.title).toContain(lesson.level);
      expect(lesson.added).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Object.keys(lesson.sheets).length).toBeGreaterThan(0);
    }
  });

  it('records go to Õppevara → Eesti keel → „Sorteerimata”', () => {
    expect(SORTEERIMATA_RECORDS).toHaveLength(SORTEERIMATA.length);
    for (const record of SORTEERIMATA_RECORDS) {
      expect(record).toMatchObject({ type: 'lesson', subject: 'Eesti keel', level: SORTEERIMATA_LEVEL });
      expect(record.title && record.description).toBeTruthy();
      expect(record).not.toHaveProperty('curriculumId');
      expect(record).not.toHaveProperty('roadmapManaged');
    }
    expect(subjectOfLevel(SORTEERIMATA_LEVEL)).toBe('et');
  });

  it('every sheet is a valid worksheet of known blocks with unique ids', () => {
    const blockIds = [];
    for (const { doc, label, slot } of SORTEERIMATA_SHEETS) {
      expect(validateWorksheetDoc(doc)).toBe(true);
      expect(label).toMatch(/^\d /);
      expect([1, 2, 3]).toContain(slot);
      for (const block of doc.blocks) {
        expect(BLOCKS[block.type], `${block.id}: ${block.type}`).toBeTruthy();
        blockIds.push(block.id);
      }
    }
    expect(new Set(blockIds).size).toBe(blockIds.length);
  });

  it('the learner never receives right answers or the teacher\'s notes', () => {
    for (const { lessonId, phase, doc } of SORTEERIMATA_SHEETS) {
      const copy = JSON.stringify(learnerSheet(doc, { seed: 'test' }));
      expect(copy, `${lessonId}:${phase}`).not.toMatch(/"teacher"|"explain"|"teacherPage"/);
      for (const task of answerKeyOf(doc)) for (const item of task.items) {
        // a gap's right form must not stand in brackets in the copy
        for (const answer of String(item.answer || '').split(/ \/ | · /)) if (answer.trim().length > 2) expect(copy, `${task.id}: ${answer}`).not.toContain(`[${answer.trim()}`);
      }
    }
  });

  it('the A2–B1 test keeps its 50 points and every answer of the paper key', () => {
    const doc = sheet('srt-kontrolltoo-kohakaanded-ma-da', 'discover');
    expect(pointsTotal(doc)).toBe(50);
    const key = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t.items.map((i) => i.answer)]));
    expect(key['srt-kk-1']).toEqual(['poodi / poesse', 'töölt', 'laual', 'külmkappi / külmkapisse', 'maale', 'kotist', 'õues', 'diivanilt', 'Tartust', 'paberile']);
    expect(key['srt-kk-2']).toEqual(['bussipeatusel', 'Pärnust', 'kinno', 'tuppa', 'pangast', 'turul', 'nagisse', 'Helsingist']);
    expect(key['srt-kk-3']).toEqual(['Kus', 'Kuhu', 'Kust', 'Kus', 'Kust', 'Kuhu']);
    expect(key['srt-kk-4']).toEqual(['tõusma', 'nutma', 'ujuda', 'sööma', 'lugeda', 'juhtima', 'koristada', 'magada / magama', 'aitama', 'minna', 'helistada', 'magama']);
    // a right answer scores, the open tasks wait for the teacher
    const { perBlock } = scoreDocument(doc, { 'srt-kk-1:0.0': 'poesse', 'srt-kk-2:0': 0 });
    expect(perBlock['srt-kk-1'].find((r) => r.key === '0.0').ok).toBe(true);
    expect(perBlock['srt-kk-2'][0].ok).toBe(true);
  });

  it('the B1 sheet keeps the paper key, model translations and scoring in the teacher\'s key', () => {
    const doc = sheet('srt-raskemad-kohakaanded-ma-da', 'discover');
    const key = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t]));
    expect(key['srt-rk-1'].items.map((i) => i.answer)).toEqual(['minna', 'kaubamajja / kaubamajasse', 'osta', 'Kaubamajast', 'kesklinna', 'seisma', 'Kino', 'trennist', 'sööma', 'akna', 'sõita', 'koju']);
    expect(key['srt-rk-4'].items.map((i) => i.answer)).toEqual(['ujumas', 'tegemas', 'otsimast', 'ütlemata', 'oodata', 'juua', 'sööma', 'panemata']);
    expect(key['srt-rk-5'].note).toContain('Ta hakkas tehases töötama');
    expect(doc.meta.teacherPage.notes.join(' ')).toContain('Kokku 60 p');
  });

  it('the 5th-grade case lesson keeps the paper key and its plan on the teacher\'s sheet', () => {
    const doc = sheet('srt-kaanded-5kl-emakeel', 'discover');
    const key = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t]));
    const table = key['srt-k5-1'].items.map((i) => i.answer);
    expect(table).toHaveLength(14);
    expect(table[2]).toBe('osastav · keda? mida? · -d, -t, – · jõulupuud · jõulupuid/jõulupuusid');
    expect(table[13]).toBe('kaasaütlev · kellega? millega? · -ga · jõulupuuga · jõulupuudega');
    expect(key['srt-k5-3'].items.map((i) => i.answer)).toEqual(['päikesetõusu', 'lund', 'labidaga', 'lumehange / lumehangesse', 'lumememmega', 'kööki', 'poodi', 'vahukoore', 'Poest', 'bussijuhina', 'jõulupuu', 'kingituseta']);
    expect(key['srt-k5-4'].items.map((i) => i.answer)).toEqual(['kingitustega', 'lumehelvestest', 'päkapikkudeks', 'küünlaid', 'suuskadega', 'jalgu / jalgasid', 'puudele / puile', 'tähtede']);
    expect(sheet('srt-kaanded-5kl-emakeel', 'practice').meta.displayLabel).toMatch(/Õpetajale/);
  });

  it('the 5th-grade syllable and capital-letter sheet keeps the paper key', () => {
    const doc = sheet('srt-silbitamine-algustaht-5kl-emakeel', 'discover');
    const key = Object.fromEntries(answerKeyOf(doc).map((t) => [t.id, t]));
    expect(key['srt-sa5-1'].items.map((i) => i.answer).slice(0, 2)).toEqual(['pä-ka-pikk · 3', 'kin-gi-tus · 3']);
    expect(key['srt-sa5-3'].note).toContain('ilu|saim (mitte i|lu)');
    expect(key['srt-sa5-5'].note).toContain('**K**uressaare');
    expect(key['srt-sa5-6'].items.map((i) => i.answer)).toEqual(['jaanuaris', 'lätlane', 'Kadaka teel', '„Väike prints”', 'vabariigi aastapäeval', 'peaminister']);
  });

  it('Õppevara shows the records under one level „Sorteerimata”', () => {
    const lessons = SORTEERIMATA_RECORDS.map((r) => ({ ...r, worksheetPhases: { discover: { title: 'x', status: 'published', version: 1, publishedVersion: 1 } } }));
    const items = buildLibraryItems(lessons, []);
    expect(items).toHaveLength(SORTEERIMATA.length);
    expect(levelFacets(items).map((f) => f.key)).toEqual([SORTEERIMATA_LEVEL]);
  });
});
