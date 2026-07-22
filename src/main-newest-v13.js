import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV13 from './scenes/BootSceneNewestV13.js';
import TitleSceneNewestV13 from './scenes/TitleSceneNewestV13.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV13 from './scenes/GameSceneNewestV13.js';
import HudSceneNewestV13 from './scenes/HudSceneNewestV13.js';

window.WILDCARDS_BUILD = 'NEWEST_V13_HEMI_FORWARD_WALK';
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
  scene: [BootSceneNewestV13, TitleSceneNewestV13, SelectSceneV2, GameSceneNewestV13, HudSceneNewestV13],
});
