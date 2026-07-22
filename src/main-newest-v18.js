import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import BootSceneNewestV18 from './scenes/BootSceneNewestV18.js';
import GameSceneNewestV18 from './scenes/GameSceneNewestV18.js';
import HudSceneNewestV18 from './scenes/HudSceneNewestV18.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import TitleSceneNewestV18 from './scenes/TitleSceneNewestV18.js';

window.WILDCARDS_BUILD = 'NEWEST_V18_TACO_FULL_FRAME_FIX';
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
  scene: [BootSceneNewestV18, TitleSceneNewestV18, SelectSceneV2, GameSceneNewestV18, HudSceneNewestV18],
});

