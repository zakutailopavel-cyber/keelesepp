import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

// owner 2026-12-04 (phone screenshot): „Kuu võrdlus” looked different from the rest of the site — the page had no
// `page-content` frame, so the content stuck to the screen edge. Every staff page routed through staffPage() keeps it.
const SRC = join(import.meta.dirname, '..');
const OWN_LAYOUT = new Set(['AppShell', 'DeviceCheckPage', 'PayInvoicePage']); // full-screen pages with their own frame
const files = (dir) => readdirSync(dir).flatMap((name) => { const path = join(dir, name); return statSync(path).isDirectory() ? files(path) : [path]; });
const sources = files(join(SRC, 'features')).filter((path) => path.endsWith('.jsx') && !path.endsWith('.test.jsx'));

it('every staff page sits in the site page frame (page-content)', () => {
  const routes = readFileSync(join(SRC, 'app', 'routes.jsx'), 'utf8');
  const pages = [...new Set([...routes.matchAll(/staffPage\(<([A-Za-z]+)/g)].map((match) => match[1]))].filter((name) => !OWN_LAYOUT.has(name));
  const missing = pages.filter((name) => {
    const file = sources.find((path) => new RegExp(`export default function ${name}\\b`).test(readFileSync(path, 'utf8')));
    return file && !readFileSync(file, 'utf8').includes('page-content');
  });
  expect(pages.length).toBeGreaterThan(20);
  expect(missing).toEqual([]);
});
