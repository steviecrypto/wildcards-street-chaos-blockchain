import HudSceneNewestV11 from './HudSceneNewestV11.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV12 extends HudSceneNewestV11 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 277, 98, 513, 24, 0x000000, 0.88).setOrigin(0, 0).setDepth(8999);
    this.add.text(GAME_W - 16, 98, 'NEWEST V12 • HEMI: MINI-HEMI SWARM', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ff9c35', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9001);
  }

  update() {
    super.update();
    if (this.player.key === 'hemi') {
      const remaining = Math.max(0, this.player.superReadyAt - this.time.now);
      this.superStatus.setText(remaining > 0
        ? `MINI-HEMI SWARM: ${Math.ceil(remaining / 1000)}s`
        : 'MINI-HEMI SWARM: READY (I / Y)');
      this.superStatus.setColor(remaining > 0 ? '#aaaaaa' : '#ff9c35');
    }
  }
}
