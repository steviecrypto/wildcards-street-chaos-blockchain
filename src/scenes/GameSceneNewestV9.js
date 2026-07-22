import GameSceneNewestV8 from './GameSceneNewestV8.js';
import PlayerSmoothV9, { WETGUY_ATLAS_V9 } from '../entities/PlayerSmoothV9.js';

export default class GameSceneNewestV9 extends GameSceneNewestV8 {
  create(data) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV9.prototype);
    if (this.player.key === 'wetguy') {
      this.player.sprite.setTexture(WETGUY_ATLAS_V9, 'idle_0');
    }
  }
}
