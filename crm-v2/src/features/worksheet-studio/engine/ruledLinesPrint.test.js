import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { describe, expect, it } from 'vitest';

// Printed ruled writing lines (2026-12-21): Chromium's PDF turns a repeating gradient with see-through stops into a coarse
// ~72 dpi picture and drops every 4th–5th thin line. The paper stops are var(--ws-paper, transparent) and print sets
// --ws-paper: #fff, so the gradient is opaque in print and stays a vector shading (WORKSHEET_STUDIO_V1.md, „Joonitud read”).
const dir = resolve(process.cwd(), 'src/features/worksheet-studio/engine');
const files = ['sheet.css', 'themeRahulik.css', 'v7.css'];

describe('ruled writing lines in print', () => {
  it('draw every printed ruled gradient with opaque paper stops, never bare transparent ones', () => {
    for (const file of files) {
      const css = readFileSync(resolve(dir, file), 'utf8');
      const ruled = css.match(/repeating-linear-gradient\(to bottom,[^;]*/g) || [];
      expect(ruled.length, file).toBeGreaterThan(0);
      for (const g of ruled) expect(g, file).not.toMatch(/gradient\(to bottom, transparent/);
    }
  });

  it('turn the paper stops white in print', () => {
    const css = readFileSync(resolve(dir, 'sheet.css'), 'utf8');
    const print = css.slice(css.indexOf('@page worksheet'));
    expect(print).toMatch(/@media print \{\s*(\/\*[\s\S]*?\*\/\s*)?\.ws-root \{[^}]*--ws-paper: #fff/);
  });

  it('keep the klassika letter lines a real line (the dark stop starts where the paper stop ends)', () => {
    const css = readFileSync(resolve(dir, 'sheet.css'), 'utf8');
    const rule = css.match(/theme-klassika :is\(\.ws-planning, \.ws-guidedletter\) textarea \{[^}]*\}/)[0];
    expect(rule).toMatch(/transparent\) 6\.6mm, #a3adbb 6\.6mm, #a3adbb 7mm/);
  });
});
