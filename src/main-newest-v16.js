import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import BootSceneNewestV16 from './scenes/BootSceneNewestV16.js';
import GameSceneNewestV16 from './scenes/GameSceneNewestV16.js';
import HudSceneNewestV16 from './scenes/HudSceneNewestV16.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import TitleSceneNewestV16 from './scenes/TitleSceneNewestV16.js';

window.WILDCARDS_BUILD = 'NEWEST_V16_ROAD_INTRO_TACO_CUTIN';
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
  scene: [BootSceneNewestV16, TitleSceneNewestV16, SelectSceneV2, GameSceneNewestV16, HudSceneNewestV16],
});

