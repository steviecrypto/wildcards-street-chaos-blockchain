import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import { walletSessionV21 } from './solana/WalletSessionV21.js';
import BootSceneNewestV20 from './scenes/BootSceneNewestV20.js';
import GameSceneNewestV21 from './scenes/GameSceneNewestV21.js';
import HudSceneNewestV21 from './scenes/HudSceneNewestV21.js';
import SelectSceneV21 from './scenes/SelectSceneV21.js';
import TitleSceneNewestV21 from './scenes/TitleSceneNewestV21.js';

window.WILDCARDS_BUILD = 'NEWEST_V21_OPTIONAL_SOLANA_PHANTOM';
window.WILDCARDS_WALLET = walletSessionV21;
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
  scene: [BootSceneNewestV20, TitleSceneNewestV21, SelectSceneV21, GameSceneNewestV21, HudSceneNewestV21],
});

