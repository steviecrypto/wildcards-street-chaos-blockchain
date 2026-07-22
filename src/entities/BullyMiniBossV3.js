import Phaser from 'phaser';
import EnemySmoothV2 from './EnemySmoothV2.js';
import * as SM from '../logic/stateMachine.js';
import { BULLY_MOVE_CYCLE_V3 } from '../config/bullyMovesV3.js';

export default class BullyMiniBossV3 extends EnemySmoothV2 {
  constructor(scene, x, y) {
    super(scene, x, y, 'bully_miniboss_v3', 220, 18, 116, 0);
    this.isBoss = true;
    this.displayName = 'THE BULLY';
    this.moveIndex = 0;
    this.attackMove = BULLY_MOVE_CYCLE_V3[0];
    this.currentMoveKey = this.attackMove.key;
    this.sprite.setScale(1.22);
    this.shadow.setSize(132, 26);
  }

  update(now, dtMs, player, attackersActive) {
    if (this.sm.state === 'block' && now >= this.sm.until) {
      this.sm = { ...this.sm, state: 'idle', until: 0 };
    }

    const wasAttacking = this.attacking;
    if (SM.isActionable(this.sm)) {
      this.attackMove = BULLY_MOVE_CYCLE_V3[this.moveIndex % BULLY_MOVE_CYCLE_V3.length];
      this.currentMoveKey = this.attackMove.key;
    }

    super.update(now, dtMs, player, attackersActive);
    if (!wasAttacking && this.attacking) this.moveIndex += 1;
  }

  takeHit(hit, now) {
    if (SM.isActionable(this.sm) && Phaser.Math.FloatBetween(0, 1) < 0.18) {
      this.sm = { ...this.sm, state: 'block', until: now + 300, combo: 0, comboDeadline: 0 };
      this.vx = 0;
      this.vy = 0;
      return false;
    }
    return super.takeHit(hit, now);
  }

  render() {
    this.shadow.setPosition(this.x, this.y + 2).setDepth(this.y - 1);
    this.sprite.setPosition(this.x, this.y).setFlipX(this.facing === -1).setDepth(this.y);

    let state = this.sm.state;
    if (state.startsWith('punch')) {
      if (this.currentMoveKey === 'bully_charge_v3') state = 'charge';
      else if (this.currentMoveKey === 'bully_headbutt_v3') state = 'headbutt';
      else state = 'attack';
    }
    const wanted = `${this.texKey}/${state}`;
    const fallback = `${this.texKey}/idle`;
    const anim = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) {
      this.sprite.play(anim);
    }
  }
}
