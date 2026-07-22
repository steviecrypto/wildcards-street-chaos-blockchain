import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV9 from './scenes/BootSceneNewestV9.js';
import TitleSceneNewestV9 from './scenes/TitleSceneNewestV9.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV9 from './scenes/GameSceneNewestV9.js';
import HudSceneNewestV9 from './scenes/HudSceneNewestV9.js';

window.WILDCARDS_BUILD = 'NEWEST_V9_WETGUY_WALK_KICK_RESTORE';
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
  scene: [BootSceneNewestV9, TitleSceneNewestV9, SelectSceneV2, GameSceneNewestV9, HudSceneNewestV9],
});
