/* global File */
import { catalogueBlocks } from './catalogue.js';
import { sampleDocument } from '../../features/worksheet-studio/engine/sample.js';

// the page of a scanned worksheet with fields placed on it at x/y (assignment.files, interactiveOverlay)
const PAGE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="1754"><rect width="1240" height="1754" fill="#fff"/><text x="80" y="120" font-size="44">Tööleht: täida lüngad</text><text x="80" y="300" font-size="30">1. Ma elan ______ linnas.</text><text x="80" y="500" font-size="30">2. Kirjuta oma päevast:</text><text x="80" y="1000" font-size="30">3. Vali õige:</text><text x="80" y="1200" font-size="30">4. Märgi:</text></svg>')}`;
export const overlayFiles = () => [{
  name: 'tooleht-1.png', url: PAGE, type: 'image/png',
  interactiveOverlay: { version: 1, elements: [
    { id: 'short', type: 'input', label: 'Lünk 1', x: .36, y: .155, w: .18, h: .025, correctAnswer: 'Tartu' },
    { id: 'essay', type: 'textarea', label: 'Minu päev', x: .07, y: .3, w: .85, h: .22, correctAnswer: '' },
    { id: 'pick', type: 'choice', x: .3, y: .555, w: .22, h: .025, options: ['elan', 'elab', 'elavad'], correctAnswer: 'elan' },
    { id: 'tick', type: 'checkbox', label: 'Olen valmis', x: .22, y: .668, w: .025, h: .018, correctAnswer: 'true' },
    { id: 'word', type: 'word', text: 'linnas', translation: 'в городе', x: .5, y: .155, w: .1, h: .025 },
  ] },
}];

// a v1 structured worksheet (assignment.worksheetData), which still opens in the old player
export const legacyWorksheetData = () => ({ blocks: [
  { id: 'l1', type: 'text', label: 'Sissejuhatus', content: 'Loe tekst läbi.' },
  { id: 'l2', type: 'fill', label: 'Täida lüngad', text: 'Ma [elan] Tartus ja mu sõber [töötab] Tallinnas.' },
  { id: 'l3', type: 'choice', label: 'Vali', questions: [{ q: 'Mis kell?', opts: ['kell 7', 'kell 8'], correct: 0 }] },
  { id: 'l4', type: 'match', label: 'Ühenda', pairs: [{ l: 'hommik', r: 'утро' }, { l: 'õhtu', r: 'вечер' }] },
  { id: 'l5', type: 'writing', label: 'Kirjuta', task: 'Kirjuta oma päevast', lines: 5 },
  { id: 'l6', type: 'order', label: 'Järjesta', sentence: 'Ma elan Tartus' },
  { id: 'l7', type: 'table', label: 'Tabel', headers: ['Üks', 'Kaks', 'Kolm', 'Neli'], rows: 2 },
  { id: 'l8', type: 'dialogue', label: 'Dialoog', lines: [{ speaker: 'Mari', text: 'Tere, [kuidas] läheb?' }] },
  { id: 'l9', type: 'error_correction', label: 'Paranda', sentences: [{ wrong: 'Ma lähen koolis.', correct: 'Ma lähen kooli.' }] },
  { id: 'l10', type: 'translate', label: 'Tõlgi', items: [{ l: 'tere', r: 'привет' }] },
] });

// what a teacher builds by hand: half-width blocks side by side, taller blocks, joined blocks, a theme
export function personalDoc() {
  const all = catalogueBlocks();
  const pick = (type) => all.find((block) => block.type === type);
  const half = (block, span = 6) => ({ ...block, span, width: 'half' });
  return { ...sampleDocument(), id: 'lab-personal', meta: { ...sampleDocument().meta, title: 'Minu õpilase tööleht', theme: 'kids' }, blocks: [
    half(pick('image'), 4), { ...half(pick('text'), 8), tone: 'peach' }, half(pick('gaps')), { ...half(pick('match')), joined: true }, half(pick('truefalse'), 3), half(pick('writing'), 9),
    { ...pick('table'), span: 12 }, { ...pick('choice'), pageBreakBefore: true },
  ] };
}

// the block colour menu (owner bug 2026-12-21): the same text block plain, with a hand-picked background (look.bg),
// with an accent only (heading + left edge), with both, and a task with a background — /sheet-lab.html?set=colours
export function coloursDoc() {
  const all = catalogueBlocks();
  const line = 'Aga kuidas … millised omadused on sinu jaoks kõige olulisemad?';
  const text = (id, look, heading = '') => ({ id, type: 'text', tone: look?.bg || 'white', width: 'full', data: { heading, text: line }, ...(look ? { look } : {}) });
  const task = all.find((block) => block.type === 'gaps');
  return { ...sampleDocument(), id: 'lab-colours', meta: { ...sampleDocument().meta, title: 'Ploki värvid' }, blocks: [
    text('c-plain', null, 'Enne: tavaline tekst'),
    text('c-bg', { bg: 'sky' }, 'Taust: Taevas'),
    text('c-accent', { accent: 'green' }, 'Pealkiri ja raam: Roheline'),
    text('c-both', { bg: 'peach', accent: 'peach' }, 'Taust + pealkiri: Virsik'),
    text('c-frame', { bg: 'green', accent: 'green', frame: 'line' }, 'Taust + raam: Roheline'),
    { ...task, id: 'c-task', tone: 'blue', look: { bg: 'blue' } },
  ] };
}

