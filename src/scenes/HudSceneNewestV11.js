import HudSceneNewestV7 from './HudSceneNewestV7.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV11 extends HudSceneNewestV7 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 260, 98, 496, 24, 0x000000, 0.88).setOrigin(0, 0).setDepth(8999);
    this.add.text(GAME_W - 16, 98, 'NEWEST V11 • GULLY: NICE STEMS', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffcf40', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9001);
  }

  update() {
    super.update();
    if (this.player.key === 'gully') {
      this.superStatus.setText('NICE STEMS: READY (I / Y)').setColor('#ffcf40');
    }
  }
}
