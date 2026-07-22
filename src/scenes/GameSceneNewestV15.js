import { GAME_W } from '../constants.js';
import { TACO_POWERUP_V15 } from '../config/tacoPowerupV15.js';
import TacoPowerupV15 from '../entities/TacoPowerupV15.js';
import GameSceneNewestV14 from './GameSceneNewestV14.js';

export default class GameSceneNewestV15 extends GameSceneNewestV14 {
  create(data = {}) {
    // Initialize before super because the inherited create chain dispatches
    // through this class's spawnWave override.
    this.tacoPickupsV15 = [];
    this.tacoSpawnedSectionsV15 = new Set();
    super.create(data);
  }

  spawnWave() {
    super.spawnWave();
    if (!this._campaignFlowV14Active) return;
    if (this.progress.section !== TACO_POWERUP_V15.spawnSection || this.progress.wave !== 0) return;

    const spawnKey = `${this.stageIdx}:${this.progress.section}`;
    if (this.tacoSpawnedSectionsV15.has(spawnKey)) return;
    this.tacoSpawnedSectionsV15.add(spawnKey);

    const sectionX = this.stage.sections[this.progress.section].scrollX;
    this.tacoPickupsV15.push(new TacoPowerupV15(this, sectionX + 640, 660));
  }

  update(now, dtMs) {
    super.update(now, dtMs);
    if (this.ending) return;
    for (const taco of this.tacoPickupsV15) {
      if (taco.isTouching(this.player)) this.collectTacoPowerupV15(taco);
    }
    this.tacoPickupsV15 = this.tacoPickupsV15.filter((taco) => !taco.collected);
  }

  collectTacoPowerupV15(taco) {
    taco.collect();
    const hpBefore = this.player.hp;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + TACO_POWERUP_V15.healHp);
    this.player.superReadyAt = 0;
    this.score += TACO_POWERUP_V15.score;

    const healed = this.player.hp - hpBefore;
    const detail = healed > 0 ? `+${healed} HP  •  SUPER READY` : 'FULL HP  •  SUPER READY';
    const title = this.add.text(GAME_W / 2, 155, TACO_POWERUP_V15.displayName, {
      fontFamily: 'monospace', fontSize: 48, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#5b1700', strokeThickness: 11,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6300);
    const subtitle = this.add.text(GAME_W / 2, 210, detail, {
      fontFamily: 'monospace', fontSize: 23, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 7,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6300);

    this.tweens.add({
      targets: [title, subtitle],
      y: '-=38',
      alpha: 0,
      delay: 720,
      duration: 520,
      onComplete: () => { title.destroy(); subtitle.destroy(); },
    });
    this.cameras.main.flash(180, 255, 190, 45, false);
  }
}

