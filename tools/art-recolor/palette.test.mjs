import test from 'node:test';
import assert from 'node:assert/strict';
import { VARIANTS, limeGate, recolorHex, recolorPixels, recolorSvgText } from './palette.mjs';

for (const variant of Object.values(VARIANTS)) {
  test(`variant ${variant.key}: the two canonical limes become the two blues exactly`, () => {
    assert.equal(recolorHex('#C9F03D', variant), variant.accent);
    assert.equal(recolorHex('#e8f9b0', variant), variant.blob);
  });

  test(`variant ${variant.key}: black, white and greys are not touched`, () => {
    for (const hex of ['#000', '#1E1E1E', '#444', '#555', '#D9D9D9', '#FFF', '#FFFFFF']) assert.equal(recolorHex(hex, variant), null, hex);
  });

  test(`variant ${variant.key}: other hues are not touched`, () => {
    for (const hex of ['#C0392B', '#F4B400', '#2F7D4C', '#175CD3', '#A8DCFA', '#F2C9A5']) assert.equal(recolorHex(hex, variant), null, hex);
  });

  test(`variant ${variant.key}: the pixel maths gives the same colours as the SVG table, and is stable on a second run`, () => {
    const px = Buffer.from([0xC9, 0xF0, 0x3D, 255, 0xE8, 0xF9, 0xB0, 128, 0x1E, 0x1E, 0x1E, 255, 255, 255, 255, 0]);
    const stats = recolorPixels(px, 4, variant);
    const hex = (i) => '#' + px.subarray(i, i + 3).toString('hex').toUpperCase();
    assert.equal(hex(0), variant.accent);
    assert.equal(hex(4), variant.blob);
    assert.equal(hex(8), '#1E1E1E');
    assert.deepEqual([px[3], px[7], px[11], px[15]], [255, 128, 255, 0], 'alpha kept');
    assert.equal(stats.lime, 2);
    const again = Buffer.from(px);
    assert.equal(recolorPixels(again, 4, variant).lime, 0, 'nothing lime is left');
    assert.deepEqual(again, px);
  });

  test(`variant ${variant.key}: an anti-aliased edge stays a smooth ramp`, () => {
    // accent → black in 8 steps: every step must be darker than the one before, with no jump
    const steps = 8, px = Buffer.alloc((steps + 1) * 3);
    for (let i = 0; i <= steps; i += 1) [0xC9, 0xF0, 0x3D].forEach((c, k) => { px[i * 3 + k] = Math.round(c * (1 - i / steps)); });
    recolorPixels(px, 3, variant);
    for (let i = 1; i <= steps; i += 1) for (let k = 0; k < 3; k += 1) {
      assert.ok(px[i * 3 + k] <= px[(i - 1) * 3 + k], `channel ${k} step ${i}`);
      assert.ok(px[(i - 1) * 3 + k] - px[i * 3 + k] <= 255 / steps + 2, `no jump at step ${i}`);
    }
    assert.deepEqual([...px.subarray(steps * 3)], [0, 0, 0]);
  });
}

test('lime gate: lime family in, yellow and green out', () => {
  assert.equal(limeGate(73), 1);
  assert.equal(limeGate(85), 1);
  assert.equal(limeGate(45), 0);
  assert.equal(limeGate(140), 0);
  assert.equal(limeGate(210), 0);
});

test('SVG: only lime values change, case and 3-digit forms kept apart', () => {
  const svg = '<svg><path fill="#e8f9b0"/><path fill="#C9F03D" stroke="#1E1E1E"/><rect fill="#fff"/><g style="fill:#B7E33B"/></svg>';
  const { text, replaced } = recolorSvgText(svg, VARIANTS.A);
  assert.match(text, /fill="#DCE9FF"/);
  assert.match(text, /fill="#175CD3" stroke="#1E1E1E"/);
  assert.match(text, /fill="#fff"/);
  assert.doesNotMatch(text, /B7E33B/i);
  assert.deepEqual(Object.keys(replaced).sort(), ['#B7E33B', '#C9F03D', '#E8F9B0']);
  assert.equal(recolorSvgText(text, VARIANTS.A).text, text, 'second run changes nothing');
});
