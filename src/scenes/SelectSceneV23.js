import { GAME_W } from '../constants.js';
import { accessMessageV23, clampStageForAccessV23 } from '../config/accessPolicyV23.js';
import { loadResumeStageV23 } from '../logic/CampaignProgressV23.js';
import { walletAccessServiceV23 } from '../solana/WalletAccessServiceV23.js';
import SelectSceneV22 from './SelectSceneV22.js';

export default class SelectSceneV23 extends SelectSceneV22 {
  create() {
    super.create();
    this.requestedStageV23 = Math.max(this.startStage, loadResumeStageV23());
    this.accessBadgeV23 = this.add.text(GAME_W - 18, 14, '', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(1, 0).setDepth(102);
    this.unsubscribeAccessV23 = walletAccessServiceV23.subscribe(({ access, holderStatus }) => {
      this.startStage = clampStageForAccessV23(this.requestedStageV23, access);
      const checking = holderStatus === 'loading' ? ' • VERIFYING' : '';
      this.accessBadgeV23.setText(`${accessMessageV23(access)}${checking}`);
    });
    this.events.once('shutdown', () => this.unsubscribeAccessV23?.());
  }
}
