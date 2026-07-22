// MUGEN-inspired HitDef data for the optional V2 bosses. Animation, active
// timing, reach, damage, knockback behavior, recovery, and screen feedback are
// described together instead of being scattered through the scene.
export const ENEMY_JAB_V2 = {
  key: 'enemy_jab', totalMs: 400, activeAtMs: 160, cooldownMs: 1400,
  range: 85, damage: 8, knockdown: false, lungePx: 0,
  hitStopMs: 34, shakeDurationMs: 55, shakeIntensity: 0.002,
};

export const BULLY_HEAVY_PUNCH_V2 = {
  key: 'bully_heavy_punch', totalMs: 520, activeAtMs: 245, cooldownMs: 1750,
  range: 132, damage: 22, knockdown: true, lungePx: 32,
  hitStopMs: 82, shakeDurationMs: 125, shakeIntensity: 0.006,
};

export const MAYOR_BACKHAND_V2 = {
  key: 'mayor_backhand', totalMs: 490, activeAtMs: 225, cooldownMs: 1550,
  range: 142, damage: 19, knockdown: true, lungePx: 20,
  hitStopMs: 64, shakeDurationMs: 100, shakeIntensity: 0.0045,
};

export const NYSE_FLYING_UPPERCUT_V2 = {
  key: 'nyse_flying_uppercut', totalMs: 610, activeAtMs: 300, cooldownMs: 1900,
  range: 125, damage: 24, knockdown: true, lungePx: 38,
  hitStopMs: 78, shakeDurationMs: 120, shakeIntensity: 0.0055,
};

export const VEGAS_HULK_CLAP_V2 = {
  key: 'vegas_hulk_clap', totalMs: 680, activeAtMs: 335, cooldownMs: 2050,
  range: 155, damage: 27, knockdown: true, lungePx: 10,
  hitStopMs: 92, shakeDurationMs: 145, shakeIntensity: 0.007,
};

export const BOSS_MOVES_V2 = [
  BULLY_HEAVY_PUNCH_V2,
  MAYOR_BACKHAND_V2,
  NYSE_FLYING_UPPERCUT_V2,
  VEGAS_HULK_CLAP_V2,
];
