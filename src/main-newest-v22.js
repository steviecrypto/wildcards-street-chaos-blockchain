import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import { walletSessionV21 } from './solana/WalletSessionV21.js';
import { solanaBalanceServiceV22 } from './solana/SolanaBalanceServiceV22.js';
import BootSceneNewestV20 from './scenes/BootSceneNewestV20.js';
import GameSceneNewestV22 from './scenes/GameSceneNewestV22.js';
import HudSceneNewestV22 from './scenes/HudSceneNewestV22.js';
import SelectSceneV22 from './scenes/SelectSceneV22.js';
import TitleSceneNewestV22 from './scenes/TitleSceneNewestV22.js';

solanaBalanceServiceV22.start(walletSessionV21);
window.WILDCARDS_BUILD = 'NEWEST_V22_SOLANA_TOKEN_BALANCES';
window.WILDCARDS_WALLET = walletSessionV21;
window.WILDCARDS_BALANCES = solanaBalanceServiceV22;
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
  scene: [BootSceneNewestV20, TitleSceneNewestV22, SelectSceneV22, GameSceneNewestV22, HudSceneNewestV22],
});

