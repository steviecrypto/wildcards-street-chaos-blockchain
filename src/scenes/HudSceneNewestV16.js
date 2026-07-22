import { GAME_W } from '../constants.js';
import HudSceneNewestV15 from './HudSceneNewestV15.js';

export default class HudSceneNewestV16 extends HudSceneNewestV15 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 324, 98, 560, 24, 0x000000, 0.95)
      .setOrigin(0, 0).setDepth(9006);
    this.add.text(GAME_W - 16, 98, 'NEWEST V16 • ROAD INTRO + TACO CUT-IN', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9007);
  }
}

