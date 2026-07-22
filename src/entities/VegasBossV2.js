import EnemySmoothV2 from './EnemySmoothV2.js';
import { VEGAS_HULK_CLAP_V2 } from '../config/bossMovesV2.js';

export default class VegasBossV2 extends EnemySmoothV2 {
  constructor(scene, x, y) {
    super(scene, x, y, 'vegas_boss_v2', 280, 20, 112, 0);
    this.isBoss = true;
    this.displayName = 'CAESARS BOSS';
    this.attackMove = VEGAS_HULK_CLAP_V2;
    this.laneOffset = 0;
    this.sprite.setScale(0.78).clearTint();
    this.shadow.setSize(142, 30);
  }
}
