import { GAME_W } from '../constants.js';
import { SOLANA_V22 } from '../config/solanaV22.js';
import { formatWalletBalancesV22, solanaBalanceServiceV22 } from '../solana/SolanaBalanceServiceV22.js';
import TitleSceneNewestV21 from './TitleSceneNewestV21.js';

export default class TitleSceneNewestV22 extends TitleSceneNewestV21 {
  showWalletScreenV21() {
    super.showWalletScreenV21();
    this.add.rectangle(GAME_W / 2, 68, 880, 82, 0x000000, 0.96)
      .setStrokeStyle(3, 0x9d72ff, 0.9).setDepth(60);
    this.add.text(GAME_W / 2, 43, 'NEWEST V22  •  SOLANA TOKEN BALANCES', {
      fontFamily: 'monospace', fontSize: 25, fontStyle: 'bold',
      color: '#c5a7ff', stroke: '#000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(61);
    this.add.text(GAME_W / 2, 82, 'GUEST PLAY FREE  •  READ-ONLY SOL / $WILD / USDC', {
      fontFamily: 'monospace', fontSize: 17, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(61);
    this.balancePreviewV22 = this.add.text(GAME_W / 2, 444, '', {
      fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(61);
    this.unsubscribeBalancesV22 = solanaBalanceServiceV22.subscribe((snapshot) => {
      this.balancePreviewV22?.setText(formatWalletBalancesV22(snapshot));
    });
    this.events.once('shutdown', () => this.unsubscribeBalancesV22?.());
  }

  refreshWalletUiV21() {
    super.refreshWalletUiV21();
    if (this.walletStatusV21 && !this.walletStatusV21.text.includes('WAITING')) {
      this.walletStatusV21.setText(this.walletStatusV21.text.replace('MAINNET-BETA', 'SOLANA MAINNET'));
    }
  }
}

export { SOLANA_V22 };

