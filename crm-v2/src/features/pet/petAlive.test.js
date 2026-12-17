import { describe, expect, it } from 'vitest';
import { petSvg } from './petArt.js';

describe('„Elav lemmik”: every species and mood has one face group that can turn', () => {
  it('wraps the face once, in all moods and conditions', () => {
    for (const kind of ['siil', 'rebane', 'kakk', 'draakon']) for (const mood of ['happy', 'calm', 'proud', 'sleep', 'sad']) for (const c of [2, 7, 9]) {
      const svg = petSvg(kind, mood, 2, {}, c);
      expect((svg.match(/<g class="pet-face">/g) || []).length).toBe(1);
    }
  });
});
