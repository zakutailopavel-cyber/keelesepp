#!/usr/bin/env node
// Recolours the lime accent of the lesson art to blue: SVG by colour value, WebP / PNG pixel by pixel.
// Colour maths: palette.mjs. Usage and safety notes: README.md.
//
//   node recolor.mjs --dry-run                         list + count, writes nothing
//   node recolor.mjs --sample 12 --out <dir>           „было / A / B” files + grid PNG in <dir>, repo untouched
//   node recolor.mjs --write --variant A               recolour in place (stage 2, only after the owner's OK)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VARIANTS, recolorPixels, recolorSvgText } from './palette.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const DEFAULT_ROOTS = ['crm-v2/public/kids-art', 'crm-v2/public/textbook-art'];
const RASTER = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const LIME_SHARE_MIN = 0.0005; // a raster with less lime than this is left alone (no needless re-encode)
const WEBP_OPTIONS = { quality: 90, effort: 6, smartSubsample: true }; // --quality changes it; the lime files are ≈ q80

function parseArgs(argv) {
  const args = { roots: [], pick: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => { i += 1; if (argv[i] === undefined) fail(`${a} needs a value`); return argv[i]; };
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--write') args.write = true;
    else if (a === '--sample') args.sample = Number(next());
    else if (a === '--out') args.out = path.resolve(next());
    else if (a === '--variant') args.variant = next().toUpperCase();
    else if (a === '--root') args.roots.push(next());
    else if (a === '--only') args.only = next();
    else if (a === '--pick') args.pick.push(...next().split(',').map((s) => s.trim()).filter(Boolean));
    else if (a === '--json') args.json = true;
    else if (a === '--quality') WEBP_OPTIONS.quality = Number(next());
    else if (a === '--help' || a === '-h') args.help = true;
    else fail(`unknown argument: ${a}`);
  }
  return args;
}

function fail(message) { console.error(`recolor: ${message}`); process.exit(2); }

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function listFiles(args) {
  const roots = (args.roots.length ? args.roots : DEFAULT_ROOTS).map((r) => path.resolve(REPO, r));
  const files = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) fail(`no such folder: ${root}`);
    for (const file of walk(root)) {
      const ext = path.extname(file).toLowerCase();
      if (ext !== '.svg' && !RASTER.has(ext)) continue;
      const rel = path.relative(REPO, file);
      if (args.only && !rel.includes(args.only)) continue;
      files.push({ file, rel, ext, kind: ext === '.svg' ? 'svg' : 'raster' });
    }
  }
  return files.sort((a, b) => a.rel.localeCompare(b.rel));
}

let sharpModule;
async function sharp() {
  if (!sharpModule) {
    try { sharpModule = (await import('sharp')).default; } catch {
      fail('the „sharp” package is missing: run `npm install` in tools/art-recolor first');
    }
  }
  return sharpModule;
}

async function readRaster(file) {
  const s = await sharp();
  const { data, info } = await s(file).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  return { data, info };
}

async function encodeRaster({ data, info }, ext) {
  const s = await sharp();
  const img = s(data, { raw: { width: info.width, height: info.height, channels: info.channels } });
  if (ext === '.webp') return img.webp(WEBP_OPTIONS).toBuffer();
  if (ext === '.png') return img.png({ compressionLevel: 9 }).toBuffer();
  return img.jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
}

/** Recolours one file in memory. Returns { changed, buffer, stats }. */
async function recolorFile(entry, variant, { encode = true } = {}) {
  if (entry.kind === 'svg') {
    const source = fs.readFileSync(entry.file, 'utf8');
    const { text, replaced } = recolorSvgText(source, variant);
    return { changed: text !== source, buffer: Buffer.from(text, 'utf8'), stats: { replaced } };
  }
  const raster = await readRaster(entry.file);
  const stats = recolorPixels(raster.data, raster.info.channels, variant);
  const share = stats.lime / stats.total;
  const changed = share >= LIME_SHARE_MIN;
  return { changed, buffer: changed && encode ? await encodeRaster(raster, entry.ext) : null, stats: { ...stats, share }, raster };
}

