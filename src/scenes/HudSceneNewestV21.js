import { GAME_W } from '../constants.js';
import { walletSessionV21 } from '../solana/WalletSessionV21.js';
import HudSceneNewestV20 from './HudSceneNewestV20.js';

export default class HudSceneNewestV21 extends HudSceneNewestV20 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 610, 95, 846, 58, 0x000000, 1)
      .setOrigin(0, 0).setDepth(9016);
    this.add.text(GAME_W - 16, 98, 'NEWEST V21 • OPTIONAL SOLANA / PHANTOM WALLET', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#c5a7ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9017);
    this.walletTextV21 = this.add.text(GAME_W - 16, 126, '', {
      fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
      color: '#83ffbd', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9017);
    this.unsubscribeWalletV21 = walletSessionV21.subscribe((snapshot) => {
      this.walletTextV21.setText(snapshot.mode === 'wallet' && snapshot.connected
        ? `SOLANA: ${snapshot.shortAddress} • NO TRANSACTIONS`
        : 'GUEST MODE • FULL GAME ENABLED');
      this.walletTextV21.setColor(snapshot.connected ? '#83ffbd' : '#80e8ff');
    });
    this.events.once('shutdown', () => this.unsubscribeWalletV21?.());
  }
}

