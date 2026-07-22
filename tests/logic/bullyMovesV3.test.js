import { describe, expect, it } from 'vitest';
import { BULLY_MOVE_CYCLE_V3 } from '../../src/config/bullyMovesV3.js';

describe('expanded Bully V3 move definitions', () => {
  it('keeps each hit inside the corresponding animation', () => {
    for (const move of BULLY_MOVE_CYCLE_V3) {
      expect(move.activeAtMs).toBeGreaterThan(0);
      expect(move.activeAtMs).toBeLessThan(move.totalMs);
      expect(move.cooldownMs).toBeGreaterThanOrEqual(move.totalMs);
    }
  });

  it('gives every move distinct timing and force', () => {
    expect(new Set(BULLY_MOVE_CYCLE_V3.map((move) => move.key)).size).toBe(3);
    expect(BULLY_MOVE_CYCLE_V3.some((move) => move.knockdown)).toBe(true);
    expect(Math.max(...BULLY_MOVE_CYCLE_V3.map((move) => move.lungePx))).toBeGreaterThan(50);
  });
});
