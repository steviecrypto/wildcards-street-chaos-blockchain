import { GAME_H, GAME_W } from '../constants.js';
import { CHARACTERS } from '../config/characters.js';
import SelectSceneV23 from './SelectSceneV23.js';

// The fighter select was keyboard-only (arrows to move, ENTER/SPACE/J to
// start), so phones could reach this screen and then go no further. Add touch:
// tap a fighter to pick, tap again - or hit START - to begin.
//
// Slot geometry mirrors SelectSceneV20, which keeps these module-private.
const SLOT_XS = [237, 470, 723, 963];
const SLOT_Y = 330;
const SLOT_W = 230;
const SLOT_H = 430;

export default class SelectSceneV26 extends SelectSceneV23 {
  create() {
    super.create();
    this.addTouchControlsV26();
  }

  addTouchControlsV26() {
    SLOT_XS.forEach((x, index) => {
      this.add.zone(x, SLOT_Y, SLOT_W, SLOT_H)
        .setInteractive({ useHandCursor: true })
        .setDepth(120)
        .on('pointerdown', () => {
          if (this.idx === index) this.startSelectedV26();
          else this.move(index - this.idx);
        });
    });

    const startGame = () => this.startSelectedV26();
    const panel = this.add.rectangle(GAME_W / 2, GAME_H - 128, 300, 58, 0x08080b, 0.95)
      .setStrokeStyle(3, 0x33ccff, 1)
      .setDepth(120)
      .setInteractive({ useHandCursor: true });
    const label = this.add.text(GAME_W / 2, GAME_H - 128, 'START', {
      fontFamily: 'monospace', fontSize: 28, fontStyle: 'bold',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6,
    })
      .setOrigin(0.5)
      .setDepth(121)
      .setInteractive({ useHandCursor: true });
    panel.on('pointerdown', startGame);
    label.on('pointerdown', startGame);
    this.tweens.add({ targets: panel, alpha: 0.55, duration: 620, yoyo: true, repeat: -1 });

    // Gully's outfit was K / UP / DOWN only; let the banner itself toggle it.
    this.skinPanel?.setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.toggleSkin());
    this.skinText?.setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.toggleSkin());
  }

  // Mirrors the payload built in SelectSceneV20's private start() closure.
  startSelectedV26() {
    this.scene.start('Game', {
      character: {
        ...CHARACTERS[this.idx],
        skinV20: this.idx === 1 ? this.gullySkin : 'classic',
      },
      stageIdx: this.startStage,
    });
  }
}
