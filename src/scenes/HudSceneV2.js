import Phaser from 'phaser';
import { GAME_W, GAME_H } from '../constants.js';

export default class HudSceneV2 extends Phaser.Scene {
  constructor() { super('Hud'); }

  create({ player, game }) {
    this.player = player;
    this.game_ = game;
    this.add.rectangle(GAME_W / 2, 44, GAME_W, 88, 0x000000, 0.62);

    this.add.image(56, 44, `portrait_${player.key}`).setDisplaySize(64, 64);
    this.add.rectangle(56, 44, 66, 66).setStrokeStyle(2, 0xd8b23a);
    this.add.text(100, 12, player.key.toUpperCase(), {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold', color: '#ffcc33',
      stroke: '#000', strokeThickness: 4,
    });
    this.scoreText = this.add.text(330, 12, '000000', {
      fontFamily: 'monospace', fontSize: 22, fontStyle: 'bold', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
    });
    this.add.rectangle(100, 50, 224, 18, 0x000000).setOrigin(0, 0.5).setStrokeStyle(2, 0x333333);
    this.add.rectangle(102, 50, 220, 14, 0xaa1111).setOrigin(0, 0.5);
    this.playerBar = this.add.rectangle(102, 50, 220, 14, 0xf2c522).setOrigin(0, 0.5);
    this.livesText = this.add.text(100, 65, '×3', {
      fontFamily: 'monospace', fontSize: 18, color: '#ffffff', stroke: '#000', strokeThickness: 3,
    });

    this.add.text(GAME_W / 2, 7, 'TIME', {
      fontFamily: 'monospace', fontSize: 18, fontStyle: 'bold', color: '#ffcc33',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5, 0);
    this.timeText = this.add.text(GAME_W / 2, 27, '99', {
      fontFamily: 'monospace', fontSize: 40, fontStyle: 'bold', color: '#ff8800',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5, 0);
    this.stageText = this.add.text(GAME_W - 18, 66, '', {
      fontFamily: 'monospace', fontSize: 16, color: '#cccccc', stroke: '#000', strokeThickness: 3,
    }).setOrigin(1, 0.5);

    this.bossHud = this.add.container(GAME_W - 350, 10).setVisible(false);
    this.bossName = this.add.text(330, 2, '', {
      fontFamily: 'monospace', fontSize: 20, fontStyle: 'bold', color: '#ff6666',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(1, 0);
    const bossBack = this.add.rectangle(108, 42, 224, 18, 0x000000)
      .setOrigin(0, 0.5).setStrokeStyle(2, 0x661111);
    const bossDamage = this.add.rectangle(110, 42, 220, 14, 0x661111).setOrigin(0, 0.5);
    this.bossBar = this.add.rectangle(110, 42, 220, 14, 0xe23b32).setOrigin(0, 0.5);
    this.bossHud.add([this.bossName, bossBack, bossDamage, this.bossBar]);

    this.controls = this.add.text(GAME_W - 14, GAME_H - 12, 'KEYS: J PUNCH  K JUMP  L KICK  I SUPER   PAD: A PUNCH  B JUMP  X KICK  Y SUPER', {
      fontFamily: 'monospace', fontSize: 13, color: '#ffffff',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(1, 1).setAlpha(0.72);
  }

  update() {
    this.playerBar.width = 220 * Math.max(0, this.player.hp / this.player.maxHp);
    this.livesText.setText(`×${this.game_.lives}`);
    this.scoreText.setText(String(this.game_.score).padStart(6, '0'));
    this.timeText.setText(String(Math.max(0, this.game_.timeLeft)));
    this.stageText.setText(`STAGE ${(this.game_.stageIdx ?? 0) + 1}/${this.game_.stages.length}`);

    const boss = this.game_.enemies.find((enemy) => enemy.isBoss && !enemy.gone);
    this.bossHud.setVisible(Boolean(boss));
    if (boss) {
      this.bossName.setText(boss.displayName);
      this.bossBar.width = 220 * Math.max(0, boss.hp / boss.maxHp);
    }
  }
}
