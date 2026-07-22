import { GAME_W } from '../constants.js';
import { formatWalletBalancesV22, solanaBalanceServiceV22 } from '../solana/SolanaBalanceServiceV22.js';
import HudSceneNewestV21 from './HudSceneNewestV21.js';

export default class HudSceneNewestV22 extends HudSceneNewestV21 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 710, 154, 946, 30, 0x000000, 0.94)
      .setOrigin(0, 0).setDepth(9018);
    this.balanceTextV22 = this.add.text(GAME_W - 16, 158, '', {
      fontFamily: 'monospace', fontSize: 13, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9019);
    this.unsubscribeBalancesV22 = solanaBalanceServiceV22.subscribe((snapshot) => {
      this.balanceTextV22.setText(`V22 • ${formatWalletBalancesV22(snapshot)}`);
      this.balanceTextV22.setColor(snapshot.status === 'error' ? '#ffcf66' : '#ffd86b');
    });
    this.events.once('shutdown', () => this.unsubscribeBalancesV22?.());
  }
}

