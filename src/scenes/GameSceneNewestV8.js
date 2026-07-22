import GameSceneNewestV7 from './GameSceneNewestV7.js';
import PlayerSmoothV8 from '../entities/PlayerSmoothV8.js';

export default class GameSceneNewestV8 extends GameSceneNewestV7 {
  create(data) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV8.prototype);
    if (this.player.key === 'wetguy') {
      this.player.motion = {
        ...this.player.motion,
        bobPx: 0.5,
        walkAnimScale: 0.92,
      };
      this.player.sprite.setTexture('wetguy_player_v8_clean_atlas', 'idle_0');
    }
  }
}
