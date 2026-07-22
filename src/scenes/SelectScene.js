import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';
import { CHARACTERS } from '../config/characters.js';

// The select background IS the authentic footage still (fighters + stat bars
// baked in) — we overlay a moving 1P cursor over the four fighter slots.
const SLOT_XS = [237, 470, 723, 963];
const SLOT_Y = 330, SLOT_W = 230, SLOT_H = 430;

export default class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_select').setDisplaySize(GAME_W, GAME_H);
    this.idx = 2; // default MRSTEVIE
    this.cursor = this.add.rectangle(SLOT_XS[this.idx], SLOT_Y, SLOT_W, SLOT_H)
      .setStrokeStyle(5, 0x33ccff).setFillStyle(0, 0);
    this.tag = this.add.text(SLOT_XS[this.idx], SLOT_Y - SLOT_H / 2 - 28, '1P', {
      fontFamily: 'monospace', fontSize: 30, fontStyle: 'bold',
      color: '#33ccff', stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5);
    this.tweens.add({ targets: this.cursor, alpha: 0.35, duration: 400, yoyo: true, repeat: -1 });
    this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard.on('keydown-A', () => this.move(-1));
    this.input.keyboard.on('keydown-D', () => this.move(1));
    const start = () => this.scene.start('Game', { character: CHARACTERS[this.idx] });
    this.input.keyboard.on('keydown-ENTER', start);
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-J', start);
  }

  move(d) {
    this.idx = Phaser.Math.Wrap(this.idx + d, 0, CHARACTERS.length);
    this.cursor.x = SLOT_XS[this.idx];
    this.tag.x = SLOT_XS[this.idx];
  }
}
