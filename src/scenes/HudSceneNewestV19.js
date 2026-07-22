import { GAME_W } from '../constants.js';
import HudSceneNewestV18 from './HudSceneNewestV18.js';

export default class HudSceneNewestV19 extends HudSceneNewestV18 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 354, 98, 590, 24, 0x000000, 0.98)
      .setOrigin(0, 0).setDepth(9012);
    this.add.text(GAME_W - 16, 98, 'NEWEST V19 • NATIVE VIDEO QUALITY FIX', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#80e8ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9013);
  }
}

