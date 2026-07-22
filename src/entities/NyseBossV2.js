import EnemySmoothV2 from './EnemySmoothV2.js';
import { NYSE_FLYING_UPPERCUT_V2 } from '../config/bossMovesV2.js';

export default class NyseBossV2 extends EnemySmoothV2 {
  constructor(scene, x, y) {
    super(scene, x, y, 'nyse_boss_v2', 220, 17, 138, 0);
    this.isBoss = true;
    this.displayName = 'NYSE BOSS';
    this.attackMove = NYSE_FLYING_UPPERCUT_V2;
    this.laneOffset = 0;
    this.sprite.setScale(0.78).clearTint();
    this.shadow.setSize(118, 26);
  }

  render() {
    super.render();
    const down = this.sm.state === 'down';
    this.sprite.setRotation(down ? -Math.PI / 2 : 0);
    this.sprite.setTint(this.sm.state === 'hurt' ? 0xffb3b3 : 0xffffff);
    this.shadow.setVisible(!down);
  }
}
