import EnemySmoothV5 from './EnemySmoothV5.js';
import { SCHOOL_THUG_BOOK_SWING_V6 } from '../config/regularFoeMovesV6.js';

export default class SchoolThugV6 extends EnemySmoothV5 {
  constructor(scene, x, y, variant = 0) {
    super(scene, x, y, variant);
    this.texKey = 'school_thug_regular_v6';
    this.sprite.setTexture(this.texKey, 'idle_0');
    this.sprite.setOrigin(0.5, 300 / 320).setScale(1.2);
    this.attackMove = SCHOOL_THUG_BOOK_SWING_V6;
  }
}
