import Phaser from 'phaser';
import { GAME_W, GAME_H, DEPTH_TOLERANCE, FLOOR_TOP, FLOOR_BOTTOM } from '../constants.js';
import { STAGE1 } from '../config/stage1.js';
import { STAGE2 } from '../config/stage2.js';
import { STAGE3_TORONTO_V2 } from '../config/stage3TorontoV2.js';
import { STAGE4_MAYOR_OFFICE_V2 } from '../config/stage4MayorOfficeV2.js';
import { STAGE5_NYSE_V2 } from '../config/stage5NyseV2.js';
import { STAGE6_VEGAS_STRIP_V2 } from '../config/stage6VegasStripV2.js';
import { STAGE7_CAESARS_V2 } from '../config/stage7CaesarsV2.js';
import PlayerSmoothV2 from '../entities/PlayerSmoothV2.js';
import EnemySmoothV2 from '../entities/EnemySmoothV2.js';
import BossSmoothV2 from '../entities/BossSmoothV2.js';
import MayorBossV2 from '../entities/MayorBossV2.js';
import NyseBossV2 from '../entities/NyseBossV2.js';
import VegasBossV2 from '../entities/VegasBossV2.js';
import { attackHits, resolveHit } from '../logic/combat.js';
import { createProgress, currentWave, waveCleared, isStageComplete } from '../logic/waves.js';
import { separationCorrections } from '../logic/motionV2.js';
import CombatDebugOverlayV2 from '../debug/CombatDebugOverlayV2.js';

const SPAWN_LANES = [610, 682, 638, 704, 660];

export default class GameSceneTorontoV2 extends Phaser.Scene {
  constructor() { super('Game'); }

  create({ character, stageIdx = 0, score = 0, lives = 3 }) {
    this.stages = [
      STAGE1, STAGE2, STAGE3_TORONTO_V2, STAGE4_MAYOR_OFFICE_V2,
      STAGE5_NYSE_V2, STAGE6_VEGAS_STRIP_V2, STAGE7_CAESARS_V2,
    ];
    this.stageIdx = stageIdx;
    this.character = character;
    this.stage = this.stages[stageIdx];
    this.ending = false;
    this.add.image(0, 0, this.stage.backgroundKey).setOrigin(0, 0)
      .setDisplaySize(this.stage.worldWidth, GAME_H).setDepth(-1000);
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, GAME_H);

