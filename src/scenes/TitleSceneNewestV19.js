import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../constants.js';
import { createHtmlVideoOverlayV19 } from '../ui/HtmlVideoOverlayV19.js';

export default class TitleSceneNewestV19 extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this._introPlayingV19 = true;
    this._startScreenShownV19 = false;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 1).setOrigin(0, 0);
    this.introOverlayV19 = createHtmlVideoOverlayV19({
      source: '/assets/loading/loading_page_source_v16.mp4',
      muted: true,
      label: 'TAP OR PRESS ENTER TO SKIP',
      onFinish: () => this.showStartScreenV19(),
    });

    this.input.keyboard.on('keydown-ENTER', () => this.handleStartInputV19());
    this.input.keyboard.on('keydown-SPACE', () => this.handleStartInputV19());
    this.events.once('shutdown', () => this.introOverlayV19?.finish());
  }

  handleStartInputV19() {
    if (this._introPlayingV19) {
      this.introOverlayV19?.finish();
      return;
    }
    if (this._startScreenShownV19) this.scene.start('Select');
  }

  showStartScreenV19() {
    if (!this._introPlayingV19) return;
    this._introPlayingV19 = false;
    this.children.removeAll(true);
    this.add.image(GAME_W / 2, GAME_H / 2, 'bg_title').setDisplaySize(GAME_W, GAME_H);
    this.add.text(GAME_W / 2, 36, 'NEWEST V19  •  NATIVE FULL-FRAME VIDEO', {
      fontFamily: 'monospace', fontSize: 23, fontStyle: 'bold',
      color: '#80e8ff', stroke: '#000000', strokeThickness: 7,
    }).setOrigin(0.5).setDepth(40);
    this.add.text(GAME_W / 2, 75, 'NO CANVAS ZOOM • ORIGINAL 1280×720 QUALITY', {
      fontFamily: 'monospace', fontSize: 16, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(40);
    const press = this.add.text(GAME_W / 2, GAME_H - 70, 'PRESS START', {
      fontFamily: 'monospace', fontSize: 44, fontStyle: 'bold',
      color: '#ffcc00', stroke: '#000000', strokeThickness: 8,
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: press, alpha: 0.15, duration: 500, yoyo: true, repeat: -1 });
    this._startScreenShownV19 = true;
  }
}

