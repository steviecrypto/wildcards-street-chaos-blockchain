// Pure hit detection for the beat-'em-up plane: X = reach, Y = depth line.

// The attacker's reach box extends `w` px in front of their center.
export function attackHits(attacker, target, depthTolerance) {
  if (Math.abs(attacker.y - target.y) > depthTolerance) return false;
  const dx = (target.x - attacker.x) * attacker.facing;
  return dx > 0 && dx <= attacker.w + target.hurtW / 2;
}

export function resolveHit({ damage, knockdown, facing }) {
  return { damage, knockdown, knockbackX: (knockdown ? 320 : 140) * facing };
}
