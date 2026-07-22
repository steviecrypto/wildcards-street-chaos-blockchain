import { describe, it, expect } from 'vitest';
import { decide } from '../../src/logic/enemyAi.js';

const me = (over = {}) => ({ x: 400, y: 500, attackReadyAt: 0, ...over });
const player = { x: 600, y: 520 };

describe('enemy decide', () => {
  it('approaches when far from player', () => {
    const d = decide(me(), player, { attackersActive: 0, now: 1000 });
    expect(d.type).toBe('move');
    expect(d.dx).toBeGreaterThan(0);
  });
  it('attacks when in range, aligned, slot free, cooldown ready', () => {
    const d = decide(me({ x: 520, y: 515 }), player, { attackersActive: 1, now: 1000 });
    expect(d.type).toBe('attack');
  });
  it('holds when 2 attackers already active', () => {
    const d = decide(me({ x: 520, y: 515 }), player, { attackersActive: 2, now: 1000 });
    expect(d.type).not.toBe('attack');
  });
  it('waits for cooldown', () => {
    const d = decide(me({ x: 520, y: 515, attackReadyAt: 2000 }), player, { attackersActive: 0, now: 1000 });
    expect(d.type).not.toBe('attack');
  });
  it('aligns depth before attacking', () => {
    const d = decide(me({ x: 520, y: 640 }), player, { attackersActive: 0, now: 1000 });
    expect(d.type).toBe('move');
    expect(d.dy).toBeLessThan(0);
  });
});
