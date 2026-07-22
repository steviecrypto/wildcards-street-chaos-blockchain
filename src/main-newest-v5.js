import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV5 from './scenes/BootSceneNewestV5.js';
import TitleSceneNewestV5 from './scenes/TitleSceneNewestV5.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV5 from './scenes/GameSceneNewestV5.js';
import HudSceneNewestV5 from './scenes/HudSceneNewestV5.js';

window.WILDCARDS_BUILD = 'NEWEST_V5_SMOOTH_ANIMATION_FIX';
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
  scene: [BootSceneNewestV5, TitleSceneNewestV5, SelectSceneV2, GameSceneNewestV5, HudSceneNewestV5],
});
