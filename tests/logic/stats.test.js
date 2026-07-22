import { describe, it, expect } from 'vitest';
import { deriveStats } from '../../src/logic/stats.js';

describe('deriveStats', () => {
  it('scales damage with power (stat 3 = baseline 10)', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).punchDamage).toBe(10);
    expect(deriveStats({ power: 5, speed: 3, technique: 3 }).punchDamage).toBe(14);
  });
  it('scales walk speed with speed stat', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).walkSpeed).toBe(260);
    expect(deriveStats({ power: 3, speed: 5, technique: 3 }).walkSpeed).toBe(364);
  });
  it('scales combo window with technique', () => {
    expect(deriveStats({ power: 3, speed: 3, technique: 3 }).comboWindowMs).toBe(450);
    expect(deriveStats({ power: 3, speed: 3, technique: 5 }).comboWindowMs).toBe(630);
  });
  it('higher technique means faster attack recovery', () => {
    const t3 = deriveStats({ power: 3, speed: 3, technique: 3 }).attackRecoveryMs;
    const t5 = deriveStats({ power: 3, speed: 3, technique: 5 }).attackRecoveryMs;
    expect(t5).toBeLessThan(t3);
  });
});
