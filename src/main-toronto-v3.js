import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneTorontoV3 from './scenes/BootSceneTorontoV3.js';
import TitleScene from './scenes/TitleScene.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneTorontoV3 from './scenes/GameSceneTorontoV3.js';
import HudSceneV2 from './scenes/HudSceneV2.js';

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
  scene: [BootSceneTorontoV3, TitleScene, SelectSceneV2, GameSceneTorontoV3, HudSceneV2],
});
