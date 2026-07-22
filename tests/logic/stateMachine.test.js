import { describe, it, expect } from 'vitest';
import { createState, tryAttack, tryKick, trySuper, tryJump, applyHurt, applyKnockdown, tick, landJump, isActionable, ATTACK_CHAIN, KICK_MS, SUPER_MS } from '../../src/logic/stateMachine.js';

const S = (over = {}) => ({ ...createState(), ...over });
const cfg = { comboWindowMs: 450, attackRecoveryMs: 260 };

describe('attack chain', () => {
  it('starts punch1 from idle', () => {
    const s = tryAttack(S(), cfg, 1000);
    expect(s.state).toBe('punch1');
    expect(s.until).toBe(1000 + ATTACK_CHAIN.punch1.durMs);
  });
  it('chains punch1→punch2 when pressed within combo window after recovery', () => {
    let s = tryAttack(S(), cfg, 1000);
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline - 1);
    expect(s.state).toBe('punch2');
  });
  it('chains through to punch3 then wraps to punch1', () => {
    let s = tryAttack(S(), cfg, 1000);          // punch1
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline - 1); // punch2
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline - 1); // punch3
    expect(s.state).toBe('punch3');
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline - 1);
    expect(s.state).toBe('punch1');
  });
  it('resets to punch1 when combo window expired', () => {
    let s = tryAttack(S(), cfg, 1000);
    s = tick(s, s.until + 10);
    s = tryAttack(s, cfg, s.comboDeadline + 1);
    expect(s.state).toBe('punch1');
  });
  it('ignores attack input mid-swing', () => {
    const s = tryAttack(S(), cfg, 1000);
    expect(tryAttack(s, cfg, 1050)).toBe(s);
  });
});

describe('damage states', () => {
  it('hurt interrupts an attack', () => {
    const s = applyHurt(S({ state: 'punch2', until: 2000 }), 1000);
    expect(s.state).toBe('hurt');
  });
  it('knockdown → getup → idle over time', () => {
    let s = applyKnockdown(S(), 1000);
    expect(s.state).toBe('down');
    s = tick(s, s.until + 1);
    expect(s.state).toBe('getup');
    s = tick(s, s.until + 1);
    expect(s.state).toBe('idle');
  });
  it('cannot be hurt while down (invulnerable)', () => {
    const s = applyKnockdown(S(), 1000);
    expect(applyHurt(s, 1100)).toBe(s);
    expect(applyKnockdown(s, 1100)).toBe(s);
  });
});

describe('kick', () => {
  it('kicks from idle and locks until done', () => {
    const s = tryKick(S(), 1000);
    expect(s.state).toBe('kick');
    expect(s.until).toBe(1000 + KICK_MS);
  });
  it('ignores kick input mid-swing and mid-kick', () => {
    const mid = tryAttack(S(), cfg, 1000);
    expect(tryKick(mid, 1050)).toBe(mid);
    const k = tryKick(S(), 1000);
    expect(tryKick(k, 1100)).toBe(k);
  });
  it('kick resets the punch combo', () => {
    let s = tryAttack(S(), cfg, 1000);
    s = tick(s, s.until + 10);
    s = tryKick(s, s.until + 20);
    expect(s.state).toBe('kick');
    expect(s.combo).toBe(0);
  });
  it('returns to idle after the kick finishes', () => {
    let s = tryKick(S(), 1000);
    s = tick(s, s.until + 1);
    expect(s.state).toBe('idle');
  });
  it('hurt interrupts a kick', () => {
    const s = applyHurt(tryKick(S(), 1000), 1100);
    expect(s.state).toBe('hurt');
  });
});

describe('super', () => {
  it('activates from idle, locks for its duration, then returns to idle', () => {
    let s = trySuper(S(), 1000);
    expect(s.state).toBe('super');
    expect(s.until).toBe(1000 + SUPER_MS);
    expect(trySuper(s, 1100)).toBe(s);       // no re-trigger mid-spin
    expect(tryAttack(s, cfg, 1100)).toBe(s); // no attacks mid-spin
    s = tick(s, s.until + 1);
    expect(s.state).toBe('idle');
  });
});

describe('actionability and air states', () => {
  it('idle/walk are actionable, others are not', () => {
    expect(isActionable(S())).toBe(true);
    expect(isActionable(S({ state: 'walk' }))).toBe(true);
    expect(isActionable(S({ state: 'hurt', until: 99 }))).toBe(false);
    expect(isActionable(S({ state: 'down', until: 99 }))).toBe(false);
  });
  it('jump from idle; jumpkick only from jump; landing returns to idle', () => {
    let s = tryJump(S(), 1000);
    expect(s.state).toBe('jump');
    s = tryAttack(s, cfg, 1100);
    expect(s.state).toBe('jumpkick');
    s = landJump(s, 1400);
    expect(s.state).toBe('idle');
  });
  it('landJump leaves ground states alone', () => {
    const s = S({ state: 'walk' });
    expect(landJump(s, 1000)).toBe(s);
  });
});
