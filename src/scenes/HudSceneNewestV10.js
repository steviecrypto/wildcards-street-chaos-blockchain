import HudSceneNewestV7 from './HudSceneNewestV7.js';
import { GAME_W } from '../constants.js';

export default class HudSceneNewestV10 extends HudSceneNewestV7 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 274, 98, 510, 24, 0x000000, 0.88).setOrigin(0, 0).setDepth(8999);
    this.add.text(GAME_W - 16, 98, 'NEWEST V10 • GULLY + HEMI CLEAN MOTION', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#b893ff', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9001);
  }
}
