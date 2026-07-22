import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';

export default class TitleSceneNewestV10 extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title').setDisplaySize(GAME_W, GAME_H);
    this.add.text(GAME_W / 2, 36, 'NEWEST V10  •  GULLY + HEMI CLEAN MOTION', {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold',
      color: '#b893ff', stroke: '#000000', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(100);
    this.add.text(GAME_W / 2, 75, 'CLEAN PUNCHES • SMOOTH GULLY • CORRECTED HEMI WALK', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#f2c46d', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(100);
    const press = this.add.text(GAME_W / 2, GAME_H - 70, 'PRESS START', {
      fontFamily: 'monospace', fontSize: 44, fontStyle: 'bold',
      color: '#ffcc00', stroke: '#000000', strokeThickness: 8,
    }).setOrigin(0.5);
    this.tweens.add({ targets: press, alpha: 0.15, duration: 500, yoyo: true, repeat: -1 });
    const go = () => this.scene.start('Select');
    this.input.keyboard.on('keydown-ENTER', go);
    this.input.keyboard.on('keydown-SPACE', go);
  }
}
