import HudSceneV2 from './HudSceneV2.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV7 extends HudSceneV2 {
  create(data) {
    super.create(data);
    this.add.text(GAME_W - 16, 98, 'NEWEST V7 • CLEAN PLAYERS + SMOKE SUPER', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#d7c5b5', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9000);
    this.superStatus = this.add.text(100, 91, '', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#f2c46d', stroke: '#000000', strokeThickness: 4,
    }).setDepth(9000);
  }

  update() {
    super.update();
    if (this.player.key === 'mrstevie') {
      const remaining = Math.max(0, this.player.superReadyAt - this.time.now);
      this.superStatus.setText(remaining > 0
        ? `SMOKE SUPER: ${Math.ceil(remaining / 1000)}s`
        : 'SMOKE SUPER: READY (I / Y)');
      this.superStatus.setColor(remaining > 0 ? '#aaaaaa' : '#f2c46d');
    } else if (this.player.key === 'wetguy') {
      this.superStatus.setText('TORNADO SUPER: READY (I / Y)').setColor('#f2c46d');
    } else {
      this.superStatus.setText('SUPER: NOT EQUIPPED').setColor('#777777');
    }
  }
}
