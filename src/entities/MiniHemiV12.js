import Phaser from 'phaser';
import { FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import { HEMI_ATLAS_V10 } from './PlayerSmoothV10.js';
import { MINI_HEMI_SWARM_V12 } from '../config/playerSupersV12.js';

export default class MiniHemiV12 {
  constructor(scene, owner, index, now) {
    this.scene = scene;
    this.owner = owner;
    this.index = index;
    this.x = owner.x + ((index % 3) - 1) * 28;
    this.y = Phaser.Math.Clamp(owner.y + (Math.floor(index / 3) - 1) * 20, FLOOR_TOP, FLOOR_BOTTOM);
    this.facing = owner.facing;
    this.state = 'spawn';
    this.stateUntil = now + 260;
    this.attackReadyAt = now + 420 + index * 65;
    this.expiresAt = now + MINI_HEMI_SWARM_V12.lifespanMs + index * 90;
    this.attacks = 0;
    this.gone = false;
    this._exitStarted = false;

    this.shadow = scene.add.ellipse(this.x, this.y + 1, 42, 11, 0x000000, 0.38)
      .setDepth(this.y - 1).setScale(0.15).setAlpha(0);
    this.sprite = scene.add.sprite(this.x, this.y, HEMI_ATLAS_V10, 'idle_0')
      .setOrigin(0.5, 316 / 320).setScale(0.08).setAlpha(0).setDepth(this.y);
    this.play('idle');
    scene.tweens.add({
      targets: this.sprite,
      scale: MINI_HEMI_SWARM_V12.scale,
      alpha: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });
    scene.tweens.add({ targets: this.shadow, scale: 1, alpha: 0.38, duration: 220 });
  }

  update(now, dtMs, enemies) {
    if (this.gone) return;
    if (now >= this.expiresAt || this.attacks >= MINI_HEMI_SWARM_V12.attacksPerMini) {
      this.exit();
      return;
    }
    if (this.state === 'spawn' && now < this.stateUntil) {
      this.render();
      return;
    }
    if (this.state === 'attack' && now < this.stateUntil) {
      this.render();
      return;
    }
    if (this.state === 'attack') this.state = 'chase';

    const targets = enemies.filter((enemy) => !enemy.dying && !enemy.gone);
    const target = targets.reduce((nearest, enemy) => {
      if (!nearest) return enemy;
      const current = Math.hypot(enemy.x - this.x, (enemy.y - this.y) * 1.5);
      const best = Math.hypot(nearest.x - this.x, (nearest.y - this.y) * 1.5);
      return current < best ? enemy : nearest;
    }, null);

    if (!target) {
      this.state = 'idle';
      this.play('idle');
      this.render();
      return;
    }

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    this.facing = Math.sign(dx) || this.facing;
    if (Math.abs(dx) <= 62 && Math.abs(dy) <= 42 && now >= this.attackReadyAt) {
      this.attack(target, now);
      this.render();
      return;
    }

    const dt = Math.min(dtMs, 34) / 1000;
    const distance = Math.hypot(dx, dy) || 1;
    this.x += (dx / distance) * MINI_HEMI_SWARM_V12.speed * dt;
    this.y = Phaser.Math.Clamp(
      this.y + (dy / distance) * MINI_HEMI_SWARM_V12.speed * 0.62 * dt,
      FLOOR_TOP,
      FLOOR_BOTTOM,
    );
    this.state = 'chase';
    this.play('walk');
    this.render();
  }

  attack(target, now) {
    const useKick = (this.index + this.attacks) % 2 === 1;
    this.state = 'attack';
    this.stateUntil = now + (useKick ? 340 : 260);
    this.attackReadyAt = now + 620 + (this.index % 3) * 90;
    this.attacks += 1;
    this.play(useKick ? 'kick' : `punch${(this.attacks % 3) + 1}`);
    this.scene.miniHemiStrikeV12(this, target, now, this.attacks >= MINI_HEMI_SWARM_V12.attacksPerMini);
  }

  play(name) {
    const key = `${HEMI_ATLAS_V10}/${name}`;
    if (this.sprite.anims.currentAnim?.key !== key && this.scene.anims.exists(key)) this.sprite.play(key);
  }

  render() {
    this.sprite.setPosition(this.x, this.y).setFlipX(this.facing === -1).setDepth(this.y + 2);
    this.shadow.setPosition(this.x, this.y + 1).setDepth(this.y - 1);
  }

  exit() {
    if (this._exitStarted) return;
    this._exitStarted = true;
    this.state = 'exit';
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      scaleX: 0.08,
      scaleY: 0.08,
      duration: 260,
      onComplete: () => {
        this.sprite.destroy();
        this.shadow.destroy();
        this.gone = true;
      },
    });
  }
}
