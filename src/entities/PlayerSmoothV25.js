import PlayerSmoothV20 from './PlayerSmoothV20.js';

// The four Wildcards now share one upgraded sprite set: every fighter renders
// its own body doing the full moveset (great punches, kicks, and knockdowns).
// Supers (Wet Guy tornado, Gully, MrStevie smoke) are left to the earlier
// render chain and are intentionally skipped here.
export const V25_FIGHTERS = ['gully', 'hemi', 'wetguy', 'mrstevie'];

export const v25AtlasKey = (key) => `${key}_v25_atlas`;

const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
};

const V25_SCALE = 1.16;
const V25_GROUND_ORIGIN = 314 / 320; // feet sit 6px above the cell bottom (PAD_BOTTOM)

export default class PlayerSmoothV25 extends PlayerSmoothV20 {
  render() {
    super.render();

    // Leave super moves and any non-fighter keys to the existing chain.
    if (this.visState === 'super' || !V25_FIGHTERS.includes(this.key)) return;

    const atlasKey = v25AtlasKey(this.key);
    const animation = `${atlasKey}/${ANIM_FOR[this.visState] ?? 'idle'}`;
    if (!this.scene.anims.exists(animation)) return;

    if (this.sprite.anims.currentAnim?.key !== animation) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, V25_GROUND_ORIGIN).setScale(V25_SCALE);
  }
}
