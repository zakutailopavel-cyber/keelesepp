import { describe, expect, it } from 'vitest';
import { byteLevel, envelope, levelAt, liisState, liisView, mouthOpen, nextBlink, reactionFor } from './liisState.js';

describe('Liis: which state for which app event', () => {
  it('nothing happens → idle; her voice plays → speaking', () => {
    expect(liisState({})).toBe('idle');
    expect(liisState({ speaking: true })).toBe('speaking');
  });
  it('the learner holds the mic → listening, even if her last word is still fading', () => {
    expect(liisState({ listening: true, speaking: true })).toBe('listening');
  });
  it('the answer is being judged → thinking', () => {
    expect(liisState({ thinking: true })).toBe('thinking');
    expect(liisState({ thinking: true, reaction: 'correct' })).toBe('thinking');
  });
  it('a verdict → correct / error reaction, shown over her talking', () => {
    expect(reactionFor('ok')).toBe('correct');
    expect(reactionFor('error')).toBe('error');
    expect(reactionFor('unclear')).toBe('error');
    expect(reactionFor(undefined)).toBe(null);
    expect(liisState({ reaction: 'correct', speaking: true })).toBe('correct');
    expect(liisState({ reaction: 'error', speaking: true })).toBe('error');
  });
  it('session over → goodbye (wave); home screen start → hello', () => {
    expect(liisState({ done: true })).toBe('goodbye');
    expect(liisState({ done: true, speaking: true })).toBe('goodbye');
    expect(liisState({ hello: true })).toBe('hello');
    expect(liisState({ hello: true, speaking: true })).toBe('speaking');
  });
});

describe('Liis: the picture for each state', () => {
  it('speaking: talking mouth follows the voice; brows move with it', () => {
    const v = liisView({ speaking: true });
    expect(v).toMatchObject({ state: 'speaking', face: 'talk', liveMouth: true, sign: null, motion: 'live', blink: true });
  });
  it('listening: leans in, slow nods, ring on', () => {
    expect(liisView({ listening: true })).toMatchObject({ face: 'listen', gesture: 'nod-slow', ring: true, liveMouth: false });
  });
  it('thinking: eyes up/side, three dots', () => {
    expect(liisView({ thinking: true })).toMatchObject({ face: 'think', sign: 'dots' });
  });
  it('correct: smile + nod + ✓; error: friendly hmm + tilt, no ✓', () => {
    expect(liisView({ reaction: 'correct' })).toMatchObject({ face: 'smile', gesture: 'nod', sign: 'check' });
    expect(liisView({ reaction: 'error', speaking: true })).toMatchObject({ face: 'hmm', gesture: 'tilt', sign: null });
  });
  it('goodbye: waves; while saying the last line the mouth talks', () => {
    expect(liisView({ done: true })).toMatchObject({ gesture: 'wave', face: 'smile' });
    expect(liisView({ done: true, speaking: true })).toMatchObject({ gesture: 'wave', face: 'talk', liveMouth: true });
  });
  it('reduced motion: same faces and signs, but still — no gestures, blinks or flapping mouth', () => {
    for (const input of [{ speaking: true }, { listening: true }, { reaction: 'correct' }, { done: true }, { hello: true }]) {
      const v = liisView(input, { reduced: true });
      expect(v.motion).toBe('still');
      expect(v.gesture).toBe(null);
      expect(v.blink).toBe(false);
      expect(v.liveMouth).toBe(false);
    }
    expect(liisView({ reaction: 'correct' }, { reduced: true }).sign).toBe('check');
    expect(liisView({ thinking: true }, { reduced: true }).sign).toBe('dots');
    expect(liisView({ speaking: true }, { reduced: true }).face).toBe('talk');
  });
});

describe('Liis: voice level → mouth', () => {
  it('four steps with a noise gate; no meter → null (generic rhythm)', () => {
    expect(mouthOpen(0.02)).toBe(0);
    expect(mouthOpen(0.2)).toBe(0.4);
    expect(mouthOpen(0.5)).toBe(0.7);
    expect(mouthOpen(0.9)).toBe(1);
    expect(mouthOpen(null)).toBe(null);
  });
  it('envelope: RMS per 1/30 s, loud part ≈ 1, silence 0', () => {
    const sr = 300; // 10 samples per frame at 30 fps
    const samples = new Float32Array(60);
    for (let i = 20; i < 50; i += 1) samples[i] = i % 2 ? 0.5 : -0.5;
    const env = envelope(samples, sr);
    expect(env).toHaveLength(6);
    expect(env[0]).toBe(0);
    expect(env[3]).toBe(1);
    expect(levelAt(env, 0.1)).toBe(1);
    expect(levelAt(env, 5)).toBe(0);
    expect(levelAt([], 0.1)).toBe(null);
    expect(envelope(new Float32Array(30), sr)).toEqual([0, 0, 0]);
  });
  it('mic bytes (128 = silence) → 0..1', () => {
    expect(byteLevel(new Uint8Array(64).fill(128))).toBe(0);
    expect(byteLevel(Uint8Array.from({ length: 64 }, (_, i) => (i % 2 ? 160 : 96)))).toBe(1);
  });
  it('blinks every 2.5–6 s, sometimes double', () => {
    expect(nextBlink(() => 0)).toEqual({ delay: 2500, double: true });
    expect(nextBlink(() => 0.999)).toEqual({ delay: 5997, double: false });
  });
});
