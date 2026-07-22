import GameSceneNewestV10 from './GameSceneNewestV10.js';
import PlayerSmoothV11 from '../entities/PlayerSmoothV11.js';
import { NICE_STEMS_V11 } from '../config/playerSupersV11.js';
import { resolveHit } from '../logic/combat.js';

export default class GameSceneNewestV11 extends GameSceneNewestV10 {
  create(data) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV11.prototype);
    if (this.player.key === 'gully') this.player.hasSuper = true;
    this._niceStemsHitV11 = 0;
  }

  resolvePendingHits(now) {
    if (this.player.key === 'gully') {
      const due = this.player.pendingHits.filter((hit) => hit.move === 'super' && now >= hit.at);
      if (due.length > 0) {
        this.player.pendingHits = this.player.pendingHits.filter(
          (hit) => !(hit.move === 'super' && now >= hit.at),
        );
        for (const hit of due) this.resolveNiceStemsHitV11(now, hit);
      }
    }
    super.resolvePendingHits(now);
  }

  resolveNiceStemsHitV11(now) {
    const sequence = this._niceStemsHitV11 % NICE_STEMS_V11.hitCount;
    this._niceStemsHitV11 += 1;
    if (sequence === 0) this.showNiceStemsTitleV11();
    this.player.x += this.player.facing * NICE_STEMS_V11.lungePx;
    this.showNiceStemsArcV11(sequence);

    for (const enemy of this.enemies) {
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (enemy.dying || Math.abs(dx) > NICE_STEMS_V11.range
        || Math.abs(dy) > NICE_STEMS_V11.depthTolerance) continue;
      const direction = Math.sign(dx) || this.player.facing;
      const knockdown = sequence >= NICE_STEMS_V11.finisherHit;
      if (enemy.takeHit(resolveHit({
        damage: NICE_STEMS_V11.damage,
        knockdown,
        facing: direction,
      }), now)) {
        this.score += NICE_STEMS_V11.damage * 15;
        this.spark(enemy.x, enemy.y - 110);
        this.cameras.main.shake(knockdown ? 180 : 75, knockdown ? 0.007 : 0.003);
        if (knockdown) this.hitStop(85);
      }
    }
  }

  showNiceStemsArcV11(sequence) {
    const arc = this.add.ellipse(
      this.player.x + this.player.facing * 60,
      this.player.y - 112,
      115 + sequence * 13,
      165 + sequence * 10,
    ).setStrokeStyle(8, sequence === 4 ? 0xffd84a : 0xff8a24, 0.9).setDepth(4200);
    this.tweens.add({
      targets: arc,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.25,
      duration: 170,
      onComplete: () => arc.destroy(),
    });
  }

  showNiceStemsTitleV11() {
    const title = this.add.text(640, 150, NICE_STEMS_V11.displayName, {
      fontFamily: 'monospace', fontSize: 46, fontStyle: 'bold',
      color: '#ffcf40', stroke: '#381100', strokeThickness: 10,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6200);
    this.tweens.add({
      targets: title,
      y: 110,
      alpha: 0,
      delay: 600,
      duration: 450,
      onComplete: () => title.destroy(),
    });
  }
}
