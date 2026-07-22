import EnemySmoothV2 from './EnemySmoothV2.js';
import { BULLY_HEAVY_PUNCH_V2 } from '../config/bossMovesV2.js';

export default class BossSmoothV2 extends EnemySmoothV2 {
  constructor(scene, x, y, variant = 0) {
    super(scene, x, y, 'bully_boss_v2', 180, 15, 122, variant);
    this.isBoss = true;
    this.displayName = 'THE BULLY';
    this.attackMove = BULLY_HEAVY_PUNCH_V2;
  }
}
