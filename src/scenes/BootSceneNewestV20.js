import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import BootSceneNewestV18 from './BootSceneNewestV18.js';
import { GULLY_KILT_ATLAS_V20 } from '../entities/PlayerSmoothV20.js';

export default class BootSceneNewestV20 extends BootSceneNewestV18 {
  preload() {
    super.preload();
    this.load.atlas(
      GULLY_KILT_ATLAS_V20,
      'assets/sprites/gully_kilt_skin_v20_atlas.png',
      'assets/sprites/gully_kilt_skin_v20_atlas.json',
    );
    this.load.image('gully_kilt_select_v20', 'assets/sprites/gully_kilt_select_v20.png');
    this.load.image('taco_powerup_v20', 'assets/powerups/taco_powerup_v20.png');
  }

  create() {
    for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
      this.anims.create({
        key: `${GULLY_KILT_ATLAS_V20}/${name}`,
        frames: definition.names.map((frame, index) => ({
          key: GULLY_KILT_ATLAS_V20,
          frame,
          duration: definition.durations?.[index] ?? 0,
        })),
        frameRate: name === 'walk' ? 9 : (definition.frameRate ?? 9),
        repeat: definition.repeat ?? 0,
      });
    }
    super.create();
  }
}


