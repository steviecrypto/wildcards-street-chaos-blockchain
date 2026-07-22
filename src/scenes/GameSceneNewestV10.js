import GameSceneNewestV9 from './GameSceneNewestV9.js';
import PlayerSmoothV10, { GULLY_ATLAS_V10, HEMI_ATLAS_V10 } from '../entities/PlayerSmoothV10.js';

export default class GameSceneNewestV10 extends GameSceneNewestV9 {
  create(data) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV10.prototype);
    if (this.player.key === 'gully' || this.player.key === 'hemi') {
      this.player.motion = {
        ...this.player.motion,
        bobPx: 0.5,
        walkAnimScale: 0.92,
      };
      const texture = this.player.key === 'gully' ? GULLY_ATLAS_V10 : HEMI_ATLAS_V10;
      this.player.sprite.setTexture(texture, 'idle_0');
    }
  }
}
