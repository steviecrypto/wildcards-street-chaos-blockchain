import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { SCHOOL_THUG_BOOK_SWING_V6 } from '../../src/config/regularFoeMovesV6.js';

const atlas = JSON.parse(fs.readFileSync('assets/sprites/school_thug_regular_v6.json', 'utf8'));

describe('regular school foe V6', () => {
  it('contains 24 isolated uniform frames', () => {
    const frames = Object.values(atlas.frames).map(({ frame }) => frame);
    expect(frames).toHaveLength(24);
    expect(new Set(frames.map(({ x, y }) => `${x},${y}`)).size).toBe(24);
    expect(frames.every(({ w, h }) => w === 320 && h === 320)).toBe(true);
  });

  it('places the book hit inside the attack duration', () => {
    expect(SCHOOL_THUG_BOOK_SWING_V6.activeAtMs).toBeGreaterThan(0);
    expect(SCHOOL_THUG_BOOK_SWING_V6.activeAtMs).toBeLessThan(SCHOOL_THUG_BOOK_SWING_V6.totalMs);
    expect(SCHOOL_THUG_BOOK_SWING_V6.cooldownMs).toBeGreaterThan(SCHOOL_THUG_BOOK_SWING_V6.totalMs);
  });
});
