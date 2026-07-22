import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV12 from './scenes/BootSceneNewestV12.js';
import TitleSceneNewestV12 from './scenes/TitleSceneNewestV12.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV12 from './scenes/GameSceneNewestV12.js';
import HudSceneNewestV12 from './scenes/HudSceneNewestV12.js';

window.WILDCARDS_BUILD = 'NEWEST_V12_HEMI_MINI_SWARM';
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
  scene: [BootSceneNewestV12, TitleSceneNewestV12, SelectSceneV2, GameSceneNewestV12, HudSceneNewestV12],
});
