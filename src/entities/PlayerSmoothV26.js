import Phaser from 'phaser';
import {
  MRSTEVIE_ATLAS_V26,
} from '../config/mrstevieAnimationsV26.js';
import PlayerSmoothV20 from './PlayerSmoothV20.js';

const ANIMATION_FOR_STATE_V26 = Object.freeze({
  idle: 'idle',
  walk: 'walk',
  punch1: 'punch1',
  punch2: 'punch2',
  punch3: 'punch3',
  kick: 'kick',
  jump: 'jump',
  jumpkick: 'jumpkick',
  hurt: 'hurt',
  down: 'down',
  getup: 'getup',
});

export default class PlayerSmoothV26 extends PlayerSmoothV20 {
  render() {
    // This version is intentionally MrStevie-only.  Every other fighter and
    // MrStevie's existing smoke super remain on the exact V20 render chain.
    if (this.key !== 'mrstevie' || this.sm.state === 'super') {
      super.render();
      return;
    }

    const moved = Math.abs(this.x - (this._lx ?? this.x)) > 0.45
      || Math.abs(this.y - (this._ly ?? this.y)) > 0.45;
    this._lx = this.x;
    this._ly = this.y;
    const visState = this.sm.state === 'walk' && !moved
      ? 'idle'
      : this.sm.state;
    this.visState = visState;

    this.shadow.setPosition(this.x, this.y + 2)
      .setScale(Phaser.Math.Clamp(1 - this.z / 750, 0.65, 1), 1)
      .setAlpha(Phaser.Math.Clamp(0.42 - this.z / 1600, 0.18, 0.42))
      .setDepth(this.y - 1);

    // The V26 sheet contains a real seven-frame gait, so artificial vertical
    // bobbing is deliberately removed.  All 320px frames share groundY=316.
    this.sprite
      .setPosition(this.x, this.y - this.z)
      .setFlipX(this.facing === -1)
      .setDepth(this.y)
      .setAlpha(this.scene.time.now < this.invulnUntil ? 0.5 : 1);

    const animationName = ANIMATION_FOR_STATE_V26[visState] ?? 'idle';
    const animation = `${MRSTEVIE_ATLAS_V26}/${animationName}`;
    if (
      this.scene.anims.exists(animation)
      && this.sprite.anims.currentAnim?.key !== animation
    ) {
      this.sprite.play(animation);
    }
    this.sprite.setOrigin(0.5, 316 / 320).setScale(1.16);
    if (this.sprite.anims) {
      this.sprite.anims.timeScale = visState === 'walk' ? 1.0 : 1.0;
    }
  }
}

