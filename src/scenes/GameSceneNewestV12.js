import GameSceneNewestV11 from './GameSceneNewestV11.js';
import MiniHemiV12 from '../entities/MiniHemiV12.js';
import { MINI_HEMI_SWARM_V12 } from '../config/playerSupersV12.js';
import { resolveHit } from '../logic/combat.js';

export default class GameSceneNewestV12 extends GameSceneNewestV11 {
  create(data) {
    super.create(data);
    if (this.player.key === 'hemi') this.player.hasSuper = true;
    this.miniHemisV12 = [];
  }

  update(now, dtMs) {
    super.update(now, dtMs);
    for (const mini of this.miniHemisV12) mini.update(now, dtMs, this.enemies);
    this.miniHemisV12 = this.miniHemisV12.filter((mini) => !mini.gone);
  }

  resolvePendingHits(now) {
    if (this.player.key === 'hemi') {
      const summonReady = this.player.pendingHits.some((hit) => hit.move === 'super' && now >= hit.at);
      if (summonReady) {
        this.player.pendingHits = this.player.pendingHits.filter((hit) => hit.move !== 'super');
        this.releaseMiniHemiSwarmV12(now);
      }
    }
    super.resolvePendingHits(now);
  }

  releaseMiniHemiSwarmV12(now) {
    for (const mini of this.miniHemisV12) mini.exit();
    this.miniHemisV12 = [];
    this.player.superReadyAt = now + MINI_HEMI_SWARM_V12.cooldownMs;
    for (let index = 0; index < MINI_HEMI_SWARM_V12.count; index += 1) {
      this.miniHemisV12.push(new MiniHemiV12(this, this.player, index, now));
    }

    const title = this.add.text(640, 145, MINI_HEMI_SWARM_V12.displayName, {
      fontFamily: 'monospace', fontSize: 43, fontStyle: 'bold',
      color: '#ff9c35', stroke: '#111111', strokeThickness: 10,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6200);
    this.tweens.add({
      targets: title,
      y: 105,
      alpha: 0,
      delay: 750,
      duration: 450,
      onComplete: () => title.destroy(),
    });
    this.cameras.main.flash(150, 255, 145, 40, false);
  }

  miniHemiStrikeV12(mini, target, now, finisher) {
    if (!target || target.dying || target.gone) return;
    const direction = Math.sign(target.x - mini.x) || mini.facing;
    if (target.takeHit(resolveHit({
      damage: MINI_HEMI_SWARM_V12.damage,
      knockdown: finisher,
      facing: direction,
    }), now)) {
      this.score += MINI_HEMI_SWARM_V12.damage * 12;
      this.spark(target.x, target.y - 95);
      this.cameras.main.shake(finisher ? 120 : 45, finisher ? 0.005 : 0.002);
    }
  }
}
