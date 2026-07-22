import { GAME_W } from '../constants.js';
import HudSceneNewestV13 from './HudSceneNewestV13.js';

export default class HudSceneNewestV14 extends HudSceneNewestV13 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 326, 98, 562, 24, 0x000000, 0.92)
      .setOrigin(0, 0).setDepth(9002);
    this.add.text(GAME_W - 16, 98, 'NEWEST V14 • COMPLETE CAMPAIGN FLOW', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#80e8ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9003);
  }
}

