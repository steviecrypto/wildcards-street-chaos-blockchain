import Phaser from 'phaser';
import { FLOOR_BOTTOM, FLOOR_TOP } from '../constants.js';
import MiniHemiV13 from './MiniHemiV13.js';

export default class MiniHemiV20 extends MiniHemiV13 {
  constructor(scene, owner, index, now) {
    super(scene, owner, index, now);
    // A five-wide formation keeps all fourteen fighters visible instead of
    // stacking the doubled swarm on the original three spawn columns.
    this.x = owner.x + ((index % 5) - 2) * 32;
    this.y = Phaser.Math.Clamp(
      owner.y + (Math.floor(index / 5) - 1) * 24,
      FLOOR_TOP,
      FLOOR_BOTTOM,
    );
    this.sprite.setPosition(this.x, this.y);
    this.shadow.setPosition(this.x, this.y + 1);
  }
}