// a picture block made taller than its picture (owner 2026-12-21): a full-width „orig” picture (1600 × 681) stretched to
// 130 mm with the corner handle (with a callout and a sticker), a framed 41.5 % one with a caption and a bubble, a
// 58.5 % 4:3 one with a ring, and an untouched one beside a text for comparison — the picture fills the block edge to edge (sheet.css .is-tall .ws-figure).
// /sheet-lab.html?set=imagefill
export function imageFillDoc() {
  const img = { src: '/textbook-art/b2/b1b2-043/b1b2-043-kasuta-1.webp', width: 1600, height: 681, focus: { x: 50, y: 35 } };
  const pic = (id, extra = {}, data = {}) => ({ id, type: 'image', tone: 'white', width: 'full', data: { img, aspect: 'orig', caption: '', bubble: '', ...data }, ...extra });
  return { ...sampleDocument(), id: 'lab-imagefill', meta: { ...sampleDocument().meta, title: 'Pilt täidab ploki' }, blocks: [
    pic('f-tall', { minHeightMm: 130, marks: [{ id: 'm1', kind: 'note', color: 'navy', x: 62, y: 8, w: 24, text: 'Mull jääb paigale' }, { id: 'm2', kind: 'sticker', color: 'navy', x: 6, y: 6, size: 12, emoji: '⭐' }] }),
    // free widths dragged with the edge handle (layout.js widthPct): 41.5 % + 58.5 % of the row
    pic('f-frame', { width: 'half', widthPct: 41.5, span: 5, minHeightMm: 95.5, look: { frame: 'line' } }, { caption: 'Raamiga pilt ja allkiri', bubble: 'Tere!' }),
    pic('f-half', { width: 'half', widthPct: 58.5, span: 7, minHeightMm: 95.5, marks: [{ id: 'm3', kind: 'circle', color: 'red', x: 38, y: 30, w: 26, h: 24 }] }, { aspect: '4:3', img: { ...img, focus: { x: 30, y: 40 } } }),
    pic('f-auto', { width: 'half' }),
    { id: 'f-text', type: 'text', tone: 'white', width: 'half', data: { heading: 'Võrdluseks', text: 'Vasakul pilt ilma lisakõrguseta: see jääb täpselt nagu enne.' } },
  ] };
}

// „Eemalda valged ääred” (owner 2026-12-22): an AI-like picture with white bands above and below (1600×681, 85 px on top,
// 65 px at the bottom) before and after the upload intake (engine/image.js prepareImageFile → imageMargins.js), and a
// textbook drawing before and after the teacher's own click (findImageMargins + editImage). ?set=valged-aared
export async function whiteBandsDoc() {
  const { prepareImageFile, findImageMargins, editImage } = await import('../../features/worksheet-studio/engine/image.js');
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 681;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1600, 681);
  ctx.save();
  ctx.translate(0, 85);
  const sky = ctx.createLinearGradient(0, 0, 0, 531);
  sky.addColorStop(0, '#6fa8dc');
  sky.addColorStop(1, '#d9ecf7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1600, 531);
  ctx.fillStyle = '#ffd966';
  ctx.beginPath(); ctx.arc(1320, 120, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6aa84f';
  ctx.beginPath(); ctx.moveTo(0, 380); ctx.quadraticCurveTo(400, 260, 800, 360); ctx.quadraticCurveTo(1200, 450, 1600, 330); ctx.lineTo(1600, 531); ctx.lineTo(0, 531); ctx.fill();
  ctx.fillStyle = '#38761d';
  ctx.fillRect(0, 470, 1600, 61);
  ctx.fillStyle = '#cc4125';
  ctx.fillRect(560, 300, 220, 160);
  ctx.fillStyle = '#5b0f00';
  ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(670, 210); ctx.lineTo(800, 300); ctx.fill();
  ctx.fillStyle = '#fff2cc';
  ctx.fillRect(600, 340, 50, 50); ctx.fillRect(690, 340, 50, 50);
  ctx.restore();
  const blob = await new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.9); });
  const file = new File([blob], 'ai-pilt.jpg', { type: 'image/jpeg' });
  const before = { src: URL.createObjectURL(file), width: 1600, height: 681 };
  const done = await prepareImageFile(file);
  const after = { src: URL.createObjectURL(done.blob), width: done.width, height: done.height };
  const art = { src: '/textbook-art/b2/b1b2-043/b1b2-043-kasuta-1.webp', width: 1600, height: 1066 };
  const artBands = await findImageMargins(art.src);
  const artFile = artBands ? await editImage(art.src, { crop: artBands.rect }) : null;
  const artDone = artFile ? await prepareImageFile(artFile) : null;
  const artAfter = artDone ? { src: URL.createObjectURL(artDone.blob), width: artDone.width, height: artDone.height } : art;
  const pic = (id, img, caption) => ({ id, type: 'image', tone: 'white', width: 'half', data: { img: { ...img, focus: { x: 50, y: 50 } }, aspect: 'orig', caption, bubble: '' } });
  const t = done.trimmed || {};
  return { ...sampleDocument(), id: 'lab-valged-aared', meta: { ...sampleDocument().meta, title: 'Valged ääred' }, blocks: [
    pic('b-before', before, 'Enne: fail 1600 × 681, valged ribad üleval ja all'),
    pic('b-after', after, `Pärast üleslaadimist: ${after.width} × ${after.height} (lõigatud ${t.top || 0} / ${t.bottom || 0} px)`),
    pic('a-before', art, 'Joonistus: üleslaadimisel jääb nagu on'),
    pic('a-after', artAfter, artDone ? `„Eemalda valged ääred”: ${artDone.width} × ${artDone.height}` : 'Nuppu ei näidata'),
  ] };
}
