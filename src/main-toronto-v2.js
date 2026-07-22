import Phaser from 'phaser';
import { GAME_W, GAME_H } from './constants.js';
import BootSceneTorontoV2 from './scenes/BootSceneTorontoV2.js';
import TitleScene from './scenes/TitleScene.js';
import SelectSceneV2 from './scenes/SelectSceneV2.js';
import GameSceneTorontoV2 from './scenes/GameSceneTorontoV2.js';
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
  scene: [BootSceneTorontoV2, TitleScene, SelectSceneV2, GameSceneTorontoV2, HudSceneV2],
});
