// The module header (PLAYBOOK step 1: lesson links + decisions and branches) names real blocks: every block id in the
// header comment of a b2v7 module exists in that module's lessons (V7_LESSONS_LEARNED 29 — 002_p_calc was named, but
// never existed).
import { MODULES } from '../courseModules.b2v7.js';

const SOURCES = import.meta.glob('./module*.js', { query: '?raw', import: 'default', eager: true });

const blockIds = (mod) => new Set(Object.values(mod.LESSONS).flatMap((lesson) => ['discover', 'practice', 'transfer']
  .flatMap((phase) => (lesson[phase]?.blocks || lesson[phase] || []).map((b) => b?.id).filter(Boolean))));

describe('b2v7 module headers name real blocks', () => {
  for (const mod of MODULES) {
    it(mod.MODULE.id, () => {
      const nn = mod.MODULE.id.slice(-2);
      const src = SOURCES[`./module${nn}.js`];
      const header = src.slice(0, src.indexOf('\nimport '));
      const named = [...new Set(header.match(/\b\d{3}_[dpt]_[a-z0-9_]+/g) || [])];
      const have = blockIds(mod);
      expect(named.length).toBeGreaterThan(5);
      expect(named.filter((id) => !have.has(id))).toEqual([]);
    });
  }
});
