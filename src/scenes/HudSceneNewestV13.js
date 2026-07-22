import HudSceneNewestV12 from './HudSceneNewestV12.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV13 extends HudSceneNewestV12 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 277, 98, 513, 24, 0x000000, 0.88).setOrigin(0, 0).setDepth(8999);
    this.add.text(GAME_W - 16, 98, 'NEWEST V13 • HEMI FORWARD-WALK FIX', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#57e7ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9001);
  }
}
