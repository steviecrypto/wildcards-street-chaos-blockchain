import { DEPTH_TOLERANCE } from '../constants.js';

const ATTACK_RANGE = 120; // px in front of the player

// Decide one AI step. Returns {type:'move',dx,dy} (unit directions),
// {type:'attack'}, or {type:'wait'}.
export function decide(me, player, { attackersActive, now }) {
  const dx = player.x - me.x;
  const dy = player.y - me.y;
  const inRange = Math.abs(dx) <= ATTACK_RANGE;
  const aligned = Math.abs(dy) <= DEPTH_TOLERANCE * 0.8;
  if (inRange && aligned) {
    if (attackersActive < 2 && now >= me.attackReadyAt) return { type: 'attack' };
    return { type: 'wait' };
  }
  return {
    type: 'move',
    dx: inRange ? 0 : Math.sign(dx),
    dy: aligned ? 0 : Math.sign(dy),
  };
}
