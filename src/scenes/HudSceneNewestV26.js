import { GAME_H, GAME_W } from '../constants.js';
import { isTouchDeviceV26 } from '../input/TouchInputV26.js';
import { createTouchControlsV26 } from '../ui/TouchControlsV26.js';
import HudSceneNewestV25 from './HudSceneNewestV25.js';

// The HUD runs as its own scene and is not frozen while the game is paused,
// so this button can both pause and resume.
export default class HudSceneNewestV26 extends HudSceneNewestV25 {
  create(data) {
    super.create(data);

    // Bottom-left, just right of the sound toggle.
    this.pauseButtonV26 = this.add.text(162, GAME_H - 12, '', {
      fontFamily: 'monospace', fontSize: 13, fontStyle: 'bold',
      color: '#ffd23f', backgroundColor: '#000000b0',
      padding: { x: 8, y: 5 },
      stroke: '#000000', strokeThickness: 3,
    })
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setDepth(9400)
      .setInteractive({ useHandCursor: true });

    this.pauseButtonV26.on('pointerdown', () => this.gameSceneV26()?.togglePauseV26());
    this.syncPauseLabelV26();
    this.removeTopBarBackingV26();

    if (isTouchDeviceV26()) {
      this.touchControlsV26 = createTouchControlsV26(this);
      this.enlargeTouchTargetsV26();
    }
  }

  // The sound and pause labels are sized for a mouse; give thumbs a bigger
  // target on phones.
  enlargeTouchTargetsV26() {
    for (const label of [this.soundToggleV25, this.pauseButtonV26]) {
      label?.setFontSize(18).setPadding({ x: 14, y: 10 });
    }
    // Re-space the pause button, which was positioned against the smaller
    // desktop sound toggle.
    if (this.soundToggleV25 && this.pauseButtonV26) {
      this.pauseButtonV26.setX(this.soundToggleV25.x + this.soundToggleV25.displayWidth + 14);
    }
  }

  // The HUD sat on a full-width black band that covered the top of the play
  // area, which read as the game being pushed down the screen. Drop the band
  // and let the readouts sit straight on the action - they all carry their own
  // outline, and the health bar keeps its own backing.
  removeTopBarBackingV26() {
    const band = this.children.list.find((object) => object.type === 'Rectangle'
      && Math.round(object.displayWidth) >= GAME_W
      && Math.round(object.displayHeight) > 60
      && object.y < 120);
    band?.destroy();
  }

  gameSceneV26() {
    const scene = this.scene.get('Game');
    return typeof scene?.togglePauseV26 === 'function' ? scene : null;
  }

  update(...args) {
    super.update(...args);
    // Keep the label honest when the player pauses with ESC / P instead.
    this.syncPauseLabelV26();
  }

  syncPauseLabelV26() {
    if (!this.pauseButtonV26) return;
    const paused = Boolean(this.gameSceneV26()?.pausedV26);
    const text = paused ? '▶ RESUME  (ESC)' : '❚❚ PAUSE  (ESC)';
    if (this.pauseButtonV26.text !== text) this.pauseButtonV26.setText(text);
  }
}
