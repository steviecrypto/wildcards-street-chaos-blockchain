import { GAME_H, GAME_W } from '../constants.js';
import { CAMPAIGN_FLOW_V14 } from '../config/campaignFlowV14.js';
import { createProgress } from '../logic/waves.js';
import GameSceneNewestV13 from './GameSceneNewestV13.js';

export default class GameSceneNewestV14 extends GameSceneNewestV13 {
  create(data = {}) {
    // Build the proven V13 player, combat, animation, and super-move stack,
    // then replace only the legacy campaign data and backdrop.
    super.create(data);
    this.installCampaignFlowV14(data);
  }

  installCampaignFlowV14(data) {
    this._campaignFlowV14Active = true;
    this._lastSectionCardV14 = -1;

    for (const enemy of this.enemies) {
      enemy.sprite?.destroy();
      enemy.shadow?.destroy();
    }
    this.enemies = [];

    // Remove the temporary legacy background and title card created by V13.
    for (const child of [...this.children.list]) {
      if (child.depth === -1000 || child.depth === 6000) {
        this.tweens.killTweensOf(child);
        child.destroy();
      }
    }

    this.stages = CAMPAIGN_FLOW_V14;
    this.stageIdx = Math.min(data.stageIdx ?? 0, this.stages.length - 1);
    this.stage = this.stages[this.stageIdx];
    this.progress = createProgress();
    this.timeLeft = this.stage.timeLimitSec;
    this.scrollUnlocked = false;
    this.ending = false;

    this.add.image(0, 0, this.stage.backgroundKey)
      .setOrigin(0, 0)
      .setDisplaySize(this.stage.worldWidth, GAME_H)
      .setDepth(-1000);
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, GAME_H);
    this.cameras.main.scrollX = 0;
    this.player.x = 300;
    this.player.y = 640;

    this.stageCard(this.stage.name);
    this.spawnWave();
  }

  spawnWave() {
    super.spawnWave();
    if (!this._campaignFlowV14Active || this.progress.wave !== 0) return;
    if (this._lastSectionCardV14 === this.progress.section) return;
    this._lastSectionCardV14 = this.progress.section;
    const section = this.stage.sections[this.progress.section];
    this.sectionCardV14(section);
  }

  sectionCardV14(section) {
    const bossPrefix = section.bossArena ? 'FINAL ARENA  •  ' : '';
    const color = section.bossArena ? '#ff5b45' : '#80e8ff';
    const card = this.add.text(GAME_W / 2, 192, `${bossPrefix}${section.title}`, {
      fontFamily: 'monospace', fontSize: section.bossArena ? 35 : 30,
      fontStyle: 'bold', color, stroke: '#000000', strokeThickness: 8,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6050).setAlpha(0);
    this.tweens.add({
      targets: card,
      alpha: 1,
      yoyo: true,
      hold: section.bossArena ? 1000 : 650,
      duration: 260,
      onComplete: () => card.destroy(),
    });
  }
}

