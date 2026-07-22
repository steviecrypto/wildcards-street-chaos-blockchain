import Phaser from 'phaser';
import EnemySmoothV2 from './EnemySmoothV2.js';

// V5 keeps the original enemy artwork but interpolates the rendered position
// toward the logical/collision position. This hides tiny AI/separation changes
// without making collision detection lag behind the game state.
export default class EnemySmoothV5 extends EnemySmoothV2 {
  constructor(scene, x, y, variant = 0) {
    super(scene, x, y, 'bully', 40, 8, 150, variant);
    this.visualX = x;
    this.visualY = y;
  }

  render() {
    this.visualX = Phaser.Math.Linear(this.visualX, this.x, 0.34);
    this.visualY = Phaser.Math.Linear(this.visualY, this.y, 0.34);

    this.shadow.setPosition(this.visualX, this.visualY + 2).setDepth(this.y - 1);
    this.sprite.setPosition(this.visualX, this.visualY)
      .setFlipX(this.facing === -1)
      .setDepth(this.y);

    const map = { punch1: 'attack', punch2: 'attack', punch3: 'attack' };
    const wanted = `${this.texKey}/${map[this.sm.state] ?? this.sm.state}`;
    const fallback = `${this.texKey}/idle`;
    const anim = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== anim && this.scene.anims.exists(anim)) {
      this.sprite.play(anim);
    }

    const velocityRatio = Phaser.Math.Clamp(Math.hypot(this.vx, this.vy) / this.speed, 0, 1);
    if (this.sprite.anims) this.sprite.anims.timeScale = this.sm.state === 'walk'
      ? 0.72 + velocityRatio * 0.38
      : 1;
  }
}
