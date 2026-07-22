import PlayerSmoothV7 from './PlayerSmoothV7.js';

const WETGUY_ATLAS_V8 = 'wetguy_player_v8_clean_atlas';

export default class PlayerSmoothV8 extends PlayerSmoothV7 {
  render() {
    super.render();
    if (this.key !== 'wetguy' || this.visState === 'super') return;

    const wanted = `${WETGUY_ATLAS_V8}/${this.visState}`;
    const fallback = `${WETGUY_ATLAS_V8}/idle`;
    const animation = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== animation && this.scene.anims.exists(animation)) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, 316 / 320).setScale(1.16);
  }
}

export { WETGUY_ATLAS_V8 };
