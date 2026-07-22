import Phaser from 'phaser';
import GameSceneNewestV6 from './GameSceneNewestV6.js';
import PlayerSmoothV7 from '../entities/PlayerSmoothV7.js';
import { resolveHit } from '../logic/combat.js';

const SMOKE_COLORS = [0x282828, 0x3b3937, 0x554c45, 0x70645b, 0x8a7b70];

export default class GameSceneNewestV7 extends GameSceneNewestV6 {
  create(data) {
    super.create(data);

    const previousPlayer = this.player;
    this.player = new PlayerSmoothV7(
      this,
      this.character,
      previousPlayer.x,
      previousPlayer.y,
    );
    previousPlayer.sprite.destroy();
    previousPlayer.shadow.destroy();

    this.scene.stop('Hud');
    this.time.delayedCall(0, () => this.scene.launch('Hud', { player: this.player, game: this }));
  }

  beginMrStevieSmokeV7(player) {
    const originX = player.x + player.facing * 38;
    const originY = player.y - 154;
    const facing = player.facing;

    this.time.delayedCall(430, () => {
      for (let index = 0; index < 56; index += 1) {
        const lane = (index % 11) - 5;
        const band = Math.floor(index / 11);
        const radius = 22 + ((index * 17) % 34);
        const puff = this.add.ellipse(
          originX + facing * ((index % 5) * 6),
          originY + lane * 4,
          radius * 1.4,
          radius,
          SMOKE_COLORS[index % SMOKE_COLORS.length],
          0.68,
        ).setDepth(4300 + (index % 3));
        puff.setStrokeStyle(3, 0x151515, 0.4);

        const distance = 105 + ((index * 67) % 430);
        const spreadY = lane * 25 + (band - 2) * 18;
        const delay = (index % 8) * 28;
        this.tweens.add({
          targets: puff,
          x: originX + facing * distance,
          y: originY + spreadY,
          scaleX: 1.7 + (index % 4) * 0.15,
          scaleY: 1.4 + (index % 3) * 0.16,
          alpha: 0,
          delay,
          duration: 820 + (index % 6) * 90,
          ease: 'Quad.easeOut',
          onComplete: () => puff.destroy(),
        });
      }

      const callout = this.add.text(640, 155, 'SECONDHAND SMACKDOWN!', {
        fontFamily: 'monospace', fontSize: 34, fontStyle: 'bold',
        color: '#d7c5b5', stroke: '#151515', strokeThickness: 8,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(6100);
      this.tweens.add({
        targets: callout,
        y: 125,
        alpha: 0,
        delay: 650,
        duration: 550,
        onComplete: () => callout.destroy(),
      });
    });
  }

  resolvePendingHits(now) {
    const smokeHits = this.player.pendingHits.filter(
      (hit) => hit.move === 'smoke_super_v7' && now >= hit.at,
    );
    if (smokeHits.length > 0) {
      this.player.pendingHits = this.player.pendingHits.filter(
        (hit) => !(hit.move === 'smoke_super_v7' && now >= hit.at),
      );
      this.knockOutEveryoneV7(now);
    }
    super.resolvePendingHits(now);
  }

  knockOutEveryoneV7(now) {
    let knockedOut = 0;
    for (const enemy of this.enemies) {
      if (enemy.dying) continue;
      const direction = Math.sign(enemy.x - this.player.x) || this.player.facing;
      const damage = Math.max(999, (enemy.hp ?? 1) + 1);
      const landed = enemy.takeHit(resolveHit({ damage, knockdown: true, facing: direction }), now);
      if (!landed) enemy.hp = 0;
      enemy.pendingHits = [];
      knockedOut += 1;
      this.score += 500;
      this.spark(enemy.x, enemy.y - 110);
    }
    if (knockedOut > 0) {
      this.cameras.main.flash(180, 180, 170, 160, false);
      this.cameras.main.shake(420, 0.009);
      this.hitStop(115);
    }
  }
}

export { SMOKE_COLORS };
