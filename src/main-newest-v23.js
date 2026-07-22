import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import { walletSessionV21 } from './solana/WalletSessionV21.js';
import { solanaBalanceServiceV22 } from './solana/SolanaBalanceServiceV22.js';
import { walletAccessServiceV23 } from './solana/WalletAccessServiceV23.js';
import BootSceneNewestV20 from './scenes/BootSceneNewestV20.js';
import GameSceneNewestV23 from './scenes/GameSceneNewestV23.js';
import HudSceneNewestV23 from './scenes/HudSceneNewestV23.js';
import SelectSceneV23 from './scenes/SelectSceneV23.js';
import TitleSceneNewestV23 from './scenes/TitleSceneNewestV23.js';

solanaBalanceServiceV22.start(walletSessionV21);
walletAccessServiceV23.start(walletSessionV21);
window.WILDCARDS_BUILD = 'NEWEST_V23_WILD_CAMPAIGN_ACCESS';
window.WILDCARDS_WALLET = walletSessionV21;
window.WILDCARDS_BALANCES = solanaBalanceServiceV22;
window.WILDCARDS_ACCESS = walletAccessServiceV23;
window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  pixelArt: true,
  roundPixels: true,
  fps: { target: 60, forceSetTimeOut: false, smoothStep: true },
  input: { gamepad: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootSceneNewestV20, TitleSceneNewestV23, SelectSceneV23, GameSceneNewestV23, HudSceneNewestV23],
});

