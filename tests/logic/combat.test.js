import { describe, it, expect } from 'vitest';
import { attackHits, resolveHit } from '../../src/logic/combat.js';

const attacker = { x: 100, y: 500, facing: 1, w: 90 };
const target = (x, y) => ({ x, y, hurtW: 70 });

describe('attackHits', () => {
  it('hits an enemy in front within reach and depth tolerance', () => {
    expect(attackHits(attacker, target(190, 510), 45)).toBe(true);
  });
  it('misses an enemy behind', () => {
    expect(attackHits(attacker, target(20, 500), 45)).toBe(false);
  });
  it('misses an enemy too far ahead', () => {
    expect(attackHits(attacker, target(300, 500), 45)).toBe(false);
  });
  it('misses an enemy on a distant depth line', () => {
    expect(attackHits(attacker, target(190, 580), 45)).toBe(false);
  });
  it('respects facing left', () => {
    expect(attackHits({ ...attacker, facing: -1 }, target(20, 500), 45)).toBe(true);
    expect(attackHits({ ...attacker, facing: -1 }, target(190, 500), 45)).toBe(false);
  });
});

describe('resolveHit', () => {
  it('returns damage and knockback away from attacker', () => {
    const r = resolveHit({ damage: 10, knockdown: false, facing: 1 });
    expect(r).toEqual({ damage: 10, knockdown: false, knockbackX: 140 });
  });
  it('knockdown hits push harder', () => {
    const r = resolveHit({ damage: 14, knockdown: true, facing: -1 });
    expect(r).toEqual({ damage: 14, knockdown: true, knockbackX: -320 });
  });
});
