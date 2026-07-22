import { solanaBalanceServiceV22 } from '../solana/SolanaBalanceServiceV22.js';
import GameSceneNewestV21 from './GameSceneNewestV21.js';

export default class GameSceneNewestV22 extends GameSceneNewestV21 {
  create(data = {}) {
    super.create(data);
    this.registry.set('walletBalancesV22', solanaBalanceServiceV22.snapshot());
  }
}

