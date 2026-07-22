import { formatWalletBalancesV22, solanaBalanceServiceV22 } from '../solana/SolanaBalanceServiceV22.js';
import SelectSceneV21 from './SelectSceneV21.js';

export default class SelectSceneV22 extends SelectSceneV21 {
  create() {
    super.create();
    this.balanceBadgeV22 = this.add.text(18, 42, '', {
      fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000000', strokeThickness: 5,
    }).setDepth(101);
    this.unsubscribeBalancesV22 = solanaBalanceServiceV22.subscribe((snapshot) => {
      this.balanceBadgeV22.setText(formatWalletBalancesV22(snapshot));
    });
    this.events.once('shutdown', () => this.unsubscribeBalancesV22?.());
  }
}

