import GameSceneNewestV12 from './GameSceneNewestV12.js';
import PlayerSmoothV13, { HEMI_ATLAS_V13 } from '../entities/PlayerSmoothV13.js';
import MiniHemiV13 from '../entities/MiniHemiV13.js';

export default class GameSceneNewestV13 extends GameSceneNewestV12 {
  create(data) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV13.prototype);
    if (this.player.key === 'hemi') this.player.sprite.setTexture(HEMI_ATLAS_V13, 'idle_0');
  }

  releaseMiniHemiSwarmV12(now) {
    super.releaseMiniHemiSwarmV12(now);
    for (const mini of this.miniHemisV12) {
      Object.setPrototypeOf(mini, MiniHemiV13.prototype);
      mini.sprite.setTexture(HEMI_ATLAS_V13, 'idle_0');
      mini.play('idle');
    }
  }
}
