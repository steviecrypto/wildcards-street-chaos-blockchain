import Phaser from 'phaser';
import { musicServiceV25 } from './audio/MusicServiceV25.js';
import { GAME_H, GAME_W } from './constants.js';
import { solanaBalanceServiceV22 } from './solana/SolanaBalanceServiceV22.js';
import { walletAccessServiceV23 } from './solana/WalletAccessServiceV23.js';
import { walletSessionV21 } from './solana/WalletSessionV21.js';
import BootSceneNewestV26 from './scenes/BootSceneNewestV26.js';
import GameSceneNewestV26 from './scenes/GameSceneNewestV26.js';
import HudSceneNewestV25 from './scenes/HudSceneNewestV25.js';
import SelectSceneV23 from './scenes/SelectSceneV23.js';
import TitleSceneNewestV25 from './scenes/TitleSceneNewestV25.js';

solanaBalanceServiceV22.start(walletSessionV21);
walletAccessServiceV23.start(walletSessionV21);
window.WILDCARDS_BUILD = 'NEWEST_V26_MRSTEVIE_MOTION';
window.WILDCARDS_WALLET = walletSessionV21;
window.WILDCARDS_BALANCES = solanaBalanceServiceV22;
window.WILDCARDS_ACCESS = walletAccessServiceV23;
window.WILDCARDS_MUSIC = musicServiceV25;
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
  scene: [
    BootSceneNewestV26,
    TitleSceneNewestV25,
    SelectSceneV23,
    GameSceneNewestV26,
    HudSceneNewestV25,
  ],
});

