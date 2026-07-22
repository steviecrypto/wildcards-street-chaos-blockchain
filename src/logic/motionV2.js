export function approach(current, target, maxDelta) {
  if (current < target) return Math.min(current + maxDelta, target);
  if (current > target) return Math.max(current - maxDelta, target);
  return target;
}

// Return non-mutating corrections that keep same-lane enemies readable.
// X separation does most of the work; the small Y nudge prevents identical
// sprites from becoming a single silhouette.
export function separationCorrections(actors, minX = 74, minY = 30) {
  const corrections = actors.map(() => ({ x: 0, y: 0 }));
  for (let a = 0; a < actors.length; a++) {
    for (let b = a + 1; b < actors.length; b++) {
      const dx = actors[b].x - actors[a].x;
      const dy = actors[b].y - actors[a].y;
      if (Math.abs(dx) >= minX || Math.abs(dy) >= minY) continue;

      const xDir = Math.sign(dx) || (a % 2 ? -1 : 1);
      const xPush = (minX - Math.abs(dx)) * 0.5;
      corrections[a].x -= xDir * xPush;
      corrections[b].x += xDir * xPush;

      const yDir = Math.sign(dy) || (b % 2 ? 1 : -1);
      const yPush = (minY - Math.abs(dy)) * 0.12;
      corrections[a].y -= yDir * yPush;
      corrections[b].y += yDir * yPush;
    }
  }
  return corrections;
}
