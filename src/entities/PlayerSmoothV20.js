import PlayerSmoothV13 from './PlayerSmoothV13.js';

export const GULLY_KILT_ATLAS_V20 = 'gully_kilt_skin_v20_atlas';

const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
};

export default class PlayerSmoothV20 extends PlayerSmoothV13 {
  render() {
    super.render();
    const kiltSelected = this.key === 'gully' && this.skinV20 === 'kilt';
    // Nice Stems deliberately keeps its existing short-shorts cut-in.
    if (!kiltSelected || this.visState === 'super') return;

    const animation = `${GULLY_KILT_ATLAS_V20}/${ANIM_FOR[this.visState] ?? 'idle'}`;
    if (this.scene.anims.exists(animation) && this.sprite.anims.currentAnim?.key !== animation) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, 316 / 320).setScale(1.16);
  }
}


