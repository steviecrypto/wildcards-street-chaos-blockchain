import { walletSessionV21 } from '../solana/WalletSessionV21.js';
import GameSceneNewestV20 from './GameSceneNewestV20.js';

export default class GameSceneNewestV21 extends GameSceneNewestV20 {
  create(data = {}) {
    super.create(data);
    this.walletV21 = walletSessionV21.snapshot();
    this.registry.set('walletV21', this.walletV21);
  }
}