const groupOf = (rel) => {
  const parts = rel.split(path.sep);
  const i = parts.indexOf('public');
  return parts.slice(i + 1, i + 3).filter((p) => !/\.[a-z]+$/.test(p)).join('/');
};

async function scan(files, variant) {
  const rows = [];
  for (const entry of files) {
    const result = await recolorFile(entry, variant, { encode: false });
    rows.push({ ...entry, group: groupOf(entry.rel), changed: result.changed, stats: result.stats });
  }
  return rows;
}

function printDryRun(rows, args) {
  if (args.json) { console.log(JSON.stringify(rows.map(({ file, ...r }) => r), null, 2)); return; }
  const byGroup = new Map();
  for (const row of rows) {
    const key = `${row.group} ${row.ext}`;
    const g = byGroup.get(key) ?? { total: 0, lime: 0 };
    g.total += 1; if (row.changed) g.lime += 1;
    byGroup.set(key, g);
  }
  console.log('folder / format                 files   with lime');
  for (const [key, g] of [...byGroup].sort()) console.log(`${key.padEnd(30)} ${String(g.total).padStart(5)}   ${String(g.lime).padStart(5)}`);
  const total = rows.length, lime = rows.filter((r) => r.changed).length;
  console.log(`${'TOTAL'.padEnd(30)} ${String(total).padStart(5)}   ${String(lime).padStart(5)}`);

  const svgColours = new Map();
  for (const row of rows) for (const [from, { to, count }] of Object.entries(row.stats.replaced ?? {})) {
    const c = svgColours.get(from) ?? { to, count: 0, files: 0 };
    c.count += count; c.files += 1; svgColours.set(from, c);
  }
  console.log('\nSVG colours that change (variant ' + args.variant + '):');
  for (const [from, c] of [...svgColours].sort((a, b) => b[1].count - a[1].count)) console.log(`  ${from} → ${c.to}   ${c.count} uses in ${c.files} files`);

  const untouched = rows.filter((r) => !r.changed);
  console.log(`\nNo lime found, left alone: ${untouched.length}`);
  for (const r of untouched) console.log(`  ${r.rel}`);
  const mixed = rows.filter((r) => r.kind === 'raster' && r.stats.other / r.stats.total > 0.01);
  console.log(`\nRaster files with another clear colour on > 1 % of the picture (that colour is NOT touched; look at them by eye): ${mixed.length}`);
  for (const r of mixed) console.log(`  ${r.rel}   lime ${(r.stats.share * 100).toFixed(1)} %, other ${(r.stats.other / r.stats.total * 100).toFixed(1)} %`);
}

// ── sample ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** N files spread evenly over the groups (deterministic), SVG and raster both present. */
function pickSample(files, n, pick) {
  if (pick.length) {
    return pick.map((p) => files.find((f) => f.rel.endsWith(p)) ?? fail(`--pick: nothing ends with „${p}”`));
  }
  const groups = new Map();
  for (const f of files) { const g = groupOf(f.rel) + f.ext; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(f); }
  const lists = [...groups.values()];
  const picked = [];
  for (let round = 0; picked.length < Math.min(n, files.length); round += 1) {
    for (const list of lists) {
      if (picked.length >= n) break;
      const index = Math.floor(((round * 2 + 1) / (2 * Math.ceil(n / lists.length) + 1)) * list.length);
      const candidate = list[Math.min(index, list.length - 1)];
      if (!picked.includes(candidate)) picked.push(candidate);
    }
    if (round > 50) break;
  }
  return picked;
}

const CELL_W = 460, CELL_H = 330, LABEL_W = 250, HEAD_H = 56, PAD = 10;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function cell(buffer, { width = CELL_W, height = CELL_H, kernel = 'lanczos3' } = {}) {
  const s = await sharp();
  return s(buffer, { density: 192 }).flatten({ background: '#ffffff' })
    .resize(width - PAD * 2, height - PAD * 2, { fit: 'contain', background: '#ffffff', kernel })
    .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: '#ffffff' }).png().toBuffer();
}

