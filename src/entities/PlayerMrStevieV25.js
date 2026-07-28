import PlayerSmoothV20 from './PlayerSmoothV20.js';

// MrStevie is the only Wildcard without a full fighter atlas, so his punches,
// kicks, and knockdowns were missing and he fell back to a plain movement
// sheet. Route ONLY MrStevie's non-super states to his new V25 atlas; every
// other character keeps whatever the existing render chain gives them.
export const MRSTEVIE_V25_ATLAS = 'mrstevie_v25_atlas';

const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
};

const SCALE = 1.16;
const GROUND_ORIGIN = 316 / 320; // feet sit 4px above the cell bottom (PAD_BOTTOM), matching gully/wetguy

export default class PlayerMrStevieV25 extends PlayerSmoothV20 {
  render() {
    super.render();

    if (this.key !== 'mrstevie' || this.visState === 'super') return;

    const animation = `${MRSTEVIE_V25_ATLAS}/${ANIM_FOR[this.visState] ?? 'idle'}`;
    if (!this.scene.anims.exists(animation)) return;

    if (this.sprite.anims.currentAnim?.key !== animation) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, GROUND_ORIGIN).setScale(SCALE);
  }
}
