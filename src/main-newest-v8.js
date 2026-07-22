import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV8 from './scenes/BootSceneNewestV8.js';
import TitleSceneNewestV8 from './scenes/TitleSceneNewestV8.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV8 from './scenes/GameSceneNewestV8.js';
import HudSceneNewestV8 from './scenes/HudSceneNewestV8.js';

window.WILDCARDS_BUILD = 'NEWEST_V8_WETGUY_CLEAN_ANCHOR';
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
  scene: [BootSceneNewestV8, TitleSceneNewestV8, SelectSceneV2, GameSceneNewestV8, HudSceneNewestV8],
});
