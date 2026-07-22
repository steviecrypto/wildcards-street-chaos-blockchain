import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const atlas = JSON.parse(fs.readFileSync('assets/sprites/bully_miniboss_v5.json', 'utf8'));

describe('ground-locked Bully V5 atlas', () => {
  it('contains 24 isolated frames', () => {
    expect(Object.keys(atlas.frames)).toHaveLength(24);
  });

  it('uses uniform non-overlapping cells inside the atlas', () => {
    const cells = Object.values(atlas.frames).map(({ frame }) => frame);
    expect(new Set(cells.map(({ x, y }) => `${x},${y}`)).size).toBe(24);
    for (const cell of cells) {
      expect(cell.w).toBe(320);
      expect(cell.h).toBe(320);
      expect(cell.x + cell.w).toBeLessThanOrEqual(atlas.meta.size.w);
      expect(cell.y + cell.h).toBeLessThanOrEqual(atlas.meta.size.h);
    }
  });
});
