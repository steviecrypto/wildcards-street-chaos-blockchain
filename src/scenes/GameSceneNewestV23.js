import { GAME_H, GAME_W } from '../constants.js';
import { accessMessageV23, clampStageForAccessV23, isStageAllowedV23 } from '../config/accessPolicyV23.js';
import { clearResumeStageV23, saveResumeStageV23 } from '../logic/CampaignProgressV23.js';
import { walletAccessServiceV23 } from '../solana/WalletAccessServiceV23.js';
import GameSceneNewestV22 from './GameSceneNewestV22.js';

export default class GameSceneNewestV23 extends GameSceneNewestV22 {
  create(data = {}) {
    const { access } = walletAccessServiceV23.snapshot();
    super.create({ ...data, stageIdx: clampStageForAccessV23(data.stageIdx, access) });
    this.registry.set('campaignAccessV23', access);
  }

  stageClear() {
    if (this.ending) return;
    const nextStageIndex = this.stageIdx + 1;
    const { access } = walletAccessServiceV23.snapshot();
    if (nextStageIndex >= this.stages.length || isStageAllowedV23(nextStageIndex, access)) {
      if (nextStageIndex >= this.stages.length) clearResumeStageV23();
      super.stageClear();
      return;
    }

    this.ending = true;
    saveResumeStageV23(nextStageIndex);
    this.score += this.timeLeft * 50;
    const guest = access.id === 'guest';
    this.banner(`LEVEL ${this.stageIdx + 1} COMPLETE!`, '#ffcc00');
    this.add.rectangle(GAME_W / 2, GAME_H / 2 + 100, 930, 116, 0x000000, 0.94)
      .setScrollFactor(0).setDepth(6100).setStrokeStyle(4, guest ? 0x9d72ff : 0xffd23f, 1);
    this.add.text(GAME_W / 2, GAME_H / 2 + 78,
      guest ? 'CONNECT PHANTOM TO UNLOCK LEVEL 2' : 'HOLD $WILD TO UNLOCK LEVELS 3–5', {
        fontFamily: 'monospace', fontSize: 28, fontStyle: 'bold',
        color: guest ? '#c5a7ff' : '#ffd86b', stroke: '#000', strokeThickness: 7,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(6101);
    this.add.text(GAME_W / 2, GAME_H / 2 + 125, accessMessageV23(access), {
      fontFamily: 'monospace', fontSize: 17, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(6101);
    this.time.delayedCall(5000, () => {
      this.scene.stop('Hud');
      this.scene.start('Title');
    });
  }
}
