import Phaser from 'phaser';
import { FLOOR_BOTTOM, FLOOR_TOP } from '../constants.js';
import { MINI_HEMI_SWARM_V12 } from '../config/playerSupersV12.js';
import MiniHemiV20 from './MiniHemiV20.js';

// The swarm used to read as a crowd walking rather than a fight: every mini
// picked the single nearest enemy, so they all converged on one point, stacked
// on top of each other, and spent most of their short life walking.
//
// Three changes fix that. They divide themselves across the available enemies,
// they approach a flanking slot beside their target instead of its exact
// centre, and they throw punches far more often once they arrive.
const ENGAGE_X = 74;          // was 62 - start swinging a little sooner
const ENGAGE_Y = 46;
const ATTACK_GAP_MS = 300;    // was 620 + index*90 - a real flurry
const ATTACKS_PER_MINI = 18;  // was 4; high enough that the timer ends them
const FLANK_X = 44;
const SHADOW_BOX_GAP_MS = 620;
// Base lifespan is 5.6s, but at the faster attack cadence the old attack cap
// retired them in about half that. Keep the swarm on screen longer.
//
// Applied by the scene when it swaps each mini onto this prototype - that
// happens after construction, so a constructor here would never run.
export const EXTRA_LIFESPAN_MS_V26 = 3200;

export default class MiniHemiV26 extends MiniHemiV20 {

  // Spread across targets so the swarm covers the screen instead of dogpiling.
  pickTargetV26(enemies) {
    const targets = enemies.filter((enemy) => !enemy.dying && !enemy.gone);
    if (!targets.length) return null;
    const ordered = [...targets].sort((a, b) => (
      Math.hypot(a.x - this.x, (a.y - this.y) * 1.5)
      - Math.hypot(b.x - this.x, (b.y - this.y) * 1.5)
    ));
    return ordered[this.index % ordered.length];
  }

  // Stand beside the target, alternating sides, so minis are not inside one
  // another and the enemy looks surrounded.
  flankSlotV26(target) {
    const side = this.index % 2 === 0 ? -1 : 1;
    return {
      x: target.x + side * FLANK_X,
      y: Phaser.Math.Clamp(target.y + (((this.index % 3) - 1) * 14), FLOOR_TOP, FLOOR_BOTTOM),
    };
  }

  update(now, dtMs, enemies) {
    if (this.gone) return;
    if (now >= this.expiresAt || this.attacks >= ATTACKS_PER_MINI) {
      this.exit();
      return;
    }
    if ((this.state === 'spawn' || this.state === 'attack') && now < this.stateUntil) {
      this.render();
      return;
    }
    if (this.state === 'attack') this.state = 'chase';

    const target = this.pickTargetV26(enemies);
    if (!target) {
      // Nothing to hit: keep throwing hands rather than standing idle, so the
      // swarm still looks like a brawl between waves.
      if (now >= this.attackReadyAt) {
        this.attackReadyAt = now + SHADOW_BOX_GAP_MS;
        this.play(`punch${(this.index % 3) + 1}`);
      }
      this.state = 'idle';
      this.render();
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    this.facing = Math.sign(dx) || this.facing;

    if (Math.abs(dx) <= ENGAGE_X && Math.abs(dy) <= ENGAGE_Y && now >= this.attackReadyAt) {
      this.attack(target, now);
      this.render();
      return;
    }

    // Walk to the flank slot, not to the enemy's centre.
    const slot = this.flankSlotV26(target);
    const sx = slot.x - this.x;
    const sy = slot.y - this.y;
    const distance = Math.hypot(sx, sy) || 1;
    const dt = Math.min(dtMs, 34) / 1000;
    this.x += (sx / distance) * MINI_HEMI_SWARM_V12.speed * dt;
    this.y = Phaser.Math.Clamp(
      this.y + (sy / distance) * MINI_HEMI_SWARM_V12.speed * 0.62 * dt,
      FLOOR_TOP,
      FLOOR_BOTTOM,
    );
    this.state = 'chase';
    this.play('walk');
    this.render();
  }

  attack(target, now) {
    const useKick = (this.index + this.attacks) % 3 === 2;
    this.state = 'attack';
    this.stateUntil = now + (useKick ? 300 : 220);
    // Small per-mini stagger keeps the flurry from landing in lockstep.
    this.attackReadyAt = now + ATTACK_GAP_MS + (this.index % 4) * 45;
    this.attacks += 1;
    this.play(useKick ? 'kick' : `punch${(this.attacks % 3) + 1}`);
    this.scene.miniHemiStrikeV12(this, target, now, this.attacks >= ATTACKS_PER_MINI);
  }
}
