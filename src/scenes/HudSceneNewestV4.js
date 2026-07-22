import HudSceneV2 from './HudSceneV2.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV4 extends HudSceneV2 {
  create(data) {
    super.create(data);
    this.add.text(GAME_W - 16, 98, 'NEWEST V4 • BULLY V3 ACTIVE', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#43ff78', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9000);
  }
}
