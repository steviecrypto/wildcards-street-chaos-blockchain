import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import BootSceneNewestV18 from './scenes/BootSceneNewestV18.js';
import GameSceneNewestV19 from './scenes/GameSceneNewestV19.js';
import HudSceneNewestV19 from './scenes/HudSceneNewestV19.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import TitleSceneNewestV19 from './scenes/TitleSceneNewestV19.js';

window.WILDCARDS_BUILD = 'NEWEST_V19_NATIVE_VIDEO_QUALITY';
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
  scene: [BootSceneNewestV18, TitleSceneNewestV19, SelectSceneV2, GameSceneNewestV19, HudSceneNewestV19],
});

