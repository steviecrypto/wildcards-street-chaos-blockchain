import Phaser from 'phaser';
import { GAME_W, GAME_H, DEPTH_TOLERANCE, FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import { STAGE1 } from '../config/stage1.js';
import { STAGE2 } from '../config/stage2.js';
import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Boss from '../entities/Boss.js';
import { attackHits, resolveHit } from '../logic/combat.js';
import { createProgress, currentWave, waveCleared, isStageComplete } from '../logic/waves.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create({ character, stageIdx = 0, score = 0, lives = 3 }) {
    this.stages = [STAGE1, STAGE2];
    this.stageIdx = stageIdx;
    this.character = character;
    this.stage = this.stages[stageIdx];
    this.ending = false;
    this.add.image(0, 0, this.stage.backgroundKey).setOrigin(0, 0).setDepth(-1000);
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, GAME_H);

    this.player = new Player(this, character, 300, 640);
    this.enemies = [];
    this.progress = createProgress();
    this.score = score;
    this.lives = lives;
    this.timeLeft = this.stage.timeLimitSec;
    this.scrollUnlocked = false;

    this.goArrow = this.add.image(GAME_W - 90, 350, 'ui_go')
      .setScrollFactor(0).setVisible(false).setDepth(5000).setScale(0.8);
    this.time.addEvent({
      delay: 400, loop: true,
      callback: () => { if (this.goArrow.visible) this.goArrow.setAlpha(this.goArrow.alpha === 1 ? 0.2 : 1); },
    });
    this.time.addEvent({
      delay: 1000, loop: true,
      callback: () => { if (!this.ending && --this.timeLeft <= 0) this.playerDied(); },
    });

    this.scene.launch('Hud', { player: this.player, game: this });
    this.spawnWave();
  }

  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n++, i++) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 : GAME_W + 60);
        const y = Phaser.Math.Between(FLOOR_TOP + 15, FLOOR_BOTTOM - 15);
        this.enemies.push(kind === 'bruiser' ? new Boss(this, x, y) : new Enemy(this, x, y));
      }
    }
  }

  update(now, dtMs) {
    if (this.ending) return;
    this.player.update(now, dtMs);
    const attackersActive = this.enemies.filter((e) => e.attacking).length;
    for (const e of this.enemies) e.update(now, dtMs, this.player, attackersActive);

    this.resolvePendingHits(now);
    this.reapDead();
    this.checkWaveState();
    this.clampAndScroll();

    if (this.player.hp <= 0) this.playerDied();
  }

  resolvePendingHits(now) {
    // player → enemies
    for (const hit of this.player.pendingHits.filter((h) => now >= h.at)) {
      if (hit.move === 'super') {
        // radial tornado hit: everyone nearby, knocked away from the player
        for (const e of this.enemies) {
          const dx = e.x - this.player.x, dy = e.y - this.player.y;
          if (!e.dying && Math.abs(dx) <= 150 && Math.abs(dy) <= DEPTH_TOLERANCE + 25) {
            const dir = Math.sign(dx) || 1;
            if (e.takeHit(resolveHit({ damage: 7, knockdown: true, facing: dir }), now)) {
              this.score += 70;
              this.spark(e.x, e.y - 110);
              this.cameras.main.shake(80, 0.003);
            }
          }
        }
        continue;
      }
      const kd = hit.move === 'punch3' || hit.move === 'jumpkick' || hit.move === 'kick';
      const dmg = kd ? this.player.stats.kickDamage : this.player.stats.punchDamage;
      const atk = { x: this.player.x, y: this.player.y, facing: this.player.facing, w: 95 };
      for (const e of this.enemies) {
        if (!e.dying && attackHits(atk, { x: e.x, y: e.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (e.takeHit(resolveHit({ damage: dmg, knockdown: kd, facing: this.player.facing }), now)) {
            this.score += dmg * 10;
            this.spark(e.x, e.y - 110);
            this.cameras.main.shake(60, 0.002);
          }
        }
      }
    }
    this.player.pendingHits = this.player.pendingHits.filter((h) => now < h.at);

    // enemies → player
    for (const e of this.enemies) {
      for (const hit of e.pendingHits.filter((h) => now >= h.at)) {
        const atk = { x: e.x, y: e.y, facing: e.facing, w: 85 };
        if (attackHits(atk, { x: this.player.x, y: this.player.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (this.player.takeHit(resolveHit({ damage: e.damage, knockdown: false, facing: e.facing }), now)) {
            this.spark(this.player.x, this.player.y - 110);
          }
        }
      }
      e.pendingHits = e.pendingHits.filter((h) => now < h.at);
    }
  }

  spark(x, y) {
    const s = this.add.image(x, y, 'ui_hitspark').setDepth(4000).setScale(0.7);
    this.tweens.add({ targets: s, alpha: 0, scale: 1.3, duration: 180, onComplete: () => s.destroy() });
  }

  reapDead() {
    for (const e of this.enemies.filter((e) => e.gone)) {
      this.score += 100;
      const spr = e.sprite;
      this.tweens.add({ targets: spr, alpha: 0, duration: 400, onComplete: () => spr.destroy() });
    }
    this.enemies = this.enemies.filter((e) => !e.gone);
  }

  checkWaveState() {
    if (this.enemies.length > 0 || this.scrollUnlocked) return;
    this.progress = waveCleared(this.stage, this.progress);
    if (isStageComplete(this.stage, this.progress)) return this.stageClear();
    if (this.progress.scrollPending) {
      this.scrollUnlocked = true;
      this.goArrow.setVisible(true);
    } else {
      this.spawnWave();
    }
  }

  clampAndScroll() {
    const secX = this.stage.sections[this.progress.section].scrollX;
    const cam = this.cameras.main;
    if (this.scrollUnlocked) {
      const target = Math.min(Math.max(cam.scrollX, this.player.x - GAME_W / 2), secX);
      cam.scrollX = target;
      this.player.x = Phaser.Math.Clamp(this.player.x, cam.scrollX + 40, this.stage.worldWidth - 40);
      if (cam.scrollX >= secX) {
        this.scrollUnlocked = false;
        this.goArrow.setVisible(false);
        this.spawnWave();
      }
    } else {
      cam.scrollX = secX;
      this.player.x = Phaser.Math.Clamp(this.player.x, secX + 40, secX + GAME_W - 40);
    }
  }

  playerDied() {
    if (this.ending) return;
    if (--this.lives > 0) {
      this.player.respawn(this.time.now);
      this.timeLeft = this.stage.timeLimitSec;
      return;
    }
    this.ending = true;
    this.banner('GAME OVER', '#ff3333');
    this.time.delayedCall(2500, () => { this.scene.stop('Hud'); this.scene.start('Title'); });
  }

  stageClear() {
    if (this.ending) return;
    this.ending = true;
    this.score += this.timeLeft * 50;
    const nextIdx = this.stageIdx + 1;
    if (nextIdx < this.stages.length) {
      this.banner('STAGE CLEAR!', '#ffcc00');
      this.time.delayedCall(3000, () => {
        this.scene.stop('Hud');
        this.scene.restart({ character: this.character, stageIdx: nextIdx, score: this.score, lives: this.lives });
      });
    } else {
      this.banner('YOU WIN!', '#ffcc00');
      this.time.delayedCall(4000, () => { this.scene.stop('Hud'); this.scene.start('Title'); });
    }
  }

  banner(msg, color) {
    this.add.text(GAME_W / 2, GAME_H / 2, msg, {
      fontFamily: 'monospace', fontSize: 76, fontStyle: 'bold',
      color, stroke: '#000000', strokeThickness: 10,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6000);
  }
}
