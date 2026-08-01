import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../constants.js';
import { INTRO_V16 } from '../config/introV16.js';

export default class TitleSceneNewestV16 extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this._introPlayingV16 = true;
    this._startScreenShownV16 = false;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 1).setOrigin(0, 0);

    this.introVideoV16 = this.add.video(GAME_W / 2, GAME_H / 2, 'loading_page_v16')
      .setDisplaySize(GAME_W, GAME_H)
      .setDepth(10)
      .setMute(true);
    this.skipTextV16 = this.add.text(GAME_W - 22, GAME_H - 20, 'TAP OR PRESS ENTER TO SKIP', {
      fontFamily: 'monospace', fontSize: 17, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(1, 1).setDepth(20).setAlpha(0);
    this.tweens.add({
      targets: this.skipTextV16,
      alpha: 0.72,
      delay: INTRO_V16.skipTextDelayMs,
      duration: 350,
    });

    this.introVideoV16.once('complete', () => this.showStartScreenV16());
    this.introVideoV16.play(false);
    this.time.delayedCall(INTRO_V16.durationMs + 500, () => this.showStartScreenV16());

    this.input.keyboard.on('keydown-ENTER', () => this.handleStartInputV16());
    this.input.keyboard.on('keydown-SPACE', () => this.handleStartInputV16());
  }

  handleStartInputV16() {
    if (this._introPlayingV16) {
      this.showStartScreenV16();
      return;
    }
    if (this._startScreenShownV16) this.scene.start('Select');
  }

  showStartScreenV16() {
    if (!this._introPlayingV16) return;
    this._introPlayingV16 = false;
    this.introVideoV16?.stop();
    this.introVideoV16?.destroy();
    this.skipTextV16?.destroy();

    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title')
      .setDisplaySize(GAME_W, GAME_H)
      .setDepth(30);
    this.add.text(GAME_W / 2, 36, 'NEWEST V16  •  WILDCARDS ROAD INTRO', {
      fontFamily: 'monospace', fontSize: 23, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(40);
    this.add.text(GAME_W / 2, 75, 'FULL CAMPAIGN • TACO HEALTH +100 CUT-IN', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(40);
    const press = this.add.text(GAME_W / 2, GAME_H - 70, 'PRESS START', {
      fontFamily: 'monospace', fontSize: 44, fontStyle: 'bold',
      color: '#ffcc00', stroke: '#000000', strokeThickness: 8,
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: press, alpha: 0.15, duration: 500, yoyo: true, repeat: -1 });
    this._startScreenShownV16 = true;
  }
}

