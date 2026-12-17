// Design 2.0 prototype: the four species in the brand palette (blue / black / white), sample for the owner's OK.
// KeeleSepp pets: vector drawing of the four species, moods and growth stages (animations in pet.css).
// Everything is generated from our own constants; no user text is put into the SVG.
export const SPECIES = {
  siil:    { name: 'Siil', ru: 'ёжик, спокойный и упорный', body: '#2a3470', light: '#5a66a8', belly: '#eef1ff', accent: '#121214' },
  rebane:  { name: 'Rebane', ru: 'лиса, быстрая и любопытная', body: '#3859ff', light: '#8fa2ff', belly: '#eef1ff', accent: '#1b2a8f' },
  kakk:    { name: 'Kakk', ru: 'сова, мудрая и внимательная', body: '#4a4d57', light: '#8a8d98', belly: '#f1f2f5', accent: '#121214' },
  draakon: { name: 'Draakon', ru: 'дракончик, смелый и весёлый', body: '#6f86ff', light: '#b4c1ff', belly: '#eef1ff', accent: '#2a45e0' },
};
export const MOODS = {
  happy: { label: 'Rõõmus', why: 'Сегодня был урок или сдан лист.' },
  calm:  { label: 'Tavaline', why: 'Обычный день: моргает и ждёт ученика.' },
  proud: { label: 'Uhke', why: 'Выполнена цель урока: получен новый предмет.' },
  sleep: { label: 'Magab', why: 'Ученик давно не заходил. Питомец просто спит и проснётся при входе.' },
  sad:   { label: 'Kurb', why: 'Питомец голоден, устал или скучает. Повтор слов, домашка или игра его порадуют.' },
};
export const STAGES = { 1: 'Beebi', 2: 'Noor', 3: 'Täiskasvanu' };
const CONDITION_LABELS = { 1: 'kurnatud', 2: 'näljane', 3: 'üksildane', 4: 'väsinud', 5: 'unine', 6: 'igatseb', 7: 'tavaline', 8: 'rõõmus', 9: 'särav' };
const NORMAL = 7;
const O = 'var(--outline)';
function face(mood, cx, cy, r) {
  const ex = r * 0.38, ey = cy - r * 0.05;
  let eyes, mouth, extra = '';
  if (mood === 'weary') {
    // condition 1: eyes half closed under heavy lids, a small wavy mouth; tired, not ill
    eyes = [-1, 1].map((s) => `<path d="M${cx + s * ex - 7} ${ey} q7 9 14 0 z" fill="${O}"/><path d="M${cx + s * ex - 9} ${ey} h18" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`).join('');
    mouth = `<path d="M${cx - 8} ${cy + r * 0.34} q4 -3 8 0 q4 3 8 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
  } else if (mood === 'happy') { [-1, 1].map((s) => `<path d="M${cx + s * ex - 8} ${ey + 2} q8 -10 16 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`).join('');
    mouth = `<path d="M${cx - 11} ${cy + r * 0.3} q11 13 22 0 z" fill="#1b2a8f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (mood === 'sleep') {
    eyes = [-1, 1].map((s) => `<path d="M${cx + s * ex - 8} ${ey} q8 6 16 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`).join('');
    mouth = `<ellipse cx="${cx}" cy="${cy + r * 0.34}" rx="4" ry="3" fill="${O}"/>`;
    extra = `<text class="zz" x="${cx + r * 0.7}" y="${cy - r * 0.6}" font-family="Nunito, sans-serif" font-weight="900" font-size="20" fill="${O}">z</text><text class="zz z2" x="${cx + r * 0.9}" y="${cy - r * 0.85}" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="${O}">z</text>`;
  } else if (mood === 'sad') {
    eyes = [-1, 1].map((s) => `<g class="eye"><ellipse cx="${cx + s * ex}" cy="${ey + 2}" rx="6" ry="7" fill="${O}"/><circle cx="${cx + s * ex + 2}" cy="${ey - 1}" r="2" fill="#fff"/></g><path d="M${cx + s * ex - s * 10} ${ey - 14} l${s * 16} 5" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
    mouth = `<path d="M${cx - 9} ${cy + r * 0.38} q9 -8 18 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`;
    extra = `<path class="tear" d="M${cx + ex + 4} ${ey + 10} q-4 7 0 10 q4 -3 0 -10z" fill="#8fa2ff" stroke="${O}" stroke-width="1.5"/>`;
  } else {
    const big = mood === 'proud';
    eyes = [-1, 1].map((s) => `<g class="eye"><ellipse cx="${cx + s * ex}" cy="${ey}" rx="${big ? 8 : 7}" ry="${big ? 10 : 9}" fill="${O}"/><circle cx="${cx + s * ex + 2.5}" cy="${ey - 3.5}" r="2.8" fill="#fff"/><circle cx="${cx + s * ex - 2.2}" cy="${ey + 3.2}" r="1.3" fill="#fff" opacity=".85"/></g>`).join('');
    mouth = big
      ? `<path d="M${cx - 12} ${cy + r * 0.27} q12 14 24 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M${cx - 8} ${cy + r * 0.3} q8 7 16 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  const blush = mood === 'sleep' || mood === 'weary' ? '' : [-1, 1].map((s) => `<ellipse cx="${cx + s * r * 0.62}" cy="${cy + r * 0.2}" rx="7" ry="4.5" fill="#9fb0ff" opacity=".55"/>`).join('');
  return eyes + blush + mouth + extra;
}

function item(stage, mood, cx, headTop, bodyY, wearing = {}) {
  let out = '';
  if (stage >= 2 && !wearing.neck) out += `<path d="M${cx - 30} ${bodyY - 34} q30 14 60 0 l-4 12 q-26 12 -52 0 z" fill="#1b2a8f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx + 18} ${bodyY - 26} l10 26 l-12 -2 z" fill="#1b2a8f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  if (stage >= 3 && !wearing.hat) out += `<g><rect x="${cx - 26}" y="${headTop - 16}" width="52" height="8" rx="3" fill="${O}"/><path d="M${cx - 34} ${headTop - 16} l34 -14 l34 14 l-34 12 z" fill="${O}"/><path d="M${cx + 30} ${headTop - 15} v14" stroke="#3859ff" stroke-width="3" stroke-linecap="round"/><circle cx="${cx + 30}" cy="${headTop + 1}" r="4" fill="#3859ff"/></g>`;
  if (mood === 'proud') out += `<g transform="translate(${cx + 40} ${bodyY - 4})"><circle r="12" fill="#3859ff" stroke="${O}" stroke-width="3"/><path d="M0 -6 l1.8 4 4.4 .4 -3.3 3 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -3 4.4 -.4z" fill="#fff"/></g>` +
    ['', 's2', 's3'].map((c, i) => `<path class="spark ${c}" d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" transform="translate(${[cx - 70, cx + 72, cx - 58][i]} ${[headTop + 10, headTop + 30, bodyY + 10][i]})" fill="#3859ff"/>`).join('');
  return out;
}

// Bought outfit (petItems.js), drawn from constants only.
export const BACKGROUNDS = {
  'bg-sky': `<rect x="4" y="4" width="192" height="192" rx="28" fill="#eef1ff"/><g fill="#fff"><ellipse cx="48" cy="44" rx="22" ry="10"/><ellipse cx="64" cy="38" rx="16" ry="10"/><ellipse cx="150" cy="64" rx="20" ry="9"/></g>`,
  'bg-forest': `<rect x="4" y="4" width="192" height="192" rx="28" fill="#eef1ff"/><g fill="#8fa2ff"><path d="M26 150 l18 -46 l18 46z"/><path d="M150 150 l20 -54 l20 54z"/><path d="M168 120 l12 -30 l12 30z"/></g>`,
  'bg-space': `<rect x="4" y="4" width="192" height="192" rx="28" fill="#121214"/><g fill="#c9d2ff"><circle cx="30" cy="34" r="2.5"/><circle cx="168" cy="28" r="2"/><circle cx="150" cy="80" r="2.5"/><circle cx="40" cy="96" r="1.8"/><circle cx="176" cy="132" r="2"/></g><circle cx="160" cy="44" r="12" fill="#b4c1ff"/>`,
};
function accessories(wearing, cx, headY, headR, headTop, faceY, bodyY, bodyRy) {
  let out = '';
  const ex = headR * 0.38;
  const ey = faceY - headR * 0.05;
  if (wearing.glasses === 'round' || wearing.glasses === 'sun') {
    const fill = wearing.glasses === 'sun' ? '#121214' : 'rgba(255,255,255,.25)';
    out += [-1, 1].map((d) => `<circle cx="${cx + d * ex}" cy="${ey}" r="${headR * 0.24}" fill="${fill}" stroke="${O}" stroke-width="3"/>`).join('')
      + `<path d="M${cx - ex + headR * 0.24} ${ey} q${ex - headR * 0.24} -6 ${2 * (ex - headR * 0.24)} 0" fill="none" stroke="${O}" stroke-width="3"/>`;
  }
  const neckY = bodyY - bodyRy + 4;
  if (wearing.neck === 'bow') out += `<g transform="translate(${cx} ${neckY})"><path d="M0 0 l-16 -9 v18z M0 0 l16 -9 v18z" fill="#121214" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle r="5" fill="#121214" stroke="${O}" stroke-width="2.5"/></g>`;
  if (wearing.neck === 'medal') out += `<path d="M${cx - 14} ${neckY - 4} l14 22 l14 -22" fill="none" stroke="#3859ff" stroke-width="5"/><circle cx="${cx}" cy="${neckY + 24}" r="10" fill="#3859ff" stroke="${O}" stroke-width="3"/><path d="M${cx} ${neckY + 19} l1.6 3.4 3.7 .4 -2.8 2.5 .8 3.7 -3.3 -1.9 -3.3 1.9 .8 -3.7 -2.8 -2.5 3.7 -.4z" fill="#fff"/>`;
  if (wearing.hat === 'cap') out += `<path d="M${cx - headR * 0.75} ${headTop + 14} q${headR * 0.75} -${headR * 0.75} ${headR * 1.5} 0 z" fill="#3859ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx + headR * 0.6} ${headTop + 12} h${headR * 0.55}" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`;
  if (wearing.hat === 'crown') out += `<path d="M${cx - 28} ${headTop + 4} l6 -26 l12 14 l10 -20 l10 20 l12 -14 l6 26 z" fill="#3859ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx}" cy="${headTop - 4}" r="4" fill="#121214"/>`;
  if (wearing.hat === 'wizard') out += `<path d="M${cx - 32} ${headTop + 8} l32 -58 l32 58 z" fill="#2a45e0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx - 6}" cy="${headTop - 18}" r="3" fill="#c9d2ff"/><circle cx="${cx + 8}" cy="${headTop - 30}" r="2.4" fill="#c9d2ff"/>`;
  if (wearing.hat === 'santa') out += `<path d="M${cx - headR * 0.8} ${headTop + 16} q${headR * 0.5} -${headR * 0.9} ${headR * 1.25} -${headR * 0.55} q${headR * 0.4} ${headR * 0.2} ${headR * 0.5} ${headR * 0.75} z" fill="#121214" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="${cx - headR * 0.88}" y="${headTop + 8}" width="${headR * 1.76}" height="12" rx="6" fill="#fff" stroke="${O}" stroke-width="3"/><circle cx="${cx + headR * 0.95}" cy="${headTop + 24}" r="8" fill="#fff" stroke="${O}" stroke-width="3"/>`;
  if (wearing.hat === 'nightcap') out += `<path d="M${cx - headR * 0.8} ${headTop + 16} q${headR * 0.3} -${headR * 0.8} ${headR * 1.2} -${headR * 0.7} q${headR * 0.5} ${headR * 0.1} ${headR * 0.9} ${headR * 0.6} q-${headR * 0.5} -${headR * 0.25} -${headR * 0.55} ${headR * 0.1} z" fill="#b4c1ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx + headR * 1.3}" cy="${headTop + 12}" r="7" fill="#c9d2ff" stroke="${O}" stroke-width="3"/>`;
  // condition 8–9 (petCondition.js): a bow tie when nothing is worn on the neck; not sold in the shop
  if (wearing.neck === 'bowtie') out += `<g transform="translate(${cx} ${neckY})"><path d="M0 0 l-15 -8 q-3 8 0 16z M0 0 l15 -8 q3 8 0 16z" fill="#3859ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="-4.5" y="-4.5" width="9" height="9" rx="2.5" fill="#121214"/></g>`;
  if (wearing.hat === 'flower') out += `<g transform="translate(${cx + headR * 0.55} ${headTop + 10})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="6" ry="10" transform="rotate(${a}) translate(0 -9)" fill="#c9d2ff" stroke="${O}" stroke-width="2"/>`).join('')}<circle r="6" fill="#3859ff" stroke="${O}" stroke-width="2"/></g>`;
  return out;
}

// Condition 1–9 (petCondition.js) as layers; 7 draws exactly the usual pet. 1–4 are sad and in need of help, never
// ill or scary: no tears of pain, no blood, no X-eyes — a pale, tired pet that gets better as soon as the learner helps.
const COND_SATURATE = { 1: 0.15, 2: 0.25, 3: 0.35, 4: 0.45, 5: 0.55, 6: 0.7, 8: 1.2, 9: 1.35 };
const COND_PALE = { 1: [0.72, 0.24], 2: [0.82, 0.14], 5: [0.88, 0.09] };
const COND_POSE = {
  1: 'translate(92 196) scale(1.16 .72) translate(-100 -196)', // lies on the floor
  2: 'translate(100 196) scale(.84 1) rotate(-2) translate(-100 -196)', // thin
  3: 'translate(100 196) scale(.84) translate(-164 -196)', // small, alone in the corner
  4: 'rotate(-3 100 196) translate(0 4)', // slumped
  5: 'translate(100 196) scale(1.05 .9) translate(-100 -196)',
  6: 'rotate(-4 100 196)',
  8: 'translate(0 -3)',
  9: 'translate(0 -6)',
};
export function conditionMood(mood, condition) {
  const low = mood === 'calm' || mood === 'sad' || mood === 'sleep';
  if (condition === 1 && low) return 'weary';
  if ((condition === 2 || condition === 3) && low) return 'sad';
  if (condition === 5 && low) return 'sleep';
  if (condition >= 8 && mood === 'calm') return 'happy';
  return mood;
}
function conditionDefs(c, kind) {
  if (c === NORMAL) return '';
  const p = COND_PALE[c];
  const pale = p ? `<feComponentTransfer>${['R', 'G', 'B'].map((ch) => `<feFunc${ch} type="linear" slope="${p[0]}" intercept="${ch === 'B' ? p[1] + 0.02 : p[1]}"/>`).join('')}</feComponentTransfer>` : '';
  const glow = c === 9 ? `<radialGradient id="pglow-${kind}" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#c9d2ff" stop-opacity=".95"/><stop offset=".6" stop-color="#c9d2ff" stop-opacity=".45"/><stop offset="1" stop-color="#c9d2ff" stop-opacity="0"/></radialGradient>` : '';
  return `<filter id="pcond-${c}" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="saturate" values="${COND_SATURATE[c]}"/>${pale}</filter>${glow}`;
}
// ruffled fur / feathers / scales: little zigzags on the head and the sides of the body
function ruffle(s, cx, headTop, headR, bodyY, bodyRx) {
  const zig = (x, y, d) => `<path d="M${x} ${y} l${d * 5} -8 l${d * 3} 7 l${d * 5} -9 l${d * 3} 8" fill="none" stroke="${s.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  return zig(cx - 12, headTop + 6, 1) + zig(cx - headR * 0.9, headTop + headR * 0.55, 1) + zig(cx + headR * 0.9, headTop + headR * 0.55, -1)
    + zig(cx - bodyRx * 0.95, bodyY - 4, 1) + zig(cx + bodyRx * 0.95, bodyY + 2, -1);
}
function conditionFace(c, mood, cx, faceY, headR) {
  let out = '';
  const ex = headR * 0.38, ey = faceY - headR * 0.05;
  if (c === 6 && mood !== 'happy' && mood !== 'proud' && mood !== 'sad') {
    out += `<path class="tear" d="M${cx + ex + 4} ${ey + 10} q-4 7 0 10 q4 -3 0 -10z" fill="#8fa2ff" stroke="${O}" stroke-width="1.5"/>`;
  }
  // tired: dark circles under the eyes and heavy lids
  if ((c === 4 || c === 1) && mood !== 'happy' && mood !== 'proud') {
    out += [-1, 1].map((d) => `<path class="eye-bag" d="M${cx + d * ex - 9} ${ey + 9} q9 7 18 0" fill="none" stroke="#2a3470" stroke-width="3" stroke-linecap="round" opacity=".55"/>`).join('');
    if (c === 4) out += [-1, 1].map((d) => `<path d="M${cx + d * ex - 8} ${ey - 6} q8 -4 16 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  }
  if (c >= 8) out += [-1, 1].map((d) => `<ellipse cx="${cx + d * headR * 0.62}" cy="${faceY + headR * 0.2}" rx="9" ry="5.5" fill="#6f86ff" opacity=".45"/>`).join('');
  return out;
}
// drooping ears / horns (4 and below): each one falls sideways around its base
const droops = (c) => c <= 4;
function droopEar(c, d, x, y, svg) {
  return droops(c) ? `<g class="ear-droop" transform="rotate(${d * 38} ${x} ${y})">${svg}</g>` : svg;
}
// things around the sad pet, drawn in colour (outside the pale filter) so the reason is easy to see
function emptyBowl() {
  return `<g class="pet-bowl"><path d="M154 182 h34 q-2 13 -17 13 q-15 0 -17 -13z" fill="#b4c1ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="171" cy="182" rx="17" ry="4" fill="#eef1ff" stroke="${O}" stroke-width="2"/></g>`;
}
function rumble(cx, bodyY, bodyRx) {
  const x = cx + bodyRx * 0.95, y = bodyY + 6;
  return `<g class="pet-urr"><path d="M${x} ${y - 6} q4 -3 8 0 q4 3 8 0 M${x + 2} ${y + 4} q4 -3 8 0 q4 3 8 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/><text x="${x + 2}" y="${y - 12}" font-family="Nunito, sans-serif" font-weight="900" font-size="17" fill="${O}">urr</text></g>`;
}
function rainCloud(cx, headTop) {
  const y = headTop - 26;
  return `<g class="pet-rain"><g fill="#d5d7de" stroke="${O}" stroke-width="2.5"><ellipse cx="${cx - 14}" cy="${y + 4}" rx="16" ry="11"/><ellipse cx="${cx + 12}" cy="${y + 2}" rx="18" ry="13"/><ellipse cx="${cx}" cy="${y - 6}" rx="15" ry="12"/></g><path d="M${cx - 26} ${y + 10} h50" stroke="#d5d7de" stroke-width="6"/>${[-16, -2, 12].map((dx, i) => `<path d="M${cx + dx} ${y + 20 + (i % 2) * 5} l-3 8" stroke="#3859ff" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`;
}
function sparkles(cx, headTop, bodyY) {
  const at = [[cx - 74, headTop + 6], [cx + 70, headTop + 20], [cx - 64, bodyY + 12], [cx + 76, bodyY - 18], [cx + 4, headTop - 34]];
  return at.map(([x, y], i) => `<path class="spark ${['', 's2', 's3'][i % 3]}" d="M0 -8 L2.2 -2.2 8 0 2.2 2.2 0 8 -2.2 2.2 -8 0 -2.2 -2.2Z" transform="translate(${x} ${y})" fill="#3859ff" stroke="${O}" stroke-width="1"/>`).join('');
}

export function petSvg(kind, mood = 'calm', stage = 2, wearing = {}, condition = NORMAL) {
  const s = SPECIES[kind];
  const c = Number.isInteger(Number(condition)) && condition >= 1 && condition <= 9 ? Number(condition) : NORMAL;
  mood = conditionMood(mood, c);
  // 8–9 wear a bow tie and 9 a crown, unless the learner put on own things
  const worn = { ...wearing, ...(c >= 8 && !wearing.neck ? { neck: 'bowtie' } : {}), ...(c === 9 && !wearing.hat ? { hat: 'crown' } : {}) };
  const cx = 100;
  const headR = { 1: 50, 2: 45, 3: 41 }[stage];
  const bodyRx = { 1: 34, 2: 42, 3: 48 }[stage];
  const bodyRy = { 1: 30, 2: 37, 3: 43 }[stage];
  const bodyY = 196 - bodyRy - 8;
  const headY = bodyY - bodyRy - headR * 0.55;
  const headTop = headY - headR;
  const st = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round"`;
  // growth you can see (owner 2026-10-12): wings, tail, spikes and tufts grow with the stage
  const grow = { 1: 0.55, 2: 1, 3: 1.35 }[stage];
  const fill = `url(#pg-${kind})`;
  let back = '', ears = '', headExtra = '', bodyExtra = '';

  if (kind === 'siil') {
    const n = { 1: 7, 2: 9, 3: 12 }[stage];
    const len = { 1: 1.22, 2: 1.38, 3: 1.5 }[stage];
    back = Array.from({ length: n }, (_, i) => {
      const messy = c === 5 ? (i % 2 ? -0.09 : 0.07) : 0;
      const a = Math.PI * (0.95 + (i / (n - 1)) * 1.1) + messy;
      const x1 = cx + Math.cos(a - 0.12) * headR * 0.95, y1 = headY + Math.sin(a - 0.12) * headR * 0.95;
      const l = droops(c) ? len * 0.9 : c === 5 ? len * (i % 3 === 0 ? 0.9 : i % 3 === 1 ? 1.1 : 1) : len;
      const x2 = cx + Math.cos(a) * headR * l, y2 = headY + Math.sin(a) * headR * l;
      const x3 = cx + Math.cos(a + 0.12) * headR * 0.95, y3 = headY + Math.sin(a + 0.12) * headR * 0.95;
      return `M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}`;
    }).join(' ');
    back = `<path d="${back}" fill="${s.accent}" ${st}/>`;
    headExtra = `<ellipse cx="${cx}" cy="${headY + headR * 0.2}" rx="${headR * 0.72}" ry="${headR * 0.62}" fill="${s.belly}"/><ellipse cx="${cx}" cy="${headY + headR * 0.12}" rx="6" ry="4.5" fill="${O}"/>`;
  }
  if (kind === 'rebane') {
    ears = [-1, 1].map((d) => droopEar(c, d, cx + d * headR * 0.65, headTop + 16, `<path d="M${cx + d * headR * 0.35} ${headTop + 10} L${cx + d * headR * 0.85} ${headTop - 26} L${cx + d * headR * 0.95} ${headTop + 22} Z" fill="${s.body}" ${st}/><path d="M${cx + d * headR * 0.52} ${headTop + 8} L${cx + d * headR * 0.8} ${headTop - 12} L${cx + d * headR * 0.84} ${headTop + 16} Z" fill="${s.belly}"/>`)).join('');
    const t = grow;
    back = `<path class="tail" d="M${cx + bodyRx * 0.7} ${bodyY + 8} q${bodyRx * 1.2 * t} -10 ${bodyRx * 0.9 * t} -${bodyRy * 1.3 * t} q-8 22 -${bodyRx * 0.55 * t} ${bodyRy * 0.95 * t} z" fill="${fill}" ${st}/><path d="M${cx + bodyRx * (0.7 + 0.72 * t)} ${bodyY + 8 - bodyRy * 1.3 * t + bodyRy * 0.25} q-8 12 -16 10 q10 -2 16 -10z" fill="#fff"/>`;
    if (stage >= 3) bodyExtra = `<path d="M${cx - bodyRx * 0.4} ${bodyY - bodyRy * 0.75} q${bodyRx * 0.2} ${bodyRy * 0.5} ${bodyRx * 0.4} ${bodyRy * 0.15} q${bodyRx * 0.2} ${bodyRy * 0.35} ${bodyRx * 0.4} -${bodyRy * 0.15}" fill="#fff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
    headExtra = `<path d="M${cx - headR * 0.95} ${headY + headR * 0.1} q${headR * 0.55} ${headR * 0.75} ${headR * 0.95} ${headR * 0.8} q${headR * 0.4} -${headR * 0.05} ${headR * 0.95} -${headR * 0.8} q-${headR * 0.3} ${headR * 0.25} -${headR * 0.95} ${headR * 0.25} q-${headR * 0.65} 0 -${headR * 0.95} -${headR * 0.25}z" fill="${s.belly}"/><ellipse cx="${cx}" cy="${headY + headR * 0.14}" rx="5.5" ry="4" fill="${O}"/>`;
  }
  if (kind === 'kakk') {
    ears = [-1, 1].map((d) => droopEar(c, d, cx + d * headR * 0.7, headTop + 18, `<path d="M${cx + d * headR * 0.45} ${headTop + 12} L${cx + d * headR * 0.9} ${headTop - 14 * grow} L${cx + d * headR * 0.95} ${headTop + 26} Z" fill="${s.accent}" ${st}/>`)).join('')
      + (stage === 1 ? `<path d="M${cx - 6} ${headTop + 4} q6 -14 4 -2 q4 -12 6 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` : '');
    headExtra = [-1, 1].map((d) => `<circle cx="${cx + d * headR * 0.38}" cy="${headY - headR * 0.05}" r="${headR * 0.33}" fill="${s.belly}" stroke="${s.accent}" stroke-width="3"/>`).join('') +
      `<path d="M${cx - 5} ${headY + headR * 0.14} L${cx + 5} ${headY + headR * 0.14} L${cx} ${headY + headR * 0.3} Z" fill="#3859ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
    bodyExtra = [-1, 1].map((d) => `<path d="M${cx + d * bodyRx * 0.7} ${bodyY - bodyRy * 0.5} q${d * bodyRx * 0.55} ${bodyRy * 0.4} ${d * bodyRx * 0.15} ${bodyRy * 1.05} q${-d * bodyRx * 0.3} -${bodyRy * 0.4} ${-d * bodyRx * 0.15} -${bodyRy * 1.05}z" fill="${s.accent}" ${st}/>`).join('') +
      [0, 1, 2].map((i) => `<path d="M${cx - 12 + i * 12} ${bodyY + 2 + (i % 2) * 8} q6 5 12 0" fill="none" stroke="${s.accent}" stroke-width="2.5" stroke-linecap="round"/>`).join('');
  }
  if (kind === 'draakon') {
    ears = [-1, 1].map((d) => droopEar(c, d, cx + d * headR * 0.5, headTop + 12, `<path d="M${cx + d * headR * 0.4} ${headTop + 8} q${d * 6} -${22 * Math.min(1.2, grow + 0.2)} ${d * 20} -${26 * Math.min(1.2, grow + 0.2)} q${-d * 4} 16 ${d * 2} 30z" fill="#3859ff" ${st}/>`)).join('');
    const w = Math.min(grow, 1.2);
    back = [-1, 1].map((d) => `<path class="wing" d="M${cx + d * bodyRx * 0.55} ${bodyY - bodyRy * 0.55} q${d * bodyRx * 1.1 * w} -${bodyRy * 1.1 * w} ${d * bodyRx * 1.2 * w} -${bodyRy * 0.1 * w} q${-d * bodyRx * 0.4 * w} -${bodyRy * 0.05} ${-d * bodyRx * 0.5 * w} ${bodyRy * 0.35} q${-d * bodyRx * 0.2} -${bodyRy * 0.25} ${-d * bodyRx * 0.7 * w + d * bodyRx * 0.1} -${bodyRy * 0.25}z" fill="${s.accent}" ${st}/>`).join('') +
      `<path class="tail" d="M${cx + bodyRx * 0.8} ${bodyY + bodyRy * 0.5} q${bodyRx * 0.9} 6 ${bodyRx * 1.05} -${bodyRy * 0.45} l6 -2 l-4 8 q-${bodyRx * 0.4} ${bodyRy * 0.55} -${bodyRx * 1.1} ${bodyRy * 0.3}z" fill="${s.body}" ${st}/>`;
    headExtra = `<ellipse cx="${cx}" cy="${headY + headR * 0.28}" rx="${headR * 0.5}" ry="${headR * 0.34}" fill="${s.belly}"/><circle cx="${cx - 7}" cy="${headY + headR * 0.24}" r="2.4" fill="${O}"/><circle cx="${cx + 7}" cy="${headY + headR * 0.24}" r="2.4" fill="${O}"/>`;
  }

  const feet = [-1, 1].map((d) => `<ellipse cx="${cx + d * bodyRx * 0.5}" cy="${bodyY + bodyRy - 2}" rx="${bodyRx * 0.32}" ry="8" fill="${s.accent}" ${st}/>`).join('');
  const faceY = kind === 'kakk' ? headY - headR * 0.02 : headY - headR * 0.04;
  const faceSvg = kind === 'kakk' ? face(mood, cx, faceY, headR * 0.98).replace(/fill="#9fb0ff"/g, 'fill="#9fb0ff" opacity=".35"') : face(mood, cx, faceY, headR);

  const normal = c === NORMAL;
  const condLabel = normal ? '' : `, ${CONDITION_LABELS[c]}`;
  const open = normal ? '' : `<g class="pet-cond" transform="${COND_POSE[c]}"><g filter="url(#pcond-${c})">`;
  // in colour, inside the pose: the rumbling tummy (2) and the rain cloud (3)
  const near = c === 2 ? rumble(cx, bodyY, bodyRx) : c === 3 ? rainCloud(cx, headTop) : '';
  const moodLabel = (MOODS[mood]?.label || 'Väsinud').toLowerCase();
  return `<svg class="pet m-${mood}${normal ? '' : ` c-${c}`}" viewBox="0 0 200 200" role="img" aria-label="${s.name}: ${moodLabel}, ${STAGES[stage].toLowerCase()}${condLabel}" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="pg-${kind}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${s.light}"/><stop offset=".65" stop-color="${s.body}"/><stop offset="1" stop-color="${s.accent}"/></radialGradient>${conditionDefs(c, kind)}</defs>
    ${BACKGROUNDS[wearing.bg] || ''}
    ${c === 9 ? `<circle class="pet-glow" cx="${cx}" cy="${headY + 10}" r="98" fill="url(#pglow-${kind})"/>` : ''}
    <ellipse cx="${cx}" cy="194" rx="${bodyRx + 14}" ry="5" fill="${O}" opacity=".12"/>
    ${open}<g class="jump"><g class="breathe">
      ${back}
      <ellipse cx="${cx}" cy="${bodyY}" rx="${bodyRx}" ry="${bodyRy}" fill="${fill}" ${st}/>
      <ellipse cx="${cx}" cy="${bodyY + bodyRy * 0.12}" rx="${bodyRx * 0.62}" ry="${bodyRy * 0.7}" fill="${s.belly}"/>
      ${bodyExtra}
      ${feet}
      ${ears}
      <circle cx="${cx}" cy="${headY}" r="${headR}" fill="${fill}" ${st}/>
      <ellipse cx="${cx - headR * 0.38}" cy="${headY - headR * 0.5}" rx="${headR * 0.3}" ry="${headR * 0.14}" fill="#fff" opacity=".35" transform="rotate(-28 ${cx - headR * 0.38} ${headY - headR * 0.5})"/>
      ${headExtra}
      ${c === 5 ? ruffle(s, cx, headTop, headR, bodyY, bodyRx) : ''}
      ${faceSvg}${normal ? '' : conditionFace(c, mood, cx, faceY, headR)}
      ${item(stage, mood, cx, headTop, bodyY, worn)}
      ${accessories(worn, cx, headY, headR, headTop, faceY, bodyY, bodyRy)}
    </g></g>${normal ? '' : `</g>${near}</g>`}
    ${c <= 2 ? emptyBowl() : ''}
    ${c === 9 ? sparkles(cx, headTop, bodyY) : ''}
  </svg>`;
}

