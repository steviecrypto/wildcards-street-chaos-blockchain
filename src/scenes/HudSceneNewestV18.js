import { GAME_W } from '../constants.js';
import HudSceneNewestV17 from './HudSceneNewestV17.js';

export default class HudSceneNewestV18 extends HudSceneNewestV17 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 334, 98, 570, 24, 0x000000, 0.97)
      .setOrigin(0, 0).setDepth(9010);
    this.add.text(GAME_W - 16, 98, 'NEWEST V18 • TACO FULL-FRAME FIX', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9011);
  }
}

