import BootSceneNewestV8 from './BootSceneNewestV8.js';
import { PLAYER_DEFINITIONS_V7 } from './BootSceneNewestV7.js';
import { WETGUY_ATLAS_V9 } from '../entities/PlayerSmoothV9.js';

export default class BootSceneNewestV9 extends BootSceneNewestV8 {
  preload() {
    super.preload();
    this.load.atlas(
      WETGUY_ATLAS_V9,
      'assets/sprites/wetguy_player_v9_walkfix_atlas.png',
      'assets/sprites/wetguy_player_v9_walkfix_atlas.json',
    );
  }

  create() {
    for (const [name, definition] of Object.entries(PLAYER_DEFINITIONS_V7)) {
      this.anims.create({
        key: `${WETGUY_ATLAS_V9}/${name}`,
        frames: definition.names.map((frame, index) => ({
          key: WETGUY_ATLAS_V9,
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
