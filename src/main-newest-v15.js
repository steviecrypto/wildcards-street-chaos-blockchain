import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import BootSceneNewestV15 from './scenes/BootSceneNewestV15.js';
import GameSceneNewestV15 from './scenes/GameSceneNewestV15.js';
import HudSceneNewestV15 from './scenes/HudSceneNewestV15.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import TitleSceneNewestV15 from './scenes/TitleSceneNewestV15.js';

window.WILDCARDS_BUILD = 'NEWEST_V15_TACO_POWERUP';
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
  scene: [BootSceneNewestV15, TitleSceneNewestV15, SelectSceneV2, GameSceneNewestV15, HudSceneNewestV15],
});

