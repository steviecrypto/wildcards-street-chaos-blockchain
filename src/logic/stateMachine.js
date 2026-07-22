// Shared action state machine for players and enemies. Pure: all functions take
// `now` (ms) explicitly and return a new state object (or the same object if
// the input is rejected).

export const ATTACK_CHAIN = {
  punch1: { durMs: 240, knockdown: false },
  punch2: { durMs: 260, knockdown: false },
  punch3: { durMs: 320, knockdown: true },
};
export const KICK_MS = 340;
export const SUPER_MS = 1100;
const HURT_MS = 320;
const DOWN_MS = 900;
const GETUP_MS = 400;

export const createState = () => ({ state: 'idle', until: 0, combo: 0, comboDeadline: 0 });

export const isActionable = (s) => s.state === 'idle' || s.state === 'walk';

export function tick(s, now) {
  if (s.until && now >= s.until) {
    if (s.state === 'down') return { ...s, state: 'getup', until: now + GETUP_MS };
    // attacks keep comboDeadline alive so the chain window stays open
    if (s.state in ATTACK_CHAIN) return { ...s, state: 'idle', until: 0 };
    if (s.state === 'getup' || s.state === 'hurt' || s.state === 'kick' || s.state === 'super') return { ...s, state: 'idle', until: 0 };
  }
  return s;
}

export function tryAttack(s, cfg, now) {
  if (s.state === 'jump') return { ...s, state: 'jumpkick' }; // resolved by landJump
  if (!isActionable(s)) return s;
  const chain = now <= s.comboDeadline ? s.combo : 0;
  const name = ['punch1', 'punch2', 'punch3'][chain];
  const def = ATTACK_CHAIN[name];
  return {
    ...s,
    state: name,
    until: now + def.durMs,
    combo: (chain + 1) % 3,
    comboDeadline: now + def.durMs + cfg.comboWindowMs,
  };
}

export function tryKick(s, now) {
  if (!isActionable(s)) return s;
  return { ...s, state: 'kick', until: now + KICK_MS, combo: 0, comboDeadline: 0 };
}

export function trySuper(s, now) {
  if (!isActionable(s)) return s;
  return { ...s, state: 'super', until: now + SUPER_MS, combo: 0, comboDeadline: 0 };
}

export function tryJump(s, now) {
  if (!isActionable(s)) return s;
  return { ...s, state: 'jump', until: 0, combo: 0, comboDeadline: 0 };
}

export function landJump(s, now) {
  if (s.state === 'jump' || s.state === 'jumpkick') return { ...s, state: 'idle', until: 0 };
  return s;
}

export function applyHurt(s, now) {
  if (s.state === 'down' || s.state === 'getup') return s; // invulnerable
  return { ...s, state: 'hurt', until: now + HURT_MS, combo: 0, comboDeadline: 0 };
}

export function applyKnockdown(s, now) {
  if (s.state === 'down' || s.state === 'getup') return s;
  return { ...s, state: 'down', until: now + DOWN_MS, combo: 0, comboDeadline: 0 };
}
