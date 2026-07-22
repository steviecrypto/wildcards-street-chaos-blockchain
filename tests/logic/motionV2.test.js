import { describe, expect, it } from 'vitest';
import { approach, separationCorrections } from '../../src/logic/motionV2.js';

describe('Toronto V2 motion helpers', () => {
  it('accelerates toward a target without overshooting', () => {
    expect(approach(0, 100, 30)).toBe(30);
    expect(approach(90, 100, 30)).toBe(100);
    expect(approach(100, 0, 35)).toBe(65);
  });

  it('leaves clearly separated enemies alone', () => {
    expect(separationCorrections([{ x: 0, y: 600 }, { x: 100, y: 600 }]))
      .toEqual([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
  });

  it('pushes overlapping enemies in opposite directions', () => {
    const [a, b] = separationCorrections([{ x: 100, y: 620 }, { x: 110, y: 624 }]);
    expect(a.x).toBeLessThan(0);
    expect(b.x).toBeGreaterThan(0);
    expect(Math.sign(a.y)).toBe(-Math.sign(b.y));
  });
});
