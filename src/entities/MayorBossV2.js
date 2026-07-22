import EnemySmoothV2 from './EnemySmoothV2.js';
import { MAYOR_BACKHAND_V2 } from '../config/bossMovesV2.js';

export default class MayorBossV2 extends EnemySmoothV2 {
  constructor(scene, x, y) {
    super(scene, x, y, 'mayor_doucette_v2', 240, 18, 132, 0);
    this.isBoss = true;
    this.displayName = 'MAYOR DOUCETTE';
    this.attackMove = MAYOR_BACKHAND_V2;
    this.laneOffset = 0;
    this.sprite.setScale(0.76).clearTint();
    this.shadow.setSize(132, 28);
  }

  render() {
    super.render();
    const down = this.sm.state === 'down';
    this.sprite.setRotation(down ? -Math.PI / 2 : 0);
    this.sprite.setTint(this.sm.state === 'hurt' ? 0xffb3b3 : 0xffffff);
    this.shadow.setVisible(!down);
  }
}
