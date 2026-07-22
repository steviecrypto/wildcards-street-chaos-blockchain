import Phaser from 'phaser';
import { GAME_W } from '../constants.js';

// Arcade HUD modeled on the footage: portrait, name, yellow-on-red health bar,
// score, ×lives, central TIME. Slice runs 1P; slots 2–4 arrive with co-op.
export default class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  create({ player, game }) {
    this.player = player;
    this.game_ = game;
    this.add.rectangle(GAME_W / 2, 44, GAME_W, 88, 0x000000, 0.55);

    this.add.image(56, 44, `portrait_${player.key}`).setDisplaySize(64, 64);
    this.add.rectangle(56, 44, 66, 66).setStrokeStyle(2, 0xd8b23a);
    this.add.text(100, 16, player.key.toUpperCase(), {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold', color: '#ffcc33',
      stroke: '#000', strokeThickness: 4,
    });
    this.scoreText = this.add.text(330, 16, '000000', {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
    });
    this.add.rectangle(100, 52, 224, 18, 0x000000).setOrigin(0, 0.5).setStrokeStyle(2, 0x333333);
    this.barBack = this.add.rectangle(102, 52, 220, 14, 0xaa1111).setOrigin(0, 0.5);
    this.bar = this.add.rectangle(102, 52, 220, 14, 0xf2c522).setOrigin(0, 0.5);
    this.livesText = this.add.text(100, 66, '×3', {
      fontFamily: 'monospace', fontSize: 18, color: '#ffffff', stroke: '#000', strokeThickness: 3,
    });
    this.add.text(GAME_W / 2, 8, 'TIME', {
      fontFamily: 'monospace', fontSize: 18, fontStyle: 'bold', color: '#ffcc33',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5, 0);
    this.timeText = this.add.text(GAME_W / 2, 30, '99', {
      fontFamily: 'monospace', fontSize: 40, fontStyle: 'bold', color: '#ff8800',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5, 0);
    this.add.text(GAME_W - 20, 66, `STAGE 1-${(game.stageIdx ?? 0) + 1}`, {
      fontFamily: 'monospace', fontSize: 16, color: '#cccccc', stroke: '#000', strokeThickness: 3,
    }).setOrigin(1, 0.5);
  }

  update() {
    this.bar.width = 220 * Math.max(0, this.player.hp / this.player.maxHp);
    this.livesText.setText(`×${this.game_.lives}`);
    this.scoreText.setText(String(this.game_.score).padStart(6, '0'));
    this.timeText.setText(String(Math.max(0, this.game_.timeLeft)));
  }
}
