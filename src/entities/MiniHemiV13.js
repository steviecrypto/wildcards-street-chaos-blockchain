import MiniHemiV12 from './MiniHemiV12.js';
import { HEMI_ATLAS_V13 } from './PlayerSmoothV13.js';

export default class MiniHemiV13 extends MiniHemiV12 {
  constructor(scene, owner, index, now) {
    super(scene, owner, index, now);
    this.sprite.setTexture(HEMI_ATLAS_V13, 'idle_0');
    this.play('idle');
  }

  play(name) {
    const key = `${HEMI_ATLAS_V13}/${name}`;
    if (this.sprite.anims.currentAnim?.key !== key && this.scene.anims.exists(key)) this.sprite.play(key);
  }

  render() {
    const reverseWalkFacing = this.state === 'chase';
    this.sprite.setPosition(this.x, this.y)
      .setFlipX(reverseWalkFacing ? this.facing === 1 : this.facing === -1)
      .setDepth(this.y + 2);
    this.shadow.setPosition(this.x, this.y + 1).setDepth(this.y - 1);
  }
}
