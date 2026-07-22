import PlayerSmoothV25 from '../entities/PlayerSmoothV25.js';
import GameSceneNewestV23 from './GameSceneNewestV23.js';

// Same gameplay as V23, but the active player renders through PlayerSmoothV25 so
// all four Wildcards use the upgraded fighter sprites for their combat moves.
export default class GameSceneNewestV25 extends GameSceneNewestV23 {
  create(data = {}) {
    super.create(data);
    Object.setPrototypeOf(this.player, PlayerSmoothV25.prototype);
    this.player.render();
  }
}
