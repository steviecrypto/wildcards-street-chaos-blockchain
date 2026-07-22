import { GAME_W } from '../constants.js';
import HudSceneNewestV19 from './HudSceneNewestV19.js';

export default class HudSceneNewestV20 extends HudSceneNewestV19 {
  create(data) {
    super.create(data);
    this.add.rectangle(GAME_W - 574, 96, 810, 29, 0x000000, 1)
      .setOrigin(0, 0).setDepth(9014);
    this.add.text(GAME_W - 16, 99, 'NEWEST V20 • VISIBLE TACO • 14 MINI-HEMIS • GULLY KILT', {
      fontFamily: 'monospace', fontSize: 15, fontStyle: 'bold',
      color: '#ffd23f', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(9015);
  }
}


