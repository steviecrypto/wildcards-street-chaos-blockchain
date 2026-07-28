import PlayerMrStevieV25 from './PlayerMrStevieV25.js';

// Adds the level-clear celebration. Every fighter atlas ends its punch3 on a
// raised fist, so holding that frame reads as a victory pose without needing
// new art. The flag wins over the normal state-driven animation.
export default class PlayerV26 extends PlayerMrStevieV25 {
  render() {
    super.render();
    if (!this.victoryPoseV26) return;

    const animation = `${this.sprite.texture.key}/punch3`;
    if (!this.scene.anims.exists(animation)) return;
    if (this.sprite.anims.currentAnim?.key !== animation) this.sprite.play(animation);
  }
}
