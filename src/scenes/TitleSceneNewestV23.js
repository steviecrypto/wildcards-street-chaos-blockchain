import { GAME_W } from '../constants.js';
import { accessMessageV23 } from '../config/accessPolicyV23.js';
import { walletAccessServiceV23 } from '../solana/WalletAccessServiceV23.js';
import TitleSceneNewestV22 from './TitleSceneNewestV22.js';

export default class TitleSceneNewestV23 extends TitleSceneNewestV22 {
  showWalletScreenV21() {
    super.showWalletScreenV21();
    this.add.rectangle(GAME_W / 2, 68, 920, 82, 0x000000, 0.97)
      .setStrokeStyle(3, 0xffd23f, 0.95).setDepth(70);
    this.add.text(GAME_W / 2, 43, 'NEWEST V23  •  $WILD CAMPAIGN ACCESS', {
      fontFamily: 'monospace', fontSize: 25, fontStyle: 'bold',
      color: '#ffd86b', stroke: '#000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(71);
    this.add.text(GAME_W / 2, 82, 'GUEST: 1 LEVEL  •  WALLET: 2  •  $WILD HOLDER: ALL 5', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(71);
    this.accessTextV23 = this.add.text(GAME_W / 2, 466, '', {
      fontFamily: 'monospace', fontSize: 14, fontStyle: 'bold',
      color: '#83ffbd', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(71);
    this.unsubscribeAccessV23 = walletAccessServiceV23.subscribe(({ access, holderStatus }) => {
      const checking = holderStatus === 'loading' ? ' • CHECKING $WILD…' : '';
      this.accessTextV23?.setText(`${accessMessageV23(access)}${checking}`);
    });
    this.events.once('shutdown', () => this.unsubscribeAccessV23?.());
  }
}