async function composeGrid(rows, columns, outFile, title) {
  const s = await sharp();
  const width = LABEL_W + CELL_W * columns.length;
  const height = HEAD_H + CELL_H * rows.length;
  const text = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`,
    `<rect width="${width}" height="${height}" fill="#fff"/>`,
    `<text x="14" y="35" font-family="Helvetica, Arial, sans-serif" font-size="17" font-weight="700" fill="#132238">${esc(title)}</text>`];
  columns.forEach((c, i) => {
    const x = LABEL_W + CELL_W * i;
    text.push(`<text x="${x + 14}" y="35" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#132238">${esc(c.label)}</text>`);
    if (c.swatches) c.swatches.forEach((hex, k) => text.push(`<rect x="${x + CELL_W - 150 + k * 70}" y="14" width="60" height="28" rx="6" fill="${hex}" stroke="#98a2b3"/>`));
  });
  rows.forEach((r, j) => {
    const y = HEAD_H + CELL_H * j;
    text.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#d0d5dd"/>`);
    r.label.forEach((line, k) => text.push(`<text x="14" y="${y + 34 + k * 22}" font-family="Helvetica, Arial, sans-serif" font-size="${k ? 14 : 16}" font-weight="${k ? 400 : 700}" fill="${k ? '#475467' : '#132238'}">${esc(line)}</text>`));
  });
  text.push('</svg>');
  const composite = [{ input: Buffer.from(text.join('')), top: 0, left: 0 }];
  rows.forEach((r, j) => r.cells.forEach((input, i) => composite.push({ input, top: HEAD_H + CELL_H * j, left: LABEL_W + CELL_W * i })));
  await s({ create: { width, height, channels: 3, background: '#ffffff' } }).composite(composite).png().toFile(outFile);
}

/** The 150×108 px window of a picture with the most lime-next-to-black edge: where a bad recolour would show first. */
function busiestEdgeWindow({ data, info }, winW = 150, winH = 108) {
  const { width, height, channels } = info;
  const B = 6, cols = Math.ceil(width / B), rowsN = Math.ceil(height / B);
  const score = new Float32Array(cols * rowsN);
  const isLime = (i) => { const r = data[i], g = data[i + 1], b = data[i + 2]; return g > 150 && g - b > 60 && r > b + 30; };
  const isDark = (i) => data[i] < 90 && data[i + 1] < 90 && data[i + 2] < 90;
  for (let y = 0; y < height - 3; y += 1) for (let x = 0; x < width - 3; x += 1) {
    const i = (y * width + x) * channels;
    if (!isLime(i)) continue;
    if (isDark(i + 3 * channels) || isDark(i + 3 * width * channels)) score[Math.floor(y / B) * cols + Math.floor(x / B)] += 1;
  }
  const w = Math.min(cols, Math.round(winW / B)), h = Math.min(rowsN, Math.round(winH / B));
  let best = -1, bx = 0, by = 0;
  for (let y = 0; y + h <= rowsN; y += 1) for (let x = 0; x + w <= cols; x += 1) {
    let sum = 0;
    for (let dy = 0; dy < h; dy += 1) for (let dx = 0; dx < w; dx += 1) sum += score[(y + dy) * cols + x + dx];
    if (sum > best) { best = sum; bx = x; by = y; }
  }
  const left = Math.min(bx * B, Math.max(0, width - winW)), top = Math.min(by * B, Math.max(0, height - winH));
  return { left, top, width: Math.min(winW, width), height: Math.min(winH, height) };
}

