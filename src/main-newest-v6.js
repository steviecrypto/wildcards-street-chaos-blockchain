import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneNewestV6 from './scenes/BootSceneNewestV6.js';
import TitleSceneNewestV6 from './scenes/TitleSceneNewestV6.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneNewestV6 from './scenes/GameSceneNewestV6.js';
import HudSceneNewestV6 from './scenes/HudSceneNewestV6.js';

window.WILDCARDS_BUILD = 'NEWEST_V6_FULL_REGULAR_FOE_ANIMATION';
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
  scene: [BootSceneNewestV6, TitleSceneNewestV6, SelectSceneV2, GameSceneNewestV6, HudSceneNewestV6],
});
