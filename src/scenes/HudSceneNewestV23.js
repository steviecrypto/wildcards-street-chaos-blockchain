import { GAME_W } from '../constants.js';
import { accessMessageV23 } from '../config/accessPolicyV23.js';
import { walletAccessServiceV23 } from '../solana/WalletAccessServiceV23.js';
import HudSceneNewestV22 from './HudSceneNewestV22.js';

export default class HudSceneNewestV23 extends HudSceneNewestV22 {
  create(data) {
    super.create(data);
    this.accessTextV23 = this.add.text(GAME_W - 16, 188, '', {
      fontFamily: 'monospace', fontSize: 13, fontStyle: 'bold',
      color: '#83ffbd', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9021);
    this.unsubscribeAccessV23 = walletAccessServiceV23.subscribe(({ access, holderStatus }) => {
      this.accessTextV23.setText(`V23 ACCESS • ${accessMessageV23(access)}${holderStatus === 'loading' ? ' • CHECKING' : ''}`);
      this.accessTextV23.setColor(access.id === 'holder' ? '#ffd86b' : '#83ffbd');
    });
    this.events.once('shutdown', () => this.unsubscribeAccessV23?.());
  }
}

