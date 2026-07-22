import Phaser from 'phaser';
import PlayerSmoothV7, { FULL_V7_FIGHTERS } from './PlayerSmoothV7.js';
import { WETGUY_ATLAS_V9 } from './PlayerSmoothV9.js';
import { GULLY_ATLAS_V10 } from './PlayerSmoothV10.js';
import { GULLY_NICE_STEMS_ATLAS_V11 } from './PlayerSmoothV11.js';

const HEMI_ATLAS_V13 = 'hemi_player_v13_forward_atlas';
const ANIM_FOR = {
  idle: 'idle', walk: 'walk', punch1: 'punch1', punch2: 'punch2', punch3: 'punch3',
  kick: 'kick', jump: 'jump', jumpkick: 'jumpkick', hurt: 'hurt', down: 'down', getup: 'getup',
  super: 'super',
};

export default class PlayerSmoothV13 extends PlayerSmoothV7 {
  render() {
    const moved = Math.abs(this.x - (this._lx ?? this.x)) > 0.45
      || Math.abs(this.y - (this._ly ?? this.y)) > 0.45;
    this._lx = this.x; this._ly = this.y;
    const visState = this.sm.state === 'walk' && !moved ? 'idle' : this.sm.state;
    const bob = visState === 'walk'
      ? Math.abs(Math.sin(this.scene.time.now / 92)) * this.motion.bobPx
      : 0;
    this.visState = visState;

    this.shadow.setPosition(this.x, this.y + 2)
      .setScale(Phaser.Math.Clamp(1 - this.z / 750, 0.65, 1), 1)
      .setAlpha(Phaser.Math.Clamp(0.42 - this.z / 1600, 0.18, 0.42))
      .setDepth(this.y - 1);
    this.sprite.x = this.x;
    this.sprite.y = this.y - this.z - bob;
    const reverseHemiWalkFacing = this.key === 'hemi' && visState === 'walk';
    this.sprite.setFlipX(reverseHemiWalkFacing ? this.facing === 1 : this.facing === -1);
    this.sprite.setDepth(this.y);
    this.sprite.setAlpha(this.scene.time.now < this.invulnUntil ? 0.5 : 1);

    let atlasKey = this.key;
    let scale = 1;
    let groundOrigin = 1;
    if (this.key === 'mrstevie' && visState === 'super') {
      atlasKey = 'mrstevie_smoke_super_v7_atlas';
      scale = 0.48;
      groundOrigin = 536 / 540;
    } else if (this.key === 'gully' && visState === 'super') {
      atlasKey = GULLY_NICE_STEMS_ATLAS_V11;
      scale = 0.70;
      groundOrigin = 436 / 440;
    } else if (this.key === 'wetguy' && visState !== 'super') {
      atlasKey = WETGUY_ATLAS_V9;
      scale = 1.16;
      groundOrigin = 316 / 320;
    } else if (this.key === 'gully') {
      atlasKey = GULLY_ATLAS_V10;
      scale = 1.16;
      groundOrigin = 316 / 320;
    } else if (this.key === 'hemi') {
      atlasKey = HEMI_ATLAS_V13;
      scale = 1.16;
      groundOrigin = 316 / 320;
    } else if (FULL_V7_FIGHTERS.has(this.key) && !(this.key === 'wetguy' && visState === 'super')) {
      atlasKey = `${this.key}_player_v7_fixed_atlas`;
      scale = 1.16;
      groundOrigin = 316 / 320;
    } else if ((visState === 'idle' || visState === 'walk')
      && this.scene.anims.exists(`${this.key}_movement_v2/${visState}`)) {
      atlasKey = `${this.key}_movement_v2`;
      scale = this.motion.movementAtlasScale;
    }

    const wanted = `${atlasKey}/${ANIM_FOR[visState] ?? 'idle'}`;
    const fallback = `${this.key}/idle`;
    const animation = this.scene.anims.exists(wanted) ? wanted : fallback;
    if (this.sprite.anims.currentAnim?.key !== animation && this.scene.anims.exists(animation)) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, groundOrigin).setScale(scale);
    if (this.sprite.anims) {
      this.sprite.anims.timeScale = visState === 'walk' ? this.motion.walkAnimScale : 1;
    }
  }
}

export { HEMI_ATLAS_V13 };
