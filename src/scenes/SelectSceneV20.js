import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../constants.js';
import { CHARACTERS } from '../config/characters.js';

const SLOT_XS = [237, 470, 723, 963];
const SLOT_Y = 330;
const SLOT_W = 230;
const SLOT_H = 430;

export default class SelectSceneV20 extends Phaser.Scene {
  constructor() { super('Select'); }

  create() {
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_select').setDisplaySize(GAME_W, GAME_H);
    this.idx = 2;
    this.gullySkin = 'classic';
    this.startStage = Phaser.Math.Clamp(
      Number(new URLSearchParams(window.location.search).get('stage') ?? 1) - 1,
      0,
      6,
    );
    this.cursor = this.add.rectangle(SLOT_XS[this.idx], SLOT_Y, SLOT_W, SLOT_H)
      .setStrokeStyle(5, 0x33ccff).setFillStyle(0, 0);
    this.tag = this.add.text(SLOT_XS[this.idx], SLOT_Y - SLOT_H / 2 - 28, '1P', {
      fontFamily: 'monospace', fontSize: 30, fontStyle: 'bold', color: '#33ccff',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5);
    this.tweens.add({ targets: this.cursor, alpha: 0.35, duration: 400, yoyo: true, repeat: -1 });

    this.skinPanel = this.add.rectangle(GAME_W / 2, GAME_H - 56, 710, 62, 0x050505, 0.92)
      .setStrokeStyle(3, 0xff9c35, 1).setVisible(false);
    this.skinText = this.add.text(GAME_W / 2, GAME_H - 56, '', {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold', color: '#ffb447',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5).setVisible(false);
    this.kiltPreview = this.add.image(GAME_W - 54, GAME_H - 6, 'gully_kilt_select_v20')
      .setOrigin(1, 1).setScale(0.34).setDepth(10).setVisible(false);

    this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard.on('keydown-A', () => this.move(-1));
    this.input.keyboard.on('keydown-D', () => this.move(1));
    this.input.keyboard.on('keydown-UP', () => this.toggleSkin());
    this.input.keyboard.on('keydown-DOWN', () => this.toggleSkin());
    this.input.keyboard.on('keydown-K', () => this.toggleSkin());
    if (this.startStage > 0) {
      this.add.text(18, GAME_H - 22, `TEST START: STAGE ${this.startStage + 1}`, {
        fontFamily: 'monospace', fontSize: 17, color: '#ffcc33', stroke: '#000', strokeThickness: 4,
      }).setOrigin(0, 0.5);
    }
    const start = () => this.scene.start('Game', {
      character: {
        ...CHARACTERS[this.idx],
        skinV20: this.idx === 1 ? this.gullySkin : 'classic',
      },
      stageIdx: this.startStage,
    });
    this.input.keyboard.on('keydown-ENTER', start);
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-J', start);
    this.refreshSkinUi();
  }

  move(direction) {
    this.idx = Phaser.Math.Wrap(this.idx + direction, 0, CHARACTERS.length);
    this.cursor.x = SLOT_XS[this.idx];
    this.tag.x = SLOT_XS[this.idx];
    this.refreshSkinUi();
  }

  toggleSkin() {
    if (this.idx !== 1) return;
    this.gullySkin = this.gullySkin === 'classic' ? 'kilt' : 'classic';
    this.refreshSkinUi();
    this.cameras.main.flash(90, 255, 145, 40, false);
  }

  refreshSkinUi() {
    const selectingGully = this.idx === 1;
    this.skinPanel.setVisible(selectingGully);
    this.skinText.setVisible(selectingGully);
    this.kiltPreview.setVisible(selectingGully && this.gullySkin === 'kilt');
    if (selectingGully) {
      const name = this.gullySkin === 'kilt' ? 'KILT' : 'CLASSIC SUIT';
      this.skinText.setText(`GULLY SKIN: ${name}   •   K / ↑ / ↓ TO CHANGE`);
    }
  }
}


