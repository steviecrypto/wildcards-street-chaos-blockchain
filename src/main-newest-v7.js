import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV7 from './scenes/BootSceneNewestV7.js';
import TitleSceneNewestV7 from './scenes/TitleSceneNewestV7.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV7 from './scenes/GameSceneNewestV7.js';
import HudSceneNewestV7 from './scenes/HudSceneNewestV7.js';

window.WILDCARDS_BUILD = 'NEWEST_V7_CLEAN_PLAYERS_SMOKE_SUPER';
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
  scene: [BootSceneNewestV7, TitleSceneNewestV7, SelectSceneV2, GameSceneNewestV7, HudSceneNewestV7],
});
