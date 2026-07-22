import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV10 from './scenes/BootSceneNewestV10.js';
import TitleSceneNewestV10 from './scenes/TitleSceneNewestV10.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV10 from './scenes/GameSceneNewestV10.js';
import HudSceneNewestV10 from './scenes/HudSceneNewestV10.js';

window.WILDCARDS_BUILD = 'NEWEST_V10_GULLY_HEMI_CLEAN_MOTION';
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
  scene: [BootSceneNewestV10, TitleSceneNewestV10, SelectSceneV2, GameSceneNewestV10, HudSceneNewestV10],
});
