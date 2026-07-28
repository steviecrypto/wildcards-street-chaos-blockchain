import { GAME_H } from '../constants.js';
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
