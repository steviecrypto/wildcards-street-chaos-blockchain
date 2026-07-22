import { GAME_W } from '../constants.js';
import HudSceneNewestV14 from './HudSceneNewestV14.js';

export default class HudSceneNewestV15 extends HudSceneNewestV14 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 305, 98, 541, 24, 0x000000, 0.94)
      .setOrigin(0, 0).setDepth(9004);
    this.add.text(GAME_W - 16, 98, 'NEWEST V15 • TACO POWER-UP ACTIVE', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9005);
  }
}

