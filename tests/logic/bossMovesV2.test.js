import { describe, expect, it } from 'vitest';
import { BOSS_MOVES_V2, ENEMY_JAB_V2 } from '../../src/config/bossMovesV2.js';

describe('MUGEN-style V2 boss move definitions', () => {
  it('puts every active hit inside its animation duration', () => {
    for (const move of [ENEMY_JAB_V2, ...BOSS_MOVES_V2]) {
      expect(move.activeAtMs).toBeGreaterThan(0);
      expect(move.activeAtMs).toBeLessThan(move.totalMs);
      expect(move.cooldownMs).toBeGreaterThanOrEqual(move.totalMs);
    }
  });

  it('makes boss attacks more forceful than the basic enemy jab', () => {
    for (const move of BOSS_MOVES_V2) {
      expect(move.damage).toBeGreaterThan(ENEMY_JAB_V2.damage);
      expect(move.range).toBeGreaterThan(ENEMY_JAB_V2.range);
      expect(move.hitStopMs).toBeGreaterThan(ENEMY_JAB_V2.hitStopMs);
    }
  });
});
