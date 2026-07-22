import { GAME_W } from '../constants.js';
import HudSceneNewestV16 from './HudSceneNewestV16.js';

export default class HudSceneNewestV17 extends HudSceneNewestV16 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 316, 98, 552, 24, 0x000000, 0.96)
      .setOrigin(0, 0).setDepth(9008);
    this.add.text(GAME_W - 16, 98, 'NEWEST V17 • FULL-FRAME INTRO FIX', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#80e8ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9009);
  }
}

