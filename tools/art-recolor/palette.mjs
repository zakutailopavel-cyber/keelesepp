// The colour maths of the lime → blue recolour. Pure functions, no I/O (tested in palette.test.mjs).
//
// The lesson art has four inks (docs/TEXTBOOK_ART_BIBLE.md §2): black line, white paper, light grey, and ONE accent with
// its pale blob. Every pixel of a picture is a mixture of those. A lime-ish pixel is read as
//     pixel = shade × mix(white → accent, tint)
// `tint` says how much accent is in it (0 = white, ~0.41 = the pale blob, 1 = the full accent) and `shade` how much black
// line is mixed in (1 = none). The pixel is then rebuilt with the same `tint` and `shade` on the blue ramp
//     white → blue blob → blue accent
// so anti-aliased edges (accent↔black, accent↔white, blob↔white) stay as smooth as they were. Black, white and grey have
// no hue: they come out byte-identical. Other hues (a red, a skin tone) are outside the lime gate and are not touched.

export const LIME = Object.freeze({ accent: '#C9F03D', blob: '#E8F9B0' });

export const VARIANTS = Object.freeze({
  // A „насыщенный”: the site's own info blue (--info-text in crm-v2/src/styles/index.css)
  A: Object.freeze({ key: 'A', label: 'A · насыщенный', accent: '#175CD3', blob: '#DCE9FF' }),
  // B „спокойный”: a lighter blue of the same family; black inner lines stay easy to see on it
  B: Object.freeze({ key: 'B', label: 'B · спокойный', accent: '#5B93EE', blob: '#E4EEFF' }),
});

// hue gate, degrees: full strength inside [FULL_LO, FULL_HI], fading to nothing at ZERO_LO / ZERO_HI.
// Lime accent = 73°, blob = 74°, Kriksu's scarf = 75°, the b1eksp green = 85°. Yellow (< 50°) and green (> 125°) stay.
const ZERO_LO = 50, FULL_LO = 60, FULL_HI = 100, ZERO_HI = 125;

export function parseHex(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`bad colour: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export const toHex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** How strongly a hue (degrees) belongs to the lime family: 0…1. */
export function limeGate(hue) {
  if (hue <= ZERO_LO || hue >= ZERO_HI) return 0;
  if (hue < FULL_LO) return smooth((hue - ZERO_LO) / (FULL_LO - ZERO_LO));
  if (hue > FULL_HI) return smooth((ZERO_HI - hue) / (ZERO_HI - FULL_HI));
  return 1;
}

function hueOf(r, g, b, max, chroma) {
  let h;
  if (max === r) h = ((g - b) / chroma) % 6;
  else if (max === g) h = (b - r) / chroma + 2;
  else h = (r - g) / chroma + 4;
  return (h * 60 + 360) % 360;
}

/**
 * Builds the recolour function for one blue variant.
 * Returned fn(r, g, b, out) writes the new colour into out[0..2] (floats 0…255) and returns the gate (0 = untouched).
 */
export function makeRecolor(variant) {
  const [ar, ag, ab] = parseHex(LIME.accent);
  const aMax = Math.max(ar, ag, ab) / 255;
  const aMin = Math.min(ar, ag, ab) / 255;
  const aChroma = aMax - aMin;
  const [br, bg, bb] = parseHex(LIME.blob);
  const bMin = Math.min(br, bg, bb) / 255;
  const bAcc = (Math.max(br, bg, bb) / 255 - bMin) / aChroma;
  const blobTint = bAcc / (bAcc + (bMin - bAcc * aMin)); // ≈ 0.41: the lime blob is the accent at 41 % on white

  const accent = parseHex(variant.accent);
  const blob = parseHex(variant.blob);

  return function recolor(r, g, b, out) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = (max - min) / 255;
    if (chroma < 1 / 255) return 0;
    const gate = limeGate(hueOf(r, g, b, max, max - min));
    if (gate === 0) return 0;

    // pixel = white × w + accent(of this pixel's own hue) × acc ; whatever is missing up to 1 is black
    let acc = chroma / aChroma;
    let w = min / 255 - acc * aMin;
    if (w < 0) { // more saturated than the accent itself: no white in it at all
      w = 0;
      acc = max / 255 / aMax;
    }
    const shade = w + acc;
    const tint = shade > 0 ? acc / shade : 0;

    let cr, cg, cb;
    if (tint <= blobTint) {
      const k = tint / blobTint;
      cr = 255 + (blob[0] - 255) * k; cg = 255 + (blob[1] - 255) * k; cb = 255 + (blob[2] - 255) * k;
    } else {
      const k = (tint - blobTint) / (1 - blobTint);
      cr = blob[0] + (accent[0] - blob[0]) * k; cg = blob[1] + (accent[1] - blob[1]) * k; cb = blob[2] + (accent[2] - blob[2]) * k;
    }
    const nr = Math.min(255, cr * shade), ng = Math.min(255, cg * shade), nb = Math.min(255, cb * shade);
    out[0] = r + (nr - r) * gate;
    out[1] = g + (ng - g) * gate;
    out[2] = b + (nb - b) * gate;
    return gate;
  };
}

/** One hex colour → its recoloured hex, or null when the colour is not lime (stays as it is). */
export function recolorHex(hex, variant) {
  const key = toHex(parseHex(hex));
  if (key === LIME.accent) return variant.accent.toUpperCase();
  if (key === LIME.blob) return variant.blob.toUpperCase();
  const out = [0, 0, 0];
  const gate = makeRecolor(variant)(...parseHex(hex), out);
  return gate > 0 ? toHex(out) : null;
}

const HEX_IN_TEXT = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;

/** Recolours every lime hex colour in an SVG text. Returns { text, replaced: { '#OLD': { to, count } } }. */
export function recolorSvgText(svg, variant) {
  const replaced = {};
  const text = svg.replace(HEX_IN_TEXT, (hex) => {
    const to = recolorHex(hex, variant);
    if (!to) return hex;
    const from = toHex(parseHex(hex));
    (replaced[from] ??= { to, count: 0 }).count += 1;
    return to;
  });
  return { text, replaced };
}

/**
 * Recolours a raw pixel buffer in place (channels = 3 or 4; alpha is kept).
 * Returns { lime, other, total }: pixels changed, pixels of another clear colour (left alone), all pixels.
 */
export function recolorPixels(data, channels, variant) {
  const recolor = makeRecolor(variant);
  const out = [0, 0, 0];
  let lime = 0, other = 0;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const gate = recolor(r, g, b, out);
    if (gate > 0) {
      data[i] = Math.round(out[0]); data[i + 1] = Math.round(out[1]); data[i + 2] = Math.round(out[2]);
      if (Math.max(r, g, b) - Math.min(r, g, b) > 24) lime += 1;
    } else if (Math.max(r, g, b) - Math.min(r, g, b) > 48) {
      other += 1;
    }
  }
  return { lime, other, total: data.length / channels };
}