    this.player = new PlayerSmoothV2(this, character, 300, 640);
    this.enemies = [];
    this.progress = createProgress();
    this.score = score;
    this.lives = lives;
    this.timeLeft = this.stage.timeLimitSec;
    this.scrollUnlocked = false;
    this.debugOverlay = new CombatDebugOverlayV2(this);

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
    if (this.stage.name) this.stageCard(this.stage.name);
    this.spawnWave();
  }

  stageCard(name) {
    const card = this.add.text(GAME_W / 2, 130, name, {
      fontFamily: 'monospace', fontSize: 44, fontStyle: 'bold',
      color: '#ffcc00', stroke: '#000000', strokeThickness: 9,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6000);
    this.tweens.add({ targets: card, alpha: 0, delay: 1300, duration: 500, onComplete: () => card.destroy() });
  }

  spawnWave() {
    const wave = currentWave(this.stage, this.progress);
    if (!wave) return;
    const camX = this.stage.sections[this.progress.section].scrollX;
    let i = 0;
    for (const { kind, count } of wave) {
      for (let n = 0; n < count; n++, i++) {
        const fromLeft = i % 2 === 0;
        const x = camX + (fromLeft ? -60 - i * 18 : GAME_W + 60 + i * 18);
        const y = SPAWN_LANES[i % SPAWN_LANES.length];
        let enemy;
        if (kind === 'mayor') enemy = new MayorBossV2(this, x, y);
        else if (kind === 'nyse_boss') enemy = new NyseBossV2(this, x, y);
        else if (kind === 'vegas_boss') enemy = new VegasBossV2(this, x, y);
        else if (kind === 'bruiser') enemy = new BossSmoothV2(this, x, y, i);
        else enemy = new EnemySmoothV2(this, x, y, 'bully', 40, 8, 150, i);
        this.enemies.push(enemy);
      }
    }
  }

  update(now, dtMs) {
    if (this.ending) return;
    this.player.update(now, dtMs);
    const attackersActive = this.enemies.filter((enemy) => enemy.attacking).length;
    for (const enemy of this.enemies) enemy.update(now, dtMs, this.player, attackersActive);
    this.separateEnemies();
    this.resolvePendingHits(now);
    this.reapDead();
    this.checkWaveState();
    this.clampAndScroll();
    this.debugOverlay.update(this.player, this.enemies);
    if (this.player.hp <= 0) this.playerDied();
  }

  separateEnemies() {
    const live = this.enemies.filter((enemy) => !enemy.dying);
    const corrections = separationCorrections(live);
    for (let i = 0; i < live.length; i++) {
      live[i].x += corrections[i].x;
      live[i].y = Phaser.Math.Clamp(live[i].y + corrections[i].y, FLOOR_TOP, FLOOR_BOTTOM);
    }
  }

  resolvePendingHits(now) {
    for (const hit of this.player.pendingHits.filter((pending) => now >= pending.at)) {
      if (hit.move === 'super') {
        for (const enemy of this.enemies) {
          const dx = enemy.x - this.player.x, dy = enemy.y - this.player.y;
          if (!enemy.dying && Math.abs(dx) <= 150 && Math.abs(dy) <= DEPTH_TOLERANCE + 25) {
            const direction = Math.sign(dx) || 1;
            if (enemy.takeHit(resolveHit({ damage: 7, knockdown: true, facing: direction }), now)) {
              this.score += 70;
              this.spark(enemy.x, enemy.y - 110);
              this.cameras.main.shake(80, 0.003);
            }
          }
        }
        continue;
      }
      const knockdown = hit.move === 'punch3' || hit.move === 'jumpkick' || hit.move === 'kick';
      const damage = knockdown ? this.player.stats.kickDamage : this.player.stats.punchDamage;
      const attack = { x: this.player.x, y: this.player.y, facing: this.player.facing, w: 95 };
      for (const enemy of this.enemies) {
        if (!enemy.dying && attackHits(attack, { x: enemy.x, y: enemy.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (enemy.takeHit(resolveHit({ damage, knockdown, facing: this.player.facing }), now)) {
            this.score += damage * 10;
            this.spark(enemy.x, enemy.y - 110);
            this.cameras.main.shake(60, 0.002);
          }
        }
      }
    }
    this.player.pendingHits = this.player.pendingHits.filter((hit) => now < hit.at);

    for (const enemy of this.enemies) {
      for (const hit of enemy.pendingHits.filter((pending) => now >= pending.at)) {
        const move = hit.def ?? enemy.attackMove;
        const attack = { x: enemy.x, y: enemy.y, facing: enemy.facing, w: move.range };
        if (attackHits(attack, { x: this.player.x, y: this.player.y, hurtW: 70 }, DEPTH_TOLERANCE)) {
          if (this.player.takeHit(resolveHit({
            damage: move.damage ?? enemy.damage,
            knockdown: move.knockdown,
            facing: enemy.facing,
          }), now)) {
            this.spark(this.player.x, this.player.y - 110);
            this.cameras.main.shake(move.shakeDurationMs, move.shakeIntensity);
            this.hitStop(move.hitStopMs);
          }
        }
      }
      enemy.pendingHits = enemy.pendingHits.filter((hit) => now < hit.at);
    }
  }

  spark(x, y) {
    const spark = this.add.image(x, y, 'ui_hitspark').setDepth(4000).setScale(0.7);
    this.tweens.add({ targets: spark, alpha: 0, scale: 1.3, duration: 180, onComplete: () => spark.destroy() });
  }

  hitStop(durationMs) {
    if (!durationMs || this._hitStopActive) return;
    this._hitStopActive = true;
    this.game.loop.sleep();
    window.setTimeout(() => {
      this._hitStopActive = false;
      this.game.loop.wake();
    }, durationMs);
  }

  reapDead() {
    for (const enemy of this.enemies.filter((candidate) => candidate.gone)) {
      this.score += 100;
      const targets = [enemy.sprite, enemy.shadow];
      this.tweens.add({ targets, alpha: 0, duration: 400, onComplete: () => targets.forEach((target) => target.destroy()) });
    }
    this.enemies = this.enemies.filter((enemy) => !enemy.gone);
  }

  checkWaveState() {
    if (this.enemies.length > 0 || this.scrollUnlocked) return;
    this.progress = waveCleared(this.stage, this.progress);
    if (isStageComplete(this.stage, this.progress)) return this.stageClear();
    if (this.progress.scrollPending) {
      this.scrollUnlocked = true;
      this.goArrow.setVisible(true);
    } else this.spawnWave();
  }

  clampAndScroll() {
    const sectionX = this.stage.sections[this.progress.section].scrollX;
    const camera = this.cameras.main;
    if (this.scrollUnlocked) {
      const target = Math.min(Math.max(camera.scrollX, this.player.x - GAME_W / 2), sectionX);
      camera.scrollX = target;
      this.player.x = Phaser.Math.Clamp(this.player.x, camera.scrollX + 40, this.stage.worldWidth - 40);
      if (camera.scrollX >= sectionX) {
        this.scrollUnlocked = false;
        this.goArrow.setVisible(false);
        this.spawnWave();
      }
    } else {
      camera.scrollX = sectionX;
      this.player.x = Phaser.Math.Clamp(this.player.x, sectionX + 40, sectionX + GAME_W - 40);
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
      this.banner('STREET CHAOS CLEARED!', '#ffcc00');
      this.time.delayedCall(4000, () => { this.scene.stop('Hud'); this.scene.start('Title'); });
    }
  }

  banner(message, color) {
    this.add.text(GAME_W / 2, GAME_H / 2, message, {
      fontFamily: 'monospace', fontSize: 76, fontStyle: 'bold',
      color, stroke: '#000000', strokeThickness: 10,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6000);
  }
}
