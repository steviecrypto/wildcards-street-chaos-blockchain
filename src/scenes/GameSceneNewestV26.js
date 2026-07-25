import {
  MRSTEVIE_ATLAS_V26,
} from '../config/mrstevieAnimationsV26.js';
import PlayerSmoothV26 from '../entities/PlayerSmoothV26.js';
import GameSceneNewestV25 from './GameSceneNewestV25.js';

export default class GameSceneNewestV26 extends GameSceneNewestV25 {
  create(data = {}) {
    super.create(data);

    // Do not touch Wet Guy, Gully, or Hemi.  Their existing object prototype,
    // atlases, timings, supers, skins, and movement settings remain unchanged.
    if (this.player.key !== 'mrstevie') return;

    Object.setPrototypeOf(this.player, PlayerSmoothV26.prototype);
    this.player.sprite.stop();
    this.player.sprite.setTexture(MRSTEVIE_ATLAS_V26, 'idle_0');
    this.player._lx = this.player.x;
    this.player._ly = this.player.y;
    this.player.render();
  }
}

