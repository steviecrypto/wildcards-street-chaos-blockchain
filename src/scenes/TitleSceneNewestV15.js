import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../constants.js';

export default class TitleSceneNewestV15 extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title').setDisplaySize(GAME_W, GAME_H);
    this.add.text(GAME_W / 2, 36, 'NEWEST V15  •  TACO POWER!', {
      fontFamily: 'monospace', fontSize: 23, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#5b1700', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(100);
    this.add.text(GAME_W / 2, 75, 'GRAB THE TACO • RESTORE HEALTH • RECHARGE SUPER', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 5,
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

