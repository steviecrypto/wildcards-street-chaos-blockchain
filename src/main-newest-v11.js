import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV11 from './scenes/BootSceneNewestV11.js';
import TitleSceneNewestV11 from './scenes/TitleSceneNewestV11.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV11 from './scenes/GameSceneNewestV11.js';
import HudSceneNewestV11 from './scenes/HudSceneNewestV11.js';

window.WILDCARDS_BUILD = 'NEWEST_V11_GULLY_NICE_STEMS';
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
  scene: [BootSceneNewestV11, TitleSceneNewestV11, SelectSceneV2, GameSceneNewestV11, HudSceneNewestV11],
});
