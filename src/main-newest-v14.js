import Phaser from 'phaser';
import { GAME_H, GAME_W } from './constants.js';
import BootSceneNewestV14 from './scenes/BootSceneNewestV14.js';
import GameSceneNewestV14 from './scenes/GameSceneNewestV14.js';
import HudSceneNewestV14 from './scenes/HudSceneNewestV14.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import TitleSceneNewestV14 from './scenes/TitleSceneNewestV14.js';

window.WILDCARDS_BUILD = 'NEWEST_V14_COMPLETE_CAMPAIGN_FLOW';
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
  scene: [BootSceneNewestV14, TitleSceneNewestV14, SelectSceneV2, GameSceneNewestV14, HudSceneNewestV14],
});

