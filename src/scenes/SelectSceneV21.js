import { walletSessionV21 } from '../solana/WalletSessionV21.js';
import SelectSceneV20 from './SelectSceneV20.js';

export default class SelectSceneV21 extends SelectSceneV20 {
  create() {
    super.create();
    this.walletBadgeV21 = this.add.text(18, 14, '', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#c5a7ff', stroke: '#000000', strokeThickness: 5,
    }).setDepth(100);
    this.unsubscribeWalletV21 = walletSessionV21.subscribe((snapshot) => {
      this.walletBadgeV21.setText(snapshot.mode === 'wallet' && snapshot.connected
        ? `SOLANA • ${snapshot.shortAddress}`
        : 'GUEST MODE • WALLET NOT REQUIRED');
      this.walletBadgeV21.setColor(snapshot.connected ? '#83ffbd' : '#80e8ff');
    });
    this.events.once('shutdown', () => this.unsubscribeWalletV21?.());
  }
}

