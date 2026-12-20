import { describe, expect, it } from 'vitest';
import { MOTTEKAARDID, OPEN_BRANCH, fullBranch, gapBranch } from './mottekaardid.js';
import { SORTEERIMATA, SORTEERIMATA_RECORDS, SORTEERIMATA_SHEETS } from './index.js';
import { learnerSheet } from '../../../worksheet-studio/engine/learnerSheet.js';
import { scoreDocument } from '../../../worksheet-studio/engine/registry.js';
import { mindTree } from '../../../worksheet-studio/engine/blocks/diagramModel.js';

const sheet = (id, phase) => SORTEERIMATA_SHEETS.find((s) => s.lessonId === id && s.phase === phase).doc;
const map = (doc) => doc.blocks.find((b) => b.type === 'diagram');

describe('„Mõttekaardid” in Sorteerimata (owner 2026-12-20)', () => {
  it('30 topics, all in the register, the level in the title', () => {
    expect(MOTTEKAARDID).toHaveLength(30);
    MOTTEKAARDID.forEach((m) => expect(SORTEERIMATA).toContain(m));
    const records = SORTEERIMATA_RECORDS.filter((r) => r.lessonTypeLabel === 'Mõttekaart');
    expect(records).toHaveLength(30);
    records.forEach((r) => expect(r.title).toMatch(new RegExp(`^Mõttekaart · ${r.levelStage} · \\S`)));
    expect(new Set(records.map((r) => r.title)).size).toBe(30);
    const count = (lvl) => records.filter((r) => r.levelStage === lvl).length;
    expect([count('A1'), count('A2'), count('B1'), count('B2')]).toEqual([5, 11, 6, 8]);
    MOTTEKAARDID.forEach((m) => expect(m.id).toMatch(/^srt-mottekaart-(a1|a2|b1|b2)-[a-z0-9-]+$/));
  });

  it('two sheets each: „1 Kaart” and „2 Täida ise”', () => {
    MOTTEKAARDID.forEach((m) => {
      const own = SORTEERIMATA_SHEETS.filter((s) => s.lessonId === m.id);
      expect(own.map((s) => [s.phase, s.label])).toEqual([['discover', '1 Kaart'], ['practice', '2 Täida ise']]);
    });
  });

  it('the full map: a centre and 8–10 branches with ready phrases, no gaps', () => {
    MOTTEKAARDID.forEach((m) => {
      const data = map(sheet(m.id, 'discover')).data;
      const branches = mindTree(data.nodes);
      expect(data.kind).toBe('mind');
      expect(data.center).toBeTruthy();
      expect(branches.length).toBeGreaterThanOrEqual(8);
      expect(branches.length).toBeLessThanOrEqual(10);
      expect(data.nodes).not.toMatch(/[[\]|]/);
    });
  });

  it('the fill-in map: one gap per branch (the word of the full map), every third branch a dotted line; a full key scores all', () => {
    MOTTEKAARDID.forEach((m) => {
      const doc = sheet(m.id, 'practice');
      const block = map(doc);
      const raws = mindTree(block.data.nodes).map((b) => b.raw);
      const full = mindTree(map(sheet(m.id, 'discover')).data.nodes).map((b) => b.raw);
      expect(raws.filter((raw) => raw === OPEN_BRANCH)).toHaveLength(Math.floor(raws.length / 3));
      const answers = {};
      raws.forEach((raw, i) => {
        if (i % 3 === 2) return;
        expect(raw.match(/\[[^\]]+\]/g), raw).toHaveLength(1);
        expect(fullBranch(raw)).toBe(full[i]);
        answers[`${block.id}:n${i}`] = /\[([^\]|]+)/.exec(raw)[1];
      });
      const items = Object.values(scoreDocument({ ...doc, blocks: [block] }, answers).perBlock).flat();
      expect(items).toHaveLength(raws.length - Math.floor(raws.length / 3));
      expect(items.every((item) => item.ok)).toBe(true);
      // the learner's copy hides the words
      const copy = map(learnerSheet(doc, { seed: 't' })).data.nodes;
      Object.values(answers).forEach((word) => expect(copy).not.toContain(`[${word}`));
    });
    expect(gapBranch('Kaua [magada]', 2)).toBe(OPEN_BRANCH);
    expect(OPEN_BRANCH).not.toMatch(/[[\]_*]/);
  });

  it('2–3 questions under the fill-in map, a sentence frame on both sheets', () => {
    MOTTEKAARDID.forEach((m) => {
      const talk = sheet(m.id, 'practice').blocks.find((b) => b.type === 'speaking');
      const lines = talk.data.questions.split('\n');
      expect(lines.length).toBeGreaterThanOrEqual(2);
      expect(lines.length).toBeLessThanOrEqual(3);
      lines.forEach((q) => expect(q).toMatch(/[?.]$/));
      ['discover', 'practice'].forEach((p) => expect(sheet(m.id, p).blocks.find((b) => b.type === 'speaking').data.tipText).toMatch(/…/));
    });
  });

  it('keeps the owner\'s sample map „Koolivaheaeg” as he wrote it', () => {
    const data = map(sheet('srt-mottekaart-a2-koolivaheaeg-lapsed', 'discover')).data;
    expect(data.center).toBe('KOOLIVAHEAEG');
    expect(data.nodes.split('\n')).toEqual(['Kaua magada', 'Sõpradega kohtuda', 'Reisida', 'Sporti teha', 'Filme vaadata', 'Raamatuid lugeda', 'Perega aega veeta', 'Arvutimänge mängida', 'Looduses jalutada', 'Vanaema külastada']);
  });
});