async function runSample(files, args) {
  if (!args.out) fail('--sample needs --out <dir>');
  if (args.out.startsWith(path.join(REPO, 'crm-v2'))) fail('--out must be outside crm-v2 (a sample never replaces site files)');
  const s = await sharp();
  const variants = args.variant ? [VARIANTS[args.variant]] : Object.values(VARIANTS);
  const picked = pickSample(files, args.sample, args.pick);
  fs.mkdirSync(path.join(args.out, 'files'), { recursive: true });
  const rows = [], zoomRows = [];
  for (const [index, entry] of picked.entries()) {
    const base = `${String(index + 1).padStart(2, '0')}-${path.basename(entry.rel, entry.ext)}`;
    const original = fs.readFileSync(entry.file);
    fs.writeFileSync(path.join(args.out, 'files', `${base}.was${entry.ext}`), original);
    const cells = [await cell(original)];
    const outputs = [];
    for (const variant of variants) {
      const result = await recolorFile(entry, variant);
      const buffer = result.buffer ?? original;
      fs.writeFileSync(path.join(args.out, 'files', `${base}.${variant.key}${entry.ext}`), buffer);
      cells.push(await cell(buffer));
      outputs.push(buffer);
    }
    const sizes = entry.kind === 'raster' ? `${Math.round(original.length / 1024)} → ${outputs.map((b) => Math.round(b.length / 1024)).join(' / ')} kB` : 'SVG: цвета заменены в тексте';
    rows.push({ label: [`${index + 1}. ${path.basename(entry.rel)}`, groupOf(entry.rel), sizes], cells });
    console.log(`${base}${entry.ext}  ${sizes}`);

    if (entry.kind === 'raster') {
      const win = busiestEdgeWindow(await readRaster(entry.file));
      const crop = async (buffer) => cell(await s(buffer).extract(win).resize(win.width * 3, win.height * 3, { kernel: 'nearest' }).png().toBuffer(), { kernel: 'nearest' });
      zoomRows.push({ label: [`${index + 1}. ${path.basename(entry.rel)}`, `фрагмент ${win.width}×${win.height} px`, `с точки (${win.left}, ${win.top}), ×3`], cells: [await crop(original), ...(await Promise.all(outputs.map(crop)))] });
    }
  }
  const columns = [{ label: 'было (лайм)', swatches: ['#C9F03D', '#E8F9B0'] }, ...variants.map((v) => ({ label: `${v.label}  ${v.accent}`, swatches: [v.accent, v.blob] }))];
  await composeGrid(rows, columns, path.join(args.out, 'sample-grid.png'), 'Проба: синий акцент');
  if (zoomRows.length) await composeGrid(zoomRows, columns, path.join(args.out, 'sample-zoom-edges.png'), 'Края, увеличение ×3');
  console.log(`\nsample of ${picked.length}: ${path.join(args.out, 'sample-grid.png')}`);
}

// ── write ────────────────────────────────────────────────────────────────────────────────────────────────────────

async function runWrite(files, args) {
  if (!args.variant) fail('--write needs --variant A or --variant B (the one the owner chose)');
  const variant = VARIANTS[args.variant];
  let changed = 0, skipped = 0;
  for (const entry of files) {
    const result = await recolorFile(entry, variant);
    if (!result.changed) { skipped += 1; continue; }
    fs.writeFileSync(entry.file, result.buffer);
    changed += 1;
  }
  console.log(`variant ${variant.key} (${variant.accent} / ${variant.blob}): recoloured ${changed}, no lime in ${skipped}, total ${files.length}`);
}

// ── main ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const args = parseArgs(process.argv.slice(2));
const modes = [args.dryRun, args.sample !== undefined, args.write].filter(Boolean).length;
if (args.help || modes !== 1) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 8).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(args.help ? 0 : 2);
}
if (args.variant && !VARIANTS[args.variant]) fail(`unknown variant „${args.variant}”: use ${Object.keys(VARIANTS).join(' or ')}`);
if (args.sample !== undefined && !(args.sample > 0)) fail('--sample needs a number');

const files = listFiles(args);
if (args.dryRun) {
  args.variant ??= 'A';
  printDryRun(await scan(files, VARIANTS[args.variant]), args);
} else if (args.sample !== undefined) {
  await runSample(files, args);
} else {
  await runWrite(files, args);
}
