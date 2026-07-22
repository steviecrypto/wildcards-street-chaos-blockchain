// Expanded Bully mini-boss moves. The timing values align the damaging frame
// with the generated atlas instead of treating every pose as a generic punch.
export const BULLY_HEAVY_PUNCH_V3 = {
  key: 'bully_heavy_punch_v3', totalMs: 560, activeAtMs: 330, cooldownMs: 1500,
  range: 140, damage: 22, knockdown: true, lungePx: 30,
  hitStopMs: 82, shakeDurationMs: 125, shakeIntensity: 0.006,
};

export const BULLY_HEADBUTT_V3 = {
  key: 'bully_headbutt_v3', totalMs: 500, activeAtMs: 300, cooldownMs: 1350,
  range: 118, damage: 19, knockdown: false, lungePx: 36,
  hitStopMs: 65, shakeDurationMs: 95, shakeIntensity: 0.0045,
};

export const BULLY_CHARGE_V3 = {
  key: 'bully_charge_v3', totalMs: 700, activeAtMs: 455, cooldownMs: 2100,
  range: 150, damage: 26, knockdown: true, lungePx: 88,
  hitStopMs: 94, shakeDurationMs: 150, shakeIntensity: 0.007,
};

export const BULLY_MOVE_CYCLE_V3 = [
  BULLY_HEAVY_PUNCH_V3,
  BULLY_HEADBUTT_V3,
  BULLY_CHARGE_V3,
];
